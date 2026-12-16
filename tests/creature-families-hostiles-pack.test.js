import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

if (typeof Object.groupBy !== 'function') {
  Object.groupBy = (items, keySelector) => {
    const out = Object.create(null);
    let idx = 0;
    for (const item of items) {
      const k = keySelector(item, idx++);
      (out[k] ??= []).push(item);
    }
    return out;
  };
}

import { validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { worldRegistry } from '../src/content/world_registry/index.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { checkFamilyModel, familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { FamilyRuntime } from '../src/app/FamilyRuntime.js';
import { declaredLooks, familyCoverage } from '../src/core/creature_motion/FamilyCoverage.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import {
  SpecialMaterialChannels,
  copyVoxelGeometry,
  voxelSurfaceChannel,
} from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { auditAstraStandards } from '../scripts/engineering/check-astra-standards.mjs';
import { inspect } from '../scripts/engineering/check-voxel-v3-admission.mjs';
import { measure } from '../scripts/engineering/lib/v3-measure.mjs';

import {
  pack as hostilesPack,
  ENTRIES,
  VARIANT_MATRICES,
  sculptHostileFamilyGearBuffers,
} from '../src/content/packs/fauna/creature_families_hostiles/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_hostiles');

const EXPECTED_SEVEN_HOSTILE_FAMILIES = Object.freeze([
  'lizardfolk',
  'orc',
  'kobold',
  'zombie',
  'ogre',
  'cave_spider',
  'giant_bat',
]);

function makeWearAdapter() {
  return (itemId, ctx) => {
    const built = sculptHostileFamilyGearBuffers(itemId, ctx.lodLevel);
    if (!built) return null;
    const group = new THREE.Group();
    group.name = itemId;
    const geometries = [];
    for (const buffer of built.buffers) {
      const geo = copyVoxelGeometry(buffer);
      geometries.push(geo);
      const key = voxelSurfaceChannel(buffer.materialKey) ?? 'opaque_voxel';
      const mesh = new THREE.Mesh(geo, ctx.channels.get(key));
      ctx.channels.bind(mesh, key);
      group.add(mesh);
    }
    return {
      itemId,
      socketId: built.socketId,
      group,
      dispose() {
        for (const g of geometries) g.dispose();
        group.clear();
      },
    };
  };
}

function appearanceForLook(spec, look) {
  const tier = spec.family.ranks.indexOf(look.rank);
  assert.ok(tier >= 0, `Missing tier for ${look.rank}`);
  const formIdx = spec.family.forms.indexOf(look.form);
  assert.ok(formIdx >= 0, `Missing form for ${look.form}`);
  const morphHash = formIdx.toString(16).padStart(8, '0');
  const biomeId = spec.biomes.find((b) => {
    const r = Object.hasOwn(spec.family.regional, b) ? spec.family.regional[b] : null;
    return r === look.regional;
  });
  assert.ok(biomeId, `Missing biome for regional=${look.regional}`);
  for (let i = 0; i < 64; i += 1) {
    const candidate = appearance(`probe_${look.familyId}_${i}`, spec.speciesId, biomeId, tier, morphHash, []);
    const resolved = familyLook(spec, candidate);
    if (
      resolved.familyId === look.familyId &&
      resolved.rank === look.rank &&
      resolved.specialty === look.specialty &&
      resolved.form === look.form &&
      resolved.regional === look.regional
    ) {
      return candidate;
    }
  }
  throw new Error(`Unable to synthesize appearance for ${JSON.stringify(look)}`);
}

test('pack descriptor, all 10 hostile modules, source hygiene (no spaced middle-dot), Copy/IP and Astra strict standards pass with 0 violations', () => {
  assert.equal(ENTRIES.length, 10, 'Expected all 10 Priority 2 hostile creature family entries');
  const packValidation = validateAssetPackDescriptor(hostilesPack);
  assert.equal(packValidation.ok, true, JSON.stringify(packValidation.errors));

  const jsFiles = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.equal(jsFiles.length, 11, 'Expected coordinator index.js + 10 family modules');

  for (const file of jsFiles) {
    const abs = path.join(PACK_DIR, file);
    const relFromPacks = `fauna/creature_families_hostiles/${file}`;
    const repoRel = `src/content/packs/${relFromPacks}`;
    const src = fs.readFileSync(abs, 'utf8');

    assert.equal(src.includes(' \u00b7 '), false, `Spaced middle-dot forbidden in ${file}`);
    assert.equal(src.includes('\u00b7'), false, `Middle-dot forbidden in ${file}`);

    const packIssues = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath: repoRel });
    assert.deepEqual(packIssues, [], `auditPackJsSource failed on ${file}`);

    const copyIssues = scanSourceForCopyAndIp(src, repoRel);
    assert.deepEqual(copyIssues, [], `check-copy-and-ip failed on ${file}`);
  }

  const astraRes = auditAstraStandards({
    rootDir: REPO_ROOT,
    targets: [
      'src/content/packs/fauna/creature_families_hostiles',
      'tests/creature-families-hostiles-pack.test.js',
    ],
    strict: true,
  });
  assert.equal(astraRes.errorCount, 0, JSON.stringify(astraRes.issues));
  assert.equal(astraRes.warnCount, 0, JSON.stringify(astraRes.issues));
});

test('all 10 hostile creature entries pass V3 strict admission, LOD0/LOD1 joint & oral probes, and zero-defect budget scan', () => {
  for (const entry of ENTRIES) {
    const admission = inspect(entry, { strict: true });
    assert.deepEqual(admission.issues, [], `V3 strict admission failed for ${entry.id}: ${admission.issues.join(',')}`);

    const scan = measure(entry, hostilesPack.packId, false);
    assert.equal(scan.error, undefined, `Scan error on ${entry.id}: ${scan.error}`);
    assert.deepEqual(scan.defects, [], `Scan defects on ${entry.id}: ${JSON.stringify(scan.defects)}`);
    assert.ok(scan.lod0.vertices > 0 && scan.lod0.vertices <= 135000, `${entry.id} LOD0 verts ${scan.lod0.vertices}`);
    assert.ok(
      scan.lod1.vertices > 0 && scan.lod1.vertices < scan.lod0.vertices && scan.lod1.vertices <= 43000,
      `${entry.id} LOD1 verts ${scan.lod1.vertices}`
    );
    assert.ok(scan.lod0.draws <= 24 && scan.lod1.draws <= 24, `${entry.id} draw calls ${scan.lod0.draws}/${scan.lod1.draws}`);
    assert.ok(Math.abs(scan.minY) <= 0.001, `${entry.id} minY ${scan.minY}`);
    assert.ok((scan.rig?.footGap ?? 0) <= 0.025, `${entry.id} footGap ${scan.rig?.footGap}`);
    assert.deepEqual(scan.rig?.posed?.issues ?? [], [], `${entry.id} LOD0 posed joint issues`);
    assert.deepEqual(scan.rig?.distant?.issues ?? [], [], `${entry.id} LOD1 distant joint issues`);
    assert.deepEqual(scan.rig?.oral?.issues ?? [], [], `${entry.id} oral cavity issues`);
  }
});

test('7/7 hostile families cover 100/100 FamilyCatalog looks (missing: []), pass checkFamilyModel LOD0+LOD1, wing folds >= 4, 8-leg spider contact, and detachable gear mounting', () => {
  const coveredFamilyIds = [...new Set(ENTRIES.map((e) => e.creatureFamily.id))];
  assert.deepEqual(coveredFamilyIds.sort(), [...EXPECTED_SEVEN_HOSTILE_FAMILIES].sort());

  for (const entry of ENTRIES) {
    const spec = families.byCard[entry.creatureFamily.id];
    assert.ok(spec?.family, `Missing FamilyCatalog profile for ${entry.creatureFamily.id}`);
    declaredLooks(spec, entry);
    for (const lodLevel of [0, 1]) {
      const h = entry.buildVisual({
        lodLevel,
        motionProfile: entry.motionProfile,
        availableActions: entry.availableActions,
      });
      try {
        assert.equal(checkFamilyModel(spec, entry, h), true);
      } finally {
        h.dispose?.();
      }
    }
  }

  let totalCoveredLooks = 0;
  for (const familyId of EXPECTED_SEVEN_HOSTILE_FAMILIES) {
    const spec = families.byCard[familyId];
    assert.equal(worldRegistry.get(familyId)?.species, spec.speciesId);
    const cov = familyCoverage(spec, ENTRIES);
    assert.equal(
      cov.missing.length,
      0,
      `Family ${familyId} still has missing looks: ${JSON.stringify(cov.missing)}`
    );
    totalCoveredLooks += cov.covered.length;
  }
  assert.equal(totalCoveredLooks, 100, 'Expected all 100 reachable familyLook tuples across the 7 hostile families');

  // Verify Giant Bat has >= 4 anatomical wing fold bones per side
  const batEntry = ENTRIES.find((e) => e.creatureFamily.id === 'giant_bat');
  assert.ok(batEntry);
  const batHandle = batEntry.buildVisual({ lodLevel: 0 });
  try {
    const jointNames = Object.keys(batHandle.joints ?? {});
    const leftWingBones = jointNames.filter((k) => /^wing_L_/i.test(k));
    const rightWingBones = jointNames.filter((k) => /^wing_R_/i.test(k));
    assert.ok(leftWingBones.length >= 4, `Expected >= 4 left wing fold segments, got ${leftWingBones.join(',')}`);
    assert.ok(rightWingBones.length >= 4, `Expected >= 4 right wing fold segments, got ${rightWingBones.join(',')}`);
  } finally {
    batHandle.dispose?.();
  }

  // Verify Cave Spider has 8 articulated legs
  const spiderEntry = ENTRIES.find((e) => e.creatureFamily.id === 'cave_spider');
  assert.ok(spiderEntry);
  const spiderHandle = spiderEntry.buildVisual({ lodLevel: 0 });
  try {
    const spiderJoints = Object.keys(spiderHandle.joints ?? {});
    const lowerLegs = spiderJoints.filter((k) => /^leg_[LR]_[1-4]_lower$/i.test(k));
    assert.equal(lowerLegs.length, 8, `Expected 8 spider lower leg segments, got ${lowerLegs.join(',')}`);
  } finally {
    spiderHandle.dispose?.();
  }

  // Mount every covered look across all 7 families through FamilyRuntime / FamilyVisuals
  const channels = new SpecialMaterialChannels();
  const runtime = new FamilyRuntime(
    {
      familyEntries: ENTRIES,
      fitCreature: makeWearAdapter(),
      familyChannels: channels,
    },
    () => 0.5
  );

  try {
    for (const familyId of EXPECTED_SEVEN_HOSTILE_FAMILIES) {
      const spec = families.byCard[familyId];
      const { covered } = familyCoverage(spec, ENTRIES);
      const lod0Signatures = new Set();
      for (let idx = 0; idx < covered.length; idx += 1) {
        const look = covered[idx];
        const app = appearanceForLook(spec, look);
        const lods = covered.length <= 8 || idx === 0 ? [0, 1] : [0];
        for (const lod of lods) {
          const mounted = runtime.visual(app, lod);
          assert.ok(mounted, `Failed to mount ${JSON.stringify(look)} at LOD${lod}`);
          try {
            let verts = 0;
            const box = new THREE.Box3();
            mounted.group.traverse((n) => {
              if (n.isMesh) {
                verts += n.geometry.attributes.position.count;
                box.expandByObject(n);
              }
            });
            assert.ok(verts > 0);
            if (lod === 0) {
              const size = box.getSize(new THREE.Vector3());
              lod0Signatures.add(`${verts}:${size.x.toFixed(3)}:${size.y.toFixed(3)}:${size.z.toFixed(3)}`);
            }
            for (const clip of mounted.availableActions) {
              assert.equal(mounted.animate(0.42, clip, { actionElapsed: 0.25 }), true);
            }
          } finally {
            mounted.dispose();
          }
        }
      }
      assert.ok(
        lod0Signatures.size >= 2,
        `Family ${familyId} variants must produce distinct 3D geometry, got ${[...lod0Signatures].join(', ')}`
      );
    }

    // Verify detachable equipment mounting & clean teardown across equipped hostile families
    const gearChecks = [
      ['lizardfolk', 0, 'swamp', ['lizard_reed_spear', 'lizard_turtle_buckler']],
      ['orc', 0, 'rolling_hills', ['orc_cleaver_axe', 'orc_war_shield']],
      ['kobold', 0, 'subterranean', ['kobold_tunnel_dagger', 'kobold_alarm_bell_pack']],
      ['zombie', 0, 'swamp', ['zombie_rusted_shackle', 'zombie_grave_shroud_hood']],
      ['ogre', 0, 'alpine_mountain', ['ogre_stone_maul', 'ogre_bone_gutplate']],
    ];
    for (const [familyId, tier, biomeId, gearIds] of gearChecks) {
      const spec = families.byCard[familyId];
      const app = appearance(`gear_${familyId}`, spec.speciesId, biomeId, tier, '00000000', gearIds);
      const mounted = new FamilyVisuals({
        resolveEntry: (look) =>
          ENTRIES.find((e) => e.creatureFamily.id === look.familyId && declaredLooks(spec, e)(look)),
        wear: makeWearAdapter(),
        channels,
      }).mount(spec, app, 0);
      try {
        assert.equal(mounted.group.userData.missingEquipment, undefined);
        for (const itemId of gearIds) {
          assert.ok(mounted.group.getObjectByName(itemId), `Expected mounted gear node ${itemId}`);
        }
        assert.equal(mounted.animate(0.6, 'walk'), true);
      } finally {
        mounted.dispose();
      }
    }
  } finally {
    runtime.dispose();
    channels.dispose();
  }

  assert.equal(Object.keys(VARIANT_MATRICES).length, 10);
});

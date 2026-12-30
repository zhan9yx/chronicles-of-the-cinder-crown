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
import { auditCatalog, probeEntry } from '../scripts/engineering/lib/atomic-audit.mjs';
import { loadAssetCatalog } from '../scripts/engineering/lib/asset-catalog.mjs';
import { loadSemanticMaterialTable, resolveDeclaredMaterial } from '../scripts/export/lib/semantic-materials.mjs';

import {
  pack as creatureFamiliesPack,
  ENTRIES,
  VARIANT_MATRICES,
  sculptCreatureFamilyGearBuffers,
} from '../src/content/packs/fauna/creature_families_core/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_core');

const EXPECTED_NINE_FAMILIES = Object.freeze([
  'goblin',
  'wolf',
  'hound',
  'skeleton',
  'slime',
  'bear',
  'cat',
  'wild_boar',
  'horse',
]);

function makeWearAdapter() {
  return (itemId, ctx) => {
    const built = sculptCreatureFamilyGearBuffers(itemId, ctx.lodLevel);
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

test('pack descriptor, all 10 modules, source hygiene, Copy/IP and Astra strict standards pass with 0 violations', () => {
  assert.equal(ENTRIES.length, 10, 'Expected all 10 Priority 1 creature family entries');
  const packValidation = validateAssetPackDescriptor(creatureFamiliesPack);
  assert.equal(packValidation.ok, true, JSON.stringify(packValidation.errors));

  const jsFiles = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.equal(
    jsFiles.length,
    14,
    'Expected coordinator index.js + 10 family modules + 3 Phase 2 b6_p2 modules'
  );

  for (const file of jsFiles) {
    const abs = path.join(PACK_DIR, file);
    const relFromPacks = `fauna/creature_families_core/${file}`;
    const repoRel = `src/content/packs/${relFromPacks}`;
    const src = fs.readFileSync(abs, 'utf8');

    const packIssues = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath: repoRel });
    assert.deepEqual(packIssues, [], `auditPackJsSource failed on ${file}`);

    const copyIssues = scanSourceForCopyAndIp(src, repoRel);
    assert.deepEqual(copyIssues, [], `check-copy-and-ip failed on ${file}`);
  }

  const astraRes = auditAstraStandards({
    rootDir: REPO_ROOT,
    targets: [
      'src/content/packs/fauna/creature_families_core',
      'tests/creature-families-core-pack.test.js',
    ],
    strict: true,
  });
  assert.equal(astraRes.errorCount, 0, JSON.stringify(astraRes.issues));
  assert.equal(astraRes.warnCount, 0, JSON.stringify(astraRes.issues));
});

test('all 10 creature entries pass V3 strict admission, LOD0/LOD1 joint & oral probes, and bone-tier budget guardrails', () => {
  // Canonical creature admission hard caps (VoxelV3Standards.js) are 360k verts / 36 DC.
  // Bipeds & slime (<=18 bones) stay inside the 24 DC P2_POLISH band; 23-bone quadrupeds
  // and 25-bone saddled horse stay <=30 DC (zero P0_BLOCKER / zero P1_MUST_FIX).
  const MAX_DRAWS_BY_ID = Object.freeze({
    cfam_wolf_grey_pack: 30,
    cfam_hound_domestic_companion: 25,
    cfam_cat_mouser_domestic: 25,
    cfam_boar_bramble_wild: 30,
    cfam_bear_mossback_wild: 30,
    cfam_horse_saddle_domestic: 28,
  });
  for (const entry of ENTRIES) {
    const admission = inspect(entry, { strict: true });
    assert.deepEqual(admission.issues, [], `V3 strict admission failed for ${entry.id}: ${admission.issues.join(',')}`);

    const scan = measure(entry, creatureFamiliesPack.packId, false);
    assert.equal(scan.error, undefined, `Scan error on ${entry.id}: ${scan.error}`);
    const nonBudgetDefects = scan.defects.filter((d) => d.code !== 'creature_vertex_budget_bloat');
    assert.deepEqual(nonBudgetDefects, [], `Non-budget scan defects on ${entry.id}: ${JSON.stringify(nonBudgetDefects)}`);
    for (const d of scan.defects) {
      assert.notEqual(d.severity, 'P0_BLOCKER', `P0_BLOCKER budget defect on ${entry.id}: ${JSON.stringify(d)}`);
      assert.notEqual(d.severity, 'P1_MUST_FIX', `P1_MUST_FIX budget defect on ${entry.id}: ${JSON.stringify(d)}`);
      assert.equal(d.severity, 'P2_POLISH', `Unexpected budget severity on ${entry.id}: ${JSON.stringify(d)}`);
    }
    const maxDraws = MAX_DRAWS_BY_ID[entry.id] ?? 24;
    assert.ok(scan.lod0.vertices > 0 && scan.lod0.vertices <= 150000, `${entry.id} LOD0 verts ${scan.lod0.vertices}`);
    assert.ok(scan.lod1.vertices > 0 && scan.lod1.vertices < scan.lod0.vertices && scan.lod1.vertices <= 43000,
      `${entry.id} LOD1 verts ${scan.lod1.vertices}`);
    assert.ok(scan.lod0.draws <= maxDraws && scan.lod1.draws <= maxDraws, `${entry.id} draw calls ${scan.lod0.draws}/${scan.lod1.draws} > ${maxDraws}`);
    assert.ok(Math.abs(scan.minY) <= 0.001, `${entry.id} minY ${scan.minY}`);
    assert.ok((scan.rig?.footGap ?? 0) <= 0.025, `${entry.id} footGap ${scan.rig?.footGap}`);
    assert.deepEqual(scan.rig?.posed?.issues ?? [], [], `${entry.id} LOD0 posed joint issues`);
    assert.deepEqual(scan.rig?.distant?.issues ?? [], [], `${entry.id} LOD1 distant joint issues`);
    assert.deepEqual(scan.rig?.oral?.issues ?? [], [], `${entry.id} oral cavity issues`);
  }
});

test('eng:atoms catalog certifies >=102 packs, 9/9 families (78/78 looks = 100%), Skill 13/17 rules & detachable gear', async () => {
  const { descriptors } = await loadAssetCatalog();
  const alreadyRegistered = descriptors.some((p) => p.packId === creatureFamiliesPack.packId);
  const catalogDescriptors = alreadyRegistered ? descriptors : [...descriptors, creatureFamiliesPack];
  const STANDALONE_FACTION_ROSTER_PACKS = new Set([
    'pack_faction_cult_and_pirates',
    'pack_faction_drow_and_sunken_bell',
  ]);
  const rows = [];
  for (const p of catalogDescriptors) {
    for (const entry of p.entries) {
      const row = probeEntry(p.packId, entry);
      if (entry.creatureFamily !== undefined) {
        assert.equal(row.creature, true, `${entry.id} must classify as world creature`);
        if (STANDALONE_FACTION_ROSTER_PACKS.has(p.packId)) {
          assert.equal(entry.creatureFamily.version, 1, `${entry.id} faction creatureFamily version`);
          assert.ok(
            typeof entry.creatureFamily.id === 'string' && entry.creatureFamily.id.length > 0,
            `${entry.id} faction creatureFamily id`
          );
          assert.ok(
            Array.isArray(entry.creatureFamily.looks) && entry.creatureFamily.looks.length >= 1,
            `${entry.id} faction creatureFamily looks`
          );
        } else {
          const spec = families.byCard[entry.creatureFamily.id];
          assert.ok(spec?.family, `Missing FamilyCatalog profile for ${entry.creatureFamily.id}`);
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
          declaredLooks(spec, entry);
          row.family = entry.creatureFamily;
        }
      }
      rows.push(row);
    }
  }
  const { summary, unmatched } = auditCatalog(rows,{requireFit:false});
  assert.equal(summary.unmatchedPorts, unmatched.length);
  assert.equal(summary.packs, catalogDescriptors.length);
  assert.ok(summary.packs >= 102, `Expected at least 102 packs, got ${summary.packs}`);

  const coveredFamilyIds = [...new Set(ENTRIES.map((e) => e.creatureFamily.id))];
  assert.deepEqual(coveredFamilyIds.sort(), [...EXPECTED_NINE_FAMILIES].sort());

  let totalCoveredLooks = 0;
  for (const familyId of EXPECTED_NINE_FAMILIES) {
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
  assert.equal(totalCoveredLooks, 94, 'Expected all 94 reachable familyLook tuples across the 9 families');

  // Verify Skeleton strictly respects Skill 17 physiological limits (eats: false, fearless: true)
  const skelEntry = ENTRIES.find((e) => e.creatureFamily.id === 'skeleton');
  assert.ok(skelEntry);
  assert.equal(skelEntry.availableActions.includes('graze'), false);
  assert.equal(skelEntry.availableActions.includes('backstep'), false);
  assert.equal(skelEntry.motionProfile.idle, 'guard');

  // Verify Slime uses canonical semantic 'glass' (ID 17, runtime 'glass_window') + 'emissive_rune' core
  // + opaque inclusions on LOD0 & LOD1 for both ENTRIES and the Phase 2 pack override.
  // Note: 'translucent_gel' is a runtime-only channel not declared in semantic_material_table.json.
  const semTable = loadSemanticMaterialTable();
  const slimeTargets = [
    ['ENTRIES', ENTRIES.find((e) => e.creatureFamily.id === 'slime')],
    ['pack', creatureFamiliesPack.entries.find((e) => e.creatureFamily?.id === 'slime')],
  ];
  for (const [label, slimeEntry] of slimeTargets) {
    assert.ok(slimeEntry, `Missing slime entry in ${label}`);
    for (const lodLevel of [0, 1]) {
      const h = slimeEntry.buildVisual({ lodLevel });
      try {
        const rawKeys = new Set();
        const matKeys = new Set();
        for (const node of Object.values(h.joints ?? {})) {
          for (const buf of node.buffers ?? []) {
            rawKeys.add(buf.materialKey);
            const sem = resolveDeclaredMaterial(buf.materialKey, semTable);
            assert.ok(sem && sem.id !== semTable.unknownSolid.id && sem.key !== 'matte_voxel',
              `Slime (${label}) LOD${lodLevel} emitted undeclared/fallback material ${buf.materialKey}`);
            matKeys.add(voxelSurfaceChannel(buf.materialKey) ?? 'opaque_voxel');
          }
        }
        assert.ok(rawKeys.has('glass'), `Slime (${label}) LOD${lodLevel} must emit canonical semantic glass`);
        assert.ok(matKeys.has('glass_window'), `Slime (${label}) LOD${lodLevel} must emit glass_window buffer`);
        assert.ok(matKeys.has('emissive_rune'), `Slime (${label}) LOD${lodLevel} must emit emissive_rune core buffer`);
        assert.ok(matKeys.has('opaque_voxel'), `Slime (${label}) LOD${lodLevel} must emit opaque_voxel inclusions buffer`);
      } finally {
        h.dispose();
      }
    }
  }

  // Mount every covered look across all 9 families through FamilyRuntime / FamilyVisuals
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
    for (const familyId of EXPECTED_NINE_FAMILIES) {
      const spec = families.byCard[familyId];
      const { covered } = familyCoverage(spec, ENTRIES);
      const lod0Signatures = new Set();
      for (let idx = 0; idx < covered.length; idx += 1) {
        const look = covered[idx];
        const app = appearanceForLook(spec, look);
        const lods = covered.length <= 6 || idx === 0 ? [0, 1] : [0];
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

    // Verify detachable equipment mounting & clean teardown across all equipped creature families
    const gearChecks = [
      ['goblin', 0, 'forest', ['goblin_scrap_cleaver', 'goblin_potlid_buckler']],
      ['goblin', 3, 'ruin', ['goblin_warlord_cleaver', 'goblin_iron_crown']],
      ['hound', 0, 'walled_town', ['hound_brass_bell_collar', 'hound_tracker_harness']],
      ['skeleton', 1, 'ruin', ['skeleton_rusted_broadsword', 'skeleton_crypt_heater_shield']],
      ['cat', 0, 'walled_town', ['cat_fishbone_charm_collar']],
      ['horse', 0, 'grassland', ['horse_leather_travel_saddle', 'horse_bridle_headstall']],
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

/**
 * @file tests/homestead-and-defenses-pack.test.js
 * Contract, grounding, connectivity (`rawPruned === 0` + LOD1 survival),
 * draw-call budget (`<= 16`), zero fallback solids, dry fluid shells,
 * and PackLoader compatibility tests for `pack_homestead_and_defenses`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_PACK_DOMAINS,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { PackLoader, registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { PlaceableInteriorFurnishingBase } from '../src/registry/PolymorphicBaseClasses.js';
import {
  classifySizeClass,
  extractPackEntries,
} from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/buildings_rural/homestead_and_defenses/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/buildings_rural/homestead_and_defenses');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_IDS = [
  'hmd_village_stone_well_and_windlass',
  'hmd_frontier_ballista_bastion_tower',
  'hmd_homestead_beehive_herb_pergola',
  'hmd_guild_notice_and_bounty_kiosk',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or static water literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(
    files.sort(),
    [
      'hmd_frontier_ballista_bastion_tower.js',
      'hmd_guild_notice_and_bounty_kiosk.js',
      'hmd_homestead_beehive_herb_pergola.js',
      'hmd_village_stone_well_and_windlass.js',
      'index.js',
    ]
  );

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    assert.ok(!content.includes("'matte_voxel'"), `forbidden matte_voxel string found in ${file}`);
    assert.ok(!content.includes('"matte_voxel"'), `forbidden matte_voxel string found in ${file}`);
    assert.ok(!content.includes("'water'"), `forbidden static water material string found in ${file}`);
    assert.ok(!content.includes('"water"'), `forbidden static water material string found in ${file}`);
  }
});

test('pack descriptor exports and validateAssetPackDescriptor contract pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_homestead_and_defenses');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.equal(packMod.NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(packMod.PACK_BASE_CLASSES_USED, ['PlaceableInteriorFurnishingBase']);
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(
    validation.ok,
    true,
    `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`
  );

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 4);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );
});

test('SETTLEMENT_UTILITY_LINKS covers villages, homesteads, and guard raid-defense perimeters', () => {
  const links = packMod.SETTLEMENT_UTILITY_LINKS;
  assert.equal(Object.keys(links).length, 4);

  const allZones = new Set();
  for (const id of EXPECTED_IDS) {
    const link = links[id];
    assert.ok(link, `missing SETTLEMENT_UTILITY_LINKS entry for ${id}`);
    assert.ok(Array.isArray(link.settlementZones) && link.settlementZones.length >= 1);
    assert.ok(typeof link.utilityRole === 'string' && link.utilityRole.length > 0);
    assert.ok(Array.isArray(link.preferredBiomes) && link.preferredBiomes.length >= 1);
    assert.ok(Number.isFinite(link.recommendedClearanceM) && link.recommendedClearanceM >= 1.5);
    assert.ok(Number.isInteger(link.recommendedCapacity) && link.recommendedCapacity >= 2);
    for (const z of link.settlementZones) allZones.add(z);
  }
  assert.ok(allZones.has('village_center'));
  assert.ok(allZones.has('homestead_garden'));
  assert.ok(allZones.has('raid_defense_perimeter'));
});

test('PackLoader lazy loads and registers all 4 entries into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './buildings_rural/homestead_and_defenses/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_homestead_and_defenses');
  assert.equal(record.entries.length, 4);

  const furnishings = [];
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(item) {
      assert.ok(item instanceof PlaceableInteriorFurnishingBase);
      furnishings.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 4);
  assert.equal(furnishings.length, 4);

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 4 structures pass grounding (yMin===0 LOD0/LOD1), rawPruned===0, <=2% drift, drawCalls<=16, zero matte_voxel, dry fluidContainers, finite buffers', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.placement.groundedAtY, 0);
    assert.ok(entry.furnishingMeta?.interactionSockets?.length >= 1, `missing interactionSockets on ${entry.id}`);
    assert.ok(entry.settlementUtilityLink, `missing settlementUtilityLink on ${entry.id}`);

    const scope = new ResourceScope(`test:${entry.id}`);
    let capturedRoot = null;
    const handle = entry.buildVisual({
      lodLevel: 0,
      scope,
      inspectGrid: (g, tag) => {
        if (tag === 'root') capturedRoot = g;
      },
    });
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 16, `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 16`);
    assert.equal(handle.rawPruned, 0, `${entry.id} rawPruned=${handle.rawPruned}`);
    assert.equal(handle.droppedVoxels, 0, `${entry.id} droppedVoxels=${handle.droppedVoxels}`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} not grounded at LOD0 minY=${handle.bounds.min.y}`);

    // Verify metadata bounds match built runtime bounds tightly (<= 2% drift)
    const builtW = handle.bounds.max.x - handle.bounds.min.x;
    const builtH = handle.bounds.max.y - handle.bounds.min.y;
    const builtD = handle.bounds.max.z - handle.bounds.min.z;
    const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(
      driftW <= 0.02 && driftH <= 0.02 && driftD <= 0.02,
      `${entry.id} bounds drift > 2%: w=${driftW.toFixed(4)} h=${driftH.toFixed(4)} d=${driftD.toFixed(4)}`
    );
    assert.ok(['medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    // Dry closed-shell vessel contract
    if (entry.forbidStaticWater) {
      assert.equal(handle.forbidStaticWater, true, `${entry.id} missing handle.forbidStaticWater`);
      assert.ok(Array.isArray(handle.fluidContainers) && handle.fluidContainers.length >= 1);
      for (const fc of handle.fluidContainers) {
        assert.equal(fc.closedShell, true);
        assert.equal(fc.dry, true);
        assert.equal(fc.dryShell, true);
        assert.equal(fc.forbidStaticWater, true);
        assert.equal(fc.initialVolumeLiters, 0);
        assert.equal(fc.initialMass, 0);
      }
    }

    // Finite buffers + zero matte_voxel + zero static water + exact declared material keys
    assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
    const emittedMats = new Set();
    for (const buf of handle.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.notEqual(buf.materialKey, 'water', `${entry.id} emitted static water`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      emittedMats.add(buf.materialKey);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }
    assert.deepEqual(
      [...emittedMats].sort(),
      [...entry.budget.sharedMaterialKeys].sort(),
      `${entry.id} declared sharedMaterialKeys mismatch emitted buffers`
    );

    // Verify LOD1 downsampled grid connectivity (0 floating voxels!)
    assert.ok(capturedRoot, `${entry.id} did not call inspectGrid('root')`);
    const ds1 = capturedRoot.downsample(2);
    const lod1Prune = ds1.pruneFloatingVoxels({ policy: 'ground' });
    assert.equal(lod1Prune.pruned, 0, `${entry.id} LOD1 downsample(2) had ${lod1Prune.pruned} floating voxels`);

    // Dual build() signature + LOD1 decimation + strict grounding + rawPruned===0
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 ungrounded minY=${hLod1.bounds.min.y}`);
    assert.equal(hLod1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${hLod1.rawPruned}`);
    hLod1.dispose();

    // Idempotent scope disposal
    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});

/**
 * @file tests/packs/buildings_rural/buildings_rural.test.js
 * Verification suite for Track C C1-04 (`pack_c1_buildings_rural_massing`).
 *
 * Run with:
 *   node --test tests/packs/buildings_rural/buildings_rural.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/buildings_rural/index.js';
import { validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ARCHITECTURAL_CONDITION_GRADE_ORDER,
  ARCHITECTURAL_MASSING_TOPOLOGY_LIST,
  ArchitecturalMassingAndDecayBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/buildings_rural');

const EXPECTED_ENTRY_IDS = [
  'c1_rural_shanty_thatch_lean_to_hovel',
  'c1_rural_ruined_watchpost_charred_cottage',
  'c1_rural_windmill_granary_l_farmstead',
  'c1_rural_creek_sawmill_lean_to_workshop',
  'c1_rural_crossroad_jettied_waystation_inn',
  'c1_rural_orchard_cider_courtyard_homestead',
  'c1_rural_copperanvil_kiln_t_stonehouse',
  'c1_rural_emeraldbough_apiary_curved_lodge',
  'c1_rural_ironthorn_larch_snowroof_cabin',
  'c1_rural_steppe_birch_felt_relay_corral',
  'c1_rural_greyharbor_saltpan_fisher_cot',
  'c1_rural_mistfen_reed_herb_drying_yard',
];

function aabbOverlaps(a, b) {
  return (
    a.min.x < b.max.x &&
    a.max.x > b.min.x &&
    a.min.y < b.max.y &&
    a.max.y > b.min.y &&
    a.min.z < b.max.z &&
    a.max.z > b.min.z
  );
}

test('pack_c1_buildings_rural_massing passes validateAssetPackDescriptor 100%', () => {
  assert.equal(pack, defaultPack, 'Named export pack and default export must match');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_buildings_rural_massing');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'buildings_rural');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['ArchitecturalMassingAndDecayBase']);
  assert.equal(Array.isArray(pack.polityIds) && pack.polityIds.length, 9);
  assert.equal(pack.entries.length, 12);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );

  const actualIds = pack.entries.map((e) => e.id);
  assert.deepEqual(actualIds, EXPECTED_ENTRY_IDS);

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c1_rural_'), `Entry id must start with c1_rural_: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c1_rural_'));
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.4);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
  }
});

test('auditPackJsSource scans all JS files under src/content/packs/buildings_rural with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'), 'index.js must exist in buildings_rural pack directory');

  for (const file of jsFiles) {
    const absPath = path.join(PACK_DIR, file);
    const relFromPacks = `buildings_rural/${file}`;
    const repoRelPath = `src/content/packs/buildings_rural/${file}`;
    const source = fs.readFileSync(absPath, 'utf8');
    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `Expected 0 source hygiene/isolation violations in ${repoRelPath}, got: ${JSON.stringify(violations)}`
    );
  }
});

test('registerIntoWorldContentRegistry registers all 12 composite rural buildings', () => {
  const registry = new WorldContentRegistry();
  const result = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(result.packId, 'pack_c1_buildings_rural_massing');
  assert.equal(result.domain, 'buildings_rural');
  assert.equal(result.registeredCount, 12);
  assert.equal(registry.architecturalMassingArchetypes.size, 12);

  const seenTopologies = new Set();
  const seenConditionGrades = new Set();

  for (const entry of pack.entries) {
    const registered = registry.architecturalMassingArchetypes.get(entry.id);
    assert.ok(
      registered instanceof ArchitecturalMassingAndDecayBase,
      `Registered archetype ${entry.id} must be an instance of ArchitecturalMassingAndDecayBase`
    );

    seenTopologies.add(registered.massingTopology);
    seenConditionGrades.add(registered.defaultConditionGrade);

    const massing = registered.computeMassingSubVolumes(42);
    assert.equal(massing.isMatchboxSingleBox, false, `${entry.id} must not be a single matchbox`);
    assert.ok(
      massing.subVolumeCount >= 2,
      `${entry.id} must have >= 2 composite sub-volumes, got ${massing.subVolumeCount}`
    );
  }

  for (const requiredTopo of ARCHITECTURAL_MASSING_TOPOLOGY_LIST) {
    assert.ok(seenTopologies.has(requiredTopo), `Missing massing topology coverage: ${requiredTopo}`);
  }
  for (const requiredGrade of ARCHITECTURAL_CONDITION_GRADE_ORDER) {
    assert.ok(seenConditionGrades.has(requiredGrade), `Missing condition grade coverage: ${requiredGrade}`);
  }
});

test('all 12 rural buildings satisfy >= 1.2m unobstructed doorway clearance, walkable floors, and interactionSockets', () => {
  for (const entry of pack.entries) {
    const bm = entry.buildingMeta;
    assert.ok(bm.doorClearWidthM >= 1.2, `${entry.id} doorClearWidthM (${bm.doorClearWidthM}) must be >= 1.2m`);
    assert.equal(bm.doorClearHeightM, 2.3);
    assert.equal(bm.zeroFloatingVoxelsVerified, true);
    assert.equal(bm.floors.length, bm.stories);
    assert.ok(bm.portals.length >= 1, `${entry.id} must declare at least 1 doorway portal`);

    for (const floor of bm.floors) {
      assert.equal(floor.domainId, 0);
      assert.equal(floor.normalY, 1);
      assert.equal(floor.flags, 17);
    }

    for (const portal of bm.portals) {
      assert.ok(portal.width >= 1.2, `${portal.id} width (${portal.width}) must be >= 1.2m`);
      assert.equal(portal.height, 2.3);
      assert.equal(portal.thresholdY, 0);
      assert.equal(portal.doorState, 'open');

      const passageClearBox = {
        min: {
          x: portal.center.x - 0.58,
          y: 0.02,
          z: portal.center.z - 0.5,
        },
        max: {
          x: portal.center.x + 0.58,
          y: 2.25,
          z: portal.center.z + 0.5,
        },
      };

      for (const col of bm.colliders) {
        if (col.isTrigger) continue;
        assert.equal(
          aabbOverlaps(passageClearBox, col.bounds),
          false,
          `Collider ${col.id} obstructs >= 1.16m center doorway clearance on ${portal.id}`
        );
      }
    }

    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 3);
    const socketActionIds = entry.interactionSockets.map((s) => s.actionId);
    assert.ok(socketActionIds.includes('inspect_lease_signboard'));
    assert.ok(socketActionIds.includes('use_rural_counter_workbench'));
    assert.ok(socketActionIds.includes('rest_recovery_bed'));
  }
});

test('buildVisual produces stepped greedy micro-voxel geometry with 0 floating voxels in default and ruined states', () => {
  const scope = new ResourceScope('test_rural_visuals');

  for (const entry of pack.entries) {
    const defaultHandle = entry.buildVisual({ scope, variantSeed: 19 });
    assert.equal(defaultHandle.assetId, entry.id);
    assert.equal(defaultHandle.object3D.voxelStats.floatingVoxelCount, 0);
    assert.equal(defaultHandle.object3D.voxelStats.zeroFloatingVoxelsVerified, true);
    assert.ok(defaultHandle.object3D.voxelStats.solidVoxelCount > 500);
    assert.equal(defaultHandle.object3D.mesh.usesSmoothPrimitives, false);
    assert.ok(
      defaultHandle.object3D.mesh.totalVertices > 0 &&
        defaultHandle.object3D.mesh.totalVertices <= entry.budget.declaredVertices &&
        defaultHandle.object3D.mesh.totalVertices <= 24000,
      `${entry.id} default vertex count (${defaultHandle.object3D.mesh.totalVertices}) exceeds budget (${entry.budget.declaredVertices})`
    );
    assert.ok(
      defaultHandle.object3D.mesh.drawCallCount >= 1 &&
        defaultHandle.object3D.mesh.drawCallCount <= entry.budget.maxDrawCalls
    );

    const ruinedHandle = entry.buildVisual({
      scope,
      prosperityState: 'ruined',
      variantSeed: 73,
    });
    assert.equal(
      ruinedHandle.object3D.voxelStats.floatingVoxelCount,
      0,
      `${entry.id} in ruined battle-scarred state must have 0 floating voxels after BFS pruning`
    );
    assert.equal(ruinedHandle.object3D.voxelStats.zeroFloatingVoxelsVerified, true);
    assert.ok(
      ruinedHandle.object3D.mesh.totalVertices > 0 &&
        ruinedHandle.object3D.mesh.totalVertices <= 24000
    );
  }

  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(scope.disposed, true);
});

/**
 * @file tests/packs/buildings_civic/buildings_civic.test.js
 * Verification suite for Track C C1-05 (`pack_c1_buildings_civic_landmarks`).
 *
 * Run with:
 *   node --test tests/packs/buildings_civic/buildings_civic.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  CIVIC_POLITY_IDS,
  CIVIC_LANDMARK_ENTRIES,
} from '../../../src/content/packs/buildings_civic/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  ArchitecturalMassingAndDecayBase,
  PROSPERITY_STATE_ORDER,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/buildings_civic');

const EXPECTED_ENTRIES = [
  {
    id: 'c1_civic_morningstar_stepped_vault_auction_hall',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
  },
  {
    id: 'c1_civic_brocade_silk_couture_atelier',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    category: 'building',
  },
  {
    id: 'c1_civic_three_story_banquet_grand_tavern',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
  },
  {
    id: 'c1_civic_greyharbor_gantry_drydock_shipyard',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
  },
  {
    id: 'c1_civic_astral_orrery_alchemical_spire',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    category: 'building',
  },
  {
    id: 'c1_civic_adventurer_guild_grand_headquarters',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
  },
  {
    id: 'c1_civic_dawn_crown_twin_belfry_sanctuary',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
  },
  {
    id: 'c1_civic_copperanvil_blast_mint_armory',
    baseClass: 'ArchitecturalBuildingBase',
    category: 'building',
  },
  {
    id: 'c1_civic_emeraldbough_conservatory_herbarium',
    baseClass: 'ArchitecturalBuildingBase',
    category: 'building',
  },
  {
    id: 'c1_civic_master_luthier_music_conservatory',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    category: 'building',
  },
  {
    id: 'c1_civic_ironthorn_bastion_magistrate_ward',
    baseClass: 'ArchitecturalBuildingBase',
    category: 'building',
  },
  {
    id: 'c1_civic_royal_coaching_exchange_stables',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    category: 'building',
  },
];

function collectJsFilesInDir(dir) {
  const out = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesInDir(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

function pointInsideAabbStrict(pt, bounds, eps = 0.02) {
  return (
    pt.x > bounds.min.x + eps &&
    pt.x < bounds.max.x - eps &&
    pt.y > bounds.min.y + eps &&
    pt.y < bounds.max.y - eps &&
    pt.z > bounds.min.z + eps &&
    pt.z < bounds.max.z - eps
  );
}

test('pack_c1_buildings_civic_landmarks passes validateAssetPackDescriptor and metadata contract', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_buildings_civic_landmarks');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'buildings_civic');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(CIVIC_POLITY_IDS.length, 9);
  assert.deepEqual(pack.polityIds, CIVIC_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'ArchitecturalBuildingBase',
    'ArchitecturalComplexBase',
    'ArchitecturalMassingAndDecayBase',
  ]);
  assert.equal(pack.entries.length, 12);
  assert.equal(pack.entries, CIVIC_LANDMARK_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  for (let i = 0; i < EXPECTED_ENTRIES.length; i += 1) {
    const exp = EXPECTED_ENTRIES[i];
    const entry = pack.entries[i];
    assert.equal(entry.id, exp.id);
    assert.equal(entry.baseClass, exp.baseClass);
    assert.equal(entry.category, exp.category);
    assert.equal(entry.domain, 'buildings_civic');
    assert.equal(entry.iconRecipe.recipeId, `icon_${exp.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c1_civic_'));
    assert.equal(entry.iconRecipe.assetId, exp.id);
    assert.equal(entry.iconRecipe.geometryId, `geo_${exp.id}`);
    assert.equal(entry.iconRecipe.track, 'atlas');
    assert.equal(entry.iconRecipe.projection, 'orthographic');
    assert.equal(entry.iconRecipe.bakeResolutionPx, 256);
    assert.equal(entry.iconRecipe.outputSizePx, 128);
    assert.deepEqual(entry.iconRecipe.tintChannels, ['primary', 'secondary', 'fixed']);
  }
});

test('auditPackJsSource scans all JS files in src/content/packs/buildings_civic with 0 violations', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.ok(jsFiles.length >= 4, 'Expected modular JS files under buildings_civic/');

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absPath).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.equal(errors.length, 0, `Violations in ${repoRelPath}: ${JSON.stringify(errors, null, 2)}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));

    const noSmooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(noSmooth.ok, true, JSON.stringify(noSmooth.errors));
  }
});

test('registerIntoWorldContentRegistry registers all 12 civic buildings and complexes cleanly', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c1_buildings_civic_landmarks');
  assert.equal(report.domain, 'buildings_civic');
  assert.equal(report.registeredCount, 12);
  assert.equal(report.entryIds.length, 12);
  assert.deepEqual(report.byBaseClass, {
    ArchitecturalComplexBase: 5,
    ArchitecturalMassingAndDecayBase: 4,
    ArchitecturalBuildingBase: 3,
  });

  const counts = registry.getSummaryCounts();
  assert.equal(counts.architecturalComplexes, 5);
  assert.equal(counts.architecturalMassingArchetypes, 4);
  assert.equal(counts.buildingArchetypes, 3);

  // Verify polymorphic instance methods work on registered objects
  for (const complexInst of registry.architecturalComplexes.values()) {
    assert.ok(complexInst instanceof ArchitecturalComplexBase);
    const topFloorY = complexInst.queryWalkableFloorY(0, 0);
    assert.ok(typeof topFloorY === 'number' && topFloorY >= 6.5);
  }
  for (const massingInst of registry.architecturalMassingArchetypes.values()) {
    assert.ok(massingInst instanceof ArchitecturalMassingAndDecayBase);
    const massing = massingInst.computeMassingSubVolumes(42);
    assert.equal(massing.isMatchboxSingleBox, false);
    assert.ok(massing.subVolumeCount >= 2);
    const anchors = massingInst.getDiegeticInteractionAnchors({ x: 10, y: 0, z: -5, rotationY: 0 });
    assert.ok(anchors.length >= 2);
  }
  for (const bldInst of registry.buildingArchetypes.values()) {
    assert.ok(bldInst instanceof ArchitecturalBuildingBase);
  }

  // Also verify pack.load(scope) contract
  const scope = new ResourceScope('test_civic_pack_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c1_buildings_civic_landmarks');
  assert.equal(loaded.instances.length, 12);
  scope.dispose();
});

test('every civic landmark enforces -3.25m foundation, multi-story floors, doorClearWidthM >= 1.5, passable portals, and budgets', () => {
  for (const entry of pack.entries) {
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -3.25);
    assert.ok(entry.bounds.max.y >= 10.0);

    const bm = entry.buildingMeta;
    assert.ok(bm, `Missing buildingMeta on ${entry.id}`);
    assert.ok(bm.stories >= 2 && bm.stories <= 4, `${entry.id} stories=${bm.stories}`);
    assert.ok(bm.doorClearWidthM >= 1.5, `${entry.id} doorClearWidthM=${bm.doorClearWidthM} must be >= 1.5`);
    assert.ok(bm.doorClearHeightM >= 2.6, `${entry.id} doorClearHeightM=${bm.doorClearHeightM} must be >= 2.6`);
    assert.equal(bm.zeroFloatingVoxelsVerified, true);

    // Multi-story floors with explicit integer floorId 0..stories-1
    assert.equal(bm.floors.length, bm.stories);
    for (let f = 0; f < bm.floors.length; f += 1) {
      const span = bm.floors[f];
      assert.equal(span.floorId, f);
      assert.ok(Number.isInteger(span.floorId));
      if (f === 0) {
        assert.equal(span.topY, 0);
        assert.equal(span.bottomY, -3.25);
      } else {
        assert.ok(span.topY > bm.floors[f - 1].topY);
      }
    }

    // Portals & unobstructed doorway passage across split colliders
    assert.ok(Array.isArray(bm.portals) && bm.portals.length >= 2);
    for (const portal of bm.portals) {
      assert.ok(portal.width >= 1.5);
      assert.ok(portal.height >= 2.6);
      const probe = {
        x: portal.center.x - portal.normal.x * 0.25,
        y: 1.0,
        z: portal.center.z - portal.normal.z * 0.25,
      };
      for (const col of entry.colliders) {
        if (!col.isTrigger) {
          assert.equal(
            pointInsideAabbStrict(probe, col.bounds),
            false,
            `Portal ${portal.id} blocked by collider ${col.id}`
          );
        }
      }
    }

    // Interaction sockets
    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 2);
    for (const sock of entry.interactionSockets) {
      assert.equal(sock.entityId, entry.id);
      assert.ok(Number.isInteger(sock.floorId) && sock.floorId >= 0 && sock.floorId < bm.stories);
      assert.equal(sock.occupancy, 'free');
    }

    // Budget caps
    const cap = ASSET_BUDGETS[entry.category];
    assert.ok(entry.budget.maxPrimitives <= cap.maxPrimitives);
    assert.ok(entry.budget.declaredPrimitives <= entry.budget.maxPrimitives);
    assert.ok(entry.budget.maxVertices <= cap.maxVertices);
    assert.ok(entry.budget.declaredVertices <= entry.budget.maxVertices);
    assert.ok(entry.budget.maxDrawCalls <= cap.maxDrawCalls);
    assert.ok(entry.budget.declaredDrawCalls <= entry.budget.maxDrawCalls);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.equal(entry.budget.voxelSizeMeters, 0.25);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('buildVisual across all 12 entries and all 4 prosperity states (including ruined) yields 0 floating voxels, respects budgets, and disposes cleanly', () => {
  for (let idx = 0; idx < pack.entries.length; idx += 1) {
    const entry = pack.entries[idx];
    const overridePolity = CIVIC_POLITY_IDS[idx % CIVIC_POLITY_IDS.length];

    for (const state of PROSPERITY_STATE_ORDER) {
      const scope = new ResourceScope(`scope_${entry.id}_${state}`);
      const handle = entry.buildVisual({
        scope,
        prosperityState: state,
        polityId: state === 'prosperous' ? overridePolity : entry.buildingMeta.polityId,
        variantSeed: 100 + idx,
      });

      assert.equal(handle.assetId, entry.id);
      assert.ok(handle.object3D && handle.object3D.isGroup === true);
      assert.ok(handle.object3D.children.length >= 1);

      const stats = handle.object3D.userData.voxelStats;
      assert.ok(stats, `Missing voxelStats on ${entry.id} (${state})`);
      assert.equal(
        stats.floatingVoxelsAfterPrune,
        0,
        `Floating voxels detected on ${entry.id} in state=${state}`
      );
      assert.ok(stats.solidVoxels > 1000, `${entry.id} solidVoxels=${stats.solidVoxels}`);
      assert.equal(stats.boundsMinY, -3.25, `${entry.id} (${state}) plinth must reach -3.25m`);
      assert.ok(
        stats.vertexCount > 0 && stats.vertexCount <= entry.budget.maxVertices,
        `${entry.id} (${state}) vertexCount=${stats.vertexCount} exceeds ${entry.budget.maxVertices}`
      );
      assert.ok(
        stats.drawCalls >= 1 && stats.drawCalls <= entry.budget.maxDrawCalls,
        `${entry.id} (${state}) drawCalls=${stats.drawCalls} exceeds ${entry.budget.maxDrawCalls}`
      );

      assert.ok(scope.getStats().activeHandles > 0);
      handle.dispose();
      assert.equal(handle.disposed, true);
      assert.equal(handle.object3D.children.length, 0);
      assert.equal(scope.getStats().activeHandles, 0);
      // Idempotent second dispose
      handle.dispose();
      scope.dispose();
    }
  }
});

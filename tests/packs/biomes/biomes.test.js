/**
 * @file tests/packs/biomes/biomes.test.js
 * Comprehensive contract, static source hygiene, WorldContentRegistry integration,
 * deterministic elevation/wonder stamping, greedy micro-voxel meshing, and ResourceScope
 * lifecycle tests for Track C `pack_c1_biomes_surface_wonders` (`src/content/packs/biomes/`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import packDefault, { pack, NINE_POLITY_IDS } from '../../../src/content/packs/biomes/index.js';
import {
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import {
  BiomeAndLandformBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const BIOMES_PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/biomes');

const EXPECTED_BIOME_IDS = [
  'c1_biome_morningstar_chalk_escarpment',
  'c1_biome_copperanvil_basalt_fumarole',
  'c1_biome_emeraldbough_root_arch_glade',
  'c1_biome_ironthorn_serrated_glacier_spire',
  'c1_biome_steppe_ochre_yardang_mesa',
  'c1_biome_greyharbor_tidal_coral_arch',
  'c1_biome_astral_meteor_fulgurite_crater',
  'c1_biome_mistfen_peat_spring_terraces',
  'c1_biome_clockwork_ruststone_aqueduct_gorge',
  'c1_biome_saltflat_mirror_prism_basin',
  'c1_biome_autumn_pothole_cascade_gorge',
  'c1_biome_highland_heather_tor_moor',
];

const EXPECTED_POLITY_IDS = [
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
];

function listJsFilesRecursive(dir) {
  const files = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      files.push(...listJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      files.push(abs);
    }
  }
  return files.sort();
}

test('pack_c1_biomes_surface_wonders passes validateAssetPackDescriptor and descriptor invariants', () => {
  assert.equal(pack, packDefault, 'Named export `pack` and default export must be identical');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_biomes_surface_wonders');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'biomes');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...pack.baseClassesUsed], ['BiomeAndLandformBase']);
  assert.deepEqual([...pack.polityIds], EXPECTED_POLITY_IDS);
  assert.deepEqual([...NINE_POLITY_IDS], EXPECTED_POLITY_IDS);

  const result = validateAssetPackDescriptor(pack);
  assert.equal(result.ok, true, `Unexpected pack validation errors: ${JSON.stringify(result.errors)}`);
  assert.equal(result.errors.length, 0);

  assert.equal(pack.entries.length, 12);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_BIOME_IDS
  );

  for (const entry of pack.entries) {
    const entryValidation = validateAssetEntryDescriptor(entry);
    assert.equal(entryValidation.ok, true, `Entry ${entry.id} failed validation`);
    assert.equal(entry.id.startsWith('c1_biome_'), true);
    assert.equal(entry.category, 'biome_wonder');
    assert.equal(entry.domain, 'biomes');
    assert.equal(entry.baseClass, 'BiomeAndLandformBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y >= 4.5 && entry.bounds.max.y <= 10.0);

    assert.ok(entry.colliders.length >= 2, `${entry.id} must declare at least 2 AABB colliders`);
    for (const col of entry.colliders) {
      assert.equal(col.kind, 'aabb');
      assert.equal(col.ownerId, entry.id);
      assert.equal(col.isTrigger, false);
      assert.equal(col.layerMask, 1);
    }

    assert.equal(entry.budget.category, 'biome_wonder');
    assert.equal(entry.budget.geometryMode, 'greedy_micro_voxel');
    assert.equal(entry.budget.maxPrimitives, 240);
    assert.ok(
      entry.budget.declaredPrimitives >= 40 && entry.budget.declaredPrimitives <= 200,
      `${entry.id} declaredPrimitives (${entry.budget.declaredPrimitives}) must be in [40, 200]`
    );
    assert.equal(entry.budget.maxVertices, 18000);
    assert.ok(entry.budget.declaredVertices > 0 && entry.budget.declaredVertices <= 18000);
    assert.equal(entry.budget.maxDrawCalls, 4);
    assert.ok(entry.budget.declaredDrawCalls >= 1 && entry.budget.declaredDrawCalls <= 3);
    assert.deepEqual(
      [...entry.budget.sharedMaterialKeys],
      ['voxel_biome_stone_shared', 'voxel_biome_turf_shared']
    );
    assert.equal(entry.budget.instanced, false);
    assert.equal(entry.budget.voxelSizeMeters, 0.25);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(
      [...entry.budget.geometryPrimitives],
      ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']
    );

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c1_biome_'), true);
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.equal(entry.iconRecipe.track, 'atlas');
    assert.equal(entry.iconRecipe.projection, 'orthographic');
    assert.equal(entry.iconRecipe.geometryId, `geo_${entry.id}`);
    assert.equal(entry.iconRecipe.outputSizePx, 128);
  }
});

test('all JS files in src/content/packs/biomes/ pass auditPackJsSource with 0 violations', () => {
  const jsFiles = listJsFilesRecursive(BIOMES_PACK_DIR);
  assert.ok(jsFiles.length >= 2, 'Expected index.js and voxelWonderBuilder.js in biomes pack');

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absPath).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');
    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `Static gatekeeper violations in ${repoRelPath}: ${JSON.stringify(violations)}`
    );
  }
});

test('registerIntoWorldContentRegistry registers all 12 BiomeAndLandformBase instances with deterministic elevation and voxel stamps', () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c1_biomes_surface_wonders');
  assert.equal(report.domain, 'biomes');
  assert.equal(report.registeredCount, 12);
  assert.equal(report.byBaseClass.BiomeAndLandformBase, 12);
  assert.equal(registry.biomes.size, 12);

  const sampleCoords = [
    [-18.5, -12.0],
    [-6.0, 4.5],
    [0.0, 0.0],
    [9.25, -7.5],
    [22.0, 15.0],
  ];

  for (const expectedId of EXPECTED_BIOME_IDS) {
    const biome = registry.biomes.get(expectedId);
    assert.ok(biome instanceof BiomeAndLandformBase, `${expectedId} must be an instance of BiomeAndLandformBase`);
    assert.equal(biome.id, expectedId);

    // Deterministic non-zero elevation sampling
    const elevationsA = sampleCoords.map(([wx, wz]) => biome.sampleElevationDelta(wx, wz, 42));
    const elevationsB = sampleCoords.map(([wx, wz]) => biome.sampleElevationDelta(wx, wz, 42));
    assert.deepEqual(elevationsA, elevationsB, `${expectedId} sampleElevationDelta must be deterministic`);
    assert.ok(
      elevationsA.some((h) => Number.isFinite(h) && Math.abs(h) > 0.25),
      `${expectedId} sampleElevationDelta must produce non-zero terrain relief`
    );
    const distinctHeights = new Set(elevationsA.map((v) => v.toFixed(3)));
    assert.ok(distinctHeights.size >= 2, `${expectedId} elevation profile must vary across world positions`);

    // Deterministic voxel wonder stamping into a painter mock
    const recordStamps = (seed) => {
      const boxes = [];
      const points = [];
      let totalEstimatedVoxels = 0;
      const painter = {
        box(x0, y0, z0, x1, y1, z1, colorHex) {
          boxes.push([x0, y0, z0, x1, y1, z1, colorHex]);
          assert.ok(y0 >= 10, `${expectedId} must not stamp below base wy=10 (got y0=${y0})`);
          totalEstimatedVoxels += (x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1);
        },
        set(x, y, z, colorHex) {
          points.push([x, y, z, colorHex]);
          assert.ok(y >= 10, `${expectedId} must not stamp below base wy=10 (got y=${y})`);
          totalEstimatedVoxels += 1;
        },
      };
      biome.stampGeologicalWonder(painter, 100, 10, -50, seed);
      return { boxes, points, totalEstimatedVoxels };
    };

    const stampRun1 = recordStamps(7);
    const stampRun2 = recordStamps(7);
    assert.deepEqual(stampRun1, stampRun2, `${expectedId} stampGeologicalWonder must be deterministic`);
    assert.ok(
      stampRun1.boxes.length + stampRun1.points.length >= 6,
      `${expectedId} must emit multi-part geological strata stamps`
    );
    assert.ok(
      stampRun1.totalEstimatedVoxels >= 800,
      `${expectedId} must stamp substantial micro-voxel landform mass`
    );
  }
});

test('ResourceScope lifecycle: pack.load(scope), entry.buildVisual({ scope, variantSeed: 7 }), greedy LODs, and leak-free dispose()', async () => {
  const scope = new ResourceScope('test:biomes');
  const loaded = await pack.load(scope);

  assert.equal(loaded.packId, 'pack_c1_biomes_surface_wonders');
  assert.equal(loaded.entries.length, 12);
  assert.equal(loaded.instances.length, 12);
  for (const inst of loaded.instances) {
    assert.ok(inst instanceof BiomeAndLandformBase);
  }

  const handles = [];
  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope, variantSeed: 7 });
    assert.equal(handle.assetId, entry.id);

    const obj = handle.object3D;
    assert.equal(obj.isMicroVoxelConstruct, true);
    assert.equal(obj.castShadow, true);
    assert.equal(obj.receiveShadow, true);
    assert.equal(obj.disposed, false);
    assert.equal(obj.bounds.min.y, 0, `${entry.id} greedy mesh bounds.min.y must sit at y = 0`);
    assert.ok(obj.bounds.max.y <= entry.bounds.max.y + 1e-6, `${entry.id} mesh height must fit descriptor bounds`);

    const geo = obj.geometryData;
    assert.ok(geo.positions instanceof Float32Array);
    assert.ok(geo.normals instanceof Float32Array);
    assert.ok(geo.colors instanceof Float32Array);
    assert.ok(geo.indices instanceof Uint32Array);
    assert.ok(geo.quadCount >= 40 && geo.quadCount <= entry.budget.maxPrimitives);
    assert.equal(geo.vertexCount, geo.quadCount * 4);
    assert.ok(geo.vertexCount <= entry.budget.maxVertices);
    assert.equal(geo.positions.length, geo.vertexCount * 3);
    assert.equal(geo.normals.length, geo.vertexCount * 3);
    assert.equal(geo.colors.length, geo.vertexCount * 3);
    assert.equal(geo.indices.length, geo.quadCount * 6);

    // Verify outward counter-clockwise right-handed triangle winding on greedy quads
    for (let q = 0; q < geo.quadCount; q += 1) {
      const i0 = geo.indices[q * 6] * 3;
      const i1 = geo.indices[q * 6 + 1] * 3;
      const i2 = geo.indices[q * 6 + 2] * 3;
      const e1x = geo.positions[i1] - geo.positions[i0];
      const e1y = geo.positions[i1 + 1] - geo.positions[i0 + 1];
      const e1z = geo.positions[i1 + 2] - geo.positions[i0 + 2];
      const e2x = geo.positions[i2] - geo.positions[i0];
      const e2y = geo.positions[i2 + 1] - geo.positions[i0 + 1];
      const e2z = geo.positions[i2 + 2] - geo.positions[i0 + 2];
      const cx = e1y * e2z - e1z * e2y;
      const cy = e1z * e2x - e1x * e2z;
      const cz = e1x * e2y - e1y * e2x;
      const dot = cx * geo.normals[i0] + cy * geo.normals[i0 + 1] + cz * geo.normals[i0 + 2];
      assert.ok(dot > 0, `${entry.id} quad ${q} winding does not match outward face normal`);
    }

    // Verify 3-tier monotonic LOD hierarchy
    assert.equal(obj.lodLevels.length, 3);
    const [lod0, lod1, lod2] = obj.lodLevels;
    assert.equal(lod0.quadCount, geo.quadCount);
    assert.ok(
      lod0.quadCount > lod1.quadCount && lod1.quadCount >= lod2.quadCount && lod2.quadCount > 0,
      `${entry.id} LOD quad counts must decrease monotonically: [${lod0.quadCount}, ${lod1.quadCount}, ${lod2.quadCount}]`
    );

    handles.push(handle);
  }

  // Test explicit manual handle.dispose() on first 6 entries (including idempotent double dispose)
  const statsBeforeManual = scope.getStats();
  assert.equal(statsBeforeManual.activeCallbacks, 13); // 1 loaded pack + 12 visual handles

  for (let i = 0; i < 6; i += 1) {
    handles[i].dispose();
    handles[i].dispose(); // idempotent
    assert.equal(handles[i].object3D.disposed, true);
    assert.equal(handles[i].object3D.geometryData.quadCount, 0);
  }

  const statsAfterHalf = scope.getStats();
  assert.equal(statsAfterHalf.activeCallbacks, 7); // 1 loaded pack + 6 remaining visual handles

  // Disposing the ResourceScope automatically disposes remaining 6 handles and loaded pack
  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(loaded.disposed, true);
  for (let i = 6; i < 12; i += 1) {
    assert.equal(handles[i].object3D.disposed, true);
    assert.equal(handles[i].object3D.geometryData.quadCount, 0);
  }

  const finalStats = scope.getStats();
  assert.equal(finalStats.disposed, true);
  assert.equal(finalStats.activeHandles, 0);
  assert.equal(finalStats.activeCallbacks, 0);
  assert.equal(finalStats.activeChildScopes, 0);
  assert.equal(finalStats.errorsCount, 0);
});

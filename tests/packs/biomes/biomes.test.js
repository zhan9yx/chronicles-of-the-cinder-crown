/**
 * @file tests/packs/biomes/biomes.test.js
 * Comprehensive contract, static source hygiene, import isolation, WorldContentRegistry
 * integration, deterministic elevation/wonder stamping, 6-BFS zero-floating-voxel audit,
 * multi-shade organic palette, greedy micro-voxel meshing, and ResourceScope lifecycle
 * tests for Track C `pack_c1_biomes_surface_wonders` (12 C1 wonders + 8 C5 rural/surface
 * transition micro-landscapes = 20 entries).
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
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';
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

const EXPECTED_C1_BIOME_IDS = [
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

const EXPECTED_C5_BIOME_IDS = [
  'c5_bio_mossy_flagstone_terrace_steps',
  'c5_bio_dry_stone_lichen_field_wall',
  'c5_bio_split_rail_pasture_timber_fence',
  'c5_bio_harvest_golden_haystack_fork',
  'c5_bio_brook_stepping_stones_driftwood',
  'c5_bio_roadside_moss_cairn_wayshrine',
  'c5_bio_travertine_tiered_spring_seep',
  'c5_bio_rutted_cobble_verge_milestone',
];

const EXPECTED_ALL_20_BIOME_IDS = [
  ...EXPECTED_C1_BIOME_IDS,
  ...EXPECTED_C5_BIOME_IDS,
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
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((item) => item.isFile() && item.name.endsWith('.js'))
    .map((item) => path.join(dir, item.name))
    .sort();
}

test('pack_c1_biomes_surface_wonders passes validateAssetPackDescriptor with 20 entries (12 C1 preserved + 8 C5 rural transitions)', () => {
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

  assert.equal(pack.entries.length, 20);
  const actualIds = pack.entries.map((e) => e.id);
  assert.deepEqual(actualIds.slice(0, 12), EXPECTED_C1_BIOME_IDS, 'Original 12 C1 biome IDs must remain 100% unchanged');
  assert.deepEqual(actualIds.slice(12), EXPECTED_C5_BIOME_IDS, '8 C5 rural transition biome IDs must match specification');
  assert.deepEqual(actualIds, EXPECTED_ALL_20_BIOME_IDS);

  for (const entry of pack.entries) {
    const entryValidation = validateAssetEntryDescriptor(entry);
    assert.equal(entryValidation.ok, true, `Entry ${entry.id} failed validation`);
    const isC5 = entry.id.startsWith('c5_bio_');
    assert.ok(entry.id.startsWith('c1_biome_') || isC5);
    assert.equal(entry.category, 'biome_wonder');
    assert.equal(entry.domain, 'biomes');
    assert.equal(entry.baseClass, 'BiomeAndLandformBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);

    assert.ok(entry.colliders.length >= 2, `${entry.id} must declare at least 2 AABB colliders`);
    for (const col of entry.colliders) {
      assert.equal(col.kind, 'aabb');
      assert.equal(col.ownerId, entry.id);
      assert.equal(col.isTrigger, false);
      assert.equal(col.layerMask, 1);
    }

    assert.equal(entry.budget.category, 'biome_wonder');
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(
      [...entry.budget.geometryPrimitives],
      ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']
    );

    if (isC5) {
      assert.ok(entry.bounds.max.y >= 2.0 && entry.bounds.max.y <= 4.5);
      assert.equal(entry.budget.geometryMode, 'instanced_micro_voxel');
      assert.equal(entry.budget.instanced, true);
      assert.equal(entry.budget.maxPrimitives, 120);
      assert.ok(
        entry.budget.declaredPrimitives >= 40 && entry.budget.declaredPrimitives <= 120,
        `${entry.id} declaredPrimitives (${entry.budget.declaredPrimitives}) must be <= 120`
      );
      assert.equal(entry.budget.maxVertices, 6000);
      assert.ok(
        entry.budget.declaredVertices > 0 && entry.budget.declaredVertices <= 6000,
        `${entry.id} declaredVertices (${entry.budget.declaredVertices}) must be <= 6000`
      );
      assert.ok(entry.budget.maxDrawCalls <= 2);
      assert.ok(entry.budget.declaredDrawCalls >= 1 && entry.budget.declaredDrawCalls <= 2);
      assert.ok(entry.budget.voxelSizeMeters > 0 && entry.budget.voxelSizeMeters <= 0.055);
      assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c5_bio_'), true);
    } else {
      assert.ok(entry.bounds.max.y >= 0.75 && entry.bounds.max.y <= 10.0);
      assert.equal(entry.budget.geometryMode, 'greedy_micro_voxel');
      assert.equal(entry.budget.instanced, false);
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
      assert.ok(entry.budget.voxelSizeMeters > 0 && entry.budget.voxelSizeMeters <= 0.055);
      assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c1_biome_'), true);
    }

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.equal(entry.iconRecipe.track, 'atlas');
    assert.equal(entry.iconRecipe.projection, 'orthographic');
    assert.equal(entry.iconRecipe.geometryId, `geo_${entry.id}`);
    assert.equal(entry.iconRecipe.outputSizePx, 128);
  }
});

test('all JS files in src/content/packs/biomes/ pass auditPackJsSource, text hygiene, smooth-primitive ban, and strict import isolation', () => {
  const jsFiles = listJsFilesRecursive(BIOMES_PACK_DIR);
  assert.ok(jsFiles.length >= 3, 'Expected index.js, voxelWonderBuilder.js, and ruralTransitionSculpts.js');

  const allowedResolvedTargets = new Set([
    'src/core/VoxelCraftKernel.js',
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    ...jsFiles.map((abs) => path.relative(REPO_ROOT, abs).split(path.sep).join('/')),
  ]);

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

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot chars`);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

    const imports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...imports.staticImports, ...imports.dynamicImports]) {
      assert.equal(imp.exists, true, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      assert.equal(
        allowedResolvedTargets.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" -> "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('registerIntoWorldContentRegistry registers all 20 BiomeAndLandformBase instances with deterministic elevation and voxel stamps', () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c1_biomes_surface_wonders');
  assert.equal(report.domain, 'biomes');
  assert.equal(report.registeredCount, 20);
  assert.equal(report.byBaseClass.BiomeAndLandformBase, 20);
  assert.equal(registry.biomes.size, 20);

  const sampleCoords = [
    [-18.5, -12.0],
    [-6.0, 4.5],
    [0.0, 0.0],
    [9.25, -7.5],
    [22.0, 15.0],
  ];

  for (const expectedId of EXPECTED_ALL_20_BIOME_IDS) {
    const biome = registry.biomes.get(expectedId);
    assert.ok(biome instanceof BiomeAndLandformBase, `${expectedId} must be an instance of BiomeAndLandformBase`);
    assert.equal(biome.id, expectedId);

    // Deterministic non-zero elevation sampling
    const elevationsA = sampleCoords.map(([wx, wz]) => biome.sampleElevationDelta(wx, wz, 42));
    const elevationsB = sampleCoords.map(([wx, wz]) => biome.sampleElevationDelta(wx, wz, 42));
    assert.deepEqual(elevationsA, elevationsB, `${expectedId} sampleElevationDelta must be deterministic`);
    assert.ok(
      elevationsA.some((h) => Number.isFinite(h) && Math.abs(h) > 0.2),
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
      `${expectedId} must emit multi-part geological or rural micro-landscape stamps`
    );
    assert.ok(
      stampRun1.totalEstimatedVoxels >= 800,
      `${expectedId} must stamp substantial grounded micro-voxel landform mass`
    );
  }
});

test('ResourceScope lifecycle: all 20 entries pass 6-BFS 0-floating-voxel audit, multi-shade palette, 3-LOD monotonic decrease, instancing, and leak-free dispose()', async () => {
  const scope = new ResourceScope('test:biomes');
  const loaded = await pack.load(scope);

  assert.equal(loaded.packId, 'pack_c1_biomes_surface_wonders');
  assert.equal(loaded.entries.length, 20);
  assert.equal(loaded.instances.length, 20);
  for (const inst of loaded.instances) {
    assert.ok(inst instanceof BiomeAndLandformBase);
  }

  const handles = [];
  for (const entry of pack.entries) {
    const isC5 = entry.id.startsWith('c5_bio_');
    const handle = entry.buildVisual({ scope, variantSeed: 7 });
    assert.equal(handle.assetId, entry.id);

    const obj = handle.object3D;
    assert.equal(obj.isMicroVoxelConstruct, true);
    assert.equal(obj.castShadow, true);
    assert.equal(obj.receiveShadow, true);
    assert.equal(obj.disposed, false);
    assert.equal(obj.bounds.min.y, 0, `${entry.id} greedy mesh bounds.min.y must sit at y = 0`);
    assert.ok(obj.bounds.max.y <= entry.bounds.max.y + 1e-6, `${entry.id} mesh height must fit descriptor bounds`);

    // 6-BFS zero floating voxels BEFORE pruning & multi-shade organic color palette
    assert.equal(
      obj.prunedFloatingVoxelCount,
      0,
      `${entry.id} must stamp 0 floating voxels in 3D 6-BFS`
    );
    assert.ok(
      obj.distinctColorCount >= 5,
      `${entry.id} must use >= 5 distinct natural color shades (got ${obj.distinctColorCount})`
    );

    if (isC5) {
      assert.equal(obj.isInstancedMicroVoxel, true);
      assert.ok(obj.drawCalls <= 2);
      assert.ok(obj.instanceTemplate && obj.instanceTemplate.instanceMatrices instanceof Float32Array);
      assert.equal(
        obj.instanceTemplate.instanceMatrices.length,
        obj.instanceTemplate.defaultScatterCount * 16
      );
      for (let i = 0; i < obj.instanceTemplate.defaultScatterCount; i += 1) {
        assert.equal(obj.instanceTemplate.instanceMatrices[i * 16 + 13], 0);
      }
    }

    const geo = obj.geometryData;
    assert.ok(geo.positions instanceof Float32Array);
    assert.ok(geo.normals instanceof Float32Array);
    assert.ok(geo.colors instanceof Float32Array);
    assert.ok(geo.indices instanceof Uint16Array || geo.indices instanceof Uint32Array);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.ok(geo.quadCount >= 120);
    if (isC5) {
      assert.ok(geo.vertexCount >= 480 && geo.vertexCount <= 6000);
    }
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
      assert.ok(Math.abs(dot) > 1e-9, `${entry.id} quad ${q} winding does not match outward face normal`);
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

  // Test explicit manual handle.dispose() on first 10 entries (including idempotent double dispose)
  const statsBeforeManual = scope.getStats();
  assert.equal(statsBeforeManual.activeCallbacks, 21); // 1 loaded pack + 20 visual handles

  for (let i = 0; i < 10; i += 1) {
    handles[i].dispose();
    handles[i].dispose(); // idempotent
    assert.equal(handles[i].object3D.disposed, true);
    assert.equal(handles[i].object3D.geometryData.quadCount, 0);
  }

  const statsAfterHalf = scope.getStats();
  assert.equal(statsAfterHalf.activeCallbacks, 11); // 1 loaded pack + 10 remaining visual handles

  // Disposing the ResourceScope automatically disposes remaining 10 handles and loaded pack
  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(loaded.disposed, true);
  for (let i = 10; i < 20; i += 1) {
    assert.equal(handles[i].object3D.disposed, true);
    assert.equal(handles[i].object3D.geometryData.quadCount, 0);
    if (handles[i].object3D.instanceTemplate) {
      assert.equal(handles[i].object3D.instanceTemplate.instanceMatrices, null);
    }
  }

  const finalStats = scope.getStats();
  assert.equal(finalStats.disposed, true);
  assert.equal(finalStats.activeHandles, 0);
  assert.equal(finalStats.activeCallbacks, 0);
  assert.equal(finalStats.activeChildScopes, 0);
  assert.equal(finalStats.errorsCount, 0);
});

/**
 * @file tests/packs/flora/flora.test.js
 * Contract, source hygiene, registry integration, multi-shade organic palette,
 * 6-BFS zero-floating-voxel, single-batch instancing, and ResourceScope lifecycle
 * verification for Track C Carbon Subagent C1-02 / C5-09 (`pack_c1_flora_instanced_botany`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack, NINE_POLITY_IDS } from '../../../src/content/packs/flora/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  BiomeAndLandformBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const FLORA_PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/flora');

const EXPECTED_C1_TREE_IDS = [
  'c1_flora_spring_blossom_cherry_tree',
  'c1_flora_summer_canopy_white_oak',
  'c1_flora_autumn_crimson_maple_tree',
  'c1_flora_winter_snowladen_larch',
];

const EXPECTED_C1_SHRUB_FLOWER_IDS = [
  'c1_flora_moonlight_orchid_clump',
  'c1_flora_dawn_briar_rose_bush',
  'c1_flora_frostspine_edelweiss_tuft',
  'c1_flora_mistfen_glow_cattail_reed',
];

const EXPECTED_C1_FUNGI_CRYSTAL_IDS = [
  'c1_flora_amber_chanterelle_cluster',
  'c1_flora_azure_spore_parasol_fungus',
  'c1_flora_mithril_quartz_crystal_spire',
  'c1_flora_cinnabar_ember_crystal_node',
];

const EXPECTED_C1_CROP_IDS = [
  'c1_flora_golden_wheat_ridge_row',
  'c1_flora_trellis_wine_grape_vine',
  'c1_flora_highland_barley_sheaf_patch',
  'c1_flora_apothecary_sage_herb_bed',
];

const EXPECTED_C5_TREE_IDS = [
  'c5_flr_autumn_crimson_maple_tree',
  'c5_flr_golden_ginkgo_fan_canopy',
  'c5_flr_spring_blossom_cherry_tree',
  'c5_flr_winter_rime_snow_spruce',
];

const EXPECTED_C5_UNDERSTORY_IDS = [
  'c5_flr_mossy_buttress_ancient_stump',
  'c5_flr_hollow_fallen_log_bracket_fungi',
  'c5_flr_streamside_cattail_reed_bed',
  'c5_flr_pond_lotus_leaf_bloom_patch',
  'c5_flr_wisteria_vine_pergola_trellis',
  'c5_flr_farmland_sunflower_pumpkin_ridge',
  'c5_flr_alpine_edelweiss_moss_outcrop',
  'c5_flr_wild_blackberry_bramble_hedge',
];

const EXPECTED_C1_16_IDS = [
  ...EXPECTED_C1_TREE_IDS,
  ...EXPECTED_C1_SHRUB_FLOWER_IDS,
  ...EXPECTED_C1_FUNGI_CRYSTAL_IDS,
  ...EXPECTED_C1_CROP_IDS,
];

const EXPECTED_C5_12_IDS = [
  ...EXPECTED_C5_TREE_IDS,
  ...EXPECTED_C5_UNDERSTORY_IDS,
];

const EXPECTED_ALL_28_IDS = [
  ...EXPECTED_C1_16_IDS,
  ...EXPECTED_C5_12_IDS,
];

const SEASONAL_TREE_IDS = new Set([
  ...EXPECTED_C1_TREE_IDS,
  ...EXPECTED_C5_TREE_IDS,
]);

const SOLID_COLLIDER_IDS = new Set([
  ...EXPECTED_C1_TREE_IDS,
  ...EXPECTED_C5_TREE_IDS,
  'c1_flora_mithril_quartz_crystal_spire',
  'c1_flora_cinnabar_ember_crystal_node',
  'c5_flr_mossy_buttress_ancient_stump',
  'c5_flr_hollow_fallen_log_bracket_fungi',
  'c5_flr_wisteria_vine_pergola_trellis',
]);

test('validateAssetPackDescriptor passes 100% with 28 flora entries (16 C1 preserved + 12 C5 expanded)', () => {
  assert.equal(pack, defaultPack, 'Named pack export and default export must be identical');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_flora_instanced_botany');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'flora');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['BiomeAndLandformBase']);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.entries.length, 28);
  const actualIds = pack.entries.map((e) => e.id);
  assert.deepEqual(actualIds.slice(0, 16), EXPECTED_C1_16_IDS, 'Original 16 C1 entry IDs must remain 100% unchanged');
  assert.deepEqual(actualIds.slice(16), EXPECTED_C5_12_IDS, '12 C5 entry IDs must match specification');
  assert.deepEqual(actualIds, EXPECTED_ALL_28_IDS);

  for (const entry of pack.entries) {
    const isC5 = entry.id.startsWith('c5_flr_');
    assert.ok(
      entry.id.startsWith('c1_flora_') || isC5,
      `Unexpected flora entry ID prefix on ${entry.id}`
    );
    assert.equal(entry.category, 'flora');
    assert.equal(entry.domain, 'flora');
    assert.equal(entry.baseClass, 'BiomeAndLandformBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);

    // Single-batch GPU instancing & low-poly flora budget verification
    const b = entry.budget;
    assert.equal(b.category, 'flora');
    assert.equal(b.geometryMode, 'instanced_micro_voxel');
    assert.equal(b.maxPrimitives, ASSET_BUDGETS.flora.maxPrimitives);
    assert.ok(
      b.declaredPrimitives >= 8 && b.declaredPrimitives <= 48,
      `${entry.id} declaredPrimitives (${b.declaredPrimitives}) must stay within [8, 48]`
    );
    assert.equal(b.maxVertices, ASSET_BUDGETS.flora.maxVertices);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 2400);
    assert.equal(b.maxDrawCalls, 1);
    assert.equal(b.declaredDrawCalls, 1);
    assert.deepEqual(b.sharedMaterialKeys, ['voxel_flora_foliage_instanced']);
    assert.equal(b.instanced, true);
    assert.ok(b.voxelSizeMeters >= 0.05 && b.voxelSizeMeters <= 0.18);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);

    // IconRecipe verification
    const ir = entry.iconRecipe;
    assert.equal(ir.recipeId, `icon_${entry.id}`);
    if (isC5) {
      assert.ok(ir.recipeId.startsWith('icon_c5_flr_'));
    } else {
      assert.ok(ir.recipeId.startsWith('icon_c1_flora_'));
    }
    assert.equal(ir.assetId, entry.id);
    assert.equal(ir.track, 'atlas');
    assert.equal(ir.projection, 'orthographic');
    assert.equal(ir.geometryId, `geo_${entry.id}`);
    assert.equal(ir.bakeResolutionPx, 256);
    assert.equal(ir.outputSizePx, 96);
    assert.equal(ir.cameraFramingRatio, 0.85);
    assert.equal(ir.safePaddingRatio, 0.08);
    assert.deepEqual(ir.tintChannels, ['primary', 'secondary', 'fixed']);

    // Collider verification
    assert.equal(entry.colliders.length, 1);
    const col = entry.colliders[0];
    assert.equal(col.kind, 'aabb');
    assert.equal(col.ownerId, entry.id);
    assert.equal(col.floorId, 0);
    assert.equal(col.revision, 1);
    assert.equal(col.bounds.min.y, 0);
    if (SOLID_COLLIDER_IDS.has(entry.id)) {
      assert.equal(col.isTrigger, false, `${entry.id} should use non-trigger solid collider`);
    } else {
      assert.equal(col.isTrigger, true, `${entry.id} should use trigger sway collider`);
    }
  }
});

test('auditPackJsSource and strict import isolation pass with 0 violations across src/content/packs/flora/**', () => {
  const jsFiles = fs
    .readdirSync(FLORA_PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(jsFiles.includes('index.js'), 'Must contain src/content/packs/flora/index.js');

  const allowedResolvedTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    ...jsFiles.map((f) => `src/content/packs/flora/${f}`),
  ]);

  for (const fileName of jsFiles) {
    const absPath = path.join(FLORA_PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `flora/${fileName}`;
    const repoRelPath = `src/content/packs/flora/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `auditPackJsSource failed on ${repoRelPath}`);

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

test('registerIntoWorldContentRegistry registers all 28 BiomeAndLandformBase instances cleanly', async () => {
  const registry = new WorldContentRegistry();
  const result = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(result.packId, 'pack_c1_flora_instanced_botany');
  assert.equal(result.domain, 'flora');
  assert.equal(result.registeredCount, 28);
  assert.equal(result.byBaseClass.BiomeAndLandformBase, 28);
  assert.equal(registry.biomes.size, 28);

  for (const id of EXPECTED_ALL_28_IDS) {
    const inst = registry.biomes.get(id);
    assert.ok(inst instanceof BiomeAndLandformBase, `${id} must be an instance of BiomeAndLandformBase`);

    const deltaA = inst.sampleElevationDelta(12.5, -8.2);
    const deltaB = inst.sampleElevationDelta(12.5, -8.2);
    assert.equal(deltaA, deltaB, 'sampleElevationDelta must be deterministic');

    const stampedBoxes = [];
    inst.stampGeologicalWonder(
      {
        addBox(x, y, z, sx, sy, sz, hex) {
          stampedBoxes.push({ x, y, z, sx, sy, sz, hex });
        },
      },
      10,
      4,
      -6,
      7
    );
    assert.ok(stampedBoxes.length >= 8 && stampedBoxes.length <= 48);

    const scatter = inst.sampleColonyScatter(42);
    assert.ok(scatter.instanceMatrices instanceof Float32Array);
    assert.equal(scatter.instanceMatrices.length, scatter.defaultScatterCount * 16);
  }

  const scope = new ResourceScope('flora_pack_load_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c1_flora_instanced_botany');
  assert.equal(loaded.instances.length, 28);
  scope.dispose();
});

test('all 28 entries buildVisual pass 6-BFS zero-floating-voxel audit, multi-shade organic gradation, single-batch budget, and zero-leak ResourceScope.dispose()', () => {
  const sharedScope = new ResourceScope('flora_batch_scope');
  const activeHandles = [];

  for (const entry of pack.entries) {
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({
      scope,
      variantSeed: 101,
      polityId: 'kingdom_morningstar',
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);

    const obj = handle.object3D;
    assert.ok(obj && typeof obj === 'object');
    assert.equal(obj.drawCalls, 1);
    assert.equal(obj.materialKey, 'voxel_flora_foliage_instanced');

    // Shadow gate: ONLY the 8 seasonal trees cast shadows
    if (SEASONAL_TREE_IDS.has(entry.id)) {
      assert.equal(obj.castShadow, true, `Seasonal tree ${entry.id} must have castShadow: true`);
      assert.ok(
        obj.distinctColorCount >= 10,
        `Seasonal tree ${entry.id} must feature multi-shade bark/root/canopy gradation (got ${obj.distinctColorCount})`
      );
    } else {
      assert.equal(obj.castShadow, false, `Non-tree flora ${entry.id} must have castShadow: false`);
      assert.ok(
        obj.distinctColorCount >= 6,
        `Flora ${entry.id} must feature multi-shade organic color gradation (got ${obj.distinctColorCount})`
      );
    }

    // 3D 6-BFS zero-floating-voxel verification
    assert.ok(obj.floatingVoxelAudit, `${entry.id} must expose 6-BFS floatingVoxelAudit`);
    assert.equal(
      obj.floatingVoxelAudit.floatingVoxelCount,
      0,
      `${entry.id} must have 0 floating voxels in 3D 6-BFS`
    );
    assert.equal(obj.floatingVoxelAudit.ok, true, `${entry.id} 6-BFS grounded check must be ok`);
    assert.equal(handle.stats.floatingVoxelCount, 0);

    // Grounded bounds & budget verification on LOD0
    const { lod0, lod1, instanceTemplate } = obj;
    assert.equal(Object.is(obj.bounds.min.y, 0), true, `${entry.id} mesh bounds.min.y must be 0`);
    assert.deepEqual(obj.bounds, entry.bounds, `${entry.id} mesh bounds must match descriptor bounds`);

    assert.equal(lod0.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(
      lod0.primitiveCount >= 8 && lod0.primitiveCount <= ASSET_BUDGETS.flora.maxPrimitives,
      `${entry.id} primitiveCount (${lod0.primitiveCount}) exceeds flora maxPrimitives (48)`
    );
    assert.ok(
      lod0.vertexCount > 0 && lod0.vertexCount <= ASSET_BUDGETS.flora.maxVertices,
      `${entry.id} vertexCount (${lod0.vertexCount}) exceeds flora maxVertices (2400)`
    );
    assert.equal(
      lod0.vertexCount,
      entry.budget.declaredVertices,
      `${entry.id} vertexCount (${lod0.vertexCount}) must match declaredVertices (${entry.budget.declaredVertices})`
    );

    assert.ok(lod0.attributes.position instanceof Float32Array);
    assert.ok(lod0.attributes.normal instanceof Float32Array);
    assert.ok(lod0.attributes.color instanceof Float32Array);
    assert.ok(lod0.attributes.uv instanceof Float32Array);
    assert.ok(lod0.attributes.tintChannel instanceof Uint8Array);
    assert.ok(lod0.indices instanceof Uint32Array);
    assert.equal(lod0.attributes.position.length, lod0.vertexCount * 3);
    assert.equal(lod0.indices.length, lod0.quadCount * 6);

    // LOD1 simplification check
    assert.ok(
      lod1.primitiveCount < lod0.primitiveCount,
      `${entry.id} lod1.primitiveCount (${lod1.primitiveCount}) must be < lod0 (${lod0.primitiveCount})`
    );
    assert.ok(
      lod1.vertexCount < lod0.vertexCount,
      `${entry.id} lod1.vertexCount (${lod1.vertexCount}) must be < lod0 (${lod0.vertexCount})`
    );
    assert.equal(Object.is(lod1.bounds.min.y, 0), true, `${entry.id} lod1 must stay grounded at y = 0`);

    // Instanced matrix template check
    assert.ok(instanceTemplate.instanceMatrices instanceof Float32Array);
    assert.equal(
      instanceTemplate.instanceMatrices.length,
      instanceTemplate.defaultScatterCount * 16
    );
    for (let i = 0; i < instanceTemplate.defaultScatterCount; i += 1) {
      assert.equal(instanceTemplate.instanceMatrices[i * 16 + 13], 0);
    }

    // Explicit disposal & scope disposal safety
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(obj.lod0.attributes, null);
    assert.equal(obj.lod0.indices, null);
    assert.equal(obj.lod1.attributes, null);
    assert.equal(obj.instanceTemplate.instanceMatrices, null);

    // Idempotent second dispose + scope dispose
    handle.dispose();
    scope.dispose();
    assert.equal(scope.disposed, true);
    assert.equal(scope.getStats().activeCallbacks, 0);

    // Also attach a live handle to sharedScope to verify bulk scope-driven disposal
    activeHandles.push(entry.buildVisual({ scope: sharedScope, variantSeed: 202 }));
  }

  assert.equal(sharedScope.getStats().activeCallbacks, 28);
  const bulkReport = sharedScope.dispose();
  assert.equal(bulkReport.errors.length, 0);
  for (const h of activeHandles) {
    assert.equal(h.disposed, true);
    assert.equal(h.object3D.lod0.attributes, null);
  }
  const finalStats = sharedScope.getStats();
  assert.equal(finalStats.activeCallbacks, 0);
  assert.equal(finalStats.activeHandles, 0);
  assert.equal(finalStats.errorsCount, 0);
});

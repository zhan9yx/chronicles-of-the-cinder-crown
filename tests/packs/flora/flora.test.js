/**
 * @file tests/packs/flora/flora.test.js
 * Contract, source hygiene, registry integration, and micro-voxel geometry verification
 * for Track C Carbon Subagent C1-02 (`pack_c1_flora_instanced_botany`).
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

const EXPECTED_TREE_IDS = [
  'c1_flora_spring_blossom_cherry_tree',
  'c1_flora_summer_canopy_white_oak',
  'c1_flora_autumn_crimson_maple_tree',
  'c1_flora_winter_snowladen_larch',
];

const EXPECTED_SHRUB_FLOWER_IDS = [
  'c1_flora_moonlight_orchid_clump',
  'c1_flora_dawn_briar_rose_bush',
  'c1_flora_frostspine_edelweiss_tuft',
  'c1_flora_mistfen_glow_cattail_reed',
];

const EXPECTED_FUNGI_CRYSTAL_IDS = [
  'c1_flora_amber_chanterelle_cluster',
  'c1_flora_azure_spore_parasol_fungus',
  'c1_flora_mithril_quartz_crystal_spire',
  'c1_flora_cinnabar_ember_crystal_node',
];

const EXPECTED_CROP_IDS = [
  'c1_flora_golden_wheat_ridge_row',
  'c1_flora_trellis_wine_grape_vine',
  'c1_flora_highland_barley_sheaf_patch',
  'c1_flora_apothecary_sage_herb_bed',
];

const EXPECTED_ALL_16_IDS = [
  ...EXPECTED_TREE_IDS,
  ...EXPECTED_SHRUB_FLOWER_IDS,
  ...EXPECTED_FUNGI_CRYSTAL_IDS,
  ...EXPECTED_CROP_IDS,
];

const SOLID_COLLIDER_IDS = new Set([
  ...EXPECTED_TREE_IDS,
  'c1_flora_mithril_quartz_crystal_spire',
  'c1_flora_cinnabar_ember_crystal_node',
]);

test('validateAssetPackDescriptor passes 100% with 16 canonical flora entries', () => {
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

  assert.equal(pack.entries.length, 16);
  const actualIds = pack.entries.map((e) => e.id);
  assert.deepEqual(actualIds, EXPECTED_ALL_16_IDS);

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c1_flora_'));
    assert.equal(entry.category, 'flora');
    assert.equal(entry.domain, 'flora');
    assert.equal(entry.baseClass, 'BiomeAndLandformBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);

    // Budget verification
    const b = entry.budget;
    assert.equal(b.category, 'flora');
    assert.equal(b.geometryMode, 'instanced_micro_voxel');
    assert.equal(b.maxPrimitives, ASSET_BUDGETS.flora.maxPrimitives);
    assert.ok(b.declaredPrimitives >= 8 && b.declaredPrimitives <= 46);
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
    assert.ok(ir.recipeId.startsWith('icon_c1_flora_'));
    assert.equal(ir.assetId, entry.id);
    assert.equal(ir.track, 'atlas');
    assert.equal(ir.projection, 'orthographic');
    assert.equal(ir.geometryId, `geo_${entry.id}`);
    assert.equal(ir.bakeResolutionPx, 256);
    assert.equal(ir.outputSizePx, 96);
    assert.equal(ir.cameraFramingRatio, 0.85);
    assert.equal(ir.safePaddingRatio, 0.08);
    assert.deepEqual(ir.tintChannels, ['primary', 'secondary', 'fixed']);

    // Collider verification: trees & crystals solid; shrubs/flowers, fungi & crops trigger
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

test('registerIntoWorldContentRegistry registers all 16 BiomeAndLandformBase instances cleanly', async () => {
  const registry = new WorldContentRegistry();
  const result = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(result.packId, 'pack_c1_flora_instanced_botany');
  assert.equal(result.domain, 'flora');
  assert.equal(result.registeredCount, 16);
  assert.equal(result.byBaseClass.BiomeAndLandformBase, 16);
  assert.equal(registry.biomes.size, 16);

  for (const id of EXPECTED_ALL_16_IDS) {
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
  assert.equal(loaded.instances.length, 16);
  scope.dispose();
});

test('all 16 entries buildVisual produce grounded greedy micro-voxel buffers within flora budget and dispose cleanly', () => {
  const treeIdSet = new Set(EXPECTED_TREE_IDS);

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

    // Shadow gate: ONLY the 4 seasonal trees cast shadows
    if (treeIdSet.has(entry.id)) {
      assert.equal(obj.castShadow, true, `Seasonal tree ${entry.id} must have castShadow: true`);
    } else {
      assert.equal(obj.castShadow, false, `Non-tree flora ${entry.id} must have castShadow: false`);
    }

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
  }
});

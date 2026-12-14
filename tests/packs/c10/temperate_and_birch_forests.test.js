/**
 * @file tests/packs/c10/temperate_and_birch_forests.test.js
 * Contract, source hygiene, 4-level import isolation, discoveryMeta/i18n,
 * V2 VoxelCraftKernel 26-neighbor Baked Vertex AO, multi-stratum height &
 * exposed pigment gradation, 3D 6-BFS zero-floating-voxel, LOD0/1/2 downsampling,
 * WorldContentRegistry integration, and zero-leak ResourceScope lifecycle tests
 * for Wave 8 Round C10 / R1-02 (`pack_c10_temperate_and_birch_forests`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  PACK_ID,
  NINE_POLITY_IDS,
  BIRCH_FOREST_FLORA_ENTRIES,
  verifyTemperateBirchPackContract,
} from '../../../src/content/packs/flora/temperate_and_birch_forests/index.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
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
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(REPO_ROOT, 'src/content/packs/flora/temperate_and_birch_forests');

const FORBIDDEN_DISCOVERY_FIELDS = [
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
];

const SMOOTH_WORD_RE = /\b(sphere|cylinder|cone|torus|capsule|ring|circle)\b/i;

const EXPECTED_TALL_TREE_NAMES = [
  '盘根巨白桦',
  '双干银皮桦',
  '金叶大秋枫',
  '赤红五角枫',
  '临水长垂柳',
  '多层冠古橡',
  '青苔老山毛榉',
  '高耸白杨树',
  '花果野樱树',
  '苍翠鹅掌楸',
  '藤缠古榆树',
  '林缘歪脖槐',
];

const EXPECTED_MID_SHRUB_NAMES = [
  '白桦幼树丛',
  '绣球花灌丛',
  '野蔷薇花篱',
  '蓝莓果灌木',
  '榛子阔叶灌',
  '金缕梅花丛',
  '山茱萸红枝',
  '林荫忍冬丛',
  '荚蒾白花灌',
  '紫果接骨木',
  '黄叶小檗丛',
  '常春藤树桩',
];

const EXPECTED_LOW_GROUNDCOVER_NAMES = [
  '阔叶蕨类丛',
  '卷叶翠羽蕨',
  '三叶野花坪',
  '蓝铃花草簇',
  '林间白雏菊',
  '金盏蒲公英',
  '苔藓横倒木',
  '菌生腐木桩',
  '落叶松果垫',
  '溪岸菖蒲丛',
  '斑叶虎耳草',
  '林底青苔石',
];

test('pack_c10_temperate_and_birch_forests passes AssetPackContract, i18n, discoveryMeta, and copy hygiene across all 36 flora entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.packId, 'pack_c10_temperate_and_birch_forests');
  assert.equal(PACK_ID, 'pack_c10_temperate_and_birch_forests');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.domain, 'flora');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['BiomeAndLandformBase']);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.equal(pack.entries.length, 36);
  assert.equal(BIRCH_FOREST_FLORA_ENTRIES.length, 36);

  const contractCheck = validateAssetPackDescriptor(pack);
  assert.equal(contractCheck.ok, true, JSON.stringify(contractCheck.errors, null, 2));
  assert.equal(verifyTemperateBirchPackContract().ok, true);

  const tallEntries = pack.entries.slice(0, 12);
  const shrubEntries = pack.entries.slice(12, 24);
  const groundEntries = pack.entries.slice(24, 36);

  assert.deepEqual(
    tallEntries.map((e) => e.name),
    EXPECTED_TALL_TREE_NAMES
  );
  assert.deepEqual(
    shrubEntries.map((e) => e.name),
    EXPECTED_MID_SHRUB_NAMES
  );
  assert.deepEqual(
    groundEntries.map((e) => e.name),
    EXPECTED_LOW_GROUNDCOVER_NAMES
  );

  const seenIds = new Set();
  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c10_bir_'), `Entry ID ${entry.id} must start with c10_bir_`);
    assert.equal(seenIds.has(entry.id), false, `Duplicate ID ${entry.id}`);
    seenIds.add(entry.id);

    assert.equal(entry.category, 'flora');
    assert.equal(entry.domain, 'flora');
    assert.equal(entry.baseClass, 'BiomeAndLandformBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);

    assert.match(entry.name, /^[\u4e00-\u9fff]{2,6}$/, `${entry.id} name "${entry.name}" must be 2-6 pure Hanzi`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length (${entry.lore.length}) must stay within 25..60 chars`
    );
    assert.equal(entry.name.includes('\u00b7'), false);
    assert.equal(entry.lore.includes('\u00b7'), false);
    assert.equal(SMOOTH_WORD_RE.test(entry.id), false, `Smooth word in id ${entry.id}`);
    assert.equal(SMOOTH_WORD_RE.test(entry.nameEn), false, `Smooth word in nameEn ${entry.nameEn}`);

    const expectedNameKey = `pack.c10.flora.${entry.id}.name`;
    const expectedLoreKey = `pack.c10.flora.${entry.id}.lore`;
    assert.equal(entry.i18nKey, expectedNameKey);
    assert.equal(entry.i18nLoreKey, expectedLoreKey);

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c10_bir_'));
    assert.equal(entry.iconRecipe.assetId, entry.id);

    const b = entry.budget;
    assert.equal(b.category, 'flora');
    assert.equal(b.maxPrimitives, ASSET_BUDGETS.flora.maxPrimitives);
    assert.ok(b.declaredPrimitives >= 20 && b.declaredPrimitives <= 48);
    assert.equal(b.maxVertices, ASSET_BUDGETS.flora.maxVertices);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 2400);
    assert.equal(b.maxDrawCalls, 1);
    assert.equal(b.declaredDrawCalls, 1);
    assert.equal(b.instanced, true);
    if (entry.floraStratum === 'tall_canopy_tree') {
      assert.ok(b.voxelSizeMeters >= 0.035 && b.voxelSizeMeters <= 0.052);
    } else {
      assert.ok(b.voxelSizeMeters >= 0.018 && b.voxelSizeMeters <= 0.035);
    }
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);

    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object', `${entry.id} missing discoveryMeta`);
    const dmCheck = validateAssetDiscoveryMeta(dm);
    assert.equal(dmCheck.ok, true, `${entry.id} discoveryMeta failed: ${JSON.stringify(dmCheck.errors)}`);
    assert.equal(dm.schemaVersion, 1);
    assert.ok([0, 1, 2].includes(dm.rarityTier), `${entry.id} rarityTier must be 0, 1, or 2`);
    assert.equal(dm.provenanceEligible, false);
    assert.deepEqual(dm.biomeTags, ['temperate_forest', 'whitebirch_sylvan_woods']);
    assert.deepEqual(dm.climateTags, ['temperate_humid']);
    assert.deepEqual(dm.cultureTags, ['polity_emeraldbough', 'polity_morningstar']);
    assert.equal(dm.hubAnchorTag, 'capital_emeraldbough_whitebirch');
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, expectedNameKey);
    assert.equal(dm.i18nLoreKey, expectedLoreKey);
    for (const forbiddenKey of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(forbiddenKey in dm, false, `${entry.id} discoveryMeta must not contain ${forbiddenKey}`);
    }
  }
});

test('strict 4-level import isolation, zero smooth primitives, zero middle-dots, and zero copy/IP issues across subpack sources', () => {
  const jsFiles = fs
    .readdirSync(SUBPACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(jsFiles.includes('index.js'));

  const allowedResolvedTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    ...jsFiles.map((f) => `src/content/packs/flora/temperate_and_birch_forests/${f}`),
  ]);

  for (const fileName of jsFiles) {
    const absPath = path.join(SUBPACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `flora/temperate_and_birch_forests/${fileName}`;
    const repoRelPath = `src/content/packs/flora/temperate_and_birch_forests/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `auditPackJsSource failed on ${repoRelPath}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);
    assert.equal(SMOOTH_WORD_RE.test(source), false, `${repoRelPath} must contain zero smooth geometry words`);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

    const copyIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(copyIssues, [], `Copy/IP issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`);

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

test('WorldContentRegistry integration and BiomeAndLandformBase methods work deterministically for all 36 entries', async () => {
  const registry = new WorldContentRegistry();
  const result = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(result.packId, 'pack_c10_temperate_and_birch_forests');
  assert.equal(result.domain, 'flora');
  assert.equal(result.registeredCount, 36);
  assert.equal(result.byBaseClass.BiomeAndLandformBase, 36);
  assert.equal(registry.biomes.size, 36);

  for (const entry of pack.entries) {
    const inst = registry.biomes.get(entry.id);
    assert.ok(inst instanceof BiomeAndLandformBase);

    const d1 = inst.sampleElevationDelta(14.2, -9.6);
    const d2 = inst.sampleElevationDelta(14.2, -9.6);
    assert.equal(d1, d2);

    const stamped = [];
    inst.stampGeologicalWonder(
      {
        addBox(x, y, z, sx, sy, sz, hex) {
          stamped.push({ x, y, z, sx, sy, sz, hex });
        },
      },
      4,
      0,
      -4,
      19
    );
    assert.ok(stamped.length >= 20 && stamped.length <= 48);

    const scatter = inst.sampleColonyScatter(77);
    assert.ok(scatter.instanceMatrices instanceof Float32Array);
    assert.equal(scatter.instanceMatrices.length, scatter.defaultScatterCount * 16);
  }

  const loadScope = new ResourceScope('c10_birch_load_scope');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.packId, 'pack_c10_temperate_and_birch_forests');
  assert.equal(loaded.instances.length, 36);
  assert.equal(loaded.disposed, false);
  loadScope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 36 flora entries satisfy V2 Baked AO, 600-4800v golden band, multi-scale height tiers, exposed color gradation, 3D 6-BFS zero floating voxels, and leak-free ResourceScope disposal', () => {
  const batchScope = new ResourceScope('c10_birch_batch_scope');
  const batchHandles = [];

  for (let idx = 0; idx < pack.entries.length; idx += 1) {
    const entry = pack.entries[idx];
    const heightM = Number((entry.bounds.max.y - entry.bounds.min.y).toFixed(4));

    if (idx < 12) {
      assert.equal(entry.floraStratum, 'tall_canopy_tree');
      assert.ok(
        heightM >= 7.5 && heightM <= 16.0,
        `Tall canopy tree ${entry.id} height (${heightM}m) must be within [7.5m, 16.0m]`
      );
    } else if (idx < 24) {
      assert.equal(entry.floraStratum, 'midstory_shrub');
      assert.ok(
        heightM >= 1.4 && heightM <= 4.2,
        `Mid-story shrub ${entry.id} height (${heightM}m) must be within [1.4m, 4.2m]`
      );
    } else {
      assert.equal(entry.floraStratum, 'forest_groundcover');
      assert.ok(
        heightM >= 0.35 && heightM <= 1.3,
        `Groundcover ${entry.id} height (${heightM}m) must be within [0.35m, 1.3m]`
      );
    }

    const singleScope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({
      scope: singleScope,
      lodLevel: 0,
      variantSeed: 303,
      polityId: 'concord_emerald_bough',
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.equal(handle.disposed, false);

    const obj = handle.object3D;
    assert.equal(obj.craftTier, 'v2_sculpted');
    assert.ok(Array.isArray(obj.buffers) && obj.buffers.length === 1);
    assert.ok(Array.isArray(obj.children) && obj.children.length === 1);
    assert.equal(obj.drawCalls, 1);
    assert.equal(obj.materialKey, 'voxel_flora_foliage_instanced');
    assert.equal(Object.is(obj.bounds.min.y, 0), true);
    assert.deepEqual(obj.bounds, entry.bounds);

    assert.equal(obj.floatingVoxelAudit.floatingVoxelCount, 0, `${entry.id} has floating voxels`);
    assert.equal(obj.floatingVoxelAudit.ok, true, `${entry.id} 6-BFS grounded check failed`);
    assert.equal(handle.stats.floatingVoxelCount, 0);

    const minExposedShades = idx < 12 ? 12 : 10;
    assert.ok(
      obj.exposedColorCount >= minExposedShades,
      `${entry.id} exposedColorCount (${obj.exposedColorCount}) must be >= ${minExposedShades}`
    );
    assert.equal(obj.distinctColorCount, obj.exposedColorCount);

    assert.equal(obj.castShadow, idx < 12);
    assert.equal(obj.lod0.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(
      obj.lod0.vertexCount >= 600 && obj.lod0.vertexCount <= 4800,
      `${entry.id} vertexCount (${obj.lod0.vertexCount}) must fall in V2 golden band [600, 4800]`
    );
    assert.equal(
      entry.budget.declaredVertices,
      Math.min(obj.lod0.vertexCount, ASSET_BUDGETS.flora.maxVertices)
    );
    assert.ok(obj.lod0.indices instanceof Uint16Array || obj.lod0.indices instanceof Uint32Array);
    assert.ok(obj.lod1.primitiveCount < obj.lod0.primitiveCount);
    assert.ok(obj.lod1.vertexCount < obj.lod0.vertexCount);
    assert.equal(Object.is(obj.lod1.bounds.min.y, 0), true);

    assert.equal(singleScope.getStats().activeHandles, 1);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(obj.buffers.length, 0);
    assert.equal(obj.children.length, 0);
    assert.equal(obj.lod0.attributes, null);
    assert.equal(obj.lod1.attributes, null);
    assert.equal(obj.instanceTemplate.instanceMatrices, null);
    assert.equal(singleScope.getStats().activeHandles, 0);
    singleScope.dispose();
    assert.equal(singleScope.getStats().errorsCount, 0);

    batchHandles.push(entry.buildVisual({ scope: batchScope, variantSeed: 404 }));
  }

  assert.equal(batchScope.getStats().activeHandles, 36);
  const report = batchScope.dispose();
  assert.equal(report.errors.length, 0);
  for (const h of batchHandles) {
    assert.equal(h.disposed, true);
    assert.equal(h.object3D.lod0.attributes, null);
  }
  assert.equal(batchScope.getStats().activeHandles, 0);
  assert.equal(batchScope.getStats().activeCallbacks, 0);
  assert.equal(batchScope.getStats().errorsCount, 0);
});

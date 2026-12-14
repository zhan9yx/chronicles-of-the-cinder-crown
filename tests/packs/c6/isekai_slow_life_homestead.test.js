/**
 * @file tests/packs/c6/isekai_slow_life_homestead.test.js
 * Unit and contract verification suite for Round C6 — Agent 6:
 * `pack_c6_isekai_slow_life_homestead` (36 slow-life homestead, agriculture, livestock,
 * lakeside angling, brewing/artisan workshop, and daily relaxation micro-voxel assets).
 *
 * Run with:
 *   node --test tests/packs/c6/isekai_slow_life_homestead.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import packDefault, {
  pack,
  HOMESTEAD_ENTRIES,
  NINE_POLITY_IDS,
} from '../../../src/content/packs/furnishings/isekai_slow_life_homestead/index.js';
import {
  ASSET_BUDGETS,
  FURNISHING_SLOT_TYPES,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import {
  BiomeAndLandformBase,
  PlaceableInteriorFurnishingBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const HOMESTEAD_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/furnishings/isekai_slow_life_homestead'
);

const EXPECTED_NAMES_BY_GROUP = Object.freeze({
  orchard_tea_greenhouse: [
    '红果苹果树',
    '紫藤葡萄架',
    '青翠茶田垄',
    '尖顶木蜂箱',
    '玻璃花房',
    '南瓜菜畦',
    '香草木花箱',
    '堆肥发酵箱',
  ],
  livestock_ranch: [
    '木栅畜栏',
    '斜顶木鸡舍',
    '木制挤奶台',
    '干草饲喂槽',
    '剪毛木台',
    '青石饮水槽',
  ],
  lakeside_fishing: [
    '湖畔木钓台',
    '柳编鱼篓',
    '晒网木架',
    '活水养鱼桶',
    '系船木桩',
  ],
  brewing_artisan_workshop: [
    '酿酒橡木桶',
    '红铜蒸馏器',
    '踏板织布机',
    '木工刨料台',
    '砖砌柴陶窑',
    '药草晾晒架',
    '石磨面粉台',
    '熬糖铁锅灶',
    '染布青石缸',
    '蜂蜡浇烛台',
    '绷皮木框架',
  ],
  homestead_relaxation_living: [
    '壁炉书架',
    '庭院木秋千',
    '藤编摇椅',
    '劈柴木墩',
    '麻绳晾衣架',
    '露台圆茶桌',
  ],
});

const FORBIDDEN_EXTERNAL_IP_TERMS = [
  'aincrad',
  'githyanki',
  'illithid',
  'mind flayer',
  'mindflayer',
  'beholder',
  'sword coast',
  'faerun',
  'bg3',
  "baldur's gate",
  'log horizon',
  'overlord',
  'rimuru',
  'chocobo',
  'moogle',
  'dungeon meshi',
  'sao',
  'sword art online',
  'stardew',
  'animal crossing',
  '\u827e恩葛朗特',
  '\u5409斯洋基',
  '\u593a心魔',
  '灵吸怪',
  '眼魔',
  '\u5251湾',
  '费伦',
  '\u535a德之门',
  '\u8bb0录的地平线',
  '不死者之王',
  '利姆鲁',
  '\u9646行鸟',
  '莫古力',
  '\u8ff7宫饭',
  '刀剑神域',
];

test('1. pack_c6_isekai_slow_life_homestead passes validateAssetPackDescriptor with 0 errors and canonical domain metadata', () => {
  assert.equal(pack, packDefault, 'Named export `pack` and default export must be identical');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c6_isekai_slow_life_homestead');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'furnishings');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'BiomeAndLandformBase',
    'PlaceableInteriorFurnishingBase',
  ]);
  assert.equal(pack.entries.length, 36);
  assert.equal(HOMESTEAD_ENTRIES.length, 36);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);
});

test('2. auditPackJsSource scans all JS files under src/content/packs/furnishings/isekai_slow_life_homestead/** with 0 violations', () => {
  const files = fs
    .readdirSync(HOMESTEAD_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(files.includes('index.js'), 'Must include main entry index.js');
  assert.equal(files.length, 4, 'Expected 4 modular JS files in isekai_slow_life_homestead');

  for (const filename of files) {
    const absPath = path.join(HOMESTEAD_DIR, filename);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `furnishings/isekai_slow_life_homestead/${filename}`;
    const repoRelPath = `src/content/packs/furnishings/isekai_slow_life_homestead/${filename}`;

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });

    assert.deepEqual(
      errors,
      [],
      `Expected 0 static hygiene/isolation violations in ${repoRelPath}, got: ${JSON.stringify(errors, null, 2)}`
    );
    assert.equal(
      source.includes('\u00b7'),
      false,
      `Source file ${repoRelPath} must contain zero middle-dot characters`
    );
  }
});

test('3. all 36 entries obey 2-6 Chinese char human naming, 25-60 char slow-life lore, 0 external IP terms, and full domain/socket invariants', () => {
  const expectedAllNames = Object.values(EXPECTED_NAMES_BY_GROUP).flat();
  assert.equal(expectedAllNames.length, 36);

  const actualAllNames = pack.entries.map((e) => e.name);
  assert.deepEqual(actualAllNames, expectedAllNames);

  for (const [groupKey, expectedGroupNames] of Object.entries(EXPECTED_NAMES_BY_GROUP)) {
    const groupNames = pack.entries
      .filter((e) => e.homesteadGroup === groupKey)
      .map((e) => e.name);
    assert.deepEqual(groupNames, expectedGroupNames, `Group "${groupKey}" mismatch`);
  }

  const seenIds = new Set();
  const seenIcons = new Set();
  const pureChinese2To6 = /^[\u4e00-\u9fff]{2,6}$/;

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c6_home_'), `${entry.id} must start with c6_home_`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c6_home_'),
      `${entry.iconRecipe.recipeId} must start with icon_c6_home_`
    );
    assert.equal(entry.domain, 'furnishings', `${entry.id} must have domain === 'furnishings'`);
    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);
    assert.equal(seenIcons.has(entry.iconRecipe.recipeId), false);
    seenIcons.add(entry.iconRecipe.recipeId);

    // 2-6 pure Chinese characters (zero spaces, zero punctuation)
    assert.ok(
      pureChinese2To6.test(entry.name),
      `${entry.id}: entry.name "${entry.name}" (len=${entry.name.length}) must be 2-6 pure Chinese characters`
    );
    assert.ok(entry.name.length >= 2 && entry.name.length <= 6);

    // 25-60 characters grounded slow-life lore
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: entry.lore length (${entry.lore.length}) must be in [25, 60]: "${entry.lore}"`
    );

    // Zero external IP terms across id, name, nameEn, lore, tags
    const textBundle = [
      entry.id,
      entry.name,
      entry.nameEn,
      entry.lore,
      ...entry.tags,
    ]
      .join(' | ')
      .toLowerCase();

    for (const forbidden of FORBIDDEN_EXTERNAL_IP_TERMS) {
      assert.equal(
        textBundle.includes(forbidden.toLowerCase()),
        false,
        `${entry.id}: detected forbidden external IP term "${forbidden}"`
      );
    }

    // Spatial & budget invariants
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y > 0);
    assert.equal(entry.budget.geometryMode, 'greedy_micro_voxel');
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 1);

    if (entry.category === 'flora') {
      assert.equal(entry.baseClass, 'BiomeAndLandformBase');
      assert.equal(entry.budget.maxPrimitives, ASSET_BUDGETS.flora.maxPrimitives);
      assert.ok(entry.budget.declaredPrimitives <= 48);
      assert.ok(entry.budget.declaredVertices <= 2400);
      assert.equal(entry.budget.declaredDrawCalls, 1);
    } else {
      assert.equal(entry.category, 'furnishing');
      assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
      assert.equal(entry.budget.maxPrimitives, ASSET_BUDGETS.furnishing.maxPrimitives);
      assert.ok(entry.budget.declaredPrimitives <= 96);
      assert.ok(entry.budget.declaredVertices <= 4800);
      assert.ok(entry.budget.declaredDrawCalls >= 1 && entry.budget.declaredDrawCalls <= 2);
      assert.ok(entry.furnishingMeta && typeof entry.furnishingMeta === 'object');
      assert.ok(FURNISHING_SLOT_TYPES.includes(entry.furnishingMeta.functionalSlotType));
      assert.ok(Number.isInteger(entry.furnishingMeta.footprintW) && entry.furnishingMeta.footprintW >= 1);
      assert.ok(Number.isInteger(entry.furnishingMeta.footprintD) && entry.furnishingMeta.footprintD >= 1);
      assert.ok(entry.furnishingMeta.heightM > 0);
      assert.ok(entry.furnishingMeta.interactionSockets.length >= 1);
    }
  }
});

test('4. registerIntoWorldContentRegistry and PackLoader register all 36 polymorphic homestead instances', async () => {
  const worldRegistry = new WorldContentRegistry();
  const regSummary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(regSummary.packId, 'pack_c6_isekai_slow_life_homestead');
  assert.equal(regSummary.domain, 'furnishings');
  assert.equal(regSummary.registeredCount, 36);
  assert.equal(regSummary.byBaseClass.BiomeAndLandformBase, 3);
  assert.equal(regSummary.byBaseClass.PlaceableInteriorFurnishingBase, 33);
  assert.equal(worldRegistry.biomes.size, 3);
  assert.equal(worldRegistry.interiorFurnishings.size, 33);

  const homesteadGrid = { gridW: 14, gridD: 14, ceilingH: 3.5, entranceCell: { x: 13, z: 13 } };

  for (const entry of pack.entries) {
    if (entry.category === 'flora') {
      const biomeInst = worldRegistry.biomes.get(entry.id);
      assert.ok(biomeInst instanceof BiomeAndLandformBase);
      const stamped = [];
      const count = biomeInst.stampWonderFn(
        { setVoxel: (x, y, z, color) => stamped.push({ x, y, z, color }) },
        0,
        0,
        0,
        0
      );
      assert.equal(count, entry.budget.declaredPrimitives);
      assert.equal(stamped.length, entry.budget.declaredPrimitives);
    } else {
      const furnInst = worldRegistry.interiorFurnishings.get(entry.id);
      assert.ok(furnInst instanceof PlaceableInteriorFurnishingBase);
      for (const deg of [0, 90, 180, 270]) {
        const placement = furnInst.canPlaceInPremisesGrid(homesteadGrid, 4, 4, deg, new Set());
        assert.equal(placement.allowed, true, `${entry.id} deg=${deg} must place cleanly`);
      }
    }
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c6_isekai_slow_life_homestead',
          domain: 'furnishings',
          modulePath: './furnishings/isekai_slow_life_homestead/index.js',
          loader: () =>
            import('../../../src/content/packs/furnishings/isekai_slow_life_homestead/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test_c6_slow_life_homestead' });
  const loadedRecord = await loader.loadPack('pack_c6_isekai_slow_life_homestead');
  assert.equal(loadedRecord.loaded.instances.length, 36);
  loader.dispose();
  assert.equal(loader.disposed, true);
});

test('5. buildVisual(ctx) generates >= 8 distinct color layers, 0 floating voxels across all 36 assets, and activeHandles === 0 after dispose()', () => {
  const scope = new ResourceScope('test_c6_homestead_visuals');
  const sharedMaterials = {
    voxel_homestead_flora_shared: { key: 'voxel_homestead_flora_shared', shared: true },
    voxel_furnishing_wood_shared: { key: 'voxel_furnishing_wood_shared', shared: true },
    voxel_furnishing_metal_shared: { key: 'voxel_furnishing_metal_shared', shared: true },
  };

  const handles = [];
  let expectedHandleCount = 0;

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({
      scope,
      variantSeed: 0,
      polityId: 'concord_emerald_bough',
      prosperityState: 'flourishing',
      sharedMaterials,
    });
    handles.push(handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);
    assert.ok(handle.object3D && handle.object3D.isObject3D === true);
    assert.equal(handle.object3D.bounds.min.y, 0, `${entry.id}: bounds.min.y must be 0`);

    const stats = handle.object3D.stats;
    assert.equal(stats.usesSmoothPrimitives, false);
    assert.equal(
      stats.floatingVoxelCount,
      0,
      `${entry.id}: expected 0 floating voxels under 6-BFS, got ${stats.floatingVoxelCount}`
    );
    assert.ok(
      stats.distinctColorCount >= 8,
      `${entry.id}: expected >= 8 distinct voxel colors, got ${stats.distinctColorCount}`
    );
    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.equal(stats.vertexCount, entry.budget.declaredVertices);
    assert.equal(stats.drawCalls, entry.budget.declaredDrawCalls);
    assert.equal(handle.object3D.children.length, stats.drawCalls);
    expectedHandleCount += stats.drawCalls;

    for (const child of handle.object3D.children) {
      assert.equal(child.material, sharedMaterials[child.materialKey]);
      assert.ok(child.geometry.attributes.position.array.length > 0);
      assert.equal(child.geometry.attributes.position.array.length, child.geometry.vertexCount * 3);
      assert.equal(child.geometry.index.array.length, child.geometry.quadCount * 6);
    }
  }

  // 3 flora x 1 drawCall + 33 furnishings x 2 drawCalls = 69 tracked GPU handles
  assert.equal(expectedHandleCount, 69);
  assert.equal(scope.getStats().activeHandles, 69);

  // Dispose individual handle first, then dispose entire ResourceScope
  handles[0].dispose();
  assert.equal(handles[0].disposed, true);
  assert.equal(scope.getStats().activeHandles, 68);

  scope.dispose();
  assert.equal(scope.disposed, true);
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);

  for (const h of handles) {
    assert.equal(h.disposed, true);
    for (const child of h.object3D.children) {
      assert.equal(child.geometry.disposed, true);
      assert.equal(child.geometry.attributes.position.array.length, 0);
      assert.equal(child.geometry.index.array.length, 0);
    }
  }
});

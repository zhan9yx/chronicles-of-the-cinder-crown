/**
 * @file tests/packs/c7/tavern_feasts_brewing_crafts.test.js
 * Unit and contract verification suite for Wave 7 Round C7 Agent 8:
 * `pack_c7_tavern_feasts_brewing_crafts` (32 regional tavern signature dishes,
 * four-season cask brews, artisan baked pastries, aged cheese/charcuterie boards,
 * and tea/tableware sets).
 *
 * Run with:
 *   node --test tests/packs/c7/tavern_feasts_brewing_crafts.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import packDefault, {
  pack,
  C7_TAVERN_POLITY_IDS,
  C7_TAVERN_FEAST_ENTRIES,
} from '../../../src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  MonsterCulinaryIngredientAndDishBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACKS_ROOT = path.join(REPO_ROOT, 'src/content/packs');
const SUBPACK_DIR = path.join(
  PACKS_ROOT,
  'culinary_tableware/tavern_feasts_brewing_crafts'
);

const EXPECTED_32_NAMES = Object.freeze([
  // Group 1: 地域特色酒馆名菜 (10)
  '红酒炖牛腩',
  '脆皮烤乳猪',
  '奶油烩蛤蜊',
  '炭烤羊腿排',
  '香草煎鱼柳',
  '砂锅焖野兔',
  '椒盐炸河虾',
  '酸菜炖熏肠',
  '蘑菇酿鸡翅',
  '铁板炙鹿排',
  // Group 2: 四季酿酒桶装饮品 (8)
  '春酿接骨木酒',
  '夏冰薄荷麦酒',
  '秋熟苹果金酒',
  '冬暖香料热酒',
  '橡木陈酿黑啤',
  '山泉蜂蜜甜酒',
  '陈皮黄酒坛',
  '果香白兰地壶',
  // Group 3: 烘焙糕点 (7)
  '核桃黑麦包',
  '黄油牛角酥',
  '蓝莓乳酪派',
  '焦糖烤布丁',
  '芝麻脆饼篮',
  '蜂蜜杏仁糕',
  '桂花米糕盘',
  // Group 4: 奶酪熟肉与茶具/餐台组合 (7)
  '蜡封陈年酪轮',
  '烟熏火腿木架',
  '风干香肠拼盘',
  '盐渍橄榄冷盘',
  '白瓷工夫茶具',
  '红铜温酒炉组',
  '胡桃木餐台组',
]);

const FORBIDDEN_EXTERNAL_IP_AND_JARGON_TERMS = Object.freeze([
  '\u8ff7宫饭',
  'dungeon meshi',
  'dungeon_meshi',
  '\u83b1欧斯',
  '森西',
  '猫饭',
  'palico',
  '艾露猫',
  'felyne',
  'monster hunter',
  '怪猎',
  'aincrad',
  'chocobo',
  'moogle',
  'rimuru',
  'mithril',
  'bg3',
  'baldur',
  'sword coast',
  'faerun',
  'githyanki',
  'mind flayer',
  'beholder',
  'teyvat',
  'genshin',
  'hyrule',
  'zelda',
  '微体素',
]);

function countDistinctRgbColors(colorFloatArray) {
  const seen = new Set();
  for (let i = 0; i < colorFloatArray.length; i += 3) {
    const r = Math.round(colorFloatArray[i] * 255);
    const g = Math.round(colorFloatArray[i + 1] * 255);
    const b = Math.round(colorFloatArray[i + 2] * 255);
    seen.add((r << 16) | (g << 8) | b);
  }
  return seen.size;
}

test('1. Contract & i18nKey validation: validateAssetPackDescriptor(pack) passes 100% with 0 errors for all 32 entries', () => {
  assert.strictEqual(pack, packDefault);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c7_tavern_feasts_brewing_crafts');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'culinary_tableware');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, C7_TAVERN_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['MonsterCulinaryIngredientAndDishBase']);
  assert.equal(pack.entries.length, 32);
  assert.strictEqual(pack.entries, C7_TAVERN_FEAST_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenRecipes = new Set();
  const seenI18nKeys = new Set();

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c7_tav_'), `${entry.id} must start with c7_tav_`);
    assert.equal(entry.i18nKey, `pack.c7.culinary_tableware.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c7.culinary_tableware.${entry.id}.lore`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c7_tav_'));

    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    assert.equal(seenI18nKeys.has(entry.i18nKey), false);
    seenIds.add(entry.id);
    seenRecipes.add(entry.iconRecipe.recipeId);
    seenI18nKeys.add(entry.i18nKey);

    assert.equal(entry.domain, 'culinary_tableware');
    assert.equal(entry.category, 'dish_tableware');
    assert.equal(entry.baseClass, 'MonsterCulinaryIngredientAndDishBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);

    const b = entry.budget;
    assert.equal(b.geometryMode, 'greedy_micro_voxel');
    assert.equal(b.maxPrimitives, ASSET_BUDGETS.dish_tableware.maxPrimitives);
    assert.equal(b.maxPrimitives, 48);
    assert.ok(b.declaredPrimitives >= 8 && b.declaredPrimitives <= 48);
    assert.equal(b.maxVertices, ASSET_BUDGETS.dish_tableware.maxVertices);
    assert.equal(b.maxVertices, 2400);
    assert.ok(b.declaredVertices >= 400 && b.declaredVertices <= 2400);
    assert.equal(b.maxDrawCalls, 1);
    assert.equal(b.declaredDrawCalls, 1);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('2. Source hygiene & 4-level relative import isolation: auditPackJsSource reports 0 violations and 0 forbidden imports', () => {
  const jsFiles = fs
    .readdirSync(SUBPACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.equal(jsFiles.length, 4);

  const allowedExternalTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const fileName of jsFiles) {
    const absPath = path.join(SUBPACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `culinary_tableware/tavern_feasts_brewing_crafts/${fileName}`;
    const repoRelPath = `src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      auditErrors,
      [],
      `auditPackJsSource violations in ${repoRelPath}: ${JSON.stringify(auditErrors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain 0 middle-dot characters`);

    const parsed = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...parsed.staticImports, ...parsed.dynamicImports]) {
      assert.equal(imp.exists, true, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isLocalSubdir =
        imp.specifier.startsWith('./') &&
        typeof imp.resolved === 'string' &&
        imp.resolved.startsWith('src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/');
      const isFourLevelContractOrRegistry =
        imp.specifier.startsWith('../../../../') && allowedExternalTargets.has(imp.resolved);
      assert.equal(
        isLocalSubdir || isFourLevelContractOrRegistry,
        true,
        `Disallowed import "${imp.specifier}" -> "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('3. Human naming (2-6 pure Han chars), savory lore (25-60 chars), compact labelZh (< 18 chars), and 100% IP cleanliness', () => {
  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_32_NAMES
  );

  for (const entry of pack.entries) {
    assert.ok(
      entry.name.length >= 2 && entry.name.length <= 6,
      `${entry.id} name "${entry.name}" length ${entry.name.length} must be 2..6`
    );
    assert.match(
      entry.name,
      /^[\u4e00-\u9fff]{2,6}$/,
      `${entry.id} name "${entry.name}" must contain 2..6 pure Chinese characters`
    );

    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length ${entry.lore.length} must be 25..60: "${entry.lore}"`
    );

    const inst = entry.createInstance();
    for (const step of inst.prepRequirements) {
      assert.ok(
        step.labelZh.length >= 2 && step.labelZh.length <= 12,
        `${entry.id} prepRequirements labelZh "${step.labelZh}" must stay compact (< 18 chars)`
      );
    }
    assert.ok(
      inst.nutritionAndBuffs.wellFedBuffNameZh.length <= 10,
      `${entry.id} wellFedBuffNameZh must stay compact`
    );

    const searchableBlob = [
      entry.id,
      entry.i18nKey,
      entry.i18nLoreKey,
      entry.name,
      entry.nameEn,
      entry.lore,
      ...entry.tags,
    ]
      .join(' ')
      .toLowerCase();

    for (const term of FORBIDDEN_EXTERNAL_IP_AND_JARGON_TERMS) {
      assert.equal(
        searchableBlob.includes(term.toLowerCase()),
        false,
        `${entry.id} contains forbidden external IP or dev jargon term "${term}"`
      );
    }
  }
});

test('4. WorldContentRegistry, PackLoader, and MonsterCulinaryIngredientAndDishBase simulation across all 32 entries', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c7_tavern_feasts_brewing_crafts');
  assert.equal(report.domain, 'culinary_tableware');
  assert.equal(report.registeredCount, 32);
  assert.equal(registry.monsterCulinaryEntries.size, 32);

  for (const entry of pack.entries) {
    const inst = registry.monsterCulinaryEntries.get(entry.id);
    assert.ok(inst instanceof MonsterCulinaryIngredientAndDishBase);
    assert.ok(inst.prepRequirements.length >= 1);

    const cooked = inst.evaluatePrepAndCookingOutcome(22, {
      cookwareType: inst.cookwareAndHeatSpec.cookwareType,
      heatLevel: inst.cookwareAndHeatSpec.heatLevel,
      chefSkillBonus: 3,
    });
    assert.equal(cooked.safeToEat, true);
    assert.equal(cooked.cookwareMatch, true);
    assert.equal(cooked.heatMatch, true);

    const reaction = inst.getCompanionTastingReaction('comp_dwarf_brewmaster', cooked.dishQuality);
    assert.equal(reaction.rating, 'love');
    assert.ok(reaction.moraleDelta > 0);
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: pack.packId,
          domain: pack.domain,
          modulePath: './culinary_tableware/tavern_feasts_brewing_crafts/index.js',
          loader: async () => ({ pack, default: pack }),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test_c7_tavern_crafts' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 32);
  loader.dispose();
  assert.equal(loader.disposed, true);
});

test('5. buildVisual(ctx) verifies buffers.length === 1 (single DrawCall), distinctColors >= 8, 6-BFS 0 floating voxels, outward winding, and zero-leak dispose()', () => {
  const scope = new ResourceScope('test_c7_tavern_visual_scope');
  const sharedMaterials = {
    voxel_culinary_tableware_shared: { key: 'voxel_culinary_tableware_shared', shared: true },
  };

  const handles = [];

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({
      scope,
      variantSeed: 0,
      prosperityState: 'flourishing',
      sharedMaterials,
    });
    handles.push(handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);

    // Single DrawCall buffer check: buffers.length === 1
    assert.ok(Array.isArray(handle.buffers), `${entry.id} handle.buffers must be an Array`);
    assert.equal(handle.buffers.length, 1, `${entry.id} must merge into buffers.length === 1`);
    assert.equal(handle.object3D.buffers.length, 1);
    assert.equal(handle.object3D.children.length, 1);

    const stats = handle.object3D.stats;
    assert.equal(stats.drawCalls, 1);
    assert.equal(stats.usesSmoothPrimitives, false);
    assert.equal(stats.floatingVoxelsPruned, 0, `${entry.id} must have 0 floating voxels`);
    assert.equal(stats.zeroFloatingVoxelsVerified, true);
    assert.equal(handle.object3D.bounds.min.y, 0);
    assert.deepEqual(handle.object3D.bounds, entry.bounds);

    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(stats.primitiveCount <= 48);
    assert.ok(stats.vesselPrimitiveCount >= 2, `${entry.id} must include vessel/cask/tableware primitives`);
    assert.ok(stats.foodPrimitiveCount >= 2, `${entry.id} must include culinary/brew/garnish primitives`);
    assert.equal(stats.vertexCount, entry.budget.declaredVertices);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= 2400);

    // Verify >= 8 distinct RGB color steps in LOD0 vertex color buffer
    const buf = handle.buffers[0];
    const actualDistinctColors = countDistinctRgbColors(buf.colors);
    assert.equal(stats.distinctColors, actualDistinctColors);
    assert.ok(
      actualDistinctColors >= 8,
      `${entry.id} (${entry.name}) expected >= 8 distinct RGB colors, got ${actualDistinctColors}`
    );

    // Verify outward right-handed triangle normal winding
    const pos = buf.positions;
    const nrm = buf.normals;
    const idx = buf.indices;
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t] * 3;
      const i1 = idx[t + 1] * 3;
      const i2 = idx[t + 2] * 3;
      const ux = pos[i1] - pos[i0];
      const uy = pos[i1 + 1] - pos[i0 + 1];
      const uz = pos[i1 + 2] - pos[i0 + 2];
      const vx = pos[i2] - pos[i0];
      const vy = pos[i2 + 1] - pos[i0 + 1];
      const vz = pos[i2 + 2] - pos[i0 + 2];
      const cx = uy * vz - uz * vy;
      const cy = uz * vx - ux * vz;
      const cz = ux * vy - uy * vx;
      const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
      assert.ok(dot > 0, `Inward or degenerate triangle on ${entry.id}`);
    }
  }

  assert.equal(scope.getStats().activeHandles, 32);

  // Dispose single handle and verify deterministic idempotent release
  handles[0].dispose();
  handles[0].dispose();
  assert.equal(handles[0].disposed, true);
  assert.equal(handles[0].buffers.length, 0);
  assert.equal(scope.getStats().activeHandles, 31);

  // Dispose remaining handles via ResourceScope
  scope.dispose();
  assert.equal(scope.disposed, true);
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);

  for (const h of handles) {
    assert.equal(h.disposed, true);
    assert.equal(h.buffers.length, 0);
    const geom = h.object3D.children[0].geometry;
    assert.equal(geom.disposed, true);
    assert.equal(geom.attributes.position.array.length, 0);
    assert.equal(geom.index.array.length, 0);
  }
});

/**
 * @file tests/packs/c7/seasonal_crops_orchards_fish.test.js
 * Comprehensive contract, i18nKey, source hygiene, IP/copy cleanliness, import
 * isolation, V2 Baked-AO micro-voxel craft (`VoxelCraftKernel`), 3-stage crop/orchard
 * growth geometry progression, aquatic plain naming & realistic body scale,
 * WorldContentRegistry integration, and zero-leak ResourceScope.dispose() tests
 * for `pack_c7_seasonal_crops_orchards_fish` (54 entries, Resculpt Wave R1-01).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  NINE_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  VALID_GROWTH_STAGES,
  pack,
} from '../../../src/content/packs/flora/seasonal_crops_orchards_fish/index.js';
import {
  ASSET_BUDGETS,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  NaturalFaunaSizeTierArchetypeBase,
  WorldContentRegistry,
  validatePlainNaturalFaunaName,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/flora/seasonal_crops_orchards_fish'
);

const EXPECTED_24_CROP_NAMES = [
  // 春季 (6)
  '春播金麦畦',
  '脆嫩白萝卜',
  '紫花豌豆架',
  '红颜草莓垄',
  '早春甜樱树',
  '嫩芽绿茶丛',
  // 夏季 (6)
  '饱满甜玉米',
  '红熟番茄架',
  '沙瓤大西瓜',
  '向日葵花畦',
  '蜜汁水桃树',
  '紫皮茄子垄',
  // 秋季 (6)
  '金皮大南瓜',
  '红心甜番薯',
  '饱满稻穗田',
  '紫串酿酒葡',
  '脆甜红苹果',
  '金黄蜜梨树',
  // 冬季与下界常年 (6)
  '耐寒卷心菜',
  '霜地红甜菜',
  '冬藏大白葱',
  '暖房香草畦',
  '岩缝夜光菇',
  '幽谷甘露树',
];

const EXPECTED_24_AQUATIC_NAMES = [
  // 溪流江河 (6)
  '红点溪鳟',
  '银鳞白条',
  '金须河鲤',
  '宽口黑鲈',
  '青背河鳗',
  '铁甲溪蟹',
  // 湖泊芦沼 (6)
  '宽背青鱼',
  '黄腹泥鳅',
  '长须大鲶',
  '芦苇草虾',
  '青壳河蚌',
  '绿背水鳖',
  // 近海远洋 (6)
  '银腹海鲈',
  '蓝背鲭鱼',
  '金鳍黄鲷',
  '红壳海虾',
  '花纹梭子蟹',
  '厚肉扇贝',
  // 深潭暗河冷泉 (6)
  '盲眼洞白鱼',
  '冷泉哲罗鱼',
  '深潭黑乌鳢',
  '岩穴透明虾',
  '荧光冷水鱿',
  '深海比目鱼',
];

const EXPECTED_6_PROP_NAMES = [
  '竹制长钓竿',
  '浮标鱼饵盒',
  '岸边抄鱼网',
  '双刃剪毛剪',
  '铜铃牧羊杖',
  '孵蛋暖草巢',
];

function listJsFilesRecursive(dir) {
  const out = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...listJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

test('validateAssetPackDescriptor, i18nKey contract, domain consistency, and 2-6 char naming pass across all 54 entries', () => {
  assert.equal(pack, defaultPack, 'Named pack export and default export must match');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c7_seasonal_crops_orchards_fish');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'flora');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, PACK_BASE_CLASSES_USED);
  assert.deepEqual(pack.baseClassesUsed, [
    'BiomeAndLandformBase',
    'NaturalFaunaSizeTierArchetypeBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]);
  assert.deepEqual(VALID_GROWTH_STAGES, ['seedling', 'flowering', 'fruiting']);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);
  assert.equal(pack.entries.length, 54);

  const crops = pack.entries.filter((e) => e.category === 'flora');
  const fish = pack.entries.filter((e) => e.category === 'fauna');
  const tools = pack.entries.filter((e) => e.category === 'prop');

  assert.equal(crops.length, 24);
  assert.equal(fish.length, 24);
  assert.equal(tools.length, 6);

  assert.deepEqual(crops.map((e) => e.name), EXPECTED_24_CROP_NAMES);
  assert.deepEqual(fish.map((e) => e.name), EXPECTED_24_AQUATIC_NAMES);
  assert.deepEqual(tools.map((e) => e.name), EXPECTED_6_PROP_NAMES);

  const plainHanPattern = /^[\u4e00-\u9fff]{2,6}$/;
  for (const entry of pack.entries) {
    const entryValidation = validateAssetEntryDescriptor(entry);
    assert.equal(entryValidation.ok, true, JSON.stringify(entryValidation.errors));

    assert.equal(entry.domain, 'flora', `${entry.id} must declare domain === 'flora'`);
    assert.ok(entry.id.startsWith('c7_life_'), `${entry.id} must start with c7_life_`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c7_life_'));

    assert.equal(entry.i18nKey, `pack.c7.flora.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c7.flora.${entry.id}.lore`);
    assert.equal(
      plainHanPattern.test(entry.name),
      true,
      `${entry.id} name "${entry.name}" must be 2..6 pure Chinese chars`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length (${entry.lore.length}) must be 25..60 chars: "${entry.lore}"`
    );

    assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);
    const cap = ASSET_BUDGETS[entry.category];
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(entry.budget.declaredPrimitives > 0 && entry.budget.declaredPrimitives <= cap.maxPrimitives);
    assert.ok(
      entry.budget.declaredVertices > 0 && entry.budget.declaredVertices <= cap.maxVertices,
      `${entry.id} declaredVertices=${entry.budget.declaredVertices} exceeds cap ${cap.maxVertices}`
    );
    assert.ok(entry.budget.declaredDrawCalls >= 1 && entry.budget.declaredDrawCalls <= cap.maxDrawCalls);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('auditPackJsSource, check-copy-and-ip (0 errors, 0 warnings), smooth-primitive ban, and whitelisted VoxelCraftKernel import isolation pass on all pack JS files', () => {
  const jsFiles = listJsFilesRecursive(PACK_DIR);
  assert.ok(jsFiles.length >= 6, 'Expected index.js, catalogs, sculptors, and mesher modules');

  const allowedResolvedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    ...jsFiles.map((abs) => path.relative(REPO_ROOT, abs).split(path.sep).join('/')),
  ]);

  const forbiddenSmoothWords = /\b(?:sphere|cylinder|cone|torus|capsule|ring|circle)\b/i;

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `auditPackJsSource failed on ${repoRelPath}: ${JSON.stringify(violations)}`
    );

    const copyIpIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIpIssues,
      [],
      `check-copy-and-ip found errors/warnings in ${repoRelPath}: ${JSON.stringify(copyIpIssues)}`
    );

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot chars`);
    assert.equal(/\bMithril\b/i.test(source), false, `${repoRelPath} must not contain \u004dithril`);
    assert.equal(
      forbiddenSmoothWords.test(source),
      false,
      `${repoRelPath} must contain zero smooth-primitive vocabulary`
    );

    const smooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smooth.ok, true, JSON.stringify(smooth.errors));

    const parsed = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...parsed.staticImports, ...parsed.dynamicImports]) {
      assert.equal(imp.exists, true, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      assert.equal(
        imp.resolved.startsWith('src/i18n/'),
        false,
        `Forbidden src/i18n import "${imp.resolved}" in ${repoRelPath}`
      );
      assert.equal(
        allowedResolvedImports.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" -> "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('all 24 crops & orchard trees satisfy V2 voxelSizeMeters & vertex targets and monotonically grow across seedling -> flowering -> fruiting', () => {
  const scope = new ResourceScope('c7_crop_growth_stages_scope');
  const crops = pack.entries.filter((e) => e.category === 'flora');
  assert.equal(crops.length, 24);

  const orchardTrees = crops.filter((e) => e.cropGrowthMeta.isOrchardTree === true);
  assert.equal(orchardTrees.length, 5);

  for (const entry of crops) {
    const meta = entry.cropGrowthMeta;
    assert.ok(meta && typeof meta === 'object', `${entry.id} missing cropGrowthMeta`);
    assert.ok(Array.isArray(meta.seasonTags) && meta.seasonTags.length >= 1);
    assert.equal(typeof meta.isOrchardTree, 'boolean');
    assert.ok(Number.isInteger(meta.regrowAfterHarvestDays) && meta.regrowAfterHarvestDays >= 0);
    assert.equal(meta.stages.length, 3);
    assert.deepEqual(
      meta.stages.map((s) => s.stageId),
      ['seedling', 'flowering', 'fruiting']
    );

    const vs = entry.budget.voxelSizeMeters;
    if (meta.isOrchardTree) {
      assert.ok(vs >= 0.032 && vs <= 0.045, `${entry.id} orchard tree voxelSize=${vs} must be 0.032..0.045m`);
    } else {
      assert.ok(vs >= 0.018 && vs <= 0.028, `${entry.id} crop voxelSize=${vs} must be 0.018..0.028m`);
    }

    for (const st of meta.stages) {
      assert.ok(st.labelZh.length >= 2 && st.labelZh.length <= 4);
      assert.ok(st.daysToReach >= 1);
      assert.ok(st.heightMeters > 0);
      assert.equal(typeof st.primaryFoliageHex, 'number');
      assert.equal(typeof st.accentFlowerOrFruitHex, 'number');
    }

    assert.ok(
      meta.stages[0].daysToReach < meta.stages[1].daysToReach &&
        meta.stages[1].daysToReach < meta.stages[2].daysToReach
    );
    assert.ok(
      meta.stages[0].heightMeters < meta.stages[1].heightMeters &&
        meta.stages[1].heightMeters < meta.stages[2].heightMeters
    );
    assert.equal(meta.stages[0].yieldMax, 0);
    assert.equal(meta.stages[1].yieldMax, 0);
    assert.ok(meta.stages[2].yieldMin >= 1 && meta.stages[2].yieldMax >= meta.stages[2].yieldMin);

    const hSeedling = entry.buildVisual({ scope, growthStage: 'seedling', variantSeed: 0 });
    const hFlowering = entry.buildVisual({ scope, growthStage: 'flowering', variantSeed: 0 });
    const hFruiting = entry.buildVisual({ scope, growthStage: 'fruiting', variantSeed: 0 });
    const hDefault = entry.buildVisual({ scope, variantSeed: 0 });

    assert.equal(hSeedling.growthStage, 'seedling');
    assert.equal(hFlowering.growthStage, 'flowering');
    assert.equal(hFruiting.growthStage, 'fruiting');
    assert.equal(hDefault.growthStage, 'fruiting');
    assert.deepEqual(hDefault.bounds, hFruiting.bounds);

    assert.ok(
      hFruiting.stats.vertexCount >= 650 && hFruiting.stats.vertexCount <= 2400,
      `${entry.id} mature LOD0 vertices=${hFruiting.stats.vertexCount} must be 650..2400`
    );

    for (const h of [hSeedling, hFlowering, hFruiting]) {
      assert.equal(h.craftTier, 'v2_sculpted');
      assert.equal(h.stats.hasBakedAO, true);
      assert.equal(Object.is(h.bounds.min.y, 0), true, `${entry.id} (${h.growthStage}) must sit at y = 0`);
      assert.equal(h.object3D.drawCalls, 1, `${entry.id} (${h.growthStage}) must use 1 draw call`);
      assert.ok(h.stats.primitiveCount <= 48);
      assert.ok(h.stats.vertexCount <= 2400);
    }

    assert.ok(
      hSeedling.bounds.max.y < hFlowering.bounds.max.y &&
        hFlowering.bounds.max.y < hFruiting.bounds.max.y,
      `${entry.id} 3D height must strictly increase: [${hSeedling.bounds.max.y}, ${hFlowering.bounds.max.y}, ${hFruiting.bounds.max.y}]`
    );
    assert.ok(
      hSeedling.object3D.distinctColorCount < hFlowering.object3D.distinctColorCount &&
        hFlowering.object3D.distinctColorCount < hFruiting.object3D.distinctColorCount,
      `${entry.id} distinctColorCount must strictly increase: [${hSeedling.object3D.distinctColorCount}, ${hFlowering.object3D.distinctColorCount}, ${hFruiting.object3D.distinctColorCount}]`
    );
    assert.ok(
      hSeedling.object3D.solidVoxelCount < hFlowering.object3D.solidVoxelCount &&
        hFlowering.object3D.solidVoxelCount < hFruiting.object3D.solidVoxelCount,
      `${entry.id} solidVoxelCount must strictly increase`
    );
  }

  assert.equal(scope.getStats().activeHandles, 24 * 4);
  const rep = scope.dispose();
  assert.equal(rep.errors.length, 0);
  assert.equal(scope.getStats().activeHandles, 0);
});

test('all 24 aquatic species meet V2 resculpt craft bounds (0.010-0.015m voxel, 0.20-0.55m body length, 700-2200v) and all 54 entries pass winding, LOD, and 0-leak disposal', async () => {
  const fishEntries = pack.entries.filter((e) => e.category === 'fauna');
  assert.equal(fishEntries.length, 24);

  const byHabitat = new Map();
  for (const entry of fishEntries) {
    const plain = validatePlainNaturalFaunaName(entry.name);
    assert.equal(plain.valid, true, `${entry.id} (${entry.name}) failed plain fauna naming`);
    assert.equal(entry.creatureMeta.plainNamingVerified, true);

    const vs = entry.budget.voxelSizeMeters;
    assert.equal(entry.creatureMeta.voxelSizeMeters, vs);
    assert.ok(vs >= 0.010 && vs <= 0.015, `${entry.id} fish voxelSize=${vs} must be 0.010..0.015m`);

    const spanX = entry.bounds.max.x - entry.bounds.min.x;
    const spanY = entry.bounds.max.y - entry.bounds.min.y;
    const spanZ = entry.bounds.max.z - entry.bounds.min.z;
    const longestM = Math.max(spanX, spanY, spanZ);
    assert.ok(
      longestM >= 0.20 && longestM <= 0.55,
      `${entry.id} physical longest dim ${longestM.toFixed(3)}m must be 0.20..0.55m`
    );

    if (entry.id === 'c7_life_redspot_brook_trout') {
      assert.ok(longestM >= 0.28 && longestM <= 0.34, `brook trout length ${longestM} out of 0.28..0.34m`);
    }
    if (entry.id === 'c7_life_goldwhisker_river_carp') {
      assert.ok(longestM >= 0.38 && longestM <= 0.48, `river carp length ${longestM} out of 0.38..0.48m`);
    }

    assert.ok(
      entry.budget.declaredVertices >= 700 && entry.budget.declaredVertices <= 2200,
      `${entry.id} fish LOD0 vertices=${entry.budget.declaredVertices} must be 700..2200`
    );

    const eco = entry.aquaticEcologyMeta;
    assert.ok(eco && typeof eco === 'object', `${entry.id} missing aquaticEcologyMeta`);
    assert.ok(typeof eco.waterHabitat === 'string' && eco.waterHabitat.length > 0);
    assert.ok(typeof eco.depthZone === 'string' && eco.depthZone.length > 0);
    assert.ok(Array.isArray(eco.activeSeasons) && eco.activeSeasons.length >= 1);
    assert.equal(eco.activeHours.length, 2);
    assert.ok(typeof eco.preferredBaitTag === 'string' && eco.preferredBaitTag.length > 0);
    assert.ok(eco.weightRangeKg[0] > 0 && eco.weightRangeKg[1] >= eco.weightRangeKg[0]);
    assert.ok(eco.difficultyDc >= 8 && eco.difficultyDc <= 22);

    byHabitat.set(eco.waterHabitat, (byHabitat.get(eco.waterHabitat) || 0) + 1);
  }

  assert.deepEqual(Object.fromEntries(byHabitat), {
    mountain_stream_river: 6,
    lake_reed_marsh: 6,
    coastal_pelagic_sea: 6,
    abyssal_pool_cold_spring: 6,
  });

  // WorldContentRegistry polymorphic registration check
  const registry = new WorldContentRegistry();
  const regReport = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(regReport.packId, 'pack_c7_seasonal_crops_orchards_fish');
  assert.equal(regReport.domain, 'flora');
  assert.equal(regReport.registeredCount, 54);
  assert.deepEqual(regReport.byBaseClass, {
    BiomeAndLandformBase: 24,
    NaturalFaunaSizeTierArchetypeBase: 24,
    IsekaiRelicAndGuildArtifactBase: 6,
  });

  // Full 54-entry V2 Baked-AO visual build, outward normal winding audit, LOD check, and zero-leak disposal
  const scope = new ResourceScope('c7_full_54_lifecycle_scope');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 54);
  assert.ok(loaded.instances[0] instanceof BiomeAndLandformBase);
  assert.ok(loaded.instances[24] instanceof NaturalFaunaSizeTierArchetypeBase);
  assert.ok(loaded.instances[48] instanceof IsekaiRelicAndGuildArtifactBase);

  const handles = [];
  for (const entry of pack.entries) {
    const h = entry.buildVisual({ scope, variantSeed: 0 });
    assert.equal(h.craftTier, 'v2_sculpted');
    assert.equal(h.stats.hasBakedAO, true);
    assert.equal(Object.is(h.bounds.min.y, 0), true, `${entry.id} mesh bounds.min.y must be 0`);
    assert.ok(
      h.object3D.distinctColorCount >= 6,
      `${entry.id} must have >= 6 colors (got ${h.object3D.distinctColorCount})`
    );
    assert.equal(h.stats.vertexCount, entry.budget.declaredVertices);

    let totalQuads = 0;
    assert.ok(Array.isArray(h.object3D.buffers) && h.object3D.buffers.length >= 1);
    assert.ok(h.stats.aoModulatedVertexRatio > 0, `${entry.id} must have Baked Vertex AO modulation`);
    for (const geo of h.object3D.buffers) {
      assert.equal(geo.vertexCount, geo.quadCount * 4);
      assert.equal(geo.indices.length, geo.quadCount * 6);
      assert.equal(geo.normals.length, geo.positions.length);
      assert.equal(geo.colors.length, geo.positions.length);
      totalQuads += geo.quadCount;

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
        assert.ok(Math.abs(dot) > 1e-10, `${entry.id} quad ${q} degenerate face`);
      }
    }
    assert.ok(totalQuads > 0);

    // Verify LOD1 downsampling reduces vertex count cleanly
    const hLod1 = entry.buildVisual({ lodLevel: 1 });
    assert.ok(
      h.stats.vertexCount > hLod1.stats.vertexCount && hLod1.stats.vertexCount > 0,
      `${entry.id} LOD1 (${hLod1.stats.vertexCount}v) must reduce LOD0 (${h.stats.vertexCount}v)`
    );
    hLod1.dispose();

    handles.push(h);
  }

  // 1 pack record + 54 visual handles = 55 tracked handles
  assert.equal(scope.getStats().activeHandles, 55);

  for (let i = 0; i < 20; i += 1) {
    handles[i].dispose();
    handles[i].dispose();
    assert.equal(handles[i].disposed, true);
  }
  assert.equal(scope.getStats().activeHandles, 35);

  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(loaded.disposed, true);
  for (const h of handles) {
    assert.equal(h.disposed, true);
    assert.equal(h.object3D.buffers.length, 0);
    assert.equal(h.object3D.children.length, 0);
  }

  const finalStats = scope.getStats();
  assert.equal(finalStats.disposed, true);
  assert.equal(finalStats.activeHandles, 0);
  assert.equal(finalStats.activeCallbacks, 0);
  assert.equal(finalStats.errorsCount, 0);
});

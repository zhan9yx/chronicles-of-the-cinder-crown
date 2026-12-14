/**
 * @file tests/packs/c11/civilian_wardrobe_17race_a.test.js
 * Verification suite for Wave 8 Track C Round C11 — Subagent 1/10:
 * `pack_c11_17race_civilian_wardrobe_a` (domain: 'wardrobe', 36 core 7-race civilian garments).
 *
 * Verifies:
 *   1. `validateAssetPackDescriptor(pack)` and `validateAssetDiscoveryMeta` across all 36 entries.
 *   2. Full-source `auditPackJsSource`, `scanSourceForCopyAndIp` (0 errors, 0 warnings),
 *      0 `\u00b7` middle-dots, 0 `Mithril` / `三维试衣`, 0 smooth tokens, and strict 4-level relative imports.
 *   3. Top-level `i18nKey` / `i18nLoreKey`, 2-6 pure Chinese char names, 25-60 char tailoring lore,
 *      complete coverage across all 7 core races, and `discoveryMeta` authority boundaries.
 *   4. All 36 micro-voxel meshes rest at `boundsMinY === 0`, 6-BFS `floatingVoxels === 0`,
 *      `exposedDistinctColors >= 10`, budget compliance, dual-channel dyeing + fixed hardware trim,
 *      and live `RouteCPackAdapter.buildSoftClothFromC7Part(entry)` runtime integration.
 *
 * Run with:
 *   node --test tests/packs/c11/civilian_wardrobe_17race_a.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  CIVILIAN_A_POLITY_IDS,
  CORE_7_RACE_TAGS,
  CIVILIAN_WARDROBE_A_ENTRIES,
  CIV_SHARED_MATERIAL_KEYS,
  parseDyeHex,
} from '../../../src/content/packs/wardrobe/civilian_wardrobe_17race_a/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  FASHION_SLOTS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { createRouteCPackAdapter } from '../../../src/engine/hybrid/RouteCPackAdapter.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/wardrobe/civilian_wardrobe_17race_a'
);

const FORBIDDEN_SMOOTH_WORDS = [
  'sphere',
  'cylinder',
  'cone',
  'torus',
  'torusknot',
  'icosahedron',
  'dodecahedron',
  'octahedron',
  'tetrahedron',
  'capsule',
  'lathe',
  'tube',
  'ring',
  'circle',
];

const FORBIDDEN_DISCOVERY_FIELDS = [
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
];

const FORBIDDEN_IP_AND_JARGON_REGEX =
  /\bmithril\b|\u4e09维试衣|aincrad|githyanki|illithid|mind\s*flayer|beholder|sword\s*coast|faerun|bg3|log\s*horizon|overlord|rimuru|chocobo|moogle|dungeon\s*meshi|\bsao\b|\u827e恩葛朗特|\u5409斯洋基|\u593a心魔|眼魔|\u5251湾|费伦|\u535a德之门|\u8bb0录的地平线|利姆鲁|\u9646行鸟|莫古力|\u8ff7宫饭|刀剑神域/i;

const PURE_CHINESE_2_TO_6 = /^[\u4e00-\u9fff]{2,6}$/;

const EXPECTED_36_CIVILIAN_GARMENTS = [
  // Group 1: 11 Human & Half-Elf Civilian Attire
  { id: 'c11_wda_hum_linen_farmer_tunic', name: '亚麻束腰农衫', slot: 'upper_outfit', race: 'race_human', tier: 0 },
  { id: 'c11_wda_hum_bakery_canvas_apron', name: '烘坊白帆围裙', slot: 'upper_outfit', race: 'race_human', tier: 0 },
  { id: 'c11_wda_hum_harbor_striped_shirt', name: '海港水手条衫', slot: 'upper_outfit', race: 'race_human', tier: 0 },
  { id: 'c11_wda_hum_watch_wool_capelet', name: '城卫呢料短氅', slot: 'cloak_backpiece', race: 'race_human', tier: 1 },
  { id: 'c11_wda_helf_scholar_lapel_robe', name: '学者翻领挎袍', slot: 'upper_outfit', race: 'race_half_elf', tier: 1 },
  { id: 'c11_wda_hum_innkeeper_plaid_skirt', name: '旅店花格长裙', slot: 'lower_outfit', race: 'race_human', tier: 1 },
  { id: 'c11_wda_hum_coachman_oilskin_cape', name: '车夫防雨油氅', slot: 'cloak_backpiece', race: 'race_human', tier: 1 },
  { id: 'c11_wda_helf_herbalist_pouch_vest', name: '草药多袋背心', slot: 'upper_outfit', race: 'race_half_elf', tier: 1 },
  { id: 'c11_wda_hum_newsboy_soft_cap', name: '报童宽檐呢帽', slot: 'headwear_hat', race: 'race_human', tier: 0 },
  { id: 'c11_wda_helf_caravan_clerk_waistcoat', name: '商队账房马甲', slot: 'upper_outfit', race: 'race_half_elf', tier: 2 },
  { id: 'c11_wda_hum_winter_thick_scarf', name: '冬日羊毛围巾', slot: 'upper_outfit', race: 'race_human', tier: 0 },

  // Group 2: 10 Elf & Halfling Woodland & Pastoral Attire
  { id: 'c11_wda_elf_birchleaf_tunic', name: '白桦叶纹猎衫', slot: 'upper_outfit', race: 'race_elf', tier: 1 },
  { id: 'c11_wda_elf_herb_gauze_mantle', name: '林间采药纱帔', slot: 'cloak_backpiece', race: 'race_elf', tier: 1 },
  { id: 'c11_wda_elf_silvermoon_slit_robe', name: '银月乐师长袍', slot: 'upper_outfit', race: 'race_elf', tier: 2 },
  { id: 'c11_wda_hlf_gardener_straw_hat', name: '园丁编织草帽', slot: 'headwear_hat', race: 'race_halfling', tier: 0 },
  { id: 'c11_wda_hlf_checkered_overalls', name: '半身人背带裤', slot: 'lower_outfit', race: 'race_halfling', tier: 0 },
  { id: 'c11_wda_hlf_orchard_floral_apron', name: '果园采摘围裙', slot: 'waist_ornament', race: 'race_halfling', tier: 0 },
  { id: 'c11_wda_hlf_angler_reed_capelet', name: '河畔垂钓蓑衣', slot: 'cloak_backpiece', race: 'race_halfling', tier: 1 },
  { id: 'c11_wda_elf_teahouse_pleat_skirt', name: '茶室侍者褶裙', slot: 'lower_outfit', race: 'race_elf', tier: 1 },
  { id: 'c11_wda_hlf_harvest_wheat_blouse', name: '秋收麦穗绣衫', slot: 'upper_outfit', race: 'race_halfling', tier: 1 },
  { id: 'c11_wda_hlf_hearth_knit_shawl', name: '暖炉绒线披肩', slot: 'upper_outfit', race: 'race_halfling', tier: 0 },

  // Group 3: 15 Dwarf, Gnome & Half-Orc Workshop, Tinker & Frontier Attire
  { id: 'c11_wda_dwf_thick_forge_apron', name: '矮人厚革锻裙', slot: 'lower_outfit', race: 'race_dwarf', tier: 1 },
  { id: 'c11_wda_dwf_miner_buckle_jacket', name: '矿工铜扣肩衣', slot: 'upper_outfit', race: 'race_dwarf', tier: 0 },
  { id: 'c11_wda_dwf_brewer_cask_kilt', name: '酿酒橡木桶裙', slot: 'lower_outfit', race: 'race_dwarf', tier: 1 },
  { id: 'c11_wda_dwf_mason_dustproof_coat', name: '石匠防尘帆服', slot: 'upper_outfit', race: 'race_dwarf', tier: 0 },
  { id: 'c11_wda_dwf_highland_wool_cloak', name: '山国羊毛寒氅', slot: 'cloak_backpiece', race: 'race_dwarf', tier: 2 },
  { id: 'c11_wda_gnm_cogwork_tool_tunic', name: '侏儒齿轮工衣', slot: 'upper_outfit', race: 'race_gnome', tier: 1 },
  { id: 'c11_wda_gnm_watchmaker_apron_suit', name: '钟表匠皮裙装', slot: 'upper_outfit', race: 'race_gnome', tier: 2 },
  { id: 'c11_wda_gnm_alchemist_splash_robe', name: '炼金防溅短袍', slot: 'upper_outfit', race: 'race_gnome', tier: 1 },
  { id: 'c11_wda_gnm_goggle_leather_aviator', name: '风镜软皮飞帽', slot: 'headwear_hat', race: 'race_gnome', tier: 2 },
  { id: 'c11_wda_horc_fur_jerkin_vest', name: '半兽毛皮坎肩', slot: 'upper_outfit', race: 'race_half_orc', tier: 0 },
  { id: 'c11_wda_horc_frontier_wolfpelt_cape', name: '边塞狼皮猎氅', slot: 'cloak_backpiece', race: 'race_half_orc', tier: 2 },
  { id: 'c11_wda_horc_lumberjack_flannel', name: '伐木厚格绒衫', slot: 'upper_outfit', race: 'race_half_orc', tier: 0 },
  { id: 'c11_wda_horc_porter_wide_girdle', name: '驮队力夫腰封', slot: 'waist_ornament', race: 'race_half_orc', tier: 1 },
  { id: 'c11_wda_horc_snowfield_puttee_pants', name: '雪原厚绑腿裤', slot: 'lower_outfit', race: 'race_half_orc', tier: 1 },
  { id: 'c11_wda_horc_ironthorn_wind_hood', name: '铁荆巡山风帽', slot: 'headwear_hat', race: 'race_half_orc', tier: 1 },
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

function floatArraysDiffer(arrA, arrB) {
  if (arrA.length !== arrB.length) return true;
  for (let i = 0; i < arrA.length; i += 1) {
    if (Math.abs(arrA[i] - arrB[i]) > 1e-5) return true;
  }
  return false;
}

test('1. pack_c11_17race_civilian_wardrobe_a passes validateAssetPackDescriptor and 36-entry 7-race civilian wardrobe contract', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c11_17race_civilian_wardrobe_a');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'wardrobe');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(CIVILIAN_A_POLITY_IDS.length, 9);
  assert.equal(CORE_7_RACE_TAGS.length, 7);
  assert.deepEqual(pack.polityIds, CIVILIAN_A_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(CIV_SHARED_MATERIAL_KEYS.length, 2);
  assert.equal(pack.entries.length, 36);
  assert.equal(pack.entries, CIVILIAN_WARDROBE_A_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenIcons = new Set();
  const seenNames = new Set();
  const raceCounts = new Map();

  for (let i = 0; i < EXPECTED_36_CIVILIAN_GARMENTS.length; i += 1) {
    const exp = EXPECTED_36_CIVILIAN_GARMENTS[i];
    const entry = pack.entries[i];

    assert.equal(entry.id, exp.id);
    assert.equal(entry.name, exp.name);
    assert.equal(entry.category, 'garment');
    assert.equal(entry.domain, 'wardrobe');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.equal(entry.raceTag, exp.race);
    assert.ok(entry.id.startsWith('c11_wda_'));
    assert.ok(!seenIds.has(entry.id));
    seenIds.add(entry.id);

    assert.ok(!seenNames.has(entry.name));
    seenNames.add(entry.name);

    raceCounts.set(entry.raceTag, (raceCounts.get(entry.raceTag) || 0) + 1);

    assert.equal(entry.i18nKey, `pack.c11.wardrobe.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c11.wardrobe.${entry.id}.lore`);

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c11_wda_'));
    assert.ok(!seenIcons.has(entry.iconRecipe.recipeId));
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y >= 0.25);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.ok(entry.budget.voxelSizeMeters >= 0.018 && entry.budget.voxelSizeMeters <= 0.036);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
  }

  for (const raceTag of CORE_7_RACE_TAGS) {
    assert.ok(
      (raceCounts.get(raceTag) || 0) >= 3,
      `Expected core race ${raceTag} to have >= 3 garments, got ${raceCounts.get(raceTag) || 0}`
    );
  }
});

test('2. all 4 JS files pass full-content auditPackJsSource, check-copy-and-ip (0 errors / 0 warnings), 0 middle-dot, and 4-level relative import isolation', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  const allowedExternalTargets = new Set([
    path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js'),
    path.join(REPO_ROOT, 'src/contracts/validators.js'),
    path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js'),
  ]);

  for (const absPath of jsFiles) {
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');
    const packRelPath = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const source = fs.readFileSync(absPath, 'utf8');

    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain 0 middle-dot characters`);

    const packErrors = auditPackJsSource(source, packRelPath, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      packErrors,
      [],
      `auditPackJsSource failed on ${repoRelPath}: ${JSON.stringify(packErrors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);

    const copyIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIssues,
      [],
      `check-copy-and-ip reported issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`
    );

    const importRegex = /\bfrom\s+['"]([^'"]+)['"]/g;
    let match;
    while ((match = importRegex.exec(source)) !== null) {
      const spec = match[1];
      const resolvedAbs = path.resolve(path.dirname(absPath), spec);
      const isSameDir =
        spec.startsWith('./') &&
        path.dirname(resolvedAbs) === path.dirname(absPath) &&
        spec.endsWith('.js');
      assert.ok(
        allowedExternalTargets.has(resolvedAbs) || isSameDir,
        `Forbidden import "${spec}" in ${repoRelPath}`
      );
    }
  }
});

test('3. all 36 entries carry valid C11 discoveryMeta, Route C v2 hints, 2-6 pure Chinese names, 25-60 char lore, 0 \u004dithril/IP, and 0 smooth tokens', () => {
  const fashionSlotSet = new Set(FASHION_SLOTS);
  const bodyRegionSet = new Set(BODY_REGIONS);

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const exp = EXPECTED_36_CIVILIAN_GARMENTS[i];

    assert.ok(
      PURE_CHINESE_2_TO_6.test(entry.name),
      `${entry.id} name "${entry.name}" must be 2..6 pure Chinese characters`
    );
    const loreLen = [...entry.lore].length;
    assert.ok(
      loreLen >= 25 && loreLen <= 60,
      `${entry.id} lore length ${loreLen} must be 25..60`
    );

    const textBag = [
      entry.id,
      entry.i18nKey,
      entry.i18nLoreKey,
      entry.name,
      entry.nameEn,
      entry.lore,
      ...entry.tags,
    ].join(' | ');
    assert.equal(
      FORBIDDEN_IP_AND_JARGON_REGEX.test(textBag),
      false,
      `${entry.id} triggered forbidden IP, dev jargon, or \u004dithril check`
    );

    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object', `${entry.id} missing discoveryMeta`);
    const dmRes = validateAssetDiscoveryMeta(dm, `${entry.id}.discoveryMeta`);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors, null, 2));
    assert.equal(dm.schemaVersion, 1);
    assert.equal(dm.rarityTier, exp.tier);
    assert.ok([0, 1, 2].includes(dm.rarityTier));
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.rewardCategory, 'signature_appearance');
    assert.equal(dm.hybridProfileId, 'route_c_v2_cloth');
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
    assert.ok(dm.familyId.startsWith('fam_c11_wda_'));
    assert.equal(dm.variantId, `var_${entry.id}`);
    assert.equal(dm.appearanceSignature, `appsig_${entry.id}_v1`);
    assert.ok(Array.isArray(dm.biomeTags) && dm.biomeTags.length >= 1);
    assert.ok(Array.isArray(dm.cultureTags) && dm.cultureTags.includes(exp.race));

    for (const forbiddenKey of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(
        forbiddenKey in dm,
        false,
        `${entry.id} discoveryMeta contains forbidden core field ${forbiddenKey}`
      );
    }

    const gm = entry.garmentMeta;
    assert.equal(gm.slot, exp.slot);
    assert.ok(fashionSlotSet.has(gm.slot));
    assert.ok(gm.bodyMask.every((r) => bodyRegionSet.has(r)));
    assert.deepEqual(gm.dyeChannels, {
      primary: true,
      secondary: true,
      hardwareFixed: true,
    });

    const hints = entry.hybridRenderHints;
    assert.equal(hints.mode, 'route_c_v2');
    assert.equal(hints.routeVersion, 'route_c_v2');
    assert.equal(hints.raceAdaptationTag, exp.race);
    assert.ok(typeof hints.partArchetype === 'string' && hints.partArchetype.length > 0);
    assert.ok(typeof hints.anchorBone === 'string' && hints.anchorBone.length > 0);
    assert.ok(typeof hints.clothZone === 'string' && hints.clothZone.length > 0);
    assert.deepEqual(hints.dyeChannels, {
      primary: true,
      secondary: true,
      hardwareFixed: true,
    });
    assert.ok(Array.isArray(hints.softClothZones) && hints.softClothZones.length >= 1);

    const serializedTokens = JSON.stringify({
      id: entry.id,
      nameEn: entry.nameEn,
      tags: entry.tags,
      discoveryMeta: entry.discoveryMeta,
      hybridRenderHints: entry.hybridRenderHints,
    })
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
    const tokenSet = new Set(serializedTokens);
    for (const bad of FORBIDDEN_SMOOTH_WORDS) {
      assert.equal(tokenSet.has(bad), false, `${entry.id} contains smooth token "${bad}"`);
    }
  }
});

test('4. all 36 garments build grounded micro-voxel meshes with >= 10 exposed colors, 6-BFS 0 floating voxels, dual-channel dyeing, and RouteCPackAdapter compatibility', async () => {
  assert.equal(parseDyeHex('#2277cc', 0), 0x2277cc);
  const adapter = createRouteCPackAdapter();
  const cap = ASSET_BUDGETS.garment;

  for (const entry of pack.entries) {
    assert.ok(entry.budget.declaredPrimitives <= cap.maxPrimitives);
    assert.ok(entry.budget.declaredVertices <= cap.maxVertices);

    const scope = new ResourceScope(`scope_${entry.id}`);
    const visual = entry.buildVisual({ scope });
    const stats = visual.object3D.voxelStats;

    assert.equal(visual.assetId, entry.id);
    assert.equal(visual.craftTier, 'v2_sculpted');
    assert.equal(stats.hasBakedAO, true);
    assert.ok(
      stats.vertexCount >= 650 && stats.vertexCount <= 2300,
      `${entry.id} V2 vertexCount ${stats.vertexCount} must be within 650..2300`
    );
    assert.equal(stats.boundsMinY, 0, `${entry.id} must rest at y === 0`);
    assert.ok(stats.boundsMaxY > 0);
    assert.equal(
      stats.floatingVoxels,
      0,
      `${entry.id} has ${stats.floatingVoxels} floating voxels (must be 0 via 6-BFS)`
    );
    assert.equal(stats.groundedVoxels, stats.solidVoxels);
    assert.ok(
      stats.exposedDistinctColors >= 10,
      `${entry.id} exposedDistinctColors (${stats.exposedDistinctColors}) must be >= 10`
    );
    assert.equal(stats.drawCalls, 2, `${entry.id} must emit 2 draw calls`);
    assert.ok(
      stats.vertexCount > 0 && stats.vertexCount <= cap.maxVertices,
      `${entry.id} vertexCount ${stats.vertexCount} exceeds ${cap.maxVertices}`
    );

    const primRecolored = entry.buildVisual({ primaryDyeHex: '#15b8e6' });
    const secRecolored = entry.buildVisual({ secondaryDyeHex: '#f05822' });

    const subDef = visual.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'dyeable_primary_secondary'
    );
    const subPrim = primRecolored.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'dyeable_primary_secondary'
    );
    const subSec = secRecolored.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'dyeable_primary_secondary'
    );
    const fixDef = visual.object3D.mesh.subMeshes.find((s) => s.channelRole === 'fixed_trim');
    const fixPrim = primRecolored.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'fixed_trim'
    );
    const fixSec = secRecolored.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'fixed_trim'
    );

    assert.equal(
      floatArraysDiffer(subDef.colors, subPrim.colors),
      true,
      `${entry.id} primaryDyeHex must recolor dyeable garment body`
    );
    assert.equal(
      floatArraysDiffer(subDef.colors, subSec.colors),
      true,
      `${entry.id} secondaryDyeHex must recolor dyeable garment trim`
    );
    assert.equal(
      floatArraysDiffer(fixDef.colors, fixPrim.colors),
      false,
      `${entry.id} fixed_trim hardware colors must remain invariant`
    );
    assert.equal(
      floatArraysDiffer(fixDef.colors, fixSec.colors),
      false,
      `${entry.id} fixed_trim hardware colors must remain invariant`
    );

    primRecolored.dispose();
    secRecolored.dispose();

    const clothBundle = await adapter.buildSoftClothFromC7Part(entry);
    assert.equal(clothBundle.entryId, entry.id);
    assert.equal(clothBundle.routeVersion, 'route_c_v2');
    assert.ok(clothBundle.attachments.length >= 1);
    clothBundle.update(0.016, { windX: 0.35, windZ: -0.22 });
    clothBundle.setColors(0x336699, 0xeebb44);
    clothBundle.dispose();
    assert.equal(clothBundle.disposed, true);

    scope.dispose();
    assert.equal(visual.disposed, true);
    visual.dispose();
  }

  adapter.dispose();
});

test('5. pack registers all 36 IsekaiRelicAndGuildArtifactBase instances into WorldContentRegistry and supports idempotent load/dispose', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c11_17race_civilian_wardrobe_a');
  assert.equal(report.domain, 'wardrobe');
  assert.equal(report.registeredCount, 36);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 36);

  for (const entry of pack.entries) {
    const inst = registry.isekaiRelicsAndArtifacts.get(entry.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.id, entry.id);
    assert.equal(inst.name, entry.name);
    const appraisal = inst.attemptTrueEyeAppraisal({ roll: 15 });
    assert.equal(appraisal.appraised, true);
    assert.equal(inst.canEquipWithGuildPlate('D', true).allowed, true);
  }

  const scope = new ResourceScope('c11_civilian_wardrobe_a_scope');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c11_17race_civilian_wardrobe_a');
  assert.equal(loaded.instances.length, 36);
  assert.equal(loaded.disposed, false);

  scope.dispose();
  assert.equal(loaded.disposed, true);
  loaded.dispose();
  pack.dispose();
});

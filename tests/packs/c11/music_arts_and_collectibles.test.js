/**
 * @file tests/packs/c11/music_arts_and_collectibles.test.js
 * Verification suite for Wave 8 Track C Round C11 — Subagent 4/10
 * (`pack_c11_music_arts_and_collectibles`):
 * 36 Slow-Life Musical Instruments (12), Fine Curios & Specimens (12),
 * and Tea Ceremony, Coffee Brewing & Tabletop Board-Game Collectibles (12),
 * upgraded in Resculpt Wave R2-07a to V2 Sculpted Baked-AO Craft (`0.012m-0.022m`, `750-2600v`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  CURIOS_AND_ART_ENTRIES,
  INSTRUMENT_ENTRIES,
  PACK_ID,
  TEA_AND_BOARDGAME_ENTRIES,
  pack,
} from '../../../src/content/packs/relics_artifacts/music_arts_and_collectibles/index.js';
import {
  ASSET_BUDGETS,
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
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/relics_artifacts/music_arts_and_collectibles'
);

const EXPECTED_12_INSTRUMENTS = [
  ['c11_col_birch_carved_panpipes', '白桦木排箫'],
  ['c11_col_steppe_horsehead_fiddle', '草原马头琴'],
  ['c11_col_dwarf_brass_basshorn', '矮人低音号'],
  ['c11_col_island_cocoshell_lute', '椰壳拨弦琴'],
  ['c11_col_crown_reed_portative', '便携管风琴'],
  ['c11_col_silverbell_hand_tambour', '银铃手摇鼓'],
  ['c11_col_darkcrystal_string_harp', '晶弦暗竖琴'],
  ['c11_col_halfling_merry_piccolo', '欢快木短笛'],
  ['c11_col_ironthorn_oxhorn_bugle', '牛角长战号'],
  ['c11_col_clockwork_hurdy_gurdy', '发条手摇琴'],
  ['c11_col_pearwood_bentneck_pipa', '梨木曲琵琶'],
  ['c11_col_bronze_chime_bellrack', '青铜编钟架'],
];

const EXPECTED_12_CURIOS = [
  ['c11_col_brass_celestial_armillary', '黄铜天球仪'],
  ['c11_col_dualsand_hourglass_timer', '双色流沙漏'],
  ['c11_col_bluewhite_floral_meiping', '青花大梅瓶'],
  ['c11_col_giltframe_seascape_oil', '金框海景画'],
  ['c11_col_amber_butterfly_frame', '琥珀蝶标本'],
  ['c11_col_miniature_ship_bottle', '帆船玻璃瓶'],
  ['c11_col_obsidian_winged_lion', '黑曜飞狮像'],
  ['c11_col_redcoral_jade_pedestal', '红珊瑚玉座'],
  ['c11_col_veinsilver_star_planis', '纹银星象盘'],
  ['c11_col_tricolor_camel_figurine', '三彩驮队俑'],
  ['c11_col_parchment_map_scrollcase', '羊皮古图筒'],
  ['c11_col_faceted_prism_kaleido', '琉璃万花筒'],
];

const EXPECTED_12_TEA_BOARDGAMES = [
  ['c11_col_marble_dualtone_chess', '大理石棋盘'],
  ['c11_col_tavern_wood_siege_game', '木雕塔防棋'],
  ['c11_col_gilt_parchment_oracle', '烫金占卜牌'],
  ['c11_col_bonecarved_backgammon', '骨雕双陆匣'],
  ['c11_col_porcelain_gaiwan_teaset', '白瓷功夫茶'],
  ['c11_col_walnut_crank_grinder', '胡桃磨豆机'],
  ['c11_col_brass_siphon_brewer', '黄铜虹吸壶'],
  ['c11_col_silver_iced_tea_decanter', '银托冰茶组'],
  ['c11_col_twinlug_copper_warmer', '双耳铜暖壶'],
  ['c11_col_gilt_tiered_pastry_stand', '绘金点心架'],
  ['c11_col_wroughtiron_incense_stove', '铁艺香薰炉'],
  ['c11_col_bamboo_tally_chip_tray', '竹筹记分盘'],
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
  /chocobo|moogle|mithril|aincrad|dungeon[\s_-]*meshi|beholder|mind[\s_-]*flayer|illithid|githyanki|sword\s*coast|baldur|\u9646行鸟|莫古力|秘银|\u4e09维灵兽|微体素|\u827e恩葛朗特|\u8ff7宫饭|眼魔|\u593a心魔|\u5409斯洋基|\u5251湾|\u535a德之门/i;

const FORBIDDEN_SMOOTH_WORD_REGEX =
  /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

function collectJsFilesRecursive(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

test('pack_c11_music_arts_and_collectibles passes validateAssetPackDescriptor and validateAssetDiscoveryMeta across all 36 entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(PACK_ID, 'pack_c11_music_arts_and_collectibles');

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c11_music_arts_and_collectibles');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'relics_artifacts');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);

  assert.equal(pack.entries.length, 36);
  assert.equal(INSTRUMENT_ENTRIES.length, 12);
  assert.equal(CURIOS_AND_ART_ENTRIES.length, 12);
  assert.equal(TEA_AND_BOARDGAME_ENTRIES.length, 12);

  assert.deepEqual(
    INSTRUMENT_ENTRIES.map((e) => [e.id, e.name]),
    EXPECTED_12_INSTRUMENTS
  );
  assert.deepEqual(
    CURIOS_AND_ART_ENTRIES.map((e) => [e.id, e.name]),
    EXPECTED_12_CURIOS
  );
  assert.deepEqual(
    TEA_AND_BOARDGAME_ENTRIES.map((e) => [e.id, e.name]),
    EXPECTED_12_TEA_BOARDGAMES
  );

  const seenIds = new Set();
  const seenVariants = new Set();

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'relics_artifacts');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.ok(entry.id.startsWith('c11_col_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c11_col_'));
    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);

    const expectedNameKey = `pack.c11.relics_artifacts.${entry.id}.name`;
    const expectedLoreKey = `pack.c11.relics_artifacts.${entry.id}.lore`;
    assert.equal(entry.i18nKey, expectedNameKey);
    assert.equal(entry.i18nLoreKey, expectedLoreKey);

    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.012 && entry.budget.voxelSizeMeters <= 0.022,
      `${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be in [0.012, 0.022]`
    );

    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 2);
    if (entry.collectibleGroup === 'musical_instruments') {
      assert.ok(entry.category === 'weapon_tool' || entry.category === 'relic');
      const perfSock = entry.interactionSockets.find((s) => s.socketRole === 'instrument_grip_perform');
      assert.ok(perfSock, `${entry.id} must provide instrument_grip_perform socket`);
      assert.ok(entry.instrumentPlayMeta && entry.instrumentPlayMeta.audibleRadiusM >= 15);
    } else if (entry.collectibleGroup === 'curios_and_fine_art') {
      assert.equal(entry.category, 'relic');
    } else {
      assert.ok(entry.category === 'prop' || entry.category === 'relic');
    }

    // discoveryMeta contract verification (C11 mandatory)
    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object', `${entry.id} missing discoveryMeta`);
    const dmCheck = validateAssetDiscoveryMeta(dm);
    assert.equal(dmCheck.ok, true, `${entry.id} discoveryMeta errors: ${JSON.stringify(dmCheck.errors)}`);
    assert.equal(dm.schemaVersion, 1);
    assert.ok([1, 2, 3, 4].includes(dm.rarityTier), `${entry.id} rarityTier must be 1..4`);
    assert.equal(dm.provenanceEligible, true);
    assert.equal(dm.rewardCategory, 'life_masterwork');
    assert.ok(dm.familyId.length > 0);
    assert.ok(dm.variantId.length > 0);
    assert.ok(dm.appearanceSignature.length > 0);
    assert.ok(dm.biomeTags.length >= 1);
    assert.ok(dm.cultureTags.length >= 1);
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, expectedNameKey);
    assert.equal(dm.i18nLoreKey, expectedLoreKey);

    assert.equal(seenVariants.has(dm.variantId), false, `Duplicate variantId ${dm.variantId}`);
    seenVariants.add(dm.variantId);

    for (const forbidden of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(forbidden in dm, false, `Forbidden field "${forbidden}" in ${entry.id}.discoveryMeta`);
    }
  }
});

test('auditPackJsSource, 4-level import isolation, zero middle-dots (even in comments), and check-copy-and-ip pass with 0 errors and 0 warnings', () => {
  const jsFiles = collectJsFilesRecursive(PACK_DIR);
  assert.equal(jsFiles.length, 5);

  const allowedSharedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absFile)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      auditErrors,
      [],
      `auditPackJsSource failed on ${repoRelPath}: ${JSON.stringify(auditErrors)}`
    );

    const copyIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIssues,
      [],
      `check-copy-and-ip reported issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`
    );

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must have 0 middle-dot characters`);
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(source),
      false,
      `${repoRelPath} contains forbidden smooth word`
    );

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isSameSubpack = imp.resolved.startsWith(
        'src/content/packs/relics_artifacts/music_arts_and_collectibles/'
      );
      const isAllowedShared = allowedSharedImports.has(imp.resolved);
      assert.equal(
        isSameSubpack || isAllowedShared,
        true,
        `Disallowed import "${imp.resolved}" (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('all 36 names are 2-6 pure CJK chars, lores are 25-60 chars, 0 external IP / \u004dithril / Sphere, and WorldContentRegistry registers 36 artifacts', async () => {
  const pureHanzi2To6 = /^[\u4e00-\u9fff]{2,6}$/;

  for (const entry of pack.entries) {
    assert.equal(
      pureHanzi2To6.test(entry.name),
      true,
      `${entry.id}: name "${entry.name}" (${entry.name.length}) must be 2-6 pure Chinese chars`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: lore length (${entry.lore.length}) must be in [25, 60]: "${entry.lore}"`
    );

    const serialized = JSON.stringify({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      tags: entry.tags,
      discoveryMeta: entry.discoveryMeta,
    });

    assert.equal(FORBIDDEN_IP_AND_JARGON_REGEX.test(serialized), false, `${entry.id} IP/jargon violation`);
    assert.equal(FORBIDDEN_SMOOTH_WORD_REGEX.test(serialized), false, `${entry.id} smooth word violation`);
  }

  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 36);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 36);

  for (const entry of pack.entries) {
    const inst = registry.isekaiRelicsAndArtifacts.get(entry.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.ok(inst.appraisalDifficultyDc <= 21);
    assert.ok(inst.revealedTrueState.trueStats.sellPriceGp <= 0.75 * inst.revealedTrueState.trueStats.buyPriceGp);
  }

  const loadScope = new ResourceScope('test_c11_collectibles_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 36);
  loadScope.dispose();
  assert.equal(loaded.disposed, true);
});

test('buildVisual(ctx) constructs V2 sculpted Baked-AO 6-BFS grounded 0.012m-0.022m meshes (750-2600v) exposing >= 10 surface shades within budget and disposes with 0 leaks', () => {
  const scope = new ResourceScope('test_c11_collectibles_visuals');

  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const handle = entry.buildVisual({ scope, lod: 0 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.isDisposed(), false);

    const root = handle.object3D;
    assert.equal(root.isObject3D, true);
    assert.equal(root.isGroup, true);
    assert.equal(root.userData.craftTier, 'v2_sculpted');
    assert.equal(root.userData.hasBakedAO, true);
    assert.equal(root.children.length, 2, `${entry.id} must emit both matte and gloss submeshes`);

    const s0 = handle.stats;
    assert.equal(s0.hasBakedAO, true);
    assert.equal(
      s0.prunedFloatingVoxels,
      0,
      `${entry.id} must be natively 6-BFS grounded with 0 pruned floating voxels (got ${s0.prunedFloatingVoxels})`
    );
    assert.equal(s0.floatingVoxelCount, 0);
    assert.equal(s0.bounds.min.y, 0, `${entry.id} must sit grounded at y = 0`);

    assert.ok(
      s0.exposedColorCount >= 10 && s0.distinctColorCount >= 10,
      `${entry.id} must expose >= 10 distinct surface color shades, got ${s0.exposedColorCount}`
    );

    assert.ok(
      s0.steppedPrimitives > 0 &&
        s0.steppedPrimitives <= entry.budget.declaredPrimitives &&
        s0.steppedPrimitives <= cap.maxPrimitives,
      `${entry.id} steppedPrimitives (${s0.steppedPrimitives}) exceeds budget (${entry.budget.declaredPrimitives})`
    );
    assert.ok(
      s0.vertexCount >= 750 &&
        s0.vertexCount <= 2600 &&
        s0.vertexCount <= entry.budget.declaredVertices &&
        s0.vertexCount <= cap.maxVertices,
      `${entry.id} vertexCount (${s0.vertexCount}) must be in [750, 2600] and within budget (${entry.budget.declaredVertices})`
    );
    assert.equal(s0.drawCalls, 2);

    const prevGeo = root.children[0].geometry;
    const s1 = handle.setLod(1);
    assert.equal(prevGeo.disposed, true);
    assert.ok(
      s1.vertexCount < s0.vertexCount,
      `LOD 1 must reduce vertices on ${entry.id} (lod0=${s0.vertexCount}, lod1=${s1.vertexCount})`
    );
    assert.equal(s1.bounds.min.y, 0);

    const activeGeos = root.children.map((m) => m.geometry);
    handle.dispose();
    handle.dispose();
    assert.equal(handle.isDisposed(), true);
    assert.equal(root.disposed, true);
    assert.equal(root.children.length, 0);
    for (const g of activeGeos) {
      assert.equal(g.disposed, true);
    }
    assert.equal(scope.getStats().activeHandles, 0);
  }

  scope.dispose();
  assert.equal(scope.getStats().errorsCount, 0);
});

/**
 * @file tests/packs/c8/artisan_crafts_music_and_alchemy.test.js
 * Verification suite for Wave 8 Round C8 Agent 6 (`pack_c8_artisan_crafts_music_and_alchemy`):
 * 32 Masterwork Artisan Crafts, Playable Musical Instruments (`weapon_tool`),
 * Brewed Elixirs & Enchanted Lanterns, and Astrolabe / Naturalist Collector Journals (`relic`),
 * upgraded in Resculpt Wave R2-07a to V2 Sculpted Baked-AO Micro-Voxel Craft (`0.012-0.022m`, `750-2600v`).
 *
 * Run with:
 *   node --test tests/packs/c8/artisan_crafts_music_and_alchemy.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  ARTISAN_POLITY_IDS,
  ARTISAN_MASTERWORK_ENTRIES,
  ARTISAN_SHARED_MATERIAL_KEYS,
} from '../../../src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/index.js';
import {
  ASSET_BUDGETS,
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy'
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

const FORBIDDEN_EXTERNAL_IP_AND_MITHRIL_REGEX =
  /\bmithril\b|aincrad|githyanki|illithid|mind\s*flayer|beholder|sword\s*coast|faerun|bg3|log\s*horizon|overlord|rimuru|chocobo|moogle|dungeon\s*meshi|\bsao\b|\u827e恩葛朗特|\u5409斯洋基|\u593a心魔|眼魔|\u5251湾|费伦|\u535a德之门|\u8bb0录的地平线|利姆鲁|\u9646行鸟|莫古力|\u8ff7宫饭|刀剑神域/i;

const CHINESE_CHAR_ONLY_REGEX = /^[\u4e00-\u9fff]{2,6}$/;

const EXPECTED_ARTISAN_ASSETS = [
  // Group 1: 8 Ceramics, Brocade & Horology Fine Crafts (`relic`)
  { id: 'c8_art_celadon_twin_lug_vase', name: '青釉双耳瓶', category: 'relic', set: 'set_c8_fine_ceramics_horology' },
  { id: 'c8_art_goldthread_brocade_rug', name: '金线织锦毯', category: 'relic', set: 'set_c8_fine_ceramics_horology' },
  { id: 'c8_art_brass_chime_music_box', name: '铜壳八音盒', category: 'relic', set: 'set_c8_fine_ceramics_horology' },
  { id: 'c8_art_openwork_pocket_watch', name: '镂空怀表匣', category: 'relic', set: 'set_c8_fine_ceramics_horology' },
  { id: 'c8_art_stained_glaze_goblet', name: '彩绘琉璃盏', category: 'relic', set: 'set_c8_fine_ceramics_horology' },
  { id: 'c8_art_carved_wood_vanity_box', name: '浮雕木妆匣', category: 'relic', set: 'set_c8_fine_ceramics_horology' },
  { id: 'c8_art_filigree_enamel_platter', name: '掐丝珐琅盘', category: 'relic', set: 'set_c8_fine_ceramics_horology' },
  { id: 'c8_art_muttonfat_porcelain_pot', name: '羊脂白瓷壶', category: 'relic', set: 'set_c8_fine_ceramics_horology' },

  // Group 2: 8 Master Musical Instruments (`weapon_tool`)
  { id: 'c8_art_bellows_reed_accordion', name: '风箱手风琴', category: 'weapon_tool', set: 'set_c8_master_instruments' },
  { id: 'c8_art_carved_wood_frame_harp', name: '雕花木竖琴', category: 'weapon_tool', set: 'set_c8_master_instruments' },
  { id: 'c8_art_pearwood_bentneck_lute', name: '梨木鲁特琴', category: 'weapon_tool', set: 'set_c8_master_instruments' },
  { id: 'c8_art_oxhide_double_headed_drum', name: '牛皮双面鼓', category: 'weapon_tool', set: 'set_c8_master_instruments' },
  { id: 'c8_art_purple_bamboo_long_flute', name: '紫竹长笛箫', category: 'weapon_tool', set: 'set_c8_master_instruments' },
  { id: 'c8_art_brass_coiled_hunt_horn', name: '黄铜猎号角', category: 'weapon_tool', set: 'set_c8_master_instruments' },
  { id: 'c8_art_six_chord_classical_guitar', name: '六弦古典琴', category: 'weapon_tool', set: 'set_c8_master_instruments' },
  { id: 'c8_art_brass_bar_marimba_frame', name: '铜片木琴架', category: 'weapon_tool', set: 'set_c8_master_instruments' },

  // Group 3: 8 Brewed Elixirs & Enchanted Travel Lanterns (`relic`)
  { id: 'c8_art_aurora_mending_elixir', name: '极光愈合瓶', category: 'relic', set: 'set_c8_elixirs_lanterns' },
  { id: 'c8_art_clarity_mana_draught', name: '澄澈回魔剂', category: 'relic', set: 'set_c8_elixirs_lanterns' },
  { id: 'c8_art_nightvision_cateye_tonic', name: '夜视猫眼液', category: 'relic', set: 'set_c8_elixirs_lanterns' },
  { id: 'c8_art_frostward_warming_cordial', name: '抗寒暖身露', category: 'relic', set: 'set_c8_elixirs_lanterns' },
  { id: 'c8_art_enchanted_storm_lantern', name: '附魔防风灯', category: 'relic', set: 'set_c8_elixirs_lanterns' },
  { id: 'c8_art_firefly_wicker_lantern', name: '萤火提灯笼', category: 'relic', set: 'set_c8_elixirs_lanterns' },
  { id: 'c8_art_purifying_crystal_pitcher', name: '净水滤晶壶', category: 'relic', set: 'set_c8_elixirs_lanterns' },
  { id: 'c8_art_pestward_incense_casket', name: '驱虫香薰匣', category: 'relic', set: 'set_c8_elixirs_lanterns' },

  // Group 4: 8 Astrolabe, Navigation & Naturalist Collector Journals (`relic`)
  { id: 'c8_art_astral_brass_compass', name: '星象铜罗盘', category: 'relic', set: 'set_c8_astrolabe_naturalist' },
  { id: 'c8_art_botanical_herbarium_tome', name: '植物标本册', category: 'relic', set: 'set_c8_astrolabe_naturalist' },
  { id: 'c8_art_insect_amber_display_case', name: '昆虫琥珀匣', category: 'relic', set: 'set_c8_astrolabe_naturalist' },
  { id: 'c8_art_nautical_brass_sextant', name: '航海六分仪', category: 'relic', set: 'set_c8_astrolabe_naturalist' },
  { id: 'c8_art_vein_prospector_hammer', name: '矿脉勘测锤', category: 'relic', set: 'set_c8_astrolabe_naturalist' },
  { id: 'c8_art_quill_crystal_inkstand', name: '羽毛墨水台', category: 'relic', set: 'set_c8_astrolabe_naturalist' },
  { id: 'c8_art_sealing_wax_stamp_kit', name: '封蜡印章匣', category: 'relic', set: 'set_c8_astrolabe_naturalist' },
  { id: 'c8_art_ancient_coin_collector_tray', name: '古币收藏盘', category: 'relic', set: 'set_c8_astrolabe_naturalist' },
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

test('pack_c8_artisan_crafts_music_and_alchemy passes validateAssetPackDescriptor, 32-entry schema contract, and stable i18nKey / i18nLoreKey gates', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c8_artisan_crafts_music_and_alchemy');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'relics_artifacts');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(ARTISAN_POLITY_IDS.length, 9);
  assert.deepEqual(pack.polityIds, ARTISAN_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(pack.entries.length, 32);
  assert.equal(pack.entries, ARTISAN_MASTERWORK_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenRecipeIds = new Set();
  const seenNames = new Set();
  const seenI18nKeys = new Set();

  for (let i = 0; i < EXPECTED_ARTISAN_ASSETS.length; i += 1) {
    const expected = EXPECTED_ARTISAN_ASSETS[i];
    const entry = pack.entries[i];

    assert.equal(entry.id, expected.id);
    assert.equal(entry.name, expected.name);
    assert.equal(entry.category, expected.category);
    assert.ok(entry.id.startsWith('c8_art_'));
    assert.ok(!seenIds.has(entry.id));
    seenIds.add(entry.id);

    assert.ok(!seenNames.has(entry.name));
    seenNames.add(entry.name);

    assert.equal(entry.i18nKey, `pack.c8.relics_artifacts.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c8.relics_artifacts.${entry.id}.lore`);
    assert.ok(!seenI18nKeys.has(entry.i18nKey));
    seenI18nKeys.add(entry.i18nKey);

    assert.equal(entry.domain, 'relics_artifacts');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y > 0.12 && entry.bounds.max.y <= 0.6);
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.012 && entry.budget.voxelSizeMeters <= 0.022,
      `${entry.id} voxelSizeMeters ${entry.budget.voxelSizeMeters} must be in [0.012, 0.022]`
    );

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c8_art_'));
    assert.ok(!seenRecipeIds.has(entry.iconRecipe.recipeId));
    seenRecipeIds.add(entry.iconRecipe.recipeId);
    assert.deepEqual(entry.iconRecipe.tintChannels, ['primary', 'secondary', 'fixed']);
  }
});

test('all 4 JS files pass full-content auditPackJsSource, check-copy-and-ip (0 errors / 0 warnings), and zero middle-dot (\\u00b7) rule', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  for (const absPath of jsFiles) {
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');
    const packRelPath = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const content = fs.readFileSync(absPath, 'utf8');

    assert.equal(
      content.includes('\u00b7'),
      false,
      `${repoRelPath} must contain zero middle-dot (\\u00b7) characters`
    );

    const packErrors = auditPackJsSource(content, packRelPath, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      packErrors,
      [],
      `auditPackJsSource failed for ${repoRelPath}: ${JSON.stringify(packErrors)}`
    );

    assert.equal(validateTextHygiene(content, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(content, repoRelPath).ok, true);

    const copyIssues = scanSourceForCopyAndIp(content, repoRelPath);
    assert.deepEqual(
      copyIssues,
      [],
      `check-copy-and-ip reported issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`
    );
  }
});

test('all 32 entries obey Round C8 naming (2-6 pure Chinese chars), concrete craft lore (25-60 chars), artisanMasterworkMeta, and playable instrumentPlayMeta', () => {
  const politySet = new Set(ARTISAN_POLITY_IDS);
  const validTiers = new Set([
    'journeyman_prime',
    'guild_masterwork',
    'grand_artisan_signature',
  ]);
  let instrumentCount = 0;
  let relicCount = 0;

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const expected = EXPECTED_ARTISAN_ASSETS[i];

    const nameChars = [...entry.name];
    assert.ok(nameChars.length >= 2 && nameChars.length <= 6);
    assert.ok(
      CHINESE_CHAR_ONLY_REGEX.test(entry.name),
      `${entry.id} name "${entry.name}" must be 2..6 pure Chinese characters`
    );

    const loreChars = [...entry.lore];
    assert.ok(
      loreChars.length >= 25 && loreChars.length <= 60,
      `${entry.id} lore length ${loreChars.length} must be 25..60: "${entry.lore}"`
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
      FORBIDDEN_EXTERNAL_IP_AND_MITHRIL_REGEX.test(textBag),
      false,
      `${entry.id} triggered external IP or \u004dithril check`
    );

    const meta = entry.artisanMasterworkMeta;
    assert.ok(meta && typeof meta === 'object');
    assert.ok(typeof meta.craftProfession === 'string' && meta.craftProfession.length > 0);
    assert.ok(validTiers.has(meta.masterworkTier), `Unexpected tier ${meta.masterworkTier}`);
    assert.ok(Number.isInteger(meta.tradeBaseValueGp) && meta.tradeBaseValueGp >= 100);
    assert.ok(
      Array.isArray(meta.regionalDemandPolities) && meta.regionalDemandPolities.length >= 2
    );
    for (const pol of meta.regionalDemandPolities) {
      assert.ok(politySet.has(pol), `Unknown regionalDemandPolity ${pol} on ${entry.id}`);
    }
    assert.equal(meta.collectionSetId, expected.set);

    if (entry.category === 'weapon_tool') {
      instrumentCount += 1;
      const play = entry.instrumentPlayMeta;
      assert.ok(play && typeof play === 'object', `${entry.id} must provide instrumentPlayMeta`);
      assert.ok(play.gripSocket === 'grip.L' || play.gripSocket === 'grip.R');
      assert.ok(play.offhandSocket === 'grip.L' || play.offhandSocket === 'grip.R');
      assert.ok(typeof play.performancePosture === 'string' && play.performancePosture.length > 0);
      assert.ok(typeof play.acousticTimbre === 'string' && play.acousticTimbre.length > 0);
      assert.ok(
        Array.isArray(play.tempoRangeBpm) &&
          play.tempoRangeBpm.length === 2 &&
          play.tempoRangeBpm[0] > 0 &&
          play.tempoRangeBpm[0] < play.tempoRangeBpm[1]
      );
      assert.ok(play.audibleRadiusM >= 10 && play.audibleRadiusM <= 50);
    } else {
      relicCount += 1;
      assert.equal(entry.category, 'relic');
    }

    const serializedTokens = JSON.stringify({
      id: entry.id,
      nameEn: entry.nameEn,
      tags: entry.tags,
      artisanMasterworkMeta: entry.artisanMasterworkMeta,
      instrumentPlayMeta: entry.instrumentPlayMeta || null,
    })
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
    const tokenSet = new Set(serializedTokens);
    for (const forbidden of FORBIDDEN_SMOOTH_WORDS) {
      assert.equal(
        tokenSet.has(forbidden),
        false,
        `${entry.id} contains forbidden smooth word "${forbidden}"`
      );
    }
  }

  assert.equal(instrumentCount, 8);
  assert.equal(relicCount, 24);
});

test('all 32 masterworks build V2 sculpted Baked-AO micro-voxel meshes (750-2600v) with 6-BFS 0 floating voxels, distinctColors >= 8, budget compliance, and clean dispose()', () => {
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    assert.ok(cap, `Missing canonical budget for category ${entry.category}`);
    assert.equal(entry.budget.maxPrimitives, cap.maxPrimitives);
    assert.equal(entry.budget.maxVertices, cap.maxVertices);
    assert.equal(entry.budget.maxDrawCalls, cap.maxDrawCalls);
    assert.ok(entry.budget.declaredPrimitives <= cap.maxPrimitives);
    assert.ok(entry.budget.declaredVertices <= cap.maxVertices);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.sharedMaterialKeys, [...ARTISAN_SHARED_MATERIAL_KEYS]);

    const scope = new ResourceScope(`scope_${entry.id}`);
    const visual = entry.buildVisual({ scope });
    const stats = visual.object3D.voxelStats;

    assert.equal(visual.assetId, entry.id);
    assert.equal(visual.craftTier, 'v2_sculpted');
    assert.equal(visual.object3D.userData.craftTier, 'v2_sculpted');
    assert.equal(visual.object3D.userData.hasBakedAO, true);
    assert.equal(visual.stats.hasBakedAO, true);
    assert.equal(visual.object3D.isGroup, true);
    assert.equal(visual.object3D.artisanMasterworkMeta, entry.artisanMasterworkMeta);
    assert.equal(stats.boundsMinY, 0, `${entry.id} must rest on ground y === 0`);
    assert.ok(stats.boundsMaxY > 0);
    assert.equal(
      stats.floatingVoxels,
      0,
      `${entry.id} has ${stats.floatingVoxels} floating voxels (must be 0 via 6-BFS)`
    );
    assert.equal(stats.groundedVoxels, stats.solidVoxels);
    assert.ok(
      stats.distinctColors >= 8,
      `${entry.id} distinctColors ${stats.distinctColors} must be >= 8`
    );
    assert.ok(
      stats.exposedDistinctColors >= 8,
      `${entry.id} exposedDistinctColors ${stats.exposedDistinctColors} must be >= 8`
    );
    assert.equal(stats.drawCalls, 2, `${entry.id} must emit 2 draw calls (matte + gloss)`);
    assert.ok(
      stats.vertexCount >= 750 && stats.vertexCount <= 2600 && stats.vertexCount <= cap.maxVertices,
      `${entry.id} vertexCount ${stats.vertexCount} must be within [750, 2600]`
    );

    scope.dispose();
    assert.equal(visual.disposed, true);
    visual.dispose();
  }
});

test('pack registers all 32 IsekaiRelicAndGuildArtifactBase instances into WorldContentRegistry and supports idempotent load/dispose', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c8_artisan_crafts_music_and_alchemy');
  assert.equal(report.domain, 'relics_artifacts');
  assert.equal(report.registeredCount, 32);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 32);

  for (const entry of pack.entries) {
    const inst = registry.isekaiRelicsAndArtifacts.get(entry.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.id, entry.id);
    assert.equal(inst.name, entry.name);
    assert.ok([...inst.unidentifiedMask.maskedNameZh].length < 18);
    const unappraised = inst.inspectArtifactView(false);
    assert.equal(unappraised.isAppraised, false);
    const appraisal = inst.attemptTrueEyeAppraisal({ roll: 18 });
    assert.equal(appraisal.appraised, true);
    const equipCheck = inst.canEquipWithGuildPlate('A', true);
    assert.equal(equipCheck.allowed, true);
  }

  const directRegistry = new WorldContentRegistry();
  assert.equal(pack.registerInto(directRegistry), 32);
  assert.equal(directRegistry.isekaiRelicsAndArtifacts.size, 32);

  const scope = new ResourceScope('c8_artisan_pack_scope');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c8_artisan_crafts_music_and_alchemy');
  assert.equal(loaded.instances.length, 32);
  assert.equal(loaded.disposed, false);

  scope.dispose();
  assert.equal(loaded.disposed, true);
  loaded.dispose();
  pack.dispose();
});

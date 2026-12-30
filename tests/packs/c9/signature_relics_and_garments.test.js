/**
 * @file tests/packs/c9/signature_relics_and_garments.test.js
 * Verification suite for Wave 8 Track C Round C9 / Resculpt Wave R2-04a:
 * `pack_c9_signature_relics_and_garments` (domain: 'wardrobe').
 *
 * Verifies:
 *   1. `validateAssetPackDescriptor(pack)` and `validateAssetDiscoveryMeta` across all 32 entries
 *      (20 Route C v2 `garment` entries + 12 carved heirloom `relic` entries).
 *   2. Full-source `auditPackJsSource`, `scanSourceForCopyAndIp` (0 errors, 0 warnings),
 *      0 `\u00b7` middle-dots, 0 `Mithril`, 0 smooth tokens, and strict 4-level relative imports
 *      (including `VoxelCraftKernel.js`).
 *   3. Top-level `i18nKey` / `i18nLoreKey`, 2-6 pure Chinese char names, 25-60 char lore,
 *      and `discoveryMeta` authority boundaries (zero forbidden core fields).
 *   4. All 32 V2 micro-voxel meshes (`craftTier === 'v2_sculpted'`, `hasBakedAO === true`) rest at
 *      `boundsMinY === 0`, 6-BFS `floatingVoxels === 0`, `exposedDistinctColors >= 10`, LOD0 golden
 *      vertex band `650..2400v`, garment `0.018..0.028m` / relic `0.010..0.018m` voxel resolution,
 *      dual-channel dyeing on all 20 garments, and live `RouteCPackAdapter` integration.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  SIGNATURE_POLITY_IDS,
  SIGNATURE_GARMENT_ENTRIES,
  SIGNATURE_RELIC_ENTRIES,
  SIGNATURE_PACK_ENTRIES,
  SIG_SHARED_MATERIAL_KEYS,
  parseDyeHex,
} from '../../../src/content/packs/wardrobe/signature_relics_and_garments/index.js';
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
  'src/content/packs/wardrobe/signature_relics_and_garments'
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

const FORBIDDEN_IP_AND_MITHRIL_REGEX =
  /\bmithril\b|aincrad|githyanki|illithid|mind\s*flayer|beholder|sword\s*coast|faerun|bg3|log\s*horizon|overlord|rimuru|chocobo|moogle|dungeon\s*meshi|\bsao\b|\u827e恩葛朗特|\u5409斯洋基|\u593a心魔|眼魔|\u5251湾|费伦|\u535a德之门|\u8bb0录的地平线|利姆鲁|\u9646行鸟|莫古力|\u8ff7宫饭|刀剑神域/i;

const PURE_CHINESE_2_TO_6 = /^[\u4e00-\u9fff]{2,6}$/;

const EXPECTED_32_SIGNATURE_ASSETS = [
  // 20 Signature Route C v2 Garments
  { id: 'c9_sig_cape_goldthread_star', name: '金线星长氅', category: 'garment', slot: 'cloak_backpiece', tier: 4 },
  { id: 'c9_sig_cape_frostwolf_boneplume', name: '霜狼骨羽氅', category: 'garment', slot: 'cloak_backpiece', tier: 3 },
  { id: 'c9_sig_cape_captain_scarlet_broadcloth', name: '船长红呢氅', category: 'garment', slot: 'cloak_backpiece', tier: 3 },
  { id: 'c9_sig_cloak_silvermoon_feather', name: '银月白羽帔', category: 'garment', slot: 'cloak_backpiece', tier: 4 },
  { id: 'c9_sig_cloak_copperanvil_scales', name: '赤砧铜鳞披', category: 'garment', slot: 'cloak_backpiece', tier: 3 },
  { id: 'c9_sig_cloak_deepcrystal_explorer', name: '幽晶探险氅', category: 'garment', slot: 'cloak_backpiece', tier: 3 },

  { id: 'c9_sig_upper_dawncrest_regalia', name: '圣冠绣礼衣', category: 'garment', slot: 'upper_outfit', tier: 4 },
  { id: 'c9_sig_lower_forestweave_shimmer_skirt', name: '林织流光裙', category: 'garment', slot: 'lower_outfit', tier: 3 },
  { id: 'c9_sig_upper_syndicate_tailcoat', name: '商会燕尾服', category: 'garment', slot: 'upper_outfit', tier: 3 },
  { id: 'c9_sig_lower_wavecrest_pleated_skirt', name: '浪纹百褶裙', category: 'garment', slot: 'lower_outfit', tier: 3 },
  { id: 'c9_sig_upper_goldbuckle_forgemaster_robe', name: '金扣锻师袍', category: 'garment', slot: 'upper_outfit', tier: 3 },
  { id: 'c9_sig_upper_frontier_fur_huntcoat', name: '边塞毛猎装', category: 'garment', slot: 'upper_outfit', tier: 2 },

  { id: 'c9_sig_crown_whitebirch_silverleaf', name: '白桦银叶冠', category: 'garment', slot: 'headwear_hat', tier: 4 },
  { id: 'c9_sig_hat_dawncrest_gilded_shako', name: '圣冠金礼帽', category: 'garment', slot: 'headwear_hat', tier: 3 },
  { id: 'c9_sig_face_copperanvil_visor_crest', name: '铜砧护目冠', category: 'garment', slot: 'face_accessory', tier: 3 },
  { id: 'c9_sig_hat_frostgate_antler_cap', name: '霜关角皮冠', category: 'garment', slot: 'headwear_hat', tier: 3 },
  { id: 'c9_sig_scarf_starlight_longwrap', name: '星辉长围巾', category: 'garment', slot: 'upper_outfit', tier: 3 },
  { id: 'c9_sig_shawl_moondew_velvet', name: '月露绒披肩', category: 'garment', slot: 'upper_outfit', tier: 2 },
  { id: 'c9_sig_waist_compass_utility_sash', name: '罗盘腰挂带', category: 'garment', slot: 'waist_ornament', tier: 2 },
  { id: 'c9_sig_waist_medal_honor_sash', name: '勋章礼绶带', category: 'garment', slot: 'waist_ornament', tier: 4 },

  // 12 Signature Carved Heirloom Relics
  { id: 'c9_sig_relic_veinsilver_signet_band', name: '青纹印章戒', category: 'relic', tier: 3 },
  { id: 'c9_sig_relic_amber_beetle_band', name: '琥珀虫指环', category: 'relic', tier: 3 },
  { id: 'c9_sig_relic_twin_conch_gold_band', name: '双海螺金戒', category: 'relic', tier: 2 },

  { id: 'c9_sig_relic_tidal_silver_watch', name: '潮汐银怀表', category: 'relic', tier: 3 },
  { id: 'c9_sig_relic_openwork_astral_watch', name: '镂空星铜表', category: 'relic', tier: 4 },
  { id: 'c9_sig_relic_chime_repeater_watch', name: '八音报时表', category: 'relic', tier: 3 },

  { id: 'c9_sig_relic_pioneer_iron_badge', name: '先驱铁徽章', category: 'relic', tier: 2 },
  { id: 'c9_sig_relic_freeport_trade_emblem', name: '通商金徽记', category: 'relic', tier: 4 },
  { id: 'c9_sig_relic_colossus_bone_medal', name: '讨伐巨骨章', category: 'relic', tier: 3 },

  { id: 'c9_sig_relic_silvermirror_moonstone', name: '银镜月石坠', category: 'relic', tier: 3 },
  { id: 'c9_sig_relic_copperanvil_warmjade', name: '赤砧暖玉符', category: 'relic', tier: 2 },
  { id: 'c9_sig_relic_frostgate_boneflute_charm', name: '霜关骨笛坠', category: 'relic', tier: 3 },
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

test('1. pack_c9_signature_relics_and_garments passes validateAssetPackDescriptor and 32-entry (20 garment + 12 relic) V2 contract', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c9_signature_relics_and_garments');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'wardrobe');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(SIGNATURE_POLITY_IDS.length, 9);
  assert.deepEqual(pack.polityIds, SIGNATURE_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(SIGNATURE_GARMENT_ENTRIES.length, 20);
  assert.equal(SIGNATURE_RELIC_ENTRIES.length, 12);
  assert.equal(pack.entries.length, 32);
  assert.equal(SIGNATURE_PACK_ENTRIES.length, 32);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    SIGNATURE_PACK_ENTRIES.map((e) => e.id)
  );

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenIcons = new Set();
  const seenNames = new Set();

  for (let i = 0; i < EXPECTED_32_SIGNATURE_ASSETS.length; i += 1) {
    const exp = EXPECTED_32_SIGNATURE_ASSETS[i];
    const entry = pack.entries[i];

    assert.equal(entry.id, exp.id);
    assert.equal(entry.name, exp.name);
    assert.equal(entry.category, exp.category);
    assert.equal(entry.domain, 'wardrobe');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.ok(entry.id.startsWith('c9_sig_'));
    assert.ok(!seenIds.has(entry.id));
    seenIds.add(entry.id);

    assert.ok(!seenNames.has(entry.name));
    seenNames.add(entry.name);

    assert.equal(entry.i18nKey, `pack.c9.wardrobe.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c9.wardrobe.${entry.id}.lore`);

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c9_sig_'));
    assert.ok(!seenIcons.has(entry.iconRecipe.recipeId));
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y > 0.14);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.craftTier, 'v3_mastercraft');
    if (entry.category === 'garment') {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.005 && entry.budget.voxelSizeMeters <= 0.0125,
        `${entry.id} V3 garment voxelSizeMeters=${entry.budget.voxelSizeMeters} must be in 0.005..0.0125m`
      );
      if (entry.budgetVariant) {
        assert.ok(
          entry.budgetVariant.budget.voxelSizeMeters >= 0.018 &&
            entry.budgetVariant.budget.voxelSizeMeters <= 0.028,
          `${entry.id} V2 budgetVariant garment voxelSizeMeters=${entry.budgetVariant.budget.voxelSizeMeters} must be in 0.018..0.028m`
        );
      }
    } else {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.005 && entry.budget.voxelSizeMeters <= 0.01,
        `${entry.id} V3 relic voxelSizeMeters=${entry.budget.voxelSizeMeters} must be in 0.005..0.01m`
      );
      if (entry.budgetVariant) {
        assert.ok(
          entry.budgetVariant.budget.voxelSizeMeters >= 0.01 &&
            entry.budgetVariant.budget.voxelSizeMeters <= 0.018,
          `${entry.id} V2 budgetVariant relic voxelSizeMeters=${entry.budgetVariant.budget.voxelSizeMeters} must be in 0.010..0.018m`
        );
      }
    }
    assert.equal(entry.budget.usesSmoothPrimitives, false);
  }
});

test('2. all 18 JS files pass full-content auditPackJsSource, check-copy-and-ip (0 errors / 0 warnings), 0 middle-dot, and strict relative import isolation', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 18);

  const allowedExternalTargets = new Set([
    path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js'),
    path.join(REPO_ROOT, 'src/contracts/validators.js'),
    path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js'),
    path.join(REPO_ROOT, 'src/core/VoxelV3SurfaceCraft.js'),
    path.join(REPO_ROOT, 'src/content/packs/phase2Wire.js'),
  ]);
  const allowedSiblingDirs = new Set([
    path.join(REPO_ROOT, 'src/content/packs/wardrobe/wave11c_v2'),
    path.join(REPO_ROOT, 'src/content/packs/wardrobe/wave15a_v2'),
    path.join(REPO_ROOT, 'src/content/packs/wardrobe/wave15b_v2'),
    path.join(REPO_ROOT, 'src/content/packs/wardrobe/wave15c_v2'),
    path.join(REPO_ROOT, 'src/content/packs/wardrobe/wave17b_v2'),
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
        (spec.endsWith('.js') || spec === './descriptorMetrics.json');
      const isAllowedSiblingWave =
        allowedSiblingDirs.has(path.dirname(resolvedAbs)) && resolvedAbs.endsWith('.js');
      assert.ok(
        allowedExternalTargets.has(resolvedAbs) || isSameDir || isAllowedSiblingWave,
        `Forbidden import "${spec}" in ${repoRelPath}`
      );
    }
  }
});

test('3. all 32 entries carry valid C9 discoveryMeta, 2-6 pure Chinese names, 25-60 char craft lore, 0 \u004dithril/IP, and 0 smooth tokens', () => {
  const fashionSlotSet = new Set(FASHION_SLOTS);
  const bodyRegionSet = new Set(BODY_REGIONS);

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const exp = EXPECTED_32_SIGNATURE_ASSETS[i];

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
      FORBIDDEN_IP_AND_MITHRIL_REGEX.test(textBag),
      false,
      `${entry.id} triggered forbidden IP or \u004dithril check`
    );

    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object', `${entry.id} missing discoveryMeta`);
    const dmRes = validateAssetDiscoveryMeta(dm, `${entry.id}.discoveryMeta`);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors, null, 2));
    assert.equal(dm.schemaVersion, 1);
    assert.equal(dm.rarityTier, exp.tier);
    assert.ok([2, 3, 4].includes(dm.rarityTier));
    assert.equal(dm.provenanceEligible, true);
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
    assert.ok(dm.familyId.startsWith('fam_c9_sig_'));
    assert.equal(dm.variantId, `var_${entry.id}`);
    assert.equal(dm.appearanceSignature, `appsig_${entry.id}_v1`);
    assert.ok(Array.isArray(dm.biomeTags) && dm.biomeTags.length >= 1);
    assert.ok(Array.isArray(dm.cultureTags) && dm.cultureTags.length >= 2);

    for (const forbiddenKey of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(forbiddenKey in dm, false, `${entry.id} discoveryMeta contains forbidden field ${forbiddenKey}`);
    }

    if (entry.category === 'garment') {
      assert.equal(dm.rewardCategory, 'signature_appearance');
      assert.equal(dm.hybridProfileId, 'route_c_v2_cloth');

      const gm = entry.garmentMeta;
      assert.equal(gm.slot, exp.slot);
      assert.ok(fashionSlotSet.has(gm.slot));
      assert.ok(gm.bodyMask.every((r) => bodyRegionSet.has(r)));

      const hints = entry.hybridRenderHints;
      assert.equal(hints.mode, 'route_c_v2');
      assert.equal(hints.routeVersion, 'route_c_v2');
      assert.ok(typeof hints.partArchetype === 'string' && hints.partArchetype.length > 0);
      assert.ok(typeof hints.anchorBone === 'string' && hints.anchorBone.length > 0);
      assert.ok(typeof hints.clothZone === 'string' && hints.clothZone.length > 0);
      assert.deepEqual(hints.dyeChannels, {
        primary: true,
        secondary: true,
        hardwareFixed: true,
      });
      if (gm.slot === 'cloak_backpiece' || entry.hasDynamicCloth === true) {
        assert.ok(Array.isArray(hints.softClothZones) && hints.softClothZones.length >= 1);
      } else {
        assert.equal(entry.hasDynamicCloth, false, `${entry.id} rigid/skinned V3 garment must declare hasDynamicCloth: false`);
      }
    } else {
      assert.equal(dm.rewardCategory, 'armor_relic');
      assert.equal(dm.hybridProfileId, 'micro_voxel_heirloom_relic_v1');
      assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 1);
    }

    const serializedTokens = JSON.stringify({
      id: entry.id,
      nameEn: entry.nameEn,
      tags: entry.tags,
      discoveryMeta: entry.discoveryMeta,
      hybridRenderHints: entry.hybridRenderHints || null,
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

test('4. all 32 items build V3 Mastercraft meshes resting at y=0 with Baked AO and >= 10 colors, while budgetVariant retains V2 650..2400v, 6-BFS 0 floating voxels, dual-channel dyeing, and RouteCPackAdapter compatibility', async () => {
  assert.equal(parseDyeHex('#2277cc', 0), 0x2277cc);
  const adapter = createRouteCPackAdapter();

  for (const entry of pack.entries) {
    // Live V3 Mastercraft build check
    const v3Scope = new ResourceScope(`scope_v3_${entry.id}`);
    const v3Visual = entry.buildVisual({ scope: v3Scope });
    const v3Stats = v3Visual.stats || {};
    const v3ObjStats = v3Visual.object3D?.stats || {};
    const v3HasBakedAO = v3Stats.hasBakedAO ?? v3ObjStats.hasBakedAO;
    const v3Colors = v3Stats.distinctColorCount ?? v3ObjStats.distinctColorCount ?? 0;
    const v3DrawCalls = v3Stats.drawCalls ?? v3ObjStats.drawCalls ?? 0;
    const v3Verts = v3Stats.vertexCount ?? v3ObjStats.vertexCount ?? 0;
    const v3MinY = v3Visual.bounds?.min?.y ?? v3Visual.object3D?.bounds?.min?.y;

    assert.equal(v3HasBakedAO, true, `${entry.id} V3 must have Baked AO`);
    assert.equal(v3MinY, 0, `${entry.id} V3 must rest at y === 0`);
    assert.ok(v3Verts > 0, `${entry.id} V3 vertexCount must be > 0`);
    assert.ok(v3DrawCalls >= 2, `${entry.id} V3 must emit >= 2 draw calls`);
    assert.ok(v3Colors >= 10, `${entry.id} V3 distinctColorCount (${v3Colors}) must be >= 10`);
    v3Scope.dispose();
    v3Visual.dispose?.();

    // Preserved V2 budgetVariant contract check
    const v2Entry = entry.budgetVariant;
    assert.ok(v2Entry, `${entry.id} must preserve V2 budgetVariant`);
    const cap = ASSET_BUDGETS[v2Entry.category];
    assert.ok(v2Entry.budget.declaredPrimitives <= cap.maxPrimitives);
    assert.ok(v2Entry.budget.declaredVertices <= cap.maxVertices);

    const scope = new ResourceScope(`scope_${v2Entry.id}`);
    const visual = v2Entry.buildVisual({ scope });
    const stats = visual.object3D.voxelStats;

    assert.equal(visual.assetId, v2Entry.id);
    assert.equal(visual.craftTier, 'v2_sculpted');
    assert.equal(visual.stats.hasBakedAO, true);
    assert.equal(stats.boundsMinY, 0, `${v2Entry.id} must rest at y === 0`);
    assert.ok(stats.boundsMaxY > 0);
    assert.equal(
      stats.floatingVoxels,
      0,
      `${v2Entry.id} has ${stats.floatingVoxels} floating voxels (must be 0 via 6-BFS)`
    );
    assert.equal(stats.groundedVoxels, stats.solidVoxels);
    assert.ok(
      stats.exposedDistinctColors >= 10,
      `${v2Entry.id} exposedDistinctColors (${stats.exposedDistinctColors}) must be >= 10`
    );
    assert.equal(stats.drawCalls, 2, `${v2Entry.id} must emit 2 draw calls`);
    assert.equal(stats.vertexCount, v2Entry.budget.declaredVertices);
    assert.ok(
      stats.vertexCount >= 650 && stats.vertexCount <= 2400 && stats.vertexCount <= cap.maxVertices,
      `${v2Entry.id} vertexCount ${stats.vertexCount} must fall in golden LOD0 band 650..2400v`
    );

    if (v2Entry.category === 'garment') {
      const primRecolored = v2Entry.buildVisual({ primaryDyeHex: '#15b8e6' });
      const secRecolored = v2Entry.buildVisual({ secondaryDyeHex: '#f05822' });

      const subDef = visual.object3D.mesh.subMeshes.find(
        (s) => s.channelRole === 'dyeable_or_matte_body'
      );
      const subPrim = primRecolored.object3D.mesh.subMeshes.find(
        (s) => s.channelRole === 'dyeable_or_matte_body'
      );
      const subSec = secRecolored.object3D.mesh.subMeshes.find(
        (s) => s.channelRole === 'dyeable_or_matte_body'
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
        `${v2Entry.id} primaryDyeHex must recolor dyeable garment body`
      );
      assert.equal(
        floatArraysDiffer(subDef.colors, subSec.colors),
        true,
        `${v2Entry.id} secondaryDyeHex must recolor dyeable garment trim`
      );
      assert.equal(
        floatArraysDiffer(fixDef.colors, fixPrim.colors),
        false,
        `${v2Entry.id} fixed_trim hardware colors must remain invariant`
      );
      assert.equal(
        floatArraysDiffer(fixDef.colors, fixSec.colors),
        false,
        `${v2Entry.id} fixed_trim hardware colors must remain invariant`
      );

      primRecolored.dispose();
      secRecolored.dispose();

      const clothBundle = await adapter.buildSoftClothFromC7Part(v2Entry);
      assert.equal(clothBundle.entryId, v2Entry.id);
      assert.equal(clothBundle.routeVersion, 'route_c_v2');
      assert.ok(clothBundle.attachments.length >= 1);
      clothBundle.update(0.016, { windX: 0.4, windZ: -0.2 });
      clothBundle.setColors(0x336699, 0xeebb44);
      clothBundle.dispose();
      assert.equal(clothBundle.disposed, true);
    }

    scope.dispose();
    assert.equal(visual.disposed, true);
    visual.dispose();
  }

  adapter.dispose();
});

test('5. pack registers all 32 IsekaiRelicAndGuildArtifactBase instances into WorldContentRegistry and supports idempotent load/dispose', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c9_signature_relics_and_garments');
  assert.equal(report.domain, 'wardrobe');
  assert.equal(report.registeredCount, 32);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 32);

  for (const entry of pack.entries) {
    const inst = registry.isekaiRelicsAndArtifacts.get(entry.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.id, entry.id);
    assert.equal(inst.name, entry.name);
    const appraisal = inst.attemptTrueEyeAppraisal({ roll: 19 });
    assert.equal(appraisal.appraised, true);
    assert.equal(inst.canEquipWithGuildPlate('S', true).allowed, true);
  }

  const scope = new ResourceScope('c9_signature_pack_scope');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c9_signature_relics_and_garments');
  assert.equal(loaded.instances.length, 32);
  assert.equal(loaded.disposed, false);

  scope.dispose();
  assert.equal(loaded.disposed, true);
  loaded.dispose();
  pack.dispose();
});

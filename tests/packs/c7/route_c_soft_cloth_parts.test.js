/**
 * @file tests/packs/c7/route_c_soft_cloth_parts.test.js
 * Verification suite for Wave 7 Round C7 Agent 2 (`pack_c7_route_c_soft_cloth_parts`):
 * 32 Detachable Route C v2 Soft-Cloth Attachments (8 Capes/Cloaks + 8 Pleated/Split Hems
 * + 8 Scarves/Sashes + 8 Long Hair/Ponytail/Twin-Braid Clusters).
 *
 * Run with:
 *   node --test tests/packs/c7/route_c_soft_cloth_parts.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  SOFT_CLOTH_POLITY_IDS,
  SOFT_CLOTH_ENTRIES,
  SOFT_CLOTH_SHARED_MATERIAL_KEYS,
  ROUTE_C_V2_PART_ARCHETYPES,
  ROUTE_C_V2_ANCHOR_BONES,
  parseDyeHex,
} from '../../../src/content/packs/wardrobe/route_c_soft_cloth_parts/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  FASHION_SLOTS,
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
  'src/content/packs/wardrobe/route_c_soft_cloth_parts'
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

const CANONICAL_BONES = new Set([
  'root',
  'pelvis',
  'spine',
  'chest',
  'neck',
  'head',
  'shoulder.L',
  'shoulder.R',
  'upperArm.L',
  'upperArm.R',
  'forearm.L',
  'forearm.R',
  'hand.L',
  'hand.R',
  'thigh.L',
  'thigh.R',
  'shin.L',
  'shin.R',
  'foot.L',
  'foot.R',
]);

const ALLOWED_PART_ARCHETYPES = new Set(ROUTE_C_V2_PART_ARCHETYPES);
const ALLOWED_ANCHOR_BONES = new Set(ROUTE_C_V2_ANCHOR_BONES);

const FORBIDDEN_EXTERNAL_IP_AND_MITHRIL_REGEX =
  /\bmithril\b|aincrad|githyanki|illithid|mind\s*flayer|beholder|sword\s*coast|faerun|bg3|log\s*horizon|overlord|rimuru|chocobo|moogle|dungeon\s*meshi|\bsao\b|\u827e恩葛朗特|\u5409斯洋基|\u593a心魔|眼魔|\u5251湾|费伦|\u535a德之门|\u8bb0录的地平线|利姆鲁|\u9646行鸟|莫古力|\u8ff7宫饭|刀剑神域/i;

const CHINESE_CHAR_ONLY_REGEX = /^[\u4e00-\u9fff]{2,6}$/;

const EXPECTED_SOFT_CLOTH_ASSETS = [
  // Group 1: 8 Long Capes & Traveler Cloaks
  { id: 'c7_cloth_cape_crimson_velvet', name: '绯绒长披风', slot: 'cloak_backpiece', archetype: 'long_cape', anchor: 'clavicle_bridge' },
  { id: 'c7_cloth_cloak_ash_linen', name: '灰麻旅斗篷', slot: 'cloak_backpiece', archetype: 'traveler_cloak', anchor: 'clavicle_bridge' },
  { id: 'c7_cloth_cape_twin_clasp_cavalry', name: '双扣骑兵氅', slot: 'cloak_backpiece', archetype: 'long_cape', anchor: 'clavicle_bridge' },
  { id: 'c7_cloth_cloak_rainproof_oilskin', name: '防雨油布披', slot: 'cloak_backpiece', archetype: 'traveler_cloak', anchor: 'spine_upper' },
  { id: 'c7_cloth_cape_furtrim_snowfield', name: '毛边雪原氅', slot: 'cloak_backpiece', archetype: 'long_cape', anchor: 'clavicle_bridge' },
  { id: 'c7_cloth_cloak_shadowweave_night', name: '暗纹夜行披', slot: 'cloak_backpiece', archetype: 'traveler_cloak', anchor: 'spine_upper' },
  { id: 'c7_cloth_cape_goldtassel_ceremonial', name: '金穗礼仪氅', slot: 'cloak_backpiece', archetype: 'long_cape', anchor: 'clavicle_bridge' },
  { id: 'c7_cloth_cloak_homespun_hunter', name: '粗纺猎人披', slot: 'cloak_backpiece', archetype: 'traveler_cloak', anchor: 'spine_upper' },

  // Group 2: 8 Pleated & Split Skirt Hems / Robe Tails
  { id: 'c7_cloth_hem_pleated_battle_skirt', name: '百褶战裙摆', slot: 'lower_outfit', archetype: 'pleated_skirt_hem', anchor: 'pelvis_back' },
  { id: 'c7_cloth_tail_twin_slit_robe', name: '双开衩袍摆', slot: 'lower_outfit', archetype: 'split_robe_tail', anchor: 'pelvis_back' },
  { id: 'c7_cloth_hem_bias_leather_tasset', name: '斜裁皮裙片', slot: 'lower_outfit', archetype: 'pleated_skirt_hem', anchor: 'pelvis_back' },
  { id: 'c7_cloth_hem_heavy_armor_underskirt', name: '重甲衬裙摆', slot: 'lower_outfit', archetype: 'pleated_skirt_hem', anchor: 'pelvis_back' },
  { id: 'c7_cloth_hem_traveler_short_kirtle', name: '旅人短裙裾', slot: 'lower_outfit', archetype: 'pleated_skirt_hem', anchor: 'pelvis_back' },
  { id: 'c7_cloth_tail_brocade_formal_train', name: '织锦长礼裾', slot: 'lower_outfit', archetype: 'split_robe_tail', anchor: 'pelvis_back' },
  { id: 'c7_cloth_hem_wrapped_linen_sarong', name: '围裹亚麻裙', slot: 'lower_outfit', archetype: 'split_robe_tail', anchor: 'pelvis_back' },
  { id: 'c7_cloth_tail_huntcoat_split_hem', name: '猎装分叉摆', slot: 'lower_outfit', archetype: 'split_robe_tail', anchor: 'pelvis_back' },

  // Group 3: 8 Scarves, Shawls & Waist Sashes
  { id: 'c7_cloth_scarf_long_wool', name: '羊毛长围巾', slot: 'upper_outfit', archetype: 'scarf_sash', anchor: 'neck_base' },
  { id: 'c7_cloth_sash_twin_waist_ribbons', name: '双垂腰绶带', slot: 'waist_ornament', archetype: 'scarf_sash', anchor: 'pelvis_back' },
  { id: 'c7_cloth_scarf_hemp_sandwrap', name: '麻布防沙巾', slot: 'upper_outfit', archetype: 'scarf_sash', anchor: 'neck_base' },
  { id: 'c7_cloth_sash_knight_shoulder_baldric', name: '骑士肩绶带', slot: 'upper_outfit', archetype: 'scarf_sash', anchor: 'clavicle_bridge' },
  { id: 'c7_cloth_scarf_plaid_neckwarmer', name: '格纹暖颈巾', slot: 'upper_outfit', archetype: 'scarf_sash', anchor: 'neck_base' },
  { id: 'c7_cloth_sash_belted_long_streamers', name: '束腰长飘带', slot: 'waist_ornament', archetype: 'scarf_sash', anchor: 'pelvis_back' },
  { id: 'c7_cloth_sash_apothecary_sleeve_ties', name: '药师绑袖带', slot: 'upper_outfit', archetype: 'scarf_sash', anchor: 'spine_upper' },
  { id: 'c7_cloth_sash_draped_blessing_stole', name: '披挂祈福带', slot: 'waist_ornament', archetype: 'scarf_sash', anchor: 'pelvis_back' },

  // Group 4: 8 Long Hair, Ponytails & Twin Braids
  { id: 'c7_cloth_hair_high_long_ponytail', name: '高束长马尾', slot: 'headwear_hat', archetype: 'hair_cluster', anchor: 'head_crown' },
  { id: 'c7_cloth_hair_shoulder_twin_braids', name: '垂肩双麻花', slot: 'headwear_hat', archetype: 'hair_cluster', anchor: 'head_occipital' },
  { id: 'c7_cloth_hair_straight_back_long', name: '披背直长发', slot: 'headwear_hat', archetype: 'hair_cluster', anchor: 'head_occipital' },
  { id: 'c7_cloth_hair_wavy_flowing_locks', name: '微卷长披发', slot: 'headwear_hat', archetype: 'hair_cluster', anchor: 'head_occipital' },
  { id: 'c7_cloth_hair_braided_silk_plait', name: '编发垂丝辫', slot: 'headwear_hat', archetype: 'hair_cluster', anchor: 'head_occipital' },
  { id: 'c7_cloth_hair_high_swordsman_topknot', name: '高挽剑客髻', slot: 'headwear_hat', archetype: 'hair_cluster', anchor: 'head_crown' },
  { id: 'c7_cloth_hair_twin_loop_ear_plaits', name: '双环垂耳辫', slot: 'headwear_hat', archetype: 'hair_cluster', anchor: 'head_occipital' },
  { id: 'c7_cloth_hair_choppy_bangs_long', name: '碎刘海长发', slot: 'headwear_hat', archetype: 'hair_cluster', anchor: 'head_crown' },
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

test('pack_c7_route_c_soft_cloth_parts passes validateAssetPackDescriptor, 32-entry schema contract, and stable i18nKey / i18nLoreKey rules', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c7_route_c_soft_cloth_parts');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'wardrobe');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(SOFT_CLOTH_POLITY_IDS.length, 9);
  assert.deepEqual(pack.polityIds, SOFT_CLOTH_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(pack.entries.length, 32);
  assert.equal(pack.entries, SOFT_CLOTH_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenRecipeIds = new Set();
  const seenNames = new Set();
  const seenI18nKeys = new Set();

  for (let i = 0; i < EXPECTED_SOFT_CLOTH_ASSETS.length; i += 1) {
    const expected = EXPECTED_SOFT_CLOTH_ASSETS[i];
    const entry = pack.entries[i];

    assert.equal(entry.id, expected.id);
    assert.equal(entry.name, expected.name);
    assert.ok(entry.id.startsWith('c7_cloth_'), `Entry id must start with c7_cloth_: ${entry.id}`);
    assert.ok(!seenIds.has(entry.id), `Duplicate entry id: ${entry.id}`);
    seenIds.add(entry.id);

    assert.ok(!seenNames.has(entry.name), `Duplicate Chinese name: ${entry.name}`);
    seenNames.add(entry.name);

    assert.equal(entry.i18nKey, `pack.c7.wardrobe.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c7.wardrobe.${entry.id}.lore`);
    assert.ok(!seenI18nKeys.has(entry.i18nKey));
    seenI18nKeys.add(entry.i18nKey);

    assert.equal(entry.domain, 'wardrobe');
    assert.equal(entry.category, 'garment');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y > 0);

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c7_cloth_'));
    assert.ok(!seenRecipeIds.has(entry.iconRecipe.recipeId));
    seenRecipeIds.add(entry.iconRecipe.recipeId);
    assert.deepEqual(entry.iconRecipe.tintChannels, ['primary', 'secondary', 'fixed']);
  }
});

test('all 4 JS files in route_c_soft_cloth_parts pass full-content auditPackJsSource and check-copy-and-ip with 0 errors and 0 warnings', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  for (const absPath of jsFiles) {
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');
    const packRelPath = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const content = fs.readFileSync(absPath, 'utf8');

    const packErrors = auditPackJsSource(content, packRelPath, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      packErrors,
      [],
      `auditPackJsSource failed for ${repoRelPath}: ${JSON.stringify(packErrors)}`
    );

    const copyIssues = scanSourceForCopyAndIp(content, repoRelPath);
    assert.deepEqual(
      copyIssues,
      [],
      `check-copy-and-ip reported issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`
    );
  }
});

test('all 32 entries obey Round C7 naming, lore length, Veinsilver/IP cleanliness, and text hygiene rules', () => {
  for (const entry of pack.entries) {
    const nameChars = [...entry.name];
    assert.ok(
      nameChars.length >= 2 && nameChars.length <= 6,
      `${entry.id} name "${entry.name}" length ${nameChars.length} must be 2..6`
    );
    assert.ok(
      CHINESE_CHAR_ONLY_REGEX.test(entry.name),
      `${entry.id} name "${entry.name}" must contain only 2..6 pure Chinese characters`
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
      `${entry.id} triggered external IP or \u004dithril check: ${textBag}`
    );

    const hygiene = validateTextHygiene(entry, entry.id);
    assert.equal(hygiene.ok, true, `${entry.id} hygiene errors: ${JSON.stringify(hygiene.errors)}`);
  }
});

test('all 32 entries provide complete Route C v2 soft-cloth physics hybridRenderHints within physical parameter ranges and zero smooth words', () => {
  const fashionSlotSet = new Set(FASHION_SLOTS);
  const bodyRegionSet = new Set(BODY_REGIONS);

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const expected = EXPECTED_SOFT_CLOTH_ASSETS[i];
    const gm = entry.garmentMeta;
    const hints = entry.hybridRenderHints;

    // Garment metadata validation
    assert.equal(gm.slot, expected.slot);
    assert.ok(fashionSlotSet.has(gm.slot));
    assert.ok(gm.shellLayer >= 1 && gm.shellLayer <= 4);
    assert.ok(gm.shellOffsetMeters > 0 && gm.shellOffsetMeters <= 0.12);
    assert.ok(gm.bodyMask.length >= 1);
    for (const region of gm.bodyMask) {
      assert.ok(bodyRegionSet.has(region));
      assert.equal(gm.clearanceByRegion[region], gm.shellOffsetMeters);
    }
    for (const region of gm.preserveMask) {
      assert.ok(bodyRegionSet.has(region));
    }
    for (const bone of gm.requiredBones) {
      assert.ok(CANONICAL_BONES.has(bone), `Invalid bone ${bone} on ${entry.id}`);
    }
    assert.deepEqual(gm.dyeChannels, {
      primary: true,
      secondary: true,
      hardwareFixed: true,
    });
    assert.equal(gm.dyeMaskChannels.fixedTrimChannel, SOFT_CLOTH_SHARED_MATERIAL_KEYS[1]);

    // Route C v2 soft-cloth physics contract
    assert.ok(hints && typeof hints === 'object');
    assert.equal(hints.routeVersion, 'route_c_v2');
    assert.equal(hints.partArchetype, expected.archetype);
    assert.ok(ALLOWED_PART_ARCHETYPES.has(hints.partArchetype));
    assert.equal(hints.detachablePart, true);
    assert.equal(hints.colliderProxyType, 'obb_chain');
    assert.equal(hints.anchorBone, expected.anchor);
    assert.ok(ALLOWED_ANCHOR_BONES.has(hints.anchorBone));

    assert.ok(
      hints.stiffness >= 0.18 && hints.stiffness <= 0.72,
      `${entry.id} stiffness ${hints.stiffness} out of [0.18, 0.72]`
    );
    assert.ok(
      hints.damping >= 0.12 && hints.damping <= 0.55,
      `${entry.id} damping ${hints.damping} out of [0.12, 0.55]`
    );
    assert.ok(
      hints.windScale >= 0.35 && hints.windScale <= 1.25,
      `${entry.id} windScale ${hints.windScale} out of [0.35, 1.25]`
    );
    assert.ok(
      hints.collisionRadius >= 0.06 && hints.collisionRadius <= 0.24,
      `${entry.id} collisionRadius ${hints.collisionRadius} out of [0.06, 0.24]`
    );
    assert.ok(
      hints.maxSwingDeg >= 18 && hints.maxSwingDeg <= 62,
      `${entry.id} maxSwingDeg ${hints.maxSwingDeg} out of [18, 62]`
    );

    assert.ok(hints.dualDyeMask && typeof hints.dualDyeMask === 'object');
    assert.equal(hints.dualDyeMask.primaryChannel, true);
    assert.equal(hints.dualDyeMask.secondaryChannel, true);
    assert.equal(hints.dualDyeMask.fixedHardwareTrim, true);
    assert.ok(
      typeof hints.dualDyeMask.primaryZoneLabel === 'string' &&
        [...hints.dualDyeMask.primaryZoneLabel].length >= 2 &&
        [...hints.dualDyeMask.primaryZoneLabel].length <= 14
    );
    assert.ok(
      typeof hints.dualDyeMask.secondaryZoneLabel === 'string' &&
        [...hints.dualDyeMask.secondaryZoneLabel].length >= 2 &&
        [...hints.dualDyeMask.secondaryZoneLabel].length <= 14
    );

    assert.ok(Array.isArray(hints.softClothZones) && hints.softClothZones.length >= 1);
    for (const zone of hints.softClothZones) {
      assert.ok(typeof zone.zoneId === 'string' && zone.zoneId.length > 0);
      assert.ok(ALLOWED_ANCHOR_BONES.has(zone.anchorBoneId));
      assert.equal(zone.colliderProxyType, 'obb_chain');
      assert.ok(Array.isArray(zone.swingWeightRange) && zone.swingWeightRange.length === 2);
      assert.ok(zone.swingWeightRange[0] >= 0 && zone.swingWeightRange[0] < zone.swingWeightRange[1]);
      assert.ok(zone.swingWeightRange[1] <= 1);
      assert.ok(zone.stiffness >= 0.18 && zone.stiffness <= 0.72);
      assert.ok(zone.damping >= 0.12 && zone.damping <= 0.55);
      assert.ok(zone.windResponse >= 0.35 && zone.windResponse <= 1.25);
      assert.ok(zone.collisionRadiusM >= 0.06 && zone.collisionRadiusM <= 0.24);
    }

    assert.ok(Array.isArray(hints.expressionBlendTags) && hints.expressionBlendTags.length >= 1);

    // Zero smooth primitive words anywhere in hybridRenderHints
    const smoothCheck = validateNoSmoothPrimitives(hints);
    assert.equal(smoothCheck.ok, true, `${entry.id} smooth check failed: ${JSON.stringify(smoothCheck.errors)}`);
    const serializedTokens = JSON.stringify(hints)
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
    const tokenSet = new Set(serializedTokens);
    for (const forbidden of FORBIDDEN_SMOOTH_WORDS) {
      assert.equal(
        tokenSet.has(forbidden),
        false,
        `${entry.id} hybridRenderHints contains forbidden smooth token "${forbidden}"`
      );
    }
  }
});

test('all 32 soft-cloth parts build grounded greedy micro-voxel meshes within garment budget, support dual-channel dye recoloring, and dispose cleanly', () => {
  const garmentCap = ASSET_BUDGETS.garment;
  assert.equal(parseDyeHex('#3399ee', 0), 0x3399ee);
  assert.equal(parseDyeHex('0x55bb66', 0), 0x55bb66);

  for (const entry of pack.entries) {
    assert.ok(entry.budget.declaredPrimitives <= garmentCap.maxPrimitives);
    assert.ok(entry.budget.declaredVertices <= garmentCap.maxVertices);
    assert.ok(entry.budget.declaredDrawCalls <= garmentCap.maxDrawCalls);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);

    const scope = new ResourceScope(`scope_${entry.id}`);
    const defaultVisual = entry.buildVisual({ scope });
    const primaryRecolored = entry.buildVisual({ primaryDyeHex: '#18b8e8' });
    const secondaryRecolored = entry.buildVisual({ secondaryDyeHex: '#f05a24' });

    const obj = defaultVisual.object3D;
    assert.equal(defaultVisual.assetId, entry.id);
    assert.equal(obj.isGroup, true);
    assert.equal(obj.hybridRenderHints, entry.hybridRenderHints);
    assert.equal(obj.voxelStats.boundsMinY, 0, `${entry.id} must be grounded at y === 0`);
    assert.ok(obj.voxelStats.boundsMaxY > 0);
    assert.equal(obj.voxelStats.drawCalls, 2, `${entry.id} must emit 2 draw calls (dyeable + fixed_trim)`);
    assert.ok(
      obj.voxelStats.vertexCount > 0 && obj.voxelStats.vertexCount <= garmentCap.maxVertices,
      `${entry.id} vertexCount ${obj.voxelStats.vertexCount} exceeds ${garmentCap.maxVertices}`
    );

    assert.ok(obj.dyeState.primaryVoxelCount > 0, `${entry.id} missing primary dye voxels`);
    assert.ok(obj.dyeState.secondaryVoxelCount > 0, `${entry.id} missing secondary dye voxels`);
    assert.ok(obj.dyeState.fixedHardwareVoxelCount > 0, `${entry.id} missing fixed hardware voxels`);

    const subDefault = obj.mesh.subMeshes.find((s) => s.channelRole === 'dyeable_primary_secondary');
    const subPrimary = primaryRecolored.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'dyeable_primary_secondary'
    );
    const subSecondary = secondaryRecolored.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'dyeable_primary_secondary'
    );
    const fixedDefault = obj.mesh.subMeshes.find((s) => s.channelRole === 'fixed_trim');
    const fixedPrimary = primaryRecolored.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'fixed_trim'
    );
    const fixedSecondary = secondaryRecolored.object3D.mesh.subMeshes.find(
      (s) => s.channelRole === 'fixed_trim'
    );

    assert.ok(subDefault && fixedDefault, `${entry.id} must expose both dyeable and fixed_trim subMeshes`);
    assert.equal(
      floatArraysDiffer(subDefault.colors, subPrimary.colors),
      true,
      `${entry.id} primaryDyeHex override must change dyeable vertex colors`
    );
    assert.equal(
      floatArraysDiffer(subDefault.colors, subSecondary.colors),
      true,
      `${entry.id} secondaryDyeHex override must change dyeable vertex colors`
    );
    assert.equal(
      floatArraysDiffer(fixedDefault.colors, fixedPrimary.colors),
      false,
      `${entry.id} fixed_trim colors must remain invariant when primaryDyeHex changes`
    );
    assert.equal(
      floatArraysDiffer(fixedDefault.colors, fixedSecondary.colors),
      false,
      `${entry.id} fixed_trim colors must remain invariant when secondaryDyeHex changes`
    );

    scope.dispose();
    assert.equal(defaultVisual.disposed, true);
    defaultVisual.dispose();
    primaryRecolored.dispose();
    secondaryRecolored.dispose();
    assert.equal(primaryRecolored.disposed, true);
    assert.equal(secondaryRecolored.disposed, true);
  }
});

test('pack registers all 32 IsekaiRelicAndGuildArtifactBase instances into WorldContentRegistry and supports idempotent load/dispose', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c7_route_c_soft_cloth_parts');
  assert.equal(report.domain, 'wardrobe');
  assert.equal(report.registeredCount, 32);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 32);

  for (const entry of pack.entries) {
    const inst = registry.isekaiRelicsAndArtifacts.get(entry.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.id, entry.id);
    assert.equal(inst.name, entry.name);
    assert.ok([...inst.unidentifiedMask.maskedNameZh].length <= 14);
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

  const scope = new ResourceScope('c7_soft_cloth_pack_scope');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c7_route_c_soft_cloth_parts');
  assert.equal(loaded.instances.length, 32);
  assert.equal(loaded.disposed, false);

  scope.dispose();
  assert.equal(loaded.disposed, true);
  loaded.dispose();
  pack.dispose();
});

test('Wave R2-03 V2 Craft Gate: all 32 soft-cloth parts use VoxelCraftKernel v2_sculpted baked AO, 1-voxel thin membranes (0.018-0.026m), 480-2100v, #11 crimson velvet cape within 600-1600v, and 100% RouteCPackAdapter compatibility', async () => {
  const { createRouteCPackAdapter } = await import(
    '../../../src/engine/hybrid/RouteCPackAdapter.js'
  );
  const adapter = createRouteCPackAdapter();

  try {
    for (const entry of pack.entries) {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.018 && entry.budget.voxelSizeMeters <= 0.026,
        `${entry.id} voxelSizeMeters ${entry.budget.voxelSizeMeters} must be within [0.018, 0.026]`
      );

      const handle = entry.buildVisual();
      assert.equal(handle.craftTier, 'v2_sculpted', `${entry.id} must be v2_sculpted`);
      assert.ok(handle.stats, `${entry.id} must expose V2 craft stats`);
      assert.equal(handle.stats.hasBakedAO, true, `${entry.id} must enable baked AO`);
      assert.ok(
        handle.stats.aoModulatedVertexRatio >= 0.12,
        `${entry.id} aoModulatedVertexRatio ${handle.stats.aoModulatedVertexRatio} must be >= 0.12`
      );
      assert.equal(handle.stats.drawCalls, 2, `${entry.id} must emit 2 draw calls`);
      assert.ok(
        handle.stats.vertexCount >= 480 && handle.stats.vertexCount <= 2100,
        `${entry.id} vertexCount ${handle.stats.vertexCount} must be within [480, 2100]`
      );
      assert.ok(
        handle.stats.vertexCount <= entry.budget.declaredVertices,
        `${entry.id} vertexCount ${handle.stats.vertexCount} exceeds declaredVertices ${entry.budget.declaredVertices}`
      );
      assert.equal(
        handle.object3D.buffers.length,
        2,
        `${entry.id} must populate unified single-pass object3D.buffers`
      );

      if (entry.id === 'c7_cloth_cape_crimson_velvet') {
        assert.ok(
          handle.stats.vertexCount >= 600 && handle.stats.vertexCount <= 1600,
          `#11 crimson velvet cape vertexCount ${handle.stats.vertexCount} must be within [600, 1600]`
        );
        const depthM = handle.bounds.max.z - handle.bounds.min.z;
        assert.ok(
          depthM <= 0.16,
          `#11 crimson velvet cape depth ${depthM}m must eliminate legacy 0.32m brick wall`
        );
      }

      const built = await adapter.buildSoftClothFromC7Part(entry, {
        pack,
        primaryDyeHex: '#9c2230',
        secondaryDyeHex: '#d4af53',
      });
      assert.equal(built.entryId, entry.id);
      assert.ok(Array.isArray(built.attachments) && built.attachments.length >= 1);
      built.dispose();
      handle.dispose();
    }
  } finally {
    adapter.dispose();
  }
});

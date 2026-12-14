/**
 * @file tests/packs/c6/route_c_cloaks_hair_expressions.test.js
 * Verification suite for Round C6 Agent 3 (`pack_c6_route_c_cloaks_hair_expressions`):
 * 36 Route C Hybrid-Rendering-Ready Micro-Voxel Cloaks, Scarves, Hems, Pauldrons,
 * Travel Hats, Backpacks, Ear/Horn/Facial Accessories, and Multi-Style 3D Hair Clusters.
 *
 * Run with:
 *   node --test tests/packs/c6/route_c_cloaks_hair_expressions.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  ROUTE_C_POLITY_IDS,
  ROUTE_C_ENTRIES,
  ROUTE_C_SHARED_MATERIAL_KEYS,
  parseDyeHex,
} from '../../../src/content/packs/wardrobe/route_c_cloaks_hair_expressions/index.js';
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/wardrobe/route_c_cloaks_hair_expressions'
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

const CANONICAL_ANCHOR_SOCKETS = new Set([
  ...CANONICAL_BONES,
  'grip.L',
  'grip.R',
  'back.high',
  'back.low',
  'belt.L',
  'belt.R',
  'cape.root',
]);

const FORBIDDEN_EXTERNAL_IP_REGEX =
  /aincrad|githyanki|illithid|mind\s*flayer|beholder|sword\s*coast|faerun|bg3|log\s*horizon|overlord|rimuru|chocobo|moogle|dungeon\s*meshi|\bsao\b|\u827e恩葛朗特|\u5409斯洋基|\u593a心魔|眼魔|\u5251湾|费伦|\u535a德之门|\u8bb0录的地平线|利姆鲁|\u9646行鸟|莫古力|\u8ff7宫饭|刀剑神域/i;

const CHINESE_CHAR_ONLY_REGEX = /^[\u4e00-\u9fff]{2,6}$/;

const EXPECTED_ROUTE_C_ASSETS = [
  // Group 1: 8 Cloaks & Mantles
  { id: 'c6_rc_cloak_ash_wool', name: '灰绒斗篷', slot: 'cloak_backpiece', shellLayer: 4, minSoftZones: 1 },
  { id: 'c6_rc_cloak_oilskin_cape', name: '油布披风', slot: 'cloak_backpiece', shellLayer: 4, minSoftZones: 1 },
  { id: 'c6_rc_cloak_fur_collar_mantle', name: '毛领大氅', slot: 'cloak_backpiece', shellLayer: 4, minSoftZones: 1 },
  { id: 'c6_rc_cloak_short_hunt_cape', name: '短款猎披', slot: 'cloak_backpiece', shellLayer: 4, minSoftZones: 1 },
  { id: 'c6_rc_cloak_starweave_mage', name: '星纹法披', slot: 'cloak_backpiece', shellLayer: 4, minSoftZones: 1 },
  { id: 'c6_rc_cloak_ironclasp_travel', name: '铁扣旅披', slot: 'cloak_backpiece', shellLayer: 4, minSoftZones: 1 },
  { id: 'c6_rc_cloak_double_capelet', name: '双层肩披', slot: 'cloak_backpiece', shellLayer: 4, minSoftZones: 2 },
  { id: 'c6_rc_cloak_snowguard_great', name: '防风雪氅', slot: 'cloak_backpiece', shellLayer: 4, minSoftZones: 1 },

  // Group 2: 6 Scarves & Robe Hems
  { id: 'c6_rc_scarf_plaid_wrap', name: '格纹围巾', slot: 'upper_outfit', shellLayer: 3, minSoftZones: 1 },
  { id: 'c6_rc_scarf_chunky_wool', name: '粗毛长巾', slot: 'upper_outfit', shellLayer: 3, minSoftZones: 2 },
  { id: 'c6_rc_gorget_boiled_leather', name: '皮革护领', slot: 'upper_outfit', shellLayer: 3, minSoftZones: 0 },
  { id: 'c6_rc_hem_slit_robe_skirt', name: '开衩袍摆', slot: 'lower_outfit', shellLayer: 2, minSoftZones: 1 },
  { id: 'c6_rc_hem_pleated_battle_kilt', name: '百褶战裙', slot: 'lower_outfit', shellLayer: 3, minSoftZones: 1 },
  { id: 'c6_rc_hem_trimmed_tabard', name: '镶边下摆', slot: 'waist_ornament', shellLayer: 3, minSoftZones: 1 },

  // Group 3: 6 Pauldrons, Travel Hats & Backpacks
  { id: 'c6_rc_pauldron_single_iron', name: '单侧铁肩', slot: 'upper_outfit', shellLayer: 3, minSoftZones: 0 },
  { id: 'c6_rc_pauldron_hide_mantle', name: '兽皮肩甲', slot: 'upper_outfit', shellLayer: 3, minSoftZones: 1 },
  { id: 'c6_rc_hat_widebrim_travel', name: '宽檐旅帽', slot: 'headwear_hat', shellLayer: 2, minSoftZones: 1 },
  { id: 'c6_rc_hat_feathered_hunter', name: '插羽猎帽', slot: 'headwear_hat', shellLayer: 2, minSoftZones: 1 },
  { id: 'c6_rc_pack_oxhide_rucksack', name: '牛皮背囊', slot: 'cloak_backpiece', shellLayer: 4, minSoftZones: 1 },
  { id: 'c6_rc_pack_march_bedroll', name: '行军卷包', slot: 'cloak_backpiece', shellLayer: 4, minSoftZones: 0 },

  // Group 4: 8 Ear, Horn & Facial Accessories
  { id: 'c6_rc_ear_brass_drop', name: '铜扣耳坠', slot: 'face_accessory', shellLayer: 2, minSoftZones: 1 },
  { id: 'c6_rc_ear_cyan_crystal_stud', name: '青晶耳钉', slot: 'face_accessory', shellLayer: 2, minSoftZones: 0 },
  { id: 'c6_rc_horn_carved_cuff', name: '刻纹角箍', slot: 'face_accessory', shellLayer: 3, minSoftZones: 1 },
  { id: 'c6_rc_horn_twin_buckle_trim', name: '双扣角饰', slot: 'face_accessory', shellLayer: 3, minSoftZones: 1 },
  { id: 'c6_rc_mask_half_carved_wood', name: '半脸木面', slot: 'face_accessory', shellLayer: 3, minSoftZones: 0 },
  { id: 'c6_rc_mask_crowbeak_leather', name: '鸦喙皮面', slot: 'face_accessory', shellLayer: 3, minSoftZones: 0 },
  { id: 'c6_rc_mask_ironmesh_guard', name: '铁网护面', slot: 'face_accessory', shellLayer: 3, minSoftZones: 0 },
  { id: 'c6_rc_face_angled_eyepatch', name: '斜系眼罩', slot: 'face_accessory', shellLayer: 2, minSoftZones: 0 },

  // Group 5: 8 Multi-Style 3D Hair Clusters
  { id: 'c6_rc_hair_high_ponytail', name: '高束马尾', slot: 'headwear_hat', shellLayer: 1, minSoftZones: 1 },
  { id: 'c6_rc_hair_twin_braids', name: '双编麻花', slot: 'headwear_hat', shellLayer: 1, minSoftZones: 2 },
  { id: 'c6_rc_hair_wavy_short', name: '微卷短发', slot: 'headwear_hat', shellLayer: 1, minSoftZones: 1 },
  { id: 'c6_rc_hair_shoulder_long', name: '披肩长发', slot: 'headwear_hat', shellLayer: 1, minSoftZones: 2 },
  { id: 'c6_rc_hair_wolftail_shag', name: '狼尾碎发', slot: 'headwear_hat', shellLayer: 1, minSoftZones: 1 },
  { id: 'c6_rc_hair_woodpin_updo', name: '木簪盘发', slot: 'headwear_hat', shellLayer: 1, minSoftZones: 1 },
  { id: 'c6_rc_hair_sidepart_fringe', name: '侧分刘海', slot: 'headwear_hat', shellLayer: 1, minSoftZones: 1 },
  { id: 'c6_rc_hair_fluffy_curled_bun', name: '蓬松卷髻', slot: 'headwear_hat', shellLayer: 1, minSoftZones: 1 },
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

test('pack_c6_route_c_cloaks_hair_expressions passes validateAssetPackDescriptor and 36-entry schema contract', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c6_route_c_cloaks_hair_expressions');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'wardrobe');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(ROUTE_C_POLITY_IDS.length, 9);
  assert.deepEqual(pack.polityIds, ROUTE_C_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(pack.entries.length, 36);
  assert.equal(pack.entries, ROUTE_C_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenRecipeIds = new Set();
  const seenNames = new Set();

  for (let i = 0; i < EXPECTED_ROUTE_C_ASSETS.length; i += 1) {
    const expected = EXPECTED_ROUTE_C_ASSETS[i];
    const entry = pack.entries[i];

    assert.equal(entry.id, expected.id);
    assert.equal(entry.name, expected.name);
    assert.ok(entry.id.startsWith('c6_rc_'), `Entry id must start with c6_rc_: ${entry.id}`);
    assert.ok(!seenIds.has(entry.id), `Duplicate entry id: ${entry.id}`);
    seenIds.add(entry.id);

    assert.ok(!seenNames.has(entry.name), `Duplicate Chinese name: ${entry.name}`);
    seenNames.add(entry.name);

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
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c6_rc_'));
    assert.ok(!seenRecipeIds.has(entry.iconRecipe.recipeId));
    seenRecipeIds.add(entry.iconRecipe.recipeId);
    assert.deepEqual(entry.iconRecipe.tintChannels, ['primary', 'secondary', 'fixed']);
  }
});

test('all JS files in route_c_cloaks_hair_expressions pass auditPackJsSource (4-level relative imports, 0 Emoji, 0 spaced dots, 0 smooth primitives)', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  for (const absPath of jsFiles) {
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');
    const errors = auditPackJsSource(absPath, { repoRoot: REPO_ROOT, repoRelPath });
    assert.deepEqual(errors, [], `Source audit failed for ${repoRelPath}: ${JSON.stringify(errors)}`);
  }
});

test('all 36 entries obey the 4 Iron Laws: 2-6 char grounded Chinese names, 25-60 char practical lore, and 100% original IP cleanliness', () => {
  for (const entry of pack.entries) {
    const nameChars = [...entry.name];
    assert.ok(
      nameChars.length >= 2 && nameChars.length <= 6,
      `${entry.id} name "${entry.name}" length ${nameChars.length} must be within 2..6`
    );
    assert.ok(
      CHINESE_CHAR_ONLY_REGEX.test(entry.name),
      `${entry.id} name "${entry.name}" must contain only 2..6 Chinese characters without punctuation or spaces`
    );

    const loreChars = [...entry.lore];
    assert.ok(
      loreChars.length >= 25 && loreChars.length <= 60,
      `${entry.id} lore length ${loreChars.length} must be within 25..60: "${entry.lore}"`
    );

    const textBag = [entry.id, entry.name, entry.nameEn, entry.lore, ...entry.tags].join(' | ');
    assert.equal(
      FORBIDDEN_EXTERNAL_IP_REGEX.test(textBag),
      false,
      `${entry.id} triggered forbidden external IP check: ${textBag}`
    );

    const hygiene = validateTextHygiene({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      tags: entry.tags,
      hybridRenderHints: entry.hybridRenderHints,
    });
    assert.equal(hygiene.ok, true, `${entry.id} text hygiene errors: ${JSON.stringify(hygiene.errors)}`);
  }
});

test('all 36 entries provide Route C hybridRenderHints, softClothZones, expressionSlotMask, and dual dyeMaskChannels', () => {
  const fashionSlotSet = new Set(FASHION_SLOTS);
  const bodyRegionSet = new Set(BODY_REGIONS);

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const expected = EXPECTED_ROUTE_C_ASSETS[i];
    const gm = entry.garmentMeta;
    const hints = entry.hybridRenderHints;

    assert.equal(gm.slot, expected.slot);
    assert.ok(fashionSlotSet.has(gm.slot));
    assert.equal(gm.shellLayer, expected.shellLayer);
    assert.ok(gm.shellLayer >= 1 && gm.shellLayer <= 4);
    assert.ok(gm.shellOffsetMeters > 0 && gm.shellOffsetMeters <= 0.12);

    assert.ok(gm.bodyMask.length >= 1);
    for (const region of gm.bodyMask) {
      assert.ok(bodyRegionSet.has(region), `Invalid BODY_REGION ${region} on ${entry.id}`);
      assert.equal(gm.clearanceByRegion[region], gm.shellOffsetMeters);
    }
    for (const region of gm.preserveMask) {
      assert.ok(bodyRegionSet.has(region), `Invalid preserveMask region ${region} on ${entry.id}`);
    }
    for (const bone of gm.requiredBones) {
      assert.ok(CANONICAL_BONES.has(bone), `Invalid bone ${bone} on ${entry.id}`);
    }

    assert.deepEqual(gm.dyeChannels, {
      primary: true,
      secondary: true,
      hardwareFixed: true,
    });
    assert.ok(gm.dyeMaskChannels && typeof gm.dyeMaskChannels === 'object');
    assert.equal(gm.dyeMaskChannels.primaryChannel, gm.defaultPrimaryDyeId);
    assert.equal(gm.dyeMaskChannels.secondaryChannel, gm.defaultSecondaryDyeId);
    assert.equal(gm.dyeMaskChannels.fixedTrimChannel, ROUTE_C_SHARED_MATERIAL_KEYS[1]);

    // Route C hybridRenderHints contract
    assert.ok(hints && typeof hints === 'object');
    assert.equal(hints.routeVersion, 'route_c_v1');
    assert.equal(hints.dualDyeMaskReady, true);
    assert.ok(typeof hints.materialFinish === 'string' && hints.materialFinish.length > 0);
    assert.ok(Array.isArray(hints.anchorSockets) && hints.anchorSockets.length >= 1);
    for (const sock of hints.anchorSockets) {
      assert.ok(CANONICAL_ANCHOR_SOCKETS.has(sock), `Invalid anchorSocket ${sock} on ${entry.id}`);
    }

    assert.ok(Array.isArray(hints.expressionBlendTags) && hints.expressionBlendTags.length >= 1);
    assert.ok(Array.isArray(hints.expressionSlotMask) && hints.expressionSlotMask.length >= 1);

    assert.ok(Array.isArray(hints.softClothZones));
    assert.ok(
      hints.softClothZones.length >= expected.minSoftZones,
      `${entry.id} expected >= ${expected.minSoftZones} softClothZones, got ${hints.softClothZones.length}`
    );
    for (const zone of hints.softClothZones) {
      assert.ok(typeof zone.zoneId === 'string' && zone.zoneId.length > 0);
      assert.ok(CANONICAL_ANCHOR_SOCKETS.has(zone.anchorBoneId), `Invalid zone anchorBoneId ${zone.anchorBoneId}`);
      assert.ok(Array.isArray(zone.swingWeightRange) && zone.swingWeightRange.length === 2);
      assert.ok(zone.swingWeightRange[0] >= 0 && zone.swingWeightRange[0] < zone.swingWeightRange[1]);
      assert.ok(zone.swingWeightRange[1] <= 1);
      assert.ok(zone.stiffness > 0 && zone.stiffness <= 1);
      assert.ok(zone.damping > 0 && zone.damping <= 1);
      assert.ok(zone.windResponse >= 0 && zone.windResponse <= 1.5);
    }

    // Zero smooth primitive tokens inside hybridRenderHints (word/underscore token boundary)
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

test('all 36 Route C garments build grounded greedy micro-voxel meshes within garment budget and recolor dual dye channels while keeping fixed trim invariant', () => {
  const garmentCap = ASSET_BUDGETS.garment;
  assert.equal(parseDyeHex('#2288dd', 0), 0x2288dd);
  assert.equal(parseDyeHex('0x44aa55', 0), 0x44aa55);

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

    assert.ok(subDefault && fixedDefault);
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

test('pack registers all 36 IsekaiRelicAndGuildArtifactBase instances into WorldContentRegistry and supports idempotent load/dispose', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c6_route_c_cloaks_hair_expressions');
  assert.equal(report.domain, 'wardrobe');
  assert.equal(report.registeredCount, 36);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 36);

  for (const entry of pack.entries) {
    const inst = registry.isekaiRelicsAndArtifacts.get(entry.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.id, entry.id);
    assert.equal(inst.name, entry.name);
    const unappraised = inst.inspectArtifactView(false);
    assert.equal(unappraised.isAppraised, false);
    const appraisal = inst.attemptTrueEyeAppraisal({ roll: 18 });
    assert.equal(appraisal.appraised, true);
    const equipCheck = inst.canEquipWithGuildPlate('A', true);
    assert.equal(equipCheck.allowed, true);
  }

  const directRegistry = new WorldContentRegistry();
  assert.equal(pack.registerInto(directRegistry), 36);
  assert.equal(directRegistry.isekaiRelicsAndArtifacts.size, 36);

  const scope = new ResourceScope('pack_load_scope');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c6_route_c_cloaks_hair_expressions');
  assert.equal(loaded.instances.length, 36);
  assert.equal(loaded.disposed, false);

  scope.dispose();
  assert.equal(loaded.disposed, true);
  loaded.dispose();
  pack.dispose();
});

test('Wave R2-03 V2 Craft Gate: all 36 Route C cloaks, hair clusters, and accessories use VoxelCraftKernel v2_sculpted baked AO, 0.018-0.026m micro-voxels, 480-2100v, and thin cloak silhouettes', () => {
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

    if (entry.id.startsWith('c6_rc_cloak_')) {
      const depthM = handle.bounds.max.z - handle.bounds.min.z;
      assert.ok(
        depthM <= 0.16,
        `${entry.id} cloak depth ${depthM}m must be a thin curved drape (<= 0.16m)`
      );
    }

    handle.dispose();
  }
});

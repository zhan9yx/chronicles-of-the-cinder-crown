/**
 * @file tests/wp/W6-B10/cooking-and-mounts-ip-cleanup.test.js
 * V20 Wave 6 (W6-B10b): Copy & IP Sanitization Verification for Fishing/Cooking & Mounts/Aerial Flight.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';
import { resolveTerm } from '../../../src/i18n/index.js';

import * as CookingModule from '../../../src/systems/FishingAndCookingSystem.js';
import * as MountModule from '../../../src/systems/MountingAndAerialFlight3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const {
  COOKING_UTENSILS,
  FISHING_BAITS_AND_TACKLE,
  FISH_BY_ID,
  RECIPES_BY_ID,
  CookingSystemV10,
  buildCookingCauldron3DMesh,
  setStationUtensil3D,
} = CookingModule;

const {
  MOUNT_CATALOG,
  MOUNT_IDS,
  DEFAULT_UNLOCKED_MOUNT_IDS,
  FLIGHT_MODES,
  resolveCanonicalMountId,
  buildMount3DRig,
  MountAndFlightController3D,
} = MountModule;

test('1. Strict Copy/IP scanner and text/geometry hygiene pass with 0 errors and 0 warnings', () => {
  const targets = [
    'src/systems/FishingAndCookingSystem.js',
    'src/systems/MountingAndAerialFlight3D.js',
    'tests/wp/W6-B10/cooking-and-mounts-ip-cleanup.test.js',
  ];

  for (const relPath of targets) {
    const absPath = path.join(REPO_ROOT, relPath);
    const content = fs.readFileSync(absPath, 'utf8');

    const issues = scanSourceForCopyAndIp(content, relPath);
    assert.deepEqual(
      issues,
      [],
      `Expected 0 errors and 0 warnings in ${relPath}, got: ${JSON.stringify(issues)}`
    );

    const hygiene = validateTextHygiene(content);
    assert.equal(hygiene.ok, true, `Text hygiene failed in ${relPath}: ${hygiene.errors.join('; ')}`);

    const smooth = validateNoSmoothPrimitives(content);
    assert.equal(smooth.ok, true, `Smooth primitive check failed in ${relPath}`);
  }
});

test('2. FishingAndCookingSystem replaces external IP copy with canonical world lexicon and concise 4-10 char dish names', () => {
  // Veinsilver / 青纹银 tackle, fish & copper skillet
  const veinsilverZh = resolveTerm('material.veinsilver');
  assert.equal(veinsilverZh, '青纹银');
  assert.equal(FISHING_BAITS_AND_TACKLE.tackle_mithril_spinner.name, '青纹银旋转亮片');
  assert.equal(
    FISHING_BAITS_AND_TACKLE.tackle_mithril_spinner.nameEn,
    'Veinsilver Vortex Spinner Tackle'
  );
  assert.equal(FISH_BY_ID.fish_mithril_scale_swordfish.name, '青纹银鳞剑鱼');
  assert.ok(FISH_BY_ID.fish_mithril_scale_swordfish.flavorDesc.includes(resolveTerm('fauna.coinclam')));
  assert.equal(COOKING_UTENSILS.copper_skillet.nameZh, '青纹银红铜煎锅');
  assert.equal(COOKING_UTENSILS.copper_skillet.nameEn, 'Veinsilver-Lined Copper Skillet');

  // Deepwell fish & homestead stew (preserving legacy persistent IDs)
  assert.equal(FISH_BY_ID.fish_aincrad_ghostlight_blind_dragonfish.name, '深井幽光盲龙鱼');
  const rabbitStew = RECIPES_BY_ID.recipe_37_aincrad_ragout_rabbit_stew;
  assert.ok(rabbitStew);
  assert.equal(rabbitStew.name, '番茄慢炖野兔肉');
  assert.ok(rabbitStew.flavorDesc.includes('深井行军灶'));

  // South Quay Guild & Betta of Elm Street
  const prawnBurger = RECIPES_BY_ID.recipe_38_crescent_alliance_crispy_prawn_burger;
  assert.ok(prawnBurger);
  assert.equal(prawnBurger.name, '南码头黄金脆虾堡');
  assert.ok(prawnBurger.flavorDesc.includes(resolveTerm('guild.south_quay')));
  assert.ok(prawnBurger.flavorDesc.includes(`榆木街早点铺老板娘${resolveTerm('npc.betta_elm')}`));

  // Underland Cooking / 深井行军灶 Wellington & concise refined dish names (4-10 CJK chars)
  const wellington = RECIPES_BY_ID.recipe_20_dungeon_basilisk_steak_wellington;
  assert.ok(wellington);
  assert.equal(wellington.name, '酥皮松露威灵顿兽排');
  assert.ok(wellington.flavorDesc.includes(resolveTerm('system.underland_cooking')));

  const sandwich = RECIPES_BY_ID.recipe_55_stone_oven_asuna_teriyaki_mayo_sandwich;
  assert.ok(sandwich);
  assert.equal(sandwich.name, '石窑照烧嫩鸡三明治');

  for (const conciseId of [
    'recipe_20_dungeon_basilisk_steak_wellington',
    'recipe_37_aincrad_ragout_rabbit_stew',
    'recipe_38_crescent_alliance_crispy_prawn_burger',
    'recipe_55_stone_oven_asuna_teriyaki_mayo_sandwich',
    'recipe_65_copper_skillet_golden_roe_black_truffle',
    'dm_recipe_26_minotaur_aged_ribeye_truffle_skillet',
  ]) {
    const rec = RECIPES_BY_ID[conciseId];
    assert.ok(rec, `Missing preserved recipe id ${conciseId}`);
    const cjkLen = (rec.name.match(/[\u4e00-\u9fff]/g) || []).length;
    assert.ok(
      cjkLen >= 4 && cjkLen <= 10,
      `Expected 4-10 CJK chars for ${conciseId} ("${rec.name}"), got ${cjkLen}`
    );
  }
});

test('3. Four cookware types switching and 1-to-5 ingredient free-form cooking synthesis work seamlessly', () => {
  const cooking = new CookingSystemV10();
  const fourCoreUtensils = ['cast_iron_pot', 'charcoal_grill', 'stone_oven', 'copper_skillet'];

  // 3D station utensil switching across all 4 core cookware types
  const stationGroup = buildCookingCauldron3DMesh({}, 'cast_iron_pot');
  for (const utensilId of fourCoreUtensils) {
    const switched = cooking.setActiveUtensil(utensilId);
    assert.equal(cooking.getActiveUtensil().id, utensilId);
    assert.ok(switched);
    setStationUtensil3D(stationGroup, utensilId);
    assert.equal(stationGroup.userData.utensilId, utensilId);
  }

  // Stock ingredients and verify 1, 2, 3, 4, and 5 ingredient free-form synthesis across the 4 cookware types
  const testIngredients = [
    'ing_rainbow_trout_fillet',
    'ing_fresh_cream_butter',
    'ing_lemongrass_rosemary',
    'ing_golden_hen_egg',
    'ing_starfall_black_truffle',
    'ing_meadow_rabbit_meat',
    'ing_crimson_tomato',
    'ing_spring_crispy_carrot',
    'ing_goldensheaf_flour',
  ];
  for (const ingId of testIngredients) {
    cooking.addIngredient(ingId, 20);
  }

  const combos = [
    { utensil: 'copper_skillet', items: ['ing_rainbow_trout_fillet'] }, // 1 ingredient
    { utensil: 'copper_skillet', items: ['ing_fresh_cream_butter', 'ing_golden_hen_egg'] }, // 2 ingredients
    {
      utensil: 'cast_iron_pot',
      items: ['ing_meadow_rabbit_meat', 'ing_crimson_tomato', 'ing_spring_crispy_carrot'], // 3 ingredients -> signature recipe_37
    },
    {
      utensil: 'charcoal_grill',
      items: [
        'ing_rainbow_trout_fillet',
        'ing_lemongrass_rosemary',
        'ing_fresh_cream_butter',
        'ing_starfall_black_truffle',
      ], // 4 ingredients
    },
    {
      utensil: 'stone_oven',
      items: [
        'ing_rainbow_trout_fillet',
        'ing_goldensheaf_flour',
        'ing_fresh_cream_butter',
        'ing_golden_hen_egg',
        'ing_lemongrass_rosemary',
      ], // 5 ingredients
    },
  ];

  for (const { utensil, items } of combos) {
    const res = cooking.cookWithUtensilAndIngredients(utensil, items);
    assert.equal(res.ok, true, `Failed cooking ${items.length} items in ${utensil}: ${res.reason}`);
    assert.ok(res.dish && typeof res.dish.name === 'string' && res.dish.name.length >= 4);
    assert.equal(res.dish.utensilId, utensil);
  }
});

test('4. MountingAndAerialFlight3D reshapes into Reedhorn Strider (苇角鹿) with full 3D rig & legacy save ID compatibility', () => {
  const reedhornZh = resolveTerm('mount.reedhorn');
  assert.equal(reedhornZh, '苇角鹿');
  assert.ok(MOUNT_IDS.includes('mount_reedhorn_strider'));
  assert.ok(DEFAULT_UNLOCKED_MOUNT_IDS.includes('mount_reedhorn_strider'));

  const reedhornEntry = MOUNT_CATALOG.mount_reedhorn_strider;
  assert.ok(reedhornEntry);
  assert.equal(reedhornEntry.nameZh, '苇角鹿');
  assert.equal(reedhornEntry.nameEn, 'Reedhorn Strider');
  assert.ok(reedhornEntry.loreZh.includes('七河谷'));
  assert.ok(reedhornEntry.loreZh.includes('长湾海岸'));

  // Legacy mountId read-only compatibility normalization
  const legacyShortId = 'chocobo';
  const legacyFullId = 'mount_golden_chocobo_strider';
  assert.equal(resolveCanonicalMountId(legacyShortId), 'mount_reedhorn_strider');
  assert.equal(resolveCanonicalMountId(legacyFullId), 'mount_reedhorn_strider');
  assert.equal(MOUNT_CATALOG[legacyFullId], reedhornEntry);

  // Build 3D rig via both canonical ID and legacy ID
  const rigCanonical = buildMount3DRig('mount_reedhorn_strider');
  const rigLegacy = buildMount3DRig(legacyFullId);
  assert.equal(rigCanonical.name, 'MountRig3D_mount_reedhorn_strider');
  assert.equal(rigLegacy.name, 'MountRig3D_mount_reedhorn_strider');
  assert.ok(rigCanonical.saddleSocket);
  assert.equal(rigCanonical.dismountSockets.length, 4);

  // Controller mounting, glide leap, and legacy save deserialization
  const scene = new THREE.Group();
  const controller = new MountAndFlightController3D({
    scene,
    getGroundHeight: () => 0,
    enableFloatingArchipelago: false,
    enableWindBoostRings: false,
  });

  assert.equal(controller.isMountUnlocked('mount_reedhorn_strider'), true);
  assert.equal(controller.isMountUnlocked(legacyFullId), true);

  const riderRoot = new THREE.Group();
  riderRoot.name = 'test_rider';
  scene.add(riderRoot);

  // Mount using legacy save mountId -> automatically mounts Reedhorn Strider
  const mountRes = controller.mountUp(riderRoot, legacyFullId, {
    actorId: 'player_1',
    immediate: true,
  });
  assert.equal(mountRes.ok, true);
  assert.equal(controller.isMounted, true);
  assert.equal(controller.activeMountId, 'mount_reedhorn_strider');

  const leapRes = controller.triggerSpaceAction();
  assert.equal(leapRes.ok, true);
  assert.equal(leapRes.action, 'reedhorn_glide_leap');
  assert.equal(controller.flightMode, FLIGHT_MODES.GLIDE_LEAP);

  controller.dismount('test_complete');
  assert.equal(controller.isMounted, false);

  // Legacy save payload migration
  const restoreRes = controller.deserialize({
    version: 13,
    selectedMountId: legacyFullId,
    unlockedMounts: ['mount_morningstar_warhorse', legacyFullId],
    stableRecords: {
      [legacyFullId]: {
        unlocked: true,
        bondLevel: 5,
        bondXp: 80,
        satiety: 95,
      },
    },
  });
  assert.equal(restoreRes.ok, true);
  assert.equal(controller.selectedMountId, 'mount_reedhorn_strider');
  assert.equal(controller.stableRecords.mount_reedhorn_strider.bondLevel, 5);
  assert.equal(controller.stableRecords.mount_reedhorn_strider.satiety, 95);

  controller.dispose();
});

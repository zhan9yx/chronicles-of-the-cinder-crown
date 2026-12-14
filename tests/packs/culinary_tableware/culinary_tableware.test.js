/**
 * @file tests/packs/culinary_tableware/culinary_tableware.test.js
 * Unit and contract verification suite for Track C C2-07 / C5-10 (`culinary_tableware`):
 * `pack_c2_culinary_tableware_feasts` (26 3D two-tier sculptural tableware & dish plating sets:
 * 16 original C2 entries preserved + 10 C5 hot stews, roasts, fruit baskets & vintage sets).
 *
 * Run with:
 *   node --test tests/packs/culinary_tableware/culinary_tableware.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import packDefault, {
  pack,
  NINE_POLITY_IDS,
  CULINARY_ENTRIES,
} from '../../../src/content/packs/culinary_tableware/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACKS_DIR = path.join(REPO_ROOT, 'src/content/packs');
const CULINARY_DIR = path.join(PACKS_DIR, 'culinary_tableware');

const EXPECTED_C2_CULINARY_ITEMS = [
  { id: 'c2_dish_ing_deshelled_armor_abalone_tray', entryKind: 'ingredient' },
  { id: 'c2_dish_ing_muted_mandrake_tuber_basket', entryKind: 'ingredient' },
  {
    id: 'c2_dish_wok_garlic_living_armor_stirfry',
    entryKind: 'dish',
    cookwareType: 'living_armor_wok',
    heatLevel: 'roaring_sear',
  },
  {
    id: 'c2_dish_copperpot_mandrake_cream_stew',
    entryKind: 'dish',
    cookwareType: 'dwarven_stockpot',
    heatLevel: 'gentle_simmer',
  },
  {
    id: 'c2_dish_platter_roast_cockatrice_herbed_leg',
    entryKind: 'dish',
    cookwareType: 'skewered_campfire',
  },
  { id: 'c2_dish_goblet_chilled_slime_berry_parfait', entryKind: 'dish' },
  { id: 'c2_dish_shellbowl_steamed_mimic_crab_roe', entryKind: 'dish' },
  {
    id: 'c2_dish_skillet_seared_myconid_steak',
    entryKind: 'dish',
    cookwareType: 'iron_skillet',
  },
  { id: 'c2_dish_slate_frostserpent_sashimi_boat', entryKind: 'dish' },
  { id: 'c2_dish_ironplate_spicy_salamander_loin', entryKind: 'dish' },
  {
    id: 'c2_dish_feast_morningstar_truffle_pheasant',
    entryKind: 'combo_feast',
    cookwareType: 'stone_oven',
  },
  { id: 'c2_dish_feast_steppe_roast_lamb_kumis_tray', entryKind: 'combo_feast' },
  { id: 'c2_dish_feast_greyharbor_seafood_paella_pan', entryKind: 'combo_feast' },
  { id: 'c2_dish_casserole_mistfen_lotus_duck_soup', entryKind: 'dish' },
  { id: 'c2_dish_tankard_copperanvil_peat_malt_ale', entryKind: 'dish' },
  { id: 'c2_dish_flagon_emeraldbough_elderflower_mead', entryKind: 'dish' },
];

const EXPECTED_C5_CULINARY_ITEMS = [
  { id: 'c5_cul_copper_pot_beef_root_hot_stew', entryKind: 'dish', cookwareType: 'dwarven_stockpot' },
  { id: 'c5_cul_silver_platter_herb_roast_goose', entryKind: 'combo_feast', cookwareType: 'stone_oven' },
  { id: 'c5_cul_wicker_basket_orchard_fruit_grapes', entryKind: 'dish' },
  { id: 'c5_cul_ruby_claret_carafe_twin_goblets', entryKind: 'dish' },
  { id: 'c5_cul_castiron_skillet_sausage_butter_mash', entryKind: 'dish', cookwareType: 'iron_skillet' },
  { id: 'c5_cul_two_tier_porcelain_berry_scone_stand', entryKind: 'dish', cookwareType: 'stone_oven' },
  { id: 'c5_cul_bamboo_steamer_crab_roe_soup_buns', entryKind: 'dish', cookwareType: 'dwarven_stockpot' },
  { id: 'c5_cul_oak_board_aged_cheese_cured_ham', entryKind: 'dish' },
  { id: 'c5_cul_earthen_stove_spiced_mulled_wine', entryKind: 'dish' },
  { id: 'c5_cul_campfire_rack_grilled_trout_skewers', entryKind: 'dish', cookwareType: 'skewered_campfire' },
];

const EXPECTED_CULINARY_ITEMS = [
  ...EXPECTED_C2_CULINARY_ITEMS,
  ...EXPECTED_C5_CULINARY_ITEMS,
];

test('pack_c2_culinary_tableware_feasts exports 26 canonical entries (16 C2 + 10 C5) and passes validateAssetPackDescriptor', () => {
  assert.equal(pack, packDefault, 'Named export `pack` and default export must match');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_culinary_tableware_feasts');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'culinary_tableware');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['MonsterCulinaryIngredientAndDishBase']);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.equal(pack.entries.length, 26);
  assert.equal(CULINARY_ENTRIES.length, 26);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);
});

test('auditPackJsSource scans all JS files under src/content/packs/culinary_tableware/** with 0 violations', () => {
  const files = fs
    .readdirSync(CULINARY_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(files.includes('index.js'), 'Must include main entry index.js');
  assert.ok(files.length >= 5, 'Expected modular culinary_tableware pack source files');

  for (const filename of files) {
    const absPath = path.join(CULINARY_DIR, filename);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `culinary_tableware/${filename}`;
    const repoRelPath = `src/content/packs/culinary_tableware/${filename}`;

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

test('all 26 entries match exact IDs, dish_tableware single-draw-call budget, and grounded pivot invariants', () => {
  assert.equal(pack.entries.length, EXPECTED_CULINARY_ITEMS.length);
  const seenIds = new Set();
  const seenRecipeIds = new Set();

  for (let i = 0; i < EXPECTED_CULINARY_ITEMS.length; i += 1) {
    const expected = EXPECTED_CULINARY_ITEMS[i];
    const entry = pack.entries[i];

    assert.equal(entry.id, expected.id);
    if (i < 16) {
      assert.ok(entry.id.startsWith('c2_dish_'));
      assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c2_dish_'));
    } else {
      assert.ok(entry.id.startsWith('c5_cul_'));
      assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c5_cul_'));
    }
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.assetId, entry.id);

    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);
    assert.equal(seenRecipeIds.has(entry.iconRecipe.recipeId), false);
    seenRecipeIds.add(entry.iconRecipe.recipeId);

    assert.equal(entry.category, 'dish_tableware');
    assert.equal(entry.domain, 'culinary_tableware');
    assert.equal(entry.baseClass, 'MonsterCulinaryIngredientAndDishBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y > 0.1);
    assert.ok(entry.colliders.length >= 1);

    // Strict dish_tableware budget gates (maxPrimitives: 48, maxVertices: 2400, maxDrawCalls: 1)
    const b = entry.budget;
    assert.equal(b.category, 'dish_tableware');
    assert.equal(b.maxPrimitives, ASSET_BUDGETS.dish_tableware.maxPrimitives);
    assert.equal(b.maxPrimitives, 48);
    assert.ok(b.declaredPrimitives >= 10 && b.declaredPrimitives <= 48);
    assert.equal(b.maxVertices, ASSET_BUDGETS.dish_tableware.maxVertices);
    assert.equal(b.maxVertices, 2400);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 2400);
    assert.equal(b.maxDrawCalls, ASSET_BUDGETS.dish_tableware.maxDrawCalls);
    assert.equal(b.maxDrawCalls, 1);
    assert.equal(b.declaredDrawCalls, 1);
    assert.deepEqual(b.sharedMaterialKeys, ['voxel_culinary_tableware_shared']);
    assert.equal(b.instanced, false);
    assert.equal(b.voxelSizeMeters, entry.craftTier === 'v3_mastercraft' ? .006 : .016);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('registerIntoWorldContentRegistry and PackLoader register all 26 MonsterCulinaryIngredientAndDishBase entries', async () => {
  const worldRegistry = new WorldContentRegistry();
  const regSummary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(regSummary.packId, 'pack_c2_culinary_tableware_feasts');
  assert.equal(regSummary.domain, 'culinary_tableware');
  assert.equal(regSummary.registeredCount, 26);
  assert.equal(regSummary.byBaseClass.MonsterCulinaryIngredientAndDishBase, 26);
  assert.equal(worldRegistry.monsterCulinaryEntries.size, 26);

  for (const expected of EXPECTED_CULINARY_ITEMS) {
    const inst = worldRegistry.monsterCulinaryEntries.get(expected.id);
    assert.ok(inst instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(inst.entryKind, expected.entryKind);
    if (expected.cookwareType) {
      assert.equal(inst.cookwareAndHeatSpec.cookwareType, expected.cookwareType);
    }
    if (expected.heatLevel) {
      assert.equal(inst.cookwareAndHeatSpec.heatLevel, expected.heatLevel);
    }
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c2_culinary_tableware_feasts',
          domain: 'culinary_tableware',
          modulePath: './culinary_tableware/index.js',
          loader: () => import('../../../src/content/packs/culinary_tableware/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test_culinary_c5_10' });
  const loadedRecord = await loader.loadPack('pack_c2_culinary_tableware_feasts');
  assert.equal(loadedRecord.loaded.instances.length, 26);

  const secondRegistry = new WorldContentRegistry();
  const loaderReg = loadedRecord.registerInto(secondRegistry);
  assert.equal(loaderReg.registeredCount, 26);
  assert.equal(secondRegistry.monsterCulinaryEntries.size, 26);

  loader.dispose();
  assert.equal(loader.disposed, true);
});

test('evaluatePrepAndCookingOutcome and getCompanionTastingReaction verify masterpiece feast vs dubious stew across all 26 entries', () => {
  for (const entry of pack.entries) {
    const dish = entry.createInstance();
    assert.ok(dish.prepRequirements.length >= 1, `${entry.id} must define prepRequirements`);

    const masterRes = dish.evaluatePrepAndCookingOutcome(24, {
      cookwareType: dish.cookwareAndHeatSpec.cookwareType,
      heatLevel: dish.cookwareAndHeatSpec.heatLevel,
      chefSkillBonus: 3,
    });
    assert.equal(masterRes.safeToEat, true);
    assert.equal(masterRes.cookwareMatch, true);
    assert.equal(masterRes.heatMatch, true);
    assert.equal(masterRes.dishQuality, 'senshi_masterpiece_feast');
    assert.equal(masterRes.potencyMultiplier, 1.35);
    assert.equal(
      masterRes.effectiveNutrition.caloriesKcal,
      Math.round(dish.nutritionAndBuffs.caloriesKcal * 1.35)
    );

    const dubiousRes = dish.evaluatePrepAndCookingOutcome(3, {
      cookwareType: dish.cookwareAndHeatSpec.cookwareType,
      heatLevel: dish.cookwareAndHeatSpec.heatLevel,
      chefSkillBonus: 0,
    });
    assert.equal(dubiousRes.safeToEat, false);
    assert.equal(dubiousRes.dishQuality, 'dubious_monster_stew');
    assert.equal(dubiousRes.potencyMultiplier, 0.45);
    assert.deepEqual(dubiousRes.effectiveNutrition.resistancesGranted, []);

    const minPassRoll = Math.max(...dish.prepRequirements.map((s) => s.checkDc));
    const wrongPot =
      dish.cookwareAndHeatSpec.cookwareType === 'stone_oven' ? 'iron_skillet' : 'stone_oven';
    const mismatchRes = dish.evaluatePrepAndCookingOutcome(minPassRoll, {
      cookwareType: wrongPot,
      heatLevel: dish.cookwareAndHeatSpec.heatLevel,
    });
    assert.equal(mismatchRes.safeToEat, true);
    assert.equal(mismatchRes.cookwareMatch, false);
    assert.equal(mismatchRes.dishQuality, 'hearty_camp_fare');
    assert.equal(mismatchRes.potencyMultiplier, 0.82);
  }

  const armorWok = pack.entries
    .find((e) => e.id === 'c2_dish_wok_garlic_living_armor_stirfry')
    .createInstance();
  const dwarfMaster = armorWok.getCompanionTastingReaction('comp_dwarf_chef', 'senshi_masterpiece_feast');
  const dwarfNormal = armorWok.getCompanionTastingReaction('comp_dwarf_chef', 'hearty_camp_fare');
  const dwarfDubious = armorWok.getCompanionTastingReaction('comp_dwarf_chef', 'dubious_monster_stew');

  assert.equal(dwarfMaster.rating, 'love');
  assert.ok(dwarfMaster.moraleDelta > dwarfNormal.moraleDelta);
  assert.ok(dwarfNormal.moraleDelta > dwarfDubious.moraleDelta);
  assert.ok(dwarfMaster.affinityDelta > dwarfDubious.affinityDelta);
  assert.notEqual(dwarfMaster.lineZh, dwarfDubious.lineZh, 'Dubious stew must trigger dubiousLineZh');
});

test('buildVisual(ctx) builds 26 single-draw-call 6-BFS zero-floating lower tableware + upper food greedy voxel meshes and disposes cleanly', () => {
  const scope = new ResourceScope('test_culinary_visuals_26');
  const sharedMaterials = {
    voxel_culinary_tableware_shared: { key: 'voxel_culinary_tableware_shared', shared: true },
  };

  const handlesById = new Map();

  // Exercise every original budget renderer, including the dual-tier entries.
  for (const asset of pack.entries) {
    const entry = asset.budgetVariant ?? asset;
    const handle = entry.buildVisual({
      scope,
      variantSeed: 0,
      polityId: 'kingdom_morningstar',
      prosperityState: 'flourishing',
      sharedMaterials,
    });

    handlesById.set(entry.id, handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);
    assert.ok(handle.object3D && handle.object3D.isObject3D === true);
    assert.equal(handle.object3D.bounds.min.y, 0, `${entry.id}: bounds.min.y must sit at y = 0`);

    assert.equal(handle.craftTier, 'v2_sculpted');
    const stats = handle.object3D.stats;
    assert.equal(stats.hasBakedAO, true);
    assert.equal(stats.usesSmoothPrimitives, false);
    assert.equal(stats.floatingVoxelsPruned, 0, `${entry.id}: must have 0 floating voxels before/after 6-BFS`);
    assert.equal(stats.zeroFloatingVoxelsVerified, true);
    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(stats.primitiveCount <= 48);
    assert.ok(stats.vesselPrimitiveCount >= 4, `${entry.id} must sculpt lower 3D tableware vessel`);
    assert.ok(stats.foodPrimitiveCount >= 4, `${entry.id} must sculpt upper 3D food/beverage`);
    assert.equal(stats.vesselPrimitiveCount + stats.foodPrimitiveCount, stats.primitiveCount);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= entry.budget.declaredVertices);
    assert.ok(stats.vertexCount >= 750 && stats.vertexCount <= 2200, `${entry.id}: expected 750..2200v, got ${stats.vertexCount}`);

    assert.equal(stats.drawCalls, 1);
    assert.equal(handle.object3D.children.length, 1);

    const mesh = handle.object3D.children[0];
    assert.equal(mesh.materialKey, 'voxel_culinary_tableware_shared');
    assert.equal(mesh.material, sharedMaterials.voxel_culinary_tableware_shared);
    assert.equal(mesh.geometry.attributes.position.array.length, mesh.geometry.vertexCount * 3);
    assert.equal(mesh.geometry.index.array.length, mesh.geometry.quadCount * 6);
  }

  assert.ok(handlesById.get('c5_cul_copper_pot_beef_root_hot_stew').object3D.partTags.includes('octagonal_stockpot'));
  assert.ok(handlesById.get('c5_cul_two_tier_porcelain_berry_scone_stand').object3D.partTags.includes('upper_porcelain_tier'));
  assert.ok(handlesById.get('c5_cul_bamboo_steamer_crab_roe_soup_buns').object3D.partTags.includes('upper_bamboo_steamer'));
  assert.ok(handlesById.get('c5_cul_earthen_stove_spiced_mulled_wine').object3D.partTags.includes('terracotta_brazier_stove'));

  assert.equal(scope.getStats().activeHandles, 26, '26 entries x 1 draw call = 26 tracked GPU geometry handles');

  const parfaitHandle = handlesById.get('c2_dish_goblet_chilled_slime_berry_parfait');
  parfaitHandle.dispose();
  assert.equal(parfaitHandle.disposed, true);
  assert.equal(parfaitHandle.object3D.children[0].geometry.attributes.position.array.length, 0);
  assert.equal(scope.getStats().activeHandles, 25);

  scope.dispose();
  assert.equal(scope.disposed, true);
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);

  for (const handle of handlesById.values()) {
    assert.equal(handle.disposed, true);
    const geom = handle.object3D.children[0].geometry;
    assert.equal(geom.disposed, true);
    assert.equal(geom.attributes.position.array.length, 0);
    assert.equal(geom.index.array.length, 0);
  }
});

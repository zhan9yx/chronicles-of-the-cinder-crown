/**
 * @file tests/turn23-meal-evidence.test.js
 * Turn 23 WP-23H (A13) meal commit and standalone legacy-container evidence suite.
 *
 * Covers the five required axes across balance, UID, receipts, XP, HUD projection, and reload:
 * 1. Empty-container and recipe-only rejection (standalone and authoritative inventory).
 * 2. Standalone legacy-container deduction, authoritative loose-stack, and cook-to-dine progression.
 * 3. Duplicate commands, idempotent replay, and cross-command conflict rejection.
 * 4. Authoritative inventory vs pouch mismatch, slot ordering, ambiguity, and isolation.
 * 5. Atomic failure rollback and retry across serve, consume, banquet, portion, and tavern paths.
 * 6. Cold save/restore round-trips, legacy no-receipt saves, and tampered/corrupt save rejection.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { EventBus } from '../src/core/EventBus.js';
import { createInstanceId, createWorldId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame, subject } from '../src/domain/world/WorldContext.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import { ProductionService } from '../src/domain/economy/ProductionService.js';
import { TransactionCoordinator } from '../src/domain/economy/TransactionCoordinator.js';
import { professionCatalog } from '../src/domain/professions/ProfessionCatalog.js';
import { DiningSessionCoordinator } from '../src/extensions/life/DiningSessionCoordinator.js';
import {
  CULINARY_RECIPES,
  CookingSystemV10,
  createDiningServingBridge,
} from '../src/systems/FishingAndCookingSystem.js';

const WORLD_ID = createWorldId({ deterministicSeed: 't23_meal_evidence_world' });
const SOUP_RECIPE_ID = 'recipe_03_greyhaven_cream_snow_crab_bisque';
const ALT_SOUP_RECIPE_ID = 'recipe_08_mill_fisherman_potato_chowder';
const MAIN_RECIPE_ID = 'recipe_01_pan_seared_trout_lemongrass';
const DESSERT_RECIPE_ID = 'recipe_39_sakura_strawberry_whipped_cream_cake';

const SOUP_RECIPE = CULINARY_RECIPES.find((r) => r.id === SOUP_RECIPE_ID);
const MAIN_RECIPE = CULINARY_RECIPES.find((r) => r.id === MAIN_RECIPE_ID);
const DESSERT_RECIPE = CULINARY_RECIPES.find((r) => r.id === DESSERT_RECIPE_ID);

const SOUP_ITEM_ID = `dish_${SOUP_RECIPE_ID}`;
const MAIN_ITEM_ID = `dish_${MAIN_RECIPE_ID}`;
const DESSERT_ITEM_ID = `dish_${DESSERT_RECIPE_ID}`;

const SERVING_RECEIPT_KEYS = [
  'actorId',
  'commandId',
  'dishUid',
  'recipeId',
  'remaining',
  'returnItemId',
  'revision',
  'tableId',
];
const COMPLETION_RECEIPT_KEYS = [
  'actorId',
  'commandId',
  'operation',
  'sourceId',
  'stationId',
  'stationRevision',
  'worldId',
];

const roundTrip = (value) => JSON.parse(JSON.stringify(value));

function assertDeepFrozen(value, seen = new Set()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true, 'expected frozen object');
  for (const key of Reflect.ownKeys(value)) {
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc && Object.prototype.hasOwnProperty.call(desc, 'value')) {
      assertDeepFrozen(desc.value, seen);
    }
  }
}

function assertServingReceipt(receipt, expected = {}) {
  assert.ok(receipt && typeof receipt === 'object', 'expected serving receipt object');
  assert.equal(Object.isFrozen(receipt), true, 'serving receipt must be frozen');
  assert.deepEqual(Object.keys(receipt).sort(), SERVING_RECEIPT_KEYS);
  assert.notEqual(receipt.dishUid, receipt.recipeId, 'serving receipt dishUid must not equal recipeId');
  for (const [key, value] of Object.entries(expected)) {
    assert.equal(receipt[key], value, `receipt.${key} mismatch`);
  }
}

function assertCompletionReceipt(receipt, expected = {}) {
  assert.ok(receipt && typeof receipt === 'object', 'expected completion receipt object');
  assert.equal(Object.isFrozen(receipt), true, 'completion receipt must be frozen');
  assert.deepEqual(Object.keys(receipt).sort(), COMPLETION_RECEIPT_KEYS);
  for (const [key, value] of Object.entries(expected)) {
    assert.equal(receipt[key], value, `completionReceipt.${key} mismatch`);
  }
}

function makeLegacyDish(recipe, uid, overrides = {}) {
  return {
    uid,
    recipeId: recipe.id,
    itemId: `dish_${recipe.id}`,
    name: recipe.name,
    displayName: recipe.name,
    category: recipe.category,
    banquetCourse: recipe.banquetCourse,
    cookingTechnique: recipe.cookingTechnique || 'hearth_stew',
    tier: recipe.tier || 1,
    isDubious: false,
    isGreatSuccess: false,
    untilLongRest: Boolean(recipe.untilLongRest),
    durationBattles: recipe.durationBattles || 4,
    buffEffects: roundTrip(recipe.buffEffects || { tempHp: 6 }),
    ...overrides,
  };
}

function makeInstancedDish(recipe, instanceId, startedAtGameSec = 100, overrides = {}) {
  return makeLegacyDish(recipe, instanceId, {
    instanceId,
    thermalStatus: Object.freeze({ kind: 'warm', startedAtGameSec }),
    ...overrides,
  });
}

function makeFactContext(clock, { worldId = WORLD_ID, authority = 'solo' } = {}) {
  let tick = 1;
  return (receipt, { status }) => {
    const frame = readFrame({
      worldId,
      authority,
      clock: clock.asReadonly(),
      tick: tick++,
      simMs: 16,
    });
    assert.notEqual(frame.ok, false, frame.reason);
    const food = subject({ worldId, kind: 'item', id: receipt.dishUid, tags: ['food'], values: {} });
    const actor = subject({ worldId, kind: 'actor', id: receipt.actorId, tags: [], values: {} });
    return { frame, food, actor, actorId: receipt.actorId, status: status ?? null };
  };
}

function makeCompletionPort() {
  const receipts = [];
  const gaps = [];
  return {
    receipts,
    gaps,
    recordCompletion(receipt) {
      receipts.push(receipt);
      return { ok: true };
    },
    onGap(gap) {
      gaps.push(gap);
    },
  };
}

function stockRecipeIngredients(inventory, actorId, cooking, recipe, times = 1) {
  const counts = new Map();
  for (const rawId of recipe.ingredients) {
    const id = cooking.normalizeIngredientId(rawId) || rawId;
    counts.set(id, (counts.get(id) || 0) + times);
  }
  const batch = Array.from(counts.entries()).map(([itemId, quantity]) => ({ itemId, quantity }));
  const res = inventory.addItems(actorId, batch);
  assert.equal(res.ok, true, res.error || res.reason);
}

function captureCookingSnapshot(cooking) {
  return {
    cookedDishes: roundTrip(cooking.cookedDishes),
    companionTableAffinity: roundTrip(cooking.companionTableAffinity),
    culinaryXp: cooking.culinaryXp,
    chefXp: cooking.chefXp,
    culinaryLevel: cooking.culinaryLevel,
    chefLevel: cooking.chefLevel,
    banquetsAssembledCount: cooking.banquetsAssembledCount,
    activeMealBuff: roundTrip(cooking.activeMealBuff),
    lastBanquetResult: roundTrip(cooking.lastBanquetResult),
    dishSeq: cooking._dishSeq,
    domainCmdSeq: cooking._domainCmdSeq,
    receiptCount: cooking._consumptionReceipts.size,
  };
}

function makeHarness(
  t,
  {
    withInventory = true,
    withTransactions = false,
    withCooking = true,
    initialItems = [],
    initialBalancesGp = null,
    authority = null,
    totalGameSeconds = 100,
    actorId = 'ada',
    worldId = WORLD_ID,
    onFactHandler = null,
  } = {}
) {
  const clock = new WorldClock({ totalGameSeconds });
  const eventBus = new EventBus({ strictValidation: true });
  const removedEvents = [];
  eventBus.subscribe('inventory.items_removed', (ev) => removedEvents.push(ev));
  const facts = [];
  const onFact = (fact) => {
    if (typeof onFactHandler === 'function') onFactHandler(fact, facts);
    facts.push(fact);
  };
  const factContext = makeFactContext(clock, { worldId, authority: 'solo' });
  const completionPort = makeCompletionPort();
  const inventory = withInventory ? new InventoryService({ defaultMaxSlots: 24, eventBus }) : null;
  if (inventory) {
    inventory.ensureActor(actorId, initialItems);
  }
  const economy = withTransactions
    ? new EconomyLedger({
        clock: clock.asReadonly(),
        initialBalancesGp: initialBalancesGp ?? { [actorId]: 500, merchant_tavern: 1000 },
      })
    : null;
  const production =
    withTransactions && inventory ? new ProductionService({ inventoryService: inventory }) : null;
  const transactions =
    withTransactions && economy && inventory && production
      ? new TransactionCoordinator({
          economyLedger: economy,
          inventoryService: inventory,
          productionService: production,
        })
      : null;
  const cooking = withCooking
    ? new CookingSystemV10({
        worldClock: clock,
        inventoryService: inventory,
        productionService: production,
        actorId,
        worldId,
        completionPort,
        onFact,
        factContext,
      })
    : null;
  const dining = new DiningSessionCoordinator({
    worldClock: clock,
    inventoryService: inventory,
    cookingSystem: cooking,
    diningAuthority: authority,
    economyLedger: economy,
    transactionCoordinator: transactions,
    eventBus,
    onFact,
    factContext,
  });
  dining.registerDiningTableWithSeats({
    tableId: 'oak',
    position: { x: 0, y: 0, z: 0 },
    seatCount: 4,
    merchantId: 'merchant_tavern',
  });
  t.after(() => {
    dining.dispose();
    if (cooking) cooking.dispose();
    if (production) production.dispose();
    if (economy) economy.dispose();
    if (inventory) inventory.dispose();
    clock.dispose();
  });
  return {
    clock,
    eventBus,
    removedEvents,
    facts,
    onFact,
    factContext,
    completionPort,
    inventory,
    economy,
    production,
    transactions,
    cooking,
    dining,
  };
}

function makePortionAuthority(dishUid, { recipeId = SOUP_RECIPE_ID, foodItemId = SOUP_ITEM_ID, portions = 2 } = {}) {
  const tablePos = { x: 0, y: 0, z: 0 };
  const source = {
    dishUid,
    tableId: 'oak',
    ownerId: 'ada',
    servingSpec: { version: 1, recipeId, foodItemId, portions },
  };
  return {
    resolve: (uid) => (uid === dishUid ? source : null),
    hasRecipe: (id) => id === recipeId,
    hasItem: (id) => id === foodItemId,
    positionOf: () => tablePos,
    authorize: () => true,
  };
}

/* ============================================================================
 * 1. Empty-container and recipe-only rejection
 * ========================================================================== */

test('empty-container rejection: blocks recipe-only and forged requests with zero state, XP, receipt, or HUD mutation', (t) => {
  const portionAuth = makePortionAuthority('shared_standalone_1');
  const standalone = makeHarness(t, { withInventory: false, authority: portionAuth, totalGameSeconds: 120 });
  const { cooking, dining, facts, completionPort } = standalone;
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  const cookBefore = captureCookingSnapshot(cooking);
  const seqBefore = dining._servingSeq;

  // All 4 pre-Turn-22 empty-pouch legacy paths must reject under Turn 22 A13 / Turn 23 section 8.
  const serveByRecipe = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: MAIN_RECIPE_ID,
    commandId: 'cmd_empty_srv_recipe',
  });
  assert.equal(serveByRecipe.ok, false);
  assert.equal(serveByRecipe.code, 'DISH_NOT_FOUND');
  assert.equal(serveByRecipe.reason, 'dish_not_found');

  const serveWithIds = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_empty_ids',
    commandId: 'cmd_empty_ids',
  });
  assert.equal(serveWithIds.ok, false);
  assert.equal(serveWithIds.code, 'DISH_NOT_FOUND');
  assert.equal(serveWithIds.reason, 'dish_not_found');

  const banqEmpty = cooking.assembleThreeCourseBanquet({
    appetizerUid: SOUP_RECIPE_ID,
    mainCourseUid: MAIN_RECIPE_ID,
    dessertUid: DESSERT_RECIPE_ID,
  });
  assert.equal(banqEmpty.ok, false);
  assert.equal(banqEmpty.reason, 'dish_not_found');

  assert.equal(cooking.consumeMeal(SOUP_RECIPE_ID).reason, 'dish_not_found');
  assert.equal(cooking.consumeMeal(SOUP_ITEM_ID).reason, 'dish_not_found');
  assert.equal(cooking.consumeMeal(MAIN_RECIPE_ID, { actorId: 'ada', commandId: 'cmd_empty_eat' }).reason, 'dish_not_found');
  assert.equal(
    cooking.consumeMeal({ recipeId: SOUP_RECIPE_ID, buffEffects: { tempHp: 999 } }).reason,
    'dish_not_found'
  );
  assert.equal(
    cooking.consumeMeal({ uid: 'forged_uid', recipeId: SOUP_RECIPE_ID, buffEffects: { tempHp: 999 } }).reason,
    'dish_not_found'
  );
  assert.equal(
    cooking.consumeMeal(SOUP_RECIPE_ID, { alreadyConsumedFromInventory: true }).reason,
    'unverified_deduction'
  );
  assert.equal(
    cooking.assembleThreeCourseBanquet(
      { appetizerUid: SOUP_RECIPE_ID, mainCourseUid: MAIN_RECIPE_ID, dessertUid: DESSERT_RECIPE_ID },
      { alreadyConsumedFromInventory: true }
    ).reason,
    'unverified_deduction'
  );

  for (const extra of [
    { dishItemId: MAIN_ITEM_ID },
    { dishUid: 'missing_uid' },
    { instanceId: 'missing_inst' },
    {},
  ]) {
    const res = dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', ...extra });
    assert.equal(res.ok, false);
    assert.equal(res.code, 'DISH_NOT_FOUND');
  }

  assert.equal(dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_no_plate' }).code, 'NO_SERVED_MEAL');
  assert.equal(
    dining.consumePortion({ actorId: 'ada', commandId: 'cmd_noinv_portion', dishUid: 'shared_standalone_1', expectedRevision: 0 }).reason,
    'invalid_dish_source'
  );
  assert.equal(
    dining.orderTavernMeal({ actorId: 'ada', tableId: 'oak', recipeId: SOUP_RECIPE_ID, commandId: 'cmd_notx', unitPriceGp: 10 }).code,
    'TRANSACTION_ROLLED_BACK'
  );

  // Getters on request fields are rejected without invoking the accessor.
  let getterHits = 0;
  const getterServe = { actorId: 'ada', tableId: 'oak' };
  Object.defineProperty(getterServe, 'recipeId', {
    enumerable: true,
    get() {
      getterHits += 1;
      return SOUP_RECIPE_ID;
    },
  });
  assert.equal(dining.serveCookedDishFromInventory(getterServe).code, 'INVALID_REQUEST');

  const getterBanq = { mainCourseUid: MAIN_RECIPE_ID, dessertUid: DESSERT_RECIPE_ID };
  Object.defineProperty(getterBanq, 'appetizerUid', {
    enumerable: true,
    get() {
      getterHits += 1;
      return SOUP_RECIPE_ID;
    },
  });
  assert.equal(cooking.assembleThreeCourseBanquet(getterBanq).reason, 'invalid_command');

  const getterProj = {};
  Object.defineProperty(getterProj, 'actorId', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'ada';
    },
  });
  assert.equal(cooking.getMealProjection(getterProj).reason, 'invalid_input');
  assert.equal(dining.getMealProjection(getterProj).reason, 'invalid_input');
  assert.equal(getterHits, 0);

  assert.deepEqual(captureCookingSnapshot(cooking), cookBefore);
  assert.equal(dining._servingSeq, seqBefore);
  assert.equal(dining.getActiveSession('ada').currentServing, null);
  assert.equal(dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 0);
  assert.equal(cooking.getPartyMealModifiers().hasActiveMeal, false);
  const emptyProj = cooking.getMealProjection({ actorId: 'ada' });
  assert.equal(emptyProj.source, 'none');
  assert.equal(emptyProj.hud, null);
  assert.equal(emptyProj.combat, null);
  assert.strictEqual(emptyProj.travel, false);
  assert.deepEqual(dining.getMealProjection({ actorId: 'ada' }), emptyProj);
  assert.equal(facts.length, 0);
  assert.equal(completionPort.receipts.length, 0);
  assert.equal(completionPort.gaps.length, 0);

  // Two real dishes + one missing or forged third course reject without touching the two real dishes.
  cooking.cookedDishes.push(makeLegacyDish(SOUP_RECIPE, 'keep_soup'), makeLegacyDish(MAIN_RECIPE, 'keep_main'));
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: 'keep_soup',
      mainCourseUid: 'keep_main',
      dessertUid: DESSERT_RECIPE_ID,
    }).reason,
    'dish_not_found'
  );
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: 'keep_soup',
      mainCourseUid: 'keep_main',
      dessertUid: makeLegacyDish(DESSERT_RECIPE, 'forged_cake'),
    }).reason,
    'dish_not_found'
  );
  assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), ['keep_soup', 'keep_main']);
  assert.equal(cooking.chefXp, 0);

  // No cookingSystem and no inventoryService rejects cleanly.
  const bare = makeHarness(t, { withInventory: false, withCooking: false });
  assert.equal(bare.dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);
  assert.equal(
    bare.dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', recipeId: MAIN_RECIPE_ID }).code,
    'DISH_NOT_FOUND'
  );
  assert.equal(bare.dining.getMealProjection({ actorId: 'ada' }).source, 'none');

  // Authoritative inventory: empty for ada (while bob holds stock and ada holds an unrelated sword).
  const authH = makeHarness(t, {
    withInventory: true,
    withTransactions: true,
    initialItems: [{ itemId: 'iron_sword', quantity: 1 }],
  });
  authH.inventory.ensureActor('bob', [{ itemId: SOUP_ITEM_ID, quantity: 3 }]);
  assert.equal(authH.dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  const invBefore = roundTrip(authH.inventory.serialize());
  const revBefore = authH.inventory.getRevision();
  const balBeforeCp = authH.economy.getBalanceCp('ada');

  assert.equal(
    authH.dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', recipeId: SOUP_RECIPE_ID }).code,
    'MISSING_DISH_IN_INVENTORY'
  );
  assert.equal(authH.cooking.consumeMeal(SOUP_RECIPE_ID).reason, 'dish_not_found');
  assert.equal(authH.cooking.consumeMeal(SOUP_RECIPE_ID, { actorId: 'ada', commandId: 'cmd_auth_e' }).reason, 'dish_not_found');
  assert.equal(
    authH.cooking.assembleThreeCourseBanquet({
      appetizerUid: SOUP_RECIPE_ID,
      mainCourseUid: MAIN_RECIPE_ID,
      dessertUid: DESSERT_RECIPE_ID,
    }).reason,
    'dish_not_found'
  );
  assert.deepEqual(roundTrip(authH.inventory.serialize()), invBefore);
  assert.equal(authH.inventory.getRevision(), revBefore);
  assert.equal(authH.economy.getBalanceCp('ada'), balBeforeCp);
  assert.equal(authH.removedEvents.length, 0);
  assert.equal(authH.facts.length, 0);
  assert.equal(authH.completionPort.receipts.length, 0);
  assert.equal(authH.cooking.getMealProjection({ actorId: 'ada' }).source, 'none');
});

/* ============================================================================
 * 2. Standalone container deduction, loose-stack & cook-to-dine progression
 * ========================================================================== */

test('standalone container deduction and cook-to-dine verify UID, receipts, balance, XP, and HUD projection', (t) => {
  for (const order of ['hot_first', 'legacy_first']) {
    const hotSoupId = createInstanceId({ deterministicSeed: `t23_sa_hot_${order}` });
    const h = makeHarness(t, { withInventory: false, totalGameSeconds: 200 });
    const { cooking, dining, facts, completionPort } = h;
    const hotSoup = makeInstancedDish(SOUP_RECIPE, hotSoupId, 200);
    const legacySoup = makeLegacyDish(SOUP_RECIPE, `leg_soup_${order}`);
    cooking.cookedDishes.push(...(order === 'hot_first' ? [hotSoup, legacySoup] : [legacySoup, hotSoup]));
    assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

    // Serving by recipeId strictly picks the uninstanced entry and leaves hotSoupId intact.
    const srv = dining.serveCookedDishFromInventory({
      actorId: 'ada',
      tableId: 'oak',
      recipeId: SOUP_RECIPE_ID,
      servingId: `srv_${order}`,
      commandId: `cmd_srv_${order}`,
    });
    assert.equal(srv.ok, true, srv.reason);
    assert.equal(srv.dishUid, legacySoup.uid);
    assert.equal(srv.totalBillGp, 0);
    assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), [hotSoupId]);
    assert.equal(dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 1);

    // Second serve by recipeId with only hotSoupId left must reject.
    assert.equal(
      dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', recipeId: SOUP_RECIPE_ID }).code,
      'DISH_NOT_FOUND'
    );
    assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), [hotSoupId]);

    // Consuming emits frozen 8-field receipt + 1 meal.consumed fact + 0 completion receipts + 0 XP.
    const eat = dining.consumeServedMeal({ actorId: 'ada', commandId: `cmd_eat_${order}` });
    assert.equal(eat.ok, true, eat.reason);
    assertServingReceipt(eat.receipt, {
      actorId: 'ada',
      commandId: `cmd_eat_${order}`,
      dishUid: legacySoup.uid,
      recipeId: SOUP_RECIPE_ID,
      tableId: 'oak',
      remaining: 0,
      revision: 1,
      returnItemId: null,
    });
    assert.equal(facts.length, 1);
    assert.equal(completionPort.receipts.length, 0);
    assert.equal(cooking.chefXp, 0);
    assert.equal(cooking.culinaryXp, 0);
    assert.equal(dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 0);
    const proj = dining.getMealProjection({ actorId: 'ada' });
    assertDeepFrozen(proj);
    assert.equal(proj.source, 'committed');
    assert.strictEqual(proj.travel, false);
    assert.equal(proj.hud.dishUid, legacySoup.uid);
    assert.equal(proj.hud.recipeId, SOUP_RECIPE_ID);
    assert.equal(proj.hud.isThreeCourseBanquet, false);
    assert.ok(proj.combat && proj.combat.recipeId === SOUP_RECIPE_ID);
    assert.deepEqual(cooking.getMealProjection({ actorId: 'ada' }), proj);

    // Direct consumeMeal by recipeId rejects when only hotSoupId remains; explicit UID succeeds with warmth.
    assert.equal(cooking.consumeMeal(SOUP_RECIPE_ID).reason, 'dish_not_found');
    cooking.cookedDishes.push(makeLegacyDish(MAIN_RECIPE, `leg_main_${order}`));
    const directLeg = cooking.consumeMeal(MAIN_RECIPE_ID);
    assert.equal(directLeg.ok, true, directLeg.reason);
    assertServingReceipt(directLeg.receipt, {
      actorId: 'ada',
      dishUid: `leg_main_${order}`,
      recipeId: MAIN_RECIPE_ID,
      tableId: null,
      remaining: 0,
      revision: 1,
    });
    assert.equal(facts.length, 2);
    assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), [hotSoupId]);
    assert.equal(cooking.getMealProjection({ actorId: 'ada' }).hud.dishUid, `leg_main_${order}`);
    assert.equal(cooking.consumeMeal(MAIN_RECIPE_ID).reason, 'dish_not_found');

    const directHot = cooking.consumeMeal(hotSoupId, { actorId: 'ada', commandId: `cmd_hot_${order}` });
    assert.equal(directHot.ok, true, directHot.reason);
    assertServingReceipt(directHot.receipt, { dishUid: hotSoupId, recipeId: SOUP_RECIPE_ID });
    assert.equal(cooking.cookedDishes.length, 0);
    const hotProj = cooking.getMealProjection({ actorId: 'ada' });
    assert.equal(hotProj.source, 'committed');
    assert.equal(hotProj.travel, 'warmth');
    assert.equal(hotProj.hud.dishUid, hotSoupId);
    assert.equal(cooking.chefXp, 0);
    assert.equal(completionPort.receipts.length, 0);
  }

  // Standalone 3-course banquet deducts 3 real dishes, emits 3 receipts + 3 facts, grants chefXp, 0 completion receipts.
  const bH = makeHarness(t, { withInventory: false, totalGameSeconds: 250 });
  bH.cooking.cookedDishes.push(
    makeLegacyDish(SOUP_RECIPE, 'bq_s1'),
    makeLegacyDish(MAIN_RECIPE, 'bq_m1'),
    makeLegacyDish(DESSERT_RECIPE, 'bq_d1')
  );
  const bRes = bH.cooking.assembleThreeCourseBanquet(
    { appetizerUid: SOUP_RECIPE_ID, mainCourseUid: MAIN_RECIPE_ID, dessertUid: DESSERT_RECIPE_ID },
    { actorId: 'ada', commandId: 'cmd_sa_bq_1' }
  );
  assert.equal(bRes.ok, true, bRes.reason);
  assert.equal(bRes.receipts.length, 3);
  assert.deepEqual(
    bRes.receipts.map((r) => r.dishUid),
    ['bq_s1', 'bq_m1', 'bq_d1']
  );
  for (const r of bRes.receipts) assertServingReceipt(r, { actorId: 'ada', tableId: null });
  assert.equal(bH.cooking.cookedDishes.length, 0);
  assert.equal(bH.cooking.banquetsAssembledCount, 1);
  assert.ok(bRes.xpGained > 0);
  assert.equal(bH.cooking.chefXp, bRes.xpGained);
  assert.equal(bH.facts.length, 3);
  assert.equal(bH.completionPort.receipts.length, 0);
  const bProj = bH.cooking.getMealProjection({ actorId: 'ada' });
  assert.equal(bProj.source, 'committed');
  assert.equal(bProj.hud.isThreeCourseBanquet, true);
  assert.ok(bProj.combat.saveBonus >= 1);
  assert.equal(
    bH.cooking.assembleThreeCourseBanquet({
      appetizerUid: SOUP_RECIPE_ID,
      mainCourseUid: MAIN_RECIPE_ID,
      dessertUid: DESSERT_RECIPE_ID,
    }).reason,
    'dish_not_found'
  );
  assert.equal(bH.cooking.chefXp, bRes.xpGained);

  // Authoritative cook-to-dine + loose-stack + tavern purchase progression and balance separation.
  const full = makeHarness(t, {
    withInventory: true,
    withTransactions: true,
    totalGameSeconds: 300,
    initialItems: [{ itemId: SOUP_ITEM_ID, quantity: 2 }],
  });
  stockRecipeIngredients(full.inventory, 'ada', full.cooking, MAIN_RECIPE, 2);
  assert.equal(full.dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  const balStartCp = full.economy.getBalanceCp('ada');
  assert.equal(balStartCp, 50000);

  const cooked = full.cooking.cookByRecipe(MAIN_RECIPE_ID, {
    allowLocked: true,
    forcedD20: 18,
    commandId: 'cmd_cook_real_1',
  });
  assert.equal(cooked.ok, true, cooked.reason);
  const cookedInstId = cooked.dish.instanceId;
  assert.ok(cookedInstId);
  assert.ok(full.cooking.culinaryXp > 0);
  assert.ok(full.cooking.chefXp > 0);
  const xpAfterCook = { culinary: full.cooking.culinaryXp, chef: full.cooking.chefXp };
  assert.equal(full.completionPort.receipts.length, 1);
  assertCompletionReceipt(full.completionPort.receipts[0], {
    worldId: WORLD_ID,
    actorId: 'ada',
    commandId: 'cmd_cook_real_1',
    operation: 'cook_dish',
    stationId: 'station_campfire_hearth',
  });
  const hearthStation = full.production.getStation('station_campfire_hearth');
  assert.equal(hearthStation.domain, 'cooking');
  assert.equal(
    professionCatalog.resolve({
      source: 'production_domain',
      id: hearthStation.domain,
      operation: 'cook_dish',
      stationId: 'station_campfire_hearth',
    }).professionId,
    'cooking'
  );
  assert.equal(full.economy.getBalanceCp('ada'), balStartCp);

  // Serve and consume the cooked instanced dish: 0 extra completion receipts, 0 extra XP.
  const srvCooked = full.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    dishUid: cookedInstId,
    commandId: 'cmd_srv_cooked_1',
  });
  assert.equal(srvCooked.ok, true, srvCooked.reason);
  assert.equal(full.inventory.getEntryByInstanceId('ada', cookedInstId), null);
  assert.equal(full.cooking.cookedDishes.length, 0);
  const eatCooked = full.dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_cooked_1' });
  assert.equal(eatCooked.ok, true, eatCooked.reason);
  assertServingReceipt(eatCooked.receipt, { dishUid: cookedInstId, recipeId: MAIN_RECIPE_ID });
  assert.equal(full.completionPort.receipts.length, 1);
  assert.equal(full.cooking.culinaryXp, xpAfterCook.culinary);
  assert.equal(full.cooking.chefXp, xpAfterCook.chef);
  assert.equal(full.cooking.getMealProjection({ actorId: 'ada' }).hud.dishUid, cookedInstId);

  // Loose uninstanced stack with empty pouch deducts once and never double-deducts or reheats.
  const srvLoose = full.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_loose_1',
    commandId: 'cmd_srv_loose_1',
  });
  assert.equal(srvLoose.ok, true, srvLoose.reason);
  assert.equal(full.inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
  const revAfterLooseServe = full.inventory.getRevision();
  const eatLoose = full.dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_loose_1' });
  assert.equal(eatLoose.ok, true, eatLoose.reason);
  assert.equal(full.inventory.getRevision(), revAfterLooseServe);
  assert.equal(full.inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
  const looseProj = full.dining.getMealProjection({ actorId: 'ada' });
  assert.equal(looseProj.source, 'committed');
  assert.equal(looseProj.hud.dishUid, 'srv_loose_1');
  assert.strictEqual(looseProj.travel, false);

  // Paid tavern meal deducts copper balance only and leaves loose inventory untouched.
  const tav = full.dining.orderTavernMeal({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    commandId: 'cmd_tav_paid_1',
    unitPriceGp: 15,
  });
  assert.equal(tav.ok, true, tav.reason);
  assert.equal(full.economy.getBalanceCp('ada'), balStartCp - 1500);
  assert.equal(full.inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
  const eatTav = full.dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_tav_eat_1' });
  assert.equal(eatTav.ok, true, eatTav.reason);
  assert.equal(full.economy.getBalanceCp('ada'), balStartCp - 1500);
  assert.equal(full.completionPort.receipts.length, 1);
  assert.equal(full.dining.getMealProjection({ actorId: 'ada' }).source, 'committed');
});

/* ============================================================================
 * 3. Duplicate commands, idempotent replay, and cross-command conflict
 * ========================================================================== */

test('duplicate commands: replay returns cached receipt with zero extra deduction or XP, conflicts reject', (t) => {
  const sa = makeHarness(t, { withInventory: false, totalGameSeconds: 150 });
  const { cooking, dining, facts, completionPort } = sa;
  cooking.cookedDishes.push(
    makeLegacyDish(MAIN_RECIPE, 'm_1'),
    makeLegacyDish(MAIN_RECIPE, 'm_2'),
    makeLegacyDish(SOUP_RECIPE, 's_1'),
    makeLegacyDish(SOUP_RECIPE, 's_2')
  );
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  // In-memory serve replay with identical payload keeps m_2 untouched.
  const s1 = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: MAIN_RECIPE_ID,
    servingId: 'srv_dup_1',
    commandId: 'cmd_dup_1',
  });
  assert.equal(s1.ok, true, s1.reason);
  assert.equal(s1.dishUid, 'm_1');
  const s1Replay = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: MAIN_RECIPE_ID,
    servingId: 'srv_dup_1',
    commandId: 'cmd_dup_1',
  });
  assert.equal(s1Replay.ok, true);
  assert.equal(s1Replay.idempotentReplay, true);
  assert.equal(s1Replay.dishUid, 'm_1');
  assert.equal(cooking.cookedDishes.length, 3);
  assert.equal(dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 1);

  // Conflicting serve replays on commandId or servingId reject without touching pouch.
  for (const bad of [
    { actorId: 'ada', tableId: 'oak', recipeId: SOUP_RECIPE_ID, commandId: 'cmd_dup_1' },
    { actorId: 'ada', tableId: 'oak', dishUid: 'm_2', commandId: 'cmd_dup_1' },
    { actorId: 'ada', tableId: 'other', recipeId: MAIN_RECIPE_ID, commandId: 'cmd_dup_1' },
    { actorId: 'bob', tableId: 'oak', recipeId: MAIN_RECIPE_ID, commandId: 'cmd_dup_1' },
    { actorId: 'ada', tableId: 'oak', dishUid: 'm_2', servingId: 'srv_dup_1', commandId: 'cmd_dup_other' },
  ]) {
    const res = dining.serveCookedDishFromInventory(bad);
    assert.equal(res.ok, false);
    assert.equal(res.code, 'COMMAND_CONFLICT');
    assert.equal(res.reason, 'command_conflict');
  }
  assert.equal(cooking.cookedDishes.length, 3);

  // consumeServedMeal replay returns original receipt; re-injecting currentServing rejects.
  const servedSnap = roundTrip(dining.getActiveSession('ada').currentServing);
  const e1 = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_dup_1' });
  assert.equal(e1.ok, true, e1.reason);
  const e1Replay = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_dup_1' });
  assert.equal(e1Replay.ok, true);
  assert.equal(e1Replay.idempotentReplay, true);
  assert.deepEqual(e1Replay.receipt, e1.receipt);
  assert.equal(facts.length, 1);

  dining.getActiveSession('ada').currentServing = servedSnap;
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_dup_2' }).reason,
    'serving_already_redeemed'
  );
  dining.getActiveSession('ada').currentServing = null;

  // Direct consumeMeal replay by exact dishUid is idempotent; different dishUid conflicts.
  const c1 = cooking.consumeMeal('m_2', { actorId: 'ada', commandId: 'cmd_cm_1' });
  assert.equal(c1.ok, true, c1.reason);
  const c1Replay = cooking.consumeMeal('m_2', { actorId: 'ada', commandId: 'cmd_cm_1' });
  assert.equal(c1Replay.ok, true);
  assert.equal(c1Replay.idempotentReplay, true);
  assert.deepEqual(c1Replay.receipt, c1.receipt);
  assert.equal(facts.length, 2);
  assert.equal(cooking.consumeMeal('s_1', { actorId: 'ada', commandId: 'cmd_cm_1' }).reason, 'command_conflict');
  assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), ['s_1', 's_2']);

  // Duplicate course instance in banquet is rejected.
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: 's_1',
      mainCourseUid: 's_1',
      dessertUid: 's_2',
    }).reason,
    'duplicate_dish_instance'
  );

  // Banquet replay (by exact UIDs and by matching recipeIds) grants 0 extra XP and preserves spare set.
  cooking.cookedDishes.push(
    makeLegacyDish(MAIN_RECIPE, 'bm_1'),
    makeLegacyDish(DESSERT_RECIPE, 'bd_1'),
    makeLegacyDish(MAIN_RECIPE, 'bm_2'),
    makeLegacyDish(DESSERT_RECIPE, 'bd_2')
  );
  const b1 = cooking.assembleThreeCourseBanquet(
    { appetizerUid: 's_1', mainCourseUid: 'bm_1', dessertUid: 'bd_1' },
    { actorId: 'ada', commandId: 'cmd_bq_dup_1' }
  );
  assert.equal(b1.ok, true, b1.reason);
  const xpAfterB1 = cooking.chefXp;
  const factsAfterB1 = facts.length;

  const b1UidReplay = cooking.assembleThreeCourseBanquet(
    { appetizerUid: 's_1', mainCourseUid: 'bm_1', dessertUid: 'bd_1' },
    { actorId: 'ada', commandId: 'cmd_bq_dup_1' }
  );
  assert.equal(b1UidReplay.ok, true);
  assert.equal(b1UidReplay.idempotentReplay, true);
  assert.equal(b1UidReplay.xpGained, 0);
  assert.deepEqual(b1UidReplay.receipts, b1.receipts);

  const b1RecipeReplay = cooking.assembleThreeCourseBanquet(
    { appetizerUid: SOUP_RECIPE_ID, mainCourseUid: MAIN_RECIPE_ID, dessertUid: DESSERT_RECIPE_ID },
    { actorId: 'ada', commandId: 'cmd_bq_dup_1' }
  );
  assert.equal(b1RecipeReplay.ok, true);
  assert.equal(b1RecipeReplay.idempotentReplay, true);
  assert.equal(b1RecipeReplay.xpGained, 0);
  assert.deepEqual(b1RecipeReplay.receipts, b1.receipts);
  assert.equal(cooking.chefXp, xpAfterB1);
  assert.equal(cooking.banquetsAssembledCount, 1);
  assert.equal(facts.length, factsAfterB1);
  assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), ['s_2', 'bm_2', 'bd_2']);

  // Conflicting banquet commandId and cross-collisions between single meal and banquet reject.
  assert.equal(
    cooking.assembleThreeCourseBanquet(
      { appetizerUid: 's_2', mainCourseUid: 'bm_1', dessertUid: 'bd_1' },
      { actorId: 'ada', commandId: 'cmd_bq_dup_1' }
    ).reason,
    'command_conflict'
  );
  assert.equal(
    cooking.assembleThreeCourseBanquet(
      { appetizerUid: 's_2', mainCourseUid: 'bm_2', dessertUid: 'bd_2' },
      { actorId: 'ada', commandId: 'cmd_cm_1' }
    ).reason,
    'command_conflict'
  );
  assert.equal(
    cooking.consumeMeal('s_2', { actorId: 'ada', commandId: 'cmd_bq_dup_1' }).reason,
    'command_conflict'
  );
  assert.equal(completionPort.receipts.length, 0);

  // Authoritative tavern replay, serve-vs-tavern conflict, portion replay, loose-pouch replay, and cook replay.
  const sharedUid = 'shared_dup_1';
  const auth = makePortionAuthority(sharedUid);
  const ah = makeHarness(t, {
    withInventory: true,
    withTransactions: true,
    authority: auth,
    initialItems: [
      { itemId: SOUP_ITEM_ID, quantity: 2 },
      { itemId: MAIN_ITEM_ID, quantity: 2 },
    ],
  });
  stockRecipeIngredients(ah.inventory, 'ada', ah.cooking, MAIN_RECIPE, 2);
  ah.cooking.cookedDishes.push(makeLegacyDish(SOUP_RECIPE, sharedUid), makeLegacyDish(MAIN_RECIPE, 'inv_leg_1'));
  assert.equal(ah.dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  const t1 = ah.dining.orderTavernMeal({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    commandId: 'cmd_tav_dup',
    unitPriceGp: 15,
  });
  assert.equal(t1.ok, true, t1.reason);
  const t1Replay = ah.dining.orderTavernMeal({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    commandId: 'cmd_tav_dup',
    unitPriceGp: 15,
  });
  assert.equal(t1Replay.ok, true);
  assert.equal(t1Replay.idempotentReplay, true);
  assert.equal(ah.economy.getBalanceCp('ada'), 48500);
  assert.equal(
    ah.dining.serveCookedDishFromInventory({
      actorId: 'ada',
      tableId: 'oak',
      recipeId: MAIN_RECIPE_ID,
      commandId: 'cmd_tav_dup',
    }).reason,
    'command_conflict'
  );
  assert.equal(ah.inventory.getItemCount('ada', { itemId: MAIN_ITEM_ID, uninstancedOnly: true }), 2);

  // Portion replay and stale expectedRevision.
  const p1 = ah.dining.consumePortion({ actorId: 'ada', commandId: 'cmd_p_1', dishUid: sharedUid, expectedRevision: 0 });
  assert.equal(p1.ok, true, p1.reason);
  const revAfterP1 = ah.inventory.getRevision();
  const p1Replay = ah.dining.consumePortion({ actorId: 'ada', commandId: 'cmd_p_1', dishUid: sharedUid, expectedRevision: 0 });
  assert.equal(p1Replay.idempotentReplay, true);
  assert.deepEqual(p1Replay.receipt, p1.receipt);
  assert.equal(ah.inventory.getRevision(), revAfterP1);
  assert.equal(
    ah.dining.consumePortion({ actorId: 'ada', commandId: 'cmd_p_stale', dishUid: sharedUid, expectedRevision: 0 }).ok,
    false
  );

  // Authoritative uninstanced pouch dish with explicit commandId replays without deducting re-added stock.
  const il1 = ah.cooking.consumeMeal('inv_leg_1', { actorId: 'ada', commandId: 'cmd_il_1' });
  assert.equal(il1.ok, true, il1.reason);
  assert.equal(ah.inventory.getItemCount('ada', { itemId: MAIN_ITEM_ID, uninstancedOnly: true }), 1);
  const il1Replay = ah.cooking.consumeMeal('inv_leg_1', { actorId: 'ada', commandId: 'cmd_il_1' });
  assert.equal(il1Replay.ok, true);
  assert.equal(il1Replay.idempotentReplay, true);
  assert.equal(ah.inventory.getItemCount('ada', { itemId: MAIN_ITEM_ID, uninstancedOnly: true }), 1);

  // cookByRecipe replay yields zero extra XP and zero duplicate completion receipt.
  const ck1 = ah.cooking.cookByRecipe(MAIN_RECIPE_ID, { allowLocked: true, forcedD20: 18, commandId: 'cmd_ck_dup' });
  assert.equal(ck1.ok, true, ck1.reason);
  const ckXp = ah.cooking.culinaryXp;
  const ck1Replay = ah.cooking.cookByRecipe(MAIN_RECIPE_ID, { allowLocked: true, forcedD20: 18, commandId: 'cmd_ck_dup' });
  assert.equal(ck1Replay.ok, true);
  assert.equal(ah.cooking.culinaryXp, ckXp);
  assert.equal(ah.completionPort.receipts.length, 1);
});

/* ============================================================================
 * 4. Authoritative inventory vs pouch conflict and isolation
 * ========================================================================== */

test('inventory conflicts: ghost pouch, instanced-only mismatch, wrong itemId, ambiguity, rebind, and portion lock reject', (t) => {
  const hotSoupId = createInstanceId({ deterministicSeed: 't23_cf_hot_soup' });
  const missingInstId = createInstanceId({ deterministicSeed: 't23_cf_missing_inst' });
  const swordId = createInstanceId({ deterministicSeed: 't23_cf_sword' });
  const sharedId = createInstanceId({ deterministicSeed: 't23_cf_shared' });
  const mainId = createInstanceId({ deterministicSeed: 't23_cf_main' });

  const h = makeHarness(t, {
    withInventory: true,
    authority: makePortionAuthority(sharedId),
    initialItems: [
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotSoupId },
      { itemId: 'iron_sword', quantity: 1, instanceId: swordId },
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: sharedId },
      { itemId: MAIN_ITEM_ID, quantity: 1, instanceId: mainId },
      { itemId: DESSERT_ITEM_ID, quantity: 1 },
    ],
  });
  const { inventory, cooking, dining, removedEvents, facts } = h;
  inventory.ensureActor('bob', [{ itemId: SOUP_ITEM_ID, quantity: 5 }]);

  cooking.cookedDishes.push(
    makeLegacyDish(SOUP_RECIPE, 'ghost_uninst_soup'),
    makeInstancedDish(SOUP_RECIPE, missingInstId),
    makeInstancedDish(SOUP_RECIPE, swordId, 100, { uid: 'tampered_sword_dish' }),
    makeInstancedDish(DESSERT_RECIPE, 'inst_cake_no_slot', 100),
    makeInstancedDish(SOUP_RECIPE, hotSoupId),
    makeInstancedDish(SOUP_RECIPE, sharedId),
    makeInstancedDish(MAIN_RECIPE, mainId)
  );
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  const invBefore = roundTrip(inventory.serialize());
  const pouchBefore = cooking.cookedDishes.map((d) => d.uid);
  const revBefore = inventory.getRevision();

  // Uninstanced pouch dish with only hotSoupId in inventory rejects (never burns instanced dish).
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: 'ghost_uninst_soup' }).code,
    'MISSING_DISH_IN_INVENTORY'
  );
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', recipeId: SOUP_RECIPE_ID }).code,
    'MISSING_DISH_IN_INVENTORY'
  );
  assert.equal(cooking.consumeMeal('ghost_uninst_soup').reason, 'dish_not_found');
  assert.equal(cooking.consumeMeal(SOUP_RECIPE_ID).reason, 'dish_not_found');

  // Instanced pouch dish missing from inventory, or mapped to iron_sword, or with only loose stack in inventory.
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: missingInstId }).code,
    'MISSING_DISH_IN_INVENTORY'
  );
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: 'tampered_sword_dish' }).code,
    'MISSING_DISH_IN_INVENTORY'
  );
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', instanceId: swordId }).code,
    'MISSING_DISH_IN_INVENTORY'
  );
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: 'inst_cake_no_slot' }).code,
    'MISSING_DISH_IN_INVENTORY'
  );
  assert.equal(cooking.consumeMeal(missingInstId).reason, 'dish_not_found');
  assert.equal(cooking.consumeMeal('tampered_sword_dish').reason, 'dish_not_found');
  assert.equal(cooking.consumeMeal('inst_cake_no_slot').reason, 'dish_not_found');

  // Banquet with 2 valid backed dishes + 1 ghost dish rejects atomically.
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: 'ghost_uninst_soup',
      mainCourseUid: mainId,
      dessertUid: DESSERT_RECIPE_ID,
    }).reason,
    'dish_not_found'
  );

  // Secondary identifier narrowing conflicts.
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: hotSoupId, recipeId: ALT_SOUP_RECIPE_ID }).code,
    'DISH_MISMATCH'
  );
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: hotSoupId, dishItemId: MAIN_ITEM_ID }).code,
    'DISH_MISMATCH'
  );
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: hotSoupId, uninstancedOnly: true }).code,
    'DISH_MISMATCH'
  );
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', instanceId: hotSoupId, uninstancedOnly: true }).code,
    'INVALID_REQUEST'
  );

  // Portion-bound dish cannot be bypassed via direct serve, consumeMeal, or banquet.
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: sharedId }).reason,
    'portion_command_required'
  );
  assert.equal(cooking.consumeMeal(sharedId).reason, 'portion_command_required');
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: sharedId,
      mainCourseUid: mainId,
      dessertUid: DESSERT_RECIPE_ID,
    }).reason,
    'portion_command_required'
  );

  // Loose stack in inventory with empty matching pouch rejects explicit-commandId consumeMeal by recipeId.
  assert.equal(
    cooking.consumeMeal(DESSERT_RECIPE_ID, { actorId: 'ada', commandId: 'cmd_loose_explicit' }).reason,
    'dish_not_found'
  );

  assert.deepEqual(roundTrip(inventory.serialize()), invBefore);
  assert.equal(inventory.getRevision(), revBefore);
  assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), pouchBefore);
  assert.equal(removedEvents.length, 0);
  assert.equal(facts.length, 0);
  assert.equal(cooking.chefXp, 0);
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).source, 'none');

  // Duplicate UID in pouch is rejected as ambiguous_dish without debiting inventory.
  const ambH = makeHarness(t, {
    withInventory: true,
    initialItems: [{ itemId: SOUP_ITEM_ID, quantity: 2 }],
  });
  ambH.cooking.cookedDishes.push(
    makeLegacyDish(SOUP_RECIPE, 'dup_uid'),
    makeLegacyDish(SOUP_RECIPE, 'dup_uid'),
    makeLegacyDish(MAIN_RECIPE, 'amb_main'),
    makeLegacyDish(DESSERT_RECIPE, 'amb_cake')
  );
  assert.equal(ambH.dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);
  assert.equal(
    ambH.dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: 'dup_uid' }).reason,
    'ambiguous_dish'
  );
  assert.equal(ambH.cooking.consumeMeal('dup_uid').reason, 'ambiguous_dish');
  assert.equal(
    ambH.cooking.assembleThreeCourseBanquet({
      appetizerUid: 'dup_uid',
      mainCourseUid: 'amb_main',
      dessertUid: 'amb_cake',
    }).reason,
    'ambiguous_dish'
  );
  assert.equal(ambH.inventory.getItemCount('ada', SOUP_ITEM_ID), 2);

  // Both slot orders preserve the hot instanced dish when serving an uninstanced stack.
  for (const order of ['instanced_first', 'legacy_first']) {
    const hId = createInstanceId({ deterministicSeed: `t23_slot_${order}` });
    const inst = { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hId };
    const loose = { itemId: SOUP_ITEM_ID, quantity: 1 };
    const sh = makeHarness(t, {
      withInventory: true,
      initialItems: order === 'instanced_first' ? [inst, loose] : [loose, inst],
    });
    assert.equal(sh.dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);
    const srv = sh.dining.serveCookedDishFromInventory({
      actorId: 'ada',
      tableId: 'oak',
      recipeId: SOUP_RECIPE_ID,
      commandId: `cmd_slot_${order}`,
    });
    assert.equal(srv.ok, true, srv.reason);
    assert.ok(sh.inventory.getEntryByInstanceId('ada', hId));
    assert.equal(sh.inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 0);

    // Rebinding inventoryService invalidates the pending legacy serving voucher.
    const otherInv = new InventoryService({ defaultMaxSlots: 8 });
    t.after(() => otherInv.dispose());
    otherInv.ensureActor('ada', []);
    sh.dining.bindServices({ inventoryService: otherInv });
    assert.equal(
      sh.dining.consumeServedMeal({ actorId: 'ada', commandId: `cmd_slot_eat_${order}` }).reason,
      'unverified_deduction'
    );
    assert.equal(sh.dining.getMealProjection({ actorId: 'ada' }).source, 'none');
  }
});

/* ============================================================================
 * 5. Atomic failure rollback and retry
 * ========================================================================== */

test('failure rollback: plating, consume, banquet XP, removeItems mismatch, portion, and tavern failures roll back cleanly', (t) => {
  // 5a. Standalone serve plating throw with autoSeat rolls back table, seat, seq, and pouch; retry succeeds.
  const sa = makeHarness(t, { withInventory: false, totalGameSeconds: 180 });
  sa.cooking.cookedDishes.push(makeLegacyDish(MAIN_RECIPE, 'sa_rb_main'));
  const origServe3D = sa.dining.platingDirector.serveOrderOntoDiningTable3D.bind(sa.dining.platingDirector);
  sa.dining.platingDirector.serveOrderOntoDiningTable3D = () => {
    throw new Error('sa_plating_boom');
  };
  const saSeqBefore = sa.dining._servingSeq;
  const saServeFail = sa.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'temp_camp',
    recipeId: MAIN_RECIPE_ID,
    autoSeat: true,
    commandId: 'cmd_sa_rb_srv',
  });
  sa.dining.platingDirector.serveOrderOntoDiningTable3D = origServe3D;
  assert.equal(saServeFail.ok, false);
  assert.equal(saServeFail.reason, 'plating_failed');
  assert.equal(sa.dining.getActiveSession('ada'), null);
  assert.equal(sa.dining.getTable('temp_camp'), null);
  assert.equal(sa.dining._servingSeq, saSeqBefore);
  assert.equal(sa.dining._receiptsByCommandId.has('cmd_sa_rb_srv'), false);
  assert.deepEqual(sa.cooking.cookedDishes.map((d) => d.uid), ['sa_rb_main']);

  const saServeRetry = sa.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: MAIN_RECIPE_ID,
    autoSeat: true,
    commandId: 'cmd_sa_rb_srv',
  });
  assert.equal(saServeRetry.ok, true, saServeRetry.reason);

  // 5b. Standalone consumeServedMeal throw restores prior projection and allows retry.
  const origConsume = sa.cooking.consumeMeal.bind(sa.cooking);
  sa.cooking.consumeMeal = () => {
    throw new Error('sa_eat_boom');
  };
  const saEatFail = sa.dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_sa_rb_eat' });
  sa.cooking.consumeMeal = origConsume;
  assert.equal(saEatFail.ok, false);
  assert.equal(saEatFail.reason, 'transaction_failed');
  assert.ok(sa.dining.getActiveSession('ada').currentServing);
  assert.equal(sa.cooking.getMealProjection({ actorId: 'ada' }).source, 'none');
  assert.equal(sa.facts.length, 0);

  const saEatRetry = sa.dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_sa_rb_eat' });
  assert.equal(saEatRetry.ok, true, saEatRetry.reason);
  assert.equal(sa.cooking.getMealProjection({ actorId: 'ada' }).hud.dishUid, 'sa_rb_main');
  assert.equal(sa.facts.length, 1);

  // 5c. Standalone banquet addChefXp throw rolls back all 3 dishes, XP, count, receipts, and prior HUD projection.
  sa.cooking.cookedDishes.push(
    makeLegacyDish(SOUP_RECIPE, 'sa_bq_s'),
    makeLegacyDish(MAIN_RECIPE, 'sa_bq_m'),
    makeLegacyDish(DESSERT_RECIPE, 'sa_bq_d')
  );
  const saBeforeBq = captureCookingSnapshot(sa.cooking);
  const origAddXp = sa.cooking.addChefXp.bind(sa.cooking);
  sa.cooking.addChefXp = () => {
    throw new Error('sa_xp_boom');
  };
  const saBqFail = sa.cooking.assembleThreeCourseBanquet(
    { appetizerUid: SOUP_RECIPE_ID, mainCourseUid: MAIN_RECIPE_ID, dessertUid: DESSERT_RECIPE_ID },
    { actorId: 'ada', commandId: 'cmd_sa_bq_rb' }
  );
  sa.cooking.addChefXp = origAddXp;
  assert.equal(saBqFail.ok, false);
  assert.equal(saBqFail.reason, 'transaction_failed');
  assert.deepEqual(captureCookingSnapshot(sa.cooking), saBeforeBq);
  assert.equal(sa.cooking.getMealProjection({ actorId: 'ada' }).hud.dishUid, 'sa_rb_main');
  assert.equal(sa.facts.length, 1);

  const saBqRetry = sa.cooking.assembleThreeCourseBanquet(
    { appetizerUid: SOUP_RECIPE_ID, mainCourseUid: MAIN_RECIPE_ID, dessertUid: DESSERT_RECIPE_ID },
    { actorId: 'ada', commandId: 'cmd_sa_bq_rb' }
  );
  assert.equal(saBqRetry.ok, true, saBqRetry.reason);
  assert.equal(sa.cooking.banquetsAssembledCount, 1);
  assert.equal(sa.cooking.chefXp, saBqRetry.xpGained);
  assert.equal(sa.facts.length, 4);

  // 5d. Authoritative serve plating throw, removeItems mismatch, and registerLegacyServing failure.
  const hotId = createInstanceId({ deterministicSeed: 't23_rb_hot' });
  const sharedId = createInstanceId({ deterministicSeed: 't23_rb_shared' });
  let throwOnFact = false;
  const ah = makeHarness(t, {
    withInventory: true,
    withTransactions: true,
    authority: makePortionAuthority(sharedId),
    initialBalancesGp: { ada: 10, merchant_tavern: 1000 },
    initialItems: [
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotId },
      { itemId: SOUP_ITEM_ID, quantity: 2 },
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: sharedId },
    ],
    onFactHandler: () => {
      if (throwOnFact) throw new Error('sink_boom');
    },
  });
  ah.cooking.cookedDishes.push(makeInstancedDish(SOUP_RECIPE, hotId), makeInstancedDish(SOUP_RECIPE, sharedId));
  assert.equal(ah.dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  const invBefore = roundTrip(ah.inventory.serialize());
  const revBefore = ah.inventory.getRevision();

  // Plating throw on loose stack rolls back inventory revision, slot order, and events.
  const ahOrigServe = ah.dining.platingDirector.serveOrderOntoDiningTable3D.bind(ah.dining.platingDirector);
  ah.dining.platingDirector.serveOrderOntoDiningTable3D = () => {
    throw new Error('ah_plate_boom');
  };
  const ahPlateFail = ah.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_ah_rb',
    commandId: 'cmd_ah_rb',
  });
  ah.dining.platingDirector.serveOrderOntoDiningTable3D = ahOrigServe;
  assert.equal(ahPlateFail.ok, false);
  assert.equal(ahPlateFail.reason, 'plating_failed');
  assert.deepEqual(roundTrip(ah.inventory.serialize()), invBefore);
  assert.equal(ah.inventory.getRevision(), revBefore);
  assert.equal(ah.removedEvents.length, 0);

  // Stubbed removeItems claiming to remove hotId instead of uninstanced triggers verifyRemovedDishSpec rollback.
  const origRemove = ah.inventory.removeItems.bind(ah.inventory);
  ah.inventory.removeItems = () => ({
    ok: true,
    committedRevision: revBefore + 1,
    removedEntries: [{ id: SOUP_ITEM_ID, quantity: 1, instanceId: hotId }],
    events: [{ type: 'inventory.items_removed' }],
  });
  const mismatchServe = ah.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    commandId: 'cmd_ah_mismatch',
  });
  ah.inventory.removeItems = origRemove;
  assert.equal(mismatchServe.ok, false);
  assert.equal(mismatchServe.code, 'MISSING_DISH_IN_INVENTORY');
  assert.deepEqual(roundTrip(ah.inventory.serialize()), invBefore);
  assert.equal(ah.inventory.getRevision(), revBefore);
  assert.equal(ah.removedEvents.length, 0);

  // Colliding legacy serving voucher registered on another bridge forces registerLegacyServing failure and rollback.
  const otherBridge = createDiningServingBridge(ah.cooking);
  t.after(() => otherBridge.release());
  const regHandle = otherBridge.registerLegacyServing({
    servingId: 'srv_ah_reg_collide',
    redemptionKey: 'single:srv_ah_reg_collide',
    actorId: 'ada',
    recipeId: SOUP_RECIPE_ID,
    itemId: SOUP_ITEM_ID,
    uninstancedOnly: true,
    quantity: 1,
    slotIndex: 1,
    inventoryRevision: revBefore + 1,
    inventoryCommandId: null,
    inventoryRef: ah.inventory,
  });
  assert.ok(regHandle);
  const regFail = ah.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_ah_reg_collide',
    commandId: 'cmd_ah_reg_fail',
  });
  otherBridge.release();
  assert.equal(regFail.ok, false);
  assert.equal(regFail.reason, 'unverified_deduction');
  assert.deepEqual(roundTrip(ah.inventory.serialize()), invBefore);
  assert.equal(ah.inventory.getRevision(), revBefore);
  assert.equal(ah.removedEvents.length, 0);

  // 5e. Authoritative consumeMeal throw inside receipt write rolls back inventory, pouch, and active projection.
  const origSet = ah.cooking._consumptionReceipts.set.bind(ah.cooking._consumptionReceipts);
  ah.cooking._consumptionReceipts.set = () => {
    throw new Error('receipt_map_boom');
  };
  const cmFail = ah.cooking.consumeMeal(hotId, { actorId: 'ada', commandId: 'cmd_cm_rb' });
  ah.cooking._consumptionReceipts.set = origSet;
  assert.equal(cmFail.ok, false);
  assert.equal(cmFail.reason, 'transaction_failed');
  assert.deepEqual(roundTrip(ah.inventory.serialize()), invBefore);
  assert.equal(ah.inventory.getRevision(), revBefore);
  assert.deepEqual(ah.cooking.cookedDishes.map((d) => d.uid), [hotId, sharedId]);
  assert.equal(ah.cooking.getMealProjection({ actorId: 'ada' }).source, 'none');
  assert.equal(ah.removedEvents.length, 0);
  assert.equal(ah.facts.length, 0);

  // 5f. Authoritative consumePortion throw rolls back inventory, pouch, and servingState; retry succeeds.
  const ahOrigConsume = ah.cooking.consumeMeal.bind(ah.cooking);
  ah.cooking.consumeMeal = () => {
    throw new Error('portion_boom');
  };
  const pFail = ah.dining.consumePortion({ actorId: 'ada', commandId: 'cmd_p_rb', dishUid: sharedId, expectedRevision: 0 });
  ah.cooking.consumeMeal = ahOrigConsume;
  assert.equal(pFail.ok, false);
  assert.equal(pFail.reason, 'transaction_failed');
  assert.equal(ah.dining.servingState(sharedId), null);
  assert.deepEqual(roundTrip(ah.inventory.serialize()), invBefore);
  assert.equal(ah.removedEvents.length, 0);
  assert.equal(ah.facts.length, 0);

  const pOk = ah.dining.consumePortion({ actorId: 'ada', commandId: 'cmd_p_rb', dishUid: sharedId, expectedRevision: 0 });
  assert.equal(pOk.ok, true, pOk.reason);
  assert.equal(ah.inventory.getEntryByInstanceId('ada', sharedId), null);
  assert.equal(ah.facts.length, 1);

  // 5g. Tavern purchase with insufficient balance leaves copper balance, inventory, plating, and HUD intact.
  const invBeforeTav = roundTrip(ah.inventory.serialize());
  const tavFail = ah.dining.orderTavernMeal({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    commandId: 'cmd_tav_poor',
    unitPriceGp: 25,
  });
  assert.equal(tavFail.ok, false);
  assert.equal(ah.economy.getBalanceCp('ada'), 1000);
  assert.equal(ah.economy.getBalanceCp('merchant_tavern'), 100000);
  assert.equal(ah.dining.getActiveSession('ada').currentServing, null);
  assert.equal(ah.dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 0);
  assert.deepEqual(roundTrip(ah.inventory.serialize()), invBeforeTav);

  // 5h. Post-commit onFact subscriber throw sets projectionFailed without rolling back the meal.
  const srvHot = ah.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    dishUid: hotId,
    commandId: 'cmd_srv_hot_sink',
  });
  assert.equal(srvHot.ok, true, srvHot.reason);
  throwOnFact = true;
  const eatHotSink = ah.dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_hot_sink' });
  throwOnFact = false;
  assert.equal(eatHotSink.ok, true);
  assert.equal(eatHotSink.projectionFailed, true);
  assert.equal(ah.inventory.getEntryByInstanceId('ada', hotId), null);
  assert.equal(ah.dining.getMealProjection({ actorId: 'ada' }).hud.dishUid, hotId);
  const sinkReplay = ah.dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_hot_sink' });
  assert.equal(sinkReplay.ok, true);
  assert.equal(sinkReplay.idempotentReplay, true);
});

/* ============================================================================
 * 6. Cold save/restore, legacy saves, and tampered/corrupt save rejection
 * ========================================================================== */

test('cold reload: preserves committed servings, replays, XP, HUD, and rejects tampered or corrupt saves', (t) => {
  // 6a. Standalone mid-meal reload -> eat -> second reload -> replay and re-injection check.
  const h1 = makeHarness(t, { withInventory: false, totalGameSeconds: 400 });
  h1.cooking.cookedDishes.push(
    makeLegacyDish(MAIN_RECIPE, 'rl_main_1'),
    makeLegacyDish(SOUP_RECIPE, 'rl_soup_1'),
    makeLegacyDish(DESSERT_RECIPE, 'rl_cake_1')
  );
  assert.equal(h1.dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);
  const srv1 = h1.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: MAIN_RECIPE_ID,
    servingId: 'srv_rl_1',
    commandId: 'cmd_rl_srv_1',
  });
  assert.equal(srv1.ok, true, srv1.reason);

  const midCookSnap = roundTrip(h1.cooking.serialize());
  const midDiningSnap = roundTrip(h1.dining.serialize());

  const facts2 = [];
  const cook2 = new CookingSystemV10({
    worldClock: h1.clock,
    inventoryService: null,
    actorId: 'ada',
    worldId: WORLD_ID,
    onFact: (f) => facts2.push(f),
    factContext: h1.factContext,
  });
  cook2.deserialize(midCookSnap);
  const dining2 = new DiningSessionCoordinator({
    worldClock: h1.clock,
    inventoryService: null,
    cookingSystem: cook2,
    onFact: (f) => facts2.push(f),
    factContext: h1.factContext,
  });
  dining2.restore(midDiningSnap);
  t.after(() => {
    dining2.dispose();
    cook2.dispose();
  });

  assert.deepEqual(cook2.cookedDishes.map((d) => d.uid), ['rl_soup_1', 'rl_cake_1']);
  assert.equal(dining2.getActiveSession('ada').currentServing.dishInstance.uid, 'rl_main_1');
  assert.equal(dining2.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 1);
  assert.equal(dining2.getMealProjection({ actorId: 'ada' }).source, 'none');

  // Re-serving the already-served explicit dishUid after reload rejects as dish_already_served.
  assert.equal(
    dining2.serveCookedDishFromInventory({
      actorId: 'ada',
      tableId: 'oak',
      dishUid: 'rl_main_1',
      commandId: 'cmd_rl_srv_dup_uid',
    }).code,
    'DISH_ALREADY_SERVED'
  );

  const servedMeta2 = roundTrip(dining2.getActiveSession('ada').currentServing);
  const eat2 = dining2.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_rl_eat_1' });
  assert.equal(eat2.ok, true, eat2.reason);
  assertServingReceipt(eat2.receipt, { dishUid: 'rl_main_1', recipeId: MAIN_RECIPE_ID });
  assert.equal(facts2.length, 1);
  const proj2 = dining2.getMealProjection({ actorId: 'ada' });
  assert.equal(proj2.source, 'committed');
  assert.equal(proj2.hud.dishUid, 'rl_main_1');

  // Second reload after eating: replay is idempotent with 0 facts; re-injected plate rejects.
  const postCookSnap = roundTrip(cook2.serialize());
  const postDiningSnap = roundTrip(dining2.serialize());
  const facts3 = [];
  const cook3 = new CookingSystemV10({
    worldClock: h1.clock,
    inventoryService: null,
    actorId: 'ada',
    worldId: WORLD_ID,
    onFact: (f) => facts3.push(f),
    factContext: h1.factContext,
  });
  cook3.deserialize(postCookSnap);
  const dining3 = new DiningSessionCoordinator({
    worldClock: h1.clock,
    inventoryService: null,
    cookingSystem: cook3,
    onFact: (f) => facts3.push(f),
    factContext: h1.factContext,
  });
  dining3.restore(postDiningSnap);
  t.after(() => {
    dining3.dispose();
    cook3.dispose();
  });

  const eat3Replay = dining3.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_rl_eat_1' });
  assert.equal(eat3Replay.ok, true);
  assert.equal(eat3Replay.idempotentReplay, true);
  assert.deepEqual(eat3Replay.receipt, eat2.receipt);
  assert.equal(facts3.length, 0);
  assert.deepEqual(dining3.getMealProjection({ actorId: 'ada' }), proj2);
  assert.deepEqual(cook3.getMealProjection({ actorId: 'ada' }), proj2);
  assert.equal(cook3.getMealProjection({ authority: 'guest', actorId: 'ada' }).reason, 'guest_authority');

  dining3.getActiveSession('ada').currentServing = servedMeta2;
  assert.equal(
    dining3.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_rl_eat_2' }).reason,
    'serving_already_redeemed'
  );
  dining3.getActiveSession('ada').currentServing = null;

  // Crafted standalone dishInstance: null cooked_inventory serving in restored snapshot rejects.
  const craftedSnap = roundTrip(dining3.serialize());
  craftedSnap.activeSessions[0].state = 'served';
  craftedSnap.activeSessions[0].currentServing = {
    source: 'cooked_inventory',
    servingId: 'srv_crafted_rl',
    recipeId: SOUP_RECIPE_ID,
    dishInstance: null,
  };
  dining3.restore(craftedSnap);
  assert.equal(
    dining3.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_crafted_rl' }).reason,
    'unverified_deduction'
  );

  // 6b. Standalone direct consumeMeal and banquet replay + XP survive reload.
  cook3.cookedDishes.push(makeLegacyDish(MAIN_RECIPE, 'rl_main_2'));
  const cm3 = cook3.consumeMeal('rl_main_2', { actorId: 'ada', commandId: 'cmd_rl_cm' });
  assert.equal(cm3.ok, true, cm3.reason);
  cook3.cookedDishes.push(makeLegacyDish(MAIN_RECIPE, 'rl_main_3'));
  const bq3 = cook3.assembleThreeCourseBanquet(
    { appetizerUid: SOUP_RECIPE_ID, mainCourseUid: MAIN_RECIPE_ID, dessertUid: DESSERT_RECIPE_ID },
    { actorId: 'ada', commandId: 'cmd_rl_bq' }
  );
  assert.equal(bq3.ok, true, bq3.reason);
  const xpBeforeBqReload = cook3.chefXp;

  const cook4 = new CookingSystemV10({
    worldClock: h1.clock,
    inventoryService: null,
    actorId: 'ada',
    worldId: WORLD_ID,
    onFact: () => {
      throw new Error('must_not_emit_on_reload_replay');
    },
    factContext: h1.factContext,
  });
  cook4.deserialize(roundTrip(cook3.serialize()));
  t.after(() => cook4.dispose());

  assert.equal(cook4.consumeMeal('rl_main_2', { actorId: 'ada', commandId: 'cmd_rl_cm' }).idempotentReplay, true);
  const bq4Replay = cook4.assembleThreeCourseBanquet(
    { appetizerUid: SOUP_RECIPE_ID, mainCourseUid: MAIN_RECIPE_ID, dessertUid: DESSERT_RECIPE_ID },
    { actorId: 'ada', commandId: 'cmd_rl_bq' }
  );
  assert.equal(bq4Replay.ok, true);
  assert.equal(bq4Replay.idempotentReplay, true);
  assert.equal(bq4Replay.xpGained, 0);
  assert.equal(cook4.chefXp, xpBeforeBqReload);
  assert.equal(cook4.banquetsAssembledCount, 1);
  assert.equal(cook4.getMealProjection({ actorId: 'ada' }).hud.isThreeCourseBanquet, true);

  // 6c. Authoritative loose-stack + economy mid-meal reload, tampered deductedSlot, and corrupt receipts.
  const ah = makeHarness(t, {
    withInventory: true,
    withTransactions: true,
    totalGameSeconds: 500,
    initialItems: [{ itemId: SOUP_ITEM_ID, quantity: 2 }],
    initialBalancesGp: { ada: 250, merchant_tavern: 1000 },
  });
  assert.equal(ah.dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);
  const aSrv = ah.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_auth_rl_1',
    commandId: 'cmd_auth_rl_1',
  });
  assert.equal(aSrv.ok, true, aSrv.reason);
  const revServed = ah.inventory.getRevision();

  const invSnap = roundTrip(ah.inventory.serialize());
  const ecoSnap = roundTrip(ah.economy.serialize());
  const aCookSnap = roundTrip(ah.cooking.serialize());
  const aDiningSnap = roundTrip(ah.dining.serialize());

  const inv2 = new InventoryService({ defaultMaxSlots: 16 });
  inv2.restore(invSnap);
  const eco2 = new EconomyLedger({ clock: ah.clock.asReadonly() });
  eco2.restore(ecoSnap);
  const aCook2 = new CookingSystemV10({
    worldClock: ah.clock,
    inventoryService: inv2,
    actorId: 'ada',
    worldId: WORLD_ID,
  });
  aCook2.deserialize(aCookSnap);
  const aDining2 = new DiningSessionCoordinator({
    worldClock: ah.clock,
    inventoryService: inv2,
    cookingSystem: aCook2,
    economyLedger: eco2,
  });
  aDining2.restore(aDiningSnap);
  t.after(() => {
    aDining2.dispose();
    aCook2.dispose();
    eco2.dispose();
    inv2.dispose();
  });

  assert.equal(inv2.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
  assert.equal(inv2.getRevision(), revServed);
  assert.equal(eco2.getBalanceCp('ada'), 25000);

  // Re-serving the exact same pending servingId against loose stack rejects without debiting the 2nd unit.
  const dupLooseSrv = aDining2.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_auth_rl_1',
    commandId: 'cmd_auth_rl_1',
  });
  assert.equal(dupLooseSrv.ok, false);
  assert.equal(dupLooseSrv.reason, 'unverified_deduction');
  assert.equal(inv2.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);

  const aEat2 = aDining2.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_auth_rl_eat' });
  assert.equal(aEat2.ok, true, aEat2.reason);
  assert.equal(inv2.getRevision(), revServed);
  assert.equal(inv2.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
  assert.equal(aDining2.getMealProjection({ actorId: 'ada' }).hud.dishUid, 'srv_auth_rl_1');
  assert.strictEqual(aDining2.getMealProjection({ actorId: 'ada' }).travel, false);

  // Tampered deductedSlot (deleted, wrong itemId, or future revision) rejects on consume.
  for (const mutate of [
    (entry) => { delete entry.currentServing.deductedSlot; },
    (entry) => { entry.currentServing.deductedSlot.itemId = MAIN_ITEM_ID; },
    (entry) => { entry.currentServing.deductedSlot.inventoryRevision = inv2.getRevision() + 99; },
  ]) {
    const badSnap = roundTrip(aDiningSnap);
    const adaEntry = badSnap.activeSessions.find((s) => s.actorId === 'ada');
    mutate(adaEntry);
    aDining2.restore(badSnap);
    assert.equal(
      aDining2.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_auth_tamp' }).reason,
      'unverified_deduction'
    );
  }

  // Mismatched or duplicate consumedReceipts throw TypeError on restore.
  const validReceipt = {
    actorId: 'ada',
    commandId: 'c_1',
    dishUid: 'inst_1',
    recipeId: SOUP_RECIPE_ID,
    tableId: null,
    remaining: 0,
    revision: 1,
    returnItemId: null,
  };
  const badRecSnap = roundTrip(aDiningSnap);
  badRecSnap.consumedReceipts = [
    { command: { actorId: 'ada', commandId: 'c_1', dishUid: 'inst_other', expectedRevision: 0 }, receipt: validReceipt },
  ];
  assert.throws(() => aDining2.restore(badRecSnap), TypeError);

  const dupRecSnap = roundTrip(aDiningSnap);
  dupRecSnap.consumedReceipts = [
    { command: { actorId: 'ada', commandId: 'c_1', dishUid: 'inst_1', expectedRevision: 0 }, receipt: validReceipt },
    { command: { actorId: 'ada', commandId: 'c_1', dishUid: 'inst_1', expectedRevision: 0 }, receipt: validReceipt },
  ];
  assert.throws(() => aDining2.restore(dupRecSnap), TypeError);

  // 6d. Corrupt receipts never downgrade to legacy; genuine legacy save stays no-receipt and expires cleanly.
  const clock = new WorldClock({ totalGameSeconds: 1000 });
  const legCook = new CookingSystemV10({ worldClock: clock, actorId: 'ada', worldId: WORLD_ID });
  t.after(() => {
    legCook.dispose();
    clock.dispose();
  });
  const baseBuff = {
    recipeId: SOUP_RECIPE_ID,
    remainingGameSeconds: 1800,
    thermalStatus: { kind: 'warm', startedAtGameSec: 900 },
    effects: { tempHp: 8 },
  };
  for (const corrupt of [
    { activeMealReceipt: { bad: true } },
    { activeMealReceipt: { ...validReceipt, dishUid: SOUP_RECIPE_ID } },
    { consumptionReceipts: 'bad' },
  ]) {
    legCook.deserialize({ version: 14, elapsedGameSeconds: 1000, activeMealBuff: baseBuff, ...corrupt });
    const res = legCook.getMealProjection({ actorId: 'ada' });
    assert.equal(res.source, 'invalid');
    assert.equal(res.reason, 'invalid_receipt');
  }

  legCook.deserialize({ version: 14, elapsedGameSeconds: 1000, activeMealBuff: baseBuff, activeMealReceipt: null });
  assert.equal(legCook.getMealProjection({ actorId: 'ada' }).reason, 'missing_proof');

  legCook.deserialize({ version: 14, elapsedGameSeconds: 1000, activeMealBuff: baseBuff });
  const legProj = legCook.getMealProjection({ actorId: 'ada' });
  assert.equal(legProj.source, 'legacy');
  assert.equal(legProj.travel, 'warmth');
  assert.equal(legCook.getMealProjection({ authority: 'host', actorId: 'ada' }).reason, 'legacy_requires_solo');
  const reSerialized = roundTrip(legCook.serialize());
  assert.equal(reSerialized.activeMealReceipt, undefined);
  assert.equal(reSerialized.consumptionReceipts, undefined);

  clock.advanceBy(1100, 'exploration'); // t = 2100 = 900 + 1200 (warm thermal expiry)
  const legWarmDone = legCook.getMealProjection({ actorId: 'ada' });
  assert.equal(legWarmDone.source, 'legacy');
  assert.strictEqual(legWarmDone.travel, false);
  assert.equal(legWarmDone.hud.remainingGameSeconds, 700);

  clock.advanceBy(700, 'exploration'); // t = 2800 (buff expiry)
  assert.equal(legCook.getMealProjection({ actorId: 'ada' }).source, 'none');
});

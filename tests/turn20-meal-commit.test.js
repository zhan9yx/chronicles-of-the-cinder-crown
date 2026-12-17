import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/EventBus.js';
import { createInstanceId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import {
  PRODUCTION_ERROR_CODES,
  ProductionService,
} from '../src/domain/economy/ProductionService.js';
import {
  CULINARY_RECIPES,
  DUBIOUS_FALLBACK_DISH,
  CookingSystemV10,
  createDiningServingBridge,
} from '../src/systems/FishingAndCookingSystem.js';
import { DiningSessionCoordinator } from '../src/extensions/life/DiningSessionCoordinator.js';
import { CraftingStationTransactionService } from '../src/extensions/crafting/CraftingStationTransactionService.js';

const SOUP_RECIPE_ID = 'recipe_03_greyhaven_cream_snow_crab_bisque';
const MAIN_RECIPE_ID = 'recipe_01_pan_seared_trout_lemongrass';
const DESSERT_RECIPE_ID = 'recipe_39_sakura_strawberry_whipped_cream_cake';
const ALT_SOUP_RECIPE_ID = 'recipe_08_mill_fisherman_potato_chowder';

const SOUP_RECIPE = CULINARY_RECIPES.find((r) => r.id === SOUP_RECIPE_ID);
const MAIN_RECIPE = CULINARY_RECIPES.find((r) => r.id === MAIN_RECIPE_ID);
const DESSERT_RECIPE = CULINARY_RECIPES.find((r) => r.id === DESSERT_RECIPE_ID);
const ALT_SOUP_RECIPE = CULINARY_RECIPES.find((r) => r.id === ALT_SOUP_RECIPE_ID);

const SOUP_ITEM_ID = `dish_${SOUP_RECIPE_ID}`;
const MAIN_ITEM_ID = `dish_${MAIN_RECIPE_ID}`;
const DESSERT_ITEM_ID = `dish_${DESSERT_RECIPE_ID}`;

const roundTrip = (value) => JSON.parse(JSON.stringify(value));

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

function captureCookingState(cooking) {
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
  };
}

function makeDiningHarness(t, { initialItems = [], withInventory = true, authority = null, totalGameSeconds = 100 } = {}) {
  const clock = new WorldClock({ totalGameSeconds });
  const eventBus = new EventBus({ strictValidation: true });
  const events = [];
  eventBus.subscribe('inventory.items_removed', (ev) => events.push(ev));
  const inventory = withInventory ? new InventoryService({ defaultMaxSlots: 16, eventBus }) : null;
  if (inventory) {
    inventory.ensureActor('ada', initialItems);
  }
  const cooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: inventory,
    actorId: 'ada',
  });
  const dining = new DiningSessionCoordinator({
    worldClock: clock,
    inventoryService: inventory,
    cookingSystem: cooking,
    diningAuthority: authority,
    eventBus,
  });
  t.after(() => {
    dining.dispose();
    cooking.dispose();
    if (inventory) inventory.dispose();
    clock.dispose();
  });
  return { clock, eventBus, events, inventory, cooking, dining };
}

test('serveCookedDishFromInventory: explicit dishUid avoids OR-selection, narrows strictly, rejects missing UID and getters', (t) => {
  const hotId = createInstanceId({ deterministicSeed: 't20_or_hot_soup' });
  const swordId = createInstanceId({ deterministicSeed: 't20_or_sword' });
  const { inventory, cooking, dining, events } = makeDiningHarness(t, {
    initialItems: [
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotId },
      { itemId: SOUP_ITEM_ID, quantity: 2 },
      { itemId: 'iron_sword', quantity: 1, instanceId: swordId },
    ],
  });
  const hotSoup = makeInstancedDish(SOUP_RECIPE, hotId);
  const legacySoup = makeLegacyDish(SOUP_RECIPE, 'legacy_soup_1');
  const tamperedDish = makeInstancedDish(SOUP_RECIPE, swordId, 100, { uid: 'tampered_sword_dish' });
  cooking.cookedDishes.push(hotSoup, legacySoup, tamperedDish);
  dining.registerDiningTableWithSeats({ tableId: 'oak', seatCount: 2 });
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  const beforeInv = roundTrip(inventory.serialize());
  const beforePouch = cooking.cookedDishes.map((d) => d.uid);

  // Conflicting secondary identifiers with explicit dishUid must reject without mutation.
  const badRequests = [
    { dishUid: legacySoup.uid, recipeId: ALT_SOUP_RECIPE_ID },
    { dishUid: legacySoup.uid, dishItemId: MAIN_ITEM_ID },
    { dishUid: legacySoup.uid, instanceId: hotId },
    { dishUid: hotSoup.uid, uninstancedOnly: true },
    { instanceId: hotId, uninstancedOnly: true },
    { dishUid: 'missing_soup_uid', dishItemId: SOUP_ITEM_ID, recipeId: SOUP_RECIPE_ID },
    { dishUid: tamperedDish.uid },
    { dishUid: '' },
    { dishUid: 42 },
  ];
  for (const extra of badRequests) {
    const res = dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', ...extra });
    assert.equal(res.ok, false, `expected reject for ${JSON.stringify(extra)}`);
  }

  // Getter on request identifier must be rejected without invoking getter.
  let getterCalled = false;
  const getterReq = { actorId: 'ada', tableId: 'oak', recipeId: SOUP_RECIPE_ID };
  Object.defineProperty(getterReq, 'dishUid', {
    enumerable: true,
    get() {
      getterCalled = true;
      return legacySoup.uid;
    },
  });
  assert.equal(dining.serveCookedDishFromInventory(getterReq).ok, false);
  assert.equal(getterCalled, false);

  assert.deepEqual(roundTrip(inventory.serialize()), beforeInv);
  assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), beforePouch);
  assert.equal(events.length, 0);

  // Explicit dishUid alongside matching dishItemId and recipeId selects legacySoup, NOT hotSoup (which is earlier in pouch).
  const okRes = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    dishUid: legacySoup.uid,
    dishItemId: SOUP_ITEM_ID,
    recipeId: SOUP_RECIPE_ID,
    commandId: 'cmd_serve_legacy_explicit',
  });
  assert.equal(okRes.ok, true, okRes.reason);
  assert.equal(okRes.dishInstance.uid, legacySoup.uid);
  assert.equal(okRes.dishUid, legacySoup.uid);
  assert.ok(inventory.getEntryByInstanceId('ada', hotId));
  assert.equal(inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
  assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), [hotId, 'tampered_sword_dish']);
  assert.equal(events.length, 1);

  // Conflicting replay with same commandId and a different dishUid must reject.
  const conflictReplay = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    dishUid: hotId,
    commandId: 'cmd_serve_legacy_explicit',
  });
  assert.equal(conflictReplay.ok, false);
  assert.equal(conflictReplay.reason, 'command_conflict');
  assert.ok(inventory.getEntryByInstanceId('ada', hotId));
});

test('serveCookedDishFromInventory and consumePortion: uninstanced legacy dish never deducts hot instance in either slot order', (t) => {
  for (const order of ['instanced_first', 'legacy_first']) {
    const hotId = createInstanceId({ deterministicSeed: `t20_order_hot_${order}` });
    const instSlot = { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotId };
    const legacySlot = { itemId: SOUP_ITEM_ID, quantity: 2 };
    const initialItems = order === 'instanced_first' ? [instSlot, legacySlot] : [legacySlot, instSlot];
    const tablePos = { x: 0, y: 0, z: 0 };
    const portionSource = {
      dishUid: 'legacy_shared_1',
      tableId: 'oak',
      ownerId: 'ada',
      servingSpec: { version: 1, recipeId: SOUP_RECIPE_ID, foodItemId: SOUP_ITEM_ID, portions: 2 },
    };
    const authority = {
      resolve: (uid) => (uid === 'legacy_shared_1' ? portionSource : null),
      hasRecipe: (id) => id === SOUP_RECIPE_ID,
      hasItem: (id) => id === SOUP_ITEM_ID,
      positionOf: () => tablePos,
      authorize: () => true,
    };
    const { inventory, cooking, dining } = makeDiningHarness(t, { initialItems, authority });
    const hotSoup = makeInstancedDish(SOUP_RECIPE, hotId);
    const legacyA = makeLegacyDish(SOUP_RECIPE, 'legacy_soup_a');
    const legacyShared = makeLegacyDish(SOUP_RECIPE, 'legacy_shared_1');
    const legacyExtra = makeLegacyDish(SOUP_RECIPE, 'legacy_soup_extra');
    cooking.cookedDishes.push(hotSoup, legacyA, legacyShared, legacyExtra);

    dining.registerDiningTableWithSeats({ tableId: 'oak', position: tablePos, seatCount: 2 });
    assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

    // Serve legacyA -> deducts only legacy stack (2 -> 1), hotSoup intact.
    const s1 = dining.serveCookedDishFromInventory({
      actorId: 'ada',
      tableId: 'oak',
      dishUid: 'legacy_soup_a',
      commandId: `cmd_s1_${order}`,
    });
    assert.equal(s1.ok, true, s1.reason);
    assert.ok(inventory.getEntryByInstanceId('ada', hotId));
    assert.equal(inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);

    // consumePortion on legacyShared -> deducts remaining legacy unit (1 -> 0), hotSoup intact.
    const p1 = dining.consumePortion({
      actorId: 'ada',
      commandId: `cmd_p1_${order}`,
      dishUid: 'legacy_shared_1',
      expectedRevision: 0,
    });
    assert.equal(p1.ok, true, p1.reason);
    assert.ok(inventory.getEntryByInstanceId('ada', hotId));
    assert.equal(inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 0);

    // Now only hotId remains. Serving legacyExtra or recipe-only must reject and preserve hotId and pouch order.
    const invBefore = roundTrip(inventory.serialize());
    const pouchBefore = cooking.cookedDishes.map((d) => d.uid);
    assert.equal(
      dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: 'legacy_soup_extra' }).code,
      'MISSING_DISH_IN_INVENTORY'
    );
    assert.equal(
      dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', recipeId: SOUP_RECIPE_ID }).ok,
      false
    );
    assert.deepEqual(roundTrip(inventory.serialize()), invBefore);
    assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), pouchBefore);
  }
});

test('serveCookedDishFromInventory: rollback preserves slot order, revision, pouch order, seat, plating, seq, receipt and publishes zero events', (t) => {
  const hotId = createInstanceId({ deterministicSeed: 't20_rb_hot' });
  const keepId = createInstanceId({ deterministicSeed: 't20_rb_keep' });
  const { inventory, cooking, dining, events } = makeDiningHarness(t, {
    initialItems: [
      { itemId: MAIN_ITEM_ID, quantity: 1, instanceId: keepId },
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotId },
      { itemId: DESSERT_ITEM_ID, quantity: 2 },
    ],
  });
  const missingLegacy = makeLegacyDish(SOUP_RECIPE, 'legacy_missing_first');
  const hotSoup = makeInstancedDish(SOUP_RECIPE, hotId);
  const keepMain = makeInstancedDish(MAIN_RECIPE, keepId);
  cooking.cookedDishes.push(missingLegacy, hotSoup, keepMain);

  // autoSeat: true fails when dish is missing from inventory -> diner is NOT left seated, pouch order NOT shifted!
  const seqBefore = dining._servingSeq;
  const invBefore = roundTrip(inventory.serialize());
  const autoFail = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'auto_oak',
    dishUid: missingLegacy.uid,
    autoSeat: true,
    commandId: 'cmd_auto_fail',
  });
  assert.equal(autoFail.ok, false);
  assert.equal(dining.getActiveSession('ada'), null);
  assert.equal(dining.getTable('auto_oak'), null);
  assert.equal(dining._servingSeq, seqBefore);
  assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), ['legacy_missing_first', hotId, keepId]);
  assert.deepEqual(roundTrip(inventory.serialize()), invBefore);
  assert.equal(events.length, 0);

  // Seat and plate keepMain first, then fail plating hotSoup via throw -> full rollback including prior plating & slot order.
  dining.registerDiningTableWithSeats({ tableId: 'oak', seatCount: 2 });
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);
  const firstServe = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    dishUid: keepId,
    commandId: 'cmd_keep_main',
  });
  assert.equal(firstServe.ok, true, firstServe.reason);
  assert.equal(events.length, 1);

  const invBeforeThrow = roundTrip(inventory.serialize());
  const pouchBeforeThrow = cooking.cookedDishes.map((d) => d.uid);
  const seqBeforeThrow = dining._servingSeq;
  const sessionServingBefore = dining.getActiveSession('ada').currentServing;
  const platingBefore = roundTrip(dining.platingDirector.serializeState());

  const origServe3D = dining.platingDirector.serveOrderOntoDiningTable3D.bind(dining.platingDirector);
  dining.platingDirector.serveOrderOntoDiningTable3D = (params) => {
    if (params.commandId === 'cmd_throw_hot') {
      // Simulate clearing existing plate before throwing mid-plating on the new order only.
      dining.platingDirector.clearFinishedTableware3D({ seatKey: 'oak::seat_0', forceClearUnfinished: true });
      throw new Error(`plating_boom_${params.servingId}`);
    }
    return origServe3D(params);
  };

  const throwRes = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    dishUid: hotId,
    commandId: 'cmd_throw_hot',
  });
  dining.platingDirector.serveOrderOntoDiningTable3D = origServe3D;

  assert.equal(throwRes.ok, false);
  assert.equal(throwRes.reason, 'plating_failed');
  assert.deepEqual(roundTrip(inventory.serialize()), invBeforeThrow);
  assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), pouchBeforeThrow);
  assert.equal(dining._servingSeq, seqBeforeThrow);
  assert.equal(dining.getActiveSession('ada').currentServing, sessionServingBefore);
  assert.equal(dining._receiptsByCommandId.has('cmd_throw_hot'), false);
  assert.equal(events.length, 1);
  assert.deepEqual(
    roundTrip(dining.platingDirector.serializeState()).orders.map((o) => o.servingId),
    platingBefore.orders.map((o) => o.servingId)
  );
  assert.equal(dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 1);

  // autoSeat: true + plating throw rolls back seat, auto-registered table, inventory, pouch, and events.
  const invBeforeAutoThrow = roundTrip(inventory.serialize());
  const pouchBeforeAutoThrow = cooking.cookedDishes.map((d) => d.uid);
  dining.leaveTable('ada');
  dining.platingDirector.serveOrderOntoDiningTable3D = (params) => {
    if (params.commandId === 'cmd_auto_throw') throw new Error('auto_plating_boom');
    return origServe3D(params);
  };
  const autoThrowRes = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'temp_auto_table',
    dishUid: hotId,
    autoSeat: true,
    commandId: 'cmd_auto_throw',
  });
  dining.platingDirector.serveOrderOntoDiningTable3D = origServe3D;
  assert.equal(autoThrowRes.ok, false);
  assert.equal(autoThrowRes.reason, 'plating_failed');
  assert.equal(dining.getActiveSession('ada'), null);
  assert.equal(dining.getTable('temp_auto_table'), null);
  assert.deepEqual(roundTrip(inventory.serialize()), invBeforeAutoThrow);
  assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), pouchBeforeAutoThrow);
  assert.equal(events.length, 1);
});

test('assembleThreeCourseBanquet: atomic single-batch commit in both slot orders, missing third dish and last-step throw rollback', (t) => {
  for (const order of ['instanced_first', 'legacy_first']) {
    const hotSoupId = createInstanceId({ deterministicSeed: `t20_banq_soup_${order}` });
    const hotMainId = createInstanceId({ deterministicSeed: `t20_banq_main_${order}` });
    const items = order === 'instanced_first'
      ? [
          { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotSoupId },
          { itemId: SOUP_ITEM_ID, quantity: 2 },
          { itemId: MAIN_ITEM_ID, quantity: 1, instanceId: hotMainId },
          { itemId: MAIN_ITEM_ID, quantity: 2 },
          { itemId: DESSERT_ITEM_ID, quantity: 1 },
        ]
      : [
          { itemId: SOUP_ITEM_ID, quantity: 2 },
          { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotSoupId },
          { itemId: MAIN_ITEM_ID, quantity: 2 },
          { itemId: MAIN_ITEM_ID, quantity: 1, instanceId: hotMainId },
          { itemId: DESSERT_ITEM_ID, quantity: 1 },
        ];
    const { inventory, cooking, events } = makeDiningHarness(t, { initialItems: items });
    cooking.cookedDishes.push(
      makeInstancedDish(SOUP_RECIPE, hotSoupId),
      makeLegacyDish(SOUP_RECIPE, 'legacy_soup_b'),
      makeInstancedDish(MAIN_RECIPE, hotMainId),
      makeLegacyDish(MAIN_RECIPE, 'legacy_main_b'),
      makeLegacyDish(DESSERT_RECIPE, 'legacy_cake_b')
    );

    // Last-step throw after removeItems succeeds must roll back inventory slot order/revision and all cooking state.
    const invBeforeThrow = roundTrip(inventory.serialize());
    const cookBeforeThrow = captureCookingState(cooking);
    const origAddXp = cooking.addChefXp.bind(cooking);
    cooking.addChefXp = () => {
      throw new Error('xp_boom');
    };
    const failThrow = cooking.assembleThreeCourseBanquet({
      appetizerUid: 'legacy_soup_b',
      mainCourseUid: hotMainId,
      dessertUid: 'legacy_cake_b',
    });
    cooking.addChefXp = origAddXp;

    assert.equal(failThrow.ok, false);
    assert.equal(failThrow.reason, 'transaction_failed');
    assert.deepEqual(roundTrip(inventory.serialize()), invBeforeThrow);
    assert.deepEqual(captureCookingState(cooking), cookBeforeThrow);
    assert.equal(events.length, 0);

    // Successful banquet commits all 3 courses in a single inventory batch (revision + 1, 1 event).
    const revBefore = inventory.getRevision();
    const okBanquet = cooking.assembleThreeCourseBanquet({
      appetizerUid: 'legacy_soup_b',
      mainCourseUid: hotMainId,
      dessertUid: 'legacy_cake_b',
    });
    assert.equal(okBanquet.ok, true, okBanquet.reason);
    assert.equal(inventory.getRevision(), revBefore + 1);
    assert.equal(events.length, 1);
    assert.deepEqual(
      okBanquet.courses.map((c) => c.uid),
      ['legacy_soup_b', hotMainId, 'legacy_cake_b']
    );
    assert.ok(inventory.getEntryByInstanceId('ada', hotSoupId));
    assert.equal(inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
    assert.equal(inventory.getEntryByInstanceId('ada', hotMainId), null);
    assert.equal(inventory.getItemCount('ada', { itemId: MAIN_ITEM_ID, uninstancedOnly: true }), 2);
    assert.equal(inventory.getItemCount('ada', { itemId: DESSERT_ITEM_ID, uninstancedOnly: true }), 0);
    assert.equal(cooking.banquetsAssembledCount, 1);
  }

  // Missing 3rd dish (and instanced-only dessert when legacy dessert is requested) leaves first two, affinity, xp, count, and buff untouched.
  const instCakeId = createInstanceId({ deterministicSeed: 't20_banq_inst_cake' });
  const { inventory, cooking, events } = makeDiningHarness(t, {
    initialItems: [
      { itemId: SOUP_ITEM_ID, quantity: 1 },
      { itemId: MAIN_ITEM_ID, quantity: 1 },
      { itemId: DESSERT_ITEM_ID, quantity: 1, instanceId: instCakeId },
    ],
  });
  cooking.cookedDishes.push(
    makeLegacyDish(SOUP_RECIPE, 'soup_ok'),
    makeLegacyDish(MAIN_RECIPE, 'main_ok'),
    makeLegacyDish(DESSERT_RECIPE, 'cake_legacy_missing'),
    makeInstancedDish(DESSERT_RECIPE, instCakeId)
  );
  const invBefore = roundTrip(inventory.serialize());
  const cookBefore = captureCookingState(cooking);

  const missingThird = cooking.assembleThreeCourseBanquet({
    appetizerUid: 'soup_ok',
    mainCourseUid: 'main_ok',
    dessertUid: 'cake_legacy_missing',
  });
  assert.equal(missingThird.ok, false);
  assert.equal(missingThird.reason, 'dish_not_found');
  assert.deepEqual(roundTrip(inventory.serialize()), invBefore);
  assert.deepEqual(captureCookingState(cooking), cookBefore);
  assert.equal(events.length, 0);

  // Conflicting identifier on course object and forged unknown course object are rejected.
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: { uid: 'soup_ok', recipeId: ALT_SOUP_RECIPE_ID },
      mainCourseUid: 'main_ok',
      dessertUid: instCakeId,
    }).reason,
    'dish_mismatch'
  );
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: makeLegacyDish(SOUP_RECIPE, 'forged_not_in_pouch'),
      mainCourseUid: 'main_ok',
      dessertUid: instCakeId,
    }).reason,
    'dish_not_found'
  );
  assert.deepEqual(roundTrip(inventory.serialize()), invBefore);
  assert.deepEqual(captureCookingState(cooking), cookBefore);
});

test('provenance and anti-forgery: dubious dishes, portion ownership, single-use serving receipt, and forbidding skip-deduction', (t) => {
  const soupId = createInstanceId({ deterministicSeed: 't20_prov_soup' });
  const mainId = createInstanceId({ deterministicSeed: 't20_prov_main' });
  const cakeId = createInstanceId({ deterministicSeed: 't20_prov_cake' });
  const sharedId = createInstanceId({ deterministicSeed: 't20_prov_shared' });
  const tablePos = { x: 0, y: 0, z: 0 };
  const sharedSource = {
    dishUid: sharedId,
    tableId: 'oak',
    ownerId: 'ada',
    servingSpec: { version: 1, recipeId: SOUP_RECIPE_ID, foodItemId: SOUP_ITEM_ID, portions: 2 },
  };
  const authority = {
    resolve: (uid) => (uid === sharedId ? sharedSource : null),
    hasRecipe: (id) => id === SOUP_RECIPE_ID,
    hasItem: (id) => id === SOUP_ITEM_ID,
    positionOf: () => tablePos,
    authorize: () => true,
  };
  const { inventory, cooking, dining, events } = makeDiningHarness(t, {
    initialItems: [
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: soupId },
      { itemId: MAIN_ITEM_ID, quantity: 1, instanceId: mainId },
      { itemId: DESSERT_ITEM_ID, quantity: 1, instanceId: cakeId },
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: sharedId },
    ],
    authority,
  });

  const dubiousItemId = `dish_${DUBIOUS_FALLBACK_DISH.id}`;
  const dubiousGhost = {
    uid: 'dubious_ghost_1',
    recipeId: DUBIOUS_FALLBACK_DISH.id,
    itemId: dubiousItemId,
    name: DUBIOUS_FALLBACK_DISH.name,
    displayName: DUBIOUS_FALLBACK_DISH.name,
    category: 'dubious',
    isDubious: true,
    buffEffects: { instantHealHp: 4 },
  };
  const disguisedDubious = makeLegacyDish(SOUP_RECIPE, 'dubious_disguised_1', {
    recipeId: DUBIOUS_FALLBACK_DISH.id,
    category: 'dubious',
    isDubious: false,
  });
  const soup = makeInstancedDish(SOUP_RECIPE, soupId);
  const main = makeInstancedDish(MAIN_RECIPE, mainId);
  const cake = makeInstancedDish(DESSERT_RECIPE, cakeId);
  const shared = makeInstancedDish(SOUP_RECIPE, sharedId);
  cooking.cookedDishes.push(dubiousGhost, disguisedDubious, soup, main, cake, shared);

  // Dubious dish missing from inventory cannot be consumed or spliced.
  const ghostRes = cooking.consumeMeal('dubious_ghost_1');
  assert.equal(ghostRes.ok, false);
  assert.equal(ghostRes.reason, 'dish_not_found');
  assert.equal(cooking.cookedDishes.some((d) => d.uid === 'dubious_ghost_1'), true);

  // Genuine dubious dish in inventory IS deducted on consumeMeal.
  assert.equal(inventory.addItems('ada', [{ itemId: dubiousItemId, quantity: 1 }]).ok, true);
  const realDubiousRes = cooking.consumeMeal('dubious_ghost_1');
  assert.equal(realDubiousRes.ok, true, realDubiousRes.reason);
  assert.equal(realDubiousRes.isDubious, true);
  assert.equal(inventory.getItemCount('ada', dubiousItemId), 0);

  // Disguised dubious dish cannot enter a banquet.
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: 'dubious_disguised_1',
      mainCourseUid: mainId,
      dessertUid: cakeId,
    }).reason,
    'dubious_dish_in_banquet'
  );

  // Portion-bound dish cannot be hijacked by banquet or direct consumeMeal without consumePortion.
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: sharedId,
      mainCourseUid: mainId,
      dessertUid: cakeId,
    }).reason,
    'portion_command_required'
  );
  assert.equal(cooking.consumeMeal(sharedId).reason, 'portion_command_required');

  // Forged buffEffects object with conflicting recipeId rejects; matching recipeId uses authoritative pouch record.
  const forgedBuff = cooking.consumeMeal({ uid: soupId, recipeId: ALT_SOUP_RECIPE_ID, buffEffects: { tempHp: 9999 } });
  assert.equal(forgedBuff.ok, false);
  assert.equal(forgedBuff.reason, 'dish_mismatch');
  assert.ok(inventory.getEntryByInstanceId('ada', soupId));

  // Forged unknown object not in pouch is rejected when inventoryService is bound.
  const forgedUnknown = cooking.consumeMeal(makeLegacyDish(ALT_SOUP_RECIPE, 'forged_unknown'));
  assert.equal(forgedUnknown.ok, false);
  assert.equal(forgedUnknown.reason, 'dish_not_found');

  // Forged alreadyConsumedFromInventory is rejected in both consumeMeal and assembleThreeCourseBanquet.
  const invBeforeForge = roundTrip(inventory.serialize());
  const cookBeforeForge = captureCookingState(cooking);
  assert.equal(cooking.consumeMeal(soupId, { alreadyConsumedFromInventory: true }).reason, 'unverified_deduction');
  assert.equal(
    cooking.consumeMeal(soup, { alreadyConsumedFromInventory: true, servedTemperature: soup.thermalStatus }).reason,
    'unverified_deduction'
  );
  assert.equal(
    cooking.assembleThreeCourseBanquet(
      { appetizerUid: soupId, mainCourseUid: mainId, dessertUid: cakeId },
      { alreadyConsumedFromInventory: true }
    ).reason,
    'unverified_deduction'
  );
  let forgeGetterCalled = false;
  const getterCtx = {};
  Object.defineProperty(getterCtx, 'alreadyConsumedFromInventory', {
    enumerable: true,
    get() {
      forgeGetterCalled = true;
      return true;
    },
  });
  assert.equal(cooking.consumeMeal(soupId, getterCtx).reason, 'invalid_command');
  assert.equal(forgeGetterCalled, false);
  assert.deepEqual(roundTrip(inventory.serialize()), invBeforeForge);
  assert.deepEqual(captureCookingState(cooking), cookBeforeForge);

  // Legitimate serve -> consumeServedMeal redeems once; captured context or re-injected currentServing cannot redeem twice.
  dining.registerDiningTableWithSeats({ tableId: 'oak', position: tablePos, seatCount: 2 });
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);
  const served = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    dishUid: soupId,
    commandId: 'cmd_serve_prov',
  });
  assert.equal(served.ok, true, served.reason);
  const savedServingMeta = roundTrip(dining.getActiveSession('ada').currentServing);

  // Passing the served receipt's dishInstance with alreadyConsumedFromInventory directly is rejected.
  assert.equal(
    cooking.consumeMeal(served.dishInstance, { alreadyConsumedFromInventory: true }).reason,
    'unverified_deduction'
  );

  let capturedCtx = null;
  const origConsume = cooking.consumeMeal.bind(cooking);
  cooking.consumeMeal = (arg, ctx) => {
    capturedCtx = ctx;
    return origConsume(arg, ctx);
  };
  const ate = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_prov' });
  cooking.consumeMeal = origConsume;
  assert.equal(ate.ok, true, ate.reason);
  assert.ok(capturedCtx);

  // Replaying exact captured context or shallow clone cannot redeem a second time.
  assert.equal(cooking.consumeMeal(served.dishInstance, capturedCtx).reason, 'serving_already_redeemed');
  assert.equal(cooking.consumeMeal(served.dishInstance, { ...capturedCtx }).reason, 'unverified_deduction');

  // Re-injecting currentServing into the session and calling consumeServedMeal with a new commandId is rejected.
  dining.getActiveSession('ada').currentServing = savedServingMeta;
  const secondRedeem = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_prov_2' });
  assert.equal(secondRedeem.ok, false);
  assert.equal(secondRedeem.reason, 'serving_already_redeemed');
  // Restoring a tampered snapshot where an already-consumed serving is still on the seat also rejects.
  const tamperedSnap = roundTrip(dining.serialize());
  dining.restore(tamperedSnap);
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_prov_3' }).reason,
    'serving_already_redeemed'
  );
  dining.getActiveSession('ada').currentServing = null;

  // Tampered buffEffects on an object whose UID & recipeId match a pouch dish cannot override tempHp.
  const forgedValRes = cooking.consumeMeal({
    uid: cakeId,
    recipeId: DESSERT_RECIPE_ID,
    buffEffects: { tempHp: 9999 },
  });
  assert.equal(forgedValRes.ok, true, forgedValRes.reason);
  assert.notEqual(forgedValRes.activeMealBuff.effects.tempHp, 9999);
  assert.equal(inventory.getEntryByInstanceId('ada', cakeId), null);

  // Portion dish: consume portion 1 fails mid-way -> rolls back redemption; retry portion 1 + portion 2 succeed.
  cooking.consumeMeal = (arg, ctx) => {
    const r = origConsume(arg, ctx);
    assert.equal(r.ok, true);
    throw new Error('post_consume_boom');
  };
  assert.equal(
    dining.consumePortion({ actorId: 'ada', commandId: 'cp1', dishUid: sharedId, expectedRevision: 0 }).reason,
    'transaction_failed'
  );
  cooking.consumeMeal = origConsume;
  assert.equal(
    dining.consumePortion({ actorId: 'ada', commandId: 'cp1', dishUid: sharedId, expectedRevision: 0 }).ok,
    true
  );
  assert.equal(
    dining.consumePortion({ actorId: 'ada', commandId: 'cp2', dishUid: sharedId, expectedRevision: 1 }).ok,
    true
  );
  assert.ok(events.length >= 2);
});

test('legacy no-inventory API compatibility remains intact', (t) => {
  const { cooking, dining } = makeDiningHarness(t, { withInventory: false });
  const soup = makeLegacyDish(SOUP_RECIPE, 'legacy_noinv_soup');
  cooking.cookedDishes.push(soup);

  // Serving by explicit dishUid works without inventoryService.
  const served = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'camp_table',
    dishUid: soup.uid,
    autoSeat: true,
    commandId: 'cmd_noinv_1',
  });
  assert.equal(served.ok, true, served.reason);
  assert.equal(cooking.cookedDishes.length, 0);
  const ate = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_noinv_eat_1' });
  assert.equal(ate.ok, true, ate.reason);

  // Missing explicit dishUid is still rejected without inventoryService.
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'camp_table', dishUid: 'does_not_exist' }).code,
    'DISH_NOT_FOUND'
  );

  // Direct recipeId serving, banquet, and consumeMeal reject on an empty pouch without inventoryService.
  const emptyStateBefore = captureCookingState(cooking);
  const seqBeforeEmpty = dining._servingSeq;
  const directServeEmpty = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'camp_table',
    recipeId: MAIN_RECIPE_ID,
    commandId: 'cmd_noinv_direct_empty',
  });
  assert.equal(directServeEmpty.ok, false);
  assert.equal(directServeEmpty.code, 'DISH_NOT_FOUND');
  assert.equal(directServeEmpty.reason, 'dish_not_found');
  assert.equal(dining.getActiveSession('ada').currentServing, null);
  assert.equal(dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 0);
  assert.equal(dining._servingSeq, seqBeforeEmpty);

  const banqEmpty = cooking.assembleThreeCourseBanquet({
    appetizerUid: SOUP_RECIPE_ID,
    mainCourseUid: MAIN_RECIPE_ID,
    dessertUid: DESSERT_RECIPE_ID,
  });
  assert.equal(banqEmpty.ok, false);
  assert.equal(banqEmpty.reason, 'dish_not_found');
  assert.equal(cooking.banquetsAssembledCount, 0);
  assert.equal(cooking.chefXp, 0);
  assert.equal(cooking.culinaryXp, 0);

  const directMealEmpty = cooking.consumeMeal(MAIN_RECIPE_ID);
  assert.equal(directMealEmpty.ok, false);
  assert.equal(directMealEmpty.reason, 'dish_not_found');
  assert.deepEqual(captureCookingState(cooking), emptyStateBefore);

  // With matching real uninstanced dishes in the pouch, recipeId serving, banquet, and consumeMeal succeed and deduct them.
  cooking.cookedDishes.push(makeLegacyDish(MAIN_RECIPE, 'legacy_noinv_main'));
  const directServe = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'camp_table',
    recipeId: MAIN_RECIPE_ID,
    commandId: 'cmd_noinv_direct',
  });
  assert.equal(directServe.ok, true, directServe.reason);
  assert.equal(directServe.dishUid, 'legacy_noinv_main');
  assert.equal(cooking.cookedDishes.length, 0);
  assert.equal(dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 1);
  const ateMain = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_noinv_eat_main' });
  assert.equal(ateMain.ok, true, ateMain.reason);
  assert.equal(ateMain.receipt.dishUid, 'legacy_noinv_main');
  assert.equal(ateMain.receipt.recipeId, MAIN_RECIPE_ID);
  assert.equal(cooking.chefXp, 0);
  assert.equal(cooking.culinaryXp, 0);
  assert.equal(dining.getMealProjection({ actorId: 'ada' }).source, 'committed');
  assert.equal(dining.getMealProjection({ actorId: 'ada' }).hud.dishUid, 'legacy_noinv_main');

  cooking.cookedDishes.push(
    makeLegacyDish(SOUP_RECIPE, 'legacy_noinv_banq_soup'),
    makeLegacyDish(MAIN_RECIPE, 'legacy_noinv_banq_main'),
    makeLegacyDish(DESSERT_RECIPE, 'legacy_noinv_banq_dessert')
  );
  const banq = cooking.assembleThreeCourseBanquet({
    appetizerUid: SOUP_RECIPE_ID,
    mainCourseUid: MAIN_RECIPE_ID,
    dessertUid: DESSERT_RECIPE_ID,
  });
  assert.equal(banq.ok, true, banq.reason);
  assert.equal(banq.receipts.length, 3);
  assert.deepEqual(
    banq.courses.map((c) => c.uid),
    ['legacy_noinv_banq_soup', 'legacy_noinv_banq_main', 'legacy_noinv_banq_dessert']
  );
  assert.ok(banq.xpGained > 0);
  assert.equal(cooking.chefXp, banq.xpGained);
  assert.equal(cooking.banquetsAssembledCount, 1);
  assert.equal(cooking.cookedDishes.length, 0);
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).hud.isThreeCourseBanquet, true);

  cooking.cookedDishes.push(makeLegacyDish(SOUP_RECIPE, 'legacy_noinv_soup_2'));
  const chefXpBeforeDirect = cooking.chefXp;
  const directMeal = cooking.consumeMeal(SOUP_RECIPE_ID);
  assert.equal(directMeal.ok, true, directMeal.reason);
  assert.ok(directMeal.receipt);
  assert.equal(directMeal.receipt.dishUid, 'legacy_noinv_soup_2');
  assert.equal(directMeal.receipt.recipeId, SOUP_RECIPE_ID);
  assert.equal(cooking.cookedDishes.length, 0);
  assert.equal(cooking.chefXp, chefXpBeforeDirect);
  assert.equal(cooking.activeMealBuff.recipeId, SOUP_RECIPE_ID);
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).hud.dishUid, 'legacy_noinv_soup_2');
  assert.equal(cooking.consumeMeal(SOUP_RECIPE_ID).reason, 'dish_not_found');

  // Even without inventoryService, forged alreadyConsumedFromInventory is rejected.
  assert.equal(
    cooking.consumeMeal(MAIN_RECIPE_ID, { alreadyConsumedFromInventory: true }).reason,
    'unverified_deduction'
  );
  assert.equal(
    cooking.assembleThreeCourseBanquet(
      { appetizerUid: SOUP_RECIPE_ID, mainCourseUid: MAIN_RECIPE_ID, dessertUid: DESSERT_RECIPE_ID },
      { alreadyConsumedFromInventory: true }
    ).reason,
    'unverified_deduction'
  );
});

test('consumeMeal: rejects uncommanded recipe string when authoritative inventory lacks a matching slot, and avoids double-deduction on verified served meals', (t) => {
  const healRecipe = CULINARY_RECIPES.find((r) => Number(r.buffEffects?.instantHealHp || 0) > 0) || SOUP_RECIPE;
  const healRecipeId = healRecipe.id;
  const healItemId = `dish_${healRecipeId}`;

  // 1. Empty pouch + empty authoritative inventory + no commandId -> reject with zero side effects or benefits.
  const { inventory, cooking, events } = makeDiningHarness(t, { initialItems: [] });
  inventory.ensureActor('bob', [{ itemId: healItemId, quantity: 2 }]);
  const invBefore = roundTrip(inventory.serialize());
  const revBefore = inventory.getRevision();
  const cookBefore = captureCookingState(cooking);
  const cmdSeqBefore = cooking._domainCmdSeq;

  for (const [arg, ctx] of [
    [healRecipeId, undefined],
    [healItemId, undefined],
    [healRecipeId, { actorId: 'ada' }],
    [SOUP_RECIPE_ID, { durationGameSeconds: 7200 }],
  ]) {
    const res = cooking.consumeMeal(arg, ctx);
    assert.equal(res.ok, false, `expected reject for ${arg}`);
    assert.equal(res.reason, 'dish_not_found');
    assert.equal(res.instantHealHp, undefined);
    assert.equal(res.activeMealBuff, undefined);
  }
  assert.equal(cooking.activeMealBuff, null);
  assert.equal(cooking.getPartyMealModifiers().hasActiveMeal, false);
  assert.equal(inventory.getRevision(), revBefore);
  assert.deepEqual(roundTrip(inventory.serialize()), invBefore);
  assert.deepEqual(captureCookingState(cooking), cookBefore);
  assert.equal(cooking._domainCmdSeq, cmdSeqBefore);
  assert.equal(events.length, 0);

  // 2. Unrelated items alone (and later an instanced-only matching slot) cannot satisfy an uncommanded recipe string.
  assert.equal(
    inventory.addItems('ada', [
      { itemId: 'iron_sword', quantity: 1 },
      { itemId: MAIN_ITEM_ID, quantity: 1 },
    ]).ok,
    true
  );
  const invBeforeUnrelated = roundTrip(inventory.serialize());
  const revBeforeUnrelated = inventory.getRevision();
  assert.equal(cooking.consumeMeal(healRecipeId).reason, 'dish_not_found');
  assert.equal(cooking.activeMealBuff, null);
  assert.equal(inventory.getRevision(), revBeforeUnrelated);
  assert.deepEqual(roundTrip(inventory.serialize()), invBeforeUnrelated);

  const hotHealId = createInstanceId({ deterministicSeed: 't20_a2_hot_heal' });
  assert.equal(
    inventory.addItems('ada', [{ itemId: healItemId, quantity: 1, instanceId: hotHealId }]).ok,
    true
  );
  const invBeforeInstOnly = roundTrip(inventory.serialize());
  const revBeforeInstOnly = inventory.getRevision();
  const cookBeforeInstOnly = captureCookingState(cooking);

  for (const arg of [healRecipeId, healItemId]) {
    const res = cooking.consumeMeal(arg);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'dish_not_found');
  }
  assert.equal(cooking.activeMealBuff, null);
  assert.equal(inventory.getRevision(), revBeforeInstOnly);
  assert.deepEqual(roundTrip(inventory.serialize()), invBeforeInstOnly);
  assert.deepEqual(captureCookingState(cooking), cookBeforeInstOnly);
  assert.equal(events.length, 0);

  // 3. Verified createDiningServingBridge grant succeeds on completely empty pouch & inventory with zero deduction and single use.
  const emptyH = makeDiningHarness(t, { initialItems: [] });
  const emptyBridge = createDiningServingBridge(emptyH.cooking);
  t.after(() => emptyBridge.release());
  const emptyRevBefore = emptyH.inventory.getRevision();
  const verifiedCtx = { actorId: 'ada', alreadyConsumedFromInventory: true };
  emptyBridge.issueDeductionGrant(verifiedCtx, {
    actorId: 'ada',
    recipeId: healRecipeId,
    redemptionKey: 'single:srv_verified_empty',
    source: 'cooked_inventory',
  });
  const verifiedRes = emptyH.cooking.consumeMeal(healRecipeId, verifiedCtx);
  assert.equal(verifiedRes.ok, true, verifiedRes.reason);
  assert.equal(emptyH.cooking.activeMealBuff.recipeId, healRecipeId);
  assert.equal(emptyH.inventory.getRevision(), emptyRevBefore);
  assert.equal(emptyH.events.length, 0);

  // Replaying exact context or shallow clone is rejected without deducting anything.
  assert.equal(emptyH.cooking.consumeMeal(healRecipeId, verifiedCtx).reason, 'serving_already_redeemed');
  assert.equal(emptyH.cooking.consumeMeal(healRecipeId, { ...verifiedCtx }).reason, 'unverified_deduction');
  assert.equal(emptyH.inventory.getRevision(), emptyRevBefore);
  assert.equal(emptyH.events.length, 0);

  // 4. End-to-end serveCookedDishFromInventory -> consumeServedMeal does not double-deduct a spare stack when pouch is empty.
  const hotSoupId = createInstanceId({ deterministicSeed: 't20_a2_hot_soup' });
  const h2 = makeDiningHarness(t, {
    initialItems: [
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotSoupId },
      { itemId: SOUP_ITEM_ID, quantity: 2 },
    ],
  });
  h2.cooking.cookedDishes.push(makeLegacyDish(SOUP_RECIPE, 'legacy_soup_once'));
  h2.dining.registerDiningTableWithSeats({ tableId: 'oak', seatCount: 2 });
  assert.equal(h2.dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  const served = h2.dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    dishUid: 'legacy_soup_once',
    commandId: 'cmd_a2_serve_once',
  });
  assert.equal(served.ok, true, served.reason);
  assert.equal(h2.cooking.cookedDishes.length, 0);
  assert.equal(h2.inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
  assert.equal(h2.events.length, 1);

  const revBeforeEat = h2.inventory.getRevision();
  const ate = h2.dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_a2_eat_once' });
  assert.equal(ate.ok, true, ate.reason);
  assert.equal(h2.cooking.activeMealBuff.recipeId, SOUP_RECIPE_ID);
  assert.equal(h2.inventory.getRevision(), revBeforeEat);
  assert.equal(h2.inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
  assert.ok(h2.inventory.getEntryByInstanceId('ada', hotSoupId));
  assert.equal(h2.events.length, 1);

  // Verified tavern-purchase grant on empty pouch also succeeds without touching the spare stack.
  const tavernBridge = createDiningServingBridge(h2.cooking);
  t.after(() => tavernBridge.release());
  const tavernCtx = { actorId: 'ada', alreadyConsumedFromInventory: true };
  tavernBridge.issueDeductionGrant(tavernCtx, {
    actorId: 'ada',
    recipeId: SOUP_RECIPE_ID,
    redemptionKey: 'single:srv_tavern_once',
    source: 'tavern_purchase',
  });
  const tavernRes = h2.cooking.consumeMeal(SOUP_RECIPE_ID, tavernCtx);
  assert.equal(tavernRes.ok, true, tavernRes.reason);
  assert.equal(h2.inventory.getRevision(), revBeforeEat);
  assert.equal(h2.inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);

  // 5. Real uninstanced stock deducts once; once depleted, a repeat direct call rejects and leaves hot instance untouched;
  //    explicit instanced dish in pouch + inventory still deducts the exact instance.
  const consumeReal = h2.cooking.consumeMeal(SOUP_RECIPE_ID);
  assert.equal(consumeReal.ok, true, consumeReal.reason);
  assert.equal(h2.inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 0);
  assert.ok(h2.inventory.getEntryByInstanceId('ada', hotSoupId));
  assert.equal(h2.events.length, 2);

  const revAfterDeplete = h2.inventory.getRevision();
  const cookAfterDeplete = captureCookingState(h2.cooking);
  const consumeDepleted = h2.cooking.consumeMeal(SOUP_RECIPE_ID);
  assert.equal(consumeDepleted.ok, false);
  assert.equal(consumeDepleted.reason, 'dish_not_found');
  assert.equal(h2.inventory.getRevision(), revAfterDeplete);
  assert.ok(h2.inventory.getEntryByInstanceId('ada', hotSoupId));
  assert.deepEqual(captureCookingState(h2.cooking), cookAfterDeplete);
  assert.equal(h2.events.length, 2);

  h2.cooking.cookedDishes.push(makeInstancedDish(SOUP_RECIPE, hotSoupId));
  const consumeInst = h2.cooking.consumeMeal(hotSoupId, { actorId: 'ada', commandId: 'cmd_a2_eat_hot' });
  assert.equal(consumeInst.ok, true, consumeInst.reason);
  assert.equal(h2.inventory.getEntryByInstanceId('ada', hotSoupId), null);
  assert.equal(h2.cooking.cookedDishes.length, 0);
  assert.equal(h2.events.length, 3);
});

test('CraftingStationTransactionService: failed crafting fee requires committed failure receipt, actual consumption, and station revision (incl. zero-material, replay, rollback)', (t) => {
  const eventBus = new EventBus({ strictValidation: true });
  const feeEvents = [];
  eventBus.subscribe('economy.ledger_committed', (ev) => feeEvents.push(ev));
  const inventory = new InventoryService({ defaultMaxSlots: 16, eventBus });
  const existingSwordId = createInstanceId({ deterministicSeed: 't20_existing_sword' });
  inventory.ensureActor('player', [
    { itemId: 'ingot_folded_fine_steel', quantity: 10 },
    { itemId: 'ingot_naval_brass', quantity: 10 },
    { itemId: 'blacksmith_hammer', quantity: 1, durability: 40, maxDurability: 40 },
    { itemId: 'wpn_cold_iron_longsword', quantity: 1, instanceId: existingSwordId },
    { itemId: 'concentrated_ore_hematite_iron', quantity: 6 },
    { itemId: 'fuel_anthracite_coal', quantity: 2 },
    { itemId: 'flux_limestone_chunk', quantity: 2 },
  ]);
  const ledger = new EconomyLedger({
    eventBus,
    initialBalancesGp: { player: 100 }, // 10000 cp
  });
  const production = new ProductionService({ inventoryService: inventory, eventBus });
  const tx = new CraftingStationTransactionService({
    inventoryService: inventory,
    productionService: production,
    economyLedger: ledger,
    eventBus,
  });
  t.after(() => {
    tx.dispose();
    production.dispose();
    ledger.dispose();
    inventory.dispose();
  });

  tx.registerAnvilStation('anvil_1');

  // 1. Rolled-back CRAFT_FAILED (DUPLICATE_INSTANCE on produced) with consumeOnFailure: true MUST roll back fee!
  const balBeforeDup = ledger.getBalanceCp('player');
  const revBeforeDup = production.getStationRevision('anvil_1');
  const dupFail = tx.forgeAtAnvil({
    commandId: 'cmd_dup_output',
    actorId: 'player',
    stationId: 'anvil_1',
    recipeId: 'anvil_cold_iron_longsword',
    consumed: [{ itemId: 'ingot_folded_fine_steel', quantity: 2 }],
    produced: [{ itemId: 'wpn_cold_iron_longsword', quantity: 1, instanceId: existingSwordId }],
    toolDurabilityCost: 0,
    craftFeeCp: 500,
    consumeOnFailure: true,
  });
  assert.equal(dupFail.ok, false);
  assert.equal(dupFail.code, PRODUCTION_ERROR_CODES.CRAFT_FAILED);
  assert.equal(dupFail.feeDebitedCp, 0);
  assert.equal(ledger.getBalanceCp('player'), balBeforeDup);
  assert.equal(ledger.getEntries('player').length, 0);
  assert.equal(production.getStationRevision('anvil_1'), revBeforeDup);
  assert.equal(inventory.getItemCount('player', 'ingot_folded_fine_steel'), 10);
  assert.equal(feeEvents.length, 0);
  // Same commandId can be retried because the rolled-back failure was not cached.
  const retryDup = tx.forgeAtAnvil({
    commandId: 'cmd_dup_output',
    actorId: 'player',
    stationId: 'anvil_1',
    consumed: [],
    produced: [{ itemId: 'iron_nail', quantity: 1 }],
    toolDurabilityCost: 0,
    craftFeeCp: 100,
  });
  assert.equal(retryDup.ok, true, retryDup.reason);
  assert.equal(ledger.getBalanceCp('player'), 9900);
  assert.equal(feeEvents.length, 1);

  // 2. Non-committed craft failure (consumeOnFailure: false) rolls back fee.
  const preserveFail = tx.forgeAtAnvil({
    commandId: 'cmd_fail_preserve',
    actorId: 'player',
    stationId: 'anvil_1',
    consumed: [{ itemId: 'ingot_folded_fine_steel', quantity: 2 }],
    produced: [],
    toolDurabilityCost: 0,
    craftFeeCp: 400,
    craftSucceeded: false,
    consumeOnFailure: false,
  });
  assert.equal(preserveFail.ok, false);
  assert.equal(preserveFail.feeDebitedCp, 0);
  assert.equal(ledger.getBalanceCp('player'), 9900);
  assert.equal(feeEvents.length, 1);

  // 3. Real committed failure with materials + consumeOnFailure: true keeps fee and replays idempotently.
  const revBeforeMatFail = production.getStationRevision('anvil_1');
  const matFail = tx.forgeAtAnvil({
    commandId: 'cmd_fail_consume_mat',
    actorId: 'player',
    stationId: 'anvil_1',
    consumed: [{ itemId: 'ingot_folded_fine_steel', quantity: 2 }],
    produced: [],
    tool: { itemId: 'blacksmith_hammer' },
    toolDurabilityCost: 2,
    craftFeeCp: 350,
    craftSucceeded: false,
    consumeOnFailure: true,
  });
  assert.equal(matFail.ok, false);
  assert.equal(matFail.code, PRODUCTION_ERROR_CODES.CRAFT_FAILED);
  assert.equal(matFail.feeDebitedCp, 350);
  assert.equal(matFail.stationRevision, revBeforeMatFail + 1);
  assert.equal(ledger.getBalanceCp('player'), 9550);
  assert.equal(inventory.getItemCount('player', 'ingot_folded_fine_steel'), 8);
  assert.equal(feeEvents.length, 2);

  const matReplay = tx.forgeAtAnvil({
    commandId: 'cmd_fail_consume_mat',
    actorId: 'player',
    stationId: 'anvil_1',
    consumed: [{ itemId: 'ingot_folded_fine_steel', quantity: 2 }],
    produced: [],
    tool: { itemId: 'blacksmith_hammer' },
    toolDurabilityCost: 2,
    craftFeeCp: 350,
    craftSucceeded: false,
    consumeOnFailure: true,
  });
  assert.equal(matReplay.ok, false);
  assert.equal(matReplay.idempotentReplay, true);
  assert.equal(matReplay.feeDebitedCp, 350);
  assert.equal(ledger.getBalanceCp('player'), 9550);
  assert.equal(inventory.getItemCount('player', 'ingot_folded_fine_steel'), 8);
  assert.equal(feeEvents.length, 2);

  // 4. Zero-material committed failure (consumed: [], craftSucceeded: false, consumeOnFailure: true) keeps fee!
  const revBeforeZero = production.getStationRevision('anvil_1');
  const zeroFail = tx.forgeAtAnvil({
    commandId: 'cmd_fail_zero_mat',
    actorId: 'player',
    stationId: 'anvil_1',
    consumed: [],
    produced: [],
    toolDurabilityCost: 0,
    craftFeeCp: 250,
    craftSucceeded: false,
    consumeOnFailure: true,
  });
  assert.equal(zeroFail.ok, false);
  assert.equal(zeroFail.code, PRODUCTION_ERROR_CODES.CRAFT_FAILED);
  assert.deepEqual(zeroFail.consumed, []);
  assert.equal(zeroFail.feeDebitedCp, 250);
  assert.equal(zeroFail.stationRevision, revBeforeZero + 1);
  assert.equal(ledger.getBalanceCp('player'), 9300);
  assert.equal(feeEvents.length, 3);

  // Zero-material committed failure with tool durability cost also keeps fee.
  const zeroToolFail = tx.forgeAtAnvil({
    commandId: 'cmd_fail_zero_tool',
    actorId: 'player',
    stationId: 'anvil_1',
    consumed: [],
    produced: [],
    tool: { itemId: 'blacksmith_hammer' },
    toolDurabilityCost: 2,
    craftFeeCp: 150,
    craftSucceeded: false,
    consumeOnFailure: true,
  });
  assert.equal(zeroToolFail.ok, false);
  assert.equal(zeroToolFail.feeDebitedCp, 150);
  assert.equal(zeroToolFail.toolDurabilityDelta, -2);
  assert.equal(ledger.getBalanceCp('player'), 9150);
  assert.equal(feeEvents.length, 4);

  // 5. Replay across fresh CraftingStationTransactionService (empty _receipts, shared production & ledger)
  //    must NOT double-charge, and command_conflict with a different request must roll back fee!
  const txShared = new CraftingStationTransactionService({
    inventoryService: inventory,
    productionService: production,
    economyLedger: ledger,
    eventBus,
  });
  t.after(() => txShared.dispose());
  txShared.registerAnvilStation('anvil_1');

  const sharedReplay = txShared.forgeAtAnvil({
    commandId: 'cmd_fail_consume_mat',
    actorId: 'player',
    stationId: 'anvil_1',
    consumed: [{ itemId: 'ingot_folded_fine_steel', quantity: 2 }],
    produced: [],
    tool: { itemId: 'blacksmith_hammer' },
    toolDurabilityCost: 2,
    craftFeeCp: 350,
    craftSucceeded: false,
    consumeOnFailure: true,
  });
  assert.equal(sharedReplay.ok, false);
  assert.equal(sharedReplay.idempotentReplay, true);
  assert.equal(sharedReplay.feeDebitedCp, 350);
  assert.equal(ledger.getBalanceCp('player'), 9150);
  assert.equal(inventory.getItemCount('player', 'ingot_folded_fine_steel'), 8);
  assert.equal(feeEvents.length, 4);

  // Fresh ledger + shared production (already has committed failure receipt): replay must NOT debit fresh ledger.
  const freshLedger = new EconomyLedger({ initialBalancesGp: { player: 50 } });
  const txFreshLedger = new CraftingStationTransactionService({
    inventoryService: inventory,
    productionService: production,
    economyLedger: freshLedger,
  });
  t.after(() => {
    txFreshLedger.dispose();
    freshLedger.dispose();
  });
  txFreshLedger.registerAnvilStation('anvil_1');
  const freshReplay = txFreshLedger.forgeAtAnvil({
    commandId: 'cmd_fail_zero_mat',
    actorId: 'player',
    stationId: 'anvil_1',
    consumed: [],
    produced: [],
    toolDurabilityCost: 0,
    craftFeeCp: 250,
    craftSucceeded: false,
    consumeOnFailure: true,
  });
  assert.equal(freshReplay.ok, false);
  assert.equal(freshReplay.idempotentReplay, true);
  assert.equal(freshReplay.feeDebitedCp, 0);
  assert.equal(freshLedger.getBalanceCp('player'), 5000);

  // command_conflict against existing production receipt (different craftSucceeded) rolls back fee.
  const conflictRes = txFreshLedger.forgeAtAnvil({
    commandId: 'cmd_fail_consume_mat',
    actorId: 'player',
    stationId: 'anvil_1',
    consumed: [{ itemId: 'ingot_folded_fine_steel', quantity: 2 }],
    produced: [],
    toolDurabilityCost: 0,
    craftFeeCp: 350,
    craftSucceeded: true,
    consumeOnFailure: true,
  });
  assert.equal(conflictRes.ok, false);
  assert.equal(conflictRes.code, PRODUCTION_ERROR_CODES.CRAFT_FAILED);
  assert.equal(conflictRes.feeDebitedCp, 0);
  assert.equal(freshLedger.getBalanceCp('player'), 5000);

  // 5b. Serialize/hydrate round-trip of committed failure receipt preserves idempotentReplay and feeDebitedCp.
  const txSnap = roundTrip(tx.serialize());
  const txRestored = new CraftingStationTransactionService({
    inventoryService: inventory,
    economyLedger: ledger,
  });
  t.after(() => txRestored.dispose());
  txRestored.hydrate(txSnap);
  const hydratedReplay = txRestored.forgeAtAnvil({
    commandId: 'cmd_fail_zero_mat',
    actorId: 'player',
    stationId: 'anvil_1',
    consumed: [],
    produced: [],
    toolDurabilityCost: 0,
    craftFeeCp: 250,
    craftSucceeded: false,
    consumeOnFailure: true,
  });
  assert.equal(hydratedReplay.ok, false);
  assert.equal(hydratedReplay.idempotentReplay, true);
  assert.equal(hydratedReplay.feeDebitedCp, 250);
  assert.equal(ledger.getBalanceCp('player'), 9150);

  // 5c. pourCrucible zero-material failure drains crucible only when production commits failure.
  tx.registerSmeltingFurnace('furnace_pour', 'royal_capital_foundry');
  assert.equal(
    tx.chargeFurnace({
      commandId: 'cmd_charge_pour',
      actorId: 'player',
      facilityId: 'furnace_pour',
      fuelItemId: 'fuel_anthracite_coal',
      fluxItemId: 'flux_limestone_chunk',
      concentrates: { concentrated_ore_hematite_iron: 3 },
    }).ok,
    true
  );
  const pourFail = tx.pourCrucible({
    commandId: 'cmd_pour_fail_cold',
    actorId: 'player',
    facilityId: 'furnace_pour',
    castingRecipeId: 'ingot_folded_fine_steel',
    consumeOnFailure: true,
  });
  assert.equal(pourFail.ok, false);
  assert.equal(pourFail.code, PRODUCTION_ERROR_CODES.CRAFT_FAILED);
  assert.deepEqual(tx.getFurnaceState('furnace_pour').chargedConcentrates, {});

  // 6. Stub ProductionService claiming CRAFT_FAILED with non-empty consumed but no receipt / no revision bump / no inventory drop
  //    or throwing during commit MUST roll back fee and skip station callback.
  const stubCases = ['no_receipt_no_rev', 'receipt_no_inv_deduct', 'throws'];
  for (const mode of stubCases) {
    const sInv = new InventoryService({ defaultMaxSlots: 8 });
    sInv.ensureActor('player', [{ itemId: 'ingot_folded_fine_steel', quantity: 4 }]);
    const sLedger = new EconomyLedger({ initialBalancesGp: { player: 20 } });
    let stRev = 0;
    const receipts = new Map();
    const stubProd = {
      getStation: (id) => ({ stationId: id, domain: 'crafting', revision: stRev, remainingCharges: null, metadata: {} }),
      registerStation: () => {},
      getStationRevision: () => stRev,
      getReceipt: (id) => receipts.get(id) ?? null,
      commit: (req) => {
        if (mode === 'throws') throw new Error('prod_boom');
        if (mode === 'receipt_no_inv_deduct') {
          stRev += 1;
          const r = Object.freeze({
            ok: false,
            code: PRODUCTION_ERROR_CODES.CRAFT_FAILED,
            stationId: req.stationId,
            recipeId: req.recipeId ?? null,
            consumed: [{ itemId: 'ingot_folded_fine_steel', quantity: 2 }],
            produced: [],
            toolDurabilityDelta: 0,
            stationRevision: stRev,
            elapsedGameSeconds: 0,
            reason: 'fake_consumed',
            events: [],
          });
          receipts.set(req.commandId, r);
          return r;
        }
        return Object.freeze({
          ok: false,
          code: PRODUCTION_ERROR_CODES.CRAFT_FAILED,
          stationId: req.stationId,
          recipeId: req.recipeId ?? null,
          consumed: [{ itemId: 'ingot_folded_fine_steel', quantity: 2 }],
          produced: [],
          toolDurabilityDelta: 0,
          stationRevision: stRev,
          elapsedGameSeconds: 0,
          reason: 'rolled_back_stub',
          events: [],
        });
      },
      dispose: () => {},
    };
    const sTx = new CraftingStationTransactionService({
      inventoryService: sInv,
      productionService: stubProd,
      economyLedger: sLedger,
    });
    t.after(() => {
      sTx.dispose();
      sLedger.dispose();
      sInv.dispose();
    });
    if (mode === 'throws') {
      assert.throws(() =>
        sTx.forgeAtAnvil({
          commandId: `cmd_stub_${mode}`,
          actorId: 'player',
          stationId: 'anvil_stub',
          consumed: [{ itemId: 'ingot_folded_fine_steel', quantity: 2 }],
          produced: [],
          toolDurabilityCost: 0,
          craftFeeCp: 500,
          craftSucceeded: false,
          consumeOnFailure: true,
        })
      );
    } else {
      const r = sTx.forgeAtAnvil({
        commandId: `cmd_stub_${mode}`,
        actorId: 'player',
        stationId: 'anvil_stub',
        consumed: [{ itemId: 'ingot_folded_fine_steel', quantity: 2 }],
        produced: [],
        toolDurabilityCost: 0,
        craftFeeCp: 500,
        craftSucceeded: false,
        consumeOnFailure: true,
      });
      assert.equal(r.ok, false);
      assert.equal(r.feeDebitedCp, 0, `expected fee rollback for mode=${mode}`);
    }
    assert.equal(sLedger.getBalanceCp('player'), 2000, `ledger balance untouched for mode=${mode}`);
    assert.equal(sLedger.getEntries('player').length, 0);
  }
});

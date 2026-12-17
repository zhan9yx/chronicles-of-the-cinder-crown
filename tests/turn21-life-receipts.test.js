import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { EventBus } from '../src/core/EventBus.js';
import { createInstanceId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import {
  EconomyLedger,
  ProductionService,
  TransactionCoordinator,
} from '../src/domain/economy/index.js';
import { professionCatalog } from '../src/domain/professions/ProfessionCatalog.js';
import {
  CULINARY_RECIPES,
  CookingSystemV10,
  FishingAndCookingManager,
  FishingSystemV10,
  FISHING_STATES,
  createDiningServingBridge,
  loadTablewareAndDiningPlatingBridge,
} from '../src/systems/FishingAndCookingSystem.js';
import { DiningSessionCoordinator } from '../src/extensions/life/DiningSessionCoordinator.js';
import {
  C7_SEASONAL_FLORA_BY_ID,
  FarmingAndHusbandrySystem,
} from '../src/systems/FarmingAndHusbandry3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const SOUP_RECIPE_ID = 'recipe_03_greyhaven_cream_snow_crab_bisque';
const MAIN_RECIPE_ID = 'recipe_01_pan_seared_trout_lemongrass';
const SOUP_RECIPE = CULINARY_RECIPES.find((r) => r.id === SOUP_RECIPE_ID);
const MAIN_RECIPE = CULINARY_RECIPES.find((r) => r.id === MAIN_RECIPE_ID);
const SOUP_ITEM_ID = `dish_${SOUP_RECIPE_ID}`;
const EXPECTED_RECEIPT_KEYS = [
  'actorId',
  'commandId',
  'operation',
  'sourceId',
  'stationId',
  'stationRevision',
  'worldId',
];

const roundTrip = (value) => JSON.parse(JSON.stringify(value));

function assertValidCompletionReceipt(receipt, expected = {}) {
  assert.ok(receipt && typeof receipt === 'object', 'receipt must be an object');
  assert.equal(Object.isFrozen(receipt), true, 'receipt must be frozen');
  assert.deepEqual(
    Object.keys(receipt).sort(),
    EXPECTED_RECEIPT_KEYS,
    'receipt must contain exact 7 fields without XP, delta, quantity, or rank'
  );
  for (const [k, v] of Object.entries(expected)) {
    assert.equal(receipt[k], v, `receipt.${k} mismatch`);
  }
}

function makeRecordingPort(handler = null) {
  const receipts = [];
  const gaps = [];
  let disposed = false;
  return {
    receipts,
    gaps,
    get disposed() {
      return disposed;
    },
    recordCompletion(receipt) {
      if (typeof handler === 'function') {
        const res = handler(receipt, receipts);
        if (res?.ok === true) receipts.push(receipt);
        return res;
      }
      receipts.push(receipt);
      return { ok: true };
    },
    onGap(gap) {
      gaps.push(gap);
    },
    dispose() {
      disposed = true;
    },
  };
}

function makeInstancedDish(recipe, instanceId, startedAtGameSec = 100) {
  return {
    uid: instanceId,
    instanceId,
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
    thermalStatus: Object.freeze({ kind: 'warm', startedAtGameSec }),
    buffEffects: roundTrip(recipe.buffEffects || { tempHp: 6 }),
  };
}

function makeDiningHarness(
  t,
  { initialItems = [], withInventory = true, withTransactions = false, totalGameSeconds = 100 } = {}
) {
  const clock = new WorldClock({ totalGameSeconds });
  const eventBus = new EventBus({ strictValidation: true });
  const removedEvents = [];
  eventBus.subscribe('inventory.items_removed', (ev) => removedEvents.push(ev));
  const inventory = withInventory ? new InventoryService({ defaultMaxSlots: 16, eventBus }) : null;
  if (inventory) {
    inventory.ensureActor('ada', initialItems);
  }
  const economy = withTransactions
    ? new EconomyLedger({
        clock: clock.asReadonly(),
        initialBalancesGp: { ada: 500, merchant_tavern: 1000 },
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
  const cooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: inventory,
    actorId: 'ada',
  });
  const dining = new DiningSessionCoordinator({
    worldClock: clock,
    inventoryService: inventory,
    cookingSystem: cooking,
    economyLedger: economy,
    transactionCoordinator: transactions,
    eventBus,
  });
  dining.registerDiningTableWithSeats({
    tableId: 'oak',
    position: { x: 0, y: 0, z: 0 },
    seatCount: 4,
    merchantId: 'merchant_tavern',
  });
  t.after(() => {
    dining.dispose();
    cooking.dispose();
    if (inventory) inventory.dispose();
    if (economy) economy.dispose();
    clock.dispose();
  });
  return { clock, eventBus, removedEvents, inventory, economy, production, transactions, cooking, dining };
}

function makeLifeHarness(
  t,
  { maxSlots = 32, actorId = 'ada', worldId = 'world_alpha', withProduction = true, initialItems = [], portHandler = null, bindPort = true } = {}
) {
  const clock = new WorldClock({ totalGameSeconds: 1000 });
  const economy = new EconomyLedger({
    clock: clock.asReadonly(),
    initialBalancesGp: { [actorId]: 400 },
  });
  const inventory = new InventoryService({ defaultMaxSlots: maxSlots, defaultMaxStackSize: 99 });
  inventory.ensureActor(actorId, initialItems);
  const production = withProduction ? new ProductionService({ inventoryService: inventory }) : null;
  const port = makeRecordingPort(portHandler);
  const completionPort = bindPort ? port : null;

  const manager = new FishingAndCookingManager({
    seed: 't21-life-seed',
    worldId,
    completionPort,
  });
  manager.bindDomainServices({
    actorId,
    worldId,
    completionPort,
    inventoryService: inventory,
    productionService: production,
    economyLedger: economy,
    worldClock: clock,
  });
  if (typeof manager.bindWorldClock === 'function') {
    manager.bindWorldClock(clock);
  }
  const farming = new FarmingAndHusbandrySystem({
    seed: 't21-farm-seed',
    actorId,
    worldId,
    completionPort,
    inventoryService: inventory,
    productionService: production,
    economyLedger: economy,
    worldClock: clock,
  });
  farming.linkCookingAndTradeSystems({ fishingAndCookingManager: manager });

  t.after(() => {
    farming.dispose();
    manager.dispose();
    inventory.dispose();
    economy.dispose();
    clock.dispose();
  });
  return { clock, economy, inventory, production, port, manager, fishing: manager.fishing, cooking: manager.cooking, farming };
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

function fillInventoryToLeave(inventory, actorId, freeSlots) {
  const cap = inventory.getCapacity(actorId);
  const toFill = cap.maxSlots - cap.usedSlots - freeSlots;
  if (toFill <= 0) return;
  const filler = [];
  for (let i = 0; i < toFill; i += 1) {
    filler.push({ itemId: `filler_stone_${i}`, quantity: 1 });
  }
  const res = inventory.addItems(actorId, filler);
  assert.equal(res.ok, true, res.error || res.reason);
}

function prepareBitingFish(fishing, { commandId = undefined, forcedFishId = 'fish_emerald_rainbow_trout', forcedTreasure = false } = {}) {
  const castRes = fishing.startCast({
    spotId: 'spot_mill_arch_pool',
    forcedFishId,
    ...(commandId !== undefined ? { commandId } : {}),
  });
  assert.equal(castRes.ok, true, castRes.reason);
  fishing.state = FISHING_STATES.WAITING_BITE;
  fishing.session.biteSplashActive = true;
  if (forcedTreasure) {
    fishing.session.hasSunkenTreasure = true;
    fishing.session.treasureGoldGp = 35;
  }
  return castRes;
}

/* ============================================================================
 * 1. A1: Literal lazy import for TablewareAndDiningPlating3D
 * ========================================================================== */

test('A1: loadTablewareAndDiningPlatingBridge uses literal dynamic import and loads catalog', async () => {
  const srcPath = path.join(REPO_ROOT, 'src/systems/FishingAndCookingSystem.js');
  const src = fs.readFileSync(srcPath, 'utf8');
  const fnMatch = src.match(/export async function loadTablewareAndDiningPlatingBridge\s*\([\s\S]*?\n\}/);
  assert.ok(fnMatch, 'loadTablewareAndDiningPlatingBridge definition not found');
  assert.match(fnMatch[0], /import\(\s*['"]\.\/TablewareAndDiningPlating3D\.js['"]\s*\)/);
  assert.doesNotMatch(fnMatch[0], /import\(\s*modPath\s*\)/);

  const mod = await loadTablewareAndDiningPlatingBridge();
  assert.ok(mod && typeof mod === 'object');
  assert.ok(mod.TABLEWARE_VESSELS_24_CATALOG, 'expected TABLEWARE_VESSELS_24_CATALOG export');
});

/* ============================================================================
 * 2. Legacy-stack serving (empty pouch) & hot-dish interleaving
 * ========================================================================== */

for (const order of ['instanced_first', 'legacy_first']) {
  test(`legacy-stack serving with empty pouch succeeds without double-deduct or touching hot dish (${order})`, (t) => {
    const hotId = createInstanceId({ deterministicSeed: `t21_hot_${order}` });
    const initialItems =
      order === 'instanced_first'
        ? [
            { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotId },
            { itemId: SOUP_ITEM_ID, quantity: 2 },
          ]
        : [
            { itemId: SOUP_ITEM_ID, quantity: 2 },
            { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotId },
          ];
    const { inventory, cooking, dining, removedEvents } = makeDiningHarness(t, { initialItems });
    assert.equal(cooking.cookedDishes.length, 0);
    assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

    const serve1 = dining.serveCookedDishFromInventory({
      actorId: 'ada',
      tableId: 'oak',
      recipeId: SOUP_RECIPE_ID,
      servingId: `srv_leg_1_${order}`,
      commandId: `cmd_srv_1_${order}`,
    });
    assert.equal(serve1.ok, true, serve1.reason);
    assert.equal(inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
    assert.ok(inventory.getEntryByInstanceId('ada', hotId));
    assert.equal(removedEvents.length, 1);

    const revAfterServe1 = inventory.getRevision();
    const eat1 = dining.consumeServedMeal({
      actorId: 'ada',
      tableId: 'oak',
      commandId: `cmd_eat_1_${order}`,
    });
    assert.equal(eat1.ok, true, eat1.reason);
    assert.equal(eat1.buffResult.ok, true);
    assert.equal(cooking.activeMealBuff.recipeId, SOUP_RECIPE_ID);
    assert.equal(inventory.getRevision(), revAfterServe1, 'must not double-deduct on consume');
    assert.equal(inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 1);
    assert.ok(inventory.getEntryByInstanceId('ada', hotId));
    assert.equal(removedEvents.length, 1);

    // Idempotent replay of consumeServedMeal with same commandId
    const eat1Replay = dining.consumeServedMeal({
      actorId: 'ada',
      tableId: 'oak',
      commandId: `cmd_eat_1_${order}`,
    });
    assert.equal(eat1Replay.ok, true);
    assert.equal(eat1Replay.idempotentReplay, true);
    assert.equal(inventory.getRevision(), revAfterServe1);

    // Re-injecting consumed currentServing with a new commandId rejects as already redeemed
    const session = dining._sessionsByActor.get('ada');
    session.currentServing = {
      source: 'cooked_inventory',
      servingId: serve1.servingId,
      recipeId: SOUP_RECIPE_ID,
      dishInstance: null,
      deductedItemId: SOUP_ITEM_ID,
      deductedSlot: serve1.deductedSlot ?? {
        itemId: SOUP_ITEM_ID,
        uninstancedOnly: true,
        quantity: 1,
        slotIndex: order === 'instanced_first' ? 1 : 0,
        inventoryRevision: revAfterServe1,
        inventoryCommandId: null,
      },
    };
    const doubleEat = dining.consumeServedMeal({
      actorId: 'ada',
      tableId: 'oak',
      commandId: `cmd_eat_1_dup_${order}`,
    });
    assert.equal(doubleEat.ok, false);
    assert.ok(
      doubleEat.reason === 'serving_already_redeemed' || doubleEat.reason === 'unverified_deduction',
      `unexpected reason: ${doubleEat.reason}`
    );
    session.currentServing = null;
    assert.equal(inventory.getRevision(), revAfterServe1);

    // Serve second legacy unit by dishItemId only (no recipeId)
    const serve2 = dining.serveCookedDishFromInventory({
      actorId: 'ada',
      tableId: 'oak',
      dishItemId: SOUP_ITEM_ID,
      servingId: `srv_leg_2_${order}`,
      commandId: `cmd_srv_2_${order}`,
    });
    assert.equal(serve2.ok, true, serve2.reason);
    assert.equal(inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 0);
    assert.ok(inventory.getEntryByInstanceId('ada', hotId));

    const eat2 = dining.consumeServedMeal({
      actorId: 'ada',
      tableId: 'oak',
      commandId: `cmd_eat_2_${order}`,
    });
    assert.equal(eat2.ok, true, eat2.reason);
    assert.ok(inventory.getEntryByInstanceId('ada', hotId));

    // Third serve with only hot instanced dish remaining fails
    const serve3 = dining.serveCookedDishFromInventory({
      actorId: 'ada',
      tableId: 'oak',
      recipeId: SOUP_RECIPE_ID,
      servingId: `srv_leg_3_${order}`,
      commandId: `cmd_srv_3_${order}`,
    });
    assert.equal(serve3.ok, false);
    assert.equal(serve3.code, 'MISSING_DISH_IN_INVENTORY');
    assert.ok(inventory.getEntryByInstanceId('ada', hotId));
  });
}

/* ============================================================================
 * 3. Forgery, tampering, cross-bridge, tavern, expiry, revocation, rollback, save/restore
 * ========================================================================== */

test('legacy-stack serving rejects forged auth, tampering, cross-actor, cross-bridge, and inventory rebind', (t) => {
  const { inventory, cooking, dining } = makeDiningHarness(t, {
    initialItems: [{ itemId: SOUP_ITEM_ID, quantity: 3 }],
  });
  inventory.ensureActor('bob', []);
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);
  assert.equal(dining.seatDiner({ actorId: 'bob', tableId: 'oak', seatIndex: 1 }).ok, true);

  // Direct forged flag rejected
  const direct = cooking.consumeMeal(SOUP_RECIPE_ID, { alreadyConsumedFromInventory: true });
  assert.equal(direct.ok, false);
  assert.equal(direct.reason, 'unverified_deduction');

  // Injected forged session.currentServing rejected
  const adaSession = dining._sessionsByActor.get('ada');
  adaSession.currentServing = {
    source: 'cooked_inventory',
    servingId: 'srv_forged_99',
    recipeId: SOUP_RECIPE_ID,
    dishInstance: null,
  };
  const forgedConsume = dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_forged_1' });
  assert.equal(forgedConsume.ok, false);
  assert.equal(forgedConsume.reason, 'unverified_deduction');
  adaSession.currentServing = null;

  // Serve real legacy stack, then tamper fields
  const served = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_real_tamper',
    commandId: 'cmd_srv_real_tamper',
  });
  assert.equal(served.ok, true);
  const savedServing = roundTrip(adaSession.currentServing);

  // Tamper recipeId
  adaSession.currentServing = { ...roundTrip(savedServing), recipeId: MAIN_RECIPE_ID };
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_t_recipe' }).reason,
    'unverified_deduction'
  );

  // Tamper deductedItemId
  adaSession.currentServing = { ...roundTrip(savedServing), deductedItemId: `dish_${MAIN_RECIPE_ID}` };
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_t_item' }).reason,
    'unverified_deduction'
  );

  // Tamper slotIndex
  adaSession.currentServing = {
    ...roundTrip(savedServing),
    deductedSlot: { ...savedServing.deductedSlot, slotIndex: 7 },
  };
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_t_slot' }).reason,
    'unverified_deduction'
  );

  // Move to another actor
  const bobSession = dining._sessionsByActor.get('bob');
  bobSession.currentServing = roundTrip(savedServing);
  assert.equal(
    dining.consumeServedMeal({ actorId: 'bob', tableId: 'oak', commandId: 'cmd_t_actor' }).reason,
    'unverified_deduction'
  );
  bobSession.currentServing = null;

  // Second bridge on same cooking cannot issue a grant for the first bridge's servingId
  const otherBridge = createDiningServingBridge(cooking);
  t.after(() => otherBridge.release());
  const crossGrant = otherBridge.issueDeductionGrant(
    { actorId: 'ada', alreadyConsumedFromInventory: true },
    {
      actorId: 'ada',
      servingId: 'srv_real_tamper',
      dishUid: 'srv_real_tamper',
      recipeId: SOUP_RECIPE_ID,
      itemId: SOUP_ITEM_ID,
      redemptionKey: 'single:srv_real_tamper',
      source: 'cooked_inventory',
      legacyStack: true,
    }
  );
  assert.equal(crossGrant, null);

  // Even using a forged dish object with a registered legacy voucher on the same bridge is rejected
  const regHandle = otherBridge.registerLegacyServing({
    servingId: 'srv_forged_obj',
    redemptionKey: 'single:srv_forged_obj',
    actorId: 'ada',
    recipeId: SOUP_RECIPE_ID,
    itemId: SOUP_ITEM_ID,
    uninstancedOnly: true,
    quantity: 1,
    slotIndex: 0,
    inventoryRevision: inventory.getRevision(),
    inventoryCommandId: 'cmd_x',
    inventoryRef: inventory,
  });
  assert.ok(regHandle, 'expected valid voucher handle');
  const forgedObjCtx = { actorId: 'ada', alreadyConsumedFromInventory: true };
  const forgedObjGrant = otherBridge.issueDeductionGrant(forgedObjCtx, {
    actorId: 'ada',
    servingId: 'srv_forged_obj',
    dishUid: 'srv_forged_obj',
    recipeId: SOUP_RECIPE_ID,
    itemId: SOUP_ITEM_ID,
    quantity: 1,
    slotIndex: 0,
    inventoryRevision: inventory.getRevision(),
    inventoryCommandId: 'cmd_x',
    inventoryRef: inventory,
    redemptionKey: 'single:srv_forged_obj',
    source: 'cooked_inventory',
    legacyStack: true,
  });
  assert.ok(forgedObjGrant, 'expected valid grant handle');
  const forgedObjRes = cooking.consumeMeal(
    { uid: 'srv_forged_obj', recipeId: SOUP_RECIPE_ID, buffEffects: { tempHp: 9999 } },
    forgedObjCtx
  );
  assert.equal(forgedObjRes.ok, false);
  assert.equal(forgedObjRes.reason, 'unverified_deduction');
  assert.equal(cooking.activeMealBuff, null);

  // Restore original serving, then rebind inventoryService -> invalidated
  adaSession.currentServing = roundTrip(savedServing);
  const newInv = new InventoryService({ defaultMaxSlots: 8 });
  t.after(() => newInv.dispose());
  newInv.ensureActor('ada', []);
  dining.bindServices({ inventoryService: newInv });
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_after_rebind' }).reason,
    'unverified_deduction'
  );
});

test('legacy-stack serving: leaveTable revocation, expiry, rollback & retry, tavern purchase, and save/restore', (t) => {
  const hotId = createInstanceId({ deterministicSeed: 't21_tavern_hot' });
  const { clock, inventory, cooking, dining } = makeDiningHarness(t, {
    withTransactions: true,
    totalGameSeconds: 200,
    initialItems: [
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotId },
      { itemId: SOUP_ITEM_ID, quantity: 4 },
    ],
  });
  cooking.cookedDishes.push(makeInstancedDish(SOUP_RECIPE, hotId, 200));
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  // 1. leaveTable revokes pending serving; survives serialize/restore
  const sLeave = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_leave_1',
    commandId: 'cmd_leave_1',
  });
  assert.equal(sLeave.ok, true);
  const leaverSnapshot = roundTrip(dining._sessionsByActor.get('ada').currentServing);
  dining.leaveTable('ada');
  const diningSnapAfterLeave = roundTrip(dining.serialize());
  dining.restore(diningSnapAfterLeave);
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);
  dining._sessionsByActor.get('ada').currentServing = leaverSnapshot;
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_eat_left' }).reason,
    'serving_expired'
  );
  dining._sessionsByActor.get('ada').currentServing = null;

  // 2. Explicit expiresAtGameSec rejects after advancing clock
  const sExp = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_exp_1',
    commandId: 'cmd_exp_1',
    expiresAtGameSec: 250,
  });
  assert.equal(sExp.ok, true);
  clock.advanceBy(60, 'exploration');
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_eat_exp' }).reason,
    'serving_expired'
  );
  dining._sessionsByActor.get('ada').currentServing = null;

  // 3. Rollback when consumeMeal throws, then retry succeeds once without double-deduction
  const sRetry = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_retry_1',
    commandId: 'cmd_retry_1',
  });
  assert.equal(sRetry.ok, true);
  const revBeforeRetry = inventory.getRevision();
  const origConsume = cooking.consumeMeal.bind(cooking);
  let shouldThrow = true;
  cooking.consumeMeal = (...args) => {
    if (shouldThrow) {
      shouldThrow = false;
      throw new Error('simulated_consume_crash');
    }
    return origConsume(...args);
  };
  const crashRes = dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_eat_crash' });
  assert.equal(crashRes.ok, false);
  assert.equal(crashRes.reason, 'transaction_failed');
  assert.equal(cooking.activeMealBuff, null);
  assert.equal(inventory.getRevision(), revBeforeRetry);

  const retryRes = dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_eat_retry_ok' });
  assert.equal(retryRes.ok, true, retryRes.reason);
  assert.equal(cooking.activeMealBuff.recipeId, SOUP_RECIPE_ID);
  assert.equal(inventory.getRevision(), revBeforeRetry);

  // 4. serveCookedDishFromInventory plating throw rolls back inventory & voucher; same servingId works afterward
  const revBeforePlating = inventory.getRevision();
  const origServePlating = dining._platingDirector.serveOrderOntoDiningTable3D.bind(dining._platingDirector);
  let failPlating = true;
  dining._platingDirector.serveOrderOntoDiningTable3D = (...args) => {
    if (failPlating) {
      failPlating = false;
      throw new Error('plating_crash');
    }
    return origServePlating(...args);
  };
  const platingFail = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_plate_1',
    commandId: 'cmd_plate_fail',
  });
  assert.equal(platingFail.ok, false);
  assert.equal(inventory.getRevision(), revBeforePlating);

  const platingOk = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_plate_1',
    commandId: 'cmd_plate_ok',
  });
  assert.equal(platingOk.ok, true, platingOk.reason);

  // 5. Cold save/restore mid-meal succeeds once; tampered save with missing slot or future revision rejects
  const midInvSnap = roundTrip(inventory.serialize());
  const midDiningSnap = roundTrip(dining.serialize());
  inventory.restore(midInvSnap);
  dining.restore(midDiningSnap);
  const revMid = inventory.getRevision();
  const afterRestoreEat = dining.consumeServedMeal({
    actorId: 'ada',
    tableId: 'oak',
    commandId: 'cmd_eat_restored',
  });
  assert.equal(afterRestoreEat.ok, true, afterRestoreEat.reason);
  assert.equal(inventory.getRevision(), revMid);

  // Tampered save: missing deductedSlot
  const tamperedMissingSlot = roundTrip(midDiningSnap);
  const adaEntry1 = tamperedMissingSlot.activeSessions.find((s) => s?.actorId === 'ada');
  assert.ok(adaEntry1?.currentServing, 'expected serialized currentServing');
  delete adaEntry1.currentServing.deductedSlot;
  dining.restore(tamperedMissingSlot);
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_eat_tamp_missing' }).reason,
    'unverified_deduction'
  );

  // Tampered save: future inventoryRevision
  const tamperedFutureRev = roundTrip(midDiningSnap);
  const adaEntry2 = tamperedFutureRev.activeSessions.find((s) => s?.actorId === 'ada');
  adaEntry2.currentServing.deductedSlot.inventoryRevision = inventory.getRevision() + 50;
  dining.restore(tamperedFutureRev);
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_eat_tamp_future' }).reason,
    'unverified_deduction'
  );
  dining._sessionsByActor.get('ada').currentServing = null;

  // 6. Tavern purchase touches neither hot pouch dish nor legacy inventory stack
  const legacyCountBeforeTavern = inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true });
  const revBeforeTavern = inventory.getRevision();
  const orderRes = dining.orderTavernMeal({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    commandId: 'cmd_tavern_1',
    unitPriceGp: 15,
  });
  assert.equal(orderRes.ok, true, orderRes.reason);
  const tavernEat = dining.consumeServedMeal({
    actorId: 'ada',
    tableId: 'oak',
    commandId: 'cmd_tavern_eat_1',
  });
  assert.equal(tavernEat.ok, true, tavernEat.reason);
  assert.equal(inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), legacyCountBeforeTavern);
  assert.equal(inventory.getRevision(), revBeforeTavern);
  assert.equal(cooking.cookedDishes.some((d) => d.instanceId === hotId), true);
  assert.ok(inventory.getEntryByInstanceId('ada', hotId));
});

test('legacy no-inventory serveCookedDishFromInventory rejects empty pouch and consumes real pouch dish', (t) => {
  const { cooking, dining } = makeDiningHarness(t, { withInventory: false });
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  // Empty pouch with no inventoryService must reject free recipe serving and consumption.
  const emptySrv = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_noinv_empty',
    commandId: 'cmd_noinv_empty',
  });
  assert.equal(emptySrv.ok, false);
  assert.equal(emptySrv.code, 'DISH_NOT_FOUND');
  assert.equal(emptySrv.reason, 'dish_not_found');
  assert.equal(dining.getActiveSession('ada').currentServing, null);
  assert.equal(dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 0);
  assert.equal(cooking.consumeMeal(SOUP_RECIPE_ID).reason, 'dish_not_found');
  assert.equal(cooking.activeMealBuff, null);
  assert.equal(cooking.chefXp, 0);
  assert.equal(cooking.culinaryXp, 0);
  assert.equal(dining.getMealProjection({ actorId: 'ada' }).source, 'none');

  // A real uninstanced pouch dish can be served, deducted, and consumed, and cannot be served a second time.
  const { instanceId: _omit, ...legacySoup } = makeInstancedDish(SOUP_RECIPE, 'legacy_noinv_soup_1');
  cooking.cookedDishes.push(legacySoup);
  const srv = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_noinv_1',
    commandId: 'cmd_noinv_1',
  });
  assert.equal(srv.ok, true, srv.reason);
  assert.equal(srv.dishUid, 'legacy_noinv_soup_1');
  assert.equal(cooking.cookedDishes.length, 0);
  assert.equal(dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 1);
  const eat = dining.consumeServedMeal({ actorId: 'ada', tableId: 'oak', commandId: 'cmd_noinv_eat' });
  assert.equal(eat.ok, true, eat.reason);
  assert.equal(eat.receipt.dishUid, 'legacy_noinv_soup_1');
  assert.equal(eat.receipt.recipeId, SOUP_RECIPE_ID);
  assert.equal(cooking.activeMealBuff.recipeId, SOUP_RECIPE_ID);
  assert.equal(cooking.chefXp, 0);
  assert.equal(cooking.culinaryXp, 0);
  assert.equal(dining.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 0);
  const proj = dining.getMealProjection({ actorId: 'ada' });
  assert.equal(proj.source, 'committed');
  assert.equal(proj.hud.dishUid, 'legacy_noinv_soup_1');
  assert.equal(proj.hud.recipeId, SOUP_RECIPE_ID);

  const replayEmpty = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    servingId: 'srv_noinv_2',
    commandId: 'cmd_noinv_2',
  });
  assert.equal(replayEmpty.ok, false);
  assert.equal(replayEmpty.code, 'DISH_NOT_FOUND');
  assert.equal(replayEmpty.reason, 'dish_not_found');
  assert.equal(dining.getActiveSession('ada').currentServing, null);
});

/* ============================================================================
 * 4. Fishing completion receipts & commit/XP ordering
 * ========================================================================== */

test('fishing emits 7-field receipt resolving to fishing, keeps station domain farming, and checks commit before XP', (t) => {
  const { economy, inventory, production, port, fishing, cooking } = makeLifeHarness(t);

  // CommandId getter rejected without invoking getter
  let getterHit = false;
  const badParams = { spotId: 'spot_mill_arch_pool' };
  Object.defineProperty(badParams, 'commandId', {
    get() {
      getterHit = true;
      return 'cmd_evil';
    },
  });
  const badCast = fishing.startCast(badParams);
  assert.equal(badCast.ok, false);
  assert.equal(badCast.reason, 'invalid_command');
  assert.equal(getterHit, false);

  // Successful quick reel emits exact 7-field receipt & stores frozen evidence
  prepareBitingFish(fishing, { commandId: 'cmd_fish_ok_1' });
  const xpBefore = fishing.anglerXp;
  const reelRes = fishing.attemptQuickReelCheck({ forcedD20: 20, survivalMod: 10, commandId: 'cmd_fish_ok_1' });
  assert.equal(reelRes.ok, true, reelRes.reason);
  assert.ok(fishing.anglerXp > xpBefore);
  assert.equal(port.receipts.length, 1);
  const r = port.receipts[0];
  assertValidCompletionReceipt(r, {
    worldId: 'world_alpha',
    actorId: 'ada',
    commandId: 'cmd_fish_ok_1',
    operation: 'fish_catch',
    stationId: 'station_fishing_waterside',
  });
  const station = production.getStation('station_fishing_waterside');
  assert.equal(station.domain, 'farming', 'fishing station must remain domain farming');
  const resolved = professionCatalog.resolve({
    source: 'production_domain',
    id: 'farming',
    operation: r.operation,
    stationId: r.stationId,
  });
  assert.equal(resolved.ok, true);
  assert.equal(resolved.professionId, 'fishing');

  const evidence = fishing.getCompletionEvidence(r.sourceId);
  assert.ok(evidence && Object.isFrozen(evidence));
  assert.equal(evidence.professionId, 'fishing');
  assert.equal(evidence.xpDelta, fishing.anglerXp - xpBefore);
  assert.equal(evidence.legacyXpTotal, fishing.anglerXp);
  assert.equal(evidence.legacyLevel, fishing.anglerLevel);
  assert.ok(Array.isArray(evidence.produced) && evidence.produced.length > 0);

  // Idempotent replay with same commandId grants zero XP and zero duplicate receipt
  const xpAfterOk = fishing.anglerXp;
  const cookXpAfterOk = cooking.culinaryXp;
  prepareBitingFish(fishing, { commandId: 'cmd_fish_ok_1' });
  const replayRes = fishing.attemptQuickReelCheck({ forcedD20: 20, survivalMod: 10, commandId: 'cmd_fish_ok_1' });
  assert.equal(replayRes.ok, true);
  assert.equal(replayRes.idempotentReplay, true);
  assert.equal(fishing.anglerXp, xpAfterOk);
  assert.equal(cooking.culinaryXp, cookXpAfterOk);
  assert.equal(port.receipts.length, 1);

  // Failed-but-charged commit & throwing commit grant zero XP, zero bonus culinary XP, roll back sunken treasure, zero receipt
  const origCommit = production.commit.bind(production);
  const goldBeforeFail = economy.getBalanceGp('ada');
  for (const mode of ['false_result', 'throw']) {
    production.commit = () => {
      if (mode === 'throw') throw new Error('commit_boom');
      return { ok: false, code: 'CRAFT_FAILED', reason: 'failed_but_charged', feeChargedCp: 500 };
    };
    prepareBitingFish(fishing, { forcedTreasure: true });
    const failRes = fishing.attemptQuickReelCheck({ forcedD20: 20, survivalMod: 10, commandId: `cmd_fish_${mode}` });
    assert.equal(failRes.ok, false);
    assert.equal(fishing.anglerXp, xpAfterOk);
    assert.equal(cooking.culinaryXp, cookXpAfterOk);
    assert.equal(economy.getBalanceGp('ada'), goldBeforeFail, 'sunken treasure gold must roll back on commit failure');
    assert.equal(port.receipts.length, 1);
  }
  production.commit = origCommit;

  // strikeRodOnBiteSplash succeeds and emits fish_catch
  const stratumCast = fishing.castInWaterStratum({
    spotId: 'spot_mill_arch_pool',
    stratumId: 'midwater',
    forcedFishId: 'fish_emerald_rainbow_trout',
  });
  assert.equal(stratumCast.ok, true);
  const strikeOk = fishing.strikeRodOnBiteSplash(0.42, { commandId: 'cmd_strike_ok' });
  assert.equal(strikeOk.ok, true, strikeOk.reason);
  assert.equal(port.receipts.length, 2);
  assertValidCompletionReceipt(port.receipts[1], { operation: 'fish_catch', commandId: 'cmd_strike_ok' });

  // catchC7SeasonalFish emits non-station receipt (stationId: null)
  const c7Res = fishing.catchC7SeasonalFish({ commandId: 'cmd_c7_fish_1' });
  assert.equal(c7Res.ok, true, c7Res.reason);
  assert.equal(port.receipts.length, 3);
  assertValidCompletionReceipt(port.receipts[2], {
    operation: 'fish_catch',
    stationId: null,
    commandId: 'cmd_c7_fish_1',
  });

  // Inventory-full fishing & strikeRodOnBiteSplash fail cleanly with zero XP/receipt
  const fullH = makeLifeHarness(t, { maxSlots: 1, initialItems: [{ itemId: 'filler_rock', quantity: 1 }] });
  prepareBitingFish(fullH.fishing);
  const fullReel = fullH.fishing.attemptQuickReelCheck({ forcedD20: 20, survivalMod: 10, commandId: 'cmd_fish_full' });
  assert.equal(fullReel.ok, false);
  assert.equal(fullH.fishing.anglerXp, 0);
  assert.equal(fullH.port.receipts.length, 0);

  let strikeCallbackCount = 0;
  fullH.fishing.onCatch(() => {
    strikeCallbackCount += 1;
  });
  fullH.fishing.castInWaterStratum({
    spotId: 'spot_mill_arch_pool',
    stratumId: 'midwater',
    forcedFishId: 'fish_emerald_rainbow_trout',
  });
  const fullStrike = fullH.fishing.strikeRodOnBiteSplash(0.42, { commandId: 'cmd_strike_full' });
  assert.equal(fullStrike.ok, false);
  assert.equal(strikeCallbackCount, 0);
  assert.equal(fullH.port.receipts.length, 0);

  // Wrong station (station_homestead_farm) for fish_catch rejected by catalog -> records gap, no receipt
  const wrongStationFish = new FishingSystemV10({
    actorId: 'ada',
    stationId: 'station_homestead_farm',
    worldId: 'world_alpha',
    completionPort: makeRecordingPort(),
    inventoryService: inventory,
    productionService: production,
    deferCalibration: true,
  });
  t.after(() => wrongStationFish.dispose());
  prepareBitingFish(wrongStationFish);
  const wsRes = wrongStationFish.attemptQuickReelCheck({ forcedD20: 20, survivalMod: 10, commandId: 'cmd_fish_wrong_st' });
  assert.equal(wsRes.ok, true);
  assert.equal(wrongStationFish._completionPort.receipts.length, 0);
  assert.ok(wrongStationFish.getCompletionGaps().length >= 1);
});

/* ============================================================================
 * 5. Cooking completion receipts & commit/XP ordering
 * ========================================================================== */

test('cooking emits 7-field cook_dish receipt after commit, rejects failures/replays/dubious, and supports inventory-only', (t) => {
  const { inventory, production, port, cooking } = makeLifeHarness(t);
  stockRecipeIngredients(inventory, 'ada', cooking, MAIN_RECIPE, 5);

  // Spy inside ProductionService.commit to verify culinaryXp has NOT been incremented yet
  const origCommit = production.commit.bind(production);
  const xpBeforeCook = cooking.culinaryXp;
  let xpObservedDuringCommit = null;
  production.commit = (req) => {
    xpObservedDuringCommit = cooking.culinaryXp;
    return origCommit(req);
  };
  const cookOk = cooking.cookByRecipe(MAIN_RECIPE_ID, {
    allowLocked: true,
    forcedD20: 18,
    commandId: 'cmd_cook_ok_1',
  });
  production.commit = origCommit;
  assert.equal(cookOk.ok, true, cookOk.reason);
  assert.equal(xpObservedDuringCommit, xpBeforeCook, 'culinaryXp must not mutate before commit succeeds');
  assert.ok(cooking.culinaryXp > xpBeforeCook);
  assert.equal(port.receipts.length, 1);
  assertValidCompletionReceipt(port.receipts[0], {
    worldId: 'world_alpha',
    actorId: 'ada',
    commandId: 'cmd_cook_ok_1',
    operation: 'cook_dish',
    stationId: 'station_campfire_hearth',
  });
  const ev = cooking.getCompletionEvidence(port.receipts[0].sourceId);
  assert.ok(ev && Object.isFrozen(ev));
  assert.equal(ev.professionId, 'cooking');

  // Idempotent replay with same commandId grants zero XP and zero duplicate receipt
  const xpAfterOk = cooking.culinaryXp;
  const replay = cooking.cookByRecipe(MAIN_RECIPE_ID, {
    allowLocked: true,
    forcedD20: 18,
    commandId: 'cmd_cook_ok_1',
  });
  assert.equal(replay.ok, true);
  assert.equal(cooking.culinaryXp, xpAfterOk);
  assert.equal(port.receipts.length, 1);

  // Emergent cook emits cook_dish
  const emergent = cooking.cookWithUtensilAndIngredients(
    MAIN_RECIPE.utensil || 'copper_skillet',
    MAIN_RECIPE.ingredients.map((id) => cooking.normalizeIngredientId(id) || id),
    { forcedD20: 18, commandId: 'cmd_cook_emergent_1' }
  );
  assert.equal(emergent.ok, true, emergent.reason);
  assert.equal(port.receipts.length, 2);
  assertValidCompletionReceipt(port.receipts[1], { operation: 'cook_dish', commandId: 'cmd_cook_emergent_1' });

  // Failures (false result, throw, full inventory) leave culinaryXp, chefXp, pouch, and inventory untouched
  const xpSnap = cooking.culinaryXp;
  const chefSnap = cooking.chefXp;
  const pouchSnap = cooking.cookedDishes.length;
  const invSnap = roundTrip(inventory.serialize());
  for (const mode of ['false_result', 'throw']) {
    production.commit = () => {
      if (mode === 'throw') throw new Error('hearth_boom');
      return { ok: false, code: 'CRAFT_FAILED', reason: 'failed_but_charged' };
    };
    const fail = cooking.cookByRecipe(MAIN_RECIPE_ID, {
      allowLocked: true,
      forcedD20: 18,
      commandId: `cmd_cook_${mode}`,
    });
    assert.equal(fail.ok, false);
    assert.equal(cooking.culinaryXp, xpSnap);
    assert.equal(cooking.chefXp, chefSnap);
    assert.equal(cooking.cookedDishes.length, pouchSnap);
    assert.deepEqual(roundTrip(inventory.serialize()), invSnap);
    assert.equal(port.receipts.length, 2);
  }
  production.commit = origCommit;

  // Full inventory with stackable ingredients remaining (qty 2, so consuming 1 does not free a slot)
  const fullCookH = makeLifeHarness(t, { maxSlots: 10 });
  stockRecipeIngredients(fullCookH.inventory, 'ada', fullCookH.cooking, MAIN_RECIPE, 2);
  fillInventoryToLeave(fullCookH.inventory, 'ada', 0);
  const fullInvBefore = roundTrip(fullCookH.inventory.serialize());
  const fullCook = fullCookH.cooking.cookByRecipe(MAIN_RECIPE_ID, {
    allowLocked: true,
    forcedD20: 18,
    commandId: 'cmd_cook_full',
  });
  assert.equal(fullCook.ok, false);
  assert.equal(fullCookH.cooking.culinaryXp, 0);
  assert.equal(fullCookH.cooking.cookedDishes.length, 0);
  assert.deepEqual(roundTrip(fullCookH.inventory.serialize()), fullInvBefore);
  assert.equal(fullCookH.port.receipts.length, 0);

  // Dubious fallback dish does NOT emit a cook_dish receipt and records dubious_cooking_excluded gap
  const gapCountBefore = cooking.getCompletionGaps().length;
  const dubious = cooking.cookWithUtensilAndIngredients('copper_skillet', ['ing_goldensheaf_flour', 'ing_fresh_farm_milk'], {
    forcedD20: 1,
    commandId: 'cmd_cook_dubious',
    forceDubious: true,
  });
  if (dubious.ok && dubious.dish?.isDubious) {
    assert.equal(port.receipts.length, 2, 'dubious dish must not emit completion receipt');
    assert.ok(
      cooking.getCompletionGaps().slice(gapCountBefore).some((g) => g.reason === 'dubious_cooking_excluded')
    );
  } else {
    // Also exercise _produceDubiousFallbackDish directly with valid stocked ingredients
    const dubiousH = makeLifeHarness(t);
    stockRecipeIngredients(dubiousH.inventory, 'ada', dubiousH.cooking, MAIN_RECIPE, 1);
    const d2 = dubiousH.cooking._produceDubiousFallbackDish(
      MAIN_RECIPE.utensil || 'copper_skillet',
      MAIN_RECIPE.ingredients.map((id) => dubiousH.cooking.normalizeIngredientId(id) || id),
      { commandId: 'cmd_cook_dubious_direct' }
    );
    assert.equal(d2.ok, true, d2.reason);
    assert.equal(dubiousH.port.receipts.length, 0);
    assert.ok(dubiousH.cooking.getCompletionGaps().some((g) => g.reason === 'dubious_cooking_excluded'));
  }

  // InventoryService-only cooking emits stationId: null
  const invOnly = makeLifeHarness(t, { withProduction: false });
  stockRecipeIngredients(invOnly.inventory, 'ada', invOnly.cooking, MAIN_RECIPE, 2);
  const invCook = invOnly.cooking.cookByRecipe(MAIN_RECIPE_ID, {
    allowLocked: true,
    forcedD20: 18,
    commandId: 'cmd_cook_invonly',
  });
  assert.equal(invCook.ok, true, invCook.reason);
  assert.equal(invOnly.port.receipts.length, 1);
  assertValidCompletionReceipt(invOnly.port.receipts[0], {
    operation: 'cook_dish',
    stationId: null,
    commandId: 'cmd_cook_invonly',
  });
});

/* ============================================================================
 * 6. Farming & husbandry completion receipts & atomic commit/XP ordering
 * ========================================================================== */

test('farming & husbandry emit single 7-field receipt after atomic commit and keep state clean on failure/replay', (t) => {
  const { inventory, production, port, farming } = makeLifeHarness(t);

  // Ready wheat plot (has byproduct byproduct_golden_wheat_straw) -> verify single atomic commit & 1 receipt
  const origRng = farming.rng;
  farming.rng = () => 0.5;
  const plot0 = farming.plots[0];
  plot0.cropId = 'crop_goldenspike_wheat';
  plot0.stage = 3;
  plot0.growthProgress = 1;
  plot0.readyToHarvest = true;

  const origCommit = production.commit.bind(production);
  let commitCalls = 0;
  let xpDuringCommit = null;
  const xpBefore = farming.farmingXp;
  production.commit = (req) => {
    commitCalls += 1;
    xpDuringCommit = farming.farmingXp;
    return origCommit(req);
  };
  const hRes = farming.harvestPlot(0, { commandId: 'cmd_harvest_wheat_1' });
  production.commit = origCommit;
  assert.equal(hRes.ok, true, hRes.reason);
  assert.equal(commitCalls, 1, 'wheat + straw byproduct must commit atomically in 1 call');
  assert.equal(xpDuringCommit, xpBefore, 'farmingXp must not mutate before commit succeeds');
  assert.ok(farming.farmingXp > xpBefore);
  assert.equal(port.receipts.length, 1);
  assertValidCompletionReceipt(port.receipts[0], {
    worldId: 'world_alpha',
    actorId: 'ada',
    commandId: 'cmd_harvest_wheat_1',
    operation: 'harvest_crop',
    stationId: 'station_homestead_farm',
  });
  const ev = farming.getCompletionEvidence(port.receipts[0].sourceId);
  assert.ok(ev && Object.isFrozen(ev));
  assert.equal(ev.professionId, 'farming');

  // Replay harvestPlot with same commandId -> zero XP, zero duplicate receipt
  plot0.cropId = 'crop_goldenspike_wheat';
  plot0.stage = 3;
  plot0.readyToHarvest = true;
  const xpAfterHarvest = farming.farmingXp;
  const hReplay = farming.harvestPlot(0, { commandId: 'cmd_harvest_wheat_1' });
  assert.equal(hReplay.ok, true);
  assert.equal(hReplay.idempotentReplay, true);
  assert.equal(farming.farmingXp, xpAfterHarvest);
  assert.equal(plot0.readyToHarvest, true, 'replay must not mutate plot');
  assert.equal(port.receipts.length, 1);
  farming.rng = origRng;

  // CommandId getter rejected
  let getterHit = false;
  const badOpt = {};
  Object.defineProperty(badOpt, 'commandId', {
    get() {
      getterHit = true;
      return 'cmd_bad';
    },
  });
  assert.equal(farming.harvestPlot(0, badOpt).reason, 'invalid_command');
  assert.equal(getterHit, false);

  // Wheat harvest with 0 free slots OR 1 free slot (flour fits, straw byproduct overflows) fails atomically
  for (const freeSlots of [0, 1]) {
    const tightH = makeLifeHarness(t, { maxSlots: 4 });
    fillInventoryToLeave(tightH.inventory, 'ada', freeSlots);
    const p = tightH.farming.plots[0];
    p.cropId = 'crop_goldenspike_wheat';
    p.stage = 3;
    p.readyToHarvest = true;
    const invSnap = roundTrip(tightH.inventory.serialize());
    const revBefore = tightH.inventory.getRevision();
    const failH = tightH.farming.harvestPlot(0, { commandId: `cmd_tight_${freeSlots}` });
    assert.equal(failH.ok, false, `expected failure with ${freeSlots} free slots`);
    assert.equal(p.readyToHarvest, true);
    assert.equal(tightH.farming.farmingXp, 0);
    assert.equal(tightH.inventory.getRevision(), revBefore);
    assert.deepEqual(roundTrip(tightH.inventory.serialize()), invSnap);
    assert.equal(tightH.port.receipts.length, 0);
  }

  // harvestPlot commit false/throw leaves plot & XP intact
  for (const mode of ['false_result', 'throw']) {
    production.commit = () => {
      if (mode === 'throw') throw new Error('farm_boom');
      return { ok: false, code: 'CRAFT_FAILED', reason: 'failed' };
    };
    const res = farming.harvestPlot(0, { commandId: `cmd_h_${mode}` });
    assert.equal(res.ok, false);
    assert.equal(plot0.readyToHarvest, true);
    assert.equal(farming.farmingXp, xpAfterHarvest);
    assert.equal(port.receipts.length, 1);
  }
  production.commit = origCommit;

  // collectLivestockProduct (cow produces milk + butter) emits strictly 1 livestock_harvest receipt
  const cow = farming.livestock.find((a) => a.speciesId === 'livestock_spotted_dairy_cow');
  assert.ok(cow);
  cow.growthStage = 'adult';
  cow.productReady = true;
  const xpBeforeCow = farming.farmingXp;
  const cowOk = farming.collectLivestockProduct(cow.uid, { commandId: 'cmd_cow_1' });
  assert.equal(cowOk.ok, true, cowOk.reason);
  assert.ok(farming.farmingXp > xpBeforeCow);
  assert.equal(port.receipts.length, 2);
  assertValidCompletionReceipt(port.receipts[1], {
    operation: 'livestock_harvest',
    commandId: 'cmd_cow_1',
  });

  // collectLivestockProduct on full inventory fails cleanly without flipping productReady or adding XP
  const fullCowH = makeLifeHarness(t, { maxSlots: 1, initialItems: [{ itemId: 'filler_0', quantity: 1 }] });
  const fullCow = fullCowH.farming.livestock.find((a) => a.speciesId === 'livestock_spotted_dairy_cow');
  fullCow.growthStage = 'adult';
  fullCow.productReady = true;
  const cowFail = fullCowH.farming.collectLivestockProduct(fullCow.uid, { commandId: 'cmd_cow_full' });
  assert.equal(cowFail.ok, false);
  assert.equal(fullCow.productReady, true);
  assert.equal(fullCowH.farming.farmingXp, 0);
  assert.equal(fullCowH.port.receipts.length, 0);

  // collectStewardBasket commits atomically in 1 batch; fails cleanly leaving basket intact
  const basketH = makeLifeHarness(t, { maxSlots: 10 });
  basketH.farming.stewardBasket.items = {
    ing_golden_hen_egg: {
      itemId: 'ing_golden_hen_egg',
      productName: 'Egg',
      speciesId: 'livestock_golden_hen',
      cookingIngredientId: 'ing_golden_hen_egg',
      compatibleBaseCookingId: null,
      tradeCommodityId: 'comm_farm_egg',
      harvestBatches: 1,
      quantity: 2,
      unitValueGp: 5,
      isSupreme: false,
    },
    ing_fresh_farm_milk: {
      itemId: 'ing_fresh_farm_milk',
      productName: 'Milk',
      speciesId: 'livestock_spotted_dairy_cow',
      cookingIngredientId: 'ing_fresh_farm_milk',
      compatibleBaseCookingId: null,
      tradeCommodityId: 'comm_farm_milk',
      harvestBatches: 1,
      quantity: 1,
      unitValueGp: 8,
      isSupreme: false,
    },
  };
  const origBasketCommit = basketH.production.commit.bind(basketH.production);
  basketH.production.commit = () => ({ ok: false, code: 'INVENTORY_FULL', reason: 'full' });
  const basketFail = basketH.farming.collectStewardBasket({ commandId: 'cmd_basket_fail' });
  assert.equal(basketFail.ok, false);
  assert.equal(Object.keys(basketH.farming.stewardBasket.items).length, 2);
  assert.equal(basketH.farming.farmingXp, 0);
  assert.equal(basketH.port.receipts.length, 0);

  let basketCommits = 0;
  basketH.production.commit = (req) => {
    basketCommits += 1;
    return origBasketCommit(req);
  };
  const basketOk = basketH.farming.collectStewardBasket({ commandId: 'cmd_basket_ok' });
  assert.equal(basketOk.ok, true, basketOk.reason);
  assert.equal(basketCommits, 1);
  assert.equal(Object.keys(basketH.farming.stewardBasket.items).length, 0);
  assert.equal(basketH.port.receipts.length, 1);
  assertValidCompletionReceipt(basketH.port.receipts[0], {
    operation: 'farm_produce',
    commandId: 'cmd_basket_ok',
  });

  // processArtisanGoods leaves raw ingredients & XP intact on commit failure
  farming.harvestedIngredients.ing_fresh_farm_milk = 3;
  const xpBeforeArtisan = farming.farmingXp;
  production.commit = () => ({ ok: false, code: 'CRAFT_FAILED', reason: 'fail' });
  const artisanFail = farming.processArtisanGoods('artisan_ferment_aged_cheese', 1, { commandId: 'cmd_art_fail' });
  assert.equal(artisanFail.ok, false);
  assert.equal(farming.harvestedIngredients.ing_fresh_farm_milk, 3);
  assert.equal(farming.farmingXp, xpBeforeArtisan);
  assert.equal(port.receipts.length, 2);
  production.commit = origCommit;

  // harvestC7SeasonalCrop emits non-station harvest_crop (stationId: null) and rolls back on failure
  const c7Entry = Object.values(C7_SEASONAL_FLORA_BY_ID).find((e) => e?.cropGrowthMeta);
  assert.ok(c7Entry, 'expected at least one C7 seasonal crop');
  const plot2 = farming.plots[2];
  plot2.c7FloraId = c7Entry.id;
  plot2.c7GrowthStage = 'fruiting';
  plot2.c7StageHistory = ['seedling', 'flowering', 'fruiting'];

  const origAdd = inventory.addItems.bind(inventory);
  inventory.addItems = () => ({ ok: false, code: 'INVENTORY_FULL', reason: 'full' });
  const xpBeforeC7 = farming.farmingXp;
  const c7Fail = farming.harvestC7SeasonalCrop(2, { commandId: 'cmd_c7_crop_fail' });
  assert.equal(c7Fail.ok, false);
  assert.equal(plot2.c7GrowthStage, 'fruiting');
  assert.equal(farming.farmingXp, xpBeforeC7);
  assert.equal(port.receipts.length, 2);

  inventory.addItems = origAdd;
  const c7Ok = farming.harvestC7SeasonalCrop(2, { commandId: 'cmd_c7_crop_ok' });
  assert.equal(c7Ok.ok, true, c7Ok.reason);
  assert.equal(port.receipts.length, 3);
  assertValidCompletionReceipt(port.receipts[2], {
    operation: 'harvest_crop',
    stationId: null,
    commandId: 'cmd_c7_crop_ok',
  });
});

/* ============================================================================
 * 7. Port lifecycle, gaps, retryable pending projection, async rejection, dispose
 * ========================================================================== */

test('completion port: missing worldId/standalone gaps, retry/throw/async pending queue, baseline, and dispose', (t) => {
  // Missing worldId still succeeds and records gap
  const noWorld = makeLifeHarness(t, { worldId: null });
  noWorld.farming.plots[0].cropId = 'crop_goldenspike_wheat';
  noWorld.farming.plots[0].stage = 3;
  noWorld.farming.plots[0].readyToHarvest = true;
  assert.equal(noWorld.farming.harvestPlot(0, { commandId: 'cmd_nw' }).ok, true);
  assert.equal(noWorld.port.receipts.length, 0);
  assert.ok(noWorld.farming.getCompletionGaps().some((g) => g.reason === 'missing_world_id'));

  // Standalone (no production/inventory) still succeeds and records missing_authoritative_receipt gap
  const standalonePort = makeRecordingPort();
  const standaloneFarm = new FarmingAndHusbandrySystem({
    worldId: 'world_alpha',
    completionPort: standalonePort,
  });
  t.after(() => standaloneFarm.dispose());
  assert.equal(standaloneFarm.getLegacyProfessionBaseline(), null, 'baseline is null without explicit actorId');
  standaloneFarm.plots[0].cropId = 'crop_goldenspike_wheat';
  standaloneFarm.plots[0].stage = 3;
  standaloneFarm.plots[0].readyToHarvest = true;
  assert.equal(standaloneFarm.harvestPlot(0).ok, true);
  assert.equal(standalonePort.receipts.length, 0);
  assert.ok(standaloneFarm.getCompletionGaps().some((g) => g.reason === 'missing_authoritative_receipt'));

  // Port throwing, returning retryable failure, and returning thenable queue without redoing production
  let mode = 'throw';
  const retryH = makeLifeHarness(t, {
    portHandler: () => {
      if (mode === 'throw') throw new Error('transient');
      if (mode === 'retryable') return { ok: false, retryable: true, reason: 'busy' };
      if (mode === 'async') return Promise.resolve({ ok: true });
      return { ok: true };
    },
  });
  const baseline = retryH.farming.getLegacyProfessionBaseline();
  assert.ok(baseline && Object.isFrozen(baseline));
  assert.equal(baseline.actorId, 'ada');
  assert.equal(baseline.professionId, 'farming');

  const commitSpyOrig = retryH.production.commit.bind(retryH.production);
  let totalCommits = 0;
  retryH.production.commit = (req) => {
    totalCommits += 1;
    return commitSpyOrig(req);
  };

  for (let i = 0; i < 3; i += 1) {
    mode = ['throw', 'retryable', 'async'][i];
    const p = retryH.farming.plots[i];
    p.cropId = 'crop_goldenspike_wheat';
    p.stage = 3;
    p.readyToHarvest = true;
    const res = retryH.farming.harvestPlot(i, { commandId: `cmd_pend_${i}` });
    assert.equal(res.ok, true);
    assert.equal(res.projectionFailed, true);
  }
  assert.equal(totalCommits, 3);
  assert.equal(retryH.port.receipts.length, 0);
  assert.equal(retryH.farming.getPendingCompletions().length, 3);
  assert.ok(retryH.farming.getCompletionGaps().some((g) => g.reason === 'async_completion_port_rejected'));

  // Cross-world flush skips world_alpha entries
  mode = 'ok';
  retryH.farming.bindDomainServices({ worldId: 'world_beta' });
  const skipFlush = retryH.farming.flushPendingCompletions();
  assert.equal(skipFlush.flushed, 0);
  assert.equal(skipFlush.remaining, 3);
  assert.equal(totalCommits, 3);

  // Matching-world flush delivers all 3 without redoing production
  retryH.farming.bindDomainServices({ worldId: 'world_alpha' });
  const okFlush = retryH.farming.flushPendingCompletions();
  assert.equal(okFlush.ok, true);
  assert.equal(okFlush.flushed, 3);
  assert.equal(okFlush.remaining, 0);
  assert.equal(retryH.port.receipts.length, 3);
  assert.equal(totalCommits, 3, 'flush must never redo committed production');

  // Port-less legacy mode stays quiet with zero gaps
  const portless = makeLifeHarness(t, { bindPort: false });
  portless.farming.plots[0].cropId = 'crop_goldenspike_wheat';
  portless.farming.plots[0].stage = 3;
  portless.farming.plots[0].readyToHarvest = true;
  assert.equal(portless.farming.harvestPlot(0).ok, true);
  assert.equal(portless.farming.getCompletionGaps().length, 0);

  // dispose() clears port reference and does NOT dispose borrowed completionPort
  const borrowedPort = retryH.port;
  retryH.farming.dispose();
  retryH.manager.dispose();
  assert.equal(borrowedPort.disposed, false, 'producers must never dispose borrowed completionPort');
  assert.equal(retryH.farming._completionPort, null);
  assert.equal(retryH.fishing._completionPort, null);
  assert.equal(retryH.cooking._completionPort, null);
});

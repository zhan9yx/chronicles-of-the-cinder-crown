import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { EventBus } from '../src/core/EventBus.js';
import { createInstanceId, createWorldId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame, subject, subjectKey } from '../src/domain/world/WorldContext.js';
import { createWorldSystems } from '../src/app/WorldSystems.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import { ProductionService } from '../src/domain/economy/ProductionService.js';
import { TransactionCoordinator } from '../src/domain/economy/TransactionCoordinator.js';
import * as ServingTransfer from '../src/domain/dining/ServingTransfer.js';
import * as DiningMod from '../src/extensions/life/DiningSessionCoordinator.js';
import {
  CULINARY_RECIPES,
  CookingSystemV10,
  FishingAndCookingManager,
  loadTablewareAndDiningPlatingBridge,
} from '../src/systems/FishingAndCookingSystem.js';

const { DiningSessionCoordinator } = DiningMod;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const WORLD_ID = createWorldId({ deterministicSeed: 't22_meal_commit_world' });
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
  return (receipt, { status }) => {
    const frame = readFrame({
      worldId,
      authority,
      clock: clock.asReadonly(),
      tick: 1,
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

function makeHarness(
  t,
  {
    initialItems = [],
    withInventory = true,
    withTransactions = false,
    authority = null,
    totalGameSeconds = 100,
    factAuthority = 'solo',
    worldId = WORLD_ID,
    actorId = 'ada',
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
  const factContext = makeFactContext(clock, { worldId, authority: factAuthority });
  const completionPort = makeCompletionPort();
  const inventory = withInventory ? new InventoryService({ defaultMaxSlots: 16, eventBus }) : null;
  if (inventory) {
    inventory.ensureActor(actorId, initialItems);
  }
  const economy = withTransactions
    ? new EconomyLedger({
        clock: clock.asReadonly(),
        initialBalancesGp: { [actorId]: 500, merchant_tavern: 1000 },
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
    productionService: production,
    actorId,
    worldId,
    completionPort,
    onFact,
    factContext,
  });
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
    cooking.dispose();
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

test('export surface adds zero new module exports and keeps literal dynamic tableware import', () => {
  assert.deepEqual(
    Object.keys(ServingTransfer).sort(),
    ['commitServing', 'recordServing', 'restoreServings', 'servingKey', 'validServingCommand']
  );
  assert.deepEqual(
    Object.keys(DiningMod).sort(),
    ['DiningSessionCoordinator', 'createDiningSessionCoordinator', 'default']
  );
  assert.equal(typeof CookingSystemV10.prototype.getMealProjection, 'function');
  assert.equal(typeof FishingAndCookingManager.prototype.getMealProjection, 'function');
  assert.equal(typeof DiningSessionCoordinator.prototype.getMealProjection, 'function');
  assert.equal(typeof loadTablewareAndDiningPlatingBridge, 'function');
  const src = fs.readFileSync(path.join(REPO_ROOT, 'src/systems/FishingAndCookingSystem.js'), 'utf8');
  const fnMatch = src.match(/export async function loadTablewareAndDiningPlatingBridge\s*\([\s\S]*?\n\}/);
  assert.ok(fnMatch);
  assert.match(fnMatch[0], /import\(\s*['"]\.\/TablewareAndDiningPlating3D\.js['"]\s*\)/);
});

for (const order of ['instanced_first', 'legacy_first']) {
  test(`reference exemplar (${order}): single uninstanced soup stack shared, replayed, failed banquet, restored and reconciled`, (t) => {
    const hotSoupId = createInstanceId({ deterministicSeed: `t22_ex_hot_soup_${order}` });
    const mainId = createInstanceId({ deterministicSeed: `t22_ex_main_${order}` });
    const cakeId = createInstanceId({ deterministicSeed: `t22_ex_cake_${order}` });
    const soupInstSlot = { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotSoupId };
    const soupLooseSlot = { itemId: SOUP_ITEM_ID, quantity: 1 };
    const initialItems = [
      ...(order === 'instanced_first' ? [soupInstSlot, soupLooseSlot] : [soupLooseSlot, soupInstSlot]),
      { itemId: MAIN_ITEM_ID, quantity: 1, instanceId: mainId },
      { itemId: DESSERT_ITEM_ID, quantity: 1, instanceId: cakeId },
    ];
    const tablePos = { x: 0, y: 0, z: 0 };
    const sharedSource = {
      dishUid: 'shared_legacy_soup_1',
      tableId: 'oak',
      ownerId: 'ada',
      servingSpec: { version: 1, recipeId: SOUP_RECIPE_ID, foodItemId: SOUP_ITEM_ID, portions: 2 },
    };
    const authority = {
      resolve: (uid) => (uid === sharedSource.dishUid ? sharedSource : null),
      hasRecipe: (id) => id === SOUP_RECIPE_ID,
      hasItem: (id) => id === SOUP_ITEM_ID,
      positionOf: () => tablePos,
      authorize: () => true,
    };

    const h = makeHarness(t, { initialItems, authority, totalGameSeconds: 200 });
    const { inventory, cooking, dining, facts, removedEvents, completionPort, clock, factContext } = h;
    cooking.cookedDishes.push(
      makeInstancedDish(SOUP_RECIPE, hotSoupId, 200),
      makeLegacyDish(SOUP_RECIPE, 'shared_legacy_soup_1'),
      makeLegacyDish(SOUP_RECIPE, 'stale_legacy_soup_2'),
      makeInstancedDish(MAIN_RECIPE, mainId, 200),
      makeInstancedDish(DESSERT_RECIPE, cakeId, 200)
    );
    assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);
    assert.equal(dining.seatDiner({ actorId: 'bob', tableId: 'oak', seatIndex: 1 }).ok, true);

    // Portion 1 deducts the single uninstanced soup, keeping hotSoupId intact.
    const p1 = dining.consumePortion({
      actorId: 'ada',
      commandId: `cmd_p1_${order}`,
      dishUid: sharedSource.dishUid,
      expectedRevision: 0,
    });
    assert.equal(p1.ok, true, p1.reason);
    assert.equal(p1.receipt.remaining, 1);
    assert.equal(p1.receipt.revision, 1);
    assert.equal(inventory.getItemCount('ada', { itemId: SOUP_ITEM_ID, uninstancedOnly: true }), 0);
    assert.ok(inventory.getEntryByInstanceId('ada', hotSoupId));
    assert.equal(removedEvents.length, 1);
    assert.equal(facts.length, 1);
    assert.equal(facts[0].payload.temperature, null);
    assert.equal(completionPort.receipts.length, 0);

    const proj1 = dining.getMealProjection({ actorId: 'ada' });
    assert.equal(proj1.source, 'committed');
    assert.strictEqual(proj1.travel, false);
    assert.equal(proj1.hud.dishUid, 'shared_legacy_soup_1');
    assertDeepFrozen(proj1);
    assert.deepEqual(cooking.getMealProjection({ actorId: 'ada' }), proj1);

    // Replay portion 1: zero extra deduction, zero extra fact.
    const revAfterP1 = inventory.getRevision();
    const p1Replay = dining.consumePortion({
      actorId: 'ada',
      commandId: `cmd_p1_${order}`,
      dishUid: sharedSource.dishUid,
      expectedRevision: 0,
    });
    assert.equal(p1Replay.ok, true);
    assert.equal(p1Replay.idempotentReplay, true);
    assert.deepEqual(p1Replay.receipt, p1.receipt);
    assert.equal(inventory.getRevision(), revAfterP1);
    assert.equal(facts.length, 1);

    // Portion 2 by bob: zero extra deduction, emits 2nd fact, updates active projection owner to bob.
    const p2 = dining.consumePortion({
      actorId: 'bob',
      commandId: `cmd_p2_${order}`,
      dishUid: sharedSource.dishUid,
      expectedRevision: 1,
    });
    assert.equal(p2.ok, true, p2.reason);
    assert.equal(p2.receipt.remaining, 0);
    assert.equal(inventory.getRevision(), revAfterP1);
    assert.equal(facts.length, 2);
    assert.equal(dining.getMealProjection({ actorId: 'bob' }).source, 'committed');
    assert.equal(dining.getMealProjection({ actorId: 'ada' }).reason, 'actor_mismatch');

    // Failed banquet using exhausted uninstanced soup rejects without touching hotSoupId or active projection.
    const invBeforeFail = roundTrip(inventory.serialize());
    const cookBeforeFail = captureCookingSnapshot(cooking);
    const failBanq = cooking.assembleThreeCourseBanquet(
      { appetizerUid: 'stale_legacy_soup_2', mainCourseUid: mainId, dessertUid: cakeId },
      { actorId: 'ada', commandId: `cmd_banq_fail_${order}` }
    );
    assert.equal(failBanq.ok, false);
    assert.equal(failBanq.reason, 'dish_not_found');
    assert.deepEqual(roundTrip(inventory.serialize()), invBeforeFail);
    assert.deepEqual(captureCookingSnapshot(cooking), cookBeforeFail);
    assert.equal(facts.length, 2);
    assert.equal(dining.getMealProjection({ actorId: 'bob' }).source, 'committed');

    // Cold save and restore, then replay portions, reject missing loose soup, and commit hotSoupId banquet.
    const invSnap = roundTrip(inventory.serialize());
    const cookSnap = roundTrip(cooking.serialize());
    const diningSnap = roundTrip(dining.serialize());

    const inv2 = new InventoryService({ defaultMaxSlots: 16 });
    inv2.restore(invSnap);
    const facts2 = [];
    const cook2 = new CookingSystemV10({
      worldClock: clock,
      inventoryService: inv2,
      actorId: 'ada',
      worldId: WORLD_ID,
      completionPort,
      onFact: (f) => facts2.push(f),
      factContext,
    });
    cook2.deserialize(cookSnap);
    const dining2 = new DiningSessionCoordinator({
      worldClock: clock,
      inventoryService: inv2,
      cookingSystem: cook2,
      diningAuthority: authority,
      onFact: (f) => facts2.push(f),
      factContext,
    });
    dining2.restore(diningSnap);
    t.after(() => {
      dining2.dispose();
      cook2.dispose();
      inv2.dispose();
    });

    assert.equal(
      dining2.consumePortion({
        actorId: 'ada',
        commandId: `cmd_p1_${order}`,
        dishUid: sharedSource.dishUid,
        expectedRevision: 0,
      }).idempotentReplay,
      true
    );
    assert.equal(
      dining2.consumePortion({
        actorId: 'bob',
        commandId: `cmd_p2_${order}`,
        dishUid: sharedSource.dishUid,
        expectedRevision: 1,
      }).idempotentReplay,
      true
    );
    assert.equal(facts2.length, 0);
    assert.equal(dining2.getMealProjection({ actorId: 'bob' }).source, 'committed');

    assert.equal(cook2.consumeMeal(SOUP_RECIPE_ID).reason, 'dish_not_found');
    assert.ok(inv2.getEntryByInstanceId('ada', hotSoupId));

    const revBeforeBanq = inv2.getRevision();
    const okBanq = cook2.assembleThreeCourseBanquet(
      { appetizerUid: hotSoupId, mainCourseUid: mainId, dessertUid: cakeId },
      { actorId: 'ada', commandId: `cmd_banq_ok_${order}` }
    );
    assert.equal(okBanq.ok, true, okBanq.reason);
    assert.equal(inv2.getRevision(), revBeforeBanq + 1);
    assert.equal(okBanq.receipts.length, 3);
    assert.equal(facts2.length, 3);
    assert.equal(completionPort.receipts.length, 0);
    assert.equal(inv2.getEntryByInstanceId('ada', hotSoupId), null);
    assert.equal(cook2.getMealProjection({ actorId: 'ada' }).source, 'committed');
    assert.equal(cook2.getMealProjection({ actorId: 'ada' }).hud.isThreeCourseBanquet, true);

    const xpAfterBanq = cook2.chefXp;
    const replayBanq = cook2.assembleThreeCourseBanquet(
      { appetizerUid: hotSoupId, mainCourseUid: mainId, dessertUid: cakeId },
      { actorId: 'ada', commandId: `cmd_banq_ok_${order}` }
    );
    assert.equal(replayBanq.ok, true);
    assert.equal(replayBanq.idempotentReplay, true);
    assert.equal(replayBanq.xpGained, 0);
    assert.deepEqual(replayBanq.receipts, okBanq.receipts);
    assert.equal(cook2.chefXp, xpAfterBanq);
    assert.equal(facts2.length, 3);
  });
}

test('no-inventory standalone mode rejects empty-container free recipes and deducts strictly real pouch items', (t) => {
  const h = makeHarness(t, { withInventory: false, totalGameSeconds: 150 });
  const { cooking, dining, facts } = h;
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  // Empty pouch: all free recipe / forged object paths must reject.
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', recipeId: MAIN_RECIPE_ID }).code,
    'DISH_NOT_FOUND'
  );
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishItemId: MAIN_ITEM_ID }).code,
    'DISH_NOT_FOUND'
  );
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: 'missing_uid' }).code,
    'DISH_NOT_FOUND'
  );
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', instanceId: 'missing_inst' }).code,
    'DISH_NOT_FOUND'
  );
  assert.equal(cooking.consumeMeal(SOUP_RECIPE_ID).reason, 'dish_not_found');
  assert.equal(cooking.consumeMeal(SOUP_RECIPE_ID, { commandId: 'free_cmd' }).reason, 'dish_not_found');
  assert.equal(cooking.consumeMeal({ recipeId: SOUP_RECIPE_ID, buffEffects: { tempHp: 999 } }).reason, 'dish_not_found');
  assert.equal(
    cooking.consumeMeal({ uid: 'forged_1', recipeId: SOUP_RECIPE_ID, buffEffects: { tempHp: 999 } }).reason,
    'dish_not_found'
  );
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: SOUP_RECIPE_ID,
      mainCourseUid: MAIN_RECIPE_ID,
      dessertUid: DESSERT_RECIPE_ID,
    }).reason,
    'dish_not_found'
  );
  assert.equal(cooking.activeMealBuff, null);
  assert.equal(cooking.chefXp, 0);
  assert.equal(cooking.banquetsAssembledCount, 0);
  assert.equal(facts.length, 0);

  // Two real dishes + one missing/forged third course rejects and preserves the two real dishes.
  const realSoup = makeLegacyDish(SOUP_RECIPE, 'pouch_soup_1');
  const realMain = makeLegacyDish(MAIN_RECIPE, 'pouch_main_1');
  cooking.cookedDishes.push(realSoup, realMain);
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: realSoup.uid,
      mainCourseUid: realMain.uid,
      dessertUid: DESSERT_RECIPE_ID,
    }).reason,
    'dish_not_found'
  );
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: realSoup.uid,
      mainCourseUid: realMain.uid,
      dessertUid: makeLegacyDish(DESSERT_RECIPE, 'forged_cake'),
    }).reason,
    'dish_not_found'
  );
  assert.equal(cooking.cookedDishes.length, 2);

  // Recipe-string serve/consume only deducts an uninstanced pouch entry and never touches an instanced one.
  const hotOnlyId = createInstanceId({ deterministicSeed: 't22_noinv_hot_only' });
  cooking.cookedDishes.length = 0;
  cooking.cookedDishes.push(makeInstancedDish(SOUP_RECIPE, hotOnlyId, 150));
  assert.equal(cooking.consumeMeal(SOUP_RECIPE_ID).reason, 'dish_not_found');
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', recipeId: SOUP_RECIPE_ID }).code,
    'DISH_NOT_FOUND'
  );
  assert.equal(cooking.cookedDishes.length, 1);

  // Add one real uninstanced dish: consumes once, then rejects on 2nd call.
  cooking.cookedDishes.push(makeLegacyDish(SOUP_RECIPE, 'pouch_soup_real'));
  const ateOne = cooking.consumeMeal(SOUP_RECIPE_ID);
  assert.equal(ateOne.ok, true, ateOne.reason);
  assert.ok(ateOne.receipt);
  assert.equal(cooking.cookedDishes.length, 1);
  assert.equal(cooking.cookedDishes[0].instanceId, hotOnlyId);
  assert.equal(cooking.consumeMeal(SOUP_RECIPE_ID).reason, 'dish_not_found');
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).source, 'committed');

  // Serve real uninstanced dish via dining without inventoryService: splices once, 2nd call fails.
  cooking.cookedDishes.push(makeLegacyDish(MAIN_RECIPE, 'pouch_main_serve'));
  const servedOne = dining.serveCookedDishFromInventory({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: MAIN_RECIPE_ID,
    commandId: 'cmd_noinv_srv_1',
  });
  assert.equal(servedOne.ok, true, servedOne.reason);
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', recipeId: MAIN_RECIPE_ID }).code,
    'DISH_NOT_FOUND'
  );
  const ateServed = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_noinv_eat_1' });
  assert.equal(ateServed.ok, true, ateServed.reason);
  assert.equal(dining.getMealProjection({ actorId: 'ada' }).source, 'committed');

  // Standalone banquet with 3 real dishes in pouch succeeds and removes all 3.
  cooking.cookedDishes.push(
    makeLegacyDish(SOUP_RECIPE, 'sb_1'),
    makeLegacyDish(MAIN_RECIPE, 'sb_2'),
    makeLegacyDish(DESSERT_RECIPE, 'sb_3')
  );
  const sb = cooking.assembleThreeCourseBanquet({
    appetizerUid: SOUP_RECIPE_ID,
    mainCourseUid: MAIN_RECIPE_ID,
    dessertUid: DESSERT_RECIPE_ID,
  });
  assert.equal(sb.ok, true, sb.reason);
  assert.equal(sb.receipts.length, 3);
  assert.deepEqual(cooking.cookedDishes.map((d) => d.uid), [hotOnlyId]);
  assert.equal(
    cooking.assembleThreeCourseBanquet({
      appetizerUid: SOUP_RECIPE_ID,
      mainCourseUid: MAIN_RECIPE_ID,
      dessertUid: DESSERT_RECIPE_ID,
    }).reason,
    'dish_not_found'
  );

  // Restoring a crafted dishInstance-null cooked_inventory serving without inventoryService is rejected.
  const craftedSnap = roundTrip(dining.serialize());
  craftedSnap.activeSessions[0].state = 'served';
  craftedSnap.activeSessions[0].currentServing = {
    source: 'cooked_inventory',
    servingId: 'srv_crafted_noinv',
    recipeId: SOUP_RECIPE_ID,
    dishInstance: null,
  };
  dining.restore(craftedSnap);
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_crafted_noinv' }).reason,
    'unverified_deduction'
  );

  // Tampered serving.source is rejected.
  dining._sessionsByActor.get('ada').currentServing = {
    source: 'forged_source',
    servingId: 'srv_forged_src',
    recipeId: SOUP_RECIPE_ID,
    dishInstance: null,
  };
  assert.equal(
    dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_forged_src' }).reason,
    'unverified_deduction'
  );
  dining._sessionsByActor.get('ada').currentServing = null;

  // Untrusted suppressServingReceipt on consumeMeal cannot suppress receipt or fact emission.
  const factsBeforeSuppress = facts.length;
  const ateSuppressed = cooking.consumeMeal(hotOnlyId, {
    actorId: 'ada',
    commandId: 'cmd_try_suppress',
    suppressServingReceipt: true,
  });
  assert.equal(ateSuppressed.ok, true, ateSuppressed.reason);
  assert.ok(ateSuppressed.receipt);
  assert.equal(facts.length, factsBeforeSuppress + 1);
});

test('single-publish servingFact, loose-stack projection without reheat, tavern projection, reentrancy guard and subscriber throw', (t) => {
  let reentrantResult = null;
  let throwOnFact = false;
  let activeDining = null;
  const hotId = createInstanceId({ deterministicSeed: 't22_sp_hot' });
  const hotId2 = createInstanceId({ deterministicSeed: 't22_sp_hot2' });
  const h = makeHarness(t, {
    withTransactions: true,
    totalGameSeconds: 300,
    initialItems: [
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotId },
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: hotId2 },
      { itemId: MAIN_ITEM_ID, quantity: 2 },
    ],
    onFactHandler: (fact) => {
      if (fact.payload.commandId === 'cmd_reent' && activeDining) {
        reentrantResult = activeDining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_reent_inner' });
      }
      if (throwOnFact) throw new Error('sink_down');
    },
  });
  activeDining = h.dining;
  const { inventory, cooking, dining, facts, completionPort } = h;
  cooking.cookedDishes.push(
    makeInstancedDish(SOUP_RECIPE, hotId, 300),
    makeInstancedDish(SOUP_RECIPE, hotId2, 300)
  );
  assert.equal(dining.seatDiner({ actorId: 'ada', tableId: 'oak', seatIndex: 0 }).ok, true);

  // serve -> consumeServedMeal emits strictly 1 meal.consumed fact (not 2) and populates getMealProjection.
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: hotId, commandId: 'cmd_s1' }).ok,
    true
  );
  assert.equal(facts.length, 0);
  const ate = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_reent' });
  assert.equal(ate.ok, true, ate.reason);
  assert.equal(facts.length, 1, 'must not double-publish meal.consumed');
  assert.equal(completionPort.receipts.length, 0);
  assert.equal(reentrantResult?.ok, false);
  assert.equal(reentrantResult?.reason, 'unavailable');
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).source, 'committed');
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).travel, 'warmth');

  // Replay does not emit a second fact.
  const replay = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_reent' });
  assert.equal(replay.idempotentReplay, true);
  assert.equal(facts.length, 1);

  // Subscriber throwing does not roll back the committed meal and sets projectionFailed.
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'oak', dishUid: hotId2, commandId: 'cmd_s2' }).ok,
    true
  );
  throwOnFact = true;
  const ateThrow = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_eat_throw' });
  throwOnFact = false;
  assert.equal(ateThrow.ok, true);
  assert.equal(ateThrow.projectionFailed, true);
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).hud.dishUid, hotId2);

  // Loose uninstanced inventory stack: no public receipt, no fact, no spontaneous reheat, yet projection is committed.
  const factsBeforeLoose = facts.length;
  const looseRes = cooking.consumeMeal(MAIN_RECIPE_ID);
  assert.equal(looseRes.ok, true, looseRes.reason);
  assert.equal(looseRes.receipt, undefined);
  assert.equal(facts.length, factsBeforeLoose);
  assert.equal(cooking.activeMealBuff.thermalStatus, null);
  assert.equal(inventory.getItemCount('ada', { itemId: MAIN_ITEM_ID, uninstancedOnly: true }), 1);
  const looseProj = cooking.getMealProjection({ actorId: 'ada' });
  assert.equal(looseProj.source, 'committed');
  assert.strictEqual(looseProj.travel, false);

  // Reloading preserves committed projection for the loose stack meal.
  const snap = roundTrip(cooking.serialize());
  const cookReload = new CookingSystemV10({ worldClock: h.clock, actorId: 'ada', worldId: WORLD_ID });
  cookReload.deserialize(snap);
  t.after(() => cookReload.dispose());
  assert.equal(cookReload.getMealProjection({ actorId: 'ada' }).source, 'committed');
  assert.strictEqual(cookReload.getMealProjection({ actorId: 'ada' }).travel, false);

  // Loose uninstanced pouch dish with explicit commandId replays without deducting the final unit.
  cooking.cookedDishes.push(makeLegacyDish(MAIN_RECIPE, 'legacy_main_pouch'));
  const legAte = cooking.consumeMeal('legacy_main_pouch', { actorId: 'ada', commandId: 'cmd_leg_pouch' });
  assert.equal(legAte.ok, true, legAte.reason);
  assert.equal(legAte.receipt, undefined);
  assert.equal(inventory.getItemCount('ada', { itemId: MAIN_ITEM_ID, uninstancedOnly: true }), 0);
  inventory.addItems('ada', [{ itemId: MAIN_ITEM_ID, quantity: 1 }]);
  const legReplay = cooking.consumeMeal('legacy_main_pouch', { actorId: 'ada', commandId: 'cmd_leg_pouch' });
  assert.equal(legReplay.ok, true);
  assert.equal(legReplay.idempotentReplay, true);
  assert.equal(inventory.getItemCount('ada', { itemId: MAIN_ITEM_ID, uninstancedOnly: true }), 1);

  // Paid tavern purchase works and projects as committed.
  const ordered = dining.orderTavernMeal({
    actorId: 'ada',
    tableId: 'oak',
    recipeId: SOUP_RECIPE_ID,
    commandId: 'cmd_tav_1',
    unitPriceGp: 12,
  });
  assert.equal(ordered.ok, true, ordered.reason);
  const ateTav = dining.consumeServedMeal({ actorId: 'ada', commandId: 'cmd_tav_eat' });
  assert.equal(ateTav.ok, true, ateTav.reason);
  assert.equal(dining.getMealProjection({ actorId: 'ada' }).source, 'committed');
  assert.equal(dining.getMealProjection({ actorId: 'ada' }).hud.recipeId, SOUP_RECIPE_ID);
});

test('three-course banquet rollback preserves prior legacy eligibility, commits 3 receipts and 3 facts once, rejects conflicts', (t) => {
  const soupId = createInstanceId({ deterministicSeed: 't22_bq_soup' });
  const mainId = createInstanceId({ deterministicSeed: 't22_bq_main' });
  const cakeId = createInstanceId({ deterministicSeed: 't22_bq_cake' });
  const h = makeHarness(t, {
    totalGameSeconds: 500,
    initialItems: [
      { itemId: SOUP_ITEM_ID, quantity: 1, instanceId: soupId },
      { itemId: MAIN_ITEM_ID, quantity: 1, instanceId: mainId },
      { itemId: DESSERT_ITEM_ID, quantity: 1, instanceId: cakeId },
    ],
  });
  const { inventory, cooking, facts, removedEvents, completionPort, clock } = h;

  // Seed prior legacy no-receipt save state first.
  cooking.deserialize({
    version: 10,
    elapsedGameSeconds: 500,
    activeMealBuff: {
      recipeId: ALT_SOUP_RECIPE_ID,
      remainingGameSeconds: 1800,
      effects: { tempHp: 5 },
    },
  });
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).source, 'legacy');

  cooking.cookedDishes.push(
    makeInstancedDish(SOUP_RECIPE, soupId, 500),
    makeLegacyDish(MAIN_RECIPE, mainId, { instanceId: mainId }),
    makeLegacyDish(DESSERT_RECIPE, cakeId, { instanceId: cakeId })
  );

  // Inject failure after inventory debit inside addChefXp -> full rollback including legacy eligibility.
  const invBefore = roundTrip(inventory.serialize());
  const cookBefore = captureCookingSnapshot(cooking);
  const origAddXp = cooking.addChefXp.bind(cooking);
  cooking.addChefXp = () => {
    throw new Error('banquet_xp_fail');
  };
  const failed = cooking.assembleThreeCourseBanquet(
    { appetizerUid: soupId, mainCourseUid: mainId, dessertUid: cakeId },
    { actorId: 'ada', commandId: 'cmd_bq_1' }
  );
  cooking.addChefXp = origAddXp;
  assert.equal(failed.ok, false);
  assert.equal(failed.reason, 'transaction_failed');
  assert.deepEqual(roundTrip(inventory.serialize()), invBefore);
  assert.deepEqual(captureCookingSnapshot(cooking), cookBefore);
  assert.equal(removedEvents.length, 0);
  assert.equal(facts.length, 0);
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).source, 'legacy');

  // Retry with same commandId succeeds atomically with 3 receipts and 3 facts; legacy eligibility cleared.
  const ok = cooking.assembleThreeCourseBanquet(
    { appetizerUid: soupId, mainCourseUid: mainId, dessertUid: cakeId },
    { actorId: 'ada', commandId: 'cmd_bq_1' }
  );
  assert.equal(ok.ok, true, ok.reason);
  assert.equal(ok.receipts.length, 3);
  assert.equal(ok.receipt, ok.receipts[0]);
  assert.equal(removedEvents.length, 1);
  assert.equal(facts.length, 3);
  assert.equal(facts[0].payload.temperature, 'warm');
  assert.equal(facts[1].payload.temperature, null);
  assert.equal(facts[2].payload.temperature, null);
  assert.equal(new Set(facts.map((f) => f.eventId)).size, 3);
  assert.equal(completionPort.receipts.length, 0);

  const proj = cooking.getMealProjection({ actorId: 'ada' });
  assert.equal(proj.source, 'committed');
  assert.equal(proj.hud.isThreeCourseBanquet, true);
  assert.ok(proj.combat.saveBonus >= 1);

  // Conflicting commandId (different course UID or collision with consumeMeal) rejected.
  assert.equal(
    cooking.assembleThreeCourseBanquet(
      { appetizerUid: 'other_soup', mainCourseUid: mainId, dessertUid: cakeId },
      { actorId: 'ada', commandId: 'cmd_bq_1' }
    ).reason,
    'command_conflict'
  );
  assert.equal(
    cooking.consumeMeal('any_dish', { actorId: 'ada', commandId: 'cmd_bq_1' }).reason,
    'command_conflict'
  );

  // Reverse collision: single-meal commandId cannot be reused by banquet.
  const extraId = createInstanceId({ deterministicSeed: 't22_bq_extra' });
  inventory.addItems('ada', [{ itemId: SOUP_ITEM_ID, quantity: 1, instanceId: extraId }]);
  cooking.cookedDishes.push(makeInstancedDish(SOUP_RECIPE, extraId, 500));
  assert.equal(cooking.consumeMeal(extraId, { actorId: 'ada', commandId: 'cmd_single_used' }).ok, true);
  assert.equal(
    cooking.assembleThreeCourseBanquet(
      { appetizerUid: soupId, mainCourseUid: mainId, dessertUid: cakeId },
      { actorId: 'ada', commandId: 'cmd_single_used' }
    ).reason,
    'command_conflict'
  );

  // Cold save/restore preserves banquet replay with zero XP and zero facts.
  const snap = roundTrip(cooking.serialize());
  const cook2 = new CookingSystemV10({
    worldClock: clock,
    actorId: 'ada',
    worldId: WORLD_ID,
    onFact: () => {
      throw new Error('must_not_emit_on_replay');
    },
    factContext: h.factContext,
  });
  cook2.deserialize(snap);
  t.after(() => cook2.dispose());
  const xpBeforeReplay = cook2.chefXp;
  const replay = cook2.assembleThreeCourseBanquet(
    { appetizerUid: soupId, mainCourseUid: mainId, dessertUid: cakeId },
    { actorId: 'ada', commandId: 'cmd_bq_1' }
  );
  assert.equal(replay.ok, true);
  assert.equal(replay.idempotentReplay, true);
  assert.equal(replay.xpGained, 0);
  assert.deepEqual(replay.receipts, ok.receipts);
  assert.equal(cook2.chefXp, xpBeforeReplay);
});

test('getMealProjection: legacy eligibility, non-double-subtraction, corrupt receipts, expiry, getters, and WorldSystems status', (t) => {
  const clock = new WorldClock({ totalGameSeconds: 1000 });
  const cooking = new CookingSystemV10({ worldClock: clock, actorId: 'ada', worldId: WORLD_ID });
  const dining = new DiningSessionCoordinator({ worldClock: clock, cookingSystem: cooking });
  const manager = new FishingAndCookingManager({ seed: 't22_mgr', worldId: WORLD_ID });
  manager.bindWorldClock(clock);
  t.after(() => {
    manager.dispose();
    dining.dispose();
    cooking.dispose();
    clock.dispose();
  });

  // Clean empty state -> none.
  const emptyProj = cooking.getMealProjection();
  assert.equal(emptyProj.source, 'none');
  assert.strictEqual(emptyProj.travel, false);
  assert.equal(emptyProj.combat, null);
  assert.equal(emptyProj.hud, null);
  assertDeepFrozen(emptyProj);
  assert.equal(manager.getMealProjection().source, 'none');

  // Unverified direct assignment without commit or deserialize -> missing_proof.
  cooking.activeMealBuff = {
    recipeId: SOUP_RECIPE_ID,
    remainingGameSeconds: 1800,
    effects: { tempHp: 30 },
  };
  assert.equal(cooking.getMealProjection().reason, 'missing_proof');

  // Spoofing legacy/receipt/activeMealBuff or passing a getter option -> invalid_input without invoking getter.
  assert.equal(cooking.getMealProjection({ legacy: true }).reason, 'invalid_input');
  assert.equal(cooking.getMealProjection({ receipt: {} }).reason, 'invalid_input');
  assert.equal(cooking.getMealProjection({ activeMealBuff: null }).reason, 'invalid_input');
  let getterHit = false;
  const getterOpts = {};
  Object.defineProperty(getterOpts, 'actorId', {
    enumerable: true,
    get() {
      getterHit = true;
      return 'ada';
    },
  });
  assert.equal(cooking.getMealProjection(getterOpts).reason, 'invalid_input');
  assert.equal(dining.getMealProjection(getterOpts).reason, 'invalid_input');
  assert.equal(getterHit, false);

  // Legacy save with remainingGameSeconds: clock.advanceBy fires onTimeInterval, must not double-subtract.
  cooking.deserialize({
    version: 14,
    elapsedGameSeconds: 1000,
    activeMealBuff: {
      recipeId: SOUP_RECIPE_ID,
      remainingGameSeconds: 1800,
      thermalStatus: { kind: 'warm', startedAtGameSec: 900 },
      effects: { tempHp: 10, allAttackBonus: 1 },
    },
  });
  const leg0 = cooking.getMealProjection({ actorId: 'ada' });
  assert.equal(leg0.source, 'legacy');
  assert.equal(leg0.travel, 'warmth');
  assert.equal(leg0.hud.remainingGameSeconds, 1800);
  assert.equal(leg0.combat.tempHp, 10);

  // Host authority and different actor reject legacy save; explicit status: null suppresses embedded thermal.
  assert.equal(cooking.getMealProjection({ authority: 'host', actorId: 'ada' }).reason, 'legacy_requires_solo');
  assert.equal(cooking.getMealProjection({ actorId: 'bob' }).reason, 'actor_mismatch');
  assert.strictEqual(cooking.getMealProjection({ actorId: 'ada', status: null }).travel, false);

  // Re-serializing legacy save does not synthesize activeMealReceipt or consumptionReceipts.
  const legSnap = roundTrip(cooking.serialize());
  assert.equal(legSnap.activeMealReceipt, undefined);
  assert.equal(legSnap.consumptionReceipts, undefined);

  clock.advanceBy(600, 'exploration'); // t = 1600
  const leg600 = cooking.getMealProjection({ actorId: 'ada' });
  assert.equal(leg600.source, 'legacy');
  assert.equal(leg600.hud.remainingGameSeconds, 1200, 'must not double-subtract elapsed seconds');
  assert.equal(leg600.travel, 'warmth');

  clock.advanceBy(500, 'exploration'); // t = 2100 = 900 + 1200 (exact thermal expiry)
  const leg2100 = cooking.getMealProjection({ actorId: 'ada' });
  assert.equal(leg2100.source, 'legacy');
  assert.strictEqual(leg2100.travel, false);
  assert.equal(leg2100.hud.thermalStatus, null);
  assert.equal(leg2100.hud.remainingGameSeconds, 700);

  clock.advanceBy(700, 'exploration'); // t = 2800 (buff expires)
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).source, 'none');

  // Legacy v10 save with remainingSeconds (not decremented by onTimeInterval) ticks via savedAtGameSec.
  cooking.deserialize({
    version: 10,
    elapsedGameSeconds: 2800,
    activeMealBuff: { recipeId: 'dish_hearth_venison_stew', remainingSeconds: 600 },
  });
  assert.equal(cooking.getMealProjection({ actorId: 'ada', gameSec: 3000 }).hud.remainingGameSeconds, 400);
  assert.equal(cooking.getMealProjection({ actorId: 'ada', gameSec: 3400 }).source, 'expired');

  // Corrupt activeMealReceipt or consumptionReceipts never downgrade to legacy (and getters are never hit).
  const validBuff = { recipeId: SOUP_RECIPE_ID, remainingGameSeconds: 1800, effects: { tempHp: 6 } };
  const validReceipt = Object.freeze({
    actorId: 'ada',
    commandId: 'c_old',
    dishUid: 'inst_old_1',
    recipeId: SOUP_RECIPE_ID,
    tableId: null,
    remaining: 0,
    revision: 1,
    returnItemId: null,
  });
  const corruptSaves = [
    { activeMealBuff: validBuff, activeMealReceipt: { bad: true } },
    { activeMealBuff: validBuff, activeMealReceipt: { ok: true, idempotentReplay: true, receipt: validReceipt } },
    { activeMealBuff: validBuff, activeMealReceipt: [] },
    { activeMealBuff: validBuff, consumptionReceipts: 'not_an_array' },
    { activeMealBuff: validBuff, consumptionReceipts: [{ command: {}, receipt: {} }] },
    {
      activeMealBuff: validBuff,
      consumptionReceipts: [
        {
          command: { actorId: 'ada', commandId: 'c_old', dishUid: 'inst_other', expectedRevision: 0 },
          receipt: validReceipt,
        },
      ],
    },
  ];
  for (const save of corruptSaves) {
    cooking.deserialize({ version: 14, elapsedGameSeconds: 2800, ...save });
    const res = cooking.getMealProjection({ actorId: 'ada' });
    assert.equal(res.source, 'invalid');
    assert.equal(res.reason, 'invalid_receipt');
  }

  let arGetterHit = false;
  const getterSave = { version: 14, elapsedGameSeconds: 2800, activeMealBuff: validBuff };
  Object.defineProperty(getterSave, 'activeMealReceipt', {
    enumerable: true,
    get() {
      arGetterHit = true;
      return validReceipt;
    },
  });
  cooking.deserialize(getterSave);
  assert.equal(arGetterHit, false);
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).reason, 'invalid_receipt');

  // Explicit activeMealReceipt: null or non-matching consumptionReceipts -> missing_proof (not legacy).
  cooking.deserialize({ version: 14, elapsedGameSeconds: 2800, activeMealBuff: validBuff, activeMealReceipt: null });
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).reason, 'missing_proof');

  cooking.deserialize({
    version: 14,
    elapsedGameSeconds: 2800,
    activeMealBuff: validBuff,
    consumptionReceipts: [
      {
        command: { actorId: 'ada', commandId: 'c_main', dishUid: 'inst_main_1', expectedRevision: 0 },
        receipt: { ...validReceipt, commandId: 'c_main', dishUid: 'inst_main_1', recipeId: MAIN_RECIPE_ID },
      },
    ],
  });
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).reason, 'missing_proof');

  // Pre-Turn-22 save with matching consumptionReceipts and no activeMealReceipt -> committed.
  cooking.deserialize({
    version: 14,
    elapsedGameSeconds: 2800,
    activeMealBuff: validBuff,
    consumptionReceipts: [
      {
        command: { actorId: 'ada', commandId: 'c_old', dishUid: 'inst_old_1', expectedRevision: 0 },
        receipt: validReceipt,
      },
    ],
  });
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).source, 'committed');

  // DiningSessionCoordinator.restore rejects mismatched consumedReceipts command/receipt.
  const badDiningSnap = roundTrip(dining.serialize());
  badDiningSnap.consumedReceipts = [
    {
      command: { actorId: 'ada', commandId: 'c_old', dishUid: 'inst_other', expectedRevision: 0 },
      receipt: validReceipt,
    },
  ];
  assert.throws(() => dining.restore(badDiningSnap), TypeError);

  // onCombatCompleted and onLongRest clear active meal metadata when buff expires.
  cooking.deserialize({
    version: 14,
    elapsedGameSeconds: 2800,
    activeMealBuff: { recipeId: SOUP_RECIPE_ID, remainingBattles: 1, remainingLongRests: 2, untilLongRest: false, effects: { tempHp: 4 } },
  });
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).source, 'legacy');
  cooking.onCombatCompleted();
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).source, 'none');

  cooking.deserialize({
    version: 14,
    elapsedGameSeconds: 2800,
    activeMealBuff: { recipeId: SOUP_RECIPE_ID, remainingBattles: 5, remainingLongRests: 1, untilLongRest: true, effects: { tempHp: 4 } },
  });
  cooking.onLongRest();
  assert.equal(cooking.getMealProjection({ actorId: 'ada' }).source, 'none');

  // Bound WorldSystems: expired actor status does not fall back to activeMealBuff.thermalStatus.
  const wsClock = new WorldClock({ totalGameSeconds: 100 });
  const wsInv = new InventoryService({ defaultMaxSlots: 8 });
  const dishId = createInstanceId({ deterministicSeed: 't22_ws_dish' });
  wsInv.ensureActor('ada', [{ itemId: SOUP_ITEM_ID, quantity: 1, instanceId: dishId }]);
  const adaKey = subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'ada' });
  const ws = createWorldSystems({
    worldId: WORLD_ID,
    authority: 'solo',
    subjects: (k) => (k === adaKey ? subject({ worldId: WORLD_ID, kind: 'actor', id: 'ada', tags: [], values: { coldExposure: 10 } }) : null),
  });
  const wsCooking = new CookingSystemV10({
    worldClock: wsClock,
    inventoryService: wsInv,
    actorId: 'ada',
    worldId: WORLD_ID,
    onFact: (fact) => ws.accept(fact),
    factContext: makeFactContext(wsClock, { worldId: WORLD_ID, authority: 'solo' }),
  });
  t.after(() => {
    wsCooking.dispose();
    ws.dispose();
    wsInv.dispose();
    wsClock.dispose();
  });
  wsCooking.cookedDishes.push(makeInstancedDish(SOUP_RECIPE, dishId, 100));
  const wsAte = wsCooking.consumeMeal(dishId, { actorId: 'ada', commandId: 'cmd_ws_1' });
  assert.equal(wsAte.ok, true, wsAte.reason);
  const f1 = readFrame({ worldId: WORLD_ID, authority: 'solo', clock: wsClock.asReadonly(), tick: 1, simMs: 16 });
  ws.advance(f1);
  const status1 = ws.inspect(adaKey, f1);
  const wsProj1 = wsCooking.getMealProjection({
    actorId: 'ada',
    status: status1,
    gameSec: 100,
    authority: 'solo',
    worldId: WORLD_ID,
  });
  assert.equal(wsProj1.source, 'committed');
  assert.equal(wsProj1.travel, 'warmth');

  // Guest rejects local buff/receipt, but clean guest projects canonical host-replicated actor status.
  assert.equal(wsCooking.getMealProjection({ authority: 'guest', status: status1, gameSec: 100 }).reason, 'guest_authority');
  const cleanGuest = new CookingSystemV10({ worldId: WORLD_ID });
  t.after(() => cleanGuest.dispose());
  assert.equal(
    cleanGuest.getMealProjection({ authority: 'guest', actorId: 'ada', status: status1, gameSec: 100, worldId: WORLD_ID }).travel,
    'warmth'
  );

  // Advance WorldSystems past 100 + 1200 = 1300 without clearing activeMealBuff.thermalStatus on wsCooking.
  wsCooking.unbindWorldClock();
  wsClock.advanceBy(1200, 'exploration'); // t = 1300
  const f2 = readFrame({ worldId: WORLD_ID, authority: 'solo', clock: wsClock.asReadonly(), tick: 2, simMs: 16 });
  ws.advance(f2);
  const status2 = ws.inspect(adaKey, f2);
  assert.ok(wsCooking.activeMealBuff.thermalStatus, 'raw buff thermal still present when unsubscribed');
  const wsProj2 = wsCooking.getMealProjection({
    actorId: 'ada',
    status: status2,
    gameSec: 1300,
    authority: 'solo',
    worldId: WORLD_ID,
  });
  assert.equal(wsProj2.source, 'committed');
  assert.strictEqual(wsProj2.travel, false, 'expired canonical status must not fall back to raw buff thermalStatus');

  // Disposed DiningSessionCoordinator returns none.
  dining.dispose();
  assert.equal(dining.getMealProjection().source, 'none');
});

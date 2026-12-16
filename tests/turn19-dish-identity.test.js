import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/EventBus.js';
import { createInstanceId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame, subject } from '../src/domain/world/WorldContext.js';
import { INVENTORY_ERROR_CODES, InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EquipmentService } from '../src/domain/inventory/EquipmentService.js';
import { EconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import {
  PRODUCTION_ERROR_CODES,
  ProductionService,
} from '../src/domain/economy/ProductionService.js';
import {
  ECONOMY_COMMAND_TYPES,
  TransactionCoordinator,
} from '../src/domain/economy/TransactionCoordinator.js';
import {
  CULINARY_RECIPES,
  CookingSystemV10,
} from '../src/systems/FishingAndCookingSystem.js';

const WORLD_ID = 'world_turn19_dish_id_01';
const HOT_RECIPE_ID = 'recipe_01_pan_seared_trout_lemongrass';
const ALT_HOT_RECIPE_ID = 'recipe_29_cinder_spicy_boar_skewers';
const STACKABLE_CAKE_ID = 'recipe_39_sakura_strawberry_whipped_cream_cake';

const HOT_RECIPE = CULINARY_RECIPES.find((r) => r.id === HOT_RECIPE_ID);
const ALT_HOT_RECIPE = CULINARY_RECIPES.find((r) => r.id === ALT_HOT_RECIPE_ID);
const CAKE_RECIPE = CULINARY_RECIPES.find((r) => r.id === STACKABLE_CAKE_ID);
const HOT_DISH_ITEM_ID = `dish_${HOT_RECIPE_ID}`;
const CAKE_DISH_ITEM_ID = `dish_${STACKABLE_CAKE_ID}`;

const roundTrip = (value) => JSON.parse(JSON.stringify(value));

function makeFactContext(clock, worldId = WORLD_ID) {
  return (receipt, { status }) => {
    const frame = readFrame({
      worldId,
      authority: 'host',
      clock: clock.asReadonly(),
      tick: 1,
      simMs: 100,
    });
    assert.notEqual(frame.ok, false, frame.reason);
    const food = subject({ worldId, kind: 'item', id: receipt.dishUid, tags: ['food'], values: {} });
    const actor = subject({ worldId, kind: 'actor', id: receipt.actorId, tags: [], values: {} });
    return { frame, food, actor, actorId: receipt.actorId, status };
  };
}

function stockRecipeIngredients(inventory, actorId, recipe, sets = 1) {
  if (!inventory.hasActor(actorId)) inventory.ensureActor(actorId, []);
  for (const ingId of recipe.ingredients) {
    const res = inventory.addItems(actorId, [{ itemId: ingId, quantity: sets }]);
    assert.equal(res.ok, true, res.reason);
  }
}

test('reference exemplar: two hot dishes keep unique instances, eat second only, replay after save preserves first and legacy stack', (t) => {
  assert.equal(CookingSystemV10.prototype._assignCookedInventoryInstanceId, undefined);

  const clock = new WorldClock({ totalGameSeconds: 200 });
  const eventBus = new EventBus({ strictValidation: true });
  const inventory = new InventoryService({ defaultMaxSlots: 8, eventBus });
  const production = new ProductionService({ inventoryService: inventory, eventBus });
  const facts = [];
  const committedEvents = [];
  const cookedCallbacks = [];
  eventBus.subscribe('economy.production_committed', (ev) => committedEvents.push(ev));

  inventory.ensureActor('ada', [{ itemId: HOT_DISH_ITEM_ID, quantity: 2 }]);
  stockRecipeIngredients(inventory, 'ada', HOT_RECIPE, 2);

  const cooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: inventory,
    productionService: production,
    actorId: 'ada',
    onFact: (fact) => facts.push(fact),
    factContext: makeFactContext(clock),
  });
  cooking.onDishCooked((payload) => cookedCallbacks.push(payload));
  t.after(() => {
    cooking.dispose();
    production.dispose();
    inventory.dispose();
    clock.dispose();
  });

  const revBeforeCook1 = inventory.getRevision();
  const cook1 = cooking.cookByRecipe(HOT_RECIPE_ID, {
    commandId: 'cmd_pot_plate_1',
    forcedD20: 14,
    disableMasteryProc: true,
  });
  assert.equal(cook1.ok, true, cook1.reason);
  assert.equal(cook1.dish.instanceId, cook1.dish.uid);
  assert.equal(cook1.receipt.produced.length, 1);
  assert.equal(cook1.receipt.produced[0].instanceId, cook1.dish.instanceId);
  assert.equal(cook1.receipt.produced[0].quantity, 1);
  // Strictly 2 inventory mutations (remove ingredients + add dish), zero post-hoc unstacking.
  assert.equal(inventory.getRevision(), revBeforeCook1 + 2);

  const revBeforeCook2 = inventory.getRevision();
  const cook2 = cooking.cookByRecipe(HOT_RECIPE_ID, {
    commandId: 'cmd_pot_plate_2',
    forcedD20: 14,
    disableMasteryProc: true,
  });
  assert.equal(cook2.ok, true, cook2.reason);
  assert.equal(cook2.dish.instanceId, cook2.dish.uid);
  assert.notEqual(cook2.dish.instanceId, cook1.dish.instanceId);
  assert.equal(cook2.receipt.produced[0].instanceId, cook2.dish.instanceId);
  assert.equal(inventory.getRevision(), revBeforeCook2 + 2);
  assert.equal(committedEvents.length, 2);
  assert.equal(committedEvents[0].payload.produced[0].instanceId, cook1.dish.instanceId);
  assert.equal(committedEvents[1].payload.produced[0].instanceId, cook2.dish.instanceId);

  const slotsAfterCook = inventory.getInventory('ada').filter((s) => s.id === HOT_DISH_ITEM_ID);
  assert.equal(slotsAfterCook.length, 3);
  assert.deepEqual(slotsAfterCook[0], { id: HOT_DISH_ITEM_ID, quantity: 2 });
  assert.ok(inventory.getEntryByInstanceId('ada', cook1.dish.instanceId));
  assert.ok(inventory.getEntryByInstanceId('ada', cook2.dish.instanceId));

  // Eat only the second hot plate.
  const ateSecond = cooking.consumeMeal(cook2.dish.uid, {
    actorId: 'ada',
    commandId: 'cmd_eat_plate_2',
  });
  assert.equal(ateSecond.ok, true, ateSecond.reason);
  assert.equal(ateSecond.receipt.dishUid, cook2.dish.instanceId);
  assert.equal(facts.length, 1);
  assert.equal(facts[0].type, 'meal.consumed');
  assert.equal(facts[0].payload.dishUid, cook2.dish.instanceId);
  assert.equal(facts[0].payload.temperature, 'warm');

  assert.equal(inventory.getEntryByInstanceId('ada', cook2.dish.instanceId), null);
  assert.ok(inventory.getEntryByInstanceId('ada', cook1.dish.instanceId));
  assert.deepEqual(
    inventory.getInventory('ada').find((s) => s.id === HOT_DISH_ITEM_ID && s.instanceId === undefined),
    { id: HOT_DISH_ITEM_ID, quantity: 2 }
  );
  assert.equal(cooking.cookedDishes.length, 1);
  assert.equal(cooking.cookedDishes[0].instanceId, cook1.dish.instanceId);

  // Cold save and restore, then replay both cook commands and the eat command (even with 0 ingredients left).
  const invSnap = roundTrip(inventory.serialize());
  const prodSnap = roundTrip(production.serialize());
  const cookSnap = roundTrip(cooking.serialize());

  const inv2 = new InventoryService({ defaultMaxSlots: 8 });
  inv2.restore(invSnap);
  const prod2 = new ProductionService({ inventoryService: inv2 });
  prod2.restore(prodSnap);
  const facts2 = [];
  const cookCallbacks2 = [];
  const cooking2 = new CookingSystemV10({
    worldClock: clock,
    inventoryService: inv2,
    productionService: prod2,
    actorId: 'ada',
    onFact: (fact) => facts2.push(fact),
    factContext: makeFactContext(clock),
  });
  cooking2.deserialize(cookSnap);
  cooking2.onDishCooked((payload) => cookCallbacks2.push(payload));
  t.after(() => {
    cooking2.dispose();
    prod2.dispose();
    inv2.dispose();
  });

  const xpBeforeReplay = cooking2.culinaryXp;
  const revBeforeReplay = inv2.getRevision();

  const replayCook1 = cooking2.cookByRecipe(HOT_RECIPE_ID, { commandId: 'cmd_pot_plate_1' });
  assert.equal(replayCook1.ok, true);
  assert.equal(replayCook1.idempotentReplay, true);
  assert.equal(replayCook1.dish.instanceId, cook1.dish.instanceId);
  assert.equal(replayCook1.receipt.produced[0].instanceId, cook1.dish.instanceId);

  const replayCook2 = cooking2.cookByRecipe(HOT_RECIPE_ID, { commandId: 'cmd_pot_plate_2' });
  assert.equal(replayCook2.ok, true);
  assert.equal(replayCook2.idempotentReplay, true);
  assert.equal(replayCook2.dish, null);
  assert.equal(replayCook2.receipt.produced[0].instanceId, cook2.dish.instanceId);

  const replayEat2 = cooking2.consumeMeal(cook2.dish.uid, {
    actorId: 'ada',
    commandId: 'cmd_eat_plate_2',
  });
  assert.equal(replayEat2.ok, true);
  assert.equal(replayEat2.idempotentReplay, true);
  assert.deepEqual(replayEat2.receipt, ateSecond.receipt);

  assert.equal(facts2.length, 0);
  assert.equal(cookCallbacks2.length, 0);
  assert.equal(cooking2.culinaryXp, xpBeforeReplay);
  assert.equal(inv2.getRevision(), revBeforeReplay);
  assert.equal(cooking2.cookedDishes.length, 1);
  assert.equal(cooking2.cookedDishes[0].instanceId, cook1.dish.instanceId);
  assert.deepEqual(cooking2.cookedDishes[0].thermalStatus, { kind: 'warm', startedAtGameSec: 200 });
  assert.ok(inv2.getEntryByInstanceId('ada', cook1.dish.instanceId));
  assert.equal(inv2.getEntryByInstanceId('ada', cook2.dish.instanceId), null);
  assert.deepEqual(
    inv2.getInventory('ada').find((s) => s.id === HOT_DISH_ITEM_ID && s.instanceId === undefined),
    { id: HOT_DISH_ITEM_ID, quantity: 2 }
  );
  assert.equal(cookedCallbacks.length, 2);
});

test('full bag rejects cooking without merging into legacy stack, rolls back materials/tool/state, and emits zero facts', (t) => {
  const clock = new WorldClock({ totalGameSeconds: 120 });
  const tightInv = new InventoryService({ defaultMaxSlots: HOT_RECIPE.ingredients.length + 1 });
  const prod = new ProductionService({ inventoryService: tightInv });
  const facts = [];
  const callbacks = [];

  tightInv.ensureActor('ada', [
    { itemId: HOT_DISH_ITEM_ID, quantity: 2 },
    ...HOT_RECIPE.ingredients.map((id) => ({ itemId: id, quantity: 2 })),
  ]);

  const cooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: tightInv,
    productionService: prod,
    actorId: 'ada',
    onFact: (fact) => facts.push(fact),
    factContext: makeFactContext(clock),
  });
  cooking.onDishCooked((payload) => callbacks.push(payload));
  t.after(() => {
    cooking.dispose();
    prod.dispose();
    tightInv.dispose();
    clock.dispose();
  });

  const snapBefore = {
    inv: roundTrip(tightInv.serialize()),
    prod: roundTrip(prod.serialize()),
    cook: roundTrip(cooking.serialize()),
  };

  const fullRes = cooking.cookByRecipe(HOT_RECIPE_ID, {
    commandId: 'cmd_cook_full_retry',
    forcedD20: 14,
    disableMasteryProc: true,
    autoConsume: true,
  });
  assert.equal(fullRes.ok, false);
  assert.equal(fullRes.reason, 'inventory_full');
  assert.equal(fullRes.code, PRODUCTION_ERROR_CODES.INVENTORY_FULL);
  assert.equal(facts.length, 0);
  assert.equal(callbacks.length, 0);
  assert.equal(prod.getReceipt('cmd_cook_full_retry'), null);
  assert.deepEqual(roundTrip(tightInv.serialize()), snapBefore.inv);
  assert.deepEqual(roundTrip(prod.serialize()), snapBefore.prod);
  assert.deepEqual(roundTrip(cooking.serialize()), snapBefore.cook);

  // Drop 1 unit of one ingredient so consuming frees a slot, then retry the same commandId.
  assert.equal(
    tightInv.removeItems('ada', [{ itemId: HOT_RECIPE.ingredients[0], quantity: 1 }]).ok,
    true
  );
  const retryRes = cooking.cookByRecipe(HOT_RECIPE_ID, {
    commandId: 'cmd_cook_full_retry',
    forcedD20: 14,
    disableMasteryProc: true,
  });
  assert.equal(retryRes.ok, true, retryRes.reason);
  assert.equal(retryRes.dish.instanceId, retryRes.dish.uid);
  assert.ok(tightInv.getEntryByInstanceId('ada', retryRes.dish.instanceId));
  assert.deepEqual(
    tightInv.getInventory('ada').find((s) => s.id === HOT_DISH_ITEM_ID && s.instanceId === undefined),
    { id: HOT_DISH_ITEM_ID, quantity: 2 }
  );

  // Direct multi-instance batch overflow rolls back unique input, stackable input, tool durability, and station charges.
  const batchInv = new InventoryService({ defaultMaxSlots: 3 });
  const equip = new EquipmentService({
    inventoryService: batchInv,
    itemCatalog: { iron_ladle: { slot: 'mainHand' } },
  });
  const batchProd = new ProductionService({ inventoryService: batchInv, equipmentService: equip });
  t.after(() => {
    batchProd.dispose();
    equip.dispose();
    batchInv.dispose();
  });

  batchInv.ensureActor(
    'chef',
    [
      { id: 'iron_ladle', quantity: 1, instanceId: 'ladle_1', durability: 10 },
      { id: 'broth_stock', quantity: 2 },
      { id: 'heirloom_truffle', quantity: 1, instanceId: 'truffle_1', durability: 5, metadata: { quality: 'prime' } },
      { id: 'filler_crate', quantity: 1 },
    ],
    { maxSlots: 4 }
  );
  assert.equal(equip.equip({ actorId: 'chef', instanceId: 'ladle_1' }).ok, true);
  batchInv.configureActor('chef', { maxSlots: 3 });
  // Currently 3/3 slots: broth_stock(2), truffle_1(1), filler_crate(1).
  // Consuming broth_stock(1) + truffle_1(1) frees 1 slot (2/3 used), so 2 instanced soups overflow!
  batchProd.registerStation('pot_1', { domain: 'cooking', remainingCharges: 3 });

  const invBeforeBatch = roundTrip(batchInv.serialize());
  const prodBeforeBatch = roundTrip(batchProd.serialize());
  const overflow = batchProd.commit({
    commandId: 'cmd_two_soups_overflow',
    actorId: 'chef',
    stationId: 'pot_1',
    tool: { slot: 'mainHand', durabilityCost: 2 },
    consumed: [
      { itemId: 'broth_stock', quantity: 1 },
      { itemId: 'heirloom_truffle', quantity: 1, instanceId: 'truffle_1' },
    ],
    produced: [
      { itemId: 'hot_soup', quantity: 1, instanceId: 'soup_a' },
      { itemId: 'hot_soup', quantity: 1, instanceId: 'soup_b' },
    ],
  });
  assert.equal(overflow.ok, false);
  assert.equal(overflow.code, PRODUCTION_ERROR_CODES.INVENTORY_FULL);
  assert.deepEqual(roundTrip(batchInv.serialize()), invBeforeBatch);
  assert.deepEqual(roundTrip(batchProd.serialize()), prodBeforeBatch);
  assert.equal(equip.getEquippedDetails('chef').mainHand.durability, 10);
  assert.equal(batchProd.getReceipt('cmd_two_soups_overflow'), null);
});

test('ProductionService preserves valid instanceIds, rejects invalid/duplicate/ambiguous quantities, and guards receipts', (t) => {
  const eventBus = new EventBus({ strictValidation: true });
  const inv = new InventoryService({
    defaultMaxSlots: 10,
    eventBus,
    itemCatalog: {
      relic_ring: { stackable: false },
    },
  });
  const prod = new ProductionService({ inventoryService: inv, eventBus });
  t.after(() => {
    prod.dispose();
    inv.dispose();
  });

  inv.ensureActor('ada', [
    { id: 'soup', quantity: 2 },
    { id: 'herb', quantity: 10 },
    { id: 'spice', quantity: 1, instanceId: 'spice_keep' },
    { id: 'spice', quantity: 1, instanceId: 'spice_use' },
    { id: 'gold_bar', quantity: 4 },
  ]);
  prod.registerStation('bench', { domain: 'cooking' });

  // Invalid instanceId forms must be rejected with zero mutation.
  let getterInvoked = false;
  const getterItem = { itemId: 'soup', quantity: 1 };
  Object.defineProperty(getterItem, 'instanceId', {
    enumerable: true,
    get() {
      getterInvoked = true;
      return 'soup_from_getter';
    },
  });

  const badInputs = [
    { itemId: 'soup', quantity: 1, instanceId: null },
    { itemId: 'soup', quantity: 1, instanceId: '' },
    { itemId: 'soup', quantity: 1, instanceId: '   ' },
    { itemId: 'soup', quantity: 1, instanceId: ' soup_pad ' },
    { itemId: 'soup', quantity: 1, instanceId: 42 },
    { itemId: 'soup', quantity: 1, instanceId: {} },
    { itemId: 'soup', quantity: 1, instanceId: '__proto__' },
    { itemId: 'soup', quantity: 1, instanceId: 'constructor' },
    { itemId: 'soup', quantity: 1, instanceId: 'prototype' },
    { itemId: 'soup', quantity: 1, instanceId: 'x'.repeat(257) },
    { itemId: 'soup', quantity: 1, instanceId: 'soup' },
    { itemId: 'soup', quantity: 1, instanceId: 'world_abc12345' },
    { itemId: 'soup', quantity: 1, instanceId: 'actor_abc12345' },
    { itemId: 'soup', quantity: 1, instanceId: 'bad \u00b7 dot' },
    { itemId: 'soup', quantity: 2, instanceId: 'soup_two_qty' },
    getterItem,
  ];
  const revBeforeBad = inv.getRevision();
  for (const bad of badInputs) {
    const res = prod.commit({
      actorId: 'ada',
      stationId: 'bench',
      consumed: [{ itemId: 'herb', quantity: 1 }],
      produced: [bad],
    });
    assert.equal(res.ok, false);
    assert.equal(res.code, PRODUCTION_ERROR_CODES.CRAFT_FAILED);
  }
  assert.equal(getterInvoked, false);
  assert.equal(inv.getRevision(), revBeforeBad);

  // Ambiguous quantity and duplicates in consumed list and scaled recipe inputs/outputs.
  const badConsumedQty = prod.commit({
    actorId: 'ada',
    stationId: 'bench',
    consumed: [{ itemId: 'spice', quantity: 2, instanceId: 'spice_use' }],
    produced: [],
  });
  assert.equal(badConsumedQty.ok, false);
  assert.equal(badConsumedQty.code, PRODUCTION_ERROR_CODES.MISSING_MATERIALS);

  const dupProducedSameItem = prod.commit({
    actorId: 'ada',
    stationId: 'bench',
    produced: [
      { itemId: 'soup', quantity: 1, instanceId: 'dup_1' },
      { itemId: 'soup', quantity: 1, instanceId: 'dup_1' },
    ],
  });
  assert.equal(dupProducedSameItem.ok, false);

  const dupProducedDiffItem = prod.commit({
    actorId: 'ada',
    stationId: 'bench',
    produced: [
      { itemId: 'soup', quantity: 1, instanceId: 'dup_2' },
      { itemId: 'stew', quantity: 1, instanceId: 'dup_2' },
    ],
  });
  assert.equal(dupProducedDiffItem.ok, false);

  const dupConsumed = prod.commit({
    actorId: 'ada',
    stationId: 'bench',
    consumed: [
      { itemId: 'spice', quantity: 1, instanceId: 'spice_use' },
      { itemId: 'spice', quantity: 1, instanceId: 'spice_use' },
    ],
    produced: [],
  });
  assert.equal(dupConsumed.ok, false);

  assert.throws(() => {
    prod.registerRecipe('bad_unique_qty', {
      domain: 'cooking',
      inputs: [],
      outputs: [{ itemId: 'soup', quantity: 2, instanceId: 'one_only' }],
    });
  });

  prod.registerRecipe('one_shot_in', {
    domain: 'cooking',
    inputs: [{ itemId: 'spice', quantity: 1, instanceId: 'spice_use' }],
    outputs: [{ itemId: 'broth', quantity: 1 }],
  });
  const scaledIn = prod.commit({
    actorId: 'ada',
    stationId: 'bench',
    recipeId: 'one_shot_in',
    quantity: 2,
  });
  assert.equal(scaledIn.ok, false);
  assert.equal(scaledIn.code, PRODUCTION_ERROR_CODES.MISSING_MATERIALS);

  prod.registerRecipe('one_shot_out', {
    domain: 'cooking',
    inputs: [{ itemId: 'herb', quantity: 1 }],
    outputs: [{ itemId: 'soup', quantity: 1, instanceId: 'single_relic' }],
  });
  const scaledOut = prod.commit({
    actorId: 'ada',
    stationId: 'bench',
    recipeId: 'one_shot_out',
    quantity: 2,
  });
  assert.equal(scaledOut.ok, false);
  assert.equal(scaledOut.code, PRODUCTION_ERROR_CODES.CRAFT_FAILED);
  assert.equal(inv.getRevision(), revBeforeBad);

  // Two distinct instanced outputs in one commit stay isolated and never merge into the plain stack.
  const idA = createInstanceId({ deterministicSeed: 'wp19e_plate_a' });
  const idB = createInstanceId({ deterministicSeed: 'wp19e_plate_b' });
  const pair = prod.commit({
    commandId: 'cmd_pair_1',
    actorId: 'ada',
    stationId: 'bench',
    consumed: [
      { itemId: 'herb', quantity: 2 },
      { itemId: 'spice', quantity: 1, instanceId: 'spice_use' },
    ],
    produced: [
      { itemId: 'soup', quantity: 1, instanceId: idA },
      { itemId: 'soup', quantity: 1, instanceId: idB },
    ],
  });
  assert.equal(pair.ok, true, pair.reason);
  assert.deepEqual(pair.consumed, [
    { itemId: 'herb', quantity: 2 },
    { itemId: 'spice', quantity: 1, instanceId: 'spice_use' },
  ]);
  assert.deepEqual(pair.produced, [
    { itemId: 'soup', quantity: 1, instanceId: idA },
    { itemId: 'soup', quantity: 1, instanceId: idB },
  ]);
  assert.equal(inv.getEntryByInstanceId('ada', 'spice_use'), null);
  assert.ok(inv.getEntryByInstanceId('ada', 'spice_keep'));
  assert.ok(inv.getEntryByInstanceId('ada', idA));
  assert.ok(inv.getEntryByInstanceId('ada', idB));
  assert.deepEqual(
    inv.getInventory('ada').find((s) => s.id === 'soup' && s.instanceId === undefined),
    { id: 'soup', quantity: 2 }
  );

  // Duplicate against an existing inventory instanceId rejects with CRAFT_FAILED (not INVENTORY_FULL) and rolls back.
  const herbBeforeDup = inv.getItemCount('ada', 'herb');
  const dupExisting = prod.commit({
    commandId: 'cmd_dup_existing',
    actorId: 'ada',
    stationId: 'bench',
    consumed: [{ itemId: 'herb', quantity: 1 }],
    produced: [{ itemId: 'soup', quantity: 1, instanceId: idA }],
  });
  assert.equal(dupExisting.ok, false);
  assert.equal(dupExisting.code, PRODUCTION_ERROR_CODES.CRAFT_FAILED);
  assert.equal(inv.getItemCount('ada', 'herb'), herbBeforeDup);
  assert.equal(prod.getReceipt('cmd_dup_existing'), null);

  // Exact same-commandId replay preserves instanceIds; conflicting payload is rejected.
  const pairReplay = prod.commit({
    commandId: 'cmd_pair_1',
    actorId: 'ada',
    stationId: 'bench',
    consumed: [
      { itemId: 'herb', quantity: 2 },
      { itemId: 'spice', quantity: 1, instanceId: 'spice_use' },
    ],
    produced: [
      { itemId: 'soup', quantity: 1, instanceId: idA },
      { itemId: 'soup', quantity: 1, instanceId: idB },
    ],
  });
  assert.equal(pairReplay.ok, true);
  assert.equal(pairReplay.idempotentReplay, true);
  assert.deepEqual(pairReplay.produced, pair.produced);

  const pairConflict = prod.commit({
    commandId: 'cmd_pair_1',
    actorId: 'ada',
    stationId: 'bench',
    produced: [
      { itemId: 'soup', quantity: 1, instanceId: idA },
      { itemId: 'soup', quantity: 1, instanceId: 'inst_other_999' },
    ],
  });
  assert.equal(pairConflict.ok, false);
  assert.match(pairConflict.reason, /^command_conflict/);

  // Catalog-unique output without explicit instanceId returns each minted instanceId separately and replays cleanly.
  const rings = prod.commit({
    commandId: 'cmd_rings_1',
    actorId: 'ada',
    stationId: 'bench',
    consumed: [{ itemId: 'gold_bar', quantity: 2 }],
    produced: [{ itemId: 'relic_ring', quantity: 2 }],
  });
  assert.equal(rings.ok, true, rings.reason);
  assert.equal(rings.produced.length, 2);
  assert.equal(rings.produced[0].quantity, 1);
  assert.equal(rings.produced[1].quantity, 1);
  assert.ok(rings.produced[0].instanceId);
  assert.ok(rings.produced[1].instanceId);
  assert.notEqual(rings.produced[0].instanceId, rings.produced[1].instanceId);

  const ringsReplay = prod.commit({
    commandId: 'cmd_rings_1',
    actorId: 'ada',
    stationId: 'bench',
    consumed: [{ itemId: 'gold_bar', quantity: 2 }],
    produced: [{ itemId: 'relic_ring', quantity: 2 }],
  });
  assert.equal(ringsReplay.ok, true);
  assert.equal(ringsReplay.idempotentReplay, true);
  assert.deepEqual(ringsReplay.produced, rings.produced);

  // If InventoryService drops instanceId from addedEntries receipt, ProductionService rolls back.
  const origAdd = inv.addItems.bind(inv);
  inv.addItems = (actorId, items, opts) => {
    const res = origAdd(actorId, items, opts);
    if (!res.ok) return res;
    return { ...res, addedEntries: [{ id: 'soup', quantity: 1 }] };
  };
  const herbBeforeShim = inv.getItemCount('ada', 'herb');
  const revBeforeShim = prod.getStationRevision('bench');
  const dropped = prod.commit({
    commandId: 'cmd_dropped_receipt',
    actorId: 'ada',
    stationId: 'bench',
    consumed: [{ itemId: 'herb', quantity: 1 }],
    produced: [{ itemId: 'soup', quantity: 1, instanceId: 'soup_dropped' }],
  });
  inv.addItems = origAdd;
  assert.equal(dropped.ok, false);
  assert.equal(dropped.code, PRODUCTION_ERROR_CODES.CRAFT_FAILED);
  assert.equal(inv.getItemCount('ada', 'herb'), herbBeforeShim);
  assert.equal(inv.getEntryByInstanceId('ada', 'soup_dropped'), null);
  assert.equal(prod.getStationRevision('bench'), revBeforeShim);
  assert.equal(prod.getReceipt('cmd_dropped_receipt'), null);
});

test('CookingSystemV10 explicit/invalid/duplicate instanceIds, emergent replay, stub receipt guard, and legacy saves', (t) => {
  const clock = new WorldClock({ totalGameSeconds: 500 });
  const inv = new InventoryService({ defaultMaxSlots: 12 });
  const prod = new ProductionService({ inventoryService: inv });
  const facts = [];
  inv.ensureActor('ada', []);
  inv.ensureActor('bob', []);
  stockRecipeIngredients(inv, 'ada', HOT_RECIPE, 4);
  stockRecipeIngredients(inv, 'ada', ALT_HOT_RECIPE, 2);

  const cooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: inv,
    productionService: prod,
    actorId: 'ada',
    onFact: (fact) => facts.push(fact),
    factContext: makeFactContext(clock),
  });
  cooking.unlockedRecipes.add(ALT_HOT_RECIPE_ID);
  t.after(() => {
    cooking.dispose();
    prod.dispose();
    inv.dispose();
    clock.dispose();
  });

  // Explicit canonical instanceId passes through to inventory and real receipt.
  const explicitId = createInstanceId({ deterministicSeed: 'wp19e_explicit_dish' });
  const cooked = cooking.cookByRecipe(HOT_RECIPE_ID, {
    commandId: 'cmd_explicit_1',
    instanceId: explicitId,
    forcedD20: 14,
    disableMasteryProc: true,
  });
  assert.equal(cooked.ok, true, cooked.reason);
  assert.equal(cooked.dish.instanceId, explicitId);
  assert.equal(cooked.dish.uid, explicitId);
  assert.equal(cooked.receipt.produced[0].instanceId, explicitId);
  assert.ok(inv.getEntryByInstanceId('ada', explicitId));

  // Replay with same commandId + instanceId succeeds without mutation; conflicting instanceId or recipe rejects.
  const explicitReplay = cooking.cookByRecipe(HOT_RECIPE_ID, {
    commandId: 'cmd_explicit_1',
    instanceId: explicitId,
  });
  assert.equal(explicitReplay.ok, true);
  assert.equal(explicitReplay.idempotentReplay, true);
  assert.equal(explicitReplay.dish.instanceId, explicitId);

  const conflictInst = cooking.cookByRecipe(HOT_RECIPE_ID, {
    commandId: 'cmd_explicit_1',
    instanceId: createInstanceId({ deterministicSeed: 'wp19e_other_dish' }),
  });
  assert.equal(conflictInst.ok, false);
  assert.equal(conflictInst.reason, 'command_conflict');

  const conflictRecipe = cooking.cookByRecipe(ALT_HOT_RECIPE_ID, {
    commandId: 'cmd_explicit_1',
  });
  assert.equal(conflictRecipe.ok, false);
  assert.equal(conflictRecipe.reason, 'command_conflict');

  // Invalid explicit instanceIds (including uninvoked getter) and invalid commandId reject cleanly.
  let getterCalled = false;
  const getterCtx = { commandId: 'cmd_getter_test' };
  Object.defineProperty(getterCtx, 'instanceId', {
    enumerable: true,
    get() {
      getterCalled = true;
      return 'inst_should_not_read';
    },
  });
  const snapBeforeBad = {
    inv: roundTrip(inv.serialize()),
    cook: roundTrip(cooking.serialize()),
  };
  for (const badCtx of [
    { instanceId: null },
    { instanceId: '' },
    { instanceId: ' bad ' },
    { instanceId: HOT_DISH_ITEM_ID },
    { instanceId: HOT_RECIPE_ID },
    { instanceId: 'world_abc12345' },
    getterCtx,
  ]) {
    const res = cooking.cookByRecipe(HOT_RECIPE_ID, badCtx);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'invalid_instance_id');
  }
  assert.equal(getterCalled, false);
  assert.equal(cooking.cookByRecipe(HOT_RECIPE_ID, { commandId: '   ' }).reason, 'invalid_command');

  // Duplicate instanceId (in inventory) rejects with duplicate_instance and zero facts even with autoConsume.
  const dupRes = cooking.cookByRecipe(HOT_RECIPE_ID, {
    commandId: 'cmd_dup_inst_new',
    instanceId: explicitId,
    autoConsume: true,
  });
  assert.equal(dupRes.ok, false);
  assert.equal(dupRes.reason, 'duplicate_instance');
  assert.equal(facts.length, 0);
  assert.deepEqual(roundTrip(inv.serialize()), snapBeforeBad.inv);
  assert.deepEqual(roundTrip(cooking.serialize()), snapBeforeBad.cook);

  // Transfer explicitId to bob so it leaves ada's inventory but stays in cookedDishes; reusing it still rejects.
  assert.equal(
    inv.transfer({
      fromActorId: 'ada',
      toActorId: 'bob',
      commandId: 'cmd_xfer_dish',
      items: [{ itemId: HOT_DISH_ITEM_ID, instanceId: explicitId, quantity: 1 }],
    }).ok,
    true
  );
  const dupTransferred = cooking.cookByRecipe(HOT_RECIPE_ID, {
    commandId: 'cmd_dup_after_xfer',
    instanceId: explicitId,
  });
  assert.equal(dupTransferred.ok, false);
  assert.equal(dupTransferred.reason, 'duplicate_instance');

  // Emergent dish via cookWithUtensilAndIngredients gets real instanceId and replays cleanly.
  assert.equal(inv.addItems('ada', [{ itemId: 'ing_rainbow_trout_fillet', quantity: 2 }]).ok, true);
  const emergent = cooking.cookWithUtensilAndIngredients(
    'cast_iron_pot',
    ['ing_rainbow_trout_fillet'],
    { commandId: 'cmd_emergent_1', forcedD20: 12, disableMasteryProc: true }
  );
  assert.equal(emergent.ok, true, emergent.reason);
  assert.equal(emergent.dish.instanceId, emergent.dish.uid);
  assert.equal(emergent.receipt.produced[0].instanceId, emergent.dish.instanceId);
  const emergentReplay = cooking.cookWithUtensilAndIngredients(
    'cast_iron_pot',
    ['ing_rainbow_trout_fillet'],
    { commandId: 'cmd_emergent_1' }
  );
  assert.equal(emergentReplay.ok, true);
  assert.equal(emergentReplay.idempotentReplay, true);
  assert.equal(emergentReplay.dish.instanceId, emergent.dish.instanceId);

  // Stub ProductionService returning ok: true without instanceId in produced is rejected with zero facts.
  const stubCooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: inv,
    productionService: {
      commit: (req) => ({
        ok: true,
        stationId: req.stationId,
        consumed: req.consumed,
        produced: [{ itemId: req.produced[0].itemId, quantity: 1 }],
        toolDurabilityDelta: 0,
        stationRevision: 1,
        elapsedGameSeconds: 0,
        events: [],
      }),
    },
    actorId: 'ada',
    onFact: (fact) => facts.push(fact),
    factContext: makeFactContext(clock),
  });
  t.after(() => stubCooking.dispose());
  const missingReceipt = stubCooking.cookByRecipe(HOT_RECIPE_ID, {
    forcedD20: 14,
    disableMasteryProc: true,
    autoConsume: true,
  });
  assert.equal(missingReceipt.ok, false);
  assert.equal(missingReceipt.reason, 'missing_instance_receipt');
  assert.equal(stubCooking.cookedDishes.length, 0);
  assert.equal(facts.length, 0);

  // Legacy ProductionService receipt (no instanceId) and legacy CookingSystemV10 dish load cleanly.
  const legacyInv = new InventoryService({ defaultMaxSlots: 8 });
  legacyInv.ensureActor('ada', [{ id: HOT_DISH_ITEM_ID, quantity: 2 }]);
  const legacyProd = new ProductionService({ inventoryService: legacyInv });
  legacyProd.restore({
    schemaVersion: 1,
    contractVersion: 1,
    sessionId: 'legacy_sess',
    stations: [{ stationId: 'old_hearth', domain: 'cooking', revision: 3 }],
    receipts: [
      {
        commandId: 'legacy_cmd_1',
        result: {
          ok: true,
          stationId: 'old_hearth',
          recipeId: null,
          consumed: [],
          produced: [{ itemId: HOT_DISH_ITEM_ID, quantity: 1 }],
          toolDurabilityDelta: 0,
          stationRevision: 3,
          elapsedGameSeconds: 0,
          events: [],
        },
      },
    ],
  });
  const legacyProdReplay = legacyProd.commit({
    commandId: 'legacy_cmd_1',
    actorId: 'ada',
    stationId: 'old_hearth',
    produced: [{ itemId: HOT_DISH_ITEM_ID, quantity: 1 }],
  });
  assert.equal(legacyProdReplay.ok, true);
  assert.equal(legacyProdReplay.idempotentReplay, true);
  assert.deepEqual(legacyProdReplay.produced, [{ itemId: HOT_DISH_ITEM_ID, quantity: 1 }]);
  const legacyProdConflict = legacyProd.commit({
    commandId: 'legacy_cmd_1',
    actorId: 'ada',
    stationId: 'old_hearth',
    produced: [{ itemId: HOT_DISH_ITEM_ID, quantity: 1, instanceId: 'inst_forged_1' }],
  });
  assert.equal(legacyProdConflict.ok, false);
  assert.match(legacyProdConflict.reason, /^command_conflict/);

  const legacyFacts = [];
  const legacyCooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: legacyInv,
    productionService: legacyProd,
    actorId: 'ada',
    onFact: (fact) => legacyFacts.push(fact),
    factContext: makeFactContext(clock),
  });
  legacyCooking.deserialize({
    version: 14,
    cookedDishes: [
      {
        uid: 'legacy_dish_1',
        recipeId: HOT_RECIPE_ID,
        itemId: HOT_DISH_ITEM_ID,
        name: HOT_RECIPE.name,
        displayName: HOT_RECIPE.name,
        category: HOT_RECIPE.category,
        buffEffects: { tempHp: 8 },
        durationBattles: 4,
      },
    ],
    dishSeq: 2,
  });
  t.after(() => {
    legacyCooking.dispose();
    legacyProd.dispose();
    legacyInv.dispose();
  });
  assert.equal(legacyCooking.cookedDishes[0].instanceId, undefined);
  assert.equal(legacyCooking.cookedDishes[0].thermalStatus, undefined);
  const ateLegacy = legacyCooking.consumeMeal('legacy_dish_1', {
    actorId: 'ada',
    commandId: 'cmd_eat_legacy',
  });
  assert.equal(ateLegacy.ok, true);
  assert.equal(ateLegacy.receipt, undefined);
  assert.equal(legacyFacts.length, 0);
  assert.deepEqual(legacyInv.getInventory('ada'), [{ id: HOT_DISH_ITEM_ID, quantity: 1 }]);

  // Direct InventoryService mode (without ProductionService) also passes and retrieves instanceId from receipt.
  const directInv = new InventoryService({ defaultMaxSlots: 8 });
  stockRecipeIngredients(directInv, 'ada', HOT_RECIPE, 1);
  const directCooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: directInv,
    actorId: 'ada',
  });
  t.after(() => {
    directCooking.dispose();
    directInv.dispose();
  });
  const directId = createInstanceId({ deterministicSeed: 'wp19e_direct_inv' });
  const directRes = directCooking.cookByRecipe(HOT_RECIPE_ID, {
    instanceId: directId,
    forcedD20: 14,
    disableMasteryProc: true,
  });
  assert.equal(directRes.ok, true, directRes.reason);
  assert.equal(directRes.dish.instanceId, directId);
  assert.equal(directRes.receipt.produced[0].instanceId, directId);
  assert.ok(directInv.getEntryByInstanceId('ada', directId));
});

test('ordinary stackable recipes stay stackable without instanceId, while TransactionCoordinator preserves explicit instanceId', (t) => {
  const clock = new WorldClock({ totalGameSeconds: 80 });
  const inv = new InventoryService({ defaultMaxSlots: 8 });
  const ledger = new EconomyLedger();
  const prod = new ProductionService({ inventoryService: inv });
  const coord = new TransactionCoordinator({
    economyLedger: ledger,
    inventoryService: inv,
    productionService: prod,
  });
  const cooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: inv,
    productionService: prod,
    actorId: 'ada',
  });
  t.after(() => {
    cooking.dispose();
    coord.dispose();
    prod.dispose();
    ledger.dispose();
    inv.dispose();
    clock.dispose();
  });

  // Non-thermal recipe stacks into 1 slot when no explicit instanceId is supplied.
  stockRecipeIngredients(inv, 'ada', CAKE_RECIPE, 3);
  const cake1 = cooking.cookByRecipe(STACKABLE_CAKE_ID, { forcedD20: 12, disableMasteryProc: true });
  const cake2 = cooking.cookByRecipe(STACKABLE_CAKE_ID, { forcedD20: 12, disableMasteryProc: true });
  assert.equal(cake1.ok, true, cake1.reason);
  assert.equal(cake2.ok, true, cake2.reason);
  assert.equal(cake1.dish.thermalStatus, null);
  assert.equal(cake1.dish.instanceId, undefined);
  assert.equal(cake2.dish.instanceId, undefined);
  assert.deepEqual(
    inv.getInventory('ada').filter((s) => s.id === CAKE_DISH_ITEM_ID),
    [{ id: CAKE_DISH_ITEM_ID, quantity: 2 }]
  );

  // Explicit instanceId on a non-thermal recipe keeps it isolated from the plain stack.
  const specialCakeId = createInstanceId({ deterministicSeed: 'wp19e_special_cake' });
  const cake3 = cooking.cookByRecipe(STACKABLE_CAKE_ID, {
    instanceId: specialCakeId,
    forcedD20: 12,
    disableMasteryProc: true,
  });
  assert.equal(cake3.ok, true, cake3.reason);
  assert.equal(cake3.dish.instanceId, specialCakeId);
  assert.equal(inv.getInventory('ada').filter((s) => s.id === CAKE_DISH_ITEM_ID).length, 2);

  // Ordinary stackable ProductionService recipe keeps exact shape without instanceId or metadata.
  inv.addItems('ada', [{ itemId: 'iron_ore', quantity: 4 }]);
  prod.registerStation('forge', { domain: 'metallurgy' });
  prod.registerRecipe('smelt_ingot', {
    domain: 'metallurgy',
    inputs: [{ itemId: 'iron_ore', quantity: 2 }],
    outputs: [{ itemId: 'iron_ingot', quantity: 1, quality: 'fine' }],
  });
  const smelt1 = prod.commit({
    commandId: 'cmd_smelt_1',
    actorId: 'ada',
    stationId: 'forge',
    recipeId: 'smelt_ingot',
    quantity: 2,
  });
  assert.equal(smelt1.ok, true, smelt1.reason);
  assert.deepEqual(smelt1.produced, [{ itemId: 'iron_ingot', quantity: 2, quality: 'fine' }]);
  assert.equal(Object.prototype.hasOwnProperty.call(smelt1.produced[0], 'instanceId'), false);
  assert.deepEqual(inv.getInventory('ada').find((s) => s.id === 'iron_ingot'), {
    id: 'iron_ingot',
    quantity: 2,
    metadata: { quality: 'fine' },
  });

  // TransactionCoordinator economy.produce handler passes instanceId through into result.data and event payload.
  const handlers = new Map();
  coord.registerWithCommandBus({
    registerHandler(type, fn) {
      handlers.set(type, fn);
      return () => handlers.delete(type);
    },
  });
  const produceHandler = handlers.get(ECONOMY_COMMAND_TYPES.PRODUCE);
  assert.equal(typeof produceHandler, 'function');
  const busInstId = createInstanceId({ deterministicSeed: 'wp19e_bus_plate' });
  const busRes = produceHandler({
    commandId: 'cmd_bus_prod_1',
    actorId: 'ada',
    sessionId: 'sess_1',
    payload: {
      stationId: 'forge',
      consumed: [],
      produced: [{ itemId: 'tea_cup', quantity: 1, instanceId: busInstId }],
    },
  });
  assert.equal(busRes.ok, true, busRes.message);
  assert.deepEqual(busRes.data.produced, [{ itemId: 'tea_cup', quantity: 1, instanceId: busInstId }]);
  assert.equal(busRes.events[0].payload.produced[0].instanceId, busInstId);
  assert.ok(inv.getEntryByInstanceId('ada', busInstId));
});

test('uninstanced legacy dish consumption never deducts an instanced hot dish in either slot order or when instanced-only', (t) => {
  const makeLegacyDishRecord = (uid) => ({
    uid,
    recipeId: HOT_RECIPE_ID,
    itemId: HOT_DISH_ITEM_ID,
    name: HOT_RECIPE.name,
    displayName: HOT_RECIPE.name,
    category: HOT_RECIPE.category,
    buffEffects: { tempHp: 8 },
    durationBattles: 4,
  });

  for (const order of ['instanced_first', 'legacy_first']) {
    const clock = new WorldClock({ totalGameSeconds: 300 });
    const inv = new InventoryService({ defaultMaxSlots: 8 });
    const facts = [];
    const hotId = createInstanceId({ deterministicSeed: `wp19e2_hot_${order}` });
    const instSlot = { id: HOT_DISH_ITEM_ID, quantity: 1, instanceId: hotId };
    const legacySlot = { id: HOT_DISH_ITEM_ID, quantity: 2 };
    inv.ensureActor('ada', order === 'instanced_first' ? [instSlot, legacySlot] : [legacySlot, instSlot]);

    assert.equal(inv.getItemCount('ada', HOT_DISH_ITEM_ID), 3);
    assert.equal(inv.getItemCount('ada', { itemId: HOT_DISH_ITEM_ID, uninstancedOnly: true }), 2);
    assert.equal(inv.hasItem('ada', { itemId: HOT_DISH_ITEM_ID, uninstancedOnly: true }, 2), true);
    assert.equal(inv.hasItem('ada', { itemId: HOT_DISH_ITEM_ID, uninstancedOnly: true }, 3), false);
    assert.equal(inv.getItemCount('ada', { itemId: HOT_DISH_ITEM_ID, instanceId: hotId, uninstancedOnly: true }), 0);
    assert.equal(inv.getItemCount('ada', { itemId: HOT_DISH_ITEM_ID, uninstancedOnly: 'yes' }), 0);

    const revBeforeInvalid = inv.getRevision();
    const badCombo = inv.removeItems('ada', [
      { itemId: HOT_DISH_ITEM_ID, instanceId: hotId, quantity: 1, uninstancedOnly: true },
    ]);
    assert.equal(badCombo.ok, false);
    assert.equal(badCombo.code, INVENTORY_ERROR_CODES.INVALID_ITEM);
    const badType = inv.removeItems('ada', [
      { itemId: HOT_DISH_ITEM_ID, quantity: 1, uninstancedOnly: 'yes' },
    ]);
    assert.equal(badType.ok, false);
    assert.equal(badType.code, INVENTORY_ERROR_CODES.INVALID_ITEM);
    const tooManyUninstanced = inv.removeItems('ada', [
      { itemId: HOT_DISH_ITEM_ID, quantity: 3, uninstancedOnly: true },
    ]);
    assert.equal(tooManyUninstanced.ok, false);
    assert.equal(tooManyUninstanced.code, INVENTORY_ERROR_CODES.INSUFFICIENT_ITEMS);
    assert.equal(inv.getRevision(), revBeforeInvalid);

    const cooking = new CookingSystemV10({
      worldClock: clock,
      inventoryService: inv,
      actorId: 'ada',
      onFact: (fact) => facts.push(fact),
      factContext: makeFactContext(clock),
    });
    cooking.deserialize({
      version: 14,
      cookedDishes: [
        {
          uid: hotId,
          instanceId: hotId,
          recipeId: HOT_RECIPE_ID,
          itemId: HOT_DISH_ITEM_ID,
          thermalStatus: { kind: 'warm', startedAtGameSec: 300 },
          name: HOT_RECIPE.name,
          displayName: HOT_RECIPE.name,
          category: HOT_RECIPE.category,
          buffEffects: { tempHp: 8 },
          durationBattles: 4,
        },
        makeLegacyDishRecord('legacy_dish_1'),
      ],
      dishSeq: 3,
    });
    t.after(() => {
      cooking.dispose();
      inv.dispose();
      clock.dispose();
    });

    // Consuming the uninstanced legacy dish deducts only the legacy stack and keeps the instanced hot dish intact.
    const ateLegacy = cooking.consumeMeal('legacy_dish_1', {
      actorId: 'ada',
      commandId: `cmd_eat_legacy_${order}`,
    });
    assert.equal(ateLegacy.ok, true, ateLegacy.reason);
    assert.equal(ateLegacy.receipt, undefined);
    assert.equal(facts.length, 0);
    assert.deepEqual(inv.getEntryByInstanceId('ada', hotId), instSlot);
    assert.equal(inv.getItemCount('ada', { itemId: HOT_DISH_ITEM_ID, uninstancedOnly: true }), 1);
    assert.equal(cooking.cookedDishes.length, 1);
    assert.equal(cooking.cookedDishes[0].instanceId, hotId);

    // Exhaust the final uninstanced legacy unit, leaving only the instanced hot dish.
    const remLastLegacy = inv.removeItems('ada', [{ itemId: HOT_DISH_ITEM_ID, quantity: 1, uninstancedOnly: true }]);
    assert.equal(remLastLegacy.ok, true, remLastLegacy.reason);
    assert.deepEqual(inv.getInventory('ada'), [instSlot]);

    // Add an uninstanced pouch entry and confirm both commanded and uncommanded consumeMeal reject without eating hotId or splicing.
    cooking.cookedDishes.push(makeLegacyDishRecord('legacy_dish_stale'));
    const revBeforeReject = inv.getRevision();
    const buffRefBeforeReject = cooking.activeMealBuff;
    const buffBeforeReject = roundTrip(cooking.activeMealBuff);

    const rejectWithCmd = cooking.consumeMeal('legacy_dish_stale', {
      actorId: 'ada',
      commandId: `cmd_eat_stale_${order}`,
    });
    assert.equal(rejectWithCmd.ok, false);
    assert.equal(rejectWithCmd.reason, 'dish_not_found');

    const rejectNoCmd = cooking.consumeMeal('legacy_dish_stale', { actorId: 'ada' });
    assert.equal(rejectNoCmd.ok, false);
    assert.equal(rejectNoCmd.reason, 'dish_not_found');

    assert.equal(inv.getRevision(), revBeforeReject);
    assert.deepEqual(inv.getInventory('ada'), [instSlot]);
    assert.equal(cooking.cookedDishes.some((d) => d.uid === 'legacy_dish_stale'), true);
    assert.equal(cooking.activeMealBuff, buffRefBeforeReject);
    assert.deepEqual(roundTrip(cooking.activeMealBuff), buffBeforeReject);
    assert.equal(facts.length, 0);

    // The preserved instanced hot dish can still be consumed directly by instanceId and emits its thermal fact.
    const ateHot = cooking.consumeMeal(hotId, {
      actorId: 'ada',
      commandId: `cmd_eat_hot_${order}`,
    });
    assert.equal(ateHot.ok, true, ateHot.reason);
    assert.equal(ateHot.receipt.dishUid, hotId);
    assert.equal(inv.getEntryByInstanceId('ada', hotId), null);
    assert.equal(facts.length, 1);
    assert.equal(facts[0].payload.dishUid, hotId);
    assert.equal(facts[0].payload.temperature, 'warm');

    // With an empty inventory and bound InventoryService, an uninstanced pouch dish is rejected without splicing.
    const rejectEmpty = cooking.consumeMeal('legacy_dish_stale');
    assert.equal(rejectEmpty.ok, false);
    assert.equal(rejectEmpty.reason, 'dish_not_found');
    assert.equal(cooking.cookedDishes.some((d) => d.uid === 'legacy_dish_stale'), true);
  }

  // Recipe-string shortcut (empty pouch, no commandId) with only an instanced hot dish rejects instead of deducting it.
  const clock = new WorldClock({ totalGameSeconds: 400 });
  const inv = new InventoryService({ defaultMaxSlots: 4 });
  const hotOnlyId = createInstanceId({ deterministicSeed: 'wp19e2_hot_only_shortcut' });
  const hotOnlySlot = { id: HOT_DISH_ITEM_ID, quantity: 1, instanceId: hotOnlyId };
  inv.ensureActor('ada', [hotOnlySlot]);
  const cooking = new CookingSystemV10({ worldClock: clock, inventoryService: inv, actorId: 'ada' });
  t.after(() => {
    cooking.dispose();
    inv.dispose();
    clock.dispose();
  });
  const revBefore = inv.getRevision();
  const shortcutReject = cooking.consumeMeal(HOT_RECIPE_ID);
  assert.equal(shortcutReject.ok, false);
  assert.equal(shortcutReject.reason, 'dish_not_found');
  assert.equal(inv.getRevision(), revBefore);
  assert.deepEqual(inv.getInventory('ada'), [hotOnlySlot]);
  assert.equal(cooking.activeMealBuff, null);

  // When a legacy stack is added behind the instanced dish, the recipe-string shortcut consumes only the legacy stack.
  assert.equal(inv.addItems('ada', [{ itemId: HOT_DISH_ITEM_ID, quantity: 1 }]).ok, true);
  const shortcutOk = cooking.consumeMeal(HOT_RECIPE_ID);
  assert.equal(shortcutOk.ok, true, shortcutOk.reason);
  assert.equal(shortcutOk.receipt, undefined);
  assert.deepEqual(inv.getInventory('ada'), [hotOnlySlot]);
});

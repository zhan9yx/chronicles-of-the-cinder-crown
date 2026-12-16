import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { readFrame, subject, subjectKey } from '../src/domain/world/WorldContext.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { createAmbientTemperature } from '../src/world/AmbientTemperature.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { ProductionService } from '../src/domain/economy/ProductionService.js';
import {
  activeMealTemperature,
  foodThermalEffects,
  mealThermalProfile,
  mealTravelEffect,
  projectMealTemperature,
  sampleMealTemperature,
  startMealTemperature,
} from '../src/domain/dining/ThermalStatus.js';
import {
  consumptionEdits,
  mealEffects,
  mealRows,
  servingFact,
} from '../src/domain/dining/MealEffects.js';
import { commitServing, recordServing } from '../src/domain/dining/ServingTransfer.js';
import { createThermalPreview, createThermalVisual } from '../src/core/asset_runtime/ThermalVisual.js';
import { DiningSessionCoordinator } from '../src/extensions/life/DiningSessionCoordinator.js';
import {
  CULINARY_RECIPES,
  CookingSystemV10,
  FishingAndCookingManager,
} from '../src/systems/FishingAndCookingSystem.js';
import { TabletopDiningPlatingDirector3D } from '../src/systems/TablewareAndDiningPlating3D.js';
import { evaluateUnitV10CombatModifiers } from '../src/rules/CombatMathAndAffixLootV10.js';

const WORLD_ID = 'world_turn18_meals_001';
const SPICY_RECIPE = 'recipe_29_cinder_spicy_boar_skewers';
const TROUT_RECIPE = 'recipe_01_pan_seared_trout_lemongrass';
const PARFAIT_RECIPE = 'dm_recipe_22_ice_golem_shaved_ice_beetle_honey_parfait';
const JELLY_RECIPE = 'dm_recipe_07_chilled_slime_jelly_honey_nectar';
const HOT_ASSET = 'c2_dish_ironplate_spicy_salamander_loin';
const COLD_ASSET = 'c2_dish_goblet_chilled_slime_berry_parfait';

const roundTrip = (value) => JSON.parse(JSON.stringify(value));

function makeFrame(clock, { worldId = WORLD_ID, authority = 'host', tick = 1, simMs = 100 } = {}) {
  const frame = readFrame({
    worldId,
    authority,
    clock: clock.asReadonly(),
    tick,
    simMs,
  });
  assert.notEqual(frame.ok, false, frame.reason);
  return frame;
}

function makeFactContext(clock, { worldId = WORLD_ID, authority = 'host' } = {}) {
  return (receipt, { status }) => {
    const frame = makeFrame(clock, { worldId, authority });
    const food = subject({ worldId, kind: 'item', id: receipt.dishUid, tags: ['food'], values: {} });
    const actor = subject({ worldId, kind: 'actor', id: receipt.actorId, tags: [], values: {} });
    return { frame, food, actor, actorId: receipt.actorId, status };
  };
}

function cookWithIngredients(cooking, inventory, actorId, recipeId, extraContext = {}) {
  const recipe = CULINARY_RECIPES.find((r) => r.id === recipeId);
  assert.ok(recipe, `missing recipe ${recipeId}`);
  cooking.unlockedRecipes.add(recipeId);
  if (inventory) {
    if (!inventory.hasActor(actorId)) inventory.ensureActor(actorId, []);
    for (const ingId of recipe.ingredients) {
      const add = inventory.addItems(actorId, [{ itemId: ingId, quantity: 1 }]);
      assert.ok(add.ok, add.reason);
    }
  } else {
    for (const ingId of recipe.ingredients) {
      cooking.addIngredient(ingId, 1);
    }
  }
  const res = cooking.cookByRecipe(recipeId, { forcedD20: 14, disableMasteryProc: true, ...extraContext });
  assert.ok(res.ok, res.reason || res.code);
  return res.dish;
}

function makeDishMesh(size = 0.24) {
  const root = new Group();
  const geo = new BoxGeometry(size, size * 0.5, size);
  const mat = new MeshBasicMaterial();
  const mesh = new Mesh(geo, mat);
  root.add(mesh);
  return { root, geo, mat, mesh };
}

test('mealEffects compiles with StatusEffects, keeps profile constants and never overlaps V10 combat stats', () => {
  assert.ok(Object.isFrozen(mealEffects));
  assert.deepEqual(
    mealEffects.map((d) => d.id),
    ['food.warm', 'food.chilled', 'actor.warmth', 'actor.heat_relief']
  );
  assert.equal(foodThermalEffects.length, 2);

  const statuses = compileStatuses(mealEffects);
  assert.deepEqual(statuses.validate([]), []);

  const warmthDef = mealEffects.find((d) => d.id === 'actor.warmth');
  assert.deepEqual(warmthDef, {
    id: 'actor.warmth',
    targets: ['actor'],
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: [{ field: 'coldExposure', op: 'mul', value: 0.5 }],
    tags: ['warmth'],
  });
  const reliefDef = mealEffects.find((d) => d.id === 'actor.heat_relief');
  assert.deepEqual(reliefDef, {
    id: 'actor.heat_relief',
    targets: ['actor'],
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: [{ field: 'heatExposure', op: 'mul', value: 0.5 }],
    tags: ['heat_relief'],
  });

  const legacyFields = new Set(Object.keys(evaluateUnitV10CombatModifiers({ activeMealBuff: { attackBonus: 1 } }).meal));
  legacyFields.add('tempHp');
  legacyFields.add('coldDamageReductionPct');
  for (const def of mealEffects) {
    assert.ok(Object.isFrozen(def));
    for (const mod of def.modifiers) {
      assert.equal(legacyFields.has(mod.field), false, `overlapping field ${mod.field}`);
    }
  }

  assert.deepEqual(mealThermalProfile({ id: HOT_ASSET }), {
    kind: 'warm',
    durationSec: 1200,
    thresholdC: 26,
    effect: 'steam',
  });
  assert.deepEqual(mealThermalProfile({ id: COLD_ASSET }), {
    kind: 'chilled',
    durationSec: 900,
    thresholdC: 18,
    effect: 'mist',
  });

  const warmAtZero = startMealTemperature({ id: HOT_ASSET }, -0);
  assert.ok(Object.is(warmAtZero.startedAtGameSec, 0));
  assert.equal(activeMealTemperature(warmAtZero, 1199), warmAtZero);
  assert.equal(activeMealTemperature(warmAtZero, 1200), null);
  assert.equal(activeMealTemperature(null, 50), null);
  assert.equal(activeMealTemperature(undefined, 50), null);
  assert.equal(activeMealTemperature({ kind: 'warm', startedAtGameSec: 100 }, 99), null);
  assert.equal(activeMealTemperature({ kind: 'boiling', startedAtGameSec: 0 }, 10), null);
  assert.equal(mealTravelEffect(warmAtZero, 10), 'warmth');
  assert.equal(mealTravelEffect(warmAtZero, 1200), null);

  let getterCalled = false;
  const evil = {};
  Object.defineProperty(evil, 'kind', {
    enumerable: true,
    get() {
      getterCalled = true;
      return 'warm';
    },
  });
  Object.defineProperty(evil, 'startedAtGameSec', { enumerable: true, value: 0 });
  assert.equal(activeMealTemperature(evil, 10), null);
  assert.equal(getterCalled, false);
});

test('mealRows and ThermalVisual project expiry and steam/mist through B across weather changes and pause', (t) => {
  const clock = new WorldClock({ totalGameSeconds: 200 });
  const hotMesh = makeDishMesh();
  const coldMesh = makeDishMesh();
  const previewHot = createThermalPreview({ root: hotMesh.root, assetId: HOT_ASSET });
  const previewCold = createThermalPreview({ root: coldMesh.root, assetId: COLD_ASSET });
  t.after(() => {
    previewHot?.dispose();
    previewCold?.dispose();
    hotMesh.geo.dispose();
    hotMesh.mat.dispose();
    coldMesh.geo.dispose();
    coldMesh.mat.dispose();
    clock.dispose();
  });

  const statuses = compileStatuses(mealEffects);
  const hotFood = subject({ worldId: WORLD_ID, kind: 'item', id: 'inst_hot_1', tags: ['food'], values: {} });
  const coldFood = subject({ worldId: WORLD_ID, kind: 'item', id: 'inst_cold_1', tags: ['food'], values: {} });
  const hotStatus = startMealTemperature({ id: HOT_ASSET }, clock.getTotalGameSeconds());
  const coldStatus = startMealTemperature({ id: COLD_ASSET }, clock.getTotalGameSeconds());

  // Cold/legacy dish with no thermal status returns empty rows.
  assert.deepEqual(mealRows(hotFood, null, makeFrame(clock)), []);
  assert.deepEqual(mealRows(hotFood, undefined, makeFrame(clock)), []);
  // Guest frames may still read read-only mealRows projection.
  assert.equal(mealRows(hotFood, hotStatus, makeFrame(clock, { authority: 'guest' })).length, 1);

  const initialRows = mealRows(hotFood, hotStatus, makeFrame(clock));
  assert.equal(initialRows.length, 1);
  assert.deepEqual(initialRows[0], {
    targetKey: hotFood.key,
    effectId: 'food.warm',
    sourceKey: hotFood.key,
    stacks: 1,
    expiresAt: 1400,
  });

  // Pause holds gameSec constant so advancing tick does not expire rows.
  const pause = clock.acquirePause('modal', 'bag');
  clock.tick(3600);
  assert.equal(clock.getTotalGameSeconds(), 200);
  const pausedFrame = makeFrame(clock, { simMs: 500000 });
  assert.equal(pausedFrame.paused, true);
  assert.equal(mealRows(hotFood, hotStatus, pausedFrame).length, 1);
  pause.release();

  // Sample real outdoor rain vs near hearth vs hot day (ambientC already includes heatC).
  const outdoorRain = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.45,
    hour: 18,
    weather: 'rain',
    shelter: 0,
    wind: { x: 4, z: 0 },
  });
  const hearth = [{ key: subjectKey({ worldId: WORLD_ID, kind: 'port', id: 'hearth_1' }), position: { x: 0.2, y: 0, z: 0 }, radiusM: 4, deltaC: 16 }];
  const forge = [{ key: subjectKey({ worldId: WORLD_ID, kind: 'port', id: 'forge_1' }), position: { x: 0.2, y: 0, z: 0 }, radiusM: 4, deltaC: 28 }];
  const nearFire = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.45,
    hour: 18,
    weather: 'rain',
    shelter: 1,
    wind: { x: 4, z: 0 },
    heatSources: hearth,
  });
  const nearForge = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.45,
    hour: 18,
    weather: 'rain',
    shelter: 1,
    wind: { x: 4, z: 0 },
    heatSources: forge,
  });
  const hotDay = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.9,
    hour: 14,
    weather: 'clear',
    shelter: 0,
  });
  assert.ok(outdoorRain.ambientC < nearFire.ambientC);
  assert.ok(nearFire.ambientC < 26);
  assert.ok(nearForge.ambientC >= 26);

  const projHot = statuses.query(hotFood, initialRows, makeFrame(clock));
  const steamOut = previewHot.sample({ elapsedSec: 1, ambientC: outdoorRain.ambientC, projection: projHot });
  const steamFire = previewHot.sample({ elapsedSec: 1, ambientC: nearFire.ambientC, projection: projHot });
  const steamForge = previewHot.sample({ elapsedSec: 1, ambientC: nearForge.ambientC, projection: projHot });
  const steamBack = previewHot.sample({ elapsedSec: 1, ambientC: outdoorRain.ambientC, projection: projHot });
  assert.equal(steamOut.effect, 'steam');
  assert.equal(steamFire.effect, 'steam');
  assert.ok(steamFire.intensity > 0 && steamFire.intensity < steamOut.intensity);
  assert.equal(steamForge.effect, null);
  assert.equal(steamBack.effect, 'steam');
  assert.equal(steamBack.intensity, steamOut.intensity);

  const projCold = statuses.query(coldFood, mealRows(coldFood, coldStatus, makeFrame(clock)), makeFrame(clock));
  const mistHot = previewCold.sample({ elapsedSec: 1, ambientC: hotDay.ambientC, projection: projCold });
  assert.equal(mistHot.effect, 'mist');
  assert.ok(mistHot.intensity > 0);
  const mistCold = previewCold.sample({ elapsedSec: 1, ambientC: outdoorRain.ambientC, projection: projCold });
  assert.equal(mistCold.effect, null);

  // Weather never extends expiry; at 1100s chilled expires (200+900), at 1400s warm expires (200+1200).
  clock.advanceBy(900, 'exploration');
  assert.deepEqual(mealRows(coldFood, coldStatus, makeFrame(clock)), []);
  assert.equal(mealRows(hotFood, hotStatus, makeFrame(clock)).length, 1);

  clock.advanceBy(299, 'exploration');
  assert.equal(sampleMealTemperature(hotStatus, clock.getTotalGameSeconds(), outdoorRain.ambientC).remainingSec, 1);
  clock.advanceBy(1, 'exploration');
  assert.deepEqual(mealRows(hotFood, hotStatus, makeFrame(clock)), []);
  assert.deepEqual(sampleMealTemperature(hotStatus, clock.getTotalGameSeconds(), outdoorRain.ambientC), {
    kind: null,
    remainingSec: 0,
    effect: null,
    intensity: 0,
  });
  const expiredProj = statuses.query(hotFood, initialRows, makeFrame(clock));
  assert.equal(projectMealTemperature(expiredProj, outdoorRain.ambientC).effect, null);
  assert.equal(previewHot.sample({ elapsedSec: 1200, ambientC: outdoorRain.ambientC, projection: expiredProj }).effect, null);

  // Null-safe update on createThermalVisual for cold dishes with no data.
  const rawVisual = createThermalVisual({ root: hotMesh.root, kind: 'warm' });
  t.after(() => rawVisual?.dispose());
  rawVisual.update(null, 0);
  assert.equal(rawVisual.node.visible, false);

  // Rejections on mealRows.
  const actorSub = subject({ worldId: WORLD_ID, kind: 'actor', id: 'ada', tags: [], values: {} });
  assert.equal(mealRows(actorSub, hotStatus, makeFrame(clock)).reason, 'invalid_target_kind');
  assert.equal(mealRows(hotFood, hotStatus, makeFrame(clock, { worldId: 'world_other_999' })).reason, 'cross_world_identity');
  assert.equal(mealRows(hotFood, { kind: 'hot', startedAtGameSec: 0 }, makeFrame(clock)).reason, 'invalid_status');
  assert.equal(mealRows(hotFood, { kind: 'warm', startedAtGameSec: -1 }, makeFrame(clock)).reason, 'invalid_status');
  assert.equal(mealRows(hotFood, { kind: 'warm', startedAtGameSec: 0, extra: 1 }, makeFrame(clock)).reason, 'invalid_status');
  assert.equal(mealRows(hotFood, hotStatus, { gameSec: -5 }).reason, 'invalid_frame');
  // Future-dated thermal status is not yet active (no phantom duration).
  assert.deepEqual(mealRows(hotFood, { kind: 'warm', startedAtGameSec: 9999 }, makeFrame(clock)), []);
});

test('reference exemplar: spicy hot dish and cold dessert move, legacy save, expire, single eater warmth and replay failure', (t) => {
  let weather = 'blizzard';
  const clock = new WorldClock({ totalGameSeconds: 100 });
  const inventory = new InventoryService({ defaultMaxSlots: 16 });
  inventory.ensureActor('ada', []);
  inventory.ensureActor('bob', []);

  const statuses = compileStatuses(mealEffects);
  let effectRows = [];
  const emittedFacts = [];
  const onFact = (fact) => {
    emittedFacts.push(fact);
    const edits = consumptionEdits(fact);
    assert.ok(Array.isArray(edits), edits.reason);
    const reduced = statuses.reduce(effectRows, edits, makeFrame(clock));
    assert.equal(reduced.ok, true, reduced.reason);
    effectRows = reduced.rows;
  };
  const factContext = makeFactContext(clock);

  const cooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: inventory,
    actorId: 'ada',
    onFact,
    factContext,
  });
  const ambientCAt = createAmbientTemperature({
    weather: () => weather,
    hourOfDay: () => makeFrame(clock).hour,
  });
  const tablePos = { x: 2, y: 0, z: 2 };
  const dining = new DiningSessionCoordinator({
    worldClock: clock,
    cookingSystem: cooking,
    inventoryService: inventory,
    diningAuthority: { ambientCAt, positionOf: () => tablePos, authorize: () => true },
    onFact,
    factContext,
  });
  t.after(() => {
    dining.dispose();
    cooking.dispose();
    inventory.dispose();
    clock.dispose();
  });

  // Cook two spicy hot dishes and one chilled dessert. Each thermal dish gets a unique instanceId.
  const spicy1 = cookWithIngredients(cooking, inventory, 'ada', SPICY_RECIPE);
  const spicy2 = cookWithIngredients(cooking, inventory, 'ada', SPICY_RECIPE);
  const parfait = cookWithIngredients(cooking, inventory, 'ada', PARFAIT_RECIPE);
  assert.equal(spicy1.instanceId, spicy1.uid);
  assert.equal(spicy2.instanceId, spicy2.uid);
  assert.notEqual(spicy1.instanceId, spicy2.instanceId);
  assert.equal(parfait.instanceId, parfait.uid);
  assert.ok(inventory.getEntryByInstanceId('ada', spicy1.instanceId));
  assert.ok(inventory.getEntryByInstanceId('ada', spicy2.instanceId));
  assert.equal(inventory.getInventory('ada').filter((s) => s.id === spicy1.itemId).length, 2);
  assert.equal(spicy1.thermalStatus.kind, 'warm');
  assert.equal(parfait.thermalStatus.kind, 'chilled');

  // Transfer spicy1 from ada to bob: instanceId and original startedAtGameSec survive with no reheat.
  clock.advanceBy(300, 'exploration');
  const move = inventory.transfer({
    fromActorId: 'ada',
    toActorId: 'bob',
    commandId: 'move_spicy_1',
    items: [{ itemId: spicy1.itemId, instanceId: spicy1.instanceId, quantity: 1 }],
  });
  assert.ok(move.ok, move.reason);
  assert.equal(inventory.getEntryByInstanceId('ada', spicy1.instanceId), null);
  assert.ok(inventory.getEntryByInstanceId('bob', spicy1.instanceId));
  assert.equal(spicy1.thermalStatus.startedAtGameSec, 100);

  // ada can no longer eat or serve spicy1 after transferring it (and must not steal spicy2).
  assert.equal(cooking.consumeMeal(spicy1.uid, { actorId: 'ada', commandId: 'ada_steal' }).reason, 'dish_not_found');
  assert.equal(emittedFacts.length, 0);
  assert.ok(inventory.getEntryByInstanceId('ada', spicy2.instanceId));

  dining.registerDiningTableWithSeats({ tableId: 'hearth', position: tablePos, seatCount: 2 });
  assert.ok(dining.seatDiner({ actorId: 'ada', tableId: 'hearth', seatIndex: 0 }).ok);
  assert.ok(dining.seatDiner({ actorId: 'bob', tableId: 'hearth', seatIndex: 1 }).ok);
  assert.equal(
    dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'hearth', dishUid: spicy1.uid }).code,
    'MISSING_DISH_IN_INVENTORY'
  );
  assert.equal(cooking.cookedDishes.some((d) => d.uid === spicy1.uid), true);

  // bob serves spicy1 onto the table, sees steam in blizzard, none in clear heat, steam again in blizzard.
  const servedHot = dining.serveCookedDishFromInventory({
    actorId: 'bob',
    tableId: 'hearth',
    dishUid: spicy1.uid,
    commandId: 'serve_hot_1',
  });
  assert.ok(servedHot.ok, servedHot.reason);
  assert.equal(servedHot.platedOrder.dishThermalStatus.startedAtGameSec, 100);
  assert.equal(servedHot.platedOrder.dishMesh.userData.thermalEffect, 'steam');
  weather = 'clear';
  dining.platingDirector.ambientCAt = () => 31;
  dining.platingDirector.update(0, { autoAdvanceConsumption: false });
  assert.equal(servedHot.platedOrder.dishMesh.userData.thermalEffect, null);
  weather = 'blizzard';
  dining.platingDirector.ambientCAt = ambientCAt;
  dining.platingDirector.update(0, { autoAdvanceConsumption: false });
  assert.equal(servedHot.platedOrder.dishMesh.userData.thermalEffect, 'steam');

  // Snapshot before bob eats to test cold legacy restore (no thermalStatus, no reheat, no phantom fact).
  const legacyCookingSnap = roundTrip(cooking.serialize());
  const legacyDiningSnap = roundTrip(dining.serialize());
  const legacyInvSnap = roundTrip(inventory.serialize());
  delete legacyCookingSnap.cookedDishes.find((d) => d.uid === spicy2.uid).thermalStatus;
  delete legacyDiningSnap.plating.orders[0].dishThermalStatus;

  const legacyFacts = [];
  const legacyInv = new InventoryService({ defaultMaxSlots: 16 });
  legacyInv.restore(legacyInvSnap);
  const legacyCooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: legacyInv,
    actorId: 'ada',
    onFact: (f) => legacyFacts.push(f),
    factContext,
  });
  legacyCooking.deserialize(legacyCookingSnap);
  const legacyDining = new DiningSessionCoordinator({
    worldClock: clock,
    cookingSystem: legacyCooking,
    inventoryService: legacyInv,
    onFact: (f) => legacyFacts.push(f),
    factContext,
  });
  legacyDining.restore(legacyDiningSnap);
  t.after(() => {
    legacyDining.dispose();
    legacyCooking.dispose();
    legacyInv.dispose();
  });
  assert.equal(legacyFacts.length, 0);
  assert.equal(legacyDining.platingDirector.getOrderByServingId(servedHot.servingId).dishThermalStatus, null);
  const ateLegacy = legacyDining.consumeServedMeal({ actorId: 'bob', commandId: 'legacy_eat' });
  assert.ok(ateLegacy.ok);
  assert.equal(legacyFacts.length, 1);
  assert.equal(legacyFacts[0].payload.temperature, null);
  assert.deepEqual(consumptionEdits(legacyFacts[0]), []);

  // bob eats spicy1 successfully: only bob gains actor.warmth; ada and spicy2 remain untouched.
  const bobAte = dining.consumeServedMeal({ actorId: 'bob', commandId: 'bob_eat_1' });
  assert.ok(bobAte.ok, bobAte.reason);
  assert.equal(bobAte.receipt.actorId, 'bob');
  assert.equal(bobAte.receipt.dishUid, spicy1.instanceId);
  assert.equal(bobAte.receipt.remaining, 0);
  assert.equal(bobAte.receipt.revision, 1);
  assert.equal(bobAte.receipt.tableId, 'hearth');
  assert.equal(emittedFacts.length, 1);
  assert.equal(emittedFacts[0].type, 'meal.consumed');
  assert.equal(emittedFacts[0].payload.temperature, 'warm');

  const adaSub = subject({ worldId: WORLD_ID, kind: 'actor', id: 'ada', values: { coldExposure: 10, heatExposure: 10 } });
  const bobSub = subject({ worldId: WORLD_ID, kind: 'actor', id: 'bob', values: { coldExposure: 10, heatExposure: 10 } });
  const spicy2Sub = subject({ worldId: WORLD_ID, kind: 'item', id: spicy2.instanceId, tags: ['food'], values: {} });
  const nowFrame = makeFrame(clock);
  assert.equal(statuses.query(bobSub, effectRows, nowFrame).values.coldExposure, 5);
  assert.equal(statuses.query(adaSub, effectRows, nowFrame).values.coldExposure, 10);
  assert.deepEqual(statuses.query(adaSub, effectRows, nowFrame).active, []);
  assert.equal(mealRows(spicy2Sub, spicy2.thermalStatus, nowFrame)[0].expiresAt, 1300);

  // Duplicate eat with a new commandId fails; exact replay returns idempotentReplay with no second fact.
  const dupFail = dining.consumeServedMeal({ actorId: 'bob', commandId: 'bob_eat_2' });
  assert.equal(dupFail.ok, false);
  const replay = dining.consumeServedMeal({ actorId: 'bob', commandId: 'bob_eat_1' });
  assert.equal(replay.ok, true);
  assert.equal(replay.idempotentReplay, true);
  assert.deepEqual(replay.receipt, bobAte.receipt);
  assert.equal(emittedFacts.length, 1);
  assert.equal(statuses.query(bobSub, effectRows, nowFrame).values.coldExposure, 5);

  // Conflicting commandId on a different servingId fails without emitting a fact.
  const conflict = dining.consumeServedMeal({ actorId: 'bob', commandId: 'bob_eat_1', servingId: 'other_plate' });
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, 'command_conflict');
  assert.equal(emittedFacts.length, 1);

  // ada eats the chilled parfait directly from pouch -> only ada gains actor.heat_relief.
  const adaAteCold = cooking.consumeMeal(parfait.uid, { actorId: 'ada', commandId: 'ada_cold_1' });
  assert.ok(adaAteCold.ok, adaAteCold.reason);
  assert.equal(adaAteCold.receipt.tableId, null);
  assert.equal(adaAteCold.receipt.dishUid, parfait.instanceId);
  assert.equal(emittedFacts.length, 2);
  assert.equal(emittedFacts[1].payload.temperature, 'chilled');
  assert.equal(statuses.query(adaSub, effectRows, nowFrame).values.heatExposure, 5);
  assert.equal(statuses.query(adaSub, effectRows, nowFrame).values.coldExposure, 10);
  assert.equal(statuses.query(bobSub, effectRows, nowFrame).values.heatExposure, 10);
  // Zero base heatExposure remains zero in cold weather.
  const adaColdWeather = subject({ worldId: WORLD_ID, kind: 'actor', id: 'ada', values: { heatExposure: 0 } });
  assert.equal(statuses.query(adaColdWeather, effectRows, nowFrame).values.heatExposure, 0);

  // Direct pouch replay is idempotent; conflicting commandId fails; new commandId fails.
  const coldReplay = cooking.consumeMeal(parfait.uid, { actorId: 'ada', commandId: 'ada_cold_1' });
  assert.equal(coldReplay.idempotentReplay, true);
  assert.deepEqual(coldReplay.receipt, adaAteCold.receipt);
  assert.equal(cooking.consumeMeal(spicy2.uid, { actorId: 'ada', commandId: 'ada_cold_1' }).reason, 'command_conflict');
  assert.equal(cooking.consumeMeal(parfait.uid, { actorId: 'ada', commandId: 'ada_cold_2' }).reason, 'dish_not_found');
  assert.equal(emittedFacts.length, 2);

  // Natural expiry of spicy2 at t = 1300 (100 + 1200): eating yields temperature null and no warmth,
  // while the original nutrition timer decrements once per WorldClock advance.
  clock.advanceBy(900, 'exploration');
  assert.equal(clock.getTotalGameSeconds(), 1300);
  const ateExpired = cooking.consumeMeal(spicy2.uid, {
    actorId: 'ada',
    commandId: 'ada_exp_1',
    durationGameSeconds: 7200,
  });
  assert.ok(ateExpired.ok);
  assert.equal(emittedFacts.length, 3);
  assert.equal(emittedFacts[2].payload.temperature, null);
  assert.equal(statuses.query(adaSub, effectRows, makeFrame(clock)).values.coldExposure, 10);
  // bob's warmth (started at t=400, expires at t=1600) is independent of spicy1's expiry (t=1300).
  assert.equal(statuses.query(bobSub, effectRows, makeFrame(clock)).values.coldExposure, 5);
  assert.equal(cooking.activeMealBuff.remainingGameSeconds, 7200);
  clock.advanceBy(600, 'exploration');
  assert.equal(cooking.activeMealBuff.remainingGameSeconds, 6600);
  assert.equal(statuses.query(bobSub, effectRows, makeFrame(clock)).active.length, 0);
});

test('shared consumePortion, cancel, replay after restore, subscriber throw, and dispose', (t) => {
  const clock = new WorldClock({ totalGameSeconds: 50 });
  const inventory = new InventoryService({ defaultMaxSlots: 8 });
  const production = new ProductionService({ inventoryService: inventory });
  const facts = [];
  let shouldThrow = false;
  let allowAuth = true;
  let actorPos = { x: 0, y: 0, z: 0 };

  const factContext = makeFactContext(clock);
  const onFact = (fact) => {
    if (shouldThrow) throw new Error('subscriber_down');
    facts.push(fact);
  };

  const cooking = new CookingSystemV10({
    worldClock: clock,
    inventoryService: inventory,
    productionService: production,
    actorId: 'ada',
    onFact,
    factContext,
  });
  const dish = cookWithIngredients(cooking, inventory, 'ada', TROUT_RECIPE);
  const sibling = cookWithIngredients(cooking, inventory, 'ada', TROUT_RECIPE);
  assert.equal(dish.instanceId, dish.uid);
  assert.equal(sibling.instanceId, sibling.uid);
  assert.notEqual(dish.instanceId, sibling.instanceId);
  assert.ok(inventory.getEntryByInstanceId('ada', dish.instanceId));
  assert.ok(inventory.getEntryByInstanceId('ada', sibling.instanceId));

  const source = {
    dishUid: dish.uid,
    tableId: 'shared_oak',
    ownerId: 'ada',
    servingSpec: { recipeId: TROUT_RECIPE, foodItemId: dish.itemId, portions: 2, version: 1 },
  };
  const authority = {
    resolve: (uid) => (uid === dish.uid ? source : null),
    hasRecipe: (id) => id === TROUT_RECIPE,
    hasItem: (id) => id === dish.itemId,
    positionOf: () => actorPos,
    authorize: () => allowAuth,
  };
  const dining = new DiningSessionCoordinator({
    worldClock: clock,
    cookingSystem: cooking,
    inventoryService: inventory,
    diningAuthority: authority,
    onFact,
    factContext,
  });
  t.after(() => {
    dining.dispose();
    cooking.dispose();
    production.dispose();
    inventory.dispose();
    clock.dispose();
  });

  dining.registerDiningTableWithSeats({ tableId: 'shared_oak', position: { x: 0, y: 0, z: 0 }, seatCount: 2 });
  assert.ok(dining.seatDiner({ actorId: 'ada', tableId: 'shared_oak', seatIndex: 0 }).ok);
  assert.ok(dining.seatDiner({ actorId: 'bob', tableId: 'shared_oak', seatIndex: 1 }).ok);

  // Denied authorization & out-of-range cancellation emit zero facts.
  allowAuth = false;
  assert.equal(dining.consumePortion({ actorId: 'ada', commandId: 'p1', dishUid: dish.uid, expectedRevision: 0 }).reason, 'denied');
  allowAuth = true;
  actorPos = { x: 20, y: 0, z: 0 };
  assert.equal(dining.consumePortion({ actorId: 'ada', commandId: 'p1', dishUid: dish.uid, expectedRevision: 0 }).reason, 'denied');
  actorPos = { x: 0, y: 0, z: 0 };
  assert.equal(facts.length, 0);

  // First portion succeeds; same dish eaten twice refreshes actor.warmth (no multiplicative stacking).
  const p1 = dining.consumePortion({ actorId: 'ada', commandId: 'p1', dishUid: dish.uid, expectedRevision: 0 });
  assert.ok(p1.ok, p1.reason);
  assert.equal(facts.length, 1);

  const statuses = compileStatuses(mealEffects);
  let rows = statuses.reduce([], consumptionEdits(facts[0]), makeFrame(clock)).rows;
  assert.equal(rows[0].expiresAt, 1250);

  // Advance 200s and eat second portion as ada (new commandId, same source dish -> refresh, stacks stays 1).
  clock.advanceBy(200, 'exploration');
  const p2 = dining.consumePortion({ actorId: 'ada', commandId: 'p2', dishUid: dish.uid, expectedRevision: 1 });
  assert.ok(p2.ok, p2.reason);
  assert.equal(facts.length, 2);
  rows = statuses.reduce(rows, consumptionEdits(facts[1]), makeFrame(clock)).rows;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].stacks, 1);
  assert.equal(rows[0].expiresAt, 1450);

  const adaSub = subject({ worldId: WORLD_ID, kind: 'actor', id: 'ada', values: { coldExposure: 10 } });
  assert.equal(statuses.query(adaSub, rows, makeFrame(clock)).values.coldExposure, 5);

  // Subscriber throwing on consumeServedMeal does not roll back the committed meal.
  const extraDish = cookWithIngredients(cooking, inventory, 'ada', JELLY_RECIPE);
  const served = dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'shared_oak', dishUid: extraDish.uid });
  assert.ok(served.ok);
  shouldThrow = true;
  const ateWithThrow = dining.consumeServedMeal({ actorId: 'ada', commandId: 'throw_eat' });
  assert.equal(ateWithThrow.ok, true);
  assert.equal(ateWithThrow.projectionFailed, true);
  assert.ok(ateWithThrow.receipt);
  shouldThrow = false;

  // Replay across cold restore for consumeServedMeal and consumeMeal produces zero new facts.
  const directDish = cookWithIngredients(cooking, inventory, 'ada', JELLY_RECIPE);
  assert.ok(cooking.consumeMeal(directDish.uid, { actorId: 'ada', commandId: 'direct_1' }).ok);
  assert.equal(facts.length, 3);

  const diningSnap = roundTrip(dining.serialize());
  const cookingSnap = roundTrip(cooking.serialize());
  const restoredFacts = [];
  const cooking2 = new CookingSystemV10({ worldClock: clock, onFact: (f) => restoredFacts.push(f), factContext });
  cooking2.deserialize(cookingSnap);
  const dining2 = new DiningSessionCoordinator({
    worldClock: clock,
    cookingSystem: cooking2,
    diningAuthority: authority,
    onFact: (f) => restoredFacts.push(f),
    factContext,
  });
  dining2.restore(diningSnap);
  t.after(() => {
    dining2.dispose();
    cooking2.dispose();
  });
  assert.equal(restoredFacts.length, 0);
  assert.equal(dining2.consumeServedMeal({ actorId: 'ada', commandId: 'throw_eat' }).idempotentReplay, true);
  assert.equal(cooking2.consumeMeal(directDish.uid, { actorId: 'ada', commandId: 'direct_1' }).idempotentReplay, true);
  assert.equal(restoredFacts.length, 0);

  // Leaving table before eating cancels serving cleanly with zero facts.
  const cancelDish = cookWithIngredients(cooking, inventory, 'ada', JELLY_RECIPE);
  assert.ok(dining.serveCookedDishFromInventory({ actorId: 'ada', tableId: 'shared_oak', dishUid: cancelDish.uid }).ok);
  assert.ok(dining.leaveTable('ada').ok);
  assert.equal(dining.consumeServedMeal({ actorId: 'ada', commandId: 'after_leave' }).ok, false);
  assert.equal(facts.length, 3);

  // Dispose detaches callbacks and rejects further consumption with zero leaked geometries.
  dining.dispose();
  cooking.dispose();
  assert.equal(dining.consumeServedMeal({ actorId: 'bob', commandId: 'after_dispose' }).ok, false);
  assert.equal(dining.consumePortion({ actorId: 'bob', commandId: 'after_dispose', dishUid: dish.uid, expectedRevision: 2 }).ok, false);
  assert.equal(dining.platingDirector.getMemoryTelemetry().liveOwnedGeometries, 0);
  assert.equal(facts.length, 3);
});

test('servingFact, consumptionEdits and aggregate stack guards reject invalid inputs and support custom rules', (t) => {
  const clock = new WorldClock({ totalGameSeconds: 60 });
  t.after(() => clock.dispose());
  const frame = makeFrame(clock);
  const food = subject({ worldId: WORLD_ID, kind: 'item', id: 'inst_soup_1' });
  const actor = subject({ worldId: WORLD_ID, kind: 'actor', id: 'ada' });
  const status = startMealTemperature({ id: HOT_ASSET }, 10);
  const ctx = { frame, food, actor, actorId: 'ada', status };

  const state = {
    dishUid: 'inst_soup_1',
    tableId: 'oak',
    binding: { recipeId: TROUT_RECIPE, returnItemId: null },
    remaining: 1,
    revision: 0,
    commands: [],
  };
  const receipt = recordServing(
    state,
    { actorId: 'ada', commandId: 'c1', dishUid: 'inst_soup_1', expectedRevision: 0 },
    new Map()
  );

  // Accepts inner receipt, wrapper, and JSON-roundtripped receipt.
  const fact = servingFact(receipt, ctx);
  assert.equal(fact.type, 'meal.consumed');
  assert.equal(fact.payload.temperature, 'warm');
  assert.deepEqual(servingFact(roundTrip(receipt), ctx), fact);
  assert.deepEqual(servingFact({ ok: true, receipt, projectionFailed: false }, ctx), fact);
  assert.deepEqual(servingFact({ ok: true, idempotentReplay: false, ...receipt }, ctx), fact);

  // Rejects failed, replayed, forged, mismatched, guest, cross-world, getter, and asset-id receipts.
  assert.equal(servingFact({ ok: false, reason: 'denied' }, ctx).reason, 'unsuccessful_receipt');
  assert.equal(servingFact({ ok: true, receipt, idempotentReplay: true }, ctx).reason, 'idempotent_replay');
  assert.equal(servingFact({ ok: true, recipeId: TROUT_RECIPE }, ctx).reason, 'invalid_receipt');
  assert.equal(servingFact({ ...receipt, revision: 0 }, ctx).reason, 'invalid_receipt');
  assert.equal(servingFact({ ...receipt, remaining: -1 }, ctx).reason, 'invalid_receipt');
  assert.equal(servingFact({ ...receipt, dishUid: TROUT_RECIPE }, ctx).reason, 'asset_id_not_instance_id');
  assert.equal(servingFact({ ...receipt, actorId: 'bob' }, ctx).reason, 'actor_mismatch');
  assert.equal(servingFact({ ...receipt, dishUid: 'inst_other' }, ctx).reason, 'food_mismatch');
  assert.equal(servingFact(receipt, { ...ctx, actorId: 'bob' }).reason, 'actor_mismatch');
  assert.equal(servingFact(receipt, { ...ctx, actorId: actor.key }).reason, 'actor_mismatch');
  assert.equal(servingFact(receipt, { ...ctx, frame: makeFrame(clock, { authority: 'guest' }) }).reason, 'guest_authority');
  assert.equal(servingFact(receipt, { ...ctx, frame: { worldId: WORLD_ID, gameSec: 60 } }).reason, 'invalid_frame');
  assert.equal(servingFact(receipt, { ...ctx, frame: makeFrame(clock, { worldId: 'world_other_999' }) }).reason, 'cross_world_identity');
  assert.equal(servingFact(receipt, { ...ctx, extra: 1 }).reason, 'unknown_context_field');
  assert.equal(servingFact(receipt, { ...ctx, food: actor }).reason, 'invalid_food_subject');
  assert.equal(servingFact(receipt, { ...ctx, actor: food }).reason, 'invalid_actor_subject');

  const getterReceipt = { ...receipt };
  Object.defineProperty(getterReceipt, 'commandId', {
    enumerable: true,
    get() {
      assert.fail('getter invoked');
    },
  });
  assert.equal(servingFact(getterReceipt, ctx).reason, 'invalid_receipt');

  // commitServing never fires onFact on guest authority or replay.
  const guestFacts = [];
  const binding = { version: 1, foodItemId: 'fish', recipeId: TROUT_RECIPE, portions: 1 };
  const cmd = { actorId: 'ada', commandId: 'g1', dishUid: 'inst_soup_2', expectedRevision: 0 };
  const commitState = { dishUid: 'inst_soup_2', revision: 0, remaining: 1, receipts: new Map(), tableId: 'oak', binding, commands: [] };
  const committed = commitServing({
    binding,
    command: cmd,
    state: commitState,
    transact: (plan) => ({ ok: true, receipt: recordServing(commitState, plan.command, commitState.receipts) }),
    onFact: (f) => guestFacts.push(f),
    factContext: makeFactContext(clock, { authority: 'guest' }),
  });
  assert.equal(committed.ok, true);
  assert.equal(guestFacts.length, 0);

  // consumptionEdits rejections and custom data-driven rules.
  assert.equal(consumptionEdits({ ...fact, type: 'facility.changed' }).reason, 'unsupported_fact_type');
  assert.equal(consumptionEdits({ ...fact, actorId: 'world_turn18_meals_001' }).reason, 'invalid_actor_id');
  assert.equal(consumptionEdits({ ...fact, payload: { temperature: 'scalding' } }).reason, 'invalid_temperature');
  assert.equal(consumptionEdits(fact, { warm: { effectId: 'actor.warmth', durationSec: 0 } }).reason, 'invalid_rules');
  const custom = consumptionEdits(fact, { warm: { effectId: 'actor.warmth', durationSec: 450 }, chilled: null });
  assert.equal(custom.length, 1);
  assert.equal(custom[0].durationSec, 450);

  // Aggregate stacks without unique instanceId never receive tradable thermal effects.
  const recipe = CULINARY_RECIPES.find((r) => r.id === TROUT_RECIPE);
  const tightInv = new InventoryService({ defaultMaxSlots: recipe.ingredients.length + 1 });
  tightInv.ensureActor('ada', [
    { itemId: `dish_${TROUT_RECIPE}`, quantity: 2 },
    ...recipe.ingredients.map((id) => ({ itemId: id, quantity: 2 })),
  ]);
  const directCooking = new CookingSystemV10({ worldClock: clock, inventoryService: tightInv, actorId: 'ada' });
  const failedMerge = directCooking.cookByRecipe(TROUT_RECIPE, { forcedD20: 14, disableMasteryProc: true });
  assert.equal(failedMerge.ok, false);
  assert.equal(failedMerge.reason, 'inventory_full');
  assert.equal(tightInv.getInventory('ada')[0].quantity, 2);
  assert.equal(tightInv.getInventory('ada')[0].instanceId, undefined);
  assert.equal(tightInv.getInventory('ada')[0].metadata, undefined);

  // With ProductionService (WP-19E preserves instanceId) and a full bag, reject instead of merging into the legacy stack.
  const prod = new ProductionService({ inventoryService: tightInv });
  directCooking.bindDomainServices({ productionService: prod });
  const prodFacts = [];
  directCooking.bindDomainServices({ onFact: (f) => prodFacts.push(f), factContext: makeFactContext(clock) });
  const invBeforeProd = JSON.parse(JSON.stringify(tightInv.getInventory('ada')));
  const fullProd = directCooking.cookByRecipe(TROUT_RECIPE, { forcedD20: 14, disableMasteryProc: true });
  assert.equal(fullProd.ok, false);
  assert.equal(fullProd.reason, 'inventory_full');
  assert.equal(tightInv.getInventory('ada')[0].quantity, 2);
  assert.equal(tightInv.getInventory('ada')[0].instanceId, undefined);
  assert.deepEqual(tightInv.getInventory('ada'), invBeforeProd);
  assert.equal(directCooking.cookedDishes.length, 0);
  assert.equal(prodFacts.length, 0);

  // Legacy recipe-string shortcut without commandId remains compatible without emitting a receipt/fact;
  // with commandId it is rejected.
  const legacyRes = directCooking.consumeMeal(TROUT_RECIPE);
  assert.equal(legacyRes.ok, true);
  assert.equal(legacyRes.receipt, undefined);
  assert.equal(prodFacts.length, 0);
  assert.equal(directCooking.consumeMeal(TROUT_RECIPE, { commandId: 'no_instance' }).reason, 'dish_not_found');

  // FishingAndCookingManager forwards onFact and factContext cleanly.
  const mgrFacts = [];
  const table = new TabletopDiningPlatingDirector3D({ gameSeconds: () => clock.getTotalGameSeconds(), ambientCAt: () => 5 });
  const manager = new FishingAndCookingManager({
    tabletopDiningDirector: table,
    gameSeconds: () => clock.getTotalGameSeconds(),
    onFact: (f) => mgrFacts.push(f),
    factContext: makeFactContext(clock),
  });
  const mgrDish = cookWithIngredients(manager.cooking, null, 'player', TROUT_RECIPE);
  const mgrAte = manager.consumeMeal(mgrDish.uid, { actorId: 'player', commandId: 'mgr_1' });
  assert.equal(mgrAte.ok, true);
  assert.equal(mgrFacts.length, 1);
  assert.equal(mgrFacts[0].payload.temperature, 'warm');

  // Tavern-purchased dish not in CULINARY_RECIPES still commits a serving receipt and thermal fact;
  // a throwing consumeMeal rolls back without emitting a fact or clearing the seat.
  const tavernFacts = [];
  const tavernDining = new DiningSessionCoordinator({
    worldClock: clock,
    cookingSystem: manager.cooking,
    diningAuthority: { ambientCAt: () => 5 },
    transactionCoordinator: {
      purchaseMeal: (cmd) => ({ ok: true, servingIds: [`srv_${cmd.commandId}`], totalBillGp: 15 }),
    },
    onFact: (f) => tavernFacts.push(f),
    factContext: makeFactContext(clock),
  });
  const tavernDishId = 'v19_sea_02_garlic_vermicelli_steamed_lobster';
  assert.ok(tavernDining.orderTavernMeal({ commandId: 't1', actorId: 'ada', recipeId: tavernDishId, autoSeat: true }).ok);
  const origConsume = manager.cooking.consumeMeal;
  manager.cooking.consumeMeal = () => { throw new Error('boom'); };
  assert.equal(tavernDining.consumeServedMeal({ actorId: 'ada', commandId: 'teat_1' }).reason, 'transaction_failed');
  assert.equal(tavernFacts.length, 0);
  manager.cooking.consumeMeal = origConsume;
  const tavernAte = tavernDining.consumeServedMeal({ actorId: 'ada', commandId: 'teat_1' });
  assert.equal(tavernAte.ok, true);
  assert.equal(tavernAte.receipt.dishUid, 'srv_t1');
  assert.equal(tavernFacts.length, 1);
  assert.equal(tavernFacts[0].payload.temperature, 'warm');

  tavernDining.dispose();
  manager.dispose();
  table.dispose();
  directCooking.dispose();
  prod.dispose();
  tightInv.dispose();
});

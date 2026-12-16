import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Mesh, MeshBasicMaterial } from 'three';
import { pack } from '../src/content/packs/culinary_tableware/index.js';
import { threeVisualGeometry } from '../src/core/geometry/ThreeVisualGeometry.js';
import { createThermalPreview } from '../src/core/asset_runtime/ThermalVisual.js';
import { activeMealTemperature, mealThermalProfile, mealTravelEffect,
  sampleMealTemperature, startMealTemperature } from '../src/domain/dining/ThermalStatus.js';
import { createAmbientTemperature } from '../src/world/AmbientTemperature.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { DiningSessionCoordinator } from '../src/extensions/life/DiningSessionCoordinator.js';
import { CULINARY_RECIPES, CookingSystemV10, FishingAndCookingManager } from '../src/systems/FishingAndCookingSystem.js';
import { TabletopDiningPlatingDirector3D } from '../src/systems/TablewareAndDiningPlating3D.js';

const trout = 'recipe_01_pan_seared_trout_lemongrass';
const jelly = 'dm_recipe_07_chilled_slime_jelly_honey_nectar';
const roundTrip = data => JSON.parse(JSON.stringify(data));
const noEating = {autoAdvanceConsumption:false};

for (const [assetId, kind, ambientC, effect] of [
  ['c2_dish_ironplate_spicy_salamander_loin','warm',5,'steam'],
  ['c2_dish_goblet_chilled_slime_berry_parfait','chilled',32,'mist'],
]) {
  test(assetId + ' mounts one animated batch on the real mesh and respects both boundaries', t => {
    assert.equal(pack.packId,'pack_c2_culinary_tableware_feasts');
    const entry = pack.entries.find(e => e.id === assetId);
    const handle = entry.buildVisual({lod:1});
    const parent = new Group(), root = new Group(), mat = new MeshBasicMaterial();
    parent.position.set(42,8,-17);
    parent.rotation.y = 1.3;
    root.scale.setScalar(2);
    parent.add(root);
    const dishes = handle.object3D.buffers.map(raw => new Mesh(threeVisualGeometry(raw),mat));
    root.add(...dishes);
    const preview = createThermalPreview({root,assetId});
    t.after(() => {
      preview?.dispose();
      for (const mesh of dishes) mesh.geometry.dispose();
      mat.dispose();
      handle.dispose();
    });
    assert.equal(preview.kind,kind);
    assert.equal(root.children.length,dishes.length + 1);
    const plume = root.children.at(-1);
    assert.ok(plume.position.y > 0 && plume.position.y < handle.bounds.max.y);
    assert.ok(Math.abs(plume.position.x) < 0.01 && Math.abs(plume.position.z) < 0.01);
    const sample = (elapsedSec,air = ambientC) => preview.sample({elapsedSec,ambientC:air});
    assert.equal(sample(0,preview.thresholdC).effect,null);
    assert.equal(plume.visible,false);
    const first = sample(0);
    assert.equal(first.effect,effect);
    assert.equal(plume.visible,true);
    const xyz = plume.geometry.attributes.position.array;
    assert.equal(plume.material.isShaderMaterial,true);
    assert.equal(plume.geometry.attributes.plume.count,120);
    assert.ok(plume.geometry.attributes.plume.array.every(Number.isFinite));
    const frame = xyz.slice();
    assert.ok(sample(0.3).intensity < first.intensity);
    assert.ok(xyz.every(Number.isFinite));
    assert.notDeepEqual(xyz,frame);
    assert.equal(sample(preview.durationSec).remainingSec,0);
    assert.equal(plume.visible,false);
    assert.equal(sample(preview.durationSec + 1).effect,null);
    assert.deepEqual(sample(0),first);
    let releases = 0;
    for (const resource of [plume.material,plume.geometry]) resource.addEventListener('dispose',() => releases++);
    preview.dispose();
    preview.dispose();
    assert.equal(releases,2);
    assert.deepEqual(root.children,dishes);
  });
}

test('temperature needs a known source and finite values, not an ingredient name or stove', () => {
  assert.equal(createThermalPreview({root:new Group(),assetId:'fake_hot_soup'}),null);
  assert.equal(mealThermalProfile({id:'c2_dish_ing_deshelled_armor_abalone_tray'}),null);
  const recipe = CULINARY_RECIPES.find(e => e.id === jelly);
  assert.equal(recipe.cookingTechnique,'hearth_stew');
  const status = startMealTemperature(recipe,100);
  assert.equal(status.kind,'chilled');
  assert.equal(activeMealTemperature(status,99),null);
  assert.equal(activeMealTemperature(status,NaN),null);
  assert.equal(activeMealTemperature({kind:'hot',startedAtGameSec:100},101),null);
  assert.equal(activeMealTemperature(status,101,{isHot:true}),null);
  assert.equal(sampleMealTemperature(status,101,Infinity).effect,null);
  assert.equal(mealTravelEffect(status,101,35),'heat_relief');
  assert.equal(mealTravelEffect(status,101,5),null);
});

test('table weather changes in place, pause and mesh swaps do not reset the dish or drink clock', t => {
  let weather = 'blizzard', hour = 14, samples = 0;
  const ambientCAt = createAmbientTemperature({
    macroGraph:{getMacroLandformDetailAt(x,z) { samples++; return {temperature:x > z ? 0.85 : 0.3}; }},
    weather:() => weather, hourOfDay:() => hour,
  });
  const clock = new WorldClock({totalGameSeconds:72});
  const table = new TabletopDiningPlatingDirector3D({ambientCAt, gameSeconds:() => clock.getTotalGameSeconds()});
  t.after(() => { table.dispose(); clock.dispose(); });
  const params = {tableId:'hill',tableWorldPos:{x:5,y:0,z:2},servingId:'first',dishId:trout,
    drinkId:'v19_tea_11_chilled_hawthorn_smoked_plum_brew'};
  const order = table.serveOrderOntoDiningTable3D(params);
  assert.equal(order.dishMesh.userData.thermalEffect,'steam');
  assert.equal(order.drinkMesh.userData.thermalEffect,null);
  weather = 'clear';
  table.update(1,noEating);
  assert.equal(order.dishMesh.userData.thermalEffect,null);
  assert.equal(order.drinkMesh.userData.thermalEffect,'mist');
  const high = ambientCAt(order.tableWorldPos);
  hour = 2;
  assert.ok(ambientCAt(order.tableWorldPos) < high);
  assert.ok(samples <= 2);
  const pause = clock.acquirePause('modal','inventory');
  clock.tick(3600);
  table.update(3600,noEating);
  assert.equal(order.drinkMesh.userData.thermalEffect,'mist');
  pause.release();
  clock.advanceBy(900,'exploration');
  table.advanceSeatConsumption3D('first',0.35);
  assert.equal(order.drinkThermalStatus,null);
  assert.equal(order.dishThermalStatus.startedAtGameSec,72);
  assert.equal(table.serveOrderOntoDiningTable3D(params).dishThermalStatus.startedAtGameSec,72);
  weather = 'snow';
  table.update(0,noEating);
  assert.equal(order.dishMesh.userData.thermalEffect,'steam');
  const saved = roundTrip(table.serializeState());
  clock.advanceBy(300,'rest');
  table.restoreState(saved);
  const cold = table.getOrderByServingId('first');
  assert.equal(cold.dishThermalStatus,null);
  assert.equal(cold.dishMesh.userData.steamGroup,null);
  table.advanceSeatConsumption3D('first',1);
  assert.equal(cold.currentStage,0);
  table.clearFinishedTableware3D();
  assert.equal(table.getMemoryTelemetry().liveOwnedGeometries,0);
});

function cook(cooking, recipeId) {
  const recipe = CULINARY_RECIPES.find(r => r.id === recipeId);
  for (const id of recipe.ingredients) cooking.addIngredient(id,4);
  const result = cooking.cookByRecipe(recipe.id,{forcedD20:18});
  assert.ok(result.ok,result.reason);
  return result.dish;
}

test('pouch to seat to meal buff preserves original expiry across a cold restore', t => {
  const clock = new WorldClock({totalGameSeconds:55});
  const cooking = new CookingSystemV10({worldClock:clock});
  const dining = new DiningSessionCoordinator({worldClock:clock,cookingSystem:cooking,diningAuthority:{ambientCAt:() => 4}});
  t.after(() => { dining.dispose(); cooking.dispose(); clock.dispose(); });
  const dish = cook(cooking,trout);
  clock.advanceBy(850,'exploration');
  const served = dining.serveCookedDishFromInventory({commandId:'lunch',dishUid:dish.uid,autoSeat:true});
  assert.equal(served.platedOrder.dishThermalStatus.startedAtGameSec,55);
  const saved = roundTrip(dining.serialize());
  dining.restore(saved);
  const order = dining.platingDirector.getOrderByServingId(served.servingId);
  assert.equal(order.dishMesh.userData.thermalEffect,'steam');
  const ate = dining.consumeServedMeal();
  assert.ok(ate.buffResult.ok);
  assert.equal(mealTravelEffect(ate.activeMealBuff.thermalStatus,clock.getTotalGameSeconds()),'warmth');
  assert.equal(dining.platingDirector.getMemoryTelemetry().liveOwnedGeometries,0);
  clock.advanceBy(350,'exploration');
  assert.equal(cooking.activeMealBuff.thermalStatus,null);
  assert.ok(cooking.activeMealBuff.remainingGameSeconds > 0);
  assert.equal(dining.consumeServedMeal().ok,false);
});

test('purchased dessert cannot borrow a same-recipe lunchbox or refresh its expired chill', t => {
  const clock = new WorldClock({totalGameSeconds:11});
  const cooking = new CookingSystemV10({worldClock:clock});
  const dining = new DiningSessionCoordinator({worldClock:clock,cookingSystem:cooking,
    diningAuthority:{ambientCAt:() => 33},
    transactionCoordinator:{purchaseMeal:() => ({ok:true,servingIds:['dessert'],totalBillGp:12})}});
  t.after(() => { dining.dispose(); cooking.dispose(); clock.dispose(); });
  const personal = cook(cooking,jelly);
  clock.advanceBy(300,'exploration');
  const command = {commandId:'tea',recipeId:jelly,autoSeat:true};
  const served = dining.orderTavernMeal(command);
  assert.equal(served.platedOrder.dishMesh.userData.thermalEffect,'mist');
  assert.equal(served.platedOrder.dishThermalStatus.startedAtGameSec,311);
  clock.advanceBy(900,'exploration');
  assert.ok(dining.orderTavernMeal(command).idempotentReplay);
  assert.equal(dining.consumeServedMeal().activeMealBuff.thermalStatus,null);
  assert.equal(cooking.cookedDishes[0].uid,personal.uid);
  assert.equal(cooking.consumeMeal(personal.uid).activeMealBuff.thermalStatus,null);
});

test('manager save restores both sources with no reheat on legacy or invalid data', t => {
  let now = 203;
  const gameSeconds = () => now;
  const table = new TabletopDiningPlatingDirector3D({gameSeconds,ambientCAt:() => 35});
  const manager = new FishingAndCookingManager({tabletopDiningDirector:table, gameSeconds});
  t.after(() => { manager.dispose(); table.dispose(); });
  const plated = () => table.getOrderByServingId('dessert');
  table.serveOrderOntoDiningTable3D({servingId:'dessert',dishId:jelly});
  const dish = cook(manager.cooking,trout);
  now += 100;
  const saved = roundTrip(manager.serialize());
  manager.deserialize(saved);
  assert.equal(plated().dishMesh.userData.thermalEffect,'mist');
  assert.equal(plated().dishThermalStatus.startedAtGameSec,203);
  assert.equal(manager.cooking.consumeMeal(dish.uid).activeMealBuff.thermalStatus.startedAtGameSec,203);
  delete saved.tabletop.orders[0].dishThermalStatus;
  delete saved.cooking.cookedDishes[0].thermalStatus;
  manager.deserialize(saved);
  assert.equal(plated().dishThermalStatus,null);
  assert.equal(manager.cooking.consumeMeal(dish.uid).activeMealBuff.thermalStatus,null);
  saved.tabletop.orders[0].dishThermalStatus = {kind:'warm',startedAtGameSec:203};
  manager.deserialize(saved);
  assert.equal(plated().dishThermalStatus,null);
});

test('shared portions keep one dish clock and replay cannot grant a second temperature buff', t => {
  const clock = new WorldClock({totalGameSeconds:93});
  const inventory = new InventoryService();
  const cooking = new CookingSystemV10({worldClock:clock});
  const dish = cook(cooking,jelly);
  inventory.ensureActor('ada',[{itemId:dish.itemId,quantity:1}]);
  const position = {x:0,y:0,z:0};
  const source = {dishUid:dish.uid,tableId:'tea',ownerId:'ada',servingSpec:{
    recipeId:jelly,foodItemId:dish.itemId,portions:2,version:1}};
  const dining = new DiningSessionCoordinator({worldClock:clock,cookingSystem:cooking,inventoryService:inventory,
    diningAuthority:{
      resolve:uid => uid === dish.uid ? source : null, hasRecipe:id => id === jelly,
      hasItem:id => id === dish.itemId, positionOf:() => position, authorize:() => true,
    }});
  t.after(() => { dining.dispose(); cooking.dispose(); inventory.dispose(); clock.dispose(); });
  dining.registerDiningTableWithSeats({tableId:'tea',position,seatCount:2});
  for (const actorId of ['ada','bob']) assert.ok(dining.seatDiner({actorId,tableId:'tea'}).ok);
  const command = {dishUid:dish.uid,actorId:'ada',expectedRevision:0,commandId:'first'};
  assert.ok(dining.consumePortion(command).ok);
  assert.equal(cooking.activeMealBuff.thermalStatus.kind,'chilled');
  const snapshot = roundTrip(dining.serialize());
  clock.advanceBy(900,'exploration');
  dining.restore(snapshot);
  assert.ok(dining.consumePortion(command).idempotentReplay);
  assert.equal(cooking.activeMealBuff.thermalStatus,null);
  assert.ok(dining.consumePortion({...command,actorId:'bob',expectedRevision:1,commandId:'last'}).ok);
  assert.equal(cooking.activeMealBuff.thermalStatus,null);
  assert.equal(dining.servingState(dish.uid).remaining,0);
  assert.equal(inventory.getItemCount('ada',dish.itemId),0);
});

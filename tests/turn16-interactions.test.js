import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Matrix4, Scene, Vector3 } from 'three';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { AnimalBonds } from '../src/ai/ecology/families/AnimalBonds.js';
import { MountAndFlightController3D } from '../src/systems/MountingAndAerialFlight3D.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { LifeGameplayFeature } from '../src/extensions/life/LifeGameplayFeature.js';
import { CULINARY_RECIPES } from '../src/systems/FishingAndCookingSystem.js';
import { SOFT_CLOTH_ENTRIES } from '../src/content/packs/wardrobe/route_c_soft_cloth_parts/index.js';
import { pack as mountsPack } from '../src/content/packs/pets/wow_mounts_caravans_companions/index.js';
import { createPlayableAvatar } from '../src/avatar/PlayableAvatarRig.js';
import { WearableMounts } from '../src/avatar/WearableMounts.js';

const roundTrip = data => JSON.parse(JSON.stringify(data));
const seat = {id:'seat',bone:'torso',up:[0,1,0],forward:[0,0,1],at:[0,.5,0]};
const pos = {x:0,y:0,z:0};
const rideActors = [{actorId:'ada',pos},{actorId:'pony',speciesId:'horse',pos}];
const frame = {simMs:0,date:{day:0,phase:'morning',season:'spring'}};
function stable(t,save) {
  const bonds = new AnimalBonds({profiles:families.domestic,roll:() => 0,canReach:() => true,canCare:() => true});
  if (save) bonds.restore(save);
  bonds.step(frame,rideActors);
  const act = (type,eventId) => bonds.apply({eventId,type,actorId:'pony',payload:{ownerId:'ada'}});
  if (!save) ['care','care','tame','mount'].forEach((type,i) => assert.ok(act(type,'e'+i).ok));
  const facts = {animalId:'pony',bonds,loadKg:72,occupied:false,exitClear:true,
    policy:{allowed:true,maxKg:90,requiresBond:true},seat,pelvisLocal:[0,.7,0],
    boneWorld:{torso:new Matrix4().makeTranslation(0,1,0).toArray()}};
  const scene = new Scene(), rider = new Group();
  rider.userData.actorId = 'ada';
  scene.add(rider);
  const controller = new MountAndFlightController3D({scene,enableFloatingArchipelago:false,
    enableWindBoostRings:false,resolveRide:() => facts});
  t.after(() => { controller.dispose(); bonds.dispose(); });
  return {controller,rider,bonds,facts,act,scene};
}

test('a real domestic request acquires one saddle, follows the spine and releases on interruption', t => {
  const {controller,rider,bonds,facts,act,scene} = stable(t);
  const mount = () => controller.mountUp(rider,'mount_morningstar_warhorse',{actorId:'ada',immediate:true});
  facts.exitClear = false;
  assert.equal(mount().reason,'unsafe_exit');
  assert.equal(rider.parent,scene);
  assert.equal(controller.socketRegistry.getActiveCount(),0);
  facts.exitClear = true;
  assert.ok(mount().ok);
  assert.ok(bonds.relationship('pony','ada').mounted);
  assert.equal(controller.mountUp(new Group(),undefined,{actorId:'bob'}).ok,false);
  assert.equal(controller.socketRegistry.getActiveCount(),1);
  facts.boneWorld.torso = new Matrix4().makeRotationY(1).setPosition(1,1.5,3).toArray();
  controller.update(.016);
  assert.ok(new Vector3(0,.7,0).applyMatrix4(rider.matrixWorld).distanceTo(new Vector3(1,2,3)) < 1e-8);
  assert.ok(act('startle','surprise').ok);
  controller.update(.016);
  assert.equal(controller.isMounted,false);
  assert.equal(rider.parent,scene);
  assert.equal(rider.matrixAutoUpdate,true);
  assert.equal(controller.socketRegistry.getActiveCount(),0);
});

test('a borrowed encounter cannot opt itself into the stable by copying mount metadata', t => {
  const controller = new MountAndFlightController3D({enableFloatingArchipelago:false,enableWindBoostRings:false});
  t.after(() => controller.dispose());
  const mountGroup = new Group(), rider = new Group();
  mountGroup.userData = {mountId:'mount_morningstar_warhorse',isMountRig3D:true,seat,allowed:true};
  assert.equal(controller.mountUp(rider,undefined,{mountGroup,actorId:'ada'}).reason,'missing_ride_authority');
  assert.equal(controller.isMounted,false);
  assert.equal(controller.socketRegistry.getActiveCount(),0);
});

test('restoring a managed saddle rechecks live ownership and never falls back to a legacy ride', t => {
  const source = stable(t);
  assert.ok(source.controller.mountUp(source.rider).ok);
  const save = roundTrip(source.controller.serialize()), domestic = roundTrip(source.bonds.serialize());
  const loaded = stable(t,domestic);
  assert.ok(loaded.controller.deserialize(save,loaded.rider).ok);
  assert.ok(loaded.controller.isMounted);
  loaded.controller.dismount();
  assert.equal(loaded.bonds.relationship('pony','ada').mounted,false);
  const wrong = stable(t,domestic);
  wrong.rider.userData.actorId = 'bob';
  assert.equal(wrong.controller.deserialize(save,wrong.rider).ok,false);
  assert.equal(wrong.controller.isMounted,false);
  const revoked = stable(t,domestic);
  revoked.facts.policy.allowed = false;
  assert.equal(revoked.controller.deserialize(save,revoked.rider).ok,false);
  assert.equal(revoked.controller.isMounted,false);
});

test('both real saddle horse LODs supply the live seat bone while the host retains control of exit permission', t => {
  const entry = mountsPack.entries.find(e => e.id === 'c6_mnt_dapple_saddle_horse');
  for (const lodLevel of [0,1]) {
    const h = entry.buildVisual({lodLevel,motionProfile:entry.motionProfile,availableActions:entry.availableActions});
    t.after(() => h.dispose());
    const {controller,rider,bonds,facts} = stable(t);
    facts.seat = h.motionFit.anchors.find(a => a.id === 'seat');
    for (let i=0; i<4; i++) {
      const actorWorld = new Matrix4().makeRotationY(i*.3).setPosition(i*.05,0,i*.05).toArray();
      h.animate(i*.05,'run',{actorWorld});
      facts.boneWorld = h.motionState.worldByBone;
      if (i === 0) assert.ok(controller.mountUp(rider).ok);
      else controller.update(.05);
      const spine = new Matrix4().fromArray(facts.boneWorld[facts.seat.bone]);
      const contact = new Vector3(...facts.seat.at).applyMatrix4(spine);
      const pelvis = new Vector3(...facts.pelvisLocal).applyMatrix4(rider.matrixWorld);
      assert.ok(contact.distanceTo(pelvis) < 1e-8);
    }
    facts.exitClear = false;
    controller.update(.016);
    assert.equal(controller.dismount().reason,'unsafe_exit');
    facts.exitClear = true;
    controller.isWalkableGround = () => false;
    assert.equal(controller.toggleMount(rider).reason,'unsafe_exit');
    assert.ok(bonds.relationship('pony','ada').mounted);
    controller.isWalkableGround = () => true;
    assert.ok(controller.dismount().ok);
    assert.equal(bonds.relationship('pony','ada').mounted,false);
  }
});

async function dinner(t,saved) {
  const inventory = new InventoryService({defaultMaxSlots:3});
  const recipe = CULINARY_RECIPES[0];
  let source = saved?.source;
  const projections = [];
  const authority = {
    hasRecipe:id => id === recipe.id,hasItem:id => id === source?.servingSpec.foodItemId || id === 'plate',
    positionOf:() => pos,authorize:() => true,
    resolve:uid => uid === source?.dishUid ? source : null,
    onServing:receipt => projections.push(receipt),
  };
  const feature = new LifeGameplayFeature({actorId:'ada',skipStarterPreset:true});
  if (saved) inventory.restore(saved.inventory);
  else inventory.ensureActor('ada',recipe.ingredients.map(itemId => ({itemId,quantity:1})));
  await feature.initialize({inventory,worldPorts:{dining:authority}});
  t.after(async () => { await feature.dispose(); inventory.dispose(); });
  const {dining,cooking} = feature;
  if (saved) await feature.restore(saved.feature);
  else {
    const result = cooking.cookByRecipe(recipe.id,{commandId:'grill',forcedD20:18});
    assert.equal(result.ok,true,result.reason);
    const dish = result.dish;
    source = {dishUid:dish.uid,tableId:'oak',ownerId:'ada',servingSpec:{
      recipeId:recipe.id,foodItemId:dish.itemId,returnItemId:'plate',portions:2,version:1}};
    dining.registerDiningTableWithSeats({tableId:'oak',seatCount:2,position:pos});
    for (const actorId of ['ada','bob']) assert.ok(dining.seatDiner({actorId,tableId:'oak'}).ok);
  }
  const command = {actorId:'ada',dishUid:source.dishUid,commandId:'eat',expectedRevision:0};
  const take = changes => dining.consumeServedMeal({...command,...changes});
  const save = () => roundTrip({source,feature:feature.serialize(),inventory:inventory.serialize()});
  return {inventory,dining,cooking,take,source,authority,projections,save};
}

test('a cooked inventory dish is shared once, survives a cold save and returns a single plate', async t => {
  const first = await dinner(t);
  const {foodItemId} = first.source.servingSpec;
  assert.equal(first.inventory.getItemCount('ada',foodItemId),1);
  assert.equal(first.dining.serveCookedDishFromInventory({actorId:'ada',tableId:'oak',
    dishUid:first.source.dishUid}).reason,'portion_command_required');
  const initial = first.take();
  assert.equal(initial.ok,true,initial.reason);
  assert.equal(initial.receipt.remaining,1);
  assert.equal(first.inventory.getItemCount('ada',foodItemId),0);
  assert.equal(first.cooking.cookedDishes.length,0);
  assert.equal(first.cooking.activeMealBuff.recipeId,first.source.servingSpec.recipeId);
  const cold = await dinner(t,first.save());
  assert.equal(cold.dining.servingState(first.source.dishUid).remaining,1);
  assert.deepEqual(cold.take().receipt,initial.receipt);
  assert.equal(cold.take({dishUid:'another'}).reason,'command_conflict');
  assert.equal(cold.projections.length,0);
  const last = {actorId:'bob',expectedRevision:1};
  assert.ok(cold.inventory.addItems('ada',['a','b','c'].map(itemId => ({itemId,quantity:1}))).ok);
  const before = cold.save();
  assert.equal(cold.take(last).ok,false);
  assert.deepEqual(cold.save(),before);
  assert.ok(cold.inventory.removeItems('ada',[{itemId:'a',quantity:1}]).ok);
  const receipt = cold.take(last);
  assert.equal(receipt.ok,true,receipt.reason);
  assert.equal(receipt.receipt.remaining,0);
  assert.equal(cold.take({commandId:'race',expectedRevision:1}).reason,'revision_conflict');
  cold.dining.leaveTable('bob');
  assert.deepEqual(cold.take(last).receipt,receipt.receipt);
  assert.equal(cold.projections.length,1);
  assert.equal(cold.inventory.getItemCount('ada','plate'),1);
  const reloaded = await dinner(t,cold.save());
  assert.equal(reloaded.dining.servingState(first.source.dishUid).remaining,0);
  assert.equal(reloaded.take(last).idempotentReplay,true);
  assert.equal(reloaded.inventory.getItemCount('ada','plate'),1);
});

test('lost seat, missing authority, distance, effect failure and malformed receipts cannot mutate a meal', async t => {
  const {save,authority,take,cooking,dining} = await dinner(t);
  const before = save(), consume = cooking.consumeMeal;
  authority.positionOf = () => ({...pos,z:10});
  assert.equal(take().reason,'denied');
  authority.positionOf = () => pos;
  authority.authorize = () => false;
  assert.equal(take().reason,'denied');
  authority.authorize = () => true;
  cooking.consumeMeal = function(...args) { consume.call(this,...args); throw Error('rejected'); };
  assert.equal(take().reason,'transaction_failed');
  cooking.consumeMeal = consume;
  assert.deepEqual(save(),before);
  assert.ok(take().ok);
  const corruption = save().feature.dining;
  corruption.servings[0].commands.push({...corruption.servings[0].commands[0]});
  assert.throws(() => dining.restore(corruption),TypeError);
  dining.leaveTable('ada');
  assert.equal(take({commandId:'again',expectedRevision:1}).reason,'seat_not_reserved');
});

test('the reviewed cape stays unverified without panels and only complete mappings switch an outfit', t => {
  const cape = SOFT_CLOTH_ENTRIES.find(entry => entry.id === 'c7_cloth_cape_crimson_velvet');
  const hints = cape.hybridRenderHints;
  const make = color => ({
    rigSchema:'voxel_v3_wearable',itemId:'sample',hybridRenderHints:hints,
    garmentMeta:{slot:'cloak_backpiece',layer:4},boneMap:{clavicle_bridge:'cape.root',spine_upper:'cape.root'},
    wearableParts:{'cape.root':[{positions:[0,0,0,.01,0,0,0,.01,0]}]},
    clothPanels:hints.softClothZones.map(({zoneId},i) => ({zoneId,socketId:'cape.root',pinnedEdge:'top',
      buffer:{cols:6,rows:8,width:.3,length:.5,offsetZ:-.04*(i+1),colorPrimary:color}})),
  });
  function outfit(actorId,color) {
    const avatar = createPlayableAvatar({actorId}), mounts = new WearableMounts({avatar});
    t.after(() => avatar.dispose());
    const descriptor = make(color);
    assert.equal(mounts.equip({...descriptor,clothPanels:[]}).code,'DRAPE_GAP');
    const applied = mounts.equip(descriptor);
    assert.equal(applied.ok,true,applied.reasonZh);
    const parts = mounts.equipped.get('cloak_backpiece');
    assert.equal(parts.nodes.length,3);
    assert.equal(parts.cloth.length,2);
    return {mounts,descriptor,parts,panel:parts.cloth[0]};
  }
  const one = outfit('ada',0x992200), two = outfit('bob',0x113366);
  assert.notDeepEqual(one.panel.geometry.attributes.color.array,two.panel.geometry.attributes.color.array);
  const pin = one.panel.sim.pos.slice(0,18);
  one.mounts.update(.02,2,{wind:{x:2,z:-8},angularVelocityY:5});
  one.mounts.update(.02,12);
  one.mounts.update(.02,11.99);
  assert.equal(one.panel.mode,'wind');
  one.mounts.update(0,0);
  assert.equal(one.panel.mode,'frozen');
  one.mounts.update(.02,3);
  assert.equal(one.panel.mode,'near');
  assert.deepEqual(one.panel.sim.pos.slice(0,18),pin);
  assert.equal(one.mounts.equip({...one.descriptor,boneMap:{}}).ok,false);
  assert.equal(one.mounts.equipped.get('cloak_backpiece'),one.parts);
  assert.ok(one.mounts.unequip('cloak_backpiece'));
  assert.equal(one.panel.mesh.parent,null);
  assert.ok(two.panel.mesh.parent);
});

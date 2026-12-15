import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene, Vector3 } from 'three';
import { captureServices, restoreServices, connectAtomicWorld } from '../src/app/SessionServices.js';
import { interiorIntents } from '../src/app/InteriorIntents.js';
import { EquipmentService } from '../src/domain/inventory/EquipmentService.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { hostSpec,itemSpec,drawerPort,rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { grid } from '../src/core/VoxelV3SurfaceCraft.js';
import { buildFixtureRecipe } from '../src/core/authoring/FixtureRecipes.js';

const point=()=>new Vector3(0,0,1);
const move={itemId:'cord',quantity:1,instanceId:'knot_1'};
const item={id:'cord',quantity:1,instanceId:'knot_1',durability:37,metadata:{dye:'blue'}};
const request=(portId,verb,args)=>({hostId:'shop_1',portId,verb,...(args?{args}:{})});
const show=request('left','place',move), take=request('left','take',move);
function rack() {
  const {rack:entry}=rackExample();
  const part=(kind,from,to)=>({kind,from,to,finish:{kind:'timber',base:0x865436},materialKey:'oak'});
  const spec=buildFixtureRecipe(grid(48,40,48,.02),{
    origin:[4,3,6],size:[32,32,12],turns:0,parts:[
      part('post',[0,0,1],[2,27,10]),part('post',[29,0,1],[31,27,10]),part('rail',[3,19,1],[28,21,10]),
    ],slots:[{id:'left',socket:'front',kind:'display',point:[9.5,26.5,6.5],
      clearanceM:[.24,.20,.12],accepts:['goods']}]});
  entry.atomicSpec=hostSpec(...spec.ports);
  return {id:'stand',...entry};
}

function session(t,patch={}) {
  const inventoryService=new InventoryService();
  const productionService=new ProductionService({inventoryService});
  const economyLedger=new EconomyLedger();
  const transactionCoordinator=new TransactionCoordinator({inventoryService,productionService,economyLedger});
  const ctrl=new InteriorFurnishingAndFurnitureInteraction({scene:new Scene()});
  const party=['hero','npc'].map(id=>({id,position:point(),hp:10,floorId:0,yaw:Math.PI}));
  inventoryService.ensureActor('hero',[item]);
  inventoryService.ensureActor('npc',[]);
  const packId='pack_goods',assetId='coil';
  const entry={id:assetId,atomicSpec:itemSpec(['goods'],{kind:'display',at:[0,0,0],sizeM:[.1,.1,.1]}),
    buildVisual:()=>({object3D:new Group()})};
  let drops=0;
  const atomic={packs:[{packId,entries:[entry]}],items:[{itemId:'cord',cardId:'rope',packId,assetId}],
    hasItem:id=>id==='cord',clearSweep:()=>true,buildItem:()=>({
      group:Object.assign(new Group(),{name:'stock'}),dispose:()=>drops++}),...patch};
  const equipmentService=new EquipmentService({inventoryService,itemCatalog:{cord:{slot:'waist_ornament'}}});
  const game={inventoryService,productionService,transactionCoordinator,economyLedger,party,equipmentService,
    interiorFurnitureController:ctrl,worldPorts:{atomic}};
  const world=connectAtomicWorld(game,ctrl);
  t.after(async()=>{game.atomicWorld?.dispose();await ctrl.dispose();});
  function place(entry=rack(),extra={}) {
    return ctrl.placeFurnitureInstance({entry,instanceId:'shop_1',buildingId:'shop',...extra});
  }
  return {game,world,ctrl,place,inv:inventoryService,hero:party[0],drops:()=>drops};
}

test('declared fixture to live interior, inventory, visible stock, unload, reload and last-copy contention',async t=>{
  const {game,world,ctrl,place,inv,drops}=session(t);
  const row=place();
  assert.equal(row.atomicError,null);
  const success=world.request('hero',show);
  assert.equal(success.ok,true,success.reason);
  assert.ok(row.object3D.getObjectByName('stock'));
  assert.equal(inv.getInventory('hero').length,0);
  const save=captureServices(game);
  assert.equal(save.atomicWorld.authority.revision,inv.getRevision());
  await ctrl.removeFurnitureInstance(row.instanceId);
  assert.equal(drops(),1);
  restoreServices(game,JSON.parse(JSON.stringify(save)));
  const next=connectAtomicWorld(game,ctrl);
  const restored=place();
  assert.equal(restored.atomicError,null);
  assert.ok(restored.object3D.getObjectByName('stock'));
  const won=next.request('npc',take);
  assert.equal(won.ok,true,won.reason);
  assert.equal(next.request('hero',take).ok,false);
  assert.equal(inv.getInventory('npc')[0].metadata.dye,'blue');
  assert.equal(restored.object3D.getObjectByName('stock'),undefined);
  assert.equal(drops(),2);
  const eq=game.equipmentService;
  assert.ok(eq.equip({actorId:'npc',instanceId:'knot_1'}).ok);
  assert.equal(next.request('npc',show).ok,false);
  assert.equal(eq.getEquippedDetails('npc').waist_ornament.instanceId,'knot_1');
  assert.ok(eq.unequip({actorId:'npc',slot:'waist_ornament'}).ok);
  assert.equal(next.request('npc',show).ok,true);
  assert.equal(next.request('hero',take).ok,true);
  assert.equal(inv.getInventory('hero')[0].durability,37);
});

function cabinet() {
  const {rack:entry}=rackExample();
  const meta=entry.furnishingMeta;
  meta.storageProfile={kind:'cabinet',slots:1,lockable:true};
  meta.articulations=[{node:'slide',type:'slide',axis:[0,0,1],distance:.3}];
  meta.interactionSockets[0].part='slide';
  return {...entry,id:'cabinet',atomicSpec:hostSpec(drawerPort('bin','front','slide',[0,0,0],1,['goods'])),
    buildVisual:()=>({object3D:new Group().add(Object.assign(new Group(),{name:'slide'}))})};
}

test('old stock migrates exactly once and cannot be withdrawn through a closed or moving drawer',async t=>{
  const {world,ctrl,place,inv,game}=session(t);
  const stock=[{itemId:'cord',quantity:2}];
  const row=place(cabinet(),{containerInitialItems:stock});
  assert.equal(row.atomicError,null);
  assert.equal(ctrl.articulated.containers.get(row.containerId).items.length,0);
  const action=request('bin','withdraw',{itemId:'cord',quantity:2});
  assert.equal(world.request('npc',action).ok,false);
  const open=world.request('npc',request('bin','open'));
  assert.ok(open.ok,open.reason);
  assert.equal(world.request('npc',action).ok,false);
  for(let i=0;i<50;i++) ctrl.articulated.update(.05);
  const result=world.request('npc',action);
  assert.ok(result.ok,result.reason);
  const save=captureServices(game),furniture=ctrl.articulated.serialize();
  await ctrl.removeFurnitureInstance('shop_1');
  restoreServices(game,save);
  ctrl.restoreFurniture(furniture);
  const next=connectAtomicWorld(game,ctrl);
  const reloaded=place(cabinet(),{containerInitialItems:stock});
  assert.equal(reloaded.atomicError,null);
  assert.deepEqual(next.authority.inspect('shop_1','bin').items,[]);
  assert.equal(inv.getInventory('npc')[0].quantity,2);
  assert.equal(next.migrations.size,1);
});

test('unmapped old stock is quarantined, leaving both inventory and legacy stock unchanged',t=>{
  const {world,ctrl,place,inv}=session(t);
  const before=inv.serialize();
  const row=place(cabinet(),{containerInitialItems:[{itemId:'missing',quantity:3}]});
  assert.match(row.atomicError,/migration/);
  assert.deepEqual(inv.serialize(),before);
  assert.equal(ctrl.articulated.containers.get(row.containerId).items[0].quantity,3);
  assert.equal(world.hosts.size,0);
  assert.equal(world.migrations.size,0);
});

test('a legacy instance present in another cabinet cannot be claimed twice',t=>{
  const {world,ctrl,place,inv}=session(t);
  const stock=[{itemId:'cord',quantity:1,instanceId:'duplicate'}];
  const before=inv.serialize();
  ctrl.articulated.containers.set('unloaded',{containerId:'unloaded',items:stock});
  const row=place(cabinet(),{containerInitialItems:stock});
  assert.match(row.atomicError,/duplicate_instance/);
  assert.deepEqual(inv.serialize(),before);
  assert.equal(world.migrations.size,0);
});

test('rejected save never replaces the live authority or rolls inventory forward',t=>{
  const {game,world,place,inv}=session(t);
  place();
  const previous=captureServices(game);
  assert.ok(world.request('hero',show).ok);
  const current=inv.serialize();
  previous.atomicWorld.facility.version=999;
  assert.throws(()=>restoreServices(game,previous),/restore rejected/);
  assert.deepEqual(inv.serialize(),current);
  assert.equal(game.atomicWorld,world);
  assert.ok(world.request('hero',take).ok);
});

function chair() {
  const {rack:entry}=rackExample();
  Object.assign(entry.furnishingMeta,{functionalSlotType:'chair',interactionSockets:[{
    ...entry.furnishingMeta.interactionSockets[0],actionId:'sit',actorAnchor:'pelvis',
    contactLocal:{position:{x:0,y:.45,z:0},yaw:0}}]});
  return {...entry,id:'seat',atomicSpec:hostSpec({kind:'seat',id:'sit',socket:'front',at:[0,0,0]})};
}

test('seat reservation wins over quest on exit, then combat and unmount release ownership',async t=>{
  const {game,ctrl,world,place,hero}=session(t);
  place(chair());
  const seat=request('sit','sit');
  const result=world.request('hero',seat);
  assert.ok(result.ok,result.reason);
  assert.equal(world.request('npc',seat).ok,false);
  game.seedQuestRuntime={canInteract:()=>true,interact:()=>assert.fail('wrong interaction')};
  const {winner}=interiorIntents(game,hero,ctrl);
  assert.equal(winner.intentId,'leave');
  assert.ok(winner.run().ok);
  assert.ok(world.request('npc',seat).ok);
  world.interrupt('combat');
  assert.equal(world.lease.current('npc'),null);
  assert.ok(world.request('hero',seat).ok);
  await ctrl.removeFurnitureInstance('shop_1');
  assert.equal(world.lease.current('hero'),null);
});

function peer(routes,id,actorId,extra={}) {
  const transport={impairment:{},state:'HANDSHAKING',
    onMessage(fn){routes.set(id,fn);return ()=>routes.delete(id);},
    onTransportReconnected(){},notifySessionPhase(s){this.state=s;},getMetrics(){return {};},
    send(packet,{targetPeerId}={}) {
      for (const [key,fn] of routes) if (key!==id && (!targetPeerId || targetPeerId==='*' || key===targetPeerId))
        queueMicrotask(()=>fn(structuredClone({...packet,fromPeerId:id})));
      return 1;
    }};
  return new HostAuthoritativeSession({transport,localPeerId:id,localActorId:actorId,...extra});
}

test('room port routes use live actor, hide accounts, replay once and refuse cross-peer receipt reuse',async t=>{
  const {world,place,inv,game}=session(t);
  const routes=new Map();
  const host=peer(routes,'host','hero',{inventoryService:inv,getAtomicWorld:()=>world});
  const mirror=session(t);
  const guest=peer(routes,'p2','friend',{inventoryService:mirror.inv,getAtomicWorld:()=>mirror.world,
    externalServicesOwnedByCaller:true}),other=peer(routes,'p3','observer');
  mirror.game.multiplayerRuntime={session:guest};
  t.after(async()=>{for (const p of [other,guest,host]) await p.dispose();});
  await host.joinRoom('session',{role:'host',initialPosition:point()});
  place();
  game.multiplayerRuntime={session:host};
  const result=await world.request('hero',show);
  assert.ok(result.ok,JSON.stringify(result));
  for(const p of [guest,other]) await p.joinRoom('session',{role:'client',hostPeerId:'host',initialPosition:point()});
  const owner=world.authority.inspect('shop_1','left').owner;
  connectAtomicWorld(mirror.game,mirror.ctrl);
  const copy=mirror.place();
  assert.equal(copy.atomicError,null);
  assert.ok(!guest.inventoryService.hasActor(owner));
  assert.ok(copy.object3D.getObjectByName('stock'));
  assert.equal(mirror.world.execute(take).ok,false);
  assert.ok(!JSON.stringify(guest.portScene).includes(item.instanceId));
  const send=p=>p.submitCommand('interaction/port',take,{commandId:'claim'});
  const won=await send(guest);
  assert.ok(won.ok,JSON.stringify(won));
  assert.equal(copy.object3D.getObjectByName('stock'),undefined);
  const revision=host.serverRevision;
  assert.equal((await send(guest)).idempotentReplay,true);
  assert.equal((await send(other)).ok,false);
  assert.equal(host.serverRevision,revision);
  assert.equal(guest.inventoryService.getInventory('friend')[0].instanceId,'knot_1');
  assert.equal(other.inventoryService.getInventory('friend').length,0);
  assert.equal((await other.submitCommand('interaction/port',{...show,actorId:'friend'})).ok,false);
  assert.equal((await other.submitCommand('inventory/transfer',{fromActorId:'friend',toActorId:owner,items:[item]})).ok,false);
  assert.equal(inv.getInventory('friend').length,1);
  assert.deepEqual(won.events,[]);
  assert.ok(!JSON.stringify(won).includes('knot_1'));
  await game.interiorFurnitureController.removeFurnitureInstance('shop_1');
  place(chair());
  const seat=await guest.submitCommand('interaction/port',request('sit','sit'));
  assert.ok(seat.ok,JSON.stringify(seat));
  assert.ok(world.current('friend'));
  const snapshot=host._actorSnapshotsByPeerId.get('p2');
  snapshot.domainId+=1;
  assert.deepEqual(host._ports.scene('p2'),{slots:[],active:null});
  assert.equal((await guest.submitCommand('interaction/port',request('sit','leave'))).ok,false);
  snapshot.domainId-=1;
  await guest.leaveRoom();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(world.current('friend'),null);
  await host.leaveRoom();
  assert.equal(host._revisionDeltaLog.length,0);
});

test('only an approved source and a complete station batch commit to the shared inventory',t=>{
  const packId='pack_goods';
  const goods=['rope','hemp','clean_water'];
  const ids=['cord','fiber','bottle'];
  let available=false,commits=0;
  const {game,world,place,inv}=session(t,{
    packs:[{packId,entries:ids.map(id=>({id,buildVisual:()=>null,atomicSpec:itemSpec(['goods'])}))}],
    items:ids.map((itemId,i)=>({itemId,cardId:goods[i],packId,assetId:itemId})),hasItem:id=>ids.includes(id),
    recipe:()=>({input:{fiber:'bin'},outputPortId:'tray'}),
    readSource:()=>({eventId:'spring_1',remaining:1,itemId:'clean_water',via:'gather',from:['oasis']}),
    commitSource:()=>available,transition:()=>true,onCommit:(_,events)=>commits+=events.length,
  });
  game.productionService.registerRecipe('twist',{domain:'cooking',inputs:[{itemId:'fiber',quantity:2}],
    outputs:[{itemId:'cord',quantity:1}],elapsedGameSeconds:2});
  game.productionService.registerStation('shop_1',{domain:'cooking',allowedRecipes:['twist'],remainingCharges:2});
  const port=(id,kind,extra={})=>({id,kind,socket:'front',at:[0,0,0],...extra});
  const stock={slots:1,accepts:['goods']};
  const row=place({...rackExample().rack,id:'bench',atomicSpec:hostSpec(
    port('bench','station',{domain:'cooking'}),port('bin','input',stock),port('tray','output',stock),
    port('shore','resource'),port('switch','control'))});
  assert.equal(row.atomicError,null);
  const act=(...args)=>world.request('npc',request(...args));
  const start=inv.serialize();
  assert.equal(act('shore','gather').reason,'source_conflict');
  assert.deepEqual(inv.serialize(),start);
  available=true;
  assert.ok(act('shore','gather').ok);
  assert.equal(act('shore','gather').reason,'already_claimed');
  assert.equal(inv.getInventory('npc')[0].id,'bottle');
  inv.addItems('npc',[{id:'fiber',quantity:2}]);
  const craft=()=>act('bench','craft',{recipeId:'twist',quantity:1});
  assert.ok(act('bench','begin').ok);
  const before=inv.serialize();
  assert.equal(craft().reason,'MISSING_MATERIALS');
  assert.deepEqual(inv.serialize(),before);
  assert.ok(act('bin','deposit',{itemId:'fiber',quantity:2}).ok);
  assert.equal(act('bench','craft',{recipeId:'twist',quantity:2}).ok,false);
  const made=craft();
  assert.ok(made.ok,made.reason);
  assert.equal(world.authority.inspect('shop_1','tray').items[0].id,'cord');
  assert.ok(act('bench','leave').ok);
  assert.ok(act('switch','activate').ok);
  assert.equal(commits,3);
  assert.ok(world.bindings.coverage());
});

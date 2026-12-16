import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, PerspectiveCamera, Scene, Vector3 } from 'three';
import { connectAtomicWorld, captureServices, restoreServices } from '../src/app/SessionServices.js';
import { interiorIntents } from '../src/app/InteriorIntents.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { hostSpec, itemSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { grid, finish } from '../src/core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';
import { CIVIC_V3_SPECS, W01_STATIC_METADATA } from '../src/content/packs/buildings_civic/mastercraftPart1.js';

const shipyard = 'c1_civic_greyharbor_gantry_drydock_shipyard';
const [hoist] = W01_STATIC_METADATA[shipyard].kineticParts;
const point = ()=>new Vector3(0,0,1);
const intent = (portId,verb,hostId='inn')=>({hostId,portId,verb});
const light = intent('west','light'), reset = intent('lift','reset','dock');
const up = intent('lift','activate','dock');
const load = quantity=>({...intent('bin','deposit'),args:{itemId:'split_log',quantity}});
const receipt = (world,id)=>world.publicScene('hero').facilities.find(r=>r.portId===id);
const mesh = (row,kind)=>row.object3D.getObjectByName('hearth_'+kind);
const phases = world=>['west','east'].map(port=>receipt(world,port).hearth.phase);
const socket = (id,actionId)=>({...rackExample().rack.furnishingMeta.interactionSockets[0],id,actionId});
const port = (id,kind,extra={})=>({id,kind,socket:id,at:[0,0,0],...extra});

function inn() {
  const cells = grid(7,6,3,0.25);
  cells.box(0,0,0,6,5,2,0x824638);
  const survey = {dimX:7,dimY:6,dimZ:3,origin:[-0.875,0,-0.375],cellM:0.25,
    solid:(...p)=>!!cells.isSolid(...p)};
  const hearths = ['west','east'].map((portId,index)=>{
    const x = 1+index*4;
    cells.clearBox(x,0,1,x,5,1);
    cells.clearBox(x,0,2,x,0,2);
    const passageCells = Array.from({length:6},(_,y)=>[x,y,1]);
    const flue = {id:portId,passageCells,inlet:passageCells[0],outlet:passageCells[5],minWidthM:0.25};
    return {portId,flue,grid:survey,burnMs:index?2000:1000};
  });
  const entry = {id:'two_flues',buildVisual:()=>buildCraftAssetHandle('two_flues',cells),
    furnishingMeta:{interactionSockets:[socket('west','kindle'),socket('east','kindle'),socket('bin','store')]},
    atomicSpec:hostSpec(port('west','light'),port('east','light'),port('bin','fuel',{slots:2,accepts:['fuel']}))};
  return {entry,hearths,cells};
}

function clock(simMs=0) {
  return {simMs,tickId:1,dispose(){},serialize(){ return {version:1,simMs:this.simMs,tickId:1}; }};
}

function fixture(t) {
  const inventoryService = new InventoryService(), economyLedger = new EconomyLedger();
  const productionService = new ProductionService({inventoryService});
  const transactionCoordinator = new TransactionCoordinator({inventoryService,productionService,economyLedger});
  const ctrl = new InteriorFurnishingAndFurnitureInteraction({scene:new Scene()});
  const actors = ['hero','worker'].map(id=>({id,hp:10,floorId:0,position:point(),yaw:Math.PI}));
  for (const {id} of actors) inventoryService.ensureActor(id,id==='hero'?[{id:'split_log',quantity:4}]:[]);
  const packId = 'mill_fuel', assetId = 'log', itemId = 'split_log';
  const goods = {id:assetId,atomicSpec:itemSpec(['fuel']),buildVisual:()=>({object3D:new Group()})};
  const house = inn(), calls = [], policy = {access:true,transition:true,visible:true,quantity:1};
  const atomic = {packs:[{packId,entries:[goods]}],items:[{itemId,cardId:'hardwood',packId,assetId}],
    hasItem:id=>id===itemId,authorize:()=>policy.access,transition:()=>policy.transition,
    canSeeFacility:()=>policy.visible,
    readSource:()=>({fuel:{portId:'bin',itemId,quantity:policy.quantity}}),
    facilitiesFor:host=>host.entry===house.entry?{hearths:house.hearths}:policy.machine?.(host),
    onCommit:(cmd,events)=>calls.push({cmd,events})};
  const game = {inventoryService,economyLedger,productionService,transactionCoordinator,
    unifiedWorld:clock(),party:actors,interiorFurnitureController:ctrl,worldPorts:{atomic}};
  const world = connectAtomicWorld(game,ctrl);
  t.after(async()=>{
    game.atomicWorld?.dispose();
    await ctrl.dispose();
    for (const service of [transactionCoordinator,productionService,inventoryService,economyLedger])
      service.dispose();
  });
  function place(instanceId='inn',entry=house.entry) {
    const row = ctrl.placeFurnitureInstance({instanceId,entry});
    assert.equal(row.atomicError,null);
    return row;
  }
  function tick(simMs,frame) {
    game.unifiedWorld.simMs = simMs;
    return game.atomicWorld.updateFacilities(frame);
  }
  function restore(save) {
    restoreServices(game,JSON.parse(JSON.stringify(save)));
    game.unifiedWorld = clock(game.pendingUnifiedWorld.simMs);
    return connectAtomicWorld(game,ctrl);
  }
  return {world,game,ctrl,place,policy,house,calls,tick,restore,inv:inventoryService,
    stock:()=>game.atomicWorld.authority.inspect('inn','bin').items[0]?.quantity??0};
}

test('one fuel debit lights one surveyed flue, contention and retries cannot extend its deadline',t=>{
  const {world,place,house,stock,game,ctrl,inv,tick,calls} = fixture(t);
  const row = place();
  assert.deepEqual(phases(world),['cold','cold']);
  assert.equal(world.request('hero',light).reason,'no_fuel');
  assert.ok(world.request('hero',load(3)).ok);
  assert.equal(mesh(row,'flame').count,0);
  const command = {...light,actorId:'hero',commandId:'match',sequence:2,expectedRevision:inv.getRevision()};
  house.cells.set(1,4,1,0x545454);
  assert.equal(world.execute(command).reason,'transition_blocked');
  assert.equal(stock(),3);
  house.cells.clearBox(1,4,1,1,4,1);
  const lit = world.execute(command);
  assert.ok(lit.ok,lit.reason);
  assert.deepEqual(lit.events.map(e=>e.type),['facility.changed']);
  assert.equal(world.execute({...command,actorId:'worker',sequence:1}).reason,'stale');
  assert.ok(world.execute(command).replay);
  assert.deepEqual(world.request('worker',light).events,[]);
  assert.equal(stock(),2);
  assert.deepEqual(phases(world),['flame','cold']);
  assert.equal(interiorIntents(game,game.party[0],ctrl).winner.intentId,'extinguish');
  assert.deepEqual(receipt(world,'west').hearth.smokeAt,[-0.5,1.375,0]);
  assert.ok(mesh(row,'smoke').count>0);
  assert.ok(mesh(row,'flame').count>0);
  assert.equal(mesh(row,'smoke').instanceMatrix.array[13],1.375);
  assert.ok(world.request('worker',intent('east','light')).ok);
  assert.deepEqual(phases(world),['flame','flame']);
  const revision = inv.getRevision();
  tick(999,{budget:0});
  assert.equal(mesh(row,'flame').count,0);
  assert.equal(world.facility.active('inn','west'),true);
  const [off] = tick(1000);
  assert.equal(off.payload.verb,'extinguish');
  assert.equal(off.actorId,null);
  assert.deepEqual(tick(1000),[]);
  assert.equal(calls.filter(c=>c.cmd===null).length,1);
  assert.deepEqual(phases(world),['embers','flame']);
  assert.equal(world.facility.active('inn','west'),false);
  assert.equal(receipt(world,'west').hearth.revision,2);
  assert.equal(inv.getRevision(),revision);
  assert.equal(stock(),1);
  assert.ok(world.request('hero',light).ok);
  assert.equal(stock(),0);
  assert.equal(receipt(world,'west').hearth.revision,3);
  assert.equal(tick(1e8).length,2);
  assert.deepEqual(phases(world),['cold','cold']);
  assert.equal(mesh(row,'ember').count,0);
});

test('bad duration rolls back a real debit and receipt, a valid retry can use that command',t=>{
  const {world,place,house,policy,inv,stock,ctrl} = fixture(t);
  house.hearths[0].burnMs = Number.MAX_SAFE_INTEGER;
  policy.quantity = 2;
  place();
  assert.ok(world.request('hero',load(2)).ok);
  const before = inv.serialize();
  const cmd = {...light,commandId:'retry',actorId:'hero',sequence:2,expectedRevision:inv.getRevision()};
  assert.equal(world.execute(cmd).reason,'invalid_duration');
  assert.equal(stock(),2);
  assert.deepEqual(inv.serialize(),before);
  assert.deepEqual(world.facility.serialize().enabled,[]);
  assert.equal(world.lease.current('hero'),null);
  house.hearths[0].burnMs = 1000;
  ctrl.bindAtomicFurniture(ctrl.getPlacedFurniture('inn'));
  assert.ok(world.execute(cmd).ok);
  assert.equal(stock(),0);
  assert.equal(world.facility.serialize().hearths[0].remainingMs,2000);
});

test('save, stream release and re-entry preserve deadlines and cold ash without recreating stock',async t=>{
  const {world,place,game,ctrl,inv,tick,restore,stock} = fixture(t);
  const row = place();
  assert.ok(world.request('hero',load(2)).ok);
  assert.ok(world.request('hero',light).ok);
  tick(350);
  const save = captureServices(game);
  assert.equal(save.atomicWorld.facility.hearths[0].remainingMs,650);
  const before = inv.serialize();
  for (const corrupt of [
    s=>s.enabled.length=0,
    s=>s.hearths[0].remainingMs++,
    s=>s.hearths.push({...s.hearths[0]}),
    s=>s.hearths[0].portId='east',
  ]) {
    const copy = structuredClone(save);
    corrupt(copy.atomicWorld.facility);
    assert.throws(()=>restore(copy),/restore rejected/);
    assert.equal(game.atomicWorld,world);
    assert.deepEqual(inv.serialize(),before);
  }
  let released = 0;
  const original = mesh(row,'smoke');
  original.geometry.addEventListener('dispose',()=>released++);
  original.material.addEventListener('dispose',()=>released++);
  await ctrl.removeFurnitureInstance('inn');
  assert.equal(original.parent,null);
  assert.equal(released,2);
  const next = restore(save);
  const again = place();
  assert.equal(stock(),1);
  assert.ok(mesh(again,'flame').count>0);
  await ctrl.removeFurnitureInstance('inn');
  assert.equal(tick(1500).length,1);
  assert.equal(tick(1500).length,0);
  assert.deepEqual(next.facility.serialize().enabled,[]);
  const ash = captureServices(game);
  const loaded = restore(ash);
  const cold = place();
  assert.equal(receipt(loaded,'west').hearth.heat,0.5);
  assert.ok(mesh(cold,'ember').count>0);
  assert.equal(mesh(cold,'smoke').count,0);
  tick(2000);
  assert.equal(mesh(cold,'ember').count,0);
  assert.equal(stock(),1);
  assert.ok(loaded.request('hero',light).ok);
  tick(2100);
  assert.ok(loaded.request('hero',intent('west','extinguish')).ok);
  assert.equal(stock(),0);
  assert.deepEqual(tick(10000),[]);
  assert.equal(loaded.request('hero',light).reason,'no_fuel');
});

test('an old enabled light cannot manufacture heat or a fuel receipt when upgraded to a hearth',t=>{
  const {world,place,game,restore,stock} = fixture(t);
  place();
  assert.ok(world.request('hero',load(1)).ok);
  const save = captureServices(game);
  save.atomicWorld.facility.enabled.push(['inn','west','light'],['tower','lamp','light']);
  const next = restore(save);
  assert.equal(next.facility.active('tower','lamp'),true);
  assert.equal(next.facility.active('inn','west'),false);
  assert.equal(receipt(next,'west').hearth.phase,'cold');
  assert.equal(stock(),1);
  assert.ok(next.request('worker',light).ok);
  assert.equal(stock(),0);
});

test('quality, world wind, parent rotation and visibility affect particles only',t=>{
  const {world,place,game,inv,tick} = fixture(t);
  const camera = new PerspectiveCamera();
  let tier = 'high', speed = 3;
  game.renderer3d = {camera,getRenderQualityTier:()=>tier};
  game.worldDirector = {seed:'inn-valley',chunkStreamer:{microFoliage:{
    plantFrame:()=>({wind:[speed,0,0]}),
  }}};
  const row = place();
  assert.ok(world.request('hero',load(1)).ok);
  assert.ok(world.request('hero',light).ok);
  row.object3D.rotation.y = Math.PI/2;
  row.object3D.scale.set(1.5,1,2);
  const revision = inv.getRevision();
  const smoke = mesh(row,'smoke');
  tick(250);
  const high = smoke.count;
  const matrices = ()=>Array.from(smoke.instanceMatrix.array.slice(0,16*smoke.count));
  const first = matrices();
  tick(250);
  assert.deepEqual(matrices(),first);
  speed = -3;
  tick(250);
  const moved = matrices();
  assert.deepEqual(moved.slice(12,15),first.slice(12,15));
  assert.ok(moved[30]<first[30]);
  tier = 'low';
  tick(250);
  assert.ok(smoke.count>0 && smoke.count<high);
  camera.position.z = 1e4;
  tick(250);
  assert.equal(smoke.count,0);
  assert.equal(world.facility.active('inn','west'),true);
  assert.equal(inv.getRevision(),revision);
  assert.equal(tick(1000).length,1);
});

// The existing drydock supplies actual movable geometry, pivot, axis and stroke.
// The control socket, load and restricted crossing are fixture-only additions.
function dock(fixture) {
  const {policy,place} = fixture;
  const entry = {id:shipyard,kineticParts:[hoist],
    furnishingMeta:{interactionSockets:[socket('lift','ship_steer_wheel')]},
    atomicSpec:hostSpec(port('lift','control',{node:hoist.node})),
    buildVisual:()=>CIVIC_V3_SPECS[shipyard].build(shipyard,{lodLevel:0})};
  const pivot = new Vector3(...hoist.pivot);
  const load = new Vector3(pivot.x-2,1.25,pivot.z);
  const crossing = load.clone().sub(pivot).applyAxisAngle(new Vector3(...hoist.axis),hoist.amplitude/2).add(pivot);
  const bindings = new Map();
  let probes = 0;
  policy.machine = host=>{
    const box = host.root.getObjectByName(hoist.node).geometry.boundingBox;
    const bounds = [
      {id:'hoist',min:box.min.toArray(),max:box.max.toArray()},
      {id:'load',min:load.clone().addScalar(-0.05).toArray(),max:load.clone().addScalar(0.05).toArray()},
    ];
    bindings.set(host.id,host.binding);
    return {actuators:[{portId:'lift',bounds,blocked:({min,max})=>{
      probes++;
      return policy.obstructed===true &&
        crossing.toArray().every((n,i)=>n+0.04>=min[i] && n-0.04<=max[i]);
    }}]};
  };
  return {place:(id='dock')=>place(id,entry),probes:()=>probes,
    target:(id='dock')=>bindings.get(id).nodes.get(hoist.node).target};
}

test('the physical hoist rejects either obstructed stroke, survives reload and never transfers cargo',async t=>{
  const f = fixture(t);
  const {world,game,ctrl,policy,inv,restore} = f;
  const crane = dock(f);
  const row = crane.place();
  crane.place('second');
  const before = inv.serialize();
  policy.access = false;
  assert.equal(world.request('hero',up).reason,'denied');
  policy.access = true;
  policy.transition = false;
  assert.equal(world.request('hero',up).reason,'transition_blocked');
  assert.equal(crane.probes(),0);
  policy.transition = true;
  policy.obstructed = true;
  assert.equal(world.request('hero',up).reason,'transition_blocked');
  assert.ok(crane.probes()>1);
  assert.equal(crane.target(),0);
  policy.obstructed = false;
  const binding = row.atomicHost.binding;
  const setOpen = binding.setOpen;
  let failOnce = true;
  binding.setOpen = (node,active)=>{
    setOpen(node,active);
    if (failOnce) { failOnce = false; throw Error('Lost display'); }
  };
  const result = world.request('hero',up);
  assert.ok(result.ok,result.reason);
  assert.equal(crane.target(),0);
  assert.equal(world.facility.active('dock','lift'),true);
  const checked = crane.probes();
  f.tick(1);
  assert.equal(crane.probes(),checked);
  assert.equal(crane.target(),1);
  assert.equal(crane.target('second'),0);
  assert.equal(interiorIntents(game,game.party[0],ctrl).winner.intentId,'reset');
  ctrl.featureDriver.update(1,12,point());
  assert.ok(row.object3D.getObjectByName(hoist.node).quaternion.y>0);
  const save = captureServices(game);
  assert.equal(receipt(world,'lift').revision,1);
  await ctrl.removeFurnitureInstance('dock');
  assert.equal(row.atomicHost.binding.nodes.size,0);
  await ctrl.removeFurnitureInstance('second');
  const next = restore(save);
  crane.place();
  assert.equal(crane.target(),1);
  policy.obstructed = true;
  assert.equal(next.request('worker',reset).reason,'transition_blocked');
  assert.equal(crane.target(),1);
  policy.obstructed = false;
  assert.ok(next.request('worker',reset).ok);
  assert.equal(crane.target(),0);
  assert.equal(receipt(next,'lift').revision,2);
  assert.deepEqual(inv.serialize(),before);
});

function member(t,routes,id,actorId,f) {
  const transport = {impairment:{},state:'HANDSHAKING',
    onMessage(fn){ routes.set(id,fn); return ()=>routes.delete(id); },
    onTransportReconnected(){},notifySessionPhase(s){ this.state=s; },getMetrics(){ return {}; },
    send(packet,{targetPeerId}={}) {
      for (const [peer,fn] of routes) if (peer!==id && (!targetPeerId || targetPeerId==='*' || targetPeerId===peer))
        queueMicrotask(()=>fn(structuredClone({...packet,fromPeerId:id})));
      return 1;
    }};
  const session = new HostAuthoritativeSession({transport,localPeerId:id,localActorId:actorId,
    inventoryService:f.inv,getAtomicWorld:()=>f.game.atomicWorld,externalServicesOwnedByCaller:true});
  f.game.multiplayerRuntime = {session};
  t.after(()=>session.dispose());
  return session;
}

const flush = ()=>new Promise(resolve=>setImmediate(resolve));

test('two room peers replay only public facility facts, including idle expiry and visibility loss',async t=>{
  const server = fixture(t), client = fixture(t), routes = new Map();
  const crane = dock(server), replica = dock(client);
  const host = member(t,routes,'p1','hero',server), guest = member(t,routes,'p2','friend',client);
  await host.joinRoom('ferry',{role:'host',initialPosition:point()});
  server.place();
  crane.place();
  const deposit = await server.world.request('hero',load(2));
  assert.ok(deposit.ok,JSON.stringify(deposit));
  await guest.joinRoom('ferry',{role:'client',hostPeerId:'p1',initialPosition:point()});
  connectAtomicWorld(client.game,client.ctrl);
  let copy = client.place();
  replica.place();
  const send = (commandId,action)=>guest.submitCommand('interaction/port',action,{commandId});
  const fire = await send('spark',light);
  assert.ok(fire.ok,JSON.stringify(fire));
  assert.equal((await send('spark',light)).idempotentReplay,true);
  assert.equal(server.stock(),1);
  assert.equal(client.world.facility.active('inn','west'),true);
  assert.ok(mesh(copy,'flame').count>0);
  assert.equal(client.inv.hasActor(server.world.authority.inspect('inn','bin').owner),false);
  assert.equal(client.world.facility.serialize().hearths,undefined);
  assert.deepEqual(client.tick(5000),[]);
  assert.ok(mesh(copy,'flame').count>0);
  const oldBatch = mesh(copy,'flame');
  await client.ctrl.removeFurnitureInstance('inn');
  assert.equal(oldBatch.parent,null);
  copy = client.place();
  assert.ok(mesh(copy,'flame').count>0);
  assert.equal(server.stock(),1);
  assert.ok((await send('lift',up)).ok);
  assert.equal(crane.target(),1);
  assert.equal(replica.target(),1);
  const old = structuredClone(guest.portScene);
  assert.doesNotMatch(JSON.stringify([old,fire]),/split_log|port\/fuel|fuel_consumed|burnMs|untilMs|lastChangeId/);
  assert.ok((await send('lower',reset)).ok);
  assert.equal(replica.target(),0);
  assert.equal(server.tick(1000).length,1);
  await flush();
  assert.equal(mesh(copy,'flame').count,0);
  assert.ok(mesh(copy,'ember').count>0);
  assert.equal(client.world.facility.active('inn','west'),false);
  client.world.receiveScene(old);
  assert.equal(replica.target(),0);
  assert.equal(mesh(copy,'flame').count,0);
  assert.equal((await send('spark',light)).idempotentReplay,true);
  assert.equal(server.stock(),1);
  assert.ok((await send('raise',up)).ok);
  assert.equal(replica.target(),1);
  server.policy.visible = false;
  server.tick(1300);
  await flush();
  assert.deepEqual(guest.portScene.facilities,[]);
  assert.equal(replica.target(),0);
  assert.equal(mesh(copy,'ember').count,0);
  assert.equal((await send('hidden',reset)).ok,false);
  assert.equal(crane.target(),1);
  server.policy.visible = true;
  server.tick(2000);
  await flush();
  assert.equal(replica.target(),1);
  assert.equal(mesh(copy,'ember').count,0);
  await guest.leaveRoom();
  connectAtomicWorld(client.game,client.ctrl);
  assert.equal(client.world.facility.active('dock','lift'),false);
  assert.deepEqual(client.world.facility.serialize().enabled,[]);
  await host.leaveRoom();
});

test('authored hearth route accepts gathered timber as stock, F deposits before lighting',async t=>{
  const {game,ctrl,house,place,inv}=fixture(t);
  game.atomicWorld.dispose();
  game.atomicWorld=null;
  game.worldPorts.atomic={};
  const fuel={portId:'bin',itemId:'raw_timber_logs',quantity:1};
  house.entry.facilities={hearths:house.hearths.map(({portId,flue,burnMs})=>({portId,flue,burnMs,fuel}))};
  house.entry.buildVisual=ctx=>finish(house.entry.id,house.cells,ctx);
  const world=connectAtomicWorld(game,ctrl);
  const hero=game.party[0];
  inv.addItems('hero',[{id:fuel.itemId,quantity:1}]);
  const sockets=house.entry.furnishingMeta.interactionSockets;
  for (const socket of sockets) {
    const x=socket.id==='bin'?0:4;
    for (const key of ['approachLocal','contactLocal','exitLocal'])
      socket[key]={...socket[key],position:{x,y:0,z:0}};
  }
  place();
  const prompt=()=>interiorIntents(game,hero,ctrl).winner;
  assert.equal(prompt().intentId,'stoke');
  assert.equal(world.hosts.get('inn').host.facilities.hearths[0].grid.solid(1,3,1),false);
  assert.ok(prompt().run().ok);
  assert.equal(world.authority.inspect('inn','bin').items[0].id,fuel.itemId);
  assert.deepEqual(phases(world),['cold','cold']);
  hero.position.x=4;
  assert.equal(prompt().intentId,'light');
  assert.ok(prompt().run().ok);
  assert.deepEqual(world.authority.inspect('inn','bin').items,[]);
  assert.equal(phases(world).filter(s=>s==='flame').length,1);
});

test('outdoor prototype measures a capped flue and cannot spend the last log through it',async t=>{
  const {PackWorldHydrator}=await import('../src/world/PackWorldHydrator.js');
  const {world,game,ctrl,house}=fixture(t);
  world.facility.facilitiesFor=undefined;
  const {entry,cells,hearths}=house;
  for (const s of entry.furnishingMeta.interactionSockets)
    s.actionId=s.id==='bin'?'carry_heavy_crate':'warm_hands_by_fire';
  const {portId,flue,burnMs}=hearths[0];
  entry.facilities={hearths:[{portId,flue,burnMs}]};
  entry.buildVisual=ctx=>finish(entry.id,cells,ctx);
  cells.set(...flue.outlet,0x334455);
  const hydrator=new PackWorldHydrator({scene:new Scene(),packLoader:{loadPack:async()=>({entries:[entry]})}});
  t.after(()=>hydrator.dispose());
  game.worldDirector={packWorldHydrator:hydrator};
  connectAtomicWorld(game,ctrl);
  await hydrator._ensurePackLoaded('estate');
  const root=hydrator.cloneLoadedAsset('estate',entry.id);
  root.userData.placementId='west';
  const group=new Group(), releases=[];
  group.add(root);
  hydrator.assetRuntime.mount({group,zoneKey:'yard',scope:{trackDisposable:f=>releases.push(f)}});
  const hostId=[...world.hosts.keys()][0];
  assert.ok(hostId,world.lastProjectionError);
  const {grid}=world.hosts.get(hostId).host.facilities.hearths[0];
  assert.equal(grid.solid(...flue.outlet),true);
  assert.equal(grid.solid(6,5,2),undefined);
  assert.ok(world.request('hero',{...load(1),hostId}).ok);
  assert.equal(world.request('hero',{...light,hostId}).reason,'transition_blocked');
  assert.equal(world.authority.inspect(hostId,'bin').items[0].quantity,1);
  for (const release of releases.reverse()) release();
  assert.equal(world.hosts.size,0);
});

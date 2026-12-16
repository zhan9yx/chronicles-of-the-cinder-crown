import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Matrix4, Scene, Vector3, ShaderLib } from 'three';
import { createFiveStateInputRouter } from '../src/input/InputRouter.js';
import { PC_INPUT_STATES } from '../src/input/InputContextStack.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { TransactionCoordinator, EconomyLedger, ProductionService } from '../src/domain/economy/index.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { ALL_ITEMS_CATALOG } from '../src/rules/UnifiedRulesAndNarrativeBridge.js';
import { captureServices, connectAtomicWorld, restoreServices } from '../src/app/SessionServices.js';
import { connectInteriorRuntime, interactWithInterior } from '../src/app/InteriorFurnishingRuntimeAdapter.js';
import { nearbyIntent } from '../src/app/InteriorIntents.js';
import { evaluateLayer3WaterSurfaceWaveAt } from '../src/world/InstancedMicroFoliage3D.js';
import { UnifiedOpenWorldDirector } from '../src/world/UnifiedOpenWorldDirector.js';
import { buildPlant } from '../src/world/botany/PlantStand.js';

const soil=(x,z)=>({groundY:0,normal:[0,1,0],material:x<4?'clay':'loam',waterY:null});
const place=(species,x=4,z=4,yaw=0)=>({regionId:'0,0',placementId:species,species,at:[x,10,z],yaw});
const physical={radius:.3,height:1.8};
function chunk(cx=0,cz=0) { return {cx,cz}; }
function play(t,{placements,seed='plant-hill',sample=soil,atomic,worldId='orchard'}={}) {
  const scene=new Scene(),rootGroup=new Group();
  scene.add(rootGroup);
  const inventoryService=new InventoryService({itemCatalog:ALL_ITEMS_CATALOG});
  const productionService=new ProductionService({inventoryService});
  const economyLedger=new EconomyLedger();
  const transactionCoordinator=new TransactionCoordinator({inventoryService,productionService,economyLedger});
  const party=['hero','friend'].map(id=>({id,hp:20,position:new Vector3(4,0,5),floorId:0,domainId:0,yaw:Math.PI}));
  for (const p of party) inventoryService.ensureActor(p.id,[]);
  const hero=party[0];
  const loadedChunks=new Map([['0,0',chunk()]]);
  const frame={seconds:0,wind:[2,0,1]};
  const chunkStreamer={rootGroup,loadedChunks,microFoliage:{group:rootGroup,plantFrame:()=>frame}};
  const worldDirector={seed,chunkStreamer,samplePlantTerrain:sample};
  const game={party,seed,activeWorldId:worldId,renderer3d:{scene},spatialWorld:new SpatialWorld(),worldDirector,
    inventoryService,productionService,transactionCoordinator,economyLedger,
    worldPorts:{plants:{placements},atomic},pendingUnifiedWorld:{version:1,simMs:0}};
  connectInteriorRuntime(game,worldId,seed,true);
  const connect=()=>connectAtomicWorld(game,game.interiorFurnitureController);
  const update=(underground=false)=>connect().plants.update(hero,underground);
  const world=connect();
  update();
  t.after(async()=>{
    game.atomicWorld?.dispose();
    await game.interiorFurnitureController.dispose();
    game.spatialWorld.dispose();
    for (const s of [transactionCoordinator,economyLedger,productionService,inventoryService]) s.dispose();
  });
  return {game,hero,world,frame,rootGroup,loadedChunks,update,inv:inventoryService,connect};
}

test('one region batch uses the fitted stems for contact, wind, growth and the real movement query',t=>{
  const sample=(x,z)=>({...soil(x,z),groundY:(x-4)*.05,waterY:z>9?.2:null});
  const placements=[place('bramble'),place('maple',8,4),place('lily',4,12),place('cattail',7,12),
    place('log',10,7,.33),place('stump',12,3),place('spruce',13,7),place('yarrow',1,2)];
  const {game,world,frame,hero,rootGroup,update}=play(t,{placements,sample});
  const plants=world.plants;
  assert.equal(plants.rows.size,8,JSON.stringify(plants.lastFinding));
  const byKind=Object.fromEntries([...plants.rows.values()].map(r=>[r.plant.species,r.plant]));
  const mesh=plants.batch.mesh;
  assert.equal(rootGroup.children.length,1);
  assert.ok(mesh.isInstancedMesh && mesh.count>100);
  assert.equal(mesh.geometry.attributes.aPlantWind.itemSize,4);
  const shader={uniforms:{},vertexShader:ShaderLib.lambert.vertexShader};
  mesh.material.onBeforeCompile(shader);
  assert.match(shader.vertexShader,/plantWorld.xyz \+= plantWindOffset/);
  assert.doesNotMatch(shader.vertexShader,/#include <project_vertex>/);
  const {maple,lily,log}=byKind;
  const root=maple.permanent.segments.find(s=>s.id==='root:0');
  assert.deepEqual(root.to,maple.fit.contacts[0].local);
  assert.deepEqual(maple.wind.offset(root.to,frame),[0,0,0]);
  const start=log.permanent.segments[0].from;
  assert.ok(Math.abs(start[1]-log.habit.heightM/2-log.fit.contacts[0].deltaY)<1e-7);
  const stalk=lily.permanent.segments[0];
  assert.deepEqual(stalk.from,lily.fit.contacts[0].local);
  assert.equal(stalk.to[1],0);
  const p=new Vector3(8,.2,4);
  assert.equal(game.spatialWorld.checkCapsuleOverlap(p,physical).overlapping,true);
  assert.equal(game.spatialWorld.checkCapsuleOverlap(new Vector3(7,.15,12),physical).overlapping,false);
  hero.position.set(4,0,4);
  assert.equal(plants.speedScale(hero),.6);
  hero.position.set(4,0,6);
  assert.equal(plants.speedScale(hero),1);
  frame.seconds=3.75;
  update();
  const wave=evaluateLayer3WaterSurfaceWaveAt(4,12,.2,3.75,{depthM:.2});
  assert.ok(Math.abs(lily.wind.offset(stalk.to)[1]-(wave.lilyAnchorY-.2))<1e-6);
  assert.deepEqual(lily.wind.offset(stalk.from),[0,0,0]);
  assert.equal(shader.uniforms.uPlantSeconds.value,frame.seconds);
  const before=mesh.count;
  hero.position.set(31,0,26);
  update();
  assert.ok(mesh.count<before);
  assert.equal(game.spatialWorld.checkCapsuleOverlap(p,physical).overlapping,true);
  update(true);
  assert.equal(rootGroup.children.length,0);
  assert.equal(game.spatialWorld.checkCapsuleOverlap(p,physical).overlapping,false);
  assert.equal(world.hosts.size,0);
  assert.equal(world.controller.socketRegistry.getEntitySockets(maple.id).length,0);
});

test('the prompt, actual input, inventory and one host receipt agree across save, unload and regrowth',t=>{
  const {game,hero,world,inv,loadedChunks,connect,update}=play(t,{placements:[place('bramble')]});
  game.inputRouter=createFiveStateInputRouter({now:()=>0});
  t.after(()=>game.inputRouter.dispose());
  game.inputRouter.stack.pushStateContext(PC_INPUT_STATES.EXPLORATION,{handle:()=>true});
  const pick=world.plants.nearest(hero);
  assert.equal(nearbyIntent(game,hero).raw.targetId,pick.socketId);
  const before=hero.position.clone();
  assert.ok(interactWithInterior(game));
  assert.deepEqual(hero.position,before);
  assert.equal(inv.getInventory('hero')[0].id,'sweet_forest_berry');
  assert.equal(world.request('friend',pick.intent).ok,false);
  assert.equal(world.plants.nearest(hero),null);
  assert.equal(world.controller.socketRegistry.getActiveCount(),0);
  const save=JSON.parse(JSON.stringify(captureServices(game)));
  assert.equal(save.atomicWorld.plants.sites.length,1);
  assert.equal(save.atomicWorld.resources.claimed.length,1);
  assert.doesNotMatch(JSON.stringify(save.atomicWorld.plants),/position|segments|branches|matrix/);
  loadedChunks.clear();
  update();
  assert.equal(world.hosts.size,0);
  assert.deepEqual(captureServices(game).atomicWorld.plants,save.atomicWorld.plants);
  restoreServices(game,save);
  const restored=connect();
  loadedChunks.set('0,0',chunk());
  update();
  assert.equal(restored.plants.nearest(hero),null);
  loadedChunks.clear();
  update();
  game.pendingUnifiedWorld.simMs=7200001;
  loadedChunks.set('0,0',chunk());
  update();
  assert.deepEqual(restored.plants.nearest(hero),pick);
  assert.equal(restored.request('friend',pick.intent).ok,true);
  assert.equal(inv.getInventory('friend')[0].id,'sweet_forest_berry');
  assert.equal(restored.serialize().resources.claimed.length,2);
  assert.equal(restored.serialize().plants.sites[0].source.sites[0].generation,1);
});

test('cutting uses the same authority with replay, distance checks and a rollback-safe final harvest',t=>{
  const {game,hero,world,inv,update}=play(t,{placements:[place('log')]});
  const {intent}=world.plants.nearest(hero);
  const cmd={...intent,actorId:'hero',commandId:'pick_1',sequence:1,expectedRevision:inv.getRevision()};
  hero.position.z=12;
  assert.equal(world.execute(cmd).ok,false);
  hero.position.z=5;
  assert.equal(world.execute(cmd).ok,true);
  assert.equal(world.execute(cmd).replay,true);
  assert.equal(inv.getInventory('hero').length,0);
  inv.configureActor('hero',{maxSlots:1});
  inv.addItems('hero',[{id:'herb_yarrow_styptic',quantity:1}]);
  const before=captureServices(game);
  assert.equal(world.request('hero',intent).ok,false);
  assert.deepEqual(captureServices(game),before);
  restoreServices(game,before);
  update();
  const next=game.atomicWorld;
  assert.equal(next.plants.publicScene().rows[0][1],'cut');
  assert.equal(next.request('friend',intent).ok,true);
  assert.equal(inv.getInventory('friend')[0].id,'raw_timber_logs');
  update();
  assert.equal(next.plants.batch.mesh.visible,false);
  assert.equal(game.spatialWorld.checkCapsuleOverlap(new Vector3(4,0,4),physical).overlapping,false);
  assert.equal(next.request('hero',intent).ok,false);
});

test('unbound, hidden or unsuitable plants cannot mint an item, and malformed saves leave the live world intact',t=>{
  const f=play(t,{placements:[place('yarrow'),place('lily',7,7)],atomic:{hasItem:()=>false}});
  assert.equal(f.world.plants.rows.size,1);
  assert.equal(f.world.plants.lastFinding.reason,'no_water');
  assert.equal(f.world.plants.nearest(f.hero),null);
  assert.equal(f.world.hosts.size,0);
  const {game,hero,world,inv,update}=play(t,{placements:[place('yarrow')]});
  const old=captureServices(game);
  delete old.atomicWorld.plants;
  restoreServices(game,old);
  update();
  assert.ok(interactWithInterior(game));
  const current=game.atomicWorld;
  assert.notEqual(current,world);
  const good=captureServices(game);
  for (const breakSave of [p=>p.sites.push(p.sites[0]),p=>p.sites[0].source.sites[0].remaining=9,
    p=>p.version++,p=>p.seedKey='wrong-world',p=>p.sites.length=0]) {
    const bad=structuredClone(good);
    breakSave(bad.atomicWorld.plants);
    assert.throws(()=>restoreServices(game,bad),/restore rejected/);
    assert.equal(current,game.atomicWorld);
    assert.equal(inv.getInventory(hero.id)[0].id,'herb_yarrow_styptic');
  }
  for (const claims of [[],good.atomicWorld.resources.claimed.map(id=>id.replace('/0/1','/1/1'))]) {
    const bad=structuredClone(good);
    bad.atomicWorld.resources.claimed=claims;
    assert.throws(()=>restoreServices(game,bad),/restore rejected/);
    assert.equal(current,game.atomicWorld);
  }
});

test('marsh pollen needs two actions and dynamic arena clearing removes the live source',t=>{
  const sample=(x,z)=>({...soil(x,z),waterY:.15});
  const {game,hero,world,update,inv}=play(t,{placements:[place('cattail')],sample});
  const micro=game.worldDirector.chunkStreamer.microFoliage;
  const pick=world.plants.nearest(hero);
  assert.ok(pick);
  assert.equal(world.request('hero',pick.intent).ok,true);
  assert.deepEqual(inv.getInventory('hero'),[]);
  update();
  const cut=world.plants.batch.mesh.count;
  micro.dynamicArenaExclusionZones=[{x:4,z:4}];
  micro.isInsideExclusionZone=(x,z)=>micro.dynamicArenaExclusionZones.some(p=>p.x===x && p.z===z);
  update();
  assert.equal(world.plants.rows.size,0);
  assert.equal(world.request('hero',pick.intent).ok,false);
  micro.dynamicArenaExclusionZones.length=0;
  update();
  assert.equal(world.plants.batch.mesh.count,cut);
  assert.equal(world.request('hero',pick.intent).ok,true);
  assert.equal(inv.getInventory('hero')[0].id,'bog_reed_pollen_dust');
  update();
  assert.equal(world.plants.batch.mesh.visible,false);
  game.pendingUnifiedWorld.simMs+=3600000;
  update();
  assert.ok(world.plants.batch.mesh.count>cut);
});

test('harvesting resin only removes the drops. Felling a maple removes its solid trunk',t=>{
  for (const [species,hits,item] of [['spruce',1,'herb_pine_resin_amber'],['maple',3,'raw_timber_logs']]) {
    const {game,hero,world,update,inv}=play(t,{placements:[place(species)]});
    const trunk=()=>game.spatialWorld.checkCapsuleOverlap(new Vector3(4,0,4),physical).overlapping;
    const pick=world.plants.nearest(hero);
    const fullCount=world.plants.batch.mesh.count;
    assert.ok(pick);
    assert.ok(trunk());
    for (let i=0;i<hits;i++) {
      assert.equal(world.request('hero',pick.intent).ok,true);
      update();
      if (i<hits-1) {
        assert.equal(inv.getInventory('hero').length,0);
        assert.ok(trunk());
      }
    }
    assert.equal(inv.getInventory('hero')[0].id,item);
    assert.equal(world.plants.nearest(hero),null);
    assert.equal(trunk(),species==='spruce');
    assert.equal(world.plants.batch.mesh.visible,species==='spruce');
    assert.ok(world.plants.batch.mesh.count<fullCount);
  }
});

test('a hollow log retains a continuous ring through all joints on sloping ground',t=>{
  const sample=(x,z)=>({...soil(x,z),groundY:(x-4)*.1});
  const {world}=play(t,{placements:[place('log')],sample});
  const {plant}=world.plants.rows.values().next().value;
  const mesh=world.plants.batch.mesh;
  const inverse=Array.from({length:mesh.count},(_,i)=>{
    const m=new Matrix4();
    mesh.getMatrixAt(i,m);
    return m.invert();
  });
  const local=new Vector3();
  const filled=p=>inverse.some(m=>{
    local.copy(p).applyMatrix4(m);
    return Math.max(Math.abs(local.x),Math.abs(local.y),Math.abs(local.z))<=.5;
  });
  const base=new Vector3().fromArray(plant.fit.at);
  for (const s of plant.permanent.segments.filter(s=>s.id.startsWith('wood:'))) {
    const a=new Vector3().fromArray(s.from).add(base);
    const b=new Vector3().fromArray(s.to).add(base);
    const vertical=new Vector3().crossVectors(new Vector3(0,0,1),b.clone().sub(a)).normalize();
    for (const t of [0,.5,1]) {
      const center=a.clone().lerp(b,t);
      assert.equal(filled(center),false);
      for (let i=0;i<64;i++) {
        const rad=i*Math.PI/32;
        const p=center.clone().addScaledVector(vertical,Math.cos(rad)*.78*s.radiusM);
        p.z+=Math.sin(rad)*.78*s.radiusM;
        assert.ok(filled(p),s.id+' '+t+' '+i);
      }
    }
  }
});

test('an open-grown spruce can keep low boughs while a shaded crown admits a standing adult',()=>{
  const survey=(placementId,age,competition)=>{
    const plant=buildPlant('CINDER-7042-GORGE','world',
      {...place('spruce',0,0),placementId,age,habitat:{competition}},soil);
    const spatial=new SpatialWorld();
    try {
      for (const c of plant.shape.colliders) spatial.registerCollider(c);
      let blocked=0,clearance=Infinity;
      for (let i=0;i<32;i++) {
        const x=Math.sin(i*Math.PI/16)*1.5,z=Math.cos(i*Math.PI/16)*1.5;
        if (spatial.checkCapsuleOverlap({x,y:0,z},physical).overlapping) blocked++;
        const hit=spatial.raycast({x,y:.4,z},{x:0,y:1,z:0},16);
        if (hit) clearance=Math.min(clearance,hit.distance+.4);
      }
      return {height:plant.habit.heightM,blocked,clearance};
    } finally { spatial.dispose(); }
  };
  const young=survey('pine0',0,0),open=survey('pine13',1,0),shaded=survey('pine23',1,.97);
  assert.ok(young.height<open.height && young.height<shaded.height);
  assert.ok(open.blocked>0 && open.blocked<32 && open.clearance<physical.height);
  assert.ok(shaded.blocked===0 && shaded.clearance>physical.height && Number.isFinite(shaded.clearance));
});

test('a streamed forest chunk supports every root and reloads its harvested crop without a second payout',t=>{
  const seed='CINDER-7042-GORGE';
  const {game,hero,world,update,inv}=play(t,{seed});
  const director=new UnifiedOpenWorldDirector({seed,scene:game.renderer3d.scene,fastBoot:true,
    primeInitialChunks:false,enableFauna:false,enableNeutralEnclaves:false,enableHostileDomains:false,
    enableScenicArchitecture:false,enablePackWorldHydrator:false,enableLiveCaravanTraffic:false});
  t.after(()=>director.dispose());
  const stream=director.chunkStreamer;
  game.worldDirector=director;
  const spatial=game.spatialWorld;
  game.spatialWorld=director.spatialWorld;
  director.spatialWorld.attachSurfaceProvider(stream.surfaceRegistry);
  stream.buildChunkNow(14,4);
  hero.position.set(227,6.5,71);
  update();
  spatial.dispose();
  assert.equal(world.plants.rows.size,1,JSON.stringify(world.plants.lastFinding));
  const {plant,host}=world.plants.rows.values().next().value;
  assert.equal(plant.species,'bramble');
  assert.equal(world.plants.batch.mesh.parent,stream.microFoliage.group);
  for (const {at:[x,y,z]} of [plant.fit.center,...plant.fit.contacts])
    assert.ok(stream.surfaceRegistry.getSpansAt(x,z).some(s=>Math.abs(s.topY-y)<1e-5),[x,y,z].join(','));
  hero.position.copy(host.contact);
  const pick=world.plants.nearest(hero);
  assert.ok(pick);
  assert.ok(interactWithInterior(game));
  assert.equal(inv.getInventory('hero')[0].id,'sweet_forest_berry');
  stream.unloadChunk('14,4');
  update();
  assert.equal(world.hosts.has(plant.id),false);
  assert.equal(world.plants.speedScale(hero),1);
  stream.buildChunkNow(14,4);
  update();
  assert.equal(world.plants.nearest(hero),null);
  assert.equal(world.request('hero',pick.intent).ok,false);
  assert.equal(inv.getInventory('hero')[0].quantity,1);
});

test('default generation uses the director seed, terrain exclusions and stable region identity in either order',t=>{
  const signatures=(seed,order)=>{
    const {world,loadedChunks,update,rootGroup}=play(t,{seed,sample:(x,z)=>x<0?null:soil(x,z)});
    loadedChunks.clear();
    for (const x of order) loadedChunks.set(x+',0',chunk(x));
    update();
    assert.equal(rootGroup.children.length,1);
    assert.equal(world.plants.rows.size,3);
    assert.equal(world.plants.serialize().sites.length,0);
    return [...world.plants.rows.values()].map(({plant:p})=>[p.id,p.fit.at,p.permanent.segments[0].to]).sort();
  };
  const f=signatures('a',[-1,0,1,2]);
  assert.deepEqual(f,signatures('a',[2,1,0,-1]));
  assert.notDeepEqual(f,signatures('b',[2,1,0,-1]));
  const bad=buildPlant('x','w',place('cattail'),soil);
  assert.equal(bad.reason,'no_water');
});

function peer(t,routes,id,actorId,f) {
  const transport={impairment:{},state:'HANDSHAKING',
    onMessage(fn){routes.set(id,fn);return ()=>routes.delete(id);},
    onTransportReconnected(){},notifySessionPhase(s){this.state=s;},getMetrics(){return {};},
    send(packet,{targetPeerId}={}) {
      for (const [key,fn] of routes) if (key!==id && (!targetPeerId || targetPeerId==='*' || key===targetPeerId))
        queueMicrotask(()=>fn(structuredClone({...packet,fromPeerId:id})));
      return 1;
    }};
  const session=new HostAuthoritativeSession({transport,localPeerId:id,localActorId:actorId,
    inventoryService:f.inv,getAtomicWorld:()=>f.game.atomicWorld,externalServicesOwnedByCaller:true});
  f.game.multiplayerRuntime={session};
  t.after(async()=>session.dispose());
  return session;
}

test('a guest harvests through real room ports. Replayed and competing requests never pay twice',async t=>{
  const routes=new Map();
  const a=play(t,{placements:[place('yarrow')]}), b=play(t,{placements:[place('yarrow')],worldId:'other'});
  const host=peer(t,routes,'host','hero',a),guest=peer(t,routes,'p2','friend',b);
  const initialPosition=a.hero.position;
  await host.joinRoom('grove',{role:'host',initialPosition});
  await guest.joinRoom('grove',{role:'client',initialPosition,hostPeerId:'host'});
  b.update();
  const pick=b.world.plants.nearest(b.hero);
  assert.ok(pick,JSON.stringify(guest.portScene));
  assert.equal(b.world.plants.rows.values().next().value.source,undefined);
  const send=()=>guest.submitCommand('interaction/port',pick.intent,{commandId:'pick'});
  const won=await send();
  assert.equal(won.ok,true,JSON.stringify(won));
  assert.equal((await send()).idempotentReplay,true);
  assert.equal((await a.world.request('hero',pick.intent)).ok,false);
  assert.equal(a.inv.getInventory('friend')[0].quantity,1);
  assert.equal(guest.inventoryService.getInventory('friend')[0].quantity,1);
  assert.equal(b.world.plants.nearest(b.hero),null);
  b.update();
  assert.equal(b.world.plants.batch.mesh.visible,false);
  assert.doesNotMatch(JSON.stringify(guest.portScene),/remaining|readyAtMs|eventId|herb_yarrow|plant-hill/);
  await guest.leaveRoom();
  b.update();
  assert.notEqual(b.world.plants.nearest(b.hero)?.intent.hostId,pick.intent.hostId);
  assert.equal(b.world.plants.serialize().sites.length,0);
  await guest.joinRoom('grove',{role:'client',initialPosition,hostPeerId:'host'});
  b.update();
  assert.equal(b.world.plants.nearest(b.hero),null);
  assert.equal(b.world.plants.batch.mesh?.visible??false,false);
  assert.equal(guest.inventoryService.getInventory('friend')[0].quantity,1);
  await guest.leaveRoom();
  await host.leaveRoom();
});

test('both peers lose fallen wood collision on the final cut and recover after regrowth',async t=>{
  const routes=new Map();
  const a=play(t,{placements:[place('log')]}),b=play(t,{placements:[place('log')],worldId:'other'});
  const host=peer(t,routes,'host','hero',a),guest=peer(t,routes,'p2','friend',b);
  const initialPosition=a.hero.position;
  await host.joinRoom('grove',{role:'host',initialPosition});
  await guest.joinRoom('grove',{role:'client',initialPosition,hostPeerId:'host'});
  const check=expected=>{
    for (const f of [a,b]) {
      f.update();
      const hit=f.game.spatialWorld.checkCapsuleOverlap(new Vector3(4,0,4),physical);
      assert.equal(hit.overlapping,expected);
    }
  };
  check(true);
  const {intent}=b.world.plants.nearest(b.hero);
  for (const commandId of ['cut1','cut2']) {
    const result=await guest.submitCommand('interaction/port',intent,{commandId});
    assert.ok(result.ok,JSON.stringify(result));
    check(commandId==='cut1');
  }
  assert.equal(guest.inventoryService.getInventory('friend')[0].id,'raw_timber_logs');
  a.game.pendingUnifiedWorld.simMs=12*3600000;
  a.update();
  await guest.leaveRoom();
  await guest.joinRoom('grove',{role:'client',initialPosition,hostPeerId:'host'});
  check(true);
  assert.ok(b.world.plants.nearest(b.hero));
  await guest.leaveRoom();
  await host.leaveRoom();
});

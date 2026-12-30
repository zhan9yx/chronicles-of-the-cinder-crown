import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Vector3, Scene } from 'three';
import { convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { buildArcadeStudy } from '../src/dev/ArcadeStudy.js';
import { previewFountainLayout } from '../src/dev/lightingPreviewApp.js';
import { CIVIC_V3_SPECS } from '../src/content/packs/buildings_civic/mastercraftPart1.js';
import { PART1_MASTERCRAFT_SPECS } from '../src/content/packs/settlement_layouts/world_event_and_estate_blueprints/mastercraftPart1.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { PackAssetRuntime } from '../src/core/asset_runtime/PackAssetRuntime.js';
import { featureSpec } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { RoomPorts } from '../src/network/routes/RoomPorts.js';
import { UnifiedWorldRuntime } from '../src/app/UnifiedWorldRuntime.js';
import { connectAtomicWorld, captureServices, restoreServices } from '../src/app/SessionServices.js';
import { interiorIntents } from '../src/app/InteriorIntents.js';
import { hostSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';

function zone(root) {
  const callbacks=[];
  const group=new Group();
  group.add(root);
  return {group,zoneKey:'quay',scope:{trackDisposable:f=>callbacks.push(f)},
    unload(){for (const f of callbacks.splice(0).reverse()) f();}};
}

const c5='c5_civ_griffin_basin_fountain_plaza_pavilion', c9='c9_blp_fountain_atrium_courtyard';
for (const id of [c5,c9,'arcade']) test('real two-level fixture through gallery and streamed world '+id,()=>{
  const world=new PackAssetRuntime(undefined,{renderer3d:{getRenderQualityTier:()=>'low'}});
  try {
    for (const lodLevel of [0,1]) {
      const handle=id==='arcade'?buildArcadeStudy({lodLevel}):
        (CIVIC_V3_SPECS[id]??PART1_MASTERCRAFT_SPECS[id]).build(id,{lodLevel});
      const gallery=convertHandleToThreeGroup(handle,false,lodLevel);
      const kineticNames=(handle.kineticParts??[]).map(p=>p.node);
      for (const name of kineticNames) {
        assert.ok(gallery.binding?.nodes?.has(name),'gallery missing kinetic binding '+name);
        assert.ok(gallery.group.getObjectByName(name),'gallery missing kinetic node '+name);
      }
      const template=new Group();
      for (const name of kineticNames) {
        const src=gallery.group.getObjectByName(name);
        const stub=new Group();
        stub.name=name;
        stub.position.copy(src.position);
        stub.quaternion.copy(src.quaternion);
        template.add(stub);
      }
      template.userData.packEntry={id};
      world.prepare(template,handle,null,null,null,template.userData.packEntry,lodLevel);
      const root=template.clone();
      const z=zone(root);
      try {
        world.mount(z);
        const {fixture,water}=gallery.binding;
        const {pools,flows}=fixture.layout;
        assert.deepEqual(root.userData.fixture.layout,fixture.layout);
        const roles=water.meshes.map(m=>m.userData.role);
        assert.deepEqual(roles,id==='arcade'?['pool','pour']:['pool','jet','cascade']);
        for (const p of pools) {
          assert.ok(p.levelY-p.waveM>p.bottomY && p.levelY+p.waveM<p.rimY);
          const expectedCorners=id==='arcade' || p.id==='rear_intake'?4:8;
          assert.equal(p.outlineXZ.length,expectedCorners);
        }
        if (id==='arcade') {
          assert.equal(flows[0].source[1],lodLevel?1.375:1.4375);
          assert.equal(gallery.features.waterFeatures,undefined);
        } else if (id===c9) {
          const floor=[1.0625,1.125];
          assert.equal(pools.length,3);
          assert.ok(Math.abs(pools[1].bottomY-floor[lodLevel])<1e-5);
          assert.equal(flows[0].source[1],1.875);
          assert.ok(flows[0].apexY>flows[0].source[1]);
          assert.equal(flows.length,5);
          assert.equal(gallery.features.waterFeatures,undefined);
          for (const f of flows.slice(1)) assert.equal(f.source[1],pools[1].rimY);
        } else {
          const floor=[2.125,2.125];
          assert.equal(pools.length,2);
          assert.ok(Math.abs(pools[1].bottomY-floor[lodLevel])<1e-5);
          assert.equal(flows[0].source[1],2.9375);
          assert.ok(flows[0].apexY>flows[0].source[1]);
          assert.equal(flows.length,5);
          assert.equal(gallery.features.waterFeatures,undefined);
          for (const f of flows.slice(1)) assert.equal(f.source[1],pools[1].rimY);
        }
        for (const f of flows) assert.equal(f.target[1],pools.find(p=>p.id===f.receiver).levelY);
        gallery.updateSurfaces(2,12);
        world.update(new Vector3(),7,20);
        for (const m of water.meshes) {
          const live=root.getObjectByName(m.name);
          assert.equal(live.material.userData.shaderQualityTier,'LOW');
          assert.equal(live.material.uniforms.uTime.value,7);
          assert.equal(m.material.uniforms.uTime.value,2);
          assert.equal(m.material.userData.shaderQualityTier,lodLevel?'MEDIUM':'HIGH');
          assert.ok(m.geometry.index.count>6 && m.geometry.attributes.aFlow.count>4);
          assert.equal(m.isInstancedMesh,undefined);
          assert.equal(live.geometry.index.count,m.geometry.index.count);
        }
      } finally {
        z.unload();
        assert.equal(world.driver.bindings.size,0);
        assert.deepEqual(root.children.map(c=>c.name),kineticNames);
        gallery.dispose();
        handle.dispose();
      }
    }
  } finally { world.dispose(); }
});

test('lighting fountain, authored overrides, suppressed LOD and failed bind release',()=>{
  const runtime=new PackAssetRuntime(), root=new Group();
  const waterLayout=previewFountainLayout();
  const entry={waterLayout};
  const spec=featureSpec({},entry);
  assert.deepEqual(featureSpec({waterFeatures:[]},entry),{});
  assert.equal(runtime.driver.bind(root,spec).water.meshes.length,3);
  runtime.driver.dispose();
  assert.equal(root.children.length,0);
  const invalid=structuredClone(waterLayout);
  invalid.flows[0].landingXZ=[100,100];
  assert.throws(()=>runtime.driver.bind(root,{waterLayout:invalid}),/landing/);
  assert.equal(root.children.length,0);
  let count=0;
  const material=runtime.materials.base.fixture('pool','MEDIUM');
  material.addEventListener('dispose',()=>count++);
  runtime.materials.base.fixture=role=>{
    if (role!=='pool') throw Error('interrupted mount');
    return material;
  };
  assert.throws(()=>runtime.driver.bind(root,spec),/interrupted mount/);
  assert.equal(root.children.length,0);
  assert.equal(count,0);
  runtime.dispose();
  assert.equal(count,1);
});

test('stale visibility frames cannot undo fuel exhaustion or restore hidden plants',()=>{
  const scenes=[];
  const ports=new RoomPorts({},()=>({receiveScene:s=>scenes.push(s)}));
  const observe=(frameSeq,x)=>ports.observe({portScene:{slots:[],x},serverRevision:9,frameSeq});
  observe(4,'fire');
  observe(5,'empty');
  observe(5,'replayed');
  observe(4,'fire');
  observe(6,'empty');
  assert.deepEqual(scenes.map(x=>x.x),['fire','empty']);
  ports.reset();
  observe(1,'cold');
  assert.equal(scenes.at(-1).x,'cold');
});

test('the room host advances one monotonic fuel clock, paused, tactical and client frames cannot spend it',()=>{
  const session={roomId:'room',role:'host',onSyncFrame:()=>()=>{},getCombatProjection:()=>null};
  const game={multiplayerRuntime:{session},worldClock:{getActivePauseReasons:()=>[]}};
  const runtime=Object.assign(Object.create(UnifiedWorldRuntime.prototype),
    {game,room:{session,dispose(){}},roomId:'room',roomRole:'host',wild:{hide(){}},simMs:0,tickId:0,elapsed:0});
  runtime.step(.0165,false,true);
  runtime.step(.0165,false,true);
  assert.equal(runtime.simMs,33);
  game.worldClock.getActivePauseReasons=()=>['menu'];
  runtime.step(.1,false,true);
  game.worldClock.getActivePauseReasons=()=>[];
  runtime.room.active=true;
  runtime.step(.1,false,true);
  runtime.room.active=false;
  session.role='client';
  runtime.step(.1,false,true);
  assert.equal(runtime.simMs,33);
});

test('outdoor controls use actual mounted kinetics, unload sockets and reject a mismatched map',async t=>{
  const inventoryService=new InventoryService(), economyLedger=new EconomyLedger();
  const productionService=new ProductionService({inventoryService});
  const transactionCoordinator=new TransactionCoordinator({inventoryService,productionService,economyLedger});
  const ctrl=new InteriorFurnishingAndFurnitureInteraction({scene:new Scene()});
  const hero={id:'hero',hp:10,floorId:0,position:new Vector3(0,0,1),yaw:Math.PI};
  inventoryService.ensureActor('hero',[]);
  const assetRuntime=new PackAssetRuntime();
  const terrain={generatorVersion:2,digest:'local'};
  const game={inventoryService,economyLedger,productionService,transactionCoordinator,
    worldDirector:{packWorldHydrator:{assetRuntime},wonderIdentity:terrain},party:[hero],interiorFurnitureController:ctrl};
  const world=connectAtomicWorld(game,ctrl);
  t.after(async()=>{
    game.atomicWorld?.dispose();assetRuntime.dispose();await ctrl.dispose();
    for (const s of [transactionCoordinator,productionService,inventoryService,economyLedger]) s.dispose();
  });
  const root=new Group(), node=new Group();
  node.name='wheel';
  root.add(node);
  const socket={...rackExample().rack.furnishingMeta.interactionSockets[0],actionId:'ship_steer_wheel'};
  let blocked=true;
  const entry={id:'lift',kineticParts:[{mode:'actuator',node:'wheel',axis:[0,1,0],amplitude:.4,speed:4}],
    interactionSockets:[socket],atomicSpec:hostSpec({kind:'control',id:'up',socket:'front',node:'wheel',at:[0,0,0]}),
    facilities:{actuators:[{portId:'up',bounds:{min:[.2,.2,.1],max:[.3,.4,.5]},blocked:()=>blocked}]}};
  root.userData={placementId:'east',packEntry:entry};
  const z=zone(root);
  assetRuntime.mount(z);
  const prompt=()=>interiorIntents(game,hero,ctrl).winner;
  assert.equal(prompt()?.intentId,'activate',world.lastProjectionError);
  const socketId=prompt().targetId;
  assert.equal(prompt().run().ok,false);
  blocked=false;
  assert.ok(prompt().run().ok);
  assert.equal(prompt().intentId,'reset');
  assetRuntime.update(new Vector3(),1,12);
  assert.ok(node.rotation.y>0);
  const save=captureServices(game);
  z.unload();
  assert.equal(ctrl.socketRegistry.getSocket(socketId),null);
  assert.equal(world.hosts.size,0);
  assert.equal(node.rotation.y,0);
  restoreServices(game,save);
  const next=connectAtomicWorld(game,ctrl);
  assetRuntime.mount(z);
  assert.equal(prompt()?.intentId,'reset');
  const hostId=[...next.hosts.keys()][0];
  game.multiplayerRuntime={session:{roomId:'other',role:'client',submitCommand(){throw Error('must not send');}}};
  connectAtomicWorld(game,ctrl);
  next.receiveScene({slots:[],terrain:{...terrain,digest:'changed'}});
  assert.equal(prompt(),null);
  assert.equal(next.request(hero.id,{hostId,portId:'up',verb:'activate'}).reason,'world_mismatch');
  z.unload();
});

test('leased props share a prototype while each owns its feature batches',async t=>{
  let builds=0;
  const entry={id:'basin',buildVisual:({lodLevel})=>{
    builds++;
    return buildArcadeStudy({lodLevel});
  }};
  const world=new PackWorldHydrator({scene:new Scene(),packLoader:{loadPack:async()=>({entries:[entry]})}});
  t.after(()=>world.dispose());
  const mount=()=>world.sceneAssets.mount('pack_goods','basin',1);
  const [a,b]=await Promise.all([mount(),mount()]);
  assert.equal(builds,1);
  const driver=world.assetRuntime.driver;
  assert.equal(driver.bindings.size,2);
  const [one,two]=[...driver.bindings].map(r=>r.water.meshes[0]);
  assert.notEqual(one.geometry,two.geometry);
  assert.equal(one.material,two.material);
  assert.equal(a.group.userData.fixtureLod,1);
  a.dispose();
  assert.equal(driver.bindings.size,1);
  assert.ok(b.group.getObjectByName(one.name));
  b.dispose();
  assert.equal(driver.bindings.size,0);
});

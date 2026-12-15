import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import { KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { DesktopRenderBudgetManager, desktopProfiles, distanceLevel, measureRenderCost }
  from '../src/core/asset_runtime/DesktopRenderBudgetManager.js';
import { assembleMonument } from '../src/core/asset_runtime/MonumentalModularAssembler.js';
import { buildPalaceGate, buildWindmillFountain, furnitureEntry, buildMotionPair }
  from '../src/core/asset_runtime/NextGenExemplarBuilders.js';
import { locomotors, motionDNA } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { CreatureMotionDriver } from '../src/core/creature_motion/CreatureMotionDriver.js';
import { pack as fauna } from '../src/content/packs/fauna/index.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { indexInteriorAssets } from '../src/world/interior/InteriorAssetCatalogIndex.js';
import { InteriorFurnishingAndFurnitureInteraction as Furnishing, classifyFurnitureInteractionProfile }
  from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { createInteriorRuntime, restoreFurniture } from '../src/app/InteriorFurnishingRuntimeAdapter.js';

const point = (x=0)=>({x,y:0,z:0});
const close = (a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} versus ${b}`);
function services(t) {
  const materials = new MaterialChannels();
  const budget = new DesktopRenderBudgetManager();
  const driver = new KineticAndWaterDriver(materials);
  t.after(()=>{budget.dispose();driver.dispose();materials.dispose();});
  return {materials,budget,driver};
}

test('palace batches 22 bays and two spires with real LOD and a separate room lifetime',t=>{
  const api = services(t);
  let built=0,freed=0;
  const createInterior = ()=>{
    built++;
    const root = new THREE.Mesh(new THREE.BoxGeometry(),api.materials.get('opaque_voxel'));
    return {root,dispose(){freed++;root.geometry.dispose();}};
  };
  const gate = buildPalaceGate({...api,createInterior});
  const {root,levels}=gate;
  const [a,b]=levels[0].children;
  assert.ok(a.isInstancedMesh && b.isInstancedMesh);
  assert.equal(a.count,22);
  assert.equal(b.count,2);
  const cost=levels.map(measureRenderCost);
  assert.equal(cost[0].calls,4);
  assert.ok(cost[0].vertices>cost[1].vertices && cost[1].vertices>cost[2].vertices);
  const batch=measureRenderCost(a);
  assert.equal(batch.vertices,a.count*a.geometry.attributes.position.count);
  assert.equal(batch.calls,1);
  assert.ok(batch.bytes<batch.vertices*12);
  assert.equal(api.budget.update(point(90),1).lod1,1);
  assert.equal(built,0);
  assert.equal(api.budget.update(point(3),2).interiors,1);
  api.budget.update(point(14),3);
  assert.equal(built,1);
  assert.equal(freed,0);
  api.budget.update(point(18),4);
  assert.equal(freed,1);
  assert.equal(api.budget.update(point(140),5).lod2,1);
  assert.deepEqual(levels.map(l=>l.visible),[false,false,true]);
  assert.equal(api.budget.update(point(241),6).culled,1);
  assert.ok(levels.every(l=>!l.visible));
  api.budget.update(point(),7);
  assert.equal(root.children.length,4);
  let disposed=0;
  a.addEventListener('dispose',()=>disposed++);
  gate.dispose();
  gate.dispose();
  assert.equal(disposed,1);
  assert.equal(freed,2);
  assert.equal(api.driver.bindings.size+api.budget.records.length,0);
  assert.throws(()=>assembleMonument({bays:[{module:'absent'}]},new Map(),api),/Missing module/);
});

test('wind, glazing and water use shared instanced channels, no pane shadows, warm nights',t=>{
  const api=services(t);
  const gate=buildPalaceGate(api),mill=buildWindmillFountain(api.driver);
  const cloth=gate.root.getObjectByName('cloth_wind');
  const glass=gate.root.getObjectByName('glass_window');
  const basin=mill.root.getObjectByName('water_surface');
  const jet=mill.root.getObjectByName('water_surface_jet');
  assert.equal(glass.count,10);
  assert.ok(glass.material.transparent && !glass.castShadow && !glass.material.depthWrite);
  assert.equal(cloth.count,2);
  assert.ok(cloth.geometry.attributes.position.count>50);
  assert.match(cloth.material.vertexShader,/freeEdge \* freeEdge/);
  assert.equal(basin.count,2);
  assert.equal(jet.material,basin.material);
  assert.equal(basin.geometry.attributes.aFlow.getX(1),2);
  assert.equal(jet.geometry.attributes.aFlow.getX(0),1);
  assert.equal(cloth.material.uniforms.uTime,jet.material.uniforms.uTime);
  api.driver.update(0,12,point());
  close(glass.material.emissiveIntensity,0);
  api.driver.update(1,22,point());
  assert.ok(glass.material.emissiveIntensity>1);
  close(cloth.material.uniforms.uTime.value,1);
  close(mill.sails.rotation.z,0.65);
  api.driver.update(2,6,point(45));
  api.driver.update(2.01,6,point(45));
  close(mill.sails.rotation.z,1.3);
  api.driver.update(3,6,point(95));
  close(mill.sails.rotation.z,1.3);
  api.driver.update(3,6,point());
  close(mill.sails.rotation.z,1.95);
  let released=0;
  jet.material.addEventListener('dispose',()=>released++);
  mill.dispose();
  gate.dispose();
  assert.equal(released,0);
  assert.equal(api.materials.get('emissive_glow').name,'emissive_glow');
  assert.equal(api.materials.materials.size,5);
  api.materials.dispose();
  assert.equal(released,1);
  assert.throws(()=>api.materials.get('water_surface'),/disposed/);
});

test('gears, world-clock hands, driven bridge and off-centre sign are absolute, reversible transforms',t=>{
  const {driver}=services(t);
  const root=new THREE.Group();
  const nodes=['hand','gear','bridge','sign'].map(name=>{
    const n=new THREE.Group(); n.name=name; root.add(n); return n;
  });
  nodes[3].position.x=1;
  const axis=[0,0,1];
  const b=driver.bind(root,{kineticParts:[
    {node:'hand',axis,mode:'clock',periodHours:12},
    {node:'gear',axis,mode:'gear',source:'hand',ratio:-0.5},
    {node:'bridge',axis,mode:'actuator',amplitude:1.2,speed:7},
    {node:'sign',axis,mode:'oscillate',pivot:[0,0,0],amplitude:Math.PI/2,speed:1},
  ]});
  driver.update(0,3,point());
  close(nodes[0].rotation.z,-Math.PI/2);
  close(nodes[1].rotation.z,Math.PI/4);
  b.setOpen('bridge',true);
  driver.update(Math.PI/2,3,point());
  close(nodes[3].position.y,1);
  assert.ok(nodes[2].rotation.z>0 && nodes[2].rotation.z<1.2);
  b.setOpen('bridge',false);
  driver.update(Math.PI,12,point());
  close(nodes[3].position.x,1);
  assert.ok(nodes[2].rotation.z<0.2);
  b.dispose();
  close(nodes[2].rotation.z,0);
  assert.throws(()=>driver.bind(root,{kineticParts:[{node:'hand',axis,mode:'gear',source:'gear'}]}));
  assert.throws(()=>driver.bind(root,{waterFeatures:[{kind:'ice',size:[1,1],position:[0,0,0]}]}));
  assert.equal(driver.bindings.size,0);
});

test('F and picked drawers share locks, capacity, replay and poses across JSON restore',async t=>{
  const entry=furnitureEntry();
  const catalog=indexInteriorAssets([entry]).get('storage')[0];
  assert.equal(catalog.storageProfile.slots,2);
  assert.equal(catalog.articulations.length,2);
  assert.ok(catalog.hz>=0.76);
  const sounds=[];
  const host=new Furnishing({onFurnitureSound:(...event)=>sounds.push(event)});
  const copy=new Furnishing();
  t.after(async()=>{await host.dispose();await copy.dispose();});
  const spec={entry,instanceId:'pharmacy'};
  const rec=host.placeFurnitureInstance(spec);
  const actor={id:'buyer',position:{x:0,y:0,z:1.15}};
  const lower=rec.object3D.getObjectByName('lower');
  const option={hitObject:lower};
  assert.ok(host.articulated.setLocked(rec.containerId,true));
  assert.equal(host.handleKeyFInteraction(actor,option).code,'CONTAINER_LOCKED');
  assert.ok(host.articulated.setLocked(rec.containerId,false));
  const result=host.handleKeyFInteraction(actor,option);
  assert.equal(result.socketId,'pharmacy::lower');
  assert.match(result.prompt.promptZh,/推回抽屉/);
  assert.equal(host.handleKeyFInteraction({id:'other',position:actor.position},{socketId:rec.socketIds[0]}).code,'SOCKET_OCCUPIED');
  const runtime=createInteriorRuntime(host,'test');
  await runtime.update(0.05,null,null);
  const z=lower.position.z;
  assert.ok(z>0 && z<0.36);
  close(rec.object3D.getObjectByName('upper').position.z,0);
  const inv={herb:4,salt:1,mint:1};
  const {deposit}=result.containerSession;
  assert.ok(deposit(inv,{itemId:'herb',quantity:2},'one').ok);
  assert.ok(deposit(inv,{itemId:'salt'},'two').ok);
  assert.equal(deposit(inv,{itemId:'mint'}).code,'CONTAINER_FULL');
  assert.deepEqual(inv,{herb:2,mint:1});
  const bag=[{itemId:'mint',quantity:3,quality:'fresh',origin:{plot:5}}];
  const before=structuredClone(bag);
  assert.equal(deposit(bag,{itemId:'mint',quantity:1}).code,'CONTAINER_FULL');
  assert.deepEqual(bag,before);
  for (const quantity of [0,-1,Infinity,NaN,1.5]) {
    assert.equal(deposit(inv,{itemId:'herb',quantity}).code,'INVALID_QUANTITY');
    assert.equal(host.withdrawFromContainer(rec.containerId,inv,'herb',quantity).code,'INVALID_QUANTITY');
  }
  assert.ok(deposit(inv,{itemId:'herb'}).ok);
  assert.equal(inv.herb,1);
  assert.equal(host.getContainerState(rec.containerId).items[0].quantity,3);
  const save=JSON.parse(JSON.stringify(host.articulated.serialize()));
  restoreFurniture({interiorFurnitureController:copy},save);
  const reloaded=copy.placeFurnitureInstance(spec);
  close(reloaded.object3D.getObjectByName('lower').position.z,z);
  assert.equal(reloaded.lidState,'open');
  copy.articulated.update(1);
  close(reloaded.object3D.getObjectByName('lower').position.z,0.36);
  assert.equal(copy.depositToContainer(rec.containerId,inv,{itemId:'herb'},'one').idempotentReplay,true);
  assert.equal(copy.withdrawFromContainer(rec.containerId,null,'herb').ok,false);
  assert.equal(copy.withdrawFromContainer(rec.containerId,inv,'herb',3).ok,true);
  assert.equal(inv.herb,4);
  host.handleKeyFInteraction(actor);
  host.articulated.update(1);
  close(lower.position.z,0);
  assert.equal(sounds.length,2);
  assert.equal(deposit(inv,{itemId:'herb'}).code,'CONTAINER_CLOSED');
  await host.removeFurnitureInstance(rec.instanceId);
  assert.equal(host.articulated.pick(lower),null);
  assert.equal(host.articulated.bindings.size,0);
});

test('hinge rotates about the back rim and releases on movement, legacy interaction modes survive',async()=>{
  const host=new Furnishing();
  try {
    const rec=host.placeFurnitureInstance({entry:furnitureEntry(true)});
    const actor={id:'guest',position:{x:0,y:0,z:1.15}};
    const lid=rec.object3D.getObjectByName('lid');
    assert.ok(host.handleKeyFInteraction(actor).ok);
    host.articulated.update(1);
    close(lid.rotation.x,-1.76);
    close(lid.position.z,-0.4);
    assert.ok(host.notifyActorMovement(actor,{x:1,z:0}).released);
    host.articulated.update(1);
    close(lid.rotation.x,0);
    for (const [actionId,mode] of Object.entries({sit:'seat',lie:'bed',craft:'crafting',kindle:'utility'}))
      assert.equal(classifyFurnitureInteractionProfile({},{actionId}).interactionMode,mode);
  } finally { await host.dispose(); }
});

test('approach hysteresis avoids repeated room hydration at a threshold',async()=>{
  let entered=0,left=0;
  const runtime=createInteriorRuntime({enterBuildingInterior(){entered++;},leaveBuildingInterior(){left++;}},'seed');
  const b={...point(),id:'hall',shellSpec:{rooms:[{hx:5,hz:6}]}};
  const world={getHydratedInteractiveProps:()=>({buildingsWithRooms:[b]})};
  for (const x of [10,6.2,7,6.4,7.9,9]) await runtime.update(0.3,world,{position:point(x)});
  assert.equal(entered,1);
  assert.equal(left,1);
});

test('real wolf and stag share a quadruped solver, with different deterministic gaits and idles',()=>{
  const {wolf,stag}=buildMotionPair(fauna.entries);
  const sample=(h,clip,t)=>{
    h.animate(t,clip);
    return [h.joints.leg_FL_upper.rotation.x,h.joints.torso.rotation.z,h.joints.head.rotation.x];
  };
  try {
    assert.equal(wolf.archetype,stag.archetype);
    for (const clip of ['idle','walk','run','attack','special']) {
      const a=[0,0.3,0.6,0.9].map(t=>sample(wolf,clip,t));
      const b=[0,0.3,0.6,0.9].map(t=>sample(stag,clip,t));
      assert.notDeepEqual(a,b);
      assert.deepEqual(sample(wolf,clip,0.9),a[3]);
    }
    assert.equal(stag.animate(1,'walk',{distance:50}),true);
    assert.equal(stag.animate(1.01,'walk',{distance:50}),false);
    assert.equal(stag.animate(1.1,'walk',{distance:50}),true);
    assert.equal(stag.animate(2,'run',{distance:120}),false);
  } finally { wolf.dispose();stag.dispose(); }
  assert.equal(stag.animate(3),false);
});

test('all eight archetypes sample finite additive poses including delayed strike and wing glide',()=>{
  const signatures=new Set();
  const idles=new Set();
  for (const archetype of Object.keys(locomotors)) {
    const joints=['head','torso','pelvis','wing_L_outer','leg_1','crest','tail_2','segment_3','ear_R']
      .map(name=>({name,rotation:point(),position:point()}));
    let baseClip;
    const handle={joints,animate(t,clip){
      baseClip=clip;
      for (const j of joints) for (const a of ['x','y','z']) j.rotation[a]=j.position[a]=0;
    }};
    const driver=new CreatureMotionDriver(handle,{archetype},'same');
    idles.add(driver.dna.idle);
    driver.update(0,'attack');
    assert.equal(baseClip,'idle');
    driver.update(2,'attack');
    assert.equal(baseClip,'attack');
    for (const clip of ['idle','walk']) {
      driver.update(3.3,clip);
      assert.ok(joints.every(j=>Object.values(j.rotation).every(Number.isFinite)));
    }
    signatures.add(JSON.stringify(joints));
  }
  assert.equal(idles.size,7);
  assert.equal(signatures.size,8);
  assert.throws(()=>motionDNA({archetype:'avian_winged',glideRatio:2}));
  assert.throws(()=>motionDNA({archetype:'biped',strideHz:NaN}));
});

test('tagged cloned rigs survive prototype disposal and stop on zone unload',()=>{
  const hyd=new PackWorldHydrator();
  const scope=new ResourceScope('test');
  try {
    const entry=fauna.entries.find(e=>e.id.endsWith('grey_wolf'));
    const descriptor={...entry,motionProfile:{idle:'prowl'}};
    hyd._packEntryMapCache.set('fauna',new Map([[entry.id,descriptor]]));
    const group=new THREE.Group();
    const a=hyd.cloneLoadedAsset('fauna',entry.id);
    const b=hyd.cloneLoadedAsset('fauna',entry.id);
    b.position.x=100;
    group.add(a,b);
    hyd.assetRuntime.mount({group,scope,zoneKey:'forest'});
    a.userData.clip=b.userData.clip='walk';
    hyd.assetRuntime.update(point(),1,12);
    assert.notEqual(a.getObjectByName('torso').rotation.z,0);
    close(b.getObjectByName('torso').rotation.z,0);
    assert.equal(hyd.getStats().renderedBuildings.rigs,1);
    scope.dispose();
    assert.equal(hyd.assetRuntime.poses.size,0);
  } finally {scope.dispose();hyd.dispose();}
});

test('desktop caps demote or cull, shared buffers count once, rig slots and frustum are enforced',()=>{
  assert.deepEqual([34.99,35,94.99,95,240,241].map(distanceLevel),[0,1,1,2,2,3]);
  const mat=new THREE.MeshBasicMaterial();
  const geometry=new THREE.BoxGeometry();
  const small=new THREE.PlaneGeometry();
  const make=(x,budget,animate)=>{
    const root=new THREE.Group();
    root.position.x=x;
    const levels=[geometry,small,small].map(g=>new THREE.Mesh(g,mat));
    levels[0].castShadow=true;
    root.add(...levels);
    budget.register({root,levels,animate,rig:true});
  };
  for (const [name,value] of [['vertices',4],['calls',0],['bytes',1],['shadows',0]]) {
    const manager=new DesktopRenderBudgetManager({...desktopProfiles.low,[name]:value});
    make(1,manager);
    const f=manager.update(point(),1);
    assert.ok(f[name]<=value && f.demoted===1);
    assert.equal(f.culled,['calls','bytes'].includes(name)?1:0);
    manager.dispose();
  }
  const manager=new DesktopRenderBudgetManager({...desktopProfiles.low,rigs:1});
  const sampled=[];
  for (const x of [12,5]) make(x,manager,()=>sampled.push(x));
  const frame=manager.update(point(),1);
  assert.deepEqual(sampled,[5]);
  assert.equal(frame.bytes,measureRenderCost(new THREE.Mesh(geometry,mat)).bytes);
  assert.equal(frame.vertices,48);
  assert.equal(frame.frozen,1);
  const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4());
  assert.equal(manager.update(point(),2,frustum).culled,2);
  manager.dispose();
  geometry.dispose();
  small.dispose();
  mat.dispose();
});

test('real Freeport builds all 31 shells, meets each managed budget, and releases the zone',async t=>{
  const hyd=new PackWorldHydrator();
  try {
    const focus=point();
    const ctx={hubId:'hub_grand_freeport',hubOrigin:focus};
    const zone=await hyd.primeSpawnPlaza(focus,ctx);
    const {budget,materials}=hyd.assetRuntime;
    const records=budget.records;
    assert.equal(zone.placements.buildings.length,31);
    assert.equal(records.length,31);
    assert.ok(zone.placements.buildings.every(b=>b.packBacked));
    const vertices=records.reduce((n,r)=>n+r.costs[0].vertices,0);
    const calls=records.reduce((n,r)=>n+r.costs[0].calls,0);
    t.diagnostic(JSON.stringify({vertices,calls,center:hyd.getStats().renderedBuildings}));
    assert.ok(vertices>6_000_000 && calls>=31);
    assert.ok(budget.frame.lod0 && budget.frame.lod1 && budget.frame.lod2);
    assert.equal(budget.frame.culled,0);
    assert.ok(budget.frame.vertices<vertices*0.4 && budget.frame.calls<calls);
    const pane=zone.group.getObjectByProperty('material',materials.get('glass_window'));
    assert.ok(pane && !pane.castShadow);
    for (const caps of Object.values(desktopProfiles)) {
      budget.caps=caps;
      for (const x of [0,36,80,120,182,230,420]) {
        const f=budget.update(point(x),1);
        for (const k of ['vertices','triangles','calls','shadows','rigs','bytes']) assert.ok(f[k]<=caps[k],k);
        assert.equal(f.culled+f.lod0+f.lod1+f.lod2,31);
        if (x===420) assert.equal(f.culled,31);
      }
    }
    const camera=new THREE.PerspectiveCamera(60,1,0.2,300);
    camera.position.set(0,3,0);
    hyd.assetRuntime.world={renderer3d:{camera,getRenderQualityTier:()=>'low'}};
    hyd.assetRuntime.update(focus,3,0);
    assert.equal(budget.frame.profile,'Low Power');
    assert.ok(budget.frame.culled>0 && budget.frame.culled<31);
    hyd.unloadZone(zone.zoneKey);
    assert.equal(records.length,0);
  } finally {hyd.dispose();}
});

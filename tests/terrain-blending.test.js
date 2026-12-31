import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED_HUB_IDS, resolveWorldFixedHubSitePlan } from '../src/world/FixedHubSitePlans.js';
import { createRotatedObb2D, segmentToObbDistance2D, extractRealEntryLocalBounds } from '../src/world/HubSitePlanCollisionGeometry.js';
import { adaptFoundation, createGradedHeightfield, phaseOf, surfaceAt } from '../src/world/terrain/index.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import manifest from '../src/content/packs/manifest.json' with { type:'json' };

test('compact warped grading is continuous across plaza, roads and wilderness', () => {
  for (const [flatR,blendM] of [[18,22],[54,52],[96,24]]) {
    const roads = [{ax:0,az:0,bx:flatR+6,bz:9,widthM:7}];
    const natural = (x,z) => 5 + .02*x + Math.sin(z*.08);
    const build = seed => createGradedHeightfield({ seed,natural,pads:[{id:'town',x:0,z:0,flatR,blendM,targetY:5,roads}] });
    const f = build('tide'), g = build('tide'), other = build('reed');
    let diff = 0;
    for(let a=0;a<6.28;a+=.23) for(let r=flatR-2;r<flatR+blendM+3;r+=.25) {
      const x=r*Math.cos(a),z=r*Math.sin(a);
      assert.equal(f(x,z),g(x,z));
      diff += Math.abs(f(x,z)-other(x,z));
      assert.ok(Math.hypot(f(x+.01,z)-f(x,z),f(x,z+.01)-f(x,z))/.01 < .75);
      if(r>flatR+blendM) assert.equal(f(x,z),natural(x,z));
    }
    assert.ok(diff>1);
  }
});

test('rotated footprint and pier supports meet dry and coastal relief', () => {
  for(const yaw of [0,.7,1.56,2.22]) for(const slope of [.02,.22,.61]) for(const bridge of [false,true]) {
    const sample = (x,z) => 3+x*slope+z*.12;
    const a=adaptFoundation({x:0,z:0,hx:5,hz:3,yaw},sample,{waterY:3.8,bridge});
    assert.ok(a.perimeter.length>=32 && a.floorY>=4.08);
    for(const p of a.perimeter) assert.ok(a.floorY>=p.y && a.bottomY<p.y);
    const support = a.blocks.filter(b=>b.kind===(bridge?'pile':'plinth'));
    assert.equal(support.length,bridge?4:1);
    for (const b of support) {
      assert.ok(b.y-b.h/2<=sample(b.x,b.z));
      assert.ok(Math.abs(b.y+b.h/2-a.floorY)<1e-8);
    }
    assert.equal(a.apronY(0,0),a.floorY);
    assert.equal(a.apronY(20,0),sample(20,0));
    assert.ok(a.steps>0);
  }
});

test('road to sand and meadow splats are smooth and normalized', () => {
  const field={roads:[{ax:-12,az:0,bx:12,bz:0,widthM:6}],plaza:{x:-10,z:0,radiusM:5},phase:phaseOf('bay'),waterY:3.8};
  const at=z=>surfaceAt(6,z,field,5);
  for(let z=0;z<12;z+=.02) {
    const s=at(z);
    assert.ok(Math.abs(s.grass+s.sand+s.gravel+s.trim+s.stone-1)<1e-8);
    for (const k of ['stone','sand','grass','gravel','trim']) assert.ok(Math.abs(s[k]-at(z+.02)[k])<.04);
  }
  assert.equal(at(0).stone,1);
  assert.equal(surfaceAt(6,10,field,3.8).sand,1);
});

test('five world plans under rotation, using current pack bounds, keep roads clear',async()=>{
  const entries=new Map();
  for(const hub of FIXED_HUB_IDS) {
    const plan=resolveWorldFixedHubSitePlan(hub,{x:70,z:200,yawRad:.43});
    for(const b of plan.buildings) {
      if(!entries.has(b.assetId)){
        const p=manifest.packs.find(p=>p.packId===b.packId);
        const mod=await import('../src/content/packs/'+p.modulePath);
        for(const e of (mod.pack||mod.default).entries) entries.set(e.id,e);
      }
      const obb=createRotatedObb2D({cx:b.x,cz:b.z,yawRad:b.yaw,scale:b.scale,localBounds:extractRealEntryLocalBounds(entries.get(b.assetId))});
      for(const r of plan.avenues) assert.ok(segmentToObbDistance2D(obb,r.ax,r.az,r.bx,r.bz)>=r.widthM/2,b.assetId+' '+r.id);
    }
  }
});

test('hydrator replaces parity tiles with one indexed zone mesh, then releases it',async()=>{
  const h=new PackWorldHydrator({seed:'hill',sampleGroundY:(x,z)=>6+.015*x+.01*z});
  const origin={x:0,y:6,z:0}, id=FIXED_HUB_IDS[0];
  try {
    const desc=h._resolveZoneDescriptor(origin,{hubId:id,hubOrigin:origin});
    const zone=h._buildL0MasterplanZone({...desc,canonicalHubId:id,hubOrigin:origin},{plan:resolveWorldFixedHubSitePlan(id,origin)},origin,{}, {},false);
    const mesh=h.rootGroup.getObjectByName('settlement_graded_stone_and_meadow');
    assert.ok(mesh.geometry.index.count>10000);
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    assert.ok(h.rootGroup.getObjectByName('stepped_foundations_and_verges').count>0);
    assert.ok(zone.placements.buildings.length>=30);
    await zone.scope.dispose();
  } finally { await h.dispose(); }
});

import { embankments } from '../src/world/terrain/SettlementEdges.js';
import { createZoneBlending } from '../src/app/WorldBlendingRuntimeAdapter.js';

test('exposed embankments skip flat roads and blocked parcels, adapting to water level',()=>{
  const field={phase:0,roads:[{ax:-15,az:0,bx:15,bz:0,widthM:4}],waterY:3.8};
  const walls=(sample,clear=()=>true)=>embankments(field,{x:0,z:0},70,60,sample,clear);
  assert.deepEqual(walls(()=>6),[]);
  const coast=(x,z)=>z<2.4?5:3;
  assert.deepEqual(walls(coast,()=>false),[]);
  const blocks=walls(coast);
  assert.ok(blocks.some(b=>b.kind==='masonry'));
  assert.ok(blocks.some(b=>b.kind==='timber'));
  assert.ok(blocks.every(b=>b.h<=.4 && b.h>0));
});

test('walkable overlay follows actual treads, leaves upper layers alone and samples inner ridges',()=>{
  const sample=(x,z)=>6-.35*z;
  const zone=createZoneBlending({sample,seed:'iris'});
  const obb=createRotatedObb2D({cx:0,cz:0,localBounds:{min:{x:-2,y:0,z:-2},max:{x:2,y:5,z:2}}});
  const top=zone.ground(obb,'house');
  const support=zone.supportY(0,2.18,sample(0,2.18));
  assert.ok(support<top && support>=top-.18);
  assert.equal(zone.supportY(0,0,11),11);
  assert.equal(zone.supportY(60,60,5),5);
  const hill=adaptFoundation({x:0,z:0,hx:4,hz:4},(x,z)=>x===2&&z===1?7:5);
  assert.equal(hill.floorY,7);
});

import { MacroWorldGraph } from '../src/world/MacroWorldGraph.js';
test('live macro terrain on tide-2026 keeps riverbanks and bridge shoulders below the regression limit',()=>{
  const graph=new MacroWorldGraph('tide-2026');
  assert.equal(graph.levelingPads.filter(p=>p.roads?.length).length,5);
  const maxima=[];
  for(const {worldOrigin:o} of graph.fixedCoreHubs) {
    let peak=0;
    for(let a=0;a<6.28;a+=.3){
      const at=r=>graph.sampleMacro(o.x+r*Math.cos(a),o.z+r*Math.sin(a)).height;
      let last=at(0);
      for(let r=.25;r<=120;r+=.25){
        const y=at(r);
        peak=Math.max(peak,Math.abs(y-last));
        last=y;
      }
    }
    maxima.push(peak);
  }
  assert.ok(maxima[0]<.2 && Math.max(...maxima)<.8,JSON.stringify(maxima));
});

import { extractShell } from '../src/world/interior/InteriorShellSpec.js';
import { furnishInterior } from '../src/world/interior/ProceduralInteriorFurnisher.js';
import { indexInteriorAssets,interiorPacks } from '../src/world/interior/InteriorAssetCatalogIndex.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';

test('full Freeport scene builds real LOD0 geometry and validates walkable furnished floors',async t=>{
  const graph=new MacroWorldGraph('tide-2026');
  const {worldOrigin:origin,hubId}=graph.fixedCoreHubs.find(h=>h.hubId==='hub_grand_freeport');
  const spatialWorld=new SpatialWorld();
  const h=new PackWorldHydrator({seed:graph.seed,sampleGroundY:(x,z)=>graph.sampleMacro(x,z).height,spatialWorld});
  const plan=resolveWorldFixedHubSitePlan(hubId,origin);
  try {
    await h.preloadPacks([...h._extractPackIdsFromSitePlan(plan),...interiorPacks]);
    const catalog=indexInteriorAssets(interiorPacks.flatMap(id=>[...h._packEntryMapCache.get(id).values()]));
    const desc=h._resolveZoneDescriptor(origin,{hubId,hubOrigin:origin});
    const zone=h._buildL0MasterplanZone({...desc,canonicalHubId:hubId,hubOrigin:origin},{plan},origin,{}, {},true);
    try {
      const buildings=zone.placements.buildings;
      assert.equal(buildings.length,plan.buildings.length+1);
      const ids=new Set(buildings.map(b=>b.assetId));
      let calls=0,vertices=0,floors=0,items=0;
      for(const node of zone.group.children) if(ids.has(node.userData.assetId)) node.traverse(obj=>{
        if(obj.isMesh){calls++;vertices+=obj.geometry.getAttribute('position').count;}
      });
      const blocked=[];
      for(const b of buildings) {
        assert.ok(b.packBacked,b.assetId);
        if(!b.isCenterpiece) for(const r of plan.avenues)
          assert.ok(segmentToObbDistance2D(b.obb,r.ax,r.az,r.bx,r.bz)>=r.widthM/2,b.assetId);
        if(!b.interiorMeta) continue;
        const layout=furnishInterior(extractShell(b),catalog,{worldSeed:graph.seed,buildingId:b.id});
        if (/vault|exchange|gallery|chancery|luthier/.test(b.interiorRoomType)) {
          assert.ok(layout.rooms.every(r=>r.room.kind!=='cottage'),b.assetId);
          assert.ok(!layout.items.some(item=>item.role==='bed'),b.assetId);
        }
        floors+=layout.rooms.length;
        items+=layout.items.length;
        if(!layout.walkable) blocked.push(b.assetId);
      }
      t.diagnostic(JSON.stringify({buildings:buildings.length,calls,vertices,floors,items,blocked}));
      assert.ok(calls>0 && vertices>0 && floors>=34 && items>0);
      assert.deepEqual(blocked,[]);
    } finally {await zone.scope.dispose();}
  } finally {await h.dispose(); spatialWorld.dispose?.();}
});

test('outer settlements drape their own road network and do not pave bridge spans',async()=>{
  const h=new PackWorldHydrator({seed:'ridge',sampleGroundY:(x,z)=>7+(z-750)*.03});
  const origin={x:720,z:750,y:7};
  const context={settlementId:'private_hills',plazaCenterX:720,plazaCenterZ:750,roadSegments:[
    {ax:630,az:750,bx:810,bz:750,widthM:5},
    {ax:720,az:752,bx:720,bz:787,widthM:6,isBridgeSpan:true},
  ]};
  try {
    const desc=h._resolveZoneDescriptor(origin,context);
    assert.equal(desc.isL0Masterplan,false);
    const zone=h._buildOuterProceduralZone(desc,origin,context,false);
    try {
      const mesh=zone.group.getObjectByName('settlement_graded_stone_and_meadow');
      const {position,color}=mesh.geometry.attributes;
      assert.ok(color.array.every(Number.isFinite));
      assert.equal(position.count,61*61+9*(1+Math.ceil(96/1.4)));
      assert.ok(zone.placements.buildings.length>0);
      for(const b of zone.placements.buildings) {
        assert.ok(zone.supportY(b.x,b.z,0)>=b.y-.01);
        for(const r of zone.roadCorridors)
          assert.ok(segmentToObbDistance2D(b.obb,r.ax,r.az,r.bx,r.bz)>=r.halfWidth);
      }
    } finally {await zone.scope.dispose();}
  } finally {await h.dispose();}
});

test('curved plan streets share cross sections and preserve the two endpoints',async()=>{
  const h=new PackWorldHydrator();
  try {
    const points=[{x:-20,z:1},{x:0,z:10},{x:15,z:8}];
    const roads=h._extractAvenueSegmentsWorld({avenues:[{points,widthM:6}]},{x:0,z:0});
    assert.ok(roads.length>20);
    assert.equal(roads[0].ax,-20);
    assert.ok(Math.abs(roads.at(-1).bx-15)<1e-6);
    for(let i=1;i<roads.length;i++) {
      const a=roads[i-1],b=roads[i];
      assert.deepEqual(a.endNormal,b.startNormal);
      assert.equal(a.bx,b.ax);
      assert.equal(a.bz,b.az);
      assert.ok(Math.hypot(b.startNormal.x,b.startNormal.z)>.99);
    }
  } finally {await h.dispose();}
});

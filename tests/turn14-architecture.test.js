import test from 'node:test';
import assert from 'node:assert/strict';
import { grid,finish } from '../src/core/VoxelV3SurfaceCraft.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { extractShell } from '../src/world/interior/InteriorShellSpec.js';
import { furnishInterior } from '../src/world/interior/ProceduralInteriorFurnisher.js';
import { surveyFurnishedLayout } from '../src/world/architecture/BuildingSurvey.js';
import { inspectArchitecture } from '../scripts/engineering/check-architecture.mjs';
import { createInteriorRuntime } from '../src/app/InteriorFurnishingRuntimeAdapter.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { surveyAttachment } from '../src/core/geometry/AttachmentSurvey.js';

const at=(x,y,z)=>[(x-32)/8,(y-2)/8,(z-48)/8];
const slot=(id,kind,at,sizeM,options)=>({id,kind,at,sizeM,options,yaw:0});
const address={regionId:'harbour',placementId:'plot_07',layoutOverrides:{flight:'east',tiles:'white'}};
const has=(result,code)=>result.findings.some(f=>f.code===code);

// Build through the production V3 mesher. The landing, connecting stair and
// finish are selected independently. Both LODs come from one authoring grid.
function building({gap=false,closed=false,ignored=false,wrongFlight=false,stale=false}={}) {
  const built=[];
  const rooms=[
    {roomId:'shop',floorId:0,kind:'shop',x:0,z:-1,hx:3,hz:3.25,floorY:0,ceiling:5,
      doors:[{x:0,z:-3.5,hx:.75,hz:.6}]},
    {roomId:'tower',floorId:1,kind:'library',x:0,z:3.75,hx:3,hz:1,floorY:2.5,ceiling:2.5},
  ];
  const roomKit={
    slots:[
      slot('plan','plan',[0,0,0],[8,6,12],['home']),
      slot('flight','stair',[0,0,0],[6,2.5,10],['east','west']),
      slot('tiles','floor',[0,0,-1],[6,.125,6.5],['white','red']),
    ],
    variants:[
      {id:'home',kind:'plan',rooms,connectors:[{id:'flight',kind:'stair',from:'shop',to:'tower'}],
        targets:[{id:'shop',kind:'room',at:at(32,2,24)},{id:'tower',kind:'tower',at:at(32,22,76)}],
        parts:[{id:'tiles',roomId:'shop'}]},
      ...['west','east'].map((id,i)=>({id,kind:'stair',widthM:1.5,
        points:[at(i?44:20,2,24),at(i?44:20,22,76)]})),
      {id:'white',kind:'floor',material:'chalk'},{id:'red',kind:'floor',material:'clay'},
    ],
  };
  const buildingMeta={stories:2,floors:[{floorId:0,topY:0},{floorId:1,topY:2.5}],
    colliders:closed?[{isTrigger:false,bounds:{min:{x:-.75,y:0,z:-4.5},max:{x:.75,y:2,z:-4.25}}}]:[]};
  const architecture={entrances:[{id:'street',kind:'outside',at:at(32,2,6)}],
    attachments:[{id:'lintel',patches:[{axis:[0,1,0],samples:[at(14.5,10,13),at(18.5,10,13)]}]}]};
  return {id:'harbour_house',category:'building',interiorMode:'procedural',architecture,roomKit,buildingMeta,built,
    shellSpec:{rooms:[{roomId:'obsolete',x:200,z:200,hx:1,hz:1}]},
    buildVisual(ctx) {
      const {layout}=ctx;
      const g=grid(64,48,96,1/8);
      const stone=0x80684f;
      const tiles=layout.slots.find(s=>s.id==='tiles');
      g.box(0,0,0,63,1,95,ignored || tiles.material==='chalk'?0xefeeea:0x873114);
      g.box(6,2,12,57,45,87,stone);
      g.clearBox(8,2,14,55,43,85);
      g.clearBox(26,2,12,37,19,13);
      g.box(8,2,70,55,21,85,stone);
      const x=wrongFlight?20:32+layout.connectors[0].points[0][0]*8;
      for (let i=0;i<10;i++) g.box(x-6,2,30+i*4,x+5,3+i*2,33+i*4,stone);
      if (gap) g.clearBox(14,8,12,15,9,13);
      const h=finish(this.id,g,ctx,{interiorMeta:{floors:[0,2.5],variantKey:stale?'old':layout.variantKey,
        plan:{a:6,b:57,c:12,d:87,grade:2,plate:44}}});
      for (const b of h.object3D.buffers) for (let i=1;i<b.positions.length;i+=3) b.positions[i]-=.25;
      h.bounds.min.y-=.25;
      h.bounds.max.y-=.25;
      built.push(h);
      return h;
    }};
}

async function hydrator(t,entry) {
  const world=new PackWorldHydrator({seed:'rain',generatorVersion:4,
    packLoader:{loadPack:async()=>({entries:[entry]})}});
  t.after(()=>world.dispose());
  await world.preloadPacks(['pack_homes']);
  return {world,place:ctx=>world._instantiatePackAssetSync('pack_homes',entry.id,ctx)};
}

test('world cache, live room entry and furnished routes all consume the selected physical shell',async t=>{
  const entry=building();
  const {place}=await hydrator(t,entry);
  const root=place(address);
  assert.ok(root);
  const {interiorMeta:meta}=root.userData;
  assert.equal(meta.architecture.status,'passed');
  assert.deepEqual(meta.layoutOverrides,{plan:'home',flight:'east',tiles:'white'});
  assert.equal(meta.layout.connectors[0].points[0][0],1.5);
  const copy=place({...address,layoutOverrides:meta.layoutOverrides});
  assert.notEqual(copy,root);
  assert.equal(copy.children[0].geometry,root.children[0].geometry);
  assert.equal(entry.built.length,1);
  const west=place({...address,layoutOverrides:{...meta.layoutOverrides,flight:'west'}});
  assert.notEqual(west.userData.interiorMeta.variantKey,meta.variantKey);
  assert.notEqual(west.children[0].geometry,root.children[0].geometry);
  assert.equal(west.userData.interiorMeta.layout.connectors[0].points[0][0],-1.5);
  assert.equal(place({...address,layoutOverrides:{flight:'bad'}}),null);
  assert.equal(entry.built.length,2);
  assert.equal(place({...address,scale:.5}),null);
  assert.notEqual(place({...address,placementId:'plot_08'}).userData.interiorMeta.variantKey,meta.variantKey);
  assert.ok(entry.built.every(h=>h.disposed));

  const b={id:'plot_07',x:7,y:1,z:9,yaw:0,interiorMeta:meta,shellSpec:entry.shellSpec};
  let plan;
  const runtime=createInteriorRuntime({
    enterBuildingInterior(row){plan=furnishInterior(extractShell(row),new Map(),row);},
    leaveBuildingInterior(){plan=null;},
  },'rain');
  await runtime.update(1,{getHydratedInteractiveProps:()=>({buildingsWithRooms:[b]})},{position:b});
  assert.deepEqual(plan.rooms.map(r=>r.room.roomId),['shop','tower']);
  assert.ok(plan.walkable);
  assert.equal(plan.access.routes[1].returnPath.at(-1)[1],0);
  const blocked=surveyFurnishedLayout(meta.layout,[{x:0,z:-4.375,y:0,base:0,hx:.75,hz:.125,height:1.8}]);
  assert.equal(blocked.status,'failed');
  assert.ok(has(blocked,'blocked'));
  const closed=furnishInterior(extractShell(b),new Map(),{blocked:(x,y,z)=>z===12 && y===2});
  assert.equal(closed.walkable,false);
  assert.equal(closed.items.length,0);
  assert.equal(surveyFurnishedLayout(meta.layout,[]).status,'passed');
  await runtime.dispose();
  assert.equal(plan,null);
});

test('engineering checks real substitutions and both emitted pitches, then releases every handle',()=>{
  const entry=building();
  const result=inspectArchitecture(entry).world;
  assert.equal(result.status,'passed',JSON.stringify(result.findings));
  assert.equal(result.variants.length,3);
  assert.equal(new Set(result.variants.map(v=>v.variantKey)).size,3);
  for (const variant of result.variants) {
    assert.deepEqual(variant.lods.map(l=>l.cellM),[.125,.25]);
    for (const lod of variant.lods) {
      assert.equal(lod.access.routes.length,2);
      assert.equal(lod.attachments[0].coverage,1);
    }
  }
  assert.equal(entry.built.length,6);
  assert.ok(entry.built.every(h=>h.disposed));
  const ignored=inspectArchitecture(building({ignored:true})).world;
  assert.equal(ignored.status,'failed');
  assert.ok(has(ignored,'unchanged_slot'));
});

test('independent targets cannot be hidden by the layout and absent joints stay unverified',async t=>{
  const missing=building();
  missing.architecture.attachments=[];
  const {place}=await hydrator(t,missing);
  assert.equal(place(address),null);
  const review=inspectArchitecture(missing);
  assert.ok(review.issues.includes('world_unverified'));
  assert.ok(has(review.world,'missing_contact'));
  const wing=building();
  wing.architecture.targets=[{kind:'wing',id:'side',at:at(6,2,32)}];
  const rejected=inspectArchitecture(wing);
  assert.ok(rejected.issues.includes('world_failed'));
  assert.ok(has(rejected.world,'target_outside_rooms'));
  assert.ok(rejected.world.variants.every(v=>v.lods.every(l=>l.access.routes.some(r=>r.targetId==='side' && r.firstBlock))));
});

test('a side route, a static collider, a stale build receipt and an unsupported joint cannot admit a placement',async t=>{
  for (const [options,code] of [[{gap:true},'gap'],[{closed:true},'blocked'],
    [{wrongFlight:true},'missing_flight'],[{stale:true},'layout_not_built']]) {
    const entry=building(options);
    const {world,place}=await hydrator(t,entry);
    assert.equal(place(address),null,code);
    assert.equal(world._prototypeTemplateCache.size,0);
    const result=inspectArchitecture(entry).world;
    assert.equal(result.status,'failed');
    assert.ok(has(result,code),JSON.stringify(result.findings));
    assert.ok(entry.built.every(h=>h.disposed));
  }
});

for (const seed of ['rain','mist']) test('interior controller rechecks active furniture sockets and releases the room: '+seed,async t=>{
  const {place}=await hydrator(t,building());
  const {interiorMeta,shellSpec}=place(address).userData;
  const controller=new InteriorFurnishingAndFurnitureInteraction();
  t.after(()=>controller.dispose());
  const runtime=createInteriorRuntime(controller,seed);
  const b={id:'plot_07',x:12,y:0,z:9,yaw:Math.PI/2,interiorMeta,shellSpec};
  await runtime.update(1,{getHydratedInteractiveProps:()=>({buildingsWithRooms:[b]})},{position:b});
  const session=await controller.enterBuildingInterior({buildingId:b.id});
  assert.equal(session.roomsCount,2);
  assert.equal(session.plan.access.status,'passed');
  assert.ok(session.plan.items.length,JSON.stringify(session.plan.rejectedAccess?.findings));
  assert.ok(session.plan.access.routes.length>2);
  assert.equal(session.plan.rejectedAccess,undefined);
  await runtime.dispose();
  assert.equal(session.interiorScope.disposed,true);
});

test('two positions on the same voxel face do not provide two independent supports',()=>{
  const g={dimX:2,dimY:2,dimZ:2,origin:[0,0,0],cellM:1,solid:()=>true};
  const samples=[[.1,1,.2],[.8,1,.7]];
  const result=surveyAttachment(g,{id:'post',patches:[{axis:[0,1,0],samples}]});
  assert.equal(result.status,'unverified');
  assert.ok(has(result,'single_contact'));
});

test('real auction house keeps its two measured tower gaps separate from missing street evidence',async()=>{
  const {pack}=await import('../src/content/packs/buildings_civic/index.js');
  const entry=pack.entries.find(e=>e.id==='c1_civic_morningstar_stepped_vault_auction_hall');
  // LA02 rebuilt the auction hall across split grids (root 256x256x256 + east 48x256x256, 272 X-span).
  // BuildingSurvey only accepts a single grid matching handle.bounds, so probes stay unverified
  // rather than fabricating clearance or comparing against pre-LA02 gap measurements.
  const samples=[[-2.0703125,8.59375,-.9765625],[.1953125,8.59375,1.2890625]];
  const architecture={attachments:[{id:'tower',patches:[{axis:[0,1,0],samples}]}]};
  const result=inspectArchitecture({...entry,architecture}).world;
  const [near,far]=result.variants[0].lods;
  assert.equal(near.access.status,'unverified');
  assert.equal(has(result,'story_count'),false);
  assert.ok(has(result,'missing_grid'));
  assert.ok(has(result,'floor_height'));
  assert.deepEqual([near,far].map(l=>l.attachments[0].status),['unverified','unverified']);
  assert.equal(result.status,'failed');
});

test('fixed site hydrates the selected kit, skips a rejected plot and restores the same layout on zone reload',async t=>{
  const home=building(), invalid={...building({gap:true}),id:'gap_house'};
  const hubOrigin={x:0,y:4,z:0}, site={hubId:'hub_grand_freeport',hubOrigin};
  const plan={buildings:[home,invalid].map((entry,i)=>({
    id:'plot_'+i,assetId:entry.id,packId:'pack_homes',x:32,z:i*25,layoutOverrides:address.layoutOverrides,
  }))};
  const world=new PackWorldHydrator({seed:'rain',fixedHubSitePlansModule:{
    resolveWorldFixedHubSitePlan:()=>plan,
  },packLoader:{loadPack:async id=>({entries:id==='pack_homes'?[home,invalid]:[]})}});
  t.after(()=>world.dispose());
  const zone=await world.primeSpawnPlaza(hubOrigin,site);
  const read=()=>world.getHydratedInteractivePropsAndRooms().buildingsWithRooms;
  const [placed]=read();
  assert.deepEqual(read().map(b=>b.id),['plot_0']);
  assert.equal(placed.interiorMeta.layoutOverrides.flight,'east');
  assert.deepEqual(placed.rooms.map(r=>r.roomId),['shop','tower']);
  assert.deepEqual(placed.shellSpec.rooms,placed.rooms);
  world.unloadZone(zone.zoneKey);
  assert.deepEqual(read(),[]);
  await world.primeSpawnPlaza(hubOrigin,site);
  assert.equal(read()[0].interiorMeta.variantKey,placed.interiorMeta.variantKey);
  assert.equal(home.built.length,1);
  assert.ok(invalid.built.length>=1 && invalid.built.every(h=>h.disposed));
});

test('a low overhead obstruction removes only the unsafe secondary socket, even when the floor is clear',async t=>{
  const {place}=await hydrator(t,building());
  const shell=extractShell(place(address).userData);
  const desk={assetId:'reading_desk',role:'desk',hx:.45,hz:.28,base:0,height:.8,
    interactionType:'read',wealthTier:0,approach:{x:-.34,z:.9},
    approaches:[{x:-.34,z:.9},{x:.34,z:.9}]};
  const catalog=new Map([['desk',[desk]]]);
  const options={worldSeed:'rain',buildingId:'plot_07'};
  const tower=plan=>plan.items.find(i=>i.roomId==='tower');
  const before=tower(furnishInterior(shell,catalog,options));
  assert.deepEqual(before.socketIndices,[0,1]);
  const {origin,cellM}=shell.architecture;
  const {x,z}=before.socketPoints[1];
  const obstacle=[x,2.5+1.5,z].map((v,i)=>Math.floor((v-origin[i])/cellM+1e-9));
  const result=furnishInterior(shell,catalog,{...options,
    blocked:(a,b,c)=>a===obstacle[0] && b===obstacle[1] && c===obstacle[2]});
  assert.equal(result.rejectedAccess,undefined);
  assert.equal(result.access.status,'passed');
  assert.deepEqual(tower(result).socketIndices,[0]);
});

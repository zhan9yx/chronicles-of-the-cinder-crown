import test from 'node:test';
import assert from 'node:assert/strict';
import manifest from '../src/content/packs/manifest.json' with {type:'json'};
import { captureShellRooms,extractShell } from '../src/world/interior/InteriorShellSpec.js';
import { indexInteriorAssets,interiorPacks } from '../src/world/interior/InteriorAssetCatalogIndex.js';
import { roomGrammar } from '../src/world/interior/RoomArchetypeGrammar.js';
import { circulation,fits,floodRoom,overlaps,reachable } from '../src/world/interior/InteriorCirculation.js';
import { furnishInterior } from '../src/world/interior/ProceduralInteriorFurnisher.js';
import { createInteriorRuntime, interactWithInterior } from '../src/app/InteriorFurnishingRuntimeAdapter.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { buildHouse } from '../src/core/VoxelV3Architecture.js';
import * as THREE from 'three';

const entries=[];
for(const id of interiorPacks) {
  const spec=manifest.packs.find(p=>p.packId===id);
  const mod=await import('../src/content/packs/'+spec.modulePath);
  entries.push(...(mod.pack||mod.default).entries);
}
const catalog=indexInteriorAssets(entries);
function shellFor(kind,count) {
  return extractShell({shellSpec:{rooms:Array.from({length:count},(_,floorId)=>({
    floorId,kind,hx:6,hz:5,ceiling:3,flue:'west',
    doors:[{x:0,z:4.1,hx:.85,hz:.9}],windows:[{x:2,z:-4.5,hx:.8,hz:.5}],
    stairs:count>1?[{x:-4.8,z:1,hx:.72,hz:1.9}]:[],
  }))}});
}
for(const kind of Object.keys(roomGrammar)) test(kind+' placement, contacts, stacking and replay',()=>{
  const signatures=new Set();
  for(const count of [1,2]) for(const worldSeed of ['fog','clear','rain','wind']){
    const shell=shellFor(kind,count), options={worldSeed,buildingId:'b'};
    const plan=furnishInterior(shell,catalog,options);
    assert.deepEqual(plan,furnishInterior(shell,catalog,options));
    signatures.add(JSON.stringify(plan.items.map(p=>[p.assetId,p.x,p.z])));
    for(const {room,items} of plan.rooms) {
      assert.ok(items.length>=4);
      assert.equal(items[0].role,roomGrammar[kind][0]);
      const flood=floodRoom(room,items);
      assert.ok(flood.walkable);
      for(const p of items.filter(i=>i.interactionType && i.socketPoints.length)) {
        assert.ok(p.socketIndices.includes(0));
        for(const index of p.socketIndices) assert.ok(flood.canReach(p.socketPoints[index]));
      }
      for(const [i,p] of items.entries()) {
        assert.ok(fits(room,p,-1e-6));
        assert.ok(!circulation(room).exclusions.some(e=>overlaps(p,e)));
        assert.ok(p.y+p.base+p.height<=room.floorY+room.ceiling);
        if(p.parentId){
          const parent=items.find(t=>t.id===p.parentId);
          assert.equal(p.y+p.base,parent.y+parent.surfaceTopY);
          assert.ok(parent.supports.some(s=>Math.abs(p.x-parent.x-s.x)+p.hx<=s.hx+1e-8 && Math.abs(p.z-parent.z-s.z)+p.hz<=s.hz+1e-8));
        }
        for(const q of items.slice(0,i)) if(q.id!==p.parentId && overlaps(q,p))
          assert.ok(q.y+q.height<=p.y || p.y+p.height<=q.y);
      }
      if (kind==='tavern') {
        assert.ok(items.some(p=>p.parentId));
        assert.ok(items.some(p=>p.role==='chair'));
      }
    }
  }
  assert.equal(signatures.size,8);
});

test('baked mode, concave rooms and a deliberately blocked route',()=>{
  const shell=shellFor('smithy',1);
  assert.equal(furnishInterior({...shell,mode:'baked'},catalog,{}).items.length,0);
  assert.equal(fits({...shell.rooms[0],polygon:[[-5,-5],[5,-5],[5,5],[1,5],[1,0],[-1,0],[-1,5],[-5,5]]},
    {x:0,z:1,hx:2,hz:2}),false);
  assert.equal(reachable(shell.rooms[0],[{x:0,z:0,hx:6,hz:.3},{x:2,z:-3,hx:.5,hz:.5,interactionType:'craft',access:{x:2,z:-2}}]),false);
});

test('shell-only V3 retains stairs without baked furniture',()=>{
  const h=buildHouse('house',{shellOnly:true},'thatch');
  assert.equal(h.interiorMeta.interiorMode,'procedural');
  assert.deepEqual(h.interiorMeta.furnitureZones,[]);
  assert.ok(h.interiorMeta.stairwell);
  h.dispose();
});

test('real V3 tailor entry through adapter binds sockets, then leaves cleanly',async()=>{
  const entry=entries.find(e=>e.id==='c8_shop_brocade_tailor_atelier');
  let grid;
  const h=entry.buildVisual({inspectGrid:g=>{grid=g;}});
  const b={id:'tailor',assetId:entry.id,x:12,z:5,y:2,yaw:.5,scale:1.25,interiorRoomType:'tailor',
    buildingMeta:entry.buildingMeta,interiorMeta:captureShellRooms(h.interiorMeta,grid)};
  h.dispose();
  const scene=new THREE.Scene(), ctrl=new InteriorFurnishingAndFurnitureInteraction({scene});
  const runtime=createInteriorRuntime(ctrl,'rain');
  try {
    await runtime.update(1,{getHydratedInteractiveProps:()=>({buildingsWithRooms:[b]})},{position:b});
    const session=await ctrl.enterBuildingInterior({buildingId:b.id});
    assert.ok(session.plan.walkable);
    assert.ok(session.placedItems.some(a=>a.craftingStationType==='tailoring'));
    assert.ok(session.socketIds.length>0);
    const station=session.placedItems.find(a=>a.craftingStationType==='tailoring');
    const item=session.plan.items.find(p=>p.assetId===station.assetId && p.floorId===station.floorId);
    const c=Math.cos(b.yaw),s=Math.sin(b.yaw);
    const hero={id:'tester',floorId:item.floorId,position:{
      x:b.x+(item.access.x*c+item.access.z*s)*b.scale,
      z:b.z+(-item.access.x*s+item.access.z*c)*b.scale,
      y:station.position.y,
    }};
    const game={party:[hero],interiorFurnitureController:ctrl};
    const nearest=ctrl.findNearestInteractableFurniture(hero,0,2.6,{floorId:hero.floorId});
    assert.equal(nearest.instanceId,station.instanceId);
    assert.ok(Math.hypot(nearest.worldApproachPos.x-hero.position.x,nearest.worldApproachPos.z-hero.position.z)<1e-6);
    hero.position.y+=4;
    assert.equal(interactWithInterior(game),false);
    hero.position.y-=4;
    assert.ok(interactWithInterior(game));
    assert.equal(hero.activeCraftingSession.stationType,'tailoring');
    assert.ok(interactWithInterior(game));
    assert.equal(ctrl.getActiveSessionForActor(hero.id),null);
    await runtime.update(1,null,null);
    assert.equal(ctrl.listPlacedFurniture().length,0);
  } finally {await ctrl.dispose();}
});

test('specialized room names keep their identity while inheriting the public building grammar',()=>{
  const kinds=['supply_vault_1f','quartermaster_2f','ledger_gallery_3f','cottage'];
  const {rooms}=extractShell({interiorRoomType:'supply_vault',shellSpec:{
    rooms:kinds.map((kind,floorId)=>({kind,floorId,x:0,z:0,hx:4,hz:5}))}});
  assert.deepEqual(rooms.map(r=>r.kind),kinds);
  assert.deepEqual(rooms.map(r=>r.grammarKind),['shop','shop','library','cottage']);
});

test('portal on the outer face of a wall uses an inner approach without bridging a gap or blockage',()=>{
  const room=shellFor('shop',1).rooms[0];
  const door={x:0,z:5.25,hx:1,hz:.1875};
  room.doors=[door];
  assert.ok(floodRoom(room,[],.1,.30).walkable);
  assert.equal(door.z,5.25);
  assert.ok(!floodRoom(room,[{x:0,z:4.8,hx:1,hz:.3}],.1,.30).walkable);
  assert.ok(!floodRoom({...room,doors:[{...door,z:6}]},[],.1,.30).walkable);
  assert.ok(!floodRoom({...room,doors:[{...door,x:6}]},[],.1,.30).walkable);
  assert.ok(!floodRoom({...room,doors:[{...door,hx:.22}]},[],.1,.30).walkable);
});

test('a clipped hall uses its captured walking perimeter while retaining the smaller furniture core',()=>{
  const room={floorId:0,floorY:0,kind:'auction_hall',x:0,z:0,hx:4,hz:3,
    doors:[{x:0,z:4.2,hx:1,hz:.19}],stairs:[{x:-2,z:.65,hx:.56,hz:2.35}]};
  const outer={...room,hx:5,hz:4,obstacles:[],stairs:[{...room.stairs[0],landing:'south'}]};
  const read=(rooms,measured)=>extractShell({shellSpec:{rooms},interiorMeta:{shellRooms:[measured]}}).rooms[0];
  const hall=read([room],outer);
  assert.ok(floodRoom(hall,[]).walkable);
  assert.ok(!fits(hall,{x:0,z:3.5,hx:.25,hz:.25}));
  const blocked=read([room],{...outer,obstacles:[{x:0,z:3.65,hx:1,hz:.32}]});
  assert.ok(!floodRoom(blocked,[]).walkable);
  assert.equal(read([room,room],outer).walkBounds,undefined);
  assert.equal(read([room],{...outer,floorY:3.5}).walkBounds,undefined);
});

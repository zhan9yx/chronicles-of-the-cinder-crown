import test from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ComplexWorld } from '../src/app/ComplexWorld.js';
import { UnifiedWorldRuntime } from '../src/app/UnifiedWorldRuntime.js';
import { restoreServices } from '../src/app/SessionServices.js';
import { computeCanonicalStateHash } from '../src/network/WireProtocol.js';
import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';

const siteId='harbour';
const digest=value=>createHash('sha256').update(value).digest('hex');
const spec={
  id:'guesthouse',version:1,revision:2,
  modules:['bay','suite'].map(id=>({id,interfaceId:'bay',sizeM:[8,3,8]})),
  groups:[{id:'rooms',atM:[0,0,0],turn:0,repeat:[2,1,1],choices:['bay','suite']}],
  streets:[{group:'rooms',index:[0,0,0],port:'street'}]
};
const change={group:'rooms',index:[1,0,0],pin:'suite',roomId:'201',revision:1,serviceRefs:{chest:'locker201'}};
const at=(x,z)=>[(x+.5)*.25,0,(z+.5)*.25];
const id=i=>JSON.stringify([siteId,spec.id,'rooms',i,0,0]);
const key=(i,port)=>JSON.stringify([id(i),port]);

// A street door, an internal opening and a separate collision probe per lot.
// The overlap is the sweep gutter that witnesses the same step on both sides.
function measure(site,closed) {
  const cells=site.query(site.plan);
  function solid(x,y,z) {
    if (!y) return true;
    if (x===3 || x===60) return z>=3 && z<=25;
    if (z===3 || z===25) return x>=3 && x<=60 && (z===3 || x<13 || x>19);
    return x===31 && z>=3 && z<=25 && (z<13 || z>19);
  }
  const grid={origin:[0,-.25,0],dimX:64,dimY:14,dimZ:32,cellM:.25,solid};
  const blocked=(x,y,z)=>closed && x===31 && y>0 && z>=13 && z<=19;
  const interiors=[
    {cellId:id(0),grid:{...grid,dimX:35},blocked,ports:[
      {port:'street',at:at(16,28)},{port:'east',at:at(29,16)}]},
    {cellId:id(1),grid,blocked,ports:[{port:'west',at:at(34,16)},{port:'bed',at:at(48,16)}]},
  ];
  const side=(i,port,steps)=>({cellId:id(i),port,at:[8,0,4.125],normal:[i?-1:1,0,0],
    widthM:1.5,clearHeightM:2.5,open:true,walkCells:steps.map(x=>at(x,16))});
  const portals=[{left:side(0,'east',[29,30,31]),right:side(1,'west',[34,33,32])}];
  return {cells,interiors,portals,targets:[key(1,'bed')]};
}

function fixture(t) {
  const scene=new THREE.Group(),material=new THREE.MeshBasicMaterial();
  const geometry=new THREE.BoxGeometry(),released=[],acquired=[],transitions=[];
  const library=new Map(),digests={};
  for (const {id:module} of spec.modules) {
    const levels=[0,1,2].map(()=>({geometry,channel:'opaque_voxel',
      digest:digest(module),dynamic:['hinge']}));
    library.set(module,levels);
    digests[module]=levels.map(l=>l.digest);
  }
  const state={closed:false,revision:1,occupied:[id(0)],pinned:[],slow:null,background:[]};
  const config={siteId,spec,sample:()=>({heightM:0,waterY:null,material:'stone'}),
    library,scene,sectorM:8,materials:new Map([['opaque_voxel',material]]),
    caps:{near:2,mid:1,far:1},frameCaps:{calls:2,vertices:48,bytes:100000},
    review:{status:'passed',siteId,planId:spec.id,revision:spec.revision,digests,findings:[],
      planDigest:computeCanonicalStateHash(readComplexPlan(spec)),
      reviewDigest:digest('synthetic test fixture')},
    measure:site=>measure(site,state.closed),
    interest:(site,pos)=>({box:site.plan,revision:state.revision,focus:[pos.x,pos.y,pos.z],
      occupied:state.occupied,pinned:state.pinned,visible:[]}),
    otherRoots:()=>state.background,
    onTransition:(address,result)=>transitions.push({address,result}),
    async acquire({cell,request,parts}) {
      if (state.fail===cell.id) throw Error('collision grid unavailable');
      const root=new THREE.Group();
      root.name=cell.id;
      acquired.push({cell,request,parts,root});
      if (state.slow===cell.id) await new Promise(resolve=>{state.resume=resolve;});
      return {root,release(){released.push(root);root.removeFromParent();}};
    }
  };
  const game={seed:7,worldPorts:{complexes:[config]},party:[{id:'guest',position:{x:2,y:0,z:4}}],
    worldClock:{getActivePauseReasons:()=>[]},combat:{inCombat:false,combatants:new Map()},worldEntities:[]};
  const world=new ComplexWorld(game);
  const active=()=>world.active.get(siteId);
  function step(patch={},hidden=false) {
    Object.assign(state,patch);
    state.revision++;
    world.step(game.party[0].position,hidden);
    return active().pending;
  }
  t.after(()=>{world.dispose();geometry.dispose();material.dispose();});
  return {game,world,config,state,active,scene,step,acquired,released,transitions};
}

test('a measured crossing keeps the old collision set and static batch until the next side is ready',async t=>{
  const f=fixture(t);
  f.world.restore();
  const entry=f.active(),proof=entry.site.travel(f.config.measure(entry.site));
  assert.equal(proof.status,'passed',JSON.stringify(proof.findings));
  assert.deepEqual(proof.paths[0].outbound,[key(0,'street'),key(0,'east'),key(1,'west'),key(1,'bed')]);
  const initial=await f.step();
  assert.equal(initial.report.cost.calls,1);
  assert.equal(initial.report.cost.vertices,24);
  const mesh=f.scene.children.find(r=>r.isInstancedMesh),door=f.acquired[0];
  assert.deepEqual(mesh.userData.instanceIds,[id(0)]);
  assert.equal(door.request.interior,true);
  assert.deepEqual(door.parts.dynamic,['hinge']);
  const next=f.step({pinned:[id(1)],slow:id(1)});
  assert.deepEqual(f.scene.children,[mesh,door.root]);
  assert.equal(f.acquired[1].root.parent,null);
  assert.deepEqual(f.released,[]);
  f.state.resume();
  assert.equal((await next).report.cost.vertices,48);
  assert.ok(f.scene.children.includes(mesh));
  assert.equal(f.scene.children.filter(r=>r.isInstancedMesh).length,2);
  assert.equal(f.acquired.length,2);
  const move=await f.step({occupied:[id(1)],pinned:[],slow:null});
  assert.ok(move.ok);
  assert.equal(mesh.parent,null);
  assert.deepEqual(f.released,[door.root]);
  assert.equal(f.scene.children.length,2);
  f.world.step(f.game.party[0].position,false);
  assert.equal(f.transitions.length,3);
  assert.ok((await f.step({},true)).ok);
  assert.equal(f.scene.children.length,0);
  assert.equal(f.released.length,2);
});

test('near-slot overflow and whole-frame rejection keep the last successful segment mounted',async t=>{
  const f=fixture(t);
  f.world.restore();
  assert.ok((await f.step()).ok);
  const prior=[...f.scene.children],requests=f.active().stream.current();
  f.config.caps.near=1;
  assert.equal((await f.step({pinned:[id(1)]})).reason,'blocked');
  assert.deepEqual(f.scene.children,prior);
  f.config.caps.near=2;
  const background=new THREE.Mesh(f.config.library.get('bay')[0].geometry,f.config.materials.get('opaque_voxel'));
  const rejected=await f.step({background:[background]});
  assert.equal(rejected.reason,'budget_exceeded');
  assert.equal(rejected.report.cost.calls,3);
  assert.deepEqual(f.active().stream.current(),requests);
  assert.deepEqual(f.released,[f.acquired[1].root]);
  assert.deepEqual(f.scene.children,prior);
  assert.ok((await f.step({background:[]})).ok);
  assert.equal(f.scene.children.length,4);
});

test('a collision import failure leaves the old door usable and retry replaces only its instance buffers',async t=>{
  const f=fixture(t);
  f.world.restore();
  await f.step();
  const before=[...f.scene.children],mesh=before.find(r=>r.isInstancedMesh);
  let buffers=0,geometry=0;
  mesh.addEventListener('dispose',()=>buffers++);
  mesh.geometry.addEventListener('dispose',()=>geometry++);
  const failure=await f.step({occupied:[id(1)],fail:id(1)});
  assert.equal(failure.reason,'load_failed');
  assert.deepEqual(f.scene.children,before);
  assert.equal(buffers,0);
  assert.equal(f.released.length,0);
  assert.ok((await f.step({fail:null})).ok);
  assert.equal(buffers,1);
  assert.equal(geometry,0);
  assert.equal(f.released.length,1);
  assert.deepEqual(f.scene.children.find(r=>r.isInstancedMesh).userData.instanceIds,[id(1)]);
});

test('superseded imports and already-disposed worlds never mount or notify a late result',async t=>{
  for (const dispose of [false,true]) {
    const f=fixture(t);
    f.world.restore();
    await f.step();
    const next=f.step({occupied:[id(1)],slow:id(1)});
    if (dispose) f.world.dispose();
    else await f.step({occupied:[id(0)],slow:null});
    f.state.resume();
    assert.equal((await next).ok,false);
    await Promise.resolve();
    const late=f.acquired[1].root;
    assert.equal(late.parent,null);
    assert.equal(f.released.filter(root=>root===late).length,1);
    assert.equal(f.scene.children.length,dispose?0:2);
    assert.equal(f.transitions.length,dispose?1:2);
    assert.ok(f.transitions.every(e=>e.result.ok && e.address===siteId));
  }
});

test('a host changing the pinned variant invalidates an import before the next render tick',async t=>{
  const f=fixture(t);
  f.game.multiplayerRuntime={session:{roomId:'party',role:'host'}};
  f.world.restore();
  await f.step();
  const previous=[...f.scene.children];
  const pending=f.step({occupied:[id(1)],slow:id(1)});
  const stale=f.acquired[1],pin=stale.cell.module==='bay'?'suite':'bay';
  assert.equal(f.world.change(siteId,{...change,pin}).changed,true);
  f.state.resume();
  const result=await pending;
  await Promise.resolve();
  assert.ok(stale.root.parent===null,'old variant mounted after the pin was replaced');
  assert.equal(result.ok,false);
  assert.deepEqual(f.scene.children,previous);
  assert.equal(f.released.filter(root=>root===stale.root).length,1);
  assert.equal(f.transitions.length,1);
  f.state.slow=null;
  f.world.step(f.game.party[0].position,false);
  assert.ok((await f.active().pending).ok);
  assert.equal(f.active().stream.current()[0].module,pin);
  assert.equal(f.acquired.at(-1).root.parent,f.scene);
});

test('unverified terrain, missing or stale approval and a physically blocked door cannot be activated',t=>{
  for (const invalidate of [
    f=>{f.config.sample=()=>null;},f=>{f.config.review.status='unverified';},
    f=>{f.config.review.revision++;},f=>{f.config.review.digests.bay[2]='stale';},
    f=>{f.state.closed=true;},f=>{f.config.review.findings.push({code:'unresolved'});},
    f=>{delete f.config.review.reviewDigest;},
    f=>{delete f.config.otherRoots;},
    f=>{f.config.spec=structuredClone(spec);f.config.spec.groups[0].atM[0]=1;},
    f=>{f.config.review.digests.bay[2]=f.config.library.get('bay')[2].digest=digest('other');},
    f=>{delete f.config.library.get('bay')[2];},
  ]) {
    const f=fixture(t);
    invalidate(f);
    assert.throws(()=>f.world.restore(),undefined,invalidate.toString());
    assert.equal(f.world.active.size,0);
    assert.equal(f.acquired.length,0);
  }
});

test('only the host can pin rooms, failed proof and corrupt restore leave active state untouched',async t=>{
  const f=fixture(t);
  f.world.restore();
  await f.step();
  const session={roomId:'party',role:'client'};
  f.game.multiplayerRuntime={session};
  assert.equal(f.world.change(siteId,change).reason,'not_host');
  assert.deepEqual(f.world.serialize()[0].changes,[]);
  session.role='host';
  assert.deepEqual(f.world.change(siteId,change),{ok:true,changed:true});
  assert.deepEqual(f.world.change(siteId,change),{ok:true,changed:false});
  const saved=JSON.parse(JSON.stringify(f.world.serialize()));
  assert.deepEqual(saved,[{siteId,planId:spec.id,revision:spec.revision,changes:[change]}]);
  f.state.closed=true;
  assert.equal(f.world.change(siteId,{...change,revision:2,pin:'bay'}).reason,'unverified_routes');
  assert.deepEqual(f.world.serialize(),saved);
  f.state.closed=false;
  const corrupt=structuredClone(saved),old=f.active();
  corrupt[0].changes[0].pin='missing';
  assert.throws(()=>f.world.restore(corrupt));
  assert.equal(f.active(),old);
  assert.equal(f.scene.children.length,2);
  f.world.restore(saved);
  assert.equal(f.scene.children.length,0);
  assert.equal(f.active().site.get('rooms',[1,0,0]).module,'suite');
  assert.deepEqual(f.world.serialize(),saved);
});

test('the world tick and JSON save slice reactivate reviewed sites while missing packs retain only references',async t=>{
  const f=fixture(t);
  const runtime=new UnifiedWorldRuntime(f.game);
  t.after(()=>runtime.dispose());
  runtime.step(0,false,true);
  assert.ok((await runtime.complexes.active.get(siteId).pending).ok);
  assert.ok(runtime.complexes.change(siteId,change).ok);
  const json=JSON.parse(JSON.stringify(runtime.serialize()));
  assert.deepEqual(json.complexes[0].changes,[change]);
  f.game.worldPorts.complexes=[];
  runtime.restore(json);
  assert.equal(runtime.complexes.active.size,0);
  assert.equal(f.scene.children.length,0);
  assert.deepEqual(runtime.serialize().complexes,json.complexes);
  for (const patch of [{index:[1,-1,0]},{serviceRefs:{chest:{gold:5}}},{balance:99}]) {
    const corrupt=structuredClone(json.complexes);
    Object.assign(corrupt[0].changes[0],patch);
    assert.throws(()=>runtime.complexes.restore(corrupt),/Invalid saved site/);
    assert.deepEqual(runtime.serialize().complexes,json.complexes);
  }
  f.game.worldPorts.complexes=[f.config];
  runtime.restore(json);
  assert.equal(runtime.complexes.active.get(siteId).site.get('rooms',[1,0,0]).module,'suite');
  delete json.complexes;
  runtime.restore(json);
  assert.deepEqual(runtime.serialize().complexes[0].changes,[]);
});

test('session preparation rejects malformed and out-of-range rooms before touching the live services',t=>{
  const {game,acquired}=fixture(t);
  const changes=[];
  game.inventoryService={serialize:()=>({revision:2}),restore:data=>changes.push(data)};
  game.unifiedWorld={dispose:()=>changes.push('disposed')};
  for (const patch of [{index:[2,0,0]},{pin:'unknown'},{serviceRefs:{vault:{items:[]}}}]) {
    const site={siteId,planId:spec.id,revision:spec.revision,changes:[{...change,...patch}]};
    assert.throws(()=>restoreServices(game,{inventoryService:{revision:5},
      unifiedWorld:{version:1,complexes:[site]}}),/Session restore rejected/);
    assert.deepEqual(changes,[]);
    assert.deepEqual(acquired,[]);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { LazyAssetQueue } from '../src/assets/LazyAssetQueue.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { PrototypeLease } from '../src/core/asset_runtime/stream/PrototypeLease.js';
import { planResidency } from '../src/world/complex/Residency.js';
import { createCellLeases } from '../src/world/complex/CellLeases.js';

const row=(id,extra={})=>({id,module:'bay',lod:0,interior:true,...extra});
const ids=['a','b','c','d','e','f','g'];
const cells=ids.map(id=>({id,module:'bay'}));
const base={cells,distances:{a:8,b:9,c:35,d:95,e:240,f:241,g:0},
  visible:ids.slice(0,-1),caps:{near:2,mid:1,far:2}};

test('near and far thresholds, indoor hysteresis and culling are independent of camera input order',()=>{
  const result=planResidency(base);
  assert.deepEqual(result.requests.map(r=>[r.id,r.lod,r.interior]),[
    ['a',0,true],['b',0,false],['c',1,false],['d',2,false],['e',2,false]
  ]);
  assert.deepEqual(planResidency({...base,visible:base.visible.slice().reverse()}),result);
  for (const [a,expected] of [[8,true],[11,true],[13,true],[13.01,false]]) {
    const next=planResidency({...base,distances:{...base.distances,a},previous:result.requests});
    assert.equal(next.requests.find(r=>r.id==='a').interior,expected);
  }
  assert.throws(()=>planResidency({...base,caps:{near:-1,mid:2,far:3}}),RangeError);
});

test('occupied rooms precede the next landing, a retreat and visible-only requests',()=>{
  const args={...base,occupied:['f'],pinned:['d','g','f','missing']};
  const {requests,blocked}=planResidency(args);
  assert.deepEqual(requests.slice(0,2),[row('f'),row('g')]);
  assert.deepEqual(blocked,['d','missing']);
  assert.ok(requests.every(r=>r.id!=='d'));
  const next=planResidency({...args,caps:{near:3,mid:2,far:2},pinned:['d','g']});
  assert.deepEqual(next.blocked,[]);
  assert.deepEqual(next.requests.slice(0,3),[row('f'),row('g'),row('d')]);
});

test('late loads after teleport and disposal are retired, matching in-flight slots are shared',async()=>{
  const released=[],jobs=[];
  const leases=createCellLeases({acquire:r=>new Promise(resolve=>jobs.push({
    id:r.id,done:()=>resolve({root:{id:r.id},release:()=>released.push(r.id)})
  }))});
  const first=leases.sync([row('a'),row('b')]);
  const second=leases.sync([row('b'),row('c')]);
  assert.equal((await first).reason,'stale_revision');
  assert.deepEqual(jobs.map(j=>j.id),['a','b','c']);
  jobs[1].done();
  jobs[2].done();
  assert.ok((await second).ok);
  assert.deepEqual(leases.current().map(s=>s.root.id),['b','c']);
  jobs[0].done();
  await Promise.resolve();
  assert.deepEqual(released,['a']);
  const pending=leases.sync([row('d')]);
  leases.dispose();
  leases.dispose();
  assert.equal((await pending).reason,'disposed');
  jobs[3].done();
  assert.equal((await leases.sync([])).reason,'disposed');
  assert.deepEqual(released,['a','b','c','d']);
  assert.deepEqual(leases.current(),[]);
});

test('failed acquisition and denied render budgets preserve the active collision set',async()=>{
  const events=[];
  const leases=createCellLeases({acquire:async r=>{
    events.push('take '+r.id);
    if (r.id==='broken') throw Error('missing');
    return {root:{},release:()=>events.push('free '+r.id)};
  }});
  const old=(await leases.sync([row('a')])).entries[0].root;
  assert.equal((await leases.sync([row('b'),row('broken')])).reason,'load_failed');
  assert.equal((await leases.sync([row('c')],()=>false)).reason,'budget_exceeded');
  assert.equal((await leases.sync([row('c'),row('c')])).reason,'invalid_request');
  assert.equal(leases.current()[0].root,old);
  assert.deepEqual(events,['take a','take b','take broken','free b','take c','free c']);
  const next=await leases.sync([row('d')],entries=>{
    assert.equal(leases.current()[0].root,old);
    return entries[0].request.id==='d';
  });
  assert.ok(next.ok);
  assert.deepEqual(events.slice(-2),['take d','free a']);
  leases.dispose();
});

test('a partially failed batch releases later arrivals and malformed roots exactly once',async()=>{
  const released=[];
  let complete;
  const leases=createCellLeases({acquire:r=>{
    const handle={root:{},release:()=>released.push(r.id)};
    if (r.id==='late') return new Promise(resolve=>{complete=()=>resolve(handle);});
    if (r.id==='invalid') return {...handle,root:null};
    return handle;
  }});
  await leases.sync([row('previous')]);
  const failed=await leases.sync([row('late'),row('invalid'),row('ready')]);
  assert.equal(failed.reason,'load_failed');
  assert.deepEqual(leases.current().map(s=>s.request.id),['previous']);
  leases.dispose();
  complete();
  await Promise.resolve();
  leases.dispose();
  assert.deepEqual(released.sort(),['invalid','late','previous','ready']);
});

test('two sites borrow one real prototype until the final release, with digest-specific replacement',async t=>{
  const queue=new LazyAssetQueue({now:()=>0,scheduleNextSlice:cb=>queueMicrotask(cb)});
  const scope=new ResourceScope('site');
  const loads=[],released=[];
  const library=new PrototypeLease({scope,queue,
    load:key=>{
      loads.push(key);
      return {key,dispose:()=>released.push(key)};
    },
    instantiate:(prototype,id)=>({prototype,id})
  });
  const make=()=>createCellLeases({acquire:async r=>{
    const {instance,release}=await library.acquire(r.digest,r.id);
    return {root:instance,release};
  }});
  const left=make(),right=make();
  t.after(()=>{left.dispose();right.dispose();scope.dispose();queue.dispose();});
  const req=id=>row(id,{revision:3,digest:'first',channel:'stone'});
  await Promise.all([left.sync([req('a')]),right.sync([req('b')])]);
  const a=left.current()[0],b=right.current()[0];
  assert.equal(a.root.prototype,b.root.prototype);
  assert.notEqual(a.root,b.root);
  assert.deepEqual(a.request,req('a'));
  await left.sync([req('a')]);
  assert.equal(left.current()[0].root,a.root);
  await left.sync([{...req('a'),digest:'second'}]);
  assert.deepEqual(loads,['first','second']);
  assert.deepEqual(released,[]);
  right.dispose();
  assert.deepEqual(released,['first']);
  left.dispose();
  assert.deepEqual(released,['first','second']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { LazyAssetQueue, isAssetLoadCancelledError } from '../src/assets/LazyAssetQueue.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { createRuntimePackLoader } from '../src/core/asset_runtime/RuntimePackLoader.js';
import { packSource } from '../src/core/asset_runtime/PackSources.js';
import { compileAssetRoutes, indexPackEntries } from '../src/core/asset_runtime/AssetRoutes.js';
import { PackAssetRuntime } from '../src/core/asset_runtime/PackAssetRuntime.js';
import { PrototypeLease } from '../src/core/asset_runtime/stream/PrototypeLease.js';
import { ZoneRequests } from '../src/core/asset_runtime/stream/ZoneRequests.js';

const row=(placementId,params={})=>({placementId,packId:'wood',assetId:'cabinet',lod:0,...params});
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const makeQueue=()=>new LazyAssetQueue({now:()=>0,scheduleNextSlice:cb=>queueMicrotask(cb)});

function session(t,options={}) {
  const queue=options.queue ?? makeQueue();
  const scope=options.scope ?? new ResourceScope('stream');
  const loads=[], released=[];
  const leases=new PrototypeLease({queue,scope,
    load:options.load ?? (key=>{
      loads.push(key);
      return {key,dispose:()=>released.push('template')};
    }),
    instantiate:options.instantiate ?? ((prototype,ownerId)=>({
      prototype,ownerId,dispose:()=>released.push('instance'),
    })),
  });
  const zones=new ZoneRequests({leases});
  t.after(()=>{
    zones.dispose();
    leases.dispose();
    if (!options.scope) scope.dispose();
    if (!options.queue) queue.dispose();
  });
  return {queue,scope,leases,zones,loads,released};
}

test('two C12 entries share one real pack import, exact duplicates share one visual, unknown ids fail',async t=>{
  const packId='pack_c12_quest_bespoke_props';
  const cart='qst_splitjaw_overturned_cart', hatch='qst_white_falcon_dry_hold';
  let imports=0, builds=0;
  const loader=createRuntimePackLoader({moduleImporter:(path,source)=>{
    imports++;
    return packSource(path,source);
  }});
  t.after(()=>loader.dispose());
  const {zones,queue}=session(t,{async load(key) {
    const input=JSON.parse(key);
    const record=await loader.loadPack(input.packId);
    const exact=compileAssetRoutes([record]).exact(input.packId,input.assetId);
    if (!exact) throw Error('Unknown asset');
    const entry=indexPackEntries(record.packId,record.entries).get(exact.assetId);
    builds++;
    return entry.buildVisual({lodLevel:input.lod});
  }});
  const a=row('a',{packId,assetId:cart});
  const b=row('b',{packId,assetId:hatch});
  const {instances}=await zones.sync('harbor',1,[b,a,{...a,placementId:'c'}]);
  assert.equal(imports,1);
  assert.equal(builds,2);
  assert.equal(queue.getStats().dedupHits,1);
  assert.deepEqual([...instances.keys()],['a','b','c']);
  assert.notEqual(instances.get('a'),instances.get('c'));
  assert.equal(instances.get('a').prototype,instances.get('c').prototype);
  assert.notEqual(instances.get('a').prototype,instances.get('b').prototype);
  for (const {prototype} of instances.values()) assert.ok(prototype.object3D.buffers.length);
  assert.equal((await zones.sync('missing',1,[{...b,assetId:'absent'}])).ok,false);
  assert.equal(builds,2);
  zones.dispose();
  assert.equal(loader.getLoaded(packId).scope.disposed,false);
  assert.equal(queue.getStats().cacheSize,0);
});

test('cancelling one zone during a shared load leaves the other waiter and signal live',async t=>{
  const gate=Promise.withResolvers(), started=Promise.withResolvers();
  let builds=0, retired=0;
  const {queue,zones,released}=session(t,{load(key,signal) {
    builds++;
    started.resolve(signal);
    return gate.promise;
  }});
  const first=zones.sync('west',1,[row('rack',{priority:'idle'})]);
  const second=zones.sync('east',1,[row('rack',{priority:'critical'})]);
  assert.equal(queue.getStats().queuedByPriority.critical,1);
  assert.equal(queue.getStats().promoted,1);
  const signal=await started.promise;
  assert.equal(zones.unload('west'),true);
  assert.equal(zones.unload('west'),false);
  assert.deepEqual(await first,{ok:false,reason:'stale_revision'});
  assert.equal(signal.aborted,false);
  assert.equal(queue.getActiveCount(),1);
  gate.resolve({release:()=>retired++});
  assert.equal((await second).ok,true);
  assert.equal(builds,1);
  assert.equal(retired,0);
  zones.unload('east');
  assert.equal(retired,1);
  assert.deepEqual(released,['instance']);
});

test('queued cancellation demotes only the matching waiters and preserves unrelated queue work',async t=>{
  const {queue,leases,loads}=session(t);
  const background=queue.enqueue('unrelated',()=>42,{ownerId:'panel'});
  const low=leases.acquire('rack','low','idle');
  const urgent=leases.acquire('rack','panel','high');
  const other=leases.acquire('case','panel','normal');
  leases.releaseOwner('panel');
  leases.releaseOwner('panel');
  assert.equal(queue.getStats().demoted,1);
  assert.equal(queue.getStats().queuedByPriority.idle,1);
  await Promise.all([urgent,other].map(p=>assert.rejects(p,isAssetLoadCancelledError)));
  assert.equal(await background,42);
  assert.deepEqual(loads,['rack']);
  (await low).release();
  leases.dispose();
  assert.equal(queue.getCached('unrelated'),42);
  assert.equal(queue.disposed,false);
});

test('unload and immediate re-entry with identical ids reclaim an ignored abort without replacing the new result',async t=>{
  const gate=Promise.withResolvers(), started=Promise.withResolvers(), retired=[];
  let builds=0;
  const {zones}=session(t,{load(key,signal) {
    if (++builds===1) {
      started.resolve(signal);
      return gate.promise;
    }
    return {id:'new',dispose:()=>retired.push('new')};
  }});
  const old=zones.sync('a',0,[row('x')]);
  const signal=await started.promise;
  zones.unload('a');
  const current=await zones.sync('a',0,[row('x')]);
  assert.equal(signal.aborted,true);
  assert.equal((await old).ok,false);
  gate.resolve({id:'old',dispose:()=>retired.push('old')});
  await tick();
  assert.deepEqual(retired,['old']);
  const again=await zones.sync('a',1,[row('x')]);
  assert.equal(again.instances.get('x'),current.instances.get('x'));
  assert.equal(again.instances.get('x').prototype.id,'new');
  zones.dispose();
  assert.deepEqual(retired,['old','new']);
});

test('scope teardown during import discards the late prototype and does not start an instance',async t=>{
  const gate=Promise.withResolvers(), started=Promise.withResolvers();
  let disposed=0, created=0;
  const {scope,queue,leases}=session(t,{
    load(key,signal) { started.resolve(signal); return gate.promise; },
    instantiate() { created++; return {}; },
  });
  const pending=leases.acquire('case','buyer');
  const signal=await started.promise;
  scope.dispose();
  assert.equal(signal.aborted,true);
  await assert.rejects(pending,isAssetLoadCancelledError);
  gate.resolve({dispose:()=>disposed++});
  await tick();
  assert.equal(created,0);
  assert.equal(disposed,1);
  assert.equal(queue.getPendingCount(),0);
  await assert.rejects(leases.acquire('case','buyer'),/disposed/);
});

test('an async factory pins its template until the abandoned instance can be released',async t=>{
  const started=Promise.withResolvers(), gate=Promise.withResolvers();
  const {leases,released}=session(t,{instantiate() { started.resolve(); return gate.promise; }});
  const pending=leases.acquire('case','shop');
  await started.promise;
  leases.dispose();
  leases.dispose();
  assert.deepEqual(released,[]);
  gate.resolve({dispose:()=>released.push('late')});
  await assert.rejects(pending,isAssetLoadCancelledError);
  assert.deepEqual(released,['late','template']);
});

test('late leases from superseded revisions are released even when the injected provider ignores cancellation',async()=>{
  const pending=[], cancelled=[], releases=[];
  const zones=new ZoneRequests({leases:{
    acquire(key,ownerId) {
      const gate=Promise.withResolvers();
      pending.push({ownerId,lod:JSON.parse(key).lod,finish:()=>gate.resolve({
        instance:{ownerId},release:()=>releases.push(ownerId),
      })});
      return gate.promise;
    },
    releaseOwner(ownerId) { cancelled.push(ownerId); },
  }});
  const first=zones.sync('a',1,[row('x')]);
  const second=zones.sync('a',2,[row('x',{lod:1})]);
  assert.deepEqual(pending.map(p=>p.lod),[0,1]);
  assert.deepEqual(cancelled,[pending[0].ownerId]);
  pending[1].finish();
  assert.equal((await second).instances.get('x').ownerId,pending[1].ownerId);
  pending[0].finish();
  assert.deepEqual(await first,{ok:false,reason:'stale_revision'});
  assert.deepEqual(releases,[pending[0].ownerId]);
  const last=zones.sync('a',3,[row('y')]);
  zones.dispose();
  zones.dispose();
  pending[2].finish();
  assert.equal((await last).ok,false);
  assert.deepEqual(releases,pending.map(p=>p.ownerId));
  assert.deepEqual(cancelled,[pending[0].ownerId,pending[2].ownerId]);
  assert.deepEqual(await zones.sync('a',4,[]),{ok:false,reason:'disposed'});
});

test('canonical keys snapshot every geometry input, ignoring camera, time, scheduling and object order',async t=>{
  const {zones,loads}=session(t);
  const params={seed:1,polityId:'coast',model:'tall',form:'pair',prosperityState:'quiet',
    material:{wood:'oak',trim:'iron'},shape:[1,2],streamShell:false,isMonumentCenterpiece:false};
  const changes=[
    {seed:4},{polityId:'hill'},{model:'low'},{form:'single'},{prosperityState:'busy'},
    {material:{...params.material,trim:'tin'}},{shape:[2,1]},{shape:[1,2.000001]},
    {streamShell:true},{isMonumentCenterpiece:true},{extra:{notch:0}},
  ];
  const variants=changes.map((change,i)=>row('v'+i,{params:{...params,...change}}));
  const source=row('a',{params,camera:{x:1},time:3});
  const same=row('b',{params:{...params,material:{trim:'iron',wood:'oak'},timeMs:70},
    priority:'high',camera:new Group(),time:10});
  const rows=[source,same,...variants,row('p',{params,packId:'other'}),
    row('m',{params,assetId:'dresser'}),row('l',{params,lod:1})];
  const before=structuredClone(source);
  const pending=zones.sync('market',0,rows);
  assert.deepEqual(source,before);
  params.shape[0]=42;
  const {instances}=await pending;
  assert.equal(instances.get('a').prototype,instances.get('b').prototype);
  assert.equal(loads.length,rows.length-1);
  assert.equal(new Set(loads).size,rows.length-1);
  const request=JSON.parse(instances.get('a').prototype.key);
  assert.deepEqual(request,{packId:'wood',assetId:'cabinet',lod:0,params:before.params});
});

test('only explicitly normalized builder inputs share a parameter bucket',async t=>{
  const {zones,loads}=session(t);
  const normalize=seed=>({seed:seed%3});
  const raw=[1,4].map(seed=>row('raw'+seed,{seed,bucket:'common'}));
  const normalized=[1,4].map(seed=>row('approved'+seed,normalize(seed)));
  const {instances}=await zones.sync('market',1,[...raw,...normalized]);
  assert.notEqual(instances.get('raw1').prototype,instances.get('raw4').prototype);
  assert.equal(instances.get('approved1').prototype,instances.get('approved4').prototype);
  assert.equal(loads.length,3);
});

test('replay is idempotent, stale or conflicting revisions do nothing, and LOD changes replace only one slot',async t=>{
  const {zones,queue,loads,released}=session(t);
  const a=row('a'), b=row('b');
  const first=zones.sync('shop',4,[b,a]);
  const replay=zones.sync('shop',4,[a,b]);
  const {instances}=await first;
  assert.equal((await replay).instances.get('b'),instances.get('b'));
  assert.equal(queue.getStats().enqueued,2);
  assert.deepEqual(await zones.sync('shop',3,[]),{ok:false,reason:'stale_revision'});
  assert.deepEqual(await zones.sync('shop',4,[b]),{ok:false,reason:'revision_conflict'});
  assert.deepEqual(await zones.sync('shop',4,[b,{...a,seed:4}]),{ok:false,reason:'revision_conflict'});
  assert.deepEqual(released,[]);
  const far=await zones.sync('shop',5,[{...a,lod:1},b]);
  assert.notEqual(far.instances.get('a'),instances.get('a'));
  assert.equal(far.instances.get('b'),instances.get('b'));
  assert.deepEqual(released,['instance']);
  await zones.sync('shop',6,[b]);
  assert.deepEqual(released,['instance','instance','template']);
  await zones.sync('shop',7,[]);
  assert.deepEqual(released,['instance','instance','template','instance','template']);
  await zones.sync('shop',8,[a]);
  assert.equal(loads.length,3);
  assert.equal(queue.getStats().cacheSize,0);
});

test('an activated pair shares only its prototype and each mounted drawer has its own binding',async t=>{
  const runtime=new PackAssetRuntime();
  t.after(()=>runtime.dispose());
  const template=new Group(), drawer=new Group();
  drawer.name='drawer';
  template.add(drawer);
  template.userData.packEntry={kineticParts:[
    {node:'drawer',mode:'actuator',axis:[0,1,0],speed:8,amplitude:1},
  ]};
  let builds=0;
  const {zones,scope}=session(t,{
    load() { builds++; return template; },
    instantiate(prototype) {
      const root=prototype.clone(true), mountScope=scope.createChildScope();
      return {root,mountScope,dispose:()=>mountScope.dispose()};
    },
  });
  const {instances}=await zones.sync('shop',1,[row('left'),row('right')]);
  for (const [placementId,{root,mountScope}] of instances) {
    root.userData.placementId=placementId;
    const group=new Group();
    group.add(root);
    runtime.mount({zoneKey:'shop',scope:mountScope,group});
  }
  assert.equal(builds,1);
  const [left,right]=runtime.driver.bindings;
  left.setOpen('drawer',true);
  runtime.update({x:0,y:0,z:0},1,12);
  const angle=root=>root.getObjectByName('drawer').rotation.y;
  assert.ok(angle(left.root)>0);
  assert.equal(angle(right.root),0);
  assert.equal(angle(template),0);
  const next=await zones.sync('shop',2,[row('left')]);
  assert.equal(next.instances.get('left').root,left.root);
  assert.ok(angle(left.root)>0);
  assert.deepEqual([...runtime.driver.bindings],[left]);
  zones.unload('shop');
  assert.equal(runtime.driver.bindings.size,0);
  assert.equal(scope.getStats().activeChildScopes,0);
});

test('one rejected build fans out to both owners and the same revisions retry without cached failure',async t=>{
  let calls=0;
  const {zones,queue,released}=session(t,{load() {
    if (++calls===1) throw Error('broken prototype');
    return {dispose:()=>released.push('template')};
  }});
  const both=()=>Promise.all(['x','y'].map(id=>zones.sync(id,1,[row('a')])));
  assert.deepEqual(await both(),Array(2).fill({ok:false,reason:'load_failed'}));
  assert.equal(queue.getStats().failed,1);
  assert.equal(queue.getPendingCount(),0);
  assert.ok((await both()).every(result=>result.ok));
  assert.equal(calls,2);
  zones.dispose();
  assert.deepEqual(released,['instance','instance','template']);
});

test('a failed batch retracts fresh leases and keeps previously activated unchanged placements',async t=>{
  let fail=true;
  const {zones,released}=session(t,{instantiate(prototype) {
    const {assetId}=JSON.parse(prototype.key);
    if (assetId==='broken' && fail) throw Error('instance failure');
    return {dispose:()=>released.push(assetId)};
  }});
  const a=row('a'), b=row('b',{assetId:'extra'}), c=row('c',{assetId:'broken'});
  const active=await zones.sync('shop',0,[a]);
  assert.equal((await zones.sync('shop',1,[a,b,c])).ok,false);
  assert.deepEqual(released.sort(),['extra','template','template']);
  fail=false;
  const retry=await zones.sync('shop',1,[a,b,c]);
  assert.equal(retry.instances.size,3);
  assert.equal(retry.instances.get('a'),active.instances.get('a'));
});

test('one owner may hold multiple independent leases and release only its own retained handles',async t=>{
  const scope=new ResourceScope('parent');
  t.after(()=>scope.dispose());
  let disposed=0;
  const shared={dispose:()=>disposed++};
  const original=scope.retain(shared);
  const {leases,queue}=session(t,{scope,
    load:()=>scope.retain(shared),
    instantiate:handle=>({geometry:handle.value,owned:false,dispose:()=>disposed++}),
  });
  const [a,b]=await Promise.all([leases.acquire('a','same'),leases.acquire('a','same')]);
  const c=await leases.acquire('a','neighbor');
  assert.equal(original.refCount,2);
  assert.equal(a.instance.geometry,c.instance.geometry);
  assert.notEqual(a.instance,b.instance);
  a.release();
  a.release();
  leases.releaseOwner('same');
  b.release();
  assert.equal(original.refCount,2);
  leases.dispose();
  c.release();
  assert.equal(original.refCount,1);
  assert.equal(scope.getStats().activeCallbacks,0);
  assert.equal(queue.disposed,false);
  assert.equal(scope.disposed,false);
  assert.equal(disposed,0);
  original.release();
  assert.equal(disposed,1);
});

test('overlapping sessions on a borrowed queue isolate identical owner and model ids',async t=>{
  const queue=makeQueue();
  t.after(()=>queue.dispose());
  const old=session(t,{queue}), current=session(t,{queue});
  const a=old.leases.acquire('rack','same');
  const b=current.leases.acquire('rack','same');
  assert.equal(queue.getQueuedCount(),2);
  old.scope.dispose();
  await assert.rejects(a,isAssetLoadCancelledError);
  const result=await b;
  assert.deepEqual(old.loads,[]);
  assert.deepEqual(current.loads,['rack']);
  current.zones.dispose();
  assert.deepEqual(current.released,[]);
  current.scope.dispose();
  result.release();
  assert.deepEqual(current.released,['instance','template']);
});

test('invalid definitions and non-JSON or duplicate placements fail before changing the zone',async t=>{
  const {queue,scope,leases,zones,loads,released}=session(t);
  assert.throws(()=>new PrototypeLease({queue,scope,load(){}}),TypeError);
  assert.throws(()=>new ZoneRequests({leases:{}}),TypeError);
  await assert.rejects(leases.acquire('','owner'),TypeError);
  await assert.rejects(leases.acquire('key',' '),TypeError);
  await assert.rejects(leases.acquire('key','owner','constructor'),TypeError);
  assert.equal(scope.getStats().activeCallbacks,1);
  assert.equal((await zones.sync('',0,[])).ok,false);
  assert.equal((await zones.sync('a',-1,[])).ok,false);
  assert.equal((await zones.sync('a',0,null)).ok,false);
  const first=await zones.sync('a',1,[row('keep')]);
  const cycle={};
  cycle.self=cycle;
  for (const invalid of [null,row(''),row('x'),row('y',{packId:' '}),row('y',{assetId:null}),
    row('y',{lod:-1}),row('y',{lod:undefined}),row('y',{priority:'urgent'}),
    ...[NaN,Infinity,undefined,()=>0,cycle,new Map(),Array(1)].map(seed=>row('y',{params:{seed}}))]) {
    assert.deepEqual(await zones.sync('a',2,[row('x'),invalid]),{ok:false,reason:'invalid_placement'});
  }
  assert.equal((await zones.sync('a',1,[row('keep')])).instances.get('keep'),first.instances.get('keep'));
  assert.deepEqual(released,[]);
  assert.equal(loads.length,1);
});

test('a factory cannot return the shared template or a live sibling as its instance',async t=>{
  const reused={};
  let calls=0;
  const {leases,released}=session(t,{instantiate:prototype=>calls++===0?prototype:reused});
  await assert.rejects(leases.acquire('rack','a'),/independent/);
  const good=await leases.acquire('rack','a');
  await assert.rejects(leases.acquire('rack','b'),/independent/);
  assert.deepEqual(released,['template']);
  good.release();
  assert.deepEqual(released,['template','template']);
});

test('a synchronous unload inside instantiate retires the result and permits a fresh generation',async t=>{
  let reenter=true;
  const {zones,released,loads}=session(t,{instantiate() {
    if (reenter) {
      reenter=false;
      zones.unload('shop');
    }
    return {dispose:()=>released.push('instance')};
  }});
  const first=await zones.sync('shop',1,[row('a'),row('b')]);
  assert.deepEqual(first,{ok:false,reason:'stale_revision'});
  assert.deepEqual(released,['instance','template']);
  assert.equal((await zones.sync('shop',1,[row('a')])).ok,true);
  assert.equal(loads.length,2);
});

test('consumer edits cannot corrupt replay and a closed session cannot republish disposed instances',async t=>{
  const {zones,scope,loads,released}=session(t);
  const first=await zones.sync('shop',1,[row('a')]);
  const active=first.instances.get('a');
  first.instances.clear();
  const replay=await zones.sync('shop',1,[row('a')]);
  assert.equal(replay.instances.get('a'),active);
  assert.equal(loads.length,1);
  scope.dispose();
  assert.deepEqual(await zones.sync('shop',1,[row('a')]),{ok:false,reason:'disposed'});
  assert.deepEqual(released,['instance','template']);
});

test('throwing finalizers cannot strand sibling instances, other owners or their shared templates',async t=>{
  for (const target of ['zones','leases']) {
    let attempts=0;
    const {zones,leases,released}=session(t,{instantiate:()=>({dispose() {
      if (++attempts===1) throw Error('unbind failed');
    }})});
    await zones.sync('a',1,[row('x'),row('y')]);
    await zones.sync('b',1,[row('z')]);
    assert.throws(()=>target==='zones'?zones.dispose():leases.dispose(),AggregateError);
    assert.equal(attempts,3);
    assert.deepEqual(released,['template']);
    zones.dispose();
    leases.dispose();
    assert.equal(attempts,3);
  }
});

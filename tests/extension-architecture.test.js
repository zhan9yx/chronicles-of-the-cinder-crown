import test from 'node:test';
import assert from 'node:assert/strict';
import { FeatureLoader } from '../src/features/FeatureLoader.js';
import { compileFeaturePlan } from '../src/features/FeaturePlan.js';
import { bindFeaturePorts } from '../src/features/FeaturePorts.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { EventBus } from '../src/core/EventBus.js';
import { CommandBus } from '../src/core/CommandBus.js';
import { WorldTickScheduler } from '../src/simulation/WorldTickScheduler.js';
import { checkDelta,checkFleet } from '../scripts/engineering/check-astra-fleet.mjs';
import first from '../docs/engineering/astra_turn10_fleet.json' with {type:'json'};
import second from '../docs/engineering/astra_turn10b_fleet.json' with {type:'json'};
import { auditEdges } from '../scripts/engineering/audit-project.mjs';

function spec(id,dependencies=[],order=1) {
  return {id,dependencies,order,tier:1,enabledByDefault:true,saveSliceKey:id+'Data',load:async()=>({})};
}

test('one feature declaration compiles flags, dependency order and slices without invoking a loader',()=>{
  let count=0;
  const pair=[spec('early',['late']),{...spec('late',['coreTime']),load:async()=>count++}];
  const p=compileFeaturePlan(pair,{early:false});
  assert.deepEqual(p.stages,compileFeaturePlan(pair.reverse()).stages);
  assert.equal(p.flags.isEnabled('early'),false);
  assert.equal(p.registry.get('late').saveSliceKey,'lateData');
  assert.deepEqual(p.stages[1].featureIds.slice(-2),['late','early']);
  assert.equal(count,0);
  for (const invalid of [
    [spec('alpha'),spec('alpha')],[spec('coreWorld')],[spec('alpha',['missing'])],
    [spec('alpha',['beta']),spec('beta',['alpha'])],[spec('alpha',['beta']),spec('beta',[],2)],
    [{...spec('alpha'),saveSliceKey:'furniture'}],[{...spec('alpha'),saveSliceKey:'economy'}],[spec('alpha'),spec('alphaData')],
    [spec('alpha',[],0)],[spec('alpha',[],6)],[spec('alpha',['farming'])],
  ]) assert.throws(()=>compileFeaturePlan(invalid));
  assert.throws(()=>compileFeaturePlan([],{missing:true}));
});

function context() {
  const sessionId='demo', events=new EventBus({sessionId});
  return {sessionId,featureId:'fixture',events,resources:new ResourceScope('fixture'),
    worldTickScheduler:new WorldTickScheduler(),commandBus:new CommandBus({sessionId,eventBus:events}),
    commandGrants:new Set(['craft','inspect'])};
}

test('runtime owner delegates idempotency to CommandBus, schedules once and releases with its scope',async()=>{
  const ctx=context();
  let ticks=0,events=0,calls=0;
  const release=bindFeaturePorts(ctx,{version:1,
    commands:{craft:()=>{ calls++; return {ok:true,events:[{type:'crafted'}]}; }},
    listeners:{crafted:()=>events++},ticks:[{id:'observe',interval:0,update:()=>ticks++}]});
  const input={type:'craft',commandId:'one',sessionId:'demo'};
  const results=await Promise.all([ctx.commandBus.execute(input),ctx.commandBus.execute(input)]);
  assert.ok(results.every(r=>r.ok));
  ctx.worldTickScheduler.runFrame(1);
  assert.deepEqual([calls,events,ticks],[1,1,1]);
  ctx.resources.dispose();
  release();
  ctx.worldTickScheduler.runFrame(2);
  assert.equal(ticks,1);
  assert.equal(ctx.worldTickScheduler.systemCount,0);
  assert.equal(ctx.events.getSubscriberCount(),0);
  assert.equal(ctx.commandBus.hasHandler('craft'),false);
});

test('failed installs roll back local registrations without deleting a sibling or its successor',()=>{
  const ctx=context(), scheduler=ctx.worldTickScheduler;
  const spec={id:'observe',interval:0,update(){}};
  const release=bindFeaturePorts(ctx,{version:1,ticks:[spec]});
  const key='feature:demo:fixture:observe';
  const prior=scheduler.getSystem(key);
  assert.throws(()=>bindFeaturePorts(ctx,{version:1,commands:{craft(){}},listeners:{open(){}},ticks:[spec]}),/owned/);
  assert.equal(scheduler.getSystem(key),prior);
  assert.equal(ctx.commandBus.getHandlerCount(),0);
  assert.equal(ctx.events.getSubscriberCount(),0);
  const next=scheduler.register({...spec,id:key});
  release();
  assert.equal(scheduler.getSystem(key),next);
  for (const declaration of [{version:2},{version:1,commands:{other(){}}},{version:1,listeners:{'*'(){}}},
    {version:1,ticks:[{...spec,interval:-1}]},{version:1,listener:{}}])
    assert.throws(()=>bindFeaturePorts(ctx,declaration));
  scheduler.dispose();
  assert.throws(()=>bindFeaturePorts(ctx,{version:1,ticks:[spec]}));
});

test('existing feature loader supports scoped suspend, resume and shutdown without a second event bus',async()=>{
  let hits=0;
  const events=new EventBus({sessionId:'sample'});
  const feature={...spec('sample'),load:async()=>({createFeature(ctx){
    let off;
    return {initialize(){},activate(){off=bindFeaturePorts(ctx,{version:1,listeners:{signal:()=>hits++}});},
      suspend(){off();},dispose(){}};
  }})};
  const loader=new FeatureLoader({...compileFeaturePlan([feature]),sessionId:'sample',eventBus:events});
  await loader.load('sample');
  events.publish({type:'signal'});
  loader.suspend('sample');
  events.publish({type:'signal'});
  await loader.resume('sample');
  events.publish({type:'signal'});
  await loader.disposeAll();
  events.publish({type:'signal'});
  assert.equal(hits,2);
  assert.equal(events.getSubscriberCount(),0);
});

test('joint reservations include tests, reject case aliases, traversal, foreign and incomplete deliveries',()=>{
  assert.equal(checkFleet(first,second).size,66);
  for (const seat of second) {
    checkDelta(seat.id,[...seat.files,seat.test],second,true);
    assert.throws(()=>checkDelta(seat.id,seat.files,second,true));
    assert.throws(()=>checkDelta(seat.id,[first[0].files[0]]));
    assert.throws(()=>checkDelta(seat.id,[seat.files[0].toUpperCase()]));
  }
  assert.throws(()=>checkFleet(first,[]),/size/);
  const aliases=structuredClone(second);
  aliases[1].files[0]=aliases[0].files[0].replace('FramePhases','framePhases');
  assert.throws(()=>checkFleet(first,aliases),/Shared/);
  const copy=structuredClone(second);
  copy[0].test=first[0].test;
  assert.throws(()=>checkFleet(first,copy),/Shared/);
  for (const bad of ['src/contracts/Edit.js','src/app/frame/../Edit.js', 'src/content/packs/Any.js',
    'src/content/world_registry/Any.js','pilot_3d/x.js']) {
    const data=structuredClone(second);
    data[0].files[1]=bad;
    assert.throws(()=>checkFleet(first,data));
  }
});

test('module audit blocks new static content imports and inverted domain dependencies',()=>{
  const edge=(from,to)=>({from:'src/'+from,to:'src/'+to});
  const report=auditEdges([edge('domain/x.js','ui/x.js'),edge('ai/y.js','app/a.js'),
    edge('features/w.js','dev/x.js'),edge('app/y.js','main.js'),
    edge('core/x.js','content/packs/a/index.js'),edge('core/x.js','content/packs/PackRegistry.js'),
    edge('ai/ecology/MoveRepertoire.js','content/packs/weapons_tools/catalogSpecs.js')]);
  assert.equal(report.errors.length,5);
  assert.equal(report.grandfathered.length,1);
});

test('default stages stay identical and an added feature activates and restores through the serial pipeline',async()=>{
  const {SerialFeatureActivator,SERIAL_ACTIVATION_STAGES}=await import('../src/features/SerialFeatureActivator.js');
  assert.deepEqual(compileFeaturePlan([]).stages,SERIAL_ACTIVATION_STAGES);
  const calls=[];
  const plan=compileFeaturePlan([{...spec('pottery'),load:async()=>({
    createFeature:()=>({initialize(){},activate(){calls.push('start');},restore(s){calls.push(s.n);},
      serialize(){return {n:2};},dispose(){calls.push('end');}}),
  })}]);
  const runner=new SerialFeatureActivator(plan);
  const result=await runner.activateAllSerially({
    onlyFeatureIds:plan.sessionFeatureIds(),savedSlices:{potteryData:{n:1}},
  });
  assert.deepEqual(result.activatedFeatures,['pottery']);
  assert.deepEqual(calls,['start',1]);
  assert.deepEqual(runner.collectSerializedSlices().potteryData,{n:2});
  await runner.loader.disposeAll();
  assert.equal(calls.at(-1),'end');
});

test('session activation selects the enabled closure after tier changes and preserves inactive saves',async()=>{
  const {SerialFeatureActivator}=await import('../src/features/SerialFeatureActivator.js');
  const plan=compileFeaturePlan([spec('kiln',['coreTime']),spec('market',['kiln'],2)],{kiln:false,market:false});
  assert.equal(plan.sessionFeatureIds().size,0);
  plan.flags.enable('kiln');
  plan.flags.enable('market');
  const runner=new SerialFeatureActivator(plan);
  const result=await runner.activateAllSerially({
    onlyFeatureIds:plan.sessionFeatureIds(),savedSlices:{unused:{v:1}},
  });
  assert.deepEqual(result.activatedFeatures,['coreLifecycle','coreTime','kiln','market']);
  assert.deepEqual(runner.collectSerializedSlices().unused,{v:1});
  await runner.dispose();
});

test('managed app session restores a single new feature and never advances its clock in a room or pause',async()=>{
  const {CinderCrownSteamApp}=await import('../src/main.js');
  const app=Object.create(CinderCrownSteamApp.prototype);
  const events=new EventBus({sessionId:'world'});
  let ticks=0,paused=false;
  const plan=compileFeaturePlan([{...spec('observe'),load:async()=>({
    createFeature(ctx){
      return {initialize(){},activate(){
        bindFeaturePorts(ctx,{version:1,ticks:[{id:'watch',interval:0,update(){ticks++;}}]});
      },restore(s){ticks=s.ticks;},serialize(){return {ticks};},dispose(){}};
    },
  })}]);
  Object.assign(app,{party:[],_featurePlan:plan,featureFlags:plan.flags,featureRegistry:plan.registry,
    eventBus:events,worldTickScheduler:new WorldTickScheduler(),audioService:{},
    appResourceScope:new ResourceScope('app'),_initTier0SessionServices(){},_syncWorldClockPauseTokens(){},
    _initWorldClock(){this.worldClock={isPaused:()=>paused};}});
  try {
    await app._hydrateRuntimeFromWorldSession({id:'world',clock:{}},
      {extensions:{wave5Extensions:{featureSlices:{observeData:{ticks:5}}}}});
    assert.deepEqual(app._wave5ActivationReport.activatedFeatures,['observe']);
    app._beginSessionFrame(1,.05);
    app._beginSessionFrame(1,.05);
    paused=true;
    app._beginSessionFrame(2,.05);
    paused=false;
    app.multiplayerRuntime={session:{roomId:'online'}};
    app._beginSessionFrame(3,.05);
    app.multiplayerRuntime=null;
    app._beginSessionFrame(4,.05);
    assert.equal(app.serializeWave5ExtensionSlices().observeData.ticks,7);
  } finally {
    await app._disposeWave5SessionFeatures();
    app.appResourceScope.dispose();
  }
  assert.equal(app.worldTickScheduler.systemCount,0);
});

test('portable lot IDs survive slot splitting and consumption, unique item validation stays strict',async()=>{
  const {toSessionInventory,toCharacterInventory}=await import('../src/domain/inventory/CharacterInventory.js');
  const {InventoryService,normalizeIncomingItemSpec}=await import('../src/domain/inventory/InventoryService.js');
  const lot={id:'grain',quantity:7,instanceId:'inst_grain',metadata:{quality:'dry'}};
  const unique={id:'cup',instanceId:'inst_cup',quantity:1,durability:5};
  const original=[lot,unique];
  const service=new InventoryService({defaultMaxStackSize:3});
  service.ensureActor('hero',toSessionInventory(original));
  assert.deepEqual(service.getInventory('hero').map(e=>e.quantity),[3,3,1,1]);
  assert.deepEqual(toCharacterInventory(service.getInventory('hero'),original),original);
  assert.equal(service.removeItems('hero',[{id:'grain',quantity:2}]).ok,true);
  const saved=toCharacterInventory(service.getInventory('hero'),original);
  assert.deepEqual(saved,[{...lot,quantity:5},unique]);
  service.ensureActor('hero',toSessionInventory(saved));
  assert.deepEqual(toCharacterInventory(service.getInventory('hero'),saved),saved);
  assert.equal(lot.quantity,7);
  assert.equal(normalizeIncomingItemSpec(lot).ok,false);
  assert.throws(()=>toSessionInventory([lot,lot]),/duplicate/);
  assert.throws(()=>toSessionInventory([lot],{grain:{stackable:false}}));
  assert.throws(()=>toSessionInventory([{...lot,metadata:{dye:'red'}}]));
  assert.throws(()=>toSessionInventory([{...unique,quantity:2}]));
  assert.throws(()=>toSessionInventory([{...lot,metadata:{portableStackId:'other'}}]));
  assert.deepEqual(toCharacterInventory(toSessionInventory([lot]),[]),[
    {id:'grain',quantity:7,metadata:{quality:'dry'}},
  ]);
  service.dispose();
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { surveyFlue } from '../src/world/hearth/FlueSurvey.js';
import { advanceHearth } from '../src/world/hearth/HearthCycle.js';
import { FacilityActions } from '../src/world/interaction/FacilityActions.js';
import { ResourceActions } from '../src/world/interaction/ResourceActions.js';
import { InteractionAuthority } from '../src/world/interaction/InteractionAuthority.js';
import { PortLease } from '../src/world/interaction/PortLease.js';
import { InteractionSocketRegistry } from '../src/physics/InteractionSocket.js';
import { Group, Vector3 } from 'three';
import { hostSpec, itemSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { EventBus } from '../src/core/EventBus.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, TransactionCoordinator } from '../src/domain/economy/index.js';
import { worldRegistry } from '../src/content/world_registry/index.js';

const column = (x=3,z=3) => Array.from({length:6},(_,y)=>[x,y,z]);
const square = (width,x=3) => Array.from({length:width*width},(_,i)=>
  column(x+i%width,3+Math.floor(i/width))).flat();
const cellKey = p => p.join(',');

// Declaration and measured void are independent. The probe must never be
// asked about a cell outside the built volume, even along the roof edge.
function fixture(passageCells=column(),voidCells=passageCells) {
  const air = new Set(voidCells.map(cellKey)), unknown = new Set(), sampled = new Set();
  const grid = {dimX:10,dimY:6,dimZ:9,cellM:0.25,origin:[-1,-0.25,0.5],
    solid(x,y,z) {
      assert.ok(x>=0 && x<grid.dimX && y>=0 && y<grid.dimY && z>=0 && z<grid.dimZ);
      const k = cellKey([x,y,z]);
      sampled.add(k);
      return unknown.has(k)?null:!air.has(k);
    }};
  const spec = {id:'inn/7/west',inlet:[3,0,3],outlet:[3,5,3],passageCells,minWidthM:0.25};
  return {grid,spec,air,unknown,sampled,run:()=>surveyFlue(grid,spec)};
}

function finding(report,code,status='failed') {
  assert.equal(report.status,status);
  assert.equal(report.smokeAt,null);
  const row = report.findings.find(f=>f.code===code);
  assert.equal(row?.subjectId,report.id,JSON.stringify(report.findings));
  return row;
}

test('survey converts the two cell centres from the occupied origin and samples every section',()=>{
  const f = fixture(square(2));
  f.spec.minWidthM = 0.5;
  const result = f.run();
  assert.equal(result.status,'passed');
  assert.deepEqual(result.findings,[]);
  assert.deepEqual(result.fireAt,[-0.125,-0.125,1.375]);
  assert.deepEqual(result.smokeAt,[-0.125,1.125,1.375]);
  assert.deepEqual(result.sections,column().map(([,y])=>({y,open:4,solid:0,unknown:0})));
  assert.ok(f.spec.passageCells.every(p=>f.sampled.has(cellKey(p))));
  f.spec.passageCells.reverse();
  assert.deepEqual(f.run(),result);
});

test('a fully built shaft reports both solid mouths and still measures the intervening masonry',()=>{
  const f = fixture(square(3),[]);
  const result = f.run();
  assert.deepEqual(finding(result,'blocked_inlet').measured.cell,f.spec.inlet);
  assert.deepEqual(finding(result,'capped_outlet').measured.cell,f.spec.outlet);
  assert.equal(result.sections.length,6);
  assert.ok(result.sections.every(s=>s.solid===9 && s.open===0));
});

test('a cap above a false outlet blocks the entire route even with a clear side window',()=>{
  const f = fixture();
  f.grid.dimY = 9;
  f.air.add('3,6,3').add('4,6,3').add('4,7,3').add('4,8,3');
  const row = finding(f.run(),'capped_outlet');
  assert.deepEqual(row.measured.cell,[3,7,3]);
  assert.deepEqual(row.at,[-0.125,1.625,1.375]);
  f.air.add('3,7,3').add('3,8,3');
  assert.equal(f.run().status,'passed');
});

test('one clear roof pixel cannot vent a two-cell-wide passage',()=>{
  const f = fixture(square(2));
  f.spec.minWidthM = 0.5;
  f.grid.dimY = 7;
  f.air.add('3,6,3');
  finding(f.run(),'insufficient_width');
  f.air.add('3,6,4').add('4,6,3').add('4,6,4');
  assert.equal(f.run().status,'passed');
});

test('one missing brick and an exposed grid edge are leaks, but open mouths are allowed',()=>{
  const f = fixture();
  f.air.add('2,0,3').add('2,5,3');
  assert.equal(f.run().status,'passed');
  f.air.add('2,3,3');
  const row = finding(f.run(),'side_leak');
  assert.deepEqual(row.measured,{cell:[2,3,3],from:[3,3,3]});
  const edge = fixture(column(0));
  edge.spec.inlet[0] = edge.spec.outlet[0] = 0;
  assert.equal(finding(edge.run(),'side_leak').measured.cell[0],-1);
});

test('a second hole on the firebox floor is not part of the inlet across a solid divider',()=>{
  const f = fixture([...column(),[4,1,3],[5,1,3],[5,0,3]]);
  assert.deepEqual(finding(f.run(),'side_leak').measured.cell,[5,-1,3]);
});

test('blocked shaft cannot borrow a parallel open path through the room',()=>{
  const f = fixture(column(),[...column(),...column(4)]);
  f.air.delete('3,2,3');
  assert.deepEqual(finding(f.run(),'blocked_passage').measured.cell,[3,2,3]);
});

test('missing layer, diagonal contact and detached declarations do not establish face connectivity',()=>{
  const gap = column().filter(([,y])=>y!==2);
  finding(fixture(gap,column()).run(),'disconnected_passage');
  const diagonal = column().map(([x,y,z])=>[y<3?x:x+1,y,z]);
  const f = fixture(diagonal);
  f.spec.outlet = [4,5,3];
  finding(f.run(),'disconnected_passage');
  f.spec.passageCells.push([4,2,3]);
  f.air.add('4,2,3');
  assert.equal(f.run().status,'passed');
  f.spec.passageCells.push([8,3,3]);
  finding(f.run(),'disconnected_passage');
});

test('width is continuous through a bend, including offsets between otherwise adequate sections',()=>{
  const lower = square(2).filter(([,y])=>y<3);
  const upper = square(2,4).filter(([,y])=>y>=3);
  const f = fixture([...lower,...upper]);
  f.spec.minWidthM = 0.5;
  f.spec.outlet = [4,5,3];
  finding(f.run(),'insufficient_width');
  for (const p of [[5,2,3],[5,2,4],[3,3,3],[3,3,4]]) {
    f.spec.passageCells.push(p);
    f.air.add(cellKey(p));
  }
  assert.equal(f.run().status,'passed');
});

test('a solid interior column defeats width despite long orthogonal spans and open perimeter',()=>{
  const f = fixture(square(3));
  f.spec.minWidthM = 0.5;
  f.air.delete('4,2,4');
  finding(f.run(),'insufficient_width');
  f.air.add('4,2,4').delete('5,2,5');
  assert.equal(f.run().status,'passed');
  f.spec.minWidthM = 0.50001;
  finding(f.run(),'insufficient_width');
});

test('cell pitch is local to each build and floating point multiples fit exactly',()=>{
  const f = fixture(square(3));
  f.grid.cellM = 0.1;
  f.spec.minWidthM = 0.1+0.2;
  assert.equal(f.run().status,'passed');
  f.grid.cellM = 0.08;
  finding(f.run(),'insufficient_width');
});

test('missing passage, unknown core, wall or sky samples never certify a chimney',()=>{
  finding(fixture([]).run(),'missing_samples','unverified');
  finding(surveyFlue(null,{id:'unbuilt'}),'missing_survey_data','unverified');
  for (const k of ['3,2,3','4,2,3','3,6,3']) {
    const f = fixture();
    f.grid.dimY = 7;
    f.air.add('3,6,3');
    f.unknown.add(k);
    const row = finding(f.run(),'unknown_occupancy','unverified');
    assert.equal(cellKey(row.measured.cell),k);
  }
});

test('a missing probe reading cannot mask a measured blockage or poison the next survey',()=>{
  const f = fixture();
  const read = f.grid.solid;
  f.grid.solid = (x,y,z)=>{
    if (y===1) throw Error('section unavailable');
    return read(x,y,z);
  };
  finding(f.run(),'probe_error','unverified');
  f.air.delete('3,4,3');
  const blocked = f.run();
  finding(blocked,'probe_error');
  assert.deepEqual(finding(blocked,'blocked_passage').measured.cell,[3,4,3]);
  f.grid.solid = read;
  f.air.add('3,4,3');
  assert.equal(f.run().status,'passed');
});

test('bad geometry is rejected before sampling, including out-of-bounds and undeclared mouths',()=>{
  const f = fixture();
  const {grid,spec} = f;
  for (const patch of [{id:''},{minWidthM:0},{minWidthM:Infinity},{outlet:[2,1.5,4]},
    {passageCells:[...column(),spec.inlet]},{passageCells:[Array(3)]}]) {
    assert.throws(()=>surveyFlue(grid,{...spec,...patch}),TypeError);
  }
  for (const patch of [{origin:[NaN,0,0]},{dimX:2.1},{cellM:-1},{solid:'air'}])
    assert.throws(()=>surveyFlue({...grid,...patch},spec),TypeError);
  finding(surveyFlue(grid,{...spec,outlet:[3,6,3]}),'invalid_endpoints');
  finding(surveyFlue(grid,{...spec,inlet:[4,0,3]}),'undeclared_endpoint');
  finding(surveyFlue(grid,{...spec,passageCells:[...column(),[-1,2,3]]}),'outside_passage');
  assert.equal(f.sampled.size,0);
});

const hostId = 'inn/7', portId = 'west_fire';
const flue = fixture().run();
const at = (simMs,overrides) => ({simMs,burnMs:1000,flue,...overrides});
const copy = obj => JSON.parse(JSON.stringify(obj));
const tick = (state,simMs,overrides) => advanceHearth(state,null,at(simMs,overrides));

function receipt(revision=1,active=true,quantity=1,actorId='player/1',target=portId) {
  const commandId = 'light/"'+revision+'"';
  const payload = {hostId,portId:target,kind:'light',verb:active?'light':'extinguish',active};
  const change = {eventId:'facility/'+JSON.stringify([actorId,revision,commandId]),
    type:'facility.changed',actorId,payload};
  const fuel = active?{eventId:'port/fuel/'+JSON.stringify([actorId,commandId]),
    type:'facility.fuel_consumed',actorId,
    payload:{hostId,portId:target,items:[{itemId:'wood',quantity}]}}:null;
  return {revision,change,fuel};
}

function reject(state,event,options,reason) {
  const before = structuredClone([state,event,options]);
  const result = advanceHearth(state,event,options);
  assert.deepEqual(result,{ok:false,reason});
  assert.deepEqual([state,event,options],before);
}

test('empty hearth is cold, and a stock movement or a bare debit cannot ignite it',()=>{
  const cold = tick(null,0);
  assert.equal(cold.ok,true);
  assert.equal(cold.state.remainingMs,0);
  assert.deepEqual(cold.projection,{id:flue.id,revision:0,phase:'cold',heat:0,
    fireAt:flue.fireAt,smokeAt:flue.smokeAt});
  assert.equal(tick(cold.state,2000).projection.phase,'cold');
  reject(cold.state,{type:'deposit'},at(0),'invalid_event');
  reject(cold.state,receipt().fuel,at(0),'invalid_event');
  reject(cold.state,{...receipt(),fuel:null},at(0),'invalid_fuel');
  reject(cold.state,receipt(1,false),at(0),'switch_conflict');
});

test('one confirmed ignition sums debited grades and publishes only the six renderer fields',()=>{
  const event = receipt(12,true,2);
  event.fuel.payload.items.push({itemId:'wood',quantity:1,quality:'dry'});
  const cold = tick(null,9).state;
  const before = structuredClone([cold,event,flue]);
  const lit = advanceHearth(Object.freeze(cold),event,at(10));
  assert.equal(lit.ok,true);
  assert.equal(lit.state.hostId,hostId);
  assert.equal(lit.state.portId,portId);
  assert.equal(lit.state.remainingMs,3000);
  assert.equal(lit.state.settledAtMs,10);
  assert.deepEqual(lit.projection,{id:flue.id,revision:12,phase:'flame',heat:1,
    fireAt:flue.fireAt,smokeAt:flue.smokeAt});
  lit.projection.fireAt[1] = 42;
  lit.projection.smokeAt[1] = 43;
  assert.deepEqual([cold,event,flue],before);
  assert.equal(tick(lit.state,1010).state.remainingMs,2000);
});

test('a failed or incomplete survey blocks ignition and cannot produce roof smoke on replay',()=>{
  const plugged = fixture(column(),[]).run();
  const lit = advanceHearth(null,receipt(),at(0));
  for (const invalid of [plugged,fixture([]).run(),{...flue,smokeAt:null},
    {...flue,smokeAt:flue.fireAt},{...flue,fireAt:[NaN,0,0]}]) {
    reject(null,receipt(),at(0,{flue:invalid}),'unverified_flue');
    const later = tick(lit.state,300,{flue:invalid});
    assert.equal(later.projection.smokeAt,null);
    assert.equal(later.state.remainingMs,700);
  }
  assert.equal(tick(lit.state,500,{flue:null}).projection.smokeAt,null);
  assert.equal(advanceHearth(lit.state,receipt(2,false),at(600,{flue:plugged})).ok,true);
});

test('foreign actor, command, host, port and malformed fuel rows fail without a partial transition',()=>{
  const cold = tick(null,0).state;
  for (const edit of [
    f=>f.actorId='other', f=>f.eventId=receipt(2).fuel.eventId, f=>f.type='world.yield_collected',
    f=>f.payload.portId='wood_bin', f=>f.payload.hostId='inn/8', f=>f.payload.items=[],
    f=>f.payload.items=[null], f=>f.payload.items=[{id:'wood',quantity:1}],
    f=>f.payload.items[0].quality=42, f=>f.payload.items[0].itemId='',
    f=>f.payload.items.push({...f.payload.items[0]}),
    f=>f.payload.items.push({itemId:'other',quality:'dry',quantity:2}),
    f=>f.payload.items.push({itemId:'wood',quality:'dry',quantity:Number.MAX_SAFE_INTEGER}),
  ]) {
    const event = receipt();
    edit(event.fuel);
    reject(cold,event,at(1),'invalid_fuel');
  }
  for (const n of [0,-1,1.2,NaN,Infinity,'2']) reject(cold,receipt(1,true,n),at(1),'invalid_fuel');
  reject(cold,receipt(1,true,Number.MAX_SAFE_INTEGER),at(1),'invalid_duration');
});

test('only complete confirmed light port events are accepted, never client projections or accessors',()=>{
  for (const edit of [c=>c.eventId='facility/[',c=>c.eventId='facility/["player/1",0,"x"]',
    c=>c.type='facility.requested',c=>c.actorId='other',c=>delete c.payload]) {
    const event = receipt();
    edit(event.change);
    reject(null,event,at(0),'invalid_change');
  }
  for (const patch of [{active:1},{verb:'extinguish'},{kind:'control'},{portId:'BAD'},{hostId:''}]) {
    const event = receipt();
    Object.assign(event.change.payload,patch);
    reject(null,event,at(0),'invalid_switch');
  }
  reject(null,{...receipt(2,false),fuel:receipt().fuel},at(0),'invalid_fuel');
  reject(null,tick(null,1).projection,at(1),'invalid_event');
  const event = receipt();
  Object.defineProperty(event.change,'payload',{get(){throw Error('unexpected read');}});
  assert.deepEqual(advanceHearth(null,event,at(5)),{ok:false,reason:'invalid_event'});
  const bad = receipt();
  Object.defineProperty(bad.fuel.payload.items,'0',{get(){throw Error('unexpected read');}});
  assert.deepEqual(advanceHearth(null,bad,at(5)),{ok:false,reason:'invalid_fuel'});
});

test('duplicate receipts advance time without credit, rival changes and old revisions cannot relight',()=>{
  const event = receipt(4);
  const start = advanceHearth(null,event,at(100));
  assert.deepEqual(advanceHearth(start.state,copy(event),at(100)),start);
  assert.deepEqual(advanceHearth(start.state,event,at(400)),tick(start.state,400));
  reject(start.state,receipt(3,false),at(400),'stale_revision');
  reject(start.state,receipt(4,true,2),at(400),'revision_conflict');
  reject(start.state,receipt(4,true,1,'other'),at(400),'revision_conflict');
  reject(start.state,{...receipt(4,false),revision:5},at(400),'revision_conflict');
  reject(start.state,receipt(5,true,1,'other'),at(400),'switch_conflict');
  const out = advanceHearth(start.state,receipt(5,false,0,'other'),at(500));
  reject(out.state,event,at(500),'stale_revision');
  reject(copy(out.state),{...event,revision:6},at(500),'reused_fuel');
  const next = advanceHearth(out.state,receipt(6),at(800));
  assert.equal(next.state.remainingMs,1000);
});

test('manual extinguish cuts unspent time, cools once and never issues an automatic second switch',()=>{
  const lit = advanceHearth(null,receipt(1,true,5),at(30));
  const off = receipt(2,false);
  const out = advanceHearth(lit.state,off,at(430));
  assert.equal(out.state.active,false);
  assert.equal(out.state.remainingMs,0);
  assert.equal(out.projection.phase,'embers');
  assert.equal(out.intent,undefined);
  const replay = advanceHearth(copy(out.state),copy(off),at(680));
  assert.deepEqual(replay,tick(out.state,680));
  assert.equal(replay.projection.heat,0.75);
  const cold = tick(replay.state,1430);
  assert.equal(cold.projection.phase,'cold');
  assert.equal(cold.projection.heat,0);
  assert.equal(cold.intent,undefined);
});

test('exact expiry requests one stable switch until confirmed, late acknowledgement preserves cooling',()=>{
  const lit = advanceHearth(null,receipt(),at(100));
  const last = tick(lit.state,1099);
  assert.equal(last.state.remainingMs,1);
  assert.equal(last.intent,undefined);
  const end = tick(last.state,1100);
  assert.equal(end.projection.phase,'embers');
  assert.equal(end.state.remainingMs,0);
  assert.deepEqual(end.intent,{hostId,portId,revision:1,verb:'extinguish'});
  const late = advanceHearth(copy(end.state),receipt(),at(1700));
  assert.deepEqual(late.intent,end.intent);
  assert.equal(late.projection.heat,0.4);
  const ack = advanceHearth(late.state,receipt(2,false),at(1850));
  assert.equal(ack.intent,undefined);
  assert.equal(ack.projection.heat,0.25);
  assert.equal(tick(ack.state,2100).projection.phase,'cold');
});

test('fractional frames, pause, save and a large jump give identical settlement and public replay',()=>{
  const event = receipt(1,true,3);
  const start = advanceHearth(null,event,at(10.25,{burnMs:90.5}));
  let stepped = start;
  for (const t of [10.25,11.1,50.2,120.3,281.74,281.75,300.1,1e12]) {
    stepped = tick(copy(stepped.state),t);
    assert.deepEqual(stepped,tick(start.state,t));
    assert.deepEqual(copy(stepped),stepped);
    assert.deepEqual(advanceHearth(stepped.state,copy(event),at(t)),stepped);
    assert.ok(stepped.projection.heat>=0 && stepped.projection.heat<=1);
  }
  assert.equal(stepped.projection.phase,'cold');
  assert.equal(stepped.intent.verb,'extinguish');
  const ack = advanceHearth(stepped.state,receipt(2,false),at(1e12));
  assert.equal(ack.projection.phase,'cold');
  assert.equal(ack.intent,undefined);
});

test('two flues of one inn have independent clocks, anchors, revisions and switch addresses',()=>{
  const east = fixture(column(6));
  east.spec.id = 'inn/7/east';
  east.spec.inlet[0] = east.spec.outlet[0] = 6;
  const options = {flue:east.run()};
  const westLit = advanceHearth(null,receipt(),at(0));
  const eastLit = advanceHearth(null,receipt(2,true,2,'cook','east_fire'),at(0,options));
  assert.notEqual(eastLit.projection.id,westLit.projection.id);
  assert.notDeepEqual(eastLit.projection.smokeAt,westLit.projection.smokeAt);
  assert.equal(tick(westLit.state,1200).projection.phase,'embers');
  assert.equal(tick(eastLit.state,1200,options).projection.phase,'flame');
  reject(eastLit.state,null,at(10),'wrong_flue');
  reject(eastLit.state,receipt(3,false),at(10,options),'wrong_hearth');
  const wrongHost = receipt(3,false);
  wrongHost.change.payload.hostId = 'inn/8';
  reject(westLit.state,wrongHost,at(10),'wrong_hearth');
});

test('clock regression, overflow, invalid revision and corrupted saves are closed failures',()=>{
  const lit = advanceHearth(null,receipt(),at(10));
  for (const n of [NaN,-1,Infinity,'5']) reject(lit.state,null,at(n),'invalid_clock');
  for (const burnMs of [0,-1,NaN,Infinity]) reject(null,receipt(),at(0,{burnMs}),'invalid_clock');
  reject(null,receipt(),at(Number.MAX_SAFE_INTEGER),'invalid_duration');
  reject(lit.state,null,at(9),'clock_reversed');
  reject(null,null,at(0,{flue:null}),'missing_flue');
  for (const revision of [0,NaN,2.5]) reject(null,{...receipt(),revision},at(0),'invalid_event');
  for (const bad of [{remainingMs:-1},{remainingMs:500},{settledAtMs:NaN},{unitMs:0},
    {remainingMs:2000,untilMs:2010},
    {lastChangeId:'bad'},{lastFuelId:'wrong'},{active:false},{revision:0},{hostId:''},{portId:null}])
    reject({...lit.state,...bad},null,at(100),'invalid_state');
  const saved = advanceHearth(lit.state,receipt(2,false),at(90)).state;
  reject({...saved,lastFuelId:'port/fuel/bad'},null,at(100),'invalid_state');
});

test('real host transaction gates the debit, resolves two players once and confirms burnout',t=>{
  const eventBus = new EventBus({strictValidation:true});
  const inventory = new InventoryService({eventBus});
  const ledger = new EconomyLedger();
  const transactions = new TransactionCoordinator({eventBus,inventoryService:inventory,economyLedger:ledger});
  inventory.ensureActor('cook',[{id:'wood',quantity:2}]);
  inventory.ensureActor('guest',[]);
  const entry = rackExample().rack;
  entry.atomicSpec = hostSpec(
    {kind:'fuel',id:'bin',socket:'front',at:[0,0,0],slots:2,accepts:['fuel']},
    {kind:'light',id:portId,socket:'front',at:flue.fireAt});
  const sockets = new InteractionSocketRegistry();
  const [front] = entry.furnishingMeta.interactionSockets;
  sockets.registerSocket({...front,entityId:hostId,id:hostId+'::front',actionId:'warm_hands_by_fire'});
  const lease = new PortLease({sockets,reachable:actor=>actor.position.length()<2});
  const resources = new ResourceActions({registry:worldRegistry,transactions,
    readSource:(id,target)=>id===hostId && target===portId?
      {fuel:{portId:'bin',itemId:'wood',quantity:1}}:null,
    commitSource:()=>assert.fail('fuel uses the stock port')});
  let survey = flue;
  const debits = [];
  const facility = new FacilityActions({
    transition:cmd=>cmd.verb==='extinguish' || survey.status==='passed',
    consume(cmd,ctx) {
      const result = resources.consume(cmd,ctx);
      if (result.ok) debits.push(...result.events);
      return result;
    },
  });
  const authority = new InteractionAuthority({inventory,lease,handlers:{light:facility},
    lookupItem:id=>id==='wood'?itemSpec(['fuel']).item:null,
    authorize(cmd,ctx) {
      ctx.actor = {id:cmd.actorId,position:new Vector3(0,0,1)};
      return inventory.hasActor(cmd.actorId);
    }});
  t.after(()=>{
    for (const service of [authority,lease,sockets,facility,resources,transactions,inventory,ledger,eventBus])
      service.dispose();
  });
  authority.bind({id:hostId,entry,root:new Group()});
  const command = (actorId,sequence,verb='light') => ({actorId,hostId,sequence,commandId:'op/'+sequence,
    portId,verb,expectedRevision:inventory.getRevision()});
  const stock = () => authority.inspect(hostId,'bin').items;
  assert.equal(authority.execute(command('cook',1)).reason,'no_fuel');
  const loaded = authority.execute({...command('cook',2,'deposit'),portId:'bin',
    args:{itemId:'wood',quantity:2}});
  assert.equal(loaded.ok,true,loaded.reason);
  const cold = tick(null,0);
  assert.equal(cold.projection.phase,'cold');
  assert.deepEqual(facility.serialize().enabled,[]);
  const light = command('cook',3), rival = command('guest',1);
  survey = fixture(column(),[]).run();
  assert.equal(authority.execute(light).reason,'transition_blocked');
  assert.deepEqual(stock(),[{id:'wood',quantity:2}]);
  assert.equal(debits.length,0);
  survey = flue;
  const lit = authority.execute(light);
  assert.equal(lit.ok,true,lit.reason);
  assert.equal(authority.execute(rival).reason,'stale');
  assert.equal(authority.execute(light).replay,true);
  assert.deepEqual(authority.execute(command('guest',2)).events,[]);
  assert.equal(debits.length,1);
  assert.deepEqual(stock(),[{id:'wood',quantity:1}]);
  const event = {revision:1,change:lit.events[0],fuel:debits[0]};
  const burning = advanceHearth(cold.state,event,at(0));
  assert.equal(burning.ok,true,burning.reason);
  const expired = tick(copy(burning.state),1200);
  assert.equal(expired.intent.verb,'extinguish');
  assert.deepEqual(facility.serialize().enabled,[[hostId,portId,'light']]);
  const off = authority.execute(command('cook',4,expired.intent.verb));
  assert.equal(off.revision,lit.revision); // Inventory revisions do not order switches.
  const settled = advanceHearth(expired.state,{revision:2,change:off.events[0],fuel:null},at(1200));
  assert.equal(settled.ok,true,settled.reason);
  assert.equal(settled.intent,undefined);
  assert.deepEqual(facility.serialize().enabled,[]);
  assert.deepEqual(stock(),[{id:'wood',quantity:1}]);
  assert.equal(debits.length,1);
  assert.equal(lease.current('cook'),null);
});

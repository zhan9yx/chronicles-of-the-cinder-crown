import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Mesh, Vector3 } from 'three';
import { CIVIC_V3_SPECS, W01_STATIC_METADATA } from '../src/content/packs/buildings_civic/mastercraftPart1.js';
import { threeVisualGeometry } from '../src/core/geometry/ThreeVisualGeometry.js';
import { KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { InteractionSocketRegistry } from '../src/physics/InteractionSocket.js';
import { PortLease } from '../src/world/interaction/PortLease.js';
import { InteractionAuthority } from '../src/world/interaction/InteractionAuthority.js';
import { FacilityActions } from '../src/world/interaction/FacilityActions.js';
import { createRegionRngStreams } from '../src/world/generation/WorldRngStreams.js';
import { checkActuatorSweep } from '../src/world/machinery/ActuatorSweep.js';
import { createActuatorProjection } from '../src/world/machinery/ActuatorProjection.js';

const shipyard = 'c1_civic_greyharbor_gantry_drydock_shipyard';
const [hoist] = W01_STATIC_METADATA[shipyard].kineticParts;
const hostId = 'coast/v3/east/dock-1', portId = 'hoist_control';
const permit = () => true;
const clear = () => false;
const row = (revision,active,host=hostId,port=portId) => ({hostId:host,portId:port,revision,active});
const route = (binding,host=hostId,port=portId,node=hoist.node) => ({hostId:host,portId:port,node,binding});
const box = (id,at,r) => ({id,min:at.map(v=>v-r),max:at.map(v=>v+r)});
const overlaps = obstacle => ({min,max}) =>
  min.every((v,i)=>v<=obstacle.max[i] && max[i]>=obstacle.min[i]);
const around = (part,at,p) => {
  const axis = new Vector3(...part.axis).normalize(), pivot = new Vector3(...part.pivot);
  return new Vector3(...at).sub(pivot).applyAxisAngle(axis,(part.phase??0)+part.amplitude*p)
    .add(pivot).toArray();
};
const sweep = (part,bounds,blocked,from=0,to=1) => checkActuatorSweep(part,{from,to,bounds,blocked});
const hookAt = [hoist.pivot[0]-2,6.2,hoist.pivot[2]];
const hook = box('hook',hookAt,0.18);
const loadAt = [hookAt[0],1.25,hookAt[2]];
const cargo = box('cargo',loadAt,0.1);
const crossing = box('walkway',around(hoist,loadAt,0.5),0.08);
crossing.min[1] = 0;
crossing.max[1] = 1.8;

test('a reserved walkway catches only the suspended load, on both strokes between clear endpoints',()=>{
  const blocked = overlaps(crossing);
  const bounds = [hook,cargo];
  assert.equal(sweep(hoist,hook,blocked).status,'passed');
  for (const p of [0,1]) assert.equal(sweep(hoist,bounds,blocked,p,p).status,'passed');
  for (const [from,to] of [[false,true],[1,0]]) {
    const result = sweep(hoist,bounds,blocked,from,to);
    assert.equal(result.ok,false);
    assert.equal(result.status,'failed');
    const [{subjectId,code,at,measured}] = result.findings;
    assert.equal(subjectId,hoist.node);
    assert.equal(code,'blocked');
    assert.equal(measured.id,'cargo');
    assert.equal(measured.from,0.5);
    assert.equal(measured.to,0.5);
    assert.ok(new Vector3(...at).distanceTo(new Vector3(...around(hoist,loadAt,0.5)))<1e-10);
    assert.deepEqual(result.samples.map(s=>s.id),['hook','cargo']);
    assert.deepEqual(JSON.parse(JSON.stringify(result)),result);
  }
});

test('tilted non-unit axis, offset pivot, phase and negative stroke detect a thin interior obstacle',()=>{
  const part = {...hoist,axis:[2,-3,4],pivot:[-5,2,7],phase:0.63,amplitude:-2.4};
  const at = [2,0,3], bounds = box('pin',at,0.0002);
  const obstacle = box('pin stop',around(part,at,0.43127),0.00001);
  const blocked = overlaps(obstacle);
  for (const [a,b] of [[0,0.4],[0.5,1],[0.5,0.5]]) {
    assert.equal(sweep(part,bounds,blocked,a,b).status,'passed');
  }
  const result = sweep(part,bounds,blocked,0.9,0.2);
  assert.equal(result.status,'failed');
  assert.ok(result.probes > 2);
  assert.ok(Math.abs(result.findings[0].measured.from-0.43127)<0.0001);
  assert.deepEqual(sweep(part,bounds,blocked,0.9,0.2),result);
});

test('250 deterministic quaternion corner contacts stay inside the continuous matrix sweep',()=>{
  const streams = createRegionRngStreams({worldSeed:'actuator-probe',regionId:'dock'});
  const rng = streams.settlement.fork('sweep');
  const draw = ()=>rng.nextFloat();
  const vec = ()=>Array.from({length:3},()=>draw()*12-6);
  for (let i=0; i<250; i++) {
    const part = {...hoist,axis:vec(),pivot:vec(),amplitude:(draw()-0.5)*Math.PI*4,phase:draw()*6-3};
    const min = vec(), max = min.map(v=>v+draw()*1.2+0.001);
    const corner = min.map((v,k)=>draw()<0.5 ? v : max[k]);
    const contact = around(part,corner,draw());
    const result = sweep(part,{min,max},overlaps({min:contact,max:contact}));
    assert.equal(result.reason,'blocked','corner '+i);
  }
});

test('multi-turn sweep includes the back of the arc and excludes the empty hub and diagonal gaps',()=>{
  const part = {...hoist,pivot:[0,0,0],amplitude:4*Math.PI};
  const bearing = box('bearing',[4,0,0],0.05);
  const rear = overlaps(box('post',[-4,0,0],0.002));
  assert.equal(sweep(part,bearing,rear).reason,'blocked');
  const gap = sweep(part,bearing,overlaps(box('hub',[0,0,0],0.5)));
  assert.equal(gap.status,'passed');
  assert.ok(gap.probes>1);
  const rod = {id:'rod',min:[0,0,0],max:[6,0.08,0.08]};
  const pose = {...part,phase:Math.PI/4};
  const empty = overlaps(box('outside',[0.5,0.04,-3],0.01));
  assert.equal(sweep(pose,rod,empty,0,0).status,'passed');
  const end = overlaps(box('tip',around(pose,rod.max,0),0.00001));
  assert.equal(sweep(pose,rod,end,0,0).status,'failed');
});

test('partial stroke and static endpoints include boundary contacts and preserve the original inputs',()=>{
  const part = structuredClone(hoist), bounds = structuredClone(hook);
  const before = structuredClone({part,bounds});
  for (const p of [0,1]) {
    const contact = around(part,bounds.min,p);
    const result = sweep(part,bounds,overlaps({min:contact,max:contact}),p,p);
    assert.equal(result.reason,'blocked');
  }
  const probe = sweep(part,bounds,sample=>{
    sample.min.fill(NaN);
    sample.max.fill(Infinity);
    return false;
  });
  assert.equal(probe.status,'passed');
  assert.equal(probe.probes,1);
  assert.ok(probe.samples[0].min.every(Number.isFinite));
  assert.deepEqual({part,bounds},before);
});

test('missing evidence never clears a transition and invalid input is rejected before the first probe',()=>{
  for (const values of [{pivot:null},{axis:undefined},{node:''}])
    assert.equal(sweep({...hoist,...values},hook,clear).status,'unverified');
  for (const bounds of [undefined,[],null])
    assert.equal(sweep(hoist,bounds,clear).status,'unverified');
  assert.equal(sweep(hoist,hook,undefined).status,'unverified');
  assert.equal(checkActuatorSweep(hoist,{bounds:hook,to:1,blocked:clear}).status,'unverified');
  let calls = 0;
  function count() { calls++; return false; }
  for (const values of [{axis:[0,0,0]},{axis:[0,,1]},{pivot:[0,0,NaN]},{mode:'gear'},
    {amplitude:Infinity},{speed:0},{amplitude:0},{phase:'0'}])
    assert.equal(sweep({...hoist,...values},hook,count).status,'failed');
  for (const bad of [{min:hook.min,max:hook.min},{...hook,max:[1,2,Infinity]},null,{}])
    assert.equal(sweep(hoist,[hook,bad],count).reason,'invalid_bounds');
  for (const p of [-1,1.01,NaN,'1']) assert.equal(sweep(hoist,hook,count,p,1).status,'failed');
  assert.equal(calls,0);
});

test('unknown occupancy, exceptions, late rejection and arithmetic overflow give no clearance',()=>{
  for (const probe of [()=>null,()=>undefined,()=>0,()=>({ok:true}),async()=>false,
    async()=>{throw Error('offline');},()=>{throw Error('unloaded');}]) {
    const result = sweep(hoist,hook,probe);
    assert.equal(result.status,'unverified');
    assert.equal(result.ok,false);
    assert.equal(result.findings[0].measured.id,'hook');
  }
  const huge = {min:[-Number.MAX_VALUE,0,0],max:[Number.MAX_VALUE,1,1]};
  assert.equal(sweep(hoist,huge,clear).reason,'numeric_range');
  const overBudget = sweep(hoist,Array(20000).fill(hook),clear);
  assert.equal(overBudget.status,'unverified');
  assert.equal(overBudget.reason,'probe_budget');
  assert.equal(overBudget.probes,0);
});

test('actual shipyard moving buffer follows the driver and the measured parent-local swept volume',t=>{
  const visual = CIVIC_V3_SPECS[shipyard].build(shipyard,{lodLevel:0});
  t.after(()=>visual.dispose());
  const [part] = visual.kineticParts;
  assert.deepEqual(part,hoist);
  const raw = visual.object3D.buffers.find(b=>b.name===part.node);
  const geometry = threeVisualGeometry(raw);
  t.after(()=>geometry.dispose());
  const materials = new MaterialChannels(), driver = new KineticAndWaterDriver(materials);
  t.after(()=>{ driver.dispose(); materials.dispose(); });
  const root = new Group(), mesh = new Mesh(geometry,materials.get('opaque_voxel'));
  mesh.name = part.node;
  root.add(mesh);
  root.position.set(7,-3,4);
  root.rotation.y = 1.12;
  const binding = driver.bind(root,{kineticParts:[part]});
  const projection = createActuatorProjection({bindings:[route(binding)],canSee:permit});
  t.after(()=>projection.dispose());
  const bounds = {min:geometry.boundingBox.min.toArray(),max:geometry.boundingBox.max.toArray()};
  const survey = sweep(part,bounds,clear);
  assert.equal(survey.status,'passed');
  const [span] = survey.samples;
  const at = new Vector3().fromBufferAttribute(geometry.attributes.position,0);
  function confirm(p) {
    const actual = at.clone().applyMatrix4(mesh.matrix);
    assert.ok(actual.distanceTo(new Vector3(...around(part,at.toArray(),p)))<1e-10);
    assert.ok(actual.toArray().every((v,i)=>span.min[i]<=v && v<=span.max[i]));
  }
  assert.equal(projection.apply(row(0,true)).ok,true);
  confirm(0);
  for (let i=0; i<60; i++) {
    driver.update(i/4,12,root.position);
    confirm(1-Math.exp(-part.speed*(i+1)/4));
  }
  assert.equal(projection.apply(row(1,false)).ok,true);
  for (let i=60; i<120; i++) driver.update(i/4,12,root.position);
  confirm(0);
  projection.dispose();
  assert.equal(driver.bindings.size,1);
  binding.dispose();
  assert.equal(driver.bindings.size,0);
});

// Local endpoints record the exact kinetic calls, including compensating
// writes after a setter changes its target and then fails.
function recorder(afterWrite) {
  return {
    calls:[], targets:new Map(),
    setOpen(node,active) {
      this.calls.push([node,active]);
      this.targets.set(node,active);
      return afterWrite?.(node,active);
    },
  };
}

test('same-named machines and sibling controls have independent revisions and exact node routing',()=>{
  const east = recorder(), west = recorder(), other = 'coast/v3/west/dock-1';
  const projection = createActuatorProjection({bindings:[
    route(east),route(west,other),route(east,hostId,'lift','other_hook'),
  ],canSee:permit});
  const {apply} = projection;
  assert.equal(apply(row(12,true)).ok,true);
  assert.equal(apply(row(0,false,other)).ok,true);
  assert.equal(apply(row(3,true,hostId,'lift')).ok,true);
  assert.equal(apply(row(12,true)).replay,true);
  assert.equal(apply(row(12,false)).reason,'revision_conflict');
  assert.equal(apply(row(11,false)).reason,'stale');
  assert.equal(apply(row(13,false)).ok,true);
  assert.equal(apply(row(12,true)).reason,'stale');
  assert.equal(apply(row(30,true,'unknown')).reason,'unbound');
  assert.equal(apply(row(30,true,hostId,'unknown')).reason,'unbound');
  assert.deepEqual(east.calls,[[hoist.node,true],['other_hook',true],[hoist.node,false]]);
  assert.deepEqual(west.calls,[[hoist.node,false]]);
  projection.dispose();
});

test('only four public data fields are accepted, with no accessor or message-supplied callbacks',()=>{
  const binding = recorder();
  const projection = createActuatorProjection({bindings:[route(binding)],canSee:permit});
  let reads = 0;
  const accessor = Object.defineProperty(row(1,true),'active',{get(){ reads++; return true; }});
  for (const input of [null,[],{},row(-1,true),row(1.5,false),row(2**53,true),row(1,1),
    row(1,'true'),row(1,true,' dock'),row(1,true,hostId,'bad/port'),accessor,
    {...row(1,true),node:'other'},{...row(1,true),setOpen(){ reads++; }},
    {...row(1,true),[Symbol()]:false},Object.create(row(1,true))]) {
    assert.deepEqual(projection.apply(input),{ok:false,reason:'invalid_row'});
  }
  assert.equal(reads,0);
  assert.deepEqual(binding.calls,[]);
  const input = row(1,true);
  assert.equal(projection.apply(input).ok,true);
  input.active = false;
  input.revision = 2;
  const next = recorder();
  assert.equal(projection.rebind([route(next)]).ok,true);
  assert.deepEqual(next.calls,[[hoist.node,true]]);
  assert.equal(projection.apply(input).ok,true);
  projection.dispose();
});

test('visibility is synchronous, rechecked on re-entry and never advanced by hidden revisions',()=>{
  const first = recorder(), next = recorder();
  let check = permit;
  const seen = [];
  const projection = createActuatorProjection({bindings:[route(first)],canSee(...args) {
    seen.push(args);
    return check();
  }});
  assert.equal(projection.apply(row(1,true)).ok,true);
  for (check of [()=>1,()=>({ok:true}),async()=>true,async()=>{throw Error('offline');},
    ()=>{throw Error('no viewer');},clear]) {
    assert.equal(projection.apply(row(8,false)).reason,'hidden');
  }
  assert.equal(projection.rebind([route(next)]).ok,true);
  assert.deepEqual(next.calls,[]);
  check = permit;
  assert.equal(projection.apply(row(1,true)).ok,true);
  assert.equal(projection.apply(row(2,false)).ok,true);
  assert.deepEqual(next.calls,[[hoist.node,true],[hoist.node,false]]);
  assert.deepEqual(first.calls,[[hoist.node,true]]);
  for (const args of seen) assert.deepEqual(args,[hostId,portId]);
  projection.dispose();
});

test('unload drops borrowed handles, keeps visible revisions and rebuilds the latest target only',()=>{
  const old = recorder(), next = recorder();
  let releases = 0;
  old.dispose = next.dispose = ()=>{ releases++; };
  const projection = createActuatorProjection({bindings:[route(old)],canSee:permit});
  projection.apply(row(2,true));
  assert.equal(projection.rebind([]).ok,true);
  assert.equal(projection.apply(row(3,false)).deferred,true);
  assert.equal(projection.apply(row(4,true)).deferred,true);
  assert.equal(projection.apply(row(2,true)).reason,'stale');
  assert.equal(projection.apply(row(4,true)).replay,true);
  assert.equal(projection.rebind([route(next)]).ok,true);
  assert.equal(projection.rebind([route(next)]).ok,true);
  assert.deepEqual(old.calls,[[hoist.node,true]]);
  assert.deepEqual(next.calls,[[hoist.node,true]]);
  projection.dispose();
  projection.dispose();
  assert.equal(projection.apply(row(5,false)).reason,'disposed');
  assert.equal(projection.rebind([route(old)]).reason,'disposed');
  assert.equal(next.calls.length,1);
  assert.equal(releases,0);
});

test('invalid registrations and duplicate addresses or physical targets fail before replay',()=>{
  const initial = recorder(), a = recorder(), b = recorder();
  const projection = createActuatorProjection({bindings:[route(initial)],canSee:permit});
  projection.apply(row(10,true));
  assert.throws(()=>createActuatorProjection({bindings:[]}),TypeError);
  for (const bindings of [null,{},[null],[route({})],[route(a,'')],[route(a,hostId,portId,'')],
    [route(a),route(b)],[route(a),route(a,'another_host')],
    [route(a),route(b,hostId,'another_control')],
    [route({...a,nodes:new Map([[hoist.node,{mode:'rotate'}]])})]]) {
    assert.throws(()=>createActuatorProjection({bindings,canSee:permit}),TypeError);
    assert.equal(projection.rebind(bindings).reason,'invalid_bindings');
  }
  assert.deepEqual(a.calls,[]);
  assert.deepEqual(b.calls,[]);
  assert.equal(projection.apply(row(11,false)).ok,true);
  assert.deepEqual(initial.calls,[[hoist.node,true],[hoist.node,false]]);
  projection.dispose();
});

test('failed multi-target replay rolls back even a partially written target and keeps old routes usable',()=>{
  const a = recorder(), b = recorder(), fresh = recorder();
  let broken = true;
  const bad = recorder((node,active)=>{ if (broken && active) throw Error('target lost'); });
  const projection = createActuatorProjection({bindings:[route(a),route(b,'west')],canSee:permit});
  projection.apply(row(9,true));
  projection.apply(row(4,true,'west'));
  const next = [route(fresh),route(bad,'west')];
  assert.equal(projection.rebind(next).reason,'projection_failed');
  for (const binding of [fresh,bad]) {
    assert.deepEqual(binding.calls,[[hoist.node,true],[hoist.node,false]]);
    assert.equal(binding.targets.get(hoist.node),false);
  }
  assert.equal(projection.apply(row(10,false)).ok,true);
  assert.equal(a.targets.get(hoist.node),false);
  broken = false;
  assert.equal(projection.rebind(next).ok,true);
  assert.equal(fresh.targets.get(hoist.node),false);
  assert.equal(bad.targets.get(hoist.node),true);
  projection.dispose();
});

test('a failed visibility check stages no writes, and failed compensation forces a fresh projection',()=>{
  let unavailable = false, broken = false;
  const original = recorder(()=>{
    if (broken) throw Error('unavailable');
  });
  const fresh = recorder();
  const projection = createActuatorProjection({
    bindings:[route(original),route(recorder(),'west')],
    canSee(id) {
      if (id==='west' && unavailable) throw Error('no viewer');
      return true;
    },
  });
  projection.apply(row(1,true));
  projection.apply(row(1,true,'west'));
  unavailable = true;
  assert.equal(projection.rebind([route(fresh),route(recorder(),'west')]).reason,'visibility_failed');
  assert.deepEqual(fresh.calls,[]);
  broken = true;
  assert.equal(projection.apply(row(2,false)).reason,'rollback_failed');
  broken = false;
  original.calls.length = 0;
  assert.equal(projection.apply(row(1,true)).ok,true);
  assert.deepEqual(original.calls,[[hoist.node,true]]);
  projection.dispose();
});

test('a failed setter is retryable, restores the last target and does not admit reentrant mutations',()=>{
  let failure;
  const nested = [];
  const binding = recorder((node,active)=>{
    if (active) return;
    nested.push(projection.apply(row(12,true)),projection.rebind([]),projection.dispose());
    return failure?.();
  });
  const projection = createActuatorProjection({bindings:[route(binding)],canSee:permit});
  projection.apply(row(1,true));
  for (failure of [()=>false,()=>{throw Error('lost');},async()=>{throw Error('late');}]) {
    assert.equal(projection.apply(row(2,false)).reason,'projection_failed');
    assert.equal(binding.targets.get(hoist.node),true);
  }
  failure = null;
  assert.equal(projection.apply(row(2,false)).ok,true);
  assert.equal(binding.targets.get(hoist.node),false);
  assert.equal(nested.length,12);
  for (const result of nested) assert.deepEqual(result,{ok:false,reason:'busy'});
  projection.dispose();
});

test('host authorizes before sweep, commits one control change, releases the socket and never moves cargo',t=>{
  // The asset supplies the real part. Only the test host declares the otherwise
  // missing control socket and a box for the attached load.
  const socket = {id:'wheel',actionId:'ship_steer_wheel',actorAnchor:'feet',
    approachLocal:{position:{x:0,y:0,z:1.1},yaw:Math.PI},
    contactLocal:{position:{x:0,y:0,z:0.7},yaw:Math.PI},
    exitLocal:{position:{x:0,y:0,z:1.2},yaw:Math.PI}};
  const entry = {interactionSockets:[socket],kineticParts:[hoist],atomicSpec:{version:1,ports:[
    {id:portId,kind:'control',node:hoist.node,socket:socket.id,at:[0,1,0]},
  ]}};
  const actor = {id:'worker',position:new Vector3(0,0,1.1)};
  const inventory = new InventoryService();
  inventory.ensureActor(actor.id,[{id:'timber',quantity:5}]);
  const savedInventory = inventory.serialize();
  const sockets = new InteractionSocketRegistry();
  sockets.registerSocket({...socket,entityId:hostId,id:hostId+'::'+socket.id});
  const lease = new PortLease({sockets,reachable:a=>a.position.distanceTo(new Vector3(0,0,0.7))<2});
  let allowed = false, blocked = overlaps(crossing);
  const surveys = [];
  const facility = new FacilityActions({transition(cmd,ctx) {
    const opening = cmd.verb==='activate';
    const part = ctx.host.entry.kineticParts.find(p=>p.node===ctx.port.node);
    const report = sweep(part,[hook,cargo],blocked,!opening,opening);
    surveys.push(report);
    return report.status === 'passed';
  }});
  const authority = new InteractionAuthority({inventory,lease,lookupItem:()=>null,handlers:{control:facility},
    authorize(cmd,ctx) {
      if (!allowed || cmd.actorId!==actor.id) return false;
      Object.assign(ctx,{actor,tick:9,simMs:120});
      return true;
    }});
  const binding = recorder();
  const projection = createActuatorProjection({bindings:[route(binding)],canSee:permit});
  t.after(()=>{
    projection.dispose();
    authority.dispose();
    facility.dispose();
    lease.dispose();
    sockets.dispose();
    inventory.dispose();
  });
  authority.bind({id:hostId,entry,root:new Group()});
  const run = (sequence,verb)=>authority.execute({actorId:actor.id,commandId:'wheel/'+sequence,
    hostId,portId,sequence,verb,expectedRevision:inventory.getRevision()});
  assert.equal(run(1,'activate').reason,'denied');
  assert.equal(surveys.length,0);
  allowed = true;
  assert.equal(run(1,'activate').reason,'transition_blocked');
  assert.equal(surveys.at(-1).status,'failed');
  assert.equal(lease.current(actor.id),null);
  blocked = ()=>null;
  assert.equal(run(1,'activate').reason,'transition_blocked');
  assert.equal(surveys.at(-1).status,'unverified');
  assert.deepEqual(facility.serialize().enabled,[]);
  assert.equal(authority.nextSequence(actor.id),1);
  blocked = clear;
  const opened = run(1,'activate');
  assert.equal(opened.ok,true);
  assert.equal(opened.events.length,1);
  assert.equal(opened.events[0].type,'facility.changed');
  assert.deepEqual(opened.events[0].payload,{hostId,portId,kind:'control',verb:'activate',active:true});
  assert.deepEqual(binding.calls,[]);
  const replay = run(1,'activate');
  assert.equal(replay.replay,true);
  assert.equal(replay.events,undefined);
  assert.deepEqual(run(2,'activate').events,[]);
  assert.equal(surveys.length,3);

  const save = JSON.parse(JSON.stringify(facility.serialize()));
  assert.deepEqual(save.enabled,[[hostId,portId,'control']]);
  facility.restore(save);
  const [savedHost,savedPort] = save.enabled[0];
  assert.equal(projection.apply(row(7,true,savedHost,savedPort)).ok,true);
  blocked = overlaps(crossing);
  assert.equal(run(3,'reset').reason,'transition_blocked');
  assert.deepEqual(facility.serialize(),save);
  assert.deepEqual(binding.calls,[[hoist.node,true]]);
  blocked = clear;
  const reset = run(3,'reset');
  assert.equal(reset.revision,opened.revision);
  const {payload} = reset.events[0];
  assert.deepEqual(payload,{hostId,portId,kind:'control',verb:'reset',active:false});
  assert.equal(projection.apply(row(8,payload.active,payload.hostId,payload.portId)).ok,true);
  assert.deepEqual(binding.calls,[[hoist.node,true],[hoist.node,false]]);
  assert.deepEqual(facility.serialize().enabled,[]);
  assert.equal(lease.current(actor.id),null);
  assert.deepEqual(inventory.serialize(),savedInventory);
});

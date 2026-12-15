import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Matrix4, Vector3 } from 'three';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, TransactionCoordinator } from '../src/domain/economy/index.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { RestAndTravelResolver } from '../src/time/RestAndTravelResolver.js';
import { LONG_REST_SECONDS } from '../src/time/CalendarRules.js';
import {
  InteractionSocketRegistry, INTERACTION_KINDS as K, solveHeightAdaptiveContactPose,
} from '../src/physics/InteractionSocket.js';
import { buildVehicleInteractionSockets } from '../src/content/packs/maritime/carriages_ships_and_airships/vehicleVoxelEngine.js';
import { hostSpec } from '../src/world/interaction/AtomicTemplates.js';
import { readAtomicSpec, portVerbs } from '../src/world/interaction/AtomicSpec.js';
import { OccupantActions } from '../src/world/interaction/OccupantActions.js';
import { FacilityActions } from '../src/world/interaction/FacilityActions.js';

const allow = () => true;
const point = (x,y,z) => ({position:{x,y,z},yaw:Math.PI});
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-7, a+' differs from '+b);
const seats = options => new OccupantActions({align:allow,exit:allow,...options});

function fixture(kind,options = {}) {
  const {actorId='hero',hostId='hall/1',portId=kind,root=new Group(),inventory=new InventoryService()} = options;
  const actor = {id:actorId,heightScale:1,position:{x:0,y:0,z:1},...options.actor};
  const socket = options.socket ?? {
    id:'front', actionId:options.actionId, approachLocal:point(0,0,1),
    contactLocal:point(.2,.53,.1), exitLocal:point(0,0,1.3),
  };
  const entry = {furnishingMeta:{interactionSockets:[socket]},
    atomicSpec:hostSpec({id:portId,kind,socket:socket.id,at:[7,4,9],
      ...(kind === 'station' ? {domain:'cooking'} : {})})};
  const [port] = readAtomicSpec(entry).ports;
  inventory.ensureActor(actorId);
  const session = Object.freeze({actorId,hostId,portId,socketId:socket.id,phase:'Active'});
  const ctx = {tick:42,simMs:700,actor,host:{id:hostId,entry,root},port,session,inventory,inspect:() => null};
  let sequence = 0;
  function command(verb = portVerbs[kind][0]) {
    sequence++;
    return {actorId,hostId,portId,verb,commandId:'command_'+sequence,sequence,
      expectedRevision:inventory.getRevision()};
  }
  return {ctx,socket,command,send:(service,verb) => service.handle(command(verb),ctx)};
}

test('seat uses the socket in world metres and adapts pelvis contact to different bodies',() => {
  const parent = new Group(), root = new Group();
  parent.add(root);
  parent.rotation.y = .71;
  parent.position.set(2,1,-3);
  root.position.set(.2,.4,-.3);
  const poses = [];
  const service = seats({align:({pose}) => { poses.push(pose); return true; }});
  for (const [heightScale,stature] of [[.88,1.55],[1,1.75],[1.14,1.93]]) {
    const f = fixture('seat',{root,actionId:'sit',actor:{heightScale,bodyProfile:{stature}}});
    const res = f.send(service);
    assert.deepEqual(res.value,{kind:'seat',actionId:'sit_chair_relaxed',interactionKind:K.CHAIR_SEAT});
    const target = root.localToWorld(new Vector3(.2,.53,.1));
    const pose = poses.at(-1);
    assert.equal(pose.allMatricesValid,true);
    assert.equal(pose.heightScale,heightScale);
    near(pose.pelvisWorldPos.x,target.x);
    near(pose.pelvisWorldPos.z,target.z);
    near(pose.pelvisWorldPos.y-.06*heightScale*stature/1.75,target.y);
    assert.ok(pose.primaryAnchorErrorM <= .02);
    assert.ok(f.send(service,'leave').ok);
  }
  assert.ok(poses[0].actorRootWorldPos.y > poses[1].actorRootWorldPos.y);
  assert.ok(poses[1].actorRootWorldPos.y > poses[2].actorRootWorldPos.y);
});

test('real occupied session stays with A through blocked exit, fallback exit and release',() => {
  const f = fixture('seat',{actionId:'table_dining'});
  const {host,actor} = f.ctx;
  const sockets = new InteractionSocketRegistry();
  const socket = sockets.registerSocket({...f.socket,id:host.id+'::front',entityId:host.id,
    exitPoints:[point(0,0,1.3),point(-1,0,0)]});
  const obstacles = [];
  const {driver,reservation} = sockets.beginInteraction({
    actorId:actor.id,socketId:socket.id,actionId:socket.actionId,cancelPrevious:false,
  },{actor,entityObject3D:host.root,obstacles});
  assert.ok(driver.advanceToActive().ok);
  f.ctx.session = Object.freeze({actorId:actor.id,instanceId:host.id,socketId:socket.id,driver,reservation});
  const calls = [];
  const service = seats({exit:({safeExit}) => { calls.push(safeExit); return true; }});
  assert.equal(f.send(service).value.interactionKind,K.DINING_SEAT);
  // A may expose the registry reservation directly or return its existing controller session.
  assert.ok(service.handle(f.command(),{...f.ctx,session:reservation}).ok);
  obstacles.push({min:{x:-.2,y:0,z:.75},max:{x:.2,y:2,z:1.6}},
    {min:{x:-1.2,y:0,z:-.2},max:{x:-.7,y:2,z:.2}});
  assert.equal(f.send(service,'leave').reason,'exit_blocked');
  assert.equal(service.handle(f.command('leave'),{...f.ctx,session:driver}).reason,'exit_blocked');
  assert.equal(calls.length,0);
  assert.equal(reservation.phase,'Active');
  obstacles.pop();
  assert.ok(f.send(service,'leave').ok);
  assert.equal(calls[0].candidateIndex,1);
  assert.equal(sockets.getActiveCount(),1);
  assert.equal(socket.occupantId,actor.id);
  assert.deepEqual(driver.releaseToSafeExit().safeExit,calls[0]);
  assert.equal(sockets.getActiveCount(),0);
  assert.equal(f.send(service).ok,false);
  sockets.dispose();
});

test('unbound, foreign, expired and replaced leases cannot align or leave',() => {
  const f = fixture('seat');
  let aligned = 0;
  const service = seats({align:() => { aligned++; return true; }});
  const original = f.ctx.session;
  for (const session of [null,{}, {...original,actorId:'visitor'}, {...original,hostId:'hall/2'},
    {...original,portId:'other'}, {...original,socketId:'other'}, {...original,phase:'Idle'},
    {...original,active:false}, {...original,reservation:{...original,entityId:'hall/2'}}]) {
    assert.equal(service.handle(f.command(),{...f.ctx,session}).ok,false);
  }
  assert.equal(aligned,0);
  assert.ok(f.send(service).ok);
  assert.equal(service.handle(f.command('leave'),{...f.ctx,session:{...original}}).ok,false);
  assert.ok(f.send(service,'leave').ok);
  assert.equal(f.send(service,'leave').ok,false);
});

test('passenger and one pilot follow a moving ferry, independent of which helm socket is used',() => {
  const root = new Group();
  root.position.set(12,2,-4);
  root.rotation.y = -.4;
  const sockets = buildVehicleInteractionSockets('ferry',1,3,.9,true);
  function place(kind,actorId,actionId) {
    const socket = sockets.find(s => s.actionId === actionId);
    return fixture(kind,{actorId,root,socket,hostId:'ferry/5',portId:actionId});
  }
  const passenger = place('passenger','traveler','passenger_seat');
  const pilot = place('helm','captain','driver_helm');
  const second = place('helm','mate','helm');
  const roles = [], released = [];
  let docked = false, landing;
  const service = seats({
    vehicle:({actorId,canPilot,localMatrix}) => {
      roles.push([actorId,canPilot]);
      const rider = new Group();
      rider.name = actorId;
      new Matrix4().fromArray(localMatrix).decompose(rider.position,rider.quaternion,rider.scale);
      root.add(rider);
      return {ok:true,release(reason) { root.remove(rider); released.push([actorId,reason]); }};
    },
    exit:({safeExit}) => { landing = safeExit.position; return docked; },
  });
  assert.equal(passenger.send(service).value.interactionKind,K.CHAIR_SEAT);
  assert.equal(pilot.send(service).value.interactionKind,K.SHIP_HELM);
  assert.equal(second.send(service).reason,'helm_occupied');
  assert.equal(passenger.send(service,'pilot').reason,'unsupported');
  assert.deepEqual(roles,[['traveler',false],['captain',true]]);
  root.position.set(61,3,7);
  root.rotation.y = 1.19;
  root.updateMatrixWorld(true);
  for (const f of [pilot,passenger]) {
    // The standing pilot has an adaptive offset for arm reach. Compare the entire rig frame.
    const expected = solveHeightAdaptiveContactPose({
      actionId:f === passenger ? 'sit' : 'helm_steer', timeSec:f.ctx.simMs / 1000,
      contactLocal:f.socket.contactLocal, entityWorldMatrix:root.matrixWorld.elements,
    });
    const rider = root.getObjectByName(f.ctx.actor.id);
    rider.matrixWorld.elements.forEach((n,i) => near(n,expected.actorWorldMatrix[i]));
  }
  assert.equal(pilot.send(service,'leave').reason,'exit_blocked');
  assert.equal(second.send(service).reason,'helm_occupied');
  assert.equal(root.children.length,2);
  assert.ok(service.release('captain','COMBAT_INTERRUPTED').ok);
  assert.ok(service.release('captain','COMBAT_INTERRUPTED').ok);
  assert.deepEqual(released,[['captain','COMBAT_INTERRUPTED']]);
  assert.ok(second.send(service).ok);
  docked = true;
  assert.ok(passenger.send(service,'leave').ok);
  near(root.localToWorld(new Vector3().copy(passenger.socket.exitLocal.position)).distanceTo(landing),0);
  assert.equal(root.children.length,1);
  service.dispose();
  assert.equal(root.children.length,0);
  assert.deepEqual(released.slice(1),[['traveler','NORMAL_EXIT'],['mate','SESSION_TEARDOWN']]);
  assert.equal(pilot.send(service).ok,false);
});

test('incompatible and unknown poses fail, registered oars and saddle retain distinct roles',() => {
  const bindings = [];
  const service = seats({vehicle:req => {
    bindings.push(req.canPilot);
    return {ok:true,release() {}};
  }});
  for (const [kind,actionId] of [['helm','sit'],['seat','ride'],['rest','unknown'],['passenger','helm_steer']])
    assert.equal(fixture(kind,{actionId}).send(service).reason,'invalid_contact');
  const saddle = fixture('passenger',{actionId:'ride_mount'});
  assert.equal(saddle.send(service).value.interactionKind,K.MOUNT_SADDLE);
  const rower = fixture('helm',{actionId:'row_boat',actorId:'rower'});
  assert.equal(rower.send(service).value.interactionKind,K.BOAT_OARS);
  assert.deepEqual(bindings,[false,true]);
  service.dispose();
});

test('an unreachable hand target or mismatched reserved action blocks piloting before binding',() => {
  const f = fixture('helm',{actionId:'steering_ship_helm'});
  let calls = 0;
  const service = seats({vehicle:() => { calls++; return {ok:true,release() {}}; }});
  const session = {...f.ctx.session,actionId:'sit'};
  assert.equal(service.handle(f.command(),{...f.ctx,session}).reason,'invalid_contact');
  f.socket.handTargets = {'hand.L':point(-7,6,0),'hand.R':point(8,6,0)};
  assert.equal(f.send(service).reason,'invalid_contact');
  assert.equal(calls,0);
  delete f.socket.handTargets;
  assert.ok(f.send(service).ok);
  service.dispose();
});

test('a refused binding unwinds alignment and does not keep the helm',() => {
  let denied = true, cleanup = 0;
  const service = seats({
    align:() => ({ok:true,release() { cleanup++; }}),
    vehicle:() => denied ? {ok:false} : {ok:true,release() {}},
  });
  assert.equal(fixture('helm').send(service).reason,'vehicle_denied');
  assert.equal(cleanup,1);
  denied = false;
  assert.ok(fixture('helm',{actorId:'other'}).send(service).ok);
  service.dispose();
  assert.equal(cleanup,2);
});

test('rest advances the real world clock once per stay, never on retry or leave',() => {
  const clock = new WorldClock();
  const f = fixture('rest',{actionId:'lie',actor:{hp:3,fatigue:12}});
  const service = seats({clock});
  const cmd = f.command();
  const result = service.handle(cmd,f.ctx);
  assert.equal(result.value.actionId,'sleep_in_bed');
  assert.equal(result.value.interactionKind,K.BED_REST);
  assert.equal(result.events[0].type,'rest.completed');
  assert.equal(result.events[0].payload.elapsedSec,LONG_REST_SECONDS);
  assert.equal(service.handle(cmd,f.ctx).events,undefined);
  assert.ok(f.send(service).ok);
  assert.ok(f.send(service,'leave').ok);
  assert.equal(clock.getTotalGameSeconds(),LONG_REST_SECONDS);
  assert.equal(clock.getState().lastEventSequence,1);
  assert.equal(f.ctx.actor.hp,3);
  assert.equal(f.ctx.actor.fatigue,12);
  f.ctx.session = {...f.ctx.session,restOutcome:{hoursAdvanced:8,hpRestored:4}};
  const legacy = f.send(service);
  assert.equal(legacy.value.alreadySettled,true);
  assert.deepEqual(legacy.events,[]);
  assert.equal(clock.getState().lastEventSequence,1);
});

test('counter delegates to host trade, leaves cleanly and cannot act as a production station',() => {
  const f = fixture('counter');
  const {inventory} = f.ctx;
  inventory.ensureActor('vendor',[{id:'chalk',quantity:2}]);
  const ledger = new EconomyLedger({initialBalancesCp:{hero:100,vendor:0}});
  const transactions = new TransactionCoordinator({economyLedger:ledger,inventoryService:inventory});
  const closed = [];
  let calls = 0;
  const service = new FacilityActions({trade:cmd => {
    calls++;
    const result = transactions.executeTrade({
      commandId:'shop/'+cmd.commandId, buyerId:cmd.actorId, sellerId:'vendor',
      items:[{id:'chalk',quantity:1}], totalCostCp:35,
    });
    return {...result,release:reason => closed.push(reason)};
  }});
  assert.equal(f.send(service,'craft').reason,'unsupported');
  assert.equal(fixture('station').send(service).reason,'unsupported');
  assert.equal(fixture('counter').send(seats()).reason,'unsupported');
  assert.equal(service.handle(f.command(),{...f.ctx,session:null}).ok,false);
  const first = f.send(service);
  assert.deepEqual(first,{ok:true,value:{kind:'counter',actionId:'tend_shop_abacus',interactionKind:K.SHOP_COUNTER}});
  assert.ok(f.send(service).ok);
  assert.equal(calls,1);
  assert.equal(ledger.getBalanceCp('hero'),65);
  assert.equal(ledger.getBalanceCp('vendor'),35);
  assert.equal(inventory.getItemCount('hero','chalk'),1);
  assert.equal(fixture('text').send(service).reason,'counter_busy');
  assert.equal(fixture('counter',{hostId:'other'}).send(service,'leave').ok,false);
  assert.deepEqual(service.serialize(),{version:1,enabled:[],discovered:[]});
  assert.throws(() => service.restore(service.serialize()));
  assert.ok(f.send(service,'leave').ok);
  assert.equal(f.send(service,'leave').ok,false);
  assert.ok(f.send(service).ok);
  assert.ok(service.release('hero','COMBAT_INTERRUPTED').ok);
  assert.ok(service.release('hero','SESSION_TEARDOWN').ok);
  assert.deepEqual(closed,['NORMAL_EXIT','COMBAT_INTERRUPTED']);
  assert.equal(f.send(service).reason,'trade_denied');
  assert.equal(ledger.getBalanceCp('hero'),30);
  assert.equal(f.send(service,'leave').ok,false);
});

test('reading is transient, projects text only and never opens a counter or discovers a clue',() => {
  const f = fixture('text');
  f.ctx.session = null;
  let sideEffects = 0;
  const service = new FacilityActions({
    trade:() => sideEffects++, discover:() => sideEffects++,
    read:() => ({ok:true,value:{text:'The ferry departs at dawn.',factId:'hidden',owner:'private',
      root:f.ctx.host.root,callback:allow},events:[{type:'quest.completed'}]}),
  });
  const expected = {ok:true,value:{kind:'text',actionId:'read_journal_book',
    interactionKind:K.SOCIAL_STANCE,text:'The ferry departs at dawn.'}};
  assert.deepEqual(f.send(service),expected);
  assert.deepEqual(f.send(service),expected);
  assert.equal(f.send(service,'trade').ok,false);
  assert.equal(f.send(service,'leave').ok,false);
  assert.equal(sideEffects,0);
  assert.ok(service.release('hero','DIALOGUE_INTERRUPTED').ok);
  assert.deepEqual(service.serialize().discovered,[]);
});

test('counter, reading and workbench poses cannot be exchanged through an existing lease',() => {
  const closed = [];
  const service = new FacilityActions({
    trade:() => ({ok:true,release:reason => closed.push(reason)}),
    read:() => ({ok:true,value:{text:'Market hours'}}),
  });
  function use(kind,actionId) {
    const f = fixture(kind);
    f.ctx.session = {...f.ctx.session,actionId};
    return f.send(service);
  }
  assert.equal(use('counter','hammer_anvil').reason,'wrong_action');
  assert.equal(use('text','abacus').reason,'wrong_action');
  assert.equal(use('counter','read_book').reason,'wrong_action');
  assert.equal(use('text','read_book').value.actionId,'read_journal_book');
  assert.equal(use('counter','wipe_counter').value.actionId,'shop_wipe_table_counter');
  service.dispose();
  assert.deepEqual(closed,['SESSION_TEARDOWN']);
});

test('only host-confirmed facts reach discovery, once per observer across copies and saves',() => {
  const f = fixture('clue');
  const seen = [];
  const deps = {
    read:() => ({ok:true,value:{text:'A torn page.',factId:'page_7',questId:'private',
      complete:true,profile:{hp:2}},events:[{type:'quest.completed'}]}),
    discover:event => {
      seen.push(event);
      return {ok:true,events:[{type:'quest.completed'}],value:{reward:'private'}};
    },
  };
  const service = new FacilityActions(deps);
  const first = f.send(service);
  assert.deepEqual(first.events,[{eventId:'clue/["hero","page_7"]',type:'object_inspect',actorId:'hero',
    payload:{hostId:'hall/1',portId:'clue',factId:'page_7'}}]);
  assert.deepEqual(first.value,{kind:'clue',actionId:'read_journal_book',interactionKind:K.SOCIAL_STANCE,
    text:'A torn page.',factId:'page_7'});
  assert.deepEqual(seen,first.events);
  assert.deepEqual(f.send(service).events,[]);
  assert.deepEqual(fixture('clue',{hostId:'copy'}).send(service).events,[]);
  const next = new FacilityActions(deps);
  next.restore(JSON.parse(JSON.stringify(service.serialize())));
  assert.deepEqual(f.send(next).events,[]);
  assert.equal(seen.length,1);
  assert.equal(fixture('clue',{actorId:'companion'}).send(next).events.length,1);
  assert.equal(seen.length,2);
  assert.equal(f.ctx.inventory.getRevision(),0);
});

test('a failed read or discovery commits no observation and can be retried',() => {
  const f = fixture('clue');
  let response = {ok:false}, accepted = false, attempts = 0;
  const service = new FacilityActions({
    read:() => response, discover:() => { attempts++; return accepted; },
  });
  assert.equal(f.send(service).reason,'unreadable');
  response = {ok:true,value:{text:'A trace.'}};
  assert.equal(f.send(service).reason,'unconfirmed_fact');
  response.value = {text:'Unverified',factId:'trace',confirmed:false};
  assert.equal(f.send(service).reason,'unconfirmed_fact');
  assert.equal(attempts,0);
  response.value = {text:'A trace.',factId:'trace',confirmed:true};
  assert.equal(f.send(service).reason,'discovery_denied');
  assert.deepEqual(service.serialize().discovered,[]);
  accepted = true;
  assert.equal(f.send(service).events.length,1);
  assert.equal(attempts,2);
});

test('door and control set explicit targets once, respecting locks, sweeps and host identity',() => {
  let clear = false;
  const checks = [];
  const service = new FacilityActions({transition:cmd => {
    checks.push(cmd.verb);
    return clear;
  }});
  const door = fixture('door'), control = fixture('control'), other = fixture('control',{hostId:'hall/2'});
  assert.equal(door.send(service).reason,'transition_blocked');
  assert.equal(control.send(service).reason,'transition_blocked');
  assert.deepEqual(service.serialize().enabled,[]);
  clear = true;
  for (const f of [door,control,other]) {
    const cmd = f.command();
    const first = service.handle(cmd,f.ctx);
    assert.equal(first.events.length,1);
    assert.equal(first.events[0].payload.active,true);
    assert.deepEqual(service.handle(cmd,f.ctx).events,[]);
    assert.deepEqual(f.send(service).events,[]);
  }
  assert.deepEqual(checks,['open','activate','open','activate','activate']);
  assert.equal(door.send(service,'activate').ok,false);
  clear = false;
  assert.equal(door.send(service,'close').reason,'transition_blocked');
  assert.equal(service.serialize().enabled.length,3);
  clear = true;
  assert.equal(door.send(service,'close').value.active,false);
  assert.equal(control.send(service,'reset').value.active,false);
  assert.deepEqual(control.send(service,'reset').events,[]);
  assert.deepEqual(other.send(service).events,[]);
  assert.deepEqual(service.serialize().enabled,[['hall/2','control','control']]);
});

test('a lamp only consumes after clearance, never on failure, duplicate input, reload or extinguish',() => {
  const f = fixture('light');
  const {inventory} = f.ctx;
  let clear = false, attempts = 0;
  const deps = {
    transition:() => clear,
    // Stand-in for D. The host picks the fuel account, item and amount.
    consume:(cmd,ctx) => {
      attempts++;
      return ctx.inventory.removeItems('fuel_account',[{id:'oil',quantity:1}],
        {commandId:'fuel/'+cmd.commandId,expectedRevision:cmd.expectedRevision});
    },
  };
  const service = new FacilityActions(deps);
  assert.equal(f.send(service).reason,'transition_blocked');
  assert.equal(attempts,0);
  clear = true;
  assert.equal(f.send(service).reason,'no_fuel');
  assert.equal(inventory.getRevision(),0);
  assert.deepEqual(service.serialize().enabled,[]);
  inventory.ensureActor('fuel_account',[{id:'oil',quantity:2}]);
  const cmd = f.command();
  const lit = service.handle(cmd,f.ctx);
  assert.equal(lit.value.actionId,'warm_hands_by_fire');
  assert.deepEqual(lit.events[0].payload,{hostId:'hall/1',portId:'light',kind:'light',verb:'light',active:true});
  assert.equal(service.handle(cmd,f.ctx).reason,'stale');
  assert.deepEqual(f.send(service).events,[]);
  const restored = new FacilityActions(deps);
  restored.restore(service.serialize());
  assert.deepEqual(f.send(restored).events,[]);
  assert.equal(inventory.getItemCount('fuel_account','oil'),1);
  assert.equal(f.send(restored,'extinguish').value.active,false);
  assert.equal(attempts,2);
  assert.equal(f.send(restored).value.active,true);
  assert.equal(inventory.getItemCount('fuel_account','oil'),0);
  assert.equal(inventory.getRevision(),2);
});

test('host can require fuel for an actuator and a denied payment leaves its target unchanged',() => {
  const f = fixture('control');
  let fuel = 0;
  const service = new FacilityActions({
    transition:cmd => ({ok:true,requiresFuel:cmd.verb === 'activate'}),
    consume:() => {
      if (!fuel) return {ok:false};
      fuel--;
      return {ok:true};
    },
  });
  assert.equal(f.send(service).reason,'no_fuel');
  assert.deepEqual(service.serialize().enabled,[]);
  fuel = 1;
  assert.ok(f.send(service).ok);
  assert.equal(fuel,0);
  assert.deepEqual(f.send(service).events,[]);
  assert.equal(f.send(service,'reset').value.active,false);
});

test('restore validates all rows before swapping state and does not retain mutable save references',() => {
  const service = new FacilityActions({transition:allow,read:() => ({ok:true,value:{text:'A',factId:'a'}}),
    discover:allow});
  assert.ok(fixture('door').send(service).ok);
  assert.ok(fixture('clue').send(service).ok);
  const save = service.serialize();
  for (const invalid of [null,{...save,version:2},{...save,enabled:[['a','b','helm']]},
    {...save,enabled:[...save.enabled,...save.enabled]}, {...save,enabled:[],discovered:[['hero','']]},
    {...save,discovered:[['port/private','id']]}, {...save,discovered:[['a','b'],['a','b']]}]) {
    assert.throws(() => service.restore(invalid));
    assert.deepEqual(service.serialize(),save);
  }
  service.restore(save);
  save.enabled[0][0] = 'other';
  save.discovered.length = 0;
  assert.deepEqual(service.serialize(),{version:1,enabled:[['hall/1','door','door']],discovered:[['hero','a']]});
  service.dispose();
  assert.equal(fixture('door').send(service).ok,false);
});

test('client cannot inject authority, rest duration, trade terms, fuel, events or quest completion',() => {
  let calls = 0;
  const hook = () => { calls++; return true; };
  const facilities = new FacilityActions({trade:hook,read:hook,discover:hook,transition:hook,consume:hook});
  const occupants = seats({align:hook,clock:new WorldClock()});
  for (const kind of ['seat','rest','passenger','helm','counter','text','clue','door','control','light']) {
    const f = fixture(kind);
    const service = ['seat','rest','passenger','helm'].includes(kind) ? occupants : facilities;
    const cmd = f.command();
    for (const fields of [{actorId:'other'},{hostId:'other'},{portId:'other'},{sequence:0},{commandId:''},
      {expectedRevision:99},{owner:'other'},{cost:0},{output:'prize'},{distanceM:0},{authorized:true},
      {events:[{type:'quest.completed'}]}, {verb:'complete'},{args:null},{args:[]},
      {args:{durationSec:1}},{args:{canPilot:true}},{args:{totalCostCp:1}},{args:{fuel:0}},
      {args:{eventId:'old'}},{args:{factId:'spoof'}},{args:{questId:'target',complete:true}}]) {
      assert.equal(service.handle({...cmd,...fields},f.ctx).ok,false,kind+' '+JSON.stringify(fields));
    }
    assert.equal(f.ctx.inventory.getRevision(),0);
  }
  assert.equal(calls,0);
});

test('nested, throwing, missing and asynchronous callbacks fail closed without wedging the service',() => {
  const lamp = fixture('light');
  const nested = [];
  let mode = 'throw';
  const service = new FacilityActions({
    transition:() => {
      nested.push(lamp.send(service),service.release('hero','COMBAT_INTERRUPTED'));
      if (mode === 'throw') throw Error('private diagnostic');
      return mode === 'async' ? Promise.reject(Error('late refusal')) : true;
    },
    consume:() => mode === 'pending' ? Promise.resolve({ok:true}) : true,
  });
  assert.equal(lamp.send(service).reason,'facility_failed');
  mode = 'async';
  assert.equal(lamp.send(service).reason,'transition_blocked');
  mode = 'pending';
  assert.equal(lamp.send(service).reason,'no_fuel');
  assert.deepEqual(service.serialize().enabled,[]);
  mode = 'ready';
  assert.ok(lamp.send(service).ok);
  assert.equal(nested.length,8);
  assert.ok(nested.every(r => !r.ok));
  assert.equal(lamp.send(new FacilityActions({transition:allow})).reason,'no_fuel');
  assert.equal(lamp.send(new FacilityActions({})).reason,'transition_blocked');
  assert.equal(fixture('seat').send(seats({align:async () => true})).ok,false);
  assert.equal(fixture('rest').send(seats({})).reason,'no_clock');
});

test('interrupted rest commits only elapsed time, without recovery or private interrupt data',() => {
  const clock = new WorldClock(), resolver = new RestAndTravelResolver(clock);
  resolver.scheduleInterrupt({offsetSec:125,kind:'ambush',payload:{secret:'private'}});
  const f = fixture('rest');
  const service = seats({clock:resolver});
  const result = f.send(service);
  assert.equal(result.value.completed,false);
  assert.equal(result.events[0].type,'rest.interrupted');
  assert.deepEqual(result.events[0].payload,{hostId:'hall/1',portId:'rest',elapsedSec:125});
  assert.equal(clock.getTotalGameSeconds(),125);
  assert.ok(service.release('hero','COMBAT_INTERRUPTED').ok);
  f.ctx.actor.inCombat = true;
  assert.equal(f.send(service).reason,'in_combat');
  assert.equal(clock.getTotalGameSeconds(),125);
});

test('failed alignment, reentry and subscriber exceptions cannot commit a partial rest',() => {
  const clock = new WorldClock(), f = fixture('rest');
  let accepted = false, nested, released, unwound = 0;
  const service = seats({clock,align:() => accepted && {ok:true,release() { unwound++; }}});
  assert.equal(f.send(service).reason,'align_blocked');
  assert.equal(clock.getTotalGameSeconds(),0);
  accepted = true;
  const off = clock.subscribe({onTimeAdvanced() {
    nested = f.send(service);
    released = service.release('hero','COMBAT_INTERRUPTED');
    throw Error('cancel advance');
  }});
  assert.equal(f.send(service).ok,false);
  assert.equal(nested.ok,false);
  assert.equal(released.ok,false);
  assert.equal(unwound,1);
  assert.equal(clock.getTotalGameSeconds(),0);
  off();
  assert.ok(f.send(service).ok);
  assert.equal(clock.getState().lastEventSequence,1);
});

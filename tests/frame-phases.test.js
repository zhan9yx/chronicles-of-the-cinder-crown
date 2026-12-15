import test from 'node:test';
import { createSessionFrame } from '../src/app/frame/SessionFrame.js';
import assert from 'node:assert/strict';
import { FramePhases } from '../src/app/frame/FramePhases.js';
import { worldFrameInputs } from '../src/app/frame/WorldFrameInputs.js';
import { CinderCrownSteamApp } from '../src/main.js';
import { tickSeedQuests } from '../src/app/SeedQuestRuntimeAdapter.js';
import { UnifiedWorldRuntime, tickUnifiedWorld } from '../src/app/UnifiedWorldRuntime.js';
import { bindFeaturePorts } from '../src/features/FeaturePorts.js';
import { WorldTickScheduler } from '../src/simulation/WorldTickScheduler.js';
import { WorldClock } from '../src/time/WorldClock.js';
import {
  AuthoritativeRoomSession, InMemoryLoopbackTransportAdapter, InMemoryRoomHub,
} from '../src/platform/MultiplayerNetcodeAndSync.js';

const order = ['clock', 'simulation', 'quests', 'world', 'presentation'];
const frame = overrides => ({
  sessionId:'valley', frameId:1, dtSec:0.05, simMs:750, authority:'solo',
  paused:false, underground:false, inTitle:false, ...overrides,
});
const receipt = ran => ({ran, skipped:order.filter(name => !ran.includes(name))});

function recording(trace, overrides = {}) {
  const steps = Object.fromEntries([...order].reverse().map(name => [name, () => trace.push(name)]));
  return {...steps, ...overrides};
}

test('snapshot is an immutable eight-field copy with independent caller-supplied times', () => {
  const snapshot = frame({frameId:0, dtSec:1.75, simMs:0, actor:{id:'private'}, owner:{clock:'network'}});
  const before = structuredClone(snapshot);
  const clean = worldFrameInputs(snapshot);
  assert.deepEqual(clean, frame({frameId:0, dtSec:1.75, simMs:0}));
  assert.deepEqual(snapshot, before);
  snapshot.authority = 'guest';
  assert.equal(clean.authority, 'solo');
  assert.ok(Object.isFrozen(clean));
  assert.deepEqual(worldFrameInputs(clean), clean);
});

test('invalid frame data fails before any step or frame reservation', () => {
  const trace = [], runner = new FramePhases({steps:recording(trace)});
  for (const input of [null, [], ...[
    {sessionId:''}, {sessionId:' '}, {sessionId:1}, {sessionId:undefined},
    {frameId:-1}, {frameId:1.5}, {frameId:'1'}, {frameId:2 ** 53},
    {dtSec:-0.1}, {dtSec:Infinity}, {dtSec:NaN}, {dtSec:'0.05'},
    {simMs:-1}, {simMs:NaN}, {simMs:Infinity}, {simMs:null},
    {authority:'client'}, {authority:undefined}, {inTitle:0}, {paused:'false'}, {underground:null},
  ].map(frame)]) {
    const error = worldFrameInputs(input);
    assert.equal(error.ok, false);
    assert.ok(error.reason);
    assert.deepEqual(runner.run(input), error);
  }
  for (const owner of [null, [], 'network', new Map(), {clock:true}, {quest:'local'}, {presentation:'network'}])
    assert.deepEqual(runner.run(frame({owner})), {ok:false, reason:'invalid_owner'});
  assert.deepEqual(trace, []);
  assert.deepEqual(runner.run(frame()), receipt(order));
});

test('validate the whole synchronous definition at startup and keep the original callbacks', () => {
  const trace = [], steps = recording(trace);
  const {world, ...partial} = steps;
  for (const invalid of [partial, {...steps, extra:world}, {...steps, clock:0},
    {...steps, simulation:async () => {}}, {...steps, quests:function* () {}}])
    assert.throws(() => new FramePhases({steps:invalid}), TypeError);
  assert.deepEqual(trace, []);
  const runner = new FramePhases({steps});
  steps.clock = () => assert.fail('callback changed after validation');
  runner.run(frame());
  assert.deepEqual(trace, order);
});

const project = ['presentation'];
for (const [label, input, expected] of [
  ['solo', {}, order],
  ['between sessions', {sessionId:null}, project],
  ['title', {inTitle:true}, project],
  ['pause', {paused:true}, project],
  ['zero duration', {dtSec:0, simMs:0}, project],
  ['underground', {underground:true}, ['clock', 'quests', 'presentation']],
  ['underground pause', {underground:true, paused:true}, project],
  ['guest', {authority:'guest', owner:{clock:'local', world:'local'}}, project],
  ['host with local clock', {authority:'host'}, ['clock', 'presentation']],
  ['host with network clock', {authority:'host', owner:{clock:'network'}}, project],
  ['split host', {authority:'host', owner:{clock:'network', simulation:'local', quests:'network', world:'local'}},
    ['simulation', 'world', 'presentation']],
  ['delegated steps', {owner:{simulation:'network', world:'network'}}, ['clock', 'quests', 'presentation']],
]) test('phase order and exclusions for ' + label, () => {
  const trace = [], runner = new FramePhases({steps:recording(trace)});
  const snapshot = Object.freeze(frame(input));
  assert.deepEqual(runner.run(snapshot), receipt(expected));
  assert.deepEqual(runner.run({...snapshot, paused:false, authority:'solo'}), receipt([]));
  assert.deepEqual(trace, expected);
});

test('snapshot and owner decisions stay fixed throughout the frame', () => {
  const input = frame({owner:{simulation:'network'}});
  const trace = [], expected = worldFrameInputs(input);
  const runner = new FramePhases({steps:recording(trace, {
    clock(value) {
      assert.deepEqual(value, expected);
      assert.throws(() => { value.dtSec = 9; }, TypeError);
      input.owner.simulation = 'local';
      input.owner.world = 'network';
      input.paused = true;
    },
    quests(value) { assert.deepEqual(value, expected); },
  })});
  assert.deepEqual(runner.run(input), receipt(['clock', 'quests', 'world', 'presentation']));
  assert.deepEqual(trace, ['world', 'presentation']);
});

test('frame numbers restart per session and a late duplicate cannot reopen a prior frame', () => {
  const trace = [], runner = new FramePhases({steps:recording(trace)});
  for (const [sessionId, frameId, run] of [
    ['east', 12, true], ['east', 11, false], ['west', 0, true], ['west', 0, false],
    ['east', 12, false], ['west', 1, true], ['east', 13, true],
  ]) assert.deepEqual(runner.run(frame({sessionId, frameId})), receipt(run ? order : []));
  assert.deepEqual(trace, [...order, ...order, ...order, ...order]);
});

test('nested calls cannot interleave or reserve the next frame or session', () => {
  const trace = [], steps = recording(trace, {clock(input) {
    trace.push('clock');
    assert.deepEqual(runner.run(input), receipt([]));
    assert.deepEqual(runner.run(frame({frameId:2})), receipt([]));
    assert.deepEqual(runner.run(frame({sessionId:'west'})), receipt([]));
  }});
  const runner = new FramePhases({steps});
  for (const input of [frame(), frame({frameId:2}), frame({sessionId:'west'})])
    assert.deepEqual(runner.run(input), receipt(order));
  assert.deepEqual(trace, [...order, ...order, ...order]);
});

test('a partial failure closes the frame, preserves the error and unlocks the next frame', () => {
  const trace = [], failure = new Error('after quest write');
  const runner = new FramePhases({steps:recording(trace, {quests({frameId}) {
    trace.push('quests');
    if (frameId === 1) throw failure;
  }})});
  assert.throws(() => runner.run(frame()), error => error === failure);
  assert.deepEqual(runner.run(frame()), receipt([]));
  assert.deepEqual(trace, ['clock', 'simulation', 'quests']);
  assert.deepEqual(runner.run(frame({frameId:2})), receipt(order));
  assert.deepEqual(trace, ['clock', 'simulation', 'quests', ...order]);
});

test('a thenable returned by an ordinary function cannot let dependent steps run', () => {
  const trace = [];
  const runner = new FramePhases({steps:recording(trace, {simulation:() => Promise.resolve()})});
  assert.throws(() => runner.run(frame()), /simulation/);
  assert.deepEqual(runner.run(frame()), receipt([]));
  assert.deepEqual(trace, ['clock']);
});

test('exit inside a callback stops later work and disposal is final and idempotent', () => {
  const trace = [], runner = new FramePhases({steps:recording(trace, {simulation() {
    trace.push('simulation');
    runner.dispose();
  }})});
  assert.deepEqual(runner.run(frame()), receipt(['clock', 'simulation']));
  runner.dispose();
  assert.deepEqual(runner.run(frame({sessionId:'west'})), receipt([]));
  assert.deepEqual(trace, ['clock', 'simulation']);
});

test('title projection matches the early return in the headless main loop', () => {
  const baseline = [], trace = [];
  const app = {
    _headlessPolicy:{isHeadless:true, maxFrames:1}, elapsed:0, _lastTime:0, inTitleFlythrough:true,
    bootCoordinator:{stepFrame:() => baseline.push('presentation')},
    worldClock:{tick:() => baseline.push('clock')},
  };
  CinderCrownSteamApp.prototype._tick.call(app, 50);
  const runner = new FramePhases({steps:recording(trace)});
  runner.run(frame({sessionId:null, frameId:app._currentSimFrameId, dtSec:app.elapsed, inTitle:true}));
  assert.deepEqual(baseline, project);
  assert.deepEqual(trace, baseline);
});

// Separate sessions let us compare the baseline and replacement without
// advancing a shared clock, feature, quest scene or world twice.
function runtime(t) {
  const trace = [], updates = [];
  const hero = {id:'hero', position:{x:0, y:0, z:0}, hp:10};
  const worldClock = new WorldClock({baseRate:60});
  const scheduler = new WorldTickScheduler({strictMode:true, now:() => 0});
  const combat = {inCombat:false};
  const app = {
    _activeSessionId:'valley', worldClock, worldTickScheduler:scheduler,
    seed:'fixture', party:[hero], worldEntities:[], combat, combatService:{engine:combat},
    worldDirector:{packWorldHydrator:{}}, questService:{}, npcDialogueDirector:{},
    worldRarityBudgetManager:{}, rareEncounterEngine:{}, rewardGrantService:{},
    _resolveActiveOwnerPassportId:() => hero.id,
    seedQuestRuntime:{matches:id => id === hero.id, update:() => trace.push('quests'),
      advanceClock:() => trace.push('deadline')},
    _updateV19ContextualPromptAndAcoustics:() => trace.push('presentation'),
  };
  worldClock.subscribe({onTimeAdvanced:() => trace.push('clock')});
  const release = bindFeaturePorts({sessionId:app._activeSessionId, featureId:'watch', worldTickScheduler:scheduler},
    {version:1, ticks:[{id:'observe', interval:0, critical:true, update(dt, ctx, meta) {
      updates.push([dt, ctx.sessionId, meta.frameId]);
      trace.push('simulation');
    }}]});
  const world = app.unifiedWorld = new UnifiedWorldRuntime(app);
  const advance = world.step.bind(world);
  world.step = (dt, underground) => {
    trace.push('world');
    advance(dt, underground);
  };
  const main = CinderCrownSteamApp.prototype;
  const runner = new FramePhases({steps:{
    clock:({dtSec}) => worldClock.tick(dtSec),
    simulation:({frameId, dtSec}) => main._beginSessionFrame.call(app, frameId, dtSec),
    quests:({dtSec, underground}) => tickSeedQuests(app, dtSec, hero, underground),
    world:({dtSec, underground}) => tickUnifiedWorld(app, dtSec, underground),
    presentation:app._updateV19ContextualPromptAndAcoustics,
  }});
  t.after(() => {
    runner.dispose();
    release();
    world.dispose();
    scheduler.dispose();
    worldClock.dispose();
  });
  function baseline({frameId, dtSec, underground}) {
    app._beginSessionFrame=main._beginSessionFrame.bind(app);
    app.sessionFrame??=createSessionFrame(app);
    app.sessionFrame.begin(frameId, dtSec);
    main._tickV19MasterSystems.call(app, dtSec, 0, hero, hero.position, underground, frameId);
  }
  return {runner, baseline, trace, updates, scheduler, worldClock, world};
}

test('solo trace matches main with a single registered feature tick and a single world step', t => {
  const old = runtime(t), next = runtime(t);
  const input = frame();
  old.baseline(input);
  assert.deepEqual(old.trace, order);
  assert.deepEqual(next.runner.run(input), receipt(order));
  next.runner.run(input);
  assert.deepEqual(next.trace, old.trace);
  assert.deepEqual(next.updates, [[0.05, 'valley', 1]]);
  assert.equal(next.scheduler.getMetrics().duplicateDetectedCount, 0);
  assert.deepEqual(next.worldClock.getState(), old.worldClock.getState());
  assert.equal(next.world.simMs, old.world.simMs);
  next.runner.dispose();
  assert.equal(next.scheduler.systemCount, 1);
  assert.equal(next.worldClock.tick(input.dtSec).elapsedSec, 3);
});

test('a failing registered system is never replayed and the next frame still uses the scheduler', t => {
  const {runner, scheduler, updates, trace, worldClock} = runtime(t);
  scheduler.register({id:'late', critical:true, priority:-1, update() { throw new Error('late failure'); }});
  assert.throws(() => runner.run(frame()), /late failure/);
  assert.deepEqual(runner.run(frame()), receipt([]));
  assert.deepEqual(trace, ['clock', 'simulation']);
  scheduler.unregister('late');
  assert.deepEqual(runner.run(frame({frameId:2})), receipt(order));
  assert.deepEqual(updates, [[0.05, 'valley', 1], [0.05, 'valley', 2]]);
  assert.equal(worldClock.getTotalGameSeconds(), 6);
  assert.equal(scheduler.getMetrics().duplicateDetectedCount, 0);
});

test('variable dt reaches the existing world threshold once and only the scheduler caps its own step', t => {
  const {runner, updates, world, worldClock} = runtime(t);
  runner.run(frame({dtSec:0.02}));
  assert.equal(world.tickId, 0);
  runner.run(frame({frameId:2, dtSec:0}));
  assert.equal(world.elapsed, 20);
  runner.run(frame({frameId:3, dtSec:0.48}));
  assert.deepEqual(updates, [[0.02, 'valley', 1], [0.25, 'valley', 3]]);
  assert.equal(world.tickId, 1);
  assert.equal(world.simMs, 500);
  assert.equal(worldClock.getTotalGameSeconds(), 30);
});

test('underground uses the quest adapter deadline cadence without discovery or surface simulation', t => {
  const {runner, trace, updates, world} = runtime(t);
  for (const frameId of [1, 2, 3]) runner.run(frame({frameId, underground:true, dtSec:0.4}));
  assert.deepEqual(trace, ['clock', 'deadline', 'presentation', 'clock', 'presentation',
    'clock', 'deadline', 'presentation']);
  assert.deepEqual(updates, []);
  assert.equal(world.tickId, 0);
});

test('a guest cannot write even through locally assigned steps', t => {
  const {runner, worldClock, world, scheduler, trace} = runtime(t);
  const before = worldClock.getState();
  runner.run(frame({authority:'guest', owner:{clock:'local', simulation:'local', quests:'local', world:'local'}}));
  assert.deepEqual(trace, project);
  assert.deepEqual(worldClock.getState(), before);
  assert.equal(scheduler.getMetrics().totalFramesRun, 0);
  assert.equal(world.tickId, 0);
});

test('a room that already stepped its shared clock advances it exactly once', async t => {
  const transport = new InMemoryLoopbackTransportAdapter({hub:new InMemoryRoomHub('fixture'), localPeerId:'host'});
  const room = new AuthoritativeRoomSession({transport, localPeerId:'host', isHost:true, worldClock:new WorldClock()});
  t.after(() => room.dispose());
  assert.ok((await room.startSession()).joinedRoom);
  const trace = [], runner = new FramePhases({steps:recording(trace, {clock:({dtSec}) => room.worldClock.tick(dtSec)})});
  const input = worldFrameInputs(frame({authority:'host'}));
  room.stepAuthoritativeSimulation(input.dtSec);
  assert.deepEqual(runner.run({...input, owner:{clock:'network', simulation:'network'}}), receipt(project));
  assert.deepEqual(trace, project);
  assert.equal(room.worldClock.getTotalGameSeconds(), 3);
  runner.dispose();
});

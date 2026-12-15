import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, PerspectiveCamera, Vector3, Vector4, WebGLRenderer } from 'three';
import { getAction } from '../src/combat/CombatActionRegistry.js';
import { LocalHitstopTimeline } from '../src/combat/CombatPresentationDirector.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import { CameraOrbitController } from '../src/controllers/CameraOrbitController.js';
import { sweepSphereAgainstColliders } from '../src/physics/CameraCollision.js';
import { PerspectiveRigController } from '../src/controllers/PerspectiveRigController.js';
import { compileSkills, availableSkills } from '../src/combat/hybrid/HybridSkillCatalog.js';
import { CombatClockController } from '../src/combat/hybrid/CombatClockController.js';
import { startTimeline, sampleTimeline, crossedPhases } from '../src/combat/hybrid/ActionTimeline.js';
import { defenseAt, projectImpact, resolveSurfaceChain } from '../src/combat/hybrid/CombatImpact.js';
import { CombatActionPipeline } from '../src/combat/hybrid/CombatActionPipeline.js';

const p = (x = 0, y = 0, z = 0) => ({ x, y, z });
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, String(a) + ' != ' + b);
const json = data => JSON.parse(JSON.stringify(data));
const actor = (actorId, x = 0) => ({
  actorId, pos: p(x), alive: true, hpRatio: 1, role: 'DPS', parts: ['wing', 'tail'],
  brokenParts: [], equippedIds: [], availableActions: ['basic_melee', 'act_shove', 'shield_reaction']
});
const intent = (commandId, overrides = {}) => ({
  commandId, actorId: 'a', skillId: 'strike', targetIds: ['b'], targetPoint: null,
  simMs: 0, priority: 1, expectedRevision: 0, ...overrides
});
const frame = (simMs, dtMs = simMs, revision = 0) => ({
  tick: simMs, simMs, dtMs, gameSeconds: 0, interval: null, weather: 'clear', revision,
  date: { year: 1, day: 1, dayOfSeason: 1, season: 'spring', hour: 0, minute: 0,
    second: 0, secondOfDay: 0, phase: 'midnight' }
});
const strike = {
  skillId: 'strike', actionId: 'basic_melee', domain: 'martial', clip: 'attack',
  windupMs: 100, activeMs: 40, recoveryMs: 160, cancelAfterMs: 60, cooldownMs: 6101,
  cost: 'action', telegraph: { shape: 'cone', radiusM: 4, angleRad: 1 },
  impact: { poise: 100, part: 100, link: 50, element: null }, requires: {}
};
const instant = { ...strike, skillId: 'instant', windupMs: 0, cooldownMs: 0 };
const team = { ...strike, skillId: 'team', requires: { minActors: 2, maxActors: 4, rangeM: 4, link: 100 } };
const wing = { ...strike, skillId: 'wing', requiredPart: 'wing', windupMs: 200 };
const catalog = compileSkills([strike, instant, team, wing], getAction);

function fixture(options = {}) {
  const actors = new Map(['a', 'b', 'c', 'd', 'e'].map((id, i) => [id, actor(id, i)]));
  const calls = { reservations: [], released: [], settled: [], actions: [], contacts: [], rounds: [], moves: [] };
  const budget = { hp: 30, actionsRemaining: 1, reactionsRemaining: 1, bonusActionsRemaining: 1 };
  const combat = {
    getBudgetSnapshot: () => budget,
    resolveAction(command) {
      calls.actions.push(command);
      return {
        ok: true, actorId: command.actorId, actionId: command.actionId, targetIds: command.targetIds,
        hit: true, totalDamage: 7, events: [{ eventId: 'hit-' + command.commandId, type: 'combat/action_resolved' }]
      };
    },
    move(command) {
      calls.moves.push(command);
      return { ok: true, actorId: command.actorId, position: command.targetPos };
    }
  };
  const ports = {
    catalog, combat, readActor: id => actors.get(id) ?? null,
    reserve(input) {
      calls.reservations.push(input);
      return { ok: true, value: 'token-' + input.commandId };
    },
    release: token => calls.released.push(token),
    settle: (token, receipt) => calls.settled.push([token, receipt]),
    advanceRound: round => calls.rounds.push(round),
    contact(input, at) {
      calls.contacts.push([input.commandId, at.simMs]);
      return { touching: true, defense: null };
    },
    ...options
  };
  return { actors, calls, budget, ports, pipeline: new CombatActionPipeline(ports) };
}

test('built-ins compile against registered actions and filter job, stance, seed, equipment, parts and team', () => {
  const all = compileSkills(undefined, getAction);
  assert.deepEqual([...all.keys()], [...all.keys()].sort());
  const user = actor('a');
  user.availableActions = [...all.values()].map(s => s.actionId);
  const names = context => availableSkills(all, user, context).map(s => s.skillId);
  for (const id of ['confluence', 'well_stride', 'rime', 'press', 'chorus']) assert.ok(!names({}).includes(id));
  user.equippedIds.push('rime_rune');
  const context = { primaryJob: 'wizard', subJob: 'bard', seedUnlocks: ['deep_well'], stance: 'braced' };
  const skills = [...names(context), ...names({ ...context, actorCount: 2, link: 100 })];
  assert.deepEqual(skills.sort(), [...all.keys()]);
  assert.ok(!names({ ...context, subJob: 'fighter' }).includes('confluence'));
  user.brokenParts.push('wing');
  assert.ok(!names({}).includes('wing_gust'));
  user.availableActions.length = 0;
  assert.deepEqual(names(context), []);
});

test('invalid catalog records, duplicate IDs and cyclic or dangling combo edges fail closed', () => {
  for (const patch of [{ actionId: 'missing' }, { windupMs: -1 }, { cooldownMs: NaN },
    { cost: 'invalid' }, { cost: 'free' }, { impact: { part: -1 } }, { requires: { minActors: 5 } },
    { nextSkillIds: ['missing'] }, { nextSkillIds: ['strike'] }]) {
    assert.throws(() => compileSkills([{ ...strike, ...patch }], getAction));
  }
  assert.throws(() => compileSkills([strike, strike], getAction));
  assert.throws(() => compileSkills([{ ...strike, comboNext: 'instant' }, { ...instant, comboNext: 'strike' }]));
});

test('clock applies exactly one rate, preserves fractions, and ignores local hitstop', () => {
  const clock = new CombatClockController({ mode: 'REALTIME' });
  const stop = new LocalHitstopTimeline();
  stop.triggerLocalHitstop(['a'], 80);
  assert.equal(stop.stepEntity('a', 0.02), 0);
  assert.equal(clock.advance(20, { planning: true, speed: 2 }).dtMs, 20);
  assert.equal(clock.setMode('ACTIVE_PAUSE', false).ok, false);
  assert.equal(clock.mode, 'REALTIME');
  assert.equal(clock.setMode('ACTIVE_PAUSE', true).value, 'ACTIVE_PAUSE');
  assert.equal(clock.advance(19, { speed: 2 }).dtMs, 0);
  const save = json(clock.serialize());
  clock.advance(20);
  clock.restore(save);
  save.data.mode = 'REALTIME';
  assert.equal(clock.advance(1).simMs, 21);
  clock.setMode('TURN_BASED', true);
  assert.equal(clock.advance(20000, { planning: true }).simMs, 21);
  assert.equal(clock.advance(100, { speed: 0.2 }).dtMs, 100);
  assert.equal(clock.advance(100, { speed: 2 }).dtMs, 200);
  assert.equal(clock.advance(100, { speed: 8 }).dtMs, 250);
  clock.setMode('REALTIME', true);
  assert.deepEqual(clock.advance(11429), { simMs: 12000, dtMs: 11429, roundsCrossed: 2 });
  assert.equal(clock.advance(1).roundsCrossed, 0);
  const before = clock.serialize();
  assert.throws(() => clock.restore({ ...before, schemaVersion: 2 }));
  assert.throws(() => clock.restore({ schemaVersion: 1, data: { ...before.data, remainder: -1 } }));
  assert.deepEqual(clock.serialize(), before);
});

test('half-open timelines handle exact boundaries, skipped phases and zero windup', () => {
  const t = startTimeline(intent('t'), strike, 50);
  assert.deepEqual([50, 149, 150, 189, 190, 349, 350].map(ms => sampleTimeline(t, ms).phase),
    ['WINDUP', 'WINDUP', 'ACTIVE', 'ACTIVE', 'RECOVERY', 'RECOVERY', 'DONE']);
  assert.deepEqual(crossedPhases(t, 50, 999), ['ACTIVE', 'RECOVERY', 'DONE']);
  assert.deepEqual(crossedPhases(t, 150, 190), ['RECOVERY']);
  assert.equal(sampleTimeline(t, 999).elapsedMs, 300);
  assert.equal(startTimeline(intent('i'), instant, 0).phase, 'ACTIVE');
  assert.equal(t.phase, 'WINDUP');
  const zero = startTimeline(intent('z'), { ...instant, activeMs: 0, recoveryMs: 0 }, 50);
  assert.deepEqual(crossedPhases(zero, 49, 50), ['ACTIVE', 'RECOVERY', 'DONE']);
  assert.equal(zero.phase, 'DONE');
});

test('parry, held guard and dodge windows include start and exclude end', () => {
  for (const [kind, duration] of [['parry', 180], ['dodge', 280]]) {
    const at = time => defenseAt({ kind, startMs: 80 }, time);
    assert.deepEqual([79, 80, 79 + duration, 80 + duration].map(at), ['none', kind, kind, 'none']);
  }
  const guard = { kind: 'guard', startMs: 0, endMs: 200 };
  assert.deepEqual([179, 180, 199, 200].map(ms => defenseAt(guard, ms)), ['parry', 'guard', 'guard', 'none']);
});

test('impact is pure, clamps link and reports only new breaks and stagger, surfaces stop at three hops', () => {
  const state = { poise: 30, parts: { wing: 80 }, brokenParts: [], link: 90 };
  const hit = { ok: true, hit: true, totalDamage: 8, partId: 'wing' };
  for (const patch of [{ ok: false }, { hit: false }, { totalDamage: 0 }]) {
    assert.deepEqual(projectImpact(state, { ...hit, ...patch }, strike).state, state);
  }
  const result = projectImpact(state, hit, strike);
  assert.deepEqual(result.brokenParts, ['wing']);
  assert.equal(result.staggered, true);
  assert.equal(result.linkDelta, 10);
  assert.equal(state.parts.wing, 80);
  const again = projectImpact(result.state, hit, strike);
  assert.deepEqual(again.brokenParts, []);
  assert.equal(again.staggered, false);
  const graph = { start: ['c', 'b'], b: ['a', 'start'], c: ['a'], a: ['d'], d: ['e'] };
  assert.deepEqual(resolveSurfaceChain('start', id => graph[id]), ['a', 'b', 'c', 'd']);
});

test('step crosses all phases once, preserves the primary target, and interleaves round boundaries', () => {
  const { calls, pipeline, ports } = fixture();
  const order = [];
  const resolve = ports.combat.resolveAction;
  ports.combat.resolveAction = c => { order.push(c.commandId); return resolve(c); };
  pipeline.advanceRound = index => order.push(index);
  const cmd = intent('early', { targetIds: ['d', 'c', 'b'] });
  const submitted = pipeline.submit(cmd);
  assert.ok(submitted.ok);
  assert.deepEqual(pipeline.submit(cmd), submitted);
  assert.equal(pipeline.submit({ ...cmd, priority: 2 }).code, 'COMMAND_CONFLICT');
  cmd.targetIds.length = 0;
  assert.ok(pipeline.submit(intent('late', { actorId: 'c', simMs: 5900 })).ok);
  const warning = pipeline.step(frame(99), 'ACTIVE_PAUSE').telegraphs[0];
  assert.deepEqual(warning, { id: 'early', sourceId: 'a', commandId: 'early', shape: 'cone',
    origin: p(), dir: p(1), radiusM: 4, innerM: 0, angleRad: 1, resolvesAtMs: 100,
    targetActorIds: ['d', 'b', 'c'] });
  const out = pipeline.step(frame(12500, 12401), 'REALTIME');
  assert.deepEqual(order, ['early', 1, 'late', 2]);
  assert.deepEqual(calls.contacts, [['early', 100], ['late', 6000]]);
  assert.deepEqual(calls.actions[0].targetIds, ['d', 'b', 'c']);
  assert.deepEqual(out.timelines.map(t => [t.phase, t.settled]), [['DONE', true], ['DONE', true]]);
  assert.equal(out.receipts[0], calls.settled[0][1]);
  assert.equal(calls.reservations.length, 2);
  assert.equal(pipeline.step(frame(12500, 0), 'REALTIME').receipts.length, 0);
  assert.deepEqual(order, ['early', 1, 'late', 2]);
  assert.deepEqual(calls.released, []);
});

test('simultaneous intents resolve by priority then actor irrespective of submission order', () => {
  function run(ids) {
    const { pipeline, calls } = fixture();
    for (const actorId of ids) pipeline.submit(intent(actorId, { actorId, priority: actorId === 'e' ? 2 : 1 }));
    const before = pipeline.serialize();
    pipeline.step(frame(101), 'REALTIME');
    return [before, calls.actions.map(c => c.actorId), pipeline.serialize()];
  }
  const forward = run(['a', 'c', 'e']);
  assert.deepEqual(forward[1], ['e', 'a', 'c']);
  assert.equal(JSON.stringify(forward), JSON.stringify(run(['e', 'c', 'a'])));
});

test('windup and active reload, repeated mode changes and exact cooldown milliseconds', () => {
  const { pipeline, calls, ports } = fixture();
  const cmd = intent('s', { partId: 'wing' });
  const result = pipeline.submit(cmd);
  pipeline.step(frame(50), 'ACTIVE_PAUSE');
  const saved = json(pipeline.serialize());
  const restored = new CombatActionPipeline(ports);
  restored.restore(saved);
  saved.data.queue[0].intent.actorId = 'other';
  assert.deepEqual(restored.submit(cmd), result);
  assert.equal(restored.step(frame(50, 0), 'TURN_BASED').receipts.length, 0);
  assert.equal(restored.step(frame(100, 50), 'TURN_BASED').receipts.length, 1);
  assert.ok(calls.actions[0].enforceTurnOrder);
  assert.equal(restored.cooldownRounds('a', 'strike'), 2);
  const active = json(restored.serialize());
  assert.equal(active.data.cooldowns[0].remainingMs, 6101);
  assert.deepEqual(active.data.extensions[1].brokenParts, ['wing']);
  assert.equal(active.data.extensions[1].poise, 0);
  restored.restore(active);
  restored.step(frame(201, 101), 'REALTIME');
  assert.equal(restored.cooldownRounds('a', 'strike'), 1);
  restored.step(frame(6200, 5999), 'ACTIVE_PAUSE');
  assert.equal(restored.submit(intent('early', { simMs: 6200 })).code, 'COOLDOWN');
  restored.step(frame(6201, 1), 'REALTIME');
  assert.ok(restored.submit(intent('ready', { simMs: 6201 })).ok);
  assert.deepEqual(restored.submit(cmd), result);
  assert.equal(calls.actions.length, 1);
  assert.equal(calls.settled.length, 1);
  assert.deepEqual(calls.rounds, [1]);
  const state = restored.serialize();
  for (const mutate of [s => s.schemaVersion++, s => s.data.queue[0].remainingMs++,
    s => s.data.extensions[0].poise = -1, s => s.data.processed.push(...s.data.processed)]) {
    const bad = json(state);
    mutate(bad);
    assert.throws(() => restored.restore(bad));
    assert.deepEqual(restored.serialize(), state);
  }
  restored.dispose();
  restored.dispose();
  assert.deepEqual(calls.released, ['token-ready']);
});

test('cancel window, duplicate cancellation, failed reservation and recovery chain', () => {
  const { pipeline, calls } = fixture();
  pipeline.submit(intent('cancel'));
  pipeline.step(frame(59), 'REALTIME');
  assert.equal(pipeline.cancel('cancel', 'manual').code, 'CANCEL_LOCKED');
  pipeline.step(frame(60, 1), 'ACTIVE_PAUSE');
  const result = pipeline.cancel('cancel', 'manual');
  assert.equal(result.value.phase, 'CANCELLED');
  pipeline.restore(json(pipeline.serialize()));
  assert.deepEqual(pipeline.step(frame(300, 240), 'REALTIME').cancelledIds, ['cancel']);
  assert.deepEqual(pipeline.cancel('cancel', 'manual'), result);
  assert.deepEqual(calls.released, ['token-cancel']);
  assert.equal(calls.actions.length, 0);
  const denied = fixture({ reserve: () => ({ ok: false, code: 'DENIED', reasonZh: '预留失败。' }) });
  assert.equal(denied.pipeline.submit(intent('deny')).code, 'DENIED');
  assert.equal(denied.pipeline.serialize().data.queue.length, 0);
  const chain = fixture({ catalog: compileSkills([{ ...strike, nextSkillIds: ['instant'] }, instant]) });
  chain.pipeline.submit(intent('one'));
  chain.pipeline.step(frame(140), 'REALTIME');
  assert.ok(chain.pipeline.submit(intent('two', { skillId: 'instant', simMs: 140 })).ok);
  assert.deepEqual(chain.pipeline.step(frame(141, 1), 'REALTIME').cancelledIds, ['one']);
  assert.equal(chain.calls.settled.length, 2);
  assert.deepEqual(chain.calls.released, []);
});

test('no contact, evasion, changed authority, unavailable parts and stale revisions release without service calls', () => {
  for (const reason of ['miss', 'parry', 'dodge', 'control', 'wing', 'target', 'revision', 'budget']) {
    const { pipeline, actors, budget, calls } = fixture({
      contact: () => ({ touching: reason !== 'miss', defense: { kind: reason, startMs: 50 } })
    });
    assert.ok(pipeline.submit(intent(reason, { skillId: reason === 'wing' ? 'wing' : 'strike' })).ok);
    if (reason === 'control') actors.get('a').controller = 'npc_ai';
    if (reason === 'wing') actors.get('a').brokenParts.push('wing');
    if (reason === 'target') actors.delete('b');
    if (reason === 'budget') budget.actionsRemaining = 0;
    const out = pipeline.step(frame(300, 300, Number(reason === 'revision')), 'REALTIME');
    assert.deepEqual(out.cancelledIds, [reason]);
    assert.deepEqual(out.telegraphs, []);
    assert.deepEqual(calls.released, ['token-' + reason]);
    assert.deepEqual(calls.actions, []);
    assert.deepEqual(calls.settled, []);
  }
});

test('only committed effective hits project, repeated event IDs never break parts twice', () => {
  const { pipeline, calls, ports } = fixture();
  const receipt = { ok: false, code: 'NO_LINE_OF_SIGHT', events: [] };
  ports.combat.resolveAction = () => receipt;
  pipeline.submit(intent('fail'));
  assert.equal(pipeline.step(frame(100), 'REALTIME').receipts[0], receipt);
  assert.deepEqual(calls.released, ['token-fail']);
  assert.equal(pipeline.cooldownRounds('a', 'strike'), 0);
  const fixed = { ok: true, hit: true, targetIds: ['b'], totalDamage: 8, events: [{ eventId: 'one' }] };
  for (const [i, patch] of [{ hit: false, events: [{ eventId: 'miss' }] }, { events: [] }, {}, {}].entries()) {
    ports.combat.resolveAction = () => ({ ...fixed, ...patch });
    const simMs = 100 + i * 300;
    assert.ok(pipeline.submit(intent('hit' + i, { skillId: 'instant', simMs })).ok);
    pipeline.step(frame(simMs + 300, 300), 'REALTIME');
    if (i < 2) assert.deepEqual(pipeline.serialize().data.extensions, []);
    pipeline.restore(json(pipeline.serialize()));
  }
  assert.equal(pipeline.serialize().data.extensions[0].link, 50);
  assert.equal(calls.settled.length, 4);
});

test('an earlier committed wing break cancels the later attack even inside one frame', () => {
  const { pipeline, calls } = fixture();
  pipeline.submit(intent('flap', { actorId: 'b', targetIds: ['a'], skillId: 'wing' }));
  pipeline.submit(intent('break', { partId: 'wing' }));
  const out = pipeline.step(frame(500), 'REALTIME');
  assert.deepEqual(out.cancelledIds, ['flap']);
  assert.deepEqual(calls.contacts, [['break', 100]]);
  assert.deepEqual(calls.released, ['token-flap']);
  assert.equal(out.receipts.length, 1);
});

test('committed dodge survives save and mode changes, even when a single step retires both clips', () => {
  const evade = compileSkills().get('evade');
  for (const [delay, avoided] of [[279, true], [280, false]]) {
    const { pipeline, actors, calls } = fixture({
      catalog: compileSkills([evade, { ...strike, windupMs: delay }])
    });
    actors.get('b').availableActions.push('act_disengage');
    assert.ok(pipeline.submit(intent('evade', { actorId: 'b', skillId: 'evade', targetIds: [] })).ok);
    assert.ok(pipeline.submit(intent('aim')).ok);
    pipeline.step(frame(30), 'REALTIME');
    pipeline.restore(json(pipeline.serialize()));
    pipeline.step(frame(30, 0), 'TURN_BASED');
    const result = pipeline.step(frame(1000, 970), 'ACTIVE_PAUSE');
    assert.deepEqual(result.cancelledIds, avoided ? ['aim'] : []);
    assert.deepEqual(calls.released, avoided ? ['token-aim'] : []);
    assert.equal(calls.actions.length, avoided ? 1 : 2);
  }
});

test('2 to 4 actors share one reservation and one hit, rechecking range and exits', () => {
  for (const participants of [['c'], ['c', 'd'], ['a', 'c', 'd', 'e']]) {
    const { pipeline, actors, calls } = fixture();
    actors.get('a').link = 100;
    assert.ok(pipeline.submit(intent('team', { skillId: 'team', comboActorIds: participants })).ok);
    assert.equal(pipeline.submit(intent('other', { actorId: 'c' })).code, 'BUSY');
    pipeline.restore(json(pipeline.serialize()));
    pipeline.step(frame(101), 'REALTIME');
    assert.equal(calls.reservations.length, 1);
    assert.equal(calls.settled.length, 1);
    assert.equal(calls.actions.length, 1);
    assert.equal(pipeline.serialize().data.extensions[0].link, 50);
  }
  for (const reason of ['link', 'over', 'range', 'missing', 'exit']) {
    const { pipeline, actors, calls } = fixture();
    actors.get('a').link = reason === 'link' ? 99 : 100;
    if (reason === 'range') actors.get('c').pos.x = 4.01;
    if (reason === 'missing') actors.get('c').availableActions = [];
    const comboActorIds = reason === 'over' ? ['b', 'c', 'd', 'e'] : ['c'];
    const result = pipeline.submit(intent(reason, { skillId: 'team', comboActorIds }));
    if (reason === 'exit') {
      assert.ok(result.ok);
      actors.delete('c');
      pipeline.step(frame(101), 'ACTIVE_PAUSE');
      assert.deepEqual(calls.released, ['token-exit']);
    } else {
      assert.equal(result.ok, false);
      assert.equal(calls.reservations.length, 0);
    }
    assert.equal(calls.actions.length, 0);
  }
});

test('out-of-turn reaction and movement delegate once, including replay after reload', () => {
  const { pipeline, calls, budget } = fixture({
    catalog: compileSkills(), contact: () => ({ touching: true, defense: { kind: 'dodge', startMs: 0 } })
  });
  budget.actionsRemaining = 0;
  const fail = intent('no', { skillId: 'opening' });
  assert.equal(pipeline.submit(fail).code, 'BUDGET');
  budget.actionsRemaining = 1;
  assert.equal(pipeline.submit(fail).code, 'BUDGET');
  assert.ok(pipeline.submit(intent('shield', { skillId: 'ward', targetIds: [] })).ok);
  pipeline.step(frame(0), 'TURN_BASED');
  assert.equal(calls.actions.length, 0);
  pipeline.step(frame(6050), 'TURN_BASED');
  assert.deepEqual(calls.rounds, []);
  assert.equal(calls.actions[0].actionId, 'shield_reaction');
  assert.ok(calls.actions[0].enforceTurnOrder);
  budget.reactionsRemaining = 0;
  assert.equal(pipeline.submit(intent('again', { skillId: 'ward', simMs: 6050 })).code, 'BUDGET');
  const move = { actorId: 'a', commandId: 'walk', targetPos: p(1) };
  const result = pipeline.move(move);
  pipeline.restore(json(pipeline.serialize()));
  assert.deepEqual(pipeline.move(move), result);
  assert.equal(pipeline.move({ ...move, targetPos: p(2) }).ok, false);
  assert.equal(pipeline.submit(intent('walk')).code, 'COMMAND_CONFLICT');
  assert.equal(calls.moves.length, 1);
});

test('real CombatService alone spends slots, reaction and movement and commits damage once', () => {
  let visible = true;
  const combat = new CombatService({ seed: 'hybrid-service', hasLineOfSightFn: () => visible });
  const units = ['a', 'b'].map((id, i) => createCharacter({
    id, name: id, raceId: 'human', classId: 'wizard', level: 5,
    faction: i ? 'hostile' : 'party', position: p(i * 4)
  }));
  combat.startEncounter(units);
  const active = combat.engine.getActiveCombatant();
  const other = units.find(unit => unit.id !== active.id);
  // Keep the reaction for the explicit out-of-turn command below.
  const originalActions = other.knownActions;
  other.knownActions = originalActions.filter(id => id !== 'shield_reaction');
  const { pipeline, calls, actors } = fixture({ combat, catalog: compileSkills() });
  for (const user of actors.values()) {
    user.primaryJob = 'wizard';
    user.subJob = 'bard';
    user.availableActions.push('magic_missile');
  }
  const slots = active.spellSlots[1];
  const health = other.hp;
  const shoot = intent('cast', { actorId: active.id, skillId: 'confluence', targetIds: [other.id] });
  const blocked = { ...shoot, commandId: 'blocked' };
  assert.ok(pipeline.submit(blocked).ok);
  visible = false;
  const denied = pipeline.step(frame(135), 'REALTIME');
  assert.equal(denied.receipts[0].code, 'NO_LINE_OF_SIGHT');
  assert.deepEqual(denied.receipts[0].events, []);
  assert.equal(combat.getRevision(), 0);
  assert.equal(combat.getBudgetSnapshot(active.id).actionsRemaining, 1);
  assert.deepEqual(calls.released, ['token-blocked']);
  assert.deepEqual(calls.settled, []);
  visible = true;
  shoot.simMs = 135;
  assert.ok(pipeline.submit(shoot).ok);
  assert.equal(active.spellSlots[1], slots);
  assert.equal(other.hp, health);
  const [receipt] = pipeline.step(frame(270, 135), 'REALTIME').receipts;
  assert.equal(receipt.ok, true, receipt.reason);
  assert.equal(receipt.actionCost, 'action');
  assert.equal(receipt.budgetAfter.actionsRemaining, 0);
  assert.equal(active.spellSlots[1], slots - 1);
  assert.ok(receipt.totalDamage > 0);
  assert.equal(health - other.hp, receipt.totalDamage);
  assert.equal(receipt.events[0].causedByCommandId, 'cast');
  assert.equal(calls.settled[0][1], receipt);
  assert.ok(pipeline.submit(shoot).ok);
  pipeline.step(frame(600, 330, combat.getRevision()), 'TURN_BASED');
  assert.equal(active.spellSlots[1], slots - 1);
  assert.equal(pipeline.submit(intent('empty', { ...shoot, commandId: 'empty', simMs: 600,
    expectedRevision: combat.getRevision() })).code, 'BUDGET');
  other.knownActions = originalActions;
  const ward = intent('react', { actorId: other.id, skillId: 'ward', targetIds: [],
    simMs: 600, expectedRevision: combat.getRevision() });
  assert.ok(pipeline.submit(ward).ok);
  const [reaction] = pipeline.step(frame(601, 1, combat.getRevision()), 'TURN_BASED').receipts;
  assert.equal(reaction.ok, true, reaction.reason);
  assert.equal(reaction.budgetAfter.reactionsRemaining, 0);
  assert.equal(combat.engine.getActiveCombatant().id, active.id);
  const move = { commandId: 'real-move', actorId: active.id, targetPos: p(active.position.x, 0, 1) };
  const moved = pipeline.move(move);
  assert.equal(moved.ok, true, moved.reason);
  assert.equal(moved.moveRemainingMeters, combat.getBudgetSnapshot(active.id).moveRemainingMeters);
  assert.deepEqual(pipeline.move(move), moved);
  assert.deepEqual(json(pipeline.serialize()), pipeline.serialize());
  pipeline.dispose();
  combat.dispose();
});

function cameraFixture(options = {}) {
  const camera = new PerspectiveCamera(50, 16 / 9, 0.25, 500);
  camera.layers.enable(7);
  const orbit = new CameraOrbitController({ camera, initialDistance: 4, initialYaw: 0.6 });
  orbit.lockTargetId = 'b';
  const initial = [camera.layers.mask, camera.near, camera.fov];
  const anchor = p(0, 1.6);
  const view = {
    eyeWorld: () => anchor, gripWorld: () => p(0.25, 1.2), viewmodel: new Group(),
    setFirstPerson(enabled) { this.enabled = enabled; }
  };
  const rig = new PerspectiveRigController({ orbit, camera, view, sweep: () => null, raycast: () => null, ...options });
  return { rig, camera, view, anchor, orbit, initial };
}

test('real camera reverses smoothly, hysteresis is strict, nested profiles preserve orbit and attack progress', () => {
  const { rig, camera, view, orbit, initial } = cameraFixture();
  const { pipeline, calls } = fixture();
  pipeline.submit(intent('swing'));
  rig.setIdealDistance(5);
  rig.setIdealDistance(0.65);
  assert.equal(rig.update(0.22).mode, 'THIRD_PERSON_LOCKON');
  rig.setIdealDistance(0.64);
  const mid = rig.update(0.11);
  close(mid.blend, 0.5);
  close(mid.near, 0.095);
  close(mid.fov, 67);
  rig.toggle();
  assert.ok(rig.update(0.055).blend < mid.blend);
  rig.toggle();
  pipeline.step(frame(90), 'REALTIME');
  rig.setIdealDistance(0.95);
  const first = rig.update(0.22);
  assert.equal(first.mode, 'FIRST_PERSON');
  assert.equal(view.enabled, true);
  close(camera.near, 0.04);
  close(camera.fov, 74);
  assert.equal(camera.layers.isEnabled(0), true);
  assert.equal(camera.layers.isEnabled(1), false);
  assert.equal(camera.layers.isEnabled(2), false);
  assert.equal(camera.layers.isEnabled(7), true);
  rig.push('tactical');
  rig.push('dialogue');
  assert.equal(rig.update(0.1).mode, 'dialogue');
  assert.equal(orbit.getProfileStackDepth(), 2);
  assert.equal(view.enabled, false);
  orbit.setYaw(-1, true);
  orbit.lockTargetId = null;
  rig.pop();
  assert.equal(rig.update(0.1).mode, 'tactical');
  rig.pop();
  assert.equal(rig.update(0).mode, 'FIRST_PERSON');
  assert.equal(orbit.lockTargetId, 'b');
  close(orbit.getState().yaw, 0.6);
  assert.equal(rig.idealDistance, 0.95);
  rig.setIdealDistance(0.951);
  assert.equal(rig.update(0.22).mode, 'THIRD_PERSON_LOCKON');
  assert.equal(camera.layers.isEnabled(1), true);
  close(camera.near, 0.15);
  close(camera.fov, 60);
  rig.setIdealDistance(4.6);
  rig.toggle();
  rig.update(0.22);
  rig.toggle();
  rig.update(0.22);
  close(rig.idealDistance, 4.6);
  const after = pipeline.step(frame(140, 50), 'REALTIME');
  assert.equal(after.timelines[0].elapsedMs, 140);
  assert.deepEqual(calls.contacts, [['swing', 100]]);
  rig.dispose();
  rig.dispose();
  assert.deepEqual([camera.layers.mask, camera.near, camera.fov], initial);
});

test('sphere collision shortens only the arm, then recovers with damping, eye tracks horizontal motion', () => {
  const walls = [{ id: 'wall', kind: 'aabb', bounds: { min: p(-5, 0, 0.4), max: p(5, 6, 1) } }];
  const { rig, camera, anchor, orbit } = cameraFixture({
    sweep: (from, to, radius) => sweepSphereAgainstColliders(from, to, radius, walls)
  });
  orbit.setYaw(0, true);
  const initial = rig.update(0.01);
  assert.equal(initial.mode, 'THIRD_PERSON_LOCKON');
  assert.ok(rig.arm < 0.65);
  const compressed = rig.arm;
  close(rig.idealDistance, 4);
  walls.length = 0;
  rig.update(0.2);
  close(rig.arm, 4 + (compressed - 4) * Math.exp(-1));
  rig.toggle();
  rig.update(0.22);
  anchor.x = 1.2;
  anchor.y += 0.015;
  const { eye } = rig.update(0.06);
  close(eye.y, 1.6 + 0.015 * (1 - Math.exp(-1)));
  close(camera.position.y, eye.y);
  close(camera.position.x, anchor.x);
  assert.ok(Math.abs(eye.y - 1.6) <= 0.015);
  anchor.y = 1.66;
  assert.ok(rig.update(0.5).eye.y <= 1.615);
  anchor.y = 1.54;
  assert.ok(rig.update(0.5).eye.y >= 1.585);
});

test('aim traces crosshair first, then the actual grip up to that hit, and stops at nearer cover', () => {
  const rays = [];
  const { rig, camera, view } = cameraFixture({
    raycast(origin, dir, range) {
      rays.push({ origin, dir, range });
      return rays.length === 1 ? { hit: true, point: p(1, 1, -4) } : { hit: true, distance: 0.3 };
    }
  });
  rig.toggle();
  rig.update(0.22);
  const hit = rig.aim(18);
  assert.ok(hit.blocked);
  assert.equal(rays.length, 2);
  assert.deepEqual(rays[0].origin, p(camera.position.x, camera.position.y, camera.position.z));
  assert.deepEqual(rays[1].origin, view.gripWorld());
  close(rays[1].range, new Vector3().copy(view.gripWorld()).distanceTo(p(1, 1, -4)));
  close(new Vector3().copy(hit.point).distanceTo(view.gripWorld()), 0.3);
  let count = 0;
  rig.raycast = () => ++count === 1 ? { hit: true, distance: 1.5 } : null;
  const cover = rig.aim(18);
  assert.equal(count, 2);
  assert.equal(cover.blocked, true);
  close(camera.position.distanceTo(cover.point), 1.5);
  rig.raycast = () => null;
  const clear = rig.aim(18);
  assert.equal(clear.blocked, false);
  close(camera.position.distanceTo(clear.point), 18);
});

// Instantiate the actual Three renderer with a recording WebGL2 context. No GPU
// or canvas is required to exercise its clear, viewport and render-list paths.
function recordingRenderer(clears) {
  const canvas = { width: 640, height: 480, addEventListener() {}, removeEventListener() {} };
  const gl = new Proxy({
    canvas, DEPTH_BUFFER_BIT: 256, getContextAttributes: () => ({ alpha: false }),
    getExtension: () => null, getShaderPrecisionFormat: () => ({ precision: 23 }),
    getParameter(key) {
      if (key === 'VERSION') return 'WebGL 2.0';
      if (key === 'SCISSOR_BOX' || key === 'VIEWPORT') return [0, 0, 640, 480];
      return 16;
    },
    clear: mask => clears.push(mask)
  }, {
    get(target, key) {
      if (key in target) return target[key];
      return /^[A-Z_]+$/.test(key) ? key : () => {};
    }
  });
  const previous = globalThis.self;
  try {
    globalThis.self = { cancelAnimationFrame() {} };
    return new WebGLRenderer({ canvas, context: gl });
  } finally {
    if (previous === undefined) delete globalThis.self;
    else globalThis.self = previous;
  }
}

test('real Three renderer clears only depth and restores layers and state on success and exceptions', () => {
  const { rig, camera, view } = cameraFixture();
  const clears = [];
  const renderer = recordingRenderer(clears);
  const hand = new Group();
  hand.layers.set(6);
  view.viewmodel.add(hand);
  renderer.setViewport(2, 3, 200, 100);
  renderer.setScissorTest(true);
  rig.renderViewmodel(renderer);
  assert.deepEqual(clears, []);
  rig.toggle();
  rig.update(0.22);
  const mask = camera.layers.mask;
  const render = renderer.render.bind(renderer);
  let draws = 0;
  renderer.render = (root, lens) => {
    draws++;
    assert.equal(root, view.viewmodel);
    assert.notEqual(lens, camera);
    assert.equal(lens.near, 0.02);
    assert.equal(lens.far, 4);
    assert.equal(lens.layers.mask, 4);
    assert.equal(hand.layers.test(lens.layers), true);
    assert.equal(renderer.autoClear, false);
    render(root, lens);
  };
  rig.renderViewmodel(renderer);
  assert.equal(draws, 1);
  assert.deepEqual(clears, [256]);
  assert.equal(renderer.autoClear, true);
  assert.equal(renderer.getScissorTest(), true);
  assert.deepEqual(renderer.getViewport(new Vector4()).toArray(), [2, 3, 200, 100]);
  assert.equal(hand.layers.mask, 64);
  assert.equal(camera.layers.mask, mask);
  renderer.autoClear = false;
  renderer.render = () => { throw new Error('interrupted'); };
  assert.throws(() => rig.renderViewmodel(renderer), /interrupted/);
  assert.equal(renderer.autoClear, false);
  assert.equal(hand.layers.mask, 64);
  assert.equal(camera.layers.mask, mask);
  rig.dispose();
  renderer.dispose();
});

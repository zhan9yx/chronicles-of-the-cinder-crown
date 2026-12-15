import test from 'node:test';
import assert from 'node:assert/strict';
import { compileEffectPlan } from '../src/combat/effects/EffectPlan.js';
import { advanceEffects } from '../src/combat/effects/EffectTiming.js';
import { compileSkills } from '../src/combat/hybrid/HybridSkillCatalog.js';
import { HybridEncounter } from '../src/combat/hybrid/HybridEncounter.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';

const catalog = compileSkills();
const lookup = skillId => catalog.get(skillId);
const json = value => JSON.parse(JSON.stringify(value));
const rule = (patch = {}) => ({
  skillId: 'rime', effectId: 'slowed_frost', kind: 'condition', amount: 3,
  stackPolicy: 'refresh', maxStacks: 1, duration: { unit: 'simMs', value: 100 }, ...patch
});
const plan = compileEffectPlan([rule()], lookup);
const targets = [{ targetId: 'b' }];
const frame = (simMs, patch = {}) => ({ mode: 'REALTIME', simMs, round: 1, paused: false, ...patch });
const turn = (round, patch = {}) => frame(0, { round, mode: 'TURN_BASED', ...patch });
const rejected = (result, reason) => assert.deepEqual(result, { ok: false, reason });

function receipt(commandId, targetIds = ['b']) {
  const payload = { actorId: 'a', actionId: 'ray_of_frost', targetIds, totalDamage: 7, hit: true };
  return { ...payload, ok: true, skillId: 'rime', committedRevision: 3, appliedConditions: [],
    events: [{ eventId: 'evt-' + commandId, type: 'combat/action_resolved', sessionId: 'forest',
      causedByCommandId: commandId, actorId: 'a', revision: 3, payload }] };
}

const project = (commandId, source = plan) => source.resolve(receipt(commandId), targets);

test('compile validates the entire table against the skill catalog and snapshots caller data', () => {
  for (const patch of [
    { skillId: 'missing' }, { effectId: ' ' }, { kind: 'damage' }, { kind: 'heal' },
    { kind: 'script' }, { apply() {} }, { amount: Infinity }, { amount: -1 }, { amount: 0 },
    { stackPolicy: 'other' }, { maxStacks: 2 }, { maxStacks: 0 }, { maxStacks: 1.5 },
    { duration: 100 }, { duration: { unit: 'second', value: 1 } },
    { duration: { unit: 'round', value: 1.5 } }, { duration: { unit: 'simMs', value: 0 } },
    { duration: { unit: 'simMs', value: 5, round: 1 } }, { duration: { unit: 'round', value: NaN } }
  ]) assert.throws(() => compileEffectPlan([rule(patch)], lookup));
  assert.throws(() => compileEffectPlan([rule()], () => lookup('opening')), /Unknown skill/);
  assert.throws(() => compileEffectPlan([rule(), rule()], lookup), /Duplicate/);
  assert.throws(() => compileEffectPlan([rule(), rule({ skillId: 'ember', amount: 4 })], lookup), /Conflicting/);
  const rows = [rule()];
  const compiled = compileEffectPlan(rows, lookup);
  rows[0].duration.value = 9;
  rows[0].amount = 900;
  const [proposal] = project('cmd', compiled);
  assert.deepEqual(proposal, { ...rule(), sessionId: 'forest', commandId: 'cmd', targetId: 'b' });
  assert.ok(Object.isFrozen(proposal) && Object.isFrozen(proposal.duration));
});

test('failed, interrupted, missed, immune and healing actions cannot start an effect', () => {
  for (const patch of [
    { ok: false }, { hit: false }, { cancelled: true }, { settled: false }, { phase: 'CANCELLED' },
    { timeline: { settled: true, phase: 'WINDUP' } },
    { timeline: { settled: true, phase: 'CANCELLED' } }, { totalDamage: 0, totalHealing: 8 },
    { totalDamage: 0, damageRolls: [{ immune: true, appliedTotal: 0 }] },
    { totalDamage: Infinity }, { skillId: 'other' }
  ]) assert.deepEqual(plan.resolve({ ...receipt('a'), ...patch }, targets), []);
  assert.deepEqual(plan.resolve(receipt('a'), [{ targetId: 'other', hit: true }]), []);
  assert.deepEqual(plan.resolve(receipt('a'), [{ targetId: 'b', immune: true }]), []);
});

test('a resolved event must identify the same committed command, actor, action, targets and revision', () => {
  for (const mutate of [
    r => { r.events = []; }, r => { r.events.push(r.events[0]); },
    r => { r.events[0].type = 'combat/damage_applied'; }, r => { r.events[0].eventId = ''; },
    r => { r.commandId = 'different'; }, r => { r.sessionId = 'old'; }, r => { r.actorId = 'c'; },
    r => { r.actionId = 'fire_bolt'; }, r => { r.targetIds = ['c']; },
    r => { r.committedRevision++; }, r => { r.events[0].payload.hit = false; },
    r => { r.totalDamage++; }, r => { r.events[0].causedByCommandId = null; },
    r => { r.appliedConditions = {}; }, r => { r.appliedConditions = [null]; },
    r => { r.damageRolls = [{ immune: true, appliedTotal: 0 }]; }
  ]) {
    const input = receipt('a');
    mutate(input);
    rejected(plan.resolve(input, targets), 'invalid_receipt');
  }
  for (const list of [[...targets, { targetId: 'b', immune: true }], [{ targetId: 'b', hit: 1 }]]) {
    rejected(plan.resolve(receipt('a'), list), 'invalid_targets');
  }
});

test('area hits use per-target evidence and immunities, independent of declaration and target order', () => {
  const rows = [rule(), rule({ effectId: 'pinned' })];
  const ids = ['z', 'b', 'a', 'm', 'n', 'i', 'z'];
  const list = [
    { targetId: 'z', hit: true }, { targetId: 'a', hit: true, immunities: ['pinned'] },
    { targetId: 'b' }, { targetId: 'm', hit: false }, { targetId: 'n' },
    { targetId: 'i', hit: true, immune: true }, { targetId: 'outside', hit: true }, { targetId: 'z', hit: true }
  ];
  function run(rows, ids, list) {
    const input = receipt('area', ids);
    input.appliedConditions = [
      { targetId: 'b', conditionId: 'pinned', operation: 'refreshed' },
      { targetId: 'b', conditionId: 'slowed_frost', operation: 'added' },
      { targetId: 'b', conditionId: 'slowed_frost', operation: 'removed' }
    ];
    const before = json([input, list, rows]);
    const result = compileEffectPlan(rows, lookup).resolve(input, list);
    assert.deepEqual([input, list, rows], before);
    return result;
  }
  const result = run(rows, ids, list);
  assert.deepEqual(result.map(p => [p.targetId, p.effectId]),
    [['a', 'slowed_frost'], ['b', 'pinned'], ['z', 'pinned'], ['z', 'slowed_frost']]);
  assert.deepEqual(run(rows.toReversed(), ids.toReversed(), list.toReversed()), result);
  assert.deepEqual(plan.resolve(receipt('area', ['b', 'n']), targets), []);
});

function encounter(t, mode, seed = 'frost') {
  const published = [];
  const combat = new CombatService({ sessionId: 'forest', seed,
    eventBus: { publishBatch: events => published.push(...events) } });
  const units = ['a', 'b'].map((id, i) => createCharacter({
    id, name: id, classId: 'wizard', level: 5, faction: i ? 'hostile' : 'party',
    position: { x: 4 * i, y: 0, z: 0 }
  }));
  combat.startEncounter(units);
  const actor = combat.engine.getActiveCombatant(), target = units.find(u => u.id !== actor.id);
  actor.equippedIds = ['rime_rune'];
  actor.subJob = 'bard';
  target.knownActions = [];
  target.parts = ['wing'];
  const hybrid = new HybridEncounter({ combat, mode, catalog });
  t.after(() => {
    hybrid.dispose();
    hybrid.dispose();
    combat.dispose();
    combat.dispose();
  });
  const intent = { commandId: 'cast', actorId: actor.id, skillId: 'rime', targetIds: [target.id], partId: 'wing' };
  return { hybrid, combat, actor, target, intent, published };
}

for (const mode of ['REALTIME', 'TURN_BASED']) {
  test(mode + ' projects a real service hit once, preserving the pipeline, recovery, parts and budgets', t => {
    const { hybrid, combat, target, intent, published } = encounter(t, mode);
    const hp = target.hp;
    let resolved;
    if (mode === 'TURN_BASED') {
      resolved = hybrid.resolveTurn(intent);
    } else {
      assert.ok(hybrid.submit(intent).ok);
      assert.deepEqual(hybrid.step(134).receipts, []);
      const step = hybrid.step(1);
      resolved = { ok: true, receipt: step.receipts[0], timeline: step.timelines[0] };
    }
    const { receipt: result, timeline } = resolved;
    assert.equal(result.hit, true);
    assert.equal(result.appliedConditions[0].conditionId, 'slowed_frost');
    assert.equal(target.hp, hp - result.totalDamage);
    assert.equal(result.budgetAfter.actionsRemaining, 0);
    assert.equal(timeline.endMs - timeline.recoverAtMs, lookup('rime').recoveryMs);
    const before = hybrid.serialize(), events = published.length;
    const list = [{ targetId: target.id }];
    const proposals = plan.resolve(resolved, list);
    assert.deepEqual(proposals, plan.resolve({ ...result, skillId: timeline.skillId }, list));
    rejected(plan.resolve({ ...resolved, timeline: { ...timeline, commandId: 'wrong' } }, list), 'invalid_receipt');
    assert.equal(proposals.length, 1);
    const clock = frame(hybrid.clock.simMs, { mode, convertDuration: () => 1 });
    const first = advanceEffects(null, clock, proposals);
    assert.equal(first.changes[0].conditionId, result.appliedConditions[0].conditionId);
    assert.deepEqual(advanceEffects(json(first.state), clock, plan.resolve(resolved, list)).changes, []);
    assert.deepEqual(hybrid.serialize(), before);
    assert.equal(hybrid.pipeline.extensions.get(target.id).parts.wing, 100);
    assert.equal(published.length, events);
    assert.equal(combat.getRevision(), 1);
    assert.equal(target.hp, hp - result.totalDamage);
    assert.deepEqual(hybrid.step(500).receipts, []);
  });
}

test('an actual miss and an immune hit both produce no proposals, even with a condition delta', t => {
  for (const seed of ['effect-plan', 'frost']) {
    const { hybrid, target, intent } = encounter(t, 'TURN_BASED', seed);
    const hp = target.hp;
    target.immunities = ['Cold'];
    const resolved = hybrid.resolveTurn(intent);
    assert.equal(resolved.receipt.hit, seed === 'frost');
    if (resolved.receipt.hit) {
      assert.equal(resolved.receipt.damageRolls[0].immune, true);
      assert.equal(resolved.receipt.appliedConditions[0].conditionId, 'slowed_frost');
    }
    assert.equal(resolved.receipt.totalDamage, 0);
    assert.deepEqual(plan.resolve(resolved, [{ targetId: target.id }]), []);
    assert.equal(target.hp, hp);
  }
});

test('a real auto-hit can omit hit and spends the original spell slot only once', t => {
  const { hybrid, actor, target, intent, combat } = encounter(t, 'TURN_BASED');
  const slots = actor.spellSlots[1];
  const resolved = hybrid.resolveTurn({ ...intent, skillId: 'confluence' });
  assert.equal(resolved.receipt.hit, undefined);
  assert.ok(resolved.receipt.totalDamage > 0);
  const compiled = compileEffectPlan([rule({ skillId: 'confluence', effectId: 'stagger_break' })], lookup);
  const list = [{ targetId: target.id }];
  const proposals = compiled.resolve(resolved, list);
  assert.equal(proposals.length, 1);
  assert.deepEqual(compiled.resolve(resolved, list), proposals);
  assert.equal(actor.spellSlots[1], slots - 1);
  assert.equal(combat.getRevision(), 1);
});

test('loss of contact interrupts the actual pipeline before service settlement', t => {
  const { hybrid, combat, intent, published } = encounter(t, 'REALTIME');
  hybrid.pipeline.contact = () => ({ touching: false });
  assert.ok(hybrid.submit(intent).ok);
  const step = hybrid.step(135);
  assert.deepEqual(step.cancelledIds, [intent.commandId]);
  assert.deepEqual(step.receipts, []);
  assert.equal(combat.getRevision(), 0);
  assert.deepEqual(published, []);
});

test('batches order and deduplicate exact tuples, even for IDs containing separators', () => {
  const batch = [
    ...plan.resolve(receipt('a:b', ['c']), [{ targetId: 'c' }]),
    ...plan.resolve(receipt('a', ['b:c']), [{ targetId: 'b:c' }]),
    ...project('z'), ...project('z')
  ];
  const result = advanceEffects(null, frame(1), batch);
  assert.deepEqual(result.changes.map(r => r.commandId), ['a', 'a:b', 'z']);
  assert.deepEqual(advanceEffects(null, frame(1), batch.toReversed()), result);
  assert.deepEqual(advanceEffects(result.state, frame(1), batch), { state: result.state, changes: [] });
  const conflicting = [...batch, { ...batch[0], amount: 42 }];
  rejected(advanceEffects(null, frame(1), conflicting), 'conflicting_proposal');
  rejected(advanceEffects(null, frame(1), conflicting.toReversed()), 'conflicting_proposal');
});

test('stack cap consumes overflow receipts without extending duration, including after expiry and reload', () => {
  const stack = compileEffectPlan([rule({ stackPolicy: 'stack', maxStacks: 2 })], lookup);
  const first = project('one', stack), second = project('two', stack), last = project('three', stack);
  const start = advanceEffects(null, frame(0), [...first, ...first]);
  assert.equal(start.state.active[0].stacks, 1);
  const twice = advanceEffects(start.state, frame(30), [...first, ...second]);
  assert.equal(twice.state.active[0].stacks, 2);
  assert.equal(twice.changes.length, 1);
  const capped = advanceEffects(twice.state, frame(129), last);
  assert.deepEqual(capped.changes, []);
  assert.equal(capped.state.active[0].remaining, 1);
  assert.equal(capped.state.active[0].stacks, 2);
  const expired = advanceEffects(json(capped.state), frame(130), second);
  assert.deepEqual(expired.changes.map(r => r.operation), ['removed']);
  assert.deepEqual(expired.state.active, []);
  const replay = advanceEffects(json(expired.state), frame(2000), [...last, ...second, ...first]);
  assert.deepEqual(replay.changes, []);
  assert.deepEqual(replay.state.active, []);
  assert.equal(advanceEffects(replay.state, frame(2000), project('four', stack)).state.active[0].stacks, 1);
});

test('refresh uses one stack and expires the previous lifetime before an exact-boundary new hit', () => {
  const a = advanceEffects(null, frame(10), project('a'));
  const b = advanceEffects(a.state, frame(100), project('b'));
  assert.deepEqual(b.changes.map(c => [c.operation, c.stacks, c.remainingMs]), [['refreshed', 1, 100]]);
  const c = advanceEffects(b.state, frame(200), project('c'));
  assert.deepEqual(c.changes.map(r => [r.commandId, r.operation]), [['b', 'removed'], ['c', 'added']]);
  assert.equal(c.state.active[0].remaining, 100);
  assert.equal(advanceEffects(c.state, frame(3000), []).changes.length, 1);
});

test('pause freezes lifetimes and receipt consumption, scaled simMs resumes without double charging', () => {
  const initial = advanceEffects(null, frame(10), project('a'));
  const paused = frame(5010, { paused: true, mode: 'ACTIVE_PAUSE' });
  const frozen = advanceEffects(initial.state, paused, project('b'));
  assert.deepEqual(frozen.changes, []);
  assert.deepEqual(frozen.state.active, initial.state.active);
  assert.deepEqual(frozen.state.processed, initial.state.processed);
  const slow = advanceEffects(json(frozen.state), { ...paused, paused: false, simMs: 5015 }, []);
  assert.equal(slow.state.active[0].remaining, 95);
  assert.equal(advanceEffects(slow.state, frame(5015), project('b')).changes[0].operation, 'refreshed');
});

test('invalid or reversed clocks fail without consuming proposals or changing the save', () => {
  const { state } = advanceEffects(null, frame(100, { round: 3 }), project('a'));
  const before = json(state);
  for (const clock of [frame(99, { round: 3 }), frame(100, { round: 2 }), turn(4)]) {
    rejected(advanceEffects(state, clock, project('b')), 'clock_reversed');
  }
  for (const clock of [null, frame(-1), frame(0.5), frame(Infinity), turn(NaN),
    turn(Number.MAX_SAFE_INTEGER + 1), frame(0, { mode: 'x' }), frame(0, { paused: 1 })]) {
    rejected(advanceEffects(state, clock, []), 'invalid_clock');
  }
  assert.deepEqual(state, before);
});

test('only the old clock closes the interval and survivors convert once per unit change across saves', () => {
  const calls = [];
  const convertDuration = input => {
    calls.push(input);
    return input.to === 'round' ? Math.ceil(input.value / 30) : input.value * 30;
  };
  const initial = advanceEffects(null, frame(10), project('a'));
  const switched = advanceEffects(initial.state, turn(8, { simMs: 50, convertDuration }), project('a'));
  assert.deepEqual(calls, [{ value: 60, from: 'simMs', to: 'round' }]);
  assert.equal(switched.state.active[0].remaining, 2);
  assert.deepEqual(switched.changes, []);
  const saved = json(switched.state);
  const replay = advanceEffects(saved, turn(8, { simMs: 50, convertDuration }), project('a'));
  assert.deepEqual(replay, switched);
  const next = advanceEffects(saved, turn(9, { simMs: 30000, convertDuration }), []);
  assert.equal(next.state.active[0].remaining, 1);
  assert.equal(calls.length, 1);
  const back = advanceEffects(next.state, frame(31000, { round: 9, convertDuration }), []);
  assert.deepEqual(calls[1], { value: 1, from: 'round', to: 'simMs' });
  assert.equal(back.state.active[0].remaining, 30);
  const expired = advanceEffects(back.state, turn(10, { simMs: 31030, convertDuration }), []);
  assert.equal(expired.changes[0].operation, 'removed');
  assert.equal(calls.length, 2);
});

test('explicit round duration advances by round only and converts on entry to a different clock', () => {
  const rounds = compileEffectPlan([rule({ duration: { unit: 'round', value: 2 } })], lookup);
  const batch = project('a', rounds);
  const first = advanceEffects(null, turn(5), batch);
  assert.equal(first.changes[0].durationRounds, 2);
  const paused = advanceEffects(first.state, turn(9, { paused: true }), []);
  assert.equal(paused.state.active[0].remaining, 2);
  const later = advanceEffects(paused.state, turn(10, { simMs: 50000 }), []);
  assert.equal(later.state.active[0].remaining, 1);
  assert.equal(advanceEffects(later.state, turn(11, { simMs: 50000 }), []).changes[0].operation, 'removed');
  rejected(advanceEffects(null, frame(1), batch), 'missing_conversion');
  const real = advanceEffects(null, frame(1, { convertDuration: ({ value }) => value * 6000 }), batch);
  assert.equal(real.state.active[0].remaining, 12000);
});

test('missing, throwing and invalid conversion policies reject the whole transition atomically', () => {
  const { state } = advanceEffects(null, frame(0), project('a'));
  const before = json(state);
  rejected(advanceEffects(state, turn(3), []), 'missing_conversion');
  for (const convertDuration of [() => 0, () => 1.1, () => -1, () => NaN, () => Infinity,
    () => { throw Error('unavailable'); }]) {
    rejected(advanceEffects(state, turn(3, { convertDuration }), project('b')), 'invalid_conversion');
  }
  assert.deepEqual(state, before);
  assert.equal(advanceEffects(state, turn(3, { convertDuration: () => 2 }), []).state.active[0].remaining, 2);
});

test('session state is detached JSON, rejects corrupt reloads and isolates identical IDs in a new session', () => {
  const [p] = project('a');
  const { state } = advanceEffects(null, frame(0), [p]);
  assert.deepEqual(json(state), state);
  const saved = json(state);
  const resumed = advanceEffects(saved, frame(1), [p]);
  saved.active[0].remaining = 0;
  saved.processed[0][0] = 'corrupt';
  assert.equal(resumed.state.active[0].remaining, 99);
  assert.equal(resumed.state.processed[0][0], 'a');
  for (const mutate of [
    s => { s.schemaVersion++; }, s => { s.active[0].stacks++; }, s => { s.active[0].remaining = -1; },
    s => { s.active[0].amount = NaN; }, s => { s.active[0].kind = 'heal'; },
    s => { s.processed = []; }, s => { s.processed.push(...s.processed); }, s => { s.active.push(...s.active); }
  ]) {
    const broken = json(state);
    mutate(broken);
    rejected(advanceEffects(broken, frame(2), []), 'invalid_state');
  }
  const other = { ...p, sessionId: 'garden' };
  rejected(advanceEffects(state, frame(1), [other]), 'session_mismatch');
  rejected(advanceEffects(null, frame(1), [p, other]), 'session_mismatch');
  assert.equal(advanceEffects(null, frame(0), [other]).changes.length, 1);
  for (const bad of [{ kind: 'damage' }, { maxStacks: -1 }, { commandId: '' }, { duration: null }]) {
    rejected(advanceEffects(state, frame(1), [...project('b'), { ...p, ...bad }]), 'invalid_proposal');
  }
  assert.deepEqual(advanceEffects(state, frame(0), []), { state, changes: [] });
});

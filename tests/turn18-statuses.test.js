import test from 'node:test';
import assert from 'node:assert/strict';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { WorldClock } from '../src/time/WorldClock.js';
import {
  activeMealTemperature,
  mealThermalProfile,
  sampleMealTemperature,
  startMealTemperature,
} from '../src/domain/dining/ThermalStatus.js';
import { advanceEffects } from '../src/combat/effects/EffectTiming.js';

const skey = (worldId, kind, id) => JSON.stringify([worldId, kind, id]);
const cloneJson = value => JSON.parse(JSON.stringify(value));

const WARMTH_DEF = Object.freeze({
  id: 'actor.warmth',
  targets: ['actor'],
  unit: 'gameSec',
  policy: 'refresh',
  maxStacks: 1,
  modifiers: [{ field: 'coldExposure', op: 'mul', value: 0.5 }],
  tags: ['warmth'],
});

const CLOAK_WARMTH_DEF = Object.freeze({
  id: 'actor.cloak_warmth',
  targets: ['actor'],
  unit: 'permanent',
  policy: 'refresh',
  maxStacks: 1,
  modifiers: [{ field: 'coldExposure', op: 'mul', value: 0.5 }],
  tags: ['warmth', 'insulated'],
});

const FOOD_WARM_DEF = Object.freeze({
  id: 'food.warm',
  targets: ['item'],
  unit: 'gameSec',
  policy: 'refresh',
  maxStacks: 1,
  modifiers: [],
  tags: ['warm'],
});

const STANDARD_DEFS = [
  FOOD_WARM_DEF,
  { id: 'food.chilled', targets: ['item'], unit: 'gameSec', policy: 'refresh', maxStacks: 1, modifiers: [], tags: ['chilled'] },
  WARMTH_DEF,
  CLOAK_WARMTH_DEF,
  {
    id: 'actor.heat_relief',
    targets: ['actor'],
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: [{ field: 'heatExposure', op: 'mul', value: 0.5 }],
    tags: ['cool'],
  },
  { id: 'surface.wet', targets: ['cell', 'item'], unit: 'gameSec', policy: 'stack', maxStacks: 3, modifiers: [{ field: 'moisture', op: 'add', value: 2 }], tags: ['wet'] },
  { id: 'surface.burning', targets: ['cell'], unit: 'gameSec', policy: 'stack', maxStacks: 2, modifiers: [{ field: 'heatC', op: 'add', value: 15 }, { field: 'burnRate', op: 'mul', value: 1.5 }], tags: ['burning'] },
];

function makeDef(patch = {}) {
  return {
    id: 'test.effect',
    targets: ['actor'],
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: [{ field: 'coldExposure', op: 'add', value: -2 }],
    tags: ['tagged'],
    ...patch,
  };
}

function makeFrame(gameSec, extra = {}) {
  return { worldId: 'w1', authority: 'solo', tick: 1, gameSec, simMs: 16, round: 0, paused: false, phase: 'day', hour: 12, ...extra };
}

test('reference exemplar: two warmth sources stack and removing one revokes only its contribution', () => {
  const statuses = compileStatuses(STANDARD_DEFS);
  const actorKey = skey('w1', 'actor', 'hero');
  const cloakA = skey('w1', 'item', 'cloak_wool');
  const cloakB = skey('w1', 'item', 'cloak_fur');
  const actor = { key: actorKey, kind: 'actor', tags: ['human'], values: { coldExposure: 20, hp: 40 } };
  const frame = makeFrame(100);

  const r1 = statuses.reduce([], [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: cloakA },
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: cloakB },
  ], frame);
  assert.equal(r1.ok, true);
  assert.equal(r1.rows.length, 2);
  assert.deepEqual(r1.changes.map(c => c.operation), ['added', 'added']);

  const qBoth = statuses.query(actor, r1.rows, frame);
  assert.equal(qBoth.values.coldExposure, 5);
  assert.equal(qBoth.values.hp, 40);
  assert.deepEqual(qBoth.tags, ['human', 'insulated', 'warmth']);
  assert.deepEqual(qBoth.active.map(a => a.sourceKey), [cloakB, cloakA]);
  assert.equal(qBoth.active[0].expiresAt, null);
  assert.equal(qBoth.active[0].remainingSec, null);
  assert.equal(qBoth.active[0].unit, 'permanent');

  const r2 = statuses.reduce(r1.rows, [
    { op: 'remove', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: cloakA },
  ], frame);
  assert.equal(r2.ok, true);
  assert.equal(r2.rows.length, 1);
  assert.equal(r2.changes.length, 1);
  assert.equal(r2.changes[0].operation, 'removed');
  assert.equal(r2.changes[0].sourceKey, cloakA);

  const qOne = statuses.query(actor, r2.rows, frame);
  assert.equal(qOne.values.coldExposure, 10);
  assert.deepEqual(qOne.active.map(a => a.sourceKey), [cloakB]);

  const rIdempotent = statuses.reduce(r2.rows, [
    { op: 'remove', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: cloakA },
  ], frame);
  assert.equal(rIdempotent.ok, true);
  assert.deepEqual(rIdempotent.changes, []);
  assert.deepEqual(rIdempotent.rows, r2.rows);
  assert.notEqual(rIdempotent.rows[0], r2.rows[0]);

  const soupA = skey('w1', 'item', 'soup_a');
  const soupB = skey('w1', 'item', 'soup_b');
  const timed = statuses.reduce([], [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: soupA, durationSec: 30 },
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: soupB, durationSec: 90 },
  ], frame);
  assert.equal(statuses.query(actor, timed.rows, makeFrame(120)).values.coldExposure, 5);
  assert.equal(statuses.query(actor, timed.rows, makeFrame(130)).values.coldExposure, 10);
});

test('reference exemplar: real WorldClock and ThermalStatus warm dish expires at exact gameSec boundary and survives pause', t => {
  const clock = new WorldClock({ totalGameSeconds: 200 });
  t.after(() => clock.dispose());

  const dishEntry = { id: 'c2_dish_ironplate_spicy_salamander_loin' };
  const profile = mealThermalProfile(dishEntry);
  assert.equal(profile.kind, 'warm');
  assert.equal(profile.durationSec, 1200);

  const thermal = startMealTemperature(dishEntry, clock.getTotalGameSeconds());
  assert.deepEqual(thermal, { kind: 'warm', startedAtGameSec: 200 });

  const statuses = compileStatuses(STANDARD_DEFS);
  const dishKey = skey('w1', 'item', 'dish_1');
  const dishSubject = { key: dishKey, kind: 'item', tags: ['food'], values: {} };
  const stoveKey = skey('w1', 'port', 'hearth:1:output');

  const clockFrame = (simMs = 0) => makeFrame(clock.getTotalGameSeconds(), { paused: clock.isPaused(), simMs });

  const applied = statuses.reduce([], [
    { op: 'apply', targetKey: dishKey, targetKind: 'item', effectId: 'food.warm', sourceKey: stoveKey, durationSec: profile.durationSec },
  ], clockFrame(10));
  assert.equal(applied.ok, true);
  assert.equal(applied.rows[0].expiresAt, 1400);

  const pauseToken = clock.acquirePause('modal', 'inventory');
  clock.tick(7200);
  assert.equal(clock.getTotalGameSeconds(), 200);
  const duringPause = statuses.reduce(applied.rows, [], clockFrame(9999999));
  assert.equal(duringPause.ok, true);
  assert.deepEqual(duringPause.changes, []);
  assert.equal(statuses.query(dishSubject, duringPause.rows, clockFrame(9999999)).active.length, 1);
  pauseToken.release();

  clock.advanceBy(1199, 'exploration');
  const beforeExpiry = statuses.query(dishSubject, duringPause.rows, clockFrame());
  assert.equal(beforeExpiry.active.length, 1);
  assert.equal(beforeExpiry.active[0].remainingSec, 1);
  assert.deepEqual(beforeExpiry.tags, ['food', 'warm']);
  assert.equal(sampleMealTemperature(thermal, clock.getTotalGameSeconds(), 5).remainingSec, 1);

  clock.advanceBy(1, 'exploration');
  assert.equal(clock.getTotalGameSeconds(), 1400);
  const atExpiry = statuses.query(dishSubject, duringPause.rows, clockFrame());
  assert.deepEqual(atExpiry.active, []);
  assert.deepEqual(atExpiry.tags, ['food']);
  assert.equal(activeMealTemperature(thermal, clock.getTotalGameSeconds()), null);

  const pruned = statuses.reduce(duringPause.rows, [], clockFrame());
  assert.equal(pruned.ok, true);
  assert.deepEqual(pruned.rows, []);
  assert.deepEqual(pruned.changes, [{
    operation: 'expired',
    targetKey: dishKey,
    effectId: 'food.warm',
    sourceKey: stoveKey,
    stacks: 1,
    expiresAt: 1400,
  }]);
});

test('compileStatuses validates definitions, rejects duplicates and reports ID and field', () => {
  const empty = compileStatuses([]);
  assert.deepEqual(empty.validate([]), []);
  assert.ok(Object.isFrozen(empty));

  for (const [bad, field] of [
    [null, null],
    ['bad', null],
    [[], null],
    [new Date(), null],
    [Object.create({ id: 'inherited' }), null],
  ]) {
    assert.throws(() => compileStatuses([bad]), /Status definition #0/);
    if (field) assert.throws(() => compileStatuses([bad]), new RegExp(field));
  }

  assert.throws(() => compileStatuses('not-array'), /plain array/);
  const sparse = new Array(1);
  assert.throws(() => compileStatuses(sparse), /plain array/);

  const badCases = [
    [makeDef({ id: '' }), '#0', 'id'],
    [makeDef({ id: ' padded ' }), '"padded"', 'id'],
    [makeDef({ id: 42 }), '#0', 'id'],
    [makeDef({ targets: [] }), 'test.effect', 'targets'],
    [makeDef({ targets: ['actor', 'actor'] }), 'test.effect', 'targets'],
    [makeDef({ targets: [' actor'] }), 'test.effect', 'targets'],
    [makeDef({ unit: 'simMs' }), 'test.effect', 'unit'],
    [makeDef({ unit: 'round' }), 'test.effect', 'unit'],
    [makeDef({ policy: 'replace' }), 'test.effect', 'policy'],
    [makeDef({ policy: 'refresh', maxStacks: 2 }), 'test.effect', 'maxStacks'],
    [makeDef({ policy: 'stack', maxStacks: 0 }), 'test.effect', 'maxStacks'],
    [makeDef({ policy: 'stack', maxStacks: -1 }), 'test.effect', 'maxStacks'],
    [makeDef({ policy: 'stack', maxStacks: 1.5 }), 'test.effect', 'maxStacks'],
    [makeDef({ policy: 'stack', maxStacks: Number.MAX_SAFE_INTEGER + 1 }), 'test.effect', 'maxStacks'],
    [makeDef({ modifiers: 'bad' }), 'test.effect', 'modifiers'],
    [makeDef({ modifiers: [{ field: 'x', op: 'div', value: 2 }] }), 'test.effect', 'modifiers[0].op'],
    [makeDef({ modifiers: [{ field: 'x', op: 'add', value: Infinity }] }), 'test.effect', 'modifiers[0].value'],
    [makeDef({ modifiers: [{ field: 'x', op: 'add', value: NaN }] }), 'test.effect', 'modifiers[0].value'],
    [makeDef({ modifiers: [{ field: 'constructor', op: 'add', value: 1 }] }), 'test.effect', 'modifiers[0].field'],
    [makeDef({ modifiers: [{ field: 'prototype', op: 'add', value: 1 }] }), 'test.effect', 'modifiers[0].field'],
    [makeDef({ modifiers: [{ field: '__proto__', op: 'add', value: 1 }] }), 'test.effect', 'modifiers[0].field'],
    [makeDef({ modifiers: [{ field: 'x', op: 'add', value: 1, extra: 2 }] }), 'test.effect', 'modifiers[0].extra'],
    [makeDef({ policy: 'stack', maxStacks: 10, modifiers: [{ field: 'x', op: 'mul', value: 1e100 }] }), 'test.effect', 'modifiers[0].value'],
    [makeDef({ policy: 'stack', maxStacks: 10, modifiers: [{ field: 'x', op: 'add', value: 1e308 }] }), 'test.effect', 'modifiers[0].value'],
    [makeDef({ tags: ['dup', 'dup'] }), 'test.effect', 'tags'],
    [makeDef({ tags: [''] }), 'test.effect', 'tags'],
    [makeDef({ extraFn: () => 1 }), 'test.effect', 'extraFn'],
    [(() => { const d = makeDef(); delete d.tags; return d; })(), 'test.effect', 'tags'],
  ];
  for (const [def, idPart, fieldPart] of badCases) {
    assert.throws(
      () => compileStatuses([def]),
      err => err.message.includes(idPart) && err.message.includes(fieldPart),
      `Expected ${idPart} / ${fieldPart} in error`
    );
  }

  let getterInvoked = false;
  const withGetter = makeDef();
  Object.defineProperty(withGetter, 'unit', {
    enumerable: true,
    get() { getterInvoked = true; return 'gameSec'; },
  });
  assert.throws(() => compileStatuses([withGetter]), err => err.message.includes('test.effect') && err.message.includes('unit'));
  assert.equal(getterInvoked, false);

  const protoDef = JSON.parse(JSON.stringify(makeDef()).slice(0, -1) + ',"__proto__":1}');
  assert.throws(() => compileStatuses([protoDef]), err => err.message.includes('test.effect') && err.message.includes('__proto__'));

  assert.throws(() => compileStatuses([WARMTH_DEF, { ...WARMTH_DEF }]), err => err.message.includes('actor.warmth') && err.message.includes('id'));
  assert.throws(() => compileStatuses([WARMTH_DEF, { ...WARMTH_DEF, tags: ['other'] }]), err => err.message.includes('actor.warmth') && err.message.includes('id'));
});

test('refresh never shortens, stack caps with non-shortening expiry, and expiry precedes edits', () => {
  const statuses = compileStatuses(STANDARD_DEFS);
  const cellKey = skey('w1', 'cell', '0:0:0');
  const rainKey = skey('w1', 'site', 'rain');
  const actorKey = skey('w1', 'actor', 'a');
  const soupKey = skey('w1', 'item', 'soup');

  const w1 = statuses.reduce([], [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: soupKey, durationSec: 100 },
  ], makeFrame(10));
  const wShort = statuses.reduce(w1.rows, [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: soupKey, durationSec: 20 },
  ], makeFrame(15));
  assert.equal(wShort.ok, true);
  assert.equal(wShort.rows[0].expiresAt, 110);
  assert.deepEqual(wShort.changes, []);

  const wLong = statuses.reduce(wShort.rows, [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: soupKey, durationSec: 200 },
  ], makeFrame(15));
  assert.equal(wLong.rows[0].expiresAt, 215);
  assert.equal(wLong.changes[0].operation, 'refreshed');

  const orderA = statuses.reduce([], [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: soupKey, durationSec: 10 },
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: soupKey, durationSec: 50 },
  ], makeFrame(100));
  const orderB = statuses.reduce([], [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: soupKey, durationSec: 50 },
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: soupKey, durationSec: 10 },
  ], makeFrame(100));
  assert.deepEqual(orderA.rows, orderB.rows);

  const s1 = statuses.reduce([], [
    { op: 'apply', targetKey: cellKey, targetKind: 'cell', effectId: 'surface.wet', sourceKey: rainKey, durationSec: 60 },
  ], makeFrame(0));
  const s2 = statuses.reduce(s1.rows, [
    { op: 'apply', targetKey: cellKey, targetKind: 'cell', effectId: 'surface.wet', sourceKey: rainKey, durationSec: 10 },
  ], makeFrame(5));
  assert.equal(s2.rows[0].stacks, 2);
  assert.equal(s2.rows[0].expiresAt, 60);
  assert.equal(s2.changes[0].operation, 'stacked');

  const s3 = statuses.reduce(s2.rows, [
    { op: 'apply', targetKey: cellKey, targetKind: 'cell', effectId: 'surface.wet', sourceKey: rainKey, durationSec: 100 },
  ], makeFrame(10));
  assert.equal(s3.rows[0].stacks, 3);
  assert.equal(s3.rows[0].expiresAt, 110);

  const sCapShort = statuses.reduce(s3.rows, [
    { op: 'apply', targetKey: cellKey, targetKind: 'cell', effectId: 'surface.wet', sourceKey: rainKey, durationSec: 5 },
  ], makeFrame(20));
  assert.equal(sCapShort.rows[0].stacks, 3);
  assert.equal(sCapShort.rows[0].expiresAt, 110);
  assert.deepEqual(sCapShort.changes, []);

  const sCapLong = statuses.reduce(s3.rows, [
    { op: 'apply', targetKey: cellKey, targetKind: 'cell', effectId: 'surface.wet', sourceKey: rainKey, durationSec: 200 },
  ], makeFrame(20));
  assert.equal(sCapLong.rows[0].stacks, 3);
  assert.equal(sCapLong.rows[0].expiresAt, 220);
  assert.equal(sCapLong.changes[0].operation, 'refreshed');

  const reapplied = statuses.reduce(sCapLong.rows, [
    { op: 'apply', targetKey: cellKey, targetKind: 'cell', effectId: 'surface.wet', sourceKey: rainKey, durationSec: 30 },
  ], makeFrame(220));
  assert.deepEqual(reapplied.changes.map(c => c.operation), ['expired', 'added']);
  assert.equal(reapplied.rows[0].stacks, 1);
  assert.equal(reapplied.rows[0].expiresAt, 250);

  const expiredThenRemoved = statuses.reduce(reapplied.rows, [
    { op: 'remove', targetKey: cellKey, targetKind: 'cell', effectId: 'surface.wet', sourceKey: rainKey },
  ], makeFrame(250));
  assert.deepEqual(expiredThenRemoved.changes.map(c => c.operation), ['expired']);
  assert.deepEqual(expiredThenRemoved.rows, []);

  const removedThenReapplied = statuses.reduce(reapplied.rows, [
    { op: 'remove', targetKey: cellKey, targetKind: 'cell', effectId: 'surface.wet', sourceKey: rainKey },
    { op: 'apply', targetKey: cellKey, targetKind: 'cell', effectId: 'surface.wet', sourceKey: rainKey, durationSec: 5 },
  ], makeFrame(230));
  assert.deepEqual(removedThenReapplied.changes.map(c => c.operation), ['removed', 'added']);
  assert.equal(removedThenReapplied.rows[0].expiresAt, 235);

  const permStack = compileStatuses([
    { id: 'perm.stack', targets: ['actor'], unit: 'permanent', policy: 'stack', maxStacks: 2, modifiers: [{ field: 'armor', op: 'add', value: 1 }], tags: [] },
  ]);
  const p1 = permStack.reduce([], [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'perm.stack', sourceKey: 's' },
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'perm.stack', sourceKey: 's' },
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'perm.stack', sourceKey: 's' },
  ], makeFrame(0));
  assert.equal(p1.rows[0].stacks, 2);
  assert.equal(p1.rows[0].expiresAt, null);
  assert.deepEqual(p1.changes.map(c => c.operation), ['added', 'stacked']);

  const zeroExpiryRow = [{ targetKey: actorKey, effectId: 'actor.warmth', sourceKey: 's0', stacks: 1, expiresAt: 0 }];
  assert.equal(Array.isArray(statuses.validate(zeroExpiryRow)), true);
  assert.deepEqual(statuses.query({ key: actorKey, kind: 'actor', tags: [], values: {} }, zeroExpiryRow, makeFrame(0)).active, []);
});

test('query applies add before mul, multiplies and adds n times without rounding, and sorts by code point', () => {
  const defs = [
    { id: 'a.mul_first', targets: ['actor'], unit: 'permanent', policy: 'stack', maxStacks: 3, modifiers: [{ field: 'stat', op: 'mul', value: 0.5 }], tags: ['z_tag'] },
    { id: 'z.add_second', targets: ['actor'], unit: 'permanent', policy: 'stack', maxStacks: 3, modifiers: [{ field: 'stat', op: 'add', value: 1 / 3 }, { field: 'fresh', op: 'add', value: 2.5 }], tags: ['a_tag'] },
    { id: 'm.zero', targets: ['actor'], unit: 'permanent', policy: 'refresh', maxStacks: 1, modifiers: [{ field: 'zeroed', op: 'mul', value: -2 }], tags: [] },
    { id: 'cp.\u{10000}', targets: ['actor'], unit: 'permanent', policy: 'refresh', maxStacks: 1, modifiers: [], tags: ['\u{10000}'] },
    { id: 'cp.\uE000', targets: ['actor'], unit: 'permanent', policy: 'refresh', maxStacks: 1, modifiers: [], tags: ['\uE000'] },
  ];
  const statusesA = compileStatuses(defs);
  const statusesB = compileStatuses([...defs].reverse());
  const key = skey('w1', 'actor', 'x');
  const otherKey = skey('w1', 'actor', 'y');
  const rows = [
    { targetKey: key, effectId: 'z.add_second', sourceKey: 's2', stacks: 2, expiresAt: null },
    { targetKey: key, effectId: 'a.mul_first', sourceKey: 'b', stacks: 3, expiresAt: null },
    { targetKey: key, effectId: 'm.zero', sourceKey: 's1', stacks: 1, expiresAt: null },
    { targetKey: key, effectId: 'cp.\u{10000}', sourceKey: 's1', stacks: 1, expiresAt: null },
    { targetKey: key, effectId: 'cp.\uE000', sourceKey: 's1', stacks: 1, expiresAt: null },
    { targetKey: otherKey, effectId: 'a.mul_first', sourceKey: 'other', stacks: 3, expiresAt: null },
  ];
  const nullProtoValues = Object.assign(Object.create(null), { stat: 10, zeroed: 0, keep: -0 });
  const subject = { key, kind: 'actor', tags: ['base', 'base'], values: nullProtoValues };

  const qA = statusesA.query(subject, rows, makeFrame(5));
  const qB = statusesB.query(subject, [...rows].reverse(), makeFrame(5));
  assert.deepEqual(qA, qB);
  assert.equal(qA.values.stat, (10 + (1 / 3) * 2) * (0.5 ** 3));
  assert.equal(qA.values.fresh, 5);
  assert.ok(Object.is(qA.values.zeroed, 0));
  assert.ok(Object.is(qA.values.keep, 0));
  assert.deepEqual(Object.keys(qA.values), ['fresh', 'keep', 'stat', 'zeroed']);
  assert.deepEqual(qA.active.map(a => a.effectId), ['a.mul_first', 'cp.\uE000', 'cp.\u{10000}', 'm.zero', 'z.add_second']);
  assert.deepEqual(qA.tags, ['a_tag', 'base', 'z_tag', '\uE000', '\u{10000}']);
});

test('multi-edit pre-validation is atomic and rejects invalid edits, saves, frames, subjects and overflow', () => {
  const statuses = compileStatuses(STANDARD_DEFS);
  const actorKey = skey('w1', 'actor', 'a');
  const itemKey = skey('w1', 'item', 'dish');
  const seed = statuses.reduce([], [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's1', durationSec: 10 },
  ], makeFrame(0));
  const mutableRows = cloneJson(seed.rows);
  const snapshotBefore = cloneJson(mutableRows);

  const validApply = { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: 's2' };
  const badEdits = [
    [{ ...validApply, op: 'clear' }, 'unknown_op'],
    [{ ...validApply, effectId: 'missing' }, 'unknown_effect'],
    [{ ...validApply, effectId: 'food.warm', durationSec: 5 }, 'invalid_target_kind'],
    [{ ...validApply, sourceKey: ' ' }, 'invalid_source'],
    [{ ...validApply, targetKey: '' }, 'invalid_edit'],
    [{ ...validApply, durationSec: 10 }, 'invalid_duration'],
    [{ op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's2' }, 'invalid_duration'],
    [{ op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's2', durationSec: 0 }, 'invalid_duration'],
    [{ op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's2', durationSec: -5 }, 'invalid_duration'],
    [{ op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's2', durationSec: NaN }, 'invalid_duration'],
    [{ op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's2', durationSec: Infinity }, 'invalid_duration'],
    [{ op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's2', durationSec: null }, 'invalid_duration'],
    [{ op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's2', durationSec: '10' }, 'invalid_duration'],
    [{ op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's2', durationSec: undefined }, 'invalid_duration'],
    [{ op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: 's2', durationSec: undefined }, 'invalid_duration'],
    [{ op: 'remove', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's1', durationSec: 1 }, 'invalid_duration'],
    [{ op: 'remove', targetKey: actorKey, targetKind: 'actor', effectId: 'missing', sourceKey: 's1' }, 'unknown_effect'],
    [{ ...validApply, [Symbol('k')]: 1 }, 'invalid_edit'],
    [Object.defineProperty({ ...validApply }, 'hidden', { value: 1, enumerable: false }), 'invalid_edit'],
    [Object.defineProperty({ ...validApply }, 'op', { enumerable: true, get() { return 'apply'; } }), 'invalid_edit'],
    [{ ...validApply, extra: true }, 'invalid_edit'],
  ];
  for (const [badEdit, reason] of badEdits) {
    assert.deepEqual(statuses.reduce(mutableRows, [validApply, badEdit], makeFrame(100)), { ok: false, reason });
    assert.deepEqual(mutableRows, snapshotBefore);
  }

  assert.deepEqual(statuses.reduce([], [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: 's2', durationSec: 1 },
  ], makeFrame(1e20)), { ok: false, reason: 'invalid_duration' });

  const noopRemoveWrongKind = statuses.reduce(mutableRows, [
    { op: 'remove', targetKey: actorKey, targetKind: 'actor', effectId: 'food.warm', sourceKey: 's1' },
  ], makeFrame(5));
  assert.equal(noopRemoveWrongKind.ok, true);
  assert.deepEqual(noopRemoveWrongKind.changes, []);

  const applyThenRemove = statuses.reduce([], [
    validApply,
    { op: 'remove', targetKey: actorKey, targetKind: 'actor', effectId: 'actor.cloak_warmth', sourceKey: 's2' },
  ], makeFrame(5));
  assert.deepEqual(applyThenRemove.rows, []);
  assert.deepEqual(applyThenRemove.changes.map(c => c.operation), ['added', 'removed']);

  for (const [badRows, reason] of [
    ['nope', 'invalid_rows'],
    [[{ targetKey: actorKey, effectId: 'unknown', sourceKey: 's', stacks: 1, expiresAt: 5 }], 'unknown_effect'],
    [[{ targetKey: actorKey, effectId: 'actor.warmth', sourceKey: 's', stacks: 2, expiresAt: 5 }], 'invalid_row'],
    [[{ targetKey: actorKey, effectId: 'actor.warmth', sourceKey: 's', stacks: 0, expiresAt: 5 }], 'invalid_row'],
    [[{ targetKey: actorKey, effectId: 'actor.warmth', sourceKey: 's', stacks: 1.5, expiresAt: 5 }], 'invalid_row'],
    [[{ targetKey: actorKey, effectId: 'actor.warmth', sourceKey: 's', stacks: 1, expiresAt: null }], 'invalid_row'],
    [[{ targetKey: actorKey, effectId: 'actor.warmth', sourceKey: 's', stacks: 1, expiresAt: -1 }], 'invalid_row'],
    [[{ targetKey: actorKey, effectId: 'actor.cloak_warmth', sourceKey: 's', stacks: 1, expiresAt: 10 }], 'invalid_row'],
    [[{ targetKey: actorKey, effectId: 'actor.warmth', sourceKey: '', stacks: 1, expiresAt: 5 }], 'invalid_source'],
    [[{ targetKey: actorKey, effectId: 'actor.warmth', sourceKey: 's', stacks: 1, expiresAt: 5, extra: 1 }], 'invalid_row'],
    [[
      { targetKey: actorKey, effectId: 'actor.warmth', sourceKey: 's', stacks: 1, expiresAt: 5 },
      { targetKey: actorKey, effectId: 'actor.warmth', sourceKey: 's', stacks: 1, expiresAt: 9 },
    ], 'duplicate_row'],
  ]) {
    assert.deepEqual(statuses.validate(badRows), { ok: false, reason });
    assert.deepEqual(statuses.reduce(badRows, [], makeFrame(0)), { ok: false, reason });
  }

  const getterFrame = Object.defineProperty(makeFrame(1), 'gameSec', { enumerable: true, get() { return 1; } });
  const getterRow = Object.defineProperty({ targetKey: actorKey, effectId: 'actor.warmth', sourceKey: 's', stacks: 1, expiresAt: 5 }, 'stacks', { enumerable: true, get() { return 1; } });
  assert.deepEqual(statuses.validate([getterRow]), { ok: false, reason: 'invalid_row' });

  const cyclicFrame = makeFrame(1);
  cyclicFrame.self = cyclicFrame;
  for (const badFrame of [null, {}, { gameSec: -1 }, { gameSec: NaN }, { gameSec: Infinity }, { gameSec: 1, paused: 1 }, { gameSec: 1, fn() {} }, getterFrame, new Date(), cyclicFrame]) {
    assert.deepEqual(statuses.reduce([], [], badFrame), { ok: false, reason: 'invalid_frame' });
  }

  const nullProtoBad = Object.create(null);
  nullProtoBad.__proto__ = 1;
  for (const badSubject of [
    null,
    { key: actorKey, kind: 'actor', tags: [] },
    { key: actorKey, kind: 'actor', tags: [], values: { x: Infinity } },
    { key: actorKey, kind: 'actor', tags: [''], values: {} },
    { key: actorKey, kind: 'actor', tags: [], values: JSON.parse('{"__proto__":1}') },
    { key: actorKey, kind: 'actor', tags: [], values: nullProtoBad },
  ]) {
    assert.deepEqual(statuses.query(badSubject, [], makeFrame(0)), { ok: false, reason: 'invalid_subject' });
  }

  const mismatched = statuses.query(
    { key: itemKey, kind: 'item', tags: [], values: {} },
    [{ targetKey: itemKey, effectId: 'actor.warmth', sourceKey: 's', stacks: 1, expiresAt: 50 }],
    makeFrame(10)
  );
  assert.deepEqual(mismatched, { ok: false, reason: 'invalid_target_kind' });

  const huge = compileStatuses([
    { id: 'big.mul', targets: ['actor'], unit: 'permanent', policy: 'refresh', maxStacks: 1, modifiers: [{ field: 'x', op: 'mul', value: 1e200 }], tags: [] },
  ]);
  assert.deepEqual(huge.query(
    { key: actorKey, kind: 'actor', tags: [], values: { x: 2 } },
    [
      { targetKey: actorKey, effectId: 'big.mul', sourceKey: 's1', stacks: 1, expiresAt: null },
      { targetKey: actorKey, effectId: 'big.mul', sourceKey: 's2', stacks: 1, expiresAt: null },
    ],
    makeFrame(0)
  ), { ok: false, reason: 'numeric_overflow' });
});

test('snapshots and inputs share no mutable references, separators do not collide, and combat rows stay ephemeral', () => {
  const defs = [
    { id: 'combat.slowed_frost', targets: ['actor'], unit: 'permanent', policy: 'refresh', maxStacks: 1, modifiers: [{ field: 'speed', op: 'add', value: -3 }], tags: ['slowed'] },
    { id: 'b:c', targets: ['actor'], unit: 'permanent', policy: 'refresh', maxStacks: 1, modifiers: [], tags: [] },
    { id: 'c', targets: ['actor'], unit: 'permanent', policy: 'refresh', maxStacks: 1, modifiers: [], tags: [] },
  ];
  const statuses = compileStatuses(defs);
  defs[0].modifiers[0].value = -999;
  defs.push(makeDef({ id: 'injected' }));

  const collisionRows = [
    { targetKey: 'a', effectId: 'b:c', sourceKey: 'd', stacks: 1, expiresAt: null },
    { targetKey: 'a:b', effectId: 'c', sourceKey: 'd', stacks: 1, expiresAt: null },
  ];
  const validated = statuses.validate(collisionRows);
  assert.equal(Array.isArray(validated), true);
  assert.equal(validated.length, 2);
  assert.notEqual(validated, collisionRows);
  assert.notEqual(validated[0], collisionRows[0]);
  assert.ok(Object.isFrozen(validated) && Object.isFrozen(validated[0]));

  const revalidated = statuses.validate(validated);
  assert.notEqual(revalidated, validated);
  assert.notEqual(revalidated[0], validated[0]);
  collisionRows[0].sourceKey = 'mutated';
  assert.equal(validated[0].sourceKey, 'd');

  const proposal = {
    sessionId: 'enc1', commandId: 'cmd1', targetId: 'hero', skillId: 'rime',
    effectId: 'slowed_frost', kind: 'condition', amount: 3, stackPolicy: 'refresh',
    maxStacks: 1, duration: { unit: 'simMs', value: 500 },
  };
  const combat = advanceEffects(null, { mode: 'REALTIME', simMs: 100, round: 1, paused: false }, [proposal]);
  const persisted = statuses.validate([]);
  const heroKey = skey('w1', 'actor', 'hero');
  const ephemeral = combat.state.active.map(row => ({
    targetKey: heroKey,
    effectId: 'combat.' + row.effectId,
    sourceKey: 'combat:' + row.commandId,
    stacks: row.stacks,
    expiresAt: null,
  }));

  const projected = statuses.query(
    { key: heroKey, kind: 'actor', tags: [], values: { speed: 10 } },
    [...persisted, ...ephemeral],
    makeFrame(50, { simMs: 99999 })
  );
  assert.equal(projected.values.speed, 7);
  assert.deepEqual(projected.tags, ['slowed']);
  assert.equal(projected.active[0].expiresAt, null);
  assert.ok(Object.isFrozen(projected) && Object.isFrozen(projected.values) && Object.isFrozen(projected.tags) && Object.isFrozen(projected.active));
  assert.deepEqual(persisted, []);

  const roundTripped = statuses.validate(cloneJson(validated));
  assert.deepEqual(roundTripped, validated);
});

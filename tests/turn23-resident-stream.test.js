/**
 * @file tests/turn23-resident-stream.test.js
 * Verification suite for Turn 23 WP-23U (`src/network/routes/ResidentStream.js`):
 * - Single named export (`createResidentStream`) and static hygiene
 *   (zero second clock/timers/randomness, zero `RegionDeltaStore` private fields,
 *   zero spaced middle dots or emoji)
 * - Startup validation and insufficient/excessive `limits` rejection
 * - Host `publish(tick, rows)` canonicalization, silent frames, ring pruning,
 *   tombstone resurrection protection, and strict input rejection
 * - Per-peer visibility filtering without phantom public watermark gaps
 * - Reference exemplar: leave subscription, return, lost page, recruitment removal
 * - All 8 lifecycle flags (`gap`, `pruned`, `missing_page`, `tombstone`,
 *   `duplicate`, `out_of_order`, `epoch_mismatch`, `rebuild`)
 * - Multi-chunk snapshot packing, pinning across concurrent publishes,
 *   out-of-order reassembly, atomic swap, and tamper rejection
 * - Bounded delta coalescing and single-tick diff splitting
 * - Optional `RegionDeltaStore.readContinuity` integration with zero private access
 * - Role isolation, `maxPeers` eviction, `reset(scope)`, `dispose()`, and
 *   multi-cycle deterministic convergence
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as ResidentStream from '../src/network/routes/ResidentStream.js';
import { createResidentStream } from '../src/network/routes/ResidentStream.js';
import { readResidentPage } from '../src/network/routes/ResidentProtocol.js';
import {
  computeCanonicalStateHash,
  deserializeWirePacket,
  serializeWirePacket,
} from '../src/network/WireProtocol.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';
import {
  createActorId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STREAM_SOURCE_PATH = path.resolve(__dirname, '../src/network/routes/ResidentStream.js');

const WORLD_A = createWorldId({ deterministicSeed: 't23u_world_alpha' });
const WORLD_B = createWorldId({ deterministicSeed: 't23u_world_beta' });
const ROOM_A = createRoomId({ deterministicSeed: 't23u_room_alpha' });
const ROOM_B = createRoomId({ deterministicSeed: 't23u_room_beta' });
const PEER_A = createPeerId({ deterministicSeed: 't23u_peer_alpha' });
const PEER_B = createPeerId({ deterministicSeed: 't23u_peer_beta' });
const PEER_C = createPeerId({ deterministicSeed: 't23u_peer_gamma' });
const ACTOR_A = createActorId({ deterministicSeed: 't23u_actor_alpha' });
const PASS_A = createPassportId({ deterministicSeed: 't23u_pass_alpha' });
const PROF_A = createProfileId({ deterministicSeed: 't23u_prof_alpha' });

const EPOCH_1 = 'epoch_t23u_0001';
const EPOCH_2 = 'epoch_t23u_0002';

function makeScope(overrides = {}) {
  const regionOverrides = overrides.regionKey || {};
  const worldId = overrides.worldId ?? WORLD_A;
  return {
    worldId,
    roomId: overrides.roomId ?? ROOM_A,
    epoch: overrides.epoch ?? EPOCH_1,
    regionKey: {
      worldId: regionOverrides.worldId ?? worldId,
      domainId: regionOverrides.domainId ?? 0,
      floorId: regionOverrides.floorId ?? 0,
      regionId: regionOverrides.regionId ?? 'market_square',
    },
  };
}

function makeRow(npcId = 'npc_baker', overrides = {}) {
  return {
    npcId,
    status: 'active',
    position: { x: 1.5, y: 0, z: -2.25 },
    actions: ['talk', 'trade'],
    revision: 1,
    ...overrides,
  };
}

function stateDigest(scope, rows) {
  return computeCanonicalStateHash({
    rows,
    scope,
    v: 1,
  });
}

function wireRoundTrip(page) {
  const decoded = deserializeWirePacket(serializeWirePacket(page));
  assert.equal(decoded.ok, true);
  return decoded.packet;
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
}

function pullAllPages(host, peer, startCursor, guest) {
  let cursor = startCursor;
  const pages = [];
  for (let guard = 0; guard < 200; guard += 1) {
    const res = host.page(peer, cursor);
    assert.equal(res.ok, true, `host.page failed at step ${guard}: ${res.reason}`);
    pages.push(res);
    const applied = guest.apply(wireRoundTrip(res.page));
    assert.equal(applied.ok, true, `guest.apply failed at step ${guard}: ${applied.reason}`);
    cursor = res.nextCursor;
    if (!res.hasMore) break;
  }
  return { pages, cursor };
}

test('exports only createResidentStream and contains zero clocks, timers, randomness, or private RegionDeltaStore access', () => {
  assert.deepEqual(Object.keys(ResidentStream), ['createResidentStream']);
  assert.equal(typeof createResidentStream, 'function');

  const raw = fs.readFileSync(STREAM_SOURCE_PATH, 'utf8');
  const code = stripComments(raw);

  const forbiddenPatterns = [
    /\bDate\b/,
    /\bperformance\b/,
    /\bhrtime\b/,
    /\bsetTimeout\b/,
    /\bsetInterval\b/,
    /\bsetImmediate\b/,
    /\bclearTimeout\b/,
    /\bclearInterval\b/,
    /\brequestAnimationFrame\b/,
    /\bqueueMicrotask\b/,
    /\bMath\.random\b/,
    /\bcrypto\b/,
    /\bconsole\./,
    /\b_regions\b/,
    /\b_subscriptionsByPeer\b/,
    /\b_passportByPeer\b/,
    /\b_ackedCommandSeqByPeer\b/,
    /\b_worldRevision\b/,
    /\b_nextFrameSeq\b/,
    /\b_nextOpSeq\b/,
    /\b_nextSubSeq\b/,
    /\b_checkpointsByRegion\b/,
    /\b_nowMs\b/,
    /\bensureRegion\b/,
    /\s\u00b7|\u00b7\s/,
    /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u,
  ];
  for (const pattern of forbiddenPatterns) {
    assert.equal(pattern.test(raw), false, `ResidentStream.js matched forbidden pattern: ${pattern}`);
    assert.equal(pattern.test(code), false, `ResidentStream.js code matched forbidden pattern: ${pattern}`);
  }

  const stream = createResidentStream({ scope: makeScope() });
  assert.equal(Object.isFrozen(stream), true);
  assert.deepEqual(Object.keys(stream).sort(), [
    'apply',
    'dispose',
    'page',
    'publish',
    'reset',
    'state',
  ]);
  const initial = stream.state();
  assert.equal(initial.mode, 'idle');
  assert.equal(initial.ready, false);
  assert.equal(initial.needsSnapshot, true);
  assert.equal(initial.revision, 0);
  assert.equal(initial.tick, 0);
  assert.equal(initial.count, 0);
  assert.equal(Object.isFrozen(initial), true);
  assert.equal(Object.isFrozen(initial.limits), true);
});

test('startup rejects invalid options, scope, limits, insufficient budgets, getters, and async hooks', () => {
  const expectThrowReason = (fn, expectedReasons, label) => {
    const allowed = Array.isArray(expectedReasons) ? expectedReasons : [expectedReasons];
    assert.throws(
      fn,
      (err) =>
        err instanceof Error &&
        err.code === 'ERR_INVALID_RESIDENT_STREAM_CONFIG' &&
        allowed.includes(err.reason),
      `Expected config rejection (${allowed.join('|')}) for ${label}`
    );
  };

  for (const bad of [undefined, null, 0, 'x', [], true, new Date(), new Map()]) {
    expectThrowReason(() => createResidentStream(bad), 'invalid_options', `options=${String(bad)}`);
  }
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), extra: 1 }),
    'unknown_option',
    'unknown option'
  );
  expectThrowReason(() => createResidentStream({}), 'missing_scope', 'missing scope');

  let getterCalled = 0;
  const optWithGetter = {
    get scope() {
      getterCalled += 1;
      return makeScope();
    },
  };
  expectThrowReason(() => createResidentStream(optWithGetter), 'accessor_property', 'option getter');
  assert.equal(getterCalled, 0);

  const scopeWithGetter = makeScope();
  Object.defineProperty(scopeWithGetter, 'epoch', {
    enumerable: true,
    get() {
      getterCalled += 1;
      return EPOCH_1;
    },
  });
  expectThrowReason(
    () => createResidentStream({ scope: scopeWithGetter }),
    'accessor_property',
    'scope getter'
  );
  assert.equal(getterCalled, 0);

  const rkWithGetter = makeScope();
  Object.defineProperty(rkWithGetter.regionKey, 'regionId', {
    enumerable: true,
    get() {
      getterCalled += 1;
      return 'market';
    },
  });
  expectThrowReason(
    () => createResidentStream({ scope: rkWithGetter }),
    'accessor_property',
    'regionKey getter'
  );
  assert.equal(getterCalled, 0);

  const optProto = Object.defineProperty({ scope: makeScope() }, '__proto__', {
    value: {},
    enumerable: true,
  });
  expectThrowReason(() => createResidentStream(optProto), 'dangerous_property', '__proto__ option');

  const optSym = { scope: makeScope(), [Symbol('k')]: 1 };
  expectThrowReason(() => createResidentStream(optSym), 'invalid_field_key', 'symbol option');

  const optNonEnum = Object.defineProperty({ scope: makeScope() }, 'limits', {
    value: {},
    enumerable: false,
  });
  expectThrowReason(
    () => createResidentStream(optNonEnum),
    'non_enumerable_property',
    'non-enumerable option'
  );

  // Invalid scope values
  expectThrowReason(
    () => createResidentStream({ scope: { ...makeScope(), epoch: 1 } }),
    'invalid_epoch',
    'numeric epoch'
  );
  expectThrowReason(
    () =>
      createResidentStream({
        scope: {
          ...makeScope(),
          regionKey: { worldId: WORLD_B, domainId: 0, floorId: 0, regionId: 'market' },
        },
      }),
    'cross_world_region',
    'cross-world regionKey'
  );

  // Invalid and insufficient limits
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: null }),
    'invalid_limits',
    'null limits'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: [] }),
    'invalid_limits',
    'array limits'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: { nope: 1 } }),
    'invalid_limits',
    'unknown limit'
  );
  for (const key of [
    'maxRows',
    'maxRemoved',
    'maxBytes',
    'maxChunks',
    'maxHistory',
    'maxHistoryBytes',
    'maxBacklog',
    'maxResidents',
    'maxTombstones',
    'maxPeers',
  ]) {
    expectThrowReason(
      () => createResidentStream({ scope: makeScope(), limits: { [key]: 0 } }),
      'insufficient_limits',
      `${key}=0`
    );
    expectThrowReason(
      () => createResidentStream({ scope: makeScope(), limits: { [key]: -5 } }),
      'insufficient_limits',
      `${key}=-5`
    );
    expectThrowReason(
      () => createResidentStream({ scope: makeScope(), limits: { [key]: '10' } }),
      'invalid_limits',
      `${key}='10'`
    );
    expectThrowReason(
      () => createResidentStream({ scope: makeScope(), limits: { [key]: 1.5 } }),
      'invalid_limits',
      `${key}=1.5`
    );
  }
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: { maxBytes: 128 } }),
    'insufficient_page_bytes',
    'maxBytes=128'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: { maxBytes: 300 } }),
    'insufficient_page_bytes',
    'maxBytes=300'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: { maxHistoryBytes: 128 } }),
    'insufficient_history_budget',
    'maxHistoryBytes=128'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: { maxRows: 257 } }),
    'limit_exceeds_budget',
    'maxRows=257'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: { maxRemoved: 257 } }),
    'limit_exceeds_budget',
    'maxRemoved=257'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: { maxBytes: 65537 } }),
    'limit_exceeds_budget',
    'maxBytes=65537'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: { maxChunks: 65 } }),
    'limit_exceeds_budget',
    'maxChunks=65'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: { maxHistory: 513 } }),
    'limit_exceeds_budget',
    'maxHistory=513'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), limits: { maxHistoryBytes: 262145 } }),
    'limit_exceeds_budget',
    'maxHistoryBytes=262145'
  );

  // Invalid visible
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), visible: true }),
    'invalid_visible',
    'visible boolean'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), visible: async () => true }),
    'async_visible_unsupported',
    'visible async'
  );
  expectThrowReason(
    () =>
      createResidentStream({
        scope: makeScope(),
        visible: function* gen() {
          yield true;
        },
      }),
    'async_visible_unsupported',
    'visible generator'
  );

  // Invalid regionStore
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), regionStore: null }),
    'invalid_region_store',
    'null regionStore'
  );
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), regionStore: {} }),
    'invalid_region_store',
    'missing readContinuity'
  );
  expectThrowReason(
    () =>
      createResidentStream({
        scope: makeScope(),
        regionStore: { async readContinuity() { return { ok: true, continuous: true }; } },
      }),
    'async_region_store_unsupported',
    'async readContinuity'
  );
  const storeGetter = Object.defineProperty({}, 'readContinuity', {
    enumerable: true,
    get() {
      getterCalled += 1;
      return () => ({ ok: true, continuous: true });
    },
  });
  expectThrowReason(
    () => createResidentStream({ scope: makeScope(), regionStore: storeGetter }),
    'invalid_region_store',
    'getter readContinuity'
  );
  assert.equal(getterCalled, 0);

  // Empty limits object succeeds with defaults
  const ok = createResidentStream({ scope: makeScope(), limits: {} });
  assert.equal(ok.state().limits.maxBytes, 65536);
  assert.equal(ok.state().limits.maxRows, 256);
});

test('host publish canonicalizes rows/actions, preserves silent frames, prunes ring, and rejects bad inputs atomically', () => {
  const scope = makeScope();
  const host = createResidentStream({
    scope,
    limits: { maxHistory: 2, maxResidents: 4, maxTombstones: 2 },
  });

  // Unsorted rows, unsorted actions, -0 coords
  const rawBaker = makeRow('npc_baker', {
    position: { x: -0, y: 1, z: -0 },
    actions: ['trade', 'talk'],
    revision: 2,
  });
  const rawAlch = makeRow('npc_alchemist', {
    actions: ['talk', 'recruit', 'fight'],
    revision: 1,
  });
  const pub1 = host.publish(-0, [rawBaker, rawAlch]);
  assert.equal(pub1.ok, true);
  assert.equal(pub1.changed, true);
  assert.equal(pub1.silent, false);
  assert.equal(pub1.revision, 1);
  assert.equal(pub1.tick, 0);
  assert.equal(pub1.entered, 2);
  assert.equal(pub1.updated, 0);
  assert.equal(pub1.removed, 0);
  assert.deepEqual(
    host.state().rows.map((r) => r.npcId),
    ['npc_alchemist', 'npc_baker']
  );
  assert.deepEqual(host.state().rows[0].actions, ['fight', 'recruit', 'talk']);
  assert.deepEqual(host.state().rows[1].actions, ['talk', 'trade']);
  assert.equal(Object.is(host.state().rows[1].position.x, 0), true);

  // Mutating caller input does not affect stored state
  rawBaker.position.x = 999;
  rawBaker.actions.push('fight');
  assert.equal(host.state().rows[1].position.x, 0);
  assert.deepEqual(host.state().rows[1].actions, ['talk', 'trade']);

  // Silent frame at higher tick: revision does not advance, history unchanged
  const pubSilent = host.publish(5, [
    makeRow('npc_alchemist', { actions: ['fight', 'recruit', 'talk'], revision: 1 }),
    makeRow('npc_baker', { position: { x: 0, y: 1, z: 0 }, actions: ['talk', 'trade'], revision: 2 }),
  ]);
  assert.equal(pubSilent.ok, true);
  assert.equal(pubSilent.changed, false);
  assert.equal(pubSilent.silent, true);
  assert.equal(pubSilent.revision, 1);
  assert.equal(pubSilent.tick, 5);
  assert.equal(host.state().historyCount, 1);

  // Tick regression rejected
  const regTick = host.publish(4, []);
  assert.equal(regTick.ok, false);
  assert.equal(regTick.reason, 'tick_regression');
  assert.ok(regTick.flags.includes('out_of_order'));
  assert.equal(host.state().revision, 1);
  assert.equal(host.state().count, 2);

  // Duplicate npcId rejected
  const dupRow = host.publish(6, [makeRow('npc_x'), makeRow('npc_x')]);
  assert.equal(dupRow.ok, false);
  assert.equal(dupRow.reason, 'duplicate_row');
  assert.equal(dupRow.npcId, 'npc_x');

  // Duplicate action rejected
  const dupAct = host.publish(6, [makeRow('npc_x', { actions: ['talk', 'talk'] })]);
  assert.equal(dupAct.ok, false);
  assert.equal(dupAct.reason, 'duplicate_action');

  // Too many residents rejected
  const tooMany = host.publish(6, [
    makeRow('npc_1'),
    makeRow('npc_2'),
    makeRow('npc_3'),
    makeRow('npc_4'),
    makeRow('npc_5'),
  ]);
  assert.equal(tooMany.ok, false);
  assert.equal(tooMany.reason, 'too_many_residents');

  // Sparse array, expando array, getter on array & row & position, forbidden private field, dangerous key
  const sparse = [makeRow('npc_1')];
  sparse.length = 2;
  assert.equal(host.publish(6, sparse).reason, 'sparse_array');

  const expando = [makeRow('npc_1')];
  expando.extra = 1;
  assert.equal(host.publish(6, expando).reason, 'invalid_rows');

  let hits = 0;
  const arrGetter = [];
  Object.defineProperty(arrGetter, 0, {
    enumerable: true,
    get() {
      hits += 1;
      return makeRow('npc_1');
    },
  });
  assert.equal(host.publish(6, arrGetter).reason, 'accessor_property');

  const rowGetter = makeRow('npc_1');
  Object.defineProperty(rowGetter, 'status', {
    enumerable: true,
    get() {
      hits += 1;
      return 'active';
    },
  });
  assert.equal(host.publish(6, [rowGetter]).reason, 'accessor_property');

  const posGetter = makeRow('npc_1');
  Object.defineProperty(posGetter.position, 'x', {
    enumerable: true,
    get() {
      hits += 1;
      return 1;
    },
  });
  assert.equal(host.publish(6, [posGetter]).reason, 'accessor_property');
  assert.equal(hits, 0);

  const privRow = { ...makeRow('npc_1'), passportId: PASS_A };
  assert.equal(host.publish(6, [privRow]).reason, 'forbidden_private_field');

  const affRow = { ...makeRow('npc_1'), affinity: 99 };
  assert.equal(host.publish(6, [affRow]).reason, 'forbidden_private_field');

  const protoRow = Object.defineProperty(makeRow('npc_1'), '__proto__', {
    value: {},
    enumerable: true,
  });
  assert.equal(host.publish(6, [protoRow]).reason, 'dangerous_property');

  const cycRow = makeRow('npc_1', { actions: ['trade', 'talk'] });
  cycRow.position = cycRow;
  assert.equal(host.publish(6, [cycRow]).reason, 'cyclic_input');

  // Row revision regression rejected atomically
  const rowRevReg = host.publish(6, [
    makeRow('npc_alchemist', { revision: 1 }),
    makeRow('npc_baker', { revision: 1 }), // was 2
  ]);
  assert.equal(rowRevReg.ok, false);
  assert.equal(rowRevReg.reason, 'row_revision_regression');
  assert.equal(rowRevReg.npcId, 'npc_baker');
  assert.equal(host.state().revision, 1);

  // Removal creates tombstone & pruning when history exceeds maxHistory=2
  const pub2 = host.publish(10, [makeRow('npc_alchemist', { revision: 2 })]); // removes npc_baker
  assert.equal(pub2.ok, true);
  assert.equal(pub2.revision, 2);
  assert.deepEqual(pub2.removedIds, ['npc_baker']);
  assert.ok(pub2.flags.includes('tombstone'));
  assert.equal(pub2.pruned, 0);

  // Tombstone resurrection rejected for same or lower row revision
  assert.equal(
    host.publish(11, [makeRow('npc_alchemist', { revision: 2 }), makeRow('npc_baker', { revision: 2 })])
      .reason,
    'tombstone_resurrection'
  );
  assert.equal(
    host.publish(11, [makeRow('npc_alchemist', { revision: 2 }), makeRow('npc_baker', { revision: 1 })])
      .reason,
    'tombstone_resurrection'
  );

  // Legitimate return with strictly higher row revision succeeds
  const pub3 = host.publish(12, [
    makeRow('npc_alchemist', { revision: 2 }),
    makeRow('npc_baker', { revision: 3, status: 'dead' }),
  ]);
  assert.equal(pub3.ok, true);
  assert.equal(pub3.revision, 3);
  assert.equal(pub3.pruned, 1); // history was 2, now 3 -> pruned 1
  assert.ok(pub3.flags.includes('pruned'));
  assert.equal(host.state().historyCount, 2);

  // Removing a dead resident permanently forbids resurrection even with higher revision
  const pub4 = host.publish(13, [makeRow('npc_alchemist', { revision: 2 })]);
  assert.equal(pub4.ok, true);
  assert.equal(
    host.publish(14, [makeRow('npc_alchemist', { revision: 2 }), makeRow('npc_baker', { revision: 99 })])
      .reason,
    'tombstone_resurrection'
  );
});

test('per-peer visibility filters hidden residents without advancing watermark or creating phantom gaps', () => {
  const scope = makeScope();
  let revealSecretToB = false;
  const host = createResidentStream({
    scope,
    limits: { maxHistory: 3, maxBacklog: 3 },
    visible: (peer, row) => {
      if (row.npcId === 'npc_secret') {
        const peerId = typeof peer === 'string' ? peer : peer.peerId;
        return peerId === PEER_A || revealSecretToB;
      }
      return true;
    },
  });
  const guestA = createResidentStream({ scope, limits: { maxHistory: 3, maxBacklog: 3 } });
  const guestB = createResidentStream({ scope, limits: { maxHistory: 3, maxBacklog: 3 } });

  // Publish 10 hidden-only updates before B ever joins
  for (let i = 1; i <= 10; i += 1) {
    assert.equal(
      host.publish(i, [makeRow('npc_secret', { revision: i, position: { x: i, y: 0, z: 0 } })]).ok,
      true
    );
  }
  const initB = host.page(PEER_B, null);
  assert.equal(initB.ok, true);
  assert.equal(initB.page.revision, 0); // does not leak 10 hidden host updates
  assert.deepEqual(initB.page.rows, []);
  assert.equal(guestB.apply(wireRoundTrip(initB.page)).ok, true);

  const initA = host.page(PEER_A, null);
  assert.equal(initA.ok, true);
  assert.equal(initA.page.revision, 1);
  assert.equal(initA.page.rows.length, 1);
  assert.notEqual(initA.page.digest, initB.page.digest);
  assert.equal(initA.page.digest, host.state().digest);
  assert.equal(guestA.apply(wireRoundTrip(initA.page)).ok, true);

  // Add public resident -> both advance
  assert.equal(
    host.publish(11, [
      makeRow('npc_public', { revision: 1 }),
      makeRow('npc_secret', { revision: 10, position: { x: 10, y: 0, z: 0 } }),
    ]).ok,
    true
  );
  const dB1 = host.page(PEER_B, initB.nextCursor);
  assert.equal(dB1.ok, true);
  assert.equal(dB1.kind, 'delta');
  assert.equal(dB1.page.base, 0);
  assert.equal(dB1.page.revision, 1);
  assert.deepEqual(
    dB1.page.rows.map((r) => r.npcId),
    ['npc_public']
  );
  assert.equal(guestB.apply(wireRoundTrip(dB1.page)).ok, true);

  // Now perform 15 hidden-only updates (> maxHistory=3 and > maxBacklog=3)
  for (let i = 1; i <= 15; i += 1) {
    assert.equal(
      host.publish(11 + i, [
        makeRow('npc_public', { revision: 1 }),
        makeRow('npc_secret', { revision: 10 + i, position: { x: 10 + i, y: 0, z: 0 } }),
      ]).ok,
      true
    );
  }
  // B's cursor is still 1; idle delta with zero revision bump and zero rebuild
  const idleB = host.page(PEER_B, dB1.nextCursor);
  assert.equal(idleB.ok, true);
  assert.equal(idleB.kind, 'delta');
  assert.equal(idleB.changed, false);
  assert.equal(idleB.silent, true);
  assert.equal(idleB.rebuild, false);
  assert.equal(idleB.page.revision, 1);

  // Public change produces contiguous 1 -> 2 delta for B (no gap, no rebuild)
  assert.equal(
    host.publish(30, [
      makeRow('npc_public', { revision: 2, position: { x: 5, y: 0, z: 5 } }),
      makeRow('npc_secret', { revision: 25, position: { x: 25, y: 0, z: 0 } }),
    ]).ok,
    true
  );
  const dB2 = host.page(PEER_B, dB1.nextCursor);
  assert.equal(dB2.ok, true);
  assert.equal(dB2.kind, 'delta');
  assert.equal(dB2.rebuild, false);
  assert.equal(dB2.page.base, 1);
  assert.equal(dB2.page.revision, 2);
  assert.equal(guestB.apply(wireRoundTrip(dB2.page)).ok, true);

  // A's delta ring was pruned after 15+ updates -> A gets snapshot rebuild
  const snapA = host.page(PEER_A, initA.nextCursor);
  assert.equal(snapA.ok, true);
  assert.equal(snapA.kind, 'snapshot');
  assert.equal(snapA.rebuild, true);
  assert.ok(snapA.flags.includes('pruned'));

  // Dynamic visibility toggle for B (enter -> occlude -> re-enter on later tick with same row rev)
  revealSecretToB = true;
  const enterB = host.page(PEER_B, dB2.nextCursor);
  assert.equal(enterB.ok, true);
  assert.equal(enterB.kind, 'delta');
  assert.deepEqual(
    enterB.page.rows.map((r) => r.npcId),
    ['npc_secret']
  );
  assert.equal(guestB.apply(wireRoundTrip(enterB.page)).ok, true);

  revealSecretToB = false;
  const hideB = host.page(PEER_B, enterB.nextCursor);
  assert.equal(hideB.ok, true);
  assert.equal(hideB.kind, 'delta');
  assert.deepEqual(hideB.page.removed, ['npc_secret']);
  assert.ok(hideB.flags.includes('tombstone'));
  assert.equal(guestB.apply(wireRoundTrip(hideB.page)).ok, true);

  // Advance tick silently, then reveal again -> re-entry with same row rev at higher tick succeeds
  host.publish(31, [
    makeRow('npc_public', { revision: 2, position: { x: 5, y: 0, z: 5 } }),
    makeRow('npc_secret', { revision: 25, position: { x: 25, y: 0, z: 0 } }),
  ]);
  revealSecretToB = true;
  const reenterB = host.page(PEER_B, hideB.nextCursor);
  assert.equal(reenterB.ok, true);
  assert.equal(reenterB.kind, 'delta');
  assert.deepEqual(
    reenterB.page.rows.map((r) => r.npcId),
    ['npc_secret']
  );
  const reenterApply = guestB.apply(wireRoundTrip(reenterB.page));
  assert.equal(reenterApply.ok, true);
  assert.equal(guestB.state().count, 2);

  // Verify removing npc_secret while hidden from B does not leak removal to B
  revealSecretToB = false;
  const hideB2 = host.page(PEER_B, reenterB.nextCursor);
  assert.equal(guestB.apply(wireRoundTrip(hideB2.page)).ok, true);
  host.publish(32, [makeRow('npc_public', { revision: 2, position: { x: 5, y: 0, z: 5 } })]);
  const afterDelB = host.page(PEER_B, hideB2.nextCursor);
  assert.equal(afterDelB.ok, true);
  assert.equal(afterDelB.changed, false);
  assert.deepEqual(afterDelB.page.removed, []);
});

test('reference exemplar: leave subscription, return, lost page, and recruitment deletion', () => {
  const scope = makeScope();
  const host = createResidentStream({ scope });
  const guest = createResidentStream({ scope });

  host.publish(1, [makeRow('npc_alpha', { revision: 1 }), makeRow('npc_recruit', { revision: 1 })]);
  const p0 = host.page({ peerId: PEER_A, actorId: ACTOR_A, subscribed: true, subscriptionId: 'sub_1' });
  assert.equal(p0.ok, true);
  assert.equal(p0.kind, 'snapshot');
  assert.equal(guest.apply(wireRoundTrip(p0.page)).ok, true);

  // Part 1: Drop page 1->2, receive page 2->3 (recruitment deletion) while subscribed
  host.publish(2, [
    makeRow('npc_alpha', { revision: 2, position: { x: 4, y: 0, z: 0 } }),
    makeRow('npc_recruit', { revision: 1 }),
  ]);
  const lost = host.page({ peerId: PEER_A, subscribed: true }, p0.nextCursor);
  assert.equal(lost.ok, true);

  host.publish(3, [makeRow('npc_alpha', { revision: 2, position: { x: 4, y: 0, z: 0 } })]);
  const delPage = host.page({ peerId: PEER_A, subscribed: true }, lost.nextCursor);
  assert.equal(delPage.ok, true);
  assert.deepEqual(delPage.page.removed, ['npc_recruit']);
  assert.ok(delPage.flags.includes('tombstone'));

  // Applying delPage after losing page 1->2 fails with sequence_gap, preserving [npc_alpha, npc_recruit]
  const gapRes = guest.apply(wireRoundTrip(delPage.page));
  assert.equal(gapRes.ok, false);
  assert.equal(gapRes.reason, 'sequence_gap');
  assert.ok(gapRes.flags.includes('gap'));
  assert.ok(gapRes.flags.includes('missing_page'));
  assert.ok(gapRes.flags.includes('rebuild'));
  assert.equal(gapRes.needsSnapshot, true);
  assert.deepEqual(
    guest.state().rows.map((r) => r.npcId),
    ['npc_alpha', 'npc_recruit']
  );

  // Part 2: Leave subscription (no data leaked)
  const unsub = host.page({ peerId: PEER_A, subscribed: false }, guest.state().cursor);
  assert.equal(unsub.ok, false);
  assert.equal(unsub.reason, 'not_subscribed');
  assert.equal(unsub.subscribed, false);
  assert.equal(unsub.rebuild, true);

  // Wrong regionKey also rejected without leaking
  const wrongReg = host.page({
    peerId: PEER_A,
    subscribed: true,
    regionKey: { worldId: WORLD_A, domainId: 0, floorId: 1, regionId: 'tavern_upstairs' },
  });
  assert.equal(wrongReg.ok, false);
  assert.equal(wrongReg.reason, 'subscription_region_mismatch');

  // While away, another resident arrives and moves
  host.publish(4, [
    makeRow('npc_alpha', { revision: 3, position: { x: 9, y: 0, z: 0 } }),
    makeRow('npc_guard', { revision: 1 }),
  ]);

  // Return to subscription with stale cursor -> forces snapshot rebuild with updated state
  const rejoin = host.page(
    { peerId: PEER_A, actorId: ACTOR_A, subscribed: true },
    { revision: p0.page.revision, digest: p0.page.digest }
  );
  assert.equal(rejoin.ok, true);
  assert.equal(rejoin.kind, 'snapshot');
  assert.equal(rejoin.rebuild, true);
  assert.equal(rejoin.reason, 'subscription_changed');
  assert.ok(rejoin.flags.includes('rebuild'));
  assert.ok(rejoin.flags.includes('subscription_changed'));

  const applied = guest.apply(wireRoundTrip(rejoin.page));
  assert.equal(applied.ok, true);
  assert.equal(applied.rebuild, true);
  assert.equal(applied.ready, true);
  assert.equal(applied.needsSnapshot, false);
  assert.deepEqual(applied.removedIds, ['npc_recruit']);
  assert.ok(applied.flags.includes('tombstone'));
  assert.deepEqual(
    guest.state().rows.map((r) => r.npcId),
    ['npc_alpha', 'npc_guard']
  );
  assert.equal(guest.state().digest, host.state().digest);

  // SubscriptionId change also triggers rebuild
  const subChange = host.page(
    { peerId: PEER_A, subscribed: true, subscriptionId: 'sub_2' },
    rejoin.nextCursor
  );
  assert.equal(subChange.ok, true);
  assert.equal(subChange.kind, 'snapshot');
  assert.equal(subChange.reason, 'subscription_changed');
});

test('multi-chunk snapshot packing, pinning across publishes, out-of-order reassembly, and tamper rejection', () => {
  const scope = makeScope();
  const limits = { maxRows: 2, maxRemoved: 4, maxChunks: 8, maxHistory: 8, maxBacklog: 8 };
  const host = createResidentStream({ scope, limits });
  const guest = createResidentStream({ scope, limits });

  const initialRows = [1, 2, 3, 4, 5].map((n) => makeRow(`npc_0${n}`, { revision: 1 }));
  host.publish(10, initialRows);

  // Fetch chunk 0
  const c0 = host.page(PEER_A, null);
  assert.equal(c0.ok, true);
  assert.equal(c0.kind, 'snapshot');
  assert.equal(c0.hasMore, true);
  assert.deepEqual(c0.page.chunk, { index: 0, total: 3 });
  assert.ok(c0.flags.includes('rebuild'));
  assert.ok(c0.flags.includes('missing_page'));

  // Concurrent publish on host while peer is mid-snapshot
  host.publish(11, [...initialRows, makeRow('npc_06', { revision: 1 })]);

  // Chunks 1 and 2 remain pinned to revision 1 / total 3 / original digest
  const c1 = host.page(PEER_A, c0.nextCursor);
  assert.equal(c1.ok, true);
  assert.equal(c1.page.revision, c0.page.revision);
  assert.equal(c1.page.digest, c0.page.digest);
  assert.deepEqual(c1.page.chunk, { index: 1, total: 3 });
  assert.equal(c1.hasMore, true);

  const c2 = host.page(PEER_A, c1.nextCursor);
  assert.equal(c2.ok, true);
  assert.equal(c2.page.revision, c0.page.revision);
  assert.equal(c2.page.digest, c0.page.digest);
  assert.deepEqual(c2.page.chunk, { index: 2, total: 3 });
  assert.equal(c2.hasMore, false);

  // Apply out of order: chunk 0, then chunk 2 (missing chunk 1), then duplicate chunk 0, then chunk 1
  const a0 = guest.apply(wireRoundTrip(c0.page));
  assert.equal(a0.ok, true);
  assert.equal(a0.applied, false);
  assert.equal(a0.staged, true);
  assert.equal(a0.complete, false);
  assert.deepEqual(a0.missingChunks, [1, 2]);
  assert.equal(guest.state().ready, false);
  assert.equal(guest.state().count, 0);

  const a2 = guest.apply(wireRoundTrip(c2.page));
  assert.equal(a2.ok, true);
  assert.equal(a2.applied, false);
  assert.equal(a2.staged, true);
  assert.deepEqual(a2.missingChunks, [1]);
  assert.ok(a2.flags.includes('missing_page'));
  assert.ok(a2.flags.includes('out_of_order'));
  assert.equal(guest.state().ready, false);

  // Duplicate chunk while staging is a no-op
  const a0Dup = guest.apply(wireRoundTrip(c0.page));
  assert.equal(a0Dup.ok, true);
  assert.equal(a0Dup.duplicate, true);
  assert.equal(a0Dup.applied, false);
  assert.ok(a0Dup.flags.includes('duplicate'));

  // Final chunk completes atomic swap
  const a1 = guest.apply(wireRoundTrip(c1.page));
  assert.equal(a1.ok, true);
  assert.equal(a1.applied, true);
  assert.equal(a1.complete, true);
  assert.equal(a1.ready, true);
  assert.equal(a1.rebuild, true);
  assert.equal(guest.state().count, 5);
  assert.equal(guest.state().pending, null);

  // Replay of chunk 0 after commit is duplicate no-op
  const a0LateDup = guest.apply(wireRoundTrip(c0.page));
  assert.equal(a0LateDup.ok, true);
  assert.equal(a0LateDup.duplicate, true);
  assert.equal(a0LateDup.applied, false);

  // Tampered replay of chunk 0 at same revision is rejected
  const tamperedC0 = wireRoundTrip(c0.page);
  tamperedC0.rows[0].position.x = 777;
  const tamperedLate = guest.apply(tamperedC0);
  assert.equal(tamperedLate.ok, false);
  assert.equal(tamperedLate.reason, 'conflicting_duplicate');
  assert.equal(guest.state().count, 5);

  // Follow-up delta catches up from pinned rev 1 to rev 2 (npc_06)
  const delta = host.page(PEER_A, c2.nextCursor);
  assert.equal(delta.ok, true);
  assert.equal(delta.kind, 'delta');
  assert.equal(delta.page.base, c0.page.revision);
  assert.deepEqual(
    delta.page.rows.map((r) => r.npcId),
    ['npc_06']
  );
  assert.equal(guest.apply(wireRoundTrip(delta.page)).ok, true);
  assert.equal(guest.state().count, 6);
  assert.equal(guest.state().digest, host.state().digest);

  // Requesting a chunk of an already-released/unknown snapshot restarts from chunk 0 with missing_page
  const staleChunkReq = host.page(PEER_A, {
    chunkIndex: 1,
    snapshotRevision: c0.page.revision,
    snapshotDigest: c0.page.digest,
  });
  assert.equal(staleChunkReq.ok, true);
  assert.equal(staleChunkReq.reason, 'missing_page');
  assert.ok(staleChunkReq.flags.includes('missing_page'));
  assert.ok(staleChunkReq.flags.includes('rebuild'));
  assert.deepEqual(staleChunkReq.page.chunk, { index: 0, total: 3 });

  // Byte-bounded chunking
  const byteHost = createResidentStream({
    scope,
    limits: { maxRows: 50, maxBytes: 750, maxChunks: 16 },
  });
  const byteGuest = createResidentStream({
    scope,
    limits: { maxRows: 50, maxBytes: 750, maxChunks: 16 },
  });
  byteHost.publish(1, initialRows);
  const { pages } = pullAllPages(byteHost, PEER_B, null, byteGuest);
  assert.ok(pages.length >= 2);
  for (const p of pages) {
    assert.ok(p.bytes <= 750, `chunk exceeded maxBytes: ${p.bytes}`);
  }
  assert.equal(byteGuest.state().count, 5);
  assert.equal(byteGuest.state().digest, byteHost.state().digest);

  // Exceeding maxChunks fails cleanly
  const tinyChunkHost = createResidentStream({
    scope,
    limits: { maxRows: 1, maxChunks: 2 },
  });
  tinyChunkHost.publish(1, [makeRow('npc_1'), makeRow('npc_2'), makeRow('npc_3')]);
  const tooManyChunks = tinyChunkHost.page(PEER_A, null);
  assert.equal(tooManyChunks.ok, false);
  assert.equal(tooManyChunks.reason, 'too_many_chunks');
});

test('tampered chunks, conflicting chunks, cross-chunk duplicates/unsorted, and oversized snapshots never mutate view', () => {
  const scope = makeScope();
  const host = createResidentStream({ scope, limits: { maxRows: 2, maxChunks: 4, maxResidents: 4 } });
  const guest = createResidentStream({ scope, limits: { maxRows: 2, maxChunks: 4, maxResidents: 4 } });

  // Seed guest with 1 valid resident
  host.publish(1, [makeRow('npc_seed', { revision: 1 })]);
  const seedPage = host.page(PEER_A, null);
  assert.equal(guest.apply(wireRoundTrip(seedPage.page)).ok, true);
  const baselineDigest = guest.state().digest;
  const baselineRev = guest.state().revision;

  const expectUnchanged = () => {
    assert.equal(guest.state().revision, baselineRev);
    assert.equal(guest.state().digest, baselineDigest);
    assert.deepEqual(
      guest.state().rows.map((r) => r.npcId),
      ['npc_seed']
    );
  };

  // Single snapshot tampered row
  const badSingle = wireRoundTrip(seedPage.page);
  badSingle.base = 5;
  badSingle.revision = 5;
  badSingle.rows[0].position.x = 42;
  assert.equal(guest.apply(badSingle).reason, 'digest_mismatch');
  expectUnchanged();

  // Stripped digest on snapshot
  const noDigestSnap = wireRoundTrip(seedPage.page);
  noDigestSnap.base = 5;
  noDigestSnap.revision = 5;
  delete noDigestSnap.digest;
  assert.equal(guest.apply(noDigestSnap).reason, 'missing_digest');
  expectUnchanged();

  // Multi-chunk tampered final digest
  const rA = readResidentPage({
    v: 1,
    scope,
    kind: 'snapshot',
    base: 0,
    revision: 0,
    tick: 0,
    rows: [makeRow('npc_a', { revision: 2 })],
    removed: [],
  }).page.rows[0];
  const rB = readResidentPage({
    v: 1,
    scope,
    kind: 'snapshot',
    base: 0,
    revision: 0,
    tick: 0,
    rows: [makeRow('npc_b', { revision: 2 })],
    removed: [],
  }).page.rows[0];
  const canonScope = guest.state().scope;
  const goodDigest = stateDigest(canonScope, [rA, rB]);

  const chunk0 = {
    v: 1,
    scope,
    kind: 'snapshot',
    base: 3,
    revision: 3,
    tick: 5,
    rows: [rA],
    removed: [],
    digest: goodDigest,
    chunk: { index: 0, total: 2 },
  };
  const badChunk1 = {
    v: 1,
    scope,
    kind: 'snapshot',
    base: 3,
    revision: 3,
    tick: 5,
    rows: [{ ...rB, position: { x: 99, y: 0, z: 0 } }],
    removed: [],
    digest: goodDigest,
    chunk: { index: 1, total: 2 },
  };
  assert.equal(guest.apply(chunk0).staged, true);
  assert.equal(guest.apply(badChunk1).reason, 'digest_mismatch');
  assert.equal(guest.state().pending, null);
  expectUnchanged();

  // Conflicting total
  assert.equal(guest.apply(chunk0).staged, true);
  assert.equal(
    guest.apply({ ...chunk0, chunk: { index: 1, total: 3 } }).reason,
    'conflicting_chunk'
  );
  assert.equal(guest.state().pending, null);
  expectUnchanged();

  // Conflicting digest
  assert.equal(guest.apply(chunk0).staged, true);
  assert.equal(
    guest.apply({ ...chunk0, chunk: { index: 1, total: 2 }, digest: 'f'.repeat(64) }).reason,
    'conflicting_chunk'
  );
  expectUnchanged();

  // Conflicting tick
  assert.equal(guest.apply(chunk0).staged, true);
  assert.equal(
    guest.apply({ ...chunk0, chunk: { index: 1, total: 2 }, tick: 99 }).reason,
    'conflicting_chunk'
  );
  expectUnchanged();

  // Conflicting duplicate chunk index
  assert.equal(guest.apply(chunk0).staged, true);
  assert.equal(guest.apply({ ...chunk0, rows: [rB] }).reason, 'conflicting_chunk');
  expectUnchanged();

  // Cross-chunk duplicate npcId
  const dupCrossDigest = stateDigest(canonScope, [rA, rA]);
  assert.equal(guest.apply({ ...chunk0, digest: dupCrossDigest }).staged, true);
  assert.equal(
    guest.apply({ ...chunk0, chunk: { index: 1, total: 2 }, digest: dupCrossDigest }).reason,
    'duplicate_row'
  );
  expectUnchanged();

  // Cross-chunk unsorted npcId
  const unsortDigest = stateDigest(canonScope, [rB, rA]);
  assert.equal(guest.apply({ ...chunk0, rows: [rB], digest: unsortDigest }).staged, true);
  assert.equal(
    guest.apply({ ...chunk0, chunk: { index: 1, total: 2 }, rows: [rA], digest: unsortDigest }).reason,
    'unsorted_rows'
  );
  expectUnchanged();

  // Total assembled rows exceeding maxResidents=4
  const rC = { ...rA, npcId: 'npc_c' };
  const rD = { ...rA, npcId: 'npc_d' };
  const rE = { ...rA, npcId: 'npc_e' };
  const bigDigest = stateDigest(canonScope, [rA, rB, rC, rD, rE]);
  assert.equal(
    guest.apply({ ...chunk0, revision: 4, base: 4, rows: [rA, rB], digest: bigDigest, chunk: { index: 0, total: 3 } }).staged,
    true
  );
  assert.equal(
    guest.apply({ ...chunk0, revision: 4, base: 4, rows: [rC, rD], digest: bigDigest, chunk: { index: 1, total: 3 } }).staged,
    true
  );
  assert.equal(
    guest.apply({ ...chunk0, revision: 4, base: 4, rows: [rE], digest: bigDigest, chunk: { index: 2, total: 3 } }).reason,
    'too_many_residents'
  );
  expectUnchanged();

  // Delta missing baseDigest / digest / tampered baseDigest / tampered digest / unknown removed / row rev regression
  const noBaseDigest = {
    v: 1,
    scope,
    kind: 'delta',
    base: baselineRev,
    revision: baselineRev + 1,
    tick: 2,
    rows: [],
    removed: ['npc_seed'],
    digest: stateDigest(canonScope, []),
  };
  assert.equal(guest.apply(noBaseDigest).reason, 'missing_base_digest');
  expectUnchanged();

  assert.equal(
    guest.apply({ ...noBaseDigest, baseDigest: '0'.repeat(64) }).reason,
    'digest_mismatch'
  );
  expectUnchanged();

  assert.equal(
    guest.apply({ ...noBaseDigest, baseDigest: baselineDigest, digest: '1'.repeat(64) }).reason,
    'digest_mismatch'
  );
  expectUnchanged();

  const unknownRem = {
    v: 1,
    scope,
    kind: 'delta',
    base: baselineRev,
    revision: baselineRev + 1,
    tick: 2,
    rows: [],
    removed: ['npc_ghost'],
    baseDigest: baselineDigest,
    digest: baselineDigest,
  };
  assert.equal(guest.apply(unknownRem).reason, 'unknown_removed_resident');
  expectUnchanged();

  const rowRegDelta = {
    v: 1,
    scope,
    kind: 'delta',
    base: baselineRev,
    revision: baselineRev + 1,
    tick: 2,
    rows: [{ ...rA, npcId: 'npc_seed', revision: 0 }],
    removed: [],
    baseDigest: baselineDigest,
    digest: stateDigest(canonScope, [{ ...rA, npcId: 'npc_seed', revision: 0 }]),
  };
  assert.equal(guest.apply(rowRegDelta).reason, 'row_revision_regression');
  expectUnchanged();
});

test('pruning, backlog window, duplicates, out-of-order, clock regression, and cross-epoch/scope checks', () => {
  const scope = makeScope();
  // Test maxBacklog < maxHistory
  const backlogHost = createResidentStream({ scope, limits: { maxHistory: 10, maxBacklog: 2 } });
  backlogHost.publish(1, [makeRow('npc_a', { revision: 1 })]);
  const b0 = backlogHost.page(PEER_A, null);
  backlogHost.publish(2, [makeRow('npc_a', { revision: 2 })]);
  backlogHost.publish(3, [makeRow('npc_a', { revision: 3 })]);
  backlogHost.publish(4, [makeRow('npc_a', { revision: 4 })]); // 3 behind > maxBacklog=2
  const bRes = backlogHost.page(PEER_A, b0.nextCursor);
  assert.equal(bRes.ok, true);
  assert.equal(bRes.kind, 'snapshot');
  assert.equal(bRes.reason, 'backlog_exceeded');
  assert.ok(bRes.flags.includes('pruned'));
  assert.ok(bRes.flags.includes('backlog_exceeded'));
  assert.ok(bRes.flags.includes('rebuild'));

  // Test future cursor revision (sequence_gap on host)
  const aheadRes = backlogHost.page(PEER_A, {
    revision: 99999,
    digest: bRes.page.digest,
  });
  assert.equal(aheadRes.ok, true);
  assert.equal(aheadRes.kind, 'snapshot');
  assert.equal(aheadRes.reason, 'sequence_gap');
  assert.ok(aheadRes.flags.includes('gap'));
  assert.equal(aheadRes.page.revision, bRes.page.revision); // host counter not spoofed

  // Test tampered cursor digest
  const badCursorDigest = backlogHost.page(PEER_A, {
    revision: bRes.page.revision,
    digest: 'e'.repeat(64),
  });
  assert.equal(badCursorDigest.ok, true);
  assert.equal(badCursorDigest.kind, 'snapshot');
  assert.equal(badCursorDigest.reason, 'digest_mismatch');

  // Test cold guest rejecting delta
  const coldGuest = createResidentStream({ scope });
  const delta12 = backlogHost.page(PEER_B, null);
  backlogHost.publish(5, [makeRow('npc_a', { revision: 5 })]);
  const dAfter = backlogHost.page(PEER_B, delta12.nextCursor);
  assert.equal(coldGuest.apply(wireRoundTrip(dAfter.page)).reason, 'sequence_gap');

  const emptyHost = createResidentStream({ scope });
  const e0 = emptyHost.page(PEER_A, null);
  emptyHost.publish(1, [makeRow('npc_a', { revision: 1 })]);
  const e1 = emptyHost.page(PEER_A, e0.nextCursor);
  assert.equal(coldGuest.apply(wireRoundTrip(e1.page)).reason, 'missing_snapshot');

  // Test duplicate, out-of-order, clock regression not resurrecting deleted resident
  const guest = createResidentStream({ scope });
  assert.equal(guest.apply(wireRoundTrip(e0.page)).ok, true);
  assert.equal(guest.apply(wireRoundTrip(e1.page)).ok, true);
  const dupDelta = guest.apply(wireRoundTrip(e1.page));
  assert.equal(dupDelta.ok, true);
  assert.equal(dupDelta.duplicate, true);
  assert.equal(dupDelta.applied, false);
  assert.ok(dupDelta.flags.includes('duplicate'));

  // Remove npc_a at tick 10
  emptyHost.publish(10, []);
  const e2 = emptyHost.page(PEER_A, e1.nextCursor);
  assert.equal(guest.apply(wireRoundTrip(e2.page)).ok, true);
  assert.equal(guest.state().count, 0);

  // Stale snapshot (revision < viewRevision) -> out_of_order
  const staleSnap = {
    v: 1,
    scope,
    kind: 'snapshot',
    base: 0,
    revision: 0,
    tick: 12,
    rows: [],
    removed: [],
    digest: stateDigest(guest.state().scope, []),
  };
  const staleRes = guest.apply(staleSnap);
  assert.equal(staleRes.ok, false);
  assert.equal(staleRes.reason, 'out_of_order');

  // Clock regression snapshot containing deleted npc_a -> tick_regression + tombstone, never resurrects
  const rA = e1.page.rows[0];
  const regSnap = {
    v: 1,
    scope,
    kind: 'snapshot',
    base: 3,
    revision: 3,
    tick: 9, // < 10
    rows: [rA],
    removed: [],
    digest: stateDigest(guest.state().scope, [rA]),
  };
  const regRes = guest.apply(regSnap);
  assert.equal(regRes.ok, false);
  assert.equal(regRes.reason, 'tick_regression');
  assert.ok(regRes.flags.includes('out_of_order'));
  assert.ok(regRes.flags.includes('tombstone'));
  assert.equal(guest.state().count, 0);

  // Same-tick tombstone resurrection delta -> tombstone_resurrection
  const sameTickResurrect = {
    v: 1,
    scope,
    kind: 'delta',
    base: 2,
    revision: 3,
    tick: 10,
    rows: [rA],
    removed: [],
    baseDigest: guest.state().digest,
    digest: stateDigest(guest.state().scope, [rA]),
  };
  const resErr = guest.apply(sameTickResurrect);
  assert.equal(resErr.ok, false);
  assert.equal(resErr.reason, 'tombstone_resurrection');
  assert.equal(guest.state().count, 0);

  // Cross-epoch / cross-world / cross-room / cross-region rejection on apply() and page()
  const scopeVariants = [
    { label: 'epoch', scope: makeScope({ epoch: EPOCH_2 }), reason: 'epoch_mismatch' },
    { label: 'world', scope: makeScope({ worldId: WORLD_B }), reason: 'world_mismatch' },
    { label: 'room', scope: makeScope({ roomId: ROOM_B }), reason: 'room_mismatch' },
    { label: 'region', scope: makeScope({ regionKey: { regionId: 'docks' } }), reason: 'region_mismatch' },
    { label: 'floor', scope: makeScope({ regionKey: { floorId: -1 } }), reason: 'region_mismatch' },
    { label: 'domain', scope: makeScope({ regionKey: { domainId: 2 } }), reason: 'region_mismatch' },
  ];
  for (const variant of scopeVariants) {
    const crossPage = {
      v: 1,
      scope: variant.scope,
      kind: 'snapshot',
      base: 9,
      revision: 9,
      tick: 99,
      rows: [],
      removed: [],
      digest: 'a'.repeat(64),
    };
    const appRes = guest.apply(crossPage);
    assert.equal(appRes.ok, false, `expected apply rejection for ${variant.label}`);
    assert.equal(appRes.reason, variant.reason);
    assert.ok(appRes.flags.includes('epoch_mismatch'));
    assert.ok(appRes.flags.includes('rebuild'));

    const pageRes = emptyHost.page(PEER_A, { scope: variant.scope });
    assert.equal(pageRes.ok, false, `expected page rejection for ${variant.label}`);
    assert.equal(pageRes.reason, variant.reason);
    assert.ok(pageRes.flags.includes('epoch_mismatch'));
  }

  // Unsorted rows on apply() rejected with out_of_order
  const rZ = { ...rA, npcId: 'npc_z' };
  const unsortApply = guest.apply({
    v: 1,
    scope,
    kind: 'snapshot',
    base: 5,
    revision: 5,
    tick: 20,
    rows: [rZ, rA],
    removed: [],
    digest: stateDigest(guest.state().scope, [rZ, rA]),
  });
  assert.equal(unsortApply.ok, false);
  assert.equal(unsortApply.reason, 'unsorted_rows');
  assert.ok(unsortApply.flags.includes('out_of_order'));

  // Reset to new epoch allows clean restart
  const badReset = guest.reset({ nope: 1 });
  assert.equal(badReset.ok, false);
  assert.equal(guest.state().scope.epoch, EPOCH_1);

  const newScope = makeScope({ epoch: EPOCH_2 });
  const resetRes = guest.reset(newScope);
  assert.equal(resetRes.ok, true);
  assert.equal(resetRes.generation, 2);
  assert.equal(resetRes.ready, false);
  assert.equal(resetRes.rebuild, true);
  assert.equal(guest.state().scope.epoch, EPOCH_2);
});

test('bounded delta coalescing, cancel-out insert+remove, and single-tick diff splitting', () => {
  const scope = makeScope();
  const host = createResidentStream({ scope, limits: { maxRows: 2, maxRemoved: 2, maxHistory: 16 } });
  const guest = createResidentStream({ scope, limits: { maxRows: 2, maxRemoved: 2, maxHistory: 16 } });

  const init = host.page(PEER_A, null);
  assert.equal(guest.apply(wireRoundTrip(init.page)).ok, true);

  // 3 sequential adds coalesce into [A, B] (hasMore=true), then [C] (hasMore=false)
  host.publish(1, [makeRow('npc_a')]);
  host.publish(2, [makeRow('npc_a'), makeRow('npc_b')]);
  host.publish(3, [makeRow('npc_a'), makeRow('npc_b'), makeRow('npc_c')]);

  const d1 = host.page(PEER_A, init.nextCursor);
  assert.equal(d1.ok, true);
  assert.equal(d1.kind, 'delta');
  assert.equal(d1.hasMore, true);
  assert.equal(d1.page.hasMore, true);
  assert.deepEqual(
    d1.page.rows.map((r) => r.npcId),
    ['npc_a', 'npc_b']
  );
  assert.equal(guest.apply(wireRoundTrip(d1.page)).ok, true);

  const d2 = host.page(PEER_A, d1.nextCursor);
  assert.equal(d2.ok, true);
  assert.equal(d2.hasMore, false);
  assert.deepEqual(
    d2.page.rows.map((r) => r.npcId),
    ['npc_c']
  );
  assert.equal(guest.apply(wireRoundTrip(d2.page)).ok, true);

  // Insert temp then remove temp within coalesced window -> cancels out cleanly
  host.publish(4, [makeRow('npc_a'), makeRow('npc_b'), makeRow('npc_c'), makeRow('npc_temp')]);
  host.publish(5, [makeRow('npc_a'), makeRow('npc_b'), makeRow('npc_c')]);
  const dCancel = host.page(PEER_A, d2.nextCursor);
  assert.equal(dCancel.ok, true);
  assert.equal(dCancel.kind, 'delta');
  assert.deepEqual(dCancel.page.rows, []);
  assert.deepEqual(dCancel.page.removed, []);
  assert.equal(guest.apply(wireRoundTrip(dCancel.page)).ok, true);

  // Existing npc_a removed -> re-added -> removed within coalesced window -> stays in removed
  host.publish(6, [makeRow('npc_b'), makeRow('npc_c')]);
  host.publish(7, [makeRow('npc_a', { revision: 2 }), makeRow('npc_b'), makeRow('npc_c')]);
  host.publish(8, [makeRow('npc_b'), makeRow('npc_c')]);
  const dBounce = host.page(PEER_A, dCancel.nextCursor);
  assert.equal(dBounce.ok, true);
  assert.equal(dBounce.kind, 'delta');
  assert.deepEqual(dBounce.page.rows, []);
  assert.deepEqual(dBounce.page.removed, ['npc_a']);
  assert.equal(guest.apply(wireRoundTrip(dBounce.page)).ok, true);

  // Single publish adding 5 rows splits into bounded delta pages (2, 2, 1)
  host.publish(9, [
    makeRow('npc_b'),
    makeRow('npc_c'),
    makeRow('npc_d'),
    makeRow('npc_e'),
    makeRow('npc_f'),
    makeRow('npc_g'),
    makeRow('npc_h'),
  ]);
  const { pages } = pullAllPages(host, PEER_A, dBounce.nextCursor, guest);
  assert.equal(pages.length, 3);
  assert.deepEqual(
    pages.map((p) => [p.kind, p.page.rows.length, p.hasMore]),
    [
      ['delta', 2, true],
      ['delta', 2, true],
      ['delta', 1, false],
    ]
  );
  assert.equal(guest.state().digest, host.state().digest);
  assert.equal(guest.state().count, 7);
});

test('optional regionStore uses only public readContinuity and keeps resident watermark independent', () => {
  const scope = makeScope();
  const realStore = new RegionDeltaStore({
    worldId: WORLD_A,
    maxPatchesPerRegion: 2,
    nowMs: () => 1700000000000,
  });

  // Wrap a public-only facade in a Proxy that throws on any property access or
  // descriptor inspection outside `readContinuity` and `then` (thenable check).
  const privateTouches = [];
  const facade = {
    readContinuity(regionKey, anchor) {
      return realStore.readContinuity(regionKey, anchor);
    },
  };
  const guardedStore = new Proxy(facade, {
    get(target, prop, receiver) {
      if (prop !== 'readContinuity' && prop !== 'then') {
        privateTouches.push(String(prop));
        throw new Error(`Forbidden RegionDeltaStore access: ${String(prop)}`);
      }
      return Reflect.get(target, prop, receiver);
    },
    getOwnPropertyDescriptor(target, prop) {
      if (prop !== 'readContinuity' && prop !== 'then') {
        privateTouches.push(String(prop));
        throw new Error(`Forbidden RegionDeltaStore descriptor read: ${String(prop)}`);
      }
      return Reflect.getOwnPropertyDescriptor(target, prop);
    },
  });

  const host = createResidentStream({ scope, regionStore: guardedStore });
  host.publish(1, [makeRow('npc_a')]);
  const p0 = host.page(PEER_A, null);

  // Cold region (not in store) -> rebuild with missing_region_evidence, no ensureRegion side effect
  const cold = host.page(PEER_A, {
    ...p0.nextCursor,
    regionAnchor: { epoch: 0, revision: 0, stateHash: 'deadbeef' },
  });
  assert.equal(cold.ok, true);
  assert.equal(cold.kind, 'snapshot');
  assert.equal(cold.rebuild, true);
  assert.equal(cold.reason, 'missing_region_evidence');
  assert.equal(cold.regionContinuity.continuous, false);
  assert.deepEqual(privateTouches, []);
  // Verify region was still NOT allocated in realStore
  assert.equal(
    realStore.readContinuity(scope.regionKey, { epoch: 0, revision: 0, stateHash: 'x' }).reason,
    'missing_region_evidence'
  );

  // Advance RegionDeltaStore revisions independently (3 ops -> prunes rev 0->1 because maxPatches=2)
  const reg = realStore.ensureRegion(scope.regionKey, { epoch: 1 });
  const hash0 = reg.stateHash;
  const patch1 = realStore.appendOperation(scope.regionKey, {
    kind: 'world.flag.set',
    entityId: 'flag_f1',
    gameSeconds: 10,
    actorId: ACTOR_A,
    payload: { value: true },
  });
  const patch2 = realStore.appendOperation(scope.regionKey, {
    kind: 'world.flag.set',
    entityId: 'flag_f2',
    gameSeconds: 11,
    actorId: ACTOR_A,
    payload: { value: true },
  });
  const patch3 = realStore.appendOperation(scope.regionKey, {
    kind: 'world.flag.set',
    entityId: 'flag_f3',
    gameSeconds: 12,
    actorId: ACTOR_A,
    payload: { value: true },
  });

  // Resident stream watermark stayed at 1 despite RegionDeltaStore reaching revision 3
  assert.equal(host.state().revision, 1);

  // Valid anchor -> delta allowed
  host.publish(2, [makeRow('npc_a', { revision: 2 })]);
  const contOk = host.page(PEER_A, {
    ...cold.nextCursor,
    regionAnchor: { epoch: 1, revision: patch2.toRevision, stateHash: patch2.resultHash },
  });
  assert.equal(contOk.ok, true);
  assert.equal(contOk.kind, 'delta');
  assert.equal(contOk.regionContinuity.continuous, true);
  assert.equal(contOk.regionContinuity.revision, patch3.toRevision);

  // Compacted anchor -> snapshot rebuild flagged pruned
  const contPruned = host.page(PEER_A, {
    ...cold.nextCursor,
    regionAnchor: { epoch: 1, revision: 0, stateHash: hash0 },
  });
  assert.equal(contPruned.ok, true);
  assert.equal(contPruned.kind, 'snapshot');
  assert.equal(contPruned.rebuild, true);
  assert.equal(contPruned.reason, 'compacted_log_gap');
  assert.ok(contPruned.flags.includes('pruned'));

  // Hash mismatch -> snapshot rebuild
  const contMismatch = host.page(PEER_A, {
    ...cold.nextCursor,
    regionAnchor: { epoch: 1, revision: patch3.toRevision, stateHash: 'wrong_hash' },
  });
  assert.equal(contMismatch.ok, true);
  assert.equal(contMismatch.kind, 'snapshot');
  assert.equal(contMismatch.reason, 'anchor_hash_mismatch');
  assert.ok(contMismatch.flags.includes('digest_mismatch'));

  // Stale epoch -> rejected with stale_epoch + epoch_mismatch
  const contStale = host.page(PEER_A, {
    ...cold.nextCursor,
    regionAnchor: { epoch: 0, revision: patch1.toRevision, stateHash: patch1.resultHash },
  });
  assert.equal(contStale.ok, false);
  assert.equal(contStale.reason, 'stale_epoch');
  assert.ok(contStale.flags.includes('epoch_mismatch'));

  assert.deepEqual(privateTouches, []);

  // Direct RegionDeltaStore instance also works without facade
  const directHost = createResidentStream({ scope, regionStore: realStore });
  directHost.publish(1, [makeRow('npc_a')]);
  const dp0 = directHost.page(PEER_A, null);
  const dp1 = directHost.page(PEER_A, {
    ...dp0.nextCursor,
    regionAnchor: { epoch: 1, revision: patch3.toRevision, stateHash: patch3.resultHash },
  });
  assert.equal(dp1.ok, true);
  assert.equal(dp1.kind, 'delta');
  assert.equal(dp1.regionContinuity.continuous, true);

  // regionAnchor without configured regionStore -> rejected
  const plainHost = createResidentStream({ scope });
  const noStore = plainHost.page(PEER_A, {
    regionAnchor: { epoch: 0, revision: 0, stateHash: 'abc' },
  });
  assert.equal(noStore.ok, false);
  assert.equal(noStore.reason, 'missing_region_store');

  // Async/throwing/invalid regionStore.readContinuity rejected safely
  const badStoreHost = createResidentStream({
    scope,
    regionStore: { readContinuity: () => Promise.resolve({ ok: true, continuous: true }) },
  });
  assert.equal(
    badStoreHost.page(PEER_A, { regionAnchor: { epoch: 0, revision: 0, stateHash: 'abc' } }).reason,
    'async_region_store_unsupported'
  );
});

test('role isolation, peer/cursor guards, re-entrancy, maxPeers eviction, visibility failure recovery, and dispose', () => {
  const scope = makeScope();
  const host = createResidentStream({ scope, limits: { maxPeers: 2 } });
  const guest = createResidentStream({ scope, limits: { maxPeers: 2 } });

  host.publish(1, [makeRow('npc_a')]);
  const p0 = host.page(PEER_A, null);

  // Host rejects apply(); guest rejects publish()/page()
  assert.equal(host.apply(wireRoundTrip(p0.page)).reason, 'role_conflict');
  assert.equal(guest.apply(wireRoundTrip(p0.page)).ok, true);
  assert.equal(guest.publish(2, []).reason, 'role_conflict');
  assert.equal(guest.page(PEER_A, null).reason, 'role_conflict');

  // Reset allows switching role
  assert.equal(guest.reset().ok, true);
  assert.equal(guest.publish(1, [makeRow('npc_a')]).ok, true);

  // Peer input rejection
  assert.equal(host.page(PASS_A).reason, 'invalid_peer_id');
  assert.equal(host.page(PROF_A).reason, 'invalid_peer_id');
  assert.equal(host.page('').reason, 'invalid_peer_id');
  assert.equal(host.page({ peerId: PEER_A, passportId: PASS_A }).reason, 'forbidden_identity_field');
  assert.equal(host.page({ peerId: PEER_A, token: 'secret' }).reason, 'forbidden_identity_field');
  assert.equal(host.page({ peerId: PEER_A, actorId: 'port/x' }).reason, 'invalid_actor_id');
  assert.equal(host.page({ peerId: PEER_A, extra: 1 }).reason, 'unknown_field');
  assert.equal(host.page({ peerId: PEER_A, subscribed: 'yes' }).reason, 'invalid_peer');

  let hits = 0;
  const getterPeer = Object.defineProperty({ peerId: PEER_A }, 'subscribed', {
    enumerable: true,
    get() {
      hits += 1;
      return true;
    },
  });
  assert.equal(host.page(getterPeer).reason, 'accessor_property');
  const protoPeer = Object.defineProperty({ peerId: PEER_A }, '__proto__', {
    value: {},
    enumerable: true,
  });
  assert.equal(host.page(protoPeer).reason, 'dangerous_property');

  // Cursor input rejection
  assert.equal(host.page(PEER_A, 'bad').reason, 'invalid_cursor');
  assert.equal(host.page(PEER_A, []).reason, 'invalid_cursor');
  assert.equal(host.page(PEER_A, { unknown: 1 }).reason, 'unknown_cursor_field');
  assert.equal(host.page(PEER_A, { revision: -1 }).reason, 'invalid_cursor');
  assert.equal(host.page(PEER_A, { revision: '1' }).reason, 'invalid_cursor');
  assert.equal(host.page(PEER_A, { digest: 'not_hex' }).reason, 'invalid_cursor');
  assert.equal(host.page(PEER_A, { chunkIndex: 999 }).reason, 'invalid_cursor');
  assert.equal(host.page(PEER_A, { regionAnchor: { epoch: -1, revision: 0, stateHash: 'a' } }).reason, 'invalid_region_anchor');
  const getterCursor = Object.defineProperty({}, 'revision', {
    enumerable: true,
    get() {
      hits += 1;
      return 0;
    },
  });
  assert.equal(host.page(PEER_A, getterCursor).reason, 'accessor_property');
  assert.equal(hits, 0);

  // maxPeers=2 eviction: prefers unsubscribed, maintains monotonic peerRev on return
  const pB = host.page(PEER_B, null);
  assert.equal(pB.ok, true);
  assert.equal(host.state().peerCount, 2);
  host.page({ peerId: PEER_B, subscribed: false });
  const pC = host.page(PEER_C, null); // should evict unsubscribed PEER_B
  assert.equal(pC.ok, true);
  assert.equal(host.state().peerCount, 2);
  assert.ok(pC.page.revision > pB.page.revision);
  // PEER_A is still tracked and gets idle delta
  const pAStill = host.page(PEER_A, p0.nextCursor);
  assert.equal(pAStill.kind, 'delta');
  assert.equal(pAStill.changed, false);

  // Re-entrancy and visibility error recovery
  let failVis = false;
  let tryReenter = false;
  let reenterResults = [];
  const visHost = createResidentStream({
    scope,
    visible: () => {
      if (tryReenter) {
        reenterResults.push(visHost.publish(99, []).reason);
        reenterResults.push(visHost.page(PEER_A, null).reason);
        reenterResults.push(visHost.reset().reason);
        reenterResults.push(visHost.dispose().reason);
      }
      if (failVis) throw new Error('boom');
      return true;
    },
  });
  visHost.publish(1, [makeRow('npc_a')]);
  const v0 = visHost.page(PEER_A, null);
  assert.equal(v0.ok, true);

  tryReenter = true;
  visHost.publish(2, [makeRow('npc_a', { revision: 2 })]);
  assert.deepEqual(reenterResults, [
    'reentrant_call',
    'reentrant_call',
    'reentrant_call',
    'reentrant_call',
  ]);
  tryReenter = false;

  failVis = true;
  visHost.publish(3, [makeRow('npc_a', { revision: 3 })]);
  assert.equal(visHost.page(PEER_A, v0.nextCursor).reason, 'visibility_check_failed');
  failVis = false;
  const recovered = visHost.page(PEER_A, v0.nextCursor);
  assert.equal(recovered.ok, true);
  assert.equal(recovered.kind, 'snapshot');
  assert.equal(recovered.reason, 'visibility_check_failed');

  // Non-boolean visible return rejected safely
  const badVisHost = createResidentStream({ scope, visible: () => 'yes' });
  badVisHost.publish(1, [makeRow('npc_a')]);
  assert.equal(badVisHost.page(PEER_A, null).reason, 'visibility_check_failed');

  // reset rejects scope whose minimal page exceeds maxBytes without mutating state
  const tightHost = createResidentStream({ scope, limits: { maxBytes: 560 } });
  tightHost.publish(1, [makeRow('npc_a')]);
  const hugeScope = makeScope({
    epoch: 'e'.repeat(200),
    regionKey: { regionId: 'r'.repeat(120) },
  });
  assert.equal(tightHost.reset(hugeScope).reason, 'insufficient_page_bytes');
  assert.equal(tightHost.state().count, 1);

  // dispose is idempotent and clears all state
  const d1 = host.dispose();
  assert.equal(d1.ok, true);
  assert.equal(d1.disposed, true);
  assert.equal(d1.alreadyDisposed, false);
  const d2 = host.dispose();
  assert.equal(d2.ok, true);
  assert.equal(d2.alreadyDisposed, true);
  assert.equal(host.state().mode, 'disposed');
  assert.equal(host.state().count, 0);
  assert.equal(host.state().peerCount, 0);
  assert.equal(host.state().historyCount, 0);
  assert.equal(host.state().tombstoneCount, 0);
  assert.equal(host.publish(99, []).reason, 'disposed');
  assert.equal(host.page(PEER_A, null).reason, 'disposed');
  assert.equal(host.apply(p0.page).reason, 'disposed');
  assert.equal(host.reset().reason, 'disposed');
});

test('multi-cycle deterministic convergence across pruning, drops, resubscribes, and partial visibility', () => {
  const scope = makeScope();
  const limits = {
    maxRows: 3,
    maxRemoved: 3,
    maxHistory: 5,
    maxBacklog: 6,
    maxTombstones: 8,
    maxPeers: 4,
    maxChunks: 16,
  };
  const visible = (peer, row) => {
    const id = typeof peer === 'string' ? peer : peer.peerId;
    if (id === PEER_B && row.npcId.endsWith('_hidden')) return false;
    return true;
  };

  const host = createResidentStream({ scope, limits, visible });
  const guestA = createResidentStream({ scope, limits });
  const guestB = createResidentStream({ scope, limits });

  let cursorA = null;
  let cursorB = null;
  let rows = new Map();
  let revCounter = 1;
  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed;
  };

  for (let tick = 1; tick <= 80; tick += 1) {
    const op = nextRand() % 5;
    if (op === 0) {
      // Silent tick
    } else if (op === 1 || rows.size < 4) {
      const idx = nextRand() % 18;
      const suffix = idx % 3 === 0 ? '_hidden' : '';
      const npcId = `npc_${String(idx).padStart(2, '0')}${suffix}`;
      if (!rows.has(npcId)) {
        revCounter += 1;
        rows.set(npcId, makeRow(npcId, { revision: revCounter, position: { x: tick, y: 0, z: idx } }));
      }
    } else if (op === 2 || op === 3) {
      const keys = Array.from(rows.keys());
      const pick = keys[nextRand() % keys.length];
      const cur = rows.get(pick);
      revCounter += 1;
      rows.set(pick, {
        ...cur,
        revision: revCounter,
        position: { x: tick, y: 0, z: cur.position.z + 1 },
      });
    } else {
      const keys = Array.from(rows.keys());
      const pick = keys[nextRand() % keys.length];
      rows.delete(pick);
    }

    const pub = host.publish(tick, Array.from(rows.values()));
    assert.equal(pub.ok, true, `publish failed at tick ${tick}: ${pub.reason}`);
    assert.ok(host.state().historyCount <= limits.maxHistory);
    assert.ok(host.state().tombstoneCount <= limits.maxTombstones);
    assert.ok(host.state().peerCount <= limits.maxPeers);

    // Periodically unsubscribe B
    if (tick % 17 === 0) {
      host.page({ peerId: PEER_B, subscribed: false });
    }
    // Periodically drop a single delta for A
    if (tick % 11 === 0 && cursorA !== null) {
      host.page(PEER_A, cursorA); // dropped on wire; A keeps old cursor
    }
    // Sync A every 3 ticks, B every 9 ticks (crosses maxHistory=5 & maxBacklog=6 multiple times)
    if (tick % 3 === 0) {
      cursorA = pullAllPages(host, PEER_A, cursorA, guestA).cursor;
      assert.equal(guestA.state().digest, host.state().digest);
      assert.equal(guestA.state().count, host.state().count);
    }
    if (tick % 9 === 0) {
      cursorB = pullAllPages(host, PEER_B, cursorB, guestB).cursor;
      const expectedB = host.state().rows.filter((r) => !r.npcId.endsWith('_hidden'));
      assert.deepEqual(guestB.state().rows, expectedB);
      assert.equal(guestB.state().digest, stateDigest(guestB.state().scope, expectedB));
    }
  }

  // Final convergence check for both peers
  pullAllPages(host, PEER_A, cursorA, guestA);
  pullAllPages(host, PEER_B, cursorB, guestB);
  assert.deepEqual(guestA.state().rows, host.state().rows);
  const expectedB = host.state().rows.filter((r) => !r.npcId.endsWith('_hidden'));
  assert.deepEqual(guestB.state().rows, expectedB);
  assert.ok(guestA.state().tombstoneCount <= limits.maxTombstones);
  assert.ok(guestB.state().tombstoneCount <= limits.maxTombstones);
});

test('edge cases: maxHistoryBytes pruning, pinned snapshot eviction, row_exceeds_page_bytes, superseded pending snapshot, dead snapshot guard, and apply input traps', () => {
  const scope = makeScope();

  // maxHistoryBytes pruning (even though maxHistory=50)
  const hBytesHost = createResidentStream({
    scope,
    limits: { maxHistory: 50, maxHistoryBytes: 900, maxBacklog: 50 },
  });
  hBytesHost.publish(1, [makeRow('npc_a', { revision: 1 })]);
  const hb0 = hBytesHost.page(PEER_A, null);
  for (let i = 2; i <= 5; i += 1) {
    hBytesHost.publish(i, [makeRow('npc_a', { revision: i, position: { x: i, y: 0, z: 0 } })]);
  }
  const hbRes = hBytesHost.page(PEER_A, hb0.nextCursor);
  assert.equal(hbRes.ok, true);
  assert.equal(hbRes.kind, 'snapshot');
  assert.equal(hbRes.reason, 'history_pruned');
  assert.ok(hbRes.flags.includes('pruned'));

  // Pinned snapshot evicted when host advances past maxHistory mid-transfer
  const pinHost = createResidentStream({
    scope,
    limits: { maxRows: 1, maxHistory: 2, maxBacklog: 10, maxChunks: 8 },
  });
  pinHost.publish(1, [makeRow('npc_1'), makeRow('npc_2'), makeRow('npc_3')]);
  const pin0 = pinHost.page(PEER_A, null);
  assert.equal(pin0.page.chunk.total, 3);
  pinHost.publish(2, [makeRow('npc_1', { revision: 2 }), makeRow('npc_2'), makeRow('npc_3')]);
  pinHost.publish(3, [makeRow('npc_1', { revision: 3 }), makeRow('npc_2'), makeRow('npc_3')]);
  pinHost.publish(4, [makeRow('npc_1', { revision: 4 }), makeRow('npc_2'), makeRow('npc_3')]);
  const pin1 = pinHost.page(PEER_A, pin0.nextCursor);
  assert.equal(pin1.ok, true);
  assert.equal(pin1.kind, 'snapshot');
  assert.equal(pin1.reason, 'missing_page');
  assert.equal(pin1.page.chunk.index, 0);
  assert.ok(pin1.page.revision > pin0.page.revision);

  // Single row exceeding maxBytes -> row_exceeds_page_bytes
  const narrowHost = createResidentStream({
    scope,
    limits: { maxBytes: 540 },
  });
  const longId = `npc_${'a'.repeat(200)}`;
  assert.equal(narrowHost.publish(1, [makeRow(longId)]).ok, true);
  const narrowRes = narrowHost.page(PEER_A, null);
  assert.equal(narrowRes.ok, false);
  assert.equal(narrowRes.reason, 'row_exceeds_page_bytes');

  // Newer incomplete snapshot supersedes older incomplete snapshot
  const supHost = createResidentStream({ scope, limits: { maxRows: 1, maxChunks: 8 } });
  const supGuest = createResidentStream({ scope, limits: { maxRows: 1, maxChunks: 8 } });
  supHost.publish(1, [makeRow('npc_1'), makeRow('npc_2')]);
  const old0 = supHost.page(PEER_A, null);
  assert.equal(supGuest.apply(wireRoundTrip(old0.page)).staged, true);
  assert.equal(supGuest.state().pending.revision, 1);

  supHost.publish(2, [makeRow('npc_1', { revision: 2 }), makeRow('npc_2'), makeRow('npc_3')]);
  const new0 = supHost.page(PEER_A, { needsSnapshot: true });
  assert.equal(new0.page.chunk.total, 3);
  const supRes = supGuest.apply(wireRoundTrip(new0.page));
  assert.equal(supRes.ok, true);
  assert.equal(supRes.staged, true);
  assert.equal(supRes.rebuild, true);
  assert.equal(supGuest.state().pending.revision, new0.page.revision);
  assert.equal(supGuest.state().pending.total, 3);

  // Dead-resident resurrection blocked on guest via both delta and snapshot; silent idle tick delta
  const gHost = createResidentStream({ scope });
  const gGuest = createResidentStream({ scope });
  gHost.publish(1, [makeRow('npc_mortal', { status: 'dead', revision: 1 })]);
  const gp0 = gHost.page(PEER_A, null);
  assert.equal(gGuest.apply(wireRoundTrip(gp0.page)).ok, true);
  gHost.publish(2, []);
  const gp1 = gHost.page(PEER_A, gp0.nextCursor);
  assert.equal(gGuest.apply(wireRoundTrip(gp1.page)).ok, true);

  // Overlapping stale delta (base < viewRevision, revision >= viewRevision)
  const overlapDelta = wireRoundTrip(gp1.page);
  overlapDelta.revision = 3;
  const ovRes = gGuest.apply(overlapDelta);
  assert.equal(ovRes.ok, false);
  assert.equal(ovRes.reason, 'out_of_order');

  // Conflicting same-revision delta (same base/revision, different digest)
  const aliveRow = { ...gp0.page.rows[0], status: 'active', revision: 5 };
  const conflictSame = {
    v: 1,
    scope,
    kind: 'delta',
    base: 2,
    revision: 2,
    tick: 3,
    rows: [],
    removed: [],
    baseDigest: gGuest.state().digest,
    digest: '9'.repeat(64),
  };
  assert.equal(gGuest.apply(conflictSame).reason, 'conflicting_duplicate');

  // Silent idle delta advancing tick
  const idleAdv = {
    v: 1,
    scope,
    kind: 'delta',
    base: 2,
    revision: 2,
    tick: 5,
    rows: [],
    removed: [],
    baseDigest: gGuest.state().digest,
    digest: gGuest.state().digest,
    hasMore: false,
  };
  const idleRes = gGuest.apply(idleAdv);
  assert.equal(idleRes.ok, true);
  assert.equal(idleRes.silent, true);
  assert.equal(idleRes.duplicate, false);
  assert.equal(gGuest.state().tick, 5);

  // Resurrecting dead resident via delta or snapshot is blocked
  const deadDelta = {
    v: 1,
    scope,
    kind: 'delta',
    base: 2,
    revision: 3,
    tick: 6,
    rows: [aliveRow],
    removed: [],
    baseDigest: gGuest.state().digest,
    digest: stateDigest(gGuest.state().scope, [aliveRow]),
  };
  assert.equal(gGuest.apply(deadDelta).reason, 'tombstone_resurrection');

  const deadSnap = {
    v: 1,
    scope,
    kind: 'snapshot',
    base: 3,
    revision: 3,
    tick: 6,
    rows: [aliveRow],
    removed: [],
    digest: stateDigest(gGuest.state().scope, [aliveRow]),
  };
  assert.equal(gGuest.apply(deadSnap).reason, 'tombstone_resurrection');

  // apply() traps: getter (never invoked), __proto__, v:2, forbidden passportId, cycle
  let trapHits = 0;
  const getterPage = wireRoundTrip(gp1.page);
  Object.defineProperty(getterPage, 'tick', {
    enumerable: true,
    get() {
      trapHits += 1;
      return 9;
    },
  });
  assert.equal(gGuest.apply(getterPage).reason, 'accessor_property');
  assert.equal(trapHits, 0);

  const protoPage = Object.defineProperty(wireRoundTrip(gp1.page), '__proto__', {
    value: {},
    enumerable: true,
  });
  assert.equal(gGuest.apply(protoPage).reason, 'dangerous_property');

  assert.equal(gGuest.apply({ ...wireRoundTrip(gp1.page), v: 2 }).reason, 'unsupported_version');
  assert.equal(
    gGuest.apply({ ...wireRoundTrip(gp1.page), passportId: PASS_A }).reason,
    'forbidden_identity_field'
  );
  const cycPage = wireRoundTrip(gp1.page);
  cycPage.rows = [cycPage];
  assert.equal(gGuest.apply(cycPage).reason, 'cyclic_input');
  assert.equal(gGuest.state().revision, 2);
});

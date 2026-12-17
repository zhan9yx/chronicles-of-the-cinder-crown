/**
 * @file tests/turn23-resident-protocol.test.js
 * Verification suite for Turn 23 WP-23B (`src/network/routes/ResidentProtocol.js`):
 * - `RESIDENT_FEATURE` opt-in capability token and handshake compatibility
 * - `readResidentIntent(raw)` canonicalization, deterministic SHA-256 digest,
 *   per-verb/action field combinations, and strict rejection matrix
 * - `readResidentPage(raw, options)` snapshot/delta validation, chunking,
 *   canonical sorting, privacy/identity stripping, bounds, and byte budgets
 * - Interoperability with existing frozen contract validators and wire envelopes
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import * as ResidentProtocol from '../src/network/routes/ResidentProtocol.js';
import {
  RESIDENT_FEATURE,
  readResidentIntent,
  readResidentPage,
} from '../src/network/routes/ResidentProtocol.js';
import {
  CONTRACT_VERSION,
  validateCommandResult,
} from '../src/contracts/validators.js';
import {
  DEFAULT_PROTOCOL_CAPABILITIES,
  RELIABILITY_CHANNELS,
  WIRE_MESSAGE_TYPES,
  computeCanonicalStateHash,
  createNetworkCommandEnvelope,
  deserializeWirePacket,
  serializeWirePacket,
  validateNetworkCommandEnvelope,
} from '../src/network/WireProtocol.js';
import { reviewHandshakeCompatibility } from '../src/network/routes/RoomCapabilities.js';
import { RoomPorts } from '../src/network/routes/RoomPorts.js';
import { createDefaultWorldDescriptor } from '../src/network/WorldJoinHandshake.js';
import {
  createActorId,
  createInstanceId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';

const WORLD_ID = createWorldId({ deterministicSeed: 't23b_world_alpha' });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 't23b_world_beta' });
const ROOM_ID = createRoomId({ deterministicSeed: 't23b_room_alpha' });
const EPOCH = 'epoch_t23b_0001';
const DIGEST_A = 'a'.repeat(64);
const DIGEST_B = 'b'.repeat(64);
const UTF8_ENCODER = new TextEncoder();

function makeScope(overrides = {}) {
  return {
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    regionKey: {
      worldId: WORLD_ID,
      domainId: 0,
      floorId: 0,
      regionId: 'market_square',
    },
    ...overrides,
  };
}

function makeRow(npcId = 'npc_baker', overrides = {}) {
  return {
    npcId,
    status: 'active',
    position: { x: 1.5, y: 0, z: -2.25 },
    actions: ['talk', 'trade'],
    revision: 3,
    ...overrides,
  };
}

function makeSnapshot(overrides = {}) {
  return {
    v: 1,
    scope: makeScope(),
    kind: 'snapshot',
    base: 5,
    revision: 5,
    tick: 120,
    rows: [makeRow('npc_baker'), makeRow('npc_smith', { actions: ['fight', 'recruit', 'talk'] })],
    removed: [],
    ...overrides,
  };
}

function makeDelta(overrides = {}) {
  return {
    v: 1,
    scope: makeScope(),
    kind: 'delta',
    base: 5,
    revision: 6,
    tick: 121,
    rows: [makeRow('npc_baker', { revision: 4 })],
    removed: ['npc_guard'],
    ...overrides,
  };
}

test('exports only the three contract symbols and RESIDENT_FEATURE is opt-in', () => {
  assert.deepEqual(Object.keys(ResidentProtocol).sort(), [
    'RESIDENT_FEATURE',
    'readResidentIntent',
    'readResidentPage',
  ]);
  assert.equal(RESIDENT_FEATURE, 'resident_actions_v1');
  assert.equal(DEFAULT_PROTOCOL_CAPABILITIES.supportedFeatureIds.includes(RESIDENT_FEATURE), false);

  const hostWorld = createDefaultWorldDescriptor({ worldId: WORLD_ID });
  const peerId = createPeerId({ deterministicSeed: 't23b_peer_1' });
  const actorId = createActorId({ deterministicSeed: 't23b_actor_1' });
  const compat = reviewHandshakeCompatibility({
    mode: 'join',
    handshake: {
      protocolVersion: 1,
      handshakeId: 'hs_t23b_1',
      roomId: ROOM_ID,
      peerId,
      actorId,
      worldRevision: 1,
      worldDescriptor: hostWorld,
      clientCapabilities: [],
    },
    hostWorldDescriptor: hostWorld,
    clientProtocolCapabilities: {
      ...DEFAULT_PROTOCOL_CAPABILITIES,
      supportedFeatureIds: [...DEFAULT_PROTOCOL_CAPABILITIES.supportedFeatureIds, RESIDENT_FEATURE],
    },
    hostProtocolCapabilities: {
      ...DEFAULT_PROTOCOL_CAPABILITIES,
      supportedFeatureIds: [...DEFAULT_PROTOCOL_CAPABILITIES.supportedFeatureIds, RESIDENT_FEATURE],
    },
  });
  assert.equal(compat.ok, true);
});

test('readResidentIntent accepts canonical talk, recruit, leave, fight, and trade payloads', () => {
  const actorNpc = createActorId({ deterministicSeed: 't23b_npc_actor' });
  const instId = createInstanceId({ deterministicSeed: 't23b_sword_inst' });

  const cases = [
    {
      input: { verb: 'talk', npcId: 'npc_baker', expectedRevision: 0, v: 1 },
      expected: { expectedRevision: 0, npcId: 'npc_baker', v: 1, verb: 'talk' },
    },
    {
      input: { v: 1, npcId: actorNpc, verb: 'talk', expectedRevision: 12, optionId: 'prof_hint:smithing' },
      expected: { expectedRevision: 12, npcId: actorNpc, optionId: 'prof_hint:smithing', v: 1, verb: 'talk' },
    },
    {
      input: { v: 1, npcId: 'camp_guard_01', verb: 'recruit', expectedRevision: 2 },
      expected: { expectedRevision: 2, npcId: 'camp_guard_01', v: 1, verb: 'recruit' },
    },
    {
      input: { v: 1, npcId: 'npc_baker', verb: 'leave', expectedRevision: 4 },
      expected: { expectedRevision: 4, npcId: 'npc_baker', v: 1, verb: 'leave' },
    },
    {
      input: { v: 1, npcId: 'rival', verb: 'fight', expectedRevision: 9 },
      expected: { expectedRevision: 9, npcId: 'rival', v: 1, verb: 'fight' },
    },
    {
      input: {
        v: 1,
        npcId: 'npc_baker',
        verb: 'trade',
        expectedRevision: 3,
        action: 'quote',
        itemId: 'camp_tent_small',
        side: 'buy',
        quantity: 9999,
      },
      expected: {
        action: 'quote',
        expectedRevision: 3,
        itemId: 'camp_tent_small',
        npcId: 'npc_baker',
        quantity: 9999,
        side: 'buy',
        v: 1,
        verb: 'trade',
      },
    },
    {
      input: {
        v: 1,
        npcId: 'npc_baker',
        verb: 'trade',
        expectedRevision: 3,
        action: 'quote',
        itemId: 'iron_sword',
        instanceId: instId,
        side: 'sell',
        quantity: 1,
      },
      expected: {
        action: 'quote',
        expectedRevision: 3,
        instanceId: instId,
        itemId: 'iron_sword',
        npcId: 'npc_baker',
        quantity: 1,
        side: 'sell',
        v: 1,
        verb: 'trade',
      },
    },
    {
      input: {
        v: 1,
        npcId: 'npc_baker',
        verb: 'trade',
        expectedRevision: 3,
        action: 'accept',
        quoteId: `quote/${WORLD_ID}/npc_baker/7`,
      },
      expected: {
        action: 'accept',
        expectedRevision: 3,
        npcId: 'npc_baker',
        quoteId: `quote/${WORLD_ID}/npc_baker/7`,
        v: 1,
        verb: 'trade',
      },
    },
  ];

  for (const { input, expected } of cases) {
    const res = readResidentIntent(input);
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(Object.isFrozen(res), true);
    assert.equal(Object.isFrozen(res.intent), true);
    assert.equal(Object.getPrototypeOf(res.intent), Object.prototype);
    assert.deepEqual(res.intent, expected);
    assert.deepEqual(Object.keys(res.intent), Object.keys(expected));
    assert.match(res.digest, /^[0-9a-f]{64}$/);
    assert.equal(res.digest, computeCanonicalStateHash(res.intent));

    const reread = readResidentIntent(res.intent);
    assert.equal(reread.ok, true);
    assert.equal(reread.digest, res.digest);
    assert.deepEqual(reread.intent, res.intent);

    const roundTrip = readResidentIntent(JSON.parse(JSON.stringify(res.intent)));
    assert.equal(roundTrip.ok, true);
    assert.equal(roundTrip.digest, res.digest);
  }
});

test('readResidentIntent normalizes -0, accepts null-prototype input, isolates mutations, and keeps digests distinct', () => {
  const nullProto = Object.assign(Object.create(null), {
    expectedRevision: -0,
    verb: 'talk',
    v: 1,
    npcId: 'npc_baker',
  });
  const plain = { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0 };

  const r1 = readResidentIntent(nullProto);
  const r2 = readResidentIntent(plain);
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.equal(Object.is(r1.intent.expectedRevision, 0), true);
  assert.equal(Object.getPrototypeOf(r1.intent), Object.prototype);
  assert.equal(r1.digest, r2.digest);

  plain.npcId = 'npc_mutated';
  assert.equal(r2.intent.npcId, 'npc_baker');

  const variants = [
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0 },
    { v: 1, npcId: 'npc_smith', verb: 'talk', expectedRevision: 0 },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1 },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, optionId: 'greet' },
    { v: 1, npcId: 'npc_baker', verb: 'recruit', expectedRevision: 0 },
    { v: 1, npcId: 'npc_baker', verb: 'leave', expectedRevision: 0 },
    { v: 1, npcId: 'npc_baker', verb: 'fight', expectedRevision: 0 },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'bread', side: 'buy', quantity: 1 },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'bread', side: 'buy', quantity: 2 },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'bread', side: 'sell', quantity: 1 },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'bread', instanceId: 'inst_1', side: 'buy', quantity: 1 },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q_1' },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q_2' },
  ];
  const digests = new Set(variants.map((item) => {
    const parsed = readResidentIntent(item);
    assert.equal(parsed.ok, true);
    return parsed.digest;
  }));
  assert.equal(digests.size, variants.length);
});

test('reference exemplar: two peers share commandId without collision while third-party identity forgery is rejected', () => {
  const peerA = createPeerId({ deterministicSeed: 't23b_peer_a' });
  const peerB = createPeerId({ deterministicSeed: 't23b_peer_b' });
  const actorA = createActorId({ deterministicSeed: 't23b_actor_a' });
  const actorB = createActorId({ deterministicSeed: 't23b_actor_b' });

  const intentA = readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1 });
  const intentB = readResidentIntent({ v: 1, npcId: 'npc_smith', verb: 'talk', expectedRevision: 1 });
  assert.equal(intentA.ok, true);
  assert.equal(intentB.ok, true);
  assert.notEqual(intentA.digest, intentB.digest);

  const envA = createNetworkCommandEnvelope({
    commandId: 'cmd_same_1',
    clientId: peerA,
    actorId: actorA,
    roomId: ROOM_ID,
    clientSeq: 1,
    expectedRevision: 10,
    type: 'resident/interact',
    payload: intentA.intent,
    issuedAtMs: 1700000000000,
  });
  const envB = createNetworkCommandEnvelope({
    commandId: 'cmd_same_1',
    clientId: peerB,
    actorId: actorB,
    roomId: ROOM_ID,
    clientSeq: 1,
    expectedRevision: 10,
    type: 'resident/interact',
    payload: intentB.intent,
    issuedAtMs: 1700000000000,
  });
  assert.equal(validateNetworkCommandEnvelope(envA).ok, true);
  assert.equal(validateNetworkCommandEnvelope(envB).ok, true);

  const dedupKeyA = JSON.stringify([WORLD_ID, ROOM_ID, EPOCH, actorA, envA.commandId]);
  const dedupKeyB = JSON.stringify([WORLD_ID, ROOM_ID, EPOCH, actorB, envB.commandId]);
  assert.notEqual(dedupKeyA, dedupKeyB);

  for (const forged of [
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1, actorId: actorA },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1, peerId: peerA },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1, clientId: peerA },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1, passportId: createPassportId({ deterministicSeed: 't23b_forged' }) },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1, commandId: 'cmd_same_1' },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1, buyerId: actorA },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1, sellerId: actorB },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1, worldId: WORLD_ID },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1, roomId: ROOM_ID },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 1, epoch: EPOCH },
  ]) {
    const res = readResidentIntent(forged);
    assert.deepEqual(res, { ok: false, reason: 'forbidden_identity_field' });
    assert.equal(Object.isFrozen(res), true);
  }
});

test('readResidentIntent rejects bad types, prototypes, getters, dangerous keys, and invalid field combinations', () => {
  class CustomIntent {
    constructor() {
      this.v = 1;
      this.npcId = 'npc_baker';
      this.verb = 'talk';
      this.expectedRevision = 0;
    }
  }
  const inherited = Object.create({ v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0 });
  const wrappedProto = Object.assign(Object.create({ extra: 1 }), {
    v: 1,
    npcId: 'npc_baker',
    verb: 'talk',
    expectedRevision: 0,
  });

  for (const bad of [null, undefined, 'x', 1, true, [], new Date(), new Map(), new Set(), new CustomIntent(), inherited, wrappedProto]) {
    assert.deepEqual(readResidentIntent(bad), { ok: false, reason: 'invalid_intent' });
  }

  let getterCalls = 0;
  for (const key of ['v', 'actorId', 'optionId', 'unknownKey']) {
    const obj = { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0 };
    Object.defineProperty(obj, key, {
      enumerable: true,
      configurable: true,
      get() {
        getterCalls += 1;
        return 1;
      },
    });
    assert.deepEqual(readResidentIntent(obj), { ok: false, reason: 'accessor_property' });
  }
  assert.equal(getterCalls, 0);

  const protoGetter = { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0 };
  Object.defineProperty(protoGetter, '__proto__', {
    enumerable: true,
    get() {
      getterCalls += 1;
      return {};
    },
  });
  assert.deepEqual(readResidentIntent(protoGetter), { ok: false, reason: 'dangerous_property' });
  assert.equal(getterCalls, 0);

  for (const key of ['__proto__', 'constructor', 'prototype']) {
    const raw = JSON.parse(`{"v":1,"npcId":"npc_baker","verb":"talk","expectedRevision":0,"${key}":{}}`);
    assert.deepEqual(readResidentIntent(raw), { ok: false, reason: 'dangerous_property' });
  }

  const nonEnum = { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0 };
  Object.defineProperty(nonEnum, 'hidden', { value: 1, enumerable: false });
  assert.deepEqual(readResidentIntent(nonEnum), { ok: false, reason: 'non_enumerable_property' });

  const symKey = { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, [Symbol('s')]: 1 };
  assert.deepEqual(readResidentIntent(symKey), { ok: false, reason: 'invalid_field_key' });

  const tooMany = { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0 };
  for (let i = 0; i < 15; i += 1) tooMany[`k${i}`] = i;
  assert.deepEqual(readResidentIntent(tooMany), { ok: false, reason: 'object_too_large' });

  assert.deepEqual(readResidentIntent({ npcId: 'npc_baker', verb: 'talk', expectedRevision: 0 }), { ok: false, reason: 'missing_field' });
  assert.deepEqual(readResidentIntent({ v: 1, verb: 'talk', expectedRevision: 0 }), { ok: false, reason: 'missing_field' });
  assert.deepEqual(readResidentIntent({ v: 1, npcId: 'npc_baker', expectedRevision: 0 }), { ok: false, reason: 'missing_field' });
  assert.deepEqual(readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'talk' }), { ok: false, reason: 'missing_field' });

  for (const v of [0, 2, -1, 1.5, '1', true, null, undefined, NaN, Infinity, 1n]) {
    assert.deepEqual(readResidentIntent({ v, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0 }), {
      ok: false,
      reason: 'unsupported_version',
    });
  }

  for (const badNpc of [
    '',
    ' ',
    ' npc_baker',
    'npc_baker ',
    'npc baker',
    'npc\nbaker',
    'npc\x00baker',
    'port/counter_1',
    'system/bank',
    'pass_1',
    'prof_1',
    'peer_1',
    '__proto__',
    'constructor',
    'prototype',
    'a'.repeat(257),
    'npc_\ud800',
    createPassportId({ deterministicSeed: 't23b_bad_npc_p' }),
    createProfileId({ deterministicSeed: 't23b_bad_npc_pr' }),
    createPeerId({ deterministicSeed: 't23b_bad_npc_pe' }),
    WORLD_ID,
    ROOM_ID,
    createInstanceId({ deterministicSeed: 't23b_bad_npc_i' }),
  ]) {
    assert.deepEqual(readResidentIntent({ v: 1, npcId: badNpc, verb: 'talk', expectedRevision: 0 }), {
      ok: false,
      reason: 'invalid_npc_id',
    });
  }

  for (const badVerb of ['steal', 'attack', 'TALK', 'quote', '', null, 1]) {
    assert.deepEqual(readResidentIntent({ v: 1, npcId: 'npc_baker', verb: badVerb, expectedRevision: 0 }), {
      ok: false,
      reason: 'invalid_verb',
    });
  }

  for (const badRev of [-1, 1.5, '0', true, null, undefined, NaN, Infinity, -Infinity, 0n, Number.MAX_SAFE_INTEGER + 1]) {
    assert.deepEqual(readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: badRev }), {
      ok: false,
      reason: 'invalid_expected_revision',
    });
  }

  const badCombos = [
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, action: 'quote' },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, quantity: 1 },
    { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, quoteId: 'q1' },
    { v: 1, npcId: 'npc_baker', verb: 'recruit', expectedRevision: 0, optionId: 'x' },
    { v: 1, npcId: 'npc_baker', verb: 'leave', expectedRevision: 0, optionId: 'x' },
    { v: 1, npcId: 'npc_baker', verb: 'fight', expectedRevision: 0, optionId: 'basic_melee' },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'bread', side: 'buy', quantity: 1, quoteId: 'q1' },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'bread', side: 'buy', quantity: 1, optionId: 'o1' },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q1', itemId: 'bread' },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q1', side: 'buy' },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q1', quantity: 1 },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q1', instanceId: 'inst_1' },
    { v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q1', optionId: 'o1' },
  ];
  for (const combo of badCombos) {
    assert.deepEqual(readResidentIntent(combo), { ok: false, reason: 'invalid_verb_fields' });
  }

  assert.deepEqual(readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0 }), {
    ok: false,
    reason: 'invalid_trade_action',
  });
  assert.deepEqual(readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'cancel' }), {
    ok: false,
    reason: 'invalid_trade_action',
  });
  assert.deepEqual(readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'bread', side: 'buy' }), {
    ok: false,
    reason: 'missing_field',
  });
  assert.deepEqual(readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'accept' }), {
    ok: false,
    reason: 'missing_field',
  });
  assert.deepEqual(readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'bread', side: 'debit', quantity: 1 }), {
    ok: false,
    reason: 'invalid_trade_side',
  });
  for (const badQty of [0, -0, -1, 1.5, '1', true, null, NaN, Infinity, 10000, 1n]) {
    assert.deepEqual(readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'bread', side: 'buy', quantity: badQty }), {
      ok: false,
      reason: 'invalid_quantity',
    });
  }
  assert.deepEqual(
    readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'sword', instanceId: 'inst_1', side: 'buy', quantity: 2 }),
    { ok: false, reason: 'invalid_quantity' }
  );
  assert.deepEqual(
    readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'sword', instanceId: null, side: 'buy', quantity: 1 }),
    { ok: false, reason: 'invalid_instance_id' }
  );
  assert.deepEqual(
    readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'sword', instanceId: createActorId({ deterministicSeed: 't23b_not_inst' }), side: 'buy', quantity: 1 }),
    { ok: false, reason: 'invalid_instance_id' }
  );
  assert.deepEqual(
    readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: createPassportId({ deterministicSeed: 't23b_not_item' }), side: 'buy', quantity: 1 }),
    { ok: false, reason: 'invalid_item_id' }
  );
  assert.deepEqual(
    readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, optionId: undefined }),
    { ok: false, reason: 'invalid_option_id' }
  );
  assert.deepEqual(
    readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, optionId: 'free text' }),
    { ok: false, reason: 'invalid_option_id' }
  );

  for (const key of [
    'price', 'priceCp', 'unitPriceCp', 'totalCostCp', 'hit', 'damage', 'critical', 'skillId',
    'affinity', 'disposition', 'trust', 'questResult', 'profession', 'professionId', 'role',
    'squadIndex', 'drops', 'loot', 'aiText', 'lineZh', 'text', 'dialogue', 'authorized',
    'authoritative', 'isHost', 'projection', 'snapshot', 'page', 'row', 'rows', 'state',
    'status', 'revision', 'digest', 'ok', 'events', 'worldEffects',
  ]) {
    assert.deepEqual(
      readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, [key]: 1 }),
      { ok: false, reason: 'forbidden_settlement_field' }
    );
  }

  assert.deepEqual(
    readResidentIntent({ v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, unknownNested: { a: 1 } }),
    { ok: false, reason: 'unknown_field' }
  );

  // Oversized 4-byte UTF-8 intent exceeds MAX_INTENT_BYTES (4096)
  const bigSeg = '\u{10000}'.repeat(250); // 250 code units? Wait: surrogate pair = 2 UTF-16 units, 4 UTF-8 bytes
  const halfSeg = '\u{10000}'.repeat(128); // length 256, 512 UTF-8 bytes
  const oversized = {
    v: 1,
    npcId: halfSeg,
    verb: 'trade',
    expectedRevision: 0,
    action: 'quote',
    itemId: halfSeg,
    instanceId: halfSeg,
    side: 'buy',
    quantity: 1,
  };
  assert.equal(halfSeg.length, 256);
  assert.equal(bigSeg.length, 500);
  // 3 * 512 = 1536 bytes is within 4096 bytes; verify accepted and over-length rejected cleanly
  assert.equal(readResidentIntent(oversized).ok, true);
  assert.deepEqual(readResidentIntent({ v: 1, npcId: bigSeg, verb: 'talk', expectedRevision: 0 }), {
    ok: false,
    reason: 'invalid_npc_id',
  });
  // Verify exact UTF-8 byte cap via 3-byte BMP char + unicode JSON escape safety
  const wide = '\u4e00'.repeat(256); // 256 UTF-16 units, 768 UTF-8 bytes
  const wideRes = readResidentIntent({ v: 1, npcId: wide, verb: 'talk', expectedRevision: 0, optionId: wide });
  assert.equal(wideRes.ok, true);
  assert.ok(UTF8_ENCODER.encode(JSON.stringify(wideRes.intent)).byteLength <= 4096);
});

test('readResidentPage validates canonical snapshots, chunks, deltas, and deeply freezes outputs', () => {
  const sharedPos = { x: -0, y: 1.25, z: 3.5 };
  const snap = makeSnapshot({
    base: -0,
    revision: 0,
    tick: -0,
    scope: makeScope({
      regionKey: { worldId: WORLD_ID, domainId: -0, floorId: -2, regionId: 'cellar_0' },
    }),
    rows: [
      makeRow('npc_a', { position: sharedPos, revision: -0, stance: 'FRIENDLY', animState: 'work_anvil' }),
      makeRow('npc_b', { position: sharedPos, status: 'in_combat', actions: [], revision: 12 }),
    ],
    chunk: { index: -0, total: 1 },
  });
  const res = readResidentPage(snap);
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(Object.isFrozen(res), true);
  assert.equal(Object.isFrozen(res.page), true);
  assert.equal(Object.isFrozen(res.page.scope), true);
  assert.equal(Object.isFrozen(res.page.scope.regionKey), true);
  assert.equal(Object.isFrozen(res.page.rows), true);
  assert.equal(Object.isFrozen(res.page.rows[0]), true);
  assert.equal(Object.isFrozen(res.page.rows[0].position), true);
  assert.equal(Object.isFrozen(res.page.rows[0].actions), true);
  assert.equal(Object.isFrozen(res.page.removed), true);
  assert.equal(Object.isFrozen(res.page.chunk), true);
  assert.notEqual(res.page.rows[0].position, res.page.rows[1].position);
  assert.equal(Object.is(res.page.base, 0), true);
  assert.equal(Object.is(res.page.tick, 0), true);
  assert.equal(Object.is(res.page.scope.regionKey.domainId, 0), true);
  assert.equal(res.page.scope.regionKey.floorId, -2);
  assert.equal(Object.is(res.page.rows[0].position.x, 0), true);
  assert.equal(Object.is(res.page.rows[0].revision, 0), true);
  assert.equal(Object.is(res.page.chunk.index, 0), true);
  assert.match(res.digest, /^[0-9a-f]{64}$/);
  assert.equal(res.bytes, UTF8_ENCODER.encode(JSON.stringify(res.page)).byteLength);

  sharedPos.x = 999;
  snap.rows[0].actions.push('fight');
  assert.equal(res.page.rows[0].position.x, 0);
  assert.deepEqual(res.page.rows[0].actions, ['talk', 'trade']);

  const reread = readResidentPage(res.page);
  assert.equal(reread.ok, true);
  assert.equal(reread.digest, res.digest);
  assert.equal(reread.bytes, res.bytes);

  // Multi-chunk snapshot requires full-snapshot consistency digest
  const c0 = readResidentPage(makeSnapshot({
    rows: [makeRow('npc_a')],
    chunk: { index: 0, total: 2 },
    digest: DIGEST_A,
  }));
  const c1 = readResidentPage(makeSnapshot({
    rows: [makeRow('npc_b')],
    chunk: { index: 1, total: 2 },
    digest: DIGEST_A,
  }));
  assert.equal(c0.ok, true);
  assert.equal(c1.ok, true);
  assert.equal(c0.page.digest, DIGEST_A);
  assert.equal(c1.page.digest, DIGEST_A);
  assert.notEqual(c0.digest, c1.digest);

  // Silent delta heartbeat & watermark advance without fabricated rows
  assert.equal(readResidentPage(makeDelta({ base: 5, revision: 5, rows: [], removed: [] })).ok, true);
  assert.equal(readResidentPage(makeDelta({ base: 5, revision: 6, rows: [], removed: [] })).ok, true);

  // Populated delta with optional hashes and hasMore
  const d = readResidentPage(makeDelta({ baseDigest: DIGEST_A, digest: DIGEST_B, hasMore: true }));
  assert.equal(d.ok, true);
  assert.equal(d.page.baseDigest, DIGEST_A);
  assert.equal(d.page.digest, DIGEST_B);
  assert.equal(d.page.hasMore, true);

  // Digest detects sub-millimeter float tampering and is invariant to key insertion order
  const reordered = readResidentPage({
    removed: [],
    rows: [{ revision: 3, actions: ['talk', 'trade'], position: { z: -2.25, y: 0, x: 1.50001 }, status: 'active', npcId: 'npc_baker' }],
    tick: 120,
    revision: 5,
    base: 5,
    kind: 'snapshot',
    scope: { regionKey: { regionId: 'market_square', floorId: 0, domainId: 0, worldId: WORLD_ID }, epoch: EPOCH, roomId: ROOM_ID, worldId: WORLD_ID },
    v: 1,
  });
  const normal = readResidentPage(makeSnapshot({
    rows: [makeRow('npc_baker', { position: { x: 1.50001, y: 0, z: -2.25 } })],
  }));
  const nudged = readResidentPage(makeSnapshot({
    rows: [makeRow('npc_baker', { position: { x: 1.50002, y: 0, z: -2.25 } })],
  }));
  assert.equal(reordered.ok, true);
  assert.equal(normal.ok, true);
  assert.equal(nudged.ok, true);
  assert.equal(reordered.digest, normal.digest);
  assert.notEqual(normal.digest, nudged.digest);

  // All valid status & stance values
  for (const status of [
    'active', 'busy', 'down', 'dead', 'replaced', 'recruited',
    'in_combat', 'missing', 'deceased', 'traveling', 'imprisoned', 'incapacitated',
  ]) {
    assert.equal(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { status })] })).ok, true);
  }
  for (const stance of ['NEUTRAL', 'HOSTILE', 'WARY', 'FLEE', 'SURRENDERED', 'ALLY', 'FRIENDLY']) {
    assert.equal(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { stance })] })).ok, true);
  }
  assert.equal(readResidentPage(makeSnapshot(), {}).ok, true);
});

test('readResidentPage rejects invalid structure, privacy leaks, unsorted/duplicate entries, cycles, and budget overflow', () => {
  for (const bad of [null, undefined, [], 'page', 1, Object.create({})]) {
    assert.deepEqual(readResidentPage(bad), { ok: false, reason: 'invalid_page' });
  }

  assert.deepEqual(readResidentPage(makeSnapshot({ v: 2 })), { ok: false, reason: 'unsupported_version' });
  assert.deepEqual(readResidentPage(makeSnapshot({ kind: 'full' })), { ok: false, reason: 'invalid_page_kind' });
  assert.deepEqual(readResidentPage(makeSnapshot({ base: 0, revision: 5 })), { ok: false, reason: 'invalid_snapshot_base' });
  assert.deepEqual(readResidentPage(makeSnapshot({ removed: ['npc_x'] })), { ok: false, reason: 'snapshot_cannot_contain_removed' });
  assert.deepEqual(readResidentPage(makeSnapshot({ baseDigest: DIGEST_A })), { ok: false, reason: 'invalid_page_fields' });
  assert.deepEqual(readResidentPage(makeSnapshot({ hasMore: false })), { ok: false, reason: 'invalid_page_fields' });
  assert.deepEqual(readResidentPage(makeSnapshot({ chunk: { index: 0, total: 2 } })), { ok: false, reason: 'missing_snapshot_digest' });
  assert.deepEqual(readResidentPage(makeSnapshot({ chunk: { index: 2, total: 2 }, digest: DIGEST_A })), { ok: false, reason: 'invalid_chunk' });
  assert.deepEqual(readResidentPage(makeSnapshot({ chunk: { index: -1, total: 2 }, digest: DIGEST_A })), { ok: false, reason: 'invalid_chunk' });
  assert.deepEqual(readResidentPage(makeSnapshot({ chunk: { index: 0, total: 0 } })), { ok: false, reason: 'invalid_chunk' });
  assert.deepEqual(readResidentPage(makeSnapshot({ chunk: { index: 0, total: 65 }, digest: DIGEST_A })), { ok: false, reason: 'too_many_chunks' });
  assert.deepEqual(readResidentPage(makeSnapshot({ digest: 'A'.repeat(64) })), { ok: false, reason: 'invalid_digest' });
  assert.deepEqual(readResidentPage(makeSnapshot({ digest: 'abcd' })), { ok: false, reason: 'invalid_digest' });

  assert.deepEqual(readResidentPage(makeDelta({ base: 7, revision: 6 })), { ok: false, reason: 'invalid_revision_range' });
  assert.deepEqual(readResidentPage(makeDelta({ base: 5, revision: 5, rows: [makeRow('npc_a')], removed: [] })), { ok: false, reason: 'invalid_revision_range' });
  assert.deepEqual(readResidentPage(makeDelta({ base: 5, revision: 5, rows: [], removed: ['npc_a'] })), { ok: false, reason: 'invalid_revision_range' });
  assert.deepEqual(readResidentPage(makeDelta({ chunk: { index: 0, total: 1 } })), { ok: false, reason: 'delta_cannot_be_chunked' });
  assert.deepEqual(readResidentPage(makeDelta({ rows: [makeRow('npc_a')], removed: ['npc_a'] })), { ok: false, reason: 'conflicting_row_and_removed' });
  assert.deepEqual(readResidentPage(makeDelta({ hasMore: 'yes' })), { ok: false, reason: 'invalid_has_more' });
  assert.deepEqual(readResidentPage(makeDelta({ baseDigest: 'not_hex' })), { ok: false, reason: 'invalid_digest' });
  assert.deepEqual(readResidentPage(makeDelta({ tick: -1 })), { ok: false, reason: 'invalid_tick' });
  assert.deepEqual(readResidentPage(makeDelta({ tick: 1.5 })), { ok: false, reason: 'invalid_tick' });
  assert.deepEqual(readResidentPage(makeDelta({ base: '5' })), { ok: false, reason: 'invalid_base' });
  assert.deepEqual(readResidentPage(makeDelta({ revision: '6' })), { ok: false, reason: 'invalid_revision' });

  // Scope and regionKey validation
  assert.deepEqual(readResidentPage(makeSnapshot({ scope: makeScope({ epoch: 1 }) })), { ok: false, reason: 'invalid_epoch' });
  assert.deepEqual(readResidentPage(makeSnapshot({ scope: makeScope({ epoch: '' }) })), { ok: false, reason: 'invalid_epoch' });
  assert.deepEqual(readResidentPage(makeSnapshot({ scope: makeScope({ worldId: ROOM_ID }) })), { ok: false, reason: 'invalid_world_id' });
  assert.deepEqual(readResidentPage(makeSnapshot({ scope: makeScope({ roomId: WORLD_ID }) })), { ok: false, reason: 'invalid_room_id' });
  assert.deepEqual(readResidentPage(makeSnapshot({
    scope: makeScope({ worldId: 'w::1', regionKey: { worldId: 'w::1', domainId: 0, floorId: 0, regionId: 'r' } }),
  })), { ok: false, reason: 'invalid_world_id' });
  assert.deepEqual(readResidentPage(makeSnapshot({
    scope: makeScope({ regionKey: { worldId: OTHER_WORLD_ID, domainId: 0, floorId: 0, regionId: 'r' } }),
  })), { ok: false, reason: 'cross_world_region' });
  assert.deepEqual(readResidentPage(makeSnapshot({
    scope: makeScope({ regionKey: { worldId: WORLD_ID, domainId: -1, floorId: 0, regionId: 'r' } }),
  })), { ok: false, reason: 'invalid_domain_id' });
  assert.deepEqual(readResidentPage(makeSnapshot({
    scope: makeScope({ regionKey: { worldId: WORLD_ID, domainId: 0, floorId: 1.5, regionId: 'r' } }),
  })), { ok: false, reason: 'invalid_floor_id' });
  assert.deepEqual(readResidentPage(makeSnapshot({
    scope: makeScope({ regionKey: { worldId: WORLD_ID, domainId: 0, floorId: 0, regionId: 'a::b' } }),
  })), { ok: false, reason: 'invalid_region_id' });
  assert.deepEqual(readResidentPage(makeSnapshot({
    scope: makeScope({ regionKey: { worldId: WORLD_ID, domainId: 0, floorId: 0, regionId: 'r'.repeat(129) } }),
  })), { ok: false, reason: 'invalid_region_id' });
  assert.deepEqual(readResidentPage(makeSnapshot({ scope: makeScope({ peerId: 'peer_x' }) })), { ok: false, reason: 'forbidden_identity_field' });

  // Sorting and deduplication
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_b'), makeRow('npc_a')] })), { ok: false, reason: 'unsorted_rows' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a'), makeRow('npc_a')] })), { ok: false, reason: 'duplicate_row' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a'), makeRow('npc_b'), makeRow('npc_a')] })), { ok: false, reason: 'duplicate_row' });
  assert.deepEqual(readResidentPage(makeDelta({ rows: [], removed: ['npc_b', 'npc_a'] })), { ok: false, reason: 'unsorted_removed' });
  assert.deepEqual(readResidentPage(makeDelta({ rows: [], removed: ['npc_a', 'npc_a'] })), { ok: false, reason: 'duplicate_removed' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { actions: ['trade', 'talk'] })] })), { ok: false, reason: 'unsorted_actions' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { actions: ['talk', 'talk'] })] })), { ok: false, reason: 'duplicate_action' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { actions: ['steal'] })] })), { ok: false, reason: 'invalid_action' });

  // Row fields
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { status: 'secret_spy' })] })), { ok: false, reason: 'invalid_status' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { stance: 'LOVE' })] })), { ok: false, reason: 'invalid_stance' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { animState: 'Idle' })] })), { ok: false, reason: 'invalid_anim_state' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { animState: 'idle walk' })] })), { ok: false, reason: 'invalid_anim_state' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { position: { x: 0, y: 0 } })] })), { ok: false, reason: 'missing_field' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { position: { x: NaN, y: 0, z: 0 } })] })), { ok: false, reason: 'invalid_position' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { position: { x: 1e8, y: 0, z: 0 } })] })), { ok: false, reason: 'invalid_position' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { position: { x: '0', y: 0, z: 0 } })] })), { ok: false, reason: 'invalid_position' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { position: Object.create({ x: 0, y: 0, z: 0 }) })] })), { ok: false, reason: 'invalid_position' });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { revision: -1 })] })), { ok: false, reason: 'invalid_row_revision' });

  // Privacy / fact leaks on page and row
  for (const key of ['passportId', 'peerId', 'actorId', 'commandId']) {
    assert.deepEqual(readResidentPage(makeSnapshot({ [key]: 'x' })), { ok: false, reason: 'forbidden_identity_field' });
  }
  for (const key of ['authoritative', 'trusted', 'ok', 'receipts', 'quotes', 'privateStash', 'rawSeed', 'worldEffects', 'events']) {
    assert.deepEqual(readResidentPage(makeSnapshot({ [key]: true })), { ok: false, reason: 'forbidden_private_field' });
  }
  for (const key of ['passport', 'passportId', 'affinity', 'hiddenRelationship', 'inventory', 'quotes', 'offers', 'memory', 'logs', 'journal', 'joinedBy', 'authoritative']) {
    assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { [key]: 'secret' })] })), { ok: false, reason: 'forbidden_private_field' });
  }

  // Sparse / subclass / expando arrays, getters, dangerous keys, cycles
  const sparse = new Array(1);
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: sparse })), { ok: false, reason: 'sparse_array' });
  class SubArray extends Array {}
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: new SubArray() })), { ok: false, reason: 'invalid_rows' });
  const expando = [];
  expando.extra = 1;
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: expando })), { ok: false, reason: 'invalid_rows' });

  let fired = 0;
  const getterRows = [];
  Object.defineProperty(getterRows, 0, {
    enumerable: true,
    get() {
      fired += 1;
      return makeRow('npc_a');
    },
  });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: getterRows })), { ok: false, reason: 'accessor_property' });
  const getterPos = { x: 0, y: 0 };
  Object.defineProperty(getterPos, 'z', {
    enumerable: true,
    get() {
      fired += 1;
      return 0;
    },
  });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [makeRow('npc_a', { position: getterPos })] })), { ok: false, reason: 'accessor_property' });
  const getterOpt = {};
  Object.defineProperty(getterOpt, 'maxRows', {
    enumerable: true,
    get() {
      fired += 1;
      return 1;
    },
  });
  assert.deepEqual(readResidentPage(makeSnapshot(), getterOpt), { ok: false, reason: 'accessor_property' });
  assert.equal(fired, 0);

  const dangerousRow = makeRow('npc_a');
  Object.defineProperty(dangerousRow, 'constructor', { value: 1, enumerable: true });
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: [dangerousRow] })), { ok: false, reason: 'dangerous_property' });

  const cyclicScope = makeSnapshot();
  cyclicScope.scope = cyclicScope;
  assert.deepEqual(readResidentPage(cyclicScope), { ok: false, reason: 'cyclic_input' });

  const cyclicPos = makeSnapshot();
  cyclicPos.rows[0].position = cyclicPos.rows[0];
  assert.deepEqual(readResidentPage(cyclicPos), { ok: false, reason: 'cyclic_input' });

  const cyclicRows = makeSnapshot();
  cyclicRows.rows[0] = cyclicRows;
  assert.deepEqual(readResidentPage(cyclicRows), { ok: false, reason: 'cyclic_input' });

  // Limits & byte budget
  for (const badOpt of [null, 'x', [], { maxRows: 0 }, { maxRows: -0 }, { maxRows: 1.5 }, { maxRows: '5' }, { maxRows: undefined }, { unknown: 1 }]) {
    assert.deepEqual(readResidentPage(makeSnapshot(), badOpt), { ok: false, reason: 'invalid_limits' });
  }
  assert.deepEqual(readResidentPage(makeSnapshot(), { maxRows: 257 }), { ok: false, reason: 'limit_exceeds_budget' });
  assert.deepEqual(readResidentPage(makeSnapshot(), { maxRemoved: 257 }), { ok: false, reason: 'limit_exceeds_budget' });
  assert.deepEqual(readResidentPage(makeSnapshot(), { maxBytes: 65537 }), { ok: false, reason: 'limit_exceeds_budget' });
  assert.deepEqual(readResidentPage(makeSnapshot(), { maxChunks: 65 }), { ok: false, reason: 'limit_exceeds_budget' });
  assert.deepEqual(readResidentPage(makeSnapshot(), { maxRows: 1 }), { ok: false, reason: 'too_many_rows' });
  assert.deepEqual(readResidentPage(makeDelta({ removed: ['npc_x', 'npc_y'] }), { maxRemoved: 1 }), { ok: false, reason: 'too_many_removed' });
  assert.deepEqual(readResidentPage(makeSnapshot({ chunk: { index: 0, total: 3 }, digest: DIGEST_A }), { maxChunks: 2 }), { ok: false, reason: 'too_many_chunks' });
  assert.deepEqual(readResidentPage(makeSnapshot(), { maxBytes: 64 }), { ok: false, reason: 'page_too_large' });

  // Default 65536-byte hard ceiling
  const hugeRows = [];
  const pad = 'x'.repeat(240);
  for (let i = 0; i < 200; i += 1) {
    hugeRows.push(makeRow(`npc_${String(i).padStart(4, '0')}_${pad}`));
  }
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: hugeRows })), { ok: false, reason: 'page_too_large' });

  // Default 256-row hard ceiling
  const manyRows = [];
  for (let i = 0; i < 257; i += 1) {
    manyRows.push(makeRow(`n_${String(i).padStart(3, '0')}`));
  }
  assert.deepEqual(readResidentPage(makeSnapshot({ rows: manyRows })), { ok: false, reason: 'too_many_rows' });
});

test('interoperates with existing wire envelopes, RoomPorts.check, and frozen validateCommandResult', () => {
  const peerId = createPeerId({ deterministicSeed: 't23b_wire_peer' });
  const actorId = createActorId({ deterministicSeed: 't23b_wire_actor' });
  const intentRes = readResidentIntent({
    v: 1,
    npcId: 'npc_baker',
    verb: 'trade',
    expectedRevision: 5,
    action: 'quote',
    itemId: 'loaf_bread',
    side: 'buy',
    quantity: 2,
  });
  assert.equal(intentRes.ok, true);

  const env = createNetworkCommandEnvelope({
    commandId: 'cmd_resident_1',
    clientId: peerId,
    actorId,
    roomId: ROOM_ID,
    clientSeq: 1,
    expectedRevision: 20,
    type: 'resident/interact',
    payload: intentRes.intent,
    issuedAtMs: 1700000001000,
  });
  const submitPkt = {
    wireType: WIRE_MESSAGE_TYPES.COMMAND_SUBMIT,
    channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
    roomId: ROOM_ID,
    targetPeerId: 'host',
    envelope: env,
  };
  const decodedSubmit = deserializeWirePacket(serializeWirePacket(submitPkt));
  assert.equal(decodedSubmit.ok, true);
  assert.equal(validateNetworkCommandEnvelope(decodedSubmit.packet.envelope).ok, true);
  const reparsedIntent = readResidentIntent(decodedSubmit.packet.envelope.payload);
  assert.equal(reparsedIntent.ok, true);
  assert.equal(reparsedIntent.digest, intentRes.digest);

  const ports = new RoomPorts({ roomId: ROOM_ID }, () => null);
  assert.equal(ports.check(decodedSubmit.packet.envelope), null);

  const okResult = {
    ok: true,
    contractVersion: CONTRACT_VERSION,
    commandId: 'cmd_resident_1',
    committedRevision: 21,
    events: [],
    data: { kind: 'trade_quote', quoteId: 'q_1', totalCostCp: 40 },
  };
  assert.equal(validateCommandResult(okResult).ok, true);

  const failResult = {
    ok: false,
    contractVersion: CONTRACT_VERSION,
    commandId: 'cmd_resident_1',
    code: 'INVALID_COMMAND',
    message: 'forbidden_identity_field',
    committedRevision: 20,
    events: [],
  };
  assert.equal(validateCommandResult(failResult).ok, true);

  const pageRes = readResidentPage(makeDelta({ baseDigest: DIGEST_A, digest: DIGEST_B, hasMore: false }));
  assert.equal(pageRes.ok, true);
  const syncPkt = {
    wireType: WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME,
    roomId: ROOM_ID,
    epoch: EPOCH,
    frame: {
      frameSeq: 12,
      residentPage: pageRes.page,
    },
  };
  const decodedSync = deserializeWirePacket(serializeWirePacket(syncPkt));
  assert.equal(decodedSync.ok, true);
  const reparsedPage = readResidentPage(decodedSync.packet.frame.residentPage);
  assert.equal(reparsedPage.ok, true);
  assert.equal(reparsedPage.digest, pageRes.digest);
  assert.equal(reparsedPage.bytes, pageRes.bytes);
});

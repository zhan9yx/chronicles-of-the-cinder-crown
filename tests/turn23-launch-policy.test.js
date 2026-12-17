import test from 'node:test';
import assert from 'node:assert/strict';

import * as LaunchPolicyModule from '../src/app/WorldLaunchPolicy.js';
import { resolveWorldLaunch } from '../src/app/WorldLaunchPolicy.js';
import { createSeedSession } from '../src/app/SeedSession.js';
import { createIdentityId, createWorldId } from '../src/core/IdentityIds.js';
import { computeGrowthRulesDigest } from '../src/save/slices/GrowthSlice.js';
import { computeSeedProfileDigest } from '../src/save/slices/SeedStateSlice.js';

const WORLD_A = createWorldId({ deterministicSeed: 'turn23a-world-alpha' });
const WORLD_B = createWorldId({ deterministicSeed: 'turn23a-world-beta' });
const WORLD_HOST = createWorldId({ deterministicSeed: 'turn23a-world-host' });
const ROOM_1 = createIdentityId('room', { deterministicSeed: 'turn23a-room-1' });
const ROOM_2 = createIdentityId('room', { deterministicSeed: 'turn23a-room-2' });
const ACTOR_ID = createIdentityId('actor', { deterministicSeed: 'turn23a-actor-1' });
const PROF_A = createIdentityId('profile', { deterministicSeed: 'turn23a-prof-a' });
const PROF_B = createIdentityId('profile', { deterministicSeed: 'turn23a-prof-b' });
const PASS_ID = createIdentityId('passport', { deterministicSeed: 'turn23a-pass-1' });
const VALID_HEX32 = '0123456789abcdef0123456789abcdef';

function assertDeepFrozen(value, seen = new WeakSet(), path = 'root') {
  if (value === null || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true, `${path} must be frozen`);
  for (const key of Reflect.ownKeys(value)) {
    assert.equal(typeof key, 'string', `${path} must not contain symbol keys`);
    const desc = Object.getOwnPropertyDescriptor(value, key);
    assert.equal(Object.prototype.hasOwnProperty.call(desc, 'value'), true, `${path}.${key} must be data property`);
    assertDeepFrozen(desc.value, seen, `${path}.${key}`);
  }
}

function makeAllSoloCaps(overrides = {}) {
  return {
    seed: {
      residents: true,
      ecology: true,
      tactics: true,
      dormant: true,
      growth: {
        roles: true,
        expansion: true,
        evolution: true,
        professions: true,
        motion: true,
      },
      ...(overrides.seed || {}),
    },
    local: {
      dialogue: {
        available: true,
        transport: true,
        providers: ['ollama'],
        explicitlyDisabled: false,
        allowedByPolicy: true,
      },
      trace: true,
      multiplayer: false,
      surfaceFrame: {
        available: true,
        hasStandardDerivatives: true,
        isSoftwareRenderer: false,
        atmosphereThermal: true,
        cloudWind: true,
        secondaryRainbow: true,
        curtainTier: true,
      },
      plants: {
        hybrid: true,
        development: true,
        storageSupported: true,
        forage: true,
      },
      worker: {
        available: true,
        isHeadless: false,
        isSoftwareRenderer: false,
        microVegetationEvidence: true,
      },
      avatarExpressions: true,
      ...(overrides.local || {}),
    },
    ...overrides,
  };
}

function makeValidSeedState(worldId, generatorVersion = 2, profile = undefined) {
  const basis = { generatorVersion };
  if (profile !== undefined) basis.profile = profile;
  const d = computeSeedProfileDigest(basis);
  assert.equal(d.ok, true, d.reason);
  return {
    version: 1,
    worldId,
    generatorVersion,
    profileDigest: d.digest,
    regions: [],
  };
}

function makeValidGrowthState(worldId, generatorVersion = 2, growthRules = { version: 1 }) {
  const rd = computeGrowthRulesDigest(growthRules);
  assert.equal(rd.ok, true, rd.reason);
  return {
    version: 1,
    worldId,
    generatorVersion,
    rulesDigest: rd.digest,
    policy: {
      version: 1,
      roles: true,
      expansion: false,
      evolution: false,
      professions: false,
      createdAtGeneratorVersion: generatorVersion,
    },
    members: [],
    professions: { subjects: [], legacyBaselines: [] },
    receipts: { entries: [], compactedFloors: [] },
  };
}

test('module surface exposes only resolveWorldLaunch', () => {
  assert.deepEqual(Object.keys(LaunchPolicyModule), ['resolveWorldLaunch']);
  assert.equal(typeof resolveWorldLaunch, 'function');
});

test('reference exemplar: legacy save without seed, new world selects residents, room requests unnegotiated capability', () => {
  // 1. Legacy save with no seed options stays undefined even if requested toggles are set.
  const legacyRes = resolveWorldLaunch({
    mode: 'restore',
    saved: {
      world: { worldId: WORLD_A, legacy: true, seed: 'legacy-seed-1' },
    },
    requested: {
      seed: { residents: true, growth: { version: 1, roles: true } },
    },
    capabilities: makeAllSoloCaps(),
  });
  assert.equal(legacyRes.ok, true, legacyRes.reason);
  assert.equal(legacyRes.mode, 'restore');
  assert.equal(legacyRes.seed, undefined);
  assert.deepEqual(legacyRes.blocked, [
    { key: 'seed.growth.roles', reason: 'restore_preserves_saved_seed' },
    { key: 'seed.residents', reason: 'restore_preserves_saved_seed' },
  ]);
  assertDeepFrozen(legacyRes);

  // 2. New world explicitly enables residents without synthesizing omitted subtrees.
  const newRes = resolveWorldLaunch({
    mode: 'new',
    requested: {
      worldId: WORLD_B,
      seed: { residents: true },
    },
    capabilities: { seed: { residents: true } },
  });
  assert.equal(newRes.ok, true, newRes.reason);
  assert.deepEqual(newRes.seed, {
    residents: true,
    ecology: false,
    tactics: false,
    dormant: false,
  });
  assert.equal(Object.hasOwn(newRes.seed, 'growth'), false);
  assert.equal(Object.hasOwn(newRes.seed, 'trace'), false);
  assert.equal(Object.hasOwn(newRes.seed, 'dialogue'), false);
  assert.equal(Object.hasOwn(newRes.seed, 'delegatedTurnIds'), false);
  assert.equal(Object.hasOwn(newRes.seed, 'maxRegions'), false);
  assert.deepEqual(newRes.blocked, []);
  assertDeepFrozen(newRes);

  // Verify the emitted seed is accepted verbatim by SeedSession.
  const probe = createSeedSession(
    { activeWorldId: WORLD_B, worldPorts: {} },
    { mode: 'create', worldId: WORLD_B, generatorVersion: 2, seed: newRes.seed, dialogue: false }
  );
  assert.equal(probe.ok, true, probe.reason);
  assert.equal(probe.seed.residents, true);
  probe.dispose();

  // 3a. Room optionally requesting unnegotiated resident_actions_v1 stays compatible and reports blocked.
  const roomOpt = resolveWorldLaunch({
    mode: 'room',
    requested: {
      local: { roomResidents: true },
    },
    capabilities: {
      local: { multiplayer: true },
      room: {
        role: 'guest',
        worldId: WORLD_HOST,
        roomId: ROOM_1,
        epoch: 1,
        admitted: true,
        generatorVersion: 2,
        negotiatedFeatures: ['region_delta_v1'],
        hostServices: { residents: true, trade: true, party: true },
      },
    },
  });
  assert.equal(roomOpt.ok, true, roomOpt.reason);
  assert.equal(roomOpt.seed, undefined);
  assert.equal(roomOpt.local.roomResidents.enabled, false);
  assert.equal(roomOpt.local.roomResidents.negotiated, false);
  assert.deepEqual(roomOpt.local.roomResidents.verbs, {
    talk: false,
    trade: false,
    recruit: false,
    leave: false,
    fight: false,
  });
  assert.deepEqual(roomOpt.blocked, [
    { key: 'local.roomResidents', reason: 'unnegotiated_capability' },
  ]);

  // 3b. Room explicitly requiring unnegotiated resident_actions_v1 rejects the entire request.
  const roomReq = resolveWorldLaunch({
    mode: 'room',
    requested: {
      room: { requiredFeatures: ['resident_actions_v1'] },
    },
    capabilities: {
      local: { multiplayer: true },
      room: {
        role: 'guest',
        worldId: WORLD_HOST,
        roomId: ROOM_1,
        epoch: 1,
        admitted: true,
        generatorVersion: 2,
        negotiatedFeatures: ['region_delta_v1'],
      },
    },
  });
  assert.equal(roomReq.ok, false);
  assert.equal(roomReq.reason, 'unnegotiated_room_capability');
  assert.deepEqual(roomReq.blocked, [
    { key: 'room.feature.resident_actions_v1', reason: 'unnegotiated_capability' },
  ]);
  assertDeepFrozen(roomReq);
});

test('defaults stay off, omission equals disabled, and inputs are never mutated', () => {
  const input = { mode: 'new', saved: {}, requested: {}, capabilities: {} };
  const before = JSON.stringify(input);
  const res = resolveWorldLaunch(input);
  assert.equal(JSON.stringify(input), before);
  assert.equal(res.ok, true, res.reason);
  assert.equal(res.seed, undefined);
  assert.deepEqual(res.blocked, []);
  assert.equal(res.local.dialogue.enabled, false);
  assert.equal(res.local.trace.enabled, false);
  assert.equal(res.local.multiplayer.enabled, false);
  assert.equal(res.local.multiplayer.experimentalDefault, false);
  assert.equal(res.local.roomResidents.enabled, false);
  assert.equal(res.local.surfaceFrame.enabled, false);
  assert.equal(res.local.plants.hybrid.enabled, false);
  assert.equal(res.local.plants.development.enabled, false);
  assert.equal(res.local.plants.forage.enabled, false);
  assert.equal(res.local.worker.enabled, false);
  assert.equal(res.local.avatarExpressions.enabled, false);
  assert.equal(res.local.room, null);
  assert.equal(res.local.migration, null);
  assert.deepEqual(res.local.revoked, []);

  // All-false and empty-seed requests still emit seed: undefined.
  for (const seed of [{}, { residents: false, ecology: false, tactics: false, dormant: false }, { growth: false }]) {
    const r = resolveWorldLaunch({ mode: 'new', requested: { seed }, capabilities: makeAllSoloCaps() });
    assert.equal(r.ok, true, r.reason);
    assert.equal(r.seed, undefined);
  }

  // Requesting residents without capabilities fails closed.
  const denied = resolveWorldLaunch({ mode: 'new', requested: { seed: { residents: true } } });
  assert.equal(denied.ok, true);
  assert.equal(denied.seed, undefined);
  assert.deepEqual(denied.blocked, [{ key: 'seed.residents', reason: 'capability_unavailable' }]);
});

test('separates seed from local and never leaks endpoints, URLs, model names, or functions', () => {
  // Local-only keys placed under seed are rejected.
  for (const badKey of ['trace', 'traceLimit', 'dialogue', 'llm', 'endpoint', 'url', 'model', 'worker', 'multiplayer']) {
    const r1 = resolveWorldLaunch({ mode: 'new', requested: { seed: { [badKey]: true } } });
    assert.equal(r1.ok, false);
    assert.equal(r1.reason, 'local_only_field_in_seed');
    assert.equal(r1.path, `requested.seed.${badKey}`);

    const r2 = resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2 }, seed: { [badKey]: true } },
    });
    assert.equal(r2.ok, false);
    assert.equal(r2.reason, 'local_only_field_in_seed');
    assert.equal(r2.path, `saved.seed.${badKey}`);
  }

  // Valid local dialogue and trace keep seed undefined and scrub endpoint/model from output.
  const res = resolveWorldLaunch({
    mode: 'new',
    requested: {
      local: {
        trace: { enabled: true, limit: 256 },
        dialogue: {
          enabled: true,
          consent: true,
          provider: 'Ollama',
          model: 'local-model-secret-tag:7b',
          endpoint: 'http://127.0.0.1:11434/api/generate',
        },
      },
    },
    capabilities: makeAllSoloCaps(),
  });
  assert.equal(res.ok, true, res.reason);
  assert.equal(res.seed, undefined);
  assert.deepEqual(res.local.trace, { enabled: true, available: true, limit: 256, reason: null });
  assert.deepEqual(res.local.dialogue, {
    enabled: true,
    available: true,
    consented: true,
    revoked: false,
    provider: 'ollama',
    modelConfigured: true,
    reason: null,
  });
  const serialized = JSON.stringify(res);
  assert.equal(serialized.includes('127.0.0.1'), false);
  assert.equal(serialized.includes('11434'), false);
  assert.equal(serialized.includes('/api/generate'), false);
  assert.equal(serialized.includes('local-model-secret-tag'), false);
  assert.equal(serialized.includes('endpoint'), false);

  // IPv6 loopback literal is accepted.
  const v6 = resolveWorldLaunch({
    mode: 'new',
    requested: {
      local: {
        dialogue: {
          enabled: true,
          consent: true,
          provider: 'ollama',
          model: 'm1',
          endpoint: 'http://[::1]:11434/api/generate',
        },
      },
    },
    capabilities: makeAllSoloCaps(),
  });
  assert.equal(v6.ok, true);
  assert.equal(v6.local.dialogue.enabled, true);

  // Invalid endpoints, aliases, userinfo, query, fragment, missing port, and wrong paths are blocked.
  const badEndpoints = [
    'http://localhost:11434/api/generate',
    'http://127.0.0.1/api/generate',
    'http://127.0.0.1:11434/api/chat',
    'http://127.0.0.1:11434/api/generate?x=1',
    'http://127.0.0.1:11434/api/generate#frag',
    'http://user:pass@127.0.0.1:11434/api/generate',
    'https://example.com:11434/api/generate',
    'http://0177.0.0.1:11434/api/generate',
    'http://127.0.0.1:70000/api/generate',
    'http://127.0.0.1:011434/api/generate',
    'http://127.0.0.1:11434/api/../api/generate',
  ];
  for (const endpoint of badEndpoints) {
    const r = resolveWorldLaunch({
      mode: 'new',
      requested: {
        local: { dialogue: { enabled: true, consent: true, provider: 'ollama', model: 'm1', endpoint } },
      },
      capabilities: makeAllSoloCaps(),
    });
    assert.equal(r.ok, true);
    assert.equal(r.local.dialogue.enabled, false, `expected blocked endpoint: ${endpoint}`);
    assert.equal(r.local.dialogue.reason, 'disallowed_endpoint', endpoint);
  }
});

test('local dialogue enforces consent, provider parsers, remote rejection, and explicit disable lock', () => {
  const caps = makeAllSoloCaps();

  const noConsent = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { dialogue: true } },
    capabilities: caps,
  });
  assert.equal(noConsent.local.dialogue.enabled, false);
  assert.equal(noConsent.local.dialogue.reason, 'consent_required');

  const remote = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { dialogue: { enabled: true, consent: true, remote: true, model: 'm1' } } },
    capabilities: caps,
  });
  assert.equal(remote.local.dialogue.enabled, false);
  assert.equal(remote.local.dialogue.reason, 'remote_provider_disallowed');

  const noParser = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { dialogue: { enabled: true, consent: true, provider: 'llama.cpp', model: 'm1' } } },
    capabilities: caps,
  });
  assert.equal(noParser.local.dialogue.enabled, false);
  assert.equal(noParser.local.dialogue.reason, 'provider_parser_unavailable');

  const unsupported = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { dialogue: { enabled: true, consent: true, provider: 'remote-vendor', model: 'm1' } } },
    capabilities: caps,
  });
  assert.equal(unsupported.local.dialogue.enabled, false);
  assert.equal(unsupported.local.dialogue.reason, 'unsupported_provider');

  const noModel = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { dialogue: { enabled: true, consent: true, provider: 'ollama' } } },
    capabilities: caps,
  });
  assert.equal(noModel.local.dialogue.enabled, false);
  assert.equal(noModel.local.dialogue.reason, 'missing_model');

  const lockedOff = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { dialogue: { enabled: true, consent: true, provider: 'ollama', model: 'm1' } } },
    capabilities: { local: { dialogue: { available: true, transport: true, explicitlyDisabled: true } } },
  });
  assert.equal(lockedOff.local.dialogue.enabled, false);
  assert.equal(lockedOff.local.dialogue.reason, 'dialogue_explicitly_disabled');

  const noTransport = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { dialogue: { enabled: true, consent: true, model: 'm1' } } },
    capabilities: { local: { dialogue: { available: true, transport: false } } },
  });
  assert.equal(noTransport.local.dialogue.reason, 'missing_dialogue_transport');

  const policyBlocked = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { dialogue: { enabled: true, consent: true, model: 'm1' } } },
    capabilities: { local: { dialogue: { available: true, transport: true, allowedByPolicy: false } } },
  });
  assert.equal(policyBlocked.local.dialogue.reason, 'policy_blocked');
});

test('revocation overrides requested local permissions and stays out of blocked', () => {
  const res = resolveWorldLaunch({
    mode: 'new',
    requested: {
      local: {
        dialogue: { enabled: true, consent: true, model: 'm1' },
        trace: { enabled: true, limit: 100 },
        surfaceFrame: { enabled: true, atmosphereThermal: true },
        worker: true,
        plants: { hybrid: true },
      },
      revoke: ['local.worker', 'local.dialogue', 'local.trace', 'local.surfaceFrame', 'local.plants.hybrid'],
    },
    capabilities: makeAllSoloCaps(),
  });
  assert.equal(res.ok, true, res.reason);
  assert.deepEqual(res.blocked, []);
  assert.equal(res.local.dialogue.enabled, false);
  assert.equal(res.local.dialogue.consented, false);
  assert.equal(res.local.dialogue.revoked, true);
  assert.equal(res.local.dialogue.reason, 'revoked');
  assert.equal(res.local.trace.enabled, false);
  assert.equal(res.local.trace.reason, 'revoked');
  assert.equal(res.local.surfaceFrame.enabled, false);
  assert.equal(res.local.surfaceFrame.options.atmosphereThermal, false);
  assert.equal(res.local.worker.enabled, false);
  assert.equal(res.local.plants.hybrid.enabled, false);
  assert.deepEqual(res.local.revoked, [
    'local.dialogue',
    'local.plants.hybrid',
    'local.surfaceFrame',
    'local.trace',
    'local.worker',
  ]);

  const boolRevoke = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { dialogue: false } },
    capabilities: makeAllSoloCaps(),
  });
  assert.equal(boolRevoke.local.dialogue.revoked, true);
  assert.equal(boolRevoke.local.dialogue.reason, 'revoked');
  assert.deepEqual(boolRevoke.blocked, []);

  assert.equal(
    resolveWorldLaunch({ mode: 'new', requested: { revoke: ['seed.residents'] } }).reason,
    'cannot_revoke_seed_option'
  );
  assert.equal(
    resolveWorldLaunch({ mode: 'new', requested: { revoke: ['local.unknown'] } }).reason,
    'invalid_revoke_key'
  );
  assert.equal(
    resolveWorldLaunch({ mode: 'new', requested: { revoke: ['local.trace', 'local.trace'] } }).reason,
    'duplicate_revoke_key'
  );
});

test('rejects accessors without invocation, dangerous keys, cycles, sparse arrays, coercions, and untrusted fields', () => {
  let getterHits = 0;
  const trap = () => {
    const o = {};
    Object.defineProperty(o, 'x', {
      enumerable: true,
      get() {
        getterHits += 1;
        return true;
      },
    });
    return o;
  };
  const namedTrap = (key) => {
    const o = {};
    Object.defineProperty(o, key, {
      enumerable: true,
      get() {
        getterHits += 1;
        return true;
      },
    });
    return o;
  };

  const accessorCases = [
    namedTrap('mode'),
    { mode: 'new', requested: namedTrap('seed') },
    { mode: 'new', requested: { seed: namedTrap('residents') } },
    { mode: 'new', requested: { local: namedTrap('dialogue') } },
    { mode: 'new', requested: { local: { dialogue: namedTrap('enabled') } } },
    { mode: 'new', requested: { world: trap() } },
    { mode: 'new', capabilities: namedTrap('seed') },
    { mode: 'new', capabilities: { seed: namedTrap('residents') } },
    { mode: 'new', capabilities: { local: namedTrap('trace') } },
    { mode: 'room', capabilities: { local: { multiplayer: true }, room: namedTrap('role') } },
    { mode: 'restore', saved: namedTrap('world') },
    { mode: 'restore', saved: { world: trap() } },
    { mode: 'restore', saved: { world: { generatorVersion: 2 }, extensions: trap() } },
    { mode: 'restore', saved: { world: { generatorVersion: 2 }, extensions: { tier0Services: trap() } } },
    { mode: 'restore', saved: { world: { generatorVersion: 2 }, extensions: { tier0Services: { seedState: trap() } } } },
  ];
  for (const c of accessorCases) {
    const r = resolveWorldLaunch(c);
    assert.equal(r.ok, false);
    assert.equal(r.reason, 'accessor_property');
  }
  assert.equal(getterHits, 0, 'getters must never be invoked');

  // Dangerous keys (including JSON.parse own __proto__).
  const protoPayload = JSON.parse('{"mode":"new","requested":{"__proto__":{"polluted":true}}}');
  assert.equal(resolveWorldLaunch(protoPayload).reason, 'dangerous_property');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { constructor: {} } }).reason, 'dangerous_property');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { prototype: {} } }).reason, 'dangerous_property');
  assert.equal(({}).polluted, undefined);

  // Non-enumerable and symbol keys.
  const nonEnum = { mode: 'new' };
  Object.defineProperty(nonEnum, 'hidden', { value: 1, enumerable: false });
  assert.equal(resolveWorldLaunch(nonEnum).reason, 'non_enumerable_property');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { [Symbol('s')]: 1 } }).reason, 'invalid_field_key');

  // Non-plain objects and functions.
  assert.equal(resolveWorldLaunch(null).reason, 'invalid_input');
  assert.equal(resolveWorldLaunch([]).reason, 'invalid_input');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: new Date() }).reason, 'invalid_requested');
  assert.equal(resolveWorldLaunch({ mode: 'new', capabilities: new Map() }).reason, 'invalid_capabilities');
  assert.equal(resolveWorldLaunch({ mode: 'new', capabilities: { profile: () => {} } }).reason, 'invalid_value_type');

  // Cycle and depth overflow.
  const cyc = { generatorVersion: 2 };
  cyc.self = cyc;
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { world: cyc } }).reason, 'cyclic_input');
  let deep = { leaf: 1 };
  for (let i = 0; i < 40; i += 1) deep = { next: deep };
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { world: deep } }).reason, 'max_depth_exceeded');

  // Sparse array & extra-key array.
  const sparse = ['a'];
  sparse.length = 3;
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { delegatedTurnIds: sparse } } }).reason, 'invalid_delegated_turn_ids');
  const tagged = ['a'];
  tagged.extra = true;
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { delegatedTurnIds: tagged } } }).reason, 'invalid_delegated_turn_ids');

  // Implicit coercions & non-finite numbers.
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { residents: 1 } } }).reason, 'invalid_seed_flag');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { residents: 'true' } } }).reason, 'invalid_seed_flag');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { generatorVersion: '2' } }).reason, 'invalid_generator_version');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { maxRegions: '10' } } }).reason, 'invalid_max_regions');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { maxRegions: NaN } } }).reason, 'invalid_max_regions');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { maxRegions: Infinity } } }).reason, 'invalid_max_regions');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { maxRegions: -1 } } }).reason, 'invalid_max_regions');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { maxRegions: 1.5 } } }).reason, 'invalid_max_regions');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { local: { trace: { enabled: true, limit: '10' } } } }).reason, 'invalid_trace_options');
  assert.equal(resolveWorldLaunch({ mode: 'new', capabilities: { seed: { residents: 'yes' } } }).reason, 'invalid_capability');

  // Untrusted authority booleans in saved / requested.
  for (const key of ['capabilities', 'supported', 'available', 'authority', 'role', 'expansionPackApproved', 'url', 'query', 'profile', 'profileDigest']) {
    assert.equal(resolveWorldLaunch({ mode: 'new', requested: { [key]: true } }).reason, 'untrusted_field', key);
    assert.equal(
      resolveWorldLaunch({ mode: 'restore', saved: { world: { generatorVersion: 2 }, [key]: true } }).reason,
      'untrusted_field',
      key
    );
  }
  assert.equal(
    resolveWorldLaunch({ mode: 'restore', saved: { world: { generatorVersion: 2 }, residents: true } }).reason,
    'untrusted_field'
  );
  assert.equal(
    resolveWorldLaunch({ mode: 'restore', saved: { world: { generatorVersion: 2 }, local: { dialogue: true } } }).reason,
    'untrusted_field'
  );

  // Invalid mode & typed IDs & structural mode mismatches.
  for (const badMode of ['create', 'join', 'reconnect', '', null, 1, undefined]) {
    assert.equal(resolveWorldLaunch({ mode: badMode }).reason, 'invalid_mode');
  }
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { worldId: ACTOR_ID } }).reason, 'invalid_world_id');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { worldId: ' world_1 ' } }).reason, 'invalid_world_id');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { profileId: PASS_ID } }).reason, 'invalid_profile_id');
  assert.equal(resolveWorldLaunch({ mode: 'new', saved: { worldId: WORLD_A } }).reason, 'unexpected_saved');
  assert.equal(resolveWorldLaunch({ mode: 'restore' }).reason, 'missing_saved');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { room: {} } }).reason, 'room_request_not_allowed');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { migration: { confirmed: true, mappingId: 'm' } } }).reason, 'migration_not_allowed');
});

test('restore rejects cross-world, cross-profile, version, digest, and downgrade conflicts', () => {
  const caps = makeAllSoloCaps();

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2 } },
      requested: { worldId: WORLD_B },
      capabilities: caps,
    }).reason,
    'cross_world_identity'
  );

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2 }, extensions: { wave8Refs: { worldId: WORLD_B } } },
      capabilities: caps,
    }).reason,
    'cross_world_identity'
  );

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2 }, worldInstanceRef: { id: WORLD_B } },
      capabilities: caps,
    }).reason,
    'cross_world_identity'
  );

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2 }, seedState: makeValidSeedState(WORLD_B, 2) },
      capabilities: caps,
    }).reason,
    'cross_world_identity'
  );

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2 }, profileId: PROF_A },
      requested: { profileId: PROF_B },
      capabilities: caps,
    }).reason,
    'cross_profile_identity'
  );

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2, worldSeed: 'seed-one' } },
      requested: { world: { worldSeed: 'seed-two' } },
      capabilities: caps,
    }).reason,
    'world_seed_conflict'
  );

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2 } },
      requested: { generatorVersion: 1 },
      capabilities: caps,
    }).reason,
    'version_conflict'
  );

  // Duplicate seedState across direct and extensions.tier0Services paths.
  const ss = makeValidSeedState(WORLD_A, 2);
  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: {
        world: { worldId: WORLD_A, generatorVersion: 2 },
        seedState: ss,
        extensions: { tier0Services: { seedState: ss } },
      },
      capabilities: caps,
    }).reason,
    'duplicate_seed_state'
  );

  // Valid seedState via canonical extensions.tier0Services with no saved.seed stays seed: undefined.
  const okRestore = resolveWorldLaunch({
    mode: 'restore',
    saved: {
      world: { worldId: WORLD_A, generatorVersion: 2 },
      extensions: { tier0Services: { seedState: ss } },
    },
    capabilities: caps,
  });
  assert.equal(okRestore.ok, true, okRestore.reason);
  assert.equal(okRestore.seed, undefined);

  // Legacy tier0Services.seedState alias also works.
  const okAlias = resolveWorldLaunch({
    mode: 'restore',
    saved: {
      world: { worldId: WORLD_A, generatorVersion: 2 },
      tier0Services: { seedState: ss },
    },
    capabilities: caps,
  });
  assert.equal(okAlias.ok, true, okAlias.reason);
  assert.equal(okAlias.seed, undefined);

  // Saved seed with residents=true ignores requested toggles without migration and allows unavailable local dialogue.
  const preserveRes = resolveWorldLaunch({
    mode: 'restore',
    saved: { world: { worldId: WORLD_A, generatorVersion: 2 }, seed: { residents: true } },
    requested: {
      seed: { residents: false, ecology: true },
      local: { dialogue: { enabled: true, consent: true, model: 'm1' } },
    },
    capabilities: { seed: { residents: true, ecology: true }, local: { dialogue: false } },
  });
  assert.equal(preserveRes.ok, true, preserveRes.reason);
  assert.deepEqual(preserveRes.seed, { residents: true, ecology: false, tactics: false, dormant: false });
  assert.deepEqual(preserveRes.blocked, [
    { key: 'local.dialogue', reason: 'capability_unavailable' },
    { key: 'seed.ecology', reason: 'restore_preserves_saved_seed' },
    { key: 'seed.residents', reason: 'restore_preserves_saved_seed' },
  ]);

  // Slice generatorVersion mismatch between seedState and growth is rejected.
  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: {
        world: { worldId: WORLD_A, legacy: true },
        seedState: makeValidSeedState(WORLD_A, 1),
        growth: makeValidGrowthState(WORLD_A, 2),
      },
      capabilities: { ...caps, growthRules: { version: 1 } },
    }).reason,
    'version_conflict'
  );

  // Tampered seedState profileDigest is rejected by SeedSession.
  const badDigest = resolveWorldLaunch({
    mode: 'restore',
    saved: {
      world: { worldId: WORLD_A, generatorVersion: 2 },
      seedState: { ...ss, profileDigest: 'ffffffffffffffffffffffffffffffff' },
    },
    capabilities: caps,
  });
  assert.equal(badDigest.ok, false);

  // Missing generatorVersion without legacy marker is rejected (never auto-upgraded to 2).
  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, seed: 's1' } },
      capabilities: caps,
    }).reason,
    'missing_version'
  );

  // Future unsupported generatorVersion is rejected.
  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 99 } },
      capabilities: caps,
    }).reason,
    'unsupported_version'
  );

  // Saved seed flag unavailable in capabilities rejects restore instead of silently downgrading.
  const downgradeCap = resolveWorldLaunch({
    mode: 'restore',
    saved: { world: { worldId: WORLD_A, generatorVersion: 2 }, seed: { residents: true } },
    capabilities: { seed: { residents: false } },
  });
  assert.equal(downgradeCap.ok, false);
  assert.equal(downgradeCap.reason, 'saved_capability_unavailable');
  assert.deepEqual(downgradeCap.blocked, [{ key: 'seed.residents', reason: 'capability_unavailable' }]);

  // Saved seed flag disabled by reviewSeed optional gap rejects restore, whereas new mode blocks and succeeds.
  const reviewCaps = {
    seed: { residents: true },
    requirements: [{ id: 'residents', optional: true }],
    available: [],
  };
  const downgradeReview = resolveWorldLaunch({
    mode: 'restore',
    saved: { world: { worldId: WORLD_A, generatorVersion: 2 }, seed: { residents: true } },
    capabilities: reviewCaps,
  });
  assert.equal(downgradeReview.ok, false);
  assert.equal(downgradeReview.reason, 'saved_capability_unavailable');
  assert.deepEqual(downgradeReview.blocked, [{ key: 'seed.residents', reason: 'disabled_by_review' }]);

  const newReview = resolveWorldLaunch({
    mode: 'new',
    requested: { seed: { residents: true } },
    capabilities: reviewCaps,
  });
  assert.equal(newReview.ok, true, newReview.reason);
  assert.equal(newReview.seed, undefined);
  assert.deepEqual(newReview.blocked, [{ key: 'seed.residents', reason: 'disabled_by_review' }]);

  // Hard missing requirement rejects even in new mode.
  const hardMiss = resolveWorldLaunch({
    mode: 'new',
    requested: { seed: { residents: true } },
    capabilities: {
      seed: { residents: true },
      requirements: [{ id: 'residents', optional: false }],
      available: [],
    },
  });
  assert.equal(hardMiss.ok, false);
  assert.equal(hardMiss.reason, 'missing_dependency');

  // Persisted growth slice without enabled growth flag or with worldSystems=false is rejected.
  const gs = makeValidGrowthState(WORLD_A, 2);
  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2 }, growth: gs },
      capabilities: { ...caps, growthRules: { version: 1 } },
    }).reason,
    'missing_growth_dependency'
  );
  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2 }, growth: gs },
      capabilities: { ...caps, worldSystems: false, growthRules: { version: 1 } },
    }).reason,
    'missing_growth_dependency'
  );

  // Persisted growth slice WITH matching enabled saved.seed.growth succeeds on restore.
  const okGrowthRestore = resolveWorldLaunch({
    mode: 'restore',
    saved: {
      world: { worldId: WORLD_A, generatorVersion: 2 },
      seed: { ecology: true, growth: { version: 1, roles: true } },
      growth: gs,
    },
    capabilities: { ...caps, growthRules: { version: 1 } },
  });
  assert.equal(okGrowthRestore.ok, true, okGrowthRestore.reason);
  assert.equal(okGrowthRestore.seed.growth.roles, true);
});

test('restore migration requires confirmation, verified mapping, base review, and allowed keys', () => {
  const saved = { world: { worldId: WORLD_A, legacySource: 'portable_save_migration' } };
  const baseCaps = {
    ...makeAllSoloCaps(),
    migrations: {
      mig_residents_v1: { verified: true, allowSeedKeys: ['residents'], fromGeneratorVersions: [1] },
      mig_unverified: { verified: false, allowSeedKeys: ['residents'] },
      mig_v2_only: { verified: true, allowSeedKeys: ['residents'], fromGeneratorVersions: [2] },
    },
  };

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved,
      requested: { seed: { residents: true }, migration: { confirmed: false, mappingId: 'mig_residents_v1' } },
      capabilities: baseCaps,
    }).reason,
    'migration_unconfirmed'
  );

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved,
      requested: { seed: { residents: true }, migration: { confirmed: true, mappingId: 'mig_unverified' } },
      capabilities: baseCaps,
    }).reason,
    'unverified_migration_mapping'
  );

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved,
      requested: { seed: { residents: true }, migration: { confirmed: true, mappingId: 'mig_v2_only' } },
      capabilities: baseCaps,
    }).reason,
    'migration_version_mismatch'
  );

  assert.equal(
    resolveWorldLaunch({
      mode: 'restore',
      saved,
      requested: { seed: { residents: true, ecology: true }, migration: { confirmed: true, mappingId: 'mig_residents_v1' } },
      capabilities: baseCaps,
    }).reason,
    'migration_key_not_allowed'
  );

  const okMig = resolveWorldLaunch({
    mode: 'restore',
    saved,
    requested: { seed: { residents: true }, migration: { confirmed: true, mappingId: 'mig_residents_v1' } },
    capabilities: baseCaps,
  });
  assert.equal(okMig.ok, true, okMig.reason);
  assert.deepEqual(okMig.seed, { residents: true, ecology: false, tactics: false, dormant: false });
  assert.deepEqual(okMig.local.migration, { applied: true, partial: false, mappingId: 'mig_residents_v1' });
  assert.deepEqual(okMig.blocked, []);

  // Verified migration when target capability is missing does not claim applied: true.
  const blockedMig = resolveWorldLaunch({
    mode: 'restore',
    saved,
    requested: { seed: { residents: true }, migration: { confirmed: true, mappingId: 'mig_residents_v1' } },
    capabilities: { ...baseCaps, seed: { residents: false } },
  });
  assert.equal(blockedMig.ok, true, blockedMig.reason);
  assert.equal(blockedMig.seed, undefined);
  assert.deepEqual(blockedMig.local.migration, { applied: false, partial: false, mappingId: 'mig_residents_v1' });
  assert.deepEqual(blockedMig.blocked, [{ key: 'seed.residents', reason: 'capability_unavailable' }]);
});

test('growth dependencies and expansion pack double-gate are strictly enforced', () => {
  const caps = makeAllSoloCaps({ growthRules: { version: 1 } });

  // Growth version validation.
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { growth: {} } }, capabilities: caps }).reason, 'invalid_growth_version');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { growth: { version: 0 } } }, capabilities: caps }).reason, 'stale_growth_version');
  assert.equal(resolveWorldLaunch({ mode: 'new', requested: { seed: { growth: { version: 2 } } }, capabilities: caps }).reason, 'unsupported_growth_version');

  // Roles/evolution without ecology blocked; growth subtree omitted when nothing enabled.
  const noEco = resolveWorldLaunch({
    mode: 'new',
    requested: { seed: { growth: { version: 1, roles: true, evolution: true } } },
    capabilities: caps,
  });
  assert.equal(noEco.ok, true, noEco.reason);
  assert.equal(noEco.seed, undefined);
  assert.deepEqual(noEco.blocked, [
    { key: 'seed.growth.evolution', reason: 'missing_ecology_dependency' },
    { key: 'seed.growth.roles', reason: 'missing_ecology_dependency' },
  ]);

  // Expansion double-gate: neither, approved-only, enabled-only, and both.
  const reqExp = { seed: { ecology: true, growth: { version: 1, roles: true, evolution: true, expansion: true } } };
  const neither = resolveWorldLaunch({ mode: 'new', requested: reqExp, capabilities: caps });
  assert.equal(neither.seed.growth.expansion, false);
  assert.equal(neither.local.growth.evolution.crossSpeciesReady, false);
  assert.deepEqual(neither.blocked, [{ key: 'seed.growth.expansion', reason: 'expansion_pack_unapproved' }]);

  const approvedOnly = resolveWorldLaunch({
    mode: 'new',
    requested: reqExp,
    capabilities: { ...caps, expansionPackApproved: true, expansionPackEnabled: false },
  });
  assert.equal(approvedOnly.seed.growth.expansion, false);
  assert.deepEqual(approvedOnly.blocked, [{ key: 'seed.growth.expansion', reason: 'expansion_pack_disabled' }]);

  const enabledOnly = resolveWorldLaunch({
    mode: 'new',
    requested: reqExp,
    capabilities: { ...caps, expansionPackApproved: false, expansionPackEnabled: true },
  });
  assert.equal(enabledOnly.seed.growth.expansion, false);
  assert.deepEqual(enabledOnly.blocked, [{ key: 'seed.growth.expansion', reason: 'expansion_pack_unapproved' }]);

  const both = resolveWorldLaunch({
    mode: 'new',
    requested: reqExp,
    capabilities: { ...caps, expansionPackApproved: true, expansionPackEnabled: true },
  });
  assert.equal(both.ok, true, both.reason);
  assert.equal(both.seed.growth.expansion, true);
  assert.equal(both.local.growth.evolution.crossSpeciesReady, true);
  assert.deepEqual(both.blocked, []);
});

test('room mode checks multiplayer gate, identity conflicts, admission, verbs, online guards, and growth parking', () => {
  assert.equal(resolveWorldLaunch({ mode: 'room' }).reason, 'missing_room_capabilities');
  assert.equal(
    resolveWorldLaunch({
      mode: 'room',
      capabilities: { room: { role: 'guest', worldId: WORLD_HOST, generatorVersion: 2 } },
    }).reason,
    'multiplayer_disabled'
  );
  assert.equal(
    resolveWorldLaunch({
      mode: 'room',
      requested: { revoke: ['local.multiplayer'] },
      capabilities: {
        local: { multiplayer: true },
        room: { role: 'guest', worldId: WORLD_HOST, generatorVersion: 2 },
      },
    }).reason,
    'multiplayer_disabled'
  );

  // Authority, roomId, epoch, worldId, and residentAgreement mismatches reject.
  const baseRoom = {
    role: 'guest',
    worldId: WORLD_HOST,
    roomId: ROOM_1,
    epoch: 3,
    admitted: true,
    generatorVersion: 2,
    negotiatedFeatures: ['resident_actions_v1'],
    hostServices: { residents: true, trade: true, party: false },
  };
  assert.equal(
    resolveWorldLaunch({ mode: 'room', requested: { room: { role: 'host' } }, capabilities: { local: { multiplayer: true }, room: baseRoom } }).reason,
    'authority_conflict'
  );
  assert.equal(
    resolveWorldLaunch({ mode: 'room', requested: { room: { roomId: ROOM_2 } }, capabilities: { local: { multiplayer: true }, room: baseRoom } }).reason,
    'cross_room_identity'
  );
  assert.equal(
    resolveWorldLaunch({ mode: 'room', requested: { room: { epoch: 4 } }, capabilities: { local: { multiplayer: true }, room: baseRoom } }).reason,
    'room_epoch_mismatch'
  );
  assert.equal(
    resolveWorldLaunch({ mode: 'room', requested: { room: { worldId: WORLD_A } }, capabilities: { local: { multiplayer: true }, room: baseRoom } }).reason,
    'cross_world_identity'
  );
  assert.equal(
    resolveWorldLaunch({
      mode: 'room',
      capabilities: {
        local: { multiplayer: true },
        room: { ...baseRoom, residentAgreement: { ok: true, worldId: WORLD_HOST, roomId: ROOM_2, epoch: 3 } },
      },
    }).reason,
    'room_agreement_mismatch'
  );
  assert.equal(
    resolveWorldLaunch({
      mode: 'room',
      saved: { world: { worldId: WORLD_A, generatorVersion: 2 } },
      capabilities: {
        local: { multiplayer: true },
        room: { role: 'host', generatorVersion: 2, residentAgreement: { ok: true, worldId: WORLD_B } },
      },
    }).reason,
    'room_agreement_mismatch'
  );

  // Conflicting aliases between requested.local and requested.room reject.
  assert.equal(
    resolveWorldLaunch({
      mode: 'room',
      requested: { local: { roomResidents: true }, room: { residents: false } },
      capabilities: { local: { multiplayer: true }, room: baseRoom },
    }).reason,
    'conflicting_request'
  );

  // Admitted guest with partial hostServices gets accurate per-verb booleans and online guards.
  const guestOk = resolveWorldLaunch({
    mode: 'room',
    requested: {
      seed: { residents: true },
      local: {
        roomResidents: true,
        dialogue: { enabled: true, consent: true, model: 'm1' },
        surfaceFrame: true,
        plants: { development: true, forage: true },
      },
    },
    capabilities: {
      ...makeAllSoloCaps(),
      local: { ...makeAllSoloCaps().local, multiplayer: true },
      room: { ...baseRoom, plantDevelopment: { version: 1, digest: VALID_HEX32 } },
    },
  });
  assert.equal(guestOk.ok, true, guestOk.reason);
  assert.equal(guestOk.seed, undefined);
  assert.equal(guestOk.local.roomResidents.enabled, true);
  assert.deepEqual(guestOk.local.roomResidents.verbs, {
    talk: true,
    trade: true,
    recruit: false,
    leave: false,
    fight: false,
  });
  assert.equal(guestOk.local.plants.development.enabled, true);
  assert.equal(guestOk.local.plants.development.negotiated, true);
  assert.deepEqual(guestOk.blocked, [
    { key: 'local.dialogue', reason: 'disabled_while_online' },
    { key: 'local.plants.forage', reason: 'guest_authority' },
    { key: 'local.surfaceFrame', reason: 'guest_surface_frame_unsupported' },
    { key: 'seed.residents', reason: 'guest_authority' },
  ]);

  // Unadmitted peer & explicit false residentAgreement & missing host service.
  const notAdmitted = resolveWorldLaunch({
    mode: 'room',
    requested: { local: { roomResidents: true } },
    capabilities: { local: { multiplayer: true }, room: { ...baseRoom, admitted: false } },
  });
  assert.deepEqual(notAdmitted.blocked, [{ key: 'local.roomResidents', reason: 'room_not_admitted' }]);

  const badAgreement = resolveWorldLaunch({
    mode: 'room',
    requested: { local: { roomResidents: true } },
    capabilities: {
      local: { multiplayer: true },
      room: { ...baseRoom, residentAgreement: { ok: false, reason: 'protocol_version_mismatch' } },
    },
  });
  assert.deepEqual(badAgreement.blocked, [{ key: 'local.roomResidents', reason: 'protocol_version_mismatch' }]);

  const noHostSvc = resolveWorldLaunch({
    mode: 'room',
    requested: { local: { roomResidents: true } },
    capabilities: {
      local: { multiplayer: true },
      room: { ...baseRoom, hostServices: { residents: false, trade: false, party: false } },
    },
  });
  assert.deepEqual(noHostSvc.blocked, [{ key: 'local.roomResidents', reason: 'missing_host_service' }]);

  // Host with authoritative growth is rejected by SeedSession.reviewRoomAdmission.
  const hostGrowth = resolveWorldLaunch({
    mode: 'room',
    requested: { seed: { ecology: true, growth: { version: 1, roles: true } } },
    capabilities: {
      ...makeAllSoloCaps(),
      local: { multiplayer: true },
      room: { role: 'host', worldId: WORLD_HOST, generatorVersion: 2 },
    },
  });
  assert.equal(hostGrowth.ok, false);
  assert.equal(hostGrowth.reason, 'growth_room_unsupported');

  // Host worldSeed mismatch between saved world and capabilities.room.world rejects.
  assert.equal(
    resolveWorldLaunch({
      mode: 'room',
      saved: { world: { worldId: WORLD_HOST, generatorVersion: 2, worldSeed: 'seed-a' } },
      capabilities: {
        local: { multiplayer: true },
        room: { role: 'host', worldId: WORLD_HOST, generatorVersion: 2, world: { worldSeed: 'seed-b' } },
      },
    }).reason,
    'world_seed_conflict'
  );

  // Guest visiting another host world parks local solo growth safely; same world rejects.
  const soloGrowth = makeValidGrowthState(WORLD_A, 2);
  const visitOther = resolveWorldLaunch({
    mode: 'room',
    saved: {
      world: { worldId: WORLD_A, generatorVersion: 2 },
      seed: { ecology: true, growth: { version: 1, roles: true } },
      growth: soloGrowth,
    },
    capabilities: {
      ...makeAllSoloCaps({ growthRules: { version: 1 } }),
      local: { multiplayer: true },
      room: { role: 'guest', worldId: WORLD_HOST, roomId: ROOM_1, epoch: 1, admitted: true, generatorVersion: 2 },
    },
  });
  assert.equal(visitOther.ok, true, visitOther.reason);
  assert.equal(visitOther.seed, undefined);
  assert.equal(visitOther.local.room.parkLocalGrowth, true);
  assert.equal(visitOther.local.room.growthWritable, false);

  const joinSame = resolveWorldLaunch({
    mode: 'room',
    saved: {
      world: { worldId: WORLD_HOST, generatorVersion: 2 },
      seed: { ecology: true, growth: { version: 1, roles: true } },
      growth: makeValidGrowthState(WORLD_HOST, 2),
    },
    capabilities: {
      ...makeAllSoloCaps({ growthRules: { version: 1 } }),
      local: { multiplayer: true },
      room: { role: 'guest', worldId: WORLD_HOST, roomId: ROOM_1, epoch: 1, admitted: true, generatorVersion: 2 },
    },
  });
  assert.equal(joinSame.ok, false);
  assert.equal(joinSame.reason, 'growth_room_unsupported');
});

test('worker, surfaceFrame, plants, avatarExpressions, and worldSystems gates report exact reasons', () => {
  assert.equal(
    resolveWorldLaunch({ mode: 'new', requested: { local: { worker: true } }, capabilities: { local: { worker: true } } }).local.worker.reason,
    'missing_micro_vegetation_evidence'
  );
  assert.equal(
    resolveWorldLaunch({
      mode: 'new',
      requested: { local: { worker: true } },
      capabilities: { local: { worker: { available: true, isHeadless: true, microVegetationEvidence: true } } },
    }).local.worker.reason,
    'headless_renderer'
  );
  assert.equal(
    resolveWorldLaunch({
      mode: 'new',
      requested: { local: { worker: true } },
      capabilities: { local: { worker: { available: true, isSoftwareRenderer: true, microVegetationEvidence: true } } },
    }).local.worker.reason,
    'software_renderer'
  );
  assert.equal(
    resolveWorldLaunch({
      mode: 'new',
      requested: { local: { worker: true } },
      capabilities: { local: { worker: { available: true, microVegetationEvidence: true } } },
    }).local.worker.enabled,
    true
  );

  // Surface frame tier degradation & sub-option gating.
  const sfLow = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { surfaceFrame: { enabled: true, atmosphereThermal: true, cloudWind: true } } },
    capabilities: {
      local: {
        surfaceFrame: { available: true, hasStandardDerivatives: false, atmosphereThermal: true, cloudWind: false },
      },
    },
  });
  assert.equal(sfLow.local.surfaceFrame.enabled, true);
  assert.equal(sfLow.local.surfaceFrame.tier, 'LOW');
  assert.equal(sfLow.local.surfaceFrame.options.atmosphereThermal, true);
  assert.equal(sfLow.local.surfaceFrame.options.cloudWind, false);
  assert.deepEqual(sfLow.blocked, [{ key: 'local.surfaceFrame.cloudWind', reason: 'capability_unavailable' }]);

  const sfSubOnly = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { surfaceFrame: { enabled: false, cloudWind: true } } },
    capabilities: makeAllSoloCaps(),
  });
  assert.deepEqual(sfSubOnly.blocked, [{ key: 'local.surfaceFrame.cloudWind', reason: 'missing_surface_frame_dependency' }]);

  // Plants development requires storageSupported; unnegotiated in room fails closed.
  const noStorage = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { plants: { development: true } } },
    capabilities: { local: { plants: { development: true, storageSupported: false } } },
  });
  assert.deepEqual(noStorage.blocked, [{ key: 'local.plants.development', reason: 'missing_storage_support' }]);

  const roomNoPlantNeg = resolveWorldLaunch({
    mode: 'room',
    requested: { local: { plants: { development: true } } },
    capabilities: {
      local: { multiplayer: true, plants: { development: true, storageSupported: true } },
      room: { role: 'host', worldId: WORLD_HOST, generatorVersion: 2 },
    },
  });
  assert.deepEqual(roomNoPlantNeg.blocked, [{ key: 'local.plants.development', reason: 'unnegotiated_capability' }]);

  // Avatar expressions and worldSystems=false.
  const ae = resolveWorldLaunch({
    mode: 'new',
    requested: { local: { avatarExpressions: true } },
    capabilities: { local: { avatarExpressions: true } },
  });
  assert.equal(ae.local.avatarExpressions.enabled, true);

  const wsOff = resolveWorldLaunch({
    mode: 'new',
    requested: { seed: { residents: true }, local: { trace: true, surfaceFrame: true } },
    capabilities: makeAllSoloCaps({ worldSystems: false }),
  });
  assert.equal(wsOff.seed, undefined);
  assert.deepEqual(wsOff.blocked, [
    { key: 'local.surfaceFrame', reason: 'world_systems_disabled' },
    { key: 'local.trace', reason: 'world_systems_disabled' },
    { key: 'seed.residents', reason: 'world_systems_disabled' },
  ]);
});

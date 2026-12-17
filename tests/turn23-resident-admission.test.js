/**
 * @file tests/turn23-resident-admission.test.js
 * Verification suite for Turn 23 WP-23T (`src/network/routes/ResidentAdmission.js`
 * and `src/network/routes/RoomCapabilities.js`):
 * - Export surface and zero dangling exports
 * - Default-off legacy parity and plant_dev / world_effects_v1 coexistence
 * - Host port requirement (no advertisement without a verified live port)
 * - Reference exemplar: host interactive, legacy guest unsupported on base room,
 *   modern guest negotiated, reconnect version/capability change rejected
 * - Forged switches, self-promotion, duplicate/malformed tokens, and clientCapabilities-only bypass
 * - No old handshake inheritance across reconnect or catch-up, TOCTOU commit checks
 * - Scope/world/room/epoch/actor/passport/region/verb validation and pure read-only query
 * - Strict two-phase invalidation (freeze requests first, then clear cache) including
 *   multi-listener ordering, idempotency, throwing hooks, and re-entrancy safety
 * - Client welcome, reconnect bundle, observeHostCapabilities drift, and session reuse isolation
 * - Descriptor hygiene (getters, dangerous keys, sparse arrays, async hooks, thenables)
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import * as RoomCapabilities from '../src/network/routes/RoomCapabilities.js';
import * as ResidentAdmission from '../src/network/routes/ResidentAdmission.js';
import {
  createRoomAdmission,
  reviewHandshakeCompatibility,
} from '../src/network/routes/RoomCapabilities.js';
import { RESIDENT_FEATURE } from '../src/network/routes/ResidentProtocol.js';
import {
  createDefaultWorldDescriptor,
  evaluateWorldJoinHandshake,
} from '../src/network/WorldJoinHandshake.js';
import {
  DEFAULT_PROTOCOL_CAPABILITIES,
  WIRE_PROTOCOL_VERSION,
} from '../src/network/WireProtocol.js';
import {
  computeDeterministicHash128,
  createActorId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';

const PLANT_DIGEST = computeDeterministicHash128('t23t_plant_dev_alpha');
const PLANT_TOKEN = `plant_dev_v1_1_${PLANT_DIGEST}`;
const WORLD_EFFECTS_FEATURE = 'world_effects_v1';

function makeIds(tag) {
  return {
    worldId: createWorldId({ deterministicSeed: `t23t_w_${tag}` }),
    otherWorldId: createWorldId({ deterministicSeed: `t23t_wo_${tag}` }),
    roomId: createRoomId({ deterministicSeed: `t23t_r_${tag}` }),
    hostPeerId: createPeerId({ deterministicSeed: `t23t_hp_${tag}` }),
    hostActorId: createActorId({ deterministicSeed: `t23t_ha_${tag}` }),
    hostPassportId: createPassportId({ deterministicSeed: `t23t_hpass_${tag}` }),
    peerId: createPeerId({ deterministicSeed: `t23t_gp_${tag}` }),
    actorId: createActorId({ deterministicSeed: `t23t_ga_${tag}` }),
    passportId: createPassportId({ deterministicSeed: `t23t_gpass_${tag}` }),
    profileId: createProfileId({ deterministicSeed: `t23t_gprof_${tag}` }),
    legacyPeerId: createPeerId({ deterministicSeed: `t23t_lp_${tag}` }),
    legacyActorId: createActorId({ deterministicSeed: `t23t_la_${tag}` }),
    legacyPassportId: createPassportId({ deterministicSeed: `t23t_lpass_${tag}` }),
  };
}

function makePort(overrides = {}) {
  return {
    read: () => ({ ok: true }),
    prepare: () => ({ ok: true }),
    sample: () => [],
    dispose: () => {},
    ...overrides,
  };
}

function makeProtoCaps(features = [...DEFAULT_PROTOCOL_CAPABILITIES.supportedFeatureIds, RESIDENT_FEATURE], wireVersion = 1, extra = {}) {
  return {
    ...DEFAULT_PROTOCOL_CAPABILITIES,
    wireVersion,
    supportedFeatureIds: features,
    ...extra,
  };
}

function makeHandshake(ids, hostWorld, overrides = {}) {
  return {
    protocolVersion: 1,
    handshakeId: `hs_${ids.peerId}`,
    roomId: ids.roomId,
    peerId: ids.peerId,
    actorId: ids.actorId,
    worldRevision: 1,
    worldDescriptor: hostWorld,
    admissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'single_or_friends' },
    passportManifest: {
      passportId: ids.passportId,
      profileId: ids.profileId,
      passportRevision: 1,
      progressionDigest: 'abcd1234',
      trustDomain: 'personal',
      loadout: [],
      learnedSkillIds: [],
      appearanceDescriptor: { raceId: 'human', appearanceHash: '11223344', equippedVisualIds: {} },
      requestedCompanionIds: [],
      lastReceiptSeq: 0,
    },
    clientCapabilities: [],
    ...overrides,
  };
}

function withProtoKey(base, value = {}) {
  const copy = { ...base };
  Object.defineProperty(copy, '__proto__', {
    value,
    enumerable: true,
    writable: true,
    configurable: true,
  });
  return copy;
}

test('exact export surfaces keep RoomCapabilities unchanged and expose only consumed ResidentAdmission helpers', () => {
  assert.deepEqual(Object.keys(RoomCapabilities).sort(), [
    'createRoomAdmission',
    'matchPlantDevScene',
    'reviewHandshakeCompatibility',
  ]);
  assert.deepEqual(Object.keys(ResidentAdmission).sort(), [
    'checkForgedResidentFields',
    'createResidentAdmission',
    'inspectResidentCapabilityList',
  ]);
  assert.equal(RESIDENT_FEATURE, 'resident_actions_v1');
});

test('default-off legacy parity preserves exact capability references, plant_dev, and world_effects_v1', () => {
  const ids = makeIds('parity');
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  const adm = createRoomAdmission();
  assert.equal(adm.residentAgreement(ids.hostPeerId).ok, false);
  assert.equal(adm.residentAgreement(ids.hostPeerId).reason, 'not_connected');

  const opened = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    hostActorId: ids.hostActorId,
    worldDescriptor: hostWorld,
  });
  assert.equal(opened.ok, true);
  assert.equal(adm.effectiveProtocolCapabilities(DEFAULT_PROTOCOL_CAPABILITIES), DEFAULT_PROTOCOL_CAPABILITIES);
  const baseList = ['region_delta_v1', WORLD_EFFECTS_FEATURE];
  assert.equal(adm.effectiveClientCapabilities(baseList), baseList);
  assert.deepEqual(adm.residentAgreement(ids.hostPeerId), {
    ok: false,
    enabled: false,
    reason: 'resident_disabled',
  });
  assert.equal(Object.isFrozen(adm.residentAgreement(ids.hostPeerId)), true);

  // Coexistence with locked plant_dev and world_effects_v1
  const coAdm = createRoomAdmission({
    plantDevelopment: { version: 1, digest: PLANT_DIGEST },
  });
  const port = makePort({ verbs: ['talk', 'trade'] });
  const coOpen = coAdm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    hostActorId: ids.hostActorId,
    worldDescriptor: hostWorld,
    locked: true,
    residents: { port },
    protocolCapabilities: makeProtoCaps([
      'region_delta_v1',
      WORLD_EFFECTS_FEATURE,
      RESIDENT_FEATURE,
    ]),
  });
  assert.equal(coOpen.ok, true);
  assert.equal(coAdm.plantDevelopmentAgreement().digest, PLANT_DIGEST);

  const callerCaps = {
    ...DEFAULT_PROTOCOL_CAPABILITIES,
    supportedFeatureIds: ['region_delta_v1', WORLD_EFFECTS_FEATURE],
  };
  const projected = coAdm.effectiveProtocolCapabilities(callerCaps);
  assert.equal(projected.supportedFeatureIds.includes(PLANT_TOKEN), true);
  assert.equal(projected.supportedFeatureIds.includes(RESIDENT_FEATURE), true);
  assert.equal(projected.supportedFeatureIds.includes(WORLD_EFFECTS_FEATURE), true);
  assert.deepEqual(callerCaps.supportedFeatureIds, ['region_delta_v1', WORLD_EFFECTS_FEATURE]);

  // Explicit omission of RESIDENT_FEATURE when explicitCapabilities=true is respected
  const explicitAdm = createRoomAdmission({
    residents: { port },
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: ['region_delta_v1'] },
    explicitCapabilities: true,
  });
  explicitAdm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    worldDescriptor: hostWorld,
  });
  assert.equal(explicitAdm.residentAgreement(ids.hostPeerId).ok, false);
  assert.equal(explicitAdm.residentAgreement(ids.hostPeerId).reason, 'resident_disabled');
  const expCaps = { wireVersion: 1, supportedFeatureIds: ['region_delta_v1'] };
  assert.equal(explicitAdm.effectiveProtocolCapabilities(expCaps), expCaps);
});

test('host never advertises or grants resident capability without a verified live port', () => {
  const ids = makeIds('host_port');
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });

  // Bare boolean residents: true without a port fails closed and strips RESIDENT_FEATURE
  const adm = createRoomAdmission();
  adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    worldDescriptor: hostWorld,
    residents: true,
    protocolCapabilities: makeProtoCaps(),
  });
  assert.deepEqual(adm.residentAgreement(ids.hostPeerId), {
    ok: false,
    enabled: false,
    reason: 'host_resident_port_unavailable',
  });
  const advertised = adm.effectiveProtocolCapabilities(makeProtoCaps());
  assert.equal(advertised.supportedFeatureIds.includes(RESIDENT_FEATURE), false);

  // Guest still joins base room cleanly without resident agreement
  const join = adm.prepareJoin({
    peerId: ids.peerId,
    actorId: ids.actorId,
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps(),
    worldDescriptor: hostWorld,
  });
  assert.equal(join.ok, true);
  assert.equal(join.commit().ok, true);
  assert.equal(adm.residentAgreement(ids.peerId).reason, 'host_resident_port_unavailable');

  // Invalid port shapes rejected by setResidentPort
  assert.equal(adm.setResidentPort(true).reason, 'invalid_host_resident_port');
  assert.equal(adm.setResidentPort({}).reason, 'invalid_host_resident_port');
  assert.equal(adm.setResidentPort({ prepare: () => {} }).reason, 'invalid_host_resident_port');
  assert.equal(adm.setResidentPort({ read: () => {} }).reason, 'invalid_host_resident_port');
  assert.equal(adm.setResidentPort({ prepare: async () => {}, read: () => {} }).reason, 'async_hook_unsupported');
  assert.equal(adm.setResidentPort(async () => makePort()).reason, 'async_hook_unsupported');
  assert.equal(adm.setResidentPort(makePort({ authority: 'client' })).reason, 'invalid_host_resident_port');
  assert.equal(adm.setResidentPort(makePort({ verbs: ['invalid_verb'] })).reason, 'invalid_resident_verbs');
  assert.equal(adm.setResidentPort(makePort({ verbs: ['talk', 'talk'] })).reason, 'duplicate_resident_verb');

  // Structurally valid but unavailable ports (disposed, disabled, unready, empty verbs, isReady false/throws)
  for (const badLive of [
    makePort({ disposed: true }),
    makePort({ enabled: false }),
    makePort({ ready: false }),
    makePort({ verbs: [] }),
    makePort({ isReady: () => false }),
    makePort({
      isReady: () => {
        throw new Error('probe fail');
      },
    }),
  ]) {
    const res = adm.setResidentPort(badLive);
    assert.equal(res.ok, true);
    assert.equal(res.enabled, false);
    assert.equal(adm.residentAgreement(ids.hostPeerId).ok, false);
    assert.equal(adm.residentAgreement(ids.hostPeerId).reason, 'host_resident_port_unavailable');
  }

  // Port with async isReady rejected live
  adm.setResidentPort(makePort({ isReady: () => Promise.resolve(true) }));
  assert.equal(adm.residentAgreement(ids.hostPeerId).reason, 'async_hook_unsupported');

  // Port with project instead of read (RoomResidents shape) is accepted, defaulting to ['talk']
  const projPort = { prepare: () => {}, project: () => {} };
  const attached = adm.setResidentPort(projPort);
  assert.equal(attached.ok, true);
  assert.equal(attached.enabled, true);
  assert.deepEqual(attached.verbs, ['talk']);
  assert.equal(adm.residentAgreement(ids.hostPeerId).ok, true);

  // Provider function swapping object reference or throwing fails closed
  let liveObj = makePort({ verbs: ['talk', 'trade'] });
  let shouldThrow = false;
  adm.setResidentPort(() => {
    if (shouldThrow) throw new Error('boom');
    return liveObj;
  });
  const hostAgr = adm.residentAgreement(ids.hostPeerId);
  assert.equal(hostAgr.ok, true);
  assert.deepEqual(hostAgr.verbs, ['talk', 'trade']);

  liveObj = makePort({ verbs: ['talk', 'trade'] });
  assert.equal(adm.residentAgreement(ids.hostPeerId).reason, 'host_resident_port_changed');

  shouldThrow = true;
  assert.equal(adm.residentAgreement(ids.hostPeerId).reason, 'host_resident_port_unavailable');

  // Default port in constructor can be explicitly cleared with residents: { port: null }
  const defaultPortAdm = createRoomAdmission({ residents: { port: makePort() } });
  defaultPortAdm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    residents: { enabled: true, port: null },
  });
  assert.equal(defaultPortAdm.residentAgreement(ids.hostPeerId).reason, 'host_resident_port_unavailable');

  // Default config verbs intersect with port verbs and never expand beyond port
  const verbAdm = createRoomAdmission({
    residents: { port: makePort({ verbs: ['talk', 'trade'] }), verbs: ['trade', 'fight'] },
  });
  verbAdm.openHostRoom({ worldId: ids.worldId, roomId: ids.roomId, hostPeerId: ids.hostPeerId });
  assert.deepEqual(verbAdm.residentAgreement(ids.hostPeerId).verbs, ['trade']);
});

test('exemplar: host interacts, legacy guest stays on base room, modern guest negotiates, reconnect version change rejected', () => {
  const ids = makeIds('exemplar');
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  const port = makePort({ verbs: ['talk', 'trade', 'recruit', 'leave', 'fight'] });
  const events = [];

  const adm = createRoomAdmission({
    supported: { wireVersions: [1, 2], protocolVersions: [1, 2, WIRE_PROTOCOL_VERSION] },
    residents: {
      port,
      freezeRequests: (ev) => events.push({ ...ev }),
      clearCache: (ev) => events.push({ ...ev }),
    },
  });

  const opened = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    hostActorId: ids.hostActorId,
    hostPassportId: ids.hostPassportId,
    worldDescriptor: hostWorld,
    protocolVersion: 1,
    supported: { wireVersions: [1, 2], protocolVersions: [1, 2] },
    protocolCapabilities: makeProtoCaps(['region_delta_v1', 'travel_receipt_v1', RESIDENT_FEATURE], 1),
  });
  assert.equal(opened.ok, true);

  // Host peer can interact immediately
  const hostAgr = adm.residentAgreement(ids.hostPeerId);
  assert.equal(hostAgr.ok, true);
  assert.equal(hostAgr.enabled, true);
  assert.equal(hostAgr.isHostPeer, true);
  assert.equal(hostAgr.feature, RESIDENT_FEATURE);
  assert.equal(hostAgr.version, 1);
  assert.equal(hostAgr.wireVersion, 1);
  assert.equal(hostAgr.protocolVersion, 1);
  assert.deepEqual(hostAgr.verbs, ['fight', 'leave', 'recruit', 'talk', 'trade']);
  assert.equal(Object.isFrozen(hostAgr), true);
  assert.equal(Object.isFrozen(hostAgr.verbs), true);
  assert.equal(Object.isFrozen(hostAgr.supportedFeatureIds), true);

  // Legacy guest without RESIDENT_FEATURE still joins base room cleanly
  const legacyJoin = adm.prepareJoin({
    peerId: ids.legacyPeerId,
    actorId: ids.legacyActorId,
    passportId: ids.legacyPassportId,
    reconnectToken: 'tok_legacy',
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps(['region_delta_v1'], 1),
    worldDescriptor: hostWorld,
  });
  assert.equal(legacyJoin.ok, true);
  assert.equal(legacyJoin.commit().ok, true);
  assert.equal(adm.isPeerAdmitted(ids.legacyPeerId), true);
  assert.deepEqual(adm.residentAgreement(ids.legacyPeerId), {
    ok: false,
    enabled: false,
    reason: 'resident_feature_unsupported',
  });

  // Modern guest joins with RESIDENT_FEATURE -> intersected features only
  const modernJoin = adm.prepareJoin({
    peerId: ids.peerId,
    actorId: ids.actorId,
    passportId: ids.passportId,
    reconnectToken: 'tok_modern',
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps(['region_delta_v1', 'extra_client_only', RESIDENT_FEATURE], 1),
    worldDescriptor: hostWorld,
  });
  assert.equal(modernJoin.ok, true);
  // Before commit, NOT agreed
  assert.equal(adm.residentAgreement(ids.peerId).ok, false);
  assert.equal(modernJoin.commit().ok, true);

  const guestAgr = adm.residentAgreement(ids.peerId);
  assert.equal(guestAgr.ok, true);
  assert.equal(guestAgr.isHostPeer, false);
  assert.equal(guestAgr.peerId, ids.peerId);
  assert.equal(guestAgr.actorId, ids.actorId);
  assert.equal(guestAgr.passportId, ids.passportId);
  assert.equal(guestAgr.worldId, ids.worldId);
  assert.equal(guestAgr.roomId, ids.roomId);
  assert.equal(guestAgr.epoch, opened.epoch);
  assert.deepEqual(guestAgr.supportedFeatureIds, ['region_delta_v1', RESIDENT_FEATURE]);
  const initialSeq = guestAgr.negotiationSeq;

  // Disconnect and reconnect with matching versions -> fresh agreement with incremented negotiationSeq
  events.length = 0;
  adm.markDisconnected(ids.peerId);
  assert.equal(adm.residentAgreement(ids.peerId).reason, 'peer_disconnected');
  assert.equal(adm.residentAgreement(ids.peerId).frozen, true);
  assert.deepEqual(events.map((e) => e.phase), ['freeze', 'clear']);

  const okReconn = adm.prepareReconnect({
    peerId: ids.peerId,
    passportId: ids.passportId,
    roomId: ids.roomId,
    worldId: ids.worldId,
    epoch: opened.epoch,
    reconnectToken: 'tok_modern',
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps(['region_delta_v1', RESIDENT_FEATURE], 1),
  });
  assert.equal(okReconn.ok, true);
  assert.equal(adm.residentAgreement(ids.peerId).ok, false);
  assert.equal(okReconn.commit().ok, true);
  const reAgr = adm.residentAgreement(ids.peerId);
  assert.equal(reAgr.ok, true);
  assert.equal(reAgr.negotiationSeq > initialSeq, true);

  // Reconnect with supported-but-changed wireVersion (1 -> 2) is rejected & invalidated
  const admMulti = createRoomAdmission({
    supported: { wireVersions: [1, 2], protocolVersions: [1, 2] },
    residents: { port },
  });
  const op2 = admMulti.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    worldDescriptor: hostWorld,
  });
  admMulti
    .prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      reconnectToken: 'tok_m2',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
      worldDescriptor: hostWorld,
    })
    .commit();
  admMulti.markDisconnected(ids.peerId);

  assert.equal(
    admMulti.prepareReconnect({
      peerId: ids.peerId,
      epoch: op2.epoch,
      reconnectToken: 'tok_m2',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 2),
    }).reason,
    'resident_version_changed'
  );

  // Fresh join renegotiates after version change rejection
  admMulti.removePeer(ids.peerId);
  admMulti
    .prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      reconnectToken: 'tok_m3',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
      worldDescriptor: hostWorld,
    })
    .commit();
  admMulti.markDisconnected(ids.peerId);

  // Supported-but-changed protocolVersion (1 -> 2)
  assert.equal(
    admMulti.prepareReconnect({
      peerId: ids.peerId,
      epoch: op2.epoch,
      reconnectToken: 'tok_m3',
      protocolVersion: 2,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
    }).reason,
    'resident_version_changed'
  );

  // Unsupported wireVersion (1 -> 9) rejected with unsupported_version
  admMulti.removePeer(ids.peerId);
  admMulti
    .prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      reconnectToken: 'tok_m4',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
      worldDescriptor: hostWorld,
    })
    .commit();
  assert.equal(
    admMulti.prepareReconnect({
      peerId: ids.peerId,
      epoch: op2.epoch,
      reconnectToken: 'tok_m4',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 9),
    }).reason,
    'unsupported_version'
  );
  // Authenticated failed reconnect invalidated the active connected peer too
  assert.equal(admMulti.residentAgreement(ids.peerId).ok, false);
  assert.equal(admMulti.residentAgreement(ids.peerId).frozen, true);

  // Changed resident token version (resident_actions_v1 -> resident_actions_v2) on reconnect
  admMulti.removePeer(ids.peerId);
  admMulti
    .prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      reconnectToken: 'tok_m5',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
      worldDescriptor: hostWorld,
    })
    .commit();
  assert.equal(
    admMulti.prepareReconnect({
      peerId: ids.peerId,
      epoch: op2.epoch,
      reconnectToken: 'tok_m5',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps(['resident_actions_v2'], 1),
    }).reason,
    'resident_version_changed'
  );

  // Legacy guest can still reconnect cleanly without RESIDENT_FEATURE
  adm.markDisconnected(ids.legacyPeerId);
  const legReconn = adm.prepareReconnect({
    peerId: ids.legacyPeerId,
    passportId: ids.legacyPassportId,
    epoch: opened.epoch,
    reconnectToken: 'tok_legacy',
  });
  assert.equal(legReconn.ok, true);
  assert.equal(legReconn.commit().ok, true);
  assert.equal(adm.residentAgreement(ids.legacyPeerId).reason, 'resident_feature_unsupported');
});

test('forged switches, self-promotion, duplicate/malformed tokens, and clientCapabilities-only bypass are rejected', () => {
  const ids = makeIds('forged');
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  const port = makePort();
  const adm = createRoomAdmission({ residents: { port } });
  adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    worldDescriptor: hostWorld,
  });

  // Forged switches inside protocolCapabilities, handshake, and evaluateWorldJoinHandshake
  for (const key of ['supportsResidents', 'residentsEnabled', 'residentActions', 'residents', 'allowResidents']) {
    const res = adm.prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      protocolCapabilities: makeProtoCaps(['region_delta_v1'], 1, { [key]: true }),
    });
    assert.equal(res.ok, false, `expected reject for ${key}`);
    assert.equal(res.reason, 'forged_resident_switch');

    const hsEval = evaluateWorldJoinHandshake({
      handshake: makeHandshake(ids, hostWorld, { [key]: true }),
      hostWorldDescriptor: hostWorld,
    });
    assert.equal(hsEval.decision.accepted, false);
    assert.equal(hsEval.decision.reason, 'forged_resident_switch');
  }

  for (const key of ['isHost', 'authorized', 'residentAgreement', 'residentPort', 'residentAuthority']) {
    const res = adm.prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      [key]: key === 'residentPort' ? port : true,
      protocolCapabilities: makeProtoCaps(),
    });
    assert.equal(res.ok, false, `expected reject for ${key}`);
    assert.equal(res.reason, 'self_promotion_forbidden');
  }

  // Duplicate and malformed resident tokens
  assert.equal(
    reviewHandshakeCompatibility({
      mode: 'join',
      hostWorldDescriptor: hostWorld,
      clientProtocolCapabilities: makeProtoCaps([RESIDENT_FEATURE, RESIDENT_FEATURE]),
    }).reason,
    'duplicate_resident_feature'
  );
  for (const badTok of ['resident_actions', 'resident_actions_v0', 'resident_actions_v1_admin']) {
    assert.equal(
      reviewHandshakeCompatibility({
        mode: 'join',
        hostWorldDescriptor: hostWorld,
        clientProtocolCapabilities: makeProtoCaps([badTok]),
      }).reason,
      'invalid_resident_feature'
    );
  }

  // Conflicting protocolVersion between top-level and handshake
  assert.equal(
    adm.prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      protocolVersion: 1,
      handshake: makeHandshake(ids, hostWorld, { protocolVersion: 2 }),
      protocolCapabilities: makeProtoCaps(),
    }).reason,
    'protocol_version_conflict'
  );

  // clientCapabilities alone (omitted from supportedFeatureIds) does NOT grant residentAgreement
  const bypassJoin = adm.prepareJoin({
    peerId: ids.peerId,
    actorId: ids.actorId,
    reconnectToken: 'tok_b',
    protocolVersion: 1,
    clientCapabilities: [RESIDENT_FEATURE],
    protocolCapabilities: makeProtoCaps(['region_delta_v1']),
    worldDescriptor: hostWorld,
  });
  assert.equal(bypassJoin.ok, true);
  assert.equal(bypassJoin.commit().ok, true);
  assert.equal(adm.residentAgreement(ids.peerId).ok, false);
  assert.equal(adm.residentAgreement(ids.peerId).reason, 'resident_feature_unsupported');

  // Legacy peer cannot promote on catchup or rejoin
  assert.equal(
    adm.prepareCatchup({
      peerId: ids.peerId,
      reconnectToken: 'tok_b',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE]),
    }).reason,
    'self_promotion_forbidden'
  );
  adm.markDisconnected(ids.peerId);
  assert.equal(
    adm.prepareReconnect({
      peerId: ids.peerId,
      reconnectToken: 'tok_b',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE]),
    }).reason,
    'resident_renegotiation_required'
  );
  assert.equal(
    adm.prepareReconnect({
      peerId: ids.peerId,
      reconnectToken: 'tok_b',
      packet: { supportsResidents: true },
    }).reason,
    'forged_resident_switch'
  );

  // Client cannot supply host port in beginClientJoin or call setResidentPort
  const cli = createRoomAdmission();
  assert.equal(
    cli.beginClientJoin({
      roomId: ids.roomId,
      peerId: ids.peerId,
      hostPeerId: ids.hostPeerId,
      residents: { port },
    }).reason,
    'self_promotion_forbidden'
  );
  assert.equal(
    cli.beginClientJoin({
      roomId: ids.roomId,
      peerId: ids.peerId,
      hostPeerId: ids.hostPeerId,
      residents: true,
    }).ok,
    true
  );
  assert.equal(cli.setResidentPort(port).reason, 'not_host_room');

  // Reusing an admission instance from host -> leave -> client never treats host port as client authority
  const reuse = createRoomAdmission({ residents: { port } });
  reuse.openHostRoom({ worldId: ids.worldId, roomId: ids.roomId, hostPeerId: ids.hostPeerId });
  assert.equal(reuse.residentAgreement(ids.hostPeerId).ok, true);
  reuse.leave();
  assert.equal(reuse.beginClientJoin({ roomId: ids.roomId, peerId: ids.peerId }).ok, true);
  reuse
    .prepareWelcome({
      roomId: ids.roomId,
      worldId: ids.worldId,
      epoch: 'ep_legacy_host',
      protocolCapabilities: makeProtoCaps(['region_delta_v1']),
    })
    .commit();
  assert.equal(reuse.residentAgreement(ids.peerId).ok, false);
  assert.equal(reuse.residentAgreement(ids.peerId).reason, 'resident_feature_unsupported');
});

test('no old handshake inheritance on reconnect/catchup, spoof resistance, and TOCTOU commit guards', () => {
  const ids = makeIds('no_inherit');
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  const port1 = makePort();
  const port2 = makePort();
  const adm = createRoomAdmission({ residents: { port: port1 } });
  const opened = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    worldDescriptor: hostWorld,
  });

  function joinFresh(token) {
    adm.removePeer(ids.peerId);
    adm
      .prepareJoin({
        peerId: ids.peerId,
        actorId: ids.actorId,
        passportId: ids.passportId,
        reconnectToken: token,
        protocolVersion: 1,
        protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
        worldDescriptor: hostWorld,
      })
      .commit();
  }

  // Omitting protocolCapabilities, supportedFeatureIds, RESIDENT_FEATURE, wireVersion, or protocolVersion
  const badReconnects = [
    [{ protocolVersion: 1 }, 'resident_renegotiation_required'],
    [{ protocolVersion: 1, protocolCapabilities: { wireVersion: 1 } }, 'resident_renegotiation_required'],
    [{ protocolVersion: 1, protocolCapabilities: makeProtoCaps(['region_delta_v1'], 1) }, 'resident_renegotiation_required'],
    [{ protocolVersion: 1, protocolCapabilities: { supportedFeatureIds: [RESIDENT_FEATURE] } }, 'missing_wire_version'],
    [{ protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1) }, 'missing_protocol_version'],
  ];
  for (let i = 0; i < badReconnects.length; i += 1) {
    const [extra, expectedReason] = badReconnects[i];
    const tok = `tok_ni_${i}`;
    joinFresh(tok);
    adm.markDisconnected(ids.peerId);
    const res = adm.prepareReconnect({
      peerId: ids.peerId,
      passportId: ids.passportId,
      epoch: opened.epoch,
      reconnectToken: tok,
      ...extra,
    });
    assert.equal(res.ok, false, `case ${i}`);
    assert.equal(res.reason, expectedReason, `case ${i}`);
    assert.equal(adm.residentAgreement(ids.peerId).ok, false);
  }

  // Catchup preserves negotiationSeq when matching, rejects when omitting protocolCapabilities
  joinFresh('tok_cu');
  const seqBefore = adm.residentAgreement(ids.peerId).negotiationSeq;
  const cuOk = adm.prepareCatchup({
    peerId: ids.peerId,
    passportId: ids.passportId,
    reconnectToken: 'tok_cu',
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
  });
  assert.equal(cuOk.ok, true);
  assert.equal(cuOk.commit().ok, true);
  assert.equal(adm.residentAgreement(ids.peerId).negotiationSeq, seqBefore);

  // Spoofed reconnect with wrong token must NOT invalidate healthy connected peer
  const spoof = adm.prepareReconnect({
    peerId: ids.peerId,
    passportId: ids.passportId,
    reconnectToken: 'tok_wrong',
    protocolVersion: 99,
  });
  assert.equal(spoof.reason, 'invalid_reconnect_token');
  assert.equal(adm.residentAgreement(ids.peerId).ok, true);

  // TOCTOU: port swapped between prepareReconnect and commit cancels reconnect
  adm.markDisconnected(ids.peerId);
  const pendingReconn = adm.prepareReconnect({
    peerId: ids.peerId,
    passportId: ids.passportId,
    reconnectToken: 'tok_cu',
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
  });
  assert.equal(pendingReconn.ok, true);
  adm.setResidentPort(port2);
  const lateCommit = pendingReconn.commit();
  assert.equal(lateCommit.ok, false);
  assert.equal(lateCommit.reason, 'resident_renegotiation_required');
  assert.equal(adm.isPeerAdmitted(ids.peerId), false);

  // TOCTOU: port detached between prepareJoin and commit leaves base join intact without resident agreement
  const pendingJoin = adm.prepareJoin({
    peerId: ids.legacyPeerId,
    actorId: ids.legacyActorId,
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
    worldDescriptor: hostWorld,
  });
  assert.equal(pendingJoin.ok, true);
  adm.setResidentPort(null);
  assert.equal(pendingJoin.commit().ok, true);
  assert.equal(adm.residentAgreement(ids.legacyPeerId).ok, false);

  // Re-joining with same peerId after host port swap succeeds via fresh handshake
  adm.setResidentPort(port1);
  assert.equal(adm.residentAgreement(ids.peerId).ok, false);
  const renegotiated = adm.prepareJoin({
    peerId: ids.peerId,
    actorId: ids.actorId,
    passportId: ids.passportId,
    reconnectToken: 'tok_fresh',
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
    worldDescriptor: hostWorld,
  });
  assert.equal(renegotiated.ok, true);
  assert.equal(renegotiated.commit().ok, true);
  assert.equal(adm.residentAgreement(ids.peerId).ok, true);
  assert.equal(adm.residentAgreement(ids.peerId).negotiationSeq > seqBefore, true);
});

test('residentAgreement validates world/room/epoch/identity/region/verb/seq and stays strictly read-only', () => {
  const ids = makeIds('scope');
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  const port = makePort({ verbs: ['talk', 'trade'] });
  const hookCalls = [];
  const regA = { worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'reg_a' };
  const regB = { worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'reg_b' };
  const regOther = { worldId: ids.otherWorldId, domainId: 0, floorId: 0, regionId: 'reg_a' };

  const adm = createRoomAdmission({
    residents: {
      port,
      freezeRequests: () => hookCalls.push('freeze'),
      clearCache: () => hookCalls.push('clear'),
    },
  });
  const opened = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    worldDescriptor: hostWorld,
  });
  adm
    .prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      passportId: ids.passportId,
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
      grantedRegions: [regA],
      worldDescriptor: hostWorld,
    })
    .commit();

  const agr = adm.residentAgreement(ids.peerId, {
    worldId: ids.worldId,
    roomId: ids.roomId,
    epoch: opened.epoch,
    actorId: ids.actorId,
    passportId: ids.passportId,
    protocolVersion: 1,
    wireVersion: 1,
    regionKey: regA,
    verb: 'trade',
  });
  assert.equal(agr.ok, true);
  assert.equal(
    adm.residentAgreement(ids.peerId, { negotiationSeq: agr.negotiationSeq }).ok,
    true
  );

  assert.equal(adm.residentAgreement('peer_unknown').reason, 'unknown_peer');
  assert.equal(adm.residentAgreement('').reason, 'invalid_peer_id');
  assert.equal(adm.residentAgreement('__proto__').reason, 'invalid_peer_id');
  assert.equal(adm.residentAgreement(undefined).reason, 'invalid_peer_id');
  assert.equal(adm.residentAgreement(ids.peerId, { worldId: ids.otherWorldId }).reason, 'cross_world_identity');
  assert.equal(adm.residentAgreement(ids.peerId, { roomId: 'room_wrong' }).reason, 'room_mismatch');
  assert.equal(adm.residentAgreement(ids.peerId, { epoch: 'ep_wrong' }).reason, 'stale_epoch');
  assert.equal(adm.residentAgreement(ids.peerId, { actorId: 'actor_wrong' }).reason, 'actor_mismatch');
  assert.equal(adm.residentAgreement(ids.peerId, { passportId: 'pass_wrong' }).reason, 'passport_mismatch');
  assert.equal(adm.residentAgreement(ids.peerId, { protocolVersion: 2 }).reason, 'protocol_version_mismatch');
  assert.equal(adm.residentAgreement(ids.peerId, { wireVersion: 2 }).reason, 'wire_version_mismatch');
  assert.equal(adm.residentAgreement(ids.peerId, { negotiationSeq: agr.negotiationSeq + 99 }).reason, 'stale_negotiation');
  assert.equal(adm.residentAgreement(ids.peerId, { verb: 'fight' }).reason, 'resident_verb_unsupported');
  assert.equal(adm.residentAgreement(ids.peerId, { verb: 'steal' }).reason, 'invalid_verb');
  assert.equal(adm.residentAgreement(ids.peerId, { regionKey: regB }).reason, 'region_access_denied');
  assert.equal(adm.residentAgreement(ids.peerId, { regionKey: regOther }).reason, 'cross_world_region');
  assert.equal(adm.residentAgreement(ids.peerId, { extra: 1 }).reason, 'unknown_field');

  // Flipping port.disposed behind our back makes residentAgreement fail closed with zero side-effect callbacks
  port.disposed = true;
  assert.equal(adm.residentAgreement(ids.peerId).reason, 'host_resident_port_unavailable');
  assert.equal(adm.residentAgreement(ids.hostPeerId).reason, 'host_resident_port_unavailable');
  assert.equal(hookCalls.length, 0);
  port.disposed = false;

  // Handshake without protocolVersion on join fails closed for resident agreement
  const noProtoAdm = createRoomAdmission({ residents: { port } });
  noProtoAdm.openHostRoom({ worldId: ids.worldId, roomId: ids.roomId, hostPeerId: ids.hostPeerId });
  const hsNoProto = makeHandshake(ids, hostWorld);
  delete hsNoProto.protocolVersion;
  noProtoAdm
    .prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      handshake: hsNoProto,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
    })
    .commit();
  assert.equal(noProtoAdm.residentAgreement(ids.peerId).reason, 'missing_protocol_version');
});

test('invalidation strictly freezes requests before clearing cache across all triggers, listeners, and throwing hooks', () => {
  const ids = makeIds('invalidate');
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  const port1 = makePort();
  const port2 = makePort();
  const log = [];

  const adm = createRoomAdmission({
    residents: {
      port: port1,
      freezeRequests: (ev) => {
        const snap = adm.residentAgreement(ev.peerIds[0] || ids.peerId);
        log.push({
          src: 'opt',
          phase: ev.phase,
          reason: ev.reason,
          cachedCount: ev.cachedCount,
          agrOk: snap.ok,
          agrFrozen: snap.frozen === true,
        });
      },
      clearCache: (ev) => {
        log.push({
          src: 'opt',
          phase: ev.phase,
          reason: ev.reason,
          clearedCount: ev.clearedCount,
          cachedCount: ev.cachedCount,
        });
      },
    },
  });

  // Second listener added via onResidentInvalidation; all freeze handlers must run before any clear handler
  let throwOnFreeze = false;
  let reenterOnFreeze = false;
  const off = adm.onResidentInvalidation({
    freezeRequests: (ev) => {
      log.push({ src: 'sub', phase: ev.phase, reason: ev.reason, cachedCount: ev.cachedCount });
      if (reenterOnFreeze) {
        adm.invalidateResident({ peerId: ids.peerId, reason: 'reentrant' });
      }
      if (throwOnFreeze) throw new Error('freeze boom');
    },
    clearCache: (ev) => {
      log.push({ src: 'sub', phase: ev.phase, reason: ev.reason, clearedCount: ev.clearedCount });
    },
  });

  adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    worldDescriptor: hostWorld,
  });
  adm
    .prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      passportId: ids.passportId,
      reconnectToken: 'tok_inv',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
      worldDescriptor: hostWorld,
    })
    .commit();

  // 1. Disconnect peer: opt.freeze -> sub.freeze -> opt.clear -> sub.clear; cache still present during freeze
  log.length = 0;
  adm.markDisconnected(ids.peerId);
  assert.deepEqual(
    log.map((x) => `${x.src}:${x.phase}`),
    ['opt:freeze', 'sub:freeze', 'opt:clear', 'sub:clear']
  );
  assert.equal(log[0].cachedCount, 1);
  assert.equal(log[0].agrOk, false);
  assert.equal(log[0].agrFrozen, true);
  assert.equal(log[2].clearedCount, 1);
  assert.equal(log[2].cachedCount, 1); // host peer agreement still cached
  assert.equal(adm.residentAgreement(ids.hostPeerId).ok, true);

  // Repeated disconnect does not duplicate invalidation
  log.length = 0;
  adm.markDisconnected(ids.peerId);
  assert.equal(log.length, 0);

  // Reconnect guest and test revoke with throwing + re-entrant freeze hook
  adm
    .prepareReconnect({
      peerId: ids.peerId,
      passportId: ids.passportId,
      reconnectToken: 'tok_inv',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
    })
    .commit();

  log.length = 0;
  throwOnFreeze = true;
  reenterOnFreeze = true;
  const invRes = adm.invalidateResident({ peerId: ids.peerId, reason: 'stream_gap' });
  throwOnFreeze = false;
  reenterOnFreeze = false;
  assert.equal(invRes.ok, true);
  assert.equal(invRes.frozen, true);
  assert.equal(invRes.cleared, true);
  assert.equal(invRes.errors.length, 1);
  assert.equal(invRes.errors[0].reason, 'resident_freeze_error');
  assert.deepEqual(
    log.map((x) => `${x.src}:${x.phase}`),
    ['opt:freeze', 'sub:freeze', 'opt:clear', 'sub:clear']
  );
  assert.equal(adm.residentAgreement(ids.peerId).reason, 'stream_gap');
  assert.equal(adm.residentAgreement(ids.hostPeerId).ok, true);

  // Re-join via fresh handshake, then swap host port: host unfrozen, guest requires renegotiation
  adm
    .prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      passportId: ids.passportId,
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
      worldDescriptor: hostWorld,
    })
    .commit();
  log.length = 0;
  const swapRes = adm.setResidentPort(port2);
  assert.equal(swapRes.ok, true);
  assert.equal(swapRes.enabled, true);
  assert.deepEqual(
    log.map((x) => `${x.src}:${x.phase}`),
    ['opt:freeze', 'sub:freeze', 'opt:clear', 'sub:clear']
  );
  assert.equal(log[0].cachedCount, 2); // host + guest
  assert.equal(log[2].clearedCount, 2);
  assert.equal(adm.residentAgreement(ids.hostPeerId).ok, true);
  assert.equal(adm.residentAgreement(ids.peerId).ok, false);
  assert.equal(adm.residentAgreement(ids.peerId).reason, 'resident_renegotiation_required');

  // Revoke connected guest triggers freeze -> clear and marks access_revoked
  const revAdm = createRoomAdmission({
    residents: {
      port: port1,
      freezeRequests: (ev) => log.push({ src: 'rev', phase: ev.phase, reason: ev.reason }),
      clearCache: (ev) => log.push({ src: 'rev', phase: ev.phase, reason: ev.reason }),
    },
  });
  revAdm.openHostRoom({ worldId: ids.worldId, roomId: ids.roomId, hostPeerId: ids.hostPeerId });
  revAdm
    .prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      passportId: ids.passportId,
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
    })
    .commit();
  log.length = 0;
  revAdm.revoke({ peerId: ids.peerId });
  assert.deepEqual(
    log.map((x) => `${x.phase}:${x.reason}`),
    ['freeze:access_revoked', 'clear:access_revoked']
  );
  assert.equal(revAdm.residentAgreement(ids.peerId).reason, 'access_revoked');
  assert.equal(revAdm.residentAgreement(ids.hostPeerId).ok, true);

  // removePeer on connected guest triggers freeze -> clear and returns unknown_peer
  revAdm
    .prepareJoin({
      peerId: ids.legacyPeerId,
      actorId: ids.legacyActorId,
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
    })
    .commit();
  log.length = 0;
  revAdm.removePeer(ids.legacyPeerId);
  assert.deepEqual(
    log.map((x) => `${x.phase}:${x.reason}`),
    ['freeze:peer_removed', 'clear:peer_removed']
  );
  assert.equal(revAdm.residentAgreement(ids.legacyPeerId).reason, 'unknown_peer');

  // Unsubscribe removes listener; leave and dispose run freeze -> clear once
  off();
  log.length = 0;
  adm.leave();
  assert.deepEqual(
    log.map((x) => `${x.src}:${x.phase}`),
    ['opt:freeze', 'opt:clear']
  );
  log.length = 0;
  adm.dispose();
  adm.dispose();
  assert.equal(log.length, 0);
  assert.equal(adm.residentAgreement(ids.hostPeerId).reason, 'disposed');
  assert.equal(adm.invalidateResident().reason, 'disposed');
});

test('client welcome, observeHostCapabilities drift, reconnect bundle, and legacy client isolation', () => {
  const ids = makeIds('client_sym');
  const events = [];
  const cli = createRoomAdmission({
    residents: {
      enabled: true,
      freezeRequests: (ev) => events.push({ phase: ev.phase, reason: ev.reason, cachedCount: ev.cachedCount }),
      clearCache: (ev) => events.push({ phase: ev.phase, reason: ev.reason, clearedCount: ev.clearedCount }),
    },
  });

  cli.beginClientJoin({
    roomId: ids.roomId,
    peerId: ids.peerId,
    actorId: ids.actorId,
    passportId: ids.passportId,
    hostPeerId: ids.hostPeerId,
  });
  assert.equal(cli.effectiveProtocolCapabilities(DEFAULT_PROTOCOL_CAPABILITIES).supportedFeatureIds.includes(RESIDENT_FEATURE), true);
  assert.equal(cli.residentAgreement(ids.peerId).reason, 'not_connected');

  const welcome = cli.prepareWelcome({
    roomId: ids.roomId,
    worldId: ids.worldId,
    hostPeerId: ids.hostPeerId,
    epoch: 'ep_c1',
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps(['region_delta_v1', RESIDENT_FEATURE], 1),
  });
  assert.equal(welcome.ok, true);
  assert.equal(cli.residentAgreement(ids.peerId).reason, 'not_connected');
  assert.equal(welcome.commit().ok, true);

  const cAgr = cli.residentAgreement(ids.peerId);
  assert.equal(cAgr.ok, true);
  assert.equal(cAgr.role, 'client');
  assert.equal(cAgr.isHostPeer, false);
  assert.equal(cAgr.verbs, null);
  assert.deepEqual(cAgr.supportedFeatureIds, ['region_delta_v1', RESIDENT_FEATURE]);
  assert.equal(cli.residentAgreement(ids.legacyPeerId).reason, 'unknown_peer');

  // Matching observeHostCapabilities (no protocolVersion on sync frame) succeeds
  assert.equal(
    cli.observeHostCapabilities({
      roomId: ids.roomId,
      worldId: ids.worldId,
      hostPeerId: ids.hostPeerId,
      epoch: 'ep_c1',
      protocolCapabilities: makeProtoCaps(['region_delta_v1', RESIDENT_FEATURE], 1),
    }).ok,
    true
  );

  // Client disconnect freezes -> clears; matching reconnect bundle restores with incremented negotiationSeq
  const seqClientBefore = cAgr.negotiationSeq;
  events.length = 0;
  cli.markClientDisconnected();
  assert.deepEqual(events.map((e) => e.phase), ['freeze', 'clear']);
  assert.equal(cli.residentAgreement(ids.peerId).frozen, true);

  const okBundle = cli.prepareReconnectBundle({
    roomId: ids.roomId,
    worldId: ids.worldId,
    hostPeerId: ids.hostPeerId,
    epoch: 'ep_c1',
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps(['region_delta_v1', RESIDENT_FEATURE], 1),
  });
  assert.equal(okBundle.ok, true);
  assert.equal(okBundle.commit().ok, true);
  assert.equal(cli.residentAgreement(ids.peerId).ok, true);
  assert.equal(cli.residentAgreement(ids.peerId).negotiationSeq > seqClientBefore, true);

  // Disconnect again and receive drifted reconnect bundle without RESIDENT_FEATURE
  cli.markClientDisconnected();
  const badBundle = cli.prepareReconnectBundle({
    roomId: ids.roomId,
    worldId: ids.worldId,
    hostPeerId: ids.hostPeerId,
    epoch: 'ep_c1',
    protocolVersion: 1,
    protocolCapabilities: makeProtoCaps(['region_delta_v1'], 1),
  });
  assert.equal(badBundle.ok, false);
  assert.equal(badBundle.reason, 'resident_renegotiation_required');

  // Fresh client join for observeHostCapabilities drift test
  const cli2 = createRoomAdmission({ residents: true });
  cli2.beginClientJoin({ roomId: ids.roomId, peerId: ids.peerId, hostPeerId: ids.hostPeerId });
  cli2
    .prepareWelcome({
      roomId: ids.roomId,
      worldId: ids.worldId,
      hostPeerId: ids.hostPeerId,
      epoch: 'ep_c2',
      protocolVersion: 1,
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 1),
    })
    .commit();
  assert.equal(cli2.residentAgreement(ids.peerId).ok, true);
  assert.equal(
    cli2.observeHostCapabilities({
      roomId: ids.roomId,
      epoch: 'ep_c2',
      protocolCapabilities: makeProtoCaps([RESIDENT_FEATURE], 2),
    }).reason,
    'resident_version_changed'
  );
  assert.equal(cli2.residentAgreement(ids.peerId).ok, false);
  assert.equal(cli2.residentAgreement(ids.peerId).frozen, true);

  // Opted-in client joined when host lacked residents does NOT silently promote on observeHostCapabilities
  const cli3 = createRoomAdmission({ residents: true });
  cli3.beginClientJoin({ roomId: ids.roomId, peerId: ids.peerId, hostPeerId: ids.hostPeerId });
  cli3
    .prepareWelcome({
      roomId: ids.roomId,
      worldId: ids.worldId,
      hostPeerId: ids.hostPeerId,
      epoch: 'ep_c3',
      protocolCapabilities: makeProtoCaps(['region_delta_v1'], 1),
    })
    .commit();
  assert.equal(cli3.residentAgreement(ids.peerId).ok, false);
  assert.equal(
    cli3.observeHostCapabilities({
      roomId: ids.roomId,
      epoch: 'ep_c3',
      protocolCapabilities: makeProtoCaps(['region_delta_v1', RESIDENT_FEATURE], 1),
    }).ok,
    true
  );
  assert.equal(cli3.residentAgreement(ids.peerId).reason, 'resident_renegotiation_required');

  // Legacy client stays unaffected when host advertises RESIDENT_FEATURE
  const legacyCli = createRoomAdmission();
  legacyCli.beginClientJoin({ roomId: ids.roomId, peerId: ids.legacyPeerId, hostPeerId: ids.hostPeerId });
  legacyCli
    .prepareWelcome({
      roomId: ids.roomId,
      worldId: ids.worldId,
      hostPeerId: ids.hostPeerId,
      epoch: 'ep_c4',
      protocolCapabilities: makeProtoCaps(['region_delta_v1', RESIDENT_FEATURE], 1),
    })
    .commit();
  assert.equal(
    legacyCli.observeHostCapabilities({
      roomId: ids.roomId,
      epoch: 'ep_c4',
      protocolCapabilities: makeProtoCaps(['region_delta_v1', RESIDENT_FEATURE], 1),
    }).ok,
    true
  );
  assert.equal(legacyCli.residentAgreement(ids.legacyPeerId).reason, 'resident_feature_unsupported');

  // Client with residents: false strips RESIDENT_FEATURE even if protocolCapabilities includes it
  const offCli = createRoomAdmission({ residents: false, protocolCapabilities: makeProtoCaps() });
  offCli.beginClientJoin({ roomId: ids.roomId, peerId: ids.peerId });
  assert.equal(offCli.effectiveProtocolCapabilities(makeProtoCaps()).supportedFeatureIds.includes(RESIDENT_FEATURE), false);
});

test('descriptor hygiene rejects getters, dangerous keys, sparse arrays, async hooks without execution or teardown', () => {
  const ids = makeIds('hygiene');
  let getterHits = 0;

  const getterConfig = {};
  Object.defineProperty(getterConfig, 'enabled', {
    enumerable: true,
    get() {
      getterHits += 1;
      return true;
    },
  });
  assert.equal(createRoomAdmission({ residents: getterConfig }).status().lastError, 'accessor_property');
  assert.equal(createRoomAdmission({ residents: { freezeRequests: async () => {} } }).status().lastError, 'async_hook_unsupported');
  assert.equal(createRoomAdmission({ residents: { clearCache: async () => {} } }).status().lastError, 'async_hook_unsupported');
  assert.equal(createRoomAdmission({ residents: withProtoKey({ enabled: true }) }).status().lastError, 'dangerous_property');
  assert.equal(createRoomAdmission({ residents: { unknownKey: 1 } }).status().lastError, 'unknown_field');

  const getterPort = makePort();
  Object.defineProperty(getterPort, 'disposed', {
    enumerable: true,
    get() {
      getterHits += 1;
      return false;
    },
  });
  assert.equal(createRoomAdmission({ residents: { port: getterPort } }).status().lastError, 'accessor_property');

  const sparseVerbs = [];
  sparseVerbs[0] = 'talk';
  sparseVerbs.length = 2;
  assert.equal(createRoomAdmission({ residents: { verbs: sparseVerbs } }).status().lastError, 'sparse_array');

  // Failed openHostRoom with bad residents option does NOT tear down active room
  const adm = createRoomAdmission({ residents: { port: makePort() } });
  const opened = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
  });
  const badOpen = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    residents: getterConfig,
  });
  assert.equal(badOpen.ok, false);
  assert.equal(badOpen.reason, 'accessor_property');
  assert.equal(adm.epoch, opened.epoch);
  assert.equal(adm.residentAgreement(ids.hostPeerId).ok, true);

  // Getter inside query scope rejected without firing
  const getterScope = {};
  Object.defineProperty(getterScope, 'worldId', {
    enumerable: true,
    get() {
      getterHits += 1;
      return ids.worldId;
    },
  });
  assert.equal(adm.residentAgreement(ids.hostPeerId, getterScope).reason, 'accessor_property');
  assert.equal(getterHits, 0);
});

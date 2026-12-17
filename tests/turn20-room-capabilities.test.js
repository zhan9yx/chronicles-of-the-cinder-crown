/**
 * @file tests/turn20-room-capabilities.test.js
 * Comprehensive verification suite for WP-20F:
 * - `src/network/routes/RoomCapabilities.js` (`createRoomAdmission`, `reviewHandshakeCompatibility`, `matchPlantDevScene`)
 * - `src/network/WorldJoinHandshake.js` (`evaluateWorldJoinHandshake` backed by `reviewSeed`)
 * - `src/network/routes/RoomPorts.js` (admission/region cropping, anti-masking plant_dev gate, lease release)
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createRoomAdmission,
  matchPlantDevScene,
  reviewHandshakeCompatibility,
} from '../src/network/routes/RoomCapabilities.js';
import {
  createDefaultWorldDescriptor,
  evaluateWorldJoinHandshake,
} from '../src/network/WorldJoinHandshake.js';
import { RoomPorts } from '../src/network/routes/RoomPorts.js';
import { DEFAULT_PROTOCOL_CAPABILITIES } from '../src/network/WireProtocol.js';
import {
  OUTER_WORLD_ACCESS_GRANTS,
  REALM_SCOPES,
  issueOuterWorldAccessGrant,
  revokeOuterWorldAccessGrant,
} from '../src/core/RealmVisibilityPolicy.js';
import {
  computeDeterministicHash128,
  createActorId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { RegionSubscriptionManager } from '../src/network/RegionSubscriptionManager.js';

const DIGEST_A = computeDeterministicHash128('plant_dev_profile_alpha_v1');
const DIGEST_B = computeDeterministicHash128('plant_dev_profile_beta_v1');
const TOKEN_A1 = `plant_dev_v1_1_${DIGEST_A}`;
const TOKEN_B1 = `plant_dev_v1_1_${DIGEST_B}`;
const TOKEN_A2 = `plant_dev_v1_2_${DIGEST_A}`;

function makeIds(tag) {
  return {
    worldId: createWorldId({ deterministicSeed: `w_${tag}` }),
    roomId: createRoomId({ deterministicSeed: `r_${tag}` }),
    hostPeerId: createPeerId({ deterministicSeed: `hp_${tag}` }),
    hostActorId: createActorId({ deterministicSeed: `ha_${tag}` }),
    hostPassportId: createPassportId({ deterministicSeed: `hpass_${tag}` }),
    peerId: createPeerId({ deterministicSeed: `gp_${tag}` }),
    actorId: createActorId({ deterministicSeed: `ga_${tag}` }),
    passportId: createPassportId({ deterministicSeed: `gpass_${tag}` }),
    profileId: createProfileId({ deterministicSeed: `gprof_${tag}` }),
  };
}

function makeHandshake(ids, hostWorld, overrides = {}) {
  const {
    worldDescriptor = hostWorld,
    clientCapabilities = [],
    protocolVersion = 1,
    extraHandshake = {},
  } = overrides;
  const hs = {
    protocolVersion,
    handshakeId: `hs_${ids.peerId}`,
    roomId: ids.roomId,
    peerId: ids.peerId,
    actorId: ids.actorId,
    worldRevision: 1,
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
    ...extraHandshake,
  };
  if (worldDescriptor !== undefined) hs.worldDescriptor = worldDescriptor;
  if (clientCapabilities !== undefined) hs.clientCapabilities = clientCapabilities;
  return hs;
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

test('M2 digest format is 32 lowercase hex chars and token grammar is strictly bounded and unique', () => {
  assert.match(DIGEST_A, /^[0-9a-f]{32}$/);
  assert.equal(DIGEST_A.length, 32);

  const admission = createRoomAdmission();
  assert.equal(admission.formatPlantDevToken({ version: 1, digest: DIGEST_A }), TOKEN_A1);
  assert.equal(
    admission.formatPlantDevToken({ version: Number.MAX_SAFE_INTEGER, digest: DIGEST_A }),
    `plant_dev_v1_${Number.MAX_SAFE_INTEGER}_${DIGEST_A}`
  );
  assert.equal(admission.formatPlantDevToken({ version: 0, digest: DIGEST_A }), null);
  assert.equal(admission.formatPlantDevToken({ version: 1, digest: 'deadbeef' }), null);
  assert.equal(admission.formatPlantDevToken({ version: 1, digest: DIGEST_A.toUpperCase() }), null);
  assert.equal(admission.formatPlantDevToken({ version: 1.5, digest: DIGEST_A }), null);

  const hostWorld = createDefaultWorldDescriptor({ generatorVersion: 1 });
  const badTokens = [
    'plant_dev',
    'plant_dev_v1_0_' + DIGEST_A,
    'plant_dev_v1_01_' + DIGEST_A,
    `plant_dev_v1_${BigInt(Number.MAX_SAFE_INTEGER) + 1n}_${DIGEST_A}`,
    'plant_dev_v1_1_deadbeef',
    'plant_dev_v1_1_' + DIGEST_A.slice(0, 31),
    'plant_dev_v1_1_' + DIGEST_A + '0',
    'plant_dev_v1_1_' + DIGEST_A.toUpperCase(),
    'plant_dev_v1_1_' + DIGEST_A.slice(0, 31) + 'g',
    'plant_dev_v2_1_' + DIGEST_A,
    TOKEN_A1 + '_extra',
    ' ' + TOKEN_A1,
    TOKEN_A1 + ' ',
    TOKEN_A1 + '\n',
  ];
  for (const tok of badTokens) {
    const res = reviewHandshakeCompatibility({
      mode: 'join',
      hostWorldDescriptor: hostWorld,
      clientWorldDescriptor: hostWorld,
      clientCapabilities: ['region_delta_v1', tok],
    });
    assert.equal(res.ok, false, `expected reject for token: ${JSON.stringify(tok)}`);
    assert.equal(res.reason, 'invalid_plant_dev_token', `token=${JSON.stringify(tok)}`);
  }

  // Duplicate identical token in a single list
  const dup = reviewHandshakeCompatibility({
    mode: 'join',
    hostWorldDescriptor: hostWorld,
    clientWorldDescriptor: hostWorld,
    clientCapabilities: [TOKEN_A1, TOKEN_A1],
  });
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'duplicate_plant_dev_token');

  // Ambiguous distinct tokens in a single list (different digest or different version)
  for (const list of [
    [TOKEN_A1, TOKEN_B1],
    [TOKEN_A1, TOKEN_A2],
  ]) {
    const amb = reviewHandshakeCompatibility({
      mode: 'join',
      hostWorldDescriptor: hostWorld,
      clientWorldDescriptor: hostWorld,
      clientCapabilities: list,
    });
    assert.equal(amb.ok, false);
    assert.equal(amb.reason, 'ambiguous_plant_dev_token');
  }

  // Cross-list conflict vs omission vs exact agreement
  const conflict = reviewHandshakeCompatibility({
    mode: 'join',
    hostWorldDescriptor: hostWorld,
    clientWorldDescriptor: hostWorld,
    clientCapabilities: [TOKEN_A1],
    clientProtocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_B1] },
  });
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, 'conflicting_plant_dev_token');

  const omitted = reviewHandshakeCompatibility({
    mode: 'join',
    hostWorldDescriptor: hostWorld,
    clientWorldDescriptor: hostWorld,
    clientCapabilities: [TOKEN_A1],
    clientProtocolCapabilities: { wireVersion: 1, supportedFeatureIds: ['region_delta_v1'] },
    plantDevelopment: { version: 1, digest: DIGEST_A, locked: true },
  });
  assert.equal(omitted.ok, false);
  assert.equal(omitted.reason, 'missing_dependency');

  const agreed = reviewHandshakeCompatibility({
    mode: 'join',
    hostWorldDescriptor: hostWorld,
    clientWorldDescriptor: hostWorld,
    clientCapabilities: ['region_delta_v1', TOKEN_A1],
    clientProtocolCapabilities: { wireVersion: 1, supportedFeatureIds: ['region_delta_v1', TOKEN_A1] },
    plantDevelopment: { version: 1, digest: DIGEST_A, locked: true },
  });
  assert.equal(agreed.ok, true);
  assert.deepEqual(agreed.plantDevelopment, { version: 1, digest: DIGEST_A });

  // Bounded list length (> 256) and token length (> 128) and non-string entries
  const tooLongList = reviewHandshakeCompatibility({
    mode: 'join',
    hostWorldDescriptor: hostWorld,
    clientWorldDescriptor: hostWorld,
    clientCapabilities: new Array(257).fill('region_delta_v1'),
  });
  assert.equal(tooLongList.ok, false);
  assert.equal(tooLongList.reason, 'capabilities_too_long');

  const tooLongTok = reviewHandshakeCompatibility({
    mode: 'join',
    hostWorldDescriptor: hostWorld,
    clientWorldDescriptor: hostWorld,
    clientCapabilities: ['f'.repeat(129)],
  });
  assert.equal(tooLongTok.ok, false);
  assert.equal(tooLongTok.reason, 'capability_token_too_long');

  for (const bad of [[123], [null], [undefined], [''], ['   '], ['a\nb'], ['__proto__'], 'not_array']) {
    const res = reviewHandshakeCompatibility({
      mode: 'join',
      hostWorldDescriptor: hostWorld,
      clientWorldDescriptor: hostWorld,
      clientCapabilities: bad,
    });
    assert.equal(res.ok, false, `expected reject for ${JSON.stringify(bad)}`);
  }
});

test('legacy unversioned room parity, separate version axes, and caller list immutability', () => {
  const ids = makeIds('legacy');
  const hostWorldV1 = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  const hostWorldV2 = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 2 });

  // Legacy room emits exact original protocolCapabilities shape/reference unchanged
  const legacyAdm = createRoomAdmission();
  const opened = legacyAdm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    hostActorId: ids.hostActorId,
    worldDescriptor: hostWorldV1,
  });
  assert.equal(opened.ok, true);
  assert.equal(opened.agreement, null);
  assert.equal(legacyAdm.effectiveProtocolCapabilities(DEFAULT_PROTOCOL_CAPABILITIES), DEFAULT_PROTOCOL_CAPABILITIES);
  const baseList = ['region_delta_v1'];
  assert.equal(legacyAdm.effectiveClientCapabilities(baseList), baseList);
  assert.deepEqual(baseList, ['region_delta_v1']);

  // Legacy client omitting generatorVersion resolves via legacySource: 'world_descriptor' -> 1
  const legacyClientWorld = {
    worldId: hostWorldV1.worldId,
    rulesetHash: hostWorldV1.rulesetHash,
    gameplayManifestHash: hostWorldV1.gameplayManifestHash,
    visualManifestHash: hostWorldV1.visualManifestHash,
  };
  const v1Eval = evaluateWorldJoinHandshake({
    handshake: makeHandshake(ids, hostWorldV1, {
      worldDescriptor: legacyClientWorld,
      clientCapabilities: undefined,
      protocolVersion: 1,
    }),
    hostWorldDescriptor: hostWorldV1,
  });
  assert.equal(v1Eval.decision.accepted, true);
  assert.equal(v1Eval.decision.code, 'ACCEPTED');
  assert.equal(v1Eval.plantDevelopment, null);
  // Zero new wire fields added to accepted decision
  assert.equal(Object.hasOwn(v1Eval.decision, 'plantDevelopment'), false);
  assert.equal(Object.hasOwn(v1Eval.decision, 'compatibility'), false);

  // Same legacy client rejected by gen-2-only host unless supportedGeneratorVersions includes 1
  const v2Reject = evaluateWorldJoinHandshake({
    handshake: makeHandshake(ids, hostWorldV2, { worldDescriptor: legacyClientWorld }),
    hostWorldDescriptor: hostWorldV2,
  });
  assert.equal(v2Reject.decision.accepted, false);
  assert.equal(v2Reject.decision.code, 'GENERATOR_VERSION_UNSUPPORTED');

  const v2Allow = evaluateWorldJoinHandshake({
    handshake: makeHandshake(ids, hostWorldV2, { worldDescriptor: legacyClientWorld }),
    hostWorldDescriptor: hostWorldV2,
    supportedGeneratorVersions: [1, 2],
  });
  assert.equal(v2Allow.decision.accepted, true);

  // Separate version axes: protocolVersion, wireVersion, hubTopologyVersion, plantProfileVersion
  const badProto = evaluateWorldJoinHandshake({
    handshake: makeHandshake(ids, hostWorldV2, { protocolVersion: 99 }),
    hostWorldDescriptor: hostWorldV2,
  });
  assert.equal(badProto.decision.accepted, false);
  assert.equal(badProto.decision.code, 'POLICY_VIOLATION');
  assert.equal(badProto.decision.reason, 'unsupported_version');

  const badWire = evaluateWorldJoinHandshake({
    handshake: makeHandshake(ids, hostWorldV2),
    hostWorldDescriptor: hostWorldV2,
    clientProtocolCapabilities: { wireVersion: 2, supportedFeatureIds: [] },
  });
  assert.equal(badWire.decision.accepted, false);
  assert.equal(badWire.decision.reason, 'unsupported_version');

  const badHub = evaluateWorldJoinHandshake({
    handshake: makeHandshake(ids, hostWorldV2, {
      worldDescriptor: { ...hostWorldV2, hubTopologyVersion: 2 },
    }),
    hostWorldDescriptor: hostWorldV2,
  });
  assert.equal(badHub.decision.accepted, false);
  assert.equal(badHub.decision.reason, 'unsupported_version');

  const badPlantProfile = evaluateWorldJoinHandshake({
    handshake: makeHandshake(ids, hostWorldV2, {
      worldDescriptor: { ...hostWorldV2, plantProfileVersion: 7 },
    }),
    hostWorldDescriptor: hostWorldV2,
  });
  assert.equal(badPlantProfile.decision.accepted, false);
  assert.equal(badPlantProfile.decision.reason, 'unsupported_version');

  // Official standard preset lock rejects seed mismatch
  const stdHost = createDefaultWorldDescriptor({
    worldId: ids.worldId,
    worldMode: 'official_standard',
    presetId: 'standard_01',
    worldSeed: 'CINDER-STD-01-GREYBAYS-4917',
    generatorVersion: 3,
  });
  const badSeed = evaluateWorldJoinHandshake({
    handshake: makeHandshake(ids, stdHost, {
      worldDescriptor: { ...stdHost, worldSeed: 'TAMPERED-SEED' },
    }),
    hostWorldDescriptor: stdHost,
  });
  assert.equal(badSeed.decision.accepted, false);
  assert.equal(badSeed.decision.reason, 'preset_lock_mismatch');

  // Modern client joins legacy room cleanly; agreement stays null
  const modernCaps = ['region_delta_v1', TOKEN_A1];
  const prep = legacyAdm.prepareJoin({
    peerId: ids.peerId,
    actorId: ids.actorId,
    clientCapabilities: modernCaps,
    worldDescriptor: legacyClientWorld,
  });
  assert.equal(prep.ok, true);
  assert.equal(prep.agreed, false);
  assert.equal(prep.commit().ok, true);
  const lockRes = legacyAdm.lock();
  assert.equal(lockRes.ok, true);
  assert.equal(lockRes.enabled, false);
  assert.equal(lockRes.reason, 'host_plant_dev_disabled');
  assert.equal(legacyAdm.plantDevelopmentAgreement(), null);
  assert.deepEqual(modernCaps, ['region_delta_v1', TOKEN_A1]);

  // Explicit disable & explicit capability list never overwritten or mutated
  const callerCaps = Object.freeze({
    ...DEFAULT_PROTOCOL_CAPABILITIES,
    supportedFeatureIds: Object.freeze(['region_delta_v1']),
  });
  const explicitAdm = createRoomAdmission({
    plantDevelopment: { version: 1, digest: DIGEST_A },
    protocolCapabilities: callerCaps,
    explicitCapabilities: true,
  });
  assert.equal(
    explicitAdm.openHostRoom({ worldId: ids.worldId, roomId: ids.roomId, hostPeerId: ids.hostPeerId }).ok,
    true
  );
  assert.equal(explicitAdm.lock().enabled, false);
  assert.equal(explicitAdm.effectiveProtocolCapabilities(callerCaps), callerCaps);
  assert.deepEqual(callerCaps.supportedFeatureIds, ['region_delta_v1']);

  const disabledAdm = createRoomAdmission({
    plantDevelopment: false,
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: ['region_delta_v1', TOKEN_A1] },
  });
  const unfrozenCaps = { wireVersion: 1, supportedFeatureIds: ['region_delta_v1', TOKEN_A1] };
  const stripped = disabledAdm.effectiveProtocolCapabilities(unfrozenCaps);
  assert.deepEqual(stripped.supportedFeatureIds, ['region_delta_v1']);
  assert.deepEqual(unfrozenCaps.supportedFeatureIds, ['region_delta_v1', TOKEN_A1]);
});

test('plant_dev requires unanimous agreement before lock and active-room lock rejects incompatible latecomers', () => {
  const ids = makeIds('lock');
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  const adm = createRoomAdmission({
    plantDevelopment: { version: 1, digest: DIGEST_A },
  });
  const opened = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    hostActorId: ids.hostActorId,
    worldDescriptor: hostWorld,
  });
  assert.equal(opened.ok, true);
  assert.equal(adm.plantDevelopmentAgreement(), null);
  assert.equal(adm.canEnablePlantDevelopment(), true);

  // Pre-lock host never advertises plant_dev even if caller passed token in baseCaps
  const rawHostCaps = { wireVersion: 1, supportedFeatureIds: ['region_delta_v1', TOKEN_A1] };
  assert.deepEqual(adm.effectiveProtocolCapabilities(rawHostCaps).supportedFeatureIds, ['region_delta_v1']);
  assert.deepEqual(rawHostCaps.supportedFeatureIds, ['region_delta_v1', TOKEN_A1]);

  // Compatible Guest 1 joins while unlocked
  const g1 = adm.prepareJoin({
    peerId: 'peer_g1',
    actorId: 'actor_g1',
    clientCapabilities: ['region_delta_v1', TOKEN_A1],
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: ['region_delta_v1', TOKEN_A1] },
    worldDescriptor: hostWorld,
  });
  assert.equal(g1.ok, true);
  assert.equal(g1.agreed, true);
  assert.equal(g1.commit().ok, true);
  assert.equal(adm.canEnablePlantDevelopment(), true);

  // Legacy Guest 2 joins before lock -> admitted on legacy path, blocks enablement
  const g2 = adm.prepareJoin({
    peerId: 'peer_g2',
    actorId: 'actor_g2',
    clientCapabilities: ['region_delta_v1'],
    worldDescriptor: hostWorld,
  });
  assert.equal(g2.ok, true);
  assert.equal(g2.agreed, false);
  assert.equal(g2.commit().ok, true);
  assert.equal(adm.canEnablePlantDevelopment(), false);

  // Disconnecting Guest 2 (preserved) still blocks enablement
  assert.equal(adm.markDisconnected('peer_g2').ok, true);
  assert.equal(adm.canEnablePlantDevelopment(), false);

  // Stage an incompatible pending join for Guest 3 BEFORE removing Guest 2 and locking
  const pendingIncompat = adm.prepareJoin({
    peerId: 'peer_g3',
    actorId: 'actor_g3',
    clientCapabilities: [TOKEN_B1],
    worldDescriptor: hostWorld,
  });
  assert.equal(pendingIncompat.ok, true);

  // Guest 2 leaves completely before lock -> now remaining peers agree
  assert.equal(adm.removePeer('peer_g2').ok, true);
  assert.equal(adm.canEnablePlantDevelopment(), true);

  const locked = adm.lock();
  assert.equal(locked.ok, true);
  assert.equal(locked.enabled, true);
  assert.equal(Object.isFrozen(locked.agreement), true);
  assert.deepEqual(Object.keys(locked.agreement).sort(), ['digest', 'epoch', 'roomId', 'version', 'worldId']);
  assert.deepEqual(locked.agreement, {
    worldId: ids.worldId,
    roomId: ids.roomId,
    epoch: opened.epoch,
    version: 1,
    digest: DIGEST_A,
  });
  assert.equal(adm.plantDevelopmentAgreement(), locked.agreement);
  assert.equal(adm.lock().alreadyLocked, true);

  // Host effective capabilities now include TOKEN_A1 without mutating DEFAULT_PROTOCOL_CAPABILITIES
  const advertised = adm.effectiveProtocolCapabilities(DEFAULT_PROTOCOL_CAPABILITIES);
  assert.equal(advertised.supportedFeatureIds.includes(TOKEN_A1), true);
  assert.equal(DEFAULT_PROTOCOL_CAPABILITIES.supportedFeatureIds.includes(TOKEN_A1), false);

  // Pending incompatible join prepared before lock fails at commit()
  const lateCommit = pendingIncompat.commit();
  assert.equal(lateCommit.ok, false);
  assert.equal(lateCommit.reason, 'agreement_locked_mismatch');

  // Locked room rejects same-version different-digest, different-version, and missing-token latecomers
  const badDigest = adm.prepareJoin({
    peerId: 'peer_g4',
    actorId: 'actor_g4',
    clientCapabilities: [TOKEN_B1],
    worldDescriptor: hostWorld,
  });
  assert.equal(badDigest.ok, false);
  assert.equal(badDigest.reason, 'digest_mismatch');

  const badVersion = adm.prepareJoin({
    peerId: 'peer_g5',
    actorId: 'actor_g5',
    clientCapabilities: [TOKEN_A2],
    worldDescriptor: hostWorld,
  });
  assert.equal(badVersion.ok, false);
  assert.equal(badVersion.reason, 'version_mismatch');

  const missingTok = adm.prepareJoin({
    peerId: 'peer_g6',
    actorId: 'actor_g6',
    clientCapabilities: ['region_delta_v1'],
    worldDescriptor: hostWorld,
  });
  assert.equal(missingTok.ok, false);
  assert.equal(missingTok.reason, 'missing_dependency');

  // Matching evaluateWorldJoinHandshake rejects same-version different-digest when locked
  const hsReject = evaluateWorldJoinHandshake({
    handshake: makeHandshake(ids, hostWorld, { clientCapabilities: [TOKEN_B1] }),
    hostWorldDescriptor: hostWorld,
    plantDevelopment: { version: 1, digest: DIGEST_A, locked: true },
  });
  assert.equal(hsReject.decision.accepted, false);
  assert.equal(hsReject.decision.code, 'POLICY_VIOLATION');
  assert.equal(hsReject.decision.reason, 'digest_mismatch');

  // Compatible latecomer succeeds
  const g7 = adm.prepareJoin({
    peerId: 'peer_g7',
    actorId: 'actor_g7',
    clientCapabilities: [TOKEN_A1],
    worldDescriptor: hostWorld,
  });
  assert.equal(g7.ok, true);
  assert.equal(g7.commit().ok, true);

  // Removing peers after lock keeps locked agreement intact
  assert.equal(adm.removePeer('peer_g1').ok, true);
  assert.equal(adm.removePeer('peer_g7').ok, true);
  assert.deepEqual(adm.plantDevelopmentAgreement(), locked.agreement);

  // Room locked in legacy mode stays null even after legacy peer leaves and modern peer joins
  const legacyLocked = createRoomAdmission({ plantDevelopment: { version: 1, digest: DIGEST_A } });
  legacyLocked.openHostRoom({
    worldId: ids.worldId,
    roomId: 'room_legacy_locked',
    hostPeerId: ids.hostPeerId,
    worldDescriptor: hostWorld,
  });
  legacyLocked.prepareJoin({ peerId: 'peer_old', actorId: 'actor_old', worldDescriptor: hostWorld }).commit();
  const lr = legacyLocked.lock();
  assert.equal(lr.ok, true);
  assert.equal(lr.enabled, false);
  assert.equal(lr.reason, 'peer_capability_missing');
  legacyLocked.removePeer('peer_old');
  const mod = legacyLocked.prepareJoin({
    peerId: 'peer_new',
    actorId: 'actor_new',
    clientCapabilities: [TOKEN_A1],
    worldDescriptor: hostWorld,
  });
  assert.equal(mod.ok, true);
  assert.equal(mod.commit().ok, true);
  assert.equal(legacyLocked.plantDevelopmentAgreement(), null);
});

test('snapshot-barrier catch-up preserves healthy leases while real disconnect releases via RoomPorts.release', () => {
  const ids = makeIds('leases');
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 2 });
  const released = [];
  const fakeWorld = {
    release(actorId, reason) {
      released.push({ actorId, reason });
      return true;
    },
  };
  let nowMs = 10000;
  const ports = new RoomPorts({ role: 'host', roomId: ids.roomId, _peersById: new Map() }, () => fakeWorld);
  const adm = createRoomAdmission({
    plantDevelopment: { version: 1, digest: DIGEST_A },
    releaseLease: (actorId, reason) => ports.release(actorId, reason),
    now: () => nowMs,
  });

  const opened = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    worldDescriptor: hostWorld,
    locked: true,
  });
  const join = adm.prepareJoin({
    peerId: ids.peerId,
    actorId: ids.actorId,
    passportId: ids.passportId,
    profileId: ids.profileId,
    reconnectToken: 'tok_secret_1',
    clientCapabilities: [TOKEN_A1],
    worldDescriptor: hostWorld,
    grantedRegions: [{ worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'reg_a' }],
  });
  assert.equal(join.ok, true);
  // Before commit, peer is NOT admitted
  assert.equal(adm.isPeerAdmitted(ids.peerId), false);
  const firstCommit = join.commit();
  assert.equal(firstCommit.ok, true);
  // Idempotent repeat commit
  assert.equal(join.commit(), firstCommit);
  assert.equal(join.cancel().reason, 'already_committed');
  assert.equal(adm.isPeerAdmitted(ids.peerId), true);

  // Same-connection snapshot-barrier catch-up (dropped frames) MUST NOT release lease
  const catchup = adm.prepareReconnect({
    peerId: ids.peerId,
    actorId: ids.actorId,
    passportId: ids.passportId,
    roomId: ids.roomId,
    epoch: opened.epoch,
    reconnectToken: 'tok_secret_1',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
    rebuildWorldEffects: true,
  });
  assert.equal(catchup.ok, true);
  assert.equal(catchup.kind, 'catchup');
  const catchupCommit = catchup.commit();
  assert.equal(catchupCommit.ok, true);
  assert.equal(catchupCommit.releasedLease, false);
  assert.equal(released.length, 0);

  // prepareCatchup helper also works while connected
  const catchup2 = adm.prepareCatchup({
    peerId: ids.peerId,
    passportId: ids.passportId,
    reconnectToken: 'tok_secret_1',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
  });
  assert.equal(catchup2.ok, true);
  assert.equal(catchup2.kind, 'catchup');
  assert.equal(catchup2.commit().releasedLease, false);
  assert.equal(released.length, 0);

  // Spoofed reconnect request with wrong token does NOT release healthy peer's lease
  const spoof = adm.prepareReconnect({
    peerId: ids.peerId,
    passportId: ids.passportId,
    reconnectToken: 'tok_wrong',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
  });
  assert.equal(spoof.ok, false);
  assert.equal(spoof.reason, 'invalid_reconnect_token');
  assert.equal(released.length, 0);

  // Unannounced disconnect (plain reconnect without barrier hint while still marked connected)
  // treats as real rejoin and releases stale lease on commit
  const silent = adm.prepareReconnect({
    peerId: ids.peerId,
    passportId: ids.passportId,
    reconnectToken: 'tok_secret_1',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
  });
  assert.equal(silent.ok, true);
  assert.equal(silent.kind, 'rejoin');
  assert.equal(released.length, 0);
  const silentCommit = silent.commit();
  assert.equal(silentCommit.ok, true);
  assert.equal(silentCommit.releasedLease, true);
  assert.deepEqual(released, [{ actorId: ids.actorId, reason: 'disconnect' }]);

  // Real disconnect releases lease once; repeated disconnect does not double-release
  const disc1 = adm.markDisconnected(ids.peerId, { reconnectTtlMs: 5000 });
  assert.equal(disc1.ok, true);
  assert.equal(disc1.releasedLease, true);
  assert.equal(released.length, 2);
  assert.equal(adm.isPeerAdmitted(ids.peerId), false);
  const disc2 = adm.markDisconnected(ids.peerId);
  assert.equal(disc2.ok, true);
  assert.equal(disc2.releasedLease, false);
  assert.equal(released.length, 2);

  // prepareCatchup rejects while disconnected; prepareReconnect with rebuildWorldEffects forces rejoin
  assert.equal(
    adm.prepareCatchup({
      peerId: ids.peerId,
      passportId: ids.passportId,
      reconnectToken: 'tok_secret_1',
      protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
    }).reason,
    'peer_disconnected'
  );
  const rejoin = adm.prepareReconnect({
    peerId: ids.peerId,
    passportId: ids.passportId,
    reconnectToken: 'tok_secret_1',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
    rebuildWorldEffects: true,
  });
  assert.equal(rejoin.ok, true);
  assert.equal(rejoin.kind, 'rejoin');
  // Before commit, peer stays disconnected / un-admitted
  assert.equal(adm.isPeerAdmitted(ids.peerId), false);
  // Cancel leaves peer un-admitted
  assert.equal(rejoin.cancel().ok, true);
  assert.equal(rejoin.commit().reason, 'already_cancelled');
  assert.equal(adm.isPeerAdmitted(ids.peerId), false);

  // Valid rejoin succeeds (reusing verified generatorVersion: 2 when worldDescriptor is omitted)
  const rejoin2 = adm.prepareReconnect({
    peerId: ids.peerId,
    passportId: ids.passportId,
    reconnectToken: 'tok_secret_1',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
  });
  assert.equal(rejoin2.ok, true);
  const rc = rejoin2.commit();
  assert.equal(rc.ok, true);
  assert.equal(rc.releasedLease, false);
  assert.equal(adm.isPeerAdmitted(ids.peerId), true);
  assert.equal(released.length, 2);

  // Disconnect and advance past TTL -> reconnect_expired
  adm.markDisconnected(ids.peerId, { reconnectTtlMs: 1000 });
  nowMs += 1500;
  const expired = adm.prepareReconnect({
    peerId: ids.peerId,
    passportId: ids.passportId,
    reconnectToken: 'tok_secret_1',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
  });
  assert.equal(expired.ok, false);
  assert.equal(expired.reason, 'reconnect_expired');
});

test('rejoin rejects identity/epoch/cross-world/capability mismatches, revocations, and clears stale epoch callbacks', () => {
  const ids = makeIds('rejoin');
  const otherWorldId = createWorldId({ deterministicSeed: 'w_other_rejoin' });
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  const grant = issueOuterWorldAccessGrant({
    worldId: ids.worldId,
    ownerPassportId: ids.hostPassportId,
    guestPassportId: ids.passportId,
    grantKind: OUTER_WORLD_ACCESS_GRANTS.FRIEND_PASS,
    issuedAtMs: 100,
    expiresAtMs: 5000,
  });
  let regionAllowed = true;
  const adm = createRoomAdmission({
    plantDevelopment: { version: 1, digest: DIGEST_A },
    checkRegionAccess: (_peerId, rk) => ({ allowed: regionAllowed && rk.regionId === 'reg_a' }),
  });

  const opened = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    hostPassportId: ids.hostPassportId,
    worldDescriptor: hostWorld,
    locked: true,
    dualRealmEnforced: true,
    ownerPassportId: ids.hostPassportId,
    accessGrants: [grant],
  });
  const privateZone = { realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD };

  // Cross-world granted region rejected on join
  assert.equal(
    adm.prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      passportId: ids.passportId,
      clientCapabilities: [TOKEN_A1],
      targetZonePolicy: privateZone,
      grantedRegions: [{ worldId: otherWorldId, domainId: 0, floorId: 0, regionId: 'reg_a' }],
      nowMs: 1000,
    }).reason,
    'cross_world_region'
  );

  const join = adm.prepareJoin({
    peerId: ids.peerId,
    actorId: ids.actorId,
    passportId: ids.passportId,
    profileId: ids.profileId,
    reconnectToken: 'tok_r1',
    clientCapabilities: [TOKEN_A1],
    targetZonePolicy: privateZone,
    grantedRegions: [{ worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'reg_a' }],
    nowMs: 1000,
  });
  assert.equal(join.ok, true);
  join.commit();
  adm.markDisconnected(ids.peerId, { nowMs: 1100 });

  const baseReconn = {
    peerId: ids.peerId,
    actorId: ids.actorId,
    passportId: ids.passportId,
    profileId: ids.profileId,
    roomId: ids.roomId,
    worldId: ids.worldId,
    epoch: opened.epoch,
    reconnectToken: 'tok_r1',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
    nowMs: 1200,
  };

  assert.equal(adm.prepareReconnect({ ...baseReconn, roomId: 'room_wrong' }).reason, 'room_mismatch');
  assert.equal(adm.prepareReconnect({ ...baseReconn, worldId: otherWorldId }).reason, 'cross_world_identity');
  assert.equal(
    adm.prepareReconnect({ ...baseReconn, worldDescriptor: { worldId: otherWorldId } }).reason,
    'cross_world_identity'
  );
  assert.equal(adm.prepareReconnect({ ...baseReconn, epoch: 'stale_ep_0' }).reason, 'stale_epoch');
  assert.equal(adm.prepareReconnect({ ...baseReconn, actorId: 'actor_wrong' }).reason, 'actor_mismatch');
  assert.equal(adm.prepareReconnect({ ...baseReconn, passportId: 'pass_wrong' }).reason, 'passport_mismatch');
  assert.equal(adm.prepareReconnect({ ...baseReconn, profileId: 'prof_wrong' }).reason, 'profile_mismatch');
  assert.equal(
    adm.prepareReconnect({
      ...baseReconn,
      protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_B1] },
    }).reason,
    'digest_mismatch'
  );
  assert.equal(
    adm.prepareReconnect({ ...baseReconn, protocolCapabilities: undefined }).reason,
    'missing_dependency'
  );
  assert.equal(
    adm.prepareReconnect({ ...baseReconn, requestedRegions: ['reg_ungranted'] }).reason,
    'region_access_denied'
  );

  // Region access revoked dynamically
  regionAllowed = false;
  assert.equal(adm.prepareReconnect(baseReconn).reason, 'region_access_denied');
  regionAllowed = true;

  // Outer-world grant expired at nowMs = 6000
  const expiredGrant = adm.prepareReconnect({ ...baseReconn, nowMs: 6000 });
  assert.equal(expiredGrant.ok, false);

  // Outer-world grant revoked via updateAuthorization
  const revokedGrants = revokeOuterWorldAccessGrant([grant], { grantId: grant.grantId, revokedAtMs: 1150 });
  assert.equal(adm.updateAuthorization({ accessGrants: revokedGrants }).ok, true);
  assert.equal(adm.prepareReconnect(baseReconn).ok, false);

  // Restore grant, then test explicit revocation between prepareReconnect and commit
  adm.updateAuthorization({ accessGrants: [grant] });
  const pendingReconn = adm.prepareReconnect(baseReconn);
  assert.equal(pendingReconn.ok, true);
  // Cross-world revoke rejected
  assert.equal(adm.revoke({ worldId: otherWorldId, peerId: ids.peerId }).reason, 'cross_world_identity');
  assert.equal(adm.revoke({ passportId: ids.passportId }).ok, true);
  assert.equal(pendingReconn.commit().reason, 'access_revoked');
  assert.equal(adm.isPeerAdmitted(ids.peerId), false);
  // Revoked passport also rejected from re-joining
  assert.equal(
    adm.prepareJoin({
      peerId: 'peer_new_same_pass',
      actorId: 'actor_new_same_pass',
      passportId: ids.passportId,
      clientCapabilities: [TOKEN_A1],
      targetZonePolicy: privateZone,
      nowMs: 1300,
    }).reason,
    'access_revoked'
  );

  // Epoch callbacks: fired and cleared on room switch (even if one throws); stale pending commit rejected
  let cb1 = 0;
  let cb2 = 0;
  adm.onEpochEnd(() => {
    cb1 += 1;
    throw new Error('cleanup boom');
  });
  adm.onEpochEnd(() => {
    cb2 += 1;
  });
  const unsub = adm.onEpochEnd(() => {
    cb2 += 100;
  });
  unsub();

  const pendingJoinOldEpoch = adm.prepareJoin({
    peerId: 'peer_fresh',
    actorId: 'actor_fresh',
    clientCapabilities: [TOKEN_A1],
  });
  assert.equal(pendingJoinOldEpoch.ok, true);

  // Failed openHostRoom must NOT tear down the current active room
  const badOpen = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    partyMemberPassportIds: ['pass_ok', 42],
  });
  assert.equal(badOpen.ok, false);
  assert.equal(adm.epoch, opened.epoch);
  assert.equal(cb1, 0);

  // Explicit reuse of prior epoch rejected
  const reuseEpoch = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    epoch: opened.epoch,
  });
  assert.equal(reuseEpoch.ok, false);
  assert.equal(reuseEpoch.reason, 'stale_epoch');

  // Reopening same roomId produces strictly distinct epoch and flushes callbacks once
  const opened2 = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
  });
  assert.equal(opened2.ok, true);
  assert.notEqual(opened2.epoch, opened.epoch);
  assert.equal(cb1, 1);
  assert.equal(cb2, 1);
  assert.equal(pendingJoinOldEpoch.commit().reason, 'stale_epoch');
  assert.equal(adm.isCurrentEpoch(opened.epoch), false);
  assert.equal(adm.isCurrentEpoch(opened2.epoch, ids.roomId, ids.worldId), true);

  // Dispose is idempotent and fails closed
  adm.dispose();
  adm.dispose();
  assert.equal(cb1, 1);
  assert.equal(adm.openHostRoom({ worldId: ids.worldId, roomId: 'r_x', hostPeerId: 'h_x' }).reason, 'disposed');
  assert.equal(adm.plantDevelopmentAgreement(), null);
});

test('client welcome, reconnect bundle, capability drift, and session isolation', () => {
  const ids = makeIds('client');
  const otherWorldId = createWorldId({ deterministicSeed: 'w_other_cli' });
  const c1 = createRoomAdmission({ plantDevelopment: { version: 1, digest: DIGEST_A } });
  const c2 = createRoomAdmission({ plantDevelopment: { version: 1, digest: DIGEST_B } });

  assert.equal(
    c1.beginClientJoin({
      roomId: ids.roomId,
      peerId: ids.peerId,
      actorId: ids.actorId,
      hostPeerId: ids.hostPeerId,
    }).ok,
    true
  );
  assert.equal(c1.plantDevelopmentAgreement(), null);
  assert.equal(c1.prepareReconnectBundle({ roomId: ids.roomId }).reason, 'not_connected');

  // Mismatched host token rejected on client welcome
  const badWelcome = c1.prepareWelcome({
    roomId: ids.roomId,
    worldId: ids.worldId,
    hostPeerId: ids.hostPeerId,
    epoch: 'ep_1',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_B1] },
  });
  assert.equal(badWelcome.ok, false);
  assert.equal(badWelcome.reason, 'digest_mismatch');

  // Matching host token succeeds and commits locked agreement
  const okWelcome = c1.prepareWelcome({
    roomId: ids.roomId,
    worldId: ids.worldId,
    hostPeerId: ids.hostPeerId,
    epoch: 'ep_1',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: ['region_delta_v1', TOKEN_A1] },
  });
  assert.equal(okWelcome.ok, true);
  assert.equal(c1.plantDevelopmentAgreement(), null);
  assert.equal(okWelcome.commit().ok, true);
  assert.deepEqual(c1.plantDevelopmentAgreement(), {
    worldId: ids.worldId,
    roomId: ids.roomId,
    epoch: 'ep_1',
    version: 1,
    digest: DIGEST_A,
  });

  // Session isolation: c2 is unaffected
  assert.equal(c2.role, 'offline');
  assert.equal(c2.plantDevelopmentAgreement(), null);

  // Client disconnect hides agreement until reconnect bundle commits
  assert.equal(c1.markClientDisconnected().ok, true);
  assert.equal(c1.plantDevelopmentAgreement(), null);

  // Drift, stale epoch, cross-world, wrong host rejected
  assert.equal(
    c1.prepareReconnectBundle({
      roomId: ids.roomId,
      worldId: ids.worldId,
      hostPeerId: ids.hostPeerId,
      epoch: 'ep_1',
      protocolCapabilities: { wireVersion: 1, supportedFeatureIds: ['region_delta_v1'] },
    }).reason,
    'plant_dev_agreement_drift'
  );
  assert.equal(
    c1.prepareReconnectBundle({
      roomId: ids.roomId,
      worldId: otherWorldId,
      hostPeerId: ids.hostPeerId,
      epoch: 'ep_1',
      protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
    }).reason,
    'cross_world_identity'
  );
  assert.equal(
    c1.prepareReconnectBundle({
      roomId: ids.roomId,
      worldId: ids.worldId,
      hostPeerId: ids.hostPeerId,
      epoch: 'ep_old',
      protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
    }).reason,
    'stale_epoch'
  );
  assert.equal(
    c1.prepareReconnectBundle({
      roomId: ids.roomId,
      worldId: ids.worldId,
      hostPeerId: 'peer_spoof',
      epoch: 'ep_1',
      protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
    }).reason,
    'host_mismatch'
  );

  // Matching reconnect bundle restores agreement
  const okBundle = c1.prepareReconnectBundle({
    roomId: ids.roomId,
    worldId: ids.worldId,
    hostPeerId: ids.hostPeerId,
    epoch: 'ep_1',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
  });
  assert.equal(okBundle.ok, true);
  assert.equal(okBundle.commit().ok, true);
  assert.equal(c1.plantDevelopmentAgreement().digest, DIGEST_A);

  // observeHostCapabilities rejects drift and stale epoch
  assert.equal(
    c1.observeHostCapabilities({
      epoch: 'ep_1',
      protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_B1] },
    }).reason,
    'plant_dev_agreement_drift'
  );
  assert.equal(
    c1.observeHostCapabilities({
      epoch: 'ep_stale',
      protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
    }).reason,
    'stale_epoch'
  );

  // Pre-lock client starts at null and can lock when host promotes matching token in same epoch
  c2.beginClientJoin({ roomId: ids.roomId, peerId: 'peer_c2', hostPeerId: ids.hostPeerId });
  c2.prepareWelcome({
    roomId: ids.roomId,
    worldId: ids.worldId,
    epoch: 'ep_2',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: ['region_delta_v1'] },
  }).commit();
  assert.equal(c2.plantDevelopmentAgreement(), null);
  assert.equal(
    c2.observeHostCapabilities({
      epoch: 'ep_2',
      protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
    }).reason,
    'digest_mismatch'
  );
  const promoted = c2.observeHostCapabilities({
    epoch: 'ep_2',
    protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_B1] },
  });
  assert.equal(promoted.ok, true);
  assert.equal(c2.plantDevelopmentAgreement().digest, DIGEST_B);
});

test('RoomPorts enforces admission/region cropping and never masks plant_dev collision mismatch', () => {
  const ids = makeIds('ports');
  const otherWorldId = createWorldId({ deterministicSeed: 'w_other_ports' });
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  const regionA = { worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'reg_a' };
  const regionB = { worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'reg_b' };

  const regMgr = new RegionSubscriptionManager({
    worldId: ids.worldId,
    enforceOuterWorldAccess: false,
  });
  regMgr.setPeerActiveRegion(ids.hostPeerId, regionA);
  regMgr.setPeerActiveRegion(ids.peerId, regionA);

  const adm = createRoomAdmission({ plantDevelopment: { version: 1, digest: DIGEST_A } });
  const opened = adm.openHostRoom({
    worldId: ids.worldId,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    hostActorId: ids.hostActorId,
    worldDescriptor: hostWorld,
    locked: true,
  });
  adm
    .prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      passportId: ids.passportId,
      clientCapabilities: [TOKEN_A1],
      grantedRegions: [regionA],
    })
    .commit();

  let currentScene = {
    slots: [['h1', 'p1', 'apple']],
    active: null,
    plants: {
      version: 1,
      worldId: ids.worldId,
      rows: [['tree_1', 'ready']],
      development: { version: 1, digest: DIGEST_A, stages: [['tree_1', 2]] },
    },
  };
  let hostRegion = regionA;

  const hostSession = {
    role: 'host',
    roomId: ids.roomId,
    _localPeerId: ids.hostPeerId,
    worldDescriptor: hostWorld,
    _admission: adm,
    plantDevelopmentAgreement: () => adm.plantDevelopmentAgreement(),
    regionSubscriptionManager: regMgr,
    _dualRealmEnforced: false,
    _peersById: new Map([
      [ids.hostPeerId, { peerId: ids.hostPeerId, actorId: ids.hostActorId, connected: true }],
      [ids.peerId, { peerId: ids.peerId, actorId: ids.actorId, passportId: ids.passportId, connected: true }],
    ]),
    _actorSnapshotsByPeerId: new Map([
      [ids.hostPeerId, { peerId: ids.hostPeerId, actorId: ids.hostActorId, domainId: 0, floorId: 0 }],
      [ids.peerId, { peerId: ids.peerId, actorId: ids.actorId, domainId: 0, floorId: 0 }],
    ]),
    _getPeerRegionKey: () => hostRegion,
    _isPeerVisibleToViewer: () => true,
    _commandReceiptsByPeerSeq: new Map(),
    _commandReceiptsById: new Map(),
    _ackedCommandSeqByPeer: {},
    _combatSummary: { inCombat: false },
    inventoryService: {},
  };

  const hostPorts = new RoomPorts(hostSession, () => ({ publicScene: () => currentScene }));
  assert.deepEqual(hostPorts.agreement(), opened.agreement);
  assert.equal(hostPorts.scene(ids.peerId), currentScene);

  // Mismatched plant_dev digest is NOT stripped to hide collision drift: fails closed to empty scene
  currentScene = {
    ...currentScene,
    plants: { ...currentScene.plants, development: { version: 1, digest: DIGEST_B, stages: [['tree_1', 2]] } },
  };
  const mismatchScene = hostPorts.scene(ids.peerId);
  assert.deepEqual(mismatchScene, { slots: [], active: null });
  assert.equal(Object.hasOwn(mismatchScene, 'plants'), false);
  assert.equal(hostPorts.lastError, 'plant_development_mismatch');

  // Restore matching scene, move host to ungranted regionB (even if regMgr subscribed) -> cropped
  currentScene = {
    ...currentScene,
    plants: { ...currentScene.plants, development: { version: 1, digest: DIGEST_A, stages: [['tree_1', 2]] } },
  };
  hostRegion = regionB;
  regMgr.setPeerActiveRegion(ids.peerId, regionB);
  assert.deepEqual(hostPorts.scene(ids.peerId), { slots: [], active: null });
  assert.equal(
    hostPorts.check({
      clientId: ids.peerId,
      commandId: 'c_reg',
      clientSeq: 1,
      actorId: ids.actorId,
      type: 'interaction/port',
      roomId: ids.roomId,
      payload: {},
    }),
    'Unauthorized port actor'
  );

  // Revoked peer gets empty scene and is blocked from port commands even if peer.connected flag is stale
  hostRegion = regionA;
  regMgr.setPeerActiveRegion(ids.peerId, regionA);
  adm.revoke({ peerId: ids.peerId });
  assert.deepEqual(hostPorts.scene(ids.peerId), { slots: [], active: null });
  assert.equal(
    hostPorts.check({
      clientId: ids.peerId,
      commandId: 'c_rev',
      clientSeq: 1,
      actorId: ids.actorId,
      type: 'interaction/port',
      roomId: ids.roomId,
      payload: {},
    }),
    'Unauthorized port actor'
  );

  // Client RoomPorts.observe gates on phase, epoch, worldId, and anti-masking plant_dev agreement
  const clientAdm = createRoomAdmission({ plantDevelopment: { version: 1, digest: DIGEST_A } });
  clientAdm.beginClientJoin({ roomId: ids.roomId, peerId: ids.peerId, hostPeerId: ids.hostPeerId });
  const received = [];
  const clientSession = {
    role: 'client',
    roomId: ids.roomId,
    worldDescriptor: hostWorld,
    _admission: clientAdm,
    plantDevelopmentAgreement: () => clientAdm.plantDevelopmentAgreement(),
  };
  const clientPorts = new RoomPorts(clientSession, () => ({ receiveScene: (s) => received.push(s) }));

  // Dropped while phase === 'joining'
  clientPorts.observe({ roomId: ids.roomId, epoch: opened.epoch, frameSeq: 1, portScene: currentScene });
  assert.equal(received.length, 0);
  assert.equal(clientPorts.lastFrame, -1);

  clientAdm
    .prepareWelcome({
      roomId: ids.roomId,
      worldId: ids.worldId,
      epoch: opened.epoch,
      protocolCapabilities: { wireVersion: 1, supportedFeatureIds: [TOKEN_A1] },
    })
    .commit();

  // Dropped on stale epoch, cross-world, and mismatched plant_dev (does NOT advance lastFrame!)
  clientPorts.observe({ roomId: ids.roomId, epoch: 'ep_stale', frameSeq: 2, portScene: currentScene });
  clientPorts.observe({
    roomId: ids.roomId,
    worldEffects: { epoch: 'ep_stale' },
    frameSeq: 2,
    portScene: currentScene,
  });
  clientPorts.observe({
    roomId: ids.roomId,
    worldId: otherWorldId,
    epoch: opened.epoch,
    frameSeq: 2,
    portScene: currentScene,
  });
  clientPorts.observe({
    roomId: ids.roomId,
    epoch: opened.epoch,
    frameSeq: 5,
    portScene: {
      slots: [['h1', 'p1', 'apple']],
      active: null,
      plants: { development: { version: 1, digest: DIGEST_B, stages: [] } },
    },
  });
  assert.equal(received.length, 0);
  assert.equal(clientPorts.lastFrame, -1);
  assert.equal(clientPorts.lastError, 'plant_development_mismatch');

  // Matching scene delivered
  clientPorts.observe({ roomId: ids.roomId, epoch: opened.epoch, frameSeq: 5, portScene: currentScene });
  assert.equal(received.length, 1);
  assert.equal(clientPorts.lastFrame, 5);

  // Minimal stub compatibility preserved
  const stubScenes = [];
  const stubPorts = new RoomPorts({}, () => ({ receiveScene: (s) => stubScenes.push(s) }));
  stubPorts.observe({ portScene: { slots: [] }, frameSeq: 1 });
  assert.equal(stubScenes.length, 1);

  // matchPlantDevScene rejects unnegotiated development payload (never masks)
  assert.equal(
    matchPlantDevScene({ development: { version: 1, digest: DIGEST_A, stages: [] } }, null).reason,
    'unnegotiated_plant_development'
  );
});

test('getters, dangerous keys, sparse arrays, non-finite numbers, and async hooks are rejected without execution', () => {
  const ids = makeIds('security');
  const hostWorld = createDefaultWorldDescriptor({ worldId: ids.worldId, generatorVersion: 1 });
  let getterHits = 0;

  const getterSpec = {};
  Object.defineProperty(getterSpec, 'version', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 1;
    },
  });
  assert.equal(createRoomAdmission().formatPlantDevToken(getterSpec), null);
  assert.equal(createRoomAdmission({ plantDevelopment: getterSpec }).status().ok, false);
  assert.equal(getterHits, 0);

  // Getter inside capability list
  const getterArr = ['region_delta_v1'];
  Object.defineProperty(getterArr, 1, {
    enumerable: true,
    get() {
      getterHits += 1;
      return TOKEN_A1;
    },
  });
  const hsGetter = evaluateWorldJoinHandshake({
    handshake: makeHandshake(ids, hostWorld, { clientCapabilities: getterArr }),
    hostWorldDescriptor: hostWorld,
  });
  assert.equal(hsGetter.decision.accepted, false);
  assert.equal(hsGetter.decision.reason, 'accessor_property');
  assert.equal(getterHits, 0);

  // Getter on handshake.clientCapabilities itself
  const rawHs = makeHandshake(ids, hostWorld, { clientCapabilities: undefined });
  Object.defineProperty(rawHs, 'clientCapabilities', {
    enumerable: true,
    get() {
      getterHits += 1;
      return [TOKEN_A1];
    },
  });
  assert.equal(
    evaluateWorldJoinHandshake({ handshake: rawHs, hostWorldDescriptor: hostWorld }).decision.accepted,
    false
  );
  assert.equal(getterHits, 0);

  // Getter on worldDescriptor
  const rawWd = { ...hostWorld };
  Object.defineProperty(rawWd, 'generatorVersion', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 1;
    },
  });
  assert.equal(
    evaluateWorldJoinHandshake({
      handshake: makeHandshake(ids, hostWorld, { worldDescriptor: rawWd }),
      hostWorldDescriptor: hostWorld,
    }).decision.accepted,
    false
  );
  assert.equal(getterHits, 0);

  // Dangerous __proto__ key on handshake, protocolCapabilities, and RoomPorts packet/payload
  assert.equal(
    evaluateWorldJoinHandshake({
      handshake: withProtoKey(makeHandshake(ids, hostWorld)),
      hostWorldDescriptor: hostWorld,
    }).decision.reason,
    'dangerous_property'
  );
  assert.equal(
    reviewHandshakeCompatibility({
      mode: 'join',
      hostWorldDescriptor: hostWorld,
      clientProtocolCapabilities: withProtoKey({ wireVersion: 1, supportedFeatureIds: [] }),
    }).reason,
    'dangerous_property'
  );

  // Sparse array and array with extra named property
  const sparse = [];
  sparse[0] = 'region_delta_v1';
  sparse.length = 2;
  assert.equal(
    reviewHandshakeCompatibility({
      mode: 'join',
      hostWorldDescriptor: hostWorld,
      clientCapabilities: sparse,
    }).reason,
    'sparse_array'
  );
  const extraArr = ['region_delta_v1'];
  extraArr.evil = true;
  assert.equal(
    reviewHandshakeCompatibility({
      mode: 'join',
      hostWorldDescriptor: hostWorld,
      clientCapabilities: extraArr,
    }).reason,
    'invalid_capabilities'
  );

  // Non-finite generatorVersion & cyclic supported object
  assert.equal(
    evaluateWorldJoinHandshake({
      handshake: makeHandshake(ids, hostWorld, { worldDescriptor: { ...hostWorld, generatorVersion: NaN } }),
      hostWorldDescriptor: hostWorld,
    }).decision.code,
    'GENERATOR_VERSION_UNSUPPORTED'
  );
  const cyclic = {};
  cyclic.self = cyclic;
  assert.equal(
    reviewHandshakeCompatibility({
      mode: 'join',
      hostWorldDescriptor: hostWorld,
      supported: cyclic,
    }).reason,
    'cyclic_input'
  );

  // RoomPorts.observe rejects getters & __proto__ without firing getter
  const scenes = [];
  const ports = new RoomPorts({ role: 'client', roomId: ids.roomId }, () => ({ receiveScene: (s) => scenes.push(s) }));
  const badPkt = { roomId: ids.roomId, frameSeq: 1 };
  Object.defineProperty(badPkt, 'portScene', {
    enumerable: true,
    get() {
      getterHits += 1;
      return { slots: [] };
    },
  });
  ports.observe(badPkt);
  ports.observe(withProtoKey({ roomId: ids.roomId, frameSeq: 1, portScene: { slots: [] } }));
  assert.equal(scenes.length, 0);
  assert.equal(getterHits, 0);

  // RoomPorts.check rejects __proto__ in payload and getter on identity key
  const badPayload = withProtoKey({});
  assert.equal(
    ports.check({
      clientId: 'p1',
      commandId: 'c1',
      clientSeq: 1,
      actorId: 'a1',
      type: 'interaction/port',
      roomId: ids.roomId,
      payload: badPayload,
    }),
    'Forbidden state mutation'
  );

  // Async hook rejected
  assert.equal(
    createRoomAdmission({ releaseLease: async () => {} }).status().lastError,
    'async_hook_unsupported'
  );
  const thenableAdm = createRoomAdmission({
    checkRegionAccess: () => Promise.resolve({ allowed: true }),
  });
  thenableAdm.openHostRoom({ worldId: ids.worldId, roomId: ids.roomId, hostPeerId: ids.hostPeerId });
  assert.equal(
    thenableAdm.prepareJoin({
      peerId: ids.peerId,
      actorId: ids.actorId,
      grantedRegions: ['reg_a'],
    }).reason,
    'async_hook_unsupported'
  );
});

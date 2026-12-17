/**
 * @file tests/turn23-region-privacy.test.js
 * Turn 23 WP-23C verification suite:
 * - Strictly read-only, zero-allocation `RegionDeltaStore.prototype.readContinuity`
 * - Per-recipient identity redaction (contributor, co-participant, bystander, unsubscribed)
 *   across initial sync frames, mid-batch slicing, compacted checkpoints, and reconnect
 * - Historical frame / checkpoint refusal with structured evidence when no safe
 *   hash-preserving projection exists (zero hash tampering, zero store mutation)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createActorId,
  createPassportId,
  createPeerId,
  createProfileId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import {
  RegionCheckpointManager,
  applyRegionOperationToSnapshot,
  computeRegionStateHash,
  createEmptyRegionSnapshotData,
  formatRegionKeyToken,
} from '../src/world/regions/RegionCheckpointManager.js';
import * as RegionDeltaStoreModule from '../src/world/regions/RegionDeltaStore.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const WORLD_A = createWorldId({ deterministicSeed: 'turn23_wp23c_world_a' });
const WORLD_B = createWorldId({ deterministicSeed: 'turn23_wp23c_world_b' });

const PEER_ALICE = createPeerId({ deterministicSeed: 'turn23_wp23c_peer_alice' });
const PASS_ALICE = createPassportId({ deterministicSeed: 'turn23_wp23c_pass_alice' });
const ACTOR_ALICE = createActorId({ deterministicSeed: 'turn23_wp23c_actor_alice' });

const PEER_BOB = createPeerId({ deterministicSeed: 'turn23_wp23c_peer_bob' });
const PASS_BOB = createPassportId({ deterministicSeed: 'turn23_wp23c_pass_bob' });

const PEER_CAROL = createPeerId({ deterministicSeed: 'turn23_wp23c_peer_carol' });
const PASS_CAROL = createPassportId({ deterministicSeed: 'turn23_wp23c_pass_carol' });

const PEER_DAVE = createPeerId({ deterministicSeed: 'turn23_wp23c_peer_dave' });
const PASS_DAVE = createPassportId({ deterministicSeed: 'turn23_wp23c_pass_dave' });

const PROF_ALICE = createProfileId({ deterministicSeed: 'turn23_wp23c_prof_alice' });
const PASS_NODIGITS = 'pass_alice_nodigits';

const REG_KEY = Object.freeze({
  worldId: WORLD_A,
  domainId: 0,
  floorId: 0,
  regionId: 'reg_ashford_vale',
});
const REG_SAFE_KEY = Object.freeze({
  worldId: WORLD_A,
  domainId: 0,
  floorId: 0,
  regionId: 'reg_quiet_meadow',
});
const REG_TOKEN = formatRegionKeyToken(REG_KEY);

function spyStoreReadOnly(store) {
  const counts = {
    ensureRegion: 0,
    prepareOperation: 0,
    prepareOperations: 0,
    appendOperation: 0,
    appendOperations: 0,
    createRegionCheckpoint: 0,
    pruneExpiredLogs: 0,
    subscribePeer: 0,
    unsubscribePeer: 0,
    createCheckpoint: 0,
    listCheckpoints: 0,
  };
  const restores = [];
  for (const name of [
    'ensureRegion',
    'prepareOperation',
    'prepareOperations',
    'appendOperation',
    'appendOperations',
    'createRegionCheckpoint',
    'pruneExpiredLogs',
    'subscribePeer',
    'unsubscribePeer',
  ]) {
    const orig = store[name];
    restores.push(() => {
      store[name] = orig;
    });
    store[name] = function wrapped(...args) {
      counts[name] += 1;
      return orig.apply(this, args);
    };
  }
  for (const name of ['createCheckpoint', 'listCheckpoints']) {
    const orig = store.checkpointManager[name];
    restores.push(() => {
      store.checkpointManager[name] = orig;
    });
    store.checkpointManager[name] = function wrapped(...args) {
      counts[name] += 1;
      return orig.apply(this, args);
    };
  }
  return {
    counts,
    restore() {
      for (let i = restores.length - 1; i >= 0; i -= 1) restores[i]();
    },
  };
}

function assertNoLeak(value, forbiddenStrings, label) {
  const serialized = JSON.stringify(value);
  for (const secret of forbiddenStrings) {
    assert.equal(serialized.includes(secret), false, `${label} must not contain ${secret}`);
  }
}

test('WP-23C.1: export surface, sync readContinuity method, and pure ESM boundary remain intact', () => {
  assert.deepEqual(Object.keys(RegionDeltaStoreModule).sort(), [
    'REGION_DELTA_PROTOCOL_VERSION',
    'REGION_SUBSCRIPTION_PRIORITIES',
    'RegionDeltaStore',
    'validateRegionDeltaOperation',
  ]);
  assert.equal(typeof RegionDeltaStore.prototype.readContinuity, 'function');
  assert.equal(
    Object.prototype.toString.call(RegionDeltaStore.prototype.readContinuity),
    '[object Function]'
  );

  const src = fs.readFileSync(path.join(REPO_ROOT, 'src/world/regions/RegionDeltaStore.js'), 'utf8');
  assert.doesNotMatch(src, /from\s+['"]three['"]/);
  assert.doesNotMatch(src, /\b(window|document)\./);
});

test('WP-23C.2: readContinuity enforces full explicit RegionKey and anchor without allocating empty partitions or invoking getters', (t) => {
  let clockHits = 0;
  const store = new RegionDeltaStore({
    worldId: WORLD_A,
    nowMs: () => {
      clockHits += 1;
      return 10_000;
    },
  });
  const spy = spyStoreReadOnly(store);
  t.after(() => spy.restore());

  const validAnchor = { epoch: 0, revision: 0, stateHash: 'rhash_v1_00000000000000000000000000000000' };

  // Cold region (even with a detached checkpoint present in checkpointManager) returns missing_region_evidence.
  store.checkpointManager.createCheckpoint({
    regionKey: REG_KEY,
    epoch: 0,
    revision: 0,
    snapshotData: createEmptyRegionSnapshotData(),
    timestampMs: 5000,
  });
  spy.counts.createCheckpoint = 0;

  const cold = store.readContinuity({ ...REG_KEY }, validAnchor);
  assert.equal(Object.isFrozen(cold), true);
  assert.deepEqual(cold, {
    ok: false,
    continuous: false,
    reason: 'missing_region_evidence',
    epoch: null,
    revision: null,
    stateHash: null,
  });
  assert.equal(store._regions.size, 0);
  assert.equal(clockHits, 0);
  assert.deepEqual(spy.counts, {
    ensureRegion: 0,
    prepareOperation: 0,
    prepareOperations: 0,
    appendOperation: 0,
    appendOperations: 0,
    createRegionCheckpoint: 0,
    pruneExpiredLogs: 0,
    subscribePeer: 0,
    unsubscribePeer: 0,
    createCheckpoint: 0,
    listCheckpoints: 0,
  });

  // Invalid regionKey shapes: no silent world/domain/floor defaults, no bare/token strings, no accessors/dangerous keys.
  let getterHits = 0;
  const keyWithGetter = { worldId: WORLD_A, domainId: 0, floorId: 0 };
  Object.defineProperty(keyWithGetter, 'regionId', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'reg_ashford_vale';
    },
  });
  const keyWithSymbol = { ...REG_KEY, [Symbol('k')]: 1 };
  const keyWithNonEnum = { worldId: WORLD_A, domainId: 0, floorId: 0 };
  Object.defineProperty(keyWithNonEnum, 'regionId', {
    enumerable: false,
    value: 'reg_ashford_vale',
  });
  const keyWithProto = JSON.parse(
    `{"worldId":"${WORLD_A}","domainId":0,"floorId":0,"regionId":"r","__proto__":{"x":1}}`
  );
  const keyWithConstructor = { ...REG_KEY };
  Object.defineProperty(keyWithConstructor, 'constructor', { enumerable: true, value: 'bad' });

  const badKeys = [
    [null, 'invalid_region_key'],
    [undefined, 'invalid_region_key'],
    ['reg_ashford_vale', 'invalid_region_key'],
    [REG_TOKEN, 'invalid_region_key'],
    [[WORLD_A, 0, 0, 'r'], 'invalid_region_key'],
    [new Map(), 'invalid_region_key'],
    [{ domainId: 0, floorId: 0, regionId: 'r' }, 'invalid_region_key'],
    [{ worldId: WORLD_A, floorId: 0, regionId: 'r' }, 'invalid_region_key'],
    [{ worldId: WORLD_A, domainId: 0, regionId: 'r' }, 'invalid_region_key'],
    [{ worldId: WORLD_A, domainId: 0, floorId: 0 }, 'invalid_region_key'],
    [{ ...REG_KEY, extra: 1 }, 'invalid_region_key'],
    [keyWithGetter, 'invalid_region_key'],
    [keyWithSymbol, 'invalid_region_key'],
    [keyWithNonEnum, 'invalid_region_key'],
    [keyWithProto, 'dangerous_property'],
    [keyWithConstructor, 'dangerous_property'],
    [{ ...REG_KEY, worldId: 'not_a_world' }, 'invalid_world_id'],
    [{ ...REG_KEY, worldId: WORLD_B }, 'cross_world_identity'],
    [{ ...REG_KEY, domainId: '0' }, 'invalid_domain_id'],
    [{ ...REG_KEY, domainId: 1.5 }, 'invalid_domain_id'],
    [{ ...REG_KEY, domainId: Number.NaN }, 'invalid_domain_id'],
    [{ ...REG_KEY, floorId: null }, 'invalid_floor_id'],
    [{ ...REG_KEY, floorId: Number.POSITIVE_INFINITY }, 'invalid_floor_id'],
    [{ ...REG_KEY, regionId: '' }, 'invalid_region_id'],
    [{ ...REG_KEY, regionId: ' reg ' }, 'invalid_region_id'],
    [{ ...REG_KEY, regionId: 'a|d:0' }, 'invalid_region_id'],
    [{ ...REG_KEY, regionId: 'a\x00b' }, 'invalid_region_id'],
  ];
  for (const [badKey, expectedReason] of badKeys) {
    const res = store.readContinuity(badKey, validAnchor);
    assert.equal(Object.isFrozen(res), true);
    assert.deepEqual(res, {
      ok: false,
      continuous: false,
      reason: expectedReason,
      epoch: null,
      revision: null,
      stateHash: null,
    });
  }

  // Invalid anchor shapes.
  const anchorWithGetter = { epoch: 0, revision: 0 };
  Object.defineProperty(anchorWithGetter, 'stateHash', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'abc';
    },
  });
  const anchorWithProto = JSON.parse('{"epoch":0,"revision":0,"stateHash":"abc","__proto__":{}}');
  const badAnchors = [
    [null, 'invalid_anchor'],
    [undefined, 'invalid_anchor'],
    ['abc', 'invalid_anchor'],
    [{ epoch: 0, revision: 0 }, 'invalid_anchor'],
    [{ ...validAnchor, extra: true }, 'invalid_anchor'],
    [anchorWithGetter, 'invalid_anchor'],
    [anchorWithProto, 'dangerous_property'],
    [{ ...validAnchor, epoch: -1 }, 'invalid_epoch'],
    [{ ...validAnchor, epoch: '0' }, 'invalid_epoch'],
    [{ ...validAnchor, epoch: 0.1 }, 'invalid_epoch'],
    [{ ...validAnchor, revision: -1 }, 'invalid_revision'],
    [{ ...validAnchor, revision: '0' }, 'invalid_revision'],
    [{ ...validAnchor, revision: Number.MAX_SAFE_INTEGER + 1 }, 'invalid_revision'],
    [{ ...validAnchor, stateHash: '' }, 'invalid_state_hash'],
    [{ ...validAnchor, stateHash: ' abc' }, 'invalid_state_hash'],
    [{ ...validAnchor, stateHash: 'a\nb' }, 'invalid_state_hash'],
    [{ ...validAnchor, stateHash: 'a'.repeat(257) }, 'invalid_state_hash'],
    [{ ...validAnchor, stateHash: 123 }, 'invalid_state_hash'],
  ];
  for (const [badAnchor, expectedReason] of badAnchors) {
    const res = store.readContinuity({ ...REG_KEY }, badAnchor);
    assert.equal(Object.isFrozen(res), true);
    assert.equal(res.ok, false);
    assert.equal(res.continuous, false);
    assert.equal(res.reason, expectedReason);
  }
  assert.equal(getterHits, 0);
  assert.equal(store._regions.size, 0);

  // Null-prototype records and -0 normalization work cleanly.
  const nullKey = Object.assign(Object.create(null), {
    worldId: WORLD_A,
    domainId: -0,
    floorId: -0,
    regionId: 'reg_ashford_vale',
  });
  const nullAnchor = Object.assign(Object.create(null), {
    epoch: -0,
    revision: -0,
    stateHash: validAnchor.stateHash,
  });
  assert.equal(store.readContinuity(nullKey, nullAnchor).reason, 'missing_region_evidence');

  // Re-entrant and invalid receiver checks.
  store._busy = true;
  assert.equal(store.readContinuity({ ...REG_KEY }, validAnchor).reason, 'reentrant_region_store_operation');
  store._busy = false;
  assert.equal(RegionDeltaStore.prototype.readContinuity.call(null, REG_KEY, validAnchor).reason, 'invalid_store');
  assert.equal(RegionDeltaStore.prototype.readContinuity.call({ worldId: WORLD_A }, REG_KEY, validAnchor).reason, 'invalid_store');
  assert.equal(store._regions.size, 0);
});

test('WP-23C.3: readContinuity verifies same-point, mid-batch, cross-epoch, behind, hash conflicts, and compacted log gaps', (t) => {
  let clockMs = 10_000;
  const store = new RegionDeltaStore({
    worldId: WORLD_A,
    maxPatchesPerRegion: 3,
    checkpointIntervalRevisions: 10,
    maxLogAgeMsPerRegion: 60_000,
    nowMs: () => clockMs,
  });

  const seeded = store.ensureRegion(REG_KEY, { epoch: 2 });
  const hash0 = seeded.stateHash;
  const rev0Anchor = { epoch: 2, revision: 0, stateHash: hash0 };

  const same0 = store.readContinuity({ ...REG_KEY }, rev0Anchor);
  assert.equal(Object.isFrozen(same0), true);
  assert.deepEqual(same0, {
    ok: true,
    continuous: true,
    reason: null,
    epoch: 2,
    revision: 0,
    stateHash: hash0,
  });

  // Other domain / floor with same regionId stays missing and allocates nothing.
  assert.equal(
    store.readContinuity({ ...REG_KEY, domainId: 1 }, rev0Anchor).reason,
    'missing_region_evidence'
  );
  assert.equal(
    store.readContinuity({ ...REG_KEY, floorId: 1 }, rev0Anchor).reason,
    'missing_region_evidence'
  );
  assert.equal(store._regions.size, 1);

  // Batch patch 0 -> 3 (tests mid-batch revisionHashHistory lookups at rev 1 and rev 2).
  clockMs += 1000;
  const p1 = store.appendOperations(REG_KEY, [
    { kind: 'world.flag.set', entityId: 'flag_a', gameSeconds: 10, payload: { value: true } },
    { kind: 'world.flag.set', entityId: 'flag_b', gameSeconds: 11, payload: { value: true } },
    { kind: 'world.flag.set', entityId: 'flag_c', gameSeconds: 12, payload: { value: true } },
  ]);
  const liveReg = store._regions.get(REG_TOKEN);
  const hash1 = liveReg.revisionHashHistory.get(1);
  const hash2 = liveReg.revisionHashHistory.get(2);
  const hash3 = p1.resultHash;

  const spy = spyStoreReadOnly(store);
  t.after(() => spy.restore());

  assert.deepEqual(store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 1, stateHash: hash1 }), {
    ok: true,
    continuous: true,
    reason: null,
    epoch: 2,
    revision: 3,
    stateHash: hash3,
  });
  assert.deepEqual(store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 2, stateHash: hash2 }), {
    ok: true,
    continuous: true,
    reason: null,
    epoch: 2,
    revision: 3,
    stateHash: hash3,
  });
  assert.deepEqual(store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 3, stateHash: hash3 }), {
    ok: true,
    continuous: true,
    reason: null,
    epoch: 2,
    revision: 3,
    stateHash: hash3,
  });

  // Cross-epoch, behind anchor, and hash mismatch return distinct reasons with live state fields.
  assert.deepEqual(store.readContinuity({ ...REG_KEY }, { epoch: 1, revision: 3, stateHash: hash3 }), {
    ok: false,
    continuous: false,
    reason: 'stale_epoch',
    epoch: 2,
    revision: 3,
    stateHash: hash3,
  });
  assert.deepEqual(store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 4, stateHash: hash3 }), {
    ok: false,
    continuous: false,
    reason: 'store_behind_anchor',
    epoch: 2,
    revision: 3,
    stateHash: hash3,
  });
  assert.deepEqual(store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 3, stateHash: 'wrong' }), {
    ok: false,
    continuous: false,
    reason: 'anchor_hash_mismatch',
    epoch: 2,
    revision: 3,
    stateHash: hash3,
  });
  assert.deepEqual(store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 1, stateHash: 'wrong' }), {
    ok: false,
    continuous: false,
    reason: 'anchor_hash_mismatch',
    epoch: 2,
    revision: 3,
    stateHash: hash3,
  });

  // Missing mid-batch revisionHashHistory fails closed with compacted_log_gap.
  liveReg.revisionHashHistory.delete(2);
  assert.equal(
    store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 2, stateHash: hash2 }).reason,
    'compacted_log_gap'
  );
  // Tampered mid-batch revisionHashHistory fails closed with anchor_hash_mismatch.
  liveReg.revisionHashHistory.set(2, 'tampered_hash');
  assert.equal(
    store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 2, stateHash: hash2 }).reason,
    'anchor_hash_mismatch'
  );
  liveReg.revisionHashHistory.set(2, hash2);

  // Conflicting checkpoint hash at anchor revision fails closed with anchor_hash_mismatch.
  store.checkpointManager._checkpointsByRegion.set(REG_TOKEN, [
    { epoch: 2, revision: 3, stateHash: 'conflicting_chk_hash' },
  ]);
  assert.equal(
    store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 3, stateHash: hash3 }).reason,
    'anchor_hash_mismatch'
  );
  store.checkpointManager._checkpointsByRegion.delete(REG_TOKEN);

  // Async and throwing listCheckpoints fail closed.
  const origList = store.checkpointManager.listCheckpoints;
  store.checkpointManager.listCheckpoints = async () => [];
  assert.equal(
    store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 3, stateHash: hash3 }).reason,
    'store_async_unsupported'
  );
  store.checkpointManager.listCheckpoints = () => Promise.resolve([]);
  assert.equal(
    store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 3, stateHash: hash3 }).reason,
    'store_async_unsupported'
  );
  store.checkpointManager.listCheckpoints = () => {
    throw new Error('disk_err');
  };
  assert.equal(
    store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 3, stateHash: hash3 }).reason,
    'store_read_error'
  );
  store.checkpointManager.listCheckpoints = origList;

  // No mutating store methods were called during readContinuity.
  assert.equal(spy.counts.ensureRegion, 0);
  assert.equal(spy.counts.createRegionCheckpoint, 0);
  assert.equal(spy.counts.createCheckpoint, 0);
  assert.equal(spy.counts.pruneExpiredLogs, 0);

  // Rolling compaction evicts patch 0 -> 3 (maxPatchesPerRegion = 3).
  spy.restore();
  for (let i = 0; i < 3; i += 1) {
    clockMs += 1000;
    store.appendOperation(REG_KEY, {
      kind: 'merchant.stock.changed',
      entityId: `stall_${i}`,
      gameSeconds: 20 + i,
      payload: { stock: 10 + i },
    });
  }
  const snapAfterCompact = store.getRegionSnapshot(REG_KEY);
  assert.equal(snapAfterCompact.earliestLogFromRevision, 3);
  assert.equal(snapAfterCompact.revision, 6);

  // Anchor at rev 0 (still present in revisionHashHistory) and rev 1 must still be compacted_log_gap.
  assert.equal(liveReg.revisionHashHistory.get(0), hash0);
  assert.equal(store.readContinuity({ ...REG_KEY }, rev0Anchor).reason, 'compacted_log_gap');
  assert.equal(
    store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 1, stateHash: hash1 }).reason,
    'compacted_log_gap'
  );
  // Anchor at rev 3 (exact earliestLogFromRevision) remains verifiable.
  assert.deepEqual(store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 3, stateHash: hash3 }), {
    ok: true,
    continuous: true,
    reason: null,
    epoch: 2,
    revision: 6,
    stateHash: snapAfterCompact.stateHash,
  });

  // Time-based expiration leaves zero patches; rev 3 is now compacted_log_gap, head rev 6 still matches.
  clockMs += 120_000;
  store.pruneExpiredLogs(clockMs);
  assert.equal(liveReg.patches.length, 0);
  assert.equal(
    store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 3, stateHash: hash3 }).reason,
    'compacted_log_gap'
  );
  assert.equal(
    store.readContinuity({ ...REG_KEY }, { epoch: 2, revision: 6, stateHash: snapAfterCompact.stateHash }).ok,
    true
  );
});

test('WP-23C.4: contributor, co-participant, bystander, and unsubscribed peer see role-scoped identity across sync, compaction, and reconnect', () => {
  let clockMs = 20_000;
  const store = new RegionDeltaStore({
    worldId: WORLD_A,
    maxPatchesPerRegion: 3,
    checkpointIntervalRevisions: 4,
    nowMs: () => clockMs,
  });

  store.subscribePeer({ peerId: PEER_ALICE, passportId: PASS_ALICE, regionKey: REG_KEY });
  store.subscribePeer({ peerId: PEER_BOB, passportId: PASS_BOB, regionKey: REG_KEY });
  store.subscribePeer({ peerId: PEER_CAROL, passportId: PASS_CAROL, regionKey: REG_KEY });
  store.subscribePeer({ peerId: PEER_DAVE, passportId: PASS_DAVE, regionKey: REG_KEY });
  store.ackPeerCommandSeq(PEER_ALICE, 11);
  store.ackPeerCommandSeq(PEER_CAROL, 4);
  store.ackPeerCommandSeq(PEER_DAVE, 7);

  // Dave unsubscribes before writes; his stored passport and acked command seq must be cleared.
  assert.equal(store.unsubscribePeer(PEER_DAVE), true);
  assert.equal(store._passportByPeer.has(PEER_DAVE), false);
  assert.equal(store._ackedCommandSeqByPeer.has(PEER_DAVE), false);

  // 1. Clean public relief fact (no passportId, keeps public actorId and domain noun `pass_fortress`).
  clockMs += 1000;
  store.appendOperation(REG_KEY, {
    kind: 'quest.branch.resolved',
    entityId: 'relief_camp_1_hot_porridge',
    actorId: ACTOR_ALICE,
    gameSeconds: 100,
    payload: {
      campaignId: 'camp_1',
      supplyKind: 'hot_porridge',
      quantity: 3,
      settlementSubtype: 'pass_fortress',
    },
  });

  // 2. Non-hashed public ops carrying Alice's passportId (world.flag.set and plot.object.removed).
  clockMs += 1000;
  store.appendOperations(REG_KEY, [
    {
      kind: 'world.flag.set',
      entityId: 'pass_cliff_command_plinth',
      actorId: ACTOR_ALICE,
      passportId: PASS_ALICE,
      gameSeconds: 101,
      payload: { value: true },
    },
    {
      kind: 'plot.object.removed',
      entityId: 'barricade_old_01',
      actorId: ACTOR_ALICE,
      passportId: PASS_ALICE,
      gameSeconds: 102,
      payload: {},
    },
  ]);

  // 3. Restricted op shared between Alice (contributor) and Bob (co-participant); Carol is bystander.
  clockMs += 1000;
  const restrictedPatch = store.appendOperation(REG_KEY, {
    kind: 'encounter.revealed',
    entityId: 'enc_courier_note_01',
    actorId: ACTOR_ALICE,
    passportId: PASS_ALICE,
    participantPeerIds: [PEER_ALICE, PEER_BOB],
    participantPassportIds: [PASS_ALICE, PASS_BOB],
    redactedForNonParticipants: true,
    gameSeconds: 103,
    payload: {
      secretObjective: 'escort_miller_south',
      journalNoteZh: 'private_note_text',
      claimKey: 'claim_secret_01',
    },
  });

  const frameAlice = store.buildDeltaSyncFrameForPeer(PEER_ALICE, { autoAdvanceAck: true });
  const frameBob = store.buildDeltaSyncFrameForPeer(PEER_BOB, { autoAdvanceAck: true });
  const frameCarol = store.buildDeltaSyncFrameForPeer(PEER_CAROL, { autoAdvanceAck: true });
  const frameDave = store.buildDeltaSyncFrameForPeer(PEER_DAVE, { autoAdvanceAck: true });

  // No refusals on safe history.
  assert.equal('refusedRegions' in frameAlice, false);
  assert.equal('refusedRegions' in frameBob, false);
  assert.equal('refusedRegions' in frameCarol, false);

  // Dave (unsubscribed) receives zero patches and empty ackedCommandSeqByPeer.
  assert.equal(frameDave.regionPatches.length, 0);
  assert.deepEqual(frameDave.ackedCommandSeqByPeer, {});
  assertNoLeak(frameDave, [PASS_ALICE, PEER_ALICE, ACTOR_ALICE, 'escort_miller_south'], 'frameDave');

  // ackedCommandSeqByPeer is scoped strictly to the target peer (no cross-peer correlation).
  assert.deepEqual(frameAlice.ackedCommandSeqByPeer, { [PEER_ALICE]: 11 });
  assert.deepEqual(frameBob.ackedCommandSeqByPeer, {});
  assert.deepEqual(frameCarol.ackedCommandSeqByPeer, { [PEER_CAROL]: 4 });

  // Inspect top-level passportId, actorId, payload, and full frame separately.
  const opsAlice = frameAlice.regionPatches.flatMap((p) => p.operations);
  const opsBob = frameBob.regionPatches.flatMap((p) => p.operations);
  const opsCarol = frameCarol.regionPatches.flatMap((p) => p.operations);
  assert.equal(opsAlice.length, 4);
  assert.equal(opsBob.length, 4);
  assert.equal(opsCarol.length, 4);

  // Contributor Alice: keeps her own passportId, actorId, and full payload.
  assert.equal(opsAlice[1].passportId, PASS_ALICE);
  assert.equal(opsAlice[2].passportId, PASS_ALICE);
  assert.equal(opsAlice[3].passportId, PASS_ALICE);
  assert.equal(opsAlice[3].actorId, ACTOR_ALICE);
  assert.equal(opsAlice[3].payload.secretObjective, 'escort_miller_south');

  // Co-participant Bob: keeps payload and actorId, omits Alice's top-level passportId everywhere.
  for (const op of opsBob) {
    assert.equal('passportId' in op, false, `Bob op ${op.kind} must omit passportId`);
  }
  assert.equal(opsBob[0].actorId, ACTOR_ALICE);
  assert.equal(opsBob[1].actorId, ACTOR_ALICE);
  assert.equal(opsBob[3].actorId, ACTOR_ALICE);
  assert.equal(opsBob[3].payload.secretObjective, 'escort_miller_south');
  assertNoLeak(frameBob, [PASS_ALICE, PEER_ALICE], 'frameBob');

  // Bystander Carol: omits Alice's passportId everywhere, omits actorId on restricted op,
  // preserves public actorId on public ops, and receives only commitment on restricted payload.
  for (const op of opsCarol) {
    assert.equal('passportId' in op, false, `Carol op ${op.kind} must omit passportId`);
  }
  assert.equal(opsCarol[0].actorId, ACTOR_ALICE);
  assert.equal(opsCarol[1].actorId, ACTOR_ALICE);
  assert.equal('actorId' in opsCarol[3], false);
  assert.equal(opsCarol[3].opId, restrictedPatch.operations[0].opId);
  assert.equal(opsCarol[3].revision, restrictedPatch.operations[0].revision);
  assert.equal(opsCarol[3].redactedForNonParticipants, true);
  assert.equal(opsCarol[3].payload.__redacted, true);
  assert.match(opsCarol[3].payload.commitment, /^pcommit_[0-9a-f]{32}$/);
  assertNoLeak(
    frameCarol,
    [PASS_ALICE, PASS_BOB, PEER_ALICE, PEER_BOB, 'escort_miller_south', 'journalNoteZh', 'claimKey'],
    'frameCarol'
  );
  assertNoLeak(opsCarol[3], [ACTOR_ALICE], 'Carol restricted op');

  // Original store remains unmodified (Alice's passportId and actorId still stored internally).
  const storedOps = store._regions.get(REG_TOKEN).patches.flatMap((r) => r.patch.operations);
  assert.equal(storedOps[1].passportId, PASS_ALICE);
  assert.equal(storedOps[3].passportId, PASS_ALICE);
  assert.equal(storedOps[3].actorId, ACTOR_ALICE);

  // All three peers verify the exact same authoritative stateHash.
  const verifier = new RegionCheckpointManager({ worldId: WORLD_A });
  const authHash = store.getRegionSnapshot(REG_KEY).stateHash;
  assert.equal(
    verifier.restoreAndVerifyRegionState({ regionKey: REG_KEY, trailingPatches: frameAlice.regionPatches }).stateHash,
    authHash
  );
  assert.equal(
    verifier.restoreAndVerifyRegionState({ regionKey: REG_KEY, trailingPatches: frameBob.regionPatches }).stateHash,
    authHash
  );
  assert.equal(
    verifier.restoreAndVerifyRegionState({ regionKey: REG_KEY, trailingPatches: frameCarol.regionPatches }).stateHash,
    authHash
  );

  // Force rolling compaction + trailing patch across checkpoint (checkpoint at rev 4, tail 4 -> 6).
  clockMs += 1000;
  store.appendOperation(REG_KEY, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_baker',
    gameSeconds: 110,
    payload: { loaves: 12 },
  });
  clockMs += 1000;
  store.appendOperation(REG_KEY, {
    kind: 'quest.branch.resolved',
    entityId: 'relief_private_donation',
    actorId: ACTOR_ALICE,
    passportId: PASS_ALICE,
    participantPassportIds: [PASS_ALICE],
    redactedForNonParticipants: true,
    gameSeconds: 111,
    payload: { donorNote: 'from_alice_bakery', quantity: 5 },
  });

  const finalHash = store.getRegionSnapshot(REG_KEY).stateHash;
  const catchupAlice = store.buildReconnectCatchupEnvelope({
    peerId: PEER_ALICE,
    passportId: PASS_ALICE,
    clientRevisions: { [REG_TOKEN]: 0 },
  });
  const catchupCarol = store.buildReconnectCatchupEnvelope({
    peerId: PEER_CAROL,
    passportId: PASS_CAROL,
    clientRevisions: { [REG_TOKEN]: 0 },
  });
  const catchupDaveEmpty = store.buildReconnectCatchupEnvelope({
    peerId: PEER_DAVE,
    passportId: PASS_DAVE,
    clientRevisions: {},
  });
  const catchupDaveExplicit = store.buildReconnectCatchupEnvelope({
    peerId: PEER_DAVE,
    passportId: PASS_DAVE,
    clientRevisions: { [REG_TOKEN]: 0 },
  });

  assert.equal(catchupAlice.mode, 'checkpoint_plus_deltas');
  assert.equal(catchupCarol.mode, 'checkpoint_plus_deltas');
  assert.equal(catchupDaveEmpty.checkpoints.length, 0);
  assert.equal(catchupDaveEmpty.trailingPatches.length, 0);
  assert.equal(catchupDaveExplicit.mode, 'checkpoint_plus_deltas');

  // Checkpoint itself contains no passportId, actorId of restricted ops, or private payloads.
  assertNoLeak(
    catchupCarol.checkpoints,
    [PASS_ALICE, PASS_BOB, PEER_ALICE, PEER_BOB, 'escort_miller_south', 'claimKey', 'journalNoteZh'],
    'Carol checkpoint'
  );
  assertNoLeak(
    catchupCarol.trailingPatches,
    [PASS_ALICE, PASS_BOB, PEER_ALICE, PEER_BOB, ACTOR_ALICE, 'from_alice_bakery'],
    'Carol trailingPatches'
  );
  assertNoLeak(
    catchupDaveExplicit,
    [PASS_ALICE, PASS_BOB, PEER_ALICE, PEER_BOB, 'escort_miller_south', 'from_alice_bakery'],
    'Dave explicit catchup'
  );
  assert.equal(
    catchupAlice.trailingPatches.flatMap((p) => p.operations).at(-1).payload.donorNote,
    'from_alice_bakery'
  );

  for (const [label, env] of [
    ['Alice', catchupAlice],
    ['Carol', catchupCarol],
    ['Dave', catchupDaveExplicit],
  ]) {
    const restored = verifier.restoreAndVerifyRegionState({
      checkpoint: env.checkpoints[0],
      regionKey: REG_KEY,
      trailingPatches: env.trailingPatches,
    });
    assert.equal(restored.stateHash, finalHash, `${label} catchup stateHash must match authoritative`);
  }

  // Passport spoofing and invalid options are rejected without falling back to _passportByPeer.
  assert.throws(
    () => store.buildDeltaSyncFrameForPeer(PEER_CAROL, { passportId: PASS_ALICE }),
    (err) => err && err.reason === 'passport_mismatch'
  );
  assert.throws(
    () =>
      store.buildReconnectCatchupEnvelope({
        peerId: PEER_CAROL,
        passportId: PASS_ALICE,
        clientRevisions: { [REG_TOKEN]: 0 },
      }),
    (err) => err && err.reason === 'passport_mismatch'
  );
  assert.throws(
    () => store.buildDeltaSyncFrameForPeer(PEER_ALICE, { passportId: 'not_a_passport' }),
    TypeError
  );
  const optWithGetter = {};
  Object.defineProperty(optWithGetter, 'passportId', {
    enumerable: true,
    get() {
      return PASS_ALICE;
    },
  });
  assert.throws(() => store.buildDeltaSyncFrameForPeer(PEER_CAROL, optWithGetter), TypeError);
});

test('WP-23C.5: passportless peer participant omits contributor passportId and missing visibility map fails closed', () => {
  const store = new RegionDeltaStore({ worldId: WORLD_A });
  const peerAnon = createPeerId({ deterministicSeed: 'turn23_wp23c_peer_anon' });
  store.subscribePeer({ peerId: peerAnon, regionKey: REG_KEY }); // no passportId bound

  store.appendOperation(REG_KEY, {
    kind: 'encounter.revealed',
    entityId: 'enc_peer_only',
    actorId: ACTOR_ALICE,
    passportId: PASS_ALICE,
    participantPeerIds: [peerAnon],
    redactedForNonParticipants: true,
    gameSeconds: 50,
    payload: { hint: 'north_arch' },
  });

  const frameAnon = store.buildDeltaSyncFrameForPeer(peerAnon);
  const opAnon = frameAnon.regionPatches[0].operations[0];
  assert.equal(opAnon.payload.hint, 'north_arch');
  assert.equal('passportId' in opAnon, false);
  assertNoLeak(frameAnon, [PASS_ALICE], 'passportless participant frame');

  // Corrupt/missing opVisibilityByOpId on a restricted op fails closed for everyone (even contributor).
  store._regions.get(REG_TOKEN).patches[0].opVisibilityByOpId.clear();
  store.subscribePeer({ peerId: PEER_ALICE, passportId: PASS_ALICE, regionKey: REG_KEY });
  const frameFailClosed = store.buildDeltaSyncFrameForPeer(PEER_ALICE);
  const opFailClosed = frameFailClosed.regionPatches[0].operations[0];
  assert.equal(opFailClosed.payload.__redacted, true);
  assert.equal('passportId' in opFailClosed, false);
  assert.equal('actorId' in opFailClosed, false);
  assertNoLeak(frameFailClosed, ['north_arch', PASS_ALICE, ACTOR_ALICE], 'missing vis fail-closed');
});

test('WP-23C.6: proves public attribution-hashing ops cannot be stripped without hash mismatch and refuses unprojectable history/checkpoints', () => {
  // Direct mathematical proof: RegionCheckpointManager hashes op.passportId into quest.branch.resolved.
  const baseSnap = createEmptyRegionSnapshotData();
  const withPass = {
    opId: 'rop_proof_01',
    kind: 'quest.branch.resolved',
    entityId: 'relief_1',
    passportId: PASS_ALICE,
    revision: 1,
    gameSeconds: 10,
    payload: { quantity: 3 },
  };
  const withoutPass = { ...withPass };
  delete withoutPass.passportId;
  const hWith = computeRegionStateHash({
    regionKey: REG_KEY,
    epoch: 0,
    revision: 1,
    snapshotData: applyRegionOperationToSnapshot(baseSnap, withPass),
  });
  const hWithout = computeRegionStateHash({
    regionKey: REG_KEY,
    epoch: 0,
    revision: 1,
    snapshotData: applyRegionOperationToSnapshot(baseSnap, withoutPass),
  });
  assert.notEqual(hWith, hWithout, 'quest.branch.resolved hashes passportId into stateHash');

  let clockMs = 30_000;
  const store = new RegionDeltaStore({
    worldId: WORLD_A,
    maxPatchesPerRegion: 2,
    checkpointIntervalRevisions: 10,
    nowMs: () => clockMs,
  });

  store.subscribePeer({ peerId: PEER_ALICE, passportId: PASS_ALICE, regionKey: REG_KEY });
  store.subscribePeer({ peerId: PEER_CAROL, passportId: PASS_CAROL, regionKey: REG_KEY });
  store.subscribePeer({ peerId: PEER_CAROL, passportId: PASS_CAROL, regionKey: REG_SAFE_KEY });

  // Safe leading patch on REG_KEY (0 -> 1) and safe sibling region.
  clockMs += 1000;
  store.appendOperation(REG_KEY, {
    kind: 'world.flag.set',
    entityId: 'flag_safe_start',
    passportId: PASS_ALICE,
    gameSeconds: 1,
    payload: { value: true },
  });
  clockMs += 1000;
  store.appendOperation(REG_SAFE_KEY, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_meadow',
    gameSeconds: 2,
    payload: { apples: 5 },
  });

  // Historical public warfront-style op with Alice's passportId (1 -> 2).
  clockMs += 1000;
  const unsafePatch = store.appendOperation(REG_KEY, {
    kind: 'quest.branch.resolved',
    entityId: 'relief_camp_legacy',
    actorId: ACTOR_ALICE,
    passportId: PASS_ALICE,
    gameSeconds: 3,
    payload: { quantity: 3 },
  });

  // Alice (contributor) still receives both patches cleanly and verifies stateHash.
  const frameAlice = store.buildDeltaSyncFrameForPeer(PEER_ALICE);
  assert.equal('refusedRegions' in frameAlice, false);
  assert.equal(frameAlice.regionPatches.length, 2);
  const verifier = new RegionCheckpointManager({ worldId: WORLD_A });
  assert.equal(
    verifier.restoreAndVerifyRegionState({ regionKey: REG_KEY, trailingPatches: frameAlice.regionPatches }).stateHash,
    unsafePatch.resultHash
  );

  // Carol gets safe leading patch (0 -> 1) + safe sibling region, while unsafe 1 -> 2 is refused.
  const frameCarol = store.buildDeltaSyncFrameForPeer(PEER_CAROL, { autoAdvanceAck: true });
  const carolMainPatches = frameCarol.regionPatches.filter((p) => p.regionId === REG_KEY.regionId);
  const carolSafePatches = frameCarol.regionPatches.filter((p) => p.regionId === REG_SAFE_KEY.regionId);
  assert.equal(carolMainPatches.length, 1);
  assert.equal(carolMainPatches[0].toRevision, 1);
  assert.equal(carolSafePatches.length, 1);
  assert.equal(frameCarol.refusedRegions.length, 1);
  assert.equal(frameCarol.refusedRegions[0].token, REG_TOKEN);
  assert.equal(frameCarol.refusedRegions[0].reason, 'unsafe_history_projection');
  assert.equal(frameCarol.refusedRegions[0].cause, 'hashed_passport_attribution');
  assert.equal(frameCarol.refusedRegions[0].fromRevision, 1);
  assert.equal(frameCarol.refusedRegions[0].toRevision, 2);
  assertNoLeak(frameCarol, [PASS_ALICE, PEER_ALICE], 'frameCarol refusal');

  // Carol's lastAckedRevision stopped at 1 (did not skip past the refused patch).
  const carolSub = store.getPeerSubscriptions(PEER_CAROL).find((s) => s.regionKey.regionId === REG_KEY.regionId);
  assert.equal(carolSub.lastAckedRevision, 1);

  // Reconnect catch-up refuses the unsafe checkpoint too, without calling createRegionCheckpoint needlessly.
  let createChkHits = 0;
  const origCreateChk = store.createRegionCheckpoint.bind(store);
  store.createRegionCheckpoint = (...args) => {
    createChkHits += 1;
    return origCreateChk(...args);
  };
  const catchupCarol = store.buildReconnectCatchupEnvelope({
    peerId: PEER_CAROL,
    passportId: PASS_CAROL,
    clientRevisions: { [REG_TOKEN]: 0 },
  });
  assert.equal(createChkHits, 0);
  assert.equal(catchupCarol.checkpoints.length, 0);
  assert.equal(catchupCarol.trailingPatches.length, 1); // safe 0 -> 1 only
  assert.equal(catchupCarol.refusedRegions.length, 1);
  assert.equal(catchupCarol.refusedRegions[0].reason, 'unsafe_history_projection');
  assertNoLeak(catchupCarol, [PASS_ALICE, PEER_ALICE], 'catchupCarol refusal');

  // Compact past rev 2 so catch-up hits checkpoint path; checkpoint is refused without tampering.
  store.createRegionCheckpoint = origCreateChk;
  clockMs += 1000;
  store.appendOperation(REG_KEY, {
    kind: 'world.flag.set',
    entityId: 'flag_later',
    gameSeconds: 4,
    payload: { value: true },
  });
  const storedChk = store.createRegionCheckpoint(REG_KEY, { timestampMs: clockMs });
  const storedChkHashBefore = storedChk.stateHash;

  const catchupCompactedCarol = store.buildReconnectCatchupEnvelope({
    peerId: PEER_CAROL,
    passportId: PASS_CAROL,
    clientRevisions: { [REG_TOKEN]: 0 },
  });
  assert.equal(catchupCompactedCarol.checkpoints.length, 0);
  assert.equal(catchupCompactedCarol.trailingPatches.length, 0);
  assert.equal(catchupCompactedCarol.refusedRegions.length, 1);
  assert.equal(catchupCompactedCarol.refusedRegions[0].reason, 'unsafe_checkpoint_projection');
  assert.equal(catchupCompactedCarol.refusedRegions[0].cause, 'hashed_passport_attribution');
  assertNoLeak(catchupCompactedCarol, [PASS_ALICE, PEER_ALICE], 'compacted checkpoint refusal');
  assert.equal(store.checkpointManager.getLatestCheckpoint(REG_KEY).stateHash, storedChkHashBefore);
});

test('WP-23C.7: refuses indirect identities in opId/entityId/payload/checkpoints even after eviction and unsubscribe, and bypasses removed unsafe entities', () => {
  let clockMs = 40_000;
  const store = new RegionDeltaStore({
    worldId: WORLD_A,
    maxPatchesPerRegion: 1,
    checkpointIntervalRevisions: 1,
    nowMs: () => clockMs,
  });

  // 1. Restricted op embedding non-digit passportId and actorId in entityId / opId.
  const peerAliceNoDigit = createPeerId({ deterministicSeed: 'turn23_wp23c_nodigit_peer' });
  store.subscribePeer({ peerId: peerAliceNoDigit, passportId: PASS_NODIGITS, regionKey: REG_KEY });
  store.subscribePeer({ peerId: PEER_BOB, passportId: PASS_BOB, regionKey: REG_KEY });
  store.subscribePeer({ peerId: PEER_CAROL, passportId: PASS_CAROL, regionKey: REG_KEY });

  clockMs += 1000;
  store.appendOperation(REG_KEY, {
    opId: `rop_tag_${PASS_NODIGITS}`,
    kind: 'encounter.revealed',
    entityId: `enc_${ACTOR_ALICE}`,
    actorId: ACTOR_ALICE,
    passportId: PASS_NODIGITS,
    participantPassportIds: [PASS_NODIGITS],
    redactedForNonParticipants: true,
    gameSeconds: 10,
    payload: { secret: 'x' },
  });

  const carolFrame = store.buildDeltaSyncFrameForPeer(PEER_CAROL);
  assert.equal(carolFrame.regionPatches.length, 0);
  assert.equal(carolFrame.refusedRegions[0].cause, 'indirect_identity_in_operation');
  assertNoLeak(carolFrame, [PASS_NODIGITS, ACTOR_ALICE], 'indirect restricted op refusal');

  // Evict the patch AND unsubscribe Alice; checkpoint privateCommitments still holds enc_<ACTOR_ALICE> / opId.
  store.unsubscribePeer(peerAliceNoDigit);
  clockMs += 1000;
  store.appendOperation(REG_KEY, {
    kind: 'world.flag.set',
    entityId: 'flag_evict',
    gameSeconds: 11,
    payload: { value: true },
  });
  assert.equal(store._regions.get(REG_TOKEN).patches.length, 1);

  const carolCatchup = store.buildReconnectCatchupEnvelope({
    peerId: PEER_CAROL,
    passportId: PASS_CAROL,
    clientRevisions: { [REG_TOKEN]: 0 },
  });
  assert.equal(carolCatchup.checkpoints.length, 0);
  assert.equal(carolCatchup.refusedRegions[0].reason, 'unsafe_checkpoint_projection');
  assert.equal(carolCatchup.refusedRegions[0].cause, 'indirect_identity_in_checkpoint');
  assertNoLeak(carolCatchup, [PASS_NODIGITS, ACTOR_ALICE], 'evicted indirect checkpoint refusal');

  // 2. Public op embedding profileId in payload or passportId in sensitive key / entityId.
  const store2 = new RegionDeltaStore({ worldId: WORLD_A });
  store2.subscribePeer({ peerId: PEER_CAROL, passportId: PASS_CAROL, regionKey: REG_KEY });
  store2.appendOperation(REG_KEY, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_1',
    gameSeconds: 1,
    payload: { note: `seller=${PROF_ALICE}` },
  });
  const f2 = store2.buildDeltaSyncFrameForPeer(PEER_CAROL);
  assert.equal(f2.regionPatches.length, 0);
  assert.equal(f2.refusedRegions[0].cause, 'hashed_identity_in_payload');
  assertNoLeak(f2, [PROF_ALICE], 'embedded profileId refusal');

  // 2b. Restricted op with actorId in entityId (no passportId embedded): co-participant Bob allowed, bystander Carol refused.
  const store2b = new RegionDeltaStore({ worldId: WORLD_A });
  store2b.subscribePeer({ peerId: PEER_BOB, passportId: PASS_BOB, regionKey: REG_KEY });
  store2b.subscribePeer({ peerId: PEER_CAROL, passportId: PASS_CAROL, regionKey: REG_KEY });
  store2b.appendOperation(REG_KEY, {
    kind: 'encounter.revealed',
    entityId: `enc_${ACTOR_ALICE}`,
    actorId: ACTOR_ALICE,
    passportId: PASS_ALICE,
    participantPassportIds: [PASS_ALICE, PASS_BOB],
    redactedForNonParticipants: true,
    gameSeconds: 5,
    payload: { clue: 'shared_with_bob' },
  });
  const bob2b = store2b.buildDeltaSyncFrameForPeer(PEER_BOB);
  assert.equal(bob2b.regionPatches.length, 1);
  assert.equal('passportId' in bob2b.regionPatches[0].operations[0], false);
  assert.equal(bob2b.regionPatches[0].operations[0].payload.clue, 'shared_with_bob');
  const carol2b = store2b.buildDeltaSyncFrameForPeer(PEER_CAROL);
  assert.equal(carol2b.regionPatches.length, 0);
  assert.equal(carol2b.refusedRegions[0].cause, 'indirect_identity_in_operation');
  assertNoLeak(carol2b, [PASS_ALICE, ACTOR_ALICE, 'shared_with_bob'], 'carol actor-embedded restricted');

  // 2c. maxFrameBytes stops before an unsafe patch without prematurely reporting a refusal.
  const store2c = new RegionDeltaStore({ worldId: WORLD_A });
  store2c.subscribePeer({ peerId: PEER_CAROL, passportId: PASS_CAROL, regionKey: REG_KEY });
  store2c.appendOperation(REG_KEY, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_big',
    gameSeconds: 1,
    payload: { summary: 'x'.repeat(600) },
  });
  store2c.appendOperation(REG_KEY, {
    kind: 'quest.branch.resolved',
    entityId: 'relief_legacy_2c',
    passportId: PASS_ALICE,
    gameSeconds: 2,
    payload: { quantity: 1 },
  });
  const budgeted = store2c.buildDeltaSyncFrameForPeer(PEER_CAROL, {
    maxFrameBytes: 512,
    autoAdvanceAck: true,
  });
  assert.equal(budgeted.regionPatches.length, 1);
  assert.equal('refusedRegions' in budgeted, false);
  const nextAfterBudget = store2c.buildDeltaSyncFrameForPeer(PEER_CAROL, { autoAdvanceAck: true });
  assert.equal(nextAfterBudget.regionPatches.length, 0);
  assert.equal(nextAfterBudget.refusedRegions[0].cause, 'hashed_passport_attribution');
  assertNoLeak(nextAfterBudget, [PASS_ALICE], 'after-budget refusal');

  // 3. Place-then-remove bypass: unsafe intermediate placement dropped by plot.object.removed allows safe checkpoint.
  const store3 = new RegionDeltaStore({ worldId: WORLD_A, maxPatchesPerRegion: 10, nowMs: () => clockMs });
  store3.appendOperations(REG_KEY, [
    {
      kind: 'plot.object.placed',
      entityId: 'temp_banner',
      passportId: PASS_ALICE,
      gameSeconds: 1,
      payload: { assetId: 'banner_01' },
    },
    {
      kind: 'plot.object.removed',
      entityId: 'temp_banner',
      gameSeconds: 2,
      payload: {},
    },
  ]);
  const bypassCatchup = store3.buildReconnectCatchupEnvelope({
    peerId: PEER_CAROL,
    passportId: PASS_CAROL,
    clientRevisions: { [REG_TOKEN]: 0 },
  });
  assert.equal(bypassCatchup.mode, 'checkpoint_plus_deltas');
  assert.equal(bypassCatchup.checkpoints.length, 1);
  assert.equal('refusedRegions' in bypassCatchup, false);
  assertNoLeak(bypassCatchup, [PASS_ALICE], 'bypass checkpoint');
  const verifier = new RegionCheckpointManager({ worldId: WORLD_A });
  assert.equal(
    verifier.restoreAndVerifyRegionState({
      checkpoint: bypassCatchup.checkpoints[0],
      regionKey: REG_KEY,
    }).stateHash,
    store3.getRegionSnapshot(REG_KEY).stateHash
  );

  // 4. Mid-batch slicing skips already-acked unsafe rev 1 and delivers safe rev 2 -> 3.
  const store4 = new RegionDeltaStore({ worldId: WORLD_A });
  store4.appendOperations(REG_KEY, [
    { kind: 'quest.branch.resolved', entityId: 'legacy_q', passportId: PASS_ALICE, gameSeconds: 1, payload: { v: 1 } },
    { kind: 'world.flag.set', entityId: 'safe_flag', passportId: PASS_ALICE, gameSeconds: 2, payload: { value: true } },
  ]);
  store4.subscribePeer({ peerId: PEER_BOB, passportId: PASS_BOB, regionKey: REG_KEY, lastAckedRevision: 0 });
  store4.subscribePeer({ peerId: PEER_CAROL, passportId: PASS_CAROL, regionKey: REG_KEY, lastAckedRevision: 1 });
  const bobBlocked = store4.buildDeltaSyncFrameForPeer(PEER_BOB);
  assert.equal(bobBlocked.regionPatches.length, 0);
  assert.equal(bobBlocked.refusedRegions[0].opRevision, 1);
  const carolSliced = store4.buildDeltaSyncFrameForPeer(PEER_CAROL);
  assert.equal(carolSliced.regionPatches.length, 1);
  assert.equal(carolSliced.regionPatches[0].fromRevision, 1);
  assert.equal(carolSliced.regionPatches[0].toRevision, 2);
  assert.equal('passportId' in carolSliced.regionPatches[0].operations[0], false);
  assertNoLeak(carolSliced, [PASS_ALICE], 'mid-batch sliced frame');

  // 5. Failed prepareOperations/commit does not leak observedPassportIds into the region.
  const store5 = new RegionDeltaStore({ worldId: WORLD_A });
  const badPrep = store5.prepareOperation(REG_KEY, {
    kind: 'custom.unregistered_kind',
    entityId: 'x',
    passportId: PASS_ALICE,
    gameSeconds: 1,
    payload: {},
  });
  assert.equal(badPrep.ok, false);
  assert.equal(store5._regions.size, 0);
});

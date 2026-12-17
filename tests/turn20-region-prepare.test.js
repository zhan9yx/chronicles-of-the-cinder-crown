/**
 * @file tests/turn20-region-prepare.test.js
 * Turn 20 WP-20B verification suite:
 * 1. RegionSubscriptionManager.prepareOperation two-phase staging, isolation before commit,
 *    legacy recordOperation routing, and full lifecycle state machine.
 * 2. Strict synchronous-atomic external store contract (rejecting async/Promises/thenables,
 *    throws, null/falsy/invalid returns, non-atomic flags, unknown extensions, and re-entrancy)
 *    while preserving valid synchronous RegionDeltaPatch and recordPatch compatibility.
 * 3. Built-in RegionDeltaStore single-region staging, checkpoint-failure rollback, visibility
 *    and history isolation, and zero full-store snapshotting.
 * 4. Reference exemplar parity: after a rejected external write, a subsequent valid write
 *    yields identical opId, sequence, digest, and cold-reconnect state as an untouched twin.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createActorId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import {
  RegionDeltaStore,
} from '../src/world/regions/RegionDeltaStore.js';
import {
  RegionCheckpointManager,
  formatRegionKeyToken,
} from '../src/world/regions/RegionCheckpointManager.js';
import {
  RegionSubscriptionManager,
  formatRegionKey,
} from '../src/network/RegionSubscriptionManager.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';

const WORLD_A = createWorldId({ seed: 'turn20-wp20b-world-a', createdAtMs: 1765800000000 });
const WORLD_B = createWorldId({ seed: 'turn20-wp20b-world-b', createdAtMs: 1765800001000 });
const ACTOR_A = createActorId({ deterministicSeed: 'turn20-wp20b-actor-a' });
const PASS_A = createPassportId({ deterministicSeed: 'turn20-wp20b-pass-a' });
const PASS_B = createPassportId({ deterministicSeed: 'turn20-wp20b-pass-b' });
const PEER_A = createPeerId({ deterministicSeed: 'turn20-wp20b-peer-a' });
const PEER_B = createPeerId({ deterministicSeed: 'turn20-wp20b-peer-b' });

function makeRegion(regionId = 'market_square', domainId = 0, floorId = 0, worldId = WORLD_A) {
  return { worldId, domainId, floorId, regionId };
}

function snapshotManagerState(mgr, regionKey) {
  const token = formatRegionKey(regionKey, mgr.worldId);
  const bucket = mgr._regions.get(token) || null;
  return {
    regionCount: mgr._regions.size,
    opCounter: mgr._opCounter,
    checkpointCounter: mgr._checkpointCounter,
    busy: mgr._busy,
    hasBucket: bucket !== null,
    snapshot: mgr.getRegionStateSnapshot(regionKey),
    pendingOps: bucket ? structuredClone(bucket.pendingOps) : null,
    pendingBaseRevision: bucket ? bucket.pendingBaseRevision : null,
    pendingBaseHash: bucket ? bucket.pendingBaseHash : null,
    patchLog: bucket ? structuredClone(bucket.patchLog) : null,
    retainedBytes: bucket ? bucket.retainedBytes : null,
    latestCheckpoint: bucket ? structuredClone(bucket.latestCheckpoint) : null,
    realmMeta: bucket ? structuredClone(bucket.realmMeta) : null,
  };
}

function snapshotStoreState(store, regionKey) {
  const token = formatRegionKeyToken(regionKey);
  const entry = store._regions.get(token) || null;
  return {
    regionCount: store._regions.size,
    worldRevision: store.currentWorldRevision,
    nextOpSeq: store._nextOpSeq,
    busy: store._busy,
    snapshot: store.getRegionSnapshot(regionKey),
    revisionHashHistory: entry ? Array.from(entry.revisionHashHistory.entries()) : null,
    visibilityCount: entry
      ? entry.patches.map((rec) => rec.opVisibilityByOpId.size)
      : null,
    checkpoints: store.checkpointManager.listCheckpoints(regionKey),
  };
}

function makeNullTransport(peerId) {
  return {
    localPeerId: peerId,
    impairment: {},
    state: 'HANDSHAKING',
    onMessage() {
      return () => {};
    },
    onTransportReconnected() {
      return () => {};
    },
    notifySessionPhase(next) {
      this.state = next;
    },
    getMetrics() {
      return {};
    },
    send() {
      return 1;
    },
  };
}

test('prepareOperation stages without exposing sequence numbers or mutating state, isolates caller mutations, and routes recordOperation', () => {
  const store = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 10000 });
  const mgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: store });
  const regionKey = makeRegion('harbor_dock');

  const inputKey = { ...regionKey };
  const inputSpec = {
    kind: 'container.mutated',
    entityId: 'crate_01',
    actorId: ACTOR_A,
    passportId: PASS_A,
    gameSeconds: 42,
    payload: { action: 'pickup', count: 3, nested: { item: 'copper_ore' } },
  };

  const beforeMgr = snapshotManagerState(mgr, regionKey);
  const beforeStore = snapshotStoreState(store, regionKey);

  const prepared = mgr.prepareOperation(inputKey, inputSpec);
  assert.equal(Object.isFrozen(prepared), true);
  assert.deepEqual(Object.keys(prepared).sort(), ['cancel', 'commit', 'ok']);
  assert.equal(prepared.ok, true);
  assert.equal(typeof prepared.commit, 'function');
  assert.equal(typeof prepared.cancel, 'function');

  // Zero bucket creation, zero counter increment, zero store mutation, zero pending patch while staged.
  assert.deepEqual(snapshotManagerState(mgr, regionKey), beforeMgr);
  assert.deepEqual(snapshotStoreState(store, regionKey), beforeStore);
  assert.deepEqual(mgr.flushPendingPatches(), []);
  assert.deepEqual(mgr.exportRevisionIndex().entries, {});

  // Mutating caller objects after prepareOperation cannot alter the staged payload or key.
  inputKey.regionId = 'tampered_region';
  inputSpec.kind = 'plot.object.removed';
  inputSpec.entityId = 'tampered_entity';
  inputSpec.payload.count = 999;
  inputSpec.payload.nested.item = 'tampered';

  const committed = prepared.commit();
  assert.equal(committed.ok, undefined);
  assert.equal(committed.kind, 'container.mutated');
  assert.equal(committed.entityId, 'crate_01');
  assert.equal(committed.revision, 1);
  assert.equal(committed.payload.count, 3);
  assert.equal(committed.payload.nested.item, 'copper_ore');
  assert.equal(mgr.getRegionStateSnapshot(makeRegion('tampered_region')), null);
  assert.equal(mgr._opCounter, 1);
  assert.equal(store.getRegionSnapshot(regionKey).revision, 1);

  // Mutating returned operation cannot mutate internal bucket state or idempotent double-commit result.
  committed.payload.count = 12345;
  committed.payload.nested.item = 'mutated_return';
  const snap = mgr.getRegionStateSnapshot(regionKey);
  assert.equal(snap.entities.crate_01.payload.count, 3);
  assert.equal(mgr._regions.get(formatRegionKey(regionKey, WORLD_A)).pendingOps[0].payload.count, 3);
  const committedAgain = prepared.commit();
  assert.equal(committedAgain.opId, committed.opId);
  assert.equal(committedAgain.revision, 1);
  assert.equal(committedAgain.payload.count, 3);
  assert.equal(committedAgain.payload.nested.item, 'copper_ore');

  // Verify recordOperation itself routes through prepareOperation.
  const origPrepare = mgr.prepareOperation.bind(mgr);
  let prepareCalls = 0;
  mgr.prepareOperation = (rk, spec) => {
    prepareCalls += 1;
    return origPrepare(rk, spec);
  };
  const viaLegacy = mgr.recordOperation(regionKey, {
    kind: 'crop.harvested',
    entityId: 'wheat_01',
    gameSeconds: 50,
    payload: { count: 2 },
  });
  assert.equal(prepareCalls, 1);
  assert.ok(viaLegacy);
  assert.equal(viaLegacy.revision, 2);

  // Legacy recordOperation returns null on prepare rejection.
  assert.equal(mgr.recordOperation(regionKey, { kind: 'custom.unregistered', entityId: 'x' }), null);
  assert.equal(prepareCalls, 2);

  // Legacy recordOperation returns null when commit rejects.
  mgr.prepareOperation = () => Object.freeze({
    ok: true,
    commit: () => Object.freeze({ ok: false, reason: 'forced_commit_reject' }),
    cancel: () => Object.freeze({ ok: true, cancelled: true }),
  });
  assert.equal(
    mgr.recordOperation(regionKey, { kind: 'crop.harvested', entityId: 'wheat_02', gameSeconds: 55, payload: {} }),
    null
  );
});

test('prepareOperation handle enforces idempotent commit, cancel-then-commit, commit-then-cancel, and terminal rejection', () => {
  const regionKey = makeRegion('bakery_lane');
  let extPrepareCalls = 0;
  let extCommitCalls = 0;
  let extCancelCalls = 0;
  let failNextCommit = false;

  const twoPhaseStore = {
    prepareOperation(rk, op) {
      extPrepareCalls += 1;
      let done = false;
      return {
        ok: true,
        commit() {
          extCommitCalls += 1;
          if (done) return { ok: false, reason: 'duplicate_ext_commit' };
          done = true;
          if (failNextCommit) return { ok: false, reason: 'ext_commit_denied' };
          return { ok: true, regionKey: rk, opId: op.opId };
        },
        cancel() {
          extCancelCalls += 1;
          done = true;
          return { ok: true };
        },
      };
    },
  };

  const mgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: twoPhaseStore });

  // 1. Cancel-then-commit and double cancel.
  const pCancel = mgr.prepareOperation(regionKey, {
    kind: 'crop.harvested',
    entityId: 'herb_01',
    gameSeconds: 10,
    payload: { count: 1 },
  });
  assert.equal(pCancel.ok, true);
  assert.equal(extPrepareCalls, 1);
  assert.deepEqual(pCancel.cancel(), { ok: true, cancelled: true });
  assert.equal(extCancelCalls, 1);
  assert.deepEqual(pCancel.cancel(), { ok: true, cancelled: true });
  assert.equal(extCancelCalls, 1);
  assert.deepEqual(pCancel.commit(), { ok: false, reason: 'already_cancelled' });
  assert.equal(extCommitCalls, 0);
  assert.equal(mgr._regions.size, 0);
  assert.equal(mgr._opCounter, 0);

  // 2. Commit, double commit (even after another op advances revision), and commit-then-cancel.
  const pOk = mgr.prepareOperation(regionKey, {
    kind: 'crop.harvested',
    entityId: 'herb_02',
    gameSeconds: 12,
    payload: { count: 2 },
  });
  assert.equal(pOk.ok, true);
  const op1 = pOk.commit();
  assert.equal(op1.revision, 1);
  assert.equal(extCommitCalls, 1);

  const op2 = mgr.recordOperation(regionKey, {
    kind: 'crop.harvested',
    entityId: 'herb_03',
    gameSeconds: 15,
    payload: { count: 3 },
  });
  assert.equal(op2.revision, 2);
  assert.equal(extCommitCalls, 2);

  // Repeating pOk.commit() after op2 still returns op1 idempotently without writing again.
  const op1Repeat = pOk.commit();
  assert.deepEqual(op1Repeat, op1);
  assert.equal(extCommitCalls, 2);
  assert.equal(mgr._opCounter, 2);
  assert.equal(mgr.getRegionStateSnapshot(regionKey).revision, 2);

  // Cancelling after commit is rejected and leaves state intact.
  const cancelAfterCommit = pOk.cancel();
  assert.deepEqual(cancelAfterCommit, { ok: false, reason: 'already_committed' });
  assert.equal(extCancelCalls, 1);
  assert.equal(mgr.getRegionStateSnapshot(regionKey).revision, 2);

  // 3. Rejected commit is terminal (no retry on double commit, cancel returns already_rejected).
  failNextCommit = true;
  const pFail = mgr.prepareOperation(regionKey, {
    kind: 'crop.harvested',
    entityId: 'herb_04',
    gameSeconds: 18,
    payload: { count: 4 },
  });
  assert.equal(pFail.ok, true);
  assert.deepEqual(pFail.commit(), { ok: false, reason: 'ext_commit_denied' });
  assert.equal(extCommitCalls, 3);
  failNextCommit = false;
  assert.deepEqual(pFail.commit(), { ok: false, reason: 'ext_commit_denied' });
  assert.equal(extCommitCalls, 3);
  assert.deepEqual(pFail.cancel(), { ok: false, reason: 'already_rejected' });
  assert.equal(mgr._opCounter, 2);
  assert.equal(mgr.getRegionStateSnapshot(regionKey).revision, 2);
});

test('reference exemplar: rejected external pickup writes leave exact sequence, digest, and cold-reconnect parity with untouched twin', () => {
  const regionKey = makeRegion('frontier_camp');
  const otherKey = makeRegion('distant_ridge');
  const mgrToken = formatRegionKey(regionKey, WORLD_A);
  const storeToken = formatRegionKeyToken(regionKey);

  let mode = 'delegate';
  let thenGetterHits = 0;
  const storeA = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 20000 });
  const storeB = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 20000 });

  const makeThenGetterObject = () => {
    const obj = { ok: true };
    Object.defineProperty(obj, 'then', {
      enumerable: true,
      get() {
        thenGetterHits += 1;
        return () => {};
      },
    });
    return obj;
  };

  const makeOkGetterObject = () => {
    const obj = {};
    Object.defineProperty(obj, 'ok', {
      enumerable: true,
      get() {
        thenGetterHits += 1;
        return true;
      },
    });
    return obj;
  };

  const wrappedStoreA = {
    appendOperation(rk, op) {
      switch (mode) {
        case 'ok_false_reason':
          return { ok: false, reason: 'disk_full' };
        case 'ok_false':
          return { ok: false };
        case 'throw':
          throw new Error('storage_io_error');
        case 'null':
          return null;
        case 'undefined':
          return undefined;
        case 'false':
          return false;
        case 'true':
          return true;
        case 'number':
          return 1;
        case 'string':
          return 'ok';
        case 'array':
          return [];
        case 'empty_obj':
          return {};
        case 'unknown_obj':
          return { status: 'queued' };
        case 'ok_string':
          return { ok: 'yes' };
        case 'ok_number':
          return { ok: 1 };
        case 'ok_applied_false':
          return { ok: true, applied: false };
        case 'ok_committed_false':
          return { ok: true, committed: false };
        case 'ok_wrong_op_id':
          return { ok: true, opId: 'rop_wrong' };
        case 'ok_wrong_region':
          return { ok: true, regionKey: otherKey };
        case 'ok_bad_revision':
          return { ok: true, revision: 0 };
        case 'ok_getter':
          return makeOkGetterObject();
        case 'promise_resolve':
          return Promise.resolve({ ok: true });
        case 'promise_reject':
          return Promise.reject(new Error('async_rejected'));
        case 'thenable_ok':
          return { ok: true, then(resolve) { resolve({ ok: true }); } };
        case 'then_getter':
          return makeThenGetterObject();
        case 'non_plain_date':
          return new Date();
        case 'patch_wrong_region':
          return {
            ...otherKey,
            epoch: 0,
            fromRevision: 0,
            toRevision: 1,
            baseHash: '',
            resultHash: 'rhash_v1_abc',
            operations: [{ opId: op.opId }],
          };
        case 'patch_empty_ops':
          return {
            ...rk,
            epoch: 0,
            fromRevision: 0,
            toRevision: 0,
            baseHash: '',
            resultHash: 'rhash_v1_abc',
            operations: [],
          };
        case 'patch_bad_rev_span':
          return {
            ...rk,
            epoch: 0,
            fromRevision: 0,
            toRevision: 2,
            baseHash: '',
            resultHash: 'rhash_v1_abc',
            operations: [{ opId: op.opId }],
          };
        case 'patch_missing_hash':
          return {
            ...rk,
            epoch: 0,
            fromRevision: 0,
            toRevision: 1,
            baseHash: '',
            resultHash: '',
            operations: [{ opId: op.opId }],
          };
        case 'patch_wrong_op_id':
          return {
            ...rk,
            epoch: 0,
            fromRevision: 0,
            toRevision: 1,
            baseHash: '',
            resultHash: 'rhash_v1_abc',
            operations: [{ opId: 'rop_other' }],
          };
        default:
          return storeA.appendOperation(rk, op);
      }
    },
  };

  const mgrA = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: wrappedStoreA });
  const mgrB = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: storeB });

  const seedOp = {
    kind: 'container.mutated',
    entityId: 'drop_lantern_01',
    actorId: ACTOR_A,
    gameSeconds: 100,
    payload: { action: 'loot_spawned', itemId: 'brass_lantern', quantity: 1 },
  };
  assert.ok(mgrA.recordOperation(regionKey, seedOp));
  assert.ok(mgrB.recordOperation(regionKey, seedOp));
  mgrA.setPeerActiveRegion(PEER_A, regionKey, { passportId: PASS_A, nowMs: 20000 });
  mgrB.setPeerActiveRegion(PEER_A, regionKey, { passportId: PASS_A, nowMs: 20000 });

  const baselineMgr = snapshotManagerState(mgrB, regionKey);
  const baselineStore = snapshotStoreState(storeB, regionKey);

  const rejectedModes = [
    ['ok_false_reason', 'disk_full'],
    ['ok_false', 'external_store_rejected'],
    ['throw', 'external_store_error'],
    ['null', 'external_store_invalid_result'],
    ['undefined', 'external_store_invalid_result'],
    ['false', 'external_store_invalid_result'],
    ['true', 'external_store_invalid_result'],
    ['number', 'external_store_invalid_result'],
    ['string', 'external_store_invalid_result'],
    ['array', 'external_store_invalid_result'],
    ['empty_obj', 'external_store_invalid_result'],
    ['unknown_obj', 'external_store_invalid_result'],
    ['ok_string', 'external_store_invalid_result'],
    ['ok_number', 'external_store_invalid_result'],
    ['ok_applied_false', 'external_store_rejected'],
    ['ok_committed_false', 'external_store_rejected'],
    ['ok_wrong_op_id', 'external_store_invalid_result'],
    ['ok_wrong_region', 'external_store_invalid_result'],
    ['ok_bad_revision', 'external_store_invalid_result'],
    ['ok_getter', 'external_store_invalid_result'],
    ['promise_resolve', 'external_store_async_unsupported'],
    ['promise_reject', 'external_store_async_unsupported'],
    ['thenable_ok', 'external_store_async_unsupported'],
    ['then_getter', 'external_store_async_unsupported'],
    ['non_plain_date', 'external_store_invalid_result'],
    ['patch_wrong_region', 'external_store_invalid_result'],
    ['patch_empty_ops', 'external_store_invalid_result'],
    ['patch_bad_rev_span', 'external_store_invalid_result'],
    ['patch_missing_hash', 'external_store_invalid_result'],
    ['patch_wrong_op_id', 'external_store_invalid_result'],
  ];

  const pickupSpec = {
    kind: 'container.mutated',
    entityId: 'drop_lantern_01',
    actorId: ACTOR_A,
    gameSeconds: 105,
    payload: { action: 'loot_claimed', claimedByActorId: ACTOR_A },
  };

  for (const [m, expectedReason] of rejectedModes) {
    mode = m;
    const prep = mgrA.prepareOperation(regionKey, pickupSpec);
    assert.equal(prep.ok, true, `prepare failed for mode ${m}`);
    const res = prep.commit();
    assert.equal(res.ok, false, `commit unexpectedly succeeded for mode ${m}`);
    assert.equal(res.reason, expectedReason, `unexpected reason for mode ${m}`);
    assert.deepEqual(snapshotManagerState(mgrA, regionKey), baselineMgr, `mgr drifted on mode ${m}`);
    assert.deepEqual(snapshotStoreState(storeA, regionKey), baselineStore, `store drifted on mode ${m}`);
  }
  assert.equal(thenGetterHits, 0);

  // Now commit a valid follow-up write on both mgrA and untouched mgrB.
  mode = 'delegate';
  const nextSpec = {
    kind: 'world.flag.set',
    entityId: 'camp_watchfire_lit',
    actorId: ACTOR_A,
    gameSeconds: 110,
    payload: { value: true },
  };
  const opA = mgrA.recordOperation(regionKey, nextSpec);
  const opB = mgrB.recordOperation(regionKey, nextSpec);
  assert.deepEqual(opA, opB);
  assert.deepEqual(snapshotManagerState(mgrA, regionKey), snapshotManagerState(mgrB, regionKey));
  assert.deepEqual(snapshotStoreState(storeA, regionKey), snapshotStoreState(storeB, regionKey));

  // Cold-reconnect catch-up envelopes and client replica replay match identically.
  const envA = mgrA.buildReconnectCatchupEnvelope({
    peerId: PEER_A,
    passportId: PASS_A,
    requestedFromRevisions: { [mgrToken]: 0 },
    currentWorldRevision: 2,
    nowMs: 30000,
  });
  const envB = mgrB.buildReconnectCatchupEnvelope({
    peerId: PEER_A,
    passportId: PASS_A,
    requestedFromRevisions: { [mgrToken]: 0 },
    currentWorldRevision: 2,
    nowMs: 30000,
  });
  assert.deepEqual(envA, envB);

  const replicaA = new RegionSubscriptionManager({ worldId: WORLD_A });
  const replicaB = new RegionSubscriptionManager({ worldId: WORLD_A });
  replicaA.applyClientRegionReplication({ checkpoints: envA.checkpoints, patches: envA.trailingPatches });
  replicaB.applyClientRegionReplication({ checkpoints: envB.checkpoints, patches: envB.trailingPatches });
  assert.deepEqual(replicaA.getRegionStateSnapshot(regionKey), replicaB.getRegionStateSnapshot(regionKey));

  const storeEnvA = storeA.buildReconnectCatchupEnvelope({
    peerId: PEER_A,
    passportId: PASS_A,
    clientRevisions: { [storeToken]: 0 },
    serverTimestampMs: 30000,
  });
  const storeEnvB = storeB.buildReconnectCatchupEnvelope({
    peerId: PEER_A,
    passportId: PASS_A,
    clientRevisions: { [storeToken]: 0 },
    serverTimestampMs: 30000,
  });
  assert.deepEqual(storeEnvA, storeEnvB);
});

test('external store contract accepts legacy sync patch/sink/prototype stores and rejects unknown, async, or non-atomic extensions before commit', () => {
  const regionKey = makeRegion('mill_road');
  const spec = { kind: 'crop.harvested', entityId: 'oat_01', gameSeconds: 5, payload: { count: 1 } };

  let invokeHits = 0;
  const accessorStore = {};
  Object.defineProperty(accessorStore, 'appendOperation', {
    enumerable: true,
    get() {
      invokeHits += 1;
      return () => ({ ok: true });
    },
  });

  const rejectedStores = [
    ['string', 'bad', 'invalid_external_store'],
    ['number', 42, 'invalid_external_store'],
    ['boolean_true', true, 'invalid_external_store'],
    ['boolean_false', false, 'invalid_external_store'],
    ['array', [], 'invalid_external_store'],
    ['empty_object', {}, 'external_store_unsupported'],
    ['unknown_method', { putDelta() { invokeHits += 1; return true; } }, 'external_store_unsupported'],
    ['plural_only', { appendOperations() { invokeHits += 1; return true; } }, 'external_store_unsupported'],
    ['dispose_only', { dispose() {} }, 'external_store_unsupported'],
    ['async_append', { async appendOperation() { invokeHits += 1; return { ok: true }; } }, 'external_store_async_unsupported'],
    ['async_prepare', { async prepareOperation() { invokeHits += 1; return { ok: true }; } }, 'external_store_async_unsupported'],
    ['async_record_patch', { async recordPatch() { invokeHits += 1; } }, 'external_store_async_unsupported'],
    ['async_record_patch_with_append', { appendOperation() { return { ok: true }; }, async recordPatch() {} }, 'external_store_async_unsupported'],
    ['generator_append', { *appendOperation() { invokeHits += 1; yield { ok: true }; } }, 'external_store_async_unsupported'],
    ['non_fn_append', { appendOperation: 123 }, 'external_store_unsupported'],
    ['non_fn_prepare', { prepareOperation: 'yes' }, 'external_store_unsupported'],
    ['non_fn_record_patch', { recordPatch: {} }, 'external_store_unsupported'],
    ['accessor_append', accessorStore, 'external_store_unsupported'],
    ['atomic_false', { atomic: false, appendOperation() { invokeHits += 1; return { ok: true }; } }, 'external_store_unsupported'],
    ['sync_false', { synchronous: false, appendOperation() { invokeHits += 1; return { ok: true }; } }, 'external_store_unsupported'],
    ['syncAtomic_false', { syncAtomic: false, appendOperation() { invokeHits += 1; return { ok: true }; } }, 'external_store_unsupported'],
    ['rollback_false', { supportsAtomicRollback: false, appendOperation() { invokeHits += 1; return { ok: true }; } }, 'external_store_unsupported'],
    ['async_flag', { async: true, appendOperation() { invokeHits += 1; return { ok: true }; } }, 'external_store_async_unsupported'],
    ['isAsync_flag', { isAsync: true, appendOperation() { invokeHits += 1; return { ok: true }; } }, 'external_store_async_unsupported'],
    ['thenable_store', { then() {}, appendOperation() { invokeHits += 1; return { ok: true }; } }, 'external_store_async_unsupported'],
    ['proxy_throws', new Proxy({}, { getOwnPropertyDescriptor() { throw new Error('proxy_boom'); } }), 'external_store_error'],
  ];

  for (const [label, store, expectedReason] of rejectedStores) {
    const mgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: store });
    const prep = mgr.prepareOperation(regionKey, spec);
    assert.deepEqual(prep, { ok: false, reason: expectedReason }, `case ${label}`);
    assert.equal(mgr._regions.size, 0, `bucket created for ${label}`);
    assert.equal(mgr._opCounter, 0, `counter mutated for ${label}`);
  }
  assert.equal(invokeHits, 0);

  // Two-phase prepareOperation invalid handle variants (including cleanup cancel on async commit).
  let cleanupCancelled = 0;
  const badPrepareStores = [
    ['prep_promise_resolve', { prepareOperation: () => Promise.resolve({ ok: true, commit: () => ({ ok: true }), cancel: () => {} }) }, 'external_store_async_unsupported'],
    ['prep_promise_reject', { prepareOperation: () => Promise.reject(new Error('nope')) }, 'external_store_async_unsupported'],
    ['prep_throws', { prepareOperation: () => { throw new Error('boom'); } }, 'external_store_error'],
    ['prep_null', { prepareOperation: () => null }, 'external_store_invalid_result'],
    ['prep_empty', { prepareOperation: () => ({}) }, 'external_store_invalid_result'],
    ['prep_ok_false', { prepareOperation: () => ({ ok: false, reason: 'locked' }) }, 'locked'],
    ['prep_missing_cancel', { prepareOperation: () => ({ ok: true, commit: () => ({ ok: true }) }) }, 'external_store_invalid_result'],
    ['prep_missing_commit', { prepareOperation: () => ({ ok: true, cancel: () => { cleanupCancelled += 1; } }) }, 'external_store_invalid_result'],
    ['prep_async_commit', { prepareOperation: () => ({ ok: true, commit: async () => ({ ok: true }), cancel: () => { cleanupCancelled += 1; } }) }, 'external_store_async_unsupported'],
    ['prep_async_cancel', { prepareOperation: () => ({ ok: true, commit: () => ({ ok: true }), cancel: async () => {} }) }, 'external_store_async_unsupported'],
    ['prep_thenable_handle', { prepareOperation: () => ({ ok: true, commit: () => ({ ok: true }), cancel: () => {}, then() {} }) }, 'external_store_async_unsupported'],
  ];

  for (const [label, store, expectedReason] of badPrepareStores) {
    const mgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: store });
    const prep = mgr.prepareOperation(regionKey, spec);
    assert.deepEqual(prep, { ok: false, reason: expectedReason }, `case ${label}`);
    assert.equal(mgr._regions.size, 0);
    assert.equal(mgr._opCounter, 0);
  }
  assert.equal(cleanupCancelled, 2);

  // Valid legacy recordPatch-only sink (matches W8-B6-05 shape).
  const recordedPatches = [];
  const sinkMgr = new RegionSubscriptionManager({
    worldId: WORLD_A,
    externalRegionDeltaStore: {
      recordPatch(patch) {
        recordedPatches.push(patch);
      },
      dispose() {},
    },
  });
  assert.ok(sinkMgr.recordOperation(regionKey, spec));
  sinkMgr.flushPendingPatches();
  assert.equal(recordedPatches.length, 1);

  // Valid class-instance store with prototype appendOperation.
  class ProtoSyncStore {
    appendOperation(rk, op) {
      return { ok: true, regionKey: rk, opId: op.opId };
    }
  }
  const protoMgr = new RegionSubscriptionManager({
    worldId: WORLD_A,
    externalRegionDeltaStore: new ProtoSyncStore(),
  });
  assert.ok(protoMgr.recordOperation(regionKey, spec));

  // Pre-populated real RegionDeltaStore (revision 2 while manager starts at revision 0).
  const prePopStore = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 5000 });
  prePopStore.appendOperation(regionKey, { kind: 'world.flag.set', entityId: 'flag_a', gameSeconds: 1, payload: { value: true } });
  prePopStore.appendOperation(regionKey, { kind: 'world.flag.set', entityId: 'flag_b', gameSeconds: 2, payload: { value: true } });
  const prePopMgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: prePopStore });
  const prePopOp = prePopMgr.recordOperation(regionKey, spec);
  assert.equal(prePopOp.revision, 1);
  assert.equal(prePopStore.getRegionSnapshot(regionKey).revision, 3);

  // Monkey-patched appendOperation on RegionDeltaStore is NOT bypassed.
  const patchedStore = new RegionDeltaStore({ worldId: WORLD_A });
  patchedStore.appendOperation = () => Promise.resolve({ ok: true });
  const patchedMgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: patchedStore });
  const patchedPrep = patchedMgr.prepareOperation(regionKey, spec);
  assert.equal(patchedPrep.ok, true);
  assert.deepEqual(patchedPrep.commit(), { ok: false, reason: 'external_store_async_unsupported' });
  assert.equal(patchedMgr._regions.size, 0);
  assert.equal(patchedStore.getRegionSnapshot(regionKey), null);

  // Swapping externalRegionDeltaStore or mutating its hook to async between prepare and commit rejects cleanly.
  const mutableStore = { appendOperation: () => ({ ok: true }) };
  const swapMgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: mutableStore });
  const pSwap = swapMgr.prepareOperation(regionKey, spec);
  assert.equal(pSwap.ok, true);
  swapMgr.externalRegionDeltaStore = { appendOperation: () => ({ ok: true }) };
  assert.deepEqual(pSwap.commit(), { ok: false, reason: 'stale_external_store' });

  const mutateMgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: mutableStore });
  const pMut = mutateMgr.prepareOperation(regionKey, spec);
  assert.equal(pMut.ok, true);
  mutableStore.appendOperation = async () => ({ ok: true });
  assert.deepEqual(pMut.commit(), { ok: false, reason: 'external_store_async_unsupported' });
  assert.equal(mutateMgr._regions.size, 0);
});

test('concurrent base revision drift rejects stale handle while independent regions, realmMeta, and flushes commit cleanly', () => {
  const regionA = makeRegion('north_gate');
  const regionB = makeRegion('south_gate');

  // 1. Overlapping prepares on the same region: first wins, second rejects as stale and cancels ext handle.
  const store = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 40000 });
  const mgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: store });
  const twinStore = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 40000 });
  const twinMgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: twinStore });

  const p1 = mgr.prepareOperation(regionA, { kind: 'crop.harvested', entityId: 'a1', gameSeconds: 1, payload: { count: 1 } });
  const p2 = mgr.prepareOperation(regionA, { kind: 'crop.harvested', entityId: 'a2', gameSeconds: 2, payload: { count: 2 } });
  assert.equal(p1.ok, true);
  assert.equal(p2.ok, true);

  const op1 = p1.commit();
  assert.equal(op1.revision, 1);
  assert.deepEqual(p2.commit(), { ok: false, reason: 'stale_base_revision' });

  assert.ok(twinMgr.recordOperation(regionA, { kind: 'crop.harvested', entityId: 'a1', gameSeconds: 1, payload: { count: 1 } }));
  const op3 = mgr.recordOperation(regionA, { kind: 'crop.harvested', entityId: 'a3', gameSeconds: 3, payload: { count: 3 } });
  const twinOp3 = twinMgr.recordOperation(regionA, { kind: 'crop.harvested', entityId: 'a3', gameSeconds: 3, payload: { count: 3 } });
  assert.deepEqual(op3, twinOp3);
  assert.deepEqual(snapshotStoreState(store, regionA), snapshotStoreState(twinStore, regionA));

  // 2. Direct write to underlying RegionDeltaStore invalidates pending prepare on that region.
  const pDrift = mgr.prepareOperation(regionA, { kind: 'crop.harvested', entityId: 'a4', gameSeconds: 4, payload: { count: 4 } });
  assert.equal(pDrift.ok, true);
  store.appendOperation(regionA, { kind: 'world.flag.set', entityId: 'external_gate', gameSeconds: 4, payload: { value: true } });
  const beforeDrift = snapshotManagerState(mgr, regionA);
  assert.deepEqual(pDrift.commit(), { ok: false, reason: 'stale_base_revision' });
  assert.deepEqual(snapshotManagerState(mgr, regionA), beforeDrift);

  // 3. Cross-region interleaved prepares with omitted opId and entityId both commit cleanly with unique IDs.
  const crossStore = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 50000 });
  const crossMgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: crossStore });
  const pA = crossMgr.prepareOperation(regionA, { kind: 'crop.harvested', gameSeconds: 1, payload: { count: 1 } });
  const pB = crossMgr.prepareOperation(regionB, { kind: 'crop.harvested', gameSeconds: 2, payload: { count: 2 } });
  const committedB = pB.commit();
  const committedA = pA.commit();
  assert.equal(committedB.entityId, 'entity_1');
  assert.equal(committedA.entityId, 'entity_2');
  assert.notEqual(committedA.opId, committedB.opId);
  assert.equal(crossMgr._opCounter, 2);
  assert.equal(crossStore.currentWorldRevision, 2);

  // 4. Realm metadata registered on rev-0 bucket between prepare and commit is preserved.
  const metaRegion = makeRegion('outer_grove');
  const pMeta = crossMgr.prepareOperation(metaRegion, { kind: 'crop.harvested', entityId: 'pine_1', gameSeconds: 5, payload: { count: 1 } });
  crossMgr.setRegionRealmMetadata(metaRegion, { topologyLayer: 'L1_outer', settlementId: 'stl_grove' });
  assert.equal(pMeta.commit().revision, 1);
  assert.equal(snapshotManagerState(crossMgr, metaRegion).realmMeta.settlementId, 'stl_grove');

  // 5. flushPendingPatches between prepare and commit chains cleanly without corrupting pendingBaseRevision.
  const pAfterFlush = crossMgr.prepareOperation(metaRegion, { kind: 'crop.harvested', entityId: 'pine_2', gameSeconds: 6, payload: { count: 1 } });
  const flushed1 = crossMgr.flushPendingPatches();
  assert.ok(flushed1.some((p) => p.regionId === 'outer_grove' && p.toRevision === 1));
  const rev2Op = pAfterFlush.commit();
  assert.equal(rev2Op.revision, 2);
  const flushed2 = crossMgr.flushPendingPatches();
  assert.equal(flushed2.length, 1);
  assert.equal(flushed2[0].fromRevision, 2);
  assert.equal(flushed2[0].toRevision, 2);

  // 6. applyClientRegionReplication, setWorldId, and epoch drift between prepare and commit reject cleanly.
  const driftMgr = new RegionSubscriptionManager({ worldId: WORLD_A });
  const pRep = driftMgr.prepareOperation(regionA, { kind: 'crop.harvested', entityId: 'r1', gameSeconds: 1, payload: {} });
  driftMgr.applyClientRegionReplication({
    checkpoints: [{ regionKey: regionA, epoch: 1, revision: 5, snapshotData: { entities: {}, flags: {} } }],
  });
  assert.deepEqual(pRep.commit(), { ok: false, reason: 'stale_base_revision' });

  const worldMgr = new RegionSubscriptionManager({ worldId: WORLD_A });
  const pWorld = worldMgr.prepareOperation(regionA, { kind: 'crop.harvested', entityId: 'w1', gameSeconds: 1, payload: {} });
  worldMgr.setWorldId(WORLD_B);
  assert.deepEqual(pWorld.commit(), { ok: false, reason: 'stale_world_id' });

  const epochMgr = new RegionSubscriptionManager({ worldId: WORLD_A, epoch: 1 });
  const pEpoch = epochMgr.prepareOperation(regionA, { kind: 'crop.harvested', entityId: 'e1', gameSeconds: 1, payload: {} });
  epochMgr.epoch = 2;
  assert.deepEqual(pEpoch.commit(), { ok: false, reason: 'stale_base_revision' });
});

test('re-entrant prepare, record, commit, and cancel calls are rejected cleanly in manager and RegionDeltaStore', () => {
  const regionKey = makeRegion('reentry_plaza');
  const observed = {};
  let mgr;
  let activePrepared;

  const reentrantStore = {
    appendOperation(rk, op) {
      observed.snapshotBeforeCommit = mgr.getRegionStateSnapshot(rk);
      observed.innerCommit = activePrepared.commit();
      observed.innerCancel = activePrepared.cancel();
      observed.innerPrepare = mgr.prepareOperation(rk, { kind: 'crop.harvested', entityId: 'inner', gameSeconds: 2, payload: {} });
      observed.innerRecord = mgr.recordOperation(rk, { kind: 'crop.harvested', entityId: 'inner2', gameSeconds: 3, payload: {} });
      return { ok: true, regionKey: rk, opId: op.opId };
    },
  };

  mgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: reentrantStore });
  activePrepared = mgr.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'outer', gameSeconds: 1, payload: { count: 1 } });
  const outerOp = activePrepared.commit();

  assert.equal(observed.snapshotBeforeCommit, null);
  assert.deepEqual(observed.innerCommit, { ok: false, reason: 'reentrant_region_commit' });
  assert.deepEqual(observed.innerCancel, { ok: false, reason: 'reentrant_region_commit' });
  assert.deepEqual(observed.innerPrepare, { ok: false, reason: 'reentrant_region_operation' });
  assert.equal(observed.innerRecord, null);
  assert.equal(outerOp.revision, 1);
  assert.equal(mgr._opCounter, 1);
  assert.equal(mgr._busy, false);

  // Re-entrancy inside custom two-phase prepareOperation and cancel.
  const twoPhaseObserved = {};
  let mgr2;
  const twoPhaseReentrant = {
    prepareOperation() {
      twoPhaseObserved.prepInner = mgr2.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'x', gameSeconds: 1, payload: {} });
      return {
        ok: true,
        commit: () => ({ ok: true }),
        cancel: () => {
          twoPhaseObserved.cancelInner = mgr2.recordOperation(regionKey, { kind: 'crop.harvested', entityId: 'y', gameSeconds: 1, payload: {} });
        },
      };
    },
  };
  mgr2 = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: twoPhaseReentrant });
  const p2 = mgr2.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'z', gameSeconds: 1, payload: {} });
  assert.equal(p2.ok, true);
  assert.deepEqual(twoPhaseObserved.prepInner, { ok: false, reason: 'reentrant_region_operation' });
  p2.cancel();
  assert.equal(twoPhaseObserved.cancelInner, null);
  assert.equal(mgr2._busy, false);

  // Direct internal bucket tampering during external appendOperation rejects the outer commit.
  let tamperMgr;
  tamperMgr = new RegionSubscriptionManager({
    worldId: WORLD_A,
    externalRegionDeltaStore: {
      appendOperation(rk) {
        tamperMgr._opCounter += 10;
        return { ok: true, regionKey: rk };
      },
    },
  });
  const pTamper = tamperMgr.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 't1', gameSeconds: 1, payload: {} });
  assert.deepEqual(pTamper.commit(), { ok: false, reason: 'stale_base_revision' });
  assert.equal(tamperMgr._regions.size, 0);

  // Re-entrancy in RegionDeltaStore via checkpointManager.createCheckpoint and nowMs.
  let store;
  let storeReentryInClock = null;
  let storeReentryInChk = null;
  let inClock = false;
  const chkMgr = new RegionCheckpointManager({ worldId: WORLD_A, nowMs: () => 1000 });
  const origCreate = chkMgr.createCheckpoint.bind(chkMgr);
  chkMgr.createCheckpoint = (params) => {
    storeReentryInChk = store.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'chk_in', gameSeconds: 1, payload: {} });
    return origCreate(params);
  };
  store = new RegionDeltaStore({
    worldId: WORLD_A,
    checkpointIntervalRevisions: 1,
    checkpointManager: chkMgr,
    nowMs: () => {
      if (store && !inClock) {
        inClock = true;
        storeReentryInClock = store.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'clk_in', gameSeconds: 1, payload: {} });
        inClock = false;
      }
      return 1000;
    },
  });
  const sp = store.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 's1', gameSeconds: 1, payload: {} });
  assert.equal(sp.ok, true);
  assert.deepEqual(storeReentryInClock, { ok: false, reason: 'reentrant_region_store_operation' });
  const spPatch = sp.commit();
  assert.equal(spPatch.toRevision, 1);
  assert.deepEqual(storeReentryInChk, { ok: false, reason: 'reentrant_region_store_operation' });
  assert.equal(store._busy, false);
});

test('RegionDeltaStore stages single-region only, rolls back checkpoints/visibility/history on failure, and matches twin sequence', () => {
  const regionA = makeRegion('cedar_ward');
  const regionB = makeRegion('untouched_ward');
  const tokenA = formatRegionKeyToken(regionA);
  const tokenB = formatRegionKeyToken(regionB);

  let chkMode = 'normal';
  let chkCalls = 0;
  let clockMs = 10000;
  const chkMgr = new RegionCheckpointManager({ worldId: WORLD_A, nowMs: () => clockMs });
  const origCreate = chkMgr.createCheckpoint.bind(chkMgr);
  chkMgr.createCheckpoint = (params) => {
    chkCalls += 1;
    if (chkMode === 'throw_after_partial') {
      origCreate(params);
      throw new Error('checkpoint_disk_full');
    }
    if (chkMode === 'promise_after_partial') {
      origCreate(params);
      return Promise.resolve({ revision: params.revision, stateHash: params.stateHash });
    }
    if (chkMode === 'invalid_after_partial') {
      origCreate(params);
      return { revision: 999, stateHash: 'wrong_hash' };
    }
    if (chkMode === 'null') {
      return null;
    }
    return origCreate(params);
  };

  const store = new RegionDeltaStore({
    worldId: WORLD_A,
    checkpointIntervalRevisions: 2,
    maxPatchesPerRegion: 2,
    checkpointManager: chkMgr,
    nowMs: () => clockMs,
  });

  store.subscribePeer({ peerId: PEER_A, passportId: PASS_A, regionKey: regionA });
  store.subscribePeer({ peerId: PEER_B, passportId: PASS_B, regionKey: regionA });

  // Populate untouched regionB with a sentinel entry that must never be cloned or inspected during regionA writes.
  store.appendOperation(regionB, { kind: 'world.flag.set', entityId: 'flag_b', gameSeconds: 1, payload: { value: true } });
  const entryB = store._regions.get(tokenB);
  const snapshotRefB = entryB.snapshotData;
  const patchesRefB = entryB.patches;
  let regionBTrapHits = 0;
  Object.defineProperty(entryB.snapshotData.worldFlags, 'trap', {
    enumerable: true,
    get() {
      regionBTrapHits += 1;
      return true;
    },
  });

  // Seed rev 1 on regionA (no checkpoint yet because interval is 2).
  store.appendOperation(regionA, { kind: 'crop.harvested', entityId: 'c1', gameSeconds: 1, payload: { count: 1 } });
  const baselineA = snapshotStoreState(store, regionA);
  assert.equal(baselineA.checkpoints.length, 0);

  // Rev 2 triggers periodic checkpoint; verify every failure mode leaves regionA, checkpoints, visibility, and history untouched.
  const secretRevealOp = {
    kind: 'encounter.revealed',
    entityId: 'enc_secret_01',
    passportId: PASS_A,
    participantPassportIds: [PASS_A],
    redactedForNonParticipants: true,
    gameSeconds: 2,
    payload: { clue: 'lantern_under_oak' },
  };

  for (const mode of ['throw_after_partial', 'promise_after_partial', 'invalid_after_partial', 'null']) {
    chkMode = mode;
    const prep = store.prepareOperation(regionA, secretRevealOp);
    assert.equal(prep.ok, true, `prepare failed for ${mode}`);
    const out = prep.commit();
    assert.equal(out.ok, false, `commit succeeded for ${mode}`);
    assert.deepEqual(snapshotStoreState(store, regionA), baselineA, `drift after ${mode}`);
    assert.equal(chkMgr._checkpointsByRegion.has(tokenA), false, `checkpoint leaked for ${mode}`);
  }

  // appendOperations also rolls back cleanly and throws on checkpoint failure.
  chkMode = 'throw_after_partial';
  assert.throws(() => store.appendOperation(regionA, secretRevealOp), /checkpoint_disk_full/);
  assert.deepEqual(snapshotStoreState(store, regionA), baselineA);

  // Restore normal checkpointing and confirm rev 2 succeeds cleanly with idempotent double-commit.
  chkMode = 'normal';
  const callsBefore = chkCalls;
  const prepOk = store.prepareOperation(regionA, secretRevealOp);
  assert.equal(prepOk.ok, true);
  assert.equal(chkCalls, callsBefore, 'checkpoint must not be created during prepare');
  const patch2 = prepOk.commit();
  assert.equal(patch2.toRevision, 2);
  assert.equal(chkCalls, callsBefore + 1);
  const patch2Again = prepOk.commit();
  assert.deepEqual(patch2Again, patch2);
  assert.equal(chkCalls, callsBefore + 1);
  assert.deepEqual(prepOk.cancel(), { ok: false, reason: 'already_committed' });

  // Untouched regionB references remain identical and its trap getter was never invoked.
  assert.equal(store._regions.get(tokenB).snapshotData, snapshotRefB);
  assert.equal(store._regions.get(tokenB).patches, patchesRefB);
  assert.equal(regionBTrapHits, 0);

  // Visibility restriction works properly for committed rev 2.
  const frameA = store.buildDeltaSyncFrameForPeer(PEER_A, { passportId: PASS_A, autoAdvanceAck: true });
  const frameB = store.buildDeltaSyncFrameForPeer(PEER_B, { passportId: PASS_B, autoAdvanceAck: true });
  assert.equal(frameA.regionPatches[1].operations[0].payload.clue, 'lantern_under_oak');
  assert.equal(frameB.regionPatches[1].operations[0].payload.__redacted, true);

  // Stale expectedRevision / expectedBaseHash rejected immediately during prepareOperations.
  assert.deepEqual(
    store.prepareOperation(regionA, { kind: 'crop.harvested', entityId: 'c3', gameSeconds: 3, payload: {} }, { expectedRevision: 1 }),
    { ok: false, reason: 'stale_base_revision' }
  );
  assert.deepEqual(
    store.prepareOperation(regionA, { kind: 'crop.harvested', entityId: 'c3', gameSeconds: 3, payload: {} }, { expectedBaseHash: 'wrong' }),
    { ok: false, reason: 'stale_base_revision' }
  );

  // Prune expired logs between prepare and commit recomputes retention plan safely.
  const prepAfterPrune = store.prepareOperation(regionA, { kind: 'crop.harvested', entityId: 'c4', gameSeconds: 4, payload: { count: 1 } });
  assert.equal(prepAfterPrune.ok, true);
  clockMs += 600_000;
  store.pruneExpiredLogs(clockMs);
  assert.equal(prepAfterPrune.commit().toRevision, 3);

  // Twin opId parity after prepare + cancel on RegionDeltaStore directly.
  const cleanA = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 5000 });
  const cleanB = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 5000 });
  const cancelled = cleanA.prepareOperation(regionA, { kind: 'crop.harvested', entityId: 'x', gameSeconds: 1, payload: {} });
  assert.deepEqual(cancelled.cancel(), { ok: true, cancelled: true });
  assert.deepEqual(cancelled.commit(), { ok: false, reason: 'already_cancelled' });
  const followA = cleanA.appendOperation(regionA, { kind: 'crop.harvested', entityId: 'y', gameSeconds: 2, payload: {} });
  const followB = cleanB.appendOperation(regionA, { kind: 'crop.harvested', entityId: 'y', gameSeconds: 2, payload: {} });
  assert.equal(followA.operations[0].opId, followB.operations[0].opId);
  assert.equal(followA.resultHash, followB.resultHash);
});

test('private encounters never enter public logs and getters, dangerous keys, sparse/overlong arrays are rejected', () => {
  const regionKey = makeRegion('vault_lane');
  let extCalls = 0;
  const mgr = new RegionSubscriptionManager({
    worldId: WORLD_A,
    externalRegionDeltaStore: {
      appendOperation(rk, op) {
        extCalls += 1;
        return { ok: true, regionKey: rk, opId: op.opId };
      },
    },
  });

  const privateSpecs = [
    { kind: 'encounter.hidden', entityId: 'sec_1', gameSeconds: 1, payload: { secretEncounter: true, revealed: false, note: 'hidden' } },
    { kind: 'private.stash.mutated', entityId: 'stash_1', gameSeconds: 1, payload: { gold: 999 } },
    { kind: 'encounter.revealed', entityId: 'sec_2', gameSeconds: 1, payload: { secretEncounter: true, revealed: false } },
    { kind: 'encounter.revealed', entityId: 'sec_3', gameSeconds: 1, payload: { visibility: 'undiscovered' } },
    { kind: 'container.mutated', entityId: 'chest_1', gameSeconds: 1, payload: { isPrivateStash: true } },
  ];
  for (const spec of privateSpecs) {
    assert.deepEqual(mgr.prepareOperation(regionKey, spec), { ok: false, reason: 'privacy_blocked' });
    assert.equal(mgr.recordOperation(regionKey, spec), null);
  }
  assert.equal(extCalls, 0);
  assert.equal(mgr._regions.size, 0);
  assert.equal(mgr._opCounter, 0);
  assert.deepEqual(mgr.flushPendingPatches(), []);

  // Allowed operation strips forbidden fields and unrevealed nested array items.
  const scrubbed = mgr.recordOperation(regionKey, {
    kind: 'crop.harvested',
    entityId: 'garden_01',
    gameSeconds: 2,
    payload: {
      count: 3,
      privateStash: 'must_strip',
      hiddenFortune: { luck: 0.99 },
      items: [
        { id: 'radish' },
        { secretEncounter: true, revealed: false, trap: true },
        { visibility: 'undiscovered' },
      ],
    },
  });
  assert.equal(scrubbed.redactedForNonParticipants, true);
  assert.equal('privateStash' in scrubbed.payload, false);
  assert.equal('hiddenFortune' in scrubbed.payload, false);
  assert.deepEqual(scrubbed.payload.items, [{ id: 'radish' }]);

  // Getters on regionKey, spec, payload, privateStash, and RegionDeltaStore inputs are never invoked.
  let getterHits = 0;
  const keyWithGetter = { worldId: WORLD_A, domainId: 0, floorId: 0 };
  Object.defineProperty(keyWithGetter, 'regionId', { enumerable: true, get() { getterHits += 1; return 'vault_lane'; } });
  assert.deepEqual(mgr.prepareOperation(keyWithGetter, { kind: 'crop.harvested', entityId: 'e1', payload: {} }), {
    ok: false,
    reason: 'invalid_region_key',
  });

  const specWithGetter = { entityId: 'e1', payload: {} };
  Object.defineProperty(specWithGetter, 'kind', { enumerable: true, get() { getterHits += 1; return 'crop.harvested'; } });
  assert.deepEqual(mgr.prepareOperation(regionKey, specWithGetter), {
    ok: false,
    reason: 'invalid_operation_spec',
  });

  const payloadWithGetter = { count: 1 };
  Object.defineProperty(payloadWithGetter, 'privateStash', { enumerable: true, get() { getterHits += 1; return 'leak'; } });
  assert.deepEqual(mgr.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'e1', payload: payloadWithGetter }), {
    ok: false,
    reason: 'invalid_payload',
  });

  const store = new RegionDeltaStore({ worldId: WORLD_A });
  assert.equal(store.prepareOperation(keyWithGetter, { kind: 'crop.harvested', entityId: 'e1', gameSeconds: 1, payload: {} }).ok, false);
  const optsWithGetter = {};
  Object.defineProperty(optsWithGetter, 'timestampMs', { enumerable: true, get() { getterHits += 1; return 1000; } });
  assert.equal(store.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'e1', gameSeconds: 1, payload: {} }, optsWithGetter).ok, false);
  assert.equal(getterHits, 0);

  // Dangerous keys, sparse arrays, overlong arrays, cycles, non-plain payloads, and bad region coords reject.
  const protoSpec = JSON.parse('{"kind":"crop.harvested","entityId":"e1","payload":{"__proto__":{"polluted":true}}}');
  assert.deepEqual(mgr.prepareOperation(regionKey, protoSpec), { ok: false, reason: 'dangerous_property' });
  const protoKey = JSON.parse(`{"worldId":"${WORLD_A}","domainId":0,"floorId":0,"regionId":"r","__proto__":{"x":1}}`);
  assert.deepEqual(mgr.prepareOperation(protoKey, { kind: 'crop.harvested', entityId: 'e1', payload: {} }), {
    ok: false,
    reason: 'dangerous_property',
  });

  const sparse = [1, 2, 3];
  delete sparse[1];
  assert.deepEqual(mgr.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'e1', payload: { sparse } }), {
    ok: false,
    reason: 'invalid_payload',
  });
  assert.deepEqual(
    mgr.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'e1', payload: { big: new Array(4097).fill(0) } }),
    { ok: false, reason: 'payload_too_large' }
  );
  const cyclic = {};
  cyclic.self = cyclic;
  assert.deepEqual(mgr.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'e1', payload: cyclic }), {
    ok: false,
    reason: 'circular_json',
  });
  for (const badPayload of [null, [], 'str', 12, new Date(), new Map()]) {
    assert.deepEqual(mgr.prepareOperation(regionKey, { kind: 'crop.harvested', entityId: 'e1', payload: badPayload }), {
      ok: false,
      reason: 'invalid_payload',
    });
  }
  assert.deepEqual(
    mgr.prepareOperation({ worldId: WORLD_A, domainId: 1.5, floorId: 0, regionId: 'r' }, { kind: 'crop.harvested', entityId: 'e1', payload: {} }),
    { ok: false, reason: 'invalid_region_key' }
  );
  assert.equal(Object.prototype.polluted, undefined);
});

test('HostAuthoritativeSession rejects Promise-returning external stores atomically and keeps twin host parity', async (t) => {
  const realStoreA = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 60000 });
  const realStoreB = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 60000 });
  let mode = 'promise';

  const wrappedA = {
    appendOperation(rk, op) {
      if (mode === 'promise') return Promise.resolve({ ok: true });
      if (mode === 'promise_reject') return Promise.reject(new Error('host_async_fail'));
      if (mode === 'ok_false') return { ok: false, reason: 'denied' };
      return realStoreA.appendOperation(rk, op);
    },
  };

  const makeHost = (store) =>
    new HostAuthoritativeSession({
      transport: makeNullTransport(PEER_A),
      localPeerId: PEER_A,
      localActorId: ACTOR_A,
      profileId: createProfileId({ deterministicSeed: 'turn20-wp20b-prof' }),
      passportId: PASS_A,
      worldDescriptor: { worldId: WORLD_A },
      regionDeltaStore: store,
    });

  const hostA = makeHost(wrappedA);
  const hostB = makeHost(realStoreB);
  t.after(async () => {
    await hostA.dispose();
    await hostB.dispose();
  });

  const roomId = createRoomId({ deterministicSeed: 'turn20-wp20b-room' });
  await hostA.joinRoom(roomId, { role: 'host', regionId: 'hub_parity' });
  await hostB.joinRoom(roomId, { role: 'host', regionId: 'hub_parity' });

  const framesA = [];
  hostA.onSyncFrame((f) => framesA.push(f));
  const targetRegion = makeRegion('quarry_east');
  const baseRevA = hostA.serverRevision;

  for (const m of ['promise', 'promise_reject', 'ok_false']) {
    mode = m;
    const cmdRes = await hostA.submitCommand('world/region_op', {
      regionKey: targetRegion,
      kind: 'container.mutated',
      entityId: 'ore_pile_01',
      payload: { count: 2 },
    });
    assert.equal(cmdRes.ok, false);
    assert.equal(cmdRes.code, 'BLOCKED');
    assert.equal(hostA.serverRevision, baseRevA);
    assert.equal(framesA.length, 0);
    assert.equal(hostA.regionSubscriptionManager.getRegionStateSnapshot(targetRegion), null);
    assert.equal(realStoreA.getRegionSnapshot(targetRegion), null);
  }

  mode = 'delegate';
  const okA = await hostA.submitCommand('world/region_op', {
    regionKey: targetRegion,
    kind: 'crop.harvested',
    entityId: 'moss_01',
    payload: { count: 1 },
  });
  const okB = await hostB.submitCommand('world/region_op', {
    regionKey: targetRegion,
    kind: 'crop.harvested',
    entityId: 'moss_01',
    payload: { count: 1 },
  });
  assert.equal(okA.ok, true);
  assert.equal(okB.ok, true);
  assert.equal(okA.data.opId, okB.data.opId);
  assert.equal(okA.data.revision, okB.data.revision);
  assert.equal(
    hostA.regionSubscriptionManager.getRegionStateSnapshot(targetRegion).stateHash,
    hostB.regionSubscriptionManager.getRegionStateSnapshot(targetRegion).stateHash
  );
  assert.equal(
    realStoreA.getRegionSnapshot(targetRegion).stateHash,
    realStoreB.getRegionSnapshot(targetRegion).stateHash
  );
});

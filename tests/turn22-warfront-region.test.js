/**
 * @file tests/turn22-warfront-region.test.js
 * Turn 22 WP-22H verification suite for `src/world/regions/WarfrontRegionPort.js`
 * (plan section 4.1):
 * 1. Exact single-export surface, frozen narrow port, explicit (worldId, domainId, floorId)
 *    binding, and strict borrowed-store contract rejection without calling `ensureRegion`.
 * 2. Reference exemplar: same `regionId` across overworld, subterranean, and basement floors
 *    keeps independent revisions/epochs/hashes; warfront and merchant share only the same
 *    actual partition.
 * 3. Read-only preflight (`read`), empty-partition revision-0 semantics (`null` base hash,
 *    never fabricating hashes or calling `ensureRegion`), and deeply frozen snapshots.
 * 4. Explicit `epoch`, `expectedRevision`, `expectedBaseHash`, stale commit/drift detection,
 *    and isolation from caller mutations before and after commit.
 * 5. Strict boolean `world.flag.set` validation, frozen 13-kind allowlist (no legacy `custom.*`
 *    or legacy flag metadata keys), identities, duplicate `opId`, and store-owned `revision`.
 * 6. Privacy blocking (public and always-forbidden secrets, unrevealed encounters, spoofed
 *    `__redacted`, conflicting redaction flags) plus participant-scoped redaction across
 *    `DeltaSyncFrame`, `ReconnectCatchupEnvelope`, and hash-chain verification.
 * 7. Lifecycle state machine (idempotent commit, cancel, terminal reject), re-entrancy,
 *    checkpoint failure rollback with twin-store parity, untouched sibling regions, and
 *    malformed wrapped-store responses.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createActorId,
  createPassportId,
  createPeerId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';
import {
  RegionCheckpointManager,
  computeRegionStateHash,
  createEmptyRegionSnapshotData,
  formatRegionKeyToken,
} from '../src/world/regions/RegionCheckpointManager.js';
import * as WarfrontRegionPortModule from '../src/world/regions/WarfrontRegionPort.js';
import { createWarfrontRegionPort } from '../src/world/regions/WarfrontRegionPort.js';

const WORLD_A = createWorldId({ seed: 'turn22-wp22h-world-a', createdAtMs: 1766000000000 });
const WORLD_B = createWorldId({ seed: 'turn22-wp22h-world-b', createdAtMs: 1766000001000 });
const ACTOR_A = createActorId({ deterministicSeed: 'turn22-wp22h-actor-a' });
const PASS_A = createPassportId({ deterministicSeed: 'turn22-wp22h-pass-a' });
const PASS_B = createPassportId({ deterministicSeed: 'turn22-wp22h-pass-b' });
const PEER_A = createPeerId({ deterministicSeed: 'turn22-wp22h-peer-a' });
const PEER_B = createPeerId({ deterministicSeed: 'turn22-wp22h-peer-b' });

function makeFlagOp(entityId, value, extra = {}) {
  return {
    kind: 'world.flag.set',
    entityId,
    gameSeconds: 120,
    payload: { value },
    ...extra,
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
    visibilityCounts: entry ? entry.patches.map((rec) => rec.opVisibilityByOpId.size) : null,
    checkpoints: store.checkpointManager.listCheckpoints(regionKey),
  };
}

test('export surface is exact and factory enforces explicit binding and borrowed-store contract', () => {
  assert.deepEqual(Object.keys(WarfrontRegionPortModule), ['createWarfrontRegionPort']);

  let ensureHits = 0;
  let readHits = 0;
  let prepareHits = 0;
  const store = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 10000 });
  const origEnsure = store.ensureRegion.bind(store);
  const origRead = store.getRegionSnapshot.bind(store);
  const origPrepare = store.prepareOperations.bind(store);
  store.ensureRegion = (...args) => {
    ensureHits += 1;
    return origEnsure(...args);
  };
  store.getRegionSnapshot = (...args) => {
    readHits += 1;
    return origRead(...args);
  };
  store.prepareOperations = (...args) => {
    prepareHits += 1;
    return origPrepare(...args);
  };

  const port = createWarfrontRegionPort({
    store,
    worldId: WORLD_A,
    domainId: -0,
    floorId: -0,
  });
  assert.equal(Object.isFrozen(port), true);
  assert.deepEqual(Object.keys(port).sort(), ['domainId', 'floorId', 'prepare', 'read', 'worldId']);
  assert.equal(Object.is(port.domainId, 0), true);
  assert.equal(Object.is(port.floorId, 0), true);
  assert.equal(port.worldId, WORLD_A);
  assert.equal('store' in port, false);
  assert.equal('ensureRegion' in port, false);
  assert.equal(ensureHits, 0);
  assert.equal(readHits, 0);
  assert.equal(prepareHits, 0);

  // Null-prototype options object is accepted.
  const nullProtoOpts = Object.assign(Object.create(null), {
    store,
    worldId: WORLD_A,
    domainId: 1,
    floorId: -2,
  });
  const nullProtoPort = createWarfrontRegionPort(nullProtoOpts);
  assert.equal(nullProtoPort.domainId, 1);
  assert.equal(nullProtoPort.floorId, -2);

  // Invalid options & missing explicit fields (no silent domainId/floorId defaults).
  let getterHits = 0;
  const getterOpts = { store, worldId: WORLD_A, floorId: 0 };
  Object.defineProperty(getterOpts, 'domainId', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 0;
    },
  });
  const getterStore = {
    getRegionSnapshot() {
      return null;
    },
    prepareOperations() {
      return { ok: false, reason: 'nope' };
    },
  };
  Object.defineProperty(getterStore, 'worldId', {
    enumerable: true,
    get() {
      getterHits += 1;
      return WORLD_A;
    },
  });
  const storeB = new RegionDeltaStore({ worldId: WORLD_B });
  const protoKeyOpts = Object.create(null);
  protoKeyOpts.store = store;
  protoKeyOpts.worldId = WORLD_A;
  protoKeyOpts.domainId = 0;
  protoKeyOpts.floorId = 0;
  Object.defineProperty(protoKeyOpts, '__proto__', { value: {}, enumerable: true });

  const symOpts = { store, worldId: WORLD_A, domainId: 0, floorId: 0, [Symbol('x')]: 1 };
  const badConfigs = [
    ['undefined', undefined, 'invalid_options'],
    ['null', null, 'invalid_options'],
    ['array', [], 'invalid_options'],
    ['date', new Date(), 'invalid_options'],
    ['getter_opt', getterOpts, 'invalid_options'],
    ['symbol_opt', symOpts, 'invalid_options'],
    ['dangerous_key', protoKeyOpts, 'dangerous_property'],
    ['unknown_field', { store, worldId: WORLD_A, domainId: 0, floorId: 0, epoch: 1 }, 'unknown_field'],
    ['missing_world', { store, domainId: 0, floorId: 0 }, 'invalid_world_id'],
    ['bad_world', { store, worldId: 'world_bad', domainId: 0, floorId: 0 }, 'invalid_world_id'],
    ['actor_as_world', { store, worldId: ACTOR_A, domainId: 0, floorId: 0 }, 'invalid_world_id'],
    ['missing_domain', { store, worldId: WORLD_A, floorId: 0 }, 'invalid_domain_id'],
    ['float_domain', { store, worldId: WORLD_A, domainId: 0.5, floorId: 0 }, 'invalid_domain_id'],
    ['nan_domain', { store, worldId: WORLD_A, domainId: Number.NaN, floorId: 0 }, 'invalid_domain_id'],
    ['str_domain', { store, worldId: WORLD_A, domainId: '0', floorId: 0 }, 'invalid_domain_id'],
    ['missing_floor', { store, worldId: WORLD_A, domainId: 0 }, 'invalid_floor_id'],
    ['inf_floor', { store, worldId: WORLD_A, domainId: 0, floorId: Number.POSITIVE_INFINITY }, 'invalid_floor_id'],
    ['unsafe_floor', { store, worldId: WORLD_A, domainId: 0, floorId: Number.MAX_SAFE_INTEGER + 1 }, 'invalid_floor_id'],
    ['null_store', { store: null, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'invalid_store'],
    ['array_store', { store: [], worldId: WORLD_A, domainId: 0, floorId: 0 }, 'invalid_store'],
    ['cross_world_store', { store: storeB, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'cross_world_identity'],
    ['getter_store_world', { store: getterStore, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'invalid_store'],
    ['missing_read', { store: { worldId: WORLD_A, prepareOperations() {} }, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'invalid_store'],
    ['missing_prepare', { store: { worldId: WORLD_A, getRegionSnapshot() {} }, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'invalid_store'],
    ['async_read', { store: { worldId: WORLD_A, async getRegionSnapshot() {}, prepareOperations() {} }, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'store_async_unsupported'],
    ['async_prepare', { store: { worldId: WORLD_A, getRegionSnapshot() {}, async prepareOperations() {} }, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'store_async_unsupported'],
    ['generator_prepare', { store: { worldId: WORLD_A, getRegionSnapshot() {}, *prepareOperations() {} }, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'store_async_unsupported'],
    ['thenable_store', { store: { worldId: WORLD_A, getRegionSnapshot() {}, prepareOperations() {}, then() {} }, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'store_async_unsupported'],
    ['atomic_false', { store: { worldId: WORLD_A, atomic: false, getRegionSnapshot() {}, prepareOperations() {} }, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'invalid_store'],
    ['sync_false', { store: { worldId: WORLD_A, synchronous: false, getRegionSnapshot() {}, prepareOperations() {} }, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'invalid_store'],
    ['async_flag', { store: { worldId: WORLD_A, async: true, getRegionSnapshot() {}, prepareOperations() {} }, worldId: WORLD_A, domainId: 0, floorId: 0 }, 'store_async_unsupported'],
    [
      'throwing_proxy',
      {
        store: new Proxy({}, { getOwnPropertyDescriptor() { throw new Error('proxy_boom'); } }),
        worldId: WORLD_A,
        domainId: 0,
        floorId: 0,
      },
      'invalid_store',
    ],
  ];

  for (const [label, cfg, expectedReason] of badConfigs) {
    assert.throws(
      () => createWarfrontRegionPort(cfg),
      (err) => err && err.reason === expectedReason,
      `case ${label} expected reason ${expectedReason}`
    );
  }
  assert.equal(getterHits, 0);
});

test('reference exemplar: overworld and underground partitions with same regionId stay isolated while merchant and warfront share the same partition', () => {
  const store = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 20000 });
  const receivedReadKeys = [];
  const receivedPrepareKeys = [];
  const origRead = store.getRegionSnapshot.bind(store);
  const origPrepare = store.prepareOperations.bind(store);
  let ensureHits = 0;
  store.ensureRegion = () => {
    ensureHits += 1;
    throw new Error('ensureRegion must never be called');
  };
  store.getRegionSnapshot = (key) => {
    receivedReadKeys.push(key);
    return origRead(key);
  };
  store.prepareOperations = (key, ops, opts) => {
    receivedPrepareKeys.push(key);
    return origPrepare(key, ops, opts);
  };

  const overworldPort = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 0, floorId: 0 });
  const undergroundPort = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 1, floorId: 0 });
  const basementPort = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 0, floorId: -1 });

  // Merchant writes via bare string regionId (which RegionDeltaStore maps to domainId: 0, floorId: 0, epoch: 0).
  const merchantPatch = store.appendOperation('ash_crossroads', {
    kind: 'merchant.stock.changed',
    entityId: 'stall_ash_01',
    gameSeconds: 50,
    payload: { itemId: 'timber', stock: 12 },
  });
  assert.equal(merchantPatch.domainId, 0);
  assert.equal(merchantPatch.floorId, 0);
  assert.equal(merchantPatch.epoch, 0);
  assert.equal(merchantPatch.toRevision, 1);

  const ovRead = overworldPort.read('ash_crossroads');
  assert.equal(ovRead.ok, true);
  assert.equal(ovRead.exists, true);
  assert.deepEqual(ovRead.regionKey, {
    worldId: WORLD_A,
    domainId: 0,
    floorId: 0,
    regionId: 'ash_crossroads',
  });
  assert.equal(ovRead.epoch, 0);
  assert.equal(ovRead.revision, 1);
  assert.equal(ovRead.stateHash, merchantPatch.resultHash);
  assert.equal(ovRead.snapshotData.merchantStocks.stall_ash_01.stock, 12);

  // Underground and basement partitions of the exact same regionId remain empty and uncreated.
  const ugRead = undergroundPort.read('ash_crossroads');
  assert.equal(ugRead.ok, true);
  assert.equal(ugRead.exists, false);
  assert.equal(ugRead.revision, 0);
  assert.equal(ugRead.epoch, null);
  assert.equal(ugRead.stateHash, null);
  assert.deepEqual(ugRead.regionKey, {
    worldId: WORLD_A,
    domainId: 1,
    floorId: 0,
    regionId: 'ash_crossroads',
  });

  const bsRead = basementPort.read('ash_crossroads');
  assert.equal(bsRead.ok, true);
  assert.equal(bsRead.exists, false);
  assert.deepEqual(bsRead.regionKey, {
    worldId: WORLD_A,
    domainId: 0,
    floorId: -1,
    regionId: 'ash_crossroads',
  });

  // Underground commits independently at epoch 2 without affecting overworld's revision or epoch.
  const ugPrep = undergroundPort.prepare({
    regionId: 'ash_crossroads',
    expectedRevision: ugRead.revision,
    expectedBaseHash: ugRead.stateHash,
    epoch: 2,
    operations: [
      makeFlagOp('wf_c1_stage_omen_warning', true),
      {
        kind: 'plot.object.placed',
        entityId: 'wf_c1_lantern_post',
        gameSeconds: 120,
        payload: { assetId: 'c8_war_watch_lantern', stage: 'omen_warning' },
      },
    ],
  });
  assert.equal(ugPrep.ok, true);
  const ugPatch = ugPrep.commit();
  assert.equal(ugPatch.domainId, 1);
  assert.equal(ugPatch.floorId, 0);
  assert.equal(ugPatch.epoch, 2);
  assert.equal(ugPatch.fromRevision, 0);
  assert.equal(ugPatch.toRevision, 2);

  // Overworld rejects mismatched epoch 1 (must continue the store's existing epoch 0).
  assert.deepEqual(
    overworldPort.prepare({
      regionId: 'ash_crossroads',
      expectedRevision: ovRead.revision,
      expectedBaseHash: ovRead.stateHash,
      epoch: 1,
      operations: [makeFlagOp('wf_ov_stage_omen_warning', true)],
    }),
    { ok: false, reason: 'stale_epoch' }
  );

  // Overworld continues directly from merchant's revision 1 at epoch 0 without losing merchant state.
  const ovPrep = overworldPort.prepare({
    regionId: 'ash_crossroads',
    expectedRevision: ovRead.revision,
    expectedBaseHash: ovRead.stateHash,
    epoch: ovRead.epoch,
    operations: [makeFlagOp('wf_ov_stage_omen_warning', true)],
  });
  assert.equal(ovPrep.ok, true);
  const ovPatch = ovPrep.commit();
  assert.equal(ovPatch.domainId, 0);
  assert.equal(ovPatch.floorId, 0);
  assert.equal(ovPatch.epoch, 0);
  assert.equal(ovPatch.fromRevision, 1);
  assert.equal(ovPatch.toRevision, 2);
  assert.equal(ovPatch.baseHash, merchantPatch.resultHash);

  const ovAfter = overworldPort.read('ash_crossroads');
  assert.equal(ovAfter.snapshotData.merchantStocks.stall_ash_01.stock, 12);
  assert.equal(ovAfter.snapshotData.worldFlags.wf_ov_stage_omen_warning, true);
  assert.equal(ovAfter.snapshotData.worldFlags.wf_c1_stage_omen_warning, undefined);

  const ugAfter = undergroundPort.read('ash_crossroads');
  assert.equal(ugAfter.revision, 2);
  assert.equal(ugAfter.epoch, 2);
  assert.equal(ugAfter.snapshotData.merchantStocks.stall_ash_01, undefined);
  assert.equal(ugAfter.snapshotData.worldFlags.wf_c1_stage_omen_warning, true);

  // Basement was never created.
  assert.equal(store._regions.size, 2);
  assert.equal(ensureHits, 0);

  // Every call passed a full plain RegionKey object (never a bare string).
  assert.ok(receivedReadKeys.length > 0);
  assert.ok(receivedPrepareKeys.length > 0);
  for (const key of [...receivedReadKeys, ...receivedPrepareKeys]) {
    assert.equal(typeof key, 'object');
    assert.deepEqual(Object.keys(key).sort(), ['domainId', 'floorId', 'regionId', 'worldId']);
  }

  // Persistence token smuggling and bad regionIds are rejected without touching store.
  const readsBefore = receivedReadKeys.length;
  for (const badId of [
    '',
    '   ',
    ' ash_crossroads',
    'ash_crossroads ',
    `${WORLD_A}|d:1|f:0|r:ash_crossroads`,
    'ash\0crossroads',
    null,
    undefined,
    42,
    { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'ash_crossroads' },
  ]) {
    assert.deepEqual(overworldPort.read(badId), { ok: false, reason: 'invalid_region_id' });
  }
  assert.equal(receivedReadKeys.length, readsBefore);
});

test('empty partition semantics never call ensureRegion or fabricate hashes, and read snapshots are deeply frozen', () => {
  const store = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 30000 });
  const port = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 0, floorId: 0 });
  const key = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'quiet_steppe' };

  const emptyRead = port.read('quiet_steppe');
  assert.equal(Object.isFrozen(emptyRead), true);
  assert.equal(emptyRead.ok, true);
  assert.equal(emptyRead.exists, false);
  assert.equal(emptyRead.epoch, null);
  assert.equal(emptyRead.revision, 0);
  assert.equal(emptyRead.stateHash, null);
  assert.equal(emptyRead.lastCheckpointRevision, 0);
  assert.equal(emptyRead.earliestLogFromRevision, 0);
  assert.equal(emptyRead.retainedPatchCount, 0);
  assert.equal(emptyRead.retainedLogBytes, 0);
  assert.equal(emptyRead.snapshotData, null);
  assert.equal(store._regions.size, 0);

  // Missing expectedBaseHash, empty string, bogus hash, or non-zero expectedRevision on empty partition reject.
  assert.deepEqual(
    port.prepare({ regionId: 'quiet_steppe', expectedRevision: 0, epoch: 1, operations: [makeFlagOp('f1', true)] }),
    { ok: false, reason: 'missing_base_hash' }
  );
  assert.deepEqual(
    port.prepare({ regionId: 'quiet_steppe', expectedRevision: 0, expectedBaseHash: '', epoch: 1, operations: [makeFlagOp('f1', true)] }),
    { ok: false, reason: 'invalid_base_hash' }
  );
  assert.deepEqual(
    port.prepare({ regionId: 'quiet_steppe', expectedRevision: 0, expectedBaseHash: '  ', epoch: 1, operations: [makeFlagOp('f1', true)] }),
    { ok: false, reason: 'invalid_base_hash' }
  );
  assert.deepEqual(
    port.prepare({ regionId: 'quiet_steppe', expectedRevision: 0, expectedBaseHash: 123, epoch: 1, operations: [makeFlagOp('f1', true)] }),
    { ok: false, reason: 'invalid_base_hash' }
  );
  assert.deepEqual(
    port.prepare({ regionId: 'quiet_steppe', expectedRevision: 0, expectedBaseHash: 'rhash_v1_fabricated', epoch: 1, operations: [makeFlagOp('f1', true)] }),
    { ok: false, reason: 'stale_base_revision' }
  );
  assert.deepEqual(
    port.prepare({ regionId: 'quiet_steppe', expectedRevision: 1, expectedBaseHash: null, epoch: 1, operations: [makeFlagOp('f1', true)] }),
    { ok: false, reason: 'missing_base_hash' }
  );
  assert.deepEqual(
    port.prepare({ regionId: 'quiet_steppe', expectedRevision: 1, expectedBaseHash: 'rhash_v1_abc', epoch: 1, operations: [makeFlagOp('f1', true)] }),
    { ok: false, reason: 'stale_base_revision' }
  );
  assert.equal(store._regions.size, 0);
  assert.equal(store._nextOpSeq, 1);

  // Staged prepare on empty partition does NOT create the region until commit.
  const exactEmptyHash = computeRegionStateHash({
    regionKey: key,
    epoch: 3,
    revision: 0,
    baseTerrainHash: '',
    snapshotData: createEmptyRegionSnapshotData(),
  });
  const stagedWithExactHash = port.prepare({
    regionId: 'quiet_steppe',
    expectedRevision: 0,
    expectedBaseHash: exactEmptyHash,
    epoch: 3,
    operations: [makeFlagOp('f1', true)],
  });
  assert.equal(stagedWithExactHash.ok, true);
  assert.equal(Object.isFrozen(stagedWithExactHash), true);
  assert.deepEqual(Object.keys(stagedWithExactHash).sort(), ['cancel', 'commit', 'ok']);
  assert.equal(store._regions.size, 0);
  assert.equal(store._nextOpSeq, 1);
  assert.deepEqual(stagedWithExactHash.cancel(), { ok: true, cancelled: true });
  assert.equal(store._regions.size, 0);

  // Commit on empty partition with expectedBaseHash: null creates it with store's rev-0 hash and explicit epoch.
  const staged = port.prepare({
    regionId: 'quiet_steppe',
    expectedRevision: 0,
    expectedBaseHash: null,
    epoch: 3,
    operations: [makeFlagOp('f_init', true)],
  });
  assert.equal(staged.ok, true);
  assert.equal(store._regions.size, 0);
  const patch = staged.commit();
  assert.equal(patch.ok, undefined);
  assert.equal(patch.epoch, 3);
  assert.equal(patch.fromRevision, 0);
  assert.equal(patch.toRevision, 1);
  assert.equal(patch.baseHash, exactEmptyHash);

  // Existing partition (even at rev 0 after ensureRegion) rejects expectedBaseHash: null.
  const ensuredKey = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'ensured_basin' };
  const ensuredBaseHash = store.ensureRegion(ensuredKey, {
    epoch: 1,
    baseTerrainHash: 'terrain_digest_7',
  }).stateHash;
  assert.deepEqual(
    port.prepare({
      regionId: 'ensured_basin',
      expectedRevision: 0,
      expectedBaseHash: null,
      epoch: 1,
      operations: [makeFlagOp('f2', true)],
    }),
    { ok: false, reason: 'stale_base_revision' }
  );
  const ensuredPrep = port.prepare({
    regionId: 'ensured_basin',
    expectedRevision: 0,
    expectedBaseHash: ensuredBaseHash,
    epoch: 1,
    operations: [makeFlagOp('f2', true)],
  });
  assert.equal(ensuredPrep.ok, true);
  assert.equal(ensuredPrep.commit().baseHash, ensuredBaseHash);

  // Snapshot from read() is deeply frozen and immune to mutation.
  const liveRead = port.read('quiet_steppe');
  assert.equal(Object.isFrozen(liveRead.regionKey), true);
  assert.equal(Object.isFrozen(liveRead.snapshotData), true);
  assert.equal(Object.isFrozen(liveRead.snapshotData.worldFlags), true);
  assert.throws(() => {
    liveRead.snapshotData.worldFlags.f_init = false;
  }, TypeError);
  assert.equal(store.getRegionSnapshot(key).snapshotData.worldFlags.f_init, true);
});

test('boolean flags, frozen operation kinds, identities, privacy, and participant redaction are strictly enforced', () => {
  const store = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 40000 });
  const port = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 0, floorId: 0 });
  const regionKey = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'amber_watch' };
  const token = formatRegionKeyToken(regionKey);

  const attempt = (operations) =>
    port.prepare({
      regionId: 'amber_watch',
      expectedRevision: 0,
      expectedBaseHash: null,
      epoch: 1,
      operations,
    });

  // Malformed boolean flags (including missing value, non-boolean, extra metadata, legacy RareEncounter key, disguised entityId).
  const badFlags = [
    { kind: 'world.flag.set', entityId: 'wf_stage', gameSeconds: 1, payload: {} },
    { kind: 'world.flag.set', entityId: 'wf_stage', gameSeconds: 1, payload: { value: 'omen_warning' } },
    { kind: 'world.flag.set', entityId: 'wf_stage', gameSeconds: 1, payload: { value: 1 } },
    { kind: 'world.flag.set', entityId: 'wf_stage', gameSeconds: 1, payload: { value: 0 } },
    { kind: 'world.flag.set', entityId: 'wf_stage', gameSeconds: 1, payload: { value: null } },
    { kind: 'world.flag.set', entityId: 'wf_stage', gameSeconds: 1, payload: { value: true, stage: 'omen_warning' } },
    { kind: 'world.flag.set', entityId: 'wf_stage', gameSeconds: 1, payload: { value: true, summaryZh: 'legacy_meta' } },
    { kind: 'world.flag.set', entityId: 'wf_stage', gameSeconds: 1, payload: { value: true, flagKey: 'a', flagId: 'b' } },
    { kind: 'world.flag.set', entityId: 'terrain.elevation', gameSeconds: 1, payload: { value: true } },
    { kind: 'world.flag.set', entityId: 'status.buff_1', gameSeconds: 1, payload: { value: true } },
    { kind: 'world.flag.set', entityId: 'voxel.cell', gameSeconds: 1, payload: { value: true } },
  ];
  for (const op of badFlags) {
    const res = attempt([op]);
    assert.equal(res.ok, false, `expected reject for ${JSON.stringify(op)}`);
    assert.equal(res.reason, 'disguised_world_flag');
    assert.equal(res.storage, 'world_systems_slice');
  }

  // Unsupported and legacy custom.* kinds are rejected.
  for (const badKind of [
    'warfront.stage.changed',
    'custom.warfront.advance',
    'custom.ecology.beast.spawned',
    'custom.deepwell.floor.reached',
    'encounter.hidden',
    'private.stash.mutated',
  ]) {
    const res = attempt([{ kind: badKind, entityId: 'e1', gameSeconds: 1, payload: {} }]);
    assert.deepEqual(res, {
      ok: false,
      reason: 'unsupported_region_operation',
      storage: 'world_systems_slice',
    });
  }

  // Store-owned revision, duplicate opId, batch shape, unknown fields, and identities.
  assert.deepEqual(port.prepare(undefined), { ok: false, reason: 'invalid_prepare_request' });
  for (const badEpoch of [undefined, null, -1, 1.5, Number.NaN, '1']) {
    assert.deepEqual(
      port.prepare({
        regionId: 'amber_watch',
        expectedRevision: 0,
        expectedBaseHash: null,
        epoch: badEpoch,
        operations: [makeFlagOp('a', true)],
      }),
      { ok: false, reason: 'invalid_epoch' }
    );
  }
  for (const badRev of [undefined, null, -1, 0.5, Number.NaN, '0']) {
    assert.deepEqual(
      port.prepare({
        regionId: 'amber_watch',
        expectedRevision: badRev,
        expectedBaseHash: null,
        epoch: 1,
        operations: [makeFlagOp('a', true)],
      }),
      { ok: false, reason: 'invalid_expected_revision' }
    );
  }
  assert.deepEqual(attempt([]), { ok: false, reason: 'invalid_operations_batch' });
  assert.deepEqual(attempt('not_array'), { ok: false, reason: 'invalid_operations_batch' });
  const sparse = [makeFlagOp('a', true), makeFlagOp('b', false)];
  delete sparse[1];
  assert.deepEqual(attempt(sparse), { ok: false, reason: 'invalid_operations_batch' });
  assert.deepEqual(
    attempt([makeFlagOp('a', true, { revision: 1 })]),
    { ok: false, reason: 'invalid_revision' }
  );
  assert.deepEqual(
    attempt([makeFlagOp('a', true, { opId: 'rop_dup' }), makeFlagOp('b', false, { opId: 'rop_dup' })]),
    { ok: false, reason: 'duplicate_op_id' }
  );
  assert.deepEqual(
    attempt([{ kind: 'plot.object.placed', entityId: 'p1', gameSeconds: 1, worldId: WORLD_A, payload: {} }]),
    { ok: false, reason: 'unknown_field' }
  );
  assert.deepEqual(
    port.prepare({
      regionId: 'amber_watch',
      expectedRevision: 0,
      expectedBaseHash: null,
      epoch: 1,
      timestampMs: 99999,
      operations: [makeFlagOp('a', true)],
    }),
    { ok: false, reason: 'unknown_field' }
  );
  assert.deepEqual(
    attempt([makeFlagOp('a', true, { actorId: PASS_A })]),
    { ok: false, reason: 'invalid_actor_id' }
  );
  assert.deepEqual(
    attempt([makeFlagOp('a', true, { actorId: 'raw_actor' })]),
    { ok: false, reason: 'invalid_actor_id' }
  );
  assert.deepEqual(
    attempt([makeFlagOp('a', true, { passportId: ACTOR_A })]),
    { ok: false, reason: 'invalid_passport_id' }
  );
  assert.deepEqual(
    attempt([{ kind: 'encounter.revealed', entityId: 'e1', gameSeconds: 1, participantPeerIds: [PASS_A], payload: {} }]),
    { ok: false, reason: 'invalid_participant_peer_ids' }
  );
  assert.deepEqual(
    attempt([{ kind: 'encounter.revealed', entityId: 'e1', gameSeconds: 1, participantPassportIds: [PEER_A], payload: {} }]),
    { ok: false, reason: 'invalid_participant_passport_ids' }
  );
  assert.deepEqual(
    attempt([{ kind: 'plot.object.placed', entityId: 'p1', gameSeconds: 1, payload: { worldId: WORLD_B } }]),
    { ok: false, reason: 'cross_world_identity' }
  );
  assert.deepEqual(
    attempt([{
      kind: 'encounter.revealed',
      entityId: 'e1',
      gameSeconds: 1,
      participantPassportIds: [PASS_A],
      redactedForNonParticipants: false,
      payload: { clue: 'x' },
    }]),
    { ok: false, reason: 'conflicting_redaction_flag' }
  );

  // Getters on request and operation are never invoked.
  let getterHits = 0;
  const getterOp = { kind: 'plot.object.placed', entityId: 'g1', gameSeconds: 1 };
  Object.defineProperty(getterOp, 'payload', {
    enumerable: true,
    get() {
      getterHits += 1;
      return {};
    },
  });
  assert.equal(attempt([getterOp]).ok, false);
  const getterReq = { regionId: 'amber_watch', expectedRevision: 0, expectedBaseHash: null, operations: [makeFlagOp('a', true)] };
  Object.defineProperty(getterReq, 'epoch', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 1;
    },
  });
  assert.deepEqual(port.prepare(getterReq), { ok: false, reason: 'invalid_prepare_request' });
  assert.equal(getterHits, 0);

  // Privacy blocking: public secrets, credentials, journals, unrevealed encounters, spoofed __redacted.
  const publicPrivatePayloads = [
    { privateStash: { gold: 500 } },
    { nested: { rawSeed: 'seed_secret' } },
    { items: [{ hiddenFortune: 0.9 }] },
    { credentials: 'tok_123' },
    { authToken: 'bearer_xyz' },
    { privateJournal: ['entry 1'] },
    { journalEntry: { title: 'secret note' } },
    { secretObjective: 'find_hidden_vault' },
    { hiddenObjectives: ['a'] },
    { privateNote: 'do not share' },
    { secretEncounter: true, revealed: false },
    { visibility: 'undiscovered' },
    { isPrivateStash: true },
    { __redacted: true, commitment: 'pcommit_fake' },
  ];
  for (const payload of publicPrivatePayloads) {
    const res = attempt([{ kind: 'quest.branch.resolved', entityId: 'q1', gameSeconds: 1, payload }]);
    assert.deepEqual(res, { ok: false, reason: 'privacy_blocked' }, `expected block for ${JSON.stringify(payload)}`);
  }

  // Always-forbidden keys remain blocked even when redactedForNonParticipants is true.
  for (const payload of [
    { privateStash: 'nope' },
    { rawSeed: 'nope' },
    { credentials: 'nope' },
    { authToken: 'nope' },
    { secretEncounter: true, revealed: false },
    { __redacted: true, commitment: 'pcommit_fake' },
  ]) {
    const res = attempt([{
      kind: 'encounter.revealed',
      entityId: 'e1',
      gameSeconds: 1,
      redactedForNonParticipants: true,
      participantPassportIds: [PASS_A],
      payload,
    }]);
    assert.deepEqual(res, { ok: false, reason: 'privacy_blocked' });
  }
  assert.equal(store._regions.size, 0);

  // Valid batch: boolean stage flags (old false, new true), placement, and participant-restricted intel.
  const inputOps = [
    makeFlagOp('wf_c1_stage_omen_warning', false, { actorId: ACTOR_A, passportId: PASS_A }),
    makeFlagOp('wf_c1_stage_frontline_advance', true, { actorId: ACTOR_A, passportId: PASS_A }),
    {
      kind: 'encounter.revealed',
      entityId: 'wf_c1_scout_intel',
      actorId: ACTOR_A,
      passportId: PASS_A,
      participantPeerIds: [PEER_A],
      participantPassportIds: [PASS_A],
      redactedForNonParticipants: true,
      gameSeconds: 121,
      payload: { clue: 'ridge_signal_north', secretObjective: 'escort_envoy' },
    },
  ];
  const staged = attempt(inputOps);
  assert.equal(staged.ok, true);

  // Mutating caller inputs after prepare cannot alter the staged commit.
  inputOps[0].payload.value = true;
  inputOps[2].payload.clue = 'tampered';
  inputOps[2].participantPassportIds.push(PASS_B);

  const patch = staged.commit();
  assert.equal(patch.toRevision, 3);
  assert.equal(patch.operations[0].payload.value, false);
  assert.equal(patch.operations[1].payload.value, true);
  assert.equal(patch.operations[2].payload.clue, 'ridge_signal_north');
  assert.equal(patch.operations[2].redactedForNonParticipants, true);

  // Mutating returned patch cannot affect store or idempotent double commit.
  patch.operations[2].payload.clue = 'mutated_return';
  const patchAgain = staged.commit();
  assert.equal(patchAgain.operations[2].payload.clue, 'ridge_signal_north');

  // Snapshot stores only commitment for the restricted op, never raw private payload.
  const snap = port.read('amber_watch');
  assert.equal(snap.snapshotData.worldFlags.wf_c1_stage_omen_warning, false);
  assert.equal(snap.snapshotData.worldFlags.wf_c1_stage_frontline_advance, true);
  assert.equal(snap.snapshotData.encounters.wf_c1_scout_intel, undefined);
  assert.equal(typeof snap.snapshotData.privateCommitments.wf_c1_scout_intel.commitment, 'string');
  assert.equal(JSON.stringify(snap.snapshotData).includes('ridge_signal_north'), false);

  // Participant receives full payload; non-participant receives redacted commitment in both sync frame & catch-up.
  store.subscribePeer({ peerId: PEER_A, passportId: PASS_A, regionKey, lastAckedRevision: 0 });
  store.subscribePeer({ peerId: PEER_B, passportId: PASS_B, regionKey, lastAckedRevision: 0 });
  const frameA = store.buildDeltaSyncFrameForPeer(PEER_A, { passportId: PASS_A });
  const frameB = store.buildDeltaSyncFrameForPeer(PEER_B, { passportId: PASS_B });
  assert.equal(frameA.regionPatches[0].operations[2].payload.clue, 'ridge_signal_north');
  assert.equal(frameB.regionPatches[0].operations[2].payload.__redacted, true);
  assert.equal(frameB.regionPatches[0].operations[2].payload.clue, undefined);
  assert.equal(frameB.regionPatches[0].operations[2].payload.secretObjective, undefined);

  const catchupA = store.buildReconnectCatchupEnvelope({
    peerId: PEER_A,
    passportId: PASS_A,
    clientRevisions: { [token]: 0 },
  });
  const catchupB = store.buildReconnectCatchupEnvelope({
    peerId: PEER_B,
    passportId: PASS_B,
    clientRevisions: { [token]: 0 },
  });
  assert.equal(catchupA.trailingPatches[0].operations[2].payload.clue, 'ridge_signal_north');
  assert.equal(catchupB.trailingPatches[0].operations[2].payload.__redacted, true);

  // Both peers verify the exact same stateHash via RegionCheckpointManager.
  const verifier = new RegionCheckpointManager({ worldId: WORLD_A });
  const restoredA = verifier.restoreAndVerifyRegionState({
    regionKey,
    epoch: 1,
    trailingPatches: catchupA.trailingPatches,
  });
  const restoredB = verifier.restoreAndVerifyRegionState({
    regionKey,
    epoch: 1,
    trailingPatches: catchupB.trailingPatches,
  });
  assert.equal(restoredA.stateHash, patch.resultHash);
  assert.equal(restoredB.stateHash, patch.resultHash);
});

test('stale commits, epoch/world drift, lifecycle idempotency, re-entrancy, checkpoint failure rollback, and untouched sibling regions', () => {
  const regionA = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'cedar_front' };
  const siblingSameLayer = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'untouched_valley' };
  const siblingOtherDomain = { worldId: WORLD_A, domainId: 1, floorId: 0, regionId: 'cedar_front' };

  let chkMode = 'normal';
  let clockMs = 50000;
  let inClockCallback = null;
  let inChkCallback = null;

  const chkMgr = new RegionCheckpointManager({ worldId: WORLD_A, nowMs: () => clockMs });
  const origCreateChk = chkMgr.createCheckpoint.bind(chkMgr);
  chkMgr.createCheckpoint = (params) => {
    if (inChkCallback) {
      const fn = inChkCallback;
      inChkCallback = null;
      fn();
    }
    if (chkMode === 'throw_after_partial') {
      origCreateChk(params);
      const err = new Error('checkpoint_disk_full');
      err.reason = 'checkpoint_disk_full';
      throw err;
    }
    if (chkMode === 'promise_after_partial') {
      origCreateChk(params);
      return Promise.resolve({ revision: params.revision, stateHash: params.stateHash });
    }
    if (chkMode === 'invalid_after_partial') {
      origCreateChk(params);
      return { revision: 999, stateHash: 'rhash_wrong' };
    }
    if (chkMode === 'null') {
      return null;
    }
    return origCreateChk(params);
  };

  const store = new RegionDeltaStore({
    worldId: WORLD_A,
    checkpointIntervalRevisions: 2,
    checkpointManager: chkMgr,
    nowMs: () => {
      if (inClockCallback) {
        const fn = inClockCallback;
        inClockCallback = null;
        fn();
      }
      return clockMs;
    },
  });
  const twin = new RegionDeltaStore({
    worldId: WORLD_A,
    checkpointIntervalRevisions: 2,
    nowMs: () => clockMs,
  });

  const port = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 0, floorId: 0 });
  const twinPort = createWarfrontRegionPort({ store: twin, worldId: WORLD_A, domainId: 0, floorId: 0 });

  // Populate sibling regions and attach trap getters to verify zero inspection/cloning.
  store.appendOperation(siblingSameLayer, makeFlagOp('sib_flag', true));
  store.appendOperation(siblingOtherDomain, makeFlagOp('sub_flag', true));
  twin.appendOperation(siblingSameLayer, makeFlagOp('sib_flag', true));
  twin.appendOperation(siblingOtherDomain, makeFlagOp('sub_flag', true));

  const sibEntry1 = store._regions.get(formatRegionKeyToken(siblingSameLayer));
  const sibEntry2 = store._regions.get(formatRegionKeyToken(siblingOtherDomain));
  const sibSnapRef1 = sibEntry1.snapshotData;
  const sibPatchRef1 = sibEntry1.patches;
  const sibSnapRef2 = sibEntry2.snapshotData;
  const sibPatchRef2 = sibEntry2.patches;
  let siblingTrapHits = 0;
  for (const entry of [sibEntry1, sibEntry2]) {
    Object.defineProperty(entry.snapshotData.worldFlags, 'trap', {
      enumerable: true,
      get() {
        siblingTrapHits += 1;
        return true;
      },
    });
  }

  // Cancel-then-commit and double-cancel leave exact twin parity.
  const cancelled = port.prepare({
    regionId: 'cedar_front',
    expectedRevision: 0,
    expectedBaseHash: null,
    epoch: 1,
    operations: [makeFlagOp('wf_cancel', true)],
  });
  assert.equal(cancelled.ok, true);
  assert.deepEqual(cancelled.cancel(), { ok: true, cancelled: true });
  assert.deepEqual(cancelled.cancel(), { ok: true, cancelled: true });
  assert.deepEqual(cancelled.commit(), { ok: false, reason: 'already_cancelled' });

  // Overlapping prepares on empty regionA: first wins, second rejects as stale.
  const p1 = port.prepare({
    regionId: 'cedar_front',
    expectedRevision: 0,
    expectedBaseHash: null,
    epoch: 1,
    operations: [makeFlagOp('wf_step_1', true)],
  });
  const p2 = port.prepare({
    regionId: 'cedar_front',
    expectedRevision: 0,
    expectedBaseHash: null,
    epoch: 1,
    operations: [makeFlagOp('wf_step_conflict', true)],
  });
  assert.equal(p1.ok, true);
  assert.equal(p2.ok, true);
  const patch1 = p1.commit();
  assert.equal(patch1.toRevision, 1);
  assert.deepEqual(p1.cancel(), { ok: false, reason: 'already_committed' });
  assert.deepEqual(p2.commit(), { ok: false, reason: 'stale_base_revision' });
  assert.deepEqual(p2.commit(), { ok: false, reason: 'stale_base_revision' });
  assert.deepEqual(p2.cancel(), { ok: false, reason: 'already_rejected' });

  const twinPatch1 = twinPort
    .prepare({
      regionId: 'cedar_front',
      expectedRevision: 0,
      expectedBaseHash: null,
      epoch: 1,
      operations: [makeFlagOp('wf_step_1', true)],
    })
    .commit();
  assert.deepEqual(patch1, twinPatch1);

  // Stale expectedRevision / expectedBaseHash on existing partition rejected at prepare.
  assert.deepEqual(
    port.prepare({
      regionId: 'cedar_front',
      expectedRevision: 0,
      expectedBaseHash: patch1.resultHash,
      epoch: 1,
      operations: [makeFlagOp('x', true)],
    }),
    { ok: false, reason: 'stale_base_revision' }
  );
  assert.deepEqual(
    port.prepare({
      regionId: 'cedar_front',
      expectedRevision: 1,
      expectedBaseHash: 'rhash_v1_stale',
      epoch: 1,
      operations: [makeFlagOp('x', true)],
    }),
    { ok: false, reason: 'stale_base_revision' }
  );

  // Rev 2 triggers periodic checkpoint; verify every failure mode rolls back completely.
  const baselineA = snapshotStoreState(store, regionA);
  for (const mode of ['throw_after_partial', 'promise_after_partial', 'invalid_after_partial', 'null']) {
    chkMode = mode;
    const prep = port.prepare({
      regionId: 'cedar_front',
      expectedRevision: 1,
      expectedBaseHash: patch1.resultHash,
      epoch: 1,
      operations: [makeFlagOp('wf_step_2', true)],
    });
    assert.equal(prep.ok, true, `prepare failed for ${mode}`);
    const out = prep.commit();
    assert.equal(out.ok, false, `commit unexpectedly succeeded for ${mode}`);
    assert.deepEqual(prep.commit(), out, `failure not terminal for ${mode}`);
    assert.deepEqual(prep.cancel(), { ok: false, reason: 'already_rejected' });
    assert.deepEqual(snapshotStoreState(store, regionA), baselineA, `store drifted for ${mode}`);
  }
  chkMode = 'normal';

  // Async checkpointManager rejected during prepare when checkpoint is due.
  const savedCreateChk = chkMgr.createCheckpoint;
  chkMgr.createCheckpoint = async () => ({ revision: 2, stateHash: 'x' });
  assert.deepEqual(
    port.prepare({
      regionId: 'cedar_front',
      expectedRevision: 1,
      expectedBaseHash: patch1.resultHash,
      epoch: 1,
      operations: [makeFlagOp('wf_step_2', true)],
    }),
    { ok: false, reason: 'checkpoint_manager_async_unsupported' }
  );
  chkMgr.createCheckpoint = savedCreateChk;

  // Re-entrancy inside prepare (via nowMs) and inside commit (via createCheckpoint).
  const observed = {};
  const bystander = port.prepare({
    regionId: 'bystander_ridge',
    expectedRevision: 0,
    expectedBaseHash: null,
    epoch: 1,
    operations: [makeFlagOp('by_1', true)],
  });
  assert.equal(bystander.ok, true);

  inClockCallback = () => {
    observed.readInPrepare = port.read('cedar_front');
    observed.prepareInPrepare = port.prepare({
      regionId: 'cedar_front',
      expectedRevision: 1,
      expectedBaseHash: patch1.resultHash,
      epoch: 1,
      operations: [makeFlagOp('re', true)],
    });
    observed.commitInPrepare = bystander.commit();
    observed.cancelInPrepare = bystander.cancel();
  };
  const prep2 = port.prepare({
    regionId: 'cedar_front',
    expectedRevision: 1,
    expectedBaseHash: patch1.resultHash,
    epoch: 1,
    operations: [makeFlagOp('wf_step_2', true)],
  });
  assert.equal(prep2.ok, true);
  assert.deepEqual(observed.readInPrepare, { ok: false, reason: 'reentrant_region_port_operation' });
  assert.deepEqual(observed.prepareInPrepare, { ok: false, reason: 'reentrant_region_port_operation' });
  assert.deepEqual(observed.commitInPrepare, { ok: false, reason: 'reentrant_region_port_operation' });
  assert.deepEqual(observed.cancelInPrepare, { ok: false, reason: 'reentrant_region_port_operation' });

  inChkCallback = () => {
    observed.readInCommit = port.read('cedar_front');
    observed.prepareInCommit = port.prepare({
      regionId: 'cedar_front',
      expectedRevision: 1,
      expectedBaseHash: patch1.resultHash,
      epoch: 1,
      operations: [makeFlagOp('re2', true)],
    });
    observed.selfCommitInCommit = prep2.commit();
    observed.selfCancelInCommit = prep2.cancel();
    observed.bystanderCommitInCommit = bystander.commit();
  };
  const patch2 = prep2.commit();
  assert.equal(patch2.toRevision, 2);
  assert.deepEqual(observed.readInCommit, { ok: false, reason: 'reentrant_region_port_operation' });
  assert.deepEqual(observed.prepareInCommit, { ok: false, reason: 'reentrant_region_port_operation' });
  assert.deepEqual(observed.selfCommitInCommit, { ok: false, reason: 'reentrant_region_port_operation' });
  assert.deepEqual(observed.selfCancelInCommit, { ok: false, reason: 'reentrant_region_port_operation' });
  assert.deepEqual(observed.bystanderCommitInCommit, { ok: false, reason: 'reentrant_region_port_operation' });

  // Twin parity after all failed checkpoints, cancellations, stale commits, and re-entrancy attempts.
  const twinPatch2 = twinPort
    .prepare({
      regionId: 'cedar_front',
      expectedRevision: 1,
      expectedBaseHash: twinPatch1.resultHash,
      epoch: 1,
      operations: [makeFlagOp('wf_step_2', true)],
    })
    .commit();
  assert.deepEqual(patch2, twinPatch2);
  assert.deepEqual(snapshotStoreState(store, regionA), snapshotStoreState(twin, regionA));

  // Bystander handle stayed staged across re-entrancy rejection and commits cleanly afterward.
  assert.equal(bystander.commit().toRevision, 1);

  // Direct store._busy re-entrancy (from a direct store call) leaves port handle staged.
  const stagedDirect = port.prepare({
    regionId: 'direct_busy_ridge',
    expectedRevision: 0,
    expectedBaseHash: null,
    epoch: 1,
    operations: [makeFlagOp('db_1', true)],
  });
  assert.equal(stagedDirect.ok, true);
  let directBusyCommit = null;
  let directBusyCancel = null;
  inClockCallback = () => {
    directBusyCommit = stagedDirect.commit();
    directBusyCancel = stagedDirect.cancel();
  };
  store.appendOperation(
    { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'other_trigger' },
    makeFlagOp('t', true)
  );
  assert.deepEqual(directBusyCommit, { ok: false, reason: 'reentrant_region_store_operation' });
  assert.deepEqual(directBusyCancel, { ok: false, reason: 'reentrant_region_store_operation' });
  assert.deepEqual(stagedDirect.cancel(), { ok: true, cancelled: true });

  // Sibling regions were never cloned, replaced, or inspected via trap getters.
  assert.equal(sibEntry1.snapshotData, sibSnapRef1);
  assert.equal(sibEntry1.patches, sibPatchRef1);
  assert.equal(sibEntry2.snapshotData, sibSnapRef2);
  assert.equal(sibEntry2.patches, sibPatchRef2);
  assert.equal(siblingTrapHits, 0);

  // Drift between prepare and commit: ensureRegion terrain mismatch, epoch drift, region removal, worldId mutation.
  const emptyPrep = port.prepare({
    regionId: 'drift_empty',
    expectedRevision: 0,
    expectedBaseHash: null,
    epoch: 1,
    operations: [makeFlagOp('d1', true)],
  });
  store.ensureRegion(
    { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'drift_empty' },
    { epoch: 1, baseTerrainHash: 'unexpected_terrain' }
  );
  assert.deepEqual(emptyPrep.commit(), { ok: false, reason: 'stale_base_revision' });

  const emptyEpochPrep = port.prepare({
    regionId: 'drift_empty_epoch',
    expectedRevision: 0,
    expectedBaseHash: null,
    epoch: 1,
    operations: [makeFlagOp('d2', true)],
  });
  store.ensureRegion(
    { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'drift_empty_epoch' },
    { epoch: 2 }
  );
  assert.deepEqual(emptyEpochPrep.commit(), { ok: false, reason: 'stale_epoch' });

  const snap2 = port.read('cedar_front');
  const epochDriftPrep = port.prepare({
    regionId: 'cedar_front',
    expectedRevision: snap2.revision,
    expectedBaseHash: snap2.stateHash,
    epoch: 1,
    operations: [makeFlagOp('d3', true)],
  });
  store._regions.get(formatRegionKeyToken(regionA)).epoch = 2;
  assert.deepEqual(epochDriftPrep.commit(), { ok: false, reason: 'stale_epoch' });

  const removePrep = port.prepare({
    regionId: 'cedar_front',
    expectedRevision: snap2.revision,
    expectedBaseHash: snap2.stateHash,
    epoch: 2,
    operations: [makeFlagOp('d4', true)],
  });
  store._regions.delete(formatRegionKeyToken(regionA));
  assert.deepEqual(removePrep.commit(), { ok: false, reason: 'stale_base_revision' });

  const worldDriftPrep = port.prepare({
    regionId: 'world_drift_zone',
    expectedRevision: 0,
    expectedBaseHash: null,
    epoch: 1,
    operations: [makeFlagOp('d5', true)],
  });
  store.worldId = WORLD_B;
  assert.deepEqual(worldDriftPrep.commit(), { ok: false, reason: 'stale_world_id' });
  assert.deepEqual(port.read('world_drift_zone'), { ok: false, reason: 'stale_world_id' });
  assert.deepEqual(
    port.prepare({
      regionId: 'world_drift_zone',
      expectedRevision: 0,
      expectedBaseHash: null,
      epoch: 1,
      operations: [makeFlagOp('d6', true)],
    }),
    { ok: false, reason: 'stale_world_id' }
  );
});

test('wrapped store contract rejects async, throwing, and malformed read/prepare/commit/cancel results', () => {
  const realKey = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'mock_zone' };
  let readMode = 'null';
  let prepMode = 'ok';
  let commitMode = 'ok';
  let cancelMode = 'ok';
  let cleanupCancelled = 0;
  let storeRef = null;
  let portRef = null;
  let reenterReadResult = null;

  const mockStore = {
    worldId: WORLD_A,
    getRegionSnapshot() {
      switch (readMode) {
        case 'reenter':
          reenterReadResult = portRef.prepare({
            regionId: 'mock_zone',
            expectedRevision: 0,
            expectedBaseHash: null,
            epoch: 1,
            operations: [makeFlagOp('r', true)],
          });
          return null;
        case 'throw':
          throw new Error('read_io');
        case 'promise_resolve':
          return Promise.resolve(null);
        case 'promise_reject':
          return Promise.reject(new Error('read_async_err'));
        case 'bad_type':
          return 'not_a_snapshot';
        case 'wrong_key':
          return {
            key: { ...realKey, regionId: 'other_zone' },
            epoch: 0,
            revision: 0,
            stateHash: 'rhash_x',
            snapshotData: {},
          };
        case 'wrong_token':
          return {
            key: realKey,
            token: 'wrong_token',
            epoch: 0,
            revision: 0,
            stateHash: 'rhash_x',
            snapshotData: {},
          };
        case 'bad_hash':
          return {
            key: realKey,
            epoch: 0,
            revision: 0,
            stateHash: '',
            snapshotData: {},
          };
        case 'bad_counter':
          return {
            key: realKey,
            epoch: 0,
            revision: 0,
            stateHash: 'rhash_x',
            lastCheckpointRevision: -1,
            snapshotData: {},
          };
        case 'getter_data': {
          const data = {};
          Object.defineProperty(data, 'x', { enumerable: true, get: () => 1 });
          return { key: realKey, epoch: 0, revision: 0, stateHash: 'rhash_x', snapshotData: data };
        }
        case 'minimal_valid':
          return { key: realKey, epoch: 1, revision: 0, stateHash: 'rhash_min', snapshotData: {} };
        default:
          return null;
      }
    },
    prepareOperations(_rk, ops) {
      switch (prepMode) {
        case 'throw':
          throw new Error('prep_boom');
        case 'promise_resolve':
          return Promise.resolve({ ok: true, commit: () => ({}), cancel: () => {} });
        case 'promise_reject':
          return Promise.reject(new Error('prep_async_err'));
        case 'null':
          return null;
        case 'ok_false':
          return { ok: false, reason: 'locked' };
        case 'ok_string':
          return { ok: 'yes' };
        case 'missing_commit':
          return { ok: true, cancel: () => { cleanupCancelled += 1; } };
        case 'missing_cancel':
          return { ok: true, commit: () => ({}) };
        case 'async_commit':
          return { ok: true, commit: async () => ({}), cancel: () => { cleanupCancelled += 1; } };
        case 'async_cancel':
          return { ok: true, commit: () => ({}), cancel: async () => {} };
        default:
          return {
            ok: true,
            commit() {
              switch (commitMode) {
                case 'throw':
                  throw new Error('commit_boom');
                case 'promise_resolve':
                  return Promise.resolve({});
                case 'promise_reject':
                  return Promise.reject(new Error('commit_async_err'));
                case 'ok_false':
                  return { ok: false, reason: 'denied' };
                case 'ok_true_bare':
                  return { ok: true };
                case 'wrong_epoch':
                  return {
                    ...realKey,
                    epoch: 99,
                    fromRevision: 0,
                    toRevision: 1,
                    baseHash: 'rhash_0',
                    resultHash: 'rhash_1',
                    operations: [{ opId: ops[0].opId || 'rop_1', revision: 1 }],
                  };
                case 'wrong_op_id':
                  return {
                    ...realKey,
                    epoch: 1,
                    fromRevision: 0,
                    toRevision: 1,
                    baseHash: 'rhash_0',
                    resultHash: 'rhash_1',
                    operations: [{ opId: 'rop_other', revision: 1 }],
                  };
                case 'wrong_span':
                  return {
                    ...realKey,
                    epoch: 1,
                    fromRevision: 0,
                    toRevision: 2,
                    baseHash: 'rhash_0',
                    resultHash: 'rhash_1',
                    operations: [{ opId: ops[0].opId || 'rop_1', revision: 1 }],
                  };
                default:
                  return {
                    ...realKey,
                    epoch: 1,
                    fromRevision: 0,
                    toRevision: 1,
                    baseHash: 'rhash_0',
                    resultHash: 'rhash_1',
                    operations: [{ opId: ops[0].opId || 'rop_1', revision: 1 }],
                  };
              }
            },
            cancel() {
              cleanupCancelled += 1;
              switch (cancelMode) {
                case 'throw':
                  throw new Error('cancel_boom');
                case 'promise_reject':
                  return Promise.reject(new Error('cancel_async_err'));
                case 'ok_false':
                  return { ok: false, reason: 'cancel_denied' };
                default:
                  return { ok: true };
              }
            },
          };
      }
    },
  };
  storeRef = mockStore;
  const port = createWarfrontRegionPort({ store: storeRef, worldId: WORLD_A, domainId: 0, floorId: 0 });
  portRef = port;

  // Read re-entrancy and error modes.
  readMode = 'reenter';
  assert.equal(port.read('mock_zone').ok, true);
  assert.deepEqual(reenterReadResult, { ok: false, reason: 'reentrant_region_port_operation' });

  for (const [mode, reason] of [
    ['throw', 'store_read_error'],
    ['promise_resolve', 'store_async_unsupported'],
    ['promise_reject', 'store_async_unsupported'],
    ['bad_type', 'store_invalid_snapshot'],
    ['wrong_key', 'store_invalid_snapshot'],
    ['wrong_token', 'store_invalid_snapshot'],
    ['bad_hash', 'store_invalid_snapshot'],
    ['bad_counter', 'store_invalid_snapshot'],
    ['getter_data', 'store_invalid_snapshot'],
  ]) {
    readMode = mode;
    assert.deepEqual(port.read('mock_zone'), { ok: false, reason }, `read mode ${mode}`);
  }
  readMode = 'minimal_valid';
  const minSnap = port.read('mock_zone');
  assert.equal(minSnap.ok, true);
  assert.equal(minSnap.lastCheckpointRevision, null);
  assert.equal(minSnap.earliestLogFromRevision, null);
  readMode = 'null';

  // Prepare error modes (and cleanup cancel count for missing_commit & async_commit).
  for (const [mode, reason] of [
    ['throw', 'store_prepare_error'],
    ['promise_resolve', 'store_async_unsupported'],
    ['promise_reject', 'store_async_unsupported'],
    ['null', 'store_invalid_result'],
    ['ok_false', 'locked'],
    ['ok_string', 'store_invalid_result'],
    ['missing_commit', 'store_invalid_result'],
    ['missing_cancel', 'store_invalid_result'],
    ['async_commit', 'store_async_unsupported'],
    ['async_cancel', 'store_async_unsupported'],
  ]) {
    prepMode = mode;
    const res = port.prepare({
      regionId: 'mock_zone',
      expectedRevision: 0,
      expectedBaseHash: null,
      epoch: 1,
      operations: [makeFlagOp('m', true)],
    });
    assert.deepEqual(res, { ok: false, reason }, `prep mode ${mode}`);
  }
  assert.equal(cleanupCancelled, 2);
  prepMode = 'ok';

  // Commit error modes.
  for (const [mode, reason] of [
    ['throw', 'store_commit_error'],
    ['promise_resolve', 'store_async_unsupported'],
    ['promise_reject', 'store_async_unsupported'],
    ['ok_false', 'denied'],
    ['ok_true_bare', 'store_invalid_result'],
    ['wrong_epoch', 'store_invalid_result'],
    ['wrong_op_id', 'store_invalid_result'],
    ['wrong_span', 'store_invalid_result'],
  ]) {
    commitMode = mode;
    const h = port.prepare({
      regionId: 'mock_zone',
      expectedRevision: 0,
      expectedBaseHash: null,
      epoch: 1,
      operations: [makeFlagOp('m', true, { opId: 'rop_expected' })],
    });
    assert.equal(h.ok, true);
    assert.deepEqual(h.commit(), { ok: false, reason }, `commit mode ${mode}`);
    assert.deepEqual(h.cancel(), { ok: false, reason: 'already_rejected' });
  }

  // Cancel error modes and single-call guarantee on valid double cancel.
  for (const [mode, reason] of [
    ['throw', 'store_cancel_error'],
    ['promise_reject', 'store_async_unsupported'],
    ['ok_false', 'cancel_denied'],
  ]) {
    cancelMode = mode;
    const h = port.prepare({
      regionId: 'mock_zone',
      expectedRevision: 0,
      expectedBaseHash: null,
      epoch: 1,
      operations: [makeFlagOp('m', true)],
    });
    assert.equal(h.ok, true);
    assert.deepEqual(h.cancel(), { ok: false, reason }, `cancel mode ${mode}`);
    assert.deepEqual(h.commit(), { ok: false, reason });
  }

  cancelMode = 'ok';
  const beforeDoubleCancel = cleanupCancelled;
  const hCancel = port.prepare({
    regionId: 'mock_zone',
    expectedRevision: 0,
    expectedBaseHash: null,
    epoch: 1,
    operations: [makeFlagOp('m', true)],
  });
  assert.deepEqual(hCancel.cancel(), { ok: true, cancelled: true });
  assert.deepEqual(hCancel.cancel(), { ok: true, cancelled: true });
  assert.equal(cleanupCancelled, beforeDoubleCancel + 1);
});

/**
 * @file tests/turn23-warfront-boundary.test.js
 * Turn 23 WP-23V verification suite:
 * - `WarfrontSlice` continuity verification migrated strictly onto
 *   `RegionDeltaStore.prototype.readContinuity` with zero private `_regions`
 *   reads and zero store mutations/allocations.
 * - `validateWarfrontRegionPort(port, expected)` boundary equivalence between
 *   omitted `expected`, `{}` and `Object.create(null)`, matching only explicit
 *   own enumerable data fields while rejecting explicit `undefined`, invalid
 *   values, wrong world/partition, inherited/non-plain/thenable objects,
 *   dangerous keys, unknown keys, non-enumerable keys, symbols, and accessors.
 * - Unverifiable continuity (cold load, missing region, compacted log gap,
 *   hash mismatch, stale epoch, store behind anchor, mismatched store head,
 *   cross-world switch) remains read-only (`writeBlocked: true`), preserves the
 *   snapshot, parks via `{ park: true }`, and supports `prepare/abort`, LIFO
 *   `rollback`, and idempotent command replay after reconciliation.
 * - `WarfrontTransaction` omits optional `passportId` from emitted region
 *   operations (public and restricted), keeping contributor attribution strictly
 *   on private `contribution`, `rewardRequests`, `journalByPassport`, and
 *   restricted operations' `participantPassportIds`, eliminating sync/catch-up
 *   refusals and ensuring zero bystander `passportId` leakage while preserving
 *   hashes, public `actorId`, and room/guest write restrictions.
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
  createWorldId,
} from '../src/core/IdentityIds.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';
import { formatRegionKeyToken } from '../src/world/regions/RegionCheckpointManager.js';
import { createWarfrontRegionPort } from '../src/world/regions/WarfrontRegionPort.js';
import { WarfrontAndCalamityDirector } from '../src/domain/worldevents/WarfrontAndCalamityDirector.js';
import * as TxMod from '../src/domain/worldevents/WarfrontTransaction.js';
import { validateWarfrontRegionPort } from '../src/domain/worldevents/WarfrontTransaction.js';
import * as SliceMod from '../src/save/slices/WarfrontSlice.js';
import {
  attachWarfrontDirector,
  createWarfrontSlice,
} from '../src/save/slices/WarfrontSlice.js';
import { SessionSnapshots } from '../src/save/slices/SessionSnapshots.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const WORLD_A = createWorldId({ deterministicSeed: 't23_wf_boundary_world_a' });
const WORLD_B = createWorldId({ deterministicSeed: 't23_wf_boundary_world_b' });
const ACTOR_A = createActorId({ deterministicSeed: 't23_wf_boundary_actor_a' });
const PASS_A = createPassportId({ deterministicSeed: 't23_wf_boundary_pass_a' });
const PASS_B = createPassportId({ deterministicSeed: 't23_wf_boundary_pass_b' });
const PASS_C = createPassportId({ deterministicSeed: 't23_wf_boundary_pass_c' });
const PEER_A = createPeerId({ deterministicSeed: 't23_wf_boundary_peer_a' });
const PEER_B = createPeerId({ deterministicSeed: 't23_wf_boundary_peer_b' });
const PEER_C = createPeerId({ deterministicSeed: 't23_wf_boundary_peer_c' });
const REGION_ID = 'reg_ash_crossing';

const cloneJson = (value) => JSON.parse(JSON.stringify(value));

function makeKey(regionId = REGION_ID, { worldId = WORLD_A, domainId = 0, floorId = 0 } = {}) {
  return { worldId, domainId, floorId, regionId };
}

function makeDirector({
  store,
  worldId = WORLD_A,
  domainId = 0,
  floorId = 0,
  opts = {},
} = {}) {
  const regionStore = store ?? new RegionDeltaStore({ worldId, nowMs: () => 5000 });
  const port = createWarfrontRegionPort({ store: regionStore, worldId, domainId, floorId });
  const director = new WarfrontAndCalamityDirector({
    worldId,
    regionPort: port,
    requireRegionPort: true,
    ...opts,
  });
  return { store: regionStore, port, director };
}

function makeSnapshots(extraSlices = [], sliceOpts) {
  return new SessionSnapshots({
    plan: [createWarfrontSlice(sliceOpts), ...extraSlices],
    migrate: (env) => ({ ok: true, envelope: env }),
  });
}

function seedCampaign(director, {
  regionId = REGION_ID,
  campaignId = 'camp_ash',
  withRestricted = false,
} = {}) {
  const startRes = director.startCampaignEvent({
    regionId,
    campaignId,
    actorId: ACTOR_A,
    passportId: PASS_A,
    gameDay: 1,
    commandId: 'cmd_start_1',
  });
  assert.equal(startRes.ok, true, startRes.reason);
  const contribRes = director.contributeReliefOrRebuild({
    campaignId,
    actorId: ACTOR_A,
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
    commandId: 'cmd_relief_1',
    ...(withRestricted
      ? {
          restrictedDelta: {
            kind: 'encounter.revealed',
            entityId: 'enc_hidden_beacon_1',
            participantPeerIds: [PEER_A],
            participantPassportIds: [PASS_A],
            payload: { secretObjective: 'light_north_brazier' },
          },
        }
      : {}),
  });
  assert.equal(contribRes.ok, true, contribRes.reason);
  return { startRes, contribRes };
}

function spyStoreMutators(store) {
  const names = [
    'ensureRegion',
    'prepareOperation',
    'prepareOperations',
    'appendOperation',
    'appendOperations',
    'createRegionCheckpoint',
    'pruneExpiredLogs',
    'buildReconnectCatchupEnvelope',
  ];
  const counts = Object.fromEntries(names.map((n) => [n, 0]));
  const originals = [];
  for (const name of names) {
    const orig = store[name];
    originals.push([name, orig]);
    store[name] = function wrapped(...args) {
      counts[name] += 1;
      return orig.apply(this, args);
    };
  }
  return {
    counts,
    total: () => Object.values(counts).reduce((a, b) => a + b, 0),
    restore: () => {
      for (const [name, orig] of originals) {
        store[name] = orig;
      }
    },
  };
}

function copyRegionExact(srcStore, dstStore, regionKey) {
  const token = formatRegionKeyToken(regionKey);
  const srcReg = srcStore._regions.get(token);
  assert.ok(srcReg, 'source region must exist');
  dstStore._regions.set(token, {
    ...structuredClone({
      key: srcReg.key,
      token: srcReg.token,
      epoch: srcReg.epoch,
      revision: srcReg.revision,
      baseTerrainHash: srcReg.baseTerrainHash,
      stateHash: srcReg.stateHash,
      lastCheckpointRevision: srcReg.lastCheckpointRevision,
      updatedAtUtc: srcReg.updatedAtUtc,
      snapshotData: srcReg.snapshotData,
      totalLogBytes: srcReg.totalLogBytes,
    }),
    patches: srcReg.patches.map((rec) => ({
      patch: structuredClone(rec.patch),
      createdAtMs: rec.createdAtMs,
      opVisibilityByOpId: new Map(
        Array.from(rec.opVisibilityByOpId.entries()).map(([k, v]) => [k, structuredClone(v)])
      ),
    })),
    revisionHashHistory: new Map(srcReg.revisionHashHistory),
  });
}

test('WP-23V.1: WarfrontSlice has zero private _regions references and export surfaces are unchanged', () => {
  assert.deepEqual(Object.keys(SliceMod).sort(), [
    'assertSafeWarfrontState',
    'attachWarfrontDirector',
    'createWarfrontSlice',
  ]);
  assert.deepEqual(Object.keys(TxMod).sort(), [
    'captureWarfrontState',
    'prepareWarfrontMutation',
    'prepareWarfrontStateRestore',
    'reconcileWarfrontAnchors',
    'validateWarfrontRegionPort',
  ]);

  const sliceSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/save/slices/WarfrontSlice.js'),
    'utf8'
  );
  assert.equal(sliceSrc.includes('_regions'), false, 'WarfrontSlice must not reference _regions');
  assert.equal(sliceSrc.includes('formatRegionKeyToken'), false, 'WarfrontSlice must not format raw region tokens');
  assert.match(sliceSrc, /readContinuity/);
});

test('WP-23V.2: validateWarfrontRegionPort treats {} and omitted identically and rejects invalid expected inputs', () => {
  const storeA = new RegionDeltaStore({ worldId: WORLD_A });
  const portA = createWarfrontRegionPort({ store: storeA, worldId: WORLD_A, domainId: 0, floorId: -1 });
  const portZero = createWarfrontRegionPort({ store: storeA, worldId: WORLD_A, domainId: 0, floorId: 0 });

  const omitted = validateWarfrontRegionPort(portA);
  const explicitUndefArg = validateWarfrontRegionPort(portA, undefined);
  const emptyObj = validateWarfrontRegionPort(portA, {});
  const nullProtoEmpty = validateWarfrontRegionPort(portA, Object.create(null));

  assert.equal(omitted.ok, true);
  assert.equal(Object.isFrozen(emptyObj), true);
  assert.deepEqual(emptyObj, omitted);
  assert.deepEqual(explicitUndefArg, omitted);
  assert.deepEqual(nullProtoEmpty, omitted);

  // Invalid port yields the same rejection whether expected is omitted or {}.
  const badPort = { ...portA, extra: 1 };
  assert.deepEqual(validateWarfrontRegionPort(badPort, {}), validateWarfrontRegionPort(badPort));
  assert.deepEqual(validateWarfrontRegionPort(null, {}), validateWarfrontRegionPort(null));

  // Explicit own data fields checked individually and in combination.
  assert.equal(validateWarfrontRegionPort(portA, { worldId: WORLD_A }).ok, true);
  assert.equal(validateWarfrontRegionPort(portA, { domainId: 0 }).ok, true);
  assert.equal(validateWarfrontRegionPort(portA, { floorId: -1 }).ok, true);
  assert.equal(validateWarfrontRegionPort(portA, { worldMismatchReason: 'stale_world_id' }).ok, true);
  assert.equal(
    validateWarfrontRegionPort(portA, { worldId: WORLD_A, domainId: null, floorId: null }).ok,
    true
  );
  assert.equal(validateWarfrontRegionPort(portZero, { domainId: -0, floorId: -0 }).ok, true);

  // Wrong world, domain, or floor rejected (including custom worldMismatchReason).
  assert.equal(validateWarfrontRegionPort(portA, { worldId: WORLD_B }).reason, 'cross_world_identity');
  assert.equal(
    validateWarfrontRegionPort(portA, { worldId: WORLD_B, worldMismatchReason: 'stale_world_id' }).reason,
    'stale_world_id'
  );
  assert.equal(validateWarfrontRegionPort(portA, { domainId: 2 }).reason, 'region_partition_mismatch');
  assert.equal(validateWarfrontRegionPort(portA, { floorId: 0 }).reason, 'region_partition_mismatch');

  // Explicit undefined and invalid field values are NEVER treated as omitted.
  const invalidFieldCases = [
    [{ worldId: undefined }, 'invalid_world_id'],
    [{ worldId: null }, 'invalid_world_id'],
    [{ worldId: '' }, 'invalid_world_id'],
    [{ worldId: 'not_a_world' }, 'invalid_world_id'],
    [{ worldId: 123 }, 'invalid_world_id'],
    [{ worldId: WORLD_A, domainId: undefined }, 'invalid_domain_id'],
    [{ domainId: undefined }, 'invalid_domain_id'],
    [{ domainId: '0' }, 'invalid_domain_id'],
    [{ domainId: 1.5 }, 'invalid_domain_id'],
    [{ domainId: Number.NaN }, 'invalid_domain_id'],
    [{ domainId: Number.POSITIVE_INFINITY }, 'invalid_domain_id'],
    [{ domainId: true }, 'invalid_domain_id'],
    [{ worldId: WORLD_A, floorId: undefined }, 'invalid_floor_id'],
    [{ floorId: undefined }, 'invalid_floor_id'],
    [{ floorId: '-1' }, 'invalid_floor_id'],
    [{ floorId: 0.5 }, 'invalid_floor_id'],
    [{ floorId: Number.NaN }, 'invalid_floor_id'],
    [{ worldMismatchReason: undefined }, 'invalid_options'],
    [{ worldMismatchReason: null }, 'invalid_options'],
    [{ worldMismatchReason: '' }, 'invalid_options'],
    [{ worldMismatchReason: '  ' }, 'invalid_options'],
    [{ worldMismatchReason: 'bad\0reason' }, 'invalid_options'],
    [{ worldMismatchReason: 99 }, 'invalid_options'],
    [{ unknownKey: 1 }, 'unknown_field'],
    [JSON.parse('{"__proto__":{"polluted":true}}'), 'dangerous_property'],
  ];
  for (const [expected, reason] of invalidFieldCases) {
    const res = validateWarfrontRegionPort(portA, expected);
    assert.equal(res.ok, false, `expected failure for ${JSON.stringify(expected)}`);
    assert.equal(res.reason, reason);
  }
  assert.equal(Object.prototype.polluted, undefined);

  // Non-plain, inherited-prototype, null, and thenable expected values are rejected.
  const nonPlainExpected = [
    null,
    [],
    'world',
    42,
    true,
    new Date(),
    new Map(),
    Object.create({ worldId: WORLD_A }),
    Object.create({ worldId: WORLD_B }),
    Promise.resolve({}),
    { then() {} },
  ];
  for (const expected of nonPlainExpected) {
    const res = validateWarfrontRegionPort(portA, expected);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'invalid_options');
  }

  // Non-enumerable own field and symbol key on expected are rejected.
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'worldId', { value: WORLD_A, enumerable: false });
  assert.equal(validateWarfrontRegionPort(portA, nonEnum).reason, 'invalid_options');
  assert.equal(validateWarfrontRegionPort(portA, { [Symbol('k')]: 1 }).reason, 'invalid_options');

  // Accessors (getters) on expected and port are rejected with zero invocations.
  let getterHits = 0;
  for (const field of ['worldId', 'domainId', 'floorId', 'worldMismatchReason', 'then']) {
    const withGetter = {};
    Object.defineProperty(withGetter, field, {
      enumerable: true,
      get() {
        getterHits += 1;
        return field === 'worldId' ? WORLD_A : 0;
      },
    });
    const res = validateWarfrontRegionPort(portA, withGetter);
    assert.equal(res.ok, false, `getter on expected.${field} must be rejected`);
    assert.equal(res.reason, 'invalid_options');
  }

  const portWithGetter = { ...portA };
  Object.defineProperty(portWithGetter, 'worldId', {
    enumerable: true,
    get() {
      getterHits += 1;
      return WORLD_A;
    },
  });
  assert.equal(validateWarfrontRegionPort(portWithGetter, {}).ok, false);
  assert.equal(getterHits, 0);
});

test('WP-23V.3: exemplar continuity via readContinuity allows merchant successor, rejects broken/cross-world/bad stores', (t) => {
  let now = 1000;
  const store = new RegionDeltaStore({ worldId: WORLD_A, maxPatchesPerRegion: 1, nowMs: () => now });
  const key = makeKey();
  const { director: seedDir } = makeDirector({ store });
  const { contribRes } = seedCampaign(seedDir);
  const snap = cloneJson(seedDir.capture());
  const anchorRev = snap.regionAnchors[0].revision;
  const anchorHash = snap.regionAnchors[0].stateHash;

  // Append merchant op after capture so live store is a continuous successor.
  now += 250;
  const merchantPatch = store.appendOperation(key, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_ash',
    gameSeconds: 90,
    payload: { itemId: 'grain', stock: 14 },
  });
  assert.equal(merchantPatch.fromRevision, anchorRev);

  // Minimal store adapter exposing ONLY { worldId, readContinuity } (no _regions, no getRegionSnapshot).
  const calls = [];
  let getRegionSnapshotHits = 0;
  const origGetSnap = store.getRegionSnapshot;
  store.getRegionSnapshot = function wrappedSnap(...args) {
    getRegionSnapshotHits += 1;
    return origGetSnap.apply(this, args);
  };
  t.after(() => {
    store.getRegionSnapshot = origGetSnap;
  });
  const spy = spyStoreMutators(store);
  t.after(() => spy.restore());

  const narrowStore = {
    worldId: WORLD_A,
    readContinuity(rk, anc) {
      calls.push({ rk, anc });
      return store.readContinuity(rk, anc);
    },
  };

  const gOk = { activeWorldId: WORLD_A, pendingWarfrontState: snap, worldPorts: {} };
  const { director: okDir } = makeDirector({ store });
  const resOk = attachWarfrontDirector(gOk, okDir, { store: narrowStore });
  assert.equal(resOk.ok, true, resOk.reason);
  assert.equal(resOk.applied, true);
  assert.equal(okDir.writeBlocked, false);
  assert.equal(okDir.getRegionAnchor(REGION_ID).revision, merchantPatch.toRevision);
  assert.equal(calls.length, 1);
  assert.deepEqual(Object.keys(calls[0].rk).sort(), ['domainId', 'floorId', 'regionId', 'worldId']);
  assert.deepEqual(Object.keys(calls[0].anc).sort(), ['epoch', 'revision', 'stateHash']);
  assert.deepEqual(calls[0].anc, { epoch: 0, revision: anchorRev, stateHash: anchorHash });
  // Only port.read called getRegionSnapshot once; WarfrontSlice called readContinuity directly.
  assert.equal(getRegionSnapshotHits, 1);
  assert.equal(spy.total(), 0);
  spy.restore();

  // Replaying prior command does not double-count, emit a second reward, or bump revision.
  const replay = okDir.contributeReliefOrRebuild({
    campaignId: 'camp_ash',
    actorId: ACTOR_A,
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
    commandId: 'cmd_relief_1',
  });
  assert.equal(replay.ok, true);
  assert.equal(replay.replay, true);
  assert.equal(replay.rewardRequests[0].claimKey, contribRes.rewardRequests[0].claimKey);
  assert.equal(replay.deltaPatches.length, 0);
  assert.equal(store.getRegionSnapshot(key).revision, merchantPatch.toRevision);

  // Conflicting payload on same commandId rejected.
  const conflict = okDir.contributeReliefOrRebuild({
    campaignId: 'camp_ash',
    actorId: ACTOR_A,
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 2,
    gameDay: 2,
    commandId: 'cmd_relief_1',
  });
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, 'command_id_conflict');

  // New write succeeds on the unblocked successor.
  const nextWrite = okDir.contributeReliefOrRebuild({
    campaignId: 'camp_ash',
    actorId: ACTOR_A,
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 3,
    commandId: 'cmd_relief_2',
  });
  assert.equal(nextWrite.ok, true, nextWrite.reason);
  assert.equal(nextWrite.deltaPatch.fromRevision, merchantPatch.toRevision);

  // Store missing readContinuity, async readContinuity, or getter readContinuity rejected.
  assert.throws(
    () => createWarfrontSlice({ store: { worldId: WORLD_A, getRegionSnapshot: () => null } }),
    /invalid_store/
  );
  assert.throws(
    () => createWarfrontSlice({ store: { worldId: WORLD_A, readContinuity: async () => ({}) } }),
    /store_async_unsupported/
  );
  let getterHits = 0;
  const getterStore = { worldId: WORLD_A };
  Object.defineProperty(getterStore, 'readContinuity', {
    enumerable: true,
    get() {
      getterHits += 1;
      return () => ({});
    },
  });
  assert.throws(() => createWarfrontSlice({ store: getterStore }), /invalid_store/);
  assert.equal(getterHits, 0);

  // Malformed / thenable / throwing / mismatched-head readContinuity outputs keep director read-only.
  const liveHead = store.getRegionSnapshot(key);
  const badResultCases = [
    [() => Promise.resolve({ ok: true, continuous: true }), 'store_async_unsupported'],
    [() => { throw new Error('boom'); }, 'boom'],
    [() => { throw {}; }, 'store_read_error'],
    [() => null, 'invalid_store'],
    [() => ({ ok: true, continuous: true, reason: null, epoch: null, revision: null, stateHash: null }), 'store_snapshot_mismatch'],
    [() => ({ ok: true, continuous: true, reason: null, epoch: liveHead.epoch, revision: null, stateHash: null }), 'invalid_store'],
    [() => ({ ok: true, continuous: true, reason: null, epoch: liveHead.epoch, revision: liveHead.revision, stateHash: 'wrong_hash' }), 'store_snapshot_mismatch'],
    [() => ({ ok: false, continuous: false, reason: 'store_behind_anchor', epoch: liveHead.epoch, revision: liveHead.revision - 1, stateHash: 'other' }), 'store_snapshot_mismatch'],
    [() => {
      const r = {};
      Object.defineProperty(r, 'ok', { enumerable: true, get() { getterHits += 1; return true; } });
      return r;
    }, 'invalid_store'],
  ];
  for (const [fn, expectedReason] of badResultCases) {
    const gBad = { activeWorldId: WORLD_A, pendingWarfrontState: snap, worldPorts: {} };
    const { director: dBad } = makeDirector({ store });
    const r = attachWarfrontDirector(gBad, dBad, { store: { worldId: WORLD_A, readContinuity: fn } });
    assert.equal(r.ok, true);
    assert.equal(dBad.writeBlocked, true);
    assert.equal(dBad.getRestoreStatus().reason, expectedReason);
  }
  assert.equal(getterHits, 0);

  // Cross-world explicit store rejected without clearing pendingWarfrontState.
  const storeB = new RegionDeltaStore({ worldId: WORLD_B });
  const gCross = { activeWorldId: WORLD_A, pendingWarfrontState: snap, worldPorts: {} };
  const { director: dCross } = makeDirector({ store });
  const crossRes = attachWarfrontDirector(gCross, dCross, { store: storeB });
  assert.equal(crossRes.ok, false);
  assert.equal(crossRes.reason, 'cross_world_identity');
  assert.deepEqual(gCross.pendingWarfrontState, snap);

  // History gap after compaction stays read-only and parks cleanly.
  const gGap = { activeWorldId: WORLD_A, regionDeltaStore: store, pendingWarfrontState: snap, worldPorts: {} };
  const { director: dGap } = makeDirector({ store });
  const gapRes = attachWarfrontDirector(gGap, dGap);
  assert.equal(gapRes.ok, true);
  assert.equal(dGap.writeBlocked, true);
  assert.equal(dGap.getRestoreStatus().reason, 'compacted_log_gap');
  assert.deepEqual(dGap.capture(), snap);
  assert.equal(dGap.advanceCampaignStage({ campaignId: 'camp_ash', gameDay: 4 }).reason, 'compacted_log_gap');

  const parked = attachWarfrontDirector(gGap, null, { park: true });
  assert.equal(parked.ok, true);
  assert.equal(parked.parked, true);
  assert.equal(dGap.disposed, true);
  assert.deepEqual(gGap.pendingWarfrontState, snap);
});

test('WP-23V.4: cold load, world-switch park, prepare/abort, and LIFO rollback keep state consistent', (t) => {
  const srcStore = new RegionDeltaStore({ worldId: WORLD_A });
  const key = makeKey();
  const { director: srcDir } = makeDirector({ store: srcStore });
  seedCampaign(srcDir);
  const snapA = cloneJson(srcDir.capture());

  const api = makeSnapshots();
  const coldStore = new RegionDeltaStore({ worldId: WORLD_A });
  const spy = spyStoreMutators(coldStore);
  t.after(() => spy.restore());

  // Cold restore without director parks snapshot without allocating region.
  const gCold = { activeWorldId: WORLD_A, regionDeltaStore: coldStore, worldPorts: {} };
  assert.deepEqual(api.restore({ tier0Services: { warfront: snapA } }, { game: gCold }), { ok: true });
  assert.deepEqual(gCold.pendingWarfrontState, snapA);
  assert.equal(coldStore._regions.size, 0);
  assert.equal(spy.total(), 0);

  // Attach on empty store -> read-only, zero allocation, preserves snapshot on capture.
  const { director: coldDir } = makeDirector({ store: coldStore });
  const att = attachWarfrontDirector(gCold, coldDir);
  assert.equal(att.ok, true);
  assert.equal(coldDir.writeBlocked, true);
  assert.equal(coldDir.getRestoreStatus().reason, 'missing_region_evidence');
  assert.equal(coldStore._regions.size, 0);
  assert.equal(spy.total(), 0);
  assert.deepEqual(coldDir.capture(), snapA);

  // Once region arrives (plus a merchant successor), reconcile unblocks writes via readContinuity.
  spy.restore();
  copyRegionExact(srcStore, coldStore, key);
  coldStore.appendOperation(key, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_cold',
    gameSeconds: 300,
    payload: { itemId: 'wool', stock: 5 },
  });
  const spyRec = spyStoreMutators(coldStore);
  t.after(() => spyRec.restore());
  const rec = attachWarfrontDirector(gCold, coldDir);
  assert.equal(rec.ok, true);
  assert.equal(rec.reconciled, true);
  assert.equal(coldDir.writeBlocked, false);
  assert.equal(spyRec.total(), 0);
  spyRec.restore();

  // Direct slice prepare -> abort is idempotent and rejects subsequent apply.
  const slice = createWarfrontSlice();
  const stagedAbort = slice.prepare(null, { game: gCold });
  assert.equal(stagedAbort.abort().ok, true);
  assert.equal(stagedAbort.abort().ok, true);
  assert.equal(stagedAbort.apply().reason, 'restore_already_aborted');
  assert.equal(coldDir.getCampaignSnapshot('camp_ash').contributionCount, 1);

  // Downstream slice prepare failure calls abort() and preserves live director.
  const log = [];
  const origPrep = coldDir.prepareRestore.bind(coldDir);
  coldDir.prepareRestore = (s, o) => {
    log.push('wf:prepare');
    const h = origPrep(s, o);
    return Object.freeze({
      ...h,
      apply() { log.push('wf:apply'); return h.apply(); },
      rollback() { log.push('wf:rollback'); return h.rollback(); },
      abort() { log.push('wf:abort'); return h.abort(); },
    });
  };
  const abortApi = makeSnapshots([
    {
      key: 'extensions.tier0Services.tail',
      aliases: ['tier0Services.tail'],
      version: 1,
      read: () => undefined,
      prepare: () => ({ ok: false, reason: 'tail_prepare_fail' }),
    },
  ]);
  const abortRes = abortApi.restore(
    { tier0Services: { warfront: null, tail: { x: 1 } } },
    { game: gCold }
  );
  assert.deepEqual(abortRes, { ok: false, reason: 'tail_prepare_fail' });
  assert.deepEqual(log, ['wf:prepare', 'wf:abort']);
  assert.equal(coldDir.getCampaignSnapshot('camp_ash').contributionCount, 1);

  // Downstream slice apply throw triggers LIFO rollback and restores prior state.
  log.length = 0;
  const rollbackApi = makeSnapshots([
    {
      key: 'extensions.tier0Services.tail',
      aliases: ['tier0Services.tail'],
      version: 1,
      read: () => undefined,
      prepare: () => ({
        apply() { log.push('tail:apply'); throw new Error('tail_boom'); },
        rollback() { log.push('tail:rollback'); },
        abort() { log.push('tail:abort'); },
      }),
    },
  ]);
  const rbRes = rollbackApi.restore(
    { tier0Services: { warfront: null, tail: { x: 1 } } },
    { game: gCold }
  );
  assert.deepEqual(rbRes, { ok: false, reason: 'tail_boom' });
  assert.deepEqual(log, ['wf:prepare', 'wf:apply', 'tail:apply', 'tail:rollback', 'wf:rollback']);
  assert.equal(coldDir.getCampaignSnapshot('camp_ash').contributionCount, 1);

  // World switch: restore snapB while stale world-A director is attached; rollback keeps stale undisposed,
  // success parks snapB and marks stale director for disposal in ctx.
  const storeB = new RegionDeltaStore({ worldId: WORLD_B });
  const { director: seedB } = makeDirector({ store: storeB, worldId: WORLD_B });
  seedCampaign(seedB, { campaignId: 'camp_beta' });
  const snapB = cloneJson(seedB.capture());

  const gSwitch = { activeWorldId: WORLD_A, regionDeltaStore: coldStore, worldPorts: {} };
  const { director: dirA } = makeDirector({ store: coldStore, worldId: WORLD_A });
  assert.equal(attachWarfrontDirector(gSwitch, dirA).ok, true);
  gSwitch.activeWorldId = WORLD_B;

  const failCtx = { game: gSwitch };
  assert.deepEqual(
    rollbackApi.restore({ tier0Services: { warfront: snapB, tail: { x: 1 } } }, failCtx),
    { ok: false, reason: 'tail_boom' }
  );
  assert.equal(gSwitch.warfrontAndCalamityDirector, dirA);
  assert.equal(dirA.disposed, false);
  assert.equal(failCtx.disposeWarfrontDirector, undefined);

  const okCtx = { game: gSwitch };
  assert.deepEqual(api.restore({ tier0Services: { warfront: snapB } }, okCtx), { ok: true });
  assert.equal(gSwitch.warfrontAndCalamityDirector, null);
  assert.deepEqual(gSwitch.pendingWarfrontState, snapB);
  assert.equal(okCtx.disposeWarfrontDirector, dirA);
});

test('WP-23V.5: region operations strip passportId, keep private attribution, avoid bystander refusals, and block guest writes', () => {
  const store = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 8000 });
  const key = makeKey();
  const { director } = makeDirector({ store });

  store.subscribePeer({ peerId: PEER_A, passportId: PASS_A, regionKey: key, lastAckedRevision: 0 });
  store.subscribePeer({ peerId: PEER_B, passportId: PASS_B, regionKey: key, lastAckedRevision: 0 });
  store.subscribePeer({ peerId: PEER_C, regionKey: key, lastAckedRevision: 0 });

  const startRes = director.startCampaignEvent({
    regionId: REGION_ID,
    campaignId: 'camp_priv',
    actorId: ACTOR_A,
    passportId: PASS_A,
    gameDay: 1,
    commandId: 'p_start',
  });
  assert.equal(startRes.ok, true, startRes.reason);

  const adv1 = director.advanceCampaignStage({
    campaignId: 'camp_priv',
    actorId: ACTOR_A,
    passportId: PASS_A,
    gameDay: 2,
    commandId: 'p_adv1',
  });
  assert.equal(adv1.ok, true, adv1.reason);
  const adv2 = director.advanceCampaignStage({
    campaignId: 'camp_priv',
    actorId: ACTOR_A,
    passportId: PASS_A,
    gameDay: 3,
    commandId: 'p_adv2',
  });
  assert.equal(adv2.ok, true, adv2.reason);

  // Public contribution with verified inventoryChange, stage transition, and restrictedDelta.
  const draft = director.prepareContributeReliefOrRebuild({
    campaignId: 'camp_priv',
    actorId: ACTOR_A,
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 3,
    gameDay: 4,
    commandId: 'p_contrib',
    inventoryChange: {
      kind: 'container.mutated',
      entityId: 'crate_ash_1',
      itemId: 'hot_porridge',
      delta: -3,
      committed: true,
      receiptId: 'rcpt_ash_1',
      stockBefore: 10,
      stockAfter: 7,
      worldId: WORLD_A,
    },
    restrictedDelta: {
      kind: 'encounter.revealed',
      entityId: 'enc_priv_1',
      participantPeerIds: [PEER_A],
      participantPassportIds: [PASS_A],
      payload: { secretObjective: 'escort_envoy_east' },
    },
  });
  assert.equal(draft.ok, true, draft.reason);
  assert.equal(JSON.stringify(draft.draft.publicOperations).includes(PASS_A), false);
  assert.equal(draft.draft.publicOperations.every((op) => !Object.hasOwn(op, 'passportId')), true);

  const contribRes = draft.commit();
  assert.equal(contribRes.ok, true, contribRes.reason);
  assert.equal(contribRes.stageAdvanced, true);

  // Private attribution preserved on contribution receipt, reward request, and personal journal.
  assert.equal(contribRes.contribution.passportId, PASS_A);
  assert.equal(contribRes.rewardRequests[0].recipientPassportId, PASS_A);
  assert.equal(contribRes.rewardRequests[0].granted, false);
  assert.ok(contribRes.rewardRequests[0].claimKey.length > 0);
  assert.equal(director.getPersonalTravelJournalView(PASS_A).entries.length, 1);
  assert.equal(director.getPersonalTravelJournalView(PASS_B).entries.length, 0);

  // Primary-restricted contribution with NO explicit participant arrays routes PASS_A via participantPassportIds.
  const selfRestricted = director.contributeReliefOrRebuild({
    campaignId: 'camp_priv',
    actorId: ACTOR_A,
    passportId: PASS_A,
    supplyKind: 'herbal_bandage',
    quantity: 1,
    gameDay: 5,
    commandId: 'p_self_restricted',
    redactedForNonParticipants: true,
  });
  assert.equal(selfRestricted.ok, true, selfRestricted.reason);
  const selfOp = selfRestricted.deltaPatch.operations.find((op) => op.kind === 'quest.branch.resolved');
  assert.equal(selfOp.redactedForNonParticipants, true);
  assert.equal(Object.hasOwn(selfOp, 'passportId'), false);

  // Snapshot data in shared store contains zero PASS_A and keeps public actorId.
  const snap = store.getRegionSnapshot(key);
  assert.equal(JSON.stringify(snap.snapshotData).includes(PASS_A), false);
  assert.equal(snap.snapshotData.questBranches.relief_camp_priv_hot_porridge.actorId, ACTOR_A);
  assert.equal(Object.hasOwn(snap.snapshotData.questBranches.relief_camp_priv_hot_porridge, 'passportId'), false);

  // Delta sync frames: no refusals, matching hashes across peers, zero PASS_A for bystanders (with or without passport).
  const frameA = store.buildDeltaSyncFrameForPeer(PEER_A, { passportId: PASS_A });
  const frameB = store.buildDeltaSyncFrameForPeer(PEER_B, { passportId: PASS_B });
  const frameC = store.buildDeltaSyncFrameForPeer(PEER_C);
  assert.equal(frameA.refusedRegions, undefined);
  assert.equal(frameB.refusedRegions, undefined);
  assert.equal(frameC.refusedRegions, undefined);
  assert.equal(frameB.regionPatches.at(-1).toRevision, selfRestricted.deltaPatch.toRevision);
  assert.equal(frameC.regionPatches.at(-1).toRevision, selfRestricted.deltaPatch.toRevision);
  assert.equal(frameA.regionPatches.at(-1).resultHash, frameB.regionPatches.at(-1).resultHash);
  assert.equal(frameA.regionPatches.at(-1).resultHash, frameC.regionPatches.at(-1).resultHash);

  for (const frame of [frameB, frameC]) {
    assert.equal(JSON.stringify(frame).includes(PASS_A), false);
    assert.equal(JSON.stringify(frame).includes('escort_envoy_east'), false);
    assert.equal(JSON.stringify(frame).includes(contribRes.rewardRequests[0].claimKey), false);
    for (const patch of frame.regionPatches) {
      for (const op of patch.operations) {
        assert.equal(Object.hasOwn(op, 'passportId'), false);
        assert.equal(JSON.stringify(op.payload).includes(PASS_A), false);
      }
    }
  }

  // Participant PEER_A still receives full payload of self-restricted op; bystander PEER_B sees redacted stub.
  const selfPatchA = frameA.regionPatches.at(-1).operations.find((op) => op.entityId === 'relief_camp_priv_herbal_bandage');
  const selfPatchB = frameB.regionPatches.at(-1).operations.find((op) => op.entityId === 'relief_camp_priv_herbal_bandage');
  assert.equal(selfPatchA.payload.supplyKind, 'herbal_bandage');
  assert.equal(selfPatchB.payload.__redacted, true);
  assert.ok(selfPatchB.payload.commitment.startsWith('pcommit_'));

  // Reconnect catch-up after checkpoint succeeds with zero refusals and zero PASS_A for bystanders.
  store.createRegionCheckpoint(key, { timestampMs: 9000 });
  const token = formatRegionKeyToken(key);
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
  assert.equal(catchupA.refusedRegions, undefined);
  assert.equal(catchupB.refusedRegions, undefined);
  assert.equal(JSON.stringify(catchupA).includes('escort_envoy_east'), true);
  assert.equal(JSON.stringify(catchupB).includes(PASS_A), false);
  assert.equal(JSON.stringify(catchupB).includes('escort_envoy_east'), false);

  // Patch chain verifies cleanly for bystander B against the authoritative snapshot hash.
  const verify = store.checkpointManager.restoreAndVerifyRegionState({
    regionKey: key,
    epoch: 0,
    trailingPatches: frameB.regionPatches,
  });
  assert.equal(verify.revision, snap.revision);
  assert.equal(verify.stateHash, snap.stateHash);

  // Standalone mode sets op.passportId to null while keeping private attribution.
  const soloDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A });
  const soloStart = soloDir.startCampaignEvent({ regionId: 'reg_solo', campaignId: 'c_solo', gameDay: 1, passportId: PASS_A });
  assert.equal(soloStart.ok, true);
  const soloContrib = soloDir.contributeReliefOrRebuild({
    campaignId: 'c_solo',
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
  });
  assert.equal(soloContrib.ok, true);
  assert.equal(soloContrib.deltaPatch.operations.every((op) => op.passportId === null), true);
  assert.equal(soloContrib.contribution.passportId, PASS_A);

  // Room / guest write ban preserved: guest cannot mutate or overwrite parked authoritative state.
  const { director: guestDir } = makeDirector({ store, opts: { authority: 'guest' } });
  assert.equal(guestDir.startCampaignEvent({ regionId: 'reg_guest', gameDay: 1 }).reason, 'guest_authority');
  assert.equal(guestDir.advanceCampaignStage({ campaignId: 'camp_priv', gameDay: 6 }).reason, 'guest_authority');
  assert.equal(
    guestDir.contributeReliefOrRebuild({ campaignId: 'camp_priv', passportId: PASS_B, supplyKind: 'hot_porridge' }).reason,
    'guest_authority'
  );
  const savedSnap = cloneJson(director.capture());
  const gRoom = { activeWorldId: WORLD_A, regionDeltaStore: store, pendingWarfrontState: savedSnap, worldPorts: {} };
  assert.deepEqual(attachWarfrontDirector(gRoom, guestDir), { ok: false, reason: 'guest_authority' });
  assert.deepEqual(gRoom.pendingWarfrontState, savedSnap);
  assert.equal(guestDir.getPersonalTravelJournalView(PASS_A).entries.length, 0);
  // PASS_C was never given access.
  assert.equal(director.getPersonalTravelJournalView(PASS_C).entries.length, 0);
});

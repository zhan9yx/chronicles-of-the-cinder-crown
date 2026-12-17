/**
 * @file tests/turn22-warfront-commit.test.js
 * Turn 22 WP-22Q verification suite for `WarfrontAndCalamityDirector` and
 * `WarfrontTransaction` (plan section 4.1: atomic single-region commits via
 * `WarfrontRegionPort`, idempotency, privacy/redaction, capture & reversible
 * prepareRestore, and legacy standalone compatibility).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  computeRewardClaimKey,
  createActorId,
  createPassportId,
  createPeerId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { SHARED_PUBLIC_HUB_IDS } from '../src/core/RealmVisibilityPolicy.js';
import { generateWorldLootAvailability } from '../src/core/WorldLootAvailability.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';
import { createWarfrontRegionPort } from '../src/world/regions/WarfrontRegionPort.js';
import * as DirectorMod from '../src/domain/worldevents/WarfrontAndCalamityDirector.js';
import * as TxMod from '../src/domain/worldevents/WarfrontTransaction.js';

const { WarfrontAndCalamityDirector } = DirectorMod;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const WORLD_A = createWorldId({ deterministicSeed: 't22_wf_world_alpha' });
const WORLD_B = createWorldId({ deterministicSeed: 't22_wf_world_beta' });
const PASS_A = createPassportId({ deterministicSeed: 't22_wf_pass_alpha' });
const PASS_B = createPassportId({ deterministicSeed: 't22_wf_pass_beta' });
const ACTOR_A = createActorId({ deterministicSeed: 't22_wf_actor_alpha' });
const PEER_A = createPeerId({ deterministicSeed: 't22_wf_peer_alpha' });
const PEER_B = createPeerId({ deterministicSeed: 't22_wf_peer_beta' });

function createSharedHarness({ worldId = WORLD_A, domainId = 0, floorId = 0, directorOpts = {}, storeOpts = {} } = {}) {
  const store = new RegionDeltaStore({ worldId, nowMs: () => 50000, ...storeOpts });
  let ensureHits = 0;
  const origEnsure = store.ensureRegion.bind(store);
  store.ensureRegion = (...args) => {
    ensureHits += 1;
    throw new Error(`ensureRegion must not be called by warfront (args=${JSON.stringify(args)})`);
  };
  const port = createWarfrontRegionPort({ store, worldId, domainId, floorId });
  const director = new WarfrontAndCalamityDirector({
    worldId,
    regionPort: port,
    requireRegionPort: true,
    ...directorOpts,
  });
  return {
    store,
    port,
    director,
    getEnsureHits: () => ensureHits,
    seedEnsure: (regionId, opts) => origEnsure({ worldId, domainId, floorId, regionId }, opts),
    subscribePeer: (params) => {
      const prev = store.ensureRegion;
      store.ensureRegion = origEnsure;
      try {
        return store.subscribePeer(params);
      } finally {
        store.ensureRegion = prev;
      }
    },
    regionKey: (regionId) => ({ worldId, domainId, floorId, regionId }),
  };
}

function makeContinuityVerifier(store, regionKey) {
  return ({ anchor }) => {
    const token = `${regionKey.worldId}|d:${regionKey.domainId}|f:${regionKey.floorId}|r:${regionKey.regionId}`;
    const reg = store._regions.get(token);
    if (!reg) return { ok: false, continuous: false, reason: 'missing_region_evidence' };
    const histHash = reg.revisionHashHistory.get(anchor.revision);
    if (histHash === anchor.stateHash) {
      return { ok: true, continuous: true };
    }
    return { ok: false, continuous: false, reason: 'compacted_log_gap' };
  };
}

test('exports, production consumer proof, layer boundaries, and zero static cycles', () => {
  const expectedDirectorExports = [
    'C8_WARFRONT_SETPIECE_MANIFEST',
    'NON_COMBAT_CONTRIBUTION_CATALOG',
    'NON_COMBAT_SLOW_LIFE_ACTIVITIES',
    'WARFRONT_CAMPAIGN_KINDS',
    'WARFRONT_EVOLUTION_STAGES',
    'WARFRONT_SETPIECE_PACK_ID',
    'WARFRONT_STAGE_LABELS_ZH',
    'WarfrontAndCalamityDirector',
    'default',
    'evaluatePlayerWarfrontProtection',
  ];
  assert.deepEqual(Object.keys(DirectorMod).sort(), expectedDirectorExports);

  const expectedTxExports = [
    'captureWarfrontState',
    'prepareWarfrontMutation',
    'prepareWarfrontStateRestore',
    'reconcileWarfrontAnchors',
    'validateWarfrontRegionPort',
  ];
  assert.deepEqual(Object.keys(TxMod).sort(), expectedTxExports);

  const directorSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/domain/worldevents/WarfrontAndCalamityDirector.js'),
    'utf8'
  );
  for (const name of expectedTxExports) {
    assert.ok(directorSrc.includes(name), `WarfrontAndCalamityDirector must import and use ${name}`);
    const callRe = new RegExp(`\\b${name}\\s*\\(`);
    assert.ok(callRe.test(directorSrc), `WarfrontAndCalamityDirector must call ${name}()`);
  }

  const txSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/domain/worldevents/WarfrontTransaction.js'),
    'utf8'
  );
  assert.equal(/from\s+['"][^'"]*\/(app|dev|ui|network)\//.test(txSrc), false);
  assert.equal(/from\s+['"]three['"]/.test(txSrc), false);
  assert.equal(/\bimport\b[^;]*WarfrontAndCalamityDirector/.test(txSrc), false);

  // Zero static circular imports starting from index.js and WarfrontTransaction.js.
  const importRe = /\bimport\s+(?:[^'"]+?\s+from\s+)?['"](\.[^'"]+)['"]/g;
  const visited = new Set();
  const stack = new Set();
  const cycles = [];
  function dfs(filePath) {
    if (stack.has(filePath)) {
      cycles.push([...stack, filePath]);
      return;
    }
    if (visited.has(filePath) || !fs.existsSync(filePath)) return;
    visited.add(filePath);
    stack.add(filePath);
    const code = fs.readFileSync(filePath, 'utf8');
    let m;
    while ((m = importRe.exec(code)) !== null) {
      dfs(path.resolve(path.dirname(filePath), m[1]));
    }
    stack.delete(filePath);
  }
  dfs(path.join(REPO_ROOT, 'src/domain/worldevents/index.js'));
  dfs(path.join(REPO_ROOT, 'src/domain/worldevents/WarfrontTransaction.js'));
  assert.deepEqual(cycles, []);
});

test('constructor enforces regionPort contract, partition binding, and refuses silent fallback', () => {
  const storeA = new RegionDeltaStore({ worldId: WORLD_A });
  const storeB = new RegionDeltaStore({ worldId: WORLD_B });
  const portA = createWarfrontRegionPort({ store: storeA, worldId: WORLD_A, domainId: 0, floorId: -1 });
  const portB = createWarfrontRegionPort({ store: storeB, worldId: WORLD_B, domainId: 0, floorId: 0 });

  const shared = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: portA });
  assert.equal(shared.mode, 'shared');
  assert.equal(shared.domainId, 0);
  assert.equal(shared.floorId, -1);
  assert.equal(shared.authority, 'solo');
  assert.equal(shared.disposed, false);
  assert.equal(shared.writeBlocked, false);
  assert.equal(Object.keys(shared).includes('_regionPort'), false);
  assert.equal(Object.keys(shared).includes('regionPort'), false);

  // Explicit null or required port refuses fallback to private counter.
  for (const badOpts of [
    { worldId: WORLD_A, regionPort: null },
    { worldId: WORLD_A, requireRegionPort: true },
    { worldId: WORLD_A, allowStandalone: false },
    { worldId: WORLD_A, mode: 'shared' },
  ]) {
    assert.throws(() => new WarfrontAndCalamityDirector(badOpts), (err) => err.reason === 'missing_region_port');
  }

  // Raw store rejected.
  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: storeA }), (e) => e.reason === 'invalid_region_port');
  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, store: storeA }), (e) => e.reason === 'invalid_region_port');
  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionDeltaStore: storeA }), (e) => e.reason === 'invalid_region_port');

  // Cross-world / partition mismatch / conflicting mode.
  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: portB }), (e) => e instanceof RangeError && e.reason === 'cross_world_identity');
  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: portA, domainId: 1 }), (e) => e instanceof RangeError && e.reason === 'region_partition_mismatch');
  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: portA, floorId: 0 }), (e) => e instanceof RangeError && e.reason === 'region_partition_mismatch');
  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: portA, mode: 'standalone' }), (e) => e.reason === 'invalid_options');

  // Async / extra-field / exposing-store port rejected.
  assert.throws(
    () => new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: { ...portA, read: async () => ({}) } }),
    (e) => e.reason === 'store_async_unsupported'
  );
  assert.throws(
    () => new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: { ...portA, prepare: async () => ({}) } }),
    (e) => e.reason === 'store_async_unsupported'
  );
  assert.throws(
    () => new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: { ...portA, then() {} } }),
    (e) => e.reason === 'store_async_unsupported'
  );
  assert.throws(
    () => new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: { ...portA, extra: 1 } }),
    (e) => e.reason === 'invalid_region_port'
  );

  // Cross-world loot availability rejected.
  const availB = generateWorldLootAvailability({ worldSeed: 'SEED-B', worldId: WORLD_B });
  assert.throws(
    () => new WarfrontAndCalamityDirector({ worldId: WORLD_A, worldLootAvailability: availB }),
    (e) => e.reason === 'cross_world_identity'
  );

  // Getter & dangerous key rejected without invoking getter.
  let getterHits = 0;
  const getterOpts = { worldId: WORLD_A };
  Object.defineProperty(getterOpts, 'domainId', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 0;
    },
  });
  assert.throws(() => new WarfrontAndCalamityDirector(getterOpts), (e) => e.reason === 'invalid_options');
  assert.equal(getterHits, 0);

  const protoOpts = JSON.parse(`{"worldId":"${WORLD_A}","__proto__":{}}`);
  assert.throws(() => new WarfrontAndCalamityDirector(protoOpts), (e) => e.reason === 'dangerous_property');

  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, authority: 'admin' }), (e) => e.reason === 'invalid_authority');
  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, epoch: -1 }), (e) => e.reason === 'invalid_epoch');
  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, epoch: 1.5 }), (e) => e.reason === 'invalid_epoch');
  assert.throws(() => new WarfrontAndCalamityDirector({ worldId: WORLD_A, unknownOpt: true }), (e) => e.reason === 'unknown_field');
});

test('reference exemplar: final relief triggers rebuild, merchant writes first causing stale rejection, retry commits one atomic batch', () => {
  const { store, director, getEnsureHits, regionKey } = createSharedHarness({
    directorOpts: { stageGoalProgress: 70 },
  });
  const regionId = 'reg_ash_crossroads';
  const key = regionKey(regionId);

  const started = director.startCampaignEvent({
    regionId,
    regionNameZh: '灰烬岔路',
    campaignKind: 'realm_war',
    gameDay: 1,
    commandId: 'cmd_start_1',
  });
  assert.equal(started.ok, true);
  assert.equal(started.replay, false);
  const cid = started.campaign.campaignId;
  assert.equal(started.deltaPatch.fromRevision, 0);
  assert.equal(started.deltaPatch.epoch, 0);
  assert.equal(director._opCounter, 0);
  assert.equal(director._regionRevisions.size, 0);
  for (const op of started.deltaPatch.operations) {
    assert.ok(op.opId.startsWith('rop_'), `expected store-owned opId, got ${op.opId}`);
    if (op.kind === 'world.flag.set') {
      assert.deepEqual(Object.keys(op.payload), ['value']);
      assert.equal(op.payload.value, true);
      assert.equal(op.entityId, `flag_warfront_${cid}_stage_omen_warning`);
    }
  }

  // Advance to relief_pacification.
  assert.equal(director.advanceCampaignStage({ campaignId: cid, gameDay: 2, commandId: 'cmd_adv_1' }).ok, true);
  assert.equal(director.advanceCampaignStage({ campaignId: cid, gameDay: 3, commandId: 'cmd_adv_2' }).ok, true);
  assert.equal(director.getCampaignSnapshot(cid).stage, 'relief_pacification');

  // First partial contribution (35 / 70).
  const firstRelief = director.contributeReliefOrRebuild({
    campaignId: cid,
    passportId: PASS_A,
    actorId: ACTOR_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 3,
    commandId: 'cmd_relief_1',
  });
  assert.equal(firstRelief.ok, true);
  assert.equal(firstRelief.stageAdvanced, false);
  assert.equal(firstRelief.campaign.stageProgress, 35);

  const revBeforeFinal = store.getRegionSnapshot(key).revision;
  const patchesBeforeFinal = director.listRegionDeltaPatches(regionId).length;
  const journalBeforeFinal = director.getPersonalTravelJournalView(PASS_A).entries.length;

  // Prepare final relief contribution (35 + 35 = 70 -> postwar_rebuild).
  const draft1 = director.prepareContributeReliefOrRebuild({
    campaignId: cid,
    passportId: PASS_A,
    actorId: ACTOR_A,
    supplyKind: 'warm_cloak_bundle',
    quantity: 1,
    gameDay: 3,
    commandId: 'cmd_relief_final',
  });
  assert.equal(draft1.ok, true);
  assert.equal(draft1.replay, false);
  assert.equal(draft1.draft.stageAdvanced, true);
  assert.equal(draft1.draft.stageBefore, 'relief_pacification');
  assert.equal(draft1.draft.stageAfter, 'postwar_rebuild');
  assert.equal(draft1.draft.base.expectedRevision, revBeforeFinal);
  assert.equal(Object.isFrozen(draft1.draft), true);

  // Zero side effects before commit().
  assert.equal(store.getRegionSnapshot(key).revision, revBeforeFinal);
  assert.equal(director.getCampaignSnapshot(cid).stage, 'relief_pacification');
  assert.equal(director.getCampaignSnapshot(cid).stageProgress, 35);
  assert.equal(director.listRegionDeltaPatches(regionId).length, patchesBeforeFinal);
  assert.equal(director.getPersonalTravelJournalView(PASS_A).entries.length, journalBeforeFinal);

  // Merchant writes first on the exact same partition.
  const merchantPatch = store.appendOperation(key, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_ash_01',
    gameSeconds: 300000,
    payload: { itemId: 'timber', stock: 19 },
  });
  assert.equal(merchantPatch.fromRevision, revBeforeFinal);
  assert.equal(merchantPatch.toRevision, revBeforeFinal + 1);

  // Stale draft1 MUST be rejected with zero mutation to director or merchant state.
  const staleRes = draft1.commit();
  assert.equal(staleRes.ok, false);
  assert.equal(staleRes.reason, 'stale_base_revision');
  assert.equal(staleRes.code, 'STALE_BASE_REVISION');
  assert.equal(draft1.commit().reason, 'stale_base_revision');
  assert.equal(store.getRegionSnapshot(key).revision, merchantPatch.toRevision);
  assert.equal(director.getCampaignSnapshot(cid).stage, 'relief_pacification');
  assert.equal(director.getCampaignSnapshot(cid).stageProgress, 35);
  assert.equal(director.getCampaignSnapshot(cid).contributionCount, 1);
  assert.equal(director.listRegionDeltaPatches(regionId).length, patchesBeforeFinal);
  assert.equal(director.getPersonalTravelJournalView(PASS_A).entries.length, journalBeforeFinal);

  // Retry with the exact same commandId re-reads new base and commits ONE atomic batch.
  const draft2 = director.prepareContributeReliefOrRebuild({
    campaignId: cid,
    passportId: PASS_A,
    actorId: ACTOR_A,
    supplyKind: 'warm_cloak_bundle',
    quantity: 1,
    gameDay: 3,
    commandId: 'cmd_relief_final',
  });
  assert.equal(draft2.ok, true);
  assert.equal(draft2.draft.base.expectedRevision, merchantPatch.toRevision);
  assert.equal(draft2.draft.base.expectedBaseHash, merchantPatch.resultHash);

  const retryRes = draft2.commit();
  assert.equal(retryRes.ok, true);
  assert.equal(retryRes.replay, false);
  assert.equal(retryRes.stageAdvanced, true);
  assert.equal(retryRes.currentStage, 'postwar_rebuild');
  assert.equal(retryRes.deltaPatches.length, 1);
  assert.equal(retryRes.deltaPatch, retryRes.deltaPatches[0]);

  const batch = retryRes.deltaPatch;
  assert.equal(batch.fromRevision, merchantPatch.toRevision);
  assert.equal(batch.baseHash, merchantPatch.resultHash);
  assert.equal(batch.toRevision, merchantPatch.toRevision + batch.operations.length);

  // Idempotent repeat commit() returns exact same outcome without advancing revision.
  assert.equal(draft2.commit(), retryRes);
  assert.equal(store.getRegionSnapshot(key).revision, batch.toRevision);

  // Verify split boolean stage flags, prosperity change, and no fake inventory fact.
  const flagOps = batch.operations.filter((o) => o.kind === 'world.flag.set');
  assert.deepEqual(
    flagOps.map((o) => ({ entityId: o.entityId, payload: o.payload })),
    [
      { entityId: `flag_warfront_${cid}_stage_relief_pacification`, payload: { value: false } },
      { entityId: `flag_warfront_${cid}_stage_postwar_rebuild`, payload: { value: true } },
    ]
  );
  const prosperityOps = batch.operations.filter((o) => o.kind === 'settlement.prosperity.changed');
  assert.equal(prosperityOps.length, 1);
  assert.equal(prosperityOps[0].payload.prosperityState, 'rebuilding');
  assert.equal(batch.operations.some((o) => o.kind === 'merchant.stock.changed'), false);
  assert.equal(batch.operations.some((o) => o.kind === 'container.mutated'), false);
  assert.equal(batch.operations.some((o) => o.kind === 'unique.reward.claimed'), false);

  // Store snapshot keeps merchant stock and matches boolean world flags.
  const liveSnap = store.getRegionSnapshot(key);
  assert.equal(liveSnap.snapshotData.merchantStocks.stall_ash_01.stock, 19);
  assert.equal(liveSnap.snapshotData.worldFlags[`flag_warfront_${cid}_stage_relief_pacification`], false);
  assert.equal(liveSnap.snapshotData.worldFlags[`flag_warfront_${cid}_stage_postwar_rebuild`], true);

  // Shared deltaPatchHistory lists ONLY real committed warfront batches.
  const history = director.listRegionDeltaPatches(regionId);
  assert.equal(history.length, patchesBeforeFinal + 1);
  assert.equal(history[history.length - 1].resultHash, batch.resultHash);
  assert.equal(history.every((p) => p.operations.every((o) => o.opId.startsWith('rop_'))), true);
  assert.equal(director._opCounter, 0);
  assert.equal(getEnsureHits(), 0);
});

test('initialized rev-0 partition, epoch adoption/mismatch, optimistic hints, and partition isolation', () => {
  const { store, seedEnsure, regionKey } = createSharedHarness({ domainId: 0, floorId: 0 });
  const seeded = seedEnsure('reg_seeded', { epoch: 2 });
  const seededHash = seeded.stateHash;
  assert.equal(seeded.revision, 0);
  assert.equal(seeded.epoch, 2);

  // Director with omitted epoch adopts epoch 2 and real stateHash (not null).
  const port = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 0, floorId: 0 });
  const dirAuto = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: port });

  // Passing null expectedBaseHash on initialized rev-0 rejects.
  assert.equal(
    dirAuto.startCampaignEvent({ regionId: 'reg_seeded', expectedRevision: 0, expectedBaseHash: null }).reason,
    'stale_base_revision'
  );
  // Passing null expectedBaseHash on expectedRevision > 0 rejects with missing_base_hash.
  assert.equal(
    dirAuto.startCampaignEvent({ regionId: 'reg_seeded', expectedRevision: 1, expectedBaseHash: null }).reason,
    'missing_base_hash'
  );
  // Passing wrong expectedBaseHash rejects.
  assert.equal(
    dirAuto.startCampaignEvent({ regionId: 'reg_seeded', expectedRevision: 0, expectedBaseHash: 'rhash_v1_wrong' }).reason,
    'stale_base_revision'
  );

  // Director pinned to epoch 1 rejects against existing epoch 2.
  const dirPinned = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: port, epoch: 1 });
  assert.equal(dirPinned.startCampaignEvent({ regionId: 'reg_seeded' }).reason, 'stale_epoch');

  // Auto-epoch director commits at epoch 2 using real rev-0 hash.
  const okRes = dirAuto.startCampaignEvent({ regionId: 'reg_seeded', gameDay: 1 });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.deltaPatch.epoch, 2);
  assert.equal(okRes.deltaPatch.baseHash, seededHash);

  // Concurrent ensureRegion with new epoch between prepare and commit rejects with stale_epoch.
  const draftEmpty = dirAuto.prepareStartCampaignEvent({ regionId: 'reg_race', gameDay: 1 });
  assert.equal(draftEmpty.ok, true);
  assert.equal(draftEmpty.draft.base.expectedBaseHash, null);
  seedEnsure('reg_race', { epoch: 4 });
  assert.equal(draftEmpty.commit().reason, 'stale_epoch');
  assert.equal(dirAuto.listCampaignSnapshots().length, 1);
  const retryRace = dirAuto.startCampaignEvent({ regionId: 'reg_race', gameDay: 1 });
  assert.equal(retryRace.ok, true);
  assert.equal(retryRace.deltaPatch.epoch, 4);

  // Same regionId on domain 1 is completely isolated from domain 0.
  const portUnder = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 1, floorId: 0 });
  const dirUnder = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: portUnder });
  assert.equal(store.getRegionSnapshot({ worldId: WORLD_A, domainId: 1, floorId: 0, regionId: 'reg_seeded' }), null);
  const underStart = dirUnder.startCampaignEvent({ regionId: 'reg_seeded', gameDay: 1 });
  assert.equal(underStart.ok, true);
  assert.equal(underStart.deltaPatch.domainId, 1);
  assert.equal(underStart.deltaPatch.epoch, 0);
  assert.equal(underStart.deltaPatch.fromRevision, 0);
  assert.equal(store.getRegionSnapshot(regionKey('reg_seeded')).epoch, 2);

  // Minimal wrapped store returning null for optional retention counters preserves null (not 0).
  const minStore = new RegionDeltaStore({ worldId: WORLD_A });
  minStore.ensureRegion({ worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'reg_min' });
  const wrappedStore = {
    worldId: WORLD_A,
    getRegionSnapshot(rk) {
      const s = minStore.getRegionSnapshot(rk);
      if (!s) return null;
      return { key: s.key, token: s.token, epoch: s.epoch, revision: s.revision, stateHash: s.stateHash, snapshotData: s.snapshotData };
    },
    prepareOperations(rk, ops, opts) {
      return minStore.prepareOperations(rk, ops, opts);
    },
  };
  const minPort = createWarfrontRegionPort({ store: wrappedStore, worldId: WORLD_A, domainId: 0, floorId: 0 });
  const minDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: minPort });
  assert.equal(minDir.startCampaignEvent({ regionId: 'reg_min', gameDay: 1 }).ok, true);
  const anchor = minDir.getRegionAnchor('reg_min');
  assert.equal(anchor.lastCheckpointRevision, null);
  assert.equal(anchor.earliestLogFromRevision, null);
  const cap = minDir.capture();
  assert.equal(cap.regionAnchors[0].lastCheckpointRevision, null);
  assert.equal(cap.regionAnchors[0].earliestLogFromRevision, null);
});

test('inventory facts emit only on verified committed evidence and rewards remain ungranted requests', () => {
  const { store, director, regionKey } = createSharedHarness({ directorOpts: { stageGoalProgress: 200 } });
  const cid = director.startCampaignEvent({ regionId: 'reg_depot', gameDay: 1 }).campaign.campaignId;
  const revAfterStart = store.getRegionSnapshot(regionKey('reg_depot')).revision;

  // Reject unverified / replay / empty / inconsistent / cross-world inventoryChange.
  for (const [badInv, expectedReason] of [
    [{ kind: 'merchant.stock.changed', entityId: 'd1', itemId: 'soup', delta: -1, receiptId: 'r1', committed: false }, 'unverified_inventory_change'],
    [{ kind: 'merchant.stock.changed', entityId: 'd1', itemId: 'soup', delta: -1, receiptId: 'r1', committed: true, ok: false }, 'unverified_inventory_change'],
    [{ kind: 'merchant.stock.changed', entityId: 'd1', itemId: 'soup', delta: -1, receiptId: 'r1', committed: true, replay: true }, 'replayed_inventory_change'],
    [{ kind: 'merchant.stock.changed', entityId: 'd1', itemId: 'soup', delta: 0, receiptId: 'r1', committed: true }, 'empty_inventory_change'],
    [{ kind: 'merchant.stock.changed', entityId: 'd1', itemId: 'soup', delta: -1, committed: true }, 'unverified_inventory_change'],
    [{ kind: 'merchant.stock.changed', entityId: 'd1', itemId: 'soup', delta: -2, receiptId: 'r1', committed: true, stockBefore: 5, stockAfter: 4 }, 'invalid_inventory_change'],
    [{ kind: 'merchant.stock.changed', entityId: 'd1', itemId: 'soup', delta: -1, receiptId: 'r1', committed: true, worldId: WORLD_B }, 'cross_world_identity'],
    [{ kind: 'world.flag.set', entityId: 'd1', itemId: 'soup', delta: -1, receiptId: 'r1', committed: true }, 'invalid_inventory_change'],
  ]) {
    const res = director.contributeReliefOrRebuild({
      campaignId: cid,
      passportId: PASS_A,
      supplyKind: 'hot_porridge',
      quantity: 1,
      inventoryChange: badInv,
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, expectedReason);
  }
  assert.equal(store.getRegionSnapshot(regionKey('reg_depot')).revision, revAfterStart);

  // Without inventoryChange: zero stock ops emitted; reward is request-only with canonical claimKey.
  const noInv = director.contributeReliefOrRebuild({
    campaignId: cid,
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
  });
  assert.equal(noInv.ok, true);
  assert.equal(noInv.deltaPatch.operations.some((o) => o.kind === 'merchant.stock.changed' || o.kind === 'container.mutated'), false);
  assert.equal(noInv.deltaPatch.operations.some((o) => o.kind === 'unique.reward.claimed'), false);
  assert.equal(noInv.rewardRequests.length, 1);
  assert.equal(noInv.rewardRequests[0].granted, false);
  assert.equal(noInv.rewardRequests[0].status, 'requested');
  assert.equal(
    noInv.rewardRequests[0].claimKey,
    computeRewardClaimKey({
      worldId: WORLD_A,
      opportunityId: cid,
      stageId: 'relief_omen_warning_hot_porridge',
      rewardSlotId: 'slot_relief_honor',
      beneficiaryId: PASS_A,
      scope: 'per_player',
    })
  );

  // With verified inventoryChange: emitted inside the exact same single batch.
  const withInv = director.contributeReliefOrRebuild({
    campaignId: cid,
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 2,
    gameDay: 2,
    inventoryChange: {
      kind: 'container.mutated',
      entityId: 'crate_relief_01',
      itemId: 'item_hot_porridge',
      delta: -2,
      stockBefore: 10,
      stockAfter: 8,
      receiptId: 'inv_rcpt_99',
      committed: true,
    },
  });
  assert.equal(withInv.ok, true);
  assert.equal(withInv.deltaPatches.length, 1);
  const invOp = withInv.deltaPatch.operations.find((o) => o.kind === 'container.mutated');
  assert.ok(invOp);
  assert.equal(invOp.entityId, 'crate_relief_01');
  assert.equal(invOp.payload.delta, -2);
  assert.equal(invOp.payload.receiptId, 'inv_rcpt_99');
  assert.equal(invOp.payload.stockAfter, 8);
});

test('privacy separation, forbidden keys, and participant-restricted catch-up redaction', () => {
  const { store, director, subscribePeer, getEnsureHits, regionKey } = createSharedHarness();
  const regionId = 'reg_mist_ridge';
  const key = regionKey(regionId);
  const cid = director.startCampaignEvent({ regionId, gameDay: 1 }).campaign.campaignId;

  subscribePeer({ peerId: PEER_A, passportId: PASS_A, regionKey: key, lastAckedRevision: 0 });
  subscribePeer({ peerId: PEER_B, passportId: PASS_B, regionKey: key, lastAckedRevision: 0 });

  // Subscribe observer on director to verify journalEntry and restricted payloads never leak to events.
  const events = [];
  const unsub = director.subscribe((ev) => events.push(ev));

  // Public params containing forbidden private keys rejected.
  for (const forbiddenKey of ['credentials', 'authToken', 'password', 'privateStash', 'rawSeed', 'worldSeed', 'hiddenFortune', 'privateJournal', 'secretObjective', 'privateNote']) {
    const res = director.contributeReliefOrRebuild({
      campaignId: cid,
      passportId: PASS_A,
      supplyKind: 'hot_porridge',
      [forbiddenKey]: 'leak_attempt',
    });
    assert.equal(res.ok, false, `expected ${forbiddenKey} to be rejected`);
    assert.equal(res.reason, 'privacy_blocked');
  }

  // Always-forbidden keys rejected even inside restrictedDelta.
  assert.equal(
    director.contributeReliefOrRebuild({
      campaignId: cid,
      passportId: PASS_A,
      supplyKind: 'hot_porridge',
      restrictedDelta: {
        kind: 'quest.branch.resolved',
        entityId: 'secret_1',
        participantPeerIds: [PEER_A],
        payload: { credentials: 'tok_secret' },
      },
    }).reason,
    'privacy_blocked'
  );
  // Missing participants / conflicting flag / disallowed restricted kind rejected.
  assert.equal(
    director.contributeReliefOrRebuild({
      campaignId: cid,
      passportId: PASS_A,
      supplyKind: 'hot_porridge',
      restrictedDelta: { kind: 'quest.branch.resolved', entityId: 'secret_1', payload: { secretObjective: 'escort' } },
    }).reason,
    'missing_participants'
  );
  assert.equal(
    director.contributeReliefOrRebuild({
      campaignId: cid,
      passportId: PASS_A,
      supplyKind: 'hot_porridge',
      participantPeerIds: [PEER_A],
      redactedForNonParticipants: false,
    }).reason,
    'conflicting_redaction_flag'
  );
  assert.equal(
    director.contributeReliefOrRebuild({
      campaignId: cid,
      passportId: PASS_A,
      supplyKind: 'hot_porridge',
      restrictedDelta: { kind: 'world.flag.set', entityId: 'f_1', participantPeerIds: [PEER_A], payload: { value: true } },
    }).reason,
    'invalid_restricted_delta'
  );
  assert.equal(
    director.contributeReliefOrRebuild({
      campaignId: cid,
      passportId: PASS_A,
      supplyKind: 'hot_porridge',
      restrictedDelta: { kind: 'unique.reward.claimed', entityId: 'r_1', participantPeerIds: [PEER_A], payload: { a: 1 } },
    }).reason,
    'invalid_restricted_delta'
  );

  // Valid restrictedDelta commits in the same atomic batch and redacts cleanly for PEER_B.
  const draft = director.prepareContributeReliefOrRebuild({
    campaignId: cid,
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
    restrictedDelta: {
      kind: 'encounter.revealed',
      entityId: 'enc_courier_note_1',
      participantPeerIds: [PEER_A],
      participantPassportIds: [PASS_A],
      payload: { secretObjective: 'escort_miller_south', privateNote: 'use_east_bridge' },
    },
  });
  assert.equal(draft.ok, true);
  assert.equal(draft.draft.restrictedOperations.length, 1);
  assert.equal(JSON.stringify(draft.draft.publicOperations).includes('escort_miller_south'), false);
  assert.equal(JSON.stringify(draft.draft.restrictedOperations).includes('escort_miller_south'), false);
  assert.equal(JSON.stringify(draft.draft.publicOperations).includes(draft.draft.journalEntry.noteZh), false);
  assert.equal(JSON.stringify(draft.draft.publicOperations).includes(draft.draft.rewardRequests[0].claimKey), false);

  const res = draft.commit();
  assert.equal(res.ok, true);
  assert.equal(res.deltaPatches.length, 1);
  assert.equal(events.length, 1);
  assert.equal('journalEntry' in events[0], false);
  assert.equal(JSON.stringify(events[0]).includes('escort_miller_south'), false);

  const frameA = store.buildDeltaSyncFrameForPeer(PEER_A, { passportId: PASS_A });
  const frameB = store.buildDeltaSyncFrameForPeer(PEER_B, { passportId: PASS_B });
  const patchA = frameA.regionPatches[frameA.regionPatches.length - 1];
  const patchB = frameB.regionPatches[frameB.regionPatches.length - 1];
  assert.equal(patchA.baseHash, patchB.baseHash);
  assert.equal(patchA.resultHash, patchB.resultHash);

  const secretOpA = patchA.operations.find((o) => o.entityId === 'enc_courier_note_1');
  const secretOpB = patchB.operations.find((o) => o.entityId === 'enc_courier_note_1');
  assert.equal(secretOpA.payload.secretObjective, 'escort_miller_south');
  assert.equal(secretOpB.redactedForNonParticipants, true);
  assert.equal(secretOpB.payload.__redacted, true);
  assert.ok(secretOpB.payload.commitment.startsWith('pcommit_'));
  assert.equal(JSON.stringify(secretOpB).includes('escort_miller_south'), false);

  const snap = store.getRegionSnapshot(key);
  assert.equal(JSON.stringify(snap.snapshotData).includes('escort_miller_south'), false);
  assert.ok(snap.snapshotData.privateCommitments.enc_courier_note_1.commitment.startsWith('pcommit_'));

  // Reconnect catch-up envelope also redacts for non-participant PEER_B while keeping hashes identical.
  const catchupA = store.buildReconnectCatchupEnvelope({
    peerId: PEER_A,
    passportId: PASS_A,
    clientRevisions: { [store.getRevisionIndex().entries && Object.keys(store.getRevisionIndex().entries)[0]]: 0 },
  });
  const catchupB = store.buildReconnectCatchupEnvelope({
    peerId: PEER_B,
    passportId: PASS_B,
    clientRevisions: { [Object.keys(store.getRevisionIndex().entries)[0]]: 0 },
  });
  assert.equal(JSON.stringify(catchupA).includes('escort_miller_south'), true);
  assert.equal(JSON.stringify(catchupB).includes('escort_miller_south'), false);

  // Outer participantPeerIds without restrictedDelta restricts the relief op while leaving stage flags public.
  const scoped = director.contributeReliefOrRebuild({
    campaignId: cid,
    passportId: PASS_A,
    supplyKind: 'herbal_bandage',
    quantity: 1,
    gameDay: 2,
    participantPeerIds: [PEER_A],
  });
  assert.equal(scoped.ok, true);
  const scopedOp = scoped.deltaPatch.operations.find((o) => o.kind === 'quest.branch.resolved');
  assert.equal(scopedOp.redactedForNonParticipants, true);
  const startFlags = director.listRegionDeltaPatches(regionId)[0].operations.filter((o) => o.kind === 'world.flag.set');
  assert.equal(startFlags.every((o) => o.redactedForNonParticipants !== true), true);
  assert.equal(getEnsureHits(), 0);

  unsub();
  unsub();
});

test('idempotent replay, key-order invariance, same-key conflict, cancel, concurrent drafts, and bounded eviction', () => {
  const { store, director, regionKey } = createSharedHarness({
    directorOpts: { stageGoalProgress: 200, maxCommandRecords: 3, maxJournalEntriesPerPassport: 2 },
  });
  const regionId = 'reg_cedar_vale';
  const key = regionKey(regionId);
  const events = [];
  director.subscribe((ev) => events.push(ev));

  const s1 = director.startCampaignEvent({ regionId, campaignId: 'camp_cedar', gameDay: 1, commandId: 'cmd_s1' });
  assert.equal(s1.ok, true);
  const revAfterStart = store.getRegionSnapshot(key).revision;
  assert.equal(events.length, 1);

  // Replay start returns cached patch, replay: true, zero new revision or event.
  const s1Replay = director.startCampaignEvent({ regionId, campaignId: 'camp_cedar', gameDay: 1, commandId: 'cmd_s1' });
  assert.equal(s1Replay.ok, true);
  assert.equal(s1Replay.replay, true);
  assert.equal(s1Replay.deltaPatch.resultHash, s1.deltaPatch.resultHash);
  assert.equal(store.getRegionSnapshot(key).revision, revAfterStart);
  assert.equal(events.length, 1);

  // Same commandId + different payload on same campaign rejects.
  assert.equal(
    director.startCampaignEvent({ regionId, campaignId: 'camp_cedar', gameDay: 2, commandId: 'cmd_s1' }).reason,
    'command_id_conflict'
  );
  // Same commandId on a different action for the same campaign rejects.
  assert.equal(
    director.advanceCampaignStage({ campaignId: 'camp_cedar', gameDay: 1, commandId: 'cmd_s1' }).reason,
    'command_id_conflict'
  );
  // Same commandId on a different region or campaign succeeds.
  assert.equal(
    director.startCampaignEvent({ regionId: 'reg_other', campaignId: 'camp_other', gameDay: 1, commandId: 'cmd_s1' }).ok,
    true
  );

  // Duplicate campaignId without matching commandId rejects.
  assert.equal(
    director.startCampaignEvent({ regionId, campaignId: 'camp_cedar', gameDay: 1, commandId: 'cmd_s_dup' }).reason,
    'duplicate_campaign'
  );

  // Contribute with omitted gameDay and nested object; replay with reordered keys & later updatedAtGameDay succeeds.
  const c1 = director.contributeReliefOrRebuild({
    campaignId: 'camp_cedar',
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    commandId: 'cmd_c1',
    restrictedDelta: {
      kind: 'quest.branch.resolved',
      entityId: 'rd_1',
      participantPeerIds: [PEER_A],
      payload: { a: 1, b: { x: 2, y: 3 } },
    },
  });
  assert.equal(c1.ok, true);
  // Cancelled draft does not consume commandId or advance revision.
  const revBeforeCancel = store.getRegionSnapshot(key).revision;
  const cancelledDraft = director.prepareContributeReliefOrRebuild({
    campaignId: 'camp_cedar',
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    commandId: 'cmd_cancel_me',
  });
  assert.equal(cancelledDraft.ok, true);
  assert.equal(cancelledDraft.cancel().ok, true);
  assert.equal(cancelledDraft.cancel().cancelled, true);
  assert.equal(cancelledDraft.commit().reason, 'already_cancelled');
  assert.equal(store.getRegionSnapshot(key).revision, revBeforeCancel);

  // Advance day via another command (also exercises bounded maxCommandRecords=3 eviction: cmd_s1 evicted!).
  assert.equal(
    director.contributeReliefOrRebuild({
      campaignId: 'camp_cedar',
      passportId: PASS_A,
      supplyKind: 'herbal_bandage',
      quantity: 1,
      gameDay: 9,
      commandId: 'cmd_cancel_me',
    }).ok,
    true
  );
  // Replay cmd_c1 with reordered keys (still inside window of 3: cmd_s1(other), cmd_c1, cmd_cancel_me).
  const revBeforeReplay = store.getRegionSnapshot(key).revision;
  const c1Replay = director.contributeReliefOrRebuild({
    campaignId: 'camp_cedar',
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    commandId: 'cmd_c1',
    restrictedDelta: {
      kind: 'quest.branch.resolved',
      entityId: 'rd_1',
      participantPeerIds: [PEER_A],
      payload: { b: { y: 3, x: 2 }, a: 1 },
    },
  });
  assert.equal(c1Replay.ok, true);
  assert.equal(c1Replay.replay, true);
  assert.equal(c1Replay.rewardRequests[0].claimKey, c1.rewardRequests[0].claimKey);
  assert.equal(store.getRegionSnapshot(key).revision, revBeforeReplay);
  assert.equal(director.getCampaignSnapshot('camp_cedar').contributionCount, 2);

  // Bounded eviction check (4 committed commands total with cap 3 -> 1 evicted).
  assert.equal(
    director.contributeReliefOrRebuild({
      campaignId: 'camp_cedar',
      passportId: PASS_A,
      supplyKind: 'hot_porridge',
      quantity: 1,
      gameDay: 9,
      commandId: 'cmd_c3',
    }).ok,
    true
  );
  const cap = director.capture();
  assert.equal(cap.commandDedupe.records.length, 3);
  assert.equal(cap.commandDedupe.evictedCount, 2);
  assert.equal(cap.commandDedupe.watermarkSeq, 2);
  assert.equal(cap.journals[0].entries.length, 2);
  assert.equal(cap.journals[0].evictedCount, 1);

  // Two competing drafts on same region: committing second invalidates first.
  const p1 = director.prepareAdvanceCampaignStage({ campaignId: 'camp_cedar', gameDay: 10 });
  const p2 = director.prepareAdvanceCampaignStage({ campaignId: 'camp_cedar', gameDay: 10 });
  assert.equal(p2.commit().ok, true);
  assert.equal(p2.cancel().reason, 'already_committed');
  assert.equal(p1.commit().reason, 'stale_base_revision');

  // Two independent drafts on different regions can both commit.
  const pA = director.prepareAdvanceCampaignStage({ campaignId: 'camp_cedar', gameDay: 11 });
  const pB = director.prepareAdvanceCampaignStage({ campaignId: 'camp_other', gameDay: 11 });
  assert.equal(pA.commit().ok, true);
  assert.equal(pB.commit().ok, true);

  // Final advance to completed_peaceful + replay vs fresh alreadyCompleted.
  assert.equal(director.advanceCampaignStage({ campaignId: 'camp_cedar', gameDay: 12 }).ok, true);
  const finalAdv = director.advanceCampaignStage({ campaignId: 'camp_cedar', gameDay: 13, commandId: 'cmd_done' });
  assert.equal(finalAdv.ok, true);
  assert.equal(finalAdv.currentStage, 'completed_peaceful');
  const finalReplay = director.advanceCampaignStage({ campaignId: 'camp_cedar', gameDay: 13, commandId: 'cmd_done' });
  assert.equal(finalReplay.ok, true);
  assert.equal(finalReplay.replay, true);
  assert.equal(finalReplay.previousStage, 'postwar_rebuild');
  assert.equal(finalReplay.currentStage, 'completed_peaceful');
  const freshAfterDone = director.advanceCampaignStage({ campaignId: 'camp_cedar', gameDay: 14 });
  assert.equal(freshAfterDone.ok, true);
  assert.equal(freshAfterDone.alreadyCompleted, true);
  assert.equal(freshAfterDone.deltaPatch, null);
});

test('re-entrancy, guest authority, sanctuaries, bad identities, accessors, cross-world, and store faults', () => {
  // Re-entrancy inside port.read, port.prepare, portHandle.commit, and subscribe.
  const store = new RegionDeltaStore({ worldId: WORLD_A });
  const realPort = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 0, floorId: 0 });
  let dir = null;
  const reentrantResults = {};
  let triggerRead = true;
  let triggerPrepare = true;
  let triggerCommit = true;

  const spyPort = Object.freeze({
    worldId: WORLD_A,
    domainId: 0,
    floorId: 0,
    read(rid) {
      if (triggerRead && dir) {
        triggerRead = false;
        reentrantResults.read = dir.startCampaignEvent({ regionId: 'reg_re1' });
        assert.throws(() => dir.capture(), (e) => e.reason === 'reentrant_warfront_operation');
      }
      return realPort.read(rid);
    },
    prepare(req) {
      if (triggerPrepare && dir) {
        triggerPrepare = false;
        reentrantResults.prepare = dir.startCampaignEvent({ regionId: 'reg_re2' });
      }
      const h = realPort.prepare(req);
      if (!h.ok) return h;
      return Object.freeze({
        ok: true,
        commit() {
          if (triggerCommit && dir) {
            triggerCommit = false;
            reentrantResults.commit = dir.startCampaignEvent({ regionId: 'reg_re3' });
          }
          return h.commit();
        },
        cancel() {
          return h.cancel();
        },
      });
    },
  });
  dir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: spyPort });

  let observedSnapshot = null;
  dir.subscribe((ev) => {
    observedSnapshot = dir.getCampaignSnapshot(ev.campaignId);
    reentrantResults.subscribe = dir.startCampaignEvent({ regionId: 'reg_re4' });
    throw new Error('listener boom');
  });
  assert.throws(() => dir.subscribe(async () => {}), (e) => e.reason === 'async_callback_unsupported');

  const started = dir.startCampaignEvent({ regionId: 'reg_main', gameDay: 1 });
  assert.equal(started.ok, true);
  assert.equal(reentrantResults.read.reason, 'reentrant_warfront_operation');
  assert.equal(reentrantResults.prepare.reason, 'reentrant_warfront_operation');
  assert.equal(reentrantResults.commit.reason, 'reentrant_warfront_operation');
  assert.equal(reentrantResults.subscribe.reason, 'reentrant_warfront_operation');
  assert.equal(observedSnapshot.campaignId, started.campaign.campaignId);
  assert.equal(dir.listCampaignSnapshots().length, 1);

  // Guest authority cannot write or escalate per-call.
  const guestDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: realPort, authority: 'guest' });
  assert.equal(guestDir.startCampaignEvent({ regionId: 'reg_g' }).reason, 'guest_authority');
  assert.equal(guestDir.startCampaignEvent({ regionId: 'reg_g', authority: 'host' }).reason, 'guest_authority');
  assert.equal(dir.startCampaignEvent({ regionId: 'reg_g', authority: 'guest' }).reason, 'guest_authority');
  assert.equal(dir.startCampaignEvent({ regionId: 'reg_g', authority: 'root' }).reason, 'invalid_authority');

  // Sanctuaries (all 5 hubs, alias, topologyLayer, plot_local, plotId, leasedShopId, premisesId).
  for (const hub of [...SHARED_PUBLIC_HUB_IDS, 'enclave_caravan_greysail_cove_port']) {
    assert.equal(dir.startCampaignEvent({ regionId: hub }).code, 'SANCTUARY_REGION_PROTECTED');
  }
  for (const sParams of [
    { regionId: 'reg_s1', zoneScope: 'plot_local' },
    { regionId: 'reg_s1', authorityScope: 'plot_local' },
    { regionId: 'reg_s1', isInsidePersonalPlot: true },
    { regionId: 'reg_s1', topologyLayer: 'L0_fixed_core' },
    { regionId: 'reg_s1', plotId: 'plot_1' },
    { regionId: 'reg_s1', leasedShopId: 'shop_1' },
    { regionId: 'reg_s1', premisesId: 'prem_1' },
    { regionId: 'reg_s1', hubId: SHARED_PUBLIC_HUB_IDS[0] },
  ]) {
    assert.equal(dir.startCampaignEvent(sParams).code, 'SANCTUARY_REGION_PROTECTED');
  }
  const cid = started.campaign.campaignId;
  assert.equal(dir.advanceCampaignStage({ campaignId: cid, zoneScope: 'plot_local' }).code, 'SANCTUARY_REGION_PROTECTED');
  assert.equal(
    dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, supplyKind: 'hot_porridge', plotId: 'plot_1' }).code,
    'SANCTUARY_REGION_PROTECTED'
  );

  // Cross-world, partition mismatch, region mismatch, bad identities, getters, dangerous keys.
  assert.equal(dir.startCampaignEvent({ regionId: 'reg_x', worldId: WORLD_B }).reason, 'cross_world_identity');
  assert.equal(dir.startCampaignEvent({ regionId: 'reg_x', domainId: 1 }).reason, 'region_partition_mismatch');
  assert.equal(dir.startCampaignEvent({ regionId: 'reg_x', floorId: 1 }).reason, 'region_partition_mismatch');
  assert.equal(dir.startCampaignEvent({ regionId: ' reg_x ' }).reason, 'invalid_region_id');
  assert.equal(dir.startCampaignEvent({ regionId: 'reg_x|d:0' }).reason, 'invalid_region_id');
  assert.equal(dir.advanceCampaignStage({ campaignId: cid, regionId: 'reg_wrong' }).reason, 'region_mismatch');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: 'bad', supplyKind: 'hot_porridge' }).reason, 'invalid_passport_id');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, actorId: 'bad', supplyKind: 'hot_porridge' }).reason, 'invalid_actor_id');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, peerId: 'bad', supplyKind: 'hot_porridge' }).reason, 'invalid_peer_id');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, supplyKind: 'constructor' }).reason, 'invalid_supply_kind');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, supplyKind: 'hot_porridge', targetSetpieceId: 'nope' }).reason, 'invalid_setpiece_id');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, supplyKind: 'hot_porridge', quantity: 0 }).reason, 'invalid_quantity');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, supplyKind: 'hot_porridge', quantity: 11 }).reason, 'invalid_quantity');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, supplyKind: 'hot_porridge', quantity: 1.5 }).reason, 'invalid_quantity');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, supplyKind: 'hot_porridge', gameSeconds: -1 }).reason, 'invalid_game_seconds');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, supplyKind: 'hot_porridge', gameSeconds: Number.NaN }).reason, 'invalid_game_seconds');
  assert.equal(dir.contributeReliefOrRebuild({ campaignId: cid, passportId: PASS_A, supplyKind: 'hot_porridge', participantPeerIds: [PEER_A, PEER_A] }).reason, 'invalid_participant_peer_ids');
  assert.equal(dir.startCampaignEvent({ regionId: 'reg_x', campaignKind: 'bad_kind' }).reason, 'invalid_campaign_kind');
  assert.equal(dir.startCampaignEvent({ regionId: 'reg_x', campaignId: 'bad id' }).reason, 'invalid_campaign_id');
  assert.equal(dir.startCampaignEvent({ regionId: 'reg_x', commandId: '   ' }).reason, 'invalid_command_id');
  assert.equal(dir.startCampaignEvent(null).reason, 'invalid_params');

  let getterCount = 0;
  const badParams = { regionId: 'reg_x' };
  Object.defineProperty(badParams, 'gameDay', {
    enumerable: true,
    get() {
      getterCount += 1;
      return 1;
    },
  });
  assert.equal(dir.startCampaignEvent(badParams).reason, 'invalid_params');
  assert.equal(getterCount, 0);
  assert.equal(dir.startCampaignEvent(JSON.parse('{"regionId":"reg_x","__proto__":{}}')).reason, 'dangerous_property');

  // Checkpoint failure in RegionDeltaStore rolls back cleanly with zero director mutation.
  const failingChkStore = new RegionDeltaStore({
    worldId: WORLD_A,
    checkpointIntervalRevisions: 1,
    checkpointManager: {
      createCheckpoint() {
        throw new Error('disk_full');
      },
    },
  });
  const chkPort = createWarfrontRegionPort({ store: failingChkStore, worldId: WORLD_A, domainId: 0, floorId: 0 });
  const chkDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: chkPort });
  const chkRes = chkDir.startCampaignEvent({ regionId: 'reg_chk', gameDay: 1, commandId: 'cmd_chk' });
  assert.equal(chkRes.ok, false);
  assert.equal(chkDir.listCampaignSnapshots().length, 0);
  assert.equal(chkDir.listRegionDeltaPatches().length, 0);
  assert.equal(chkDir.capture(), null);
  assert.equal(failingChkStore._regions.size, 0);

  // Port returning tampered patch rejected without mutating director.
  const tamperedPort = Object.freeze({
    worldId: WORLD_A,
    domainId: 0,
    floorId: 0,
    read: (rid) => realPort.read(rid),
    prepare(req) {
      const h = realPort.prepare(req);
      if (!h.ok) return h;
      return Object.freeze({
        ok: true,
        commit() {
          const p = h.commit();
          return { ...p, toRevision: p.toRevision + 99 };
        },
        cancel: () => h.cancel(),
      });
    },
  });
  const tamperedDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: tamperedPort });
  assert.equal(tamperedDir.startCampaignEvent({ regionId: 'reg_tamper', gameDay: 1 }).reason, 'store_invalid_result');
  assert.equal(tamperedDir.listCampaignSnapshots().length, 0);

  // Port throwing synchronously on read / prepare / commit returns failure cleanly.
  const throwPort = (where) =>
    Object.freeze({
      worldId: WORLD_A,
      domainId: 0,
      floorId: 0,
      read(rid) {
        if (where === 'read') throw new Error('boom');
        return realPort.read(rid);
      },
      prepare() {
        if (where === 'prepare') throw new Error('boom');
        return Object.freeze({
          ok: true,
          commit() {
            if (where === 'commit') throw new Error('boom');
            return Promise.resolve({});
          },
          cancel: () => ({ ok: true, cancelled: true }),
        });
      },
    });
  assert.equal(new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: throwPort('read') }).startCampaignEvent({ regionId: 'reg_t1' }).reason, 'store_read_error');
  assert.equal(new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: throwPort('prepare') }).startCampaignEvent({ regionId: 'reg_t2' }).reason, 'store_prepare_error');
  assert.equal(new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: throwPort('commit') }).startCampaignEvent({ regionId: 'reg_t3' }).reason, 'store_commit_error');
  assert.equal(new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: throwPort('async_commit') }).startCampaignEvent({ regionId: 'reg_t4' }).reason, 'store_async_unsupported');

  // Dispose guards.
  dir.dispose();
  dir.dispose();
  assert.equal(dir.disposed, true);
  assert.equal(dir.mode, 'shared');
  assert.equal(dir.startCampaignEvent({ regionId: 'reg_after' }).reason, 'disposed');
  assert.throws(() => dir.capture(), (e) => e.reason === 'disposed');
  assert.equal(dir.prepareRestore(null).reason, 'disposed');
  assert.throws(() => dir.subscribe(() => {}), (e) => e.reason === 'disposed');
});

test('capture, prepareRestore (apply/rollback/abort), validation, cold load, reconcile, successor proof, and legacy migration', () => {
  const h1 = createSharedHarness({ directorOpts: { stageGoalProgress: 100 } });
  assert.equal(h1.director.capture(), null);

  const regionId = 'reg_pine_watch';
  const key = h1.regionKey(regionId);
  const startRes = h1.director.startCampaignEvent({ regionId, campaignId: 'camp_pine', gameDay: 1, commandId: 'cmd_s' });
  assert.equal(startRes.ok, true);
  const contribRes = h1.director.contributeReliefOrRebuild({
    campaignId: 'camp_pine',
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
    commandId: 'cmd_c',
    restrictedDelta: {
      kind: 'encounter.revealed',
      entityId: 'sec_pine',
      participantPeerIds: [PEER_A],
      payload: { secretObjective: 'never_in_capture' },
    },
  });
  assert.equal(contribRes.ok, true);

  const captured = h1.director.capture();
  assert.ok(captured);
  assert.equal(captured.version, 1);
  assert.equal(captured.worldId, WORLD_A);
  assert.equal(captured.domainId, 0);
  assert.equal(captured.floorId, 0);
  assert.equal(captured.mode, 'shared');
  assert.equal(Object.isFrozen(captured), true);
  assert.equal(JSON.stringify(captured).includes('never_in_capture'), false);
  const roundTripped = JSON.parse(JSON.stringify(captured));

  // Reject malformed / future / cross-world / wrong-partition / dual-shape / duplicate / accessor snapshots.
  const hBad = createSharedHarness();
  for (const [mutator, expectedReason] of [
    [(s) => ({ ...s, version: 2 }), 'unsupported_version'],
    [(s) => ({ ...s, version: 0 }), 'unsupported_version'],
    [(s) => ({ ...s, worldId: WORLD_B }), 'cross_world_identity'],
    [(s) => ({ ...s, domainId: 1 }), 'region_partition_mismatch'],
    [(s) => ({ ...s, floorId: 2 }), 'region_partition_mismatch'],
    [(s) => ({ ...s, regionRevisions: [] }), 'conflicting_dual_shape'],
    [(s) => ({ ...s, extensions: {}, tier0Services: {} }), 'conflicting_dual_shape'],
    [(s) => ({ ...s, campaigns: [s.campaigns[0], s.campaigns[0]] }), 'duplicate_campaign_id'],
    [(s) => ({ ...s, regionAnchors: [s.regionAnchors[0], s.regionAnchors[0]] }), 'duplicate_region_anchor'],
    [(s) => ({ ...s, regionAnchors: [] }), 'missing_region_anchor'],
    [(s) => ({ ...s, commandDedupe: { ...s.commandDedupe, records: [s.commandDedupe.records[0], { ...s.commandDedupe.records[0], seq: 2 }] } }), 'duplicate_command_record'],
    [(s) => ({ ...s, commandDedupe: { ...s.commandDedupe, records: [s.commandDedupe.records[0], { ...s.commandDedupe.records[1], seq: 1 }] } }), 'invalid_snapshot'],
    [(s) => ({ ...s, journals: [s.journals[0], s.journals[0]] }), 'duplicate_journal_passport'],
    [(s) => ({ ...s, campaigns: [{ ...s.campaigns[0], stageIndex: 3 }] }), 'invalid_snapshot'],
    [(s) => ({ ...s, campaigns: [{ ...s.campaigns[0], stageHistory: ['frontline_advance', 'omen_warning'] }] }), 'invalid_snapshot'],
    [(s) => ({ ...s, campaigns: [{ ...s.campaigns[0], activeSetpieceIds: ['c8_war_homecoming_waypost'] }] }), 'invalid_setpiece_id'],
    [(s) => ({ ...s, campaigns: [{ ...s.campaigns[0], regionId: SHARED_PUBLIC_HUB_IDS[0] }] }), 'sanctuary_region_protected'],
    [(s) => ({ ...s, credentials: 'x' }), 'privacy_blocked'],
    [
      (s) => ({
        ...s,
        commandDedupe: {
          ...s.commandDedupe,
          records: [
            s.commandDedupe.records[0],
            {
              ...s.commandDedupe.records[1],
              outcome: {
                ...s.commandDedupe.records[1].outcome,
                rewardRequests: [{ ...s.commandDedupe.records[1].outcome.rewardRequests[0], granted: true }],
              },
            },
          ],
        },
      }),
      'invalid_snapshot',
    ],
  ]) {
    const res = hBad.director.prepareRestore(mutator(structuredClone(roundTripped)));
    assert.equal(res.ok, false, `expected ${expectedReason}`);
    assert.equal(res.reason, expectedReason);
  }
  let snapGetterHits = 0;
  const accessorSnap = structuredClone(roundTripped);
  Object.defineProperty(accessorSnap, 'mode', {
    enumerable: true,
    get() {
      snapGetterHits += 1;
      return 'shared';
    },
  });
  assert.equal(hBad.director.prepareRestore(accessorSnap).reason, 'invalid_snapshot');
  assert.equal(snapGetterHits, 0);
  assert.equal(hBad.director.prepareRestore(roundTripped, { verifyContinuity: async () => ({ ok: true }) }).reason, 'async_callback_unsupported');

  // Unsorted commandDedupe.records are normalized cleanly to ascending seq order.
  const unsortedSnap = structuredClone(roundTripped);
  unsortedSnap.commandDedupe.records.reverse();
  const hUnsorted = createSharedHarness({ directorOpts: { maxCommandRecords: 2 } });
  const uPrep = hUnsorted.director.prepareRestore(unsortedSnap);
  assert.equal(uPrep.ok, true);
  assert.equal(uPrep.abort().ok, true);
  assert.equal(uPrep.apply().reason, 'restore_already_aborted');

  // Cold load onto empty store -> read-only pending_evidence, zero ensureRegion, blocks writes.
  const coldStore = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 50000 });
  const coldPort = createWarfrontRegionPort({ store: coldStore, worldId: WORLD_A, domainId: 0, floorId: 0 });
  const coldDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: coldPort });
  const coldPrep = coldDir.prepareRestore(roundTripped);
  assert.equal(coldPrep.ok, true);
  assert.equal(coldPrep.status.writeBlocked, true);
  assert.equal(coldPrep.status.reason, 'missing_region_evidence');
  assert.equal(coldPrep.apply.constructor, Function);
  assert.equal(coldPrep.rollback.constructor, Function);
  assert.equal(coldPrep.abort.constructor, Function);
  assert.equal(coldPrep.apply().ok, true);
  assert.equal(coldDir.writeBlocked, true);
  assert.equal(coldStore._regions.size, 0);
  assert.equal(coldPrep.abort().reason, 'restore_already_applied');
  assert.equal(coldPrep.apply().reason, 'restore_already_applied');

  // Writes & replays rejected while write-blocked; capture() preserves snapshot.
  assert.equal(
    coldDir.contributeReliefOrRebuild({ campaignId: 'camp_pine', passportId: PASS_A, supplyKind: 'hot_porridge', quantity: 1, gameDay: 2, commandId: 'cmd_c' }).reason,
    'missing_region_evidence'
  );
  assert.deepEqual(coldDir.capture(), captured);

  // Store behind anchor -> still blocked with store_behind_anchor.
  coldStore.appendOperations(key, startRes.deltaPatch.operations.map(({ opId, revision, ...rest }) => rest), { epoch: 0 });
  const behindStatus = coldDir.reconcileRegionAnchors();
  assert.equal(behindStatus.ok, true);
  assert.equal(behindStatus.writeBlocked, true);
  assert.equal(behindStatus.reason, 'store_behind_anchor');

  // Populate remaining ops matching h1's anchor (exact same stateHash!).
  // Use matching port copy from h1 for exact hash parity, including restricted op.
  const hotDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: h1.port });
  const hotPrep = hotDir.prepareRestore(roundTripped);
  assert.equal(hotPrep.ok, true);
  assert.equal(hotPrep.status.writeBlocked, false);
  assert.equal(hotPrep.apply().ok, true);
  assert.equal(hotDir.writeBlocked, false);
  assert.equal(hotDir.listRegionDeltaPatches().length, 0);

  // Replay after reload returns exact claimKey with replay: true and zero store writes.
  const revBeforeHotReplay = h1.store.getRegionSnapshot(key).revision;
  const hotReplay = hotDir.contributeReliefOrRebuild({
    campaignId: 'camp_pine',
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
    commandId: 'cmd_c',
    restrictedDelta: {
      kind: 'encounter.revealed',
      entityId: 'sec_pine',
      participantPeerIds: [PEER_A],
      payload: { secretObjective: 'never_in_capture' },
    },
  });
  assert.equal(hotReplay.ok, true);
  assert.equal(hotReplay.replay, true);
  assert.equal(hotReplay.rewardRequests[0].claimKey, contribRes.rewardRequests[0].claimKey);
  assert.equal(hotReplay.deltaPatches.length, 0);
  assert.equal(hotReplay.journalEntry.entryId, contribRes.journalEntry.entryId);
  assert.equal(h1.store.getRegionSnapshot(key).revision, revBeforeHotReplay);

  // Rollback reverses restore and restore(null) resets cleanly.
  const resetPrep = hotDir.prepareRestore(null);
  assert.equal(resetPrep.apply().ok, true);
  assert.equal(hotDir.capture(), null);
  assert.equal(resetPrep.rollback().ok, true);
  assert.equal(resetPrep.rollback().ok, true);
  assert.equal(hotDir.getCampaignSnapshot('camp_pine').contributionCount, 1);

  // Concurrent mutation between prepareRestore and apply rejects apply.
  const staleRestore = hotDir.prepareRestore(null);
  assert.equal(
    hotDir.contributeReliefOrRebuild({ campaignId: 'camp_pine', passportId: PASS_A, supplyKind: 'hot_porridge', quantity: 1, commandId: 'cmd_new_1' }).ok,
    true
  );
  assert.equal(staleRestore.apply().reason, 'stale_restore_prepare');

  // Apply restore invalidates pre-existing staged mutation draft.
  const pendingDraft = hotDir.prepareAdvanceCampaignStage({ campaignId: 'camp_pine' });
  assert.equal(pendingDraft.ok, true);
  assert.equal(hotDir.prepareRestore(null).apply().ok, true);
  assert.equal(pendingDraft.commit().reason, 'stale_base_revision');

  // Hash mismatch at same revision & epoch mismatch.
  const forkStore = new RegionDeltaStore({ worldId: WORLD_A });
  const forkOps = [];
  const targetRev = captured.regionAnchors[0].revision;
  for (let i = 0; i < targetRev; i += 1) {
    forkOps.push({ kind: 'world.flag.set', entityId: `flag_other_${i}`, gameSeconds: 10, payload: { value: true } });
  }
  forkStore.appendOperations(key, forkOps, { epoch: 0 });
  const forkDir = new WarfrontAndCalamityDirector({
    worldId: WORLD_A,
    regionPort: createWarfrontRegionPort({ store: forkStore, worldId: WORLD_A, domainId: 0, floorId: 0 }),
  });
  const forkPrep = forkDir.prepareRestore(roundTripped);
  assert.equal(forkPrep.ok, true);
  assert.equal(forkPrep.status.writeBlocked, true);
  assert.equal(forkPrep.status.reason, 'anchor_hash_mismatch');

  const epochStore = new RegionDeltaStore({ worldId: WORLD_A });
  epochStore.ensureRegion(key, { epoch: 9 });
  const epochDir = new WarfrontAndCalamityDirector({
    worldId: WORLD_A,
    regionPort: createWarfrontRegionPort({ store: epochStore, worldId: WORLD_A, domainId: 0, floorId: 0 }),
  });
  assert.equal(epochDir.prepareRestore(roundTripped).status.reason, 'stale_epoch');

  // Successor continuity: merchant writes after capture -> unverified without verifier, verified with verifier.
  h1.store.appendOperation(key, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_pine',
    gameSeconds: 999,
    payload: { itemId: 'oak', stock: 4 },
  });
  const succDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: h1.port });
  const unverified = succDir.prepareRestore(roundTripped);
  assert.equal(unverified.status.writeBlocked, true);
  assert.equal(unverified.status.reason, 'unverified_region_successor');
  assert.equal(unverified.apply().ok, true);

  // Reconcile with failing/throwing/compacted verifier stays blocked.
  assert.equal(
    succDir.reconcileRegionAnchors({ verifyContinuity: () => ({ ok: false, continuous: false, reason: 'compacted_log_gap' }) }).reason,
    'compacted_log_gap'
  );
  assert.equal(
    succDir.reconcileRegionAnchors({ verifyContinuity: () => { throw new Error('err'); } }).writeBlocked,
    true
  );
  // Reconcile with valid verifier succeeds (stage flag matches omen_warning).
  const reconciled = succDir.reconcileRegionAnchors({ verifyContinuity: makeContinuityVerifier(h1.store, key) });
  assert.equal(reconciled.writeBlocked, false);
  assert.equal(succDir.getRegionAnchor(regionId).revision, h1.store.getRegionSnapshot(key).revision);

  // Tampered worldFlags on successor still rejected even if verifier returns true.
  h1.store.appendOperation(key, {
    kind: 'world.flag.set',
    entityId: 'flag_warfront_camp_pine_stage_omen_warning',
    gameSeconds: 1000,
    payload: { value: false },
  });
  const tamperedSuccDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: h1.port });
  assert.equal(
    tamperedSuccDir.prepareRestore(roundTripped, { verifyContinuity: () => ({ ok: true, continuous: true }) }).status.reason,
    'anchor_hash_mismatch'
  );

  // Legacy standalone snapshot restored into shared director stays read-only without proof, promotes with valid proof.
  const legacyDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, domainId: 0, floorId: 0 });
  assert.equal(legacyDir.startCampaignEvent({ regionId: 'reg_leg', campaignId: 'camp_leg', gameDay: 1 }).ok, true);
  const legacySnap = legacyDir.capture();
  assert.equal(legacySnap.mode, 'standalone');

  const migStore = new RegionDeltaStore({ worldId: WORLD_A });
  const migSeed = migStore.ensureRegion({ worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'reg_leg' }, { epoch: 1 });
  const migDir = new WarfrontAndCalamityDirector({
    worldId: WORLD_A,
    regionPort: createWarfrontRegionPort({ store: migStore, worldId: WORLD_A, domainId: 0, floorId: 0 }),
  });
  const migUnverified = migDir.prepareRestore(legacySnap);
  assert.equal(migUnverified.status.writeBlocked, true);
  assert.equal(migUnverified.status.reason, 'unverified_legacy_migration');
  assert.equal(migUnverified.apply().ok, true);
  assert.equal(migDir.capture().mode, 'standalone');

  const migVerified = migDir.reconcileRegionAnchors({
    legacyMigrationProof: ({ anchor }) => ({
      ok: true,
      mapped: true,
      targetEpoch: migSeed.epoch,
      targetRevision: migSeed.revision,
      targetStateHash: anchor.source === 'legacy_standalone' ? migSeed.stateHash : '',
    }),
  });
  assert.equal(migVerified.writeBlocked, false);
  assert.equal(migDir.capture().mode, 'shared');
  assert.equal(migDir.advanceCampaignStage({ campaignId: 'camp_leg', gameDay: 2 }).ok, true);

  // Shared snapshot restored into standalone director stays write-blocked.
  const standaloneOnly = new WarfrontAndCalamityDirector({ worldId: WORLD_A, domainId: 0, floorId: 0 });
  assert.equal(standaloneOnly.prepareRestore(roundTripped).status.reason, 'missing_region_port');
});

test('legacy standalone interface preserves defaults, contiguous hash chain, and capture/restore', () => {
  const dir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, stageGoalProgress: 70 });
  assert.equal(dir.mode, 'standalone');
  assert.equal(dir.domainId, 1);
  assert.equal(dir.floorId, 0);

  const s = dir.startCampaignEvent({ regionId: 'reg_old', campaignKind: 'calamity_tide', gameDay: 1, commandId: 'old_1' });
  assert.equal(s.ok, true);
  assert.equal(s.deltaPatch.domainId, 1);
  assert.equal(s.deltaPatch.epoch, 1);
  assert.equal(s.deltaPatch.operations[0].opId.startsWith('op_wf_'), true);

  const c = dir.contributeReliefOrRebuild({
    campaignId: s.campaign.campaignId,
    passportId: PASS_A,
    supplyKind: 'early_warning_oil',
    quantity: 2,
    gameDay: 2,
    commandId: 'old_2',
  });
  assert.equal(c.ok, true);
  assert.equal(c.stageAdvanced, true);
  assert.equal(c.currentStage, 'frontline_advance');
  assert.equal(c.deltaPatches.length, 1);
  assert.equal(c.deltaPatch.baseHash, s.deltaPatch.resultHash);
  assert.equal(c.deltaPatch.fromRevision, s.deltaPatch.toRevision);

  const snap = dir.capture();
  const dir2 = new WarfrontAndCalamityDirector({ worldId: WORLD_A, stageGoalProgress: 70 });
  const prep = dir2.prepareRestore(snap);
  assert.equal(prep.ok, true);
  assert.equal(prep.status.writeBlocked, false);
  assert.equal(prep.apply().ok, true);

  // Continues contiguous hash chain after standalone restore.
  const a = dir2.advanceCampaignStage({ campaignId: s.campaign.campaignId, gameDay: 3 });
  assert.equal(a.ok, true);
  assert.equal(a.deltaPatch.baseHash, c.deltaPatch.resultHash);
  assert.equal(a.deltaPatch.fromRevision, c.deltaPatch.toRevision);
});

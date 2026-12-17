/**
 * @file tests/turn22-warfront-save.test.js
 * Turn 22 WP-22AI verification suite: A12 optional sparse warfront save slice,
 * dual-format V19/V20 `SessionServices` / `SessionSnapshots` integration,
 * identity/partition/watermark/compaction-evidence verification, cold/hot
 * restore and same-world rebind, W2S fault injection (`abort` and LIFO
 * `rollback`), and strict borrowed region store/port write-isolation.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Scene, Vector3 } from 'three';

import * as SessionServicesMod from '../src/app/SessionServices.js';
import {
  attachWorldSystems,
  captureServices,
  connectAtomicWorld,
  restoreServices,
} from '../src/app/SessionServices.js';
import { createWorldSystems } from '../src/app/WorldSystems.js';
import { SessionSnapshots } from '../src/save/slices/SessionSnapshots.js';
import { createGrowthSlice } from '../src/save/slices/GrowthSlice.js';
import * as WarfrontSliceMod from '../src/save/slices/WarfrontSlice.js';
import {
  assertSafeWarfrontState,
  attachWarfrontDirector,
  createWarfrontSlice,
} from '../src/save/slices/WarfrontSlice.js';
import {
  CANONICAL_SAVE_SCHEMA_VERSION,
  SaveMigrationRegistry,
} from '../src/save/SaveMigrationRegistry.js';
import {
  adaptLegacyCapturePayload,
  verifySavePayloadIntegrity,
} from '../src/save/LegacySaveAdapter.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';
import { createWarfrontRegionPort } from '../src/world/regions/WarfrontRegionPort.js';
import { formatRegionKeyToken } from '../src/world/regions/RegionCheckpointManager.js';
import { createPassportId } from '../src/core/IdentityIds.js';
import { SHARED_PUBLIC_HUB_IDS } from '../src/core/RealmVisibilityPolicy.js';
import { WarfrontAndCalamityDirector } from '../src/domain/worldevents/WarfrontAndCalamityDirector.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import {
  EconomyLedger,
  ProductionService,
  TransactionCoordinator,
} from '../src/domain/economy/index.js';
import { EquipmentService } from '../src/domain/inventory/EquipmentService.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const WORLD_A = 'world_alpha00001';
const WORLD_B = 'world_beta000002';
const HERO_ID = 'actor_hero000001';
const PASS_A = createPassportId({ deterministicSeed: 't22_wf_save_pass_alpha' });
const PEER_A = 'peer_host0000001';
const REGION_ID = 'reg_ashford_vale';

const cloneJson = (v) => JSON.parse(JSON.stringify(v));

function makeKey(regionId = REGION_ID, { worldId = WORLD_A, domainId = 0, floorId = 0 } = {}) {
  return { worldId, domainId, floorId, regionId };
}

function makeSession(t, { worldId = WORLD_A, withAtomic = false, withStore = false, storeOpts = {}, items = [] } = {}) {
  const inventoryService = new InventoryService();
  const productionService = new ProductionService({ inventoryService });
  const economyLedger = new EconomyLedger();
  const transactionCoordinator = new TransactionCoordinator({
    inventoryService,
    productionService,
    economyLedger,
  });
  const equipmentService = new EquipmentService({ inventoryService });
  inventoryService.ensureActor(HERO_ID, items);
  t.after(() => {
    inventoryService.dispose();
    equipmentService.dispose();
    economyLedger.dispose();
  });

  const game = {
    activeWorldId: worldId,
    inventoryService,
    productionService,
    transactionCoordinator,
    economyLedger,
    equipmentService,
    party: [{ id: HERO_ID, position: new Vector3(0, 0, 0), hp: 20, floorId: 0 }],
    worldPorts: {},
  };

  if (withStore) {
    game.regionDeltaStore = new RegionDeltaStore({ worldId, nowMs: () => 10000, ...storeOpts });
  }

  if (withAtomic) {
    game.interiorFurnitureController = new InteriorFurnishingAndFurnitureInteraction({ scene: new Scene() });
    game.worldPorts.atomic = {
      packs: [],
      items: [],
      hasItem: (id) => id === 'sweet_forest_berry',
      clearSweep: () => true,
    };
    t.after(() => {
      game.atomicWorld?.dispose();
    });
  }

  return game;
}

function makeSharedDirector({
  store,
  worldId = WORLD_A,
  domainId = 0,
  floorId = 0,
  directorOpts = {},
} = {}) {
  const regionStore = store ?? new RegionDeltaStore({ worldId, nowMs: () => 10000 });
  const port = createWarfrontRegionPort({ store: regionStore, worldId, domainId, floorId });
  const director = new WarfrontAndCalamityDirector({
    worldId,
    regionPort: port,
    requireRegionPort: true,
    ...directorOpts,
  });
  return { store: regionStore, port, director };
}

function seedCampaign(director, {
  regionId = REGION_ID,
  campaignId = 'camp_ashford',
  withRestricted = false,
} = {}) {
  const startRes = director.startCampaignEvent({
    regionId,
    campaignId,
    gameDay: 1,
    commandId: 'cmd_start_1',
  });
  assert.equal(startRes.ok, true, startRes.reason);
  const contribRes = director.contributeReliefOrRebuild({
    campaignId,
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
    commandId: 'cmd_relief_1',
    ...(withRestricted
      ? {
          restrictedDelta: {
            kind: 'encounter.revealed',
            entityId: 'sec_ashford_cache',
            participantPeerIds: [PEER_A],
            payload: { secretObjective: 'classified_scout_route' },
          },
        }
      : {}),
  });
  assert.equal(contribRes.ok, true, contribRes.reason);
  return { startRes, contribRes };
}

function spyStoreMutations(store) {
  const methods = [
    'ensureRegion',
    'prepareOperation',
    'prepareOperations',
    'appendOperation',
    'appendOperations',
    'createRegionCheckpoint',
    'pruneExpiredLogs',
    'buildReconnectCatchupEnvelope',
  ];
  const counts = Object.fromEntries(methods.map((m) => [m, 0]));
  counts['checkpointManager.createCheckpoint'] = 0;
  const originals = [];

  for (const name of methods) {
    const orig = store[name];
    originals.push([store, name, orig]);
    store[name] = function wrapped(...args) {
      counts[name] += 1;
      return orig.apply(this, args);
    };
  }
  const origChk = store.checkpointManager.createCheckpoint;
  originals.push([store.checkpointManager, 'createCheckpoint', origChk]);
  store.checkpointManager.createCheckpoint = function wrappedChk(...args) {
    counts['checkpointManager.createCheckpoint'] += 1;
    return origChk.apply(this, args);
  };

  return {
    counts,
    total: () => Object.values(counts).reduce((a, b) => a + b, 0),
    restore: () => {
      for (const [obj, name, orig] of originals) {
        obj[name] = orig;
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

test('export budget preserves SessionServices 7-export lock and WarfrontSlice stays within layer bounds', () => {
  assert.deepEqual(Object.keys(WarfrontSliceMod).sort(), [
    'assertSafeWarfrontState',
    'attachWarfrontDirector',
    'createWarfrontSlice',
  ]);
  assert.deepEqual(Object.keys(SessionServicesMod).sort(), [
    'attachGrowthRuntime',
    'attachSeedSession',
    'attachWorldConsequences',
    'attachWorldSystems',
    'captureServices',
    'connectAtomicWorld',
    'restoreServices',
  ]);

  const src = fs.readFileSync(path.join(REPO_ROOT, 'src/save/slices/WarfrontSlice.js'), 'utf8');
  assert.doesNotMatch(src, /from\s+['"](?:three|\.\.\/\.\.\/(?:main\.js|app\/|network\/|ui\/|dev\/))/);
  assert.doesNotMatch(src, /\bDate\.now\b|\bMath\.random\b|\bsetTimeout\b|\bsetInterval\b/);
});

test('exemplar: save arrives before region record (read-only), matching revision unblocks, replay does not grant second reward', (t) => {
  const g1 = makeSession(t, { withStore: true });
  const { store: store1, director: dir1 } = makeSharedDirector({ store: g1.regionDeltaStore });
  assert.equal(attachWarfrontDirector(g1, dir1).ok, true);

  const { startRes, contribRes } = seedCampaign(dir1, { withRestricted: true });
  const savedBag = cloneJson(captureServices(g1));
  assert.ok(savedBag.warfront);
  assert.equal(savedBag.warfront.version, 1);
  assert.equal(savedBag.warfront.worldId, WORLD_A);
  assert.equal(savedBag.warfront.mode, 'shared');
  assert.equal(JSON.stringify(savedBag.warfront).includes('classified_scout_route'), false);

  const key = makeKey();
  const revAtSave = store1.getRegionSnapshot(key).revision;

  // Order A: cold restore BEFORE attaching director.
  const gColdA = makeSession(t, { withStore: true });
  const spyA = spyStoreMutations(gColdA.regionDeltaStore);
  t.after(() => spyA.restore());

  restoreServices(gColdA, savedBag);
  assert.equal(gColdA.warfrontAndCalamityDirector ?? null, null);
  assert.deepEqual(gColdA.pendingWarfrontState, savedBag.warfront);
  assert.equal(Object.isFrozen(gColdA.pendingWarfrontState), true);
  assert.equal(gColdA.regionDeltaStore._regions.size, 0);
  // Saving while pending preserves the snapshot.
  assert.deepEqual(captureServices(gColdA).warfront, savedBag.warfront);

  const { director: dirA } = makeSharedDirector({ store: gColdA.regionDeltaStore });
  const attachA = attachWarfrontDirector(gColdA, dirA);
  assert.equal(attachA.ok, true);
  assert.equal(attachA.applied, true);
  assert.equal(attachA.status.writeBlocked, true);
  assert.equal(attachA.status.reason, 'missing_region_evidence');
  assert.equal(dirA.writeBlocked, true);
  assert.equal(gColdA.pendingWarfrontState, null);
  assert.equal(gColdA.regionDeltaStore._regions.size, 0);
  assert.equal(spyA.total(), 0);
  assert.deepEqual(captureServices(gColdA).warfront, savedBag.warfront);

  // Writes and replays remain rejected while missing region evidence.
  const blockedReplay = dirA.contributeReliefOrRebuild({
    campaignId: 'camp_ashford',
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
    commandId: 'cmd_relief_1',
  });
  assert.equal(blockedReplay.ok, false);
  assert.equal(blockedReplay.reason, 'missing_region_evidence');
  assert.equal(gColdA.regionDeltaStore._regions.size, 0);

  // Partial region record (behind anchor) stays read-only.
  spyA.restore();
  gColdA.regionDeltaStore.appendOperations(
    key,
    startRes.deltaPatch.operations.map(({ opId, revision, ...rest }) => rest),
    { epoch: 0 }
  );
  const behindRec = attachWarfrontDirector(gColdA, dirA);
  assert.equal(behindRec.ok, true);
  assert.equal(behindRec.reconciled, true);
  assert.equal(behindRec.status.writeBlocked, true);
  assert.equal(behindRec.status.reason, 'store_behind_anchor');

  // Exact matching revision & hash arrives -> reconcile via attachWarfrontDirector unblocks writes.
  copyRegionExact(store1, gColdA.regionDeltaStore, key);
  const spyAfterCatchup = spyStoreMutations(gColdA.regionDeltaStore);
  t.after(() => spyAfterCatchup.restore());
  const readyRec = attachWarfrontDirector(gColdA, dirA);
  assert.equal(readyRec.ok, true);
  assert.equal(readyRec.reconciled, true);
  assert.equal(readyRec.status.writeBlocked, false);
  assert.equal(dirA.writeBlocked, false);
  assert.equal(spyAfterCatchup.total(), 0);
  spyAfterCatchup.restore();

  // Replaying exact same contribution yields replay: true, same claimKey, zero second reward/write.
  const replayRes = dirA.contributeReliefOrRebuild({
    campaignId: 'camp_ashford',
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 2,
    commandId: 'cmd_relief_1',
    restrictedDelta: {
      kind: 'encounter.revealed',
      entityId: 'sec_ashford_cache',
      participantPeerIds: [PEER_A],
      payload: { secretObjective: 'classified_scout_route' },
    },
  });
  assert.equal(replayRes.ok, true, replayRes.reason);
  assert.equal(replayRes.replay, true);
  assert.equal(replayRes.rewardRequests.length, 1);
  assert.equal(replayRes.rewardRequests[0].claimKey, contribRes.rewardRequests[0].claimKey);
  assert.equal(replayRes.rewardRequests[0].granted, false);
  assert.equal(replayRes.deltaPatches.length, 0);
  assert.equal(replayRes.journalEntry.entryId, contribRes.journalEntry.entryId);
  assert.equal(dirA.getCampaignSnapshot('camp_ashford').contributionCount, 1);
  assert.equal(dirA.getPersonalTravelJournalView(PASS_A).entries.length, 1);
  assert.equal(gColdA.regionDeltaStore.getRegionSnapshot(key).revision, revAtSave);

  // Fresh command advances revision normally after unblock.
  const freshRes = dirA.contributeReliefOrRebuild({
    campaignId: 'camp_ashford',
    passportId: PASS_A,
    supplyKind: 'hot_porridge',
    quantity: 1,
    gameDay: 3,
    commandId: 'cmd_relief_2',
  });
  assert.equal(freshRes.ok, true, freshRes.reason);
  assert.equal(freshRes.replay, false);
  assert.equal(dirA.getCampaignSnapshot('camp_ashford').contributionCount, 2);
  assert.ok(gColdA.regionDeltaStore.getRegionSnapshot(key).revision > revAtSave);

  // Order B: attach director BEFORE restoreServices on empty store.
  const gColdB = makeSession(t, { withStore: true });
  const { director: dirB } = makeSharedDirector({ store: gColdB.regionDeltaStore });
  attachWarfrontDirector(gColdB, dirB);
  restoreServices(gColdB, savedBag);
  assert.equal(dirB.writeBlocked, true);
  assert.equal(dirB.getRestoreStatus().reason, 'missing_region_evidence');
  assert.equal(gColdB.pendingWarfrontState, null);
  assert.equal(gColdB.regionDeltaStore._regions.size, 0);
});

test('sparse omission, empty/legacy saves, priorServices residue cleanup, and future-version protection', (t) => {
  const gEmpty = makeSession(t, { withStore: true });
  assert.equal(Object.hasOwn(captureServices(gEmpty), 'warfront'), false);

  const { director } = makeSharedDirector({ store: gEmpty.regionDeltaStore });
  attachWarfrontDirector(gEmpty, director);
  assert.equal(Object.hasOwn(captureServices(gEmpty), 'warfront'), false);

  // Seed state, capture, save to priorServices, then clear via empty legacy bag.
  seedCampaign(director);
  const bag = cloneJson(captureServices(gEmpty));
  assert.equal(Object.hasOwn(bag, 'warfront'), true);
  gEmpty.priorServices = cloneJson(bag);

  restoreServices(gEmpty, {});
  assert.equal(director.disposed, false);
  assert.equal(director.capture(), null);
  assert.equal(gEmpty.pendingWarfrontState, null);
  assert.equal(Object.hasOwn(gEmpty.priorServices, 'warfront'), false);
  assert.equal(Object.hasOwn(captureServices(gEmpty), 'warfront'), false);

  // Explicit warfront: null and explicit empty v1 snapshot also omit field on re-capture.
  restoreServices(gEmpty, { warfront: null });
  assert.equal(Object.hasOwn(gEmpty.priorServices, 'warfront'), false);
  assert.equal(Object.hasOwn(captureServices(gEmpty), 'warfront'), false);

  const emptyV1 = {
    version: 1,
    worldId: WORLD_A,
    domainId: 0,
    floorId: 0,
    mode: 'shared',
    campaigns: [],
    regionAnchors: [],
    commandDedupe: { maxRecords: 512, nextSeq: 1, watermarkSeq: 0, evictedCount: 0, records: [] },
    journals: [],
  };
  const gColdEmpty = makeSession(t);
  restoreServices(gColdEmpty, { warfront: emptyV1 });
  assert.equal(gColdEmpty.pendingWarfrontState, null);
  assert.equal(Object.hasOwn(captureServices(gColdEmpty), 'warfront'), false);

  // Stale v1 residue in priorServices is stripped when director is empty (not resurrected).
  const gResidue = makeSession(t, { withStore: true });
  gResidue.priorServices = { warfront: cloneJson(bag.warfront), futureService: { keep: 1 } };
  const capResidue = captureServices(gResidue);
  assert.equal(Object.hasOwn(capResidue, 'warfront'), false);
  assert.deepEqual(capResidue.futureService, { keep: 1 });
  assert.equal(Object.hasOwn(gResidue.priorServices, 'warfront'), false);

  // Stale null residue in priorServices is stripped too.
  gResidue.priorServices = { warfront: null };
  assert.equal(Object.hasOwn(captureServices(gResidue), 'warfront'), false);

  // Future or invalid version in priorServices is NEVER stripped or silently overwritten.
  for (const [badPrior, pattern] of [
    [{ version: 2, worldId: WORLD_A }, /FUTURE_SCHEMA_VERSION/],
    [{ version: '2', worldId: WORLD_A }, /FUTURE_SCHEMA_VERSION/],
    [{ schemaVersion: 2, worldId: WORLD_A }, /FUTURE_SCHEMA_VERSION/],
    [{ version: 0, worldId: WORLD_A }, /UNSUPPORTED_SAVE_VERSION/],
    [{ version: 1.5, worldId: WORLD_A }, /UNSUPPORTED_SAVE_VERSION/],
  ]) {
    const gFuture = { activeWorldId: WORLD_A, priorServices: { warfront: badPrior } };
    assert.throws(() => captureServices(gFuture), pattern);
  }

  // Getter inside priorServices.warfront is never invoked.
  let priorGetterHits = 0;
  const badPriorGetter = {};
  Object.defineProperty(badPriorGetter, 'version', {
    enumerable: true,
    get() {
      priorGetterHits += 1;
      return 1;
    },
  });
  assert.throws(
    () => captureServices({ activeWorldId: WORLD_A, priorServices: { warfront: badPriorGetter } }),
    /INVALID_JSON/
  );
  assert.equal(priorGetterHits, 0);
});

test('dual-format V19/V20 round-trip, canonical/alias conflict, wrapper isolation, and slice ordering', (t) => {
  const g1 = makeSession(t, { withStore: true });
  const { director } = makeSharedDirector({ store: g1.regionDeltaStore });
  attachWarfrontDirector(g1, director);
  seedCampaign(director);
  const bag = cloneJson(captureServices(g1));

  const legacyRaw = adaptLegacyCapturePayload({
    version: 19,
    schemaVersion: 19,
    savedAt: 5000,
    seed: 'seed_turn22_wf',
    hero: { id: HERO_ID, name: 'Sera', raceId: 'human', classId: 'ranger', hp: 20, maxHp: 20, level: 1 },
    tier0Services: {
      ...bag,
      futureService: { version: 9, keep: true },
    },
  });

  const registry = new SaveMigrationRegistry();
  const api = new SessionSnapshots({
    plan: [createWarfrontSlice()],
    migrate: (env) => registry.migrateSaveEnvelope(env),
  });

  // Restore directly into bare game (ctx === game): wrapper fields must not leak.
  const bare = { activeWorldId: WORLD_A };
  assert.deepEqual(api.restore(legacyRaw, bare), { ok: true });
  assert.deepEqual(bare.pendingWarfrontState, bag.warfront);
  assert.equal(Object.hasOwn(bare, 'worldId'), false);
  assert.equal(Object.hasOwn(bare, 'disposeWarfrontDirector'), false);

  const { envelope: v20Base } = registry.migrateSaveEnvelope(legacyRaw);
  const { canonical, legacy } = api.capture(bare, v20Base);
  assert.equal(canonical.schemaVersion, CANONICAL_SAVE_SCHEMA_VERSION);
  assert.equal(verifySavePayloadIntegrity(canonical).checksumVerified, true);
  assert.deepEqual(canonical.extensions.tier0Services.warfront, bag.warfront);
  assert.deepEqual(legacy.tier0Services.warfront, bag.warfront);
  assert.deepEqual(canonical.extensions.tier0Services.futureService, { version: 9, keep: true });

  // Mutating legacy clone does not mutate canonical clone.
  legacy.tier0Services.warfront.campaigns[0].stageProgress = 999;
  assert.notEqual(canonical.extensions.tier0Services.warfront.campaigns[0].stageProgress, 999);

  // Empty capture omits both canonical and legacy paths.
  const emptyCap = api.capture({ activeWorldId: WORLD_A }, {});
  assert.equal(Object.hasOwn(emptyCap.canonical.extensions?.tier0Services ?? {}, 'warfront'), false);
  assert.equal(Object.hasOwn(emptyCap.legacy.tier0Services ?? {}, 'warfront'), false);

  // Conflicting canonical vs alias warfront rejected without mutating live target.
  const conflictEnv = cloneJson(canonical);
  conflictEnv.tier0Services = {
    warfront: { ...cloneJson(bag.warfront), domainId: 0, campaigns: [] },
  };
  delete conflictEnv.checksum;
  delete conflictEnv.crc32Signature;
  const conflictTarget = { activeWorldId: WORLD_A };
  assert.equal(api.restore(conflictEnv, conflictTarget).ok, false);
  assert.equal(conflictTarget.pendingWarfrontState, undefined);

  // Direct SessionSnapshots (identity migrator, matching SessionServices) detects alias conflict & accepts identical.
  const rawApi = new SessionSnapshots({
    plan: [createWarfrontSlice()],
    migrate: (e) => ({ ok: true, envelope: e }),
  });
  const rawConflict = rawApi.restore(
    {
      extensions: { tier0Services: { warfront: bag.warfront } },
      tier0Services: { warfront: { ...cloneJson(bag.warfront), campaigns: [] } },
    },
    { activeWorldId: WORLD_A }
  );
  assert.equal(rawConflict.ok, false);
  assert.match(rawConflict.reason, /Conflicting slice extensions\.tier0Services\.warfront/);

  assert.deepEqual(
    rawApi.restore(
      {
        extensions: { tier0Services: { warfront: bag.warfront } },
        tier0Services: { warfront: cloneJson(bag.warfront) },
      },
      { activeWorldId: WORLD_A }
    ),
    { ok: true }
  );

  // Slice ordering: warfront sits between growth and atomicWorld.
  const order = [];
  const growthSlice = createGrowthSlice();
  const wfSlice = createWarfrontSlice();
  const orderApi = new SessionSnapshots({
    plan: [
      { ...growthSlice, prepare: (v, c) => { order.push('growth'); return growthSlice.prepare(v, c); } },
      { ...wfSlice, prepare: (v, c) => { order.push('warfront'); return wfSlice.prepare(v, c); } },
      {
        key: 'extensions.tier0Services.atomicWorld',
        aliases: ['tier0Services.atomicWorld'],
        version: 1,
        read: () => undefined,
        prepare: () => { order.push('atomicWorld'); return { apply() {}, rollback() {} }; },
      },
    ],
    migrate: (e) => ({ ok: true, envelope: e }),
  });
  assert.deepEqual(
    orderApi.restore({ tier0Services: { growth: null, warfront: bag.warfront, atomicWorld: null } }, { game: { activeWorldId: WORLD_A } }),
    { ok: true }
  );
  assert.deepEqual(order, ['growth', 'warfront', 'atomicWorld']);
});

test('dedupe watermark, compaction evidence, successor continuity, and legacy migration proof', (t) => {
  // 1. Bounded FIFO dedupe watermark survives capture/restore.
  const gWm = makeSession(t, { withStore: true });
  const { director: dirWm } = makeSharedDirector({
    store: gWm.regionDeltaStore,
    directorOpts: { maxCommandRecords: 2, stageGoalProgress: 500 },
  });
  attachWarfrontDirector(gWm, dirWm);
  assert.equal(dirWm.startCampaignEvent({ regionId: REGION_ID, campaignId: 'camp_wm', gameDay: 1, commandId: 'c1' }).ok, true);
  assert.equal(dirWm.contributeReliefOrRebuild({ campaignId: 'camp_wm', passportId: PASS_A, supplyKind: 'hot_porridge', quantity: 1, gameDay: 2, commandId: 'c2' }).ok, true);
  assert.equal(dirWm.contributeReliefOrRebuild({ campaignId: 'camp_wm', passportId: PASS_A, supplyKind: 'hot_porridge', quantity: 1, gameDay: 3, commandId: 'c3' }).ok, true);

  const wmBag = cloneJson(captureServices(gWm));
  assert.equal(wmBag.warfront.commandDedupe.maxRecords, 2);
  assert.equal(wmBag.warfront.commandDedupe.watermarkSeq, 1);
  assert.equal(wmBag.warfront.commandDedupe.evictedCount, 1);
  assert.equal(wmBag.warfront.commandDedupe.nextSeq, 4);
  assert.equal(wmBag.warfront.commandDedupe.records.length, 2);

  const gWm2 = makeSession(t);
  gWm2.regionDeltaStore = gWm.regionDeltaStore;
  const { director: dirWm2 } = makeSharedDirector({ store: gWm2.regionDeltaStore, directorOpts: { stageGoalProgress: 500 } });
  attachWarfrontDirector(gWm2, dirWm2);
  restoreServices(gWm2, wmBag);
  assert.equal(dirWm2.writeBlocked, false);
  const c3Replay = dirWm2.contributeReliefOrRebuild({ campaignId: 'camp_wm', passportId: PASS_A, supplyKind: 'hot_porridge', quantity: 1, gameDay: 3, commandId: 'c3' });
  assert.equal(c3Replay.ok, true);
  assert.equal(c3Replay.replay, true);
  assert.deepEqual(captureServices(gWm2).warfront.commandDedupe, wmBag.warfront.commandDedupe);

  // 2. Reject invalid dedupe watermarks and anchor retention bounds (cold and hot).
  for (const mutator of [
    (s) => ({ ...s, commandDedupe: { ...s.commandDedupe, watermarkSeq: 1, evictedCount: 0 } }),
    (s) => ({ ...s, commandDedupe: { ...s.commandDedupe, watermarkSeq: 0, evictedCount: 1 } }),
    (s) => ({ ...s, commandDedupe: { ...s.commandDedupe, watermarkSeq: 1, evictedCount: 2 } }),
    (s) => ({ ...s, commandDedupe: { ...s.commandDedupe, nextSeq: 3 } }),
    (s) => ({ ...s, commandDedupe: { ...s.commandDedupe, nextSeq: 1 } }),
    (s) => ({ ...s, regionAnchors: [{ ...s.regionAnchors[0], lastCheckpointRevision: s.regionAnchors[0].revision + 1 }] }),
    (s) => ({ ...s, regionAnchors: [{ ...s.regionAnchors[0], earliestLogFromRevision: s.regionAnchors[0].revision + 1 }] }),
    (s) => ({ ...s, regionAnchors: [{ ...s.regionAnchors[0], source: 'legacy_standalone' }] }),
  ]) {
    const bad = mutator(cloneJson(wmBag.warfront));
    assert.throws(() => restoreServices(makeSession(t), { warfront: bad }), /Session restore rejected invalid_snapshot/);
  }

  // 3. Post-compaction continuity with maxPatchesPerRegion: 1.
  let now = 1000;
  const compStore = new RegionDeltaStore({ worldId: WORLD_A, maxPatchesPerRegion: 1, nowMs: () => now });
  const key = makeKey();
  const { director: compDir } = makeSharedDirector({ store: compStore });
  const gComp = makeSession(t);
  gComp.regionDeltaStore = compStore;
  attachWarfrontDirector(gComp, compDir);
  seedCampaign(compDir);
  const compSnap = cloneJson(captureServices(gComp).warfront);
  const anchorRev = compSnap.regionAnchors[0].revision;

  // 3a. Exact same revision after explicit checkpoint & compaction -> verified.
  compStore.createRegionCheckpoint(key, { timestampMs: now });
  const gSameComp = makeSession(t);
  gSameComp.regionDeltaStore = compStore;
  const { director: sameCompDir } = makeSharedDirector({ store: compStore });
  attachWarfrontDirector(gSameComp, sameCompDir);
  restoreServices(gSameComp, { warfront: compSnap });
  assert.equal(sameCompDir.writeBlocked, false);

  // 3b. Merchant writes 1 patch (evicting pre-anchor patch, retaining anchorRev -> anchorRev+1).
  now += 500;
  compStore.appendOperation(key, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_ashford',
    gameSeconds: 100,
    payload: { itemId: 'flour', stock: 12 },
  });
  assert.equal(compStore.getRegionSnapshot(key).earliestLogFromRevision, anchorRev);
  assert.equal(compStore.getRegionSnapshot(key).revision, anchorRev + 1);

  const spyComp = spyStoreMutations(compStore);
  t.after(() => spyComp.restore());
  const gSuccOk = makeSession(t);
  gSuccOk.regionDeltaStore = compStore;
  const { director: succOkDir } = makeSharedDirector({ store: compStore });
  attachWarfrontDirector(gSuccOk, succOkDir);
  restoreServices(gSuccOk, { warfront: compSnap });
  assert.equal(succOkDir.writeBlocked, false);
  assert.equal(succOkDir.getRegionAnchor(REGION_ID).revision, anchorRev + 1);
  assert.equal(spyComp.total(), 0);
  spyComp.restore();

  // 3c. Without regionDeltaStore or explicit verifyContinuity -> unverified_region_successor.
  const gNoStore = makeSession(t);
  const { director: noStoreDir } = makeSharedDirector({ store: compStore });
  attachWarfrontDirector(gNoStore, noStoreDir);
  restoreServices(gNoStore, { warfront: compSnap });
  assert.equal(noStoreDir.writeBlocked, true);
  assert.equal(noStoreDir.getRestoreStatus().reason, 'unverified_region_successor');

  // 3d. Explicit verifyContinuity: null disables auto store verification.
  const gDisabled = makeSession(t);
  gDisabled.regionDeltaStore = compStore;
  gDisabled.worldPorts.warfront = { verifyContinuity: null };
  const { director: disabledDir } = makeSharedDirector({ store: compStore });
  attachWarfrontDirector(gDisabled, disabledDir);
  restoreServices(gDisabled, { warfront: compSnap });
  assert.equal(disabledDir.writeBlocked, true);
  assert.equal(disabledDir.getRestoreStatus().reason, 'unverified_region_successor');

  // 3e. Second merchant write evicts anchorRev -> anchorRev+1 => compacted_log_gap (read-only).
  now += 500;
  compStore.appendOperation(key, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_ashford',
    gameSeconds: 200,
    payload: { itemId: 'flour', stock: 9 },
  });
  assert.ok(compStore.getRegionSnapshot(key).earliestLogFromRevision > anchorRev);

  const gGap = makeSession(t);
  gGap.regionDeltaStore = compStore;
  const { director: gapDir } = makeSharedDirector({ store: compStore });
  attachWarfrontDirector(gGap, gapDir);
  restoreServices(gGap, { warfront: compSnap });
  assert.equal(gapDir.writeBlocked, true);
  assert.equal(gapDir.getRestoreStatus().reason, 'compacted_log_gap');

  // 3f. Conflicting hash in revisionHashHistory -> anchor_hash_mismatch.
  const token = formatRegionKeyToken(key);
  const gTamper = makeSession(t, { withStore: true });
  const { director: tamperSeedDir } = makeSharedDirector({ store: gTamper.regionDeltaStore });
  seedCampaign(tamperSeedDir);
  const tamperSnap = cloneJson(tamperSeedDir.capture());
  gTamper.regionDeltaStore.appendOperation(key, {
    kind: 'merchant.stock.changed',
    entityId: 'stall_t',
    gameSeconds: 50,
    payload: { itemId: 'salt', stock: 2 },
  });
  gTamper.regionDeltaStore._regions.get(token).revisionHashHistory.set(tamperSnap.regionAnchors[0].revision, 'deadbeef');
  const { director: tamperDir } = makeSharedDirector({ store: gTamper.regionDeltaStore });
  attachWarfrontDirector(gTamper, tamperDir);
  restoreServices(gTamper, { warfront: tamperSnap });
  assert.equal(tamperDir.writeBlocked, true);
  assert.equal(tamperDir.getRestoreStatus().reason, 'anchor_hash_mismatch');

  // 3g. Tampered worldFlags on successor still blocked even if explicit verifier says continuous.
  const gFlag = makeSession(t, { withStore: true });
  const { director: flagSeedDir } = makeSharedDirector({ store: gFlag.regionDeltaStore });
  seedCampaign(flagSeedDir);
  const flagSnap = cloneJson(flagSeedDir.capture());
  gFlag.regionDeltaStore.appendOperation(key, {
    kind: 'world.flag.set',
    entityId: 'flag_warfront_camp_ashford_stage_omen_warning',
    gameSeconds: 300,
    payload: { value: false },
  });
  gFlag.worldPorts.warfront = { verifyContinuity: () => ({ ok: true, continuous: true }) };
  const { director: flagDir } = makeSharedDirector({ store: gFlag.regionDeltaStore });
  attachWarfrontDirector(gFlag, flagDir);
  restoreServices(gFlag, { warfront: flagSnap });
  assert.equal(flagDir.writeBlocked, true);
  assert.equal(flagDir.getRestoreStatus().reason, 'anchor_hash_mismatch');

  // 4. Legacy standalone snapshot -> unverified without proof, migrates with proof, survives re-load even if targetRevision === 0.
  const legacyDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, domainId: 0, floorId: 0 });
  seedCampaign(legacyDir, { regionId: 'reg_legacy', campaignId: 'camp_legacy' });
  const legacySnap = cloneJson(legacyDir.capture());
  assert.equal(legacySnap.mode, 'standalone');

  const migStore = new RegionDeltaStore({ worldId: WORLD_A });
  const migSeed = migStore.ensureRegion(makeKey('reg_legacy'), { epoch: 1 });
  assert.equal(migSeed.revision, 0);

  const gMig = makeSession(t);
  gMig.regionDeltaStore = migStore;
  const { director: migDir } = makeSharedDirector({ store: migStore });
  attachWarfrontDirector(gMig, migDir);
  restoreServices(gMig, { warfront: legacySnap });
  assert.equal(migDir.writeBlocked, true);
  assert.equal(migDir.getRestoreStatus().reason, 'unverified_legacy_migration');

  const migRec = attachWarfrontDirector(gMig, migDir, {
    legacyMigrationProof: ({ anchor }) => ({
      ok: true,
      mapped: true,
      targetEpoch: migSeed.epoch,
      targetRevision: migSeed.revision,
      targetStateHash: anchor.source === 'legacy_standalone' ? migSeed.stateHash : '',
    }),
  });
  assert.equal(migRec.ok, true);
  assert.equal(migRec.reconciled, true);
  assert.equal(migRec.status.writeBlocked, false);
  const promotedBag = cloneJson(captureServices(gMig));
  assert.equal(promotedBag.warfront.mode, 'shared');
  assert.equal(promotedBag.warfront.regionAnchors[0].revision, 0);
  // Re-loading promoted snapshot (where commandRecord.committedRevision > anchor.revision === 0) must succeed.
  const gMigReload = makeSession(t);
  gMigReload.regionDeltaStore = migStore;
  restoreServices(gMigReload, promotedBag);
  const { director: migDir2 } = makeSharedDirector({ store: migStore });
  const migAttach2 = attachWarfrontDirector(gMigReload, migDir2);
  assert.equal(migAttach2.ok, true, migAttach2.reason);
  assert.equal(migAttach2.status.writeBlocked, false);
});

test('hot restore, same-world rebind (park and preserveState), world switch, host and guest authority', (t) => {
  const g = makeSession(t, { withStore: true });
  const { director: d1 } = makeSharedDirector({ store: g.regionDeltaStore, directorOpts: { authority: 'host' } });
  assert.equal(attachWarfrontDirector(g, d1).ok, true);
  seedCampaign(d1);
  const snap1 = cloneJson(captureServices(g).warfront);

  // Hot restore updates live host director in place without disposing it.
  restoreServices(g, { warfront: snap1 });
  assert.equal(d1.disposed, false);
  assert.equal(g.warfrontAndCalamityDirector, d1);
  assert.equal(d1.writeBlocked, false);

  // Same-world rebind via park: true -> detach -> attach new director.
  const parked = attachWarfrontDirector(g, null, { park: true });
  assert.equal(parked.ok, true);
  assert.equal(parked.parked, true);
  assert.equal(d1.disposed, true);
  assert.equal(g.warfrontAndCalamityDirector, null);
  assert.deepEqual(g.pendingWarfrontState, snap1);

  // Guest director cannot consume parked authoritative state.
  const { director: guestDir } = makeSharedDirector({ store: g.regionDeltaStore, directorOpts: { authority: 'guest' } });
  assert.deepEqual(attachWarfrontDirector(g, guestDir), { ok: false, reason: 'guest_authority' });
  assert.deepEqual(g.pendingWarfrontState, snap1);

  const { director: d2 } = makeSharedDirector({ store: g.regionDeltaStore });
  const rebound = attachWarfrontDirector(g, d2);
  assert.equal(rebound.ok, true);
  assert.equal(rebound.applied, true);
  assert.equal(g.pendingWarfrontState, null);
  assert.deepEqual(d2.capture(), snap1);

  // Same-world atomic rebind with preserveState: true.
  // Failing replacement (wrong partition) keeps d2 live and undisposed!
  const { director: dWrongPart } = makeSharedDirector({ store: g.regionDeltaStore, domainId: 1 });
  const badRebind = attachWarfrontDirector(g, dWrongPart, { preserveState: true });
  assert.deepEqual(badRebind, { ok: false, reason: 'region_partition_mismatch' });
  assert.equal(g.warfrontAndCalamityDirector, d2);
  assert.equal(d2.disposed, false);

  // Succeeding replacement disposes d2 only after d3 applies cleanly.
  const { director: d3 } = makeSharedDirector({ store: g.regionDeltaStore });
  const goodRebind = attachWarfrontDirector(g, d3, { preserveState: true });
  assert.equal(goodRebind.ok, true);
  assert.equal(goodRebind.applied, true);
  assert.equal(g.warfrontAndCalamityDirector, d3);
  assert.equal(d2.disposed, true);
  assert.equal(d3.disposed, false);
  assert.deepEqual(d3.capture(), snap1);

  // Idempotent same-instance attach when not write-blocked.
  const sameAttach = attachWarfrontDirector(g, d3);
  assert.equal(sameAttach.ok, true);
  assert.equal(sameAttach.applied, false);
  assert.equal(sameAttach.reconciled, false);

  // Guest director is never captured and never overwrites parked state on detach.
  const gGuest = makeSession(t, { withStore: true });
  const { director: gOnly } = makeSharedDirector({ store: gGuest.regionDeltaStore, directorOpts: { authority: 'guest' } });
  assert.equal(attachWarfrontDirector(gGuest, gOnly).ok, true);
  gGuest.pendingWarfrontState = snap1;
  assert.deepEqual(captureServices(gGuest).warfront, snap1);
  assert.equal(attachWarfrontDirector(gGuest, null, { park: true }).ok, true);
  assert.deepEqual(gGuest.pendingWarfrontState, snap1);
  assert.equal(gOnly.disposed, true);

  // Restoring local save while a guest director is attached parks snapshot and disposes guest.
  const { director: gReplace } = makeSharedDirector({ store: gGuest.regionDeltaStore, directorOpts: { authority: 'guest' } });
  gGuest.pendingWarfrontState = null;
  assert.equal(attachWarfrontDirector(gGuest, gReplace).ok, true);
  restoreServices(gGuest, { warfront: snap1 });
  assert.equal(gReplace.disposed, true);
  assert.equal(gGuest.warfrontAndCalamityDirector, null);
  assert.deepEqual(gGuest.pendingWarfrontState, snap1);

  // World switch: activeWorldId changes to WORLD_B while stale WORLD_A director is attached.
  const gSwitch = makeSession(t, { worldId: WORLD_A, withStore: true });
  const { director: dWorldA } = makeSharedDirector({ store: gSwitch.regionDeltaStore, worldId: WORLD_A });
  attachWarfrontDirector(gSwitch, dWorldA);
  const storeB = new RegionDeltaStore({ worldId: WORLD_B });
  const { director: dWorldBSeed } = makeSharedDirector({ store: storeB, worldId: WORLD_B });
  seedCampaign(dWorldBSeed);
  const snapB = cloneJson(dWorldBSeed.capture());

  gSwitch.activeWorldId = WORLD_B;
  restoreServices(gSwitch, { warfront: snapB });
  assert.equal(dWorldA.disposed, true);
  assert.equal(gSwitch.warfrontAndCalamityDirector, null);
  assert.deepEqual(gSwitch.pendingWarfrontState, snapB);
});

test('rejections: wrong partition, future save, cross-world, dual-shape, accessors, duplicates, and async leave live state untouched', (t) => {
  const g = makeSession(t, {
    withStore: true,
    withAtomic: true,
    items: [{ id: 'sweet_forest_berry', quantity: 5 }],
  });
  const liveAtomic = connectAtomicWorld(g, g.interiorFurnitureController);
  const { director } = makeSharedDirector({ store: g.regionDeltaStore });
  attachWarfrontDirector(g, director);
  seedCampaign(director);

  const baselineInv = g.inventoryService.serialize();
  const baselineWf = cloneJson(director.capture());
  const baselineBag = captureServices(g);
  g.priorServices = baselineBag;

  const altInv = new InventoryService();
  t.after(() => altInv.dispose());
  altInv.ensureActor(HERO_ID, [{ id: 'sweet_forest_berry', quantity: 99 }]);
  const altInvSnap = altInv.serialize();

  const cases = [
    [{ inventoryService: altInvSnap, warfront: 'bad' }, /invalid_warfront_state/],
    [{ inventoryService: altInvSnap, warfront: [] }, /invalid_warfront_state/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), version: 2 } }, /FUTURE_SCHEMA_VERSION/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), schemaVersion: 2 } }, /conflicting_dual_shape|FUTURE_SCHEMA_VERSION/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), version: 0 } }, /UNSUPPORTED_SAVE_VERSION/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), version: -1 } }, /UNSUPPORTED_SAVE_VERSION/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), version: 1.5 } }, /UNSUPPORTED_SAVE_VERSION/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), version: '1' } }, /unsupported_version/],
    [(() => { const s = cloneJson(baselineWf); delete s.version; return { inventoryService: altInvSnap, warfront: s }; })(), /unsupported_version/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), worldId: WORLD_B } }, /cross_world_identity/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), domainId: 1 } }, /region_partition_mismatch/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), floorId: 2 } }, /region_partition_mismatch/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), regionAnchors: [{ ...cloneJson(baselineWf.regionAnchors[0]), domainId: 3 }] } }, /region_partition_mismatch/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), regionRevisions: [] } }, /conflicting_dual_shape/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), extensions: {}, tier0Services: {} } }, /conflicting_dual_shape/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), commandRecords: [] } }, /conflicting_dual_shape/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), journalByPassport: {} } }, /conflicting_dual_shape/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), schemaVersion: 1 } }, /conflicting_dual_shape/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), extra: 1 } }, /unknown_field/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), store: {} } }, /unknown_field/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), regionPort: {} } }, /unknown_field/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), credentials: 'leak' } }, /privacy_blocked/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), worldSeed: 'seed' } }, /privacy_blocked/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), campaigns: [cloneJson(baselineWf.campaigns[0]), cloneJson(baselineWf.campaigns[0])] } }, /duplicate_campaign_id/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), regionAnchors: [cloneJson(baselineWf.regionAnchors[0]), cloneJson(baselineWf.regionAnchors[0])] } }, /duplicate_region_anchor/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), regionAnchors: [] } }, /missing_region_anchor/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), journals: [cloneJson(baselineWf.journals[0]), cloneJson(baselineWf.journals[0])] } }, /duplicate_journal_passport/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), campaigns: [{ ...cloneJson(baselineWf.campaigns[0]), regionId: SHARED_PUBLIC_HUB_IDS[0] }] } }, /sanctuary_region_protected/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), domainId: NaN } }, /non_finite_number/],
    [{ inventoryService: altInvSnap, warfront: { ...cloneJson(baselineWf), floorId: Infinity } }, /non_finite_number/],
    [JSON.parse('{"warfront":{"__proto__":{"polluted":true}}}'), /dangerous_property/],
    [{ warfront: { ...cloneJson(baselineWf), campaigns: new Array(1) } }, /invalid_json/],
    [{ warfront: { ...cloneJson(baselineWf), toJSON() { return baselineWf; } } }, /function_not_allowed/],
  ];

  const nonEnum = {};
  Object.defineProperty(nonEnum, 'warfront', { value: cloneJson(baselineWf), enumerable: false });
  cases.push([nonEnum, /non_enumerable_property/]);

  const symSnap = { ...cloneJson(baselineWf), [Symbol('x')]: 1 };
  cases.push([{ warfront: symSnap }, /invalid_field_key/]);

  const withUndefined = { ...cloneJson(baselineWf), mode: undefined };
  cases.push([{ warfront: withUndefined }, /invalid_json/]);

  const grantedSnap = cloneJson(baselineWf);
  grantedSnap.commandDedupe.records[1].outcome.rewardRequests[0].granted = true;
  cases.push([{ warfront: grantedSnap }, /invalid_snapshot/]);

  const crossRewardSnap = cloneJson(baselineWf);
  crossRewardSnap.commandDedupe.records[1].outcome.rewardRequests[0].worldId = WORLD_B;
  cases.push([{ warfront: crossRewardSnap }, /privacy_blocked|cross_world_identity|invalid_snapshot/]);

  for (const [bad, pattern] of cases) {
    assert.throws(() => restoreServices(g, bad), pattern);
    assert.deepEqual(g.inventoryService.serialize(), baselineInv);
    assert.deepEqual(director.capture(), baselineWf);
    assert.equal(g.warfrontAndCalamityDirector, director);
    assert.equal(g.atomicWorld, liveAtomic);
    assert.equal(g.priorServices, baselineBag);
    assert.equal(Object.prototype.polluted, undefined);
  }

  // Getters on top-level bag, nested warfront field, and worldPorts.warfront are never invoked.
  let getterHits = 0;
  const topGetter = {
    get warfront() {
      getterHits += 1;
      return baselineWf;
    },
  };
  const nestedGetter = {
    warfront: {
      ...cloneJson(baselineWf),
      commandDedupe: {
        ...cloneJson(baselineWf.commandDedupe),
        get watermarkSeq() {
          getterHits += 1;
          return 0;
        },
      },
    },
  };
  assert.throws(() => restoreServices(g, topGetter), /accessor_property/);
  assert.throws(() => restoreServices(g, nestedGetter), /accessor_property/);
  assert.throws(() => assertSafeWarfrontState(topGetter), /accessor_property/);
  assert.equal(getterHits, 0);

  const gPortGetter = makeSession(t);
  gPortGetter.worldPorts.warfront = {};
  Object.defineProperty(gPortGetter.worldPorts.warfront, 'domainId', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 0;
    },
  });
  assert.throws(() => restoreServices(gPortGetter, { warfront: baselineWf }), /accessor_property/);
  assert.equal(getterHits, 0);

  // Wrong partition on worldPorts.warfront rejected during cold restore.
  const gPortPart = makeSession(t);
  gPortPart.worldPorts.warfront = { domainId: 4, floorId: 0 };
  assert.throws(() => restoreServices(gPortPart, { warfront: baselineWf }), /region_partition_mismatch/);

  // Cross-world mismatch against sibling worldSystems on bare game without activeWorldId.
  const bare = {};
  const wsB = createWorldSystems({ worldId: WORLD_B, authority: 'solo' });
  t.after(() => wsB.dispose());
  assert.throws(
    () => restoreServices(bare, { worldSystems: wsB.snapshot(), warfront: baselineWf }),
    /cross_world_identity/
  );
  assert.equal(bare.pendingWarfrontState, undefined);

  // Async callbacks & async director adapters rejected cleanly.
  const gAsync = makeSession(t, { withStore: true });
  const { director: dAsync } = makeSharedDirector({ store: gAsync.regionDeltaStore });
  attachWarfrontDirector(gAsync, dAsync);
  gAsync.worldPorts.warfront = { verifyContinuity: async () => ({ ok: true, continuous: true }) };
  assert.throws(() => restoreServices(gAsync, { warfront: baselineWf }), /async_callback_unsupported/);

  const asyncDirector = {
    worldId: WORLD_A,
    domainId: 0,
    floorId: 0,
    disposed: false,
    capture: async () => baselineWf,
    prepareRestore: () => ({ ok: true, apply() {}, rollback() {} }),
    dispose() {},
  };
  assert.throws(() => captureServices({ activeWorldId: WORLD_A, warfrontAndCalamityDirector: asyncDirector }), /async_warfront_adapter/);
});

test('fault injection: W2S unapplied prepare release (abort), LIFO apply rollback, and mid-commit rejection', (t) => {
  const g = makeSession(t, {
    withStore: true,
    withAtomic: true,
    items: [{ id: 'sweet_forest_berry', quantity: 3 }],
  });
  connectAtomicWorld(g, g.interiorFurnitureController);
  const { director } = makeSharedDirector({ store: g.regionDeltaStore });
  attachWarfrontDirector(g, director);
  seedCampaign(director, { campaignId: 'camp_initial' });
  const initialInv = g.inventoryService.serialize();
  const initialWf = cloneJson(director.capture());

  // 1. Downstream atomicWorld.prepare failure invokes warfront staged abort(), NOT apply() or rollback().
  const events = [];
  const origPrepareRestore = director.prepareRestore.bind(director);
  director.prepareRestore = (snap, opts) => {
    events.push('prepare');
    const h = origPrepareRestore(snap, opts);
    if (!h.ok) return h;
    return Object.freeze({
      ...h,
      apply() { events.push('apply'); return h.apply(); },
      rollback() { events.push('rollback'); return h.rollback(); },
      abort() { events.push('abort'); return h.abort(); },
    });
  };
  g.pendingWarfrontState = null;

  assert.throws(
    () => restoreServices(g, {
      inventoryService: initialInv,
      warfront: null,
      atomicWorld: { authority: { revision: initialInv.revision + 99 }, resources: { sessionId: 'bad' } },
    }),
    /Unpaired port stock/
  );
  assert.deepEqual(events, ['prepare', 'abort']);
  assert.deepEqual(director.capture(), initialWf);
  assert.deepEqual(g.inventoryService.serialize(), initialInv);

  // 2. Downstream apply() throw invokes LIFO rollback and restores director + absence of pendingWarfrontState.
  delete g.pendingWarfrontState;
  events.length = 0;
  const wfSlice = createWarfrontSlice();
  const failApplyApi = new SessionSnapshots({
    plan: [
      wfSlice,
      {
        key: 'extensions.tier0Services.tail',
        aliases: ['tier0Services.tail'],
        version: 1,
        read: () => undefined,
        prepare: () => ({
          apply() { events.push('tail:apply'); throw new Error('tail_apply_boom'); },
          rollback() { events.push('tail:rollback'); },
          abort() { events.push('tail:abort'); },
        }),
      },
    ],
    migrate: (e) => ({ ok: true, envelope: e }),
  });
  const failApplyRes = failApplyApi.restore({ tier0Services: { warfront: null, tail: { x: 1 } } }, { game: g });
  assert.deepEqual(failApplyRes, { ok: false, reason: 'tail_apply_boom' });
  assert.deepEqual(events, ['prepare', 'apply', 'tail:apply', 'tail:rollback', 'rollback']);
  assert.deepEqual(director.capture(), initialWf);
  assert.equal(Object.hasOwn(g, 'pendingWarfrontState'), false);

  // 3. Cold pending slot rollback does not dispose stale director on downstream apply failure.
  const gStale = makeSession(t, { worldId: WORLD_A, withStore: true });
  const { director: staleDir } = makeSharedDirector({ store: gStale.regionDeltaStore, worldId: WORLD_A });
  attachWarfrontDirector(gStale, staleDir);
  const storeB = new RegionDeltaStore({ worldId: WORLD_B });
  const { director: seedB } = makeSharedDirector({ store: storeB, worldId: WORLD_B });
  seedCampaign(seedB);
  const snapB = cloneJson(seedB.capture());
  gStale.activeWorldId = WORLD_B;
  const ctxStale = { game: gStale };
  const staleRes = failApplyApi.restore({ tier0Services: { warfront: snapB, tail: { x: 1 } } }, ctxStale);
  assert.deepEqual(staleRes, { ok: false, reason: 'tail_apply_boom' });
  assert.equal(gStale.warfrontAndCalamityDirector, staleDir);
  assert.equal(staleDir.disposed, false);
  assert.equal(gStale.pendingWarfrontState, null);
  assert.equal(ctxStale.disposeWarfrontDirector, undefined);

  // 4. Staged apply() returning stale_restore_prepare rolls back earlier slice and aborts trailing slice.
  director.prepareRestore = origPrepareRestore;
  const midEvents = [];
  const midApi = new SessionSnapshots({
    plan: [
      {
        key: 'extensions.tier0Services.head',
        aliases: ['tier0Services.head'],
        version: 1,
        read: () => undefined,
        prepare: () => ({
          apply() {
            midEvents.push('head:apply');
            // Concurrent mutation between warfront.prepare and warfront.apply!
            director.contributeReliefOrRebuild({
              campaignId: 'camp_initial',
              passportId: PASS_A,
              supplyKind: 'hot_porridge',
              quantity: 1,
              gameDay: 5,
              commandId: 'cmd_concurrent',
            });
          },
          rollback() { midEvents.push('head:rollback'); },
          abort() { midEvents.push('head:abort'); },
        }),
      },
      wfSlice,
      {
        key: 'extensions.tier0Services.after',
        aliases: ['tier0Services.after'],
        version: 1,
        read: () => undefined,
        prepare: () => ({
          apply() { midEvents.push('after:apply'); },
          rollback() { midEvents.push('after:rollback'); },
          abort() { midEvents.push('after:abort'); },
        }),
      },
    ],
    migrate: (e) => ({ ok: true, envelope: e }),
  });
  const midRes = midApi.restore({ tier0Services: { head: 1, warfront: null, after: 1 } }, { game: g });
  assert.deepEqual(midRes, { ok: false, reason: 'stale_restore_prepare' });
  assert.deepEqual(midEvents, ['head:apply', 'head:rollback', 'after:abort']);
  assert.equal(director.getCampaignSnapshot('camp_initial').contributionCount, 2);

  // 5. attachWarfrontDirector rollback on apply throw leaves prior director and pending untouched.
  const gAttach = makeSession(t, { withStore: true });
  const { director: prevDir } = makeSharedDirector({ store: gAttach.regionDeltaStore });
  attachWarfrontDirector(gAttach, prevDir);
  gAttach.pendingWarfrontState = initialWf;
  let fakeRolledBack = false;
  const badDirector = {
    worldId: WORLD_A,
    domainId: 0,
    floorId: 0,
    disposed: false,
    capture: () => null,
    prepareRestore: () => ({
      ok: true,
      apply() { throw new Error('attach_boom'); },
      rollback() { fakeRolledBack = true; return { ok: true }; },
      abort() { return { ok: true }; },
    }),
    dispose() {},
  };
  assert.deepEqual(attachWarfrontDirector(gAttach, badDirector), { ok: false, reason: 'attach_boom' });
  assert.equal(fakeRolledBack, true);
  assert.equal(gAttach.warfrontAndCalamityDirector, prevDir);
  assert.equal(prevDir.disposed, false);
  assert.deepEqual(gAttach.pendingWarfrontState, initialWf);
});

test('borrowed regionPort.prepare and RegionDeltaStore mutators are never called by WarfrontSlice operations', (t) => {
  const store = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 20000 });
  const seedPort = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 0, floorId: 0 });
  const seedDir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: seedPort, requireRegionPort: true });
  seedCampaign(seedDir);
  const snap = cloneJson(seedDir.capture());

  // Append a merchant op so continuity verifier actually runs on restore/reconcile.
  store.appendOperation(makeKey(), {
    kind: 'merchant.stock.changed',
    entityId: 'stall_iso',
    gameSeconds: 10,
    payload: { itemId: 'bread', stock: 3 },
  });

  const storeSpy = spyStoreMutations(store);
  t.after(() => storeSpy.restore());
  let portPrepareCalls = 0;
  const rawPort = createWarfrontRegionPort({ store, worldId: WORLD_A, domainId: 0, floorId: 0 });
  const spiedPort = Object.freeze({
    worldId: rawPort.worldId,
    domainId: rawPort.domainId,
    floorId: rawPort.floorId,
    read: rawPort.read,
    prepare(req) {
      portPrepareCalls += 1;
      return rawPort.prepare(req);
    },
  });

  const g = makeSession(t);
  g.regionDeltaStore = store;
  g.worldPorts.warfront = { regionPort: spiedPort, subscribe: () => () => {} };
  const dir = new WarfrontAndCalamityDirector({ worldId: WORLD_A, regionPort: spiedPort, requireRegionPort: true });

  restoreServices(g, { warfront: snap });
  assert.equal(attachWarfrontDirector(g, dir).ok, true);
  assert.equal(dir.writeBlocked, false);
  captureServices(g);
  assert.equal(attachWarfrontDirector(g, dir, { reconcile: true }).ok, true);
  restoreServices(g, {});
  assert.throws(() => restoreServices(g, { warfront: { ...snap, version: 2 } }), /FUTURE_SCHEMA_VERSION/);
  assert.equal(attachWarfrontDirector(g, null, { park: true }).ok, true);

  assert.equal(portPrepareCalls, 0);
  assert.equal(storeSpy.total(), 0, JSON.stringify(storeSpy.counts));
});

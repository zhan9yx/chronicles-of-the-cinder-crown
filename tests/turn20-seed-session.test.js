import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene, Vector3 } from 'three';

import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { LocalNpcLlmAdapter } from '../src/ai/npc/LocalNpcLlmAdapter.js';
import { decideNpc } from '../src/ai/npc/NpcUtilityPlanner.js';
import { createSeedSession } from '../src/app/SeedSession.js';
import {
  attachSeedSession,
  attachWorldConsequences,
  attachWorldSystems,
  captureServices,
  connectAtomicWorld,
  restoreServices,
} from '../src/app/SessionServices.js';
import { consequencePorts, createConsequences } from '../src/app/WorldConsequences.js';
import { createWorldSystems } from '../src/app/WorldSystems.js';
import { createWorldId } from '../src/core/IdentityIds.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { EquipmentService } from '../src/domain/inventory/EquipmentService.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { advancePressure, projectCampPressure } from '../src/domain/world/DormantRegion.js';
import { subject, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { adaptLegacyCapturePayload, verifySavePayloadIntegrity } from '../src/save/LegacySaveAdapter.js';
import { CANONICAL_SAVE_SCHEMA_VERSION, SaveMigrationRegistry } from '../src/save/SaveMigrationRegistry.js';
import {
  computeSeedProfileDigest,
  createSeedStateSlice,
  validateSeedStateSnapshot,
} from '../src/save/slices/SeedStateSlice.js';
import { SessionSnapshots } from '../src/save/slices/SessionSnapshots.js';
import { createWorldConsequencesSlice, createWorldSystemsSlice } from '../src/save/slices/WorldSystemSlice.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { regionSubjectKey } from '../src/world/regions/RegionSubjectKey.js';

const WORLD_A = createWorldId({ deterministicSeed: 'turn20t-world-alpha' });
const WORLD_B = createWorldId({ deterministicSeed: 'turn20t-world-beta' });
const HERO_ID = 'actor_hero_t20t_1';
const COMP_ID = 'actor_comp_t20t_1';

const cloneJson = (v) => JSON.parse(JSON.stringify(v));

const MAPLE_DEVELOPMENT = {
  version: 1,
  originSec: 36000,
  profiles: {
    maple: {
      profileId: 'grove',
      version: 1,
      form: 'tree',
      secondsPerAge: 86400,
      stages: [
        {
          minAge: 0,
          heightM: [1.6, 1.8],
          radiusM: [0.55, 0.65],
          firstBranchM: [0.6, 0.75],
          branchCount: [4, 5],
          leafDensity: [0.55, 0.65],
          flex: [0.22, 0.28],
        },
        {
          minAge: 1,
          heightM: [4.2, 4.6],
          radiusM: [1.45, 1.65],
          firstBranchM: [1.5, 1.8],
          branchCount: [7, 9],
          leafDensity: [0.75, 0.85],
          flex: [0.14, 0.18],
        },
      ],
    },
  },
};

function makeFrame(worldId, gameSec, overrides = {}) {
  return {
    worldId,
    authority: overrides.authority ?? 'solo',
    tick: overrides.tick ?? Math.floor(gameSec),
    gameSec,
    simMs: overrides.simMs ?? gameSec * 1000,
    round: 0,
    paused: overrides.paused ?? false,
    phase: 'noon',
    hour: 12,
    ...overrides,
  };
}

function makeGame(t, { worldId = WORLD_A, withAtomic = false, items = [], worldPorts = {}, seed = 'turn20t-seed' } = {}) {
  const inventoryService = new InventoryService();
  const productionService = new ProductionService({ inventoryService });
  const economyLedger = new EconomyLedger();
  const transactionCoordinator = new TransactionCoordinator({
    inventoryService,
    productionService,
    economyLedger,
  });
  const equipmentService = new EquipmentService({ inventoryService });
  const worldClock = new WorldClock({ totalGameSeconds: 36000 });
  inventoryService.ensureActor(HERO_ID, items);

  const scene = withAtomic ? new Scene() : null;
  const rootGroup = withAtomic ? new Group() : null;
  if (scene && rootGroup) scene.add(rootGroup);

  const game = {
    seed,
    activeWorldId: worldId,
    worldClock,
    inventoryService,
    productionService,
    transactionCoordinator,
    economyLedger,
    equipmentService,
    combat: { inCombat: false, round: 0, combatants: new Map() },
    party: [{ id: HERO_ID, position: new Vector3(0, 0, 0), hp: 20, floorId: 0, domainId: 0 }],
    worldPorts: { ...worldPorts },
  };

  if (withAtomic) {
    const ctrl = new InteriorFurnishingAndFurnitureInteraction({ scene });
    game.interiorFurnitureController = ctrl;
    game.worldDirector = {
      seed,
      chunkStreamer: { loadedChunks: new Map([['0,0', { cx: 0, cz: 0 }]]), rootGroup },
      samplePlantTerrain: () => ({ groundY: 0, normal: [0, 1, 0], material: 'loam', waterY: null }),
    };
    game.worldPorts.atomic = {
      packs: [],
      items: [],
      hasItem: (id) => id === 'sweet_forest_berry',
      clearSweep: () => true,
      ...(worldPorts.atomic || {}),
    };
    t.after(async () => {
      game.atomicWorld?.dispose();
      await ctrl.dispose();
    });
  }

  t.after(() => {
    game.seedSession?.dispose();
    game.worldSystems?.dispose();
    game.worldConsequences?.dispose();
    transactionCoordinator.dispose();
    productionService.dispose();
    equipmentService.dispose();
    economyLedger.dispose();
    inventoryService.dispose();
    worldClock.dispose();
  });

  return game;
}

function makeSystems(t, worldId, { onCommitted } = {}) {
  const heroKey = subjectKey({ worldId, kind: 'actor', id: HERO_ID });
  const heroSubj = subject({ worldId, kind: 'actor', id: HERO_ID, tags: ['actor'], values: {} });
  const env = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.5,
    hour: 12,
    weather: 'clear',
    shelter: 0,
    wind: { x: 0, z: 0 },
    heatSources: [],
  });
  const sys = createWorldSystems({
    worldId,
    authority: 'solo',
    subjects: (k) => (k === heroKey ? heroSubj : null),
    neighbors: () => [],
    environment: () => env,
    onCommitted: onCommitted ?? null,
  });
  t.after(() => {
    if (!sys.disposed) sys.dispose();
  });
  return { sys, heroKey };
}

function makeRegionKey(worldId, regionId = 'outer/0/0', domainId = SpatialDomainId.OVERWORLD, floorId = 0) {
  const r = regionSubjectKey({ worldId, domainId, floorId, regionId });
  assert.notEqual(r.ok, false, r.reason);
  return r;
}

function makeCampEntry(day, demand, eaterCount = 2) {
  const stepped = advancePressure({
    kind: 'camp',
    fromDay: day,
    toDay: day,
    value: { demand, maxDemand: eaterCount * 5, eaterCount, livingCount: eaterCount },
  });
  assert.notEqual(stepped.ok, false, stepped.reason);
  return stepped;
}

function virtualTimers() {
  let now = 0;
  let seq = 0;
  const tasks = new Map();
  return {
    setTimeout(fn, ms) {
      const id = ++seq;
      tasks.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimeout(id) {
      tasks.delete(id);
    },
    advance(ms) {
      const end = now + ms;
      while (tasks.size > 0) {
        const [id, task] = [...tasks.entries()].sort((a, b) => a[1].at - b[1].at)[0];
        if (task.at > end) break;
        tasks.delete(id);
        now = task.at;
        task.fn();
      }
      now = end;
    },
    get size() {
      return tasks.size;
    },
  };
}

function makeMealFact(worldId, eventId = 'ev_meal_t20t', gameSec = 100) {
  const f = worldFact({
    eventId,
    type: 'meal.consumed',
    actorId: HERO_ID,
    sourceKey: subjectKey({ worldId, kind: 'item', id: 'dish_1' }),
    targetKey: subjectKey({ worldId, kind: 'actor', id: HERO_ID }),
    gameSec,
    payload: {
      commandId: 'cmd_' + eventId,
      dishUid: 'dish_1',
      recipeId: 'recipe_hearth_stew',
      remaining: 0,
      revision: 1,
      returnItemId: null,
      tableId: null,
      temperature: 'warm',
    },
  });
  assert.notEqual(f.ok, false, f.reason);
  return f;
}

function makeDummyTransport(peerId = 'peer_host_t20t') {
  return {
    localPeerId: peerId,
    state: 'HANDSHAKING',
    impairment: {},
    onMessage: () => () => {},
    onTransportReconnected: () => () => {},
    notifySessionPhase(state) {
      this.state = state;
    },
    getMetrics: () => ({}),
    send: () => 0,
  };
}

test('exemplar: legacy save creates no empty delta; new world preserves demand and profile; bad digest or downstream failure rolls back all state', (t) => {
  // 1. Entering from a legacy save without seedState must not emit empty seedState.
  const legacyGame = makeGame(t, {
    worldId: WORLD_A,
    worldPorts: { seed: { dormant: true, residents: true, ecology: true, trace: true } },
  });
  restoreServices(legacyGame, {});
  const legacySession = createSeedSession(legacyGame, {
    mode: 'restore',
    world: { legacySource: 'portable_save_migration' },
  });
  assert.equal(legacySession.ok, true, legacySession.reason);
  assert.equal(legacySession.generatorVersion, 1);
  assert.deepEqual(attachSeedSession(legacyGame, legacySession), {
    ok: true,
    applied: false,
    session: legacySession,
  });
  const legacyCaptured = captureServices(legacyGame);
  assert.equal(Object.hasOwn(legacyCaptured, 'seedState'), false);
  assert.equal(legacySession.hasDelta, false);

  // 2. New world records camp demand delta via DormantRegion, leaves, cold-restores, and reopens.
  const profile = { behaviorPreset: 'frontier_v1', campPolicy: 'strict' };
  const game1 = makeGame(t, {
    worldId: WORLD_A,
    withAtomic: true,
    items: [{ id: 'sweet_forest_berry', quantity: 2 }],
    worldPorts: { seed: { dormant: true, residents: true, profile } },
  });
  connectAtomicWorld(game1, game1.interiorFurnitureController);
  const s1 = createSeedSession(game1, { world: { generatorVersion: 2, rulesetHash: 'rs_alpha' } });
  assert.equal(s1.ok, true, s1.reason);
  assert.equal(attachSeedSession(game1, s1).ok, true);

  const region = makeRegionKey(WORLD_A, 'pine_ridge/1/0');
  const projected = projectCampPressure(
    { campId: 'camp_north', regionId: 'pine_ridge/1/0', livingCount: 3, eaterCount: 3, hungryCount: 1, lastDay: 1 },
    { worldId: WORLD_A, regionKey: region.encoded, toDay: 3 }
  );
  assert.notEqual(projected.ok, false, projected.reason);
  const cRes = s1.ports.pressure.commit(region.encoded, 'camp_north', null, projected.next);
  assert.deepEqual(cRes, { ok: true, applied: true });
  assert.equal(s1.regionCount, 1);

  const saved = cloneJson(captureServices(game1));
  assert.equal(Object.hasOwn(saved, 'seedState'), true);
  assert.deepEqual(Object.keys(saved.seedState).sort(), [
    'generatorVersion',
    'profileDigest',
    'regions',
    'version',
    'worldId',
  ]);
  assert.equal(saved.seedState.version, 1);
  assert.equal(saved.seedState.worldId, WORLD_A);
  assert.equal(saved.seedState.generatorVersion, 2);
  assert.equal(saved.seedState.profileDigest, s1.profileDigest);
  assert.equal(saved.seedState.regions.length, 1);
  assert.equal(saved.seedState.regions[0].value.demand, projected.demand);
  assert.equal(saved.seedState.regions[0].value.hunger, projected.hunger);

  // Leave world 1.
  assert.equal(attachSeedSession(game1, null).ok, true);
  assert.equal(s1.disposed, true);

  // Cold-restore before SeedSession creation, then attach.
  const game2 = makeGame(t, {
    worldId: WORLD_A,
    withAtomic: true,
    items: [],
    worldPorts: { seed: { dormant: true, residents: true, profile } },
  });
  connectAtomicWorld(game2, game2.interiorFurnitureController);
  restoreServices(game2, saved);
  const liveAtomic = game2.atomicWorld;
  assert.equal(game2.seedSession ?? null, null);
  assert.deepEqual(game2.pendingSeedState, saved.seedState);

  const s2 = createSeedSession(game2, {
    mode: 'restore',
    world: { generatorVersion: 2, rulesetHash: 'rs_alpha' },
  });
  assert.equal(s2.ok, true, s2.reason);
  const attached = attachSeedSession(game2, s2);
  assert.equal(attached.ok, true, attached.reason);
  assert.equal(attached.applied, true);
  assert.equal(game2.pendingSeedState, null);
  const reloaded = s2.ports.pressure.read(region.encoded, 'camp_north');
  assert.ok(reloaded);
  assert.equal(Object.isFrozen(reloaded), true);
  assert.equal(Object.isFrozen(reloaded.value), true);
  assert.equal(reloaded.day, 3);
  assert.equal(reloaded.value.demand, projected.demand);
  assert.equal(reloaded.value.hunger, projected.hunger);

  // 3. Bad profileDigest or downstream atomicWorld failure keeps all old state intact.
  const cons = createConsequences(consequencePorts(game2, { verifySource: false }));
  const { sys: ws } = makeSystems(t, WORLD_A, { onCommitted: (f) => cons.consume(f) });
  attachWorldSystems(game2, ws);
  attachWorldConsequences(game2, cons);
  ws.accept(makeMealFact(WORLD_A, 'ev_keep_1', 100));
  ws.advance(makeFrame(WORLD_A, 100));

  const baselineInv = game2.inventoryService.serialize();
  const baselineWs = ws.snapshot();
  const baselineCons = cons.snapshot();
  const baselineSeed = s2.snapshot();
  const baselinePrior = game2.priorServices;

  const altGame = makeGame(t, {
    worldId: WORLD_A,
    withAtomic: true,
    items: [{ id: 'sweet_forest_berry', quantity: 15 }],
    worldPorts: { seed: { dormant: true, profile } },
  });
  connectAtomicWorld(altGame, altGame.interiorFurnitureController);
  const altS = createSeedSession(altGame, { world: { generatorVersion: 2, rulesetHash: 'rs_alpha' } });
  attachSeedSession(altGame, altS);
  const nextEntry = advancePressure({
    kind: 'camp',
    fromDay: 3,
    toDay: 4,
    value: projected.value,
  });
  altS.ports.pressure.commit(region.encoded, 'camp_north', null, nextEntry);
  const altSaved = cloneJson(captureServices(altGame));

  // Bad digest rejected in prepare().
  const badDigestSave = cloneJson(altSaved);
  badDigestSave.seedState.profileDigest = '0'.repeat(32);
  assert.throws(() => restoreServices(game2, badDigestSave), /profile_digest_mismatch/);
  assert.deepEqual(game2.inventoryService.serialize(), baselineInv);
  assert.deepEqual(ws.snapshot(), baselineWs);
  assert.deepEqual(cons.snapshot(), baselineCons);
  assert.deepEqual(s2.snapshot(), baselineSeed);
  assert.equal(s2.disposed, false);
  assert.equal(game2.seedSession, s2);
  assert.equal(game2.atomicWorld, liveAtomic);
  assert.equal(game2.priorServices, baselinePrior);

  // Downstream atomicWorld failure in apply() rolls back seedState and sibling services.
  const brokenDownstream = cloneJson(altSaved);
  brokenDownstream.atomicWorld.facility.version = 999;
  assert.throws(() => restoreServices(game2, brokenDownstream), /Session restore rejected/);
  assert.deepEqual(game2.inventoryService.serialize(), baselineInv);
  assert.deepEqual(ws.snapshot(), baselineWs);
  assert.deepEqual(cons.snapshot(), baselineCons);
  assert.deepEqual(s2.snapshot(), baselineSeed);
  assert.equal(s2.disposed, false);
  assert.equal(game2.seedSession, s2);
  assert.equal(game2.atomicWorld, liveAtomic);
  assert.equal(game2.pendingSeedState, null);
  assert.equal(game2.priorServices, baselinePrior);
});

test('V19 legacy migration round-trip, canonical/alias conflict, future version guard, and explicit null omission', (t) => {
  const game = makeGame(t, { worldId: WORLD_A, worldPorts: { seed: { dormant: true } } });
  const s = createSeedSession(game, { world: { generatorVersion: 2 } });
  assert.equal(s.ok, true);
  attachSeedSession(game, s);
  const region = makeRegionKey(WORLD_A, 'r_roundtrip');
  assert.equal(s.ports.pressure.commit(region.encoded, 'camp_1', null, makeCampEntry(2, 4)).ok, true);
  const bag = captureServices(game);

  const legacyRaw = adaptLegacyCapturePayload({
    version: 19,
    schemaVersion: 19,
    savedAt: 5000,
    seed: 'seed_roundtrip',
    hero: { id: HERO_ID, name: 'Mira', raceId: 'human', classId: 'ranger', hp: 20, maxHp: 20, level: 1 },
    tier0Services: {
      ...bag,
      futureService: { version: 9, keep: true },
    },
  });

  const registry = new SaveMigrationRegistry();
  const api = new SessionSnapshots({
    plan: [createWorldSystemsSlice(), createWorldConsequencesSlice(), createSeedStateSlice()],
    migrate: (env) => registry.migrateSaveEnvelope(env),
  });

  const target = { activeWorldId: WORLD_A };
  assert.deepEqual(api.restore(legacyRaw, target), { ok: true });
  assert.deepEqual(target.pendingSeedState, bag.seedState);
  assert.equal(Object.hasOwn(target, 'worldId'), false);
  assert.equal(Object.hasOwn(target, 'disposeSeedSession'), false);
  assert.equal(Object.hasOwn(target, 'onSeedStateCommitted'), false);

  const { envelope: v20Base } = registry.migrateSaveEnvelope(legacyRaw);
  const { canonical, legacy } = api.capture(target, v20Base);
  assert.equal(canonical.schemaVersion, CANONICAL_SAVE_SCHEMA_VERSION);
  assert.equal(verifySavePayloadIntegrity(canonical).checksumVerified, true);
  assert.deepEqual(canonical.extensions.tier0Services.seedState, bag.seedState);
  assert.deepEqual(canonical.extensions.tier0Services.futureService, { version: 9, keep: true });
  assert.deepEqual(legacy.tier0Services.seedState, bag.seedState);

  // Conflicting canonical vs alias seedState rejected.
  const conflictEnv = cloneJson(canonical);
  conflictEnv.tier0Services = {
    seedState: { ...cloneJson(bag.seedState), profileDigest: 'f'.repeat(32) },
  };
  delete conflictEnv.checksum;
  delete conflictEnv.crc32Signature;
  const conflictTarget = { activeWorldId: WORLD_A };
  assert.equal(api.restore(conflictEnv, conflictTarget).ok, false);
  assert.equal(conflictTarget.pendingSeedState, undefined);

  // Legacy envelope without seedState produces no seedState on capture.
  const plainLegacy = adaptLegacyCapturePayload({
    version: 19,
    schemaVersion: 19,
    savedAt: 5001,
    seed: 'seed_plain',
    hero: { id: HERO_ID, name: 'Mira', raceId: 'human', classId: 'ranger', hp: 20, maxHp: 20, level: 1 },
    tier0Services: {},
  });
  const plainTarget = { activeWorldId: WORLD_A };
  assert.deepEqual(api.restore(plainLegacy, plainTarget), { ok: true });
  assert.equal(plainTarget.pendingSeedState, undefined);
  const { envelope: plainV20 } = registry.migrateSaveEnvelope(plainLegacy);
  const plainCap = api.capture(plainTarget, plainV20);
  assert.equal(Object.hasOwn(plainCap.canonical.extensions?.tier0Services ?? {}, 'seedState'), false);
  assert.equal(Object.hasOwn(plainCap.legacy.tier0Services ?? {}, 'seedState'), false);

  // Explicit null clears and is not emitted back on captureServices.
  restoreServices(game, { seedState: null });
  assert.equal(s.regionCount, 0);
  assert.equal(s.hasDelta, false);
  assert.equal(Object.hasOwn(captureServices(game), 'seedState'), false);

  // Future seedState version in priorServices cannot be silently overwritten.
  const futureGame = { activeWorldId: WORLD_A, priorServices: { seedState: { version: 2 } } };
  assert.throws(() => captureServices(futureGame), /FUTURE_SCHEMA_VERSION/);
});

test('missing slice vs explicit corrupt slice: every malformed shape is rejected without invoking getters or mutating live state', (t) => {
  const game = makeGame(t, { worldId: WORLD_A, worldPorts: { seed: { dormant: true, maxRegions: 2 } } });
  const s = createSeedSession(game, { world: { generatorVersion: 2 } });
  attachSeedSession(game, s);
  const rA = makeRegionKey(WORLD_A, 'r_a');
  const rB = makeRegionKey(WORLD_A, 'r_b');
  const rC = makeRegionKey(WORLD_A, 'r_c');
  s.ports.pressure.commit(rA.encoded, 'camp_a', null, makeCampEntry(1, 2));
  const validSnap = cloneJson(s.snapshot());
  const rowA = validSnap.regions[0];
  const rowB = { ...cloneJson(rowA), regionId: 'r_b', campId: 'camp_b' };
  const rowC = { ...cloneJson(rowA), regionId: 'r_c', campId: 'camp_c' };

  const badCases = [
    {},
    [],
    'corrupt',
    42,
    false,
    { ...cloneJson(validSnap), extra: 1 },
    { worldId: WORLD_A, generatorVersion: 2, profileDigest: validSnap.profileDigest, regions: [] },
    { version: 1, generatorVersion: 2, profileDigest: validSnap.profileDigest, regions: [] },
    { version: 1, worldId: WORLD_A, profileDigest: validSnap.profileDigest, regions: [] },
    { version: 1, worldId: WORLD_A, generatorVersion: 2, regions: [] },
    { version: 1, worldId: WORLD_A, generatorVersion: 2, profileDigest: validSnap.profileDigest },
    { ...cloneJson(validSnap), version: 0 },
    { ...cloneJson(validSnap), version: -1 },
    { ...cloneJson(validSnap), version: 1.5 },
    { ...cloneJson(validSnap), version: 2 },
    { ...cloneJson(validSnap), version: '1' },
    { ...cloneJson(validSnap), worldId: '' },
    { ...cloneJson(validSnap), worldId: WORLD_B },
    { ...cloneJson(validSnap), generatorVersion: 0 },
    { ...cloneJson(validSnap), generatorVersion: '2' },
    { ...cloneJson(validSnap), profileDigest: null },
    { ...cloneJson(validSnap), profileDigest: '' },
    { ...cloneJson(validSnap), profileDigest: 'not-hex' },
    { ...cloneJson(validSnap), profileDigest: 'A'.repeat(32) },
    { ...cloneJson(validSnap), profileDigest: '1'.repeat(32) },
    { ...cloneJson(validSnap), regions: 'bad' },
    { ...cloneJson(validSnap), regions: [rowA, cloneJson(rowA)] },
    { ...cloneJson(validSnap), regions: [rowB, rowA] },
    { ...cloneJson(validSnap), regions: [rowA, rowB, rowC] },
    { ...cloneJson(validSnap), regions: [{ ...cloneJson(rowA), worldId: WORLD_B }] },
    { ...cloneJson(validSnap), regions: [{ ...cloneJson(rowA), generatorVersion: 1 }] },
    { ...cloneJson(validSnap), regions: [{ ...cloneJson(rowA), day: NaN }] },
    { ...cloneJson(validSnap), regions: new Array(1) },
    { ...cloneJson(validSnap), regions: [new Date(0)] },
    { ...cloneJson(validSnap), toJSON() { return validSnap; } },
    JSON.parse('{"__proto__":{"pollutedSeed":true}}'),
  ];

  // Unsorted dayReceiptIds inside a camp row.
  const unsortedReceipts = cloneJson(rowA);
  unsortedReceipts.value.dayReceiptIds = ['rcpt_b', 'rcpt_a'];
  badCases.push({ ...cloneJson(validSnap), regions: [unsortedReceipts] });

  for (const bad of badCases) {
    assert.throws(() => restoreServices(game, { seedState: bad }), /Session restore rejected/);
    assert.deepEqual(s.snapshot(), validSnap);
    assert.equal(game.seedSession, s);
    assert.equal(s.disposed, false);
    assert.equal(Object.prototype.pollutedSeed, undefined);
  }

  // Non-enumerable seedState rejected.
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'seedState', { value: validSnap, enumerable: false });
  assert.throws(() => restoreServices(game, nonEnum), /non_enumerable_property/);

  // Getters on top-level seedState and nested fields must never be invoked.
  let getterHits = 0;
  const topGetter = {
    get seedState() {
      getterHits += 1;
      return validSnap;
    },
  };
  const nestedGetter = {
    seedState: {
      ...cloneJson(validSnap),
      get profileDigest() {
        getterHits += 1;
        return validSnap.profileDigest;
      },
    },
  };
  assert.throws(() => restoreServices(game, topGetter), /accessor_property/);
  assert.throws(() => restoreServices(game, nestedGetter), /accessor_property/);
  assert.equal(getterHits, 0);

  // Absent (undefined) seedState is distinct from explicit corrupt slice and clears cleanly.
  restoreServices(game, { seedState: undefined });
  assert.equal(s.regionCount, 0);
  assert.equal(Object.hasOwn(captureServices(game), 'seedState'), false);
});

test('disabling experiments preserves existing delta; incompatible profile change rejects explicitly', (t) => {
  const gameOn = makeGame(t, {
    worldId: WORLD_A,
    worldPorts: { seed: { dormant: true, residents: true, ecology: true, tactics: true, trace: true } },
  });
  const sOn = createSeedSession(gameOn, { world: { generatorVersion: 2 } });
  assert.equal(sOn.ok, true);
  attachSeedSession(gameOn, sOn);
  const region = makeRegionKey(WORLD_A, 'r_preserve');
  const entry = makeCampEntry(5, 8, 2);
  assert.equal(sOn.ports.pressure.commit(region.encoded, 'camp_keep', null, entry).ok, true);
  const saved = cloneJson(captureServices(gameOn));

  // Restore into a session with no worldPorts.seed at all (no SeedSession attached).
  const gameBare = makeGame(t, { worldId: WORLD_A });
  restoreServices(gameBare, saved);
  assert.deepEqual(captureServices(gameBare).seedState, saved.seedState);

  // Restore into a session with all seed flags explicitly disabled.
  const gameOff = makeGame(t, {
    worldId: WORLD_A,
    worldPorts: { seed: { dormant: false, residents: false, ecology: false, tactics: false, trace: false } },
  });
  restoreServices(gameOff, saved);
  const sOff = createSeedSession(gameOff, { world: { generatorVersion: 2 } });
  assert.equal(sOff.ok, true);
  assert.equal(sOff.profileDigest, sOn.profileDigest);
  assert.equal(sOff.ports.pressure, undefined);
  assert.equal(sOff.trace, null);
  assert.equal(attachSeedSession(gameOff, sOff).ok, true);
  assert.equal(sOff.pressure.read(region.encoded, 'camp_keep'), null);
  assert.deepEqual(sOff.pressure.commit(region.encoded, 'camp_keep', 5, makeCampEntry(6, 10, 2)), {
    ok: false,
    reason: 'dormant_disabled',
  });
  // Existing delta is preserved verbatim on capture!
  assert.deepEqual(captureServices(gameOff).seedState, saved.seedState);

  // Re-enabling dormant restores the exact original pressure entry.
  const gameBack = makeGame(t, { worldId: WORLD_A, worldPorts: { seed: { dormant: true } } });
  restoreServices(gameBack, captureServices(gameOff));
  const sBack = createSeedSession(gameBack, { world: { generatorVersion: 2 } });
  assert.equal(attachSeedSession(gameBack, sBack).ok, true);
  assert.deepEqual(sBack.ports.pressure.read(region.encoded, 'camp_keep'), entry);

  // Incompatible profile change rejects explicitly both at live restore and on cold attach without deleting pendingSeedState.
  const gameChanged = makeGame(t, {
    worldId: WORLD_A,
    worldPorts: { seed: { dormant: false, profile: { behaviorPreset: 'v2_breaking' } } },
  });
  gameChanged.worldDescriptor = { worldId: WORLD_A, generatorVersion: 2 };
  assert.throws(() => restoreServices(gameChanged, saved), /profile_digest_mismatch/);
  assert.equal(gameChanged.pendingSeedState, undefined);

  // Cold restore without worldDescriptor stages pendingSeedState and rejects on attachSeedSession.
  const gameColdChanged = makeGame(t, {
    worldId: WORLD_A,
    worldPorts: { seed: { dormant: false, profile: { behaviorPreset: 'v2_breaking' } } },
  });
  restoreServices(gameColdChanged, saved);
  const sColdChanged = createSeedSession(gameColdChanged, { world: { generatorVersion: 2 } });
  assert.deepEqual(attachSeedSession(gameColdChanged, sColdChanged), {
    ok: false,
    reason: 'profile_digest_mismatch',
  });
  assert.deepEqual(gameColdChanged.pendingSeedState, saved.seedState);
  sColdChanged.dispose();
});

test('cross-world swap, sibling world mismatch, and generator version 1 vs 2 reviewSeed enforcement', (t) => {
  // Sibling worldSystems (WORLD_B) vs seedState (WORLD_A) on a bare game without activeWorldId.
  const gA = makeGame(t, { worldId: WORLD_A, worldPorts: { seed: { dormant: true } } });
  const sA = createSeedSession(gA, { world: { generatorVersion: 2 } });
  attachSeedSession(gA, sA);
  sA.ports.pressure.commit(makeRegionKey(WORLD_A, 'ra').encoded, 'c1', null, makeCampEntry(1, 2));
  const snapA = cloneJson(sA.snapshot());

  const gB = makeGame(t, { worldId: WORLD_B, worldPorts: { seed: { dormant: true } } });
  const sB = createSeedSession(gB, { world: { generatorVersion: 1 } });
  attachSeedSession(gB, sB);
  sB.ports.pressure.commit(makeRegionKey(WORLD_B, 'rb').encoded, 'c2', null, makeCampEntry(2, 4));
  const snapB = cloneJson(sB.snapshot());
  const { sys: wsB } = makeSystems(t, WORLD_B);

  const bare = {};
  assert.throws(
    () => restoreServices(bare, { worldSystems: wsB.snapshot(), seedState: snapA }),
    /cross_world_identity/
  );
  assert.equal(bare.pendingSeedState, undefined);

  // Switching activeWorldId from WORLD_A to WORLD_B stages WORLD_B and disposes old WORLD_A session ONLY after commit.
  const gSwap = makeGame(t, { worldId: WORLD_A, withAtomic: true, worldPorts: { seed: { dormant: true } } });
  connectAtomicWorld(gSwap, gSwap.interiorFurnitureController);
  const liveA = createSeedSession(gSwap, { world: { generatorVersion: 2 }, seed: { dormant: true, trace: true } });
  attachSeedSession(gSwap, liveA);
  gSwap.activeWorldId = WORLD_B;

  const altB = makeGame(t, { worldId: WORLD_B, withAtomic: true });
  connectAtomicWorld(altB, altB.interiorFurnitureController);
  const brokenSwap = cloneJson(captureServices(altB));
  brokenSwap.seedState = snapB;
  brokenSwap.atomicWorld.facility.version = 999;
  assert.throws(() => restoreServices(gSwap, brokenSwap), /Session restore rejected/);
  assert.equal(gSwap.seedSession, liveA);
  assert.equal(liveA.disposed, false);
  assert.equal(liveA.trace.getStats().disposed, false);
  assert.equal(liveA.presentation.getStatus().disposed, false);

  restoreServices(gSwap, { seedState: snapB });
  assert.equal(liveA.disposed, true);
  assert.equal(liveA.trace.getStats().disposed, true);
  assert.equal(liveA.presentation.getStatus().disposed, true);
  assert.equal(gSwap.seedSession, null);
  assert.deepEqual(gSwap.pendingSeedState, snapB);

  // Generator version 1 is never upgraded to 2: attaching v2 rejects stale_generator_version, v1 succeeds.
  const wrongGenV2 = createSeedSession(gSwap, { world: { generatorVersion: 2 } });
  assert.deepEqual(attachSeedSession(gSwap, wrongGenV2), { ok: false, reason: 'stale_generator_version' });
  assert.equal(gSwap.seedSession, null);
  assert.deepEqual(gSwap.pendingSeedState, snapB);
  wrongGenV2.dispose();

  const rightGenV1 = createSeedSession(gSwap, { world: { generatorVersion: 1 } });
  assert.equal(attachSeedSession(gSwap, rightGenV1).ok, true);
  assert.equal(rightGenV1.generatorVersion, 1);

  // reviewSeed rejects unsupported generatorVersion before swapping out active session.
  const gStrict = makeGame(t, { worldId: WORLD_A });
  const liveStrict = createSeedSession(gStrict, {
    world: { generatorVersion: 2 },
    supported: { generatorVersions: [2] },
    seed: { dormant: true },
  });
  assert.equal(liveStrict.ok, true);
  attachSeedSession(gStrict, liveStrict);
  const d1 = computeSeedProfileDigest({ generatorVersion: 1 }).digest;
  const v1SnapA = { version: 1, worldId: WORLD_A, generatorVersion: 1, profileDigest: d1, regions: [] };
  assert.throws(() => restoreServices(gStrict, { seedState: v1SnapA }), /unsupported_version/);
  assert.equal(gStrict.seedSession, liveStrict);
  assert.equal(liveStrict.disposed, false);

  const d99 = computeSeedProfileDigest({ generatorVersion: 99 }).digest;
  const v99SnapA = { version: 1, worldId: WORLD_A, generatorVersion: 99, profileDigest: d99, regions: [] };
  assert.throws(() => restoreServices(gStrict, { seedState: v99SnapA }), /unsupported_version/);
  assert.equal(gStrict.seedSession, liveStrict);
});

test('WP-20C compatibility review: DEFAULT_FEATURE_DEFINITIONS inheritance, missing version, optional disable, and descriptor safety', (t) => {
  const game = makeGame(t, { worldId: WORLD_A });

  // Missing generatorVersion without legacy marker fails reviewSeed.
  const missingVer = createSeedSession(game, { world: {} });
  assert.equal(missingVer.ok, false);
  assert.equal(missingVer.reason, 'missing_version');
  assert.equal(Object.isFrozen(missingVer), true);
  assert.doesNotThrow(() => missingVer.dispose());

  // Default includeFeatureRegistryDefaults: true requires dining's dependencies.
  const diningMissingDeps = createSeedSession(game, {
    world: { generatorVersion: 2 },
    requirements: [{ id: 'dining', version: 1 }],
    available: [{ id: 'dining', version: 1 }],
  });
  assert.equal(diningMissingDeps.ok, false);
  assert.equal(diningMissingDeps.reason, 'missing_dependency');
  assert.ok(diningMissingDeps.gaps.some((g) => g.module === 'dining' && g.reason === 'missing_dependency'));

  // Explicit includeFeatureRegistryDefaults: false allows standalone dining declaration.
  const diningNoDefaults = createSeedSession(game, {
    world: { generatorVersion: 2 },
    supported: { includeFeatureRegistryDefaults: false },
    requirements: [{ id: 'dining', version: 1 }],
    available: [{ id: 'dining', version: 1 }],
  });
  assert.equal(diningNoDefaults.ok, true, diningNoDefaults.reason);
  diningNoDefaults.dispose();

  // Optional seed.dormant disabled by reviewSeed turns off dormant without failing session.
  const optDisabled = createSeedSession(game, {
    world: { generatorVersion: 2 },
    seed: { dormant: true, residents: true },
    requirements: [{ id: 'seed.dormant', version: 1, optional: true }],
    available: [],
  });
  assert.equal(optDisabled.ok, true);
  assert.equal(optDisabled.capabilities.dormant, false);
  assert.equal(optDisabled.capabilities.residents, true);
  assert.equal(optDisabled.ports.pressure, undefined);
  assert.deepEqual(
    optDisabled.pressure.commit(makeRegionKey(WORLD_A, 'r1').encoded, 'c1', null, makeCampEntry(1, 1)),
    { ok: false, reason: 'dormant_disabled' }
  );
  optDisabled.dispose();

  // Official preset lock mismatch rejected without mutating game.
  const badPreset = createSeedSession(game, {
    world: { worldMode: 'official_standard', presetId: 'standard_01', worldSeed: 'wrong-seed', generatorVersion: 2 },
  });
  assert.equal(badPreset.ok, false);
  assert.equal(badPreset.reason, 'preset_lock_mismatch');
  assert.equal(game.seedSession, undefined);

  // Invalid flags, duplicates, unknown keys, and getters rejected without invoking getters.
  let hits = 0;
  assert.equal(createSeedSession(game, { world: { generatorVersion: 2 }, seed: { tactics: 'yes' } }).reason, 'invalid_seed_flag');
  assert.equal(createSeedSession(game, { world: { generatorVersion: 2 }, seed: { delegatedTurnIds: ['a', 'a'] } }).reason, 'duplicate_delegated_turn_id');
  assert.equal(createSeedSession(game, { world: { generatorVersion: 2 }, unknownOpt: 1 }).reason, 'unknown_field');
  assert.equal(createSeedSession(game, { world: { generatorVersion: 2 }, seed: { dialogue: 'bad' } }).reason, 'invalid_seed_dialogue');
  assert.equal(createSeedSession(game, { world: { generatorVersion: 2 }, traceLimit: 0 }).reason, 'invalid_trace_options');
  assert.equal(createSeedSession(game, { world: { generatorVersion: 2 }, maxRegions: -1 }).reason, 'invalid_options');
  const getterSeed = {
    get dormant() {
      hits += 1;
      return true;
    },
  };
  assert.equal(createSeedSession(game, { world: { generatorVersion: 2 }, seed: getterSeed }).reason, 'accessor_property');
  assert.equal(hits, 0);
});

test('pressure port CAS semantics, region-key equivalence, capacity cap, market row preservation, and guest write denial', (t) => {
  const game = makeGame(t, { worldId: WORLD_A, worldPorts: { seed: { dormant: true, maxRegions: 2 } } });
  const s = createSeedSession(game, { world: { generatorVersion: 2 } });
  attachSeedSession(game, s);

  const region = makeRegionKey(WORLD_A, 'basin/0/1');
  const day1 = makeCampEntry(1, 3, 2);

  // First commit must pass expectedDay: null.
  assert.deepEqual(s.ports.pressure.commit(region.token, 'camp_1', 0, day1), {
    ok: false,
    reason: 'expected_day_mismatch',
  });
  assert.deepEqual(s.ports.pressure.commit(region.token, 'camp_1', null, day1), {
    ok: true,
    applied: true,
  });

  // Read across all 4 region key encodings returns the same frozen row.
  for (const keyForm of [region.token, region.subscriptionToken, region.encoded, region.key, {
    worldId: WORLD_A,
    domainId: 0,
    floorId: 0,
    regionId: 'basin/0/1',
  }]) {
    const read = s.ports.pressure.read(keyForm, 'camp_1');
    assert.deepEqual(read, day1);
    assert.equal(Object.isFrozen(read), true);
  }

  // Idempotent same-day commit returns applied: false and keeps revision.
  const revBefore = s.revision;
  assert.deepEqual(s.ports.pressure.commit(region.encoded, 'camp_1', 1, day1), {
    ok: true,
    applied: false,
  });
  assert.equal(s.revision, revBefore);

  // Same-day conflicting mutation without confirmed receipt rejected.
  assert.deepEqual(s.ports.pressure.commit(region.encoded, 'camp_1', 1, makeCampEntry(1, 5, 2)), {
    ok: false,
    reason: 'same_day_conflict',
  });

  // Non-monotonic day rejected.
  assert.deepEqual(s.ports.pressure.commit(region.encoded, 'camp_1', 1, makeCampEntry(0, 1, 2)), {
    ok: false,
    reason: 'non_monotonic_day',
  });

  // Capacity cap (maxRegions = 2) rejects 3rd distinct row without losing existing 2.
  assert.deepEqual(s.ports.pressure.commit(region.encoded, 'camp_2', null, day1), {
    ok: true,
    applied: true,
  });
  assert.deepEqual(s.ports.pressure.commit(region.encoded, 'camp_3', null, day1), {
    ok: false,
    reason: 'capacity_exceeded',
  });
  assert.equal(s.regionCount, 2);

  // Guest visiting a room cannot read parked solo rows or commit new writes.
  game.multiplayerRuntime = {
    session: { roomId: 'room_visit', role: 'client', worldDescriptor: { worldId: WORLD_B }, worldEffectsStatus: { epoch: 'e1' } },
  };
  assert.equal(s.authority, 'guest');
  assert.equal(s.ports.pressure.read(region.encoded, 'camp_1'), null);
  assert.deepEqual(s.ports.pressure.commit(region.encoded, 'camp_1', 1, makeCampEntry(2, 5, 2)), {
    ok: false,
    reason: 'guest_authority',
  });
  // Returning to solo restores access to parked rows unchanged.
  game.multiplayerRuntime = null;
  assert.deepEqual(s.ports.pressure.read(region.encoded, 'camp_1'), day1);

  // Market rows restored in seedState are preserved and do not leak into camp pressure.read.
  const withMarket = {
    version: 1,
    worldId: WORLD_A,
    generatorVersion: 2,
    profileDigest: s.profileDigest,
    regions: [
      {
        version: 1,
        worldId: WORLD_A,
        generatorVersion: 2,
        domainId: 0,
        floorId: 0,
        regionId: 'basin/0/1',
        kind: 'market',
        marketId: 'mkt_1',
        day: 4,
        value: { netBought: 10, netSold: 3 },
      },
    ],
  };
  restoreServices(game, { seedState: withMarket });
  assert.equal(s.ports.pressure.read(region.encoded, 'mkt_1'), null);
  assert.deepEqual(captureServices(game).seedState, withMarket);
  // 1 market + 1 camp hits maxRegions = 2.
  assert.equal(s.ports.pressure.commit(region.encoded, 'camp_1', null, day1).ok, true);
  assert.deepEqual(s.ports.pressure.commit(region.encoded, 'camp_2', null, day1), {
    ok: false,
    reason: 'capacity_exceeded',
  });

  // Guest SeedSession is disposed on restoreServices commit.
  const guestGame = makeGame(t, { worldId: WORLD_A });
  const guestSession = createSeedSession(guestGame, { world: { generatorVersion: 2 }, authority: 'guest' });
  attachSeedSession(guestGame, guestSession);
  restoreServices(guestGame, {});
  assert.equal(guestSession.disposed, true);
  assert.equal(guestGame.seedSession, null);
});

test('WP-20L presentation: borrowed adapter ownership, cancellation on restore commit and room switch, preserved on failed restore', async (t) => {
  const timers = virtualTimers();
  let resolveFetch = null;
  let cancelCount = 0;
  let adapterDisposed = false;
  const adapter = new LocalNpcLlmAdapter({
    enabled: true,
    provider: 'ollama',
    endpoint: 'http://127.0.0.1:11434/api/generate',
    timers,
    transport: async (_req, signal) => new Promise((resolve) => {
      signal?.addEventListener?.('abort', () => {
        cancelCount += 1;
        resolve(null);
      });
      resolveFetch = resolve;
    }),
  });
  const origDispose = adapter.dispose.bind(adapter);
  adapter.dispose = () => {
    adapterDisposed = true;
    return origDispose();
  };
  t.after(() => origDispose());

  const drops = [];
  const flavorCalls = [];
  const game = makeGame(t, {
    worldId: WORLD_A,
    worldPorts: {
      dialogue: {
        contextFor: () => ({ facts: [{ id: 'f1', layer: 'L1', lineZh: '潮水涨了。', knownBy: ['vendor'], requiredFlags: [] }] }),
        onFlavor: (id, ticket) => flavorCalls.push({ id, ticket }),
      },
      seed: {
        dormant: true,
        dialogue: {
          enabled: true,
          llm: adapter,
          timers,
          getNpc: (id) => (id === 'vendor' ? { actorId: 'vendor', tier: 2, ceiling: 'L2', status: 'active' } : null),
          getResident: (id) => (id === 'vendor' ? { actorId: 'vendor', status: 'active' } : null),
          onDrop: (reason) => drops.push(reason),
        },
      },
    },
  });

  const s = createSeedSession(game, { world: { generatorVersion: 2 } });
  assert.equal(s.ok, true);
  attachSeedSession(game, s);
  assert.equal(s.presentation.getStatus().enabled, true);

  const req = {
    actorId: 'vendor',
    styleTag: 'plain',
    fallbackZh: '潮水涨了。',
    allowedFacts: [],
    recentMemories: [],
  };

  // Start in-flight suggestion; failed restore must NOT cancel it.
  const t1 = s.presentation.llm.suggest(req, { inCombat: false, frameMs: [16] });
  s.presentation.dialogue.onFlavor('vendor', t1);
  assert.equal(flavorCalls.length, 1);
  assert.equal(s.presentation.getStatus().pending, true);
  assert.throws(() => restoreServices(game, { seedState: { version: 99 } }), /Session restore rejected/);
  assert.equal(s.presentation.getStatus().pending, true);

  // Presentation must never be persisted in captureServices.
  s.ports.pressure.commit(makeRegionKey(WORLD_A, 'r1').encoded, 'c1', null, makeCampEntry(1, 2));
  const captured = captureServices(game);
  assert.equal(Object.hasOwn(captured, 'presentation'), false);
  assert.equal(JSON.stringify(captured).includes('127.0.0.1'), false);

  // Successful restore cancels in-flight suggestion with 'restore'.
  restoreServices(game, {});
  assert.equal(s.presentation.getStatus().pending, false);
  assert.ok(drops.includes('restore'));

  // Room epoch change on the same session object cancels in-flight suggestion with 'room_change'.
  const room = { roomId: 'rm_1', role: 'host', worldDescriptor: { worldId: WORLD_A }, worldEffectsStatus: { epoch: 'e1' } };
  game.multiplayerRuntime = { session: room };
  s.sync();
  // Online disables local LLM suggest; return to solo to start a new in-flight request, then enter room.
  game.multiplayerRuntime = null;
  s.sync();
  const t2 = s.presentation.llm.suggest(req, { inCombat: false, frameMs: [16] });
  assert.equal(s.presentation.getStatus().pending, true);
  game.multiplayerRuntime = { session: room };
  const syncRes = s.sync();
  assert.equal(syncRes.roomChanged, true);
  assert.equal(s.presentation.getStatus().pending, false);
  assert.ok(drops.includes('room_change'));
  await t1.candidate;
  await t2.candidate;

  // Same room object, bumped epoch triggers roomChanged.
  room.worldEffectsStatus = { epoch: 'e2' };
  assert.equal(s.sync().roomChanged, true);
  assert.equal(s.sync().roomChanged, false);

  // Disposing SeedSession disposes presentation, NOT the borrowed LocalNpcLlmAdapter.
  s.dispose();
  s.dispose();
  assert.equal(s.presentation.getStatus().disposed, true);
  assert.equal(adapterDisposed, false);
  assert.ok(resolveFetch !== null);
  assert.ok(cancelCount >= 0);
});

test('WP-20O causal trace: lazy instantiation, observer composition without duplicates, LivingNpcEngine decideNpc identity, and restore boundary', (t) => {
  // Trace disabled by default.
  const offGame = makeGame(t, { worldId: WORLD_A });
  const offSession = createSeedSession(offGame, { world: { generatorVersion: 2 } });
  assert.equal(offSession.trace, null);
  assert.equal(offSession.ports.chooseIntent, undefined);
  assert.equal(offSession.ports.onOutcome, undefined);
  offSession.dispose();

  // Trace enabled explicitly.
  const customOnFact = () => ({ ok: true });
  const customPlanner = { decideNpc, contextFor: () => ({}) };
  const customUiCallback = () => 'ui';
  const userOutcomes = [];
  const game = makeGame(t, {
    worldId: WORLD_A,
    worldPorts: {
      onFact: customOnFact,
      planner: customPlanner,
      onCue: customUiCallback,
      worldConsequences: { onOutcome: (o) => userOutcomes.push(o) },
      seed: { trace: true, dormant: true },
    },
  });
  const s = createSeedSession(game, { world: { generatorVersion: 2 }, traceLimit: 64 });
  assert.equal(s.ok, true);
  assert.ok(s.trace !== null);
  assert.equal(s.trace.getStats().enabled, true);
  assert.equal(s.trace.getStats().limit, 64);
  attachSeedSession(game, s);

  // composePorts preserves custom planner/onFact/UI callbacks, keeps planner.decideNpc === decideNpc, and is idempotent.
  const p1 = s.composePorts(game.worldPorts);
  const p2 = s.composePorts(p1);
  assert.equal(p1.onFact, customOnFact);
  assert.equal(p1.planner, customPlanner);
  assert.equal(p1.planner.decideNpc, decideNpc);
  assert.equal(p1.onCue, customUiCallback);
  assert.equal(p2.worldConsequences.onOutcome, p1.worldConsequences.onOutcome);
  assert.equal(p2.chooseIntent, p1.chooseIntent);
  assert.notEqual(p1.chooseIntent, chooseIntent);

  // Wire into real WorldConsequences + WorldSystems.
  const cons = createConsequences(s.consequencePorts({ verifySource: false, onOutcome: (o) => userOutcomes.push(o) }));
  const consumer = (fact) => cons.consume(fact);
  const wrapped1 = s.wrapOnCommitted(consumer, { getFrame: () => makeFrame(WORLD_A, 100) });
  const wrapped2 = s.wrapOnCommitted(wrapped1, { getFrame: () => makeFrame(WORLD_A, 100) });
  assert.equal(wrapped2, wrapped1);
  const { sys } = makeSystems(t, WORLD_A, { onCommitted: wrapped2 });
  attachWorldSystems(game, sys);
  attachWorldConsequences(game, cons);

  sys.accept(makeMealFact(WORLD_A, 'ev_traced_1', 100));
  sys.advance(makeFrame(WORLD_A, 100));
  assert.equal(userOutcomes.length, 1);
  assert.ok(s.trace.snapshot().entries.length >= 1);

  // Standalone wrapDecide matches chooseIntent and does not double-wrap.
  const wd1 = s.wrapDecide(chooseIntent);
  const wd2 = s.wrapDecide(wd1);
  assert.equal(wd2, wd1);
  const input = {
    self: { key: subjectKey({ worldId: WORLD_A, kind: 'actor', id: 'npc_1' }), kind: 'actor', tags: ['diurnal'], values: { intelligence: 10, boldness: 0.5, sociability: 0.5, hunger: 0.1, morale: 0.8 } },
    known: [],
    candidates: [
      { id: 'rest', verb: 'rest', targetKey: null, score: 1, features: {} },
      { id: 'work', verb: 'work', targetKey: null, score: 3, features: {} },
    ],
    frame: { gameSec: 100, phase: 'noon', hour: 12, tick: 1, paused: false },
  };
  const choice = wd2(input);
  assert.deepEqual(choice, chooseIntent(input));

  // Failed restore does not record a restore boundary; successful restore records exactly one (not duplicated with WorldConsequences).
  const restoresBefore = s.trace.getStats().restoreCount;
  assert.throws(() => restoreServices(game, { seedState: { version: 2 } }), /Session restore rejected/);
  assert.equal(s.trace.getStats().restoreCount, restoresBefore);
  restoreServices(game, {});
  assert.equal(s.trace.getStats().restoreCount, restoresBefore + 1);

  // Without WorldConsequences attached, SeedSession itself records one restore boundary.
  attachWorldConsequences(game, null);
  const restoresSoloBefore = s.trace.getStats().restoreCount;
  restoreServices(game, {});
  assert.equal(s.trace.getStats().restoreCount, restoresSoloBefore + 1);

  // Trace is never persisted in captureServices.
  s.ports.pressure.commit(makeRegionKey(WORLD_A, 'r1').encoded, 'c1', null, makeCampEntry(1, 2));
  const cap = captureServices(game);
  assert.equal(Object.hasOwn(cap, 'trace'), false);
  assert.equal(Object.hasOwn(cap.seedState, 'trace'), false);

  // Dispose releases trace.
  s.dispose();
  assert.equal(s.trace.getStats().disposed, true);
  assert.equal(s.wrapOnCommitted(consumer), consumer);
  assert.equal(s.wrapDecide(chooseIntent), chooseIntent);
});

test('WP-20F/I plantDevelopment room admission matches PlantWorld digest; WP-20M tactics and raidOptions never mutate save slices', async (t) => {
  // Legacy session omits plantDevelopment completely and keeps tactics default false.
  const legacyGame = makeGame(t, { worldId: WORLD_A });
  const legacyS = createSeedSession(legacyGame, { world: { generatorVersion: 2 } });
  assert.equal(legacyS.ok, true);
  assert.equal(legacyS.seed.tactics, false);
  assert.equal(legacyS.plantDevelopment, null);
  assert.deepEqual(legacyS.roomOptions(), {});
  assert.deepEqual(legacyS.joinRoomOptions(), {});
  assert.deepEqual(legacyS.raidOptions(), { tactics: false });
  legacyS.dispose();

  // Explicit false passes plantDevelopment: false.
  const offPd = createSeedSession(legacyGame, { world: { generatorVersion: 2 }, plantDevelopment: false });
  assert.deepEqual(offPd.roomOptions(), { plantDevelopment: false });
  assert.deepEqual(offPd.joinRoomOptions(), { plantDevelopment: false });
  offPd.dispose();

  // Explicit maple profile matches real PlantWorld.getDevelopmentStatus().digest.
  const spatial = { check: () => ({ visible: true }), getRevision: () => 3 };
  const canSee = () => true;
  const isWalkable = () => true;
  const getEffective = () => null;
  const game = makeGame(t, {
    worldId: WORLD_A,
    withAtomic: true,
    worldPorts: {
      spatial,
      canSee,
      isWalkable,
      getEffective,
      plants: {
        placements: [{ species: 'maple', placementId: 'm1', regionId: '0,0', at: [2, 0, 2], age: 0, yaw: 0 }],
        development: MAPLE_DEVELOPMENT,
      },
      seed: {
        tactics: true,
        delegatedTurnIds: [COMP_ID],
      },
    },
  });
  const atomic = connectAtomicWorld(game, game.interiorFurnitureController);
  const devStatus = atomic.plants.getDevelopmentStatus();
  assert.equal(devStatus.ok, true);

  const s = createSeedSession(game, { world: { generatorVersion: 2 } });
  assert.equal(s.ok, true, s.reason);
  assert.deepEqual(s.roomOptions(), {
    plantDevelopment: { version: 1, digest: devStatus.digest },
  });
  assert.deepEqual(s.joinRoomOptions(), {
    plantDevelopment: { version: 1, digest: devStatus.digest },
    locked: true,
  });
  assert.deepEqual(s.joinRoomOptions({ locked: false }), {
    plantDevelopment: { version: 1, digest: devStatus.digest },
    locked: false,
  });

  // Never injects plant_dev_v1_* into descriptor or explicit caller supportedFeatureIds.
  const descriptor = { worldId: WORLD_A, generatorVersion: 2 };
  const explicitFeatures = ['world_effects_v1'];
  const hostSession = new HostAuthoritativeSession({
    transport: makeDummyTransport(),
    worldDescriptor: descriptor,
    localPeerId: 'peer_host_t20t',
    localActorId: HERO_ID,
    worldClock: game.worldClock,
    ...s.roomOptions(),
  });
  t.after(() => hostSession.dispose());
  await hostSession.joinRoom('room_pd', {
    role: 'host',
    initialPosition: { x: 0, y: 0, z: 0 },
    ...s.joinRoomOptions(),
  });
  const agreement = hostSession.plantDevelopmentAgreement();
  assert.ok(agreement);
  assert.equal(agreement.version, 1);
  assert.equal(agreement.digest, devStatus.digest);
  assert.equal(Object.hasOwn(descriptor, 'plantDevelopment'), false);
  assert.equal(JSON.stringify(descriptor).includes('plant_dev_v1_'), false);
  assert.deepEqual(explicitFeatures, ['world_effects_v1']);

  // tactics and delegatedTurnIds forwarded without mutating save slices.
  assert.equal(s.ports.seed.tactics, true);
  assert.deepEqual(s.ports.seed.delegatedTurnIds, [COMP_ID]);
  assert.equal(s.ports.spatial, spatial);
  assert.equal(s.ports.getEffective, getEffective);
  const raidOpts = s.raidOptions();
  assert.equal(raidOpts.tactics, true);
  assert.equal(raidOpts.canSee, canSee);
  assert.equal(raidOpts.spatial, spatial);
  assert.equal(raidOpts.isWalkable, isWalkable);
  assert.equal(raidOpts.getEffective, getEffective);

  attachSeedSession(game, s);
  const cap = captureServices(game);
  assert.equal(Object.hasOwn(cap, 'seedState'), false);
  assert.equal(JSON.stringify(cap).includes('delegatedTurnIds'), false);
});

test('attachSeedSession park/replace, cross-world reject, and idempotent post-dispose behavior', (t) => {
  const game = makeGame(t, { worldId: WORLD_A, worldPorts: { seed: { dormant: true } } });
  const s1 = createSeedSession(game, { world: { generatorVersion: 2 } });
  assert.equal(attachSeedSession(game, s1).ok, true);
  const r = makeRegionKey(WORLD_A, 'r_park');
  s1.ports.pressure.commit(r.encoded, 'c1', null, makeCampEntry(1, 2));
  const snap = s1.snapshot();

  // Cross-world attach rejected without disturbing s1.
  const wrongWorld = createSeedSession(game, { worldId: WORLD_B, world: { generatorVersion: 2 } });
  assert.deepEqual(attachSeedSession(game, wrongWorld), { ok: false, reason: 'cross_world_identity' });
  assert.equal(game.seedSession, s1);
  assert.equal(s1.disposed, false);
  wrongWorld.dispose();

  // Park preserves snapshot in pendingSeedState while disposing s1.
  assert.deepEqual(attachSeedSession(game, null, { park: true }), {
    ok: true,
    applied: false,
    session: null,
    parked: true,
  });
  assert.equal(s1.disposed, true);
  assert.equal(game.seedSession, null);
  assert.deepEqual(game.pendingSeedState, snap);

  // Re-attaching s2 applies parked snapshot once; re-attaching same s2 is a no-op.
  const s2 = createSeedSession(game, { world: { generatorVersion: 2 } });
  assert.equal(attachSeedSession(game, s2).applied, true);
  assert.equal(attachSeedSession(game, s2).applied, false);
  assert.equal(s2.disposed, false);
  assert.deepEqual(s2.snapshot(), snap);

  // Disposing already-disposed s1 never clobbers s2 or pendingSeedState.
  game.pendingSeedState = snap;
  s1.dispose();
  assert.equal(game.seedSession, s2);
  assert.deepEqual(game.pendingSeedState, snap);

  // Post-dispose calls fail closed.
  assert.deepEqual(s1.snapshot(), { ok: false, reason: 'disposed' });
  assert.deepEqual(s1.prepare(null), { ok: false, reason: 'disposed' });
  assert.deepEqual(s1.sync(), { ok: false, reason: 'disposed' });
  assert.equal(s1.pressure.read(r.encoded, 'c1'), null);
  assert.deepEqual(s1.pressure.commit(r.encoded, 'c1', null, makeCampEntry(2, 3)), {
    ok: false,
    reason: 'disposed',
  });
  assert.deepEqual(attachSeedSession(game, s1), { ok: false, reason: 'disposed' });
  assert.equal(game.seedSession, s2);

  // Direct validateSeedStateSnapshot rejects invalid options and returns frozen output on valid input.
  assert.equal(validateSeedStateSnapshot(snap, { requireSorted: 'yes' }).reason, 'invalid_options');
  const okSnap = validateSeedStateSnapshot(snap, { worldId: WORLD_A, generatorVersion: 2 });
  assert.equal(okSnap.ok, true);
  assert.equal(Object.isFrozen(okSnap.value), true);
  assert.equal(Object.isFrozen(okSnap.value.regions), true);
});

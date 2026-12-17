import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, Vector3 } from 'three';

import {
  attachWorldConsequences,
  attachWorldSystems,
  captureServices,
  connectAtomicWorld,
  restoreServices,
} from '../src/app/SessionServices.js';
import {
  DEFAULT_STATUS_DEFINITIONS,
  createWorldSystems,
} from '../src/app/WorldSystems.js';
import { consequencePorts, createConsequences } from '../src/app/WorldConsequences.js';
import { SessionSnapshots } from '../src/save/slices/SessionSnapshots.js';
import {
  createWorldConsequencesSlice,
  createWorldSystemsSlice,
} from '../src/save/slices/WorldSystemSlice.js';
import {
  CANONICAL_SAVE_SCHEMA_VERSION,
  SaveMigrationRegistry,
} from '../src/save/SaveMigrationRegistry.js';
import {
  adaptLegacyCapturePayload,
  verifySavePayloadIntegrity,
} from '../src/save/LegacySaveAdapter.js';
import {
  regionSubjectKey,
  subjectRegionKey,
  validateRegionOperation,
} from '../src/world/regions/RegionSubjectKey.js';
import {
  KNOWN_REGION_OPERATION_KINDS,
  formatRegionKeyToken,
  parseRegionKeyToken,
} from '../src/world/regions/RegionCheckpointManager.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';
import {
  RegionSubscriptionManager,
  formatRegionKey,
  parseRegionKey,
} from '../src/network/RegionSubscriptionManager.js';
import { canonicalRegionKey, siteSubject } from '../src/world/placement/SiteSubjects.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { subject, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { servingFact } from '../src/domain/dining/MealEffects.js';
import { startMealTemperature } from '../src/domain/dining/ThermalStatus.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { EquipmentService } from '../src/domain/inventory/EquipmentService.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { computeDeterministicHash128 } from '../src/core/IdentityIds.js';

const WORLD_A = 'world_alpha00001';
const WORLD_B = 'world_beta000002';
const HERO_ID = 'actor_hero000001';
const PEER_ID = 'peer_host0000001';

const cloneJson = (v) => JSON.parse(JSON.stringify(v));

function keyOf(worldId, kind, id) {
  const k = subjectKey({ worldId, kind, id });
  assert.equal(typeof k, 'string', k?.reason);
  return k;
}

function makeFrame(gameSec, overrides = {}) {
  return {
    worldId: overrides.worldId ?? WORLD_A,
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

function makeSession(t, { worldId = WORLD_A, withAtomic = false, items = [] } = {}) {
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

  if (withAtomic) {
    const ctrl = new InteriorFurnishingAndFurnitureInteraction({ scene: new Scene() });
    game.interiorFurnitureController = ctrl;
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

function makeSystems(t, { worldId = WORLD_A, authority = 'solo', subjects, environment, onCommitted, regionOf, definitions } = {}) {
  const heroKey = keyOf(worldId, 'actor', HERO_ID);
  const heroSubj = subject({ worldId, kind: 'actor', id: HERO_ID, tags: ['actor'], values: {} });
  const subjectMap = new Map([[heroKey, heroSubj], ...(subjects ?? [])]);
  const coldEnv = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.2,
    hour: 22,
    weather: 'clear',
    shelter: 0,
    wind: { x: 0, z: 0 },
    heatSources: [],
  });
  const sys = createWorldSystems({
    worldId,
    authority,
    subjects: (k) => subjectMap.get(k) ?? null,
    neighbors: () => [],
    environment: environment ?? (() => coldEnv),
    onCommitted: onCommitted ?? null,
    regionOf,
    definitions,
  });
  t.after(() => {
    if (!sys.disposed) sys.dispose();
  });
  return { sys, heroKey, heroSubj, subjectMap, coldEnv };
}

function makeMealFact(worldId, { eventId = 'ev_meal_1', gameSec = 1000, dishUid = 'inst_stew0001' } = {}) {
  const f = worldFact({
    eventId,
    type: 'meal.consumed',
    actorId: HERO_ID,
    sourceKey: keyOf(worldId, 'item', dishUid),
    targetKey: keyOf(worldId, 'actor', HERO_ID),
    gameSec,
    payload: {
      commandId: 'cmd_' + eventId,
      dishUid,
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

function makeGatherFact(worldId, siteKey, { eventId = 'ev_gather_1', gameSec = 1000, siteId = 'bramble_01', quantity = 2 } = {}) {
  const f = worldFact({
    eventId,
    type: 'resource.gathered',
    actorId: HERO_ID,
    sourceKey: siteKey,
    targetKey: keyOf(worldId, 'actor', HERO_ID),
    gameSec,
    payload: {
      siteId,
      itemId: 'sweet_forest_berry',
      quantity,
      credited: false,
      via: 'gather',
    },
  });
  assert.notEqual(f.ok, false, f.reason);
  return f;
}

test('exemplar: hearth meal and gathered yield survive save, leave, restore before world build, and re-enter without reset or double-credit', (t) => {
  const hearthRegion = regionSubjectKey({
    worldId: WORLD_A,
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    regionId: 'hearth_inn_0_0',
  });
  assert.notEqual(hearthRegion.ok, false);

  const site = siteSubject(
    {
      siteId: 'bramble_01',
      regionId: 'hearth_inn_0_0',
      position: { x: 4, y: 0, z: 2 },
    },
    { worldId: WORLD_A, generatorVersion: 1, bound: true, authorized: true }
  );
  assert.notEqual(site.ok, false, site.reason);

  const game1 = makeSession(t, { worldId: WORLD_A });
  const cons1 = createConsequences(consequencePorts(game1, { verifySource: false }));
  t.after(() => cons1.dispose());

  const { sys: ws1, heroKey, heroSubj, coldEnv } = makeSystems(t, {
    worldId: WORLD_A,
    subjects: [[site.key, site]],
    onCommitted: (fact) => cons1.consume(fact),
    regionOf: (k) => (k === heroKey ? hearthRegion.encoded : null),
  });
  assert.deepEqual(attachWorldSystems(game1, ws1), { ok: true, applied: false, systems: ws1 });
  assert.deepEqual(attachWorldConsequences(game1, cons1), { ok: true, applied: false, consequences: cons1 });
  assert.equal(game1.pendingWorldSystems, null);
  assert.equal(game1.pendingWorldConsequences, null);

  // Eat a warm hearth dish using real ThermalStatus + servingFact.
  const dishUid = 'inst_stew0001';
  const foodSubj = subject({ worldId: WORLD_A, kind: 'item', id: dishUid, tags: ['food'], values: {} });
  const mealStatus = startMealTemperature({ category: 'hearth_stew' }, 960);
  const frameAt1000 = makeFrame(1000);
  const eatFact = servingFact(
    {
      ok: true,
      commandId: 'cmd_eat_hearth_1',
      actorId: HERO_ID,
      dishUid,
      recipeId: 'recipe_hearth_stew',
      remaining: 0,
      revision: 1,
      returnItemId: null,
      tableId: null,
    },
    { frame: frameAt1000, food: foodSubj, actor: heroSubj, actorId: HERO_ID, status: mealStatus }
  );
  assert.notEqual(eatFact.ok, false, eatFact.reason);

  const gatherFact = makeGatherFact(WORLD_A, site.key, { eventId: 'ev_gather_bramble_1', gameSec: 1000, quantity: 3 });

  assert.equal(ws1.accept(eatFact).ok, true);
  assert.equal(ws1.accept(gatherFact).ok, true);
  const step1 = ws1.advance(frameAt1000);
  assert.equal(step1.ok, true);
  assert.equal(game1.inventoryService.getItemCount(HERO_ID, 'sweet_forest_berry'), 3);

  const beforeInspect = ws1.inspect(heroKey, makeFrame(1000));
  const warmthBefore = beforeInspect.active.find((r) => r.effectId === 'actor.warmth');
  assert.ok(warmthBefore);
  assert.equal(warmthBefore.expiresAt, 2200);
  assert.equal(warmthBefore.remainingSec, 1200);

  // Save and inspect region-indexed sparse state.
  const saved = cloneJson(captureServices(game1));
  assert.equal(saved.worldSystems.version, 1);
  assert.equal(saved.worldSystems.worldId, WORLD_A);
  assert.deepEqual(saved.worldSystems.regions[hearthRegion.encoded], [heroKey]);
  assert.equal(saved.worldConsequences.version, 1);
  assert.equal(saved.worldConsequences.records.some((r) => r.eventId === 'ev_gather_bramble_1' && r.status === 'settled'), true);

  // Leave region / tear down session 1.
  assert.equal(attachWorldSystems(game1, null).ok, true);
  assert.equal(attachWorldConsequences(game1, null).ok, true);
  assert.equal(ws1.disposed, true);
  assert.equal(game1.worldSystems, null);
  assert.equal(game1.pendingWorldSystems, null);

  // Cold restore into session 2 BEFORE creating WorldSystems or WorldConsequences.
  // InventoryService.restore clears _receipts, so deduplication depends on persisted slices.
  const game2 = makeSession(t, { worldId: WORLD_A });
  restoreServices(game2, saved);
  assert.equal(game2.worldSystems ?? null, null);
  assert.deepEqual(game2.pendingWorldSystems, saved.worldSystems);
  assert.deepEqual(game2.pendingWorldConsequences, saved.worldConsequences);
  assert.equal(game2.inventoryService.getItemCount(HERO_ID, 'sweet_forest_berry'), 3);

  // Mutating the caller's saved object cannot alter staged pending state.
  saved.worldSystems.revision = 9999;
  assert.notEqual(game2.pendingWorldSystems.revision, 9999);

  // Re-enter after world construction and attach once.
  const cons2 = createConsequences(consequencePorts(game2, { verifySource: false }));
  t.after(() => cons2.dispose());
  const { sys: ws2 } = makeSystems(t, {
    worldId: WORLD_A,
    subjects: [[site.key, site]],
    environment: () => coldEnv,
    onCommitted: (fact) => cons2.consume(fact),
    regionOf: (k) => (k === heroKey ? hearthRegion.encoded : null),
  });
  const attachRes = attachWorldSystems(game2, ws2);
  assert.deepEqual(attachRes, { ok: true, applied: true, systems: ws2 });
  assert.equal(game2.worldSystems, ws2);
  assert.equal(game2.pendingWorldSystems, null);

  const attachConsRes = attachWorldConsequences(game2, cons2);
  assert.deepEqual(attachConsRes, { ok: true, applied: true, consequences: cons2 });
  assert.equal(game2.worldConsequences, cons2);
  assert.equal(game2.pendingWorldConsequences, null);

  // Re-attaching the same instance does not re-apply.
  assert.deepEqual(attachWorldSystems(game2, ws2), { ok: true, applied: false, systems: ws2 });

  // Remaining warmth duration is preserved, not reset.
  const midInspect = ws2.inspect(heroKey, makeFrame(1500));
  const warmthMid = midInspect.active.find((r) => r.effectId === 'actor.warmth');
  assert.ok(warmthMid);
  assert.equal(warmthMid.expiresAt, 2200);
  assert.equal(warmthMid.remainingSec, 700);
  assert.equal(midInspect.values.coldExposure, beforeInspect.values.coldExposure);

  // Replaying meal and gather receipts does not reset timer or double-credit.
  const dupMeal = ws2.accept(eatFact);
  assert.equal(dupMeal.ok, true);
  assert.equal(dupMeal.duplicate, true);
  const dupGatherWs = ws2.accept(gatherFact);
  assert.equal(dupGatherWs.ok, true);
  assert.equal(dupGatherWs.duplicate, true);
  const dupGatherCons = cons2.consume(gatherFact);
  assert.equal(dupGatherCons.ok, true);
  assert.equal(dupGatherCons.idempotentReplay, true);
  assert.equal(dupGatherCons.applied, false);
  ws2.advance(makeFrame(1600));
  assert.equal(game2.inventoryService.getItemCount(HERO_ID, 'sweet_forest_berry'), 3);
  assert.equal(ws2.inspect(heroKey, makeFrame(1600)).active[0].expiresAt, 2200);

  // Expires cleanly at exact boundary.
  assert.equal(ws2.inspect(heroKey, makeFrame(2200)).active.length, 0);
});

test('V19 legacy migration, signed V20 envelope round-trip, pending save capture, and empty legacy bag handling', (t) => {
  const game = makeSession(t, { worldId: WORLD_A });
  const cons = createConsequences(consequencePorts(game, { verifySource: false }));
  t.after(() => cons.dispose());
  const { sys: ws } = makeSystems(t, { worldId: WORLD_A });
  attachWorldSystems(game, ws);
  attachWorldConsequences(game, cons);

  ws.accept(makeMealFact(WORLD_A, { eventId: 'ev_v20_meal', gameSec: 200 }));
  ws.advance(makeFrame(200));
  const bag = captureServices(game);

  const legacyRaw = adaptLegacyCapturePayload({
    version: 19,
    schemaVersion: 19,
    savedAt: 2000,
    seed: 'seed_turn18_save',
    hero: { id: HERO_ID, name: 'Kira', raceId: 'human', classId: 'ranger', hp: 20, maxHp: 20, level: 1 },
    tier0Services: {
      ...bag,
      futureService: { version: 9, keep: true },
    },
  });

  const registry = new SaveMigrationRegistry();
  const api = new SessionSnapshots({
    plan: [createWorldSystemsSlice(), createWorldConsequencesSlice()],
    migrate: (env) => registry.migrateSaveEnvelope(env),
  });

  // Restore directly from V19 legacy envelope via SessionSnapshots into a bare game.
  const target = { activeWorldId: WORLD_A };
  assert.deepEqual(api.restore(legacyRaw, target), { ok: true });
  assert.deepEqual(target.pendingWorldSystems, bag.worldSystems);
  assert.deepEqual(target.pendingWorldConsequences, bag.worldConsequences);
  // Wrapper-only fields must not leak onto target when ctx === target.
  assert.equal(Object.hasOwn(target, 'worldId'), false);
  assert.equal(Object.hasOwn(target, 'disposeWorldSystems'), false);

  // Pending snapshot survives capture before attachWorldSystems is called.
  const { envelope: v20Base } = registry.migrateSaveEnvelope(legacyRaw);
  const { canonical, legacy } = api.capture(target, v20Base);
  assert.equal(canonical.schemaVersion, CANONICAL_SAVE_SCHEMA_VERSION);
  assert.equal(verifySavePayloadIntegrity(canonical).checksumVerified, true);
  assert.deepEqual(canonical.extensions.tier0Services.worldSystems, bag.worldSystems);
  assert.deepEqual(canonical.extensions.tier0Services.futureService, { version: 9, keep: true });
  assert.deepEqual(legacy.tier0Services.worldSystems, bag.worldSystems);

  // Conflicting canonical vs alias worldSystems rejected.
  const conflictEnv = cloneJson(canonical);
  conflictEnv.tier0Services = { worldSystems: { ...bag.worldSystems, revision: 77 } };
  delete conflictEnv.checksum;
  delete conflictEnv.crc32Signature;
  const conflictTarget = { activeWorldId: WORLD_A };
  assert.equal(api.restore(conflictEnv, conflictTarget).ok, false);
  assert.equal(conflictTarget.pendingWorldSystems, undefined);

  // Empty legacy bag restores cleanly and clears stale live worldSystems and consequences.
  const liveSnapBeforeEmpty = ws.snapshot();
  assert.equal(liveSnapBeforeEmpty.rows.length, 1);
  restoreServices(game, {});
  assert.equal(ws.disposed, false);
  assert.equal(ws.snapshot().rows.length, 0);
  assert.equal(ws.snapshot().revision, 0);
  assert.equal(game.pendingWorldSystems, null);
  assert.equal(game.pendingWorldConsequences, null);

  // Empty legacy bag also clears staged pending state on a cold session.
  const cold = { activeWorldId: WORLD_A };
  restoreServices(cold, bag);
  assert.ok(cold.pendingWorldSystems);
  restoreServices(cold, {});
  assert.equal(cold.pendingWorldSystems, null);
  assert.equal(cold.pendingWorldConsequences, null);
  assert.equal(captureServices(cold).worldSystems, null);

  // Restoring an empty legacy bag while a guest WorldSystems is attached disposes and clears it.
  const guestGame = { activeWorldId: WORLD_A };
  const guestWs = createWorldSystems({ worldId: WORLD_A, authority: 'guest' });
  attachWorldSystems(guestGame, guestWs);
  restoreServices(guestGame, {});
  assert.equal(guestWs.disposed, true);
  assert.equal(guestGame.worldSystems, null);
  assert.equal(guestGame.pendingWorldSystems, null);
});

test('corrupt saves (bad version, cross-world, non-finite, getters, dangerous keys, ephemeral, bad regions) never mutate live state', (t) => {
  const game = makeSession(t, {
    worldId: WORLD_A,
    withAtomic: true,
    items: [{ id: 'sweet_forest_berry', quantity: 5 }],
  });
  const atomic = connectAtomicWorld(game, game.interiorFurnitureController);
  const cons = createConsequences(consequencePorts(game, { verifySource: false }));
  t.after(() => cons.dispose());
  const { sys: ws, heroKey } = makeSystems(t, { worldId: WORLD_A });
  attachWorldSystems(game, ws);
  attachWorldConsequences(game, cons);

  ws.accept(makeMealFact(WORLD_A, { eventId: 'ev_keep', gameSec: 300 }));
  ws.advance(makeFrame(300));
  const goodSite = siteSubject(
    { siteId: 'grove_1', regionId: 'r_one' },
    { worldId: WORLD_A, generatorVersion: 1, bound: true, authorized: true }
  );
  const consKeep = cons.consume(makeGatherFact(WORLD_A, goodSite.key, { eventId: 'ev_keep_c', gameSec: 300, siteId: 'grove_1', quantity: 1 }));
  assert.equal(consKeep.ok, true, consKeep.reason);
  assert.equal(game.inventoryService.getItemCount(HERO_ID, 'sweet_forest_berry'), 6);

  const baselineInv = game.inventoryService.serialize();
  const baselineWs = ws.snapshot();
  const baselineCons = cons.snapshot();
  const baselineBag = captureServices(game);
  game.priorServices = baselineBag;

  const otherInv = new InventoryService();
  t.after(() => otherInv.dispose());
  otherInv.ensureActor(HERO_ID, [{ id: 'sweet_forest_berry', quantity: 99 }]);
  const altInvSnap = otherInv.serialize();

  const cases = [
    null,
    undefined,
    [],
    'corrupt',
    42,
    { inventoryService: altInvSnap, worldSystems: 'not_an_object' },
    { inventoryService: altInvSnap, worldSystems: [] },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), version: 2 } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), version: 0 } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), version: -1 } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), version: 1.5 } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), version: '1' } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), worldId: WORLD_B } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), extra: 1 } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), clock: { gameSec: NaN, tick: 0, simMs: 0 } } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), clock: { gameSec: Infinity, tick: 0, simMs: 0 } } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), clock: { gameSec: -Infinity, tick: 0, simMs: 0 } } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), clock: { gameSec: undefined, tick: 0, simMs: 0 } } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), rows: [{ targetKey: keyOf(WORLD_A, 'item', 'd1'), effectId: 'food.warm', sourceKey: keyOf(WORLD_A, 'item', 'd1'), stacks: 1, expiresAt: 500 }] } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), rows: [{ targetKey: heroKey, effectId: 'combat.poisoned', sourceKey: heroKey, stacks: 1, expiresAt: null }] } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), rows: [{ targetKey: heroKey, effectId: 'actor.warmth', sourceKey: keyOf(WORLD_B, 'item', 'd1'), stacks: 1, expiresAt: 1500 }] } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), regions: { 'bare_unscoped_region': [heroKey] } } },
    { inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), regions: { [JSON.stringify([WORLD_B, 0, 0, 'r_one'])]: [heroKey] } } },
    { inventoryService: altInvSnap, worldConsequences: { ...cloneJson(baselineCons), version: 2 } },
    { inventoryService: altInvSnap, worldConsequences: { ...cloneJson(baselineCons), worldId: WORLD_B } },
    { inventoryService: altInvSnap, worldConsequences: { ...cloneJson(baselineCons), revision: NaN } },
  ];

  // Cross-world pendingCommitted with a matching receipt digest.
  const crossFact = makeMealFact(WORLD_B, { eventId: 'ev_cross_pc', gameSec: 310 });
  const crossDigest = computeDeterministicHash128(JSON.stringify(crossFact));
  const badPendingCommitted = cloneJson(baselineWs);
  badPendingCommitted.receipts.push({ eventId: 'ev_cross_pc', digest: crossDigest, stream: null, sequence: null, gameSec: 310 });
  badPendingCommitted.pendingCommitted.push({ fact: cloneJson(crossFact), settledAtGameSec: 310, attempts: 1, lastError: 'retry' });
  cases.push({ inventoryService: altInvSnap, worldSystems: badPendingCommitted });

  // Dangerous __proto__ own property via JSON.parse, plus non-plain values (toJSON, Date, sparse array, non-enumerable).
  cases.push(JSON.parse(`{"worldSystems":{"__proto__":{"polluted":true}}}`));
  const sparse = new Array(1);
  cases.push({ inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), rows: sparse } });
  cases.push({ inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), clock: new Date(0) } });
  cases.push({ inventoryService: altInvSnap, worldSystems: { ...cloneJson(baselineWs), toJSON() { return baselineWs; } } });
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'worldSystems', { value: baselineWs, enumerable: false });
  cases.push(nonEnum);

  for (const bad of cases) {
    assert.throws(() => restoreServices(game, bad), /Session restore rejected|Non-finite/);
    assert.deepEqual(game.inventoryService.serialize(), baselineInv);
    assert.deepEqual(ws.snapshot(), baselineWs);
    assert.deepEqual(cons.snapshot(), baselineCons);
    assert.equal(game.worldSystems, ws);
    assert.equal(game.atomicWorld, atomic);
    assert.equal(game.priorServices, baselineBag);
    assert.equal(Object.prototype.polluted, undefined);
  }

  // Getters on worldSystems or nested fields must never be invoked.
  let getterHits = 0;
  const topGetter = {
    get worldSystems() {
      getterHits += 1;
      return baselineWs;
    },
  };
  const nestedGetter = {
    worldSystems: {
      ...cloneJson(baselineWs),
      clock: {
        get gameSec() {
          getterHits += 1;
          return 300;
        },
        tick: 0,
        simMs: 0,
      },
    },
  };
  assert.throws(() => restoreServices(game, topGetter), /Session restore rejected accessor_property/);
  assert.throws(() => restoreServices(game, nestedGetter), /Session restore rejected accessor_property/);
  assert.equal(getterHits, 0);

  // Cross-world mismatch between worldSystems and worldConsequences on a bare game without activeWorldId.
  const bare = {};
  const wsB = createWorldSystems({ worldId: WORLD_B, authority: 'solo' });
  t.after(() => wsB.dispose());
  assert.throws(
    () => restoreServices(bare, { worldSystems: wsB.snapshot(), worldConsequences: baselineCons }),
    /Session restore rejected cross_world_identity/
  );
  assert.equal(bare.pendingWorldSystems, undefined);
  assert.equal(bare.pendingWorldConsequences, undefined);

  // Future slice in priorServices cannot be silently overwritten by captureServices.
  const futureGame = { activeWorldId: WORLD_A, priorServices: { worldSystems: { version: 2 } } };
  assert.throws(() => captureServices(futureGame), /FUTURE_SCHEMA_VERSION/);
});

test('downstream slice failure rolls back inventory, worldSystems, worldConsequences, and pending state', (t) => {
  const game = makeSession(t, {
    worldId: WORLD_A,
    withAtomic: true,
    items: [{ id: 'sweet_forest_berry', quantity: 2 }],
  });
  const liveAtomic = connectAtomicWorld(game, game.interiorFurnitureController);
  const cons = createConsequences(consequencePorts(game, { verifySource: false }));
  t.after(() => cons.dispose());
  const { sys: ws } = makeSystems(t, { worldId: WORLD_A });
  attachWorldSystems(game, ws);
  attachWorldConsequences(game, cons);

  ws.accept(makeMealFact(WORLD_A, { eventId: 'ev_initial', gameSec: 100 }));
  ws.advance(makeFrame(100));
  const initialInv = game.inventoryService.serialize();
  const initialWs = ws.snapshot();
  const initialCons = cons.snapshot();

  // Build a second valid state snapshot, then corrupt atomicWorld.facility.version so
  // prepare() succeeds (revision/sessionId match) and new AtomicWorld() throws in apply().
  const gameAlt = makeSession(t, {
    worldId: WORLD_A,
    withAtomic: true,
    items: [{ id: 'sweet_forest_berry', quantity: 10 }],
  });
  connectAtomicWorld(gameAlt, gameAlt.interiorFurnitureController);
  const consAlt = createConsequences(consequencePorts(gameAlt, { verifySource: false }));
  t.after(() => consAlt.dispose());
  const { sys: wsAlt } = makeSystems(t, { worldId: WORLD_A });
  attachWorldSystems(gameAlt, wsAlt);
  attachWorldConsequences(gameAlt, consAlt);
  wsAlt.accept(makeMealFact(WORLD_A, { eventId: 'ev_next', gameSec: 250 }));
  wsAlt.advance(makeFrame(250));
  const site = siteSubject(
    { siteId: 's_alt', regionId: 'r_alt' },
    { worldId: WORLD_A, generatorVersion: 1, bound: true, authorized: true }
  );
  const consAltRes = consAlt.consume(makeGatherFact(WORLD_A, site.key, { eventId: 'ev_alt_c', gameSec: 250, siteId: 's_alt', quantity: 4 }));
  assert.equal(consAltRes.ok, true, consAltRes.reason);

  const brokenSave = cloneJson(captureServices(gameAlt));
  brokenSave.atomicWorld.facility.version = 999;

  assert.throws(() => restoreServices(game, brokenSave), /Session restore rejected/);
  assert.deepEqual(game.inventoryService.serialize(), initialInv);
  assert.deepEqual(ws.snapshot(), initialWs);
  assert.deepEqual(cons.snapshot(), initialCons);
  assert.equal(ws.disposed, false);
  assert.equal(game.worldSystems, ws);
  assert.equal(game.atomicWorld, liveAtomic);
  assert.equal(game.pendingWorldSystems, null);

  // Empty legacy worldSystems paired with failing atomicWorld also leaves live worldSystems intact.
  const brokenLegacy = cloneJson(brokenSave);
  delete brokenLegacy.worldSystems;
  delete brokenLegacy.worldConsequences;
  assert.throws(() => restoreServices(game, brokenLegacy), /Session restore rejected/);
  assert.deepEqual(ws.snapshot(), initialWs);
  assert.deepEqual(cons.snapshot(), initialCons);

  // Pending-only session: prior pendingWorldSystems is preserved when a later slice throws.
  const cold = makeSession(t, { worldId: WORLD_A, withAtomic: true });
  restoreServices(cold, { worldSystems: initialWs });
  assert.deepEqual(cold.pendingWorldSystems, initialWs);
  assert.throws(() => restoreServices(cold, brokenSave), /Session restore rejected/);
  assert.deepEqual(cold.pendingWorldSystems, initialWs);

  // World switch (activeWorldId -> WORLD_B): if a later slice fails, stale WORLD_A instance stays live;
  // once fixed, stale WORLD_A instance is disposed and WORLD_B snapshot is staged.
  const gameB = makeSession(t, { worldId: WORLD_B, withAtomic: true });
  connectAtomicWorld(gameB, gameB.interiorFurnitureController);
  const { sys: wsB } = makeSystems(t, { worldId: WORLD_B });
  attachWorldSystems(gameB, wsB);
  wsB.accept(makeMealFact(WORLD_B, { eventId: 'ev_b_1', gameSec: 400 }));
  wsB.advance(makeFrame(400, { worldId: WORLD_B }));
  const saveB = cloneJson(captureServices(gameB));
  const brokenSaveB = cloneJson(saveB);
  brokenSaveB.atomicWorld.facility.version = 999;

  game.activeWorldId = WORLD_B;
  assert.throws(() => restoreServices(game, brokenSaveB), /Session restore rejected/);
  assert.equal(ws.disposed, false);
  assert.equal(game.worldSystems, ws);

  restoreServices(game, saveB);
  assert.equal(ws.disposed, true);
  assert.equal(game.worldSystems, null);
  assert.deepEqual(game.pendingWorldSystems, saveB.worldSystems);
});

test('pending facts and pendingCommitted retries replay cleanly after restore and attach', (t) => {
  const site = siteSubject(
    { siteId: 'bramble_retry', regionId: 'r_retry' },
    { worldId: WORLD_A, generatorVersion: 1, bound: true, authorized: true }
  );

  const game1 = makeSession(t, { worldId: WORLD_A });
  const cons1 = createConsequences(consequencePorts(game1, { verifySource: false }));
  t.after(() => cons1.dispose());

  let blockConsumer = true;
  const { sys: ws1, heroKey } = makeSystems(t, {
    worldId: WORLD_A,
    subjects: [[site.key, site]],
    onCommitted: (fact) => {
      if (blockConsumer && fact.type === 'resource.gathered') {
        return { ok: false, reason: 'temporary_backpressure' };
      }
      return cons1.consume(fact);
    },
  });
  attachWorldSystems(game1, ws1);
  attachWorldConsequences(game1, cons1);

  // Settle gather at 450 while consumer fails -> stored in pendingCommitted.
  const gatherFact = makeGatherFact(WORLD_A, site.key, { eventId: 'ev_retry_gather', gameSec: 450, siteId: 'bramble_retry', quantity: 2 });
  assert.equal(ws1.accept(gatherFact).ok, true);
  const step1 = ws1.advance(makeFrame(450));
  assert.equal(step1.ok, true);
  assert.equal(step1.pendingCommittedCount, 1);
  assert.equal(game1.inventoryService.getItemCount(HERO_ID, 'sweet_forest_berry'), 0);

  // Accept meal at 500 without advancing -> stored in pending.
  const mealFact = makeMealFact(WORLD_A, { eventId: 'ev_pending_meal', gameSec: 500 });
  assert.equal(ws1.accept(mealFact).ok, true);
  assert.equal(ws1.snapshot().pending.length, 1);

  const saved = cloneJson(captureServices(game1));

  // Restore into a cold session, attach with healthy consumer, and advance.
  const game2 = makeSession(t, { worldId: WORLD_A });
  restoreServices(game2, saved);
  const cons2 = createConsequences(consequencePorts(game2, { verifySource: false }));
  t.after(() => cons2.dispose());
  blockConsumer = false;
  const { sys: ws2 } = makeSystems(t, {
    worldId: WORLD_A,
    subjects: [[site.key, site]],
    onCommitted: (fact) => cons2.consume(fact),
  });
  assert.equal(attachWorldSystems(game2, ws2).applied, true);
  assert.equal(attachWorldConsequences(game2, cons2).applied, true);

  const replayStep = ws2.advance(makeFrame(500));
  assert.equal(replayStep.ok, true);
  assert.equal(replayStep.pendingCount, 0);
  assert.equal(replayStep.pendingCommittedCount, 0, JSON.stringify(replayStep.failedCommitted));
  assert.equal(game2.inventoryService.getItemCount(HERO_ID, 'sweet_forest_berry'), 2);
  const warmth = ws2.inspect(heroKey, makeFrame(500)).active.find((r) => r.effectId === 'actor.warmth');
  assert.ok(warmth);
  assert.equal(warmth.expiresAt, 1700);

  // Subsequent advance does not re-credit.
  ws2.advance(makeFrame(501));
  assert.equal(game2.inventoryService.getItemCount(HERO_ID, 'sweet_forest_berry'), 2);
});

test('attachWorldSystems and attachWorldConsequences handle rejection, rollback, switching, and custom definitions', (t) => {
  assert.equal(attachWorldSystems(null, null).ok, false);
  assert.equal(attachWorldConsequences(null, null).ok, false);

  const game = { activeWorldId: WORLD_A };
  assert.equal(attachWorldSystems(game, {}).reason, 'invalid_world_systems');
  assert.equal(attachWorldConsequences(game, {}).reason, 'invalid_world_consequences');

  const { sys: wsDisposed } = makeSystems(t, { worldId: WORLD_A });
  wsDisposed.dispose();
  assert.equal(attachWorldSystems(game, wsDisposed).reason, 'disposed');

  const { sys: wsB } = makeSystems(t, { worldId: WORLD_B });
  assert.equal(attachWorldSystems(game, wsB).reason, 'cross_world_identity');

  // Guest WorldSystems rejects staged pending snapshot without overwriting live state.
  const { sys: wsSrc } = makeSystems(t, { worldId: WORLD_A });
  wsSrc.accept(makeMealFact(WORLD_A, { eventId: 'ev_guest_reject', gameSec: 100 }));
  wsSrc.advance(makeFrame(100));
  const snapA = wsSrc.snapshot();

  const guestGame = { activeWorldId: WORLD_A };
  restoreServices(guestGame, { worldSystems: snapA });
  const guestWs = createWorldSystems({ worldId: WORLD_A, authority: 'guest' });
  t.after(() => guestWs.dispose());
  assert.equal(attachWorldSystems(guestGame, guestWs).reason, 'guest_read_only');
  assert.equal(guestGame.worldSystems, undefined);
  assert.deepEqual(guestGame.pendingWorldSystems, snapA);

  // When staged apply() fails, rollback() is invoked and prior live instance stays intact.
  let rollbacks = 0;
  const { sys: wsPrev } = makeSystems(t, { worldId: WORLD_A });
  attachWorldSystems(game, wsPrev);
  game.pendingWorldSystems = snapA;
  const failingSystems = {
    worldId: WORLD_A,
    disposed: false,
    snapshot: () => snapA,
    dispose: () => {},
    prepare: () => ({
      ok: true,
      apply() {
        return { ok: false, reason: 'stale_prepare' };
      },
      rollback() {
        rollbacks += 1;
        return { ok: true };
      },
    }),
  };
  assert.equal(attachWorldSystems(game, failingSystems).reason, 'stale_prepare');
  assert.equal(rollbacks, 1);
  assert.equal(game.worldSystems, wsPrev);
  assert.equal(wsPrev.disposed, false);
  assert.deepEqual(game.pendingWorldSystems, snapA);

  // Switching to a fresh valid instance applies pending once and disposes wsPrev.
  const { sys: wsNext } = makeSystems(t, { worldId: WORLD_A });
  assert.deepEqual(attachWorldSystems(game, wsNext), { ok: true, applied: true, systems: wsNext });
  assert.equal(wsPrev.disposed, true);
  assert.equal(game.worldSystems, wsNext);
  assert.equal(game.pendingWorldSystems, null);

  // Cross-world pending snapshot on a bare game without activeWorldId is rejected on attach.
  const bare = {};
  restoreServices(bare, { worldSystems: snapA });
  assert.equal(attachWorldSystems(bare, wsB).reason, 'cross_world_identity');
  assert.equal(bare.worldSystems, undefined);
  assert.deepEqual(bare.pendingWorldSystems, snapA);

  // Detaching clears pending reference.
  assert.deepEqual(attachWorldSystems(bare, null), { ok: true, applied: false, systems: null });
  assert.equal(bare.pendingWorldSystems, null);

  // attachWorldConsequences handles failed apply with rollback and preserves prior instance.
  let consRollbacks = 0;
  const cPrev = createConsequences({ worldId: WORLD_A });
  t.after(() => cPrev.dispose());
  const cSnap = { version: 1, worldId: WORLD_A, revision: 2, records: [] };
  const cGame = { activeWorldId: WORLD_A, pendingWorldConsequences: cSnap };
  const badCons = {
    snapshot: () => ({ version: 1, worldId: WORLD_A, revision: 0, records: [] }),
    dispose: () => {},
    prepare: () => ({
      apply() {
        return { ok: false, reason: 'cons_apply_failed' };
      },
      rollback() {
        consRollbacks += 1;
      },
    }),
  };
  assert.equal(attachWorldConsequences(cGame, badCons).reason, 'cons_apply_failed');
  assert.equal(consRollbacks, 1);
  assert.equal(cGame.worldConsequences, undefined);
  assert.deepEqual(cGame.pendingWorldConsequences, cSnap);
  assert.deepEqual(attachWorldConsequences(cGame, cPrev), { ok: true, applied: true, consequences: cPrev });
  assert.equal(cPrev.snapshot().revision, 2);
  assert.equal(cGame.pendingWorldConsequences, null);
  assert.deepEqual(attachWorldConsequences(cGame, null), { ok: true, applied: false, consequences: null });
  assert.equal(cGame.worldConsequences, null);

  // Custom status definitions on live WorldSystems work through restoreServices and attachWorldSystems.
  const customDefs = [
    ...DEFAULT_STATUS_DEFINITIONS,
    {
      id: 'custom.blessing',
      targets: ['actor'],
      unit: 'gameSec',
      policy: 'refresh',
      maxStacks: 1,
      modifiers: [{ field: 'resolve', op: 'add', value: 2 }],
      tags: ['blessed'],
    },
  ];
  const customGame = { activeWorldId: WORLD_A };
  const { sys: wsCustom } = makeSystems(t, { worldId: WORLD_A, definitions: customDefs });
  attachWorldSystems(customGame, wsCustom);
  const customSnap = {
    version: 1,
    worldId: WORLD_A,
    revision: 1,
    clock: { gameSec: 50, tick: 50, simMs: 50000 },
    rows: [{ targetKey: keyOf(WORLD_A, 'actor', HERO_ID), effectId: 'custom.blessing', sourceKey: 'shrine_1', stacks: 1, expiresAt: 500 }],
    pending: [],
    pendingIntents: [],
    pendingCommitted: [],
    watermarks: {},
    receipts: [],
    regions: {},
  };
  restoreServices(customGame, { worldSystems: customSnap });
  assert.equal(wsCustom.snapshot().rows[0].effectId, 'custom.blessing');
});

test('RegionSubjectKey maps persistence, subscription, encoded, and subjectKey forms and validates operations honestly', () => {
  const input = {
    worldId: WORLD_A,
    domainId: SpatialDomainId.SUBTERRANEAN,
    floorId: -2,
    regionId: 'deep/vault::north',
  };
  const rk = regionSubjectKey(input, WORLD_A);
  assert.notEqual(rk.ok, false, rk.reason);
  assert.equal(rk.token, formatRegionKeyToken(input));
  assert.equal(rk.subscriptionToken, formatRegionKey(input));
  assert.equal(rk.encoded, canonicalRegionKey(input).encoded);
  assert.deepEqual(parseRegionKeyToken(rk.token), input);
  assert.deepEqual(parseRegionKey(rk.subscriptionToken), input);

  // Round-trip from every supported string and object representation.
  for (const rep of [rk, rk.token, rk.subscriptionToken, rk.encoded, rk.key]) {
    assert.deepEqual(regionSubjectKey(rep, WORLD_A), rk);
  }

  // Legacy RegionDeltaStore and RegionSubscriptionManager signatures remain directly usable.
  const store = new RegionDeltaStore({ worldId: WORLD_A });
  const patch = store.appendOperation(rk, {
    kind: 'crop.harvested',
    entityId: 'plot_barley_1',
    gameSeconds: 120,
    payload: { yield: 2 },
  });
  assert.equal(patch.regionId, input.regionId);
  assert.equal(store.getRegionSnapshot(rk.token).revision, 1);

  const subMgr = new RegionSubscriptionManager({ worldId: WORLD_A });
  const subs = subMgr.setPeerActiveRegion(PEER_ID, rk);
  assert.equal(subs.length, 1);
  assert.deepEqual(subs[0].regionKey, input);

  // Legacy worldId containing separators degrades only the colliding token to null while keeping encoded.
  const pipeWorld = regionSubjectKey({ worldId: 'legacy|w', domainId: 0, floorId: 0, regionId: 'r1' });
  assert.equal(pipeWorld.token, null);
  assert.equal(pipeWorld.subscriptionToken, 'legacy|w::0::0::r1');
  assert.equal(pipeWorld.encoded, JSON.stringify(['legacy|w', 0, 0, 'r1']));

  const colonWorld = regionSubjectKey({ worldId: 'legacy::w', domainId: 0, floorId: 0, regionId: 'r1' });
  assert.equal(colonWorld.subscriptionToken, null);
  assert.equal(colonWorld.token, 'legacy::w|d:0|f:0|r:r1');

  // Rejections on malformed, cross-world, and tampered inputs.
  for (const bad of [
    '',
    'bare_region',
    '  world_alpha00001|d:0|f:0|r:r1',
    `${WORLD_A}|d:01|f:0|r:r1`,
    `${WORLD_A}|d:-0|f:0|r:r1`,
    `${WORLD_A}::01::0::r1`,
    `${WORLD_A}::0::0::`,
    'actor_12345678|d:0|f:0|r:r1',
    { worldId: WORLD_A, domainId: 1.5, floorId: 0, regionId: 'r1' },
    { worldId: WORLD_A, domainId: 0, floorId: NaN, regionId: 'r1' },
    { ...rk, token: `${WORLD_A}|d:0|f:0|r:tampered` },
    { ...rk, subscriptionToken: `${WORLD_A}::0::0::tampered` },
    { ...rk, key: keyOf(WORLD_A, 'region', '[0,0,"tampered"]') },
    { worldId: WORLD_A, regionId: 'r1', extra: 1 },
  ]) {
    assert.equal(regionSubjectKey(bad, WORLD_A).ok, false);
  }
  assert.equal(regionSubjectKey(rk, WORLD_B).reason, 'cross_world_identity');

  // subjectRegionKey extracts site/cell/region and returns null for actor/item/port.
  const site = siteSubject(
    { siteId: 's_1', regionId: 'r_one', domainId: 0, floorId: 0 },
    { worldId: WORLD_A, generatorVersion: 1, bound: true, authorized: true }
  );
  assert.equal(subjectRegionKey(site.key, WORLD_A).encoded, JSON.stringify([WORLD_A, 0, 0, 'r_one']));
  assert.equal(subjectRegionKey(rk.key, WORLD_A).encoded, rk.encoded);
  assert.equal(subjectRegionKey(keyOf(WORLD_A, 'actor', HERO_ID), WORLD_A), null);
  assert.equal(subjectRegionKey(site.key, WORLD_B).reason, 'cross_world_identity');
  assert.equal(subjectRegionKey('not_a_key').reason, 'invalid_subject_key');

  // Snapshot regions validation catches site-to-wrong-region and duplicate region encodings.
  const bare = { activeWorldId: WORLD_A };
  const wrongRegionSnap = {
    version: 1,
    worldId: WORLD_A,
    revision: 1,
    clock: { gameSec: 10, tick: 10, simMs: 10000 },
    rows: [{ targetKey: site.key, effectId: 'surface.wet', sourceKey: 'rain', stacks: 1, expiresAt: 100 }],
    pending: [],
    pendingIntents: [],
    pendingCommitted: [],
    watermarks: {},
    receipts: [],
    regions: { [JSON.stringify([WORLD_A, 0, 0, 'r_wrong'])]: [site.key] },
  };
  assert.throws(() => restoreServices(bare, { worldSystems: wrongRegionSnap }), /region_mismatch/);

  const site2 = siteSubject(
    { siteId: 's_2', regionId: 'r_one', domainId: 0, floorId: 0 },
    { worldId: WORLD_A, generatorVersion: 1, bound: true, authorized: true }
  );
  const dupEncodingSnap = cloneJson(wrongRegionSnap);
  dupEncodingSnap.rows.push({ targetKey: site2.key, effectId: 'surface.wet', sourceKey: 'rain', stacks: 1, expiresAt: 100 });
  dupEncodingSnap.regions = {
    [JSON.stringify([WORLD_A, 0, 0, 'r_one'])]: [site.key],
    [`${WORLD_A}|d:0|f:0|r:r_one`]: [site2.key],
  };
  assert.throws(() => restoreServices(bare, { worldSystems: dupEncodingSnap }), /duplicate_region_key/);

  // validateRegionOperation accepts all 13 known kinds and rejects custom/unknown or disguised flags.
  for (const kind of KNOWN_REGION_OPERATION_KINDS) {
    const payload = kind === 'world.flag.set' ? { value: true } : { count: 1 };
    const res = validateRegionOperation(
      { kind, entityId: 'bridge_gate_opened', gameSeconds: 60, payload },
      { worldId: WORLD_A, regionKey: rk }
    );
    assert.equal(res.ok, true, kind);
    assert.equal(res.storage, 'region_delta');
    assert.equal(res.regionKey.encoded, rk.encoded);
  }

  for (const badOp of [
    { kind: 'custom.status_sync', entityId: 'e1', gameSeconds: 10, payload: {} },
    { kind: 'terrain.edit', entityId: 'chunk_0_0', gameSeconds: 10, payload: { voxels: [1] } },
    { kind: 'status.applied', entityId: 'e1', gameSeconds: 10, payload: {} },
    { kind: 'meal.consumed', entityId: 'e1', gameSeconds: 10, payload: {} },
    { kind: 'world.flag', entityId: 'f1', gameSeconds: 10, payload: { value: true } },
    { kind: 'world.flag.set', entityId: 'terrain.crater_1', gameSeconds: 10, payload: { value: true } },
    { kind: 'world.flag.set', entityId: 'voxel/0_0_0', gameSeconds: 10, payload: { value: true } },
    { kind: 'world.flag.set', entityId: 'status.warmth', gameSeconds: 10, payload: { value: true } },
    { kind: 'world.flag.set', entityId: keyOf(WORLD_A, 'actor', HERO_ID), gameSeconds: 10, payload: { value: true } },
    { kind: 'world.flag.set', entityId: 'bridge_open', gameSeconds: 10, payload: { value: 'yes' } },
    { kind: 'world.flag.set', entityId: 'bridge_open', gameSeconds: 10, payload: { value: true, voxels: [1, 2] } },
  ]) {
    const res = validateRegionOperation(badOp);
    assert.equal(res.ok, false);
    assert.equal(res.storage, 'world_systems_slice');
  }
  assert.equal(
    validateRegionOperation({ kind: 'crop.harvested', entityId: 'p1', gameSeconds: NaN, payload: {} }).reason,
    'invalid_game_seconds'
  );
  assert.equal(
    validateRegionOperation({ kind: 'crop.harvested', entityId: 'p1', gameSeconds: 1, payload: { x: Infinity } }).reason,
    'non_finite_number'
  );
});

test('SessionSnapshots cleans up prepared unapplied steps in LIFO order without masking errors or mutating live state', (t) => {
  const identity = (envelope) => ({ ok: true, envelope });
  const makeDef = (key, prepare, aliases = []) => ({
    key,
    aliases,
    version: 1,
    read: () => null,
    prepare,
  });

  // 1. LIFO cleanup across abort/cancel/dispose; skips rollback on unapplied slices; preserves `this` and live state;
  //    when multiple hooks exist on one step, invokes only the highest-priority hook (abort).
  const events = [];
  const live = { state: 'original', nested: { count: 1 } };
  const liveBefore = cloneJson(live);
  let tailBehavior = () => { throw new Error('later_prepare_boom'); };
  let stepOneSelf = null;

  const api = new SessionSnapshots({
    plan: [
      makeDef('plainOnly', () => ({
        apply() { events.push('apply:plainOnly'); live.state = 'mutated_plain'; },
        rollback() { events.push('rollback:plainOnly'); live.state = 'rolled_plain'; },
      })),
      makeDef('first', () => {
        const tx = {
          tag: 'first_tx',
          apply() { events.push('apply:first'); live.state = 'mutated_first'; },
          rollback() { events.push('rollback:first'); },
          abort() { stepOneSelf = this.tag; events.push('abort:first'); },
          dispose() { events.push('dispose:first_should_not_run'); },
        };
        return Object.freeze(tx);
      }),
      makeDef('second', () => ({
        apply() { events.push('apply:second'); live.state = 'mutated_second'; },
        rollback() { events.push('rollback:second'); },
        cancel() { events.push('cancel:second'); return { ok: true }; },
      })),
      makeDef('third', () => ({
        apply() { events.push('apply:third'); live.state = 'mutated_third'; },
        rollback() { events.push('rollback:third'); },
        dispose() { events.push('dispose:third'); },
      })),
      makeDef('tail', () => tailBehavior(), ['legacyTail']),
    ],
    migrate: identity,
  });

  const payload = { plainOnly: 1, first: 2, second: 3, third: 4, tail: 5 };
  const thrown = api.restore(payload, live);
  assert.deepEqual(thrown, { ok: false, reason: 'later_prepare_boom' });
  assert.deepEqual(events, ['dispose:third', 'cancel:second', 'abort:first']);
  assert.equal(stepOneSelf, 'first_tx');
  assert.deepEqual(live, liveBefore);

  // 2. Non-throwing prepare rejections, invalid transaction shapes, and resolve conflicts also trigger LIFO cleanup.
  const badPreparers = [
    [() => ({ ok: false, reason: 'slice_denied' }), /slice_denied/],
    [() => false, /SLICE_REJECTED/],
    [() => ({ readOnlyProtected: true, code: 'LOCKED' }), /LOCKED/],
    [() => null, /Invalid transaction tail/],
    [() => ({ apply() {} }), /Invalid transaction tail/],
    [() => ({ apply() {}, rollback() {}, abort: async () => {} }), /Invalid transaction tail/],
    [() => Promise.resolve({ apply() {}, rollback() {} }), /ASYNC_SLICE/],
  ];
  for (const [fn, pattern] of badPreparers) {
    events.length = 0;
    tailBehavior = fn;
    const res = api.restore(payload, live);
    assert.equal(res.ok, false);
    assert.match(res.reason, pattern);
    assert.deepEqual(events, ['dispose:third', 'cancel:second', 'abort:first']);
    assert.deepEqual(live, liveBefore);
  }

  events.length = 0;
  tailBehavior = () => ({ apply() {}, rollback() {} });
  const conflict = api.restore({ ...payload, legacyTail: 99 }, live);
  assert.equal(conflict.ok, false);
  assert.match(conflict.reason, /Conflicting slice tail/);
  assert.deepEqual(events, ['dispose:third', 'cancel:second', 'abort:first']);
  assert.deepEqual(live, liveBefore);

  // 3. Successful restore invokes apply() only and never invokes pre-apply cleanup hooks.
  events.length = 0;
  const okRes = api.restore(payload, live);
  assert.deepEqual(okRes, { ok: true });
  assert.deepEqual(events, ['apply:plainOnly', 'apply:first', 'apply:second', 'apply:third']);

  // 4. Cleanup throws/rejections are isolated so earlier steps still clean up and the original error is preserved.
  const faultLog = [];
  const faultyLive = { intact: true };
  let failFaultyTail = true;
  const faultyApi = new SessionSnapshots({
    plan: [
      makeDef('a', () => ({
        apply() { faultLog.push('apply:a'); faultyLive.intact = false; },
        rollback() { faultLog.push('rollback:a'); },
        abort() { faultLog.push('abort:a'); },
      })),
      makeDef('b', () => ({
        apply() { faultLog.push('apply:b'); },
        rollback() { faultLog.push('rollback:b'); },
        cancel() { faultLog.push('cancel:b'); return { ok: false, reason: 'cancel_b_refused' }; },
      })),
      makeDef('c', () => ({
        apply() { faultLog.push('apply:c'); },
        rollback() { faultLog.push('rollback:c'); },
        dispose() { faultLog.push('dispose:c'); throw new Error('dispose_c_boom'); },
      })),
      makeDef('d', () => {
        if (failFaultyTail) throw new Error('root_prepare_error');
        return { apply() { faultLog.push('apply:d'); }, rollback() {} };
      }),
    ],
    migrate: identity,
  });

  const faultRes = faultyApi.restore({ a: 1, b: 2, c: 3, d: 4 }, faultyLive);
  assert.equal(faultRes.ok, false);
  assert.equal(faultRes.reason, 'PREPARE_CLEANUP_FAILED root_prepare_error, dispose_c_boom, cancel_b_refused');
  assert.deepEqual(faultLog, ['dispose:c', 'cancel:b', 'abort:a']);
  assert.deepEqual(faultyLive, { intact: true });

  // Busy guard is released even after cleanup throws, allowing a clean retry.
  faultLog.length = 0;
  failFaultyTail = false;
  assert.deepEqual(faultyApi.restore({ a: 1, b: 2, c: 3, d: 4 }, faultyLive), { ok: true });
  assert.deepEqual(faultLog, ['apply:a', 'apply:b', 'apply:c', 'apply:d']);

  // 5. Mid-commit apply failure rolls back started steps and discards trailing prepared-but-unapplied steps in LIFO order.
  const commitLog = [];
  const commitApi = new SessionSnapshots({
    plan: [
      makeDef('s1', () => ({
        apply() { commitLog.push('+s1'); },
        rollback() { commitLog.push('-s1'); },
        abort() { commitLog.push('abort:s1'); },
      })),
      makeDef('s2', () => ({
        apply() { commitLog.push('+s2'); throw new Error('apply_s2_boom'); },
        rollback() { commitLog.push('-s2'); },
        abort() { commitLog.push('abort:s2'); },
      })),
      makeDef('s3', () => ({
        apply() { commitLog.push('+s3'); },
        rollback() { commitLog.push('-s3'); },
        cancel() { commitLog.push('cancel:s3'); },
      })),
      makeDef('s4', () => ({
        apply() { commitLog.push('+s4'); },
        rollback() { commitLog.push('-s4'); },
        dispose() { commitLog.push('dispose:s4'); },
      })),
    ],
    migrate: identity,
  });
  const commitFail = commitApi.restore({ s1: 1, s2: 2, s3: 3, s4: 4 }, {});
  assert.deepEqual(commitFail, { ok: false, reason: 'apply_s2_boom' });
  assert.deepEqual(commitLog, ['+s1', '+s2', '-s2', '-s1', 'dispose:s4', 'cancel:s3']);

  // 6. Real restoreServices: failing atomicWorld.prepare never invokes unapplied inventoryService.restore().
  const game = makeSession(t, { worldId: WORLD_A, items: [{ id: 'sweet_forest_berry', quantity: 4 }] });
  const baselineInv = game.inventoryService.serialize();
  let invRestoreCalls = 0;
  const origRestore = game.inventoryService.restore.bind(game.inventoryService);
  game.inventoryService.restore = (snap) => {
    invRestoreCalls += 1;
    return origRestore(snap);
  };
  assert.throws(
    () => restoreServices(game, {
      inventoryService: baselineInv,
      atomicWorld: { authority: { revision: baselineInv.revision + 1 }, resources: { sessionId: 'mismatch' } },
    }),
    /Unpaired port stock/
  );
  assert.equal(invRestoreCalls, 0);
  assert.deepEqual(game.inventoryService.serialize(), baselineInv);
});

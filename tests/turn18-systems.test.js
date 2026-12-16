import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene, Vector3 } from 'three';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame, subject, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { contactEffects } from '../src/domain/world/ContactRules.js';
import { mealEffects, servingFact } from '../src/domain/dining/MealEffects.js';
import { projectMealTemperature, startMealTemperature } from '../src/domain/dining/ThermalStatus.js';
import { commitServing, recordServing } from '../src/domain/dining/ServingTransfer.js';
import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { LivingNpcEngine } from '../src/ai/npc/LivingNpcEngine.js';
import { decideNpc } from '../src/ai/npc/NpcUtilityPlanner.js';
import { combatEffects } from '../src/combat/effects/EncounterConditions.js';
import { siteSubject } from '../src/world/placement/SiteSubjects.js';
import { CHUNK_SIZE_M } from '../src/world/MacroWorldGraph.js';
import { SpatialDomainId, SpatialWorld, SurfaceFlags } from '../src/physics/SpatialWorld.js';
import { SessionSnapshots } from '../src/save/slices/SessionSnapshots.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { connectAtomicWorld } from '../src/app/SessionServices.js';
import { requestFacility } from '../src/app/FacilityInputs.js';
import { hostSpec, itemSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { grid } from '../src/core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';
import {
  WORLD_SYSTEMS_VERSION,
  createWorldSystems,
  deriveExposure,
  validateWorldSystemsSnapshot,
} from '../src/app/WorldSystems.js';
import { createWorldSystemPorts, readEphemeralRows } from '../src/app/WorldSystemPorts.js';

const WORLD_ID = 'world_t18_systems_001';
const OTHER_WORLD_ID = 'world_t18_systems_other';

const keyOf = (kind, id, worldId = WORLD_ID) => subjectKey({ worldId, kind, id });
const portKeyOf = (hostId, portId, worldId = WORLD_ID) =>
  subjectKey({ worldId, kind: 'port', id: JSON.stringify([hostId, portId]) });

function close(actual, expected, eps = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} within ${eps} of ${expected}`);
}

function makeSocket(id, actionId, pos = { x: 0, y: 0, z: 0 }) {
  return {
    ...rackExample().rack.furnishingMeta.interactionSockets[0],
    id,
    actionId,
    approachLocal: { position: { ...pos }, yaw: Math.PI },
    contactLocal: { position: { ...pos }, yaw: Math.PI },
    exitLocal: { position: { ...pos }, yaw: Math.PI },
  };
}

function makePort(id, kind, extra = {}) {
  return { id, kind, socket: id, at: [0, 0, 0], ...extra };
}

function buildHearthEntry(burnMs = 600000, extra = {}) {
  const cells = grid(5, 6, 3, 0.25);
  cells.box(0, 0, 0, 4, 5, 2, 0x824638);
  cells.clearBox(2, 0, 1, 2, 5, 1);
  cells.clearBox(2, 0, 2, 2, 0, 2);
  const survey = {
    dimX: 5,
    dimY: 6,
    dimZ: 3,
    origin: [-0.625, 0, -0.375],
    cellM: 0.25,
    solid: (...p) => !!cells.isSolid(...p),
  };
  const passageCells = Array.from({ length: 6 }, (_, y) => [2, y, 1]);
  const flue = {
    id: 'main_flue',
    passageCells,
    inlet: passageCells[0],
    outlet: passageCells[5],
    minWidthM: 0.25,
  };
  const hearth = {
    portId: 'fire',
    flue,
    grid: survey,
    burnMs,
    fuel: { portId: 'bin', itemId: 'split_log', quantity: 1 },
    radiusM: 6,
    deltaC: 30,
    ...extra,
  };
  const entry = {
    id: 'test_hearth',
    buildVisual: () => buildCraftAssetHandle('test_hearth', cells),
    furnishingMeta: {
      interactionSockets: [makeSocket('fire', 'warm_hands_by_fire'), makeSocket('bin', 'carry_heavy_crate')],
    },
    atomicSpec: hostSpec(
      makePort('fire', 'light'),
      makePort('bin', 'fuel', { slots: 2, accepts: ['fuel'] })
    ),
  };
  return { entry, hearth };
}

function createHearthGameFixture(t, { climate01 = 0.25, weather = 'rain', wind = { x: 4, z: 0 } } = {}) {
  const inventoryService = new InventoryService();
  const economyLedger = new EconomyLedger();
  const productionService = new ProductionService({ inventoryService });
  const transactionCoordinator = new TransactionCoordinator({
    inventoryService,
    productionService,
    economyLedger,
  });
  const ctrl = new InteriorFurnishingAndFurnitureInteraction({ scene: new Scene() });
  const spatialWorld = new SpatialWorld();
  const worldClock = new WorldClock();
  const party = [
    { id: 'hero_1', hp: 20, floorId: 0, domainId: SpatialDomainId.OVERWORLD, position: new Vector3(0, 0, 1) },
    { id: 'ally_1', hp: 20, floorId: 0, domainId: SpatialDomainId.OVERWORLD, position: new Vector3(12, 0, 0) },
  ];
  inventoryService.ensureActor('hero_1', [{ id: 'split_log', quantity: 4 }]);
  inventoryService.ensureActor('ally_1', []);

  const logAsset = { id: 'log_asset', atomicSpec: itemSpec(['fuel']), buildVisual: () => ({ object3D: new Group() }) };
  const house = buildHearthEntry(600000, { radiusM: 6, deltaC: 30 });
  const emittedFacts = [];
  let factSink = (fact) => emittedFacts.push(fact);

  const state = { climate01, weather, wind };
  const atomic = {
    worldId: WORLD_ID,
    packs: [{ packId: 't18_pack', entries: [logAsset] }],
    items: [{ itemId: 'split_log', cardId: 'hardwood', packId: 't18_pack', assetId: 'log_asset' }],
    hasItem: (id) => id === 'split_log',
    authorize: () => true,
    canSeeFacility: () => true,
    transition: () => true,
    facilitiesFor: (host) => (host.entry === house.entry ? { hearths: [house.hearth] } : null),
    onFact: (fact) => {
      emittedFacts.push(fact);
      factSink(fact);
    },
  };

  const game = {
    activeWorldId: WORLD_ID,
    worldClock,
    spatialWorld,
    inventoryService,
    economyLedger,
    productionService,
    transactionCoordinator,
    unifiedWorld: { simMs: 0, tickId: 1, paused: () => worldClock.isPaused(), dispose() {} },
    combat: { inCombat: false },
    party,
    interiorFurnitureController: ctrl,
    macroGraph: {
      getMacroLandformDetailAt: () => ({ temperature: state.climate01 }),
    },
    _getActiveV18WeatherId: () => state.weather,
    wind: state.wind,
    worldPorts: { atomic, windAt: () => state.wind },
  };
  const atomicWorld = connectAtomicWorld(game, ctrl);
  const row = ctrl.placeFurnitureInstance({ instanceId: 'hearth_1', entry: house.entry, position: { x: 0, y: 0, z: 0 } });
  assert.equal(row.atomicError, null);

  t.after(async () => {
    game.atomicWorld?.dispose();
    await ctrl.dispose();
    spatialWorld.dispose?.();
    for (const svc of [transactionCoordinator, productionService, inventoryService, economyLedger]) {
      svc.dispose();
    }
  });

  const frameAt = (overrides = {}) => {
    const f = readFrame({
      worldId: WORLD_ID,
      authority: overrides.authority ?? 'host',
      clock: worldClock.asReadonly(),
      tick: overrides.tick ?? game.unifiedWorld.tickId,
      simMs: overrides.simMs ?? game.unifiedWorld.simMs,
      round: 0,
      paused: overrides.paused ?? worldClock.isPaused(),
    });
    assert.notEqual(f.ok, false, f.reason);
    return f;
  };

  const setFactSink = (fn) => {
    factSink = fn;
  };

  const lightHearth = () => {
    const dep = requestFacility(atomicWorld, party[0], {
      commandId: 'cmd_dep_log',
      hostId: 'hearth_1',
      portId: 'bin',
      verb: 'deposit',
      args: { itemId: 'split_log', quantity: 2 },
    });
    assert.equal(dep.ok, true, dep.reason);
    const lit = requestFacility(atomicWorld, party[0], {
      commandId: 'cmd_light_hearth',
      hostId: 'hearth_1',
      portId: 'fire',
      verb: 'light',
    });
    assert.equal(lit.ok, true, lit.reason);
  };

  return { game, atomicWorld, worldClock, spatialWorld, party, state, emittedFacts, frameAt, setFactSink, lightHearth };
}

function makeSimpleFrame(gameSec, overrides = {}) {
  return Object.freeze({
    worldId: WORLD_ID,
    authority: 'host',
    tick: overrides.tick ?? Math.floor(gameSec),
    gameSec,
    simMs: overrides.simMs ?? gameSec * 1000,
    round: 0,
    paused: overrides.paused ?? false,
    phase: 'noon',
    hour: 12,
    ...overrides,
  });
}

function makeMealFact({ eventId, actorId = 'hero_1', dishUid = 'inst_dish_0001', gameSec = 100, temperature = 'warm', commandId = 'eat_1', revision = 1 }) {
  const f = worldFact({
    eventId,
    type: 'meal.consumed',
    actorId,
    sourceKey: keyOf('item', dishUid),
    targetKey: keyOf('actor', actorId),
    gameSec,
    payload: { commandId, dishUid, recipeId: 'recipe_stew', remaining: 0, revision, returnItemId: null, tableId: null, temperature },
  });
  assert.notEqual(f.ok, false, f.reason);
  return f;
}

function makeSimpleSystems(overrides = {}) {
  const subjectMap = new Map(overrides.subjectMap ?? []);
  const neighborMap = new Map(overrides.neighborMap ?? []);
  const envMap = new Map(overrides.envMap ?? []);
  const calls = { subjects: 0, neighbors: 0, environment: 0, request: [], committed: [], cues: [] };
  const defaultEnv = sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, climate01: 0.6, hour: 12, weather: 'clear' });
  const sys = createWorldSystems({
    worldId: overrides.worldId ?? WORLD_ID,
    authority: overrides.authority ?? 'host',
    subjects: (k) => {
      calls.subjects += 1;
      return subjectMap.get(k) ?? null;
    },
    neighbors: (k) => {
      calls.neighbors += 1;
      return neighborMap.get(k) ?? [];
    },
    environment: (k) => {
      calls.environment += 1;
      return envMap.has(k) ? envMap.get(k) : defaultEnv;
    },
    request: overrides.request === undefined ? (intent) => {
      calls.request.push(intent);
      return { ok: true, id: intent.id };
    } : overrides.request,
    onCommitted: overrides.onCommitted === undefined ? (fact) => {
      calls.committed.push(fact);
    } : overrides.onCommitted,
    onCue: overrides.onCue,
    limits: overrides.limits,
    ephemeralRows: overrides.ephemeralRows,
    regionOf: overrides.regionOf,
    publicValueFields: overrides.publicValueFields,
    publicTags: overrides.publicTags,
  });
  return { sys, subjectMap, neighborMap, envMap, calls, defaultEnv };
}

test('reference exemplar: two hot dishes across a lit hearth, move one, eat one, replay receipt, extinguish hearth, exit and re-enter', (t) => {
  const fx = createHearthGameFixture(t, { climate01: 0.4, weather: 'rain', wind: { x: 4, z: 0 } });
  fx.lightHearth();
  // Advance to mid-afternoon so outdoor rain (~3 C) saturates steam while hearthside (~22 C) stays faint.
  const curHour = fx.worldClock.getHourOfDayFloat();
  const deltaTo14 = curHour <= 14 ? (14 - curHour) * 3600 : (38 - curHour) * 3600;
  fx.worldClock.advanceBy(Math.round(deltaTo14) + 100, 'exploration');
  fx.game.unifiedWorld.simMs = 1000;
  fx.game.unifiedWorld.tickId = 10;

  const startSec = fx.worldClock.getTotalGameSeconds();
  const warmStatus1 = startMealTemperature({ category: 'hearth_stew' }, startSec);
  const warmStatus2 = startMealTemperature({ category: 'hearth_stew' }, startSec);
  assert.ok(warmStatus1 && warmStatus2);

  // Two distinct hot dish instances flanking the lit hearth at (-1.2,0,0) and (+1.2,0,0).
  const items = new Map([
    ['inst_dish_0001', { id: 'inst_dish_0001', position: { x: -1.2, y: 0, z: 0 }, domainId: 0, floorId: 0, tags: ['food'], thermalStatus: warmStatus1 }],
    ['inst_dish_0002', { id: 'inst_dish_0002', position: { x: 1.2, y: 0, z: 0 }, domainId: 0, floorId: 0, tags: ['food'], thermalStatus: warmStatus2 }],
  ]);

  const ports = createWorldSystemPorts(fx.game, { items });
  assert.deepEqual(Object.keys(ports).sort(), ['environment', 'neighbors', 'request', 'subjects']);

  const committed = [];
  const systems = createWorldSystems({
    worldId: WORLD_ID,
    authority: 'host',
    ...ports,
    onCommitted: (fact) => committed.push(fact),
    ephemeralRows: (k, s, f) => readEphemeralRows(fx.game, k, s, f, { items }),
  });
  fx.setFactSink((fact) => systems.accept(fact));

  const dish1Key = keyOf('item', 'inst_dish_0001');
  const dish2Key = keyOf('item', 'inst_dish_0002');
  const heroKey = keyOf('actor', 'hero_1');
  const allyKey = keyOf('actor', 'ally_1');
  const hearthPortKey = portKeyOf('hearth_1', 'fire');

  const env1Near = ports.environment(dish1Key);
  const env2Near = ports.environment(dish2Key);
  assert.ok(env1Near.heatC > 10 && env2Near.heatC > 10);
  close(env1Near.ambientC, env2Near.ambientC);

  // Move dish_1 outdoors (same instanceId!) far from the hearth; move hero beside ally in cold rain.
  items.get('inst_dish_0001').position = { x: 12, y: 0, z: 0 };
  fx.party[0].position.set(12, 0, 0.5);

  const env1Far = ports.environment(dish1Key);
  assert.equal(env1Far.heatC, 0);
  assert.ok(env1Far.ambientC < env2Near.ambientC - 10);

  const f1 = fx.frameAt();
  const steam1Far = projectMealTemperature(systems.inspect(dish1Key, f1), env1Far.ambientC);
  const steam2Near = projectMealTemperature(systems.inspect(dish2Key, f1), env2Near.ambientC);
  assert.ok(steam1Far.intensity > steam2Near.intensity);

  // Baseline cold exposure in cold rain before eating.
  const heroBefore = systems.inspect(heroKey, f1);
  const allyBefore = systems.inspect(allyKey, f1);
  assert.ok(heroBefore.values.coldExposure > 0.5);
  close(heroBefore.values.coldExposure, allyBefore.values.coldExposure);

  // Eat one serving of dish_1 via real ServingTransfer + MealEffects.
  const binding = { version: 1, foodItemId: 'hot_stew', recipeId: 'recipe_stew', portions: 2 };
  const servingState = { dishUid: 'inst_dish_0001', remaining: 2, revision: 0, tableId: 'tbl_1', commands: [], receipts: new Map(), binding };
  const eatCmd = { actorId: 'hero_1', commandId: 'cmd_eat_1', dishUid: 'inst_dish_0001', expectedRevision: 0 };
  let capturedMealFact = null;
  let debitCount = 0;
  const makeCtx = () => ({
    frame: f1,
    food: ports.subjects(dish1Key),
    actor: ports.subjects(heroKey),
    actorId: 'hero_1',
    status: warmStatus1,
  });

  const serve1 = commitServing({
    binding,
    command: eatCmd,
    state: servingState,
    transact: () => {
      debitCount += 1;
      return { ok: true, receipt: recordServing(servingState, eatCmd, servingState.receipts), idempotentReplay: false };
    },
    onFact: (fact) => {
      capturedMealFact = fact;
      const acc = systems.accept(fact);
      assert.equal(acc.ok, true);
      assert.equal(acc.accepted, true);
    },
    factContext: makeCtx,
  });
  assert.equal(serve1.ok, true);
  assert.equal(debitCount, 1);
  assert.ok(capturedMealFact);

  const step1 = systems.advance(f1);
  assert.equal(step1.ok, true);
  assert.deepEqual(step1.settled, [capturedMealFact.eventId]);
  assert.equal(committed.length, 1);

  const heroAfter = systems.inspect(heroKey, f1);
  const allyAfter = systems.inspect(allyKey, f1);
  close(heroAfter.values.coldExposure, heroBefore.values.coldExposure * 0.5);
  close(allyAfter.values.coldExposure, allyBefore.values.coldExposure);
  assert.ok(heroAfter.tags.includes('warmth'));
  assert.ok(!allyAfter.tags.includes('warmth'));

  // Food thermal rows are ephemeral only, never persisted in snapshot().rows.
  const snapMid = systems.snapshot();
  assert.ok(snapMid.rows.every((r) => !r.effectId.startsWith('food.')));
  assert.equal(snapMid.rows.length, 1);
  assert.equal(snapMid.rows[0].effectId, 'actor.warmth');
  const warmthExpiry = snapMid.rows[0].expiresAt;

  // Replay exact serving command (ServingTransfer returns replay; servingFact rejects; systems deduplicates).
  const serveReplay = commitServing({
    binding,
    command: eatCmd,
    state: servingState,
    transact: () => {
      debitCount += 1;
      return { ok: true, receipt: serve1.receipt, idempotentReplay: false };
    },
    onFact: () => assert.fail('onFact must not fire on replay'),
    factContext: makeCtx,
  });
  assert.equal(serveReplay.idempotentReplay, true);
  assert.equal(debitCount, 1);
  assert.equal(servingFact(serveReplay, makeCtx()).reason, 'idempotent_replay');

  const dupAccept = systems.accept(capturedMealFact);
  assert.equal(dupAccept.ok, true);
  assert.equal(dupAccept.duplicate, true);
  assert.equal(dupAccept.accepted, false);

  const tamperedFact = worldFact({
    ...capturedMealFact,
    payload: { ...capturedMealFact.payload, temperature: 'chilled' },
  });
  assert.equal(systems.accept(tamperedFact).reason, 'conflicting_fact');

  // Extinguish hearth via rain contact: step2 queues intent, step3 dispatches request(intent).
  const rainFact = worldFact({
    eventId: 'contact_rain_hearth_1',
    type: 'contact.water',
    actorId: null,
    sourceKey: keyOf('environment', 'rain'),
    targetKey: hearthPortKey,
    gameSec: f1.gameSec,
    payload: { rain: true, source: 'rain', intensity: 0.9, spread: false },
  });
  assert.equal(systems.accept(rainFact).ok, true);

  fx.game.unifiedWorld.tickId = 11;
  fx.game.unifiedWorld.simMs = 1050;
  const step2 = systems.advance(fx.frameAt());
  assert.equal(step2.ok, true);
  assert.equal(step2.dispatchedIntents.length, 0);
  assert.equal(step2.queuedIntents.length, 1);
  assert.equal(step2.queuedIntents[0].verb, 'extinguish');
  // Hearth is STILL lit during step2 (intent deferred until next step).
  assert.ok(ports.environment(dish2Key).heatC > 10);

  fx.game.unifiedWorld.tickId = 12;
  fx.game.unifiedWorld.simMs = 1100;
  const step3 = systems.advance(fx.frameAt());
  assert.equal(step3.ok, true);
  assert.equal(step3.dispatchedIntents.length, 1);
  assert.equal(step3.dispatchedIntents[0].result.ok, true);

  // Environment at dish_2 drops immediately (flame -> embers, half heat) and cools to 0 after one burn unit.
  const env2After = ports.environment(dish2Key);
  close(env2After.heatC, env2Near.heatC * 0.5, 1e-4);
  assert.ok(env2After.ambientC < env2Near.ambientC - 8);
  const steam2After = projectMealTemperature(systems.inspect(dish2Key, fx.frameAt()), env2After.ambientC);
  assert.ok(steam2After.intensity > steam2Near.intensity);

  // Once embers finish cooling (burnMs = 600000), hearth heatC reaches 0.
  fx.game.unifiedWorld.simMs += 600000;
  const env2Cold = ports.environment(dish2Key);
  assert.equal(env2Cold.heatC, 0);
  close(env2Cold.ambientC, env1Far.ambientC);

  // Exit and re-enter: snapshot -> dispose -> restore -> replay gives zero duplicate effects.
  const saved = JSON.parse(JSON.stringify(systems.snapshot()));
  systems.dispose();
  assert.equal(systems.disposed, true);
  assert.equal(systems.accept(capturedMealFact).reason, 'disposed');
  assert.equal(systems.advance(fx.frameAt()).reason, 'disposed');
  assert.equal(systems.inspect(heroKey, fx.frameAt()).reason, 'disposed');
  assert.equal(systems.view([heroKey]).reason, 'disposed');
  assert.equal(systems.snapshot().reason, 'disposed');
  assert.equal(systems.prepare(saved).reason, 'disposed');

  const committed2 = [];
  const systems2 = createWorldSystems({
    worldId: WORLD_ID,
    authority: 'host',
    ...ports,
    onCommitted: (fact) => committed2.push(fact),
  });
  const tx = systems2.prepare(saved);
  assert.equal(tx.ok, true);
  assert.equal(tx.apply().ok, true);

  assert.equal(systems2.accept(capturedMealFact).duplicate, true);
  fx.game.unifiedWorld.tickId = 13;
  fx.game.unifiedWorld.simMs += 50;
  const step4 = systems2.advance(fx.frameAt());
  assert.equal(step4.idle, true);
  assert.equal(committed2.length, 0);
  const restoredHero = systems2.inspect(heroKey, fx.frameAt());
  assert.equal(restoredHero.active[0].expiresAt, warmthExpiry);
  close(restoredHero.values.coldExposure, heroBefore.values.coldExposure * 0.5);
});

test('empty frames never scan the world and sparse expiry fires only due rows on long jumps', () => {
  const { sys, subjectMap, calls } = makeSimpleSystems({ limits: { maxPending: 600 } });
  const earlyActor = keyOf('actor', 'a_early');
  subjectMap.set(earlyActor, subject({ worldId: WORLD_ID, kind: 'actor', id: 'a_early', tags: ['actor'], values: {} }));
  const earlyFact = makeMealFact({ eventId: 'm_early', actorId: 'a_early', dishUid: 'd_early', gameSec: 10 });
  assert.equal(sys.accept(earlyFact).ok, true);

  for (let i = 0; i < 400; i += 1) {
    const id = `a_${i}`;
    subjectMap.set(keyOf('actor', id), subject({ worldId: WORLD_ID, kind: 'actor', id, tags: ['actor'], values: {} }));
    const f = makeMealFact({ eventId: `m_${i}`, actorId: id, dishUid: `d_${i}`, gameSec: 500 });
    assert.equal(sys.accept(f).ok, true);
  }

  // Settle at t = 500: earlyFact expires at 1210, 400 others expire at 1700.
  const s0 = sys.advance(makeSimpleFrame(500));
  assert.equal(s0.ok, true);
  assert.equal(s0.settled.length, 401);
  const revAfterSettle = sys.revision;

  calls.subjects = 0;
  calls.neighbors = 0;
  calls.environment = 0;

  // Empty frames between 500 and 1209 do zero port calls and keep revision unchanged.
  for (const tSec of [500, 600, 900, 1209]) {
    const res = sys.advance(makeSimpleFrame(tSec));
    assert.equal(res.ok, true);
    assert.equal(res.idle, true);
    assert.equal(sys.revision, revAfterSettle);
  }
  assert.equal(calls.subjects, 0);
  assert.equal(calls.neighbors, 0);
  assert.equal(calls.environment, 0);

  // At t = 1210 only a_early expires; still zero world scans.
  const s1 = sys.advance(makeSimpleFrame(1210));
  assert.equal(s1.idle, false);
  assert.equal(s1.expired.length, 1);
  assert.equal(s1.expired[0].targetKey, earlyActor);
  assert.equal(calls.subjects, 0);

  // Long jump across a full day (86400s): 400 rows expire at once, crossedPhases is exact (8 phases/day).
  const s2 = sys.advance(makeSimpleFrame(1210 + 86400));
  assert.equal(s2.expired.length, 400);
  assert.equal(s2.crossedPhases, 8);
  assert.equal(sys.snapshot().rows.length, 0);
  assert.equal(calls.subjects, 0);
});

test('out-of-order contacts keep extinguish-over-ignite priority, future facts wait, and watermarks compact safely', () => {
  const woodKey = keyOf('cell', 'wood_1');
  const woodSubj = subject({ worldId: WORLD_ID, kind: 'cell', id: 'wood_1', tags: ['dry_wood'], values: {} });
  const heat = worldFact({
    eventId: 'ev_heat',
    type: 'contact.heat',
    actorId: null,
    sourceKey: keyOf('environment', 'spark'),
    targetKey: woodKey,
    gameSec: 50,
    payload: { tempC: 300, spread: false },
  });
  const water = worldFact({
    eventId: 'ev_water',
    type: 'contact.water',
    actorId: null,
    sourceKey: keyOf('environment', 'splash'),
    targetKey: woodKey,
    gameSec: 50,
    payload: { intensity: 1, spread: false },
  });

  const a = makeSimpleSystems({ subjectMap: [[woodKey, woodSubj]] });
  const b = makeSimpleSystems({ subjectMap: [[woodKey, woodSubj]] });
  a.sys.accept(heat);
  a.sys.accept(water);
  b.sys.accept(water);
  b.sys.accept(heat);

  a.sys.advance(makeSimpleFrame(50));
  b.sys.advance(makeSimpleFrame(50));
  assert.deepEqual(a.sys.snapshot().rows, b.sys.snapshot().rows);
  assert.deepEqual(a.sys.snapshot().rows.map((r) => r.effectId), ['surface.wet']);

  // Future-dated fact remains pending until frame.gameSec reaches it.
  const futureFact = makeMealFact({ eventId: 'ev_future', gameSec: 500 });
  assert.equal(a.sys.accept(futureFact).ok, true);
  assert.equal(a.sys.advance(makeSimpleFrame(100)).pendingCount, 1);
  const settledFuture = a.sys.advance(makeSimpleFrame(500));
  assert.deepEqual(settledFuture.settled, ['ev_future']);
  assert.equal(settledFuture.pendingCount, 0);

  // Sequenced out-of-order watermark collapse and compaction (maxReceipts = 2).
  const w = makeSimpleSystems({ limits: { maxReceipts: 2, maxExceptions: 2 } });
  const seqFact = (seq, id = `s_${seq}`, gameSec = 10 + seq) =>
    worldFact({
      eventId: id,
      type: 'facility.changed',
      actorId: 'hero_1',
      sourceKey: keyOf('actor', 'hero_1'),
      targetKey: portKeyOf('h1', 'p1'),
      gameSec,
      payload: { streamId: 'stream_a', sequence: seq, portId: 'p1', verb: 'open' },
    });

  w.sys.accept(seqFact(1));
  w.sys.accept(seqFact(4));
  w.sys.advance(makeSimpleFrame(20));
  assert.equal(w.sys.snapshot().watermarks.stream_a.contiguousSeq, 1);
  assert.deepEqual(w.sys.snapshot().watermarks.stream_a.ahead, [4]);

  w.sys.accept(seqFact(3));
  w.sys.accept(seqFact(2));
  w.sys.advance(makeSimpleFrame(25));
  const wm4 = w.sys.snapshot().watermarks.stream_a;
  assert.equal(wm4.contiguousSeq, 4);
  assert.deepEqual(wm4.ahead, []);
  assert.equal(wm4.compactedSeq, 2);
  assert.equal(w.sys.snapshot().receipts.length, 2);

  // Replaying compacted seq 1 is blocked as duplicate; conflicting uncompacted seq 4 is rejected.
  assert.equal(w.sys.accept(seqFact(1)).duplicate, true);
  assert.equal(w.sys.accept(seqFact(4, 's_4_other')).reason, 'sequence_conflict');

  // Unsequenced receipts are never evicted; ledger refuses instead of dropping old IDs.
  const u1 = makeMealFact({ eventId: 'u_1', gameSec: 30 });
  const u2 = makeMealFact({ eventId: 'u_2', gameSec: 31 });
  const u3 = makeMealFact({ eventId: 'u_3', gameSec: 32 });
  assert.equal(w.sys.accept(u1).ok, true);
  assert.equal(w.sys.accept(u2).ok, true);
  assert.equal(w.sys.accept(u3).reason, 'receipt_ledger_full');
  assert.equal(w.sys.accept(u1).duplicate, true);
});

test('contact propagation truncation, cycles, unloaded targets, and pending queue bounds', () => {
  const keys = Array.from({ length: 6 }, (_, i) => keyOf('cell', `c_${i}`));
  const subjectMap = new Map();
  const neighborMap = new Map();
  for (let i = 0; i < 6; i += 1) {
    subjectMap.set(keys[i], subject({ worldId: WORLD_ID, kind: 'cell', id: `c_${i}`, tags: ['dry_wood'], values: {} }));
    const nbrs = [];
    if (i > 0) nbrs.push(keys[i - 1]);
    if (i < 5) nbrs.push(keys[i + 1]);
    nbrs.push(keyOf('cell', 'unloaded_cell'));
    neighborMap.set(keys[i], nbrs);
  }
  const { sys } = makeSimpleSystems({
    subjectMap,
    neighborMap,
    limits: { maxDepth: 2, maxVisits: 2, maxPending: 2 },
  });
  const spark = worldFact({
    eventId: 'spark_chain',
    type: 'contact.heat',
    actorId: null,
    sourceKey: keyOf('environment', 'torch'),
    targetKey: keys[0],
    gameSec: 10,
    payload: { tempC: 300 },
  });
  assert.equal(sys.accept(spark).ok, true);
  const res = sys.advance(makeSimpleFrame(10));
  assert.equal(res.truncated, true);
  assert.deepEqual(res.truncatedEvents, ['spark_chain']);
  assert.equal(sys.snapshot().rows.length, 2);

  // Pending queue bound rejects new facts while allowing duplicates.
  const m1 = makeMealFact({ eventId: 'p1', gameSec: 20 });
  const m2 = makeMealFact({ eventId: 'p2', gameSec: 21 });
  const m3 = makeMealFact({ eventId: 'p3', gameSec: 22 });
  assert.equal(sys.accept(m1).ok, true);
  assert.equal(sys.accept(m2).ok, true);
  assert.equal(sys.accept(m3).reason, 'pending_queue_full');
  assert.equal(sys.accept(m1).duplicate, true);
});

test('guest authority, paused frames, clock regressions, and cross-world facts are rejected without mutation', () => {
  const actorKey = keyOf('actor', 'hero_1');
  const actorSubj = subject({ worldId: WORLD_ID, kind: 'actor', id: 'hero_1', tags: ['actor'], values: {} });

  const guest = makeSimpleSystems({ authority: 'guest', subjectMap: [[actorKey, actorSubj]] });
  const meal = makeMealFact({ eventId: 'g_1', gameSec: 10 });
  assert.equal(guest.sys.accept(meal).reason, 'guest_read_only');
  assert.equal(guest.sys.advance(makeSimpleFrame(10, { authority: 'guest' })).reason, 'guest_read_only');
  assert.equal(guest.sys.prepare(guest.sys.snapshot()).reason, 'guest_read_only');
  assert.equal(guest.sys.inspect(actorKey, makeSimpleFrame(10)).key, actorKey);
  assert.equal(guest.sys.view([actorKey]).subjects.length, 1);

  const host = makeSimpleSystems({ authority: 'host', subjectMap: [[actorKey, actorSubj]] });
  assert.equal(host.sys.accept(meal).ok, true);
  const revBefore = host.sys.revision;
  assert.equal(host.sys.advance(makeSimpleFrame(10, { paused: true })).reason, 'paused');
  assert.equal(host.sys.advance(makeSimpleFrame(10, { authority: 'guest' })).reason, 'guest_read_only');
  assert.equal(host.sys.advance(makeSimpleFrame(10, { authority: 'solo' })).reason, 'authority_mismatch');
  assert.equal(host.sys.advance(makeSimpleFrame(10, { worldId: OTHER_WORLD_ID })).reason, 'cross_world_identity');
  assert.equal(host.sys.revision, revBefore);
  assert.equal(host.sys.snapshot().pending.length, 1);

  assert.equal(host.sys.advance(makeSimpleFrame(10, { tick: 5, simMs: 500 })).ok, true);
  assert.equal(host.sys.advance(makeSimpleFrame(9, { tick: 6, simMs: 600 })).reason, 'clock_regression');
  assert.equal(host.sys.advance(makeSimpleFrame(10, { tick: 4, simMs: 600 })).reason, 'tick_regression');
  assert.equal(host.sys.advance(makeSimpleFrame(10, { tick: 5, simMs: 499 })).reason, 'sim_ms_regression');

  const crossFact = worldFact({
    eventId: 'cross_1',
    type: 'facility.changed',
    actorId: 'hero_1',
    sourceKey: keyOf('actor', 'hero_1', OTHER_WORLD_ID),
    targetKey: null,
    gameSec: 12,
    payload: {},
  });
  assert.equal(host.sys.accept(crossFact).reason, 'cross_world_identity');
});

test('onCommitted failure retains credential for retry across save/load without re-running request; onCue failure is isolated', () => {
  const actorKey = keyOf('actor', 'hero_1');
  const woodKey = keyOf('cell', 'w_1');
  const subjectMap = new Map([
    [actorKey, subject({ worldId: WORLD_ID, kind: 'actor', id: 'hero_1', tags: ['actor'], values: {} })],
    [woodKey, subject({ worldId: WORLD_ID, kind: 'cell', id: 'w_1', tags: ['dry_wood'], values: {} })],
  ]);

  let mode = 'throw';
  const received = [];
  const { sys, calls } = makeSimpleSystems({
    subjectMap,
    onCommitted: (fact) => {
      received.push(fact.eventId);
      if (mode === 'throw') throw new Error('quest_db_offline');
      if (mode === 'reject') return { ok: false, reason: 'ledger_busy' };
      if (mode === 'async') return Promise.resolve({ ok: true });
      return { ok: true };
    },
    onCue: () => {
      throw new Error('vfx_crash');
    },
  });

  const gather = worldFact({
    eventId: 'resource.gathered:["rcpt_1","gather","site_1",0]',
    type: 'resource.gathered',
    actorId: 'hero_1',
    sourceKey: keyOf('site', JSON.stringify([2, 0, 0, 'outer/0/0', 'site_1'])),
    targetKey: actorKey,
    gameSec: 20,
    payload: { siteId: 'site_1', itemId: 'sweet_forest_berry', quantity: 1, credited: true },
  });
  const ignite = worldFact({
    eventId: 'ev_ignite',
    type: 'contact.heat',
    actorId: null,
    sourceKey: keyOf('environment', 'spark'),
    targetKey: woodKey,
    gameSec: 20,
    payload: { tempC: 300, spread: false },
  });

  assert.equal(sys.accept(gather).ok, true);
  assert.equal(sys.accept(ignite).ok, true);

  const s1 = sys.advance(makeSimpleFrame(20));
  assert.equal(s1.ok, true);
  assert.equal(s1.settled.length, 2);
  assert.equal(s1.failedCommitted.length, 2);
  assert.equal(s1.failedCommitted[0].reason, 'quest_db_offline');
  assert.equal(calls.request.length, 0);
  // Display callback threw, yet burning row stayed committed.
  assert.equal(sys.lastCueError, 'vfx_crash');
  assert.equal(sys.snapshot().rows[0].effectId, 'surface.burning');

  // Re-accepting the same gather fact is a duplicate (no double credit).
  assert.equal(sys.accept(gather).duplicate, true);

  // Explicit { ok: false } rejection and Promise return both retain the credential for retry.
  mode = 'reject';
  const s2 = sys.advance(makeSimpleFrame(21));
  assert.equal(s2.pendingCommittedCount, 2);
  assert.equal(s2.failedCommitted[0].reason, 'ledger_busy');

  mode = 'async';
  const s3 = sys.advance(makeSimpleFrame(22));
  assert.equal(s3.pendingCommittedCount, 2);
  assert.equal(s3.failedCommitted[0].reason, 'async_consumer_unsupported');

  // Save/load preserves pendingCommitted and retries with the exact same fact credential.
  const saved = JSON.parse(JSON.stringify(sys.snapshot()));
  assert.equal(saved.pendingCommitted.length, 2);
  const deliveredAfterRestore = [];
  const restored = makeSimpleSystems({
    subjectMap,
    onCommitted: (fact) => {
      deliveredAfterRestore.push(fact);
      return { ok: true };
    },
  });
  assert.equal(restored.sys.prepare(saved).apply().ok, true);
  const s4 = restored.sys.advance(makeSimpleFrame(23));
  assert.equal(s4.pendingCommittedCount, 0);
  assert.equal(deliveredAfterRestore.length, 2);
  assert.ok(deliveredAfterRestore.some((f) => f.eventId === gather.eventId));
  assert.equal(restored.sys.advance(makeSimpleFrame(24)).idle, true);
  assert.equal(deliveredAfterRestore.length, 2);
});

test('snapshot, prepare rollback with SessionSnapshots, region index, and tamper rejections', () => {
  const siteId = JSON.stringify([2, 0, 0, 'outer/0/0', 'site_marsh_1']);
  const siteKey = keyOf('site', siteId);
  const siteSubj = siteSubject(
    { siteId: 'site_marsh_1', regionId: 'outer/0/0', domainId: 0, floorId: 0, generatorVersion: 2, use: 'forage', species: 'reed', edible: false },
    { worldId: WORLD_ID, bound: true, stage: 'ready', simMs: 0 }
  );
  assert.equal(siteSubj.key, siteKey);

  const { sys } = makeSimpleSystems({ subjectMap: [[siteKey, siteSubj]] });
  const wetSite = worldFact({
    eventId: 'ev_wet_site',
    type: 'contact.water',
    actorId: null,
    sourceKey: keyOf('environment', 'rain'),
    targetKey: siteKey,
    gameSec: 10,
    payload: { durationSec: 30, spread: false },
  });
  sys.accept(wetSite);
  sys.advance(makeSimpleFrame(10));

  const snap = sys.snapshot();
  assert.equal(snap.version, WORLD_SYSTEMS_VERSION);
  const expectedRegionKey = JSON.stringify([WORLD_ID, 0, 0, 'outer/0/0']);
  assert.deepEqual(snap.regions[expectedRegionKey], [siteKey]);
  assert.equal(validateWorldSystemsSnapshot(snap, { worldId: WORLD_ID }).ok, true);

  // Region entry vanishes once the site row expires.
  sys.advance(makeSimpleFrame(40));
  assert.deepEqual(sys.snapshot().regions, {});

  // SessionSnapshots rolls back WorldSystems when a downstream slice fails.
  const target = makeSimpleSystems({ subjectMap: [[siteKey, siteSubj]] });
  const initialSnap = target.sys.snapshot();
  const ss = new SessionSnapshots({
    plan: [
      {
        key: 'extensions.tier0Services.worldSystems',
        aliases: ['tier0Services.worldSystems'],
        version: 1,
        read: () => target.sys.snapshot(),
        prepare: (value) => target.sys.prepare(value),
      },
      {
        key: 'extensions.tier0Services.failingSlice',
        aliases: ['tier0Services.failingSlice'],
        version: 1,
        read: () => null,
        prepare: () => ({
          apply() {
            throw new Error('downstream_boom');
          },
          rollback() {},
        }),
      },
    ],
    migrate: (envelope) => ({ ok: true, envelope }),
  });

  const failedRestore = ss.restore(
    { tier0Services: { worldSystems: snap, failingSlice: { ok: true } } },
    {}
  );
  assert.equal(failedRestore.ok, false);
  assert.deepEqual(target.sys.snapshot(), initialSnap);

  // Stale prepare rejected and rollback is a safe no-op.
  const staleTx = target.sys.prepare(snap);
  target.sys.accept(makeMealFact({ eventId: 'interleave', gameSec: 50 }));
  assert.equal(staleTx.apply().reason, 'stale_prepare');
  assert.equal(staleTx.rollback().ok, true);

  // Tampered snapshots rejected.
  const clone = (fn) => {
    const copy = JSON.parse(JSON.stringify(snap));
    fn(copy);
    return target.sys.prepare(copy);
  };
  assert.equal(clone((s) => { s.version = 2; }).reason, 'unsupported_version');
  assert.equal(clone((s) => { s.worldId = OTHER_WORLD_ID; }).reason, 'cross_world_identity');
  assert.equal(clone((s) => { s.revision = -1; }).reason, 'invalid_revision');
  assert.equal(clone((s) => { s.extra = 1; }).reason, 'unknown_field');
  assert.equal(clone((s) => { delete s.regions; }).reason, 'missing_field');
  assert.equal(clone((s) => { s.clock.gameSec = Number.NaN; }).reason, 'invalid_clock');
  assert.equal(clone((s) => {
    s.rows.push({ targetKey: keyOf('item', 'd1'), effectId: 'food.warm', sourceKey: keyOf('item', 'd1'), stacks: 1, expiresAt: 100 });
  }).reason, 'ephemeral_effect_not_persistable');
  assert.equal(clone((s) => {
    s.rows.push({ targetKey: keyOf('actor', 'hero_1'), effectId: 'combat.burning', sourceKey: keyOf('actor', 'hero_1'), stacks: 1, expiresAt: null });
  }).reason, 'ephemeral_effect_not_persistable');
  assert.equal(clone((s) => {
    s.watermarks.bad = { contiguousSeq: 5, compactedSeq: 0, ahead: [], lastGameSec: 10 };
  }).reason, 'invalid_watermarks');
  assert.equal(clone((s) => {
    s.watermarks.bad = { contiguousSeq: 2, compactedSeq: 2, ahead: [3], lastGameSec: 10 };
  }).reason, 'invalid_watermarks');
  assert.equal(clone((s) => {
    s.regions[expectedRegionKey] = [keyOf('cell', 'not_in_rows')];
  }).reason, 'invalid_regions');
  const withGetter = JSON.parse(JSON.stringify(snap));
  Object.defineProperty(withGetter, 'revision', { enumerable: true, get: () => 0 });
  assert.equal(target.sys.prepare(withGetter).reason, 'accessor_property');
  const withProto = JSON.parse(`{"__proto__":{"polluted":true}}`);
  assert.equal(target.sys.prepare(withProto).reason, 'dangerous_property');
});

test('view(keys) enforces privacy fence, omits hidden/unloaded subjects, and sorts deterministically', () => {
  const kA = keyOf('actor', 'alpha');
  const kB = keyOf('actor', 'beta_hidden');
  const kC = keyOf('actor', 'gamma_invisible');
  const kD = keyOf('actor', 'delta_stealth');
  const kMissing = keyOf('actor', 'missing');
  const subjectMap = new Map([
    [kA, subject({
      worldId: WORLD_ID,
      kind: 'actor',
      id: 'alpha',
      tags: ['actor', 'party', 'secret_role'],
      values: { intelligence: 18, boldness: 0.9, secretLuck: 0.99, coldExposure: 0 },
    })],
    [kB, subject({ worldId: WORLD_ID, kind: 'actor', id: 'beta_hidden', tags: ['actor', 'hidden'], values: {} })],
    [kC, subject({ worldId: WORLD_ID, kind: 'actor', id: 'gamma_invisible', tags: ['actor'], values: { visible: 0 } })],
    [kD, subject({ worldId: WORLD_ID, kind: 'actor', id: 'delta_stealth', tags: ['actor', 'stealth'], values: {} })],
  ]);
  const coldEnv = sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, climate01: 0.2, hour: 12, weather: 'rain' });
  const { sys } = makeSimpleSystems({ subjectMap, envMap: [[kA, coldEnv]] });

  sys.accept(makeMealFact({ eventId: 'v_meal', actorId: 'alpha', gameSec: 10 }));
  sys.advance(makeSimpleFrame(10));

  const v = sys.view([kMissing, kD, kC, kA, kB, kA]);
  assert.equal(v.version, 1);
  assert.equal(v.worldId, WORLD_ID);
  assert.equal(v.subjects.length, 1);
  assert.deepEqual(Object.keys(v.subjects[0]).sort(), ['key', 'tags', 'values']);
  assert.equal(v.subjects[0].key, kA);
  assert.deepEqual(v.subjects[0].tags, ['warmth']);
  assert.equal(Object.prototype.hasOwnProperty.call(v.subjects[0].values, 'intelligence'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(v.subjects[0].values, 'secretLuck'), false);
  assert.ok(v.subjects[0].values.coldExposure > 0);
  assert.equal(sys.view([keyOf('actor', 'x', OTHER_WORLD_ID)]).reason, 'cross_world_identity');
});

test('cold rain exposure (C + B) drives real LivingNpcEngine movement decision and DecisionPolicy choice', () => {
  const npcId = 'npc_baker';
  const npcKey = keyOf('actor', npcId);
  const npcSubj = subject({ worldId: WORLD_ID, kind: 'actor', id: npcId, tags: ['actor', 'diurnal'], values: {} });

  // Cool rain under partial eave: rain01 ~ 0.24 (< 0.35), coldExposure ~ 0.54 (>= 0.5).
  const coolRainEnv = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.4,
    hour: 14,
    weather: 'rain',
    shelter: 0.72,
    wind: { x: 4, z: 0 },
  });
  assert.ok(coolRainEnv.rain01 < 0.35);
  assert.ok(deriveExposure(coolRainEnv).coldExposure >= 0.5);

  const { sys, envMap } = makeSimpleSystems({ subjectMap: [[npcKey, npcSubj]], envMap: [[npcKey, coolRainEnv]] });
  let currentWorldFrame = makeSimpleFrame(100, { tick: 1 });
  const shelterAnchor = { id: 'hearth_shelter', pos: { x: 10, y: 0, z: 10 } };
  const stallAnchor = { id: 'market_stall', pos: { x: 0, y: 0, z: 0 } };

  const engine = new LivingNpcEngine({
    worldId: WORLD_ID,
    registry: [{
      actorId: npcId,
      name: 'Baker Lin',
      controller: 'npc_ai',
      homeSlotId: 'hearth_shelter',
      stats: { intelligence: 10, courage: 0.5 },
      currentSchedule: { locationSlotId: 'market_stall', isWorking: true, availableForInteraction: true },
    }],
    planner: {
      contextFor: () => {
        const info = sys.inspect(npcKey, currentWorldFrame);
        return {
          self: info.subject,
          environment: info.environment,
          shelter: { id: 'hearth_shelter' },
          trade: true,
          anchors: [shelterAnchor, stallAnchor],
          currentAnchorId: 'market_stall',
        };
      },
    },
  });

  const npcFrame = (tick, gameSeconds) => ({
    tick,
    simMs: gameSeconds * 1000,
    dtMs: 100,
    gameSeconds,
    revision: tick,
    weather: 'clear',
    date: { day: 0, dayOfSeason: 1, season: 'spring', year: 1, hour: 14, minute: 0, second: 0, secondOfDay: 50400, phase: 'afternoon' },
    interval: null,
  });

  // Before warm meal: coldExposure >= 0.5 causes NPC to walk to shelter.
  const d1 = engine.step(npcFrame(1, 100));
  assert.equal(d1.length, 1);
  assert.equal(d1[0].kind, 'move');
  assert.equal(d1[0].anchorId, 'hearth_shelter');
  assert.deepEqual(d1[0].destination, { x: 10, y: 0, z: 10 });

  // Eating a warm meal halves coldExposure below 0.5 -> NPC stays at stall to trade.
  sys.accept(makeMealFact({ eventId: 'npc_eat', actorId: npcId, dishUid: 'inst_soup_9', gameSec: 100 }));
  currentWorldFrame = makeSimpleFrame(101, { tick: 2 });
  sys.advance(currentWorldFrame);
  assert.ok(sys.inspect(npcKey, currentWorldFrame).values.coldExposure < 0.5);

  const d2 = engine.step(npcFrame(2, 101));
  assert.equal(d2[0].kind, 'interact');
  assert.equal(d2[0].clip, 'trade');

  // After warmth expires (t = 1300): NPC moves back to shelter.
  currentWorldFrame = makeSimpleFrame(1300, { tick: 3 });
  sys.advance(currentWorldFrame);
  assert.ok(sys.inspect(npcKey, currentWorldFrame).values.coldExposure >= 0.5);
  const d3 = engine.step(npcFrame(3, 1300));
  assert.equal(d3[0].kind, 'move');
  assert.equal(d3[0].anchorId, 'hearth_shelter');

  // Also verify DecisionPolicy.chooseIntent directly in open cold rain with decideNpc-compatible subject.
  const openRain = sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, climate01: 0.25, hour: 14, weather: 'rain', shelter: 0, wind: { x: 4, z: 0 } });
  envMap.set(npcKey, openRain);
  const candidates = [
    { id: 'work', verb: 'routine', targetKey: null, score: 10, features: {} },
    { id: 'warm', verb: 'warm_up', targetKey: null, score: 5.5, features: { shelter: 1, warmth: 1 } },
  ];
  const coldPick = chooseIntent({ self: sys.inspect(npcKey, currentWorldFrame).subject, known: [], candidates, frame: { gameSec: 1300, phase: 'afternoon', hour: 14, tick: 3 } });
  assert.equal(coldPick.id, 'warm');

  sys.accept(makeMealFact({ eventId: 'npc_eat_2', actorId: npcId, dishUid: 'inst_soup_10', gameSec: 1301, commandId: 'eat_2' }));
  currentWorldFrame = makeSimpleFrame(1301, { tick: 4 });
  sys.advance(currentWorldFrame);
  const warmPick = chooseIntent({ self: sys.inspect(npcKey, currentWorldFrame).subject, known: [], candidates, frame: { gameSec: 1301, phase: 'afternoon', hour: 14, tick: 4 } });
  assert.equal(warmPick.id, 'work');
  // Direct decideNpc sanity check matches (using inspect's per-call environment override).
  assert.equal(decideNpc({ actorId: npcId, stance: 'NEUTRAL' }, {
    frame: npcFrame(4, 1301),
    self: sys.inspect(npcKey, makeSimpleFrame(1301), { environment: coolRainEnv }).subject,
    environment: coolRainEnv,
    shelter: { id: 'hearth_shelter' },
    trade: true,
    anchors: [shelterAnchor, stallAnchor],
    currentAnchorId: 'market_stall',
  }).kind, 'interact');
});

test('createWorldSystemPorts isolates walls, floors, domains via SpatialWorld and projects ephemeral combatRows without persisting', (t) => {
  const fx = createHearthGameFixture(t, { climate01: 0.5, weather: 'rain', wind: { x: 2, z: 0 } });
  fx.lightHearth();

  // Solid wall along x = 2 blocking LOS from hearth (0,0,0) to (3,0,0).
  fx.spatialWorld.registerCollider({
    id: 'wall_div',
    kind: 'aabb',
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    bounds: { min: { x: 1.9, y: 0, z: -4 }, max: { x: 2.1, y: 3, z: 4 } },
  });
  // Indoor floor span at (-1.5, 0, 0).
  fx.spatialWorld.registerSurfaceSpans('indoor_patch', [{
    id: 1,
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    topY: 0,
    bottomY: -0.5,
    normal: { x: 0, y: 1, z: 0 },
    flags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
    minX: -3,
    maxX: -1,
    minZ: -2,
    maxZ: 2,
  }], { minX: -3, maxX: -1, minZ: -2, maxZ: 2 });

  const cells = new Map([
    ['same_room', { id: 'same_room', position: { x: -1.5, y: 0, z: 0 }, domainId: 0, floorId: 0, tags: ['dry_wood'], values: {} }],
    ['behind_wall', { id: 'behind_wall', position: { x: 3.0, y: 0, z: 0 }, domainId: 0, floorId: 0, tags: ['dry_wood'], values: {} }],
    ['upstairs', { id: 'upstairs', position: { x: -1.5, y: 3.0, z: 0 }, domainId: 0, floorId: 1, tags: ['dry_wood'], values: {} }],
    ['other_domain', { id: 'other_domain', position: { x: -1.5, y: 0, z: 0 }, domainId: SpatialDomainId.INTERIOR_INSTANCE, floorId: 0, tags: ['dry_wood'], values: {} }],
  ]);

  const ports = createWorldSystemPorts(fx.game, { cells, neighborRadiusM: 4.0 });
  const hearthKey = portKeyOf('hearth_1', 'fire');
  const nbrs = ports.neighbors(hearthKey);
  assert.ok(nbrs.includes(keyOf('cell', 'same_room')));
  assert.ok(!nbrs.includes(keyOf('cell', 'behind_wall')));
  assert.ok(!nbrs.includes(keyOf('cell', 'upstairs')));
  assert.ok(!nbrs.includes(keyOf('cell', 'other_domain')));

  const envSame = ports.environment(keyOf('cell', 'same_room'));
  const envWall = ports.environment(keyOf('cell', 'behind_wall'));
  const envUp = ports.environment(keyOf('cell', 'upstairs'));
  const envDom = ports.environment(keyOf('cell', 'other_domain'));
  assert.ok(envSame.heatC > 0);
  assert.equal(envSame.shelter01, 1);
  assert.equal(envSame.rain01, 0);
  assert.equal(envWall.heatC, 0);
  assert.equal(envUp.heatC, 0);
  assert.equal(envDom.heatC, 0);
  assert.equal(envDom.shelter01, 1);

  // Ephemeral combatRows projection is visible in inspect() and absent from snapshot().rows.
  fx.party[0].conditions = [{ id: 'slowed_frost', turns: 2, sourceId: 'mage_1' }];
  fx.party[0].moveSpeedMeters = 9;
  const sys = createWorldSystems({
    worldId: WORLD_ID,
    authority: 'host',
    ...ports,
    ephemeralRows: (k, s, f) => readEphemeralRows(fx.game, k, s, f),
  });
  const info = sys.inspect(keyOf('actor', 'hero_1'), fx.frameAt());
  assert.ok(info.tags.includes('slowed_frost'));
  assert.equal(info.values.moveSpeedMeters, 6);
  assert.equal(sys.snapshot().rows.length, 0);

  // Sanity: compiled status definitions across meal + contact + combat remain disjoint.
  assert.ok(compileStatuses([...mealEffects, ...contactEffects, ...combatEffects]).validate([]) instanceof Array);
});

test('createWorldSystemPorts discovers PlantWorld regions with { chunk, rows, excluded } buckets and respects domain, floor, radius, span, liveness, and LOS', (t) => {
  const fx = createHearthGameFixture(t);
  const plants = fx.atomicWorld.plants;
  const hearthKey = portKeyOf('hearth_1', 'fire');
  const heroKey = keyOf('actor', 'hero_1');

  // Solid wall along x = 2 blocking LOS from hearth (0, 0, 0) to (3, 0, 0).
  fx.spatialWorld.registerCollider({
    id: 'plant_wall_div',
    kind: 'aabb',
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    bounds: { min: { x: 1.9, y: 0, z: -4 }, max: { x: 2.1, y: 3, z: 4 } },
  });

  const makePlantRow = (id, at, { visible = true, mount = true } = {}) => {
    const cx = Math.floor(at[0] / CHUNK_SIZE_M);
    const cz = Math.floor(at[2] / CHUNK_SIZE_M);
    const regionId = `${cx},${cz}`;
    const row = {
      plant: {
        id,
        species: 'sweet_berry',
        kind: { perennial: true },
        fit: { at },
        wind: { dispose() {} },
      },
      colliders: [],
      regionId,
      meta: { generatorVersion: 2 },
      visible,
    };
    if (mount) plants.rows.set(id, row);
    const subj = plants.rowSubject(row, { worldId: WORLD_ID });
    assert.notEqual(subj.ok, false, subj.reason);
    return { row, regionId, cx, cz, key: subj.key };
  };

  const near = makePlantRow('plant_near', [-1.5, 0, 0]);
  const behindWall = makePlantRow('plant_wall', [3.0, 0, 0]);
  const outOfRadius = makePlantRow('plant_far', [-5.5, 0, 0]);
  const hidden = makePlantRow('plant_hidden', [-1.0, 0, 1.0], { visible: false });
  const unmounted = makePlantRow('plant_stale', [0, 0, -1.5], { mount: false });
  const inExcludedChunk = makePlantRow('plant_excl_sibling', [0, 0, 1.5]);
  const twoChunksAway = makePlantRow('plant_wide', [CHUNK_SIZE_M * 2 + 1, 0, 0]);

  plants.regions.set(near.regionId, {
    chunk: { cx: near.cx, cz: near.cz },
    rows: [near.row, outOfRadius.row, hidden.row],
    excluded: false,
  });
  plants.regions.set(behindWall.regionId, {
    chunk: { cx: behindWall.cx, cz: behindWall.cz },
    rows: [behindWall.row, inExcludedChunk.row],
    excluded: true,
  });
  plants.regions.set(unmounted.regionId, {
    chunk: { cx: unmounted.cx, cz: unmounted.cz },
    rows: [unmounted.row],
    excluded: false,
  });
  plants.regions.set(twoChunksAway.regionId, {
    chunk: { cx: twoChunksAway.cx, cz: twoChunksAway.cz },
    rows: [twoChunksAway.row],
    excluded: false,
  });

  const ports = createWorldSystemPorts(fx.game, { neighborRadiusM: 4.0 });
  const nbrs = ports.neighbors(hearthKey);
  assert.ok(nbrs.includes(near.key));
  assert.ok(nbrs.includes(inExcludedChunk.key));
  assert.ok(!nbrs.includes(behindWall.key));
  assert.ok(!nbrs.includes(outOfRadius.key));
  assert.ok(!nbrs.includes(hidden.key));
  assert.ok(!nbrs.includes(unmounted.key));
  assert.ok(!nbrs.includes(twoChunksAway.key));
  assert.equal(ports.subjects(near.key)?.key, near.key);

  // Domain and floor mismatches filter out plant chunks.
  plants.domainId = SpatialDomainId.INTERIOR_INSTANCE;
  assert.ok(!ports.neighbors(hearthKey).includes(near.key));
  plants.domainId = SpatialDomainId.OVERWORLD;
  plants.floorId = 1;
  assert.ok(!ports.neighbors(hearthKey).includes(near.key));
  plants.floorId = 0;

  // Radius exceeding one chunk widens bucket iteration span beyond 3x3.
  fx.party[0].position.set(CHUNK_SIZE_M - 1, 0, 0);
  const widePorts = createWorldSystemPorts(fx.game, { neighborRadiusM: CHUNK_SIZE_M + 4 });
  assert.ok(widePorts.neighbors(heroKey).includes(twoChunksAway.key));

  // Lightweight stub bucket shapes (Set, Array, { ids }) remain supported.
  const stubRow = {
    plant: { id: 'stub_p1', species: 'sweet_berry', kind: { perennial: true }, fit: { at: [1.0, 0, 0] } },
    colliders: [],
    regionId: '0,0',
    meta: { generatorVersion: 2 },
  };
  const stubSubj = plants.rowSubject(stubRow, { worldId: WORLD_ID });
  for (const bucket of [new Set(['stub_p1']), ['stub_p1'], { ids: ['stub_p1'] }]) {
    const stubGame = {
      activeWorldId: WORLD_ID,
      party: [{ id: 'hero_1', position: new Vector3(0, 0, 0), domainId: SpatialDomainId.OVERWORLD, floorId: 0 }],
      spatialWorld: { hasLineOfSight: () => true },
      atomicWorld: {
        plants: {
          domainId: SpatialDomainId.OVERWORLD,
          floorId: 0,
          rows: new Map([['stub_p1', stubRow]]),
          regions: new Map([['0,0', bucket]]),
          rowSubject: () => stubSubj,
        },
      },
    };
    const stubPorts = createWorldSystemPorts(stubGame, { neighborRadiusM: 4.0 });
    assert.ok(stubPorts.neighbors(heroKey).includes(stubSubj.key));
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene, Vector3 } from 'three';

import { createWorldId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { SECONDS_PER_DAY, SECONDS_PER_HOUR } from '../src/time/CalendarRules.js';
import { createSessionFrame } from '../src/app/frame/SessionFrame.js';
import { captureServices, connectAtomicWorld, restoreServices } from '../src/app/SessionServices.js';
import { installWorldBinding } from '../src/app/WorldSystemBinding.js';
import { connectInteriorRuntime } from '../src/app/InteriorFurnishingRuntimeAdapter.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { ALL_ITEMS_CATALOG } from '../src/rules/UnifiedRulesAndNarrativeBridge.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { serializeWirePacket, deserializeWirePacket } from '../src/network/WireProtocol.js';
import { readFrame, subjectKey } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { surfaceFrame } from '../src/core/asset_runtime/SurfaceFrame.js';
import { compilePlantProfile } from '../src/world/botany/PlantDevelopment.js';
import { siteSubjectId } from '../src/world/placement/SiteSubjects.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';

const SEED = 'turn19-living-stand';
const WORLD_ID = createWorldId({ deterministicSeed: SEED });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 'turn19-other-stand' });
const ORIGIN_SEC = 22 * SECONDS_PER_HOUR;
const UNIT_SUN = Object.freeze({ x: 0, y: 1, z: 0 });
const PHYSICAL = Object.freeze({ radius: 0.3, height: 1.8 });

const MAPLE_SPEC = {
  profileId: 'maple_living_stand',
  version: 1,
  secondsPerAge: SECONDS_PER_DAY,
  form: 'tree',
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
    {
      minAge: 2,
      heightM: [7.5, 8.2],
      radiusM: [2.4, 2.7],
      firstBranchM: [2.4, 2.8],
      branchCount: [10, 12],
      leafDensity: [0.85, 0.95],
      flex: [0.1, 0.13],
    },
  ],
};

const COMPILED_MAPLE = compilePlantProfile(MAPLE_SPEC);
assert.notEqual(COMPILED_MAPLE.ok, false);

const drySoil = () => ({ groundY: 0, normal: [0, 1, 0], material: 'loam', waterY: null });

function makePlacement(species, x, z, extra = {}) {
  const cx = Math.floor(x / 16);
  const cz = Math.floor(z / 16);
  return {
    regionId: `${cx},${cz}`,
    placementId: extra.placementId ?? species,
    species,
    at: [x, 0, z],
    yaw: extra.yaw ?? 0,
    age: extra.age ?? 0,
    ...extra,
  };
}

function makeSurface(game, { tick = 1, simMs = 0, tier = 'HIGH', rain = 'clear', wind = { x: 2, z: 0 } } = {}) {
  const frame = readFrame({
    worldId: game.activeWorldId,
    authority: 'solo',
    clock: game.worldClock,
    tick,
    simMs,
    round: 0,
    paused: false,
  });
  const sample = sampleEnvironment({
    position: { x: 4, y: 0, z: 4 },
    climate01: 0.5,
    hour: frame.hour,
    weather: rain,
    shelter: 0,
    wind,
    heatSources: [],
  });
  return surfaceFrame({ frame, sample, tier, sunDirection: UNIT_SUN });
}

function makeBoarRoster(specs, center = { x: 4, y: 0, z: 4.5 }) {
  const boarSpec = families.wild.wild_boar;
  const site = {
    id: 'boar_grove',
    habitatId: boarSpec.family.habitats[0],
    biomeId: boarSpec.biomes[0],
    center,
    radiusM: 20,
    capacity: 6,
    anchors: [
      { id: 'den', kind: 'den', slots: 6, pos: { x: center.x - 4, y: 0, z: center.z } },
      { id: 'grove', kind: 'grove', slots: 6, pos: { x: center.x + 2, y: 0, z: center.z } },
      { id: 'route', kind: 'route', slots: 6, pos: { x: center.x, y: 0, z: center.z + 3 } },
    ],
  };
  const actors = specs.map(({ actorId, at, values }) => ({
    actorId,
    pos: at ?? { ...center },
    alive: true,
    hpRatio: 1,
    parts: [...boarSpec.parts],
    brokenParts: [],
    availableActions: [...boarSpec.availableActions],
    equippedIds: [],
    values,
  }));
  const roster = {
    actors,
    appearances: actors.map((a) => appearance(a.actorId, boarSpec.speciesId, site.biomeId, 0, 'beef0001', [])),
  };
  return { site, roster };
}

function makeHarness(t, {
  seed = SEED,
  worldId = WORLD_ID,
  startSec = ORIGIN_SEC,
  withClock = true,
  withBinding = false,
  placements = [
    makePlacement('yarrow', 2, 2),
    makePlacement('bramble', 4, 4),
    makePlacement('maple', 10, 4, { age: 0 }),
  ],
  chunks = [[0, 0]],
  sample = drySoil,
  plants = {},
  atomic,
  worldPortsExtra = {},
  partyIds = ['ada', 'bea'],
  heroPos = [4, 0, 5],
} = {}) {
  const scene = new Scene();
  const rootGroup = new Group();
  scene.add(rootGroup);
  const worldClock = withClock ? new WorldClock({ totalGameSeconds: startSec }) : null;
  const inventoryService = new InventoryService({ itemCatalog: ALL_ITEMS_CATALOG });
  const productionService = new ProductionService({ inventoryService });
  const economyLedger = new EconomyLedger();
  const transactionCoordinator = new TransactionCoordinator({ inventoryService, productionService, economyLedger });
  const party = partyIds.map((id) => ({
    id,
    hp: 20,
    position: new Vector3(...heroPos),
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    yaw: Math.PI,
  }));
  for (const member of party) inventoryService.ensureActor(member.id, []);
  const loadedChunks = new Map(chunks.map(([cx, cz]) => [`${cx},${cz}`, { cx, cz }]));
  const plantFrame = { seconds: 0, wind: [1.5, 0, 0.5] };
  let terrainSampler = sample;
  const chunkStreamer = {
    rootGroup,
    loadedChunks,
    microFoliage: { group: rootGroup, plantFrame: () => plantFrame },
  };
  const worldDirector = {
    seed,
    chunkStreamer,
    samplePlantTerrain: (x, z) => terrainSampler(x, z),
  };
  const events = [];
  const combat = { combatants: new Map(), inCombat: false, round: 0 };
  const game = {
    activeWorldId: worldId,
    seed,
    _activeSessionId: 'story',
    worldClock,
    combat,
    combatService: { engine: combat },
    _beginSessionFrame() {},
    party,
    worldEntities: [],
    weather: 'clear',
    renderer3d: { scene },
    spatialWorld: new SpatialWorld(),
    worldDirector,
    inventoryService,
    productionService,
    transactionCoordinator,
    economyLedger,
    worldPorts: {
      onFact: (fact) => events.push(fact),
      plants: { placements, ...plants },
      ...(atomic ? { atomic } : {}),
      ...worldPortsExtra,
    },
    ...(withBinding ? {} : { pendingUnifiedWorld: { version: 1, simMs: 0 } }),
  };
  const binding = withBinding ? installWorldBinding(game) : null;
  const ticket = withClock ? createSessionFrame(game) : null;
  connectInteriorRuntime(game, worldId, seed, true);
  const connect = () => connectAtomicWorld(game, game.interiorFurnitureController);
  const world = connect();
  let frameSeq = 0;

  function stepSession(dt = 0.06, underground = false) {
    assert.ok(ticket);
    game.labyrinthController = { isInsideLabyrinth: () => underground };
    frameSeq += 1;
    ticket.begin(frameSeq, dt);
    ticket.finish(frameSeq, party[0], underground);
    return binding?.lastResult;
  }

  function update(underground = false) {
    connect().plants.update(party[0], underground);
  }

  function rowBySpecies(species) {
    return [...game.atomicWorld.plants.rows.values()].find((r) => r.plant.species === species) ?? null;
  }

  t.after(async () => {
    ticket?.dispose();
    game.unifiedWorld?.dispose();
    game.atomicWorld?.dispose();
    binding?.dispose();
    await game.interiorFurnitureController?.dispose();
    game.spatialWorld?.dispose();
    for (const svc of [game.questService, transactionCoordinator, economyLedger, productionService, inventoryService]) {
      svc?.dispose();
    }
    worldClock?.dispose();
  });

  return {
    game,
    hero: party[0],
    party,
    world,
    inv: inventoryService,
    worldClock,
    binding,
    events,
    rootGroup,
    loadedChunks,
    plantFrame,
    connect,
    update,
    stepSession,
    rowBySpecies,
    setSample: (fn) => { terrainSampler = fn; },
  };
}

function makeMemoryTransport(routes, localPeerId) {
  return {
    localPeerId,
    state: 'HANDSHAKING',
    impairment: {},
    onMessage(fn) {
      routes.set(localPeerId, fn);
      return () => routes.delete(localPeerId);
    },
    onTransportReconnected() { return () => {}; },
    notifySessionPhase(next) { this.state = next; },
    getMetrics: () => ({}),
    send(raw, { targetPeerId } = {}) {
      const parsed = deserializeWirePacket(serializeWirePacket(raw));
      assert.equal(parsed.ok, true);
      let sent = 0;
      for (const [id, recv] of routes) {
        if (id === localPeerId || (targetPeerId && targetPeerId !== '*' && targetPeerId !== id)) continue;
        queueMicrotask(() => recv({ ...parsed.packet, fromPeerId: localPeerId }));
        sent += 1;
      }
      return sent;
    },
  };
}

const flush = () => new Promise((resolve) => setImmediate(resolve));

test('reference exemplar: grass, berry bush, and aging maple with player and two animals across unload, cross-day reload, and cold start', (t) => {
  const { site, roster } = makeBoarRoster([
    {
      actorId: 'boar_alpha',
      at: { x: 4, y: 0, z: 4.6 },
      values: { intelligence: 6, morale: 0.7, hunger: 0.95, boldness: 0.85, sociability: 0.2 },
    },
    {
      actorId: 'boar_beta',
      at: { x: 4, y: 0, z: 4.6 },
      values: { intelligence: 6, morale: 0.4, hunger: 0.92, boldness: 0.2, sociability: 0.2 },
    },
    {
      actorId: 'boar_unbanked',
      at: { x: 4, y: 0, z: 4.6 },
      values: { intelligence: 6, morale: 0.6, hunger: 0.9, boldness: 0.5, sociability: 0.2 },
    },
  ]);

  let currentTier = 'HIGH';
  let sfTick = 1;
  let extraCrossDomain = true;
  const h = makeHarness(t, {
    withBinding: true,
    plants: {
      development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } },
      hybrid: { enabled: true },
      forage: true,
      surfaceFrameAt: () => makeSurface(h.game, {
        tick: sfTick,
        simMs: h.game.unifiedWorld?.simMs ?? h.game.pendingUnifiedWorld?.simMs ?? 0,
        tier: currentTier,
        rain: 'rain',
        wind: { x: 3, z: 1 },
      }),
      brushes: ({ hero }) => [
        { key: hero.id, position: { x: hero.position.x, y: hero.position.y, z: hero.position.z }, radiusM: 0.65, strength01: 1, domainId: SpatialDomainId.OVERWORLD },
        { key: 'boar_alpha', position: { x: 4, y: 0, z: 4.6 }, radiusM: 0.6, strength01: 0.9, domainId: SpatialDomainId.OVERWORLD },
        { key: 'boar_beta', position: { x: 4, y: 0, z: 4.6 }, radiusM: 0.6, strength01: 0.9, domainId: SpatialDomainId.OVERWORLD },
        ...(extraCrossDomain ? [{ key: 'indoor_ghost', position: { x: 4, y: 0, z: 4.6 }, radiusM: 0.6, strength01: 1, domainId: SpatialDomainId.INTERIOR_INSTANCE }] : []),
      ],
    },
    worldPortsExtra: {
      worldId: WORLD_ID,
      sharePlantFood: true,
      densityByRing: { R1: 0, R2: 0, R3: 0 },
      wildSites: [{ site, roster }],
      wildReachable: () => true,
      wildActorPos: (id) => h.game.unifiedWorld?.wild?.population?.actorPosition?.(id),
    },
  });

  // Register real inventories for the two authorized boars only; boar_unbanked has no account.
  h.inv.ensureActor('boar_alpha', []);
  h.inv.ensureActor('boar_beta', []);
  assert.equal(h.inv.hasActor('boar_unbanked'), false);

  const questDef = {
    id: 'gather_berries',
    title: 'Gather berries',
    stages: [{
      id: 'pick',
      title: 'Pick one berry',
      objectives: [{ id: 'obj1', type: 'pickup', itemId: 'sweet_forest_berry', requiredCount: 1 }],
    }],
    rewards: { goldGp: 0, xp: 0, items: [] },
  };
  h.game.questService = new QuestService({ inventoryService: h.inv, worldId: WORLD_ID, worldSeed: SEED });
  h.game.questService.acceptQuest({ actorId: 'ada', questDef });

  // Initial mount before wilderness step so plants exist for food observation.
  h.update();
  const plants = h.game.atomicWorld.plants;
  assert.equal(plants.rows.size, 3, JSON.stringify(plants.lastFinding));
  const maple0 = h.rowBySpecies('maple');
  const bramble0 = h.rowBySpecies('bramble');
  const yarrow0 = h.rowBySpecies('yarrow');
  assert.equal(maple0.plant.development.stageIndex, 0);
  const mapleId = maple0.plant.id;
  const mapleSeed = maple0.plant.development.shapeSeed;
  const mapleAt = [...maple0.plant.fit.at];
  assert.equal(h.game.spatialWorld.checkCapsuleOverlap(new Vector3(2, 0.1, 2), PHYSICAL).overlapping, false);
  assert.equal(h.game.spatialWorld.checkCapsuleOverlap(new Vector3(10, 0.1, 4), PHYSICAL).overlapping, true);
  assert.equal(yarrow0.plant.species, 'yarrow');

  // Verify hybrid batch stats and cross-domain brush filtering.
  assert.equal(plants.batch.stats.mode, 'hybrid');
  assert.ok(plants.batch.foliageMesh);
  assert.ok(plants.batch.stats.drawCalls <= 3);
  assert.equal(plants.batch.stats.overdraw, 'unknown');
  assert.equal(plants.batch.stats.gpuTimeMs, 'unknown');
  assert.equal(plants.batch.stats.brushesFilteredDomain, 1);
  assert.equal(plants.batch.stats.activeBrushes, 3);
  extraCrossDomain = false;

  // Idempotent update: no repacks when stage and LOD stay identical.
  const syncsBefore = plants.batch.stats.syncs;
  const repacksBefore = plants.batch.stats.repackedRows;
  h.update();
  assert.equal(plants.batch.stats.syncs, syncsBefore);
  assert.equal(plants.batch.stats.repackedRows, repacksBefore);

  // Move hero near berry bush; run session step so WildernessStream produces real forage requests.
  h.hero.position.copy(bramble0.host.contact);
  h.stepSession(0.06);
  const wild = h.game.unifiedWorld.wild;
  assert.ok(wild.nearbyFood(bramble0.host.contact, { frame: h.binding.frame(), maxDistanceM: 8 }).known.length === 1);

  // PlantWorld.update drains and executes real forage requests once through AtomicWorld.execute.
  sfTick += 1;
  h.update();
  assert.deepEqual(wild.drainForageRequests(), []);
  assert.equal(h.inv.getItemCount('boar_alpha', 'sweet_forest_berry'), 1);
  assert.equal(h.inv.getItemCount('boar_beta', 'sweet_forest_berry'), 0);
  assert.equal(h.inv.hasActor('boar_unbanked'), false);

  const reportByActor = new Map(plants.lastForageReport.map((r) => [r.actorId, r]));
  assert.equal(reportByActor.get('boar_alpha')?.ok, true);
  assert.equal(reportByActor.get('boar_beta')?.ok, false);
  assert.equal(reportByActor.get('boar_beta')?.reason, 'depleted');
  assert.equal(reportByActor.get('boar_unbanked')?.ok, false);
  assert.equal(reportByActor.get('boar_unbanked')?.reason, 'depleted');

  // Player cannot gather the already-claimed berry.
  const playerTry = h.game.atomicWorld.request('ada', {
    hostId: bramble0.host.id,
    portId: bramble0.plant.site.portId,
    verb: 'gather',
  });
  assert.equal(playerTry.ok, false);
  assert.equal(h.inv.getItemCount('ada', 'sweet_forest_berry'), 0);

  // Settle WorldSystems: exactly one resource.gathered fact for boar_alpha; ada's personal quest stays ACTIVE.
  const settled = h.stepSession(0.06);
  assert.deepEqual(settled.failedCommitted, []);
  const gatherEvents = h.events.filter((e) => e.type === 'resource.gathered');
  assert.equal(gatherEvents.length, 1);
  assert.equal(gatherEvents[0].actorId, 'boar_alpha');
  assert.equal(h.inv.getItemCount('boar_alpha', 'sweet_forest_berry'), 1);
  assert.equal(h.game.questService.getQuestState('gather_berries').status, 'ACTIVE');

  // Capture save: no wind/brush/contact/geometry fields persisted.
  const saved = JSON.parse(JSON.stringify(captureServices(h.game)));
  assert.ok(saved.atomicWorld.plants.development);
  assert.equal(saved.atomicWorld.plants.development.version, 1);
  assert.equal(saved.atomicWorld.plants.development.originSec, ORIGIN_SEC);
  assert.match(saved.atomicWorld.plants.development.digest, /^[a-f0-9]{32}$/);
  assert.doesNotMatch(JSON.stringify(saved.atomicWorld.plants), /position|segments|branches|matrix|brush|wind|rain01/);
  assert.equal(saved.atomicWorld.resources.claimed.length, 1);

  // Unload chunk and verify cleanup.
  h.loadedChunks.clear();
  h.update();
  assert.equal(h.game.atomicWorld.hosts.size, 0);
  assert.equal(h.game.spatialWorld.checkCapsuleOverlap(new Vector3(10, 0.1, 4), PHYSICAL).overlapping, false);

  // Cold start 2 days later with simMs past regrow window.
  const twoDaysSec = ORIGIN_SEC + 2 * SECONDS_PER_DAY;
  const cold = makeHarness(t, {
    startSec: twoDaysSec,
    withBinding: true,
    plants: {
      development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } },
      hybrid: { enabled: true },
      forage: true,
    },
    worldPortsExtra: {
      worldId: WORLD_ID,
      sharePlantFood: true,
      densityByRing: { R1: 0, R2: 0, R3: 0 },
    },
  });
  cold.game.questService = new QuestService({ inventoryService: cold.inv, worldId: WORLD_ID, worldSeed: SEED });
  cold.game.questService.registerQuest(questDef);
  restoreServices(cold.game, saved);
  cold.game.pendingUnifiedWorld.simMs = (saved.unifiedWorld.simMs ?? 0) + 2 * SECONDS_PER_DAY * 1000;
  cold.connect();
  cold.update();

  const maple2 = cold.rowBySpecies('maple');
  const bramble2 = cold.rowBySpecies('bramble');
  assert.equal(maple2.plant.id, mapleId);
  assert.equal(maple2.plant.development.shapeSeed, mapleSeed);
  assert.deepEqual(maple2.plant.fit.at, mapleAt);
  assert.equal(maple2.plant.development.stageIndex, 2);
  assert.equal(maple2.plant.development.nextGameSec, null);

  // PlantSource replenished exactly once (never banked multiple harvests across two days).
  const state2 = bramble2.source.inspect(bramble2.plant.id, bramble2.plant.site.portId);
  assert.equal(state2.generation, 1);
  assert.equal(state2.remaining, 1);

  // Player gathers the single regrown berry once; quest completes and replay pays nothing.
  cold.hero.position.copy(bramble2.host.contact);
  const pick = cold.game.atomicWorld.plants.nearest(cold.hero);
  assert.ok(pick);
  const cmd = {
    ...pick.intent,
    actorId: 'ada',
    commandId: 'ada_berry_day2',
    sequence: 1,
    expectedRevision: cold.inv.getRevision(),
  };
  assert.equal(cold.game.atomicWorld.execute(cmd).ok, true);
  assert.equal(cold.game.atomicWorld.execute(cmd).replay, true);
  assert.equal(cold.inv.getItemCount('ada', 'sweet_forest_berry'), 1);
  assert.equal(cold.game.atomicWorld.request('bea', pick.intent).ok, false);
  cold.stepSession(0.06);
  assert.equal(cold.game.questService.getQuestState('gather_berries').status, 'READY_TO_TURN_IN');

  // Verify switching quality tier never refreshes harvest.
  currentTier = 'LOW';
  assert.equal(bramble2.source.inspect(bramble2.plant.id, bramble2.plant.site.portId).remaining, 0);
});

test('stage transition reuses site, source, host, and shapeSeed; repacks only changed plant; invariant to load order and frame partition', (t) => {
  const h = makeHarness(t, {
    plants: {
      development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } },
      hybrid: true,
    },
  });
  h.update();
  const plants = h.game.atomicWorld.plants;
  const maple = h.rowBySpecies('maple');
  const prevSite = maple.plant.site;
  const prevSource = maple.source;
  const prevHost = maple.host;
  const prevId = maple.plant.id;
  const prevSeed = maple.plant.development.shapeSeed;
  const prevAt = [...maple.plant.fit.at];
  const prevHeight = maple.plant.habit.heightM;
  const initialRepacks = plants.batch.stats.repackedRows;

  // Same stage time advance: zero repacks, zero transitions.
  h.worldClock.advanceBy(12 * SECONDS_PER_HOUR, 'exploration');
  h.update();
  assert.equal(maple.devTransitionCount, 0);
  assert.equal(plants.batch.stats.repackedRows, initialRepacks);

  // Cross stage 0 -> stage 1: only maple repacks; site, source, host, id, shapeSeed, anchor preserved.
  h.worldClock.advanceBy(12 * SECONDS_PER_HOUR, 'exploration');
  h.update();
  assert.equal(maple.devStageIndex, 1);
  assert.equal(maple.devTransitionCount, 1);
  assert.equal(maple.plant.site, prevSite);
  assert.equal(maple.source, prevSource);
  assert.equal(maple.host, prevHost);
  assert.equal(maple.plant.id, prevId);
  assert.equal(maple.plant.development.shapeSeed, prevSeed);
  assert.deepEqual(maple.plant.fit.at, prevAt);
  assert.ok(maple.plant.habit.heightM > prevHeight);
  assert.equal(plants.batch.stats.repackedRows, initialRepacks + 1);
  assert.equal(h.game.interiorFurnitureController.socketRegistry.getEntitySockets(prevId).length, 1);

  // Manual pause blocks stage transition until released.
  const pause = h.worldClock.acquirePause('manual_pause', 'test');
  h.worldClock.setTotalGameSeconds?.(ORIGIN_SEC + 2 * SECONDS_PER_DAY);
  h.update();
  assert.equal(maple.devStageIndex, 1);
  pause.release();

  // Order-invariance and frame-partition invariance across two chunks.
  const run = (chunkOrder, steps) => {
    const f = makeHarness(t, {
      chunks: chunkOrder,
      placements: [
        makePlacement('maple', 6, 6, { placementId: 'm0', age: 0 }),
        makePlacement('maple', 22, 6, { placementId: 'm1', age: 0 }),
      ],
      plants: {
        development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } },
      },
      heroPos: [14, 0, 6],
    });
    f.update();
    const stepSec = (2 * SECONDS_PER_DAY) / steps;
    for (let i = 0; i < steps; i += 1) {
      f.worldClock.advanceBy(stepSec, 'exploration');
      f.update();
    }
    return [...f.game.atomicWorld.plants.rows.values()]
      .map((r) => [r.plant.id, r.devStageIndex, r.plant.development.shapeSeed, r.plant.habit.heightM, r.plant.permanent.segments[0].to])
      .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  };
  assert.deepEqual(run([[0, 0], [1, 0]], 1), run([[1, 0], [0, 0]], 8));
});

test('stage failure rollback: blocked collider, failed root fit, collider registration throw, and initial-mount fallback', (t) => {
  const h = makeHarness(t, {
    placements: [makePlacement('maple', 10, 4, { age: 0 })],
    plants: {
      development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } },
    },
  });
  h.update();
  const plants = h.game.atomicWorld.plants;
  const maple = h.rowBySpecies('maple');
  const stage0Plant = maple.plant;
  const stage0Host = maple.host;
  const stage0Source = maple.source;
  const stage0Colliders = [...maple.colliders];

  // Place a solid overhead obstacle above the sapling (y=2.5..5.0) blocking stage 1 height (4.2..4.6m).
  h.game.spatialWorld.registerCollider({
    id: 'overhead_beam',
    ownerId: 'building_1',
    kind: 'aabb',
    bounds: { min: { x: 8, y: 2.5, z: 2 }, max: { x: 12, y: 5.0, z: 6 } },
    isTrigger: false,
    layerMask: 1,
  });
  const repacksBefore = plants.batch.stats.repackedRows;
  h.worldClock.advanceBy(SECONDS_PER_DAY, 'exploration');
  h.update();
  assert.equal(maple.devStageIndex, 0);
  assert.equal(maple.plant, stage0Plant);
  assert.equal(maple.host, stage0Host);
  assert.equal(maple.source, stage0Source);
  assert.deepEqual(maple.colliders, stage0Colliders);
  assert.equal(plants.lastFinding.reason, 'stage_blocked');
  assert.equal(plants.batch.stats.repackedRows, repacksBefore);

  // Repeated update at same gameSec and spatial revision does not repack.
  h.update();
  assert.equal(maple.devStageIndex, 0);
  assert.equal(plants.batch.stats.repackedRows, repacksBefore);

  // Removing obstacle allows transition to stage 1.
  h.game.spatialWorld.unregisterCollider('overhead_beam');
  h.update();
  assert.equal(maple.devStageIndex, 1);
  const stage1Plant = maple.plant;
  const stage1Colliders = [...maple.colliders];

  // Flood terrain before stage 2: fitPlantRoots rejects and stage 1 remains intact.
  h.setSample(() => ({ groundY: 0, normal: [0, 1, 0], material: 'loam', waterY: 5 }));
  h.worldClock.advanceBy(SECONDS_PER_DAY, 'exploration');
  h.update();
  assert.equal(maple.devStageIndex, 1);
  assert.equal(maple.plant, stage1Plant);
  assert.deepEqual(maple.colliders, stage1Colliders);
  assert.equal(plants.lastFinding.reason, 'flooded');

  // Restore dry terrain, simulate registerCollider throw on 2nd collider of stage 2: full rollback.
  h.setSample(drySoil);
  const origRegister = h.game.spatialWorld.registerCollider.bind(h.game.spatialWorld);
  let calls = 0;
  let injected = true;
  h.game.spatialWorld.registerCollider = (col) => {
    if (injected) {
      calls += 1;
      if (calls === 2) {
        injected = false;
        throw new Error('collider_boom');
      }
    }
    return origRegister(col);
  };
  h.worldClock.advanceBy(1, 'exploration');
  h.update();
  assert.equal(maple.devStageIndex, 1);
  assert.equal(maple.plant, stage1Plant);
  assert.equal(maple.colliders.length, stage1Colliders.length);
  assert.equal(plants.lastFinding.reason, 'collider_boom');
  assert.equal(h.game.spatialWorld.checkCapsuleOverlap(new Vector3(10, 0.1, 4), PHYSICAL).overlapping, true);

  // Restore registerCollider and confirm stage 2 succeeds cleanly.
  h.game.spatialWorld.registerCollider = origRegister;
  h.worldClock.advanceBy(1, 'exploration');
  h.update();
  assert.equal(maple.devStageIndex, 2);

  // Initial mount at day 2 with obstacle at y=5..9 falls back to stage 1 (fits below 5m).
  const blockedMount = makeHarness(t, {
    startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY,
    placements: [makePlacement('maple', 10, 4, { age: 0 })],
    plants: {
      development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } },
    },
  });
  blockedMount.game.spatialWorld.registerCollider({
    id: 'high_roof',
    ownerId: 'roof_1',
    kind: 'aabb',
    bounds: { min: { x: 6, y: 5.0, z: 0 }, max: { x: 14, y: 9.0, z: 8 } },
    isTrigger: false,
    layerMask: 1,
  });
  blockedMount.update();
  assert.equal(blockedMount.rowBySpecies('maple').devStageIndex, 1);
});

test('tier switch, LOD switch, hybrid toggle, enable/disable, second load, and invalid config fail closed without refreshing harvest', (t) => {
  let tier = 'HIGH';
  let tick = 1;
  const h = makeHarness(t, {
    chunks: [[0, 0], [1, 0], [2, 0]],
    plants: {
      hybrid: { enabled: true },
      development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } },
      surfaceFrameAt: () => makeSurface(h.game, { tick, tier, simMs: tick * 100 }),
    },
  });
  h.update();
  const plants = h.game.atomicWorld.plants;
  const bramble = h.rowBySpecies('bramble');
  const maple = h.rowBySpecies('maple');
  h.hero.position.copy(bramble.host.contact);
  const pick = plants.nearest(h.hero);
  assert.equal(h.game.atomicWorld.request('ada', pick.intent).ok, true);
  h.update();
  const repacksAfterPick = plants.batch.stats.repackedRows;

  // Switch quality tiers HIGH -> MEDIUM -> LOW -> HIGH: brush capacity tracks tier, harvest stays spent, 0 repacks.
  for (const [nextTier, expectedCap] of [['MEDIUM', 4], ['LOW', 2], ['HIGH', 8]]) {
    tier = nextTier;
    tick += 1;
    h.update();
    assert.equal(plants.batch.stats.tier, nextTier);
    assert.equal(plants.batch.stats.brushCapacity, expectedCap);
    assert.equal(bramble.source.inspect(bramble.plant.id, bramble.plant.site.portId).remaining, 0);
    assert.equal(plants.batch.stats.repackedRows, repacksAfterPick);
  }

  // Switch LOD by moving hero 0 -> 26m (mid) -> 42m (far) -> back: harvest stays spent, maple collider stays solid.
  const observedLods = [];
  for (const x of [30, 46, bramble.host.contact.x]) {
    h.hero.position.set(x, 0, bramble.host.contact.z);
    h.update();
    observedLods.push(bramble.lod);
    assert.equal(bramble.source.inspect(bramble.plant.id, bramble.plant.site.portId).remaining, 0);
  }
  assert.deepEqual(observedLods, [1, 2, 0]);
  assert.equal(h.game.spatialWorld.checkCapsuleOverlap(new Vector3(10, 0.1, 4), PHYSICAL).overlapping, true);
  assert.equal(maple.plant.id, h.rowBySpecies('maple').plant.id);

  // Second load: unload & reload chunk twice + restoreServices twice -> zero duplicate payouts.
  const save = captureServices(h.game);
  for (let i = 0; i < 2; i += 1) {
    h.loadedChunks.delete('0,0');
    h.update();
    h.loadedChunks.set('0,0', { cx: 0, cz: 0 });
    h.update();
    assert.equal(h.game.atomicWorld.request('bea', pick.intent).ok, false);
  }
  const batchRef = plants.batch;
  restoreServices(h.game, save);
  assert.equal(batchRef.stats.disposed, true);
  assert.equal(batchRef.stats.liveGeometries, 0);
  assert.equal(batchRef.stats.liveMaterials, 0);
  h.connect();
  h.update();
  restoreServices(h.game, save);
  h.connect();
  h.update();
  assert.equal(h.game.atomicWorld.request('bea', pick.intent).ok, false);
  assert.equal(h.inv.getItemCount('ada', 'sweet_forest_berry'), 1);

  // Independently disabling hybrid preserves identity and harvest; development disabled stays legacy cleanly.
  const hybridOff = makeHarness(t, {
    plants: { hybrid: false, development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } },
  });
  const hybridOn = makeHarness(t, {
    plants: { hybrid: true, development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } },
  });
  hybridOff.update();
  hybridOn.update();
  assert.equal(hybridOff.rowBySpecies('maple').plant.id, hybridOn.rowBySpecies('maple').plant.id);
  assert.equal(hybridOff.rowBySpecies('bramble').plant.id, hybridOn.rowBySpecies('bramble').plant.id);
  assert.equal(hybridOff.game.atomicWorld.plants.batch.stats.mode, 'legacy');
  assert.equal(hybridOn.game.atomicWorld.plants.batch.stats.mode, 'hybrid');

  // Missing version, missing origin, unsupported storage, empty profiles, getter, invalid hybrid, missing clock.
  for (const [devOpt, expectedReason] of [
    [{ profiles: { maple: MAPLE_SPEC } }, 'missing_development_version'],
    [{ version: 1, profiles: { maple: MAPLE_SPEC } }, 'missing_development_origin'],
    [{ version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC }, storageSupported: false }, 'unsupported_storage'],
    [{ version: 1, originSec: ORIGIN_SEC, profiles: {} }, 'empty_development_profiles'],
    [{ enabled: false, version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } }, 'disabled'],
  ]) {
    const f = makeHarness(t, { plants: { development: devOpt } });
    f.update();
    assert.equal(f.game.atomicWorld.plants.isDevelopmentActive(), false);
    assert.equal(f.game.atomicWorld.plants.getDevelopmentStatus().reason, expectedReason);
    assert.equal(f.rowBySpecies('maple').plant.development, undefined);
  }
  const badHybrid = makeHarness(t, { plants: { hybrid: { tier: 'ultra' } } });
  badHybrid.update();
  assert.equal(badHybrid.game.atomicWorld.plants.batch.stats.mode, 'legacy');

  const noClock = makeHarness(t, {
    withClock: false,
    plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } },
  });
  noClock.update();
  assert.equal(noClock.game.atomicWorld.plants.getDevelopmentStatus().reason, 'missing_world_clock');
  assert.equal(noClock.rowBySpecies('maple').plant.development, undefined);

  const beforeOrigin = makeHarness(t, {
    startSec: ORIGIN_SEC - 100,
    placements: [makePlacement('maple', 10, 4, { age: 0 })],
    plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } },
  });
  beforeOrigin.update();
  assert.equal(beforeOrigin.game.atomicWorld.plants.rows.size, 0);
  assert.equal(beforeOrigin.game.atomicWorld.plants.lastFinding.reason, 'game_sec_before_origin');
});

test('old saves keep legacy behavior, version mismatches disable cleanly, and corrupt development saves fail transactionally', (t) => {
  // Old save without development field.
  const legacy = makeHarness(t);
  legacy.update();
  const legacySave = captureServices(legacy.game);
  assert.equal(Object.hasOwn(legacySave.atomicWorld.plants, 'development'), false);

  const upgraded = makeHarness(t, {
    startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY,
    plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } },
  });
  restoreServices(upgraded.game, legacySave);
  upgraded.connect();
  upgraded.update();
  assert.equal(upgraded.game.atomicWorld.plants.isDevelopmentActive(), false);
  assert.equal(upgraded.game.atomicWorld.plants.getDevelopmentStatus().reason, 'legacy_save');
  assert.equal(upgraded.rowBySpecies('maple').plant.development, undefined);
  assert.equal(Object.hasOwn(upgraded.game.atomicWorld.plants.serialize(), 'development'), false);

  // Version and origin mismatch on Turn 19 save disable development and report.
  const fresh = makeHarness(t, {
    plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } },
  });
  fresh.update();
  const devSave = captureServices(fresh.game);

  const v2 = makeHarness(t, {
    plants: { development: { version: 2, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } },
  });
  restoreServices(v2.game, devSave);
  v2.connect();
  v2.update();
  assert.equal(v2.game.atomicWorld.plants.getDevelopmentStatus().reason, 'development_version_mismatch');

  const wrongOrigin = makeHarness(t, {
    plants: { development: { version: 1, originSec: ORIGIN_SEC + 5, profiles: { maple: MAPLE_SPEC } } },
  });
  restoreServices(wrongOrigin.game, devSave);
  wrongOrigin.connect();
  wrongOrigin.update();
  assert.equal(wrongOrigin.game.atomicWorld.plants.getDevelopmentStatus().reason, 'development_origin_mismatch');

  // Corrupt development save is rejected without disturbing live world.
  const liveBefore = fresh.game.atomicWorld;
  for (const mutate of [
    (d) => { d.version = 0; },
    (d) => { d.originSec = -1; },
    (d) => { d.digest = 'not-a-hex-digest'; },
    (d) => { d.extra = 1; },
  ]) {
    const bad = structuredClone(devSave);
    mutate(bad.atomicWorld.plants.development);
    assert.throws(() => restoreServices(fresh.game, bad), /restore rejected/);
    assert.equal(fresh.game.atomicWorld, liveBefore);
  }
});

test('forage security: validates registered actor, visibility, domain, floor, distance, lease, inventory, version, pause, combat, and retry stability', (t) => {
  let queue = [];
  const reports = new Map();
  let drainCalls = 0;
  let allowForage = () => true;
  let sightCheck = () => true;
  const registry = new Map();

  const h = makeHarness(t, {
    placements: [makePlacement('bramble', 4, 4)],
    plants: {
      forage: {
        drain: () => {
          drainCalls += 1;
          const out = queue;
          queue = [];
          return out;
        },
        report: (commandId, result) => { reports.set(commandId, result); },
        actorFor: (id) => registry.get(id) ?? null,
        authorize: (req, ctx) => allowForage(req, ctx),
        canSee: (actor, target, row) => sightCheck(actor, target, row),
        maxPerStep: 8,
      },
    },
  });
  h.update();
  const plants = h.game.atomicWorld.plants;
  const bramble = h.rowBySpecies('bramble');
  const contact = { x: bramble.host.contact.x, y: bramble.host.contact.y, z: bramble.host.contact.z };
  const siteKey = plants.rowSubject(bramble).key;
  const wrongWorldKey = subjectKey({
    worldId: OTHER_WORLD_ID,
    kind: 'site',
    id: siteSubjectId({ generatorVersion: 1, domainId: 0, floorId: 0, regionId: '0,0', siteId: bramble.plant.id }),
  });
  const wrongVerKey = subjectKey({
    worldId: WORLD_ID,
    kind: 'site',
    id: siteSubjectId({ generatorVersion: 9, domainId: 0, floorId: 0, regionId: '0,0', siteId: bramble.plant.id }),
  });
  const missingSiteKey = subjectKey({
    worldId: WORLD_ID,
    kind: 'site',
    id: siteSubjectId({ generatorVersion: 1, domainId: 0, floorId: 0, regionId: '0,0', siteId: 'flora/missing' }),
  });

  const reg = (id, props = {}) => {
    registry.set(id, { id, position: { ...contact }, domainId: 0, floorId: 0, hp: 10, alive: true, ...props });
  };
  reg('dead_npc', { hp: 0 });
  reg('hidden_npc', { hidden: true });
  reg('indoor_npc', { domainId: 1 });
  reg('upstairs_npc', { floorId: 1 });
  reg('unbanked_npc');
  reg('full_bag_npc');
  reg('far_npc', { position: { x: contact.x + 8, y: contact.y, z: contact.z } });
  reg('ok_npc');
  reg('denied_npc');
  reg('blind_npc');
  for (const id of ['full_bag_npc', 'far_npc', 'ok_npc', 'denied_npc', 'blind_npc', 'indoor_npc', 'upstairs_npc']) {
    h.inv.ensureActor(id, []);
  }
  h.inv.configureActor('full_bag_npc', { maxSlots: 1 });
  h.inv.addItems('full_bag_npc', [{ id: 'herb_yarrow_styptic', quantity: 1 }]);

  // Paused clock and active combat skip draining completely.
  const pause = h.worldClock.acquirePause('manual_pause', 'menu');
  const beforePause = drainCalls;
  queue = [{ actorId: 'ok_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_paused' }];
  h.update();
  assert.equal(drainCalls, beforePause);
  pause.release();

  h.game.combat.inCombat = true;
  h.update();
  assert.equal(drainCalls, beforePause);
  h.game.combat.inCombat = false;

  // Batch of rejections (also verifies maxPerStep=8 marks excess as retryable busy).
  let getterCalled = false;
  const getterReq = { commandId: 'c_getter', actorId: 'ok_npc', observedAt: ORIGIN_SEC };
  Object.defineProperty(getterReq, 'siteKey', {
    enumerable: true,
    get() { getterCalled = true; return siteKey; },
  });
  queue = [
    { actorId: 'ghost', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_ghost' },
    { actorId: 'ada', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_player' },
    { actorId: 'dead_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_dead' },
    { actorId: 'hidden_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_hidden' },
    { actorId: 'indoor_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_indoor' },
    { actorId: 'upstairs_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_upstairs' },
    { actorId: 'unbanked_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_unbanked' },
    { actorId: 'ok_npc', siteKey: wrongWorldKey, observedAt: ORIGIN_SEC, commandId: 'c_world' },
    { actorId: 'ok_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_overflow' },
    getterReq,
  ];
  h.update();
  assert.equal(getterCalled, false);
  assert.equal(reports.get('c_ghost').reason, 'invalid_actor');
  assert.equal(reports.get('c_player').reason, 'invalid_actor');
  assert.equal(reports.get('c_dead').reason, 'actor_dead');
  assert.equal(reports.get('c_hidden').reason, 'not_visible');
  assert.equal(reports.get('c_indoor').reason, 'domain_mismatch');
  assert.equal(reports.get('c_upstairs').reason, 'floor_mismatch');
  assert.equal(reports.get('c_unbanked').reason, 'no_inventory');
  assert.equal(h.inv.hasActor('unbanked_npc'), false);
  assert.equal(h.inv.hasActor('ghost'), false);
  assert.equal(reports.get('c_world').reason, 'cross_world_identity');
  assert.equal(reports.get('c_overflow').reason, 'busy');
  assert.equal(reports.get('c_overflow').retryable, true);
  assert.equal(reports.get('c_getter').reason, 'invalid_request');

  // Version mismatch, missing site, future timestamp, full bag, denied, occluded, out of range.
  allowForage = (req) => req.actorId !== 'denied_npc';
  sightCheck = (actor) => actor.id !== 'blind_npc';
  queue = [
    { actorId: 'ok_npc', siteKey: wrongVerKey, observedAt: ORIGIN_SEC, commandId: 'c_ver' },
    { actorId: 'ok_npc', siteKey: missingSiteKey, observedAt: ORIGIN_SEC, commandId: 'c_missing' },
    { actorId: 'ok_npc', siteKey, observedAt: ORIGIN_SEC + 999, commandId: 'c_future' },
    { actorId: 'full_bag_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_full' },
    { actorId: 'denied_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_denied' },
    { actorId: 'blind_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_blind' },
    { actorId: 'far_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_retry_same' },
  ];
  h.update();
  assert.equal(reports.get('c_ver').reason, 'version_mismatch');
  assert.equal(reports.get('c_missing').reason, 'unbound');
  assert.equal(reports.get('c_future').reason, 'stale_observation');
  assert.equal(reports.get('c_full').reason, 'INVENTORY_FULL');
  assert.equal(reports.get('c_denied').reason, 'denied');
  assert.equal(reports.get('c_blind').reason, 'occluded');
  assert.equal(reports.get('c_retry_same').reason, 'out_of_range');
  assert.equal(bramble.source.inspect(bramble.plant.id, bramble.plant.site.portId).remaining, 1);

  // Direct AtomicWorld.execute also rejects cross-domain actor on plant host.
  const directCross = h.game.atomicWorld.execute({
    actorId: 'indoor_npc',
    hostId: bramble.host.id,
    portId: bramble.plant.site.portId,
    verb: 'gather',
    commandId: 'direct_indoor',
    sequence: 1,
    expectedRevision: h.inv.getRevision(),
  }, registry.get('indoor_npc'));
  assert.equal(directCross.ok, false);

  // Occupied lease rejects with retryable occupied + holderId.
  const port = { id: bramble.plant.site.portId, kind: 'resource', socket: 'pick' };
  const held = h.game.atomicWorld.lease.acquire({ id: 'ada', position: { ...contact }, floorId: 0, domainId: 0 }, bramble.host, port);
  assert.equal(held.ok, true);
  queue = [{ actorId: 'ok_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_occ' }];
  h.update();
  assert.equal(reports.get('c_occ').reason, 'occupied');
  assert.equal(reports.get('c_occ').holderId, 'ada');
  h.game.atomicWorld.lease.release('ada', 'leave');

  // Move far_npc into range and retry with the exact same commandId -> succeeds once!
  registry.get('far_npc').position = { ...contact };
  queue = [{ actorId: 'far_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_retry_same' }];
  h.update();
  assert.equal(reports.get('c_retry_same').ok, true);
  assert.equal(h.inv.getItemCount('far_npc', 'sweet_forest_berry'), 1);

  // Replay and conflicting commandId.
  queue = [{ actorId: 'far_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_retry_same' }];
  h.update();
  assert.equal(reports.get('c_retry_same').replay, true);
  assert.equal(h.inv.getItemCount('far_npc', 'sweet_forest_berry'), 1);

  queue = [{ actorId: 'ok_npc', siteKey, observedAt: ORIGIN_SEC, commandId: 'c_retry_same' }];
  h.update();
  assert.equal(reports.get('c_retry_same').reason, 'command_conflict');
  assert.equal(h.inv.getItemCount('ok_npc', 'sweet_forest_berry'), 0);

  // forage: false never calls drain.
  let offDrains = 0;
  const off = makeHarness(t, { plants: { forage: false, development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } } });
  off.game.unifiedWorld = { wild: { drainForageRequests: () => { offDrains += 1; return []; } }, dispose() {} };
  off.update();
  assert.equal(offDrains, 0);
});

test('multiplayer room: unnegotiated room stays legacy; negotiated room keeps growth host-only and guest read-only', async (t) => {
  const routes = new Map();
  let guestDrains = 0;
  const host = makeHarness(t, {
    worldId: WORLD_ID,
    heroPos: [4, 0, 4.6],
    plants: {
      development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC }, negotiated: false },
    },
  });
  const guest = makeHarness(t, {
    worldId: OTHER_WORLD_ID,
    heroPos: [4, 0, 4.6],
    plants: {
      development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC }, negotiated: true },
      forage: { drain: () => { guestDrains += 1; return []; } },
    },
  });
  host.update();
  guest.update();
  const mkSession = (f, peerId, actorId, desc, map = routes, extra = {}) => {
    const s = new HostAuthoritativeSession({
      transport: makeMemoryTransport(map, peerId),
      localPeerId: peerId,
      localActorId: actorId,
      worldDescriptor: desc,
      inventoryService: f.inv,
      getAtomicWorld: () => f.game.atomicWorld,
      externalServicesOwnedByCaller: true,
      ...extra,
    });
    f.game.multiplayerRuntime = { session: s };
    t.after(async () => s.dispose());
    return s;
  };
  const hs = mkSession(host, 'host', 'ada', { worldId: WORLD_ID });
  const gs = mkSession(guest, 'p2', 'bea', { worldId: WORLD_ID });
  const initialPosition = { x: 4, y: 0, z: 4.6 };
  await hs.joinRoom('grove', { role: 'host', initialPosition });
  await gs.joinRoom('grove', { role: 'client', hostPeerId: 'host', initialPosition });
  await flush();
  await flush();

  // Unnegotiated room keeps legacy on both host and guest.
  host.worldClock.advanceBy(2 * SECONDS_PER_DAY, 'exploration');
  host.update();
  assert.equal(host.game.atomicWorld.plants.isDevelopmentActive(), false);
  assert.equal(host.game.atomicWorld.plants.getDevelopmentStatus().reason, 'unnegotiated_room');
  assert.equal(host.rowBySpecies('maple').plant.development, undefined);
  await hs.leaveRoom();
  await gs.leaveRoom();

  // Negotiated room: host grows maple to stage 2 and publishes stage index; guest is read-only.
  const routes2 = new Map();
  const host2 = makeHarness(t, {
    worldId: WORLD_ID,
    heroPos: [4, 0, 4.6],
    plants: {
      development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } },
    },
  });
  const guest2 = makeHarness(t, {
    worldId: OTHER_WORLD_ID,
    heroPos: [4, 0, 4.6],
    plants: {
      development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } },
      forage: { drain: () => { guestDrains += 1; return []; } },
    },
  });
  host2.update();
  const mapleDigest = host2.game.atomicWorld.plants.getDevelopmentStatus().digest;
  assert.match(mapleDigest, /^[0-9a-f]{32}$/);
  const plantDevelopment = { version: 1, digest: mapleDigest };
  const hs2 = mkSession(host2, 'host2', 'ada', { worldId: WORLD_ID }, routes2, { plantDevelopment });
  const gs2 = mkSession(guest2, 'p2_2', 'bea', { worldId: WORLD_ID }, routes2, { plantDevelopment });
  guestDrains = 0;
  await hs2.joinRoom('grove2', { role: 'host', initialPosition, regionId: 'grove_02', locked: true });
  await gs2.joinRoom('grove2', { role: 'client', hostPeerId: 'host2', initialPosition, regionId: 'grove_02' });
  await flush();
  await flush();
  assert.equal(hs2.plantDevelopmentAgreement()?.version, 1);
  assert.equal(hs2.plantDevelopmentAgreement()?.digest, mapleDigest);
  assert.deepEqual(gs2.plantDevelopmentAgreement(), hs2.plantDevelopmentAgreement());

  host2.update();
  await flush();
  guest2.update();
  assert.equal(host2.rowBySpecies('maple').devStageIndex, 0);
  assert.equal(guest2.rowBySpecies('maple').devStageIndex, 0);
  assert.equal(guest2.rowBySpecies('maple').plant.development.shapeSeed,
    host2.rowBySpecies('maple').plant.development.shapeSeed);

  // Guest advancing its own clock does NOT mutate maple stage, cannot gather locally, and never drains forage.
  guest2.worldClock.advanceBy(2 * SECONDS_PER_DAY, 'exploration');
  guest2.update();
  assert.equal(guest2.game.atomicWorld.plants.isDevelopmentActive(), false);
  assert.equal(guest2.rowBySpecies('maple').devStageIndex, 0);
  assert.equal(guestDrains, 0);
  const gBramble = guest2.rowBySpecies('bramble');
  assert.equal(gBramble.source, undefined);
  assert.equal(guest2.game.atomicWorld.plants.gather(
    { hostId: gBramble.plant.id, portId: gBramble.plant.site.portId, actorId: 'bea', verb: 'gather' },
    { actor: guest2.hero, simMs: 0 }
  ).reason, 'denied');
  assert.equal(guest2.game.atomicWorld.execute({
    actorId: 'bea',
    hostId: gBramble.plant.id,
    portId: gBramble.plant.site.portId,
    verb: 'gather',
    commandId: 'guest_local',
    sequence: 1,
    expectedRevision: 0,
  }).reason, 'unavailable');

  // Host advances to stage 2 and syncs publicScene (with no private/seed leaks).
  host2.worldClock.advanceBy(2 * SECONDS_PER_DAY, 'exploration');
  host2.update();
  await flush();
  await flush();
  const sceneJson = JSON.stringify(host2.game.atomicWorld.publicScene());
  assert.doesNotMatch(sceneJson, /remaining|readyAtMs|eventId|sweet_forest_berry|turn19-living-stand/);
  guest2.update();
  assert.equal(host2.rowBySpecies('maple').devStageIndex, 2);
  assert.equal(guest2.rowBySpecies('maple').devStageIndex, 2);
  assert.equal(guest2.rowBySpecies('maple').plant.development.shapeSeed,
    host2.rowBySpecies('maple').plant.development.shapeSeed);

  // Guest submits berry harvest through real room port; replay and host race pay once.
  const pick = guest2.game.atomicWorld.plants.nearest(guest2.hero);
  assert.ok(pick);
  const won = await gs2.submitCommand('interaction/port', pick.intent, { commandId: 'guest_pick_1' });
  assert.equal(won.ok, true, JSON.stringify(won));
  assert.equal((await gs2.submitCommand('interaction/port', pick.intent, { commandId: 'guest_pick_1' })).idempotentReplay, true);
  assert.equal((await host2.game.atomicWorld.request('ada', pick.intent)).ok, false);
  assert.equal(host2.inv.getItemCount('bea', 'sweet_forest_berry'), 1);
  assert.equal(host2.inv.getItemCount('ada', 'sweet_forest_berry'), 0);

  await gs2.leaveRoom();
  await hs2.leaveRoom();
});

const ALT_MAPLE_SPEC = {
  ...MAPLE_SPEC,
  stages: MAPLE_SPEC.stages.map((s, i) => (i === 0 ? { ...s, heightM: [1.7, 1.9] } : s)),
};

function attachRoomSession(t, harness, peerId, actorId, desc, routes, extra = {}) {
  const session = new HostAuthoritativeSession({
    transport: makeMemoryTransport(routes, peerId),
    localPeerId: peerId,
    localActorId: actorId,
    worldDescriptor: desc,
    inventoryService: harness.inv,
    getAtomicWorld: () => harness.game.atomicWorld,
    externalServicesOwnedByCaller: true,
    ...extra,
  });
  harness.game.multiplayerRuntime = { session };
  t.after(async () => session.dispose());
  return session;
}

test('multiplayer development mirror: default-off, digest emission, negotiation, mismatch, and stale-stage cleanup', async (t) => {
  const initialPosition = { x: 4, y: 0, z: 4.6 };
  const makeDev = (extra = {}) => ({ version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC }, ...extra });
  const digestProbe = makeHarness(t, { plants: { development: makeDev() } });
  const mapleDigest = digestProbe.game.atomicWorld.plants.getDevelopmentStatus().digest;
  assert.match(mapleDigest, /^[0-9a-f]{32}$/);
  const altProbe = makeHarness(t, { plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: ALT_MAPLE_SPEC } } } });
  const altDigest = altProbe.game.atomicWorld.plants.getDevelopmentStatus().digest;
  assert.notEqual(altDigest, mapleDigest);

  // Unnegotiated/unlocked rooms stay disabled; local opt-out overrides a locked session agreement;
  // local negotiated:true and stray plantDevelopmentVersion cannot spoof admission; version conflict fails closed.
  for (const [label, devOpt, sessionPd, locked, expectedReason, strayVer] of [
    ['default_omitted', makeDev(), undefined, false, 'unnegotiated_room', undefined],
    ['unlocked_room', makeDev(), { version: 1, digest: mapleDigest }, false, 'unnegotiated_room', undefined],
    ['spoofed_local_true', makeDev({ negotiated: true }), undefined, false, 'unnegotiated_room', 1],
    ['explicit_false', makeDev({ negotiated: false }), { version: 1, digest: mapleDigest }, true, 'unnegotiated_room', undefined],
    ['room_ver_conflict', makeDev({ negotiated: true }), { version: 2, digest: mapleDigest }, true, 'agreement_version_mismatch', undefined],
    ['fn_false', makeDev({ negotiated: () => false }), { version: 1, digest: mapleDigest }, true, 'unnegotiated_room', undefined],
    ['fn_throw', makeDev({ negotiated: () => { throw new Error('neg_fail'); } }), { version: 1, digest: mapleDigest }, true, 'unnegotiated_room', undefined],
  ]) {
    const routes = new Map();
    const h = makeHarness(t, { startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY, plants: { development: devOpt } });
    h.update();
    const hs = attachRoomSession(
      t,
      h,
      'h_' + label,
      'ada',
      { worldId: WORLD_ID },
      routes,
      sessionPd ? { plantDevelopment: sessionPd } : {}
    );
    if (strayVer !== undefined) hs.plantDevelopmentVersion = strayVer;
    await hs.joinRoom('r_' + label, { role: 'host', initialPosition, regionId: 'grove_01', locked });
    h.update();
    const plants = h.game.atomicWorld.plants;
    assert.equal(plants.isDevelopmentActive(), false, label);
    assert.equal(plants.getDevelopmentStatus().reason, expectedReason, label);
    const pub = plants.publicScene();
    assert.equal(Object.hasOwn(pub, 'development'), false, label);
    assert.ok(pub.rows.every((pair) => Array.isArray(pair) && pair.length === 2), label);
    await hs.leaveRoom();
  }

  // Real locked RoomCapabilities plantDevelopment handshake negotiates when negotiated is omitted; host emits deterministic digest.
  const routes = new Map();
  const host = makeHarness(t, {
    startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY,
    heroPos: [4, 0, 4.6],
    plants: { development: makeDev() },
  });
  let allowGuest = true;
  const guest = makeHarness(t, {
    worldId: OTHER_WORLD_ID,
    heroPos: [4, 0, 4.6],
    plants: { development: makeDev({ negotiated: () => allowGuest }) },
  });
  host.update();
  const plantDevelopment = { version: 1, digest: mapleDigest };
  const hs = attachRoomSession(t, host, 'host_d', 'ada', { worldId: WORLD_ID }, routes, { plantDevelopment });
  const gs = attachRoomSession(t, guest, 'guest_d', 'bea', { worldId: WORLD_ID }, routes, { plantDevelopment });
  await hs.joinRoom('grove_digest', { role: 'host', initialPosition, regionId: 'grove_01', locked: true });
  await gs.joinRoom('grove_digest', { role: 'client', hostPeerId: 'host_d', initialPosition, regionId: 'grove_01' });
  await flush();
  await flush();
  assert.deepEqual(gs.plantDevelopmentAgreement(), hs.plantDevelopmentAgreement());
  assert.equal(hs.plantDevelopmentAgreement()?.digest, mapleDigest);
  host.update();
  await flush();
  guest.update();

  const hostPlants = host.game.atomicWorld.plants;
  const guestPlants = guest.game.atomicWorld.plants;
  const pubScene = hostPlants.publicScene();
  const persistedDigest = hostPlants.serialize().development.digest;
  assert.deepEqual(Object.keys(pubScene.development).sort(), ['digest', 'stages', 'version']);
  assert.match(pubScene.development.digest, /^[a-f0-9]{32}$/);
  assert.equal(pubScene.development.digest, persistedDigest);
  assert.equal(pubScene.development.digest, hostPlants.getDevelopmentStatus().digest);
  assert.ok(pubScene.rows.every((pair) => Array.isArray(pair) && pair.length === 2));
  assert.equal(guestPlants.isRemoteDevelopmentActive(), true);
  assert.deepEqual(
    { ok: guestPlants.getDevelopmentStatus().ok, mirrored: guestPlants.getDevelopmentStatus().mirrored, reason: guestPlants.getDevelopmentStatus().reason },
    { ok: true, mirrored: true, reason: 'remote_mirrored' }
  );
  assert.equal(guest.rowBySpecies('maple').devStageIndex, 2);

  // Dynamic negotiation revocation evicts stale stage 2 and drops remote.development on update.
  allowGuest = false;
  assert.equal(guestPlants.isRemoteDevelopmentActive(), false);
  assert.equal(guestPlants.getDevelopmentStatus().reason, 'unnegotiated_room');
  guest.update();
  assert.equal(guestPlants.remote.development, null);
  assert.equal(guest.rowBySpecies('maple').plant.development, undefined);
  assert.equal(guest.rowBySpecies('maple').devStageIndex, undefined);
  assert.equal(guestPlants.project(guest.rowBySpecies('maple'), guest.hero.position, { remoteDevActive: true }), false);

  // Re-mirror helper: restore negotiation and confirm stage 2 before injecting each rejection case.
  allowGuest = true;
  const remirror = () => {
    guestPlants.receiveScene(structuredClone(pubScene));
    guest.update();
    assert.equal(guestPlants.isRemoteDevelopmentActive(), true);
    assert.equal(guest.rowBySpecies('maple').devStageIndex, 2);
  };

  // Legacy host (no development field), missing digest, invalid digest, version/digest mismatch, malformed.
  const otherDigest = persistedDigest.startsWith('a') ? 'b' + persistedDigest.slice(1) : 'a' + persistedDigest.slice(1);
  const getterScene = structuredClone(pubScene);
  let getterHits = 0;
  Object.defineProperty(getterScene.development, 'digest', {
    enumerable: true,
    get() { getterHits += 1; return persistedDigest; },
  });
  const protoDev = JSON.parse(JSON.stringify({ version: 1, digest: persistedDigest, stages: pubScene.development.stages }));
  Object.defineProperty(protoDev, '__proto__', { value: {}, enumerable: true, configurable: true, writable: true });

  for (const [label, mutate, expectedReason, expectedOk] of [
    ['legacy_host_absent', (s) => { delete s.development; }, 'guest_read_only', true],
    ['missing_digest', (s) => { delete s.development.digest; }, 'missing_remote_development_digest', false],
    ['null_digest', (s) => { s.development.digest = null; }, 'missing_remote_development_digest', false],
    ['invalid_digest_upper', (s) => { s.development.digest = persistedDigest.toUpperCase(); }, 'invalid_remote_development_digest', false],
    ['invalid_digest_short', (s) => { s.development.digest = 'deadbeef'; }, 'invalid_remote_development_digest', false],
    ['invalid_digest_type', (s) => { s.development.digest = 42; }, 'invalid_remote_development_digest', false],
    ['unknown_field', (s) => { s.development.extra = 1; }, 'invalid_remote_development', false],
    ['proto_field', (s) => { s.development = protoDev; }, 'invalid_remote_development', false],
    ['version_mismatch', (s) => { s.development.version = 2; s.development.digest = otherDigest; }, 'remote_development_version_mismatch', false],
    ['digest_mismatch', (s) => { s.development.digest = otherDigest; }, 'remote_development_digest_mismatch', false],
  ]) {
    remirror();
    const bad = structuredClone(pubScene);
    mutate(bad);
    guestPlants.receiveScene(bad);
    assert.equal(guestPlants.rows.size, 0, label + ' clears immediately');
    assert.equal(guestPlants.remote.development, null, label + ' drops stages');
    assert.equal(guestPlants.isRemoteDevelopmentActive(), false, label);
    const st = guestPlants.getDevelopmentStatus();
    assert.equal(st.reason, expectedReason, label);
    assert.equal(st.ok, expectedOk, label);
    assert.equal(st.mirrored, false, label);
    guest.update();
    assert.equal(guest.rowBySpecies('maple').plant.development, undefined, label + ' legacy fallback');
    assert.equal(guest.rowBySpecies('maple').devStageIndex, undefined, label + ' no stale stage');
  }

  remirror();
  guestPlants.receiveScene(getterScene);
  assert.equal(getterHits, 0);
  assert.equal(guestPlants.getDevelopmentStatus().reason, 'invalid_remote_development');
  assert.equal(guestPlants.remote.development, null);

  remirror();
  const outerGetterScene = structuredClone(pubScene);
  delete outerGetterScene.development;
  let outerGetterHits = 0;
  Object.defineProperty(outerGetterScene, 'development', {
    enumerable: true,
    get() { outerGetterHits += 1; return pubScene.development; },
  });
  guestPlants.receiveScene(outerGetterScene);
  assert.equal(outerGetterHits, 0);
  assert.equal(guestPlants.getDevelopmentStatus().reason, 'invalid_remote_development');
  assert.equal(guestPlants.remote.development, null);

  // Live locked session: mismatched session digest & unconfigured legacy session are rejected by RoomCapabilities;
  // admitted guests with drifted local profile, explicit local opt-out, or disabled local PlantWorld fail closed.
  const routesAlt = new Map();
  const hostAlt = makeHarness(t, {
    startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY,
    heroPos: [4, 0, 4.6],
    plants: { development: makeDev() },
  });
  const guestAltHandshake = makeHarness(t, {
    worldId: OTHER_WORLD_ID,
    heroPos: [4, 0, 4.6],
    plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: ALT_MAPLE_SPEC } } },
  });
  const guestAlt = makeHarness(t, {
    worldId: OTHER_WORLD_ID,
    heroPos: [4, 0, 4.6],
    plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: ALT_MAPLE_SPEC } } },
  });
  const guestUnneg = makeHarness(t, {
    worldId: OTHER_WORLD_ID,
    heroPos: [4, 0, 4.6],
    plants: { development: makeDev({ negotiated: false }) },
  });
  const guestLegacyHandshake = makeHarness(t, {
    worldId: OTHER_WORLD_ID,
    heroPos: [4, 0, 4.6],
  });
  const guestLegacyClient = makeHarness(t, {
    worldId: OTHER_WORLD_ID,
    heroPos: [4, 0, 4.6],
  });
  hostAlt.update();
  const hsAlt = attachRoomSession(t, hostAlt, 'host_alt', 'ada', { worldId: WORLD_ID }, routesAlt, { plantDevelopment });
  const gsAltHandshake = attachRoomSession(
    t,
    guestAltHandshake,
    'guest_alt_hs',
    'eve',
    { worldId: WORLD_ID },
    routesAlt,
    { plantDevelopment: { version: 1, digest: altDigest } }
  );
  const gsAlt = attachRoomSession(t, guestAlt, 'guest_alt', 'bea', { worldId: WORLD_ID }, routesAlt, { plantDevelopment });
  const gsUnneg = attachRoomSession(t, guestUnneg, 'guest_unneg', 'cor', { worldId: WORLD_ID }, routesAlt, { plantDevelopment });
  const gsLegacyHandshake = attachRoomSession(t, guestLegacyHandshake, 'guest_leg_hs', 'fay', { worldId: WORLD_ID }, routesAlt);
  const gsLegacy = attachRoomSession(t, guestLegacyClient, 'guest_leg', 'dan', { worldId: WORLD_ID }, routesAlt, { plantDevelopment });
  await hsAlt.joinRoom('grove_alt', { role: 'host', initialPosition, regionId: 'grove_01', locked: true });
  await assert.rejects(
    () => gsAltHandshake.joinRoom('grove_alt', { role: 'client', hostPeerId: 'host_alt', initialPosition, regionId: 'grove_01', joinTimeoutMs: 1200 }),
    /digest_mismatch|incompatible|POLICY_VIOLATION/i
  );
  assert.equal(gsAltHandshake.plantDevelopmentAgreement(), null);
  await assert.rejects(
    () => gsLegacyHandshake.joinRoom('grove_alt', { role: 'client', hostPeerId: 'host_alt', initialPosition, regionId: 'grove_01', joinTimeoutMs: 1200 }),
    /missing_dependency|incompatible|POLICY_VIOLATION/i
  );
  assert.equal(gsLegacyHandshake.plantDevelopmentAgreement(), null);
  await gsAlt.joinRoom('grove_alt', { role: 'client', hostPeerId: 'host_alt', initialPosition, regionId: 'grove_01' });
  await gsUnneg.joinRoom('grove_alt', { role: 'client', hostPeerId: 'host_alt', initialPosition, regionId: 'grove_01' });
  await gsLegacy.joinRoom('grove_alt', { role: 'client', hostPeerId: 'host_alt', initialPosition, regionId: 'grove_01' });
  await flush();
  await flush();
  hostAlt.update();
  await flush();
  guestAlt.update();
  guestUnneg.update();
  guestLegacyClient.update();

  assert.equal(guestAlt.game.atomicWorld.plants.isRemoteDevelopmentActive(), false);
  assert.equal(guestAlt.game.atomicWorld.plants.getDevelopmentStatus().reason, 'agreement_digest_mismatch');
  assert.equal(guestAlt.game.atomicWorld.plants.remote.development, null);
  assert.equal(guestAlt.rowBySpecies('maple').plant.development, undefined);

  assert.equal(guestUnneg.game.atomicWorld.plants.isRemoteDevelopmentActive(), false);
  assert.equal(guestUnneg.game.atomicWorld.plants.getDevelopmentStatus().reason, 'unnegotiated_room');
  assert.equal(guestUnneg.game.atomicWorld.plants.remote.development, null);
  assert.equal(guestUnneg.rowBySpecies('maple').plant.development, undefined);

  assert.equal(guestLegacyClient.game.atomicWorld.plants.isRemoteDevelopmentActive(), false);
  assert.equal(guestLegacyClient.game.atomicWorld.plants.getDevelopmentStatus().reason, 'disabled');
  assert.equal(guestLegacyClient.game.atomicWorld.plants.remote.development, null);
  assert.equal(guestLegacyClient.game.atomicWorld.plants.lastFinding, undefined);
  assert.equal(guestLegacyClient.rowBySpecies('maple').plant.development, undefined);

  // Disposed guest ignores subsequent receiveScene.
  guestAlt.game.atomicWorld.plants.dispose();
  guestAlt.game.atomicWorld.plants.receiveScene(structuredClone(pubScene));
  assert.equal(guestAlt.game.atomicWorld.plants.remote, null);

  await gsLegacy.leaveRoom();
  await gsUnneg.leaveRoom();
  await gsAlt.leaveRoom();
  await hsAlt.leaveRoom();
  await gs.leaveRoom();
  await hs.leaveRoom();
});

test('multiplayer development mirror: locally-blocked guests fail closed to legacy path', async (t) => {
  const initialPosition = { x: 4, y: 0, z: 4.6 };
  const makeDev = (extra = {}) => ({ version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC }, ...extra });

  // Capture a legacy save and a Turn 19 save with matching version/origin.
  const legacySrc = makeHarness(t);
  legacySrc.update();
  const legacySave = captureServices(legacySrc.game);

  const devSrc = makeHarness(t, { plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } } });
  devSrc.update();
  const devSave = captureServices(devSrc.game);

  const diffVerSrc = makeHarness(t, { plants: { development: { version: 2, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } } });
  diffVerSrc.update();
  const diffVerSave = captureServices(diffVerSrc.game);

  const routes = new Map();
  const host = makeHarness(t, {
    startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY,
    heroPos: [4, 0, 4.6],
    plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: MAPLE_SPEC } } },
  });
  host.update();
  const hostDigest = host.game.atomicWorld.plants.getDevelopmentStatus().digest;
  assert.match(hostDigest, /^[0-9a-f]{32}$/);
  const plantDevelopment = { version: 1, digest: hostDigest };
  const hs = attachRoomSession(t, host, 'host_blk', 'ada', { worldId: WORLD_ID }, routes, { plantDevelopment });
  await hs.joinRoom('grove_blk', { role: 'host', initialPosition, regionId: 'grove_01', locked: true });
  host.update();
  const pubScene = host.game.atomicWorld.plants.publicScene();
  assert.equal(pubScene.development.stages[0][1], 2);

  const cases = [
    ['unsupported_storage', makeDev({ storageSupported: false }), null, 'unsupported_storage', false],
    ['missing_origin', { version: 1, profiles: { maple: MAPLE_SPEC } }, null, 'missing_development_origin', false],
    ['legacy_save', makeDev(), legacySave, 'legacy_save', true],
    ['origin_mismatch', makeDev({ originSec: ORIGIN_SEC + 10 }), devSave, 'development_origin_mismatch', false],
    ['save_version_mismatch', makeDev(), diffVerSave, 'development_version_mismatch', false],
  ];

  for (const [label, devOpt, save, expectedReason, expectedOk] of cases) {
    const guest = makeHarness(t, { heroPos: [4, 0, 4.6], plants: { development: devOpt } });
    if (save) {
      restoreServices(guest.game, structuredClone(save));
      guest.connect();
    }
    const gs = attachRoomSession(t, guest, 'g_' + label, 'bea', { worldId: WORLD_ID }, routes, { plantDevelopment });
    await gs.joinRoom('grove_blk', { role: 'client', hostPeerId: 'host_blk', initialPosition, regionId: 'grove_01' });
    assert.deepEqual(gs.plantDevelopmentAgreement(), hs.plantDevelopmentAgreement(), label);
    await flush();
    guest.game.atomicWorld.plants.receiveScene(structuredClone(pubScene));
    guest.update();
    const gp = guest.game.atomicWorld.plants;
    assert.equal(gp.isRemoteDevelopmentActive(), false, label);
    assert.equal(gp.remote.development, null, label);
    const st = gp.getDevelopmentStatus();
    assert.equal(st.reason, expectedReason, label);
    assert.equal(st.ok, expectedOk, label);
    assert.equal(Boolean(st.mirrored), false, label);
    assert.equal(guest.rowBySpecies('maple').plant.development, undefined, label);
    await gs.leaveRoom();
  }

  await hs.leaveRoom();
});

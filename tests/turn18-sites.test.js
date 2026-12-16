import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene, Vector3 } from 'three';

import { WorldClock } from '../src/time/index.js';
import { readFrame, subject } from '../src/domain/world/WorldContext.js';
import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import {
  EconomyLedger,
  ProductionService,
  TransactionCoordinator,
} from '../src/domain/economy/index.js';
import { ALL_ITEMS_CATALOG } from '../src/rules/UnifiedRulesAndNarrativeBridge.js';
import {
  ENCOUNTER_VISIBILITY_MODES,
  createRegionRngStreams,
} from '../src/world/generation/WorldRngStreams.js';
import { formatRegionKeyToken } from '../src/world/regions/RegionCheckpointManager.js';
import { compileSiteRules } from '../src/world/placement/SiteRules.js';
import { createSettlementTopology } from '../src/world/topology/SettlementTopology.js';
import { planRegion } from '../src/world/topology/WildernessPlanner.js';
import {
  canonicalRegionKey,
  createSiteRoll,
  gatherFact,
  knownFoodFromSites,
  siteSubject,
  siteSubjectId,
} from '../src/world/placement/SiteSubjects.js';
import { createPlantSource } from '../src/world/botany/PlantSource.js';
import { WildernessStream } from '../src/app/WildernessStream.js';
import { captureServices, connectAtomicWorld, restoreServices } from '../src/app/SessionServices.js';
import { connectInteriorRuntime } from '../src/app/InteriorFurnishingRuntimeAdapter.js';

const WORLD_ID = 'world_turn18k001';
const OTHER_WORLD_ID = 'world_turn18k999';
const WORLD_SEED = 'CINDER-18K-WETLAND';

const wetlandRules = compileSiteRules([
  {
    id: 'wetland_edge_forage',
    uses: ['forage'],
    biomes: ['swamp'],
    requires: ['wetland_edge'],
    forbids: ['protected', 'corridor'],
    maxSlope: 0.25,
    clearanceM: 1,
    rings: ['R2', 'R3'],
  },
]);

const berrySpec = {
  id: 'marsh_bramble',
  use: 'forage',
  species: 'bramble',
  itemId: 'sweet_forest_berry',
  cardId: 'sweet_forest_berry',
  portId: 'crop',
  from: ['grove'],
  conditions: ['fruit_ripe'],
  durability: 1,
  portions: 1,
  regrowMs: 7200000,
  perennial: true,
  edible: true,
  capabilities: ['gather', 'forage'],
  radiusM: 1,
  minMoisture01: 0.65,
  chance: 1,
};

function makeClock(gameSec = 36000) {
  return new WorldClock({ totalGameSeconds: gameSec });
}

function makeFrame(clock, overrides = {}) {
  return readFrame({
    worldId: WORLD_ID,
    authority: 'solo',
    clock,
    tick: 1,
    simMs: 0,
    round: 0,
    paused: false,
    ...overrides,
  });
}

function makeLegacyRoll(seed) {
  return key => {
    let h = 2166136261;
    for (const c of seed + '/' + key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

function wetEdgeTerrain(p, overrides = {}) {
  return {
    biomeId: 'swamp',
    heightM: 2.0,
    slope: 0.08,
    waterLevelM: 1.85,
    walkable: true,
    isWater: false,
    isLava: false,
    roadFactor: 0,
    features: ['wetland_edge'],
    moisture01: 0.85,
    ...overrides,
  };
}

function plantSoil(x, z, overrides = {}) {
  return { groundY: 2.0, normal: [0, 1, 0], material: 'loam', waterY: 1.85, ...overrides };
}

function playPlantHarness(t, {
  placements,
  siteGeneration,
  seed = WORLD_SEED,
  sample = plantSoil,
  worldId = WORLD_ID,
  onFact,
  factContext,
  isFood,
  atomic,
  chunks = [['0,0', { cx: 0, cz: 0 }]],
  heroPos = [4, 2.0, 5],
} = {}) {
  const scene = new Scene();
  const rootGroup = new Group();
  scene.add(rootGroup);
  const worldClock = makeClock(36000);
  const inventoryService = new InventoryService({ itemCatalog: ALL_ITEMS_CATALOG });
  const productionService = new ProductionService({ inventoryService });
  const economyLedger = new EconomyLedger();
  const transactionCoordinator = new TransactionCoordinator({
    inventoryService,
    productionService,
    economyLedger,
  });
  const party = ['hero', 'friend'].map(id => ({
    id,
    hp: 20,
    position: new Vector3(...heroPos),
    floorId: 0,
    domainId: 0,
    yaw: Math.PI,
  }));
  for (const p of party) inventoryService.ensureActor(p.id, []);
  const hero = party[0];
  const loadedChunks = new Map(chunks);
  const frame = { seconds: 0, wind: [1, 0, 0] };
  const chunkStreamer = {
    rootGroup,
    loadedChunks,
    microFoliage: { group: rootGroup, plantFrame: () => frame },
  };
  const worldDirector = { seed, chunkStreamer, samplePlantTerrain: sample };
  const plantOpts = {
    ...(placements !== undefined ? { placements } : {}),
    ...(siteGeneration !== undefined ? { siteGeneration } : {}),
    ...(onFact !== undefined ? { onFact } : {}),
    ...(factContext !== undefined ? { factContext } : {}),
    ...(isFood !== undefined ? { isFood } : {}),
  };
  const game = {
    party,
    seed,
    activeWorldId: worldId,
    worldClock,
    renderer3d: { scene },
    spatialWorld: new SpatialWorld(),
    worldDirector,
    inventoryService,
    productionService,
    transactionCoordinator,
    economyLedger,
    worldPorts: { plants: plantOpts, atomic },
    pendingUnifiedWorld: { version: 1, simMs: 0 },
  };
  connectInteriorRuntime(game, worldId, seed, true);
  const connect = () => connectAtomicWorld(game, game.interiorFurnitureController);
  const update = (underground = false) => connect().plants.update(hero, underground);
  const world = connect();
  update();
  t.after(async () => {
    game.atomicWorld?.dispose();
    await game.interiorFurnitureController.dispose();
    game.spatialWorld.dispose();
    for (const s of [transactionCoordinator, economyLedger, productionService, inventoryService]) {
      s.dispose();
    }
  });
  return { game, hero, world, worldClock, loadedChunks, update, inv: inventoryService, connect };
}

test('reference exemplar: wetland-edge plant spawns only outside hub protection, steep slopes and reserved corridors', () => {
  const topology = createSettlementTopology({
    roads: [{ a: { x: 2000, z: 2032 }, b: { x: 2128, z: 2032 }, halfWidthM: 10 }],
    protectedPolygons: [
      {
        vertices: [
          { x: 2080, z: 2080 },
          { x: 2120, z: 2080 },
          { x: 2120, z: 2120 },
          { x: 2080, z: 2120 },
        ],
        marginM: 4,
      },
    ],
  });

  const generation = {
    enabled: true,
    worldId: WORLD_ID,
    worldSeed: WORLD_SEED,
    generatorVersion: 2,
    stream: 'ecology',
    cellM: 16,
    maxClearanceM: 1,
    rules: wetlandRules,
    specs: [berrySpec],
    reservedCorridors: [
      { from: { x: 2048, z: 2000 }, to: { x: 2048, z: 2128 }, halfWidthM: 8 },
    ],
  };

  // Inside fixed capital hub_grand_freeport around (45, 620): strictly empty.
  const hubSites = planRegion({
    region: { regionId: 'hub/0/0', min: { x: -40, y: 0, z: 540 }, max: { x: 120, y: 0, z: 700 } },
    topology,
    sampleTerrain: wetEdgeTerrain,
    generation,
  });
  assert.equal(hubSites.length, 0);

  // Far outer region with valid wetland edge plus road, corridor, steep slope, dry patch, and protected polygon.
  const sampleMixed = p => {
    if (p.x < 2016) return wetEdgeTerrain(p, { slope: 0.48 });
    if (p.z >= 2000 && p.z < 2016) return wetEdgeTerrain(p, { moisture01: 0.25 });
    if (p.x >= 2016 && p.x < 2032 && p.z >= 2064) return wetEdgeTerrain(p, { features: [] });
    if (p.x >= 2064 && p.x < 2080 && p.z >= 2096) return wetEdgeTerrain(p, { isWater: true, heightM: 1.5 });
    return wetEdgeTerrain(p);
  };

  const region = { regionId: 'outer/wet/1', min: { x: 2000, y: 0, z: 2000 }, max: { x: 2128, y: 0, z: 2128 } };
  const sites = planRegion({ region, topology, sampleTerrain: sampleMixed, generation });
  assert.ok(sites.length > 0, 'expected gatherable wetland-edge plants on eligible tiles');

  for (const s of sites) {
    assert.ok(s.center.x >= 2016, `steep slope rejected: x=${s.center.x}`);
    assert.ok(s.center.z >= 2016, `dry tile rejected: z=${s.center.z}`);
    assert.ok(Math.abs(s.center.z - 2032) > 10, `road corridor rejected: z=${s.center.z}`);
    assert.ok(Math.abs(s.center.x - 2048) > 8, `reserved corridor rejected: x=${s.center.x}`);
    assert.ok(!(s.center.x >= 2075 && s.center.z >= 2075), 'protected polygon rejected');
    assert.ok(s.slope <= 0.25);
    assert.ok(s.moisture01 >= 0.65);
    assert.equal(s.regionId, 'outer/wet/1');
    assert.equal(s.regionKey.token, formatRegionKeyToken({ worldId: WORLD_ID, domainId: 0, floorId: 0, regionId: 'outer/wet/1' }));
    assert.equal(s.subject.kind, 'site');
    assert.equal(Object.isFrozen(s.subject), true);
    assert.ok(s.subject.tags.includes('wetland_edge'));
    assert.ok(s.subject.tags.includes('gatherable'));
    assert.ok(s.subject.tags.includes('available'));
    assert.ok(s.subject.tags.includes('food'));
    assert.ok(s.subject.tags.includes('food_available'));
    assert.ok(s.subject.tags.includes('capability:gather'));
    assert.equal(s.subject.values.bound, 1);
    assert.equal(s.subject.values.available, 1);
    assert.equal(s.subject.values.food, 1);
  }
});

test('legacy planRegion seed distribution is preserved when generation is absent or disabled', () => {
  const topology = createSettlementTopology();
  const region = { regionId: 'outer/8/8', min: { x: 2000, y: 0, z: 2000 }, max: { x: 2750, y: 0, z: 2750 } };
  const sample = () => ({
    biomeId: 'swamp',
    heightM: 4,
    slope: 0.05,
    waterLevelM: 0,
    walkable: true,
    isWater: false,
    isLava: false,
    roadFactor: 0,
    features: [],
  });
  const densityByRing = { R1: 0, R2: 12, R3: 16 };
  const callsA = [];
  const baseRoll = makeLegacyRoll('legacy-seed-77');
  const trackedA = key => { callsA.push(key); return baseRoll(key); };
  const legacy = planRegion({ region, topology, roll: trackedA, sampleTerrain: sample, densityByRing });

  const callsB = [];
  const trackedB = key => { callsB.push(key); return baseRoll(key); };
  const disabled = planRegion({
    region,
    topology,
    roll: trackedB,
    sampleTerrain: sample,
    densityByRing,
    generation: { enabled: false, worldId: WORLD_ID, worldSeed: 'other-seed', specs: [berrySpec], rules: wetlandRules },
  });

  assert.ok(legacy.length > 0);
  assert.deepEqual(disabled, legacy);
  assert.deepEqual(callsB, callsA);
  assert.equal('subject' in legacy[0], false);
  assert.equal('regionKey' in legacy[0], false);
});

test('named RNG streams stay isolated, never advance parent counters, and reject guest-redacted encounter stream', () => {
  const topology = createSettlementTopology();
  const region = { regionId: 'outer/iso/0', min: { x: 2400, y: 0, z: 2400 }, max: { x: 2496, y: 0, z: 2496 } };
  const streamsA = createRegionRngStreams({ worldSeed: WORLD_SEED, generatorVersion: 2, regionId: 'shared' });
  const streamsB = createRegionRngStreams({ worldSeed: WORLD_SEED, generatorVersion: 2, regionId: 'shared' });

  // Advance unrelated sibling streams heavily before planning.
  for (let i = 0; i < 200; i += 1) {
    streamsB.terrain.nextFloat();
    streamsB.economy.nextFloat();
    streamsB.population.nextFloat();
    streamsB.settlement.nextFloat();
  }

  const run = streams => planRegion({
    region,
    topology,
    sampleTerrain: wetEdgeTerrain,
    generation: {
      enabled: true,
      worldId: WORLD_ID,
      generatorVersion: 2,
      stream: 'ecology',
      streams,
      cellM: 16,
      maxClearanceM: 1,
      rules: wetlandRules,
      specs: [berrySpec],
    },
  });

  const outA = run(streamsA);
  const outB = run(streamsB);
  assert.ok(outA.length > 0);
  assert.deepEqual(outA, outB);
  assert.deepEqual(streamsA.snapshotDrawCounts(), {
    terrain: 0,
    settlement: 0,
    population: 0,
    economy: 0,
    ecology: 0,
    encounter: 0,
  });
  assert.equal(streamsB.snapshotDrawCounts().ecology, 0);

  // Guest-redacted encounter stream must fail loudly, not return NaN or silently skip.
  const redacted = createRegionRngStreams(
    { worldSeed: WORLD_SEED, generatorVersion: 2, regionId: 'shared' },
    { encounterVisibility: ENCOUNTER_VISIBILITY_MODES.GUEST_REDACTED }
  );
  const roller = createSiteRoll({
    worldId: WORLD_ID,
    generatorVersion: 2,
    regionId: 'shared',
    stream: 'encounter',
    streams: redacted,
  });
  assert.equal(roller.ok, undefined);
  const drawn = roller.roll('cell-0', 'x', 0);
  assert.deepEqual(drawn, { ok: false, reason: 'redacted_stream' });
  assert.throws(
    () => planRegion({
      region,
      topology,
      sampleTerrain: wetEdgeTerrain,
      generation: {
        enabled: true,
        worldId: WORLD_ID,
        generatorVersion: 2,
        stream: 'encounter',
        streams: redacted,
        cellM: 16,
        maxClearanceM: 1,
        rules: wetlandRules,
        specs: [berrySpec],
      },
    }),
    /redacted_stream/
  );
});

test('cross-boundary ownership is single-owner, order-invariant, and matches monolithic planning under tight conflicts', () => {
  const topology = createSettlementTopology();
  const tightRules = compileSiteRules([
    {
      id: 'tight_forage',
      uses: ['forage'],
      biomes: ['swamp'],
      requires: ['wetland_edge'],
      forbids: [],
      maxSlope: 0.25,
      clearanceM: 6,
      rings: ['R2', 'R3'],
    },
  ]);
  const generation = {
    enabled: true,
    worldId: WORLD_ID,
    worldSeed: 'border-conflict-seed',
    generatorVersion: 2,
    stream: 'ecology',
    cellM: 8,
    maxClearanceM: 6,
    rules: tightRules,
    specs: [berrySpec],
  };

  // Misaligned split at x = 2205 (not a multiple of cellM = 8) plus custom region names.
  const west = { regionId: 'west_marsh', min: { x: 2160, y: 0, z: 2160 }, max: { x: 2205, y: 0, z: 2224 } };
  const east = { regionId: 'east_marsh', min: { x: 2205, y: 0, z: 2160 }, max: { x: 2256, y: 0, z: 2224 } };
  const whole = { regionId: 'whole_marsh', min: { x: 2160, y: 0, z: 2160 }, max: { x: 2256, y: 0, z: 2224 } };

  const stripRegion = list => list.map(s => ({
    siteId: s.siteId,
    center: s.center,
    specId: s.specId,
    placementId: s.placementId,
    ruleIds: s.ruleIds,
  })).sort((a, b) => (a.siteId < b.siteId ? -1 : a.siteId > b.siteId ? 1 : 0));

  const mono = planRegion({ region: whole, topology, sampleTerrain: wetEdgeTerrain, generation });
  const w1 = planRegion({ region: west, topology, sampleTerrain: wetEdgeTerrain, generation });
  const e1 = planRegion({ region: east, topology, sampleTerrain: wetEdgeTerrain, generation });
  const e2 = planRegion({ region: east, topology, sampleTerrain: wetEdgeTerrain, generation });
  const w2 = planRegion({ region: west, topology, sampleTerrain: wetEdgeTerrain, generation });

  assert.ok(mono.length > 0);
  assert.ok(w1.length > 0 && e1.length > 0);
  const westIds = new Set(w1.map(s => s.siteId));
  for (const s of e1) assert.equal(westIds.has(s.siteId), false, `duplicate owner for ${s.siteId}`);
  assert.deepEqual(stripRegion([...w1, ...e1]), stripRegion(mono));
  assert.deepEqual(stripRegion([...e2, ...w2]), stripRegion(mono));
  assert.deepEqual(w1, w2);
  assert.deepEqual(e1, e2);
});

test('same-cell multi-floor and multi-domain layers produce distinct identities and isolated local food', () => {
  const topology = createSettlementTopology();
  const generation = {
    enabled: true,
    worldId: WORLD_ID,
    worldSeed: WORLD_SEED,
    generatorVersion: 2,
    stream: 'ecology',
    cellM: 16,
    maxClearanceM: 1,
    rules: wetlandRules,
    specs: [berrySpec],
  };
  const floor0Region = {
    regionId: 'stack/0/0',
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    min: { x: 2600, y: 0, z: 2600 },
    max: { x: 2648, y: 6, z: 2648 },
  };
  const floor1Region = {
    regionId: 'stack/0/0',
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 1,
    min: { x: 2600, y: 8, z: 2600 },
    max: { x: 2648, y: 14, z: 2648 },
  };
  const subRegion = {
    regionId: 'stack/0/0',
    domainId: SpatialDomainId.SUBTERRANEAN,
    floorId: 0,
    min: { x: 2600, y: 0, z: 2600 },
    max: { x: 2648, y: 6, z: 2648 },
  };
  const sampleLayered = p => wetEdgeTerrain(p, {
    heightM: p.y >= 8 ? 10.0 : 2.0,
    waterLevelM: p.y >= 8 ? 9.5 : 1.85,
  });

  const f0 = planRegion({ region: floor0Region, topology, sampleTerrain: sampleLayered, generation });
  const f1 = planRegion({ region: floor1Region, topology, sampleTerrain: sampleLayered, generation });
  const sub = planRegion({ region: subRegion, topology, sampleTerrain: sampleLayered, generation });
  assert.ok(f0.length > 0 && f1.length > 0 && sub.length > 0);
  assert.notEqual(f0[0].regionKey.token, f1[0].regionKey.token);
  assert.notEqual(f0[0].regionKey.token, sub[0].regionKey.token);

  const allKeys = new Set([...f0, ...f1, ...sub].map(s => s.subject.key));
  assert.equal(allKeys.size, f0.length + f1.length + sub.length);

  // Known food lookup is strictly isolated to matching domainId and floorId.
  const all = [...f0, ...f1, ...sub].map(s => ({ subject: s.subject, position: s.center }));
  const foodF0 = knownFoodFromSites(all, {
    origin: { x: 2624, y: 2, z: 2624 },
    maxDistanceM: 40,
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    observedAt: 100,
    ttlSec: 300,
  });
  const foodF1 = knownFoodFromSites(all, {
    origin: { x: 2624, y: 10, z: 2624 },
    maxDistanceM: 40,
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 1,
    observedAt: 100,
    ttlSec: 300,
  });
  assert.equal(foodF0.entries.length, f0.length);
  assert.equal(foodF1.entries.length, f1.length);
  assert.ok(foodF0.entries.every(e => e.subject.values.floorId === 0));
  assert.ok(foodF1.entries.every(e => e.subject.values.floorId === 1));
  assert.equal(foodF0.known[0].expiresAt, 400);

  // Legacy region key normalization still preserves deterministic token when no pipe.
  const legacyRk = canonicalRegionKey({ worldId: 'orchard', domainId: 0, floorId: 1, regionId: '0,0' });
  assert.equal(legacyRk.token, 'orchard|d:0|f:1|r:0,0');
  assert.deepEqual(canonicalRegionKey(legacyRk), legacyRk);
  assert.deepEqual(canonicalRegionKey({ ...legacyRk, token: 'orchard|d:0|f:9|r:0,0' }), { ok: false, reason: 'invalid_region_key' });
  assert.deepEqual(canonicalRegionKey({ worldId: 'actor_notaworld', regionId: '0,0' }), { ok: false, reason: 'invalid_world_id' });
});

test('siteSubject enforces purity, rejects spoofed capabilities/getters/mismatches, and embeds sampleEnvironment', () => {
  // Unbound site attempting to spoof capability tags and values.
  const spoofed = siteSubject(
    {
      id: 'flora/spoof1',
      regionId: '0,0',
      species: 'sweet_forest_berry',
      itemId: 'sweet_forest_berry',
      tags: ['gatherable', 'available', 'food', 'food_available', 'capability:gather', 'stage:ready', 'shady'],
      values: { bound: 1, gatherable: 1, available: 1, food: 1, heightM: 0.9 },
    },
    { worldId: WORLD_ID, bound: false }
  );
  assert.equal(spoofed.kind, 'site');
  assert.equal(spoofed.values.bound, 0);
  assert.equal(spoofed.values.gatherable, 0);
  assert.equal(spoofed.values.available, 0);
  assert.equal(spoofed.values.food, 0);
  assert.equal(spoofed.values.heightM, 0.9);
  assert.ok(spoofed.tags.includes('unbound'));
  assert.ok(spoofed.tags.includes('shady'));
  assert.equal(spoofed.tags.includes('gatherable'), false);
  assert.equal(spoofed.tags.includes('food_available'), false);
  assert.equal(spoofed.tags.includes('capability:gather'), false);

  // Environment sampling via WP-18C sampleEnvironment.
  const withEnv = siteSubject(
    {
      siteId: 'flora/wet1',
      regionId: '0,0',
      itemId: 'sweet_forest_berry',
      center: { x: 10, y: 100, z: 20 },
      edible: true,
    },
    {
      worldId: WORLD_ID,
      environmentInput: { climate01: 0.6, hour: 14, weather: 'rain', shelter: 0, wind: { x: 4, z: 0 } },
    }
  );
  assert.equal(withEnv.kind, 'site');
  assert.ok(Number.isFinite(withEnv.values.ambientC));
  assert.ok(withEnv.values.rain01 > 0.8);
  assert.equal(withEnv.values.windX, 4);

  // Rejections: getter, assetId===id, cross-world, region mismatch, dangerous key, unknown context field.
  let getterCalled = false;
  const badGetter = { id: 's1', regionId: '0,0', get itemId() { getterCalled = true; return 'x'; } };
  assert.deepEqual(siteSubject(badGetter, { worldId: WORLD_ID }), { ok: false, reason: 'invalid_site' });
  assert.equal(getterCalled, false);

  assert.deepEqual(
    siteSubject({ id: 'asset_bush', assetId: 'asset_bush', regionId: '0,0' }, { worldId: WORLD_ID }),
    { ok: false, reason: 'asset_id_not_instance_id' }
  );
  assert.deepEqual(
    siteSubject({ id: 's1', regionId: '0,0', worldId: WORLD_ID }, { worldId: OTHER_WORLD_ID }),
    { ok: false, reason: 'cross_world_identity' }
  );
  assert.deepEqual(
    siteSubject({ id: 's1', regionId: '0,0' }, { worldId: WORLD_ID, regionKey: { worldId: WORLD_ID, regionId: '1,0' } }),
    { ok: false, reason: 'region_mismatch' }
  );
  assert.deepEqual(
    siteSubject({ id: 's1', regionId: '0,0' }, { worldId: WORLD_ID, bogus: true }),
    { ok: false, reason: 'unknown_context_field' }
  );
  assert.deepEqual(
    siteSubject({ id: 's1', regionId: '0,0', center: { x: NaN, y: 0, z: 0 } }, { worldId: WORLD_ID }),
    { ok: false, reason: 'invalid_position' }
  );
  assert.deepEqual(siteSubjectId({ generatorVersion: 0, regionId: '0,0', siteId: 's1' }), {
    ok: false,
    reason: 'invalid_generator_version',
  });
});

test('gatherFact requires committed resource/inventory receipts and rejects damage, replays, guest and mismatches', () => {
  const clock = makeClock(43200);
  const frame = makeFrame(clock, { authority: 'host', tick: 5, simMs: 1200 });
  const guestFrame = makeFrame(clock, { authority: 'guest', tick: 5, simMs: 1200 });
  const site = siteSubject(
    { siteId: 'flora/bramble_1', regionId: '0,0', itemId: 'sweet_forest_berry', hostId: 'flora/bramble_1', portId: 'crop', edible: true },
    { worldId: WORLD_ID }
  );
  const actor = subject({ worldId: WORLD_ID, kind: 'actor', id: 'hero', tags: [], values: {} });
  const yieldEvent = {
    eventId: 'plant/0123456789abcdef0123456789abcdef/0/1',
    type: 'world.yield_collected',
    actorId: 'hero',
    payload: {
      hostId: 'flora/bramble_1',
      portId: 'crop',
      verb: 'gather',
      via: 'gather',
      from: ['grove'],
      conditions: ['fruit_ripe'],
      items: [{ itemId: 'sweet_forest_berry', quantity: 1 }],
    },
  };
  const envelope = { ok: true, commandId: 'local/1', sequence: 1, revision: 1, replay: false, events: [yieldEvent] };

  const factFromEnv = gatherFact(envelope, { frame, site, actor, actorId: 'hero' });
  const factFromEvent = gatherFact(yieldEvent, { frame, site, actor, actorId: 'hero' });
  assert.equal(factFromEnv.type, 'resource.gathered');
  assert.equal(factFromEnv.actorId, 'hero');
  assert.equal(factFromEnv.sourceKey, site.key);
  assert.equal(factFromEnv.targetKey, actor.key);
  assert.equal(factFromEnv.gameSec, 43200);
  assert.equal(factFromEnv.payload.siteId, 'flora/bramble_1');
  assert.equal(factFromEnv.payload.itemId, 'sweet_forest_berry');
  assert.equal(factFromEnv.payload.quantity, 1);
  assert.equal(factFromEnv.payload.credited, true);
  assert.equal(factFromEnv.eventId, factFromEvent.eventId);

  // Real InventoryService.addItems receipt accepted once, replay rejected.
  const inv = new InventoryService({ itemCatalog: ALL_ITEMS_CATALOG });
  inv.ensureActor('hero', []);
  const cmdId = `port/yield/${yieldEvent.eventId}`;
  const invReceipt = inv.addItems('hero', [{ id: 'sweet_forest_berry', quantity: 1 }], { commandId: cmdId });
  const invReplay = inv.addItems('hero', [{ id: 'sweet_forest_berry', quantity: 1 }], { commandId: cmdId });
  const factWithInv = gatherFact(envelope, { frame, site, actor, actorId: 'hero', inventoryReceipt: invReceipt });
  assert.equal(factWithInv.type, 'resource.gathered');
  assert.equal(factWithInv.payload.credited, true);
  const factFromInv = gatherFact(invReceipt, { frame, site, actorId: 'hero', hostId: 'flora/bramble_1', portId: 'crop' });
  assert.equal(factFromInv.type, 'resource.gathered');
  assert.equal(factFromInv.payload.credited, true);
  assert.deepEqual(gatherFact(invReplay, { frame, site, actorId: 'hero' }), { ok: false, reason: 'idempotent_replay' });
  assert.deepEqual(
    gatherFact(invReceipt, { frame, site, actorId: 'hero', credited: false }),
    { ok: false, reason: 'credited_mismatch' }
  );
  inv.dispose();

  // Explicit pending-credit source-commit receipt produces credited: false.
  const pendingReceipt = {
    ok: true,
    committed: true,
    credited: false,
    eventId: 'plant/abcdef0123456789abcdef0123456789/0/1',
    actorId: 'hero',
    hostId: 'flora/bramble_1',
    portId: 'crop',
    verb: 'gather',
    via: 'gather',
    itemId: 'sweet_forest_berry',
    quantity: 1,
    remaining: 0,
  };
  const pendingFact = gatherFact(pendingReceipt, { frame, site, actorId: 'hero' });
  assert.equal(pendingFact.type, 'resource.gathered');
  assert.equal(pendingFact.payload.credited, false);
  assert.deepEqual(
    gatherFact(pendingReceipt, { frame, site, actorId: 'hero', credited: true }),
    { ok: false, reason: 'credited_mismatch' }
  );

  // Bare request result, empty events, real PlantSource.damage, fuel event, replays, guest, mismatches, getters.
  assert.deepEqual(gatherFact({ ok: true }, { frame, site, actorId: 'hero' }), { ok: false, reason: 'invalid_receipt' });
  assert.deepEqual(gatherFact({ ok: true, events: [] }, { frame, site, actorId: 'hero' }), { ok: false, reason: 'missing_yield_event' });

  const plantSrc = createPlantSource({
    sites: [{
      worldId: WORLD_ID, generatorVersion: 1, regionId: '0,0', placementId: 'reed',
      hostId: 'flora/bramble_1', portId: 'crop', from: ['marsh'], itemId: 'bog_reed_pollen_dust',
      durability: 2, portions: 1, regrowMs: 3600000, requiresCut: true,
    }],
    authorize: () => true,
  });
  const dmg = plantSrc.damage(
    { hostId: 'flora/bramble_1', portId: 'crop', actorId: 'hero', generation: 0, expectedDurability: 2, amount: 1 },
    { actor: { id: 'hero' }, host: { id: 'flora/bramble_1' }, port: { id: 'crop', kind: 'resource' }, simMs: 0 }
  );
  assert.equal(dmg.ok, true);
  assert.deepEqual(gatherFact(dmg, { frame, site, actorId: 'hero' }), { ok: false, reason: 'invalid_receipt' });
  plantSrc.dispose();

  assert.deepEqual(
    gatherFact({ ok: true, events: [{ eventId: 'f1', type: 'facility.fuel_consumed', actorId: 'hero', payload: {} }] }, { frame, site, actorId: 'hero' }),
    { ok: false, reason: 'missing_yield_event' }
  );
  assert.deepEqual(gatherFact({ ...envelope, replay: true }, { frame, site, actorId: 'hero' }), { ok: false, reason: 'idempotent_replay' });
  assert.deepEqual(gatherFact({ ok: false, reason: 'depleted' }, { frame, site, actorId: 'hero' }), { ok: false, reason: 'unsuccessful_receipt' });
  assert.deepEqual(gatherFact(envelope, { frame: guestFrame, site, actorId: 'hero' }), { ok: false, reason: 'guest_authority' });
  assert.deepEqual(gatherFact(envelope, { frame, site, actorId: 'friend' }), { ok: false, reason: 'actor_mismatch' });
  assert.deepEqual(
    gatherFact(envelope, { frame, site: siteSubject({ siteId: 'flora/other', regionId: '0,0' }, { worldId: WORLD_ID }), actorId: 'hero' }),
    { ok: false, reason: 'site_mismatch' }
  );
  assert.deepEqual(
    gatherFact(envelope, { frame: makeFrame(clock, { worldId: OTHER_WORLD_ID }), site, actorId: 'hero' }),
    { ok: false, reason: 'cross_world_identity' }
  );
  assert.deepEqual(
    gatherFact(envelope, { frame, site, actorId: 'hero', itemId: 'raw_timber_logs' }),
    { ok: false, reason: 'item_mismatch' }
  );
  const badVerb = structuredClone(yieldEvent);
  badVerb.payload.verb = 'fill';
  assert.deepEqual(gatherFact(badVerb, { frame, site, actorId: 'hero' }), { ok: false, reason: 'unsupported_gather_verb' });

  let read = false;
  const getterReceipt = { ok: true, get events() { read = true; return [yieldEvent]; } };
  assert.deepEqual(gatherFact(getterReceipt, { frame, site, actorId: 'hero' }), { ok: false, reason: 'invalid_receipt' });
  assert.equal(read, false);
});

test('PlantWorld emits resource.gathered only on confirmed harvest, skips damage/replays, isolates subscriber errors, and survives unload/reload', t => {
  const facts = [];
  const topology = createSettlementTopology();
  const cx = 130; // 2080m, far outside fixed hubs
  const cz = 130;
  const chunkKey = `${cx},${cz}`;
  const ox = cx * 16;
  const oz = cz * 16;
  const { game, hero, world, worldClock, loadedChunks, update, inv, connect } = playPlantHarness(t, {
    chunks: [[chunkKey, { cx, cz }]],
    heroPos: [ox + 8, 2.0, oz + 8],
    onFact: fact => facts.push(fact),
    siteGeneration: {
      enabled: true,
      worldId: WORLD_ID,
      worldSeed: WORLD_SEED,
      generatorVersion: 2,
      stream: 'ecology',
      cellM: 16,
      maxClearanceM: 1,
      topology,
      rules: wetlandRules,
      specs: [berrySpec],
      sampleTerrain: wetEdgeTerrain,
    },
  });

  assert.equal(world.plants.rows.size, 1, JSON.stringify(world.plants.lastFinding));
  const row = world.plants.rows.values().next().value;
  hero.position.copy(row.host.contact);
  const pick = world.plants.nearest(hero);
  assert.ok(pick);

  // Before harvest: subject is available food and drives DecisionPolicy.chooseIntent.
  const beforeSubj = world.plants.subjectFor(row.plant.id);
  assert.equal(beforeSubj.values.available, 1);
  assert.equal(beforeSubj.values.food, 1);
  assert.ok(beforeSubj.tags.includes('food_available'));
  const frame = makeFrame(worldClock, { tick: 1, simMs: 0 });
  const food = world.plants.nearbyFood(hero.position, { maxDistanceM: 10, frame });
  assert.equal(food.entries.length, 1);
  const hungry = subject({
    worldId: WORLD_ID,
    kind: 'actor',
    id: 'forager_1',
    tags: ['diurnal'],
    values: { intelligence: 10, hunger: 0.9, morale: 0.6, boldness: 0.6, sociability: 0.5 },
  });
  const intent = chooseIntent({
    self: hungry,
    known: food.known,
    frame,
    candidates: [
      { id: 'forage_berry', verb: 'forage', targetKey: beforeSubj.key, score: 1, features: { food: 1, requiresKnown: 1 } },
      { id: 'idle_wait', verb: 'rest', targetKey: null, score: 0, features: { restful: 0.2 } },
    ],
  });
  assert.equal(intent.id, 'forage_berry');

  // Execute harvest with an explicit command so we can replay it immediately.
  const cmd = {
    ...pick.intent,
    actorId: 'hero',
    commandId: 'gather_cmd_1',
    sequence: 1,
    expectedRevision: inv.getRevision(),
  };
  const first = world.execute(cmd);
  assert.equal(first.ok, true);
  assert.equal(first.replay, false);
  assert.equal(facts.length, 1, `expected 1 fact, lastFactError=${world.plants.lastFactError}`);
  assert.equal(facts[0].type, 'resource.gathered');
  assert.equal(facts[0].actorId, 'hero');
  assert.equal(facts[0].payload.itemId, 'sweet_forest_berry');
  assert.equal(facts[0].payload.quantity, 1);
  assert.equal(facts[0].payload.credited, true);
  assert.equal(facts[0].payload.siteId, row.plant.id);
  assert.equal(inv.getInventory('hero')[0].quantity, 1);

  // Replaying exact command returns replay:true and emits zero duplicate facts.
  const replay = world.execute(cmd);
  assert.equal(replay.ok, true);
  assert.equal(replay.replay, true);
  assert.equal(facts.length, 1);

  // Competing actor fails and emits zero facts.
  game.party[1].position.copy(row.host.contact);
  assert.equal(world.request('friend', pick.intent).ok, false);
  assert.equal(facts.length, 1);

  // Subject is now depleted and excluded from nearbyFood.
  const afterSubj = world.plants.subjectFor(row.plant.id);
  assert.equal(afterSubj.values.available, 0);
  assert.equal(afterSubj.values.food, 0);
  assert.ok(afterSubj.tags.includes('depleted'));
  assert.equal(afterSubj.tags.includes('food_available'), false);
  assert.equal(world.plants.nearbyFood(hero.position, { maxDistanceM: 10, frame }).entries.length, 0);

  // Save, unload chunk, restore services, reload chunk: zero duplication and zero replay facts.
  const save = JSON.parse(JSON.stringify(captureServices(game)));
  loadedChunks.clear();
  update();
  assert.equal(world.plants.rows.size, 0);
  restoreServices(game, save);
  const restored = connect();
  loadedChunks.set(chunkKey, { cx, cz });
  update();
  assert.equal(facts.length, 1);
  assert.equal(restored.plants.nearest(hero), null);
  assert.equal(restored.request('hero', pick.intent).ok, false);
  assert.equal(inv.getInventory('hero')[0].quantity, 1);

  // Advance past regrowMs and verify regrowth restores food and emits a distinct second fact.
  loadedChunks.clear();
  update();
  game.pendingUnifiedWorld.simMs = 7200001;
  worldClock.advanceBy(7200, 'travel');
  loadedChunks.set(chunkKey, { cx, cz });
  update();
  assert.ok(restored.plants.nearest(hero));
  assert.equal(restored.plants.nearbyFood(hero.position, { maxDistanceM: 10 }).entries.length, 1);
  assert.equal(restored.request('friend', pick.intent).ok, true);
  assert.equal(facts.length, 2);
  assert.notEqual(facts[1].eventId, facts[0].eventId);
  assert.equal(facts[1].actorId, 'friend');
  assert.equal(inv.getInventory('friend')[0].quantity, 1);
});

test('PlantWorld skips onFact on partial cut and failed full-bag harvest, and survives throwing subscriber', t => {
  const facts = [];
  let shouldThrow = false;
  const marshSample = (x) => ({ groundY: 0, normal: [0, 1, 0], material: 'clay', waterY: x < 5 ? 0.15 : null });
  const { hero, world, inv, update } = playPlantHarness(t, {
    sample: marshSample,
    heroPos: [4, 0, 4.9],
    placements: [
      { regionId: '0,0', placementId: 'reed_1', species: 'cattail', at: [4, 0, 4] },
      { regionId: '0,0', placementId: 'herb_1', species: 'yarrow', at: [6, 0, 4] },
    ],
    onFact: fact => {
      facts.push(fact);
      if (shouldThrow) throw new Error('subscriber_boom');
    },
  });

  const pickReed = world.plants.nearest(hero);
  assert.ok(pickReed);
  // First hit is damage-only (durability 2 -> 1): no inventory credit, no resource.gathered fact.
  assert.equal(world.request('hero', pickReed.intent).ok, true);
  assert.equal(inv.getInventory('hero').length, 0);
  assert.equal(facts.length, 0);

  // Fill hero bag so final cut fails and rolls back: zero facts.
  inv.configureActor('hero', { maxSlots: 1 });
  inv.addItems('hero', [{ id: 'raw_timber_logs', quantity: 1 }]);
  assert.equal(world.request('hero', pickReed.intent).ok, false);
  assert.equal(facts.length, 0);

  // Free slot and finish cut: exactly one resource.gathered fact.
  inv.configureActor('hero', { maxSlots: 4 });
  assert.equal(world.request('hero', pickReed.intent).ok, true);
  assert.equal(facts.length, 1);
  assert.equal(facts[0].payload.itemId, 'bog_reed_pollen_dust');
  assert.equal(facts[0].payload.credited, true);

  // Throwing onFact subscriber must not roll back the committed harvest or inventory.
  hero.position.set(6, 0, 4.9);
  update();
  const pickHerb = world.plants.nearest(hero);
  assert.ok(pickHerb);
  shouldThrow = true;
  const res = world.request('hero', pickHerb.intent);
  assert.equal(res.ok, true);
  assert.equal(facts.length, 2, `lastFactError=${world.plants.lastFactError}`);
  assert.equal(inv.getItemCount('hero', 'herb_yarrow_styptic'), 1);
  assert.equal(world.plants.lastFactError, 'subscriber_boom');
});

test('PlantWorld classifies sweet_forest_berry as edible without override and supports atomic.onFact fallback', t => {
  const atomicFacts = [];
  const { hero, world } = playPlantHarness(t, {
    sample: () => ({ groundY: 0, normal: [0, 1, 0], material: 'loam', waterY: null }),
    heroPos: [4, 0, 4.9],
    placements: [
      { regionId: '0,0', placementId: 'berry_plain', species: 'bramble', at: [4, 0, 4] },
      { regionId: '0,0', placementId: 'log_plain', species: 'log', at: [8, 0, 4] },
    ],
    atomic: { onFact: f => atomicFacts.push(f) },
  });
  const berryRow = [...world.plants.rows.values()].find(r => r.plant.species === 'bramble');
  const logRow = [...world.plants.rows.values()].find(r => r.plant.species === 'log');
  const berrySubj = world.plants.subjectFor(berryRow.plant.id);
  const logSubj = world.plants.subjectFor(logRow.plant.id);
  assert.equal(berrySubj.values.food, 1, `berry catalog def=${JSON.stringify(ALL_ITEMS_CATALOG.sweet_forest_berry)}`);
  assert.equal(logSubj.values.food, 0);
  const pick = world.plants.nearest(hero);
  assert.ok(pick);
  assert.equal(world.request('hero', pick.intent).ok, true);
  assert.equal(atomicFacts.length, 1);
  assert.equal(atomicFacts[0].type, 'resource.gathered');
});

test('WildernessStream streams opt-in sites, suppresses spent PlantWorld food, respects occlusion, and cleans up on dispose', t => {
  const mounted = [];
  const unmounted = [];
  const topology = createSettlementTopology();
  const macroGraph = {
    sampleMacro: () => ({
      biome: 'sunken_marsh_ruins',
      height: 2.0,
      walkableY: 2.0,
      cliffiness: 0.08,
      waterY: 1.85,
      isWater: false,
      isLava: false,
      roadFactor: 0,
      features: ['wetland_edge'],
      moisture01: 0.85,
    }),
    getHubTopology: () => [],
    getMacroSettlementPlacements: () => ({}),
    roads: [],
  };

  const { game, hero, world } = playPlantHarness(t, {
    placements: [],
    heroPos: [2125, 2.0, 2125],
  });
  game.macroGraph = macroGraph;
  game.worldEntities = [];
  game.combat = { inCombat: false };

  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    topology,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    siteGeneration: {
      enabled: true,
      worldId: WORLD_ID,
      worldSeed: WORLD_SEED,
      generatorVersion: 2,
      stream: 'ecology',
      cellM: 250,
      maxClearanceM: 1,
      rules: wetlandRules,
      specs: [berrySpec],
    },
    onSiteMount: s => mounted.push(s.siteId),
    onSiteUnmount: s => unmounted.push(s.siteId),
  });
  t.after(() => ws.dispose());

  ws.stream(hero.position);
  assert.ok(ws.sites.size > 0);
  assert.equal(mounted.length, ws.sites.size);
  assert.equal(new Set(mounted).size, ws.sites.size);

  const sampleSite = ws.sites.values().next().value;
  assert.equal(ws.subjectFor(sampleSite.siteId)?.key, sampleSite.subject.key);
  assert.equal(ws.subjectFor(sampleSite.subject.key)?.key, sampleSite.subject.key);

  const frame = makeFrame(game.worldClock, { tick: 2, simMs: 100 });
  const visible = ws.nearbyFood(sampleSite.center, { maxDistanceM: 10, frame, canSee: () => true });
  assert.equal(visible.entries.length, 1);
  assert.equal(visible.cues[0].sourceId, sampleSite.subject.key);
  assert.equal(visible.known[0].key, sampleSite.subject.key);

  const occluded = ws.nearbyFood(sampleSite.center, { maxDistanceM: 10, frame, canSee: () => false });
  assert.equal(occluded.entries.length, 0);

  // Mount and harvest a live PlantWorld instance linked to sampleSite.subject.key:
  // once spent, WildernessStream.nearbyFood suppresses the stale planned descriptor.
  const cx = Math.floor(sampleSite.center.x / 16);
  const cz = Math.floor(sampleSite.center.z / 16);
  const chunkId = `${cx},${cz}`;
  const livePlants = new Map([[chunkId, [{
    regionId: chunkId,
    placementId: sampleSite.placementId,
    species: 'bramble',
    at: [sampleSite.center.x, 2.0, sampleSite.center.z],
    edible: true,
    siteSubjectKey: sampleSite.subject.key,
  }]]]);
  world.plants.placements = livePlants;
  game.worldDirector.chunkStreamer.loadedChunks.set(chunkId, { cx, cz });
  hero.position.set(sampleSite.center.x, 2.0, sampleSite.center.z);
  world.plants.update(hero);
  const liveRow = world.plants.rows.values().next().value;
  hero.position.copy(liveRow.host.contact);
  const pick = world.plants.nearest(hero);
  assert.ok(pick);
  assert.equal(world.request('hero', pick.intent).ok, true);
  const afterHarvestFood = ws.nearbyFood(sampleSite.center, { maxDistanceM: 10, frame, canSee: () => true });
  assert.equal(afterHarvestFood.entries.some(e => e.key === sampleSite.subject.key), false);

  // Legacy serialize shape stays unchanged (PlantSource owns harvest persistence).
  const snap = ws.serialize();
  assert.deepEqual(Object.keys(snap).sort(), ['active', 'dormant', 'population']);

  // Hide and dispose unmount all streamed sites cleanly.
  const totalMounted = ws.sites.size;
  ws.hide();
  assert.equal(ws.sites.size, 0);
  assert.equal(unmounted.length, totalMounted);
  ws.stream(hero.position);
  assert.equal(ws.sites.size, totalMounted);
  ws.dispose();
  assert.equal(ws.sites.size, 0);
  assert.equal(ws.subjectFor(sampleSite.siteId), null);
  assert.equal(ws.nearbyFood(sampleSite.center, { maxDistanceM: 10 }).entries.length, 0);

  // Default WildernessStream without siteGeneration leaves sites empty.
  const legacyWs = new WildernessStream(game, { topology, densityByRing: { R1: 0, R2: 0, R3: 0 } });
  legacyWs.stream(hero.position);
  assert.equal(legacyWs.sites.size, 0);
  legacyWs.dispose();
});

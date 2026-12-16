import test from 'node:test';
import assert from 'node:assert/strict';
import { FogExp2, Group, PerspectiveCamera, Scene, ShaderLib, Vector3 } from 'three';
import { createWorldId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';
import { createSessionFrame } from '../src/app/frame/SessionFrame.js';
import { captureServices, connectAtomicWorld, restoreServices } from '../src/app/SessionServices.js';
import { installWorldBinding, roomWorldOptions, worldWaterUniforms } from '../src/app/WorldSystemBinding.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { computeCanonicalStateHash } from '../src/network/WireProtocol.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { PackAssetRuntime } from '../src/core/asset_runtime/PackAssetRuntime.js';
import { AtmosphereAndWeather3D } from '../src/engine/AtmosphereAndWeather3D.js';
import { createShaderSystem } from '../src/engine/shaders/index.js';
import { GLOBAL_WATER_SHADER_UNIFORMS, updateShaderUniforms } from '../src/engine/VoxelMesherAndShaders.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';

const seed = 'turn19-rain';
const worldId = createWorldId({ deterministicSeed: seed });
const originSec = 36000;
const placements = ['yarrow', 'bramble', 'maple'].map((species, i) => ({
  species, placementId: species, regionId: '0,0', at: [[2, 0, 2], [4, 0, 4], [10, 0, 4]][i], age: 0, yaw: 0,
}));
const development = { version: 1, originSec, profiles: { maple: {
  profileId: 'grove', version: 1, form: 'tree', secondsPerAge: 86400, stages: [
    { minAge: 0, heightM: [1.6, 1.8], radiusM: [.55, .65], firstBranchM: [.6, .75],
      branchCount: [4, 5], leafDensity: [.55, .65], flex: [.22, .28] },
    { minAge: 1, heightM: [4.2, 4.6], radiusM: [1.45, 1.65], firstBranchM: [1.5, 1.8],
      branchCount: [7, 9], leafDensity: [.75, .85], flex: [.14, .18] },
  ],
} } };

function grove() {
  const species = families.wild.wild_boar;
  const site = { id: 'grove', habitatId: species.family.habitats[0], biomeId: species.biomes[0],
    center: { x: 4, y: 0, z: 4.5 }, radiusM: 20, capacity: 6,
    anchors: ['den', 'grove', 'route'].map((kind, i) => ({
      id: kind, kind, slots: 6, pos: { x: [0, 6, 4][i], y: 0, z: i === 2 ? 7.5 : 4.5 },
    })) };
  const actors = ['boar_a', 'boar_b'].map(actorId => ({ actorId, pos: { x: 4, y: 0, z: 4.6 },
    alive: true, hpRatio: 1, parts: [...species.parts], brokenParts: [], equippedIds: [],
    availableActions: [...species.availableActions],
    values: { intelligence: 6, morale: .7, hunger: .95, boldness: .85, sociability: .2 } }));
  const appearances = actors.map(a => appearance(a.actorId, species.speciesId, site.biomeId, 0, 'beef0001', []));
  return { site, roster: { actors, appearances } };
}

function setup(t, options = {}) {
  const hero = { id: 'ada', hp: 20, position: new Vector3(2, 0, 2), domainId: 0, floorId: 0, yaw: 0 };
  const combat = { combatants: new Map(), inCombat: false, round: 0 };
  const inventoryService = new InventoryService();
  inventoryService.ensureActor(hero.id, []);
  const productionService = new ProductionService({ inventoryService });
  const economyLedger = new EconomyLedger();
  const transactionCoordinator = new TransactionCoordinator({ inventoryService, productionService, economyLedger });
  const scene = new Scene(), rootGroup = new Group();
  scene.add(rootGroup);
  const loadedChunks = new Map([['0,0', { cx: 0, cz: 0 }]]);
  const events = [];
  const worldPorts = { windAt: () => ({ x: 3, z: 1 }), onFact: f => events.push(f),
    densityByRing: { R1: 0, R2: 0, R3: 0 }, ...options, plants: { placements, ...options.plants } };
  const game = { seed, activeWorldId: worldId, _activeSessionId: 'story', party: [hero], worldEntities: [],
    combat, combatService: { engine: combat }, _beginSessionFrame() {}, weather: 'rain', worldPorts,
    worldClock: new WorldClock({ totalGameSeconds: originSec }), spatialWorld: new SpatialWorld(),
    renderer3d: { scene, camera: new PerspectiveCamera(), getRenderQualityTier: () => 'MEDIUM' },
    worldDirector: { seed, chunkStreamer: { loadedChunks, rootGroup },
      samplePlantTerrain: () => ({ groundY: 0, normal: [0, 1, 0], material: 'loam', waterY: null }) },
    inventoryService, productionService, economyLedger, transactionCoordinator,
    interiorFurnitureController: new InteriorFurnishingAndFurnitureInteraction({ scene }) };
  const binding = installWorldBinding(game), ticket = createSessionFrame(game);
  const connect = () => connectAtomicWorld(game, game.interiorFurnitureController);
  const driver = game.interiorFurnitureController.featureDriver;
  connect();
  let seq = 0;
  function advance(dt = .06) {
    const pass = ticket.begin(++seq, dt);
    assert.ok(pass.ran.includes('presentation'));
    binding.surfaces?.begin(hero);
    game.worldDirector.packWorldHydrator?.assetRuntime.update(hero.position, 999, 12);
    const atomic = connect();
    assert.equal(ticket.finish(seq, hero, false), true);
    atomic.plants.update(hero);
    binding.surfaces?.finish(hero, driver);
    game.weather3d?.update(dt, hero.position);
    assert.deepEqual(ticket.begin(seq, dt).ran, []);
    assert.equal(ticket.finish(seq, hero, false), false);
    return atomic.plants;
  }
  t.after(async () => {
    ticket.dispose();
    game.unifiedWorld?.dispose();
    binding.dispose();
    assert.equal(game.worldPorts, worldPorts);
    game.atomicWorld?.dispose();
    await game.interiorFurnitureController.dispose();
    game.worldDirector.packWorldHydrator?.assetRuntime.dispose();
    game.weather3d?.dispose();
    game.shaderSystem?.disposeTierCache();
    for (const obj of [game.spatialWorld, transactionCoordinator, productionService, economyLedger,
      inventoryService, game.worldClock]) obj.dispose();
  });
  return { game, hero, driver, binding, advance, connect, events, loadedChunks, inventoryService };
}

function attachVisuals(game, capabilities) {
  game.renderer3d.scene.fog = new FogExp2(0x739bc2, .00064);
  const shader = game.shaderSystem = createShaderSystem({ tier: 'MEDIUM',
    sharedWaterUniforms: worldWaterUniforms(game, GLOBAL_WATER_SHADER_UNIFORMS) });
  const sky = game.weather3d = new AtmosphereAndWeather3D(game.renderer3d, {
    waterShaderFactory: shader.water, effectsShaderPolicy: shader.effects, shaderQualityTier: 'MEDIUM', capabilities,
  });
  sky.bindWorldClock(game.worldClock.asReadonly());
  const pack = new PackAssetRuntime(undefined, game);
  game.worldDirector.packWorldHydrator = { assetRuntime: pack };
  return { sky, pack, river: shader.getWaterMaterial(), pool: pack.materials.get('water_surface'),
    cloth: pack.materials.get('cloth_wind') };
}

const row = (plants, species) => [...plants.rows.values()].find(r => r.plant.species === species);

test('one rain sample drives sky, fog, river, cloth and brush uniforms while the indoor basin stays dry', t => {
  const previous = GLOBAL_WATER_SHADER_UNIFORMS.uTime.value;
  t.after(() => { GLOBAL_WATER_SHADER_UNIFORMS.uTime.value = previous; });
  const { game, hero, driver, binding, advance } = setup(t, { surfaceFrame: { enabled: true },
    plants: { hybrid: true, development } });
  const { sky, pack, river, pool, cloth } = attachVisuals(game);
  const basin = driver.materials.get('water_surface');
  game.weather = 'clear';
  advance();
  assert.equal(river.uniforms.uRainRipple.value, 0);
  game.weather = 'rain';
  const plants = advance(), open = sky.surfaceFrame;
  assert.equal(binding.lastError, undefined);
  assert.equal(open.seconds, .06);
  assert.equal(open.shelter01, 0);
  assert.equal(open.rain01, .86);
  assert.equal(pack.surfaceFrame, open);
  assert.equal(game.shaderSystem.effects.surfaceFrame, open);
  assert.equal(sky.skyAuroraDome.uniforms.uTime.value, open.seconds);
  assert.equal(river.uniforms.uRainRipple.value, open.rain01);
  assert.equal(river.uniforms.uTime.value, open.seconds);
  assert.equal(pool.uniforms.uFogDensity.value, game.renderer3d.scene.fog.density);
  assert.equal(pool.uniforms.uRain01.value, open.rain01);
  assert.equal(cloth.uniforms.uWetness.value, open.rain01);
  assert.ok(cloth.uniforms.uWindScale.value > 0);
  assert.equal(basin.uniforms.uRain01.value, 0);
  assert.equal(driver.materials.surfaceFrame.shelter01, 1);
  assert.deepEqual(driver.materials.surfaceFrame.wind, { x: 0, z: 0 });
  assert.equal(plants.batch.stats.mode, 'hybrid');
  assert.equal(plants.batch.stats.brushCapacity, 4);
  assert.ok(plants.batch.stats.brushKeys.includes(hero.id));
  assert.ok(plants.batch.stats.drawCalls <= 3);
  assert.equal(plants.batch.stats.gpuTimeMs, 'unknown');
  const program = { ...ShaderLib.standard, uniforms: {} };
  plants.batch.foliageMesh.material.onBeforeCompile(program);
  assert.equal(program.uniforms.uPlantWetness.value, open.rain01);
  assert.equal(program.uniforms.uPlantSeconds.value, open.seconds);
  assert.deepEqual(program.uniforms.uPlantWind.value.toArray(), [3, 0, 1]);
  const before = captureServices(game);
  const pause = game.worldClock.acquirePause('manual_pause', 'panel');
  const calendarTime = sky.calendar._elapsedSec;
  assert.ok(calendarTime > 0);
  advance();
  advance();
  updateShaderUniforms(77);
  assert.equal(GLOBAL_WATER_SHADER_UNIFORMS.uTime.value, 77);
  assert.equal(river.uniforms.uTime.value, open.seconds);
  assert.equal(sky.calendar._elapsedSec, calendarTime);
  assert.equal(sky.surfaceFrame.seconds, open.seconds);
  assert.deepEqual(captureServices(game).worldSystems, before.worldSystems);
  pause.release();
  game.renderer3d.isSoftwareRenderer = true;
  advance();
  assert.equal(pack.surfaceFrame.tier, 'LOW');
  assert.equal(pool.uniforms.uRainRippleScale.value, 0);
  assert.equal(plants.batch.stats.brushCapacity, 2);
  binding.dispose();
  binding.dispose();
  assert.equal(sky.surfaceFrame, null);
  assert.equal(pack.surfaceFrame, null);
  assert.equal(game.shaderSystem.water.surfaceFrame, null);
  assert.equal(river.uniforms.uTime.value, GLOBAL_WATER_SHADER_UNIFORMS.uTime.value);
  assert.equal(pool.userData.surfaceFrame, null);
  assert.equal(basin.userData.surfaceFrame, null);
  assert.equal(driver.materials.surfaceFrame, null);
  assert.equal(binding.surfaces.localAt(hero.position, hero), null);
});

test('missing derivatives clamp the shared tier and a guest never borrows parked solo time', t => {
  const { game, hero, binding, advance } = setup(t, { surfaceFrame: { enabled: true }, plants: { hybrid: true } });
  const { sky, pack, pool, river } = attachVisuals(game, { standardDerivatives: false });
  const plants = advance();
  assert.equal(sky.surfaceFrame.tier, 'LOW');
  assert.equal(pack.surfaceFrame, sky.surfaceFrame);
  assert.equal(plants.batch.stats.brushCapacity, 2);
  assert.equal(pool.uniforms.uRainRippleScale.value, 0);
  assert.equal(river.uniforms.uRainRipple.value, 0);
  const parked = game.worldSystems.snapshot();
  const host = setup(t);
  host.advance();
  const session = { roomId: 'visit', role: 'client', worldDescriptor: { worldId },
    worldEffectsStatus: { epoch: 'first' }, portScene: host.connect().publicScene(hero.id),
    onSyncFrame: () => () => {}, getCombatProjection: () => null };
  game.multiplayerRuntime = { session };
  const simMs = game.unifiedWorld.simMs;
  advance();
  assert.equal(game.unifiedWorld.simMs, simMs);
  assert.equal(plants.rows.size, placements.length);
  assert.equal(binding.ensure(), null);
  assert.equal(binding.surfaces.active, false);
  assert.equal(binding.surfaces.localAt(hero.position, hero), null);
  assert.equal(sky.surfaceFrame, null);
  assert.equal(pack.surfaceFrame, null);
  assert.equal(game.shaderSystem.water.surfaceFrame, null);
  // Same session, no offline ticket and no new port snapshot yet.
  session.worldEffectsStatus = { epoch: 'second' };
  session.portScene = null;
  advance();
  assert.equal(plants.rows.size, 0);
  assert.equal(plants.remote, null);
  game.multiplayerRuntime = null;
  assert.deepEqual(binding.ensure().snapshot(), parked);
  advance();
  assert.equal(binding.surfaces.active, true);
  assert.equal(pack.surfaceFrame, sky.surfaceFrame);
});

test('two real population actors and a player contend for one yield, unload and reload preserve the receipt', t => {
  const options = { plants: { forage: true, hybrid: true, development }, surfaceFrame: { enabled: true },
    wildSites: [grove()], wildReachable: () => true };
  const { game, hero, connect, advance, inventoryService: bag, loadedChunks, events, binding } = setup(t, options);
  for (const id of ['boar_a', 'boar_b']) bag.ensureActor(id, []);
  const atomic = connect();
  atomic.plants.update(hero);
  const food = row(atomic.plants, 'bramble');
  hero.position.copy(food.host.contact);
  const plants = advance();
  assert.ok(game.worldPorts.wildActorPos('boar_a'));
  const reports = plants.lastForageReport;
  assert.equal(reports.length, 2, JSON.stringify(reports));
  assert.equal(reports.filter(r => r.ok).length, 1);
  assert.equal(reports.find(r => !r.ok).reason, 'depleted');
  const winner = reports.find(r => r.ok).actorId;
  assert.equal(atomic.request(hero.id, { hostId: food.host.id, portId: food.plant.site.portId, verb: 'gather' }).ok, false);
  const count = inv => ['boar_a', 'boar_b', hero.id].map(id => inv.getItemCount(id, 'sweet_forest_berry'));
  assert.deepEqual(count(bag), [Number(winner === 'boar_a'), Number(winner === 'boar_b'), 0]);
  advance();
  assert.deepEqual(binding.lastResult.failedCommitted, []);
  assert.deepEqual(events.map(e => [e.type, e.actorId]), [['resource.gathered', winner]]);
  const save = JSON.parse(JSON.stringify(captureServices(game)));
  assert.equal(save.atomicWorld.resources.claimed.length, 1);
  assert.deepEqual(Object.keys(save.atomicWorld.plants.development).sort(), ['digest', 'originSec', 'version']);
  const shape = row(plants, 'maple').plant.development.shapeSeed;
  const batch = plants.batch;
  loadedChunks.clear();
  plants.update(hero);
  assert.equal(atomic.hosts.size, 0);
  assert.equal(batch.stats.drawCalls, 0);
  loadedChunks.set('0,0', { cx: 0, cz: 0 });
  plants.update(hero);
  assert.equal(plants.stage(row(plants, 'bramble')), 'spent');
  plants.update(hero, true);
  assert.equal(batch.stats.liveGeometries, 0);
  assert.equal(batch.stats.liveMaterials, 0);
  const cold = setup(t, { ...options, wildSites: [grove()] });
  cold.game.worldClock.advanceBy(86400, 'exploration');
  restoreServices(cold.game, save);
  const restored = cold.connect().plants;
  restored.update(cold.hero);
  assert.equal(row(restored, 'maple').plant.development.stageIndex, 1);
  assert.equal(row(restored, 'maple').plant.development.shapeSeed, shape);
  assert.deepEqual(count(cold.inventoryService), count(bag));
  assert.equal(cold.binding.accept(events[0]).duplicate, true);
  assert.equal(cold.events.length, 0);
});

test('legacy plant and wild snapshots ignore visual options and reject implicit growth upgrades', t => {
  const old = setup(t);
  const plants = old.advance();
  assert.equal(old.binding.surfaces, null);
  assert.equal(worldWaterUniforms(old.game, GLOBAL_WATER_SHADER_UNIFORMS), GLOBAL_WATER_SHADER_UNIFORMS);
  assert.equal(plants.batch.stats.mode, 'legacy');
  const save = captureServices(old.game);
  assert.equal(Object.hasOwn(save.atomicWorld.plants, 'development'), false);
  const visual = setup(t, { surfaceFrame: { enabled: true }, plants: { hybrid: true } });
  visual.advance();
  const other = captureServices(visual.game);
  const hash = state => computeCanonicalStateHash({
    plants: state.atomicWorld.plants, resources: state.atomicWorld.resources,
    wild: state.unifiedWorld.wild, systems: state.worldSystems, consequences: state.worldConsequences,
  });
  assert.equal(hash(other), hash(save));
  assert.deepEqual(other.atomicWorld.plants, save.atomicWorld.plants);
  assert.deepEqual(other.unifiedWorld.wild, save.unifiedWorld.wild);
  assert.deepEqual(other.worldSystems, save.worldSystems);
  const restored = setup(t, { plants: { development } });
  restoreServices(restored.game, save);
  const existing = restored.connect().plants;
  existing.update(restored.hero);
  assert.equal(existing.getDevelopmentStatus().reason, 'legacy_save');
  assert.deepEqual(existing.serialize(), save.atomicWorld.plants);
});

test('host restarts on the same transport invalidate combat views, scoped queries and listeners without an offline tick', async t => {
  const { game, advance, binding } = setup(t);
  const worldDescriptor = { worldId };
  const transport = { localPeerId: 'peer_host', state: 'HANDSHAKING', impairment: {},
    onMessage: () => () => {}, onTransportReconnected: () => () => {},
    notifySessionPhase(state) { this.state = state; }, getMetrics: () => ({}), send: () => 0 };
  const session = new HostAuthoritativeSession({ transport, worldDescriptor, localPeerId: 'peer_host',
    localActorId: 'ada', worldClock: game.worldClock, ...roomWorldOptions(game, worldDescriptor) });
  game.multiplayerRuntime = { session };
  t.after(() => session.dispose());
  const join = async id => {
    await session.joinRoom(id, { role: 'host', initialPosition: { x: 2, y: 0, z: 2 } });
    advance();
    assert.equal(binding.inspectActor('absent'), null);
    assert.equal(game.worldSystems.authority, 'host');
    assert.equal(game.unifiedWorld.roomEpoch, session.worldEffectsStatus.epoch);
  };
  await join('rain');
  for (const id of ['rain', 'snow']) {
    const previous = game.worldSystems, view = game.unifiedWorld.room, epoch = session.worldEffectsStatus.epoch;
    const snapshot = previous.snapshot();
    await session.leaveRoom();
    await join(id);
    assert.notEqual(session.worldEffectsStatus.epoch, epoch);
    assert.notEqual(game.unifiedWorld.room, view);
    assert.notEqual(game.worldSystems, previous);
    assert.equal(previous.disposed, true);
    assert.deepEqual(game.worldSystems.snapshot().receipts, snapshot.receipts);
    assert.equal(binding.ensure(), game.worldSystems);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene, Vector3 } from 'three';
import { createWorldId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { createSessionFrame } from '../src/app/frame/SessionFrame.js';
import { captureServices, connectAtomicWorld, restoreServices } from '../src/app/SessionServices.js';
import { applyWeatherSurfaces, directorWorldOptions, installWorldBinding, roomWorldOptions } from '../src/app/WorldSystemBinding.js';
import { CULINARY_RECIPES, FishingAndCookingManager } from '../src/systems/FishingAndCookingSystem.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import { UnifiedWorldRuntime, validateWorldSeed } from '../src/app/UnifiedWorldRuntime.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { hostSpec, itemSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { grid } from '../src/core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';
import { requestFacility } from '../src/app/FacilityInputs.js';
import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { subject, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { serializeWirePacket, deserializeWirePacket } from '../src/network/WireProtocol.js';

const seed = 'turn18-rain';
const worldId = createWorldId({ deterministicSeed: seed });
const key = (kind, id) => subjectKey({ worldId, kind, id });
const point = () => new Vector3(4, 2, 5);
function setup(t, overrides = {}) {
  const worldClock = new WorldClock({ totalGameSeconds: 36000 });
  const combat = { combatants: new Map(), inCombat: false, round: 0 };
  const events = [];
  const game = {
    activeWorldId: worldId, seed, _activeSessionId: 'story', worldClock, combat,
    combatService: { engine: combat }, _beginSessionFrame() {},
    party: ['ada', 'bea'].map(id => ({ id, position: point(), hp: 20, yaw: Math.PI })),
    worldEntities: [], macroGraph: { getMacroLandformDetailAt: () => ({ temperature: 0.35 }) },
    weather: 'rain', worldPorts: { onFact: fact => events.push(fact), ...overrides },
    fishingCookingManager: new FishingAndCookingManager({ seed, gameSeconds: () => worldClock.getTotalGameSeconds() }),
  };
  const original = game.worldPorts;
  const binding = installWorldBinding(game);
  const ticket = createSessionFrame(game);
  let n = 0;
  function advance(dt = 0.06, underground = false) {
    game.labyrinthController = { isInsideLabyrinth: () => underground };
    ticket.begin(++n, dt);
    assert.equal(ticket.finish(n, game.party[0], underground), true);
    assert.equal(ticket.finish(n, game.party[0], underground), false);
    return binding?.lastResult;
  }
  t.after(() => {
    ticket.dispose();
    game.unifiedWorld?.dispose();
    binding?.dispose();
    assert.equal(game.worldPorts, original);
    game.fishingCookingManager.cooking.dispose?.();
    worldClock.dispose();
  });
  return { game, worldClock, events, binding, advance };
}

function cook(game) {
  const cooking = game.fishingCookingManager.cooking;
  const recipe = CULINARY_RECIPES.find(r => r.id === 'recipe_01_pan_seared_trout_lemongrass');
  cooking.unlockedRecipes.add(recipe.id);
  for (const ingredient of recipe.ingredients) cooking.addIngredient(ingredient, 1);
  const res = cooking.cookByRecipe(recipe.id, { forcedD20: 14, disableMasteryProc: true });
  assert.equal(res.ok, true, res.reason);
  return res.dish;
}

test('session ticket, two cooked instances, one eater, pause, travel, pending cold restore and teardown', t => {
  const { game, binding, advance, events, worldClock } = setup(t);
  const a = cook(game), b = cook(game);
  assert.notEqual(a.uid, b.uid);
  const eat = () => game.fishingCookingManager.consumeMeal(a.uid, { commandId: 'eat-a' });
  assert.equal(eat().ok, true);
  assert.equal(eat().idempotentReplay, true);
  assert.equal(events.length, 1);
  assert.equal(events[0].actorId, 'ada');
  assert.equal(events[0].payload.temperature, 'warm');
  assert.equal(game.worldPorts.onFact(events[0]).duplicate, true);
  const before = captureServices(game);
  assert.equal(before.worldSystems.pending.length, 1);
  const paused = worldClock.acquirePause('manual_pause', 'pause-panel');
  assert.equal(advance(), undefined);
  paused.release();
  const result = advance();
  assert.deepEqual(result.settled, [events[0].eventId]);
  assert.deepEqual(result.failedCommitted, []);
  assert.equal(binding.travelEffect(), 'warmth');
  const actor = binding.inspectActor('ada'), other = binding.inspectActor('bea');
  assert.ok(other.values.coldExposure > 0);
  assert.equal(actor.values.coldExposure, other.values.coldExposure * 0.5);
  assert.equal(game.worldPorts.planner.contextFor('ada', {}).self.values.coldExposure, actor.values.coldExposure);
  assert.equal(game.worldSystems.snapshot().rows.length, 1);
  const cold = setup(t);
  restoreServices(cold.game, before);
  assert.equal(cold.game.worldSystems, undefined);
  cold.advance(0.06, true);
  assert.deepEqual(cold.game.worldSystems.snapshot().rows, game.worldSystems.snapshot().rows);
  assert.equal(cold.binding.travelEffect(), 'warmth');
  const saved = captureServices(cold.game);
  const bad = structuredClone(saved);
  bad.worldSystems.worldId = createWorldId({ deterministicSeed: 'different' });
  assert.throws(() => restoreServices(cold.game, bad));
  assert.deepEqual(cold.game.worldSystems.snapshot(), saved.worldSystems);
  cold.worldClock.advanceBy(86400, 'exploration');
  assert.equal(cold.advance(0.06, true).expired.length, 1);
  assert.equal(cold.binding.travelEffect(), false);
  restoreServices(game, { ...before, worldSystems: null, worldConsequences: null });
  assert.equal(game.worldSystems.snapshot().pending.length, 0);
  assert.equal(binding.travelEffect(), false);
  const stale = game.worldPorts.onFact, systems = game.worldSystems;
  binding.dispose();
  assert.equal(stale(events[0]).reason, 'disposed');
  assert.equal(systems.disposed, true);
  assert.equal(game.worldConsequences, null);
});

test('same world ID with a different seed fails before restoring services, legacy missing slice remains valid', t => {
  const { game, advance } = setup(t);
  advance();
  const before = captureServices(game);
  validateWorldSeed(seed, before.unifiedWorld);
  validateWorldSeed(seed, undefined);
  const wrong = { ...before.unifiedWorld, key: JSON.stringify([worldId, 'other-seed', 'ada']) };
  assert.throws(() => validateWorldSeed(seed, wrong), /seed mismatch/);
  assert.throws(() => game.unifiedWorld.restore(wrong), /session mismatch/);
  assert.deepEqual(captureServices(game), before);
});

test('both combat modes project a real hit once, without saving encounter conditions in world rows', t => {
  for (const mode of ['TURN_BASED', 'REALTIME']) {
    const { game, binding, events } = setup(t);
    const service = new CombatService({ sessionId: 'field', seed: 't18j_fire_bolt_hit_1', enforceTurnOrder: false });
    t.after(() => service.dispose());
    const unit = (id, faction, classId, x) => createCharacter({ id, name: id, classId, faction, level: 5,
      position: { x, y: 0, z: 0 } });
    const caster = Object.assign(unit('ada', 'party', 'wizard', 0), { initiativeBonus: 40 });
    const foe = Object.assign(unit('foe', 'hostile', 'fighter', 4), { initiativeBonus: -20, hp: 80,
      maxHp: 80, baseAC: 10, autoUseShieldReaction: false });
    Object.assign(game, { party: [caster], combatService: service, combat: service.engine });
    service.startEncounter([caster, foe]);
    const runtime = game.unifiedWorld = new UnifiedWorldRuntime(game);
    runtime.mode = mode;
    runtime.begin();
    const battle = runtime.battle;
    const command = { commandId: 'cast', actorId: caster.id, skillId: 'ember', targetIds: [foe.id] };
    assert.equal(battle.submit(command).ok, true);
    const hit = battle.step(135);
    battle.projectEffects(hit);
    battle.projectEffects(hit);
    assert.deepEqual(events.map(e => e.type), ['contact.heat'], mode);
    binding.step(runtime, true);
    assert.deepEqual(binding.lastResult.failedCommitted, []);
    assert.ok(binding.inspectActor(foe.id).active.some(row => row.effectId === 'combat.burning'));
    assert.ok(!game.worldSystems.snapshot().rows.some(row => row.effectId.startsWith('combat.')));
  }
});

test('same clock jump and frame partition agree, combat freeze can settle but active pause cannot', t => {
  const run = deltas => {
    const f = setup(t);
    const { game, worldClock, advance } = f;
    const stop = worldClock.acquirePause('combat_freeze', 'combat');
    const a = cook(game);
    game.fishingCookingManager.consumeMeal(a.uid);
    for (const dt of deltas) advance(dt);
    assert.equal(worldClock.getTotalGameSeconds(), 36000);
    const before = game.worldSystems.snapshot();
    assert.equal(before.rows.length, 1);
    game.unifiedWorld.mode = 'ACTIVE_PAUSE';
    advance(0.01);
    assert.deepEqual(game.worldSystems.snapshot(), before);
    stop.release();
    return before.rows;
  };
  assert.deepEqual(run([0.06]), run([0.03, 0.03]));
});

function services(t, g, stock = []) {
  const inventoryService = g.inventoryService = new InventoryService();
  inventoryService.ensureActor('ada', stock);
  inventoryService.ensureActor('vendor', []);
  const economyLedger = g.economyLedger = new EconomyLedger({ initialBalancesCp: { vendor: 5000, ada: 0 } });
  const productionService = g.productionService = new ProductionService({ inventoryService });
  g.transactionCoordinator = new TransactionCoordinator({ inventoryService, economyLedger, productionService });
  g.spatialWorld = new SpatialWorld();
  g.interiorFurnitureController = new InteriorFurnishingAndFurnitureInteraction({ scene: new Scene() });
  const atomic = connectAtomicWorld(g, g.interiorFurnitureController);
  t.after(async () => {
    g.atomicWorld?.dispose();
    await g.interiorFurnitureController.dispose();
    for (const svc of [g.spatialWorld, g.questService, g.transactionCoordinator, productionService,
      economyLedger, inventoryService]) svc?.dispose();
  });
  return atomic;
}

test('lit hearth warms a plate and actor, rain queues one authorized extinguish without repeat fuel', t => {
  const cells = grid(5, 6, 3, 0.25);
  cells.box(0, 0, 0, 4, 5, 2, 0x824638);
  cells.clearBox(2, 0, 1, 2, 5, 1);
  cells.clearBox(2, 0, 2, 2, 0, 2);
  const passageCells = Array.from({ length: 6 }, (_, y) => [2, y, 1]);
  const hearth = {
    portId: 'fire', burnMs: 600000, radiusM: 6, deltaC: 30,
    fuel: { portId: 'bin', itemId: 'split_log', quantity: 1 },
    grid: { dimX: 5, dimY: 6, dimZ: 3, origin: [-0.625, 0, -0.375], cellM: 0.25, solid: (...p) => !!cells.isSolid(...p) },
    flue: { id: 'flue', passageCells, inlet: passageCells[0], outlet: passageCells[5], minWidthM: 0.25 },
  };
  const socket = (id, actionId) => ({ ...rackExample().rack.furnishingMeta.interactionSockets[0],
    id, actionId, approachLocal: { position: { x: 0, y: 0, z: 0 }, yaw: Math.PI } });
  const entry = {
    id: 'stove', buildVisual: () => buildCraftAssetHandle('stove', cells),
    furnishingMeta: { interactionSockets: [socket('fire', 'warm_hands_by_fire'), socket('bin', 'carry_heavy_crate')] },
    atomicSpec: hostSpec({ id: 'fire', kind: 'light', socket: 'fire', at: [0, 0, 0] },
      { id: 'bin', kind: 'fuel', socket: 'bin', at: [0, 0, 0], slots: 2, accepts: ['fuel'] }),
  };
  const log = { id: 'log_asset', atomicSpec: itemSpec(['fuel']), buildVisual: () => ({ object3D: new Group() }) };
  const { game, advance, binding } = setup(t, { atomic: {
    packs: [{ packId: 'fuel_pack', entries: [log] }],
    items: [{ itemId: 'split_log', cardId: 'hardwood', packId: 'fuel_pack', assetId: log.id }],
    hasItem: id => id === 'split_log', authorize: () => true, canSeeFacility: () => true, transition: () => true,
    facilitiesFor: host => host.entry === entry ? { hearths: [hearth] } : null,
  } });
  game.weather = 'clear';
  const atomic = services(t, game, [{ id: 'split_log', quantity: 4 }]);
  const placed = game.interiorFurnitureController.placeFurnitureInstance({
    instanceId: 'stove1', entry, position: { x: 4, y: 2, z: 4 },
  });
  assert.equal(placed.atomicError, null);
  const { ambientCAt } = directorWorldOptions(game);
  const baseline = ambientCAt(point());
  for (const [portId, verb, args] of [['bin', 'deposit', { itemId: 'split_log', quantity: 2 }], ['fire', 'light']]) {
    const result = requestFacility(atomic, game.party[0], { commandId: verb, hostId: 'stove1', portId, verb,
      ...(args ? { args } : {}) });
    assert.equal(result.ok, true, result.reason);
  }
  assert.deepEqual(advance().rejected, []);
  assert.ok(ambientCAt(point()) > baseline);
  assert.ok(binding.inspectActor('ada').environment.heatC > 0);
  game.weather = 'rain';
  assert.deepEqual(advance().queuedIntents.map(i => i.verb), ['extinguish']);
  const result = advance();
  assert.equal(result.dispatchedIntents[0].result.ok, true);
  assert.equal(game.inventoryService.getItemCount('ada', 'split_log'), 2);
  assert.equal(advance().queuedIntents.length, 0);
});

test('foragers see only live berries, real gather updates inventory and personal quest, explicit sale settles once', t => {
  const { game, advance, events, binding } = setup(t, {
    plants: { placements: [{ regionId: '0,0', placementId: 'berry', species: 'bramble', at: [4, 0, 4] }] },
    worldConsequences: { authorizeTrade: fact => fact.payload.buyerId === 'vendor' && fact.payload.explicit === true },
  });
  const rootGroup = new Group();
  game.worldDirector = {
    seed, chunkStreamer: { rootGroup, loadedChunks: new Map([['0,0', { cx: 0, cz: 0 }]]),
      microFoliage: { group: rootGroup, plantFrame: () => ({ seconds: 0, wind: [1, 0, 0] }) } },
    samplePlantTerrain: () => ({ groundY: 2, normal: [0, 1, 0], material: 'loam', waterY: 1.85 }),
  };
  const atomic = services(t, game), hero = game.party[0], itemId = 'sweet_forest_berry';
  game.questService = new QuestService({ inventoryService: game.inventoryService, worldId, worldSeed: seed });
  game.questService.acceptQuest({ actorId: hero.id, questDef: { id: 'pick', title: '采果',
    stages: [{ id: 'find', title: '摘果', objectives: [{ id: 'fruit', type: 'pickup', itemId, requiredCount: 1 }] }],
    rewards: { goldGp: 0, xp: 0, items: [{ id: 'herb_bundle', quantity: 1 }] } } });
  advance();
  atomic.plants.update(hero, false);
  const row = [...atomic.plants.rows.values()][0];
  assert.ok(row, JSON.stringify(atomic.plants.lastFinding));
  hero.position.copy(row.host.contact);
  const wild = game.unifiedWorld.wild;
  const observe = () => wild.nearbyFood(hero.position, { frame: binding.frame(), maxDistanceM: 8 });
  const food = observe();
  assert.equal(food.known.length, 1);
  const targetKey = food.known[0].key;
  const forage = id => chooseIntent({
    self: subject({ worldId, kind: 'actor', id, tags: [], values: { hunger: 1 } }),
    known: observe().known, frame: binding.frame(), roll: () => 0,
    candidates: [{ id: 'pick', verb: 'forage', targetKey, score: 1, features: { food: 1, requiresKnown: 1 } }],
  });
  assert.equal(forage('deer').id, 'pick');
  const cmd = { ...atomic.plants.nearest(hero).intent, actorId: hero.id, commandId: 'gather1',
    sequence: 1, expectedRevision: game.inventoryService.getRevision() };
  assert.equal(atomic.execute(cmd).ok, true);
  atomic.execute(cmd);
  assert.equal(events.length, 1, atomic.plants.lastFactError);
  assert.equal(events[0].type, 'resource.gathered');
  assert.equal(forage('fox'), null);
  assert.deepEqual(advance().failedCommitted, []);
  assert.equal(game.inventoryService.getItemCount(hero.id, itemId), 1);
  assert.equal(game.questService.getQuestState('pick').status, 'READY_TO_TURN_IN');
  const sale = worldFact({ eventId: 'sell1', type: 'trade.sell', actorId: hero.id, sourceKey: null,
    targetKey: key('actor', 'vendor'), gameSec: binding.frame().gameSec,
    payload: { explicit: true, buyerId: 'vendor', sellerId: hero.id, items: [{ id: itemId, quantity: 1 }], totalCostGp: 2 } });
  assert.equal(binding.accept({ ...sale, payload: { ...sale.payload, explicit: false } }).reason, 'unauthorized');
  assert.equal(game.worldPorts.onFact(sale).accepted, true);
  assert.deepEqual(advance().failedCommitted, []);
  assert.equal(game.worldPorts.onFact(sale).duplicate, true);
  assert.equal(game.economyLedger.getBalanceCp(hero.id), 200);
  assert.equal(game.inventoryService.getItemCount(hero.id, itemId), 0);
  const claim = worldFact({ eventId: 'turn-in', type: 'quest.turn_in', actorId: hero.id, sourceKey: null,
    targetKey: key('actor', hero.id), gameSec: binding.frame().gameSec, payload: { questId: 'pick' } });
  assert.equal(binding.accept(claim).accepted, true);
  assert.deepEqual(advance().failedCommitted, []);
  assert.equal(game.questService.getQuestState('pick').status, 'COMPLETED');
  assert.equal(game.questService.getRewardGrantCount('pick'), 1);
  assert.equal(game.inventoryService.getItemCount(hero.id, 'herb_bundle'), 1);
  const saved = captureServices(game);
  restoreServices(game, saved);
  assert.equal(binding.accept(sale).duplicate, true);
  assert.equal(binding.accept(claim).duplicate, true);
  assert.equal(game.inventoryService.getItemCount(hero.id, 'herb_bundle'), 1);
  assert.equal(game.economyLedger.getBalanceCp(hero.id), 200);
});

test('a credited port receipt points to the gathering actor and cannot credit the bag twice', t => {
  const { game, advance, events } = setup(t);
  const inventory = game.inventoryService = new InventoryService();
  t.after(() => inventory.dispose());
  inventory.ensureActor('ada', []);
  const added = inventory.addItems('ada', [{ id: 'sweet_forest_berry', quantity: 1 }, { id: 'herb', quantity: 2 }],
    { commandId: 'port/yield/pick' });
  const port = key('port', JSON.stringify(['bush', 'fruit']));
  const fact = worldFact({ eventId: 'pick', actorId: 'ada', type: 'world.yield_collected',
    sourceKey: port, targetKey: key('actor', 'ada'), gameSec: 36000, payload: { hostId: 'bush', portId: 'fruit',
      verb: 'gather', via: 'gather', from: ['grove'], conditions: ['fruit_ripe'], items: added.itemsAdded } });
  assert.equal(game.worldPorts.atomic.onFact(fact).accepted, true);
  assert.equal(game.worldPorts.atomic.onFact(fact).duplicate, true);
  assert.deepEqual(events.map(e => [e.sourceKey, e.targetKey]), [[port, key('actor', 'ada')]]);
  assert.deepEqual(advance().failedCommitted, []);
  assert.equal(inventory.getItemCount('ada', 'sweet_forest_berry'), 1);
  assert.equal(inventory.getItemCount('ada', 'herb'), 2);
  assert.equal(game.worldConsequences.snapshot().records.length, 2);
});

function transport(routes, localPeerId) {
  return { localPeerId, state: 'HANDSHAKING', impairment: {},
    onMessage(fn) { routes.set(localPeerId, fn); return () => routes.delete(localPeerId); },
    onTransportReconnected() { return () => {}; },
    notifySessionPhase(next) { this.state = next; }, getMetrics: () => ({}),
    send(raw, { targetPeerId } = {}) {
      const parsed = deserializeWirePacket(serializeWirePacket(raw));
      assert.equal(parsed.ok, true);
      let sent = 0;
      for (const [id, recv] of routes) {
        if (id === localPeerId || (targetPeerId && targetPeerId !== '*' && targetPeerId !== id)) continue;
        queueMicrotask(() => recv({ ...parsed.packet, fromPeerId: localPeerId }));
        sent++;
      }
      return sent;
    },
  };
}

test('negotiated host view, guest isolation, rebuild barrier and return to parked solo state', async t => {
  const routes = new Map(), worldDescriptor = { worldId };
  const host = setup(t), guest = setup(t);
  host.game.party.pop();
  const session = (f, localPeerId, localActorId) => {
    const game = f.game;
    const room = new HostAuthoritativeSession({ localPeerId, localActorId, worldDescriptor,
      transport: transport(routes, localPeerId), worldClock: game.worldClock, ...roomWorldOptions(game, worldDescriptor) });
    game.multiplayerRuntime = { session: room };
    return room;
  };
  guest.advance();
  const solo = guest.game.worldSystems.snapshot();
  const h = session(host, 'peer_host', 'ada'), c = session(guest, 'peer_guest', 'bea');
  t.after(async () => { await c.dispose(); await h.dispose(); });
  const initialPosition = { x: 4, y: 2, z: 5 };
  await h.joinRoom('rain', { role: 'host', initialPosition });
  await c.joinRoom('rain', { role: 'client', hostPeerId: 'peer_host', initialPosition });
  await new Promise(resolve => setImmediate(resolve));
  host.advance();
  await new Promise(resolve => setImmediate(resolve));
  guest.advance();
  assert.equal(guest.game.worldSystems, null);
  assert.equal(guest.binding.accept({}).reason, 'not_authority');
  assert.equal(host.game.worldSystems.authority, 'host');
  assert.deepEqual(c.worldEffectsView.subjects.map(s => s.key), [key('actor', 'bea')]);
  const food = cook(host.game);
  assert.equal(host.game.fishingCookingManager.consumeMeal(food.uid, { actorId: 'bea' }).ok, true);
  host.advance();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(guest.binding.travelEffect(), 'warmth');
  assert.ok(!JSON.stringify(c.worldEffectsView).includes(food.uid));
  assert.equal(c.requestWorldEffectsRebuild() !== false, true);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(guest.binding.travelEffect(), 'warmth');
  guest.game.multiplayerRuntime = null;
  guest.binding.ensure();
  assert.deepEqual(guest.game.worldSystems.snapshot(), solo);
});

test('rollback option, streaming opt-in, ownership of weather removal and no guest mutation', t => {
  const { game, binding } = setup(t, { worldSystems: false, streaming: { enabled: true } });
  assert.equal(binding, null);
  assert.equal(roomWorldOptions(game, { worldId }).worldEffects, false);
  assert.equal(directorWorldOptions(game).streaming.enabled, true);
  game._isHeadless = true;
  assert.equal(directorWorldOptions(game).streaming.enabled, false);
  game.combat.surfaces = [{ type: 'oil_inferno' }, { type: 'campfire_art' }];
  game.multiplayerRuntime = { session: { roomId: 'r', role: 'client' } };
  assert.equal(applyWeatherSurfaces(game), false);
  game.multiplayerRuntime = null;
  assert.equal(applyWeatherSurfaces(game), true);
  assert.deepEqual(game.combat.surfaces, [{ type: 'campfire_art' }]);
});

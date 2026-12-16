import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Scene, Vector3 } from 'three';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame, subject, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { resolveContacts, sampleDrive } from '../src/domain/world/ContactRules.js';
import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { WitnessAndDisposition } from '../src/ai/npc/WitnessAndDisposition.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { createActuatorProjection } from '../src/world/machinery/ActuatorProjection.js';
import { facilityInputs, requestFacility } from '../src/app/FacilityInputs.js';
import { connectAtomicWorld, captureServices, restoreServices } from '../src/app/SessionServices.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { hostSpec, itemSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { grid } from '../src/core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';

const WORLD_ID = 'world_t18_fac';
const point = (x = 0, y = 0, z = 1) => new Vector3(x, y, z);
const socket = (id, actionId, pos = { x: 0, y: 0, z: 0 }) => ({
  ...rackExample().rack.furnishingMeta.interactionSockets[0],
  id,
  actionId,
  approachLocal: { position: { ...pos }, yaw: Math.PI },
  contactLocal: { position: { ...pos }, yaw: Math.PI },
  exitLocal: { position: { ...pos }, yaw: Math.PI },
});
const port = (id, kind, extra = {}) => ({ id, kind, socket: id, at: [0, 0, 0], ...extra });
const portKey = (hostId, portId, worldId = WORLD_ID) =>
  subjectKey({ worldId, kind: 'port', id: JSON.stringify([hostId, portId]) });

function close(actual, expected, eps = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} within ${eps} of ${expected}`);
}

function buildHearthEntry(burnMs = 1000, extra = {}) {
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
  const flue = { id: 'main_flue', passageCells, inlet: passageCells[0], outlet: passageCells[5], minWidthM: 0.25 };
  const hearth = {
    portId: 'fire',
    flue,
    grid: survey,
    burnMs,
    fuel: { portId: 'bin', itemId: 'split_log', quantity: 1 },
    ...extra,
  };
  const entry = {
    id: 'test_hearth',
    buildVisual: () => buildCraftAssetHandle('test_hearth', cells),
    furnishingMeta: {
      interactionSockets: [socket('fire', 'warm_hands_by_fire'), socket('bin', 'carry_heavy_crate')],
    },
    atomicSpec: hostSpec(
      port('fire', 'light'),
      port('bin', 'fuel', { slots: 2, accepts: ['fuel'] })
    ),
  };
  return { entry, hearth, cells };
}

function buildTableEntry(id = 'test_table') {
  return {
    id,
    buildVisual: () => {
      const root = new Group();
      const top = new Mesh(new BoxGeometry(1, 0.1, 1), new MeshBasicMaterial());
      top.position.y = 0.75;
      root.add(top);
      return { object3D: root };
    },
    furnishingMeta: { interactionSockets: [socket('plate', 'idle_breathing_look')] },
    atomicSpec: hostSpec(
      port('plate', 'surface', { accepts: ['food'], clearanceM: [0.5, 0.5, 0.5] })
    ),
  };
}

function buildChairEntry(id = 'test_chair') {
  return {
    id,
    buildVisual: () => ({ object3D: new Group() }),
    furnishingMeta: { interactionSockets: [socket('seat', 'sit_chair_relaxed')] },
    atomicSpec: hostSpec(port('seat', 'seat')),
  };
}

function buildGateEntry(id = 'test_gate', { withNode = true } = {}) {
  const gatePart = { node: 'gate_leaf', mode: 'actuator', travel: 'slide', axis: [0, 1, 0], amplitude: 2, speed: 12 };
  return {
    id,
    kineticParts: withNode ? [gatePart] : [{ ...gatePart }],
    buildVisual: () => {
      const root = new Group();
      if (withNode) {
        const leaf = new Mesh(new BoxGeometry(1, 1, 0.1), new MeshBasicMaterial());
        leaf.name = 'gate_leaf';
        root.add(leaf);
      }
      return { object3D: root };
    },
    furnishingMeta: { interactionSockets: [socket('lever', 'idle_breathing_look')] },
    atomicSpec: hostSpec(port('lever', 'control', { node: 'gate_leaf' })),
  };
}

function createSimClock(simMs = 0) {
  return {
    simMs,
    tickId: 1,
    dispose() {},
    serialize() {
      return { version: 1, simMs: this.simMs, tickId: this.tickId };
    },
  };
}

function createFixture(t, customOptions = {}) {
  const inventoryService = new InventoryService();
  const economyLedger = new EconomyLedger();
  const productionService = new ProductionService({ inventoryService });
  const transactionCoordinator = new TransactionCoordinator({ inventoryService, productionService, economyLedger });
  const ctrl = new InteriorFurnishingAndFurnitureInteraction({ scene: new Scene() });
  const worldClock = new WorldClock();
  const actors = [
    { id: 'hero', hp: 10, floorId: 0, position: point(), yaw: Math.PI },
    { id: 'worker', hp: 10, floorId: 0, position: point(), yaw: Math.PI },
    { id: 'fox', hp: 10, floorId: 0, position: point(), yaw: Math.PI },
    { id: 'crow', hp: 10, floorId: 0, position: point(), yaw: Math.PI },
  ];
  inventoryService.ensureActor('hero', [
    { id: 'split_log', quantity: 4 },
    { id: 'hot_stew', instanceId: 'stew_1', quantity: 1 },
    { id: 'hot_stew', instanceId: 'stew_2', quantity: 1 },
  ]);
  for (const id of ['worker', 'fox', 'crow']) inventoryService.ensureActor(id, []);

  const logAsset = { id: 'log_asset', atomicSpec: itemSpec(['fuel']), buildVisual: () => ({ object3D: new Group() }) };
  const stewAsset = {
    id: 'stew_asset',
    atomicSpec: itemSpec(['food'], { kind: 'surface', at: [0, 0, 0], sizeM: [0.3, 0.2, 0.3] }),
    buildVisual: () => ({ object3D: new Group() }),
  };
  const house = buildHearthEntry(1000, { radiusM: 6, deltaC: 30 });
  const facts = [];
  const commits = [];
  const policy = {
    access: true,
    visible: true,
    transition: true,
    obstructed: false,
    allowCombatContact: false,
    throwOnFact: false,
    reenterOnFact: false,
    reenterResult: null,
    machine: null,
  };

  const atomic = {
    worldId: WORLD_ID,
    packs: [{ packId: 't18_pack', entries: [logAsset, stewAsset] }],
    items: [
      { itemId: 'split_log', cardId: 'hardwood', packId: 't18_pack', assetId: 'log_asset' },
      { itemId: 'hot_stew', cardId: 'herb', packId: 't18_pack', assetId: 'stew_asset' },
    ],
    hasItem: (id) => id === 'split_log' || id === 'hot_stew',
    authorize: customOptions.omitAuthorize ? undefined : () => policy.access,
    canSeeFacility: customOptions.omitCanSee ? undefined : () => policy.visible,
    transition: () => policy.transition,
    allowCombatContact: (intent) => policy.allowCombatContact && intent.reason === 'contact.water',
    facilitiesFor: (host) => {
      if (host.entry === house.entry) return { hearths: [house.hearth] };
      return policy.machine?.(host);
    },
    onCommit: (cmd, events) => commits.push({ cmd, events }),
    onFact: (fact) => {
      facts.push(fact);
      if (policy.reenterOnFact && !policy.reenterResult) {
        policy.reenterResult = requestFacility(game.atomicWorld, actors[0], {
          commandId: 'reenter_probe',
          hostId: 'inn',
          portId: 'fire',
          verb: 'extinguish',
        });
      }
      if (policy.throwOnFact) throw new Error('observer_failed');
    },
    ...customOptions.atomic,
  };

  const game = {
    activeWorldId: WORLD_ID,
    worldClock,
    inventoryService,
    economyLedger,
    productionService,
    transactionCoordinator,
    unifiedWorld: createSimClock(0),
    combat: { inCombat: false },
    party: actors,
    interiorFurnitureController: ctrl,
    worldPorts: { atomic },
  };
  const world = connectAtomicWorld(game, ctrl);

  t.after(async () => {
    game.atomicWorld?.dispose();
    await ctrl.dispose();
    for (const service of [transactionCoordinator, productionService, inventoryService, economyLedger]) {
      service.dispose();
    }
  });

  const place = (instanceId = 'inn', entry = house.entry, extra = {}) => {
    const row = ctrl.placeFurnitureInstance({ instanceId, entry, ...extra });
    assert.equal(row.atomicError, null);
    return row;
  };
  const frameAt = (overrides = {}) => {
    const base = readFrame({
      worldId: WORLD_ID,
      authority: overrides.authority ?? 'solo',
      clock: worldClock,
      tick: overrides.tick ?? game.unifiedWorld.tickId,
      simMs: overrides.simMs ?? game.unifiedWorld.simMs,
      round: 0,
      paused: overrides.paused ?? false,
    });
    assert.notEqual(base.ok, false, base.reason);
    return base;
  };
  const tick = (simMs, advanceClockSec = 0) => {
    game.unifiedWorld.simMs = simMs;
    game.unifiedWorld.tickId += 1;
    if (advanceClockSec > 0) worldClock.advanceBy(advanceClockSec, 'exploration');
    return game.atomicWorld.updateFacilities();
  };
  const restore = (save) => {
    restoreServices(game, JSON.parse(JSON.stringify(save)));
    game.unifiedWorld = createSimClock(game.pendingUnifiedWorld.simMs);
    return connectAtomicWorld(game, ctrl);
  };
  const stock = (hostId = 'inn', portId = 'bin') =>
    game.atomicWorld.authority.inspect(hostId, portId)?.items[0]?.quantity ?? 0;

  return { world, game, ctrl, actors, worldClock, house, facts, commits, policy, inv: inventoryService, place, frameAt, tick, restore, stock };
}

test('hearth exemplar: deposit wood, reject blocked flue and no fuel, warm environment, spread contact heat, burn out cleanly', (t) => {
  const f = createFixture(t);
  const { world, actors, house, facts, place, frameAt, tick, stock } = f;
  const [hero] = actors;
  place();

  // No fuel yet -> rejected, zero facts, zero heat sources.
  const noFuel = requestFacility(world, hero, { commandId: 'light_1', hostId: 'inn', portId: 'fire', verb: 'light' });
  assert.equal(noFuel.ok, false);
  assert.equal(noFuel.reason, 'no_fuel');
  assert.equal(facts.length, 0);
  const coldInputs = facilityInputs(world, frameAt());
  assert.deepEqual(coldInputs.heatSources, []);
  assert.deepEqual(coldInputs.contacts, []);

  // Deposit wood via requestFacility.
  const dep = requestFacility(world, hero, {
    commandId: 'dep_1',
    hostId: 'inn',
    portId: 'bin',
    verb: 'deposit',
    args: { itemId: 'split_log', quantity: 2 },
  });
  assert.equal(dep.ok, true, dep.reason);
  assert.equal(stock(), 2);
  assert.equal(facts.length, 1);
  assert.equal(facts[0].type, 'facility.changed');
  assert.equal(facts[0].actorId, 'hero');
  assert.equal(facts[0].payload.portId, 'bin');
  assert.equal(facts[0].payload.verb, 'deposit');
  assert.equal(facts[0].payload.quantity, 2);

  // Blocked flue -> rejected, fuel stays intact, zero new facts.
  house.cells.set(2, 4, 1, 0x555555);
  const blocked = requestFacility(world, hero, { commandId: 'light_1', hostId: 'inn', portId: 'fire', verb: 'light' });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, 'transition_blocked');
  assert.equal(stock(), 2);
  assert.equal(facts.length, 1);

  // Unblock flue -> retry with same failed commandId succeeds!
  house.cells.clearBox(2, 4, 1, 2, 4, 1);
  const lit = requestFacility(world, hero, { commandId: 'light_1', hostId: 'inn', portId: 'fire', verb: 'light' });
  assert.equal(lit.ok, true, lit.reason);
  assert.equal(stock(), 1);
  assert.equal(facts.length, 2);
  assert.equal(facts[1].type, 'facility.changed');
  assert.equal(facts[1].payload.verb, 'light');
  assert.equal(facts[1].payload.portId, 'fire');
  assert.equal(facts[1].payload.active, true);
  assert.equal(Object.isFrozen(facts[1]), true);

  // No-op light by another actor produces zero extra facts.
  const noop = requestFacility(world, actors[1], { commandId: 'light_noop', hostId: 'inn', portId: 'fire', verb: 'light' });
  assert.equal(noop.ok, true);
  assert.equal(facts.length, 2);

  // facilityInputs returns exact 4-key heatSource accepted by sampleEnvironment + contact.heat.
  const litInputs = facilityInputs(world, frameAt());
  assert.equal(litInputs.heatSources.length, 1);
  assert.deepEqual(Object.keys(litInputs.heatSources[0]).sort(), ['deltaC', 'key', 'position', 'radiusM']);
  assert.equal(litInputs.heatSources[0].key, portKey('inn', 'fire'));
  assert.equal(litInputs.heatSources[0].radiusM, 6);
  assert.equal(litInputs.heatSources[0].deltaC, 30);

  const probePos = { x: 0, y: 0.125, z: 0.5 };
  const baseEnv = sampleEnvironment({ position: probePos, climate01: 0.5, hour: 12, weather: 'clear', shelter: 0 });
  const warmEnv = sampleEnvironment({
    position: probePos,
    climate01: 0.5,
    hour: 12,
    weather: 'clear',
    shelter: 0,
    heatSources: litInputs.heatSources,
  });
  assert.notEqual(warmEnv.ok, false, warmEnv.reason);
  assert.ok(warmEnv.heatC > 20, `expected warm heatC, got ${warmEnv.heatC}`);
  assert.ok(warmEnv.ambientC > baseEnv.ambientC);

  // Domain, floor, LOS filtering in facilityInputs.
  assert.equal(facilityInputs(world, frameAt(), { domainId: SpatialDomainId.SUBTERRANEAN }).heatSources.length, 0);
  assert.equal(facilityInputs(world, frameAt(), { floorId: 1 }).heatSources.length, 0);
  assert.equal(
    facilityInputs(world, frameAt(), { fromPosition: { x: 0, y: 1, z: 2 }, lineOfSight: () => false }).heatSources.length,
    0
  );
  assert.equal(
    facilityInputs(world, frameAt(), { fromPosition: { x: 0, y: 1, z: 2 }, lineOfSight: () => true }).heatSources.length,
    1
  );

  // Paused frame retains heatSources but emits no contacts.
  const pausedInputs = facilityInputs(world, frameAt({ paused: true }));
  assert.equal(pausedInputs.heatSources.length, 1);
  assert.equal(pausedInputs.contacts.length, 0);

  // facilityInputs is read-only when given a future simMs.
  const futureInputs = facilityInputs(world, frameAt({ simMs: 5000 }));
  assert.equal(futureInputs.heatSources.length, 0);
  assert.equal(world.facility.active('inn', 'fire'), true);
  assert.equal(world.facility.hearthState('inn', 'fire').settledAtMs, 0);

  // Contact heat propagates to dry wood and is blocked by wet wood without self-exciting hearth.
  assert.equal(litInputs.contacts.length, 1);
  const heatContact = litInputs.contacts[0];
  assert.equal(heatContact.type, 'contact.heat');
  const dryWoodKey = subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'log_dry' });
  const wetWoodKey = subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'log_wet' });
  const hearthSubj = subject({ worldId: WORLD_ID, kind: 'port', id: JSON.stringify(['inn', 'fire']), tags: ['hearth', 'lit', 'flue_passed'], values: { fuel: 1 } });
  const drySubj = subject({ worldId: WORLD_ID, kind: 'item', id: 'log_dry', tags: ['dry_wood'], values: {} });
  const wetSubj = subject({ worldId: WORLD_ID, kind: 'item', id: 'log_wet', tags: ['dry_wood', 'wet'], values: { moisture01: 1 } });
  const spread = resolveContacts({
    fact: heatContact,
    frame: frameAt(),
    subjects: [hearthSubj, drySubj, wetSubj],
    neighbors: (k) => (k === hearthSubj.key ? [dryWoodKey, wetWoodKey] : []),
    environment: () => warmEnv,
    limits: { maxDepth: 2, maxVisits: 10 },
  });
  assert.notEqual(spread.ok, false, spread.reason);
  assert.ok(spread.edits.some((e) => e.op === 'apply' && e.effectId === 'surface.burning' && e.targetKey === dryWoodKey));
  assert.ok(!spread.edits.some((e) => e.targetKey === wetWoodKey));
  assert.ok(spread.cues.some((c) => c.type === 'contact.blocked' && c.targetKey === wetWoodKey && c.reason === 'wet'));

  // Burnout emits a single actorId=null fact with cause='burnout'; repeat tick emits nothing.
  tick(1000, 1);
  assert.equal(world.facility.active('inn', 'fire'), false);
  assert.equal(facts.length, 3);
  assert.equal(facts[2].type, 'facility.changed');
  assert.equal(facts[2].actorId, null);
  assert.equal(facts[2].sourceKey, null);
  assert.equal(facts[2].payload.verb, 'extinguish');
  assert.equal(facts[2].payload.active, false);
  assert.equal(facts[2].payload.cause, 'burnout');
  assert.equal(facts[2].gameSec, 1);
  tick(1000, 0);
  assert.equal(facts.length, 3);

  // Embers drop to half deltaC and emit no contact.heat; after cooling, cold removes heatSource.
  const emberInputs = facilityInputs(world, frameAt());
  assert.equal(emberInputs.heatSources.length, 1);
  close(emberInputs.heatSources[0].deltaC, 15);
  assert.equal(emberInputs.contacts.length, 0);

  tick(2000, 1);
  const afterCold = facilityInputs(world, frameAt());
  assert.equal(afterCold.heatSources.length, 0);
  const cooledEnv = sampleEnvironment({
    position: probePos,
    climate01: 0.5,
    hour: 12,
    weather: 'clear',
    shelter: 0,
    heatSources: afterCold.heatSources,
  });
  assert.equal(cooledEnv.heatC, 0);
  assert.equal(cooledEnv.ambientC, baseEnv.ambientC);
});

test('water/fire boundary: unsheltered rain extinguishes hearth via ContactRules, sheltered stays lit, save/restore survives without re-emitting', (t) => {
  const f = createFixture(t);
  const { world, game, actors, facts, inv, place, frameAt, tick, restore, stock } = f;
  const [hero] = actors;
  place();

  assert.ok(requestFacility(world, hero, { commandId: 'd1', hostId: 'inn', portId: 'bin', verb: 'deposit', args: { itemId: 'split_log', quantity: 2 } }).ok);
  assert.ok(requestFacility(world, hero, { commandId: 'l1', hostId: 'inn', portId: 'fire', verb: 'light' }).ok);
  const revAfterLight = inv.getRevision();
  const factsAfterLight = facts.length;

  // Sheltered hearth in rain: no contact.water emitted; ContactRules blocks rain.
  const shelteredInputs = facilityInputs(world, frameAt(), {
    environment: (pos) => sampleEnvironment({ position: pos, weather: 'rain', shelter: 1 }),
  });
  assert.ok(!shelteredInputs.contacts.some((c) => c.type === 'contact.water'));
  const hearthSubj = subject({ worldId: WORLD_ID, kind: 'port', id: JSON.stringify(['inn', 'fire']), tags: ['hearth', 'lit', 'flue_passed'], values: { fuel: 1 } });
  const shelteredRain = resolveContacts({
    fact: worldFact({
      eventId: 'evt_shelter_rain',
      type: 'contact.water',
      actorId: null,
      sourceKey: null,
      targetKey: hearthSubj.key,
      gameSec: 0,
      payload: { rain: true, source: 'rain' },
    }),
    frame: frameAt(),
    subjects: [hearthSubj],
    neighbors: () => [],
    environment: () => sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, weather: 'rain', shelter: 1 }),
    limits: { maxDepth: 0, maxVisits: 2 },
  });
  assert.equal(shelteredRain.intents.length, 0);
  assert.ok(shelteredRain.cues.some((c) => c.type === 'contact.blocked' && c.reason === 'sheltered'));

  // Unsheltered rain: contact.water ordered before contact.heat.
  tick(200, 0);
  const rainInputs = facilityInputs(world, frameAt(), {
    environment: (pos) => sampleEnvironment({ position: pos, weather: 'rain', shelter: 0 }),
  });
  assert.equal(rainInputs.contacts[0].type, 'contact.water');
  assert.equal(rainInputs.contacts[1].type, 'contact.heat');

  const resolved = resolveContacts({
    fact: rainInputs.contacts[0],
    frame: frameAt(),
    subjects: [hearthSubj],
    neighbors: () => [],
    environment: () => sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, weather: 'rain', shelter: 0 }),
    limits: { maxDepth: 0, maxVisits: 2 },
  });
  assert.equal(resolved.intents.length, 1);
  const extIntent = resolved.intents[0];
  assert.equal(extIntent.verb, 'extinguish');
  assert.equal(extIntent.actorId, null);

  // Environmental light intent with actor=null is forbidden (cannot debit fuel).
  assert.equal(
    requestFacility(world, null, { ...extIntent, id: 'env_light_bad', verb: 'light', ruleId: 'facility.light' }).reason,
    'missing_actor'
  );

  // Apply rain extinguish through requestFacility.
  const ext = requestFacility(world, null, extIntent, { frame: frameAt() });
  assert.equal(ext.ok, true, ext.reason);
  assert.equal(ext.changed, true);
  assert.equal(world.facility.active('inn', 'fire'), false);
  assert.equal(inv.getRevision(), revAfterLight);
  assert.equal(stock(), 1);
  assert.equal(facts.length, factsAfterLight + 1);
  assert.equal(facts.at(-1).actorId, null);
  assert.equal(facts.at(-1).payload.verb, 'extinguish');
  assert.equal(facts.at(-1).payload.cause, 'rain');

  // Re-submitting the exact same rain extinguish intent fails cleanly.
  assert.equal(requestFacility(world, null, extIntent).reason, 'command_conflict');

  // Immediately drops deltaC from flame (30) to embers (15), then cools to 0.
  close(facilityInputs(world, frameAt()).heatSources[0].deltaC, 15);
  tick(1200, 1);
  assert.equal(facilityInputs(world, frameAt()).heatSources.length, 0);

  // Save & restore succeeds cleanly and emits zero facts on restore; hearth can be re-lit.
  const save = captureServices(game);
  const beforeRestoreFacts = facts.length;
  const restored = restore(save);
  assert.equal(facts.length, beforeRestoreFacts);
  assert.equal(restored.facility.active('inn', 'fire'), false);
  assert.ok(requestFacility(restored, hero, { commandId: 'relight_1', hostId: 'inn', portId: 'fire', verb: 'light' }).ok);
  assert.equal(restored.facility.active('inn', 'fire'), true);
  assert.equal(stock(), 0);
});

test('contested food grab: DecisionPolicy chooses take, requires explicit contestable target, only one winner succeeds and leaves a witness', (t) => {
  const f = createFixture(t, { omitAuthorize: true });
  const { world, actors, facts, inv, policy, place, frameAt } = f;
  const [hero, , fox, crow] = actors;

  const publicRow = place('camp_table', buildTableEntry('camp_table_asset'));
  publicRow.atomicHost.ownerId = 'hero';
  publicRow.atomicHost.factionId = 'freeport';
  publicRow.atomicHost.contestablePorts = ['plate'];

  const privateRow = place('private_table', buildTableEntry('private_table_asset'));
  privateRow.atomicHost.ownerId = 'hero';

  // Owner places two distinct unique stews.
  assert.ok(requestFacility(world, hero, {
    commandId: 'put_1',
    hostId: 'camp_table',
    portId: 'plate',
    verb: 'place',
    args: { itemId: 'hot_stew', instanceId: 'stew_1', quantity: 1 },
  }).ok);
  assert.ok(requestFacility(world, hero, {
    commandId: 'put_2',
    hostId: 'private_table',
    portId: 'plate',
    verb: 'place',
    args: { itemId: 'hot_stew', instanceId: 'stew_2', quantity: 1 },
  }).ok);

  // Non-contestable owned target rejects rival grab and emits no fact.
  const factsBefore = facts.length;
  assert.equal(requestFacility(world, fox, {
    commandId: 'steal_denied',
    hostId: 'private_table',
    portId: 'plate',
    verb: 'take',
    args: { itemId: 'hot_stew', instanceId: 'stew_2', quantity: 1 },
  }).reason, 'not_contestable');
  assert.equal(facts.length, factsBefore);

  // Non-take verb on owned host without authorize callback rejected as not_owner.
  const chairRow = place('hero_chair', buildChairEntry());
  chairRow.atomicHost.ownerId = 'hero';
  assert.equal(requestFacility(world, fox, {
    commandId: 'sit_other',
    hostId: 'hero_chair',
    portId: 'seat',
    verb: 'sit',
  }).reason, 'not_owner');

  // Hidden contestable target rejects rival grab.
  policy.visible = false;
  assert.equal(requestFacility(world, fox, {
    commandId: 'steal_hidden',
    hostId: 'camp_table',
    portId: 'plate',
    verb: 'take',
    contested: true,
    args: { itemId: 'hot_stew', instanceId: 'stew_1', quantity: 1 },
  }).reason, 'hidden');
  policy.visible = true;

  // DecisionPolicy proposes taking the visible food for hungry bold fox.
  const plateKey = portKey('camp_table', 'plate');
  const foxSubj = subject({
    worldId: WORLD_ID,
    kind: 'actor',
    id: 'fox',
    tags: ['nocturnal'],
    values: { intelligence: 8, morale: 0.7, hunger: 0.95, boldness: 0.85, sociability: 0.2 },
  });
  const candidates = [
    { id: 'cand_take', verb: 'take', targetKey: plateKey, score: 1, features: { food: 1, owned: 1, visible: 1 } },
    { id: 'cand_yield', verb: 'yield', targetKey: plateKey, score: 0, features: { food: 1 } },
  ];
  const decision = chooseIntent({ self: foxSubj, known: [], candidates, frame: frameAt() });
  assert.equal(decision.id, 'cand_take');

  const witness = new WitnessAndDisposition({
    lineOfSight: (from) => from.x >= 0,
    reportRadiusM: 12,
  });
  const witnesses = [
    { actorId: 'guard_1', pos: { x: 2, y: 0, z: 1 }, factionId: 'freeport', isGuard: true },
    { actorId: 'blind_npc', pos: { x: -2, y: 0, z: 1 }, factionId: 'freeport' },
  ];

  // Fox and crow race on the same inventory revision for stew_1.
  const rev = inv.getRevision();
  const win = requestFacility(world, fox, {
    id: decision.id,
    targetKey: plateKey,
    verb: 'take',
    contested: true,
    expectedRevision: rev,
    args: { itemId: 'hot_stew', instanceId: 'stew_1', quantity: 1 },
  }, { witness, witnesses });
  assert.equal(win.ok, true, win.reason);
  assert.deepEqual(win.witness.witnessIds, ['guard_1']);
  assert.equal(win.witness.stance, 'HOSTILE');
  assert.ok(win.witness.reportId?.startsWith('case:'));
  assert.equal(facts.length, factsBefore + 1);
  assert.equal(facts.at(-1).actorId, 'fox');
  assert.equal(facts.at(-1).payload.instanceId, 'stew_1');

  // Crow fails on stale revision, and also fails when retrying on fresh revision.
  const loseStale = requestFacility(world, crow, {
    commandId: 'crow_grab_1',
    targetKey: plateKey,
    verb: 'take',
    contested: true,
    expectedRevision: rev,
    args: { itemId: 'hot_stew', instanceId: 'stew_1', quantity: 1 },
  }, { witness, witnesses });
  assert.equal(loseStale.ok, false);
  assert.equal(loseStale.reason, 'stale');
  assert.equal(loseStale.witness, undefined);

  const loseEmpty = requestFacility(world, crow, {
    commandId: 'crow_grab_2',
    targetKey: plateKey,
    verb: 'take',
    contested: true,
    args: { itemId: 'hot_stew', instanceId: 'stew_1', quantity: 1 },
  }, { witness, witnesses });
  assert.equal(loseEmpty.ok, false);
  assert.equal(facts.length, factsBefore + 1);

  // Total stew_1 count across all actors is strictly 1 (owned by fox).
  const countStew1 = ['hero', 'fox', 'crow'].reduce(
    (sum, id) => sum + inv.getInventory(id).filter((i) => i.instanceId === 'stew_1').length,
    0
  );
  assert.equal(countStew1, 1);
  assert.equal(inv.getInventory('fox').some((i) => i.instanceId === 'stew_1'), true);
});

test('validation, empty shell, duplicates, lease contention, combat, disconnect, guest, onFact isolation, and PlantWorld gather skip', async (t) => {
  const f = createFixture(t);
  const { world, game, actors, facts, commits, policy, inv, place, frameAt, stock } = f;
  const [hero, worker] = actors;
  place();

  // Untraceable intent, unknown verb, target mismatch, cross-world, accessor property.
  assert.equal(requestFacility(world, hero, { hostId: 'inn', portId: 'fire', verb: 'light' }).reason, 'untraceable_intent');
  assert.equal(requestFacility(world, hero, { commandId: 'u1', hostId: 'inn', portId: 'fire', verb: 'grab' }).reason, 'unsupported');
  assert.equal(requestFacility(world, hero, {
    commandId: 'u2',
    hostId: 'inn',
    portId: 'fire',
    targetKey: portKey('inn', 'bin'),
    verb: 'light',
  }).reason, 'target_mismatch');
  assert.equal(requestFacility(world, hero, {
    commandId: 'u3',
    targetKey: portKey('inn', 'fire', 'other_world'),
    verb: 'light',
  }).reason, 'cross_world_identity');
  assert.equal(facilityInputs(world, { worldId: 'other_world', gameSec: 0 }).reason, 'cross_world_identity');
  const getterIntent = { commandId: 'g1', hostId: 'inn', portId: 'fire' };
  Object.defineProperty(getterIntent, 'verb', { enumerable: true, get() { throw new Error('boom'); } });
  assert.equal(requestFacility(world, hero, getterIntent).reason, 'invalid_intent');
  assert.equal(requestFacility(world, hero, { commandId: 'u4', hostId: 'missing', portId: 'fire', verb: 'light' }).reason, 'unbound');

  // Empty shell: host with missing root or missing articulated port.node.
  const chairEntry = buildChairEntry('shell_chair');
  const shellRoot = new Group();
  const shellSocket = { ...socket('seat', 'sit_chair_relaxed'), id: 'shell::seat', entityId: 'shell' };
  f.ctrl.socketRegistry.registerSocket(shellSocket);
  const unbindShell = world.bind({ id: 'shell', entry: chairEntry, root: shellRoot });
  world.hosts.get('shell').host.root = null;
  assert.equal(requestFacility(world, hero, { commandId: 's1', hostId: 'shell', portId: 'seat', verb: 'sit' }).reason, 'empty_shell');
  unbindShell();
  await f.ctrl.socketRegistry.unregisterEntity('shell');

  const hollowGate = {
    id: 'hollow_gate',
    kineticParts: [{ node: 'gate_leaf', mode: 'actuator', axis: [0, 1, 0], amplitude: 2, speed: 6 }],
    buildVisual: () => ({ object3D: new Group() }),
    furnishingMeta: { interactionSockets: [socket('lever', 'idle_breathing_look')] },
    atomicSpec: hostSpec(port('lever', 'control', { node: 'gate_leaf' })),
  };
  const gateSocket = { ...socket('lever', 'idle_breathing_look'), id: 'hgate::lever', entityId: 'hgate' };
  f.ctrl.socketRegistry.registerSocket(gateSocket);
  const unbindGate = world.bind({ id: 'hgate', entry: hollowGate, root: new Group() });
  assert.equal(requestFacility(world, hero, { commandId: 's2', hostId: 'hgate', portId: 'lever', verb: 'activate' }).reason, 'empty_shell');
  unbindGate();
  await f.ctrl.socketRegistry.unregisterEntity('hgate');

  // Duplicate submission: replay with same seq vs conflict without seq / different payload.
  const depCmd = {
    commandId: 'dep_dup',
    sequence: 1,
    expectedRevision: inv.getRevision(),
    hostId: 'inn',
    portId: 'bin',
    verb: 'deposit',
    args: { itemId: 'split_log', quantity: 1 },
  };
  const first = requestFacility(world, hero, depCmd);
  assert.equal(first.ok, true);
  assert.equal(first.replay, false);
  const countAfterFirst = facts.length;

  const replay = requestFacility(world, hero, depCmd);
  assert.equal(replay.ok, true);
  assert.equal(replay.replay, true);
  assert.equal(facts.length, countAfterFirst);
  assert.equal(stock(), 1);

  assert.equal(requestFacility(world, hero, { ...depCmd, commandId: 'different' }).reason, 'sequence_conflict');
  assert.equal(requestFacility(world, hero, {
    commandId: 'dep_dup',
    hostId: 'inn',
    portId: 'bin',
    verb: 'deposit',
    args: { itemId: 'split_log', quantity: 1 },
  }).reason, 'command_conflict');

  // Intervening command followed by reuse of older commandId still blocked.
  assert.ok(requestFacility(world, hero, {
    commandId: 'dep_2',
    hostId: 'inn',
    portId: 'bin',
    verb: 'deposit',
    args: { itemId: 'split_log', quantity: 1 },
  }).ok);
  assert.equal(requestFacility(world, hero, {
    commandId: 'dep_dup',
    sequence: world.authority.nextSequence('hero'),
    hostId: 'inn',
    portId: 'bin',
    verb: 'deposit',
    args: { itemId: 'split_log', quantity: 1 },
  }).reason, 'command_conflict');

  // Seat lease contention and out-of-range check.
  place('chair_1', buildChairEntry());
  worker.position.set(10, 0, 0);
  assert.equal(requestFacility(world, worker, { commandId: 'far_1', hostId: 'chair_1', portId: 'seat', verb: 'sit' }).ok, false);
  worker.position.set(0, 0, 1);

  const factsBeforeSit = facts.length;
  assert.ok(requestFacility(world, hero, { commandId: 'sit_1', hostId: 'chair_1', portId: 'seat', verb: 'sit' }).ok);
  assert.equal(facts.length, factsBeforeSit + 1);
  assert.equal(facts.at(-1).payload.verb, 'sit');
  assert.equal(facts.at(-1).payload.active, true);
  assert.equal(requestFacility(world, worker, { commandId: 'sit_2', hostId: 'chair_1', portId: 'seat', verb: 'sit' }).reason, 'unavailable');
  assert.ok(requestFacility(world, hero, { commandId: 'leave_1', hostId: 'chair_1', portId: 'seat', verb: 'leave' }).ok);
  assert.equal(facts.length, factsBeforeSit + 2);
  assert.equal(facts.at(-1).payload.verb, 'leave');
  assert.equal(facts.at(-1).payload.active, false);

  // Combat restriction: default deny; whitelisted environmental contact.water extinguish allowed.
  assert.ok(requestFacility(world, hero, { commandId: 'l_pre', hostId: 'inn', portId: 'fire', verb: 'light' }).ok);
  game.combat.inCombat = true;
  assert.equal(requestFacility(world, hero, { commandId: 'c_deny', hostId: 'inn', portId: 'fire', verb: 'extinguish' }).reason, 'in_combat');
  const combatWaterIntent = {
    id: 'combat_splash_1',
    rootEventId: 'hit_water_1',
    ruleId: 'facility.extinguish',
    reason: 'contact.water',
    hostId: 'inn',
    portId: 'fire',
    verb: 'extinguish',
    actorId: null,
  };
  assert.equal(requestFacility(world, null, combatWaterIntent).reason, 'in_combat');
  policy.allowCombatContact = true;
  assert.equal(requestFacility(world, null, combatWaterIntent).ok, true);
  assert.equal(world.facility.active('inn', 'fire'), false);
  policy.allowCombatContact = false;
  game.combat.inCombat = false;

  // Disconnect rejection.
  worker.connected = false;
  assert.equal(requestFacility(world, worker, { commandId: 'dc_1', hostId: 'chair_1', portId: 'seat', verb: 'sit' }).reason, 'disconnected');
  worker.connected = true;

  // onFact re-entrancy blocked and thrown error does not roll back committed transaction.
  const stockBeforeThrow = stock();
  policy.throwOnFact = true;
  policy.reenterOnFact = true;
  const okDespiteThrow = requestFacility(world, hero, {
    commandId: 'dep_throw',
    hostId: 'inn',
    portId: 'bin',
    verb: 'deposit',
    args: { itemId: 'split_log', quantity: 1 },
  });
  policy.throwOnFact = false;
  policy.reenterOnFact = false;
  assert.equal(okDespiteThrow.ok, true);
  assert.equal(stock(), stockBeforeThrow + 1);
  assert.equal(policy.reenterResult.ok, false);
  assert.equal(policy.reenterResult.reason, 'unavailable');

  // PlantWorld gather is NOT emitted via AtomicWorld's onFact (owned by WP-18K).
  const plantEntry = {
    id: 'fake_herb',
    furnishingMeta: { interactionSockets: [socket('pick', 'idle_breathing_look')] },
    atomicSpec: hostSpec(port('harvest', 'resource', { socket: 'pick' })),
  };
  const plantSocket = { ...socket('pick', 'idle_breathing_look'), id: 'plant_1::pick', entityId: 'plant_1' };
  f.ctrl.socketRegistry.registerSocket(plantSocket);
  const plantRoot = new Group();
  const plantHost = { id: 'plant_1', entry: plantEntry, root: plantRoot };
  const unbindPlant = world.bind(plantHost);
  const origOwns = world.plants.owns.bind(world.plants);
  const origGather = world.plants.gather.bind(world.plants);
  world.plants.owns = (id) => (id === 'plant_1' ? true : origOwns(id));
  world.plants.gather = (cmd) => ({
    ok: true,
    events: [{ eventId: 'plant/evt/1', type: 'world.yield_collected', actorId: cmd.actorId, payload: { hostId: cmd.hostId, portId: cmd.portId, items: [{ id: 'herb_yarrow_styptic', quantity: 1 }] } }],
  });
  const factsBeforeGather = facts.length;
  const commitsBeforeGather = commits.length;
  const gathered = requestFacility(world, hero, { commandId: 'g_plant', hostId: 'plant_1', portId: 'harvest', verb: 'gather' });
  assert.equal(gathered.ok, true, gathered.reason);
  assert.equal(commits.length, commitsBeforeGather + 1);
  assert.equal(facts.length, factsBeforeGather);
  world.plants.owns = origOwns;
  world.plants.gather = origGather;
  unbindPlant();
  await f.ctrl.socketRegistry.unregisterEntity('plant_1');

  // WorldFacilities never receives onFact directly (strict single exit).
  assert.equal(world.facility.onFact, undefined);

  // Host peer disconnect and guest / client session handling.
  game.multiplayerRuntime = {
    session: {
      roomId: 'r1',
      role: 'host',
      _peersById: new Map([['p2', { actorId: 'worker', connected: false }]]),
      syncPortChanges() {},
    },
  };
  assert.equal(requestFacility(world, worker, { commandId: 'dc_peer', hostId: 'chair_1', portId: 'seat', verb: 'sit' }).reason, 'disconnected');

  const guestFrame = frameAt({ authority: 'guest' });
  assert.deepEqual(facilityInputs(world, guestFrame), { heatSources: [], contacts: [] });
  game.multiplayerRuntime = { session: { roomId: 'r1', role: 'client', submitCommand: () => ({ ok: false }) } };
  assert.deepEqual(facilityInputs(world, frameAt()), { heatSources: [], contacts: [] });
  assert.equal(requestFacility(world, hero, { commandId: 'gc_1', hostId: 'chair_1', portId: 'seat', verb: 'sit' }).reason, 'unavailable');
  game.multiplayerRuntime = null;
});

test('clock, legacy rotate, wind-driven KineticAndWaterDriver, and actuator sweep/projection', (t) => {
  const materials = { update() {} };
  const driver = new KineticAndWaterDriver(materials);
  t.after(() => driver.dispose());

  // Legacy rotate never invokes wind sampler callback.
  const legacyRoot = new Group();
  const legacyWheel = new Group();
  legacyWheel.name = 'wheel';
  legacyRoot.add(legacyWheel);
  const legacyBinding = driver.bind(legacyRoot, {
    kineticParts: [{ node: 'wheel', mode: 'rotate', axis: [0, 0, 1], speed: 0.5 }],
  });
  let windCalls = 0;
  const spyWind = () => {
    windCalls += 1;
    return { x: 8, z: 0 };
  };
  driver.update(0, 12, { x: 0, y: 0, z: 0 }, 12, spyWind);
  driver.update(2, 12, { x: 0, y: 0, z: 0 }, 12, spyWind);
  assert.equal(windCalls, 0);
  close(legacyWheel.rotation.z, 1.0);
  legacyBinding.dispose();

  // Clock rotates strictly by hour, independent of wind.
  const clockRoot = new Group();
  const hourHand = new Group();
  hourHand.name = 'hour';
  const minHand = new Group();
  minHand.name = 'minute';
  clockRoot.add(hourHand, minHand);
  driver.bind(clockRoot, {
    kineticParts: [
      { node: 'hour', mode: 'clock', axis: [0, 0, 1], periodHours: 12 },
      { node: 'minute', mode: 'clock', axis: [0, 0, 1], periodHours: 1 },
    ],
  });
  driver.update(10, 3, { x: 0, y: 0, z: 0 }, 3.25, { x: 20, z: 0 });
  close(hourHand.rotation.z, (-Math.PI * 2 * 3.25) / 12);
  close(minHand.rotation.z, -Math.PI * 2 * 0.25);

  // Wind-driven rotor (mode: 'wind') + downstream gear.
  const millRoot = new Group();
  const sails = new Group();
  sails.name = 'sails';
  const gear = new Group();
  gear.name = 'mill_gear';
  millRoot.add(sails, gear);
  const mill = driver.bind(millRoot, {
    kineticParts: [
      { node: 'sails', mode: 'wind', axis: [0, 0, 1], speed: 1 },
      { node: 'mill_gear', mode: 'gear', axis: [0, 0, 1], source: 'sails', ratio: -0.5 },
    ],
  });

  // First frame computes angularVelocity without teleporting angle.
  const expectedOmega = sampleDrive({ wind: { x: 0, z: 8 }, axis: [0, 0, 1] });
  close(expectedOmega, 3.0);
  driver.update(0, 12, { x: 0, y: 0, z: 0 }, 12, { x: 0, z: 8 });
  close(mill.nodes.get('sails').angularVelocity, expectedOmega);
  close(sails.rotation.z, 0);

  // Advance 0.2s -> rotates by omega * 0.2; gear follows with ratio -0.5.
  driver.update(0.2, 12, { x: 0, y: 0, z: 0 }, 12, { x: 0, z: 8 });
  close(mill.nodes.get('sails').angle, expectedOmega * 0.2);
  close(mill.nodes.get('mill_gear').angle, -0.5 * expectedOmega * 0.2);

  // Paused frame (same seconds) -> zero advance.
  driver.update(0.2, 12, { x: 0, y: 0, z: 0 }, 12, { x: 0, z: 8 });
  close(mill.nodes.get('sails').angle, expectedOmega * 0.2);

  // Crosswind -> angularVelocity is 0.
  driver.update(0.4, 12, { x: 0, y: 0, z: 0 }, 12, { x: 8, z: 0 });
  close(mill.nodes.get('sails').angularVelocity, 0);
  close(mill.nodes.get('sails').angle, expectedOmega * 0.2);

  // Rotating parent 90 degrees around Y aligns local +Z axis with world +X, so +X wind drives it!
  millRoot.rotation.y = Math.PI / 2;
  driver.update(0.6, 12, { x: 0, y: 0, z: 0 }, 12, { x: 8, z: 0 });
  close(mill.nodes.get('sails').angularVelocity, expectedOmega);
  close(mill.nodes.get('sails').angle, expectedOmega * 0.4);

  // Reversing wind via binding.setWind reverses angularVelocity; null falls back to driver wind.
  mill.setWind({ x: -8, z: 0 });
  driver.update(0.8, 12, { x: 0, y: 0, z: 0 }, 12, { x: 8, z: 0 });
  close(mill.nodes.get('sails').angularVelocity, -expectedOmega);
  close(mill.nodes.get('sails').angle, expectedOmega * 0.2);

  // Invalid wind fails closed to 0 angularVelocity without throwing.
  mill.setWind({ x: Number.NaN, z: 0 });
  driver.update(1.0, 12, { x: 0, y: 0, z: 0 }, 12, { x: 8, z: 0 });
  close(mill.nodes.get('sails').angularVelocity, 0);
  mill.setWind(null);

  // mode: 'rotate' with explicit wind: true also samples sampleDrive.
  const compatRoot = new Group();
  const compatBlade = new Group();
  compatBlade.name = 'blade';
  compatRoot.add(compatBlade);
  const compat = driver.bind(compatRoot, {
    kineticParts: [{ node: 'blade', mode: 'rotate', axis: [1, 0, 0], wind: true, speed: 2 }],
  });
  driver.update(1.0, 12, { x: 0, y: 0, z: 0 }, 12, { x: 8, z: 0 });
  driver.update(1.1, 12, { x: 0, y: 0, z: 0 }, 12, { x: 8, z: 0 });
  close(compat.nodes.get('blade').angularVelocity, expectedOmega * 2);
  close(compat.nodes.get('blade').angle, expectedOmega * 0.2);

  // Static single-mesh shell, missing child, duplicate child, invalid wind binding throw.
  const staticRoot = new Group();
  staticRoot.name = 'sails';
  assert.throws(() => driver.bind(staticRoot, { kineticParts: [{ node: 'sails', mode: 'wind', axis: [0, 0, 1] }] }), /wind child/);
  const dupRoot = new Group();
  const c1 = new Group();
  const c2 = new Group();
  c1.name = 'sails';
  c2.name = 'sails';
  dupRoot.add(c1, c2);
  assert.throws(() => driver.bind(dupRoot, { kineticParts: [{ node: 'sails', mode: 'wind', axis: [0, 0, 1] }] }), /wind child/);
  const badBindRoot = new Group();
  const hand = new Group();
  hand.name = 'h';
  badBindRoot.add(hand);
  assert.throws(() => driver.bind(badBindRoot, { kineticParts: [{ node: 'h', mode: 'clock', axis: [0, 0, 1], periodHours: 1, wind: true }] }), TypeError);

  // ActuatorProjection rejects wind nodes.
  assert.throws(
    () => createActuatorProjection({ bindings: [{ hostId: 'm', portId: 'p', node: 'sails', binding: mill }], canSee: () => true }),
    TypeError
  );

  // Actuator sweep + projection via requestFacility.
  const f = createFixture(t);
  const gateEntry = buildGateEntry('gate_asset');
  let blocked = true;
  f.policy.machine = () => ({
    actuators: [{
      portId: 'lever',
      bounds: { min: [-0.5, 0, -0.05], max: [0.5, 1, 0.05] },
      blocked: ({ min, max }) => blocked && min[1] < 1.5 && max[1] > 1.5,
    }],
  });
  const gateRow = f.place('gate_1', gateEntry);
  assert.equal(requestFacility(f.world, f.actors[0], { commandId: 'open_1', hostId: 'gate_1', portId: 'lever', verb: 'activate' }).reason, 'transition_blocked');
  assert.equal(gateRow.atomicHost.binding.nodes.get('gate_leaf').target, 0);
  blocked = false;
  assert.equal(requestFacility(f.world, f.actors[0], { commandId: 'open_1', hostId: 'gate_1', portId: 'lever', verb: 'activate' }).ok, true);
  assert.equal(gateRow.atomicHost.binding.nodes.get('gate_leaf').target, 1);
  assert.equal(f.facts.at(-1).payload.verb, 'activate');
  assert.equal(requestFacility(f.world, f.actors[0], { commandId: 'close_1', hostId: 'gate_1', portId: 'lever', verb: 'reset' }).ok, true);
  assert.equal(gateRow.atomicHost.binding.nodes.get('gate_leaf').target, 0);

  // Control port bound to a wind-driven node is rejected as unsupported.
  f.policy.machine = null;
  const windControlEntry = {
    id: 'wind_ctrl_asset',
    kineticParts: [{ node: 'rotor', mode: 'wind', axis: [0, 0, 1] }],
    buildVisual: () => {
      const root = new Group();
      const rotor = new Mesh(new BoxGeometry(1, 1, 0.1), new MeshBasicMaterial());
      rotor.name = 'rotor';
      root.add(rotor);
      return { object3D: root };
    },
    furnishingMeta: { interactionSockets: [socket('brake', 'idle_breathing_look')] },
    atomicSpec: hostSpec(port('brake', 'control', { node: 'rotor' })),
  };
  const windRow = f.place('mill_ctrl', windControlEntry);
  assert.equal(
    requestFacility(f.world, f.actors[0], { commandId: 'wc_1', hostId: 'mill_ctrl', portId: 'brake', verb: 'activate' }).reason,
    'unsupported'
  );
  assert.equal(windRow.atomicHost.binding.nodes.get('rotor').windDriven, true);

  // Dispose resets wind velocity and clears wind callback.
  mill.dispose();
  assert.equal(mill.wind, null);
  close(sails.rotation.z, 0);
});

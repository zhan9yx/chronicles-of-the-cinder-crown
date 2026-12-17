import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene, Vector3 } from 'three';
import { EventBus } from '../src/core/EventBus.js';
import { computeDeterministicHash128, createWorldId } from '../src/core/IdentityIds.js';
import { buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';
import { grid } from '../src/core/VoxelV3SurfaceCraft.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { yieldCommandId } from '../src/domain/world/WorldSources.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { RewardGrantService } from '../src/domain/rewards/RewardGrantService.js';
import { ClaimBoxService } from '../src/domain/rewards/ClaimBoxService.js';
import { seedRewardCatalog } from '../src/domain/quests/seed/SeedRewards.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { hostSpec, itemSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { siteSubject } from '../src/world/placement/SiteSubjects.js';
import { connectAtomicWorld } from '../src/app/SessionServices.js';
import { requestFacility } from '../src/app/FacilityInputs.js';
import { consequencePorts, createConsequences } from '../src/app/WorldConsequences.js';
import { createWorldSystems } from '../src/app/WorldSystems.js';
import { installWorldBinding } from '../src/app/WorldSystemBinding.js';

const WORLD_ID = createWorldId({ deterministicSeed: 't22_fact_direction_main' });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 't22_fact_direction_other' });
const HERO_ID = 'hero_ada';
const OTHER_ACTOR_ID = 'hero_bob';

const actorKey = (id, worldId = WORLD_ID) => subjectKey({ worldId, kind: 'actor', id });
const portKey = (hostId, portId, worldId = WORLD_ID) =>
  subjectKey({ worldId, kind: 'port', id: JSON.stringify([hostId, portId]) });
const envKey = (id, worldId = WORLD_ID) => subjectKey({ worldId, kind: 'environment', id });
const point = (x = 0, y = 0, z = 1) => new Vector3(x, y, z);

const makeSocket = (id, actionId = 'idle_breathing_look') => ({
  ...rackExample().rack.furnishingMeta.interactionSockets[0],
  id,
  actionId,
  approachLocal: { position: { x: 0, y: 0, z: 0 }, yaw: Math.PI },
  contactLocal: { position: { x: 0, y: 0, z: 0 }, yaw: Math.PI },
  exitLocal: { position: { x: 0, y: 0, z: 0 }, yaw: Math.PI },
});

const makePort = (id, kind, extra = {}) => ({ id, kind, socket: id, at: [0, 0, 0], ...extra });

// Mirrors WorldSystemBinding.deliver for multi-line credited world.yield_collected facts.
function deliverYield(consequences, fact, options) {
  const { items, credited } = fact.payload;
  if (fact.type !== 'world.yield_collected' || !Array.isArray(items) || items.length < 2 || credited === false) {
    return consequences.consume(fact, options);
  }
  for (const [i, item] of items.entries()) {
    const res = consequences.consume(
      {
        ...fact,
        eventId: 'yield/' + JSON.stringify([fact.eventId, i]),
        payload: { ...fact.payload, items: [item], receiptEventId: fact.eventId, credited: true },
      },
      options
    );
    if (!res.ok) return res;
  }
  return { ok: true };
}

function makeRegistry() {
  const cards = new Map([
    [
      'hardwood',
      { id: 'hardwood', kind: 'material', sources: [{ via: 'gather', from: ['forest'] }] },
    ],
    [
      'sweet_forest_berry',
      { id: 'sweet_forest_berry', kind: 'item', sources: [{ via: 'gather', from: ['grove'], conditions: ['fruit_ripe'] }] },
    ],
    [
      'herb',
      { id: 'herb', kind: 'material', sources: [{ via: 'gather', from: ['grove'] }] },
    ],
    [
      'clean_water',
      { id: 'clean_water', kind: 'material', sources: [{ via: 'gather', from: ['oasis'] }] },
    ],
    [
      'salt_shell',
      { id: 'salt_shell', kind: 'material', sources: [{ via: 'drop', from: ['sand_crab'], where: 'salt_pool', event: 'molt', conditions: ['low_tide', 'dry_spell'] }] },
    ],
  ]);
  return {
    all: () => Array.from(cards.values()),
    get: (id) => cards.get(id) ?? null,
  };
}

function buildHearthEntry(burnMs = 1000) {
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
  };
  const entry = {
    id: 't22_hearth',
    buildVisual: () => buildCraftAssetHandle('t22_hearth', cells),
    furnishingMeta: {
      interactionSockets: [
        makeSocket('fire', 'warm_hands_by_fire'),
        makeSocket('bin', 'carry_heavy_crate'),
      ],
    },
    atomicSpec: hostSpec(
      makePort('fire', 'light'),
      makePort('bin', 'fuel', { slots: 2, accepts: ['fuel'] })
    ),
  };
  return { entry, hearth };
}

function buildResourceEntry(id = 't22_bush') {
  return {
    id,
    buildVisual: () => ({ object3D: new Group() }),
    furnishingMeta: {
      interactionSockets: [makeSocket('fruit'), makeSocket('well')],
    },
    atomicSpec: hostSpec(
      makePort('fruit', 'resource'),
      makePort('well', 'water')
    ),
  };
}

function createHarness(t, options = {}) {
  const registry = makeRegistry();
  const bus = new EventBus({ strictValidation: true });
  const clock = new WorldClock({ initialGameSeconds: 36000 });
  const inventoryService = new InventoryService({ sessionId: 'sess_t22_dir', eventBus: bus });
  inventoryService.ensureActor(HERO_ID, options.heroItems ?? [
    { id: 'split_log', quantity: 4 },
    { id: 'empty_jar', quantity: 1, instanceId: 'jar_1' },
  ], { maxSlots: options.heroMaxSlots ?? 8 });
  inventoryService.ensureActor(OTHER_ACTOR_ID, [], { maxSlots: 8 });
  const economyLedger = new EconomyLedger({ sessionId: 'sess_t22_dir', clock });
  const productionService = new ProductionService({ inventoryService, eventBus: bus });
  const transactionCoordinator = new TransactionCoordinator({
    inventoryService,
    productionService,
    economyLedger,
    eventBus: bus,
    sessionId: 'sess_t22_dir',
  });
  const claimBoxService = new ClaimBoxService();
  const rewardGrantService = new RewardGrantService({
    defaultWorldId: WORLD_ID,
    defaultWorldSeed: 'seed_t22',
    rewardCatalog: seedRewardCatalog,
    claimBoxService,
    inventoryService,
    eventBus: bus,
  });
  const questService = new QuestService({
    sessionId: 'sess_t22_dir',
    eventBus: bus,
    rewardGrantService,
    inventoryService,
    claimBoxService,
    worldId: WORLD_ID,
    worldSeed: 'seed_t22',
  });
  const ctrl = new InteriorFurnishingAndFurnitureInteraction({ scene: new Scene() });
  const hero = { id: HERO_ID, hp: 10, floorId: 0, domainId: 0, position: point(), yaw: Math.PI };
  const bob = { id: OTHER_ACTOR_ID, hp: 10, floorId: 0, domainId: 0, position: point(), yaw: Math.PI };
  const hearth = buildHearthEntry(1000);
  const bushEntry = buildResourceEntry('t22_bush');
  const logAsset = { id: 'log_asset', atomicSpec: itemSpec(['fuel']), buildVisual: () => ({ object3D: new Group() }) };
  const sources = new Map();
  const commits = [];
  const facts = [];

  const knownItems = new Set(['split_log', 'sweet_forest_berry', 'herb_yarrow', 'clean_water', 'salt_shell', 'empty_jar']);
  const atomicOpts = {
    worldId: WORLD_ID,
    registry,
    packs: [{ packId: 't22_pack', entries: [logAsset] }],
    items: [
      { itemId: 'split_log', cardId: 'hardwood', packId: 't22_pack', assetId: 'log_asset' },
      { itemId: 'sweet_forest_berry', cardId: 'sweet_forest_berry', packId: null, assetId: null },
      { itemId: 'herb_yarrow', cardId: 'herb', packId: null, assetId: null },
      { itemId: 'clean_water', cardId: 'clean_water', packId: null, assetId: null },
      { itemId: 'salt_shell', cardId: 'salt_shell', packId: null, assetId: null },
    ],
    hasItem: (id) => knownItems.has(id),
    authorize: () => true,
    canSeeFacility: () => true,
    transition: () => true,
    facilitiesFor: (host) => (host.entry === hearth.entry ? { hearths: [hearth.hearth] } : null),
    readSource: (hostId, portId, verb, ctx) => {
      const key = `${hostId}::${portId}`;
      if (sources.has(key)) return sources.get(key);
      return game.atomicWorld.facility.source(hostId, portId, verb, ctx);
    },
    commitSource: (change) => {
      commits.push(change);
      const key = `${change.hostId}::${change.portId}`;
      const cur = sources.get(key);
      if (!cur || cur.eventId !== change.eventId || cur.remaining !== change.expectedRemaining) return false;
      sources.set(key, { ...cur, remaining: change.remaining, readyAtMs: change.readyAtMs });
      return true;
    },
    onCommit: () => {},
    onFact: options.onFact ?? ((fact) => facts.push(fact)),
  };

  const game = {
    activeWorldId: WORLD_ID,
    worldClock: clock,
    inventoryService,
    economyLedger,
    productionService,
    transactionCoordinator,
    questService,
    rewardGrantService,
    claimBoxService,
    unifiedWorld: { simMs: 0, tickId: 1, dispose() {}, serialize: () => ({ version: 1, simMs: 0, tickId: 1 }) },
    combat: { inCombat: false },
    party: [hero, bob],
    interiorFurnitureController: ctrl,
    worldPorts: {
      atomic: atomicOpts,
      worldConsequences: { registry, ...(options.consequenceOpts ?? {}) },
      ...(options.worldPorts ?? {}),
    },
  };

  const binding = options.withBinding ? installWorldBinding(game) : null;
  const world = connectAtomicWorld(game, ctrl);
  const consequences = options.withBinding
    ? null
    : createConsequences(consequencePorts(game, { registry, ...(options.consequenceOpts ?? {}) }));

  t.after(async () => {
    binding?.dispose();
    consequences?.dispose();
    game.atomicWorld?.dispose();
    await ctrl.dispose();
    for (const svc of [questService, transactionCoordinator, productionService, inventoryService, economyLedger]) {
      svc.dispose();
    }
  });

  const place = (instanceId, entry) => {
    const row = ctrl.placeFurnitureInstance({ instanceId, entry });
    assert.equal(row.atomicError, null);
    return row;
  };

  const frameAt = (overrides = {}) => {
    const f = readFrame({
      worldId: overrides.worldId ?? WORLD_ID,
      authority: overrides.authority ?? 'solo',
      clock,
      tick: overrides.tick ?? game.unifiedWorld.tickId,
      simMs: overrides.simMs ?? game.unifiedWorld.simMs,
      round: 0,
      paused: overrides.paused ?? false,
    });
    assert.notEqual(f.ok, false, f.reason);
    return f;
  };

  const makeSite = (siteId = 'bramble_01') => {
    const s = siteSubject(
      { siteId, regionId: '0,0', itemId: 'sweet_forest_berry', hostId: siteId, portId: 'fruit', bound: true },
      { worldId: WORLD_ID, frame: frameAt(), generatorVersion: 1, bound: true, stage: 'ready' }
    );
    assert.notEqual(s.ok, false, s.reason);
    return s;
  };

  return {
    registry,
    clock,
    inv: inventoryService,
    quests: questService,
    ctrl,
    hero,
    bob,
    hearth,
    bushEntry,
    sources,
    commits,
    facts,
    game,
    binding,
    world,
    consequences,
    place,
    frameAt,
    makeSite,
  };
}

test('exemplar: lighting hearth emits actor -> port, native yields emit port -> actor, and two-line retry settles once', (t) => {
  const h = createHarness(t);
  h.place('inn', h.hearth.entry);
  h.place('bush', h.bushEntry);

  // Deposit fuel and light hearth: operations point actor -> port and WorldConsequences accepts directly.
  const dep = requestFacility(h.world, h.hero, {
    commandId: 'dep_1',
    hostId: 'inn',
    portId: 'bin',
    verb: 'deposit',
    args: { itemId: 'split_log', quantity: 2 },
  });
  assert.equal(dep.ok, true, dep.reason);
  const lit = requestFacility(h.world, h.hero, {
    commandId: 'light_1',
    hostId: 'inn',
    portId: 'fire',
    verb: 'light',
  });
  assert.equal(lit.ok, true, lit.reason);
  assert.equal(h.facts.length, 2);
  assert.equal(h.facts[0].type, 'facility.changed');
  assert.equal(h.facts[0].sourceKey, actorKey(HERO_ID));
  assert.equal(h.facts[0].targetKey, portKey('inn', 'bin'));
  assert.equal(h.facts[1].type, 'facility.changed');
  assert.equal(h.facts[1].sourceKey, actorKey(HERO_ID));
  assert.equal(h.facts[1].targetKey, portKey('inn', 'fire'));
  assert.equal(h.consequences.consume(h.facts[1]).ok, true);

  // Water draw produces world.yield_collected flowing port -> actor directly (no binding flip).
  h.sources.set('bush::well', {
    via: 'gather',
    from: ['oasis'],
    itemId: 'clean_water',
    containerId: 'empty_jar',
    eventId: 'evt_water_1',
    remaining: 1,
  });
  const drawn = h.world.request(HERO_ID, { hostId: 'bush', portId: 'well', verb: 'fill', args: { instanceId: 'jar_1' } });
  assert.equal(drawn.ok, true, drawn.reason);
  const waterFact = h.facts[2];
  assert.equal(waterFact.type, 'world.yield_collected');
  assert.equal(waterFact.actorId, HERO_ID);
  assert.equal(waterFact.sourceKey, portKey('bush', 'well'));
  assert.equal(waterFact.targetKey, actorKey(HERO_ID));
  assert.equal(h.inv.getItemCount(HERO_ID, 'clean_water'), 1);

  const waterCons = h.consequences.consume(waterFact);
  assert.equal(waterCons.ok, true, waterCons.reason);
  assert.equal(waterCons.credit.status, 'already_credited');
  assert.equal(h.inv.getItemCount(HERO_ID, 'clean_water'), 1);

  // Two-item harvest emitted natively by AtomicWorld (grove + fruit_ripe matches berry and herb).
  h.quests.acceptQuest({
    actorId: HERO_ID,
    questDef: {
      id: 'q_forage_pair',
      title: '采摘双样',
      stages: [
        {
          id: 's1',
          title: '收集',
          objectives: [
            { id: 'o_berry', type: 'pickup', itemId: 'sweet_forest_berry', requiredCount: 2 },
            { id: 'o_herb', type: 'pickup', itemId: 'herb_yarrow', requiredCount: 2 },
          ],
        },
      ],
      rewards: {},
    },
  });

  h.sources.set('bush::fruit', {
    via: 'gather',
    from: ['grove'],
    conditions: ['fruit_ripe'],
    eventId: 'evt_bundle_1',
    remaining: 1,
  });
  const gathered = h.world.request(HERO_ID, { hostId: 'bush', portId: 'fruit', verb: 'gather' });
  assert.equal(gathered.ok, true, gathered.reason);
  const bundleFact = h.facts[3];
  assert.equal(bundleFact.type, 'world.yield_collected');
  assert.equal(bundleFact.actorId, HERO_ID);
  assert.equal(bundleFact.sourceKey, portKey('bush', 'fruit'));
  assert.equal(bundleFact.targetKey, actorKey(HERO_ID));
  assert.equal(bundleFact.payload.items.length, 2);
  assert.equal(h.inv.getItemCount(HERO_ID, 'sweet_forest_berry'), 1);
  assert.equal(h.inv.getItemCount(HERO_ID, 'herb_yarrow'), 1);

  // Direct consume rejects unsplit multi-item receipt.
  assert.equal(h.consequences.consume(bundleFact).reason, 'ambiguous_multi_item_receipt');

  // Inject transient quest failure on line 1 (herb_yarrow) so deliver stops partway, then retry.
  const origApply = h.quests.applyEvent.bind(h.quests);
  let failSecondOnce = true;
  h.quests.applyEvent = (ev) => {
    if (failSecondOnce && ev.payload?.itemId === 'herb_yarrow') {
      failSecondOnce = false;
      return { ok: false, code: 'TEMP_BUSY' };
    }
    return origApply(ev);
  };
  const firstDeliver = deliverYield(h.consequences, bundleFact);
  assert.equal(firstDeliver.ok, false);
  assert.equal(firstDeliver.reason, 'temp_busy');
  assert.equal(
    h.consequences.snapshot().records.filter((r) => r.eventId.startsWith('yield/')).length,
    1
  );

  const retryDeliver = deliverYield(h.consequences, bundleFact);
  assert.deepEqual(retryDeliver, { ok: true });
  const repeatDeliver = deliverYield(h.consequences, bundleFact);
  assert.deepEqual(repeatDeliver, { ok: true });

  const qState = h.quests.getQuestState('q_forage_pair');
  assert.equal(qState.objectivesByStage.s1.o_berry.currentCount, 1);
  assert.equal(qState.objectivesByStage.s1.o_herb.currentCount, 1);
  assert.equal(h.inv.getItemCount(HERO_ID, 'sweet_forest_berry'), 1);
  assert.equal(h.inv.getItemCount(HERO_ID, 'herb_yarrow'), 1);
  assert.deepEqual(
    h.consequences.snapshot().records.map((r) => r.eventId).filter((id) => id.startsWith('yield/')),
    ['yield/["evt_bundle_1",0]', 'yield/["evt_bundle_1",1]']
  );

  // Uncredited single-item yield credits once via yieldCommandId and retries after INVENTORY_FULL.
  h.inv.configureActor(HERO_ID, { maxSlots: h.inv.getInventory(HERO_ID).length });
  const uncredited = worldFact({
    eventId: 'evt_pending_berry',
    type: 'world.yield_collected',
    actorId: HERO_ID,
    sourceKey: portKey('bush', 'fruit'),
    targetKey: actorKey(HERO_ID),
    gameSec: 36010,
    payload: {
      hostId: 'bush',
      portId: 'fruit',
      verb: 'gather',
      via: 'gather',
      from: ['grove'],
      conditions: ['fruit_ripe'],
      credited: false,
      items: [{ itemId: 'salt_shell', quantity: 1 }],
    },
  });
  // Verify wrong source for salt_shell fails cleanly before inventory check.
  assert.equal(h.consequences.consume(uncredited).reason, 'no_matching_source');

  const uncreditedShell = worldFact({
    eventId: 'evt_pending_shell',
    type: 'world.yield_collected',
    actorId: HERO_ID,
    sourceKey: portKey('bush', 'fruit'),
    targetKey: actorKey(HERO_ID),
    gameSec: 36010,
    payload: {
      hostId: 'bush',
      portId: 'fruit',
      verb: 'gather',
      via: 'drop',
      from: ['sand_crab'],
      where: 'salt_pool',
      event: 'molt',
      conditions: ['low_tide', 'dry_spell'],
      credited: false,
      items: [{ itemId: 'salt_shell', quantity: 1 }],
    },
  });
  const full = h.consequences.consume(uncreditedShell);
  assert.equal(full.ok, false);
  assert.equal(full.reason, 'inventory_full');
  assert.equal(full.commandId, yieldCommandId(HERO_ID, 'evt_pending_shell'));
  assert.equal(h.inv.getItemCount(HERO_ID, 'salt_shell'), 0);

  h.inv.configureActor(HERO_ID, { maxSlots: 10 });
  const creditedRetry = h.consequences.consume(uncreditedShell);
  assert.equal(creditedRetry.ok, true, creditedRetry.reason);
  assert.equal(creditedRetry.retried, true);
  assert.equal(h.consequences.consume(uncreditedShell).duplicate, true);
  assert.equal(h.inv.getItemCount(HERO_ID, 'salt_shell'), 1);
});

test('AtomicWorld system and command entries enforce direction, actor/host/port identity, PlantWorld exclusivity, and cross-world checks', (t) => {
  const h = createHarness(t);
  h.place('inn', h.hearth.entry);
  h.place('bush', h.bushEntry);

  assert.equal(
    requestFacility(h.world, h.hero, {
      commandId: 'd1',
      hostId: 'inn',
      portId: 'bin',
      verb: 'deposit',
      args: { itemId: 'split_log', quantity: 2 },
    }).ok,
    true
  );
  assert.equal(
    requestFacility(h.world, h.hero, { commandId: 'l1', hostId: 'inn', portId: 'fire', verb: 'light' }).ok,
    true
  );
  const countBeforeBadExt = h.facts.length;

  // extinguishByContact rejects cross-world frame, cross-world sourceKey, and malformed sourceKey without mutating hearth.
  assert.equal(
    h.world.extinguishByContact({
      hostId: 'inn',
      portId: 'fire',
      commandId: 'ext_xw_frame',
      frame: { worldId: OTHER_WORLD_ID, gameSec: 36000 },
    }).reason,
    'cross_world_identity'
  );
  assert.equal(
    h.world.extinguishByContact({
      hostId: 'inn',
      portId: 'fire',
      commandId: 'ext_xw_src',
      sourceKey: envKey('rain', OTHER_WORLD_ID),
      frame: h.frameAt(),
    }).reason,
    'cross_world_identity'
  );
  assert.equal(
    h.world.extinguishByContact({
      hostId: 'inn',
      portId: 'fire',
      commandId: 'ext_bad_src',
      sourceKey: 'not_a_subject_key',
      frame: h.frameAt(),
    }).reason,
    'invalid_source_key'
  );
  assert.equal(h.world.facility.active('inn', 'fire'), true);
  assert.equal(h.facts.length, countBeforeBadExt);

  // Valid environmental extinguish emits unowned env -> port with cause='rain'.
  const extOk = h.world.extinguishByContact({
    hostId: 'inn',
    portId: 'fire',
    commandId: 'ext_rain_1',
    cause: 'rain',
    sourceKey: envKey('rain'),
    frame: h.frameAt(),
  });
  assert.equal(extOk.ok, true);
  const rainFact = h.facts.at(-1);
  assert.equal(rainFact.actorId, null);
  assert.equal(rainFact.sourceKey, envKey('rain'));
  assert.equal(rainFact.targetKey, portKey('inn', 'fire'));
  assert.equal(rainFact.payload.cause, 'rain');

  // Re-light and trigger burnout via updateFacilities: actorId=null, sourceKey=null, targetKey=port.
  assert.equal(
    requestFacility(h.world, h.hero, { commandId: 'l2', hostId: 'inn', portId: 'fire', verb: 'light' }).ok,
    true
  );
  h.game.unifiedWorld.simMs = 1500;
  h.clock.advanceBy(2, 'exploration');
  h.world.updateFacilities();
  const burnout = h.facts.at(-1);
  assert.equal(burnout.actorId, null);
  assert.equal(burnout.sourceKey, null);
  assert.equal(burnout.targetKey, portKey('inn', 'fire'));
  assert.equal(burnout.payload.cause, 'burnout');

  // System-fact path normalizes world.yield_collected to port -> actor (and port -> null when unowned)
  // and keeps operations actor -> port while rejecting mismatches and PlantWorld-owned harvests.
  const origFacilityUpdate = h.world.facility.update.bind(h.world.facility);
  const origOwns = h.world.plants.owns.bind(h.world.plants);
  let queuedSystemEvents = [];
  h.world.facility.update = () => queuedSystemEvents.splice(0);
  h.world.plants.owns = (id) => (id === 'plant_owned' ? true : origOwns(id));

  queuedSystemEvents = [
    {
      eventId: 'sys_y1',
      type: 'world.yield_collected',
      actorId: HERO_ID,
      payload: { hostId: 'bush', portId: 'fruit', items: [{ itemId: 'herb_yarrow', quantity: 1 }] },
    },
    {
      eventId: 'sys_y_unowned',
      type: 'world.yield_collected',
      actorId: null,
      payload: { hostId: 'bush', portId: 'fruit', items: [{ itemId: 'herb_yarrow', quantity: 1 }] },
    },
    {
      eventId: 'sys_op_1',
      type: 'facility.changed',
      actorId: HERO_ID,
      payload: { hostId: 'inn', portId: 'fire', verb: 'extinguish', active: false },
    },
    {
      eventId: 'sys_plant_skip',
      type: 'world.yield_collected',
      actorId: HERO_ID,
      payload: { hostId: 'plant_owned', portId: 'fruit', items: [{ itemId: 'herb_yarrow', quantity: 1 }] },
    },
  ];
  const beforeSys = h.facts.length;
  h.world.lastProjectionError = null;
  h.world.updateFacilities(h.frameAt());
  assert.equal(h.world.lastProjectionError, null);
  assert.equal(h.facts.length, beforeSys + 3);
  assert.deepEqual(
    [h.facts[beforeSys].sourceKey, h.facts[beforeSys].targetKey],
    [portKey('bush', 'fruit'), actorKey(HERO_ID)]
  );
  assert.deepEqual(
    [h.facts[beforeSys + 1].sourceKey, h.facts[beforeSys + 1].targetKey, h.facts[beforeSys + 1].actorId],
    [portKey('bush', 'fruit'), null, null]
  );
  assert.deepEqual(
    [h.facts[beforeSys + 2].sourceKey, h.facts[beforeSys + 2].targetKey],
    [actorKey(HERO_ID), portKey('inn', 'fire')]
  );

  // Invalid system events are dropped with explicit lastProjectionError.
  const badSysCases = [
    [
      { eventId: 'sys_bad_dir', type: 'world.yield_collected', actorId: HERO_ID, sourceKey: actorKey(HERO_ID), targetKey: portKey('bush', 'fruit'), payload: { hostId: 'bush', portId: 'fruit' } },
      'invalid_direction',
    ],
    [
      { eventId: 'sys_bad_xw', type: 'facility.changed', actorId: null, sourceKey: envKey('rain', OTHER_WORLD_ID), payload: { hostId: 'inn', portId: 'fire', verb: 'extinguish' } },
      'cross_world_identity',
    ],
    [
      { eventId: 'sys_bad_actor', type: 'facility.changed', actorId: 'system/environment', payload: { hostId: 'inn', portId: 'fire', verb: 'extinguish' } },
      'invalid_actor_id',
    ],
    [
      { eventId: 'sys_bad_rg', type: 'resource.gathered', actorId: HERO_ID, payload: { hostId: 'bush', portId: 'fruit' } },
      'unsupported_fact_type',
    ],
    [
      { eventId: 'sys_bad_port', type: 'facility.changed', actorId: null, payload: { hostId: 'inn', portId: '' } },
      'invalid_target',
    ],
  ];
  for (const [ev, expectedReason] of badSysCases) {
    const n = h.facts.length;
    h.world.lastProjectionError = null;
    queuedSystemEvents = [ev];
    h.world.updateFacilities(h.frameAt());
    assert.equal(h.facts.length, n, `expected ${ev.eventId} to be rejected`);
    assert.equal(h.world.lastProjectionError, expectedReason);
  }
  // Cross-world frame on updateFacilities suppresses emission.
  const nBeforeXwFrame = h.facts.length;
  queuedSystemEvents = [{ eventId: 'sys_xw_f', type: 'facility.changed', actorId: null, payload: { hostId: 'inn', portId: 'fire', verb: 'extinguish' } }];
  h.world.updateFacilities({ worldId: OTHER_WORLD_ID, gameSec: 36002 });
  assert.equal(h.facts.length, nBeforeXwFrame);
  assert.equal(h.world.lastProjectionError, 'cross_world_identity');

  h.world.facility.update = origFacilityUpdate;

  // Command-fact path rejects mismatched actor/host/port, reversed/cross-world explicit keys, and non-plant resource.gathered.
  const origExec = h.world.authority.execute.bind(h.world.authority);
  let nextCmdResult = null;
  h.world.authority.execute = () => nextCmdResult;

  const baseCmd = { actorId: HERO_ID, hostId: 'bush', portId: 'fruit', verb: 'gather', commandId: 'c_probe', sequence: 1, expectedRevision: h.inv.getRevision() };
  const badCmdCases = [
    [{ eventId: 'ce1', type: 'world.yield_collected', actorId: OTHER_ACTOR_ID, payload: { hostId: 'bush', portId: 'fruit' } }, 'actor_mismatch'],
    [{ eventId: 'ce2', type: 'world.yield_collected', actorId: HERO_ID, payload: { hostId: 'other_bush', portId: 'fruit' } }, 'host_mismatch'],
    [{ eventId: 'ce3', type: 'world.yield_collected', actorId: HERO_ID, payload: { hostId: 'bush', portId: 'other_port' } }, 'port_mismatch'],
    [{ eventId: 'ce4', type: 'world.yield_collected', actorId: HERO_ID, sourceKey: actorKey(HERO_ID), targetKey: portKey('bush', 'fruit'), payload: { hostId: 'bush', portId: 'fruit' } }, 'invalid_direction'],
    [{ eventId: 'ce5', type: 'world.yield_collected', actorId: HERO_ID, sourceKey: portKey('bush', 'fruit', OTHER_WORLD_ID), payload: { hostId: 'bush', portId: 'fruit' } }, 'cross_world_identity'],
    [{ eventId: 'ce6', type: 'resource.gathered', actorId: HERO_ID, payload: { hostId: 'bush', portId: 'fruit' } }, 'unsupported_fact_type'],
  ];
  let getterRan = false;
  const getterEv = { eventId: 'ce7', type: 'facility.changed', payload: { hostId: 'bush', portId: 'fruit' } };
  Object.defineProperty(getterEv, 'actorId', { enumerable: true, get() { getterRan = true; return HERO_ID; } });
  badCmdCases.push([getterEv, 'accessor_property']);

  for (const [ev, expectedReason] of badCmdCases) {
    const n = h.facts.length;
    h.world.lastProjectionError = null;
    nextCmdResult = { ok: true, replay: false, sequence: 1, commandId: 'c_probe', events: [ev] };
    h.world.execute(baseCmd);
    assert.equal(h.facts.length, n, `expected ${ev.eventId} to be rejected`);
    assert.equal(h.world.lastProjectionError, expectedReason);
  }
  assert.equal(getterRan, false);

  // PlantWorld-owned host suppresses world.yield_collected even when command verb is not 'gather'.
  const nBeforePlantCmd = h.facts.length;
  h.world.lastProjectionError = null;
  nextCmdResult = {
    ok: true,
    replay: false,
    sequence: 2,
    commandId: 'c_plant',
    events: [{ eventId: 'ce_plant', type: 'world.yield_collected', actorId: HERO_ID, payload: { hostId: 'plant_owned', portId: 'fruit' } }],
  };
  h.world.execute({ ...baseCmd, hostId: 'plant_owned', verb: 'draw' });
  assert.equal(h.facts.length, nBeforePlantCmd);
  assert.equal(h.world.lastProjectionError, null);

  h.world.authority.execute = origExec;
  h.world.plants.owns = origOwns;
});

test('WorldConsequences rejects wrong direction, host/port/site/actor mismatches, and cross-world while preserving unowned, drops, and legacy settled summaries', (t) => {
  const h = createHarness(t);
  const site = h.makeSite('bramble_01');
  const revBefore = h.inv.getRevision();

  const validYieldPayload = {
    hostId: 'bush',
    portId: 'fruit',
    verb: 'gather',
    via: 'gather',
    from: ['grove'],
    conditions: ['fruit_ripe'],
    credited: false,
    items: [{ itemId: 'sweet_forest_berry', quantity: 1 }],
  };

  // Rejected world.yield_collected variants.
  const badYields = [
    ['reversed actor -> port', { actorId: HERO_ID, sourceKey: actorKey(HERO_ID), targetKey: portKey('bush', 'fruit'), payload: validYieldPayload }, 'invalid_direction'],
    ['actor -> actor', { actorId: HERO_ID, sourceKey: actorKey(HERO_ID), targetKey: actorKey(HERO_ID), payload: validYieldPayload }, 'invalid_direction'],
    ['port -> port', { actorId: HERO_ID, sourceKey: portKey('bush', 'fruit'), targetKey: portKey('bush', 'fruit'), payload: validYieldPayload }, 'invalid_direction'],
    ['port -> null', { actorId: HERO_ID, sourceKey: portKey('bush', 'fruit'), targetKey: null, payload: validYieldPayload }, 'invalid_direction'],
    ['null -> actor', { actorId: HERO_ID, sourceKey: null, targetKey: actorKey(HERO_ID), payload: validYieldPayload }, 'invalid_direction'],
    ['env -> actor', { actorId: HERO_ID, sourceKey: envKey('rain'), targetKey: actorKey(HERO_ID), payload: validYieldPayload }, 'invalid_direction'],
    ['wrong actor target', { actorId: HERO_ID, sourceKey: portKey('bush', 'fruit'), targetKey: actorKey(OTHER_ACTOR_ID), payload: validYieldPayload }, 'actor_mismatch'],
    ['host mismatch', { actorId: HERO_ID, sourceKey: portKey('other', 'fruit'), targetKey: actorKey(HERO_ID), payload: validYieldPayload }, 'host_mismatch'],
    ['port mismatch', { actorId: HERO_ID, sourceKey: portKey('bush', 'other'), targetKey: actorKey(HERO_ID), payload: validYieldPayload }, 'port_mismatch'],
    ['missing portId with port source', { actorId: HERO_ID, sourceKey: portKey('bush', 'fruit'), targetKey: actorKey(HERO_ID), payload: { ...validYieldPayload, portId: undefined } }, 'invalid_port_id'],
    ['empty portId', { actorId: HERO_ID, sourceKey: portKey('bush', 'fruit'), targetKey: actorKey(HERO_ID), payload: { ...validYieldPayload, portId: '' } }, 'invalid_port_id'],
    ['malformed port tuple', { actorId: HERO_ID, sourceKey: subjectKey({ worldId: WORLD_ID, kind: 'port', id: 'bush::fruit' }), targetKey: actorKey(HERO_ID), payload: validYieldPayload }, 'invalid_source_key'],
    ['non-canonical port tuple spacing', { actorId: HERO_ID, sourceKey: subjectKey({ worldId: WORLD_ID, kind: 'port', id: '["bush", "fruit"]' }), targetKey: actorKey(HERO_ID), payload: validYieldPayload }, 'invalid_source_key'],
    ['site source when portId present', { actorId: HERO_ID, sourceKey: site.key, targetKey: actorKey(HERO_ID), payload: { ...validYieldPayload, hostId: 'bramble_01' } }, 'invalid_direction'],
    ['site source without portId mismatch', { actorId: HERO_ID, sourceKey: site.key, targetKey: actorKey(HERO_ID), payload: { ...validYieldPayload, hostId: 'wrong_site', portId: undefined } }, 'site_mismatch'],
    ['cross-world source/target', { actorId: HERO_ID, sourceKey: portKey('bush', 'fruit', OTHER_WORLD_ID), targetKey: actorKey(HERO_ID, OTHER_WORLD_ID), payload: validYieldPayload }, 'cross_world_identity'],
  ];
  for (const [label, spec, expectedReason] of badYields) {
    const cleanPayload = { ...spec.payload };
    if (Object.hasOwn(cleanPayload, 'portId') && cleanPayload.portId === undefined) delete cleanPayload.portId;
    const fact = worldFact({
      eventId: 'bad_y_' + label,
      type: 'world.yield_collected',
      actorId: spec.actorId,
      sourceKey: spec.sourceKey,
      targetKey: spec.targetKey,
      gameSec: 36000,
      payload: cleanPayload,
    });
    assert.notEqual(fact.ok, false, label);
    const res = h.consequences.consume(fact);
    assert.equal(res.ok, false, label);
    assert.equal(res.reason, expectedReason, label);
  }
  assert.equal(h.inv.getRevision(), revBefore);
  assert.equal(h.consequences.snapshot().records.length, 0);

  // Legacy site-scoped world.yield_collected without portId succeeds when siteId matches hostId.
  const siteYield = worldFact({
    eventId: 'ok_site_yield',
    type: 'world.yield_collected',
    actorId: HERO_ID,
    sourceKey: site.key,
    targetKey: actorKey(HERO_ID),
    gameSec: 36000,
    payload: {
      hostId: 'bramble_01',
      via: 'gather',
      from: ['grove'],
      conditions: ['fruit_ripe'],
      credited: true,
      items: [{ itemId: 'sweet_forest_berry', quantity: 1 }],
    },
  });
  assert.equal(h.consequences.consume(siteYield).ok, true);

  // Rejected resource.gathered variants.
  const badGatherPayload = {
    siteId: 'bramble_01',
    itemId: 'sweet_forest_berry',
    quantity: 1,
    credited: false,
    via: 'gather',
    from: ['grove'],
    conditions: ['fruit_ripe'],
  };
  const badGathers = [
    ['reversed actor -> site', { actorId: HERO_ID, sourceKey: actorKey(HERO_ID), targetKey: site.key }, 'invalid_direction'],
    ['port -> actor on gather', { actorId: HERO_ID, sourceKey: portKey('bramble_01', 'fruit'), targetKey: actorKey(HERO_ID) }, 'invalid_direction'],
    ['null source on gather', { actorId: HERO_ID, sourceKey: null, targetKey: actorKey(HERO_ID) }, 'invalid_direction'],
    ['null target on gather', { actorId: HERO_ID, sourceKey: site.key, targetKey: null }, 'invalid_direction'],
    ['site mismatch', { actorId: HERO_ID, sourceKey: h.makeSite('other_site').key, targetKey: actorKey(HERO_ID) }, 'site_mismatch'],
    ['malformed site 5-tuple gen 0', { actorId: HERO_ID, sourceKey: subjectKey({ worldId: WORLD_ID, kind: 'site', id: JSON.stringify([0, 0, 0, '0,0', 'bramble_01']) }), targetKey: actorKey(HERO_ID) }, 'site_mismatch'],
    ['actor mismatch', { actorId: HERO_ID, sourceKey: site.key, targetKey: actorKey(OTHER_ACTOR_ID) }, 'actor_mismatch'],
  ];
  for (const [label, spec, expectedReason] of badGathers) {
    const res = h.consequences.consume(worldFact({
      eventId: 'bad_g_' + label,
      type: 'resource.gathered',
      actorId: spec.actorId,
      sourceKey: spec.sourceKey,
      targetKey: spec.targetKey,
      gameSec: 36000,
      payload: badGatherPayload,
    }));
    assert.equal(res.ok, false, label);
    assert.equal(res.reason, expectedReason, label);
  }
  assert.equal(h.inv.getItemCount(HERO_ID, 'sweet_forest_berry'), 0);

  // Drop resource.gathered with sourceKey=null and valid targetKey=actor succeeds.
  const dropRes = h.consequences.consume(worldFact({
    eventId: 'ok_drop_1',
    type: 'resource.gathered',
    actorId: HERO_ID,
    sourceKey: null,
    targetKey: actorKey(HERO_ID),
    gameSec: 36000,
    payload: {
      siteId: 'pool_1',
      itemId: 'salt_shell',
      quantity: 1,
      credited: false,
      via: 'drop',
      from: ['sand_crab'],
      where: 'salt_pool',
      event: 'molt',
      conditions: ['low_tide', 'dry_spell'],
    },
  }));
  assert.equal(dropRes.ok, true, dropRes.reason);
  assert.equal(h.inv.getItemCount(HERO_ID, 'salt_shell'), 1);

  // Rejected facility.changed (owned) variants.
  const badFacPayload = { hostId: 'inn', portId: 'fire', verb: 'light', active: true };
  const badFacs = [
    ['reversed port -> actor', { sourceKey: portKey('inn', 'fire'), targetKey: actorKey(HERO_ID), payload: badFacPayload }, 'invalid_direction'],
    ['null source', { sourceKey: null, targetKey: portKey('inn', 'fire'), payload: badFacPayload }, 'invalid_direction'],
    ['null target', { sourceKey: actorKey(HERO_ID), targetKey: null, payload: badFacPayload }, 'invalid_direction'],
    ['actor -> actor', { sourceKey: actorKey(HERO_ID), targetKey: actorKey(HERO_ID), payload: badFacPayload }, 'invalid_direction'],
    ['actor mismatch', { sourceKey: actorKey(OTHER_ACTOR_ID), targetKey: portKey('inn', 'fire'), payload: badFacPayload }, 'actor_mismatch'],
    ['host mismatch', { sourceKey: actorKey(HERO_ID), targetKey: portKey('other', 'fire'), payload: badFacPayload }, 'host_mismatch'],
    ['port mismatch', { sourceKey: actorKey(HERO_ID), targetKey: portKey('inn', 'bin'), payload: badFacPayload }, 'port_mismatch'],
    ['missing hostId', { sourceKey: actorKey(HERO_ID), targetKey: portKey('inn', 'fire'), payload: { portId: 'fire', verb: 'light' } }, 'invalid_payload'],
    ['malformed port tuple', { sourceKey: actorKey(HERO_ID), targetKey: subjectKey({ worldId: WORLD_ID, kind: 'port', id: 'inn/fire' }), payload: badFacPayload }, 'invalid_target_key'],
    ['cross-world', { sourceKey: actorKey(HERO_ID, OTHER_WORLD_ID), targetKey: portKey('inn', 'fire', OTHER_WORLD_ID), payload: badFacPayload }, 'cross_world_identity'],
  ];
  for (const [label, spec, expectedReason] of badFacs) {
    const res = h.consequences.consume(worldFact({
      eventId: 'bad_f_' + label,
      type: 'facility.changed',
      actorId: HERO_ID,
      sourceKey: spec.sourceKey,
      targetKey: spec.targetKey,
      gameSec: 36000,
      payload: spec.payload,
    }));
    assert.equal(res.ok, false, label);
    assert.equal(res.reason, expectedReason, label);
  }

  // facility.fuel_consumed: valid actor -> port stays ignored unsupported_fact_type; reversed is rejected.
  assert.equal(
    h.consequences.consume(worldFact({
      eventId: 'ok_fuel',
      type: 'facility.fuel_consumed',
      actorId: HERO_ID,
      sourceKey: actorKey(HERO_ID),
      targetKey: portKey('inn', 'fire'),
      gameSec: 36000,
      payload: { hostId: 'inn', portId: 'fire', items: [{ itemId: 'split_log', quantity: 1 }] },
    })).reason,
    'unsupported_fact_type'
  );
  assert.equal(
    h.consequences.consume(worldFact({
      eventId: 'bad_fuel',
      type: 'facility.fuel_consumed',
      actorId: HERO_ID,
      sourceKey: portKey('inn', 'fire'),
      targetKey: actorKey(HERO_ID),
      gameSec: 36000,
      payload: { hostId: 'inn', portId: 'fire', items: [{ itemId: 'split_log', quantity: 1 }] },
    })).reason,
    'invalid_direction'
  );

  // Unowned natural events stay ignored in-world and rejected cross-world.
  const unownedYield = h.consequences.consume(worldFact({
    eventId: 'unowned_y',
    type: 'world.yield_collected',
    actorId: null,
    sourceKey: portKey('bush', 'fruit'),
    targetKey: null,
    gameSec: 36000,
    payload: { hostId: 'bush', portId: 'fruit', items: [{ itemId: 'herb_yarrow', quantity: 1 }] },
  }));
  assert.equal(unownedYield.ok, true);
  assert.equal(unownedYield.ignored, true);
  assert.equal(unownedYield.reason, 'unowned_event');

  const unownedCross = h.consequences.consume(worldFact({
    eventId: 'unowned_xw',
    type: 'facility.changed',
    actorId: null,
    sourceKey: envKey('rain', OTHER_WORLD_ID),
    targetKey: portKey('inn', 'fire', OTHER_WORLD_ID),
    gameSec: 36000,
    payload: { hostId: 'inn', portId: 'fire', verb: 'extinguish', cause: 'rain' },
  }));
  assert.equal(unownedCross.ok, false);
  assert.equal(unownedCross.reason, 'cross_world_identity');

  // Old settled summary is preserved verbatim across prepare/apply, exact replay, and flipped-direction conflict.
  const legacyFact = worldFact({
    eventId: 'legacy_settled_1',
    type: 'facility.changed',
    actorId: HERO_ID,
    sourceKey: actorKey(HERO_ID),
    targetKey: portKey('inn', 'fire'),
    gameSec: 1200,
    payload: { hostId: 'inn', portId: 'fire', verb: 'light', active: true },
  });
  const legacyDigest = computeDeterministicHash128(JSON.stringify(legacyFact));
  const legacySummary = {
    ok: true,
    applied: true,
    eventId: 'legacy_settled_1',
    type: 'facility.changed',
    actorId: HERO_ID,
    legacyMarker: 'keep_verbatim',
  };
  const snap = {
    version: 1,
    worldId: WORLD_ID,
    revision: 7,
    records: [
      {
        eventId: 'legacy_settled_1',
        digest: legacyDigest,
        status: 'settled',
        type: 'facility.changed',
        actorId: HERO_ID,
        gameSec: 1200,
        receiptClaimKey: null,
        steps: { quests: { matchedQuestIds: [] }, signals: { status: 'unconfigured', recorded: false, hooks: [] } },
        summary: legacySummary,
      },
    ],
  };
  const staged = h.consequences.prepare(snap);
  assert.equal(typeof staged.apply, 'function');
  staged.apply();

  const exactReplay = h.consequences.consume(legacyFact);
  assert.equal(exactReplay.ok, true);
  assert.equal(exactReplay.duplicate, true);
  assert.equal(exactReplay.idempotentReplay, true);
  assert.equal(exactReplay.applied, false);
  assert.equal(exactReplay.legacyMarker, 'keep_verbatim');

  const flippedConflict = h.consequences.consume({
    ...legacyFact,
    sourceKey: portKey('inn', 'fire'),
    targetKey: actorKey(HERO_ID),
  });
  assert.equal(flippedConflict.ok, false);
  assert.equal(flippedConflict.reason, 'conflicting_event_payload');
  assert.deepEqual(h.consequences.snapshot().records[0].summary, legacySummary);
  assert.equal(h.consequences.snapshot().revision, 7);
});

test('AK readiness: native AtomicWorld facts flow through WorldSystemBinding without flipping and through direct WorldSystems -> deliver without any flip', (t) => {
  // 1. Existing WorldSystemBinding (before AK removes lines 737-740) keeps native port -> actor untouched.
  const observed = [];
  const h = createHarness(t, {
    withBinding: true,
    onFact: (fact) => observed.push(fact),
    worldPorts: {
      worldSystemPorts: { visible: () => true },
    },
  });
  h.place('bush', h.bushEntry);
  h.sources.set('bush::fruit', {
    via: 'gather',
    from: ['grove'],
    conditions: ['fruit_ripe'],
    eventId: 'evt_bind_1',
    remaining: 1,
  });
  h.binding.ensure();
  const res = h.world.request(HERO_ID, { hostId: 'bush', portId: 'fruit', verb: 'gather' });
  assert.equal(res.ok, true, res.reason);
  assert.equal(observed.length, 1);
  assert.equal(observed[0].sourceKey, portKey('bush', 'fruit'));
  assert.equal(observed[0].targetKey, actorKey(HERO_ID));
  const adv = h.game.worldSystems.advance(h.frameAt({ tick: 2, simMs: 100 }));
  assert.equal(adv.ok, true, adv.reason);
  assert.deepEqual(adv.failedCommitted, []);
  assert.equal(h.inv.getItemCount(HERO_ID, 'sweet_forest_berry'), 1);
  assert.equal(h.inv.getItemCount(HERO_ID, 'herb_yarrow'), 1);
  assert.deepEqual(
    h.game.worldConsequences.snapshot().records.map((r) => r.eventId),
    ['yield/["evt_bind_1",0]', 'yield/["evt_bind_1",1]']
  );

  // 2. Direct WorldSystems -> deliver -> WorldConsequences (no flip shim at all, simulating post-AK).
  const directFacts = [];
  const h2 = createHarness(t, { onFact: (fact) => directFacts.push(fact) });
  h2.place('inn', h2.hearth.entry);
  h2.place('bush', h2.bushEntry);
  const systems = createWorldSystems({
    worldId: WORLD_ID,
    authority: 'solo',
    onCommitted: (fact) => deliverYield(h2.consequences, fact),
  });
  t.after(() => systems.dispose());

  assert.equal(
    requestFacility(h2.world, h2.hero, {
      commandId: 'd_direct',
      hostId: 'inn',
      portId: 'bin',
      verb: 'deposit',
      args: { itemId: 'split_log', quantity: 1 },
    }).ok,
    true
  );
  assert.equal(
    requestFacility(h2.world, h2.hero, { commandId: 'l_direct', hostId: 'inn', portId: 'fire', verb: 'light' }).ok,
    true
  );
  h2.sources.set('bush::fruit', {
    via: 'gather',
    from: ['grove'],
    conditions: ['fruit_ripe'],
    eventId: 'evt_direct_1',
    remaining: 1,
  });
  assert.equal(h2.world.request(HERO_ID, { hostId: 'bush', portId: 'fruit', verb: 'gather' }).ok, true);
  assert.equal(directFacts.length, 3);
  for (const fact of directFacts) {
    assert.equal(systems.accept(fact).ok, true, fact.eventId);
  }
  const directAdv = systems.advance(h2.frameAt({ tick: 2, simMs: 100 }));
  assert.equal(directAdv.ok, true, directAdv.reason);
  assert.deepEqual(directAdv.failedCommitted, []);
  assert.equal(h2.inv.getItemCount(HERO_ID, 'sweet_forest_berry'), 1);
  assert.equal(h2.inv.getItemCount(HERO_ID, 'herb_yarrow'), 1);

  // Without the flip shim, a reversed actor -> port world.yield_collected fails with invalid_direction.
  const reversed = worldFact({
    eventId: 'evt_rev_direct',
    type: 'world.yield_collected',
    actorId: HERO_ID,
    sourceKey: actorKey(HERO_ID),
    targetKey: portKey('bush', 'fruit'),
    gameSec: 36000,
    payload: directFacts[2].payload,
  });
  assert.equal(deliverYield(h2.consequences, reversed).reason, 'invalid_direction');
});

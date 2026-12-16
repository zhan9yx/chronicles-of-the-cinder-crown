import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene } from 'three';

import {
  createInstanceId,
  createPassportId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { compileAssetRoutes } from '../src/core/asset_runtime/AssetRoutes.js';
import { worldRegistry } from '../src/content/world_registry/index.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame, subject, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import {
  collectWorldYield,
  sourcesFor,
  verifyYieldSource,
  yieldCommandId,
} from '../src/domain/world/WorldSources.js';
import { servingFact } from '../src/domain/dining/MealEffects.js';
import { compileItemBindings } from '../src/domain/inventory/bindings/ItemBindings.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import { TransactionCoordinator } from '../src/domain/economy/TransactionCoordinator.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { compileQuestSignals, eventFromWorldFact } from '../src/domain/quests/signals/QuestSignals.js';
import { SignalWindow } from '../src/domain/quests/signals/SignalWindow.js';
import { hooks } from '../src/domain/quests/seed/SeedQuestSchema.js';
import {
  resolveSeedReward,
  seedRewardCatalog,
  seedRewardClaimKey,
} from '../src/domain/quests/seed/SeedRewards.js';
import { actor as buildActor, ledger as ledgerAsset, scene as buildScene, story as buildQuest } from '../src/domain/quests/seed/StoryBuilder.js';
import { compileStoryline } from '../src/domain/quests/storyline/StorylinePlan.js';
import { storylineProgress } from '../src/domain/quests/storyline/StorylineProgress.js';
import { RewardGrantService, ensurePassportRewardSlices } from '../src/domain/rewards/RewardGrantService.js';
import { ClaimBoxService } from '../src/domain/rewards/ClaimBoxService.js';
import { RareEncounterEngine } from '../src/domain/encounters/RareEncounterEngine.js';
import { WorldRarityBudgetManager } from '../src/domain/encounters/WorldRarityBudgetManager.js';
import { InteractiveNpcDialogueDirector } from '../src/systems/InteractiveNpcDialogueDirector.js';
import { WitnessAndDisposition } from '../src/ai/npc/WitnessAndDisposition.js';
import { gatherFact, siteSubject } from '../src/world/placement/SiteSubjects.js';
import { createSeedRuntime, tickSeedQuests } from '../src/app/SeedQuestRuntimeAdapter.js';
import { captureServices, restoreServices } from '../src/app/SessionServices.js';
import { consequencePorts, createConsequences } from '../src/app/WorldConsequences.js';

const json = (value) => JSON.parse(JSON.stringify(value));

function makeStubBus() {
  let seq = 0;
  const subs = new Map();
  const published = [];
  return {
    sessionId: 'sess_conseq',
    disposed: false,
    published,
    getLastSequence: () => seq,
    subscribe(type, fn, owner) {
      if (!subs.has(type)) subs.set(type, []);
      subs.get(type).push({ fn, owner });
    },
    unsubscribeByOwner(owner) {
      for (const [type, list] of subs.entries()) {
        subs.set(type, list.filter((row) => row.owner !== owner));
      }
    },
    publish(event) {
      seq += 1;
      published.push(event);
      for (const { fn } of subs.get(event.type) ?? []) fn(event);
    },
    publishBatch(events) {
      for (const ev of events) this.publish(ev);
    },
  };
}

function makeBindings() {
  const routes = compileAssetRoutes([]);
  const validItems = new Set([
    'sweet_forest_berry',
    'herb_yarrow_styptic',
    'raw_timber_logs',
    'salt_shell',
    'bog_reed_pollen_dust',
  ]);
  return compileItemBindings(
    [
      { itemId: 'sweet_forest_berry', cardId: 'sweet_forest_berry', packId: null, assetId: null },
      { itemId: 'herb_yarrow_styptic', cardId: 'herb', packId: null, assetId: null },
      { itemId: 'raw_timber_logs', cardId: 'timber', packId: null, assetId: null },
      { itemId: 'salt_shell', cardId: 'salt_shell', packId: null, assetId: null },
    ],
    {
      routes,
      registry: worldRegistry,
      entryFor: () => null,
      hasItem: (id) => validItems.has(id),
    }
  );
}

function makeShortQuest(id, rewardId, title = '林缘采果') {
  return buildQuest({
    id,
    title,
    tier: 'emergent_local',
    cast: [buildActor('keeper', '林守', '守林人', '沉稳', 'nearby', 'ask')],
    scenes: [buildScene('edge', 'nearby', ledgerAsset)],
    beats: [['ask', 'dialogue', 'edge', 'keeper', '你摘回熟果了吗？', [['hand', '都在篮子里。', 'done']]]],
    endings: [['done', '她把篮子记在册子上。', rewardId, 'concord_emerald_bough', 1]],
  });
}

function createHarness(t, options = {}) {
  const worldSeed = options.worldSeed ?? 'conseq_seed_1';
  const worldId = createWorldId({ deterministicSeed: worldSeed });
  const alice = createPassportId({ deterministicSeed: 'alice' });
  const bob = createPassportId({ deterministicSeed: 'bob' });
  const merchant = 'merchant_grove_01';
  const clock = new WorldClock({ totalGameSeconds: options.startSec ?? 36000 });
  const bus = makeStubBus();
  const bindings = makeBindings();
  const state = { weather: options.weather ?? 'clear', region: options.region ?? 'hub_grand_freeport' };
  const passportA = ensurePassportRewardSlices({ passportId: alice, identity: { name: '艾莉丝' }, version: 1 }, alice);
  const passportB = ensurePassportRewardSlices({ passportId: bob, identity: { name: '鲍勃' }, version: 1 }, bob);
  const heroA = { id: alice, position: { x: 2, y: 6, z: 2 }, abilities: { WIS: 12 }, xp: 42 };
  const hud = {
    banners: [],
    trackerUpdates: 0,
    view: null,
    source: null,
    showRegionBanner(title, text) { this.banners.push({ title, text }); },
    updateQuestTracker() {
      this.trackerUpdates += 1;
      if (options.throwOnRefresh) throw new Error('hud_refresh_boom');
    },
    bindQuestJournal(api) {
      this.source = api;
      return () => { this.source = null; };
    },
    openCinematicDialogue(view) { this.view = view; },
    getHudMode() { return this.view ? 'dialogue' : 'exploration'; },
  };

  const game = {
    activeWorldId: worldId,
    seed: worldSeed,
    worldClock: clock,
    party: [heroA],
    inventory: [],
    hud,
    renderer3d: { scene: new Scene() },
    seedQuestContent: options.seedQuestContent ?? { blueprints: [], storylines: [], sceneReadings: [] },
    seedQuestRarityConfig: { triggerMultiplier: 100 },
    atomicWorld: { bindings, options: { registry: worldRegistry }, serialize: () => null, dispose() {} },
    npcDialogueDirector: new InteractiveNpcDialogueDirector(),
    worldPorts: options.worldPorts ?? { visible: () => true },
    _exitDialogue: () => { hud.view = null; },
    _resolveActiveOwnerPassportId: () => alice,
    _getActivePassportRecord: () => passportA,
    _resolveAuthoritativeHourOfDay: () => clock.getTotalGameSeconds() / 3600 % 24,
    _getActiveV18WeatherId: () => state.weather,
    getActiveRealmPolicy: () => ({ realmScope: state.region === 'wilderness' ? 'private_outer_world' : 'shared_hub_public' }),
    worldDirector: {
      isWalkable: () => true,
      getWalkableY: () => 6,
      packWorldHydrator: {
        sceneAssets: {
          async mount() { return { group: new Group() }; },
          dispose() {},
        },
        dispose() {},
      },
      macroGraph: {
        get fixedCoreHubs() { return [{ hubId: state.region, worldOrigin: { x: 0, y: 6, z: 0 } }]; },
        classifyTopologyLayerAt: () => (state.region === 'wilderness' ? 'L2_procedural' : 'L0_fixed_core'),
        sampleMacro: () => ({ macroZone: 'forest', height: 6 }),
      },
    },
    multiplayerRuntime: null,
  };

  function initServices() {
    game.inventoryService = new InventoryService({ sessionId: 'sess_conseq', eventBus: bus });
    game.inventoryService.ensureActor(alice, [], { maxSlots: options.aliceMaxSlots ?? 8 });
    game.inventoryService.ensureActor(bob, [], { maxSlots: options.bobMaxSlots ?? 8 });
    game.inventoryService.ensureActor(merchant, [], { maxSlots: options.merchantMaxSlots ?? 8 });
    game.economyLedger = new EconomyLedger({
      sessionId: 'sess_conseq',
      clock,
      initialBalancesCp: {
        [alice]: options.aliceCp ?? 0,
        [bob]: options.bobCp ?? 0,
        [merchant]: options.merchantCp ?? 5000,
      },
    });
    game.transactionCoordinator = new TransactionCoordinator({
      economyLedger: game.economyLedger,
      inventoryService: game.inventoryService,
      eventBus: bus,
      sessionId: 'sess_conseq',
    });
    game.claimBoxService = new ClaimBoxService();
    game.rewardGrantService = new RewardGrantService({
      defaultWorldId: worldId,
      defaultWorldSeed: worldSeed,
      rewardCatalog: seedRewardCatalog,
      claimBoxService: game.claimBoxService,
      inventoryService: game.inventoryService,
      eventBus: bus,
    });
    game.rewardGrantService.registerPassport(passportA);
    game.rewardGrantService.registerPassport(passportB);
    game.questService = new QuestService({
      sessionId: 'sess_conseq',
      eventBus: bus,
      rewardGrantService: game.rewardGrantService,
      inventoryService: game.inventoryService,
      claimBoxService: game.claimBoxService,
      worldId,
      worldSeed,
    });
    game.worldRarityBudgetManager = new WorldRarityBudgetManager({ worldId, worldSeed });
    game.rareEncounterEngine = new RareEncounterEngine({ budgetManager: game.worldRarityBudgetManager });
    game.rareEncounterEngine.registerPassportFortune(alice, { baseLuck: 0.9 });
    game.rareEncounterEngine.registerPassportFortune(bob, { baseLuck: 0.9 });
  }
  initServices();

  const frame = (authority = 'solo', tick = 1) => readFrame({
    worldId,
    authority,
    clock,
    tick,
    simMs: tick * 1000,
  });

  const makeSite = (siteId = 'bramble_01', overrides = {}) => siteSubject(
    {
      siteId,
      regionId: '0,0',
      itemId: overrides.cardId ?? 'sweet_forest_berry',
      cardId: overrides.cardId ?? 'sweet_forest_berry',
      hostId: siteId,
      portId: 'crop',
      from: overrides.from ?? ['grove'],
      conditions: overrides.conditions ?? ['fruit_ripe'],
      bound: true,
    },
    { worldId, frame: frame(), generatorVersion: 1, bound: true, stage: 'ready' }
  );

  const makeActorSubj = (actorId) => subject({ worldId, kind: 'actor', id: actorId, tags: [], values: {} });

  t.after(() => {
    game.seedQuestRuntime?.dispose();
    game.questService?.dispose();
    game.transactionCoordinator?.dispose();
    game.inventoryService?.dispose();
    game.economyLedger?.dispose();
  });

  return {
    worldId,
    worldSeed,
    alice,
    bob,
    merchant,
    clock,
    bus,
    bindings,
    state,
    passportA,
    passportB,
    heroA,
    hud,
    game,
    initServices,
    frame,
    makeSite,
    makeActorSubj,
  };
}

test('reference exemplar: first gather advances quest and signal once, unique sale credits balance once, reward has its own claimKey', (t) => {
  const signalRules = [
    {
      id: 'ripe_berry_gather',
      eventType: 'resource.gathered',
      hook: 'harvested_ripe_berry',
      where: { cardId: 'sweet_forest_berry', from: 'grove', conditions: ['fruit_ripe'], credited: true },
      withinHours: 24,
    },
  ];
  const f = createHarness(t, {
    seedQuestContent: {
      blueprints: [],
      storylines: [],
      sceneReadings: [],
      signalRules,
      signalHooks: ['harvested_ripe_berry'],
    },
  });
  const { game, alice, merchant, worldId } = f;
  game.seedQuestRuntime = createSeedRuntime(game, alice);

  game.questService.acceptQuest({
    actorId: alice,
    questDef: {
      id: 'q_berry_harvest',
      title: '采摘熟浆果',
      stages: [
        {
          id: 'pick',
          title: '摘取一束林间甜浆果',
          objectives: [{ id: 'obj_berry', type: 'pickup', itemId: 'sweet_forest_berry', requiredCount: 1 }],
        },
      ],
      rewards: { goldGp: 0, xp: 0, rareRewards: [{ rewardDefinitionId: 'rew_wpn_t0_militia_billhook' }] },
    },
  });

  const consequences = createConsequences(consequencePorts(game));
  t.after(() => consequences.dispose());

  // Already credited by authoritative resource layer (credited: true).
  const berryInstanceId = createInstanceId({ deterministicSeed: 'berry_lot_1' });
  const seedAdd = game.inventoryService.addItems(
    alice,
    [{ id: 'sweet_forest_berry', quantity: 1, instanceId: berryInstanceId }],
    { commandId: 'port/yield/plant_evt_1', suppressBusPublish: true }
  );
  assert.equal(seedAdd.ok, true);

  const site = f.makeSite('bramble_01');
  const envelope = {
    ok: true,
    replay: false,
    commandId: 'local/1',
    sequence: 1,
    revision: seedAdd.committedRevision,
    events: [
      {
        eventId: 'plant_evt_1',
        type: 'world.yield_collected',
        actorId: alice,
        payload: {
          hostId: 'bramble_01',
          portId: 'crop',
          verb: 'gather',
          via: 'gather',
          from: ['grove'],
          conditions: ['fruit_ripe'],
          items: [{ itemId: 'sweet_forest_berry', quantity: 1 }],
        },
      },
    ],
  };
  const gathered = gatherFact(envelope, {
    frame: f.frame('solo', 1),
    site,
    actor: f.makeActorSubj(alice),
    actorId: alice,
    cardId: 'sweet_forest_berry',
    credited: true,
    inventoryReceipt: seedAdd,
  });
  assert.notEqual(gathered.ok, false);

  const addSpy = t.mock.method(game.inventoryService, 'addItems');
  const first = consequences.consume(gathered);
  assert.equal(first.ok, true);
  assert.equal(first.applied, true);
  assert.equal(first.credit.status, 'already_credited');
  assert.equal(addSpy.mock.callCount(), 0);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 1);
  // Never auto-sells gathered items and never touches legacy XP.
  assert.equal(game.economyLedger.getBalanceCp(alice), 0);
  assert.equal(f.heroA.xp, 42);
  assert.deepEqual(first.quests.matchedQuestIds, ['q_berry_harvest']);
  assert.deepEqual(first.quests.readyQuestIds, ['q_berry_harvest']);
  assert.equal(game.questService.getQuestState('q_berry_harvest').status, 'READY_TO_TURN_IN');
  assert.equal(first.signals.recorded, true);
  assert.deepEqual(first.signals.hooks, ['harvested_ripe_berry']);
  assert.deepEqual(game.seedQuestRuntime.recentSignals(10), ['harvested_ripe_berry']);
  assert.equal(game.seedQuestRuntime.serialize().signals.entries[0].gameHour, 10);

  // Replay exact same gather fact: strictly idempotent.
  const replay = consequences.consume(gathered);
  assert.equal(replay.ok, true);
  assert.equal(replay.idempotentReplay, true);
  assert.equal(replay.duplicate, true);
  assert.equal(replay.applied, false);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 1);
  assert.equal(game.seedQuestRuntime.serialize().signals.entries.length, 1);

  // Explicit sale of the exact unique item increases balance once.
  const sellFact = worldFact({
    eventId: 'trade_evt_1',
    type: 'trade.sell',
    actorId: alice,
    sourceKey: subjectKey({ worldId, kind: 'item', id: berryInstanceId }),
    targetKey: subjectKey({ worldId, kind: 'actor', id: merchant }),
    gameSec: 36060,
    payload: {
      buyerId: merchant,
      sellerId: alice,
      items: [{ id: 'sweet_forest_berry', quantity: 1, instanceId: berryInstanceId }],
      totalCostGp: 2.5,
      reason: 'Sold fresh berries',
    },
  });
  const sold = consequences.consume(sellFact);
  assert.equal(sold.ok, true);
  assert.equal(sold.trade.deltaCp, 250);
  assert.equal(game.economyLedger.getBalanceCp(alice), 250);
  assert.equal(game.inventoryService.getItemCount(alice, { instanceId: berryInstanceId }), 0);

  // Replay same sale eventId -> idempotent, zero extra gold.
  const soldReplay = consequences.consume(sellFact);
  assert.equal(soldReplay.ok, true);
  assert.equal(soldReplay.idempotentReplay, true);
  assert.equal(game.economyLedger.getBalanceCp(alice), 250);

  // Attempt to sell the same unique item again with a new eventId -> rejected.
  const soldAgain = consequences.consume(worldFact({
    eventId: 'trade_evt_2',
    type: 'trade.sell',
    actorId: alice,
    sourceKey: subjectKey({ worldId, kind: 'item', id: berryInstanceId }),
    targetKey: subjectKey({ worldId, kind: 'actor', id: merchant }),
    gameSec: 36090,
    payload: {
      buyerId: merchant,
      sellerId: alice,
      items: [{ id: 'sweet_forest_berry', quantity: 1, instanceId: berryInstanceId }],
      totalCostGp: 2.5,
    },
  }));
  assert.equal(soldAgain.ok, false);
  assert.equal(soldAgain.reason, 'insufficient_items');
  assert.equal(game.economyLedger.getBalanceCp(alice), 250);

  // Quest turn-in / reward has its own claimKey & receiptId distinct from gather and trade.
  const turnIn = consequences.consume(worldFact({
    eventId: 'turnin_evt_1',
    type: 'quest.turn_in',
    actorId: alice,
    sourceKey: null,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36120,
    payload: { questId: 'q_berry_harvest' },
  }));
  assert.equal(turnIn.ok, true);
  assert.equal(turnIn.turnIn.status, 'COMPLETED');
  assert.equal(turnIn.turnIn.claimKeys.length, 1);
  assert.match(turnIn.turnIn.claimKeys[0], /^clm_/);
  assert.notEqual(turnIn.turnIn.claimKeys[0], gathered.eventId);
  assert.notEqual(turnIn.turnIn.claimKeys[0], sold.trade.transactionId);
  assert.equal(f.heroA.xp, 42);

  // Duplicate turn-in with a new eventId is rejected by QuestService claim lock.
  const turnInAgain = consequences.consume(worldFact({
    eventId: 'turnin_evt_2',
    type: 'quest.turn_in',
    actorId: alice,
    sourceKey: null,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36150,
    payload: { questId: 'q_berry_harvest' },
  }));
  assert.equal(turnInAgain.ok, false);
  assert.equal(turnInAgain.reason, 'reward_already_claimed');
  assert.equal(game.questService.getRewardGrantCount('q_berry_harvest'), 1);
});

test('ItemBindings verification maps cardId to bound itemId and rejects spoofed or unmapped items', (t) => {
  const f = createHarness(t);
  const { game, alice } = f;
  const consequences = createConsequences(consequencePorts(game));
  t.after(() => consequences.dispose());

  const herbSite = f.makeSite('yarrow_01', { cardId: 'herb', from: ['grove'], conditions: [] });
  const commit = {
    ok: true,
    committed: true,
    credited: false,
    eventId: 'src_herb_1',
    actorId: alice,
    hostId: 'yarrow_01',
    portId: 'crop',
    verb: 'gather',
    via: 'gather',
    itemId: 'herb_yarrow_styptic',
    quantity: 1,
    remaining: 0,
    from: ['grove'],
    conditions: [],
  };
  const okFact = gatherFact(commit, { frame: f.frame(), site: herbSite, actorId: alice, cardId: 'herb' });
  const okRes = consequences.consume(okFact);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.credit.status, 'credited');
  assert.equal(okRes.cardId, 'herb');
  assert.equal(game.inventoryService.getItemCount(alice, 'herb_yarrow_styptic'), 1);

  // Spoofed itemId on cardId 'herb' rejected.
  const spoofFact = gatherFact(
    { ...commit, eventId: 'src_herb_2', itemId: 'raw_timber_logs' },
    { frame: f.frame(), site: herbSite, actorId: alice, cardId: 'herb' }
  );
  const spoofRes = consequences.consume(spoofFact);
  assert.equal(spoofRes.ok, false);
  assert.equal(spoofRes.reason, 'unbound_source');
  assert.equal(game.inventoryService.getItemCount(alice, 'raw_timber_logs'), 0);

  // Without itemsForCard, mismatched cardId vs itemId is rejected (no guessing).
  const unboundCheck = verifyYieldSource({
    via: 'gather',
    from: ['grove'],
    conditions: [],
    cardId: 'herb',
    itemId: 'herb_yarrow_styptic',
  });
  assert.equal(unboundCheck.ok, false);
  assert.equal(unboundCheck.reason, 'unbound_source');
});

test('credited:false credits once via deterministic commandId, retries after full bag, and parks unique/reward overflow in ClaimBox', (t) => {
  const f = createHarness(t, { aliceMaxSlots: 1 });
  const { game, alice, worldId } = f;
  // Fill Alice's only slot.
  game.inventoryService.addItems(alice, [{ id: 'filler_stone', quantity: 1 }], { suppressBusPublish: true });
  game.questService.acceptQuest({
    actorId: alice,
    questDef: {
      id: 'q_pending_berry',
      title: '补采浆果',
      stages: [{ id: 's1', title: '采摘', objectives: [{ id: 'o1', type: 'pickup', itemId: 'sweet_forest_berry', requiredCount: 1 }] }],
      rewards: {},
    },
  });

  const consequences = createConsequences(consequencePorts(game));
  t.after(() => consequences.dispose());

  const site = f.makeSite('bramble_02');
  const pendingFact = gatherFact(
    {
      ok: true,
      committed: true,
      credited: false,
      eventId: 'src_berry_1',
      actorId: alice,
      hostId: 'bramble_02',
      portId: 'crop',
      verb: 'gather',
      via: 'gather',
      itemId: 'sweet_forest_berry',
      quantity: 1,
      remaining: 0,
      from: ['grove'],
      conditions: ['fruit_ripe'],
    },
    { frame: f.frame(), site, actorId: alice, cardId: 'sweet_forest_berry' }
  );

  // Full bag: fails retryably and does NOT prematurely advance quest.
  const fullRes = consequences.consume(pendingFact);
  assert.equal(fullRes.ok, false);
  assert.equal(fullRes.reason, 'inventory_full');
  assert.equal(fullRes.retryable, true);
  assert.equal(fullRes.pending, true);
  assert.equal(fullRes.credited, false);
  assert.equal(fullRes.commandId, yieldCommandId(alice, pendingFact.eventId));
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 0);
  assert.equal(game.questService.getQuestState('q_pending_berry').status, 'ACTIVE');

  // Unique reward grant with full bag routes directly to ClaimBoxService.
  const rewardFact = worldFact({
    eventId: 'rew_evt_full_1',
    type: 'reward.claim',
    actorId: alice,
    sourceKey: null,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36010,
    payload: {
      rewardId: 'rew_wpn_t0_militia_billhook',
      opportunityId: 'opp_berry_full',
      stageId: 'final',
    },
  });
  const expectedKey = seedRewardClaimKey({
    worldId,
    opportunityId: 'opp_berry_full',
    stageId: 'final',
    rewardId: 'rew_wpn_t0_militia_billhook',
    scope: 'passport',
    beneficiaryId: alice,
  });
  assert.ok(resolveSeedReward('rew_wpn_t0_militia_billhook'));
  const rewFull = consequences.consume(rewardFact);
  assert.equal(rewFull.ok, true);
  assert.equal(rewFull.reward.deliveryTarget, 'claim_box');
  assert.equal(rewFull.reward.claimKey, expectedKey);
  const claimEntryId = rewFull.reward.claimEntryId;
  assert.ok(claimEntryId);

  // Withdrawing from ClaimBox while still full stays pending.
  const withdrawFact = worldFact({
    eventId: 'withdraw_evt_1',
    type: 'claimbox.withdraw',
    actorId: alice,
    sourceKey: null,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36020,
    payload: { claimEntryId },
  });
  const stillFull = consequences.consume(withdrawFact);
  assert.equal(stillFull.ok, false);
  assert.equal(stillFull.reason, 'inventory_still_full');
  assert.equal(stillFull.retryable, true);

  // Free slot -> retry pending stackable gather succeeds and advances quest once.
  game.inventoryService.removeItems(alice, [{ id: 'filler_stone', quantity: 1 }], { suppressBusPublish: true });
  const retryRes = consequences.consume(pendingFact);
  assert.equal(retryRes.ok, true);
  assert.equal(retryRes.retried, true);
  assert.equal(retryRes.credit.status, 'credited');
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 1);
  assert.equal(game.questService.getQuestState('q_pending_berry').status, 'READY_TO_TURN_IN');

  // Remove berry so ClaimBox withdrawal fits.
  game.inventoryService.removeItems(alice, [{ id: 'sweet_forest_berry', quantity: 1 }], { suppressBusPublish: true });
  const withdrawn = consequences.consume(withdrawFact);
  assert.equal(withdrawn.ok, true);
  assert.equal(withdrawn.claim.status, 'claimed');
  assert.equal(game.inventoryService.getItemCount(alice, 'rew_wpn_t0_militia_billhook'), 1);

  // Repeated withdraw replays idempotently.
  const withdrawnAgain = consequences.consume(withdrawFact);
  assert.equal(withdrawnAgain.ok, true);
  assert.equal(withdrawnAgain.idempotentReplay, true);
  assert.equal(game.inventoryService.getItemCount(alice, 'rew_wpn_t0_militia_billhook'), 1);

  // Unique inst_* credited:false gather when bag is full parks directly into ClaimBoxService.
  const uniqueYieldId = createInstanceId({ deterministicSeed: 'unique_berry_relic_1' });
  const uniqueGatherRes = consequences.consume(worldFact({
    eventId: 'unique_yield_full_1',
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36025,
    payload: {
      siteId: 'bramble_02',
      itemId: 'sweet_forest_berry',
      cardId: 'sweet_forest_berry',
      quantity: 1,
      credited: false,
      via: 'gather',
      from: ['grove'],
      conditions: ['fruit_ripe'],
      instanceId: uniqueYieldId,
      claimCategory: 'life_masterwork',
    },
  }));
  assert.equal(uniqueGatherRes.ok, true);
  assert.equal(uniqueGatherRes.credit.status, 'pending_claim_box');
  assert.equal(uniqueGatherRes.credit.deliveryTarget, 'claim_box');
  assert.ok(uniqueGatherRes.credit.claimEntryId);

  // Forged second eventId referencing already-claimed receiptEventId is rejected.
  const forgedReceipt = worldFact({
    eventId: 'forged_evt_dup_receipt',
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36030,
    payload: {
      siteId: 'bramble_02',
      itemId: 'sweet_forest_berry',
      cardId: 'sweet_forest_berry',
      quantity: 1,
      credited: false,
      via: 'gather',
      from: ['grove'],
      conditions: ['fruit_ripe'],
      receiptEventId: 'src_berry_1',
    },
  });
  const forgedRes = consequences.consume(forgedReceipt);
  assert.equal(forgedRes.ok, false);
  assert.equal(forgedRes.reason, 'already_claimed');

  // Missing/non-boolean credited is rejected.
  for (const badCredited of [undefined, null, 1, 'true']) {
    const payload = {
      siteId: 'bramble_02',
      itemId: 'sweet_forest_berry',
      cardId: 'sweet_forest_berry',
      quantity: 1,
      via: 'gather',
      from: ['grove'],
      conditions: ['fruit_ripe'],
      ...(badCredited !== undefined ? { credited: badCredited } : {}),
    };
    const badRes = consequences.consume(worldFact({
      eventId: 'bad_credited_' + String(badCredited),
      type: 'resource.gathered',
      actorId: alice,
      sourceKey: site.key,
      targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
      gameSec: 36040,
      payload,
    }));
    assert.equal(badRes.ok, false);
    assert.equal(badRes.reason, 'invalid_credited');
  }
});

test('source constraints, drop rules, alias rejection, QuestSignals conditions, and legacy collectWorldYield', (t) => {
  const f = createHarness(t);
  const { game, alice, worldId } = f;
  const consequences = createConsequences(consequencePorts(game));
  t.after(() => consequences.dispose());

  const site = f.makeSite('bramble_03', { conditions: [] });
  const missingCond = consequences.consume(worldFact({
    eventId: 'cond_miss_1',
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36000,
    payload: {
      siteId: 'bramble_03',
      itemId: 'sweet_forest_berry',
      cardId: 'sweet_forest_berry',
      quantity: 1,
      credited: false,
      via: 'gather',
      from: ['grove'],
      conditions: [],
    },
  }));
  assert.equal(missingCond.ok, false);
  assert.equal(missingCond.reason, 'source_conditions_unmet');
  assert.deepEqual(missingCond.missingConditions, ['fruit_ripe']);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 0);

  // Wrong habitat.
  assert.equal(
    verifyYieldSource({ via: 'gather', from: ['mine'], cardId: 'sweet_forest_berry', conditions: ['fruit_ripe'] }).reason,
    'no_matching_source'
  );
  // Display alias rejected (canonical ID required).
  assert.equal(
    verifyYieldSource({ via: 'drop', from: ['sand_crab'], where: 'salt_pool', event: 'molt', conditions: ['low_tide', 'dry_spell'], cardId: '六方盐晶壳' }).reason,
    'unknown_source_card'
  );
  // Unexpected where on gather rejected.
  assert.equal(
    verifyYieldSource({ via: 'gather', from: ['grove'], where: 'grove', cardId: 'herb' }).reason,
    'invalid_source'
  );
  // Valid drop for salt_shell succeeds; missing dry_spell fails.
  const dropOk = consequences.consume(worldFact({
    eventId: 'drop_crab_1',
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: null,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36010,
    payload: {
      siteId: 'pool_1',
      itemId: 'salt_shell',
      cardId: 'salt_shell',
      quantity: 1,
      credited: false,
      via: 'drop',
      from: ['sand_crab'],
      where: 'salt_pool',
      event: 'molt',
      conditions: ['low_tide', 'dry_spell'],
    },
  }));
  assert.equal(dropOk.ok, true);
  assert.equal(game.inventoryService.getItemCount(alice, 'salt_shell'), 1);

  assert.equal(
    verifyYieldSource({ via: 'drop', from: ['sand_crab'], where: 'salt_pool', event: 'molt', conditions: ['low_tide'], cardId: 'salt_shell' }).reason,
    'source_conditions_unmet'
  );

  // Legacy sourcesFor and collectWorldYield stay intact.
  const legacyRows = sourcesFor({ via: 'drop', from: ['sand_crab'], where: 'salt_pool', event: 'molt', conditions: ['low_tide', 'dry_spell'] });
  assert.deepEqual(legacyRows.map((r) => r.id), ['salt_shell']);
  const legacyRes = collectWorldYield(game.inventoryService, alice, {
    eventId: 'legacy_beach_1',
    via: 'drop',
    from: ['sand_crab'],
    where: 'salt_pool',
    event: 'molt',
    conditions: ['low_tide', 'dry_spell'],
  });
  assert.equal(legacyRes.ok, true);
  assert.equal(game.inventoryService.getItemCount(alice, 'salt_shell'), 2);

  // QuestSignals extended where conditions & eventFromWorldFact.
  let getterCalls = 0;
  assert.throws(() => compileQuestSignals([
    { id: 'bad_storm', eventType: 'catch', hook: 'fished_during_storm', where: { weather: 'clear' }, withinHours: 24 },
  ], hooks), TypeError);
  assert.equal(eventFromWorldFact({ eventId: 'n1', type: 'contact.water', actorId: null, gameSec: 7200, payload: {} }), null);
  assert.equal(eventFromWorldFact({ get eventId() { getterCalls += 1; return 'x'; } }).ok, false);
  assert.equal(getterCalls, 0);

  const matcher = compileQuestSignals([
    {
      id: 'sig_berry',
      eventType: 'resource.gathered',
      hook: 'carried_item_tag',
      where: { cardId: 'sweet_forest_berry', from: ['grove'], conditions: ['fruit_ripe'], credited: true },
      withinHours: 12,
    },
  ], hooks);
  const converted = eventFromWorldFact(worldFact({
    eventId: 'g_sig_1',
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 84600,
    payload: { cardId: 'sweet_forest_berry', from: ['grove'], conditions: ['fruit_ripe'], credited: true },
  }));
  assert.equal(converted.gameHour, 23.5);
  assert.equal(matcher.match(converted, { actorId: alice }).length, 1);
  assert.equal(matcher.match(converted, { actorId: f.bob }).length, 0);
  const getterPayload = { cardId: 'sweet_forest_berry', get from() { getterCalls += 1; return ['grove']; }, credited: true };
  assert.equal(matcher.match({ ...converted, payload: getterPayload }, { actorId: alice }).length, 0);
  assert.equal(getterCalls, 0);
});

test('cross-actor isolation, natural unowned events, guest authority, cross-world, conflicting payload, and getters', (t) => {
  const f = createHarness(t, {
    seedQuestContent: {
      blueprints: [],
      storylines: [],
      sceneReadings: [],
      signalRules: [
        { id: 'berry', eventType: 'resource.gathered', hook: 'carried_item_tag', where: { cardId: 'sweet_forest_berry' }, withinHours: 24 },
      ],
    },
  });
  const { game, alice, bob, merchant, worldId } = f;
  game.seedQuestRuntime = createSeedRuntime(game, alice);
  const bobWindow = new SignalWindow({ maxEntries: 16 });
  t.after(() => bobWindow.dispose());

  game.questService.acceptQuest({
    actorId: alice,
    questDef: {
      id: 'q_alice',
      title: '艾莉丝的采摘',
      stages: [{ id: 's1', title: '采摘', objectives: [{ id: 'o1', type: 'pickup', itemId: 'sweet_forest_berry', requiredCount: 1 }] }],
    },
  });
  game.questService.acceptQuest({
    actorId: bob,
    questDef: {
      id: 'q_bob',
      title: '鲍勃的采摘',
      stages: [{ id: 's1', title: '采摘', objectives: [{ id: 'o1', type: 'pickup', itemId: 'sweet_forest_berry', requiredCount: 1 }] }],
    },
  });

  const consequences = createConsequences(consequencePorts(game));
  t.after(() => consequences.dispose());

  // Natural unowned event is safely ignored without touching personal quests or signals.
  const rain = consequences.consume(worldFact({
    eventId: 'rain_1',
    type: 'facility.changed',
    actorId: null,
    sourceKey: subjectKey({ worldId, kind: 'environment', id: 'rain' }),
    targetKey: subjectKey({ worldId, kind: 'port', id: JSON.stringify(['hearth_1', 'fire']) }),
    gameSec: 36000,
    payload: { hostId: 'hearth_1', portId: 'fire', verb: 'extinguish', cause: 'rain' },
  }));
  assert.equal(rain.ok, true);
  assert.equal(rain.ignored, true);
  assert.equal(rain.reason, 'unowned_event');
  assert.equal(game.questService.getQuestState('q_alice').status, 'ACTIVE');
  assert.equal(game.questService.getQuestState('q_bob').status, 'ACTIVE');

  // Guest authority rejected with zero mutation.
  const site = f.makeSite('bramble_iso');
  const aliceGather = worldFact({
    eventId: 'iso_alice_1',
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36000,
    payload: { siteId: 'bramble_iso', itemId: 'sweet_forest_berry', cardId: 'sweet_forest_berry', quantity: 1, credited: false, via: 'gather', from: ['grove'], conditions: ['fruit_ripe'] },
  });
  const guestRes = consequences.consume(aliceGather, { authority: 'guest' });
  assert.equal(guestRes.ok, false);
  assert.equal(guestRes.reason, 'guest_authority');
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 0);

  // Cross-world rejected.
  const otherWorld = createWorldId({ deterministicSeed: 'other_world' });
  const crossWorldRes = consequences.consume(aliceGather, { frame: { worldId: otherWorld, authority: 'solo' } });
  assert.equal(crossWorldRes.ok, false);
  assert.equal(crossWorldRes.reason, 'cross_world_identity');

  // TargetKey actor mismatch rejected.
  const targetMismatch = consequences.consume(worldFact({
    eventId: 'iso_mismatch_1',
    type: 'resource.gathered',
    actorId: bob,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36000,
    payload: aliceGather.payload,
  }));
  assert.equal(targetMismatch.ok, false);
  assert.equal(targetMismatch.reason, 'actor_mismatch');

  // Bob gathers: advances ONLY Bob's quest, NEVER Alice's quest or Alice's SeedQuestRuntimeAdapter.
  const bobGather = worldFact({
    eventId: 'iso_bob_1',
    type: 'resource.gathered',
    actorId: bob,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: bob }),
    gameSec: 36000,
    payload: aliceGather.payload,
  });
  const bobRes = consequences.consume(bobGather);
  assert.equal(bobRes.ok, true);
  assert.equal(game.inventoryService.getItemCount(bob, 'sweet_forest_berry'), 1);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 0);
  assert.equal(game.questService.getQuestState('q_bob').status, 'READY_TO_TURN_IN');
  assert.equal(game.questService.getQuestState('q_alice').status, 'ACTIVE');
  assert.equal(game.seedQuestRuntime.serialize().signals.entries.length, 0);
  assert.equal(bobRes.signals.reason, 'actor_mismatch');

  // Strict owner mode rejects Bob outright.
  const strictAlice = createConsequences(consequencePorts(game, { ownerActorId: alice }));
  t.after(() => strictAlice.dispose());
  assert.equal(strictAlice.consume(bobGather).reason, 'actor_mismatch');

  // Alice cannot sell Bob's item or turn in Bob's quest or claim into Bob's passport.
  assert.equal(consequences.consume(worldFact({
    eventId: 'cross_sell',
    type: 'trade.sell',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36010,
    payload: { buyerId: merchant, sellerId: bob, items: [{ id: 'sweet_forest_berry', quantity: 1 }], totalCostGp: 1 },
  })).reason, 'actor_mismatch');

  assert.equal(consequences.consume(worldFact({
    eventId: 'cross_turnin',
    type: 'quest.turn_in',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36020,
    payload: { questId: 'q_bob' },
  })).reason, 'actor_mismatch');

  assert.equal(consequences.consume(worldFact({
    eventId: 'cross_reward',
    type: 'reward.claim',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36030,
    payload: { rewardId: 'rew_ttl_t1_half_watch', recipientPassportId: bob },
  })).reason, 'actor_mismatch');

  // Online session pauses personal SeedQuestRuntimeAdapter.
  game.multiplayerRuntime = { session: { roomId: 'room_1', role: 'host' } };
  const onlineRec = game.seedQuestRuntime.recordWorldFact(aliceGather);
  assert.equal(onlineRec.ok, false);
  assert.equal(onlineRec.reason, 'online_paused');
  game.multiplayerRuntime = null;

  // Same eventId with conflicting payload is rejected.
  const conflict = consequences.consume(worldFact({
    eventId: 'iso_bob_1',
    type: 'resource.gathered',
    actorId: bob,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: bob }),
    gameSec: 36000,
    payload: { ...aliceGather.payload, quantity: 2 },
  }));
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, 'conflicting_event_payload');

  // Getters in fact or options are never invoked.
  let invoked = 0;
  assert.equal(consequences.consume({ get eventId() { invoked += 1; return 'g'; } }).ok, false);
  assert.equal(consequences.consume(aliceGather, { frame: { get worldId() { invoked += 1; return worldId; } } }).reason, 'invalid_frame');
  assert.equal(consequences.consume(aliceGather, { host: { get weather() { invoked += 1; return 'storm'; } } }).reason, 'invalid_context');
  assert.equal(invoked, 0);

  // World-unique reward claimed by Alice cannot be claimed by Bob.
  const uniqueA = consequences.consume(worldFact({
    eventId: 'wu_a',
    type: 'reward.claim',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36050,
    payload: { rewardId: 'rew_wpn_t0_militia_billhook', opportunityId: 'opp_wu', grantScope: 'world_unique' },
  }));
  assert.equal(uniqueA.ok, true);
  const uniqueB = consequences.consume(worldFact({
    eventId: 'wu_b',
    type: 'reward.claim',
    actorId: bob,
    sourceKey: null,
    targetKey: null,
    gameSec: 36060,
    payload: { rewardId: 'rew_wpn_t0_militia_billhook', opportunityId: 'opp_wu', grantScope: 'world_unique' },
  }));
  assert.equal(uniqueB.ok, false);
  assert.equal(uniqueB.reason, 'world_unique_already_claimed');
});

test('trade failures roll back cleanly; reward failure retries with the same claimKey without re-executing trade', (t) => {
  const f = createHarness(t, { merchantCp: 100 });
  const { game, alice, merchant } = f;
  game.inventoryService.addItems(alice, [{ id: 'sweet_forest_berry', quantity: 2 }], { suppressBusPublish: true });

  let allowTrade = true;
  const consequences = createConsequences(consequencePorts(game, {
    authorizeTrade: () => allowTrade,
  }));
  t.after(() => consequences.dispose());

  // Trade rejected: insufficient buyer funds (merchant has 100 cp = 1 gp, price 5 gp).
  const poor = consequences.consume(worldFact({
    eventId: 'sell_poor',
    type: 'trade.sell',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36000,
    payload: { buyerId: merchant, sellerId: alice, items: [{ id: 'sweet_forest_berry', quantity: 1 }], totalCostGp: 5 },
  }));
  assert.equal(poor.ok, false);
  assert.equal(poor.reason, 'insufficient_funds');
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 2);
  assert.equal(game.economyLedger.getBalanceCp(alice), 0);

  // Trade rejected: out of range, self-trade, explicit: false, unauthorized.
  assert.equal(consequences.consume(worldFact({
    eventId: 'sell_far',
    type: 'trade.sell',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36001,
    payload: { buyerId: merchant, sellerId: alice, items: [{ id: 'sweet_forest_berry', quantity: 1 }], totalCostCp: 50, distanceM: 12, maxRangeM: 4 },
  })).reason, 'out_of_range');
  assert.equal(consequences.consume(worldFact({
    eventId: 'sell_self',
    type: 'trade.sell',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36002,
    payload: { buyerId: alice, sellerId: alice, items: [{ id: 'sweet_forest_berry', quantity: 1 }], totalCostCp: 50 },
  })).reason, 'invalid_trade');
  assert.equal(consequences.consume(worldFact({
    eventId: 'sell_implicit',
    type: 'trade.sell',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36003,
    payload: { explicit: false, buyerId: merchant, sellerId: alice, items: [{ id: 'sweet_forest_berry', quantity: 1 }], totalCostCp: 50 },
  })).reason, 'explicit_trade_required');
  allowTrade = false;
  assert.equal(consequences.consume(worldFact({
    eventId: 'sell_unauth',
    type: 'trade.sell',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36004,
    payload: { buyerId: merchant, sellerId: alice, items: [{ id: 'sweet_forest_berry', quantity: 1 }], totalCostCp: 50 },
  })).reason, 'unauthorized');
  allowTrade = true;

  // Attached reward fails transiently on attempt 1; trade executes ONCE and retry uses same claimKey.
  const tradeSpy = t.mock.method(game.transactionCoordinator, 'executeTrade');
  const origGrant = game.rewardGrantService.grant.bind(game.rewardGrantService);
  let failOnce = true;
  const seenClaimKeys = [];
  game.rewardGrantService.grant = (req) => {
    seenClaimKeys.push(req.claimKey);
    if (failOnce) {
      failOnce = false;
      throw new Error('transient_reward_outage');
    }
    return origGrant(req);
  };

  const contractFact = worldFact({
    eventId: 'sell_with_bonus_1',
    type: 'trade.sell',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36010,
    payload: {
      buyerId: merchant,
      sellerId: alice,
      items: [{ id: 'sweet_forest_berry', quantity: 1 }],
      totalCostCp: 50,
      reward: { rewardId: 'rew_ttl_t1_half_watch', opportunityId: 'opp_contract_1' },
    },
  });

  const attempt1 = consequences.consume(contractFact);
  assert.equal(attempt1.ok, false);
  assert.equal(attempt1.reason, 'reward_grant_failed');
  assert.equal(attempt1.retryable, true);
  assert.equal(attempt1.trade.deltaCp, 50);
  assert.equal(tradeSpy.mock.callCount(), 1);
  assert.equal(game.economyLedger.getBalanceCp(alice), 50);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 1);

  const attempt2 = consequences.consume(contractFact);
  assert.equal(attempt2.ok, true);
  assert.equal(attempt2.retried, true);
  assert.equal(tradeSpy.mock.callCount(), 1);
  assert.equal(game.economyLedger.getBalanceCp(alice), 50);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 1);
  assert.equal(seenClaimKeys.length, 2);
  assert.equal(seenClaimKeys[0], seenClaimKeys[1]);
  assert.equal(attempt2.reward.claimKey, seenClaimKeys[0]);
  assert.ok(f.passportA.possessions.titleIds.includes('rew_ttl_t1_half_watch'));

  // Stackable quest turn-in retries cleanly after QuestService caches failed commandId on INVENTORY_FULL.
  game.inventoryService.configureActor(alice, { maxSlots: 1 });
  game.questService.acceptQuest({
    actorId: alice,
    questDef: {
      id: 'q_stack_retry',
      title: '干粮酬劳',
      stages: [{ id: 's1', title: '完成', objectives: [] }],
      rewards: { items: [{ id: 'rations', quantity: 2 }] },
    },
  });
  const turnInFact = worldFact({
    eventId: 'turnin_stack_1',
    type: 'quest.turn_in',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36020,
    payload: { questId: 'q_stack_retry', commandId: 'cmd_turnin_stack' },
  });
  const tiFull = consequences.consume(turnInFact);
  assert.equal(tiFull.ok, false);
  assert.equal(tiFull.reason, 'inventory_full');
  assert.equal(tiFull.retryable, true);

  game.inventoryService.configureActor(alice, { maxSlots: 4 });
  const tiOk = consequences.consume(turnInFact);
  assert.equal(tiOk.ok, true);
  assert.equal(tiOk.retried, true);
  assert.equal(game.inventoryService.getItemCount(alice, 'rations'), 2);
});

test('NPC witness attribution emits strictly after explicit authorization and display errors do not roll back', (t) => {
  const f = createHarness(t, { throwOnRefresh: true });
  const { game, alice, worldId } = f;
  const witness = new WitnessAndDisposition({ lineOfSight: () => true, reportRadiusM: 18 });
  const witnesses = [
    { actorId: 'guard_1', pos: { x: 4, y: 6, z: 2 }, factionId: 'kingdom_greyharbor_south', isGuard: true, alive: true },
  ];
  let authorized = false;
  const consequences = createConsequences(consequencePorts(game, {
    witness,
    witnessesFor: () => witnesses,
    authorizeWitness: () => authorized,
  }));
  t.after(() => consequences.dispose());

  const theftFact = worldFact({
    eventId: 'theft_evt_1',
    type: 'crime.theft',
    actorId: alice,
    sourceKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    targetKey: subjectKey({ worldId, kind: 'actor', id: 'innkeeper_1' }),
    gameSec: 36000,
    payload: {
      victimId: 'innkeeper_1',
      sourceId: alice,
      origin: { x: 2, y: 6, z: 2 },
      factionId: 'kingdom_greyharbor_south',
    },
  });

  // Unauthorized: rejected even if callOpts.authorized is passed.
  assert.equal(consequences.consume(theftFact, { authorized: true }).reason, 'unauthorized');
  assert.equal(witness.stance('innkeeper_1'), 'NEUTRAL');
  assert.equal(witness.stance('guard_1'), 'NEUTRAL');

  // Guest authority blocked.
  authorized = true;
  assert.equal(consequences.consume(theftFact, { authority: 'guest' }).reason, 'guest_authority');
  assert.equal(witness.stance('innkeeper_1'), 'NEUTRAL');

  // Authorized on solo/host: observed once, replay deduplicates.
  const obs = consequences.consume(theftFact);
  assert.equal(obs.ok, true);
  assert.equal(obs.witness.observed, true);
  assert.deepEqual(obs.witness.witnessIds, ['guard_1']);
  assert.equal(witness.stance('guard_1'), 'HOSTILE');
  assert.ok(obs.witness.reportId);

  const obsReplay = consequences.consume(theftFact);
  assert.equal(obsReplay.ok, true);
  assert.equal(obsReplay.idempotentReplay, true);

  // HUD refresh throwing on quest progress does not roll back committed state.
  game.seedQuestRuntime = createSeedRuntime(game, alice);
  game.questService.acceptQuest({
    actorId: alice,
    questDef: {
      id: 'q_hud_safe',
      title: '刷新测试',
      stages: [{ id: 's1', title: '采摘', objectives: [{ id: 'o1', type: 'pickup', itemId: 'sweet_forest_berry', requiredCount: 1 }] }],
    },
  });
  const site = f.makeSite('bramble_hud');
  const gatherRes = consequences.consume(worldFact({
    eventId: 'hud_safe_1',
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36010,
    payload: { siteId: 'bramble_hud', itemId: 'sweet_forest_berry', cardId: 'sweet_forest_berry', quantity: 1, credited: false, via: 'gather', from: ['grove'], conditions: ['fruit_ripe'] },
  }));
  assert.equal(gatherRes.ok, true);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 1);
  assert.equal(game.questService.getQuestState('q_hud_safe').status, 'READY_TO_TURN_IN');
  assert.ok(f.hud.trackerUpdates >= 1);
});

test('snapshot/prepare rollback and post-restore idempotency prevent double-credit and double-removal', (t) => {
  const f = createHarness(t);
  const { game, alice, merchant, worldId } = f;
  const c1 = createConsequences(consequencePorts(game));
  t.after(() => c1.dispose());

  const site = f.makeSite('bramble_save');
  const gatherA = worldFact({
    eventId: 'save_gather_1',
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36000,
    payload: { siteId: 'bramble_save', itemId: 'sweet_forest_berry', cardId: 'sweet_forest_berry', quantity: 2, credited: false, via: 'gather', from: ['grove'], conditions: ['fruit_ripe'] },
  });
  assert.equal(c1.consume(gatherA).ok, true);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 2);

  const sellOne = worldFact({
    eventId: 'save_sell_1',
    type: 'trade.sell',
    actorId: alice,
    sourceKey: null,
    targetKey: null,
    gameSec: 36010,
    payload: { commandId: 'cmd_sell_save_1', buyerId: merchant, sellerId: alice, items: [{ id: 'sweet_forest_berry', quantity: 1 }], totalCostCp: 120 },
  });
  assert.equal(c1.consume(sellOne).ok, true);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 1);
  assert.equal(game.economyLedger.getBalanceCp(alice), 120);

  const svcSnap = json(captureServices(game));
  const conseqSnap = json(c1.snapshot());
  const txSnap = json(game.transactionCoordinator.serialize());

  // Restore into fresh services (InventoryService.restore clears _receipts; TransactionCoordinator.restore clears _tradeReceipts).
  f.initServices();
  restoreServices(game, svcSnap);
  game.transactionCoordinator.restore(txSnap);

  // Restoring consequences snapshot prevents double-credit of gatherA.
  const c2 = createConsequences(consequencePorts(game));
  t.after(() => c2.dispose());
  const staged = c2.prepare(conseqSnap);
  assert.equal(typeof staged.apply, 'function');
  assert.equal(typeof staged.rollback, 'function');
  staged.apply();

  const replayGather = c2.consume(gatherA);
  assert.equal(replayGather.ok, true);
  assert.equal(replayGather.idempotentReplay, true);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 1);

  // Rollback restores prior state cleanly.
  const emptySnap = { version: 1, worldId, revision: 0, records: [] };
  const stageEmpty = c2.prepare(emptySnap);
  stageEmpty.apply();
  assert.equal(c2.snapshot().records.length, 0);
  stageEmpty.rollback();
  assert.equal(c2.snapshot().records.length, 2);

  // Even a fresh WorldConsequences WITHOUT restoring its snapshot protects against double-removal on trade replay via EconomyLedger.getReceipt.
  const cFresh = createConsequences(consequencePorts(game));
  t.after(() => cFresh.dispose());
  const replaySell = cFresh.consume(sellOne);
  assert.equal(replaySell.ok, true);
  assert.equal(replaySell.trade.idempotentReplay, true);
  assert.equal(game.inventoryService.getItemCount(alice, 'sweet_forest_berry'), 1);
  assert.equal(game.economyLedger.getBalanceCp(alice), 120);

  // Invalid snapshots rejected without mutating live state.
  const before = c2.snapshot();
  for (const bad of [
    null,
    { version: 2, worldId, revision: 0, records: [] },
    { version: 1, worldId: createWorldId({ deterministicSeed: 'wrong_w' }), revision: 0, records: [] },
    { version: 1, worldId, revision: -1, records: [] },
    { version: 1, worldId, revision: 0, records: 'bad' },
    { version: 1, worldId, revision: 0, records: [conseqSnap.records[0], conseqSnap.records[0]] },
    { version: 1, worldId, revision: 0, records: [{ ...conseqSnap.records[0], digest: 'short' }] },
    { version: 1, worldId, revision: 0, records: [{ ...conseqSnap.records[0], gameSec: NaN }] },
    { version: 1, worldId, revision: 0, get records() { return []; } },
    JSON.parse('{"version":1,"worldId":null,"revision":0,"records":[],"__proto__":{"polluted":true}}'),
  ]) {
    assert.equal(c2.prepare(bad).ok, false);
    assert.deepEqual(c2.snapshot(), before);
  }
});

test('cross-act storyline progression and cold restore preserve signals, receipts, and delay gate', (t) => {
  const act1 = makeShortQuest('act_one_berry', 'rew_ttl_t1_half_watch', '第一幕摘果');
  const act2 = makeShortQuest('act_two_berry', 'rew_ttl_t1_spring_watcher', '第二幕送篮');
  const storySpec = {
    id: 'berry_line',
    version: 1,
    titleZh: '林缘两幕',
    arcs: [
      { id: 'arc_1', titleZh: '采果', nodes: [{ id: 'n1', questId: 'act_one_berry', delayHours: 0 }] },
      { id: 'arc_2', titleZh: '送篮', nodes: [{ id: 'n2', questId: 'act_two_berry', delayHours: 2, requiresAny: [[{ questId: 'act_one_berry', endingId: 'done' }]] }] },
    ],
    finishes: [{ id: 'finished', requiresAny: [[{ questId: 'act_two_berry', endingId: 'done' }]] }],
  };
  const plan = compileStoryline(storySpec, [act1, act2]);
  const signalRules = [
    { id: 'act_berry', eventType: 'resource.gathered', hook: 'act_berry_picked', where: { cardId: 'sweet_forest_berry' }, withinHours: 24 },
  ];

  const f = createHarness(t, {
    startSec: 10 * 3600,
    seedQuestContent: {
      blueprints: [act1, act2],
      storylines: [storySpec],
      sceneReadings: [],
      signalRules,
      signalHooks: ['act_berry_picked'],
    },
  });
  const { game, alice, heroA, worldId } = f;
  tickSeedQuests(game, 1, heroA, false);
  assert.equal(game.seedQuestRuntime.binder.active?.q.id, 'act_one_berry');

  const consequences = createConsequences(consequencePorts(game));
  t.after(() => consequences.dispose());

  // Record a custom harvest signal in Act 1.
  const site = f.makeSite('bramble_act1');
  const gFact = worldFact({
    eventId: 'act1_gather_1',
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 10 * 3600,
    payload: { siteId: 'bramble_act1', itemId: 'sweet_forest_berry', cardId: 'sweet_forest_berry', quantity: 1, credited: true, via: 'gather', from: ['grove'], conditions: ['fruit_ripe'] },
  });
  const gRes = consequences.consume(gFact);
  assert.equal(gRes.ok, true);
  assert.equal(gRes.signals.recorded, true);

  // Complete Act 1 through real SeedQuestRuntimeAdapter interaction.
  heroA.position = { ...game.seedQuestRuntime.binder.entities[0].position };
  assert.equal(game.seedQuestRuntime.interact(heroA), true);
  f.hud.view.choices[0].onSelect();
  assert.equal(game.seedQuestRuntime.binder.active, null);
  assert.equal(game.seedQuestRuntime.binder.aftermath.outcomes.act_one_berry?.endingId, 'done');

  // Verify storylineProgress before delay (hour 11 < 12).
  const progBefore = storylineProgress(plan, {
    hour: 11,
    discovered: ['act_one_berry'],
    outcomes: game.seedQuestRuntime.binder.aftermath.outcomes,
    declines: {},
  });
  assert.equal(progBefore.state, 'active');
  assert.deepEqual(progBefore.ready, []);
  assert.equal(progBefore.waiting[0].untilHour, 12);

  // Cold restore across the act boundary.
  const snap = json(captureServices(game));
  const cSnap = json(consequences.snapshot());
  f.initServices();
  restoreServices(game, snap);
  consequences.prepare(cSnap).apply();

  // Advance clock 1 hour (hour 11): Act 2 still waiting; signal preserved; replay is no-op.
  f.clock.advanceBy(3600, 'exploration');
  tickSeedQuests(game, 1, heroA, false);
  assert.equal(game.seedQuestRuntime.binder.active, null);
  assert.deepEqual(game.seedQuestRuntime.recentSignals(11), ['act_berry_picked']);
  assert.equal(consequences.consume(gFact).idempotentReplay, true);

  // Advance clock 1 more hour (hour 12): Act 2 unlocks!
  f.clock.advanceBy(3600, 'exploration');
  tickSeedQuests(game, 1, heroA, false);
  assert.equal(game.seedQuestRuntime.binder.active?.q.id, 'act_two_berry');

  // Complete Act 2.
  heroA.position = { ...game.seedQuestRuntime.binder.entities[0].position };
  assert.equal(game.seedQuestRuntime.interact(heroA), true);
  f.hud.view.choices[0].onSelect();
  const progAfter = storylineProgress(plan, {
    hour: 12,
    discovered: ['act_one_berry', 'act_two_berry'],
    outcomes: game.seedQuestRuntime.binder.aftermath.outcomes,
    declines: {},
  });
  assert.equal(progAfter.state, 'finished');
  assert.equal(progAfter.finishId, 'finished');
  assert.equal(game.seedQuestRuntime.serialize().rewards.receipts.length, 2);
});

test('bounded retention, disposal, legacy recordFact, and MealEffects.servingFact forwarding', (t) => {
  const f = createHarness(t, { aliceMaxSlots: 0 });
  const { game, alice, worldId } = f;
  const consequences = createConsequences(consequencePorts(game, { maxRecords: 2, maxPending: 1 }));

  const site = f.makeSite('bramble_bound');
  const pending = (id) => worldFact({
    eventId: id,
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36000,
    payload: { siteId: 'bramble_bound', itemId: 'sweet_forest_berry', cardId: 'sweet_forest_berry', quantity: 1, credited: false, via: 'gather', from: ['grove'], conditions: ['fruit_ripe'] },
  });
  const settled = (id) => worldFact({
    eventId: id,
    type: 'resource.gathered',
    actorId: alice,
    sourceKey: site.key,
    targetKey: subjectKey({ worldId, kind: 'actor', id: alice }),
    gameSec: 36000,
    payload: { siteId: 'bramble_bound', itemId: 'sweet_forest_berry', cardId: 'sweet_forest_berry', quantity: 1, credited: true, via: 'gather', from: ['grove'], conditions: ['fruit_ripe'] },
  });

  // 1 pending allowed; 2nd pending rejected with pending_queue_full without dropping the 1st.
  assert.equal(consequences.consume(pending('p1')).reason, 'inventory_full');
  assert.equal(consequences.consume(pending('p2')).reason, 'pending_queue_full');
  assert.equal(consequences.snapshot().records.length, 1);

  // Settled records evict oldest settled only, never evicting p1.
  assert.equal(consequences.consume(settled('s1')).ok, true);
  assert.equal(consequences.consume(settled('s2')).ok, true);
  const ids = consequences.snapshot().records.map((r) => r.eventId);
  assert.deepEqual(ids, ['p1', 's2']);

  // MealEffects.servingFact flows cleanly through consume.
  const dishUid = createInstanceId({ deterministicSeed: 'stew_1' });
  const meal = servingFact(
    {
      actorId: alice,
      commandId: 'eat_1',
      dishUid,
      recipeId: 'hearth_stew',
      tableId: 'tbl_1',
      remaining: 0,
      revision: 1,
      returnItemId: null,
    },
    {
      frame: f.frame(),
      food: subject({ worldId, kind: 'item', id: dishUid, tags: [], values: {} }),
      actor: f.makeActorSubj(alice),
      actorId: alice,
      status: { kind: 'warm', startedAtGameSec: 35900 },
    }
  );
  assert.notEqual(meal.ok, false);
  const mealRes = consequences.consume(meal);
  assert.equal(mealRes.ok, true);
  assert.equal(mealRes.type, 'meal.consumed');

  // Legacy SeedQuestRuntimeAdapter record & recordFact remain compatible and reject cross-actor.
  const runtime = createSeedRuntime(game, alice, { blueprints: [] });
  t.after(() => runtime.dispose());
  f.state.weather = 'storm';
  assert.equal(runtime.recordFact('catch', { actorId: f.bob, weather: 'storm' }, 'bad_actor'), false);
  assert.equal(runtime.record('catch', 'storm_1'), true);
  assert.deepEqual(runtime.recentSignals(10), ['fished_during_storm']);

  // Dispose is terminal and idempotent.
  consequences.dispose();
  consequences.dispose();
  assert.equal(consequences.consume(settled('s3')).reason, 'disposed');
  assert.equal(consequences.prepare({ version: 1, worldId, revision: 0, records: [] }).reason, 'disposed');
});

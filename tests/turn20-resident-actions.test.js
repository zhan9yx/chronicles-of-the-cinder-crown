import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';

import { createActorId, createPassportId, createWorldId } from '../src/core/IdentityIds.js';
import { ResidentInteractions } from '../src/app/ResidentInteractions.js';
import { ResidentScene } from '../src/app/ResidentScene.js';
import { createSeedRuntime, tickSeedQuests } from '../src/app/SeedQuestRuntimeAdapter.js';
import { createCausalTrace } from '../src/app/CausalTrace.js';
import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { decideNpc } from '../src/ai/npc/NpcUtilityPlanner.js';
import { LivingPopulationRegistry } from '../src/domain/population/LivingPopulationRegistry.js';
import { EconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { TransactionCoordinator } from '../src/domain/economy/TransactionCoordinator.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { RareEncounterEngine } from '../src/domain/encounters/RareEncounterEngine.js';
import { WorldRarityBudgetManager } from '../src/domain/encounters/WorldRarityBudgetManager.js';
import { RewardGrantService, ensurePassportRewardSlices } from '../src/domain/rewards/RewardGrantService.js';
import { seedRewardCatalog } from '../src/domain/quests/seed/SeedRewards.js';
import { actor as buildActor, ledger as ledgerAsset, scene as buildScene, story as buildQuest } from '../src/domain/quests/seed/StoryBuilder.js';
import { InteractiveNpcDialogueDirector } from '../src/systems/InteractiveNpcDialogueDirector.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { RaidRuntime } from '../src/party/raid/RaidRuntime.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';

const WORLD_ID = createWorldId({ deterministicSeed: 'turn20-wp20j-world' });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 'turn20-wp20j-other' });

function makePos(x = 0, z = 0, y = 0) {
  return { x, y, z };
}

function makeFrame(tick, { day = 1, hour = 9, minute = 0, secOffset = 0, weather = 'clear', revision = tick, dtMs = 50, worldId = WORLD_ID } = {}) {
  const gameSeconds = day * 86400 + hour * 3600 + minute * 60 + secOffset;
  const secondOfDay = (hour * 3600 + minute * 60 + secOffset) % 86400;
  const h = Math.floor(secondOfDay / 3600);
  const m = Math.floor((secondOfDay % 3600) / 60);
  const s = Math.floor(secondOfDay % 60);
  const phase = h >= 22 || h < 5 ? 'night' : h < 7 ? 'dawn' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'dusk';
  return {
    tick,
    simMs: tick * Math.max(16, dtMs || 16),
    dtMs,
    gameSeconds,
    gameSec: gameSeconds,
    revision,
    weather,
    worldId,
    date: { day, dayOfSeason: day, season: 'spring', year: 1, hour: h, minute: m, second: s, secondOfDay, phase },
    interval: null,
  };
}

function makeEntity(id, opts = {}) {
  const pos = makePos(opts.x ?? opts.position?.x ?? 1, opts.z ?? opts.position?.z ?? 0, opts.y ?? opts.position?.y ?? 0);
  return {
    id,
    kind: opts.kind ?? 'npc',
    name: opts.name ?? id,
    removed: false,
    alive: true,
    animState: 'idle',
    domainId: opts.domainId ?? SpatialDomainId.OVERWORLD,
    floorId: opts.floorId ?? 0,
    mesh: { position: { ...pos }, visible: true },
    ...opts,
  };
}

function makeHud() {
  const hud = {
    banners: [],
    callouts: [],
    view: null,
    showRegionBanner(title, text) {
      hud.banners.push({ title, text });
    },
    spawnFloatingCallout(pos, text) {
      hud.callouts.push({ pos: { ...pos }, text });
    },
    openCinematicDialogue(view) {
      hud.view = view;
    },
    getHudMode() {
      return hud.view ? 'dialogue' : 'exploration';
    },
    bindQuestJournal(api) {
      hud.journalApi = api;
      return () => { hud.journalApi = null; };
    },
  };
  return hud;
}

function makeHarness(t, opts = {}) {
  const worldId = opts.worldId ?? WORLD_ID;
  const hero = createCharacter({
    id: opts.heroId ?? 'hero',
    name: '旅人',
    classId: 'fighter',
    faction: 'party',
    position: makePos(0, 0, 0),
    level: 3,
  });
  hero.domainId = SpatialDomainId.OVERWORLD;
  hero.floorId = 0;
  hero.abilities = { STR: 12, WIS: 12, CHA: 12 };
  hero.skills = { might: 2 };

  const combatService = new CombatService({ seed: 'wp20j-combat' });
  const economyLedger = new EconomyLedger({ sessionId: 'wp20j' });
  const inventoryService = new InventoryService({ sessionId: 'wp20j', defaultMaxSlots: 20 });
  const transactionCoordinator = new TransactionCoordinator({ economyLedger, inventoryService, sessionId: 'wp20j' });
  const hud = makeHud();
  const activePaths = new Map();
  const startedPaths = [];
  const interacted = [];
  const openedMarkets = [];
  const defaultSeed = opts.seed !== undefined ? { seed: opts.seed } : { seed: { residents: true } };
  const worldPorts = opts.worldPorts
    ? (Object.prototype.hasOwnProperty.call(opts.worldPorts, 'seed') || opts.seed === null
      ? opts.worldPorts
      : { ...defaultSeed, ...opts.worldPorts })
    : (opts.seed === null ? { visible: () => true } : { visible: () => true, ...defaultSeed });

  const game = {
    activeWorldId: worldId,
    seed: 'wp20j-seed',
    party: [hero],
    worldEntities: [],
    combatService,
    combat: combatService.engine,
    economyLedger,
    inventoryService,
    transactionCoordinator,
    hud,
    worldPorts,
    activePaths,
    startedPaths,
    interacted,
    openedMarkets,
    spatialWorld: opts.spatialWorld ?? { revision: 1 },
    livingPopulationRegistry: opts.registry ?? null,
    _exitDialogue() { hud.view = null; },
    _interactWithEntityNow(e) { interacted.push(e.id); },
    openRegionalTrade(marketId) { openedMarkets.push(marketId); },
    _startEntityPathFollow(id, path) {
      activePaths.set(id, path);
      startedPaths.push({ id, path });
    },
    _rebuildInteractableCache() {},
    _syncHud() {},
    _beginCombatEncounterWithNearby(center, radius) {
      if (typeof opts.beginCombat === 'function') return opts.beginCombat(center, radius, game);
      const hostiles = game.worldEntities
        .filter(e => e.kind === 'enemy' && !e.removed && e.unit && e.unit.hp > 0
          && Math.hypot(e.unit.position.x - center.x, e.unit.position.z - center.z) <= radius)
        .map(e => e.unit);
      if (hostiles.length > 0) combatService.startEncounter([...game.party, ...hostiles]);
    },
  };

  const raid = new RaidRuntime('raid:wp20j', hero.id);
  raid.join({ actorId: hero.id, peerId: 'local', role: 'TANK', squadIndex: 0 });
  const residents = new ResidentInteractions(game, raid, { ...worldPorts, ...(opts.residentPorts ?? {}) });
  game.unifiedWorld = { residents, raid };

  t.after(() => {
    residents.brain.dispose();
    combatService.dispose();
    transactionCoordinator.dispose();
  });

  return { game, hero, raid, residents, hud, combatService, economyLedger, inventoryService, transactionCoordinator };
}

let ledgerSeq = 0;
function setLedgerCp(ledger, actorId, targetCp) {
  const cur = ledger.hasAccount(actorId) ? ledger.getBalanceCp(actorId) : 0;
  const diff = targetCp - cur;
  if (diff > 0) {
    const res = ledger.credit({ actorId, amountCp: diff, commandId: `seed_bal/${++ledgerSeq}`, kind: 'quest_reward', reason: 'test seed' });
    assert.equal(res.ok, true, res.reason);
  } else if (diff < 0) {
    const res = ledger.debit({ actorId, amountCp: -diff, commandId: `seed_bal/${++ledgerSeq}`, kind: 'tax_tariff', reason: 'test seed' });
    assert.equal(res.ok, true, res.reason);
  } else if (!ledger.hasAccount(actorId)) {
    const res = ledger.credit({ actorId, amountCp: 1, commandId: `seed_bal/${++ledgerSeq}`, kind: 'quest_reward', reason: 'open account' });
    assert.equal(res.ok, true, res.reason);
    const res2 = ledger.debit({ actorId, amountCp: 1, commandId: `seed_bal/${++ledgerSeq}`, kind: 'tax_tariff', reason: 'zero account' });
    assert.equal(res2.ok, true, res2.reason);
  }
}

function makeQuestHarness(game, opts = {}) {
  const worldId = game.activeWorldId;
  const worldSeed = opts.worldSeed ?? 'wp20j-qseed';
  const passportId = createPassportId({ deterministicSeed: 'wp20j-player' });
  const passport = ensurePassportRewardSlices({ passportId, identity: { name: '旅人' }, version: 1 }, passportId);
  const rewardId = (seedRewardCatalog._sortedList.find(r => r.rarityTier < 2) ?? seedRewardCatalog._sortedList[0]).rewardId;
  const blueprint = buildQuest({
    id: opts.questId ?? 'wp20j_stall_errand',
    title: '雨前盐册',
    tier: 'emergent_local',
    cast: [buildActor('vendor', opts.castName ?? '林嫂', '摊主', '精明', 'nearby', 'ask')],
    scenes: [buildScene('stall_scene', 'nearby', ledgerAsset)],
    beats: [['ask', 'dialogue', 'stall_scene', 'vendor', '你能把这本盐册签个收吗？', [['sign', '现在就签收。', 'done']]]],
    endings: [['done', '她把签好的盐册收进油布包里。', rewardId, 'kingdom_morningstar', 1]],
  });
  blueprint.triggerSpec.regions = ['capital_morningstar_dawncrest'];
  const clock = { hour: 10, weather: 'clear', region: 'capital_morningstar_dawncrest' };
  const hydrator = new PackWorldHydrator();
  Object.assign(game, {
    seedQuestContent: { blueprints: [blueprint], storylines: [], sceneReadings: [] },
    seedQuestRarityConfig: { triggerMultiplier: 100 },
    renderer3d: { scene: new Scene() },
    inventory: [],
    _resolveActiveOwnerPassportId: () => passportId,
    _getActivePassportRecord: () => passport,
    worldClock: { getCalendarDate: () => ({ day: Math.floor(clock.hour / 24) }) },
    _resolveAuthoritativeHourOfDay: () => clock.hour % 24,
    _getActiveV18WeatherId: () => clock.weather,
    getActiveRealmPolicy: () => ({ realmScope: 'shared_hub_public' }),
    worldDirector: {
      packWorldHydrator: hydrator,
      isWalkable: () => true,
      getWalkableY: () => 0,
      macroGraph: {
        get fixedCoreHubs() { return [{ hubId: clock.region, worldOrigin: { x: 0, y: 0, z: 0 } }]; },
        classifyTopologyLayerAt: () => 'L0_fixed_core',
        sampleMacro: () => ({ macroZone: 'rolling_hills', height: 0 }),
      },
    },
    npcDialogueDirector: new InteractiveNpcDialogueDirector(),
    questService: new QuestService(),
    worldRarityBudgetManager: new WorldRarityBudgetManager({ worldId, worldSeed }),
    rewardGrantService: new RewardGrantService({ defaultWorldId: worldId, defaultWorldSeed: worldSeed, rewardCatalog: seedRewardCatalog }),
  });
  game.rareEncounterEngine = new RareEncounterEngine({ budgetManager: game.worldRarityBudgetManager });
  game.rareEncounterEngine.registerPassportFortune(passportId, { baseLuck: 0.8 });
  const runtime = createSeedRuntime(game, passportId, { blueprints: [blueprint], ...opts.runtimeOptions });
  game.seedQuestRuntime = runtime;
  return { runtime, passportId, blueprint, rewardId };
}

test('ResidentScene binds explicit population identities only, rejects name-matching, duplicate claims, and controller conflicts', t => {
  const pop = new LivingPopulationRegistry({ worldId: WORLD_ID, worldSeed: 'T20J-ID-SEED' });
  const graph = pop.ensureSettlementPopulated('village_morningstar_millbrook');
  const regActor = graph.residents[0];
  const { game, residents } = makeHarness(t, { registry: pop });

  const bound = makeEntity('scene_bound', { name: regActor.nameZh, residentId: regActor.actorId, x: 2 });
  const sameNameUnbound = makeEntity('scene_lookalike', { name: regActor.nameZh, x: 3 });
  const missingReg = makeEntity('scene_ghost_ref', { name: '无籍人', residentId: 'actor_does_not_exist', x: 4 });
  game.worldEntities.push(bound, sameNameUnbound, missingReg);
  residents.index();

  assert.ok(residents.scene instanceof ResidentScene);
  const b = residents.scene.get('scene_bound');
  assert.equal(b.worldId, WORLD_ID);
  assert.equal(b.actorId, 'scene_bound');
  assert.equal(b.residentId, regActor.actorId);
  assert.equal(b.populationBound, true);
  assert.equal(b.subjectKey, subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'scene_bound' }));
  assert.equal(residents.scene.actorIdForResident(regActor.actorId), 'scene_bound');
  assert.equal(residents.scene.getByEntity(bound), b);

  // Same name without explicit residentId stays an independent entity.
  const u = residents.scene.get('scene_lookalike');
  assert.equal(u.residentId, null);
  assert.equal(u.populationBound, false);

  // Explicit residentId absent from registry does not guess a match.
  const gRef = residents.scene.get('scene_ghost_ref');
  assert.equal(gRef.residentId, 'actor_does_not_exist');
  assert.equal(gRef.populationBound, false);

  // Duplicate residentId claim is rejected without hijacking the active owner.
  const hijacker = makeEntity('a_hijacker', { name: '冒名者', residentId: regActor.actorId, x: 2.5 });
  const dupActorId = makeEntity('scene_bound', { name: '同名实体', x: 2.8 });
  game.worldEntities.push(hijacker, dupActorId);
  residents.index();
  assert.equal(residents.scene.actorIdForResident(regActor.actorId), 'scene_bound');
  assert.equal(residents.scene.get('a_hijacker'), null);
  const conflicts = residents.scene.getConflicts().map(c => c.reason);
  assert.ok(conflicts.includes('duplicate_resident_binding'));
  assert.ok(conflicts.includes('duplicate_actor_id'));

  // Two active controllers cannot claim the same actor.
  assert.equal(residents.scene.claimController('scene_bound', 'cutscene_owner').ok, true);
  const secondClaim = residents.scene.claimController('scene_bound', 'other_owner');
  assert.equal(secondClaim.ok, false);
  assert.equal(secondClaim.reason, 'controller_conflict');
  assert.equal(residents.act('scene_bound', 'talk').code, 'CONTROL_CONFLICT');
  residents.scene.releaseController('scene_bound', 'cutscene_owner');

  // Cross-world quest binding is rejected.
  residents.scene.sync({
    entities: game.worldEntities,
    origin: game.party[0].position,
    defs: residents.defs,
    questBinding: { worldId: OTHER_WORLD_ID, instance: 'q_other', questId: 'q', stageId: 's', castId: 'c', actorId: 'scene_bound', explicitlyBound: true },
  });
  assert.equal(residents.scene.get('scene_bound').questBinding, null);
  assert.ok(residents.scene.getConflicts().some(c => c.reason === 'cross_world_quest_binding'));

  // Cross-world population registry is ignored.
  const otherPop = new LivingPopulationRegistry({ worldId: OTHER_WORLD_ID, worldSeed: 'T20J-OTHER-SEED' });
  const otherActor = otherPop.ensureSettlementPopulated('village_morningstar_millbrook').residents[0];
  game.livingPopulationRegistry = otherPop;
  const crossEnt = makeEntity('scene_cross', { residentId: otherActor.actorId, x: 1.5 });
  game.worldEntities.push(crossEnt);
  residents.index();
  assert.equal(residents.scene.get('scene_cross').populationBound, false);
});

test('reference exemplar: night watchman hands over shift before recruiting, relief becomes on duty, leave returns to current shift', t => {
  let hourSlot = 'gate_night_post';
  const anchors = [
    { id: 'gate_night_post', pos: { x: 2, y: 0, z: 0 }, domainId: 0, floorId: 0 },
    { id: 'barracks_day_bunk', pos: { x: 14, y: 0, z: 2 }, domainId: 0, floorId: 0 },
  ];
  const { game, raid, residents } = makeHarness(t, {
    residentPorts: {
      anchors,
      schedules: {
        getResidentSchedule: () => ({
          locationSlotId: hourSlot,
          isWorking: hourSlot === 'gate_night_post',
          availableForInteraction: true,
          canLeave: hourSlot !== 'gate_night_post',
        }),
      },
    },
  });
  const watch1 = makeEntity('watch_1', {
    name: '巡夜甲', factionId: 'town', isGuard: true, onDuty: true, requiresRelief: true, recruitable: true,
    postSlotId: 'gate_night_post', x: 1.5,
  });
  const watch2 = makeEntity('watch_2', {
    name: '巡夜乙', factionId: 'town', isGuard: true, onDuty: false, recruitable: true, x: 2.2,
  });
  const outsider = makeEntity('outsider', { name: '外人', factionId: 'bandits', x: 2.0 });
  const upstairs = makeEntity('watch_up', { name: '楼上卫兵', factionId: 'town', floorId: 1, x: 2.0 });
  game.worldEntities.push(watch1, watch2, outsider, upstairs);
  residents.step(makeFrame(1, { hour: 2, revision: 1 }));

  // Cannot recruit while on duty.
  assert.equal(residents.act('watch_1', 'recruit').code, 'ON_DUTY');
  assert.equal(game.party.length, 1);
  assert.equal(raid.slots.size, 1);

  // Invalid handovers rejected without clearing duty.
  assert.equal(residents.handoverShift('watch_1').code, 'RELIEF_REQUIRED');
  assert.equal(residents.handoverShift('watch_1', { reliefActorId: 'watch_1' }).code, 'INVALID_RELIEF');
  assert.equal(residents.handoverShift('watch_1', { reliefActorId: 'outsider' }).code, 'INVALID_RELIEF');
  assert.equal(residents.handoverShift('watch_1', { reliefActorId: 'watch_up' }).code, 'DOMAIN_MISMATCH');
  assert.equal(residents.act('watch_1', 'recruit').code, 'ON_DUTY');

  // Valid handover frees watch_1 and puts watch_2 on duty.
  const ho = residents.handoverShift('watch_1', { reliefActorId: 'watch_2' });
  assert.equal(ho.ok, true);
  assert.equal(residents.act('watch_2', 'recruit').code, 'ON_DUTY');

  // Party full rejects cleanly without mutating entity or raid.
  game.maxPartySize = 1;
  assert.equal(residents.act('watch_1', 'recruit').code, 'PARTY_FULL');
  assert.equal(watch1.kind, 'npc');
  assert.equal(raid.slots.size, 1);
  game.maxPartySize = 24;

  // Successful recruit assigns one real raid seat and blocks duplicates.
  const joined = residents.act('watch_1', 'recruit');
  assert.equal(joined.ok, true);
  assert.equal(game.party.length, 2);
  assert.equal(raid.slots.get('watch_1').controller, 'npc_ai');
  assert.equal(watch1.kind, 'party');
  assert.equal(residents.act('watch_1', 'recruit').ok, false);

  // Advance to daytime shift and dismiss -> watch_1 returns to CURRENT daytime shift, not night post.
  hourSlot = 'barracks_day_bunk';
  residents.step(makeFrame(2, { hour: 10, revision: 2 }));
  const left = residents.leave('watch_1');
  assert.equal(left.ok, true);
  assert.equal(game.party.length, 1);
  assert.equal(raid.slots.has('watch_1'), false);
  assert.equal(watch1.kind, 'npc');
  assert.equal(residents.visible.has('watch_1'), true);
  residents.step(makeFrame(3, { hour: 10, secOffset: 10, revision: 3 }));
  assert.equal(watch1.routine.anchorId, 'barracks_day_bunk');
  assert.equal(residents.getActionFeedback('watch_1').phase, 'move');
  assert.equal(watch1.animState, 'walk');

  // Recruit failure during brain.consume rolls back raid seat, party, and entity completely.
  const origConsume = residents.brain.consume.bind(residents.brain);
  const watch3 = makeEntity('watch_3', { name: '丙', factionId: 'town', recruitable: true, x: 1.0 });
  game.worldEntities.push(watch3);
  residents.index();
  residents.brain.consume = ev => (ev.type === 'npc.recruited' ? { ok: false, code: 'INJECTED_FAIL', reasonZh: '模拟失败' } : origConsume(ev));
  const failJoin = residents.act('watch_3', 'recruit');
  residents.brain.consume = origConsume;
  assert.equal(failJoin.ok, false);
  assert.equal(game.party.some(u => u.id === 'watch_3'), false);
  assert.equal(raid.slots.has('watch_3'), false);
  assert.equal(watch3.kind, 'npc');
  assert.equal(watch3.unit, undefined);
  assert.equal(residents.visible.has('watch_3'), true);
});

test('reference exemplar: quest stallkeeper shares one identity with extra topics, protection policy, binder branches, and twice-checked quest choice', t => {
  const { game, hero, residents, hud } = makeHarness(t);
  const { runtime, blueprint, passportId } = makeQuestHarness(game, { castName: '林嫂' });

  const stall = makeEntity('npc_stall', { name: '林嫂', marketId: 'market_dawn', x: 1.5 });
  const lookalike = makeEntity('npc_other_lin', { name: '林嫂', x: 2.0 });
  const plainVillager = makeEntity('npc_plain', { name: '路人', x: 2.5 });
  game.worldEntities.push(stall, lookalike, plainVillager);

  const extraFacts = [
    { id: 'salt_ledger', layer: 'L2', lineZh: '这批盐册是今早刚从码头点清的。', knownBy: ['npc_stall'], requiredFlags: [] },
    { id: 'locked_note', layer: 'L2', lineZh: '不能说。', knownBy: ['npc_stall'], requiredFlags: ['secret_flag'] },
  ];
  const extraOptions = [
    { id: 'ask_salt', factId: 'salt_ledger' },
    { id: 'ask_locked', factId: 'locked_note' },
  ];
  assert.equal(runtime.bindCastActor('vendor', {
    actorId: 'npc_stall',
    entity: stall,
    reuseEntity: true,
    authored: { essentialPolicy: 'KNOCKOUT_ONLY', recruitable: false, ceiling: 'L2', facts: extraFacts, options: extraOptions },
  }).ok, true);

  const actRes = runtime.binder.activate(blueprint, 'inst_1', {
    hour: 10, regionId: 'capital_morningstar_dawncrest', timeOfDay: 'day', weather: 'clear',
    position: hero.position, waterY: -5, hub: null, privateWorld: false, recentBehaviors: [],
    worldState: {}, skills: {}, items: {}, itemTags: [],
  });
  assert.equal(actRes.ok, true);
  residents.step(makeFrame(1, { hour: 10, revision: 1 }));

  // Single identity, no duplicate spawned entity in worldEntities, lookalike stays unbound.
  assert.equal(game.worldEntities.length, 3);
  assert.equal(residents.scene.getByQuestInstance('inst_1').actorId, 'npc_stall');
  assert.equal(residents.scene.get('npc_other_lin').questBinding, null);

  // Extra unlocked L2 topic works; locked topic fails; recruit blocked by protection policy.
  const talkExtra = residents.act('npc_stall', 'talk', { optionId: 'ask_salt' });
  assert.equal(talkExtra.ok, true);
  assert.deepEqual(talkExtra.value.dialogue.optionIds, ['ask_salt']);
  assert.equal(talkExtra.value.dialogue.lineZh, '这批盐册是今早刚从码头点清的。');
  assert.equal(residents.act('npc_stall', 'talk', { optionId: 'ask_locked' }).code, 'LOCKED_OPTION');
  assert.equal(residents.act('npc_stall', 'recruit').code, 'ON_DUTY');

  // Non-story resident preserves _interactWithEntityNow.
  assert.equal(residents.act('npc_plain', 'talk').ok, true);
  assert.deepEqual(game.interacted, ['npc_plain']);

  // open() exposes quest topic and distinct regional market label.
  residents.open();
  const labels = hud.view.choices.map(c => c.label);
  assert.ok(labels.some(l => l.includes('雨前盐册')));
  assert.ok(labels.includes('查看当地交易（地区市场）'));

  // Twice-checked quest choice: moving away before clicking cancels and does not advance quest.
  const questChoice = hud.view.choices.find(c => c.label.includes('雨前盐册'));
  questChoice.onSelect();
  assert.ok(hud.view && hud.view.choices.some(c => c.label.includes('现在就签收')));
  const signChoiceStale = hud.view.choices.find(c => c.label.includes('现在就签收'));
  hero.position.x = 20;
  signChoiceStale.onSelect();
  assert.equal(runtime.binder.active?.instance, 'inst_1');

  // Moving back and choosing completes the quest via binder.
  hero.position.x = 0;
  assert.equal(residents.act('npc_stall', 'talk', { quest: true }).ok, true);
  hud.view.choices.find(c => c.label.includes('现在就签收')).onSelect();
  assert.equal(runtime.binder.active, null);
  assert.equal(game.questService.getQuestState('inst_1').status, 'COMPLETED');
  assert.ok(game.rewardGrantService.getPassport(passportId));
});

test('reference exemplar: failed combat entry leaves identity, party, stance, reports, and bounties completely unchanged', t => {
  const { game, raid, residents } = makeHarness(t, {
    beginCombat: () => {
      // Simulate target slipping out of encounter / encounter refusing to start.
    },
  });
  const existingUnit = createCharacter({ id: 'villager', name: '村民', faction: 'neutral', position: makePos(1, 0) });
  existingUnit.team = 'neutral';
  const villager = makeEntity('villager', { name: '村民', factionId: 'town', x: 1, unit: existingUnit });
  const guard = makeEntity('guard', { name: '巡卫', factionId: 'town', isGuard: true, x: 1.5 });
  game.worldEntities.push(villager, guard);
  residents.step(makeFrame(1, { revision: 1 }));

  const fail1 = residents.act('villager', 'fight');
  assert.equal(fail1.ok, false);
  assert.equal(fail1.code, 'ENCOUNTER_NOT_STARTED');
  assert.equal(villager.kind, 'npc');
  assert.equal(villager.unit, existingUnit);
  assert.equal(existingUnit.faction, 'neutral');
  assert.equal(existingUnit.team, 'neutral');
  assert.equal(game.party.length, 1);
  assert.equal(raid.slots.size, 1);
  assert.equal(residents.brain.get('villager').stance, 'NEUTRAL');
  assert.equal(residents.witness.stance('villager'), 'NEUTRAL');
  assert.equal(residents.reports.size, 0);
  assert.equal(residents.bounties.size, 0);
  assert.equal(residents.visible.has('villager'), true);

  // Also test when _beginCombatEncounterWithNearby throws.
  game._beginCombatEncounterWithNearby = () => { throw new Error('encounter init error'); };
  const fail2 = residents.act('villager', 'fight');
  assert.equal(fail2.ok, false);
  assert.equal(villager.kind, 'npc');
  assert.equal(existingUnit.faction, 'neutral');
  assert.equal(residents.brain.get('villager').stance, 'NEUTRAL');
  assert.equal(residents.bounties.size, 0);
});

test('private NPC quotes bind real inventory and TransactionCoordinator, reject stale/expired/unfunded/unaccounted quotes, and label regional markets separately', t => {
  const spatial = { revision: 3, visible: true, check() { return { ok: true, visible: this.visible, revision: this.revision }; } };
  let tradeAllowed = true;
  const { game, hero, residents, economyLedger, inventoryService } = makeHarness(t, {
    worldPorts: { spatial, worldConsequences: { authorizeTrade: () => tradeAllowed } },
  });

  // Regional market only NPC (no personal inventory).
  const clerk = makeEntity('clerk', { name: '市集书吏', marketId: 'market_port', x: 1 });
  // Personal trader with real inventory & no ledger account first.
  const peddler = makeEntity('peddler', {
    name: '货郎',
    inventoryId: 'inv_peddler',
    marketId: 'market_port',
    trade: { prices: { apple: { unitPriceCp: 25 } } },
    x: 1.5,
  });
  game.worldEntities.push(clerk, peddler);
  inventoryService.addItems('hero', [{ id: 'bread', name: '面包', quantity: 1 }]);
  inventoryService.addItems('inv_peddler', [
    { id: 'apple', name: '苹果', quantity: 2 },
    { id: 'apple', name: '珍品苹果', quantity: 1, instanceId: 'inst_apple_1' },
    { id: 'unpriced_stone', name: '碎石', quantity: 1 },
  ]);
  setLedgerCp(economyLedger, 'hero', 100);
  residents.step(makeFrame(1, { hour: 9, revision: 1 }));

  // Regional clerk opens regional market clearly marked.
  const regRes = residents.act('clerk', 'trade');
  assert.equal(regRes.ok, true);
  assert.equal(regRes.tradeKind, 'regional_market');
  assert.equal(regRes.labelZh, '地区市场');
  assert.deepEqual(game.openedMarkets, ['market_port']);

  // Peddler offers only priced items (unpriced stone omitted) and flags missing seller account.
  const qNoAcct = residents.quoteTrade('peddler', { ttlSec: 30 });
  assert.equal(qNoAcct.ok, true);
  assert.equal(qNoAcct.tradeKind, 'personal');
  assert.equal(qNoAcct.regionalMarketId, 'market_port');
  assert.equal(qNoAcct.quote.offers.length, 2);
  assert.equal(qNoAcct.quote.hasSellerAccount, false);
  assert.equal(residents.executeTradeQuote(qNoAcct.quote, { itemId: 'apple', quantity: 1 }).code, 'NO_SELLER_ACCOUNT');
  assert.equal(economyLedger.hasAccount('inv_peddler'), false);
  assert.equal(economyLedger.getBalanceCp('hero'), 100);

  // Give peddler a real seller account and re-quote.
  setLedgerCp(economyLedger, 'inv_peddler', 10);
  const q1 = residents.quoteTrade('peddler', { ttlSec: 30 });
  assert.equal(q1.ok, true);

  // Forged quote rejected.
  assert.equal(residents.executeTradeQuote('quote/forged', { itemId: 'apple', quantity: 1 }).code, 'INVALID_QUOTE');

  // External authorizeTrade denial rejected with zero asset changes.
  tradeAllowed = false;
  assert.equal(residents.executeTradeQuote(q1.quote, { itemId: 'apple', quantity: 1 }).code, 'TRADE_UNAUTHORIZED');
  assert.equal(economyLedger.getBalanceCp('hero'), 100);
  tradeAllowed = true;

  // Execute valid uninstanced purchase; instanced sibling stays with seller.
  const buy = residents.executeTradeQuote(q1.quote, { itemId: 'apple', quantity: 1, commandId: 'buy_apple_1' });
  assert.equal(buy.ok, true);
  assert.equal(buy.receipt.ok, true);
  assert.equal(economyLedger.getBalanceCp('hero'), 75);
  assert.equal(economyLedger.getBalanceCp('inv_peddler'), 35);
  assert.equal(inventoryService.getItemCount('inv_peddler', { itemId: 'apple', uninstancedOnly: true }), 1);
  assert.equal(inventoryService.getItemCount('inv_peddler', { itemId: 'apple', instanceId: 'inst_apple_1' }), 1);
  assert.equal(inventoryService.getItemCount('hero', { itemId: 'apple', uninstancedOnly: true }), 1);

  // Idempotent replay with same commandId returns cached receipt without double charge.
  const replay = residents.executeTradeQuote(q1.quote, { itemId: 'apple', quantity: 1, commandId: 'buy_apple_1' });
  assert.equal(replay.ok, true);
  assert.equal(replay.idempotentReplay, true);
  assert.equal(economyLedger.getBalanceCp('hero'), 75);

  // Consumed quote cannot be reused under a new commandId.
  assert.equal(residents.executeTradeQuote(q1.quote, { itemId: 'apple', quantity: 1, commandId: 'buy_apple_2' }).code, 'INVALID_QUOTE');

  // Stale inventory revision rejected.
  const qInv = residents.quoteTrade('peddler', { ttlSec: 60 });
  inventoryService.addItems('inv_peddler', [{ id: 'apple', name: '苹果', quantity: 1 }]);
  assert.equal(residents.executeTradeQuote(qInv.quote, { itemId: 'apple', quantity: 1 }).code, 'STALE_QUOTE');

  // Stale ledger revision rejected.
  const qLed = residents.quoteTrade('peddler', { ttlSec: 60 });
  setLedgerCp(economyLedger, 'hero', 80);
  assert.equal(residents.executeTradeQuote(qLed.quote, { itemId: 'apple', quantity: 1 }).code, 'STALE_QUOTE');

  // Stale spatial revision rejected.
  const qSpa = residents.quoteTrade('peddler', { ttlSec: 60 });
  spatial.revision = 4;
  assert.equal(residents.executeTradeQuote(qSpa.quote, { itemId: 'apple', quantity: 1 }).code, 'STALE_QUOTE');

  // Expired quote rejected after advancing gameSeconds past expiresAtSec.
  const qExp = residents.quoteTrade('peddler', { ttlSec: 10 });
  residents.step(makeFrame(2, { hour: 9, secOffset: 15, revision: 2 }));
  assert.equal(residents.executeTradeQuote(qExp.quote, { itemId: 'apple', quantity: 1 }).code, 'EXPIRED_QUOTE');

  // Insufficient funds rejected cleanly.
  setLedgerCp(economyLedger, 'hero', 5);
  const qPoor = residents.quoteTrade('peddler', { ttlSec: 60 });
  assert.equal(residents.executeTradeQuote(qPoor.quote, { itemId: 'apple', quantity: 1 }).code, 'INSUFFICIENT_FUNDS');
  assert.equal(economyLedger.getBalanceCp('hero'), 5);

  // Out of range and occluded sight rejected at execution time.
  setLedgerCp(economyLedger, 'hero', 100);
  const qRange = residents.quoteTrade('peddler', { ttlSec: 60 });
  hero.position.x = 10;
  assert.equal(residents.executeTradeQuote(qRange.quote, { itemId: 'apple', quantity: 1 }).code, 'OUT_OF_RANGE');
  hero.position.x = 0;
  spatial.visible = false;
  assert.equal(residents.executeTradeQuote(qRange.quote, { itemId: 'apple', quantity: 1 }).code, 'OCCLUDED');
});

test('twice-checked selection and execution, strict spatial.check fail-closed evidence, and multiplayer room rejection for all four verbs', t => {
  let probeReturn = { ok: true, visible: true, revision: 5 };
  const spatial = { revision: 5, check: () => probeReturn };
  const { game, hero, residents, hud } = makeHarness(t, { worldPorts: { spatial } });
  const npc = makeEntity('npc_1', { name: '铁匠', marketId: 'market_1', x: 1.5 });
  game.worldEntities.push(npc);
  residents.step(makeFrame(1, { revision: 1 }));

  // Missing evidence (null) fails closed on sight check and blocks fight/open.
  probeReturn = null;
  assert.equal(residents.act('npc_1', 'fight').code, 'NO_SIGHT_EVIDENCE');
  probeReturn = { ok: true, visible: true, revision: 999 };
  assert.equal(residents.act('npc_1', 'talk').code, 'NO_SIGHT_EVIDENCE');

  // Valid open captures selection snapshot; changing revision/floor/domain/sight/distance rejects on click.
  probeReturn = { ok: true, visible: true, revision: 5 };
  residents.open();
  const talkBtn = hud.view.choices.find(c => c.label === '交谈');
  residents.revision = 2;
  talkBtn.onSelect();
  assert.equal(game.interacted.length, 0);
  residents.revision = 1;

  residents.open();
  const talkBtn2 = hud.view.choices.find(c => c.label === '交谈');
  hero.floorId = 1;
  talkBtn2.onSelect();
  assert.equal(game.interacted.length, 0);
  hero.floorId = 0;

  residents.open();
  const talkBtn3 = hud.view.choices.find(c => c.label === '交谈');
  hero.domainId = SpatialDomainId.INTERIOR_INSTANCE;
  talkBtn3.onSelect();
  assert.equal(game.interacted.length, 0);
  hero.domainId = SpatialDomainId.OVERWORLD;

  residents.open();
  const talkBtn4 = hud.view.choices.find(c => c.label === '交谈');
  probeReturn = { ok: true, visible: false, revision: 5 };
  talkBtn4.onSelect();
  assert.equal(game.interacted.length, 0);
  probeReturn = { ok: true, visible: true, revision: 5 };

  residents.open();
  const talkBtn5 = hud.view.choices.find(c => c.label === '交谈');
  spatial.revision = 6;
  probeReturn = { ok: true, visible: true, revision: 6 };
  talkBtn5.onSelect();
  assert.equal(game.interacted.length, 0);

  // Inside a multiplayer room, all four verbs are rejected.
  game.multiplayerRuntime = { session: { roomId: 'room_42' } };
  for (const verb of ['talk', 'trade', 'recruit', 'fight']) {
    assert.equal(residents.act('npc_1', verb).code, 'IN_ROOM');
  }
  assert.equal(residents.handoverShift('npc_1').code, 'IN_ROOM');
  assert.equal(residents.reconcile('npc_1').code, 'IN_ROOM');
});

test('WP-20G execution: storm shelter vs warm meal, blocked path recovery on spatial revision, witness observe before consume, guard report, and one-hop social relay', t => {
  const pop = new LivingPopulationRegistry({ worldId: WORLD_ID, worldSeed: 'T20J-REL-SEED' });
  const graph = pop.ensureSettlementPopulated('village_morningstar_millbrook');
  const kinEdge = graph.relations.find(e => e.active && (e.kind === 'spouse' || e.kind === 'parent_child'));
  assert.ok(kinEdge);
  const aReg = pop.getActor(kinEdge.fromActorId);
  const bReg = pop.getActor(kinEdge.toActorId);
  const aEdges = new Set(pop.getSocialEdgesForActor(aReg.actorId).flatMap(e => [e.fromActorId, e.toActorId]));
  const strangerReg = graph.residents.find(r => r.actorId !== aReg.actorId && r.actorId !== bReg.actorId && !aEdges.has(r.actorId));
  assert.ok(strangerReg);

  let doorOpen = false;
  const spatial = { revision: 1, check: () => ({ ok: true, visible: true, revision: spatial.revision }) };
  const inspectMap = new Map();
  const anchors = [
    { id: 'stall_a', pos: { x: 0, y: 0, z: 0 }, domainId: 0, floorId: 0 },
    { id: 'shelter_awning', pos: { x: 8, y: 0, z: 0 }, domainId: 0, floorId: 0, sheltered: true },
  ];
  const { game, residents } = makeHarness(t, {
    registry: pop,
    worldPorts: { spatial },
    residentPorts: {
      anchors,
      inspectActor: id => inspectMap.get(id) ?? null,
      schedules: {
        getResidentSchedule: () => ({ locationSlotId: 'stall_a', isWorking: true, availableForInteraction: true }),
      },
    },
  });
  game.navGrid = {
    findPath(from, to) {
      if (!doorOpen) return null;
      return [{ ...from }, { ...to }];
    },
  };

  const sceneA = makeEntity('scene_a', { residentId: aReg.actorId, name: aReg.nameZh, x: 0, z: 0, stats: { courage: 0.6 } });
  const sceneB = makeEntity('scene_b', { residentId: bReg.actorId, name: bReg.nameZh, x: 0, z: 2, floorId: 1, stats: { courage: 0.6 } });
  const sceneStranger = makeEntity('scene_stranger', { residentId: strangerReg.actorId, name: strangerReg.nameZh, x: 1, z: 1, floorId: 1 });
  const sceneWarm = makeEntity('scene_warm', { name: '暖食摊主', x: 0, z: 0.2 });
  const sceneGuard = makeEntity('scene_guard', { name: '巡卫', isGuard: true, factionId: aReg.polityId, x: 22, z: 0 });
  game.worldEntities.push(sceneA, sceneB, sceneStranger, sceneWarm, sceneGuard);

  // Cold stallkeeper moves to shelter during rain; warm-meal stallkeeper stays on stall (no double-application).
  const keyA = subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'scene_a' });
  const keyWarm = subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'scene_warm' });
  inspectMap.set('scene_a', {
    subject: { key: keyA, kind: 'actor', tags: ['diurnal'], values: { coldExposure: 0.8, intelligence: 10 } },
    environment: { rain01: 0.8 },
  });
  inspectMap.set('scene_warm', {
    subject: { key: keyWarm, kind: 'actor', tags: ['diurnal'], values: { coldExposure: 0.2, intelligence: 10 } },
    environment: { rain01: 0.1 },
  });

  // Door closed -> blocked path, never silent arrival.
  residents.step(makeFrame(1, { weather: 'rain', revision: 1 }));
  assert.equal(residents.getActionFeedback('scene_a').phase, 'blocked');
  assert.equal(residents.getActionFeedback('scene_a').code, 'PATH_BLOCKED');
  assert.equal(sceneA.animState, 'idle');
  assert.equal(residents.getActionFeedback('scene_warm').goal, 'routine');

  // Door opens and spatial revision bumps -> block clears and scene_a starts moving to shelter.
  doorOpen = true;
  spatial.revision = 2;
  residents.step(makeFrame(2, { weather: 'rain', secOffset: 5, revision: 2 }));
  assert.equal(residents.getActionFeedback('scene_a').phase, 'move');
  assert.equal(residents.getActionFeedback('scene_a').goal, 'shelter');
  assert.equal(sceneA.animState, 'walk');
  assert.equal(residents.scene.getMoveWriter('scene_a', 2), 'resident_interactions');
  assert.equal(residents.scene.claimMoveWriter('scene_a', 2, 'legacy_director'), false);

  // Verify social edge mapping translates population IDs to scene IDs and ignores unbound peers.
  const edges = residents._registryAdapter.getSocialEdgesForActor('scene_a');
  assert.ok(edges.some(e => (e.fromActorId === 'scene_a' && e.toActorId === 'scene_b')
    || (e.fromActorId === 'scene_b' && e.toActorId === 'scene_a')));
  assert.ok(edges.every(e => residents.scene.isManaged(e.fromActorId) && residents.scene.isManaged(e.toActorId)));

  // Clear rain; incident occurs in front of scene_a (scene_b is on floor 1, cannot witness).
  inspectMap.clear();
  const victimId = createActorId({ deterministicSeed: 'wp20j-victim' });
  const thiefId = createActorId({ deterministicSeed: 'wp20j-thief' });
  const callOrder = [];
  const origObserve = residents.witness.observe.bind(residents.witness);
  const origConsume = residents.brain.consume.bind(residents.brain);
  residents.witness.observe = (...args) => { callOrder.push('observe'); return origObserve(...args); };
  residents.brain.consume = (...args) => { callOrder.push('consume'); return origConsume(...args); };

  const inc = residents.observeIncident({
    eventId: 'evt_theft_j1',
    type: 'item.theft',
    actorId: thiefId,
    payload: { victimId, sourceId: thiefId, factionId: aReg.polityId, origin: { x: 0.5, y: 0, z: 0 }, domainId: 0, floorId: 0 },
  });
  residents.witness.observe = origObserve;
  residents.brain.consume = origConsume;
  assert.equal(inc.ok, true);
  assert.deepEqual(callOrder.slice(0, 2), ['observe', 'consume']);
  const obs = residents.witness.getObservation('evt_theft_j1');
  assert.ok(obs.witnessIds.includes('scene_a'));
  assert.equal(obs.witnessIds.includes('scene_b'), false);
  assert.equal(obs.reasons.find(r => r.actorId === 'scene_b').reason, 'floor_mismatch');
  assert.ok(obs.reportId);

  // Step plans scene_a to approach guard; arrive at guard -> files report once and clears interrupt.
  residents.step(makeFrame(3, { weather: 'clear', secOffset: 10, revision: 3 }));
  assert.equal(sceneA.routine.execution.goal, 'report');
  assert.equal(sceneA.routine.anchorId, 'guard:scene_guard');
  sceneA.mesh.position = { x: 22, y: 0, z: 0 };
  residents.step(makeFrame(4, { weather: 'clear', secOffset: 15, revision: 4 }));
  assert.equal(residents.bounties.get(aReg.polityId), 1);
  assert.equal(residents.reports.size, 0);
  assert.equal(residents.brain.getInterrupt('scene_a'), null);

  // Move scene_b and scene_stranger to floor 0 next to scene_a -> only kin receives one-hop relay; stranger stays NEUTRAL.
  sceneB.floorId = 0;
  sceneB.mesh.position = { x: 22.5, y: 0, z: 0 };
  sceneStranger.floorId = 0;
  sceneStranger.mesh.position = { x: 22.8, y: 0, z: 0.5 };
  residents.step(makeFrame(5, { weather: 'clear', secOffset: 20, revision: 5 }));
  assert.equal(residents.brain.get('scene_b').stance, 'WARY');
  assert.equal(residents.brain.get('scene_stranger').stance, 'NEUTRAL');
  assert.equal(residents.bounties.get(aReg.polityId), 1);

  // Sound-only observation yields investigate clue without offender identity or stance escalation.
  const snd = residents.observeSound({
    eventId: 'snd_j1',
    type: 'npc.sound',
    actorId: 'hidden_culprit',
    payload: { origin: { x: 23.0, y: 0, z: 1.0 }, domainId: 0, floorId: 0, sourceId: 'hidden_culprit' },
  });
  assert.equal(snd.ok, true);
  assert.equal(residents.brain.getInterrupt('scene_stranger').kind, 'investigate');
  assert.equal(residents.brain.getInterrupt('scene_stranger').targetId, null);
  assert.equal(residents.brain.get('scene_stranger').stance, 'NEUTRAL');

  // Guest / unverified incidents are rejected.
  assert.equal(residents.observeIncident({ eventId: 'bad_g', type: 'npc.assaulted', authority: 'guest', payload: { npcId: 'scene_a' } }).code, 'GUEST_AUTHORITY');
  assert.equal(residents.observeIncident({ eventId: 'bad_v', type: 'npc.assaulted', verified: false, payload: { npcId: 'scene_a' } }).code, 'UNVERIFIED_EVENT');
});

test('combat outcomes (knockout/recovery, retreat, defeat), reconciliation, dialogue-only succession, and save/restore round-trip', t => {
  const { game, hero, residents, economyLedger, inventoryService, hud } = makeHarness(t);
  const { runtime, blueprint } = makeQuestHarness(game, { castName: '老掌柜' });

  const elder = makeEntity('elder', {
    name: '老掌柜', factionId: 'town', inventoryId: 'inv_elder', x: 1.2,
    authored: { essentialPolicy: 'SUCCESSOR', successorId: 'kin' },
  });
  const kin = makeEntity('kin', { name: '侄女', factionId: 'town', inventoryId: 'inv_kin', x: 2.0 });
  const rival = makeEntity('rival', {
    name: '护卫', factionId: 'town', x: 1.8, essentialPolicy: 'KNOCKOUT_ONLY',
  });
  const witnessGuard = makeEntity('far_guard', { name: '远卫', factionId: 'town', isGuard: true, x: 40 });
  const bystander = makeEntity('bystander', { name: '街坊', factionId: 'town', x: 1.5 });
  game.worldEntities.push(elder, kin, rival, witnessGuard, bystander);
  inventoryService.addItems('inv_elder', [{ id: 'heirloom', name: '旧契', quantity: 1 }]);
  setLedgerCp(economyLedger, 'inv_elder', 500);
  setLedgerCp(economyLedger, 'inv_kin', 0);

  runtime.bindCastActor('vendor', {
    actorId: 'elder',
    entity: elder,
    reuseEntity: true,
    authored: { essentialPolicy: 'SUCCESSOR', successorId: 'kin', recruitable: false },
  });
  runtime.binder.activate(blueprint, 'inst_succ', {
    hour: 10, regionId: 'capital_morningstar_dawncrest', timeOfDay: 'day', weather: 'clear',
    position: hero.position, waterY: -5, hub: null, privateWorld: false, recentBehaviors: [],
    worldState: {}, skills: {}, items: {}, itemTags: [],
  });
  residents.step(makeFrame(1, { revision: 1 }));

  // Attack rival -> combat enters -> retreat keeps rival hostile and returns entity to npc kind.
  assert.equal(residents.act('rival', 'fight').ok, true);
  assert.equal(rival.kind, 'enemy');
  game.combatService.endEncounter?.();
  game.combat.inCombat = false;
  const retreat = residents.resolveCombatOutcome({ outcome: 'retreat', npcIds: ['rival'] });
  assert.equal(retreat.ok, true);
  assert.equal(rival.kind, 'npc');
  assert.equal(residents.brain.get('rival').stance, 'HOSTILE');
  assert.equal(residents.act('rival', 'talk').code, 'HOSTILE');

  // Reconcile restores NEUTRAL and closes unfiled report (bounty stays 0 because far_guard was never reached).
  const rec = residents.reconcile('rival', { actorIds: ['bystander', 'elder', 'kin'], closeCase: true });
  assert.equal(rec.ok, true);
  assert.equal(residents.brain.get('rival').stance, 'NEUTRAL');
  assert.equal(residents.reports.size, 0);
  assert.equal(residents.bounties.size, 0);

  // Player defeat keeps rival alive and hostile while returning entity to npc kind.
  assert.equal(residents.act('rival', 'fight').ok, true);
  game.combat.inCombat = false;
  const defeat = residents.resolveCombatOutcome({ outcome: 'defeat', npcIds: ['rival'] });
  assert.equal(defeat.ok, true);
  assert.equal(rival.kind, 'npc');
  assert.equal(residents.brain.get('rival').stance, 'HOSTILE');
  assert.equal(residents.reconcile('rival', { actorIds: ['bystander', 'elder', 'kin'], closeCase: true }).ok, true);
  assert.equal(residents.brain.get('rival').stance, 'NEUTRAL');

  // Knockout-only defeat keeps identity down, recover wakes hostile, reconcile restores service.
  assert.equal(residents.act('rival', 'fight').ok, true);
  game.combat.inCombat = false;
  const ko = residents.resolveCombatOutcome({ outcome: 'victory', npcIds: ['rival'] });
  assert.equal(ko.results[0].status, 'down');
  assert.equal(rival.removed, false);
  assert.equal(rival.animState, 'dead');
  assert.equal(residents.act('rival', 'talk').code, 'UNAVAILABLE');
  assert.equal(residents.recover('rival').ok, true);
  assert.equal(rival.animState, 'idle');
  assert.equal(residents.act('rival', 'talk').code, 'HOSTILE');
  assert.equal(residents.reconcile('rival', { actorIds: ['bystander', 'elder', 'kin'], closeCase: true }).ok, true);
  assert.equal(residents.brain.get('rival').stance, 'NEUTRAL');

  // Successor defeat authorizes ONLY quest dialogue on kin; inventory, ledger, hostility stay isolated.
  assert.equal(residents.act('elder', 'fight').ok, true);
  game.combat.inCombat = false;
  const defElder = residents.resolveCombatOutcome({ outcome: 'victory', npcIds: ['elder'] });
  assert.equal(defElder.results[0].status, 'replaced');
  assert.equal(defElder.results[0].successor.successorId, 'kin');
  assert.equal(defElder.results[0].successor.authorized, true);
  assert.equal(elder.removed, true);
  assert.equal(inventoryService.getItemCount('inv_kin', 'heirloom'), 0);
  assert.equal(inventoryService.getItemCount('inv_elder', 'heirloom'), 1);
  assert.equal(economyLedger.getBalanceCp('inv_kin'), 0);
  assert.equal(game.party.some(u => u.id === 'kin'), false);
  // Old speaker rejected; authorized successor completes quest after reconciling bystander anger.
  assert.equal(runtime.binder.open({ hour: 10, position: hero.position, skills: {}, items: {}, itemTags: [] }, { actorId: 'elder' }), null);
  residents.reconcile('kin', { closeCase: true });
  assert.equal(residents.scene.get('kin').questBinding.authorizedActorId, 'kin');
  assert.equal(residents.act('kin', 'talk', { quest: true }).ok, true);
  assert.ok(hud.view.choices.some(c => c.label.includes('现在就签收')));

  // Save/restore round-trip preserves state and clears ephemeral quotes; corrupt save restores atomically.
  const snap = JSON.parse(JSON.stringify(residents.serialize()));
  const beforeBytes = JSON.stringify(snap);
  assert.throws(() => residents.restore({ ...snap, brain: { schemaVersion: 99, data: {} } }));
  assert.equal(JSON.stringify(residents.serialize()), beforeBytes);
  residents.restore(snap);
  assert.equal(JSON.stringify(residents.serialize()), beforeBytes);
  assert.equal(residents._quotes.size, 0);
});

test('WP-20J2: tickSeedQuests and createSeedRuntime forward resolveActorBinding without guessing by appearance', t => {
  const { game, hero, residents } = makeHarness(t);
  const { blueprint, passportId } = makeQuestHarness(game, { castName: '林嫂' });
  const pop = new LivingPopulationRegistry({ worldId: WORLD_ID, worldSeed: 'T20J2-BIND-SEED' });
  const regActor = pop.ensureSettlementPopulated('village_morningstar_millbrook').residents[0];
  game.livingPopulationRegistry = pop;

  const stall = makeEntity('npc_stall_real', { name: '林嫂', residentId: regActor.actorId, x: 1.5 });
  const lookalike = makeEntity('npc_stall_clone', { name: '林嫂', x: 2.0 });
  game.worldEntities.push(stall, lookalike);
  residents.index();

  const seenRequests = [];
  const bindingChanges = [];
  game.worldPorts.resolveActorBinding = req => {
    seenRequests.push(req);
    if (req.questId === blueprint.id && req.castActor.id === 'vendor') {
      return {
        actorId: 'npc_stall_real',
        residentId: regActor.actorId,
        entity: stall,
        reuseEntity: true,
      };
    }
    return null;
  };
  game.worldPorts.onBindingChange = binding => bindingChanges.push(binding);

  // Dispose harness runtime so tickSeedQuests constructs a fresh runtime at SeedQuestRuntimeAdapter:443.
  // Keep rarity multiplier at 0 during the tick so we activate the blueprint explicitly below.
  game.seedQuestRarityConfig = { triggerMultiplier: 0 };
  game.seedQuestRuntime.dispose();
  game.seedQuestRuntime = null;
  game.seedQuestElapsed = 1;
  tickSeedQuests(game, 1, hero, false);
  assert.ok(game.seedQuestRuntime);
  assert.equal(game.seedQuestRuntime.binder.resolveActorBinding, game.worldPorts.resolveActorBinding);

  const ctx = {
    hour: 10, regionId: 'capital_morningstar_dawncrest', timeOfDay: 'day', weather: 'clear',
    position: hero.position, waterY: -5, hub: null, privateWorld: false, recentBehaviors: [],
    worldState: {}, skills: {}, items: {}, itemTags: [],
  };
  const actRes = game.seedQuestRuntime.binder.activate(blueprint, 'inst_port_bind', ctx);
  assert.equal(actRes.ok, true);
  assert.equal(seenRequests.length, 1);
  assert.equal(seenRequests[0].castActor.id, 'vendor');
  assert.equal(game.worldEntities.length, 2);
  const present = game.seedQuestRuntime.getPresentBinding();
  assert.equal(present.explicitlyBound, true);
  assert.equal(present.reusedEntity, true);
  assert.equal(present.actorId, 'npc_stall_real');
  assert.equal(present.residentId, regActor.actorId);
  assert.equal(bindingChanges.length >= 1 && bindingChanges.at(-1).actorId === 'npc_stall_real', true);
  residents.index();
  assert.equal(residents.scene.getByQuestInstance('inst_port_bind').actorId, 'npc_stall_real');
  assert.equal(residents.scene.get('npc_stall_clone').questBinding, null);

  // Explicit options.resolveActorBinding: null opts out and leaves lookalike unbound (no appearance inference).
  const { game: game2 } = makeHarness(t);
  const { blueprint: bp2, passportId: pid2 } = makeQuestHarness(game2, { castName: '林嫂' });
  game2.worldEntities.push(makeEntity('npc_stall_real', { name: '林嫂', x: 1.5 }), makeEntity('npc_stall_clone', { name: '林嫂', x: 2.0 }));
  game2.worldPorts.resolveActorBinding = game.worldPorts.resolveActorBinding;
  game2.seedQuestRuntime.dispose();
  const optOut = createSeedRuntime(game2, pid2, { blueprints: [bp2], resolveActorBinding: null });
  t.after(() => optOut.dispose());
  assert.equal(optOut.binder.resolveActorBinding, undefined);
  assert.equal(optOut.binder.activate(bp2, 'inst_no_bind', ctx).ok, true);
  assert.equal(optOut.getPresentBinding().explicitlyBound, false);
  assert.equal(optOut.getPresentBinding().reusedEntity, false);
  assert.notEqual(optOut.getPresentBinding().actorId, 'npc_stall_real');
  assert.notEqual(optOut.getPresentBinding().actorId, 'npc_stall_clone');
});

test('WP-20J2: seed.residents off or omitted preserves legacy ResidentInteractions control path equivalence', t => {
  const runMode = (seedOpt, withT20Ports) => {
    let inspectCalls = 0;
    let bindingInspectCalls = 0;
    let scheduleCalls = 0;
    const findPathArgs = [];
    const anchors = [
      { id: 'stall_a', pos: { x: 0, y: 0, z: 0 }, domainId: 0, floorId: 0 },
      { id: 'shelter_a', pos: { x: 8, y: 0, z: 0 }, domainId: 0, floorId: 0, sheltered: true },
    ];
    const extraPorts = withT20Ports ? {
      anchors,
      stepBudget: { maxPathsPerStep: 0, maxPathNodes: 180, maxDepth: 5, maxNodes: 48 },
      inspectActor: id => {
        inspectCalls += 1;
        return {
          subject: { key: subjectKey({ worldId: WORLD_ID, kind: 'actor', id }), kind: 'actor', tags: ['diurnal'], values: { coldExposure: 0.9 } },
          environment: { rain01: 0.9 },
        };
      },
      schedules: {
        getResidentSchedule: () => {
          scheduleCalls += 1;
          return { locationSlotId: 'stall_a', isWorking: true, availableForInteraction: true };
        },
      },
    } : {};
    const { game, residents } = makeHarness(t, {
      seed: seedOpt,
      registry: {
        worldId: WORLD_ID,
        getActor: id => (id === 'reg_npc_a' ? {
          actorId: 'reg_npc_a',
          currentSchedule: { locationSlotId: 'legacy_home', isWorking: false, availableForInteraction: true },
        } : null),
      },
      worldPorts: {
        visible: () => true,
        ...(seedOpt !== null ? { seed: seedOpt } : {}),
        planner: {
          contextFor: () => ({
            anchors: [{ id: 'legacy_home', pos: { x: 4, y: 0, z: 0 } }],
            domainId: 0,
            floorId: 0,
            includeExecution: true,
          }),
        },
      },
      residentPorts: extraPorts,
    });
    game.worldBinding = {
      inspectActor: () => {
        bindingInspectCalls += 1;
        return { subject: { key: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'npc_a' }), kind: 'actor', tags: [], values: { coldExposure: 0.9 } } };
      },
    };
    game.navGrid = {
      findPath(from, to, opts) {
        findPathArgs.push({ from: { ...from }, to: { ...to }, opts });
        return [{ ...from }, { ...to }];
      },
    };
    const npc = makeEntity('npc_a', {
      name: '旧控制摊主',
      residentId: 'reg_npc_a',
      x: 0,
      animState: 'custom_pose',
    });
    game.worldEntities.push(npc);
    residents.step(makeFrame(1, { weather: 'rain', revision: 1 }));
    return {
      routine: npc.routine,
      animState: npc.animState,
      lastActionFeedback: npc.lastActionFeedback,
      feedback: residents.getActionFeedback('npc_a'),
      moveWriter: residents.scene.getMoveWriter('npc_a', 1),
      hasPath: game.activePaths.has('npc_a'),
      findPathArgs,
      inspectCalls,
      bindingInspectCalls,
      scheduleCalls,
      stats: residents.brain.getStepStats(),
    };
  };

  const baseline = runMode(null, false);
  const offFalse = runMode({ residents: false }, true);
  const offOmitted = runMode(null, true);
  const enabled = runMode({ residents: true }, true);

  for (const off of [baseline, offFalse, offOmitted]) {
    assert.equal(off.inspectCalls, 0);
    assert.equal(off.bindingInspectCalls, 0);
    assert.equal(off.scheduleCalls, 0);
    assert.equal(Object.prototype.hasOwnProperty.call(off.routine, 'execution'), false);
    assert.equal(off.lastActionFeedback, undefined);
    assert.equal(off.feedback, null);
    assert.equal(off.moveWriter, null);
    assert.equal(off.animState, 'custom_pose');
    assert.equal(off.hasPath, true);
    assert.deepEqual(off.findPathArgs[0].opts, { maxNodes: 180 });
    assert.equal(off.stats.maxPathsPerStep, null);
    assert.equal(off.stats.deferred, 0);
  }
  assert.deepEqual(offFalse, baseline);
  assert.deepEqual(offOmitted, baseline);

  // Enabled mode runs the Turn 20 execution chain and respects stepBudget deferral.
  assert.ok(enabled.inspectCalls >= 1);
  assert.ok(enabled.scheduleCalls >= 1);
  assert.ok(enabled.routine.execution);
  assert.equal(enabled.routine.execution.goal, 'shelter');
  assert.equal(enabled.feedback.phase, 'deferred');
  assert.equal(enabled.stats.maxPathsPerStep, 0);
  assert.equal(enabled.stats.deferred, 1);
});

test('WP-20J2: ResidentInteractions forwards chooseIntent trace hook without changing decisions', t => {
  for (const residentsFlag of [true, false]) {
    const run = traced => {
      const trace = traced ? createCausalTrace({ limit: 32, worldId: WORLD_ID }) : null;
      if (trace) t.after(() => trace.dispose());
      const wrappedDecide = traced ? trace.wrapDecide(decideNpc, { mode: 'npc' }) : decideNpc;
      if (traced) {
        Object.defineProperty(wrappedDecide, 'wrappedTarget', {
          value: decideNpc, writable: false, enumerable: false, configurable: false,
        });
      }
      const { game, residents } = makeHarness(t, {
        seed: { residents: residentsFlag, trace: traced },
        worldPorts: {
          visible: () => true,
          seed: { residents: residentsFlag, trace: traced },
          ...(traced ? { chooseIntent: trace.wrapDecide(chooseIntent) } : {}),
          planner: {
            decideNpc: wrappedDecide,
            contextFor: () => ({
              trade: true,
              anchors: [{ id: 'stall_1', pos: { x: 3, y: 0, z: 0 }, domainId: 0, floorId: 0 }],
            }),
          },
        },
        residentPorts: {
          anchors: [{ id: 'stall_1', pos: { x: 3, y: 0, z: 0 }, domainId: 0, floorId: 0 }],
          schedules: { getResidentSchedule: () => ({ locationSlotId: 'stall_1', isWorking: true, availableForInteraction: true }) },
        },
      });
      const npc = makeEntity('vendor_t', {
        name: '观察摊主',
        x: 0,
        professionId: 'merchant',
        preferences: { temperamentTag: 'warm_outspoken' },
        stats: { courage: 0.6, intelligence: 12 },
      });
      game.worldEntities.push(npc);
      residents.step(makeFrame(1, { revision: 1 }));
      return {
        routine: npc.routine,
        animState: npc.animState,
        feedback: residents.getActionFeedback('vendor_t'),
        snapshot: residents.serialize(),
        entries: trace ? trace.snapshot().entries : [],
      };
    };
    const plain = run(false);
    const observed = run(true);
    assert.deepEqual(observed.routine, plain.routine);
    assert.equal(observed.animState, plain.animState);
    assert.deepEqual(observed.feedback, plain.feedback);
    assert.deepEqual(observed.snapshot, plain.snapshot);
    assert.ok(observed.entries.some(e => e.kind === 'decision' && e.verification === 'recompute'));
  }
});

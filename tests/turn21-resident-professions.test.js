import test from 'node:test';
import assert from 'node:assert/strict';

import * as ResidentProfessionsModule from '../src/domain/professions/ResidentProfessions.js';
import { createResidentProfessions } from '../src/domain/professions/ResidentProfessions.js';
import { professionCatalog } from '../src/domain/professions/ProfessionCatalog.js';
import { decisionSelf } from '../src/ai/ActorDisposition.js';
import { ResidentInteractions } from '../src/app/ResidentInteractions.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { EconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import { TransactionCoordinator } from '../src/domain/economy/TransactionCoordinator.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { CRAFT_PROFESSIONS_CATALOG } from '../src/domain/population/HouseholdGraphGenerator.js';
import { LivingPopulationRegistry } from '../src/domain/population/LivingPopulationRegistry.js';
import { readFrame, subjectKey } from '../src/domain/world/WorldContext.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { createWorldId } from '../src/core/IdentityIds.js';
import { RaidRuntime } from '../src/party/raid/RaidRuntime.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import {
  HiddenAffinityEngine,
  NPC_LIFE_OCCUPATION_CATALOG,
  NPC_LIFE_OCCUPATION_IDS,
  NpcDailyLifeRoutineDirector,
  NpcLifePersona,
} from '../src/systems/HiddenAffinityAndNpcLifeAI.js';
import {
  GUILD_BROKER_STAFF_POOL,
  INVITABLE_ACQUAINTANCE_NPCS_CATALOG,
  LEASABLE_PREMISES_CATALOG,
  LeasablePremisesAndShopkeepingManager3D,
  PREMISES_STAFF_ROLES_LIST,
  V19_SPECIALIST_STAFF_ROLES_CATALOG,
} from '../src/systems/LeasablePremisesAndShopkeeping3D.js';

const WORLD_ID = createWorldId({ deterministicSeed: 'turn21-wp21s-world-a' });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 'turn21-wp21s-world-b' });

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_DOT_RE = /\s\u00b7|\u00b7\s/;

function assertNoNumericFields(value, path = 'root', seen = new Set()) {
  if (value === null || value === undefined) return;
  if (typeof value === 'number') {
    assert.fail(`Unexpected numeric field at ${path}: ${value}`);
  }
  if (typeof value === 'string') {
    assert.equal(/\d+(?:\.\d+)?%/.test(value), false, `Percentage leak at ${path}: ${value}`);
    assert.equal(EMOJI_RE.test(value), false, `Emoji leak at ${path}: ${value}`);
    assert.equal(SPACED_DOT_RE.test(value), false, `Spaced middle-dot leak at ${path}: ${value}`);
    return;
  }
  if (typeof value !== 'object') return;
  if (seen.has(value)) return;
  seen.add(value);
  for (const key of Object.keys(value)) {
    assertNoNumericFields(value[key], `${path}.${key}`, seen);
  }
}

function makeFrame(tick, { day = 1, hour = 10, minute = 0, weather = 'clear', revision = tick, worldId = WORLD_ID } = {}) {
  const gameSeconds = day * 86400 + hour * 3600 + minute * 60;
  const secondOfDay = (hour * 3600 + minute * 60) % 86400;
  const phase = hour >= 22 || hour < 5 ? 'night' : hour < 7 ? 'dawn' : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'dusk';
  return {
    tick,
    simMs: tick * 50,
    dtMs: 50,
    gameSeconds,
    gameSec: gameSeconds,
    revision,
    weather,
    worldId,
    date: { day, dayOfSeason: day, season: 'spring', year: 1, hour, minute, second: 0, secondOfDay, phase },
    interval: null,
  };
}

function makeEntity(id, opts = {}) {
  const pos = { x: opts.x ?? 1, y: opts.y ?? 0, z: opts.z ?? 0 };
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

function makePopulationWithTailors(worldId = WORLD_ID) {
  const pop = new LivingPopulationRegistry({ worldId, worldSeed: 'WP21S-POP-SEED' });
  const graph = pop.ensureSettlementPopulated('village_morningstar_millbrook');
  pop.advanceWorldClock({
    gameSeconds: 86400 + 10 * 3600,
    dayNumber: 1,
    hourOfDay: 10,
    seasonId: 'spring',
    defaultWeatherId: 'clear',
  });
  return { pop, graph };
}

function makeHarness(t, opts = {}) {
  const worldId = opts.worldId ?? WORLD_ID;
  const hero = createCharacter({
    id: opts.heroId ?? 'hero',
    name: '旅人',
    classId: 'fighter',
    faction: 'party',
    position: { x: 0, y: 0, z: 0 },
    level: 3,
  });
  hero.domainId = opts.heroDomainId ?? SpatialDomainId.OVERWORLD;
  hero.floorId = opts.heroFloorId ?? 0;

  const combatService = new CombatService({ seed: 'wp21s-combat' });
  const economyLedger = new EconomyLedger({ sessionId: 'wp21s' });
  const inventoryService = new InventoryService({ sessionId: 'wp21s', defaultMaxSlots: 20 });
  const transactionCoordinator = new TransactionCoordinator({ economyLedger, inventoryService, sessionId: 'wp21s' });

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
  };
  const interacted = [];
  const openedMarkets = [];
  const worldPorts = opts.worldPorts ?? {
    visible: () => true,
    seed: opts.seed ?? { residents: true, growth: { version: 1, professions: true } },
    ...(opts.growthPorts ? { growthPorts: opts.growthPorts } : null),
  };

  const game = {
    activeWorldId: worldId,
    seed: 'wp21s-seed',
    party: [hero],
    worldEntities: [],
    combatService,
    combat: combatService.engine,
    economyLedger,
    inventoryService,
    transactionCoordinator,
    hud,
    worldPorts,
    activePaths: new Map(),
    spatialWorld: { revision: 1 },
    livingPopulationRegistry: opts.registry ?? null,
    npcLifeDirector: opts.npcLifeDirector ?? null,
    premisesManager: opts.premisesManager ?? null,
    seedSession: opts.seedSession ?? null,
    multiplayerRuntime: opts.multiplayerRuntime ?? null,
    _exitDialogue() { hud.view = null; },
    _interactWithEntityNow(e) { interacted.push(e.id); },
    openRegionalTrade(marketId) { openedMarkets.push(marketId); },
    _startEntityPathFollow() {},
    _rebuildInteractableCache() {},
    _syncHud() {},
    _beginCombatEncounterWithNearby() {},
  };

  const raid = new RaidRuntime('raid:wp21s', hero.id);
  raid.join({ actorId: hero.id, peerId: 'local', role: 'TANK', squadIndex: 0 });
  const residents = new ResidentInteractions(game, raid, { ...worldPorts, ...(opts.residentPorts ?? {}) });

  t.after(() => {
    residents.brain.dispose();
    combatService.dispose();
    transactionCoordinator.dispose();
  });

  return { game, hero, raid, residents, hud, interacted, openedMarkets, economyLedger, inventoryService };
}

function makeStubResident(actorId, professionId, extra = {}) {
  const spec = CRAFT_PROFESSIONS_CATALOG[professionId];
  return Object.freeze({
    actorId,
    settlementId: 'village_morningstar_millbrook',
    regionId: 'morningstar_valley',
    polityId: 'morningstar_crown',
    householdId: `hh_${actorId}`,
    nameZh: extra.nameZh ?? '林青梭',
    roleZh: spec?.labelZh ?? '居民',
    householdRole: 'head',
    raceId: 'human',
    cultureId: 'morningstar_hearth',
    ageBracket: professionId === 'retired_tailor' ? 'elder' : 'adult',
    professionId,
    guildTag: spec?.guildTag ?? 'cloth_and_dye',
    homeSlotId: `slot_home_${actorId}`,
    workplaceSlotId: extra.workplaceSlotId ?? `slot_${spec?.workplaceSlotKind ?? 'work'}_${actorId}`,
    favoriteTavernSlotId: 'slot_tavern_1',
    status: extra.status ?? 'active',
    currentSchedule: Object.freeze({
      actorId,
      status: extra.status ?? 'active',
      phaseId: extra.phaseId ?? 'day_labor',
      locationSlotId: extra.locationSlotId ?? extra.workplaceSlotId ?? `slot_${spec?.workplaceSlotKind ?? 'work'}_${actorId}`,
      locationKind: extra.locationKind ?? 'workplace',
      activityTag: extra.activityTag ?? 'craft_work',
      availableForInteraction: extra.availableForInteraction ?? true,
      isWorking: extra.isWorking ?? true,
    }),
  });
}

function makeRegistryFromActors(actors, worldId = WORLD_ID) {
  const map = new Map(actors.map((a) => [a.actorId, a]));
  return {
    worldId,
    getActor(id) {
      return map.get(id) ?? null;
    },
    getSocialEdgesForActor() {
      return [];
    },
    advanceWorldClock() {},
  };
}

function makeLeasedPremisesManager(premisesIds, options = {}) {
  const manager = new LeasablePremisesAndShopkeepingManager3D({
    worldId: WORLD_ID,
    ...options,
  });
  for (const id of premisesIds) {
    const prem = LEASABLE_PREMISES_CATALOG[id];
    const res = manager.signLeaseAtPremises(
      id,
      {
        actorId: 'player',
        position: { x: prem.worldPos.x + prem.doorLocalPos.x, y: prem.worldPos.y, z: prem.worldPos.z + 1.0 },
        goldGp: 9999,
      },
      { weeksPrepaid: 1 }
    );
    assert.equal(res.ok, true, `Failed to lease ${id}: ${res.reason}`);
  }
  return manager;
}

test('single named export budget, legacy catalogs intact, and ActorDisposition baseline preserved', () => {
  assert.deepEqual(Object.keys(ResidentProfessionsModule), ['createResidentProfessions']);
  assert.equal(Object.keys(CRAFT_PROFESSIONS_CATALOG).length, 18);
  assert.equal(NPC_LIFE_OCCUPATION_IDS.length, 30);
  assert.equal(Object.keys(NPC_LIFE_OCCUPATION_CATALOG).length, 30);
  assert.equal(PREMISES_STAFF_ROLES_LIST.length, 6);
  assert.equal(Object.keys(V19_SPECIALIST_STAFF_ROLES_CATALOG).length, 3);
  assert.ok(GUILD_BROKER_STAFF_POOL.length >= 12);
  assert.ok(INVITABLE_ACQUAINTANCE_NPCS_CATALOG.length >= 6);

  const rp = createResidentProfessions({ worldId: WORLD_ID });
  assert.equal(rp.catalog, professionCatalog);
  for (const id of Object.keys(CRAFT_PROFESSIONS_CATALOG)) {
    assert.deepEqual(rp.resolveSource({ source: 'household', id }), professionCatalog.resolve({ source: 'household', id }));
  }
  for (const id of NPC_LIFE_OCCUPATION_IDS) {
    assert.deepEqual(rp.resolveSource({ source: 'npc_life_occupation', id }), professionCatalog.resolve({ source: 'npc_life_occupation', id }));
  }
  for (const role of PREMISES_STAFF_ROLES_LIST) {
    assert.deepEqual(rp.resolveSource({ source: 'premises_staff_role', id: role.id }), professionCatalog.resolve({ source: 'premises_staff_role', id: role.id }));
  }

  const clock = new WorldClock({ totalGameSeconds: 1000 });
  const dispFrame = readFrame({
    worldId: WORLD_ID,
    authority: 'solo',
    clock,
    tick: 1,
    simMs: 50,
    round: 0,
    paused: false,
  });
  for (const dispId of ['retired_tailor', 'apprentice_tailor', 'tavern_keeper', 'guard', 'merchant']) {
    const entry = rp.resolveSource({ source: 'actor_disposition', id: dispId });
    assert.equal(entry.ok, true);
    assert.equal(entry.kind, 'legacy_only');
    assert.equal(entry.professionId, null);
    assert.equal(entry.qualification.grantsCraftSkill, false);
    assert.equal(entry.qualification.grantsHiringRight, false);
    const self = decisionSelf({
      base: {
        key: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: `disp_${dispId}` }),
        kind: 'actor',
        professionId: dispId,
      },
      frame: dispFrame,
    });
    assert.equal(self.ok, undefined, `decisionSelf rejected ${dispId}: ${self.reason}`);
    assert.equal(typeof self.values.intelligence, 'number');
  }
});

test('reference exemplar: on-duty tailor advises on materials, retired tailor talks fabrics without occupying workshop, impostor fails', (t) => {
  const { pop, graph } = makePopulationWithTailors(WORLD_ID);
  const realActor = graph.residents.find((r) => r.professionId === 'apprentice_tailor')
    ?? makeStubResident('actor_tailor_active', 'apprentice_tailor', { nameZh: '林青梭' });
  const retiredActor = graph.residents.find((r) => r.professionId === 'retired_tailor')
    ?? makeStubResident('actor_tailor_retired', 'retired_tailor', { nameZh: '周老栓' });
  const useStubRegistry = !graph.residents.some((r) => r.professionId === 'apprentice_tailor')
    || !graph.residents.some((r) => r.professionId === 'retired_tailor');
  const registry = useStubRegistry ? makeRegistryFromActors([realActor, retiredActor], WORLD_ID) : pop;

  const { game, hero, residents, hud, interacted, economyLedger, inventoryService } = makeHarness(t, {
    registry,
  });

  const activeEntity = makeEntity('npc_tailor_active', {
    name: realActor.nameZh,
    residentId: realActor.actorId,
    x: 1.0,
  });
  const retiredEntity = makeEntity('npc_tailor_retired', {
    name: retiredActor.nameZh,
    residentId: retiredActor.actorId,
    x: 1.8,
  });
  const sameNameImpostor = makeEntity('npc_tailor_impostor', {
    name: realActor.nameZh,
    x: 2.2,
  });
  const ghostRef = makeEntity('npc_tailor_ghost', {
    name: realActor.nameZh,
    residentId: 'actor_missing_999',
    x: 2.6,
  });
  game.worldEntities.push(activeEntity, retiredEntity, sameNameImpostor, ghostRef);
  residents.step(makeFrame(1, { hour: 10, revision: 1 }));

  // Add duplicate-residentId hijacker after real owner is bound.
  const hijacker = makeEntity('a_hijacker_tailor', {
    name: realActor.nameZh,
    residentId: realActor.actorId,
    x: 2.9,
  });
  game.worldEntities.push(hijacker);
  residents.step(makeFrame(2, { hour: 10, revision: 2 }));

  const activeProf = residents.queryProfession('npc_tailor_active', {
    knownMaterials: ['raw_cloth', 'unknown_hidden_drop'],
    targetWorkplaceKind: 'tailor_workshop',
  });
  assert.equal(activeProf.ok, true);
  assert.equal(activeProf.primaryProfessionId, 'tailoring');
  assert.equal(activeProf.seniority, 'apprentice');
  assert.equal(activeProf.legacyHouseholdProfessionId, 'apprentice_tailor');
  assert.equal(activeProf.onDuty, true);
  assert.equal(activeProf.atWorkplace, true);
  assert.equal(activeProf.canOccupyWorkplace, true);
  assert.equal(activeProf.canOccupyCraftWorkshop, true);
  assert.equal(activeProf.canProvidePostCapability, true);
  assert.equal(activeProf.workplaceFit, true);
  assert.equal(activeProf.adviceMode, 'on_duty_post');
  assert.equal(activeProf.hasVerifiedProgress, false);
  assert.equal(activeProf.experience, null);
  assert.equal(activeProf.rank, null);
  assert.equal(activeProf.progressSource, 'legacy_identity_no_xp');
  assert.ok(activeProf.hints.some((h) => h.id === 'prof_hint:tailoring:material:raw_cloth' && h.lineZh.includes('素布')));
  assert.equal(activeProf.hints.some((h) => h.materialId === 'unknown_hidden_drop'), false);
  assert.ok(activeProf.hints.some((h) => h.kind === 'workplace_fit'));
  for (const h of activeProf.hints) assertNoNumericFields(h);

  // Wrong workshop kind is rejected for active tailor.
  const wrongShop = residents.queryProfession('npc_tailor_active', { targetWorkplaceKind: 'smithy_anvil' });
  assert.equal(wrongShop.ok, true);
  assert.equal(wrongShop.workplaceFit, false);
  assert.equal(wrongShop.canOccupyWorkplace, false);
  assert.equal(wrongShop.postDenialReason, 'workplace_kind_mismatch');

  // Retired tailor: even on a daytime schedule slot, cannot occupy workshop, can talk fabrics.
  const retiredProf = residents.queryProfession('npc_tailor_retired', {
    knownMaterials: ['dyed_linen_bolt'],
    targetWorkplaceKind: 'tailor_workshop',
  });
  assert.equal(retiredProf.ok, true);
  assert.equal(retiredProf.primaryProfessionId, 'tailoring');
  assert.equal(retiredProf.isRetired, true);
  assert.equal(retiredProf.seniority, 'retired');
  assert.equal(retiredProf.legacyHouseholdProfessionId, 'retired_tailor');
  assert.equal(retiredProf.canOccupyWorkplace, false);
  assert.equal(retiredProf.canOccupyCraftWorkshop, false);
  assert.equal(retiredProf.canProvidePostCapability, false);
  assert.equal(retiredProf.postDenialReason, 'retired_cannot_occupy_workplace');
  assert.equal(retiredProf.workplaceFit, false);
  assert.equal(retiredProf.canAdviseCraft, true);
  assert.equal(retiredProf.adviceMode, 'retired_craft_talk');
  assert.ok(retiredProf.hints.some((h) => h.id === 'prof_hint:tailoring:material:dyed_linen_bolt' && h.lineZh.includes('染麻布匹')));
  assert.equal(retiredProf.hints.some((h) => h.kind === 'workplace_fit'), false);
  assert.ok(retiredProf.hints.every((h) => h.occupiesWorkplace === false));

  // Talk path consumes profession hints and never calls legacy fallback or mutates economy/inventory/quotes.
  const ledgerRevBefore = economyLedger.getRevision();
  const invRevBefore = inventoryService.getRevision();
  const talkActive = residents.act('npc_tailor_active', 'talk', {
    commandId: 'talk_active_raw_cloth',
    knownMaterials: ['raw_cloth'],
    optionId: 'prof_hint:tailoring:material:raw_cloth',
  });
  assert.equal(talkActive.ok, true);
  assert.ok(talkActive.value.dialogue.lineZh.includes('素布'));
  assert.ok(Array.isArray(talkActive.professionHints) && talkActive.professionHints.length > 0);
  assert.equal(interacted.length, 0);
  assert.ok(hud.banners.some((b) => b.text.includes('素布')));

  const talkRetired = residents.act('npc_tailor_retired', 'talk', {
    commandId: 'talk_retired_linen',
    knownMaterials: ['dyed_linen_bolt'],
    optionId: 'prof_hint:tailoring:material:dyed_linen_bolt',
  });
  assert.equal(talkRetired.ok, true);
  assert.ok(talkRetired.value.dialogue.lineZh.includes('染麻布匹'));
  assert.ok(talkRetired.value.dialogue.lineZh.includes('不再占工坊'));

  // open() exposes read-only choice and twice-checks floor change before click.
  residents.open();
  const craftChoice = hud.view.choices.find((c) => c.label === '请教裁织工序');
  assert.ok(craftChoice);
  const bannerCountBefore = hud.banners.length;
  hero.floorId = 1;
  craftChoice.onSelect();
  assert.ok(hud.banners.length === bannerCountBefore + 1);
  assert.ok(hud.banners[hud.banners.length - 1].text.includes('楼层'));
  hero.floorId = 0;

  // Same-name impostor, ghost ref, and duplicate-residentId hijacker all fail closed.
  const impProf = residents.queryProfession('npc_tailor_impostor');
  assert.equal(impProf.ok, false);
  assert.equal(impProf.reason, 'missing_resident_binding');
  assert.deepEqual(impProf.hints, []);
  const impTalk = residents.act('npc_tailor_impostor', 'talk', {
    commandId: 'talk_impostor_probe',
    optionId: 'prof_hint:tailoring:overview',
  });
  assert.equal(impTalk.ok, false);
  assert.equal(impTalk.code, 'LOCKED_OPTION');

  const ghostProf = residents.queryProfession('npc_tailor_ghost');
  assert.equal(ghostProf.ok, false);
  assert.equal(ghostProf.reason, 'unbound_resident');

  const hijackProf = residents.queryProfession('a_hijacker_tailor');
  assert.equal(hijackProf.ok, false);
  assert.equal(hijackProf.reason, 'duplicate_resident_binding');
  // Real owner remains bound and unaffected.
  assert.equal(residents.scene.actorIdForResident(realActor.actorId), 'npc_tailor_active');

  // Zero side effects across ledger, inventory, quotes, reports, bounties, and legacy professionId.
  assert.equal(economyLedger.getRevision(), ledgerRevBefore);
  assert.equal(inventoryService.getRevision(), invRevBefore);
  assert.equal(residents.reports.size, 0);
  assert.equal(residents.bounties.size, 0);
  assert.equal(residents.serialize().defs.every(([, d]) => d.professionId !== 'tailoring'), true);
});

test('explicit off, guest, room, cross-floor, and off-duty equivalence plus standalone growth.professions flag', (t) => {
  const onDutyTailor = makeStubResident('actor_t1', 'apprentice_tailor', { isWorking: true });
  const offDutyTailor = makeStubResident('actor_t1', 'apprentice_tailor', {
    isWorking: false,
    phaseId: 'dusk_tavern',
    locationKind: 'tavern',
    locationSlotId: 'slot_tavern_1',
  });
  const sleepingRetired = makeStubResident('actor_r1', 'retired_tailor', {
    isWorking: false,
    phaseId: 'night_rest',
    locationKind: 'home',
    locationSlotId: 'slot_home_actor_r1',
    availableForInteraction: false,
  });

  const runOffCase = (seedOpt, attachPorts) => {
    let portCalls = 0;
    const growthPorts = attachPorts ? {
      readNpcLife: () => { portCalls += 1; return null; },
      readEmployment: () => { portCalls += 1; return null; },
      readKnownMaterials: () => { portCalls += 1; return ['raw_cloth']; },
      professionProgress: { read: () => { portCalls += 1; return null; } },
    } : undefined;
    const { game, residents, hud } = makeHarness(t, {
      registry: makeRegistryFromActors([onDutyTailor], WORLD_ID),
      worldPorts: {
        visible: () => true,
        ...(seedOpt !== undefined ? { seed: seedOpt } : null),
        ...(growthPorts ? { growthPorts } : null),
      },
    });
    game.worldEntities.push(makeEntity('npc_t', { name: '林青梭', residentId: onDutyTailor.actorId, x: 1 }));
    residents.step(makeFrame(1, { hour: 10, revision: 1 }));
    const q = residents.queryProfession('npc_t');
    residents.open();
    const labels = hud.view.choices.map((c) => c.label);
    const talk = residents.act('npc_t', 'talk', { commandId: 'cmd_talk_1' });
    return { q, labels, talk, portCalls, snap: residents.serialize() };
  };

  const baseline = runOffCase({ residents: true }, false);
  const offFalse = runOffCase({ residents: true, growth: { version: 1, professions: false } }, true);
  const offGrowthFalse = runOffCase({ residents: true, growth: false }, true);
  const offOmitted = runOffCase({ residents: true }, true);

  for (const c of [baseline, offFalse, offGrowthFalse, offOmitted]) {
    assert.equal(c.portCalls, 0);
    assert.equal(c.q.ok, false);
    assert.equal(c.q.reason, 'professions_disabled');
    assert.equal(c.q.canProvidePostCapability, false);
    assert.equal(c.q.canOccupyWorkplace, false);
    assert.deepEqual(c.q.hints, []);
    assert.equal(c.labels.some((l) => l.includes('请教')), false);
    assert.equal(Object.hasOwn(c.talk, 'professionHints'), false);
    assert.deepEqual(c.talk.value.dialogue.optionIds, []);
  }
  assert.deepEqual(offFalse.labels, baseline.labels);
  assert.deepEqual(offFalse.talk, baseline.talk);
  assert.deepEqual(offGrowthFalse.labels, baseline.labels);
  assert.deepEqual(offOmitted.labels, baseline.labels);

  // Off-duty tailor with feature ON matches off-case dialogue & open() labels.
  const { game: gOff, residents: rOff, hud: hOff } = makeHarness(t, {
    registry: makeRegistryFromActors([offDutyTailor, sleepingRetired], WORLD_ID),
  });
  gOff.worldEntities.push(
    makeEntity('npc_t', { name: '林青梭', residentId: offDutyTailor.actorId, x: 1 }),
    makeEntity('npc_r', { name: '周老栓', residentId: sleepingRetired.actorId, x: 2 }),
  );
  rOff.step(makeFrame(1, { hour: 20, revision: 1 }));
  const qOffDuty = rOff.queryProfession('npc_t');
  assert.equal(qOffDuty.ok, true);
  assert.equal(qOffDuty.onDuty, false);
  assert.equal(qOffDuty.canProvidePostCapability, false);
  assert.equal(qOffDuty.canOccupyWorkplace, false);
  assert.deepEqual(qOffDuty.hints, []);
  rOff.open();
  assert.deepEqual(hOff.view.choices.map((c) => c.label), baseline.labels);
  const talkOffDuty = rOff.act('npc_t', 'talk', { commandId: 'cmd_talk_1' });
  assert.equal(Object.hasOwn(talkOffDuty, 'professionHints'), false);
  assert.deepEqual(talkOffDuty.value.dialogue.optionIds, []);

  // Sleeping retired tailor gives no craft hints.
  const qSleep = rOff.queryProfession('npc_r');
  assert.equal(qSleep.canAdviseCraft, false);
  assert.deepEqual(qSleep.hints, []);

  // Guest, multiplayer room, cross-floor, cross-domain, and workplace-anchor cross-floor all deny post capability.
  let guestPortCalls = 0;
  const { game: gGate, hero: hGate, residents: rGate } = makeHarness(t, {
    registry: makeRegistryFromActors([onDutyTailor], WORLD_ID),
    growthPorts: {
      readNpcLife: () => { guestPortCalls += 1; return null; },
    },
  });
  const npc = makeEntity('npc_t', { name: '林青梭', residentId: onDutyTailor.actorId, x: 1 });
  gGate.worldEntities.push(npc);
  rGate.step(makeFrame(1, { hour: 10, revision: 1 }));

  gGate.seedSession = { authority: 'guest' };
  const qGuest = rGate.queryProfession('npc_t');
  assert.equal(qGuest.ok, false);
  assert.equal(qGuest.reason, 'guest_authority');
  assert.equal(guestPortCalls, 0);
  gGate.seedSession = null;

  gGate.multiplayerRuntime = { session: { roomId: 'room_1', role: 'host' } };
  const qRoom = rGate.queryProfession('npc_t');
  assert.equal(qRoom.ok, false);
  assert.equal(qRoom.reason, 'in_multiplayer_room');
  gGate.multiplayerRuntime = null;

  hGate.floorId = 1;
  const qFloor = rGate.queryProfession('npc_t');
  assert.equal(qFloor.ok, false);
  assert.equal(qFloor.reason, 'floor_mismatch');
  hGate.floorId = 0;

  hGate.domainId = SpatialDomainId.INTERIOR_INSTANCE;
  const qDomain = rGate.queryProfession('npc_t');
  assert.equal(qDomain.ok, false);
  assert.equal(qDomain.reason, 'domain_mismatch');
  hGate.domainId = SpatialDomainId.OVERWORLD;

  // Workplace anchor on another floor denies workplace occupancy while hero and NPC share floor 0.
  const { game: gWp, residents: rWp } = makeHarness(t, {
    registry: makeRegistryFromActors([onDutyTailor], WORLD_ID),
    residentPorts: {
      anchors: [{ id: onDutyTailor.workplaceSlotId, pos: { x: 1, y: 0, z: 0 }, domainId: 0, floorId: 1 }],
    },
  });
  gWp.worldEntities.push(makeEntity('npc_t', { name: '林青梭', residentId: onDutyTailor.actorId, x: 1 }));
  rWp.step(makeFrame(1, { hour: 10, revision: 1 }));
  const qWpFloor = rWp.queryProfession('npc_t');
  assert.equal(qWpFloor.ok, true);
  assert.equal(qWpFloor.atWorkplace, false);
  assert.equal(qWpFloor.workplaceDenialReason, 'workplace_floor_mismatch');
  assert.equal(qWpFloor.canOccupyWorkplace, false);
  assert.equal(qWpFloor.canProvidePostCapability, false);

  // Standalone seed.growth.professions without seed.residents works.
  const { game: gSolo, residents: rSolo } = makeHarness(t, {
    registry: makeRegistryFromActors([onDutyTailor], WORLD_ID),
    seed: { growth: { version: 1, professions: true } },
  });
  gSolo.worldEntities.push(makeEntity('npc_t', { name: '林青梭', residentId: onDutyTailor.actorId, x: 1, onDuty: true }));
  rSolo.step(makeFrame(1, { hour: 10, revision: 1 }));
  assert.equal(rSolo.queryProfession('npc_t').canProvidePostCapability, true);

  // Handing over shift drops post capability immediately.
  const handover = rSolo.handoverShift('npc_t');
  assert.equal(handover.ok, true);
  const afterHandover = rSolo.queryProfession('npc_t');
  assert.equal(afterHandover.onDuty, false);
  assert.equal(afterHandover.canProvidePostCapability, false);
  assert.deepEqual(afterHandover.hints, []);
});

test('HiddenAffinityAndNpcLifeAI binds legacy occupations explicitly, keeps ambiguous legacy-only, and leaks zero numbers or under-counter stock', (t) => {
  const affinity = new HiddenAffinityEngine({ seed: 'WP21S-AFF' });
  const director = new NpcDailyLifeRoutineDirector({
    worldId: WORLD_ID,
    affinityEngine: affinity,
  });

  const weaver = new NpcLifePersona({
    npcId: 'npc_weaver_1',
    nameZh: '柳青梭',
    occupationId: 'weaver_seamstress',
    residentId: 'actor_weaver_1',
    worldId: WORLD_ID,
  });
  const impostorWeaver = new NpcLifePersona({
    npcId: 'npc_weaver_dup',
    nameZh: '柳青梭',
    occupationId: 'weaver_seamstress',
    residentId: 'actor_weaver_1',
    worldId: WORLD_ID,
  });
  const mender = new NpcLifePersona({
    npcId: 'npc_mender_1',
    nameZh: '老潮生',
    occupationId: 'old_net_mender',
    residentId: 'actor_mender_1',
    worldId: WORLD_ID,
  });
  const landlady = new NpcLifePersona({
    npcId: 'npc_landlady_1',
    nameZh: '苏芸娘',
    occupationId: 'tavern_landlady',
    residentId: 'actor_landlady_1',
    worldId: WORLD_ID,
  });
  const unboundCook = new NpcLifePersona({
    npcId: 'npc_cook_unbound',
    nameZh: '姜暖釜',
    occupationId: 'subterranean_geothermal_cook',
  });

  director.registerNpcPersona(weaver);
  director.registerNpcPersona(impostorWeaver);
  director.registerNpcPersona(mender);
  director.registerNpcPersona(landlady);
  director.registerNpcPersona(unboundCook);

  // Duplicate residentId binding must not hijack original owner; impostor residentId cleared.
  assert.equal(director.getBoundResidentId('npc_weaver_1'), 'actor_weaver_1');
  assert.equal(director.getBoundResidentId('npc_weaver_dup'), null);
  assert.equal(impostorWeaver.residentId, null);
  assert.equal(director.bindResident('npc_weaver_dup', 'actor_weaver_1').reason, 'duplicate_resident_binding');
  assert.equal(director.bindResident('npc_cook_unbound', 'actor_x', { worldId: OTHER_WORLD_ID }).reason, 'cross_world_binding');
  assert.equal(director.bindResident('npc_cook_unbound', ' bad ').reason, 'invalid_id');
  assert.equal(director.queryResidentProfession('柳青梭', { enabled: true }).reason, 'unknown_npc');

  // Place personas at work station via runtime state (no extra clock).
  director._runtimeStates.get('npc_weaver_1').routineStateId = 'working_at_station';
  director._runtimeStates.get('npc_weaver_1').isAsleepInBed = false;
  director._runtimeStates.get('npc_mender_1').routineStateId = 'working_at_station';
  director._runtimeStates.get('npc_mender_1').isAsleepInBed = false;
  director._runtimeStates.get('npc_landlady_1').routineStateId = 'working_at_station';
  director._runtimeStates.get('npc_landlady_1').isAsleepInBed = false;

  // Disabled returns professions_disabled and UI card omits profession when includeProfession !== true.
  const disabledCard = director.getUiSafeNpcInspectionCard('npc_weaver_1');
  assert.equal(Object.hasOwn(disabledCard, 'profession'), false);
  const disabledQ = director.queryResidentProfession('npc_weaver_1');
  assert.equal(disabledQ.ok, false);
  assert.equal(disabledQ.reason, 'professions_disabled');
  assertNoNumericFields(disabledQ);

  // Bound weaver_seamstress resolves to tailoring; zero numeric fields; zero under-counter leak.
  const weaverCard = director.getUiSafeNpcInspectionCard('npc_weaver_1', {
    includeProfession: true,
    professionsEnabled: true,
  });
  assertNoNumericFields(weaverCard);
  assert.equal(weaverCard.occupationId, 'weaver_seamstress');
  assert.equal(weaverCard.profession.ok, true);
  assert.equal(weaverCard.profession.bound, true);
  assert.equal(weaverCard.profession.professionId, 'tailoring');
  assert.equal(weaverCard.profession.canProvidePostCapability, true);
  assert.equal(JSON.stringify(weaverCard.profession).includes('mistweave_lined_travel_cloak'), false);

  // Ambiguous old_net_mender stays legacy-only.
  const menderQ = director.queryResidentProfession('npc_mender_1', { enabled: true });
  assert.equal(menderQ.ok, true);
  assert.equal(menderQ.ambiguous, true);
  assert.equal(menderQ.professionId, null);
  assert.equal(menderQ.displayMode, 'legacy_only');
  assert.equal(menderQ.displayLabelZh, '老补网匠');
  assert.equal(menderQ.grantsCraftSkill, false);
  assert.equal(menderQ.canProvidePostCapability, false);
  assertNoNumericFields(menderQ);

  // tavern_landlady (role_only) does NOT grant cooking.
  const landladyQ = director.queryResidentProfession('npc_landlady_1', { enabled: true });
  assert.equal(landladyQ.ok, true);
  assert.equal(landladyQ.kind, 'role_only');
  assert.equal(landladyQ.professionId, null);
  assert.equal(landladyQ.grantsCraftSkill, false);

  // Unbound cook stays legacy-only with missing_resident_binding.
  const unboundQ = director.queryResidentProfession('npc_cook_unbound', { enabled: true });
  assert.equal(unboundQ.bound, false);
  assert.equal(unboundQ.reason, 'missing_resident_binding');
  assert.equal(unboundQ.grantsCraftSkill, false);

  // Public occupation snapshot feeds directly into ResidentInteractions without leaking under-counter items.
  const occSnap = director.getBoundResidentOccupation('actor_weaver_1', WORLD_ID);
  assert.equal(Object.hasOwn(occSnap, 'underCounterItemId'), false);
  assert.equal(director.getBoundResidentOccupation('actor_weaver_1', OTHER_WORLD_ID), null);

  const { game, residents } = makeHarness(t, { npcLifeDirector: director });
  game.worldEntities.push(makeEntity('scene_weaver', { name: '柳青梭', residentId: 'actor_weaver_1', x: 1 }));
  residents.step(makeFrame(1, { hour: 10, revision: 1 }));
  const prof = residents.queryProfession('scene_weaver', { knownMaterials: ['raw_cloth'] });
  assert.equal(prof.ok, true);
  assert.equal(prof.primaryProfessionId, 'tailoring');
  assert.equal(prof.canProvidePostCapability, true);
  assert.ok(prof.hints.some((h) => h.materialId === 'raw_cloth'));

  // Sleeping weaver cannot provide post capability.
  director._runtimeStates.get('npc_weaver_1').isAsleepInBed = true;
  assert.equal(residents.queryProfession('scene_weaver').canProvidePostCapability, false);
});

test('LeasablePremisesAndShopkeeping3D matches staff posts separately from craft skill, stays read-only, and gates verified hiring', () => {
  const freshManager = new LeasablePremisesAndShopkeepingManager3D({
    worldId: WORLD_ID,
    professionsEnabled: true,
  });
  const premisesId = 'valley_corner_shop';
  const secondPremisesId = 'riverside_hearth_tavern';
  const tavernKeeper = makeStubResident('actor_innkeeper', 'tavern_keeper', { isWorking: true });
  const retiredTailor = makeStubResident('actor_ret', 'retired_tailor', { isWorking: true });
  const grower = makeStubResident('actor_grower', 'vegetable_grower', { isWorking: true });
  const smith = makeStubResident('actor_smith', 'blacksmith', { isWorking: true });

  // Disabled manager returns professions_disabled without constructing builders/directors.
  const disabledManager = new LeasablePremisesAndShopkeepingManager3D({ worldId: WORLD_ID });
  const disRes = disabledManager.evaluateStaffCandidateForPremises(premisesId, 'cook', {
    residentId: 'actor_innkeeper',
    resident: tavernKeeper,
  });
  assert.equal(disRes.ok, false);
  assert.equal(disRes.reason, 'professions_disabled');
  assert.equal(disabledManager.interiorBuilders.size, 0);
  assert.equal(disabledManager.staffDirectors.size, 0);

  // Read-only evaluation on unleased premises creates zero builders/directors/contracts.
  const innAsCook = freshManager.evaluateStaffCandidateForPremises(premisesId, 'cook', {
    residentId: tavernKeeper.actorId,
    resident: tavernKeeper,
  });
  assert.equal(innAsCook.ok, true);
  assert.equal(innAsCook.eligible, false);
  assert.equal(innAsCook.reason, 'missing_required_profession');
  assert.deepEqual(innAsCook.missingProfessions, ['cooking']);
  assert.equal(innAsCook.autoHired, false);
  assert.equal(innAsCook.contractSigned, false);
  assert.equal(innAsCook.grantsCraftSkill, false);
  assert.equal(freshManager.interiorBuilders.size, 0);
  assert.equal(freshManager.staffDirectors.size, 0);
  assert.equal(freshManager.leaseContracts.size, 0);

  // Bound geothermal cook matches cook post when on duty, fails when off duty.
  const cookOnDuty = freshManager.evaluateStaffCandidateForPremises(premisesId, 'cook', {
    residentId: 'actor_geo_cook',
    npcLife: {
      npcId: 'npc_geo_1',
      residentId: 'actor_geo_cook',
      worldId: WORLD_ID,
      occupationId: 'subterranean_geothermal_cook',
      routineStateId: 'working_at_station',
    },
  });
  assert.equal(cookOnDuty.ok, true);
  assert.equal(cookOnDuty.eligible, true);
  assert.deepEqual(cookOnDuty.matchedProfessions, ['cooking']);
  assert.equal(cookOnDuty.grantsCraftSkill, false);

  const cookOffDuty = freshManager.evaluateStaffCandidateForPremises(premisesId, 'cook', {
    residentId: 'actor_geo_cook',
    npcLife: {
      npcId: 'npc_geo_1',
      residentId: 'actor_geo_cook',
      worldId: WORLD_ID,
      occupationId: 'subterranean_geothermal_cook',
      routineStateId: 'evening_tavern_or_campfire_social',
    },
  });
  assert.equal(cookOffDuty.eligible, false);
  assert.equal(cookOffDuty.reason, 'routine_off_duty');

  // Unbound guild broker candidate (no residentId) is rejected.
  const unboundBroker = freshManager.evaluateStaffCandidateForPremises(premisesId, 'cook', {
    candidateId: GUILD_BROKER_STAFF_POOL[2].candidateId,
  });
  assert.equal(unboundBroker.ok, false);
  assert.equal(unboundBroker.eligible, false);

  // Clerk post does not grant craft skill.
  const growerAsClerk = freshManager.evaluateStaffCandidateForPremises(premisesId, 'clerk', {
    residentId: grower.actorId,
    resident: grower,
  });
  assert.equal(growerAsClerk.eligible, true);
  assert.equal(growerAsClerk.grantsCraftSkill, false);

  // Artisan post requires one of smithing/alchemy.
  const smithAsArtisan = freshManager.evaluateStaffCandidateForPremises(premisesId, 'artisan', {
    residentId: smith.actorId,
    resident: smith,
  });
  assert.equal(smithAsArtisan.eligible, true);
  assert.deepEqual(smithAsArtisan.matchedProfessions, ['smithing']);

  const clerkAsArtisan = freshManager.evaluateStaffCandidateForPremises(premisesId, 'artisan', {
    residentId: 'actor_apoth_clerk',
    npcLife: {
      residentId: 'actor_apoth_clerk',
      worldId: WORLD_ID,
      occupationId: 'apothecary_alchemist_clerk',
      routineStateId: 'working_at_station',
    },
  });
  assert.equal(clerkAsArtisan.eligible, false);
  assert.equal(clerkAsArtisan.reason, 'missing_candidate_profession');

  // Ambiguous old_net_mender cannot auto-qualify as artisan.
  const menderAsArtisan = freshManager.evaluateStaffCandidateForPremises(premisesId, 'artisan', {
    residentId: 'actor_mender',
    npcLife: {
      residentId: 'actor_mender',
      worldId: WORLD_ID,
      occupationId: 'old_net_mender',
      routineStateId: 'working_at_station',
    },
  });
  assert.equal(menderAsArtisan.eligible, false);
  assert.equal(menderAsArtisan.reason, 'ambiguous_legacy_occupation');

  // Specialist roles outside the 6-role table return unmapped_staff_role without crashing.
  for (const specRole of Object.keys(V19_SPECIALIST_STAFF_ROLES_CATALOG)) {
    const res = freshManager.evaluateStaffCandidateForPremises(premisesId, specRole, {
      residentId: smith.actorId,
      resident: smith,
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'unmapped_staff_role');
  }

  // Retired tailor cannot fill even clerk post or cook post (even with verified cooking progress).
  const rpWithProgress = createResidentProfessions({
    worldId: WORLD_ID,
    npcProgress: {
      [WORLD_ID]: {
        [retiredTailor.actorId]: [{ professionId: 'cooking', rank: 3, experience: 300 }],
      },
    },
  });
  const retiredCook = rpWithProgress.matchStaffRole({
    roleId: 'cook',
    candidate: { residentId: retiredTailor.actorId, resident: retiredTailor },
  });
  assert.equal(retiredCook.eligible, false);
  assert.equal(retiredCook.reason, 'retired_cannot_occupy_workplace');

  // Verified hiring & invitation on leased premises.
  const leased = makeLeasedPremisesManager([premisesId, secondPremisesId], {
    professionsEnabled: true,
  });
  // Unqualified candidate rejected with zero roster mutation.
  const badHire = leased.hireGuildStaffForPremises(premisesId, 'guild_staff_03_luo_ironwok', {
    verifyProfession: true,
    residentCandidate: { residentId: tavernKeeper.actorId, resident: tavernKeeper },
  });
  assert.equal(badHire.ok, false);
  assert.equal(badHire.reason, 'STAFF_PROFESSION_REJECTED');
  assert.equal(badHire.matchReason, 'missing_required_profession');
  assert.equal(leased.staffDirectors.get(premisesId).staffRoster.size, 0);

  // Unknown candidate with verifyProfession does NOT fall back to index 0.
  const unknownHire = leased.hireGuildStaffForPremises(premisesId, 'nonexistent_candidate', {
    verifyProfession: true,
  });
  assert.equal(unknownHire.ok, false);
  assert.equal(unknownHire.reason, 'UNKNOWN_STAFF_CANDIDATE');

  // Guest rejected.
  const guestHire = leased.hireGuildStaffForPremises(premisesId, 'guild_staff_07_xiao_liu_clerk', {
    verifyProfession: true,
    authority: 'guest',
    residentCandidate: { residentId: grower.actorId, resident: grower },
  });
  assert.equal(guestHire.ok, false);
  assert.equal(guestHire.reason, 'GUEST_AUTHORITY');

  // Qualified clerk hired; residentId persisted and cannot be double-hired in same or second premises.
  const okHire = leased.hireGuildStaffForPremises(premisesId, 'guild_staff_07_xiao_liu_clerk', {
    verifyProfession: true,
    residentCandidate: { residentId: grower.actorId, resident: grower },
  });
  assert.equal(okHire.ok, true);
  assert.equal(okHire.residentId, grower.actorId);
  assert.equal(okHire.roleId, 'clerk');

  // Guest querying an already-hired resident gets guest_authority (does not leak employment).
  const guestEval = leased.evaluateStaffCandidateForPremises(secondPremisesId, 'clerk', {
    residentId: grower.actorId,
    resident: grower,
  }, { authority: 'guest' });
  assert.equal(guestEval.reason, 'guest_authority');

  const dupSame = leased.hireGuildStaffForPremises(premisesId, 'guild_staff_08_ahu_clerk', {
    verifyProfession: true,
    residentCandidate: { residentId: grower.actorId, resident: grower },
  });
  assert.equal(dupSame.ok, false);
  assert.equal(dupSame.reason, 'RESIDENT_ALREADY_HIRED');

  const dupOther = leased.hireGuildStaffForPremises(secondPremisesId, 'guild_staff_08_ahu_clerk', {
    verifyProfession: true,
    residentCandidate: { residentId: grower.actorId, resident: grower },
  });
  assert.equal(dupOther.ok, false);
  assert.equal(dupOther.reason, 'RESIDENT_ALREADY_EMPLOYED_ELSEWHERE');

  // Holding clerk employment alone grants zero craft skills.
  const clerkEmp = leased.findStaffByResidentId(grower.actorId, WORLD_ID);
  assert.equal(clerkEmp.premisesId, premisesId);
  const rp = createResidentProfessions({ worldId: WORLD_ID });
  const empOnly = rp.queryResident({ residentId: grower.actorId, employment: clerkEmp });
  assert.equal(empOnly.ok, true);
  assert.equal(empOnly.hasCraftSkill, false);
  assert.deepEqual(empOnly.qualifiedProfessionIds, []);

  // Invite acquaintance NPC rejected before unlocking specialty if unqualified.
  const badInvite = leased.inviteAcquaintanceNpcToPremises(premisesId, 'npc_martha_hearth_baker', {
    hiddenAffinity: 95,
    verifyProfession: true,
    residentCandidate: { residentId: tavernKeeper.actorId, resident: tavernKeeper },
  });
  assert.equal(badInvite.ok, false);
  assert.equal(badInvite.accepted, false);
  assert.equal(leased.staffDirectors.get(premisesId).unlockedSpecialties.size, 0);

  // Serialize/restore round-trip preserves residentId and worldId on staff record.
  const saved = leased.serializeLeasedPremisesState();
  const restored = new LeasablePremisesAndShopkeepingManager3D({ worldId: WORLD_ID });
  restored.restoreLeasedPremisesState(saved);
  assert.equal(restored.findStaffByResidentId(grower.actorId, WORLD_ID)?.roleId, 'clerk');

  // Legacy hire without verifyProfession preserves original behavior.
  const legacyHire = restored.hireGuildStaffForPremises(secondPremisesId, 'guild_staff_01_qiao_abacus');
  assert.equal(legacyHire.ok, true);
  assert.equal(legacyHire.roleId, 'shopkeeper');

  leased.dispose();
  restored.dispose();
  freshManager.dispose();
  disabledManager.dispose();
});

test('world-scoped NPC progress, no passport writes, private fact filtering, and strict input/getter hygiene', () => {
  const grower = makeStubResident('actor_g1', 'vegetable_grower', { isWorking: true });
  const playerPassport = Object.freeze({ passportId: 'pp_player_1', professionProgress: Object.freeze([]) });

  const progressByWorld = {
    [WORLD_ID]: {
      actor_g1: [{ professionId: 'cooking', rank: 2, experience: 180, masteryFlags: ['hearth_soup'] }],
    },
    [OTHER_WORLD_ID]: {
      actor_g1: [{ professionId: 'smithing', rank: 5, experience: 900 }],
    },
  };
  const rp = createResidentProfessions({
    worldId: WORLD_ID,
    progress: {
      read(subject) {
        assert.equal(subject.kind, 'resident');
        assert.equal(subject.worldId, WORLD_ID);
        return progressByWorld[subject.worldId]?.[subject.residentId] ?? null;
      },
    },
  });

  // With includeProgress: true, only WORLD_ID cooking progress is read (not OTHER_WORLD_ID smithing).
  const withProg = rp.queryResident({
    residentId: 'actor_g1',
    resident: grower,
    includeProgress: true,
  });
  assert.equal(withProg.ok, true);
  assert.equal(withProg.hasVerifiedProgress, true);
  assert.deepEqual(withProg.qualifiedProfessionIds, ['cooking', 'farming']);
  assert.equal(playerPassport.professionProgress.length, 0);

  // Verified world-scoped NPC cooking progress lets grower qualify for cook post.
  const matchCook = rp.matchStaffRole({
    roleId: 'cook',
    candidate: { residentId: 'actor_g1', resident: grower },
  });
  assert.equal(matchCook.eligible, true);
  assert.deepEqual(matchCook.matchedProfessions, ['cooking']);

  // Passing passportId or passport is strictly rejected.
  assert.equal(
    rp.queryResident({ residentId: 'actor_g1', resident: grower, passportId: 'pp_player_1' }).reason,
    'passport_not_allowed'
  );
  assert.equal(
    rp.matchStaffRole({ roleId: 'clerk', candidate: { residentId: 'actor_g1', resident: grower }, passport: playerPassport }).reason,
    'passport_not_allowed'
  );

  // Cross-world progress, async port, and throwing port fail closed.
  const rpCross = createResidentProfessions({
    worldId: WORLD_ID,
    readProgress: () => ({ worldId: OTHER_WORLD_ID, residentId: 'actor_g1', entries: [{ professionId: 'cooking', rank: 2, experience: 50 }] }),
  });
  const qCross = rpCross.queryResident({ residentId: 'actor_g1', resident: grower, includeProgress: true });
  assert.equal(qCross.hasVerifiedProgress, false);
  assert.equal(qCross.progressRejectedReason, 'cross_world_progress');

  const rpAsync = createResidentProfessions({
    worldId: WORLD_ID,
    readProgress: () => Promise.resolve([]),
  });
  assert.equal(
    rpAsync.queryResident({ residentId: 'actor_g1', resident: grower, includeProgress: true }).progressRejectedReason,
    'async_port_rejected'
  );

  const rpThrow = createResidentProfessions({
    worldId: WORLD_ID,
    readProgress: () => { throw new Error('boom'); },
  });
  assert.equal(
    rpThrow.queryResident({ residentId: 'actor_g1', resident: grower, includeProgress: true }).progressRejectedReason,
    'port_failed'
  );

  // Private / L2 / wrong-knownBy facts are stripped from knownFacts.
  const tailor = makeStubResident('actor_t2', 'apprentice_tailor', { isWorking: true });
  const hints = rp.buildDialogueHints({
    residentId: 'actor_t2',
    actorId: 'npc_t2',
    resident: tailor,
    ceiling: 'L1',
    knownMaterials: [],
    knownFacts: [
      { id: 'f_pub', layer: 'L1', materialId: 'raw_cloth', knownBy: ['npc_t2'], lineZh: '公开布料' },
      { id: 'f_priv', layer: 'L1', materialId: 'plant_dye_paste', knownBy: ['npc_t2'], private: true, lineZh: '私密' },
      { id: 'f_l2', layer: 'L2', materialId: 'dyed_linen_bolt', knownBy: ['npc_t2'], lineZh: '二层' },
      { id: 'f_other', layer: 'L1', materialId: 'brass_clasps', knownBy: ['npc_other'], lineZh: '他人' },
    ],
  });
  assert.equal(hints.hints.some((h) => h.materialId === 'raw_cloth'), true);
  assert.equal(hints.hints.some((h) => h.materialId === 'plant_dye_paste'), false);
  assert.equal(hints.hints.some((h) => h.materialId === 'dyed_linen_bolt'), false);
  assert.equal(hints.hints.some((h) => h.materialId === 'brass_clasps'), false);

  // Multi-profession catalog coverage (blacksmith, herbalist, fisher, ferry_boatman).
  const smith = makeStubResident('actor_s1', 'blacksmith', { isWorking: true });
  assert.equal(rp.queryResident({ residentId: 'actor_s1', resident: smith }).primaryProfessionId, 'smithing');
  const boatman = makeStubResident('actor_b1', 'ferry_boatman', { isWorking: true });
  const qBoat = rp.queryResident({ residentId: 'actor_b1', resident: boatman });
  assert.equal(qBoat.hasCraftSkill, false);
  assert.equal(qBoat.primaryProfessionId, null);

  // Strict input, dangerous key, unknown key, whitespace, and non-invoked getter checks.
  assert.equal(rp.queryResident({ residentId: 'actor_g1', name: '林青梭' }).reason, 'unknown_query_key');
  assert.equal(rp.queryResident({ residentId: ' actor_g1 ', resident: grower }).reason, 'missing_resident_binding');
  assert.equal(rp.queryResident({ residentId: 'actor_g1', resident: makeStubResident('actor_other', 'blacksmith') }).reason, 'impostor_resident_mismatch');
  assert.equal(rp.queryResident({ residentId: 'actor_g1', resident: grower, location: { floorId: NaN } }).reason, 'invalid_location');
  assert.equal(rp.queryResident({ residentId: 'actor_g1', resident: grower, location: { floorId: 1.5 } }).reason, 'invalid_location');
  assert.equal(rp.queryResident({ residentId: 'actor_g1', resident: grower, enabled: 'yes' }).reason, 'invalid_enabled_flag');
  const protoObj = JSON.parse('{"__proto__":{"polluted":true},"residentId":"actor_g1"}');
  assert.equal(rp.queryResident(protoObj).reason, 'unknown_query_key');

  let getterTriggered = false;
  const trapped = {};
  Object.defineProperty(trapped, 'residentId', {
    enumerable: true,
    get() {
      getterTriggered = true;
      return 'actor_g1';
    },
  });
  assert.equal(rp.queryResident(trapped).ok, false);
  assert.equal(rp.matchStaffRole({ roleId: 'clerk', candidate: trapped }).ok, false);
  assert.equal(getterTriggered, false);
});

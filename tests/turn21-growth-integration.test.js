import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { CinderCrownSteamApp } from '../src/main.js';
import { createActorId, createWorldId, createProfileId, createPassportId, createInstanceId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { ProductionService } from '../src/domain/economy/ProductionService.js';
import { FishingAndCookingManager, FISHING_STATES, CULINARY_RECIPES } from '../src/systems/FishingAndCookingSystem.js';
import { FarmingAndHusbandrySystem } from '../src/systems/FarmingAndHusbandry3D.js';
import { DiningSessionCoordinator } from '../src/extensions/life/DiningSessionCoordinator.js';
import { installWorldBinding, validateSeedEntry, roomWorldOptions } from '../src/app/WorldSystemBinding.js';
import { captureServices, restoreServices } from '../src/app/SessionServices.js';
import { UnifiedWorldRuntime, tickUnifiedWorld } from '../src/app/UnifiedWorldRuntime.js';
import { createSeedSession } from '../src/app/SeedSession.js';
import { createGrowthRuntime } from '../src/app/GrowthRuntime.js';
import { WildernessStream } from '../src/app/WildernessStream.js';
import { createSettlementTopology } from '../src/world/topology/SettlementTopology.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import { chooseCombatAction } from '../src/ai/CombatChoices.js';
import { combatActor, createEncounterCatalog } from '../src/combat/hybrid/EncounterSkills.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { HostRaidEncounter } from '../src/network/HostRaidEncounter.js';
import { RoomEffects } from '../src/network/routes/RoomEffects.js';
import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { ProfileRosterStore } from '../src/save/ProfileRosterStore.js';
import { RewardGrantService } from '../src/domain/rewards/RewardGrantService.js';
import { EventBus } from '../src/core/EventBus.js';

const app = CinderCrownSteamApp.prototype;
const seed = 'ashscale_watch';
const worldId = createWorldId({ deterministicSeed: seed });
const actorId = createActorId({ deterministicSeed: seed });
const passportId = createPassportId({ deterministicSeed: seed });
const profileId = createProfileId({ deterministicSeed: seed });
const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });
const catalyst = 'creature_den_wyvern_scale';
const topology = createSettlementTopology({ fixed: [], secondary: [], frontier: [], roads: [] });
const config = { version: 1, roles: true, evolution: true, expansion: true, motion: true };
const roll = key => {
  let h = 2166136261;
  for (const c of seed + key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967296;
};
const frame = (tick, phase = 'morning') => ({
  worldId, tick, revision: tick, dtMs: 50, simMs: 950 + tick * 50, gameSec: 115200, gameSeconds: 115200,
  domainId: 0, floorId: 0, date: { day: 1, hour: 8, phase, season: 'spring' }, weather: 'clear',
});

function game(t, growth, extra = {}) {
  const hero = { id: actorId, isPlayer: true, hp: 32, maxHp: 32, classId: 'fighter', position: pos(), domainId: 0, floorId: 0 };
  const worldPorts = { seed: { ecology: true, ...(growth === undefined ? {} : { growth }) }, topology, ...extra };
  const g = {
    seed, activeWorldId: worldId, activePassportId: passportId, activeProfileId: profileId, worldPorts,
    _activePassportRecord: { passportId, profileId, revision: 1, progression: { professionProgress: [] } },
    _getActivePassportRecord: app._getActivePassportRecord, _activeSessionId: 'solo',
    combat: { inCombat: false, combatants: new Map(), round: 0 }, party: [hero], worldEntities: [],
    worldClock: new WorldClock({ totalGameSeconds: 115200 }), inventoryService: new InventoryService(),
    activePaths: new Map(), actorGroup: new Group(), _exitDialogue() { this.hud.dialogue = null; },
    hud: {
      openCinematicDialogue(view) { this.dialogue = view; },
      showRegionBanner(...args) { this.banner = args; },
      bindProfessionRoster(roster) { this.roster = roster; return () => { this.roster = null; }; },
    },
  };
  g.inventoryService.ensureActor(actorId, [{ id: catalyst, quantity: 1 }]);
  t.after(() => {
    g.unifiedWorld?.dispose();
    g.worldBinding?.dispose();
    g.fishingCookingManager?.dispose();
    g.farmingSystem?.dispose();
    g.inventoryService.dispose();
    g.worldClock.dispose();
    assert.equal(g.worldPorts, worldPorts);
  });
  return g;
}

test('off and absent share legacy draws, previous saves and split-frame ticks', t => {
  const run = (option, split) => {
    const keys = [];
    const g = game(t, option, { densityByRing: { R1: 8, R2: 8, R3: 8 },
      roll(key) { keys.push(key); return roll(key); } });
    g.macroGraph = { sampleMacro: () => ({ biome: 'highland_meadow', height: 2, walkableY: 2, slope: 0 }) };
    installWorldBinding(g);
    const w = g.unifiedWorld = new UnifiedWorldRuntime(g);
    assert.equal(g.growthRuntime ?? null, null);
    if (split) w.step(.025, false);
    w.step(split ? .025 : .05, false);
    assert.equal(w.tickId, 1);
    const saved = captureServices(g);
    assert.equal(saved.growth, undefined);
    assert.ok(keys.length > 0);
    validateSeedEntry(g, { seed, generatorVersion: 2 }, { tier0Services: saved });
    return { keys, wild: saved.unifiedWorld.wild };
  };
  assert.deepEqual(run(undefined, false), run(false, true));
});

function life(g) {
  const controls = { actorId, worldId, worldClock: g.worldClock, inventoryService: g.inventoryService,
    productionService: g.productionService = new ProductionService({ inventoryService: g.inventoryService }) };
  g.fishingCookingManager = new FishingAndCookingManager({ seed });
  g.fishingCookingManager.bindDomainServices(controls);
  g.farmingSystem = new FarmingAndHusbandrySystem({ seed, ...controls });
  installWorldBinding(g);
  return g.fishingCookingManager;
}

test('committed life receipts reach the active roster once, survive reload, reject stale identity and bad slices', t => {
  const flags = { version: 1, professions: true };
  const g = game(t, flags, { isProfessionSafe: () => true });
  const { fishing, cooking } = life(g);
  const farm = g.farmingSystem, rt = g.growthRuntime;
  assert.equal(g.hud.roster, rt.roster);
  const read = () => rt.readProfession({ worldId, actorId });
  assert.equal(fishing.startCast({ spotId: 'spot_mill_arch_pool', forcedFishId: 'fish_emerald_rainbow_trout' }).ok, true);
  fishing.state = FISHING_STATES.WAITING_BITE;
  fishing.session.biteSplashActive = true;
  assert.equal(fishing.attemptQuickReelCheck({ forcedD20: 20, survivalMod: 10, commandId: 'reel_1' }).ok, true);
  const recipe = CULINARY_RECIPES.find(r => r.id === 'recipe_01_pan_seared_trout_lemongrass');
  const cook = () => cooking.cookByRecipe(recipe.id, { allowLocked: true, forcedD20: 18, commandId: 'cook_1' });
  const before = read().revision;
  assert.equal(cook().ok, false);
  assert.equal(read().revision, before);
  for (const id of recipe.ingredients)
    assert.equal(g.inventoryService.addItems(actorId, [{ itemId: cooking.normalizeIngredientId(id) || id, quantity: 3 }]).ok, true);
  assert.equal(cook().ok, true);
  const once = read();
  cook();
  assert.deepEqual(read(), once);
  farm.rng = () => .5;
  Object.assign(farm.plots[0], { cropId: 'crop_goldenspike_wheat', stage: 3, growthProgress: 1, readyToHarvest: true });
  assert.equal(farm.harvestPlot(0, { commandId: 'wheat_1' }).ok, true);
  for (const sys of [cooking, fishing, farm]) assert.deepEqual(sys.getCompletionGaps(), []);
  const profs = read().entries;
  assert.equal(profs.length, 3, JSON.stringify(profs));
  assert.equal(profs.find(e => e.professionId === 'cooking').experience, cooking.culinaryXp);
  assert.equal(profs.find(e => e.professionId === 'fishing').experience, fishing.anglerXp);
  const select = professionId => rt.select({ professionId, expectedRevision: read().revision });
  g.combat.inCombat = true;
  assert.equal(select('fishing').ok, false);
  g.combat.inCombat = false;
  const pass = g._activePassportRecord;
  g._wave8PassportsCache = [pass];
  g.activePassportId = createPassportId({ deterministicSeed: 'other' });
  assert.equal(g._getActivePassportRecord(), null);
  assert.equal(select('fishing').ok, false);
  g.activePassportId = passportId;
  for (const id of ['fishing','cooking']) {
    const res = select(id);
    assert.equal(res.ok, true, JSON.stringify(res));
  }
  assert.equal(g.party[0].classId, 'fighter');
  const saved = JSON.parse(JSON.stringify(captureServices(g)));
  assert.ok(saved.growth);
  const check = bag => validateSeedEntry(g, { seed, generatorVersion: 2 }, { tier0Services: bag });
  check(saved);
  const bad = structuredClone(saved);
  bad.growth.rulesDigest += 'x';
  assert.throws(() => check(bad));
  let hit = false;
  assert.throws(() => check({ get growth() { hit = true; } }));
  assert.equal(hit, false);
  assert.equal(g.hud.roster, rt.roster);
  assert.equal(rt.list().activeProfessionId, 'cooking');
  const fresh = game(t, flags, { isProfessionSafe: () => true });
  life(fresh);
  restoreServices(fresh, saved);
  assert.equal(fresh.growthRuntime.list().activeProfessionId, 'cooking');
  assert.deepEqual(fresh.growthRuntime.readProfession({ worldId, actorId }), read());
  const cold = game(t, flags);
  restoreServices(cold, saved);
  installWorldBinding(cold);
  assert.equal(cold.pendingGrowthState, null);
  assert.deepEqual(cold.growthRuntime.readProfession({ worldId, actorId }), read());
  const prior = cold.growthRuntime;
  cold.pendingGrowthState = bad.growth;
  assert.throws(() => installWorldBinding(cold));
  assert.equal(cold.growthRuntime, prior);
  assert.equal(prior.disposed, false);
  cold.pendingGrowthState = null;
  const binding = g.worldBinding;
  binding.dispose();
  binding.dispose();
  assert.equal(g.hud.roster, null);
  assert.equal(rt.disposed, true);
  assert.equal(g.inventoryService.getItemCount(actorId, catalyst), 1);
});

test('legacy serving debits only the loose stack, leaves the hot UID and denies a free direct meal', t => {
  const g = game(t, { version: 1, professions: true });
  const { cooking } = life(g);
  const recipeId = 'recipe_03_greyhaven_cream_snow_crab_bisque';
  const itemId = 'dish_' + recipeId, instanceId = createInstanceId({ deterministicSeed: seed });
  const inventory = g.inventoryService;
  assert.equal(cooking.consumeMeal(recipeId).ok, false);
  inventory.addItems(actorId, [{ itemId, instanceId, quantity: 1 }, { itemId, quantity: 1 }]);
  const dining = new DiningSessionCoordinator({ worldClock: g.worldClock, inventoryService: inventory, cookingSystem: cooking });
  t.after(() => dining.dispose());
  const tableId = 'oak';
  dining.registerDiningTableWithSeats({ tableId, position: pos(), seatCount: 2 });
  assert.equal(dining.seatDiner({ actorId, tableId, seatIndex: 0 }).ok, true);
  assert.equal(dining.serveCookedDishFromInventory({ actorId, tableId, recipeId, servingId: 'soup', commandId: 'serve' }).ok, true);
  const rev = inventory.getRevision();
  const meal = dining.consumeServedMeal({ actorId, tableId, commandId: 'eat' });
  assert.equal(meal.ok, true, meal.reason);
  assert.equal(inventory.getRevision(), rev);
  assert.ok(inventory.getEntryByInstanceId(actorId, instanceId));
  assert.equal(inventory.getItemCount(actorId, { itemId, uninstancedOnly: true }), 0);
});

test('rooms refuse unsupported growth before replacing transport, park solo writes on a visit and resume', t => {
  const g = game(t, { version: 1, professions: true });
  life(g);
  const rt = g.growthRuntime;
  g.fishingCookingManager.fishing.anglerXp = 45;
  g.fishingCookingManager.fishing.anglerLevel = 2;
  g.worldBinding.migrateLife(actorId);
  const snap = rt.capture();
  assert.ok(snap);
  g.worldBinding.migrateLife(actorId);
  assert.deepEqual(rt.capture(), snap);
  assert.equal(roomWorldOptions(g, { worldId }).reason, 'growth_room_unsupported');
  assert.equal(g.worldBinding.joinRoomOptions({ worldId }).ok, false);
  assert.equal(app._createOrResetMultiplayerRuntime.call(g).reason, 'growth_room_unsupported');
  const other = { worldId: createWorldId({ deterministicSeed: 'guest_visit' }) };
  assert.deepEqual(g.worldBinding.joinRoomOptions(other), {});
  g.multiplayerRuntime = { session: { role: 'client', roomId: 'guest', worldDescriptor: other } };
  g.worldBinding.ensure();
  assert.equal(rt.parked, true);
  assert.equal(rt.select({ professionId: 'fishing' }).ok, false);
  assert.deepEqual(g.pendingGrowthState, snap);
  assert.throws(() => installWorldBinding(g), /growth_rebind_in_room/);
  assert.equal(g.growthRuntime, rt);
  g.multiplayerRuntime = null;
  g.worldBinding.ensure();
  assert.equal(rt.parked, false);
  assert.deepEqual(rt.capture(), snap);
});

const campId = 'camp_swamp';
const lizard = createActorId({ deterministicSeed: 'ashscale' });
const peer = createActorId({ deterministicSeed: 'peer' });
function mount(camps, ids = [lizard,peer], spec = families.camps.lizardfolk_stalker, biomeId = 'swamp', tier = 1, records = []) {
  const spawn = { regionId: 'outer/0/0', campId, biomeId, ring: 'R3', capacity: 4, allowedTiers: [0,1,2,3],
    center: pos(), radiusM: 12, domainId: 0, floorId: 0,
    anchors: [{ id: 'fire', kind: 'fire', slots: 4, pos: pos(1) }, { id: 'lookout', kind: 'lookout', slots: 1, pos: pos(5) }] };
  camps.mount(spawn, {
    ...(records.length ? { records } : {}),
    actors: ids.map(id => ({ actorId: id, pos: pos(), alive: true, hpRatio: 1, role: 'DPS',
      parts: [...spec.parts].sort(), brokenParts: [], equippedIds: [], availableActions: [...spec.availableActions].sort(),
      domainId: 0, floorId: 0 })),
    appearances: ids.map(id => appearance(id, spec.speciesId, biomeId, tier, '11223344', [])),
  });
}

function defend(w) {
  const g = w.game;
  w.epoch = 2;
  g.combat.combatants.set(lizard, { id: lizard, faction: 'hostile', hp: 5, campId });
  g.combat.combatants.set(peer, { id: peer, faction: 'hostile', hp: 0, campId });
  for (const winner of ['party','hostile','hostile']) w.finishEncounter({ winner });
  const read = actorId => w.wild.readMember({ actorId, campId });
  assert.equal(w.growthGap, undefined);
  assert.equal(read(lizard).evidence.length, 1);
  assert.equal(read(peer).evidence.length, 0);
  w.wild.entities.set(lizard, { id: lizard, name: '守夜者', unit: { campId } });
  w.wild.offer = { actorId: lizard, lineZh: '愿意交谈吗？', optionIds: ['LEAVE'], expiresAtMs: 4000 };
  w.parley(w.wild.offer);
  return read;
}

test('live production parley exposes the admission gap without consuming a permit or losing the previous option', t => {
  const g = game(t, config, { growthPorts: { expansionPackApproved: true } });
  installWorldBinding(g);
  const w = g.unifiedWorld = new UnifiedWorldRuntime(g);
  assert.equal(w.wild.growth.expansion, false);
  assert.equal(g.growthRuntime.crossSpeciesReady, false);
  assert.equal(w.wild.growth.roles, true);
  mount(w.wild.camps);
  defend(w);
  const choices = g.hud.dialogue.choices;
  assert.equal(choices[0].label, '退开');
  choices[1].onSelect();
  assert.match(g.hud.banner[1], /尚未获准/);
  assert.equal(g.inventoryService.getItemCount(actorId, catalyst), 1);
  w.wild.entities.delete(lizard);
});

test('isolated approved catalog: post-charge failure rolls back, confirmation migrates just one member and replay never charges', t => {
  const g = game(t, config);
  const session = createSeedSession(g, { mode: 'create', generatorVersion: 2,
    expansionPackApproved: true, growthRules: { version: 1, catalog: [catalyst] } });
  assert.equal(session.ok, true);
  const w = g.unifiedWorld = new UnifiedWorldRuntime(g);
  const camps = new CampSimulation({ worldId, species: { ...families.camps, ...families.expansion.camps }, roll, growth: config });
  w.wild.camps.dispose();
  w.wild.camps = camps;
  mount(camps);
  let throwAfterCharge = true, rolledBack = 0;
  const members = {
    readMember: q => camps.readMember(q), consume: event => camps.consume(event),
    prepareMemberChange(q) {
      const ticket = camps.prepareMemberChange(q);
      if (!ticket.ok || !throwAfterCharge) return ticket;
      return { ok: true, commit() {
        assert.equal(g.inventoryService.getItemCount(actorId, catalyst), 0);
        throw Error('after_charge');
      }, rollback() { rolledBack++; return ticket.rollback(); } };
    },
  };
  const readContext = () => ({ issuerId: actorId, day: 1, gameSec: 300, issuerDomainId: 0, inRange: true, canFitTargetBody: true });
  const opts = { session, members, inventory: g.inventoryService, ports: { readContext, roll } };
  const denied = createGrowthRuntime(opts);
  const request = { worldId, commandId: ['name',lizard,0,4000].join('/'), actorId: lizard, campId,
    edgeId: 'lizardfolk_to_dragonkin_naming', titleId: 'title_ashscale', expectedRevision: 0 };
  assert.equal(denied.preview(request).reason, 'missing_naming_authorizer');
  denied.dispose();
  const rt = g.growthRuntime = createGrowthRuntime({ ...opts, ports: { ...opts.ports,
    authorizeNaming: () => ({ ok: true, permitId: 'royal', revision: 0, quotaRemaining: 1, source: 'crown_writ' }) } });
  t.after(() => { rt.dispose(); session.dispose(); });
  const read = defend(w);
  const other = read(peer);
  const before = rt.capture();
  const failed = rt.commit(request);
  assert.equal(failed.reason, 'member_commit_threw', JSON.stringify(failed));
  assert.equal(failed.rollbackOk, true);
  assert.equal(rolledBack, 1);
  assert.deepEqual(rt.capture(), before);
  assert.equal(g.inventoryService.getItemCount(actorId, catalyst), 1);
  throwAfterCharge = false;
  g.hud.dialogue.choices[1].onSelect();
  assert.equal(g.hud.dialogue.choices[0].label, '确认冠名');
  assert.match(g.hud.dialogue.text, /双足飞龙坚鳞/);
  assert.equal(g.inventoryService.getItemCount(actorId, catalyst), 1);
  const confirm = g.hud.dialogue.choices[0].onSelect;
  g.combat.inCombat = true;
  confirm();
  assert.equal(read(lizard).revision, 0);
  g.combat.inCombat = false;
  confirm();
  confirm();
  assert.equal(read(lizard).speciesId, 'dragonkin');
  assert.equal(read(lizard).campId, campId);
  assert.deepEqual(read(peer), other);
  assert.equal(rt.commit(request).idempotentReplay, true);
  assert.equal(g.inventoryService.getItemCount(actorId, catalyst), 0);
  const restored = new CampSimulation({ worldId, species: { ...families.camps, ...families.expansion.camps }, roll });
  t.after(() => restored.dispose());
  restored.restore(JSON.parse(JSON.stringify(camps.serialize())));
  assert.equal(restored.readMember({ campId, actorId: lizard }).speciesId, 'dragonkin');
  assert.equal(restored.readMember({ campId, actorId: peer }).speciesId, 'lizardfolk_stalker');
  w.wild.entities.delete(lizard);
});

test('the fire has a speaker and a listener, pause holds the ticket and alarm interrupts the conversation', t => {
  const g = game(t, { version: 1, motion: true });
  installWorldBinding(g);
  let alarm = false;
  const spec = families.camps.goblin_scavenger;
  const camps = new CampSimulation({ worldId, species: families.camps, roll, cues: g.worldPorts.cues,
    observe: () => alarm ? [{ kind: 'sight', sourceId: actorId, origin: pos(0,2), simMs: 1300,
      domainId: 0, floorId: 0, strength: 1, occlusion: 0 }] : [] });
  t.after(() => camps.dispose());
  mount(camps, ['g0','g1','g2'], spec, 'forest', 0);
  const players = [{ actorId, alive: true, pos: pos(0,2) }];
  const step = (tick, paused = false) => camps.step({ tick, revision: tick, date: { day: 0, phase: 'dusk' },
    weather: 'clear', paused, simMs: 200 * tick, dtMs: tick === 8 ? 1200 : 200 }, players);
  const chat = step(1).decisions.filter(d => d.activity === 'chat');
  assert.deepEqual(chat.map(d => d.cue.primitive).sort(), ['nod','speak']);
  assert.equal(chat[0].cue.sourceId, chat[1].cue.sourceId);
  assert.deepEqual(step(2, true).decisions, []);
  alarm = true;
  assert.equal(step(8).decisions.some(d => d.activity === 'chat'), false);
  assert.doesNotMatch(JSON.stringify(camps.serialize()), /startSimMs|socialRole/);
});

test('a non-camp marsh frog sends hop to a mounted handle and leaves no combat unit or attached model', t => {
  let alarm = false;
  const g = game(t, { version: 1, motion: true }, {
    densityByRing: { R1: 0, R2: 0, R3: 0 }, wildReachable: () => true,
    observeWild: () => alarm ? [{ kind: 'sight', sourceId: actorId, origin: pos(3,0,1.5) }] : [],
    growthPorts: { wildSiteProvider: ({ region }) => region.regionId === 'outer/0/0' ? [{
      id: 'pond_1', center: pos(2,0,1.5), radiusM: 12, capacity: 2, habitatId: 'marsh', species: 'frog',
      anchors: ['reeds','bank','water'].map((kind,i) => ({ kind, id: kind + '_1', slots: 2,
        pos: pos([2,1,6][i],i === 1 ? 1 : 0,1.5), ...(i === 2 ? { water: true } : {}) })),
    }] : [] },
  });
  g.seed = 'frog_stream';
  g.macroGraph = { sampleMacro: x => ({ biome: 'swamp', height: 1.5, walkableY: 1.5, isWater: x > 4,
    isLava: false, cliffiness: 0, waterY: 1.5 }) };
  installWorldBinding(g);
  g.unifiedWorld = new UnifiedWorldRuntime(g);
  const wild = g.unifiedWorld.wild;
  const group = new Group(), calls = [];
  let releases = 0;
  wild.population.hasModels = true;
  wild.population.visual = () => ({ group, availableActions: ['idle','walk','swim','dive','graze','sleep'],
    animate(time, clip, params) { calls.push({ clip, params }); return true; }, dispose() { releases++; } });
  for (const tick of [1,2]) {
    alarm = tick > 1;
    wild.step(frame(tick), [{ actorId, alive: true, pos: pos(8,0,1.5) }]);
    wild.animate(.016, frame(tick).simMs / 1000);
  }
  assert.ok(group.parent, JSON.stringify([wild.growthDiagnostics,wild.populationVisuals.gaps,wild.serialize().population.wild.data.sites]));
  assert.equal(group.parent, g.actorGroup);
  assert.equal(calls.at(-1).params.cue.primitive, 'hop');
  assert.equal(calls.at(-1).params.cue.anchorId, 'water_1');
  assert.equal(g.worldEntities.length, 0);
  assert.equal(wild.serialize().population.wild.data.sites.length, 1);
  wild.dispose();
  assert.equal(group.parent, null);
  assert.equal(releases, 1);
});

function unit(id, faction, x, initiativeBonus) {
  return Object.assign(createCharacter({ id, name: id, level: 5, classId: 'fighter', faction, position: pos(x) }),
    { initiativeBonus, hp: 60, maxHp: 60, team: faction === 'party' ? 'party' : 'enemy' });
}

test('trace without tactics observes target and action once in the host world, then loses authority on reset', t => {
  const seen = [];
  const g = game(t, undefined, { seed: { trace: true }, chooseIntent(input) {
    seen.push(input);
    return chooseIntent(input);
  } });
  installWorldBinding(g);
  const descriptor = { worldId };
  const options = roomWorldOptions(g, descriptor);
  assert.equal(options.tactics, false);
  assert.equal(typeof options.chooseIntent, 'function');
  const session = { role: 'host', roomId: 'first', worldDescriptor: descriptor };
  g.multiplayerRuntime = { session };
  const effects = new RoomEffects(session, options);
  effects.beginHostRoom({});
  const hooks = effects.raidHooks();
  const combat = new CombatService({ sessionId: 'ash', seed, enforceTurnOrder: true });
  const hero = unit('hero', 'party', 0, 60);
  const companions = Array.from({ length: 23 }, (_, i) => unit('guard_' + i, 'party', i ? -i : 1, i ? -30 : 100));
  for (const ally of companions) ally.knownActions = ['basic_melee'];
  companions[0].abilities.INT = 14;
  const raid = new HostRaidEncounter(combat, 'camp', hero.id, [{ actorId: hero.id, peerId: 'peer_h' }],
    companions, 1, { clock: g.worldClock, ...hooks, worldId: () => session.worldDescriptor.worldId });
  t.after(() => { raid.dispose(); combat.dispose(); });
  assert.ok(raid.start([hero], [unit('foe', 'hostile', 2, 150)]));
  assert.equal(raid.raid.slots.size, 24);
  assert.equal(raid._policyFrame().worldId, worldId);
  raid.advanceBots();
  assert.equal(combat.engine.getActiveCombatant().id, hero.id);
  assert.equal(seen.length, 2);
  assert.equal(g.seedSession.trace.getStats().totalRecorded, 2);
  effects.reset();
  session.roomId = 'second';
  assert.deepEqual(hooks.chooseIntent(seen[0]), chooseIntent(seen[0]));
  assert.equal(seen.length, 2);
  session.worldDescriptor = { worldId: createWorldId({ deterministicSeed: 'another' }) };
  assert.equal(raid._policyFrame().ok, false);
});

test('a real camp policy admits independent tiers and tags, while arm loss blocks a selected archer shot', t => {
  const g = game(t, config);
  installWorldBinding(g);
  const species = families.camps.goblin_scavenger;
  const policy = g.worldPorts.growthPorts.rolePolicy;
  const resolve = (tier, draw) => policy.resolve({ worldId, actorId, speciesId: species.speciesId, tier,
    capabilities: { parts: species.parts, weaponClasses: species.weaponClasses, canSignal: true, groupPermit: true },
    roll: () => draw });
  assert.equal(resolve(0, 0).roleId, 'none');
  const results = tier => Array.from({ length: 32 }, (_, i) => resolve(tier, i / 32));
  const archer = results(1).find(r => r.roleId === 'archer');
  assert.ok(archer);
  assert.ok(results(1).some(r => r.roleId === 'healer'));
  assert.ok(results(3).some(r => r.roleId === 'archer'));
  assert.ok(results(3).some(r => r.tags.includes('tactician') && r.tags.includes('commander')));
  const foe = unit('traveller', 'party', 8, 0);
  const shooter = Object.assign(unit('guard', 'hostile', 0, 10), {
    parts: [...species.parts], brokenParts: [], equippedIds: ['c2_wep_emeraldbough_heartwood_longbow'],
    availableActions: [...species.availableActions],
  });
  const catalog = createEncounterCatalog();
  const decide = () => chooseCombatAction({ actor: combatActor(shooter, null), unit: shooter, species,
    selection: archer, catalog, enemies: [{ actor: combatActor(foe, null), unit: foe }], frame: frame(1),
    budget: { actionsRemaining: 1, bonusActionsRemaining: 1, reactionsRemaining: 1, moveRemainingMeters: 9, hp: 60 },
    ready: () => true, tactics: true });
  const shot = decide();
  assert.equal(shot.action?.skillId, 'bow_projectile', JSON.stringify(shot));
  shooter.brokenParts.push('arm_r');
  const blocked = decide();
  assert.equal(blocked.action, null);
  assert.equal(blocked.reason, 'bow_draw_blocked');
});

test('bear keeps its natural melee clip through the unified combat ticket', t => {
  const g = game(t, { version: 1, roles: true });
  const hero = unit('hero', 'party', 0, 1), bear = unit('bear', 'hostile', 1, 90);
  Object.assign(bear, { campId, monsterAppearance: { speciesId: 'mossback_bear' },
    parts: ['claw','jaw'], availableActions: ['attack_bite','attack_claw_r'] });
  g.party = [hero];
  g.worldEntities = [hero,bear].map(u => ({ id: u.id, unit: u, mesh: new Group() }));
  g.combatService = new CombatService({ seed });
  t.after(() => g.combatService.dispose());
  g.combat = g.combatService.engine;
  installWorldBinding(g);
  const w = g.unifiedWorld = new UnifiedWorldRuntime(g);
  g.combatService.startEncounter([hero,bear]);
  w.begin();
  const turn = g.combatService.getCurrentTurnId();
  w.step(.4);
  w.step(.1);
  assert.match(w.battle.timelines[0].clip, /attack_bite|attack_claw_r/);
  assert.equal(g.combatService.getCurrentTurnId(), turn);
});

test('a borrowed domestic model is animated without moving or releasing the owner', t => {
  const g = game(t, { version: 1, motion: true }, {
    densityByRing: { R1: 0, R2: 0, R3: 0 }, animalReachable: () => true,
    growthPorts: { domesticActors: () => [{ actorId: 'dog', speciesId: 'hound', pos: pos(12,3,2),
      alive: true, habitatId: 'town_village' }] },
  });
  g.macroGraph = { sampleMacro: () => ({ biome: 'forest', height: 2, walkableY: 2, slope: 0 }) };
  let calls = 0, releases = 0;
  const mesh = new Group();
  mesh.position.set(10,2,3);
  g.worldEntities.push({ id: 'dog', kind: 'pet', mesh, position: pos(10,3,2), visual: {
    group: new Group(), availableActions: ['idle','walk','run','sleep'],
    animate() { calls++; return true; }, dispose() { releases++; },
  } });
  installWorldBinding(g);
  const wild = new WildernessStream(g, g.worldPorts);
  wild.step(frame(1), [{ actorId, pos: pos(0,0,2), alive: true }]);
  wild.animate(.016, 1);
  assert.equal(wild.populationVisuals.get('dog').mode, 'borrowed');
  assert.equal(calls, 1);
  assert.deepEqual(mesh.position.toArray(), [10,2,3]);
  wild.dispose();
  assert.equal(releases, 0);
});

test('transient status projection expires without changing the member or writing a growth slice', t => {
  const g = game(t, { version: 1, motion: true });
  installWorldBinding(g);
  const targetKey = JSON.stringify([worldId,'actor',peer]);
  const statuses = compileStatuses([{ id: 'actor.werewolf_feral_shift', targets: ['actor'], unit: 'gameSec',
    policy: 'refresh', maxStacks: 1, modifiers: [{ field: 'speed', op: 'mul', value: 1.5 }], tags: ['feral_shift'] }]);
  const member = { actorId: peer, speciesId: 'werewolf', form: 'base', alive: true };
  const project = gameSec => {
    const at = { worldId, gameSec };
    const statusResult = statuses.query({ key: targetKey, kind: 'actor', tags: [], values: { speed: 4 } },
      [{ targetKey, effectId: 'actor.werewolf_feral_shift', sourceKey: 'ritual:hunt', stacks: 1, expiresAt: 100 }], at);
    return g.worldPorts.growthPorts.projectTemporaryForm({ frame: at, statusResult, targetKey, member });
  };
  assert.equal(project(50).form, 'heavy_mane');
  assert.equal(project(100).active, false);
  assert.equal(member.form, 'base');
  assert.equal(captureServices(g).growth, undefined);
});

test('food reaches the winning participant once and survives a live adapter rebind', t => {
  const confirmations = [];
  const g = game(t, config, { growthPorts: { onForageConfirmed: r => confirmations.push(r) } });
  installWorldBinding(g);
  const w = g.unifiedWorld = new UnifiedWorldRuntime(g);
  mount(w.wild.camps);
  const wild = w.wild;
  const siteKey = JSON.stringify([worldId,'site','berries']);
  const feedback = (id, commandId, result) => {
    wild.entities.set(id, { id, unit: { campId } });
    wild.forageInFlight.set(commandId, { worldId, actorId: id, siteKey, source: 'camp', campId, commandId });
    return wild.reportForageResult(commandId, result);
  };
  const grant = { ok: true, verified: true, receiptId: 'berry_01', winnerId: lizard, quantity: 1 };
  assert.equal(feedback(lizard, 'pick', grant).applied, true);
  assert.equal(wild.reportForageResult('pick', grant).replay, true);
  feedback(peer, 'contest', { ok: false, reason: 'denied', winnerId: lizard });
  assert.equal(confirmations.length, 1);
  assert.equal(g.worldBinding.lastError, undefined);
  assert.equal(wild.readMember({ campId, actorId: peer }).evidence.length, 0);
  const read = () => g.unifiedWorld.wild.readMember({ campId, actorId: lizard }).evidence;
  assert.deepEqual(read().map(e => e.kind), ['forage.confirmed']);
  wild.entities.clear();
  const previous = g.growthRuntime;
  g.combatService = { engine: g.combat };
  installWorldBinding(g);
  assert.equal(previous.disposed, true);
  assert.ok(w.disposed);
  tickUnifiedWorld(g, 0, false);
  assert.deepEqual(read().map(e => e.kind), ['forage.confirmed']);
});

test('the reward bus records confirmed mastery once and releases its subscription; passport sync retains the high water mark', async t => {
  const g = game(t, { version: 1, professions: true });
  const store = g.profileRosterStore = new ProfileRosterStore({ allowMemoryFallback: true });
  await store.createProfile({ profileId, displayName: '行旅者' });
  const created = await store.createCharacterPassport(profileId, { passportId, name: '木禾', raceId: 'human', classId: 'fighter' });
  assert.equal(created.ok, true);
  g._activePassportRecord = created.passport;
  const bus = g.eventBus = new EventBus({ sessionId: 'solo' });
  const service = g.rewardGrantService = new RewardGrantService({ eventBus: bus, defaultWorldId: worldId });
  service.registerPassport(structuredClone(created.passport));
  installWorldBinding(g);
  assert.equal(bus.getOwnerSubscriberCount('growth'), 1);
  const reward = { worldId, opportunityId: 'camp_cook', recipientPassportId: passportId,
    rewardDefinitionId: 'rew_skl_t2_dry_cure_caravan_provisions', transactionId: 'tx_cook', allowCrossWorldGrant: true };
  assert.equal(service.grantFromProfession(reward).ok, true);
  const rt = g.growthRuntime;
  const read = () => rt.readProfession({ worldId, actorId });
  const one = read();
  assert.equal(one.entries[0]?.professionId, 'cooking', g.worldBinding.lastError);
  assert.equal(one.entries[0].experience, 0);
  assert.equal(one.entries[0].masteryFlags.length, 1);
  assert.equal(service.grantFromProfession(reward).idempotentReplay, true);
  assert.deepEqual(read(), one);
  const synced = await rt.sync();
  assert.equal(synced.ok, true, synced.reason);
  const passport = (await store.getCharacterPassport(passportId)).passport;
  assert.deepEqual(passport.progression.professionProgress[0].masteryFlags, one.entries[0].masteryFlags);
  g.worldBinding.dispose();
  assert.equal(bus.getOwnerSubscriberCount('growth'), 0);
  bus.dispose();
});

test('isolated boarfolk trial defers promotion, spends only matched evidence and rejects an older boundary', t => {
  const g = game(t, config);
  const session = createSeedSession(g, { mode: 'create', generatorVersion: 2,
    expansionPackApproved: true, growthRules: { version: 1, catalog: [catalyst] } });
  let camps, day = 1, approved = false;
  const runtime = createGrowthRuntime({ session, members: () => camps,
    clock: { getCalendarDate: () => ({ day }), getGameSec: () => day * 86400 },
    ports: { approveDayBoundary: () => approved ? { ok: true } : { ok: false, reason: 'deferred' } } });
  assert.equal(runtime.ok, true);
  camps = new CampSimulation({ worldId, roll, species: { ...families.camps, ...families.expansion.camps },
    ...runtime.campHooks, growth: session.seed.growth });
  t.after(() => { camps.dispose(); runtime.dispose(); session.dispose(); });
  const boar = createActorId({ deterministicSeed: 'boar_sentry' });
  mount(camps, [boar], families.expansion.camps.boarfolk, 'rolling_hills', 1, [{ actorId: boar, survivalWins: 3 }]);
  const read = () => camps.readMember({ actorId: boar, campId });
  for (const epoch of [1,2,3]) {
    assert.equal(runtime.onCampDefended({ worldId, campId, epoch, day, participantIds: [boar],
      winner: 'hostile', survivorIds: [boar] }).applied, true);
  }
  const forage = { worldId, actorId: boar, campId, siteKey: JSON.stringify([worldId,'site','berries']),
    commandId: 'gather_1', receiptId: 'berries_1', day, ok: true, quantity: 1 };
  assert.equal(runtime.onForageFeedback(forage).applied, true);
  const step = tick => camps.step({ ...frame(tick), date: { ...frame(tick).date, day } },
    [{ actorId, pos: pos(20), alive: true }]);
  step(1);
  day = 3;
  step(2);
  assert.equal(read().tier, 1);
  assert.equal(read().usedEvidenceIds.length, 0);
  approved = true;
  day = 4;
  step(3);
  const evolved = read();
  assert.equal(evolved.form, 'long_tusks');
  assert.equal(evolved.tier, 1);
  assert.equal(evolved.usedEvidenceIds.length, 3);
  assert.equal(evolved.evidence.length, 1);
  const repeat = { worldId, campId, day, previousDay: 3, candidates: [], members: [] };
  assert.equal(runtime.onDayBoundary(repeat).idempotentReplay, true);
  assert.equal(runtime.onDayBoundary({ ...repeat, day: 2 }).reason, 'stale_day_boundary');
  assert.deepEqual(read(), evolved);
});

test('resident tailoring advice does not authorize a retired worker to occupy the bench', t => {
  const g = game(t, { version: 1, professions: true });
  installWorldBinding(g);
  const query = (id, professionId) => g.growthRuntime.queryResident({ residentId: id,
    resident: { actorId: id, professionId, status: 'active', workplaceSlotId: 'bench',
      currentSchedule: { actorId: id, status: 'active', phaseId: 'day_labor', locationSlotId: 'bench',
        locationKind: 'workplace', activityTag: 'craft_work', availableForInteraction: true, isWorking: true } },
    knownMaterials: ['raw_cloth'], targetWorkplaceKind: 'tailor_workshop' });
  const apprentice = query(peer, 'apprentice_tailor'), retired = query(lizard, 'retired_tailor');
  assert.equal(apprentice.canOccupyWorkplace, true, apprentice.reason);
  assert.equal(retired.canOccupyWorkplace, false, retired.reason);
  assert.equal(retired.isRetired, true);
  assert.equal(retired.primaryProfessionId, apprentice.primaryProfessionId);
  assert.equal(retired.experience, null);
  assert.ok(retired.hints.some(h => h.materialId === 'raw_cloth'));
});

test('visiting disjoint regions in reverse order preserves legacy draws and camp residents', t => {
  function visit(option, order) {
    const keys = [];
    const g = game(t, option, { densityByRing: { R1: 5, R2: 5, R3: 5 },
      roll(key) { keys.push(key); return roll(key); } });
    g.macroGraph = { sampleMacro: () => ({ biome: 'highland_meadow', height: 2, walkableY: 2, slope: 0 }) };
    installWorldBinding(g);
    const world = g.unifiedWorld = new UnifiedWorldRuntime(g);
    const results = new Map();
    for (const x of order) {
      keys.length = 0;
      world.wild.stream(pos(x), frame(1));
      const rows = world.wild.serialize().active.data.camps;
      assert.ok(rows.length && keys.length);
      results.set(x, { keys: keys.slice(), rows });
    }
    return results;
  }
  const forward = visit(undefined, [0, 2000]);
  const reverse = visit(false, [2000, 0]);
  for (const [x, value] of forward) assert.deepEqual(reverse.get(x), value);
});

test('streamed roles pass through the live combat ports and survive a dormant camp remount', t => {
  const g = game(t, { version: 1, roles: true }, { roll, densityByRing: { R1: 5, R2: 5, R3: 5 } });
  g.macroGraph = { sampleMacro: () => ({ biome: 'highland_meadow', height: 2, walkableY: 2, slope: 0 }) };
  installWorldBinding(g);
  const w = g.unifiedWorld = new UnifiedWorldRuntime(g);
  w.wild.stream(pos(), frame(1));
  const active = w.wild.serialize().active.data.camps;
  const selected = active.flatMap(c => c.actors.map(a => g.worldPorts.getRoleSelection(a.actorId)))
    .find(s => s && s.roleId !== 'none');
  assert.ok(selected);
  const id = selected.actorId;
  assert.equal(g.worldPorts.hasCommandSeat(id), false);
  w.wild.stream(pos(2000), frame(2));
  assert.equal(g.worldPorts.getRoleSelection(id), null);
  const saved = captureServices(g);
  validateSeedEntry(g, { seed, generatorVersion: 2 }, { tier0Services: saved });
  w.wild.stream(pos(), frame(3));
  assert.deepEqual(g.worldPorts.getRoleSelection(id), selected);
});

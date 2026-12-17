import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { CinderCrownSteamApp } from '../src/main.js';
import { createActorId, createInstanceId, createWorldId, createPeerId, createRoomId,
  createPassportId, createProfileId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { installWorldBinding, roomWorldOptions, validateSeedEntry } from '../src/app/WorldSystemBinding.js';
import { captureServices, restoreServices } from '../src/app/SessionServices.js';
import { createSessionFrame } from '../src/app/frame/SessionFrame.js';
import { tickUnifiedWorld, UnifiedWorldRuntime } from '../src/app/UnifiedWorldRuntime.js';
import { PlantWorld } from '../src/app/PlantWorld.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, TransactionCoordinator } from '../src/domain/economy/index.js';
import { CULINARY_RECIPES, FishingAndCookingManager } from '../src/systems/FishingAndCookingSystem.js';
import { SwordCoastTradeAndCaravanSystem } from '../src/systems/SwordCoastTradeAndCaravanSystem.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { rollCamp } from '../src/ai/ecology/VariantSpawner.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';
import { projectCampPressure } from '../src/domain/world/DormantRegion.js';
import { regionSubjectKey } from '../src/world/regions/RegionSubjectKey.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { serializeWirePacket, deserializeWirePacket } from '../src/network/WireProtocol.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';

const seed = 'rain_watch';
const worldId = createWorldId({ deterministicSeed: seed });
const app = CinderCrownSteamApp.prototype;
const point = (x = 0) => new Vector3(x, 0, 0);
function setup(t, ports = {}) {
  const combat = { combatants: new Map(), inCombat: false, round: 0 };
  const game = {
    seed, activeWorldId: worldId, worldPorts: ports, _activeSessionId: 'watch',
    combat, combatService: { engine: combat }, worldClock: new WorldClock({ totalGameSeconds: 7200 }),
    party: [{ id: 'hero', hp: 10, maxHp: 40, position: point(), domainId: 0, floorId: 0 }],
    activePaths: new Map(), worldEntities: [], weather: 'rain', _beginSessionFrame() {},
    _startEntityPathFollow: app._startEntityPathFollow, _interactWithEntityNow: app._interactWithEntityNow,
    _exitDialogue: app._exitDialogue, _syncHud() {}, renderer3d: { exitDialogueCamera() {} },
    hud: { openCinematicDialogue(view) { this.view = view; }, closeCinematicDialogue() { this.view = null; } },
  };
  t.after(() => {
    game.unifiedWorld?.dispose();
    game.worldBinding?.dispose();
    assert.equal(game.worldPorts, ports);
    game.worldClock.dispose();
  });
  return game;
}

test('off by default, one frame ticket, borrowed spatial owner and late wilderness lookup', t => {
  const g = setup(t);
  const spatial = { revision: 9, dispose() { assert.fail('borrowed spatial disposed'); } };
  g.worldDirector = { getSpatialEvidence: () => spatial, setResidents(v) { this.residents = v; },
    setActivePaths(v) { this.paths = v; } };
  installWorldBinding(g);
  const lookup = g.worldPorts.plants.nearbyActors;
  assert.deepEqual(lookup({}), []);
  const frame = createSessionFrame(g);
  t.after(() => frame.dispose());
  frame.begin(1, .06);
  assert.equal(frame.finish(1, g.party[0], false), true);
  assert.equal(frame.finish(1, g.party[0], false), false);
  const runtime = g.unifiedWorld;
  assert.equal(runtime.tickId, 1);
  assert.equal(g.seedSession, undefined);
  assert.equal(g.worldDirector.residents, runtime.residents);
  assert.equal(g.worldDirector.paths, g.activePaths);
  assert.equal(g.worldPorts.spatial, spatial);
  assert.equal(runtime.complexes.active.size, 0);
  assert.equal(runtime.preparation, undefined);
  const actor = { key: 'watch', position: point(), domainId: 0, floorId: 0 };
  runtime.wild.listActors = q => [actor].slice(0, q.limit);
  assert.deepEqual(lookup({ limit: 1 }), [actor]);
  runtime.dispose();
  assert.equal(g.worldDirector.paths, null);
  assert.equal(g.worldDirector.residents, null);
});

test('sparse pressure survives cold restore, bad profile and getters preserve the live session', t => {
  const g = setup(t, { seed: { trace: true, dormant: true } });
  installWorldBinding(g);
  const live = g.seedSession;
  assert.equal(live.ok, true);
  assert.equal(Object.hasOwn(captureServices(g), 'seedState'), false);
  const regionId = 'market';
  const regionKey = regionSubjectKey({ worldId, regionId, domainId: 0, floorId: 0 }).encoded;
  const camp = { campId: 'den', regionId, livingCount: 4, eaterCount: 3, hungryCount: 1, lastDay: 1 };
  const projection = projectCampPressure(camp, { worldId, regionKey, toDay: 3 });
  assert.equal(g.worldPorts.pressure.commit(regionKey, 'den', null, projection.next).applied, true);
  const snapshot = captureServices(g);
  const world = { generatorVersion: 2, seed };
  validateSeedEntry(g, world, { tier0Services: snapshot });
  assert.throws(() => validateSeedEntry(g, { ...world, generatorVersion: 999 }, { tier0Services: snapshot }));
  const bad = structuredClone(snapshot);
  bad.seedState.profileDigest = '0'.repeat(32);
  assert.throws(() => validateSeedEntry(g, world, { tier0Services: bad }), /digest|profile/);
  assert.throws(() => validateSeedEntry(g, world, { tier0Services: {
    get seedState() { assert.fail('getter executed'); }
  } }), /accessor/);
  assert.throws(() => installWorldBinding(g, { generatorVersion: -1 }), /generator/);
  assert.equal(g.seedSession, live);
  assert.equal(live.disposed, false);
  const cold = setup(t, { seed: { dormant: true } });
  restoreServices(cold, snapshot);
  installWorldBinding(cold);
  assert.deepEqual(captureServices(cold).seedState, snapshot.seedState);
  assert.equal(cold.seedSession.trace, null);
  assert.equal(cold.worldPorts.pressure.commit(regionKey, 'den', null, projection.next).ok, false);
  installWorldBinding(g);
  assert.notEqual(g.seedSession, live);
  assert.deepEqual(captureServices(g).seedState, snapshot.seedState);
  assert.equal(live.trace.getStats().disposed, true);
  assert.equal(live.disposed, true);
  g.worldBinding.dispose();
  assert.equal(g.seedSession, null);
});

test('banquet menu follows committed UIDs only, including rollback after deduction and a single retry', t => {
  const g = setup(t);
  const inventory = g.inventoryService = new InventoryService();
  const mgr = g.fishingCookingManager = new FishingAndCookingManager({ seed });
  const cook = mgr.cooking;
  t.after(() => { cook.dispose(); inventory.dispose(); });
  const dish = (index, uid, hot = false) => {
    const recipe = CULINARY_RECIPES.find(r => r.id.startsWith('recipe_' + index + '_'));
    const id = hot ? createInstanceId({ deterministicSeed: uid }) : uid;
    return { uid: id, recipeId: recipe.id, itemId: 'dish_' + recipe.id, banquetCourse: recipe.banquetCourse,
      isSignatureRecipe: true, name: recipe.name, category: recipe.category, tier: recipe.tier, isDubious: false,
      buffEffects: structuredClone(recipe.buffEffects), ...(hot ? { instanceId: id,
        thermalStatus: { kind: 'warm', startedAtGameSec: 100 } } : {}) };
  };
  const hot = dish('03', 'hot', true), soup = dish('03', 'soup'), main = dish('01', 'main', true);
  const cake = dish('39', 'cake');
  const dishes = [hot, soup, main, cake];
  inventory.ensureActor('hero', dishes.map(d => ({ itemId: d.itemId, quantity: 1,
    ...(d.instanceId ? { instanceId: d.instanceId } : {}) })));
  mgr.bindDomainServices({ actorId: 'hero', inventoryService: inventory });
  cook.cookedDishes.push(...dishes);
  let awards = 0;
  Object.assign(g, { inventory: [], audio: { playLevelUpFanfare() {} }, steam: { achievements: { unlock() {} } },
    _awardPartyXP() { awards++; }, _consumeCookedDishFromInventoryBox: app._consumeCookedDishFromInventoryBox,
    _syncPartyV10Buffs() {}, _refreshActiveCookingModal() {} });
  g.hud.showRegionBanner = () => {};
  for (const d of dishes) app._registerCookedDishInInventoryBox.call(g, d);
  const serve = () => app._buildCookingCallbacks.call(g).onAssembleBanquet([soup.uid, main.uid, cake.uid]);
  const before = structuredClone([inventory.serialize(), g.inventory, cook.cookedDishes, g.party[0].hp]);
  const grant = cook.addChefXp;
  cook.addChefXp = () => { throw Error('chef_failure'); };
  assert.equal(serve().reason, 'transaction_failed');
  cook.addChefXp = grant;
  assert.deepEqual([inventory.serialize(), g.inventory, cook.cookedDishes, g.party[0].hp], before);
  assert.equal(awards, 0);
  assert.equal(serve().ok, true);
  assert.deepEqual(g.inventory.map(row => row.dishUid), [hot.uid]);
  assert.equal(inventory.getEntryByInstanceId('hero', hot.uid).id, hot.itemId);
  assert.equal(inventory.getItemCount('hero', { itemId: soup.itemId, uninstancedOnly: true }), 0);
  assert.equal(serve().ok, false);
  assert.equal(awards, 1);
  assert.equal(app._applyCookedMealToParty.call(g, cake.recipeId).ok, false);
});

const npc = (id, x, fields = {}) => ({ id, name: id, kind: 'npc', mesh: { position: point(x), visible: true },
  domainId: 0, floorId: 0, alive: true, removed: false, animState: 'idle', ...fields });

test('night market: shelter path, relief, witnessed theft, immediate greeting and one personal sale', t => {
  const spatial = { revision: 3, check: () => ({ ok: true, visible: true, revision: spatial.revision }) };
  let allow = false;
  const g = setup(t, { seed: { residents: true, dialogue: {}, trace: true }, spatial,
    worldConsequences: { authorizeTrade: () => allow },
    anchors: [{ id: 'stall', pos: { x: 0, y: 0, z: 0 }, domainId: 0, floorId: 0 },
      { id: 'shelter', pos: { x: 8, y: 0, z: 0 }, domainId: 0, floorId: 0, sheltered: true }],
    schedules: { getResidentSchedule: () => ({ locationSlotId: 'stall', isWorking: true,
      availableForInteraction: true, canLeave: false }) },
    inspectActor: id => id === 'vendor' ? { environment: { rain01: .9 }, subject: {
      key: subjectKey({ worldId, kind: 'actor', id }), kind: 'actor', tags: ['diurnal'],
      values: { coldExposure: .9, intelligence: 10 } } } : null });
  const inv = g.inventoryService = new InventoryService();
  inv.ensureActor('hero', []);
  inv.ensureActor('seller', [{ itemId: 'apple', quantity: 2 }]);
  const ledger = g.economyLedger = new EconomyLedger({ initialBalancesGp: { hero: 1, seller: 1 } });
  g.transactionCoordinator = new TransactionCoordinator({ economyLedger: ledger, inventoryService: inv });
  t.after(() => { g.transactionCoordinator.dispose(); ledger.dispose(); inv.dispose(); });
  g.navGrid = { findPath: (from, to) => [from, to] };
  const guard = { isGuard: true, factionId: 'town', recruitable: true };
  g.worldEntities.push(npc('vendor', .1, { inventoryId: 'seller', trade: { prices: { apple: { unitPriceCp: 25 } } } }),
    npc('watch', 1, { ...guard, requiresRelief: true, onDuty: true, postSlotId: 'stall' }),
    npc('relief', 1.5, { ...guard, onDuty: false }), npc('upstairs', 1, { ...guard, floorId: 1 }));
  installWorldBinding(g);
  const runtime = g.unifiedWorld = new UnifiedWorldRuntime(g);
  const { residents } = runtime;
  residents.step({ tick: 1, revision: 1, simMs: 60, dtMs: 60, gameSeconds: 7200, gameSec: 7200,
    worldId, weather: 'rain', date: g.worldClock.getCalendarDate(), interval: null });
  assert.equal(residents.getActionFeedback('vendor').goal, 'shelter');
  const stats = residents.getStepStats();
  assert.equal(stats.visible, 4);
  assert.ok(stats.brain.evaluated >= stats.brain.planned && stats.brain.planned > 0);
  assert.ok(stats.brain.moves <= stats.brain.maxPathsPerStep);
  assert.equal(g.activePaths.get('vendor').spatialRevision, 3);
  assert.equal(residents.scene.claimMoveWriter('vendor', 1, 'legacy_director'), false);
  assert.equal(residents.act('watch', 'recruit').code, 'ON_DUTY');
  assert.equal(residents.handoverShift('watch', { reliefActorId: 'upstairs' }).code, 'DOMAIN_MISMATCH');
  assert.equal(residents.handoverShift('watch', { reliefActorId: 'relief' }).ok, true);
  assert.equal(residents.act('relief', 'recruit').code, 'ON_DUTY');
  const talk = residents.act('vendor', 'talk');
  assert.equal(talk.ok, true);
  assert.equal(g.hud.view.text, talk.value.dialogue.lineZh);
  g.hud.view.choices.at(-1).onSelect();
  assert.equal(g.seedSession.presentation.getStatus().sessionId, null);
  const { quote } = residents.quoteTrade('vendor');
  const buy = () => residents.executeTradeQuote(quote, { itemId: 'apple', quantity: 1, commandId: 'trade_once' });
  assert.equal(buy().code, 'TRADE_UNAUTHORIZED');
  allow = true;
  assert.equal(buy().ok, true);
  assert.equal(buy().idempotentReplay, true);
  assert.equal(inv.getItemCount('hero', 'apple'), 1);
  assert.equal(ledger.getBalanceCp('hero'), 75);
  const thief = createActorId({ deterministicSeed: 'thief' });
  const incident = { eventId: 'theft_1', type: 'item.theft', actorId: thief, payload: {
    victimId: createActorId({ deterministicSeed: 'victim' }), sourceId: thief, factionId: 'town',
    domainId: 0, floorId: 0, origin: { x: .5, y: 0, z: 0 } } };
  assert.equal(residents.observeIncident(incident).ok, true);
  const observed = residents.witness.getObservation('theft_1');
  assert.ok(observed.reportId);
  assert.ok(observed.witnessIds.includes('vendor'));
  assert.ok(!observed.witnessIds.includes('upstairs'));
  residents.observeIncident(incident);
  assert.equal(residents.witness.getObservation('theft_1').reportId, observed.reportId);
  const saved = JSON.parse(JSON.stringify(captureServices(g)));
  restoreServices(g, saved);
  tickUnifiedWorld(g, 0, false);
  const returned = g.unifiedWorld.residents;
  assert.notEqual(returned, residents);
  assert.equal(returned.witness.getObservation('theft_1').reportId, observed.reportId);
  assert.equal(returned.executeTradeQuote(quote, { itemId: 'apple', quantity: 1, commandId: 'trade_once' }).code,
    'INVALID_QUOTE');
  assert.deepEqual(['hero', 'seller'].map(id => [inv.getItemCount(id, 'apple'), ledger.getBalanceCp(id)]),
    [[1, 75], [1, 125]]);
});

test('a live camp truce charges once through the dialogue and a stale room callback cannot pay', t => {
  const g = setup(t, { seed: { ecology: true } });
  const hero = g.party[0];
  hero.id = createActorId({ deterministicSeed: 'traveller' });
  const ledger = g.economyLedger = new EconomyLedger({ initialBalancesGp: { [hero.id]: 100 } });
  t.after(() => ledger.dispose());
  g.hud.showRegionBanner = () => {};
  installWorldBinding(g);
  const runtime = g.unifiedWorld = new UnifiedWorldRuntime(g);
  const pos = (x, z = 0) => ({ x, y: 0, z });
  const spawn = { campId: 'bridge', regionId: 'north', biomeId: 'frost', capacity: 2,
    ring: 'R3', allowedTiers: [0, 3], center: pos(0), radiusM: 35,
    anchors: ['lookout', 'command', 'fire', 'bed', 'shelter', 'route', 'escape']
      .map((kind, i) => ({ id: kind, kind, pos: pos(i), slots: 2, roofed: kind === 'shelter' })) };
  const roster = rollCamp(spawn, { species: SPECIES.goblin_scavenger, roll: () => .999 });
  const [chief, scout] = roster.actors;
  chief.pos = pos(0);
  scout.pos = pos(4);
  roster.records = [{ actorId: chief.actorId, morale: 45, expectedLoot: 100 }, { actorId: scout.actorId, morale: 38 }];
  runtime.wild.camps.dispose();
  const camps = runtime.wild.camps = new CampSimulation({ worldId, species: SPECIES, roll: () => .99,
    observe: id => id === chief.actorId ? [{ kind: 'sight', sourceId: hero.id, origin: pos(0, 2),
      simMs: 2500, strength: 1, occlusion: 0 }] : [] });
  camps.mount(spawn, roster);
  const clock = new WorldClock({ totalGameSeconds: 50400 });
  t.after(() => clock.dispose());
  const result = camps.step({ worldId, simMs: 2500, dtMs: 2500, tick: 1, revision: 3,
    gameSec: 50400, gameSeconds: 50400, interval: null, date: clock.getCalendarDate(),
    weather: 'clear', authority: 'solo', domainId: 0, floorId: 0, spatialRevision: 1 },
  [{ actorId: hero.id, alive: true, pos: pos(0, 2) }]);
  const offer = result.decisions.find(d => d.actorId === chief.actorId).dialogue;
  assert.ok(offer);
  runtime.simMs = 3000;
  runtime.wild.offer = offer;
  runtime.parley(offer);
  const accept = g.hud.view.choices[offer.optionIds.indexOf('ACCEPT_TOLL_TRUCE')].onSelect;
  g.multiplayerRuntime = { session: { roomId: 'elsewhere' } };
  accept();
  assert.equal(ledger.getBalanceGp(hero.id), 100);
  g.multiplayerRuntime = null;
  accept();
  accept();
  assert.equal(ledger.getBalanceGp(hero.id), 35);
  assert.equal(camps.parleyOutcome(spawn.campId).outcome, 'truce');
  assert.equal(runtime.wild.offer, null);
});

test('full roster keeps the human turn and issues just one opted-in companion command', t => {
  const g = setup(t, { seed: { tactics: true, delegatedTurnIds: ['ally'] } });
  const make = (id, faction, x, bonus) => Object.assign(createCharacter({ id, name: id, faction,
    position: point(x), level: 5, classId: 'fighter' }), { initiativeBonus: bonus, knownActions: ['basic_melee'] });
  g.party = [make('hero', 'party', 1, 100), make('ally', 'party', 0, 60),
    ...Array.from({ length: 22 }, (_, n) => make('guard_' + n, 'party', n + 2, 0))];
  const boss = Object.assign(make('boss', 'hostile', -1, 30), { isBoss: true, bossScriptId: 'script_1', hp: 150, maxHp: 150 });
  const service = g.combatService = new CombatService({ sessionId: 'watch', seed, enforceTurnOrder: true });
  t.after(() => service.dispose());
  service.startEncounter([...g.party, boss]);
  g.combat = service.engine;
  g.renderer3d.focusOn = () => {};
  installWorldBinding(g);
  const raid = roomWorldOptions(g, { worldId });
  assert.equal(raid.tactics, true);
  assert.equal(raid.getEffective, g.worldPorts.getEffective);
  assert.equal(roomWorldOptions(g, { worldId: 'other' }).tactics, undefined);
  const runtime = g.unifiedWorld = new UnifiedWorldRuntime(g);
  runtime.begin();
  assert.equal(runtime.raid.slots.size, 24);
  assert.equal(runtime.battle.canDelegateTurn('boss'), false);
  app._advanceIfAiTurn.call(g);
  assert.equal(g.selectedPartyId, 'hero');
  service.advanceTurnOnce({ expectedActorId: 'hero' });
  assert.equal(app._advanceIfAiTurn.call(g).ok, true);
  assert.equal(app._advanceIfAiTurn.call(g).status, 'duplicate');
  runtime.battle.tick(200);
  runtime.battle.tick(1400);
  runtime.battle.tick(500);
  assert.equal(g.combat.getActiveCombatant().id, 'boss');
  assert.equal(g.selectedPartyId, 'hero');
});

function wire(routes, localPeerId) {
  const listeners = new Set();
  return { localPeerId, state: 'HANDSHAKING', impairment: {},
    onMessage(fn) { routes.set(localPeerId, fn); return () => routes.delete(localPeerId); },
    onTransportReconnected(fn) { this.reconnect = fn; return () => { this.reconnect = null; }; },
    onStateChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    notifySessionPhase(next, phase) {
      const old = this.state;
      this.state = next;
      if (next !== old) for (const fn of listeners) fn(next, old, { phase });
    },
    getMetrics: () => ({}),
    send(raw, { targetPeerId } = {}) {
      const parsed = deserializeWirePacket(serializeWirePacket(raw));
      assert.equal(parsed.ok, true);
      let n = 0;
      for (const [id, receive] of routes) {
        if (id === localPeerId || (targetPeerId && targetPeerId !== '*' && targetPeerId !== id)) continue;
        queueMicrotask(() => receive({ ...parsed.packet, fromPeerId: localPeerId }));
        n++;
      }
      return n;
    } };
}

test('locked plant agreement and failed region commit survive logical drop and authenticated rejoin', async t => {
  const routes = new Map(), descriptor = { worldId, generatorVersion: 2 };
  const development = { version: 1, originSec: 7200, profiles: { maple: {
    profileId: 'grove', version: 1, form: 'tree', secondsPerAge: 86400, stages: [
      { minAge: 0, heightM: [1.6, 1.8], radiusM: [.55, .65], firstBranchM: [.6, .75],
        branchCount: [4, 5], leafDensity: [.55, .65], flex: [.22, .28] },
      { minAge: 1, heightM: [4.2, 4.6], radiusM: [1.45, 1.65], firstBranchM: [1.5, 1.8],
        branchCount: [7, 9], leafDensity: [.75, .85], flex: [.14, .18] },
    ] } } };
  const backing = new RegionDeltaStore({ worldId });
  let reject = false;
  const store = { synchronous: true, atomic: true, prepareOperation(key, op) {
    if (!reject) return backing.prepareOperation(key, op);
    return { ok: true, commit: () => ({ ok: false, reason: 'storage_denied' }), cancel: () => ({ ok: true }) };
  } };
  function endpoint(peer, asHost) {
    const g = setup(t, { seed: { dormant: true }, plants: { development } });
    const binding = installWorldBinding(g);
    assert.deepEqual(binding.joinRoomOptions(), {});
    const plants = new PlantWorld({ game: g }, g.worldPorts.plants);
    g.atomicWorld = { plants };
    const options = roomWorldOptions(g, descriptor);
    assert.equal(options.plantDevelopment.digest, plants.getDevelopmentStatus().digest);
    assert.equal(binding.joinRoomOptions().locked, true);
    assert.deepEqual(binding.joinRoomOptions({ worldId: 'other' }), {});
    const session = new HostAuthoritativeSession({ ...options, worldDescriptor: descriptor, localPeerId: peer,
      profileId: createProfileId({ deterministicSeed: peer }), passportId: createPassportId({ deterministicSeed: peer }),
      localActorId: createActorId({ deterministicSeed: peer }), transport: wire(routes, peer),
      ...(asHost ? { regionDeltaStore: store } : {}) });
    g.multiplayerRuntime = { session };
    t.after(async () => { await session.dispose(); plants.dispose(); });
    return { g, session };
  }
  const hostId = createPeerId({ deterministicSeed: 'host' }), guestId = createPeerId({ deterministicSeed: 'guest' });
  const roomId = createRoomId({ deterministicSeed: 'rain' });
  const { session: host, g: h } = endpoint(hostId, true);
  const { session: guest, g: c } = endpoint(guestId, false);
  const flush = () => new Promise(resolve => setImmediate(resolve));
  const region = { worldId, domainId: 0, floorId: 0, regionId: 'market' };
  await host.joinRoom(roomId, { ...h.worldBinding.joinRoomOptions(), role: 'host', regionId: 'market' });
  host.issueOuterWorldAccess({ guestPassportId: createPassportId({ deterministicSeed: guestId }) });
  await guest.joinRoom(roomId, { ...c.worldBinding.joinRoomOptions(), role: 'client', hostPeerId: hostId, regionId: 'market' });
  await flush();
  assert.ok(host.plantDevelopmentAgreement());
  assert.deepEqual(guest.plantDevelopmentAgreement(), host.plantDevelopmentAgreement());
  assert.equal(c.seedSession.sync().authority, 'guest');
  const spawn = await host.submitCommand('world/spawn_loot', { dropId: 'apple_1', itemId: 'apple', quantity: 1, regionId: 'market' });
  assert.equal(spawn.ok, true);
  await flush();
  reject = true;
  const rev = host.serverRevision;
  const actor = createActorId({ deterministicSeed: guestId });
  const pickup = () => guest.submitCommand('world/pickup_loot', { dropId: 'apple_1' });
  const failed = await pickup();
  assert.equal(failed.code, 'BLOCKED');
  assert.deepEqual(failed.events, []);
  host.registerSecretEncounter(region, 'hidden_gate', { hidden: true });
  assert.equal(host.revealSecretEncounter(region, 'hidden_gate', { shrineName: 'gate' }), null);
  assert.equal(host._secretEncountersById.get('hidden_gate').revealed, false);
  assert.equal(host.serverRevision, rev);
  assert.deepEqual(host.regionSubscriptionManager.flushPendingPatches(), []);
  guest.transport.notifySessionPhase('RECONNECTING', 'reconnecting');
  assert.equal(guest.plantDevelopmentAgreement(), null);
  host._handleClientLeaveOrDropOnHost(guestId, true);
  guest.transport.reconnect();
  await flush();
  assert.equal(guest.transport.state, 'CONNECTED');
  assert.deepEqual(guest.plantDevelopmentAgreement(), host.plantDevelopmentAgreement());
  assert.equal(guest.inventoryService.getItemCount(actor, 'apple'), 0);
  assert.equal(guest._worldLootDrops.get('apple_1').claimedByActorId, null);
  reject = false;
  assert.equal((await pickup()).ok, true);
  await flush();
  assert.equal((await pickup()).ok, false);
  assert.equal(host.inventoryService.getItemCount(actor, 'apple'), 1);
  assert.equal(guest.inventoryService.getItemCount(actor, 'apple'), 1);
});

test('startup, trade and cooking share one bag and restoring never grants the starter pantry again', t => {
  const g = setup(t);
  const item = 'ing_goldensheaf_flour';
  const initialIngredients = { [item]: 2 };
  const cooking = (g.fishingCookingManager = new FishingAndCookingManager({ seed, initialIngredients })).cooking;
  Object.assign(g, { inventory: [], tradeSystem: new SwordCoastTradeAndCaravanSystem({ worldSeed: seed }),
    _disposeTier0SessionServices: app._disposeTier0SessionServices, _ensureWorldClock: app._ensureWorldClock,
    getTier0Services: app.getTier0Services, _addItemToInventory: app._addItemToInventory,
    _makeInventoryRecord: app._makeInventoryRecord });
  t.after(() => { g._disposeTier0SessionServices(); cooking.dispose(); });
  app._initTier0SessionServices.call(g, { seedMode: 'create', starterItems: initialIngredients });
  assert.equal(g.tradeSystem.inventoryService, g.inventoryService);
  assert.equal(cooking.getIngredientCount(item), 2);
  app._grantLootOrIngredientItem.call(g, item, item, 1);
  assert.equal(g.inventoryService.getItemCount('hero', item), 3);
  assert.equal(cooking.getIngredientCount(item), 3);
  app._grantLootOrIngredientItem.call(g, item, item, 1, { skipTradeMirror: true });
  assert.equal(g.inventoryService.getItemCount('hero', item), 3);
  const instanceId = createInstanceId({ deterministicSeed: 'soup' });
  assert.equal(g.inventoryService.addItems('hero', [{ itemId: 'soup', quantity: 1, instanceId }]).ok, true);
  const tier0Services = captureServices(g);
  app._initTier0SessionServices.call(g, { seedMode: 'restore', starterItems: initialIngredients });
  assert.equal(cooking.getIngredientCount(item), 0);
  restoreServices(g, tier0Services);
  const gold = g.economyLedger.getBalanceGp('hero');
  app._restoreTradeState.call(g, { tier0Services, tradeState: { gold: 990, inventory: { soup: 8 } } });
  assert.equal(g.tradeSystem.gold, gold);
  assert.equal(g.tradeSystem.getPartyItemQuantity('soup'), 1);
  assert.equal(g.inventoryService.getEntryByInstanceId('hero', instanceId).id, 'soup');
  assert.equal(cooking.getIngredientCount(item), 3);
});

test('cooking publishes one portion, one receipt and a trace without granting a second trade item', t => {
  const g = setup(t, { seed: { trace: true } });
  const inv = g.inventoryService = new InventoryService();
  inv.ensureActor('hero', []);
  const cooking = (g.fishingCookingManager = new FishingAndCookingManager({
    seed, gameSeconds: () => g.worldClock.getTotalGameSeconds()
  })).cooking;
  t.after(() => { cooking.dispose(); inv.dispose(); });
  const catalog = [];
  Object.assign(g, { inventory: [], campaignStats: { dishesCookedCount: 0 }, steam: { achievements: { unlock() {} } },
    tradeSystem: { registerCustomItem: item => catalog.push(item), addItemToParty() { assert.fail('double credit'); } },
    _registerCookedDishInInventoryBox: app._registerCookedDishInInventoryBox,
    _consumeCookedDishFromInventoryBox: app._consumeCookedDishFromInventoryBox,
    _syncPartyV10Buffs() {}, _refreshActiveCookingModal() {}, _applyV18MealWeatherAndLabyrinthTacticalBuffs() {},
    audio: { playSpellOrAttack() {} } });
  g.hud.showRegionBanner = () => {};
  cooking.bindDomainServices({ actorId: 'hero', inventoryService: inv });
  cooking.onDishCooked(result => app._onDishCookedCompleted.call(g, result));
  const binding = installWorldBinding(g);
  const recipe = CULINARY_RECIPES.find(r => r.id === 'recipe_01_pan_seared_trout_lemongrass');
  cooking.unlockedRecipes.add(recipe.id);
  for (const ingredient of recipe.ingredients) cooking.addIngredient(ingredient, 1);
  const result = cooking.cookByRecipe(recipe.id, { forcedD20: 14, disableMasteryProc: true });
  assert.equal(result.ok, true, result.reason);
  const dish = result.dish;
  assert.equal(catalog.length, 1);
  assert.equal(inv.getItemCount('hero', dish.itemId), 1);
  assert.equal(g.inventory[0].dishUid, dish.uid);
  assert.equal(app._applyCookedMealToParty.call(g, dish.uid).ok, true);
  assert.equal(app._applyCookedMealToParty.call(g, dish.uid).ok, false);
  assert.equal(g.inventory.length, 0);
  assert.equal(inv.getItemCount('hero', dish.itemId), 0);
  const runtime = g.unifiedWorld = new UnifiedWorldRuntime(g);
  runtime.step(.06, false);
  assert.deepEqual(binding.lastResult.failedCommitted, []);
  assert.ok(g.seedSession.trace.snapshot().entries.length > 0);
  assert.equal(Object.hasOwn(captureServices(g), 'trace'), false);
});

test('the visible second line is single-use and a late suggestion cannot cross a room epoch', async t => {
  const responses = [];
  const g = setup(t, { seed: { residents: true, dialogue: { enabled: true, provider: 'ollama',
    endpoint: 'http://127.0.0.1:11434/api/generate',
    transport: () => new Promise(resolve => responses.push(resolve)) } },
    spatial: { revision: 1, check: () => true },
    dialogue: { contextFor: () => ({ facts: [], flags: [], performance: { inCombat: false, frameMs: Array(30).fill(16) } }) } });
  g.worldEntities.push(npc('vendor', 1));
  installWorldBinding(g);
  const runtime = g.unifiedWorld = new UnifiedWorldRuntime(g);
  runtime.step(.06, false);
  const talk = () => runtime.residents.act('vendor', 'talk');
  const first = talk();
  assert.equal(first.ok, true);
  assert.equal(g.hud.view.text, first.value.dialogue.lineZh);
  const before = runtime.residents.serialize();
  const next = '嗯，' + first.value.dialogue.lineZh;
  const answer = JSON.stringify({ lineZh: next, intent: 'CHAT' });
  assert.equal(responses.length, 1);
  responses.shift()(answer);
  await new Promise(resolve => setImmediate(resolve));
  const status = g.seedSession.presentation.getStatus();
  assert.equal(status.hasReadyLine, true, status.lastDropReason);
  g.hud.view.choices[0].onSelect();
  assert.equal(g.hud.view.text, next);
  assert.equal(g.seedSession.presentation.takeNextLine({ actorId: 'vendor' }), null);
  assert.deepEqual(runtime.residents.serialize(), before);
  g.hud.view.choices.at(-1).onSelect();
  assert.equal(talk().ok, true);
  const stale = g.hud.view;
  g.multiplayerRuntime = { session: { roomId: 'watch', role: 'client', worldEffectsStatus: { epoch: 1 } } };
  assert.equal(g.seedSession.sync().roomChanged, true);
  g.multiplayerRuntime.session.worldEffectsStatus.epoch++;
  assert.equal(g.seedSession.sync().roomChanged, true);
  responses.shift()(answer);
  await new Promise(resolve => setImmediate(resolve));
  stale.choices[0].onSelect();
  assert.equal(g.seedSession.presentation.getStatus().hasReadyLine, false);
  assert.notEqual(g.hud.view?.text, next);
});

test('failed opt-in prototype preparation never mounts or loses dormant site rows', async t => {
  const g = setup(t, { complexes: [{ siteId: 'incomplete', spec: {}, loadPrototypes: true }] });
  installWorldBinding(g);
  const runtime = g.unifiedWorld = new UnifiedWorldRuntime(g);
  const save = runtime.serialize();
  save.complexes = [{ siteId: 'old_site', planId: 'old_plan', revision: 1, changes: [] }];
  runtime.restore(save);
  await runtime.preparation;
  assert.equal(runtime.siteReview.ok, false);
  runtime.step(.06, false);
  assert.equal(runtime.complexes.active.size, 0);
  assert.deepEqual(runtime.serialize().complexes, save.complexes);
});

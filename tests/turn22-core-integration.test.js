import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';
import { CinderCrownSteamApp } from '../src/main.js';
import { createActorId, createPassportId, createPeerId, createWorldId } from '../src/core/IdentityIds.js';
import { directorWorldOptions, installWorldBinding, validateSeedEntry } from '../src/app/WorldSystemBinding.js';
import { createWebChunkWorker } from '../src/app/WebChunkWorker.js';
import { captureServices, restoreServices } from '../src/app/SessionServices.js';
import { UnifiedWorldRuntime } from '../src/app/UnifiedWorldRuntime.js';
import { ComplexWorld } from '../src/app/ComplexWorld.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { CULINARY_RECIPES, FishingAndCookingManager } from '../src/systems/FishingAndCookingSystem.js';
import { createAdventurersGuildSystem, GUILD_NPCS } from '../src/systems/AdventurersGuildSystem.js';

const seed = 'ash-crossing';
const identity = { deterministicSeed: seed };
const worldId = createWorldId(identity), actorId = createActorId(identity);
const passportId = createPassportId(identity), peerId = createPeerId(identity);
const regionId = 'reg_ash', campaignId = 'camp_ash', sessionId = 'solo_ash';
const partition = { worldId, domainId: 0, floorId: 0 };
const key = { ...partition, regionId };
const event = (type, commandId, fields) => Object.freeze({
  ...partition, sessionId, type, commandId, gameDay: 1, campaignId, ...fields,
});
const start = event('start', 'open', { regionId });
const relief = event('contribute', 'soup', { supplyKind: 'hot_porridge', quantity: 3 });

function setup(t, ports = {}) {
  const game = Object.assign(Object.create(CinderCrownSteamApp.prototype), {
    activeWorldId: worldId, activePassportId: passportId, _activeSessionId: sessionId, seed,
    worldPorts: ports, party: [{ id: actorId, hp: 20, maxHp: 20, isPlayer: true, position: new Vector3() }],
    combat: { inCombat: false, combatants: new Map(), round: 0 }, worldEntities: [], activePaths: new Map(),
    worldClock: new WorldClock({ totalGameSeconds: 36000 }),
    regionDeltaStore: new RegionDeltaStore({ worldId, nowMs: () => 1000 }),
    inventoryService: new InventoryService(), _applyOverskillBonusesToUnit() {}, _spawnUnitEntity(unit) {
      return { id: unit.id, unit, mesh: new Group() };
    },
    _getActivePassportRecord: () => null, getActiveRealmPolicy: () => ({}),
  });
  game.inventoryService.ensureActor(actorId, []);
  game.fishingCookingManager = new FishingAndCookingManager({ seed,
    gameSeconds: () => game.worldClock.getTotalGameSeconds() });
  game._bindWarfrontDirector();
  installWorldBinding(game);
  t.after(() => {
    game.unifiedWorld?.dispose();
    game._disposeTier0SessionServices();
    game.fishingCookingManager.cooking.dispose();
    game.worldClock.dispose();
    assert.equal(game.worldPorts, ports);
  });
  return game;
}

function localAdapter() {
  return { subscriptions: 0, releases: 0, subscribe(dispatch) {
    this.dispatch = dispatch;
    this.subscriptions++;
    return () => { this.releases++; };
  } };
}

function harvest(game) {
  const bag = game.inventoryService;
  const added = bag.addItems(actorId, [{ id: 'sweet_forest_berry', quantity: 1 }, { id: 'herb', quantity: 2 }],
    { commandId: 'port/yield/ash' });
  const port = subjectKey({ worldId, kind: 'port', id: JSON.stringify(['bush', 'fruit']) });
  const eater = subjectKey({ worldId, kind: 'actor', id: actorId });
  const fact = worldFact({ type: 'world.yield_collected', actorId, eventId: 'pick', gameSec: 36000,
    sourceKey: port, targetKey: eater, payload: { hostId: 'bush', portId: 'fruit', verb: 'gather',
      via: 'gather', from: ['grove'], conditions: ['fruit_ripe'], items: added.itemsAdded } });
  const send = game.worldPorts.atomic.onFact;
  assert.equal(send({ ...fact, eventId: 'wrong', sourceKey: eater, targetKey: port }).ok, false);
  assert.equal(send(fact).accepted, true);
  assert.equal(send(fact).duplicate, true);
  game.worldBinding.step({ tickId: 1, simMs: 50 }, true);
  assert.equal(game.worldConsequences.snapshot().records.length, 2);
  assert.equal(bag.getItemCount(actorId, 'sweet_forest_berry'), 1);
  assert.equal(bag.getItemCount(actorId, 'herb'), 2);
}

test('port harvest, contested relief, catch-up, same-world rebind and receipt replay share one history', t => {
  const adapter = localAdapter(), g = setup(t, { warfront: adapter });
  const director = g.warfrontAndCalamityDirector, store = g.regionDeltaStore;
  assert.equal(director.mode, 'shared');
  assert.equal(captureServices(g).warfront, undefined);
  harvest(g);
  store.subscribePeer({ peerId, regionKey: key });
  const send = adapter.dispatch;
  for (const item of [start, event('advance', 'a1'), event('advance', 'a2')]) {
    const result = send(item);
    assert.equal(result.ok, true, result.reason);
  }
  const draft = director.prepareContributeReliefOrRebuild({ campaignId, passportId, actorId,
    commandId: relief.commandId, gameDay: 1, supplyKind: 'hot_porridge', quantity: 3 });
  assert.equal(draft.ok, true, draft.reason);
  const merchant = store.appendOperation(key, { kind: 'merchant.stock.changed', entityId: 'stall_1',
    gameSeconds: 36000, payload: { itemId: 'timber', stock: 19 } });
  assert.equal(draft.commit().reason, 'stale_base_revision');
  assert.equal(director.getCampaignSnapshot(campaignId).contributionCount, 0);
  const paid = send(relief);
  assert.equal(paid.ok, true, paid.reason);
  assert.equal(paid.stageAdvanced, true);
  assert.equal(paid.deltaPatch.baseHash, merchant.resultHash);
  assert.equal(paid.rewardRequests.length, 1);
  assert.equal(paid.rewardRequests[0].granted, false);
  const frame = store.buildDeltaSyncFrameForPeer(peerId);
  assert.equal(frame.regionPatches.at(-1).toRevision, paid.deltaPatch.toRevision);
  // RegionDelta includes operation attribution. Neither public payloads nor
  // the catch-up frame may carry the private journal or a claim ticket.
  for (const patch of frame.regionPatches) for (const op of patch.operations)
    assert.ok(!JSON.stringify(op.payload).includes(passportId));
  assert.ok(!JSON.stringify(frame).includes(paid.rewardRequests[0].claimKey));
  assert.ok(!JSON.stringify(frame).includes('journalNoteZh'));
  const saved = captureServices(g);
  validateSeedEntry(g, { worldId, seed }, { tier0Services: saved });
  g._bindWarfrontDirector();
  installWorldBinding(g);
  assert.equal(director.disposed, true);
  assert.equal(send(relief).reason, 'stale_warfront_session');
  assert.equal(g.getWave8RuntimeSummary().warfrontCampaigns[0].stage, 'postwar_rebuild');
  restoreServices(g, saved);
  const replay = adapter.dispatch(relief);
  assert.equal(replay.replay, true, replay.reason);
  assert.equal(replay.rewardRequests[0].claimKey, paid.rewardRequests[0].claimKey);
  assert.equal(store.getRegionSnapshot(key).revision, paid.deltaPatch.toRevision);
  assert.equal(g.inventoryService.getItemCount(actorId, 'herb'), 2);
  assert.equal(g.warfrontAndCalamityDirector.getCampaignSnapshot(campaignId).contributionCount, 1);
  assert.equal(adapter.dispatch({ ...relief, quantity: 2 }).ok, false);
  assert.equal(adapter.releases, 1);
});

test('warfront preflight rejects bad identities before teardown and rolls back with later slices', t => {
  const adapter = localAdapter(), g = setup(t, { warfront: adapter });
  const before = captureServices(g);
  assert.ok(adapter.dispatch(start).ok);
  const saved = captureServices(g);
  const check = warfront => validateSeedEntry(g, { seed, worldId }, { tier0Services: { warfront } });
  assert.throws(() => check({ ...saved.warfront, version: 99 }));
  assert.throws(() => check({ ...saved.warfront, floorId: 2 }));
  assert.throws(() => check({ ...saved.warfront, worldId: createWorldId({ deterministicSeed: 'other' }) }));
  let reads = 0;
  assert.throws(() => check({ get version() { reads++; return 1; } }));
  assert.equal(reads, 0);
  assert.throws(() => restoreServices(g, { ...before, atomicWorld: { resources: {} } }), /Unpaired/);
  assert.deepEqual(captureServices(g).warfront, saved.warfront);
  const cold = setup(t);
  restoreServices(cold, saved);
  assert.equal(cold.warfrontAndCalamityDirector.writeBlocked, true);
  assert.equal(cold.regionDeltaStore.getRegionSnapshot(key), null);
  assert.deepEqual(captureServices(cold).warfront, saved.warfront);
});

test('only scoped solo callbacks mutate and old callbacks cannot resume after a room or exit', t => {
  const a = localAdapter(), g = setup(t, { warfront: a });
  const send = a.dispatch;
  for (const bad of [{ floorId: 1 }, { sessionId: 'other' }, { worldId: 'other' }, { type: 'dispose' },
    { authority: 'host' }, { payload: start }, { passportId }]) assert.equal(send({ ...start, ...bad }).ok, false);
  assert.equal(send(start).ok, true);
  g.multiplayerRuntime = { session: { role: 'client', roomId: 'friends' } };
  assert.equal(send(relief).reason, 'unverified_room_stream');
  g.worldBinding.ensure();
  assert.equal(a.releases, 1);
  assert.equal(g.warfrontAndCalamityDirector, null);
  assert.ok(g.pendingWarfrontState);
  g.multiplayerRuntime = null;
  g.worldBinding.ensure();
  assert.equal(a.subscriptions, 2);
  assert.equal(send(relief).ok, false);
  assert.equal(a.dispatch(start).replay, true);
  g.worldBinding.dispose();
  assert.equal(a.releases, 2);
  assert.equal(a.dispatch(start).ok, false);
  const bad = setup(t, { warfront: { subscribe(fn) { this.retained = fn; } } });
  assert.equal(bad.worldBinding.lastError, 'invalid_warfront_subscription');
  assert.equal(bad.worldPorts.warfront.retained(start).ok, false);
});

test('Wave8 switches the shared store and discards the outgoing campaign and subscription', t => {
  const adapter = localAdapter(), g = setup(t, { warfront: adapter });
  const old = g.warfrontAndCalamityDirector, send = adapter.dispatch;
  assert.equal(send(start).ok, true);
  const nextWorld = createWorldId({ deterministicSeed: 'island' });
  const services = g._initWave8Services({ seed: 'island', worldId: nextWorld, localStorage: null });
  assert.equal(adapter.releases, 1);
  assert.equal(old.disposed, true);
  assert.equal(services.warfrontAndCalamityDirector.mode, 'shared');
  assert.equal(services.regionDeltaStore.worldId, nextWorld);
  assert.deepEqual(services.warfrontAndCalamityDirector.listCampaignSnapshots(), []);
  g._activeSessionId = 'solo_island';
  installWorldBinding(g);
  const fresh = { ...start, worldId: nextWorld, sessionId: g._activeSessionId };
  assert.equal(send(fresh).reason, 'stale_warfront_session');
  assert.equal(adapter.dispatch(start).reason, 'warfront_scope_mismatch');
  const result = adapter.dispatch(fresh);
  assert.equal(result.ok, true);
  assert.equal(result.deltaPatch.fromRevision, 0);
  assert.ok(result.deltaPatch.operations.length > 0);
  assert.equal(g.regionDeltaStore.getRegionSnapshot({ ...key, worldId: nextWorld }).revision,
    result.deltaPatch.toRevision);
});

test('a real serving reaches unit and HUD once, expires, and cannot fall back to a stale mirror', t => {
  const g = setup(t), c = g.fishingCookingManager.cooking;
  const recipe = CULINARY_RECIPES.find(r => r.id === 'recipe_01_pan_seared_trout_lemongrass');
  c.unlockedRecipes.add(recipe.id);
  for (const ingredient of recipe.ingredients) c.addIngredient(ingredient, 1);
  const dish = c.cookByRecipe(recipe.id, { forcedD20: 14, disableMasteryProc: true }).dish;
  const eat = () => c.consumeMeal(dish.uid, { actorId, commandId: 'meal_1' });
  assert.equal(eat().ok, true);
  assert.equal(eat().idempotentReplay, true);
  g.worldBinding.step({ tickId: 1, simMs: 50 }, true);
  const projection = g._partyMealProjection();
  assert.equal(projection.source, 'committed', projection.reason);
  assert.equal(projection.travel, 'warmth');
  g.party[0].mealCritBonusPct = 50;
  g._syncPartyV10Buffs();
  assert.equal(g.activeMealBuff.dishName, projection.hud.dishName);
  assert.equal(g.party[0].activeMealBuff.id, recipe.id);
  assert.equal(g.party[0].mealCritBonusPct, projection.combat.critChancePct);
  g._projectUnitMeal(g.party[0], { ...projection.combat, critChancePct: 2 });
  assert.equal(g.party[0].mealCritBonusPct, 0);
  const old = g.activeMealBuff;
  g.worldClock.advanceBy(86400, 'exploration');
  g.worldBinding.step({ tickId: 2, simMs: 100 }, true);
  g.activeMealBuff = old;
  assert.equal(g.worldBinding.travelEffect(), false);
  g._syncPartyV10Buffs();
  assert.equal(g.activeMealBuff, null);
  assert.equal(g.party[0].activeMealBuff, null);
  const corrupt = { ...c.serialize(), activeMealReceipt: { bad: true } };
  c.deserialize(corrupt);
  assert.equal(g._partyMealProjection().source, 'invalid');
});

test('a paid tavern serving survives guild save and expires without a second debit or a recipe fallback', t => {
  const g = setup(t);
  g._syncHud = () => {};
  g.hud = { showRegionBanner() {} };
  g.guildSystem = createAdventurersGuildSystem({ worldSeed: seed, initialDay: 1 });
  const feast = GUILD_NPCS.chef_balto.dailyFeasts[0];
  const order = g._buildGuildCallbacks().onOrderTavernFeast;
  g.gold = 0;
  assert.equal(order(feast.id).ok, false);
  assert.equal(g.activeMealBuff, undefined);
  g.gold = 50000;
  assert.equal(order('unknown_feast').ok, false);
  const hero = g.party.pop();
  assert.equal(order(feast.id).reason, 'invalid_serving_context');
  assert.equal(g.gold, 50000);
  assert.equal(g.guildSystem.activeTavernFeastBuff, null);
  g.party.push(hero);
  const paid = order(feast.id);
  assert.ok(paid.ok);
  assert.equal(g.gold, 50000 - paid.goldCost);
  assert.equal(g._partyMealProjection().source, 'committed');
  const state = structuredClone(g.guildSystem.serializeState());
  g.guildSystem.deserializeState(state);
  assert.equal(g._partyMealProjection().hud.dishUid, paid.feastBuff.serving.dishUid);
  g.worldClock.advanceBy(paid.feastBuff.durationGameSeconds, 'exploration');
  g._syncPartyV10Buffs();
  assert.equal(g.activeMealBuff, null);
  assert.equal(g.gold, 50000 - paid.goldCost);
});

test('browser factory is lazy, scoped to explicit streaming, and honors injected choices', t => {
  const original = ['Worker', 'window'].map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  t.after(() => {
    for (const [k, d] of original) if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k];
  });
  let built = 0;
  globalThis.window = {};
  globalThis.Worker = class { constructor(url, opts) { built++; this.url = url; this.opts = opts; } };
  const get = (streaming, extra) => directorWorldOptions({ worldPorts: { streaming }, ...extra }).streaming;
  const enabled = Object.freeze({ enabled: true });
  assert.equal(get().enabled, false);
  assert.equal(get(enabled, { _isHeadless: true }).enabled, false);
  assert.equal(get(enabled, { renderer3d: { isSoftwareRenderer: true } }).enabled, false);
  assert.equal(get(enabled).workerFactory, createWebChunkWorker);
  assert.equal(get({ enabled: true, workerBackend: 'microtask' }).workerFactory, undefined);
  const factory = () => null;
  assert.equal(get({ enabled: true, workerFactory: factory }).workerFactory, factory);
  assert.equal(built, 0);
  const worker = get({ enabled: true, workerUrl: '/chunks.js' }).workerFactory(2);
  assert.equal(worker.url, '/chunks.js');
  assert.equal(worker.opts.type, 'module');
  assert.equal(built, 1);
  delete globalThis.Worker;
  assert.equal(get(enabled).workerFactory, undefined);
});

test('absent and disabled keep identical legacy draws and saves, pilot preparation alone requests real builds', async t => {
  function run(ports, split) {
    const draws = [];
    const g = setup(t, { ...ports, densityByRing: { R1: 8, R2: 8, R3: 8 },
      roll(k) { draws.push(k); return .25; } });
    g.macroGraph = { sampleMacro: () => ({ biome: 'highland_meadow', height: 2, walkableY: 2, slope: 0 }) };
    const w = g.unifiedWorld = new UnifiedWorldRuntime(g);
    if (split) w.step(.025, false);
    w.step(split ? .025 : .05, false);
    const save = captureServices(g);
    assert.equal(save.warfront, undefined);
    assert.equal(w.preparation, undefined);
    assert.ok(draws.length > 0);
    return { draws, wild: save.unifiedWorld.wild, tick: w.tickId, time: g.worldClock.getTotalGameSeconds() };
  }
  assert.deepEqual(run({}, false), run({ streaming: { enabled: false }, complexes: [], avatarExpressions: false }, true));
  const prepare = t.mock.method(ComplexWorld.prototype, 'prepare', async () => ({ ok: false, reason: 'missing_review' }));
  const g = setup(t, { complexes: [{ spec: { id: 'courtyard_hotel' }, loadPrototypes: true, siteId: 'trial' }] });
  const w = g.unifiedWorld = new UnifiedWorldRuntime(g);
  await w.preparation;
  assert.deepEqual(prepare.mock.calls[0].arguments, [{ buildModules: true }]);
  assert.equal(w.siteReview.reason, 'missing_review');
  assert.equal(w.complexes.active.size, 0);
  const mixed = setup(t, { complexes: [
    { spec: { id: 'palace_precinct' }, loadPrototypes: true }, { spec: { id: 'other' }, pilot: true },
  ] });
  mixed.unifiedWorld = new UnifiedWorldRuntime(mixed);
  await mixed.unifiedWorld.preparation;
  assert.deepEqual(prepare.mock.calls[1].arguments, [{}]);
});

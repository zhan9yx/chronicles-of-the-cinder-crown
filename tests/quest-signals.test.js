import test from 'node:test';
import assert from 'node:assert/strict';
import { compileQuestSignals } from '../src/domain/quests/signals/QuestSignals.js';
import { SignalWindow } from '../src/domain/quests/signals/SignalWindow.js';
import { hooks } from '../src/domain/quests/seed/SeedQuestSchema.js';
import { port } from '../src/domain/quests/seed/StoryBuilder.js';
import { createSeedRuntime } from '../src/app/SeedQuestRuntimeAdapter.js';
import { gameHour, readQuestContext, weatherAt } from '../src/app/SeedQuestTelemetry.js';
import { portLandmark } from '../src/app/SeedQuestScene.js';
import { seedQuests } from '../src/content/quest_packs/index.js';
import { createPassportId, createWorldId } from '../src/core/IdentityIds.js';
import { QuestWorldBinder } from '../src/domain/quests/seed/QuestWorldBinder.js';
import { WorldSeedQuestDirector } from '../src/domain/quests/seed/WorldSeedQuestDirector.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { WorldRarityBudgetManager } from '../src/domain/encounters/WorldRarityBudgetManager.js';
import { RewardGrantService, ensurePassportRewardSlices } from '../src/domain/rewards/index.js';
import { seedRewardCatalog } from '../src/domain/quests/seed/SeedRewards.js';

const actorId = createPassportId({deterministicSeed:'angler'});
const fishing = {id:'storm_catch', eventType:'catch', hook:'fished_during_storm',
  where:{weather:'storm'}, withinHours:24};
const auction = {id:'auction_inspection', eventType:'interact', hook:'read_auction_marks',
  where:{locationId:'auction_hall', interaction:'inspect', explicit:true, withinMeters:8}, withinHours:24};
const {match} = compileQuestSignals([fishing, auction], hooks);
const storm = {actorId, weather:'storm'};
const inspection = {actorId, locationId:'auction_hall', interaction:'inspect', explicit:true, distanceM:6};
const caught = {eventId:'catch_1', type:'catch', actorId, gameHour:23.5, payload:{fishId:'brook_fish'}};
const inspected = {eventId:'visit_1', type:'interact', actorId, gameHour:23.5, payload:{}};
const signal = {eventId:caught.eventId, actorId, gameHour:23.5, hook:fishing.hook, withinHours:24};
const marks = {...signal, eventId:inspected.eventId, hook:auction.hook};
const roundTrip = data => JSON.parse(JSON.stringify(data));

test('only a completed catch under host storm weather matches, independent of dialogue and payload', () => {
  assert.deepEqual(match(caught, storm), [signal]);
  const forged = {...caught, payload:{weather:'storm', hook:fishing.hook, actorId, text:'fished_during_storm'}};
  for (const weather of ['rain', 'snow', 'clear', 'fog', undefined])
    assert.deepEqual(match(forged, {actorId, weather}), []);
  for (const type of ['cast', 'dialogue', 'fished_during_storm', 'combat/hit'])
    assert.deepEqual(match({...forged, type}, storm), []);
  assert.deepEqual(match({...forged, actorId:'visitor'}, storm), []);
  assert.deepEqual(match(inspected, {...inspection, actorId:'visitor'}), []);
});

test('auction inspection requires the right landmark, explicit action and strict eight metre range', () => {
  const forged = {...inspected, payload:{...inspection}};
  for (const change of [{locationId:'angling_pier'}, {interaction:'walk'}, {interaction:undefined},
    {explicit:false}, {explicit:1}, {explicit:undefined}, {distanceM:8}, {distanceM:-1}, {distanceM:NaN},
    {distanceM:Infinity}, {distanceM:'1'}, {distanceM:undefined}])
    assert.deepEqual(match(forged, {...inspection, ...change}), []);
  for (const type of ['nearby', 'reach', 'dialogue', 'idle'])
    assert.deepEqual(match({...forged, type}, inspection), []);
  for (const distanceM of [0, 7.999]) assert.deepEqual(match(inspected, {...inspection, distanceM}), [marks]);
});

test('compile rejects partial, duplicate, ungranted and unsafe rules before exposing a plan', () => {
  const other = {...fishing, id:'other'};
  for (const bad of [null, fishing, {...other, id:''}, {...other, eventType:'*'}, {...other, hook:'unknown'},
    {...other, reward:'gold'}, {...other, where:null}, {...other, where:[]}, {...other, where:{}},
    {...other, eventType:'talk'}, {...auction, eventType:'nearby'},
    ...[{explicit:false}, {interaction:'wait'}, {locationId:'road'}, {withinMeters:9}, {withinMeters:0},
      {withinMeters:Infinity}, {withinMeters:'8'}].map(changes => ({...auction, where:{...auction.where, ...changes}}))])
    assert.throws(() => compileQuestSignals([fishing, bad], hooks), TypeError);
  assert.throws(() => compileQuestSignals([fishing], new Set([auction.hook])), TypeError);
  assert.throws(() => compileQuestSignals([fishing], fishing.hook), TypeError);
  assert.throws(() => compileQuestSignals([], ['constructor']), TypeError);
  assert.throws(() => compileQuestSignals(null, hooks), TypeError);
});

test('conditions cannot call scripts, inspect private fields or walk inherited paths', () => {
  let calls = 0;
  const run = () => { calls++; return true; };
  const base = {id:'stag', eventType:'tend', hook:'tended_stag', withinHours:1};
  for (const where of [run, {weather:run}, {predicate:run}, {regionId:{eq:port}}, {hiddenLuck:1},
    {'payload.weather':'storm'}, {text:'inspect'}, {interaction:/inspect/}, {constructor:'catch'},
    JSON.parse('{"__proto__":{"weather":"storm"}}'), Object.create({weather:'storm'}),
    {get weather() { return run(); }}])
    assert.throws(() => compileQuestSignals([{...base, where}], hooks), TypeError);
  assert.deepEqual(match(caught, {actorId, get weather() { return run(); }}), []);
  assert.equal(calls, 0);
});

test('matching is independent of declaration order and subsequent edits to rule inputs or results', () => {
  const rules = [
    {...fishing, id:'z', withinHours:8},
    {...fishing, id:'a', where:{weather:'storm', regionId:port, fishId:'brook_fish'}},
    {id:'b', eventType:'catch', hook:'river_catch', where:{regionId:port}, withinHours:2},
  ];
  const allowed = new Set([fishing.hook, 'river_catch']);
  const first = compileQuestSignals(rules, allowed);
  const second = compileQuestSignals([...rules].reverse(), allowed);
  const host = Object.freeze({...storm, regionId:port});
  const event = Object.freeze({...caught, payload:Object.freeze({...caught.payload})});
  rules[1].where.weather = 'rain';
  rules[1].withinHours = 0;
  allowed.clear();
  const both = [signal, {...signal, hook:'river_catch', withinHours:2}];
  const result = first.match(event, host);
  assert.deepEqual(result, both);
  result[0].hook = 'edited';
  assert.deepEqual(first.match(event, host), both);
  assert.deepEqual(second.match(event, host), both);
  assert.deepEqual(first.match({...event, payload:{}}, host), [both[1], {...signal, withinHours:8}]);
  assert.deepEqual(first.match(event, storm), [{...signal, withinHours:8}]);
  const window = new SignalWindow({maxEntries:2});
  for (const row of both) assert.equal(window.record(row).recorded, true);
  assert.deepEqual(window.recent(actorId, 24), [fishing.hook, 'river_catch']);
  assert.deepEqual(window.recent(actorId, 25.5), [fishing.hook]);
});

test('invalid event envelopes and missing host identities fail closed', () => {
  for (const change of [{eventId:''}, {eventId:1}, {type:null}, {actorId:' '}, {gameHour:-1},
    {gameHour:NaN}, {gameHour:'23'}, {gameHour:Infinity}, {payload:[]}, {payload:null}])
    assert.deepEqual(match({...caught, ...change}, storm), {ok:false, reason:'invalid_event'});
  assert.deepEqual(match(null, storm), {ok:false, reason:'invalid_event'});
  for (const host of [undefined, {}, {actorId:0}, Object.create(storm)])
    assert.deepEqual(match(caught, host), {ok:false, reason:'invalid_context'});
});

test('private telemetry, inventory, dialogue, executable fields and raw payload stay outside the window', () => {
  const secrets = {playerProfile:{hiddenLuck:.86}, worldSeed:'private', inventory:['one'], reward:'claimed',
    text:'dialogue', get scene() { throw Error('Scene access'); }};
  const rows = match({...caught, payload:secrets}, {actorId, weather:'storm', privateData:secrets});
  assert.deepEqual(rows, [signal]);
  const window = new SignalWindow({maxEntries:2});
  const input = {...rows[0], payload:secrets, privateData:secrets};
  assert.equal(window.record(input).recorded, true);
  input.gameHour = 42;
  const save = window.serialize();
  assert.deepEqual(save, {version:1, entries:[signal]});
  save.entries[0].hook = 'other';
  assert.deepEqual(window.recent(actorId, 24), [fishing.hook]);
  assert.ok(window.restore({version:1, entries:[{...marks, context:secrets}]}).ok);
  assert.deepEqual(roundTrip(window.serialize()), {version:1, entries:[marks]});
});

test('invalid hours, capacity, signal and query data never alter the retained facts', () => {
  const window = new SignalWindow({maxEntries:1});
  window.record(signal);
  for (const value of [0, -1, NaN, Infinity, -Infinity, null, undefined, '24']) {
    assert.throws(() => compileQuestSignals([{...fishing, withinHours:value}], hooks), RangeError);
    assert.throws(() => new SignalWindow({maxEntries:value}), RangeError);
    assert.deepEqual(window.record({...marks, withinHours:value}), {ok:false, reason:'invalid_signal'});
  }
  for (const maxEntries of [1.5, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => new SignalWindow({maxEntries}), RangeError);
  for (const row of [null, {}, {...marks, hook:'__proto__'}, {...marks, actorId:''}, {...marks, eventId:' '},
    {...marks, gameHour:-1}, {...marks, gameHour:NaN}, {...marks, gameHour:Infinity}])
    assert.deepEqual(window.record(row), {ok:false, reason:'invalid_signal'});
  for (const args of [['', 1], [actorId, -1], [actorId, Infinity], [actorId, NaN], [actorId, '1']])
    assert.deepEqual(window.recent(...args), {ok:false, reason:'invalid_query'});
  assert.deepEqual(window.serialize().entries, [signal]);
});

test('out-of-order facts, fractional hours, actor isolation and rewinding queries use event time', () => {
  const window = new SignalWindow({maxEntries:4});
  for (const row of [signal, {...marks, gameHour:0, withinHours:.5},
    {...signal, eventId:'older', gameHour:2}, {...signal, actorId:'visitor', gameHour:0, withinHours:1}])
    assert.ok(window.record(row).recorded);
  assert.deepEqual(window.recent(actorId, 0), [auction.hook]);
  assert.deepEqual(window.recent(actorId, .499), [auction.hook]);
  assert.deepEqual(window.recent(actorId, .5), []);
  assert.deepEqual(window.recent('visitor', .5), [fishing.hook]);
  assert.deepEqual(window.recent('visitor', 1), []);
  assert.deepEqual(window.recent(actorId, 24), [fishing.hook]);
  assert.deepEqual(window.recent(actorId, 47.5), []);
  assert.deepEqual(window.recent(actorId, 47.499), [fishing.hook]);
  assert.deepEqual(window.recent(actorId, 2), [fishing.hook]);
});

test('capacity retains newest facts with stable ties, including late deliveries and subsequent evictions', () => {
  const rows = ['a', 'c', 'b'].map(eventId => ({...signal, eventId}));
  const older = {...marks, gameHour:20};
  for (const order of [rows, [...rows].reverse(), [rows[1], rows[0], rows[2]]]) {
    const window = new SignalWindow({maxEntries:2});
    for (const row of order) window.record(row);
    assert.deepEqual(window.record(older), {ok:true, recorded:false});
    assert.deepEqual(window.serialize().entries, [rows[2], rows[1]]);
    assert.equal(window.record({...rows[2], gameHour:70}).recorded, false);
    assert.equal(window.record({...marks, gameHour:24}).recorded, true);
    assert.deepEqual(window.serialize().entries.map(row => row.eventId), ['c', marks.eventId]);
  }
});

test('a cross-day JSON restore preserves expiry, deduplication and actor ownership', () => {
  const first = new SignalWindow({maxEntries:3});
  first.record(signal);
  first.record({...marks, actorId:'visitor', gameHour:24.25});
  const save = roundTrip(first.serialize());
  const next = new SignalWindow({maxEntries:3});
  next.record({...marks, gameHour:1});
  assert.deepEqual(next.restore(save), {ok:true});
  assert.deepEqual(next.restore(save), {ok:true});
  save.entries[0].gameHour = 0;
  assert.deepEqual(next.serialize(), first.serialize());
  assert.deepEqual(next.recent(actorId, 24.25), [fishing.hook]);
  assert.deepEqual(next.recent('visitor', 24.25), [auction.hook]);
  assert.deepEqual(next.record(signal), {ok:true, recorded:false});
  assert.deepEqual(next.recent(actorId, 47.5), []);
  assert.equal(next.record({...signal, gameHour:48, withinHours:99}).recorded, false);
  assert.deepEqual(next.recent(actorId, 48), []);
  assert.deepEqual(next.serialize(), first.serialize());
});

test('bad versions, corrupt rows, duplicate identities and oversized saves are rejected atomically', () => {
  const window = new SignalWindow({maxEntries:2});
  window.record(signal);
  const before = window.serialize();
  for (const data of [null, {}, {version:2, entries:[]}, {version:1, entries:'bad'},
    ...[[marks, {...signal, withinHours:0}], [marks, {...marks, gameHour:88}], [marks, null],
      [marks, signal, {...signal, actorId:'other'}], new Array(1)].map(entries => ({version:1, entries}))]) {
    assert.deepEqual(window.restore(data), {ok:false, reason:'invalid_snapshot'});
    assert.deepEqual(window.serialize(), before);
  }
  assert.ok(window.restore({version:1, entries:[]}).ok);
  assert.deepEqual(window.recent(actorId, 24), []);
});

test('disposal is terminal and idempotent, a new session can reuse the same event identity', () => {
  const previous = new SignalWindow({maxEntries:1});
  const next = new SignalWindow({maxEntries:1});
  previous.record(signal);
  const save = previous.serialize();
  assert.deepEqual(next.recent(actorId, 24), []);
  previous.dispose();
  previous.dispose();
  assert.deepEqual(previous.recent(actorId, 24), []);
  assert.deepEqual(previous.serialize().entries, []);
  assert.deepEqual(previous.record(signal), {ok:false, reason:'disposed'});
  assert.deepEqual(previous.restore(save), {ok:false, reason:'disposed'});
  assert.ok(next.record(signal).recorded);
});

function session() {
  const worldSeed = 'signal_test', worldId = createWorldId({deterministicSeed:worldSeed});
  const passport = ensurePassportRewardSlices({passportId:actorId, version:1, identity:{name:'瑞安'}}, actorId);
  const rewards = new RewardGrantService({defaultWorldId:worldId, defaultWorldSeed:worldSeed,
    rewardCatalog:seedRewardCatalog});
  rewards.registerPassport(passport);
  const budget = new WorldRarityBudgetManager({worldId, worldSeed});
  const quests = new QuestService();
  const hub = {hubId:port, worldOrigin:{x:0, y:6, z:0}};
  const hall = portLandmark(hub, 'auction_hall');
  const hero = {position:{x:hall.x, y:6, z:hall.z + 6}, abilities:{WIS:14, DEX:16}};
  const game = {
    questService:quests, rewardGrantService:rewards, worldRarityBudgetManager:budget,
    worldDirector:{macroGraph:{fixedCoreHubs:[hub], classifyTopologyLayerAt:() => 'L0_fixed_core'}},
    _getActivePassportRecord:() => passport, getActiveRealmPolicy:() => ({realmScope:'shared_hub_public'}),
    rareEncounterEngine:{exportPrivateFortuneForPersistence:() => ({baseLuck:1, blessingShift:0, karmaStreak:0})},
    dayCount:0, _resolveAuthoritativeHourOfDay:() => 23.5, _getActiveV18WeatherId:() => 'thunder',
    hud:{showRegionBanner() {}},
  };
  return {game, hero, hall, passport, quests, budget, rewards};
}

test('real adapter and telemetry agree on weather, explicit landmark inspection and midnight expiry', t => {
  const {game, hero, hall} = session();
  const runtime = createSeedRuntime(game, actorId, {blueprints:[]});
  const window = new SignalWindow({maxEntries:4});
  t.after(() => { runtime.dispose(); window.dispose(); });
  function compareRecent() {
    const ctx = readQuestContext(game, hero, actorId, runtime.serialize().events);
    assert.deepEqual(window.recent(actorId, ctx.hour), ctx.recentBehaviors.sort());
  }
  for (const weather of ['drizzle', 'thunder']) {
    game._getActiveV18WeatherId = () => weather;
    runtime.record('catch');
    const event = {...caught, eventId:weather, gameHour:gameHour(game)};
    for (const row of match(event, {actorId, weather:weatherAt(game)})) window.record(row);
    compareRecent();
  }
  for (const [explicit, distance] of [[false, 6], [true, 8], [true, 6]]) {
    hero.position.z = hall.z + distance;
    const distanceM = Math.hypot(hero.position.x - hall.x, hero.position.z - hall.z);
    const rows = match(inspected, {actorId, locationId:hall.role, interaction:'inspect', explicit, distanceM});
    assert.equal(runtime.interact(hero, explicit), rows.length === 1);
    for (const row of rows) window.record(row);
    compareRecent();
  }
  assert.deepEqual(window.recent(actorId, 23.5), [fishing.hook, auction.hook]);
  assert.equal(runtime.interact(hero, true), false);
  game.dayCount = 1;
  game._resolveAuthoritativeHourOfDay = () => .5;
  compareRecent();
  game._resolveAuthoritativeHourOfDay = () => 23.5;
  compareRecent();
});

test('only the existing director and binder discover, stage and settle a real storm quest once', t => {
  const {game, hero, passport, quests, budget, rewards} = session();
  const grant = t.mock.method(rewards, 'grantFromWorldEvent');
  const scene = new Set();
  const binder = new QuestWorldBinder({passportId:actorId, quests, budget, rewards, sample:() => 6,
    anchor:() => hero.position, spawn:entity => { scene.add(entity); return () => scene.delete(entity); }});
  const quest = seedQuests.find(q => q.id === 'salt_notches');
  const director = new WorldSeedQuestDirector({worldSeed:budget.worldSeed, binder, blueprints:[quest],
    rarityConfig:{allocationMultiplier:100, triggerMultiplier:100}});
  const window = new SignalWindow({maxEntries:2});
  t.after(() => { binder.clear(); window.dispose(); });
  game.dayCount = 1;
  game._resolveAuthoritativeHourOfDay = () => .5;
  const ctx = readQuestContext(game, hero, actorId, {});
  assert.equal(director.tick(ctx), null);
  const [row] = match(caught, storm);
  window.record(row);
  ctx.recentBehaviors = window.recent(actorId, ctx.hour);
  assert.equal(binder.active, null);
  assert.equal(scene.size, 0);
  assert.equal(director.tick({...ctx, playerProfile:{hiddenLuck:0}}), null);
  assert.ok(director.tick(ctx).ok);
  assert.equal(binder.active.q.id, quest.id);
  assert.equal(quests.journal.rows.get(quest.id).regionId, port);
  assert.equal(scene.size, 2);
  assert.equal(grant.mock.callCount(), 0);
  for (const choice of ['wash', 'ebb', 'watch']) {
    assert.ok(binder.open(ctx).choices.some(c => c.choiceId === choice));
    assert.ok(binder.choose(choice, ctx).ok);
  }
  assert.equal(scene.size, 0);
  assert.equal(quests.getQuestState('salt_notches_0').status, 'COMPLETED');
  assert.ok(budget.hasClaimedWorldUnique('scenario_salt_notches'));
  assert.ok(window.restore(roundTrip(window.serialize())).ok);
  assert.equal(window.record(row).recorded, false);
  assert.equal(director.tick({...ctx, recentBehaviors:window.recent(actorId, ctx.hour)}), null);
  assert.equal(binder.choose('watch', ctx).ok, false);
  assert.equal(grant.mock.callCount(), 1);
  assert.deepEqual(passport.possessions.titleIds, ['rew_ttl_t1_half_watch']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { WorldClock } from '../src/time/WorldClock.js';
import { CANONICAL_DAY_PHASES } from '../src/time/CalendarRules.js';
import { actionNames } from '../src/core/creature_motion/CreatureActions.js';
import { SPECIES, BIOME_MORPHS, scheduleAt, validateSpecies } from '../src/ai/ecology/SpeciesEcology.js';
import { rollCamp, promoteSurvivors } from '../src/ai/ecology/VariantSpawner.js';
import { cadenceHz, sense, allocateSight } from '../src/ai/ecology/CampPerception.js';
import { MOVE_MATRIX, selectMove } from '../src/ai/ecology/MoveRepertoire.js';
import { assignRoles, decideMonster } from '../src/ai/ecology/MonsterTactics.js';
import { openParley, resolveParley } from '../src/ai/ecology/MonsterParley.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';

const pos = (x = 0, z = 0) => ({ x, y: 0, z });
const player = x => [{ actorId: 'traveller', alive: true, pos: pos(x) }];
const anchor = (id, kind, x, slots = 1, roofed = false) => ({ id, kind, pos: pos(x), slots, roofed });
const site = (campId = 'ridge', capacity = 3) => ({
  regionId: 'north', campId, biomeId: 'frost', capacity, ring: 'R1', allowedTiers: [0],
  center: pos(), radiusM: 30, anchors: [
    anchor('post', 'lookout', 3), anchor('embers', 'fire', 4, 4), anchor('beds', 'bed', 8, 2),
    anchor('roof', 'shelter', 6, 2, true), anchor('path', 'route', 7),
  ],
});
const roll = key => Array.from('seed-17/' + key).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 1) / 2 ** 32;
const goblin = SPECIES.goblin_scavenger;
const roster = (s, options = {}) => rollCamp(s, { roll, species: goblin, ...options });
const date = new WorldClock({ initialHourOfDay: 19 }).getCalendarDate();
const frame = (simMs, dtMs = 50, patch = {}) => ({
  simMs, dtMs, tick: simMs, revision: 7, interval: null, date, weather: 'clear', gameSeconds: date.secondOfDay, ...patch,
});
const stimulus = (kind, z, patch = {}) => ({
  kind, sourceId: 'stranger', origin: pos(0, z), strength: 1, simMs: 50, occlusion: 0, ...patch,
});
const event = (eventId, type, payload) => ({
  eventId, type, sessionId: 'host', timestampMs: 123456, revision: 1, sequence: 1, payload,
});
const state = sim => sim.serialize().data.camps[0];
const build = (spawn, ports = {}, group = roster(spawn)) => {
  const sim = new CampSimulation({ roll, ...ports });
  sim.mount(spawn, group);
  return sim;
};
const roundTrip = value => JSON.parse(JSON.stringify(value));
const keys = (object, list) => assert.deepEqual(Object.keys(object).sort(), list.split(' ').sort());

test('five families cover the clock phases with registered clips, weather and tide fallbacks', () => {
  assert.equal(Object.keys(SPECIES).length, 5);
  for (const spec of Object.values(SPECIES)) {
    assert.deepEqual(validateSpecies(spec), []);
    for (const phase of CANONICAL_DAY_PHASES) {
      const f = frame(50, 50, { date: { ...date, phase } });
      const result = scheduleAt(spec, f, 'DPS', site().anchors);
      assert.equal(result.activity, spec.phaseSlots[phase][0]);
      assert.ok(Object.hasOwn(actionNames, result.clip));
    }
  }
  assert.ok(validateSpecies({ ...goblin, phaseSlots: {} }).includes('midnight'));
  assert.ok(validateSpecies({ ...goblin, animationMap: { ...goblin.animationMap, wake: 'missing' } }).length);
  const rain = frame(50, 50, { weather: 'rain' });
  assert.equal(scheduleAt(goblin, rain, 'DPS', site().anchors).anchorId, 'roof');
  assert.equal(scheduleAt(SPECIES.mire_slime, rain, 'DPS', []).activity, 'gather');
  const shore = [anchor('pool', 'shallows', 0), anchor('reed', 'reeds', 2)];
  assert.equal(scheduleAt(SPECIES.lizardfolk_stalker, { ...rain, highTide: true, weather: 'clear' }, 'DPS', shore).anchorId, 'reed');
});

test('ring intersections, normalized weights, all tier caps and excluded slots', () => {
  const spawn = { ...site('tiers', 10), allowedTiers: [4, 2, 1, 3, 0] };
  const count = (ring, u) => roster({ ...spawn, ring }, { roll: () => u }).appearances.map(a => a.tier);
  assert.deepEqual(count('R0', 0), []);
  assert.deepEqual(count('R1', 0.99), Array(10).fill(0));
  assert.deepEqual(count('R2', 0.999), [2, 2, 2, 2, 1, 1, 1, 0, 0, 0]);
  assert.deepEqual(count('R3', 0), Array(10).fill(0));
  assert.deepEqual(roster({ ...spawn, ring: 'R1', allowedTiers: [4] }).actors, []);
  const draw = u => roster({ ...spawn, ring: 'R2', allowedTiers: [0, 1] }, { roll: () => u }).appearances[0].tier;
  assert.equal(draw(0.78), 0);
  assert.equal(draw(0.79), 1);
});

test('two-phase family claims resolve independently of order, surviving unload and death', () => {
  const camps = ['z', 'a'].map(key => ({ ...site(key), ring: 'R3', allowedTiers: [4] }));
  const claims = camps.flatMap(s => {
    const pending = roster(s);
    assert.equal(pending.actors.length, 0);
    assert.equal(pending.claims.length, 1);
    return pending.claims;
  });
  const reroll = list => list.map(s => roster(s, { worldRarity: { approvedClaims: list === camps ? claims : [...claims].reverse() } }))
    .flatMap(r => r.actors);
  assert.deepEqual(reroll(camps), reroll([...camps].reverse()));
  assert.equal(reroll(camps).length, 1);
  const lord = roster(camps[1], { worldRarity: { approvedClaims: claims } });
  assert.equal(lord.appearances[0].tier, 4);
  const sim = build(camps[1], {}, lord);
  sim.consume(event('dead', 'combat.death', { targetId: lord.actors[0].actorId }));
  sim.unmount('a');
  const restored = new CampSimulation({ roll });
  restored.restore(roundTrip(sim.serialize()));
  assert.throws(() => restored.mount(camps[1], lord), /Duplicate lord/);
  for (const ledger of [{ claimedWorldUniques: ['lord:goblin_scavenger'] },
    { opportunities: [{ familyId: goblin.speciesId, tier: 4, state: 'retired' }] },
    { apexCreatureStates: { goblin_scavenger: 'slain' } }]) {
    assert.deepEqual(roster(camps[1], { worldRarity: { ...ledger, approvedClaims: claims } }).claims, []);
  }
});

test('five biome morphs have stable catalog projections, sorted equipment and private-free actors', () => {
  const hashes = new Set();
  for (const biomeId of ['volcanic', 'frost', 'swamp', 'subterranean', 'coastal']) {
    const spawn = { ...site('look', 1), biomeId };
    const result = roster(spawn, { loadouts: () => ['sword', 'shield', 'shield'] });
    const look = result.appearances[0];
    assert.deepEqual(look.equippedIds, ['shield', 'sword']);
    assert.equal(look.paletteId, BIOME_MORPHS[biomeId].paletteId);
    assert.deepEqual(result, roster(spawn, { loadouts: () => ['shield', 'sword'] }));
    hashes.add(look.morphHash);
    keys(result.actors[0], 'actorId pos alive hpRatio role parts brokenParts equippedIds availableActions');
    keys(look, 'actorId speciesId biomeId tier morphHash paletteId equippedIds appearanceHash');
    keys(result, 'actors appearances claims');
  }
  assert.equal(hashes.size, 5);
});

test('promotion takes two distinct defenses, one day edge and a legal vacancy', () => {
  const spawn = { ...site('pass', 6), ring: 'R3', allowedTiers: [1, 2, 3] };
  const group = roster(spawn, { roll: () => 0 });
  const sim = build(spawn, {}, group);
  const clock = new WorldClock({ initialHourOfDay: 23 });
  sim.step(frame(50, 50, { date: clock.getCalendarDate() }), []);
  const targetId = group.actors[0].actorId;
  sim.consume(event('scar', 'combat.partBroken', { targetId, partId: 'arm_l' }));
  for (const key of ['won', 'won', 'again']) sim.consume(event(key, 'camp.defended', { campId: 'pass' }));
  assert.equal(state(sim).records[0].survivalWins, 2);
  const before = state(sim);
  const blocked = promoteSurvivors(before, { nextDay: 1 }, {}).camp;
  assert.equal(blocked.appearances[0].tier, 1);
  assert.equal(blocked.records[0].survivalWins, 2);
  sim.consume(event('loss', 'combat.death', { targetId: group.actors.at(-1).actorId }));
  const interval = clock.advanceBy(3600, 'travel');
  const after = { interval, date: clock.getCalendarDate(), gameSeconds: clock.getTotalGameSeconds() };
  sim.step(frame(100, 50, after), []);
  const promoted = state(sim);
  assert.deepEqual(promoted.appearances.map(a => a.tier), [2, 3, 2, 3]);
  assert.equal(promoted.records[0].survivalWins, 0);
  assert.equal(promoted.records[2].survivalWins, 2);
  assert.equal(promoted.actors[0].actorId, targetId);
  assert.deepEqual(promoted.actors[0].brokenParts, ['arm_l']);
  assert.equal(promoted.appearances[0].morphHash, before.appearances[0].morphHash);
  sim.restore(roundTrip(sim.serialize()));
  sim.consume(event('again', 'camp.defended', { campId: 'pass' }));
  sim.step(frame(150, 50, after), []);
  assert.deepEqual(state(sim).records, promoted.records);
  assert.deepEqual(promoteSurvivors(promoted, { nextDay: 1 }).camp, promoted);
});

test('distance edges, elapsed carry, pause, combat override and no distant rays', () => {
  assert.deepEqual([28, 28.01, 65, 65.01, 140, 140.01].map(d => cadenceHz(d, false)), [20, 5, 5, 0.5, 0.5, 0]);
  assert.equal(cadenceHz(999, true), 20);
  for (const [d, expected, rays] of [[28, 40, 40], [65, 10, 10], [140, 1, 0], [141, 1, 0]]) {
    let queries = 0, decisions = 0;
    const sim = build(site('tick', 1), { observe: () => { queries++; return []; } });
    for (let ms = 50; ms <= 2000; ms += 50) decisions += sim.step(frame(ms), player(d)).decisions.length;
    assert.equal(decisions, expected);
    assert.equal(queries, rays);
    const snapshot = sim.serialize();
    assert.equal(sim.step(frame(2001, 0), player(1)).decisions.length, 0);
    assert.deepEqual(sim.serialize(), snapshot);
  }
  const sim = build(site('carry', 1));
  assert.equal(sim.step(frame(49, 49), player(60)).decisions.length, 0);
  assert.equal(sim.step(frame(50, 1), player(1)).decisions.length, 1);
});

test('rain shelter, single seats, watch rotation and far phase replay follow WorldClock', () => {
  const s = site('night', 4);
  const sim = build(s);
  const clock = new WorldClock({ initialHourOfDay: 20 });
  const run = (ms, interval) => sim.step(frame(ms, 50, { interval, weather: 'rain',
    date: clock.getCalendarDate(), gameSeconds: clock.getTotalGameSeconds() }), player(150)).decisions;
  const first = run(50, null);
  assert.equal(first.filter(d => d.anchorId === 'roof').length, 2);
  assert.equal(first.filter(d => d.anchorId === 'post').length, 1);
  assert.equal(first.filter(d => d.anchorId === 'embers').length, 0);
  assert.equal(run(100, null).length, 0);
  const second = run(150, clock.advanceBy(4 * 3600, 'rest'));
  assert.notEqual(first.find(d => d.anchorId === 'post').actorId, second.find(d => d.anchorId === 'post').actorId);
  const long = clock.advanceBy(2 * 86400, 'travel');
  assert.equal(run(200, long).length, 4);
  assert.equal(state(sim).lastDay, 3);
  assert.equal(run(250, long).length, 0);
  const looks = state(sim).appearances;
  assert.deepEqual(sim.step(frame(300, 50, { date: clock.getCalendarDate() }), player(1)).appearances, looks);
});

test('sight cones, cover, disguise persistence, hearing attenuation and search decay', () => {
  const see = patch => sense({}, [stimulus('sight', 12, patch)], 1000).memory.suspicion;
  assert.equal(see({}), 36);
  assert.equal(see({ occlusion: 1 }), 0);
  assert.equal(see({ angleRad: 1.4 }), 0);
  assert.ok(Math.abs(see({ angleRad: 1 }) - 18 * (1 - (12 / 14) ** 2)) < 1e-8);
  assert.equal(see({ crouch: true, stealthGrass: true, light: 0.5 }), 36 * 0.55 * 0.4 * 0.5);
  const masked = stimulus('disguise', 1);
  const curious = sense({}, [masked], 2999);
  assert.equal(curious.state, 'CURIOUS');
  assert.equal(sense(curious.memory, [masked], 50).state, 'COMBAT');
  const attacked = sense({}, [stimulus('damage', 1)], 1);
  assert.equal(attacked.state, 'COMBAT');
  const search = sense(attacked.memory, [stimulus('sight', 5, { occlusion: 1 })], 1000);
  assert.equal(search.state, 'SEARCH_LKP');
  assert.equal(search.memory.certainty, 0.88);
  assert.deepEqual(search.lastKnown, pos(0, 1));
  assert.equal(sense(search.memory, [], 9000).state, 'RETURN_CAMP');
  const hear = (z, occlusion) => sense({}, [stimulus('horn', z, { strength: 45, occlusion })], 50);
  assert.equal(hear(22.5, 0).memory.suspicion, 50);
  assert.equal(hear(45, 0).memory.lastHeardMs, 50);
  assert.equal(hear(45.01, 0).lastKnown, null);
  assert.equal(hear(23, 1).lastKnown, null);
  assert.equal(hear(11.25, 2).memory.lastHeardMs, 50);
  const both = sense({}, [stimulus('sound', 2, { strength: 45, simMs: 44 }), stimulus('sight', 3)], 50);
  assert.deepEqual([both.memory.lastSeenMs, both.memory.lastHeardMs], [50, 44]);
});

test('round-robin sight is capped globally across camps and deterministic across load order and reload', () => {
  const ids = ['z', 'a', 'b', 'd', 'e', 'c'];
  const a = allocateSight(ids, 0);
  assert.deepEqual(a.ids, ['a', 'b', 'c', 'd']);
  assert.equal(new Set([...a.ids, ...allocateSight(ids, a.cursor).ids]).size, ids.length);
  const run = reverse => {
    const queries = [], results = [], camps = [site('a', 5), site('b', 4)];
    const ports = { roll, observe: actorId => { queries.push(actorId); return [stimulus('sight', 3)]; } };
    let sim = new CampSimulation(ports);
    for (const s of reverse ? camps.reverse() : camps) sim.mount(s, roster(s));
    for (let ms = 50; ms <= 1000; ms += 50) {
      const old = queries.length;
      results.push(sim.step(frame(ms), player(5)));
      assert.equal(queries.length - old, 4);
      if (reverse && ms === 350) {
        const saved = roundTrip(sim.serialize());
        sim = new CampSimulation(ports);
        sim.restore(saved);
      }
    }
    assert.equal(new Set(queries).size, 9);
    return { results, queries, save: JSON.stringify(sim.serialize()) };
  };
  assert.deepEqual(run(true), run(false));
});

test('one item, one applicant until committed, alternatives after rejection and hazard precedence', () => {
  const s = site('rack', 4);
  s.anchors.push(anchor('b', 'weapon', 10), anchor('a', 'weapon', 10), anchor('tooFar', 'weapon', 10.01));
  let hazard = false;
  const sim = build(s, { observe: () => hazard ? [stimulus('hazard', 4)] : [] });
  const first = sim.step(frame(50), player(2));
  assert.deepEqual(first.decisions.map(d => d.anchorId), ['post', 'a', 'b', 'embers']);
  assert.ok(first.appearances.every(a => a.equippedIds.length === 0));
  const targetId = first.decisions[1].actorId;
  sim.consume(event('deny', 'item.rejected', { targetId, itemId: 'a' }));
  sim.consume(event('equip', 'item.equipped', { targetId: first.decisions[2].actorId, itemId: 'b' }));
  const next = sim.step(frame(100), player(3));
  assert.deepEqual(next.appearances[2].equippedIds, ['b']);
  assert.ok(!next.decisions.some(d => ['a', 'b', 'tooFar'].includes(d.anchorId)));
  hazard = true;
  assert.ok(sim.step(frame(150), player(3)).decisions.every(d => d.kind === 'move' && d.clip === 'run'));
});

test('bait requires hunger, range and a feeding species', () => {
  const s = site('food', 2);
  s.anchors.push(anchor('snack', 'food', 12));
  for (const species of [goblin, SPECIES.skeleton_warden]) {
    const group = roster(s, { species });
    const sim = build(s, {}, group);
    assert.notEqual(sim.step(frame(50), player(1)).decisions[1].anchorId, 'snack');
    sim.consume(event('hungry', 'actor.needs', { targetId: group.actors[1].actorId, hungry: true }));
    assert.equal(sim.step(frame(100), player(1)).decisions[1].anchorId === 'snack', species === goblin);
  }
});

test('social beats last 12 to 26 seconds, break at suspicion 20 and cool down for 45 seconds', () => {
  let alert = false;
  const sim = build(site('fire', 4), { observe: () => alert ? [stimulus('sight', 1)] : [] });
  sim.step(frame(50), player(1));
  const { chat } = state(sim);
  assert.ok(chat.remainingMs >= 12000 && chat.remainingMs <= 26000);
  assert.equal(chat.ids.length, 3);
  alert = true;
  sim.step(frame(500, 450), player(1));
  assert.equal(state(sim).chat, null);
  assert.equal(state(sim).cooldown, 45000);
  alert = false;
  sim.step(frame(45450, 44950), player(1));
  assert.equal(state(sim).chat, null);
  sim.step(frame(45500), player(1));
  assert.ok(state(sim).chat);
});

test('horn is silent at 1399 ms, broadcasts at 1400 ms, and listeners learn only the source', () => {
  const s = site('sentinel', 2);
  const group = roster(s);
  const guard = group.actors[0].actorId;
  const ports = { roll, observe: key => key === guard ? [stimulus('sight', 6)] : [] };
  const sim = build(s, ports, group);
  const start = sim.step(frame(2500, 2500), player(1));
  assert.equal(start.decisions[0].kind, 'signal');
  assert.equal(start.sounds.length, 0);
  assert.equal(state(sim).records[1].memory.lastKnown, null);
  const checkpoint = roundTrip(sim.serialize());
  for (const at of [1399, 1400, null]) {
    const copy = new CampSimulation(ports);
    copy.restore(checkpoint);
    assert.equal(copy.step(frame(3899, 1399), player(500)).sounds.length, 0);
    if (at !== null) copy.consume(event('halt', 'combat.interrupt', { targetId: guard, simMs: 2500 + at }));
    const output = copy.step(frame(3900, 1), player(500));
    assert.equal(output.sounds.length, at === 1399 ? 0 : 1);
    if (at !== 1399) {
      assert.deepEqual(output.sounds[0], stimulus('horn', 0, { sourceId: guard, strength: 45, simMs: 3900 }));
      assert.deepEqual(state(copy).records[1].memory.lastKnown, pos());
      assert.equal(state(copy).records[1].memory.targetId, null);
    }
    assert.equal(copy.step(frame(3950), player(1)).sounds.length, 0);
  }
});

test('sparse 12 by 9 matrix gates anatomy, equipment, clips, cooldown, range and budget', () => {
  const moves = Object.values(MOVE_MATRIX).flat();
  assert.equal(Object.keys(MOVE_MATRIX).length, 12);
  assert.equal(new Set(moves.map(m => m.archetype)).size, 9);
  assert.equal(moves.length, 22);
  const actor = roster(site(), { species: SPECIES.lizardfolk_stalker }).actors[0];
  const target = { actorId: 'player', pos: pos(1), alive: true };
  const pick = (list, change = {}, ready = () => true) => selectMove({ actor: { ...actor, ...change }, target, moves: list, ready });
  const [tail] = MOVE_MATRIX.tail;
  assert.equal(pick([tail]).skillId, 'tail_sweep');
  assert.equal(pick([tail], { brokenParts: ['tail'] }), null);
  assert.equal(pick([tail], { availableActions: ['idle'] }), null);
  assert.equal(pick([tail], {}, () => false), null);
  assert.equal(pick([tail], { pos: pos(20) }), null);
  assert.equal(pick([{ ...tail, archetype: 'projectile' }]), null);
  assert.equal(pick(MOVE_MATRIX.sword), null);
  assert.ok(pick(MOVE_MATRIX.sword, { equippedIds: ['c2_wep_morningstar_fluted_longsword'] }));
  assert.equal(pick([{ ...tail, skillId: 'z' }, { ...tail, skillId: 'a' }]).skillId, 'a');
  assert.equal(pick(MOVE_MATRIX.claw, { parts: ['claw', 'wing'], brokenParts: ['wing'],
    pos: pos(6), availableActions: ['attack_pounce'] }), null);
  assert.equal(pick(MOVE_MATRIX.breath, { parts: ['throat'], brokenParts: ['throat'], availableActions: ['attack_breath'] }), null);
  assert.equal(decideMonster(actor, { target, frame: frame(50), ready: () => false }).kind, 'move');
});

test('host part event retires the tail action without writing combat state', () => {
  const s = site('marsh', 1);
  const group = roster(s, { species: SPECIES.lizardfolk_stalker });
  const sim = build(s, { ready: (_, skill) => skill === 'tail_sweep', observe: () => [stimulus('sight', 1)] }, group);
  const targetId = group.actors[0].actorId;
  sim.consume(event('throat', 'combat.partBroken', { targetId, partId: 'throat' }));
  const first = sim.step(frame(2500, 2500), player(1)).decisions[0];
  assert.equal(first.action.skillId, 'tail_sweep');
  assert.equal(first.action.expectedRevision, 7);
  keys(first.action, 'commandId actorId skillId targetIds targetPoint simMs priority expectedRevision');
  sim.consume(event('tail', 'combat.partBroken', { targetId, partId: 'tail' }));
  assert.equal(sim.step(frame(2550), player(1)).decisions[0].action, null);
  assert.deepEqual(group.actors[0].brokenParts, []);
});

test('three intelligence bands choose escape, corner, regroup, assigned support or parley', () => {
  const group = roster(site('band', 5));
  const actor = group.actors[0];
  const context = { frame: frame(50), morale: 24, escape: pos(7), nestDistanceM: 12,
    regroup: pos(20), firstContact: true, roll };
  const decide = (int, patch = {}) => decideMonster({ ...actor, int }, { ...context, ...patch });
  assert.deepEqual(decide(5).destination, pos(7));
  assert.equal(decide(5, { nestDistanceM: 11.99 }).clip, 'roar');
  assert.equal(decide(1, { reachable: () => false }).clip, 'roar');
  assert.equal(decideMonster({ ...actor, int: 4, fearless: true }, context).kind, 'idle');
  assert.deepEqual(decide(6, { morale: 29 }).destination, pos(20));
  assert.deepEqual(decide(11, { morale: 70, casualtyRatio: 0.4 }).destination, pos(20));
  assert.equal(decide(11, { morale: 30 }).kind, 'idle');
  assert.equal(decide(12).kind, 'talk');
  const roles = assignRoles(group.actors, []);
  assert.deepEqual(roles, assignRoles([...group.actors].reverse(), []));
  assert.deepEqual(Object.values(roles).sort(), ['cover', 'flank', 'pin', 'reinforce', 'sapper']);
});

test('eight-second offer, insight cues, attack interruption and quote-only outcomes', () => {
  const leader = { actorId: 'elder', int: 12, hpRatio: 1, cunning: 0.8 };
  const context = { simMs: 100, firstContact: true, expectedLoot: 100, roll: () => 0.1 };
  assert.equal(openParley({ ...leader, int: 11 }, context), null);
  assert.equal(openParley(leader, { ...context, ambushed: true }), null);
  assert.ok(openParley({ ...leader, hpRatio: 0.34 }, { ...context, firstContact: false }));
  const offer = openParley(leader, context);
  const insight = openParley(leader, { ...context, insight: 18 });
  assert.ok(offer.dialogue.tellZh.includes('回望'));
  assert.ok(insight.dialogue.tellZh.includes('脚步'));
  assert.equal(offer.dialogue.expiresAtMs, 8100);
  assert.equal(resolveParley(offer.privateState, 'DEMAND_SURRENDER', context).outcome, 'combat');
  const honest = openParley(leader, { ...context, roll: () => 0.99 });
  const settle = (choice, patch) => resolveParley(honest.privateState, choice, { ...context, ...patch });
  assert.equal(settle('DEMAND_SURRENDER').outcome, 'surrender');
  assert.equal(settle('LEAVE').outcome, 'leave');
  assert.equal(settle('INTIMIDATE', { intimidation: 15 }).proposal.goldGp, 0);
  assert.equal(settle('BRIBE', { goldGp: 64 }).proposal, null);
  assert.deepEqual(settle('BRIBE', { goldGp: 65 }).proposal, { goldGp: 65, passageDays: 1 });
  assert.deepEqual(settle('ACCEPT_TOLL_TRUCE', { simMs: 8099 }).proposal, { goldGp: 65, passageDays: 1 });
  assert.equal(settle('ACCEPT_TOLL_TRUCE', { simMs: 8100 }).outcome, 'expired');
  assert.equal(settle('ACCEPT_TOLL_TRUCE', { attacked: true }).outcome, 'interrupted');
  assert.equal(honest.dialogue.tellZh, null);
});

test('private state stays off every seam, mid-offer saves resume once and attacks cancel immediately', () => {
  const s = { ...site('chief', 1), ring: 'R3', allowedTiers: [3] };
  const ports = { roll: () => 0, observe: () => [stimulus('sight', 1)], ready: () => true };
  const group = roster(s);
  group.actors[0].hiddenLuck = 17;
  group.appearances[0].secret = 'hidden';
  const sim = build(s, ports, group);
  const output = sim.step(frame(2500, 2500), player(2));
  const decision = output.decisions[0];
  keys(output, 'decisions sounds appearances');
  keys(decision, 'actorId kind anchorId destination clip action dialogue');
  keys(decision.dialogue, 'actorId lineZh optionIds tellZh expiresAtMs');
  assert.ok(decision.dialogue.tellZh);
  assert.doesNotMatch(JSON.stringify(output), /private|memory|bluff|cunning|secret|hidden|seed|weight|suspicion/i);
  decision.dialogue.optionIds.length = 0;
  output.appearances[0].equippedIds.push('fake');
  sim.step(frame(6500, 4000), player(1));
  const saved = sim.serialize();
  assert.equal(saved.data.camps[0].offer.remainingMs, 4000);
  const copy = new CampSimulation(ports);
  copy.restore(roundTrip(saved));
  const fork = new CampSimulation(ports);
  fork.mount(s, sim.unmount(s.campId));
  for (const [ms, dt] of [[10450, 3950], [10500, 50], [10550, 50]]) {
    const actual = copy.step(frame(ms, dt), player(1));
    assert.deepEqual(actual, fork.step(frame(ms, dt), player(1)));
    assert.equal(actual.decisions[0].kind === 'talk', ms < 10500);
    assert.ok(!actual.appearances[0].equippedIds.includes('fake'));
    if (ms < 10500) assert.equal(actual.decisions[0].dialogue.optionIds.length, 5);
  }
  copy.restore(saved);
  copy.consume(event('hit', 'combat.damage', { targetId: decision.actorId, hpRatio: 0.3 }));
  assert.equal(state(copy).offer, null);
  assert.notEqual(copy.step(frame(6550), player(1)).decisions[0].kind, 'talk');
});

test('validation is atomic, saves are detached JSON and repeated events or ticks have no side effects', () => {
  const sim = build(site());
  sim.step(frame(50), player(10));
  const initial = sim.serialize();
  const corrupt = roundTrip(initial);
  corrupt.data.camps[0].actors[0].pos.x = Infinity;
  assert.throws(() => sim.restore(corrupt));
  assert.throws(() => sim.restore({ ...initial, schemaVersion: 2 }));
  assert.throws(() => sim.restore({ schemaVersion: 1, data: {} }));
  assert.throws(() => sim.mount(site(), roster(site())));
  assert.deepEqual(sim.serialize(), roundTrip(initial));
  initial.data.camps.length = 0;
  assert.equal(sim.step(frame(50), player(1)).decisions.length, 0);
  assert.ok(state(sim));
  sim.dispose();
  sim.dispose();
  assert.equal(sim.serialize().data.camps.length, 0);
});

test('distant time cannot expose a target first seen on returning to near range', () => {
  for (const distanceM of [100, 150]) {
    const sim = build(site('fog', 1), { observe: () => [stimulus('sight', 1)] });
    sim.step(frame(50), player(distanceM));
    sim.step(frame(11950, 11900), player(distanceM));
    sim.restore(roundTrip(sim.serialize()));
    const returned = sim.step(frame(12000), player(1));
    assert.notEqual(returned.decisions[0].kind, 'signal');
    assert.ok(state(sim).records[0].memory.suspicion < 2.5);
  }
});

test('mixed 20 and 5 Hz groups share four rays without starving the slower group', () => {
  const queries = [];
  const sim = new CampSimulation({ roll, observe: key => { queries.push(key); return [stimulus('sight', 2)]; } });
  const near = site('a', 4), middle = { ...site('z', 8), center: pos(50) };
  for (const s of [near, middle]) sim.mount(s, roster(s));
  for (let ms = 50; ms <= 1600; ms += 50) {
    const before = queries.length;
    sim.step(frame(ms), player(0));
    assert.equal(queries.length - before, 4);
  }
  assert.equal(new Set(queries).size, 12);
});

test('a lost target stays at its last observation across a save and returns home after search', () => {
  const s = site('trail', 1);
  const ports = { roll, observe: () => [] };
  const sim = build(s, ports);
  const targetId = state(sim).actors[0].actorId;
  sim.consume(event('hit', 'combat.damage', { targetId, sourceId: 'stranger', origin: pos(0, 7) }));
  sim.step(frame(50), player(7));
  const searching = sim.step(frame(100), player(-8));
  assert.deepEqual(searching.decisions[0].destination, pos(0, 7));
  const copy = new CampSimulation(ports);
  copy.restore(roundTrip(sim.serialize()));
  const duration = state(copy).records[0].memory.searchMs;
  const end = frame(150 + duration, duration + 50);
  const result = copy.step(end, player(-14));
  assert.deepEqual(sim.step(end, player(-14)), result);
  assert.deepEqual(result.decisions[0].destination, s.center);
  assert.equal(state(copy).records[0].memory.lastKnown, null);
});

test('veteran capability and sentry throat loss stay subject to host readiness', () => {
  const s = { ...site('guard', 4), ring: 'R2', allowedTiers: [0, 1] };
  const group = roster(s, { roll: () => 0.99 });
  const sim = build(s, { ready: (_, key) => key === 'unarmed_guard_parry', observe: () => [stimulus('sight', 1)] }, group);
  sim.consume(event('broken', 'combat.partBroken', { targetId: group.actors[0].actorId, partId: 'throat' }));
  const { decisions } = sim.step(frame(2500, 2500), player(2));
  assert.equal(decisions[0].action.skillId, 'unarmed_guard_parry');
  assert.ok(decisions.slice(1).every(d => d.action === null));
});

test('ambushed leaders reassess after four seconds and a committed truce suppresses hostility', () => {
  const s = { ...site('ambush', 1), ring: 'R3', allowedTiers: [3] };
  const group = roster(s);
  const targetId = group.actors[0].actorId;
  const sim = build(s, { observe: () => [stimulus('sight', 2)] }, group);
  sim.consume(event('ambush', 'combat.damage', { targetId, origin: pos(0, 2), sourceId: 'stranger', hpRatio: 0.34 }));
  assert.notEqual(sim.step(frame(3950, 3950), player(1)).decisions[0].kind, 'talk');
  sim.restore(roundTrip(sim.serialize()));
  assert.equal(sim.step(frame(4000), player(1)).decisions[0].kind, 'talk');
  sim.consume(event('accepted', 'camp.truce', { campId: s.campId, untilDay: 1 }));
  assert.equal(sim.step(frame(7000, 3000), player(1)).decisions[0].action, null);
  assert.equal(state(sim).records[0].memory.suspicion, 0);
  assert.equal(state(sim).offer, null);
});

test('invalid pending timers and forged memory are rejected without replacing the last valid state', () => {
  const s = site('cursor', 1);
  const sim = build(s, { observe: () => [stimulus('sight', 1)] });
  sim.step(frame(2500, 2500), player(1));
  const good = sim.serialize();
  for (const corrupt of [
    c => { c.horn.remainingMs = -1; },
    c => { c.records[0].memory.state = 'unknown'; },
    c => { c.records[0].memory.targetId = null; },
    c => { c.records[0].memory.searchMs = -1; },
    c => { c.records[0].pending = [{}]; },
  ]) {
    const bad = roundTrip(good);
    corrupt(bad.data.camps[0]);
    assert.throws(() => sim.restore(bad));
    assert.deepEqual(sim.serialize(), good);
  }
});

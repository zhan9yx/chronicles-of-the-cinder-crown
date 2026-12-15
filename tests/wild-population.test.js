import test from 'node:test';
import assert from 'node:assert/strict';
import { wildDefinitions, buildWildFamilies } from '../src/ai/ecology/families/WildFamilies.js';
import { WildPopulation } from '../src/ai/ecology/families/WildPopulation.js';
import { bindFamily, familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { SPECIES, validateSpecies } from '../src/ai/ecology/SpeciesEcology.js';
import { appearance, campEligible } from '../src/ai/ecology/VariantSpawner.js';
import { worldLayers, worldRegistry } from '../src/content/world_registry/index.js';
import { createWorldRegistry } from '../src/domain/world/WorldRegistry.js';
import { sourcesFor } from '../src/domain/world/WorldSources.js';
import { CANONICAL_DAY_PHASES } from '../src/time/CalendarRules.js';

const keys = ['wolf', 'bear', 'wild_boar', 'deer', 'hare', 'red_fox', 'sparrow', 'frog',
  'brook_fish', 'sand_crab', 'slime', 'cave_spider', 'giant_bat'];
const legacy = { bear: 'mossback_bear', slime: 'mire_slime' };
const behavior = key => legacy[key] ?? key;
const layers = structuredClone(worldLayers);
const species = { ...SPECIES };
for (const { key, spec } of wildDefinitions) {
  layers.species.find(card => card.id === key).species = spec.speciesId;
  species[spec.speciesId] ??= spec;
}
const registry = createWorldRegistry(layers);
const { profiles, missing } = buildWildFamilies({ registry, species });
const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });
const anchor = (kind, x = 0, patch = {}) => ({ id: kind, kind, slots: 4, pos: pos(x), ...patch });
const cue = (kind, x = 3, patch = {}) => ({ kind, sourceId: kind + '/1', origin: pos(x), ...patch });
const event = (eventId, type, actorId, payload = {}) => ({ eventId, type, actorId, payload });
const death = (actorId, eventId = 'death/' + actorId) => event(eventId, 'combat.death', actorId);
const move = (actorId, x, eventId = 'move/' + x) => event(eventId, 'actor.moved', actorId, { pos: pos(x) });
const frame = (tick, patch = {}) => ({
  tick, dtMs: 50, simMs: tick * 1000, date: { phase: 'dawn', day: 1 }, weather: 'clear',
  players: [{ actorId: 'traveller', pos: pos(1), alive: true }], ...patch,
});
const host = (ports = {}) => new WildPopulation({ profiles, roll: () => 0.5, reachable: () => true, ...ports });
const members = sim => sim.serialize().data.sites[0].members;
const none = { decisions: [], appearances: [], events: [] };

function habitat(key, anchors, patch = {}) {
  const spec = profiles[behavior(key)];
  return { id: key + '/1', center: pos(), radiusM: 20, capacity: 8,
    habitatId: spec.family.habitats[0], biomeId: spec.biomes[0], anchors, ...patch };
}

function roster(key, actorIds = [key], patch = {}) {
  const spec = profiles[behavior(key)];
  return {
    actors: actorIds.map(actorId => ({
      actorId, pos: pos(), alive: true, hpRatio: 1, parts: [...spec.parts], brokenParts: [],
      availableActions: [...spec.availableActions], equippedIds: [], ...patch,
    })),
    appearances: actorIds.map(actorId => appearance(actorId, spec.speciesId, spec.biomes[0], 0,
      'beef0001', patch.equippedIds ?? [])),
  };
}

function mount(key, anchors, ports, actorIds, patch) {
  const sim = host(ports);
  sim.mount(habitat(key, anchors), roster(key, actorIds, patch));
  return sim;
}

test('the baseline has 13 real cards and two wild brains in the legacy table', () => {
  assert.equal(Object.keys(SPECIES).length, 5);
  const actual = buildWildFamilies({ registry: worldRegistry, species: SPECIES });
  assert.deepEqual(Object.keys(actual.profiles).sort(), ['mire_slime', 'mossback_bear']);
  assert.deepEqual(actual.missing, keys.filter(k => !legacy[k]).map(key => ({ key, reason: 'missing_species' })));
  assert.deepEqual(Object.keys(wildDefinitions[0]).sort(), ['definition', 'key', 'spec']);
  assert.deepEqual(wildDefinitions.map(row => row.key).sort(), [...keys].sort());
  assert.ok(Object.isFrozen(wildDefinitions));
  assert.deepEqual(missing, []);
  assert.equal(Object.keys(profiles).length, 13);
  for (const { key, spec, definition } of wildDefinitions) {
    assert.equal(spec.speciesId, behavior(key));
    assert.ok(Object.isFrozen(spec.phaseSlots.dawn) && Object.isFrozen(definition.forms));
    assert.deepEqual(validateSpecies(spec), []);
    assert.equal(worldRegistry.get(key).species, behavior(key));
    const bound = bindFamily(spec, definition, registry);
    assert.deepEqual(bound, profiles[spec.speciesId]);
    assert.equal(campEligible(bound, 0), false);
    assert.ok(!bound.canParley && !bound.specialistRoles.length);
    assert.ok(new Set(Object.values(spec.phaseSlots).map(slot => slot[0])).size >= 2);
    const forms = [0, 1].map(i => familyLook(bound,
      appearance(key, spec.speciesId, spec.biomes[0], 0, '0000000' + i, [])).form);
    assert.equal(forms[0], 'base');
    assert.notEqual(forms[0], forms[1]);
  }
});

test('card, habitat and behavior failures stay separate and registered behavior wins', () => {
  const changed = { get(key) {
    const card = registry.get(key);
    if (key === 'wolf' || key === 'salt_pool') return undefined;
    if (key === 'bear') return { ...card, habitats: ['river'] };
    if (key === 'slime') return { ...card, species: 'slime' };
    return card;
  } };
  const result = buildWildFamilies({ registry: changed, species: {
    ...species, deer: species.hare, sparrow: undefined, red_fox: { ...species.red_fox, int: 4 },
  } });
  assert.deepEqual(Object.fromEntries(result.missing.map(r => [r.key, r.reason])), {
    wolf: 'missing_card', bear: 'missing_habitat', sand_crab: 'missing_habitat',
    slime: 'missing_species', deer: 'missing_species', sparrow: 'missing_species',
  });
  assert.equal(result.profiles.red_fox.int, 4);
  assert.equal(Object.keys(result.profiles).length, 7);
});

test('all 13 families follow eight calendar phases and retain the same eight-field appearance', () => {
  for (const key of keys) {
    const spec = profiles[behavior(key)];
    const kinds = new Set(Object.values(spec.phaseSlots).flatMap(slot => slot.slice(1)));
    const sim = mount(key, [...kinds].map(k => anchor(k)));
    for (const [i, phase] of CANONICAL_DAY_PHASES.entries()) {
      const [activity, primary] = spec.phaseSlots[phase];
      const out = sim.step(frame(i, { date: { day: 2, phase } }), []);
      const [d] = out.decisions;
      assert.deepEqual([d.activity, d.clip, d.anchorId], [activity, spec.animationMap[activity], primary], key + '/' + phase);
      assert.equal(d.dialogue, null);
      assert.equal(d.action, null);
      assert.deepEqual(out.appearances, roster(key).appearances);
      assert.deepEqual(out.events, []);
    }
  }
});

test('mount rejects crossed habitat pairs, excess population, foreign identities and damaged appearances atomically', () => {
  const sim = host(), site = habitat('bear', [anchor('den')]);
  const original = roster('bear');
  for (const patch of [{ habitatId: 'lake' }, { habitatId: 'river' }, { biomeId: 'swamp' },
    { capacity: 0 }, { radiusM: -1 }, { anchors: [anchor('den', 21)] }, { anchors: [anchor('den'), anchor('den')] }])
    assert.throws(() => sim.mount({ ...site, ...patch }, original));
  for (const patch of [{ actorId: 'someone' }, { tier: 3 }, { morphHash: 'x' }, { appearanceHash: 'invalid' },
    { speciesId: 'goblin_scavenger' }, { equippedIds: ['borrowed'] }]) {
    const group = structuredClone(original);
    Object.assign(group.appearances[0], patch);
    assert.throws(() => sim.mount(site, group));
  }
  assert.deepEqual(sim.serialize().data.sites, []);
  sim.mount(site, original);
  const before = sim.serialize();
  assert.throws(() => sim.mount({ ...site, id: 'other' }, original), /duplicate/);
  assert.throws(() => sim.mount(site, roster('bear', ['other'])), /duplicate/);
  assert.throws(() => sim.unmount('missing'), /unknown/);
  original.actors[0].pos.x = 2;
  site.anchors[0].pos.z = 3;
  assert.deepEqual(sim.serialize(), before);
});

test('herd rotates watch, hears a nearby alarm and fans out without seeing through walls', () => {
  let cues = [cue('sight', 3, { occlusion: 1 }), cue('sound', 5, { strength: 8, occlusion: 1 })];
  const sim = mount('deer', [anchor('meadow'), anchor('lookout', 1, { slots: 1 }), anchor('spring')],
    { observe: id => id === 'b' ? cues : [] }, ['c', 'a', 'b']);
  const dawn = sim.step(frame(1)).decisions;
  const morning = sim.step(frame(2, { date: { phase: 'morning', day: 1 } })).decisions;
  const guards = list => list.filter(d => d.activity === 'guard').map(d => d.actorId);
  assert.equal(guards(dawn).length, 1);
  assert.equal(guards(morning).length, 1);
  assert.notDeepEqual(guards(dawn), guards(morning));
  cues = [cue('sound', 4, { strength: 12 })];
  const fleeing = sim.step(frame(3)).decisions;
  assert.deepEqual(fleeing.map(d => d.actorId), ['a', 'b', 'c']);
  assert.ok(fleeing.every(d => d.activity === 'scatter' && d.destination.x < 0 && d.anchorId === null));
  assert.equal(new Set(fleeing.map(d => d.destination.z)).size, 3);
  cues = [];
  assert.ok(sim.step(frame(4)).decisions.every(d => d.activity === 'return'));
});

test('wolves follow only a shared local trail, flank, search the old position and break off', () => {
  let cues = [cue('prey', 7)];
  const sim = mount('wolf', [anchor('flank', 4), anchor('den', -3)], {
    observe: id => id === 'a' ? cues : [],
  }, ['b', 'a']);
  const first = sim.step(frame(1)).decisions;
  assert.deepEqual(first.map(d => d.activity), ['track', 'flank']);
  assert.deepEqual(first[0].destination, pos(7));
  cues = [cue('prey', 11, { occlusion: true })];
  const search = sim.step(frame(2, { players: [{ pos: pos(15) }] })).decisions;
  assert.ok(search.every(d => d.activity === 'search' && d.destination.x === 7));
  assert.ok(sim.step(frame(9)).decisions.every(d => d.anchorId === 'den' && d.activity === 'return'));
  cues = [cue('food'), cue('prey')];
  assert.equal(sim.step(frame(10)).decisions[0].activity, 'guard_food');
  cues = [cue('fire'), cue('prey')];
  assert.equal(sim.step(frame(11)).decisions[0].activity, 'return');
  cues = [cue('prey', 21)];
  assert.ok(sim.step(frame(12)).decisions.every(d => d.anchorId === 'den'));
});

test('bear warns first, shields an observed cub and falls back to its own den', () => {
  let cues = [cue('sight', 8)];
  const sim = mount('bear', [anchor('den', -2), anchor('shelter', -3)], { observe: () => cues });
  assert.equal(sim.step(frame(1)).decisions[0].activity, 'warn');
  cues.push(cue('cub', 0));
  const guard = sim.step(frame(2)).decisions[0];
  assert.equal(guard.activity, 'guard_cub');
  assert.ok(guard.destination.x > 0 && guard.destination.x < 8);
  assert.equal(guard.clip, 'roar');
  assert.equal(guard.action, null);
  cues = [];
  assert.equal(sim.step(frame(3)).decisions[0].anchorId, 'den');
  sim.step(frame(4), [move('bear', -2)]);
  const storm = sim.step(frame(5, { weather: { kind: 'storm' } })).decisions[0];
  assert.deepEqual([storm.activity, storm.anchorId], ['shelter', 'shelter']);
});

test('boar yields or stands when cornered, hare doubles back and fox uses cover', () => {
  const observe = () => [cue('threat')];
  const boar = mount('wild_boar', [], { observe });
  assert.equal(boar.step(frame(1)).decisions[0].activity, 'yield');
  const cornered = mount('wild_boar', [], { observe, reachable: () => false });
  const counter = cornered.step(frame(1)).decisions[0];
  assert.equal(counter.activity, 'counter');
  assert.equal(counter.action, null);
  const broken = event('injury', 'combat.partBroken', 'wild_boar', { partId: 'leg' });
  assert.equal(cornered.step(frame(2), [broken]).decisions[0].clip, 'idle');
  const family = mount('wild_boar', [], { observe: () => [cue('cub'), cue('sight')] });
  assert.equal(family.step(frame(1)).decisions[0].activity, 'protect');
  const rabbit = mount('hare', [anchor('burrow')], { observe });
  const a = rabbit.step(frame(1)).decisions[0], b = rabbit.step(frame(2, { simMs: 1500 })).decisions[0];
  assert.equal(a.activity, 'veer');
  assert.ok(a.destination.z * b.destination.z < 0);
  const fox = mount('red_fox', [anchor('brush', -3)], { observe });
  assert.equal(fox.step(frame(1)).decisions[0].activity, 'detour');
});

test('sparrows take off together, frogs require real water and damaged wings cannot fly', () => {
  const flock = mount('sparrow', [anchor('branch', -3)], { observe: id => id === 'a' ? [cue('sound')] : [] }, ['b', 'a']);
  assert.ok(flock.step(frame(1)).decisions.every(d => d.clip === 'takeoff'));
  const broken = event('wing', 'combat.partBroken', 'b', { partId: 'wing' });
  assert.deepEqual(flock.step(frame(2), [broken]).decisions.map(d => d.clip), ['takeoff', 'idle']);
  const observe = () => [cue('sight')];
  const frog = mount('frog', [anchor('water', 2)], { observe });
  assert.equal(frog.step(frame(1)).decisions[0].activity, 'jump');
  assert.equal(frog.step(frame(2), [move('frog', 2)]).decisions[0].activity, 'dive');
  const dry = mount('frog', [anchor('water', 2, { water: false })], { observe });
  assert.equal(dry.step(frame(1)).decisions[0].activity, 'hide');
});

test('fish stay on wet anchors even on aborted routes, high tide, bad moves and restore', () => {
  const key = 'brook_fish';
  assert.throws(() => mount(key, [anchor('bank')]), /water/);
  assert.throws(() => mount(key, [anchor('water', 0, { water: false })]), /water/);
  let alarm = false, blocked = false;
  const sim = mount(key, [anchor('current'), anchor('bank', 1), anchor('deep_water', -4),
    anchor('shelter', 2, { roofed: true }), anchor('shallows', 3)], {
    observe: () => alarm ? [cue('sight')] : [], reachable: (id, p) => !blocked || p.x > 0,
  });
  assert.equal(sim.step(frame(1)).decisions[0].anchorId, 'shallows');
  const high = sim.step(frame(2, { highTide: true })).decisions[0];
  assert.deepEqual([high.activity, high.anchorId], ['return', 'deep_water']);
  alarm = true;
  const dive = sim.step(frame(3), [move(key, 1)]).decisions[0];
  assert.deepEqual(dive.destination, pos(-4));
  assert.equal(dive.clip, 'dive');
  assert.deepEqual(members(sim)[0].pos, pos());
  blocked = true;
  assert.equal(sim.step(frame(4, { weather: 'rain' })).decisions[0].destination, null);
  const save = sim.serialize();
  save.data.sites[0].members[0].pos = pos(1);
  assert.throws(() => sim.restore(save), /water/);
  assert.deepEqual(members(sim)[0].pos, pos());
});

test('only an observed molt at the salt pool with both climate conditions can yield a shell opportunity', () => {
  const key = 'sand_crab', anchors = [anchor('salt_pool'), anchor('sand', -3)];
  let open = true;
  const sim = mount(key, anchors, { reachable: () => open });
  const low = { conditions: ['low_tide', 'dry_spell'] };
  const molt = id => event(id, 'wild.molt', key, { anchorId: 'salt_pool', conditions: low.conditions, from: ['slime'] });
  const high = sim.step(frame(1, { ...low, highTide: true }), [molt('high')]);
  assert.equal(high.decisions[0].activity, 'burrow');
  assert.deepEqual(high.events, []);
  assert.deepEqual(sim.step(frame(2, { conditions: ['low_tide'] }), [molt('wet')]).events, []);
  assert.deepEqual(sim.step(frame(3, { conditions: ['dry_spell'] }), [molt('unknown')]).events, []);
  assert.deepEqual(sim.step(frame(4, { ...low, weather: 'rain' }), [molt('rain')]).events, []);
  open = false;
  assert.deepEqual(sim.step(frame(5, low), [molt('closed')]).events, []);
  open = true;
  const ready = sim.step(frame(6, low), [molt('high'), molt('closed'), molt('wet')]);
  assert.equal(ready.decisions[0].activity, 'molt');
  assert.deepEqual(ready.events, []);
  assert.deepEqual(sim.step(frame(7, low), [move(key, 5), molt('away')]).events, []);
  const out = sim.step(frame(8, low), [move(key, 0), molt('valid'), molt('valid'), molt('again')]);
  assert.equal(out.events.length, 1);
  const [offer] = out.events;
  assert.deepEqual(Object.keys(offer).sort(), ['actorId', 'eventId', 'payload', 'type']);
  assert.equal(offer.type, 'wild.harvestOpportunity');
  assert.equal(offer.actorId, key);
  assert.deepEqual(offer.payload, { via: 'drop', from: [key], where: 'salt_pool', event: 'molt', conditions: low.conditions });
  assert.deepEqual(sourcesFor(offer.payload).map(c => c.id), ['salt_shell']);
  assert.ok(members(sim)[0].alive);
  const restored = host();
  restored.restore(JSON.parse(JSON.stringify(sim.serialize())));
  const next = { ...low, date: { day: 2, phase: 'dawn' } };
  assert.deepEqual(restored.step(frame(9, next), [molt('valid'), molt('away')]).events, []);
  assert.equal(restored.step(frame(10, next), [molt('later')]).events.length, 1);
  const flats = host();
  flats.mount(habitat(key, anchors, { habitatId: 'tidal_flats' }), roster(key));
  assert.deepEqual(flats.step(frame(1, low), [molt('flats'), death(key)]).events, []);
});

test('slime splits conserve odd mass, one core and one harvest across generations and replay', () => {
  const called = [];
  const sim = mount('slime', [anchor('vent'), anchor('ore', 1)], {
    roll: key => { called.push(JSON.parse(key)); return 0.25; },
  }, ['core'], { mass: 9, equippedIds: ['tag'] });
  const split = (id, actor) => event(id, 'slime.split', actor, { mass: 500, childId: 'injected', dropBudget: 9 });
  const first = split('one', 'core');
  const result = sim.step(frame(1), [first, first]);
  assert.equal(result.appearances.length, 2);
  assert.deepEqual(result.events, []);
  const [parent, child] = members(sim);
  assert.equal(parent.mass, 5);
  assert.equal(parent.look.morphHash, 'beef0001');
  assert.equal(child.mass, 4);
  assert.deepEqual(child.look.equippedIds, []);
  assert.notEqual(child.actorId, 'injected');
  const second = split('two', child.actorId);
  sim.step(frame(2), [first, second]);
  const bodies = members(sim);
  assert.equal(bodies.length, 3);
  assert.equal(bodies.reduce((sum, m) => sum + m.mass, 0), 9);
  assert.equal(bodies.filter(m => m.actorId === m.rootId).length, 1);
  assert.deepEqual(called, [['core', 'one', 'morph'], [child.actorId, 'two', 'morph']]);
  const restored = host({ roll: () => assert.fail('rerolled a saved split') });
  restored.restore(JSON.parse(JSON.stringify(sim.serialize())));
  const events = [first, second, ...bodies.map(m => death(m.actorId)).reverse(), death('core', 'duplicate')];
  const killed = restored.step(frame(3), events);
  assert.equal(killed.events.length, 1);
  assert.equal(killed.events[0].actorId, 'core');
  assert.deepEqual(sourcesFor(killed.events[0].payload).map(c => c.id).sort(), ['gel', 'magic_core']);
  assert.deepEqual(killed.appearances, []);
  assert.deepEqual(restored.step(frame(4), events), none);
  sim.restore(restored.serialize());
  assert.deepEqual(sim.step(frame(5), [first, death('core', 'late')]), none);
});

test('no division at capacity, with an indivisible mass or with a broken core', () => {
  for (const [capacity, mass, brokenParts] of [[1, 4, []], [2, 1, []], [2, 4, ['core']]]) {
    const sim = host({ roll: () => assert.fail('invalid split sampled') });
    sim.mount(habitat('slime', [], { capacity }), roster('slime', ['s'], { mass, brokenParts }));
    sim.step(frame(1), [event('once', 'slime.split', 's')]);
    assert.deepEqual(members(sim).map(m => m.mass), [mass]);
  }
  assert.throws(() => mount('slime', [], {}, ['s'], { mass: -1 }), /mass/);
});

test('slime gathers in rain, avoids drought, adheres to nearby food and recoils once per hit', () => {
  let cues = [];
  const sim = mount('slime', [anchor('vent', -4), anchor('ore', 1)], { observe: () => cues });
  assert.equal(sim.step(frame(1, { weather: 'rain' })).decisions[0].activity, 'gather');
  assert.equal(sim.step(frame(2, { weather: 'drought' })).decisions[0].anchorId, 'vent');
  cues = [cue('food')];
  assert.equal(sim.step(frame(3)).decisions[0].activity, 'adhere');
  const hit = event('hit', 'combat.damage', 'attacker', { targetId: 'slime', origin: pos(3) });
  const rebound = sim.step(frame(4), [hit]).decisions[0];
  assert.equal(rebound.activity, 'rebound');
  assert.ok(rebound.destination.x < 0);
  assert.equal(members(sim)[0].hpRatio, 1);
  assert.equal(sim.step(frame(5), [hit]).decisions[0].activity, 'adhere');
});

test('cave spider follows web vibration and retreats from fire, giant bat avoids light', () => {
  let cues = [cue('vibration')];
  const observe = () => cues;
  const spider = mount('cave_spider', [anchor('web', 2), anchor('nest', -1)], { observe });
  assert.equal(spider.step(frame(1)).decisions[0].activity, 'ambush');
  cues.push(cue('fire'));
  assert.equal(spider.step(frame(2)).decisions[0].anchorId, 'nest');
  cues = [cue('light')];
  const bat = mount('giant_bat', [anchor('roost', -2), anchor('exit', 5)], { observe });
  const out = bat.step(frame(1, { date: { day: 3, phase: 'dusk' } }));
  assert.equal(out.decisions[0].activity, 'avoid_light');
  assert.equal(out.decisions[0].anchorId, 'roost');
});

test('a blocked or full anchor never gains another occupant and no anchor creates no destination', () => {
  const sim = mount('bear', [anchor('spring', 6), anchor('den', -1, { slots: 1 }),
    anchor('den', 3, { id: 'closed', active: false })], { reachable: (id, p) => p.x !== 6 }, ['b', 'a']);
  const out = sim.step(frame(1));
  assert.deepEqual(out.decisions.map(d => d.anchorId), ['den', null]);
  assert.equal(out.decisions[1].destination, null);
  const empty = mount('hare', []);
  assert.equal(empty.step(frame(1)).decisions[0].kind, 'idle');
});

test('no players or distant players skip sight and drawing, retain identities and project committed events', () => {
  const seen = [];
  const sim = mount('bear', [anchor('den')], { observe: id => { seen.push(id); return []; } }, ['a', 'b']);
  for (const [tick, players] of [[], [{ pos: pos(), alive: false }], [{ pos: pos(141) }]].entries())
    assert.deepEqual(sim.step(frame(tick, { players })), none);
  const far = sim.step(frame(3, { players: [] }), [death('a')]);
  assert.equal(far.events.length, 1);
  assert.deepEqual(far.appearances, []);
  assert.deepEqual(far.decisions, []);
  assert.deepEqual(sim.step(frame(4, { players: [{ pos: pos(100) }] })).appearances, roster('bear', ['b']).appearances);
  assert.deepEqual(seen, []);
  const near = sim.step(frame(5), [death('a')]);
  assert.deepEqual(near.events, []);
  assert.deepEqual(near.appearances, roster('bear', ['b']).appearances);
  assert.deepEqual(seen, ['b']);
});

test('every declared habitat accepts its sampled terrain and offers only registry-backed harvests', () => {
  for (const { key, spec, definition } of wildDefinitions) {
    for (const habitatId of definition.habitats) {
      const [biomeId] = spec.habitatBiomes[habitatId];
      const site = habitat(key, key === 'brook_fish' ? [anchor('water')] : [], { habitatId, biomeId });
      const group = roster(key);
      group.appearances[0] = appearance(key, spec.speciesId, biomeId, 0, 'ca110001', []);
      const sim = host({ observe: () => assert.fail('distant sight'), reachable: () => assert.fail('distant path') });
      sim.mount(site, group);
      const payload = { via: 'drop', from: [key], where: habitatId, event: 'harvest', conditions: [] };
      const expected = sourcesFor(payload).length ? [payload] : [];
      const far = frame(1, { players: [] });
      const out = sim.step(far, [death(key), death(key, 'second')]);
      assert.deepEqual(out.events.map(e => e.payload), expected, key + '/' + habitatId);
      const saved = sim.unmount(site.id);
      sim.mount(site, saved);
      assert.deepEqual(sim.step(frame(2), [death(key), death(key, 'third')]), none);
    }
  }
});

test('a real registrar cannot enroll a different family and private fields never enter a public appearance', () => {
  const real = buildWildFamilies({ registry: worldRegistry, species: SPECIES }).profiles;
  const sim = host({ profiles: real });
  assert.throws(() => sim.mount(habitat('wolf', []), roster('wolf')), /habitat/);
  const group = roster('bear');
  group.appearances[0].privateState = { hidden: true };
  group.actors[0].renderer = () => assert.fail('model callback');
  sim.mount(habitat('bear', [anchor('den')]), group);
  const out = sim.step(frame(1));
  assert.deepEqual(out.appearances, roster('bear').appearances);
  assert.equal(JSON.stringify(sim.serialize()).includes('privateState'), false);
  const invalid = sim.serialize();
  invalid.data.sites[0].members[0].hpRatio = 0;
  assert.throws(() => sim.restore(invalid), /actor state/);
  assert.deepEqual(sim.step(frame(2)), out);
});

test('budget rotates across sites and reverse load order, remount and reconnect reproduce the same output', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  const calls = [];
  const ports = { observe: id => { calls.push(id); return [cue('prey', 5)]; } };
  const a = host(ports), b = host(ports);
  const grove = habitat('wolf', [anchor('den', -2), anchor('flank', 1)]);
  const pond = habitat('frog', [anchor('bank')]);
  const group = roster('wolf', ids);
  a.mount(grove, group);
  a.mount(pond, roster('frog'));
  b.mount(pond, roster('frog'));
  b.mount({ ...grove, anchors: [...grove.anchors].reverse() }, { ...group, actors: [...group.actors].reverse() });
  const first = a.step(frame(1));
  assert.equal(calls.length, 4);
  assert.deepEqual(b.step(frame(1)), first);
  assert.deepEqual(a.serialize(), b.serialize());
  const offline = b.unmount(grove.id);
  assert.throws(() => b.mount(pond, offline), /mismatch/);
  b.mount(grove, JSON.parse(JSON.stringify(offline)));
  assert.deepEqual(b.step(frame(1)), none);
  const next = a.step(frame(2));
  assert.equal(new Set(calls).size, 7);
  assert.deepEqual(b.step(frame(2)), next);
  assert.deepEqual(a.serialize(), b.serialize());
  const save = JSON.parse(JSON.stringify(a.serialize()));
  b.dispose();
  assert.deepEqual(b.serialize().data.sites, []);
  b.restore(save);
  save.data.sites[0].members[0].pos.x = 100;
  first.appearances[0].equippedIds.push('injected');
  next.decisions[0].destination.x = 100;
  assert.deepEqual(a.serialize(), b.serialize());
  assert.deepEqual(a.step(frame(3)), b.step(frame(3)));
});

test('bad saves cannot replace running state, revive spent receipts or duplicate split mass', () => {
  const sim = mount('slime', [anchor('vent')], {}, ['s'], { mass: 5 });
  sim.step(frame(1), [event('divide', 'slime.split', 's')]);
  const before = sim.serialize();
  for (const edit of [
    save => { save.schemaVersion++; },
    (save, g) => { g.site.habitatId = 'grove'; },
    (save, g) => { g.members[0].look.appearanceHash = 'bad'; },
    (save, g) => { g.members[0].mass++; },
    (save, g) => { g.members[1].rootId = 'missing'; },
    (save, g) => { g.members[0].pos.x = NaN; },
    (save, g) => { g.seen.push('divide'); },
    (save, g) => { g.lastTick = -2; },
    (save, g) => { g.members[1].lastSight = 500; },
    (save, g) => { g.members.push(g.members[0]); },
    (save, g) => { save.data.sites.push(g); },
  ]) {
    const copy = structuredClone(before);
    edit(copy, copy.data.sites[0]);
    assert.throws(() => sim.restore(copy));
    assert.deepEqual(sim.serialize(), before);
  }
  assert.deepEqual(sim.step(frame(2, { dtMs: 0 }), [death('s')]), none);
  assert.deepEqual(sim.step(frame(1), [death('s')]), none);
  assert.deepEqual(sim.serialize(), before);
});

test('reentrant or failed host callbacks leave events uncommitted, rejected events cannot pay out', () => {
  let fail = true;
  const sim = mount('bear', [anchor('den')], { observe() {
    assert.throws(() => sim.dispose(), /reentry/);
    if (fail) throw Error('observer unavailable');
    return [];
  } }, ['a', 'b']);
  const before = sim.serialize();
  assert.throws(() => sim.step(frame(1), [death('a')]), /observer/);
  assert.deepEqual(sim.serialize(), before);
  fail = false;
  const bad = [{ ...death('b'), ok: false }, event('wrong', 'combat.death', 'b', { siteId: 'other' }),
    event('refused', 'combat.death', 'b', { ok: false }), event('fake', 'wild.harvestOpportunity', 'b')];
  const result = sim.step(frame(1), [death('a'), ...bad]);
  assert.deepEqual(result.appearances.map(a => a.actorId), ['b']);
  assert.deepEqual(result.events.map(e => e.actorId), ['a']);
  assert.deepEqual(sim.step(frame(2), [death('b', 'death/a')]).events, []);
  assert.ok(members(sim).find(m => m.actorId === 'b').alive);
});

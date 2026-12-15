import test from 'node:test';
import assert from 'node:assert/strict';
import { worldLayers, worldRegistry } from '../src/content/world_registry/index.js';
import { createWorldRegistry } from '../src/domain/world/WorldRegistry.js';
import { CANONICAL_DAY_PHASES } from '../src/time/CalendarRules.js';
import { actionNames } from '../src/core/creature_motion/CreatureActions.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { SPECIES, scheduleAt, validateSpecies } from '../src/ai/ecology/SpeciesEcology.js';
import { familyExamples } from '../src/ai/ecology/FamilyExamples.js';
import { bindFamily, familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { appearance, rollCamp, specialtyFor } from '../src/ai/ecology/VariantSpawner.js';
import { buildHostileFamilies, hostileDefinitions } from '../src/ai/ecology/families/HostileFamilies.js';
import { planCampDuties } from '../src/ai/ecology/families/CampDuties.js';

const keys = ['goblin', 'skeleton', 'lizardfolk', 'orc', 'kobold', 'zombie', 'ogre'];
const species = Object.fromEntries(hostileDefinitions.map(({ spec }) => [spec.speciesId, spec]));
// Register the four proposals in a private test graph using the real habitat dependencies.
const cards = hostileDefinitions.map(({ key, spec }) => ({ ...worldRegistry.get(key), species: spec.speciesId }));
const { common, terrain } = worldLayers;
const registry = createWorldRegistry({ common, terrain, species: cards });
const { profiles, missing } = buildHostileFamilies({ registry, species });
const family = key => profiles[registry.get(key).species];
const pos = (z = 0, x = 0) => ({ x, y: 0, z });
const seat = (kind, z = 1, slots = 1, patch = {}) => ({ id: kind, kind, slots, pos: pos(z), ...patch });
const frame = (phase = 'morning', patch = {}) => ({
  tick: 50, simMs: 50, dtMs: 50, revision: 7, date: { day: 0, phase }, weather: 'clear', ...patch,
});
const roll = key => Array.from('camp/' + key).reduce((h, c) => (31 * h + c.charCodeAt(0)) >>> 0, 1) / 2 ** 32;
const site = (spec, patch = {}) => ({
  campId: 'ridge', regionId: 'edge', biomeId: spec.biomes[0], center: pos(), radiusM: 12,
  ring: 'R3', allowedTiers: [0], capacity: 3, anchors: [seat('lookout'), seat('route', 3, 3)], ...patch,
});
const group = (spec, patch, options) => rollCamp(site(spec, patch), { species: spec, roll, ...options });
const plan = (spec, roster, anchors, f = frame(), observations) =>
  planCampDuties({ spec, roster, frame: f, anchors, observations, roll });
const stimulus = (kind, z = 1, patch = {}) => ({
  kind, sourceId: 'visitor', origin: pos(z), simMs: 50, occlusion: 0, ...patch,
});
const players = [{ actorId: 'visitor', pos: pos(1), alive: true }];
const state = sim => sim.serialize().data.camps[0];
const event = (eventId, type, actorId, payload = {}) => ({ eventId, type, actorId, payload });
const clock = (simMs, dtMs) => frame('morning', { tick: simMs, simMs, dtMs });

test('the live registry binds exactly the three registered keys and diagnoses all four proposals', () => {
  const live = buildHostileFamilies({ registry: worldRegistry, species: SPECIES });
  assert.deepEqual(Object.keys(live.profiles), ['goblin_scavenger', 'skeleton_warden', 'lizardfolk_stalker']);
  assert.deepEqual(live.missing, keys.slice(3).map(key => ({ key, reason: 'missing_behavior' })));
  assert.deepEqual(buildHostileFamilies({ registry: worldRegistry, species }).missing, live.missing);
  assert.deepEqual(buildHostileFamilies({ registry, species: SPECIES }).missing, live.missing);
  for (const key of keys.slice(3)) assert.equal(worldRegistry.get(key).species, undefined);
});

test('missing cards, habitats, mislinked rows and narrowed registrations stay isolated', () => {
  const altered = new Map(cards.map(c => [c.id, c]));
  altered.delete('skeleton');
  altered.set('lizardfolk', { ...altered.get('lizardfolk'), kind: 'prop' });
  altered.set('orc', { ...altered.get('orc'), habitats: ['hills'] });
  altered.set('ogre', { ...altered.get('ogre'), species: 'orc' });
  const custom = {
    ...species, kobold: { ...species.kobold, speciesId: 'orc' },
    zombie: { ...species.zombie, biomes: ['coastal'] },
    goblin_scavenger: { ...SPECIES.goblin_scavenger, canParley: false, biomes: ['forest'] },
  };
  const result = buildHostileFamilies({ registry: altered, species: custom });
  assert.deepEqual(result.missing, [
    { key: 'skeleton', reason: 'missing_card' }, { key: 'lizardfolk', reason: 'missing_card' },
    { key: 'orc', reason: 'missing_habitat' }, { key: 'kobold', reason: 'missing_behavior' },
    { key: 'zombie', reason: 'missing_habitat' }, { key: 'ogre', reason: 'missing_behavior' },
  ]);
  const only = result.profiles.goblin_scavenger;
  assert.deepEqual(only.biomes, ['forest']);
  assert.deepEqual(only.family.regional, {});
  assert.equal(only.canParley, false);
  assert.equal(Object.isFrozen(custom.goblin_scavenger), false);
});

test('seven immutable definitions pass the real binder, all clock phases and both body forms', () => {
  assert.deepEqual(hostileDefinitions.map(row => row.key), keys);
  assert.ok(Object.isFrozen(hostileDefinitions));
  assert.deepEqual(missing, []);
  assert.equal(Object.keys(profiles).length, 7);
  for (const row of hostileDefinitions) {
    const { spec, definition, key } = row;
    assert.deepEqual(Object.keys(row), ['key', 'spec', 'definition']);
    assert.ok(Object.isFrozen(row) && Object.isFrozen(definition.forms) && Object.isFrozen(spec.phaseSlots.dawn));
    assert.deepEqual(validateSpecies(spec), []);
    assert.equal(spec.speciesId, worldRegistry.get(key).species ?? key);
    const bound = family(key);
    assert.deepEqual(bound, bindFamily(spec, definition, registry));
    assert.equal(bound.family.social, 'camp');
    assert.equal(bound.family.relation, 'hostile');
    for (const id of definition.habitats) {
      const habitat = registry.get(id);
      if (habitat.biome) assert.ok(spec.biomes.includes(habitat.biome), id);
    }
    const forms = ['00000000', '00000001'].map(hash =>
      familyLook(bound, appearance('resident', spec.speciesId, spec.biomes[0], 0, hash, [])).form);
    assert.deepEqual(forms, definition.forms);
    const activities = new Set();
    for (const phase of CANONICAL_DAY_PHASES) {
      const [activity, primary] = spec.phaseSlots[phase];
      const residents = group(bound, { capacity: 3 });
      const decisions = plan(bound, residents, [seat('lookout'), seat(primary, 3, 3, { id: 'work' })], frame(phase));
      const worker = decisions.find(d => d.anchorId === 'work');
      assert.equal(worker?.duty, activity, key + '/' + phase);
      assert.equal(worker.clip, spec.animationMap[activity]);
      activities.add(worker.duty);
      for (const d of decisions) {
        assert.deepEqual(Object.keys(d).sort(), ['action', 'actorId', 'anchorId', 'clip', 'duty']);
        assert.ok(Object.hasOwn(actionNames, d.clip) && spec.availableActions.includes(d.clip));
        assert.equal(d.action, null);
      }
    }
    assert.ok(activities.size >= 2);
    const shelter = plan(bound, group(bound), [seat('shelter', 3, 3)], frame('dawn', { weather: 'storm' }));
    assert.ok(shelter.every(d => d.duty === 'shelter'));
    assert.ok(plan(bound, group(bound), []).every(d => d.anchorId === null && d.duty === 'idle'));
  }
});

test('the original five species keep their schedules, social boundaries and persisted visual choices', () => {
  const examples = familyExamples(worldRegistry);
  assert.deepEqual(Object.keys(SPECIES).sort(), [
    'goblin_scavenger', 'lizardfolk_stalker', 'mire_slime', 'mossback_bear', 'skeleton_warden',
  ]);
  for (const [key, old] of Object.entries(examples)) {
    const base = SPECIES[old.speciesId];
    assert.ok(Object.isFrozen(base) && !base.family && !base.biomes);
    for (const phase of CANONICAL_DAY_PHASES) {
      const [activity, kind] = base.phaseSlots[phase];
      const seats = [seat(kind)];
      assert.equal(scheduleAt(base, frame(phase), 'DPS', seats).activity, activity);
      const spec = keys.includes(key) ? family(key) : old;
      assert.deepEqual(scheduleAt(spec, frame(phase), 'DPS', seats), scheduleAt(base, frame(phase), 'DPS', seats));
    }
    if (!keys.includes(key)) {
      assert.deepEqual(group(old).actors, []);
      assert.deepEqual(plan(old, group(family('goblin')), []), []);
      continue;
    }
    for (const biome of old.biomes) for (const tier of old.family.ranks.keys()) {
      const look = appearance('original', old.speciesId, biome, tier, 'ff001001', []);
      assert.deepEqual(familyLook(family(key), look), familyLook(old, look));
    }
  }
});

test('terrain, ring, permitted tiers, family ranks and weights intersect before a draw', () => {
  for (const spec of Object.values(profiles)) {
    assert.equal(group(spec, { biomeId: 'coastal' }).actors.length, 0);
    assert.equal(group(spec, { ring: 'R0' }).actors.length, 0);
    assert.equal(group(spec, { ring: 'R1', allowedTiers: [1, 2] }).actors.length, 0);
    assert.equal(group(spec, { ring: 'R2', allowedTiers: [3, 4] }).claims.length, 0);
    assert.equal(group(spec, { allowedTiers: [spec.family.ranks.length] }).actors.length, 0);
    const onlyChief = group(spec, { capacity: 12, allowedTiers: [0, 2, 3] }, { tierWeights: [0, 0, 0, 1, 0] });
    assert.deepEqual(onlyChief.appearances.map(a => a.tier), spec.family.ranks.length >= 4 ? [3] : []);
    for (const [biomeId, regional] of Object.entries(spec.family.regional)) {
      assert.equal(familyLook(spec, group(spec, { biomeId }).appearances[0]).regional, regional);
    }
  }
  const mixed = group(family('orc'), { ring: 'R2', capacity: 10, allowedTiers: [0, 1, 2, 3, 4] },
    { roll: () => 0.999 });
  assert.deepEqual(mixed.appearances.map(a => a.tier), [2, 2, 2, 2, 1, 1, 1, 0, 0, 0]);
});

test('only the winning camp can materialize the lord, even after death and reload', () => {
  const spec = family('orc');
  const camps = ['west', 'east'].map(campId => site(spec, { campId, allowedTiers: [4] }));
  const pending = camps.map(s => rollCamp(s, { roll, species: spec }));
  assert.ok(pending.every(g => !g.actors.length && g.claims.length === 1));
  const award = approvedClaims => camps.map(s => rollCamp(s, { species: spec, roll, worldRarity: { approvedClaims } }));
  const claims = pending.flatMap(r => r.claims);
  const winners = award(claims);
  assert.deepEqual(winners, award([...claims].reverse()));
  assert.equal(winners.flatMap(r => r.actors).length, 1);
  const sim = new CampSimulation({ roll, species: profiles });
  sim.mount(camps[1], winners[1]);
  sim.consume(event('fallen', 'combat.death', winners[1].actors[0].actorId));
  sim.unmount(camps[1].campId);
  sim.restore(JSON.parse(JSON.stringify(sim.serialize())));
  assert.throws(() => sim.mount(camps[1], winners[1]), /Duplicate lord/);
  sim.dispose();
});

test('watch rotation respects seats, lost voices, blocked routes and absences', () => {
  const spec = family('goblin'), residents = group(spec, { capacity: 5 });
  const [first, second, third, fourth, fifth] = residents.actors;
  const anchors = [seat('lookout'), seat('bed', 2), seat('shelter', 3, 2)];
  const guard = phase => plan(spec, residents, anchors, frame(phase)).find(d => d.duty === 'guard').actorId;
  assert.equal(guard('night'), second.actorId);
  assert.equal(guard('midnight'), first.actorId);
  first.brokenParts.push('throat');
  second.alive = false;
  third.availableActions = ['idle'];
  const result = plan(spec, residents, anchors, frame('midnight', { reachable: (id, p) => id !== fourth.actorId || p.z > 1 }));
  assert.equal(result.find(d => d.duty === 'guard').actorId, fifth.actorId);
  assert.equal(result.filter(d => d.anchorId === 'bed').length, 1);
  assert.equal(result.filter(d => d.anchorId === 'shelter').length, 1);
  assert.ok(!result.some(d => d.actorId === second.actorId));
  const large = plan(spec, group(spec, { capacity: 8 }), [seat('lookout', 1, 2)]);
  assert.equal(large.filter(d => d.duty === 'guard').length, 2);
});

test('tide closes shallows, rotates the reed watch and never plays swim on land', () => {
  const spec = family('lizardfolk'), residents = group(spec);
  const anchors = [seat('lookout'), seat('shallows', 2, 2), seat('reeds', 3, 3), seat('rock', 4, 2)];
  const dawn = plan(spec, residents, anchors, frame('dawn'));
  assert.deepEqual(dawn.map(d => d.clip), ['idle', 'swim', 'swim']);
  for (const high of [{ highTide: true }, { weather: { highTide: true } }]) {
    const rising = plan(spec, residents, anchors, frame('dawn', high));
    assert.deepEqual(rising.map(d => d.duty), ['guard', 'hide', 'hide']);
    assert.ok(rising.every(d => d.anchorId === 'reeds' && d.clip !== 'swim'));
  }
  assert.equal(plan(spec, residents, anchors, frame('noon'))[1].duty, 'bask');
});

test('a specialist uses the persisted identity for both post and appearance, without learning a skill', () => {
  const spec = family('goblin'), residents = group(spec, { capacity: 60, allowedTiers: [2] });
  const posts = { archer: 'cover', heavy: 'pin', mage: 'sapper', shaman: 'reinforce' };
  const anchors = Object.values(posts).map(k => seat(k, 1, 20));
  const plans = plan(spec, residents, anchors);
  assert.deepEqual(new Set(plans.map(d => d.duty)), new Set(spec.specialistRoles));
  for (const [i, look] of residents.appearances.entries()) {
    assert.deepEqual(Object.keys(look).sort(), [
      'actorId', 'appearanceHash', 'biomeId', 'equippedIds', 'morphHash', 'paletteId', 'speciesId', 'tier',
    ]);
    const view = familyLook(spec, look);
    assert.equal(view.rank, 'specialist');
    assert.equal(view.specialty, specialtyFor(spec, 2, look.actorId));
    assert.equal(plans[i].duty, view.specialty);
    assert.equal(plans[i].anchorId, posts[view.specialty]);
    assert.equal(plans[i].action, null);
  }
  for (const [tier, rank] of ['common', 'veteran', 'specialist', 'chief', 'lord'].entries()) {
    const view = familyLook(spec, appearance('same', spec.speciesId, 'forest', tier, '00123456', []));
    assert.equal(view.rank, rank);
    assert.equal(view.specialty !== null, tier === 2);
  }
});

test('only the host broadcasts a completed horn and a 1399 ms interrupt survives reload', () => {
  const spec = family('goblin'), spawn = site(spec), residents = group(spec);
  const guard = residents.actors[0].actorId;
  const ports = { species: profiles, roll, observe: id => id === guard ? [stimulus('sight', 4)] : [] };
  const sim = new CampSimulation(ports);
  sim.mount(spawn, residents);
  const start = clock(2500, 2500);
  assert.deepEqual(sim.step(start, players).sounds, []);
  assert.equal(plan(spec, state(sim), spawn.anchors, start)[0].duty, 'signal');
  const save = JSON.parse(JSON.stringify(sim.serialize()));
  for (const at of [1399, 1400]) {
    sim.restore(save);
    assert.deepEqual(sim.step(clock(3899, 1399), players).sounds, []);
    sim.consume(event('interrupt', 'combat.interrupt', guard, { simMs: 2500 + at }));
    const end = clock(3900, 1);
    const { sounds } = sim.step(end, players);
    assert.equal(sounds.length, Number(at === 1400));
    assert.ok(!plan(spec, state(sim), spawn.anchors, end).some(d => d.duty === 'signal'));
    if (sounds.length) {
      assert.equal(sounds[0].sourceId, guard);
      assert.equal(sounds[0].strength, 45);
      assert.deepEqual(sounds[0].origin, pos());
    }
    assert.deepEqual(sim.step(clock(3950, 50), players).sounds, []);
    const listener = state(sim).records[1].memory;
    assert.equal(listener.targetId, null);
    assert.deepEqual(listener.lastKnown, at === 1400 ? pos() : null);
  }
  sim.dispose();
});

test('only reachable visible drops compete, ties are stable and rejection releases the applicant', () => {
  const spec = family('goblin'), residents = group(spec);
  const [guard, second, third] = residents.actors;
  const anchors = [seat('lookout')];
  const drops = ['b', 'a'].map(sourceId => stimulus('weapon', 10, { sourceId, shared: true }));
  drops.push(stimulus('item', 10.01, { shared: true, sourceId: 'far' }),
    stimulus('item', 2, { shared: true, sourceId: 'hidden', occlusion: 1 }),
    stimulus('item', 3, { shared: true, sourceId: 'blocked', reachable: false }),
    stimulus('item', 1, { sourceId: 'private', observerId: guard.actorId }));
  const before = structuredClone(residents);
  const first = plan(spec, residents, anchors, frame(), drops);
  assert.deepEqual(first.map(d => d.anchorId), ['lookout', 'a', 'b']);
  assert.ok(first.every(d => !d.action));
  assert.deepEqual(residents, before);
  residents.taken = ['a'];
  residents.records = [{ actorId: third.actorId, itemId: 'b' }];
  assert.deepEqual(plan(spec, residents, anchors, frame(), drops).map(d => d.anchorId), ['lookout', null, 'b']);
  const hazard = stimulus('conductive', 4, { observerId: third.actorId });
  const next = plan(spec, residents, [...anchors, seat('escape')], frame(), [...drops, hazard]);
  assert.equal(next.find(d => d.actorId === second.actorId).anchorId, 'b');
  assert.equal(next[2].duty, 'evade');
  second.brokenParts.push('arm_r');
  assert.equal(plan(spec, residents, anchors, frame(), drops)[1].duty, 'idle');
});

test('hunger and distance gate food, silent undead ignore bait, lone goblins cannot chat', () => {
  for (const key of ['goblin', 'skeleton', 'zombie', 'ogre']) {
    const spec = family(key), residents = group(spec);
    const food = [seat('food', 12)];
    assert.ok(plan(spec, residents, food).every(d => d.duty !== 'feed'));
    residents.records = residents.actors.map(a => ({ actorId: a.actorId, hungry: true }));
    assert.equal(plan(spec, residents, food).filter(d => d.duty === 'feed').length, Number(spec.eats));
    assert.ok(plan(spec, residents, [seat('food', 12.01)]).every(d => d.duty !== 'feed'));
  }
  const goblin = family('goblin'), residents = group(goblin);
  const fire = [seat('fire', 1, 3)];
  const dusk = () => plan(goblin, residents, fire, frame('dusk'));
  assert.ok(dusk().every(d => d.duty === 'chat'));
  residents.actors[0].silenced = true;
  residents.actors[1].brokenParts.push('throat');
  assert.ok(dusk().every(d => d.duty !== 'chat'));
  assert.ok(plan(goblin, residents, [seat('fire', 1, 3, { lit: false })], frame('dusk')).every(d => !d.anchorId));
});

test('skeletons hold the boundary, answer recall and never retreat from low morale', () => {
  const spec = family('skeleton'), residents = group(spec, { capacity: 1 });
  const id = residents.actors[0].actorId;
  residents.spawn = site(spec);
  residents.alarmed = true;
  residents.records = [{ actorId: id, morale: 0 }];
  const anchors = [seat('alcove'), seat('lookout'), seat('escape')];
  const order = (z, extra = []) => plan(spec, residents, anchors, clock(4000, 4000),
    { [id]: [stimulus('sight', z), ...extra] })[0];
  assert.equal(order(12).duty, 'guard');
  assert.equal(order(12.01).anchorId, 'alcove');
  assert.equal(order(2, [stimulus('recall')]).duty, 'return');
  assert.equal(order(1, [stimulus('food')]).duty, 'guard');
});

test('kobolds maintain real bells, return to dens and regroup on visible danger', () => {
  const spec = family('kobold'), residents = group(spec, { capacity: 1 });
  const a = residents.actors[0];
  const anchors = [seat('bell'), seat('den', 2)];
  assert.equal(plan(spec, residents, anchors, frame('dusk'))[0].duty, 'maintain_bell');
  a.brokenParts.push('arm_r');
  assert.equal(plan(spec, residents, anchors, frame('dusk'))[0].anchorId, 'den');
  assert.equal(plan(spec, residents, anchors, frame('midnight'))[0].duty, 'return');
  residents.alarmed = true;
  residents.records = [{ actorId: a.actorId, morale: 29 }];
  const decision = plan(spec, residents, anchors, clock(2500, 2500), { [a.actorId]: [stimulus('sight')] })[0];
  assert.deepEqual([decision.duty, decision.anchorId, decision.clip], ['regroup', 'den', 'run']);
});

test('orcs respond to heard horns and casualties without learning an unseen enemy position', () => {
  const spec = family('orc'), residents = group(spec);
  const [first, second] = residents.actors;
  const anchors = [seat('reinforce', 1, 3), seat('stores', 2, 3)];
  const horn = stimulus('horn', 20, { strength: 45, sourceId: 'sentry' });
  const heard = plan(spec, residents, anchors, frame('noon'), new Map([[second.actorId, [horn]]]));
  assert.equal(heard[1].duty, 'regroup');
  assert.equal(heard[1].action, null);
  assert.equal(heard[0].duty, 'guard_food');
  const unheard = plan(spec, residents, anchors, frame('noon'), { [second.actorId]: [{ ...horn, occlusion: 2 }] });
  assert.equal(unheard[1].duty, 'guard_food');
  residents.alarmed = true;
  residents.records = [{ actorId: first.actorId, casualtyRatio: 0.4 }];
  assert.equal(plan(spec, residents, anchors, clock(2500, 2500),
    { [first.actorId]: [stimulus('sight')] })[0].duty, 'regroup');
});

test('zombies follow only audible stimuli, stop at a blocked path and wander when the stimulus ends', () => {
  const spec = family('zombie'), residents = group(spec, { capacity: 1 });
  const { actorId } = residents.actors[0];
  const anchors = [seat('route')];
  const act = inputs => plan(spec, residents, anchors, frame('night'), { [actorId]: inputs })[0];
  const sound = stimulus('sound', 3, { strength: 8 });
  assert.equal(act([sound]).duty, 'follow_sound');
  assert.equal(act([{ ...sound, reachable: false }]).duty, 'blocked');
  assert.equal(act([{ ...sound, occlusion: 2 }]).duty, 'wander');
  assert.equal(act([]).duty, 'wander');
  assert.equal(act([sound]).action, null);
});

test('ogres guard food, drive off intruders and only retreat with an open escape away from home', () => {
  const spec = family('ogre'), residents = group(spec, { capacity: 1 });
  const a = residents.actors[0];
  residents.spawn = site(spec);
  residents.records = [{ actorId: a.actorId, morale: 24 }];
  const anchors = [seat('stores'), seat('escape')];
  assert.equal(plan(spec, residents, anchors)[0].duty, 'guard_food');
  const act = seats => plan(spec, residents, seats, clock(3000, 3000), { [a.actorId]: [stimulus('sight', a.pos.z + 1)] })[0];
  a.pos = pos(11.99);
  assert.equal(act(anchors).duty, 'drive_off');
  a.pos = pos(12);
  assert.equal(act(anchors).duty, 'retreat');
  assert.equal(act([]).duty, 'drive_off');
});

test('confirmed gear, rules, parts, clips and readiness intersect, disarm takes effect immediately', () => {
  const spec = family('goblin'), spawn = site(spec, { capacity: 1 });
  const residents = group(spec, { capacity: 1 });
  const a = residents.actors[0], bow = 'c2_wep_emeraldbough_heartwood_longbow';
  a.knownActions = ['basic_ranged'];
  a.brokenParts.push('throat');
  const ready = (id, skill) => id === a.actorId && skill === 'bow_projectile';
  const sim = new CampSimulation({ roll, species: profiles, ready, observe: () => [stimulus('sight', 6)] });
  sim.mount(spawn, residents);
  const f = { ...clock(2500, 2500), ready };
  sim.step(f, players);
  const act = (camp = state(sim), patch = {}) => plan(spec, camp, spawn.anchors, { ...f, ...patch })[0];
  assert.equal(act().action, null);
  sim.consume(event('equip', 'item.equipped', a.actorId, { itemId: bow }));
  const equipped = state(sim);
  const shot = act(equipped);
  assert.equal(shot.action.skillId, 'bow_projectile');
  assert.deepEqual(shot.action.targetIds, ['visitor']);
  assert.equal(shot.action.expectedRevision, f.revision);
  assert.equal(shot.clip, 'attack');
  assert.equal(act(equipped, { ready: () => false }).action, null);
  assert.equal(act(equipped, { ready: undefined }).action, null);
  for (const patch of [{ knownActions: [] }, { equippedIds: [] }, { availableActions: ['idle'] },
    { brokenParts: ['arm_l', 'throat'] }, { brokenParts: ['arm_r', 'throat'] }, { pos: pos(31) }]) {
    const copy = structuredClone(equipped);
    Object.assign(copy.actors[0], patch);
    assert.equal(act(copy).action, null);
  }
  sim.consume(event('remove', 'item.disarmed', a.actorId, { itemId: bow }));
  sim.consume(event('equip', 'item.equipped', a.actorId, { itemId: bow }));
  assert.equal(act().action, null);
  assert.deepEqual(state(sim).appearances[0].equippedIds, []);
  assert.deepEqual(act(equipped), shot);
  sim.dispose();
});

test('a visible tail action disappears with a lost limb, occlusion, disguise or protected ground', () => {
  const spec = family('lizardfolk'), residents = group(spec, { capacity: 1 });
  const a = residents.actors[0];
  a.knownActions = ['basic_melee'];
  residents.alarmed = true;
  const f = { ...clock(2500, 2500), ready: (_, key) => key === 'tail_sweep' };
  const act = stimulus => plan(spec, residents, [], f, { [a.actorId]: [stimulus] })[0];
  assert.equal(act(stimulus('sight')).action.skillId, 'tail_sweep');
  for (const patch of [{ occlusion: 1 }, { visible: false }, { angleRad: Math.PI }, { disguiseMask: 'cloak' },
    { protected: true }, { reachable: false }]) assert.equal(act(stimulus('sight', 1, patch)).action, null);
  a.brokenParts.push('tail');
  assert.equal(act(stimulus('sight')).action, null);
  a.availableActions = [];
  assert.equal(act(stimulus('sight')).clip, null);
});

test('parley requires explicit language, an intact speaker and confirmed contact, even at high intelligence', () => {
  for (const key of ['skeleton', 'ogre', 'zombie', 'orc']) {
    const spec = family(key), residents = group(spec, { capacity: 1 });
    const a = residents.actors[0];
    a.int = 16;
    const act = (o, s = spec) => plan(s, residents, [], clock(2500, 2500), { [a.actorId]: [o] })[0];
    assert.equal(act(stimulus('sight')).duty === 'parley', key === 'orc');
    assert.notEqual(act(stimulus('damage')).duty, 'parley');
    assert.notEqual(act(stimulus('sight', 2, { occlusion: 1 })).duty, 'parley');
    assert.notEqual(act(stimulus('sight'), { ...spec, canParley: false }).duty, 'parley');
    a.brokenParts.push('throat');
    assert.notEqual(act(stimulus('sight')).duty, 'parley');
  }
});

test('a mid-combat offer holds allies, damage interrupts, a committed truce survives replay then expires', () => {
  const spec = family('orc'), spawn = site(spec, { allowedTiers: [0, 3] });
  const residents = rollCamp(spawn, { species: spec, roll: () => 0.999 });
  const [chief, ally] = residents.actors;
  const ports = { species: profiles, roll, observe: () => [stimulus('sight', 4)], ready: () => true };
  const sim = new CampSimulation(ports);
  sim.mount(spawn, residents);
  const observePlan = () => plan(spec, state(sim), spawn.anchors, { ...clock(2500, 2500), ready: ports.ready });
  sim.step(clock(2500, 2500), players);
  const saved = JSON.parse(JSON.stringify(sim.serialize()));
  assert.deepEqual(observePlan().map(d => d.duty), ['parley', 'hold', 'hold']);
  assert.doesNotMatch(JSON.stringify(observePlan()), /bluff|toll|private|memory|suspicion|cunning|seed/i);
  sim.consume(event('strike', 'combat.damage', ally.actorId, { hpRatio: 0.5, origin: pos(4), sourceId: 'visitor' }));
  assert.ok(!observePlan().some(d => d.duty === 'parley'));
  sim.restore(saved);
  sim.step(clock(10500, 8000), players);
  assert.notEqual(observePlan()[0].duty, 'parley');
  sim.restore(saved);
  const accepted = event('peace', 'camp.truce', chief.actorId, { campId: spawn.campId, untilDay: 1 });
  sim.consume(accepted);
  sim.restore(JSON.parse(JSON.stringify(sim.serialize())));
  sim.consume(accepted);
  assert.equal(state(sim).events.filter(e => e === 'peace').length, 1);
  assert.ok(observePlan().every(d => d.duty === 'hold' && d.action === null));
  const next = { ...clock(5500, 3000), date: { day: 1, phase: 'morning' }, ready: ports.ready };
  sim.step(next, players);
  assert.ok(plan(spec, state(sim), spawn.anchors, next).some(d => d.action || d.duty === 'parley'));
  sim.dispose();
});

test('reversing actors, appearances, records, observations and anchors preserves the exact decision stream', () => {
  for (const spec of Object.values(profiles)) {
    const residents = group(spec, { allowedTiers: [0, 1, 2, 3], capacity: 8 });
    const anchors = [seat('route', 1, 2), seat('lookout'), seat('reinforce'), seat('route', -1, 2, { id: 'other' }),
      seat('cover'), seat('fire', 2, 4), seat('grove'), seat('shelter')];
    residents.records = residents.actors.map(a => ({ actorId: a.actorId, hungry: true }));
    const observations = [stimulus('food', 1, { sourceId: 'food', shared: true }),
      stimulus('weapon', 1, { sourceId: 'gear', shared: true }),
      stimulus('sight', 4, { observerId: residents.actors[0].actorId }),
      stimulus('sight', 5, { observerId: residents.actors[0].actorId, sourceId: 'other' })];
    const f = { ...clock(2500, 2500), ready: () => true };
    const before = structuredClone({ residents, anchors, observations });
    const result = plan(spec, residents, anchors, f, observations);
    assert.deepEqual({ residents, anchors, observations }, before);
    for (const key of ['actors', 'appearances', 'records']) residents[key].reverse();
    assert.deepEqual(plan(spec, residents, anchors.reverse(), f, observations.reverse()), result);
    assert.deepEqual(plan(spec, JSON.parse(JSON.stringify(residents)), anchors, f, observations), result);
  }
});

test('a wounded ogre walks the retreat route instead of driving off a pursuer', () => {
  const spec = family('ogre'), residents = group(spec, { capacity: 1 });
  const a = residents.actors[0];
  residents.spawn = site(spec);
  residents.records = [{ actorId: a.actorId, morale: 20 }];
  a.pos = pos(13);
  a.hpRatio = 0.2;
  const [d] = plan(spec, residents, [seat('den')], clock(2500, 2500), { [a.actorId]: [stimulus('sight', 14)] });
  assert.deepEqual([d.duty, d.anchorId, d.clip], ['retreat', 'den', 'walk']);
});

test('simultaneous sounds follow the strongest audible origin in either observation order', () => {
  const spec = family('zombie'), residents = group(spec, { capacity: 1 });
  const a = residents.actors[0];
  const sound = stimulus('sound', 6, { sourceId: 'bell', strength: 30 });
  const weak = stimulus('sound', 2, { sourceId: 'creak', strength: 3, reachable: false });
  const paths = [seat('route', -1, 1, { id: 'west' }), seat('route', 5, 1, { id: 'east' })];
  for (const sounds of [[weak, sound], [sound, weak]]) {
    const [d] = plan(spec, residents, paths, frame('night'), { [a.actorId]: sounds });
    assert.deepEqual([d.duty, d.anchorId], ['follow_sound', 'east']);
  }
});

test('an unseen ally cannot influence a tactical assignment until observed', () => {
  const spec = family('orc'), residents = group(spec, { capacity: 2 });
  residents.alarmed = true;
  const [a, b] = residents.actors;
  const act = (other, allies) => plan(spec, residents, [seat('route', 1, 2)], clock(2500, 2500),
    { [a.actorId]: other, [b.actorId]: [stimulus('sight'), ...allies] })[1];
  const ally = stimulus('ally', 2, { sourceId: a.actorId });
  const alone = act([], []);
  assert.deepEqual(act([stimulus('sight')], [{ ...ally, occlusion: 1 }]), alone);
  assert.notEqual(act([stimulus('sight')], [ally]).duty, alone.duty);
});

test('incomplete registered routines do not enable a proposed species or hide valid neighbors', () => {
  const result = buildHostileFamilies({ registry, species: {
    ...species, orc: { ...species.orc, availableActions: ['idle'] }, zombie: { ...species.zombie, biomes: null },
  } });
  assert.deepEqual(result.missing, [
    { key: 'orc', reason: 'missing_behavior' }, { key: 'zombie', reason: 'missing_habitat' },
  ]);
  assert.equal(Object.keys(result.profiles).length, 5);
});

test('an interrupted member or missing evasion clip cannot fall through to a nearby drop', () => {
  const spec = family('goblin'), residents = group(spec, { capacity: 2 });
  const [a, b] = residents.actors;
  a.interrupted = true;
  b.availableActions = ['idle', 'walk'];
  const threat = stimulus('hazard', 3, { observerId: b.actorId });
  const result = plan(spec, residents, [seat('weapon'), seat('lookout')], frame(), [threat]);
  assert.ok(result.every(d => d.anchorId === null && d.action === null && d.clip === 'idle'));
});

test('host campfire seats, conversation cooldown and alertness cap a social group', () => {
  const spec = family('goblin'), residents = group(spec, { capacity: 6 });
  const chat = () => plan(spec, residents, [seat('fire', 2, 6)], frame('dusk')).filter(d => d.duty === 'chat');
  assert.equal(chat().length, 4);
  const ids = residents.actors.slice(2, 4).map(a => a.actorId);
  residents.chat = { ids, fire: 'fire', remainingMs: 12000 };
  assert.deepEqual(chat().map(d => d.actorId), ids);
  residents.records = [{ actorId: ids[0], memory: { state: 'ROUTINE', suspicion: 20 } }];
  assert.deepEqual(chat(), []);
  residents.records = [];
  residents.cooldown = 45000;
  assert.deepEqual(chat(), []);
});

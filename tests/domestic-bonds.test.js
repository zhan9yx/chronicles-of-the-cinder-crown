import test from 'node:test';
import assert from 'node:assert/strict';
import { worldLayers, worldRegistry } from '../src/content/world_registry/index.js';
import { createWorldRegistry } from '../src/domain/world/WorldRegistry.js';
import { sourcesFor } from '../src/domain/world/WorldSources.js';
import { CANONICAL_DAY_PHASES, deriveCalendarDate, SECONDS_PER_DAY } from '../src/time/CalendarRules.js';
import { familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { SPECIES, validateSpecies } from '../src/ai/ecology/SpeciesEcology.js';
import { appearance, campEligible } from '../src/ai/ecology/VariantSpawner.js';
import { domesticDefinitions, buildDomesticFamilies } from '../src/ai/ecology/families/DomesticFamilies.js';
import { AnimalBonds } from '../src/ai/ecology/families/AnimalBonds.js';

const keys = ['hound', 'cat', 'horse', 'donkey', 'cattle', 'sheep', 'goat', 'pig', 'chicken', 'duck'];
const species = Object.fromEntries(domesticDefinitions.map(row => [row.key, row.spec]));
const originalCards = structuredClone(keys.map(key => worldRegistry.get(key)));
const originalSpecies = structuredClone(SPECIES);
// Only this isolated registry links the candidate behaviours to copies of the setting cards.
const registry = createWorldRegistry({ ...worldLayers, species: worldLayers.species.map(card =>
  keys.includes(card.id) ? { ...card, species: card.id } : card) });
const { profiles, missing } = buildDomesticFamilies({ registry, species });
const pos = { x: 1, y: 0, z: 3 };
const people = ['ann', 'bob'].map(actorId => ({ actorId, pos: { ...pos, x: 2 } }));
const animal = (speciesId, actorId = 'pet', fields = {}) => ({ actorId, speciesId, pos, alive: true, ...fields });
const anchor = (kind, fields = {}) => ({ kind, id: kind, pos, slots: 1, ...fields });
const frame = (simMs = 0, day = 0, phase = 'morning', fields = {}) => ({
  simMs, date: { ...deriveCalendarDate(day * SECONDS_PER_DAY + 8 * 3600), phase }, ...fields,
});
const service = (options = {}) => new AnimalBonds({
  profiles, roll: () => 0, canReach: () => true, canCare: () => true, ...options,
});
const event = (eventId, type, payload = {}, actorId = 'pet') =>
  ({ eventId, type, actorId, payload: { ownerId: 'ann', ...payload } });
const ok = result => {
  assert.equal(result.ok, true, result.reason);
  return result.events;
};
const denied = (result, reason) => assert.deepEqual(result, { ok: false, reason });

function setup(kind, fields = {}, options = {}) {
  const bonds = service(options);
  const pet = animal(kind, 'pet', fields);
  const actors = [pet, ...people];
  let seq = 0;
  const send = (type, payload, actorId) => bonds.apply(event('e' + (++seq), type, payload, actorId));
  const act = (...args) => ok(send(...args));
  const relation = (ownerId = 'ann') => bonds.relationship('pet', ownerId);
  const step = (time = frame(), roster = actors) => bonds.step(time, roster);
  const care = (ownerId = 'ann') => {
    act('care', { ownerId });
    act('care', { ownerId });
  };
  const tame = () => { care(); act('tame'); };
  const confirm = kind => {
    const [{ payload: { requestId } }] = act(kind);
    act('slotResult', { requestId, accepted: true, slotId: kind + '_1' });
  };
  step();
  return { bonds, pet, actors, send, act, relation, step, care, tame, confirm };
}

test('ten frozen proposals bind registered behaviours without altering the world or the original species', () => {
  assert.deepEqual(domesticDefinitions.map(row => row.key), keys);
  assert.ok(Object.isFrozen(domesticDefinitions));
  assert.deepEqual(missing, []);
  assert.deepEqual(Object.keys(profiles), keys);
  const unlinked = new Map(originalCards.map(card => [card.id, { ...card, species: undefined }]));
  const gaps = keys.map(key => ({ key, reason: 'missing_species' }));
  assert.deepEqual(buildDomesticFamilies({ registry: unlinked, species }), { profiles: {}, missing: gaps });
  assert.deepEqual(buildDomesticFamilies({ registry, species: {} }), { profiles: {}, missing: gaps });
  const baseline = buildDomesticFamilies({ registry: worldRegistry, species: SPECIES });
  assert.deepEqual(baseline.missing, gaps.filter(({ key }) =>
    worldRegistry.get(key).species !== key || SPECIES[key]?.speciesId !== key));
  assert.deepEqual(keys.map(key => worldRegistry.get(key)), originalCards);
  assert.deepEqual(SPECIES, originalSpecies);
  for (const row of domesticDefinitions) {
    const { key, spec, definition } = row;
    assert.ok([row, spec.phaseSlots.dawn, definition.forms].every(Object.isFrozen));
    assert.deepEqual(validateSpecies(spec), []);
    assert.ok(Object.isFrozen(profiles[key].family));
    assert.deepEqual(profiles[key].family, definition);
    assert.equal(campEligible(profiles[key], 0), false);
    assert.ok(definition.habitats.every(h => worldRegistry.get(h).kind === 'habitat'));
    for (const biome of spec.biomes) {
      const forms = ['00000000', '00000001'].map(hash => {
        const look = appearance('farm/1', key, biome, 0, hash, []);
        assert.equal(Object.keys(look).length, 8);
        const view = familyLook(profiles[key], look);
        assert.equal(view.specialty, null);
        assert.equal(view.regional, definition.regional[biome] ?? null);
        return view.form;
      });
      assert.deepEqual(forms, definition.forms);
      assert.notEqual(forms[0], forms[1]);
    }
  }
});

test('missing card, incomplete habitat and absent or inconsistent behaviour are distinct gaps', () => {
  const cards = new Map(registry.all().map(row => [row.id, row]));
  cards.delete('cat');
  cards.set('pig', { ...cards.get('pig'), habitats: ['farmland'] });
  cards.set('goat', { ...cards.get('goat'), species: 'sheep' });
  const supplied = { ...species, horse: species.hound, cattle: { ...species.cattle, availableActions: ['idle'] },
    sheep: { ...species.sheep, int: 0 }, duck: { ...species.duck, int: 4 } };
  delete supplied.donkey;
  const result = buildDomesticFamilies({ registry: cards, species: supplied });
  assert.deepEqual(result.missing, [
    { key: 'cat', reason: 'missing_card' }, { key: 'horse', reason: 'missing_species' },
    { key: 'donkey', reason: 'missing_species' }, { key: 'cattle', reason: 'missing_species' },
    { key: 'sheep', reason: 'missing_species' }, { key: 'goat', reason: 'missing_species' },
    { key: 'pig', reason: 'missing_habitat' },
  ]);
  assert.equal(result.profiles.duck.int, 4);
  assert.deepEqual(Object.keys(result.profiles), ['hound', 'chicken', 'duck']);
});

test('every species uses eight actual schedule slots, weather shelter and a safe missing-anchor fallback', () => {
  for (const spec of Object.values(profiles)) {
    const bonds = service();
    const look = appearance('pet', spec.speciesId, spec.biomes[0], 0, '00000001', []);
    const actor = { actorId: 'pet', pos, appearance: look };
    const activities = new Set();
    for (const phase of CANONICAL_DAY_PHASES) {
      const [activity, kind] = spec.phaseSlots[phase];
      const { decisions: [d], events } = bonds.step(frame(0, 0, phase, { anchors: [anchor(kind)] }), [actor]);
      assert.deepEqual([d.activity, d.anchorId, d.clip], [activity, kind, spec.animationMap[activity]]);
      assert.ok(spec.availableActions.includes(d.clip));
      assert.deepEqual(events, []);
      activities.add(activity);
    }
    assert.ok(activities.size >= 2);
    const storm = frame(1, 0, 'morning', { weather: { kind: 'rain' }, anchors: [anchor('shelter')] });
    assert.equal(bonds.step(storm, [actor]).decisions[0].activity, 'shelter');
    assert.equal(bonds.step(frame(2), [actor]).decisions[0].activity, 'wait');
    assert.equal(look.morphHash, '00000001');
  }
});

test('care is individual, deduplicated and separate from taming and exclusive ownership', () => {
  const { bonds, actors, step, send, act, relation, care } = setup('hound');
  step(frame(), [...actors, animal('hound', 'sibling')]);
  denied(send('tame'), 'unfamiliar');
  const meal = event('meal', 'care', { trust: 99, owned: true });
  ok(bonds.apply(meal));
  denied(bonds.apply(meal), 'duplicate_event');
  assert.equal(relation().trust, 1);
  assert.equal(relation('bob').trust, 0);
  assert.equal(bonds.relationship('sibling', 'ann').trust, 0);
  act('care');
  denied(send('recruit'), 'untamed');
  denied(send('work', { duty: 'guard' }), 'untamed');
  care('bob');
  act('tame');
  denied(send('tame', { ownerId: 'bob' }), 'not_owner');
  denied(send('release', { ownerId: 'bob' }), 'not_owner');
  denied(send('recruit', { ownerId: 'bob' }), 'not_owner');
  assert.equal(relation().owned, true);
  assert.equal(relation('bob').owned, false);
  act('release');
  act('tame', { ownerId: 'bob' });
  assert.equal(relation('bob').owned, true);
  assert.equal(relation().trust, 2);
});

test('injury reduces only the responsible person’s trust and interrupts obedience until soothed', () => {
  const { tame, care, act, confirm, send, relation, step } = setup('hound', { anchors: [anchor('shelter')] });
  tame();
  care('bob');
  confirm('recruit');
  assert.equal(step().decisions[0].activity, 'recall');
  act('hurt');
  assert.equal(relation().trust, 0);
  assert.equal(relation('bob').trust, 2);
  assert.ok(relation().owned && relation().joined && relation().frightened);
  assert.equal(step().decisions[0].activity, 'avoid');
  denied(send('soothe'), 'unfamiliar');
  denied(send('soothe', { ownerId: 'bob' }), 'not_owner');
  care();
  denied(send('recall'), 'frightened');
  act('soothe');
  act('stay');
  assert.equal(relation().following, false);
  act('recall');
  assert.equal(step().decisions[0].targetId, 'ann');
});

for (const kind of ['recruit', 'mount']) {
  test(kind + ' needs a correlated host receipt, with full slots and stale replies leaving the bond intact', () => {
    let authorize = true;
    const { tame, relation, send, act, step } = setup('horse', {}, {
      canCare: (pet, person, type) => type !== 'slotResult' || authorize,
    });
    tame();
    const before = relation();
    const [request] = act(kind, { accepted: true, slotId: 'forged' });
    assert.equal(request.type, kind + 'Requested');
    const { requestId } = request.payload;
    assert.deepEqual(relation(), before);
    assert.deepEqual(step().events, []);
    denied(send(kind), 'occupied');
    const receipt = { requestId, accepted: true, slotId: 'first' };
    denied(send('slotResult', { ...receipt, ownerId: 'bob' }), 'not_owner');
    denied(send('slotResult', { ...receipt, requestId: 'other' }), 'stale_request');
    denied(send('slotResult', { ...receipt, slotId: '' }), 'missing_slot');
    authorize = false;
    denied(send('slotResult', receipt), 'denied');
    authorize = true;
    act('slotResult', { requestId, accepted: false, reason: 'full' });
    assert.deepEqual(relation(), before);
    denied(send('slotResult', receipt), 'stale_request');
    const [retry] = act(kind);
    receipt.requestId = retry.payload.requestId;
    act('slotResult', receipt);
    assert.equal(relation()[kind === 'mount' ? 'mounted' : 'joined'], true);
    assert.equal(step().decisions[0].activity, kind === 'mount' ? 'ridden' : 'follow');
    denied(send('slotResult', receipt), 'stale_request');
  });
}

test('a startled horse releases its rider, cancels late requests and needs calming before remounting', () => {
  const { tame, confirm, act, send, relation, step } = setup('horse');
  tame();
  confirm('mount');
  const [pending] = act('recruit');
  const events = act('startle', { ownerId: null });
  assert.deepEqual(events.map(e => e.type), ['requestCancelled', 'slotReleased']);
  assert.equal(events[1].payload.slotId, 'mount_1');
  assert.equal(relation().mounted, false);
  assert.equal(step().decisions[0].activity, 'avoid');
  denied(send('mount'), 'frightened');
  act('soothe');
  denied(send('slotResult', { ...pending.payload, accepted: true, slotId: 'party' }), 'stale_request');
  confirm('mount');
  assert.equal(act('dismount')[0].payload.kind, 'mount');
  denied(send('dismount'), 'not_mounted');
});

test('a blocked route stops care and pursuit, then emits one lost and one found event across reload', () => {
  const samples = [];
  let open = true;
  const options = { canReach: (_, p, target) => target !== 'ann' || open,
    roll: key => { samples.push(JSON.parse(key)); return 0.5; } };
  const { actors, bonds, step, send, tame, confirm } = setup('hound', {}, options);
  tame();
  confirm('recruit');
  open = false;
  denied(send('care'), 'unreachable');
  assert.equal(step(frame(50)).decisions[0].activity, 'wait');
  assert.deepEqual(step(frame(11049), []).events, []);
  const restored = service(options);
  restored.restore(JSON.parse(JSON.stringify(bonds.serialize())));
  const lost = restored.step(frame(11050), actors);
  assert.deepEqual(lost, step(frame(11050)));
  assert.equal(lost.decisions[0].activity, 'lost');
  assert.equal(lost.decisions[0].targetId, null);
  assert.deepEqual(lost.events.map(e => e.type), ['lost']);
  assert.ok(restored.relationship('pet', 'ann').lost);
  assert.deepEqual(restored.step(frame(12000), [actors[0]]).events, []);
  assert.deepEqual(samples, [['pet', 'ann', 50, 'search']]);
  open = true;
  const found = restored.step(frame(13000), actors);
  assert.equal(found.decisions[0].activity, 'recall');
  assert.deepEqual(found.events.map(e => e.type), ['found']);
  assert.equal(restored.relationship('pet', 'ann').lost, false);
  assert.deepEqual(restored.step(frame(13000), actors).events, []);
});

test('leaving while disconnected clears work, movement and both slots without erasing ownership', () => {
  const { step, tame, confirm, act, relation, send } = setup('horse');
  tame();
  confirm('recruit');
  act('work', { duty: 'haul' });
  confirm('mount');
  step(frame(20), []);
  denied(send('leave', { ownerId: 'bob' }), 'not_owner');
  const releases = act('leave');
  assert.deepEqual(releases.map(e => e.payload.slotId).sort(), ['mount_1', 'recruit_1']);
  assert.equal(new Set(releases.map(e => e.eventId)).size, 2);
  assert.deepEqual(relation(), { owned: true, trust: 2, frightened: false, joined: false,
    mounted: false, following: false, work: null, lost: false, nextProductDay: 0 });
  assert.deepEqual(step(frame(20000)).events, []);
  assert.deepEqual(act('leave'), []);
  const [pending] = act('recruit');
  assert.equal(act('leave')[0].type, 'requestCancelled');
  denied(send('slotResult', { ...pending.payload, accepted: true, slotId: 'later' }), 'stale_request');
});

test('work is independent of following, interrupted by danger and limited to each species', () => {
  const { pet, step, tame, confirm, send, act, relation } = setup('donkey');
  tame();
  denied(send('mount'), 'not_rideable');
  denied(send('work', { duty: 'unload' }), 'unsupported_work');
  denied(send('work', { duty: 'track' }), 'unsupported_work');
  confirm('recruit');
  act('work', { duty: 'carry' });
  assert.equal(step().decisions[0].activity, 'carry');
  pet.danger = true;
  assert.equal(step().decisions[0].activity, 'refuse');
  assert.equal(relation().work, 'carry');
  pet.danger = false;
  denied(send('work', { duty: 'unload' }), 'frightened');
  assert.equal(step().decisions[0].activity, 'carry');
  denied(send('work', { duty: 'unload', ownerId: 'bob' }), 'not_owner');
  assert.deepEqual(act('work', { duty: 'unload', itemId: 'forged' }), []);
  assert.equal(step().decisions[0].activity, 'unload');
  act('stopWork');
  assert.equal(step().decisions[0].activity, 'follow');
  const dog = setup('hound', { anchors: [anchor('gate'), anchor('trail')] });
  dog.tame();
  for (const duty of ['track', 'guard']) {
    dog.act('work', { duty });
    assert.equal(dog.step().decisions[0].activity, duty);
  }
});

test('cat approaches a familiar owner, shelters from rain and hides when frightened', () => {
  const { step, tame, act, send, confirm } = setup('cat', { anchors: [anchor('sill'), anchor('shelter')] });
  const afternoon = frame(0, 0, 'afternoon');
  assert.equal(step(afternoon).decisions[0].activity, 'bask');
  tame();
  assert.equal(step(afternoon).decisions[0].activity, 'approach');
  assert.equal(step({ ...afternoon, weather: 'rain' }).decisions[0].activity, 'shelter');
  confirm('recruit');
  denied(send('recall'), 'cannot_follow');
  act('startle');
  assert.equal(step(afternoon).decisions[0].activity, 'hide');
});

test('crowded gates and troughs respect capacity in either actor order, with a safe flock refuge', () => {
  const roster = [animal('goat', 'a'), animal('goat', 'b'), animal('pig', 'c'), animal('pig', 'd'),
    animal('sheep', 'e', { danger: true })];
  const dawn = frame(0, 0, 'dawn', { anchors: [anchor('trough'), anchor('gate'), anchor('herd')] });
  const a = service(), b = service();
  const first = a.step(dawn, roster);
  assert.deepEqual(first, b.step({ ...dawn, anchors: dawn.anchors.toReversed() }, roster.toReversed()));
  assert.deepEqual(a.serialize(), b.serialize());
  assert.deepEqual(first.decisions.map(d => [d.activity, d.anchorId]), [
    ['crowd', 'gate'], ['yield', null], ['feed', 'trough'], ['compete', null], ['huddle', 'herd'],
  ]);
});

test('no phantom water, unreachable anchor or unavailable movement clip is used', () => {
  const { step, pet } = setup('duck', {}, { canReach: (_, p, target) => target !== 'pond' });
  const morning = frame(1, 0, 'morning', { anchors: [anchor('pond'), anchor('shallows')] });
  assert.equal(step(morning).decisions[0].clip, 'swim');
  assert.equal(step({ ...morning, highTide: true }).decisions[0].activity, 'wait');
  pet.availableActions = ['idle'];
  assert.equal(step(morning).decisions[0].clip, 'idle');
  delete pet.availableActions;
  pet.brokenParts = ['leg'];
  assert.equal(step(morning).decisions[0].anchorId, null);
});

for (const [key, habitatId, type, material] of [
  ['cattle', 'grazing', 'milking', 'fresh_milk'], ['goat', 'hills', 'milking', 'fresh_milk'],
  ['chicken', 'town_village', 'egg_laying', 'poultry_egg'], ['duck', 'farmland', 'egg_laying', 'poultry_egg'],
  ['sheep', 'grazing', 'shearing', 'wool'],
]) {
  test(key + ' yields one verifiable opportunity, never goods, with persistent individual cooldown', () => {
    const { bonds, actors, tame, care, act, send, relation } = setup(key, { habitatId });
    tame();
    care('bob');
    denied(send(type, { ownerId: 'bob' }), 'not_owner');
    const action = event('collect', type, { quantity: 99, itemId: 'forged', where: 'mine', day: 99 });
    const [out] = ok(bonds.apply(action));
    assert.equal(out.type, 'yieldOpportunity');
    assert.deepEqual(out.payload, { ownerId: 'ann', via: 'drop', from: [key], where: habitatId, event: type });
    assert.deepEqual(sourcesFor(out.payload).map(item => item.id), [material]);
    denied(bonds.apply(action), 'duplicate_event');
    denied(send(type), 'cooldown');
    act('leave');
    assert.equal(relation().nextProductDay, key === 'sheep' ? 7 : 1);
    act('release');
    act('tame', { ownerId: 'bob' });
    denied(send(type, { ownerId: 'bob' }), 'cooldown');
    const loaded = service();
    loaded.restore(JSON.parse(JSON.stringify(bonds.serialize())));
    denied(loaded.apply(action), 'duplicate_event');
    const next = event('next', type, { ownerId: 'bob' });
    assert.deepEqual(loaded.step(frame(5, 1), actors).events, []);
    if (key === 'sheep') {
      denied(loaded.apply(next), 'cooldown');
      loaded.step(frame(10, 7), actors);
      denied(loaded.apply(next), 'out_of_season_or_phase');
      loaded.step(frame(15, 14), actors);
    }
    const [again] = ok(loaded.apply(next));
    assert.notEqual(again.eventId, out.eventId);
    assert.equal(again.payload.ownerId, 'bob');
    assert.deepEqual(loaded.step(frame(25, 21), actors).events, []);
    if (key === 'sheep') denied(loaded.apply(event('winter', type, { ownerId: 'bob' })), 'out_of_season_or_phase');
  });
}

test('an invalid site, wrong event, illness, fright or wrong time cannot consume a milk cycle', () => {
  let healthy = false;
  const { step, send, pet, act, tame, relation } = setup('cattle', { habitatId: 'farmland' },
    { canCare: (_, person, type) => type !== 'milking' || healthy });
  tame();
  denied(send('milking'), 'denied');
  healthy = true;
  denied(send('milking', { where: 'grazing' }), 'no_matching_source');
  pet.habitatId = 'grazing';
  step(frame(1, 0, 'noon'));
  denied(send('milking'), 'out_of_season_or_phase');
  step(frame(2, 0, 'dusk'));
  denied(send('shearing'), 'no_matching_source');
  act('startle');
  denied(send('milking'), 'frightened');
  act('soothe');
  act('work', { duty: 'plow' });
  assert.equal(relation().nextProductDay, 0);
  act('milking');
  assert.equal(relation().work, 'plow');
});

test('two cattle have independent deadlines and source identities, with one global event receipt', () => {
  const { actors, bonds, step, act, tame } = setup('cattle', { habitatId: 'grazing' });
  const other = animal('cattle', 'second', { habitatId: 'grazing' });
  step(frame(), [...actors, other]);
  tame();
  for (const type of ['care', 'care', 'tame']) act(type, {}, 'second');
  const [first] = ok(bonds.apply(event('milk_a', 'milking')));
  denied(bonds.apply(event('milk_a', 'milking', {}, 'second')), 'duplicate_event');
  assert.equal(bonds.relationship('second', 'ann').nextProductDay, 0);
  const [second] = ok(bonds.apply(event('milk_b', 'milking', {}, 'second')));
  assert.notEqual(first.eventId, second.eventId);
  assert.deepEqual(first.payload, second.payload);
});

test('pending requests survive a JSON round trip but only live, reachable actors can accept a slot', () => {
  const { actors, bonds, act, tame } = setup('horse');
  tame();
  const [request] = act('mount');
  const receipt = event('confirm', 'slotResult', { requestId: request.payload.requestId, accepted: true, slotId: 'saddle' });
  request.payload.requestId = 'changed';
  const loaded = service();
  const save = JSON.parse(JSON.stringify(bonds.serialize()));
  loaded.restore(save);
  save.records[0].pending.requestId = 'other';
  assert.deepEqual(loaded.serialize(), bonds.serialize());
  denied(loaded.apply(receipt), 'unreachable');
  assert.deepEqual(loaded.step(frame(), actors).events, []);
  ok(loaded.apply(receipt));
  denied(loaded.apply(receipt), 'duplicate_event');
  assert.equal(loaded.relationship('pet', 'ann').mounted, true);
  const dead = [{ ...actors[0], alive: false }, ...people];
  const result = loaded.step(frame(1), dead);
  assert.deepEqual(result.decisions, []);
  assert.deepEqual(result.events.map(e => e.payload.slotId), ['saddle']);
  assert.deepEqual(loaded.step(frame(2), dead).events, []);
  denied(loaded.apply(event('feed', 'care')), 'unreachable');
});

test('bad saves, mismatched identities and time reversal leave live state and receipts intact', () => {
  const { bonds, step, actors, tame, act } = setup('hound');
  tame();
  act('recruit');
  step(frame(200, 3));
  const before = bonds.serialize();
  for (const corrupt of [
    save => { save.schemaVersion++; },
    save => { save.seen.push(save.seen[0]); },
    save => { save.records.push(save.records[0]); },
    (_, row) => { row.trust[0][1] = NaN; },
    (_, row) => { row.trust.push(row.trust[0]); },
    (_, row) => { row.ownerId = 'nobody'; },
    (_, row) => { row.speciesId = 'wolf'; },
    (_, row) => { row.following = true; },
    (_, row) => { row.rideSlot = 'saddle'; },
    (_, row) => { row.work = 'carry'; },
    (_, row) => { row.nextProductDay = -1; },
    (_, row) => { row.pending.requestId = 'unseen'; },
    (_, row) => { row.pending.kind = 'mount'; },
    (_, row) => { row.frightened = true; },
  ]) {
    const save = bonds.serialize();
    corrupt(save, save.records[0]);
    assert.throws(() => bonds.restore(save));
    assert.deepEqual(bonds.serialize(), before);
  }
  assert.throws(() => step(frame(199, 3)));
  assert.throws(() => step(frame(201, 2)));
  assert.throws(() => step(frame(201, 3), [...actors, actors[0]]));
  assert.throws(() => step(frame(201, 3), [animal('cat')]));
  const wrong = appearance('other', 'hound', 'walled_town', 0, '00000000', []);
  assert.throws(() => step(frame(201, 3), [{ ...actors[0], appearance: wrong }]));
  assert.deepEqual(bonds.serialize(), before);
  act('slotResult', { requestId: before.records[0].pending.requestId, accepted: true, slotId: 'party' });
  bonds.dispose();
  assert.equal(bonds.relationship('pet', 'ann'), null);
  denied(bonds.apply(event('x', 'care')), 'unavailable');
  assert.throws(() => bonds.restore(before));
});

test('callbacks cannot reenter, authorize asynchronously or half-commit a failed simulation step', () => {
  let mode = 'allow';
  const bonds = service({
    canCare() {
      if (mode === 'async') return Promise.resolve(true);
      denied(bonds.apply(event('nested', 'care')), 'unavailable');
      return true;
    },
    roll: () => mode === 'bad_roll' ? 1 : 0,
  });
  const actors = [animal('cat'), ...people];
  bonds.step(frame(), actors);
  denied(bonds.apply(null), 'invalid_event');
  denied(bonds.apply(event('invalid', 'care', { ownerId: ' ' })), 'invalid_owner');
  mode = 'async';
  denied(bonds.apply(event('meal', 'care')), 'denied');
  mode = 'allow';
  for (const [i, type] of ['care', 'care', 'tame', 'recruit'].entries()) ok(bonds.apply(event(String(i), type)));
  ok(bonds.apply(event('yes', 'slotResult', { requestId: '3', accepted: true, slotId: 'pet' })));
  assert.equal(bonds.relationship('pet', 'ann').trust, 2);
  const before = bonds.serialize();
  mode = 'bad_roll';
  assert.throws(() => bonds.step(frame(5), []));
  assert.deepEqual(bonds.serialize(), before);
  denied(bonds.apply(event('fake', 'grant')), 'unsupported_action');
  ok(bonds.apply(event('leave', 'leave')));
});

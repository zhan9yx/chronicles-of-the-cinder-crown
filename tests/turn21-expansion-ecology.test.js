import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as catalogModule from '../src/ai/ecology/FamilyCatalog.js';
import { compileFamilies, families } from '../src/ai/ecology/FamilyCatalog.js';
import * as expansionModule from '../src/ai/ecology/families/ExpansionFamilies.js';
import { buildExpansionFamilies, expansionDefinitions } from '../src/ai/ecology/families/ExpansionFamilies.js';
import { expansionLooks } from '../src/ai/ecology/families/ExpansionLooks.js';
import { wildDefinitions } from '../src/ai/ecology/families/WildFamilies.js';
import { domesticDefinitions } from '../src/ai/ecology/families/DomesticFamilies.js';
import * as wildPopModule from '../src/ai/ecology/families/WildPopulation.js';
import { WildPopulation } from '../src/ai/ecology/families/WildPopulation.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { SPECIES, validateSpecies } from '../src/ai/ecology/SpeciesEcology.js';
import { appearance, campEligible, rollCamp } from '../src/ai/ecology/VariantSpawner.js';
import { actionNames } from '../src/core/creature_motion/CreatureActions.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import { familyCoverage } from '../src/core/creature_motion/FamilyCoverage.js';
import { worldLayers, worldRegistry } from '../src/content/world_registry/index.js';
import { ENTRIES as EXPANSION_ENTRIES } from '../src/content/packs/fauna/creature_families_expansion/index.js';
import { FamilyRuntime } from '../src/app/FamilyRuntime.js';
import { CANONICAL_DAY_PHASES } from '../src/time/CalendarRules.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const EXPANSION_CAMP_IDS = ['bandit', 'boarfolk', 'dragonkin', 'goatman', 'vampire'];
const EXPANSION_WILD_IDS = [
  'antfolk', 'crow', 'dryad', 'fire_elemental', 'ghost', 'ghoul', 'giant_rat', 'griffin',
  'harpy', 'ice_elemental', 'man_eating_plant', 'snow_leopard', 'treant', 'troll', 'werewolf',
  'wind_sprite',
];
const ALL_EXPANSION_IDS = [...EXPANSION_CAMP_IDS, ...EXPANSION_WILD_IDS].sort();

const NEUTRAL_WILD_IDS = new Set([
  'antfolk', 'crow', 'dryad', 'fire_elemental', 'ghost', 'giant_rat', 'griffin',
  'ice_elemental', 'snow_leopard', 'treant', 'wind_sprite',
]);
const HOSTILE_WILD_IDS = new Set(['ghoul', 'harpy', 'man_eating_plant', 'troll', 'werewolf']);

const MERGED_WILD_PROFILES = Object.freeze({ ...families.wild, ...families.expansion.wild });
const MERGED_WILD_DEFINITIONS = Object.freeze([...wildDefinitions, ...families.expansion.wildDefinitions]);
const BINDINGS_BY_FAMILY = new Map(familyBindings.map((row) => [row.familyId ?? row.id, row]));

const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });
const anchor = (kind, x = 0, patch = {}) => ({ id: kind, kind, slots: 6, pos: pos(x), ...patch });
const cue = (kind, x = 3, patch = {}) => ({ kind, sourceId: `${kind}/1`, origin: pos(x), ...patch });
const frame = (tick, patch = {}) => ({
  tick,
  dtMs: 50,
  simMs: tick * 1000,
  date: { day: 1, phase: 'dawn' },
  weather: 'clear',
  players: [{ actorId: 'hero', pos: pos(1), alive: true }],
  ...patch,
});

function keyedRoll(seed) {
  return (key) => {
    let h = 2166136261;
    for (const ch of `${seed}/${key}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

function makeWildHost(ports = {}) {
  return new WildPopulation({
    profiles: MERGED_WILD_PROFILES,
    definitions: MERGED_WILD_DEFINITIONS,
    roll: () => 0.5,
    reachable: () => true,
    ...ports,
  });
}

function makeWildSite(key, anchors, patch = {}) {
  const spec = MERGED_WILD_PROFILES[key];
  const habitatId = patch.habitatId ?? spec.family.habitats[0];
  const biomeId = patch.biomeId ?? spec.habitatBiomes[habitatId]?.[0] ?? spec.biomes[0];
  return {
    id: `${key}/site`,
    center: pos(),
    radiusM: 25,
    capacity: 10,
    habitatId,
    biomeId,
    anchors,
    ...patch,
  };
}

function makeWildRoster(key, actorIds = [key], patch = {}) {
  const spec = MERGED_WILD_PROFILES[key];
  const biomeId = patch.biomeId ?? spec.biomes[0];
  const tier = patch.tier ?? 0;
  const actorPatch = { ...patch };
  delete actorPatch.biomeId;
  delete actorPatch.tier;
  return {
    actors: actorIds.map((actorId) => ({
      actorId,
      pos: pos(),
      alive: true,
      hpRatio: 1,
      parts: [...spec.parts],
      brokenParts: [],
      availableActions: [...spec.availableActions],
      equippedIds: [],
      ...actorPatch,
    })),
    appearances: actorIds.map((actorId) =>
      appearance(actorId, spec.speciesId, biomeId, tier, 'beef0001', actorPatch.equippedIds ?? [])
    ),
  };
}

test('export budget stays minimal, expansion pack is enabled, and production AI never imports packs', () => {
  assert.deepEqual(Object.keys(expansionModule).sort(), ['buildExpansionFamilies', 'expansionDefinitions']);
  assert.deepEqual(Object.keys(catalogModule).sort(), ['compileFamilies', 'families']);
  assert.deepEqual(Object.keys(wildPopModule).sort(), ['WildPopulation']);

  const manifest = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'src/content/packs/manifest.json'), 'utf8')
  );
  const entry = manifest.packs.find((row) => row.packId === 'pack_fauna_creature_families_expansion');
  assert.ok(entry);
  assert.equal(entry.enabled, true);

  const source = fs.readFileSync(path.join(REPO_ROOT, 'src/ai/ecology/families/ExpansionFamilies.js'), 'utf8');
  assert.equal(/content\/packs/.test(source), false);
});

test('FamilyCatalog binds all 51 families while keeping legacy pools and old-seed camp rolls unchanged', () => {
  assert.equal(Object.keys(families.profiles).length, 51);
  assert.equal(Object.keys(families.byCard).length, 51);
  assert.deepEqual(
    [families.camps, families.wild, families.domestic].map((pool) => Object.keys(pool).length),
    [7, 13, 10]
  );

  for (const id of ALL_EXPANSION_IDS) {
    assert.equal(Object.hasOwn(families.camps, id), false, `${id} must stay out of legacy camps`);
    assert.equal(Object.hasOwn(families.wild, id), false, `${id} must stay out of legacy wild`);
    assert.equal(Object.hasOwn(families.domestic, id), false, `${id} must stay out of legacy domestic`);
    assert.equal(Object.hasOwn(families.residents, id), false, `${id} must stay out of legacy residents`);
    assert.equal(families.byCard[id].speciesId, id);
    assert.equal(families.profiles[id], families.byCard[id]);
  }

  assert.deepEqual(Object.keys(families.expansion.camps).sort(), EXPANSION_CAMP_IDS);
  assert.deepEqual(Object.keys(families.expansion.wild).sort(), EXPANSION_WILD_IDS);
  assert.deepEqual(Object.keys(families.expansion.profiles).sort(), ALL_EXPANSION_IDS);
  assert.deepEqual(Object.keys(families.expansion.byCard).sort(), ALL_EXPANSION_IDS);
  assert.equal(families.expansion.definitions.length, 21);
  assert.deepEqual(families.expansion.campDefinitions.map((r) => r.key).sort(), EXPANSION_CAMP_IDS);
  assert.deepEqual(families.expansion.wildDefinitions.map((r) => r.key).sort(), EXPANSION_WILD_IDS);
  assert.ok(Object.isFrozen(families.expansion));
  assert.ok(Object.isFrozen(families.expansion.camps));
  assert.ok(Object.isFrozen(families.expansion.wild));
  assert.ok(Object.isFrozen(expansionDefinitions));

  const legacyCampBiomes = [...new Set(Object.values(families.camps).flatMap((spec) => spec.biomes))].sort();
  const legacyCampIds = new Set(Object.keys(families.camps));
  for (const biomeId of legacyCampBiomes) {
    for (let i = 0; i < 40; i += 1) {
      const spawn = {
        regionId: 'outer',
        campId: `legacy_${biomeId}_${i}`,
        biomeId,
        capacity: 4,
        ring: 'R2',
        allowedTiers: [0, 1, 2],
        anchors: [],
        center: pos(),
      };
      const roster = rollCamp(spawn, { roll: keyedRoll(`seed-${i}`), species: families.camps });
      for (const app of roster.appearances) {
        assert.ok(legacyCampIds.has(app.speciesId), `unexpected expansion species ${app.speciesId} in legacy pool`);
      }
      // Same seed and spawn always produces identical roster deterministically.
      const replay = rollCamp(spawn, { roll: keyedRoll(`seed-${i}`), species: families.camps });
      assert.deepEqual(roster, replay);
    }
  }

  // Default FamilyRuntime keeps legacy 13-family WildPopulation without injecting expansion definitions.
  const runtime = new FamilyRuntime({ wildReachable: () => true }, () => 0.5);
  assert.throws(
    () => runtime.wild.mount(makeWildSite('antfolk', [anchor('burrow')]), makeWildRoster('antfolk')),
    /habitat/
  );
  runtime.dispose();
});

test('species.json binds 21 expansion cards, preserves legacy identities, and keeps habitatBiomes exact', () => {
  const speciesCards = worldLayers.species.filter((card) => Object.hasOwn(card, 'species'));
  assert.equal(speciesCards.length, 51);
  assert.equal(new Set(speciesCards.map((card) => card.species)).size, 51);

  // Legacy overrides and distinct related species stay separate.
  assert.equal(worldRegistry.get('lizardfolk').species, 'lizardfolk_stalker');
  assert.equal(worldRegistry.get('goblin').species, 'goblin_scavenger');
  assert.equal(worldRegistry.get('bear').species, 'mossback_bear');
  assert.equal(worldRegistry.get('skeleton').species, 'skeleton_warden');
  assert.equal(worldRegistry.get('slime').species, 'mire_slime');
  assert.equal(new Set(['boarfolk', 'orc', 'wild_boar', 'pig'].map((id) => worldRegistry.get(id).species)).size, 4);
  assert.notEqual(worldRegistry.get('werewolf').species, worldRegistry.get('wolf').species);
  assert.equal(families.byCard.werewolf.family.archetype, 'biped');
  assert.equal(families.byCard.wolf.family.archetype, 'quadruped');

  for (const id of ALL_EXPANSION_IDS) {
    const card = worldRegistry.get(id);
    const spec = families.byCard[id];
    const table = expansionLooks[id];
    assert.equal(card.species, id);
    assert.deepEqual(validateSpecies(spec), []);
    assert.equal(spec.family.archetype, table.archetype);
    assert.deepEqual(spec.availableActions, [...table.commonActions]);
    assert.deepEqual(Object.keys(spec.phaseSlots).sort(), [...CANONICAL_DAY_PHASES].sort());
    assert.ok(new Set(Object.values(spec.phaseSlots).map((slot) => slot[0])).size >= 2, `${id} needs >=2 routines`);
    for (const [activity, clip] of Object.entries(spec.animationMap)) {
      assert.ok(Object.hasOwn(actionNames, clip), `${id}.${activity} clip ${clip} must be a 31-key base action`);
      assert.ok(table.commonActions.includes(clip), `${id}.${activity} clip ${clip} must be in commonActions`);
    }
    const binding = BINDINGS_BY_FAMILY.get(id);
    assert.ok(binding, `missing FamilyBindings for ${id}`);
    for (const cls of spec.weaponClasses) {
      assert.ok(binding.capabilities.weaponClasses.includes(cls), `${id} weaponClass ${cls} missing in FamilyBindings`);
    }
    for (const habitatId of spec.family.habitats) {
      assert.ok(card.habitats.includes(habitatId), `${id} habitat ${habitatId} not on card`);
      assert.ok(spec.habitatBiomes[habitatId].length > 0);
      for (const biomeId of spec.habitatBiomes[habitatId]) {
        assert.ok(spec.biomes.includes(biomeId));
      }
    }
    if (EXPANSION_CAMP_IDS.includes(id)) {
      assert.equal(spec.family.social, 'camp');
      assert.equal(spec.family.relation, 'hostile');
    } else if (NEUTRAL_WILD_IDS.has(id)) {
      assert.equal(spec.family.relation, 'neutral');
    } else {
      assert.ok(HOSTILE_WILD_IDS.has(id));
      assert.equal(spec.family.relation, 'hostile');
    }
  }

  // Exact habitat-to-biome pairing rather than flat union.
  assert.deepEqual(families.byCard.boarfolk.habitatBiomes.hills, ['rolling_hills']);
  assert.equal(families.byCard.boarfolk.habitatBiomes.hills.includes('forest'), false);
  assert.equal(families.byCard.boarfolk.habitatBiomes.hills.includes('ruin'), false);
  assert.equal(families.byCard.vampire.family.habitats.includes('town_village'), false);

  // Dragonkin never infers wing part and stays completely disjoint from lizardfolk.
  assert.equal(families.byCard.dragonkin.parts.includes('wing'), false);
  for (const h of families.byCard.lizardfolk.family.habitats) {
    assert.equal(families.byCard.dragonkin.family.habitats.includes(h), false);
  }
  for (const b of families.byCard.lizardfolk.biomes) {
    assert.equal(families.byCard.dragonkin.biomes.includes(b), false);
  }

  // Elementals omit sleep; harpy omits missing base flight clips.
  assert.equal(families.byCard.fire_elemental.availableActions.includes('sleep'), false);
  assert.equal(families.byCard.ice_elemental.availableActions.includes('sleep'), false);
  assert.equal(Object.values(families.byCard.fire_elemental.animationMap).includes('sleep'), false);
  assert.equal(Object.values(families.byCard.ice_elemental.animationMap).includes('sleep'), false);
  assert.equal(families.byCard.harpy.availableActions.includes('fly_flap'), false);
  assert.equal(families.byCard.harpy.availableActions.includes('fly_glide'), false);
});

test('buildExpansionFamilies separates card, habitat and species failures and only narrows biomes', () => {
  const fullSpecies = Object.fromEntries(expansionDefinitions.map((row) => [row.spec.speciesId, row.spec]));
  const alteredRegistry = {
    get(key) {
      const card = worldRegistry.get(key);
      if (key === 'antfolk' || key === 'caldera') return undefined;
      if (key === 'boarfolk') return { ...card, habitats: ['hills'] };
      if (key === 'troll') return { ...card, species: 'other_troll' };
      return card;
    },
  };
  const narrowedAnt = {
    ...fullSpecies.dryad,
    biomes: ['forest', 'river', 'invented_biome'],
  };
  const brokenGhost = {
    ...fullSpecies.ghost,
    availableActions: ['idle'],
  };
  const res = buildExpansionFamilies({
    registry: alteredRegistry,
    species: {
      ...fullSpecies,
      dryad: narrowedAnt,
      ghost: brokenGhost,
      bandit: undefined,
      harpy: { ...fullSpecies.harpy, biomes: ['coastal'] },
    },
  });
  const reasons = Object.fromEntries(res.missing.map((row) => [row.key, row.reason]));
  assert.deepEqual(reasons, {
    antfolk: 'missing_card',
    bandit: 'missing_species',
    boarfolk: 'missing_habitat',
    dragonkin: 'missing_habitat',
    fire_elemental: 'missing_habitat',
    ghost: 'missing_species',
    harpy: 'missing_habitat',
    troll: 'missing_species',
  });
  assert.deepEqual(res.wild.dryad.biomes, ['forest', 'river']);
  assert.deepEqual(res.wild.dryad.habitatBiomes.river, ['river']);
  assert.equal(Object.hasOwn(res.wild.dryad.family.regional, 'river_gorge'), false);
  assert.equal(Object.keys(res.profiles).length, 13);

  assert.throws(() => compileFamilies(alteredRegistry), /Unbound species/);
});

test('all 21 bound expansion families cover 472/472 real model looks and enforce special rules', () => {
  const byFamily = new Map();
  for (const entry of EXPANSION_ENTRIES.filter((e) => e.creatureFamily !== undefined)) {
    const id = entry.creatureFamily.id;
    const list = byFamily.get(id) ?? [];
    list.push(entry);
    byFamily.set(id, list);
  }
  let total = 0;
  for (const id of ALL_EXPANSION_IDS) {
    const spec = families.byCard[id];
    const cov = familyCoverage(spec, byFamily.get(id));
    assert.equal(cov.missing.length, 0, `${id} missing looks: ${JSON.stringify(cov.missing)}`);
    assert.equal(cov.gaps.length, 0, `${id} coverage gaps: ${JSON.stringify(cov.gaps)}`);
    assert.equal(cov.covered.length, expansionLooks[id].looks.length);
    total += cov.covered.length;
  }
  assert.equal(total, 472);

  // Bandit T0/T1 only accepts hooded_dagger or masked_axe.
  const bandit = families.byCard.bandit;
  for (let h = 0; h < 6; h += 1) {
    const look = familyLook(bandit, appearance('b', 'bandit', 'rolling_hills', 0, `0000000${h}`, []));
    assert.ok(look.form === 'hooded_dagger' || look.form === 'masked_axe');
  }
  assert.throws(
    () => familyLook(bandit, appearance('b', 'bandit', 'rolling_hills', 0, '00000000', []), { form: 'base' }),
    (err) => err instanceof TypeError && err.reason === 'unreachable_form'
  );

  // Boarfolk veteran simultaneously hits long_tusks and mud_bristle in alluvial_plain.
  const boar = families.byCard.boarfolk;
  const vetLook = familyLook(
    boar,
    appearance('bf1', 'boarfolk', 'alluvial_plain', 1, '00000000', []),
    { form: 'long_tusks' }
  );
  assert.deepEqual(vetLook, {
    familyId: 'boarfolk',
    rank: 'veteran',
    specialty: null,
    form: 'long_tusks',
    regional: 'mud_bristle',
  });
  assert.equal(familyLook(boar, appearance('bf0', 'boarfolk', 'alluvial_plain', 0, '00000000', [])).regional, null);

  // Snow leopard has 4 ranks and unrollable tier 2.
  const leopard = families.byCard.snow_leopard;
  assert.deepEqual(leopard.family.ranks, ['common', 'stalker', 'chief', 'lord']);
  assert.throws(
    () => familyLook(leopard, appearance('sl2', 'snow_leopard', 'frost', 2, '00000000', [])),
    (err) => err instanceof TypeError && err.reason === 'missing_tier_slot'
  );
  assert.equal(familyLook(leopard, appearance('sl3', 'snow_leopard', 'frost', 3, '00000000', [])).rank, 'chief');

  // Dragonkin rejects swamp without explicit lookBiomeId, succeeds with valid target lookBiomeId.
  const dragonkin = families.byCard.dragonkin;
  assert.throws(
    () => familyLook(dragonkin, appearance('dk1', 'dragonkin', 'swamp', 1, '00000000', [])),
    (err) => err instanceof TypeError && err.reason === 'unsupported_biome'
  );
  assert.equal(
    familyLook(dragonkin, appearance('dk1', 'dragonkin', 'swamp', 1, '00000000', []), { lookBiomeId: 'abyssal_crag' }).regional,
    'ash_scale'
  );
  assert.equal(
    familyLook(dragonkin, appearance('dk2', 'dragonkin', 'swamp', 2, '00000000', []), { lookBiomeId: 'volcanic' }).regional,
    'caldera_ash'
  );
});

test('5 expansion camp families roll, mount and step; 16 expansion wild families are rejected as camps', () => {
  const allAnchors = (id) => [
    'bed', 'fire', 'lookout', 'route', 'shelter', 'stores', 'grove', 'rock', 'bell', 'alcove',
  ].map((kind, i) => ({ id: `${id}:${kind}`, kind, slots: 6, pos: pos(i - 4, 0), roofed: ['bed', 'shelter', 'alcove'].includes(kind) }));

  for (const id of EXPANSION_CAMP_IDS) {
    const spec = families.expansion.camps[id];
    for (let t = 0; t <= 4; t += 1) assert.equal(campEligible(spec, t), true, `${id} T${t}`);
    const spawn = {
      regionId: 'outer',
      campId: `${id}_camp`,
      biomeId: spec.biomes[0],
      capacity: 4,
      ring: 'R2',
      allowedTiers: [0, 1, 2],
      anchors: allAnchors(id),
      center: pos(),
      radiusM: 20,
    };
    const roster = rollCamp(spawn, { roll: keyedRoll(id), species: spec });
    assert.ok(roster.actors.length > 0, `${id} must roll camp actors`);
    const players = [{ actorId: 'hero', pos: pos(1), alive: true }];
    const sim = new CampSimulation({
      roll: keyedRoll(id),
      species: families.expansion.camps,
      reachable: () => true,
      observe: () => [],
    });
    sim.mount(spawn, roster);
    for (const [i, phase] of CANONICAL_DAY_PHASES.entries()) {
      const out = sim.step(frame(i + 1, { dtMs: 250, date: { day: 1, phase } }), players);
      assert.equal(out.decisions.length, roster.actors.length, `${id}/${phase}`);
      for (const d of out.decisions) {
        assert.ok(spec.availableActions.includes(d.clip) || d.clip === 'idle', `${id}/${phase} clip ${d.clip}`);
      }
    }
    const storm = sim.step(frame(20, { dtMs: 250, weather: 'storm' }), players);
    assert.equal(storm.decisions.length, roster.actors.length);
  }

  // Boarfolk cannot roll on unsupported biomes.
  const wrongBiome = rollCamp({
    regionId: 'outer',
    campId: 'bad_boar',
    biomeId: 'volcanic',
    capacity: 4,
    ring: 'R1',
    allowedTiers: [0],
    anchors: [],
    center: pos(),
  }, { roll: keyedRoll('bad'), species: families.expansion.camps.boarfolk });
  assert.deepEqual(wrongBiome.actors, []);

  // Unauthorized camps: none of the 16 wild families can ever be campEligible, even hostile/parley ones.
  for (const id of EXPANSION_WILD_IDS) {
    const spec = families.expansion.wild[id];
    for (let t = 0; t <= 4; t += 1) {
      assert.equal(campEligible(spec, t), false, `${id} T${t} must not be campEligible`);
    }
    const spawn = {
      regionId: 'outer',
      campId: `unauth_${id}`,
      biomeId: spec.biomes[0],
      capacity: 4,
      ring: 'R1',
      allowedTiers: [0],
      anchors: allAnchors(id),
      center: pos(),
      radiusM: 20,
    };
    assert.deepEqual(rollCamp(spawn, { roll: keyedRoll(id), species: spec }).actors, []);
    const sim = new CampSimulation({ roll: keyedRoll(id), species: { [id]: spec } });
    const fakeRoster = {
      actors: [{
        actorId: `${id}_intruder`,
        pos: pos(),
        alive: true,
        hpRatio: 1,
        role: 'DPS',
        parts: [...spec.parts],
        brokenParts: [],
        equippedIds: [],
        availableActions: [...spec.availableActions],
      }],
      appearances: [appearance(`${id}_intruder`, id, spec.biomes[0], 0, 'beef0001', [])],
    };
    assert.throws(() => sim.mount(spawn, fakeRoster), /Invalid camp actor/);
  }
});

test('WildPopulation rejects expansion without injected definitions and validates injected definitions strictly', () => {
  // Without injected definitions, even merged profiles cannot mount or restore expansion species.
  const legacySim = new WildPopulation({
    profiles: MERGED_WILD_PROFILES,
    roll: () => 0.5,
    reachable: () => true,
  });
  for (const id of EXPANSION_WILD_IDS) {
    assert.throws(
      () => legacySim.mount(makeWildSite(id, [anchor('shelter')]), makeWildRoster(id)),
      /habitat/
    );
  }

  const expandedSim = makeWildHost();
  expandedSim.mount(makeWildSite('antfolk', [anchor('burrow')]), makeWildRoster('antfolk'));
  const expandedSave = expandedSim.serialize();
  assert.throws(() => legacySim.restore(expandedSave), /habitat/);
  assert.deepEqual(legacySim.serialize().data.sites, []);

  // Reject malformed injected definitions (null, non-array, camp/domestic social, duplicates, bad pairs, getters).
  const antRow = families.expansion.wildDefinitions.find((r) => r.key === 'antfolk');
  const boarRow = families.expansion.campDefinitions.find((r) => r.key === 'boarfolk');
  const houndRow = domesticDefinitions.find((r) => r.key === 'hound');
  let getterFired = false;
  const trappedRow = {};
  Object.defineProperty(trappedRow, 'key', {
    enumerable: true,
    get() {
      getterFired = true;
      return 'trapped';
    },
  });
  for (const bad of [
    null,
    'wild',
    {},
    [boarRow],
    [houndRow],
    [antRow, antRow],
    [{ ...antRow, spec: { ...antRow.spec, habitatBiomes: { cavern: ['volcanic'] } } }],
    [{ ...antRow, spec: { ...antRow.spec, biomes: ['subterranean'] } }],
    [Object.assign(Object.create(null), { __proto__: {} })],
    [trappedRow],
  ]) {
    assert.throws(
      () => new WildPopulation({ profiles: MERGED_WILD_PROFILES, definitions: bad, roll: () => 0.5, reachable: () => true }),
      /definition/
    );
  }
  assert.equal(getterFired, false);

  // Mutating the passed definitions array after construction does not mutate the instance.
  const mutableDefs = [structuredClone(antRow)];
  const isolated = new WildPopulation({
    profiles: MERGED_WILD_PROFILES,
    definitions: mutableDefs,
    roll: () => 0.5,
    reachable: () => true,
  });
  mutableDefs[0].spec.habitatBiomes.cavern.push('volcanic');
  mutableDefs.push(structuredClone(wildDefinitions[0]));
  assert.throws(
    () => isolated.mount(
      makeWildSite('antfolk', [anchor('burrow')], { habitatId: 'cavern', biomeId: 'volcanic' }),
      makeWildRoster('antfolk', ['a1'], { biomeId: 'volcanic' })
    ),
    /habitat/
  );
  assert.throws(
    () => isolated.mount(makeWildSite('wolf', [anchor('den')]), makeWildRoster('wolf')),
    /habitat/
  );
});

test('all 16 expansion wild families mount on valid pairs, execute 8 phases, reject invalid terrain and round-trip saves', () => {
  for (const id of EXPANSION_WILD_IDS) {
    const spec = families.expansion.wild[id];
    const anchorKinds = new Set([
      ...Object.values(spec.phaseSlots).flatMap((slot) => slot.slice(1)),
      'shelter',
    ]);
    const anchors = [...anchorKinds].map((kind) => anchor(kind, 0, { roofed: kind === 'shelter' }));

    // Every declared (habitatId, biomeId) pair mounts and survives unmount/remount.
    for (const habitatId of spec.family.habitats) {
      for (const biomeId of spec.habitatBiomes[habitatId]) {
        const site = makeWildSite(id, anchors, { habitatId, biomeId });
        const sim = makeWildHost();
        sim.mount(site, makeWildRoster(id, [id], { biomeId }));
        const saved = sim.unmount(site.id);
        sim.mount(site, JSON.parse(JSON.stringify(saved)));
      }
    }

    // All 8 calendar phases produce exact activity, clip and primary anchor.
    const sim = makeWildHost();
    sim.mount(makeWildSite(id, anchors), makeWildRoster(id));
    for (const [i, phase] of CANONICAL_DAY_PHASES.entries()) {
      const [activity, primary] = spec.phaseSlots[phase];
      const out = sim.step(frame(i, { date: { day: 2, phase } }));
      const [d] = out.decisions;
      assert.deepEqual([d.activity, d.clip, d.anchorId], [activity, spec.animationMap[activity], primary], `${id}/${phase}`);
      assert.deepEqual(out.events, []);
    }

    // Weather override check.
    if (spec.weatherOverrides.storm === 'shelter') {
      const storm = sim.step(frame(20, { weather: 'storm' })).decisions[0];
      assert.deepEqual([storm.activity, storm.anchorId], ['shelter', 'shelter'], `${id}/storm`);
    } else if (spec.weatherOverrides.heat === 'shelter') {
      const heat = sim.step(frame(20, { weather: 'heat' })).decisions[0];
      assert.deepEqual([heat.activity, heat.anchorId], ['shelter', 'shelter'], `${id}/heat`);
    } else {
      const storm = sim.step(frame(20, { date: { day: 2, phase: 'noon' }, weather: 'storm' })).decisions[0];
      assert.equal(storm.activity, spec.phaseSlots.noon[0], `${id}/no-storm-shelter`);
    }

    // Serialize / restore round-trip on another expansion-enabled host.
    const snapshot = JSON.parse(JSON.stringify(sim.serialize()));
    const restored = makeWildHost();
    restored.restore(snapshot);
    assert.deepEqual(restored.serialize(), snapshot);
  }

  // Invalid / crossed (habitatId, biomeId) pairs and illegal tiers are rejected.
  const sim = makeWildHost();
  const invalidPairs = [
    ['snow_leopard', 'highland', 'frost'],
    ['snow_leopard', 'snow_pass', 'alpine_mountain'],
    ['antfolk', 'desert', 'high_plateau'],
    ['dryad', 'river', 'forest'],
    ['werewolf', 'snow_pass', 'forest'],
    ['troll', 'marsh', 'frost'],
    ['fire_elemental', 'caldera', 'subterranean'],
    ['griffin', 'cliff', 'high_plateau'],
  ];
  for (const [id, habitatId, biomeId] of invalidPairs) {
    assert.throws(
      () => sim.mount(
        makeWildSite(id, [anchor('shelter')], { habitatId, biomeId }),
        makeWildRoster(id, [`${id}_bad`], { biomeId })
      ),
      /habitat/,
      `${id} must reject crossed pair (${habitatId}, ${biomeId})`
    );
  }
  assert.throws(
    () => sim.mount(
      makeWildSite('snow_leopard', [anchor('cliff')]),
      makeWildRoster('snow_leopard', ['sl_t2'], { tier: 2 })
    ),
    (err) => err instanceof TypeError && err.reason === 'missing_tier_slot'
  );
  // Tampered saves with legacy-only memory fields on expansion species are rejected.
  sim.mount(makeWildSite('antfolk', [anchor('burrow')]), makeWildRoster('antfolk'));
  const before = sim.serialize();
  const badMolt = structuredClone(before);
  badMolt.data.sites[0].members[0].lastMoltDay = 1;
  assert.throws(() => sim.restore(badMolt), /memory/);
  assert.deepEqual(sim.serialize(), before);
});

test('antfolk colony rotates nest-exit watch and shares danger brace; rooted plant stays in place', () => {
  let cues = [];
  const sim = makeWildHost({ observe: (id) => (id === 'a' ? cues : []) });
  sim.mount(
    makeWildSite('antfolk', [anchor('burrow', 0), anchor('exit', 2), anchor('ore', -2)]),
    makeWildRoster('antfolk', ['c', 'a', 'b'])
  );
  const morning = sim.step(frame(1, { date: { day: 1, phase: 'morning' } })).decisions;
  const afternoon = sim.step(frame(2, { date: { day: 1, phase: 'afternoon' } })).decisions;
  const guards = (rows) => rows.filter((d) => d.activity === 'guard').map((d) => d.actorId);
  const diggers = (rows) => rows.filter((d) => d.activity === 'dig').map((d) => d.actorId);
  assert.equal(guards(morning).length, 1);
  assert.equal(diggers(morning).length, 2);
  assert.equal(guards(afternoon).length, 1);
  assert.notDeepEqual(guards(morning), guards(afternoon));
  assert.equal(morning.find((d) => d.activity === 'guard').anchorId, 'exit');

  // Colony alarm propagates to nearby peers.
  cues = [cue('threat', 5)];
  const braced = sim.step(frame(3, { date: { day: 1, phase: 'morning' } })).decisions;
  assert.ok(braced.every((d) => d.activity === 'brace' && d.anchorId === 'exit'));

  // Rooted man_eating_plant never moves away on vibration, danger or distant anchor.
  let plantCues = [];
  const plantSim = makeWildHost({ observe: () => plantCues });
  plantSim.mount(
    makeWildSite('man_eating_plant', [anchor('grove', 5)]),
    makeWildRoster('man_eating_plant', ['plant'])
  );
  const idleStep = plantSim.step(frame(1, { date: { day: 1, phase: 'noon' } })).decisions[0];
  assert.equal(idleStep.kind, 'interact');
  assert.equal(idleStep.destination, null);
  plantCues = [cue('vibration', 2)];
  const braceStep = plantSim.step(frame(2, { date: { day: 1, phase: 'noon' } })).decisions[0];
  assert.equal(braceStep.activity, 'brace');
  assert.equal(braceStep.destination, null);
});

test('werewolf pack coordinates within species while staying strictly isolated from wolf', () => {
  let werewolfCues = [cue('prey', 6)];
  let wolfCues = [];
  const sim = makeWildHost({
    observe: (id) => (id === 'ww1' ? werewolfCues : id === 'wolf1' ? wolfCues : []),
  });
  const sharedSite = {
    id: 'shared_grove',
    center: pos(),
    radiusM: 25,
    capacity: 8,
    habitatId: 'grove',
    biomeId: 'forest',
    anchors: [
      anchor('den', -3),
      anchor('flank', 4),
      anchor('route', 0),
      anchor('grove', 0),
      anchor('shelter', -4, { roofed: true }),
    ],
  };
  const wwSpec = families.expansion.wild.werewolf;
  const wSpec = families.wild.wolf;
  const actorOf = (actorId, spec) => ({
    actorId,
    pos: pos(),
    alive: true,
    hpRatio: 1,
    parts: [...spec.parts],
    brokenParts: [],
    availableActions: [...spec.availableActions],
    equippedIds: [],
  });
  sim.mount(sharedSite, {
    actors: [actorOf('ww2', wwSpec), actorOf('wolf1', wSpec), actorOf('ww1', wwSpec)],
    appearances: [
      appearance('ww2', 'werewolf', 'forest', 0, 'beef0002', []),
      appearance('wolf1', 'wolf', 'forest', 0, 'beef0003', []),
      appearance('ww1', 'werewolf', 'forest', 0, 'beef0001', []),
    ],
  });

  // Werewolf ww1 shares prey with ww2 (track + flank); wolf1 stays on dawn stalk schedule (not tracking).
  const first = sim.step(frame(1, { date: { day: 1, phase: 'dawn' } })).decisions;
  const byId = Object.fromEntries(first.map((d) => [d.actorId, d]));
  assert.equal(byId.ww1.activity, 'track');
  assert.equal(byId.ww2.activity, 'flank');
  assert.equal(byId.wolf1.activity, wSpec.phaseSlots.dawn[0]);

  // Reverse direction: wolf1 seeing prey does not pull ww1/ww2 during noon sleep.
  werewolfCues = [];
  wolfCues = [cue('prey', 6)];
  const second = sim.step(frame(2, { date: { day: 1, phase: 'noon' } })).decisions;
  const byId2 = Object.fromEntries(second.map((d) => [d.actorId, d]));
  assert.equal(byId2.wolf1.activity, 'track');
  assert.equal(byId2.ww1.activity, wwSpec.phaseSlots.noon[0]);
  assert.equal(byId2.ww2.activity, wwSpec.phaseSlots.noon[0]);

  // Wolf-only persisted trail is rejected if injected onto werewolf in a save.
  const tampered = sim.serialize();
  const wwMember = tampered.data.sites[0].members.find((m) => m.actorId === 'ww1');
  wwMember.trail = { pos: pos(1), untilMs: 5000 };
  assert.throws(() => sim.restore(tampered), /memory/);
});

test('expansion wild stimulus reactions honor data-driven animation maps', () => {
  const cases = [
    ['troll', [cue('fire', 3)], 'startle', 'backstep'],
    ['ice_elemental', [cue('fire', 3)], 'avoid_heat', 'idle'],
    ['ghost', [cue('light', 3)], 'avoid_light', 'idle'],
    ['ghoul', [cue('light', 3)], 'startle', 'backstep'],
    ['treant', [cue('sound', 4, { strength: 12 })], 'listen', 'idle'],
    ['griffin', [cue('threat', 4)], 'threat_display', 'idle'],
    ['fire_elemental', [cue('hazard', 4)], 'brace', 'idle'],
    ['giant_rat', [cue('threat', 4)], 'retreat', 'run'],
  ];
  for (const [id, cues, expectedActivity, expectedClip] of cases) {
    const sim = makeWildHost({ observe: () => cues });
    const spec = families.expansion.wild[id];
    const anchors = [anchor(spec.homeAnchors[0], -2), anchor('shelter', -3, { roofed: true })];
    sim.mount(makeWildSite(id, anchors), makeWildRoster(id));
    const d = sim.step(frame(1)).decisions[0];
    assert.deepEqual([d.activity, d.clip], [expectedActivity, expectedClip], id);
  }
});

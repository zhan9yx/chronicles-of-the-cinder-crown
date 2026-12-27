import { bindFamily } from '../FamilyProfile.js';
import { SPECIES, validateSpecies } from '../SpeciesEcology.js';

const ranks = ['common', 'veteran', 'specialist', 'chief', 'lord'];
const phases = ['dawn', 'morning', 'noon', 'afternoon', 'golden_hour', 'dusk', 'night', 'midnight'];

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function camp(key, behavior, habitats, biomes, ladder, form, regional) {
  return {
    key, spec: { ...behavior, biomes },
    definition: {
      id: key, relation: 'hostile', social: 'camp', archetype: 'biped', habitats,
      ranks: ladder, forms: ['base', form], regional,
    },
  };
}

function candidate(speciesId, diurnalType, int, slots, traits) {
  const { clips, speciesClipMap, speciesDoctrineId, ...abilities } = traits;
  const animationMap = {
    guard: 'special', shelter: 'walk', patrol: 'walk', return: 'walk', sleep: 'sleep',
    guard_food: 'special', muster: 'walk', maintain_bell: 'special', lurk: 'special',
    wander: 'walk', forage: 'walk', ...clips,
  };
  return {
    speciesId, diurnalType, int,
    phaseSlots: Object.fromEntries(phases.map((phase, i) => [phase, slots[i].split(' ')])),
    watch: ['guard', 'lookout', 'route'],
    weatherOverrides: { rain: 'shelter', storm: 'shelter', blizzard: 'shelter' },
    animationMap,
    ...(speciesClipMap ? { speciesClipMap } : {}),
    ...(speciesDoctrineId ? { speciesDoctrineId } : {}),
    availableActions: [...new Set(['idle', 'walk', 'run', 'attack', 'special', 'hit_flinch', 'stagger',
      'death', 'sleep', ...Object.values(animationMap)])],
    canSignal: false, canParley: false, fearless: false, eats: true, specialistRoles: [],
    ...abilities,
  };
}

const orc = candidate('orc', 'diurnal', 9, [
  'muster reinforce route', 'patrol route lookout', 'guard_food stores fire', 'patrol route lookout',
  'muster reinforce route', 'guard_food stores fire', 'sleep bed shelter', 'sleep bed shelter',
], {
  canSignal: true, canParley: true, parts: ['arm_l', 'arm_r', 'throat'],
  weaponClasses: ['unarmed', 'axe', 'spear', 'shield', 'bow', 'staff'],
  specialistRoles: ['heavy', 'archer', 'shaman'],
  speciesDoctrineId: 'orc',
  clips: { alert: 'roar', charge: 'attack_charge', guard: 'prowl', guard_food: 'roar', lurk: 'prowl' },
  speciesClipMap: {
    alert: 'blow_alarm_horn',
    charge: 'attack_charge',
    celebrate_beat: 'celebrate_beat',
    point_taunt: 'point_taunt',
    grab_weapon: 'grab_weapon',
    guard: 'prowl',
    guard_food: 'roar',
    lurk: 'prowl',
  },
});

const kobold = candidate('kobold', 'nocturnal', 7, [
  'return den shelter', 'sleep den bed', 'sleep den bed', 'maintain_bell bell route',
  'patrol route den', 'maintain_bell bell lookout', 'patrol route lookout', 'return den shelter',
], {
  canSignal: true, canParley: true, parts: ['arm_l', 'arm_r', 'throat', 'jaw'],
  weaponClasses: ['bite', 'dagger', 'spear', 'bow'], specialistRoles: ['archer', 'heavy'],
  speciesDoctrineId: 'kobold',
  clips: { alert: 'roar', patrol: 'prowl', bite: 'attack_bite', guard: 'prowl', guard_food: 'prowl', maintain_bell: 'special', lurk: 'prowl' },
  speciesClipMap: {
    alert: 'blow_alarm_horn',
    horn: 'blow_alarm_horn',
    rock_toss: 'rock_toss',
    patrol: 'prowl',
    bite: 'attack_bite',
    guard: 'prowl',
    maintain_bell: 'special',
    lurk: 'prowl',
  },
});

const zombie = candidate('zombie', 'tireless', 2, [
  'wander route alcove', 'lurk alcove shelter', 'lurk shelter alcove', 'wander route alcove',
  'wander route shelter', 'lurk alcove route', 'wander route alcove', 'wander route shelter',
], {
  fearless: true, eats: false, parts: ['jaw'], weaponClasses: ['bite'],
  speciesDoctrineId: 'zombie',
  clips: { bite: 'attack_bite', guard: 'stagger', guard_food: 'stagger', maintain_bell: 'stagger', lurk: 'prowl' },
  speciesClipMap: {
    bite: 'shamble_lunge',
    lunge: 'shamble_lunge',
    attack: 'shamble_lunge',
    feed: 'corpse_feast',
    corpse_feast: 'corpse_feast',
    guard: 'stagger',
    lurk: 'prowl',
  },
});

const ogre = candidate('ogre', 'crepuscular', 4, [
  'forage grove route', 'guard_food stores den', 'sleep den shelter', 'lurk den lookout',
  'guard_food stores den', 'forage grove route', 'lurk den shelter', 'sleep den shelter',
], {
  parts: ['arm_l', 'arm_r', 'throat'], weaponClasses: ['unarmed'],
  speciesDoctrineId: 'ogre',
  clips: { warn: 'roar', charge: 'attack_charge', guard: 'special', guard_food: 'roar', lurk: 'backstep' },
  speciesClipMap: {
    boulder_heave: 'boulder_heave',
    warn: 'roar',
    charge: 'attack_charge',
    guard: 'special',
    guard_food: 'roar',
    lurk: 'backstep',
  },
});

// Keep the published rank and form order. Habitat IDs and terrain samples are distinct namespaces.
export const hostileDefinitions = freeze([
  camp('goblin', SPECIES.goblin_scavenger, ['grove', 'ruin'], ['forest', 'ruin'],
    ranks, 'short_ear', { ruin: 'dust_coat' }),
  camp('skeleton', SPECIES.skeleton_warden, ['ruin', 'mine'], ['ruin', 'subterranean', 'alpine_mountain'],
    [...ranks.slice(0, 3), 'warden'], 'broken_rib', { subterranean: 'mineral_crust' }),
  camp('lizardfolk', SPECIES.lizardfolk_stalker, ['marsh', 'river'], ['swamp', 'river', 'river_network'],
    ranks.slice(0, 4), 'broad_crest', { swamp: 'reed_frill' }),
  camp('orc', orc, ['hills', 'canyon', 'grassland'], ['rolling_hills', 'high_plateau', 'alluvial_plain'],
    ranks, 'broad_tusks', { high_plateau: 'ridged_brow' }),
  camp('kobold', kobold, ['mine', 'cavern', 'dungeon'], ['alpine_mountain', 'subterranean'],
    ranks.slice(0, 4), 'split_ear', { subterranean: 'large_ears' }),
  camp('zombie', zombie, ['crypt', 'marsh', 'dungeon', 'ruin'], ['subterranean', 'swamp', 'river_network', 'ruin'],
    ranks.slice(0, 2), 'sunken_jaw', { swamp: 'reed_tangles' }),
  camp('ogre', ogre, ['hills', 'cavern', 'canyon'], ['rolling_hills', 'alpine_mountain', 'high_plateau'],
    ranks.slice(0, 2), 'broad_shoulders', { alpine_mountain: 'thick_ruff' }),
]);

function hasRoutine(spec) {
  if (validateSpecies(spec).length || !Array.isArray(spec.availableActions)) return false;
  const activities = phases.map(phase => spec.phaseSlots[phase][0]);
  activities.push(spec.watch[0], ...Object.values(spec.weatherOverrides));
  return activities.every(activity => spec.availableActions.includes(spec.animationMap[activity]));
}

export function buildHostileFamilies({ registry, species }) {
  const profiles = {}, missing = [];
  for (const { key, spec, definition } of hostileDefinitions) {
    const card = registry.get(key);
    const id = spec.speciesId;
    const registered = Object.hasOwn(species, id) && species[id];
    if (card?.id !== key || card.kind !== 'creature') {
      missing.push({ key, reason: 'missing_card' });
    } else if (!Array.isArray(card.habitats) || !definition.habitats.every(h => card.habitats.includes(h))) {
      missing.push({ key, reason: 'missing_habitat' });
    } else if (card.species !== id || registered?.speciesId !== id || !hasRoutine(registered)) {
      missing.push({ key, reason: 'missing_behavior' });
    } else {
      // An existing registration may narrow terrain or abilities. Never widen it with a proposal.
      const biomes = spec.biomes.filter(b => registered.biomes === undefined ||
        (Array.isArray(registered.biomes) && registered.biomes.includes(b)));
      if (!biomes.length) {
        missing.push({ key, reason: 'missing_habitat' });
        continue;
      }
      const regional = Object.fromEntries(Object.entries(definition.regional).filter(([b]) => biomes.includes(b)));
      profiles[id] = bindFamily({ ...registered, biomes }, { ...definition, regional }, registry);
    }
  }
  return { profiles, missing };
}

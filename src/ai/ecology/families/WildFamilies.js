import { CANONICAL_DAY_PHASES } from '../../../time/CalendarRules.js';
import { bindFamily } from '../FamilyProfile.js';
import { SPECIES, validateSpecies } from '../SpeciesEcology.js';

// Habitat cards and sampled terrain have different keys. Keep the pairs, not just
// their union: a bear allowed at a river must not spawn in a river tagged grove.
const woods = ['forest', 'autumn_oak_wood', 'alpine_pine_ridge'];
const meadow = ['grassland', 'highland_meadow'];
const terrain = {
  grove: woods, deep_forest: woods, grazing: meadow, hills: ['rolling_hills', 'highland_meadow'],
  grassland: meadow, farmland: meadow, town_village: ['walled_town'],
  river: ['river', 'river_gorge'], lake: ['lake', 'inland_lake'], marsh: ['swamp'],
  tidal_flats: ['coastal'], salt_pool: ['coastal'], cavern: ['subterranean'],
  dungeon: ['subterranean'], cliff: ['abyssal_crag'],
};

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// Calendar order starts at midnight. Each routine names an activity, a primary
// anchor and a fallback. The action map also covers reactions outside the routine.
function routine(diurnalType, int, parts, slots, clips, weaponClasses = [], extra = {}) {
  const animationMap = { guard: 'walk', shelter: 'walk', return: 'walk', sleep: 'sleep', ...clips };
  return {
    diurnalType, int, parts, weaponClasses, canSignal: false, canParley: false,
    specialistRoles: [], fearless: false, eats: true, watch: ['guard', 'lookout', 'route'],
    phaseSlots: Object.fromEntries(CANONICAL_DAY_PHASES.map((phase, i) => [phase, slots[i].split(' ')])),
    weatherOverrides: { rain: 'shelter', storm: 'shelter', blizzard: 'shelter' },
    animationMap,
    ...extra,
    availableActions: [...new Set(['idle', 'hit_flinch', 'death', ...Object.values(animationMap)])],
  };
}

function family(key, social, archetype, habitats, form, behavior, ranks = ['adult', 'young']) {
  const habitatBiomes = Object.fromEntries(habitats.map(h => [h, terrain[h]]));
  const biomes = [...new Set(habitats.flatMap(h => terrain[h]))];
  const relation = ['slime', 'cave_spider', 'giant_bat'].includes(key) ? 'hostile' : 'neutral';
  return {
    key, spec: { speciesId: key, ...behavior, biomes, habitatBiomes },
    definition: { id: key, relation, social, archetype, habitats, ranks, forms: ['base', form], regional: {} },
  };
}

export const wildDefinitions = freeze([
  family('wolf', 'pack', 'quadruped', ['grove', 'grazing', 'deep_forest', 'hills'], 'high_ruff',
    routine('crepuscular', 6, ['jaw', 'leg', 'throat'], [
      'patrol route den', 'stalk route grove', 'drink spring den', 'sleep den shelter',
      'rest den grove', 'patrol route grove', 'stalk grove route', 'return den route',
    ], { guard: 'prowl', patrol: 'walk', stalk: 'prowl', drink: 'special', rest: 'sleep', track: 'prowl',
      flank: 'run', guard_food: 'roar', retreat: 'run' }, ['bite'], {
      speciesDoctrineId: 'wolf',
      speciesClipMap: {
        guard: 'wolf_snarl_stalk', stalk: 'wolf_snarl_stalk', track: 'wolf_snarl_stalk',
        flank: 'wolf_snarl_stalk', guard_food: 'roar', drink: 'special', rest: 'sleep',
      },
    })),
  family('bear', 'solitary', 'quadruped', ['grove', 'deep_forest', 'river'], 'broad_back',
    SPECIES.mossback_bear, ['adult', 'elder']),
  family('wild_boar', 'herd', 'quadruped', ['grove', 'deep_forest', 'farmland'], 'wide_snout',
    routine('nocturnal', 3, ['jaw', 'leg'], [
      'root soil grove', 'drink spring grove', 'return den grove', 'sleep den shelter',
      'wallow mud grove', 'root soil grove', 'forage grove route', 'root soil route',
    ], { guard: 'prowl', root: 'graze', drink: 'graze', wallow: 'special', forage: 'walk', yield: 'run',
      protect: 'roar', counter: 'attack_charge' }, ['unarmed'], {
      speciesDoctrineId: 'wild_boar',
      speciesClipMap: {
        wallow: 'boar_mud_wallow', root: 'graze', drink: 'graze', protect: 'attack_charge',
        counter: 'attack_charge', guard: 'prowl',
      },
    })),
  family('deer', 'herd', 'quadruped', ['grove', 'deep_forest', 'grassland'], 'forked_antler',
    routine('crepuscular', 3, ['leg', 'hoof'], [
      'sleep grove shelter', 'graze meadow grove', 'drink spring meadow', 'rest grove shelter',
      'graze meadow grove', 'drink spring meadow', 'graze meadow grove', 'return grove shelter',
    ], { guard: 'walk', graze: 'graze', drink: 'graze', rest: 'sleep', scatter: 'run' })),
  family('hare', 'solitary', 'quadruped', ['grassland', 'farmland', 'hills'], 'long_ear',
    routine('crepuscular', 2, ['leg', 'ear'], [
      'sleep burrow shelter', 'listen grass burrow', 'graze grass meadow', 'return burrow grass',
      'sleep burrow shelter', 'listen grass burrow', 'graze grass meadow', 'return burrow grass',
    ], { guard: 'walk', listen: 'graze', graze: 'graze', veer: 'run' })),
  family('red_fox', 'solitary', 'quadruped', ['grove', 'hills', 'farmland'], 'brush_tail',
    routine('nocturnal', 5, ['jaw', 'leg', 'ear'], [
      'forage grove route', 'listen brush route', 'return den brush', 'sleep den shelter',
      'sleep den brush', 'listen brush grove', 'forage grove route', 'listen brush route',
    ], { guard: 'prowl', listen: 'prowl', forage: 'walk', detour: 'run' }, ['bite'])),
  family('sparrow', 'herd', 'avian_winged', ['grove', 'town_village', 'farmland'], 'round_wing',
    routine('diurnal', 2, ['wing', 'beak', 'leg'], [
      'sleep branch shelter', 'land branch perch', 'peck ground meadow', 'rest branch perch',
      'peck ground meadow', 'peck ground route', 'land branch perch', 'sleep branch shelter',
    ], { guard: 'land', land: 'land', peck: 'graze', rest: 'sleep', flush: 'takeoff', return: 'fly_flap' })),
  family('frog', 'solitary', 'quadruped', ['river', 'lake', 'marsh', 'farmland'], 'broad_web',
    routine('crepuscular', 1, ['leg', 'throat'], [
      'hide reeds water', 'wait bank reeds', 'feed bank reeds', 'hide water reeds',
      'wait bank reeds', 'feed bank reeds', 'wait bank reeds', 'hide reeds water',
    ], { guard: 'walk', hide: 'swim', wait: 'walk', feed: 'graze', jump: 'swim', dive: 'dive', return: 'swim' })),
  family('brook_fish', 'herd', 'aquatic', ['river', 'lake'], 'notched_fin',
    routine('crepuscular', 1, ['fin', 'tail'], [
      'rest deep_water water', 'feed shallows water', 'upstream current water', 'rest deep_water water',
      'upstream current water', 'feed shallows water', 'feed shallows water', 'rest deep_water water',
    ], { guard: 'swim', rest: 'sleep', feed: 'surface', upstream: 'swim', dive: 'dive', shelter: 'dive', return: 'swim' })),
  family('sand_crab', 'colony', 'crustacean_arachnid', ['salt_pool', 'tidal_flats'], 'broad_carapace',
    routine('nocturnal', 1, ['leg', 'claw'], [
      'sift sand shallows', 'patrol sand burrow', 'burrow sand burrow', 'burrow sand burrow',
      'burrow sand burrow', 'patrol sand burrow', 'sift shallows sand', 'sift sand burrow',
    ], { guard: 'walk', sift: 'graze', burrow: 'sleep', patrol: 'walk', molt: 'graze' })),
  family('slime', 'colony', 'floating_ethereal', ['marsh', 'cavern'], 'double_lobe',
    SPECIES.mire_slime, ['small', 'mature', 'massive']),
  family('cave_spider', 'solitary', 'crustacean_arachnid', ['cavern', 'dungeon', 'deep_forest'], 'long_spinneret',
    routine('nocturnal', 3, ['jaw', 'leg', 'spinneret'], [
      'ambush web nest', 'weave web nest', 'return nest alcove', 'sleep nest alcove',
      'sleep nest alcove', 'weave web nest', 'ambush web nest', 'weave web nest',
    ], { guard: 'prowl', weave: 'special', ambush: 'prowl', retreat: 'run' }, ['bite'], {
      speciesDoctrineId: 'cave_spider',
      speciesClipMap: {
        ambush: 'spider_web_drop', weave: 'spider_web_drop', web_weave: 'web_weave',
        guard: 'spider_threat_rear', warn: 'spider_threat_rear', bite: 'attack_bite', retreat: 'run',
      },
    })),
  family('giant_bat', 'colony', 'avian_winged', ['cavern', 'dungeon', 'cliff'], 'long_ear',
    routine('nocturnal', 3, ['wing', 'jaw', 'ear'], [
      'glide route exit', 'return roost ceiling', 'hang roost ceiling', 'hang roost ceiling',
      'hang roost ceiling', 'hang roost ceiling', 'emerge exit route', 'glide route exit',
    ], { guard: 'roar', hang: 'sleep', emerge: 'takeoff', glide: 'fly_glide', avoid_light: 'fly_flap',
      return: 'fly_flap', shelter: 'fly_flap' }, ['bite'], {
      speciesDoctrineId: 'giant_bat',
      speciesClipMap: {
        guard: 'bat_echo_screech', screech: 'bat_echo_screech', swoop: 'bat_swoop_dive',
        hang: 'sleep', emerge: 'takeoff', glide: 'fly_glide', avoid_light: 'fly_flap',
      },
    })),
]);

// A proposal never substitutes for a missing host registration. In particular,
// legacy bear and slime schedules still come from the supplied species table.
export function buildWildFamilies({ registry, species }) {
  const profiles = {}, missing = [];
  for (const { key, spec, definition } of wildDefinitions) {
    const card = registry.get(key);
    const { speciesId, habitatBiomes } = spec;
    const registered = Object.hasOwn(species, speciesId) && species[speciesId];
    if (card?.id !== key || card.kind !== 'creature') {
      missing.push({ key, reason: 'missing_card' });
    } else if (definition.habitats.some(h => !card.habitats?.includes(h) || registry.get(h)?.kind !== 'habitat')) {
      missing.push({ key, reason: 'missing_habitat' });
    } else if (card.species !== speciesId || registered?.speciesId !== speciesId ||
        validateSpecies(registered).length || !Array.isArray(registered.availableActions)) {
      missing.push({ key, reason: 'missing_species' });
    } else {
      const biomes = spec.biomes.filter(b => registered.biomes === undefined || registered.biomes.includes(b));
      if (definition.habitats.some(h => !habitatBiomes[h].some(b => biomes.includes(b)))) {
        missing.push({ key, reason: 'missing_habitat' });
        continue;
      }
      profiles[speciesId] = bindFamily({ ...registered, biomes, habitatBiomes }, definition, registry);
    }
  }
  return { profiles: Object.freeze(profiles), missing };
}

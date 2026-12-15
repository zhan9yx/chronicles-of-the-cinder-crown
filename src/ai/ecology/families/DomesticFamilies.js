import { bindFamily } from '../FamilyProfile.js';
import { validateSpecies } from '../SpeciesEcology.js';

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// Habitat names belong to the setting cards. Biomes are samples from terrainAt.
const phases = ['dawn', 'morning', 'noon', 'afternoon', 'golden_hour', 'dusk', 'night', 'midnight'];
const yard = ['walled_town', 'highland_meadow'];
const pasture = ['highland_meadow', 'grassland'];
const bed = 'sleep bed shelter';
const pen = 'return pen shelter';
const drink = 'drink spring trough';
const graze = 'graze pasture verge';

function family(key, habitats, biomes, form, parts, routine, clips, options = {}) {
  const animationMap = {
    guard: 'idle', shelter: 'walk', sleep: 'sleep', return: 'walk', drink: 'idle',
    wait: 'idle', lost: 'idle', avoid: 'backstep', follow: 'walk', ...clips,
  };
  const spec = {
    speciesId: key, biomes, diurnalType: options.diurnalType ?? 'diurnal', int: options.int ?? 3,
    parts, weaponClasses: [], specialistRoles: [], eats: true, fearless: false,
    canSignal: false, canParley: false,
    phaseSlots: Object.fromEntries(phases.map((phase, i) => [phase, routine[i].split(' ')])),
    watch: ['guard', 'gate', 'shelter'], weatherOverrides: { rain: 'shelter', storm: 'shelter', blizzard: 'shelter' },
    animationMap, availableActions: [...new Set(Object.values(animationMap))].sort(),
  };
  const definition = {
    id: key, relation: 'friendly', social: 'domestic', archetype: options.archetype ?? 'quadruped',
    habitats, ranks: ['adult'], forms: ['base', form], regional: options.regional ?? {},
  };
  return { key, spec, definition };
}

// Candidate behaviours only. The host registers reviewed rows and links the cards separately.
export const domesticDefinitions = freeze([
  family('hound', ['town_village', 'grazing', 'grove'], [...yard, 'autumn_oak_wood'],
    'folded_ears', ['nose', 'leg', 'tail'], [
      'sniff gate yard', 'track trail route', drink, 'patrol yard gate',
      'guard gate yard', 'return bed shelter', 'guard gate shelter', bed,
    ], { sniff: 'prowl', track: 'prowl', patrol: 'walk', recall: 'run' },
    { int: 5, regional: { autumn_oak_wood: 'thick_ruff' } }),
  family('cat', ['town_village', 'harbor', 'farmland'], [...yard, 'coastal'],
    'tufted_ears', ['paw', 'leg', 'tail'], [
      'mouse granary yard', 'groom sill bed', bed, 'bask sill yard',
      'patrol granary yard', 'mouse granary yard', 'mouse loft granary', 'hide loft shelter',
    ], { mouse: 'prowl', patrol: 'walk', hide: 'prowl', groom: 'idle', bask: 'idle', approach: 'walk' },
    { diurnalType: 'crepuscular', int: 4 }),
  family('horse', ['grassland', 'grazing', 'trade_road', 'town_village'], [...pasture, 'walled_town'],
    'arched_neck', ['hoof', 'leg', 'back', 'tail'], [
      drink, graze, drink, 'trot route pasture', graze, pen, bed, bed,
    ], { graze: 'graze', trot: 'walk', ridden: 'walk', haul: 'walk' }),
  family('donkey', ['town_village', 'trade_road', 'hills', 'farmland'], yard,
    'long_ears', ['hoof', 'leg', 'back'], [
      'browse verge pasture', 'walk route yard', drink, 'browse verge pasture',
      'walk yard route', pen, bed, bed,
    ], { browse: 'graze', walk: 'walk', carry: 'walk', unload: 'idle', refuse: 'idle' }),
  family('cattle', ['grazing', 'farmland', 'grassland'], pasture, 'broad_muzzle', ['hoof', 'leg', 'horn'], [
    'ruminate pen pasture', graze, drink, graze, 'ruminate pasture pen', pen, bed, bed,
  ], { graze: 'graze', ruminate: 'idle', plow: 'walk' }),
  family('sheep', ['grazing', 'grassland', 'hills'], pasture, 'curled_fleece', ['hoof', 'leg', 'wool'], [
    'flock herd pen', graze, drink, graze, 'flock herd pasture', pen, bed, bed,
  ], { flock: 'walk', graze: 'graze', huddle: 'walk' },
  { regional: { highland_meadow: 'deep_fleece' } }),
  family('goat', ['grazing', 'hills', 'highland'], [...pasture, 'alpine_pine_ridge'],
    'swept_horns', ['hoof', 'leg', 'horn'], [
      'crowd gate yard', 'climb slope verge', 'browse verge pasture', 'climb slope verge',
      'browse verge pasture', 'crowd gate pen', bed, bed,
    ], { crowd: 'walk', climb: 'walk', browse: 'graze', yield: 'backstep' }),
  family('pig', ['town_village', 'farmland'], yard, 'broad_snout', ['snout', 'leg', 'tail'], [
    'feed trough yard', 'root yard verge', 'wallow mud shade', 'root yard verge',
    'feed trough yard', pen, bed, bed,
  ], { feed: 'graze', root: 'graze', wallow: 'idle', compete: 'walk' }),
  family('chicken', ['town_village', 'farmland'], yard, 'fan_tail', ['beak', 'leg', 'wing'], [
    'lay nest coop', 'scratch yard verge', 'guard_nest nest coop', 'scratch yard verge',
    'return coop yard', 'roost perch coop', 'sleep perch coop', 'sleep perch coop',
  ], { lay: 'idle', scratch: 'graze', guard_nest: 'idle', roost: 'idle' }, { archetype: 'avian_winged' }),
  family('duck', ['town_village', 'farmland', 'river', 'lake'], [...yard, 'river_gorge'],
    'broad_bill', ['bill', 'leg', 'wing'], [
      'lay nest coop', 'swim shallows pond', 'dabble bank verge', 'swim shallows pond',
      'flock herd bank', 'return coop shelter', 'sleep coop bed', 'sleep coop bed',
    ], { lay: 'idle', swim: 'swim', dabble: 'graze', flock: 'walk' }, { archetype: 'avian_winged' }),
]);

export function buildDomesticFamilies({ registry, species }) {
  const profiles = {}, missing = [];
  for (const { key, definition } of domesticDefinitions) {
    const card = registry.get(key);
    const spec = Object.hasOwn(species, key) ? species[key] : null;
    if (card?.kind !== 'creature' || card.id !== key) {
      missing.push({ key, reason: 'missing_card' });
    } else if (!Array.isArray(card.habitats) || !definition.habitats.every(h => card.habitats.includes(h))) {
      missing.push({ key, reason: 'missing_habitat' });
    } else if (card.species !== key || spec?.speciesId !== key || validateSpecies(spec).length) {
      missing.push({ key, reason: 'missing_species' });
    } else {
      try {
        profiles[key] = bindFamily(spec, definition, registry);
      } catch (error) {
        if (!(error instanceof TypeError)) throw error;
        missing.push({ key, reason: 'missing_species' });
      }
    }
  }
  return { profiles: Object.freeze(profiles), missing };
}

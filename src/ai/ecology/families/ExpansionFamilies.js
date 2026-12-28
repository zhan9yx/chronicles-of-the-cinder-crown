/**
 * @file src/ai/ecology/families/ExpansionFamilies.js
 * Pure ecological definitions for the 21 expansion creature families
 * (5 hostile camp families + 16 wild families) matching
 * `docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md` sections 2 and 6.
 *
 * Production AI never imports asset packs directly. Ranks, forms, archetypes,
 * regional coat keys and required base actions are anchored to `expansionLooks`
 * so base/elite model coverage and runtime look resolution share one contract.
 *
 * Exports (2, mirroring HostileFamilies / WildFamilies / DomesticFamilies):
 * - `expansionDefinitions`: frozen list of 21 `{ key, group, spec, definition }` rows.
 * - `buildExpansionFamilies({ registry, species })`: binds against world cards and
 *   returns `{ camps, wild, profiles, missing }`.
 * Both are consumed directly in `src/ai/ecology/FamilyCatalog.js`; downstream
 * `WP-21AA` / `WP-21AB` opt into `families.expansion` only when explicitly enabled.
 */

import { CANONICAL_DAY_PHASES } from '../../../time/CalendarRules.js';
import { bindFamily } from '../FamilyProfile.js';
import { validateSpecies } from '../SpeciesEcology.js';
import { expansionLooks } from './ExpansionLooks.js';

const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// Camp terrain pairs mirror HostileFamilies.js and WildernessStream campTerrain.
// Wild terrain pairs mirror WildFamilies.js, PlacementCandidates.terrain and MacroWorldGraph.BIOMES.
// Keep exact (habitatId -> runtime biomeId[]) pairs rather than widening to a flat union.
const CAMP_TERRAIN = freeze({
  grove: ['forest'],
  deep_forest: ['forest'],
  hills: ['rolling_hills'],
  farmland: ['alluvial_plain'],
  trade_road: ['alluvial_plain'],
  canyon: ['high_plateau'],
  highland: ['alpine_mountain'],
  cliff: ['abyssal_crag'],
  caldera: ['volcanic'],
  ruin: ['ruin'],
  crypt: ['subterranean'],
});

const WOODS = ['forest', 'autumn_oak_wood', 'alpine_pine_ridge'];
const WILD_TERRAIN = freeze({
  grove: WOODS,
  deep_forest: WOODS,
  hills: ['rolling_hills', 'highland_meadow'],
  river: ['river', 'river_gorge'],
  marsh: ['swamp'],
  coast: ['coastal'],
  cavern: ['subterranean'],
  dungeon: ['subterranean'],
  crypt: ['subterranean'],
  mine: ['subterranean', 'alpine_mountain'],
  ruin: ['ruin'],
  trade_road: ['alluvial_plain'],
  town_village: ['walled_town'],
  canyon: ['high_plateau'],
  desert: ['broken_badlands'],
  oasis: ['high_plateau'],
  highland: ['alpine_mountain'],
  cliff: ['abyssal_crag'],
  snow_pass: ['frost'],
  icefield: ['frost'],
  caldera: ['volcanic'],
  lava_wastes: ['volcanic'],
});

const CAMP_WEAPONS = ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'];
const DEFAULT_WEATHER = { rain: 'shelter', storm: 'shelter', blizzard: 'shelter' };
const STORM_WEATHER = { storm: 'shelter', blizzard: 'shelter' };

function buildPhaseSlots(schedule, key) {
  const keys = Object.keys(schedule);
  if (keys.length !== CANONICAL_DAY_PHASES.length ||
      !CANONICAL_DAY_PHASES.every((phase) => hasOwn(schedule, phase))) {
    throw new TypeError(`ExpansionFamilies: ${key} must define all 8 CANONICAL_DAY_PHASES`);
  }
  return Object.fromEntries(
    CANONICAL_DAY_PHASES.map((phase) => {
      const slot = schedule[phase].split(' ');
      if (slot.length !== 3 || slot.some((token) => !token)) {
        throw new TypeError(`ExpansionFamilies: ${key}.${phase} must have 3 tokens`);
      }
      return [phase, slot];
    })
  );
}

function buildRow(config) {
  const {
    key,
    group,
    relation,
    social,
    habitats,
    regional = {},
    diurnalType,
    int,
    parts,
    weaponClasses,
    canSignal = false,
    canParley = false,
    fearless = false,
    eats = true,
    rooted = false,
    homeAnchors,
    watch,
    weatherOverrides = DEFAULT_WEATHER,
    schedule,
    animationMap,
    speciesClipMap = null,
    speciesDoctrineId = null,
    stimuli = [],
  } = config;

  const table = hasOwn(expansionLooks, key) ? expansionLooks[key] : null;
  if (!table) throw new TypeError(`ExpansionFamilies: missing expansionLooks for ${key}`);
  const terrainTable = group === 'camp' ? CAMP_TERRAIN : WILD_TERRAIN;
  const habitatBiomes = {};
  const biomeSet = new Set();
  for (const habitat of habitats) {
    if (!hasOwn(terrainTable, habitat)) {
      throw new TypeError(`ExpansionFamilies: unmapped habitat ${habitat} on ${key}`);
    }
    const mapped = [...terrainTable[habitat]];
    habitatBiomes[habitat] = mapped;
    for (const biome of mapped) biomeSet.add(biome);
  }
  const biomes = [...biomeSet];
  const availableActions = [...table.commonActions];
  const actionSet = new Set(availableActions);
  for (const [activity, clip] of Object.entries(animationMap)) {
    if (!actionSet.has(clip)) {
      throw new TypeError(`ExpansionFamilies: ${key}.animationMap.${activity} clip ${clip} not in commonActions`);
    }
  }
  const phaseSlots = buildPhaseSlots(schedule, key);
  // Keep specialistRoles empty on expansion specs so legacy CampDuties / VariantSpawner
  // do not mistake expansion look-only tier-2 specialty labels (e.g. tuskguard) for the
  // 4 legacy combat specialties; tier-2 look tuples remain authoritative in lookTable.
  const spec = {
    speciesId: key,
    diurnalType,
    int,
    parts: [...parts],
    weaponClasses: [...weaponClasses],
    specialistRoles: [],
    canSignal,
    canParley,
    fearless,
    eats,
    ...(rooted ? { rooted: true } : {}),
    ...(homeAnchors ? { homeAnchors: [...homeAnchors] } : {}),
    watch: [...watch],
    phaseSlots,
    weatherOverrides: { ...weatherOverrides },
    animationMap: { ...animationMap },
    ...(speciesClipMap ? { speciesClipMap: { ...speciesClipMap } } : {}),
    ...(speciesDoctrineId ? { speciesDoctrineId } : {}),
    availableActions,
    biomes,
    habitatBiomes,
    ...(stimuli.length ? { stimuli: stimuli.map((entry) => ({ ...entry })) } : {}),
  };
  const definition = {
    id: key,
    relation,
    social,
    archetype: table.archetype,
    habitats: [...habitats],
    ranks: [...table.ranks],
    forms: [...table.forms],
    regional: { ...regional },
  };
  return {
    key,
    group,
    spec,
    definition,
    ...(homeAnchors ? { homeAnchors: [...homeAnchors] } : {}),
  };
}

function camp(config) {
  return buildRow({
    ...config,
    group: 'camp',
    relation: 'hostile',
    social: 'camp',
    watch: config.watch ?? ['guard', 'lookout', 'route'],
  });
}

function wild(config) {
  return buildRow({
    ...config,
    group: 'wild',
  });
}

// 5 hostile camp families + 16 wild families = 21 expansion families.
export const expansionDefinitions = freeze([
  // --- 5 Camp Families (hostile, social: 'camp') ---
  camp({
    key: 'bandit',
    habitats: ['trade_road', 'hills', 'canyon', 'grove'],
    regional: { high_plateau: 'canyon_raider', forest: 'night_cloak' },
    diurnalType: 'diurnal',
    int: 10,
    parts: ['arm_l', 'arm_r', 'throat', 'leg'],
    weaponClasses: CAMP_WEAPONS,
    canSignal: true,
    canParley: true,
    schedule: {
      midnight: 'sleep bed shelter',
      dawn: 'guard lookout route',
      morning: 'patrol route lookout',
      noon: 'forage grove route',
      afternoon: 'patrol route lookout',
      golden_hour: 'return shelter route',
      dusk: 'offer_share fire stores',
      night: 'chat fire shelter',
    },
    speciesDoctrineId: 'bandit',
    animationMap: {
      guard: 'prowl',
      offer_share: 'special',
      patrol: 'prowl',
      forage: 'walk',
      return: 'walk',
      shelter: 'walk',
      chat: 'special',
      sleep: 'sleep',
      parley: 'special',
      parley_tell: 'backstep',
      horn: 'roar',
      alert: 'roar',
    },
    speciesClipMap: {
      guard: 'bandit_whistle_signal',
      alert: 'bandit_whistle_signal',
      horn: 'bandit_whistle_signal',
      patrol: 'prowl',
      parley: 'special',
      retreat: 'run',
    },
  }),

  camp({
    key: 'boarfolk',
    habitats: ['deep_forest', 'hills', 'farmland', 'ruin'],
    regional: { alluvial_plain: 'mud_bristle' },
    diurnalType: 'diurnal',
    int: 9,
    parts: ['arm_l', 'arm_r', 'throat', 'leg'],
    weaponClasses: CAMP_WEAPONS,
    canSignal: true,
    canParley: true,
    schedule: {
      midnight: 'sleep bed shelter',
      dawn: 'guard lookout route',
      morning: 'forage stores grove',
      noon: 'guard_food stores fire',
      afternoon: 'patrol route lookout',
      golden_hour: 'return shelter route',
      dusk: 'guard_food stores fire',
      night: 'chat fire shelter',
    },
    speciesDoctrineId: 'boarfolk',
    animationMap: {
      guard: 'prowl',
      forage: 'walk',
      guard_food: 'roar',
      patrol: 'prowl',
      return: 'walk',
      shelter: 'walk',
      chat: 'special',
      sleep: 'sleep',
      startle: 'backstep',
      parley: 'special',
      horn: 'roar',
      alert: 'roar',
      charge: 'attack_charge',
    },
    speciesClipMap: {
      guard: 'prowl',
      guard_food: 'roar',
      roast_food: 'roast_food',
      celebrate_beat: 'celebrate_beat',
      startle: 'backstep',
      charge: 'attack_charge',
      alert: 'roar',
    },
    stimuli: [
      {
        stimulus: 'gong',
        activity: 'startle',
        conditional: true,
        proxy: 'sound',
        note: 'No dedicated gong emitter yet; use loud sound cue proxy.',
      },
    ],
  }),

  // Keep dragonkin strictly biped without a wing part; horns never imply a wing chain.
  // Habitats and runtime biomes are intentionally disjoint from lizardfolk (marsh/river).
  camp({
    key: 'dragonkin',
    habitats: ['highland', 'canyon', 'cliff', 'caldera'],
    regional: { abyssal_crag: 'ash_scale', volcanic: 'caldera_ash' },
    diurnalType: 'diurnal',
    int: 12,
    parts: ['arm_l', 'arm_r', 'throat', 'tail', 'jaw'],
    weaponClasses: CAMP_WEAPONS,
    canSignal: true,
    canParley: true,
    schedule: {
      midnight: 'sleep bed shelter',
      dawn: 'muster lookout route',
      morning: 'patrol route lookout',
      noon: 'bask rock fire',
      afternoon: 'forage grove route',
      golden_hour: 'return shelter route',
      dusk: 'muster lookout route',
      night: 'chat fire shelter',
    },
    speciesDoctrineId: 'dragonkin',
    animationMap: {
      guard: 'prowl',
      bask: 'sleep',
      muster: 'walk',
      patrol: 'prowl',
      forage: 'walk',
      return: 'walk',
      shelter: 'walk',
      chat: 'special',
      sleep: 'sleep',
      parley: 'special',
      horn: 'roar',
      alert: 'roar',
    },
    speciesClipMap: {
      flame_roar: 'dragonkin_flame_roar',
      breath_flare: 'dragonkin_flame_roar',
      guard: 'prowl',
      bask: 'sleep',
      alert: 'roar',
      tail_sweep: 'attack_tail_sweep',
    },
  }),

  camp({
    key: 'goatman',
    habitats: ['hills', 'highland', 'deep_forest', 'ruin'],
    regional: { alpine_mountain: 'crag_ash', ruin: 'ash_crag' },
    diurnalType: 'crepuscular',
    int: 9,
    parts: ['arm_l', 'arm_r', 'throat', 'leg', 'horn'],
    weaponClasses: CAMP_WEAPONS,
    canSignal: true,
    canParley: true,
    schedule: {
      midnight: 'sleep bed shelter',
      dawn: 'return shelter route',
      morning: 'guard lookout route',
      noon: 'sleep bed shelter',
      afternoon: 'maintain_bell bell route',
      golden_hour: 'guard lookout route',
      dusk: 'patrol route lookout',
      night: 'forage grove route',
    },
    speciesDoctrineId: 'goatman',
    animationMap: {
      guard: 'prowl',
      maintain_bell: 'special',
      patrol: 'prowl',
      forage: 'walk',
      return: 'walk',
      shelter: 'walk',
      chat: 'special',
      sleep: 'sleep',
      horn: 'roar',
      parley: 'special',
      alert: 'roar',
    },
    speciesClipMap: {
      charge: 'goatman_ram_butt',
      ram_butt: 'goatman_ram_butt',
      guard: 'prowl',
      maintain_bell: 'special',
      horn: 'roar',
      alert: 'roar',
    },
    stimuli: [
      {
        stimulus: 'dusk_alarm',
        activity: 'horn',
        conditional: true,
        proxy: 'horn',
        note: 'Requires an actual bound horn when sounded; degrades to signal without one.',
      },
    ],
  }),

  // Exclude town_village from hostile camp natural recruitment so camps do not roll inside walled_town.
  camp({
    key: 'vampire',
    habitats: ['crypt', 'ruin', 'cliff'],
    regional: { ruin: 'ashen_court', subterranean: 'crypt_violet', abyssal_crag: 'ashen_noble' },
    diurnalType: 'nocturnal',
    int: 13,
    parts: ['arm_l', 'arm_r', 'throat', 'jaw'],
    weaponClasses: ['unarmed', 'shield', 'sword', 'dagger', 'bite'],
    canSignal: true,
    canParley: true,
    schedule: {
      midnight: 'patrol route lookout',
      dawn: 'return shelter route',
      morning: 'sleep bed shelter',
      noon: 'rest alcove shelter',
      afternoon: 'rest alcove shelter',
      golden_hour: 'guard lookout route',
      dusk: 'forage grove route',
      night: 'chat alcove shelter',
    },
    speciesDoctrineId: 'vampire',
    animationMap: {
      guard: 'prowl',
      rest: 'sleep',
      chat: 'special',
      patrol: 'prowl',
      forage: 'walk',
      return: 'walk',
      shelter: 'walk',
      sleep: 'sleep',
      avoid_light: 'backstep',
      parley: 'special',
      horn: 'roar',
      alert: 'roar',
    },
    speciesClipMap: {
      cape_stalk: 'vampire_cape_stalk',
      flank: 'vampire_cape_stalk',
      guard: 'prowl',
      rest: 'sleep',
      avoid_light: 'run',
      alert: 'roar',
    },
    stimuli: [
      {
        stimulus: 'daylight',
        activity: 'avoid_light',
        conditional: true,
        proxy: 'light',
        note: 'No solar damage from card text alone; retreats via light cue proxy.',
      },
    ],
  }),

  // --- 16 Wild Families (never campEligible; explicit social structure and relation) ---
  wild({
    key: 'antfolk',
    relation: 'neutral',
    social: 'colony',
    habitats: ['cavern', 'desert', 'canyon', 'mine'],
    regional: { broken_badlands: 'sand_chitin', high_plateau: 'canyon_ochre', subterranean: 'mine_soot' },
    diurnalType: 'diurnal',
    int: 7,
    parts: ['arm_l', 'arm_r', 'jaw', 'leg'],
    weaponClasses: ['unarmed', 'bite', 'spear', 'dagger'],
    canSignal: true,
    homeAnchors: ['burrow', 'exit', 'shelter'],
    watch: ['guard', 'exit', 'burrow'],
    schedule: {
      midnight: 'sleep burrow shelter',
      dawn: 'guard exit burrow',
      morning: 'dig burrow ore',
      noon: 'forage route burrow',
      afternoon: 'dig burrow sand',
      golden_hour: 'return burrow exit',
      dusk: 'guard exit burrow',
      night: 'patrol route burrow',
    },
    speciesDoctrineId: 'antfolk',
    animationMap: {
      dig: 'walk',
      guard: 'prowl',
      patrol: 'walk',
      forage: 'walk',
      return: 'walk',
      sleep: 'sleep',
      shelter: 'walk',
      brace: 'special',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'prowl',
    },
    speciesClipMap: {
      mandible_rally: 'antfolk_mandible_rally',
      confront: 'antfolk_mandible_rally',
      guard: 'prowl',
      brace: 'antfolk_mandible_rally',
      sound_alert: 'roar',
      warn: 'roar',
    },
    stimuli: [
      {
        stimulus: 'burrow_disturbance',
        activity: 'brace',
        conditional: true,
        proxy: 'danger',
        note: 'Proxied by danger cue near the nest exit or burrow.',
      },
    ],
  }),

  // Base-only diurnal corvid scavenger (ranks common/flock_elder -> tiers 0/1);
  // base model omits fly_flap/fly_glide so patrol and return stay on walk.
  wild({
    key: 'crow',
    relation: 'neutral',
    social: 'herd',
    habitats: ['grove', 'hills', 'trade_road', 'ruin'],
    regional: { alpine_pine_ridge: 'frost_carrion' },
    diurnalType: 'diurnal',
    int: 6,
    parts: ['wing', 'beak', 'claw', 'leg', 'throat'],
    weaponClasses: ['bite'],
    canSignal: true,
    homeAnchors: ['perch', 'branch', 'shelter'],
    watch: ['guard', 'perch', 'branch'],
    schedule: {
      midnight: 'sleep branch shelter',
      dawn: 'forage route perch',
      morning: 'forage grove route',
      noon: 'preen perch branch',
      afternoon: 'forage ruin route',
      golden_hour: 'patrol route perch',
      dusk: 'return branch shelter',
      night: 'sleep branch shelter',
    },
    speciesDoctrineId: 'crow',
    animationMap: {
      forage: 'walk',
      preen: 'special',
      patrol: 'walk',
      return: 'walk',
      sleep: 'sleep',
      guard: 'prowl',
      shelter: 'walk',
      inspect_bright: 'prowl',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'prowl',
    },
    speciesClipMap: {
      flock_caw: 'harpy_shriek_gust',
      sound_alert: 'harpy_shriek_gust',
      preen: 'special',
      guard: 'prowl',
      inspect_bright: 'prowl',
    },
    stimuli: [
      {
        stimulus: 'bright_object',
        activity: 'inspect_bright',
        conditional: true,
        proxy: 'sight',
        note: 'Proxied by sight cue; base model lacks fly_flap/fly_glide so patrol and return use walk.',
      },
    ],
  }),

  wild({
    key: 'dryad',
    relation: 'neutral',
    social: 'solitary',
    habitats: ['deep_forest', 'grove', 'river'],
    regional: { autumn_oak_wood: 'autumn_grove', river_gorge: 'river_moss' },
    diurnalType: 'diurnal',
    int: 12,
    parts: ['arm_l', 'arm_r', 'throat', 'leg'],
    weaponClasses: ['unarmed', 'staff'],
    canParley: true,
    eats: false,
    homeAnchors: ['tree', 'grove', 'shelter'],
    watch: ['guard', 'grove', 'tree'],
    weatherOverrides: STORM_WEATHER,
    schedule: {
      midnight: 'sleep tree grove',
      dawn: 'wake grove tree',
      morning: 'guard grove tree',
      noon: 'bask grove tree',
      afternoon: 'guard grove branch',
      golden_hour: 'rest grove tree',
      dusk: 'rest grove tree',
      night: 'sleep tree grove',
    },
    speciesDoctrineId: 'dryad',
    animationMap: {
      wake: 'special',
      guard: 'prowl',
      bask: 'special',
      rest: 'sleep',
      sleep: 'sleep',
      shelter: 'walk',
      return: 'walk',
      greet: 'special',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'prowl',
    },
    speciesClipMap: {
      vine_bloom: 'dryad_vine_bloom',
      confront: 'dryad_vine_bloom',
      wake: 'special',
      guard: 'prowl',
      bask: 'special',
      greet: 'special',
    },
    stimuli: [
      {
        stimulus: 'polite_visitor',
        activity: 'greet',
        conditional: true,
        proxy: 'sight',
        note: 'Proxied by non-hostile sight cue with explicit visitor evidence.',
      },
    ],
  }),

  // Base fire elemental model omits sleep; keep routine and animationMap strictly inside commonActions.
  wild({
    key: 'fire_elemental',
    relation: 'neutral',
    social: 'solitary',
    habitats: ['caldera', 'lava_wastes', 'dungeon'],
    regional: { volcanic: 'blue_sulfur' },
    diurnalType: 'tireless',
    int: 6,
    parts: ['core'],
    weaponClasses: ['unarmed'],
    fearless: true,
    eats: false,
    homeAnchors: ['vent', 'fire'],
    watch: ['guard', 'vent', 'route'],
    schedule: {
      midnight: 'bask fire vent',
      dawn: 'guard vent route',
      morning: 'drift vent fire',
      noon: 'bask fire vent',
      afternoon: 'drift vent fire',
      golden_hour: 'guard vent route',
      dusk: 'drift vent fire',
      night: 'drift vent fire',
    },
    speciesDoctrineId: 'fire_elemental',
    animationMap: {
      drift: 'walk',
      bask: 'special',
      guard: 'special',
      shelter: 'walk',
      return: 'walk',
      brace: 'idle',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'roar',
    },
    speciesClipMap: {
      incandescent_burst: 'elemental_core_surge',
      confront: 'elemental_core_surge',
      bask: 'special',
      guard: 'special',
      brace: 'special',
      sound_alert: 'roar',
    },
    stimuli: [
      {
        stimulus: 'cold',
        activity: 'brace',
        conditional: true,
        proxy: 'hazard',
        note: 'Proxied by hazard cue; no ambient damage inferred from card text.',
      },
    ],
  }),

  wild({
    key: 'ghost',
    relation: 'neutral',
    social: 'solitary',
    habitats: ['crypt', 'ruin', 'dungeon'],
    regional: { subterranean: 'dungeon_violet' },
    diurnalType: 'nocturnal',
    int: 8,
    parts: ['core'],
    weaponClasses: ['unarmed'],
    fearless: true,
    eats: false,
    homeAnchors: ['alcove', 'shelter', 'route'],
    watch: ['guard', 'alcove', 'route'],
    weatherOverrides: STORM_WEATHER,
    schedule: {
      midnight: 'drift alcove route',
      dawn: 'wander route alcove',
      morning: 'lurk alcove shelter',
      noon: 'lurk alcove shelter',
      afternoon: 'lurk alcove shelter',
      golden_hour: 'guard alcove route',
      dusk: 'drift alcove route',
      night: 'drift alcove route',
    },
    speciesDoctrineId: 'ghost',
    animationMap: {
      drift: 'walk',
      wander: 'walk',
      lurk: 'special',
      guard: 'special',
      shelter: 'walk',
      return: 'walk',
      avoid_light: 'idle',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'backstep',
    },
    speciesClipMap: {
      phase_wail: 'ghost_phase_wail',
      confront: 'ghost_phase_wail',
      lurk: 'special',
      guard: 'special',
      avoid_light: 'backstep',
      warn: 'roar',
    },
  }),

  wild({
    key: 'ghoul',
    relation: 'hostile',
    social: 'pack',
    habitats: ['crypt', 'ruin', 'dungeon'],
    regional: { subterranean: 'crypt_ash' },
    diurnalType: 'nocturnal',
    int: 4,
    parts: ['arm_l', 'arm_r', 'jaw', 'claw', 'leg'],
    weaponClasses: ['unarmed', 'claw', 'bite'],
    homeAnchors: ['alcove', 'den', 'shelter'],
    watch: ['guard', 'lookout', 'route'],
    schedule: {
      midnight: 'feed alcove den',
      dawn: 'return alcove den',
      morning: 'sleep alcove shelter',
      noon: 'sleep alcove shelter',
      afternoon: 'lurk alcove shelter',
      golden_hour: 'patrol route alcove',
      dusk: 'forage alcove route',
      night: 'forage alcove route',
    },
    speciesDoctrineId: 'ghoul',
    animationMap: {
      forage: 'prowl',
      feed: 'attack_bite',
      patrol: 'prowl',
      lurk: 'prowl',
      return: 'walk',
      sleep: 'sleep',
      guard: 'prowl',
      shelter: 'walk',
      startle: 'backstep',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'prowl',
    },
    speciesClipMap: {
      feed: 'corpse_feast',
      corpse_feast: 'corpse_feast',
      lunge: 'shamble_lunge',
      confront: 'shamble_lunge',
      lurk: 'prowl',
      guard: 'prowl',
    },
  }),

  wild({
    key: 'giant_rat',
    relation: 'neutral',
    social: 'colony',
    habitats: ['cavern', 'dungeon', 'ruin', 'town_village'],
    regional: { subterranean: 'sewer_soot', ruin: 'blight_brindle' },
    diurnalType: 'nocturnal',
    int: 2,
    parts: ['jaw', 'leg', 'tail', 'ear'],
    weaponClasses: ['bite'],
    homeAnchors: ['burrow', 'shelter'],
    watch: ['guard', 'lookout', 'route'],
    schedule: {
      midnight: 'dig burrow soil',
      dawn: 'dig burrow soil',
      morning: 'sleep burrow shelter',
      noon: 'sleep burrow shelter',
      afternoon: 'return burrow shelter',
      golden_hour: 'forage granary route',
      dusk: 'feed granary burrow',
      night: 'feed granary stores',
    },
    speciesDoctrineId: 'giant_rat',
    animationMap: {
      feed: 'attack_bite',
      dig: 'walk',
      forage: 'prowl',
      patrol: 'prowl',
      return: 'walk',
      sleep: 'sleep',
      guard: 'prowl',
      shelter: 'walk',
      startle: 'backstep',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'prowl',
    },
    speciesClipMap: {
      dig: 'rat_burrow_scurry',
      forage: 'rat_burrow_scurry',
      feed: 'rat_burrow_scurry',
      guard: 'prowl',
      retreat: 'run',
    },
    stimuli: [
      {
        stimulus: 'predator_cat',
        activity: 'startle',
        conditional: true,
        proxy: 'threat',
        note: 'Proxied by threat cue; flees without waiting for direct contact.',
      },
    ],
  }),

  wild({
    key: 'griffin',
    relation: 'neutral',
    social: 'solitary',
    habitats: ['cliff', 'highland', 'canyon'],
    regional: { alpine_mountain: 'alpine_peak', high_plateau: 'canyon_bronze' },
    diurnalType: 'diurnal',
    int: 5,
    parts: ['wing', 'beak', 'claw', 'leg', 'throat'],
    weaponClasses: ['claw', 'bite'],
    homeAnchors: ['nest', 'cliff', 'shelter'],
    watch: ['guard', 'cliff', 'lookout'],
    weatherOverrides: STORM_WEATHER,
    schedule: {
      midnight: 'sleep nest cliff',
      dawn: 'patrol cliff route',
      morning: 'guard_nest nest cliff',
      noon: 'groom nest cliff',
      afternoon: 'patrol cliff route',
      golden_hour: 'guard_nest nest cliff',
      dusk: 'return nest cliff',
      night: 'sleep nest cliff',
    },
    speciesDoctrineId: 'griffin',
    animationMap: {
      guard_nest: 'prowl',
      groom: 'special',
      patrol: 'walk',
      return: 'walk',
      sleep: 'sleep',
      guard: 'prowl',
      shelter: 'walk',
      threat_display: 'idle',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'roar',
    },
    speciesClipMap: {
      sky_pounce: 'griffin_sky_pounce',
      confront: 'griffin_sky_pounce',
      guard_nest: 'prowl',
      groom: 'special',
      threat_display: 'roar',
      warn: 'roar',
      sound_alert: 'roar',
    },
    stimuli: [
      {
        stimulus: 'nest_disturbance',
        activity: 'threat_display',
        conditional: true,
        proxy: 'danger',
        note: 'Proxied by danger cue near nest.',
      },
    ],
  }),

  // Base harpy model omits fly_flap/fly_glide/prowl; stay inside commonActions until base adds flight clips.
  wild({
    key: 'harpy',
    relation: 'hostile',
    social: 'pack',
    habitats: ['cliff', 'coast', 'canyon'],
    regional: { coastal: 'storm_plumage', high_plateau: 'canyon_amber' },
    diurnalType: 'diurnal',
    int: 6,
    parts: ['wing', 'claw', 'throat', 'leg'],
    weaponClasses: ['claw'],
    canSignal: true,
    homeAnchors: ['cliff', 'perch', 'shelter'],
    watch: ['guard', 'cliff', 'lookout'],
    weatherOverrides: STORM_WEATHER,
    schedule: {
      midnight: 'sleep cliff perch',
      dawn: 'patrol cliff route',
      morning: 'preen cliff perch',
      noon: 'rest cliff perch',
      afternoon: 'patrol cliff route',
      golden_hour: 'preen cliff perch',
      dusk: 'return cliff perch',
      night: 'sleep cliff perch',
    },
    speciesDoctrineId: 'harpy',
    animationMap: {
      rest: 'sleep',
      preen: 'special',
      patrol: 'walk',
      return: 'walk',
      sleep: 'sleep',
      guard: 'special',
      shelter: 'walk',
      inspect_bright: 'special',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'roar',
    },
    speciesClipMap: {
      shriek_gust: 'harpy_shriek_gust',
      rest: 'sleep',
      preen: 'special',
      guard: 'special',
      inspect_bright: 'special',
      warn: 'roar',
      confront: 'harpy_shriek_gust',
    },
    stimuli: [
      {
        stimulus: 'bright_object',
        activity: 'inspect_bright',
        conditional: true,
        proxy: 'sight',
        note: 'Proxied by sight cue; base model lacks fly_flap/fly_glide so patrol/return use walk.',
      },
    ],
  }),

  // Base ice elemental model omits sleep; keep routine and animationMap strictly inside commonActions.
  wild({
    key: 'ice_elemental',
    relation: 'neutral',
    social: 'solitary',
    habitats: ['icefield', 'snow_pass', 'dungeon'],
    regional: { frost: 'aurora_violet' },
    diurnalType: 'tireless',
    int: 6,
    parts: ['core'],
    weaponClasses: ['unarmed'],
    fearless: true,
    eats: false,
    homeAnchors: ['rock', 'shelter', 'route'],
    watch: ['guard', 'rock', 'route'],
    weatherOverrides: { heat: 'shelter', drought: 'shelter' },
    schedule: {
      midnight: 'rest rock shelter',
      dawn: 'guard rock route',
      morning: 'drift rock route',
      noon: 'guard rock route',
      afternoon: 'drift rock route',
      golden_hour: 'guard rock route',
      dusk: 'drift rock route',
      night: 'rest rock shelter',
    },
    speciesDoctrineId: 'ice_elemental',
    animationMap: {
      drift: 'walk',
      rest: 'special',
      guard: 'special',
      shelter: 'walk',
      return: 'walk',
      avoid_heat: 'idle',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'attack_stomp',
    },
    speciesClipMap: {
      glacial_frost_ring: 'elemental_core_surge',
      rest: 'special',
      guard: 'special',
      avoid_heat: 'backstep',
      warn: 'roar',
      confront: 'elemental_core_surge',
    },
    stimuli: [
      {
        stimulus: 'heat',
        activity: 'avoid_heat',
        conditional: true,
        proxy: 'fire',
        note: 'Proxied by fire cue or heat/drought weather.',
      },
    ],
  }),

  // Rooted flora predator: never migrates to shelter or flees; braces in place.
  wild({
    key: 'man_eating_plant',
    relation: 'hostile',
    social: 'solitary',
    habitats: ['marsh', 'deep_forest'],
    regional: { swamp: 'nightshade_violet', forest: 'deep_forest_crimson' },
    diurnalType: 'tireless',
    int: 2,
    parts: ['root', 'stem', 'jaw'],
    weaponClasses: ['bite'],
    fearless: true,
    rooted: true,
    homeAnchors: ['grove', 'reeds', 'soil'],
    watch: ['guard', 'grove', 'reeds'],
    weatherOverrides: {},
    schedule: {
      midnight: 'rest grove soil',
      dawn: 'dormant grove soil',
      morning: 'bask grove soil',
      noon: 'bask grove soil',
      afternoon: 'ambush grove reeds',
      golden_hour: 'ambush grove reeds',
      dusk: 'guard grove reeds',
      night: 'rest grove reeds',
    },
    speciesDoctrineId: 'man_eating_plant',
    animationMap: {
      rest: 'sleep',
      bask: 'special',
      ambush: 'special',
      dormant: 'sleep',
      guard: 'special',
      return: 'special',
      brace: 'special',
      sound_alert: 'roar',
    },
    speciesClipMap: {
      tendril_snap: 'plant_tendril_snap',
      rest: 'sleep',
      bask: 'special',
      ambush: 'plant_tendril_snap',
      guard: 'special',
      brace: 'special',
      sound_alert: 'roar',
    },
    stimuli: [
      {
        stimulus: 'tendril_touch',
        activity: 'brace',
        conditional: true,
        proxy: 'vibration',
        note: 'Rooted organism; braces in place without leaving its anchor.',
      },
    ],
  }),

  // 4-rank ladder (common/stalker/chief/lord -> tiers 0/1/3/4); tier 2 is null in expansionLooks.
  wild({
    key: 'snow_leopard',
    relation: 'neutral',
    social: 'solitary',
    habitats: ['snow_pass', 'icefield', 'highland'],
    regional: { frost: 'pale_glacier' },
    diurnalType: 'crepuscular',
    int: 5,
    parts: ['jaw', 'claw', 'leg', 'tail', 'ear'],
    weaponClasses: ['claw', 'bite'],
    homeAnchors: ['cliff', 'rock', 'shelter'],
    watch: ['guard', 'cliff', 'lookout'],
    weatherOverrides: { blizzard: 'shelter' },
    schedule: {
      midnight: 'sleep cliff shelter',
      dawn: 'stalk cliff rock',
      morning: 'hide cliff rock',
      noon: 'sleep cliff shelter',
      afternoon: 'hide cliff rock',
      golden_hour: 'patrol cliff route',
      dusk: 'stalk cliff rock',
      night: 'return cliff shelter',
    },
    speciesDoctrineId: 'snow_leopard',
    animationMap: {
      stalk: 'prowl',
      hide: 'prowl',
      patrol: 'prowl',
      return: 'walk',
      sleep: 'sleep',
      guard: 'prowl',
      shelter: 'walk',
      search: 'prowl',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'prowl',
    },
    speciesClipMap: {
      stalk_pounce: 'leopard_stalk_pounce',
      confront: 'leopard_stalk_pounce',
      stalk: 'wolf_snarl_stalk',
      hide: 'prowl',
      guard: 'prowl',
      sound_alert: 'roar',
      warn: 'roar',
    },
    stimuli: [
      {
        stimulus: 'target_lost',
        activity: 'search',
        conditional: true,
        proxy: 'sight',
        note: 'Proxied when sight cue expires or is occluded.',
      },
    ],
  }),

  wild({
    key: 'treant',
    relation: 'neutral',
    social: 'solitary',
    habitats: ['deep_forest', 'grove'],
    regional: { autumn_oak_wood: 'autumn_moss' },
    diurnalType: 'diurnal',
    int: 10,
    parts: ['arm_l', 'arm_r', 'leg', 'throat'],
    weaponClasses: ['unarmed'],
    canParley: true,
    fearless: true,
    eats: false,
    homeAnchors: ['grove', 'tree'],
    watch: ['guard', 'grove', 'tree'],
    weatherOverrides: STORM_WEATHER,
    schedule: {
      midnight: 'dormant grove tree',
      dawn: 'wake grove tree',
      morning: 'bask grove tree',
      noon: 'dormant grove tree',
      afternoon: 'patrol grove route',
      golden_hour: 'guard grove tree',
      dusk: 'bask grove tree',
      night: 'dormant grove tree',
    },
    speciesDoctrineId: 'treant',
    animationMap: {
      dormant: 'sleep',
      wake: 'special',
      bask: 'special',
      patrol: 'walk',
      guard: 'special',
      shelter: 'walk',
      return: 'walk',
      listen: 'idle',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'roar',
    },
    speciesClipMap: {
      root_slam: 'treant_root_slam',
      confront: 'treant_root_slam',
      wake: 'special',
      bask: 'special',
      guard: 'special',
      listen: 'special',
      sound_alert: 'roar',
    },
    stimuli: [
      {
        stimulus: 'logging_sound',
        activity: 'listen',
        conditional: true,
        proxy: 'sound',
        note: 'Proxied by nearby sound cue.',
      },
    ],
  }),

  wild({
    key: 'troll',
    relation: 'hostile',
    social: 'solitary',
    habitats: ['marsh', 'cavern', 'snow_pass'],
    regional: { frost: 'frost_troll', subterranean: 'cavern_slate' },
    diurnalType: 'nocturnal',
    int: 4,
    parts: ['arm_l', 'arm_r', 'jaw', 'claw', 'leg', 'throat'],
    weaponClasses: ['unarmed', 'claw'],
    homeAnchors: ['den', 'shelter'],
    watch: ['guard', 'lookout', 'route'],
    schedule: {
      midnight: 'feed den stores',
      dawn: 'return den shelter',
      morning: 'sleep den shelter',
      noon: 'sleep den shelter',
      afternoon: 'guard_food den stores',
      golden_hour: 'scratch rock tree',
      dusk: 'forage grove den',
      night: 'forage grove den',
    },
    speciesDoctrineId: 'troll',
    animationMap: {
      scratch: 'special',
      forage: 'walk',
      guard_food: 'roar',
      feed: 'attack_bite',
      return: 'walk',
      sleep: 'sleep',
      guard: 'special',
      shelter: 'walk',
      startle: 'backstep',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'roar',
    },
    speciesClipMap: {
      regen: 'troll_regen_crouch',
      boulder_heave: 'boulder_heave',
      scratch: 'troll_regen_crouch',
      feed: 'corpse_feast',
      guard_food: 'roar',
      guard: 'special',
    },
  }),

  // Distinct from wolf (quadruped, neutral, speciesId 'wolf'); elite coat key snow_pass stays
  // strictly in the look namespace, separate from runtime biomeId and habitat snow_pass.
  wild({
    key: 'werewolf',
    relation: 'hostile',
    social: 'pack',
    habitats: ['deep_forest', 'hills', 'snow_pass', 'grove'],
    regional: { frost: 'frost_pelt' },
    diurnalType: 'nocturnal',
    int: 8,
    parts: ['arm_l', 'arm_r', 'jaw', 'claw', 'leg', 'throat'],
    weaponClasses: ['unarmed', 'claw', 'bite'],
    canSignal: true,
    homeAnchors: ['den', 'shelter', 'route'],
    watch: ['guard', 'lookout', 'route'],
    schedule: {
      midnight: 'yield_food den grove',
      dawn: 'return den shelter',
      morning: 'sleep den shelter',
      noon: 'sleep den shelter',
      afternoon: 'guard lookout route',
      golden_hour: 'patrol route grove',
      dusk: 'track route grove',
      night: 'track route grove',
    },
    speciesDoctrineId: 'werewolf',
    animationMap: {
      track: 'prowl',
      yield_food: 'backstep',
      patrol: 'prowl',
      return: 'walk',
      sleep: 'sleep',
      guard: 'prowl',
      shelter: 'walk',
      alert: 'roar',
      flank: 'run',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'roar',
    },
    speciesClipMap: {
      moon_howl: 'werewolf_moon_howl',
      track: 'wolf_snarl_stalk',
      patrol: 'wolf_snarl_stalk',
      guard: 'wolf_snarl_stalk',
      alert: 'werewolf_moon_howl',
      sound_alert: 'werewolf_moon_howl',
      bleed_pounce: 'attack_pounce',
    },
  }),

  // Base-only luminous canopy and cliff nature spirit (ranks common/zephyr_guide -> tiers 0/1).
  wild({
    key: 'wind_sprite',
    relation: 'neutral',
    social: 'solitary',
    habitats: ['grove', 'deep_forest', 'cliff', 'oasis'],
    regional: { high_plateau: 'oasis_mist' },
    diurnalType: 'diurnal',
    int: 11,
    parts: ['core', 'wing'],
    weaponClasses: ['unarmed'],
    canParley: true,
    eats: false,
    homeAnchors: ['grove', 'branch', 'shelter'],
    watch: ['guard', 'grove', 'branch'],
    weatherOverrides: STORM_WEATHER,
    schedule: {
      midnight: 'sleep branch shelter',
      dawn: 'drift grove route',
      morning: 'drift grove branch',
      noon: 'rest grove branch',
      afternoon: 'drift cliff route',
      golden_hour: 'guide route grove',
      dusk: 'return branch shelter',
      night: 'sleep branch shelter',
    },
    speciesDoctrineId: 'wind_sprite',
    animationMap: {
      drift: 'walk',
      rest: 'sleep',
      guide: 'walk',
      return: 'walk',
      sleep: 'sleep',
      guard: 'prowl',
      shelter: 'walk',
      greet: 'special',
      sound_alert: 'roar',
      retreat: 'run',
      warn: 'roar',
      confront: 'backstep',
    },
    speciesClipMap: {
      gale_knockback: 'elemental_core_surge',
      confront: 'elemental_core_surge',
      rest: 'sleep',
      guard: 'prowl',
      greet: 'special',
      sound_alert: 'roar',
      warn: 'roar',
    },
    stimuli: [
      {
        stimulus: 'music_or_magic',
        activity: 'greet',
        conditional: true,
        proxy: 'sound',
        note: 'Proxied by non-hostile sound cue; curious canopy fey approaches or guides travelers.',
      },
    ],
  }),
]);

function hasValidRoutine(spec, social) {
  if (validateSpecies(spec).length || !Array.isArray(spec.availableActions)) return false;
  const activities = CANONICAL_DAY_PHASES.map((phase) => spec.phaseSlots[phase][0]);
  activities.push(...Object.values(spec.weatherOverrides));
  if (social === 'camp') activities.push(spec.watch[0]);
  return activities.every((activity) => spec.availableActions.includes(spec.animationMap[activity]));
}

// Binds the 21 expansion definitions against verified registry cards and host-supplied species.
// Existing registrations may narrow biomes, never widen beyond the declared habitat pairs.
export function buildExpansionFamilies({ registry, species }) {
  const camps = {};
  const wilds = {};
  const profiles = {};
  const missing = [];
  for (const { key, group, spec, definition } of expansionDefinitions) {
    const card = registry.get(key);
    const { speciesId, habitatBiomes } = spec;
    const registered = hasOwn(species, speciesId) ? species[speciesId] : null;
    if (card?.id !== key || card.kind !== 'creature') {
      missing.push({ key, reason: 'missing_card' });
      continue;
    }
    if (!Array.isArray(card.habitats) ||
        definition.habitats.some((h) => !card.habitats.includes(h) || registry.get(h)?.kind !== 'habitat')) {
      missing.push({ key, reason: 'missing_habitat' });
      continue;
    }
    if (card.species !== speciesId || registered?.speciesId !== speciesId ||
        !hasValidRoutine(registered, definition.social)) {
      missing.push({ key, reason: 'missing_species' });
      continue;
    }
    const biomes = spec.biomes.filter((b) => registered.biomes === undefined ||
      (Array.isArray(registered.biomes) && registered.biomes.includes(b)));
    if (definition.habitats.some((h) => !habitatBiomes[h].some((b) => biomes.includes(b)))) {
      missing.push({ key, reason: 'missing_habitat' });
      continue;
    }
    const narrowedPairs = Object.fromEntries(
      definition.habitats.map((h) => [h, habitatBiomes[h].filter((b) => biomes.includes(b))])
    );
    const regional = Object.fromEntries(
      Object.entries(definition.regional).filter(([b]) => biomes.includes(b))
    );
    let bound;
    try {
      bound = bindFamily(
        { ...registered, biomes, habitatBiomes: narrowedPairs },
        { ...definition, regional },
        registry
      );
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      missing.push({ key, reason: 'missing_species' });
      continue;
    }
    profiles[speciesId] = bound;
    if (group === 'camp') camps[speciesId] = bound;
    else wilds[speciesId] = bound;
  }
  return Object.freeze({
    camps: Object.freeze(camps),
    wild: Object.freeze(wilds),
    profiles: Object.freeze(profiles),
    missing,
  });
}

import { actionNames } from '../../core/creature_motion/CreatureActions.js';
import { CANONICAL_DAY_PHASES } from '../../time/CalendarRules.js';

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

const animationMap = {
  wake: 'idle', forage: 'walk', drink: 'idle', patrol: 'walk', return: 'walk',
  chat: 'idle', sleep: 'sleep', guard: 'idle', shelter: 'walk', alert: 'roar',
  scratch: 'graze', hunt: 'prowl', dormant: 'sleep', wade: 'swim', bask: 'idle',
  hide: 'prowl', graze: 'graze', gather: 'walk', drift: 'walk',
};

function species(speciesId, diurnalType, int, phases, traits) {
  const [dawn, morning, noon, afternoon, golden_hour, dusk, night, midnight] =
    phases.map(slot => slot.split(' '));
  return {
    speciesId, diurnalType, int,
    phaseSlots: { dawn, morning, noon, afternoon, golden_hour, dusk, night, midnight },
    watch: ['guard', 'lookout', 'route'], animationMap,
    weatherOverrides: { rain: 'shelter', storm: 'shelter', blizzard: 'shelter' },
    canSignal: false, fearless: false, eats: true, specialistRoles: [],
    ...traits,
    availableActions: [...new Set(['idle', 'walk', 'run', 'attack', 'special', 'sleep',
      'hit_flinch', 'stagger', 'death', ...traits.availableActions])].sort(),
  };
}

const arms = ['arm_l', 'arm_r', 'throat'];
const tools = ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'];
const specialists = ['archer', 'heavy', 'mage', 'shaman'];

export const SPECIES = freeze({
  goblin_scavenger: species('goblin_scavenger', 'diurnal', 8, [
    'wake fire shelter', 'forage grove route', 'drink spring shelter', 'patrol route lookout',
    'return fire shelter', 'chat fire shelter', 'sleep bed shelter', 'sleep bed shelter',
  ], {
    canSignal: true, canParley: true, parts: arms, weaponClasses: tools, specialistRoles: specialists,
    availableActions: ['attack_charge', 'roar', 'backstep'],
  }),
  mossback_bear: species('mossback_bear', 'nocturnal', 4, [
    'drink spring den', 'return den shelter', 'sleep den shelter', 'sleep den shelter',
    'scratch tree grove', 'forage grove route', 'hunt route grove', 'drink spring den',
  ], {
    parts: ['jaw', 'claw', 'leg'], weaponClasses: ['claw', 'bite'],
    availableActions: ['attack_bite', 'attack_claw_r', 'attack_pounce', 'roar', 'graze', 'prowl'],
  }),
  skeleton_warden: species('skeleton_warden', 'tireless', 5, [
    'dormant alcove shelter', 'patrol route lookout', 'guard lookout route', 'patrol route alcove',
    'dormant alcove shelter', 'wake alcove route', 'patrol route lookout', 'guard lookout route',
  ], {
    parts: arms, weaponClasses: tools, fearless: true, eats: false, canSignal: true,
    specialistRoles: ['archer', 'heavy'], availableActions: ['attack_charge', 'roar'],
  }),
  lizardfolk_stalker: species('lizardfolk_stalker', 'crepuscular', 10, [
    'wade shallows reeds', 'hide reeds route', 'bask rock shelter', 'hide reeds shelter',
    'hunt route reeds', 'wade shallows reeds', 'sleep bed reeds', 'sleep bed reeds',
  ], {
    canParley: true, parts: [...arms, 'tail', 'jaw'], weaponClasses: [...tools, 'tail', 'bite'],
    canSignal: true, specialistRoles: specialists,
    availableActions: ['attack_tail_sweep', 'attack_bite', 'roar', 'swim', 'prowl', 'attack_charge'],
  }),
  mire_slime: species('mire_slime', 'tireless', 2, [
    'drift vent ore', 'graze ore vent', 'drift vent ore', 'graze ore vent',
    'drift vent ore', 'graze ore vent', 'gather vent ore', 'graze ore vent',
  ], {
    parts: ['core'], weaponClasses: ['unarmed'], eats: false,
    weatherOverrides: { rain: 'gather', storm: 'gather', blizzard: 'shelter' },
    availableActions: ['attack_charge', 'graze'],
  }),
});

function morph(paletteId, morphology, elementTags, wearableCandidates) {
  return { paletteId, morphology, elementTags, wearableCandidates, fallback: [] };
}

// Candidates are preferences for the host catalog. No gameplay effect is inferred from a palette.
export const BIOME_MORPHS = freeze({
  volcanic: morph('basalt_ember', ['charred_horns', 'ember_veins'], ['fire'], ['slag_cleaver', 'charred_hide']),
  frost: morph('ice_slate', ['thick_ruff', 'frost_tusks'], ['cold'], ['bone_spear', 'pelt_cloak']),
  swamp: morph('peat_moss', ['webbed_crest', 'moss_skin'], ['poison'], ['bog_hook', 'reed_buckler']),
  subterranean: morph('deepwell', ['large_ears', 'glowing_spines'], ['earth', 'dark'], ['salt_helm', 'mining_pick']),
  coastal: morph('brine_teal', ['fin_ridge', 'salt_marks'], ['water'], ['harpoon', 'driftwood_shield']),
});

const validId = value => typeof value === 'string' && value.trim().length > 0;
export function validateSpecies(spec) {
  const errors = [];
  if (!validId(spec?.speciesId)) errors.push('speciesId');
  if (!Number.isInteger(spec?.int) || spec.int < 1) errors.push('int');
  if (!['diurnal', 'nocturnal', 'crepuscular', 'tireless'].includes(spec?.diurnalType)) errors.push('diurnalType');
  for (const field of ['parts', 'weaponClasses', 'specialistRoles']) {
    const ids = spec?.[field];
    if (!Array.isArray(ids) || !ids.every(validId) || new Set(ids).size !== ids.length) errors.push(field);
  }
  if (typeof spec?.canSignal !== 'boolean') errors.push('canSignal');
  for (const phase of [...CANONICAL_DAY_PHASES, 'watch']) {
    const slot = phase === 'watch' ? spec?.watch : spec?.phaseSlots?.[phase];
    if (!Array.isArray(slot) || slot.length !== 3 || !slot.every(validId) ||
        !Object.hasOwn(actionNames, spec?.animationMap?.[slot[0]])) errors.push(phase);
  }
  if (!spec?.weatherOverrides || Object.values(spec.weatherOverrides).some(a => !spec.animationMap?.[a])) {
    errors.push('weatherOverrides');
  }
  if (Object.values(spec?.animationMap ?? {}).some(key => !Object.hasOwn(actionNames, key)) ||
      (spec?.availableActions && (!Array.isArray(spec.availableActions) ||
        spec.availableActions.some(key => !Object.hasOwn(actionNames, key))))) errors.push('animationMap');
  return errors;
}

export function scheduleAt(spec, frame, role, anchors) {
  const weather = frame.weather?.kind ?? frame.weather;
  const override = spec.weatherOverrides[weather];
  let [activity, primary, fallback] = spec.phaseSlots[frame.date.phase];
  const guard = role === 'sentry' || role === 'guard';
  if (guard) [activity, primary, fallback] = spec.watch;
  else if (override === 'gather') [activity, primary, fallback] = ['gather', 'vent', 'ore'];
  else if (override === 'shelter') [activity, primary, fallback] = ['shelter', 'shelter', 'bed'];
  const available = anchors.filter(a => a.slots > 0 && a.active !== false &&
    !(a.kind === 'shallows' && (frame.highTide || frame.weather?.highTide)) &&
    !(a.kind === 'fire' && (a.lit === false || (!a.roofed && override))) &&
    (activity !== 'shelter' || a.roofed || ['shelter', 'den', 'alcove'].includes(a.kind)));
  const anchor = available.find(a => a.kind === primary) ?? available.find(a => a.kind === fallback)
    ?? (activity === 'shelter' ? available.find(a => a.roofed) : null);
  const clip = spec.animationMap[activity];
  return { activity, anchorId: anchor?.id ?? null,
    clip: Object.hasOwn(actionNames, clip) && (!spec.availableActions || spec.availableActions.includes(clip))
      ? clip : 'idle' };
}

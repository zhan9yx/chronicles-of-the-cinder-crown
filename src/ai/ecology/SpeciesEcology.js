import {
  SPECIES_AUTHENTIC_CLIPS,
  actionNames,
  allActionNames,
} from '../../core/creature_motion/CreatureActions.js';
import { CANONICAL_DAY_PHASES } from '../../time/CalendarRules.js';

const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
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
    speciesClipMap: {
      alert: 'bandit_whistle_signal',
      forage: 'walk',
      patrol: 'walk',
      sleep: 'sleep',
    },
  }),
  mossback_bear: species('mossback_bear', 'nocturnal', 4, [
    'drink spring den', 'return den shelter', 'sleep den shelter', 'sleep den shelter',
    'scratch tree grove', 'forage grove route', 'hunt route grove', 'drink spring den',
  ], {
    parts: ['jaw', 'claw', 'leg'], weaponClasses: ['claw', 'bite'],
    availableActions: ['attack_bite', 'attack_claw_r', 'attack_pounce', 'roar', 'graze', 'prowl'],
    speciesDoctrineId: 'bear',
    speciesClipMap: {
      warn: 'bear_rear_roar',
      guard_cub: 'bear_rear_roar',
      alert: 'bear_rear_roar',
      forage: 'graze',
      scratch: 'graze',
      hunt: 'prowl',
      sleep: 'sleep',
    },
  }),
  skeleton_warden: species('skeleton_warden', 'tireless', 5, [
    'dormant alcove shelter', 'patrol route lookout', 'guard lookout route', 'patrol route alcove',
    'dormant alcove shelter', 'wake alcove route', 'patrol route lookout', 'guard lookout route',
  ], {
    parts: arms, weaponClasses: tools, fearless: true, eats: false, canSignal: true,
    specialistRoles: ['archer', 'heavy'], availableActions: ['attack_charge', 'roar'],
    speciesClipMap: {
      dormant: 'sleep',
      patrol: 'walk',
      alert: 'roar',
      charge: 'attack_charge',
    },
  }),
  lizardfolk_stalker: species('lizardfolk_stalker', 'crepuscular', 10, [
    'wade shallows reeds', 'hide reeds route', 'bask rock shelter', 'hide reeds shelter',
    'hunt route reeds', 'wade shallows reeds', 'sleep bed reeds', 'sleep bed reeds',
  ], {
    canParley: true, parts: [...arms, 'tail', 'jaw'], weaponClasses: [...tools, 'tail', 'bite'],
    canSignal: true, specialistRoles: specialists,
    availableActions: ['attack_tail_sweep', 'attack_bite', 'roar', 'swim', 'prowl', 'attack_charge'],
    speciesDoctrineId: 'lizardfolk',
    speciesClipMap: {
      wade: 'lizard_swim_ambush',
      hunt: 'lizard_swim_ambush',
      ambush: 'lizard_swim_ambush',
      bask: 'sleep',
      hide: 'prowl',
      disengage: 'attack_tail_sweep',
    },
  }),
  mire_slime: species('mire_slime', 'tireless', 2, [
    'drift vent ore', 'graze ore vent', 'drift vent ore', 'graze ore vent',
    'drift vent ore', 'graze ore vent', 'gather vent ore', 'graze ore vent',
  ], {
    parts: ['core'], weaponClasses: ['unarmed'], eats: false,
    weatherOverrides: { rain: 'gather', storm: 'gather', blizzard: 'shelter' },
    availableActions: ['attack_charge', 'graze'],
    speciesDoctrineId: 'slime',
    speciesClipMap: {
      graze: 'slime_absorb',
      adhere: 'slime_absorb',
      absorb: 'slime_absorb',
      gather: 'slime_split_pulse',
      split: 'slime_split_pulse',
      drift: 'walk',
    },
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

export const SPECIES_AI_DOCTRINES = freeze({
  wolf: {
    speciesId: 'wolf',
    aliases: ['wolf', 'grey_wolf', 'direwolf', 'tundra_wolf', 'frost_wolf_alpha', 'cfam_wolf_grey_pack'],
    social: 'pack',
    diurnalType: 'crepuscular',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'pack_encirclement',
    preferredRole: 'flank',
    signatureClips: ['wolf_snarl_stalk', 'roar', 'attack_pounce', 'attack_bite'],
    activityClips: {
      stalk: 'wolf_snarl_stalk',
      flank: 'wolf_snarl_stalk',
      track: 'wolf_snarl_stalk',
      pack_howl_rally: 'roar',
      guard_food: 'roar',
      patrol: 'walk',
      retreat: 'run',
      rest: 'sleep',
    },
    tacticalRules: {
      packEncircleMin: 2,
      howlRallyMinPack: 2,
      howlTargetWoundedHp: 0.65,
      alphaFallRetreatHp: 0.45,
      scentTracking: true,
      alertRadiusM: 44,
    },
  },
  bear: {
    speciesId: 'bear',
    aliases: ['bear', 'mossback_bear', 'grizzly', 'cfam_bear_mossback_wild'],
    social: 'solitary',
    diurnalType: 'nocturnal',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'territorial_solitary',
    preferredRole: 'pin',
    signatureClips: ['bear_rear_roar', 'roar', 'attack_claw_r', 'attack_bite', 'graze'],
    activityClips: {
      warn: 'bear_rear_roar',
      guard_cub: 'bear_rear_roar',
      territorial_warn: 'bear_rear_roar',
      forage: 'graze',
      scratch: 'graze',
      hunt: 'prowl',
      maul: 'attack_claw_r',
      sleep: 'sleep',
    },
    tacticalRules: {
      territorialWarnMinM: 5,
      territorialWarnMaxM: 14,
      solitaryNonPack: true,
      forageFocus: ['river', 'berry'],
      alertRadiusM: 28,
    },
  },
  wild_boar: {
    speciesId: 'wild_boar',
    aliases: ['wild_boar', 'boar', 'cfam_boar_bramble_wild', 'ironmane_boar'],
    social: 'herd',
    diurnalType: 'nocturnal',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'cornered_tusk_charge',
    preferredRole: 'pin',
    signatureClips: ['boar_mud_wallow', 'attack_charge', 'graze', 'roar'],
    activityClips: {
      wallow: 'boar_mud_wallow',
      root: 'graze',
      snout_root_soil: 'graze',
      forage: 'walk',
      protect: 'attack_charge',
      counter: 'attack_charge',
      yield: 'run',
      sleep: 'sleep',
    },
    tacticalRules: {
      corneredTuskCharge: true,
      protectPigletCharge: true,
      routineHabits: ['snout_root_soil', 'boar_mud_wallow'],
      alertRadiusM: 24,
    },
  },
  slime: {
    speciesId: 'slime',
    aliases: ['slime', 'mire_slime', 'ooze', 'cfam_slime_mire_gel'],
    social: 'colony',
    diurnalType: 'tireless',
    fearless: false,
    needsFood: false,
    needsSleep: false,
    combatStyle: 'mitotic_engulf',
    preferredRole: 'sapper',
    signatureClips: ['slime_split_pulse', 'slime_absorb', 'attack_charge', 'graze'],
    activityClips: {
      absorb: 'slime_absorb',
      adhere: 'slime_absorb',
      graze: 'slime_absorb',
      puddle_ambush: 'slime_absorb',
      split_pulse: 'slime_split_pulse',
      gather: 'slime_split_pulse',
      aversion_retreat: 'backstep',
      drift: 'walk',
    },
    tacticalRules: {
      splitHpThreshold: 0.45,
      aversionCues: ['fire', 'salt'],
      puddleAmbushMaxM: 4.5,
      alertRadiusM: 18,
    },
  },
  cave_spider: {
    speciesId: 'cave_spider',
    aliases: ['cave_spider', 'spider', 'venomsilk_spider', 'cfam_spider_cave_weaver'],
    social: 'solitary',
    diurnalType: 'nocturnal',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'nocturnal_web_ambush',
    preferredRole: 'flank',
    signatureClips: ['spider_web_drop', 'spider_threat_rear', 'attack_bite', 'prowl'],
    activityClips: {
      ambush: 'spider_web_drop',
      web_drop: 'spider_web_drop',
      weave: 'spider_web_drop',
      threat_rear: 'spider_threat_rear',
      warn: 'spider_threat_rear',
      venom_bite: 'attack_bite',
      retreat: 'run',
      sleep: 'sleep',
    },
    tacticalRules: {
      webDropMinM: 3,
      webDropMaxM: 9,
      threatRearMaxM: 5.5,
      aversionCues: ['fire', 'torch', 'light'],
      nocturnalWebWeave: true,
      alertRadiusM: 38,
    },
  },
  giant_bat: {
    speciesId: 'giant_bat',
    aliases: ['giant_bat', 'bat', 'cave_bat', 'cfam_bat_echo_giant'],
    social: 'colony',
    diurnalType: 'nocturnal',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'echolocation_swoop',
    preferredRole: 'flank',
    signatureClips: ['bat_echo_screech', 'bat_swoop_dive', 'fly_glide', 'fly_flap', 'sleep'],
    activityClips: {
      roost_fold: 'sleep',
      hang: 'sleep',
      screech: 'bat_echo_screech',
      echo_screech: 'bat_echo_screech',
      swoop_dive: 'bat_swoop_dive',
      emerge: 'takeoff',
      glide: 'fly_glide',
      avoid_light: 'fly_flap',
    },
    tacticalRules: {
      diurnalRoostFold: true,
      screechMinM: 3,
      screechMaxM: 14,
      swoopMaxM: 7.5,
      aversionCues: ['bright_flash', 'light'],
      colonyScatterOnFlash: true,
      alertRadiusM: 42,
    },
  },
  lizardfolk: {
    speciesId: 'lizardfolk',
    aliases: ['lizardfolk', 'lizardfolk_stalker', 'cfam_lizardfolk_marsh_stalker'],
    social: 'camp',
    diurnalType: 'crepuscular',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'marsh_skirmish_ambush',
    preferredRole: 'cover',
    signatureClips: ['lizard_swim_ambush', 'attack_tail_sweep', 'swim', 'prowl', 'attack_bite'],
    activityClips: {
      wade: 'lizard_swim_ambush',
      swim_ambush: 'lizard_swim_ambush',
      hunt: 'lizard_swim_ambush',
      tail_lash_disengage: 'attack_tail_sweep',
      bask: 'sleep',
      sun_bask_flat: 'sleep',
      hide: 'prowl',
    },
    tacticalRules: {
      daytimeSunBask: true,
      swimAmbushMaxM: 8.5,
      tailLashDisengageMaxM: 2.8,
      rangedSkirmishMinM: 4.0,
      alertRadiusM: 40,
    },
  },
  zombie: {
    speciesId: 'zombie',
    aliases: ['zombie', 'cfam_zombie_crypt_shambler'],
    social: 'camp',
    diurnalType: 'tireless',
    fearless: true,
    needsFood: false,
    needsSleep: false,
    combatStyle: 'relentless_undead_swarm',
    preferredRole: 'pin',
    signatureClips: ['shamble_lunge', 'corpse_feast', 'attack_bite', 'stagger'],
    activityClips: {
      lunge: 'shamble_lunge',
      shamble_lunge: 'shamble_lunge',
      corpse_feast: 'corpse_feast',
      feed: 'corpse_feast',
      lurk: 'prowl',
      wander: 'walk',
      guard: 'stagger',
    },
    tacticalRules: {
      moraleBreakImmune: true,
      swarmRelentless: true,
      corpseFeastRangeM: 8,
      alertRadiusM: 26,
    },
  },
  ghoul: {
    speciesId: 'ghoul',
    aliases: ['ghoul', 'cfam_ghoul_base', 'cfam_ghoul_elite'],
    social: 'pack',
    diurnalType: 'nocturnal',
    fearless: true,
    needsFood: false,
    needsSleep: false,
    combatStyle: 'relentless_undead_swarm',
    preferredRole: 'flank',
    signatureClips: ['shamble_lunge', 'corpse_feast', 'attack_bite', 'attack_claw_r', 'prowl'],
    activityClips: {
      lunge: 'shamble_lunge',
      shamble_lunge: 'shamble_lunge',
      corpse_feast: 'corpse_feast',
      feed: 'corpse_feast',
      forage: 'prowl',
      lurk: 'prowl',
    },
    tacticalRules: {
      moraleBreakImmune: true,
      swarmRelentless: true,
      corpseFeastRangeM: 10,
      alertRadiusM: 32,
    },
  },
  ogre: {
    speciesId: 'ogre',
    aliases: ['ogre', 'ogre_brute', 'cfam_ogre_crag_brute'],
    social: 'camp',
    diurnalType: 'crepuscular',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'heavy_territorial_brute',
    preferredRole: 'pin',
    signatureClips: ['boulder_heave', 'attack_charge', 'attack_stomp', 'roar'],
    activityClips: {
      boulder_heave: 'boulder_heave',
      heavy_slam: 'attack_stomp',
      warn: 'roar',
      guard_food: 'roar',
      forage: 'walk',
      sleep: 'sleep',
    },
    tacticalRules: {
      boulderMinM: 4.5,
      boulderMaxM: 14,
      heavySlamMaxM: 4.5,
      territorial: true,
      alertRadiusM: 46,
    },
  },
  troll: {
    speciesId: 'troll',
    aliases: ['troll', 'crag_troll', 'slag_troll_chief', 'cfam_troll_base', 'cfam_troll_elite'],
    social: 'solitary',
    diurnalType: 'nocturnal',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'regenerating_brute',
    preferredRole: 'pin',
    signatureClips: ['troll_regen_crouch', 'boulder_heave', 'attack_stomp', 'attack_charge', 'roar'],
    activityClips: {
      regen_crouch: 'troll_regen_crouch',
      boulder_heave: 'boulder_heave',
      heavy_slam: 'attack_stomp',
      guard_food: 'roar',
      feed: 'attack_bite',
      sleep: 'sleep',
    },
    tacticalRules: {
      boulderMinM: 4.5,
      boulderMaxM: 14,
      heavySlamMaxM: 4.5,
      regenHpThreshold: 0.40,
      fireBlocksRegenSec: 8,
      alertRadiusM: 56,
    },
  },
  bandit: {
    speciesId: 'bandit',
    aliases: ['bandit', 'bandit_lookout', 'bandit_ambusher', 'bandit_captain', 'cfam_bandit_base', 'cfam_bandit_elite'],
    social: 'camp',
    diurnalType: 'diurnal',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'roadblock_raider',
    preferredRole: 'cover',
    signatureClips: ['bandit_whistle_signal', 'prowl', 'attack_charge', 'backstep', 'roar'],
    activityClips: {
      whistle_signal: 'bandit_whistle_signal',
      alert: 'bandit_whistle_signal',
      horn: 'bandit_whistle_signal',
      guard: 'bandit_whistle_signal',
      patrol: 'prowl',
      parley: 'special',
      loot_retreat: 'run',
    },
    tacticalRules: {
      lookoutWhistleAlert: true,
      canParleyRansom: true,
      outnumberedRatio: 1.5,
      lootStealRetreat: true,
      alertRadiusM: 50,
    },
  },
  giant_rat: {
    speciesId: 'giant_rat',
    aliases: ['giant_rat', 'rat', 'cfam_giant_rat_base', 'cfam_giant_rat_elite'],
    social: 'colony',
    diurnalType: 'nocturnal',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'swarm_rodent_raider',
    preferredRole: 'flank',
    signatureClips: ['rat_burrow_scurry', 'attack_bite', 'attack_pounce', 'run'],
    activityClips: {
      burrow_scurry: 'rat_burrow_scurry',
      dig: 'rat_burrow_scurry',
      forage: 'rat_burrow_scurry',
      feed: 'rat_burrow_scurry',
      swarm_bite: 'attack_bite',
      retreat: 'run',
      sleep: 'sleep',
    },
    tacticalRules: {
      swarmCourageMinCount: 4,
      isolatedPanicMaxCount: 1,
      foodRaider: true,
      alertRadiusM: 22,
    },
  },
  goatman: {
    speciesId: 'goatman',
    aliases: ['goatman', 'cfam_goatman_base', 'cfam_goatman_elite'],
    social: 'camp',
    diurnalType: 'crepuscular',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'highground_ram_raider',
    preferredRole: 'pin',
    signatureClips: ['goatman_ram_butt', 'attack_charge', 'attack_stomp', 'roar'],
    activityClips: {
      ram_butt: 'goatman_ram_butt',
      charge: 'goatman_ram_butt',
      herd_horn: 'roar',
      horn: 'roar',
      patrol: 'prowl',
      sleep: 'sleep',
    },
    tacticalRules: {
      highGroundCliffLeap: true,
      ramKnockbackMinM: 2.5,
      ramKnockbackMaxM: 9.0,
      herdHornRallyMinPack: 2,
      alertRadiusM: 44,
    },
  },
  werewolf: {
    speciesId: 'werewolf',
    aliases: ['werewolf', 'cfam_werewolf_base', 'cfam_werewolf_elite'],
    social: 'pack',
    diurnalType: 'nocturnal',
    fearless: false,
    needsFood: true,
    needsSleep: true,
    combatStyle: 'lunar_frenzy_predator',
    preferredRole: 'flank',
    signatureClips: ['wolf_snarl_stalk', 'attack_pounce', 'attack_bite', 'roar', 'prowl'],
    activityClips: {
      frenzy_howl: 'roar',
      frenzy_stalk: 'wolf_snarl_stalk',
      daylight_stalk: 'wolf_snarl_stalk',
      bleed_pounce: 'attack_pounce',
      track: 'wolf_snarl_stalk',
      flank: 'run',
      sleep: 'sleep',
    },
    tacticalRules: {
      nocturnalFrenzy: true,
      frenzyPhases: ['dusk', 'night', 'midnight'],
      bleedPounceMaxM: 7.5,
      daylightCautiousStalk: true,
      alertRadiusM: 48,
    },
  },
});

const DOCTRINE_ALIAS_INDEX = freeze(
  Object.fromEntries(
    Object.values(SPECIES_AI_DOCTRINES).flatMap((doc) =>
      [doc.speciesId, ...doc.aliases].map((alias) => [alias.toLowerCase(), doc.speciesId])
    )
  )
);

export function getSpeciesDoctrine(speciesOrSpec) {
  if (!speciesOrSpec) return null;
  const raw = typeof speciesOrSpec === 'string'
    ? speciesOrSpec
    : (speciesOrSpec.speciesDoctrineId ?? speciesOrSpec.family?.id ?? speciesOrSpec.speciesId ?? speciesOrSpec.species ?? '');
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const key = raw.trim().toLowerCase();
  const canonical = hasOwn(DOCTRINE_ALIAS_INDEX, key) ? DOCTRINE_ALIAS_INDEX[key] : null;
  return canonical ? SPECIES_AI_DOCTRINES[canonical] : null;
}

export function resolveSpeciesClip(speciesOrSpec, activity, availableActions = null) {
  const act = typeof activity === 'string' ? activity.trim() : '';
  const spec = speciesOrSpec && typeof speciesOrSpec === 'object' ? speciesOrSpec : null;
  const doctrine = getSpeciesDoctrine(speciesOrSpec);
  const allowed = Array.isArray(availableActions)
    ? new Set(availableActions)
    : null;
  const candidates = [];
  if (act && spec?.speciesClipMap && hasOwn(spec.speciesClipMap, act)) {
    candidates.push(spec.speciesClipMap[act]);
  }
  if (act && doctrine?.activityClips && hasOwn(doctrine.activityClips, act)) {
    candidates.push(doctrine.activityClips[act]);
  }
  if (act && spec?.animationMap && hasOwn(spec.animationMap, act)) {
    candidates.push(spec.animationMap[act]);
  }
  for (const clip of candidates) {
    if (typeof clip !== 'string' || !hasOwn(allActionNames, clip)) continue;
    if (!allowed || allowed.has(clip)) return clip;
    if (hasOwn(SPECIES_AUTHENTIC_CLIPS, clip)) {
      const fb = SPECIES_AUTHENTIC_CLIPS[clip].fallback;
      if (hasOwn(actionNames, fb) && allowed.has(fb)) return fb;
    }
  }
  return allowed && !allowed.has('idle') ? null : 'idle';
}

function baseFallbackForClip(clip, fallback = 'idle') {
  if (typeof clip === 'string' && hasOwn(SPECIES_AUTHENTIC_CLIPS, clip)) {
    const fb = SPECIES_AUTHENTIC_CLIPS[clip].fallback;
    if (hasOwn(actionNames, fb)) return fb;
  }
  if (typeof clip === 'string' && hasOwn(actionNames, clip)) return clip;
  return hasOwn(actionNames, fallback) ? fallback : 'idle';
}

function isNightPhase(context) {
  if (context?.isNight === true || context?.isMoonlight === true) return true;
  if (context?.isNight === false) return false;
  const phase = context?.dayPhase ?? context?.frame?.date?.phase ?? null;
  return phase === 'dusk' || phase === 'night' || phase === 'midnight';
}

function resolveTargetDistance(actor, context) {
  if (Number.isFinite(context?.targetDistanceM)) return context.targetDistanceM;
  const t = context?.target;
  if (actor?.pos && t?.pos) {
    return Math.hypot(
      (actor.pos.x ?? 0) - (t.pos.x ?? 0),
      (actor.pos.y ?? 0) - (t.pos.y ?? 0),
      (actor.pos.z ?? 0) - (t.pos.z ?? 0),
    );
  }
  return null;
}

function makeBehaviorOutcome(doctrine, fields) {
  const clip = fields.clip;
  const fallbackClip = fields.fallbackClip ?? baseFallbackForClip(clip, 'idle');
  return Object.freeze({
    doctrineId: doctrine.speciesId,
    behaviorId: fields.behaviorId,
    kind: fields.kind,
    activity: fields.activity ?? fields.behaviorId,
    clip,
    fallbackClip,
    habit: fields.habit ?? clip,
    priority: fields.priority ?? 75,
    reason: fields.reason ?? fields.behaviorId,
    alertRadiusM: fields.alertRadiusM ?? doctrine.tacticalRules.alertRadiusM ?? 32,
    rallyAllies: Boolean(fields.rallyAllies),
    triggersSplit: Boolean(fields.triggersSplit),
    triggersRegen: Boolean(fields.triggersRegen),
    regenBlockedByFire: Boolean(fields.regenBlockedByFire),
    aversionRetreat: Boolean(fields.aversionRetreat),
    moraleBreakImmune: Boolean(doctrine.fearless),
    knockback: Boolean(fields.knockback),
    disorient: Boolean(fields.disorient),
    bleed: Boolean(fields.bleed),
    parleyRansom: Boolean(fields.parleyRansom),
    swarmCourage: Boolean(fields.swarmCourage),
    frenzy: Boolean(fields.frenzy),
    cautious: Boolean(fields.cautious),
    destination: fields.destination ?? null,
  });
}

/**
 * Pure deterministic species AI doctrine evaluator shared by MonsterTactics,
 * CampSimulation, and validation suites.
 */
export function evaluateSpeciesBehavior(actor, context = {}) {
  const doctrine = getSpeciesDoctrine(context.spec ?? actor?.speciesId ?? actor?.species ?? context.speciesId);
  if (!doctrine) return null;
  const id = doctrine.speciesId;
  const hpRatio = Number.isFinite(actor?.hpRatio) ? actor.hpRatio : 1;
  const target = context.target ?? null;
  const d = resolveTargetDistance(actor, context);
  const allyCount = Number.isFinite(context.allyCount) ? Math.max(0, context.allyCount) : 0;
  const packCount = Number.isFinite(context.packCount) ? Math.max(1, context.packCount) : allyCount + 1;
  const enemyCount = Number.isFinite(context.enemyCount) ? Math.max(0, context.enemyCount) : (target ? 1 : 0);
  const night = isNightPhase(context);
  const targetHp = Number.isFinite(target?.hpRatio)
    ? target.hpRatio
    : (Number.isFinite(context.targetHpRatio) ? context.targetHpRatio : 1);
  const escapeDest = context.escape ?? context.home ?? null;

  switch (id) {
    case 'wolf': {
      if (context.alphaAlive === false && hpRatio < doctrine.tacticalRules.alphaFallRetreatHp) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'wolf_alpha_fall_retreat',
          kind: 'move',
          clip: 'run',
          habit: 'retreat',
          priority: 92,
          reason: 'alpha_fallen_low_hp',
          destination: escapeDest,
        });
      }
      if (target && !context.packRallied && (packCount >= doctrine.tacticalRules.howlRallyMinPack || targetHp <= doctrine.tacticalRules.howlTargetWoundedHp)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'wolf_pack_howl_rally',
          kind: 'signal',
          clip: 'roar',
          habit: 'pack_howl',
          priority: 88,
          reason: targetHp <= doctrine.tacticalRules.howlTargetWoundedHp ? 'target_wounded_howl' : 'pack_rally_howl',
          rallyAllies: true,
        });
      }
      if (target && packCount >= doctrine.tacticalRules.packEncircleMin) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'wolf_encircle_flank',
          kind: 'move',
          clip: 'wolf_snarl_stalk',
          fallbackClip: 'prowl',
          habit: 'wolf_snarl_stalk',
          priority: 84,
          reason: 'pack_encirclement_flank',
          destination: context.positions?.flank ?? target.pos ?? null,
        });
      }
      if (!target && context.scentTrail) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'wolf_scent_track',
          kind: 'move',
          clip: 'wolf_snarl_stalk',
          fallbackClip: 'prowl',
          habit: 'wolf_snarl_stalk',
          priority: 65,
          reason: 'scent_trail_tracking',
          destination: context.scentTrail,
        });
      }
      return null;
    }

    case 'bear': {
      if (target && d !== null && d >= doctrine.tacticalRules.territorialWarnMinM && d <= doctrine.tacticalRules.territorialWarnMaxM && !context.hasWarned && !context.provoked) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'bear_territorial_rear_roar',
          kind: 'signal',
          clip: 'bear_rear_roar',
          fallbackClip: 'roar',
          habit: 'bear_rear_roar',
          priority: 90,
          reason: 'territorial_medium_distance_warning',
          rallyAllies: false,
        });
      }
      if (target && (d === null || d < doctrine.tacticalRules.territorialWarnMinM || context.hasWarned || context.provoked)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'bear_solitary_maul',
          kind: 'combat',
          clip: 'attack_claw_r',
          fallbackClip: 'attack',
          habit: 'attack_claw_r',
          priority: 84,
          reason: 'solitary_territorial_engage',
          rallyAllies: false,
        });
      }
      if (!target && (context.riverNear || context.berryNear || context.forageNode)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'bear_river_berry_forage',
          kind: 'interact',
          clip: 'graze',
          habit: 'forage',
          priority: 62,
          reason: context.riverNear ? 'river_forage' : 'berry_forage',
          destination: context.forageNode?.pos ?? null,
        });
      }
      return null;
    }

    case 'wild_boar': {
      if (target && (context.cornered || context.pigletsNear)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'boar_tusk_charge',
          kind: 'combat',
          clip: 'attack_charge',
          habit: 'attack_charge',
          priority: 90,
          reason: context.pigletsNear ? 'protecting_piglets_tusk_charge' : 'cornered_tusk_charge',
          knockback: true,
        });
      }
      if (!target && context.mudNear) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'boar_mud_wallow',
          kind: 'interact',
          clip: 'boar_mud_wallow',
          fallbackClip: 'graze',
          habit: 'boar_mud_wallow',
          priority: 64,
          reason: 'mud_wallow_routine',
        });
      }
      if (!target && context.soilNear) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'boar_snout_root_soil',
          kind: 'interact',
          clip: 'graze',
          habit: 'snout_root_soil',
          priority: 62,
          reason: 'snout_root_soil_routine',
        });
      }
      return null;
    }

    case 'slime': {
      if (context.fireNear || context.saltNear) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'slime_fire_salt_retreat',
          kind: 'move',
          clip: 'backstep',
          fallbackClip: 'run',
          habit: 'aversion_retreat',
          priority: 96,
          reason: context.saltNear ? 'salt_aversion_retreat' : 'fire_aversion_retreat',
          aversionRetreat: true,
          destination: escapeDest,
        });
      }
      if (hpRatio > 0 && hpRatio < doctrine.tacticalRules.splitHpThreshold && context.canSplit !== false) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'slime_split_pulse',
          kind: 'special',
          clip: 'slime_split_pulse',
          fallbackClip: 'special',
          habit: 'slime_split_pulse',
          priority: 92,
          reason: 'low_hp_mitotic_split',
          triggersSplit: true,
        });
      }
      if (target && context.inPuddle && (d === null || d <= doctrine.tacticalRules.puddleAmbushMaxM)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'slime_puddle_ambush',
          kind: 'combat',
          clip: 'slime_absorb',
          fallbackClip: 'attack',
          habit: 'slime_absorb',
          priority: 86,
          reason: 'translucent_puddle_ambush',
        });
      }
      if (context.scavengeItem || (!target && context.item)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'slime_scavenge_absorb',
          kind: 'interact',
          clip: 'slime_absorb',
          fallbackClip: 'graze',
          habit: 'slime_absorb',
          priority: 72,
          reason: 'scavenge_item_absorb',
          destination: (context.scavengeItem ?? context.item)?.pos ?? null,
        });
      }
      return null;
    }

    case 'cave_spider': {
      if (context.fireNear || context.torchNear) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'spider_fire_retreat',
          kind: 'move',
          clip: 'run',
          fallbackClip: 'backstep',
          habit: 'aversion_retreat',
          priority: 96,
          reason: context.torchNear ? 'torch_light_aversion' : 'fire_aversion',
          aversionRetreat: true,
          destination: escapeDest,
        });
      }
      if (target && (context.onCeiling || context.webAnchor) && !context.ambushSpent &&
          (d === null || (d >= doctrine.tacticalRules.webDropMinM && d <= doctrine.tacticalRules.webDropMaxM))) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'spider_web_drop',
          kind: 'combat',
          clip: 'spider_web_drop',
          fallbackClip: 'prowl',
          habit: 'spider_web_drop',
          priority: 90,
          reason: 'overhead_web_drop_opener',
        });
      }
      if (target && !context.hasWarned && (d === null || d <= doctrine.tacticalRules.threatRearMaxM)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'spider_threat_rear',
          kind: 'signal',
          clip: 'spider_threat_rear',
          fallbackClip: 'roar',
          habit: 'spider_threat_rear',
          priority: 86,
          reason: 'threat_rear_before_venom_bite',
        });
      }
      if (target && context.hasWarned) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'spider_venom_bite',
          kind: 'combat',
          clip: 'attack_bite',
          habit: 'attack_bite',
          priority: 84,
          reason: 'venomous_bite_followup',
        });
      }
      if (!target && night) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'spider_web_weave',
          kind: 'interact',
          clip: 'spider_web_drop',
          fallbackClip: 'prowl',
          habit: 'web_weave',
          priority: 64,
          reason: 'nocturnal_web_weave',
        });
      }
      return null;
    }

    case 'giant_bat': {
      if (context.brightFlash || context.lightNear) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'bat_flash_scatter',
          kind: 'move',
          clip: 'fly_flap',
          fallbackClip: 'takeoff',
          habit: 'aversion_retreat',
          priority: 96,
          reason: context.brightFlash ? 'bright_flash_colony_scatter' : 'light_aversion_scatter',
          aversionRetreat: true,
          destination: escapeDest,
        });
      }
      if (!target && !night) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'bat_roost_fold',
          kind: 'interact',
          clip: 'sleep',
          habit: 'roost_fold',
          priority: 72,
          reason: 'diurnal_cavern_roost_fold',
        });
      }
      if (target && !context.targetDisoriented &&
          (d === null || (d >= doctrine.tacticalRules.screechMinM && d <= doctrine.tacticalRules.screechMaxM))) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'bat_echo_screech',
          kind: 'signal',
          clip: 'bat_echo_screech',
          fallbackClip: 'roar',
          habit: 'bat_echo_screech',
          priority: 88,
          reason: 'nocturnal_echo_screech_disorient',
          disorient: true,
        });
      }
      if (target && (context.targetDisoriented || (d !== null && d <= doctrine.tacticalRules.swoopMaxM))) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'bat_swoop_dive',
          kind: 'combat',
          clip: 'bat_swoop_dive',
          fallbackClip: 'fly_flap',
          habit: 'bat_swoop_dive',
          priority: 86,
          reason: 'disoriented_swoop_dive_strike',
        });
      }
      return null;
    }

    case 'lizardfolk': {
      if (target && (context.inWater || context.inMarsh) && (d === null || d <= doctrine.tacticalRules.swimAmbushMaxM)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'lizard_swim_ambush',
          kind: 'combat',
          clip: 'lizard_swim_ambush',
          fallbackClip: 'swim',
          habit: 'lizard_swim_ambush',
          priority: 90,
          reason: 'marsh_water_swim_ambush',
        });
      }
      if (target && d !== null && d <= doctrine.tacticalRules.tailLashDisengageMaxM && context.preferSkirmish !== false) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'lizard_tail_lash_disengage',
          kind: 'combat',
          clip: 'attack_tail_sweep',
          fallbackClip: 'backstep',
          habit: 'tail_lash',
          priority: 86,
          reason: 'close_range_tail_lash_disengage',
          knockback: true,
        });
      }
      if (!target && !night && (context.flatRockNear || context.coldStaminaLow)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'lizard_sun_bask_flat',
          kind: 'interact',
          clip: 'sleep',
          habit: 'sun_bask_flat',
          priority: 68,
          reason: 'daytime_flat_rock_sun_bask',
        });
      }
      return null;
    }

    case 'zombie':
    case 'ghoul': {
      if (!target && context.fallenActorPos) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'undead_corpse_feast',
          kind: 'interact',
          clip: 'corpse_feast',
          fallbackClip: 'attack_bite',
          habit: 'corpse_feast',
          priority: 82,
          reason: 'corpse_feast_around_fallen',
          destination: context.fallenActorPos,
        });
      }
      if (target) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'undead_shamble_lunge',
          kind: 'combat',
          clip: 'shamble_lunge',
          fallbackClip: 'attack_bite',
          habit: 'shamble_lunge',
          priority: 88,
          reason: 'fearless_relentless_swarm_lunge',
        });
      }
      return null;
    }

    case 'ogre':
    case 'troll': {
      let regenBlockedByFire = false;
      if (id === 'troll' && hpRatio > 0 && hpRatio < doctrine.tacticalRules.regenHpThreshold) {
        const recentFire = context.recentFireHit === true ||
          (Number.isFinite(context.secSinceFireHit) && context.secSinceFireHit < doctrine.tacticalRules.fireBlocksRegenSec);
        if (recentFire) {
          regenBlockedByFire = true;
        } else {
          return makeBehaviorOutcome(doctrine, {
            behaviorId: 'troll_regen_crouch',
            kind: 'special',
            clip: 'troll_regen_crouch',
            fallbackClip: 'sleep',
            habit: 'troll_regen_crouch',
            priority: 94,
            reason: 'low_hp_regeneration_crouch',
            triggersRegen: true,
          });
        }
      }
      if (target && d !== null && d >= doctrine.tacticalRules.boulderMinM && d <= doctrine.tacticalRules.boulderMaxM && context.hasBoulder !== false) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'brute_boulder_heave',
          kind: 'combat',
          clip: 'boulder_heave',
          fallbackClip: 'attack_stomp',
          habit: 'boulder_heave',
          priority: 86,
          reason: regenBlockedByFire ? 'fire_blocked_regen_boulder_heave' : 'mid_range_territorial_boulder_heave',
          regenBlockedByFire,
          knockback: true,
        });
      }
      if (target) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'brute_heavy_slam',
          kind: 'combat',
          clip: 'attack_stomp',
          fallbackClip: 'attack_charge',
          habit: 'attack_stomp',
          priority: 84,
          reason: regenBlockedByFire ? 'fire_blocked_regen_heavy_slam' : 'heavy_territorial_slam',
          regenBlockedByFire,
          knockback: true,
        });
      }
      return null;
    }

    case 'bandit': {
      if ((context.isLookout || context.role === 'cover' || context.role === 'lookout') && target && !context.campAlarmed) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'bandit_whistle_signal',
          kind: 'signal',
          clip: 'bandit_whistle_signal',
          fallbackClip: 'roar',
          habit: 'bandit_whistle_signal',
          priority: 92,
          reason: 'roadblock_lookout_whistle_rally',
          rallyAllies: true,
        });
      }
      if (target && (context.outnumbered || enemyCount >= packCount * doctrine.tacticalRules.outnumberedRatio)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: context.hasLoot ? 'bandit_loot_steal_retreat' : 'bandit_outnumbered_retreat',
          kind: 'move',
          clip: 'run',
          fallbackClip: 'backstep',
          habit: 'loot_retreat',
          priority: 90,
          reason: context.hasLoot ? 'outnumbered_loot_steal_retreat' : 'outnumbered_tactical_retreat',
          destination: escapeDest,
        });
      }
      if (target && context.roadblockParley && !context.damaged) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'bandit_parley_ransom',
          kind: 'talk',
          clip: 'special',
          fallbackClip: 'idle',
          habit: 'parley',
          priority: 88,
          reason: 'roadblock_parley_ransom',
          parleyRansom: true,
        });
      }
      if (target) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'bandit_tactical_flank',
          kind: 'move',
          clip: 'prowl',
          fallbackClip: 'walk',
          habit: 'flank',
          priority: 76,
          reason: 'tactical_cover_flank',
          destination: context.positions?.flank ?? context.positions?.cover ?? target.pos ?? null,
        });
      }
      return null;
    }

    case 'giant_rat': {
      if (target && packCount <= doctrine.tacticalRules.isolatedPanicMaxCount) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'rat_isolated_panic_scatter',
          kind: 'move',
          clip: 'rat_burrow_scurry',
          fallbackClip: 'run',
          habit: 'rat_burrow_scurry',
          priority: 92,
          reason: 'isolated_panic_scatter',
          aversionRetreat: true,
          destination: escapeDest,
        });
      }
      if (target && packCount >= doctrine.tacticalRules.swarmCourageMinCount) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'rat_pack_swarm_attack',
          kind: 'combat',
          clip: 'attack_bite',
          fallbackClip: 'attack_pounce',
          habit: 'swarm_bite',
          priority: 86,
          reason: 'swarm_courage_pack_attack',
          swarmCourage: true,
        });
      }
      if (!target && (context.foodNear || context.burrowNear)) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'rat_burrow_scurry_raid',
          kind: 'move',
          clip: 'rat_burrow_scurry',
          fallbackClip: 'prowl',
          habit: 'rat_burrow_scurry',
          priority: 66,
          reason: 'burrow_scurry_food_raid',
          destination: context.foodNear?.pos ?? null,
        });
      }
      return null;
    }

    case 'goatman': {
      if (target && (context.hasHighGround || (d !== null && d >= doctrine.tacticalRules.ramKnockbackMinM && d <= doctrine.tacticalRules.ramKnockbackMaxM)) && !context.ramSpent) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'goatman_cliff_ram_butt',
          kind: 'combat',
          clip: 'goatman_ram_butt',
          fallbackClip: 'attack_charge',
          habit: 'goatman_ram_butt',
          priority: 90,
          reason: context.hasHighGround ? 'high_ground_cliff_leap_ram_butt' : 'ram_butt_knockback_opener',
          knockback: true,
        });
      }
      if (target && packCount >= doctrine.tacticalRules.herdHornRallyMinPack && !context.hornRallied) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'goatman_herd_horn_rally',
          kind: 'signal',
          clip: 'roar',
          habit: 'horn',
          priority: 86,
          reason: 'herd_horn_rally',
          rallyAllies: true,
        });
      }
      return null;
    }

    case 'werewolf': {
      if (night) {
        if (target && !context.frenzyHowled) {
          return makeBehaviorOutcome(doctrine, {
            behaviorId: 'werewolf_lunar_howl_frenzy',
            kind: 'signal',
            clip: 'roar',
            habit: 'pack_howl',
            priority: 92,
            reason: 'nocturnal_moonlight_frenzy_howl',
            rallyAllies: true,
            frenzy: true,
          });
        }
        if (target && (d === null || d <= doctrine.tacticalRules.bleedPounceMaxM)) {
          return makeBehaviorOutcome(doctrine, {
            behaviorId: 'werewolf_bleed_pounce',
            kind: 'combat',
            clip: 'attack_pounce',
            fallbackClip: 'attack_bite',
            habit: 'bleed_pounce',
            priority: 90,
            reason: 'nocturnal_frenzy_bleed_pounce',
            frenzy: true,
            bleed: true,
          });
        }
        if (target) {
          return makeBehaviorOutcome(doctrine, {
            behaviorId: 'werewolf_frenzy_stalk',
            kind: 'move',
            clip: 'wolf_snarl_stalk',
            fallbackClip: 'prowl',
            habit: 'wolf_snarl_stalk',
            priority: 86,
            reason: 'nocturnal_high_aggression_stalk',
            frenzy: true,
            destination: target.pos ?? null,
          });
        }
      } else if (target) {
        return makeBehaviorOutcome(doctrine, {
          behaviorId: 'werewolf_daylight_cautious_stalk',
          kind: 'move',
          clip: 'wolf_snarl_stalk',
          fallbackClip: 'prowl',
          habit: 'wolf_snarl_stalk',
          priority: 74,
          reason: 'daylight_cautious_stalk',
          frenzy: false,
          cautious: true,
          destination: context.positions?.flank ?? target.pos ?? null,
        });
      }
      return null;
    }

    default:
      return null;
  }
}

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
  if (spec?.speciesClipMap !== undefined && (
    !spec.speciesClipMap || typeof spec.speciesClipMap !== 'object' || Array.isArray(spec.speciesClipMap) ||
    Object.values(spec.speciesClipMap).some(key => !Object.hasOwn(allActionNames, key))
  )) errors.push('speciesClipMap');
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


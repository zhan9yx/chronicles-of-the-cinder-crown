/**
 * @file src/dev/showcase/turn24/turn24MotionLibraryRules.js
 * Wave-7 motion library JSON loader, hydration listeners, anatomical trait
 * inference, clade/sub-clade gates, semantic slot deduplication, and ROM clamping.
 */

import { classifyMotionSpecies } from '../../../core/creature_motion/MotionClassification.js';
import {
  clamp,
  extractSubjectTokens,
  hasWordToken,
  normalizeToken,
} from './turn24CueSpecs.js';

const LEGACY_TO_CANONICAL_TEMPLATE = Object.freeze({
  idle: 'idle_alert',
  walk: 'walk_cycle',
  trot: 'trot_diagonal',
  run: 'run_sprint',
  gallop: 'gallop_bound',
  prowl: 'prowl_stalk',
  backstep: 'backstep_guard',
  takeoff: 'takeoff_thrust',
  land: 'land_flare',
  swim: 'swim_cruise',
  tail_burst_dart: 'swim_burst_dart',
  tantrum: 'tantrum_stomp_flail',
  preen: 'preen_wing_feather',
  dance: 'celebrate_camp_dance',
  celebrate_dance: 'celebrate_camp_dance',
  flee_panic: 'cower_scurry_flee',
  stotting_flee: 'stotting_flee_leap',
  graze: 'graze_head_low',
  graze_chew: 'graze_head_low',
  grazing_alert: 'grazing_alert_snap',
  ruminate: 'ruminate_cud_chew',
  ruminate_cud: 'ruminate_cud_chew',
  wing_mantle: 'draconic_wing_mantle',
  smoke_exhale: 'draconic_smoke_exhale',
  neck_coil_intimidate: 'draconic_neck_coil',
  roost_fold: 'roost_fold_dragon',
  tail_lash: 'tail_whip_sweep',
  sleep: 'curl_sleep_breath',
  curl_sleep: 'curl_sleep_breath',
  head_tuck_sleep: 'head_tuck_perch_sleep',
  dormant_slump: 'power_down_dormant',
  core_hum_idle: 'core_hum_pulse',
  bicker_quarrel: 'bicker_quarrel_point',
  pack_howl: 'pack_howl_sky',
  howl: 'pack_howl_sky',
  drink: 'drink_lap_water',
  shake_water: 'shake_water_burst',
  shake_coat: 'shake_water_burst',
  paw_lick_groom: 'groom_paw_lick',
  snout_root_soil: 'forage_snout_root',
  web_weave: 'web_weave_abdomen',
  sun_bask: 'sun_bask_sprawl',
  sun_bask_flat: 'sun_bask_sprawl',
  sit: 'sit_haunch_rest',
  crouch: 'crouch_ambush_low',
  hit_flinch: 'hit_flinch_recoil',
  death: 'stagger_death_collapse',
  seismic_slam: 'seismic_golem_slam',
  colossal_overhead_smash: 'overhead_heavy_smash',
  heroic_slash: 'slash_horizontal',
  nimble_stab: 'nimble_double_stab',
  tusk_gore: 'tusk_gore_upward',
  antler_gore: 'antler_clash_charge',
  bear_maul: 'bear_standing_maul',
  bone_rattle_idle: 'bone_rattle',
  boar_mud_wallow: 'mud_wallow_roll',
  spider_web_drop: 'web_weave_abdomen',
  spider_threat_rear: 'rear_fang_threat',
  dragonkin_flame_roar: 'draconic_breath_charge',
  wolf_snarl_stalk: 'prowl_stalk',
  werewolf_moon_howl: 'pack_howl_sky',
  bear_rear_roar: 'chest_beat_roar',
  treant_root_slam: 'root_tendril_slam',
  plant_tendril_snap: 'root_tendril_slam',
  harpy_shriek_gust: 'soar_hover_intimidate',
  leopard_stalk_pounce: 'feline_pounce_rake',
  blow_alarm_horn: 'horn_alarm_blow',
  warm_fire: 'fire_huddle_warm',
  celebrate_beat: 'celebrate_camp_dance',
  doze_nod: 'curl_sleep_breath',
  point_taunt: 'bicker_quarrel_point',
  slime_split_pulse: 'core_hum_pulse',
  elemental_core_surge: 'core_hum_pulse',
});

export const ACTION_GROUP_ORDER = Object.freeze(['locomotion', 'ecology', 'combat', 'reaction']);
export const ACTION_GROUP_LABELS_ZH = Object.freeze({
  locomotion: '基础步态',
  ecology: '生态习性',
  combat: '战斗招式',
  reaction: '反应与休眠',
});

export const SEMANTIC_SLOT_MAP = Object.freeze({
  // Locomotion slots
  idle: 'idle',
  idle_alert: 'idle',
  idle_heavy_breathe: 'idle',
  guard_stand: 'guard_stand',
  walk: 'walk',
  walk_cycle: 'walk',
  quadruped_walk: 'walk',
  humanoid_walk: 'walk',
  avian_stride_walk: 'walk',
  trot: 'trot',
  trot_diagonal: 'trot',
  quadruped_trot: 'trot',
  run: 'run',
  run_sprint: 'run',
  humanoid_run: 'run',
  gallop: 'gallop',
  gallop_bound: 'gallop',
  quadruped_gallop_transverse: 'gallop',
  quadruped_gallop_rotary: 'gallop',
  canter: 'gallop',
  prowl: 'prowl',
  prowl_stalk: 'prowl',
  wolf_snarl_stalk: 'prowl',
  backstep: 'backstep',
  backstep_guard: 'backstep',
  heavy_stomp_march: 'heavy_march',
  avian_hop_stride: 'hop_stride',
  lateral_scuttle: 'scuttle',
  scuttle: 'scuttle',
  serpentine_slither: 'slither',
  swim: 'swim',
  swim_cruise: 'swim',
  swim_burst_dart: 'swim_burst',
  tail_burst_dart: 'swim_burst',
  takeoff: 'takeoff',
  takeoff_thrust: 'takeoff',
  fly: 'fly_flap',
  fly_flap: 'fly_flap',
  fly_glide: 'fly_glide',
  land: 'land',
  land_flare: 'land',

  // Ecology slots
  graze: 'snout_forage',
  graze_head_low: 'snout_forage',
  graze_chew: 'snout_forage',
  snout_root_soil: 'snout_forage',
  forage_snout_root: 'snout_forage',
  grazing_alert: 'grazing_alert',
  grazing_alert_snap: 'grazing_alert',
  ruminate: 'ruminate',
  ruminate_cud: 'ruminate',
  ruminate_cud_chew: 'ruminate',
  drink: 'drink',
  drink_lap_water: 'drink',
  mud_wallow_roll: 'wallow_mud',
  boar_mud_wallow: 'wallow_mud',
  tusk_scrape: 'tusk_scrape',
  ear_flick_listen: 'ear_alert',
  freeze_alert: 'freeze_alert',
  upright_sniff_alert: 'sniff_alert',
  sniff_ground: 'sniff_alert',
  shake_coat: 'shake_coat',
  shake_water: 'shake_coat',
  shake_water_burst: 'shake_coat',
  preen: 'preen',
  preen_wing_feather: 'preen',
  ground_peck: 'ground_peck',
  rooster_crow: 'rooster_crow',
  wing_fan_display: 'wing_display',
  ruffle_feathers: 'ruffle_feathers',
  groom_paw_lick: 'groom',
  paw_lick_groom: 'groom',
  hiss_arch_back: 'hiss_arch_back',
  loaf_settle: 'loaf_settle',
  sunbeam_bask: 'sun_bask',
  sun_bask: 'sun_bask',
  sun_bask_flat: 'sun_bask',
  sun_bask_sprawl: 'sun_bask',
  sand_burrow_settle: 'burrow',
  web_weave: 'web_weave',
  web_weave_abdomen: 'web_weave',
  spider_web_drop: 'web_weave',
  rear_fang_threat: 'fang_threat',
  spider_threat_rear: 'fang_threat',
  pack_howl: 'howl',
  pack_howl_sky: 'howl',
  howl: 'howl',
  werewolf_moon_howl: 'howl',
  roar: 'roar',
  chest_beat_roar: 'roar',
  bipedal_stand_roar: 'roar',
  bear_rear_roar: 'roar',
  draconic_wing_mantle: 'wing_mantle',
  wing_mantle: 'wing_mantle',
  draconic_smoke_exhale: 'smoke_exhale',
  smoke_exhale: 'smoke_exhale',
  draconic_neck_coil: 'neck_coil',
  neck_coil_intimidate: 'neck_coil',
  soar_hover_intimidate: 'soar_intimidate',
  harpy_shriek_gust: 'soar_intimidate',
  core_hum_idle: 'core_pulse',
  core_hum_pulse: 'core_pulse',
  slime_split_pulse: 'core_pulse',
  elemental_core_surge: 'core_pulse',
  gel_breathe_pulse: 'gel_pulse',
  core_swirl_idle: 'core_swirl',
  gear_vent_steam: 'gear_vent',
  hydraulic_brace: 'hydraulic_brace',
  root_anchor_sway: 'root_sway',
  canopy_rustle: 'canopy_rustle',
  spore_shriek_pulse: 'spore_shriek',
  horn_alarm_blow: 'horn_alarm',
  blow_alarm_horn: 'horn_alarm',
  fire_huddle_warm: 'warm_fire',
  warm_fire: 'warm_fire',
  bicker_quarrel: 'quarrel',
  bicker_quarrel_point: 'quarrel',
  point_taunt: 'quarrel',
  loot_rummage: 'loot_rummage',
  cackle_taunt: 'cackle_taunt',
  cower_beg: 'cower_beg',
  celebrate_camp_dance: 'dance',
  dance: 'dance',
  celebrate_beat: 'dance',
  war_dance: 'war_dance',
  tantrum: 'tantrum',
  tantrum_stomp_flail: 'tantrum',
  bone_rattle: 'bone_rattle',
  bone_rattle_idle: 'bone_rattle',
  jaw_clatter: 'jaw_clatter',
  tail_swish: 'tail_swish',
  hoof_paw_ground: 'hoof_paw',
  play_bow: 'play_bow',
  snarl_warning: 'snarl',
  back_scratch_tree: 'back_scratch',
  salmon_scoop: 'salmon_scoop',
  throat_sac_croak: 'croak',
  fin_hover_idle: 'fin_hover',
  breach_roll: 'breach_roll',
  nibble_hold_food: 'nibble_food',

  // Combat slots
  attack: 'attack_primary',
  tusk_gore: 'gore_primary',
  tusk_gore_upward: 'gore_primary',
  attack_charge: 'charge_primary',
  bull_charge: 'charge_primary',
  antler_clash_charge: 'antler_charge',
  antler_gore: 'antler_charge',
  horn_headbutt: 'horn_charge',
  horn_sweep_charge: 'horn_charge',
  goatman_ram_butt: 'horn_charge',
  rear_kick: 'rear_kick',
  rear_double_kick: 'rear_kick',
  slash_horizontal: 'slash_primary',
  heroic_slash: 'slash_primary',
  overhead_heavy_smash: 'heavy_smash',
  colossal_overhead_smash: 'heavy_smash',
  seismic_golem_slam: 'seismic_slam',
  seismic_slam: 'seismic_slam',
  nimble_double_stab: 'stab_primary',
  nimble_stab: 'stab_primary',
  rigid_hack: 'hack_primary',
  canid_lunge_bite: 'lunge_bite',
  attack_bite: 'lunge_bite',
  jaw_snap_lunge: 'lunge_bite',
  feline_pounce_rake: 'pounce_rake',
  leopard_stalk_pounce: 'pounce_rake',
  attack_pounce: 'pounce_rake',
  bear_standing_maul: 'bear_maul',
  bear_maul: 'bear_maul',
  tail_whip_sweep: 'tail_whip',
  tail_lash: 'tail_whip',
  draconic_breath_charge: 'breath_attack',
  attack_breath: 'breath_attack',
  dragonkin_flame_roar: 'breath_attack',
  draconic_crush_stomp: 'stomp_attack',
  attack_stomp: 'stomp_attack',
  raptor_talon_dive: 'talon_dive',
  bat_swoop_dive: 'talon_dive',
  beak_peck_spur: 'beak_attack',
  tongue_snap_lunge: 'tongue_attack',
  pincer_clamp_snap: 'pincer_attack',
  venom_fang_strike: 'fang_attack',
  root_tendril_slam: 'tendril_slam',
  treant_root_slam: 'tendril_slam',
  plant_tendril_snap: 'tendril_slam',
  gel_wobble_slam: 'gel_slam',
  crouch_ambush_low: 'crouch_ambush',
  crouch: 'crouch_ambush',

  // Reaction & Rest slots
  hit_flinch: 'flinch',
  hit_flinch_recoil: 'flinch',
  stagger: 'stagger',
  death: 'death',
  stagger_death_collapse: 'death',
  sleep: 'sleep_rest',
  doze: 'sleep_rest',
  doze_nod: 'sleep_rest',
  standing_doze: 'sleep_rest',
  curl_sleep: 'sleep_rest',
  curl_sleep_breath: 'sleep_rest',
  head_tuck_sleep: 'sleep_rest',
  head_tuck_perch_sleep: 'sleep_rest',
  roost_fold: 'sleep_rest',
  roost_fold_dragon: 'sleep_rest',
  dormant_slump: 'sleep_rest',
  power_down_dormant: 'sleep_rest',
  sit_haunch_rest: 'sit_rest',
  flee_panic: 'flee',
  cower_scurry_flee: 'flee',
  stotting_flee: 'stotting_flee',
  stotting_flee_leap: 'stotting_flee',
  rat_burrow_scurry: 'flee',
});

const LOCOMOTION_GROUP_KEYS = new Set([
  'idle', 'idle_alert', 'idle_heavy_breathe', 'guard_stand',
  'walk', 'walk_cycle', 'quadruped_walk', 'humanoid_walk', 'avian_stride_walk',
  'trot', 'trot_diagonal', 'quadruped_trot',
  'run', 'run_sprint', 'humanoid_run',
  'gallop', 'gallop_bound', 'quadruped_gallop_transverse', 'quadruped_gallop_rotary', 'canter',
  'prowl', 'prowl_stalk', 'backstep', 'backstep_guard',
  'heavy_stomp_march', 'avian_hop_stride', 'lateral_scuttle', 'scuttle', 'serpentine_slither',
  'swim', 'swim_cruise', 'swim_burst_dart', 'tail_burst_dart',
  'takeoff', 'takeoff_thrust', 'fly', 'fly_flap', 'fly_glide', 'land', 'land_flare',
  'fin_hover_idle',
]);

const COMBAT_GROUP_KEYS = new Set([
  'attack', 'attack_charge', 'attack_bite', 'attack_claw_l', 'attack_claw_r',
  'attack_tail_sweep', 'attack_pounce', 'attack_wing_gust', 'attack_breath', 'attack_stomp',
  'attack_breach_slam', 'attack_thrust', 'attack_sweep', 'attack_cleave', 'attack_smash', 'attack_cast',
  'tusk_gore', 'tusk_gore_upward', 'bull_charge', 'antler_clash_charge', 'antler_gore',
  'horn_headbutt', 'horn_sweep_charge', 'horn_butt', 'goatman_ram_butt', 'rear_kick', 'rear_double_kick', 'hoof_kick',
  'slash_horizontal', 'heroic_slash', 'overhead_heavy_smash', 'colossal_overhead_smash', 'club_overhead',
  'seismic_golem_slam', 'seismic_slam', 'nimble_double_stab', 'nimble_stab', 'rigid_hack',
  'canid_lunge_bite', 'jaw_snap_lunge', 'feline_pounce_rake', 'leopard_stalk_pounce',
  'bear_standing_maul', 'bear_maul', 'tail_whip_sweep', 'tail_lash', 'tail_whip',
  'draconic_breath_charge', 'dragonkin_flame_roar', 'draconic_crush_stomp', 'raptor_talon_dive',
  'bat_swoop_dive', 'beak_peck_spur', 'tongue_snap_lunge', 'tongue_snap', 'pincer_clamp_snap',
  'venom_fang_strike', 'spider_fang_stab', 'root_tendril_slam', 'treant_root_slam', 'plant_tendril_snap',
  'gel_wobble_slam', 'slime_body_slam', 'shield_bash', 'crouch_ambush_low', 'boulder_heave', 'rock_toss',
  'shamble_lunge', 'griffin_sky_pounce', 'lizard_swim_ambush',
]);

const REACTION_GROUP_KEYS = new Set([
  'hit_flinch', 'hit_flinch_recoil', 'stagger', 'death', 'stagger_death_collapse',
  'sleep', 'doze', 'doze_nod', 'standing_doze', 'curl_sleep', 'curl_sleep_breath',
  'head_tuck_sleep', 'head_tuck_perch_sleep', 'roost_fold', 'roost_fold_dragon',
  'dormant_slump', 'power_down_dormant', 'sit_haunch_rest', 'lie_down',
  'flee_panic', 'cower_scurry_flee', 'stotting_flee', 'stotting_flee_leap',
  'rat_burrow_scurry', 'cower_rain', 'troll_regen_crouch',
]);

export function resolveSemanticSlot(actionKey) {
  const clean = normalizeToken(actionKey);
  const canon = resolveCanonicalTemplateId(clean);
  return SEMANTIC_SLOT_MAP[clean] || SEMANTIC_SLOT_MAP[canon] || canon || clean;
}

export function classifyActionGroup(actionKey, spec = null) {
  const clean = normalizeToken(actionKey);
  const canon = resolveCanonicalTemplateId(clean);
  if (REACTION_GROUP_KEYS.has(clean) || REACTION_GROUP_KEYS.has(canon)) return 'reaction';
  if (LOCOMOTION_GROUP_KEYS.has(clean) || LOCOMOTION_GROUP_KEYS.has(canon)) return 'locomotion';
  if (COMBAT_GROUP_KEYS.has(clean) || COMBAT_GROUP_KEYS.has(canon) || spec?.category === 'combat') return 'combat';
  return 'ecology';
}

const MOTION_LIBRARY_CLADE_SHORTHAND = Object.freeze({
  bird: 'poultry_waterfowl_songbird',
  avian: 'poultry_waterfowl_songbird',
  poultry: 'poultry_waterfowl_songbird',
  poultry_waterfowl: 'poultry_waterfowl_songbird',
  songbird: 'poultry_waterfowl_songbird',
  raptor: 'bird_raptor',
  boarfolk: 'horse_cattle_swine',
  boarfolk_pig: 'horse_cattle_swine',
  swine: 'horse_cattle_swine',
  horse_cattle: 'horse_cattle_swine',
  sheep_goat: 'horse_cattle_swine',
  quadruped_herbivore: 'deer_cervid',
  herbivore: 'deer_cervid',
  deer: 'deer_cervid',
  wolf: 'wolf_canid',
  dog: 'wolf_canid',
  canid: 'wolf_canid',
  cat: 'cat_felid',
  felid: 'cat_felid',
  bear: 'bear_ursid',
  slime: 'amorphous_slime_elemental',
  construct: 'construct_golem',
  golem: 'construct_golem',
  skeleton: 'skeleton_undead',
  undead: 'skeleton_undead',
  plant: 'botanical_treant_mandrake',
  botanical: 'botanical_treant_mandrake',
  aquatic: 'aquatic_swimmer',
  fish: 'aquatic_swimmer',
  spider: 'arachnid_insect',
  arachnid: 'arachnid_insect',
  crab: 'crustacean_crab',
  frog: 'amphibian_frog',
  lizardfolk: 'lizardfolk_reptile',
  turtle: 'chelonian_turtle',
  bat: 'chiroptera_bat',
  dragon: 'dragon',
  wyrm: 'draconic_wyrm_serpent',
  ogre: 'ogre_troll',
  troll: 'ogre_troll',
  goblin: 'goblin',
  human: 'humanoid',
  humanoid: 'humanoid',
});

export const MOTION_LIBRARY_STRICT_DIGNITY_TIERS = new Set([
  'ApexRegal',
  'StoicConstruct',
  'MindlessUndead',
]);

export const MOTION_LIBRARY_FLIGHT_TEMPLATES = new Set([
  'takeoff_thrust',
  'fly_flap',
  'fly_glide',
  'land_flare',
  'soar_hover_intimidate',
  'raptor_talon_dive',
  'takeoff',
  'fly',
  'land',
]);

// Graceful pure-data runtime store for `data/motion_library/**` (all 4 Wave-7 JSON files).
export let _motionLibraryRuntime = null;
let _libraryLoadPromise = null;
const _libraryListeners = new Set();

export function onMotionLibraryRulesLoaded(listener) {
  if (typeof listener !== 'function') return () => {};
  _libraryListeners.add(listener);
  if (_motionLibraryRuntime) {
    try {
      listener(getMotionLibraryState());
    } catch {
      // Ignore subscriber error
    }
  }
  return () => {
    _libraryListeners.delete(listener);
  };
}

function notifyMotionLibraryListeners() {
  const state = getMotionLibraryState();
  for (const fn of _libraryListeners) {
    try {
      fn(state);
    } catch {
      // Ignore subscriber error
    }
  }
}

function compilePatternList(patterns) {
  const out = [];
  if (!Array.isArray(patterns)) return out;
  for (let i = 0; i < patterns.length; i += 1) {
    try {
      out.push(new RegExp(String(patterns[i]), 'i'));
    } catch {
      // Ignore malformed pattern defensively
    }
  }
  return out;
}

function normalizeMotionLibrarySource(sourceRaw) {
  const s = String(sourceRaw || '').replace(/\\/g, '/').replace(/\/+$/, '');
  if (!s) return 'registered';
  if (s === './data/motion_library' || s === 'data/motion_library' || s.endsWith('/data/motion_library')) {
    return 'data/motion_library';
  }
  return s;
}

export function mapTemplateCategoryToShowcaseCategory(cat) {
  if (cat === 'combat_impact') return 'combat';
  if (cat === 'social_dignity') return 'social';
  return 'life';
}

export function registerMotionLibraryData(libraryData) {
  if (!libraryData || typeof libraryData !== 'object') {
    _motionLibraryRuntime = null;
    return {
      loaded: false,
      usingBuiltinFallback: true,
      source: 'builtin',
      cladeOverrides: 0,
      dignityRules: 0,
      templates: 0,
      clades: 0,
      archetypes: 0,
      romJoints: 0,
    };
  }

  // 1. Legacy & explicit clade overrides / forbidden lists
  const cladeById = new Map();
  const rawOverrides = libraryData.taxonomy?.cladeOverrides || libraryData.cladeOverrides;
  if (rawOverrides && typeof rawOverrides === 'object') {
    for (const [id, clade] of Object.entries(rawOverrides)) {
      if (typeof id === 'string' && typeof clade === 'string' && clade.length > 0) {
        cladeById.set(normalizeToken(id), normalizeToken(clade));
      }
    }
  }
  const forbiddenByClade = new Map();
  const rawDignity = libraryData.taxonomy?.forbiddenByClade || libraryData.forbiddenByClade;
  if (rawDignity && typeof rawDignity === 'object') {
    for (const [clade, arr] of Object.entries(rawDignity)) {
      if (Array.isArray(arr)) {
        forbiddenByClade.set(normalizeToken(clade), new Set(arr.map(normalizeToken)));
      }
    }
  }

  // 2. Wave-7 26-clade dignity matrix (`clade_dignity_matrix_26.json`)
  const cladeMatrixSource = libraryData.cladeDignityMatrix || libraryData.clades || libraryData.taxonomy;
  const rawCladesArr = Array.isArray(cladeMatrixSource)
    ? cladeMatrixSource
    : Array.isArray(cladeMatrixSource?.clades)
      ? cladeMatrixSource.clades
      : [];
  const cladeMap = new Map();
  const cladesSorted = [];
  for (let i = 0; i < rawCladesArr.length; i += 1) {
    const cl = rawCladesArr[i];
    if (!cl || typeof cl !== 'object' || !cl.id) continue;
    const id = normalizeToken(cl.id);
    const hardBanArr = Array.isArray(cl.hardBan) ? cl.hardBan.map(normalizeToken) : [];
    const whitelistArr = Array.isArray(cl.whitelist) ? cl.whitelist.map(normalizeToken) : [];
    const rec = {
      id,
      archetype: normalizeToken(cl.archetype || ''),
      intelligenceTier: String(cl.intelligenceTier || 'Instinct'),
      dignityTier: String(cl.dignityTier || 'WildPredator'),
      priority: Number.isFinite(cl.priority) ? Number(cl.priority) : 0,
      matchRegexes: compilePatternList(cl.matchPatterns),
      excludeRegexes: compilePatternList(cl.excludePatterns),
      whitelist: whitelistArr,
      whitelistSet: new Set(whitelistArr),
      hardBan: hardBanArr,
      hardBanSet: new Set(hardBanArr),
    };
    cladeMap.set(id, rec);
    cladesSorted.push(rec);
    if (!forbiddenByClade.has(id)) {
      forbiddenByClade.set(id, new Set(hardBanArr));
    } else {
      const existingSet = forbiddenByClade.get(id);
      for (const hb of hardBanArr) existingSet.add(hb);
    }
  }
  cladesSorted.sort((a, b) => b.priority - a.priority);

  // 3. Wave-7 72 motion templates (`motion_templates_72.json`) or legacy dict
  const rawTemplates = libraryData.templates;
  const templateMap = new Map();
  const templatesObj = {};
  let jointAliasTable = {};
  let bendSignContract = {};
  if (Array.isArray(rawTemplates)) {
    for (const tpl of rawTemplates) {
      if (tpl && typeof tpl === 'object' && tpl.id) {
        const tid = normalizeToken(tpl.id);
        templateMap.set(tid, tpl);
        templatesObj[tid] = tpl;
      }
    }
  } else if (rawTemplates && typeof rawTemplates === 'object') {
    if (Array.isArray(rawTemplates.templates)) {
      for (const tpl of rawTemplates.templates) {
        if (tpl && typeof tpl === 'object' && tpl.id) {
          const tid = normalizeToken(tpl.id);
          templateMap.set(tid, tpl);
          templatesObj[tid] = tpl;
        }
      }
    } else {
      for (const [k, v] of Object.entries(rawTemplates)) {
        if (v && typeof v === 'object') {
          const tid = normalizeToken(k);
          templateMap.set(tid, v);
          templatesObj[tid] = v;
        }
      }
    }
    if (rawTemplates.jointAliasTable && typeof rawTemplates.jointAliasTable === 'object') {
      jointAliasTable = { ...rawTemplates.jointAliasTable };
    }
    if (rawTemplates.bendSignContract && typeof rawTemplates.bendSignContract === 'object') {
      bendSignContract = { ...rawTemplates.bendSignContract };
    }
  }

  // 4. Wave-7 10 archetypes (`archetypes_10.json`)
  const rawArchetypes = libraryData.archetypes;
  const archetypeMap = new Map();
  const rawArchList = Array.isArray(rawArchetypes)
    ? rawArchetypes
    : Array.isArray(rawArchetypes?.archetypes)
      ? rawArchetypes.archetypes
      : [];
  for (const ar of rawArchList) {
    if (ar && typeof ar === 'object' && ar.id) {
      archetypeMap.set(normalizeToken(ar.id), ar);
    }
  }
  if (rawArchetypes?.conventions?.jointAliasTable && Object.keys(jointAliasTable).length === 0) {
    jointAliasTable = { ...rawArchetypes.conventions.jointAliasTable };
  }
  if (rawArchetypes?.conventions?.bendSignContract && Object.keys(bendSignContract).length === 0) {
    bendSignContract = { ...rawArchetypes.conventions.bendSignContract };
  }

  // 5. Wave-7 20 ROM joint constraints (`rom_constraints.json`)
  const rawRom = libraryData.romConstraints || libraryData.rom;
  const romJoints = {};
  const romOverrides = {};
  if (rawRom && typeof rawRom === 'object') {
    const srcJoints = rawRom.joints && typeof rawRom.joints === 'object' ? rawRom.joints : rawRom;
    for (const [jk, jv] of Object.entries(srcJoints)) {
      if (jv && typeof jv === 'object' && Array.isArray(jv.rx)) {
        romJoints[jk] = jv;
      }
    }
    if (rawRom.perArchetypeOverrides && typeof rawRom.perArchetypeOverrides === 'object') {
      for (const [ak, av] of Object.entries(rawRom.perArchetypeOverrides)) {
        if (av && typeof av === 'object') {
          romOverrides[normalizeToken(ak)] = av;
        }
      }
    }
    if (rawRom.jointAliasTable && Object.keys(jointAliasTable).length === 0) {
      jointAliasTable = { ...rawRom.jointAliasTable };
    }
    if (rawRom.bendSignContract && Object.keys(bendSignContract).length === 0) {
      bendSignContract = { ...rawRom.bendSignContract };
    }
  }

  const loaded =
    templateMap.size > 0 ||
    cladeMap.size > 0 ||
    archetypeMap.size > 0 ||
    Object.keys(romJoints).length > 0 ||
    cladeById.size > 0 ||
    forbiddenByClade.size > 0;

  if (!loaded) {
    _motionLibraryRuntime = null;
    return {
      loaded: false,
      usingBuiltinFallback: true,
      source: 'builtin',
      cladeOverrides: 0,
      dignityRules: 0,
      templates: 0,
      clades: 0,
      archetypes: 0,
      romJoints: 0,
    };
  }

  const rawTraitGates = cladeMatrixSource?.anatomicalTraitGates || libraryData.anatomicalTraitGates || {};
  const anatomicalTraitGates = new Map();
  if (rawTraitGates && typeof rawTraitGates === 'object') {
    for (const [k, v] of Object.entries(rawTraitGates)) {
      if (!v || typeof v !== 'object') continue;
      anatomicalTraitGates.set(normalizeToken(k), {
        requireAnyTraits: Array.isArray(v.requireAnyTraits) ? v.requireAnyTraits.map(normalizeToken) : [],
        forbidTraits: Array.isArray(v.forbidTraits) ? v.forbidTraits.map(normalizeToken) : [],
      });
    }
  }

  const rawSubClades = Array.isArray(cladeMatrixSource?.subCladeRules)
    ? cladeMatrixSource.subCladeRules
    : Array.isArray(libraryData.subCladeRules)
      ? libraryData.subCladeRules
      : [];
  const subCladeRules = [];
  for (const sr of rawSubClades) {
    if (!sr || typeof sr !== 'object' || !sr.id) continue;
    let matchRe = null;
    let excludeRe = null;
    try {
      if (sr.matchPattern) matchRe = new RegExp(String(sr.matchPattern), 'i');
      if (sr.excludePattern) excludeRe = new RegExp(String(sr.excludePattern), 'i');
    } catch {
      continue;
    }
    subCladeRules.push({
      id: normalizeToken(sr.id),
      parentClade: normalizeToken(sr.parentClade || ''),
      matchRe,
      excludeRe,
      dignityTierOverride: sr.dignityTierOverride ? String(sr.dignityTierOverride) : null,
      banSet: new Set(Array.isArray(sr.banActions) ? sr.banActions.map(normalizeToken) : []),
    });
  }

  _motionLibraryRuntime = {
    source: normalizeMotionLibrarySource(libraryData.source || 'registered'),
    cladeById,
    forbiddenByClade,
    cladeMap,
    cladesSorted,
    templates: templatesObj,
    templateMap,
    archetypeMap,
    romJoints,
    romOverrides,
    jointAliasTable,
    bendSignContract,
    anatomicalTraitGates,
    subCladeRules,
  };
  notifyMotionLibraryListeners();
  return getMotionLibraryState();
}

export function clearMotionLibraryData() {
  _motionLibraryRuntime = null;
  _libraryLoadPromise = null;
}

export function getMotionLibraryState() {
  if (!_motionLibraryRuntime) {
    return {
      loaded: false,
      usingBuiltinFallback: true,
      source: 'builtin',
      cladeOverrides: 0,
      dignityRules: 0,
      templates: 0,
      clades: 0,
      archetypes: 0,
      romJoints: 0,
    };
  }
  return {
    loaded: true,
    usingBuiltinFallback: false,
    source: _motionLibraryRuntime.source,
    cladeOverrides: _motionLibraryRuntime.cladeById.size,
    dignityRules: _motionLibraryRuntime.forbiddenByClade.size,
    templates: _motionLibraryRuntime.templateMap.size,
    clades: _motionLibraryRuntime.cladeMap.size,
    archetypes: _motionLibraryRuntime.archetypeMap.size,
    romJoints: Object.keys(_motionLibraryRuntime.romJoints).length,
  };
}

export function getMotionLibraryTemplates() {
  if (!_motionLibraryRuntime) return [];
  return Array.from(_motionLibraryRuntime.templateMap.keys());
}

export function getMotionLibraryTemplate(templateId) {
  if (!_motionLibraryRuntime) return null;
  return _motionLibraryRuntime.templateMap.get(normalizeToken(templateId)) || null;
}

export function resolveCanonicalTemplateId(actionKey) {
  const clean = normalizeToken(actionKey);
  if (_motionLibraryRuntime?.templateMap?.has(clean)) return clean;
  return LEGACY_TO_CANONICAL_TEMPLATE[clean] || clean;
}

const ANATOMY_CLADE_ROUTES = Object.freeze({
  proboscidean: ['horse_cattle', 'megafauna_proboscidean'],
  crustacean: ['spider', 'crustacean_crab'],
  arthropod: ['spider', 'arachnid_insect'],
  rodent_lagomorph: ['deer', 'rodent_lagomorph'],
  aquatic: ['aquatic', 'aquatic_swimmer'],
  amphibian: ['frog', 'amphibian_frog'],
});

export function readMotionSubject(subject) {
  const entry = subject?.entry ?? subject;
  const handle = subject?.handle ?? subject;
  const ids = typeof subject === 'string'
    ? [subject]
    : [entry?.id, handle?.assetId, entry?.speciesId, entry?.familyId].filter(Boolean);
  return { entry, handle, ids, taxonomy: entry?.speciesTaxonomy ?? handle?.speciesTaxonomy };
}

export function getAnatomyClades(subject) {
  const { ids, taxonomy } = readMotionSubject(subject);
  const words = ids.flatMap(id => String(id).toLowerCase().split(/[^a-z0-9]+/));
  if (words.includes('mandrake')) return ['plant', 'botanical_treant_mandrake'];
  if (words.includes('clockwork')) return ['construct', 'construct_golem'];
  const kind = classifyMotionSpecies(ids, taxonomy);
  if (kind === 'drake' && words.some(word => /^(skeleton|skeletal|undead)$/.test(word))) {
    return ['skeleton', 'skeleton_undead'];
  }
  return ANATOMY_CLADE_ROUTES[kind] ?? null;
}

export function inferSubjectAnatomicalTraits(subject) {
  const { tokenStr, words, archetype } = extractSubjectTokens(subject);
  const { entry, handle } = readMotionSubject(subject);
  const taxClade = normalizeToken(entry?.speciesTaxonomy?.clade || handle?.speciesTaxonomy?.clade || '');
  const traits = new Set();

  const boneNames = [];
  if (handle?.joints && typeof handle.joints === 'object') {
    if (handle.joints instanceof Map) {
      for (const k of handle.joints.keys()) boneNames.push(String(k).toLowerCase());
    } else {
      for (const k of Object.keys(handle.joints)) boneNames.push(String(k).toLowerCase());
    }
  }
  const hasWingBones =
    boneNames.some((n) => n.startsWith('wing_l')) &&
    boneNames.some((n) => n.startsWith('wing_r'));

  const isBipedFolk = hasWordToken(tokenStr, words, ['dragonkin', 'dragonborn', 'boarfolk', 'lizardfolk']);
  const isWinglessArachnid = hasWordToken(tokenStr, words, ['spider', 'tarantula', 'scorpion', 'crab', 'tick', 'mite', 'ant', 'antfolk', 'beetle']);
  const isWingedSpecies =
    !isBipedFolk &&
    !isWinglessArachnid &&
    (hasWingBones ||
      archetype === 'avian' ||
      archetype === 'avian_winged' ||
      archetype === 'winged_drake' ||
      archetype === 'draconic_winged_apex' ||
      hasWordToken(tokenStr, words, [
        'bird', 'eagle', 'hawk', 'falcon', 'owl', 'raven', 'crow', 'vulture', 'harpy', 'roc', 'griffin', 'gryphon',
        'chicken', 'rooster', 'hen', 'duck', 'goose', 'swan', 'sparrow', 'swallow', 'pigeon', 'dove', 'crane', 'egret',
        'bat', 'giantbat', 'dragon', 'wyvern', 'drake', 'icedrake', 'firedrake', 'taildrake', 'wasp', 'bee', 'honeybee',
        'moth', 'butterfly', 'dragonfly', 'cockatrice', 'pheasant',
      ]));
  if (isWingedSpecies) traits.add('has_wings');

  const isSwine =
    !hasWordToken(tokenStr, words, ['boarfolk', 'pigeon']) &&
    hasWordToken(tokenStr, words, ['boar', 'wildboar', 'pig', 'piglet', 'hog', 'swine', 'warthog', 'tusker']);
  if (isSwine) traits.add('snout_rooter');

  const isBear = taxClade === 'bear_ursid' || hasWordToken(tokenStr, words, ['bear', 'grizzly', 'owlbear', 'ursid', 'ursine', 'panda']);
  if (isBear) traits.add('bear_ursid');

  const isProboscidean =
    taxClade === 'megafauna_proboscidean' ||
    hasWordToken(tokenStr, words, ['elephant', 'mammoth', 'archmammoth', 'mastodon', 'oliphant', 'proboscidean', 'rhino', 'rhinoceros', 'hippo', 'hippopotamus']);
  if (isProboscidean) traits.add('proboscidean');

  const isEquine = hasWordToken(tokenStr, words, ['horse', 'steed', 'pony', 'warhorse', 'mare', 'stallion', 'donkey', 'mule', 'mustang']) && !hasWordToken(tokenStr, words, ['seahorse', 'centaur']);
  const isRuminant =
    !isSwine && !isBear && !isProboscidean && !isEquine && !isBipedFolk &&
    (taxClade === 'deer_cervid' ||
      hasWordToken(tokenStr, words, [
        'cow', 'cattle', 'ox', 'oxen', 'bull', 'buffalo', 'bison', 'yak', 'aurochs',
        'sheep', 'ram', 'bighorn', 'lamb', 'ewe', 'goat', 'ibex',
        'deer', 'stag', 'elk', 'moose', 'doe', 'fawn', 'sika', 'caribou', 'reindeer',
        'antelope', 'gazelle', 'camel', 'alpaca', 'llama',
      ]));
  if (isRuminant) traits.add('ruminant');

  if (!isSwine && !isEquine && hasWordToken(tokenStr, words, ['deer', 'stag', 'elk', 'moose', 'sika', 'caribou', 'reindeer', 'antelope', 'ram', 'bighorn', 'goat', 'ibex', 'goatman', 'bull', 'ox', 'yak', 'buffalo', 'bison', 'aurochs', 'minotaur'])) {
    traits.add('has_antlers');
    traits.add('has_horns');
  }
  if (!isSwine && !isEquine && hasWordToken(tokenStr, words, ['deer', 'stag', 'elk', 'doe', 'fawn', 'sika', 'antelope', 'gazelle', 'impala', 'hare', 'rabbit'])) {
    traits.add('stotting_prey');
  }
  if (!isBipedFolk && (taxClade === 'cat_felid' || hasWordToken(tokenStr, words, ['cat', 'catfolk', 'lion', 'tiger', 'panther', 'leopard', 'cougar', 'lynx', 'felid', 'sabertooth', 'sabretooth', 'kitten', 'cheetah', 'caracal']))) {
    traits.add('feline');
  }
  if (hasWordToken(tokenStr, words, ['goblin', 'hobgoblin', 'bugbear', 'kobold', 'gremlin', 'imp', 'orc'])) {
    traits.add('camp_social');
  }
  if (isBipedFolk || taxClade === 'humanoid' || hasWordToken(tokenStr, words, ['human', 'humanoid', 'elf', 'dwarf', 'tiefling', 'aasimar', 'halfling', 'gnome', 'vampire', 'bladekin', 'goliath', 'drow'])) {
    traits.add('humanoid');
  }
  return traits;
}

const BUILTIN_TRAIT_GATES = Object.freeze({
  fly_flap: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  fly_glide: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  takeoff_thrust: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  land_flare: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  soar_hover_intimidate: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  raptor_talon_dive: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  ruminate_cud_chew: { requireAnyTraits: ['ruminant'], forbidTraits: [] },
  ruminate_cud: { requireAnyTraits: ['ruminant'], forbidTraits: [] },
  antler_clash_charge: { requireAnyTraits: ['has_antlers', 'has_horns'], forbidTraits: [] },
  antler_gore: { requireAnyTraits: ['has_antlers', 'has_horns'], forbidTraits: [] },
  stotting_flee_leap: { requireAnyTraits: ['stotting_prey'], forbidTraits: [] },
  stotting_flee: { requireAnyTraits: ['stotting_prey'], forbidTraits: [] },
  forage_snout_root: { requireAnyTraits: ['snout_rooter'], forbidTraits: ['bear_ursid', 'proboscidean', 'humanoid'] },
  snout_root_soil: { requireAnyTraits: ['snout_rooter'], forbidTraits: ['bear_ursid', 'proboscidean', 'humanoid'] },
  rear_double_kick: { requireAnyTraits: [], forbidTraits: ['proboscidean'] },
  tusk_gore_upward: { requireAnyTraits: [], forbidTraits: ['proboscidean'] },
  hiss_arch_back: { requireAnyTraits: ['feline'], forbidTraits: [] },
  loot_rummage: { requireAnyTraits: ['camp_social'], forbidTraits: [] },
  celebrate_camp_dance: { requireAnyTraits: ['camp_social'], forbidTraits: [] },
});

function buildSubjectProbeString(subject) {
  return typeof subject === 'string'
    ? subject.trim()
    : [
        subject?.entry?.id,
        subject?.handle?.assetId,
        subject?.entry?.familyId,
        subject?.entry?.creatureMeta?.familyId,
        subject?.entry?.creatureMeta?.species,
        subject?.entry?.nameEn,
        subject?.id,
      ]
        .filter(Boolean)
        .join(' ');
}

export function resolveMatchingSubCladeRule(subject, mlClade = null) {
  if (!_motionLibraryRuntime?.subCladeRules?.length) return null;
  const probe = buildSubjectProbeString(subject);
  if (!probe) return null;
  for (const rule of _motionLibraryRuntime.subCladeRules) {
    if (mlClade && rule.parentClade && rule.parentClade !== mlClade.id) continue;
    if (rule.matchRe && !rule.matchRe.test(probe)) continue;
    if (rule.excludeRe && rule.excludeRe.test(probe)) continue;
    return rule;
  }
  return null;
}

export function passesAnatomicalTraitGate(subject, actionKey) {
  const raw = normalizeToken(actionKey);
  const canon = resolveCanonicalTemplateId(raw);
  const gateMap = _motionLibraryRuntime?.anatomicalTraitGates;
  const gate = gateMap?.get(raw) || gateMap?.get(canon) || BUILTIN_TRAIT_GATES[raw] || BUILTIN_TRAIT_GATES[canon];
  if (!gate) return true;
  const traits = inferSubjectAnatomicalTraits(subject);
  if (gate.forbidTraits?.length) {
    for (const ft of gate.forbidTraits) {
      if (traits.has(ft)) return false;
    }
  }
  if (gate.requireAnyTraits?.length) {
    let ok = false;
    for (const rt of gate.requireAnyTraits) {
      if (traits.has(rt)) { ok = true; break; }
    }
    if (!ok) return false;
  }
  return true;
}

export function resolveMotionLibraryClade(subject) {
  if (!_motionLibraryRuntime || _motionLibraryRuntime.cladesSorted.length === 0) return null;
  const rawStr = buildSubjectProbeString(subject);
  const { tokenStr, words, archetype } = extractSubjectTokens(subject);
  const direct = normalizeToken(rawStr);
  if (direct && _motionLibraryRuntime.cladeMap.has(direct)) {
    return _motionLibraryRuntime.cladeMap.get(direct);
  }
  if (hasWordToken(tokenStr, words, ['boarfolk', 'dragonkin', 'dragonborn'])) {
    const hum = _motionLibraryRuntime.cladeMap.get('humanoid');
    if (hum) return hum;
  }
  const anatomyClades = getAnatomyClades(subject);
  const anatomy = anatomyClades && _motionLibraryRuntime.cladeMap.get(anatomyClades[1]);
  if (anatomy && !anatomy.excludeRegexes.some(re => re.test(rawStr))) return anatomy;
  const probe = rawStr || tokenStr;
  if (probe) {
    for (let i = 0; i < _motionLibraryRuntime.cladesSorted.length; i += 1) {
      const cl = _motionLibraryRuntime.cladesSorted[i];
      if (!cl.matchRegexes.some((re) => re.test(probe))) continue;
      if (cl.excludeRegexes.some((re) => re.test(probe))) continue;
      return cl;
    }
  }
  if (direct && MOTION_LIBRARY_CLADE_SHORTHAND[direct]) {
    const mapped = _motionLibraryRuntime.cladeMap.get(MOTION_LIBRARY_CLADE_SHORTHAND[direct]);
    if (mapped) return mapped;
  }
  for (let i = 0; i < words.length; i += 1) {
    const mappedId = MOTION_LIBRARY_CLADE_SHORTHAND[words[i]];
    if (mappedId && _motionLibraryRuntime.cladeMap.has(mappedId)) {
      return _motionLibraryRuntime.cladeMap.get(mappedId);
    }
  }
  if (archetype) {
    if (archetype === 'avian' || archetype === 'avian_winged' || archetype === 'avian_percher_and_raptor') {
      return _motionLibraryRuntime.cladeMap.get('poultry_waterfowl_songbird') || null;
    }
    if (archetype === 'winged_drake' || archetype === 'draconic_winged_apex') {
      return _motionLibraryRuntime.cladeMap.get('dragon') || null;
    }
    if (archetype === 'slime_elemental' || archetype === 'floating_ethereal' || archetype === 'amorphous_slime') {
      return _motionLibraryRuntime.cladeMap.get('amorphous_slime_elemental') || null;
    }
    if (archetype === 'aquatic' || archetype === 'aquatic_fish' || archetype === 'aquatic_swimmer') {
      return _motionLibraryRuntime.cladeMap.get('aquatic_swimmer') || null;
    }
    if (archetype === 'arachnid' || archetype === 'crustacean_arachnid' || archetype === 'arachnid_multileg') {
      return _motionLibraryRuntime.cladeMap.get('arachnid_insect') || null;
    }
    if (archetype === 'quadruped' || archetype === 'digitigrade_predator') {
      return _motionLibraryRuntime.cladeMap.get('wolf_canid') || null;
    }
    if (archetype === 'ungulate_quadruped') {
      return _motionLibraryRuntime.cladeMap.get('deer_cervid') || null;
    }
  }
  return _motionLibraryRuntime.cladeMap.get('humanoid') || null;
}

export function isMotionLibraryActionAllowed(subject, actionKey) {
  const raw = normalizeToken(actionKey);
  const canon = resolveCanonicalTemplateId(raw);
  if (!passesAnatomicalTraitGate(subject, raw)) return false;
  const mlClade = resolveMotionLibraryClade(subject);
  if (!mlClade) return true;
  if (mlClade.hardBanSet.has(raw) || mlClade.hardBanSet.has(canon)) return false;
  const subRule = resolveMatchingSubCladeRule(subject, mlClade);
  if (subRule && (subRule.banSet.has(raw) || subRule.banSet.has(canon))) return false;
  if (_motionLibraryRuntime?.templateMap?.has(canon) && mlClade.whitelistSet.size > 0) {
    return mlClade.whitelistSet.has(canon);
  }
  return true;
}

function normalizeJointAliasKey(jointOrBone) {
  const raw = String(jointOrBone || '').trim();
  if (_motionLibraryRuntime?.jointAliasTable && Object.prototype.hasOwnProperty.call(_motionLibraryRuntime.jointAliasTable, raw)) {
    return raw;
  }
  const low = raw.toLowerCase();
  if (_motionLibraryRuntime?.jointAliasTable && Object.prototype.hasOwnProperty.call(_motionLibraryRuntime.jointAliasTable, low)) {
    return low;
  }
  const map = {
    chest: 'torso',
    beak_lower: 'jaw',
    ear_l: 'ear',
    ear_r: 'ear',
    arm_l_upper: 'arm_L',
    'upperarm.l': 'arm_L',
    arm_l: 'arm_L',
    arm_r_upper: 'arm_R',
    'upperarm.r': 'arm_R',
    arm_r: 'arm_R',
    arm_l_lower: 'forearm_L',
    'forearm.l': 'forearm_L',
    forearm_l: 'forearm_L',
    arm_r_lower: 'forearm_R',
    'forearm.r': 'forearm_R',
    forearm_r: 'forearm_R',
    leg_l_upper: 'leg_L',
    'thigh.l': 'leg_L',
    leg_l: 'leg_L',
    leg_r_upper: 'leg_R',
    'thigh.r': 'leg_R',
    leg_r: 'leg_R',
    leg_fl_upper: 'leg_FL',
    leg_fl: 'leg_FL',
    leg_fr_upper: 'leg_FR',
    leg_fr: 'leg_FR',
    leg_bl_upper: 'leg_BL',
    leg_bl: 'leg_BL',
    leg_br_upper: 'leg_BR',
    leg_br: 'leg_BR',
    leg_l_lower: 'knee_L',
    leg_fl_lower: 'knee_L',
    leg_bl_lower: 'knee_L',
    'shin.l': 'knee_L',
    knee_l: 'knee_L',
    leg_r_lower: 'knee_R',
    leg_fr_lower: 'knee_R',
    leg_br_lower: 'knee_R',
    'shin.r': 'knee_R',
    knee_r: 'knee_R',
    foot_l: 'foot_L',
    'foot.l': 'foot_L',
    foot_r: 'foot_R',
    'foot.r': 'foot_R',
    wing_l_shoulder: 'wing_L',
    wing_l: 'wing_L',
    wing_r_shoulder: 'wing_R',
    wing_r: 'wing_R',
    wing_l_inner: 'wing_elbow_L',
    wing_l_elbow: 'wing_elbow_L',
    wing_elbow_l: 'wing_elbow_L',
    wing_r_inner: 'wing_elbow_R',
    wing_r_elbow: 'wing_elbow_R',
    wing_elbow_r: 'wing_elbow_R',
    wing_l_wrist: 'wing_wrist_L',
    wing_l_outer: 'wing_wrist_L',
    wing_l_tip: 'wing_wrist_L',
    wing_wrist_l: 'wing_wrist_L',
    wing_r_wrist: 'wing_wrist_R',
    wing_r_outer: 'wing_wrist_R',
    wing_r_tip: 'wing_wrist_R',
    wing_wrist_r: 'wing_wrist_R',
    pincer_l: 'pincer_L',
    pincer_r: 'pincer_R',
    fin_l: 'fin_L',
    fin_r: 'fin_R',
  };
  if (map[low]) return map[low];
  if (low.startsWith('neck')) return 'neck';
  if (low.startsWith('spine') || low.startsWith('segment_')) return 'spine';
  if (low.startsWith('tail')) return 'tail_0';
  if (low.startsWith('tentacle')) return 'tentacle_0';
  return raw;
}

export function resolveArchetypeBendSign(archetypeId, jointName = '') {
  const aid = normalizeToken(archetypeId || '');
  const ar = _motionLibraryRuntime?.archetypeMap?.get(aid);
  if (ar) {
    if (Number.isFinite(ar.bendSign)) return ar.bendSign >= 0 ? 1 : -1;
    if (ar.bendSignByPair && typeof ar.bendSignByPair === 'object') {
      const jl = String(jointName || '').toLowerCase();
      if ((jl.includes('fl') || jl.includes('fr') || jl.includes('fore')) && Number.isFinite(ar.bendSignByPair.fore)) {
        return ar.bendSignByPair.fore >= 0 ? 1 : -1;
      }
      if (Number.isFinite(ar.bendSignByPair.hind)) {
        return ar.bendSignByPair.hind >= 0 ? 1 : -1;
      }
    }
  }
  if (aid === 'avian_percher_and_raptor' || aid === 'digitigrade_predator') return -1;
  return 1;
}

function resolveRomLimit(jointOrBone, archetypeId = '', bendSignOverride = 0) {
  if (!_motionLibraryRuntime || !_motionLibraryRuntime.romJoints) return null;
  const aliasKey = normalizeJointAliasKey(jointOrBone);
  const aliasInfo = _motionLibraryRuntime.jointAliasTable?.[aliasKey] || null;
  let romKey = aliasInfo?.romKey || (_motionLibraryRuntime.romJoints[aliasKey] ? aliasKey : '');
  if (!romKey || romKey === 'core') return null;
  const side = String(aliasInfo?.side || 'C').toUpperCase();
  const aid = normalizeToken(archetypeId || '');
  if (aliasInfo?.digitigradeRomKey) {
    const bsign = Math.abs(bendSignOverride) >= 0.5 ? bendSignOverride : resolveArchetypeBendSign(aid, jointOrBone);
    if (bsign < 0) romKey = aliasInfo.digitigradeRomKey;
  }
  const baseLim = _motionLibraryRuntime.romJoints[romKey];
  if (!baseLim) return null;
  const ovLim = aid && _motionLibraryRuntime.romOverrides?.[aid]?.[romKey];
  const merged = ovLim ? { ...baseLim, ...ovLim } : { ...baseLim };
  if (ovLim && !Object.prototype.hasOwnProperty.call(ovLim, 'bend')) {
    delete merged.bend;
  }
  return { ...merged, _romKey: romKey, _side: side };
}

export function clampMotionLibraryJointDeg(
  jointOrBone,
  rxDeg,
  ryDeg,
  rzDeg,
  { archetypeId = '', isFlight = false, bendSign = 0 } = {}
) {
  const lim = resolveRomLimit(jointOrBone, archetypeId, bendSign);
  if (!lim) return { rx: rxDeg, ry: ryDeg, rz: rzDeg };
  let rx = rxDeg;
  let ry = ryDeg;
  let rz = rzDeg;
  if (Array.isArray(lim.rx) && lim.rx.length >= 2) rx = clamp(rx, lim.rx[0], lim.rx[1]);
  if (Array.isArray(lim.ry) && lim.ry.length >= 2) ry = clamp(ry, lim.ry[0], lim.ry[1]);

  let rzRange = null;
  if (lim._romKey === 'wing_wrist_outer') {
    rzRange = isFlight ? lim.rz_flight : lim.rz_idle;
  }
  if (!rzRange) {
    if (lim._side === 'L' && Array.isArray(lim.rz_L)) rzRange = lim.rz_L;
    else if (lim._side === 'R' && Array.isArray(lim.rz_R)) rzRange = lim.rz_R;
    else if (Array.isArray(lim.rz)) rzRange = lim.rz;
  }
  if (Array.isArray(rzRange) && rzRange.length >= 2) rz = clamp(rz, rzRange[0], rzRange[1]);

  if (lim.unidirectionalLock === 'positive_only') {
    if (lim._romKey === 'wing_elbow') rz = Math.max(0, rz);
    else rx = Math.max(0, rx);
  } else if (lim.unidirectionalLock === 'negative_only') {
    if (lim._romKey === 'wing_elbow') rz = Math.min(0, rz);
    else rx = Math.min(0, rx);
  }

  if (Number.isFinite(lim.bend) && lim.bend > 0 && lim.bend < 90) {
    const mag = Math.hypot(rx, ry);
    if (mag > lim.bend) {
      const sc = lim.bend / mag;
      rx *= sc;
      ry *= sc;
    }
  }
  return { rx, ry, rz };
}

export function checkMotionLibraryRomViolations(
  jointEulersDeg,
  { archetypeId = '', isFlight = false, bendSign = 0, toleranceDeg = 0.05 } = {}
) {
  const violations = [];
  if (!jointEulersDeg || typeof jointEulersDeg !== 'object') return violations;
  for (const [jName, ang] of Object.entries(jointEulersDeg)) {
    if (!ang || typeof ang !== 'object') continue;
    const clamped = clampMotionLibraryJointDeg(jName, ang.rx || 0, ang.ry || 0, ang.rz || 0, {
      archetypeId,
      isFlight,
      bendSign,
    });
    if (
      Math.abs((ang.rx || 0) - clamped.rx) > toleranceDeg ||
      Math.abs((ang.ry || 0) - clamped.ry) > toleranceDeg ||
      Math.abs((ang.rz || 0) - clamped.rz) > toleranceDeg
    ) {
      violations.push({ joint: jName, actualDeg: ang, clampedDeg: clamped, archetypeId });
    }
  }
  return violations;
}

function sampleKeyframeChannel(keyframes, u) {
  if (!Array.isArray(keyframes) || keyframes.length === 0) return 0;
  if (keyframes.length === 1 || u <= keyframes[0][0]) return Number(keyframes[0][1]) || 0;
  const last = keyframes[keyframes.length - 1];
  if (u >= last[0]) return Number(last[1]) || 0;
  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const p0 = keyframes[i];
    const p1 = keyframes[i + 1];
    if (u >= p0[0] && u <= p1[0]) {
      const span = p1[0] - p0[0];
      if (span <= 1e-6) return Number(p1[1]) || 0;
      const alpha = (u - p0[0]) / span;
      return p0[1] + (p1[1] - p0[1]) * alpha;
    }
  }
  return Number(last[1]) || 0;
}

export function evaluateMotionLibraryTemplate(
  templateId,
  timeSec = 0,
  { archetypeId = '', bendSign = 0, intensity = 1.0, normalizedU = null } = {}
) {
  const tpl = getMotionLibraryTemplate(templateId);
  if (!tpl || !tpl.channels || typeof tpl.channels !== 'object') return null;
  const tid = normalizeToken(tpl.id || templateId);
  const dur = Math.max(0.1, Number(tpl.durationSec) || 1.2);
  const u =
    Number.isFinite(normalizedU)
      ? clamp(normalizedU, 0, 1)
      : tpl.loop !== false
        ? (((timeSec / dur) % 1) + 1) % 1
        : clamp(timeSec / dur, 0, 1);
  const inten = clamp(Number.isFinite(intensity) ? intensity : 1.0, 0.05, 1.5);
  const aid = normalizeToken(archetypeId || (Array.isArray(tpl.archetypes) ? tpl.archetypes[0] : '') || 'agile_biped');
  const isFlight = MOTION_LIBRARY_FLIGHT_TEMPLATES.has(tid);
  const deg2rad = Math.PI / 180;

  const jointEulersDeg = {};
  const jointEulersRad = {};
  const jointTranslations = {};
  const jointScales = {};

  for (const [jName, ch] of Object.entries(tpl.channels)) {
    if (!ch || typeof ch !== 'object') continue;
    let rx = ch.rx ? sampleKeyframeChannel(ch.rx, u) * inten : 0;
    const ry = ch.ry ? sampleKeyframeChannel(ch.ry, u) * inten : 0;
    const rz = ch.rz ? sampleKeyframeChannel(ch.rz, u) * inten : 0;
    let bsign = bendSign;
    if (jName === 'knee_L' || jName === 'knee_R') {
      if (Math.abs(bsign) < 0.5) bsign = resolveArchetypeBendSign(aid, jName);
      rx = bsign * Math.abs(rx);
    }
    const clamped = clampMotionLibraryJointDeg(jName, rx, ry, rz, {
      archetypeId: aid,
      isFlight,
      bendSign: bsign,
    });
    jointEulersDeg[jName] = clamped;
    jointEulersRad[jName] = {
      rx: clamped.rx * deg2rad,
      ry: clamped.ry * deg2rad,
      rz: clamped.rz * deg2rad,
    };
    if (ch.tx || ch.ty || ch.tz) {
      jointTranslations[jName] = {
        tx: ch.tx ? sampleKeyframeChannel(ch.tx, u) * inten : 0,
        ty: ch.ty ? sampleKeyframeChannel(ch.ty, u) * inten : 0,
        tz: ch.tz ? sampleKeyframeChannel(ch.tz, u) * inten : 0,
      };
    }
    if (ch.sx || ch.sy || ch.sz) {
      jointScales[jName] = {
        sx: ch.sx ? sampleKeyframeChannel(ch.sx, u) : 1,
        sy: ch.sy ? sampleKeyframeChannel(ch.sy, u) : 1,
        sz: ch.sz ? sampleKeyframeChannel(ch.sz, u) : 1,
      };
    }
  }

  const romViolations = checkMotionLibraryRomViolations(jointEulersDeg, {
    archetypeId: aid,
    isFlight,
    bendSign,
  });

  return {
    templateId: tid,
    u,
    durationSec: dur,
    loop: tpl.loop !== false,
    archetypeId: aid,
    jointEulersDeg,
    jointEulersRad,
    jointTranslations,
    jointScales,
    romViolations,
  };
}

/**
 * Loads pure-data `data/motion_library/{archetypes_10,clade_dignity_matrix_26,motion_templates_72,rom_constraints}.json`
 * (with secondary legacy filename fallback only if primary files are absent).
 * Works safely in both browser (`fetch` on Vite/GitHub Pages) and Node (`fs.readFileSync`).
 */
export async function loadMotionLibraryRules(basePath = './data/motion_library') {
  const cleanBase = String(basePath || './data/motion_library').replace(/\/+$/, '');
  const isDefaultBase = cleanBase === './data/motion_library' || cleanBase === 'data/motion_library';
  if (isDefaultBase && _motionLibraryRuntime && _motionLibraryRuntime.source === 'data/motion_library') {
    return getMotionLibraryState();
  }
  if (isDefaultBase && _libraryLoadPromise) {
    return _libraryLoadPromise;
  }
  const isNode = typeof process !== 'undefined' && Boolean(process.versions?.node) && !/^https?:\/\//.test(cleanBase);

  const run = async () => {
    let fsMod = null;
    let pathMod = null;
    if (isNode) {
      [fsMod, pathMod] = await Promise.all([import('node:fs'), import('node:path')]);
    }

    const tryReadJson = async (relName) => {
      if (isNode && fsMod && pathMod) {
        const candidateBases = isDefaultBase ? [cleanBase, 'public/data/motion_library'] : [cleanBase];
        for (let i = 0; i < candidateBases.length; i += 1) {
          try {
            const full = pathMod.resolve(candidateBases[i], relName);
            if (!fsMod.existsSync(full)) continue;
            const text = fsMod.readFileSync(full, 'utf8');
            return JSON.parse(text);
          } catch {
            // Try next candidate
          }
        }
        return null;
      }
      if (typeof fetch === 'function') {
        try {
          const res = await fetch(`${cleanBase}/${relName}`);
          if (!res.ok) return null;
          return await res.json();
        } catch {
          return null;
        }
      }
      return null;
    };

    let [archetypes, cladeDignityMatrix, templates, romConstraints] = await Promise.all([
      tryReadJson('archetypes_10.json'),
      tryReadJson('clade_dignity_matrix_26.json'),
      tryReadJson('motion_templates_72.json'),
      tryReadJson('rom_constraints.json'),
    ]);

    if (!archetypes && !cladeDignityMatrix && !templates && !romConstraints) {
      const [legacyTax, legacyTpl, legacyRom, legacyArch] = await Promise.all([
        tryReadJson('taxonomy_4d.json'),
        tryReadJson('templates_72.json'),
        tryReadJson('rom_limits.json'),
        tryReadJson('archetypes.json'),
      ]);
      if (!legacyTax && !legacyTpl && !legacyRom && !legacyArch) {
        return {
          loaded: false,
          usingBuiltinFallback: true,
          source: 'builtin',
          cladeOverrides: 0,
          dignityRules: 0,
          templates: 0,
          clades: 0,
          archetypes: 0,
          romJoints: 0,
        };
      }
      cladeDignityMatrix = legacyTax || {};
      templates = legacyTpl || {};
      romConstraints = legacyRom || {};
      archetypes = legacyArch || {};
    }

    return registerMotionLibraryData({
      source: cleanBase,
      archetypes: archetypes || {},
      cladeDignityMatrix: cladeDignityMatrix || {},
      taxonomy: cladeDignityMatrix || {},
      templates: templates || {},
      romConstraints: romConstraints || {},
    });
  };

  if (isDefaultBase) {
    _libraryLoadPromise = run().finally(() => {
      if (!_motionLibraryRuntime) _libraryLoadPromise = null;
    });
    return _libraryLoadPromise;
  }
  return run();
}

// Auto-load the 4 Wave-7 JSON files in browser Showcase (Vite / GitHub Pages) without mutating Node test cold-start.
if (typeof window !== 'undefined' && typeof fetch === 'function') {
  void loadMotionLibraryRules('./data/motion_library');
}


/**
 * @file src/core/creature_motion/CreatureVocabulary.js
 * Pure-data, frozen action vocabulary and capability negotiation module for
 * creatures. Keeps the 31 legacy CreatureActions keys and 5 core slots intact,
 * adds 6 conditional actions, 6 motion variants, 43 emergent primitives, and
 * proof-gated legacy wrapper aliases, with zero reverse driver imports.
 */

import {
  ARCHETYPE_ACTION_CATALOG,
  BOTW_CAMP_CLIPS,
  EXPANSION_SPECIES_CLIPS,
  EXTENDED_CREATURE_CLIPS,
  SPECIES_AUTHENTIC_CLIPS,
  actionAliases,
  actionNames,
  allActionNames,
  botwCampActionNames,
  expansionActionNames,
  extendedActionNames,
  getArchetypeActionCatalog,
  getExtendedCreatureClip,
  isBotwCampClip,
  isExpansionSpeciesClip,
  isExtendedCreatureClip,
  isSpeciesAuthenticClip,
  resolveActionPose,
} from './CreatureActions.js';
import { variantNames } from './MotionVariants.js';
import { resolveCanonicalAssetId } from '../../content/packs/AssetIdAliases.js';

const freeze = Object.freeze;
const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const EMPTY_ARRAY = freeze([]);
const EMPTY_OBJECT = freeze({});
const EMPTY_SET = new Set();
const SET_PROTOTYPE_VALUES = Set.prototype.values;
const MAP_PROTOTYPE_ENTRIES = Map.prototype.entries;
const MAX_ALIAS_DEPTH = 8;
const MAX_PARENT_DEPTH = 128;
const ACTION_ID_RE = /^[a-z][a-z0-9_]*$/;
const APPENDAGE_BONE_RE = /^(antenna|pincer|chela|scythe|barbel|tentacle|fin|flipper|claw)(_|$)/;
const LEFT_TAG_RE = /_(?:L|FL|BL)(?:_|$)/i;
const RIGHT_TAG_RE = /_(?:R|FR|BR)(?:_|$)/i;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const compareStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const EMPTY_APPENDAGE_RESULT = freeze({
  ok: false,
  reason: 'missing_chain',
  source: 'none',
  chains: EMPTY_ARRAY,
  intactChains: EMPTY_ARRAY,
  brokenChains: EMPTY_ARRAY,
  bones: EMPTY_ARRAY,
  intactBones: EMPTY_ARRAY,
  brokenBones: EMPTY_ARRAY,
  gaps: EMPTY_ARRAY,
});
const APPENDAGE_BROKEN_CHAIN_REASONS = new Set([
  'broken_chain',
  'parent_cycle',
  'missing_parent',
  'coverage_mismatch',
  'side_mismatch',
  'duplicate_bone',
  'empty_bone',
  'invalid_chain',
]);

const LEGACY_SLOTS = freeze(['idle', 'walk', 'run', 'attack', 'special']);
const PHASES = freeze(['enter', 'hold', 'exit']);
const PHASE_SET = new Set(PHASES);

const CHANNELS = freeze([
  'head',
  'neck',
  'jaw',
  'ears',
  'arm_L',
  'arm_R',
  'torso',
  'spine',
  'legs',
  'wings',
  'tail',
  'core',
  'appendages',
  'shell',
]);
const CHANNEL_SET = new Set(CHANNELS);
const CHANNEL_ORDER = new Map(CHANNELS.map((name, idx) => [name, idx]));

const LAYERS = freeze({
  death: 100,
  hit_react: 90,
  combat: 70,
  contact: 60,
  locomotion: 50,
  social: 40,
  perception: 30,
  base: 10,
});

const SOLVERS = freeze({
  base: 'base',
  fitted_motion: 'fitted_motion',
  posture_cycle: 'posture_cycle',
  driver_idle: 'driver_idle',
  hearing: 'hearing',
  hand_action: 'hand_action',
  social: 'social',
  habit: 'habit',
  equipment: 'equipment',
  legacy_wrapper: 'legacy_wrapper',
});

const HEARING_HABITS = freeze(['deer', 'hound', 'cat', 'hare']);
const HEARING_HABIT_SET = new Set(HEARING_HABITS);

const HAND_ACTION_CLIPS = freeze({
  sword: freeze(['attack_sweep', 'attack_thrust', 'attack_cleave']),
  spear: freeze(['attack_thrust']),
  hammer: freeze(['attack_smash']),
  staff: freeze(['attack_cast', 'attack_sweep']),
});

const ARCHETYPE_ALIASES = freeze({
  winged_drake: 'avian_winged',
  avian: 'avian_winged',
  serpentine_aquatic: 'aquatic',
  arachnid: 'crustacean_arachnid',
  slime_elemental: 'floating_ethereal',
});

// Explicit calibration reference map for muzzle-like anchors.
// Deliberately excludes saddle -> seat so mounts are never confused with seats.
const ANCHOR_ALIASES = freeze({
  snout: 'muzzle',
  snout_tip: 'muzzle',
  muzzle_tip: 'muzzle',
  nose_tip: 'muzzle',
  beak_tip: 'muzzle',
  mouth: 'muzzle',
  mouth_origin: 'muzzle',
  mouth_front: 'muzzle',
  spore_mouth: 'muzzle',
});

const LABELS = freeze({
  ...actionNames,
  ...variantNames,
  // 6 conditional actions
  trot: '快步',
  gallop: '疾驰',
  crouch: '蹲伏',
  sit: '坐下',
  lie_down: '躺下',
  preen: '理羽',
  // 14 social / perception / watch primitives (L)
  look: '注视',
  scan: '环视',
  listen: '倾听',
  sniff: '嗅闻',
  speak: '交谈',
  nod: '点头',
  offer: '递出',
  claim: '护持',
  yield: '退让',
  signal: '示意',
  horn: '吹号',
  check: '检修',
  parley: '亮掌',
  glance: '回望',
  // 27 habit / forage / rest / group / special primitives (M)
  sip: '啜饮',
  chew: '咀嚼',
  ruminate: '反刍',
  peck: '啄食',
  root: '拱探',
  wake: '苏醒',
  settle: '伏落',
  bask: '展体',
  groom: '理毛',
  scratch: '蹭抓',
  startle: '受惊',
  relax: '放松',
  brace: '护挡',
  huddle: '聚拢',
  pull: '负重',
  unload: '卸载',
  refuse: '拒行',
  nest: '伏巢',
  hop: '跃跳',
  dig: '刨掘',
  shed: '蜕壳',
  weave: '织网',
  hang: '倒悬',
  fan: '展翅',
  coil: '盘曲',
  drift: '浮动',
  turn: '转向',
  // 2 equipment primitives (N)
  draw_bow: '拉弓',
  guard_shield: '举盾',
  // 7 legacy wrapper keys (proof-gated)
  dash: '疾冲',
  curl: '蜷缩',
  pulse: '弹跳',
  headbutt: '顶撞',
  stand: '直立',
  charge: '猛冲',
  rest: '小憩',
  // 3 legacy special-slot display labels
  fly: '飞行',
  scuttle: '疾行',
  roll: '滚动',
});

function makeTiming(enter, hold, exit) {
  const duration = Number((enter + hold + exit).toFixed(6));
  return freeze({ enter, hold, exit, duration });
}

function makeEntry(spec) {
  const {
    key,
    category,
    group = category,
    solver,
    baseClip = key,
    layer,
    priority,
    mode = 'loop',
    timing,
    channels = EMPTY_ARRAY,
    optionalChannels = EMPTY_ARRAY,
    environments = freeze(['any']),
    archetypes = null,
    presets = null,
    allChains = EMPTY_ARRAY,
    anyChains = EMPTY_ARRAY,
    anySecondaryChains = EMPTY_ARRAY,
    anyAnchors = EMPTY_ARRAY,
    anySockets = EMPTY_ARRAY,
    equipment = null,
    authorizedSkills = EMPTY_ARRAY,
    requiresHearing = false,
    requiresHandAction = false,
    context = EMPTY_ARRAY,
    fallbacks = EMPTY_ARRAY,
    preserveLocomotionBase = false,
    consumesHand = false,
    requiresBothHandsFree = false,
    requiresLeftHandFree = false,
    allowedHandItem = null,
  } = spec;

  return freeze({
    key,
    label: LABELS[key] ?? key,
    category,
    group,
    solver,
    baseClip,
    layer,
    priority,
    mode,
    timing: makeTiming(timing[0], timing[1], timing[2]),
    channels: freeze([...channels]),
    optionalChannels: freeze([...optionalChannels]),
    environments: freeze([...environments]),
    archetypes: archetypes ? freeze([...archetypes]) : null,
    presets: presets ? freeze([...presets]) : null,
    allChains: freeze([...allChains]),
    anyChains: freeze([...anyChains]),
    anySecondaryChains: freeze([...anySecondaryChains]),
    anyAnchors: freeze([...anyAnchors]),
    anySockets: freeze([...anySockets]),
    equipment,
    authorizedSkills: freeze([...authorizedSkills]),
    requiresHearing,
    requiresHandAction,
    context: freeze([...context]),
    fallbacks: freeze([...fallbacks]),
    preserveLocomotionBase,
    consumesHand,
    requiresBothHandsFree,
    requiresLeftHandFree,
    allowedHandItem,
  });
}

function buildTable(list) {
  const out = {};
  for (const spec of list) {
    const entry = makeEntry(spec);
    if (hasOwn(out, entry.key)) throw new Error(`Duplicate vocabulary entry: ${entry.key}`);
    out[entry.key] = entry;
  }
  return freeze(out);
}

const ENV_ANY = ['any'];
const ENV_LAND = ['land'];
const ENV_WATER = ['water'];
const ENV_AIR = ['air'];
const ENV_GROUNDED = ['land', 'surface'];
const ENV_RESTING = ['land', 'perch', 'surface'];

const BASE_ENTRIES = buildTable([
  { key: 'idle', category: 'base', group: 'core_slot', solver: 'base', layer: 'base', priority: 10, mode: 'loop', timing: [0, 2.0, 0], channels: ['torso'], optionalChannels: ['head', 'neck'], environments: ENV_ANY, fallbacks: [] },
  { key: 'walk', category: 'base', group: 'core_slot', solver: 'base', layer: 'locomotion', priority: 50, mode: 'loop', timing: [0.1, 1.0, 0.1], channels: ['legs', 'torso'], optionalChannels: ['head', 'tail'], environments: ENV_GROUNDED, fallbacks: ['idle'] },
  { key: 'run', category: 'base', group: 'core_slot', solver: 'base', layer: 'locomotion', priority: 52, mode: 'loop', timing: [0.1, 0.65, 0.1], channels: ['legs', 'torso'], optionalChannels: ['head', 'tail', 'spine'], environments: ENV_GROUNDED, fallbacks: ['walk', 'idle'] },
  { key: 'attack', category: 'base', group: 'core_slot', solver: 'base', layer: 'combat', priority: 70, mode: 'once', timing: [0.4, 0.19, 0.48], channels: ['torso'], optionalChannels: ['head', 'jaw', 'arm_R'], environments: ENV_ANY, fallbacks: ['idle'] },
  { key: 'special', category: 'base', group: 'core_slot', solver: 'base', layer: 'base', priority: 20, mode: 'once', timing: [0.2, 0.6, 0.2], channels: ['torso'], optionalChannels: ['head'], environments: ENV_ANY, fallbacks: ['idle'] },
  { key: 'prowl', category: 'base', group: 'approach', solver: 'base', layer: 'locomotion', priority: 51, mode: 'loop', timing: [0.15, 1.1, 0.15], channels: ['legs', 'torso'], optionalChannels: ['head', 'neck', 'tail'], environments: ENV_GROUNDED, fallbacks: ['walk', 'idle'] },
  { key: 'backstep', category: 'base', group: 'approach', solver: 'base', layer: 'locomotion', priority: 51, mode: 'loop', timing: [0.1, 0.7, 0.1], channels: ['legs', 'torso'], optionalChannels: ['head'], environments: ENV_GROUNDED, fallbacks: ['walk', 'idle'] },
  { key: 'swim', category: 'base', group: 'aquatic', solver: 'base', layer: 'locomotion', priority: 50, mode: 'loop', timing: [0.15, 1.1, 0.15], channels: ['torso'], optionalChannels: ['spine', 'tail', 'appendages'], environments: ENV_WATER, fallbacks: ['idle'] },
  { key: 'dive', category: 'base', group: 'aquatic', solver: 'base', layer: 'locomotion', priority: 53, mode: 'once', timing: [0.2, 0.7, 0.2], channels: ['torso'], optionalChannels: ['spine', 'tail'], environments: ENV_WATER, fallbacks: ['swim', 'idle'] },
  { key: 'surface', category: 'base', group: 'aquatic', solver: 'base', layer: 'locomotion', priority: 53, mode: 'once', timing: [0.2, 0.7, 0.2], channels: ['torso'], optionalChannels: ['spine', 'tail'], environments: ENV_WATER, fallbacks: ['swim', 'idle'] },
  { key: 'bank', category: 'base', group: 'aquatic', solver: 'base', layer: 'locomotion', priority: 51, mode: 'loop', timing: [0.15, 0.9, 0.15], channels: ['torso'], optionalChannels: ['spine', 'tail', 'wings'], environments: ['water', 'air'], fallbacks: ['swim', 'fly_glide', 'idle'] },
  { key: 'takeoff', category: 'base', group: 'aerial', solver: 'base', layer: 'locomotion', priority: 54, mode: 'once', timing: [0.2, 0.45, 0.2], channels: ['wings', 'torso'], optionalChannels: ['legs', 'tail'], environments: ['land', 'perch', 'water', 'air', 'ceiling'], fallbacks: ['fly_flap', 'idle'] },
  { key: 'fly_flap', category: 'base', group: 'aerial', solver: 'base', layer: 'locomotion', priority: 52, mode: 'loop', timing: [0.1, 0.6, 0.1], channels: ['wings', 'torso'], optionalChannels: ['tail', 'head'], environments: ENV_AIR, fallbacks: ['idle'] },
  { key: 'fly_glide', category: 'base', group: 'aerial', solver: 'base', layer: 'locomotion', priority: 50, mode: 'loop', timing: [0.15, 1.4, 0.15], channels: ['wings', 'torso'], optionalChannels: ['tail', 'head'], environments: ENV_AIR, fallbacks: ['fly_flap', 'idle'] },
  { key: 'land', category: 'base', group: 'aerial', solver: 'base', layer: 'locomotion', priority: 54, mode: 'once', timing: [0.2, 0.4, 0.25], channels: ['wings', 'torso'], optionalChannels: ['legs', 'tail'], environments: ['air', 'land', 'perch', 'surface', 'water'], fallbacks: ['idle'] },
  { key: 'attack_bite', category: 'base', group: 'combat', solver: 'base', layer: 'combat', priority: 72, mode: 'once', timing: [0.35, 0.18, 0.42], channels: ['head', 'torso'], optionalChannels: ['jaw', 'neck'], environments: ENV_ANY, fallbacks: ['attack', 'idle'] },
  { key: 'attack_claw_l', category: 'base', group: 'combat', solver: 'base', layer: 'combat', priority: 72, mode: 'once', timing: [0.36, 0.18, 0.42], channels: ['torso'], optionalChannels: ['arm_L', 'legs'], environments: ENV_ANY, fallbacks: ['attack', 'idle'] },
  { key: 'attack_claw_r', category: 'base', group: 'combat', solver: 'base', layer: 'combat', priority: 72, mode: 'once', timing: [0.36, 0.18, 0.42], channels: ['torso'], optionalChannels: ['arm_R', 'legs'], environments: ENV_ANY, fallbacks: ['attack', 'idle'] },
  { key: 'attack_tail_sweep', category: 'base', group: 'combat', solver: 'base', layer: 'combat', priority: 72, mode: 'once', timing: [0.42, 0.2, 0.48], channels: ['tail', 'torso'], optionalChannels: ['spine'], environments: ENV_ANY, fallbacks: ['attack', 'idle'] },
  { key: 'attack_charge', category: 'base', group: 'combat', solver: 'base', layer: 'combat', priority: 74, mode: 'once', timing: [0.45, 0.24, 0.5], channels: ['torso'], optionalChannels: ['legs', 'head', 'neck'], environments: ENV_GROUNDED, fallbacks: ['attack', 'run', 'idle'] },
  { key: 'attack_pounce', category: 'base', group: 'combat', solver: 'base', layer: 'combat', priority: 74, mode: 'once', timing: [0.38, 0.24, 0.48], channels: ['torso'], optionalChannels: ['legs', 'head'], environments: ENV_GROUNDED, fallbacks: ['attack', 'idle'] },
  { key: 'attack_wing_gust', category: 'base', group: 'combat', solver: 'base', layer: 'combat', priority: 73, mode: 'once', timing: [0.42, 0.22, 0.48], channels: ['wings', 'torso'], optionalChannels: ['head', 'tail'], environments: ENV_ANY, fallbacks: ['attack', 'idle'] },
  { key: 'attack_breath', category: 'base', group: 'combat', solver: 'base', layer: 'combat', priority: 75, mode: 'once', timing: [0.48, 0.36, 0.52], channels: ['head', 'torso'], optionalChannels: ['jaw', 'neck'], environments: ENV_ANY, fallbacks: ['attack', 'idle'] },
  { key: 'attack_stomp', category: 'base', group: 'combat', solver: 'base', layer: 'combat', priority: 72, mode: 'once', timing: [0.4, 0.2, 0.46], channels: ['torso'], optionalChannels: ['legs'], environments: ENV_GROUNDED, fallbacks: ['attack', 'idle'] },
  { key: 'attack_breach_slam', category: 'base', group: 'combat', solver: 'base', layer: 'combat', priority: 76, mode: 'once', timing: [0.55, 0.28, 0.6], channels: ['torso'], optionalChannels: ['spine', 'tail', 'jaw'], environments: ENV_WATER, fallbacks: ['attack', 'swim', 'idle'] },
  { key: 'hit_flinch', category: 'base', group: 'reaction', solver: 'base', layer: 'hit_react', priority: 90, mode: 'once', timing: [0.06, 0.12, 0.18], channels: ['torso'], optionalChannels: ['head', 'neck'], environments: ENV_ANY, fallbacks: ['idle'] },
  { key: 'stagger', category: 'base', group: 'reaction', solver: 'base', layer: 'hit_react', priority: 92, mode: 'once', timing: [0.12, 0.48, 0.4], channels: ['torso'], optionalChannels: ['head', 'legs'], environments: ENV_ANY, fallbacks: ['hit_flinch', 'idle'] },
  { key: 'roar', category: 'base', group: 'ecology', solver: 'base', layer: 'social', priority: 45, mode: 'once', timing: [0.22, 0.53, 0.25], channels: ['torso'], optionalChannels: ['jaw', 'head', 'neck'], environments: ENV_ANY, fallbacks: ['idle'] },
  { key: 'graze', category: 'base', group: 'ecology', solver: 'base', layer: 'contact', priority: 58, mode: 'loop', timing: [0.3, 1.8, 0.3], channels: ['torso'], optionalChannels: ['head', 'neck', 'jaw'], environments: ENV_GROUNDED, fallbacks: ['idle'] },
  { key: 'sleep', category: 'base', group: 'ecology', solver: 'base', layer: 'base', priority: 20, mode: 'loop', timing: [0.5, 3.0, 0.5], channels: ['torso'], optionalChannels: ['head', 'neck', 'legs', 'tail'], environments: ENV_ANY, fallbacks: ['idle'] },
  { key: 'death', category: 'base', group: 'reaction', solver: 'base', layer: 'death', priority: 100, mode: 'once', timing: [0.25, 0.35, 0.3], channels: ['torso'], optionalChannels: ['head', 'neck', 'legs', 'arm_L', 'arm_R', 'wings', 'tail', 'spine'], environments: ENV_ANY, fallbacks: [] },
]);

const CONDITIONAL_ENTRIES = buildTable([
  { key: 'trot', category: 'conditional', group: 'gait', solver: 'fitted_motion', baseClip: 'walk', layer: 'locomotion', priority: 51, mode: 'loop', timing: [0.12, 0.6, 0.12], channels: ['legs', 'torso'], optionalChannels: ['head', 'neck', 'tail'], environments: ENV_GROUNDED, presets: ['ungulate'], allChains: ['legs'], fallbacks: ['walk', 'idle'] },
  { key: 'gallop', category: 'conditional', group: 'gait', solver: 'fitted_motion', baseClip: 'run', layer: 'locomotion', priority: 53, mode: 'loop', timing: [0.15, 0.5, 0.15], channels: ['legs', 'torso'], optionalChannels: ['spine', 'head', 'neck', 'tail'], environments: ENV_GROUNDED, presets: ['ungulate'], allChains: ['legs'], fallbacks: ['trot', 'run', 'walk', 'idle'] },
  { key: 'crouch', category: 'conditional', group: 'posture', solver: 'posture_cycle', baseClip: 'idle', layer: 'contact', priority: 58, mode: 'loop', timing: [0.35, 1.0, 0.35], channels: ['torso', 'legs'], optionalChannels: ['head'], environments: ENV_GROUNDED, presets: ['humanoid'], allChains: ['torso', 'legs'], fallbacks: ['idle'] },
  { key: 'sit', category: 'conditional', group: 'posture', solver: 'posture_cycle', baseClip: 'idle', layer: 'contact', priority: 60, mode: 'loop', timing: [0.6, 2.0, 0.6], channels: ['torso', 'legs'], optionalChannels: ['head'], environments: ENV_GROUNDED, presets: ['humanoid'], allChains: ['torso', 'legs'], anyAnchors: ['seat'], context: ['surface'], fallbacks: ['crouch', 'idle'] },
  { key: 'lie_down', category: 'conditional', group: 'posture', solver: 'posture_cycle', baseClip: 'idle', layer: 'contact', priority: 60, mode: 'loop', timing: [0.75, 2.0, 0.75], channels: ['torso', 'legs'], optionalChannels: ['head'], environments: ENV_GROUNDED, presets: ['humanoid'], allChains: ['torso', 'legs'], anyAnchors: ['back'], context: ['surface'], fallbacks: ['sit', 'crouch', 'sleep', 'idle'] },
  { key: 'preen', category: 'conditional', group: 'self_care', solver: 'driver_idle', baseClip: 'idle', layer: 'perception', priority: 35, mode: 'loop', timing: [0.3, 1.8, 0.3], channels: ['wings', 'neck'], optionalChannels: ['head'], environments: ['land', 'perch', 'water', 'surface'], allChains: ['wings', 'neck'], fallbacks: ['groom', 'fly_glide', 'fly_flap', 'idle'] },
]);

const VARIANT_ENTRIES = buildTable([
  { key: 'alert', category: 'variant', group: 'hearing', solver: 'hearing', baseClip: 'idle', layer: 'perception', priority: 34, mode: 'loop', timing: [0.2, 1.9, 0.5], channels: ['head', 'ears'], optionalChannels: ['neck', 'tail'], environments: ENV_ANY, archetypes: ['quadruped'], allChains: ['head', 'ears'], requiresHearing: true, preserveLocomotionBase: true, fallbacks: ['listen', 'look', 'idle'] },
  { key: 'attack_thrust', category: 'variant', group: 'hand_action', solver: 'hand_action', baseClip: 'attack', layer: 'combat', priority: 73, mode: 'once', timing: [0.4, 0.19, 0.48], channels: ['arm_R', 'torso'], optionalChannels: ['shield_arm'], environments: ENV_ANY, archetypes: ['biped'], allChains: ['arm_R'], requiresHandAction: true, fallbacks: ['attack', 'idle'] },
  { key: 'attack_sweep', category: 'variant', group: 'hand_action', solver: 'hand_action', baseClip: 'attack', layer: 'combat', priority: 73, mode: 'once', timing: [0.4, 0.19, 0.48], channels: ['arm_R', 'torso'], optionalChannels: ['shield_arm'], environments: ENV_ANY, archetypes: ['biped'], allChains: ['arm_R'], requiresHandAction: true, fallbacks: ['attack', 'idle'] },
  { key: 'attack_cleave', category: 'variant', group: 'hand_action', solver: 'hand_action', baseClip: 'attack', layer: 'combat', priority: 74, mode: 'once', timing: [0.48, 0.19, 0.59], channels: ['arm_R', 'torso'], optionalChannels: ['shield_arm'], environments: ENV_ANY, archetypes: ['biped'], allChains: ['arm_R'], requiresHandAction: true, fallbacks: ['attack', 'idle'] },
  { key: 'attack_smash', category: 'variant', group: 'hand_action', solver: 'hand_action', baseClip: 'attack', layer: 'combat', priority: 75, mode: 'once', timing: [0.52, 0.2, 0.62], channels: ['arm_R', 'torso'], optionalChannels: ['shield_arm'], environments: ENV_ANY, archetypes: ['biped'], allChains: ['arm_R'], requiresHandAction: true, fallbacks: ['attack', 'idle'] },
  { key: 'attack_cast', category: 'variant', group: 'hand_action', solver: 'hand_action', baseClip: 'attack', layer: 'combat', priority: 74, mode: 'once', timing: [0.45, 0.22, 0.5], channels: ['arm_R', 'torso'], optionalChannels: ['shield_arm'], environments: ENV_ANY, archetypes: ['biped'], allChains: ['arm_R'], requiresHandAction: true, fallbacks: ['attack', 'idle'] },
]);

const PRIMITIVE_ENTRIES = buildTable([
  // L: perception (4)
  { key: 'look', category: 'primitive', group: 'perception', solver: 'social', baseClip: 'idle', layer: 'perception', priority: 30, mode: 'loop', timing: [0.2, 1.4, 0.25], anyChains: ['head', 'neck', 'oriented_torso'], optionalChannels: ['neck'], context: ['target'], preserveLocomotionBase: true, fallbacks: ['scan', 'idle'] },
  { key: 'scan', category: 'primitive', group: 'perception', solver: 'social', baseClip: 'idle', layer: 'perception', priority: 31, mode: 'loop', timing: [0.25, 2.2, 0.3], anyChains: ['head', 'neck', 'oriented_torso'], optionalChannels: ['neck'], preserveLocomotionBase: true, fallbacks: ['idle'] },
  { key: 'listen', category: 'primitive', group: 'perception', solver: 'social', baseClip: 'idle', layer: 'perception', priority: 32, mode: 'loop', timing: [0.2, 1.6, 0.3], anyChains: ['head', 'neck', 'oriented_torso'], optionalChannels: ['neck', 'ears'], context: ['source_active'], preserveLocomotionBase: true, fallbacks: ['scan', 'look', 'idle'] },
  { key: 'sniff', category: 'primitive', group: 'perception', solver: 'social', baseClip: 'idle', layer: 'perception', priority: 32, mode: 'loop', timing: [0.25, 1.5, 0.25], anyChains: ['head', 'neck', 'oriented_torso'], optionalChannels: ['neck', 'appendages'], context: ['source_active'], preserveLocomotionBase: true, fallbacks: ['scan', 'look', 'idle'] },

  // L: social (5)
  { key: 'speak', category: 'primitive', group: 'social', solver: 'social', baseClip: 'idle', layer: 'social', priority: 42, mode: 'loop', timing: [0.2, 2.0, 0.25], anyChains: ['jaw', 'free_hand'], optionalChannels: ['head', 'neck', 'free_hand'], context: ['target'], preserveLocomotionBase: true, fallbacks: ['nod', 'glance', 'look', 'idle'] },
  { key: 'nod', category: 'primitive', group: 'social', solver: 'social', baseClip: 'idle', layer: 'social', priority: 40, mode: 'once', timing: [0.15, 0.25, 0.2], anyChains: ['head', 'neck', 'oriented_torso'], optionalChannels: ['neck'], context: ['target'], preserveLocomotionBase: true, fallbacks: ['look', 'idle'] },
  { key: 'offer', category: 'primitive', group: 'social', solver: 'social', baseClip: 'idle', layer: 'social', priority: 43, mode: 'once', timing: [0.25, 1.0, 0.3], allChains: ['free_hand'], optionalChannels: ['head', 'torso'], context: ['target'], preserveLocomotionBase: true, consumesHand: true, fallbacks: ['nod', 'glance', 'look', 'idle'] },
  { key: 'claim', category: 'primitive', group: 'social', solver: 'social', baseClip: 'idle', layer: 'social', priority: 44, mode: 'loop', timing: [0.2, 1.4, 0.25], anyChains: ['free_hand', 'torso', 'head'], optionalChannels: ['head', 'torso', 'free_hand'], context: ['target'], preserveLocomotionBase: true, fallbacks: ['look', 'scan', 'idle'] },
  { key: 'yield', category: 'primitive', group: 'social', solver: 'social', baseClip: 'idle', layer: 'social', priority: 41, mode: 'once', timing: [0.2, 0.9, 0.25], anyChains: ['torso', 'head', 'free_hand'], optionalChannels: ['head', 'neck', 'free_hand'], preserveLocomotionBase: true, fallbacks: ['glance', 'look', 'idle'] },

  // L: watch and tool (5)
  { key: 'signal', category: 'primitive', group: 'watch_tool', solver: 'social', baseClip: 'idle', layer: 'social', priority: 45, mode: 'once', timing: [0.2, 0.8, 0.25], anyChains: ['free_hand', 'appendages'], optionalChannels: ['head', 'torso'], preserveLocomotionBase: true, consumesHand: true, fallbacks: ['look', 'scan', 'idle'] },
  { key: 'horn', category: 'primitive', group: 'watch_tool', solver: 'social', baseClip: 'idle', layer: 'social', priority: 46, mode: 'once', timing: [0.25, 0.9, 0.25], allChains: ['free_hand'], anyChains: ['head', 'jaw'], anySockets: ['horn', 'hand_r', 'hand_l', 'weapon_r', 'tool'], equipment: 'horn', optionalChannels: ['jaw', 'head', 'neck', 'torso'], context: ['horn_evidence'], preserveLocomotionBase: true, consumesHand: true, allowedHandItem: 'horn', fallbacks: ['signal', 'scan', 'idle'] },
  { key: 'check', category: 'primitive', group: 'watch_tool', solver: 'social', baseClip: 'idle', layer: 'contact', priority: 60, mode: 'loop', timing: [0.25, 1.8, 0.3], allChains: ['free_hand'], anyChains: ['head', 'neck', 'oriented_torso'], optionalChannels: ['head', 'neck', 'torso'], context: ['target'], consumesHand: true, fallbacks: ['look', 'scan', 'idle'] },
  { key: 'parley', category: 'primitive', group: 'watch_tool', solver: 'social', baseClip: 'idle', layer: 'social', priority: 44, mode: 'loop', timing: [0.25, 2.0, 0.3], allChains: ['free_hand'], anyChains: ['head', 'oriented_torso'], optionalChannels: ['all_free_hands', 'head', 'torso'], context: ['target'], preserveLocomotionBase: true, consumesHand: true, fallbacks: ['nod', 'glance', 'look', 'idle'] },
  { key: 'glance', category: 'primitive', group: 'watch_tool', solver: 'social', baseClip: 'idle', layer: 'perception', priority: 33, mode: 'once', timing: [0.12, 0.45, 0.18], anyChains: ['head', 'neck', 'oriented_torso'], optionalChannels: ['neck'], context: ['public_target'], preserveLocomotionBase: true, fallbacks: ['scan', 'look', 'idle'] },

  // M: forage (5)
  { key: 'sip', category: 'primitive', group: 'forage', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 58, mode: 'loop', timing: [0.35, 1.4, 0.35], anyChains: ['head', 'neck', 'jaw'], anyAnchors: ['muzzle', 'mouth'], optionalChannels: ['neck', 'jaw', 'torso'], context: ['surface_or_target', 'reachable'], fallbacks: ['look', 'scan', 'idle'] },
  { key: 'chew', category: 'primitive', group: 'forage', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 56, mode: 'loop', timing: [0.15, 1.8, 0.2], allChains: ['jaw'], optionalChannels: ['head', 'neck'], context: ['food'], preserveLocomotionBase: true, fallbacks: ['look', 'idle'] },
  { key: 'ruminate', category: 'primitive', group: 'forage', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 55, mode: 'loop', timing: [0.2, 2.6, 0.25], allChains: ['jaw'], optionalChannels: ['head', 'neck'], context: ['food'], preserveLocomotionBase: true, fallbacks: ['chew', 'idle'] },
  { key: 'peck', category: 'primitive', group: 'forage', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 59, mode: 'once', timing: [0.1, 0.14, 0.16], anyChains: ['head', 'neck'], anyAnchors: ['beak_tip', 'muzzle', 'mouth'], optionalChannels: ['neck', 'jaw', 'torso'], context: ['surface_or_target', 'reachable'], fallbacks: ['look', 'idle'] },
  { key: 'root', category: 'primitive', group: 'forage', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 59, mode: 'loop', timing: [0.3, 1.6, 0.3], anyChains: ['head', 'neck'], anyAnchors: ['snout', 'muzzle'], optionalChannels: ['neck', 'torso'], environments: ENV_LAND, context: ['surface_or_target', 'reachable'], fallbacks: ['sniff', 'look', 'idle'] },

  // M: rest and mood (7)
  { key: 'wake', category: 'primitive', group: 'rest_mood', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 62, mode: 'once', timing: [0.35, 0.7, 0.35], anyChains: ['torso', 'spine', 'core', 'head'], optionalChannels: ['head', 'neck', 'arm_L', 'arm_R', 'legs', 'wings'], fallbacks: ['idle'] },
  { key: 'settle', category: 'primitive', group: 'rest_mood', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 60, mode: 'once', timing: [0.45, 1.6, 0.4], anyChains: ['torso', 'spine', 'legs', 'core'], optionalChannels: ['legs', 'head', 'neck', 'tail', 'wings'], environments: ['land', 'perch', 'water', 'surface'], context: ['support'], fallbacks: ['sleep', 'fly_flap', 'swim', 'idle'] },
  { key: 'bask', category: 'primitive', group: 'rest_mood', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 56, mode: 'loop', timing: [0.4, 2.8, 0.4], anyChains: ['torso', 'spine', 'core'], optionalChannels: ['head', 'neck', 'wings', 'tail', 'arm_L', 'arm_R'], environments: ENV_ANY, fallbacks: ['settle', 'drift', 'idle'] },
  { key: 'groom', category: 'primitive', group: 'rest_mood', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 57, mode: 'loop', timing: [0.25, 2.0, 0.3], anyChains: ['head', 'neck'], anySecondaryChains: ['arm_L', 'arm_R', 'legs', 'wings'], optionalChannels: ['neck', 'jaw', 'arm_L', 'arm_R', 'wings'], environments: ENV_RESTING, fallbacks: ['look', 'idle'] },
  { key: 'scratch', category: 'primitive', group: 'rest_mood', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 58, mode: 'loop', timing: [0.25, 1.6, 0.25], anyChains: ['torso', 'spine', 'arm_L', 'arm_R', 'legs'], optionalChannels: ['head', 'arm_L', 'arm_R', 'torso'], environments: ENV_GROUNDED, context: ['surface_or_target', 'reachable'], fallbacks: ['look', 'relax', 'idle'] },
  { key: 'startle', category: 'primitive', group: 'rest_mood', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 64, mode: 'once', timing: [0.08, 0.28, 0.35], anyChains: ['torso', 'spine', 'core', 'head'], optionalChannels: ['head', 'neck', 'legs', 'ears', 'wings', 'tail'], fallbacks: ['look', 'idle'] },
  { key: 'relax', category: 'primitive', group: 'rest_mood', solver: 'habit', baseClip: 'idle', layer: 'base', priority: 25, mode: 'once', timing: [0.35, 1.2, 0.35], anyChains: ['torso', 'spine', 'core', 'head'], optionalChannels: ['head', 'neck', 'ears', 'tail', 'arm_L', 'arm_R'], preserveLocomotionBase: true, fallbacks: ['idle'] },

  // M: group and work (6)
  { key: 'brace', category: 'primitive', group: 'group_work', solver: 'habit', baseClip: 'idle', layer: 'locomotion', priority: 57, mode: 'loop', timing: [0.16, 1.0, 0.24], anyChains: ['torso', 'spine', 'core', 'legs'], optionalChannels: ['legs', 'arm_L', 'arm_R', 'head', 'wings', 'appendages'], fallbacks: ['settle', 'idle'] },
  { key: 'huddle', category: 'primitive', group: 'group_work', solver: 'habit', baseClip: 'idle', layer: 'locomotion', priority: 54, mode: 'loop', timing: [0.3, 2.0, 0.3], anyChains: ['torso', 'spine', 'core'], optionalChannels: ['head', 'legs', 'wings'], context: ['target'], fallbacks: ['drift', 'scan', 'idle'] },
  { key: 'pull', category: 'primitive', group: 'group_work', solver: 'habit', baseClip: 'walk', layer: 'locomotion', priority: 53, mode: 'loop', timing: [0.2, 1.5, 0.25], allChains: ['legs'], anyChains: ['torso', 'spine'], optionalChannels: ['neck', 'head'], environments: ENV_GROUNDED, context: ['load'], fallbacks: ['walk', 'relax', 'idle'] },
  { key: 'unload', category: 'primitive', group: 'group_work', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 58, mode: 'once', timing: [0.3, 0.8, 0.3], anyChains: ['torso', 'spine', 'arm_L', 'arm_R'], optionalChannels: ['head', 'neck', 'legs', 'arm_L', 'arm_R'], environments: ENV_GROUNDED, context: ['load'], fallbacks: ['relax', 'idle'] },
  { key: 'refuse', category: 'primitive', group: 'group_work', solver: 'habit', baseClip: 'idle', layer: 'locomotion', priority: 56, mode: 'once', timing: [0.18, 0.85, 0.25], anyChains: ['legs', 'torso', 'head'], optionalChannels: ['head', 'neck', 'ears'], environments: ENV_GROUNDED, fallbacks: ['brace', 'idle'] },
  { key: 'nest', category: 'primitive', group: 'group_work', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 60, mode: 'loop', timing: [0.4, 2.6, 0.4], anyChains: ['torso', 'legs', 'wings'], optionalChannels: ['wings', 'head', 'neck', 'legs'], environments: ENV_RESTING, context: ['nest'], fallbacks: ['settle', 'scan', 'swim', 'idle'] },

  // M: special body forms (9)
  { key: 'hop', category: 'primitive', group: 'special_body', solver: 'habit', baseClip: 'idle', layer: 'locomotion', priority: 55, mode: 'once', timing: [0.14, 0.22, 0.16], allChains: ['legs'], anyChains: ['hind_legs', 'legs'], optionalChannels: ['torso', 'head'], environments: ENV_GROUNDED, context: ['landing'], fallbacks: ['settle', 'crouch', 'idle'] },
  { key: 'dig', category: 'primitive', group: 'special_body', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 59, mode: 'loop', timing: [0.22, 1.5, 0.22], anyChains: ['legs', 'arm_L', 'arm_R', 'appendages'], optionalChannels: ['torso', 'head', 'appendages'], environments: ENV_GROUNDED, context: ['surface'], fallbacks: ['sniff', 'scan', 'idle'] },
  { key: 'shed', category: 'primitive', group: 'special_body', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 61, mode: 'once', timing: [0.45, 1.4, 0.45], allChains: ['shell'], optionalChannels: ['torso', 'spine', 'legs', 'appendages'], environments: ['land', 'water', 'surface'], fallbacks: ['settle', 'idle'] },
  { key: 'weave', category: 'primitive', group: 'special_body', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 60, mode: 'loop', timing: [0.25, 2.2, 0.25], anyChains: ['legs', 'appendages'], optionalChannels: ['torso', 'spine', 'appendages'], environments: ['land', 'web', 'surface', 'ceiling'], context: ['web_anchor'], fallbacks: ['scan', 'settle', 'idle'] },
  { key: 'hang', category: 'primitive', group: 'special_body', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 61, mode: 'loop', timing: [0.35, 2.5, 0.35], allChains: ['legs'], optionalChannels: ['wings', 'torso', 'head'], environments: ['ceiling', 'perch', 'air'], context: ['ceiling_support'], fallbacks: ['fly_flap', 'fly_glide', 'idle'] },
  { key: 'fan', category: 'primitive', group: 'special_body', solver: 'habit', baseClip: 'idle', layer: 'locomotion', priority: 54, mode: 'once', timing: [0.18, 0.65, 0.25], allChains: ['wings'], optionalChannels: ['torso', 'head', 'tail'], preserveLocomotionBase: true, fallbacks: ['brace', 'idle'] },
  { key: 'coil', category: 'primitive', group: 'special_body', solver: 'habit', baseClip: 'idle', layer: 'contact', priority: 58, mode: 'loop', timing: [0.35, 2.0, 0.35], anyChains: ['spine', 'tail'], optionalChannels: ['torso', 'head', 'tail'], fallbacks: ['settle', 'idle'] },
  { key: 'drift', category: 'primitive', group: 'special_body', solver: 'habit', baseClip: 'idle', layer: 'locomotion', priority: 50, mode: 'loop', timing: [0.3, 2.4, 0.3], allChains: ['core'], optionalChannels: ['torso', 'appendages', 'tail'], fallbacks: ['idle'] },
  { key: 'turn', category: 'primitive', group: 'special_body', solver: 'habit', baseClip: 'idle', layer: 'locomotion', priority: 51, mode: 'once', timing: [0.16, 0.32, 0.18], anyChains: ['tail', 'spine', 'torso', 'head'], optionalChannels: ['tail', 'spine', 'head', 'neck'], preserveLocomotionBase: true, fallbacks: ['swim', 'fly_flap', 'drift', 'idle'] },

  // N: equipment (2)
  { key: 'draw_bow', category: 'primitive', group: 'equipment', solver: 'equipment', baseClip: 'idle', layer: 'combat', priority: 75, mode: 'once', timing: [0.45, 0.35, 0.35], allChains: ['arm_L', 'arm_R'], anySockets: ['weapon_r', 'hand_r', 'bow', 'weapon_l', 'hand_l'], equipment: 'bow', authorizedSkills: ['bow_projectile'], optionalChannels: ['torso', 'head'], context: ['timeline'], preserveLocomotionBase: true, requiresBothHandsFree: true, allowedHandItem: 'bow', fallbacks: ['idle'] },
  { key: 'guard_shield', category: 'primitive', group: 'equipment', solver: 'equipment', baseClip: 'idle', layer: 'combat', priority: 74, mode: 'loop', timing: [0.16, 0.9, 0.22], allChains: ['arm_L'], anySockets: ['shield_l', 'hand_l', 'shield', 'offhand'], equipment: 'shield', authorizedSkills: ['shield_guard_parry', 'guard_parry'], optionalChannels: ['torso', 'head'], context: ['timeline'], preserveLocomotionBase: true, requiresLeftHandFree: true, allowedHandItem: 'shield', fallbacks: ['brace', 'idle'] },
]);

const LEGACY_WRAPPERS = freeze({
  dash: freeze({
    key: 'dash',
    label: LABELS.dash,
    kind: 'wrapper',
    proofKind: 'alias_to_base',
    allowedEntries: freeze({
      c6_mhe_abyss_lantern_shark: 'run',
      c7_life_blueback_mackerel: 'run',
      c7_life_goldwhisker_river_carp: 'run',
      c7_life_redspot_brook_trout: 'run',
      c10_amb_stream_red_koi: 'run',
    }),
  }),
  curl: freeze({
    key: 'curl',
    label: LABELS.curl,
    kind: 'wrapper',
    proofKind: 'overlay_on_base',
    allowedEntries: freeze({
      c2_fauna_thicket_hedgehog: 'sleep',
    }),
  }),
  pulse: freeze({
    key: 'pulse',
    label: LABELS.pulse,
    kind: 'wrapper',
    proofKind: 'special_or_base',
    allowedEntries: freeze({
      cfam_slime_mire_gel: 'special',
      c6_mhe_gloomglow_medusa: 'idle',
    }),
  }),
  headbutt: freeze({
    key: 'headbutt',
    label: LABELS.headbutt,
    kind: 'wrapper',
    proofKind: 'overlay_on_base',
    allowedEntries: freeze({
      c5_fau_cliff_mountain_goat: 'attack_charge',
    }),
  }),
  stand: freeze({
    key: 'stand',
    label: LABELS.stand,
    kind: 'wrapper',
    proofKind: 'alias_to_base',
    allowedEntries: freeze({
      c2_fauna_mountain_brown_bear: 'roar',
    }),
  }),
  charge: freeze({
    key: 'charge',
    label: LABELS.charge,
    kind: 'wrapper',
    proofKind: 'alias_to_base',
    allowedEntries: freeze({
      c2_fauna_plow_water_ox: 'attack_charge',
    }),
  }),
  rest: freeze({
    key: 'rest',
    label: LABELS.rest,
    kind: 'alias',
    proofKind: 'deer_rest_alias_to_sleep',
    allowedEntries: freeze({
      c2_fauna_forest_sika_deer: 'sleep',
      c5_fau_forest_spotted_deer: 'sleep',
    }),
  }),
});

const STANDARD_ALIASES = freeze({ ...actionAliases });

const ALL_ENTRIES = freeze({
  ...BASE_ENTRIES,
  ...CONDITIONAL_ENTRIES,
  ...VARIANT_ENTRIES,
  ...PRIMITIVE_ENTRIES,
});

// Self-verify static vocabulary invariants once at module load.
(function verifyStaticVocabulary() {
  const baseKeys = Object.keys(BASE_ENTRIES);
  const actionNameKeys = Object.keys(actionNames);
  if (baseKeys.length !== 31 || actionNameKeys.length !== 31) {
    throw new Error('CreatureVocabulary must preserve exactly 31 base action keys');
  }
  for (const key of actionNameKeys) {
    if (!hasOwn(BASE_ENTRIES, key)) throw new Error(`Missing base action key: ${key}`);
  }
  for (const slot of LEGACY_SLOTS) {
    if (!hasOwn(BASE_ENTRIES, slot)) throw new Error(`Missing legacy slot: ${slot}`);
  }
  const seen = new Set();
  for (const table of [BASE_ENTRIES, CONDITIONAL_ENTRIES, VARIANT_ENTRIES, PRIMITIVE_ENTRIES]) {
    for (const [key, entry] of Object.entries(table)) {
      if (seen.has(key) || DANGEROUS_KEYS.has(key) || !ACTION_ID_RE.test(key)) {
        throw new Error(`Invalid or duplicate vocabulary key: ${key}`);
      }
      seen.add(key);
      if (entry.mode !== 'once' && entry.mode !== 'loop') {
        throw new Error(`Invalid mode for ${key}`);
      }
      if (!hasOwn(LAYERS, entry.layer) || !hasOwn(SOLVERS, entry.solver)) {
        throw new Error(`Invalid layer or solver for ${key}`);
      }
      if (!hasOwn(BASE_ENTRIES, entry.baseClip)) {
        throw new Error(`Invalid baseClip ${entry.baseClip} for ${key}`);
      }
      const { enter, hold, exit } = entry.timing;
      if (![enter, hold, exit].every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)) {
        throw new Error(`Invalid timing for ${key}`);
      }
    }
  }
  for (const key of Object.keys(LEGACY_WRAPPERS)) {
    if (seen.has(key) || hasOwn(STANDARD_ALIASES, key)) {
      throw new Error(`Legacy wrapper shadows registered key: ${key}`);
    }
  }
  for (const [alias, target] of Object.entries(STANDARD_ALIASES)) {
    if (seen.has(alias) || !hasOwn(ALL_ENTRIES, target)) {
      throw new Error(`Invalid standard alias ${alias} -> ${target}`);
    }
  }
  // Verify fallback graph is finite, closed, and acyclic.
  const visiting = new Set();
  const visited = new Set();
  function walkFallback(key) {
    if (visited.has(key)) return;
    if (visiting.has(key)) throw new Error(`Fallback cycle detected at ${key}`);
    visiting.add(key);
    for (const next of ALL_ENTRIES[key].fallbacks) {
      if (!hasOwn(ALL_ENTRIES, next)) throw new Error(`Unknown fallback ${next} on ${key}`);
      walkFallback(next);
    }
    visiting.delete(key);
    visited.add(key);
  }
  for (const key of seen) walkFallback(key);
})();

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return false;
  const thenDesc = Object.getOwnPropertyDescriptor(value, 'then');
  if (thenDesc && (!hasOwn(thenDesc, 'value') || typeof thenDesc.value === 'function')) return false;
  return true;
}

function hasDangerousOwnKey(obj) {
  for (const k of DANGEROUS_KEYS) {
    if (hasOwn(obj, k)) return true;
  }
  return false;
}

function isSafeKey(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value && !DANGEROUS_KEYS.has(value);
}

function isReservedShadowKey(key) {
  return (
    hasOwn(BASE_ENTRIES, key) ||
    hasOwn(CONDITIONAL_ENTRIES, key) ||
    hasOwn(VARIANT_ENTRIES, key) ||
    hasOwn(PRIMITIVE_ENTRIES, key) ||
    hasOwn(STANDARD_ALIASES, key)
  );
}

function toStringSet(value) {
  const out = new Set();
  if (!value) return out;
  if (value instanceof Set || Array.isArray(value)) {
    for (const item of value) {
      if (isSafeKey(item)) out.add(item);
    }
    return out;
  }
  if (isPlainRecord(value)) {
    for (const [k, v] of Object.entries(value)) {
      if (v && isSafeKey(k)) out.add(k);
    }
  }
  return out;
}

function normalizeArchetype(raw) {
  if (!isSafeKey(raw)) return null;
  return hasOwn(ARCHETYPE_ALIASES, raw) ? ARCHETYPE_ALIASES[raw] : raw;
}

function normalizeHand(raw) {
  if (typeof raw !== 'string') return null;
  const lower = raw.trim().toLowerCase();
  if (lower === 'l' || lower === 'left' || lower === 'arm_l' || lower === 'hand_l' || lower === 'offhand') {
    return 'arm_L';
  }
  if (lower === 'r' || lower === 'right' || lower === 'arm_r' || lower === 'hand_r' || lower === 'mainhand') {
    return 'arm_R';
  }
  return null;
}

function normalizeBrokenPart(raw) {
  if (typeof raw !== 'string') return null;
  const lower = raw.trim().toLowerCase();
  if (lower === 'arm_r' || lower === 'right_arm' || lower === 'hand_r') return 'arm_R';
  if (lower === 'arm_l' || lower === 'left_arm' || lower === 'hand_l') return 'arm_L';
  if (lower === 'wing_l' || lower === 'wing_r' || lower === 'wings') return 'wings';
  if (lower === 'ear_l' || lower === 'ear_r' || lower === 'ears') return 'ears';
  if (lower === 'jaw' || lower === 'mouth' || lower === 'beak') return 'jaw';
  if (lower === 'head') return 'head';
  if (lower === 'neck') return 'neck';
  if (lower === 'tail') return 'tail';
  if (lower === 'shell' || lower === 'carapace') return 'shell';
  if (lower === 'torso' || lower === 'chest') return 'torso';
  if (lower === 'appendages' || lower === 'appendage') return 'appendages';
  if (lower === 'legs' || /^leg_([lr]|[fb][lr])/.test(lower) || lower === 'hind_legs') return 'legs';
  return null;
}

function hasOwnAccessor(obj, key) {
  if (obj === null || typeof obj !== 'object') return false;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  return Boolean(desc && !hasOwn(desc, 'value'));
}

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function readOwnDataProperty(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, present: false, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, present: true, value: undefined };
  return { ok: true, present: true, value: desc.value };
}

function readBrokenParts(raw, outSet, rawSet) {
  if (raw === undefined || raw === null) return true;
  if (Array.isArray(raw)) {
    if (Object.getPrototypeOf(raw) !== Array.prototype) return false;
    if (Reflect.ownKeys(raw).length !== raw.length + 1) return false;
    for (let i = 0; i < raw.length; i += 1) {
      const desc = Object.getOwnPropertyDescriptor(raw, i);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
      const item = desc.value;
      if (!isSafeKey(item)) return false;
      if (rawSet) rawSet.add(item.toLowerCase());
      const normalized = normalizeBrokenPart(item);
      if (normalized) outSet.add(normalized);
    }
    return true;
  }
  if (raw instanceof Set) {
    if (Object.getPrototypeOf(raw) !== Set.prototype) return false;
    if (Reflect.ownKeys(raw).length !== 0) return false;
    let iter;
    try {
      iter = SET_PROTOTYPE_VALUES.call(raw);
    } catch {
      return false;
    }
    for (const item of iter) {
      if (!isSafeKey(item)) return false;
      if (rawSet) rawSet.add(item.toLowerCase());
      const normalized = normalizeBrokenPart(item);
      if (normalized) outSet.add(normalized);
    }
    return true;
  }
  return false;
}

function readOwnBrokenParts(owner) {
  const prop = readOwnDataProperty(owner, 'brokenParts');
  if (!prop.ok) return { ok: false, value: EMPTY_SET, rawValue: EMPTY_SET };
  if (prop.value === undefined || prop.value === null) return { ok: true, value: EMPTY_SET, rawValue: EMPTY_SET };
  const out = new Set();
  const rawOut = new Set();
  if (!readBrokenParts(prop.value, out, rawOut)) return { ok: false, value: EMPTY_SET, rawValue: EMPTY_SET };
  return {
    ok: true,
    value: out.size > 0 ? out : EMPTY_SET,
    rawValue: rawOut.size > 0 ? rawOut : EMPTY_SET,
  };
}

function mergeBrokenParts(bindingBroken, contextBroken) {
  if (!contextBroken || contextBroken.size === 0) return bindingBroken;
  if (!bindingBroken || bindingBroken.size === 0) return contextBroken;
  const merged = new Set(bindingBroken);
  for (const part of contextBroken) merged.add(part);
  return merged;
}

function sortChannels(setOrList) {
  const unique = [...new Set(setOrList)].filter((ch) => CHANNEL_SET.has(ch));
  unique.sort((a, b) => CHANNEL_ORDER.get(a) - CHANNEL_ORDER.get(b));
  return freeze(unique);
}

function readOccupiedHands(raw, outMap) {
  if (!raw) return;
  if (Array.isArray(raw) || raw instanceof Set) {
    for (const item of raw) {
      const hand = normalizeHand(item);
      if (hand && !outMap.has(hand)) outMap.set(hand, true);
    }
    return;
  }
  if (isPlainRecord(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      if (!v) continue;
      const hand = normalizeHand(k);
      if (hand) outMap.set(hand, typeof v === 'string' ? v : true);
    }
  }
}

function isValidVec3(v) {
  return Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n));
}

function validateSurface(surface, allowPreviewGauge) {
  if (!isPlainRecord(surface)) return { ok: false, reason: 'missing_surface' };
  if (surface.at !== undefined && !isValidVec3(surface.at)) return { ok: false, reason: 'invalid_surface' };
  if (surface.normal !== undefined && !isValidVec3(surface.normal)) return { ok: false, reason: 'invalid_surface' };
  if (surface.forward !== undefined && !isValidVec3(surface.forward)) return { ok: false, reason: 'invalid_surface' };
  const isGauge = surface.previewGauge === true || surface.kind === 'preview_gauge';
  if (isGauge && allowPreviewGauge !== true) return { ok: false, reason: 'preview_only_surface' };
  return { ok: true, previewOnly: isGauge };
}

function readChainList(raw, hasJoints, jointNames, parentOf) {
  if (!Array.isArray(raw) || raw.length === 0) return { ok: false, reason: 'empty_chain', bones: EMPTY_ARRAY };
  const seen = new Set();
  const bones = [];
  for (let i = 0; i < raw.length; i += 1) {
    const bone = raw[i];
    if (!isSafeKey(bone) || seen.has(bone)) return { ok: false, reason: 'invalid_chain', bones: EMPTY_ARRAY };
    if (hasJoints && !jointNames.has(bone)) return { ok: false, reason: 'missing_joint', bones: EMPTY_ARRAY };
    if (i > 0 && hasJoints && parentOf.has(bone)) {
      const parent = parentOf.get(bone);
      if (parent !== raw[i - 1]) return { ok: false, reason: 'broken_chain', bones: EMPTY_ARRAY };
    }
    seen.add(bone);
    bones.push(bone);
  }
  return { ok: true, bones };
}

function hasOverlap(a, b) {
  for (const item of a) {
    if (b.includes(item)) return true;
  }
  return false;
}

function sortAppendageGaps(list) {
  if (!list || list.length === 0) return EMPTY_ARRAY;
  const seen = new Set();
  const out = [];
  for (let i = 0; i < list.length; i += 1) {
    const raw = list[i];
    const scope = raw.scope;
    const target = typeof raw.target === 'string' && raw.target.trim() ? raw.target.trim() : null;
    const reason = raw.reason;
    const detail = typeof raw.detail === 'string' ? raw.detail : '';
    const key = JSON.stringify([scope, target, reason, detail]);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(freeze({ scope, target, reason, detail }));
  }
  out.sort(
    (a, b) =>
      compareStr(a.scope, b.scope) ||
      compareStr(a.target ?? '', b.target ?? '') ||
      compareStr(a.reason, b.reason) ||
      compareStr(a.detail, b.detail)
  );
  return freeze(out);
}

function inferAppendageSide(name, node) {
  if (node && typeof node === 'object') {
    if (!hasOwnAccessor(node, 'sideSign')) {
      if (node.sideSign === 'L') return -1;
      if (node.sideSign === 'R') return 1;
    }
    if (!hasOwnAccessor(node, 'side')) {
      if (node.side === -1) return -1;
      if (!hasOwnAccessor(node, 'isBone') && node.isBone !== true && node.side === 1) return 1;
    }
  }
  if (LEFT_TAG_RE.test(name)) return -1;
  if (RIGHT_TAG_RE.test(name)) return 1;
  return 0;
}

function readAppendageJointGraph(binding) {
  const jointsProp = readOwnDataProperty(binding, 'joints');
  const skelProp = readOwnDataProperty(binding, 'skeleton');
  if (!jointsProp.ok || !skelProp.ok) return { ok: false };

  const rawSkeleton = skelProp.value;
  let isCompiled = false;
  let skelJoints = null;
  let skeletonBrokenAppendages = false;
  const emptyBones = new Set();

  if (rawSkeleton !== undefined && rawSkeleton !== null) {
    if (!isPlainRecord(rawSkeleton) || hasDangerousOwnKey(rawSkeleton)) return { ok: false };
    const sjProp = readOwnDataProperty(rawSkeleton, 'joints');
    const seProp = readOwnDataProperty(rawSkeleton, 'emptyBones');
    const sbProp = readOwnDataProperty(rawSkeleton, 'brokenChains');
    if (!sjProp.ok || !seProp.ok || !sbProp.ok) return { ok: false };
    if (sjProp.value !== undefined && sjProp.value !== null) {
      if (!isDensePlainArray(sjProp.value)) return { ok: false };
      isCompiled = true;
      skelJoints = sjProp.value;
    }
    if (seProp.value !== undefined && seProp.value !== null) {
      if (!isDensePlainArray(seProp.value)) return { ok: false };
      for (let i = 0; i < seProp.value.length; i += 1) {
        if (isSafeKey(seProp.value[i]) && seProp.value[i] !== 'root') emptyBones.add(seProp.value[i]);
      }
    }
    if (sbProp.value !== undefined && sbProp.value !== null) {
      if (!isDensePlainArray(sbProp.value)) return { ok: false };
      if (sbProp.value.includes('appendages')) skeletonBrokenAppendages = true;
    }
  }

  const rawJoints = jointsProp.value !== undefined && jointsProp.value !== null ? jointsProp.value : skelJoints;
  const jointNames = new Set();
  const ambiguous = new Set();
  const parentOf = new Map();
  const sideOf = new Map();
  const nodeRefs = new Map();
  const refOwners = new Map();
  const sharedRefBones = new Set();
  let hasJoints = false;
  let hasParentInfo = false;

  if (rawJoints === undefined || rawJoints === null) {
    return {
      ok: true,
      isCompiled,
      hasJoints: false,
      hasParentInfo: false,
      skeletonBrokenAppendages,
      jointNames,
      ambiguous,
      parentOf,
      emptyBones,
      sideOf,
      sharedRefBones,
    };
  }

  const inspectedNodeFields = ['name', 'parentId', 'parentIndex', 'parent', 'empty', 'vertexCount', 'solidVoxels', 'side', 'sideSign', 'isBone', 'buffers', 'children', 'joint', 'object3D', 'sourceNode'];
  const checkNodeAccessors = (node) => {
    for (let i = 0; i < inspectedNodeFields.length; i += 1) {
      if (hasOwnAccessor(node, inspectedNodeFields[i])) return false;
    }
    return true;
  };
  const registerRef = (name, ref) => {
    if (!ref || typeof ref !== 'object') return;
    let set = nodeRefs.get(name);
    if (!set) {
      set = new Set();
      nodeRefs.set(name, set);
    }
    set.add(ref);
    const owner = refOwners.get(ref);
    if (owner === undefined) {
      refOwners.set(ref, name);
    } else if (owner !== name) {
      sharedRefBones.add(owner);
      sharedRefBones.add(name);
    }
  };
  const isNodeEmpty = (name, node) => {
    if (name === 'root') return false;
    if (!node || typeof node !== 'object') return false;
    if (node.empty === true || node.vertexCount === 0 || node.solidVoxels === 0) return true;
    if (
      node.isBone === true &&
      Array.isArray(node.buffers) &&
      node.buffers.length === 0 &&
      Array.isArray(node.children) &&
      node.children.length === 0 &&
      !hasOwn(node, 'object3D')
    ) {
      return true;
    }
    return false;
  };

  const pendingParentIndex = [];
  const indexedNames = [];
  const register = (name, node, trackSelfRef, idx) => {
    if (!isSafeKey(name)) return true;
    if (name === '__display_stand') return true;
    if (idx !== null) indexedNames[idx] = name;
    if (ambiguous.has(name)) return true;
    if (jointNames.has(name)) {
      jointNames.delete(name);
      parentOf.delete(name);
      emptyBones.delete(name);
      ambiguous.add(name);
      return true;
    }
    jointNames.add(name);
    if (node && typeof node === 'object') {
      if (!checkNodeAccessors(node)) return false;
      const innerJoint = node.joint && typeof node.joint === 'object' ? node.joint : null;
      if (innerJoint && !checkNodeAccessors(innerJoint)) return false;
      const source = innerJoint ?? node;
      if (isNodeEmpty(name, node) || (innerJoint && isNodeEmpty(name, innerJoint))) {
        emptyBones.add(name);
      }
      sideOf.set(name, inferAppendageSide(name, source));
      if (trackSelfRef) registerRef(name, node);
      if (node.joint && typeof node.joint === 'object') registerRef(name, node.joint);
      if (node.object3D && typeof node.object3D === 'object') registerRef(name, node.object3D);
      if (node.sourceNode && typeof node.sourceNode === 'object') registerRef(name, node.sourceNode);
      if (innerJoint && innerJoint.object3D && typeof innerJoint.object3D === 'object') {
        registerRef(name, innerJoint.object3D);
      }
      if (source.parentId !== undefined) {
        hasParentInfo = true;
        parentOf.set(name, source.parentId === null ? null : isSafeKey(source.parentId) ? source.parentId : '');
      } else if (node.parentId !== undefined) {
        hasParentInfo = true;
        parentOf.set(name, node.parentId === null ? null : isSafeKey(node.parentId) ? node.parentId : '');
      } else if (Number.isInteger(source.parentIndex) || Number.isInteger(node.parentIndex)) {
        const pi = Number.isInteger(source.parentIndex) ? source.parentIndex : node.parentIndex;
        hasParentInfo = true;
        if (pi === -1) parentOf.set(name, null);
        else pendingParentIndex.push([name, pi]);
      } else if (source.parent !== undefined) {
        hasParentInfo = true;
        if (source.parent === null) {
          parentOf.set(name, null);
        } else if (typeof source.parent === 'object' && !hasOwnAccessor(source.parent, 'name') && !hasOwnAccessor(source.parent, 'userData')) {
          const ud = source.parent.userData;
          const canon =
            ud && typeof ud === 'object' && !hasOwnAccessor(ud, 'canonicalBoneId') && isSafeKey(ud.canonicalBoneId)
              ? ud.canonicalBoneId
              : null;
          parentOf.set(name, canon ?? (isSafeKey(source.parent.name) ? source.parent.name : ''));
        } else {
          parentOf.set(name, '');
        }
      }
    } else {
      sideOf.set(name, inferAppendageSide(name, null));
    }
    return true;
  };

  if (Array.isArray(rawJoints)) {
    if (!isDensePlainArray(rawJoints)) return { ok: false };
    hasJoints = true;
    for (let i = 0; i < rawJoints.length; i += 1) {
      const item = rawJoints[i];
      if (isSafeKey(item)) {
        register(item, null, false, i);
      } else if (item && typeof item === 'object' && !Array.isArray(item)) {
        if (!checkNodeAccessors(item)) return { ok: false };
        if (isSafeKey(item.name)) {
          if (!register(item.name, item, true, i)) return { ok: false };
        }
      }
    }
  } else if (rawJoints instanceof Set) {
    if (Object.getPrototypeOf(rawJoints) !== Set.prototype || Reflect.ownKeys(rawJoints).length !== 0) {
      return { ok: false };
    }
    hasJoints = true;
    let iter;
    try {
      iter = SET_PROTOTYPE_VALUES.call(rawJoints);
      for (const item of iter) {
        if (isSafeKey(item)) {
          register(item, null, false, null);
        } else if (item && typeof item === 'object' && !Array.isArray(item)) {
          if (!checkNodeAccessors(item)) return { ok: false };
          if (isSafeKey(item.name)) {
            if (!register(item.name, item, true, null)) return { ok: false };
          }
        }
      }
    } catch {
      return { ok: false };
    }
  } else if (rawJoints instanceof Map) {
    if (Object.getPrototypeOf(rawJoints) !== Map.prototype || Reflect.ownKeys(rawJoints).length !== 0) {
      return { ok: false };
    }
    hasJoints = true;
    try {
      for (const [key, node] of MAP_PROTOTYPE_ENTRIES.call(rawJoints)) {
        if (!isSafeKey(key)) continue;
        if (!register(key, node, true, null)) return { ok: false };
      }
    } catch {
      return { ok: false };
    }
  } else if (isPlainRecord(rawJoints) && !hasDangerousOwnKey(rawJoints)) {
    hasJoints = true;
    const keys = Reflect.ownKeys(rawJoints);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (typeof key !== 'string') return { ok: false };
      const desc = Object.getOwnPropertyDescriptor(rawJoints, key);
      if (!desc || !hasOwn(desc, 'value')) return { ok: false };
      // Skip non-enumerable data aliases (e.g. VoxelV3RigKernel wing_L_outer/wing_R_outer)
      // without invoking accessors or duplicating the underlying wrist joint.
      if (!desc.enumerable) continue;
      if (!isSafeKey(key)) continue;
      if (!register(key, desc.value, true, null)) return { ok: false };
    }
  } else {
    return { ok: false };
  }

  for (let i = 0; i < pendingParentIndex.length; i += 1) {
    const [name, pi] = pendingParentIndex[i];
    if (pi >= 0 && pi < indexedNames.length && isSafeKey(indexedNames[pi])) {
      parentOf.set(name, indexedNames[pi]);
    } else if (skelJoints && pi >= 0 && pi < skelJoints.length && isSafeKey(skelJoints[pi]?.name)) {
      parentOf.set(name, skelJoints[pi].name);
    } else {
      parentOf.set(name, '');
    }
  }

  return {
    ok: true,
    isCompiled,
    hasJoints,
    hasParentInfo,
    skeletonBrokenAppendages,
    jointNames,
    ambiguous,
    parentOf,
    emptyBones,
    sideOf,
    sharedRefBones,
  };
}

function inspectAppendageAncestry(bone, graph) {
  if (graph.ambiguous.has(bone)) {
    return { ok: false, reason: 'duplicate_bone', detail: `bone ${bone} is duplicated` };
  }
  if (!graph.jointNames.has(bone)) {
    return { ok: false, reason: 'missing_joint', detail: `missing bone ${bone}` };
  }
  if (graph.emptyBones.has(bone)) {
    return { ok: false, reason: 'empty_bone', detail: `bone ${bone} is empty` };
  }
  if (graph.sharedRefBones.has(bone)) {
    return { ok: false, reason: 'duplicate_bone', detail: `bone ${bone} shares node reference with another bone` };
  }
  if (!graph.hasParentInfo || !graph.parentOf.has(bone)) {
    return { ok: false, reason: 'missing_parent', detail: `bone ${bone} lacks parent information` };
  }
  const immediate = graph.parentOf.get(bone);
  if (immediate === null) {
    return { ok: false, reason: 'missing_parent', detail: `appendage bone ${bone} cannot be rootless` };
  }

  const hasNamedRoot = graph.jointNames.has('root');
  const ancestors = [];
  const visited = new Set([bone]);
  let cur = immediate;
  let depth = 0;
  while (cur !== null) {
    depth += 1;
    if (depth > MAX_PARENT_DEPTH || visited.has(cur)) {
      return { ok: false, reason: 'parent_cycle', detail: `cyclic parent link detected on ${bone}` };
    }
    visited.add(cur);
    if (graph.ambiguous.has(cur)) {
      return { ok: false, reason: 'duplicate_bone', detail: `ancestor bone ${cur} of ${bone} is duplicated` };
    }
    if (!cur || !graph.jointNames.has(cur)) {
      return { ok: false, reason: 'missing_parent', detail: `ancestor bone ${String(cur)} of ${bone} is missing` };
    }
    if (graph.emptyBones.has(cur)) {
      return { ok: false, reason: 'empty_bone', detail: `ancestor bone ${cur} of ${bone} is empty` };
    }
    ancestors.push(cur);
    if (cur === 'root') break;
    if (!graph.parentOf.has(cur)) {
      return { ok: false, reason: 'missing_parent', detail: `ancestor bone ${cur} of ${bone} lacks parent` };
    }
    const next = graph.parentOf.get(cur);
    if (next === null) {
      if (hasNamedRoot) {
        return { ok: false, reason: 'missing_parent', detail: `appendage bone ${bone} is disconnected from root` };
      }
      break;
    }
    cur = next;
  }
  const boneSide = graph.sideOf.get(bone) ?? 0;
  const parentSide = graph.sideOf.get(immediate) ?? 0;
  if (boneSide !== 0 && parentSide !== 0 && boneSide !== parentSide) {
    return { ok: false, reason: 'side_mismatch', detail: `bone ${bone} parent ${immediate} is on opposite side` };
  }
  return { ok: true, immediate, ancestors };
}

function decomposeAppendageSet(boneSet, parentOf) {
  const childrenByParent = new Map();
  const roots = [];
  const sorted = [...boneSet].sort(compareStr);
  for (let i = 0; i < sorted.length; i += 1) {
    const bone = sorted[i];
    const parent = parentOf.get(bone);
    if (parent !== null && parent !== undefined && boneSet.has(parent)) {
      let kids = childrenByParent.get(parent);
      if (!kids) {
        kids = [];
        childrenByParent.set(parent, kids);
      }
      kids.push(bone);
    } else {
      roots.push(bone);
    }
  }
  const paths = [];
  const walk = (start) => {
    const path = [];
    let cur = start;
    while (cur !== null) {
      path.push(cur);
      const kids = childrenByParent.get(cur);
      if (!kids || kids.length === 0) break;
      cur = kids[0];
      for (let i = 1; i < kids.length; i += 1) walk(kids[i]);
    }
    paths.push(freeze(path));
  };
  for (let i = 0; i < roots.length; i += 1) walk(roots[i]);
  paths.sort((a, b) => compareStr(a[0], b[0]));
  return freeze(paths);
}

function isTokenMatchingBone(token, boneLower) {
  return boneLower === token || boneLower.startsWith(`${token}_`);
}

function partitionAppendageChains(meta, brokenParts, rawBrokenParts) {
  const { chains, boneSet, parentOf, sideOf } = meta;
  if (chains.length === 0) {
    return {
      intactChains: EMPTY_ARRAY,
      brokenChains: EMPTY_ARRAY,
      bones: EMPTY_ARRAY,
      intactBones: EMPTY_ARRAY,
      brokenBones: EMPTY_ARRAY,
    };
  }
  const hasAnyBroken =
    (brokenParts && brokenParts.size > 0) || (rawBrokenParts && rawBrokenParts.size > 0);
  const allBonesSorted = freeze([...boneSet].sort(compareStr));
  if (!hasAnyBroken) {
    return {
      intactChains: chains,
      brokenChains: EMPTY_ARRAY,
      bones: allBonesSorted,
      intactBones: allBonesSorted,
      brokenBones: EMPTY_ARRAY,
    };
  }
  const allBroken =
    brokenParts.has('appendages') ||
    rawBrokenParts.has('appendages') ||
    rawBrokenParts.has('appendage');
  const leftBroken =
    rawBrokenParts.has('appendage_l') ||
    rawBrokenParts.has('appendages_l') ||
    rawBrokenParts.has('left_appendage') ||
    rawBrokenParts.has('left_appendages');
  const rightBroken =
    rawBrokenParts.has('appendage_r') ||
    rawBrokenParts.has('appendages_r') ||
    rawBrokenParts.has('right_appendage') ||
    rawBrokenParts.has('right_appendages');
  const tokens = [...rawBrokenParts];

  const intactChains = [];
  const brokenChains = [];
  const intactBones = [];
  const brokenBones = [];

  for (let i = 0; i < chains.length; i += 1) {
    const ch = chains[i];
    let chainSide = 0;
    for (let j = 0; j < ch.length; j += 1) {
      const s = sideOf.get(ch[j]) ?? 0;
      if (s !== 0) {
        chainSide = s;
        break;
      }
    }
    let isBroken =
      allBroken || (chainSide === -1 && leftBroken) || (chainSide === 1 && rightBroken);
    if (!isBroken && tokens.length > 0) {
      const checkList = [...ch];
      let cur = parentOf.get(ch[0]);
      let guard = 0;
      while (cur && boneSet.has(cur) && guard < MAX_PARENT_DEPTH) {
        checkList.push(cur);
        cur = parentOf.get(cur);
        guard += 1;
      }
      for (let bi = 0; bi < checkList.length && !isBroken; bi += 1) {
        const bl = checkList[bi].toLowerCase();
        for (let ti = 0; ti < tokens.length; ti += 1) {
          if (isTokenMatchingBone(tokens[ti], bl)) {
            isBroken = true;
            break;
          }
        }
      }
    }
    if (isBroken) {
      brokenChains.push(ch);
      for (let j = 0; j < ch.length; j += 1) brokenBones.push(ch[j]);
    } else {
      intactChains.push(ch);
      for (let j = 0; j < ch.length; j += 1) intactBones.push(ch[j]);
    }
  }

  intactBones.sort(compareStr);
  brokenBones.sort(compareStr);
  return {
    intactChains: intactChains.length === chains.length ? chains : freeze(intactChains),
    brokenChains: brokenChains.length === 0 ? EMPTY_ARRAY : freeze(brokenChains),
    bones: allBonesSorted,
    intactBones: intactBones.length === 0 ? EMPTY_ARRAY : freeze(intactBones),
    brokenBones: brokenBones.length === 0 ? EMPTY_ARRAY : freeze(brokenBones),
  };
}

function makeAppendageFailure(reason, gaps) {
  if (reason === 'missing_chain' && (!gaps || gaps.length === 0)) {
    return { result: EMPTY_APPENDAGE_RESULT, meta: null };
  }
  return {
    result: freeze({
      ok: false,
      reason,
      source: 'none',
      chains: EMPTY_ARRAY,
      intactChains: EMPTY_ARRAY,
      brokenChains: EMPTY_ARRAY,
      bones: EMPTY_ARRAY,
      intactBones: EMPTY_ARRAY,
      brokenBones: EMPTY_ARRAY,
      gaps: sortAppendageGaps(gaps),
    }),
    meta: null,
  };
}

function resolveAppendagesInternal(binding, brokenParts, rawBrokenParts) {
  if (!isPlainRecord(binding) || hasDangerousOwnKey(binding)) {
    return makeAppendageFailure('invalid_binding', [
      { scope: 'chain', target: 'appendages', reason: 'invalid_binding', detail: 'binding must be a plain object' },
    ]);
  }
  const chainsProp = readOwnDataProperty(binding, 'chains');
  const appChainsProp = readOwnDataProperty(binding, 'appendageChains');
  if (!chainsProp.ok || !appChainsProp.ok) {
    return makeAppendageFailure('invalid_binding', [
      { scope: 'chain', target: 'appendages', reason: 'invalid_binding', detail: 'binding.chains and binding.appendageChains must be enumerable data properties' },
    ]);
  }
  const rawChains = chainsProp.value;
  if (rawChains !== undefined && rawChains !== null) {
    if (!isPlainRecord(rawChains) || hasDangerousOwnKey(rawChains)) {
      return makeAppendageFailure('invalid_binding', [
        { scope: 'chain', target: 'appendages', reason: 'invalid_binding', detail: 'binding.chains must be a plain object' },
      ]);
    }
  }
  const flatProp = rawChains ? readOwnDataProperty(rawChains, 'appendages') : { ok: true, present: false, value: undefined };
  if (!flatProp.ok) {
    return makeAppendageFailure('invalid_binding', [
      { scope: 'chain', target: 'appendages', reason: 'invalid_binding', detail: 'binding.chains.appendages must be an enumerable data property' },
    ]);
  }

  const graph = readAppendageJointGraph(binding);
  if (!graph.ok) {
    return makeAppendageFailure('invalid_binding', [
      { scope: 'chain', target: 'appendages', reason: 'invalid_binding', detail: 'binding joints or skeleton are malformed or contain accessors' },
    ]);
  }

  const gaps = [];
  const rawAppChains = appChainsProp.value;
  const hasAppChains = rawAppChains !== undefined && rawAppChains !== null;
  const hasChainsObj = rawChains !== undefined && rawChains !== null;
  const hasFlat = flatProp.present && flatProp.value !== undefined;
  const flatVal = flatProp.value;

  const finalize = (chains, boneSet, source) => {
    const meta = { chains, boneSet, parentOf: graph.parentOf, sideOf: graph.sideOf };
    const part = partitionAppendageChains(meta, brokenParts, rawBrokenParts);
    const ok = part.intactChains.length > 0;
    return {
      result: freeze({
        ok,
        reason: ok ? null : 'broken_limb',
        source,
        chains,
        intactChains: part.intactChains,
        brokenChains: part.brokenChains,
        bones: part.bones,
        intactBones: part.intactBones,
        brokenBones: part.brokenBones,
        gaps: sortAppendageGaps(gaps),
      }),
      meta,
    };
  };

  // Mode 1: explicit / compiled appendageChains array of ordered disjoint paths.
  if (hasAppChains) {
    if (!isDensePlainArray(rawAppChains)) {
      return makeAppendageFailure('invalid_chain', [
        { scope: 'chain', target: 'appendages', reason: 'invalid_chain', detail: 'appendageChains must be a dense plain array' },
      ]);
    }
    let flatSet = null;
    if (hasFlat) {
      if (flatVal === null || flatVal === false) {
        if (rawAppChains.length > 0) {
          return makeAppendageFailure('coverage_mismatch', [
            { scope: 'chain', target: 'appendages', reason: 'coverage_mismatch', detail: 'appendageChains is non-empty while chains.appendages is disabled' },
          ]);
        }
        return makeAppendageFailure(graph.skeletonBrokenAppendages ? 'broken_chain' : 'missing_chain', []);
      }
      if (flatVal === true) {
        return makeAppendageFailure('invalid_chain', [
          { scope: 'chain', target: 'appendages', reason: 'invalid_chain', detail: 'chains.appendages cannot be boolean true' },
        ]);
      }
      if (!isDensePlainArray(flatVal) || flatVal.length === 0) {
        return makeAppendageFailure('invalid_chain', [
          { scope: 'chain', target: 'appendages', reason: 'invalid_chain', detail: 'chains.appendages must be a non-empty dense plain array' },
        ]);
      }
      flatSet = new Set();
      for (let i = 0; i < flatVal.length; i += 1) {
        const b = flatVal[i];
        if (!isSafeKey(b) || b === 'root') {
          return makeAppendageFailure('invalid_chain', [
            { scope: 'chain', target: 'appendages', reason: 'invalid_chain', detail: `invalid bone identifier at chains.appendages[${i}]` },
          ]);
        }
        if (flatSet.has(b)) {
          return makeAppendageFailure('duplicate_bone', [
            { scope: 'chain', target: b, reason: 'duplicate_bone', detail: `duplicate bone ${b} in chains.appendages` },
          ]);
        }
        flatSet.add(b);
      }
    } else if (hasChainsObj) {
      if (rawAppChains.length > 0) {
        return makeAppendageFailure('coverage_mismatch', [
          { scope: 'chain', target: 'appendages', reason: 'coverage_mismatch', detail: 'chains.appendages omitted while appendageChains is non-empty' },
        ]);
      }
      return makeAppendageFailure(graph.skeletonBrokenAppendages ? 'broken_chain' : 'missing_chain', []);
    }

    if (rawAppChains.length === 0) {
      if (flatSet && flatSet.size > 0) {
        return makeAppendageFailure('coverage_mismatch', [
          { scope: 'chain', target: 'appendages', reason: 'coverage_mismatch', detail: 'appendageChains is empty while chains.appendages is non-empty' },
        ]);
      }
      return makeAppendageFailure(graph.skeletonBrokenAppendages ? 'broken_chain' : 'missing_chain', []);
    }
    if (!graph.hasJoints) {
      return makeAppendageFailure('missing_joints', [
        { scope: 'chain', target: 'appendages', reason: 'missing_joints', detail: 'joints are required to verify appendageChains' },
      ]);
    }
    if (!graph.hasParentInfo) {
      return makeAppendageFailure('missing_parent', [
        { scope: 'chain', target: 'appendages', reason: 'missing_parent', detail: 'parent information is required to verify appendageChains' },
      ]);
    }

    const seenBones = new Set();
    const ancestorsByBone = new Map();
    const normalizedChains = [];
    for (let ci = 0; ci < rawAppChains.length; ci += 1) {
      const ch = rawAppChains[ci];
      if (!isDensePlainArray(ch) || ch.length === 0) {
        return makeAppendageFailure('invalid_chain', [
          { scope: 'chain', target: `appendages[${ci}]`, reason: 'invalid_chain', detail: 'each appendage chain must be a non-empty dense plain array' },
        ]);
      }
      let chainSide = 0;
      const copy = [];
      for (let bi = 0; bi < ch.length; bi += 1) {
        const bone = ch[bi];
        if (!isSafeKey(bone) || bone === 'root') {
          return makeAppendageFailure('invalid_chain', [
            { scope: 'chain', target: `appendages[${ci}]`, reason: 'invalid_chain', detail: `invalid bone identifier in appendageChains[${ci}][${bi}]` },
          ]);
        }
        if (seenBones.has(bone)) {
          return makeAppendageFailure('duplicate_bone', [
            { scope: 'chain', target: bone, reason: 'duplicate_bone', detail: `bone ${bone} appears more than once in appendageChains` },
          ]);
        }
        const anc = inspectAppendageAncestry(bone, graph);
        if (!anc.ok) {
          return makeAppendageFailure(anc.reason, [
            { scope: 'chain', target: bone, reason: anc.reason, detail: anc.detail },
          ]);
        }
        if (bi > 0 && anc.immediate !== ch[bi - 1]) {
          return makeAppendageFailure('broken_chain', [
            { scope: 'chain', target: bone, reason: 'broken_chain', detail: `${bone} parent is ${String(anc.immediate)}, expected ${ch[bi - 1]}` },
          ]);
        }
        const side = graph.sideOf.get(bone) ?? 0;
        if (side !== 0 && chainSide !== 0 && side !== chainSide) {
          return makeAppendageFailure('side_mismatch', [
            { scope: 'chain', target: bone, reason: 'side_mismatch', detail: `appendageChains[${ci}] mixes left and right bones` },
          ]);
        }
        if (side !== 0) chainSide = side;
        seenBones.add(bone);
        ancestorsByBone.set(bone, anc.ancestors);
        copy.push(bone);
      }
      normalizedChains.push(freeze(copy));
    }

    for (let ci = 0; ci < normalizedChains.length; ci += 1) {
      const headBone = normalizedChains[ci][0];
      const ancs = ancestorsByBone.get(headBone);
      if (ancs && ancs.length > 1 && !seenBones.has(ancs[0])) {
        for (let ai = 1; ai < ancs.length; ai += 1) {
          if (seenBones.has(ancs[ai])) {
            return makeAppendageFailure('broken_chain', [
              { scope: 'chain', target: headBone, reason: 'broken_chain', detail: `skipped intermediate parent ${ancs[0]} between ${ancs[ai]} and ${headBone}` },
            ]);
          }
        }
      }
    }

    if (flatSet !== null) {
      if (seenBones.size !== flatSet.size) {
        return makeAppendageFailure('coverage_mismatch', [
          { scope: 'chain', target: 'appendages', reason: 'coverage_mismatch', detail: 'appendageChains does not cover the exact same bone set as chains.appendages' },
        ]);
      }
      for (const bone of flatSet) {
        if (!seenBones.has(bone)) {
          return makeAppendageFailure('coverage_mismatch', [
            { scope: 'chain', target: bone, reason: 'coverage_mismatch', detail: `bone ${bone} in chains.appendages is missing from appendageChains` },
          ]);
        }
      }
    }

    normalizedChains.sort((a, b) => compareStr(a[0], b[0]));
    return finalize(freeze(normalizedChains), seenBones, graph.isCompiled ? 'compiled' : 'explicit');
  }

  // Mode 2: non-compiled self-reported flat chains.appendages array -> strict linear check.
  if (hasFlat) {
    if (flatVal === null || flatVal === false) {
      return makeAppendageFailure(graph.skeletonBrokenAppendages ? 'broken_chain' : 'missing_chain', []);
    }
    if (flatVal === true) {
      return makeAppendageFailure('invalid_chain', [
        { scope: 'chain', target: 'appendages', reason: 'invalid_chain', detail: 'chains.appendages cannot be boolean true' },
      ]);
    }
    if (!isDensePlainArray(flatVal) || flatVal.length === 0) {
      return makeAppendageFailure('invalid_chain', [
        { scope: 'chain', target: 'appendages', reason: 'invalid_chain', detail: 'chains.appendages must be a non-empty dense plain array' },
      ]);
    }
    if (!graph.hasJoints) {
      return makeAppendageFailure('missing_joints', [
        { scope: 'chain', target: 'appendages', reason: 'missing_joints', detail: 'joints are required to verify chains.appendages' },
      ]);
    }
    if (!graph.hasParentInfo) {
      return makeAppendageFailure('missing_parent', [
        { scope: 'chain', target: 'appendages', reason: 'missing_parent', detail: 'parent information is required to verify chains.appendages' },
      ]);
    }
    const seenBones = new Set();
    let chainSide = 0;
    const copy = [];
    for (let i = 0; i < flatVal.length; i += 1) {
      const bone = flatVal[i];
      if (!isSafeKey(bone) || bone === 'root') {
        return makeAppendageFailure('invalid_chain', [
          { scope: 'chain', target: 'appendages', reason: 'invalid_chain', detail: `invalid bone identifier at chains.appendages[${i}]` },
        ]);
      }
      if (seenBones.has(bone)) {
        return makeAppendageFailure('duplicate_bone', [
          { scope: 'chain', target: bone, reason: 'duplicate_bone', detail: `duplicate bone ${bone} in chains.appendages` },
        ]);
      }
      const anc = inspectAppendageAncestry(bone, graph);
      if (!anc.ok) {
        return makeAppendageFailure(anc.reason, [
          { scope: 'chain', target: bone, reason: anc.reason, detail: anc.detail },
        ]);
      }
      if (i > 0 && anc.immediate !== flatVal[i - 1]) {
        return makeAppendageFailure('broken_chain', [
          { scope: 'chain', target: bone, reason: 'broken_chain', detail: `${bone} parent is ${String(anc.immediate)}, expected ${flatVal[i - 1]}` },
        ]);
      }
      const side = graph.sideOf.get(bone) ?? 0;
      if (side !== 0 && chainSide !== 0 && side !== chainSide) {
        return makeAppendageFailure('side_mismatch', [
          { scope: 'chain', target: bone, reason: 'side_mismatch', detail: `chains.appendages mixes left and right bones` },
        ]);
      }
      if (side !== 0) chainSide = side;
      seenBones.add(bone);
      copy.push(bone);
    }
    return finalize(freeze([freeze(copy)]), seenBones, 'explicit');
  }

  // Mode 3: inferred from joints matching APPENDAGE_BONE_RE (isolates broken limbs).
  if (graph.skeletonBrokenAppendages) {
    return makeAppendageFailure('broken_chain', [
      { scope: 'chain', target: 'appendages', reason: 'broken_chain', detail: 'skeleton marks appendages as broken' },
    ]);
  }
  if (!graph.hasJoints) return { result: EMPTY_APPENDAGE_RESULT, meta: null };
  const candidates = [...new Set([...graph.jointNames, ...graph.ambiguous])]
    .filter((n) => APPENDAGE_BONE_RE.test(n))
    .sort(compareStr);
  if (candidates.length === 0) return { result: EMPTY_APPENDAGE_RESULT, meta: null };
  if (!graph.hasParentInfo) {
    return makeAppendageFailure('missing_parent', [
      { scope: 'chain', target: 'appendages', reason: 'missing_parent', detail: 'appendage inference requires joint parent information' },
    ]);
  }

  const validList = [];
  const ancestorsByBone = new Map();
  let firstReason = null;
  for (let i = 0; i < candidates.length; i += 1) {
    const bone = candidates[i];
    const anc = inspectAppendageAncestry(bone, graph);
    if (!anc.ok) {
      if (firstReason === null) firstReason = anc.reason;
      gaps.push({ scope: 'chain', target: bone, reason: anc.reason, detail: anc.detail });
      continue;
    }
    validList.push(bone);
    ancestorsByBone.set(bone, anc.ancestors);
  }

  validList.sort((a, b) => ancestorsByBone.get(a).length - ancestorsByBone.get(b).length || compareStr(a, b));
  const keptSet = new Set();
  for (let i = 0; i < validList.length; i += 1) {
    const bone = validList[i];
    const ancs = ancestorsByBone.get(bone);
    let skipped = false;
    if (ancs.length > 1 && !keptSet.has(ancs[0])) {
      for (let ai = 1; ai < ancs.length; ai += 1) {
        if (keptSet.has(ancs[ai])) {
          skipped = true;
          if (firstReason === null) firstReason = 'broken_chain';
          gaps.push({
            scope: 'chain',
            target: bone,
            reason: 'broken_chain',
            detail: `skipped intermediate parent ${ancs[0]} between ${ancs[ai]} and ${bone}`,
          });
          break;
        }
      }
    }
    if (!skipped) keptSet.add(bone);
  }

  if (keptSet.size === 0) {
    return makeAppendageFailure(firstReason ?? 'broken_chain', gaps);
  }
  const decomposed = decomposeAppendageSet(keptSet, graph.parentOf);
  return finalize(decomposed, keptSet, 'inferred');
}

function resolveAppendages(binding) {
  if (!isPlainRecord(binding) || hasDangerousOwnKey(binding)) {
    return makeAppendageFailure('invalid_binding', [
      { scope: 'chain', target: 'appendages', reason: 'invalid_binding', detail: 'binding must be a plain object' },
    ]).result;
  }
  const brokenParsed = readOwnBrokenParts(binding);
  if (!brokenParsed.ok) {
    return makeAppendageFailure('invalid_binding', [
      { scope: 'chain', target: 'appendages', reason: 'invalid_binding', detail: 'binding.brokenParts is invalid' },
    ]).result;
  }
  return resolveAppendagesInternal(binding, brokenParsed.value, brokenParsed.rawValue).result;
}

function readBinding(binding) {
  if (!isPlainRecord(binding) || hasDangerousOwnKey(binding)) return null;

  const entryId = isSafeKey(binding.entryId) ? resolveCanonicalAssetId(binding.entryId) : null;
  const rawArchetype = binding.archetype ?? binding.motionProfile?.archetype ?? binding.dna?.archetype ?? null;
  const archetype = normalizeArchetype(rawArchetype);
  const special = isSafeKey(binding.special) ? binding.special : null;

  const actionsBlock = isPlainRecord(binding.actions) ? binding.actions : null;
  const motionFit = isPlainRecord(binding.motionFit) ? binding.motionFit : null;
  const variantsBlock = isPlainRecord(binding.variants)
    ? binding.variants
    : isPlainRecord(actionsBlock?.variants)
      ? actionsBlock.variants
      : null;
  const wearable = isPlainRecord(binding.wearable) ? binding.wearable : null;

  const preset = isSafeKey(motionFit?.preset)
    ? motionFit.preset
    : isSafeKey(binding.preset)
      ? binding.preset
      : null;

  const hearing = isSafeKey(binding.hearing)
    ? binding.hearing
    : isSafeKey(variantsBlock?.hearing)
      ? variantsBlock.hearing
      : null;
  const handAction = isSafeKey(binding.handAction)
    ? binding.handAction
    : isSafeKey(variantsBlock?.handAction)
      ? variantsBlock.handAction
      : null;
  const shield = binding.shield === true || variantsBlock?.shield === true;
  const variantClips = toStringSet(variantsBlock?.clips);

  const hasAvailableList =
    binding.availableActions !== undefined ||
    binding.clips !== undefined ||
    actionsBlock?.standard !== undefined ||
    actionsBlock?.available !== undefined;
  const availableBase = new Set();
  for (const k of toStringSet(binding.availableActions)) availableBase.add(k);
  for (const k of toStringSet(binding.clips)) availableBase.add(k);
  for (const k of toStringSet(actionsBlock?.standard)) availableBase.add(k);
  for (const k of toStringSet(actionsBlock?.available)) availableBase.add(k);

  const implementations = new Set();
  for (const k of toStringSet(binding.implementations)) implementations.add(k);
  for (const k of toStringSet(binding.solvers)) implementations.add(k);

  // Joints (array of names/objects, Set, or map of name -> node).
  let hasJoints = false;
  const jointNames = new Set();
  const parentOf = new Map();
  const jointsProp = readOwnDataProperty(binding, 'joints');
  if (!jointsProp.ok) return null;
  const rawJointsVal = jointsProp.value;
  if (rawJointsVal !== undefined && rawJointsVal !== null) {
    if (Array.isArray(rawJointsVal)) {
      if (!isDensePlainArray(rawJointsVal)) return null;
      hasJoints = true;
      for (let i = 0; i < rawJointsVal.length; i += 1) {
        const item = rawJointsVal[i];
        if (isSafeKey(item)) {
          jointNames.add(item);
        } else if (isPlainRecord(item) && !hasOwnAccessor(item, 'name') && isSafeKey(item.name)) {
          if (hasOwnAccessor(item, 'parentId')) return null;
          jointNames.add(item.name);
          if (item.parentId !== undefined) parentOf.set(item.name, item.parentId);
        }
      }
    } else if (rawJointsVal instanceof Set) {
      hasJoints = true;
      for (const item of rawJointsVal) {
        if (isSafeKey(item)) {
          jointNames.add(item);
        } else if (isPlainRecord(item) && !hasOwnAccessor(item, 'name') && isSafeKey(item.name)) {
          if (hasOwnAccessor(item, 'parentId')) return null;
          jointNames.add(item.name);
          if (item.parentId !== undefined) parentOf.set(item.name, item.parentId);
        }
      }
    } else if (isPlainRecord(rawJointsVal)) {
      if (hasDangerousOwnKey(rawJointsVal)) return null;
      hasJoints = true;
      const jKeys = Reflect.ownKeys(rawJointsVal);
      for (let i = 0; i < jKeys.length; i += 1) {
        const name = jKeys[i];
        if (typeof name !== 'string') return null;
        const jDesc = Object.getOwnPropertyDescriptor(rawJointsVal, name);
        if (!jDesc || !hasOwn(jDesc, 'value')) return null;
        // Skip non-enumerable data aliases (e.g. VoxelV3RigKernel wing_L_outer/wing_R_outer)
        // without invoking accessors or duplicating the underlying wrist joint.
        if (!jDesc.enumerable) continue;
        if (!isSafeKey(name)) continue;
        jointNames.add(name);
        const node = jDesc.value;
        if (isPlainRecord(node) && !hasOwnAccessor(node, 'parentId') && node.parentId !== undefined) {
          parentOf.set(name, node.parentId);
        }
      }
    }
  }

  const brokenParsed = readOwnBrokenParts(binding);
  if (!brokenParsed.ok) return null;
  const brokenParts = brokenParsed.value;
  const rawBrokenParts = brokenParsed.rawValue;

  const rawChainsProp = readOwnDataProperty(binding, 'chains');
  if (!rawChainsProp.ok) return null;
  const rawChains = isPlainRecord(rawChainsProp.value) ? rawChainsProp.value : null;
  if (rawChains && hasDangerousOwnKey(rawChains)) return null;
  const appChainsProp = readOwnDataProperty(binding, 'appendageChains');
  if (!appChainsProp.ok) return null;
  const hasExplicitAppendages = Boolean(rawChains && hasOwn(rawChains, 'appendages'));
  if (hasExplicitAppendages && !readOwnDataProperty(rawChains, 'appendages').ok) return null;
  const hasAnatomy = hasJoints || rawChains !== null || motionFit !== null;
  const chains = new Set();
  const duplicateBilateral = new Set();
  const brokenChains = new Set();
  const explicitBones = new Map();

  if (rawChains) {
    for (const name of Object.keys(rawChains)) {
      if (!isSafeKey(name) || name === 'appendages') continue;
      const val = rawChains[name];
      if (val === true) {
        chains.add(name);
        continue;
      }
      if (val === false || val == null) continue;
      const parsed = readChainList(val, hasJoints, jointNames, parentOf);
      if (parsed.ok) {
        chains.add(name);
        explicitBones.set(name, parsed.bones);
      } else if (parsed.reason === 'broken_chain') {
        brokenChains.add(name);
      }
    }
  }

  let appendageMeta = null;
  let appendagesAllBroken = false;
  const appResolved = resolveAppendagesInternal(binding, brokenParts, rawBrokenParts);
  if (appResolved.result.reason === 'invalid_binding') return null;
  if (appResolved.result.chains.length > 0) {
    chains.add('appendages');
    appendageMeta = appResolved.meta;
    appendagesAllBroken = appResolved.result.intactChains.length === 0;
  } else if (APPENDAGE_BROKEN_CHAIN_REASONS.has(appResolved.result.reason)) {
    brokenChains.add('appendages');
  }

  const hasExplicit = (name) => rawChains !== null && hasOwn(rawChains, name);

  const checkBilateral = (pairName, leftName, rightName, inferLeft, inferRight) => {
    const leftBones = explicitBones.get(leftName) ?? null;
    const rightBones = explicitBones.get(rightName) ?? null;
    if (leftBones && rightBones) {
      if (hasOverlap(leftBones, rightBones)) {
        duplicateBilateral.add(pairName);
        duplicateBilateral.add(leftName);
        duplicateBilateral.add(rightName);
        chains.delete(pairName);
        chains.delete(leftName);
        chains.delete(rightName);
        return;
      }
      chains.add(pairName);
      return;
    }
    if (hasExplicit(leftName) || hasExplicit(rightName)) {
      chains.delete(pairName);
      return;
    }
    if (hasExplicit(pairName)) {
      if (pairName === 'ears' && explicitBones.has('ears') && explicitBones.get('ears').length < 2) {
        chains.delete('ears');
      }
      if (pairName === 'wings' && explicitBones.has('wings') && explicitBones.get('wings').length < 2) {
        chains.delete('wings');
      }
      return;
    }
    if (hasJoints && inferLeft() && inferRight()) chains.add(pairName);
  };

  // Standard joint-name inference when explicit chains are omitted.
  if (hasJoints) {
    const names = [...jointNames];
    const hasMatch = (re) => names.some((n) => re.test(n));
    if (!hasExplicit('head') && jointNames.has('head')) chains.add('head');
    if (!hasExplicit('neck') && (jointNames.has('neck') || hasMatch(/^neck_/))) chains.add('neck');
    if (!hasExplicit('jaw') && (jointNames.has('jaw') || jointNames.has('beak_lower'))) chains.add('jaw');
    if (!hasExplicit('torso') && hasMatch(/^(torso|chest|body|pelvis)(_|$)/)) chains.add('torso');
    if (!hasExplicit('spine') && hasMatch(/^(spine|segment)(_|$)/)) chains.add('spine');
    if (!hasExplicit('tail') && hasMatch(/^(tail|segment)(_|$)/)) chains.add('tail');
    if (!hasExplicit('core') && hasMatch(/^core(_|$)/)) chains.add('core');
    if (!hasExplicit('shell') && hasMatch(/^(shell|carapace|mantle)(_|$)/)) chains.add('shell');

    const legCount = names.filter((n) => /^leg_/.test(n)).length;
    if (!hasExplicit('legs') && legCount >= 2) chains.add('legs');
    if (!hasExplicit('hind_legs') && ((jointNames.has('leg_BL_upper') && jointNames.has('leg_BR_upper')) || (jointNames.has('leg_L_upper') && jointNames.has('leg_R_upper')))) {
      chains.add('hind_legs');
    }

    for (const side of ['L', 'R']) {
      const armKey = `arm_${side}`;
      if (hasExplicit(armKey)) continue;
      const upper = `arm_${side}_upper`;
      const lower = `arm_${side}_lower`;
      if (jointNames.has(upper) && jointNames.has(lower)) {
        if (parentOf.has(lower) && parentOf.get(lower) !== upper) {
          brokenChains.add(armKey);
        } else {
          chains.add(armKey);
        }
      }
    }
  }

  checkBilateral(
    'ears',
    'ear_L',
    'ear_R',
    () => jointNames.has('ear_L'),
    () => jointNames.has('ear_R')
  );
  if (binding.independentEars === false) chains.delete('ears');

  checkBilateral(
    'arms',
    'arm_L',
    'arm_R',
    () => chains.has('arm_L'),
    () => chains.has('arm_R')
  );
  if (duplicateBilateral.has('arms')) {
    chains.delete('arm_L');
    chains.delete('arm_R');
  }

  checkBilateral(
    'wings',
    'wing_L',
    'wing_R',
    () => [...jointNames].some((n) => /^wing_L(_|$)/.test(n)),
    () => [...jointNames].some((n) => /^wing_R(_|$)/.test(n))
  );

  if (binding.orientedTorso === true) chains.add('oriented_torso');
  if (motionFit?.contacts && Array.isArray(motionFit.contacts)) {
    const legContacts = motionFit.contacts.filter((c) => isPlainRecord(c) && c.id !== 'base' && Array.isArray(c.chain) && c.chain.length >= 2);
    if (!hasExplicit('legs') && legContacts.length >= 2) chains.add('legs');
    if (preset === 'gel' && !hasExplicit('core')) chains.add('core');
  }
  if (archetype === 'floating_ethereal' && !hasExplicit('core') && !hasExplicit('torso')) {
    chains.add('core');
  }

  // Anchors with explicit per-binding calibration aliases only.
  const anchorAliases = isPlainRecord(binding.anchorAliases) ? binding.anchorAliases : EMPTY_OBJECT;
  const anchors = new Set();
  const addAnchor = (raw) => {
    let id = null;
    if (isSafeKey(raw)) {
      id = raw;
    } else if (isPlainRecord(raw) && isSafeKey(raw.id)) {
      if (hasJoints && isSafeKey(raw.bone) && !jointNames.has(raw.bone)) return;
      id = raw.id;
    }
    if (!id) return;
    anchors.add(id);
    if (hasOwn(anchorAliases, id) && isSafeKey(anchorAliases[id])) {
      anchors.add(anchorAliases[id]);
    }
  };
  if (Array.isArray(binding.anchors) || binding.anchors instanceof Set) {
    for (const a of binding.anchors) addAnchor(a);
  }
  if (Array.isArray(motionFit?.anchors)) {
    for (const a of motionFit.anchors) addAnchor(a);
  }

  // Sockets (validated against parent bone when joints are supplied).
  const sockets = new Set();
  const addSocket = (raw) => {
    if (isSafeKey(raw)) {
      sockets.add(raw);
    } else if (isPlainRecord(raw) && isSafeKey(raw.socketId)) {
      if (hasJoints && isSafeKey(raw.parentBoneId) && !jointNames.has(raw.parentBoneId)) return;
      sockets.add(raw.socketId);
    }
  };
  if (Array.isArray(binding.sockets) || binding.sockets instanceof Set) {
    for (const s of binding.sockets) addSocket(s);
  }
  if (Array.isArray(wearable?.socketIds)) {
    for (const s of wearable.socketIds) addSocket(s);
  }
  if (Array.isArray(wearable?.sockets)) {
    for (const s of wearable.sockets) addSocket(s);
  }

  const equipment = toStringSet(binding.equipment);
  const authorizedSkills = toStringSet(binding.authorizedSkills);
  const occupiedHands = new Map();
  readOccupiedHands(binding.occupiedHands, occupiedHands);

  const aliases = {};
  if (isPlainRecord(actionsBlock?.aliases)) {
    for (const [k, v] of Object.entries(actionsBlock.aliases)) {
      if (isSafeKey(k)) aliases[k] = v;
    }
  }
  if (isPlainRecord(binding.aliases)) {
    for (const [k, v] of Object.entries(binding.aliases)) {
      if (isSafeKey(k)) aliases[k] = v;
    }
  }
  const hasDangerousAliasKey =
    (isPlainRecord(binding.aliases) && [...DANGEROUS_KEYS].some((k) => hasOwn(binding.aliases, k))) ||
    (isPlainRecord(actionsBlock?.aliases) && [...DANGEROUS_KEYS].some((k) => hasOwn(actionsBlock.aliases, k)));

  const customMappings = isPlainRecord(actionsBlock?.mappings) ? actionsBlock.mappings : null;
  const legacyWrappers = isPlainRecord(binding.legacyWrappers) ? binding.legacyWrappers : null;

  return {
    entryId,
    rawArchetype,
    archetype,
    special,
    preset,
    hearing,
    handAction,
    shield,
    variantClips,
    hasAvailableList,
    availableBase,
    implementations,
    hasJoints,
    hasAnatomy,
    jointNames,
    parentOf,
    chains,
    duplicateBilateral,
    brokenChains,
    brokenParts,
    rawBrokenParts,
    appendageMeta,
    appendagesAllBroken,
    anchors,
    sockets,
    equipment,
    authorizedSkills,
    occupiedHands,
    aliases,
    hasDangerousAliasKey,
    customMappings,
    legacyWrappers,
  };
}

function readContext(raw) {
  if (raw === undefined || raw === null) {
    return { ok: true, value: EMPTY_OBJECT, brokenParts: EMPTY_SET, rawBrokenParts: EMPTY_SET };
  }
  if (!isPlainRecord(raw) || hasDangerousOwnKey(raw)) return { ok: false, reason: 'invalid_context' };
  const brokenParsed = readOwnBrokenParts(raw);
  if (!brokenParsed.ok) return { ok: false, reason: 'invalid_context' };
  return { ok: true, value: raw, brokenParts: brokenParsed.value, rawBrokenParts: brokenParsed.rawValue };
}

function validateTimeline(timeline) {
  if (!isPlainRecord(timeline)) return { ok: false, reason: 'missing_timeline' };
  const { startMs, activeAtMs, recoverAtMs, endMs, elapsedMs } = timeline;
  const nums = [startMs, activeAtMs, recoverAtMs, endMs, elapsedMs];
  if (!nums.every((n) => typeof n === 'number' && Number.isFinite(n))) {
    return { ok: false, reason: 'invalid_timeline' };
  }
  if (!(startMs <= activeAtMs && activeAtMs <= recoverAtMs && recoverAtMs <= endMs && endMs > startMs && elapsedMs >= 0)) {
    return { ok: false, reason: 'invalid_timeline' };
  }
  return { ok: true, startMs, activeAtMs, recoverAtMs, endMs, elapsedMs };
}

function mapLocalToPhase(local, timing, doneWhenEnd) {
  const { enter, hold, exit, duration } = timing;
  if (duration <= 0) return { phase: 'exit', u: 1, done: doneWhenEnd };
  if (enter > 0 && local < enter) return { phase: 'enter', u: local / enter, done: false };
  if (hold > 0 && local < enter + hold) return { phase: 'hold', u: (local - enter) / hold, done: false };
  if (exit > 0 && local < duration) return { phase: 'exit', u: (local - enter - hold) / exit, done: false };
  if (doneWhenEnd) return { phase: 'exit', u: 1, done: true };
  return { phase: enter > 0 ? 'enter' : 'hold', u: 0, done: false };
}

function samplePhase(keyOrEntry, context = EMPTY_OBJECT) {
  let entry = null;
  if (isSafeKey(keyOrEntry) && hasOwn(ALL_ENTRIES, keyOrEntry)) {
    entry = ALL_ENTRIES[keyOrEntry];
  } else if (isPlainRecord(keyOrEntry) && isPlainRecord(keyOrEntry.timing)) {
    entry = keyOrEntry;
  }
  if (!entry) return freeze({ ok: false, reason: 'unknown_action' });
  const ctxParsed = readContext(context);
  if (!ctxParsed.ok) return freeze({ ok: false, reason: ctxParsed.reason });
  const ctx = ctxParsed.value;
  const { mode, timing } = entry;

  const explicitPhase = ctx.phase !== undefined ? ctx.phase : ctx.stage;
  if (explicitPhase !== undefined && explicitPhase !== null) {
    if (typeof explicitPhase !== 'string' || !PHASE_SET.has(explicitPhase)) {
      return freeze({ ok: false, reason: 'invalid_phase' });
    }
    let u = 0;
    if (ctx.u !== undefined && ctx.u !== null) {
      if (typeof ctx.u !== 'number' || !Number.isFinite(ctx.u) || ctx.u < 0 || ctx.u > 1) {
        return freeze({ ok: false, reason: 'invalid_phase' });
      }
      u = ctx.u;
    } else if (explicitPhase === 'hold' && timing.hold === 0) {
      u = 1;
    }
    return freeze({
      ok: true,
      phase: explicitPhase,
      u,
      done: mode === 'once' && explicitPhase === 'exit' && u >= 1,
      cycle: 0,
      mode,
      timing,
    });
  }

  if (ctx.timeline !== undefined && ctx.timeline !== null) {
    const tl = validateTimeline(ctx.timeline);
    if (!tl.ok) return freeze({ ok: false, reason: tl.reason });
    const now = tl.startMs + tl.elapsedMs;
    let phase = 'exit';
    let u = 1;
    let done = false;
    if (now < tl.activeAtMs && tl.activeAtMs > tl.startMs) {
      phase = 'enter';
      u = (now - tl.startMs) / (tl.activeAtMs - tl.startMs);
    } else if (now < tl.recoverAtMs && tl.recoverAtMs > tl.activeAtMs) {
      phase = 'hold';
      u = (now - tl.activeAtMs) / (tl.recoverAtMs - tl.activeAtMs);
    } else if (now < tl.endMs && tl.endMs > tl.recoverAtMs) {
      phase = 'exit';
      u = (now - tl.recoverAtMs) / (tl.endMs - tl.recoverAtMs);
    } else {
      phase = 'exit';
      u = 1;
      done = true;
    }
    return freeze({ ok: true, phase, u, done: mode === 'once' && done, cycle: 0, mode, timing });
  }

  let elapsed = ctx.elapsed !== undefined ? ctx.elapsed : ctx.actionElapsed;
  if (elapsed === undefined && ctx.startSimMs !== undefined && ctx.nowSimMs !== undefined) {
    if (typeof ctx.startSimMs !== 'number' || !Number.isFinite(ctx.startSimMs) ||
        typeof ctx.nowSimMs !== 'number' || !Number.isFinite(ctx.nowSimMs)) {
      return freeze({ ok: false, reason: 'invalid_phase' });
    }
    elapsed = (ctx.nowSimMs - ctx.startSimMs) / 1000;
  }

  if (elapsed !== undefined && elapsed !== null) {
    if (typeof elapsed !== 'number' || !Number.isFinite(elapsed) || elapsed < 0) {
      return freeze({ ok: false, reason: 'invalid_phase' });
    }
    if (mode === 'loop' && timing.duration > 0) {
      let offsetSec = 0;
      if (ctx.phaseOffset !== undefined && ctx.phaseOffset !== null) {
        if (typeof ctx.phaseOffset !== 'number' || !Number.isFinite(ctx.phaseOffset)) {
          return freeze({ ok: false, reason: 'invalid_phase' });
        }
        offsetSec = ctx.phaseOffset * timing.duration;
      } else if (ctx.phaseRad !== undefined && ctx.phaseRad !== null) {
        if (typeof ctx.phaseRad !== 'number' || !Number.isFinite(ctx.phaseRad)) {
          return freeze({ ok: false, reason: 'invalid_phase' });
        }
        offsetSec = (ctx.phaseRad / (2 * Math.PI)) * timing.duration;
      }
      const shifted = elapsed + offsetSec;
      const cycle = Math.floor(shifted / timing.duration);
      const local = ((shifted % timing.duration) + timing.duration) % timing.duration;
      const mapped = mapLocalToPhase(local, timing, false);
      return freeze({ ok: true, phase: mapped.phase, u: mapped.u, done: false, cycle, mode, timing });
    }
    const mapped = mapLocalToPhase(elapsed, timing, true);
    return freeze({ ok: true, phase: mapped.phase, u: mapped.u, done: mapped.done, cycle: 0, mode, timing });
  }

  if (ctx.u !== undefined && ctx.u !== null) {
    if (typeof ctx.u !== 'number' || !Number.isFinite(ctx.u) || ctx.u < 0 || ctx.u > 1) {
      return freeze({ ok: false, reason: 'invalid_phase' });
    }
    const phase = timing.enter > 0 ? 'enter' : 'hold';
    return freeze({ ok: true, phase, u: ctx.u, done: false, cycle: 0, mode, timing });
  }

  const phase = timing.enter > 0 ? 'enter' : 'hold';
  return freeze({ ok: true, phase, u: 0, done: false, cycle: 0, mode, timing });
}

function resolveAlias(key, extraAliases) {
  if (!isSafeKey(key)) {
    const reason = typeof key === 'string' && DANGEROUS_KEYS.has(key) ? 'dangerous_key' : 'invalid_request';
    return freeze({ ok: false, reason, key, chain: EMPTY_ARRAY });
  }
  const hasExtra = isPlainRecord(extraAliases);
  const visited = new Set([key]);
  const chain = [key];
  let current = key;

  for (let step = 0; step <= MAX_ALIAS_DEPTH; step += 1) {
    const inExtra = hasExtra && hasOwn(extraAliases, current);
    if (inExtra && isReservedShadowKey(current)) {
      return freeze({ ok: false, reason: 'alias_shadows_standard', key: current, chain: freeze(chain) });
    }
    let next;
    if (inExtra) {
      next = extraAliases[current];
    } else if (hasOwn(STANDARD_ALIASES, current)) {
      next = STANDARD_ALIASES[current];
    } else {
      return freeze({ ok: true, key: current, chain: freeze(chain) });
    }

    if (!isSafeKey(next)) {
      const reason = typeof next === 'string' && DANGEROUS_KEYS.has(next) ? 'dangerous_key' : 'invalid_alias';
      return freeze({ ok: false, reason, key: current, chain: freeze(chain) });
    }
    if (visited.has(next)) {
      chain.push(next);
      return freeze({ ok: false, reason: 'alias_cycle', key: next, chain: freeze(chain) });
    }
    if (step === MAX_ALIAS_DEPTH) {
      return freeze({ ok: false, reason: 'alias_cycle', key: next, chain: freeze(chain) });
    }
    visited.add(next);
    chain.push(next);
    current = next;
  }
  return freeze({ ok: false, reason: 'alias_cycle', key: current, chain: freeze(chain) });
}

function validateAliases(extraAliases) {
  if (!isPlainRecord(extraAliases)) return freeze({ ok: false, reason: 'invalid_alias', key: null, chain: EMPTY_ARRAY });
  for (const key of DANGEROUS_KEYS) {
    if (hasOwn(extraAliases, key)) return freeze({ ok: false, reason: 'dangerous_key', key, chain: EMPTY_ARRAY });
  }
  const resolved = {};
  for (const key of Object.keys(extraAliases)) {
    const res = resolveAlias(key, extraAliases);
    if (!res.ok) return res;
    if (!hasOwn(ALL_ENTRIES, res.key) && !hasOwn(LEGACY_WRAPPERS, res.key)) {
      return freeze({ ok: false, reason: 'unknown_action', key: res.key, chain: res.chain });
    }
    resolved[key] = res.key;
  }
  return freeze({ ok: true, aliases: freeze(resolved) });
}

function hasImplementation(entry, b) {
  if (entry.category === 'base') {
    if (b.hasAvailableList) return b.availableBase.has(entry.key);
    return b.implementations.has(entry.key) || b.implementations.has('base') || b.implementations.has('core');
  }
  if (entry.category === 'variant') {
    return (
      b.implementations.has(entry.key) ||
      b.implementations.has(entry.solver) ||
      b.implementations.has('motion_variants')
    );
  }
  return b.implementations.has(entry.key) || b.implementations.has(entry.solver);
}

function verifyLegacyWrapperParsed(key, b) {
  if (!hasOwn(LEGACY_WRAPPERS, key)) return freeze({ ok: false, reason: 'unknown_action' });
  const spec = LEGACY_WRAPPERS[key];
  if (!b.entryId || !hasOwn(spec.allowedEntries, b.entryId)) {
    return freeze({ ok: false, reason: 'unproven_wrapper' });
  }
  const proof = b.legacyWrappers && hasOwn(b.legacyWrappers, key) ? b.legacyWrappers[key] : null;
  if (!isPlainRecord(proof) || proof.verified !== true) {
    return freeze({ ok: false, reason: 'unproven_wrapper' });
  }
  const expectedTarget = spec.allowedEntries[b.entryId];
  if (proof.target !== expectedTarget) {
    return freeze({ ok: false, reason: 'unproven_wrapper' });
  }
  if (expectedTarget === 'special' && b.special !== null && b.special !== key) {
    return freeze({ ok: false, reason: 'unproven_wrapper' });
  }
  return freeze({
    ok: true,
    key,
    kind: spec.kind,
    target: expectedTarget,
    entryId: b.entryId,
    proofKind: spec.proofKind,
  });
}

function handIsBlocked(hand, occupied, allowedItem) {
  if (!occupied.has(hand)) return false;
  const occupant = occupied.get(hand);
  return !(allowedItem && occupant === allowedItem);
}

function isChainBroken(name, brokenParts, b = null) {
  if (name === 'oriented_torso') return brokenParts.has('torso');
  if (name === 'hind_legs') return brokenParts.has('legs');
  if (name === 'appendages') {
    if (b && !b.chains.has('appendages')) return false;
    return Boolean((b && b.appendagesAllBroken) || brokenParts.has('appendages'));
  }
  return brokenParts.has(name);
}

function isIntactChain(name, b) {
  if (name === 'oriented_torso') {
    return b.chains.has('oriented_torso') && !isChainBroken(name, b.brokenParts, b);
  }
  if (name === 'hind_legs') {
    return (b.chains.has('hind_legs') || b.chains.has('legs')) && !isChainBroken(name, b.brokenParts, b);
  }
  return b.chains.has(name) && !isChainBroken(name, b.brokenParts, b);
}

function getFreeHands(b, occupied, allowedItem) {
  const free = [];
  for (const hand of ['arm_R', 'arm_L']) {
    if (isIntactChain(hand, b) && !handIsBlocked(hand, occupied, allowedItem)) {
      free.push(hand);
    }
  }
  return free;
}

function mapChainToChannel(name) {
  if (name === 'oriented_torso') return 'torso';
  if (name === 'hind_legs') return 'legs';
  return CHANNEL_SET.has(name) ? name : null;
}

function evaluateEntry(entry, b, ctx) {
  // Check base registration / availability first.
  if (!hasImplementation(entry, b)) {
    const reason = entry.category === 'base' && b.hasAvailableList ? 'not_available' : 'unregistered_implementation';
    return { ok: false, reason };
  }

  // Wagon never performs creature animations unless explicitly registered as base.
  if (b.rawArchetype === 'wagon' && entry.category !== 'base') {
    return { ok: false, reason: 'incompatible_archetype' };
  }

  // Environment check (aquatic rigs retain legacy walk/run slots in water per CreatureActions).
  if (ctx.environment !== undefined && ctx.environment !== null) {
    if (!isSafeKey(ctx.environment)) return { ok: false, reason: 'incompatible_environment' };
    const aquaticLegacyTravel =
      entry.category === 'base' &&
      (entry.key === 'walk' || entry.key === 'run') &&
      b.archetype === 'aquatic' &&
      ctx.environment === 'water';
    if (!aquaticLegacyTravel && !entry.environments.includes('any') && !entry.environments.includes(ctx.environment)) {
      return { ok: false, reason: 'incompatible_environment', missing: [ctx.environment] };
    }
  }

  // Archetype check.
  if (entry.archetypes) {
    if (!b.archetype || !entry.archetypes.includes(b.archetype)) {
      return { ok: false, reason: 'incompatible_archetype', missing: [...entry.archetypes] };
    }
  }

  // MotionFit preset check.
  if (entry.presets) {
    if (!b.preset || !entry.presets.includes(b.preset)) {
      return { ok: false, reason: 'missing_preset', missing: [...entry.presets] };
    }
  }

  // Hearing variant binding check.
  if (entry.requiresHearing) {
    if (!b.hearing || !HEARING_HABIT_SET.has(b.hearing)) {
      return { ok: false, reason: 'missing_hearing' };
    }
    if (b.duplicateBilateral.has('ears')) {
      return { ok: false, reason: 'duplicate_bilateral_bone', missing: ['ears'] };
    }
    if (!isIntactChain('ears', b)) {
      return { ok: false, reason: 'missing_independent_ears', missing: ['ear_L', 'ear_R'] };
    }
  }

  // Hand-action variant binding check.
  if (entry.requiresHandAction) {
    if (!b.handAction || !hasOwn(HAND_ACTION_CLIPS, b.handAction)) {
      return { ok: false, reason: 'missing_hand_action' };
    }
    if (!HAND_ACTION_CLIPS[b.handAction].includes(entry.key)) {
      return { ok: false, reason: 'incompatible_hand_action', missing: [entry.key] };
    }
    if (b.variantClips.size > 0 && !b.variantClips.has(entry.key)) {
      return { ok: false, reason: 'not_available', missing: [entry.key] };
    }
  }

  const occupied = new Map(b.occupiedHands);
  readOccupiedHands(ctx.occupiedHands, occupied);

  const equipment = new Set(b.equipment);
  for (const item of toStringSet(ctx.equipment)) equipment.add(item);
  if (isSafeKey(ctx.prop)) equipment.add(ctx.prop);

  const authorizedSkills = new Set(b.authorizedSkills);
  for (const skill of toStringSet(ctx.authorizedSkills)) authorizedSkills.add(skill);
  if (isSafeKey(ctx.skillId)) authorizedSkills.add(ctx.skillId);

  const activeChannels = new Set();
  const omittedChannels = new Set();
  const usedChains = [];

  const checkHandRequirement = (hand) => {
    if (b.duplicateBilateral.has(hand)) return 'duplicate_bilateral_bone';
    if (b.brokenChains.has(hand)) return 'broken_chain';
    if (isChainBroken(hand, b.brokenParts)) return 'broken_limb';
    if (!b.chains.has(hand)) return 'missing_chain';
    return null;
  };

  // Required allChains.
  for (const chain of entry.allChains) {
    if (chain === 'free_hand') {
      const free = getFreeHands(b, occupied, entry.allowedHandItem);
      if (free.length === 0) {
        const hasAnyArm = b.chains.has('arm_R') || b.chains.has('arm_L');
        const hasBroken = b.brokenParts.has('arm_R') || b.brokenParts.has('arm_L');
        const hasBrokenChain = b.brokenChains.has('arm_R') || b.brokenChains.has('arm_L');
        const hasDup = b.duplicateBilateral.has('arm_R') || b.duplicateBilateral.has('arm_L');
        const reason = hasDup
          ? 'duplicate_bilateral_bone'
          : hasAnyArm && !hasBroken
            ? 'hand_occupied'
            : hasAnyArm && b.brokenParts.has('arm_R') && b.brokenParts.has('arm_L')
              ? 'broken_limb'
              : hasAnyArm && (occupied.has('arm_R') || occupied.has('arm_L'))
                ? 'hand_occupied'
                : hasBroken
                  ? 'broken_limb'
                  : hasBrokenChain
                    ? 'broken_chain'
                    : 'missing_hand';
        return { ok: false, reason, missing: ['free_hand'] };
      }
      activeChannels.add(free[0]);
      usedChains.push(free[0]);
      continue;
    }
    if (chain === 'arm_L' || chain === 'arm_R') {
      const err = checkHandRequirement(chain);
      if (err) return { ok: false, reason: err, missing: [chain] };
      activeChannels.add(chain);
      usedChains.push(chain);
      continue;
    }
    if (b.duplicateBilateral.has(chain)) {
      return { ok: false, reason: 'duplicate_bilateral_bone', missing: [chain] };
    }
    if (b.brokenChains.has(chain)) {
      return { ok: false, reason: 'broken_chain', missing: [chain] };
    }
    if (isChainBroken(chain, b.brokenParts, b)) {
      return { ok: false, reason: 'broken_limb', missing: [chain] };
    }
    if (!isIntactChain(chain, b)) {
      const reason = chain === 'ears' ? 'missing_independent_ears' : 'missing_chain';
      return { ok: false, reason, missing: [chain] };
    }
    usedChains.push(chain);
    const ch = mapChainToChannel(chain);
    if (ch) activeChannels.add(ch);
  }

  // Required anyChains (at least one).
  if (entry.anyChains.length > 0) {
    let matched = null;
    let sawOccupied = false;
    let sawBroken = false;
    let sawBrokenChain = false;
    for (const chain of entry.anyChains) {
      if (chain === 'free_hand') {
        const free = getFreeHands(b, occupied, entry.allowedHandItem);
        if (free.length > 0) {
          matched = free[0];
          break;
        }
        if (isIntactChain('arm_R', b) || isIntactChain('arm_L', b)) sawOccupied = true;
        if (b.brokenParts.has('arm_R') || b.brokenParts.has('arm_L')) sawBroken = true;
        continue;
      }
      if (isIntactChain(chain, b)) {
        matched = chain;
        break;
      }
      if (isChainBroken(chain, b.brokenParts, b)) sawBroken = true;
      if (b.brokenChains.has(chain)) sawBrokenChain = true;
    }
    if (!matched) {
      const reason = sawOccupied
        ? 'hand_occupied'
        : sawBroken
          ? 'broken_limb'
          : sawBrokenChain
            ? 'broken_chain'
            : 'missing_chain';
      return { ok: false, reason, missing: [...entry.anyChains] };
    }
    usedChains.push(matched);
    const ch = mapChainToChannel(matched);
    if (ch) activeChannels.add(ch);
  }

  // Required secondary chains (at least one).
  if (entry.anySecondaryChains.length > 0) {
    let matched = null;
    for (const chain of entry.anySecondaryChains) {
      if (isIntactChain(chain, b)) {
        matched = chain;
        break;
      }
    }
    if (!matched) {
      return { ok: false, reason: 'missing_chain', missing: [...entry.anySecondaryChains] };
    }
    usedChains.push(matched);
    const ch = mapChainToChannel(matched);
    if (ch) activeChannels.add(ch);
  }

  // Hand occupancy checks for two-handed or left-hand equipment.
  if (entry.requiresBothHandsFree) {
    for (const hand of ['arm_L', 'arm_R']) {
      if (handIsBlocked(hand, occupied, entry.allowedHandItem)) {
        return { ok: false, reason: 'hand_occupied', missing: [hand] };
      }
    }
  }
  if (entry.requiresLeftHandFree) {
    if (handIsBlocked('arm_L', occupied, entry.allowedHandItem)) {
      return { ok: false, reason: 'hand_occupied', missing: ['arm_L'] };
    }
  }

  // Anchor check.
  if (entry.anyAnchors.length > 0) {
    const found = entry.anyAnchors.some((a) => b.anchors.has(a));
    if (!found) return { ok: false, reason: 'missing_anchor', missing: [...entry.anyAnchors] };
  }

  // Socket check.
  if (entry.anySockets.length > 0) {
    const found = entry.anySockets.some((s) => b.sockets.has(s));
    if (!found) return { ok: false, reason: 'missing_socket', missing: [...entry.anySockets] };
  }

  // Equipment check.
  if (entry.equipment) {
    if (!equipment.has(entry.equipment)) {
      return { ok: false, reason: 'missing_equipment', missing: [entry.equipment] };
    }
  }

  // Authorized skill check.
  if (entry.authorizedSkills.length > 0) {
    const authorized = entry.authorizedSkills.some((s) => authorizedSkills.has(s));
    if (!authorized) {
      return { ok: false, reason: 'unauthorized_skill', missing: [...entry.authorizedSkills] };
    }
  }

  // Runtime context checks.
  let previewOnly = false;
  const hasTarget =
    ctx.target != null ||
    ctx.targetLocal != null ||
    ctx.targetId != null ||
    ctx.anchorId != null ||
    isValidVec3(ctx.surface?.at);
  for (const req of entry.context) {
    if (req === 'target' || req === 'public_target') {
      if (ctx.targetLost === true || !hasTarget) return { ok: false, reason: 'missing_target' };
      if (ctx.targetVisible === false) return { ok: false, reason: 'target_not_visible' };
      if (req === 'public_target' && ctx.isPublic === false) {
        return { ok: false, reason: 'target_not_public' };
      }
    } else if (req === 'source_active') {
      if (ctx.sourceLost === true || ctx.targetLost === true) {
        return { ok: false, reason: 'missing_source' };
      }
    } else if (req === 'surface') {
      const checked = validateSurface(ctx.surface, ctx.allowPreviewGauge);
      if (!checked.ok) return { ok: false, reason: checked.reason };
      if (checked.previewOnly) previewOnly = true;
    } else if (req === 'surface_or_target') {
      if (ctx.surface != null) {
        const checked = validateSurface(ctx.surface, ctx.allowPreviewGauge);
        if (!checked.ok) return { ok: false, reason: checked.reason };
        if (checked.previewOnly) previewOnly = true;
      } else if (!hasTarget) {
        return { ok: false, reason: 'missing_surface' };
      } else if (ctx.targetVisible === false) {
        return { ok: false, reason: 'target_not_visible' };
      }
    } else if (req === 'reachable') {
      if (ctx.reachable === false) return { ok: false, reason: 'target_unreachable' };
    } else if (req === 'food') {
      if (ctx.hasFood === false) return { ok: false, reason: 'missing_food' };
    } else if (req === 'support') {
      if (ctx.hasSupport === false) return { ok: false, reason: 'missing_support' };
      if (ctx.environment === 'air' && ctx.surface == null && ctx.hasSupport !== true) {
        return { ok: false, reason: 'missing_support' };
      }
    } else if (req === 'ceiling_support') {
      if (ctx.surface != null) {
        const checked = validateSurface(ctx.surface, ctx.allowPreviewGauge);
        if (!checked.ok) return { ok: false, reason: checked.reason };
        if (checked.previewOnly) previewOnly = true;
      } else if (ctx.ceilingSupport !== true && ctx.anchorId == null) {
        return { ok: false, reason: 'missing_support' };
      }
    } else if (req === 'web_anchor') {
      if (ctx.webAnchor == null && !hasTarget) return { ok: false, reason: 'missing_anchor' };
    } else if (req === 'nest') {
      if (ctx.nest == null && ctx.anchorId == null && ctx.surface == null) {
        return { ok: false, reason: 'missing_anchor' };
      }
    } else if (req === 'load') {
      if (ctx.hasLoad === false || (ctx.load == null && ctx.hasLoad !== true && ctx.harness == null)) {
        return { ok: false, reason: 'missing_load' };
      }
    } else if (req === 'landing') {
      if (ctx.landing == null && ctx.landingPoint == null && ctx.displacementReceipt == null) {
        return { ok: false, reason: 'missing_landing' };
      }
    } else if (req === 'horn_evidence') {
      if (ctx.publicEvidence === false) return { ok: false, reason: 'missing_evidence' };
    } else if (req === 'timeline') {
      const tl = validateTimeline(ctx.timeline);
      if (!tl.ok) return { ok: false, reason: tl.reason };
    }
  }

  // Assemble actual active channels strictly from verified anatomy.
  if (entry.category === 'base') {
    if (!b.hasAnatomy) {
      for (const ch of entry.channels) activeChannels.add(ch);
    } else {
      for (const ch of entry.channels) {
        if (isIntactChain(ch, b)) activeChannels.add(ch);
      }
      if (activeChannels.size === 0) {
        if (isIntactChain('core', b)) activeChannels.add('core');
        else if (isIntactChain('spine', b)) activeChannels.add('spine');
        else if (isIntactChain('torso', b)) activeChannels.add('torso');
        else activeChannels.add(entry.channels[0] ?? 'torso');
      }
    }
  } else {
    for (const ch of entry.channels) {
      if (ch === 'torso' && !isIntactChain('torso', b) && isIntactChain('spine', b)) {
        activeChannels.add('spine');
      } else if (isIntactChain(ch, b) || (ch === 'torso' && entry.category === 'variant')) {
        activeChannels.add(ch);
      } else if (CHANNEL_SET.has(ch)) {
        omittedChannels.add(ch);
      }
    }
  }

  for (const opt of entry.optionalChannels) {
    if (opt === 'free_hand') {
      const free = getFreeHands(b, occupied, entry.allowedHandItem);
      if (free.length > 0 && !activeChannels.has('arm_R') && !activeChannels.has('arm_L')) {
        activeChannels.add(free[0]);
      } else if (free.length === 0) {
        omittedChannels.add('arm_R');
      }
    } else if (opt === 'all_free_hands') {
      for (const hand of getFreeHands(b, occupied, entry.allowedHandItem)) {
        activeChannels.add(hand);
      }
    } else if (opt === 'shield_arm') {
      if (b.shield && isIntactChain('arm_L', b)) {
        activeChannels.add('arm_L');
      } else {
        omittedChannels.add('arm_L');
      }
    } else if (opt === 'arm_L' || opt === 'arm_R') {
      if (isIntactChain(opt, b) && !handIsBlocked(opt, occupied, entry.allowedHandItem)) {
        activeChannels.add(opt);
      } else if (b.hasAnatomy) {
        omittedChannels.add(opt);
      }
    } else if (isIntactChain(opt, b)) {
      if (!(entry.category === 'variant' && entry.key === 'alert' && opt === 'tail' && b.hearing !== 'cat')) {
        activeChannels.add(opt);
      }
    } else if (CHANNEL_SET.has(opt) && (b.hasAnatomy || entry.category !== 'base')) {
      omittedChannels.add(opt);
    }
  }

  // Never include omitted channels that ended up active.
  for (const ch of activeChannels) omittedChannels.delete(ch);

  // Never claim ears unless independent ears are verified intact.
  if (!isIntactChain('ears', b)) activeChannels.delete('ears');

  return {
    ok: true,
    channels: sortChannels(activeChannels),
    omittedChannels: sortChannels(omittedChannels),
    usedChains: freeze([...new Set(usedChains)]),
    previewOnly,
  };
}

function resolveBaseClipForEntry(entry, requestedBaseClip, b, ctx) {
  const checkBaseEnv = (clipName) => {
    if (ctx.environment === undefined || ctx.environment === null) return true;
    const baseEntry = BASE_ENTRIES[clipName];
    if (!baseEntry || baseEntry.environments.includes('any') || baseEntry.environments.includes(ctx.environment)) {
      return true;
    }
    return (clipName === 'walk' || clipName === 'run') && b.archetype === 'aquatic' && ctx.environment === 'water';
  };

  if (requestedBaseClip !== undefined && requestedBaseClip !== null) {
    if (!isSafeKey(requestedBaseClip)) {
      const reason = typeof requestedBaseClip === 'string' && DANGEROUS_KEYS.has(requestedBaseClip)
        ? 'dangerous_key'
        : 'invalid_base_clip';
      return { ok: false, reason };
    }
    const normalized = hasOwn(STANDARD_ALIASES, requestedBaseClip)
      ? STANDARD_ALIASES[requestedBaseClip]
      : requestedBaseClip;
    if (!hasOwn(BASE_ENTRIES, normalized)) {
      return { ok: false, reason: 'invalid_base_clip' };
    }
    if (entry.category === 'base') {
      return { ok: true, baseClip: entry.key };
    }
    if (b.hasAvailableList && !b.availableBase.has(normalized)) {
      return { ok: false, reason: 'missing_base_clip', missing: [normalized] };
    }
    if (!checkBaseEnv(normalized)) {
      return { ok: false, reason: 'incompatible_environment', missing: [ctx.environment] };
    }
    return { ok: true, baseClip: normalized };
  }

  const chosen = entry.baseClip;
  if (entry.category !== 'base' && b.hasAvailableList && !b.availableBase.has(chosen)) {
    return { ok: false, reason: 'missing_base_clip', missing: [chosen] };
  }
  return { ok: true, baseClip: chosen };
}

function stripPhaseFields(ctx) {
  if (ctx === EMPTY_OBJECT) return EMPTY_OBJECT;
  const copy = { ...ctx };
  delete copy.phase;
  delete copy.stage;
  delete copy.u;
  return copy;
}

function pickFallback(candidates, b, ctx, visited) {
  if (!candidates || candidates.length === 0) return null;
  const fbCtx = stripPhaseFields(ctx);
  for (const candidate of candidates) {
    if (!isSafeKey(candidate) || visited.has(candidate) || !hasOwn(ALL_ENTRIES, candidate)) continue;
    visited.add(candidate);
    const entry = ALL_ENTRIES[candidate];
    const evalRes = evaluateEntry(entry, b, fbCtx);
    if (!evalRes.ok) continue;
    const baseRes = resolveBaseClipForEntry(entry, undefined, b, fbCtx);
    if (!baseRes.ok) continue;
    return candidate;
  }
  return null;
}

function reject(reason, fallback, extra = EMPTY_OBJECT) {
  return freeze({
    ok: false,
    reason,
    fallback: fallback ?? null,
    ...extra,
  });
}

function resolveCustomMapping(key, mapping, b, ctx, requestedBaseClip, aliasChain) {
  if (!isPlainRecord(mapping) || mapping.id !== key || mapping.verified === false) {
    return reject('invalid_binding', null, { key });
  }
  if (!isSafeKey(mapping.baseClip)) return reject('invalid_base_clip', null, { key });
  const normalizedBase = hasOwn(STANDARD_ALIASES, mapping.baseClip)
    ? STANDARD_ALIASES[mapping.baseClip]
    : mapping.baseClip;
  if (!hasOwn(BASE_ENTRIES, normalizedBase)) return reject('invalid_base_clip', null, { key });

  const reqJoints = Array.isArray(mapping.requiredJoints) ? mapping.requiredJoints : EMPTY_ARRAY;
  if (reqJoints.length > 0 && b.hasJoints) {
    for (const j of reqJoints) {
      if (!b.jointNames.has(j)) {
        const fb = pickFallback([normalizedBase, 'idle'], b, ctx, new Set([key]));
        return reject('missing_joint', fb, { key, missing: freeze([j]) });
      }
    }
  }
  const reqChains = Array.isArray(mapping.requiredChains) ? mapping.requiredChains : EMPTY_ARRAY;
  for (const chain of reqChains) {
    if (!Array.isArray(chain) || chain.length < 2) {
      return reject('invalid_binding', null, { key });
    }
    if (b.hasJoints) {
      const parsed = readChainList(chain, true, b.jointNames, b.parentOf);
      if (!parsed.ok) {
        const fb = pickFallback([normalizedBase, 'idle'], b, ctx, new Set([key]));
        return reject(parsed.reason === 'broken_chain' ? 'broken_chain' : 'missing_chain', fb, { key });
      }
    }
  }
  if (mapping.variant !== undefined && mapping.variant !== null) {
    if (!isSafeKey(mapping.variant) || !hasOwn(VARIANT_ENTRIES, mapping.variant)) {
      return reject('invalid_binding', null, { key });
    }
    const variantBinding =
      mapping.variant === 'alert' && isSafeKey(mapping.hearing)
        ? { ...b, hearing: mapping.hearing }
        : b;
    const varEval = evaluateEntry(VARIANT_ENTRIES[mapping.variant], variantBinding, ctx);
    if (!varEval.ok) {
      const fb = pickFallback([normalizedBase, 'idle'], b, ctx, new Set([key]));
      return reject(varEval.reason, fb, { key });
    }
  }

  const baseEntry = ALL_ENTRIES[normalizedBase];
  const baseEval = evaluateEntry(baseEntry, b, ctx);
  if (!baseEval.ok) {
    const fb = pickFallback(['idle'], b, ctx, new Set([key]));
    return reject(baseEval.reason, fb, { key });
  }
  let finalBase = normalizedBase;
  if (requestedBaseClip !== undefined && requestedBaseClip !== null) {
    const baseRes = resolveBaseClipForEntry(baseEntry, requestedBaseClip, b, ctx);
    if (!baseRes.ok) return reject(baseRes.reason, null, { key });
    finalBase = baseRes.baseClip;
  }
  const phaseRes = samplePhase(baseEntry, ctx);
  if (!phaseRes.ok) return reject(phaseRes.reason, null, { key });

  return freeze({
    ok: true,
    key,
    baseClip: finalBase,
    channels: baseEval.channels,
    phase: phaseRes.phase,
    u: phaseRes.u,
    mode: baseEntry.mode,
    layer: baseEntry.layer,
    priority: baseEntry.priority,
    category: 'custom',
    solver: mapping.variant ? ALL_ENTRIES[mapping.variant]?.solver ?? 'base' : 'base',
    timing: phaseRes.timing,
    resolvedFrom: aliasChain.length > 1 ? aliasChain[0] : key,
    aliasChain,
    omittedChannels: baseEval.omittedChannels,
    usedChains: baseEval.usedChains,
    previewOnly: false,
  });
}

function resolve(request) {
  if (!isPlainRecord(request) || hasDangerousOwnKey(request)) return reject('invalid_request', null);
  const keyProp = readOwnDataProperty(request, 'key');
  const baseClipProp = readOwnDataProperty(request, 'baseClip');
  const bindingProp = readOwnDataProperty(request, 'binding');
  const contextProp = readOwnDataProperty(request, 'context');
  if (!keyProp.ok || !baseClipProp.ok || !bindingProp.ok || !contextProp.ok) {
    return reject('invalid_request', null);
  }
  const key = keyProp.value;
  const baseClip = baseClipProp.value;
  const binding = bindingProp.value;
  const context = contextProp.value;

  if (typeof key === 'string' && DANGEROUS_KEYS.has(key)) {
    return reject('dangerous_key', null);
  }
  if (!isSafeKey(key)) return reject('invalid_request', null);

  const parsedBinding = readBinding(binding);
  if (!parsedBinding) return reject('invalid_binding', null, { key });
  if (parsedBinding.hasDangerousAliasKey) return reject('dangerous_key', null, { key });

  const ctxParsed = readContext(context);
  if (!ctxParsed.ok) return reject(ctxParsed.reason, null, { key });
  const ctx = ctxParsed.value;
  const mergedBrokenParts = mergeBrokenParts(parsedBinding.brokenParts, ctxParsed.brokenParts);
  const mergedRawBrokenParts = mergeBrokenParts(parsedBinding.rawBrokenParts, ctxParsed.rawBrokenParts);
  const appendagesAllBroken =
    mergedBrokenParts === parsedBinding.brokenParts && mergedRawBrokenParts === parsedBinding.rawBrokenParts
      ? parsedBinding.appendagesAllBroken
      : parsedBinding.appendageMeta
        ? partitionAppendageChains(parsedBinding.appendageMeta, mergedBrokenParts, mergedRawBrokenParts).intactChains.length === 0
        : mergedBrokenParts.has('appendages');
  const b =
    mergedBrokenParts === parsedBinding.brokenParts &&
    mergedRawBrokenParts === parsedBinding.rawBrokenParts &&
    appendagesAllBroken === parsedBinding.appendagesAllBroken
      ? parsedBinding
      : { ...parsedBinding, brokenParts: mergedBrokenParts, rawBrokenParts: mergedRawBrokenParts, appendagesAllBroken };

  // Reject custom mapping shadowing a reserved canonical key.
  if (b.customMappings && hasOwn(b.customMappings, key) && isReservedShadowKey(key)) {
    return reject('override_shadows_standard', null, { key });
  }

  // Resolve aliases (standard + binding-supplied), catching shadows and cycles.
  const aliasRes = resolveAlias(key, b.aliases);
  if (!aliasRes.ok) {
    return reject(aliasRes.reason, null, { key, chain: aliasRes.chain });
  }
  const canonical = aliasRes.key;

  // Reject if a binding mapping tries to shadow the alias target.
  if (b.customMappings && hasOwn(b.customMappings, canonical) && isReservedShadowKey(canonical)) {
    return reject('override_shadows_standard', null, { key, chain: aliasRes.chain });
  }

  // Proof-gated legacy wrappers and deer rest alias.
  if (hasOwn(LEGACY_WRAPPERS, canonical)) {
    const proof = verifyLegacyWrapperParsed(canonical, b);
    if (!proof.ok) {
      const targetCandidates = [...new Set(Object.values(LEGACY_WRAPPERS[canonical].allowedEntries)), 'idle'];
      const fb = pickFallback(targetCandidates, b, ctx, new Set([canonical]));
      return reject(proof.reason, fb, { key, canonicalKey: canonical });
    }
    const targetEntry = ALL_ENTRIES[proof.target];
    const targetEval = evaluateEntry(targetEntry, b, ctx);
    if (!targetEval.ok) {
      const fb = pickFallback([...targetEntry.fallbacks, 'idle'], b, ctx, new Set([canonical, proof.target]));
      return reject(targetEval.reason, fb, { key, canonicalKey: canonical });
    }
    if (baseClip !== undefined && baseClip !== null) {
      const baseRes = resolveBaseClipForEntry(targetEntry, baseClip, b, ctx);
      if (!baseRes.ok) return reject(baseRes.reason, null, { key });
    }
    const phaseRes = samplePhase(targetEntry, ctx);
    if (!phaseRes.ok) return reject(phaseRes.reason, null, { key });

    const isAlias = proof.kind === 'alias';
    return freeze({
      ok: true,
      key: isAlias ? proof.target : canonical,
      baseClip: proof.target,
      channels: targetEval.channels,
      phase: phaseRes.phase,
      u: phaseRes.u,
      mode: targetEntry.mode,
      layer: targetEntry.layer,
      priority: targetEntry.priority,
      category: isAlias ? targetEntry.category : 'legacy_wrapper',
      solver: isAlias ? targetEntry.solver : 'legacy_wrapper',
      timing: phaseRes.timing,
      resolvedFrom: key,
      aliasChain: isAlias ? freeze([...aliasRes.chain, proof.target]) : aliasRes.chain,
      wrapperProof: proof,
      omittedChannels: targetEval.omittedChannels,
      usedChains: targetEval.usedChains,
      previewOnly: false,
    });
  }

  // Canonical vocabulary entry.
  if (hasOwn(ALL_ENTRIES, canonical)) {
    const entry = ALL_ENTRIES[canonical];
    const baseRes = resolveBaseClipForEntry(entry, baseClip, b, ctx);
    if (!baseRes.ok && (baseRes.reason === 'invalid_base_clip' || baseRes.reason === 'dangerous_key')) {
      return reject(baseRes.reason, null, { key, canonicalKey: canonical });
    }
    const evalRes = evaluateEntry(entry, b, ctx);

    if (!evalRes.ok) {
      const visited = new Set([canonical]);
      const fb = pickFallback(entry.fallbacks, b, ctx, visited);
      const extra = { key, canonicalKey: canonical, declaredFallbacks: entry.fallbacks };
      if (evalRes.missing) extra.missing = freeze([...evalRes.missing]);
      return reject(evalRes.reason, fb, extra);
    }
    if (!baseRes.ok) {
      const fb = pickFallback(entry.fallbacks, b, ctx, new Set([canonical]));
      const extra = { key, canonicalKey: canonical, declaredFallbacks: entry.fallbacks };
      if (baseRes.missing) extra.missing = freeze([...baseRes.missing]);
      return reject(baseRes.reason, fb, extra);
    }

    const phaseRes = samplePhase(entry, ctx);
    if (!phaseRes.ok) {
      return reject(phaseRes.reason, null, { key, canonicalKey: canonical });
    }

    const out = {
      ok: true,
      key: canonical,
      baseClip: baseRes.baseClip,
      channels: evalRes.channels,
      phase: phaseRes.phase,
      u: phaseRes.u,
      mode: entry.mode,
      layer: entry.layer,
      priority: entry.priority,
      category: entry.category,
      solver: entry.solver,
      timing: phaseRes.timing,
      resolvedFrom: key,
      aliasChain: aliasRes.chain,
      omittedChannels: evalRes.omittedChannels,
      usedChains: evalRes.usedChains,
      previewOnly: evalRes.previewOnly,
    };
    if (canonical === 'special' && b.special) out.specialTarget = b.special;
    return freeze(out);
  }

  // Bound custom exclusive action compiled by BodyBindings.
  if (b.customMappings && hasOwn(b.customMappings, canonical)) {
    return resolveCustomMapping(canonical, b.customMappings[canonical], b, ctx, baseClip, aliasRes.chain);
  }

  return reject('unknown_action', null, { key });
}

function get(key) {
  if (!isSafeKey(key)) return null;
  return hasOwn(ALL_ENTRIES, key) ? ALL_ENTRIES[key] : null;
}

function categoryOf(key) {
  if (!isSafeKey(key)) return null;
  if (hasOwn(BASE_ENTRIES, key)) return 'base';
  if (hasOwn(CONDITIONAL_ENTRIES, key)) return 'conditional';
  if (hasOwn(VARIANT_ENTRIES, key)) return 'variant';
  if (hasOwn(PRIMITIVE_ENTRIES, key)) return 'primitive';
  if (hasOwn(STANDARD_ALIASES, key)) return 'alias';
  if (hasOwn(LEGACY_WRAPPERS, key)) return 'legacy_wrapper';
  return null;
}

function isBase(key) {
  return isSafeKey(key) && hasOwn(BASE_ENTRIES, key);
}

function isKnown(key) {
  return categoryOf(key) !== null;
}

function partitionActions(keys) {
  const base = [];
  const conditional = [];
  const variants = [];
  const primitives = [];
  const aliases = [];
  const legacyWrappers = [];
  const unknown = [];
  const duplicates = [];
  const invalid = [];

  if (!Array.isArray(keys)) {
    return freeze({
      ok: false,
      reason: 'invalid_request',
      base: EMPTY_ARRAY,
      conditional: EMPTY_ARRAY,
      variants: EMPTY_ARRAY,
      primitives: EMPTY_ARRAY,
      aliases: EMPTY_ARRAY,
      legacyWrappers: EMPTY_ARRAY,
      unknown: EMPTY_ARRAY,
      duplicates: EMPTY_ARRAY,
      invalid: EMPTY_ARRAY,
    });
  }

  const seen = new Set();
  for (const key of keys) {
    if (!isSafeKey(key)) {
      invalid.push(key);
      continue;
    }
    if (seen.has(key)) {
      duplicates.push(key);
      continue;
    }
    seen.add(key);
    const cat = categoryOf(key);
    if (cat === 'base') base.push(key);
    else if (cat === 'conditional') conditional.push(key);
    else if (cat === 'variant') variants.push(key);
    else if (cat === 'primitive') primitives.push(key);
    else if (cat === 'alias') aliases.push(key);
    else if (cat === 'legacy_wrapper') legacyWrappers.push(key);
    else unknown.push(key);
  }

  return freeze({
    ok: unknown.length === 0 && invalid.length === 0 && duplicates.length === 0,
    base: freeze(base),
    conditional: freeze(conditional),
    variants: freeze(variants),
    primitives: freeze(primitives),
    aliases: freeze(aliases),
    legacyWrappers: freeze(legacyWrappers),
    unknown: freeze(unknown),
    duplicates: freeze(duplicates),
    invalid: freeze(invalid),
  });
}

function verifyLegacyWrapper(key, binding) {
  if (!isSafeKey(key)) return freeze({ ok: false, reason: 'invalid_request' });
  const b = readBinding(binding);
  if (!b) return freeze({ ok: false, reason: 'invalid_binding' });
  return verifyLegacyWrapperParsed(key, b);
}

function listSupported(binding, context = EMPTY_OBJECT) {
  const b = readBinding(binding);
  if (!b) return freeze({ ok: false, reason: 'invalid_binding', supported: EMPTY_ARRAY, rejected: EMPTY_ARRAY });
  const ctxParsed = readContext(context);
  if (!ctxParsed.ok) {
    return freeze({ ok: false, reason: ctxParsed.reason, supported: EMPTY_ARRAY, rejected: EMPTY_ARRAY });
  }
  const supported = [];
  const rejected = [];
  const allKeys = [...Object.keys(ALL_ENTRIES), ...Object.keys(LEGACY_WRAPPERS)];
  for (const key of allKeys) {
    const res = resolve({ key, binding, context });
    if (res.ok) supported.push(res);
    else rejected.push(res);
  }
  return freeze({
    ok: true,
    supported: freeze(supported),
    rejected: freeze(rejected),
  });
}

const V2_MIGRATED_CANONICAL_SET = new Set([
  'avian_tucked_rest',
  'avian_perch_sleep',
  'avian_water_float_rest',
  'equine_standing_rest',
  'equine_deep_sleep',
  'ruminant_sternal_rest',
  'canid_curled_rest',
  'swine_bear_sternal_rest',
  'humanoid_seated_rest',
  'humanoid_bed_sleep',
  'serpentine_coiled_rest',
  'aquatic_drift_rest',
  'arthropod_low_tuck_rest',
  'draconic_roost_rest',
  'amorphous_settle_rest',
  'collapse_loss_of_support',
  'death_terminal',
  'quadruped_walk',
  'quadruped_trot',
  'quadruped_gallop_transverse',
  'quadruped_gallop_rotary',
  'humanoid_walk',
  'humanoid_run',
  'avian_stride_walk',
  'unarmed',
  '1h_sword',
  'sword_shield',
  '2h_greatsword',
  '2h_cleave',
  '2h_hammer',
  'polearm_spear',
  '1h_axe',
  'dagger_dual',
  'bow_ranged',
  'bow_draw',
  'shield_bash',
  'magic_staff',
  'magic_staff_channel',
  'staff_melee',
  'magic_wand',
  'magic_wand_flick',
  'magic_hands',
  'magic_hands_chant',
  'hybrid_spellsword',
]);

const V2_MIGRATED_REST_KEYS = new Set(['sleep', 'rest', 'doze', 'collapse', 'death']);
const V2_MIGRATED_QUADRUPED_GAITS = new Set(['walk', 'trot', 'run', 'gallop', 'canter', 'gallop_bound']);
const V2_MIGRATED_HUMANOID_COMBAT = new Set([
  'attack_cleave',
  'attack_thrust',
  'attack_smash',
  'attack_cast',
  'attack_sweep',
]);
const V2_QUADRUPED_TOPO_SET = new Set(['equine', 'ruminant', 'canid_felid', 'swine_bear', 'quadruped', 'ungulate', 'canid', 'heavy']);
const V2_MIGRATED_ACTIONS_TABLE = freeze({
  canonical: freeze([...V2_MIGRATED_CANONICAL_SET]),
  rest: freeze([...V2_MIGRATED_REST_KEYS]),
  quadrupedGaits: freeze([...V2_MIGRATED_QUADRUPED_GAITS]),
  humanoidCombat: freeze([...V2_MIGRATED_HUMANOID_COMBAT]),
});

function isV2MigratedAction(key, context = EMPTY_OBJECT) {
  if (!isSafeKey(key)) return false;
  if (V2_MIGRATED_CANONICAL_SET.has(key)) return true;
  if (V2_MIGRATED_REST_KEYS.has(key)) return true;
  const ctx = isPlainRecord(context) ? context : EMPTY_OBJECT;
  const topo = typeof ctx.topology === 'string' ? ctx.topology : typeof ctx.archetype === 'string' ? ctx.archetype : typeof ctx.preset === 'string' ? ctx.preset : '';
  if (V2_QUADRUPED_TOPO_SET.has(topo) && V2_MIGRATED_QUADRUPED_GAITS.has(key)) return true;
  if ((topo === 'humanoid' || topo === 'biped') && V2_MIGRATED_HUMANOID_COMBAT.has(key)) return true;
  return false;
}

function resolveMotionRoute(request) {
  if (!isPlainRecord(request) || hasDangerousOwnKey(request)) {
    return freeze({ route: 'legacy', isV2Migrated: false, legacyOverrideSkipped: false, reason: 'invalid_request' });
  }
  const key = request.key;
  if (!isSafeKey(key)) {
    return freeze({ route: 'legacy', isV2Migrated: false, legacyOverrideSkipped: false, reason: 'invalid_key' });
  }
  const hasProgram = Boolean(request.hasMotionProgram);
  const migrated = isV2MigratedAction(key, request);
  if (hasProgram && migrated) {
    return freeze({
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      key,
      reason: 'migrated_v2_action',
    });
  }
  return freeze({
    route: 'legacy',
    isV2Migrated: false,
    legacyOverrideSkipped: false,
    key,
    reason: migrated ? 'no_motion_program_attached' : 'unmigrated_legacy_action',
  });
}

export const creatureVocabulary = freeze({
  version: 1,
  legacySlots: LEGACY_SLOTS,
  base: BASE_ENTRIES,
  baseNames: actionNames,
  conditional: CONDITIONAL_ENTRIES,
  variants: VARIANT_ENTRIES,
  primitives: PRIMITIVE_ENTRIES,
  legacyWrappers: LEGACY_WRAPPERS,
  entries: ALL_ENTRIES,
  aliases: STANDARD_ALIASES,
  labels: LABELS,
  channels: CHANNELS,
  phases: PHASES,
  layers: LAYERS,
  solvers: SOLVERS,
  anchorAliases: ANCHOR_ALIASES,
  hearingHabits: HEARING_HABITS,
  handActionClips: HAND_ACTION_CLIPS,
  v2MigratedActions: V2_MIGRATED_ACTIONS_TABLE,
  isV2MigratedAction,
  resolveMotionRoute,
  speciesClips: SPECIES_AUTHENTIC_CLIPS,
  botwCampClips: BOTW_CAMP_CLIPS,
  expansionSpeciesClips: EXPANSION_SPECIES_CLIPS,
  extendedSpeciesClips: EXTENDED_CREATURE_CLIPS,
  archetypeCatalog: ARCHETYPE_ACTION_CATALOG,
  allActionNames,
  botwCampActionNames,
  expansionActionNames,
  extendedActionNames,
  isSpeciesClip: isSpeciesAuthenticClip,
  isBotwCampClip,
  isExpansionSpeciesClip,
  isExtendedCreatureClip,
  getSpeciesClip: (key) => (isSpeciesAuthenticClip(key) ? SPECIES_AUTHENTIC_CLIPS[key] : null),
  getExtendedCreatureClip,
  resolveExtendedClip: resolveActionPose,
  getArchetypeCatalog: getArchetypeActionCatalog,
  resolve,
  resolveAppendages,
  get,
  categoryOf,
  isBase,
  isKnown,
  resolveAlias,
  validateAliases,
  partitionActions,
  samplePhase,
  verifyLegacyWrapper,
  listSupported,
});

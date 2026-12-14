/**
 * @file src/physics/RigAttachmentResolver.js
 * WP-03-04 Canonical 17-Race Meter-Normalized Skeleton, BodyRegion Metadata,
 * and Shear-Free Zero-Double-Scale Rigid Socket Attachment Resolver.
 *
 * Contract alignment:
 *   - src/contracts/Rig.d.ts (CanonicalBoneId 20 bones, CanonicalSocketId, BodyRegionId,
 *     ExclusiveAttachChannel, SocketTransform, RigDefinition, AttachmentProfile)
 *   - src/contracts/Character.d.ts (BodyProfile with footPlaneY === 0, BodyBuildId)
 *   - src/contracts/Spatial.d.ts (+Y up, +Z forward, right-handed meter coordinates)
 *
 * Core rigid socket equation:
 *   W_item = W_bone_rigid * L_socket_rigid * S_uniform(itemScale) * (L_grip_rigid)^-1
 *   L_item = (W_parent)^-1 * W_item
 *
 * Guarantees under arbitrary non-uniform ancestor/root scaling (e.g. Dwarf broad shoulders
 * and short legs, Gnome/Halfling compact stature, Goliath towering build, or torso breathing):
 *   1. Polar decomposition + right-handed Gram-Schmidt extracts pure SE(3) rigid frame
 *      W_bone_rigid (det = +1, orthogonality error < 1e-12 << 1e-5).
 *   2. Zero double scaling and zero shear distortion on weapons, shields, instruments,
 *      headwear, and backpieces (det(W_item) = itemScale^3 > 0, uniform 3-axis scale).
 *   3. Exclusive channel management (BACK_CENTER, BACK_LEFT, BACK_RIGHT, CAPE_VOLUME,
 *      HAND_L, HAND_R) with automatic dorsal normal clearance behind cloaks/capes.
 */

import * as THREE from 'three';
import {
  BODY_BUILD_IDS,
  BODY_REGIONS,
  CONTRACT_VERSION,
  validateBodyProfile,
} from '../contracts/validators.js';

export { BODY_REGIONS };

export const CANONICAL_RIG_VERSION = CONTRACT_VERSION;
export const CANONICAL_VOXEL_UNIT_METERS = 0.036;

export const LEGACY_VOXEL_UNIT_TABLE_METERS = Object.freeze({
  skeleton: 0.036,
  weapon: 0.032,
  garment: 0.030,
  bodyMorph: 0.028,
  headMorph: 0.022,
});

export const HEIGHT_SLIDER_MIN = 0.88;
export const HEIGHT_SLIDER_DEFAULT = 1.0;
export const HEIGHT_SLIDER_MAX = 1.14;

export const REFERENCE_HUMAN_PROPORTIONS_METERS = Object.freeze({
  stature: 1.76,
  shoulderWidth: 0.44,
  chestDepth: 0.24,
  waistWidth: 0.31,
  hipWidth: 0.35,
  armRatio: 0.365,
  legRatio: 0.485,
});

/**
 * Frozen 20 CanonicalBoneId entries matching src/contracts/Rig.d.ts 1:1.
 */
export const CANONICAL_BONE_IDS = Object.freeze([
  'root',
  'pelvis',
  'spine',
  'chest',
  'neck',
  'head',
  'shoulder.L',
  'shoulder.R',
  'upperArm.L',
  'upperArm.R',
  'forearm.L',
  'forearm.R',
  'hand.L',
  'hand.R',
  'thigh.L',
  'thigh.R',
  'shin.L',
  'shin.R',
  'foot.L',
  'foot.R',
]);

const CANONICAL_BONE_ID_SET = new Set(CANONICAL_BONE_IDS);

/**
 * Controlled alias table mapping snake_case and legacy pivot names to the 20 CanonicalBoneIds.
 */
export const BONE_ID_ALIASES = Object.freeze({
  rootgroup: 'root',
  actor_root: 'root',
  hips: 'pelvis',
  hip: 'pelvis',
  torsomesh: 'pelvis',
  torso: 'pelvis',
  spine_lower: 'spine',
  lower_spine: 'spine',
  abdomen: 'spine',
  waist: 'spine',
  spine_upper: 'chest',
  upper_spine: 'chest',
  ribcage: 'chest',
  thorax: 'chest',
  neck_joint: 'neck',
  headpivot: 'head',
  head_joint: 'head',
  skull: 'head',
  shoulder_l: 'shoulder.L',
  clavicle_l: 'shoulder.L',
  'clavicle.l': 'shoulder.L',
  shoulder_r: 'shoulder.R',
  clavicle_r: 'shoulder.R',
  'clavicle.r': 'shoulder.R',
  upper_arm_l: 'upperArm.L',
  upperarm_l: 'upperArm.L',
  leftarmpivot: 'upperArm.L',
  arm_l: 'upperArm.L',
  upper_arm_r: 'upperArm.R',
  upperarm_r: 'upperArm.R',
  rightarmpivot: 'upperArm.R',
  arm_r: 'upperArm.R',
  forearm_l: 'forearm.L',
  lower_arm_l: 'forearm.L',
  elbow_l: 'forearm.L',
  forearm_r: 'forearm.R',
  lower_arm_r: 'forearm.R',
  elbow_r: 'forearm.R',
  hand_l: 'hand.L',
  left_hand: 'hand.L',
  wrist_l: 'hand.L',
  hand_r: 'hand.R',
  right_hand: 'hand.R',
  wrist_r: 'hand.R',
  thigh_l: 'thigh.L',
  upper_leg_l: 'thigh.L',
  leftlegpivot: 'thigh.L',
  leg_l: 'thigh.L',
  thigh_r: 'thigh.R',
  upper_leg_r: 'thigh.R',
  rightlegpivot: 'thigh.R',
  leg_r: 'thigh.R',
  shin_l: 'shin.L',
  calf_l: 'shin.L',
  lower_leg_l: 'shin.L',
  knee_l: 'shin.L',
  shin_r: 'shin.R',
  calf_r: 'shin.R',
  lower_leg_r: 'shin.R',
  knee_r: 'shin.R',
  foot_l: 'foot.L',
  ankle_l: 'foot.L',
  left_foot: 'foot.L',
  foot_r: 'foot.R',
  ankle_r: 'foot.R',
  right_foot: 'foot.R',
});

/**
 * Complete canonical socket list: all Rig.d.ts CanonicalSocketIds plus standard
 * forearm shield buckles, head crown/face anchors, chest instrument cradle, and
 * lateral dorsal stow slots.
 */
export const CANONICAL_SOCKET_IDS = Object.freeze([
  ...CANONICAL_BONE_IDS,
  'grip.L',
  'grip.R',
  'shield.L',
  'shield.R',
  'back.high',
  'back.low',
  'back.left',
  'back.right',
  'belt.L',
  'belt.R',
  'cape.root',
  'head.crown',
  'head.face',
  'chest.cradle',
]);

const CANONICAL_SOCKET_ID_SET = new Set(CANONICAL_SOCKET_IDS);

export const SOCKET_ID_ALIASES = Object.freeze({
  leftgrippivot: 'grip.L',
  grip_l: 'grip.L',
  hand_grip_l: 'grip.L',
  offhand_grip: 'grip.L',
  rightgrippivot: 'grip.R',
  grip_r: 'grip.R',
  hand_grip_r: 'grip.R',
  mainhand_grip: 'grip.R',
  forearm_shield_l: 'shield.L',
  shield_buckle_l: 'shield.L',
  shield_l: 'shield.L',
  forearm_shield_r: 'shield.R',
  shield_buckle_r: 'shield.R',
  shield_r: 'shield.R',
  back_high: 'back.high',
  back_center: 'back.high',
  'back.center': 'back.high',
  dorsal_center: 'back.high',
  back_low: 'back.low',
  back_left: 'back.left',
  dorsal_left: 'back.left',
  back_right: 'back.right',
  dorsal_right: 'back.right',
  belt_l: 'belt.L',
  waist_l: 'belt.L',
  hip_l: 'belt.L',
  belt_r: 'belt.R',
  waist_r: 'belt.R',
  hip_r: 'belt.R',
  cape_root: 'cape.root',
  capepivot: 'cape.root',
  cloak_root: 'cape.root',
  cloak_backpiece: 'cape.root',
  head_crown: 'head.crown',
  crown: 'head.crown',
  headwear_hat: 'head.crown',
  hat_socket: 'head.crown',
  head_face: 'head.face',
  face_accessory: 'head.face',
  face_mask: 'head.face',
  chest_cradle: 'chest.cradle',
  instrument_cradle: 'chest.cradle',
});

/**
 * Frozen ExclusiveAttachChannel values matching src/contracts/Rig.d.ts.
 */
export const EXCLUSIVE_ATTACH_CHANNELS = Object.freeze([
  'BACK_CENTER',
  'BACK_LEFT',
  'BACK_RIGHT',
  'CAPE_VOLUME',
  'HAND_L',
  'HAND_R',
]);

const DORSAL_WEAPON_CHANNELS = Object.freeze(['BACK_CENTER', 'BACK_LEFT', 'BACK_RIGHT']);

/**
 * Authoritative 17 playable races anatomical baseline table (plus subrace/NPC fallbacks).
 */
export const PLAYABLE_17_RACE_IDS = Object.freeze([
  'human',
  'elf',
  'dwarf',
  'tiefling',
  'dragonborn',
  'half_orc',
  'halfling',
  'gnome',
  'half_elf',
  'githyanki',
  'aasimar',
  'goliath',
  'beastkin_silverwolf_vanguard',
  'beastkin_ambercat_scout',
  'half_elf_leyline_scholar',
  'hearth_dwarf_gourmet_smith',
  'otherworld_star_traveler',
]);

export const RACE_METRIC_ANATOMY_CATALOG = Object.freeze({
  human: Object.freeze({ statureFactor: 1.00, breadthFactor: 1.00, depthFactor: 1.00, waistFactor: 1.00, hipFactor: 1.00, armRatio: 0.365, legRatio: 0.485, headScale: 1.00 }),
  elf: Object.freeze({ statureFactor: 1.03, breadthFactor: 0.93, depthFactor: 0.93, waistFactor: 0.91, hipFactor: 0.94, armRatio: 0.372, legRatio: 0.495, headScale: 0.97 }),
  dwarf: Object.freeze({ statureFactor: 0.84, breadthFactor: 1.24, depthFactor: 1.24, waistFactor: 1.22, hipFactor: 1.18, armRatio: 0.375, legRatio: 0.445, headScale: 1.06 }),
  tiefling: Object.freeze({ statureFactor: 1.01, breadthFactor: 0.98, depthFactor: 0.98, waistFactor: 0.96, hipFactor: 0.99, armRatio: 0.366, legRatio: 0.486, headScale: 1.00 }),
  dragonborn: Object.freeze({ statureFactor: 1.08, breadthFactor: 1.22, depthFactor: 1.20, waistFactor: 1.16, hipFactor: 1.15, armRatio: 0.370, legRatio: 0.482, headScale: 0.97 }),
  half_orc: Object.freeze({ statureFactor: 1.06, breadthFactor: 1.22, depthFactor: 1.20, waistFactor: 1.16, hipFactor: 1.14, armRatio: 0.372, legRatio: 0.480, headScale: 0.96 }),
  halfling: Object.freeze({ statureFactor: 0.76, breadthFactor: 0.95, depthFactor: 0.98, waistFactor: 0.98, hipFactor: 0.98, armRatio: 0.355, legRatio: 0.455, headScale: 1.12 }),
  gnome: Object.freeze({ statureFactor: 0.75, breadthFactor: 0.94, depthFactor: 0.96, waistFactor: 0.95, hipFactor: 0.96, armRatio: 0.355, legRatio: 0.452, headScale: 1.14 }),
  half_elf: Object.freeze({ statureFactor: 1.01, breadthFactor: 0.96, depthFactor: 0.96, waistFactor: 0.95, hipFactor: 0.97, armRatio: 0.368, legRatio: 0.490, headScale: 0.99 }),
  githyanki: Object.freeze({ statureFactor: 1.02, breadthFactor: 0.92, depthFactor: 0.91, waistFactor: 0.89, hipFactor: 0.92, armRatio: 0.374, legRatio: 0.496, headScale: 0.98 }),
  aasimar: Object.freeze({ statureFactor: 1.02, breadthFactor: 1.00, depthFactor: 1.00, waistFactor: 0.98, hipFactor: 1.00, armRatio: 0.366, legRatio: 0.488, headScale: 0.99 }),
  goliath: Object.freeze({ statureFactor: 1.12, breadthFactor: 1.24, depthFactor: 1.22, waistFactor: 1.16, hipFactor: 1.15, armRatio: 0.374, legRatio: 0.488, headScale: 0.95 }),
  beastkin_silverwolf_vanguard: Object.freeze({ statureFactor: 1.04, breadthFactor: 1.02, depthFactor: 1.02, waistFactor: 0.97, hipFactor: 1.00, armRatio: 0.368, legRatio: 0.488, headScale: 0.99 }),
  beastkin_ambercat_scout: Object.freeze({ statureFactor: 0.97, breadthFactor: 0.94, depthFactor: 0.94, waistFactor: 0.92, hipFactor: 0.95, armRatio: 0.364, legRatio: 0.488, headScale: 1.02 }),
  half_elf_leyline_scholar: Object.freeze({ statureFactor: 1.01, breadthFactor: 0.95, depthFactor: 0.95, waistFactor: 0.94, hipFactor: 0.96, armRatio: 0.368, legRatio: 0.490, headScale: 0.99 }),
  hearth_dwarf_gourmet_smith: Object.freeze({ statureFactor: 0.85, breadthFactor: 1.25, depthFactor: 1.25, waistFactor: 1.23, hipFactor: 1.19, armRatio: 0.375, legRatio: 0.446, headScale: 1.06 }),
  otherworld_star_traveler: Object.freeze({ statureFactor: 1.00, breadthFactor: 0.99, depthFactor: 0.99, waistFactor: 0.99, hipFactor: 0.99, armRatio: 0.365, legRatio: 0.485, headScale: 1.00 }),
  // Non-playable humanoid archetype support for NPCs and enemies
  drow: Object.freeze({ statureFactor: 1.02, breadthFactor: 0.93, depthFactor: 0.93, waistFactor: 0.91, hipFactor: 0.94, armRatio: 0.372, legRatio: 0.495, headScale: 0.97 }),
  duergar: Object.freeze({ statureFactor: 0.84, breadthFactor: 1.24, depthFactor: 1.24, waistFactor: 1.22, hipFactor: 1.18, armRatio: 0.375, legRatio: 0.445, headScale: 1.06 }),
  goblin: Object.freeze({ statureFactor: 0.76, breadthFactor: 0.96, depthFactor: 0.98, waistFactor: 0.96, hipFactor: 0.96, armRatio: 0.368, legRatio: 0.448, headScale: 1.10 }),
  kobold: Object.freeze({ statureFactor: 0.72, breadthFactor: 0.90, depthFactor: 0.94, waistFactor: 0.92, hipFactor: 0.94, armRatio: 0.360, legRatio: 0.448, headScale: 1.08 }),
  orc: Object.freeze({ statureFactor: 1.09, breadthFactor: 1.24, depthFactor: 1.22, waistFactor: 1.18, hipFactor: 1.16, armRatio: 0.374, legRatio: 0.480, headScale: 0.96 }),
  hobgoblin: Object.freeze({ statureFactor: 1.06, breadthFactor: 1.20, depthFactor: 1.18, waistFactor: 1.14, hipFactor: 1.12, armRatio: 0.370, legRatio: 0.482, headScale: 0.97 }),
  bugbear: Object.freeze({ statureFactor: 1.14, breadthFactor: 1.25, depthFactor: 1.23, waistFactor: 1.18, hipFactor: 1.16, armRatio: 0.390, legRatio: 0.480, headScale: 0.95 }),
  gnoll: Object.freeze({ statureFactor: 1.11, breadthFactor: 1.20, depthFactor: 1.18, waistFactor: 1.12, hipFactor: 1.12, armRatio: 0.374, legRatio: 0.486, headScale: 0.98 }),
});

const SUBRACE_TO_PARENT_RACE = Object.freeze({
  heartlands_human: 'human',
  cormyr_noble_human: 'human',
  high_elf: 'elf',
  wood_elf: 'elf',
  shield_dwarf: 'dwarf',
  gold_dwarf: 'dwarf',
  asmodeus_tiefling: 'tiefling',
  mephistopheles_tiefling: 'tiefling',
  zariel_tiefling: 'tiefling',
  red_dragonborn: 'dragonborn',
  blue_dragonborn: 'dragonborn',
  silver_dragonborn: 'dragonborn',
  bronze_dragonborn: 'dragonborn',
  lightfoot_halfling: 'halfling',
  strongheart_halfling: 'halfling',
  rock_gnome: 'gnome',
  forest_gnome: 'gnome',
  deep_gnome: 'gnome',
  high_half_elf: 'half_elf',
  wood_half_elf: 'half_elf',
  drow_half_elf: 'half_elf',
  protector_aasimar: 'aasimar',
  frostfang_silverwolf: 'beastkin_silverwolf_vanguard',
  silverwolf_beastkin: 'beastkin_silverwolf_vanguard',
  sunwhisker_ambercat: 'beastkin_ambercat_scout',
  ambercat_beastkin: 'beastkin_ambercat_scout',
  aurora_starleaf_half_elf: 'half_elf_leyline_scholar',
  adamant_wok_hearth_dwarf: 'hearth_dwarf_gourmet_smith',
  summoned_star_drifter: 'otherworld_star_traveler',
});

const BODY_BUILD_MULTIPLIERS = Object.freeze({
  slender: Object.freeze({ shoulder: 0.90, depth: 0.90, waist: 0.88, hip: 0.92 }),
  balanced: Object.freeze({ shoulder: 1.00, depth: 1.00, waist: 1.00, hip: 1.00 }),
  broad: Object.freeze({ shoulder: 1.15, depth: 1.15, waist: 1.17, hip: 1.12 }),
});

function clampFinite(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function roundMeters(val) {
  return Number(Number(val).toFixed(6));
}

/**
 * Attaches non-enumerable Map-like accessors (.get, .has, .keys, .values, .entries, .size, Symbol.iterator)
 * onto a plain Record object so callers expecting either Record[k] or Map.get(k) work seamlessly
 * while JSON.stringify and Object.keys/Object.entries remain 100% pure plain-object compliant.
 */
export function attachNonEnumerableMapCompat(record) {
  if (!record || typeof record !== 'object') return record;
  const ownKeys = () => Object.keys(record);
  Object.defineProperties(record, {
    get: {
      value(key) {
        return Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;
      },
      enumerable: false,
      configurable: true,
    },
    has: {
      value(key) {
        return Object.prototype.hasOwnProperty.call(record, key);
      },
      enumerable: false,
      configurable: true,
    },
    keys: {
      value() {
        return ownKeys()[Symbol.iterator]();
      },
      enumerable: false,
      configurable: true,
    },
    values: {
      value() {
        return ownKeys().map((k) => record[k])[Symbol.iterator]();
      },
      enumerable: false,
      configurable: true,
    },
    entries: {
      value() {
        return ownKeys().map((k) => [k, record[k]])[Symbol.iterator]();
      },
      enumerable: false,
      configurable: true,
    },
    size: {
      get() {
        return ownKeys().length;
      },
      enumerable: false,
      configurable: true,
    },
    [Symbol.iterator]: {
      value() {
        return ownKeys().map((k) => [k, record[k]])[Symbol.iterator]();
      },
      enumerable: false,
      configurable: true,
    },
  });
  return record;
}

/**
 * Normalizes a body build token ('slender' | 'balanced' | 'broad', plus legacy 'slim'/'sturdy'/'muscular').
 */
export function normalizeCanonicalBodyBuildId(rawBuild, { strict = false } = {}) {
  if (typeof rawBuild === 'string') {
    const key = rawBuild.trim().toLowerCase();
    if (key === 'slender' || key === 'slim') return 'slender';
    if (key === 'balanced' || key === 'average' || key === 'normal') return 'balanced';
    if (key === 'broad' || key === 'sturdy' || key === 'muscular' || key === 'heavy') return 'broad';
  }
  if (strict) {
    const err = new Error(`Invalid BodyBuildId "${String(rawBuild)}"; expected one of ${BODY_BUILD_IDS.join(', ')}`);
    err.code = 'INVALID_BODY_BUILD_ID';
    throw err;
  }
  return 'balanced';
}

/**
 * Prevents double unit-ratio multiplication on assets whose BufferGeometry vertices
 * were already emitted in meters during construction (Audit 2.3.2).
 */
export function resolveAssetNativeUnitMultiplier(sourceUnitMeters = CANONICAL_VOXEL_UNIT_METERS, options = {}) {
  const alreadyInMeters = options.alreadyInMeters !== false;
  if (alreadyInMeters) {
    return 1.0;
  }
  const unit = Number(sourceUnitMeters);
  if (!Number.isFinite(unit) || unit <= 0) {
    throw new Error(`Invalid sourceUnitMeters: ${String(sourceUnitMeters)}`);
  }
  return unit;
}

/**
 * Resolves any CanonicalBoneId or supported bone alias to one of the 20 CanonicalBoneIds.
 */
export function resolveCanonicalBoneId(rawBoneId, { strict = false } = {}) {
  if (typeof rawBoneId === 'string') {
    const trimmed = rawBoneId.trim();
    if (CANONICAL_BONE_ID_SET.has(trimmed)) return trimmed;
    const lower = trimmed.toLowerCase();
    if (BONE_ID_ALIASES[lower]) return BONE_ID_ALIASES[lower];
    for (const canonical of CANONICAL_BONE_IDS) {
      if (canonical.toLowerCase() === lower) return canonical;
    }
  }
  if (strict) {
    const err = new Error(`Unknown bone identifier "${String(rawBoneId)}"`);
    err.code = 'UNKNOWN_BONE_ID';
    throw err;
  }
  return null;
}

/**
 * Resolves any CanonicalSocketId or supported socket alias to a canonical socket identifier.
 */
export function resolveCanonicalSocketId(rawSocketId, { strict = false } = {}) {
  if (typeof rawSocketId === 'string') {
    const trimmed = rawSocketId.trim();
    if (CANONICAL_SOCKET_ID_SET.has(trimmed)) return trimmed;
    const lower = trimmed.toLowerCase();
    if (SOCKET_ID_ALIASES[lower]) return SOCKET_ID_ALIASES[lower];
    const asBone = resolveCanonicalBoneId(trimmed, { strict: false });
    if (asBone) return asBone;
    for (const canonical of CANONICAL_SOCKET_IDS) {
      if (canonical.toLowerCase() === lower) return canonical;
    }
  }
  if (strict) {
    const err = new Error(`Unknown socket identifier "${String(rawSocketId)}"`);
    err.code = 'UNKNOWN_SOCKET_ID';
    throw err;
  }
  return null;
}

/**
 * Resolves explicit meter-normalized BodyProfile for all 17 playable races (and subraces)
 * across heightScale in [0.88, 1.14] and bodyBuildId in ['slender', 'balanced', 'broad'].
 * Guarantees footPlaneY === 0 and 100% compliance with validateBodyProfile().
 */
export function resolveRaceBodyProfile(raceIdOrInput = 'human', morphOptions = {}) {
  let rawRace = raceIdOrInput;
  let opts = morphOptions || {};
  if (raceIdOrInput && typeof raceIdOrInput === 'object' && !Array.isArray(raceIdOrInput)) {
    opts = { ...raceIdOrInput, ...(morphOptions || {}) };
    rawRace = opts.raceId || opts.subraceId || 'human';
  }

  const strict = Boolean(opts.strict);
  const rawKey = typeof rawRace === 'string' ? rawRace.trim().toLowerCase() : '';
  const mappedRace = SUBRACE_TO_PARENT_RACE[rawKey] || rawKey || 'human';
  const anatomy = RACE_METRIC_ANATOMY_CATALOG[mappedRace] || (strict ? null : RACE_METRIC_ANATOMY_CATALOG.human);

  if (!anatomy) {
    const err = new Error(`Unknown raceId "${String(rawRace)}"`);
    err.code = 'UNKNOWN_RACE_ID';
    throw err;
  }

  const resolvedRaceId = RACE_METRIC_ANATOMY_CATALOG[rawKey] ? rawKey : mappedRace;

  const rawHeight = opts.heightScale ?? opts.appearanceMorph?.heightScale ?? HEIGHT_SLIDER_DEFAULT;
  if (strict && (!Number.isFinite(Number(rawHeight)) || Number(rawHeight) < HEIGHT_SLIDER_MIN - 1e-6 || Number(rawHeight) > HEIGHT_SLIDER_MAX + 1e-6)) {
    const err = new Error(`heightScale ${String(rawHeight)} out of allowed range [${HEIGHT_SLIDER_MIN}, ${HEIGHT_SLIDER_MAX}]`);
    err.code = 'HEIGHT_SCALE_OUT_OF_RANGE';
    throw err;
  }
  const heightScale = clampFinite(rawHeight, HEIGHT_SLIDER_MIN, HEIGHT_SLIDER_MAX, HEIGHT_SLIDER_DEFAULT);

  const rawBuild =
    opts.bodyBuildId ??
    opts.bodyBuild ??
    opts.appearanceMorph?.bodyBuildId ??
    opts.appearanceMorph?.bodyBuild ??
    'balanced';
  const bodyBuildId = normalizeCanonicalBodyBuildId(rawBuild, { strict });
  const buildMul = BODY_BUILD_MULTIPLIERS[bodyBuildId] || BODY_BUILD_MULTIPLIERS.balanced;

  const stature = REFERENCE_HUMAN_PROPORTIONS_METERS.stature * anatomy.statureFactor * heightScale;
  const shoulderWidth =
    REFERENCE_HUMAN_PROPORTIONS_METERS.shoulderWidth *
    anatomy.statureFactor *
    heightScale *
    anatomy.breadthFactor *
    buildMul.shoulder;
  const chestDepth =
    REFERENCE_HUMAN_PROPORTIONS_METERS.chestDepth *
    anatomy.statureFactor *
    heightScale *
    anatomy.depthFactor *
    buildMul.depth;
  const waistWidth =
    REFERENCE_HUMAN_PROPORTIONS_METERS.waistWidth *
    anatomy.statureFactor *
    heightScale *
    anatomy.waistFactor *
    buildMul.waist;
  const hipWidth =
    REFERENCE_HUMAN_PROPORTIONS_METERS.hipWidth *
    anatomy.statureFactor *
    heightScale *
    anatomy.hipFactor *
    buildMul.hip;
  const armLength = stature * anatomy.armRatio;
  const legLength = stature * anatomy.legRatio;
  const headScale = anatomy.headScale;

  const profile = Object.freeze({
    raceId: resolvedRaceId,
    stature: roundMeters(stature),
    shoulderWidth: roundMeters(shoulderWidth),
    chestDepth: roundMeters(chestDepth),
    waistWidth: roundMeters(waistWidth),
    hipWidth: roundMeters(hipWidth),
    armLength: roundMeters(armLength),
    legLength: roundMeters(legLength),
    headScale: roundMeters(headScale),
    footPlaneY: 0,
  });

  const check = validateBodyProfile(profile);
  if (!check.ok) {
    const err = new Error(`Generated BodyProfile failed contract validation: ${check.errors.map((e) => e.message).join('; ')}`);
    err.code = 'INVALID_BODY_PROFILE';
    err.errors = check.errors;
    throw err;
  }

  return profile;
}

/**
 * Derives non-uniform character root XYZ scale factors from a canonical BodyProfile
 * relative to the 0.036m standard reference humanoid mesh.
 */
export function computeRigScaleFromBodyProfile(bodyProfile) {
  const profile = bodyProfile && typeof bodyProfile === 'object'
    ? bodyProfile
    : resolveRaceBodyProfile('human');
  const scaleY = profile.stature / REFERENCE_HUMAN_PROPORTIONS_METERS.stature;
  const scaleX = profile.shoulderWidth / REFERENCE_HUMAN_PROPORTIONS_METERS.shoulderWidth;
  const scaleZ = profile.chestDepth / REFERENCE_HUMAN_PROPORTIONS_METERS.chestDepth;
  return {
    scaleX: roundMeters(scaleX),
    scaleY: roundMeters(scaleY),
    scaleZ: roundMeters(scaleZ),
    headRatio: roundMeters(profile.headScale),
  };
}

/**
 * Converts a Three.js Matrix4 (or 16-number array) into a frozen 16-element Mat4Tuple.
 */
export function toMat4Tuple(matOrArray) {
  const els = matOrArray?.isMatrix4 ? matOrArray.elements : Array.isArray(matOrArray) ? matOrArray : null;
  if (!els || els.length !== 16) {
    throw new Error('Expected Matrix4 or 16-element array for Mat4Tuple conversion');
  }
  const out = new Array(16);
  for (let i = 0; i < 16; i += 1) {
    const v = Number(els[i]);
    out[i] = Object.is(v, -0) ? 0 : v;
  }
  return Object.freeze(out);
}

/**
 * Converts a SocketTransform or Mat4Tuple or Matrix4 into a Three.js Matrix4.
 */
export function toThreeMatrix4(input, out = new THREE.Matrix4()) {
  if (!input) {
    return out.identity();
  }
  if (input.isMatrix4) {
    return out.copy(input);
  }
  if (Array.isArray(input) && input.length === 16) {
    out.fromArray(input);
    return out;
  }
  if (Array.isArray(input.localMatrix) && input.localMatrix.length === 16) {
    out.fromArray(input.localMatrix);
    return out;
  }
  const pos = input.position || input.offset || { x: 0, y: 0, z: 0 };
  const scale = input.scale || { x: 1, y: 1, z: 1 };
  const pVec = new THREE.Vector3(
    Number(pos.x) || 0,
    Number(pos.y) || 0,
    Number(pos.z) || 0
  );
  const sVec = new THREE.Vector3(
    Number.isFinite(Number(scale.x)) ? Number(scale.x) : 1,
    Number.isFinite(Number(scale.y)) ? Number(scale.y) : 1,
    Number.isFinite(Number(scale.z)) ? Number(scale.z) : 1
  );
  const quat = new THREE.Quaternion();
  if (input.rotation && typeof input.rotation === 'object' && 'w' in input.rotation) {
    quat.set(
      Number(input.rotation.x) || 0,
      Number(input.rotation.y) || 0,
      Number(input.rotation.z) || 0,
      Number.isFinite(Number(input.rotation.w)) ? Number(input.rotation.w) : 1
    ).normalize();
  } else if (input.rotationEuler && typeof input.rotationEuler === 'object') {
    const e = new THREE.Euler(
      Number(input.rotationEuler.x) || 0,
      Number(input.rotationEuler.y) || 0,
      Number(input.rotationEuler.z) || 0,
      input.rotationEuler.order || 'XYZ'
    );
    quat.setFromEuler(e);
  } else if (input.rotation && typeof input.rotation === 'object') {
    const e = new THREE.Euler(
      Number(input.rotation.x) || 0,
      Number(input.rotation.y) || 0,
      Number(input.rotation.z) || 0,
      input.rotation.order || 'XYZ'
    );
    quat.setFromEuler(e);
  }
  return out.compose(pVec, quat, sVec);
}

/**
 * Extracts a pure SE(3) rigid transform (orthonormal SO(3) rotation + exact translation,
 * scale = [1, 1, 1], det = +1, shear = 0) from any invertible affine 4x4 matrix,
 * even when non-uniform root/bone scaling + child rotations introduced severe shear.
 *
 * Uses Higham Newton-Schulz polar decomposition R_{k+1} = 0.5 * (R_k + R_k^{-T})
 * followed by right-handed Gram-Schmidt polish to reach < 1e-14 orthogonality error.
 */
export function extractRigidBoneMatrix4(sourceMatrix, outMatrix = new THREE.Matrix4()) {
  const e = sourceMatrix?.isMatrix4 ? sourceMatrix.elements : sourceMatrix;
  if (!e || e.length !== 16) {
    const err = new Error('extractRigidBoneMatrix4 requires a 4x4 Matrix4 or 16-element tuple');
    err.code = 'INVALID_MATRIX_INPUT';
    throw err;
  }

  for (let i = 0; i < 16; i += 1) {
    if (!Number.isFinite(e[i])) {
      const err = new Error(`Non-finite matrix element at index ${i}: ${String(e[i])}`);
      err.code = 'NON_FINITE_MATRIX';
      throw err;
    }
  }

  // Column-major upper-left 3x3 basis columns c0, c1, c2
  let c0x = e[0], c0y = e[1], c0z = e[2];
  let c1x = e[4], c1y = e[5], c1z = e[6];
  let c2x = e[8], c2y = e[9], c2z = e[10];
  const tx = e[12], ty = e[13], tz = e[14];

  const n0 = Math.hypot(c0x, c0y, c0z);
  const n1 = Math.hypot(c1x, c1y, c1z);
  const n2 = Math.hypot(c2x, c2y, c2z);
  if (n0 < 1e-9 || n1 < 1e-9 || n2 < 1e-9) {
    const err = new Error('Degenerate zero-length basis column in bone matrix');
    err.code = 'DEGENERATE_BONE_MATRIX';
    throw err;
  }

  // Pre-normalize columns to condition polar iteration
  let r00 = c0x / n0, r10 = c0y / n0, r20 = c0z / n0;
  let r01 = c1x / n1, r11 = c1y / n1, r21 = c1z / n1;
  let r02 = c2x / n2, r12 = c2y / n2, r22 = c2z / n2;

  let det0 =
    r00 * (r11 * r22 - r12 * r21) -
    r01 * (r10 * r22 - r12 * r20) +
    r02 * (r10 * r21 - r11 * r20);

  if (!Number.isFinite(det0) || Math.abs(det0) < 1e-8) {
    const err = new Error(`Singular or collinear 3x3 basis in bone matrix (det=${String(det0)})`);
    err.code = 'SINGULAR_BONE_MATRIX';
    throw err;
  }

  // Enforce right-handed orientation (det > 0) before polar iteration
  if (det0 < 0) {
    r02 = -r02;
    r12 = -r12;
    r22 = -r22;
  }

  // 6 Newton-Schulz polar iterations: R_{k+1} = 0.5 * (R_k + (R_k^-1)^T)
  for (let iter = 0; iter < 6; iter += 1) {
    // Cofactors of R_k (which equal (adj R_k)^T, i.e., det(R_k) * R_k^{-T})
    const cof00 = r11 * r22 - r12 * r21;
    const cof10 = -(r01 * r22 - r02 * r21);
    const cof20 = r01 * r12 - r02 * r11;

    const cof01 = -(r10 * r22 - r12 * r20);
    const cof11 = r00 * r22 - r02 * r20;
    const cof21 = -(r00 * r12 - r02 * r10);

    const cof02 = r10 * r21 - r11 * r20;
    const cof12 = -(r00 * r21 - r01 * r20);
    const cof22 = r00 * r11 - r01 * r10;

    const det = r00 * cof00 + r01 * cof01 + r02 * cof02;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-10) break;
    const invDet = 1.0 / det;

    const next00 = 0.5 * (r00 + cof00 * invDet);
    const next10 = 0.5 * (r10 + cof10 * invDet);
    const next20 = 0.5 * (r20 + cof20 * invDet);

    const next01 = 0.5 * (r01 + cof01 * invDet);
    const next11 = 0.5 * (r11 + cof11 * invDet);
    const next21 = 0.5 * (r21 + cof21 * invDet);

    const next02 = 0.5 * (r02 + cof02 * invDet);
    const next12 = 0.5 * (r12 + cof12 * invDet);
    const next22 = 0.5 * (r22 + cof22 * invDet);

    const diff =
      Math.abs(next00 - r00) + Math.abs(next11 - r11) + Math.abs(next22 - r22) +
      Math.abs(next01 - r01) + Math.abs(next02 - r02) + Math.abs(next12 - r12);

    r00 = next00; r10 = next10; r20 = next20;
    r01 = next01; r11 = next11; r21 = next21;
    r02 = next02; r12 = next12; r22 = next22;

    if (diff < 1e-14) break;
  }

  // Final right-handed Gram-Schmidt polish for machine-epsilon SO(3) orthonormality
  const u0Len = Math.hypot(r00, r10, r20);
  const u0x = r00 / u0Len;
  const u0y = r10 / u0Len;
  const u0z = r20 / u0Len;

  const dot01 = r01 * u0x + r11 * u0y + r21 * u0z;
  let u1x = r01 - dot01 * u0x;
  let u1y = r11 - dot01 * u0y;
  let u1z = r21 - dot01 * u0z;
  const u1Len = Math.hypot(u1x, u1y, u1z);
  u1x /= u1Len;
  u1y /= u1Len;
  u1z /= u1Len;

  // u2 = u0 x u1 guarantees det = +1 and exact orthogonality
  const u2x = u0y * u1z - u0z * u1y;
  const u2y = u0z * u1x - u0x * u1z;
  const u2z = u0x * u1y - u0y * u1x;

  outMatrix.set(
    u0x, u1x, u2x, tx,
    u0y, u1y, u2y, ty,
    u0z, u1z, u2z, tz,
    0, 0, 0, 1
  );
  return outMatrix;
}

/**
 * Validates any 4x4 attachment/world matrix for finiteness, positive determinant,
 * zero shear (orthogonality error < maxOrthoError), and uniform 3-axis scale.
 */
export function validateAttachmentMatrix(matrixOrTuple, options = {}) {
  const maxOrthoError = options.maxOrthogonalityError ?? 1e-5;
  const maxScaleSpreadRatio = options.maxScaleSpreadRatio ?? 1e-4;
  const allowNonUniformScale = options.allowNonUniformScale === true;
  const errors = [];

  const e = matrixOrTuple?.isMatrix4 ? matrixOrTuple.elements : matrixOrTuple;
  if (!e || e.length !== 16) {
    return {
      ok: false,
      determinant: 0,
      axisScales: [0, 0, 0],
      scaleSpreadRatio: Infinity,
      maxOrthogonalityError: Infinity,
      errors: ['INVALID_MATRIX_LENGTH'],
    };
  }

  for (let i = 0; i < 16; i += 1) {
    if (!Number.isFinite(e[i])) {
      errors.push(`NON_FINITE_ELEMENT_${i}`);
    }
  }
  if (errors.length > 0) {
    return {
      ok: false,
      determinant: NaN,
      axisScales: [NaN, NaN, NaN],
      scaleSpreadRatio: NaN,
      maxOrthogonalityError: NaN,
      errors,
    };
  }

  if (Math.abs(e[3]) > 1e-5 || Math.abs(e[7]) > 1e-5 || Math.abs(e[11]) > 1e-5 || Math.abs(e[15] - 1) > 1e-5) {
    errors.push('INVALID_AFFINE_BOTTOM_ROW');
  }

  const c0x = e[0], c0y = e[1], c0z = e[2];
  const c1x = e[4], c1y = e[5], c1z = e[6];
  const c2x = e[8], c2y = e[9], c2z = e[10];

  const s0 = Math.hypot(c0x, c0y, c0z);
  const s1 = Math.hypot(c1x, c1y, c1z);
  const s2 = Math.hypot(c2x, c2y, c2z);

  const det =
    c0x * (c1y * c2z - c1z * c2y) -
    c1x * (c0y * c2z - c0z * c2y) +
    c2x * (c0y * c1z - c0z * c1y);

  if (!(det > 1e-9) || s0 < 1e-6 || s1 < 1e-6 || s2 < 1e-6) {
    errors.push('NON_POSITIVE_DETERMINANT_OR_DEGENERATE_SCALE');
  }

  let maxDot = Infinity;
  let scaleSpreadRatio = Infinity;
  if (s0 >= 1e-9 && s1 >= 1e-9 && s2 >= 1e-9) {
    const d01 = Math.abs((c0x * c1x + c0y * c1y + c0z * c1z) / (s0 * s1));
    const d02 = Math.abs((c0x * c2x + c0y * c2y + c0z * c2z) / (s0 * s2));
    const d12 = Math.abs((c1x * c2x + c1y * c2y + c1z * c2z) / (s1 * s2));
    maxDot = Math.max(d01, d02, d12);
    if (maxDot >= maxOrthoError) {
      errors.push(`SHEAR_ORTHOGONALITY_EXCEEDED:${maxDot.toExponential(3)}`);
    }

    const minS = Math.min(s0, s1, s2);
    const maxS = Math.max(s0, s1, s2);
    scaleSpreadRatio = (maxS - minS) / Math.max(1e-9, (s0 + s1 + s2) / 3);
    if (!allowNonUniformScale && scaleSpreadRatio > maxScaleSpreadRatio) {
      errors.push(`NON_UNIFORM_AXIS_SCALE:${s0.toFixed(5)},${s1.toFixed(5)},${s2.toFixed(5)}`);
    }
  }

  return {
    ok: errors.length === 0,
    determinant: det,
    axisScales: [s0, s1, s2],
    scaleSpreadRatio,
    maxOrthogonalityError: maxDot,
    errors,
  };
}

/**
 * Core rigid socket matrix formula:
 *   W_item = W_bone_rigid * L_socket_rigid * S_uniform(itemScale) * (L_grip_rigid)^-1
 *   L_item = (W_parent)^-1 * W_item   (when parentWorldMatrix is provided)
 */
export function solveRigidSocketMatrix4({
  boneWorldMatrix,
  socketLocalTransform = null,
  gripLocalTransform = null,
  itemScale = 1.0,
  parentWorldMatrix = null,
}) {
  const safeScale = Number(itemScale);
  if (!Number.isFinite(safeScale) || safeScale <= 0) {
    const err = new Error(`itemScale must be a positive finite number, received ${String(itemScale)}`);
    err.code = 'INVALID_ITEM_SCALE';
    throw err;
  }

  const wBoneRigid = extractRigidBoneMatrix4(boneWorldMatrix, new THREE.Matrix4());
  const rawSocketMat = toThreeMatrix4(socketLocalTransform, new THREE.Matrix4());
  const lSocketRigid = extractRigidBoneMatrix4(rawSocketMat, new THREE.Matrix4());

  const rawGripMat = toThreeMatrix4(gripLocalTransform, new THREE.Matrix4());
  const lGripRigid = extractRigidBoneMatrix4(rawGripMat, new THREE.Matrix4());
  const lGripInv = lGripRigid.clone().invert();

  const sUniform = new THREE.Matrix4().makeScale(safeScale, safeScale, safeScale);

  const wItem = new THREE.Matrix4()
    .copy(wBoneRigid)
    .multiply(lSocketRigid)
    .multiply(sUniform)
    .multiply(lGripInv);

  let lItem = wItem.clone();
  if (parentWorldMatrix) {
    const wParent = toThreeMatrix4(parentWorldMatrix, new THREE.Matrix4());
    const detParent = wParent.determinant();
    if (!Number.isFinite(detParent) || Math.abs(detParent) < 1e-10) {
      const err = new Error('Singular parentWorldMatrix cannot be inverted for local attachment');
      err.code = 'SINGULAR_PARENT_MATRIX';
      throw err;
    }
    const wParentInv = wParent.clone().invert();
    lItem = wParentInv.multiply(wItem);
  }

  return {
    wBoneRigid,
    lSocketRigid,
    lGripRigid,
    lGripInv,
    wItem,
    lItem,
    itemScale: safeScale,
  };
}

/**
 * Applies shear-free rigid world compensation directly to a mounted Three.js child Object3D
 * that has already been positioned in local TRS under a potentially non-uniformly scaled parent.
 * Keeps its current world origin, replaces its sheared/scaled 3x3 world basis with its pure
 * orthonormal SO(3) rotation * uniform itemScale, and writes L_item = W_parent^-1 * W_rigid.
 */
export function compensateMountedNodeRigidWorldMatrix(node, itemScale = 1.0) {
  if (!node || !node.isObject3D || !node.parent) return null;
  node.parent.updateWorldMatrix(true, false);
  if (!node.matrixAutoUpdate) {
    node.matrixAutoUpdate = true;
  }
  node.updateMatrix();
  node.matrixWorld.multiplyMatrices(node.parent.matrixWorld, node.matrix);

  const wRigid = extractRigidBoneMatrix4(node.matrixWorld, new THREE.Matrix4());
  const s = Number.isFinite(Number(itemScale)) && Number(itemScale) > 0 ? Number(itemScale) : 1.0;
  if (Math.abs(s - 1.0) > 1e-7) {
    wRigid.scale(new THREE.Vector3(s, s, s));
  }

  const wParentInv = new THREE.Matrix4().copy(node.parent.matrixWorld).invert();
  const lCompensated = new THREE.Matrix4().multiplyMatrices(wParentInv, wRigid);

  node.matrixAutoUpdate = false;
  node.matrix.copy(lCompensated);
  node.matrixWorld.copy(wRigid);
  node.matrixWorldNeedsUpdate = false;
  for (let i = 0; i < node.children.length; i += 1) {
    node.children[i].updateMatrixWorld(true);
  }
  node.userData = node.userData || {};
  node.userData.rigidWorldCompensated = true;
  node.userData.rigidItemScale = s;
  return wRigid;
}

/**
 * Builds the 17 canonical BodyRegionBounds (plus non-enumerable HEAD) in meters
 * scaled accurately to the character's BodyProfile for WP-03-05 garment shell & mask culling.
 */
export function buildCanonicalBodyRegionBounds(bodyProfile) {
  const bp = bodyProfile || resolveRaceBodyProfile('human');
  const halfShoulder = bp.shoulderWidth * 0.5;
  const halfChestD = bp.chestDepth * 0.5;
  const halfWaist = bp.waistWidth * 0.5;
  const halfHip = bp.hipWidth * 0.5;
  const upperArmLen = bp.armLength * 0.46;
  const forearmLen = bp.armLength * 0.40;
  const handLen = bp.armLength * 0.14;
  const thighLen = bp.legLength * 0.50;
  const shinLen = bp.legLength * 0.42;
  const footH = Math.max(0.055, bp.legLength * 0.08);
  const limbRadArm = Math.max(0.036, bp.shoulderWidth * 0.115);
  const limbRadForearm = Math.max(0.030, bp.shoulderWidth * 0.098);
  const limbRadThigh = Math.max(0.052, bp.hipWidth * 0.215);
  const limbRadShin = Math.max(0.042, bp.hipWidth * 0.175);

  const makeBounds = (regionId, boneId, cx, cy, cz, hx, hy, hz) => {
    const rx = roundMeters(Math.max(0.01, hx));
    const ry = roundMeters(Math.max(0.01, hy));
    const rz = roundMeters(Math.max(0.01, hz));
    return Object.freeze({
      regionId,
      boneId,
      centerLocal: Object.freeze({ x: roundMeters(cx), y: roundMeters(cy), z: roundMeters(cz) }),
      halfExtents: Object.freeze({ x: rx, y: ry, z: rz }),
      radiusMeters: roundMeters(Math.max(rx, rz)),
    });
  };

  const regions = {
    CHEST: makeBounds('CHEST', 'chest', 0, 0.03, halfChestD * 0.25, halfShoulder * 0.88, bp.stature * 0.085, halfChestD * 0.78),
    BACK: makeBounds('BACK', 'chest', 0, 0.03, -halfChestD * 0.30, halfShoulder * 0.86, bp.stature * 0.085, halfChestD * 0.72),
    ABDOMEN: makeBounds('ABDOMEN', 'spine', 0, 0.01, 0, halfWaist, bp.stature * 0.065, halfChestD * 0.88),
    PELVIS: makeBounds('PELVIS', 'pelvis', 0, 0.0, 0, halfHip, bp.stature * 0.060, halfChestD * 0.92),
    UPPER_ARM_L: makeBounds('UPPER_ARM_L', 'upperArm.L', 0, -upperArmLen * 0.5, 0, limbRadArm, upperArmLen * 0.5, limbRadArm),
    UPPER_ARM_R: makeBounds('UPPER_ARM_R', 'upperArm.R', 0, -upperArmLen * 0.5, 0, limbRadArm, upperArmLen * 0.5, limbRadArm),
    FOREARM_L: makeBounds('FOREARM_L', 'forearm.L', 0, -forearmLen * 0.5, 0, limbRadForearm, forearmLen * 0.5, limbRadForearm),
    FOREARM_R: makeBounds('FOREARM_R', 'forearm.R', 0, -forearmLen * 0.5, 0, limbRadForearm, forearmLen * 0.5, limbRadForearm),
    THIGH_L: makeBounds('THIGH_L', 'thigh.L', 0, -thighLen * 0.5, 0, limbRadThigh, thighLen * 0.5, limbRadThigh),
    THIGH_R: makeBounds('THIGH_R', 'thigh.R', 0, -thighLen * 0.5, 0, limbRadThigh, thighLen * 0.5, limbRadThigh),
    SHIN_L: makeBounds('SHIN_L', 'shin.L', 0, -shinLen * 0.5, 0, limbRadShin, shinLen * 0.5, limbRadShin),
    SHIN_R: makeBounds('SHIN_R', 'shin.R', 0, -shinLen * 0.5, 0, limbRadShin, shinLen * 0.5, limbRadShin),
    NECK: makeBounds('NECK', 'neck', 0, bp.stature * 0.02, 0, bp.shoulderWidth * 0.16, bp.stature * 0.03, bp.chestDepth * 0.28),
    HAND_L: makeBounds('HAND_L', 'hand.L', 0, -handLen * 0.35, 0.015, limbRadForearm * 0.92, handLen * 0.55, limbRadForearm * 0.95),
    HAND_R: makeBounds('HAND_R', 'hand.R', 0, -handLen * 0.35, 0.015, limbRadForearm * 0.92, handLen * 0.55, limbRadForearm * 0.95),
    FOOT_L: makeBounds('FOOT_L', 'foot.L', 0, footH * 0.35, 0.035, limbRadShin * 1.05, footH * 0.5, limbRadShin * 1.65),
    FOOT_R: makeBounds('FOOT_R', 'foot.R', 0, footH * 0.35, 0.035, limbRadShin * 1.05, footH * 0.5, limbRadShin * 1.65),
  };

  // Non-enumerable 18th anatomical region HEAD so Object.keys(regions) matches frozen BODY_REGIONS
  // 1:1 while direct lookup regions.HEAD is also available.
  const headRadius = roundMeters(0.115 * bp.headScale * Math.sqrt(bp.stature / REFERENCE_HUMAN_PROPORTIONS_METERS.stature));
  Object.defineProperty(regions, 'HEAD', {
    value: makeBounds('HEAD', 'head', 0, headRadius * 0.85, 0, headRadius, headRadius * 1.12, headRadius * 1.05),
    enumerable: false,
    configurable: true,
  });

  return attachNonEnumerableMapCompat(regions);
}

/**
 * Builds canonical SocketTransform definitions parameterized in physical meters from BodyProfile.
 * Every socket local matrix is strictly rigid (scale = [1, 1, 1], det = +1, zero shear).
 */
export function buildCanonicalSocketDefinitions(bodyProfile) {
  const bp = bodyProfile || resolveRaceBodyProfile('human');
  const halfChestD = bp.chestDepth * 0.5;
  const halfHipW = bp.hipWidth * 0.5;
  const headCrownY = 0.19 * bp.headScale;
  const faceForwardZ = 0.105 * bp.headScale;
  const forearmShieldX = Math.max(0.042, bp.shoulderWidth * 0.12);

  const makeSocket = (socketId, parentBoneId, pos, eulerX = 0, eulerY = 0, eulerZ = 0, inheritScale = false) => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(eulerX, eulerY, eulerZ, 'XYZ'));
    const p = {
      x: roundMeters(pos.x || 0),
      y: roundMeters(pos.y || 0),
      z: roundMeters(pos.z || 0),
    };
    const rot = {
      x: roundMeters(q.x),
      y: roundMeters(q.y),
      z: roundMeters(q.z),
      w: roundMeters(q.w),
    };
    const scale = { x: 1, y: 1, z: 1 };
    const mat = new THREE.Matrix4().compose(
      new THREE.Vector3(p.x, p.y, p.z),
      new THREE.Quaternion(q.x, q.y, q.z, q.w),
      new THREE.Vector3(1, 1, 1)
    );
    return Object.freeze({
      socketId,
      parentBoneId,
      position: Object.freeze(p),
      rotation: Object.freeze(rot),
      scale: Object.freeze(scale),
      inheritScale: Boolean(inheritScale),
      localMatrix: toMat4Tuple(mat),
    });
  };

  const sockets = {};
  for (const boneId of CANONICAL_BONE_IDS) {
    sockets[boneId] = makeSocket(boneId, boneId, { x: 0, y: 0, z: 0 }, 0, 0, 0, false);
  }

  // Primary hand weapon / tool grips
  sockets['grip.L'] = makeSocket('grip.L', 'hand.L', { x: 0, y: 0, z: 0 }, 0, 0, 0, false);
  sockets['grip.R'] = makeSocket('grip.R', 'hand.R', { x: 0, y: 0, z: 0 }, 0, 0, 0, false);

  // Forearm shield buckles (orthogonal to forearm so circular shields never shear)
  sockets['shield.L'] = makeSocket('shield.L', 'forearm.L', { x: -forearmShieldX, y: -0.05, z: 0.03 }, 0, -Math.PI * 0.5, 0, false);
  sockets['shield.R'] = makeSocket('shield.R', 'forearm.R', { x: forearmShieldX, y: -0.05, z: 0.03 }, 0, Math.PI * 0.5, 0, false);

  // Dorsal stowage & cape sockets (chest local -Z points straight out the back)
  sockets['cape.root'] = makeSocket('cape.root', 'chest', { x: 0, y: 0.08, z: -(halfChestD + 0.018) }, 0.08, 0, 0, false);
  sockets['back.high'] = makeSocket('back.high', 'chest', { x: 0, y: 0.06, z: -(halfChestD + 0.038) }, 0.12, Math.PI, -0.52, false);
  sockets['back.low'] = makeSocket('back.low', 'spine', { x: 0, y: 0.02, z: -(halfChestD + 0.036) }, 0.08, Math.PI, 0, false);
  sockets['back.left'] = makeSocket('back.left', 'chest', { x: -bp.shoulderWidth * 0.22, y: 0.06, z: -(halfChestD + 0.040) }, 0.12, Math.PI, 0.52, false);
  sockets['back.right'] = makeSocket('back.right', 'chest', { x: bp.shoulderWidth * 0.22, y: 0.06, z: -(halfChestD + 0.040) }, 0.12, Math.PI, -0.52, false);

  // Belt / waist scabbards and pouches
  sockets['belt.L'] = makeSocket('belt.L', 'pelvis', { x: -(halfHipW + 0.022), y: 0.015, z: 0.01 }, 0.22, 0, -0.10, false);
  sockets['belt.R'] = makeSocket('belt.R', 'pelvis', { x: halfHipW + 0.022, y: 0.015, z: 0.01 }, 0.22, 0, 0.10, false);

  // Headwear crown & face accessory sockets
  sockets['head.crown'] = makeSocket('head.crown', 'head', { x: 0, y: headCrownY, z: 0 }, 0, 0, 0, false);
  sockets['head.face'] = makeSocket('head.face', 'head', { x: 0, y: 0.04 * bp.headScale, z: faceForwardZ }, 0, 0, 0, false);

  // Two-handed harp / glockenspiel / accordion chest cradle
  sockets['chest.cradle'] = makeSocket('chest.cradle', 'chest', { x: 0, y: -0.02, z: halfChestD + 0.085 }, -0.08, 0, 0, false);

  return attachNonEnumerableMapCompat(sockets);
}

/**
 * Ensures all 20 CanonicalBoneId Object3D nodes exist in a HeroicMiniatureSculptor3D
 * character hierarchy without altering existing mesh pivot names used by wardrobe/combat.
 */
export function ensureCanonicalBonesOnCharacterGroup(characterGroup, options = {}) {
  const root = characterGroup?.root?.isObject3D ? characterGroup.root : characterGroup;
  if (!root || !root.isObject3D) {
    const err = new Error('ensureCanonicalBonesOnCharacterGroup requires a valid Three.js character root Object3D');
    err.code = 'INVALID_CHARACTER_GROUP';
    throw err;
  }

  const rig = root.userData?.rig || characterGroup?.rig || null;
  const vs = Number(rig?.voxelSize || options.voxelSize || CANONICAL_VOXEL_UNIT_METERS);

  const raceId =
    options.raceId ||
    rig?.v19NormalizedAppearance?.raceId ||
    rig?.raceId ||
    root.userData?.raceId ||
    'human';
  const heightScale =
    options.heightScale ??
    rig?.sliderHeightScale ??
    rig?.v19NormalizedAppearance?.heightScale ??
    root.userData?.appearanceMorph?.heightScale ??
    HEIGHT_SLIDER_DEFAULT;
  const bodyBuildId =
    options.bodyBuildId ??
    rig?.bodyBuildId ??
    rig?.v19NormalizedAppearance?.bodyBuildId ??
    rig?.v19NormalizedAppearance?.bodyBuild ??
    root.userData?.appearanceMorph?.bodyBuildId ??
    'balanced';

  const bodyProfile =
    options.bodyProfile && validateBodyProfile(options.bodyProfile).ok
      ? options.bodyProfile
      : resolveRaceBodyProfile(raceId, { heightScale, bodyBuildId });

  const torsoNode = rig?.torsoMesh || root.getObjectByName?.('torsoMesh') || root;
  const headPivot = rig?.headPivot || root.getObjectByName?.('headPivot') || root;
  const leftArmPivot = rig?.leftArmPivot || root.getObjectByName?.('leftArmPivot') || torsoNode;
  const rightArmPivot = rig?.rightArmPivot || root.getObjectByName?.('rightArmPivot') || torsoNode;
  const leftLegPivot = rig?.leftLegPivot || root.getObjectByName?.('leftLegPivot') || root;
  const rightLegPivot = rig?.rightLegPivot || root.getObjectByName?.('rightLegPivot') || root;

  const shoulderOffsetX = Math.abs(leftArmPivot.position?.x || 8.75 * vs) || 8.75 * vs;

  const ensureChildBone = (parent, boneId, lx, ly, lz) => {
    let existing = null;
    for (let i = 0; i < parent.children.length; i += 1) {
      const ch = parent.children[i];
      if (ch.name === boneId && ch.userData?.isCanonicalBoneNode) {
        existing = ch;
        break;
      }
    }
    if (!existing) {
      existing = new THREE.Group();
      existing.name = boneId;
      existing.userData.isCanonicalBoneNode = true;
      existing.userData.canonicalBoneId = boneId;
      parent.add(existing);
    }
    existing.position.set(lx, ly, lz);
    return existing;
  };

  root.userData = root.userData || {};
  root.userData.canonicalBoneId = 'root';

  const pelvis = ensureChildBone(torsoNode, 'pelvis', 0, 0, 0);
  const spine = ensureChildBone(pelvis, 'spine', 0, 5.5 * vs, 0);
  const chest = ensureChildBone(spine, 'chest', 0, 6.5 * vs, 0);
  const neck = ensureChildBone(chest, 'neck', 0, 4.0 * vs, 0);
  const head = ensureChildBone(headPivot, 'head', 0, 3.2 * vs, 0);

  const shoulderL = ensureChildBone(chest, 'shoulder.L', -shoulderOffsetX * 0.72, 2.0 * vs, 0);
  const shoulderR = ensureChildBone(chest, 'shoulder.R', shoulderOffsetX * 0.72, 2.0 * vs, 0);

  const upperArmL = ensureChildBone(leftArmPivot, 'upperArm.L', 0, 0, 0);
  const forearmL = ensureChildBone(upperArmL, 'forearm.L', 0, -7.5 * vs, 0.2 * vs);
  const handL = ensureChildBone(forearmL, 'hand.L', -0.25 * vs, -7.5 * vs, 2.3 * vs);

  const upperArmR = ensureChildBone(rightArmPivot, 'upperArm.R', 0, 0, 0);
  const forearmR = ensureChildBone(upperArmR, 'forearm.R', 0, -7.5 * vs, 0.2 * vs);
  const handR = ensureChildBone(forearmR, 'hand.R', 0.25 * vs, -7.5 * vs, 2.3 * vs);

  const thighL = ensureChildBone(leftLegPivot, 'thigh.L', 0, 0, 0);
  const shinL = ensureChildBone(thighL, 'shin.L', 0, -9.5 * vs, 0);
  const footL = ensureChildBone(shinL, 'foot.L', 0, -8.5 * vs, 1.0 * vs);

  const thighR = ensureChildBone(rightLegPivot, 'thigh.R', 0, 0, 0);
  const shinR = ensureChildBone(thighR, 'shin.R', 0, -9.5 * vs, 0);
  const footR = ensureChildBone(shinR, 'foot.R', 0, -8.5 * vs, 1.0 * vs);

  const canonicalBones = attachNonEnumerableMapCompat({
    root,
    pelvis,
    spine,
    chest,
    neck,
    head,
    'shoulder.L': shoulderL,
    'shoulder.R': shoulderR,
    'upperArm.L': upperArmL,
    'upperArm.R': upperArmR,
    'forearm.L': forearmL,
    'forearm.R': forearmR,
    'hand.L': handL,
    'hand.R': handR,
    'thigh.L': thighL,
    'thigh.R': thighR,
    'shin.L': shinL,
    'shin.R': shinR,
    'foot.L': footL,
    'foot.R': footR,
  });

  const bodyRegions = buildCanonicalBodyRegionBounds(bodyProfile);
  const canonicalSockets = buildCanonicalSocketDefinitions(bodyProfile);

  root.userData.bodyProfile = bodyProfile;
  root.userData.canonicalBones = canonicalBones;
  root.userData.canonicalSockets = canonicalSockets;
  root.userData.bodyRegions = bodyRegions;
  if (rig) {
    rig.bodyProfile = bodyProfile;
    rig.canonicalBones = canonicalBones;
    rig.canonicalSockets = canonicalSockets;
    rig.bodyRegions = bodyRegions;
  }

  return {
    root,
    canonicalBones,
    canonicalSockets,
    bodyRegions,
    bodyProfile,
  };
}

/**
 * Extracts a canonical RigDefinition (src/contracts/Rig.d.ts) from a characterGroup or rig.
 * Bind-pose bone matrices are expressed in character-root space with rigid orthonormal rotations
 * and meter-accurate positions so every entry has det === +1 and 0 NaN/Infinity.
 */
export function extractRigDefinition(characterGroupOrRig, options = {}) {
  const root = characterGroupOrRig?.root?.isObject3D ? characterGroupOrRig.root : characterGroupOrRig;
  if (!root || !root.isObject3D) {
    const err = new Error('extractRigDefinition requires a valid Three.js characterGroup or rig');
    err.code = 'INVALID_CHARACTER_GROUP';
    throw err;
  }

  const ensured = ensureCanonicalBonesOnCharacterGroup(root, options);
  const { canonicalBones, canonicalSockets, bodyRegions, bodyProfile } = ensured;

  root.updateWorldMatrix(true, true);

  // Express bindPose relative to the character's grounded rigid root frame (removing any external scene placement)
  const rootRigidWorld = extractRigidBoneMatrix4(root.matrixWorld, new THREE.Matrix4());
  const rootRigidWorldInv = rootRigidWorld.clone().invert();
  const relMat = new THREE.Matrix4();
  const rigidBoneWorld = new THREE.Matrix4();

  const bindPose = {};
  for (const boneId of CANONICAL_BONE_IDS) {
    const boneNode = canonicalBones[boneId];
    extractRigidBoneMatrix4(boneNode.matrixWorld, rigidBoneWorld);
    relMat.multiplyMatrices(rootRigidWorldInv, rigidBoneWorld);
    bindPose[boneId] = toMat4Tuple(relMat);
  }
  attachNonEnumerableMapCompat(bindPose);

  const rigDef = Object.freeze({
    version: CANONICAL_RIG_VERSION,
    voxelUnitMeters: CANONICAL_VOXEL_UNIT_METERS,
    bindPose,
    sockets: canonicalSockets,
    regions: bodyRegions,
    bodyProfile,
  });

  root.userData.rigDefinition = rigDef;
  if (root.userData.rig) {
    root.userData.rig.rigDefinition = rigDef;
  }
  return rigDef;
}

/**
 * Looks up a canonical bone Object3D on a characterGroup or rig (supporting aliases).
 */
export function getCharacterBoneNode(characterGroupOrRig, rawBoneId) {
  const root = characterGroupOrRig?.root?.isObject3D ? characterGroupOrRig.root : characterGroupOrRig;
  if (!root || !root.isObject3D) return null;
  const canonicalId = resolveCanonicalBoneId(rawBoneId, { strict: false });
  if (!canonicalId) return null;
  if (!root.userData?.canonicalBones) {
    ensureCanonicalBonesOnCharacterGroup(root);
  }
  return root.userData?.canonicalBones?.[canonicalId] || null;
}

const _SCRATCH_BOX = new THREE.Box3();
const _SCRATCH_BOX_CHILD = new THREE.Box3();
const _SCRATCH_MAT_INV = new THREE.Matrix4();
const _SCRATCH_MAT_REL = new THREE.Matrix4();

function computeCandidateItemBoundsInReferenceFrame(itemObj, candidateItemWorldMat, refWorldRigidMatrix, outBox = _SCRATCH_BOX) {
  outBox.makeEmpty();
  if (!itemObj || !itemObj.isObject3D) return outBox;
  const refInv = new THREE.Matrix4().copy(refWorldRigidMatrix).invert();
  const walk = (node, accFromItem) => {
    if (!node || node.visible === false) return;
    let curFromItem = accFromItem;
    if (node !== itemObj) {
      if (node.matrixAutoUpdate) node.updateMatrix();
      curFromItem = new THREE.Matrix4().multiplyMatrices(accFromItem, node.matrix);
    }
    if (node.isMesh && node.geometry) {
      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
      const gBox = node.geometry.boundingBox;
      if (gBox && !gBox.isEmpty()) {
        const toRef = new THREE.Matrix4().multiplyMatrices(refInv, candidateItemWorldMat).multiply(curFromItem);
        _SCRATCH_BOX_CHILD.copy(gBox).applyMatrix4(toRef);
        outBox.union(_SCRATCH_BOX_CHILD);
      }
    }
    for (let i = 0; i < node.children.length; i += 1) {
      walk(node.children[i], curFromItem);
    }
  };
  walk(itemObj, new THREE.Matrix4().identity());
  return outBox;
}

function computeObjectBoundsInReferenceFrame(targetObj, refWorldRigidMatrix, outBox = _SCRATCH_BOX) {
  outBox.makeEmpty();
  if (!targetObj || !targetObj.isObject3D) return outBox;
  targetObj.updateWorldMatrix(true, true);
  _SCRATCH_MAT_INV.copy(refWorldRigidMatrix).invert();
  targetObj.traverse((node) => {
    if (!node.isMesh || !node.visible || !node.geometry) return;
    if (!node.geometry.boundingBox) {
      node.geometry.computeBoundingBox();
    }
    const gBox = node.geometry.boundingBox;
    if (!gBox || gBox.isEmpty()) return;
    _SCRATCH_MAT_REL.multiplyMatrices(_SCRATCH_MAT_INV, node.matrixWorld);
    _SCRATCH_BOX_CHILD.copy(gBox).applyMatrix4(_SCRATCH_MAT_REL);
    outBox.union(_SCRATCH_BOX_CHILD);
  });
  return outBox;
}

function measureLocalHalfDepthZ(itemObj, colliderShapes = null, fallbackHalfDepth = 0.03) {
  if (Array.isArray(colliderShapes) && colliderShapes.length > 0) {
    let maxHalfZ = 0;
    for (const col of colliderShapes) {
      if (col?.kind === 'aabb' && col.bounds?.min && col.bounds?.max) {
        maxHalfZ = Math.max(maxHalfZ, (col.bounds.max.z - col.bounds.min.z) * 0.5);
      } else if (col?.kind === 'obb' && col.bounds?.halfExtents) {
        maxHalfZ = Math.max(maxHalfZ, Math.abs(col.bounds.halfExtents.z));
      } else if (col?.kind === 'capsule' && col.capsule) {
        maxHalfZ = Math.max(maxHalfZ, Math.abs(col.capsule.radius));
      }
    }
    if (maxHalfZ > 0) return maxHalfZ;
  }
  if (itemObj && itemObj.isObject3D) {
    const localBox = new THREE.Box3();
    itemObj.traverse((node) => {
      if (!node.isMesh || !node.geometry) return;
      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
      if (node.geometry.boundingBox && !node.geometry.boundingBox.isEmpty()) {
        localBox.union(node.geometry.boundingBox);
      }
    });
    if (!localBox.isEmpty()) {
      const halfSpan = Math.max(
        (localBox.max.z - localBox.min.z) * 0.5,
        Math.min(localBox.max.x - localBox.min.x, localBox.max.y - localBox.min.y) * 0.5
      );
      return Math.max(0.012, Math.min(0.14, halfSpan));
    }
  }
  return fallbackHalfDepth;
}

/**
 * Authoritative Rigid Socket & Exclusive Dorsal Channel Resolver.
 */
export class RigAttachmentResolver {
  constructor(options = {}) {
    this.minCapeClearanceMeters = clampFinite(options.minCapeClearanceMeters ?? 0.038, 0.020, 0.120, 0.038);
    this.dorsalLayerStepMeters = clampFinite(options.dorsalLayerStepMeters ?? 0.046, 0.025, 0.150, 0.046);
    this._attachments = new Map();
    this._channelOwners = new Map();
    this._seq = 0;
  }

  getActiveAttachments() {
    return Array.from(this._attachments.values());
  }

  getChannelOccupant(channel) {
    const id = this._channelOwners.get(channel) || null;
    return id ? this._attachments.get(id) || null : null;
  }

  isChannelOccupied(channel) {
    return this._channelOwners.has(channel);
  }

  /**
   * Detects active cape/cloak outer dorsal surface Z (in rigid chest-bone meter space, where -Z is backward).
   */
  _measureActiveCapeOuterDorsalZ(root, chestRigidWorld, bodyProfile) {
    let minDorsalZ = null;

    // 1. Check CAPE_VOLUME attachment registered directly in this resolver
    const capeRec = this.getChannelOccupant('CAPE_VOLUME');
    if (capeRec) {
      if (capeRec.object3D && capeRec.object3D.parent) {
        const box = computeObjectBoundsInReferenceFrame(capeRec.object3D, chestRigidWorld);
        if (!box.isEmpty() && Number.isFinite(box.min.z)) {
          minDorsalZ = minDorsalZ === null ? box.min.z : Math.min(minDorsalZ, box.min.z);
        }
      }
      const declaredOuterZ = -(bodyProfile.chestDepth * 0.5 + (capeRec.capeThicknessMeters || 0.070));
      minDorsalZ = minDorsalZ === null ? declaredOuterZ : Math.min(minDorsalZ, declaredOuterZ);
    }

    // 2. Check live HeroicMiniatureSculptor3D capeMesh or mounted fashion cloak_backpiece
    const rig = root.userData?.rig;
    const fashionCloakRec =
      rig?.v19MountedFashionBySlot?.cloak_backpiece ||
      root.userData?.mountedFashionBySlot?.cloak_backpiece ||
      null;
    if (fashionCloakRec && Array.isArray(fashionCloakRec.partMeshes)) {
      for (const pm of fashionCloakRec.partMeshes) {
        if (pm && pm.visible) {
          const box = computeObjectBoundsInReferenceFrame(pm, chestRigidWorld);
          if (!box.isEmpty() && Number.isFinite(box.min.z)) {
            minDorsalZ = minDorsalZ === null ? box.min.z : Math.min(minDorsalZ, box.min.z);
          }
        }
      }
    }
    if (rig?.capeMesh && rig.capeMesh.visible) {
      const box = computeObjectBoundsInReferenceFrame(rig.capeMesh, chestRigidWorld);
      if (!box.isEmpty() && Number.isFinite(box.min.z)) {
        minDorsalZ = minDorsalZ === null ? box.min.z : Math.min(minDorsalZ, box.min.z);
      }
    }

    return minDorsalZ;
  }

  /**
   * Resolves exclusive channels and conflict routing for an attachment request.
   */
  _resolveChannelsForRequest(requestedSocketId, requestedChannels, attachmentId, conflictPolicy) {
    let channels = Array.isArray(requestedChannels) && requestedChannels.length > 0
      ? [...requestedChannels]
      : [];

    if (channels.length === 0) {
      if (requestedSocketId === 'cape.root') channels = ['CAPE_VOLUME'];
      else if (requestedSocketId === 'back.high') channels = ['BACK_CENTER'];
      else if (requestedSocketId === 'back.left') channels = ['BACK_LEFT'];
      else if (requestedSocketId === 'back.right') channels = ['BACK_RIGHT'];
      else if (requestedSocketId === 'grip.L') channels = ['HAND_L'];
      else if (requestedSocketId === 'grip.R') channels = ['HAND_R'];
    }

    let resolvedSocketId = requestedSocketId;
    let reroutedFromChannel = null;
    const resolvedChannels = [];

    for (const ch of channels) {
      const existingOwnerId = this._channelOwners.get(ch);
      if (!existingOwnerId || existingOwnerId === attachmentId) {
        resolvedChannels.push(ch);
        continue;
      }

      if (conflictPolicy === 'strict_reject') {
        return {
          ok: false,
          errorCode: 'EXCLUSIVE_CHANNEL_CONFLICT',
          conflictingChannel: ch,
          occupantId: existingOwnerId,
        };
      }

      if (DORSAL_WEAPON_CHANNELS.includes(ch) && conflictPolicy !== 'replace') {
        const fallbackChannel = DORSAL_WEAPON_CHANNELS.find((cand) => {
          const occ = this._channelOwners.get(cand);
          return !occ || occ === attachmentId;
        });
        if (fallbackChannel) {
          reroutedFromChannel = ch;
          resolvedChannels.push(fallbackChannel);
          if (fallbackChannel === 'BACK_LEFT') resolvedSocketId = 'back.left';
          else if (fallbackChannel === 'BACK_RIGHT') resolvedSocketId = 'back.right';
          else if (fallbackChannel === 'BACK_CENTER') resolvedSocketId = 'back.high';
          continue;
        }
      }

      // Replace previous occupant on the same hand/slot when conflictPolicy === 'replace' or all 3 back channels full
      if (conflictPolicy === 'replace' || ch === 'HAND_L' || ch === 'HAND_R' || ch === 'CAPE_VOLUME') {
        this.detachItem(existingOwnerId);
        resolvedChannels.push(ch);
      } else {
        resolvedChannels.push(ch);
      }
    }

    return {
      ok: true,
      resolvedSocketId,
      resolvedChannels,
      reroutedFromChannel,
    };
  }

  /**
   * Computes a shear-free, zero-double-scale attachment world & local matrix for any
   * AttachmentProfile or socket request without mutating scene parenting.
   */
  resolveAttachmentMatrix(characterGroupOrRig, request = {}, options = {}) {
    const root = characterGroupOrRig?.root?.isObject3D ? characterGroupOrRig.root : characterGroupOrRig;
    if (!root || !root.isObject3D) {
      return { ok: false, errorCode: 'INVALID_CHARACTER_GROUP', message: 'Expected valid Three.js character root' };
    }

    const rigDef = extractRigDefinition(root);
    const { canonicalBones } = root.userData;
    const mode = request.mode === 'stowed' ? 'stowed' : 'active';
    const rawSocket =
      mode === 'stowed'
        ? (request.stowSocket || request.socketId || request.primarySocket || 'back.high')
        : (request.socketId || request.primarySocket || 'grip.R');

    const requestedSocketId = resolveCanonicalSocketId(rawSocket, { strict: false });
    if (!requestedSocketId) {
      if (options.strict) {
        const err = new Error(`Unknown socketId "${String(rawSocket)}"`);
        err.code = 'UNKNOWN_SOCKET_ID';
        err.errorCode = 'UNKNOWN_SOCKET_ID';
        throw err;
      }
      return { ok: false, errorCode: 'UNKNOWN_SOCKET_ID', requestedSocketId: String(rawSocket) };
    }

    const attachmentId = request.id || request.attachmentId || '__preview__';
    const conflictPolicy = options.conflictPolicy || request.conflictPolicy || 'reroute_or_layer';
    const channelRes = this._resolveChannelsForRequest(
      requestedSocketId,
      request.exclusiveChannels,
      attachmentId,
      conflictPolicy
    );
    if (!channelRes.ok) {
      return channelRes;
    }

    const finalSocketId = channelRes.resolvedSocketId;
    const baseSocketDef = rigDef.sockets[finalSocketId];
    if (!baseSocketDef) {
      return { ok: false, errorCode: 'UNKNOWN_SOCKET_ID', requestedSocketId: finalSocketId };
    }

    const parentBoneId = resolveCanonicalBoneId(baseSocketDef.parentBoneId, { strict: true });
    const boneNode = canonicalBones[parentBoneId];
    root.updateWorldMatrix(true, true);

    // Determine single uniform itemScale (strictly zero double-scaling!)
    const inheritScale = request.inheritScale === true;
    let itemScale = 1.0;
    if (request.itemScale !== undefined) {
      itemScale = Number(request.itemScale);
    } else if (inheritScale) {
      // Single uniform stature ratio applied ONCE, never multiplied again by root.scale
      itemScale = clampFinite(
        rigDef.bodyProfile.stature / REFERENCE_HUMAN_PROPORTIONS_METERS.stature,
        0.65,
        1.30,
        1.0
      );
    }
    if (!Number.isFinite(itemScale) || itemScale <= 0) {
      return { ok: false, errorCode: 'INVALID_ITEM_SCALE', message: `Invalid itemScale ${String(request.itemScale)}` };
    }

    // Build effective rigid socket local matrix, applying dorsal normal clearance if CAPE_VOLUME is active
    const socketPos = {
      x: baseSocketDef.position.x,
      y: baseSocketDef.position.y,
      z: baseSocketDef.position.z,
    };
    const isDorsalWeaponSocket =
      finalSocketId === 'back.high' ||
      finalSocketId === 'back.low' ||
      finalSocketId === 'back.left' ||
      finalSocketId === 'back.right' ||
      channelRes.resolvedChannels.some((c) => DORSAL_WEAPON_CHANNELS.includes(c));

    const baseOriginZ = socketPos.z;
    let displacedByCape = false;
    let normalOffsetMeters = 0;
    let capeClearanceMeters = null;
    let chestRigidWorldForDorsal = null;
    let capeOuterZForDorsal = null;
    let targetRequiredGapM = 0;

    if (isDorsalWeaponSocket && !channelRes.resolvedChannels.includes('CAPE_VOLUME')) {
      const chestNode = canonicalBones.chest || boneNode;
      chestRigidWorldForDorsal = extractRigidBoneMatrix4(chestNode.matrixWorld, new THREE.Matrix4());
      capeOuterZForDorsal = this._measureActiveCapeOuterDorsalZ(root, chestRigidWorldForDorsal, rigDef.bodyProfile);
      const itemHalfDepthM =
        (Number(request.itemHalfDepthMeters) > 0
          ? Number(request.itemHalfDepthMeters)
          : measureLocalHalfDepthZ(request.object3D || null, request.clearanceShapes, 0.032)) * itemScale;

      const activeDorsalIndex = channelRes.reroutedFromChannel ? 1 : 0;
      const layerExtraM = activeDorsalIndex * this.dorsalLayerStepMeters;
      targetRequiredGapM = this.minCapeClearanceMeters + layerExtraM;

      if (capeOuterZForDorsal !== null) {
        const requiredCenterZ = capeOuterZForDorsal - itemHalfDepthM - targetRequiredGapM;
        if (requiredCenterZ < socketPos.z) {
          socketPos.z = roundMeters(requiredCenterZ);
          displacedByCape = true;
        }
        capeClearanceMeters = roundMeters(capeOuterZForDorsal - (socketPos.z + itemHalfDepthM));
      } else if (layerExtraM > 0) {
        socketPos.z = roundMeters(socketPos.z - layerExtraM);
      }
      normalOffsetMeters = roundMeters(Math.max(0, baseOriginZ - socketPos.z));
    }

    const gripInput =
      mode === 'stowed'
        ? (request.stowGrip || request.gripTransform || request.gripMatrix || request.primaryGrip || null)
        : (request.primaryGrip || request.gripTransform || request.gripMatrix || null);

    const targetParentNode = request.parentNode?.isObject3D ? request.parentNode : boneNode;
    targetParentNode.updateWorldMatrix(true, false);

    let effectiveSocketDef = {
      ...baseSocketDef,
      position: socketPos,
      localMatrix: undefined,
    };

    let solved = solveRigidSocketMatrix4({
      boneWorldMatrix: boneNode.matrixWorld,
      socketLocalTransform: effectiveSocketDef,
      gripLocalTransform: gripInput,
      itemScale,
      parentWorldMatrix: targetParentNode.matrixWorld,
    });

    // Exact surface-to-surface mesh refinement in rigid chest space so asymmetric blades/bows/harps never pierce cloak fabric
    if (
      chestRigidWorldForDorsal &&
      capeOuterZForDorsal !== null &&
      request.object3D &&
      request.object3D.isObject3D
    ) {
      const itemBoxInChest = computeCandidateItemBoundsInReferenceFrame(
        request.object3D,
        solved.wItem,
        chestRigidWorldForDorsal
      );
      if (!itemBoxInChest.isEmpty() && Number.isFinite(itemBoxInChest.max.z)) {
        const actualGap = capeOuterZForDorsal - itemBoxInChest.max.z;
        if (actualGap < targetRequiredGapM - 1e-4) {
          const pushBackDelta = targetRequiredGapM - actualGap;
          // Push outward along dorsal normal (-Z in rigid chest frame -> projected onto parentBone rigid frame)
          const boneRigidInv = solved.wBoneRigid.clone().invert();
          const chestBackDirWorld = new THREE.Vector3(0, 0, -1).transformDirection(chestRigidWorldForDorsal);
          const pushInBone = chestBackDirWorld.clone().transformDirection(boneRigidInv).multiplyScalar(pushBackDelta);
          socketPos.x = roundMeters(socketPos.x + pushInBone.x);
          socketPos.y = roundMeters(socketPos.y + pushInBone.y);
          socketPos.z = roundMeters(socketPos.z + pushInBone.z);
          displacedByCape = true;
          normalOffsetMeters = roundMeters(Math.hypot(
            socketPos.x - baseSocketDef.position.x,
            socketPos.y - baseSocketDef.position.y,
            socketPos.z - baseOriginZ
          ));
          effectiveSocketDef = {
            ...baseSocketDef,
            position: socketPos,
            localMatrix: undefined,
          };
          solved = solveRigidSocketMatrix4({
            boneWorldMatrix: boneNode.matrixWorld,
            socketLocalTransform: effectiveSocketDef,
            gripLocalTransform: gripInput,
            itemScale,
            parentWorldMatrix: targetParentNode.matrixWorld,
          });
          const verifiedBox = computeCandidateItemBoundsInReferenceFrame(
            request.object3D,
            solved.wItem,
            chestRigidWorldForDorsal
          );
          if (!verifiedBox.isEmpty()) {
            capeClearanceMeters = roundMeters(capeOuterZForDorsal - verifiedBox.max.z);
          }
        } else {
          capeClearanceMeters = roundMeters(actualGap);
        }
      }
    }

    const check = validateAttachmentMatrix(solved.wItem);
    if (!check.ok) {
      return {
        ok: false,
        errorCode: 'INVALID_ATTACHMENT_MATRIX',
        errors: check.errors,
      };
    }

    let secondaryTargetWorldMatrix = null;
    if (request.secondaryGrip) {
      const secGripRigid = extractRigidBoneMatrix4(
        toThreeMatrix4(request.secondaryGrip, new THREE.Matrix4()),
        new THREE.Matrix4()
      );
      const secWorld = solved.wItem.clone().multiply(secGripRigid);
      secondaryTargetWorldMatrix = toMat4Tuple(secWorld);
    }

    return {
      ok: true,
      socketId: finalSocketId,
      parentBoneId,
      parentNode: targetParentNode,
      resolvedChannels: channelRes.resolvedChannels,
      reroutedFromChannel: channelRes.reroutedFromChannel,
      displacedByCape,
      normalOffsetMeters,
      capeClearanceMeters,
      itemScale: solved.itemScale,
      inheritScale,
      boneRigidMatrix: toMat4Tuple(solved.wBoneRigid),
      socketLocalMatrix: toMat4Tuple(solved.lSocketRigid),
      gripInverseMatrix: toMat4Tuple(solved.lGripInv),
      worldMatrix: toMat4Tuple(solved.wItem),
      localMatrix: toMat4Tuple(solved.lItem),
      secondaryTargetWorldMatrix,
      determinant: check.determinant,
      axisScales: check.axisScales,
      maxOrthogonalityError: check.maxOrthogonalityError,
      _wItemMatrix4: solved.wItem,
      _lItemMatrix4: solved.lItem,
    };
  }

  /**
   * Mounts a 3D prop/weapon/shield/instrument/cape Object3D onto a character rig with
   * strict shear-free rigid compensation and dorsal channel mutual exclusion.
   */
  attachItem(characterGroupOrRig, itemObject3D, request = {}, options = {}) {
    if (!itemObject3D || !itemObject3D.isObject3D) {
      return { ok: false, errorCode: 'INVALID_ITEM_OBJECT3D', message: 'Expected valid Three.js Object3D item' };
    }
    const root = characterGroupOrRig?.root?.isObject3D ? characterGroupOrRig.root : characterGroupOrRig;
    const attachmentId =
      request.id ||
      request.attachmentId ||
      itemObject3D.name ||
      `att_${String(++this._seq).padStart(4, '0')}`;

    if (this._attachments.has(attachmentId)) {
      this.detachItem(attachmentId);
    }

    const fullReq = {
      ...request,
      id: attachmentId,
      object3D: itemObject3D,
    };

    const resolved = this.resolveAttachmentMatrix(root, fullReq, options);
    if (!resolved.ok) {
      return resolved;
    }

    const parentNode = resolved.parentNode;
    if (itemObject3D.parent !== parentNode) {
      itemObject3D.parent?.remove(itemObject3D);
      parentNode.add(itemObject3D);
    }

    itemObject3D.matrixAutoUpdate = false;
    itemObject3D.matrix.copy(resolved._lItemMatrix4);
    itemObject3D.matrixWorld.copy(resolved._wItemMatrix4);
    itemObject3D.matrixWorldNeedsUpdate = false;
    for (let i = 0; i < itemObject3D.children.length; i += 1) {
      itemObject3D.children[i].updateMatrixWorld(true);
    }

    const record = {
      attachmentId,
      object3D: itemObject3D,
      root,
      request: fullReq,
      socketId: resolved.socketId,
      parentBoneId: resolved.parentBoneId,
      resolvedChannels: resolved.resolvedChannels,
      reroutedFromChannel: resolved.reroutedFromChannel,
      displacedByCape: resolved.displacedByCape,
      normalOffsetMeters: resolved.normalOffsetMeters,
      capeClearanceMeters: resolved.capeClearanceMeters,
      capeThicknessMeters: Number(request.capeThicknessMeters) || 0.070,
      itemScale: resolved.itemScale,
      inheritScale: resolved.inheritScale,
      worldMatrix: resolved.worldMatrix,
      localMatrix: resolved.localMatrix,
      secondaryTargetWorldMatrix: resolved.secondaryTargetWorldMatrix,
      determinant: resolved.determinant,
      axisScales: resolved.axisScales,
      maxOrthogonalityError: resolved.maxOrthogonalityError,
    };

    this._attachments.set(attachmentId, record);
    for (const ch of resolved.resolvedChannels) {
      this._channelOwners.set(ch, attachmentId);
    }

    // If CAPE_VOLUME was just mounted while dorsal items were already present, refresh dorsal clearance
    if (resolved.resolvedChannels.includes('CAPE_VOLUME') && this._attachments.size > 1) {
      this.updateAttachments(root);
      const refreshed = this._attachments.get(attachmentId);
      return { ok: true, ...refreshed };
    }

    return { ok: true, ...record };
  }

  attach(characterGroupOrRig, itemObject3D, request = {}, options = {}) {
    return this.attachItem(characterGroupOrRig, itemObject3D, request, options);
  }

  /**
   * Detaches a previously mounted item by attachmentId or Object3D reference.
   */
  detachItem(idOrObject) {
    let targetId = null;
    if (typeof idOrObject === 'string') {
      targetId = idOrObject;
    } else if (idOrObject && idOrObject.isObject3D) {
      for (const [id, rec] of this._attachments.entries()) {
        if (rec.object3D === idOrObject) {
          targetId = id;
          break;
        }
      }
    }
    if (!targetId || !this._attachments.has(targetId)) return false;

    const rec = this._attachments.get(targetId);
    const wasCape = rec.resolvedChannels.includes('CAPE_VOLUME');
    const savedRoot = rec.root;

    for (const ch of rec.resolvedChannels) {
      if (this._channelOwners.get(ch) === targetId) {
        this._channelOwners.delete(ch);
      }
    }
    if (rec.object3D) {
      rec.object3D.parent?.remove(rec.object3D);
      rec.object3D.matrixAutoUpdate = true;
    }
    this._attachments.delete(targetId);

    if (wasCape && savedRoot && this._attachments.size > 0) {
      this.updateAttachments(savedRoot);
    }
    return true;
  }

  detach(idOrObject) {
    return this.detachItem(idOrObject);
  }

  detachChannel(channel) {
    const id = this._channelOwners.get(channel);
    return id ? this.detachItem(id) : false;
  }

  clearAll() {
    for (const id of Array.from(this._attachments.keys())) {
      this.detachItem(id);
    }
    this._attachments.clear();
    this._channelOwners.clear();
  }

  /**
   * Re-solves rigid world & parent-compensated local matrices for all mounted attachments
   * on the given character root (or all roots if omitted) after pose updates.
   */
  updateAttachments(characterGroupOrRig = null) {
    const filterRoot = characterGroupOrRig
      ? (characterGroupOrRig.root?.isObject3D ? characterGroupOrRig.root : characterGroupOrRig)
      : null;

    // Update CAPE_VOLUME first so dorsal weapons sample the latest cloak world bounds
    const ordered = Array.from(this._attachments.values()).sort((a, b) => {
      const aCape = a.resolvedChannels.includes('CAPE_VOLUME') ? 0 : 1;
      const bCape = b.resolvedChannels.includes('CAPE_VOLUME') ? 0 : 1;
      return aCape - bCape;
    });

    for (const rec of ordered) {
      if (filterRoot && rec.root !== filterRoot) continue;
      if (!rec.object3D || !rec.root) continue;

      const resolved = this.resolveAttachmentMatrix(rec.root, {
        ...rec.request,
        socketId: rec.socketId,
        exclusiveChannels: rec.resolvedChannels,
      });
      if (!resolved.ok) continue;

      rec.object3D.matrixAutoUpdate = false;
      rec.object3D.matrix.copy(resolved._lItemMatrix4);
      rec.object3D.matrixWorld.copy(resolved._wItemMatrix4);
      rec.object3D.matrixWorldNeedsUpdate = false;
      for (let i = 0; i < rec.object3D.children.length; i += 1) {
        rec.object3D.children[i].updateMatrixWorld(true);
      }

      rec.displacedByCape = resolved.displacedByCape;
      rec.normalOffsetMeters = resolved.normalOffsetMeters;
      rec.capeClearanceMeters = resolved.capeClearanceMeters;
      rec.worldMatrix = resolved.worldMatrix;
      rec.localMatrix = resolved.localMatrix;
      rec.determinant = resolved.determinant;
      rec.axisScales = resolved.axisScales;
      rec.maxOrthogonalityError = resolved.maxOrthogonalityError;
    }
  }

  updateAll(characterGroupOrRig = null) {
    this.updateAttachments(characterGroupOrRig);
  }
}

export default RigAttachmentResolver;

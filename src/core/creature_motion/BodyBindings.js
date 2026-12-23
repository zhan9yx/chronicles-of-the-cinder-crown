/**
 * @file src/core/creature_motion/BodyBindings.js
 * Pure-data, declaration-first compiler and resolver for creature/avatar body
 * capabilities: shared and exclusive actions, validated motionFit selection,
 * and shared wearable socket/descriptor inspection.
 *
 * Keeps all legacy exact adaptations in ReviewedMotionFits intact and never
 * adds ID regex inference for new capabilities. Runtime rejections return
 * frozen `{ ok: false, reason }`; compilation errors identify definition id
 * and field.
 */

import { reviewedMotionFit, reviewedMotionTraits } from '../../registry/ReviewedMotionFits.js';
import { actionAliases, actionDefaults, actionKey, actionNames } from './CreatureActions.js';
import { locomotors } from './CreatureMotionDNA.js';
import { creatureVocabulary } from './CreatureVocabulary.js';
import { resolveAppendages } from './AppendageChains.js';
import { jointLimits as resolveJointLimits } from './JointConstraints.js';
import { readMotionFit } from './MotionFit.js';
import { motionVariants, variantNames } from './MotionVariants.js';
import { readSocketBindings } from './SocketBindings.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const HEARING_HABITS = new Set(['deer', 'hound', 'cat', 'hare']);
const HAND_ACTION_KINDS = new Set(['sword', 'spear', 'hammer', 'staff']);
const HAND_VARIANTS = new Set([
  'attack_thrust',
  'attack_sweep',
  'attack_cleave',
  'attack_smash',
  'attack_cast',
]);
const MOTION_FIT_PRESETS = new Set([
  'ungulate',
  'canid',
  'heavy',
  'plantigrade',
  'arachnid',
  'amphibian',
  'humanoid',
  'avian',
  'digitigrade_biped',
  'gel',
  'aquatic',
]);
const RIG_TO_LOCOMOTOR = Object.freeze({
  winged_drake: 'avian_winged',
  avian: 'avian_winged',
  serpentine_aquatic: 'aquatic',
  arachnid: 'crustacean_arachnid',
  slime_elemental: 'floating_ethereal',
  wagon: 'wagon',
});
const LOCOMOTOR_TO_RIG = Object.freeze({
  avian_winged: 'avian',
  aquatic: 'serpentine_aquatic',
  crustacean_arachnid: 'arachnid',
  colossal_boss: 'biped',
  wagon: 'wagon',
});
const CORE_SLOTS = Object.freeze(['idle', 'walk', 'run', 'attack', 'special']);
const GENERIC_EXTRAS = Object.freeze(['hit_flinch', 'stagger', 'sleep', 'death']);
const ACTION_ID_PATTERN = /^[a-z][a-z0-9_]*$/;

const DEF_ALLOWED_KEYS = new Set([
  'id',
  'entryId',
  'familyId',
  'archetype',
  'match',
  'priority',
  'actions',
  'sharedActions',
  'requiredSockets',
  'sockets',
  'motionFit',
  'wearable',
  'chains',
  'axes',
  'limits',
  'jointLimits',
  'equipmentSlots',
  'anchorAliases',
  'capabilities',
  'overrides',
  'lodRequirements',
]);
const MATCH_ALLOWED_KEYS = new Set([
  'rank',
  'ranks',
  'form',
  'forms',
  'specialty',
  'specialties',
  'regional',
  'regionals',
  'tags',
]);
const ACTION_ALLOWED_KEYS = new Set([
  'id',
  'label',
  'baseClip',
  'variant',
  'hearing',
  'shield',
  'requiredJoints',
  'requiredChains',
  'aliases',
  'params',
  'timing',
  'speedScale',
  'headLook',
]);
const ACTION_PARAM_KEYS = new Set(['activity', 'alertYaw', 'headLook', 'skillId', 'stage']);
const TIMING_KEYS = new Set(['windup', 'strike', 'recovery']);
const HEAD_LOOK_KEYS = new Set(['yaw', 'pitch']);
const SOCKET_DEF_KEYS = new Set([
  'socketId',
  'parentBoneId',
  'position',
  'rotation',
  'scale',
  'localMatrix',
  'inheritScale',
]);
const WEARABLE_DEF_KEYS = new Set(['requiredBones', 'requiredSockets', 'allowedSlots']);
const RESOLVE_ALLOWED_KEYS = new Set([
  'entry',
  'variant',
  'nodes',
  'lodStep',
  'lodLevel',
  'descriptor',
  'packId',
  'limits',
  'jointLimits',
  'implementations',
  'legacyWrappers',
  'equipment',
  'authorizedSkills',
  'brokenParts',
  'occupiedHands',
]);
const VARIANT_ALLOWED_KEYS = new Set([
  'familyId',
  'rank',
  'specialty',
  'form',
  'regional',
  'archetype',
  'tags',
]);
const CHAIN_KEYS = new Set([
  'head',
  'neck',
  'jaw',
  'torso',
  'spine',
  'tail',
  'core',
  'shell',
  'appendages',
  'ear_L',
  'ear_R',
  'ears',
  'arm_L',
  'arm_R',
  'arms',
  'wing_L',
  'wing_R',
  'wings',
  'legs',
  'hind_legs',
  'leg_L',
  'leg_R',
  'leg_FL',
  'leg_FR',
  'leg_BL',
  'leg_BR',
]);
const BILATERAL_PAIRS = Object.freeze([
  Object.freeze(['ear_L', 'ear_R', 'ears']),
  Object.freeze(['arm_L', 'arm_R', 'arms']),
  Object.freeze(['wing_L', 'wing_R', 'wings']),
  Object.freeze(['leg_L', 'leg_R', 'legs']),
  Object.freeze(['leg_FL', 'leg_FR', 'legs']),
  Object.freeze(['leg_BL', 'leg_BR', 'legs']),
]);
const PAIR_CHAINS = new Set(['ears', 'wings', 'arms']);
const LEFT_CHAINS = new Set(['ear_L', 'arm_L', 'wing_L', 'leg_L', 'leg_FL', 'leg_BL']);
const RIGHT_CHAINS = new Set(['ear_R', 'arm_R', 'wing_R', 'leg_R', 'leg_FR', 'leg_BR']);
const LEFT_TAG_RE = /_(?:L|FL|BL)(?:_|$)/i;
const RIGHT_TAG_RE = /_(?:R|FR|BR)(?:_|$)/i;
const APPENDAGE_BROKEN_REASONS = new Set([
  'broken_chain',
  'missing_parent',
  'parent_cycle',
  'side_mismatch',
  'duplicate_bone',
  'empty_bone',
  'invalid_chain',
  'coverage_mismatch',
]);
const EQUIPMENT_SLOT_KEYS = new Set([
  'main_hand',
  'off_hand',
  'bow',
  'shield',
  'horn',
  'back',
  'head',
  'mount',
  'bridle',
  'collar',
  'belt',
  'core',
]);
const BIPED_ONLY_SLOTS = new Set(['main_hand', 'off_hand', 'bow', 'shield']);
const EQUIPMENT_SLOT_ALLOWED_KEYS = new Set([
  'sockets',
  'requiredChain',
  'requiredParentBones',
  'allowedClasses',
  'side',
  'vocabularyAliases',
  'required',
]);
const SLOT_SIDES = new Set(['L', 'R', 'both', 'center']);
const LIMIT_ALLOWED_KEYS = new Set(['rx', 'ry', 'rz', 'bend']);
const AXES_ALLOWED_KEYS = new Set(['forward', 'up', 'right']);
const DEFAULT_AXES = Object.freeze({
  forward: Object.freeze([0, 0, 1]),
  up: Object.freeze([0, 1, 0]),
  right: Object.freeze([1, 0, 0]),
});
const CAPABILITIES_ALLOWED_KEYS = new Set([
  'implementations',
  'hearing',
  'handAction',
  'shield',
  'weaponClasses',
  'orientedTorso',
  'independentEars',
]);
const KNOWN_IMPLEMENTATIONS = new Set([
  ...Object.values(creatureVocabulary.solvers),
  'motion_variants',
  'core',
]);
const KNOWN_WEAPON_CLASSES = new Set([
  'unarmed',
  'claw',
  'bite',
  'tail',
  'breath',
  'dagger',
  'sword',
  'axe',
  'spear',
  'bow',
  'staff',
  'shield',
  'hammer',
  'horn',
]);
const KNOWN_ANCHOR_TARGETS = new Set([
  'muzzle',
  'seat',
  'back',
  'beak_tip',
  'snout',
  'mouth',
  'tail_tip',
]);
const FORBIDDEN_ANCHOR_ALIASES = new Set([
  'saddle->seat',
  'mount->seat',
  'rider_seat->seat',
  'saddle.mount->seat',
  'mount.saddle->seat',
]);
const OVERRIDE_ALLOWED_KEYS = new Set(['archetype']);
const ARCHETYPE_OVERRIDE_KEYS = new Set(['from', 'to', 'verified', 'testRef']);
const LOD_FEATURE_KEYS = new Set(['loft', 'ears', 'jaw', 'wings', 'hand_L', 'hand_R']);
const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const hasOwnAccessor = (obj, key) => {
  if (obj === null || typeof obj !== 'object') return false;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  return Boolean(desc && !hasOwn(desc, 'value'));
};
const compareStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;
const reject = (reason) => Object.freeze({ ok: false, reason });

function compileErr(defId, field, message, Ctor = TypeError) {
  const tag = defId == null ? '<unknown>' : String(defId);
  return new Ctor(`compileBodyBindings[${tag}].${field}: ${message}`);
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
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

function readPlainFields(obj, allowedKeys, defId, fieldPath) {
  if (!isPlainRecord(obj)) throw compileErr(defId, fieldPath, 'must be a plain object');
  const out = {};
  const keys = Reflect.ownKeys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') throw compileErr(defId, fieldPath, 'symbol keys are not allowed');
    if (DANGEROUS_KEYS.has(key)) throw compileErr(defId, `${fieldPath}.${key}`, 'forbidden property');
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || !desc.enumerable) {
      throw compileErr(defId, `${fieldPath}.${key}`, 'non-enumerable property is not allowed');
    }
    if (!hasOwn(desc, 'value')) {
      throw compileErr(defId, `${fieldPath}.${key}`, 'accessor property is not allowed');
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw compileErr(defId, `${fieldPath}.${key}`, 'unknown field');
    }
    out[key] = desc.value;
  }
  return out;
}

function readRuntimePlainFields(obj, allowedKeys, invalidReason) {
  if (!isPlainRecord(obj)) return reject(invalidReason);
  const out = {};
  const keys = Reflect.ownKeys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return reject(invalidReason);
    if (DANGEROUS_KEYS.has(key)) return reject('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return reject(invalidReason);
    if (allowedKeys && !allowedKeys.has(key)) return reject('unknown_field');
    out[key] = desc.value;
  }
  return out;
}

function readUniqueStrings(value, defId, field, { allowEmpty = true, pattern = null } = {}) {
  if (!isDensePlainArray(value)) throw compileErr(defId, field, 'must be a plain array');
  if (!allowEmpty && value.length === 0) throw compileErr(defId, field, 'must not be empty');
  const seen = new Set();
  const out = [];
  for (let i = 0; i < value.length; i += 1) {
    const item = value[i];
    if (!isNonEmptyTrimmed(item) || (pattern && !pattern.test(item))) {
      throw compileErr(defId, `${field}[${i}]`, 'invalid identifier', RangeError);
    }
    if (seen.has(item)) throw compileErr(defId, `${field}[${i}]`, `duplicate value ${item}`, RangeError);
    seen.add(item);
    out.push(item);
  }
  out.sort(compareStr);
  return Object.freeze(out);
}

function readNullableStringList(single, plural, defId, fieldBase, singleKey) {
  if (single !== undefined && plural !== undefined) {
    throw compileErr(defId, fieldBase, `cannot specify both ${singleKey} and ${fieldBase}`);
  }
  if (single === undefined && plural === undefined) return null;
  const raw = plural !== undefined ? plural : [single];
  if (plural !== undefined && (!isDensePlainArray(plural) || plural.length === 0)) {
    throw compileErr(defId, fieldBase, 'must be a non-empty plain array');
  }
  const seen = new Set();
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const v = raw[i];
    if (v !== null && !isNonEmptyTrimmed(v)) {
      throw compileErr(defId, `${fieldBase}[${i}]`, 'must be null or non-empty trimmed string');
    }
    const key = v === null ? '\0null' : `s:${v}`;
    if (seen.has(key)) throw compileErr(defId, `${fieldBase}[${i}]`, 'duplicate match value', RangeError);
    seen.add(key);
    out.push(v);
  }
  out.sort((a, b) => {
    if (a === b) return 0;
    if (a === null) return -1;
    if (b === null) return 1;
    return compareStr(a, b);
  });
  return Object.freeze(out);
}

function isKnownArchetype(value) {
  return (
    isNonEmptyTrimmed(value) &&
    (hasOwn(locomotors, value) || hasOwn(RIG_TO_LOCOMOTOR, value))
  );
}

function toLocomotor(type) {
  if (!isNonEmptyTrimmed(type)) return null;
  if (hasOwn(locomotors, type)) return type;
  if (hasOwn(RIG_TO_LOCOMOTOR, type)) return RIG_TO_LOCOMOTOR[type];
  return null;
}

function toRigArchetype(type) {
  if (!isNonEmptyTrimmed(type)) return null;
  if (
    type === 'quadruped' ||
    type === 'biped' ||
    type === 'winged_drake' ||
    type === 'avian' ||
    type === 'serpentine_aquatic' ||
    type === 'serpentine' ||
    type === 'arachnid' ||
    type === 'slime_elemental' ||
    type === 'floating_ethereal' ||
    type === 'wagon'
  ) {
    return type;
  }
  if (hasOwn(LOCOMOTOR_TO_RIG, type)) return LOCOMOTOR_TO_RIG[type];
  return null;
}

function isValidMatrix16(m) {
  if (!m || typeof m.length !== 'number' || m.length !== 16) return false;
  for (let i = 0; i < 16; i += 1) {
    if (typeof m[i] !== 'number' || !Number.isFinite(m[i])) return false;
  }
  if (
    Math.abs(m[3]) > 1e-5 ||
    Math.abs(m[7]) > 1e-5 ||
    Math.abs(m[11]) > 1e-5 ||
    Math.abs(m[15] - 1) > 1e-5
  ) {
    return false;
  }
  const sx = Math.hypot(m[0], m[1], m[2]);
  const sy = Math.hypot(m[4], m[5], m[6]);
  const sz = Math.hypot(m[8], m[9], m[10]);
  const minS = Math.min(sx, sy, sz);
  const maxS = Math.max(sx, sy, sz);
  if (minS <= 1e-6 || (maxS - minS) / maxS > 1e-4) return false;
  const det =
    m[0] * (m[5] * m[10] - m[6] * m[9]) -
    m[4] * (m[1] * m[10] - m[2] * m[9]) +
    m[8] * (m[1] * m[6] - m[2] * m[5]);
  if (det <= 1e-12) return false;
  const xy = Math.abs((m[0] * m[4] + m[1] * m[5] + m[2] * m[6]) / (sx * sy));
  const xz = Math.abs((m[0] * m[8] + m[1] * m[9] + m[2] * m[10]) / (sx * sz));
  const yz = Math.abs((m[4] * m[8] + m[5] * m[9] + m[6] * m[10]) / (sy * sz));
  return Math.max(xy, xz, yz) <= 1e-5;
}

function isFiniteVec3Obj(v) {
  return (
    v !== null &&
    typeof v === 'object' &&
    typeof v.x === 'number' &&
    typeof v.y === 'number' &&
    typeof v.z === 'number' &&
    Number.isFinite(v.x) &&
    Number.isFinite(v.y) &&
    Number.isFinite(v.z)
  );
}

function readVec3Obj(v, defId, field) {
  const rec = readPlainFields(v, new Set(['x', 'y', 'z']), defId, field);
  if (!isFiniteVec3Obj(rec)) throw compileErr(defId, field, 'must contain finite x, y, z');
  return Object.freeze({
    x: rec.x === 0 ? 0 : rec.x,
    y: rec.y === 0 ? 0 : rec.y,
    z: rec.z === 0 ? 0 : rec.z,
  });
}

function readQuatObj(v, defId, field) {
  const rec = readPlainFields(v, new Set(['x', 'y', 'z', 'w']), defId, field);
  if (!isFiniteVec3Obj(rec) || typeof rec.w !== 'number' || !Number.isFinite(rec.w)) {
    throw compileErr(defId, field, 'must contain finite x, y, z, w');
  }
  const len = Math.hypot(rec.x, rec.y, rec.z, rec.w);
  if (len <= 1e-6) throw compileErr(defId, field, 'quaternion must be non-zero', RangeError);
  return Object.freeze({
    x: rec.x === 0 ? 0 : rec.x,
    y: rec.y === 0 ? 0 : rec.y,
    z: rec.z === 0 ? 0 : rec.z,
    w: rec.w === 0 ? 0 : rec.w,
  });
}

function readVec3Tuple(v, defId, field) {
  if (!isDensePlainArray(v) || v.length !== 3) {
    throw compileErr(defId, field, 'must be a 3-number tuple');
  }
  for (let i = 0; i < 3; i += 1) {
    if (typeof v[i] !== 'number' || !Number.isFinite(v[i])) {
      throw compileErr(defId, `${field}[${i}]`, 'must be a finite number', RangeError);
    }
  }
  return Object.freeze([v[0] === 0 ? 0 : v[0], v[1] === 0 ? 0 : v[1], v[2] === 0 ? 0 : v[2]]);
}

function readHeadLook(value, defId, field) {
  const rec = readPlainFields(value, HEAD_LOOK_KEYS, defId, field);
  const yaw = rec.yaw ?? 0;
  const pitch = rec.pitch ?? 0;
  if (typeof yaw !== 'number' || !Number.isFinite(yaw) || Math.abs(yaw) > Math.PI) {
    throw compileErr(defId, `${field}.yaw`, 'must be finite radians in [-PI, PI]', RangeError);
  }
  if (typeof pitch !== 'number' || !Number.isFinite(pitch) || Math.abs(pitch) > Math.PI) {
    throw compileErr(defId, `${field}.pitch`, 'must be finite radians in [-PI, PI]', RangeError);
  }
  return Object.freeze({ yaw: yaw === 0 ? 0 : yaw, pitch: pitch === 0 ? 0 : pitch });
}

function readActionDef(raw, defId, index) {
  const field = `actions[${index}]`;
  const rec = readPlainFields(raw, ACTION_ALLOWED_KEYS, defId, field);
  const id = rec.id;
  if (!isNonEmptyTrimmed(id) || !ACTION_ID_PATTERN.test(id)) {
    throw compileErr(defId, `${field}.id`, 'must match /^[a-z][a-z0-9_]*$/', RangeError);
  }
  if (
    hasOwn(actionNames, id) ||
    hasOwn(actionAliases, id) ||
    hasOwn(creatureVocabulary.entries, id) ||
    hasOwn(creatureVocabulary.aliases, id)
  ) {
    throw compileErr(defId, `${field}.id`, `cannot shadow standard action or alias ${id}`, RangeError);
  }
  let label = id;
  if (rec.label !== undefined) {
    if (!isNonEmptyTrimmed(rec.label)) {
      throw compileErr(defId, `${field}.label`, 'must be a non-empty trimmed string');
    }
    label = rec.label;
  }
  if (!isNonEmptyTrimmed(rec.baseClip)) {
    throw compileErr(defId, `${field}.baseClip`, 'must be a known action name', RangeError);
  }
  const normalizedBase = actionKey(rec.baseClip);
  if (!hasOwn(actionNames, normalizedBase)) {
    throw compileErr(defId, `${field}.baseClip`, `unknown action ${rec.baseClip}`, RangeError);
  }
  let variant = null;
  if (rec.variant !== undefined && rec.variant !== null) {
    if (!isNonEmptyTrimmed(rec.variant) || !hasOwn(variantNames, rec.variant)) {
      throw compileErr(defId, `${field}.variant`, `unknown driver variant ${rec.variant}`, RangeError);
    }
    variant = rec.variant;
  }
  let hearing = null;
  if (rec.hearing !== undefined && rec.hearing !== null) {
    if (!isNonEmptyTrimmed(rec.hearing) || !HEARING_HABITS.has(rec.hearing)) {
      throw compileErr(defId, `${field}.hearing`, `unknown hearing habit ${rec.hearing}`, RangeError);
    }
    if (variant !== 'alert') {
      throw compileErr(defId, `${field}.hearing`, 'only allowed when variant is alert', RangeError);
    }
    hearing = rec.hearing;
  }
  let shield = null;
  if (rec.shield !== undefined) {
    if (typeof rec.shield !== 'boolean') throw compileErr(defId, `${field}.shield`, 'must be boolean');
    if (!HAND_VARIANTS.has(variant)) {
      throw compileErr(defId, `${field}.shield`, 'only allowed on hand-attack variants', RangeError);
    }
    shield = rec.shield;
  }
  const requiredJoints =
    rec.requiredJoints === undefined
      ? EMPTY_ARRAY
      : readUniqueStrings(rec.requiredJoints, defId, `${field}.requiredJoints`);
  const requiredChains = [];
  if (rec.requiredChains !== undefined) {
    if (!isDensePlainArray(rec.requiredChains)) {
      throw compileErr(defId, `${field}.requiredChains`, 'must be a plain array');
    }
    for (let i = 0; i < rec.requiredChains.length; i += 1) {
      const chain = rec.requiredChains[i];
      if (!isDensePlainArray(chain) || chain.length < 2) {
        throw compileErr(defId, `${field}.requiredChains[${i}]`, 'chain must have at least 2 joints', RangeError);
      }
      const seen = new Set();
      for (let j = 0; j < chain.length; j += 1) {
        if (!isNonEmptyTrimmed(chain[j]) || seen.has(chain[j])) {
          throw compileErr(defId, `${field}.requiredChains[${i}][${j}]`, 'invalid or duplicate joint', RangeError);
        }
        seen.add(chain[j]);
      }
      requiredChains.push(Object.freeze([...chain]));
    }
  }
  const aliases =
    rec.aliases === undefined
      ? EMPTY_ARRAY
      : readUniqueStrings(rec.aliases, defId, `${field}.aliases`, { pattern: ACTION_ID_PATTERN });
  for (const alias of aliases) {
    if (
      alias === id ||
      hasOwn(actionNames, alias) ||
      hasOwn(actionAliases, alias) ||
      hasOwn(creatureVocabulary.entries, alias) ||
      hasOwn(creatureVocabulary.aliases, alias)
    ) {
      throw compileErr(defId, `${field}.aliases`, `invalid alias ${alias}`, RangeError);
    }
  }
  let params = null;
  if (rec.params !== undefined) {
    const p = readPlainFields(rec.params, ACTION_PARAM_KEYS, defId, `${field}.params`);
    const clean = {};
    if (p.activity !== undefined) {
      if (!isNonEmptyTrimmed(p.activity)) throw compileErr(defId, `${field}.params.activity`, 'must be string');
      clean.activity = p.activity;
    }
    if (p.alertYaw !== undefined) {
      if (typeof p.alertYaw !== 'number' || !Number.isFinite(p.alertYaw)) {
        throw compileErr(defId, `${field}.params.alertYaw`, 'must be finite number', RangeError);
      }
      clean.alertYaw = p.alertYaw === 0 ? 0 : p.alertYaw;
    }
    if (p.headLook !== undefined) {
      clean.headLook = readHeadLook(p.headLook, defId, `${field}.params.headLook`);
    }
    if (p.skillId !== undefined) {
      if (!isNonEmptyTrimmed(p.skillId)) throw compileErr(defId, `${field}.params.skillId`, 'must be string');
      clean.skillId = p.skillId;
    }
    if (p.stage !== undefined) {
      if (!isNonEmptyTrimmed(p.stage)) throw compileErr(defId, `${field}.params.stage`, 'must be string');
      clean.stage = p.stage;
    }
    params = Object.keys(clean).length ? Object.freeze(clean) : null;
  }
  let timing = null;
  if (rec.timing !== undefined) {
    const t = readPlainFields(rec.timing, TIMING_KEYS, defId, `${field}.timing`);
    const clean = {};
    for (const k of ['windup', 'strike', 'recovery']) {
      if (t[k] === undefined) continue;
      if (typeof t[k] !== 'number' || !Number.isFinite(t[k]) || t[k] <= 0) {
        throw compileErr(defId, `${field}.timing.${k}`, 'must be a positive finite number', RangeError);
      }
      clean[k] = t[k];
    }
    timing = Object.keys(clean).length ? Object.freeze(clean) : null;
  }
  let speedScale = 1;
  if (rec.speedScale !== undefined) {
    if (
      typeof rec.speedScale !== 'number' ||
      !Number.isFinite(rec.speedScale) ||
      rec.speedScale < 0.1 ||
      rec.speedScale > 4
    ) {
      throw compileErr(defId, `${field}.speedScale`, 'must be finite in [0.1, 4]', RangeError);
    }
    speedScale = rec.speedScale;
  }
  const headLook = rec.headLook === undefined ? null : readHeadLook(rec.headLook, defId, `${field}.headLook`);
  return Object.freeze({
    id,
    label,
    baseClip: normalizedBase,
    variant,
    hearing,
    shield,
    requiredJoints,
    requiredChains: Object.freeze(requiredChains),
    aliases,
    params,
    timing,
    speedScale,
    headLook,
  });
}

function readSocketDef(raw, defId, index) {
  const field = `sockets[${index}]`;
  const rec = readPlainFields(raw, SOCKET_DEF_KEYS, defId, field);
  if (!isNonEmptyTrimmed(rec.socketId)) {
    throw compileErr(defId, `${field}.socketId`, 'must be a non-empty trimmed string');
  }
  if (!isNonEmptyTrimmed(rec.parentBoneId)) {
    throw compileErr(defId, `${field}.parentBoneId`, 'must be a non-empty trimmed string');
  }
  const out = {
    socketId: rec.socketId,
    parentBoneId: rec.parentBoneId,
    inheritScale: rec.inheritScale === undefined ? false : Boolean(rec.inheritScale),
  };
  if (rec.inheritScale !== undefined && typeof rec.inheritScale !== 'boolean') {
    throw compileErr(defId, `${field}.inheritScale`, 'must be boolean');
  }
  if (rec.localMatrix !== undefined) {
    if (!isDensePlainArray(rec.localMatrix) || !isValidMatrix16(rec.localMatrix)) {
      throw compileErr(defId, `${field}.localMatrix`, 'must be a valid rigid 16-number matrix', RangeError);
    }
    out.localMatrix = Object.freeze(rec.localMatrix.map((n) => (n === 0 ? 0 : n)));
  } else {
    if (rec.position === undefined) {
      throw compileErr(defId, `${field}.position`, 'position or localMatrix is required');
    }
    out.position = readVec3Obj(rec.position, defId, `${field}.position`);
    if (rec.rotation !== undefined) out.rotation = readQuatObj(rec.rotation, defId, `${field}.rotation`);
    if (rec.scale !== undefined) out.scale = readVec3Obj(rec.scale, defId, `${field}.scale`);
  }
  return Object.freeze(out);
}

function readMotionFitDef(raw, defId) {
  const rec = readPlainFields(raw, new Set(['version', 'preset', 'contacts', 'anchors']), defId, 'motionFit');
  if (rec.version !== 1 || !isNonEmptyTrimmed(rec.preset) || !MOTION_FIT_PRESETS.has(rec.preset)) {
    throw compileErr(defId, 'motionFit.preset', 'requires version 1 and valid preset', RangeError);
  }
  if (!isDensePlainArray(rec.contacts)) {
    throw compileErr(defId, 'motionFit.contacts', 'must be a plain array');
  }
  const contacts = rec.contacts.map((row, i) => {
    const c = readPlainFields(row, new Set(['id', 'chain', 'at', 'up', 'forward']), defId, `motionFit.contacts[${i}]`);
    if (!isNonEmptyTrimmed(c.id)) {
      throw compileErr(defId, `motionFit.contacts[${i}].id`, 'must be a non-empty string');
    }
    if (!isDensePlainArray(c.chain) || c.chain.length === 0) {
      throw compileErr(defId, `motionFit.contacts[${i}].chain`, 'must be a non-empty plain array');
    }
    for (let j = 0; j < c.chain.length; j += 1) {
      if (!isNonEmptyTrimmed(c.chain[j])) {
        throw compileErr(defId, `motionFit.contacts[${i}].chain[${j}]`, 'must be a non-empty string');
      }
    }
    return Object.freeze({
      id: c.id,
      chain: Object.freeze([...c.chain]),
      at: readVec3Tuple(c.at, defId, `motionFit.contacts[${i}].at`),
      up: readVec3Tuple(c.up, defId, `motionFit.contacts[${i}].up`),
      forward: readVec3Tuple(c.forward, defId, `motionFit.contacts[${i}].forward`),
    });
  });
  const anchors = [];
  if (rec.anchors !== undefined) {
    if (!isDensePlainArray(rec.anchors)) {
      throw compileErr(defId, 'motionFit.anchors', 'must be a plain array');
    }
    for (let i = 0; i < rec.anchors.length; i += 1) {
      const a = readPlainFields(
        rec.anchors[i],
        new Set(['id', 'bone', 'at', 'up', 'forward']),
        defId,
        `motionFit.anchors[${i}]`
      );
      if (!isNonEmptyTrimmed(a.id) || !ACTION_ID_PATTERN.test(a.id)) {
        throw compileErr(defId, `motionFit.anchors[${i}].id`, 'invalid anchor id', RangeError);
      }
      if (!isNonEmptyTrimmed(a.bone)) {
        throw compileErr(defId, `motionFit.anchors[${i}].bone`, 'must be a non-empty string');
      }
      anchors.push(
        Object.freeze({
          id: a.id,
          bone: a.bone,
          at: readVec3Tuple(a.at, defId, `motionFit.anchors[${i}].at`),
          up: readVec3Tuple(a.up, defId, `motionFit.anchors[${i}].up`),
          forward: readVec3Tuple(a.forward, defId, `motionFit.anchors[${i}].forward`),
        })
      );
    }
  }
  // Verify orthonormal frames and chain rules against a synthetic chain graph.
  const synth = Object.create(null);
  synth.root = { name: 'root', parentId: null };
  for (const c of contacts) {
    for (let i = 0; i < c.chain.length; i += 1) {
      const name = c.chain[i];
      if (!synth[name]) synth[name] = { name, parentId: i === 0 ? 'root' : c.chain[i - 1] };
    }
  }
  for (const a of anchors) {
    if (!synth[a.bone]) synth[a.bone] = { name: a.bone, parentId: 'root' };
  }
  const built = {
    version: 1,
    preset: rec.preset,
    contacts,
    anchors: Object.freeze(anchors),
  };
  try {
    return readMotionFit(built, synth);
  } catch (error) {
    throw compileErr(defId, 'motionFit', error.message, RangeError);
  }
}

function readAxesDef(raw, defId, field) {
  const rec = readPlainFields(raw, AXES_ALLOWED_KEYS, defId, field);
  if (rec.forward === undefined || rec.up === undefined) {
    throw compileErr(defId, field, 'requires unit orthonormal forward and up vectors');
  }
  const forward = readVec3Tuple(rec.forward, defId, `${field}.forward`);
  const up = readVec3Tuple(rec.up, defId, `${field}.up`);
  const fLen = Math.hypot(forward[0], forward[1], forward[2]);
  const uLen = Math.hypot(up[0], up[1], up[2]);
  if (Math.abs(fLen - 1) > 1e-4 || Math.abs(uLen - 1) > 1e-4) {
    throw compileErr(defId, field, 'axes vectors must be unit length', RangeError);
  }
  const fu = forward[0] * up[0] + forward[1] * up[1] + forward[2] * up[2];
  if (Math.abs(fu) > 1e-4) {
    throw compileErr(defId, field, 'forward and up axes must be orthogonal', RangeError);
  }
  // Matches PostureCycle right-handed basis: cross(up, forward) = right.
  const cx = up[1] * forward[2] - up[2] * forward[1];
  const cy = up[2] * forward[0] - up[0] * forward[2];
  const cz = up[0] * forward[1] - up[1] * forward[0];
  let right = Object.freeze([cx === 0 ? 0 : cx, cy === 0 ? 0 : cy, cz === 0 ? 0 : cz]);
  if (rec.right !== undefined) {
    right = readVec3Tuple(rec.right, defId, `${field}.right`);
    const rLen = Math.hypot(right[0], right[1], right[2]);
    if (Math.abs(rLen - 1) > 1e-4) {
      throw compileErr(defId, `${field}.right`, 'right axis must be unit length', RangeError);
    }
    const dot = cx * right[0] + cy * right[1] + cz * right[2];
    if (dot < 1 - 1e-4) {
      throw compileErr(defId, `${field}.right`, 'axes must form a right-handed basis', RangeError);
    }
  }
  return Object.freeze({ forward, up, right });
}

function readLimitEntry(raw, jointName, defId, field) {
  const rec = readPlainFields(raw, LIMIT_ALLOWED_KEYS, defId, field);
  if (Object.keys(rec).length === 0) {
    throw compileErr(defId, field, 'limit override must specify at least one of rx, ry, rz, bend');
  }
  const clean = {};
  for (const axis of ['rx', 'ry', 'rz']) {
    if (rec[axis] === undefined) continue;
    const pair = rec[axis];
    if (!isDensePlainArray(pair) || pair.length !== 2) {
      throw compileErr(defId, `${field}.${axis}`, 'must be a [min, max] 2-number tuple');
    }
    if (typeof pair[0] !== 'number' || typeof pair[1] !== 'number' || !(pair[0] <= 0 && pair[1] >= 0)) {
      throw compileErr(defId, `${field}.${axis}`, 'must satisfy min <= 0 <= max', RangeError);
    }
    if (!jointName.startsWith('wheel') && (!Number.isFinite(pair[0]) || !Number.isFinite(pair[1]))) {
      throw compileErr(defId, `${field}.${axis}`, 'must contain finite radians', RangeError);
    }
    clean[axis] = Object.freeze([pair[0] === 0 ? 0 : pair[0], pair[1] === 0 ? 0 : pair[1]]);
  }
  if (rec.bend !== undefined) {
    if (typeof rec.bend !== 'number' || !Number.isFinite(rec.bend) || !(rec.bend > 0 && rec.bend < Math.PI / 2)) {
      throw compileErr(defId, `${field}.bend`, 'must be finite radians in (0, PI/2)', RangeError);
    }
    clean.bend = rec.bend;
  }
  try {
    resolveJointLimits(jointName, false, clean);
  } catch (error) {
    throw compileErr(defId, field, error.message, RangeError);
  }
  return Object.freeze(clean);
}

function readLimitsMapDef(raw, defId, field) {
  const rec = readPlainFields(raw, null, defId, field);
  const out = {};
  for (const jointName of Object.keys(rec).sort(compareStr)) {
    if (!isNonEmptyTrimmed(jointName)) {
      throw compileErr(defId, field, 'joint limit key must be a non-empty string', RangeError);
    }
    out[jointName] = readLimitEntry(rec[jointName], jointName, defId, `${field}.${jointName}`);
  }
  return Object.keys(out).length ? Object.freeze(out) : null;
}

function readChainsDef(raw, defId, field) {
  const rec = readPlainFields(raw, null, defId, field);
  const out = {};
  for (const chainName of Object.keys(rec).sort(compareStr)) {
    if (!CHAIN_KEYS.has(chainName)) {
      throw compileErr(defId, `${field}.${chainName}`, `unknown semantic chain ${chainName}`, RangeError);
    }
    const list = rec[chainName];
    if (!isDensePlainArray(list) || list.length === 0) {
      throw compileErr(defId, `${field}.${chainName}`, 'chain must be a non-empty plain array', RangeError);
    }
    if (PAIR_CHAINS.has(chainName) && list.length < 2) {
      throw compileErr(defId, `${field}.${chainName}`, `pair chain ${chainName} requires at least 2 distinct bones`, RangeError);
    }
    const seen = new Set();
    const bones = [];
    for (let i = 0; i < list.length; i += 1) {
      const bone = list[i];
      if (!isNonEmptyTrimmed(bone) || DANGEROUS_KEYS.has(bone)) {
        throw compileErr(defId, `${field}.${chainName}[${i}]`, 'invalid bone identifier', RangeError);
      }
      if (bone === 'root') {
        throw compileErr(defId, `${field}.${chainName}[${i}]`, 'cannot map root as a semantic chain bone', RangeError);
      }
      if (seen.has(bone)) {
        throw compileErr(defId, `${field}.${chainName}[${i}]`, `duplicate bone ${bone} in chain`, RangeError);
      }
      if (LEFT_CHAINS.has(chainName) && RIGHT_TAG_RE.test(bone)) {
        throw compileErr(defId, `${field}.${chainName}[${i}]`, `side mismatch: right-tagged bone ${bone} in ${chainName}`, RangeError);
      }
      if (RIGHT_CHAINS.has(chainName) && LEFT_TAG_RE.test(bone)) {
        throw compileErr(defId, `${field}.${chainName}[${i}]`, `side mismatch: left-tagged bone ${bone} in ${chainName}`, RangeError);
      }
      seen.add(bone);
      bones.push(bone);
    }
    out[chainName] = Object.freeze(bones);
  }
  for (const [leftKey, rightKey, pairKey] of BILATERAL_PAIRS) {
    if (!hasOwn(out, leftKey) || !hasOwn(out, rightKey)) continue;
    const rightSet = new Set(out[rightKey]);
    for (const bone of out[leftKey]) {
      if (rightSet.has(bone)) {
        throw compileErr(defId, `${field}.${pairKey}`, `duplicate bilateral bone ${bone} across ${leftKey} and ${rightKey}`, RangeError);
      }
    }
  }
  return Object.keys(out).length ? Object.freeze(out) : null;
}

function readEquipmentSlotsDef(raw, defId, field) {
  const rec = readPlainFields(raw, null, defId, field);
  const out = {};
  for (const slotKey of Object.keys(rec).sort(compareStr)) {
    if (!EQUIPMENT_SLOT_KEYS.has(slotKey)) {
      throw compileErr(defId, `${field}.${slotKey}`, `unknown equipment slot ${slotKey}`, RangeError);
    }
    const s = readPlainFields(rec[slotKey], EQUIPMENT_SLOT_ALLOWED_KEYS, defId, `${field}.${slotKey}`);
    if (!isDensePlainArray(s.sockets) || s.sockets.length === 0) {
      throw compileErr(defId, `${field}.${slotKey}.sockets`, 'must be a non-empty plain array', RangeError);
    }
    const seenSock = new Set();
    const sockets = [];
    for (let i = 0; i < s.sockets.length; i += 1) {
      const sid = s.sockets[i];
      if (!isNonEmptyTrimmed(sid) || DANGEROUS_KEYS.has(sid) || sid === 'root') {
        throw compileErr(defId, `${field}.${slotKey}.sockets[${i}]`, 'invalid socket identifier', RangeError);
      }
      if (seenSock.has(sid)) {
        throw compileErr(defId, `${field}.${slotKey}.sockets[${i}]`, `duplicate socket ${sid}`, RangeError);
      }
      seenSock.add(sid);
      sockets.push(sid);
    }
    let requiredChain = null;
    if (s.requiredChain !== undefined) {
      if (!isNonEmptyTrimmed(s.requiredChain) || !CHAIN_KEYS.has(s.requiredChain)) {
        throw compileErr(defId, `${field}.${slotKey}.requiredChain`, `unknown chain ${String(s.requiredChain)}`, RangeError);
      }
      requiredChain = s.requiredChain;
    }
    const requiredParentBones =
      s.requiredParentBones === undefined
        ? null
        : readUniqueStrings(s.requiredParentBones, defId, `${field}.${slotKey}.requiredParentBones`, { allowEmpty: false });
    if (requiredParentBones && requiredParentBones.includes('root')) {
      throw compileErr(defId, `${field}.${slotKey}.requiredParentBones`, 'cannot bind equipment slot to root', RangeError);
    }
    const allowedClasses =
      s.allowedClasses === undefined
        ? null
        : readUniqueStrings(s.allowedClasses, defId, `${field}.${slotKey}.allowedClasses`, { allowEmpty: false });
    if (allowedClasses) {
      for (const cls of allowedClasses) {
        if (!KNOWN_WEAPON_CLASSES.has(cls)) {
          throw compileErr(defId, `${field}.${slotKey}.allowedClasses`, `unknown weapon class ${cls}`, RangeError);
        }
      }
    }
    let side = 'center';
    if (s.side !== undefined) {
      if (!isNonEmptyTrimmed(s.side) || !SLOT_SIDES.has(s.side)) {
        throw compileErr(defId, `${field}.${slotKey}.side`, 'must be L, R, both, or center', RangeError);
      }
      side = s.side;
    }
    const vocabularyAliases =
      s.vocabularyAliases === undefined
        ? EMPTY_ARRAY
        : readUniqueStrings(s.vocabularyAliases, defId, `${field}.${slotKey}.vocabularyAliases`);
    let required = false;
    if (s.required !== undefined) {
      if (typeof s.required !== 'boolean') {
        throw compileErr(defId, `${field}.${slotKey}.required`, 'must be boolean');
      }
      required = s.required;
    }
    out[slotKey] = Object.freeze({
      sockets: Object.freeze(sockets),
      requiredChain,
      requiredParentBones,
      allowedClasses,
      side,
      vocabularyAliases,
      required,
    });
  }
  if (
    hasOwn(out, 'main_hand') &&
    hasOwn(out, 'off_hand') &&
    out.main_hand.sockets.length === 1 &&
    out.off_hand.sockets.length === 1 &&
    out.main_hand.sockets[0] === out.off_hand.sockets[0]
  ) {
    throw compileErr(defId, `${field}.off_hand`, 'main_hand and off_hand cannot share a single socket', RangeError);
  }
  return Object.keys(out).length ? Object.freeze(out) : null;
}

function readAnchorAliasesDef(raw, defId, field) {
  const rec = readPlainFields(raw, null, defId, field);
  const out = {};
  for (const from of Object.keys(rec).sort(compareStr)) {
    const to = rec[from];
    if (!isNonEmptyTrimmed(from) || !isNonEmptyTrimmed(to)) {
      throw compileErr(defId, `${field}.${from}`, 'anchor alias must map non-empty strings', RangeError);
    }
    if (from === to) {
      throw compileErr(defId, `${field}.${from}`, 'anchor alias cannot target itself', RangeError);
    }
    if (FORBIDDEN_ANCHOR_ALIASES.has(`${from}->${to}`)) {
      throw compileErr(defId, `${field}.${from}`, `forbidden pseudo-mapping ${from} -> ${to}`, RangeError);
    }
    if (!KNOWN_ANCHOR_TARGETS.has(to)) {
      throw compileErr(defId, `${field}.${from}`, `unknown canonical anchor target ${to}`, RangeError);
    }
    out[from] = to;
  }
  return Object.keys(out).length ? Object.freeze(out) : null;
}

function readCapabilitiesDef(raw, defId, field) {
  const rec = readPlainFields(raw, CAPABILITIES_ALLOWED_KEYS, defId, field);
  const implementations =
    rec.implementations === undefined
      ? null
      : readUniqueStrings(rec.implementations, defId, `${field}.implementations`);
  if (implementations) {
    for (const impl of implementations) {
      if (!KNOWN_IMPLEMENTATIONS.has(impl)) {
        throw compileErr(defId, `${field}.implementations`, `unknown implementation ${impl}`, RangeError);
      }
    }
  }
  let hearing = null;
  if (rec.hearing !== undefined && rec.hearing !== null) {
    if (!isNonEmptyTrimmed(rec.hearing) || !HEARING_HABITS.has(rec.hearing)) {
      throw compileErr(defId, `${field}.hearing`, `unknown hearing habit ${String(rec.hearing)}`, RangeError);
    }
    hearing = rec.hearing;
  }
  let handAction = null;
  if (rec.handAction !== undefined && rec.handAction !== null) {
    if (!isNonEmptyTrimmed(rec.handAction) || !HAND_ACTION_KINDS.has(rec.handAction)) {
      throw compileErr(defId, `${field}.handAction`, `unknown handAction ${String(rec.handAction)}`, RangeError);
    }
    handAction = rec.handAction;
  }
  let shield = null;
  if (rec.shield !== undefined) {
    if (typeof rec.shield !== 'boolean') throw compileErr(defId, `${field}.shield`, 'must be boolean');
    shield = rec.shield;
  }
  const weaponClasses =
    rec.weaponClasses === undefined
      ? null
      : readUniqueStrings(rec.weaponClasses, defId, `${field}.weaponClasses`);
  if (weaponClasses) {
    for (const cls of weaponClasses) {
      if (!KNOWN_WEAPON_CLASSES.has(cls)) {
        throw compileErr(defId, `${field}.weaponClasses`, `unknown weapon class ${cls}`, RangeError);
      }
    }
  }
  let orientedTorso = null;
  if (rec.orientedTorso !== undefined) {
    if (typeof rec.orientedTorso !== 'boolean') throw compileErr(defId, `${field}.orientedTorso`, 'must be boolean');
    orientedTorso = rec.orientedTorso;
  }
  let independentEars = null;
  if (rec.independentEars !== undefined) {
    if (typeof rec.independentEars !== 'boolean') throw compileErr(defId, `${field}.independentEars`, 'must be boolean');
    independentEars = rec.independentEars;
  }
  return Object.freeze({
    implementations,
    hearing,
    handAction,
    shield,
    weaponClasses,
    orientedTorso,
    independentEars,
  });
}

function readOverridesDef(raw, defId, field) {
  const rec = readPlainFields(raw, null, defId, field);
  for (const key of Object.keys(rec)) {
    if (!OVERRIDE_ALLOWED_KEYS.has(key)) {
      throw compileErr(defId, `${field}.${key}`, `unknown override ${key}`, RangeError);
    }
  }
  let archetype = null;
  if (hasOwn(rec, 'archetype')) {
    const a = rec.archetype;
    if (!isPlainRecord(a)) {
      throw compileErr(defId, `${field}.archetype`, 'untested cross-archetype override', RangeError);
    }
    const af = readPlainFields(a, ARCHETYPE_OVERRIDE_KEYS, defId, `${field}.archetype`);
    if (af.verified !== true || !isNonEmptyTrimmed(af.testRef)) {
      throw compileErr(defId, `${field}.archetype`, 'untested cross-archetype override requires verified:true and testRef', RangeError);
    }
    if (!isKnownArchetype(af.from) || !isKnownArchetype(af.to) || toLocomotor(af.from) === toLocomotor(af.to)) {
      throw compileErr(defId, `${field}.archetype`, 'invalid cross-archetype override endpoints', RangeError);
    }
    archetype = Object.freeze({
      from: toLocomotor(af.from),
      to: toLocomotor(af.to),
      verified: true,
      testRef: af.testRef,
    });
  }
  return archetype ? Object.freeze({ archetype }) : null;
}

function readLodRequirementsDef(raw, defId, field) {
  const rec = readPlainFields(raw, null, defId, field);
  const out = {};
  for (const key of Object.keys(rec).sort(compareStr)) {
    const norm = key === 'lod0' ? '1' : key === 'lod1' ? '2' : key;
    if (norm !== '1' && norm !== '2') {
      throw compileErr(defId, `${field}.${key}`, 'expected lod key 1, 2, lod0, or lod1', RangeError);
    }
    const list = readUniqueStrings(rec[key], defId, `${field}.${key}`);
    for (const feat of list) {
      if (!LOD_FEATURE_KEYS.has(feat)) {
        throw compileErr(defId, `${field}.${key}`, `unknown lod feature ${feat}`, RangeError);
      }
    }
    out[norm] = list;
  }
  return Object.keys(out).length ? Object.freeze(out) : null;
}

/**
 * Normalizes, deduplicates, and deterministically sorts pure-JSON gap records.
 * Every gap has exact keys `{ scope, target, reason, detail }`.
 *
 * @param {ReadonlyArray<{ scope: string, target?: string | null, reason: string, detail?: string }>} list
 * @returns {ReadonlyArray<Readonly<{ scope: string, target: string | null, reason: string, detail: string }>>}
 */
export function sortBodyGaps(list) {
  if (!Array.isArray(list) || list.length === 0) return EMPTY_ARRAY;
  const seen = new Set();
  const out = [];
  for (let i = 0; i < list.length; i += 1) {
    const raw = list[i];
    if (!raw || typeof raw !== 'object') continue;
    const scope = typeof raw.scope === 'string' && raw.scope.trim() ? raw.scope.trim() : 'entry';
    const target = typeof raw.target === 'string' && raw.target.trim() ? raw.target.trim() : null;
    const reason = typeof raw.reason === 'string' && raw.reason.trim() ? raw.reason.trim() : 'unknown_gap';
    const detail = typeof raw.detail === 'string' ? raw.detail : '';
    const key = JSON.stringify([scope, target, reason, detail]);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(Object.freeze({ scope, target, reason, detail }));
  }
  out.sort(
    (a, b) =>
      compareStr(a.scope, b.scope) ||
      compareStr(a.target ?? '', b.target ?? '') ||
      compareStr(a.reason, b.reason) ||
      compareStr(a.detail, b.detail)
  );
  return Object.freeze(out);
}

/**
 * Validates a single wearable geometry/buffer entry (rejecting scene objects,
 * display stands, short/unaligned coordinate arrays, and non-finite values).
 *
 * @param {unknown} buffer
 * @returns {Readonly<{ ok: true, source: object, materialKey: string }>
 *   | Readonly<{ ok: false, reason: string, detail: string }>}
 */
export function validateWearableBuffer(buffer) {
  if (!buffer || typeof buffer !== 'object') {
    return Object.freeze({ ok: false, reason: 'invalid_buffer', detail: 'wearable buffer must be an object' });
  }
  const source = buffer.geometry ?? buffer;
  if (buffer.isObject3D || source?.isObject3D) {
    return Object.freeze({ ok: false, reason: 'invalid_buffer', detail: 'Object3D is not an independent buffer' });
  }
  if (
    buffer.userData?.isDisplayStand ||
    source?.userData?.isDisplayStand ||
    buffer.name === '__display_stand' ||
    source?.name === '__display_stand'
  ) {
    return Object.freeze({ ok: false, reason: 'invalid_buffer', detail: 'display stand rejected as wearable buffer' });
  }
  const pos = source?.attributes?.position ?? source?.positions;
  const coords = pos?.array ?? pos;
  if (!coords || typeof coords.length !== 'number' || coords.length < 9 || coords.length % 3 !== 0) {
    return Object.freeze({ ok: false, reason: 'invalid_buffer', detail: 'requires at least one valid triangle' });
  }
  for (let i = 0; i < coords.length; i += 1) {
    if (typeof coords[i] !== 'number' || !Number.isFinite(coords[i])) {
      return Object.freeze({ ok: false, reason: 'invalid_buffer', detail: 'non-finite vertex coordinate' });
    }
  }
  const materialKey = buffer.materialKey ?? source?.userData?.materialKey ?? 'opaque_voxel';
  return Object.freeze({ ok: true, source, materialKey });
}

/**
 * Inspects a wearable garment/item descriptor (or static legacy entry) against
 * optional target rig bone/socket predicates. Shared by BodyBindings,
 * WearableMounts, WearablePreview, and FamilyVisuals.
 *
 * @param {object} descriptor
 * @param {object} [target]
 * @returns {Readonly<{
 *   ok: boolean,
 *   staticLegacy: boolean,
 *   itemId: string | null,
 *   slot: string | null,
 *   partSockets: ReadonlyArray<string>,
 *   panelSockets: ReadonlyArray<string>,
 *   requiredBones: ReadonlyArray<string>,
 *   gaps: ReadonlyArray<Readonly<{ scope: string, target: string | null, reason: string, detail: string }>>,
 * }>}
 */
export function inspectWearableDescriptor(descriptor, target = EMPTY_OBJECT) {
  const meta = descriptor?.garmentMeta ?? descriptor;
  const rawId = descriptor?.itemId ?? meta?.id ?? descriptor?.id;
  const rawSlot = meta?.slot ?? descriptor?.slot;
  const itemId = isNonEmptyTrimmed(rawId) ? rawId : null;
  const slot = isNonEmptyTrimmed(rawSlot) ? rawSlot : null;
  const gaps = [];
  const hasBone = typeof target?.hasBone === 'function' ? target.hasBone : null;
  const hasSocket = typeof target?.hasSocket === 'function' ? target.hasSocket : null;
  const isGarmentLike =
    descriptor?.category === 'garment' ||
    descriptor?.garmentMeta != null ||
    target?.garmentLike === true ||
    slot !== null;

  if (descriptor?.rigSchema !== 'voxel_v3_wearable') {
    const staticLegacy = Boolean(isGarmentLike);
    gaps.push({
      scope: 'wearable',
      target: itemId,
      reason: staticLegacy ? 'static_legacy_garment' : 'invalid_descriptor',
      detail: staticLegacy
        ? 'missing voxel_v3_wearable descriptor and independent wearable parts'
        : 'rigSchema must be voxel_v3_wearable',
    });
    return Object.freeze({
      ok: false,
      staticLegacy,
      itemId,
      slot,
      partSockets: EMPTY_ARRAY,
      panelSockets: EMPTY_ARRAY,
      requiredBones: EMPTY_ARRAY,
      gaps: sortBodyGaps(gaps),
    });
  }

  if (!itemId || !slot) {
    gaps.push({
      scope: 'wearable',
      target: itemId,
      reason: 'invalid_descriptor',
      detail: !itemId ? 'missing wearable itemId' : 'missing wearable slot',
    });
  }

  const requiredBones = [];
  const rawRequired = meta?.requiredBones;
  if (rawRequired !== undefined) {
    if (!Array.isArray(rawRequired)) {
      gaps.push({
        scope: 'wearable',
        target: itemId,
        reason: 'invalid_descriptor',
        detail: 'requiredBones must be an array',
      });
    } else {
      const seen = new Set();
      for (let i = 0; i < rawRequired.length; i += 1) {
        const boneId = rawRequired[i];
        if (!isNonEmptyTrimmed(boneId)) {
          gaps.push({
            scope: 'wearable',
            target: itemId,
            reason: 'invalid_descriptor',
            detail: `requiredBones[${i}] must be a non-empty string`,
          });
          continue;
        }
        if (seen.has(boneId)) continue;
        seen.add(boneId);
        requiredBones.push(boneId);
        if (hasBone && !hasBone(boneId)) {
          gaps.push({
            scope: 'wearable',
            target: boneId,
            reason: 'missing_bone',
            detail: `required bone ${boneId} not found`,
          });
        }
      }
    }
  }

  const partSockets = [];
  let partCount = 0;
  const rawParts = descriptor.wearableParts;
  if (rawParts !== undefined && rawParts !== null) {
    if (typeof rawParts !== 'object' || Array.isArray(rawParts)) {
      gaps.push({
        scope: 'wearable',
        target: itemId,
        reason: 'invalid_buffer',
        detail: 'wearableParts must be a map of socketId to buffer arrays',
      });
    } else {
      for (const [socketId, buffers] of Object.entries(rawParts)) {
        if (!isNonEmptyTrimmed(socketId) || DANGEROUS_KEYS.has(socketId)) {
          gaps.push({
            scope: 'wearable',
            target: itemId,
            reason: 'missing_socket',
            detail: 'invalid wearableParts socket key',
          });
          continue;
        }
        partSockets.push(socketId);
        if (hasSocket && !hasSocket(socketId)) {
          gaps.push({
            scope: 'wearable',
            target: socketId,
            reason: 'missing_socket',
            detail: `socket ${socketId} not found`,
          });
        }
        if (!Array.isArray(buffers)) {
          gaps.push({
            scope: 'wearable',
            target: socketId,
            reason: 'invalid_buffer',
            detail: `wearableParts.${socketId} must be an array`,
          });
          continue;
        }
        for (let i = 0; i < buffers.length; i += 1) {
          const check = validateWearableBuffer(buffers[i]);
          if (!check.ok) {
            gaps.push({ scope: 'wearable', target: socketId, reason: check.reason, detail: check.detail });
          } else {
            partCount += 1;
          }
        }
      }
    }
  }

  const panelSockets = [];
  let panelCount = 0;
  const rawPanels = target?.panels !== undefined ? target.panels : descriptor.clothPanels;
  if (rawPanels !== undefined && rawPanels !== null) {
    if (!Array.isArray(rawPanels)) {
      gaps.push({
        scope: 'wearable',
        target: itemId,
        reason: 'invalid_panel',
        detail: 'clothPanels must be an array',
      });
    } else {
      for (let i = 0; i < rawPanels.length; i += 1) {
        const panel = rawPanels[i];
        const socketId = panel?.socketId;
        if (!isNonEmptyTrimmed(socketId)) {
          gaps.push({
            scope: 'wearable',
            target: itemId,
            reason: 'missing_socket',
            detail: `clothPanels[${i}] missing socketId`,
          });
          continue;
        }
        panelSockets.push(socketId);
        if (hasSocket && !hasSocket(socketId)) {
          gaps.push({
            scope: 'wearable',
            target: socketId,
            reason: 'missing_socket',
            detail: `cloth panel socket ${socketId} not found`,
          });
        }
        if ((panel.pinnedEdge ?? 'top') !== 'top' || panel.buffer?.userData?.isDisplayStand) {
          gaps.push({
            scope: 'wearable',
            target: socketId,
            reason: 'invalid_panel',
            detail: 'cloth panel must pin top edge without display stand',
          });
        } else {
          panelCount += 1;
        }
      }
    }
  }

  if (partCount === 0 && panelCount === 0 && gaps.every((g) => g.reason !== 'invalid_buffer' && g.reason !== 'invalid_panel')) {
    gaps.push({
      scope: 'wearable',
      target: itemId,
      reason: 'empty_wearable',
      detail: 'wearable descriptor has no parts or cloth panels',
    });
  }

  const profile = descriptor.attachmentProfile;
  if (profile && typeof profile === 'object') {
    for (const kind of ['primary', 'secondary', 'stow']) {
      const socketId = profile[`${kind}Socket`];
      const grip = profile[`${kind}Grip`];
      if (kind !== 'primary' && socketId == null && grip == null) continue;
      if (!isNonEmptyTrimmed(socketId)) {
        gaps.push({
          scope: 'wearable',
          target: itemId,
          reason: 'missing_socket',
          detail: `missing ${kind}Socket`,
        });
      } else if (hasSocket && !hasSocket(socketId)) {
        gaps.push({
          scope: 'wearable',
          target: socketId,
          reason: 'missing_socket',
          detail: `${kind}Socket ${socketId} not found`,
        });
      }
    }
    if (descriptor.mode === 'stowed' && !isNonEmptyTrimmed(profile.stowSocket)) {
      gaps.push({
        scope: 'wearable',
        target: itemId,
        reason: 'missing_socket',
        detail: 'missing stowSocket for stowed mode',
      });
    }
  }

  requiredBones.sort(compareStr);
  const uniquePartSockets = [...new Set(partSockets)].sort(compareStr);
  const uniquePanelSockets = [...new Set(panelSockets)].sort(compareStr);
  const sortedGaps = sortBodyGaps(gaps);
  return Object.freeze({
    ok: sortedGaps.length === 0,
    staticLegacy: false,
    itemId,
    slot,
    partSockets: Object.freeze(uniquePartSockets),
    panelSockets: Object.freeze(uniquePanelSockets),
    requiredBones: Object.freeze(requiredBones),
    gaps: sortedGaps,
  });
}

function inferNodeSide(name, node) {
  if (node?.sideSign === 'L' || node?.side === -1 || LEFT_TAG_RE.test(name)) return -1;
  if (node?.sideSign === 'R' || RIGHT_TAG_RE.test(name) || (node?.isBone !== true && node?.side === 1)) return 1;
  return 0;
}

function isNodeEmpty(name, node) {
  if (name === 'root') return false;
  if (node?.empty === true) return true;
  if (node?.vertexCount === 0 || node?.solidVoxels === 0) return true;
  if (
    node?.isBone === true &&
    Array.isArray(node.buffers) &&
    node.buffers.length === 0 &&
    Array.isArray(node.children) &&
    node.children.length === 0 &&
    !hasOwn(node, 'object3D')
  ) {
    return true;
  }
  return false;
}

function indexNodes(nodes, gaps) {
  const byName = new Map();
  const ambiguous = new Set();
  const emptyBones = new Set();
  const liveSockets = new Map();
  if (nodes === undefined || nodes === null) {
    return {
      ok: true,
      hasNodes: false,
      byName,
      ambiguous,
      emptyBones,
      liveSockets,
      hasPivotLocal: false,
      hasAnyGeometry: false,
    };
  }
  if (typeof nodes !== 'object') return reject('invalid_nodes');

  let hasPivotLocal = false;
  let hasAnyGeometry = false;
  const register = (name, parentId, node) => {
    if (!isNonEmptyTrimmed(name)) {
      if (node && typeof node === 'object' && node.empty === true) {
        gaps.push({ scope: 'skeleton', target: null, reason: 'empty_bone', detail: 'bone has empty name' });
      }
      return;
    }
    if (name === '__display_stand' || node?.userData?.isDisplayStand) return;
    if (ambiguous.has(name)) return;
    if (byName.has(name)) {
      byName.delete(name);
      emptyBones.delete(name);
      ambiguous.add(name);
      gaps.push({
        scope: 'skeleton',
        target: name,
        reason: 'duplicate_node',
        detail: `duplicate skeleton node ${name}`,
      });
      return;
    }
    const pivot = isFiniteVec3Obj(node?.pivotLocal) ? node.pivotLocal : null;
    if (pivot) hasPivotLocal = true;
    const origin =
      Array.isArray(node?.origin) && node.origin.length === 3 && node.origin.every(Number.isFinite)
        ? node.origin
        : null;
    const empty = isNodeEmpty(name, node);
    if (empty) {
      emptyBones.add(name);
      gaps.push({
        scope: 'skeleton',
        target: name,
        reason: 'empty_bone',
        detail: `bone ${name} has no geometry or is marked empty`,
      });
    }
    if (
      (Array.isArray(node?.buffers) && node.buffers.length > 0) ||
      (node?.isMesh && node.geometry?.attributes?.position?.count >= 3) ||
      (typeof node?.vertexCount === 'number' && node.vertexCount > 0) ||
      node?.userData?.loftVerified === true
    ) {
      hasAnyGeometry = true;
    }
    byName.set(name, {
      name,
      parentId: isNonEmptyTrimmed(parentId) ? parentId : null,
      pivotLocal: pivot,
      origin,
      side: inferNodeSide(name, node),
      empty,
      rawLimits: isPlainRecord(node?.limits) ? node.limits : null,
      mainHint: node?.main === true,
      sourceNode: node,
    });
  };

  if (Array.isArray(nodes)) {
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      if (!node || typeof node !== 'object') return reject('invalid_nodes');
      register(node.name, node.parentId ?? null, node);
    }
  } else if (nodes instanceof Map) {
    for (const [key, node] of nodes.entries()) {
      if (!node || typeof node !== 'object') return reject('invalid_nodes');
      const name = isNonEmptyTrimmed(node.name) ? node.name : key;
      const parentId = node.parentId ?? (node.parent && node.parent !== node ? node.parent.name : null);
      register(name, parentId, node);
    }
  } else if (hasOwn(nodes, 'root') && hasOwn(nodes, 'bones') && hasOwn(nodes, 'sockets')) {
    const rootDesc = Object.getOwnPropertyDescriptor(nodes, 'root');
    const bonesDesc = Object.getOwnPropertyDescriptor(nodes, 'bones');
    if (
      !rootDesc ||
      !rootDesc.enumerable ||
      !hasOwn(rootDesc, 'value') ||
      !bonesDesc ||
      !bonesDesc.enumerable ||
      !hasOwn(bonesDesc, 'value')
    ) {
      return reject('invalid_nodes');
    }
    const rawRoot = rootDesc.value;
    const rawBones = bonesDesc.value;
    if (
      rawBones === null ||
      rawBones === undefined ||
      typeof rawBones !== 'object' ||
      (!(rawBones instanceof Map) && !isPlainRecord(rawBones))
    ) {
      return reject('invalid_nodes');
    }
    const root =
      rawRoot && typeof rawRoot === 'object' && !hasOwnAccessor(rawRoot, 'isObject3D') && rawRoot.isObject3D === true
        ? rawRoot
        : null;
    const boneEntries = rawBones instanceof Map ? rawBones.entries() : Object.entries(rawBones);
    for (const [key, node] of boneEntries) {
      if (!node || typeof node !== 'object') continue;
      const parentId =
        root && node === root
          ? null
          : node.parentId ?? node.parent?.userData?.canonicalBoneId ?? node.parent?.name ?? null;
      register(key, parentId, node);
    }
    const socketRes = readSocketBindings(nodes, rawRoot);
    for (let i = 0; i < socketRes.gaps.length; i += 1) gaps.push(socketRes.gaps[i]);
    const liveEntries = Object.entries(socketRes.live);
    for (let i = 0; i < liveEntries.length; i += 1) {
      const [id, row] = liveEntries[i];
      let matchedBone = null;
      let hitAmbiguous = null;
      if (root) {
        const visited = new Set();
        for (let cur = row.node; cur && cur !== root && !visited.has(cur); cur = cur.parent) {
          visited.add(cur);
          const ud = cur.userData && typeof cur.userData === 'object' ? cur.userData : null;
          const canon =
            ud && !hasOwnAccessor(ud, 'canonicalBoneId') && isNonEmptyTrimmed(ud.canonicalBoneId)
              ? ud.canonicalBoneId
              : null;
          const candidate = canon ?? (isNonEmptyTrimmed(cur.name) ? cur.name : null);
          if (!candidate) continue;
          if (ambiguous.has(candidate)) {
            hitAmbiguous = candidate;
            break;
          }
          if (byName.has(candidate)) {
            matchedBone = candidate;
            break;
          }
        }
      }
      if (hitAmbiguous !== null) {
        gaps.push({
          scope: 'socket',
          target: id,
          reason: 'ambiguous_parent_bone',
          detail: `parent bone ${hitAmbiguous} is duplicated`,
        });
        continue;
      }
      const parentBoneId = matchedBone ?? row.parentBoneId ?? id;
      if (ambiguous.has(parentBoneId)) {
        gaps.push({
          scope: 'socket',
          target: id,
          reason: 'ambiguous_parent_bone',
          detail: `parent bone ${parentBoneId} is duplicated`,
        });
        continue;
      }
      liveSockets.set(id, { socketId: id, parentBoneId, rigid: row.rigid, source: 'live' });
    }
  } else if (nodes.isObject3D === true || nodes.isBone === true) {
    const visited = new Set();
    const isWrapper = nodes.isObject3D === true && !nodes.userData?.isCanonicalBoneNode && nodes.name !== 'root';
    const visit = (node, parentName) => {
      if (!node || typeof node !== 'object' || visited.has(node)) return;
      visited.add(node);
      if (node.name === '__display_stand' || node.userData?.isDisplayStand) return;
      if (node.isMesh && node.geometry?.attributes?.position?.count >= 3) hasAnyGeometry = true;
      const includeSelf = !(node === nodes && isWrapper);
      let nextParent = parentName;
      const nodeName = isNonEmptyTrimmed(node.userData?.canonicalBoneId)
        ? node.userData.canonicalBoneId
        : node.name;
      if (includeSelf && isNonEmptyTrimmed(nodeName)) {
        const pid = isNonEmptyTrimmed(node.parentId) ? node.parentId : parentName;
        register(nodeName, pid, node);
        nextParent = nodeName;
      }
      if (Array.isArray(node.children)) {
        for (let i = 0; i < node.children.length; i += 1) {
          visit(node.children[i], nextParent);
        }
      }
    };
    visit(nodes, null);
  } else {
    const keys = Object.keys(nodes);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (DANGEROUS_KEYS.has(key)) continue;
      const node = nodes[key];
      if (!node || typeof node !== 'object') return reject('invalid_nodes');
      const name = isNonEmptyTrimmed(node.name) ? node.name : key;
      register(name, node.parentId ?? null, node);
    }
  }

  return { ok: true, hasNodes: true, byName, ambiguous, emptyBones, liveSockets, hasPivotLocal, hasAnyGeometry };
}

function buildJointRecord(byName) {
  const joints = Object.create(null);
  for (const [name, info] of byName.entries()) {
    joints[name] = {
      name,
      parentId: info.parentId,
      origin: info.origin,
      pivotLocal: info.pivotLocal ?? { x: 0, y: 0, z: 0 },
      buffers: info.sourceNode?.buffers,
    };
  }
  return joints;
}

function hasArmChain(byName, side) {
  const upper = `arm_${side}_upper`;
  const lower = `arm_${side}_lower`;
  const u = byName.get(upper);
  const l = byName.get(lower);
  return Boolean(u && l && !u.empty && !l.empty && l.parentId === upper && u.sourceNode !== l.sourceNode);
}

function limitsEqual(a, b) {
  if (!a || !b) return false;
  for (const k of ['rx', 'ry', 'rz']) {
    if (a[k][0] !== b[k][0] || a[k][1] !== b[k][1]) return false;
  }
  return (a.bend ?? null) === (b.bend ?? null);
}

function intersectLimits(a, b) {
  const rx = Object.freeze([Math.max(a.rx[0], b.rx[0]), Math.min(a.rx[1], b.rx[1])]);
  const ry = Object.freeze([Math.max(a.ry[0], b.ry[0]), Math.min(a.ry[1], b.ry[1])]);
  const rz = Object.freeze([Math.max(a.rz[0], b.rz[0]), Math.min(a.rz[1], b.rz[1])]);
  let bend = a.bend ?? null;
  if (b.bend != null) bend = bend == null ? b.bend : Math.min(bend, b.bend);
  return bend == null ? Object.freeze({ rx, ry, rz }) : Object.freeze({ rx, ry, rz, bend });
}

function tryResolveLimit(name, isMain, raw, gaps, reason = 'invalid_joint_limit') {
  if (!isPlainRecord(raw)) {
    gaps.push({ scope: 'limits', target: name, reason, detail: `limit for ${name} must be a plain object` });
    return null;
  }
  const clean = {};
  for (const [k, v] of Object.entries(raw)) {
    if (!LIMIT_ALLOWED_KEYS.has(k)) {
      gaps.push({ scope: 'limits', target: name, reason, detail: `unknown limit field ${k} on ${name}` });
      return null;
    }
    clean[k] = v;
  }
  try {
    return resolveJointLimits(name, isMain, clean);
  } catch (error) {
    gaps.push({ scope: 'limits', target: name, reason, detail: error.message });
    return null;
  }
}

function collectRuntimeLimitMap(raw, out, sourceLabel, gaps) {
  if (raw === undefined || raw === null) return;
  if (!isPlainRecord(raw)) {
    gaps.push({
      scope: 'limits',
      target: null,
      reason: 'invalid_joint_limit',
      detail: `${sourceLabel} must be a plain object`,
    });
    return;
  }
  for (const key of Object.keys(raw).sort(compareStr)) {
    if (!isNonEmptyTrimmed(key) || DANGEROUS_KEYS.has(key)) continue;
    if (!out.has(key)) out.set(key, []);
    out.get(key).push({ raw: raw[key], source: sourceLabel });
  }
}

function buildContiguousFromNames(candidates, byName) {
  if (candidates.length === 0) return [];
  const valid = candidates.filter((n) => {
    const info = byName.get(n);
    return Boolean(info && !info.empty);
  });
  if (valid.length <= 1) return valid;
  const set = new Set(valid);
  const roots = valid.filter((n) => !set.has(byName.get(n).parentId)).sort(compareStr);
  const start = roots[0] ?? valid[0];
  const chain = [start];
  const seen = new Set([start]);
  while (true) {
    const cur = chain[chain.length - 1];
    const next = valid.find((n) => !seen.has(n) && byName.get(n).parentId === cur);
    if (!next) break;
    seen.add(next);
    chain.push(next);
  }
  return chain;
}

function buildAppendageJointInput(byName, ambiguous) {
  const out = [];
  for (const [name, info] of byName.entries()) {
    const row = {
      name,
      parentId: info.parentId,
      empty: info.empty,
      side: info.side,
    };
    if (info.sourceNode && typeof info.sourceNode === 'object') {
      row.sourceNode = info.sourceNode;
    }
    out.push(row);
  }
  for (const dupName of ambiguous) {
    out.push({ name: dupName, parentId: null });
    out.push({ name: dupName, parentId: null });
  }
  return out;
}

function decomposeDeclaredAppendages(bones, byName) {
  const set = new Set(bones);
  const childrenByParent = new Map();
  const roots = [];
  const sorted = [...set].sort(compareStr);
  for (let i = 0; i < sorted.length; i += 1) {
    const name = sorted[i];
    const parentId = byName.get(name)?.parentId ?? null;
    if (parentId !== null && set.has(parentId)) {
      let kids = childrenByParent.get(parentId);
      if (!kids) {
        kids = [];
        childrenByParent.set(parentId, kids);
      }
      kids.push(name);
    } else {
      roots.push(name);
    }
  }
  const visited = new Set();
  const paths = [];
  const walk = (start) => {
    if (visited.has(start)) return;
    const path = [];
    let cur = start;
    while (cur !== null && !visited.has(cur)) {
      visited.add(cur);
      path.push(cur);
      const kids = childrenByParent.get(cur);
      if (!kids || kids.length === 0) break;
      cur = kids[0];
      for (let i = 1; i < kids.length; i += 1) walk(kids[i]);
    }
    if (path.length > 0) paths.push(Object.freeze(path));
  };
  for (let i = 0; i < roots.length; i += 1) walk(roots[i]);
  for (let i = 0; i < sorted.length; i += 1) {
    if (!visited.has(sorted[i])) walk(sorted[i]);
  }
  paths.sort((a, b) => compareStr(a[0], b[0]));
  return Object.freeze(paths);
}

function chainsOverlap(a, b, byName) {
  const bSet = new Set(b);
  const bRefs = new Set();
  for (const name of b) {
    const ref = byName.get(name)?.sourceNode;
    if (ref && typeof ref === 'object') bRefs.add(ref);
  }
  for (const name of a) {
    if (bSet.has(name)) return name;
    const ref = byName.get(name)?.sourceNode;
    if (ref && typeof ref === 'object' && bRefs.has(ref)) return name;
  }
  return null;
}

function readOptionalTokenArray(raw, invalidReason) {
  if (raw === undefined || raw === null) return { ok: true, value: EMPTY_ARRAY, provided: false };
  if (!Array.isArray(raw) && !(raw instanceof Set)) return reject(invalidReason);
  const out = [];
  const seen = new Set();
  for (const item of raw) {
    if (!isNonEmptyTrimmed(item) || DANGEROUS_KEYS.has(item)) return reject(invalidReason);
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  out.sort(compareStr);
  return { ok: true, value: Object.freeze(out), provided: true };
}

function readOptionalOccupied(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: EMPTY_OBJECT };
  const out = {};
  if (Array.isArray(raw) || raw instanceof Set) {
    for (const item of raw) {
      if (!isNonEmptyTrimmed(item) || DANGEROUS_KEYS.has(item)) return reject('invalid_occupied_hands');
      out[item] = true;
    }
    return { ok: true, value: Object.freeze(out) };
  }
  if (!isPlainRecord(raw)) return reject('invalid_occupied_hands');
  for (const key of Object.keys(raw).sort(compareStr)) {
    if (DANGEROUS_KEYS.has(key)) return reject('dangerous_property');
    const v = raw[key];
    if (typeof v !== 'boolean' && !isNonEmptyTrimmed(v)) return reject('invalid_occupied_hands');
    out[key] = v;
  }
  return { ok: true, value: Object.freeze(out) };
}

function compileDefinition(raw, index) {
  if (!isPlainRecord(raw)) throw compileErr(index, '<root>', 'definition must be a plain object');
  const idDesc = Object.getOwnPropertyDescriptor(raw, 'id');
  const rawId = idDesc && hasOwn(idDesc, 'value') ? idDesc.value : undefined;
  if (!isNonEmptyTrimmed(rawId)) throw compileErr(index, 'id', 'must be a non-empty trimmed string');
  const id = rawId;
  const rec = readPlainFields(raw, DEF_ALLOWED_KEYS, id, '<root>');

  let entryId = null;
  if (rec.entryId !== undefined) {
    if (!isNonEmptyTrimmed(rec.entryId)) throw compileErr(id, 'entryId', 'must be a non-empty trimmed string');
    entryId = rec.entryId;
  }
  let familyId = null;
  if (rec.familyId !== undefined) {
    if (!isNonEmptyTrimmed(rec.familyId)) throw compileErr(id, 'familyId', 'must be a non-empty trimmed string');
    familyId = rec.familyId;
  }
  let archetype = null;
  let locomotor = null;
  if (rec.archetype !== undefined) {
    if (!isKnownArchetype(rec.archetype)) {
      throw compileErr(id, 'archetype', `unknown archetype ${rec.archetype}`, RangeError);
    }
    archetype = rec.archetype;
    locomotor = toLocomotor(rec.archetype);
  }
  let priority = 0;
  if (rec.priority !== undefined) {
    if (typeof rec.priority !== 'number' || !Number.isSafeInteger(rec.priority)) {
      throw compileErr(id, 'priority', 'must be a safe integer', RangeError);
    }
    priority = rec.priority === 0 ? 0 : rec.priority;
  }

  let match = null;
  let matchCount = 0;
  if (rec.match !== undefined) {
    const m = readPlainFields(rec.match, MATCH_ALLOWED_KEYS, id, 'match');
    const ranks = readNullableStringList(m.rank, m.ranks, id, 'match.ranks', 'rank');
    const forms = readNullableStringList(m.form, m.forms, id, 'match.forms', 'form');
    const specialties = readNullableStringList(m.specialty, m.specialties, id, 'match.specialties', 'specialty');
    const regionals = readNullableStringList(m.regional, m.regionals, id, 'match.regionals', 'regional');
    const tags = m.tags === undefined ? null : readUniqueStrings(m.tags, id, 'match.tags', { allowEmpty: false });
    if (ranks) matchCount += 1;
    if (forms) matchCount += 1;
    if (specialties) matchCount += 1;
    if (regionals) matchCount += 1;
    if (tags) matchCount += tags.length;
    if (matchCount > 0) match = Object.freeze({ ranks, forms, specialties, regionals, tags });
  }

  const actions = [];
  if (rec.actions !== undefined) {
    if (!isDensePlainArray(rec.actions)) throw compileErr(id, 'actions', 'must be a plain array');
    const seenIds = new Set();
    const seenAliases = new Set();
    for (let i = 0; i < rec.actions.length; i += 1) {
      const act = readActionDef(rec.actions[i], id, i);
      if (seenIds.has(act.id) || seenAliases.has(act.id)) {
        throw compileErr(id, `actions[${i}].id`, `duplicate action id ${act.id}`, RangeError);
      }
      seenIds.add(act.id);
      for (const alias of act.aliases) {
        if (seenIds.has(alias) || seenAliases.has(alias)) {
          throw compileErr(id, `actions[${i}].aliases`, `duplicate alias ${alias}`, RangeError);
        }
        seenAliases.add(alias);
      }
      actions.push(act);
    }
  }

  const sharedActions =
    rec.sharedActions === undefined
      ? EMPTY_ARRAY
      : readUniqueStrings(rec.sharedActions, id, 'sharedActions', { pattern: ACTION_ID_PATTERN });
  for (const key of sharedActions) {
    if (!hasOwn(actionNames, key)) {
      throw compileErr(id, 'sharedActions', `unknown standard action ${key}`, RangeError);
    }
  }

  const requiredSockets =
    rec.requiredSockets === undefined ? EMPTY_ARRAY : readUniqueStrings(rec.requiredSockets, id, 'requiredSockets');

  const sockets = [];
  if (rec.sockets !== undefined) {
    if (!isDensePlainArray(rec.sockets)) throw compileErr(id, 'sockets', 'must be a plain array');
    const seen = new Set();
    for (let i = 0; i < rec.sockets.length; i += 1) {
      const sock = readSocketDef(rec.sockets[i], id, i);
      if (seen.has(sock.socketId)) {
        throw compileErr(id, `sockets[${i}].socketId`, `duplicate socketId ${sock.socketId}`, RangeError);
      }
      seen.add(sock.socketId);
      sockets.push(sock);
    }
  }

  const motionFit = rec.motionFit === undefined ? null : readMotionFitDef(rec.motionFit, id);

  let wearable = null;
  if (rec.wearable !== undefined) {
    const w = readPlainFields(rec.wearable, WEARABLE_DEF_KEYS, id, 'wearable');
    wearable = Object.freeze({
      requiredBones:
        w.requiredBones === undefined ? EMPTY_ARRAY : readUniqueStrings(w.requiredBones, id, 'wearable.requiredBones'),
      requiredSockets:
        w.requiredSockets === undefined
          ? EMPTY_ARRAY
          : readUniqueStrings(w.requiredSockets, id, 'wearable.requiredSockets'),
      allowedSlots:
        w.allowedSlots === undefined ? null : readUniqueStrings(w.allowedSlots, id, 'wearable.allowedSlots'),
    });
  }

  const chains = rec.chains === undefined ? null : readChainsDef(rec.chains, id, 'chains');
  const axes = rec.axes === undefined ? null : readAxesDef(rec.axes, id, 'axes');
  const limits = rec.limits === undefined ? null : readLimitsMapDef(rec.limits, id, 'limits');
  const jointLimits = rec.jointLimits === undefined ? null : readLimitsMapDef(rec.jointLimits, id, 'jointLimits');
  const equipmentSlots =
    rec.equipmentSlots === undefined ? null : readEquipmentSlotsDef(rec.equipmentSlots, id, 'equipmentSlots');
  const anchorAliases =
    rec.anchorAliases === undefined ? null : readAnchorAliasesDef(rec.anchorAliases, id, 'anchorAliases');
  const capabilities =
    rec.capabilities === undefined ? null : readCapabilitiesDef(rec.capabilities, id, 'capabilities');
  const overrides = rec.overrides === undefined ? null : readOverridesDef(rec.overrides, id, 'overrides');
  const lodRequirements =
    rec.lodRequirements === undefined ? null : readLodRequirementsDef(rec.lodRequirements, id, 'lodRequirements');

  // Reject untested cross-archetype overrides at compile time.
  const allowsTarget = (targetLoco) =>
    locomotor === targetLoco ||
    (overrides?.archetype?.verified === true &&
      overrides.archetype.from === locomotor &&
      overrides.archetype.to === targetLoco);
  if (locomotor !== null) {
    if (capabilities?.handAction && !allowsTarget('biped')) {
      throw compileErr(id, 'capabilities.handAction', 'untested cross-archetype override: handAction requires biped', RangeError);
    }
    if (capabilities?.shield === true && !allowsTarget('biped')) {
      throw compileErr(id, 'capabilities.shield', 'untested cross-archetype override: shield requires biped', RangeError);
    }
    if (capabilities?.hearing && !allowsTarget('quadruped')) {
      throw compileErr(id, 'capabilities.hearing', 'untested cross-archetype override: hearing requires quadruped', RangeError);
    }
    if (equipmentSlots) {
      for (const slotKey of Object.keys(equipmentSlots)) {
        if (BIPED_ONLY_SLOTS.has(slotKey) && !allowsTarget('biped')) {
          throw compileErr(
            id,
            `equipmentSlots.${slotKey}`,
            `untested cross-archetype override: ${slotKey} requires biped`,
            RangeError
          );
        }
      }
    }
    for (let i = 0; i < actions.length; i += 1) {
      const act = actions[i];
      if (act.variant && HAND_VARIANTS.has(act.variant) && !allowsTarget('biped')) {
        throw compileErr(
          id,
          `actions[${i}].variant`,
          `untested cross-archetype override: ${act.variant} requires biped`,
          RangeError
        );
      }
      if (act.variant === 'alert' && !allowsTarget('quadruped')) {
        throw compileErr(
          id,
          `actions[${i}].variant`,
          'untested cross-archetype override: alert requires quadruped',
          RangeError
        );
      }
    }
  }

  const specificity = (entryId ? 100 : 0) + (familyId ? 20 : 0) + matchCount * 5 + (archetype ? 2 : 0);
  const selectorKey = JSON.stringify({ entryId, familyId, archetype, match, priority });

  return Object.freeze({
    id,
    entryId,
    familyId,
    archetype,
    locomotor,
    priority,
    match,
    specificity,
    selectorKey,
    actions: Object.freeze(actions),
    sharedActions,
    requiredSockets,
    sockets: Object.freeze(sockets),
    motionFit,
    wearable,
    chains,
    axes,
    limits,
    jointLimits,
    equipmentSlots,
    anchorAliases,
    capabilities,
    overrides,
    lodRequirements,
  });
}

function matchesDef(def, ctx) {
  if (def.entryId !== null && def.entryId !== ctx.entryId) return false;
  if (def.familyId !== null && def.familyId !== ctx.familyId) return false;
  if (def.archetype !== null) {
    const matchesRaw = ctx.rawArchetype === def.archetype || ctx.rigArchetype === def.archetype;
    const matchesLoco = ctx.locomotor !== null && ctx.locomotor === def.locomotor;
    if (!matchesRaw && !matchesLoco) return false;
  }
  if (def.match !== null) {
    const { ranks, forms, specialties, regionals, tags } = def.match;
    if (ranks && !ranks.includes(ctx.rank)) return false;
    if (forms && !forms.includes(ctx.form)) return false;
    if (specialties && !specialties.includes(ctx.specialty)) return false;
    if (regionals && !regionals.includes(ctx.regional)) return false;
    if (tags && !tags.every((t) => ctx.tags.has(t))) return false;
  }
  return true;
}

/**
 * Compiles a pure-data array of body binding definitions into a deterministic,
 * stateless resolver `{ resolve }`.
 *
 * `resolve({ entry, variant, nodes })` returns frozen
 * `{ actions, motionFit, wearable, gaps }`, or frozen `{ ok: false, reason }`
 * on malformed runtime input.
 *
 * @param {ReadonlyArray<object>} [definitions=[]]
 * @returns {Readonly<{ resolve: (input: object) => object }>}
 */
export function compileBodyBindings(definitions = []) {
  if (!isDensePlainArray(definitions)) {
    throw new TypeError('compileBodyBindings: definitions must be a plain array');
  }
  const compiled = [];
  const seenDefIds = new Set();
  const seenActionBySelector = new Map();
  for (let i = 0; i < definitions.length; i += 1) {
    const def = compileDefinition(definitions[i], i);
    if (seenDefIds.has(def.id)) {
      throw compileErr(def.id, 'id', 'duplicate definition id', RangeError);
    }
    seenDefIds.add(def.id);
    for (const act of def.actions) {
      const k = `${def.selectorKey}\0${act.id}`;
      const prior = seenActionBySelector.get(k);
      if (prior && JSON.stringify(prior.act) !== JSON.stringify(act)) {
        throw compileErr(def.id, `actions.${act.id}`, `conflicts with ${prior.defId}`, RangeError);
      }
      seenActionBySelector.set(k, { defId: def.id, act });
    }
    compiled.push(def);
  }
  compiled.sort(
    (a, b) => b.specificity - a.specificity || b.priority - a.priority || compareStr(a.id, b.id)
  );

  function resolve(input) {
    const fields = readRuntimePlainFields(input, RESOLVE_ALLOWED_KEYS, 'invalid_resolve_input');
    if (fields.ok === false) return fields;
    const {
      entry,
      variant: rawVariant,
      nodes,
      lodStep,
      lodLevel,
      descriptor: rawDescriptor,
      limits: rawRuntimeLimits,
      jointLimits: rawRuntimeJointLimits,
      implementations: rawImpls,
      legacyWrappers: rawLegacyWrappers,
      equipment: rawEquipment,
      authorizedSkills: rawAuthSkills,
      brokenParts: rawBrokenParts,
      occupiedHands: rawOccupiedHands,
    } = fields;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return reject('invalid_entry');

    let variant = null;
    if (rawVariant !== undefined && rawVariant !== null) {
      const vFields = readRuntimePlainFields(rawVariant, VARIANT_ALLOWED_KEYS, 'invalid_variant');
      if (vFields.ok === false) return reject('invalid_variant');
      for (const k of ['familyId', 'rank', 'specialty', 'form', 'regional', 'archetype']) {
        const val = vFields[k];
        if (val !== undefined && val !== null && !isNonEmptyTrimmed(val)) {
          return reject('invalid_variant');
        }
      }
      if (vFields.tags !== undefined && (!isDensePlainArray(vFields.tags) || !vFields.tags.every(isNonEmptyTrimmed))) {
        return reject('invalid_variant');
      }
      variant = vFields;
    }

    if (lodStep !== undefined && lodStep !== null && (!Number.isInteger(lodStep) || lodStep < 1 || lodStep > 8)) {
      return reject('invalid_lod_step');
    }
    if (lodLevel !== undefined && lodLevel !== null && lodLevel !== 0 && lodLevel !== 1) {
      return reject('invalid_lod_level');
    }
    const implParsed = readOptionalTokenArray(rawImpls, 'invalid_implementations');
    if (implParsed.ok === false) return implParsed;
    const equipParsed = readOptionalTokenArray(rawEquipment, 'invalid_equipment');
    if (equipParsed.ok === false) return equipParsed;
    const authParsed = readOptionalTokenArray(rawAuthSkills, 'invalid_authorized_skills');
    if (authParsed.ok === false) return authParsed;
    const brokenParsed = readOptionalTokenArray(rawBrokenParts, 'invalid_broken_parts');
    if (brokenParsed.ok === false) return brokenParsed;
    const occParsed = readOptionalOccupied(rawOccupiedHands);
    if (occParsed.ok === false) return occParsed;
    let legacyWrappers = null;
    if (rawLegacyWrappers !== undefined && rawLegacyWrappers !== null) {
      if (!isPlainRecord(rawLegacyWrappers)) return reject('invalid_legacy_wrappers');
      for (const k of DANGEROUS_KEYS) {
        if (hasOwn(rawLegacyWrappers, k)) return reject('dangerous_property');
      }
      legacyWrappers = Object.freeze({ ...rawLegacyWrappers });
    }

    const gaps = [];
    const nodeIndex = indexNodes(nodes, gaps);
    if (nodeIndex.ok === false) return nodeIndex;
    const { hasNodes, byName, ambiguous, emptyBones, liveSockets, hasPivotLocal, hasAnyGeometry } = nodeIndex;
    const jointRecord = hasNodes ? buildJointRecord(byName) : null;

    const entryId = isNonEmptyTrimmed(entry.id) ? entry.id : null;
    if (entryId === null) {
      gaps.push({ scope: 'entry', target: null, reason: 'missing_entry_id', detail: 'entry.id is required' });
    }
    if (entry.buildVisual !== undefined && typeof entry.buildVisual !== 'function') {
      gaps.push({
        scope: 'entry',
        target: entryId,
        reason: 'invalid_build_visual',
        detail: 'entry.buildVisual must be a function',
      });
    } else if (
      typeof entry.buildVisual !== 'function' &&
      entry.rigSchema !== 'voxel_v3_wearable' &&
      (entry.creatureFamily != null || entry.baseClass != null || entry.category != null)
    ) {
      gaps.push({
        scope: 'entry',
        target: entryId,
        reason: 'missing_build_visual',
        detail: 'entry lacks buildVisual factory',
      });
    }
    if (entry.createInstance !== undefined && typeof entry.createInstance !== 'function') {
      gaps.push({
        scope: 'entry',
        target: entryId,
        reason: 'invalid_create_instance',
        detail: 'entry.createInstance must be a function',
      });
    } else if (
      typeof entry.createInstance !== 'function' &&
      (typeof entry.buildVisual === 'function' || entry.creatureFamily != null || entry.baseClass != null)
    ) {
      gaps.push({
        scope: 'entry',
        target: entryId,
        reason: 'missing_create_instance',
        detail: 'entry lacks createInstance; use buildVisual only and skip bulk pack load',
      });
    }

    const familyId = variant?.familyId ?? (isNonEmptyTrimmed(entry.creatureFamily?.id) ? entry.creatureFamily.id : null);
    const rawArchetype =
      entry.motionProfile?.archetype ?? entry.creatureMeta?.rigCategory ?? variant?.archetype ?? null;
    const locomotor = toLocomotor(rawArchetype);
    const rigArchetype = toRigArchetype(rawArchetype);
    const isCreatureLike = Boolean(
      entry.creatureFamily != null ||
        entry.motionProfile != null ||
        entry.creatureMeta != null ||
        entry.category === 'creature' ||
        entry.category === 'pet' ||
        entry.category === 'monster'
    );
    if (rawArchetype !== null && locomotor === null) {
      gaps.push({
        scope: 'skeleton',
        target: entryId,
        reason: 'unsupported_archetype',
        detail: `unknown archetype ${String(rawArchetype)}`,
      });
    } else if (rawArchetype === null && isCreatureLike) {
      gaps.push({
        scope: 'skeleton',
        target: entryId,
        reason: 'missing_archetype',
        detail: 'creature entry lacks motionProfile.archetype or creatureMeta.rigCategory',
      });
    }

    const tagSet = new Set();
    if (Array.isArray(entry.tags)) {
      for (const t of entry.tags) if (isNonEmptyTrimmed(t)) tagSet.add(t);
    }
    if (variant?.tags) {
      for (const t of variant.tags) tagSet.add(t);
    }

    const matchCtx = {
      entryId,
      familyId,
      rawArchetype,
      rigArchetype,
      locomotor,
      rank: variant?.rank ?? null,
      form: variant?.form ?? null,
      specialty: variant?.specialty ?? null,
      regional: variant?.regional ?? null,
      tags: tagSet,
    };
    const matched = compiled.filter((def) => matchesDef(def, matchCtx));

    // Merge declarative semantics (highest specificity/priority matched def wins).
    let resolvedAxes = DEFAULT_AXES;
    for (const def of matched) {
      if (def.axes) {
        resolvedAxes = def.axes;
        break;
      }
    }
    const defCapabilities = {
      hearing: null,
      handAction: null,
      shield: null,
      weaponClasses: null,
      orientedTorso: null,
      independentEars: null,
      implementations: new Set(),
    };
    const mergedChains = new Map();
    const mergedSlots = new Map();
    const mergedAnchorAliases = {};
    const mergedLodReq = new Map();
    const verifiedCrossOverrides = [];
    for (const def of matched) {
      if (def.overrides?.archetype?.verified === true) verifiedCrossOverrides.push(def.overrides.archetype);
      const cap = def.capabilities;
      if (cap) {
        if (defCapabilities.hearing === null && cap.hearing !== null) defCapabilities.hearing = cap.hearing;
        if (defCapabilities.handAction === null && cap.handAction !== null) defCapabilities.handAction = cap.handAction;
        if (defCapabilities.shield === null && cap.shield !== null) defCapabilities.shield = cap.shield;
        if (defCapabilities.weaponClasses === null && cap.weaponClasses !== null) {
          defCapabilities.weaponClasses = cap.weaponClasses;
        }
        if (defCapabilities.orientedTorso === null && cap.orientedTorso !== null) {
          defCapabilities.orientedTorso = cap.orientedTorso;
        }
        if (defCapabilities.independentEars === null && cap.independentEars !== null) {
          defCapabilities.independentEars = cap.independentEars;
        }
        if (cap.implementations) {
          for (const impl of cap.implementations) defCapabilities.implementations.add(impl);
        }
      }
      if (def.chains) {
        for (const [ck, bones] of Object.entries(def.chains)) {
          if (!mergedChains.has(ck)) mergedChains.set(ck, { bones, defId: def.id });
        }
      }
      if (def.equipmentSlots) {
        for (const [sk, slotDef] of Object.entries(def.equipmentSlots)) {
          if (!mergedSlots.has(sk)) mergedSlots.set(sk, slotDef);
        }
      }
      if (def.anchorAliases) {
        for (const [from, to] of Object.entries(def.anchorAliases)) {
          if (!hasOwn(mergedAnchorAliases, from)) mergedAnchorAliases[from] = to;
        }
      }
      if (def.lodRequirements) {
        for (const [lk, feats] of Object.entries(def.lodRequirements)) {
          if (!mergedLodReq.has(lk)) mergedLodReq.set(lk, new Set());
          const set = mergedLodReq.get(lk);
          for (const f of feats) set.add(f);
        }
      }
    }

    const hasVerifiedOverrideTo = (targetLoco) =>
      locomotor === targetLoco ||
      verifiedCrossOverrides.some((ov) => ov.from === locomotor && ov.to === targetLoco);

    // Indexed skeleton, parent-chain cycle detection, and limits/jointLimits compatibility.
    const verifiedChains = Object.create(null);
    const rejectedChains = new Map();
    const brokenChains = new Set();
    const duplicateBilateral = new Set();
    let appendageChains = EMPTY_ARRAY;
    let skeleton = null;
    let boundJointsMap = null;
    if (hasNodes) {
      const names = [...byName.keys()];
      const indexByName = Object.create(null);
      for (let i = 0; i < names.length; i += 1) indexByName[names[i]] = i;

      let mainName = null;
      if (rigArchetype !== 'wagon') {
        const rootChildren = names.filter((n) => byName.get(n).parentId === 'root' && !byName.get(n).empty);
        mainName =
          rootChildren.find((n) => byName.get(n).mainHint) ??
          rootChildren.find((n) => /^(body|pelvis|torso|spine|chest|segment)(_|$)/.test(n)) ??
          rootChildren[0] ??
          names.find((n) => byName.get(n).mainHint && !byName.get(n).empty) ??
          names.find((n) => /^(body|pelvis|torso|spine|chest|segment)(_|$)/.test(n) && !byName.get(n).empty) ??
          null;
      }

      const canonicalLimits = new Map();
      const legacyJointLimits = new Map();
      for (const def of matched) {
        collectRuntimeLimitMap(def.limits, canonicalLimits, `binding:${def.id}.limits`, gaps);
        collectRuntimeLimitMap(def.jointLimits, legacyJointLimits, `binding:${def.id}.jointLimits`, gaps);
      }
      collectRuntimeLimitMap(entry.limits, canonicalLimits, 'entry.limits', gaps);
      collectRuntimeLimitMap(entry.motionProfile?.limits, canonicalLimits, 'entry.motionProfile.limits', gaps);
      collectRuntimeLimitMap(rawRuntimeLimits, canonicalLimits, 'input.limits', gaps);
      collectRuntimeLimitMap(entry.jointLimits, legacyJointLimits, 'entry.jointLimits', gaps);
      collectRuntimeLimitMap(entry.motionProfile?.jointLimits, legacyJointLimits, 'entry.motionProfile.jointLimits', gaps);
      collectRuntimeLimitMap(entry.creatureMeta?.jointLimits, legacyJointLimits, 'entry.creatureMeta.jointLimits', gaps);
      collectRuntimeLimitMap(rawRuntimeJointLimits, legacyJointLimits, 'input.jointLimits', gaps);

      const jointLimitsCompat = [];
      const limitsObj = {};
      const cyclicNodes = new Set();
      const jointRows = [];
      const jointsMap = {};

      for (let i = 0; i < names.length; i += 1) {
        const name = names[i];
        const info = byName.get(name);
        const isMain = name === mainName;
        const parentChain = [];
        const visited = new Set([name]);
        let cur = info.parentId;
        let hasCycle = false;
        while (cur !== null && byName.has(cur)) {
          if (visited.has(cur)) {
            hasCycle = true;
            break;
          }
          visited.add(cur);
          parentChain.push(cur);
          cur = byName.get(cur).parentId;
        }
        if (hasCycle) {
          cyclicNodes.add(name);
          gaps.push({
            scope: 'skeleton',
            target: name,
            reason: 'parent_cycle',
            detail: `cyclic parent link detected on ${name}`,
          });
        }
        parentChain.reverse();

        let effective = resolveJointLimits(name, isMain);
        let limitSource = 'default';
        let hasCanonical = false;
        if (info.rawLimits) {
          const parsedNode = tryResolveLimit(name, isMain, info.rawLimits, gaps);
          if (parsedNode) {
            effective = parsedNode;
            limitSource = 'node';
            hasCanonical = true;
          }
        }
        const canonList = canonicalLimits.get(name);
        if (canonList) {
          for (const item of canonList) {
            const parsed = tryResolveLimit(name, isMain, item.raw, gaps);
            if (!parsed) continue;
            if (!hasCanonical) {
              effective = parsed;
              limitSource = 'binding';
              hasCanonical = true;
            } else if (!limitsEqual(effective, parsed)) {
              const tight = intersectLimits(effective, parsed);
              if (!limitsEqual(tight, parsed)) {
                gaps.push({
                  scope: 'limits',
                  target: name,
                  reason: 'conflicting_joint_limits',
                  detail: `${item.source} conflicts with tighter canonical limit on ${name}; keeping intersection`,
                });
              }
              effective = tight;
              limitSource = 'clamped_conflict';
            }
          }
        }
        const legacyList = legacyJointLimits.get(name);
        if (legacyList) {
          for (const item of legacyList) {
            const parsed = tryResolveLimit(name, isMain, item.raw, gaps);
            if (!parsed) continue;
            gaps.push({
              scope: 'limits',
              target: name,
              reason: 'legacy_joint_limits_alias',
              detail: `${item.source} uses deprecated jointLimits; migrate to limits`,
            });
            if (!hasCanonical) {
              effective = parsed;
              limitSource = 'jointLimits_compat';
              hasCanonical = true;
              jointLimitsCompat.push(Object.freeze({ joint: name, source: item.source, status: 'adopted' }));
            } else if (!limitsEqual(effective, parsed)) {
              // Never silently relax when limits and jointLimits conflict.
              effective = intersectLimits(effective, parsed);
              limitSource = 'clamped_conflict';
              gaps.push({
                scope: 'limits',
                target: name,
                reason: 'conflicting_joint_limits',
                detail: `${item.source} conflicts with canonical limits on ${name}; keeping tighter intersection`,
              });
              jointLimitsCompat.push(Object.freeze({ joint: name, source: item.source, status: 'clamped_conflict' }));
            } else {
              jointLimitsCompat.push(Object.freeze({ joint: name, source: item.source, status: 'matched' }));
            }
          }
        }
        limitsObj[name] = effective;

        const role = name.split('_')[0];
        const row = Object.freeze({
          index: i,
          name,
          parentId: info.parentId,
          parentIndex: info.parentId !== null && hasOwn(indexByName, info.parentId) ? indexByName[info.parentId] : -1,
          parentChain: Object.freeze(parentChain),
          side: info.side,
          role,
          lower: name.endsWith('_lower'),
          main: isMain,
          empty: info.empty,
          axes: resolvedAxes,
          limits: effective,
          limitSource,
          pivotLocal: info.pivotLocal ? Object.freeze({ ...info.pivotLocal }) : null,
        });
        jointRows.push(row);
        jointsMap[name] = row;
      }

      // Report legacy jointLimits declared for bones not present in the rig.
      for (const [jName, list] of legacyJointLimits.entries()) {
        if (hasOwn(indexByName, jName)) continue;
        for (const item of list) {
          gaps.push({
            scope: 'limits',
            target: jName,
            reason: 'legacy_joint_limits_alias',
            detail: `${item.source} uses deprecated jointLimits on missing bone ${jName}`,
          });
          jointLimitsCompat.push(Object.freeze({ joint: jName, source: item.source, status: 'missing_bone' }));
        }
      }

      // Validate explicit declarative chains first.
      const appJointInput = buildAppendageJointInput(byName, ambiguous);
      for (const [chainName, spec] of mergedChains.entries()) {
        const bones = spec.bones;
        if (chainName === 'appendages') {
          const candidateChains = decomposeDeclaredAppendages(bones, byName);
          const proof = resolveAppendages({
            joints: appJointInput,
            chains: { appendages: [...bones] },
            appendageChains: candidateChains,
          });
          if (proof.ok) {
            appendageChains = proof.chains;
            verifiedChains.appendages = Object.freeze([...bones]);
          } else {
            const failReason = proof.reason === 'missing_joint' ? 'missing_chain' : proof.reason;
            rejectedChains.set('appendages', failReason);
            if (APPENDAGE_BROKEN_REASONS.has(proof.reason) && proof.reason !== 'empty_bone') {
              brokenChains.add('appendages');
            }
            if (proof.gaps.length > 0) {
              for (let gi = 0; gi < proof.gaps.length; gi += 1) {
                const g = proof.gaps[gi];
                gaps.push({
                  scope: 'chain',
                  target: 'appendages',
                  reason: g.reason === 'missing_joint' ? 'missing_chain' : g.reason,
                  detail: g.detail,
                });
              }
            } else {
              gaps.push({
                scope: 'chain',
                target: 'appendages',
                reason: failReason,
                detail: `appendages failed validation (${failReason})`,
              });
            }
          }
          continue;
        }
        let failReason = null;
        let failDetail = '';
        for (let i = 0; i < bones.length; i += 1) {
          const bone = bones[i];
          if (ambiguous.has(bone)) {
            failReason = 'duplicate_node';
            failDetail = `${bone} is duplicated`;
            break;
          }
          const info = byName.get(bone);
          if (!info) {
            failReason = 'missing_chain';
            failDetail = `missing bone ${bone}`;
            break;
          }
          if (info.empty) {
            failReason = 'empty_bone';
            failDetail = `bone ${bone} is empty`;
            break;
          }
          if (cyclicNodes.has(bone)) {
            failReason = 'broken_chain';
            failDetail = `bone ${bone} has cyclic parent`;
            break;
          }
          if (i > 0 && !PAIR_CHAINS.has(chainName) && info.parentId !== bones[i - 1]) {
            failReason = 'broken_chain';
            failDetail = `${bone} parent is ${String(info.parentId)}, expected ${bones[i - 1]}`;
            break;
          }
          if (LEFT_CHAINS.has(chainName) && info.side === 1) {
            failReason = 'side_mismatch';
            failDetail = `right-side bone ${bone} assigned to ${chainName}`;
            break;
          }
          if (RIGHT_CHAINS.has(chainName) && info.side === -1) {
            failReason = 'side_mismatch';
            failDetail = `left-side bone ${bone} assigned to ${chainName}`;
            break;
          }
        }
        if (failReason) {
          rejectedChains.set(chainName, failReason);
          if (failReason === 'broken_chain') brokenChains.add(chainName);
          gaps.push({ scope: 'chain', target: chainName, reason: failReason, detail: failDetail });
        } else {
          verifiedChains[chainName] = Object.freeze([...bones]);
        }
      }

      // Standard contiguous chain indexing for non-declared semantic chains.
      const isUsable = (n) => Boolean(byName.has(n) && !byName.get(n).empty && !cyclicNodes.has(n));
      const setInferred = (chainName, bones) => {
        if (mergedChains.has(chainName) || rejectedChains.has(chainName)) return;
        if (bones.length > 0) verifiedChains[chainName] = Object.freeze(bones);
      };
      if (isUsable('head')) setInferred('head', ['head']);
      const neckNames = names.filter((n) => n === 'neck' || /^neck_/.test(n));
      setInferred('neck', buildContiguousFromNames(neckNames, byName));
      if (isUsable('jaw')) setInferred('jaw', ['jaw']);
      else if (isUsable('beak_lower')) setInferred('jaw', ['beak_lower']);
      const torsoNames = names.filter((n) => /^(pelvis|torso|chest|body)(_|$)/.test(n));
      setInferred('torso', buildContiguousFromNames(torsoNames, byName));
      const spineNames = names.filter((n) => /^(spine|segment)(_|$)/.test(n));
      setInferred('spine', buildContiguousFromNames(spineNames, byName));
      const tailNames = names.filter((n) => n === 'tail' || /^(tail|segment)_/.test(n));
      setInferred('tail', buildContiguousFromNames(tailNames, byName));
      const coreNames = names.filter((n) => /^core(_|$)/.test(n));
      setInferred('core', buildContiguousFromNames(coreNames, byName));
      const shellNames = names.filter((n) => /^(shell|carapace|mantle)(_|$)/.test(n));
      setInferred('shell', buildContiguousFromNames(shellNames, byName));
      if (!mergedChains.has('appendages') && !rejectedChains.has('appendages')) {
        const inferredApp = resolveAppendages({ joints: appJointInput });
        for (let gi = 0; gi < inferredApp.gaps.length; gi += 1) gaps.push(inferredApp.gaps[gi]);
        if (inferredApp.chains.length > 0) {
          appendageChains = inferredApp.chains;
          verifiedChains.appendages = inferredApp.bones;
        } else if (APPENDAGE_BROKEN_REASONS.has(inferredApp.reason)) {
          rejectedChains.set('appendages', inferredApp.reason);
          if (inferredApp.reason !== 'empty_bone') brokenChains.add('appendages');
        }
      }

      for (const side of ['L', 'R']) {
        const earKey = `ear_${side}`;
        if (!mergedChains.has(earKey)) {
          const earNames = names.filter((n) => n === earKey || n.startsWith(`${earKey}_`));
          setInferred(earKey, buildContiguousFromNames(earNames, byName));
        }
        const wingKey = `wing_${side}`;
        if (!mergedChains.has(wingKey)) {
          const wingNames = names.filter((n) => n === wingKey || n.startsWith(`${wingKey}_`));
          setInferred(wingKey, buildContiguousFromNames(wingNames, byName));
        }
        const armKey = `arm_${side}`;
        if (!mergedChains.has(armKey)) {
          const upper = `arm_${side}_upper`;
          const lower = `arm_${side}_lower`;
          if (byName.has(upper) && byName.has(lower)) {
            if (!isUsable(upper) || !isUsable(lower)) {
              rejectedChains.set(armKey, 'empty_bone');
            } else if (byName.get(lower).parentId !== upper) {
              brokenChains.add(armKey);
              rejectedChains.set(armKey, 'broken_chain');
            } else {
              const armBones = [upper, lower];
              const hand = `hand_${side}`;
              const altHand = `arm_${side}_hand`;
              if (isUsable(hand) && byName.get(hand).parentId === lower) armBones.push(hand);
              else if (isUsable(altHand) && byName.get(altHand).parentId === lower) armBones.push(altHand);
              verifiedChains[armKey] = Object.freeze(armBones);
            }
          }
        }
      }

      const legSlots = ['L', 'R', 'FL', 'FR', 'BL', 'BR'];
      const validLegs = [];
      for (const tag of legSlots) {
        const legKey = `leg_${tag}`;
        if (!mergedChains.has(legKey)) {
          const upper = `leg_${tag}_upper`;
          const lower = `leg_${tag}_lower`;
          if (isUsable(upper) && isUsable(lower) && byName.get(lower).parentId === upper) {
            const chain = [upper, lower];
            for (const endPrefix of ['paw', 'hoof', 'foot']) {
              const end = `${endPrefix}_${tag}`;
              if (isUsable(end) && byName.get(end).parentId === lower) {
                chain.push(end);
                break;
              }
            }
            verifiedChains[legKey] = Object.freeze(chain);
          }
        }
        if (hasOwn(verifiedChains, legKey)) validLegs.push(legKey);
      }
      if (!mergedChains.has('legs')) {
        if (validLegs.length >= 2) {
          verifiedChains.legs = Object.freeze(validLegs.flatMap((k) => verifiedChains[k]));
        } else {
          const rawLegs = names.filter((n) => /^leg_/.test(n) && isUsable(n));
          if (rawLegs.length >= 2) verifiedChains.legs = Object.freeze(rawLegs.sort(compareStr));
        }
      }
      if (!mergedChains.has('hind_legs')) {
        if (hasOwn(verifiedChains, 'leg_BL') && hasOwn(verifiedChains, 'leg_BR')) {
          verifiedChains.hind_legs = Object.freeze([...verifiedChains.leg_BL, ...verifiedChains.leg_BR]);
        } else if (hasOwn(verifiedChains, 'leg_L') && hasOwn(verifiedChains, 'leg_R')) {
          verifiedChains.hind_legs = Object.freeze([...verifiedChains.leg_L, ...verifiedChains.leg_R]);
        }
      }

      // Enforce distinct bones and distinct node references across bilateral pairs.
      for (const [leftKey, rightKey, pairKey] of BILATERAL_PAIRS) {
        if (!hasOwn(verifiedChains, leftKey) || !hasOwn(verifiedChains, rightKey)) continue;
        const shared = chainsOverlap(verifiedChains[leftKey], verifiedChains[rightKey], byName);
        if (shared !== null) {
          duplicateBilateral.add(leftKey);
          duplicateBilateral.add(rightKey);
          duplicateBilateral.add(pairKey);
          delete verifiedChains[leftKey];
          delete verifiedChains[rightKey];
          delete verifiedChains[pairKey];
          rejectedChains.set(leftKey, 'duplicate_bilateral_bone');
          rejectedChains.set(rightKey, 'duplicate_bilateral_bone');
          gaps.push({
            scope: 'chain',
            target: pairKey,
            reason: 'duplicate_bilateral_bone',
            detail: `bone ${shared} reused across ${leftKey} and ${rightKey}`,
          });
        }
      }

      if (hasOwn(verifiedChains, 'ear_L') && hasOwn(verifiedChains, 'ear_R') && defCapabilities.independentEars !== false) {
        verifiedChains.ears = Object.freeze([...verifiedChains.ear_L, ...verifiedChains.ear_R]);
      } else {
        delete verifiedChains.ears;
      }
      if (hasOwn(verifiedChains, 'arm_L') && hasOwn(verifiedChains, 'arm_R')) {
        verifiedChains.arms = Object.freeze([...verifiedChains.arm_L, ...verifiedChains.arm_R]);
      } else {
        delete verifiedChains.arms;
      }
      if (hasOwn(verifiedChains, 'wing_L') && hasOwn(verifiedChains, 'wing_R')) {
        verifiedChains.wings = Object.freeze([...verifiedChains.wing_L, ...verifiedChains.wing_R]);
      } else {
        delete verifiedChains.wings;
      }

      const byNameFrozen = Object.freeze({ ...indexByName });
      const chainIndicesObj = {};
      for (const ck of Object.keys(verifiedChains).sort(compareStr)) {
        chainIndicesObj[ck] = Object.freeze(verifiedChains[ck].map((b) => indexByName[b]));
      }
      skeleton = Object.freeze({
        joints: Object.freeze(jointRows),
        byName: byNameFrozen,
        chainIndices: Object.freeze(chainIndicesObj),
        brokenChains: Object.freeze([...brokenChains].sort(compareStr)),
        duplicateBilateral: Object.freeze([...duplicateBilateral].sort(compareStr)),
        emptyBones: Object.freeze([...emptyBones].sort(compareStr)),
        root: byName.has('root') ? 'root' : null,
        main: mainName,
        axes: resolvedAxes,
        limits: Object.freeze(limitsObj),
        jointLimitsCompat: Object.freeze(jointLimitsCompat),
      });
      boundJointsMap = Object.freeze(jointsMap);
    }

    // Standard 31 actions (declaration-first, zero ID regex for new capabilities).
    const standardSet = new Set();
    const sharedSet = new Set();
    if (Array.isArray(entry.availableActions)) {
      const seen = new Set();
      for (let i = 0; i < entry.availableActions.length; i += 1) {
        const key = entry.availableActions[i];
        if (!isNonEmptyTrimmed(key) || !hasOwn(actionNames, key)) {
          gaps.push({
            scope: 'action',
            target: typeof key === 'string' ? key : String(i),
            reason: 'unknown_action',
            detail: `declared action ${String(key)} is not in the 31 canonical actions`,
          });
          continue;
        }
        if (seen.has(key)) {
          gaps.push({
            scope: 'action',
            target: key,
            reason: 'duplicate_action',
            detail: `duplicate declared action ${key}`,
          });
          continue;
        }
        seen.add(key);
        standardSet.add(key);
      }
    } else if (rigArchetype === 'wagon') {
      // Wagons declare no creature actions by default.
    } else if (rigArchetype !== null) {
      for (const k of CORE_SLOTS) standardSet.add(k);
      for (const k of actionDefaults(rigArchetype)) standardSet.add(k);
      for (const k of GENERIC_EXTRAS) standardSet.add(k);
      if (hasNodes) {
        for (const name of byName.keys()) {
          if (/^(tail|segment|spine)_/.test(name)) {
            standardSet.add('attack_tail_sweep');
            break;
          }
        }
      }
    }

    for (const def of matched) {
      for (const k of def.sharedActions) {
        sharedSet.add(k);
        standardSet.add(k);
      }
    }

    // Legacy exact motion traits and MotionVariants capability check.
    const profile = entry.motionProfile && typeof entry.motionProfile === 'object' ? entry.motionProfile : null;
    const legacyTraits = hasNodes && entryId ? reviewedMotionTraits(entryId, jointRecord) : {};
    let variantsSummary = null;
    if (hasNodes) {
      const declaredHearing = profile?.hearing !== undefined ? profile.hearing : defCapabilities.hearing;
      const declaredHand = profile?.handAction !== undefined ? profile.handAction : defCapabilities.handAction;
      const safeProfile = {};
      if (declaredHearing !== undefined && declaredHearing !== null) {
        if (isNonEmptyTrimmed(declaredHearing) && HEARING_HABITS.has(declaredHearing)) {
          safeProfile.hearing = declaredHearing;
        } else {
          gaps.push({
            scope: 'action',
            target: 'hearing',
            reason: 'unknown_hearing_response',
            detail: `unknown hearing habit ${String(declaredHearing)}`,
          });
        }
      }
      if (declaredHand !== undefined && declaredHand !== null) {
        if (isNonEmptyTrimmed(declaredHand) && HAND_ACTION_KINDS.has(declaredHand)) {
          safeProfile.handAction = declaredHand;
        } else {
          gaps.push({
            scope: 'action',
            target: 'handAction',
            reason: 'unknown_hand_action',
            detail: `unknown handAction ${String(declaredHand)}`,
          });
        }
      }
      if (typeof profile?.shield === 'boolean') safeProfile.shield = profile.shield;
      else if (typeof defCapabilities.shield === 'boolean') safeProfile.shield = defCapabilities.shield;
      const variantType = rigArchetype ?? 'quadruped';
      const rawVariants = motionVariants(jointRecord, variantType, safeProfile, legacyTraits);
      const earsBlocked =
        duplicateBilateral.has('ears') ||
        defCapabilities.independentEars === false ||
        emptyBones.has('ear_L') ||
        emptyBones.has('ear_R') ||
        emptyBones.has('head');
      const armRBlocked =
        duplicateBilateral.has('arms') ||
        brokenChains.has('arm_R') ||
        rejectedChains.get('arm_R') === 'side_mismatch' ||
        emptyBones.has('arm_R_upper') ||
        emptyBones.has('arm_R_lower');
      const armLBlocked =
        duplicateBilateral.has('arms') ||
        brokenChains.has('arm_L') ||
        rejectedChains.get('arm_L') === 'side_mismatch' ||
        emptyBones.has('arm_L_upper') ||
        emptyBones.has('arm_L_lower');
      if (earsBlocked || armRBlocked || armLBlocked) {
        const hearing = earsBlocked ? undefined : rawVariants.hearing;
        const arms = armRBlocked ? false : rawVariants.arms;
        const handAction = arms ? rawVariants.handAction : undefined;
        const shield = arms && !armLBlocked ? rawVariants.shield : false;
        const clips = rawVariants.clips.filter((c) => (c === 'alert' ? Boolean(hearing) : Boolean(handAction)));
        variantsSummary = Object.freeze({
          ...rawVariants,
          hearing,
          browseAt: hearing ? rawVariants.browseAt : undefined,
          arms,
          handAction,
          shield,
          attack: handAction ? clips[0] : rawVariants.coffer ? 'attack_bite' : undefined,
          clips: Object.freeze(clips),
        });
      } else {
        variantsSummary = rawVariants;
      }

      const wantedHearing = safeProfile.hearing ?? legacyTraits.hearing;
      if (wantedHearing && !variantsSummary.hearing) {
        if (variantType !== 'quadruped') {
          gaps.push({
            scope: 'action',
            target: 'alert',
            reason: 'unsupported_archetype',
            detail: `hearing response requires quadruped archetype, got ${variantType}`,
          });
        } else {
          const missing = ['head', 'ear_L', 'ear_R'].filter((b) => !byName.has(b) || byName.get(b).empty);
          if (missing.length > 0) {
            gaps.push({
              scope: 'action',
              target: 'alert',
              reason: 'missing_action_joint',
              detail: missing.join(', '),
            });
          } else {
            gaps.push({
              scope: 'action',
              target: 'alert',
              reason: duplicateBilateral.has('ears') ? 'duplicate_bilateral_bone' : 'missing_independent_ears',
              detail: 'independent ear_L and ear_R are required for hearing',
            });
          }
        }
      }
      const wantedHand = safeProfile.handAction ?? legacyTraits.handAction;
      if (wantedHand && !variantsSummary.arms) {
        if (variantType !== 'biped') {
          gaps.push({
            scope: 'action',
            target: 'handAction',
            reason: 'unsupported_archetype',
            detail: `handAction requires biped archetype, got ${variantType}`,
          });
        } else {
          const missing = [];
          if (!byName.has('arm_R_upper')) missing.push('arm_R_upper');
          if (!byName.has('arm_R_lower')) missing.push('arm_R_lower');
          else if (byName.get('arm_R_lower').parentId !== 'arm_R_upper') missing.push('arm_R_lower->arm_R_upper');
          gaps.push({
            scope: 'action',
            target: 'handAction',
            reason: 'missing_action_joint',
            detail: missing.join(', '),
          });
        }
      }
    }

    // Exclusive actions from matched definitions (gated strictly on actual nodes).
    const seenExclusive = new Set();
    const mappingsObj = {};
    const aliasObj = { ...actionAliases };
    const exclusiveList = [];
    for (const def of matched) {
      for (const act of def.actions) {
        if (seenExclusive.has(act.id)) continue;
        seenExclusive.add(act.id);

        const needsNodes =
          act.requiredJoints.length > 0 || act.requiredChains.length > 0 || act.variant !== null;
        if (needsNodes && !hasNodes) {
          gaps.push({
            scope: 'action',
            target: act.id,
            reason: 'missing_nodes',
            detail: `skeleton nodes required to verify ${act.id}`,
          });
          continue;
        }

        const missing = [];
        for (const jointName of act.requiredJoints) {
          if (ambiguous.has(jointName)) missing.push(`${jointName} (duplicate)`);
          else if (!byName.has(jointName)) missing.push(jointName);
          else if (byName.get(jointName).empty) missing.push(`${jointName} (empty)`);
        }
        for (const chain of act.requiredChains) {
          for (let i = 0; i < chain.length; i += 1) {
            const name = chain[i];
            if (ambiguous.has(name)) {
              missing.push(`${name} (duplicate)`);
            } else if (!byName.has(name)) {
              missing.push(name);
            } else if (byName.get(name).empty) {
              missing.push(`${name} (empty)`);
            } else if (i > 0 && byName.get(name).parentId !== chain[i - 1]) {
              missing.push(`${name}->${chain[i - 1]}`);
            }
          }
        }

        let resolvedHearing = null;
        let resolvedShield = false;
        let variantBlocked = false;
        if (act.variant === 'alert') {
          if (rigArchetype !== null && rigArchetype !== 'quadruped' && !hasVerifiedOverrideTo('quadruped')) {
            gaps.push({
              scope: 'action',
              target: act.id,
              reason: 'untested_cross_archetype_override',
              detail: `alert variant requires quadruped archetype, got ${rigArchetype}`,
            });
            variantBlocked = true;
          }
          const alertJoints = act.requiredJoints.length > 0 ? ['head'] : ['head', 'ear_L', 'ear_R'];
          for (const j of alertJoints) {
            if (ambiguous.has(j)) {
              if (!missing.includes(`${j} (duplicate)`)) missing.push(`${j} (duplicate)`);
            } else if (!byName.has(j) && !missing.includes(j)) {
              missing.push(j);
            } else if (byName.has(j) && byName.get(j).empty && !missing.includes(`${j} (empty)`)) {
              missing.push(`${j} (empty)`);
            }
          }
          if (duplicateBilateral.has('ears') || defCapabilities.independentEars === false) {
            gaps.push({
              scope: 'action',
              target: act.id,
              reason: duplicateBilateral.has('ears') ? 'duplicate_bilateral_bone' : 'missing_independent_ears',
              detail: `alert variant for ${act.id} requires independent ears`,
            });
            variantBlocked = true;
          }
          resolvedHearing =
            act.hearing ??
            variantsSummary?.hearing ??
            (HEARING_HABITS.has(profile?.hearing) ? profile.hearing : null);
          if (!resolvedHearing) {
            gaps.push({
              scope: 'action',
              target: act.id,
              reason: 'missing_hearing_habit',
              detail: `alert variant for ${act.id} requires a declared hearing habit`,
            });
            variantBlocked = true;
          }
        } else if (act.variant !== null && HAND_VARIANTS.has(act.variant)) {
          if (rigArchetype !== 'biped' && !hasVerifiedOverrideTo('biped')) {
            gaps.push({
              scope: 'action',
              target: act.id,
              reason: 'untested_cross_archetype_override',
              detail: `${act.variant} requires biped archetype, got ${String(rigArchetype)}`,
            });
            variantBlocked = true;
          }
          if (!hasArmChain(byName, 'R') || duplicateBilateral.has('arms')) {
            if (!byName.has('arm_R_upper') && !missing.includes('arm_R_upper')) missing.push('arm_R_upper');
            if (!byName.has('arm_R_lower') && !missing.includes('arm_R_lower')) missing.push('arm_R_lower');
            else if (byName.has('arm_R_lower') && byName.get('arm_R_lower').parentId !== 'arm_R_upper') {
              missing.push('arm_R_lower->arm_R_upper');
            }
            if (duplicateBilateral.has('arms')) variantBlocked = true;
          }
          if (act.shield === true) {
            if (hasArmChain(byName, 'L') && !duplicateBilateral.has('arms')) {
              resolvedShield = true;
            } else {
              gaps.push({
                scope: 'action',
                target: act.id,
                reason: 'missing_action_joint',
                detail: 'arm_L_upper, arm_L_lower required for shield',
              });
            }
          }
        }

        if (missing.length > 0) {
          gaps.push({
            scope: 'action',
            target: act.id,
            reason: 'missing_action_joint',
            detail: missing.sort(compareStr).join(', '),
          });
          continue;
        }
        if (variantBlocked) continue;

        const boundAliases = [];
        for (const alias of act.aliases) {
          if (hasOwn(aliasObj, alias) && aliasObj[alias] !== act.id) {
            gaps.push({
              scope: 'action',
              target: alias,
              reason: 'duplicate_alias',
              detail: `alias ${alias} already mapped to ${aliasObj[alias]}`,
            });
            continue;
          }
          aliasObj[alias] = act.id;
          boundAliases.push(alias);
        }

        mappingsObj[act.id] = Object.freeze({
          id: act.id,
          label: act.label,
          baseClip: act.baseClip,
          variant: act.variant,
          hearing: resolvedHearing,
          shield: resolvedShield,
          requiredJoints: act.requiredJoints,
          requiredChains: act.requiredChains,
          aliases: Object.freeze(boundAliases),
          params: act.params,
          timing: act.timing,
          speedScale: act.speedScale,
          headLook: act.headLook,
          sourceId: def.id,
        });
        exclusiveList.push(act.id);
      }
    }

    const availableSet = new Set(standardSet);
    if (variantsSummary) {
      for (const k of variantsSummary.clips) availableSet.add(k);
    }
    for (const k of exclusiveList) availableSet.add(k);

    const actions = Object.freeze({
      available: Object.freeze([...availableSet].sort(compareStr)),
      standard: Object.freeze([...standardSet].sort(compareStr)),
      shared: Object.freeze([...sharedSet].sort(compareStr)),
      variants: variantsSummary,
      exclusive: Object.freeze(exclusiveList.sort(compareStr)),
      aliases: Object.freeze(aliasObj),
      mappings: Object.freeze(mappingsObj),
    });

    // motionFit resolution (declaration-first, exact ReviewedMotionFits fallback).
    const defFit = matched.find((d) => d.motionFit !== null)?.motionFit ?? null;
    const declaredFit = entry.motionFit !== undefined ? entry.motionFit : defFit;
    const fitContext = { id: entryId, archetype: entry.archetype ?? entry.motionProfile?.archetype,
      speciesTaxonomy: entry.speciesTaxonomy, idle: entry.motionProfile?.idle };
    let motionFit = null;
    if (declaredFit !== null && declaredFit !== undefined) {
      if (!hasNodes) {
        gaps.push({
          scope: 'motionFit',
          target: entryId,
          reason: 'missing_nodes',
          detail: 'skeleton nodes required to validate declared motionFit',
        });
      } else {
        try {
          motionFit = readMotionFit(declaredFit, jointRecord, fitContext);
        } catch (error) {
          gaps.push({
            scope: 'motionFit',
            target: entryId,
            reason: 'invalid_motion_fit',
            detail: error.message,
          });
        }
      }
    } else if (hasNodes && hasPivotLocal && entryId) {
      const step = lodStep ?? entry.lodStep ?? 1;
      if (step === 1 || step === 2) {
        const legacyFit = reviewedMotionFit(entryId, jointRecord, step);
        if (legacyFit) {
          try {
            motionFit = readMotionFit(legacyFit, jointRecord, fitContext);
          } catch (error) {
            gaps.push({
              scope: 'motionFit',
              target: entryId,
              reason: 'invalid_motion_fit',
              detail: error.message,
            });
          }
        }
      }
    }

    // Socket resolution (live + entry.creatureMeta.sockets + binding-declared sockets).
    const resolvedSockets = new Map(liveSockets);
    const seenAuthored = new Set();
    const duplicatedAuthored = new Set();
    const inspectAuthored = (list, sourceLabel, storeDeclared) => {
      if (!Array.isArray(list)) return;
      for (let i = 0; i < list.length; i += 1) {
        const sock = list[i];
        if (!sock || typeof sock !== 'object') {
          gaps.push({ scope: 'socket', target: null, reason: 'invalid_socket', detail: `socket[${i}] is null` });
          continue;
        }
        const socketId = isNonEmptyTrimmed(sock.socketId) ? sock.socketId : null;
        const parentBoneId = isNonEmptyTrimmed(sock.parentBoneId) ? sock.parentBoneId : null;
        if (!socketId || !parentBoneId) {
          gaps.push({
            scope: 'socket',
            target: socketId,
            reason: 'invalid_socket',
            detail: 'socket requires socketId and parentBoneId',
          });
          continue;
        }
        if (sourceLabel === 'entry') {
          if (seenAuthored.has(socketId)) {
            duplicatedAuthored.add(socketId);
            resolvedSockets.delete(socketId);
            gaps.push({
              scope: 'socket',
              target: socketId,
              reason: 'duplicate_socket',
              detail: `duplicate authored socket ${socketId}`,
            });
            continue;
          }
          seenAuthored.add(socketId);
        } else if (duplicatedAuthored.has(socketId) || resolvedSockets.has(socketId)) {
          continue;
        }
        if (resolvedSockets.has(socketId)) continue;
        const hasValidTransform =
          sock.localMatrix != null ? isValidMatrix16(sock.localMatrix) : isFiniteVec3Obj(sock.position);
        if (!hasValidTransform) {
          gaps.push({
            scope: 'socket',
            target: socketId,
            reason: 'invalid_socket_transform',
            detail: `socket ${socketId} has invalid position or localMatrix`,
          });
          continue;
        }
        if (hasNodes) {
          if (ambiguous.has(parentBoneId)) {
            gaps.push({
              scope: 'socket',
              target: socketId,
              reason: 'ambiguous_parent_bone',
              detail: `parent bone ${parentBoneId} is duplicated`,
            });
            continue;
          }
          if (!byName.has(parentBoneId)) {
            gaps.push({
              scope: 'socket',
              target: socketId,
              reason: 'missing_bone',
              detail: `parent bone ${parentBoneId} not found`,
            });
            continue;
          }
          if (byName.get(parentBoneId).empty) {
            gaps.push({
              scope: 'socket',
              target: socketId,
              reason: 'empty_bone',
              detail: `parent bone ${parentBoneId} is empty`,
            });
            continue;
          }
        }
        resolvedSockets.set(socketId, {
          socketId,
          parentBoneId,
          rigid: sock.inheritScale === false,
          source: sourceLabel,
        });
        if (storeDeclared) storeDeclared.push(sock);
      }
    };

    const declaredSockets = [];
    inspectAuthored(entry.creatureMeta?.sockets, 'entry', null);
    for (const def of matched) {
      inspectAuthored(def.sockets, 'binding', declaredSockets);
    }

    const reqSockets = new Set();
    const reqBones = new Set();
    let allowedSlots = null;
    for (const def of matched) {
      for (const s of def.requiredSockets) reqSockets.add(s);
      if (def.wearable) {
        for (const s of def.wearable.requiredSockets) reqSockets.add(s);
        for (const b of def.wearable.requiredBones) reqBones.add(b);
        if (def.wearable.allowedSlots && allowedSlots === null) {
          allowedSlots = new Set(def.wearable.allowedSlots);
        }
      }
    }
    for (const socketId of [...reqSockets].sort(compareStr)) {
      if (!resolvedSockets.has(socketId)) {
        gaps.push({
          scope: 'socket',
          target: socketId,
          reason: 'missing_socket',
          detail: `required socket ${socketId} not found`,
        });
      }
    }
    for (const boneId of [...reqBones].sort(compareStr)) {
      if (!hasNodes || !byName.has(boneId)) {
        gaps.push({
          scope: 'wearable',
          target: boneId,
          reason: 'missing_bone',
          detail: hasNodes ? `required bone ${boneId} not found` : `skeleton nodes required for bone ${boneId}`,
        });
      }
    }

    // Wearable descriptor vs host rig classification.
    const isGarmentEntry =
      entry.rigSchema === 'voxel_v3_wearable' ||
      entry.category === 'garment' ||
      entry.garmentMeta != null;
    const candidateDescriptor = rawDescriptor !== undefined ? rawDescriptor : isGarmentEntry ? entry : null;
    let wearable;
    if (candidateDescriptor !== null) {
      const target = hasNodes
        ? {
            garmentLike: isGarmentEntry,
            hasBone: (id) => byName.has(id) && !ambiguous.has(id),
            hasSocket: (id) => resolvedSockets.has(id),
          }
        : { garmentLike: isGarmentEntry };
      const inspected = inspectWearableDescriptor(candidateDescriptor, target);
      for (const g of inspected.gaps) gaps.push(g);
      if (allowedSlots && inspected.slot && !allowedSlots.has(inspected.slot)) {
        gaps.push({
          scope: 'wearable',
          target: inspected.itemId,
          reason: 'disallowed_slot',
          detail: `slot ${inspected.slot} is not allowed`,
        });
      }
      const socketRows = [...resolvedSockets.values()]
        .sort((a, b) => compareStr(a.socketId, b.socketId))
        .map((row) => Object.freeze(row));
      wearable = Object.freeze({
        mode: inspected.staticLegacy ? 'static_legacy' : 'descriptor',
        ready: inspected.ok && (!allowedSlots || !inspected.slot || allowedSlots.has(inspected.slot)),
        staticLegacy: inspected.staticLegacy,
        itemId: inspected.itemId,
        slot: inspected.slot,
        sockets: Object.freeze(socketRows),
        socketIds: Object.freeze(socketRows.map((r) => r.socketId)),
        declaredSockets: Object.freeze(declaredSockets),
        partSockets: inspected.partSockets,
        panelSockets: inspected.panelSockets,
        requiredBones: Object.freeze([...new Set([...inspected.requiredBones, ...reqBones])].sort(compareStr)),
        requiredSockets: Object.freeze([...reqSockets].sort(compareStr)),
      });
    } else {
      const socketRows = [...resolvedSockets.values()]
        .sort((a, b) => compareStr(a.socketId, b.socketId))
        .map((row) => Object.freeze(row));
      const isHost = socketRows.length > 0 || isCreatureLike || reqSockets.size > 0 || reqBones.size > 0;
      const hasWearableGap = gaps.some((g) => g.scope === 'socket' || g.scope === 'wearable');
      wearable = Object.freeze({
        mode: isHost ? 'host' : 'none',
        ready: isHost && !hasWearableGap,
        staticLegacy: false,
        itemId: entryId,
        slot: null,
        sockets: Object.freeze(socketRows),
        socketIds: Object.freeze(socketRows.map((r) => r.socketId)),
        declaredSockets: Object.freeze(declaredSockets),
        partSockets: EMPTY_ARRAY,
        panelSockets: EMPTY_ARRAY,
        requiredBones: Object.freeze([...reqBones].sort(compareStr)),
        requiredSockets: Object.freeze([...reqSockets].sort(compareStr)),
      });
    }

    // Per-LOD equipment slot resolution, pseudo-socket rejection, and bilateral check.
    const effectiveLodStep = lodStep ?? entry.lodStep ?? (lodLevel !== undefined && lodLevel !== null ? (lodLevel >= 1 ? 2 : 1) : 1);
    const effectiveLodLevel = lodLevel !== undefined && lodLevel !== null ? lodLevel : effectiveLodStep <= 1 ? 0 : 1;
    const allowedWeaponClasses = defCapabilities.weaponClasses;
    const slotMap = {};
    const boundSlotIds = [];
    const socketAliasSet = new Set();

    if (mergedSlots.size > 0) {
      for (const slotKey of [...mergedSlots.keys()].sort(compareStr)) {
        const slotDef = mergedSlots.get(slotKey);
        if (BIPED_ONLY_SLOTS.has(slotKey) && rigArchetype !== 'biped' && !hasVerifiedOverrideTo('biped')) {
          const hitAny = slotDef.sockets.find((sid) => resolvedSockets.has(sid));
          if (hitAny) {
            gaps.push({
              scope: 'equipment',
              target: slotKey,
              reason: 'untested_cross_archetype_override',
              detail: `slot ${slotKey} (${hitAny}) requires biped archetype, got ${String(rigArchetype)}`,
            });
          }
          slotMap[slotKey] = {
            bound: false,
            reason: 'untested_cross_archetype_override',
            socketId: null,
            parentBoneId: null,
            parentJointIndex: -1,
            side: slotDef.side,
            requiredChain: slotDef.requiredChain,
            allowedClasses: slotDef.allowedClasses,
            lodStep: effectiveLodStep,
          };
          continue;
        }
        if (
          allowedWeaponClasses !== null &&
          ((slotKey === 'bow' && !allowedWeaponClasses.includes('bow')) ||
            (slotKey === 'shield' && !allowedWeaponClasses.includes('shield')) ||
            (slotDef.allowedClasses !== null && !slotDef.allowedClasses.some((c) => allowedWeaponClasses.includes(c))))
        ) {
          slotMap[slotKey] = {
            bound: false,
            reason: 'disallowed_weapon_class',
            socketId: null,
            parentBoneId: null,
            parentJointIndex: -1,
            side: slotDef.side,
            requiredChain: slotDef.requiredChain,
            allowedClasses: slotDef.allowedClasses,
            lodStep: effectiveLodStep,
          };
          continue;
        }
        if (slotDef.requiredChain && (!hasNodes || !hasOwn(verifiedChains, slotDef.requiredChain))) {
          const chainReason = !hasNodes
            ? 'missing_nodes'
            : duplicateBilateral.has(slotDef.requiredChain)
              ? 'duplicate_bilateral_bone'
              : brokenChains.has(slotDef.requiredChain)
                ? 'broken_chain'
                : rejectedChains.get(slotDef.requiredChain) ?? 'missing_chain';
          const hitAny = slotDef.sockets.find((sid) => resolvedSockets.has(sid));
          if (hitAny && hasNodes) {
            const pBone = resolvedSockets.get(hitAny)?.parentBoneId ?? null;
            const isPseudo =
              pBone !== null &&
              (pBone === 'root' ||
                (slotDef.requiredParentBones && !slotDef.requiredParentBones.includes(pBone)) ||
                (chainReason === 'missing_chain' && BIPED_ONLY_SLOTS.has(slotKey)));
            if (isPseudo || chainReason === 'broken_chain' || chainReason === 'duplicate_bilateral_bone') {
              gaps.push({
                scope: 'equipment',
                target: slotKey,
                reason: isPseudo ? 'pseudo_socket_parent' : chainReason,
                detail: `slot ${slotKey} (${hitAny}@${String(pBone)}) rejected: ${chainReason}`,
              });
            }
          } else if (slotDef.required) {
            gaps.push({
              scope: 'equipment',
              target: slotKey,
              reason: chainReason,
              detail: `required slot ${slotKey} cannot bind without chain ${slotDef.requiredChain}`,
            });
          }
          slotMap[slotKey] = {
            bound: false,
            reason: chainReason,
            socketId: null,
            parentBoneId: null,
            parentJointIndex: -1,
            side: slotDef.side,
            requiredChain: slotDef.requiredChain,
            allowedClasses: slotDef.allowedClasses,
            lodStep: effectiveLodStep,
          };
          continue;
        }
        let chosen = null;
        let pseudoDetail = null;
        for (const sid of slotDef.sockets) {
          if (!resolvedSockets.has(sid)) continue;
          const sock = resolvedSockets.get(sid);
          const pBone = sock.parentBoneId;
          if (hasNodes) {
            if (pBone === 'root' || byName.get(pBone)?.empty) {
              pseudoDetail = `${sid}@${String(pBone)} points to root or empty bone`;
              continue;
            }
            if (slotDef.requiredChain && !verifiedChains[slotDef.requiredChain].includes(pBone)) {
              pseudoDetail = `${sid}@${pBone} is not inside chain ${slotDef.requiredChain}`;
              continue;
            }
            if (
              !slotDef.requiredChain &&
              slotDef.side === 'both' &&
              (BIPED_ONLY_SLOTS.has(slotKey) || slotKey === 'horn') &&
              !(
                (hasOwn(verifiedChains, 'arm_L') && verifiedChains.arm_L.includes(pBone)) ||
                (hasOwn(verifiedChains, 'arm_R') && verifiedChains.arm_R.includes(pBone))
              )
            ) {
              pseudoDetail = `${sid}@${pBone} is not inside an intact arm chain`;
              continue;
            }
            if (slotDef.requiredParentBones && !slotDef.requiredParentBones.includes(pBone)) {
              pseudoDetail = `${sid}@${pBone} is not an allowed parent bone`;
              continue;
            }
          }
          chosen = sock;
          break;
        }
        if (!chosen) {
          const reason = pseudoDetail ? 'pseudo_socket_parent' : 'missing_socket';
          if (pseudoDetail || slotDef.required) {
            gaps.push({
              scope: 'equipment',
              target: slotKey,
              reason,
              detail: pseudoDetail ?? `required slot ${slotKey} has no matching socket`,
            });
          }
          slotMap[slotKey] = {
            bound: false,
            reason,
            socketId: null,
            parentBoneId: null,
            parentJointIndex: -1,
            side: slotDef.side,
            requiredChain: slotDef.requiredChain,
            allowedClasses: slotDef.allowedClasses,
            lodStep: effectiveLodStep,
          };
          continue;
        }
        const parentJointIndex = skeleton && hasOwn(skeleton.byName, chosen.parentBoneId) ? skeleton.byName[chosen.parentBoneId] : -1;
        slotMap[slotKey] = {
          bound: true,
          reason: null,
          socketId: chosen.socketId,
          parentBoneId: chosen.parentBoneId,
          parentJointIndex,
          side: slotDef.side,
          requiredChain: slotDef.requiredChain,
          allowedClasses: slotDef.allowedClasses,
          lodStep: effectiveLodStep,
        };
      }

      // Reject bilateral hand slot duplication (same socket or same parent bone for main_hand and off_hand).
      const mainSlot = slotMap.main_hand;
      const offSlot = slotMap.off_hand;
      if (
        mainSlot?.bound &&
        offSlot?.bound &&
        (mainSlot.socketId === offSlot.socketId ||
          (mainSlot.parentBoneId !== null && mainSlot.parentBoneId === offSlot.parentBoneId))
      ) {
        const dupDetail = `main_hand (${mainSlot.socketId}@${mainSlot.parentBoneId}) overlaps off_hand (${offSlot.socketId}@${offSlot.parentBoneId})`;
        gaps.push({
          scope: 'equipment',
          target: 'main_hand',
          reason: 'duplicate_bilateral_socket',
          detail: dupDetail,
        });
        for (const k of ['main_hand', 'off_hand', 'bow', 'shield']) {
          if (slotMap[k]?.bound && (slotMap[k].socketId === mainSlot.socketId || slotMap[k].socketId === offSlot.socketId)) {
            slotMap[k] = {
              ...slotMap[k],
              bound: false,
              reason: 'duplicate_bilateral_socket',
              socketId: null,
              parentBoneId: null,
              parentJointIndex: -1,
            };
          }
        }
      }

      for (const slotKey of Object.keys(slotMap).sort(compareStr)) {
        const row = Object.freeze(slotMap[slotKey]);
        slotMap[slotKey] = row;
        if (row.bound) {
          boundSlotIds.push(slotKey);
          const slotDef = mergedSlots.get(slotKey);
          for (const alias of slotDef.vocabularyAliases) {
            if (alias === 'bow' && allowedWeaponClasses !== null && !allowedWeaponClasses.includes('bow')) continue;
            if ((alias === 'shield' || alias === 'shield_l' || alias === 'offhand') &&
                allowedWeaponClasses !== null && !allowedWeaponClasses.includes('shield')) {
              continue;
            }
            socketAliasSet.add(alias);
          }
        }
      }
    }

    const equipmentSlots =
      mergedSlots.size > 0
        ? Object.freeze({
            slots: Object.freeze(slotMap),
            weaponClasses: allowedWeaponClasses,
            boundSlotIds: Object.freeze(boundSlotIds),
            lodStep: effectiveLodStep,
          })
        : null;

    // Also flag obvious hand sockets sitting on non-arm bones for non-bipeds (e.g. wing_R_lower).
    if (hasNodes && rigArchetype !== 'biped') {
      for (const sock of wearable.sockets) {
        if ((sock.socketId === 'hand.R' || sock.socketId === 'hand.L' || sock.socketId === 'grip.R' || sock.socketId === 'grip.L') &&
            !/^arm_[LR]_/.test(sock.parentBoneId)) {
          gaps.push({
            scope: 'equipment',
            target: sock.socketId,
            reason: 'pseudo_socket_parent',
            detail: `${sock.socketId} attached to ${sock.parentBoneId} on ${String(rigArchetype)} rig`,
          });
        }
      }
    }

    const rejectedSocketIds = new Set();
    if (equipmentSlots) {
      for (const slotKey of Object.keys(slotMap)) {
        const row = slotMap[slotKey];
        if (!row.bound && (row.reason === 'pseudo_socket_parent' || row.reason === 'duplicate_bilateral_socket')) {
          const slotDef = mergedSlots.get(slotKey);
          if (slotDef) {
            for (const sid of slotDef.sockets) {
              const sock = resolvedSockets.get(sid);
              if (!sock) continue;
              if (row.reason === 'duplicate_bilateral_socket') {
                rejectedSocketIds.add(sid);
              } else if (
                hasNodes &&
                (sock.parentBoneId === 'root' ||
                  byName.get(sock.parentBoneId)?.empty ||
                  (slotDef.requiredChain &&
                    hasOwn(verifiedChains, slotDef.requiredChain) &&
                    !verifiedChains[slotDef.requiredChain].includes(sock.parentBoneId)) ||
                  (slotDef.requiredParentBones && !slotDef.requiredParentBones.includes(sock.parentBoneId)))
              ) {
                rejectedSocketIds.add(sid);
              }
            }
          }
        }
      }
    }
    const allSockets = new Set(wearable.socketIds.filter((sid) => !rejectedSocketIds.has(sid)));
    for (const alias of socketAliasSet) allSockets.add(alias);
    const socketsList = Object.freeze([...allSockets].sort(compareStr));

    // Verified anchors & active explicit calibration aliases.
    const anchorSet = new Set();
    const activeAnchorAliases = {};
    if (Array.isArray(motionFit?.anchors)) {
      for (const a of motionFit.anchors) {
        if (!isNonEmptyTrimmed(a?.id)) continue;
        if (hasNodes && (!byName.has(a.bone) || byName.get(a.bone).empty)) continue;
        anchorSet.add(a.id);
        if (hasOwn(mergedAnchorAliases, a.id)) {
          const target = mergedAnchorAliases[a.id];
          activeAnchorAliases[a.id] = target;
          anchorSet.add(target);
        }
      }
    }
    const anchorsList = Object.freeze([...anchorSet].sort(compareStr));
    const anchorAliasesObj = Object.freeze({ ...mergedAnchorAliases, ...activeAnchorAliases });

    // Expose vocabulary-compatible chain map (null marks rejected non-broken chains so
    // CreatureVocabulary does not re-infer empty/side-mismatched/duplicated bones).
    const chainsOut = {};
    for (const ck of Object.keys(verifiedChains).sort(compareStr)) {
      chainsOut[ck] = verifiedChains[ck];
    }
    for (const [ck, reason] of rejectedChains.entries()) {
      if ((reason !== 'broken_chain' || ck === 'appendages') && !hasOwn(chainsOut, ck)) {
        chainsOut[ck] = null;
      }
    }
    const independentEars = Boolean(
      hasOwn(verifiedChains, 'ear_L') &&
        hasOwn(verifiedChains, 'ear_R') &&
        !duplicateBilateral.has('ears') &&
        defCapabilities.independentEars !== false
    );
    const orientedTorso = defCapabilities.orientedTorso === true;

    // Verified implementation set (explicit caller list overrides definition-derived set).
    let implementationsList;
    if (implParsed.provided) {
      implementationsList = implParsed.value;
    } else {
      const implSet = new Set();
      if (standardSet.size > 0) implSet.add('base');
      if (variantsSummary?.hearing) {
        implSet.add('hearing');
        implSet.add('motion_variants');
      }
      if (variantsSummary?.handAction) {
        implSet.add('hand_action');
        implSet.add('motion_variants');
      }
      if (motionFit?.preset === 'ungulate') implSet.add('fitted_motion');
      if (motionFit?.preset === 'humanoid') implSet.add('posture_cycle');
      if (hasOwn(verifiedChains, 'wings') && hasOwn(verifiedChains, 'neck')) implSet.add('driver_idle');
      if (rigArchetype !== 'wagon') {
        if (defCapabilities.implementations.has('social')) implSet.add('social');
        if (defCapabilities.implementations.has('habit')) implSet.add('habit');
        if (
          defCapabilities.implementations.has('equipment') &&
          rigArchetype === 'biped' &&
          (hasOwn(verifiedChains, 'arm_L') || hasOwn(verifiedChains, 'arm_R'))
        ) {
          implSet.add('equipment');
        }
      }
      implementationsList = Object.freeze([...implSet].sort(compareStr));
    }

    // Per-LOD audit for loft, ears, jaw, independent wings, and hand points.
    const handPointFor = (side) => {
      const slotKey = side === 'L' ? 'off_hand' : 'main_hand';
      const row = equipmentSlots?.slots?.[slotKey];
      if (row) {
        return Object.freeze({
          present: row.bound,
          socketId: row.socketId,
          parentBoneId: row.parentBoneId,
          reason: row.bound ? null : row.reason,
        });
      }
      const chainKey = side === 'L' ? 'arm_L' : 'arm_R';
      const names = side === 'L' ? ['hand.L', 'grip.L', 'hand_l', 'shield_l', 'weapon_l'] : ['hand.R', 'grip.R', 'hand_r', 'weapon_r'];
      if (rigArchetype !== 'biped') {
        return Object.freeze({ present: false, socketId: null, parentBoneId: null, reason: 'incompatible_archetype' });
      }
      if (!hasNodes || !hasOwn(verifiedChains, chainKey)) {
        return Object.freeze({
          present: false,
          socketId: null,
          parentBoneId: null,
          reason: !hasNodes ? 'missing_nodes' : brokenChains.has(chainKey) ? 'broken_chain' : 'missing_chain',
        });
      }
      for (const sid of names) {
        const sock = resolvedSockets.get(sid);
        if (sock && verifiedChains[chainKey].includes(sock.parentBoneId)) {
          return Object.freeze({ present: true, socketId: sock.socketId, parentBoneId: sock.parentBoneId, reason: null });
        }
      }
      return Object.freeze({ present: false, socketId: null, parentBoneId: null, reason: 'missing_socket' });
    };
    const leftHandPt = handPointFor('L');
    const rightHandPt = handPointFor('R');
    const loftVerified = Boolean(entry.creatureMeta?.loftVerified === true || hasAnyGeometry);
    const hasJaw = hasOwn(verifiedChains, 'jaw');
    const hasWings = hasOwn(verifiedChains, 'wing_L') && hasOwn(verifiedChains, 'wing_R') && !duplicateBilateral.has('wings');
    const lod = Object.freeze({
      lodStep: effectiveLodStep,
      lodLevel: effectiveLodLevel,
      loft: Object.freeze({
        verified: loftVerified,
        status: loftVerified ? 'verified' : 'unverified',
      }),
      ears: Object.freeze({
        present: hasOwn(verifiedChains, 'ear_L') && hasOwn(verifiedChains, 'ear_R'),
        independent: independentEars,
        reason: independentEars
          ? null
          : duplicateBilateral.has('ears')
            ? 'duplicate_bilateral_bone'
            : defCapabilities.independentEars === false
              ? 'fused_ears'
              : hasNodes
                ? 'missing_independent_ears'
                : 'missing_nodes',
      }),
      jaw: Object.freeze({
        present: hasJaw,
        reason: hasJaw ? null : hasNodes ? (emptyBones.has('jaw') ? 'empty_bone' : 'missing_jaw') : 'missing_nodes',
      }),
      wings: Object.freeze({
        present: hasOwn(verifiedChains, 'wing_L') || hasOwn(verifiedChains, 'wing_R'),
        independent: hasWings,
        leftCount: verifiedChains.wing_L?.length ?? 0,
        rightCount: verifiedChains.wing_R?.length ?? 0,
        reason: hasWings
          ? null
          : duplicateBilateral.has('wings')
            ? 'duplicate_bilateral_bone'
            : hasNodes
              ? 'missing_independent_wings'
              : 'missing_nodes',
      }),
      handPoints: Object.freeze({ left: leftHandPt, right: rightHandPt }),
    });

    const reqForLod = mergedLodReq.get(String(effectiveLodStep >= 2 ? 2 : 1));
    if (reqForLod) {
      const checks = {
        loft: lod.loft.verified,
        ears: lod.ears.independent,
        jaw: lod.jaw.present,
        wings: lod.wings.independent,
        hand_L: leftHandPt.present,
        hand_R: rightHandPt.present,
      };
      for (const feat of [...reqForLod].sort(compareStr)) {
        if (!checks[feat]) {
          gaps.push({
            scope: 'lod',
            target: feat,
            reason: 'missing_lod_capability',
            detail: `LOD${effectiveLodLevel} (step ${effectiveLodStep}) lacks required capability ${feat}`,
          });
        }
      }
    }

    const capabilities = Object.freeze({
      archetype: locomotor,
      rigArchetype,
      lodStep: effectiveLodStep,
      lodLevel: effectiveLodLevel,
      implementations: implementationsList,
      weaponClasses: allowedWeaponClasses,
      hearing: variantsSummary?.hearing ?? null,
      handAction: variantsSummary?.handAction ?? null,
      shield: variantsSummary?.shield ?? false,
      independentEars,
      orientedTorso,
      hasJaw,
      independentWings: hasWings,
      hasArmL: hasOwn(verifiedChains, 'arm_L'),
      hasArmR: hasOwn(verifiedChains, 'arm_R'),
      hasHandPointL: leftHandPt.present,
      hasHandPointR: rightHandPt.present,
    });

    return Object.freeze({
      actions,
      motionFit,
      wearable,
      gaps: sortBodyGaps(gaps),
      entryId,
      familyId,
      archetype: locomotor,
      rigArchetype,
      special: isNonEmptyTrimmed(entry.special) ? entry.special : null,
      joints: boundJointsMap,
      chains: hasNodes ? Object.freeze(chainsOut) : null,
      appendageChains: hasNodes ? appendageChains : null,
      skeleton,
      sockets: socketsList,
      anchors: anchorsList,
      anchorAliases: anchorAliasesObj,
      equipment: equipParsed.value,
      equipmentSlots,
      authorizedSkills: authParsed.value,
      brokenParts: brokenParsed.value,
      occupiedHands: occParsed.value,
      implementations: implementationsList,
      independentEars,
      orientedTorso,
      legacyWrappers,
      capabilities,
      lod,
    });
  }

  return Object.freeze({ resolve });
}

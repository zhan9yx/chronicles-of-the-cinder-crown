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
import { readMotionFit } from './MotionFit.js';
import { motionVariants, variantNames } from './MotionVariants.js';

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
  'humanoid',
  'gel',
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
  floating_ethereal: 'slime_elemental',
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
const RESOLVE_ALLOWED_KEYS = new Set(['entry', 'variant', 'nodes', 'lodStep', 'descriptor', 'packId']);
const VARIANT_ALLOWED_KEYS = new Set([
  'familyId',
  'rank',
  'specialty',
  'form',
  'regional',
  'archetype',
  'tags',
]);
const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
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
    type === 'arachnid' ||
    type === 'slime_elemental' ||
    type === 'wagon'
  ) {
    return type;
  }
  if (type === 'serpentine') return 'serpentine_aquatic';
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
  if (hasOwn(actionNames, id) || hasOwn(actionAliases, id)) {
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
    if (alias === id || hasOwn(actionNames, alias) || hasOwn(actionAliases, alias)) {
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

function indexNodes(nodes, gaps) {
  const byName = new Map();
  const ambiguous = new Set();
  const liveSockets = new Map();
  if (nodes === undefined || nodes === null) {
    return { ok: true, hasNodes: false, byName, ambiguous, liveSockets, hasPivotLocal: false };
  }
  if (typeof nodes !== 'object') return reject('invalid_nodes');

  let hasPivotLocal = false;
  const register = (name, parentId, node) => {
    if (!isNonEmptyTrimmed(name)) return;
    if (name === '__display_stand' || node?.userData?.isDisplayStand) return;
    if (ambiguous.has(name)) return;
    if (byName.has(name)) {
      byName.delete(name);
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
    byName.set(name, { name, parentId: isNonEmptyTrimmed(parentId) ? parentId : null, pivotLocal: pivot, origin });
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
  } else if (nodes.root?.isObject3D && nodes.bones && nodes.sockets) {
    const root = nodes.root;
    const boneEntries = nodes.bones instanceof Map ? nodes.bones.entries() : Object.entries(nodes.bones);
    for (const [key, node] of boneEntries) {
      if (!node || typeof node !== 'object') continue;
      const parentId =
        node === root ? null : node.parent?.userData?.canonicalBoneId ?? node.parent?.name ?? null;
      register(key, parentId, node);
    }
    const isAttached = (node) => {
      for (let cur = node; cur; cur = cur.parent) {
        if (cur === root) return true;
      }
      return false;
    };
    const socketEntries = nodes.sockets instanceof Map ? nodes.sockets.entries() : Object.entries(nodes.sockets);
    for (const [id, node] of socketEntries) {
      if (!isNonEmptyTrimmed(id) || !node?.isObject3D) continue;
      if (!isAttached(node)) {
        gaps.push({ scope: 'socket', target: id, reason: 'detached_socket', detail: `socket ${id} not attached` });
        continue;
      }
      const parentBoneId =
        node.userData?.canonicalBoneId ?? node.parent?.userData?.canonicalBoneId ?? node.parent?.name ?? id;
      liveSockets.set(id, { socketId: id, parentBoneId, rigid: true, source: 'live' });
    }
  } else if (nodes.isObject3D === true || nodes.isBone === true) {
    const visited = new Set();
    const isWrapper = nodes.isObject3D === true && !nodes.userData?.isCanonicalBoneNode && nodes.name !== 'root';
    const visit = (node, parentName) => {
      if (!node || typeof node !== 'object' || visited.has(node)) return;
      visited.add(node);
      if (node.name === '__display_stand' || node.userData?.isDisplayStand) return;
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

  return { ok: true, hasNodes: true, byName, ambiguous, liveSockets, hasPivotLocal };
}

function buildJointRecord(byName) {
  const joints = Object.create(null);
  for (const [name, info] of byName.entries()) {
    joints[name] = {
      name,
      parentId: info.parentId,
      origin: info.origin,
      pivotLocal: info.pivotLocal ?? { x: 0, y: 0, z: 0 },
    };
  }
  return joints;
}

function hasArmChain(byName, side) {
  const upper = `arm_${side}_upper`;
  const lower = `arm_${side}_lower`;
  return byName.has(upper) && byName.get(lower)?.parentId === upper;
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
    const { entry, variant: rawVariant, nodes, lodStep, descriptor: rawDescriptor } = fields;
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

    const gaps = [];
    const nodeIndex = indexNodes(nodes, gaps);
    if (nodeIndex.ok === false) return nodeIndex;
    const { hasNodes, byName, ambiguous, liveSockets, hasPivotLocal } = nodeIndex;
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
      const declaredHearing = profile?.hearing;
      const declaredHand = profile?.handAction;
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
      const variantType = rigArchetype ?? 'quadruped';
      variantsSummary = motionVariants(jointRecord, variantType, safeProfile, legacyTraits);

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
          const missing = ['head', 'ear_L', 'ear_R'].filter((b) => !byName.has(b));
          gaps.push({
            scope: 'action',
            target: 'alert',
            reason: 'missing_action_joint',
            detail: missing.join(', '),
          });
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
        }
        for (const chain of act.requiredChains) {
          for (let i = 0; i < chain.length; i += 1) {
            const name = chain[i];
            if (ambiguous.has(name)) {
              missing.push(`${name} (duplicate)`);
            } else if (!byName.has(name)) {
              missing.push(name);
            } else if (i > 0 && byName.get(name).parentId !== chain[i - 1]) {
              missing.push(`${name}->${chain[i - 1]}`);
            }
          }
        }

        let resolvedHearing = null;
        let resolvedShield = false;
        let variantBlocked = false;
        if (act.variant === 'alert') {
          const alertJoints = act.requiredJoints.length > 0 ? ['head'] : ['head', 'ear_L', 'ear_R'];
          for (const j of alertJoints) {
            if (ambiguous.has(j)) {
              if (!missing.includes(`${j} (duplicate)`)) missing.push(`${j} (duplicate)`);
            } else if (!byName.has(j) && !missing.includes(j)) {
              missing.push(j);
            }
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
          if (!hasArmChain(byName, 'R')) {
            if (!byName.has('arm_R_upper') && !missing.includes('arm_R_upper')) missing.push('arm_R_upper');
            if (!byName.has('arm_R_lower') && !missing.includes('arm_R_lower')) missing.push('arm_R_lower');
            else if (byName.has('arm_R_lower') && byName.get('arm_R_lower').parentId !== 'arm_R_upper') {
              missing.push('arm_R_lower->arm_R_upper');
            }
          }
          if (act.shield === true) {
            if (hasArmChain(byName, 'L')) {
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
          motionFit = readMotionFit(declaredFit, jointRecord);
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
            motionFit = readMotionFit(legacyFit, jointRecord);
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
            if (!liveSockets.has(socketId)) resolvedSockets.delete(socketId);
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

    return Object.freeze({
      actions,
      motionFit,
      wearable,
      gaps: sortBodyGaps(gaps),
    });
  }

  return Object.freeze({ resolve });
}

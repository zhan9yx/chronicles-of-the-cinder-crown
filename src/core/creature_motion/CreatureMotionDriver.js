import { commitJoint, jointLimits } from './JointConstraints.js';
import { ActionPose, actionKey } from './CreatureActions.js';
import { animationDue } from '../asset_runtime/AssetCadence.js';
import { motionDNA, phaseFor } from './CreatureMotionDNA.js';
import {
  resolveMotionClip,
  hearingPose,
  applyHearing,
  applyCoffer,
  applyHandAction,
  sampleEquipmentPose,
  variantNames,
} from './MotionVariants.js';
import { creatureVocabulary } from './CreatureVocabulary.js';
import { sampleSocialPose } from './SocialPose.js';
import { sampleHabitPose } from './HabitPose.js';
import { poseWorldByBone } from './ContactSolve.js';

const tau = 2 * Math.PI;
const { sin, cos } = Math;
const empty = Object.freeze({});
const emptyArray = Object.freeze([]);
const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const dangerousKeys = new Set(['__proto__', 'constructor', 'prototype']);
const forbiddenAliasPairs = new Set([
  'saddle->seat',
  'mount->seat',
  'rider_seat->seat',
  'saddle.mount->seat',
  'mount.saddle->seat',
]);
const channels = creatureVocabulary.channels;
const channelIndexMap = new Map(channels.map((ch, idx) => [ch, idx]));
const layerWeights = creatureVocabulary.layers;
const handVariantSet = new Set([
  'attack_thrust',
  'attack_sweep',
  'attack_cleave',
  'attack_smash',
  'attack_cast',
]);
const forageKeys = new Set(['sip', 'peck', 'root']);
const postureKeys = new Set(['crouch', 'sit', 'lie_down']);
const rigidContactEnforceKeys = new Set(['sip', 'peck', 'sit', 'lie_down']);
const travellingClips = new Set(['walk', 'run', 'backstep', 'prowl', 'trot', 'gallop']);
const compositeChains = new Set(['legs', 'hind_legs', 'arms', 'ears', 'wings']);
const compositeMemberKeys = Object.freeze({
  ears: Object.freeze(['ear_L', 'ear_R']),
  arms: Object.freeze(['arm_L', 'arm_R']),
  wings: Object.freeze(['wing_L', 'wing_R']),
  hind_legs: Object.freeze(['leg_BL', 'leg_BR', 'leg_L', 'leg_R']),
  legs: Object.freeze(['leg_L', 'leg_R', 'leg_FL', 'leg_FR', 'leg_BL', 'leg_BR']),
});
const bilateralPairs = Object.freeze([
  Object.freeze(['ear_L', 'ear_R', 'ears', false]),
  Object.freeze(['arm_L', 'arm_R', 'arms', false]),
  Object.freeze(['wing_L', 'wing_R', 'wings', false]),
  Object.freeze(['leg_L', 'leg_R', 'legs', true]),
  Object.freeze(['leg_FL', 'leg_FR', 'legs', false]),
  Object.freeze(['leg_BL', 'leg_BR', 'legs', true]),
]);
const hardWithdrawReasons = new Set([
  'missing_equipment',
  'disallowed_equipment',
  'broken_limb',
  'limb_broken',
  'unauthorized_skill',
  'timeline_cancelled',
  'hand_occupied',
  'duplicate_bilateral_bone',
  'broken_chain',
  'pseudo_socket_parent',
  'missing_socket',
  'despawn',
  'form_change',
  'entered_water',
  'damage',
  'interrupted',
  'anchor_lost',
  'target_lost',
  'source_lost',
  'owner_disconnected',
  'work_stopped',
  'expired',
  'phase_change',
  'weather_cleared',
]);
const idleComposition = Object.freeze({
  applied: emptyArray,
  rejected: emptyArray,
  active: emptyArray,
  interrupted: emptyArray,
  contactCheck: null,
  occupiedChannels: emptyArray,
});
const socialCtxFields = Object.freeze([
  'activity',
  'anchor',
  'anchorId',
  'targetId',
  'targetVisible',
  'targetLost',
  'sourceLost',
  'isPublic',
  'public',
  'private',
  'publicEvidence',
  'visibility',
  'parley',
  'requirePublic',
  'environment',
  'allowPreviewGauge',
  'point',
  'requireTarget',
  'intent',
  'preferredHand',
  'allowOffhand',
  'preferredItemHand',
  'bellBound',
  'hasBell',
  'requiresBell',
  'requiresProp',
  'prop',
  'props',
  'eyeHeight',
]);
const habitCtxFields = Object.freeze([
  'activity',
  'anchorId',
  'targetId',
  'targetVisible',
  'environment',
  'allowPreviewGauge',
  'hasFood',
  'hasSupport',
  'ceilingSupport',
  'webAnchor',
  'nest',
  'load',
  'hasLoad',
  'harness',
  'landing',
  'landingPoint',
  'displacementReceipt',
  'exitReason',
  'formChanged',
  'formId',
  'morphId',
  'disposed',
]);
const driverSolvers = new Set([
  'base',
  'driver_idle',
  'social',
  'habit',
  'equipment',
  'hearing',
  'hand_action',
  'motion_variants',
  'fitted_motion',
  'posture_cycle',
]);

function isSafeKey(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value && !dangerousKeys.has(value);
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value) || ArrayBuffer.isView(value)) {
    return false;
  }
  if (typeof value.then === 'function') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasDangerousOwnKey(obj) {
  for (const key of dangerousKeys) {
    if (hasOwn(obj, key)) return true;
  }
  return false;
}

function hasOwnAccessor(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  return Boolean(desc && (typeof desc.get === 'function' || typeof desc.set === 'function'));
}

function readOwnData(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
    return { ok: false, value: undefined };
  }
  return { ok: true, value: desc.value };
}

function isContiguousChain(bones, jointByName) {
  for (let i = 1; i < bones.length; i += 1) {
    if (jointByName.get(bones[i])?.joint.parentId !== bones[i - 1]) return false;
  }
  return true;
}

function hasBrokenSubchainInSet(boneSet, jointByName) {
  for (const name of boneSet) {
    if (name.endsWith('_lower')) {
      const upper = `${name.slice(0, -6)}_upper`;
      if (boneSet.has(upper) && jointByName.get(name)?.joint.parentId !== upper) return true;
      continue;
    }
    if (name.endsWith('_hand')) {
      const lower = `${name.slice(0, -5)}_lower`;
      if (boneSet.has(lower) && jointByName.get(name)?.joint.parentId !== lower) return true;
      continue;
    }
    if (name === 'hand_L' || name === 'hand_R') {
      const lower = `arm_${name.slice(5)}_lower`;
      if (boneSet.has(lower) && jointByName.get(name)?.joint.parentId !== lower) return true;
      continue;
    }
    const endMatch = /^(?:foot|paw|hoof)_(.+)$/.exec(name);
    if (endMatch) {
      const lower = `leg_${endMatch[1]}_lower`;
      if (boneSet.has(lower) && jointByName.get(name)?.joint.parentId !== lower) return true;
    }
  }
  return false;
}

function smooth(u) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return u * u * (3 - 2 * u);
}

function phaseEnvelope(phase, u) {
  if (phase === 'enter') return smooth(u);
  if (phase === 'exit') return 1 - smooth(u);
  return 1;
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
  return null;
}

function hasBrokenArm(source, armKey) {
  if (!source) return false;
  if (Array.isArray(source) || source instanceof Set) {
    for (const part of source) {
      if (normalizeBrokenPart(part) === armKey) return true;
    }
  }
  return false;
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

function tryParseLimit(name, isMain, raw, source, diagnostics) {
  if (!isPlainRecord(raw) || hasDangerousOwnKey(raw)) {
    diagnostics.push(
      Object.freeze({
        scope: 'limits',
        target: name,
        reason: 'invalid_joint_limit',
        detail: `${source} limit for ${name} must be a plain object`,
      }),
    );
    return null;
  }
  const clean = {};
  for (const k of ['rx', 'ry', 'rz', 'bend']) {
    if (hasOwn(raw, k) && raw[k] !== undefined) clean[k] = raw[k];
  }
  try {
    return jointLimits(name, isMain, clean);
  } catch (err) {
    diagnostics.push(
      Object.freeze({
        scope: 'limits',
        target: name,
        reason: 'invalid_joint_limit',
        detail: `${source} invalid limit on ${name}: ${err.message}`,
      }),
    );
    return null;
  }
}

function validateAnchorAliases(raw) {
  if (raw === undefined || raw === null) return { ok: true, map: null, reason: null, badKey: null };
  if (!isPlainRecord(raw)) return { ok: false, map: null, reason: 'invalid_anchor_aliases', badKey: null };
  if (hasDangerousOwnKey(raw)) return { ok: false, map: null, reason: 'dangerous_key', badKey: null };
  const clean = {};
  for (const [from, to] of Object.entries(raw)) {
    if (!isSafeKey(from) || !isSafeKey(to)) {
      return {
        ok: false,
        map: null,
        reason: dangerousKeys.has(from) || dangerousKeys.has(to) ? 'dangerous_key' : 'invalid_anchor_aliases',
        badKey: from,
      };
    }
    if (forbiddenAliasPairs.has(`${from}->${to}`)) {
      return { ok: false, map: null, reason: 'disallowed_anchor_alias', badKey: from };
    }
    clean[from] = to;
  }
  return { ok: true, map: Object.freeze(clean), reason: null, badKey: null };
}

function inferChannel(name, role, side) {
  if (name === 'root' || role === 'wheel') return null;
  if (name === 'head') return 'head';
  if (role === 'neck') return 'neck';
  if (name === 'jaw' || name === 'beak_lower') return 'jaw';
  if (role === 'ear') return 'ears';
  if (role === 'arm' || role === 'hand') return side < 0 ? 'arm_L' : 'arm_R';
  if (/^(torso|chest|body|pelvis)$/.test(role)) return 'torso';
  if (/^(spine|segment)$/.test(role)) return 'spine';
  if (role === 'tail') return 'tail';
  if (role === 'wing') return 'wings';
  if (role === 'core') return 'core';
  if (/^(shell|carapace|mantle)$/.test(role)) return 'shell';
  if (/^(leg|front|hind|paw|hoof|foot)$/.test(role)) return 'legs';
  if (/^(antenna|pincer|chela|scythe|barbel|tentacle|fin|flipper|claw|vine|eyestalk)$/.test(role)) {
    return 'appendages';
  }
  return 'torso';
}

function classify(joint, index) {
  const key = joint.name;
  const role = key.split('_')[0];
  const segment = Number(key.match(/\d+/)?.[0] ?? 0);
  const fold = ({ shoulder: 0, inner: 1, wrist: 2, tip: 3, outer: 2 })[key.split('_').at(-1)] ?? 0;
  const side = joint.side ?? (/_(?:L|FL|BL)(?:_|$)/i.test(key) ? -1 : 1);
  const channel = inferChannel(key, role, side);
  const lowerBody = key === 'root' || /^(pelvis|leg|paw|hoof|foot|wheel)$/.test(role);
  return {
    joint,
    index,
    role,
    segment,
    side,
    fold,
    channel,
    channelIndex: channel ? (channelIndexMap.get(channel) ?? -1) : -1,
    lowerBody,
    isDuplicate: false,
    baseLimits: null,
    tuck: fold === 0 ? 0.48 : 0,
    rest: [0.82, -0.15, -2.48, 0.2][fold],
    stroke: [0.58, 0.24, 0.24, 0.18][fold],
    main: false,
    front: !/_B[RL]/i.test(key),
    end: /^(paw|hoof|foot)/.test(role),
    lower: key.endsWith('lower'),
    body: /^(body|pelvis|torso|chest|spine)$/.test(role),
    rear: role === 'pelvis',
    limb: /^(leg|arm|claw)$/.test(role),
  };
}

function idlePose(joint, role, idle, pulse, beat, share) {
  const r = joint.rotation;
  if ((role === 'head' || role === 'neck') && idle === 'preen') {
    r.y += pulse * 0.86 * share;
    r.z += pulse * 0.36 * share;
  }
  if (role === 'head') {
    switch (idle) {
      case 'graze': r.x += pulse * 0.63; break;
      case 'prowl': r.x += 0.2 * pulse; r.y += 0.18 * sin(beat); break;
      case 'perch': r.z += 0.19 * pulse; break;
      case 'guard': r.x -= 0.15 * pulse; break;
      case 'forage': r.x += pulse * (0.4 + 0.1 * sin(beat * 2)); break;
    }
  }
  if (idle === 'graze' && role === 'neck') r.x += 0.28 * pulse;
  if (idle === 'coil' && (role === 'tail' || role === 'segment')) r.y += 0.24 * pulse;
  if (idle === 'guard' && role === 'ear') r.z += 0.17 * pulse;
}

function clearPlain(obj) {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i += 1) delete obj[keys[i]];
}

function copySafeFields(src, dst) {
  if (!isPlainRecord(src) || hasDangerousOwnKey(src)) return false;
  const keys = Object.keys(src);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (dangerousKeys.has(k) || k === 'then' || hasOwnAccessor(src, k)) return false;
    dst[k] = src[k];
  }
  return true;
}

function mergeOccupied(baseOcc, claimedHands, dst) {
  clearPlain(dst);
  let hasAny = false;
  if (baseOcc) {
    if (Array.isArray(baseOcc) || baseOcc instanceof Set) {
      for (const item of baseOcc) {
        const h = normalizeHand(item);
        if (h) {
          dst[h] = true;
          hasAny = true;
        }
      }
    } else if (isPlainRecord(baseOcc) && !hasDangerousOwnKey(baseOcc)) {
      for (const [k, v] of Object.entries(baseOcc)) {
        if (!v) continue;
        const h = normalizeHand(k);
        if (h) {
          dst[h] = typeof v === 'string' ? v : true;
          hasAny = true;
        }
      }
    }
  }
  for (const h of claimedHands) {
    if (!hasOwn(dst, h)) {
      dst[h] = true;
      hasAny = true;
    }
  }
  if (!hasAny && baseOcc !== undefined) return dst;
  return hasAny ? dst : undefined;
}

function normalizeTargetVec3(raw, buf) {
  if (raw === undefined || raw === null) return raw;
  if (Array.isArray(raw)) {
    if (raw.length === 3 && Number.isFinite(raw[0]) && Number.isFinite(raw[1]) && Number.isFinite(raw[2])) {
      buf[0] = raw[0];
      buf[1] = raw[1];
      buf[2] = raw[2];
      return buf;
    }
    return raw;
  }
  if (ArrayBuffer.isView(raw) && !(raw instanceof DataView) && raw.length === 3) {
    if (Number.isFinite(raw[0]) && Number.isFinite(raw[1]) && Number.isFinite(raw[2])) {
      buf[0] = raw[0];
      buf[1] = raw[1];
      buf[2] = raw[2];
      return buf;
    }
    return raw;
  }
  if (isPlainRecord(raw) && !hasDangerousOwnKey(raw)) {
    const x = raw.x;
    const y = raw.y;
    const z = raw.z;
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
      buf[0] = x;
      buf[1] = y;
      buf[2] = z;
      return buf;
    }
  }
  return raw;
}

function parseMaskValue(raw) {
  if (typeof raw === 'boolean') return raw ? 1 : 0;
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 && raw <= 1) return raw;
  return null;
}

function fillCallerMask(rawMask, joints, out) {
  const n = joints.length;
  if (rawMask === undefined || rawMask === null || rawMask === true) {
    out.fill(1);
    return { ok: true, reason: null };
  }
  if (rawMask === false) {
    out.fill(0);
    return { ok: true, reason: null };
  }
  if (ArrayBuffer.isView(rawMask) && !(rawMask instanceof DataView)) {
    for (let i = 0; i < rawMask.length; i += 1) {
      const v = rawMask[i];
      if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1) {
        return { ok: false, reason: 'invalid_mask' };
      }
    }
    for (let i = 0; i < n; i += 1) out[i] = i < rawMask.length ? rawMask[i] : 0;
    return { ok: true, reason: null };
  }
  if (rawMask instanceof Set || Array.isArray(rawMask)) {
    const items = Array.isArray(rawMask) ? rawMask : [...rawMask];
    if (items.length === 0) {
      out.fill(0);
      return { ok: true, reason: null };
    }
    const allStrings = items.every((v) => typeof v === 'string');
    if (allStrings) {
      const set = new Set();
      for (const item of items) {
        if (!isSafeKey(item)) {
          return { ok: false, reason: dangerousKeys.has(item) ? 'dangerous_key' : 'invalid_mask' };
        }
        set.add(item);
      }
      for (let i = 0; i < n; i += 1) {
        const b = joints[i];
        out[i] = set.has(b.joint.name) || (b.channel && set.has(b.channel)) ? 1 : 0;
      }
      return { ok: true, reason: null };
    }
    const allBoolOrUnit = Array.isArray(rawMask) && items.length === n && items.every((v) => parseMaskValue(v) !== null);
    if (allBoolOrUnit) {
      for (let i = 0; i < n; i += 1) out[i] = parseMaskValue(items[i]);
      return { ok: true, reason: null };
    }
    const chSet = new Set();
    const idxSet = new Set();
    for (const item of items) {
      if (isSafeKey(item)) chSet.add(item);
      else if (Number.isSafeInteger(item) && item >= 0) idxSet.add(item);
      else return { ok: false, reason: 'invalid_mask' };
    }
    for (let i = 0; i < n; i += 1) {
      const b = joints[i];
      out[i] = idxSet.has(i) || chSet.has(b.joint.name) || (b.channel && chSet.has(b.channel)) ? 1 : 0;
    }
    return { ok: true, reason: null };
  }
  if (!isPlainRecord(rawMask)) return { ok: false, reason: 'invalid_mask' };
  if (hasDangerousOwnKey(rawMask)) return { ok: false, reason: 'dangerous_key' };
  const keys = Object.keys(rawMask);
  if (keys.length === 0) {
    out.fill(1);
    return { ok: true, reason: null };
  }
  for (let i = 0; i < keys.length; i += 1) {
    if (hasOwnAccessor(rawMask, keys[i])) return { ok: false, reason: 'invalid_mask' };
  }
  const hasStructured = keys.some((k) =>
    k === 'allow' || k === 'deny' || k === 'include' || k === 'exclude' ||
    k === 'channels' || k === 'joints' || k === 'defaultWeight');
  if (hasStructured) {
    const allowedStructured = new Set(['allow', 'deny', 'include', 'exclude', 'channels', 'joints', 'defaultWeight']);
    for (const k of keys) {
      if (!allowedStructured.has(k)) return { ok: false, reason: 'invalid_mask' };
    }
    const incRaw = rawMask.allow !== undefined ? rawMask.allow : rawMask.include;
    const excRaw = rawMask.deny !== undefined ? rawMask.deny : rawMask.exclude;
    let defaultWeight = incRaw !== undefined ? 0 : 1;
    if (rawMask.defaultWeight !== undefined) {
      const dw = parseMaskValue(rawMask.defaultWeight);
      if (dw === null) return { ok: false, reason: 'invalid_mask' };
      defaultWeight = dw;
    }
    let incSet = null;
    if (incRaw !== undefined && incRaw !== null) {
      if (!Array.isArray(incRaw) && !(incRaw instanceof Set)) return { ok: false, reason: 'invalid_mask' };
      incSet = new Set(incRaw);
    }
    let excSet = null;
    if (excRaw !== undefined && excRaw !== null) {
      if (!Array.isArray(excRaw) && !(excRaw instanceof Set)) return { ok: false, reason: 'invalid_mask' };
      excSet = new Set(excRaw);
    }
    let chMap = null;
    if (rawMask.channels !== undefined) {
      if (!isPlainRecord(rawMask.channels) || hasDangerousOwnKey(rawMask.channels)) {
        return { ok: false, reason: 'invalid_mask' };
      }
      chMap = new Map();
      for (const [ck, cv] of Object.entries(rawMask.channels)) {
        const pv = parseMaskValue(cv);
        if (pv === null) return { ok: false, reason: 'invalid_mask' };
        chMap.set(ck, pv);
      }
    }
    let jMap = null;
    let jTyped = null;
    if (rawMask.joints !== undefined) {
      if (ArrayBuffer.isView(rawMask.joints) && !(rawMask.joints instanceof DataView)) {
        for (let i = 0; i < rawMask.joints.length; i += 1) {
          if (parseMaskValue(rawMask.joints[i]) === null) return { ok: false, reason: 'invalid_mask' };
        }
        jTyped = rawMask.joints;
      } else if (isPlainRecord(rawMask.joints) && !hasDangerousOwnKey(rawMask.joints)) {
        jMap = new Map();
        for (const [jk, jv] of Object.entries(rawMask.joints)) {
          const pv = parseMaskValue(jv);
          if (pv === null) return { ok: false, reason: 'invalid_mask' };
          jMap.set(jk, pv);
        }
      } else {
        return { ok: false, reason: 'invalid_mask' };
      }
    }
    for (let i = 0; i < n; i += 1) {
      const b = joints[i];
      const name = b.joint.name;
      const ch = b.channel;
      let w = defaultWeight;
      if (incSet) w = incSet.has(name) || (ch && incSet.has(ch)) || incSet.has(i) ? 1 : 0;
      if (chMap && ch && chMap.has(ch)) w = chMap.get(ch);
      if (jTyped && i < jTyped.length) w *= jTyped[i];
      if (jMap) {
        if (jMap.has(name)) w *= jMap.get(name);
        else if (jMap.has(String(i))) w *= jMap.get(String(i));
      }
      if (excSet && (excSet.has(name) || (ch && excSet.has(ch)) || excSet.has(i))) w = 0;
      out[i] = w;
    }
    return { ok: true, reason: null };
  }
  const map = new Map();
  let hasPositive = false;
  for (const k of keys) {
    if (!isSafeKey(k)) return { ok: false, reason: 'invalid_mask' };
    const pv = parseMaskValue(rawMask[k]);
    if (pv === null) return { ok: false, reason: 'invalid_mask' };
    if (pv > 0) hasPositive = true;
    map.set(k, pv);
  }
  const def = hasPositive ? 0 : 1;
  for (let i = 0; i < n; i += 1) {
    const b = joints[i];
    if (map.has(b.joint.name)) out[i] = map.get(b.joint.name);
    else if (b.channel && map.has(b.channel)) out[i] = map.get(b.channel);
    else out[i] = def;
  }
  return { ok: true, reason: null };
}

function hasExplicitCompositionParams(params) {
  if (!params || typeof params !== 'object') return false;
  return (
    params.overlays !== undefined ||
    params.overlay !== undefined ||
    params.cue !== undefined ||
    params.cues !== undefined ||
    params.primitive !== undefined ||
    params.interrupt !== undefined ||
    params.clearOverlays === true
  );
}

function isLayerKey(key) {
  if (!isSafeKey(key)) return false;
  const cat = creatureVocabulary.categoryOf(key);
  return cat === 'primitive' || cat === 'conditional' || cat === 'variant' || cat === 'legacy_wrapper';
}

function computeDistanceSqFromMatrix(at, m, goal) {
  const x = at[0];
  const y = at[1];
  const z = at[2];
  const wx = m[0] * x + m[4] * y + m[8] * z + m[12];
  const wy = m[1] * x + m[5] * y + m[9] * z + m[13];
  const wz = m[2] * x + m[6] * y + m[10] * z + m[14];
  const dx = wx - goal[0];
  const dy = wy - goal[1];
  const dz = wz - goal[2];
  return dx * dx + dy * dy + dz * dz;
}

/** Sample the original five-state solver first. No accumulation into the previous pose. */
export class CreatureMotionDriver {
  constructor(handle, profile, instanceId = handle.assetId, pace = 5) {
    this.handle = handle;
    this.base = handle.animate.bind(handle);
    this._profile = isPlainRecord(profile) ? profile : empty;
    this.dna = motionDNA(profile ?? empty, handle.archetype);
    const rawValues = Object.values(handle.joints);
    this.joints = rawValues.map((joint, idx) => classify(joint, idx));
    this.action = new ActionPose();
    const roots = this.joints.filter((b) => b.joint.parentId === 'root');
    const main =
      roots.find((b) => b.joint.main) ??
      roots.find((b) => b.body) ??
      roots[0] ??
      this.joints.find((b) => b.body && b.joint.parentId == null);
    const trunks = this.joints.filter((b) => b.body);
    const waves = this.joints.filter((b) => /^(tail|spine|segment)$/.test(b.role) && b !== main);
    const total = waves.reduce((n, b) => n + b.segment + 1, 0);
    const seenJoints = new Set();
    this._uniqueJoints = [];
    this._rootIndex = -1;
    this._mainName = main?.joint.name ?? null;
    for (const b of this.joints) {
      const j = b.joint;
      if (j.name === 'root') this._rootIndex = b.index;
      if (seenJoints.has(j)) b.isDuplicate = true;
      else {
        seenJoints.add(j);
        this._uniqueJoints.push(j);
      }
      b.main = j.main = b === main;
      b.share = j.neckShare ?? (b.body ? 1 / trunks.length : 1);
      b.sweepShare = (b.segment + 1) / (total || 1);
      j.limits ??= jointLimits(j.name, j.main);
      b.baseLimits = j.limits;
    }
    this.phase = phaseFor(instanceId);
    this.instanceId = instanceId;
    this.pace = pace;
    this.last = -Infinity;
    this.start = 0;
    this.clip = null;
    this.requestedClip = null;
    this.disposed = false;
    this.motionState = undefined;
    this.jointByName = new Map();
    for (const b of this.joints) {
      if (!this.jointByName.has(b.joint.name)) this.jointByName.set(b.joint.name, b);
    }
    this.actionBindings = new Map();
    this.actionAliases = new Map();
    this.bodyBinding = null;
    this._compileCount = 0;
    this._cachedAvailableActions = null;
    this._cachedLegacyWrappers = null;
    this._cachedHandleBodyBinding = undefined;
    this._cachedSockets = undefined;
    this._cachedSocketMapSnapshot = null;
    this._cachedAnchors = undefined;
    this._cachedOrientedTorso = undefined;
    this._cachedIndependentEars = undefined;
    this._dupBilateral = new Set();
    this._brokenChains = new Set();
    this._solverBinding = null;
    this._solverBindingNoDynamic = null;
    this._staticEquipment = undefined;
    this._staticAuthSkills = undefined;
    this._staticBrokenParts = undefined;
    this._staticOccupiedHands = undefined;
    this._anchorAliases = null;
    this._anchorAliasDiagnostics = emptyArray;
    this._anchorById = new Map();
    this._capabilities = null;

    // Pre-allocated per-instance scratch buffers (zero per-frame bone table allocations).
    const n = this.joints.length;
    this._basePose = new Float64Array(n * 3);
    const habitRot = Object.create(null);
    const fkRot = Object.create(null);
    for (let i = 0; i < n; i += 1) {
      const name = this.joints[i].joint.name;
      habitRot[name] = [0, 0, 0];
      fkRot[name] = [0, 0, 0];
    }
    this._habitBasePose = { mainDelta: [0, 0, 0], rotation: habitRot };
    this._fkPose = { mainDelta: [0, 0, 0], rotation: fkRot };
    this._fkNodes = Object.create(null);
    this._hasPivots = false;
    this._callerMask = new Float32Array(n);
    this._maskArray = new Float32Array(n);
    this._equipMask = {};
    this._accumRx = new Float64Array(n);
    this._accumRy = new Float64Array(n);
    this._accumRz = new Float64Array(n);
    this._accumW = new Float64Array(n);
    this._jointTouched = new Uint8Array(n);
    this._stageIdx = new Int32Array(n);
    this._stageSlot = new Int32Array(n).fill(-1);
    this._stageRx = new Float64Array(n);
    this._stageRy = new Float64Array(n);
    this._stageRz = new Float64Array(n);
    this._stageW = new Float64Array(n);
    this._stageLen = 0;
    this._stageInvalid = false;
    this._stageInvalidReason = null;
    this._targetBuf = [0, 0, 0];
    this._habitTargetBuf = [0, 0, 0];
    this._mergedOccupied = {};
    this._claimedHands = new Set();
    this._scratchOut = {
      add: (jointIndex, rx, ry, rz, weight) => {
        if (this._stageInvalid) return;
        if (!Number.isInteger(jointIndex) || jointIndex < 0 || jointIndex >= n) {
          this._stageInvalid = true;
          this._stageInvalidReason = 'invalid_joint_index';
          return;
        }
        if (jointIndex === this._rootIndex) {
          this._stageInvalid = true;
          this._stageInvalidReason = 'root_write_forbidden';
          return;
        }
        if (
          typeof rx !== 'number' || !Number.isFinite(rx) ||
          typeof ry !== 'number' || !Number.isFinite(ry) ||
          typeof rz !== 'number' || !Number.isFinite(rz) ||
          typeof weight !== 'number' || !Number.isFinite(weight) ||
          weight < 0 || weight > 1
        ) {
          this._stageInvalid = true;
          this._stageInvalidReason = 'non_finite_pose';
          return;
        }
        if (weight === 0) return;
        const slot = this._stageSlot[jointIndex];
        if (slot >= 0) {
          this._stageRx[slot] += rx;
          this._stageRy[slot] += ry;
          this._stageRz[slot] += rz;
          if (weight > this._stageW[slot]) this._stageW[slot] = weight;
          return;
        }
        const at = this._stageLen;
        this._stageSlot[jointIndex] = at;
        this._stageIdx[at] = jointIndex;
        this._stageRx[at] = rx;
        this._stageRy[at] = ry;
        this._stageRz[at] = rz;
        this._stageW[at] = weight;
        this._stageLen = at + 1;
      },
    };
    this._socialCtx = {};
    this._socialInput = {
      key: '',
      binding: null,
      basePose: this._basePose,
      baseClip: undefined,
      phase: 'hold',
      u: 0,
      weight: 1,
      mask: this._maskArray,
      targetLocal: undefined,
      surface: undefined,
      timeline: undefined,
      context: this._socialCtx,
    };
    this._habitCtx = {};
    this._habitInput = {
      key: '',
      binding: null,
      basePose: this._basePose,
      baseClip: undefined,
      phase: 'hold',
      u: 0,
      weight: 1,
      mask: this._maskArray,
      targetLocal: undefined,
      surface: undefined,
      timeline: undefined,
      context: this._habitCtx,
      phaseRad: 0,
      supports: undefined,
      maxResidualM: undefined,
      maxFootDriftM: undefined,
      occupiedHands: undefined,
      allowPreviewGauge: undefined,
    };
    this._equipCtx = {};
    this._equipInput = {
      key: '',
      binding: null,
      basePose: this._basePose,
      phase: 'hold',
      u: 0,
      weight: 1,
      mask: undefined,
      targetLocal: undefined,
      timeline: undefined,
      context: this._equipCtx,
      equipment: undefined,
      authorizedSkills: undefined,
      brokenParts: undefined,
      occupiedHands: undefined,
      skillId: undefined,
      handAction: undefined,
    };
    this._exitTimeline = {
      startMs: 0,
      activeAtMs: 0,
      recoverAtMs: 0,
      endMs: 1,
      elapsedMs: 0,
    };
    this._phaseCtx = {
      elapsed: 0,
      phaseRad: undefined,
    };
    this._activeOverlays = new Map();
    this._prevOverlayT = -Infinity;
    this._lastOverlaySig = '';
    this._overlaysChanged = false;
    this._finishOptions = {
      applyOverlays: null,
      anchorAliases: undefined,
      composition: undefined,
    };

    if (handle.bodyBinding) this.setBodyBinding(handle.bodyBinding);
    else this._rebuildCapabilities();
  }

  get compileCount() {
    return this._compileCount;
  }

  get capabilities() {
    this._syncHandleReferences();
    return this._capabilities;
  }

  setBodyBinding(binding) {
    this.actionBindings.clear();
    this.actionAliases.clear();
    if (binding !== null && binding !== undefined && (!isPlainRecord(binding) || hasDangerousOwnKey(binding))) {
      this.bodyBinding = null;
      this._cachedHandleBodyBinding = this.handle.bodyBinding;
      this._overlaysChanged = true;
      this._rebuildCapabilities();
      return;
    }
    this.bodyBinding = binding ?? null;
    this._cachedHandleBodyBinding = this.handle.bodyBinding;
    const mappings = this.bodyBinding?.actions?.mappings;
    if (mappings && typeof mappings === 'object' && !hasDangerousOwnKey(mappings)) {
      const hasArm = (side) => {
        const upper = `arm_${side}_upper`;
        const lower = `arm_${side}_lower`;
        return this.jointByName.has(upper) && this.jointByName.get(lower)?.joint.parentId === upper;
      };
      for (const [id, mapping] of Object.entries(mappings)) {
        if (!mapping || typeof mapping !== 'object' || dangerousKeys.has(id)) continue;
        const reqJoints = mapping.requiredJoints ?? [];
        const reqChains = mapping.requiredChains ?? [];
        if (reqJoints.some((name) => !this.jointByName.has(name))) continue;
        if (
          reqChains.some((chain) =>
            chain.some(
              (name, i) =>
                !this.jointByName.has(name) || (i > 0 && this.jointByName.get(name).joint.parentId !== chain[i - 1]),
            ),
          )
        ) {
          continue;
        }
        const variant = mapping.variant ?? null;
        if (variant === 'alert' && (!this.jointByName.has('head') || !mapping.hearing)) continue;
        if (variant && variant.startsWith('attack_') && (!hasOwn(variantNames, variant) || !hasArm('R'))) continue;
        const dna = mapping.timing ? Object.freeze({ ...this.dna, ...mapping.timing }) : this.dna;
        const shield = Boolean(mapping.shield) && hasArm('L');
        this.actionBindings.set(id, Object.freeze({ ...mapping, dna, shield }));
        for (const alias of mapping.aliases ?? []) {
          if (isSafeKey(alias)) this.actionAliases.set(alias, id);
        }
      }
    }
    this._overlaysChanged = true;
    this._rebuildCapabilities();
  }

  _syncHandleReferences() {
    if (this.handle.bodyBinding !== this._cachedHandleBodyBinding) {
      if (this.handle.bodyBinding && this.handle.bodyBinding !== this.bodyBinding) {
        this.setBodyBinding(this.handle.bodyBinding);
        return;
      }
      this._cachedHandleBodyBinding = this.handle.bodyBinding;
    }
    const sockets = this.handle.sockets;
    let socketsChanged = sockets !== this._cachedSockets;
    if (!socketsChanged && sockets instanceof Map) {
      const prev = this._cachedSocketMapSnapshot;
      if (!prev || sockets.size !== prev.length) {
        socketsChanged = true;
      } else {
        for (let i = 0; i < prev.length; i += 1) {
          const pair = prev[i];
          if (!Map.prototype.has.call(sockets, pair[0]) || Map.prototype.get.call(sockets, pair[0]) !== pair[1]) {
            socketsChanged = true;
            break;
          }
        }
      }
    }
    if (
      this.handle.availableActions !== this._cachedAvailableActions ||
      this.handle.legacyWrappers !== this._cachedLegacyWrappers ||
      socketsChanged ||
      this.handle.anchors !== this._cachedAnchors ||
      this.handle.orientedTorso !== this._cachedOrientedTorso ||
      this.handle.independentEars !== this._cachedIndependentEars
    ) {
      this._rebuildCapabilities();
    }
  }

  _rebuildCapabilities() {
    this._compileCount += 1;
    const handle = this.handle;
    const binding = this.bodyBinding;
    const variants = handle.variants;
    const motionFit = handle.motionFit ?? binding?.motionFit ?? null;
    this._cachedAvailableActions = handle.availableActions;
    this._cachedLegacyWrappers = handle.legacyWrappers;
    this._cachedHandleBodyBinding = handle.bodyBinding;
    this._cachedSockets = handle.sockets;
    this._cachedSocketMapSnapshot = handle.sockets instanceof Map ? [...Map.prototype.entries.call(handle.sockets)] : null;
    this._cachedAnchors = handle.anchors;
    this._cachedOrientedTorso = handle.orientedTorso;
    this._cachedIndependentEars = handle.independentEars;

    const limitsDiagnostics = [];
    const jointLimitsCompat = [];
    if (Array.isArray(handle.limitsDiagnostics)) {
      for (const row of handle.limitsDiagnostics) limitsDiagnostics.push(row);
    }
    if (Array.isArray(handle.jointLimitsCompat)) {
      for (const row of handle.jointLimitsCompat) jointLimitsCompat.push(row);
    }
    if (Array.isArray(binding?.skeleton?.jointLimitsCompat)) {
      for (const row of binding.skeleton.jointLimitsCompat) jointLimitsCompat.push(row);
    }

    // Collect effective joint limits with strict tighter-intersection semantics.
    const effectiveLimits = new Map();
    for (const b of this.joints) {
      effectiveLimits.set(b.joint.name, b.baseLimits);
    }
    const applyLimitMap = (rawMap, source, isLegacy) => {
      if (rawMap === undefined) return;
      if (!isPlainRecord(rawMap)) {
        limitsDiagnostics.push(
          Object.freeze({
            scope: 'limits',
            target: null,
            reason: isLegacy ? 'invalid_joint_limits' : 'invalid_limits',
            detail: `${source} must be a plain object`,
          }),
        );
        return;
      }
      if (hasDangerousOwnKey(rawMap)) {
        limitsDiagnostics.push(
          Object.freeze({
            scope: 'limits',
            target: null,
            reason: 'dangerous_key',
            detail: `${source} contains forbidden property`,
          }),
        );
        return;
      }
      for (const [name, raw] of Object.entries(rawMap)) {
        if (!isSafeKey(name)) continue;
        const bone = this.jointByName.get(name);
        if (!bone) {
          if (isLegacy) {
            limitsDiagnostics.push(
              Object.freeze({
                scope: 'limits',
                target: name,
                reason: 'legacy_joint_limits_alias',
                detail: `${source} targets missing bone ${name}`,
              }),
            );
            jointLimitsCompat.push(Object.freeze({ joint: name, source, status: 'missing_bone' }));
          }
          continue;
        }
        const parsed = tryParseLimit(name, bone.main, raw, source, limitsDiagnostics);
        if (!parsed) continue;
        if (isLegacy) {
          limitsDiagnostics.push(
            Object.freeze({
              scope: 'limits',
              target: name,
              reason: 'legacy_joint_limits_alias',
              detail: `${source} uses deprecated jointLimits; migrate to limits`,
            }),
          );
        }
        const prev = effectiveLimits.get(name);
        if (!prev) {
          effectiveLimits.set(name, parsed);
          if (isLegacy) jointLimitsCompat.push(Object.freeze({ joint: name, source, status: 'adopted' }));
        } else if (!limitsEqual(prev, parsed)) {
          const tight = intersectLimits(prev, parsed);
          effectiveLimits.set(name, tight);
          limitsDiagnostics.push(
            Object.freeze({
              scope: 'limits',
              target: name,
              reason: 'conflicting_joint_limits',
              detail: `${source} conflicts with canonical limits on ${name}; keeping tighter intersection`,
            }),
          );
          if (isLegacy) jointLimitsCompat.push(Object.freeze({ joint: name, source, status: 'clamped_conflict' }));
        } else if (isLegacy) {
          jointLimitsCompat.push(Object.freeze({ joint: name, source, status: 'matched' }));
        }
      }
    };
    if (this._profile?.limits !== undefined) applyLimitMap(this._profile.limits, 'profile.limits', false);
    if (this._profile?.jointLimits !== undefined) applyLimitMap(this._profile.jointLimits, 'profile.jointLimits', true);
    if (binding?.skeleton?.limits !== undefined) {
      applyLimitMap(binding.skeleton.limits, 'binding.skeleton.limits', false);
    }
    if (binding?.limits !== undefined) applyLimitMap(binding.limits, 'binding.limits', false);
    if (binding?.jointLimits !== undefined) applyLimitMap(binding.jointLimits, 'binding.jointLimits', true);

    for (const b of this.joints) {
      b.joint.limits = effectiveLimits.get(b.joint.name) ?? b.baseLimits;
      b.channel = inferChannel(b.joint.name, b.role, b.side);
      b.channelIndex = b.channel ? (channelIndexMap.get(b.channel) ?? -1) : -1;
    }

    // Detect duplicate bilateral references on the handle map/array itself.
    const dupSet = new Set();
    const brokenSet = new Set();
    const emptySet = new Set();
    if (Array.isArray(binding?.skeleton?.duplicateBilateral)) {
      for (const item of binding.skeleton.duplicateBilateral) dupSet.add(item);
    }
    if (Array.isArray(binding?.skeleton?.brokenChains)) {
      for (const item of binding.skeleton.brokenChains) brokenSet.add(item);
    }
    if (Array.isArray(binding?.skeleton?.emptyBones)) {
      for (const item of binding.skeleton.emptyBones) emptySet.add(item);
    }
    const rawJoints = handle.joints;
    const rawIsMap = rawJoints && typeof rawJoints === 'object' && !Array.isArray(rawJoints);
    if (rawIsMap) {
      const sameRef = (a, b) => hasOwn(rawJoints, a) && hasOwn(rawJoints, b) && rawJoints[a] && rawJoints[a] === rawJoints[b];
      if (sameRef('ear_L', 'ear_R')) dupSet.add('ears');
      if (
        sameRef('arm_L_upper', 'arm_R_upper') ||
        sameRef('arm_L_lower', 'arm_R_lower') ||
        sameRef('arm_L_upper', 'arm_R_lower') ||
        sameRef('arm_L_lower', 'arm_R_upper')
      ) {
        dupSet.add('arms');
        dupSet.add('arm_L');
        dupSet.add('arm_R');
      }
      if (
        sameRef('wing_L', 'wing_R') ||
        sameRef('wing_L_shoulder', 'wing_R_shoulder') ||
        sameRef('wing_L_inner', 'wing_R_inner') ||
        sameRef('wing_L_wrist', 'wing_R_wrist') ||
        sameRef('wing_L_tip', 'wing_R_tip')
      ) {
        dupSet.add('wings');
        dupSet.add('wing_L');
        dupSet.add('wing_R');
      }
      for (const [leftTag, rightTag, isHind] of [['L', 'R', true], ['FL', 'FR', false], ['BL', 'BR', true]]) {
        const leftKey = `leg_${leftTag}`;
        const rightKey = `leg_${rightTag}`;
        if (
          sameRef(`${leftKey}_upper`, `${rightKey}_upper`) ||
          sameRef(`${leftKey}_lower`, `${rightKey}_lower`) ||
          sameRef(`${leftKey}_upper`, `${rightKey}_lower`) ||
          sameRef(`${leftKey}_lower`, `${rightKey}_upper`) ||
          sameRef(`foot_${leftTag}`, `foot_${rightTag}`) ||
          sameRef(`paw_${leftTag}`, `paw_${rightTag}`) ||
          sameRef(`hoof_${leftTag}`, `hoof_${rightTag}`)
        ) {
          dupSet.add(leftKey);
          dupSet.add(rightKey);
          dupSet.add('legs');
          if (isHind) dupSet.add('hind_legs');
        }
      }
    }

    // Verify explicit chains (from bodyBinding or handle) against actual skeleton joints.
    const rawChains = isPlainRecord(binding?.chains)
      ? binding.chains
      : isPlainRecord(handle.chains)
        ? handle.chains
        : null;
    const isCompiledBodyBinding = Boolean(
      binding && rawChains === binding.chains && isPlainRecord(binding.skeleton) && Array.isArray(binding.skeleton.joints),
    );
    let chainsObj = null;
    const setChainNull = (ck) => {
      chainsObj ??= {};
      chainsObj[ck] = null;
    };
    const compositeDeferred = [];
    if (rawChains && !hasDangerousOwnKey(rawChains)) {
      chainsObj = {};
      const keys = Object.keys(rawChains);
      for (let ki = 0; ki < keys.length; ki += 1) {
        const ck = keys[ki];
        if (!isSafeKey(ck)) continue;
        const prop = readOwnData(rawChains, ck);
        if (!prop.ok) continue;
        const val = prop.value;
        if (compositeChains.has(ck)) {
          compositeDeferred.push([ck, val]);
          continue;
        }
        if (val === null || val === false) {
          chainsObj[ck] = null;
          continue;
        }
        if (val === true) {
          chainsObj[ck] = true;
          continue;
        }
        if (!Array.isArray(val) || val.length === 0) {
          chainsObj[ck] = null;
          continue;
        }
        const checkParent = ck !== 'appendages';
        let ok = true;
        let broken = false;
        const seenNames = new Set();
        const seenNodes = new Set();
        const verified = [];
        for (let i = 0; i < val.length; i += 1) {
          const boneName = val[i];
          const bone = isSafeKey(boneName) ? this.jointByName.get(boneName) : null;
          if (!bone || emptySet.has(boneName)) {
            ok = false;
            break;
          }
          if (seenNames.has(boneName) || seenNodes.has(bone.joint)) {
            ok = false;
            broken = true;
            break;
          }
          if (i > 0 && checkParent && bone.joint.parentId !== val[i - 1]) {
            ok = false;
            broken = true;
            break;
          }
          seenNames.add(boneName);
          seenNodes.add(bone.joint);
          verified.push(boneName);
        }
        if (ok) {
          chainsObj[ck] = Object.freeze(verified);
        } else {
          chainsObj[ck] = null;
          if (broken) brokenSet.add(ck);
        }
      }
      // Bilateral overlap check on explicit individual chains (name or underlying joint reference).
      const overlaps = (a, b) => {
        if (!Array.isArray(a) || !Array.isArray(b)) return false;
        const bNames = new Set(b);
        const bNodes = new Set(b.map((x) => this.jointByName.get(x)?.joint ?? x));
        for (let i = 0; i < a.length; i += 1) {
          const name = a[i];
          if (bNames.has(name) || bNodes.has(this.jointByName.get(name)?.joint ?? name)) return true;
        }
        return false;
      };
      for (let pi = 0; pi < bilateralPairs.length; pi += 1) {
        const [leftKey, rightKey, pairKey, isHind] = bilateralPairs[pi];
        if (overlaps(chainsObj[leftKey], chainsObj[rightKey])) {
          dupSet.add(pairKey);
          dupSet.add(leftKey);
          dupSet.add(rightKey);
          chainsObj[leftKey] = null;
          chainsObj[rightKey] = null;
          chainsObj[pairKey] = null;
          if (isHind) {
            dupSet.add('hind_legs');
            chainsObj.hind_legs = null;
          }
        }
      }
      // Verify composite collection keys (legs, hind_legs, arms, ears, wings) separately
      // from linear parent-child chains while rejecting missing, broken, or duplicated bones.
      for (let ci = 0; ci < compositeDeferred.length; ci += 1) {
        const [ck, val] = compositeDeferred[ci];
        if (val === null || val === false) {
          chainsObj[ck] = null;
          continue;
        }
        if (val === true) {
          chainsObj[ck] = dupSet.has(ck) || brokenSet.has(ck) ? null : true;
          continue;
        }
        if (!Array.isArray(val) || val.length === 0) {
          chainsObj[ck] = null;
          continue;
        }
        let missing = false;
        let duplicated = false;
        const seenNames = new Set();
        const seenNodes = new Set();
        const verified = [];
        for (let i = 0; i < val.length; i += 1) {
          const boneName = val[i];
          const bone = isSafeKey(boneName) ? this.jointByName.get(boneName) : null;
          if (!bone || emptySet.has(boneName)) {
            missing = true;
            break;
          }
          if (seenNames.has(boneName) || seenNodes.has(bone.joint)) {
            duplicated = true;
            break;
          }
          seenNames.add(boneName);
          seenNodes.add(bone.joint);
          verified.push(boneName);
        }
        if (duplicated) {
          dupSet.add(ck);
          chainsObj[ck] = null;
          continue;
        }
        if (missing) {
          chainsObj[ck] = null;
          continue;
        }
        const members = compositeMemberKeys[ck];
        if (dupSet.has(ck) || members.some((m) => dupSet.has(m))) {
          dupSet.add(ck);
          chainsObj[ck] = null;
          continue;
        }
        if (brokenSet.has(ck) || members.some((m) => brokenSet.has(m))) {
          brokenSet.add(ck);
          chainsObj[ck] = null;
          continue;
        }
        if (hasBrokenSubchainInSet(seenNames, this.jointByName)) {
          brokenSet.add(ck);
          chainsObj[ck] = null;
          continue;
        }
        const hasExplicitMembers = members.some((m) => hasOwn(rawChains, m));
        if (hasExplicitMembers) {
          const isStrictPair = ck === 'ears' || ck === 'arms' || ck === 'wings';
          if (isStrictPair && members.some((m) => hasOwn(rawChains, m) && !Array.isArray(chainsObj[m]) && chainsObj[m] !== true)) {
            chainsObj[ck] = null;
            continue;
          }
          const memberBoneSet = new Set();
          let validMemberCount = 0;
          for (let mi = 0; mi < members.length; mi += 1) {
            const list = chainsObj[members[mi]];
            if (!Array.isArray(list)) continue;
            validMemberCount += 1;
            for (let bi = 0; bi < list.length; bi += 1) memberBoneSet.add(list[bi]);
          }
          const allowExtraRawLegs = isCompiledBodyBinding && ck === 'legs';
          const allCovered = verified.every((b) => memberBoneSet.has(b) || (allowExtraRawLegs && /^leg_/.test(b)));
          if (!allCovered || verified.length < 2 || (!isStrictPair && validMemberCount > 0 && validMemberCount < 2 && !allowExtraRawLegs)) {
            chainsObj[ck] = null;
            continue;
          }
          if (isStrictPair) {
            const leftList = Array.isArray(chainsObj[members[0]]) ? chainsObj[members[0]] : null;
            const rightList = Array.isArray(chainsObj[members[1]]) ? chainsObj[members[1]] : null;
            if ((leftList && !leftList.some((b) => seenNames.has(b))) || (rightList && !rightList.some((b) => seenNames.has(b)))) {
              chainsObj[ck] = null;
              continue;
            }
          }
          chainsObj[ck] = Object.freeze(verified);
        } else if (isCompiledBodyBinding && verified.length >= 2) {
          chainsObj[ck] = Object.freeze(verified);
        } else if (isContiguousChain(verified, this.jointByName)) {
          chainsObj[ck] = Object.freeze(verified);
        } else {
          brokenSet.add(ck);
          chainsObj[ck] = null;
        }
      }
    }
    // Propagate member broken/duplicate flags to their enclosing composite keys.
    for (let pi = 0; pi < bilateralPairs.length; pi += 1) {
      const [leftKey, rightKey, pairKey, isHind] = bilateralPairs[pi];
      if (dupSet.has(leftKey) || dupSet.has(rightKey)) {
        dupSet.add(pairKey);
        if (isHind) dupSet.add('hind_legs');
      }
      if (brokenSet.has(leftKey) || brokenSet.has(rightKey)) {
        brokenSet.add(pairKey);
        if (isHind) brokenSet.add('hind_legs');
      }
    }
    for (const ck of dupSet) setChainNull(ck);
    for (const ck of brokenSet) setChainNull(ck);

    // Also tag channel overrides from explicit verified chains.
    if (chainsObj) {
      const tag = (list, ch) => {
        if (!Array.isArray(list)) return;
        const idx = channelIndexMap.get(ch) ?? -1;
        for (const name of list) {
          const b = this.jointByName.get(name);
          if (b && b.joint.name !== 'root') {
            b.channel = ch;
            b.channelIndex = idx;
          }
        }
      };
      tag(chainsObj.shell, 'shell');
      tag(chainsObj.core, 'core');
      tag(chainsObj.wing_L, 'wings');
      tag(chainsObj.wing_R, 'wings');
      tag(chainsObj.arm_L, 'arm_L');
      tag(chainsObj.arm_R, 'arm_R');
      tag(chainsObj.appendages, 'appendages');
    }

    // Build frozen indexed joint list and FK lookup cache.
    const byName = {};
    const frozenJoints = [];
    this._fkNodes = Object.create(null);
    let hasPivots = false;
    for (let i = 0; i < this.joints.length; i += 1) {
      const b = this.joints[i];
      const j = b.joint;
      const name = j.name;
      if (!hasOwn(byName, name)) byName[name] = i;
      const pIdx = j.parentId && this.jointByName.has(j.parentId) ? this.jointByName.get(j.parentId).index : -1;
      const piv = j.pivotLocal
        ? Object.freeze([j.pivotLocal.x ?? 0, j.pivotLocal.y ?? 0, j.pivotLocal.z ?? 0])
        : Object.freeze([0, 0, 0]);
      if (j.pivotLocal && name !== 'root') hasPivots = true;
      const isEmpty = emptySet.has(name);
      frozenJoints.push(
        Object.freeze({
          index: i,
          name,
          main: Boolean(b.main),
          limits: j.limits,
          parentIndex: pIdx,
          parentId: j.parentId ?? null,
          side: j.side === -1 || j.side === 1 ? j.side : 0,
          neckShare: typeof j.neckShare === 'number' && Number.isFinite(j.neckShare) && j.neckShare > 0 ? j.neckShare : undefined,
          share: b.share,
          segment: b.segment,
          role: b.role,
          lowerBody: b.lowerBody,
          pivotLocal: piv,
          empty: isEmpty,
        }),
      );
      if (!b.isDuplicate) {
        this._fkNodes[name] = {
          name,
          parentId: j.parentId ?? null,
          pivotLocal: { x: piv[0], y: piv[1], z: piv[2] },
          limits: j.limits,
          main: Boolean(b.main),
        };
      }
    }
    this._hasPivots = hasPivots;
    const frozenJointsArr = Object.freeze(frozenJoints);
    const brokenArr = Object.freeze([...brokenSet].sort());
    const dupArr = Object.freeze([...dupSet].sort());
    const emptyArr = Object.freeze([...emptySet].sort());
    const skeleton = Object.freeze({
      joints: frozenJointsArr,
      byName: Object.freeze(byName),
      brokenChains: brokenArr,
      duplicateBilateral: dupArr,
      emptyBones: emptyArr,
      root: this._rootIndex >= 0 ? 'root' : null,
      main: this._mainName,
    });
    this._dupBilateral = dupSet;
    this._brokenChains = brokenSet;
    const frozenChains = chainsObj ? Object.freeze(chainsObj) : null;
    let solverChains = null;
    if (chainsObj) {
      const out = {};
      let hasAny = false;
      for (const [ck, val] of Object.entries(chainsObj)) {
        if (compositeChains.has(ck)) {
          if (dupSet.has(ck) || brokenSet.has(ck)) {
            out[ck] = false;
            hasAny = true;
            continue;
          }
          if (
            Array.isArray(val) &&
            (isCompiledBodyBinding || (rawChains !== null && compositeMemberKeys[ck].some((m) => hasOwn(rawChains, m))))
          ) {
            // CreatureVocabulary validates array chains as linear parent-child runs;
            // omit valid concatenated bilateral composite sets so it checks individual
            // chains and joints without triggering false broken_chain rejections.
            continue;
          }
        }
        out[ck] = val;
        hasAny = true;
      }
      solverChains = hasAny ? Object.freeze(out) : null;
    }

    // Validate explicit anchorAliases (never silently alias saddle -> seat).
    const rawAliases =
      binding?.anchorAliases !== undefined
        ? binding.anchorAliases
        : handle.anchorAliases !== undefined
          ? handle.anchorAliases
          : null;
    const aliasCheck = validateAnchorAliases(rawAliases);
    this._anchorAliases = aliasCheck.ok && aliasCheck.map && Object.keys(aliasCheck.map).length > 0 ? aliasCheck.map : null;
    const aliasDiags = [];
    if (!aliasCheck.ok) {
      aliasDiags.push(
        Object.freeze({
          scope: 'anchors',
          target: aliasCheck.badKey,
          reason: aliasCheck.reason,
          detail: `Invalid anchorAliases (${aliasCheck.reason})`,
        }),
      );
    }
    this._anchorAliasDiagnostics = Object.freeze(aliasDiags);
    if (typeof handle.fitted?.setAnchorAliases === 'function') {
      handle.fitted.setAnchorAliases(aliasCheck.ok ? this._anchorAliases : rawAliases);
    }

    // Index anchors for post-clamp checks and capability summary.
    this._anchorById.clear();
    const anchorIds = new Set();
    const rawAnchors = [];
    const pushAnchor = (a) => {
      if (isSafeKey(a)) {
        if (!anchorIds.has(a)) {
          anchorIds.add(a);
          rawAnchors.push(a);
        }
      } else if (isPlainRecord(a) && isSafeKey(a.id)) {
        if (!anchorIds.has(a.id)) {
          anchorIds.add(a.id);
          rawAnchors.push(a);
          if (isSafeKey(a.bone) && Array.isArray(a.at) && a.at.length === 3 && this.jointByName.has(a.bone)) {
            this._anchorById.set(a.id, a);
          }
        }
      }
    };
    if (Array.isArray(motionFit?.anchors)) for (const a of motionFit.anchors) pushAnchor(a);
    if (Array.isArray(binding?.anchors)) for (const a of binding.anchors) pushAnchor(a);
    if (Array.isArray(handle.anchors)) for (const a of handle.anchors) pushAnchor(a);
    const frozenAnchors = Object.freeze(rawAnchors);

    // Collect sockets (Array, Set, read-only Map, or plain-object dictionary with strict descriptor checks).
    const rawSockets = [];
    const socketIds = new Set();
    const rawGroup =
      handle.group !== undefined ? handle.group : handle.object3D !== undefined ? handle.object3D : null;
    const groupObj =
      rawGroup && typeof rawGroup === 'object' && !hasOwnAccessor(rawGroup, 'isObject3D') && rawGroup.isObject3D === true
        ? rawGroup
        : null;
    const pushSocketItem = (s) => {
      if (isSafeKey(s)) {
        if (!socketIds.has(s)) {
          socketIds.add(s);
          rawSockets.push(s);
        }
        return;
      }
      if (!isPlainRecord(s) || hasDangerousOwnKey(s)) return;
      const idProp = readOwnData(s, 'socketId');
      if (!idProp.ok || !isSafeKey(idProp.value) || socketIds.has(idProp.value)) return;
      let parentBoneId;
      if (hasOwn(s, 'parentBoneId')) {
        const pb = readOwnData(s, 'parentBoneId');
        if (!pb.ok || !isSafeKey(pb.value)) return;
        parentBoneId = pb.value;
      }
      let parentIndex;
      if (hasOwn(s, 'parentIndex')) {
        const pi = readOwnData(s, 'parentIndex');
        if (!pi.ok || !Number.isInteger(pi.value) || pi.value < 0) return;
        parentIndex = pi.value;
      }
      socketIds.add(idProp.value);
      const clean = { socketId: idProp.value };
      if (parentBoneId !== undefined) clean.parentBoneId = parentBoneId;
      if (parentIndex !== undefined) clean.parentIndex = parentIndex;
      rawSockets.push(Object.freeze(clean));
    };
    const resolveLiveSocketBone = (node) => {
      if (node === groupObj) return null;
      const visited = new Set();
      let cur = node;
      let depth = 0;
      let attachedToGroup = false;
      let parentBoneId = null;
      while (cur && typeof cur === 'object') {
        if (visited.has(cur) || depth > 64) return null;
        if (hasOwnAccessor(cur, 'parent') || hasOwnAccessor(cur, 'userData') || hasOwnAccessor(cur, 'name')) return null;
        visited.add(cur);
        depth += 1;
        if (groupObj && cur === groupObj) {
          attachedToGroup = true;
          break;
        }
        if (parentBoneId === null) {
          const ud = cur.userData;
          const canon =
            ud && typeof ud === 'object' && !hasOwnAccessor(ud, 'canonicalBoneId') && isSafeKey(ud.canonicalBoneId)
              ? ud.canonicalBoneId
              : null;
          if (canon && this.jointByName.has(canon) && !emptySet.has(canon) && (cur !== node || cur.parent != null)) {
            parentBoneId = canon;
          } else if (cur !== node && isSafeKey(cur.name) && this.jointByName.has(cur.name) && !emptySet.has(cur.name)) {
            parentBoneId = cur.name;
          } else if (cur === node && cur.parent != null && isSafeKey(cur.name) && this.jointByName.has(cur.name) && !emptySet.has(cur.name)) {
            parentBoneId = cur.name;
          }
        }
        cur = cur.parent;
      }
      if (groupObj && !attachedToGroup) return null;
      return parentBoneId;
    };
    const pushSocketEntry = (key, val) => {
      if (!isSafeKey(key) || socketIds.has(key) || val === null || val === undefined || typeof val !== 'object') return;
      if (!hasOwnAccessor(val, 'isObject3D') && val.isObject3D === true) {
        const parentBoneId = resolveLiveSocketBone(val);
        if (!parentBoneId) return;
        socketIds.add(key);
        rawSockets.push(Object.freeze({ socketId: key, parentBoneId }));
        return;
      }
      if (!isPlainRecord(val) || hasDangerousOwnKey(val)) return;
      const hasId = hasOwn(val, 'socketId');
      const hasPb = hasOwn(val, 'parentBoneId');
      if (!hasId && !hasPb) return;
      if (hasId) {
        const idProp = readOwnData(val, 'socketId');
        if (!idProp.ok || !isSafeKey(idProp.value) || idProp.value !== key) return;
      }
      let parentBoneId;
      if (hasPb) {
        const pb = readOwnData(val, 'parentBoneId');
        if (!pb.ok || !isSafeKey(pb.value) || !this.jointByName.has(pb.value) || emptySet.has(pb.value)) return;
        parentBoneId = pb.value;
      }
      let parentIndex;
      if (hasOwn(val, 'parentIndex')) {
        const pi = readOwnData(val, 'parentIndex');
        if (!pi.ok || !Number.isInteger(pi.value) || pi.value < 0) return;
        parentIndex = pi.value;
      }
      socketIds.add(key);
      const clean = { socketId: key };
      if (parentBoneId !== undefined) clean.parentBoneId = parentBoneId;
      if (parentIndex !== undefined) clean.parentIndex = parentIndex;
      rawSockets.push(Object.freeze(clean));
    };
    const collectSockets = (src) => {
      if (src === null || src === undefined) return;
      if (Array.isArray(src)) {
        for (let i = 0; i < src.length; i += 1) pushSocketItem(src[i]);
      } else if (src instanceof Set) {
        for (const s of Set.prototype.values.call(src)) pushSocketItem(s);
      } else if (src instanceof Map) {
        for (const [k, v] of Map.prototype.entries.call(src)) pushSocketEntry(k, v);
      } else if (isPlainRecord(src) && !hasDangerousOwnKey(src)) {
        const keys = Object.keys(src);
        for (let i = 0; i < keys.length; i += 1) {
          const k = keys[i];
          if (!isSafeKey(k)) continue;
          const prop = readOwnData(src, k);
          if (!prop.ok) continue;
          pushSocketEntry(k, prop.value);
        }
      }
    };
    collectSockets(binding?.sockets);
    collectSockets(handle.sockets);
    const frozenSockets = Object.freeze(rawSockets);

    // Build implementation list (respect explicit bodyBinding/handle list, intersected with real driver solvers).
    const rigArchetype = handle.archetype ?? binding?.rigArchetype ?? this.dna.archetype;
    const isWagon = rigArchetype === 'wagon';
    const hasExplicitImpl =
      Array.isArray(binding?.implementations) ||
      binding?.implementations instanceof Set ||
      Array.isArray(binding?.solvers) ||
      Array.isArray(handle.implementations) ||
      handle.implementations instanceof Set;
    const supportedByDriver = new Set(['base']);
    if (!isWagon) {
      supportedByDriver.add('driver_idle');
      supportedByDriver.add('social');
      supportedByDriver.add('habit');
      supportedByDriver.add('equipment');
      if (handle.fitted || motionFit) {
        supportedByDriver.add('fitted_motion');
        supportedByDriver.add('posture_cycle');
      }
      if (variants?.hearing || [...this.actionBindings.values()].some((m) => m.variant === 'alert' && m.hearing)) {
        supportedByDriver.add('hearing');
        supportedByDriver.add('motion_variants');
      }
      if (variants?.handAction) {
        supportedByDriver.add('hand_action');
        supportedByDriver.add('motion_variants');
      }
    }
    const implSet = new Set();
    if (hasExplicitImpl) {
      const src =
        binding?.implementations !== undefined
          ? binding.implementations
          : binding?.solvers !== undefined
            ? binding.solvers
            : handle.implementations;
      if (Array.isArray(src) || src instanceof Set) {
        for (const item of src) {
          if (isSafeKey(item) && (supportedByDriver.has(item) || !driverSolvers.has(item))) {
            implSet.add(item);
          }
        }
      }
    } else {
      for (const item of supportedByDriver) implSet.add(item);
    }
    const frozenImpls = Object.freeze([...implSet].sort());

    const availList = Array.isArray(handle.availableActions)
      ? Object.freeze([...handle.availableActions])
      : Array.isArray(binding?.actions?.available)
        ? Object.freeze([...binding.actions.available])
        : Array.isArray(binding?.actions?.standard)
          ? Object.freeze([...binding.actions.standard])
          : null;

    const legacyWrappers =
      isPlainRecord(handle.legacyWrappers)
        ? handle.legacyWrappers
        : isPlainRecord(binding?.legacyWrappers)
          ? binding.legacyWrappers
          : null;

    const independentEars =
      dupSet.has('ears')
        ? false
        : binding?.independentEars !== undefined
          ? binding.independentEars
          : handle.independentEars !== undefined
            ? handle.independentEars
            : this.jointByName.has('ear_L') && this.jointByName.has('ear_R');
    const orientedTorso =
      binding?.orientedTorso !== undefined
        ? binding.orientedTorso
        : handle.orientedTorso !== undefined
          ? handle.orientedTorso
          : false;
    const fixedRoot = binding?.fixedRoot === true || handle.fixedRoot === true;

    this._staticEquipment = binding?.equipment !== undefined ? binding.equipment : handle.equipment;
    this._staticAuthSkills = binding?.authorizedSkills !== undefined ? binding.authorizedSkills : handle.authorizedSkills;
    this._staticBrokenParts = binding?.brokenParts !== undefined ? binding.brokenParts : handle.brokenParts;
    this._staticOccupiedHands = binding?.occupiedHands !== undefined ? binding.occupiedHands : handle.occupiedHands;

    const baseBindingFields = {
      entryId: isSafeKey(handle.assetId) ? handle.assetId : binding?.entryId,
      archetype: this.dna.archetype,
      rigArchetype,
      special: isSafeKey(handle.special) ? handle.special : binding?.special,
      joints: frozenJointsArr,
      jointCount: frozenJointsArr.length,
      skeleton,
      chains: solverChains,
      implementations: frozenImpls,
      independentEars,
      orientedTorso,
      fixedRoot,
      revision: this._compileCount,
    };
    if (variants) baseBindingFields.variants = variants;
    if (motionFit) baseBindingFields.motionFit = motionFit;
    if (availList) baseBindingFields.availableActions = availList;
    if (frozenAnchors.length > 0) baseBindingFields.anchors = frozenAnchors;
    if (this._anchorAliases) baseBindingFields.anchorAliases = this._anchorAliases;
    if (frozenSockets.length > 0) baseBindingFields.sockets = frozenSockets;
    if (binding?.wearable) baseBindingFields.wearable = binding.wearable;
    if (binding?.equipmentSlots) baseBindingFields.equipmentSlots = binding.equipmentSlots;
    if (binding?.capabilities) baseBindingFields.capabilities = binding.capabilities;
    if (binding?.actions) baseBindingFields.actions = binding.actions;
    if (legacyWrappers) baseBindingFields.legacyWrappers = legacyWrappers;
    if (binding?.tolerances ?? handle.tolerances) {
      baseBindingFields.tolerances = binding?.tolerances ?? handle.tolerances;
    }
    if (binding?.formId !== undefined) baseBindingFields.formId = binding.formId;
    if (binding?.morphId !== undefined) baseBindingFields.morphId = binding.morphId;

    this._solverBindingNoDynamic = Object.freeze({ ...baseBindingFields });
    const fullFields = { ...baseBindingFields };
    if (this._staticEquipment !== undefined) fullFields.equipment = this._staticEquipment;
    if (this._staticAuthSkills !== undefined) fullFields.authorizedSkills = this._staticAuthSkills;
    if (this._staticBrokenParts !== undefined) fullFields.brokenParts = this._staticBrokenParts;
    if (this._staticOccupiedHands !== undefined) fullFields.occupiedHands = this._staticOccupiedHands;
    this._solverBinding = Object.freeze(fullFields);

    const frozenLimitsDiags = Object.freeze(limitsDiagnostics);
    const frozenCompat = Object.freeze(jointLimitsCompat);
    this._capabilities = Object.freeze({
      compileCount: this._compileCount,
      entryId: baseBindingFields.entryId ?? null,
      archetype: this.dna.archetype,
      rigArchetype,
      preset: motionFit?.preset ?? null,
      fitted: Boolean(handle.fitted),
      special: baseBindingFields.special ?? null,
      availableActions: availList ?? emptyArray,
      implementations: frozenImpls,
      variants: Object.freeze({
        hearing: variants?.hearing ?? null,
        handAction: variants?.handAction ?? null,
        shield: Boolean(variants?.shield),
        arms: Boolean(variants?.arms),
        coffer: Boolean(variants?.coffer),
        clips: variants?.clips ?? emptyArray,
      }),
      chains: frozenChains,
      brokenChains: brokenArr,
      duplicateBilateral: dupArr,
      emptyBones: emptyArr,
      sockets: Object.freeze([...socketIds].sort()),
      anchors: Object.freeze([...anchorIds].sort()),
      anchorAliases: this._anchorAliases ?? empty,
      anchorAliasDiagnostics: this._anchorAliasDiagnostics,
      independentEars,
      orientedTorso,
      fixedRoot,
      limitsDiagnostics: frozenLimitsDiags,
      jointLimitsCompat: frozenCompat,
      hasBodyBinding: Boolean(binding),
    });
  }

  _refineChainRejection(reason, missing) {
    if (reason !== 'missing_chain' && reason !== 'missing_hand' && reason !== 'missing_independent_ears') {
      return reason;
    }
    const dup = this._dupBilateral;
    const broken = this._brokenChains;
    if (dup.size === 0 && broken.size === 0) return reason;
    if (reason === 'missing_independent_ears') {
      if (dup.has('ears')) return 'duplicate_bilateral_bone';
      if (broken.has('ears') || broken.has('ear_L') || broken.has('ear_R')) return 'broken_chain';
      return reason;
    }
    if (reason === 'missing_hand') {
      if (dup.has('arms') || dup.has('arm_L') || dup.has('arm_R')) return 'duplicate_bilateral_bone';
      if (broken.has('arms') || broken.has('arm_L') || broken.has('arm_R')) return 'broken_chain';
      return reason;
    }
    if (Array.isArray(missing)) {
      let sawBroken = false;
      for (let i = 0; i < missing.length; i += 1) {
        const ch = missing[i];
        if (ch === 'free_hand') {
          if (dup.has('arms') || dup.has('arm_L') || dup.has('arm_R')) return 'duplicate_bilateral_bone';
          if (broken.has('arms') || broken.has('arm_L') || broken.has('arm_R')) sawBroken = true;
          continue;
        }
        if (dup.has(ch)) return 'duplicate_bilateral_bone';
        if (broken.has(ch)) sawBroken = true;
      }
      if (sawBroken) return 'broken_chain';
    }
    return reason;
  }

  resolveAction(key, context = empty, baseClip) {
    this._syncHandleReferences();
    if (!isSafeKey(key)) return Object.freeze({ ok: false, reason: 'invalid_request', fallback: null });
    const aliased = this.actionAliases.get(key) ?? key;
    if (this.actionBindings.has(aliased)) {
      return Object.freeze({
        ok: true,
        key: aliased,
        baseClip: this.actionBindings.get(aliased).baseClip,
        channels: emptyArray,
        phase: 'hold',
        u: 0,
        category: 'custom',
      });
    }
    if (key === this.handle.special) {
      return Object.freeze({
        ok: true,
        key,
        baseClip: 'special',
        channels: emptyArray,
        phase: 'hold',
        u: 0,
        category: 'base',
      });
    }
    const res = creatureVocabulary.resolve({
      key,
      baseClip,
      binding: this._solverBinding,
      context,
    });
    if (!res.ok) {
      const refined = this._refineChainRejection(res.reason, res.missing);
      if (refined !== res.reason) return Object.freeze({ ...res, reason: refined });
    }
    return res;
  }

  canPlay(key, context = empty, baseClip) {
    return this.resolveAction(key, context, baseClip).ok;
  }

  listCapabilities(context = empty) {
    this._syncHandleReferences();
    return creatureVocabulary.listSupported(this._solverBinding, context);
  }

  hasActiveOverlays() {
    return this._activeOverlays.size > 0;
  }

  hasBoundAction(requested, clip) {
    return (
      this.actionBindings.has(requested) ||
      this.actionBindings.has(clip) ||
      this.actionAliases.has(requested) ||
      this.actionAliases.has(clip)
    );
  }

  interrupt(keyOrTrackId, options = empty) {
    const blend = options?.blend === true;
    let touched = 0;
    const nowT = Number.isFinite(this.last) ? this.last : 0;
    for (const [id, track] of this._activeOverlays.entries()) {
      if (keyOrTrackId !== undefined && id !== keyOrTrackId && track.key !== keyOrTrackId) continue;
      touched += 1;
      if (blend && !track.exiting && track.exitDuration > 0 && track.lastEnvelope > 0) {
        track.exiting = true;
        track.exitStartT = nowT;
        track.exitStartU = Math.max(0, Math.min(1, 1 - track.lastEnvelope));
      } else {
        this._activeOverlays.delete(id);
      }
    }
    if (touched > 0) this._overlaysChanged = true;
    return touched;
  }

  clearOverlays() {
    const count = this._activeOverlays.size;
    if (count > 0) {
      this._activeOverlays.clear();
      this._overlaysChanged = true;
    }
    return count;
  }

  dispose() {
    this.disposed = true;
    this._activeOverlays.clear();
    this.actionBindings.clear();
    this.actionAliases.clear();
  }

  _resetStage() {
    for (let i = 0; i < this._stageLen; i += 1) {
      this._stageSlot[this._stageIdx[i]] = -1;
    }
    this._stageLen = 0;
    this._stageInvalid = false;
    this._stageInvalidReason = null;
  }

  _collectRequests(params, clipOverlaySpec, rejectedOut) {
    const list = [];
    const seenIds = new Set();
    const pushItem = (raw, fallbackKey, fromCue = false) => {
      if (raw === null || raw === undefined) return;
      if (!isPlainRecord(raw)) {
        rejectedOut.push(Object.freeze({ id: null, key: fallbackKey ?? null, solver: null, reason: 'invalid_overlay', fallback: null }));
        return;
      }
      if (hasDangerousOwnKey(raw)) {
        rejectedOut.push(Object.freeze({ id: null, key: fallbackKey ?? null, solver: null, reason: 'dangerous_key', fallback: null }));
        return;
      }
      const key = isSafeKey(raw.key) ? raw.key : isSafeKey(raw.primitive) ? raw.primitive : fallbackKey;
      if (typeof raw.key === 'string' && dangerousKeys.has(raw.key)) {
        rejectedOut.push(Object.freeze({ id: null, key: raw.key, solver: null, reason: 'dangerous_key', fallback: null }));
        return;
      }
      if (!isSafeKey(key)) {
        rejectedOut.push(Object.freeze({ id: null, key: null, solver: null, reason: 'invalid_request', fallback: null }));
        return;
      }
      const id = isSafeKey(raw.id)
        ? raw.id
        : isSafeKey(raw.sourceId)
          ? raw.sourceId
          : isSafeKey(raw.cue?.sourceId)
            ? raw.cue.sourceId
            : key;
      if (seenIds.has(id)) return;
      seenIds.add(id);
      list.push({ id, key, raw, order: list.length, fromCue });
    };

    if (clipOverlaySpec) pushItem(clipOverlaySpec, clipOverlaySpec.key);
    if (params.overlay !== undefined) pushItem(params.overlay, undefined);
    if (params.overlays !== undefined) {
      if (!Array.isArray(params.overlays)) {
        rejectedOut.push(Object.freeze({ id: null, key: null, solver: null, reason: 'invalid_overlays', fallback: null }));
      } else {
        for (let i = 0; i < params.overlays.length; i += 1) pushItem(params.overlays[i], undefined);
      }
    }
    if (params.cue !== undefined && params.cue !== null) {
      const cueKey = isPlainRecord(params.cue)
        ? (isSafeKey(params.cue.key) ? params.cue.key : isSafeKey(params.cue.primitive) ? params.cue.primitive : params.primitive)
        : undefined;
      if (cueKey !== undefined) pushItem(params.cue, cueKey, true);
    } else if (isSafeKey(params.primitive) && !clipOverlaySpec) {
      pushItem({ key: params.primitive, id: `primitive:${params.primitive}` }, params.primitive, true);
    }
    if (params.cues !== undefined) {
      if (!Array.isArray(params.cues)) {
        rejectedOut.push(Object.freeze({ id: null, key: null, solver: null, reason: 'invalid_cues', fallback: null }));
      } else {
        for (let i = 0; i < params.cues.length; i += 1) pushItem(params.cues[i], undefined);
      }
    }
    return list;
  }

  _buildOverlaySignature(params, clipOverlaySpec) {
    if (!hasExplicitCompositionParams(params) && !clipOverlaySpec) return '';
    let sig = clipOverlaySpec ? `C:${clipOverlaySpec.key}|` : '';
    if (params.interrupt) sig += `I:${String(params.interrupt)}|`;
    if (params.clearOverlays) sig += 'X|';
    if (params.overlay?.key || params.overlay?.primitive) {
      sig += `O:${params.overlay.id ?? params.overlay.sourceId ?? params.overlay.key ?? params.overlay.primitive}:${params.overlay.key ?? params.overlay.primitive}:${params.overlay.phase ?? ''}:${params.overlay.cancelled ? 1 : 0}|`;
    }
    if (Array.isArray(params.overlays)) {
      for (let i = 0; i < params.overlays.length; i += 1) {
        const it = params.overlays[i];
        if (!it || typeof it !== 'object') {
          sig += `B${i}|`;
          continue;
        }
        sig += `A:${it.id ?? it.sourceId ?? it.key ?? it.primitive ?? i}:${it.key ?? it.primitive ?? ''}:${it.phase ?? ''}:${it.cancelled || it.timeline?.cancelled || it.interrupt ? 1 : 0}|`;
      }
    }
    if (params.cue && typeof params.cue === 'object') {
      const ck = params.cue.key ?? params.cue.primitive ?? params.primitive ?? '';
      const tlCancelled = params.cue.timeline?.cancelled || (params.cue.timeline === undefined && params.timeline?.cancelled);
      if (ck) sig += `Q:${params.cue.sourceId ?? ck}:${ck}:${params.cue.phase ?? ''}:${tlCancelled ? 1 : 0}|`;
    } else if (typeof params.primitive === 'string') {
      sig += `P:${params.primitive}|`;
    }
    if (Array.isArray(params.cues)) {
      for (let i = 0; i < params.cues.length; i += 1) {
        const it = params.cues[i];
        if (it && typeof it === 'object') {
          sig += `R:${it.sourceId ?? it.key ?? it.primitive ?? i}:${it.key ?? it.primitive ?? ''}:${it.phase ?? ''}|`;
        }
      }
    }
    return sig;
  }

  _runOverlays(t, baseClip, params, baseInfo, poseTarget, fittedCtx, requests, initialRejected) {
    const n = this.joints.length;
    const applied = [];
    const rejected = initialRejected.length > 0 ? [...initialRejected] : [];
    const interrupted = [];
    const contactChecks = [];
    const appliedById = new Map();

    // Base clip layer priority.
    const baseEntry = creatureVocabulary.get(baseClip);
    const baseLayerName = baseEntry?.layer ?? (baseClip === 'death' ? 'death' : baseClip === 'hit_flinch' || baseClip === 'stagger' ? 'hit_react' : 'base');
    const baseLayerWeight = layerWeights[baseLayerName] ?? 10;
    const isDeath = baseLayerWeight >= 100;
    const isHitReact = !isDeath && baseLayerWeight >= 90;
    const locomotionActive = travellingClips.has(baseClip) || Boolean(fittedCtx?.moving);
    const nowSimMs =
      typeof params.nowSimMs === 'number' && Number.isFinite(params.nowSimMs) ? params.nowSimMs : t * 1000;
    const resetMotion = params.resetMotion === true || t < this._prevOverlayT;
    this._prevOverlayT = t;

    if (resetMotion || params.clearOverlays === true || (params.interrupt === true) || params.interrupt === 'immediate') {
      const reason = resetMotion ? 'reset' : 'interrupted';
      for (const [id, track] of this._activeOverlays.entries()) {
        interrupted.push(Object.freeze({ id, key: track.key, reason }));
      }
      this._activeOverlays.clear();
      if (params.interrupt === true || params.interrupt === 'immediate' || params.clearOverlays === true) {
        return {
          applied: false,
          touchedLegs: false,
          touchedLoaded: false,
          contactChecks: emptyArray,
          composition: Object.freeze({
            applied: emptyArray,
            rejected: Object.freeze(rejected),
            active: emptyArray,
            interrupted: Object.freeze(interrupted),
            contactCheck: null,
            occupiedChannels: emptyArray,
          }),
        };
      }
    }

    if (isDeath || isHitReact) {
      const reason = isDeath ? 'preempted_by_death' : 'preempted_by_hit_react';
      for (const [id, track] of this._activeOverlays.entries()) {
        interrupted.push(Object.freeze({ id, key: track.key, reason }));
      }
      this._activeOverlays.clear();
      for (const req of requests) {
        rejected.push(Object.freeze({ id: req.id, key: req.key, solver: null, reason, fallback: baseClip }));
      }
      return {
        applied: false,
        touchedLegs: false,
        touchedLoaded: false,
        contactChecks: emptyArray,
        composition: Object.freeze({
          applied: emptyArray,
          rejected: Object.freeze(rejected),
          active: emptyArray,
          interrupted: Object.freeze(interrupted),
          contactCheck: null,
          occupiedChannels: emptyArray,
        }),
      };
    }

    const blendInterrupt = params.interrupt === 'blend';
    const requestedIds = new Set();
    const candidates = [];

    for (const req of requests) {
      const raw = req.raw;
      const inheritOuterReq = raw.fromClip === true || req.fromCue === true;
      const tlCancelled =
        raw.timeline?.cancelled === true ||
        (inheritOuterReq && raw.timeline === undefined && params.timeline?.cancelled === true);
      if (raw.interrupt === true || raw.cancelled === true || tlCancelled) {
        if (this._activeOverlays.has(req.id)) {
          this._activeOverlays.delete(req.id);
        }
        const reason = tlCancelled ? 'timeline_cancelled' : 'interrupted';
        interrupted.push(Object.freeze({ id: req.id, key: req.key, reason }));
        rejected.push(Object.freeze({ id: req.id, key: req.key, solver: null, reason, fallback: 'idle' }));
        continue;
      }

      // Resolve key to vocabulary entry (allowing binding aliases via creatureVocabulary).
      let canonical = req.key;
      let entry = creatureVocabulary.get(canonical);
      if (!entry && this._solverBinding?.actions?.aliases) {
        const aRes = creatureVocabulary.resolveAlias(canonical, this._solverBinding.actions.aliases);
        if (aRes.ok) {
          canonical = aRes.key;
          entry = creatureVocabulary.get(canonical);
        } else {
          rejected.push(Object.freeze({ id: req.id, key: req.key, solver: null, reason: aRes.reason, fallback: null }));
          continue;
        }
      }
      if (!entry) {
        const cat = creatureVocabulary.categoryOf(canonical);
        if (cat === 'legacy_wrapper') {
          const wRes = creatureVocabulary.verifyLegacyWrapper(canonical, this._solverBinding);
          if (!wRes.ok) {
            rejected.push(Object.freeze({ id: req.id, key: req.key, solver: null, reason: wRes.reason, fallback: 'idle' }));
            continue;
          }
          rejected.push(Object.freeze({ id: req.id, key: req.key, solver: 'legacy_wrapper', reason: 'wrapper_uses_base_clip', fallback: wRes.target }));
          continue;
        }
        rejected.push(Object.freeze({ id: req.id, key: req.key, solver: null, reason: 'unknown_action', fallback: null }));
        continue;
      }

      const solver = entry.solver === 'posture_cycle'
        ? 'habit'
        : entry.solver === 'hand_action' && handVariantSet.has(canonical)
          ? 'equipment'
          : entry.solver;
      if (solver !== 'social' && solver !== 'habit' && solver !== 'equipment') {
        rejected.push(
          Object.freeze({
            id: req.id,
            key: canonical,
            solver,
            reason: 'unsupported_overlay_solver',
            fallback: entry.fallbacks[0] ?? 'idle',
          }),
        );
        continue;
      }

      const weight = raw.weight !== undefined ? raw.weight : 1;
      if (typeof weight !== 'number' || !Number.isFinite(weight) || weight < 0 || weight > 1) {
        rejected.push(
          Object.freeze({
            id: req.id,
            key: canonical,
            solver,
            reason: 'invalid_weight',
            fallback: entry.fallbacks[0] ?? 'idle',
          }),
        );
        continue;
      }

      // Check cue expiry by absolute sim time.
      const itemEndSimMs = raw.endSimMs ?? raw.cue?.endSimMs;
      if (typeof itemEndSimMs === 'number' && Number.isFinite(itemEndSimMs) && nowSimMs >= itemEndSimMs) {
        const prev = this._activeOverlays.get(req.id);
        if (prev) {
          this._activeOverlays.delete(req.id);
          interrupted.push(Object.freeze({ id: req.id, key: canonical, reason: 'expired' }));
        }
        rejected.push(Object.freeze({ id: req.id, key: canonical, solver, reason: 'expired', fallback: 'idle' }));
        continue;
      }

      requestedIds.add(req.id);
      let track = this._activeOverlays.get(req.id);
      if (!track || track.key !== canonical || raw.restart === true) {
        const startSimMsRaw = raw.startSimMs ?? raw.cue?.startSimMs;
        track = {
          id: req.id,
          key: canonical,
          solver,
          startT: t,
          startSimMs: typeof startSimMsRaw === 'number' && Number.isFinite(startSimMsRaw) ? startSimMsRaw : t * 1000,
          hasExplicitStartSimMs: typeof startSimMsRaw === 'number' && Number.isFinite(startSimMsRaw),
          exiting: false,
          exitStartT: 0,
          exitStartU: 0,
          exitDuration: entry.timing.exit,
          lastEnvelope: 0,
          lastPhase: 'enter',
          lastU: 0,
          lastSpec: null,
        };
        this._activeOverlays.set(req.id, track);
      } else if (track.exiting) {
        track.exiting = false;
      }

      // Save read-only last spec snapshot for smooth exit when removed.
      track.lastSpec = {
        raw,
        weight,
        targetLocal: raw.targetLocal !== undefined ? raw.targetLocal : params.targetLocal,
        surface: raw.surface !== undefined ? raw.surface : params.surface,
        context: raw.context,
        mask: raw.mask !== undefined ? raw.mask : params.mask,
        equipment: raw.equipment !== undefined ? raw.equipment : params.equipment,
        authorizedSkills: raw.authorizedSkills !== undefined ? raw.authorizedSkills : params.authorizedSkills,
        skillId: raw.skillId !== undefined ? raw.skillId : params.skillId,
        handAction: raw.handAction !== undefined ? raw.handAction : params.handAction,
        allowPreviewGauge: raw.allowPreviewGauge !== undefined ? raw.allowPreviewGauge : params.allowPreviewGauge,
        supports: raw.supports !== undefined ? raw.supports : params.supports,
        maxResidualM: raw.maxResidualM !== undefined ? raw.maxResidualM : params.maxResidualM,
        maxFootDriftM: raw.maxFootDriftM !== undefined ? raw.maxFootDriftM : params.maxFootDriftM,
        baseClip: raw.baseClip !== undefined ? raw.baseClip : baseClip,
      };

      candidates.push({
        id: req.id,
        key: canonical,
        entry,
        solver,
        track,
        raw,
        weight,
        exiting: false,
        fromCue: req.fromCue === true,
        order: req.order,
        layerWeight: layerWeights[entry.layer] ?? 10,
      });
    }

    // Any previously active overlay no longer requested transitions to smooth exit (or immediate removal if blend unavailable).
    for (const [id, track] of this._activeOverlays.entries()) {
      if (requestedIds.has(id)) continue;
      if (
        params.targetLost === true ||
        params.sourceLost === true ||
        (params.exitReason !== undefined && hardWithdrawReasons.has(params.exitReason))
      ) {
        this._activeOverlays.delete(id);
        interrupted.push(Object.freeze({ id, key: track.key, reason: params.exitReason ?? 'interrupted' }));
        continue;
      }
      if (!track.exiting) {
        if (track.exitDuration > 0 && track.lastEnvelope > 0 && (blendInterrupt || params.interrupt === undefined)) {
          track.exiting = true;
          track.exitStartT = t;
          track.exitStartU = Math.max(0, Math.min(1, 1 - track.lastEnvelope));
        } else {
          this._activeOverlays.delete(id);
          interrupted.push(Object.freeze({ id, key: track.key, reason: 'interrupted' }));
          continue;
        }
      }
      const entry = creatureVocabulary.get(track.key);
      if (!entry || !track.lastSpec) {
        this._activeOverlays.delete(id);
        continue;
      }
      candidates.push({
        id,
        key: track.key,
        entry,
        solver: track.solver,
        track,
        raw: track.lastSpec.raw,
        weight: track.lastSpec.weight,
        exiting: true,
        fromCue: false,
        order: 10000,
        layerWeight: layerWeights[entry.layer] ?? 10,
      });
    }

    if (candidates.length === 0) {
      return {
        applied: false,
        touchedLegs: false,
        touchedLoaded: false,
        contactChecks: emptyArray,
        composition:
          rejected.length === 0 && interrupted.length === 0
            ? idleComposition
            : Object.freeze({
                applied: emptyArray,
                rejected: Object.freeze(rejected),
                active: emptyArray,
                interrupted: Object.freeze(interrupted),
                contactCheck: null,
                occupiedChannels: emptyArray,
              }),
      };
    }

    // Sort by descending layer weight, then descending entry priority, active before exiting, request order, then id.
    candidates.sort((a, b) => {
      if (b.layerWeight !== a.layerWeight) return b.layerWeight - a.layerWeight;
      if (b.entry.priority !== a.entry.priority) return b.entry.priority - a.entry.priority;
      if (a.exiting !== b.exiting) return a.exiting ? 1 : -1;
      if (a.order !== b.order) return a.order - b.order;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });

    // Populate basePose scratch buffer from current pose.
    const mainDelta = poseTarget ? poseTarget.mainDelta : null;
    const hasMainDelta = Boolean(mainDelta && (mainDelta[0] !== 0 || mainDelta[1] !== 0 || mainDelta[2] !== 0));
    if (hasMainDelta) {
      this._habitBasePose.mainDelta[0] = mainDelta[0];
      this._habitBasePose.mainDelta[1] = mainDelta[1];
      this._habitBasePose.mainDelta[2] = mainDelta[2];
    } else {
      this._habitBasePose.mainDelta[0] = 0;
      this._habitBasePose.mainDelta[1] = 0;
      this._habitBasePose.mainDelta[2] = 0;
    }
    for (let i = 0; i < n; i += 1) {
      const b = this.joints[i];
      const name = b.joint.name;
      let rx = 0;
      let ry = 0;
      let rz = 0;
      if (name !== 'root') {
        if (poseTarget) {
          const arr = poseTarget.rotation[name];
          if (arr) {
            rx = arr[0];
            ry = arr[1];
            rz = arr[2];
          }
        } else {
          rx = b.joint.rotation.x;
          ry = b.joint.rotation.y;
          rz = b.joint.rotation.z;
        }
      }
      const off = i * 3;
      this._basePose[off] = rx;
      this._basePose[off + 1] = ry;
      this._basePose[off + 2] = rz;
      const hr = this._habitBasePose.rotation[name];
      hr[0] = rx;
      hr[1] = ry;
      hr[2] = rz;
    }

    this._accumRx.fill(0);
    this._accumRy.fill(0);
    this._accumRz.fill(0);
    this._accumW.fill(0);
    this._jointTouched.fill(0);
    this._claimedHands.clear();
    const occupiedChannelSet = new Set();

    // Seed hand occupancy from active base combat hand variant.
    if (baseInfo.hand) {
      this._claimedHands.add('arm_R');
      occupiedChannelSet.add('arm_R');
      if (baseInfo.shield) {
        this._claimedHands.add('arm_L');
        occupiedChannelSet.add('arm_L');
      }
    }
    if (locomotionActive) occupiedChannelSet.add('legs');

    let anyApplied = false;
    let touchedLegs = false;
    let touchedLoaded = false;
    let maxFootDriftM = typeof params.maxFootDriftM === 'number' && Number.isFinite(params.maxFootDriftM)
      ? params.maxFootDriftM
      : 0.001;

    for (let cIdx = 0; cIdx < candidates.length; cIdx += 1) {
      const cand = candidates[cIdx];
      const { id, key, entry, solver, track, raw, weight, exiting, fromCue } = cand;
      const spec = track.lastSpec;
      const fromClip = raw.fromClip === true;
      const inheritOuter = fromClip || fromCue === true;

      // Resolve three-phase timing (enter / hold / exit).
      let phase = 'hold';
      let u = 0;
      let done = false;
      let timeline = exiting ? undefined : (raw.timeline !== undefined ? raw.timeline : inheritOuter ? params.timeline : undefined);
      let phaseRadForLoop =
        typeof raw.phaseRad === 'number' && Number.isFinite(raw.phaseRad)
          ? raw.phaseRad
          : typeof raw.phaseOffset === 'number' && Number.isFinite(raw.phaseOffset)
            ? raw.phaseOffset * tau
            : typeof params.phaseRad === 'number' && Number.isFinite(params.phaseRad)
              ? params.phaseRad
              : typeof params.phaseOffset === 'number' && Number.isFinite(params.phaseOffset)
                ? params.phaseOffset * tau
                : this.phase;

      if (exiting) {
        const dtExit = Math.max(0, t - track.exitStartT);
        const uExit = track.exitDuration > 0 ? Math.min(1, track.exitStartU + dtExit / track.exitDuration) : 1;
        phase = 'exit';
        u = uExit;
        done = uExit >= 1;
        if (solver === 'equipment' && (key === 'draw_bow' || key === 'guard_shield')) {
          const exitMs = Math.max(1, track.exitDuration * 1000);
          this._exitTimeline.startMs = 0;
          this._exitTimeline.activeAtMs = 0;
          this._exitTimeline.recoverAtMs = 0;
          this._exitTimeline.endMs = exitMs;
          this._exitTimeline.elapsedMs = uExit * exitMs;
          timeline = this._exitTimeline;
        }
      } else {
        const explicitPhase = raw.phase !== undefined ? raw.phase : (raw.stage !== undefined ? raw.stage : fromClip ? (params.phase ?? params.stage) : undefined);
        const explicitU = raw.u !== undefined ? raw.u : (fromClip ? params.u : undefined);
        if (explicitPhase !== undefined && explicitPhase !== null) {
          phase = explicitPhase;
          if (explicitU !== undefined && explicitU !== null) {
            u = explicitU;
          } else {
            u = phase === 'hold' && entry.timing.hold === 0 ? 1 : 0.5;
          }
          done = entry.mode === 'once' && phase === 'exit' && u >= 1;
        } else if (timeline !== undefined && timeline !== null) {
          const sampled = creatureVocabulary.samplePhase(entry, { timeline });
          if (sampled.ok) {
            phase = sampled.phase;
            u = sampled.u;
            done = sampled.done;
          } else {
            rejected.push(Object.freeze({ id, key, solver, reason: sampled.reason, fallback: entry.fallbacks[0] ?? 'idle' }));
            this._activeOverlays.delete(id);
            continue;
          }
        } else {
          const explicitElapsed = raw.elapsed ?? raw.actionElapsed ?? (fromClip ? (params.actionElapsed ?? params.elapsed) : undefined);
          let elapsed;
          if (explicitElapsed !== undefined && explicitElapsed !== null) {
            elapsed = explicitElapsed;
          } else if (track.hasExplicitStartSimMs || raw.cue?.startSimMs !== undefined || raw.startSimMs !== undefined) {
            elapsed = Math.max(0, (nowSimMs - track.startSimMs) / 1000);
          } else if (entry.mode === 'loop') {
            elapsed = Math.max(0, t);
          } else {
            elapsed = Math.max(0, t - track.startT);
          }
          if (typeof elapsed !== 'number' || !Number.isFinite(elapsed) || elapsed < 0) {
            rejected.push(Object.freeze({ id, key, solver, reason: 'invalid_phase', fallback: entry.fallbacks[0] ?? 'idle' }));
            continue;
          }
          this._phaseCtx.elapsed = elapsed;
          this._phaseCtx.phaseRad = entry.mode === 'loop' ? phaseRadForLoop : undefined;
          const sampled = creatureVocabulary.samplePhase(entry, this._phaseCtx);
          if (!sampled.ok) {
            rejected.push(Object.freeze({ id, key, solver, reason: sampled.reason, fallback: entry.fallbacks[0] ?? 'idle' }));
            continue;
          }
          phase = sampled.phase;
          u = sampled.u;
          done = sampled.done;
        }
      }

      // Compute effective per-joint mask (caller mask * locomotion lock * remaining weight budget).
      const callerMaskRaw = exiting ? spec.mask : (raw.mask !== undefined ? raw.mask : (fromClip ? params.mask : undefined));
      const maskCheck = fillCallerMask(callerMaskRaw, this.joints, this._callerMask);
      if (!maskCheck.ok) {
        rejected.push(Object.freeze({ id, key, solver, reason: maskCheck.reason, fallback: entry.fallbacks[0] ?? 'idle' }));
        continue;
      }
      const lockLower =
        locomotionActive &&
        (entry.preserveLocomotionBase === true ||
          entry.layer === 'perception' ||
          entry.layer === 'social' ||
          entry.layer === 'base' ||
          entry.priority <= 50);
      const lockCombatArms = baseInfo.hand && cand.layerWeight < 70;
      const lockBaseTorso = baseLayerWeight >= 70 && cand.layerWeight < 70 && key !== 'guard_shield' && key !== 'draw_bow';
      for (let i = 0; i < n; i += 1) {
        const b = this.joints[i];
        if (i === this._rootIndex || b.role === 'wheel') {
          this._maskArray[i] = 0;
          continue;
        }
        let m = this._callerMask[i];
        if (lockLower && (b.channel === 'legs' || b.joint.name === 'pelvis')) m = 0;
        if (lockCombatArms && (b.channel === 'arm_R' || (baseInfo.shield && b.channel === 'arm_L'))) m = 0;
        if (lockBaseTorso && b.channel === 'torso') m = 0;
        const avail = 1 - this._accumW[i];
        if (avail <= 1e-9) m = 0;
        else if (m > avail) m = avail;
        this._maskArray[i] = m;
      }

      // Per-frame dynamic overrides (equipment / authorizedSkills / brokenParts / occupiedHands).
      const effEquipment =
        !exiting && raw.equipment !== undefined
          ? raw.equipment
          : params.equipment !== undefined
            ? params.equipment
            : exiting
              ? spec.equipment
              : undefined;
      const effAuthSkills =
        !exiting && raw.authorizedSkills !== undefined
          ? raw.authorizedSkills
          : params.authorizedSkills !== undefined
            ? params.authorizedSkills
            : exiting
              ? spec.authorizedSkills
              : undefined;
      const effBroken =
        !exiting && raw.brokenParts !== undefined
          ? raw.brokenParts
          : params.brokenParts !== undefined
            ? params.brokenParts
            : undefined;
      const effOccupied =
        !exiting && raw.occupiedHands !== undefined
          ? raw.occupiedHands
          : params.occupiedHands !== undefined
            ? params.occupiedHands
            : undefined;

      const hasDynOverride =
        effEquipment !== undefined ||
        effAuthSkills !== undefined ||
        effBroken !== undefined ||
        effOccupied !== undefined ||
        this._claimedHands.size > 0;
      const solverBinding = hasDynOverride ? this._solverBindingNoDynamic : this._solverBinding;
      const finalEquipment = hasDynOverride
        ? (effEquipment !== undefined ? effEquipment : this._staticEquipment)
        : undefined;
      const finalAuthSkills = hasDynOverride
        ? (effAuthSkills !== undefined ? effAuthSkills : this._staticAuthSkills)
        : undefined;
      const finalBroken = hasDynOverride
        ? (effBroken !== undefined ? effBroken : this._staticBrokenParts)
        : undefined;
      const finalOccupied = hasDynOverride
        ? mergeOccupied(effOccupied !== undefined ? effOccupied : this._staticOccupiedHands, this._claimedHands, this._mergedOccupied)
        : undefined;

      const rawTarget = exiting ? spec.targetLocal : (raw.targetLocal !== undefined ? raw.targetLocal : (inheritOuter ? params.targetLocal : undefined));
      const targetLocal = normalizeTargetVec3(rawTarget, this._targetBuf);
      const surface = exiting ? spec.surface : (raw.surface !== undefined ? raw.surface : (inheritOuter ? params.surface : undefined));
      const itemBaseClip = exiting ? spec.baseClip : (raw.baseClip !== undefined ? raw.baseClip : baseClip);

      this._resetStage();
      let res = null;
      if (solver === 'social') {
        clearPlain(this._socialCtx);
        let ctxOk = true;
        for (let fi = 0; fi < socialCtxFields.length; fi += 1) {
          const fk = socialCtxFields[fi];
          const val = raw[fk] !== undefined ? raw[fk] : (raw.cue?.[fk] !== undefined ? raw.cue[fk] : params[fk]);
          if (val !== undefined) this._socialCtx[fk] = val;
        }
        if (raw.context !== undefined && raw.context !== null) {
          ctxOk = copySafeFields(raw.context, this._socialCtx);
        }
        if (!ctxOk) {
          rejected.push(Object.freeze({ id, key, solver, reason: 'invalid_context', fallback: entry.fallbacks[0] ?? 'idle' }));
          continue;
        }
        if (hasDynOverride) {
          if (finalEquipment !== undefined) this._socialCtx.equipment = finalEquipment;
          if (finalBroken !== undefined) this._socialCtx.brokenParts = finalBroken;
          if (finalOccupied !== undefined) this._socialCtx.occupiedHands = finalOccupied;
        }
        this._socialInput.key = key;
        this._socialInput.binding = solverBinding;
        this._socialInput.basePose = this._basePose;
        this._socialInput.baseClip = itemBaseClip;
        this._socialInput.phase = phase;
        this._socialInput.u = u;
        this._socialInput.weight = weight;
        this._socialInput.mask = this._maskArray;
        this._socialInput.targetLocal = targetLocal;
        this._socialInput.surface = surface;
        this._socialInput.timeline = timeline;
        this._socialInput.context = this._socialCtx;
        res = sampleSocialPose(this._socialInput, this._scratchOut);
      } else if (solver === 'habit') {
        clearPlain(this._habitCtx);
        let ctxOk = true;
        for (let fi = 0; fi < habitCtxFields.length; fi += 1) {
          const fk = habitCtxFields[fi];
          const val = raw[fk] !== undefined ? raw[fk] : (raw.cue?.[fk] !== undefined ? raw.cue[fk] : params[fk]);
          if (val !== undefined) this._habitCtx[fk] = val;
        }
        if (raw.context !== undefined && raw.context !== null) {
          ctxOk = copySafeFields(raw.context, this._habitCtx);
        }
        if (!ctxOk) {
          rejected.push(Object.freeze({ id, key, solver, reason: 'invalid_context', fallback: entry.fallbacks[0] ?? 'idle' }));
          continue;
        }
        if (hasDynOverride) {
          if (finalEquipment !== undefined) this._habitCtx.equipment = finalEquipment;
          if (finalBroken !== undefined) this._habitCtx.brokenParts = finalBroken;
          if (finalOccupied !== undefined) this._habitCtx.occupiedHands = finalOccupied;
        }
        const isForage = forageKeys.has(key);
        const shiftForMain = hasMainDelta && isForage;
        let habitTarget = targetLocal;
        let habitSurface = surface;
        if (shiftForMain && Array.isArray(targetLocal) && targetLocal.length === 3 &&
            Number.isFinite(targetLocal[0]) && Number.isFinite(targetLocal[1]) && Number.isFinite(targetLocal[2])) {
          this._habitTargetBuf[0] = targetLocal[0] - mainDelta[0];
          this._habitTargetBuf[1] = targetLocal[1] - mainDelta[1];
          this._habitTargetBuf[2] = targetLocal[2] - mainDelta[2];
          habitTarget = this._habitTargetBuf;
        } else if (shiftForMain && isPlainRecord(surface) && Array.isArray(surface.at) && surface.at.length === 3 &&
            Number.isFinite(surface.at[0]) && Number.isFinite(surface.at[1]) && Number.isFinite(surface.at[2])) {
          habitSurface = {
            ...surface,
            at: [surface.at[0] - mainDelta[0], surface.at[1] - mainDelta[1], surface.at[2] - mainDelta[2]],
          };
        }
        const useRichBase = hasMainDelta && postureKeys.has(key);
        this._habitInput.key = key;
        this._habitInput.binding = solverBinding;
        this._habitInput.basePose = useRichBase ? this._habitBasePose : this._basePose;
        this._habitInput.baseClip = itemBaseClip;
        this._habitInput.phase = phase;
        this._habitInput.u = u;
        this._habitInput.weight = weight;
        this._habitInput.mask = this._maskArray;
        this._habitInput.targetLocal = habitTarget;
        this._habitInput.surface = habitSurface;
        this._habitInput.timeline = timeline;
        this._habitInput.context = this._habitCtx;
        this._habitInput.phaseRad = entry.mode === 'loop' ? phaseRadForLoop : 0;
        // Keep FittedMotion world-space supports on the post-clamp FittedMotion check
        // (HabitPose verifies in actor-local space with mainDelta = [0, 0, 0]).
        this._habitInput.supports = exiting ? spec.supports : (raw.supports !== undefined ? raw.supports : params.supports);
        this._habitInput.maxResidualM = exiting ? spec.maxResidualM : (raw.maxResidualM !== undefined ? raw.maxResidualM : params.maxResidualM);
        this._habitInput.maxFootDriftM = exiting ? spec.maxFootDriftM : (raw.maxFootDriftM !== undefined ? raw.maxFootDriftM : params.maxFootDriftM);
        this._habitInput.occupiedHands = finalOccupied;
        this._habitInput.allowPreviewGauge = exiting ? spec.allowPreviewGauge : (raw.allowPreviewGauge !== undefined ? raw.allowPreviewGauge : params.allowPreviewGauge);
        if (typeof this._habitInput.maxFootDriftM === 'number' && Number.isFinite(this._habitInput.maxFootDriftM)) {
          maxFootDriftM = Math.min(maxFootDriftM, this._habitInput.maxFootDriftM);
        }
        res = sampleHabitPose(this._habitInput, this._scratchOut);
      } else {
        // Equipment solver (`draw_bow`, `guard_shield`, and the 5 held attack variants).
        if (!this._solverBinding.implementations.includes('equipment') && !this._solverBinding.implementations.includes(key)) {
          rejected.push(
            Object.freeze({
              id,
              key,
              solver,
              reason: 'unregistered_implementation',
              fallback: entry.fallbacks[0] ?? 'idle',
            }),
          );
          this._activeOverlays.delete(id);
          continue;
        }
        clearPlain(this._equipCtx);
        if (raw.context !== undefined && raw.context !== null) {
          copySafeFields(raw.context, this._equipCtx);
        }
        clearPlain(this._equipMask);
        for (let i = 0; i < n; i += 1) {
          const w = this._maskArray[i];
          if (w > 0) this._equipMask[this.joints[i].joint.name] = w;
        }
        this._equipInput.key = key;
        this._equipInput.binding = solverBinding;
        this._equipInput.basePose = this._basePose;
        this._equipInput.phase = phase;
        this._equipInput.u = u;
        this._equipInput.weight = weight;
        this._equipInput.mask = this._equipMask;
        this._equipInput.targetLocal = targetLocal;
        this._equipInput.timeline = timeline;
        this._equipInput.context = this._equipCtx;
        this._equipInput.equipment = finalEquipment;
        this._equipInput.authorizedSkills = finalAuthSkills;
        this._equipInput.brokenParts = finalBroken;
        this._equipInput.occupiedHands = finalOccupied;
        this._equipInput.skillId = exiting ? spec.skillId : (raw.skillId !== undefined ? raw.skillId : params.skillId);
        this._equipInput.handAction = exiting ? spec.handAction : (raw.handAction !== undefined ? raw.handAction : params.handAction);
        res = sampleEquipmentPose(this._equipInput, this._scratchOut);
      }

      if (!res || res.ok !== true || this._stageInvalid) {
        this._resetStage();
        const rawReason = this._stageInvalid ? this._stageInvalidReason : (res?.reason ?? 'rejected');
        const reason = this._stageInvalid ? rawReason : this._refineChainRejection(rawReason, res?.missing);
        const row = {
          id,
          key,
          solver,
          reason,
          fallback: res?.fallback ?? entry.fallbacks[0] ?? 'idle',
        };
        if (res?.residualM !== undefined && res.residualM !== null) row.residualM = res.residualM;
        if (res?.maxResidualM !== undefined && res.maxResidualM !== null) row.maxResidualM = res.maxResidualM;
        if (res?.missing) row.missing = res.missing;
        rejected.push(Object.freeze(row));
        if (exiting || hardWithdrawReasons.has(reason) || track.lastEnvelope <= 0) {
          this._activeOverlays.delete(id);
          if (hardWithdrawReasons.has(reason)) {
            interrupted.push(Object.freeze({ id, key, reason }));
          }
        }
        continue;
      }

      // Accumulate staged deltas without re-multiplying the phase envelope.
      let written = 0;
      const usedChannels = [];
      for (let i = 0; i < this._stageLen; i += 1) {
        const idx = this._stageIdx[i];
        const b = this.joints[idx];
        const avail = Math.max(0, 1 - this._accumW[idx]);
        const eff = Math.min(this._stageW[i], avail);
        if (!(eff > 0)) continue;
        this._accumRx[idx] += this._stageRx[i] * eff;
        this._accumRy[idx] += this._stageRy[i] * eff;
        this._accumRz[idx] += this._stageRz[i] * eff;
        this._accumW[idx] += eff;
        this._jointTouched[idx] = 1;
        written += 1;
        if (b.channel) {
          occupiedChannelSet.add(b.channel);
          if (!usedChannels.includes(b.channel)) usedChannels.push(b.channel);
        }
        if (b.channel === 'legs' || fittedCtx?.legBones?.has(b.joint.name)) touchedLegs = true;
        if (fittedCtx?.loadedBones?.has(b.joint.name)) touchedLoaded = true;
      }
      this._resetStage();

      if (written > 0) {
        anyApplied = true;
        if (Array.isArray(res.usedHands)) {
          for (const h of res.usedHands) this._claimedHands.add(h);
        } else {
          if (usedChannels.includes('arm_L')) this._claimedHands.add('arm_L');
          if (usedChannels.includes('arm_R')) this._claimedHands.add('arm_R');
        }
      }

      const finalPhase = res.phase ?? phase;
      const finalU = res.u ?? u;
      track.lastPhase = finalPhase;
      track.lastU = finalU;
      track.lastEnvelope = typeof res.envelope === 'number' ? res.envelope : phaseEnvelope(finalPhase, finalU);
      const isDone = Boolean(res.done || done || (exiting && finalU >= 1));
      if (isDone) this._activeOverlays.delete(id);

      const appliedRow = {
        id,
        key,
        solver,
        layer: entry.layer,
        priority: entry.priority,
        phase: finalPhase,
        u: finalU,
        weight,
        exiting,
        written,
        channels: Object.freeze(usedChannels),
        usedChains: res.usedChains ?? emptyArray,
      };
      if (res.anchorId) appliedRow.anchorId = res.anchorId;
      if (res.residualM !== undefined && res.residualM !== null) appliedRow.residualM = res.residualM;
      if (res.previewOnly) appliedRow.previewOnly = true;
      const frozenRow = Object.freeze(appliedRow);
      applied.push(frozenRow);
      appliedById.set(id, frozenRow);

      if (solver === 'habit' && res.anchorId && (forageKeys.has(key) || postureKeys.has(key))) {
        const goal = Array.isArray(targetLocal) && targetLocal.length === 3
          ? [targetLocal[0], targetLocal[1], targetLocal[2]]
          : Array.isArray(surface?.at) && surface.at.length === 3
            ? [surface.at[0], surface.at[1], surface.at[2]]
            : null;
        if (goal) {
          const tol =
            typeof raw.maxResidualM === 'number' && Number.isFinite(raw.maxResidualM)
              ? raw.maxResidualM
              : typeof res.maxResidualM === 'number' && Number.isFinite(res.maxResidualM)
                ? res.maxResidualM
                : typeof params.maxResidualM === 'number' && Number.isFinite(params.maxResidualM)
                  ? params.maxResidualM
                  : 0.001;
          contactChecks.push({
            id,
            key,
            anchorId: res.anchorId,
            targetLocal: goal,
            maxResidualM: tol,
            fallback: entry.fallbacks[0] ?? 'idle',
            enforce: finalPhase === 'hold' && weight >= 1 - 1e-6 && rigidContactEnforceKeys.has(key),
          });
        }
      }
    }

    // Apply accumulated deltas to poseTarget (fitted) or live joint rotations (non-fitted).
    if (anyApplied) {
      for (let i = 0; i < n; i += 1) {
        if (!this._jointTouched[i] || i === this._rootIndex) continue;
        const b = this.joints[i];
        const off = i * 3;
        const nx = this._basePose[off] + this._accumRx[i];
        const ny = this._basePose[off + 1] + this._accumRy[i];
        const nz = this._basePose[off + 2] + this._accumRz[i];
        if (poseTarget) {
          const arr = poseTarget.rotation[b.joint.name];
          if (arr) {
            arr[0] = nx;
            arr[1] = ny;
            arr[2] = nz;
          } else {
            poseTarget.rotation[b.joint.name] = [nx, ny, nz];
          }
        } else {
          b.joint.rotation.x = nx;
          b.joint.rotation.y = ny;
          b.joint.rotation.z = nz;
        }
      }
    }

    let contactCheckReport = null;
    const buildComposition = () =>
      Object.freeze({
        applied: Object.freeze([...applied]),
        rejected: Object.freeze([...rejected]),
        active: Object.freeze([...this._activeOverlays.keys()]),
        interrupted: Object.freeze([...interrupted]),
        contactCheck: contactCheckReport,
        occupiedChannels: Object.freeze([...occupiedChannelSet].sort()),
      });

    // For non-fitted rigs, run post-clamp end-effector residual check here.
    if (!poseTarget && anyApplied && contactChecks.length > 0 && this._hasPivots) {
      const failures = [];
      const measured = [];
      for (let i = 0; i < n; i += 1) {
        const b = this.joints[i];
        const fr = this._fkPose.rotation[b.joint.name];
        if (b.joint.name === 'root') {
          fr[0] = fr[1] = fr[2] = 0;
        } else {
          fr[0] = b.joint.rotation.x;
          fr[1] = b.joint.rotation.y;
          fr[2] = b.joint.rotation.z;
        }
      }
      const world = poseWorldByBone({ joints: this._fkNodes, pose: this._fkPose });
      for (const cc of contactChecks) {
        const anchor = this._anchorById.get(cc.anchorId);
        if (!anchor || !world[anchor.bone]) continue;
        const dist = Math.sqrt(computeDistanceSqFromMatrix(anchor.at, world[anchor.bone], cc.targetLocal));
        const ok = Number.isFinite(dist) && dist <= cc.maxResidualM;
        measured.push(Object.freeze({ id: cc.id, key: cc.key, anchorId: cc.anchorId, residualM: dist, maxResidualM: cc.maxResidualM, ok }));
        if (cc.enforce && !ok) {
          failures.push(
            Object.freeze({
              id: cc.id,
              key: cc.key,
              reason: 'residual_exceeded',
              anchorId: cc.anchorId,
              residualM: dist,
              maxResidualM: cc.maxResidualM,
              fallback: cc.fallback,
            }),
          );
        }
      }
      if (failures.length > 0) {
        for (let i = 0; i < n; i += 1) {
          if (!this._jointTouched[i] || i === this._rootIndex) continue;
          const b = this.joints[i];
          const off = i * 3;
          b.joint.rotation.x = this._basePose[off];
          b.joint.rotation.y = this._basePose[off + 1];
          b.joint.rotation.z = this._basePose[off + 2];
        }
        anyApplied = false;
        contactCheckReport = Object.freeze({ ok: false, reverted: true, failures: Object.freeze(failures), measured: Object.freeze(measured) });
        for (const f of failures) {
          rejected.push(Object.freeze({ id: f.id, key: f.key, solver: 'habit', reason: f.reason, fallback: f.fallback, residualM: f.residualM, maxResidualM: f.maxResidualM }));
        }
        applied.length = 0;
      } else if (measured.length > 0) {
        contactCheckReport = Object.freeze({ ok: true, reverted: false, failures: emptyArray, measured: Object.freeze(measured) });
      }
    }

    return {
      applied: anyApplied,
      touchedLegs,
      touchedLoaded,
      maxFootDriftM,
      contactChecks,
      onRevert: (failures, report) => {
        contactCheckReport = report;
        for (const f of failures) {
          rejected.push(
            Object.freeze({
              id: f.id ?? null,
              key: f.key ?? null,
              solver: f.key ? (appliedById.get(f.id)?.solver ?? 'habit') : 'contact',
              reason: f.reason,
              fallback: f.fallback ?? 'idle',
              ...(f.residualM !== undefined ? { residualM: f.residualM } : {}),
              ...(f.maxResidualM !== undefined ? { maxResidualM: f.maxResidualM } : {}),
              ...(f.contactId !== undefined ? { contactId: f.contactId } : {}),
              ...(f.distanceM !== undefined ? { distanceM: f.distanceM } : {}),
            }),
          );
        }
        applied.length = 0;
      },
      onVerified: (report) => {
        contactCheckReport = report;
      },
      getComposition: buildComposition,
      composition: poseTarget ? null : buildComposition(),
    };
  }

  update(t, clip = 'idle', params = empty) {
    if (this.disposed || this.handle.disposed) return false;
    this._syncHandleReferences();
    const safeParams = params && typeof params === 'object' ? params : empty;
    const requested = typeof clip === 'string' ? clip : 'idle';
    const special = this.handle.special;
    clip = actionKey(requested, special);
    const aliased = this.actionAliases.get(requested) ?? this.actionAliases.get(clip);
    const bound =
      this.actionBindings.get(requested) ??
      this.actionBindings.get(clip) ??
      (aliased ? this.actionBindings.get(aliased) : null);
    const variants = this.handle.variants;
    let basic = clip === 'attack';
    let clipOverlaySpec = null;
    const clipRejected = [];
    let effectiveParams = safeParams;

    if (bound) {
      let merged = safeParams;
      if (bound.params) merged = { ...bound.params, ...safeParams };
      if (bound.headLook && merged.headLook == null) {
        merged = merged === safeParams ? { ...safeParams, headLook: bound.headLook } : { ...merged, headLook: bound.headLook };
      }
      effectiveParams = merged;
      clip = bound.variant ?? bound.baseClip;
      basic = bound.baseClip === 'attack' && !bound.variant;
    } else if (clip !== special && isLayerKey(requested) && !(Array.isArray(this.handle.clips) && this.handle.clips.includes(requested))) {
      const cat = creatureVocabulary.categoryOf(requested);
      if (cat === 'primitive') {
        const entry = creatureVocabulary.get(requested);
        clipOverlaySpec = {
          id: `__clip__:${requested}`,
          key: requested,
          fromClip: true,
        };
        clip = isSafeKey(safeParams.baseClip) ? safeParams.baseClip : (entry?.baseClip ?? 'idle');
        basic = clip === 'attack';
      } else if (cat === 'conditional') {
        const preset = this.handle.motionFit?.preset ?? null;
        if ((requested === 'crouch' || requested === 'sit' || requested === 'lie_down') && this.handle.fitted && preset === 'humanoid') {
          clip = requested;
        } else if ((requested === 'trot' || requested === 'gallop') && this.handle.fitted && preset === 'ungulate') {
          clip = requested;
        } else if (requested === 'preen') {
          clip = 'preen';
        } else if (requested === 'crouch' || requested === 'sit' || requested === 'lie_down') {
          clipOverlaySpec = {
            id: `__clip__:${requested}`,
            key: requested,
            fromClip: true,
          };
          clip = 'idle';
        } else {
          const fallback = requested === 'gallop' ? 'run' : 'walk';
          clipRejected.push(Object.freeze({ id: null, key: requested, solver: 'fitted_motion', reason: 'missing_preset', fallback }));
          clip = fallback;
        }
      } else if (cat === 'variant') {
        const isAlert = requested === 'alert';
        const hasAlert = isAlert && Boolean(variants?.hearing);
        const hasHandVar = !isAlert && Boolean(variants?.arms && variants.clips.includes(requested));
        if (hasAlert || hasHandVar) {
          clip = requested;
        } else {
          const fallback = isAlert ? 'idle' : 'attack';
          clipRejected.push(
            Object.freeze({
              id: null,
              key: requested,
              solver: isAlert ? 'hearing' : 'hand_action',
              reason: isAlert ? 'missing_hearing' : 'missing_hand_action',
              fallback,
            }),
          );
          clip = fallback;
          basic = clip === 'attack';
        }
      } else if (cat === 'legacy_wrapper') {
        const proof = creatureVocabulary.verifyLegacyWrapper(requested, this._solverBinding);
        if (proof.ok) {
          clip = proof.target === 'special' ? (special ?? 'idle') : proof.target;
          basic = clip === 'attack';
        } else {
          clipRejected.push(Object.freeze({ id: null, key: requested, solver: 'legacy_wrapper', reason: proof.reason, fallback: 'idle' }));
          clip = 'idle';
        }
      }
    } else {
      const isSpecialSlot = clip === special || (Array.isArray(this.handle.clips) && this.handle.clips.includes(clip));
      if (!isSpecialSlot && !creatureVocabulary.isBase(clip) && !hasOwn(variantNames, clip) && clip !== 'preen' && clip !== 'trot' && clip !== 'gallop' && clip !== 'crouch' && clip !== 'sit' && clip !== 'lie_down') {
        const reason = dangerousKeys.has(requested) ? 'dangerous_key' : 'unknown_action';
        clipRejected.push(Object.freeze({ id: null, key: requested, solver: null, reason, fallback: 'idle' }));
        clip = 'idle';
        basic = false;
      } else {
        clip = resolveMotionClip(clip, variants, effectiveParams);
      }
    }

    const trackKey = bound ? bound.id : clipOverlaySpec ? requested : clip;
    const distance = effectiveParams.distance ?? 0;
    const overlaySig = this._buildOverlaySignature(effectiveParams, clipOverlaySpec);
    const overlaySigChanged = this._overlaysChanged || overlaySig !== this._lastOverlaySig;
    const changed = this.clip !== clip || this.requestedClip !== trackKey || overlaySigChanged;
    if (distance >= 95) return false;
    if (effectiveParams.paused === true && this.last !== -Infinity && !changed) return false;
    if (!changed && !animationDue(distance, t, this.last)) return false;

    if (changed || t < this.last) this.start = t;
    this.last = t;
    this.clip = clip;
    this.requestedClip = trackKey;
    this._lastOverlaySig = overlaySig;
    this._overlaysChanged = false;

    const d = bound ? bound.dna : this.dna;
    const type = d.archetype;
    const travelling = clip === 'walk' || clip === 'run' || clip === 'backstep' || clip === 'prowl';
    const speed = (clip === 'run' ? 1.85 : clip === 'prowl' ? 0.56 : clip === 'backstep' ? -0.75 : 1) * (bound?.speedScale ?? 1);
    const beat = t * tau * d.strideHz * speed + this.phase;
    const breath = sin(t * tau * d.breathHz + this.phase);
    const pulse = Math.pow((1 + sin(t * 0.93 + this.phase)) / 2, 4);
    const elapsed = Math.max(0, effectiveParams.attackElapsed ?? effectiveParams.actionElapsed ?? (t - this.start));
    let attackTime = elapsed;
    if (basic && effectiveParams.attackElapsed == null && effectiveParams.actionElapsed == null) {
      attackTime %= d.windup + d.strike + d.recovery;
    }

    let hand =
      (variants?.arms && (basic || variants.clips.includes(clip)) && clip.startsWith('attack_') && hasOwn(variantNames, clip)) ||
      Boolean(bound?.variant && bound.variant.startsWith('attack_') && hasOwn(variantNames, bound.variant));
    let shield = bound?.variant ? bound.shield : variants?.shield;
    if (effectiveParams.brokenParts !== undefined) {
      if (hand && hasBrokenArm(effectiveParams.brokenParts, 'arm_R')) {
        hand = false;
        clipRejected.push(Object.freeze({ id: null, key: clip, solver: 'hand_action', reason: 'broken_limb', fallback: 'idle' }));
      }
      if (shield && hasBrokenArm(effectiveParams.brokenParts, 'arm_L')) shield = false;
    }

    const hearingHabit = bound?.variant === 'alert' ? bound.hearing : variants?.hearing;
    const hearing = hearingHabit && hearingPose(hearingHabit, clip, elapsed, this.phase, effectiveParams.alertYaw);
    const timeline = effectiveParams.timeline;
    if (hand && timeline) {
      const { startMs, activeAtMs, recoverAtMs, endMs, elapsedMs } = timeline;
      const now = startMs + elapsedMs;
      if (startMs <= activeAtMs && activeAtMs < recoverAtMs && recoverAtMs < endMs && Number.isFinite(now)) {
        attackTime =
          now < activeAtMs
            ? (d.windup * elapsedMs) / (activeAtMs - startMs)
            : now < recoverAtMs
              ? d.windup + (d.strike * (now - activeAtMs)) / (recoverAtMs - activeAtMs)
              : d.windup + d.strike + (d.recovery * (now - recoverAtMs)) / (endMs - recoverAtMs);
      }
    }

    const heavy = this.handle.motionFit?.preset === 'heavy' && ['attack', 'attack_claw_l', 'attack_claw_r'].includes(clip);
    const baseClip = this.action.sample(heavy ? 'idle' : clip, attackTime, beat, d);
    const windup = clip === 'attack' && elapsed < d.windup;
    const baseTime = travelling ? beat / ((clip === 'run' ? 1.85 : 1) * this.pace) : t + this.phase;
    this.base(baseTime, heavy || windup ? 'idle' : clip === 'attack' ? 'attack' : baseClip, effectiveParams, true);

    const motion = travelling ? 1 : 0.18;
    const wave = sin(beat) * motion;
    for (let i = 0; i < this.joints.length; i += 1) {
      const bone = this.joints[i];
      if (bone.isDuplicate) continue;
      const { joint, role, side, segment } = bone;
      const r = joint.rotation;
      const p = joint.position;
      if (joint.name === 'root') {
        if (joint.pivotLocal) {
          p.x = joint.pivotLocal.x;
          p.y = joint.pivotLocal.y;
          p.z = joint.pivotLocal.z;
        }
        r.x = r.y = r.z = 0;
        continue;
      }
      if (bone.main) {
        p.y += d.breath * breath;
        p.x += d.lateral * wave;
        if (type === 'floating_ethereal') p.y += 0.09 * sin(beat);
        if (type === 'colossal_boss') p.y += 0.065 * motion * (1 - Math.abs(cos(beat)));
        if (type === 'aquatic') r.x += 0.08 * cos(beat);
        if (type === 'biped') r.x += 0.045 * motion;
        if (type === 'quadruped') r.x += 0.034 * motion * cos(2 * beat);
      }
      if (bone.body) {
        r.z += d.sway * wave * bone.share;
        r.y += (bone.rear ? -1 : 1) * d.counter * wave * bone.share;
        if (clip === 'attack') r.x += (-0.29 * this.action.load + 0.16 * this.action.force) * bone.share;
      }
      if (bone.limb && type === 'crustacean_arachnid') {
        r.z += side * motion * 0.29 * sin(beat + segment * 1.7);
        r.y += side * motion * 0.23 * cos(beat + segment * 1.7);
      }
      if (role === 'head' && !hearing && !hand) r.y += d.curiosity * sin(t * 1.37 + this.phase) * pulse;
      if (role === 'crest' || role === 'ear') r.x += 0.09 * sin(beat - d.crestLag);
      if (role === 'tail' || role === 'segment' || role === 'fin') {
        const bend = sin(beat - (segment + 1) * d.tailLag);
        r.y += d.sway * motion * bend * (type === 'serpentine' ? 1.85 : 1);
        if (type === 'aquatic') r.z += 0.075 * bend;
      }
      if ((!hearing && clip === 'idle') || clip === 'preen') {
        idlePose(joint, role, clip === 'preen' ? 'preen' : d.idle, pulse, beat, bone.share);
      }
      if (!(variants?.coffer && clip === 'attack_bite')) this.action.apply(bone);
      if (hearing) applyHearing(bone, hearing);
      if (hand) applyHandAction(bone, this.action, shield);
      // A fused lower leg cannot flatten an ankle. On a level stance leave
      // the pelvis in bind and shift breathing/rotation to the free trunk.
      if (bone.main && bone.rear && variants?.handAction && !this.handle.fitted && (hand || clip === 'idle')) {
        Object.assign(p, joint.pivotLocal);
        r.x = r.y = r.z = 0;
      }
      if (variants?.coffer) applyCoffer(bone, this.action);
    }

    const needsOverlays =
      hasExplicitCompositionParams(effectiveParams) ||
      clipOverlaySpec !== null ||
      this._activeOverlays.size > 0;
    const baseInfo = { hand, shield };
    const requests = needsOverlays ? this._collectRequests(effectiveParams, clipOverlaySpec, clipRejected) : emptyArray;
    const runOverlayPass = needsOverlays && (requests.length > 0 || this._activeOverlays.size > 0 || effectiveParams.interrupt !== undefined || effectiveParams.clearOverlays === true);

    if (this.handle.fitted) {
      this._finishOptions.anchorAliases =
        effectiveParams.anchorAliases !== undefined ? effectiveParams.anchorAliases : (this._anchorAliases ?? undefined);
      if (runOverlayPass) {
        this._finishOptions.applyOverlays = (pose, fittedCtx) =>
          this._runOverlays(t, clip, effectiveParams, baseInfo, pose, fittedCtx, requests, clipRejected);
        this._finishOptions.composition = undefined;
      } else {
        this._finishOptions.applyOverlays = null;
        this._finishOptions.composition =
          clipRejected.length === 0
            ? idleComposition
            : Object.freeze({
                applied: emptyArray,
                rejected: Object.freeze(clipRejected),
                active: emptyArray,
                interrupted: emptyArray,
                contactCheck: null,
                occupiedChannels: emptyArray,
              });
      }
      this.handle.fitted.finish(t, clip, effectiveParams, d, attackTime, this.phase / tau, this._finishOptions);
      this._finishOptions.applyOverlays = null;
      this.motionState = this.handle.fitted.state;
      return true;
    }

    let composition = idleComposition;
    if (runOverlayPass) {
      const overlayRes = this._runOverlays(t, clip, effectiveParams, baseInfo, null, null, requests, clipRejected);
      composition = overlayRes.composition ?? idleComposition;
    } else if (clipRejected.length > 0) {
      composition = Object.freeze({
        applied: emptyArray,
        rejected: Object.freeze(clipRejected),
        active: emptyArray,
        interrupted: emptyArray,
        contactCheck: null,
        occupiedChannels: emptyArray,
      });
    }

    // Single final commit per unique bone per frame; root never moves or rotates.
    for (let i = 0; i < this._uniqueJoints.length; i += 1) {
      const joint = this._uniqueJoints[i];
      if (joint.name === 'root') {
        if (joint.pivotLocal) {
          joint.position.x = joint.pivotLocal.x;
          joint.position.y = joint.pivotLocal.y;
          joint.position.z = joint.pivotLocal.z;
        }
        joint.rotation.x = joint.rotation.y = joint.rotation.z = 0;
      } else {
        const r = joint.rotation;
        if (!Number.isFinite(r.x)) r.x = 0;
        if (!Number.isFinite(r.y)) r.y = 0;
        if (!Number.isFinite(r.z)) r.z = 0;
      }
      commitJoint(joint);
    }

    this.motionState = {
      t,
      clip,
      requestedClip: trackKey,
      phase: this.phase,
      composition,
    };
    return true;
  }
}

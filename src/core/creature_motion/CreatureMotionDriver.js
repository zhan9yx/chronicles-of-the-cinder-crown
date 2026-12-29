import { commitJoint, jointLimits } from './JointConstraints.js';
import {
  ActionPose,
  TONGUE_BONE_RE,
  VOCAL_SAC_BONE_RE,
  actionKey,
  applyAmphibianAnatomyPose,
  applyCladeAttackDifferentiation,
  getExtendedCreatureClip,
  getSpeciesSkillClip,
  isAmphibianDna,
  isAmphibianVocalClip,
  isBearMaulClip,
  isExtendedCreatureClip,
  isFleeActionClip,
  isRevampActionClip,
  isSpeciesSkillClip,
  isTongueLashClip,
  sampleSkillVfxEvent,
  sampleSpeciesGelDeform,
} from './CreatureActions.js';
import { isHeavyPawEligible } from './HeavyStrike.js';
import { animationDue } from '../asset_runtime/AssetCadence.js';
import { motionDNA, phaseFor, inferClade } from './CreatureMotionDNA.js';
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
import { readMotionFit } from './MotionFit.js';
import { createFittedMotion } from './FittedMotion.js';
import { readSocketBindings } from './SocketBindings.js';
import { resolveAppendages } from './AppendageChains.js';
import {
  applyPoseFrameV2,
  compileRigBindPose,
  createMotionRuntimeStateV2,
  evaluateMotionPoseV2,
  isMigratedV2Action,
  resolveMotionV2,
} from './MotionProgramRuntime.js';

const tau = 2 * Math.PI;
const { sin, cos } = Math;
const empty = Object.freeze({});
const emptyArray = Object.freeze([]);
const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const dangerousKeys = new Set(['__proto__', 'constructor', 'prototype']);
const numericKeyRe = /^\d+$/;
const invalidPropSentinel = Symbol('invalidProp');
const mapSizeGetter = Object.getOwnPropertyDescriptor(Map.prototype, 'size').get;
const appendageBrokenReasons = new Set([
  'broken_chain',
  'parent_cycle',
  'missing_parent',
  'coverage_mismatch',
  'side_mismatch',
  'duplicate_bone',
  'empty_bone',
  'invalid_chain',
]);
const bowLiveSocketIds = new Set([
  'bow', 'hand.L', 'grip.L', 'weapon_l', 'hand_l', 'hand.R', 'grip.R', 'weapon_r', 'hand_r',
]);
const shieldLiveSocketIds = new Set([
  'shield', 'shield.L', 'shield_l', 'offhand', 'hand.L', 'grip.L', 'hand_l',
]);
const hornLiveSocketIds = new Set([
  'horn', 'hand.R', 'grip.R', 'hand.L', 'grip.L', 'weapon_r', 'hand_r', 'hand_l', 'tool',
]);
const bowParentBones = new Set(['arm_L_lower', 'arm_R_lower', 'hand_L', 'hand_R']);
const shieldParentBones = new Set(['arm_L_lower', 'hand_L']);
const slotVocabAliases = Object.freeze({
  bow: Object.freeze(['bow', 'hand_l', 'hand_r', 'weapon_r']),
  shield: Object.freeze(['shield', 'shield_l', 'offhand', 'hand_l']),
  horn: Object.freeze(['horn', 'hand_r', 'tool']),
});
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

function readOwnEnumerableData(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, present: false, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, present: true, value: undefined };
  return { ok: true, present: true, value: desc.value };
}

function isSafeSocketId(value) {
  return isSafeKey(value) && value !== 'root' && value !== '__display_stand' && !numericKeyRe.test(value);
}

function isObject3DLike(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (hasOwnAccessor(value, 'isObject3D')) return false;
  return value.isObject3D === true;
}

function readSafeParent(node) {
  if (!node || typeof node !== 'object' || hasOwnAccessor(node, 'parent')) return null;
  return node.parent ?? null;
}

function snapshotSocketContainer(sockets) {
  if (sockets === null || sockets === undefined || typeof sockets !== 'object' || Array.isArray(sockets)) {
    return null;
  }
  const proto = Object.getPrototypeOf(sockets);
  if (proto === Map.prototype) {
    const ownKeyCount = Reflect.ownKeys(sockets).length;
    if (ownKeyCount !== 0) return { kind: 'map_extra', ownKeyCount };
    const entries = [];
    try {
      for (const [k, v] of Map.prototype.entries.call(sockets)) {
        entries.push([k, v, isObject3DLike(v) ? readSafeParent(v) : undefined]);
      }
    } catch {
      return { kind: 'invalid' };
    }
    return { kind: 'map', entries };
  }
  if (proto === Object.prototype || proto === null) {
    const keys = Reflect.ownKeys(sockets);
    const entries = [];
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      const desc = Object.getOwnPropertyDescriptor(sockets, key);
      if (!desc) continue;
      const hasData = hasOwn(desc, 'value');
      const val = hasData ? desc.value : desc.get;
      const parent = hasData && isObject3DLike(val) ? readSafeParent(val) : undefined;
      entries.push([key, hasData, desc.enumerable === true, val, parent]);
    }
    return { kind: 'dict', entries };
  }
  return null;
}

function socketContainerMatchesSnapshot(sockets, prev) {
  if (sockets === null || sockets === undefined || typeof sockets !== 'object' || Array.isArray(sockets)) {
    return prev === null;
  }
  const proto = Object.getPrototypeOf(sockets);
  if (proto === Map.prototype) {
    const ownKeyCount = Reflect.ownKeys(sockets).length;
    if (ownKeyCount !== 0) return prev?.kind === 'map_extra' && prev.ownKeyCount === ownKeyCount;
    if (prev?.kind !== 'map') return false;
    try {
      if (mapSizeGetter.call(sockets) !== prev.entries.length) return false;
      for (let i = 0; i < prev.entries.length; i += 1) {
        const entry = prev.entries[i];
        if (!Map.prototype.has.call(sockets, entry[0])) return false;
        const val = Map.prototype.get.call(sockets, entry[0]);
        if (!Object.is(val, entry[1])) return false;
        if (isObject3DLike(val) && readSafeParent(val) !== entry[2]) return false;
      }
    } catch {
      return false;
    }
    return true;
  }
  if (proto === Object.prototype || proto === null) {
    if (prev?.kind !== 'dict') return false;
    const keys = Reflect.ownKeys(sockets);
    if (keys.length !== prev.entries.length) return false;
    for (let i = 0; i < prev.entries.length; i += 1) {
      const entry = prev.entries[i];
      const desc = Object.getOwnPropertyDescriptor(sockets, entry[0]);
      if (!desc) return false;
      const hasData = hasOwn(desc, 'value');
      if (hasData !== entry[1] || (desc.enumerable === true) !== entry[2]) return false;
      const val = hasData ? desc.value : desc.get;
      if (!Object.is(val, entry[3])) return false;
      if (hasData && isObject3DLike(val) && readSafeParent(val) !== entry[4]) return false;
    }
    return true;
  }
  return prev === null;
}

function findCommonObject3DAncestor(joints) {
  const objs = [];
  const seen = new Set();
  for (let i = 0; i < joints.length; i += 1) {
    const j = joints[i].joint;
    const obj = isObject3DLike(j.object3D) ? j.object3D : (isObject3DLike(j) ? j : null);
    if (obj && !seen.has(obj)) {
      seen.add(obj);
      objs.push(obj);
    }
  }
  if (objs.length === 0) return null;
  const ancestorChain = (node) => {
    const chain = [];
    const visited = new Set();
    let cur = node;
    let depth = 0;
    while (cur && isObject3DLike(cur) && !visited.has(cur) && depth <= 128) {
      visited.add(cur);
      chain.push(cur);
      if (hasOwnAccessor(cur, 'parent')) break;
      const parent = cur.parent;
      if (!parent || typeof parent !== 'object') break;
      if (hasOwnAccessor(parent, 'children')) break;
      if (Array.isArray(parent.children) && !parent.children.includes(cur)) break;
      cur = parent;
      depth += 1;
    }
    chain.reverse();
    return chain;
  };
  const common = ancestorChain(objs[0]);
  for (let i = 1; i < objs.length && common.length > 0; i += 1) {
    const chain = ancestorChain(objs[i]);
    let k = 0;
    const lim = Math.min(common.length, chain.length);
    while (k < lim && common[k] === chain[k]) k += 1;
    common.length = k;
  }
  if (common.length === 0) return null;
  let lca = common[common.length - 1];
  if (objs.length === 1 && !hasOwnAccessor(lca, 'name') && lca.name !== 'root' && common.length >= 2) {
    const parent = common[common.length - 2];
    if (!hasOwnAccessor(parent, 'isScene') && parent.isScene !== true) lca = parent;
  }
  if (!hasOwnAccessor(lca, 'isScene') && lca.isScene === true) return null;
  return lca;
}

function mergeBrokenList(staticSrc, dynSrc) {
  const staticEmpty =
    staticSrc === undefined ||
    staticSrc === null ||
    (Array.isArray(staticSrc) && staticSrc.length === 0) ||
    (staticSrc instanceof Set && staticSrc.size === 0);
  const dynEmpty = dynSrc === undefined || dynSrc === null;
  if (dynEmpty) return staticSrc;
  if (staticEmpty) return dynSrc;
  if ((Array.isArray(staticSrc) || staticSrc instanceof Set) && (Array.isArray(dynSrc) || dynSrc instanceof Set)) {
    const merged = new Set();
    for (const item of staticSrc) merged.add(item);
    for (const item of dynSrc) merged.add(item);
    return [...merged];
  }
  return dynSrc;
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
  const isVocalSac = VOCAL_SAC_BONE_RE.test(key);
  const isTongue = TONGUE_BONE_RE.test(key);
  const role = isVocalSac ? 'vocal_sac' : isTongue ? 'tongue' : key.split('_')[0];
  const segment = Number(key.match(/\d+/)?.[0] ?? 0);
  const fold = ({ shoulder: 0, inner: 1, wrist: 2, tip: 3, outer: 2 })[key.split('_').at(-1)] ?? 0;
  const side = joint.side ?? (/_(?:L|FL|BL)(?:_|$)/i.test(key) ? -1 : 1);
  const channel = (isVocalSac || isTongue) ? 'head' : inferChannel(key, role, side);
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
    rest: [0.62, -0.15, -0.68, 0.16][fold],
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

function idlePose(joint, role, idle, pulse, beat, share, activePreen = false) {
  const r = joint.rotation;
  if ((role === 'head' || role === 'neck') && idle === 'preen' && !activePreen) {
    // Subtle idle head tilt only; full wing-lift preening runs only on explicit preen clip.
    r.y += pulse * 0.14 * share;
    r.z += pulse * 0.06 * share;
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

function applyPreenPose(bone, elapsed, beat) {
  const { joint, role, side, fold, share } = bone;
  const r = joint.rotation;
  const cycleU = ((elapsed % 2.4) + 2.4) % 2.4 / 2.4;
  const liftEnv = cycleU < 0.20 ? smooth(cycleU / 0.20) : cycleU > 0.84 ? 1 - smooth((cycleU - 0.84) / 0.16) : 1;
  const reachEnv = cycleU < 0.18 ? 0 : cycleU < 0.34 ? smooth((cycleU - 0.18) / 0.16) : cycleU > 0.80 ? 1 - smooth((cycleU - 0.80) / 0.16) : 1;
  const peckEnv = cycleU < 0.26 || cycleU > 0.78 ? 0 : Math.min(1, smooth((cycleU - 0.26) / 0.08) * (1 - smooth((cycleU - 0.70) / 0.08)));
  const tremor = sin(4 * beat);
  if (role === 'wing') {
    if (side < 0) {
      // Unilateral left wing lift & slight spread (>= 15 deg), distinct from idle and bilateral fan.
      const liftZ = [0.46, 0.34, 0.40, 0.18][fold] ?? 0.34;
      const tremorAmp = [0.05, 0.07, 0.09, 0.11][fold] ?? 0.07;
      r.z += side * (liftZ * liftEnv + tremorAmp * tremor * reachEnv);
      if (fold === 0) {
        r.y += side * (-0.22 * liftEnv);
        r.x += 0.12 * liftEnv;
      }
    } else {
      // Opposite wing remains folded with only minimal counter-balance.
      if (fold === 0) r.z += side * (0.03 * liftEnv);
    }
  } else if (role === 'head' || role === 'neck') {
    // Neck/head dip & reach-back toward the lifted left wing (>= 20 deg).
    r.x += 0.44 * reachEnv * share;
    r.y += -0.78 * reachEnv * share;
    r.z += 0.26 * reachEnv * share;
  } else if (joint.name === 'jaw' || joint.name === 'beak_lower') {
    // Gentle beak micro-peck (>= 6 deg).
    r.x += (0.12 + 0.16 * Math.abs(tremor)) * Math.max(peckEnv, 0.55 * reachEnv);
  }
}

function inferWingBind(profile, dna, handle, joints) {
  const explicit = profile?.wingBind ?? dna?.wingBind ?? handle.motionProfile?.wingBind;
  if (explicit === 'folded' || explicit === 'spread') return explicit;
  const wings = joints.filter((b) => b.role === 'wing');
  if (wings.length === 0) return 'spread';
  const heightM = Math.max(0.05, Number(handle.bounds?.max?.y ?? 1) - Number(handle.bounds?.min?.y ?? 0));
  let maxDistalSpan = 0;
  for (const side of [-1, 1]) {
    let sumX = 0;
    let hasDistal = false;
    for (const b of wings) {
      if (b.side !== side || b.fold === 0) continue;
      const px = b.joint.pivotLocal?.x ?? 0;
      if (Number.isFinite(px)) {
        sumX += px;
        hasDistal = true;
      }
    }
    if (hasDistal) maxDistalSpan = Math.max(maxDistalSpan, Math.abs(sumX));
  }
  return maxDistalSpan < 0.25 * heightM ? 'folded' : 'spread';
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
    this.dna = motionDNA(profile ?? empty, handle.archetype, {
      id: handle.assetId,
      preset: handle.motionFit?.preset,
      speciesTaxonomy: handle.speciesTaxonomy,
    });
    const fitAssetId = handle.assetId || instanceId || '';
    if (handle.motionFit && fitAssetId && handle.joints) {
      try {
        const rawBendSign = handle.motionFit.bendSign;
        const clonedBendSign = rawBendSign && typeof rawBendSign === 'object' ? { ...rawBendSign } : rawBendSign;
        const rawFit = {
          version: handle.motionFit.version,
          preset: handle.motionFit.preset,
          contacts: handle.motionFit.contacts.map((c) => ({
            id: c.id,
            chain: [...c.chain],
            at: [...c.at],
            up: [...c.up],
            forward: [...c.forward],
            ...(c.bendSign !== undefined ? { bendSign: c.bendSign } : {}),
          })),
          anchors: (handle.motionFit.anchors || []).map((a) => ({
            id: a.id,
            bone: a.bone,
            at: [...a.at],
            up: [...a.up],
            forward: [...a.forward],
          })),
          ...(clonedBendSign !== undefined ? { bendSign: clonedBendSign } : {}),
        };
        const normalizedFit = readMotionFit(rawFit, handle.joints, {
          id: fitAssetId,
          archetype: handle.archetype,
          idle: this.dna.idle,
        });
        if (normalizedFit && normalizedFit.preset !== handle.motionFit.preset) {
          handle.motionFit = normalizedFit;
          if (handle.fitted && handle.bounds) {
            handle.fitted = createFittedMotion({
              fit: normalizedFit,
              nodes: Object.values(handle.joints),
              bounds: handle.bounds,
              variants: handle.motionVariants,
              anchorAliases: handle.anchorAliases,
            });
          }
        }
      } catch {
        // Keep original fit if handle is frozen or custom fixture
      }
    }
    this._clade = inferClade(handle.assetId, handle.archetype, this.dna.archetype);
    const _bMin = handle.bounds?.min;
    const _bMax = handle.bounds?.max;
    this._dims = (_bMin && _bMax)
      ? Object.freeze({
          heightM: Math.max(0.05, (Number(_bMax.y) - Number(_bMin.y)) || 1.0),
          lengthM: Math.max(0.05, (Number(_bMax.z) - Number(_bMin.z)) || 1.0),
        })
      : null;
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
      // Unlock species-authentic joint ROM on rigs whose builder-default limits were overly restrictive
      // (bear rear-up maul, scorpion overhead sting, spider web/silk, canine/feline sniff/stalk/stretch/howl,
      // avian peck/breath, serpent/drake spit/breath). Never modifies lower-arm or lower-leg limits.
      if (j.limits && typeof j.limits === 'object') {
        const isBearRig = this.dna.attackStyle === 'bear_maul' || this.dna.subClade === 'bear';
        const isScorpionRig = this.dna.subClade === 'scorpion';
        const isSpiderRig = this.dna.subClade === 'spider' || this.dna.archetype === 'crustacean_arachnid';
        const isSerpentRig = this.dna.subClade === 'serpent' || this.dna.archetype === 'serpentine';
        const isCanineRig = this.dna.subClade === 'canine' || this.dna.clade === 'canid';
        const isFelineRig = this.dna.subClade === 'feline' || this.dna.clade === 'feline';
        const isAvianRig = this.dna.subClade === 'avian' || this.dna.clade === 'avian' || this.dna.archetype === 'avian_winged';
        const isDrakeRig = this.dna.subClade === 'drake' || this.dna.clade === 'drake_reptile';
        const isStingerInsect = /(?:wasp|bee|hornet|mantis)/i.test(String(handle.assetId ?? handle.name ?? ''));
        const widenLimit = (minRx, maxRx, minRy, maxRy, minRz, maxRz, minBend) => {
          const rx = Array.isArray(j.limits.rx) ? [...j.limits.rx] : [-0.4, 0.4];
          const ry = Array.isArray(j.limits.ry) ? [...j.limits.ry] : [-0.4, 0.4];
          const rz = Array.isArray(j.limits.rz) ? [...j.limits.rz] : [-0.4, 0.4];
          if (minRx !== null && rx[0] > minRx) rx[0] = minRx;
          if (maxRx !== null && rx[1] < maxRx) rx[1] = maxRx;
          if (minRy !== null && ry[0] > minRy) ry[0] = minRy;
          if (maxRy !== null && ry[1] < maxRy) ry[1] = maxRy;
          if (minRz !== null && rz[0] > minRz) rz[0] = minRz;
          if (maxRz !== null && rz[1] < maxRz) rz[1] = maxRz;
          const next = { ...j.limits, rx, ry, rz };
          if (minBend !== null && (!Number.isFinite(next.bend) || next.bend < minBend)) next.bend = minBend;
          j.limits = next;
        };
        if (isBearRig) {
          if (b.main || j.name === 'pelvis') widenLimit(-0.82, 0.36, -0.36, 0.36, -0.28, 0.28, 0.88);
          else if (b.body) widenLimit(-0.38, 0.26, -0.48, 0.48, -0.28, 0.28, 0.52);
          else if (b.role === 'leg' && !b.lower && !b.rear) widenLimit(-1.28, 0.96, -0.66, 0.66, -0.54, 0.54, 1.38);
          else if (b.role === 'leg' && !b.lower && b.rear) widenLimit(-0.55, 0.72, null, null, null, null, 0.78);
        } else if (isScorpionRig || isStingerInsect) {
          if (b.role === 'tail' || /(?:abdomen|stinger|tail)/.test(j.name)) widenLimit(-0.82, 0.88, -0.52, 0.52, null, null, 0.92);
          else if ((b.role === 'arm' || b.role === 'claw' || b.role === 'pincer') && !b.lower) widenLimit(-0.62, 0.62, -0.65, 0.65, -0.55, 0.55, 0.74);
        } else if (isSpiderRig) {
          if (b.role === 'tail' || /(?:abdomen|tail)/.test(j.name)) widenLimit(-0.65, 0.55, -0.55, 0.55, null, null, 0.72);
          else if (b.body) widenLimit(-0.36, 0.36, -0.42, 0.42, -0.26, 0.26, 0.55);
          else if ((b.role === 'arm' || b.role === 'claw' || b.role === 'pincer') && !b.lower) widenLimit(-0.65, 0.65, -0.65, 0.65, -0.60, 0.60, 0.75);
        } else if (isSerpentRig) {
          if (b.role === 'tail' || b.role === 'spine' || b.role === 'segment' || b.role === 'neck' || b.role === 'head') {
            widenLimit(-0.52, 0.48, -0.56, 0.56, null, null, 0.66);
          } else if (b.role === 'jaw') {
            widenLimit(null, 0.78, null, null, null, null, null);
          }
        } else if (isCanineRig || isFelineRig) {
          if (b.role === 'neck' || b.role === 'head') widenLimit(-0.72, 0.76, -0.56, 0.56, -0.30, 0.30, 0.80);
          else if (b.main || j.name === 'pelvis') widenLimit(-0.40, 0.36, -0.36, 0.36, -0.26, 0.26, 0.50);
          else if (b.body) widenLimit(-0.40, 0.42, -0.36, 0.36, -0.26, 0.26, 0.52);
          else if (b.role === 'tail') widenLimit(-0.60, 0.58, -0.62, 0.62, null, null, 0.72);
          else if (b.role === 'jaw') widenLimit(null, 0.78, null, null, null, null, null);
        } else if (isAvianRig || isDrakeRig) {
          if (b.role === 'neck' || b.role === 'head') widenLimit(-0.58, 0.68, -0.56, 0.56, -0.28, 0.28, 0.74);
          else if (b.role === 'jaw') widenLimit(null, 0.78, null, null, null, null, null);
        }
      }
      b.baseLimits = j.limits;
    }
    this._hasLegs = this.joints.some((b) => b.role === 'leg');
    this._loadedBones = new Set();
    for (const b of this.joints) {
      if (b.role !== 'leg') continue;
      let cur = handle.joints[b.joint.parentId];
      while (cur && cur.name !== 'root') {
        this._loadedBones.add(cur.name);
        cur = handle.joints[cur.parentId];
      }
    }
    this._hasFreeTorso = this.joints.some(
      (b) => b.body && !b.rear && !b.main && !this._loadedBones.has(b.joint.name),
    );
    this._hasIdleAppendage = this.joints.some(
      (b) => !b.isDuplicate && (b.role === 'arm' || b.role === 'claw' || b.role === 'pincer' || b.role === 'antenna'),
    );
    this._hasHeadOrTail = this.joints.some(
      (b) => !b.isDuplicate && (b.role === 'head' || b.role === 'neck' || b.role === 'tail' || b.role === 'ear' || b.role === 'crest' || b.role === 'wing'),
    );
    this._vocalSacBones = this.joints.filter((b) => !b.isDuplicate && b.role === 'vocal_sac');
    this._tongueBones = this.joints.filter((b) => !b.isDuplicate && b.role === 'tongue');
    this._isAmphibian = isAmphibianDna(this.dna, {
      id: handle.assetId,
      name: handle.name,
      tags: handle.tags,
      preset: handle.motionFit?.preset,
      speciesTaxonomy: handle.speciesTaxonomy,
    });
    this.wingBind = inferWingBind(this._profile, this.dna, handle, this.joints);
    const wingRest = this.wingBind === 'folded' ? [0.06, 0.0, -0.22, 0.04] : [0.78, -0.35, -0.72, 0.16];
    const wingTuck = this.wingBind === 'folded' ? [0.08, 0, 0, 0] : [0.76, 0.42, 0.24, 0];
    const wingStroke = this.wingBind === 'folded' ? [0.68, 0.30, 0.28, 0.20] : [0.58, 0.24, 0.24, 0.18];
    for (const b of this.joints) {
      if (b.role === 'wing') {
        b.tuck = wingTuck[b.fold] ?? 0;
        b.rest = wingRest[b.fold] ?? wingRest[0];
        b.stroke = wingStroke[b.fold] ?? wingStroke[0];
      }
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
    this._cachedSocketSnapshot = null;
    this._cachedGroup = undefined;
    this._cachedObject3D = undefined;
    this._cachedDisposed = undefined;
    this._cachedChains = undefined;
    this._cachedAppendageChains = undefined;
    this._cachedFixedRoot = undefined;
    this._cachedParentIds = new Array(this.joints.length);
    this._cachedJointObjects = new Array(this.joints.length);
    this._cachedJointEmpty = new Array(this.joints.length);
    this._sceneRoot = null;
    this._verifiedAppendageChains = emptyArray;
    this._verifiedAppendageBones = emptyArray;
    this._appendageJointsSnapshot = emptyArray;
    this._staticAppendageProof = null;
    this._fixedRoot = false;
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
    this._motionProgramV2 = profile?.motionProgram ?? handle?.motionProgram ?? null;
    this._motionStateV2 = null;
    this._bindPoseV2 = null;
    this.lastMotionRoute = null;
    this._jointNameSet = new Set(this._uniqueJoints.map((j) => j.name));
    this.lastVfxEvent = null;
    this._lastVfxActive = false;
    this._lastVfxClip = null;
    this._lastVfxPhase01 = 0;
    try {
      if (Object.isExtensible(handle)) handle.lastVfxEvent = null;
    } catch {
      // Frozen handle in test fixture
    }

    if (handle.bodyBinding) this.setBodyBinding(handle.bodyBinding);
    else this._rebuildCapabilities();
    this._installCustomAnimateGuard(handle);
  }

  _dispatchSkillVfxEvent(clip, elapsed, duration, params) {
    const ev = sampleSkillVfxEvent(clip, elapsed, duration, this._jointNameSet);
    this.lastVfxEvent = ev;
    try {
      this.handle.lastVfxEvent = ev;
    } catch {
      // Frozen handle in test fixture
    }
    const risingEdge =
      ev.active &&
      (!this._lastVfxActive || this._lastVfxClip !== clip || ev.phase01 < this._lastVfxPhase01 - 0.25);
    if (risingEdge && typeof params?.onVfxEvent === 'function') {
      params.onVfxEvent(ev);
    }
    this._lastVfxActive = ev.active;
    this._lastVfxClip = ev.active ? clip : null;
    this._lastVfxPhase01 = ev.phase01;
    return ev;
  }

  _installCustomAnimateGuard(handle) {
    if (!handle || typeof handle !== 'object') return;
    const arch = String(this.dna?.archetype || handle.archetype || '').toLowerCase();
    const isLeggedGrounded =
      this._hasLegs &&
      !(
        arch === 'floating_ethereal' ||
        arch === 'aquatic' ||
        arch === 'aquatic_swimmer' ||
        arch === 'serpentine_aquatic' ||
        arch === 'serpentine' ||
        arch === 'serpentine_limbless'
      );
    try {
      const desc = Object.getOwnPropertyDescriptor(handle, 'animate');
      if (!Object.isExtensible(handle) || (desc && desc.configurable === false)) return;
      let currentFn = handle.animate;
      const driver = this;
      const maxIdleDyM = 0.0018;
      Object.defineProperty(handle, 'animate', {
        configurable: true,
        enumerable: true,
        get() {
          return currentFn;
        },
        set(nextFn) {
          if (typeof nextFn !== 'function' || nextFn.name === 'bound update' || nextFn._v7Guarded) {
            currentFn = nextFn;
            return;
          }
          const wrapped = function guardedCustomAnimate(t, rawClip = 'idle', params) {
            const clipKey = String(rawClip || 'idle').trim().toLowerCase();
            if (
              isRevampActionClip(clipKey) ||
              isSpeciesSkillClip(clipKey) ||
              (isLeggedGrounded && (
                clipKey === 'attack' ||
                (driver._isAmphibian && (clipKey === 'roar' || clipKey === 'special')) ||
                (driver.dna?.attackStyle === 'bear_maul' && (clipKey === 'attack_claw_l' || clipKey === 'attack_claw_r' || clipKey === 'roar'))
              ))
            ) {
              return driver.update(t, clipKey, params);
            }
            const out = nextFn.call(this, t, rawClip, params);
            if (!isLeggedGrounded) return out;
            const spd = Number(params?.speed ?? params?.speedMps ?? 0);
            const isIdle = (clipKey === '' || clipKey === 'idle' || clipKey === 'idle_alert' || clipKey === 'alert' || clipKey === 'stand')
              && (!Number.isFinite(spd) || Math.abs(spd) < 0.05);
            if (isIdle) {
              let transferredLift = 0;
              for (const b of driver.joints) {
                if (b.isDuplicate) continue;
                const j = b.joint;
                if ((b.main || driver._loadedBones.has(j.name)) && j.position && j.pivotLocal) {
                  const dy = j.position.y - j.pivotLocal.y;
                  if (Math.abs(dy) > maxIdleDyM) {
                    const clamped = Math.sign(dy) * maxIdleDyM;
                    transferredLift = dy - clamped;
                    j.position.y = j.pivotLocal.y + clamped;
                    if (j.object3D?.position) j.object3D.position.y = j.position.y;
                  }
                }
              }
              if (transferredLift !== 0) {
                const chestB = driver.jointByName.get('chest') || driver.jointByName.get('torso');
                const cj = chestB?.joint;
                if (cj?.rotation) {
                  const addPitch = Math.max(-0.012, Math.min(0.012, transferredLift * 1.4));
                  cj.rotation.x += addPitch;
                  if (cj.object3D?.rotation) cj.object3D.rotation.x = cj.rotation.x;
                }
              }
            }
            const allowGel = driver.handle.motionFit?.preset === 'gel' ||
              clipKey === 'slime_split_pulse' || clipKey === 'slime_absorb' ||
              clipKey === 'ghost_phase_wail' || clipKey === 'elemental_core_surge';
            for (const b of driver.joints) {
              if (b.isDuplicate) continue;
              const j = b.joint;
              if (!j?.rotation) continue;
              if (!allowGel && (j.name === 'root' || b.main || b.body) && j.scale) {
                j.scale.x = 1;
                j.scale.y = 1;
                j.scale.z = 1;
                if (j.object3D?.scale) j.object3D.scale.set(1, 1, 1);
              }
              if (b.role === 'tongue' || b.role === 'vocal_sac') {
                const isTongueAtk = clipKey === 'attack' && (driver._isAmphibian || driver.dna?.attackStyle === 'tongue_snap');
                applyAmphibianAnatomyPose(clipKey, b, driver.dna, Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t, driver._dims, driver._isAmphibian, isTongueAtk ? Math.max(0.95, (driver.dna.windup + driver.dna.strike + driver.dna.recovery) || 1.0) : null);
                commitJoint(j);
              }
              if (b.role === 'arm' && b.lower && j.rotation.x > 0) {
                j.rotation.x = 0;
                if (j.object3D?.rotation) j.object3D.rotation.x = 0;
              } else if (driver._clade === 'humanoid' && b.role === 'leg' && b.lower && j.rotation.x < 0) {
                j.rotation.x = 0;
                if (j.object3D?.rotation) j.object3D.rotation.x = 0;
              }
            }
            return out;
          };
          wrapped._v7Guarded = true;
          currentFn = wrapped;
        },
      });
    } catch {
      // Frozen or sealed test fixture handle
    }
  }

  setMotionProgram(program) {
    this._motionProgramV2 = program ?? null;
    this._bindPoseV2 = null;
    this._motionStateV2 = null;
    return this;
  }

  get motionProgram() {
    return this._motionProgramV2 ?? this.handle.motionProgram ?? null;
  }

  _buildV2Request(requested, params) {
    const preset = this.handle.resolvedMotionFit?.preset ?? this.handle.motionFit?.preset ?? this._profile?.anatomicalPreset ?? this.dna?.anatomicalPreset ?? null;
    const speciesId =
      params.speciesId ??
      this._profile?.speciesId ??
      this.handle.speciesId ??
      this.handle.assetId ??
      this._capabilities?.entryId ??
      undefined;
    const topology = params.topology ?? this._profile?.topology ?? this.handle.topology ?? undefined;
    const rawEnv = params.environment && typeof params.environment === 'object' ? params.environment : {};
    const availableAnchors = Array.isArray(rawEnv.availableAnchors)
      ? rawEnv.availableAnchors
      : Array.isArray(this._capabilities?.anchors)
        ? [...this._capabilities.anchors]
        : [];
    const environment = {
      ...rawEnv,
      availableAnchors,
      ...(this._anchorAliases && !rawEnv.anchorAliases ? { anchorAliases: this._anchorAliases } : {}),
      ...(params.surface && typeof params.surface === 'string' && !rawEnv.surface ? { surface: params.surface } : {}),
      ...(params.surface?.at && rawEnv.groundYM === undefined ? { groundYM: params.surface.at[1] } : {}),
      ...(params.alerted !== undefined && rawEnv.alerted === undefined ? { alerted: Boolean(params.alerted) } : {}),
    };
    const equipment = params.equipment && typeof params.equipment === 'object' && !Array.isArray(params.equipment)
      ? params.equipment
      : {
          weaponClass: params.weaponClass ?? this.handle.variants?.handAction ?? null,
          hasShield: Boolean(params.hasShield ?? this.handle.variants?.shield),
          canCastMagic: Boolean(params.canCastMagic ?? (this.handle.variants?.handAction === 'staff')),
          silenced: Boolean(params.silenced),
          armLIntact: !hasBrokenArm(params.brokenParts, 'arm_L'),
          armRIntact: !hasBrokenArm(params.brokenParts, 'arm_R'),
          grip: params.grip ?? 'unarmed',
          dominantHand: params.dominantHand ?? 'R',
        };
    return {
      topology,
      speciesId,
      assetId: this.handle.assetId ?? undefined,
      preset,
      archetype: this.dna?.archetype,
      clade: this._clade ?? undefined,
      speciesTaxonomy: this.handle.speciesTaxonomy,
      activity: requested,
      combatSetId: params.combatSetId ?? undefined,
      presentationMode: params.presentationMode ?? undefined,
      equipment,
      environment,
      action: params.action ?? params.timeline ?? undefined,
      simMs: params.simMs,
      speedMps: params.speedMps,
      distanceDeltaM: params.distanceDeltaM,
      lead: params.lead,
      slopePitchRad: params.slopePitchRad,
      phaseOverride: params.phaseOverride,
      stage: params.stage,
      stageProgress01: params.stageProgress01 ?? params.u,
      restIntent: params.restIntent,
      facial: params.facial,
      additive: params.additive,
      contactConstraints: params.contactConstraints,
      collapseInput: params.collapseInput,
      crossfadeDurationMs: params.crossfadeDurationMs,
      variantSeed: params.variantSeed ?? 0,
      bodyScale: params.bodyScale,
      technique: params.technique,
      strictTimeline: params.strictTimeline,
      activeOtherLayers: params.activeOtherLayers,
      preferV2Posture: params.preferV2Posture,
      preserveAllSolverBones: true,
    };
  }

  _tryUpdateMotionV2(t, requested, safeParams) {
    const activeProgram = safeParams.motionProgram ?? this._motionProgramV2 ?? this.handle.motionProgram ?? null;
    if (!activeProgram || typeof activeProgram !== 'object') return null;

    const v2Req = this._buildV2Request(requested, safeParams);
    const shouldCheckV2 =
      safeParams.useMotionV2 === true ||
      Boolean(safeParams.combatSetId) ||
      isMigratedV2Action(activeProgram, requested, v2Req);
    if (!shouldCheckV2) return null;

    const resolved = resolveMotionV2(activeProgram, v2Req);
    if (resolved.route === 'legacy') {
      return null;
    }

    // Migrated V2 action rejected by capability/topology gate: strictly block legacy fallback!
    if (!resolved.ok) {
      this.lastMotionRoute = Object.freeze({
        route: 'v2',
        ok: false,
        isV2Migrated: true,
        legacyOverrideSkipped: true,
        activityId: resolved.activityId ?? null,
        requestedClip: requested,
        reason: resolved.reason,
        approvedFallback: resolved.approvedFallback ?? null,
      });
      this.motionState = {
        t,
        clip: this.clip,
        requestedClip: requested,
        phase: this.phase,
        route: 'v2',
        ok: false,
        isV2Migrated: true,
        legacyOverrideSkipped: true,
        reason: resolved.reason,
        approvedFallback: resolved.approvedFallback ?? null,
        composition: idleComposition,
      };
      return false;
    }

    if (!this._bindPoseV2 || this._bindPoseV2.topology !== resolved.resolvedTopology) {
      this._bindPoseV2 = compileRigBindPose(
        {
          rigId: this.handle.assetId ?? 'driver_rig_v2',
          topology: resolved.resolvedTopology,
          joints: this._uniqueJoints,
          bounds: this.handle.bounds,
          motionFit: this.handle.resolvedMotionFit ?? this.handle.motionFit ?? undefined,
          anchors: this._capabilities?.anchors ?? [],
        },
        activeProgram,
      );
    }
    if (!this._motionStateV2) {
      this._motionStateV2 = createMotionRuntimeStateV2({
        simMs: Number.isFinite(safeParams.simMs) ? safeParams.simMs : Math.max(0, Math.round(t * 1000)),
        presentationMode: resolved.presentationMode,
      });
    }

    const dt = Number.isFinite(this.last) && t >= this.last ? t - this.last : 0;
    const simMs = Number.isFinite(safeParams.simMs) ? safeParams.simMs : Math.max(0, Math.round(t * 1000));
    const clipChanged = this.requestedClip !== requested || this.clip !== resolved.activityId || t < this.last;
    const postureElapsedMs = 1000 * (Number.isFinite(safeParams.actionElapsed)
      ? Math.max(0, safeParams.actionElapsed)
      : clipChanged ? 0 : Math.max(0, t - this.start));
    const evalRes = evaluateMotionPoseV2(activeProgram, this._bindPoseV2, this._motionStateV2, dt, {
      ...v2Req,
      simMs,
      postureElapsedMs,
      __resolvedV2: true,
      ...resolved,
    });
    if (!evalRes.ok) {
      this.lastMotionRoute = Object.freeze({
        route: 'v2',
        ok: false,
        isV2Migrated: true,
        legacyOverrideSkipped: true,
        activityId: resolved.activityId,
        requestedClip: requested,
        reason: evalRes.reason,
      });
      this.motionState = {
        t,
        clip: this.clip,
        requestedClip: requested,
        phase: this.phase,
        route: 'v2',
        ok: false,
        isV2Migrated: true,
        legacyOverrideSkipped: true,
        reason: evalRes.reason,
        composition: idleComposition,
      };
      return false;
    }

    // Single atomic commit to skeleton; ZERO legacy base()/ActionPose/MotionVariants/overlay double-writes!
    applyPoseFrameV2(this._uniqueJoints, evalRes.poseFrame, {
      mainBoneName: this._mainName,
    });
    const v2SkillSpec = getSpeciesSkillClip(resolved.activityId);
    const v2VfxEvent = this._dispatchSkillVfxEvent(
      resolved.activityId,
      postureElapsedMs / 1000,
      v2SkillSpec?.duration ?? null,
      safeParams,
    );

    if (clipChanged) this.start = t;
    this.last = t;
    this.clip = resolved.activityId;
    this.requestedClip = requested;
    this.lastMotionRoute = Object.freeze({
      route: 'v2',
      ok: true,
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      activityId: resolved.activityId,
      requestedClip: requested,
      presentationMode: resolved.presentationMode,
    });
    this.motionState = {
      t,
      clip: resolved.activityId,
      requestedClip: requested,
      phase: this.phase,
      route: 'v2',
      ok: true,
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      poseFrame: evalRes.poseFrame,
      diagnostics: evalRes.diagnostics,
      metrics: evalRes.metrics,
      secondaryFollows: evalRes.secondaryFollows,
      facialOutputs: evalRes.facialOutputs,
      vfxEvent: v2VfxEvent,
      composition: idleComposition,
    };
    return true;
  }

  get compileCount() {
    return this._compileCount;
  }

  get capabilities() {
    this._syncHandleReferences();
    return this._capabilities;
  }

  setBodyBinding(binding, options) {
    if (options !== undefined && isPlainRecord(options) && !hasDangerousOwnKey(options) && hasOwn(options, 'sceneRoot')) {
      const sr = readOwnData(options, 'sceneRoot');
      if (sr.ok) this._sceneRoot = sr.value ?? null;
    }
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

  _resolveSceneRoot() {
    if (this._sceneRoot !== undefined && this._sceneRoot !== null) return this._sceneRoot;
    const rawGroup = this.handle.group;
    if (rawGroup !== undefined && rawGroup !== null) return rawGroup;
    const rawObj = this.handle.object3D;
    if (isObject3DLike(rawObj)) return rawObj;
    if (rawObj !== undefined && rawObj !== null && (hasOwnAccessor(rawObj, 'isBone') || rawObj.isBone !== true)) {
      return rawObj;
    }
    return findCommonObject3DAncestor(this.joints);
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
    const disposed = this.disposed === true || this.handle.disposed === true;
    let socketsChanged = sockets !== this._cachedSockets || disposed !== this._cachedDisposed;
    if (!socketsChanged) {
      socketsChanged = !socketContainerMatchesSnapshot(sockets, this._cachedSocketSnapshot);
    }
    const appChainsCheck = readOwnEnumerableData(this.handle, 'appendageChains');
    const appChainsVal = appChainsCheck.ok ? appChainsCheck.value : invalidPropSentinel;
    let jointsChanged = false;
    for (let i = 0; i < this.joints.length; i += 1) {
      const j = this.joints[i].joint;
      const pid = hasOwnAccessor(j, 'parentId') ? invalidPropSentinel : j.parentId;
      const obj = hasOwnAccessor(j, 'object3D') ? invalidPropSentinel : j.object3D;
      const emp = hasOwnAccessor(j, 'empty') ? invalidPropSentinel : j.empty;
      if (pid !== this._cachedParentIds[i] || obj !== this._cachedJointObjects[i] || emp !== this._cachedJointEmpty[i]) {
        jointsChanged = true;
        break;
      }
    }
    if (
      this.handle.availableActions !== this._cachedAvailableActions ||
      this.handle.legacyWrappers !== this._cachedLegacyWrappers ||
      socketsChanged ||
      this.handle.group !== this._cachedGroup ||
      this.handle.object3D !== this._cachedObject3D ||
      this.handle.chains !== this._cachedChains ||
      appChainsVal !== this._cachedAppendageChains ||
      this.handle.fixedRoot !== this._cachedFixedRoot ||
      jointsChanged ||
      this.handle.anchors !== this._cachedAnchors ||
      this.handle.orientedTorso !== this._cachedOrientedTorso ||
      this.handle.independentEars !== this._cachedIndependentEars
    ) {
      this._rebuildCapabilities(sockets, disposed);
    }
  }

  _rebuildCapabilities(prefetchedSockets, prefetchedDisposed) {
    this._compileCount += 1;
    if (this._compileCount > 1) this._overlaysChanged = true;
    const handle = this.handle;
    const binding = this.bodyBinding;
    const variants = handle.variants;
    const motionFit = handle.resolvedMotionFit ?? handle.motionFit ?? binding?.motionFit ?? null;
    const hasPrefetchedSockets = arguments.length >= 1;
    const rawSocketsProp = hasPrefetchedSockets ? prefetchedSockets : handle.sockets;
    const isDisposed = arguments.length >= 2 ? prefetchedDisposed : (this.disposed === true || handle.disposed === true);
    const handleAppChainsCheck = readOwnEnumerableData(handle, 'appendageChains');
    this._cachedAvailableActions = handle.availableActions;
    this._cachedLegacyWrappers = handle.legacyWrappers;
    this._cachedHandleBodyBinding = handle.bodyBinding;
    this._cachedSockets = rawSocketsProp;
    this._cachedDisposed = isDisposed;
    this._cachedSocketSnapshot = snapshotSocketContainer(rawSocketsProp);
    this._cachedGroup = handle.group;
    this._cachedObject3D = handle.object3D;
    this._cachedChains = handle.chains;
    this._cachedAppendageChains = handleAppChainsCheck.ok ? handleAppChainsCheck.value : invalidPropSentinel;
    this._cachedFixedRoot = handle.fixedRoot;
    for (let i = 0; i < this.joints.length; i += 1) {
      const j = this.joints[i].joint;
      this._cachedParentIds[i] = hasOwnAccessor(j, 'parentId') ? invalidPropSentinel : j.parentId;
      this._cachedJointObjects[i] = hasOwnAccessor(j, 'object3D') ? invalidPropSentinel : j.object3D;
      this._cachedJointEmpty[i] = hasOwnAccessor(j, 'empty') ? invalidPropSentinel : j.empty;
    }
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
    const bindingChainsProp = binding ? readOwnEnumerableData(binding, 'chains') : { ok: true, present: false, value: undefined };
    const handleChainsVal = handle.chains;
    const rawChains =
      bindingChainsProp.ok && isPlainRecord(bindingChainsProp.value)
        ? bindingChainsProp.value
        : isPlainRecord(handleChainsVal)
          ? handleChainsVal
          : null;
    const chainsOwnerIsBinding = Boolean(binding && bindingChainsProp.ok && rawChains === bindingChainsProp.value && rawChains !== null);
    const chainsOwnerIsHandle = Boolean(!chainsOwnerIsBinding && rawChains === handleChainsVal && rawChains !== null);
    const isCompiledBodyBinding = Boolean(
      chainsOwnerIsBinding && isPlainRecord(binding.skeleton) && Array.isArray(binding.skeleton.joints),
    );
    let chainsObj = null;
    const setChainNull = (ck) => {
      chainsObj ??= {};
      chainsObj[ck] = null;
    };
    const compositeDeferred = [];
    const chainDiagnostics = [];
    let hasRawAppendages = false;
    let rawAppendagesVal = undefined;
    let appendagesAccessorBad = !bindingChainsProp.ok;
    if (rawChains && !hasDangerousOwnKey(rawChains)) {
      chainsObj = {};
      const keys = Object.keys(rawChains);
      for (let ki = 0; ki < keys.length; ki += 1) {
        const ck = keys[ki];
        if (!isSafeKey(ck)) continue;
        const prop = readOwnData(rawChains, ck);
        if (ck === 'appendages') {
          if (!prop.ok) appendagesAccessorBad = true;
          else {
            hasRawAppendages = true;
            rawAppendagesVal = prop.value;
          }
          continue;
        }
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
          if (i > 0 && bone.joint.parentId !== val[i - 1]) {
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
    // Validate appendages via shared resolveAppendages against live skeleton joints.
    if (rawChains && !hasDangerousOwnKey(rawChains)) {
      const appDesc = Object.getOwnPropertyDescriptor(rawChains, 'appendages');
      if (appDesc && (!appDesc.enumerable || !hasOwn(appDesc, 'value'))) appendagesAccessorBad = true;
    }
    const appChainsProp = chainsOwnerIsBinding
      ? readOwnEnumerableData(binding, 'appendageChains')
      : chainsOwnerIsHandle
        ? handleAppChainsCheck
        : (binding && hasOwn(binding, 'appendageChains'))
          ? readOwnEnumerableData(binding, 'appendageChains')
          : handleAppChainsCheck;
    if (!appChainsProp.ok) appendagesAccessorBad = true;

    const liveAppendageJoints = [];
    const pushAppendageJoint = (name, j) => {
      if (!isSafeKey(name) || !j || typeof j !== 'object') return;
      if (
        hasOwnAccessor(j, 'parentId') ||
        hasOwnAccessor(j, 'parent') ||
        hasOwnAccessor(j, 'empty') ||
        hasOwnAccessor(j, 'vertexCount') ||
        hasOwnAccessor(j, 'solidVoxels') ||
        hasOwnAccessor(j, 'side') ||
        hasOwnAccessor(j, 'sideSign') ||
        hasOwnAccessor(j, 'isBone') ||
        hasOwnAccessor(j, 'object3D')
      ) {
        appendagesAccessorBad = true;
        return;
      }
      const isEmpty =
        name !== 'root' &&
        (emptySet.has(name) ||
          (isSafeKey(j.name) && emptySet.has(j.name)) ||
          j.empty === true ||
          j.vertexCount === 0 ||
          j.solidVoxels === 0 ||
          (j.isBone === true &&
            Array.isArray(j.buffers) &&
            j.buffers.length === 0 &&
            Array.isArray(j.children) &&
            j.children.length === 0 &&
            !hasOwn(j, 'object3D')));
      const rec = { name, empty: isEmpty, joint: j };
      if (j.parentId !== undefined) rec.parentId = j.parentId;
      else if (j.parent !== undefined) rec.parent = j.parent;
      if (j.isBone === true) rec.isBone = true;
      if (j.side === -1 || j.side === 1) rec.side = j.side;
      if (j.sideSign === 'L' || j.sideSign === 'R') rec.sideSign = j.sideSign;
      if (hasOwn(j, 'object3D') && j.object3D && typeof j.object3D === 'object') rec.object3D = j.object3D;
      liveAppendageJoints.push(Object.freeze(rec));
    };
    if (rawIsMap) {
      const rKeys = Object.keys(rawJoints);
      for (let i = 0; i < rKeys.length; i += 1) {
        const rk = rKeys[i];
        const jProp = readOwnData(rawJoints, rk);
        if (!jProp.ok) {
          appendagesAccessorBad = true;
          continue;
        }
        pushAppendageJoint(rk, jProp.value);
      }
    } else if (Array.isArray(rawJoints)) {
      for (let i = 0; i < rawJoints.length; i += 1) {
        const j = rawJoints[i];
        if (j && typeof j === 'object' && isSafeKey(j.name)) pushAppendageJoint(j.name, j);
      }
    }
    const frozenAppendageJoints = Object.freeze(liveAppendageJoints);
    this._appendageJointsSnapshot = frozenAppendageJoints;

    let verifiedAppendageChains = emptyArray;
    let verifiedAppendageBones = emptyArray;
    if (appendagesAccessorBad) {
      chainDiagnostics.push(
        Object.freeze({
          scope: 'chain',
          target: 'appendages',
          reason: 'invalid_binding',
          detail: 'appendage chain fields and joints must be enumerable data properties',
        }),
      );
      brokenSet.add('appendages');
      if (hasRawAppendages) setChainNull('appendages');
    } else {
      const bindingSkelBroken = Array.isArray(binding?.skeleton?.brokenChains) ? binding.skeleton.brokenChains : null;
      const appInput = {
        joints: frozenAppendageJoints,
        skeleton: {
          ...(isCompiledBodyBinding ? { joints: binding.skeleton.joints } : {}),
          emptyBones: [...emptySet],
          ...(bindingSkelBroken ? { brokenChains: bindingSkelBroken } : {}),
        },
      };
      if (hasRawAppendages) appInput.chains = { appendages: rawAppendagesVal };
      else if (rawChains !== null && !hasDangerousOwnKey(rawChains)) appInput.chains = {};
      if (appChainsProp.present && appChainsProp.value !== undefined) appInput.appendageChains = appChainsProp.value;
      const appProof = resolveAppendages(appInput);
      for (let gi = 0; gi < appProof.gaps.length; gi += 1) chainDiagnostics.push(appProof.gaps[gi]);
      if (appProof.chains.length > 0) {
        verifiedAppendageChains = appProof.chains;
        verifiedAppendageBones = appProof.bones;
        chainsObj ??= {};
        chainsObj.appendages = appProof.bones;
      } else {
        if (hasRawAppendages) setChainNull('appendages');
        if (appendageBrokenReasons.has(appProof.reason) || appProof.reason === 'invalid_binding') {
          brokenSet.add('appendages');
        }
      }
    }
    this._verifiedAppendageChains = verifiedAppendageChains;
    this._verifiedAppendageBones = verifiedAppendageBones;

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
          ...(j.isBone === true ? { isBone: true } : {}),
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
        if (ck === 'appendages' && brokenSet.has('appendages')) {
          out.appendages = false;
          hasAny = true;
          continue;
        }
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

    // Collect verified live sockets via readSocketBindings plus compiled authored declarations.
    const socketDiagnostics = [];
    const rawSockets = [];
    const socketIds = new Set();
    const closedSocketIds = new Set();
    if (Array.isArray(binding?.gaps)) {
      for (let i = 0; i < binding.gaps.length; i += 1) {
        const g = binding.gaps[i];
        if (g && g.scope === 'socket' && g.reason === 'duplicate_socket' && isSafeKey(g.target)) {
          closedSocketIds.add(g.target);
        }
      }
    }
    const objToBone = new Map();
    const ambiguousObjs = new Set();
    let rootJointObj = null;
    const registerBoneObj = (obj, boneName) => {
      if (!isObject3DLike(obj)) return;
      if (boneName === 'root') rootJointObj = obj;
      if (ambiguousObjs.has(obj)) return;
      const prev = objToBone.get(obj);
      if (prev === undefined) objToBone.set(obj, boneName);
      else if (prev !== boneName) {
        objToBone.delete(obj);
        ambiguousObjs.add(obj);
      }
    };
    for (let i = 0; i < this.joints.length; i += 1) {
      const j = this.joints[i].joint;
      if (isSafeKey(j.name)) {
        registerBoneObj(j.object3D, j.name);
        registerBoneObj(j, j.name);
      }
    }
    const sceneRoot = this._resolveSceneRoot();
    const validSceneRoot = isObject3DLike(sceneRoot) ? sceneRoot : null;
    const socketReadInput =
      rawSocketsProp === undefined ? { disposed: isDisposed } : { sockets: rawSocketsProp, disposed: isDisposed };
    const socketRes = readSocketBindings(socketReadInput, sceneRoot);
    for (let i = 0; i < socketRes.gaps.length; i += 1) {
      const g = socketRes.gaps[i];
      socketDiagnostics.push(g);
      if (g.reason === 'duplicate_socket' && isSafeKey(g.target)) closedSocketIds.add(g.target);
    }
    const liveSocketMap = new Map();
    const liveEntries = Object.entries(socketRes.live);
    for (let i = 0; i < liveEntries.length; i += 1) {
      const [sid, row] = liveEntries[i];
      if (closedSocketIds.has(sid)) continue;
      const node = row.node;
      if (node === rootJointObj || (!hasOwnAccessor(node, 'name') && node.name === 'root')) {
        socketDiagnostics.push(
          Object.freeze({
            scope: 'socket',
            target: sid,
            reason: 'invalid_live_sockets',
            detail: `live socket ${sid} cannot target rig root bone`,
          }),
        );
        continue;
      }
      let matchedBone = null;
      let hitAmbiguous = false;
      let hitRoot = false;
      if (validSceneRoot) {
        const visited = new Set();
        for (let cur = node; cur && cur !== validSceneRoot && !visited.has(cur); cur = cur.parent) {
          visited.add(cur);
          if (ambiguousObjs.has(cur)) {
            hitAmbiguous = true;
            break;
          }
          const byId = objToBone.get(cur);
          if (byId !== undefined) {
            if (byId === 'root') {
              hitRoot = true;
              break;
            }
            if (this.jointByName.has(byId)) {
              matchedBone = byId;
              break;
            }
          }
          const ud = cur.userData && typeof cur.userData === 'object' ? cur.userData : null;
          const canon =
            ud && !hasOwnAccessor(ud, 'canonicalBoneId') && isSafeKey(ud.canonicalBoneId)
              ? ud.canonicalBoneId
              : null;
          const label = canon ?? (!hasOwnAccessor(cur, 'name') && isSafeKey(cur.name) ? cur.name : null);
          if (!label) continue;
          if (label === 'root') {
            hitRoot = true;
            break;
          }
          if (this.jointByName.has(label)) {
            matchedBone = label;
            break;
          }
        }
      }
      if (hitAmbiguous) {
        socketDiagnostics.push(
          Object.freeze({
            scope: 'socket',
            target: sid,
            reason: 'ambiguous_parent_bone',
            detail: `live socket ${sid} parent object maps to multiple bones`,
          }),
        );
        continue;
      }
      if (matchedBone === null && !hitRoot && row.parentBoneId && this.jointByName.has(row.parentBoneId)) {
        matchedBone = row.parentBoneId;
      }
      if (matchedBone === null) {
        socketDiagnostics.push(
          Object.freeze({
            scope: 'socket',
            target: sid,
            reason: hitRoot ? 'pseudo_socket_parent' : 'missing_bone',
            detail: hitRoot
              ? `live socket ${sid} cannot attach directly to root bone`
              : `live socket ${sid} has no matching parent bone in rig`,
          }),
        );
        continue;
      }
      if (emptySet.has(matchedBone)) {
        socketDiagnostics.push(
          Object.freeze({
            scope: 'socket',
            target: sid,
            reason: 'empty_bone',
            detail: `live socket ${sid} parent bone ${matchedBone} is empty`,
          }),
        );
        continue;
      }
      liveSocketMap.set(sid, matchedBone);
      socketIds.add(sid);
      rawSockets.push(Object.freeze({ socketId: sid, parentBoneId: matchedBone, source: 'live' }));
    }

    // Reconcile compiled wearable/equipmentSlots when live sockets are added, moved, or removed.
    const compiledLiveSockets = new Map();
    const compiledAuthoredSocketIds = new Set();
    if (binding?.wearable && Array.isArray(binding.wearable.sockets)) {
      for (let i = 0; i < binding.wearable.sockets.length; i += 1) {
        const row = binding.wearable.sockets[i];
        if (!row || typeof row !== 'object' || !isSafeSocketId(row.socketId)) continue;
        if (row.source === 'live') compiledLiveSockets.set(row.socketId, row.parentBoneId ?? null);
        else compiledAuthoredSocketIds.add(row.socketId);
      }
    }
    const droppedLiveSocketIds = new Set();
    for (const [sid, prevBone] of compiledLiveSockets.entries()) {
      if (closedSocketIds.has(sid) || !liveSocketMap.has(sid) || (prevBone !== null && liveSocketMap.get(sid) !== prevBone)) {
        droppedLiveSocketIds.add(sid);
      }
    }
    let effectiveWearable = binding?.wearable ?? null;
    if (effectiveWearable && Array.isArray(effectiveWearable.sockets)) {
      let wearableChanged = false;
      const keptRows = [];
      for (let i = 0; i < effectiveWearable.sockets.length; i += 1) {
        const row = effectiveWearable.sockets[i];
        if (!row || typeof row !== 'object') continue;
        if (closedSocketIds.has(row.socketId) || (row.source === 'live' && droppedLiveSocketIds.has(row.socketId))) {
          wearableChanged = true;
          continue;
        }
        keptRows.push(row);
      }
      if (wearableChanged) {
        effectiveWearable = Object.freeze({
          ...effectiveWearable,
          sockets: Object.freeze(keptRows),
          socketIds: Object.freeze(keptRows.map((r) => r.socketId).filter(isSafeSocketId)),
        });
      }
    }

    let effectiveEquipmentSlots = binding?.equipmentSlots ?? null;
    const revokedSlots = new Set();
    const promotedAliases = new Set();
    if (effectiveEquipmentSlots && isPlainRecord(effectiveEquipmentSlots.slots)) {
      const allowedWeaponClasses = Array.isArray(effectiveEquipmentSlots.weaponClasses)
        ? effectiveEquipmentSlots.weaponClasses
        : null;
      const nextSlots = { ...effectiveEquipmentSlots.slots };
      let slotsChanged = false;
      for (const slotKey of Object.keys(nextSlots)) {
        const row = nextSlots[slotKey];
        if (!isPlainRecord(row)) continue;
        if (row.bound === true && (droppedLiveSocketIds.has(row.socketId) || closedSocketIds.has(row.socketId))) {
          nextSlots[slotKey] = Object.freeze({
            ...row,
            bound: false,
            reason: 'missing_socket',
            socketId: null,
            parentBoneId: null,
            parentJointIndex: -1,
          });
          revokedSlots.add(slotKey);
          slotsChanged = true;
        }
      }
      const armLIntact =
        !dupSet.has('arms') && !dupSet.has('arm_L') && !brokenSet.has('arm_L') &&
        Array.isArray(chainsObj?.arm_L) && chainsObj.arm_L.length > 0;
      const armRIntact =
        !dupSet.has('arms') && !dupSet.has('arm_R') && !brokenSet.has('arm_R') &&
        Array.isArray(chainsObj?.arm_R) && chainsObj.arm_R.length > 0;
      for (const slotKey of ['bow', 'shield', 'horn']) {
        const row = nextSlots[slotKey];
        if (!isPlainRecord(row) || row.bound === true || row.reason !== 'missing_socket') continue;
        if (allowedWeaponClasses !== null && !allowedWeaponClasses.includes(slotKey)) continue;
        const allowedSids =
          slotKey === 'bow' ? bowLiveSocketIds : slotKey === 'shield' ? shieldLiveSocketIds : hornLiveSocketIds;
        const allowedBones = slotKey === 'shield' ? shieldParentBones : bowParentBones;
        const otherHand = slotKey === 'shield' ? nextSlots.main_hand : null;
        for (const [sid, pBone] of liveSocketMap.entries()) {
          if (!allowedSids.has(sid) || !allowedBones.has(pBone) || emptySet.has(pBone)) continue;
          const inArmL = armLIntact && chainsObj.arm_L.includes(pBone);
          const inArmR = armRIntact && chainsObj.arm_R.includes(pBone);
          if (slotKey === 'shield' ? !inArmL : !(inArmL || inArmR)) continue;
          if (otherHand?.bound === true && (otherHand.socketId === sid || otherHand.parentBoneId === pBone)) continue;
          nextSlots[slotKey] = Object.freeze({
            ...row,
            bound: true,
            reason: null,
            socketId: sid,
            parentBoneId: pBone,
            parentJointIndex: hasOwn(byName, pBone) ? byName[pBone] : -1,
          });
          for (const alias of slotVocabAliases[slotKey]) promotedAliases.add(alias);
          slotsChanged = true;
          break;
        }
      }
      if (slotsChanged) {
        const boundSlotIds = Object.keys(nextSlots).filter((k) => nextSlots[k]?.bound === true).sort();
        effectiveEquipmentSlots = Object.freeze({
          ...effectiveEquipmentSlots,
          slots: Object.freeze(nextSlots),
          boundSlotIds: Object.freeze(boundSlotIds),
        });
      }
    }

    const retainedAliases = new Set();
    if (effectiveEquipmentSlots && isPlainRecord(effectiveEquipmentSlots.slots)) {
      for (const [slotKey, aliases] of Object.entries(slotVocabAliases)) {
        if (effectiveEquipmentSlots.slots[slotKey]?.bound === true) {
          for (const alias of aliases) retainedAliases.add(alias);
        }
      }
    }
    const droppedSlotAliases = new Set();
    for (const slotKey of revokedSlots) {
      const aliases = slotVocabAliases[slotKey];
      if (!aliases) continue;
      for (const alias of aliases) {
        if (!liveSocketMap.has(alias) && !compiledAuthoredSocketIds.has(alias) && !retainedAliases.has(alias)) {
          droppedSlotAliases.add(alias);
        }
      }
    }

    const seenBindingSockets = new Set();
    const removeSocketId = (sid) => {
      if (!socketIds.delete(sid)) return;
      for (let i = rawSockets.length - 1; i >= 0; i -= 1) {
        const item = rawSockets[i];
        if ((typeof item === 'string' && item === sid) || (item && typeof item === 'object' && item.socketId === sid)) {
          rawSockets.splice(i, 1);
        }
      }
    };
    const pushCompiledSocketItem = (s) => {
      if (isSafeSocketId(s)) {
        if (seenBindingSockets.has(s)) {
          closedSocketIds.add(s);
          removeSocketId(s);
          return;
        }
        seenBindingSockets.add(s);
        if (closedSocketIds.has(s) || compiledLiveSockets.has(s) || droppedSlotAliases.has(s) || socketIds.has(s)) return;
        socketIds.add(s);
        rawSockets.push(s);
        return;
      }
      if (!isPlainRecord(s) || hasDangerousOwnKey(s)) return;
      const idProp = readOwnEnumerableData(s, 'socketId');
      if (!idProp.ok || !idProp.present || !isSafeSocketId(idProp.value)) return;
      const sid = idProp.value;
      if (seenBindingSockets.has(sid)) {
        closedSocketIds.add(sid);
        removeSocketId(sid);
        socketDiagnostics.push(
          Object.freeze({ scope: 'socket', target: sid, reason: 'duplicate_socket', detail: `duplicate declared socket ${sid}` }),
        );
        return;
      }
      seenBindingSockets.add(sid);
      if (closedSocketIds.has(sid) || socketIds.has(sid)) return;
      let parentBoneId;
      if (hasOwn(s, 'parentBoneId')) {
        const pb = readOwnEnumerableData(s, 'parentBoneId');
        if (!pb.ok || !isSafeKey(pb.value) || pb.value === 'root' || pb.value === '__display_stand') return;
        if (!this.jointByName.has(pb.value) || emptySet.has(pb.value)) return;
        parentBoneId = pb.value;
      }
      let parentIndex;
      if (hasOwn(s, 'parentIndex')) {
        const pi = readOwnEnumerableData(s, 'parentIndex');
        if (!pi.ok || !Number.isInteger(pi.value) || pi.value < 0) return;
        parentIndex = pi.value;
      }
      socketIds.add(sid);
      const clean = { socketId: sid };
      if (parentBoneId !== undefined) clean.parentBoneId = parentBoneId;
      if (parentIndex !== undefined) clean.parentIndex = parentIndex;
      rawSockets.push(Object.freeze(clean));
    };
    if (binding?.sockets !== null && binding?.sockets !== undefined) {
      if (Array.isArray(binding.sockets)) {
        for (let i = 0; i < binding.sockets.length; i += 1) pushCompiledSocketItem(binding.sockets[i]);
      } else if (binding.sockets instanceof Set) {
        for (const s of Set.prototype.values.call(binding.sockets)) pushCompiledSocketItem(s);
      }
    }
    for (const alias of promotedAliases) {
      if (!closedSocketIds.has(alias) && !socketIds.has(alias)) {
        socketIds.add(alias);
        rawSockets.push(alias);
      }
    }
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
    const fixedRoot = binding?.fixedRoot === true || handle.fixedRoot === true || this.dna.rooted === true;
    this._fixedRoot = fixedRoot;

    this._staticEquipment = binding?.equipment !== undefined ? binding.equipment : handle.equipment;
    this._staticAuthSkills = binding?.authorizedSkills !== undefined ? binding.authorizedSkills : handle.authorizedSkills;
    this._staticBrokenParts = binding?.brokenParts !== undefined ? binding.brokenParts : handle.brokenParts;
    this._staticOccupiedHands = binding?.occupiedHands !== undefined ? binding.occupiedHands : handle.occupiedHands;
    this._staticAppendageProof =
      verifiedAppendageChains.length > 0 && this._staticBrokenParts !== undefined && this._staticBrokenParts !== null
        ? resolveAppendages({
            joints: frozenAppendageJoints,
            chains: { appendages: verifiedAppendageBones },
            appendageChains: verifiedAppendageChains,
            brokenParts: this._staticBrokenParts,
          })
        : null;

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
    if (verifiedAppendageChains.length > 0) baseBindingFields.appendageChains = verifiedAppendageChains;
    if (variants) baseBindingFields.variants = variants;
    if (motionFit) baseBindingFields.motionFit = motionFit;
    if (availList) baseBindingFields.availableActions = availList;
    if (frozenAnchors.length > 0) baseBindingFields.anchors = frozenAnchors;
    if (this._anchorAliases) baseBindingFields.anchorAliases = this._anchorAliases;
    if (frozenSockets.length > 0) baseBindingFields.sockets = frozenSockets;
    if (effectiveWearable) baseBindingFields.wearable = effectiveWearable;
    if (effectiveEquipmentSlots) baseBindingFields.equipmentSlots = effectiveEquipmentSlots;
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
      preset: motionFit?.preset ?? this._profile?.anatomicalPreset ?? this.dna?.anatomicalPreset ?? null,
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
      appendageChains: verifiedAppendageChains,
      brokenChains: brokenArr,
      duplicateBilateral: dupArr,
      emptyBones: emptyArr,
      sockets: Object.freeze([...socketIds].sort()),
      socketDiagnostics: Object.freeze(socketDiagnostics),
      chainDiagnostics: Object.freeze(chainDiagnostics),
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
    const extSpec = getExtendedCreatureClip(aliased);
    if (extSpec) {
      return Object.freeze({
        ok: true,
        key: extSpec.key,
        baseClip: 'idle',
        channels: extSpec.channels ?? emptyArray,
        phase: 'hold',
        u: 0,
        mode: extSpec.loop ? 'loop' : 'once',
        layer: extSpec.layer ?? 'base',
        category: extSpec.group ?? 'species_authentic',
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
    this._sceneRoot = null;
    this._cachedSocketSnapshot = null;
    this._cachedSockets = undefined;
    this._cachedGroup = undefined;
    this._cachedObject3D = undefined;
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
      const rawCtxBroken =
        !exiting && isPlainRecord(raw.context) && hasOwn(raw.context, 'brokenParts') && !hasOwnAccessor(raw.context, 'brokenParts')
          ? raw.context.brokenParts
          : undefined;
      const effBroken =
        !exiting && raw.brokenParts !== undefined
          ? raw.brokenParts
          : params.brokenParts !== undefined
            ? params.brokenParts
            : rawCtxBroken;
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
        ? mergeBrokenList(this._staticBrokenParts, effBroken)
        : undefined;
      const finalOccupied = hasDynOverride
        ? mergeOccupied(effOccupied !== undefined ? effOccupied : this._staticOccupiedHands, this._claimedHands, this._mergedOccupied)
        : undefined;

      let activeAppProof = this._staticAppendageProof;
      if (this._verifiedAppendageChains.length > 0 && effBroken !== undefined) {
        activeAppProof =
          finalBroken === undefined || finalBroken === null
            ? null
            : resolveAppendages({
                joints: this._appendageJointsSnapshot,
                chains: { appendages: this._verifiedAppendageBones },
                appendageChains: this._verifiedAppendageChains,
                brokenParts: finalBroken,
              });
      }
      if (activeAppProof && activeAppProof.brokenBones.length > 0) {
        for (let bi = 0; bi < activeAppProof.brokenBones.length; bi += 1) {
          const boneRec = this.jointByName.get(activeAppProof.brokenBones[bi]);
          if (boneRec) this._maskArray[boneRec.index] = 0;
        }
      }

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
        let socialBinding = solverBinding;
        if (activeAppProof && this._verifiedAppendageChains.length > 0) {
          const srcBroken =
            this._socialCtx.brokenParts !== undefined
              ? this._socialCtx.brokenParts
              : (hasDynOverride ? finalBroken : this._staticBrokenParts);
          if (activeAppProof.intactChains.length === 0 && activeAppProof.reason === 'broken_limb') {
            const list = Array.isArray(srcBroken) ? [...srcBroken] : (srcBroken instanceof Set ? [...srcBroken] : []);
            if (!list.includes('appendages')) list.push('appendages');
            this._socialCtx.brokenParts = list;
          } else if (activeAppProof.intactChains.length > 0 && activeAppProof.brokenChains.length > 0) {
            const srcList = Array.isArray(srcBroken) ? srcBroken : (srcBroken instanceof Set ? [...srcBroken] : null);
            if (
              srcList &&
              srcList.some((p) => {
                const low = typeof p === 'string' ? p.trim().toLowerCase() : '';
                return low === 'pincer' || low === 'antenna';
              })
            ) {
              this._socialCtx.brokenParts = srcList.filter((p) => {
                const low = typeof p === 'string' ? p.trim().toLowerCase() : '';
                return low !== 'pincer' && low !== 'antenna';
              });
              socialBinding = this._solverBindingNoDynamic;
            }
          }
        }
        this._socialInput.key = key;
        this._socialInput.binding = socialBinding;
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
        let reason = this._stageInvalid ? rawReason : this._refineChainRejection(rawReason, res?.missing);
        if (
          !this._stageInvalid &&
          reason === 'missing_chain' &&
          Array.isArray(res?.missing) &&
          res.missing.includes('appendages') &&
          activeAppProof &&
          activeAppProof.chains.length > 0 &&
          activeAppProof.intactChains.length === 0 &&
          activeAppProof.reason === 'broken_limb'
        ) {
          reason = 'broken_limb';
        }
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

    // Motion Program v2 direct dispatch: migrated actions strictly bypass legacy override chains!
    const v2Handled = this._tryUpdateMotionV2(t, requested, safeParams);
    if (v2Handled !== null) return v2Handled;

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
        const preset = this.handle.resolvedMotionFit?.preset ?? this.handle.motionFit?.preset ?? this._profile?.anatomicalPreset ?? this.dna?.anatomicalPreset ?? null;
        const isAvianCreature = preset === 'avian' || this.dna.archetype === 'avian' || this.dna.archetype === 'avian_winged' || this.handle.archetype === 'avian';
        if (requested === 'crouch' && isAvianCreature) {
          clipRejected.push(Object.freeze({ id: null, key: requested, solver: 'posture_cycle', reason: 'unsupported_archetype', fallback: 'idle' }));
          clip = 'idle';
        } else if ((requested === 'crouch' || requested === 'sit' || requested === 'lie_down') && this.handle.fitted && preset === 'humanoid') {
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
      if (!isSpecialSlot && !creatureVocabulary.isBase(clip) && !isExtendedCreatureClip(clip) && !isRevampActionClip(clip) && !hasOwn(variantNames, clip) && clip !== 'preen' && clip !== 'trot' && clip !== 'gallop' && clip !== 'crouch' && clip !== 'sit' && clip !== 'lie_down') {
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

    const extSpec = getExtendedCreatureClip(clip);
    const isSpeciesClip = extSpec !== null;
    const skillSpec = getSpeciesSkillClip(clip);
    const isSkillClip = skillSpec !== null;
    const isRevampClip = isRevampActionClip(clip) || isSkillClip;
    const isFleeClip = isFleeActionClip(clip);
    const isVocalClip = isAmphibianVocalClip(clip);
    const isTongueClip = isTongueLashClip(clip);
    const isBearClip = isBearMaulClip(clip);
    const isAmphibianTongueAttack = isTongueClip || (clip === 'attack' && (this._isAmphibian || d.attackStyle === 'tongue_snap'));
    const tongueCycleDur = isTongueClip ? 1.0 : Math.max(0.95, (d.windup + d.strike + d.recovery) || 1.0);
    if (basic && isAmphibianTongueAttack && effectiveParams.attackElapsed == null && effectiveParams.actionElapsed == null) {
      attackTime = elapsed % tongueCycleDur;
    }
    const heavy = isHeavyPawEligible(this.handle.motionFit, d) && ['attack', 'attack_claw_l', 'attack_claw_r', 'bear_maul', 'maul', 'swipe'].includes(clip);
    const sampleElapsed = (isFleeClip || isVocalClip || isTongueClip || isSkillClip)
      ? (effectiveParams.actionElapsed ?? elapsed)
      : isBearClip
        ? (effectiveParams.attackElapsed ?? effectiveParams.actionElapsed ?? (elapsed % (d.windup + d.strike + d.recovery)))
        : attackTime;
    const baseClip = this.action.sample(
      heavy ? 'idle' : clip,
      sampleElapsed,
      beat,
      d,
      this._dims,
      isAmphibianTongueAttack ? tongueCycleDur : null,
    );
    const windup = clip === 'attack' && !isAmphibianTongueAttack && elapsed < d.windup;
    const baseTime = travelling ? beat / ((clip === 'run' ? 1.85 : 1) * this.pace) : t + this.phase;
    const isFixedRoot =
      this._fixedRoot || d.rooted === true || effectiveParams.fixedRoot === true || effectiveParams.rooted === true;
    const baseParams =
      isFixedRoot && !this.handle.fixedRoot && effectiveParams.fixedRoot !== true && effectiveParams.rooted !== true
        ? { ...effectiveParams, fixedRoot: true }
        : effectiveParams;
    this.base(baseTime, heavy || windup || isRevampClip ? 'idle' : clip === 'attack' ? 'attack' : baseClip, baseParams, true);

    const groundedIdle =
      !travelling &&
      !isRevampClip &&
      (clip === 'idle' || clip === 'preen' || clip === 'graze' || clip === 'guard' || clip === 'forage') &&
      this._hasLegs &&
      type !== 'floating_ethereal' &&
      type !== 'aquatic' &&
      type !== 'serpentine';
    const motion = travelling ? 1 : (groundedIdle || isSpeciesClip || isRevampClip) ? 0 : 0.18;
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
      const allowBodyScale =
        this.handle.motionFit?.preset === 'gel' ||
        (isSpeciesClip && Boolean(extSpec?.usesGelDeform)) ||
        (isFleeClip && (d.subClade === 'slime' || d.clade === 'slime_ethereal'));
      if (bone.main && !isSpeciesClip && !isRevampClip) {
        if (!isFixedRoot) {
          if (!groundedIdle) {
            p.y += d.breath * breath;
            p.x += d.lateral * wave;
          } else if (!this._hasFreeTorso && !this._hasIdleAppendage && !this._hasHeadOrTail && !this.handle.fitted && !bone.rear) {
            // W500A: Last-resort bounded breathing when an unfitted grounded rig has only a single body bone.
            p.y += Math.min(d.breath, 0.0015) * breath;
          }
          if (type === 'floating_ethereal') p.y += 0.09 * sin(beat);
          if (type === 'colossal_boss') p.y += 0.065 * motion * (1 - Math.abs(cos(beat)));
        }
        if (type === 'aquatic') r.x += 0.08 * cos(beat);
        if (type === 'biped') r.x += 0.045 * motion;
        if (type === 'quadruped') r.x += 0.034 * motion * cos(2 * beat);
      }
      if ((bone.main || bone.body) && !allowBodyScale && joint.scale) {
        joint.scale.x = 1;
        joint.scale.y = 1;
        joint.scale.z = 1;
      }
      if (bone.body && !isSpeciesClip && !isRevampClip) {
        r.z += d.sway * wave * bone.share;
        r.y += (bone.rear ? -1 : 1) * d.counter * wave * bone.share;
        if (groundedIdle) {
          if (!bone.rear && !bone.main && !this._loadedBones.has(joint.name)) {
            r.x += 0.028 * breath;
          } else if (bone.rear || this._loadedBones.has(joint.name)) {
            r.x = r.y = r.z = 0;
          }
        }
        if (clip === 'attack' && !d.attackStyle) r.x += (-0.29 * this.action.load + 0.16 * this.action.force) * bone.share;
      }
      if (groundedIdle && !this._hasFreeTorso && !this._hasHeadOrTail && !this.handle.fitted &&
          (role === 'arm' || role === 'claw' || role === 'pincer' || role === 'antenna')) {
        // W500A: Fallback idle respiration on non-load-bearing appendages when rig lacks a separate torso bone (e.g. sand_crab).
        r.x += 0.026 * breath;
        r.z += side * 0.016 * breath;
      }
      if (bone.limb && type === 'crustacean_arachnid' && !isSpeciesClip && !isRevampClip) {
        // Unidirectional upward swing lift (side * rz >= 0) so laterally splayed legs never plunge below y=0!
        const liftWave = Math.max(0, sin(beat + segment * 1.7));
        if (bone.lower) {
          r.x += motion * 0.22 * liftWave;
        } else {
          r.z += side * motion * 0.24 * liftWave;
          r.y += side * motion * 0.22 * cos(beat + segment * 1.7);
        }
      }
      if (role === 'head' && !hearing && !hand && !isSpeciesClip && !isRevampClip) r.y += d.curiosity * sin(t * 1.37 + this.phase) * pulse;
      if ((role === 'crest' || role === 'ear') && !isSpeciesClip && !isRevampClip) r.x += 0.09 * sin(beat - d.crestLag);
      if ((role === 'tail' || role === 'segment' || role === 'fin') && !isSpeciesClip && !isRevampClip) {
        const bend = sin(beat - (segment + 1) * d.tailLag);
        r.y += d.sway * motion * bend * (type === 'serpentine' ? 1.85 : 1);
        if (type === 'aquatic') r.z += 0.075 * bend;
      }
      if (!hearing && clip === 'idle') {
        idlePose(joint, role, d.idle, pulse, beat, bone.share, false);
      }
      if (!(variants?.coffer && clip === 'attack_bite')) this.action.apply(bone, this._dims);
      if (clip === 'preen') applyPreenPose(bone, elapsed, beat);
      if (hearing) applyHearing(bone, hearing);
      if (hand) applyHandAction(bone, this.action, shield);
      // Keep grounded pelvis AND any load-bearing ancestor spine/torso carrying planted legs steady in bind on idle/preen.
      if (groundedIdle && this._loadedBones.has(joint.name)) {
        if (bone.main && joint.pivotLocal) Object.assign(p, joint.pivotLocal);
        r.x = r.y = r.z = 0;
      }
      if (bone.main && bone.rear && ((groundedIdle) || (variants?.handAction && !this.handle.fitted && (hand || clip === 'idle')))) {
        Object.assign(p, joint.pivotLocal);
        r.x = r.y = r.z = 0;
      }
      if (variants?.coffer) applyCoffer(bone, this.action);
      if (isFixedRoot && bone.main && joint.pivotLocal) {
        p.x = joint.pivotLocal.x;
        p.y = joint.pivotLocal.y;
        p.z = joint.pivotLocal.z;
      }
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
      const applyPostAmphibianAndScaleInvariants = (commitNow) => {
        const allowGelBody =
          this.handle.motionFit?.preset === 'gel' ||
          (isSpeciesClip && Boolean(extSpec?.usesGelDeform)) ||
          (isFleeClip && (d.subClade === 'slime' || d.clade === 'slime_ethereal'));
        const amphClock = (isFleeClip || isVocalClip || isTongueClip || isSkillClip)
          ? sampleElapsed
          : clip === 'attack'
            ? attackTime
            : t;
        for (let i = 0; i < this.joints.length; i += 1) {
          const b = this.joints[i];
          if (!b || b.isDuplicate) continue;
          const j = b.joint;
          if (!j) continue;
          if (!allowGelBody && (j.name === 'root' || b.main || b.body)) {
            if (j.scale) {
              j.scale.x = 1;
              j.scale.y = 1;
              j.scale.z = 1;
              if (commitNow) commitJoint(j);
            }
          }
          if (b.role === 'tongue' || b.role === 'vocal_sac') {
            applyAmphibianAnatomyPose(
              clip,
              b,
              d,
              amphClock,
              this._dims,
              this._isAmphibian,
              isAmphibianTongueAttack ? tongueCycleDur : null,
            );
            if (commitNow) commitJoint(j);
          } else if (
            this._isAmphibian &&
            (isVocalClip || clip === 'roar' || clip === 'special' || isAmphibianTongueAttack) &&
            (b.role === 'jaw' || b.role === 'head' || (b.role === 'torso' && !b.main))
          ) {
            if (b.role === 'jaw' || isVocalClip || clip === 'roar' || clip === 'special') {
              applyAmphibianAnatomyPose(
                clip,
                b,
                d,
                amphClock,
                this._dims,
                true,
                isAmphibianTongueAttack ? tongueCycleDur : null,
              );
              if (commitNow) commitJoint(j);
            }
          }
        }
      };

      this.handle.fitted.finish(t, clip, effectiveParams, d, isBearClip ? sampleElapsed : attackTime, this.phase / tau, this._finishOptions);
      this._finishOptions.applyOverlays = null;
      if (isSpeciesClip && extSpec?.usesGelDeform && this.handle.motionFit?.preset === 'gel') {
        const gel = sampleSpeciesGelDeform(clip, attackTime, this._dims?.heightM ?? 1.0);
        const isSlimeBlob = clip === 'slime_split_pulse' || clip === 'slime_absorb';
        const baseContact = this.handle.motionFit?.contacts?.[0];
        for (let i = 0; i < this.joints.length; i += 1) {
          const b = this.joints[i];
          if (!b || b.isDuplicate) continue;
          const j = b.joint;
          if (!j || j.name === 'root') continue;
          if (b.main) {
            const basePivot = j.pivotLocal ?? { x: 0, y: 0, z: 0 };
            const anchorY = Number.isFinite(baseContact?.at?.[1]) ? baseContact.at[1] : -(basePivot.y || 0);
            if (j.scale && typeof j.scale.set === 'function') j.scale.set(gel.scale[0], gel.scale[1], gel.scale[2]);
            else if (j.scale && typeof j.scale === 'object') { j.scale.x = gel.scale[0]; j.scale.y = gel.scale[1]; j.scale.z = gel.scale[2]; }
            else j.scale = { x: gel.scale[0], y: gel.scale[1], z: gel.scale[2] };
            j.position.x = basePivot.x + gel.offsetM[0];
            j.position.y = Math.max(0, -anchorY * gel.scale[1]) + gel.offsetM[1];
            j.position.z = basePivot.z + gel.offsetM[2];
            j.rotation.x = gel.rot[0];
            j.rotation.y = gel.rot[1];
            j.rotation.z = gel.rot[2];
            commitJoint(j);
          } else if (b.role === 'core') {
            j.rotation.x = gel.coreRot[0];
            j.rotation.y = gel.coreRot[1];
            j.rotation.z = gel.coreRot[2];
            commitJoint(j);
          } else if (isSlimeBlob && (b.role === 'crest' || b.role === 'head' || b.role === 'neck')) {
            j.rotation.x = gel.crestRot[0];
            j.rotation.y = gel.crestRot[1];
            j.rotation.z = gel.crestRot[2];
            commitJoint(j);
          }
        }
      }
      if (clip === 'attack' && !runOverlayPass && !isAmphibianTongueAttack) {
        applyCladeAttackDifferentiation(this.joints, this._clade, d, attackTime, this._dims, commitJoint);
      }
      applyPostAmphibianAndScaleInvariants(true);
      if (clip === 'run' && variants?.handAction && !hand && !runOverlayPass) {
        const armRLower = this.handle.joints?.arm_R_lower;
        if (armRLower && Number.isFinite(armRLower.rotation?.x) && armRLower.rotation.x < -0.22) {
          armRLower.rotation.x = Math.max(-0.22, armRLower.rotation.x * 0.68);
          commitJoint(armRLower);
        }
      }
      // Enforce anatomical knee/hock/intertarsal polarity after fitted pass so no lower-leg
      // joint can invert sign during walk/run/attack/sleep.
      const fittedPreset = this.handle.motionFit?.preset ?? '';
      const fittedSkipPolarity = fittedPreset === 'arachnid' || type === 'crustacean_arachnid';
      if (!fittedSkipPolarity) {
        const isAvianFitted = fittedPreset === 'avian' || fittedPreset === 'digitigrade_biped' || type === 'avian' || type === 'avian_winged' || type === 'winged_drake';
        for (let i = 0; i < this._uniqueJoints.length; i += 1) {
          const j = this._uniqueJoints[i];
          if (!/^leg_(?:F|B)?[LR]_lower/.test(j.name)) continue;
          if ((j.pivotLocal?.y ?? 0) > 0.05) continue;
          const lim = j.limits?.rx;
          const sign = lim && lim[0] === 0 && lim[1] > 0 ? 1
            : lim && lim[1] === 0 && lim[0] < 0 ? -1
            : /^leg_F[LR]_lower/.test(j.name) ? 1
            : /^leg_B[LR]_lower/.test(j.name) ? -1
            : isAvianFitted ? -1 : 1;
          if (sign > 0 && j.rotation.x < 0) {
            j.rotation.x = 0;
            commitJoint(j);
          } else if (sign < 0 && j.rotation.x > 0) {
            j.rotation.x = 0;
            commitJoint(j);
          }
        }
      }
      const fittedVfxEvent = this._dispatchSkillVfxEvent(clip, sampleElapsed, skillSpec?.duration ?? null, effectiveParams);
      this.lastMotionRoute = Object.freeze({
        route: 'legacy',
        ok: true,
        isV2Migrated: false,
        legacyOverrideSkipped: false,
        activityId: null,
        requestedClip: trackKey,
      });
      this.motionState = {
        ...this.handle.fitted.state,
        route: 'legacy',
        isV2Migrated: false,
        legacyOverrideSkipped: false,
        vfxEvent: fittedVfxEvent,
      };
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

    if (clip === 'attack' && !runOverlayPass && !isAmphibianTongueAttack) {
      applyCladeAttackDifferentiation(this.joints, this._clade, d, attackTime, this._dims, null);
    }
    // Enforce amphibian vocal-sac/tongue & non-slime torso scale invariants before final commit
    {
      const allowGelBody =
        this.handle.motionFit?.preset === 'gel' ||
        (isSpeciesClip && Boolean(extSpec?.usesGelDeform)) ||
        (isFleeClip && (d.subClade === 'slime' || d.clade === 'slime_ethereal'));
      const amphClock = (isFleeClip || isVocalClip || isTongueClip || isSkillClip)
        ? sampleElapsed
        : clip === 'attack'
          ? attackTime
          : t;
      for (let i = 0; i < this.joints.length; i += 1) {
        const b = this.joints[i];
        if (!b || b.isDuplicate) continue;
        const j = b.joint;
        if (!j) continue;
        if (!allowGelBody && (j.name === 'root' || b.main || b.body) && j.scale) {
          j.scale.x = 1;
          j.scale.y = 1;
          j.scale.z = 1;
        }
        if (b.role === 'tongue' || b.role === 'vocal_sac') {
          applyAmphibianAnatomyPose(
            clip,
            b,
            d,
            amphClock,
            this._dims,
            this._isAmphibian,
            isAmphibianTongueAttack ? tongueCycleDur : null,
          );
        } else if (
          this._isAmphibian &&
          (isVocalClip || clip === 'roar' || clip === 'special' || isAmphibianTongueAttack) &&
          b.role === 'jaw'
        ) {
          applyAmphibianAnatomyPose(
            clip,
            b,
            d,
            amphClock,
            this._dims,
            true,
            isAmphibianTongueAttack ? tongueCycleDur : null,
          );
        }
      }
    }
    // Single final commit per unique bone per frame; root never moves or rotates.
    const unfittedArachnid = type === 'crustacean_arachnid' || type === 'arachnid';
    const isAvianUnfitted = type === 'avian' || type === 'avian_winged' || type === 'winged_drake';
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
        if (!unfittedArachnid && /^leg_(?:F|B)?[LR]_lower/.test(joint.name) && (joint.pivotLocal?.y ?? 0) <= 0.05) {
          const sign = /^leg_F[LR]_lower/.test(joint.name) ? 1 : /^leg_B[LR]_lower/.test(joint.name) ? -1 : isAvianUnfitted ? -1 : 1;
          if (sign > 0 && r.x < 0) r.x = 0;
          else if (sign < 0 && r.x > 0) r.x = 0;
        }
      }
      commitJoint(joint);
    }

    const vfxEvent = this._dispatchSkillVfxEvent(clip, sampleElapsed, skillSpec?.duration ?? null, effectiveParams);
    this.lastMotionRoute = Object.freeze({
      route: 'legacy',
      ok: true,
      isV2Migrated: false,
      legacyOverrideSkipped: false,
      activityId: null,
      requestedClip: trackKey,
    });
    this.motionState = {
      t,
      clip,
      requestedClip: trackKey,
      phase: this.phase,
      route: 'legacy',
      isV2Migrated: false,
      legacyOverrideSkipped: false,
      vfxEvent,
      composition,
    };
    return true;
  }
}

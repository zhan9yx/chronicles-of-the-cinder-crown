/**
 * @file src/core/creature_motion/HabitPose.js
 * Turn 21 (WP-21M) procedural pose solver for creature habit, forage, rest,
 * group/work, and special body-form primitives, plus posture-cycle delegation.
 *
 * Exports a single pure entry point `sampleHabitPose(input, out)` matching the
 * shared Section 5.2 overlay contract:
 *   - Reads verified skeleton chains, limits, anchors, and explicit anchor
 *     aliases from a WeakMap-cached binding index (zero per-frame catalog
 *     traversal or bone-table rebuilds for reused bindings).
 *   - Reuses `creatureVocabulary.resolve`, `solveForage` (CCD), `solveGroundPose`
 *     (sole support), `samplePosture` (crouch/sit/lie_down), and `commitJoint`.
 *   - Stages all radian increments internally and commits via
 *     `out.add(jointIndex, rx, ry, rz, weight)` only after all checks succeed;
 *     any rejection writes zero increments.
 *   - Never writes the root joint, root position, world state, or skill clocks,
 *     and never consumes RNG.
 */

import { Vector3 } from 'three';
import { creatureVocabulary } from './CreatureVocabulary.js';
import { poseFrame, solveGroundPose } from './ContactSolve.js';
import { commitJoint, jointLimits } from './JointConstraints.js';
import { solveForage } from './ForagePose.js';
import { samplePosture } from './PostureCycle.js';

const TAU = Math.PI * 2;
const PI = Math.PI;
const EPS = 1e-12;
const DEFAULT_RESIDUAL_M = 0.001;
const DEFAULT_FOOT_DRIFT_M = 0.001;
const DEFAULT_CCD_PASSES = 12;
const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});
const ZERO_VEC3 = Object.freeze([0, 0, 0]);
const UP_VEC3 = Object.freeze([0, 1, 0]);
const PHASES = new Set(['enter', 'hold', 'exit']);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const POSTURE_KEYS = new Set(['crouch', 'sit', 'lie_down']);
const FORAGE_KEYS = new Set(['sip', 'peck', 'root']);
const GROUNDED_SUPPORT_KEYS = new Set(['settle', 'hop', 'brace', 'dig', 'pull', 'unload', 'refuse', 'nest']);
const EXIT_REASONS = new Set([
  'form_change',
  'entered_water',
  'damage',
  'despawn',
  'interrupted',
  'anchor_lost',
  'target_lost',
  'source_lost',
  'owner_disconnected',
  'work_stopped',
  'limb_broken',
  'expired',
  'phase_change',
  'weather_cleared',
]);
const ARCHETYPE_ALIASES = Object.freeze({
  winged_drake: 'avian_winged',
  avian: 'avian_winged',
  serpentine_aquatic: 'aquatic',
  arachnid: 'crustacean_arachnid',
  slime_elemental: 'floating_ethereal',
});
const HABIT_KEYS = new Set(
  Object.values(creatureVocabulary.primitives)
    .filter((entry) => entry.solver === 'habit')
    .map((entry) => entry.key),
);
const DEFAULT_IMPLS_HABIT = Object.freeze(['habit']);
const DEFAULT_IMPLS_POSTURE = Object.freeze(['habit', 'posture_cycle']);
const DEFAULT_IMPLS_PREEN = Object.freeze(['habit', 'driver_idle']);
const FOLD_BY_TOKEN = Object.freeze({
  shoulder: 0,
  upper: 0,
  folded: 0,
  inner: 1,
  lower: 1,
  wrist: 2,
  outer: 2,
  tip: 3,
});
const MAX_STAGE_INIT = 64;

const BINDING_CACHE = new WeakMap();
const TMP_VEC = new Vector3();
const TMP_TARGET = new Vector3();
const TMP_COMMIT = { main: true, rotation: { x: 0, y: 0, z: 0 }, limits: null };

// Reusable staging buffers so rejected samples never touch `out` and steady
// sampling avoids per-frame bone-table allocations.
let stageCap = MAX_STAGE_INIT;
let stageOrder = new Int32Array(stageCap);
let stageSlot = new Int32Array(stageCap).fill(-1);
let stageJointIdx = new Int32Array(stageCap);
let stageRx = new Float64Array(stageCap);
let stageRy = new Float64Array(stageCap);
let stageRz = new Float64Array(stageCap);
let stageW = new Float64Array(stageCap);
let stageLocalIdx = new Int32Array(stageCap);
let stageCount = 0;

function ensureStageCapacity(size) {
  if (size <= stageCap) return;
  let next = stageCap;
  while (next < size) next *= 2;
  stageCap = next;
  stageOrder = new Int32Array(next);
  stageSlot = new Int32Array(next).fill(-1);
  stageJointIdx = new Int32Array(next);
  stageRx = new Float64Array(next);
  stageRy = new Float64Array(next);
  stageRz = new Float64Array(next);
  stageW = new Float64Array(next);
  stageLocalIdx = new Int32Array(next);
}

function resetStage() {
  for (let i = 0; i < stageCount; i += 1) {
    stageSlot[stageOrder[i]] = -1;
  }
  stageCount = 0;
}

function hasOwn(obj, key) {
  return obj != null && Object.prototype.hasOwnProperty.call(obj, key);
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.then === 'function') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasDangerousOwnKey(obj) {
  for (const key of DANGEROUS_KEYS) {
    if (hasOwn(obj, key)) return true;
  }
  return false;
}

function isSafeKey(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value && !DANGEROUS_KEYS.has(value);
}

function isFiniteVec3(value) {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number' &&
    typeof value[2] === 'number' &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1]) &&
    Number.isFinite(value[2])
  );
}

function isUnitVec3(value) {
  if (!isFiniteVec3(value)) return false;
  const lenSq = value[0] * value[0] + value[1] * value[1] + value[2] * value[2];
  return Math.abs(lenSq - 1) <= 1e-4;
}

function readPivot(raw) {
  if (raw == null) return null;
  if (Array.isArray(raw)) {
    return isFiniteVec3(raw) ? [raw[0], raw[1], raw[2]] : null;
  }
  if (typeof raw === 'object') {
    const arr = [raw.x, raw.y, raw.z];
    return isFiniteVec3(arr) ? arr : null;
  }
  return null;
}

function clamp(value, lo, hi) {
  return value < lo ? lo : value > hi ? hi : value;
}

function smooth(value) {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value * value * (3 - 2 * value);
}

function lerp(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return a + (b - a) * t;
}

function envelope(phase, u) {
  if (phase === 'enter') return smooth(u);
  if (phase === 'exit') return 1 - smooth(u);
  return 1;
}

function normalizeArchetype(raw) {
  if (!isSafeKey(raw)) return null;
  return hasOwn(ARCHETYPE_ALIASES, raw) ? ARCHETYPE_ALIASES[raw] : raw;
}

function detectSide(name, explicitSide) {
  if (/(?:^|_)(?:L|FL|BL)(?:_|\d|$)/i.test(name)) return -1;
  if (/(?:^|_)(?:R|FR|BR)(?:_|\d|$)/i.test(name)) return 1;
  if (explicitSide === -1 || explicitSide === 1) return explicitSide;
  return 0;
}

function detectSegment(name) {
  const m = name.match(/\d+/);
  return m ? Number(m[0]) : 0;
}

function detectFold(name, fallbackIdx = 0) {
  const token = name.split('_').at(-1);
  if (token && hasOwn(FOLD_BY_TOKEN, token)) return FOLD_BY_TOKEN[token];
  return fallbackIdx;
}

function inferChannel(name, side) {
  const role = name.split('_')[0];
  if (name === 'head') return 'head';
  if (role === 'neck') return 'neck';
  if (name === 'jaw' || name === 'beak_lower') return 'jaw';
  if (role === 'ear') return 'ears';
  if (role === 'arm') return side < 0 ? 'arm_L' : 'arm_R';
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
  if (lower === 'legs' || /^leg_([lr]|[fb][lr])/.test(lower) || lower === 'hind_legs') return 'legs';
  return null;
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

function collectOccupiedHands(raw, outSet) {
  if (!raw) return;
  if (Array.isArray(raw) || raw instanceof Set) {
    for (const item of raw) {
      const hand = normalizeHand(item);
      if (hand) outSet.add(hand);
    }
    return;
  }
  if (isPlainRecord(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      if (!v) continue;
      const hand = normalizeHand(k);
      if (hand) outSet.add(hand);
    }
  }
}

function isBaseOnlyContact(contact, mainName) {
  return Boolean(
    contact &&
      contact.id === 'base' &&
      Array.isArray(contact.chain) &&
      contact.chain.length === 1 &&
      contact.chain[0] === mainName,
  );
}

function readExplicitIndexMap(binding) {
  const src = binding.jointIndex ?? binding.jointIndices ?? binding.indexByName ?? null;
  if (!src) return null;
  const map = new Map();
  if (src instanceof Map) {
    for (const [k, v] of src.entries()) {
      if (isSafeKey(k) && Number.isInteger(v) && v >= 0) map.set(k, v);
    }
    return map;
  }
  if (isPlainRecord(src)) {
    for (const [k, v] of Object.entries(src)) {
      if (isSafeKey(k) && Number.isInteger(v) && v >= 0) map.set(k, v);
    }
    return map;
  }
  return null;
}

function safeLimits(name, isMain, rawLimits) {
  if (rawLimits && typeof rawLimits === 'object' && rawLimits.rx && rawLimits.ry && rawLimits.rz) {
    const validPair = (p) =>
      Array.isArray(p) && p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && p[0] <= 0 && p[1] >= 0;
    if (validPair(rawLimits.rx) && validPair(rawLimits.ry) && validPair(rawLimits.rz)) {
      return rawLimits;
    }
  }
  try {
    return jointLimits(name, isMain, isPlainRecord(rawLimits) ? rawLimits : undefined);
  } catch {
    return jointLimits(name, isMain);
  }
}

function legGroupKey(name) {
  const fl = name.match(/^(?:leg_)?(FL|FR|BL|BR)(?:_|$)/i);
  if (fl) return fl[1].toUpperCase();
  const fh = name.match(/^(front|hind)_(L|R)(?:_|$)/i);
  if (fh) return (fh[1].toLowerCase() === 'front' ? 'F' : 'B') + fh[2].toUpperCase();
  const num = name.match(/^leg_?(L|R)_?(\d+)(?:_|$)/i);
  if (num) return `${num[1].toUpperCase()}_${num[2]}`;
  const bi = name.match(/^(?:leg|foot|paw|hoof)_(L|R)(?:_|$)/i);
  if (bi) return bi[1].toUpperCase();
  const end = name.match(/^(?:foot|paw|hoof)_(FL|FR|BL|BR)(?:_|$)/i);
  if (end) return end[1].toUpperCase();
  return null;
}

function buildLegRecord(id, bones) {
  const first = bones[0];
  const side = /(?:^|_)(?:L|FL|BL)(?:_|$)/.test(id) ? -1 : 1;
  const front = id === 'FL' || id === 'FR' || /_1$/.test(id);
  const hind = id === 'BL' || id === 'BR' || id === 'L' || id === 'R' || /_4$/.test(id);
  const numMatch = id.match(/_(\d+)$/);
  const order = numMatch ? Number(numMatch[1]) : front ? 1 : 2;
  const upper = bones.find((j) => /(?:^|_)upper(?:_|$)/i.test(j.name)) ?? first;
  const lower = bones.find((j) => /(?:^|_)lower(?:_|$)/i.test(j.name)) ?? (bones.length >= 2 ? bones[1] : null);
  const foot =
    bones.find((j) => /^(?:paw|hoof|foot)(?:_|$)/i.test(j.name) || /_(?:paw|hoof|foot)(?:_|$)/i.test(j.name)) ??
    (bones.length >= 3 ? bones[bones.length - 1] : null);
  return { id, side, front, hind, order, upper, lower, foot, bones };
}

function buildBindingSignature(binding) {
  const bp = binding.brokenParts;
  const bpLen = Array.isArray(bp) ? bp.length : bp instanceof Set ? bp.size : 0;
  return {
    revision: binding.revision ?? binding.version ?? null,
    formId: binding.formId ?? binding.morphId ?? null,
    jointsRef: binding.joints ?? null,
    fitRef: binding.motionFit ?? binding.fit ?? null,
    chainsRef: binding.chains ?? null,
    anchorsRef: binding.anchors ?? null,
    aliasesRef: binding.anchorAliases ?? null,
    brokenRef: bp ?? null,
    brokenLen: bpLen,
    implRef: binding.implementations ?? null,
    solversRef: binding.solvers ?? null,
    availRef: binding.availableActions ?? null,
    idxRef: binding.jointIndex ?? binding.jointIndices ?? binding.indexByName ?? null,
    archetype: binding.archetype ?? binding.motionProfile?.archetype ?? binding.dna?.archetype ?? null,
  };
}

function signatureMatches(a, b) {
  return (
    a.revision === b.revision &&
    a.formId === b.formId &&
    a.jointsRef === b.jointsRef &&
    a.fitRef === b.fitRef &&
    a.chainsRef === b.chainsRef &&
    a.anchorsRef === b.anchorsRef &&
    a.aliasesRef === b.aliasesRef &&
    a.brokenRef === b.brokenRef &&
    a.brokenLen === b.brokenLen &&
    a.implRef === b.implRef &&
    a.solversRef === b.solversRef &&
    a.availRef === b.availRef &&
    a.idxRef === b.idxRef &&
    a.archetype === b.archetype
  );
}

function resolveJointRef(ref, byName, byOutIndex) {
  if (typeof ref === 'string') return byName.get(ref) ?? null;
  if (Number.isInteger(ref)) return byOutIndex.get(ref) ?? null;
  return null;
}

function compileBinding(binding) {
  const frozen = Object.isFrozen(binding);
  const cached = BINDING_CACHE.get(binding);
  if (cached) {
    if (frozen || signatureMatches(cached.sig, buildBindingSignature(binding))) {
      return cached;
    }
  }

  const indexMap = readExplicitIndexMap(binding);
  const rawJoints = binding.joints;
  const rawJointNames = Array.isArray(binding.jointNames) ? binding.jointNames : null;
  const entries = [];

  if (Array.isArray(rawJoints)) {
    for (let i = 0; i < rawJoints.length; i += 1) {
      const item = rawJoints[i];
      if (isSafeKey(item)) {
        entries.push({ name: item, node: null, rawIdx: i });
      } else if (item && typeof item === 'object' && isSafeKey(item.name)) {
        entries.push({ name: item.name, node: item, rawIdx: Number.isInteger(item.index) ? item.index : i });
      }
    }
  } else if (rawJoints && typeof rawJoints === 'object' && !(rawJoints instanceof Set)) {
    let i = 0;
    for (const [name, node] of Object.entries(rawJoints)) {
      if (!isSafeKey(name)) {
        i += 1;
        continue;
      }
      const outIdx = node && typeof node === 'object' && Number.isInteger(node.index) ? node.index : i;
      entries.push({ name, node: node && typeof node === 'object' ? node : null, rawIdx: outIdx });
      i += 1;
    }
  } else if (rawJoints instanceof Set) {
    let i = 0;
    for (const item of rawJoints) {
      if (isSafeKey(item)) entries.push({ name: item, node: null, rawIdx: i });
      i += 1;
    }
  } else if (rawJointNames) {
    for (let i = 0; i < rawJointNames.length; i += 1) {
      if (isSafeKey(rawJointNames[i])) entries.push({ name: rawJointNames[i], node: null, rawIdx: i });
    }
  }

  const joints = [];
  const byName = new Map();
  const byOutIndex = new Map();
  const jointNodes = Object.create(null);
  let mainJoint = null;
  let rootIndex = -1;
  let hasPivots = entries.length > 0;
  let nonRootCount = 0;

  for (let i = 0; i < entries.length; i += 1) {
    const { name, node, rawIdx } = entries[i];
    if (byName.has(name)) continue;
    const outIndex = indexMap?.has(name) ? indexMap.get(name) : rawIdx;
    const isRoot = name === 'root';
    if (isRoot) rootIndex = outIndex;
    else nonRootCount += 1;
    const parentId = node?.parentId ?? null;
    const pivot = readPivot(node?.pivotLocal);
    if (!isRoot && !pivot) hasPivots = false;
    const side = detectSide(name, node?.side);
    const rec = {
      localIndex: joints.length,
      index: outIndex,
      name,
      parentId,
      pivot,
      isRoot,
      main: Boolean(node?.main),
      side,
      segment: detectSegment(name),
      fold: detectFold(name, 0),
      channel: inferChannel(name, side),
      limits: null,
      rawLimits: node?.limits ?? null,
    };
    joints.push(rec);
    byName.set(name, rec);
    byOutIndex.set(outIndex, rec);
    if (rec.main && !isRoot) mainJoint = rec;
  }

  if (nonRootCount === 0) hasPivots = false;
  if (!mainJoint) {
    mainJoint =
      joints.find((j) => !j.isRoot && j.parentId === 'root' && /^(body|pelvis|torso|spine|chest|segment)(_|$)/.test(j.name)) ??
      joints.find((j) => !j.isRoot && j.parentId === 'root') ??
      joints.find((j) => !j.isRoot && j.parentId == null) ??
      null;
    if (mainJoint) mainJoint.main = true;
  }

  for (const rec of joints) {
    rec.limits = safeLimits(rec.name, rec.main, rec.rawLimits);
    jointNodes[rec.name] = {
      name: rec.name,
      parentId: rec.parentId,
      pivotLocal: rec.pivot ? { x: rec.pivot[0], y: rec.pivot[1], z: rec.pivot[2] } : { x: 0, y: 0, z: 0 },
      limits: rec.limits,
      main: rec.main,
    };
  }

  const rawArchetype = binding.archetype ?? binding.motionProfile?.archetype ?? binding.dna?.archetype ?? null;
  const archetype = normalizeArchetype(rawArchetype);
  const brokenParts = new Set();
  if (Array.isArray(binding.brokenParts) || binding.brokenParts instanceof Set) {
    for (const part of binding.brokenParts) {
      const norm = normalizeBrokenPart(part);
      if (norm) brokenParts.add(norm);
    }
  }

  const rawChains = isPlainRecord(binding.chains) ? binding.chains : null;
  const hasExplicit = (name) => rawChains !== null && hasOwn(rawChains, name);
  const readChain = (name) => {
    if (!hasExplicit(name)) return null;
    const val = rawChains[name];
    if (val === false || val == null) return [];
    if (val === true) return null;
    if (!Array.isArray(val)) return [];
    const out = [];
    for (const item of val) {
      const resolved = resolveJointRef(item, byName, byOutIndex);
      if (resolved && !resolved.isRoot && !out.includes(resolved)) out.push(resolved);
    }
    return out;
  };

  const writable = joints.filter((j) => !j.isRoot);
  const head = readChain('head') ?? writable.filter((j) => j.name === 'head');
  const neck =
    readChain('neck') ??
    writable.filter((j) => /^neck(_|$)/.test(j.name)).sort((a, b) => a.segment - b.segment);
  const jaw =
    readChain('jaw') ??
    writable.filter((j) => j.name === 'jaw' || j.name === 'beak_lower');
  const earL = readChain('ear_L') ?? writable.filter((j) => j.name === 'ear_L');
  const earR = readChain('ear_R') ?? writable.filter((j) => j.name === 'ear_R');
  const earsOverlap = earL.some((j) => earR.includes(j));
  const ears = !earsOverlap && earL.length > 0 && earR.length > 0 && binding.independentEars !== false
    ? [...earL, ...earR]
    : [];

  const pelvis = writable.filter((j) => j.name === 'pelvis');
  const torso =
    readChain('torso') ??
    writable.filter((j) => /^(pelvis|torso|chest|body)(_|$)/.test(j.name));
  const spine =
    readChain('spine') ??
    writable.filter((j) => /^(spine|segment)(_|$)/.test(j.name)).sort((a, b) => a.segment - b.segment);
  const tail =
    readChain('tail') ??
    writable.filter((j) => /^tail(_|$)/.test(j.name)).sort((a, b) => a.segment - b.segment);
  const shell =
    readChain('shell') ??
    writable.filter((j) => /^(shell|carapace|mantle)(_|$)/.test(j.name));

  let core = readChain('core');
  if (core === null) {
    const inferredCore = writable.filter((j) => /^core(_|$)/.test(j.name));
    if (inferredCore.length > 0) {
      core = inferredCore;
    } else if (archetype === 'floating_ethereal' && (!hasExplicit('core') || rawChains.core === true)) {
      core = torso.length > 0 ? [torso[torso.length - 1]] : spine.length > 0 ? [spine[0]] : mainJoint ? [mainJoint] : [];
    } else {
      core = [];
    }
  }

  const armL = readChain('arm_L') ?? writable.filter((j) => /^arm_L(_|$)/.test(j.name));
  const armR = readChain('arm_R') ?? writable.filter((j) => /^arm_R(_|$)/.test(j.name));
  const armsOverlap = armL.some((j) => armR.includes(j));
  const validArmL = !armsOverlap ? armL : [];
  const validArmR = !armsOverlap ? armR : [];

  const rawWingL =
    readChain('wing_L') ??
    writable
      .filter((j) => /^wing_L(_|$)/.test(j.name))
      .sort((a, b) => a.fold - b.fold);
  const rawWingR =
    readChain('wing_R') ??
    writable
      .filter((j) => /^wing_R(_|$)/.test(j.name))
      .sort((a, b) => a.fold - b.fold);
  const wingsOverlap = rawWingL.some((j) => rawWingR.includes(j));
  const wingExplicitFalse = hasExplicit('wings') && rawChains.wings === false;
  const wingL = !wingsOverlap && !wingExplicitFalse ? rawWingL : [];
  const wingR = !wingsOverlap && !wingExplicitFalse ? rawWingR : [];
  for (let i = 0; i < wingL.length; i += 1) wingL[i].fold = detectFold(wingL[i].name, i);
  for (let i = 0; i < wingR.length; i += 1) wingR[i].fold = detectFold(wingR[i].name, i);

  const appendages =
    readChain('appendages') ??
    writable.filter((j) => j.channel === 'appendages');

  // Build structured leg records from motionFit contacts (excluding gel base) and
  // any remaining leg joints (such as 8-legged arachnid rigs without motionFit).
  const rawFit = isPlainRecord(binding.motionFit) ? binding.motionFit : isPlainRecord(binding.fit) ? binding.fit : null;
  const legBuckets = new Map();
  const addLegBone = (groupId, rec) => {
    if (!rec || rec.isRoot) return;
    let bucket = legBuckets.get(groupId);
    if (!bucket) {
      bucket = [];
      legBuckets.set(groupId, bucket);
    }
    if (!bucket.includes(rec)) bucket.push(rec);
  };
  if (Array.isArray(rawFit?.contacts)) {
    for (const c of rawFit.contacts) {
      if (!isPlainRecord(c) || isBaseOnlyContact(c, mainJoint?.name) || !Array.isArray(c.chain)) continue;
      for (const boneName of c.chain) {
        addLegBone(String(c.id), byName.get(boneName));
      }
    }
  }
  const explicitLegs = readChain('legs');
  const legPool = explicitLegs !== null ? explicitLegs : writable.filter((j) => j.channel === 'legs');
  const alreadyInContact = new Set();
  for (const list of legBuckets.values()) {
    for (const rec of list) alreadyInContact.add(rec);
  }
  for (const rec of legPool) {
    if (alreadyInContact.has(rec)) continue;
    const gid = legGroupKey(rec.name) ?? (rec.side < 0 ? 'L_0' : 'R_0');
    addLegBone(gid, rec);
  }
  const legs = [...legBuckets.entries()]
    .map(([id, bones]) => buildLegRecord(id, bones))
    .sort((a, b) => a.order - b.order || a.side - b.side);
  const hindLegs = legs.filter((l) => l.hind);
  const frontLegs = legs.filter((l) => l.front);

  // Override channel tags for explicitly declared chains so mask lookup matches.
  const tagChannel = (list, ch) => {
    for (const j of list) j.channel = ch;
  };
  if (hasExplicit('shell')) tagChannel(shell, 'shell');
  if (hasExplicit('core')) tagChannel(core, 'core');
  if (hasExplicit('wing_L')) tagChannel(wingL, 'wings');
  if (hasExplicit('wing_R')) tagChannel(wingR, 'wings');
  if (hasExplicit('arm_L')) tagChannel(validArmL, 'arm_L');
  if (hasExplicit('arm_R')) tagChannel(validArmR, 'arm_R');
  if (hasExplicit('appendages')) tagChannel(appendages, 'appendages');

  // Merge calibrated anchor objects (motionFit.anchors + binding.anchors).
  const anchorObjects = [];
  const seenAnchorIds = new Set();
  const pushAnchor = (raw) => {
    if (!isPlainRecord(raw) || !isSafeKey(raw.id) || seenAnchorIds.has(raw.id)) return;
    if (!isSafeKey(raw.bone) || !isFiniteVec3(raw.at)) return;
    seenAnchorIds.add(raw.id);
    anchorObjects.push({
      id: raw.id,
      bone: raw.bone,
      at: [raw.at[0], raw.at[1], raw.at[2]],
      up: isFiniteVec3(raw.up) ? [raw.up[0], raw.up[1], raw.up[2]] : [0, 1, 0],
      forward: isFiniteVec3(raw.forward) ? [raw.forward[0], raw.forward[1], raw.forward[2]] : [0, 0, 1],
    });
  };
  if (Array.isArray(rawFit?.anchors)) {
    for (const a of rawFit.anchors) pushAnchor(a);
  }
  if (Array.isArray(binding.anchors) || binding.anchors instanceof Set) {
    for (const a of binding.anchors) pushAnchor(a);
  }

  const fitContacts = Array.isArray(rawFit?.contacts) ? rawFit.contacts : EMPTY_ARRAY;
  const footContacts = fitContacts.filter((c) => !isBaseOnlyContact(c, mainJoint?.name));
  const loadedBones = new Set();
  if (rawFit?.preset !== 'gel') {
    for (const c of footContacts) {
      if (!isPlainRecord(c) || !Array.isArray(c.chain) || c.chain.length === 0) continue;
      const first = byName.get(c.chain[0]);
      const visited = new Set();
      for (
        let cur = first?.parentId ? byName.get(first.parentId) : null;
        cur && !cur.isRoot;
        cur = cur.parentId ? byName.get(cur.parentId) : null
      ) {
        if (visited.has(cur.name)) break;
        visited.add(cur.name);
        loadedBones.add(cur.name);
      }
    }
  }
  const mergedFit =
    rawFit || anchorObjects.length > 0
      ? {
          version: rawFit?.version ?? 1,
          preset: rawFit?.preset ?? 'custom',
          contacts: fitContacts,
          anchors: anchorObjects,
        }
      : null;
  const footFit =
    footContacts.length === 0
      ? null
      : mergedFit && footContacts.length === fitContacts.length
        ? mergedFit
        : {
            version: rawFit?.version ?? 1,
            preset: rawFit?.preset ?? 'custom',
            contacts: footContacts,
            anchors: anchorObjects,
          };

  // Prepare binding view for creatureVocabulary.resolve: respect explicit
  // implementations/solvers strictly whenever provided (even empty or null).
  const hasExplicitImpl = hasOwn(binding, 'implementations') || hasOwn(binding, 'solvers');
  const vocabBindingHabit = hasExplicitImpl ? binding : { ...binding, implementations: DEFAULT_IMPLS_HABIT };
  const vocabBindingPosture = hasExplicitImpl ? binding : { ...binding, implementations: DEFAULT_IMPLS_POSTURE };
  const vocabBindingPreen = hasExplicitImpl ? binding : { ...binding, implementations: DEFAULT_IMPLS_PREEN };

  const compiled = {
    sig: buildBindingSignature(binding),
    archetype,
    rawArchetype,
    fixedRoot: binding.fixedRoot === true,
    formId: binding.formId ?? null,
    morphId: binding.morphId ?? null,
    revision: binding.revision ?? binding.version ?? null,
    joints,
    byName,
    byOutIndex,
    jointNodes,
    mainJoint,
    rootIndex,
    hasPivots,
    brokenParts,
    head,
    neck,
    jaw,
    ears,
    pelvis,
    torso,
    spine,
    tail,
    shell,
    core,
    armL: validArmL,
    armR: validArmR,
    armsOverlap,
    wingL,
    wingR,
    wingsOverlap,
    appendages,
    legs,
    hindLegs,
    frontLegs,
    anchorObjects,
    anchorAliases: binding.anchorAliases,
    rawFit,
    mergedFit,
    footFit,
    footContacts,
    loadedBones,
    tolerances: isPlainRecord(binding.tolerances) ? binding.tolerances : null,
    vocabBindingHabit,
    vocabBindingPosture,
    vocabBindingPreen,
  };

  BINDING_CACHE.set(binding, compiled);
  return compiled;
}

function validateAnchorAliases(anchorAliases) {
  if (anchorAliases === undefined || anchorAliases === null) return { ok: true, map: null };
  if (!isPlainRecord(anchorAliases)) return { ok: false, reason: 'invalid_anchor_aliases' };
  if (hasDangerousOwnKey(anchorAliases)) return { ok: false, reason: 'dangerous_key' };
  if (hasOwn(anchorAliases, 'saddle') && anchorAliases.saddle === 'seat') {
    return { ok: false, reason: 'disallowed_anchor_alias' };
  }
  return { ok: true, map: anchorAliases };
}

function findAnchorObject(anchors, ids, aliasMap) {
  for (const id of ids) {
    const exact = anchors.find((a) => a.id === id);
    if (exact) return exact;
  }
  if (aliasMap) {
    for (const id of ids) {
      const aliased = anchors.find((a) => hasOwn(aliasMap, a.id) && aliasMap[a.id] === id);
      if (aliased) return aliased;
    }
  }
  return null;
}

function parseMask(rawMask) {
  if (rawMask === undefined || rawMask === null) {
    return { ok: true, factor: () => 1 };
  }
  if (rawMask instanceof Set) {
    return {
      ok: true,
      factor: (joint) => (rawMask.has(joint.name) || rawMask.has(joint.channel) ? 1 : 0),
    };
  }
  if (ArrayBuffer.isView(rawMask)) {
    for (let i = 0; i < rawMask.length; i += 1) {
      const v = rawMask[i];
      if (!Number.isFinite(v) || v < 0 || v > 1) return { ok: false, reason: 'invalid_mask' };
    }
    return {
      ok: true,
      factor: (joint) => (joint.index < rawMask.length ? rawMask[joint.index] : 0),
    };
  }
  if (Array.isArray(rawMask)) {
    if (rawMask.length === 0) return { ok: true, factor: () => 0 };
    if (typeof rawMask[0] === 'string') {
      const set = new Set();
      for (const item of rawMask) {
        if (!isSafeKey(item)) return { ok: false, reason: 'invalid_mask' };
        set.add(item);
      }
      return {
        ok: true,
        factor: (joint) => (set.has(joint.name) || set.has(joint.channel) ? 1 : 0),
      };
    }
    const vals = new Float64Array(rawMask.length);
    for (let i = 0; i < rawMask.length; i += 1) {
      const item = rawMask[i];
      if (typeof item === 'boolean') {
        vals[i] = item ? 1 : 0;
      } else if (typeof item === 'number' && Number.isFinite(item) && item >= 0 && item <= 1) {
        vals[i] = item;
      } else {
        return { ok: false, reason: 'invalid_mask' };
      }
    }
    return {
      ok: true,
      factor: (joint) => (joint.index < vals.length ? vals[joint.index] : 0),
    };
  }
  if (isPlainRecord(rawMask)) {
    if (hasDangerousOwnKey(rawMask)) return { ok: false, reason: 'dangerous_key' };
    if (hasOwn(rawMask, 'include') || hasOwn(rawMask, 'exclude')) {
      const inc = rawMask.include ? new Set(rawMask.include) : null;
      const exc = rawMask.exclude ? new Set(rawMask.exclude) : null;
      return {
        ok: true,
        factor: (joint) => {
          if (exc && (exc.has(joint.name) || exc.has(joint.channel))) return 0;
          if (inc) return inc.has(joint.name) || inc.has(joint.channel) ? 1 : 0;
          return 1;
        },
      };
    }
    const map = new Map();
    for (const [k, v] of Object.entries(rawMask)) {
      if (!isSafeKey(k)) return { ok: false, reason: 'invalid_mask' };
      if (typeof v === 'boolean') {
        map.set(k, v ? 1 : 0);
      } else if (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1) {
        map.set(k, v);
      } else {
        return { ok: false, reason: 'invalid_mask' };
      }
    }
    return {
      ok: true,
      factor: (joint) => {
        if (map.has(joint.name)) return map.get(joint.name);
        if (map.has(joint.channel)) return map.get(joint.channel);
        return 1;
      },
    };
  }
  return { ok: false, reason: 'invalid_mask' };
}

function readAngleTriple(raw) {
  if (raw == null) return ZERO_VEC3;
  if (Array.isArray(raw)) {
    return isFiniteVec3(raw) ? raw : null;
  }
  if (typeof raw === 'object') {
    const arr = [raw.x, raw.y, raw.z];
    return isFiniteVec3(arr) ? arr : null;
  }
  return null;
}

function parseBasePose(rawBase, compiled) {
  if (rawBase === undefined || rawBase === null) {
    return { ok: true, read: () => ZERO_VEC3, toMap: () => ({ mainDelta: [0, 0, 0], rotation: {} }) };
  }
  if (ArrayBuffer.isView(rawBase)) {
    return {
      ok: true,
      read: (joint) => {
        const off = joint.index * 3;
        if (off + 2 >= rawBase.length) return ZERO_VEC3;
        const a = rawBase[off];
        const b = rawBase[off + 1];
        const c = rawBase[off + 2];
        return Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) ? [a, b, c] : null;
      },
      toMap: () => {
        const rotation = {};
        for (const j of compiled.joints) {
          const off = j.index * 3;
          if (off + 2 < rawBase.length) {
            rotation[j.name] = [rawBase[off], rawBase[off + 1], rawBase[off + 2]];
          }
        }
        return { mainDelta: [0, 0, 0], rotation };
      },
    };
  }
  if (Array.isArray(rawBase)) {
    return {
      ok: true,
      read: (joint) => (joint.index < rawBase.length ? readAngleTriple(rawBase[joint.index]) : ZERO_VEC3),
      toMap: () => {
        const rotation = {};
        for (const j of compiled.joints) {
          if (j.index < rawBase.length) {
            const t = readAngleTriple(rawBase[j.index]);
            if (t) rotation[j.name] = [t[0], t[1], t[2]];
          }
        }
        return { mainDelta: [0, 0, 0], rotation };
      },
    };
  }
  if (isPlainRecord(rawBase)) {
    if (hasDangerousOwnKey(rawBase)) return { ok: false, reason: 'dangerous_key' };
    if (rawBase.mainDelta !== undefined && !isFiniteVec3(rawBase.mainDelta)) {
      return { ok: false, reason: 'invalid_base_pose' };
    }
    const rotMap = rawBase.rotation;
    if (rotMap !== undefined && rotMap !== null) {
      if (!isPlainRecord(rotMap) || hasDangerousOwnKey(rotMap)) {
        return { ok: false, reason: 'invalid_base_pose' };
      }
      for (const v of Object.values(rotMap)) {
        if (v !== undefined && v !== null && !readAngleTriple(v)) {
          return { ok: false, reason: 'invalid_base_pose' };
        }
      }
    }
    const rotArr = Array.isArray(rawBase.rotations) ? rawBase.rotations : null;
    if (rotArr) {
      for (const v of rotArr) {
        if (v !== undefined && v !== null && !readAngleTriple(v)) {
          return { ok: false, reason: 'invalid_base_pose' };
        }
      }
    }
    const mainDelta = rawBase.mainDelta ? [rawBase.mainDelta[0], rawBase.mainDelta[1], rawBase.mainDelta[2]] : [0, 0, 0];
    return {
      ok: true,
      read: (joint) => {
        if (rotMap && hasOwn(rotMap, joint.name)) return readAngleTriple(rotMap[joint.name]);
        if (rotArr && joint.index < rotArr.length) return readAngleTriple(rotArr[joint.index]);
        return ZERO_VEC3;
      },
      toMap: () => {
        const rotation = {};
        if (rotMap) {
          for (const [k, v] of Object.entries(rotMap)) {
            const t = readAngleTriple(v);
            if (t) rotation[k] = [t[0], t[1], t[2]];
          }
        } else if (rotArr) {
          for (const j of compiled.joints) {
            if (j.index < rotArr.length) {
              const t = readAngleTriple(rotArr[j.index]);
              if (t) rotation[j.name] = [t[0], t[1], t[2]];
            }
          }
        }
        return { mainDelta: [mainDelta[0], mainDelta[1], mainDelta[2]], rotation };
      },
    };
  }
  return { ok: false, reason: 'invalid_base_pose' };
}

function validateSurfaceRecord(surface, allowPreviewGauge) {
  if (surface === undefined) return { ok: true, kind: 'absent' };
  if (surface === null) return { ok: true, kind: 'explicit_null' };
  if (!isPlainRecord(surface)) return { ok: false, reason: 'invalid_surface' };
  if (hasDangerousOwnKey(surface)) return { ok: false, reason: 'dangerous_key' };
  const isGauge = surface.previewGauge === true || surface.kind === 'preview_gauge';
  if (isGauge && allowPreviewGauge !== true) return { ok: false, reason: 'preview_only_surface' };
  if (surface.status === 'unverified') return { ok: true, kind: 'unverified', previewOnly: isGauge };
  if (surface.at !== undefined && !isFiniteVec3(surface.at)) return { ok: false, reason: 'invalid_surface' };
  if (surface.normal !== undefined && !isUnitVec3(surface.normal)) return { ok: false, reason: 'invalid_surface' };
  if (surface.forward !== undefined && !isUnitVec3(surface.forward)) return { ok: false, reason: 'invalid_surface' };
  if (surface.normal && surface.forward) {
    const dot =
      surface.normal[0] * surface.forward[0] +
      surface.normal[1] * surface.forward[1] +
      surface.normal[2] * surface.forward[2];
    if (Math.abs(dot) > 1e-4) return { ok: false, reason: 'invalid_surface' };
  }
  return { ok: true, kind: 'valid', surface, previewOnly: isGauge };
}

function validateSupports(supports, footContacts) {
  if (supports === undefined || supports === null) return { ok: true, list: null };
  if (!Array.isArray(supports)) return { ok: false, reason: 'invalid_support' };
  for (const row of supports) {
    if (!isPlainRecord(row) || !isSafeKey(row.id)) return { ok: false, reason: 'invalid_support' };
    if (row.at !== undefined && row.at !== null && !isFiniteVec3(row.at)) {
      return { ok: false, reason: 'invalid_support' };
    }
    if (row.normal !== undefined && row.normal !== null && !isUnitVec3(row.normal)) {
      return { ok: false, reason: 'invalid_support' };
    }
  }
  if (footContacts.length > 0) {
    for (const contact of footContacts) {
      const row = supports.find((s) => s.id === contact.id);
      if (row && row.status === 'unverified') return { ok: false, reason: 'missing_support' };
    }
  }
  return { ok: true, list: supports };
}

function stageDelta(joint, rx, ry, rz, w) {
  if (!joint || joint.isRoot) return;
  const slot = stageSlot[joint.localIndex];
  if (slot >= 0) {
    stageRx[slot] += rx;
    stageRy[slot] += ry;
    stageRz[slot] += rz;
    if (w > stageW[slot]) stageW[slot] = w;
    return;
  }
  const idx = stageCount;
  stageOrder[idx] = joint.localIndex;
  stageSlot[joint.localIndex] = idx;
  stageLocalIdx[idx] = joint.localIndex;
  stageJointIdx[idx] = joint.index;
  stageRx[idx] = rx;
  stageRy[idx] = ry;
  stageRz[idx] = rz;
  stageW[idx] = w;
  stageCount += 1;
}

function makeReject(key, reason, fallback, extra = EMPTY_OBJECT) {
  resetStage();
  return Object.freeze({
    ok: false,
    key: key ?? null,
    reason,
    fallback: fallback ?? null,
    exit: Boolean(extra.exit),
    resetPose: Boolean(extra.resetPose ?? extra.exit),
    usedChains: EMPTY_ARRAY,
    channels: EMPTY_ARRAY,
    omittedChannels: EMPTY_ARRAY,
    usedJoints: EMPTY_ARRAY,
    anchorId: extra.anchorId ?? null,
    residualM: extra.residualM ?? null,
    maxResidualM: extra.maxResidualM ?? null,
    planted: extra.planted ?? null,
    footResiduals: extra.footResiduals ? Object.freeze(extra.footResiduals) : EMPTY_ARRAY,
    ...(extra.missing ? { missing: Object.freeze([...extra.missing]) } : {}),
  });
}

function pickSafeBase(compiled, preferSwim = false) {
  if (preferSwim) {
    const check = creatureVocabulary.resolve({
      key: 'swim',
      binding: compiled.vocabBindingHabit,
      context: { environment: 'water' },
    });
    if (check.ok) return 'swim';
  }
  const idle = creatureVocabulary.resolve({
    key: 'idle',
    binding: compiled.vocabBindingHabit,
    context: EMPTY_OBJECT,
  });
  return idle.ok ? 'idle' : null;
}

function pickField(input, ctx, name) {
  if (ctx && hasOwn(ctx, name) && ctx[name] !== undefined) return ctx[name];
  if (hasOwn(input, name) && input[name] !== undefined) return input[name];
  return undefined;
}

function checkAncestryPivots(compiled, boneName) {
  let cur = compiled.byName.get(boneName);
  const visited = new Set();
  while (cur && !cur.isRoot) {
    if (visited.has(cur.name)) return false;
    visited.add(cur.name);
    if (!cur.pivot) return false;
    if (cur === compiled.mainJoint) return true;
    cur = cur.parentId ? compiled.byName.get(cur.parentId) : null;
  }
  return false;
}

function targetYaw(targetLocal) {
  if (!targetLocal) return 0;
  const yaw = Math.atan2(targetLocal[0], targetLocal[2]);
  return Number.isFinite(yaw) ? clamp(yaw, -1.2, 1.2) : 0;
}

function checkExitTriggers(input, ctx, compiled, key) {
  if (compiled.sig && (input.disposed === true || ctx?.disposed === true)) {
    return { reason: 'despawn', fallback: pickSafeBase(compiled, false) };
  }
  const explicitExit = pickField(input, ctx, 'exitReason');
  const formChanged = pickField(input, ctx, 'formChanged') === true;
  const expectedFormId = input.expectedFormId ?? ctx?.expectedFormId ?? input.cue?.formId ?? ctx?.formId;
  const expectedMorphId = input.expectedMorphId ?? ctx?.expectedMorphId ?? input.cue?.morphId ?? ctx?.morphId;
  const expectedRevision = input.expectedRevision ?? input.expectedBindingVersion ?? ctx?.expectedRevision;

  if (
    formChanged ||
    explicitExit === 'form_change' ||
    (expectedFormId != null && compiled.formId != null && expectedFormId !== compiled.formId) ||
    (expectedMorphId != null && compiled.morphId != null && expectedMorphId !== compiled.morphId) ||
    (expectedRevision != null && compiled.revision != null && expectedRevision !== compiled.revision)
  ) {
    return { reason: 'form_change', fallback: pickSafeBase(compiled, false) };
  }

  const environment = pickField(input, ctx, 'environment');
  const enteredWater = pickField(input, ctx, 'enteredWater') === true;
  if (key === 'hop' && (enteredWater || environment === 'water' || explicitExit === 'entered_water')) {
    return { reason: 'entered_water', fallback: pickSafeBase(compiled, true) };
  }

  if (typeof explicitExit === 'string' && EXIT_REASONS.has(explicitExit)) {
    return { reason: explicitExit, fallback: pickSafeBase(compiled, false) };
  }
  if (pickField(input, ctx, 'damaged') === true) {
    return { reason: 'damage', fallback: pickSafeBase(compiled, false) };
  }
  if (pickField(input, ctx, 'interrupted') === true) {
    return { reason: 'interrupted', fallback: pickSafeBase(compiled, false) };
  }
  return null;
}

function buildVocabContext(input, ctx, phase, u, targetLocal, surfaceCheck) {
  const out = {};
  const keys = [
    'environment',
    'targetId',
    'anchorId',
    'targetVisible',
    'targetLost',
    'sourceLost',
    'isPublic',
    'reachable',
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
    'publicEvidence',
    'allowPreviewGauge',
    'occupiedHands',
  ];
  for (const name of keys) {
    const val = pickField(input, ctx, name);
    if (val !== undefined) out[name] = val;
  }
  if (targetLocal !== undefined && targetLocal !== null) out.targetLocal = targetLocal;
  if (surfaceCheck.kind === 'valid') out.surface = surfaceCheck.surface;
  else if (surfaceCheck.kind === 'explicit_null' || surfaceCheck.kind === 'unverified') out.surface = null;
  if (phase !== null) {
    out.phase = phase;
    out.u = u;
  } else if (input.timeline !== undefined && input.timeline !== null) {
    out.timeline = input.timeline;
  }
  return out;
}

function stageForageContact({
  key,
  compiled,
  basePose,
  mask,
  phase,
  u,
  phaseRad,
  weight,
  targetLocal,
  surfaceCheck,
  supports,
  anchorIds,
  aliasMap,
  maxResidualM,
  maxFootDriftM,
}) {
  const target = targetLocal ?? (surfaceCheck.kind === 'valid' ? surfaceCheck.surface.at : null);
  if (!isFiniteVec3(target)) return { ok: false, reason: 'missing_target' };
  const normal = surfaceCheck.kind === 'valid' && surfaceCheck.surface.normal ? surfaceCheck.surface.normal : UP_VEC3;
  const anchor = findAnchorObject(compiled.anchorObjects, anchorIds, aliasMap);
  if (!anchor) return { ok: false, reason: 'missing_anchor' };
  if (!compiled.byName.has(anchor.bone)) return { ok: false, reason: 'detached_anchor', anchorId: anchor.id };
  if (!compiled.hasPivots || !checkAncestryPivots(compiled, anchor.bone)) {
    return { ok: false, reason: 'unverified_anchor', anchorId: anchor.id };
  }
  if (!compiled.mergedFit) return { ok: false, reason: 'missing_anchor', anchorId: anchor.id };

  const legMasked = compiled.legs.some((leg) => leg.bones.some((j) => mask.factor(j) === 0));
  const poseMap = basePose.toMap();
  const baseFrame = poseFrame({ joints: compiled.jointNodes, pose: poseMap });
  const loadedMasked = compiled.footContacts.some((c) => {
    for (let n = baseFrame.nodes[c.chain[0]]?.parent; n?.id; n = n.parent) {
      const rec = compiled.byName.get(n.id);
      if (rec && mask.factor(rec) === 0) return true;
    }
    return false;
  });
  const baselineFeet = compiled.footContacts.map((c) => {
    const end = baseFrame.nodes[c.chain.at(-1)];
    const tip = new Vector3().fromArray(c.at).applyQuaternion(end.q).add(end.at);
    return { id: c.id, tip, contact: c };
  });

  let solved;
  try {
    solved = solveForage({
      fit: compiled.mergedFit,
      joints: compiled.jointNodes,
      pose: poseMap,
      target,
      normal,
      supports: supports ?? undefined,
      anchorIds,
      anchorAliases: aliasMap ?? undefined,
      allowMain: false,
      freezeLoaded: legMasked || loadedMasked,
      maxResidualM,
      maxFootDriftM,
      maxPasses: DEFAULT_CCD_PASSES,
    });
  } catch {
    return { ok: false, reason: 'invalid_contact', anchorId: anchor.id };
  }

  if (solved.status === 'unverified') {
    return { ok: false, reason: solved.reason ?? 'unverified_contact', anchorId: anchor.id };
  }

  // Re-verify reach residual and foot-sole support after applying mask and limits.
  const verifyRot = { ...poseMap.rotation };
  const solvedDeltas = [];
  for (const joint of compiled.joints) {
    if (joint.isRoot) continue;
    const targetRot = solved.pose.rotation[joint.name];
    if (!targetRot) continue;
    const baseRot = poseMap.rotation[joint.name] ?? ZERO_VEC3;
    const dx = targetRot[0] - baseRot[0];
    const dy = targetRot[1] - baseRot[1];
    const dz = targetRot[2] - baseRot[2];
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) <= EPS) continue;
    const mf = mask.factor(joint);
    if (mf <= 0) continue;
    TMP_COMMIT.rotation.x = baseRot[0] + dx * mf;
    TMP_COMMIT.rotation.y = baseRot[1] + dy * mf;
    TMP_COMMIT.rotation.z = baseRot[2] + dz * mf;
    TMP_COMMIT.limits = joint.limits;
    commitJoint(TMP_COMMIT);
    verifyRot[joint.name] = [TMP_COMMIT.rotation.x, TMP_COMMIT.rotation.y, TMP_COMMIT.rotation.z];
    solvedDeltas.push([joint, TMP_COMMIT.rotation.x - baseRot[0], TMP_COMMIT.rotation.y - baseRot[1], TMP_COMMIT.rotation.z - baseRot[2], mf]);
  }

  const verifyFrame = poseFrame({ joints: compiled.jointNodes, pose: { mainDelta: poseMap.mainDelta, rotation: verifyRot } });
  const endNode = verifyFrame.nodes[anchor.bone];
  TMP_VEC.fromArray(anchor.at).applyQuaternion(endNode.q).add(endNode.at);
  TMP_TARGET.fromArray(target);
  const residualM = TMP_VEC.distanceTo(TMP_TARGET);

  const footResiduals = [];
  let planted = solved.planted !== false;
  for (const row of baselineFeet) {
    const end = verifyFrame.nodes[row.contact.chain.at(-1)];
    const now = new Vector3().fromArray(row.contact.at).applyQuaternion(end.q).add(end.at);
    const sup = supports?.find((s) => s.id === row.id);
    const ref = sup?.at ? new Vector3().fromArray(sup.at) : row.tip;
    const distanceM = now.distanceTo(ref);
    footResiduals.push(Object.freeze({ id: row.id, distanceM }));
    if (distanceM > maxFootDriftM) planted = false;
  }

  if (!planted) {
    return {
      ok: false,
      reason: 'foot_slip_exceeded',
      anchorId: anchor.id,
      residualM,
      maxResidualM,
      planted: false,
      footResiduals,
    };
  }
  if (residualM > maxResidualM) {
    return {
      ok: false,
      reason: 'residual_exceeded',
      anchorId: anchor.id,
      residualM,
      maxResidualM,
      planted: true,
      footResiduals,
    };
  }

  let reachGain = envelope(phase, u);
  let stageName = phase;
  if (key === 'peck') {
    if (phase === 'enter') {
      if (u < 0.25) {
        reachGain = -0.18 * Math.sin((u / 0.25) * PI);
        stageName = 'windup';
      } else {
        reachGain = Math.pow((u - 0.25) / 0.75, 1.8);
        stageName = 'strike';
      }
    } else if (phase === 'hold') {
      reachGain = 1;
      stageName = 'contact';
    } else {
      reachGain = Math.pow(1 - u, 1.6);
      stageName = 'retract';
    }
  } else if (key === 'sip') {
    stageName = phase === 'hold' ? 'lap' : phase;
  } else if (key === 'root') {
    stageName = phase === 'hold' ? 'scoop' : phase;
  }

  for (const [joint, dx, dy, dz, mf] of solvedDeltas) {
    stageDelta(joint, dx * reachGain, dy * reachGain, dz * reachGain, weight * mf);
  }

  // Add distinct primitive-specific hold detail without disturbing verified
  // `sip` muzzle contact on `head`.
  const jaw = compiled.jaw[0] ?? null;
  if (key === 'sip' && jaw && !compiled.brokenParts.has('jaw') && anchor.bone !== jaw.name) {
    const lapEnv = envelope(phase, u);
    const lap = phase === 'hold' ? 0.5 + 0.5 * Math.sin(TAU * 3 * u + phaseRad) : 0.25 * lapEnv;
    const mf = mask.factor(jaw);
    if (mf > 0) stageDelta(jaw, (0.02 + 0.045 * lap) * lapEnv, 0, 0, weight * mf);
  } else if (key === 'peck' && jaw && !compiled.brokenParts.has('jaw') && anchor.bone !== jaw.name) {
    const tap = phase === 'hold' ? Math.sin(PI * u) : 0;
    const mf = mask.factor(jaw);
    if (mf > 0 && tap > 0) stageDelta(jaw, 0.09 * tap, 0, 0, weight * mf);
  } else if (key === 'root' && phase === 'hold') {
    const sweep = Math.sin(TAU * 2 * u + phaseRad);
    const scoop = -0.06 * sweep * sweep;
    for (const h of compiled.head) {
      const mf = mask.factor(h);
      if (mf > 0) stageDelta(h, scoop, 0.08 * sweep, 0.03 * sweep, weight * mf);
    }
    for (const n of compiled.neck) {
      const mf = mask.factor(n);
      if (mf > 0) stageDelta(n, scoop * 0.5, 0.05 * sweep, 0, weight * mf);
    }
  }

  const usedChains = [];
  if (compiled.head.length > 0) usedChains.push('head');
  if (compiled.neck.length > 0) usedChains.push('neck');
  if (key === 'sip' && jaw) usedChains.push('jaw');
  if (footResiduals.length > 0) usedChains.push('legs');

  return {
    ok: true,
    anchorId: anchor.id,
    residualM,
    maxResidualM,
    planted: true,
    footResiduals,
    stage: stageName,
    extraChains: usedChains,
  };
}

function stageWings(compiled, mask, weight, gain, foldAngles, tremor = 0) {
  let touched = false;
  for (const list of [compiled.wingL, compiled.wingR]) {
    const count = list.length;
    for (let i = 0; i < count; i += 1) {
      const j = list[i];
      const mf = mask.factor(j);
      if (mf <= 0) continue;
      const side = j.side || (list === compiled.wingL ? -1 : 1);
      const spec = foldAngles[Math.min(j.fold, foldAngles.length - 1)];
      const lag = 1 - i * 0.04;
      stageDelta(
        j,
        spec[0] * gain * lag,
        side * spec[1] * gain * lag,
        side * (spec[2] + tremor * (i + 1) * 0.25) * gain * lag,
        weight * mf,
      );
      touched = true;
    }
  }
  return touched;
}

function stageLegsFlex(legs, mask, weight, gain, upperRx, lowerRx, footRx, upperRz = 0) {
  let touched = false;
  for (const leg of legs) {
    if (leg.upper) {
      const mf = mask.factor(leg.upper);
      if (mf > 0) {
        stageDelta(leg.upper, upperRx * gain, 0, leg.side * upperRz * gain, weight * mf);
        touched = true;
      }
    }
    if (leg.lower && leg.lower !== leg.upper) {
      const mf = mask.factor(leg.lower);
      if (mf > 0) {
        stageDelta(leg.lower, lowerRx * gain, 0, 0, weight * mf);
        touched = true;
      }
    }
    if (leg.foot && leg.foot !== leg.lower) {
      const mf = mask.factor(leg.foot);
      if (mf > 0) {
        stageDelta(leg.foot, footRx * gain, 0, 0, weight * mf);
        touched = true;
      }
    }
  }
  return touched;
}

function stageChainPitchYaw(list, mask, weight, rx, ry, rz, distribute = false) {
  const n = list.length;
  if (n === 0) return false;
  const share = distribute ? 1 / n : 1;
  let touched = false;
  for (let i = 0; i < n; i += 1) {
    const j = list[i];
    const mf = mask.factor(j);
    if (mf <= 0) continue;
    stageDelta(j, rx * share, ry * share, rz * share, weight * mf);
    touched = true;
  }
  return touched;
}

function collectActiveStanceLoadedBones(compiled, supports) {
  if (compiled.loadedBones.size === 0 || compiled.rawFit?.preset === 'gel') return compiled.loadedBones;
  if (!Array.isArray(supports)) return compiled.loadedBones;
  const active = new Set();
  for (const c of compiled.footContacts) {
    if (!isPlainRecord(c) || !Array.isArray(c.chain) || c.chain.length === 0) continue;
    const row = supports.find((s) => s.id === c.id);
    if (row && (!row.stance || !(row.weight > 0))) continue;
    const first = compiled.byName.get(c.chain[0]);
    const visited = new Set();
    for (
      let cur = first?.parentId ? compiled.byName.get(first.parentId) : null;
      cur && !cur.isRoot;
      cur = cur.parentId ? compiled.byName.get(cur.parentId) : null
    ) {
      if (visited.has(cur.name)) break;
      visited.add(cur.name);
      active.add(cur.name);
    }
  }
  return active;
}

function clampLoadedAxialToSupport({
  compiled,
  basePose,
  mask,
  supports,
  maxFootDriftM,
  activeLoaded,
  totalRx,
  totalRy,
  totalRz,
}) {
  if (Math.abs(totalRx) + Math.abs(totalRy) + Math.abs(totalRz) <= EPS) return [0, 0, 0];
  if (!compiled.hasPivots || !compiled.footFit || compiled.footContacts.length === 0) {
    return [totalRx, totalRy, 0];
  }
  const poseMap = basePose.toMap();
  let baseFrame;
  try {
    baseFrame = poseFrame({ joints: compiled.jointNodes, pose: poseMap });
  } catch {
    return [0, 0, 0];
  }

  const evalContacts = [];
  const evalSupports = [];
  for (const c of compiled.footContacts) {
    if (!isPlainRecord(c) || !Array.isArray(c.chain) || c.chain.length === 0 || !isFiniteVec3(c.at)) {
      return [0, 0, 0];
    }
    let prev = null;
    for (const boneName of c.chain) {
      const node = baseFrame.nodes[boneName];
      if (!node || (prev && node.parent !== prev)) return [0, 0, 0];
      prev = node;
    }
    const row = Array.isArray(supports) ? supports.find((s) => s.id === c.id) : null;
    if (row && (!row.stance || !(row.weight > 0))) continue;
    if (row && row.status === 'unverified') return [0, 0, 0];
    evalContacts.push(c);
    if (row?.at) {
      evalSupports.push({ id: c.id, stance: true, weight: 1, at: row.at, normal: row.normal ?? UP_VEC3 });
    } else {
      TMP_VEC.fromArray(c.at).applyQuaternion(prev.q).add(prev.at);
      evalSupports.push({
        id: c.id,
        stance: true,
        weight: 1,
        at: [TMP_VEC.x, TMP_VEC.y, TMP_VEC.z],
        normal: UP_VEC3,
      });
    }
  }
  if (evalSupports.length === 0) return [totalRx, totalRy, totalRz];

  const evalFit =
    evalContacts.length === compiled.footFit.contacts.length
      ? compiled.footFit
      : { ...compiled.footFit, contacts: evalContacts };

  let baseSolve;
  try {
    baseSolve = solveGroundPose({
      fit: evalFit,
      pose: poseMap,
      joints: compiled.jointNodes,
      supports: evalSupports,
      allowMain: false,
    });
  } catch {
    return [0, 0, 0];
  }
  if (baseSolve.residuals.length !== evalContacts.length) return [0, 0, 0];

  // Leave headroom below the strict caller foot-drift limit without widening it.
  const marginTol = maxFootDriftM * 0.5;
  const limitById = new Map();
  for (const r of baseSolve.residuals) {
    if (!r || r.status === 'unverified' || !Number.isFinite(r.distanceM) || r.distanceM > maxFootDriftM) {
      return [0, 0, 0];
    }
    limitById.set(r.id, Math.min(maxFootDriftM, Math.max(marginTol, r.distanceM + 1e-6)));
  }

  const share = 1 / activeLoaded.length;
  const trialBaseRot = { ...poseMap.rotation };
  // Include already-staged leg deltas (if any) so separate-ankle IK matches
  // the incoming pose seen by post-clamp ground solving.
  for (let i = 0; i < stageCount; i += 1) {
    const j = compiled.joints[stageLocalIdx[i]];
    if (!j || j.isRoot || activeLoaded.includes(j)) continue;
    const b = poseMap.rotation[j.name] ?? ZERO_VEC3;
    const w = stageW[i];
    TMP_COMMIT.rotation.x = b[0] + stageRx[i];
    TMP_COMMIT.rotation.y = b[1] + stageRy[i];
    TMP_COMMIT.rotation.z = b[2] + stageRz[i];
    TMP_COMMIT.limits = j.limits;
    commitJoint(TMP_COMMIT);
    trialBaseRot[j.name] = [
      b[0] + (TMP_COMMIT.rotation.x - b[0]) * w,
      b[1] + (TMP_COMMIT.rotation.y - b[1]) * w,
      b[2] + (TMP_COMMIT.rotation.z - b[2]) * w,
    ];
  }
  const trialRot = { ...trialBaseRot };
  const trialPose = { mainDelta: poseMap.mainDelta, rotation: trialRot };
  const fits = (dx, dy, dz) => {
    for (let i = 0; i < activeLoaded.length; i += 1) {
      const j = activeLoaded[i];
      const b = poseMap.rotation[j.name] ?? ZERO_VEC3;
      const mf = mask.factor(j);
      TMP_COMMIT.rotation.x = b[0] + dx * share;
      TMP_COMMIT.rotation.y = b[1] + dy * share;
      TMP_COMMIT.rotation.z = b[2] + dz * share;
      TMP_COMMIT.limits = j.limits;
      commitJoint(TMP_COMMIT);
      trialRot[j.name] = [
        b[0] + (TMP_COMMIT.rotation.x - b[0]) * mf,
        b[1] + (TMP_COMMIT.rotation.y - b[1]) * mf,
        b[2] + (TMP_COMMIT.rotation.z - b[2]) * mf,
      ];
    }
    let solved;
    try {
      solved = solveGroundPose({
        fit: evalFit,
        pose: trialPose,
        joints: compiled.jointNodes,
        supports: evalSupports,
        allowMain: false,
      });
    } catch {
      return false;
    }
    if (solved.residuals.length !== evalContacts.length) return false;
    for (const r of solved.residuals) {
      const cap = limitById.get(r.id);
      if (!r || r.status === 'unverified' || !Number.isFinite(r.distanceM) || cap === undefined || r.distanceM > cap) {
        return false;
      }
    }
    return true;
  };

  if (fits(totalRx, totalRy, totalRz)) return [totalRx, totalRy, totalRz];

  const bisectAxis = (curX, curY, curZ, targetX, targetY, targetZ) => {
    if (Math.abs(targetX - curX) + Math.abs(targetY - curY) + Math.abs(targetZ - curZ) <= EPS) return 0;
    if (fits(targetX, targetY, targetZ)) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 12; i += 1) {
      const mid = (lo + hi) * 0.5;
      if (fits(lerp(curX, targetX, mid), lerp(curY, targetY, mid), lerp(curZ, targetZ, mid))) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return lo;
  };

  // Preserve recoil pitch first, then symmetric yaw, then lateral roll within reach.
  const rx = totalRx * bisectAxis(0, 0, 0, totalRx, 0, 0);
  const ry = totalRy * bisectAxis(rx, 0, 0, rx, totalRy, 0);
  const rz = totalRz * bisectAxis(rx, ry, 0, rx, ry, totalRz);
  return [rx, ry, rz];
}

function stageStartleAxial({
  compiled,
  axial,
  hasTorso,
  hasSpine,
  mask,
  basePose,
  supports,
  maxFootDriftM,
  weight,
  totalRx,
  totalRy,
  totalRz,
  mark,
}) {
  if (axial.length === 0) return;
  const axialChainName = hasTorso ? 'torso' : hasSpine ? 'spine' : 'core';
  const loadedSet = collectActiveStanceLoadedBones(compiled, supports);
  if (loadedSet.size === 0 || !axial.some((j) => loadedSet.has(j.name))) {
    mark(axialChainName, stageChainPitchYaw(axial, mask, weight, totalRx, totalRy, totalRz, true));
    return;
  }

  // Shift startle trunk tilt off stance-bearing bones onto unloaded upper axial
  // bones when available so hips stay planted without relaxing foot tolerances.
  const upperAxial = axial.filter((j) => !loadedSet.has(j.name) && mask.factor(j) > 0);
  if (upperAxial.length > 0) {
    mark(axialChainName, stageChainPitchYaw(upperAxial, mask, weight, totalRx, totalRy, totalRz, true));
    return;
  }
  if (hasTorso && hasSpine) {
    const upperSpine = compiled.spine.filter(
      (j) => !loadedSet.has(j.name) && !axial.includes(j) && mask.factor(j) > 0,
    );
    if (upperSpine.length > 0) {
      mark('spine', stageChainPitchYaw(upperSpine, mask, weight, totalRx, totalRy, totalRz, true));
      return;
    }
  }

  // When every available axial bone carries stance feet, clamp its delta to the
  // support envelope with allowMain: false.
  const activeLoaded = axial.filter((j) => loadedSet.has(j.name) && mask.factor(j) > 0);
  if (activeLoaded.length === 0) return;
  const [safeRx, safeRy, safeRz] = clampLoadedAxialToSupport({
    compiled,
    basePose,
    mask,
    supports,
    maxFootDriftM,
    activeLoaded,
    totalRx,
    totalRy,
    totalRz,
  });
  if (Math.abs(safeRx) + Math.abs(safeRy) + Math.abs(safeRz) > EPS) {
    mark(axialChainName, stageChainPitchYaw(activeLoaded, mask, weight, safeRx, safeRy, safeRz, true));
  }
}

function stageProcedural({
  key,
  compiled,
  basePose,
  mask,
  phase,
  u,
  phaseRad,
  weight,
  targetLocal,
  surfaceCheck,
  supports,
  occupiedHands,
  landing,
  maxResidualM,
  maxFootDriftM,
  explicitMaxResidual,
}) {
  const env = envelope(phase, u);
  const broken = compiled.brokenParts;
  const hasHead = compiled.head.length > 0 && !broken.has('head');
  const hasNeck = compiled.neck.length > 0 && !broken.has('neck');
  const hasJaw = compiled.jaw.length > 0 && !broken.has('jaw');
  const hasEars = compiled.ears.length > 0 && !broken.has('ears');
  const hasTorso = compiled.torso.length > 0;
  const hasSpine = compiled.spine.length > 0;
  const hasTail = compiled.tail.length > 0 && !broken.has('tail');
  const hasCore = compiled.core.length > 0;
  const hasShell = compiled.shell.length > 0 && !broken.has('shell');
  const hasWings = compiled.wingL.length > 0 && compiled.wingR.length > 0 && !compiled.wingsOverlap && !broken.has('wings');
  const hasLegs = compiled.legs.length > 0 && !broken.has('legs');
  const hasArmL = compiled.armL.length > 0 && !compiled.armsOverlap && !broken.has('arm_L');
  const hasArmR = compiled.armR.length > 0 && !compiled.armsOverlap && !broken.has('arm_R');
  const hasAppendages = compiled.appendages.length > 0;
  const axial = hasTorso ? compiled.torso : hasSpine ? compiled.spine : compiled.core;
  const headNeck = hasNeck ? [...compiled.neck, ...(hasHead ? compiled.head : [])] : hasHead ? compiled.head : [];
  const usedChains = new Set();
  let stageName = phase;
  let diagnostics = null;
  let residualM = null;
  let anchorId = null;

  const mark = (name, ok) => {
    if (ok) usedChains.add(name);
  };

  if (key === 'chew') {
    if (!hasJaw) return { ok: false, reason: 'missing_chain' };
    const beat = 0.5 + 0.5 * Math.sin(TAU * 4 * u + phaseRad);
    const chomp = (0.03 + 0.14 * Math.pow(beat, 1.4)) * env;
    mark('jaw', stageChainPitchYaw(compiled.jaw, mask, weight, chomp, 0, 0));
    if (hasHead) mark('head', stageChainPitchYaw(compiled.head, mask, weight, -0.028 * beat * env, 0, 0));
    if (hasNeck) mark('neck', stageChainPitchYaw(compiled.neck, mask, weight, 0.015 * env, 0, 0, true));
  } else if (key === 'ruminate') {
    if (!hasJaw) return { ok: false, reason: 'missing_chain' };
    // Intermittent burst-pause cycle with lateral grinding distinct from chew/sip.
    const cycleU = phase === 'hold' ? u : phase === 'enter' ? 0.08 * u : 0.92 + 0.08 * u;
    const burst = smooth((cycleU - 0.08) / 0.1) * (1 - smooth((cycleU - 0.56) / 0.1));
    const swallow = Math.exp(-Math.pow((cycleU - 0.78) / 0.075, 2));
    stageName = phase === 'hold' ? (burst > 0.15 ? 'grind' : swallow > 0.25 ? 'swallow' : 'pause') : phase;
    const lateral = 0.11 * burst * Math.sin(TAU * 3 * cycleU + phaseRad) * env;
    const open = 0.08 * burst * (0.5 - 0.5 * Math.cos(TAU * 6 * cycleU + phaseRad)) * env;
    const jawJoint = compiled.jaw[0];
    const lateralLocked = jawJoint.limits.ry[0] === 0 && jawJoint.limits.ry[1] === 0;
    if (lateralLocked) diagnostics = { lateralJawClamped: true };
    mark('jaw', stageChainPitchYaw(compiled.jaw, mask, weight, open, lateral, 0));
    if (hasHead) {
      const counterYaw = 0.038 * burst * Math.cos(TAU * 3 * cycleU + phaseRad) * env;
      const counterRoll = 0.03 * burst * Math.sin(TAU * 3 * cycleU + phaseRad) * env;
      mark('head', stageChainPitchYaw(compiled.head, mask, weight, 0.045 * swallow * env, counterYaw, counterRoll));
    }
    if (hasNeck) {
      mark('neck', stageChainPitchYaw(compiled.neck, mask, weight, 0.075 * swallow * env, 0, 0, true));
    }
  } else if (key === 'wake') {
    const yawn = phase === 'hold' ? Math.sin(PI * u) : 0;
    mark(hasTorso ? 'torso' : hasSpine ? 'spine' : 'core', stageChainPitchYaw(axial, mask, weight, -0.18 * env, 0, 0, true));
    mark('head', stageChainPitchYaw(headNeck, mask, weight, -0.22 * env, 0.06 * Math.sin(PI * u) * env, 0, true));
    if (hasJaw && yawn > 0) mark('jaw', stageChainPitchYaw(compiled.jaw, mask, weight, 0.42 * yawn * env, 0, 0));
    if (hasArmL) mark('arm_L', stageChainPitchYaw(compiled.armL, mask, weight, -0.45 * env, 0, -0.28 * env, true));
    if (hasArmR) mark('arm_R', stageChainPitchYaw(compiled.armR, mask, weight, -0.45 * env, 0, 0.28 * env, true));
    if (hasWings) {
      mark('wings', stageWings(compiled, mask, weight, env * 0.45, [[0.1, -0.1, 0.35], [0, 0, 0.25], [0, 0, 0.55], [0, 0, 0.15]]));
    }
    if (hasLegs) mark('legs', stageLegsFlex(compiled.legs, mask, weight, env, -0.18, 0.22, -0.04));
  } else if (key === 'settle') {
    mark(hasTorso ? 'torso' : hasSpine ? 'spine' : 'core', stageChainPitchYaw(axial, mask, weight, 0.14 * env, 0, 0, true));
    if (hasLegs) {
      const f = compiled.frontLegs.length > 0 ? compiled.frontLegs : [];
      const h = compiled.hindLegs.length > 0 ? compiled.hindLegs : compiled.legs;
      if (f.length > 0) mark('legs', stageLegsFlex(f, mask, weight, env, -0.48, 0.82, -0.34, 0.06));
      mark('legs', stageLegsFlex(h, mask, weight, env, -0.58, 0.96, -0.38, 0.06));
    }
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, 0.14 * env, 0, 0, true));
    if (hasWings) {
      mark('wings', stageWings(compiled, mask, weight, env, [[0, 0.28, -0.28], [0, 0, -0.2], [0, 0, -0.4], [0, 0, -0.15]]));
    }
    if (hasTail) mark('tail', stageChainPitchYaw(compiled.tail, mask, weight, 0.05 * env, 0.26 * env, 0, true));
    if (hasCore && axial !== compiled.core) {
      mark('core', stageChainPitchYaw(compiled.core, mask, weight, 0.08 * env, 0, 0.04 * env));
    }
  } else if (key === 'bask') {
    const wave = Math.sin(TAU * u + phaseRad);
    mark(hasTorso ? 'torso' : hasSpine ? 'spine' : 'core', stageChainPitchYaw(axial, mask, weight, -0.1 * env, 0, (0.16 + 0.04 * wave) * env, true));
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, -0.18 * env, 0.14 * env, 0.08 * env, true));
    if (hasWings) {
      mark('wings', stageWings(compiled, mask, weight, env * 0.6, [[0.06, -0.16, 0.48], [0, -0.06, 0.35], [0, 0, 0.72], [0, 0, 0.18]], 0.04 * wave));
    }
    if (hasArmL) mark('arm_L', stageChainPitchYaw(compiled.armL, mask, weight, 0.08 * env, 0, -0.32 * env, true));
    if (hasArmR) mark('arm_R', stageChainPitchYaw(compiled.armR, mask, weight, 0.08 * env, 0, 0.32 * env, true));
    if (hasTail) mark('tail', stageChainPitchYaw(compiled.tail, mask, weight, -0.04 * env, 0.18 * wave * env, 0, true));
  } else if (key === 'groom') {
    const side = hasArmL && !occupiedHands.has('arm_L') ? -1 : hasArmR && !occupiedHands.has('arm_R') ? 1 : hasWings ? -1 : -1;
    const stroke = Math.sin(TAU * 3 * u + phaseRad);
    const nibble = 0.5 + 0.5 * Math.sin(TAU * 6 * u + phaseRad);
    if (headNeck.length > 0) {
      mark('head', stageChainPitchYaw(headNeck, mask, weight, (0.34 + 0.09 * stroke) * env, side * -0.46 * env, side * 0.12 * env, true));
    }
    if (hasJaw) mark('jaw', stageChainPitchYaw(compiled.jaw, mask, weight, 0.08 * nibble * env, 0, 0));
    if (hasArmL && side < 0) {
      mark('arm_L', stageChainPitchYaw(compiled.armL, mask, weight, (-0.52 + 0.12 * stroke) * env, 0.25 * env, 0.2 * env, true));
    } else if (hasArmR && side > 0) {
      mark('arm_R', stageChainPitchYaw(compiled.armR, mask, weight, (-0.52 + 0.12 * stroke) * env, -0.25 * env, -0.2 * env, true));
    } else if (hasWings) {
      mark('wings', stageWings(compiled, mask, weight, env * 0.4, [[0.12, -0.1, 0.32], [0, 0, 0.22], [0, 0, 0.45], [0, 0, 0.1]], 0.08 * stroke));
    } else if (hasLegs) {
      const groomLeg = compiled.frontLegs[0] ?? compiled.legs[0];
      mark('legs', stageLegsFlex([groomLeg], mask, weight, env, -0.68 + 0.15 * stroke, 0.55, 0.2));
    }
  } else if (key === 'scratch') {
    const pt = targetLocal ?? (surfaceCheck.kind === 'valid' ? surfaceCheck.surface.at : null);
    if (!isFiniteVec3(pt)) return { ok: false, reason: 'missing_target' };
    const backAnchor = findAnchorObject(compiled.anchorObjects, ['back'], null);
    if (backAnchor) anchorId = backAnchor.id;
    const maxDist =
      explicitMaxResidual
        ? maxResidualM
        : compiled.tolerances?.scratchRangeM ?? (backAnchor ? 0.65 : 1.5);
    if (compiled.hasPivots) {
      const ref = backAnchor?.at ?? compiled.torso[0]?.pivot ?? compiled.mainJoint?.pivot ?? ZERO_VEC3;
      const dist = Math.hypot(pt[0] - ref[0], pt[1] - ref[1], pt[2] - ref[2]);
      residualM = dist;
      if (dist > maxDist) return { ok: false, reason: 'residual_exceeded', residualM: dist, maxResidualM: maxDist, anchorId };
    }
    const rub = Math.sin(TAU * 3 * u + phaseRad);
    if (hasTorso || hasSpine) {
      mark(hasTorso ? 'torso' : 'spine', stageChainPitchYaw(axial, mask, weight, 0.12 * env, 0.14 * rub * env, 0.18 * rub * env, true));
    } else if (hasArmR || hasArmL) {
      const arm = hasArmR ? compiled.armR : compiled.armL;
      mark(hasArmR ? 'arm_R' : 'arm_L', stageChainPitchYaw(arm, mask, weight, (-0.4 + 0.25 * rub) * env, 0, 0.2 * rub * env, true));
    } else if (hasLegs) {
      mark('legs', stageLegsFlex([compiled.legs[0]], mask, weight, env, -0.5 + 0.22 * rub, 0.45, 0.1));
    }
    if (hasHead) mark('head', stageChainPitchYaw(compiled.head, mask, weight, -0.1 * env, -0.1 * rub * env, 0));
  } else if (key === 'startle') {
    const spike = phase === 'enter' ? 1 - Math.pow(1 - u, 3) : phase === 'hold' ? 1 : 1 - smooth(u);
    const quiver = phase === 'hold' ? 0.025 * Math.sin(TAU * 1.5 * u + phaseRad) * (1 - 0.5 * u) : 0;
    const yaw = targetYaw(targetLocal);
    if (hasLegs) mark('legs', stageLegsFlex(compiled.legs, mask, weight, spike, -0.38, 0.62, -0.24, 0.1));
    stageStartleAxial({
      compiled,
      axial,
      hasTorso,
      hasSpine,
      mask,
      basePose,
      supports,
      maxFootDriftM,
      weight,
      totalRx: (-0.26 + quiver) * spike,
      totalRy: yaw * 0.25 * spike,
      totalRz: 0.14 * spike,
      mark,
    });
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, -0.32 * spike, yaw * 0.65 * spike, 0, true));
    if (hasEars) {
      for (const ear of compiled.ears) {
        const mf = mask.factor(ear);
        if (mf > 0) stageDelta(ear, -0.38 * spike, 0, ear.side * 0.22 * spike, weight * mf);
      }
      usedChains.add('ears');
    }
    if (hasWings) {
      mark('wings', stageWings(compiled, mask, weight, spike * 0.75, [[0.15, -0.18, 0.58], [0, 0, 0.42], [0, 0, 0.85], [0, 0, 0.2]]));
    }
    if (hasTail) mark('tail', stageChainPitchYaw(compiled.tail, mask, weight, 0.35 * spike, 0, 0, true));
    if (hasCore) mark('core', stageChainPitchYaw(compiled.core, mask, weight, -0.18 * spike, 0, (0.24 + quiver) * spike));
  } else if (key === 'relax') {
    const sigh = phase === 'hold' ? 1 + 0.08 * Math.sin(TAU * u + phaseRad) : env;
    mark(hasTorso ? 'torso' : hasSpine ? 'spine' : 'core', stageChainPitchYaw(axial, mask, weight, 0.08 * sigh, 0, 0, true));
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, 0.1 * sigh, 0, 0, true));
    if (hasEars) {
      for (const ear of compiled.ears) {
        const mf = mask.factor(ear);
        if (mf > 0) stageDelta(ear, 0.08 * env, 0, ear.side * -0.18 * env, weight * mf);
      }
      usedChains.add('ears');
    }
    if (hasArmL) mark('arm_L', stageChainPitchYaw(compiled.armL, mask, weight, 0.06 * env, 0, 0.05 * env, true));
    if (hasArmR) mark('arm_R', stageChainPitchYaw(compiled.armR, mask, weight, 0.06 * env, 0, -0.05 * env, true));
    if (hasTail) mark('tail', stageChainPitchYaw(compiled.tail, mask, weight, 0.04 * env, 0.08 * Math.sin(TAU * u + phaseRad) * env, 0, true));
  } else if (key === 'brace') {
    const yaw = targetYaw(targetLocal);
    const tense = phase === 'hold' ? 1 + 0.03 * Math.sin(TAU * 4 * u + phaseRad) : env;
    mark(hasTorso ? 'torso' : hasSpine ? 'spine' : 'core', stageChainPitchYaw(axial, mask, weight, 0.16 * tense, yaw * 0.25 * env, 0, true));
    if (hasLegs) {
      if (compiled.frontLegs.length > 0) mark('legs', stageLegsFlex(compiled.frontLegs, mask, weight, env, -0.34, 0.52, -0.18, 0.14));
      if (compiled.hindLegs.length > 0) mark('legs', stageLegsFlex(compiled.hindLegs, mask, weight, env, 0.26, 0.44, -0.22, 0.14));
      if (compiled.frontLegs.length === 0 && compiled.hindLegs.length === 0) {
        mark('legs', stageLegsFlex(compiled.legs, mask, weight, env, -0.3, 0.48, -0.18, 0.14));
      }
    }
    if (hasArmL) mark('arm_L', stageChainPitchYaw(compiled.armL, mask, weight, -0.58 * env, 0.32 * env, 0.22 * env, true));
    if (hasArmR) mark('arm_R', stageChainPitchYaw(compiled.armR, mask, weight, -0.58 * env, -0.32 * env, -0.22 * env, true));
    if (hasAppendages) {
      for (const app of compiled.appendages) {
        const mf = mask.factor(app);
        if (mf > 0) stageDelta(app, -0.35 * env, (app.side || 1) * -0.25 * env, 0, weight * mf);
      }
      usedChains.add('appendages');
    }
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, 0.18 * env, yaw * 0.45 * env, 0, true));
    if (hasWings) {
      mark('wings', stageWings(compiled, mask, weight, env * 0.55, [[0.18, 0.12, 0.42], [0, 0, 0.28], [0, 0, 0.35], [0, 0, 0.1]]));
    }
    if (hasCore) mark('core', stageChainPitchYaw(compiled.core, mask, weight, 0.2 * tense, yaw * 0.2 * env, 0.05 * Math.sin(TAU * 4 * u + phaseRad) * env));
  } else if (key === 'huddle') {
    const yaw = targetYaw(targetLocal);
    const leanSign = yaw === 0 ? 1 : Math.sign(yaw);
    const sway = Math.sin(TAU * u + phaseRad);
    mark(hasTorso ? 'torso' : hasSpine ? 'spine' : 'core', stageChainPitchYaw(axial, mask, weight, 0.2 * env, yaw * 0.3 * env, (0.14 * leanSign + 0.03 * sway) * env, true));
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, 0.26 * env, yaw * 0.35 * env, 0, true));
    if (hasLegs) mark('legs', stageLegsFlex(compiled.legs, mask, weight, env, -0.44, 0.72, -0.28, -0.05));
    if (hasWings) {
      mark('wings', stageWings(compiled, mask, weight, env, [[0, 0.34, -0.32], [0, 0, -0.24], [0, 0, -0.45], [0, 0, -0.15]]));
    }
  } else if (key === 'pull') {
    if (!hasLegs) return { ok: false, reason: 'missing_chain' };
    const heave = Math.sin(TAU * 2 * u + phaseRad);
    mark(hasTorso ? 'torso' : 'spine', stageChainPitchYaw(axial, mask, weight, (0.22 + 0.04 * heave) * env, 0.04 * heave * env, 0, true));
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, 0.24 * env, 0, 0, true));
    for (let i = 0; i < compiled.legs.length; i += 1) {
      const leg = compiled.legs[i];
      const alt = Math.sin(TAU * 2 * u + phaseRad + (leg.side < 0 ? 0 : PI) + (leg.hind ? 0.5 : 0));
      const drive = leg.hind ? 0.34 + 0.16 * alt : -0.26 + 0.14 * alt;
      stageLegsFlex([leg], mask, weight, env, drive, leg.hind ? 0.38 : 0.42, -0.12);
    }
    usedChains.add('legs');
  } else if (key === 'unload') {
    const yaw = targetYaw(targetLocal);
    const tipSide = yaw < 0 ? -1 : 1;
    const rebound = phase === 'exit' ? -0.06 * Math.sin(PI * u) : 0;
    mark(hasTorso ? 'torso' : 'spine', stageChainPitchYaw(axial, mask, weight, (0.14 * env + rebound), 0, 0.26 * tipSide * env, true));
    if (hasLegs) mark('legs', stageLegsFlex(compiled.legs, mask, weight, env * 0.5, -0.24, 0.42, -0.18));
    if (hasArmL) mark('arm_L', stageChainPitchYaw(compiled.armL, mask, weight, 0.38 * env, 0, -0.22 * env, true));
    if (hasArmR) mark('arm_R', stageChainPitchYaw(compiled.armR, mask, weight, 0.38 * env, 0, 0.22 * env, true));
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, -0.08 * env, tipSide * 0.2 * env, 0, true));
  } else if (key === 'refuse') {
    const shake = phase === 'hold' ? Math.sin(TAU * 3 * u + phaseRad) : 0;
    mark(hasTorso ? 'torso' : 'head', stageChainPitchYaw(axial, mask, weight, -0.18 * env, 0, 0, true));
    if (hasLegs) {
      const f = compiled.frontLegs.length > 0 ? compiled.frontLegs : compiled.legs;
      mark('legs', stageLegsFlex(f, mask, weight, env, -0.46, 0.08, 0.28, 0.08));
      if (compiled.hindLegs.length > 0 && compiled.hindLegs !== f) {
        mark('legs', stageLegsFlex(compiled.hindLegs, mask, weight, env, -0.28, 0.46, -0.18, 0.08));
      }
    }
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, -0.22 * env, 0.34 * shake * env, 0, true));
    if (hasEars) {
      for (const ear of compiled.ears) {
        const mf = mask.factor(ear);
        if (mf > 0) stageDelta(ear, -0.35 * env, 0, ear.side * -0.16 * env, weight * mf);
      }
      usedChains.add('ears');
    }
  } else if (key === 'nest') {
    const wiggle = phase === 'enter' ? 0.14 * Math.sin(TAU * 2 * u) * (1 - u) : 0.04 * Math.sin(TAU * u + phaseRad);
    mark(hasTorso ? 'torso' : 'spine', stageChainPitchYaw(axial, mask, weight, 0.12 * env, 0, wiggle * env, true));
    if (hasLegs) mark('legs', stageLegsFlex(compiled.legs, mask, weight, env, -0.78, 1.24, -0.46, 0.05));
    if (hasWings) {
      mark('wings', stageWings(compiled, mask, weight, env * 0.35, [[0.08, 0.1, 0.26], [0, 0, 0.18], [0, 0, -0.15], [0, 0, -0.1]]));
    }
    if (headNeck.length > 0) {
      mark('head', stageChainPitchYaw(headNeck, mask, weight, 0.18 * env, 0.12 * Math.sin(TAU * u + phaseRad) * env, 0, true));
    }
  } else if (key === 'hop') {
    if (!hasLegs) return { ok: false, reason: 'missing_chain' };
    const hind = compiled.hindLegs.length > 0 ? compiled.hindLegs : compiled.legs;
    const front = compiled.frontLegs.filter((l) => !hind.includes(l));
    const landingVec = isFiniteVec3(landing) ? landing : isFiniteVec3(landing?.at) ? landing.at : targetLocal;
    const yaw = targetYaw(landingVec);

    let hUpper = 0;
    let hLower = 0;
    let hFoot = 0;
    let fUpper = 0;
    let fLower = 0;
    let torsoRx = 0;
    let headRx = 0;

    if (phase === 'enter') {
      const s = smooth(u);
      stageName = 'compress';
      hUpper = -0.95 * s;
      hLower = 1.35 * s;
      hFoot = -0.4 * s;
      fUpper = -0.42 * s;
      fLower = 0.65 * s;
      torsoRx = 0.22 * s;
      headRx = -0.14 * s;
    } else if (phase === 'hold') {
      if (u <= 0.45) {
        const s = smooth(u / 0.45);
        stageName = 'push';
        hUpper = lerp(-0.95, 0.92, s);
        hLower = lerp(1.35, -0.15, s);
        hFoot = lerp(-0.4, 0.55, s);
        fUpper = lerp(-0.42, 0.45, s);
        fLower = lerp(0.65, 0.1, s);
        torsoRx = lerp(0.22, -0.28, s);
        headRx = lerp(-0.14, 0.08, s);
      } else {
        const s = smooth((u - 0.45) / 0.55);
        stageName = 'tuck';
        hUpper = lerp(0.92, -0.58, s);
        hLower = lerp(-0.15, 0.92, s);
        hFoot = lerp(0.55, -0.18, s);
        fUpper = lerp(0.45, -0.52, s);
        fLower = lerp(0.1, 0.35, s);
        torsoRx = lerp(-0.28, 0.1, s);
        headRx = lerp(0.08, -0.06, s);
      }
    } else {
      const s = 1 - smooth(u);
      const absorb = Math.sin(PI * u) * 0.35;
      stageName = 'recover';
      hUpper = -0.58 * s - 0.35 * absorb;
      hLower = 0.92 * s + 0.55 * absorb;
      hFoot = -0.18 * s - 0.18 * absorb;
      fUpper = -0.52 * s - 0.18 * absorb;
      fLower = 0.35 * s + 0.28 * absorb;
      torsoRx = 0.1 * s + 0.08 * absorb;
      headRx = -0.06 * s;
    }

    mark('legs', stageLegsFlex(hind, mask, weight, 1, hUpper, hLower, hFoot, 0.08 * Math.abs(hUpper)));
    if (front.length > 0) mark('legs', stageLegsFlex(front, mask, weight, 1, fUpper, fLower, 0));
    if (hasTorso || hasSpine) mark(hasTorso ? 'torso' : 'spine', stageChainPitchYaw(axial, mask, weight, torsoRx, yaw * 0.35 * env, 0, true));
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, headRx, yaw * 0.5 * env, 0, true));
  } else if (key === 'dig') {
    const t = TAU * 3 * u + phaseRad;
    mark(hasTorso ? 'torso' : 'spine', stageChainPitchYaw(axial, mask, weight, (0.24 + 0.05 * Math.sin(t * 2)) * env, 0.08 * Math.sin(t) * env, 0, true));
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, 0.22 * env, 0, 0, true));
    if (hasArmL && hasArmR) {
      mark('arm_L', stageChainPitchYaw(compiled.armL, mask, weight, (-0.52 + 0.48 * Math.sin(t)) * env, 0, -0.12 * env, true));
      mark('arm_R', stageChainPitchYaw(compiled.armR, mask, weight, (-0.52 + 0.48 * Math.sin(t + PI)) * env, 0, 0.12 * env, true));
    } else if (hasAppendages) {
      for (let i = 0; i < compiled.appendages.length; i += 1) {
        const app = compiled.appendages[i];
        const mf = mask.factor(app);
        if (mf > 0) stageDelta(app, (-0.38 + 0.36 * Math.sin(t + i * PI)) * env, 0, 0, weight * mf);
      }
      usedChains.add('appendages');
    } else if (hasLegs) {
      const scratchers = compiled.frontLegs.length > 0 ? compiled.frontLegs : compiled.legs.slice(0, 2);
      for (let i = 0; i < scratchers.length; i += 1) {
        const leg = scratchers[i];
        const ph = t + (leg.side < 0 ? 0 : PI);
        stageLegsFlex([leg], mask, weight, env, -0.45 + 0.42 * Math.sin(ph), 0.55 - 0.3 * Math.cos(ph), 0.15);
      }
      usedChains.add('legs');
    }
  } else if (key === 'shed') {
    if (!hasShell) return { ok: false, reason: 'missing_chain' };
    const pulse = phase === 'hold' ? Math.pow(0.5 + 0.5 * Math.sin(TAU * 2 * u + phaseRad), 1.5) : env;
    const shimmy = Math.sin(TAU * 4 * u + phaseRad) * env;
    mark('shell', stageChainPitchYaw(compiled.shell, mask, weight, 0.14 * pulse * env, 0.08 * shimmy, 0.12 * shimmy));
    if (hasTorso || hasSpine) {
      const nonShellAxial = axial.filter((j) => !compiled.shell.includes(j));
      if (nonShellAxial.length > 0) {
        mark(hasTorso ? 'torso' : 'spine', stageChainPitchYaw(nonShellAxial, mask, weight, -0.14 * pulse * env, 0, -0.09 * shimmy, true));
      }
    }
    if (hasLegs) mark('legs', stageLegsFlex(compiled.legs, mask, weight, env, -0.22, 0.35, -0.13, 0.18));
  } else if (key === 'weave') {
    const yaw = targetYaw(targetLocal);
    const waveBase = TAU * 2 * u + phaseRad;
    if (hasLegs) {
      for (let i = 0; i < compiled.legs.length; i += 1) {
        const leg = compiled.legs[i];
        const ph = waveBase - (leg.order - 1) * 0.85 + (leg.side < 0 ? 0 : 0.42);
        const probe = Math.sin(ph);
        const lift = Math.max(0, Math.cos(ph));
        stageLegsFlex([leg], mask, weight, env, -0.28 * lift + 0.18 * probe, 0.35 + 0.28 * probe, 0, 0.22 * lift);
      }
      usedChains.add('legs');
    } else if (hasAppendages) {
      for (let i = 0; i < compiled.appendages.length; i += 1) {
        const app = compiled.appendages[i];
        const ph = waveBase - i * 0.85;
        const mf = mask.factor(app);
        if (mf > 0) stageDelta(app, 0.32 * Math.sin(ph) * env, 0.24 * Math.cos(ph) * env, 0, weight * mf);
      }
      usedChains.add('appendages');
    } else {
      return { ok: false, reason: 'missing_chain' };
    }
    if (hasTorso || hasSpine) {
      mark(hasTorso ? 'torso' : 'spine', stageChainPitchYaw(axial, mask, weight, 0.08 * env, (yaw * 0.25 + 0.14 * Math.sin(TAU * u + phaseRad)) * env, 0.08 * Math.sin(TAU * 2 * u + phaseRad) * env, true));
    }
  } else if (key === 'hang') {
    if (!hasLegs) return { ok: false, reason: 'missing_chain' };
    const sway = Math.sin(TAU * u + phaseRad);
    mark('legs', stageLegsFlex(compiled.legs, mask, weight, env, 0.55, 0.72, 0.82, 0.04));
    if (hasTorso || hasSpine) {
      mark(hasTorso ? 'torso' : 'spine', stageChainPitchYaw(axial, mask, weight, 0.25 * env, 0, 0.07 * sway * env, true));
    }
    if (hasWings) {
      mark('wings', stageWings(compiled, mask, weight, env, [[0, 0.52, -0.45], [0, 0, -0.35], [0, 0, -1.05], [0, 0, -0.38]]));
    }
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, 0.18 * env, 0, 0, true));
  } else if (key === 'fan') {
    if (compiled.wingsOverlap) return { ok: false, reason: 'duplicate_bilateral_bone' };
    if (!hasWings) return { ok: false, reason: 'missing_chain' };
    const tremor = phase === 'hold' ? 0.05 * Math.sin(TAU * 6 * u + phaseRad) : 0;
    mark('wings', stageWings(compiled, mask, weight, env, [[0.18, -0.28, 0.72], [0, -0.14, 0.52], [0, 0, 1.45], [0, 0, 0.28]], tremor));
    if (hasTorso) mark('torso', stageChainPitchYaw(compiled.torso, mask, weight, -0.14 * env, 0, 0, true));
    if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, -0.12 * env, 0, 0, true));
    if (hasTail) mark('tail', stageChainPitchYaw(compiled.tail, mask, weight, -0.18 * env, 0, 0, true));
  } else if (key === 'preen') {
    if (compiled.wingsOverlap) return { ok: false, reason: 'duplicate_bilateral_bone' };
    if (!hasWings) return { ok: false, reason: 'missing_chain' };
    const liftEnv = phase === 'enter' ? smooth(u) : phase === 'exit' ? 1 - smooth(u) : 1;
    const reachEnv = phase === 'enter' ? smooth(Math.max(0, (u - 0.2) / 0.8)) : phase === 'exit' ? 1 - smooth(Math.min(1, u / 0.85)) : 1;
    const tremor = phase === 'hold' ? Math.sin(TAU * 4 * u + phaseRad) : 0;
    const liftSpecs = [
      [0.12, -0.22, 0.46],
      [0, 0, 0.34],
      [0, 0, 0.40],
      [0, 0, 0.18],
    ];
    let wingTouched = false;
    for (let i = 0; i < compiled.wingL.length; i += 1) {
      const j = compiled.wingL[i];
      const mf = mask.factor(j);
      if (mf <= 0) continue;
      const side = j.side || -1;
      const spec = liftSpecs[Math.min(j.fold, liftSpecs.length - 1)];
      stageDelta(
        j,
        spec[0] * liftEnv,
        side * spec[1] * liftEnv,
        side * (spec[2] * liftEnv + 0.08 * tremor * reachEnv),
        weight * mf,
      );
      wingTouched = true;
    }
    if (compiled.wingR.length > 0) {
      const j = compiled.wingR[0];
      const mf = mask.factor(j);
      if (mf > 0) {
        stageDelta(j, 0, 0, (j.side || 1) * 0.03 * liftEnv, weight * mf);
        wingTouched = true;
      }
    }
    mark('wings', wingTouched);
    if (headNeck.length > 0) {
      mark('head', stageChainPitchYaw(headNeck, mask, weight, 0.44 * reachEnv, -0.78 * reachEnv, 0.26 * reachEnv, true));
    }
    if (hasJaw) {
      const peck = (0.12 + 0.16 * Math.abs(Math.sin(TAU * 4 * u + phaseRad))) * reachEnv;
      for (const j of compiled.jaw) {
        const mf = mask.factor(j);
        if (mf > 0) stageDelta(j, peck, 0, 0, weight * mf);
      }
      usedChains.add('jaw');
    }
    stageName = phase === 'enter' ? 'wing_lift' : phase === 'exit' ? 'fold_return' : 'preen_peck';
  } else if (key === 'coil') {
    const chain = hasSpine && hasTail ? [...compiled.spine, ...compiled.tail] : hasSpine ? compiled.spine : compiled.tail;
    if (chain.length === 0) return { ok: false, reason: 'missing_chain' };
    const startIdx = compiled.fixedRoot && chain.length > 1 && chain[0] === compiled.mainJoint ? 1 : 0;
    for (let i = startIdx; i < chain.length; i += 1) {
      const j = chain[i];
      const mf = mask.factor(j);
      if (mf <= 0) continue;
      const depth = i - startIdx;
      const ripple = 0.04 * Math.sin(TAU * u + phaseRad - depth * 0.45);
      stageDelta(j, 0.06 * env, (0.22 + 0.04 * depth + ripple) * env, 0.03 * env, weight * mf);
    }
    if (hasSpine) usedChains.add('spine');
    if (hasTail) usedChains.add('tail');
    if (hasHead) mark('head', stageChainPitchYaw(compiled.head, mask, weight, 0.08 * env, -0.16 * env, 0));
  } else if (key === 'drift') {
    if (!hasCore) return { ok: false, reason: 'missing_chain' };
    const t = TAU * u + phaseRad;
    const rx = 0.14 * Math.sin(t) * env;
    const ry = 0.12 * Math.sin(t + 0.7) * env;
    const rz = 0.18 * Math.cos(t) * env;
    mark('core', stageChainPitchYaw(compiled.core, mask, weight, rx, ry, rz));
    if (hasTail) {
      for (let i = 0; i < compiled.tail.length; i += 1) {
        const j = compiled.tail[i];
        const mf = mask.factor(j);
        if (mf > 0) stageDelta(j, 0, 0.12 * Math.sin(t - (i + 1) * 0.6) * env, 0.06 * Math.cos(t - (i + 1) * 0.6) * env, weight * mf);
      }
      usedChains.add('tail');
    }
    if (hasAppendages) {
      for (let i = 0; i < compiled.appendages.length; i += 1) {
        const j = compiled.appendages[i];
        const mf = mask.factor(j);
        if (mf > 0) stageDelta(j, 0.08 * Math.sin(t - i * 0.5) * env, 0, 0.08 * Math.cos(t - i * 0.5) * env, weight * mf);
      }
      usedChains.add('appendages');
    }
  } else if (key === 'turn') {
    const yaw = targetLocal ? targetYaw(targetLocal) : 0.65;
    const dir = yaw === 0 ? 1 : Math.sign(yaw);
    const mag = clamp(Math.abs(yaw), 0.25, 1.2);
    if (hasSpine || hasTail) {
      // Caudal S-curve turn (aquatic/serpentine rigs use spine + tail, not legs).
      const whip = phase === 'enter' ? -0.45 * Math.sin(PI * u) : phase === 'hold' ? Math.sin(PI * u) : 0.4 * (1 - smooth(u));
      const chain = [...(hasSpine ? compiled.spine : []), ...(hasTail ? compiled.tail : [])];
      for (let i = 0; i < chain.length; i += 1) {
        const j = chain[i];
        const mf = mask.factor(j);
        if (mf <= 0) continue;
        const frac = (i + 1) / chain.length;
        stageDelta(j, 0, -dir * mag * (0.16 + 0.34 * frac) * (env * 0.55 + whip * 0.45), dir * 0.06 * frac * env, weight * mf);
      }
      if (hasSpine) usedChains.add('spine');
      if (hasTail) usedChains.add('tail');
      if (hasHead) mark('head', stageChainPitchYaw(compiled.head, mask, weight, 0, dir * mag * 0.38 * env, 0));
    } else if (hasWings) {
      // Aerial bank turn.
      mark(hasTorso ? 'torso' : 'head', stageChainPitchYaw(axial, mask, weight, 0, dir * mag * 0.28 * env, -dir * mag * 0.3 * env, true));
      mark('wings', stageWings(compiled, mask, weight, env * 0.5, [[0, 0, 0.25 * dir], [0, 0, 0.15 * dir], [0, 0, 0.2 * dir], [0, 0, 0.1 * dir]]));
      if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, 0, dir * mag * 0.42 * env, 0, true));
    } else if (hasCore) {
      mark('core', stageChainPitchYaw(compiled.core, mask, weight, 0, dir * mag * 0.48 * env, -dir * mag * 0.16 * env));
      if (hasHead) mark('head', stageChainPitchYaw(compiled.head, mask, weight, 0, dir * mag * 0.35 * env, 0));
    } else {
      if (headNeck.length > 0) mark('head', stageChainPitchYaw(headNeck, mask, weight, 0, dir * mag * 0.52 * env, 0, true));
      if (hasTorso) mark('torso', stageChainPitchYaw(compiled.torso, mask, weight, 0, dir * mag * 0.28 * env, 0, true));
    }
  } else {
    return { ok: false, reason: 'unsupported_key' };
  }

  return {
    ok: true,
    stage: stageName,
    extraChains: [...usedChains],
    diagnostics,
    residualM,
    anchorId,
  };
}

function stagePostureCycle({
  key,
  compiled,
  basePose,
  mask,
  phase,
  u,
  weight,
  surfaceCheck,
  aliasMap,
  allowPreviewGauge,
  maxResidualM,
  explicitMaxResidual,
}) {
  if (!compiled.mergedFit || compiled.mergedFit.preset !== 'humanoid') {
    return { ok: false, reason: 'missing_preset' };
  }
  const poseMap = basePose.toMap();
  const surface = surfaceCheck.kind === 'valid' ? surfaceCheck.surface : null;
  let result;
  try {
    result = samplePosture({
      fit: compiled.mergedFit,
      key,
      stage: phase,
      u,
      surface,
      pose: poseMap,
      joints: compiled.hasPivots ? compiled.jointNodes : undefined,
      anchorAliases: aliasMap ?? undefined,
      allowPreviewGauge,
      maxResidualM: explicitMaxResidual ? maxResidualM : undefined,
      allowMain: true,
    });
  } catch {
    return { ok: false, reason: 'invalid_surface' };
  }
  if (!result.ok) {
    return { ok: false, reason: result.reason, residualM: result.residualM ?? null };
  }

  // Emit only rotational increments relative to basePose; never touch root.
  for (const [boneName, targetRot] of Object.entries(result.pose.rotation)) {
    const joint = compiled.byName.get(boneName);
    if (!joint || joint.isRoot) continue;
    const baseRot = poseMap.rotation[boneName] ?? ZERO_VEC3;
    const dx = targetRot[0] - baseRot[0];
    const dy = targetRot[1] - baseRot[1];
    const dz = targetRot[2] - baseRot[2];
    const mf = mask.factor(joint);
    if (mf > 0) stageDelta(joint, dx, dy, dz, weight * mf);
  }

  const usedChains = ['torso', 'legs'];
  let footResiduals = [];
  if (key === 'crouch' && compiled.hasPivots && surfaceCheck.kind === 'valid') {
    const rot = { ...poseMap.rotation };
    for (let i = 0; i < stageCount; i += 1) {
      const j = compiled.joints[stageLocalIdx[i]];
      const b = poseMap.rotation[j.name] ?? ZERO_VEC3;
      rot[j.name] = [b[0] + stageRx[i], b[1] + stageRy[i], b[2] + stageRz[i]];
    }
    const solved = solveGroundPose({
      fit: compiled.mergedFit,
      pose: { mainDelta: [0, 0, 0], rotation: rot },
      joints: compiled.jointNodes,
      supports: result.supports,
      allowMain: false,
    });
    footResiduals = solved.residuals.map((r) => Object.freeze({ id: r.id, distanceM: r.distanceM ?? null }));
  }

  return {
    ok: true,
    stage: phase,
    residualM: result.residualM ?? null,
    footResiduals,
    extraChains: usedChains,
  };
}

/**
 * Sample a habit, forage, rest, group/work, or special body-form pose overlay
 * (or posture-cycle conditional `crouch`/`sit`/`lie_down`) into a reusable
 * accumulator `out.add(jointIndex, rx, ry, rz, weight)`.
 */
export function sampleHabitPose(input, out) {
  if (!isPlainRecord(input) || hasDangerousOwnKey(input)) {
    return makeReject(null, 'invalid_request', null);
  }
  if (!out || typeof out.add !== 'function') {
    return makeReject(isSafeKey(input.key) ? input.key : null, 'invalid_output', null);
  }

  const rawKey = input.key;
  if (typeof rawKey === 'string' && DANGEROUS_KEYS.has(rawKey)) {
    return makeReject(rawKey, 'dangerous_key', null);
  }
  if (!isSafeKey(rawKey)) {
    return makeReject(null, 'invalid_request', null);
  }

  const binding = input.binding;
  if (!isPlainRecord(binding) || hasDangerousOwnKey(binding)) {
    return makeReject(rawKey, 'invalid_binding', null);
  }

  const ctx = input.context !== undefined && input.context !== null ? input.context : null;
  if (ctx !== null && (!isPlainRecord(ctx) || hasDangerousOwnKey(ctx))) {
    return makeReject(rawKey, 'invalid_context', null);
  }

  const aliasCheck = validateAnchorAliases(binding.anchorAliases);
  if (!aliasCheck.ok) {
    return makeReject(rawKey, aliasCheck.reason, null);
  }

  const isHabit = HABIT_KEYS.has(rawKey);
  const isPosture = POSTURE_KEYS.has(rawKey);
  const isPreen = rawKey === 'preen';
  if (!isHabit && !isPosture && !isPreen) {
    const known = creatureVocabulary.isKnown(rawKey);
    return makeReject(rawKey, known ? 'unsupported_key' : 'unknown_action', null);
  }

  const compiled = compileBinding(binding);
  ensureStageCapacity(compiled.joints.length + 1);

  if (binding.disposed === true || input.disposed === true || ctx?.disposed === true) {
    return makeReject(rawKey, 'despawn', pickSafeBase(compiled, false), { exit: true, resetPose: true });
  }

  const exitHit = checkExitTriggers(input, ctx, compiled, rawKey);
  if (exitHit) {
    return makeReject(rawKey, exitHit.reason, exitHit.fallback, { exit: true, resetPose: true });
  }

  // Validate phase, u, weight, and optional stagger offset.
  let phase = null;
  let u = null;
  if (input.phase !== undefined && input.phase !== null) {
    if (typeof input.phase !== 'string' || !PHASES.has(input.phase)) {
      return makeReject(rawKey, 'invalid_phase', null);
    }
    if (typeof input.u !== 'number' || !Number.isFinite(input.u) || input.u < 0 || input.u > 1) {
      return makeReject(rawKey, 'invalid_phase', null);
    }
    phase = input.phase;
    u = input.u;
  } else if (input.timeline !== undefined && input.timeline !== null) {
    const sampled = creatureVocabulary.samplePhase(rawKey, { timeline: input.timeline });
    if (!sampled.ok) return makeReject(rawKey, sampled.reason, null);
    phase = sampled.phase;
    u = sampled.u;
  } else {
    return makeReject(rawKey, 'invalid_phase', null);
  }

  const weight = input.weight === undefined ? 1 : input.weight;
  if (typeof weight !== 'number' || !Number.isFinite(weight) || weight < 0 || weight > 1) {
    return makeReject(rawKey, 'invalid_weight', null);
  }

  let phaseRad = 0;
  if (input.phaseRad !== undefined && input.phaseRad !== null) {
    if (typeof input.phaseRad !== 'number' || !Number.isFinite(input.phaseRad)) {
      return makeReject(rawKey, 'invalid_phase', null);
    }
    phaseRad = input.phaseRad;
  } else if (input.phaseOffset !== undefined && input.phaseOffset !== null) {
    if (typeof input.phaseOffset !== 'number' || !Number.isFinite(input.phaseOffset)) {
      return makeReject(rawKey, 'invalid_phase', null);
    }
    phaseRad = input.phaseOffset * TAU;
  }

  const targetLocal = input.targetLocal !== undefined ? input.targetLocal : ctx?.targetLocal;
  if (targetLocal !== undefined && targetLocal !== null && !isFiniteVec3(targetLocal)) {
    return makeReject(rawKey, 'invalid_target', null);
  }

  const allowPreviewGauge = pickField(input, ctx, 'allowPreviewGauge') === true;
  const rawSurface = input.surface !== undefined ? input.surface : ctx?.surface;
  const surfaceCheck = validateSurfaceRecord(rawSurface, allowPreviewGauge);
  if (!surfaceCheck.ok) {
    return makeReject(rawKey, surfaceCheck.reason, null);
  }

  const rawSupports = pickField(input, ctx, 'supports');
  const supportCheck = validateSupports(rawSupports, GROUNDED_SUPPORT_KEYS.has(rawKey) || FORAGE_KEYS.has(rawKey) ? compiled.footContacts : EMPTY_ARRAY);
  if (!supportCheck.ok) {
    return makeReject(rawKey, supportCheck.reason, null);
  }

  const maskCheck = parseMask(input.mask);
  if (!maskCheck.ok) {
    return makeReject(rawKey, maskCheck.reason, null);
  }

  const baseCheck = parseBasePose(input.basePose, compiled);
  if (!baseCheck.ok) {
    return makeReject(rawKey, baseCheck.reason, null);
  }

  const explicitMaxResidual = input.maxResidualM !== undefined && input.maxResidualM !== null;
  const maxResidualM = explicitMaxResidual
    ? input.maxResidualM
    : compiled.tolerances?.residualM ?? DEFAULT_RESIDUAL_M;
  if (typeof maxResidualM !== 'number' || !Number.isFinite(maxResidualM) || maxResidualM <= 0) {
    return makeReject(rawKey, 'invalid_tolerance', null);
  }
  const maxFootDriftM =
    input.maxFootDriftM !== undefined && input.maxFootDriftM !== null
      ? input.maxFootDriftM
      : compiled.tolerances?.footDriftM ?? DEFAULT_FOOT_DRIFT_M;
  if (typeof maxFootDriftM !== 'number' || !Number.isFinite(maxFootDriftM) || maxFootDriftM <= 0) {
    return makeReject(rawKey, 'invalid_tolerance', null);
  }

  if (rawKey === 'crouch') {
    const anatPreset = binding.motionProfile?.anatomicalPreset ?? compiled.rawFit?.preset ?? null;
    if (anatPreset === 'avian' || compiled.archetype === 'avian_winged' || compiled.rawArchetype === 'avian') {
      return makeReject(rawKey, 'unsupported_archetype', 'idle');
    }
  }

  const vocabCtx = buildVocabContext(input, ctx, phase, u, targetLocal, surfaceCheck);
  const vocabBinding = isPosture ? compiled.vocabBindingPosture : isPreen ? compiled.vocabBindingPreen : compiled.vocabBindingHabit;
  const vocabRes = creatureVocabulary.resolve({
    key: rawKey,
    baseClip: input.baseClip,
    binding: vocabBinding,
    context: vocabCtx,
  });
  if (!vocabRes.ok) {
    return makeReject(rawKey, vocabRes.reason, vocabRes.fallback, { missing: vocabRes.missing });
  }

  const fallback = vocabRes.key === 'hop' ? 'settle' : (creatureVocabulary.get(vocabRes.key)?.fallbacks?.[0] ?? 'idle');

  // Strict missing-ground / ceiling-normal checks complementing vocabulary.
  if (rawKey === 'settle' || rawKey === 'hop') {
    if (surfaceCheck.kind === 'explicit_null' || surfaceCheck.kind === 'unverified') {
      return makeReject(rawKey, 'missing_support', pickSafeBase(compiled, false));
    }
  }
  if (rawKey === 'hang') {
    const env = pickField(input, ctx, 'environment');
    const hasCeilingFlag = pickField(input, ctx, 'ceilingSupport') === true;
    const hasAnchorId = pickField(input, ctx, 'anchorId') != null;
    if ((surfaceCheck.kind === 'explicit_null' || surfaceCheck.kind === 'unverified') && !hasCeilingFlag && !hasAnchorId) {
      return makeReject(rawKey, 'missing_support', fallback);
    }
    if (
      surfaceCheck.kind === 'valid' &&
      surfaceCheck.surface.normal &&
      env !== 'perch' &&
      surfaceCheck.surface.kind !== 'perch' &&
      surfaceCheck.surface.normal[1] > 0.2
    ) {
      return makeReject(rawKey, 'invalid_ceiling_surface', fallback);
    }
  }
  if (rawKey === 'dig' && (surfaceCheck.kind === 'explicit_null' || surfaceCheck.kind === 'unverified')) {
    return makeReject(rawKey, 'missing_surface', fallback);
  }
  if (rawKey === 'hop' && !isFiniteVec3(pickField(input, ctx, 'landing')) && !isFiniteVec3(pickField(input, ctx, 'landingPoint'))) {
    const receipt = pickField(input, ctx, 'displacementReceipt');
    const landingObj = pickField(input, ctx, 'landing');
    if (!receipt && !isFiniteVec3(landingObj?.at)) {
      return makeReject(rawKey, 'missing_landing', fallback);
    }
  }
  if ((rawKey === 'fan' || rawKey === 'preen') && (compiled.wingsOverlap || compiled.wingL.length === 0 || compiled.wingR.length === 0)) {
    return makeReject(rawKey, compiled.wingsOverlap ? 'duplicate_bilateral_bone' : 'missing_chain', fallback);
  }

  const occupiedHands = new Set();
  collectOccupiedHands(binding.occupiedHands, occupiedHands);
  collectOccupiedHands(pickField(input, ctx, 'occupiedHands'), occupiedHands);

  resetStage();
  let outcome;
  if (FORAGE_KEYS.has(rawKey)) {
    const anchorIds = rawKey === 'peck' ? ['beak_tip', 'muzzle', 'mouth'] : rawKey === 'root' ? ['snout', 'muzzle'] : ['muzzle', 'mouth'];
    outcome = stageForageContact({
      key: rawKey,
      compiled,
      basePose: baseCheck,
      mask: maskCheck,
      phase,
      u,
      phaseRad,
      weight,
      targetLocal: targetLocal ?? null,
      surfaceCheck,
      supports: supportCheck.list,
      anchorIds,
      aliasMap: aliasCheck.map,
      maxResidualM,
      maxFootDriftM,
    });
  } else if (isPosture) {
    outcome = stagePostureCycle({
      key: rawKey,
      compiled,
      basePose: baseCheck,
      mask: maskCheck,
      phase,
      u,
      weight,
      surfaceCheck,
      aliasMap: aliasCheck.map,
      allowPreviewGauge,
      maxResidualM,
      explicitMaxResidual,
    });
  } else {
    const landing = pickField(input, ctx, 'landing') ?? pickField(input, ctx, 'landingPoint');
    outcome = stageProcedural({
      key: rawKey,
      compiled,
      basePose: baseCheck,
      mask: maskCheck,
      phase,
      u,
      phaseRad,
      weight,
      targetLocal: targetLocal ?? null,
      surfaceCheck,
      supports: supportCheck.list,
      occupiedHands,
      landing,
      maxResidualM,
      maxFootDriftM,
      explicitMaxResidual,
    });
  }

  if (!outcome.ok) {
    return makeReject(rawKey, outcome.reason, fallback, outcome);
  }

  // Clamp every staged increment against joint limits (relative to basePose)
  // and verify finiteness before touching `out`.
  const commitIdx = [];
  const commitRx = [];
  const commitRy = [];
  const commitRz = [];
  const commitW = [];
  const usedChannels = new Set();

  for (let i = 0; i < stageCount; i += 1) {
    const joint = compiled.joints[stageLocalIdx[i]];
    const dx = stageRx[i];
    const dy = stageRy[i];
    const dz = stageRz[i];
    const w = stageW[i];
    if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(dz) || !Number.isFinite(w)) {
      return makeReject(rawKey, 'non_finite_pose', fallback);
    }
    if (w <= 0 || Math.abs(dx) + Math.abs(dy) + Math.abs(dz) <= EPS) continue;
    const base = baseCheck.read(joint);
    if (!base) return makeReject(rawKey, 'invalid_base_pose', fallback);
    TMP_COMMIT.rotation.x = base[0] + dx;
    TMP_COMMIT.rotation.y = base[1] + dy;
    TMP_COMMIT.rotation.z = base[2] + dz;
    TMP_COMMIT.limits = joint.limits;
    commitJoint(TMP_COMMIT);
    const cx = TMP_COMMIT.rotation.x - base[0];
    const cy = TMP_COMMIT.rotation.y - base[1];
    const cz = TMP_COMMIT.rotation.z - base[2];
    if (!Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(cz)) {
      return makeReject(rawKey, 'non_finite_pose', fallback);
    }
    if (Math.abs(cx) + Math.abs(cy) + Math.abs(cz) <= EPS) continue;
    commitIdx.push(joint.index);
    commitRx.push(cx);
    commitRy.push(cy);
    commitRz.push(cz);
    commitW.push(w);
    usedChannels.add(joint.channel);
  }

  const isBoundaryZero = (phase === 'enter' && u === 0) || (phase === 'exit' && u === 1);
  if (weight > 0 && !isBoundaryZero && stageCount === 0) {
    const anyUnmasked = compiled.joints.some((j) => !j.isRoot && maskCheck.factor(j) > 0);
    if (!anyUnmasked || (outcome.extraChains && outcome.extraChains.length === 0)) {
      return makeReject(rawKey, 'masked_out', fallback);
    }
  }

  resetStage();

  // Atomic commit to caller's reusable accumulator.
  for (let i = 0; i < commitIdx.length; i += 1) {
    out.add(commitIdx[i], commitRx[i], commitRy[i], commitRz[i], commitW[i]);
  }

  const usedChains = [...new Set([...(outcome.extraChains ?? []), ...usedChannels])];
  const channels = usedChannels.size > 0 ? [...usedChannels] : [...vocabRes.channels];
  const done = phase === 'exit' && u >= 1 && vocabRes.mode === 'once';

  return Object.freeze({
    ok: true,
    key: vocabRes.key,
    baseClip: vocabRes.baseClip,
    phase,
    u,
    weight,
    done,
    usedChains: Object.freeze(usedChains),
    channels: Object.freeze(channels),
    omittedChannels: vocabRes.omittedChannels,
    usedJoints: Object.freeze(commitIdx),
    anchorId: outcome.anchorId ?? null,
    residualM: outcome.residualM ?? null,
    maxResidualM: outcome.maxResidualM ?? (FORAGE_KEYS.has(rawKey) ? maxResidualM : null),
    planted: outcome.planted ?? null,
    footResiduals: outcome.footResiduals ? Object.freeze(outcome.footResiduals) : EMPTY_ARRAY,
    previewOnly: Boolean(surfaceCheck.previewOnly || vocabRes.previewOnly),
    ...(outcome.stage ? { stage: outcome.stage } : {}),
    ...(outcome.diagnostics ? { diagnostics: Object.freeze(outcome.diagnostics) } : {}),
  });
}

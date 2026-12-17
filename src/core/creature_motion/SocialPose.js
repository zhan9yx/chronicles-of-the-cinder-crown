/**
 * @file src/core/creature_motion/SocialPose.js
 * Pure additive pose solver for the 14 perception, social, and watch/tool
 * primitives defined in `CreatureVocabulary` (Turn 21 WP-21L, plan section 5).
 *
 * Output convention:
 * - Emits finite radian deltas relative to bind pose via `out.add(jointIndex, rx, ry, rz, weight)`.
 * - `rx, ry, rz` already include the three-phase (`enter` / `hold` / `exit`) envelope
 *   and are clamped to each joint's `limits` (both relative to bind and against `basePose`).
 * - `weight` is `input.weight * maskFactor` in `(0, 1]`. When the envelope or
 *   `input.weight` is 0, validation still runs and zero `out.add` calls are emitted.
 * - On any rejection, zero `out.add` calls are made and a frozen `{ ok: false, reason, fallback }`
 *   record is returned.
 * - Never writes to `root`, `pelvis`, or lower-body (`legs` / `hind_legs` / `paw` / `hoof` / `foot`)
 *   joints, never mutates inputs, and never uses clocks or randomness.
 */

import { creatureVocabulary } from './CreatureVocabulary.js';
import { jointLimits } from './JointConstraints.js';

const { PI, sin, cos, atan2, asin, hypot, abs, min, max, pow } = Math;
const TAU = 2 * PI;

const freeze = Object.freeze;
const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);

const EMPTY_ARRAY = freeze([]);
const EMPTY_OBJECT = freeze({});

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const PHASE_SET = new Set(creatureVocabulary.phases);
const CHANNEL_ORDER = new Map(creatureVocabulary.channels.map((ch, i) => [ch, i]));
const HORN_SOCKETS = freeze(['horn', 'hand_r', 'hand_l', 'weapon_r', 'tool']);

const LOWER_BODY_ROLE_RE = /^(?:root|pelvis|leg|paw|hoof|foot|wheel)(?:_|$)/i;
const LEFT_SIDE_RE = /_(?:L|FL|BL)(?:_|$)/i;
const RIGHT_SIDE_RE = /_(?:R|FR|BR)(?:_|$)/i;

const ARCHETYPE_ALIASES = freeze({
  winged_drake: 'avian_winged',
  avian: 'avian_winged',
  serpentine_aquatic: 'aquatic',
  arachnid: 'crustacean_arachnid',
  slime_elemental: 'floating_ethereal',
});

const SOCIAL_KEYS = new Set(
  Object.values(creatureVocabulary.primitives)
    .filter((entry) => entry.solver === 'social')
    .map((entry) => entry.key)
);

const MASK_STRUCTURED_KEYS = new Set(['allow', 'deny', 'channels', 'joints', 'defaultWeight']);

const ALLOWED_INPUT_KEYS = new Set([
  'key',
  'binding',
  'basePose',
  'baseClip',
  'phase',
  'u',
  'weight',
  'mask',
  'targetLocal',
  'surface',
  'timeline',
  'context',
]);

// Cache immutable anatomical lookups for frozen bindings to avoid per-frame scans.
const FROZEN_ANATOMY_CACHE = new WeakMap();

// Reusable synchronous staging buffer so rejections emit zero `out.add` calls
// and each jointIndex is emitted at most once per sample in ascending index order.
const STAGE_IDX = [];
const STAGE_RX = [];
const STAGE_RY = [];
const STAGE_RZ = [];
const STAGE_W = [];
const STAGE_CH = [];
let stageLen = 0;

function resetStage() {
  stageLen = 0;
}

function stageDelta(jointIndex, channel, rx, ry, rz, weight) {
  if (weight <= 0) return;
  for (let i = 0; i < stageLen; i += 1) {
    if (STAGE_IDX[i] === jointIndex) {
      STAGE_RX[i] += rx;
      STAGE_RY[i] += ry;
      STAGE_RZ[i] += rz;
      if (weight > STAGE_W[i]) STAGE_W[i] = weight;
      return;
    }
  }
  STAGE_IDX[stageLen] = jointIndex;
  STAGE_RX[stageLen] = rx;
  STAGE_RY[stageLen] = ry;
  STAGE_RZ[stageLen] = rz;
  STAGE_W[stageLen] = weight;
  STAGE_CH[stageLen] = channel;
  stageLen += 1;
}

function sortStageByIndex() {
  for (let i = 1; i < stageLen; i += 1) {
    const idx = STAGE_IDX[i];
    const rx = STAGE_RX[i];
    const ry = STAGE_RY[i];
    const rz = STAGE_RZ[i];
    const w = STAGE_W[i];
    const ch = STAGE_CH[i];
    let j = i - 1;
    while (j >= 0 && STAGE_IDX[j] > idx) {
      STAGE_IDX[j + 1] = STAGE_IDX[j];
      STAGE_RX[j + 1] = STAGE_RX[j];
      STAGE_RY[j + 1] = STAGE_RY[j];
      STAGE_RZ[j + 1] = STAGE_RZ[j];
      STAGE_W[j + 1] = STAGE_W[j];
      STAGE_CH[j + 1] = STAGE_CH[j];
      j -= 1;
    }
    STAGE_IDX[j + 1] = idx;
    STAGE_RX[j + 1] = rx;
    STAGE_RY[j + 1] = ry;
    STAGE_RZ[j + 1] = rz;
    STAGE_W[j + 1] = w;
    STAGE_CH[j + 1] = ch;
  }
}

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const isFiniteNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isUnitNum = (v) => isFiniteNum(v) && v >= 0 && v <= 1;
const isJointIndex = (v) => Number.isSafeInteger(v) && v >= 0;

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value) || ArrayBuffer.isView(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasDangerousOwnKey(obj) {
  for (const k of DANGEROUS_KEYS) {
    if (hasOwn(obj, k)) return true;
  }
  return false;
}

function hasOwnAccessorOrThenable(obj) {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (DANGEROUS_KEYS.has(k)) return 'dangerous';
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (desc && (typeof desc.get === 'function' || typeof desc.set === 'function')) return 'accessor';
  }
  if (hasDangerousOwnKey(obj)) return 'dangerous';
  if (typeof obj.then === 'function') return 'thenable';
  return null;
}

function isSafeKey(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value && !DANGEROUS_KEYS.has(value);
}

function reject(key, reason, fallback = null, missing = null) {
  resetStage();
  const out = {
    ok: false,
    key: typeof key === 'string' ? key : null,
    reason,
    fallback: fallback ?? null,
    channels: EMPTY_ARRAY,
    usedChains: EMPTY_ARRAY,
    usedHands: EMPTY_ARRAY,
    usedJoints: EMPTY_ARRAY,
    writtenCount: 0,
    substitutions: EMPTY_ARRAY,
    pointing: false,
    previewOnly: false,
  };
  if (missing && missing.length > 0) out.missing = freeze([...missing]);
  return freeze(out);
}

function readVec3(value) {
  if (Array.isArray(value) || (ArrayBuffer.isView(value) && !(value instanceof DataView))) {
    if (value.length !== 3) return null;
    const x = value[0];
    const y = value[1];
    const z = value[2];
    if (!isFiniteNum(x) || !isFiniteNum(y) || !isFiniteNum(z)) return null;
    return [x, y, z];
  }
  if (isPlainRecord(value) && !hasDangerousOwnKey(value)) {
    const x = value.x ?? value.rx;
    const y = value.y ?? value.ry;
    const z = value.z ?? value.rz;
    if (!isFiniteNum(x) || !isFiniteNum(y) || !isFiniteNum(z)) return null;
    return [x, y, z];
  }
  return null;
}

function toStringSet(value) {
  const out = new Set();
  if (!value) return out;
  if (Array.isArray(value) || value instanceof Set) {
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
  if (lower === 'ear_l' || lower === 'ear_r' || lower === 'ears') return 'ears';
  if (lower === 'jaw' || lower === 'mouth' || lower === 'beak') return 'jaw';
  if (lower === 'head') return 'head';
  if (lower === 'neck') return 'neck';
  if (lower === 'torso' || lower === 'chest' || lower === 'body' || lower === 'spine') return 'torso';
  if (lower === 'appendages' || lower === 'antenna' || lower === 'pincer') return 'appendages';
  return null;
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

function normalizeLimits(rawLimits, name, main, fallbackRole) {
  const label = isSafeKey(name) ? name : fallbackRole;
  const isWheel = label === 'wheel' || (typeof label === 'string' && label.startsWith('wheel_'));
  if (rawLimits == null) {
    return jointLimits(label, Boolean(main));
  }
  if (!isPlainRecord(rawLimits)) return null;
  const rx = rawLimits.rx;
  const ry = rawLimits.ry;
  const rz = rawLimits.rz;
  const validPair = (pair, allowInf) =>
    Array.isArray(pair) &&
    pair.length === 2 &&
    typeof pair[0] === 'number' &&
    typeof pair[1] === 'number' &&
    pair[0] <= 0 &&
    pair[1] >= 0 &&
    (allowInf || (Number.isFinite(pair[0]) && Number.isFinite(pair[1])));
  if (!validPair(rx, isWheel) || !validPair(ry, false) || !validPair(rz, false)) {
    return null;
  }
  const bend = rawLimits.bend;
  if (bend != null && (!isFiniteNum(bend) || bend <= 0 || bend >= PI / 2)) return null;
  return freeze({
    rx: freeze([rx[0], rx[1]]),
    ry: freeze([ry[0], ry[1]]),
    rz: freeze([rz[0], rz[1]]),
    bend: bend ?? null,
  });
}

function clampToLimits(rx, ry, rz, limits, base) {
  let x = clamp(rx, limits.rx[0], limits.rx[1]);
  let y = clamp(ry, limits.ry[0], limits.ry[1]);
  let z = clamp(rz, limits.rz[0], limits.rz[1]);

  if (limits.bend != null) {
    const mag = hypot(x, y);
    if (mag > limits.bend) {
      const s = limits.bend / mag;
      x *= s;
      y *= s;
    }
  }

  if (base) {
    const bx = base[0];
    const by = base[1];
    const bz = base[2];
    const loX = min(0, limits.rx[0] - bx);
    const hiX = max(0, limits.rx[1] - bx);
    const loY = min(0, limits.ry[0] - by);
    const hiY = max(0, limits.ry[1] - by);
    const loZ = min(0, limits.rz[0] - bz);
    const hiZ = max(0, limits.rz[1] - bz);
    x = clamp(x, loX, hiX);
    y = clamp(y, loY, hiY);
    z = clamp(z, loZ, hiZ);

    if (limits.bend != null) {
      const baseMag = hypot(bx, by);
      const sumMag = hypot(bx + x, by + y);
      if (sumMag > limits.bend) {
        if (baseMag <= limits.bend) {
          // Binary search exact chord factor in [0, 1] keeping (bx + s*x, by + s*y) inside bend cone.
          let lo = 0;
          let hi = 1;
          for (let i = 0; i < 10; i += 1) {
            const mid = (lo + hi) * 0.5;
            if (hypot(bx + mid * x, by + mid * y) <= limits.bend) lo = mid;
            else hi = mid;
          }
          x *= lo;
          y *= lo;
        } else if (sumMag > baseMag) {
          // Do not push an already-saturated basePose further outside its socket cone.
          x = 0;
          y = 0;
        }
      }
    }
  }

  return [x, y, z];
}

function readIndexLookup(binding) {
  const map = new Map();
  const src = binding.jointIndex ?? binding.jointIndices ?? binding.indexByName;
  if (src instanceof Map) {
    for (const [k, v] of src.entries()) {
      if (isSafeKey(k) && isJointIndex(v)) map.set(k, v);
    }
  } else if (isPlainRecord(src)) {
    for (const [k, v] of Object.entries(src)) {
      if (isSafeKey(k) && isJointIndex(v)) map.set(k, v);
    }
  }
  return map;
}

function isLowerBodyJoint(joint) {
  if (!joint) return false;
  if (joint.lowerBody === true || joint.role === 'leg' || joint.role === 'pelvis' || joint.role === 'root') {
    return true;
  }
  return isSafeKey(joint.name) && LOWER_BODY_ROLE_RE.test(joint.name);
}

function parseJointTable(binding) {
  const joints = [];
  const nameToIndex = readIndexLookup(binding);
  const rawJoints = binding.joints;
  let hasJoints = false;
  let maxIndex = -1;

  const registerJoint = (idx, rawName, node) => {
    if (!isJointIndex(idx)) return false;
    const name = isSafeKey(rawName) ? rawName : isSafeKey(node?.name) ? node.name : null;
    const rec = isPlainRecord(node) ? node : EMPTY_OBJECT;
    if (rec !== EMPTY_OBJECT && hasDangerousOwnKey(rec)) return false;
    const main = Boolean(rec.main);
    const limits = rec.limits !== undefined ? normalizeLimits(rec.limits, name, main, 'limb') : undefined;
    if (rec.limits !== undefined && limits === null) return false;
    const parentIndex = isJointIndex(rec.parentIndex) ? rec.parentIndex : rec.parentIndex === null || rec.parentIndex === -1 ? -1 : null;
    const parentId = isSafeKey(rec.parentId) ? rec.parentId : rec.parentId === null ? null : undefined;
    const side = rec.side === -1 || rec.side === 1
      ? rec.side
      : name && LEFT_SIDE_RE.test(name)
        ? -1
        : name && RIGHT_SIDE_RE.test(name)
          ? 1
          : 0;
    const neckShare = isFiniteNum(rec.neckShare) && rec.neckShare > 0 ? rec.neckShare : null;
    const share = isFiniteNum(rec.share) && rec.share > 0 ? rec.share : null;
    const segment = isFiniteNum(rec.segment) ? rec.segment : null;
    const role = isSafeKey(rec.role) ? rec.role : name ? name.split('_')[0] : null;
    const lowerBody = Boolean(rec.lowerBody);
    joints[idx] = freeze({ idx, name, main, limits, parentIndex, parentId, side, neckShare, share, segment, role, lowerBody });
    if (name && !nameToIndex.has(name)) nameToIndex.set(name, idx);
    if (idx > maxIndex) maxIndex = idx;
    return true;
  };

  if (Array.isArray(rawJoints)) {
    hasJoints = true;
    for (let i = 0; i < rawJoints.length; i += 1) {
      const item = rawJoints[i];
      if (item == null) continue;
      if (isSafeKey(item)) {
        if (!registerJoint(i, item, null)) return null;
      } else if (isPlainRecord(item)) {
        const idx = item.index !== undefined ? item.index : i;
        if (!registerJoint(idx, item.name, item)) return null;
      } else if (typeof item === 'object' && isSafeKey(item.name)) {
        // Support VoxelV3RigKernel bone nodes (which remain indexed records).
        const idx = item.index !== undefined ? item.index : i;
        if (!registerJoint(idx, item.name, item)) return null;
      } else {
        return null;
      }
    }
  } else if (isPlainRecord(rawJoints)) {
    if (hasDangerousOwnKey(rawJoints)) return null;
    hasJoints = true;
    for (const [name, node] of Object.entries(rawJoints)) {
      if (!isSafeKey(name)) continue;
      const nodeIdx = node && typeof node === 'object' && isJointIndex(node.index) ? node.index : null;
      const idx = nameToIndex.has(name) ? nameToIndex.get(name) : nodeIdx;
      if (idx === null) return null;
      if (!registerJoint(idx, name, node)) return null;
    }
  } else if (rawJoints !== undefined && rawJoints !== null) {
    return null;
  }

  if (isJointIndex(binding.jointCount) && binding.jointCount - 1 > maxIndex) {
    maxIndex = binding.jointCount - 1;
  }

  const jointCount = hasJoints ? maxIndex + 1 : isJointIndex(binding.jointCount) ? binding.jointCount : maxIndex + 1;
  return { hasJoints, joints, nameToIndex, jointCount };
}

function checkParentLink(prevIdx, curIdx, joints) {
  const cur = joints[curIdx];
  const prev = joints[prevIdx];
  if (!cur) return true;
  if (cur.parentIndex !== null) {
    return cur.parentIndex === prevIdx;
  }
  if (cur.parentId !== undefined && cur.parentId !== null) {
    if (prev && prev.name) return cur.parentId === prev.name;
  }
  if (cur.parentId === null) return false;
  return true;
}

function parseChainIndices(raw, table, checkParent) {
  if (!Array.isArray(raw) || raw.length === 0) return { ok: false, reason: 'empty_chain', indices: EMPTY_ARRAY };
  const seen = new Set();
  const indices = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    let idx = null;
    if (isJointIndex(item)) {
      idx = item;
    } else if (isSafeKey(item)) {
      if (!table.nameToIndex.has(item)) return { ok: false, reason: 'missing_joint', indices: EMPTY_ARRAY };
      idx = table.nameToIndex.get(item);
    } else {
      return { ok: false, reason: 'invalid_chain', indices: EMPTY_ARRAY };
    }
    if (table.hasJoints && !table.joints[idx]) {
      return { ok: false, reason: 'missing_joint', indices: EMPTY_ARRAY };
    }
    if (table.jointCount > 0 && idx >= table.jointCount) {
      return { ok: false, reason: 'missing_joint', indices: EMPTY_ARRAY };
    }
    if (seen.has(idx)) return { ok: false, reason: 'broken_chain', indices: EMPTY_ARRAY };
    if (i > 0 && checkParent && table.hasJoints && !checkParentLink(indices[i - 1], idx, table.joints)) {
      return { ok: false, reason: 'broken_chain', indices: EMPTY_ARRAY };
    }
    seen.add(idx);
    indices.push(idx);
  }
  return { ok: true, indices: freeze(indices) };
}

function indicesOverlap(a, b) {
  if (!a || !b) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (b.includes(a[i])) return true;
  }
  return false;
}

function sortIndicesByHierarchy(list, joints) {
  if (list.length <= 1) return freeze(list);
  const byIdx = new Set(list);
  const depth = (idx) => {
    let d = 0;
    let cur = joints[idx];
    const guard = new Set([idx]);
    while (cur && d < 32) {
      let pIdx = null;
      if (cur.parentIndex !== null && byIdx.has(cur.parentIndex)) pIdx = cur.parentIndex;
      else if (cur.parentId) {
        pIdx = list.find((cand) => joints[cand]?.name === cur.parentId) ?? null;
      }
      if (pIdx === null || guard.has(pIdx)) break;
      guard.add(pIdx);
      d += 1;
      cur = joints[pIdx];
    }
    return d;
  };
  return freeze([...list].sort((a, b) => depth(a) - depth(b) || a - b));
}

function parseAnatomy(binding) {
  const canCache =
    Object.isFrozen(binding) &&
    (binding.joints == null || Object.isFrozen(binding.joints)) &&
    (binding.chains == null || Object.isFrozen(binding.chains));
  if (canCache && FROZEN_ANATOMY_CACHE.has(binding)) {
    return FROZEN_ANATOMY_CACHE.get(binding);
  }

  const table = parseJointTable(binding);
  if (!table) return null;

  const rawChains = binding.chains !== undefined && binding.chains !== null ? binding.chains : null;
  if (rawChains !== null && (!isPlainRecord(rawChains) || hasDangerousOwnKey(rawChains))) return null;

  if (!table.hasJoints && rawChains === null) return null;

  const chains = new Map();
  const brokenChains = new Set();
  const duplicateBilateral = new Set();
  const hasExplicit = (name) => rawChains !== null && hasOwn(rawChains, name);

  if (rawChains) {
    for (const [name, val] of Object.entries(rawChains)) {
      if (!isSafeKey(name)) continue;
      if (val === false || val == null) continue;
      if (val === true) continue;
      const checkParent = name !== 'ears' && name !== 'appendages' && name !== 'legs' && name !== 'hind_legs' && name !== 'arms';
      const parsed = parseChainIndices(val, table, checkParent);
      if (parsed.ok) {
        chains.set(name, parsed.indices);
      } else if (parsed.reason === 'broken_chain') {
        brokenChains.add(name);
      }
    }
  }

  // Infer standard named chains when not explicitly overridden.
  if (table.hasJoints) {
    const neck = [];
    const torso = [];
    const spine = [];
    const core = [];
    const appendages = [];
    const legs = [];
    for (let i = 0; i < table.joints.length; i += 1) {
      const j = table.joints[i];
      if (!j || !j.name) continue;
      const n = j.name;
      if (/^neck(?:_|$)/.test(n)) neck.push(i);
      else if (/^(?:torso|chest|body)(?:_|$)/.test(n)) torso.push(i);
      else if (/^spine(?:_|$)/.test(n)) spine.push(i);
      else if (/^core(?:_|$)/.test(n)) core.push(i);
      else if (/^(?:antenna|pincer|chela|scythe|barbel|tentacle|fin|flipper|claw)(?:_|$)/.test(n)) appendages.push(i);
      else if (LOWER_BODY_ROLE_RE.test(n)) legs.push(i);
    }

    if (!hasExplicit('head') && table.nameToIndex.has('head')) {
      chains.set('head', freeze([table.nameToIndex.get('head')]));
    }
    if (!hasExplicit('neck') && neck.length > 0) {
      chains.set('neck', sortIndicesByHierarchy(neck, table.joints));
    }
    if (!hasExplicit('jaw')) {
      const jawIdx = table.nameToIndex.get('jaw') ?? table.nameToIndex.get('beak_lower');
      if (jawIdx !== undefined) chains.set('jaw', freeze([jawIdx]));
    }
    if (!hasExplicit('torso') && torso.length > 0) {
      chains.set('torso', sortIndicesByHierarchy(torso, table.joints));
    }
    if (!hasExplicit('spine') && spine.length > 0) {
      chains.set('spine', sortIndicesByHierarchy(spine, table.joints));
    }
    if (!hasExplicit('core') && core.length > 0) {
      chains.set('core', freeze(core));
    }
    if (!hasExplicit('appendages') && appendages.length > 0) {
      chains.set('appendages', freeze(appendages));
    }
    if (!hasExplicit('legs') && legs.length > 0) {
      chains.set('legs', freeze(legs));
    }

    for (const side of ['L', 'R']) {
      const armKey = `arm_${side}`;
      if (hasExplicit(armKey)) continue;
      const upper = table.nameToIndex.get(`arm_${side}_upper`);
      const lower = table.nameToIndex.get(`arm_${side}_lower`);
      if (upper !== undefined && lower !== undefined) {
        if (!checkParentLink(upper, lower, table.joints)) {
          brokenChains.add(armKey);
        } else {
          const hand = table.nameToIndex.get(`hand_${side}`);
          if (hand !== undefined && checkParentLink(lower, hand, table.joints)) {
            chains.set(armKey, freeze([upper, lower, hand]));
          } else {
            chains.set(armKey, freeze([upper, lower]));
          }
        }
      }
    }

    if (!hasExplicit('ear_L') && table.nameToIndex.has('ear_L')) {
      chains.set('ear_L', freeze([table.nameToIndex.get('ear_L')]));
    }
    if (!hasExplicit('ear_R') && table.nameToIndex.has('ear_R')) {
      chains.set('ear_R', freeze([table.nameToIndex.get('ear_R')]));
    }
  }

  // Bilateral arm overlap guard.
  const armL = chains.get('arm_L') ?? null;
  const armR = chains.get('arm_R') ?? null;
  if (armL && armR && indicesOverlap(armL, armR)) {
    duplicateBilateral.add('arms');
    duplicateBilateral.add('arm_L');
    duplicateBilateral.add('arm_R');
    chains.delete('arm_L');
    chains.delete('arm_R');
  }

  // Bilateral independent ears guard.
  const earL = chains.get('ear_L') ?? null;
  const earR = chains.get('ear_R') ?? null;
  let earPairs = EMPTY_ARRAY;
  if (binding.independentEars === false) {
    chains.delete('ears');
  } else if (earL && earR) {
    if (indicesOverlap(earL, earR)) {
      duplicateBilateral.add('ears');
      chains.delete('ears');
    } else {
      earPairs = freeze([
        ...earL.map((idx) => freeze({ idx, side: -1 })),
        ...earR.map((idx) => freeze({ idx, side: 1 })),
      ]);
      chains.set('ears', freeze([...earL, ...earR]));
    }
  } else if (hasExplicit('ear_L') || hasExplicit('ear_R')) {
    chains.delete('ears');
  } else if (chains.has('ears')) {
    const rawEars = chains.get('ears');
    if (rawEars.length < 2) {
      chains.delete('ears');
    } else {
      earPairs = freeze(
        rawEars.map((idx, k) => {
          const s = table.joints[idx]?.side;
          return freeze({ idx, side: s === -1 || s === 1 ? s : k === 0 ? -1 : 1 });
        })
      );
    }
  }

  // Build lower-body and root exclusion set (never written by SocialPose).
  const lowerBody = new Set();
  for (let i = 0; i < table.joints.length; i += 1) {
    if (isLowerBodyJoint(table.joints[i])) lowerBody.add(i);
  }
  for (const key of ['legs', 'hind_legs', 'pelvis', 'root']) {
    const list = chains.get(key);
    if (list) for (const idx of list) lowerBody.add(idx);
  }

  // Filter lower-body indices out of torso / oriented_torso / spine / appendages.
  for (const key of ['torso', 'oriented_torso', 'spine', 'core', 'appendages', 'head', 'neck', 'jaw', 'arm_L', 'arm_R']) {
    const list = chains.get(key);
    if (!list) continue;
    const filtered = list.filter((idx) => !lowerBody.has(idx));
    if (filtered.length === 0) chains.delete(key);
    else if (filtered.length !== list.length) chains.set(key, freeze(filtered));
  }

  // If explicit orientedTorso flag is true and no explicit oriented_torso chain was supplied,
  // bind it to torso (or core/spine) after lower-body exclusion.
  if (binding.orientedTorso === true && !chains.has('oriented_torso')) {
    const fallbackTorso = chains.get('torso') ?? chains.get('spine') ?? chains.get('core') ?? null;
    if (fallbackTorso) chains.set('oriented_torso', fallbackTorso);
  }

  // If explicit oriented_torso chain exists, ensure its indices are valid and non-lower-body.
  if (rawChains && rawChains.oriented_torso === true && !chains.has('oriented_torso')) {
    const fallbackTorso = chains.get('torso') ?? chains.get('spine') ?? chains.get('core') ?? null;
    if (fallbackTorso) chains.set('oriented_torso', fallbackTorso);
  }

  // Sockets and anchors (validated against existing joints when parentBoneId/bone is supplied).
  const sockets = new Set();
  const addSocket = (raw) => {
    if (isSafeKey(raw)) {
      sockets.add(raw);
    } else if (isPlainRecord(raw) && isSafeKey(raw.socketId)) {
      if (table.hasJoints && isSafeKey(raw.parentBoneId) && !table.nameToIndex.has(raw.parentBoneId)) return;
      if (table.hasJoints && isJointIndex(raw.parentIndex) && !table.joints[raw.parentIndex]) return;
      sockets.add(raw.socketId);
    }
  };
  if (Array.isArray(binding.sockets) || binding.sockets instanceof Set) {
    for (const s of binding.sockets) addSocket(s);
  }
  const wearable = isPlainRecord(binding.wearable) ? binding.wearable : null;
  if (Array.isArray(wearable?.socketIds)) for (const s of wearable.socketIds) addSocket(s);
  if (Array.isArray(wearable?.sockets)) for (const s of wearable.sockets) addSocket(s);

  const anchors = new Set();
  const anchorAliases = isPlainRecord(binding.anchorAliases) ? binding.anchorAliases : EMPTY_OBJECT;
  const addAnchor = (raw) => {
    let id = null;
    if (isSafeKey(raw)) id = raw;
    else if (isPlainRecord(raw) && isSafeKey(raw.id)) {
      if (table.hasJoints && isSafeKey(raw.bone) && !table.nameToIndex.has(raw.bone)) return;
      id = raw.id;
    }
    if (!id) return;
    anchors.add(id);
    if (hasOwn(anchorAliases, id) && isSafeKey(anchorAliases[id])) anchors.add(anchorAliases[id]);
  };
  if (Array.isArray(binding.anchors) || binding.anchors instanceof Set) {
    for (const a of binding.anchors) addAnchor(a);
  }
  if (isPlainRecord(binding.motionFit) && Array.isArray(binding.motionFit.anchors)) {
    for (const a of binding.motionFit.anchors) addAnchor(a);
  }

  const rawArchetype = binding.archetype ?? binding.motionProfile?.archetype ?? binding.dna?.archetype ?? null;
  const archetype = isSafeKey(rawArchetype)
    ? hasOwn(ARCHETYPE_ALIASES, rawArchetype)
      ? ARCHETYPE_ALIASES[rawArchetype]
      : rawArchetype
    : null;

  const hasImplFilter = binding.implementations !== undefined || binding.solvers !== undefined;
  const implementations = new Set();
  for (const k of toStringSet(binding.implementations)) implementations.add(k);
  for (const k of toStringSet(binding.solvers)) implementations.add(k);

  const eyeHeight = isFiniteNum(binding.eyeHeight) ? binding.eyeHeight : null;

  const anatomy = freeze({
    hasJoints: table.hasJoints,
    joints: freeze(table.joints),
    jointCount: table.jointCount,
    chains,
    earPairs,
    brokenChains,
    duplicateBilateral,
    lowerBody,
    sockets,
    anchors,
    rawArchetype: isSafeKey(rawArchetype) ? rawArchetype : null,
    archetype,
    hasImplFilter,
    implementations,
    eyeHeight,
  });

  if (canCache) FROZEN_ANATOMY_CACHE.set(binding, anatomy);
  return anatomy;
}

function parseMaskValue(raw) {
  if (typeof raw === 'boolean') return raw ? 1 : 0;
  if (isUnitNum(raw)) return raw;
  return null;
}

function parseMask(raw) {
  if (raw === undefined || raw === null) return { ok: true, kind: 'all' };
  if (raw instanceof Float32Array || raw instanceof Float64Array) {
    for (let i = 0; i < raw.length; i += 1) {
      if (!isUnitNum(raw[i])) return { ok: false };
    }
    return { ok: true, kind: 'typed', array: raw };
  }
  if (Array.isArray(raw) || raw instanceof Set) {
    const chSet = new Set();
    const idxSet = new Set();
    for (const item of raw) {
      if (isSafeKey(item)) chSet.add(item);
      else if (isJointIndex(item)) idxSet.add(item);
      else return { ok: false };
    }
    return { ok: true, kind: 'allow', channels: chSet, joints: idxSet };
  }
  if (!isPlainRecord(raw)) return { ok: false };
  if (hasDangerousOwnKey(raw)) return { ok: false, dangerous: true };

  const keys = Object.keys(raw);
  if (keys.length === 0) return { ok: true, kind: 'all' };

  const isStructured = keys.some((k) => MASK_STRUCTURED_KEYS.has(k));
  if (isStructured) {
    for (const k of keys) {
      if (!MASK_STRUCTURED_KEYS.has(k)) return { ok: false };
    }
    let defaultWeight = raw.allow !== undefined ? 0 : 1;
    if (raw.defaultWeight !== undefined) {
      if (!isUnitNum(raw.defaultWeight)) return { ok: false };
      defaultWeight = raw.defaultWeight;
    }
    const allow = raw.allow !== undefined ? parseMask(raw.allow) : null;
    if (allow && (!allow.ok || allow.kind !== 'allow')) return { ok: false };
    const deny = raw.deny !== undefined ? parseMask(raw.deny) : null;
    if (deny && (!deny.ok || deny.kind !== 'allow')) return { ok: false };

    let chMap = null;
    if (raw.channels !== undefined) {
      if (!isPlainRecord(raw.channels) || hasDangerousOwnKey(raw.channels)) return { ok: false };
      chMap = new Map();
      for (const [k, v] of Object.entries(raw.channels)) {
        const parsed = parseMaskValue(v);
        if (parsed === null) return { ok: false };
        chMap.set(k, parsed);
      }
    }

    let jMap = null;
    let jTyped = null;
    if (raw.joints !== undefined) {
      if (raw.joints instanceof Float32Array || raw.joints instanceof Float64Array) {
        for (let i = 0; i < raw.joints.length; i += 1) {
          if (!isUnitNum(raw.joints[i])) return { ok: false };
        }
        jTyped = raw.joints;
      } else if (isPlainRecord(raw.joints) && !hasDangerousOwnKey(raw.joints)) {
        jMap = new Map();
        for (const [k, v] of Object.entries(raw.joints)) {
          const parsed = parseMaskValue(v);
          const idx = Number(k);
          if (parsed === null || !isJointIndex(idx)) return { ok: false };
          jMap.set(idx, parsed);
        }
      } else {
        return { ok: false };
      }
    }
    return { ok: true, kind: 'structured', defaultWeight, allow, deny, chMap, jMap, jTyped };
  }

  // Flat map of channel -> boolean | [0..1].
  const map = new Map();
  let hasPositive = false;
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    const parsed = parseMaskValue(raw[k]);
    if (parsed === null) return { ok: false };
    if (parsed > 0) hasPositive = true;
    map.set(k, parsed);
  }
  return { ok: true, kind: 'flat', map, defaultWeight: hasPositive ? 0 : 1 };
}

function readMaskFactor(mask, channel, jointIndex) {
  if (mask.kind === 'all') return 1;
  if (mask.kind === 'typed') return jointIndex < mask.array.length ? mask.array[jointIndex] : 0;
  if (mask.kind === 'allow') {
    return mask.channels.has(channel) || mask.joints.has(jointIndex) ? 1 : 0;
  }
  if (mask.kind === 'flat') {
    if (mask.map.has(channel)) return mask.map.get(channel);
    return mask.defaultWeight;
  }
  let w = mask.defaultWeight;
  if (mask.allow) {
    w = mask.allow.channels.has(channel) || mask.allow.joints.has(jointIndex) ? 1 : 0;
  }
  if (mask.chMap && mask.chMap.has(channel)) w = mask.chMap.get(channel);
  if (mask.jTyped && jointIndex < mask.jTyped.length) w *= mask.jTyped[jointIndex];
  if (mask.jMap && mask.jMap.has(jointIndex)) w *= mask.jMap.get(jointIndex);
  if (mask.deny && (mask.deny.channels.has(channel) || mask.deny.joints.has(jointIndex))) w = 0;
  return w;
}

function isChainMaskEnabled(mask, channel, indices) {
  if (!indices || indices.length === 0) return false;
  for (let i = 0; i < indices.length; i += 1) {
    if (readMaskFactor(mask, channel, indices[i]) > 0) return true;
  }
  return false;
}

function readBasePoseRotation(basePose, jointIndex) {
  if (basePose === undefined || basePose === null) return { ok: true, vec: null };
  let src = basePose;
  if (isPlainRecord(basePose)) {
    if (basePose.rotations !== undefined) src = basePose.rotations;
    else if (basePose.rotation !== undefined) src = basePose.rotation;
  }
  if (src instanceof Float32Array || src instanceof Float64Array) {
    const off = jointIndex * 3;
    if (off + 2 >= src.length) return { ok: true, vec: null };
    const x = src[off];
    const y = src[off + 1];
    const z = src[off + 2];
    if (!isFiniteNum(x) || !isFiniteNum(y) || !isFiniteNum(z)) return { ok: false };
    return { ok: true, vec: [x, y, z] };
  }
  if (Array.isArray(src)) {
    if (jointIndex >= src.length || src[jointIndex] == null) return { ok: true, vec: null };
    const v = readVec3(src[jointIndex]);
    return v ? { ok: true, vec: v } : { ok: false };
  }
  if (isPlainRecord(src)) {
    const key = String(jointIndex);
    if (!hasOwn(src, key) || src[key] == null) return { ok: true, vec: null };
    const v = readVec3(src[key]);
    return v ? { ok: true, vec: v } : { ok: false };
  }
  return { ok: false };
}

function validateTimeline(timeline) {
  if (!isPlainRecord(timeline) || hasDangerousOwnKey(timeline)) return false;
  const { startMs, activeAtMs, recoverAtMs, endMs, elapsedMs } = timeline;
  if (![startMs, activeAtMs, recoverAtMs, endMs, elapsedMs].every(isFiniteNum)) return false;
  return startMs <= activeAtMs && activeAtMs <= recoverAtMs && recoverAtMs <= endMs && endMs > startMs && elapsedMs >= 0;
}

function validateSurface(surface, allowPreviewGauge) {
  if (!isPlainRecord(surface) || hasDangerousOwnKey(surface)) {
    return { ok: false, reason: 'invalid_surface' };
  }
  let at = null;
  if (surface.at !== undefined) {
    at = readVec3(surface.at);
    if (!at) return { ok: false, reason: 'invalid_surface' };
  }
  if (surface.normal !== undefined && !readVec3(surface.normal)) {
    return { ok: false, reason: 'invalid_surface' };
  }
  if (surface.forward !== undefined && !readVec3(surface.forward)) {
    return { ok: false, reason: 'invalid_surface' };
  }
  const previewOnly = surface.previewGauge === true || surface.kind === 'preview_gauge';
  if (previewOnly && allowPreviewGauge !== true) {
    return { ok: false, reason: 'preview_only_surface' };
  }
  return { ok: true, at, previewOnly, raw: surface };
}

function readDynamicState(binding, ctx) {
  const occupied = new Map();
  readOccupiedHands(binding.occupiedHands, occupied);
  readOccupiedHands(ctx.occupiedHands, occupied);

  const broken = new Set();
  for (const src of [binding.brokenParts, ctx.brokenParts]) {
    if (Array.isArray(src) || src instanceof Set) {
      for (const p of src) {
        const norm = normalizeBrokenPart(p);
        if (norm) broken.add(norm);
      }
    }
  }

  const equipment = toStringSet(binding.equipment);
  for (const item of toStringSet(ctx.equipment)) equipment.add(item);

  const props = toStringSet(binding.props);
  for (const item of toStringSet(ctx.props)) props.add(item);

  return { occupied, broken, equipment, props };
}

function isIntact(anatomy, broken, chainName) {
  if (!anatomy.chains.has(chainName)) return false;
  if (chainName === 'oriented_torso') return !broken.has('torso');
  return !broken.has(chainName);
}

function handIsBlocked(hand, occupied, allowedItem) {
  if (!occupied.has(hand)) return false;
  const occupant = occupied.get(hand);
  return !(allowedItem && occupant === allowedItem);
}

function selectFreeHands(anatomy, dyn, mask, allowedItem, options = EMPTY_OBJECT) {
  const preferredItemHand = options.preferredItemHand === true;
  const preferred = normalizeHand(options.preferredHand);
  const allowOffhand = options.allowOffhand !== false;
  const order = preferred === 'arm_L' ? ['arm_L', 'arm_R'] : ['arm_R', 'arm_L'];
  if (preferred && !allowOffhand) order.length = 1;
  if (preferredItemHand && allowedItem && (allowOffhand || preferred !== 'arm_R')) {
    if (dyn.occupied.get('arm_L') === allowedItem && dyn.occupied.get('arm_R') !== allowedItem) {
      if (order.length === 1) {
        order[0] = 'arm_L';
      } else {
        order[0] = 'arm_L';
        order[1] = 'arm_R';
      }
    }
  }
  const available = [];
  let sawDup = false;
  let sawBrokenChain = false;
  let sawBrokenLimb = false;
  let sawOccupied = false;
  let sawMasked = false;
  for (let i = 0; i < order.length; i += 1) {
    const hand = order[i];
    if (anatomy.duplicateBilateral.has(hand)) {
      sawDup = true;
      continue;
    }
    if (anatomy.brokenChains.has(hand)) {
      sawBrokenChain = true;
      continue;
    }
    if (dyn.broken.has(hand)) {
      sawBrokenLimb = true;
      continue;
    }
    const indices = anatomy.chains.get(hand);
    if (!indices || indices.length === 0) continue;
    if (handIsBlocked(hand, dyn.occupied, allowedItem)) {
      sawOccupied = true;
      continue;
    }
    if (!isChainMaskEnabled(mask, hand, indices)) {
      sawMasked = true;
      continue;
    }
    available.push(hand);
  }
  let failReason = 'missing_hand';
  if (sawDup) failReason = 'duplicate_bilateral_bone';
  else if (sawOccupied) failReason = 'hand_occupied';
  else if (sawMasked) failReason = 'masked_out';
  else if (sawBrokenLimb) failReason = 'broken_limb';
  else if (sawBrokenChain) failReason = 'broken_chain';
  return { available, failReason };
}

function hasPropEvidence(propName, anatomy, dyn, surface, ctx) {
  if (anatomy.sockets.has(propName)) return true;
  if (anatomy.anchors.has(propName)) return true;
  if (dyn.equipment.has(propName)) return true;
  if (dyn.props.has(propName)) return true;
  if (surface && surface.raw && surface.raw.verified !== false && (surface.raw.kind === propName || surface.raw.id === propName) && surface.at) {
    return true;
  }
  if (propName === 'bell' && (ctx.bellBound === true || ctx.hasBell === true)) return true;
  return false;
}

function computeAim(targetVec, eyeY) {
  if (!targetVec) return { hasSpatial: false, nonZero: false, yaw: 0, pitch: 0, dist: 0, ux: 0, uy: 0, uz: 1 };
  const dx = targetVec[0];
  const dy = targetVec[1] - eyeY;
  const dz = targetVec[2];
  const dist = hypot(dx, dy, dz);
  if (dist < 1e-4) return { hasSpatial: true, nonZero: false, yaw: 0, pitch: 0, dist: 0, ux: 0, uy: 0, uz: 1 };
  const horiz = hypot(dx, dz);
  return {
    hasSpatial: true,
    nonZero: true,
    yaw: atan2(dx, dz),
    pitch: -atan2(dy, horiz),
    dist,
    ux: dx / dist,
    uy: dy / dist,
    uz: dz / dist,
  };
}

function isParleyTellContext(ctx) {
  return ctx.activity === 'parley_tell' || ctx.parley === true || ctx.requirePublic === true;
}

function checkGlancePublicity(ctx, surface) {
  if (
    ctx.isPublic === false ||
    ctx.public === false ||
    ctx.private === true ||
    ctx.publicEvidence === false ||
    ctx.visibility === 'private' ||
    surface?.raw?.isPublic === false ||
    surface?.raw?.public === false
  ) {
    return false;
  }
  if (isParleyTellContext(ctx)) {
    return (
      ctx.isPublic === true ||
      ctx.public === true ||
      ctx.publicEvidence === true ||
      surface?.raw?.isPublic === true ||
      surface?.raw?.public === true
    );
  }
  return true;
}

function checkRequestedPropForCheck(ctx, surface) {
  const act = isSafeKey(ctx.activity) ? ctx.activity : null;
  const prop = isSafeKey(ctx.prop) ? ctx.prop : null;
  const reqProp = isSafeKey(ctx.requiresProp) ? ctx.requiresProp : null;
  const anchor = isSafeKey(ctx.anchor) ? ctx.anchor : isSafeKey(ctx.anchorId) ? ctx.anchorId : null;
  const surfKind = isSafeKey(surface?.raw?.kind) ? surface.raw.kind : isSafeKey(surface?.raw?.id) ? surface.raw.id : null;
  const wantsBell =
    act === 'maintain_bell' ||
    prop === 'bell' ||
    reqProp === 'bell' ||
    anchor === 'bell' ||
    surfKind === 'bell' ||
    ctx.requiresBell === true;
  if (wantsBell) return 'bell';
  if (reqProp) return reqProp;
  return null;
}

function evaluateSocialRequirements(key, entry, anatomy, dyn, mask, aim, surface, ctx) {
  if (anatomy.hasImplFilter && !anatomy.implementations.has('social') && !anatomy.implementations.has(key)) {
    return { ok: false, reason: 'unregistered_implementation' };
  }
  if (anatomy.rawArchetype === 'wagon') {
    return { ok: false, reason: 'incompatible_archetype' };
  }
  if (ctx.environment !== undefined && ctx.environment !== null) {
    if (!isSafeKey(ctx.environment)) return { ok: false, reason: 'incompatible_environment' };
  }

  const headOk = isIntact(anatomy, dyn.broken, 'head') && isChainMaskEnabled(mask, 'head', anatomy.chains.get('head'));
  const neckOk = isIntact(anatomy, dyn.broken, 'neck') && isChainMaskEnabled(mask, 'neck', anatomy.chains.get('neck'));
  const torsoOk = isIntact(anatomy, dyn.broken, 'torso') && isChainMaskEnabled(mask, 'torso', anatomy.chains.get('torso'));
  const orientedTorsoOk =
    isIntact(anatomy, dyn.broken, 'oriented_torso') &&
    isChainMaskEnabled(mask, 'torso', anatomy.chains.get('oriented_torso'));
  const jawOk = isIntact(anatomy, dyn.broken, 'jaw') && isChainMaskEnabled(mask, 'jaw', anatomy.chains.get('jaw'));
  const earsOk =
    isIntact(anatomy, dyn.broken, 'ears') &&
    anatomy.earPairs.length >= 2 &&
    !anatomy.duplicateBilateral.has('ears') &&
    isChainMaskEnabled(mask, 'ears', anatomy.chains.get('ears'));
  const appendagesOk =
    isIntact(anatomy, dyn.broken, 'appendages') &&
    isChainMaskEnabled(mask, 'appendages', anatomy.chains.get('appendages'));

  const hasOrientable = headOk || neckOk || orientedTorsoOk;
  const hasAnyOrientableChain =
    anatomy.chains.has('head') || anatomy.chains.has('neck') || anatomy.chains.has('oriented_torso');
  const orientableBroken =
    (anatomy.chains.has('head') && dyn.broken.has('head')) ||
    (anatomy.chains.has('neck') && dyn.broken.has('neck')) ||
    (anatomy.chains.has('oriented_torso') && dyn.broken.has('torso'));
  const orientFailReason = () => (orientableBroken ? 'broken_limb' : hasAnyOrientableChain ? 'masked_out' : 'missing_chain');

  const hands = selectFreeHands(anatomy, dyn, mask, entry.allowedHandItem, {
    preferredItemHand: key === 'horn',
    preferredHand: ctx.preferredHand,
    allowOffhand: ctx.allowOffhand,
  });
  const hasSymbolicTarget = isSafeKey(ctx.targetId) || isSafeKey(ctx.anchorId);
  const targetLost = ctx.targetLost === true;
  const targetVisible = ctx.targetVisible !== false;

  const cap = {
    headOk,
    neckOk,
    torsoOk,
    orientedTorsoOk,
    jawOk,
    earsOk,
    appendagesOk,
    freeHands: hands.available,
    pointing: false,
    prop: null,
  };

  if (key === 'look' || key === 'scan' || key === 'listen' || key === 'sniff' || key === 'nod' || key === 'glance') {
    if (!hasOrientable) return { ok: false, reason: orientFailReason(), missing: ['head', 'neck', 'oriented_torso'] };
  }

  if (key === 'listen' || key === 'sniff') {
    if (ctx.sourceLost === true || targetLost) return { ok: false, reason: 'missing_source' };
    if (aim.hasSpatial && !targetVisible) return { ok: false, reason: 'target_not_visible' };
    return { ok: true, cap };
  }

  if (key === 'scan') {
    return { ok: true, cap };
  }

  if (key === 'look') {
    if (targetLost || !aim.hasSpatial || !aim.nonZero) return { ok: false, reason: 'missing_target' };
    if (!targetVisible) return { ok: false, reason: 'target_not_visible' };
    return { ok: true, cap };
  }

  if (key === 'glance') {
    if (targetLost || !aim.hasSpatial || !aim.nonZero) return { ok: false, reason: 'missing_target' };
    if (!targetVisible) return { ok: false, reason: 'target_not_visible' };
    if (!checkGlancePublicity(ctx, surface)) return { ok: false, reason: 'target_not_public' };
    return { ok: true, cap };
  }

  if (key === 'nod') {
    if (targetLost || (!aim.hasSpatial && !hasSymbolicTarget)) return { ok: false, reason: 'missing_target' };
    if (!targetVisible) return { ok: false, reason: 'target_not_visible' };
    return { ok: true, cap };
  }

  if (key === 'speak') {
    if (!jawOk && hands.available.length === 0) {
      const jawMasked = anatomy.chains.has('jaw') && !dyn.broken.has('jaw') && !jawOk;
      const jawBroken = anatomy.chains.has('jaw') && dyn.broken.has('jaw');
      const reason =
        hands.failReason !== 'missing_hand'
          ? hands.failReason
          : jawMasked
            ? 'masked_out'
            : jawBroken
              ? 'broken_limb'
              : 'missing_chain';
      return { ok: false, reason, missing: ['jaw', 'free_hand'] };
    }
    if (targetLost || (!aim.hasSpatial && !hasSymbolicTarget)) return { ok: false, reason: 'missing_target' };
    if (!targetVisible) return { ok: false, reason: 'target_not_visible' };
    return { ok: true, cap };
  }

  if (key === 'offer') {
    if (hands.available.length === 0) return { ok: false, reason: hands.failReason, missing: ['free_hand'] };
    if (targetLost || !aim.hasSpatial) return { ok: false, reason: 'missing_target' };
    if (!targetVisible) return { ok: false, reason: 'target_not_visible' };
    return { ok: true, cap };
  }

  if (key === 'claim') {
    if (hands.available.length === 0 && !torsoOk && !headOk) {
      const reason = hands.failReason !== 'missing_hand' ? hands.failReason : orientFailReason();
      return { ok: false, reason, missing: ['free_hand', 'torso', 'head'] };
    }
    if (targetLost || !aim.hasSpatial) return { ok: false, reason: 'missing_target' };
    if (!targetVisible) return { ok: false, reason: 'target_not_visible' };
    return { ok: true, cap };
  }

  if (key === 'yield') {
    if (!torsoOk && !headOk && hands.available.length === 0) {
      const reason = hands.failReason !== 'missing_hand' ? hands.failReason : orientFailReason();
      return { ok: false, reason, missing: ['torso', 'head', 'free_hand'] };
    }
    return { ok: true, cap };
  }

  if (key === 'signal') {
    if (hands.available.length === 0 && !appendagesOk) {
      const appMasked = anatomy.chains.has('appendages') && !dyn.broken.has('appendages') && !appendagesOk;
      const reason = hands.failReason !== 'missing_hand' ? hands.failReason : appMasked ? 'masked_out' : 'missing_chain';
      return { ok: false, reason, missing: ['free_hand', 'appendages'] };
    }
    if (targetLost) return { ok: false, reason: 'missing_target' };
    if (aim.hasSpatial && !targetVisible) return { ok: false, reason: 'target_not_visible' };
    if (ctx.targetVisible === false) return { ok: false, reason: 'target_not_visible' };
    const pointRequired =
      ctx.point === true || ctx.requireTarget === true || ctx.intent === 'point' || ctx.activity === 'dispatch';
    if (pointRequired && (!aim.hasSpatial || !aim.nonZero)) {
      return { ok: false, reason: 'missing_target' };
    }
    cap.pointing = aim.hasSpatial && aim.nonZero && targetVisible;
    return { ok: true, cap };
  }

  if (key === 'horn') {
    if (hands.available.length === 0) return { ok: false, reason: hands.failReason, missing: ['free_hand'] };
    const hasHeadOrJaw =
      isIntact(anatomy, dyn.broken, 'head') || isIntact(anatomy, dyn.broken, 'jaw');
    if (!hasHeadOrJaw) {
      return {
        ok: false,
        reason: dyn.broken.has('head') || dyn.broken.has('jaw') ? 'broken_limb' : 'missing_chain',
        missing: ['head', 'jaw'],
      };
    }
    if (!HORN_SOCKETS.some((s) => anatomy.sockets.has(s))) {
      return { ok: false, reason: 'missing_socket', missing: HORN_SOCKETS };
    }
    if (!dyn.equipment.has('horn')) {
      return { ok: false, reason: 'missing_equipment', missing: ['horn'] };
    }
    if (ctx.publicEvidence === false) {
      return { ok: false, reason: 'missing_evidence' };
    }
    return { ok: true, cap };
  }

  if (key === 'check') {
    if (hands.available.length === 0) return { ok: false, reason: hands.failReason, missing: ['free_hand'] };
    if (!hasOrientable) return { ok: false, reason: orientFailReason(), missing: ['head', 'neck', 'oriented_torso'] };
    const reqProp = checkRequestedPropForCheck(ctx, surface);
    cap.prop = reqProp;
    if (reqProp === 'bell') {
      const denied =
        ctx.hasBell === false ||
        ctx.bellPresent === false ||
        ctx.bellBound === false ||
        ctx.propPresent === false ||
        ctx.publicEvidence === false ||
        surface?.raw?.verified === false;
      if (denied || !hasPropEvidence('bell', anatomy, dyn, surface, ctx)) {
        return { ok: false, reason: 'missing_bell', missing: ['bell'] };
      }
    } else if (reqProp) {
      const denied = ctx.propPresent === false || ctx.publicEvidence === false || surface?.raw?.verified === false;
      if (denied || !hasPropEvidence(reqProp, anatomy, dyn, surface, ctx)) {
        return { ok: false, reason: 'missing_prop', missing: [reqProp] };
      }
    }
    if (targetLost || !aim.hasSpatial) return { ok: false, reason: 'missing_target' };
    if (!targetVisible) return { ok: false, reason: 'target_not_visible' };
    if (ctx.reachable === false || (isFiniteNum(ctx.maxReachM) && aim.dist > ctx.maxReachM)) {
      return { ok: false, reason: 'target_unreachable' };
    }
    return { ok: true, cap };
  }

  if (key === 'parley') {
    if (hands.available.length === 0) return { ok: false, reason: hands.failReason, missing: ['free_hand'] };
    const hasHeadOrOriented = headOk || orientedTorsoOk;
    if (!hasHeadOrOriented) return { ok: false, reason: orientFailReason(), missing: ['head', 'oriented_torso'] };
    if (targetLost || (!aim.hasSpatial && !hasSymbolicTarget)) return { ok: false, reason: 'missing_target' };
    if (!targetVisible) return { ok: false, reason: 'target_not_visible' };
    return { ok: true, cap };
  }

  return { ok: false, reason: 'unsupported_solver' };
}

function pickFallback(entry, reason, anatomy, dyn, mask, aim, surface, ctx) {
  const list =
    entry.key === 'glance' && reason === 'target_not_public' && isParleyTellContext(ctx)
      ? ['parley', ...entry.fallbacks]
      : entry.fallbacks;
  const visited = new Set([entry.key]);
  for (let i = 0; i < list.length; i += 1) {
    const cand = list[i];
    if (visited.has(cand)) continue;
    visited.add(cand);
    const candEntry = creatureVocabulary.get(cand);
    if (!candEntry) continue;
    if (candEntry.solver !== 'social') return cand;
    const check = evaluateSocialRequirements(cand, candEntry, anatomy, dyn, mask, aim, surface, ctx);
    if (check.ok) return cand;
  }
  return null;
}

function resolveBaseClip(entry, requested, ctx, archetype) {
  const chosen = requested !== undefined && requested !== null ? requested : entry.baseClip;
  if (!isSafeKey(chosen)) {
    const reason = typeof chosen === 'string' && DANGEROUS_KEYS.has(chosen) ? 'dangerous_key' : 'invalid_base_clip';
    return { ok: false, reason };
  }
  const normalized = hasOwn(creatureVocabulary.aliases, chosen) ? creatureVocabulary.aliases[chosen] : chosen;
  const baseEntry = creatureVocabulary.base[normalized];
  if (!baseEntry) return { ok: false, reason: 'invalid_base_clip' };
  if (ctx.environment !== undefined && ctx.environment !== null) {
    const aquaticLegacy = (normalized === 'walk' || normalized === 'run') && archetype === 'aquatic' && ctx.environment === 'water';
    if (!aquaticLegacy && !baseEntry.environments.includes('any') && !baseEntry.environments.includes(ctx.environment)) {
      return { ok: false, reason: 'incompatible_environment' };
    }
  }
  return { ok: true, baseClip: normalized };
}

function computeEnvelope(key, phase, u) {
  if (key === 'glance') {
    if (phase === 'enter') return smooth(min(1, u * 1.45));
    if (phase === 'exit') return smooth(max(0, 1 - u * 1.35));
    return 1;
  }
  if (phase === 'enter') return smooth(u);
  if (phase === 'exit') return smooth(1 - u);
  return 1;
}

function createEmitter(anatomy, mask, inputWeight) {
  const activeChannels = new Set();
  const usedChains = new Set();
  const usedHands = [];

  const emitJoint = (idx, channel, rx, ry, rz) => {
    if (anatomy.lowerBody.has(idx)) return false;
    const m = readMaskFactor(mask, channel, idx);
    if (m <= 0) return false;
    const w = inputWeight * m;
    stageDelta(idx, channel, rx, ry, rz, w > 0 ? w : 1);
    activeChannels.add(channel);
    return true;
  };

  const emitChain = (chainName, channel, rx, ry, rz, distribute = true) => {
    const list = anatomy.chains.get(chainName);
    if (!list || list.length === 0) return false;
    let totalShare = 0;
    const shares = [];
    for (let i = 0; i < list.length; i += 1) {
      const idx = list[i];
      if (anatomy.lowerBody.has(idx) || readMaskFactor(mask, channel, idx) <= 0) {
        shares[i] = 0;
        continue;
      }
      const j = anatomy.joints[idx];
      const s = distribute ? (j?.neckShare ?? j?.share ?? 1) : 1;
      shares[i] = s;
      totalShare += s;
    }
    if (totalShare <= 0) return false;
    let wrote = false;
    for (let i = 0; i < list.length; i += 1) {
      if (shares[i] <= 0) continue;
      const frac = distribute ? shares[i] / totalShare : 1;
      if (emitJoint(list[i], channel, rx * frac, ry * frac, rz * frac)) wrote = true;
    }
    if (wrote) usedChains.add(chainName);
    return wrote;
  };

  const emitGaze = (cap, yaw, pitch, roll, weights, allowTorso = false) => {
    const parts = [];
    if (cap.headOk && weights.head > 0) parts.push({ chain: 'head', ch: 'head', w: weights.head, isHead: true });
    if (cap.neckOk && weights.neck > 0) parts.push({ chain: 'neck', ch: 'neck', w: weights.neck, isHead: false });
    if (parts.length === 0 && cap.orientedTorsoOk) {
      parts.push({ chain: 'oriented_torso', ch: 'torso', w: 1, isHead: true });
    } else if (allowTorso && cap.torsoOk && weights.torso > 0) {
      parts.push({ chain: 'torso', ch: 'torso', w: weights.torso, isHead: false });
    }
    let sum = 0;
    for (let i = 0; i < parts.length; i += 1) sum += parts[i].w;
    if (sum <= 0) return false;
    let wrote = false;
    for (let i = 0; i < parts.length; i += 1) {
      const p = parts[i];
      const frac = p.w / sum;
      const rz = weights.rollHeadOnly ? (p.isHead ? roll : 0) : roll * frac;
      if (emitChain(p.chain, p.ch, pitch * frac, yaw * frac, rz, true)) wrote = true;
    }
    return wrote;
  };

  const emitArm = (hand, upper, lower) => {
    const list = anatomy.chains.get(hand);
    if (!list || list.length === 0) return false;
    let wrote = false;
    if (emitJoint(list[0], hand, upper[0], upper[1], upper[2])) wrote = true;
    if (list.length > 1 && lower) {
      if (emitJoint(list[1], hand, lower[0], lower[1], lower[2])) wrote = true;
    }
    if (list.length > 2 && lower) {
      if (emitJoint(list[2], hand, lower[0] * 0.25, lower[1] * 0.25, lower[2] * 0.25)) wrote = true;
    }
    if (wrote) {
      usedChains.add(hand);
      if (!usedHands.includes(hand)) usedHands.push(hand);
    }
    return wrote;
  };

  const emitEars = (tiltDir, h, env, phase, u) => {
    const pairs = anatomy.earPairs;
    if (!pairs || pairs.length < 2) return false;
    const early = phase === 'enter' ? smooth(min(1, u * 1.45)) : env;
    const flick = 0.04 * sin(3 * TAU * h);
    let wrote = false;
    for (let i = 0; i < pairs.length; i += 1) {
      const { idx, side } = pairs[i];
      const lead = side === tiltDir ? early : env;
      const gain = side === tiltDir ? 1 : 0.6;
      const rx = -0.14 * gain * lead;
      const ry = (tiltDir * 0.26 * gain + side * flick) * lead;
      const rz = side * (0.24 * gain + 0.03 * flick) * lead;
      if (emitJoint(idx, 'ears', rx, ry, rz)) wrote = true;
    }
    if (wrote) usedChains.add('ears');
    return wrote;
  };

  return { activeChannels, usedChains, usedHands, emitJoint, emitChain, emitGaze, emitArm, emitEars };
}

function handSide(hand) {
  return hand === 'arm_L' ? -1 : 1;
}

function armAimRoll(ux, side) {
  const raw = asin(clamp(ux, -0.95, 0.95));
  return side > 0 ? clamp(raw, -0.32, 0.98) : clamp(raw, -0.98, 0.32);
}

function emitPrimitivePose(key, cap, anatomy, aim, phase, u, env, em, substitutions) {
  const h = phase === 'enter' ? 0 : phase === 'exit' ? 1 : u;
  const yaw = clamp(aim.yaw, -1.8, 1.8);
  const pitch = clamp(aim.pitch, -0.65, 0.72);
  const sideDir = aim.hasSpatial && abs(aim.yaw) > 0.05 ? Math.sign(aim.yaw) : 1;

  if (key === 'look') {
    em.emitGaze(cap, yaw * env, (pitch - 0.02) * env, 0, { head: 0.62, neck: 0.38, rollHeadOnly: true });
    return;
  }

  if (key === 'scan') {
    const center = aim.hasSpatial ? clamp(aim.yaw * 0.35, -0.25, 0.25) : 0;
    const sweep = cos(TAU * h);
    const rx = (-0.06 + 0.04 * sin(2 * TAU * h)) * env;
    const ry = (center + 0.56 * sweep) * env;
    const rz = 0.05 * sin(TAU * h) * env;
    em.emitGaze(cap, ry, rx, rz, { head: 0.62, neck: 0.38, rollHeadOnly: true });
    return;
  }

  if (key === 'listen') {
    const targetYaw = aim.hasSpatial ? clamp(aim.yaw * 0.65, -0.85, 0.85) : 0.22;
    const twitch = 0.015 * sin(TAU * h);
    em.emitGaze(
      cap,
      targetYaw * env,
      (-0.08 + twitch) * env,
      (sideDir * 0.24) * env,
      { head: 0.68, neck: 0.32, rollHeadOnly: true }
    );
    if (cap.earsOk) em.emitEars(sideDir, h, env, phase, u);
    return;
  }

  if (key === 'sniff') {
    const basePitch = aim.hasSpatial ? clamp(pitch + 0.16, 0.20, 0.62) : 0.44;
    const pulse = pow(max(0, sin(3 * PI * h)), 2);
    const noseYaw = (aim.hasSpatial ? clamp(aim.yaw * 0.6, -0.75, 0.75) : 0) + 0.14 * sin(TAU * h);
    em.emitGaze(
      cap,
      noseYaw * env,
      (basePitch - 0.09 * pulse) * env,
      0.03 * sin(TAU * h) * env,
      { head: 0.58, neck: 0.42, rollHeadOnly: true }
    );
    if (cap.appendagesOk) {
      const list = anatomy.chains.get('appendages');
      if (list) {
        for (let i = 0; i < list.length; i += 1) {
          const s = anatomy.joints[list[i]]?.side || (i % 2 === 0 ? -1 : 1);
          em.emitJoint(list[i], 'appendages', (0.12 - 0.10 * pulse) * env, s * 0.08 * sin(2 * TAU * h) * env, 0);
        }
        em.usedChains.add('appendages');
      }
    }
    return;
  }

  if (key === 'speak') {
    const syllable = min(
      1,
      0.55 * pow(max(0, sin(3 * PI * h)), 2) + 0.45 * pow(max(0, sin(5 * PI * h + 0.4)), 4)
    );
    if (cap.jawOk) {
      const jawRx = min(0.38, 0.04 + 0.28 * syllable) * env;
      em.emitChain('jaw', 'jaw', jawRx, 0, 0, false);
    } else if (cap.freeHands.length > 0) {
      substitutions.push('jaw->free_hand');
    }
    if (cap.headOk || cap.neckOk) {
      const accent = 0.06 * sin(2 * TAU * h);
      em.emitGaze(
        cap,
        (aim.hasSpatial ? clamp(aim.yaw * 0.85, -0.8, 0.8) : 0) * env,
        ((aim.hasSpatial ? clamp(pitch, -0.35, 0.35) : 0) + accent) * env,
        0.05 * sin(TAU * h) * env,
        { head: 0.72, neck: 0.28, rollHeadOnly: true }
      );
    }
    if (cap.freeHands.length > 0) {
      const hand = cap.freeHands[0];
      const s = handSide(hand);
      const amp = cap.jawOk ? 1.0 : 1.25;
      const beat = sin(TAU * h);
      const subBeat = sin(2 * TAU * h);
      em.emitArm(
        hand,
        [(-0.62 - 0.14 * amp * beat) * env, s * (-0.18 + 0.10 * amp * subBeat) * env, s * (0.24 + 0.10 * amp * beat) * env],
        [(-0.72 + 0.16 * amp * beat) * env, 0, s * (0.14 + 0.06 * amp * subBeat) * env]
      );
    }
    return;
  }

  if (key === 'nod') {
    const dip = sin(PI * h);
    em.emitGaze(
      cap,
      (aim.hasSpatial ? clamp(aim.yaw * 0.85, -0.8, 0.8) : 0) * env,
      ((aim.hasSpatial ? clamp(pitch, -0.3, 0.3) : 0) - 0.04 + 0.36 * dip) * env,
      0,
      { head: 0.75, neck: 0.25, rollHeadOnly: true }
    );
    return;
  }

  if (key === 'offer') {
    const hand = cap.freeHands[0];
    const s = handSide(hand);
    const pulse = sin(PI * h);
    const rz = armAimRoll(aim.ux, s);
    em.emitArm(
      hand,
      [(-0.92 + 0.22 * clamp(pitch, -0.4, 0.4) - 0.06 * pulse) * env, s * -0.10 * env, rz * env],
      [(-0.36 - 0.06 * pulse) * env, s * 0.22 * env, s * 0.08 * env]
    );
    if (cap.headOk) {
      em.emitGaze(
        { headOk: true, neckOk: false, orientedTorsoOk: false, torsoOk: false },
        clamp(aim.yaw * 0.7, -0.55, 0.55) * env,
        (clamp(pitch * 0.5, -0.25, 0.25) + 0.08) * env,
        0,
        { head: 1, neck: 0, rollHeadOnly: true }
      );
    }
    if (cap.torsoOk) {
      em.emitChain('torso', 'torso', 0.08 * env, clamp(aim.yaw * 0.22, -0.20, 0.20) * env, 0, true);
    }
    return;
  }

  if (key === 'claim') {
    const sway = 0.02 * sin(TAU * h);
    const hasHand = cap.freeHands.length > 0;
    let guardSide = -sideDir;
    if (hasHand) {
      const hand = cap.freeHands[0];
      const s = handSide(hand);
      guardSide = -s;
      em.emitArm(
        hand,
        [(-0.68 - 0.04 * sway) * env, s * 0.28 * env, s * -0.34 * env],
        [-0.95 * env, s * 0.16 * env, s * -0.26 * env]
      );
    }
    if (cap.torsoOk) {
      em.emitChain('torso', 'torso', 0.14 * env, (guardSide * 0.14 + sway) * env, 0, true);
    }
    if (cap.headOk) {
      em.emitGaze(
        { headOk: true, neckOk: false, orientedTorsoOk: false, torsoOk: false },
        clamp(aim.yaw * 0.65, -0.5, 0.5) * env,
        (0.14 + 0.03 * sway) * env,
        0,
        { head: 1, neck: 0, rollHeadOnly: true }
      );
    }
    return;
  }

  if (key === 'yield') {
    const away = aim.hasSpatial && abs(aim.yaw) > 0.05 ? -Math.sign(aim.yaw) : 1;
    if (cap.freeHands.length > 0) {
      const hand = cap.freeHands[0];
      const s = handSide(hand);
      em.emitArm(
        hand,
        [0.28 * env, s * -0.10 * env, s * 0.20 * env],
        [-0.42 * env, 0, s * 0.10 * env]
      );
    }
    if (cap.torsoOk) {
      em.emitChain('torso', 'torso', -0.06 * env, away * 0.24 * env, away * 0.06 * env, true);
    }
    if (cap.headOk || cap.neckOk) {
      em.emitGaze(
        cap,
        away * 0.34 * env,
        0.18 * env,
        -away * 0.08 * env,
        { head: 0.68, neck: 0.32, rollHeadOnly: true }
      );
    }
    return;
  }

  if (key === 'signal') {
    if (cap.freeHands.length > 0) {
      const hand = cap.freeHands[0];
      const s = handSide(hand);
      if (cap.pointing) {
        const thrust = 0.08 * sin(TAU * h);
        const pointRx = clamp(atan2(-max(0.05, aim.uz), -aim.uy), -1.52, -0.45);
        const pointRz = armAimRoll(aim.ux, s);
        em.emitArm(
          hand,
          [(pointRx - thrust) * env, clamp(aim.yaw * 0.18, -0.35, 0.35) * env, pointRz * env],
          [-0.10 * env, 0, 0]
        );
        if (cap.headOk) {
          em.emitGaze(
            { headOk: true, neckOk: false, orientedTorsoOk: false, torsoOk: false },
            clamp(aim.yaw * 0.72, -0.55, 0.55) * env,
            clamp(pitch * 0.55, -0.3, 0.3) * env,
            0,
            { head: 1, neck: 0, rollHeadOnly: true }
          );
        }
        if (cap.torsoOk) {
          em.emitChain('torso', 'torso', 0.04 * env, clamp(aim.yaw * 0.24, -0.22, 0.22) * env, 0, true);
        }
      } else {
        // Non-directional vertical rally raise: strictly zero horizontal yaw/aim.
        const wave = sin(2 * TAU * h);
        em.emitArm(
          hand,
          [-1.42 * env, 0, s * (0.28 + 0.14 * wave) * env],
          [-0.18 * env, 0, s * 0.10 * wave * env]
        );
        if (cap.headOk) {
          em.emitGaze(
            { headOk: true, neckOk: false, orientedTorsoOk: false, torsoOk: false },
            0,
            -0.10 * env,
            0,
            { head: 1, neck: 0, rollHeadOnly: true }
          );
        }
        if (cap.torsoOk) {
          em.emitChain('torso', 'torso', -0.04 * env, 0, 0, true);
        }
      }
    } else if (cap.appendagesOk) {
      const list = anatomy.chains.get('appendages');
      const wave = sin(2 * TAU * h);
      if (list) {
        for (let i = 0; i < list.length; i += 1) {
          const s = anatomy.joints[list[i]]?.side || (i % 2 === 0 ? -1 : 1);
          const ay = cap.pointing ? clamp(aim.yaw * 0.45, -0.5, 0.5) * env : 0;
          em.emitJoint(list[i], 'appendages', (-0.52 - 0.18 * wave) * env, ay, s * 0.22 * env);
        }
        em.usedChains.add('appendages');
      }
    }
    return;
  }

  if (key === 'horn') {
    const hand = cap.freeHands[0];
    const s = handSide(hand);
    const quiver = 0.02 * sin(3 * TAU * h);
    em.emitArm(
      hand,
      [-1.18 * env, s * -0.26 * env, s * -0.22 * env],
      [(-1.24 + quiver) * env, s * 0.18 * env, s * -0.28 * env]
    );
    if (cap.headOk || cap.neckOk) {
      em.emitGaze(
        cap,
        (aim.hasSpatial ? clamp(aim.yaw * 0.35, -0.35, 0.35) : 0) * env,
        (-0.28 - 0.04 * sin(PI * h)) * env,
        0,
        { head: 0.65, neck: 0.35, rollHeadOnly: true }
      );
    }
    if (cap.jawOk) {
      em.emitChain('jaw', 'jaw', 0.08 * env, 0, 0, false);
    }
    if (cap.torsoOk) {
      em.emitChain('torso', 'torso', -0.09 * env, 0, 0, true);
    }
    return;
  }

  if (key === 'check') {
    const hand = cap.freeHands[0];
    const s = handSide(hand);
    const rawTap = pow(max(0, sin(2 * TAU * h)), 2);
    const tap = cap.prop === 'bell' ? rawTap : rawTap * 0.5;
    const rz = armAimRoll(aim.ux * 0.75, s);
    em.emitArm(
      hand,
      [clamp(-0.78 + 0.35 * clamp(pitch, -0.45, 0.45) - 0.14 * tap, -1.45, -0.20) * env, s * -0.14 * env, rz * env],
      [(-0.68 - 0.28 * tap) * env, 0, s * (-0.08 + 0.06 * tap) * env]
    );
    em.emitGaze(
      cap,
      clamp(aim.yaw * 0.72, -0.65, 0.65) * env,
      clamp(pitch * 0.7, -0.35, 0.45) * env,
      -s * 0.12 * env,
      { head: 0.66, neck: 0.34, rollHeadOnly: true }
    );
    if (cap.torsoOk) {
      em.emitChain('torso', 'torso', 0.10 * env, clamp(aim.yaw * 0.20, -0.18, 0.18) * env, 0, true);
    }
    return;
  }

  if (key === 'parley') {
    const breathe = sin(TAU * h);
    for (let i = 0; i < cap.freeHands.length; i += 1) {
      const hand = cap.freeHands[i];
      const s = handSide(hand);
      em.emitArm(
        hand,
        [(-0.86 - 0.04 * breathe) * env, s * 0.16 * env, s * (0.48 + 0.03 * breathe) * env],
        [(-0.98 + 0.04 * breathe) * env, s * 0.20 * env, s * 0.26 * env]
      );
    }
    if (cap.headOk || cap.orientedTorsoOk) {
      em.emitGaze(
        { headOk: cap.headOk, neckOk: false, orientedTorsoOk: cap.orientedTorsoOk, torsoOk: false },
        (aim.hasSpatial ? clamp(aim.yaw * 0.7, -0.55, 0.55) : 0) * env,
        ((aim.hasSpatial ? clamp(pitch * 0.4, -0.25, 0.25) : 0) - 0.04) * env,
        0,
        { head: 1, neck: 0, rollHeadOnly: true }
      );
    }
    if (cap.torsoOk) {
      em.emitChain('torso', 'torso', -0.03 * env, (aim.hasSpatial ? clamp(aim.yaw * 0.16, -0.16, 0.16) : 0) * env, 0, true);
    }
    return;
  }

  if (key === 'glance') {
    const dart = 1 + 0.06 * sin(PI * h);
    em.emitGaze(
      cap,
      clamp(aim.yaw * dart, -2.0, 2.0) * env,
      (clamp(pitch * 0.65, -0.35, 0.35) + 0.04) * env,
      (-sideDir * 0.11) * env,
      { head: 0.72, neck: 0.28, rollHeadOnly: true }
    );
  }
}

function defaultRoleForChannel(channel) {
  if (channel === 'arm_L' || channel === 'arm_R' || channel === 'appendages') return 'limb';
  if (channel === 'ears') return 'ear';
  return channel;
}

/**
 * Sample finite bind-relative additive joint deltas for a social, perception,
 * or watch/tool primitive.
 *
 * @param {object} input
 * @param {string} input.key Canonical primitive key (or safe binding alias).
 * @param {object} input.binding Indexed or named joint/chain binding with optional limits, sockets, equipment, occupiedHands, brokenParts.
 * @param {Array|Float32Array|Float64Array|object|null} input.basePose Current base joint rotations (optional/neutral if null).
 * @param {'enter'|'hold'|'exit'} input.phase Active three-phase stage.
 * @param {number} input.u Normalized phase progress in `[0, 1]`.
 * @param {number} input.weight Requested blend weight in `[0, 1]`.
 * @param {Array|Set|Float32Array|Float64Array|object|null} input.mask Channel or per-joint weight mask.
 * @param {Array|object|null} [input.targetLocal] Target position in actor-local space.
 * @param {object|null} [input.surface] Verified local contact surface evidence.
 * @param {object|null} [input.timeline] Optional read-only action timeline bounds.
 * @param {object|null} [input.context] Optional visibility, publicity, occupancy, and prop flags.
 * @param {string|null} [input.baseClip] Optional base clip override.
 * @param {{ add: (jointIndex: number, rx: number, ry: number, rz: number, weight: number) => void }} out Reusable delta sink.
 * @returns {Readonly<object>} Frozen sample summary or rejection record.
 */
export function sampleSocialPose(input, out) {
  resetStage();

  if (!isPlainRecord(input)) return reject(null, 'invalid_input');
  const inputHazard = hasOwnAccessorOrThenable(input);
  if (inputHazard === 'dangerous') return reject(null, 'dangerous_key');
  if (inputHazard !== null) return reject(null, 'invalid_input');

  const rawKey = input.key;
  if (typeof rawKey === 'string' && DANGEROUS_KEYS.has(rawKey)) return reject(rawKey, 'dangerous_key');
  if (!isSafeKey(rawKey)) return reject(rawKey, 'invalid_request');

  if (!out || typeof out !== 'object' || typeof out.add !== 'function') {
    return reject(rawKey, 'invalid_output');
  }

  for (const k of Object.keys(input)) {
    if (!ALLOWED_INPUT_KEYS.has(k)) return reject(rawKey, 'invalid_input');
  }

  const { phase, u, weight, binding, basePose, mask, targetLocal, surface, timeline, context } = input;
  if (typeof phase !== 'string' || !PHASE_SET.has(phase) || !isUnitNum(u)) {
    return reject(rawKey, 'invalid_phase');
  }
  if (!isUnitNum(weight)) return reject(rawKey, 'invalid_weight');

  if (context !== undefined && context !== null) {
    if (!isPlainRecord(context)) return reject(rawKey, 'invalid_context');
    const ctxHazard = hasOwnAccessorOrThenable(context);
    if (ctxHazard === 'dangerous') return reject(rawKey, 'dangerous_key');
    if (ctxHazard !== null) return reject(rawKey, 'invalid_context');
  }
  const ctx = context ?? EMPTY_OBJECT;

  if (!isPlainRecord(binding)) return reject(rawKey, 'invalid_binding');
  if (hasDangerousOwnKey(binding)) return reject(rawKey, 'dangerous_key');
  if (typeof binding.then === 'function') return reject(rawKey, 'invalid_binding');

  // Validate alias safety and resolve canonical key.
  let canonical = rawKey;
  if (!SOCIAL_KEYS.has(rawKey) || (isPlainRecord(binding.aliases) && hasOwn(binding.aliases, rawKey)) || (isPlainRecord(ctx.aliases) && hasOwn(ctx.aliases, rawKey))) {
    let extraAliases = null;
    if (isPlainRecord(binding.aliases) || isPlainRecord(ctx.aliases)) {
      if ((isPlainRecord(binding.aliases) && hasDangerousOwnKey(binding.aliases)) ||
          (isPlainRecord(ctx.aliases) && hasDangerousOwnKey(ctx.aliases))) {
        return reject(rawKey, 'dangerous_key');
      }
      extraAliases = { ...(isPlainRecord(binding.aliases) ? binding.aliases : EMPTY_OBJECT), ...(isPlainRecord(ctx.aliases) ? ctx.aliases : EMPTY_OBJECT) };
    }
    const aliasRes = creatureVocabulary.resolveAlias(rawKey, extraAliases);
    if (!aliasRes.ok) return reject(rawKey, aliasRes.reason);
    canonical = aliasRes.key;
  }

  const entry = creatureVocabulary.get(canonical);
  if (!entry) return reject(rawKey, 'unknown_action');
  if (entry.solver !== 'social') return reject(rawKey, 'unsupported_solver');

  const parsedMask = parseMask(mask);
  if (!parsedMask.ok) return reject(rawKey, parsedMask.dangerous ? 'dangerous_key' : 'invalid_mask');

  if (basePose !== undefined && basePose !== null) {
    const validBaseType =
      Array.isArray(basePose) ||
      basePose instanceof Float32Array ||
      basePose instanceof Float64Array ||
      isPlainRecord(basePose);
    if (!validBaseType) return reject(rawKey, 'invalid_base_pose');
    if (isPlainRecord(basePose) && hasDangerousOwnKey(basePose)) return reject(rawKey, 'dangerous_key');
  }

  if (timeline !== undefined && timeline !== null && !validateTimeline(timeline)) {
    return reject(rawKey, 'invalid_timeline');
  }

  let parsedSurface = null;
  if (surface !== undefined && surface !== null) {
    parsedSurface = validateSurface(surface, ctx.allowPreviewGauge === true);
    if (!parsedSurface.ok) return reject(rawKey, parsedSurface.reason);
  }

  let targetVec = null;
  if (targetLocal !== undefined && targetLocal !== null) {
    targetVec = readVec3(targetLocal);
    if (!targetVec) return reject(rawKey, 'invalid_target');
  } else if (parsedSurface?.at) {
    targetVec = parsedSurface.at;
  }

  const anatomy = parseAnatomy(binding);
  if (!anatomy) return reject(rawKey, 'invalid_binding');

  const requestedBaseClip = input.baseClip ?? (isPlainRecord(basePose) ? basePose.clip : undefined);
  const baseRes = resolveBaseClip(entry, requestedBaseClip, ctx, anatomy.archetype);
  if (!baseRes.ok) return reject(rawKey, baseRes.reason);

  const dyn = readDynamicState(binding, ctx);
  const eyeY = anatomy.eyeHeight ?? (isFiniteNum(ctx.eyeHeight) ? ctx.eyeHeight : 0);
  const aim = computeAim(targetVec, eyeY);

  const evalRes = evaluateSocialRequirements(canonical, entry, anatomy, dyn, parsedMask, aim, parsedSurface, ctx);
  if (!evalRes.ok) {
    const fb = pickFallback(entry, evalRes.reason, anatomy, dyn, parsedMask, aim, parsedSurface, ctx);
    return reject(rawKey, evalRes.reason, fb, evalRes.missing);
  }

  const env = computeEnvelope(canonical, phase, u);
  const em = createEmitter(anatomy, parsedMask, weight);
  const substitutions = [];

  // Stage with env=1 when checking whether at least one unmasked joint survives.
  const active = env > 0 && weight > 0;
  const sampleEnv = active ? env : 1;
  emitPrimitivePose(canonical, evalRes.cap, anatomy, aim, phase, u, sampleEnv, em, substitutions);

  if (stageLen === 0) {
    const fb = pickFallback(entry, 'masked_out', anatomy, dyn, parsedMask, aim, parsedSurface, ctx);
    return reject(rawKey, 'masked_out', fb);
  }

  sortStageByIndex();

  // Validate basePose and clamp all staged deltas in place BEFORE touching `out.add`.
  for (let i = 0; i < stageLen; i += 1) {
    const idx = STAGE_IDX[i];
    const ch = STAGE_CH[i];
    const baseRead = readBasePoseRotation(basePose, idx);
    if (!baseRead.ok) return reject(rawKey, 'invalid_base_pose');
    const joint = anatomy.joints[idx];
    const lim = joint?.limits ?? jointLimits(joint?.name ?? defaultRoleForChannel(ch), Boolean(joint?.main));
    const [cx, cy, cz] = clampToLimits(STAGE_RX[i], STAGE_RY[i], STAGE_RZ[i], lim, baseRead.vec);
    if (!isFiniteNum(cx) || !isFiniteNum(cy) || !isFiniteNum(cz) || !isFiniteNum(STAGE_W[i])) {
      return reject(rawKey, 'invalid_input');
    }
    STAGE_RX[i] = cx;
    STAGE_RY[i] = cy;
    STAGE_RZ[i] = cz;
    STAGE_W[i] = active ? STAGE_W[i] : 0;
  }

  const usedJoints = [];
  try {
    if (active) {
      for (let i = 0; i < stageLen; i += 1) {
        out.add(STAGE_IDX[i], STAGE_RX[i], STAGE_RY[i], STAGE_RZ[i], STAGE_W[i]);
        usedJoints.push(STAGE_IDX[i]);
      }
    }
  } finally {
    resetStage();
  }

  const channels = [...em.activeChannels].sort(
    (a, b) => (CHANNEL_ORDER.get(a) ?? 99) - (CHANNEL_ORDER.get(b) ?? 99)
  );
  const usedChains = [...em.usedChains];
  const usedHands = [...em.usedHands];
  const writtenCount = usedJoints.length;

  return freeze({
    ok: true,
    key: canonical,
    resolvedFrom: rawKey,
    baseClip: baseRes.baseClip,
    phase,
    u,
    envelope: env,
    done: entry.mode === 'once' && phase === 'exit' && u >= 1,
    mode: entry.mode,
    layer: entry.layer,
    priority: entry.priority,
    channels: freeze(channels),
    usedChains: freeze(usedChains),
    usedHands: freeze(usedHands),
    usedJoints: freeze(usedJoints),
    writtenCount,
    substitutions: freeze(substitutions),
    pointing: evalRes.cap.pointing,
    previewOnly: Boolean(parsedSurface?.previewOnly),
  });
}

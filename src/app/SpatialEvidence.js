/**
 * @file src/app/SpatialEvidence.js
 * Revision-scoped spatial evidence facade backed by SpatialWorld (Turn 20 WP-20P).
 *
 * Provides:
 * - Strict, bounded, revision-invalidated line-of-sight checks (`check`) compatible
 *   with `worldPorts.spatial`, `ResidentScene`, `SeedQuestRuntimeAdapter`, and
 *   `CampSimulation` (`sightProbe`, safe when called unbound).
 * - Actual placement-transformed (`scale -> rotate -> translate`) AABB/OBB sweep
 *   probes (`createSweepProbe`) for `ActuatorSweep` / `FixtureBindings` /
 *   `PackWorldHydrator`, enforcing same-domain, same-floor, self-exclusion,
 *   neighbor preservation, unloaded/unknown fail-closed semantics, and mid-sweep
 *   revision stability.
 * - Single-transition invalidation (`invalidate`, `subscribe`) and active route
 *   revalidation (`revalidatePath`, `revalidateActivePaths`) so door closures,
 *   domain switches, plant stage changes, and zone mount/unmount revoke cached
 *   sight, sweep probes, and stale paths together.
 */

import { SpatialDomainId } from '../physics/SurfaceTypes.js';
import {
  DEFAULT_LAYER_MASK,
  aabbOverlaps,
  closestPointsSegmentLocalBox,
  computeColliderWorldAabb,
  normalizeQuat,
  quatInverseRotateVec3,
  quatRotateVec3,
  raycastLocalBox,
  sweepCapsuleAgainstLocalBox,
  yawToQuat,
} from '../physics/SpatialWorld.js';

const PARSED_PLACEMENT = Symbol('parsed_spatial_placement');
const ACCESSOR = Symbol('spatial_accessor');
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const IDENTITY_AXES = Object.freeze([
  Object.freeze({ x: 1, y: 0, z: 0 }),
  Object.freeze({ x: 0, y: 1, z: 0 }),
  Object.freeze({ x: 0, y: 0, z: 1 }),
]);
const DEFAULT_MAX_SIGHT_CACHE = 1024;
const DEFAULT_MAX_PROBE_CACHE = 256;
const DEFAULT_EYE_HEIGHT_M = 1.25;
const DEFAULT_MAX_PATH_SEGMENTS = 180;
const DEFAULT_CAPSULE_RADIUS_M = 0.28;
const DEFAULT_CAPSULE_HEIGHT_M = 1.75;
const PATH_BOTTOM_CLEARANCE_M = 0.08;
const MAX_COMPOUND_DEPTH = 16;
const MAX_IGNORE_IDS = 128;
const SAT_EPS = 1e-7;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isFiniteNum = value => typeof value === 'number' && Number.isFinite(value);
const isSafeInt = value => typeof value === 'number' && Number.isSafeInteger(value);
const cleanZero = value => (value === 0 ? 0 : value);

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object' || DANGEROUS_KEYS.has(key)) return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return undefined;
  if (!hasOwn(desc, 'value')) return ACCESSOR;
  return desc.enumerable ? desc.value : undefined;
}

function hasDangerousOwnKey(obj) {
  if (!obj || typeof obj !== 'object') return false;
  const keys = Reflect.ownKeys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    if (typeof keys[i] === 'string' && DANGEROUS_KEYS.has(keys[i])) return true;
  }
  return false;
}

function readPlainQuery(raw) {
  if (!isPlainRecord(raw)) return null;
  const keys = Reflect.ownKeys(raw);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[k] = desc.value;
  }
  return out;
}

function readPoint(raw, allowDefaultY = false) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const x = readOwnData(raw, 'x');
  const y = readOwnData(raw, 'y');
  const z = readOwnData(raw, 'z');
  if (x === ACCESSOR || y === ACCESSOR || z === ACCESSOR) return null;
  if (!isFiniteNum(x) || !isFiniteNum(z)) return null;
  const effY = y === undefined && allowDefaultY ? 0 : y;
  if (!isFiniteNum(effY)) return null;
  const domainId = readOwnData(raw, 'domainId');
  const floorId = readOwnData(raw, 'floorId');
  if (domainId === ACCESSOR || floorId === ACCESSOR) return null;
  return {
    x: cleanZero(x),
    y: cleanZero(effY),
    z: cleanZero(z),
    domainId: isSafeInt(domainId) ? domainId : undefined,
    floorId: isSafeInt(floorId) ? floorId : undefined,
  };
}

function readVec3Array(raw) {
  if (!Array.isArray(raw) || raw.length !== 3) return null;
  const out = [0, 0, 0];
  for (let i = 0; i < 3; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(raw, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    if (!isFiniteNum(desc.value)) return null;
    out[i] = cleanZero(desc.value);
  }
  return out;
}

function readPositiveScale(raw) {
  if (typeof raw === 'number') {
    if (!isFiniteNum(raw) || raw <= 0) return null;
    const s = cleanZero(raw);
    return [s, s, s];
  }
  if (Array.isArray(raw)) {
    const v = readVec3Array(raw);
    if (!v || v[0] <= 0 || v[1] <= 0 || v[2] <= 0) return null;
    return v;
  }
  if (raw && typeof raw === 'object') {
    const x = readOwnData(raw, 'x');
    const y = readOwnData(raw, 'y');
    const z = readOwnData(raw, 'z');
    if (!isFiniteNum(x) || !isFiniteNum(y) || !isFiniteNum(z) || x <= 0 || y <= 0 || z <= 0) return null;
    return [cleanZero(x), cleanZero(y), cleanZero(z)];
  }
  return null;
}

function canonicalQuat(raw) {
  if (!raw || typeof raw !== 'object') return null;
  let x;
  let y;
  let z;
  let w;
  if (Array.isArray(raw)) {
    if (raw.length !== 4) return null;
    const vals = [];
    for (let i = 0; i < 4; i += 1) {
      const desc = Object.getOwnPropertyDescriptor(raw, i);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value') || !isFiniteNum(desc.value)) return null;
      vals.push(desc.value);
    }
    [x, y, z, w] = vals;
  } else {
    x = readOwnData(raw, 'x');
    y = readOwnData(raw, 'y');
    z = readOwnData(raw, 'z');
    w = readOwnData(raw, 'w');
    if (!isFiniteNum(x) || !isFiniteNum(y) || !isFiniteNum(z) || !isFiniteNum(w)) return null;
  }
  const len = Math.hypot(x, y, z, w);
  if (!Number.isFinite(len) || len < 1e-12) return null;
  let nx = x / len;
  let ny = y / len;
  let nz = z / len;
  let nw = w / len;
  if (nw < 0 || (nw === 0 && (nx < 0 || (nx === 0 && (ny < 0 || (ny === 0 && nz < 0)))))) {
    nx = -nx;
    ny = -ny;
    nz = -nz;
    nw = -nw;
  }
  return Object.freeze({ x: cleanZero(nx), y: cleanZero(ny), z: cleanZero(nz), w: cleanZero(nw) });
}

function isIdentityQuat(q) {
  return Math.abs(q.x) < 1e-12 && Math.abs(q.y) < 1e-12 && Math.abs(q.z) < 1e-12;
}

function quatAxes(q) {
  if (isIdentityQuat(q)) return IDENTITY_AXES;
  return Object.freeze([
    Object.freeze(quatRotateVec3(q, 1, 0, 0, { x: 0, y: 0, z: 0 })),
    Object.freeze(quatRotateVec3(q, 0, 1, 0, { x: 0, y: 0, z: 0 })),
    Object.freeze(quatRotateVec3(q, 0, 0, 1, { x: 0, y: 0, z: 0 })),
  ]);
}

function quantizeQuatComponent(v) {
  if (Math.abs(v) < 1e-12) return 0;
  return cleanZero(Math.round(v * 1e10) / 1e10);
}

function addIdToSet(set, value) {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return true;
    set.add(trimmed);
    return set.size <= MAX_IGNORE_IDS;
  }
  if (isSafeInt(value)) {
    set.add(value);
    return set.size <= MAX_IGNORE_IDS;
  }
  return false;
}

function collectIdSet(raw, target) {
  if (raw === undefined || raw === null) return true;
  if (typeof raw === 'string' || typeof raw === 'number') {
    return addIdToSet(target, raw);
  }
  if (raw instanceof Set) {
    for (const item of raw) {
      if (!addIdToSet(target, item)) return false;
    }
    return true;
  }
  if (Array.isArray(raw)) {
    if (raw.length > MAX_IGNORE_IDS) return false;
    for (let i = 0; i < raw.length; i += 1) {
      const desc = Object.getOwnPropertyDescriptor(raw, i);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
      if (!addIdToSet(target, desc.value)) return false;
    }
    return true;
  }
  return false;
}

function encodeIdSet(set) {
  if (!set || set.size === 0) return '';
  const items = [];
  for (const id of set) {
    items.push(typeof id === 'number' ? `n:${id}` : `s:${JSON.stringify(id)}`);
  }
  items.sort(compareCodePoint);
  return items.join(',');
}

function readOptionalSafeIntField(obj, name) {
  const val = readOwnData(obj, name);
  if (val === ACCESSOR) return { ok: false, value: undefined };
  if (val === undefined) return { ok: true, value: undefined };
  if (!isSafeInt(val)) return { ok: false, value: undefined };
  return { ok: true, value: val };
}

function invalidPlacement(reason) {
  return Object.freeze({ present: true, valid: false, reason });
}

function missingPlacement() {
  return Object.freeze({ present: false, valid: false, reason: 'missing_placement' });
}

/**
 * Parses and validates a trusted 3D placement transform (`scale -> rotate -> translate`),
 * domain/floor scope, and self-exclusion IDs from a placement object or `buildCtx`.
 *
 * Returns `{ present: false, valid: false, reason }` when no position/placement is given,
 * and `{ present: true, valid: false, reason }` when an explicit placement is incomplete,
 * non-finite, has an accessor property, or fails scale/orientation/domain validation.
 */
export function parsePlacementTransform(source, extra = undefined) {
  if (source && typeof source === 'object' && source[PARSED_PLACEMENT] === true) {
    return source;
  }
  if (source === undefined || source === null) {
    return source === null ? invalidPlacement('invalid_placement') : missingPlacement();
  }
  if (typeof source !== 'object' || Array.isArray(source)) {
    return invalidPlacement('invalid_placement');
  }
  const hasPlacementProp = hasOwn(source, 'placement');
  const hasTransformProp = hasOwn(source, 'transform');
  const rawPlacement = hasPlacementProp ? readOwnData(source, 'placement') : undefined;
  const rawTransform = hasTransformProp ? readOwnData(source, 'transform') : undefined;
  if (rawPlacement === ACCESSOR || rawTransform === ACCESSOR) {
    return invalidPlacement('invalid_placement');
  }
  if ((hasPlacementProp && rawPlacement === null) || (hasTransformProp && rawTransform === null)) {
    return invalidPlacement('invalid_placement');
  }
  if (rawPlacement && typeof rawPlacement === 'object' && rawPlacement[PARSED_PLACEMENT] === true && !extra &&
      !hasOwn(source, 'hostId') && !hasOwn(source, 'ownerId') &&
      !hasOwn(source, 'buildingId') && !hasOwn(source, 'placementId')) {
    return rawPlacement;
  }

  let container = null;
  let outer = source;
  if (rawPlacement !== undefined) {
    if (typeof rawPlacement !== 'object' || Array.isArray(rawPlacement)) {
      return invalidPlacement('invalid_placement');
    }
    container = rawPlacement;
  } else if (rawTransform !== undefined) {
    if (typeof rawTransform !== 'object' || Array.isArray(rawTransform)) {
      return invalidPlacement('invalid_placement');
    }
    container = rawTransform;
  } else {
    const rawPos = readOwnData(source, 'position');
    const rawX = readOwnData(source, 'x');
    const rawY = readOwnData(source, 'y');
    const rawZ = readOwnData(source, 'z');
    if (rawPos === ACCESSOR || rawX === ACCESSOR || rawY === ACCESSOR || rawZ === ACCESSOR) {
      return invalidPlacement('invalid_placement');
    }
    if (rawPos === undefined && rawX === undefined && rawY === undefined && rawZ === undefined) {
      return missingPlacement();
    }
    container = source;
    outer = extra && typeof extra === 'object' ? extra : {};
  }

  if (hasDangerousOwnKey(container)) {
    return invalidPlacement('dangerous_property');
  }

  const posField = readOwnData(container, 'position');
  if (posField === ACCESSOR) return invalidPlacement('invalid_placement');
  let position = null;
  if (posField !== undefined) {
    if (Array.isArray(posField)) {
      const arr = readVec3Array(posField);
      position = arr ? { x: arr[0], y: arr[1], z: arr[2] } : null;
    } else {
      const pt = readPoint(posField, false);
      position = pt ? { x: pt.x, y: pt.y, z: pt.z } : null;
    }
  } else {
    const pt = readPoint(container, false);
    position = pt ? { x: pt.x, y: pt.y, z: pt.z } : null;
  }
  if (!position) {
    return invalidPlacement('missing_placement_position');
  }

  const rawInnerScale = readOwnData(container, 'scale');
  const rawOuterScale = container === outer ? undefined : readOwnData(outer, 'scale');
  if (rawInnerScale === ACCESSOR || rawOuterScale === ACCESSOR) {
    return invalidPlacement('invalid_scale');
  }
  const scaleSource = rawInnerScale !== undefined ? rawInnerScale : (rawOuterScale !== undefined ? rawOuterScale : 1);
  const scale = readPositiveScale(scaleSource);
  if (!scale) {
    return invalidPlacement('invalid_scale');
  }
  if (rawInnerScale !== undefined && rawOuterScale !== undefined) {
    const outerScale = readPositiveScale(rawOuterScale);
    if (!outerScale ||
        Math.abs(scale[0] - outerScale[0]) > 1e-9 ||
        Math.abs(scale[1] - outerScale[1]) > 1e-9 ||
        Math.abs(scale[2] - outerScale[2]) > 1e-9) {
      return invalidPlacement('conflicting_scale');
    }
  }
  const uniformScale = Math.abs(scale[0] - scale[1]) <= 1e-12 && Math.abs(scale[1] - scale[2]) <= 1e-12
    ? scale[0]
    : null;

  const rawOrient = readOwnData(container, 'orientation');
  const rawYaw = readOwnData(container, 'yaw') ?? (container === outer ? undefined : readOwnData(outer, 'yaw'));
  if (rawOrient === ACCESSOR || rawYaw === ACCESSOR) {
    return invalidPlacement('invalid_orientation');
  }
  let orientation = IDENTITY_QUAT;
  if (rawOrient !== undefined) {
    orientation = canonicalQuat(rawOrient);
    if (!orientation) return invalidPlacement('invalid_orientation');
  } else if (rawYaw !== undefined) {
    if (!isFiniteNum(rawYaw)) return invalidPlacement('invalid_orientation');
    orientation = canonicalQuat(yawToQuat(rawYaw));
    if (!orientation) return invalidPlacement('invalid_orientation');
  }

  const innerDom = readOptionalSafeIntField(container, 'domainId');
  const outerDom = container === outer ? { ok: true, value: undefined } : readOptionalSafeIntField(outer, 'domainId');
  if (!innerDom.ok || !outerDom.ok) return invalidPlacement('invalid_domain');
  if (innerDom.value !== undefined && outerDom.value !== undefined && innerDom.value !== outerDom.value) {
    return invalidPlacement('conflicting_domain');
  }
  const domainId = innerDom.value ?? outerDom.value ?? SpatialDomainId.OVERWORLD;

  const innerFloor = readOptionalSafeIntField(container, 'floorId');
  const outerFloor = container === outer ? { ok: true, value: undefined } : readOptionalSafeIntField(outer, 'floorId');
  if (!innerFloor.ok || !outerFloor.ok) return invalidPlacement('invalid_floor');
  if (innerFloor.value !== undefined && outerFloor.value !== undefined && innerFloor.value !== outerFloor.value) {
    return invalidPlacement('conflicting_floor');
  }
  const floorId = innerFloor.value ?? outerFloor.value ?? 0;

  const rawMask = readOwnData(container, 'layerMask');
  if (rawMask === ACCESSOR || (rawMask !== undefined && !isSafeInt(rawMask))) {
    return invalidPlacement('invalid_layer_mask');
  }
  const layerMask = rawMask !== undefined ? (rawMask | 0) : DEFAULT_LAYER_MASK;

  const excludeSelfRaw = readOwnData(container, 'excludeSelf');
  if (excludeSelfRaw === ACCESSOR || (excludeSelfRaw !== undefined && typeof excludeSelfRaw !== 'boolean')) {
    return invalidPlacement('invalid_placement');
  }
  const excludeSelf = excludeSelfRaw !== false;

  const ignoreOwnerIds = new Set();
  const ignoreColliderIds = new Set();
  if (excludeSelf) {
    for (const src of [container, outer]) {
      for (const field of ['ownerId', 'hostId', 'buildingId', 'placementId']) {
        const val = readOwnData(src, field);
        if (val === ACCESSOR || !addIdToSet(ignoreOwnerIds, val)) {
          return invalidPlacement('invalid_exclusion');
        }
      }
      const cid = readOwnData(src, 'colliderId');
      if (cid === ACCESSOR || !addIdToSet(ignoreColliderIds, cid)) {
        return invalidPlacement('invalid_exclusion');
      }
    }
  }
  for (const field of ['ignoreOwnerIds', 'excludeOwnerIds', 'ignoreOwnerId']) {
    const val = readOwnData(container, field);
    if (val === ACCESSOR || !collectIdSet(val, ignoreOwnerIds)) {
      return invalidPlacement('invalid_exclusion');
    }
  }
  for (const field of ['ignoreColliderIds', 'excludeColliderIds']) {
    const val = readOwnData(container, field);
    if (val === ACCESSOR || !collectIdSet(val, ignoreColliderIds)) {
      return invalidPlacement('invalid_exclusion');
    }
  }

  const ignoreKey = `o:[${encodeIdSet(ignoreOwnerIds)}]|c:[${encodeIdSet(ignoreColliderIds)}]`;
  const key = JSON.stringify([
    position.x,
    position.y,
    position.z,
    quantizeQuatComponent(orientation.x),
    quantizeQuatComponent(orientation.y),
    quantizeQuatComponent(orientation.z),
    quantizeQuatComponent(orientation.w),
    scale[0],
    scale[1],
    scale[2],
    domainId,
    floorId,
    layerMask,
  ]);
  const identity = isIdentityQuat(orientation);
  const axes = quatAxes(orientation);

  return Object.freeze({
    [PARSED_PLACEMENT]: true,
    present: true,
    valid: true,
    reason: null,
    position: Object.freeze(position),
    scale: Object.freeze(scale),
    uniformScale,
    orientation,
    isIdentity: identity,
    axes,
    domainId,
    floorId,
    layerMask,
    ignoreOwnerIds,
    ignoreColliderIds,
    ignoreKey,
    key,
  });
}

function obbOverlapsObb(aC, aU, aE, bC, bU, bE) {
  const r00 = aU[0].x * bU[0].x + aU[0].y * bU[0].y + aU[0].z * bU[0].z;
  const r01 = aU[0].x * bU[1].x + aU[0].y * bU[1].y + aU[0].z * bU[1].z;
  const r02 = aU[0].x * bU[2].x + aU[0].y * bU[2].y + aU[0].z * bU[2].z;
  const r10 = aU[1].x * bU[0].x + aU[1].y * bU[0].y + aU[1].z * bU[0].z;
  const r11 = aU[1].x * bU[1].x + aU[1].y * bU[1].y + aU[1].z * bU[1].z;
  const r12 = aU[1].x * bU[2].x + aU[1].y * bU[2].y + aU[1].z * bU[2].z;
  const r20 = aU[2].x * bU[0].x + aU[2].y * bU[0].y + aU[2].z * bU[0].z;
  const r21 = aU[2].x * bU[1].x + aU[2].y * bU[1].y + aU[2].z * bU[1].z;
  const r22 = aU[2].x * bU[2].x + aU[2].y * bU[2].y + aU[2].z * bU[2].z;

  const ar00 = Math.abs(r00) + SAT_EPS;
  const ar01 = Math.abs(r01) + SAT_EPS;
  const ar02 = Math.abs(r02) + SAT_EPS;
  const ar10 = Math.abs(r10) + SAT_EPS;
  const ar11 = Math.abs(r11) + SAT_EPS;
  const ar12 = Math.abs(r12) + SAT_EPS;
  const ar20 = Math.abs(r20) + SAT_EPS;
  const ar21 = Math.abs(r21) + SAT_EPS;
  const ar22 = Math.abs(r22) + SAT_EPS;

  const dx = bC.x - aC.x;
  const dy = bC.y - aC.y;
  const dz = bC.z - aC.z;
  const t0 = dx * aU[0].x + dy * aU[0].y + dz * aU[0].z;
  const t1 = dx * aU[1].x + dy * aU[1].y + dz * aU[1].z;
  const t2 = dx * aU[2].x + dy * aU[2].y + dz * aU[2].z;

  const a0 = aE.x;
  const a1 = aE.y;
  const a2 = aE.z;
  const b0 = bE.x;
  const b1 = bE.y;
  const b2 = bE.z;

  if (Math.abs(t0) > a0 + b0 * ar00 + b1 * ar01 + b2 * ar02) return false;
  if (Math.abs(t1) > a1 + b0 * ar10 + b1 * ar11 + b2 * ar12) return false;
  if (Math.abs(t2) > a2 + b0 * ar20 + b1 * ar21 + b2 * ar22) return false;

  if (Math.abs(t0 * r00 + t1 * r10 + t2 * r20) > a0 * ar00 + a1 * ar10 + a2 * ar20 + b0) return false;
  if (Math.abs(t0 * r01 + t1 * r11 + t2 * r21) > a0 * ar01 + a1 * ar11 + a2 * ar21 + b1) return false;
  if (Math.abs(t0 * r02 + t1 * r12 + t2 * r22) > a0 * ar02 + a1 * ar12 + a2 * ar22 + b2) return false;

  if (Math.abs(t2 * r10 - t1 * r20) > a1 * ar20 + a2 * ar10 + b1 * ar02 + b2 * ar01) return false;
  if (Math.abs(t2 * r11 - t1 * r21) > a1 * ar21 + a2 * ar11 + b0 * ar02 + b2 * ar00) return false;
  if (Math.abs(t2 * r12 - t1 * r22) > a1 * ar22 + a2 * ar12 + b0 * ar01 + b1 * ar00) return false;

  if (Math.abs(t0 * r20 - t2 * r00) > a0 * ar20 + a2 * ar00 + b1 * ar12 + b2 * ar11) return false;
  if (Math.abs(t0 * r21 - t2 * r01) > a0 * ar21 + a2 * ar01 + b0 * ar12 + b2 * ar10) return false;
  if (Math.abs(t0 * r22 - t2 * r02) > a0 * ar22 + a2 * ar02 + b0 * ar11 + b1 * ar10) return false;

  if (Math.abs(t1 * r00 - t0 * r10) > a0 * ar10 + a1 * ar00 + b1 * ar22 + b2 * ar21) return false;
  if (Math.abs(t1 * r01 - t0 * r11) > a0 * ar11 + a1 * ar01 + b0 * ar22 + b2 * ar20) return false;
  if (Math.abs(t1 * r02 - t0 * r12) > a0 * ar12 + a1 * ar02 + b0 * ar21 + b1 * ar20) return false;

  return true;
}

function isColliderIgnored(col, ownerId, ignoreOwnerIds, ignoreColliderIds) {
  if (ignoreColliderIds && ignoreColliderIds.size > 0 && ignoreColliderIds.has(col.id)) return true;
  if (ignoreOwnerIds && ignoreOwnerIds.size > 0) {
    if (ownerId !== undefined && ownerId !== null && ignoreOwnerIds.has(ownerId)) return true;
    if (col.id !== undefined && col.id !== null && ignoreOwnerIds.has(col.id) &&
        (col.ownerId === undefined || col.ownerId === col.id)) {
      return true;
    }
  }
  return false;
}

function testCapsuleVsWorldObb(col, obbCenter, obbQuat, obbHalf) {
  const bc = col.baseCenter;
  if (!bc) return null;
  const r = Math.max(0.01, Number(col.capsule?.radius ?? 0.3));
  const h = Math.max(r * 2, Number(col.capsule?.height ?? 1.75));
  if (!Number.isFinite(r) || !Number.isFinite(h)) return null;
  const yA = bc.y + r;
  const yB = bc.y + Math.max(r, h - r);
  const locA = quatInverseRotateVec3(obbQuat, bc.x - obbCenter.x, yA - obbCenter.y, bc.z - obbCenter.z, { x: 0, y: 0, z: 0 });
  const locB = quatInverseRotateVec3(obbQuat, bc.x - obbCenter.x, yB - obbCenter.y, bc.z - obbCenter.z, { x: 0, y: 0, z: 0 });
  const res = closestPointsSegmentLocalBox(locA.x, locA.y, locA.z, locB.x, locB.y, locB.z, obbHalf.x, obbHalf.y, obbHalf.z);
  return res.dist <= r + 1e-6;
}

function testObbAgainstCollider(col, worldAabb, worldCenter, axes, halfExtents, quat, isIdentity, filter, depth, seen, inheritedOwner, inheritedFloor) {
  if (!col || typeof col !== 'object' || depth > MAX_COMPOUND_DEPTH) return false;
  if (seen.has(col)) return false;
  seen.add(col);
  if (col.enabled === false || col.isTrigger === true) return false;

  const colDomain = Number.isInteger(col.domainId) ? col.domainId : SpatialDomainId.OVERWORLD;
  if (colDomain !== filter.domainId) return false;

  const mask = typeof col.layerMask === 'number' && Number.isFinite(col.layerMask) ? (col.layerMask | 0) : DEFAULT_LAYER_MASK;
  if ((mask & filter.layerMask) === 0) return false;

  const ownerId = col.ownerId !== undefined ? col.ownerId : inheritedOwner;
  if (isColliderIgnored(col, ownerId, filter.ignoreOwnerIds, filter.ignoreColliderIds)) return false;

  const colFloor = Number.isInteger(col.floorId) ? col.floorId : inheritedFloor;
  if (col.kind === 'compound') {
    if (!Array.isArray(col.children) || col.children.length === 0) return false;
    const outerAabb = col._worldAabb ?? computeColliderWorldAabb(col);
    if (!aabbOverlaps(worldAabb, outerAabb)) return false;
    for (let i = 0; i < col.children.length; i += 1) {
      const hit = testObbAgainstCollider(
        col.children[i], worldAabb, worldCenter, axes, halfExtents, quat, isIdentity,
        filter, depth + 1, seen, ownerId, colFloor,
      );
      if (hit === true || hit === null) return hit;
    }
    return false;
  }

  if (colFloor !== filter.floorId) return false;

  const colAabb = col._worldAabb ?? computeColliderWorldAabb(col);
  if (!aabbOverlaps(worldAabb, colAabb)) return false;

  if (col.kind === 'aabb') {
    if (isIdentity) return true;
    const b = col.bounds ?? colAabb;
    const bC = { x: 0.5 * (b.min.x + b.max.x), y: 0.5 * (b.min.y + b.max.y), z: 0.5 * (b.min.z + b.max.z) };
    const bE = { x: 0.5 * (b.max.x - b.min.x), y: 0.5 * (b.max.y - b.min.y), z: 0.5 * (b.max.z - b.min.z) };
    return obbOverlapsObb(worldCenter, axes, halfExtents, bC, IDENTITY_AXES, bE);
  }
  if (col.kind === 'obb' && col.bounds?.center && col.bounds?.halfExtents) {
    const bQ = normalizeQuat(col.bounds.orientation);
    const bAxes = quatAxes(bQ);
    return obbOverlapsObb(worldCenter, axes, halfExtents, col.bounds.center, bAxes, col.bounds.halfExtents);
  }
  if (col.kind === 'capsule') {
    return testCapsuleVsWorldObb(col, worldCenter, quat, halfExtents);
  }
  return null;
}

function raycastCapsule(origin, unitDir, maxDist, col) {
  const bc = col.baseCenter;
  if (!bc) return null;
  const r = Math.max(0.01, Number(col.capsule?.radius ?? 0.3));
  const h = Math.max(r * 2, Number(col.capsule?.height ?? 1.75));
  const yA = bc.y + r;
  const yB = bc.y + Math.max(r, h - r);
  const ox = origin.x - bc.x;
  const oz = origin.z - bc.z;
  const c2 = ox * ox + oz * oz - r * r;
  if (c2 <= 0 && origin.y >= yA && origin.y <= yB) return true;
  const a2 = unitDir.x * unitDir.x + unitDir.z * unitDir.z;
  if (a2 > 1e-12) {
    const b2 = ox * unitDir.x + oz * unitDir.z;
    const disc = b2 * b2 - a2 * c2;
    if (disc >= 0) {
      const t = (-b2 - Math.sqrt(disc)) / a2;
      if (t >= 0 && t <= maxDist) {
        const hy = origin.y + unitDir.y * t;
        if (hy >= yA && hy <= yB) return true;
      }
    }
  }
  for (const cy of [yA, yB]) {
    const oy = origin.y - cy;
    const b3 = ox * unitDir.x + oy * unitDir.y + oz * unitDir.z;
    const c3 = ox * ox + oy * oy + oz * oz - r * r;
    const disc = b3 * b3 - c3;
    if (disc < 0) continue;
    const t = c3 <= 0 ? 0 : -b3 - Math.sqrt(disc);
    if (t >= 0 && t <= maxDist) return true;
  }
  return false;
}

function rayHitsCollider(col, origin, unitDir, maxDist, rayAabb, filter, depth, seen, inheritedOwner, inheritedFloor) {
  if (!col || typeof col !== 'object' || depth > MAX_COMPOUND_DEPTH) return false;
  if (seen.has(col)) return false;
  seen.add(col);
  if (col.enabled === false || col.isTrigger === true) return false;

  const colDomain = Number.isInteger(col.domainId) ? col.domainId : SpatialDomainId.OVERWORLD;
  if (colDomain !== filter.domainId) return false;

  const mask = typeof col.layerMask === 'number' && Number.isFinite(col.layerMask) ? (col.layerMask | 0) : DEFAULT_LAYER_MASK;
  if ((mask & filter.layerMask) === 0) return false;

  const ownerId = col.ownerId !== undefined ? col.ownerId : inheritedOwner;
  if (isColliderIgnored(col, ownerId, filter.ignoreOwnerIds, filter.ignoreColliderIds)) return false;

  const colFloor = Number.isInteger(col.floorId) ? col.floorId : inheritedFloor;
  if (col.kind === 'compound') {
    if (!Array.isArray(col.children) || col.children.length === 0) return false;
    const outerAabb = col._worldAabb ?? computeColliderWorldAabb(col);
    if (!aabbOverlaps(rayAabb, outerAabb)) return false;
    for (let i = 0; i < col.children.length; i += 1) {
      const hit = rayHitsCollider(
        col.children[i], origin, unitDir, maxDist, rayAabb,
        filter, depth + 1, seen, ownerId, colFloor,
      );
      if (hit === true || hit === null) return hit;
    }
    return false;
  }

  if (filter.floorId !== null && colFloor !== filter.floorId) return false;

  const colAabb = col._worldAabb ?? computeColliderWorldAabb(col);
  if (!aabbOverlaps(rayAabb, colAabb)) return false;

  if (col.kind === 'aabb') {
    const b = col.bounds ?? colAabb;
    const cx = 0.5 * (b.min.x + b.max.x);
    const cy = 0.5 * (b.min.y + b.max.y);
    const cz = 0.5 * (b.min.z + b.max.z);
    const ex = 0.5 * (b.max.x - b.min.x);
    const ey = 0.5 * (b.max.y - b.min.y);
    const ez = 0.5 * (b.max.z - b.min.z);
    return raycastLocalBox(origin.x - cx, origin.y - cy, origin.z - cz, unitDir.x, unitDir.y, unitDir.z, maxDist, ex, ey, ez) !== null;
  }
  if (col.kind === 'obb' && col.bounds?.center && col.bounds?.halfExtents) {
    const c = col.bounds.center;
    const e = col.bounds.halfExtents;
    const q = normalizeQuat(col.bounds.orientation);
    const locO = quatInverseRotateVec3(q, origin.x - c.x, origin.y - c.y, origin.z - c.z, { x: 0, y: 0, z: 0 });
    const locD = quatInverseRotateVec3(q, unitDir.x, unitDir.y, unitDir.z, { x: 0, y: 0, z: 0 });
    return raycastLocalBox(locO.x, locO.y, locO.z, locD.x, locD.y, locD.z, maxDist, e.x, e.y, e.z) !== null;
  }
  if (col.kind === 'capsule') {
    return raycastCapsule(origin, unitDir, maxDist, col);
  }
  return null;
}

function sweepHitsCollider(col, baseCenter, radius, height, delta, sweptAabb, filter, depth, seen, inheritedOwner, inheritedFloor) {
  if (!col || typeof col !== 'object' || depth > MAX_COMPOUND_DEPTH) return null;
  if (seen.has(col)) return null;
  seen.add(col);
  if (col.enabled === false || col.isTrigger === true) return null;

  const colDomain = Number.isInteger(col.domainId) ? col.domainId : SpatialDomainId.OVERWORLD;
  if (colDomain !== filter.domainId) return null;

  const mask = typeof col.layerMask === 'number' && Number.isFinite(col.layerMask) ? (col.layerMask | 0) : DEFAULT_LAYER_MASK;
  if ((mask & filter.layerMask) === 0) return null;

  const ownerId = col.ownerId !== undefined ? col.ownerId : inheritedOwner;
  if (isColliderIgnored(col, ownerId, filter.ignoreOwnerIds, filter.ignoreColliderIds)) return null;

  const colFloor = Number.isInteger(col.floorId) ? col.floorId : inheritedFloor;
  if (col.kind === 'compound') {
    if (!Array.isArray(col.children) || col.children.length === 0) return null;
    const outerAabb = col._worldAabb ?? computeColliderWorldAabb(col);
    if (!aabbOverlaps(sweptAabb, outerAabb)) return null;
    for (let i = 0; i < col.children.length; i += 1) {
      const hit = sweepHitsCollider(
        col.children[i], baseCenter, radius, height, delta, sweptAabb,
        filter, depth + 1, seen, ownerId, colFloor,
      );
      if (hit) return hit;
    }
    return null;
  }

  if (filter.floorId !== null && colFloor !== filter.floorId) return null;

  const colAabb = col._worldAabb ?? computeColliderWorldAabb(col);
  if (!aabbOverlaps(sweptAabb, colAabb)) return null;

  const segAy = baseCenter.y + radius;
  const segBy = baseCenter.y + Math.max(radius, height - radius);

  if (col.kind === 'aabb') {
    const b = col.bounds ?? colAabb;
    const cx = 0.5 * (b.min.x + b.max.x);
    const cy = 0.5 * (b.min.y + b.max.y);
    const cz = 0.5 * (b.min.z + b.max.z);
    const ex = 0.5 * (b.max.x - b.min.x);
    const ey = 0.5 * (b.max.y - b.min.y);
    const ez = 0.5 * (b.max.z - b.min.z);
    const hit = sweepCapsuleAgainstLocalBox(
      baseCenter.x - cx, segAy - cy, baseCenter.z - cz,
      baseCenter.x - cx, segBy - cy, baseCenter.z - cz,
      radius, delta.x, delta.y, delta.z, ex, ey, ez,
    );
    return hit ? { status: 'blocked', colliderId: col.id ?? null } : null;
  }
  if (col.kind === 'obb' && col.bounds?.center && col.bounds?.halfExtents) {
    const c = col.bounds.center;
    const e = col.bounds.halfExtents;
    const q = normalizeQuat(col.bounds.orientation);
    const locA = quatInverseRotateVec3(q, baseCenter.x - c.x, segAy - c.y, baseCenter.z - c.z, { x: 0, y: 0, z: 0 });
    const locB = quatInverseRotateVec3(q, baseCenter.x - c.x, segBy - c.y, baseCenter.z - c.z, { x: 0, y: 0, z: 0 });
    const locD = quatInverseRotateVec3(q, delta.x, delta.y, delta.z, { x: 0, y: 0, z: 0 });
    const hit = sweepCapsuleAgainstLocalBox(
      locA.x, locA.y, locA.z, locB.x, locB.y, locB.z,
      radius, locD.x, locD.y, locD.z, e.x, e.y, e.z,
    );
    return hit ? { status: 'blocked', colliderId: col.id ?? null } : null;
  }
  if (col.kind === 'capsule' && col.baseCenter) {
    const bc = col.baseCenter;
    const r = Math.max(0.01, Number(col.capsule?.radius ?? 0.3));
    const h = Math.max(r * 2, Number(col.capsule?.height ?? 1.75));
    const hit = sweepCapsuleAgainstLocalBox(
      baseCenter.x - bc.x, segAy - (bc.y + h * 0.5), baseCenter.z - bc.z,
      baseCenter.x - bc.x, segBy - (bc.y + h * 0.5), baseCenter.z - bc.z,
      radius, delta.x, delta.y, delta.z, r, h * 0.5, r,
    );
    return hit ? { status: 'blocked', colliderId: col.id ?? null } : null;
  }
  return { status: 'unverified', colliderId: col.id ?? null };
}

function readSwRev(sw) {
  if (!sw || typeof sw !== 'object' || sw._disposed) return null;
  return isSafeInt(sw.revision) ? sw.revision : null;
}

function setBounded(map, key, value, maxSize) {
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  while (map.size > maxSize) {
    const oldest = map.keys().next().value;
    map.delete(oldest);
  }
}

/**
 * Creates a revision-scoped spatial evidence port compatible with `worldPorts.spatial`.
 * Every returned method is bound via closure so it can be passed standalone (e.g. `spatial.check`
 * as `CampSimulation`'s `sightProbe`).
 */
export function createSpatialEvidence(options = {}) {
  let currentSw = options?.spatialWorld ?? null;
  const getSwFn = typeof options?.getSpatialWorld === 'function' ? options.getSpatialWorld : null;
  const isLoadedFn = typeof options?.isLoaded === 'function' ? options.isLoaded : null;
  const getActivePathsFn = typeof options?.getActivePaths === 'function' ? options.getActivePaths : null;
  const fixedActivePaths = options?.activePaths instanceof Map ? options.activePaths : null;
  const onPathInvalidated = typeof options?.onPathInvalidated === 'function' ? options.onPathInvalidated : null;
  const maxSightCache = isSafeInt(options?.maxSightCache) && options.maxSightCache > 0
    ? options.maxSightCache
    : DEFAULT_MAX_SIGHT_CACHE;
  const maxProbeCache = isSafeInt(options?.maxProbeCache) && options.maxProbeCache > 0
    ? options.maxProbeCache
    : DEFAULT_MAX_PROBE_CACHE;
  const defaultEyeHeightM = isFiniteNum(options?.eyeHeightM) && options.eyeHeightM >= 0
    ? cleanZero(options.eyeHeightM)
    : DEFAULT_EYE_HEIGHT_M;

  const listeners = new Set();
  if (typeof options?.onInvalidate === 'function') listeners.add(options.onInvalidate);

  const sightCache = new Map();
  const probeCache = new Map();

  let disposed = false;
  let lastSw = getSwFn ? getSwFn() : currentSw;
  let lastSwRev = readSwRev(lastSw);
  let currentRevision = isSafeInt(lastSwRev) && lastSwRev >= 1 ? lastSwRev : 1;
  let lastReason = 'init';
  let invalidations = 0;
  let sightCacheHits = 0;
  let sightCacheMisses = 0;
  let sweepChecks = 0;
  let notifying = false;

  const readSpatialWorld = () => {
    if (disposed) return null;
    if (getSwFn) {
      try {
        return getSwFn() ?? null;
      } catch {
        return null;
      }
    }
    return currentSw;
  };

  const readActivePaths = () => {
    if (disposed) return null;
    if (getActivePathsFn) {
      try {
        const map = getActivePathsFn();
        return map instanceof Map ? map : null;
      } catch {
        return null;
      }
    }
    return fixedActivePaths;
  };

  const pruneStalePaths = (paths, rev, reason) => {
    for (const [entityId, track] of [...paths.entries()]) {
      const trackRev = track && typeof track === 'object' ? track.spatialRevision : undefined;
      if (trackRev !== rev) {
        paths.delete(entityId);
        if (onPathInvalidated) {
          try {
            onPathInvalidated(entityId, track, Object.freeze({ ok: false, valid: false, reason, revision: rev }));
          } catch {
            // Isolate listener errors from spatial invalidation.
          }
        }
      }
    }
  };

  const bump = (reason, minNext = null) => {
    const prev = currentRevision;
    const candidate = prev + 1;
    currentRevision = isSafeInt(minNext) && minNext > candidate ? minNext : candidate;
    lastReason = typeof reason === 'string' && reason.trim() ? reason.trim() : 'invalidated';
    invalidations += 1;
    sightCache.clear();
    probeCache.clear();
    const paths = readActivePaths();
    if (paths) pruneStalePaths(paths, currentRevision, lastReason);
    if (notifying || listeners.size === 0) return currentRevision;
    const payload = Object.freeze({ revision: currentRevision, previousRevision: prev, reason: lastReason });
    notifying = true;
    try {
      for (const fn of [...listeners]) {
        try {
          fn(payload);
        } catch {
          // Isolate listener errors.
        }
      }
    } finally {
      notifying = false;
    }
    return currentRevision;
  };

  const syncRevision = (reason = 'spatial_world_changed') => {
    if (disposed) return currentRevision;
    const sw = readSpatialWorld();
    const swRev = readSwRev(sw);
    if (sw !== lastSw) {
      lastSw = sw;
      lastSwRev = swRev;
      bump('spatial_world_replaced', null);
    } else if (swRev !== lastSwRev) {
      lastSwRev = swRev;
      bump(sw && sw._disposed ? 'spatial_world_disposed' : reason, swRev);
    }
    return currentRevision;
  };

  const getRevision = () => syncRevision();

  const invalidate = (reason = 'manual') => {
    if (disposed) return currentRevision;
    const sw = readSpatialWorld();
    lastSw = sw;
    lastSwRev = readSwRev(sw);
    return bump(reason, lastSwRev);
  };

  const setSpatialWorld = nextSw => {
    if (disposed) return currentRevision;
    const resolved = nextSw ?? null;
    if (resolved === currentSw && !getSwFn) return syncRevision();
    currentSw = resolved;
    lastSw = resolved;
    lastSwRev = readSwRev(resolved);
    return bump('spatial_world_replaced', null);
  };

  const subscribe = listener => {
    if (disposed || typeof listener !== 'function') return () => {};
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const checkLoaded = query => {
    if (!isLoadedFn) return { ok: true, loaded: true };
    try {
      const res = isLoadedFn(query);
      if (res && typeof res === 'object' && typeof res.then === 'function') {
        if (typeof res.catch === 'function') res.catch(() => {});
        return { ok: true, loaded: false };
      }
      return { ok: true, loaded: res === true };
    } catch {
      return { ok: false, loaded: false };
    }
  };

  const check = rawQuery => {
    const rev = syncRevision();
    const fail = reason => Object.freeze({ ok: false, visible: false, reason, revision: rev });
    if (disposed) return fail('unverified');

    const req = readPlainQuery(rawQuery);
    if (!req) return fail('probe_failed');

    const from = readPoint(req.from, true);
    const to = readPoint(req.to, true);
    if (!from || !to) return fail('probe_failed');

    const checkIntOpt = name => {
      const val = req[name];
      if (val === undefined) return { ok: true, value: undefined };
      return isSafeInt(val) ? { ok: true, value: val } : { ok: false, value: undefined };
    };
    const dom = checkIntOpt('domainId');
    const fDom = checkIntOpt('fromDomainId');
    const tDom = checkIntOpt('toDomainId');
    const fl = checkIntOpt('floorId');
    const fFl = checkIntOpt('fromFloorId');
    const tFl = checkIntOpt('toFloorId');
    if (!dom.ok || !fDom.ok || !tDom.ok || !fl.ok || !fFl.ok || !tFl.ok) {
      return fail('probe_failed');
    }

    const fromDomain = fDom.value ?? dom.value ?? from.domainId ?? SpatialDomainId.OVERWORLD;
    const toDomain = tDom.value ?? dom.value ?? to.domainId ?? SpatialDomainId.OVERWORLD;
    if (fromDomain !== toDomain) return fail('cross_domain');

    const fromFloor = fFl.value ?? fl.value ?? from.floorId ?? 0;
    const toFloor = tFl.value ?? fl.value ?? to.floorId ?? 0;
    if (fromFloor !== toFloor) return fail('cross_floor');

    if (req.revision !== undefined) {
      if (!isSafeInt(req.revision)) return fail('probe_failed');
      if (req.revision !== rev) return fail('stale_revision');
    }

    const eye = req.eyeHeightM === undefined ? defaultEyeHeightM : req.eyeHeightM;
    if (!isFiniteNum(eye) || eye < 0) return fail('probe_failed');

    const mask = req.layerMask === undefined ? DEFAULT_LAYER_MASK : req.layerMask;
    if (!isSafeInt(mask)) return fail('probe_failed');
    const layerMask = mask | 0;

    const ignoreOwnerIds = new Set();
    const ignoreColliderIds = new Set();
    if (!collectIdSet(req.ignoreOwnerId, ignoreOwnerIds) ||
        !collectIdSet(req.ignoreOwnerIds, ignoreOwnerIds) ||
        !collectIdSet(req.ignoreColliderIds, ignoreColliderIds)) {
      return fail('probe_failed');
    }

    const sw = readSpatialWorld();
    if (!sw || sw._disposed || (typeof sw.queryCollidersInAabb !== 'function' &&
        typeof sw.raycast !== 'function' && typeof sw.hasLineOfSight !== 'function')) {
      return fail('unverified');
    }

    const a = { x: from.x, y: cleanZero(from.y + eye), z: from.z };
    const b = { x: to.x, y: cleanZero(to.y + eye), z: to.z };
    const ignoreKey = ignoreOwnerIds.size || ignoreColliderIds.size
      ? `${encodeIdSet(ignoreOwnerIds)}/${encodeIdSet(ignoreColliderIds)}`
      : '';
    const cacheKey = `${rev}|${fromDomain}|${fromFloor}|${a.x},${a.y},${a.z}|${b.x},${b.y},${b.z}|${layerMask}|${ignoreKey}`;
    const cached = sightCache.get(cacheKey);
    if (cached) {
      sightCacheHits += 1;
      return cached;
    }
    sightCacheMisses += 1;

    const rayAabb = {
      min: { x: Math.min(a.x, b.x) - 0.01, y: Math.min(a.y, b.y) - 0.01, z: Math.min(a.z, b.z) - 0.01 },
      max: { x: Math.max(a.x, b.x) + 0.01, y: Math.max(a.y, b.y) + 0.01, z: Math.max(a.z, b.z) + 0.01 },
    };

    const loadState = checkLoaded({ aabb: rayAabb, from: a, to: b, domainId: fromDomain, floorId: fromFloor, revision: rev });
    if (!loadState.ok) return fail('probe_failed');
    if (!loadState.loaded) return fail('unverified');
    if (syncRevision() !== rev) return Object.freeze({ ok: false, visible: false, reason: 'stale_revision', revision: currentRevision });

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const dist = Math.hypot(dx, dy, dz);
    if (!Number.isFinite(dist)) return fail('probe_failed');

    let outcome = 'clear';
    if (dist > 1e-6) {
      const unitDir = { x: dx / dist, y: dy / dist, z: dz / dist };
      if (typeof sw.queryCollidersInAabb === 'function') {
        let candidates;
        try {
          candidates = sw.queryCollidersInAabb(rayAabb, { domainId: fromDomain, layerMask, includeTriggers: false });
        } catch {
          return fail('probe_failed');
        }
        if (!Array.isArray(candidates)) return fail('probe_failed');
        const filter = { domainId: fromDomain, floorId: fromFloor, layerMask, ignoreOwnerIds, ignoreColliderIds };
        const seen = new WeakSet();
        for (let i = 0; i < candidates.length; i += 1) {
          const hit = rayHitsCollider(candidates[i], a, unitDir, dist, rayAabb, filter, 0, seen, undefined, 0);
          if (hit === null) {
            outcome = 'unverified';
            break;
          }
          if (hit === true) {
            outcome = 'occluded';
            break;
          }
        }
      } else if (typeof sw.raycast === 'function') {
        try {
          const hit = sw.raycast(a, unitDir, dist, {
            domainId: fromDomain,
            layerMask,
            includeTriggers: false,
            ...(ignoreOwnerIds.size === 1 ? { ignoreOwnerId: ignoreOwnerIds.values().next().value } : null),
            ...(ignoreColliderIds.size > 0 ? { ignoreColliderIds } : null),
          });
          if (hit && typeof hit === 'object') {
            if (!Number.isInteger(hit.floorId) || hit.floorId === fromFloor) outcome = 'occluded';
          }
        } catch {
          return fail('probe_failed');
        }
      } else {
        try {
          const los = sw.hasLineOfSight(a, b, { domainId: fromDomain, layerMask });
          if (typeof los !== 'boolean') return fail('unverified');
          outcome = los ? 'clear' : 'occluded';
        } catch {
          return fail('probe_failed');
        }
      }
    }

    if (syncRevision() !== rev) {
      return Object.freeze({ ok: false, visible: false, reason: 'stale_revision', revision: currentRevision });
    }
    if (outcome === 'unverified') return fail('unverified');

    const result = outcome === 'clear'
      ? Object.freeze({ ok: true, visible: true, reason: null, revision: rev })
      : Object.freeze({ ok: true, visible: false, reason: 'occluded', revision: rev });
    setBounded(sightCache, cacheKey, result, maxSightCache);
    return result;
  };

  const createSweepProbe = rawPlacement => {
    const rev = syncRevision();
    if (disposed) return null;
    const sw = readSpatialWorld();
    if (!sw || sw._disposed || typeof sw.queryCollidersInAabb !== 'function') return null;
    const placement = parsePlacementTransform(rawPlacement);
    if (!placement.present || !placement.valid) return null;

    const fullKey = `${rev}|${placement.key}|${placement.ignoreKey}`;
    const cached = probeCache.get(fullKey);
    if (cached) return cached;

    const {
      position,
      scale,
      orientation,
      isIdentity,
      axes,
      domainId,
      floorId,
      layerMask,
      ignoreOwnerIds,
      ignoreColliderIds,
      ignoreKey,
      key: transformKey,
    } = placement;
    const [sx, sy, sz] = scale;
    const filter = { domainId, floorId, layerMask, ignoreOwnerIds, ignoreColliderIds };
    const probeRevision = rev;

    const probe = sample => {
      if (disposed || !sample || typeof sample !== 'object') return null;
      const liveSw = readSpatialWorld();
      if (!liveSw || liveSw._disposed || typeof liveSw.queryCollidersInAabb !== 'function') return null;
      if (syncRevision() !== probeRevision) return null;

      const rawMin = readOwnData(sample, 'min');
      const rawMax = readOwnData(sample, 'max');
      const min = readVec3Array(rawMin);
      const max = readVec3Array(rawMax);
      if (!min || !max) return null;
      if (min[0] > max[0] || min[1] > max[1] || min[2] > max[2]) return null;

      const lcx = 0.5 * (min[0] + max[0]) * sx;
      const lcy = 0.5 * (min[1] + max[1]) * sy;
      const lcz = 0.5 * (min[2] + max[2]) * sz;
      const hex = 0.5 * (max[0] - min[0]) * sx;
      const hey = 0.5 * (max[1] - min[1]) * sy;
      const hez = 0.5 * (max[2] - min[2]) * sz;

      let wcx;
      let wcy;
      let wcz;
      let wx;
      let wy;
      let wz;
      if (isIdentity) {
        wcx = position.x + lcx;
        wcy = position.y + lcy;
        wcz = position.z + lcz;
        wx = hex;
        wy = hey;
        wz = hez;
      } else {
        const rc = quatRotateVec3(orientation, lcx, lcy, lcz, { x: 0, y: 0, z: 0 });
        wcx = position.x + rc.x;
        wcy = position.y + rc.y;
        wcz = position.z + rc.z;
        const ux = axes[0];
        const uy = axes[1];
        const uz = axes[2];
        wx = Math.abs(ux.x) * hex + Math.abs(uy.x) * hey + Math.abs(uz.x) * hez;
        wy = Math.abs(ux.y) * hex + Math.abs(uy.y) * hey + Math.abs(uz.y) * hez;
        wz = Math.abs(ux.z) * hex + Math.abs(uy.z) * hey + Math.abs(uz.z) * hez;
      }

      if (!isFiniteNum(wcx) || !isFiniteNum(wcy) || !isFiniteNum(wcz) ||
          !isFiniteNum(wx) || !isFiniteNum(wy) || !isFiniteNum(wz)) {
        return null;
      }

      const worldCenter = { x: wcx, y: wcy, z: wcz };
      const halfExtents = { x: hex, y: hey, z: hez };
      const worldAabb = {
        min: { x: wcx - wx, y: wcy - wy, z: wcz - wz },
        max: { x: wcx + wx, y: wcy + wy, z: wcz + wz },
      };

      const loadState = checkLoaded({
        aabb: worldAabb,
        domainId,
        floorId,
        revision: probeRevision,
        node: typeof sample.node === 'string' ? sample.node : undefined,
        id: typeof sample.id === 'string' ? sample.id : undefined,
      });
      if (!loadState.ok || !loadState.loaded) return null;

      let candidates;
      try {
        candidates = liveSw.queryCollidersInAabb(worldAabb, { domainId, layerMask, includeTriggers: false });
      } catch {
        return null;
      }
      if (!Array.isArray(candidates)) return null;
      if (syncRevision() !== probeRevision) return null;

      sweepChecks += 1;
      const seen = new WeakSet();
      for (let i = 0; i < candidates.length; i += 1) {
        const hit = testObbAgainstCollider(
          candidates[i], worldAabb, worldCenter, axes, halfExtents, orientation, isIdentity,
          filter, 0, seen, undefined, 0,
        );
        if (hit === true) return true;
        if (hit === null) return null;
      }
      return false;
    };

    const entry = Object.freeze({
      probe,
      revision: probeRevision,
      key: fullKey,
      transformKey,
      domainId,
      floorId,
      ignoreKey,
    });
    setBounded(probeCache, fullKey, entry, maxProbeCache);
    return entry;
  };

  const revalidatePath = (track, opts = {}) => {
    const rev = syncRevision();
    const reject = (reason, extra = null) => Object.freeze({
      ok: false,
      valid: false,
      reason,
      revision: rev,
      ...(extra ?? null),
    });
    if (disposed) return reject('unverified');
    if (!track || typeof track !== 'object') return reject('invalid_path');

    const waypoints = Array.isArray(track) ? track : track.waypoints;
    if (!Array.isArray(waypoints)) return reject('invalid_path');

    const trackRev = Array.isArray(track) ? undefined : track.spatialRevision;
    if (trackRev !== undefined) {
      if (!isSafeInt(trackRev) || trackRev !== rev) return reject('stale_revision');
    } else if (opts?.requireRevision === true) {
      return reject('stale_revision');
    }

    const trackDomain = Array.isArray(track) ? undefined : (isSafeInt(track.domainId) ? track.domainId : undefined);
    const trackFloor = Array.isArray(track) ? undefined : (isSafeInt(track.floorId) ? track.floorId : undefined);
    const curDomain = isSafeInt(opts?.domainId) ? opts.domainId : (trackDomain ?? SpatialDomainId.OVERWORLD);
    const curFloor = isSafeInt(opts?.floorId) ? opts.floorId : (trackFloor ?? 0);
    if (trackDomain !== undefined && isSafeInt(opts?.domainId) && trackDomain !== opts.domainId) {
      return reject('domain_mismatch');
    }
    if (trackFloor !== undefined && isSafeInt(opts?.floorId) && trackFloor !== opts.floorId) {
      return reject('floor_mismatch');
    }

    if (opts?.checkGeometry === false) {
      return Object.freeze({ ok: true, valid: true, reason: null, revision: rev });
    }

    const sw = readSpatialWorld();
    if (!sw || sw._disposed || (typeof sw.queryCollidersInAabb !== 'function' && typeof sw.sweepCapsule !== 'function')) {
      return reject('unverified');
    }

    const rawIndex = Array.isArray(track) ? 1 : (isSafeInt(track.index) ? track.index : 1);
    const startIndex = Math.max(0, rawIndex);
    if (waypoints.length === 0 || startIndex >= waypoints.length) {
      return Object.freeze({ ok: true, valid: true, reason: null, revision: rev });
    }

    const maxSegments = isSafeInt(opts?.maxSegments) && opts.maxSegments >= 0
      ? Math.min(DEFAULT_MAX_PATH_SEGMENTS, opts.maxSegments)
      : DEFAULT_MAX_PATH_SEGMENTS;
    const radius = isFiniteNum(opts?.radius) && opts.radius > 0 ? opts.radius : DEFAULT_CAPSULE_RADIUS_M;
    const height = isFiniteNum(opts?.height) && opts.height >= radius * 2 ? opts.height : DEFAULT_CAPSULE_HEIGHT_M;
    const clearance = isFiniteNum(opts?.bottomClearanceM) && opts.bottomClearanceM >= 0
      ? opts.bottomClearanceM
      : PATH_BOTTOM_CLEARANCE_M;
    const effHeight = Math.max(radius * 2, height - clearance);
    const layerMask = isSafeInt(opts?.layerMask) ? (opts.layerMask | 0) : DEFAULT_LAYER_MASK;
    const ignoreOwnerIds = new Set();
    const ignoreColliderIds = new Set();
    if (!collectIdSet(opts?.ignoreOwnerId, ignoreOwnerIds) ||
        !collectIdSet(opts?.ignoreOwnerIds, ignoreOwnerIds) ||
        !collectIdSet(opts?.ignoreColliderIds, ignoreColliderIds)) {
      return reject('probe_failed');
    }

    let prev = opts?.from ? readPoint(opts.from, true) : readPoint(waypoints[Math.max(0, startIndex - 1)], true);
    if (!prev) return reject('invalid_path');

    const limit = Math.min(waypoints.length, startIndex + maxSegments);
    for (let i = startIndex; i < limit; i += 1) {
      const wpRaw = waypoints[i];
      const wp = readPoint(wpRaw, true);
      if (!wp) return reject('invalid_path', { segmentIndex: i });
      const dx = wp.x - prev.x;
      const dy = wp.y - prev.y;
      const dz = wp.z - prev.z;
      const segFloor = wp.floorId ?? prev.floorId ?? curFloor;
      const isClimb = wpRaw?.action === 'climb' || Math.abs(dy) > 0.45 ||
        (wp.floorId !== undefined && prev.floorId !== undefined && wp.floorId !== prev.floorId);

      const baseFrom = { x: prev.x, y: prev.y + clearance, z: prev.z };
      const sweptAabb = {
        min: {
          x: Math.min(prev.x, wp.x) - radius - 0.02,
          y: Math.min(prev.y, wp.y) + clearance - 0.02,
          z: Math.min(prev.z, wp.z) - radius - 0.02,
        },
        max: {
          x: Math.max(prev.x, wp.x) + radius + 0.02,
          y: Math.max(prev.y, wp.y) + clearance + effHeight + 0.02,
          z: Math.max(prev.z, wp.z) + radius + 0.02,
        },
      };

      const loadState = checkLoaded({ aabb: sweptAabb, from: prev, to: wp, domainId: curDomain, floorId: segFloor, revision: rev });
      if (!loadState.ok || !loadState.loaded) return reject('unverified', { segmentIndex: i });

      if (dx * dx + dy * dy + dz * dz > 1e-12) {
        if (typeof sw.queryCollidersInAabb === 'function') {
          let candidates;
          try {
            candidates = sw.queryCollidersInAabb(sweptAabb, { domainId: curDomain, layerMask, includeTriggers: false });
          } catch {
            return reject('probe_failed', { segmentIndex: i });
          }
          if (!Array.isArray(candidates)) return reject('probe_failed', { segmentIndex: i });
          const filter = { domainId: curDomain, floorId: isClimb ? null : segFloor, layerMask, ignoreOwnerIds, ignoreColliderIds };
          const seen = new WeakSet();
          for (let j = 0; j < candidates.length; j += 1) {
            const hit = sweepHitsCollider(candidates[j], baseFrom, radius, effHeight, { x: dx, y: dy, z: dz }, sweptAabb, filter, 0, seen, undefined, 0);
            if (hit) return reject(hit.status, { segmentIndex: i, colliderId: hit.colliderId });
          }
        } else {
          try {
            const hit = sw.sweepCapsule(baseFrom, { radius, height: effHeight }, { x: dx, y: dy, z: dz }, {
              domainId: curDomain,
              layerMask,
              ...(ignoreOwnerIds.size === 1 ? { ignoreOwnerId: ignoreOwnerIds.values().next().value } : null),
              ...(ignoreColliderIds.size > 0 ? { ignoreColliderIds } : null),
            });
            if (hit && (isClimb || !Number.isInteger(hit.floorId) || hit.floorId === segFloor)) {
              return reject('blocked', { segmentIndex: i, colliderId: hit.colliderId ?? null });
            }
          } catch {
            return reject('probe_failed', { segmentIndex: i });
          }
        }
      }
      prev = wp;
    }

    if (syncRevision() !== rev) return reject('stale_revision', { revision: currentRevision });
    return Object.freeze({ ok: true, valid: true, reason: null, revision: rev });
  };

  const revalidateActivePaths = (activePaths, opts = {}) => {
    const rev = syncRevision();
    const map = activePaths instanceof Map ? activePaths : readActivePaths();
    const invalidated = [];
    const reasons = {};
    let kept = 0;
    if (!map) {
      return Object.freeze({ revision: rev, invalidated: Object.freeze(invalidated), reasons: Object.freeze(reasons), kept });
    }
    const removeStale = opts?.removeStale !== false;
    const getEntity = typeof opts?.getEntity === 'function' ? opts.getEntity : null;
    const onInvalid = typeof opts?.onInvalidated === 'function' ? opts.onInvalidated : onPathInvalidated;

    for (const [entityId, track] of [...map.entries()]) {
      const entity = getEntity ? getEntity(entityId) : null;
      const from = entity?.mesh?.position ?? entity?.position ?? undefined;
      const domainId = isSafeInt(entity?.domainId) ? entity.domainId : (isSafeInt(entity?.unit?.domainId) ? entity.unit.domainId : opts?.domainId);
      const floorId = isSafeInt(entity?.floorId) ? entity.floorId : (isSafeInt(entity?.unit?.floorId) ? entity.unit.floorId : opts?.floorId);
      const res = revalidatePath(track, {
        ...opts,
        ...(from ? { from } : null),
        ...(domainId !== undefined ? { domainId } : null),
        ...(floorId !== undefined ? { floorId } : null),
      });
      if (!res.valid) {
        if (removeStale) map.delete(entityId);
        invalidated.push(entityId);
        const keyStr = String(entityId);
        if (!DANGEROUS_KEYS.has(keyStr)) reasons[keyStr] = res.reason;
        if (onInvalid) {
          try {
            onInvalid(entityId, track, res);
          } catch {
            // Isolate callback errors.
          }
        }
      } else {
        kept += 1;
      }
    }
    invalidated.sort((a, b) => compareCodePoint(String(a), String(b)));
    return Object.freeze({
      revision: rev,
      invalidated: Object.freeze(invalidated),
      reasons: Object.freeze(reasons),
      kept,
    });
  };

  const getStats = () => Object.freeze({
    revision: currentRevision,
    lastReason,
    sightCacheSize: sightCache.size,
    sightCacheHits,
    sightCacheMisses,
    probeCacheSize: probeCache.size,
    sweepChecks,
    invalidations,
    disposed,
  });

  const dispose = () => {
    if (disposed) return;
    bump('disposed', null);
    disposed = true;
    listeners.clear();
    sightCache.clear();
    probeCache.clear();
    currentSw = null;
    lastSw = null;
    lastSwRev = null;
  };

  return Object.freeze({
    get revision() {
      return getRevision();
    },
    getRevision,
    getSpatialWorld: readSpatialWorld,
    setSpatialWorld,
    check,
    createSweepProbe,
    invalidate,
    subscribe,
    revalidatePath,
    revalidateActivePaths,
    getStats,
    dispose,
  });
}

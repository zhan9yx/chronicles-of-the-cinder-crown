/**
 * @file scripts/showcase/meadow-layout.mjs
 * Pure, deterministic meadow placement planner and stepped-terrace grounding
 * helpers for the offline 3D Asset Gallery diorama baker.
 *
 * Uses WorldRngStreams key-forked entity streams so adding or reordering plant
 * definitions never disturbs another species' sampling sequence.
 */

import { createRegionRngStreams } from '../../src/world/generation/WorldRngStreams.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const TWO_PI = Math.PI * 2;
const ROOT_SAMPLE_COUNT = 8;

export const MEADOW_LAYOUT_DEFAULTS = Object.freeze({
  regionId: 'sunlit_gallery_meadow',
  generatorVersion: 2,
  clearingFlatRadiusM: 14.5,
  obstacleClearRadiusM: 15.5,
  clearanceMarginM: 0.35,
  clearingFloorY: -0.025,
  outerRadiusM: 124.0,
  maxPlaceRadiusM: 70.0,
  stepHeightM: 0.25,
  sightlineYawRad: 0.56,
  sightlineHalfAngleRad: 0.78,
  sightlineClearRadiusM: 40.0,
  canopyOverlapFactor: 0.85,
  maxAttemptsMultiplier: 8,
  minAttemptsFloor: 32,
});

function fail(reason, extra = null) {
  return Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isCleanString(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value;
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function isNonNegativeInt(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function roundTo(value, decimals) {
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(value * factor) / factor;
  return rounded === 0 ? 0 : rounded;
}

function compareCodePoint(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= TWO_PI;
  while (d < -Math.PI) d += TWO_PI;
  return d;
}

function checkPureData(value, seen = new Set(), depth = 0) {
  if (depth > 32) return { ok: false, reason: 'max_depth_exceeded' };
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return { ok: true };
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? { ok: true } : { ok: false, reason: 'non_finite_number' };
  }
  if (typeof value === 'undefined') {
    return { ok: true };
  }
  if (typeof value === 'function' || typeof value === 'symbol' || typeof value === 'bigint') {
    return { ok: false, reason: 'non_pure_value' };
  }
  if (seen.has(value)) return { ok: false, reason: 'cyclic_input' };
  seen.add(value);

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const res = checkPureData(value[i], seen, depth + 1);
      if (!res.ok) return res;
    }
    seen.delete(value);
    return { ok: true };
  }

  if (!isPlainObject(value)) {
    return { ok: false, reason: 'non_plain_object' };
  }

  const keys = Object.getOwnPropertyNames(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (DANGEROUS_KEYS.has(key)) {
      return { ok: false, reason: 'dangerous_key', field: key };
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || desc.get || desc.set) {
      return { ok: false, reason: 'invalid_accessor', field: key };
    }
    const res = checkPureData(desc.value, seen, depth + 1);
    if (!res.ok) return res;
  }

  seen.delete(value);
  return { ok: true };
}

/**
 * Quantize a terrain elevation onto discrete micro-voxel terrace steps anchored
 * at `floorY`. Values at or below `floorY` clamp to `floorY` when `clampBelow` is true.
 */
export function quantizeStepHeight(y, stepHeightM, floorY = MEADOW_LAYOUT_DEFAULTS.clearingFloorY, clampBelow = true) {
  if (!isFiniteNumber(y) || !isFiniteNumber(floorY)) return NaN;
  if (!isFiniteNumber(stepHeightM) || stepHeightM <= 0) return y;
  const rel = y - floorY;
  const steps = Math.round(rel / stepHeightM);
  const clampedSteps = clampBelow ? Math.max(0, steps) : steps;
  return floorY + clampedSteps * stepHeightM;
}

/**
 * Measure actual root-collar radius, canopy XZ radius, vertical span, and lowest
 * ground-contact Y from raw interleaved XYZ vertex positions.
 */
export function measurePlantBounds(positions, options = {}) {
  if (!(Array.isArray(positions) || ArrayBuffer.isView(positions)) || positions.length === 0 || positions.length % 3 !== 0) {
    return fail('invalid_positions');
  }
  const rootBandRatio = isFiniteNumber(options.rootBandRatio) ? Math.min(1, Math.max(0.05, options.rootBandRatio)) : 0.18;
  const minRootBandM = isFiniteNumber(options.minRootBandM) ? Math.max(0.05, options.minRootBandM) : 0.35;

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let canopyRadiusM = 0;

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (!isFiniteNumber(x) || !isFiniteNumber(y) || !isFiniteNumber(z)) {
      return fail('non_finite_position');
    }
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
    const r = Math.hypot(x, z);
    if (r > canopyRadiusM) canopyRadiusM = r;
  }

  const heightM = Math.max(0, maxY - minY);
  const rootCutY = minY + Math.min(heightM, Math.max(minRootBandM, heightM * rootBandRatio));
  let rootRadiusM = 0;

  for (let i = 0; i < positions.length; i += 3) {
    if (positions[i + 1] <= rootCutY + 1e-6) {
      const r = Math.hypot(positions[i], positions[i + 2]);
      if (r > rootRadiusM) rootRadiusM = r;
    }
  }

  if (rootRadiusM === 0) {
    rootRadiusM = canopyRadiusM * 0.25;
  }

  return Object.freeze({
    ok: true,
    minX: roundTo(minX, 5),
    minY: roundTo(minY, 5),
    minZ: roundTo(minZ, 5),
    maxX: roundTo(maxX, 5),
    maxY: roundTo(maxY, 5),
    maxZ: roundTo(maxZ, 5),
    bboxMin: Object.freeze([minX, minY, minZ]),
    bboxMax: Object.freeze([maxX, maxY, maxZ]),
    heightM: roundTo(heightM, 5),
    canopyRadiusM: roundTo(canopyRadiusM, 5),
    rootRadiusM: roundTo(Math.min(rootRadiusM, canopyRadiusM), 5),
    contactY: roundTo(minY, 5),
  });
}

/**
 * Sample terrain ground elevation at center and around a plant's root collar.
 * Returns `{ ok: true, groundY, centerY, maxY, spanY }` where `groundY` is the
 * lowest sample so roots stay anchored on stepped terraces without floating.
 */
export function computePlantGroundY(x, z, rootRadiusM, sampleHeight, options = {}) {
  if (!isFiniteNumber(x) || !isFiniteNumber(z)) return fail('invalid_coordinates');
  const r = isFiniteNumber(rootRadiusM) && rootRadiusM > 0 ? rootRadiusM : 0;
  const floorY = isFiniteNumber(options.floorY) ? options.floorY : MEADOW_LAYOUT_DEFAULTS.clearingFloorY;
  const stepHeightM = isFiniteNumber(options.stepHeightM) ? options.stepHeightM : 0;
  const sampleCount = Number.isInteger(options.sampleCount) && options.sampleCount >= 4 ? options.sampleCount : ROOT_SAMPLE_COUNT;

  const evalY = (sx, sz) => {
    const raw = typeof sampleHeight === 'function' ? sampleHeight(sx, sz) : floorY;
    if (!isFiniteNumber(raw)) return NaN;
    return stepHeightM > 0 ? quantizeStepHeight(raw, stepHeightM, floorY, false) : raw;
  };

  const centerY = evalY(x, z);
  if (!isFiniteNumber(centerY)) return fail('invalid_ground');

  let minY = centerY;
  let maxY = centerY;

  if (r > 0.02) {
    const ringR = r * 0.85;
    for (let i = 0; i < sampleCount; i += 1) {
      const ang = (i / sampleCount) * TWO_PI;
      const sy = evalY(x + Math.cos(ang) * ringR, z + Math.sin(ang) * ringR);
      if (!isFiniteNumber(sy)) return fail('invalid_ground');
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
  }

  return Object.freeze({
    ok: true,
    groundY: minY,
    centerY,
    maxY,
    spanY: maxY - minY,
  });
}

function parseBoundsRadius(bounds, label) {
  if (!isPlainObject(bounds) || !isPlainObject(bounds.min) || !isPlainObject(bounds.max)) {
    return fail(`invalid_${label}`);
  }
  const { min, max } = bounds;
  if (
    !isFiniteNumber(min.x) || !isFiniteNumber(min.y) || !isFiniteNumber(min.z) ||
    !isFiniteNumber(max.x) || !isFiniteNumber(max.y) || !isFiniteNumber(max.z)
  ) {
    return fail(`invalid_${label}`);
  }
  if (min.x > max.x || min.y > max.y || min.z > max.z) {
    return fail(`invalid_${label}`);
  }
  const rx = Math.max(Math.abs(min.x), Math.abs(max.x));
  const rz = Math.max(Math.abs(min.z), Math.abs(max.z));
  return {
    ok: true,
    radiusM: Math.hypot(rx, rz),
    minY: min.y,
    maxY: max.y,
    heightM: max.y - min.y,
  };
}

function normalizeTint(raw) {
  if (raw === undefined) return Object.freeze([255, 255, 255]);
  if (!Array.isArray(raw) || raw.length !== 3) return null;
  const out = [0, 0, 0];
  for (let i = 0; i < 3; i += 1) {
    const v = raw[i];
    if (!isFiniteNumber(v) || v < 0 || v > 255) return null;
    out[i] = Math.round(v);
  }
  return Object.freeze(out);
}

function normalizeClearance(raw) {
  const d = MEADOW_LAYOUT_DEFAULTS;
  if (isFiniteNumber(raw)) {
    if (raw < 0) return fail('invalid_clearance', { field: 'clearance' });
    const obstacleRadiusM = raw;
    const flatRadiusM = Math.min(obstacleRadiusM, d.clearingFlatRadiusM);
    const outerRadiusM = Math.max(d.outerRadiusM, obstacleRadiusM + 20);
    const maxPlaceRadiusM = Math.min(outerRadiusM - 2, Math.max(d.maxPlaceRadiusM, obstacleRadiusM + 16));
    return {
      ok: true,
      value: {
        flatRadiusM,
        obstacleRadiusM,
        marginM: d.clearanceMarginM,
        exhibitRadiusM: 0,
        exhibitMarginM: 2.5,
        floorY: d.clearingFloorY,
        outerRadiusM,
        maxPlaceRadiusM,
        stepHeightM: 0,
        sightlineYawRad: d.sightlineYawRad,
        sightlineHalfAngleRad: d.sightlineHalfAngleRad,
        sightlineClearRadiusM: d.sightlineClearRadiusM,
      },
    };
  }
  if (!isPlainObject(raw)) {
    return fail('invalid_clearance', { field: 'clearance' });
  }

  const obstacleRadiusM = raw.obstacleRadiusM ?? raw.obstacleClearRadiusM ?? raw.radiusM ?? d.obstacleClearRadiusM;
  const flatRadiusM = raw.flatRadiusM ?? raw.clearingFlatRadiusM ?? Math.min(obstacleRadiusM, d.clearingFlatRadiusM);
  const marginM = raw.marginM ?? d.clearanceMarginM;
  const exhibitRadiusM = raw.exhibitRadiusM ?? 0;
  const exhibitMarginM = raw.exhibitMarginM ?? 2.5;
  const floorY = raw.floorY ?? raw.clearingFloorY ?? d.clearingFloorY;
  const outerRadiusM = raw.outerRadiusM ?? d.outerRadiusM;
  const maxPlaceRadiusM = raw.maxPlaceRadiusM ?? Math.min(outerRadiusM - 2, d.maxPlaceRadiusM);
  const stepHeightM = raw.stepHeightM ?? 0;
  const sightlineYawRad = raw.sightlineYawRad ?? d.sightlineYawRad;
  const sightlineHalfAngleRad = raw.sightlineHalfAngleRad ?? d.sightlineHalfAngleRad;
  const sightlineClearRadiusM = raw.sightlineClearRadiusM ?? d.sightlineClearRadiusM;

  if (
    !isFiniteNumber(obstacleRadiusM) || obstacleRadiusM < 0 ||
    !isFiniteNumber(flatRadiusM) || flatRadiusM < 0 ||
    flatRadiusM > obstacleRadiusM ||
    !isFiniteNumber(marginM) || marginM < 0 ||
    !isFiniteNumber(exhibitRadiusM) || exhibitRadiusM < 0 ||
    !isFiniteNumber(exhibitMarginM) || exhibitMarginM < 0 ||
    !isFiniteNumber(floorY) ||
    !isFiniteNumber(outerRadiusM) || outerRadiusM <= 0 ||
    !isFiniteNumber(maxPlaceRadiusM) || maxPlaceRadiusM <= 0 ||
    maxPlaceRadiusM > outerRadiusM ||
    !isFiniteNumber(stepHeightM) || stepHeightM < 0 ||
    !isFiniteNumber(sightlineYawRad) ||
    !isFiniteNumber(sightlineHalfAngleRad) || sightlineHalfAngleRad < 0 || sightlineHalfAngleRad > Math.PI ||
    !isFiniteNumber(sightlineClearRadiusM) || sightlineClearRadiusM < 0
  ) {
    return fail('invalid_clearance', { field: 'clearance' });
  }

  return {
    ok: true,
    value: {
      flatRadiusM,
      obstacleRadiusM,
      marginM,
      exhibitRadiusM,
      exhibitMarginM,
      floorY,
      outerRadiusM,
      maxPlaceRadiusM,
      stepHeightM,
      sightlineYawRad,
      sightlineHalfAngleRad,
      sightlineClearRadiusM,
    },
  };
}

function normalizePlant(raw, index, clearance) {
  if (!isPlainObject(raw)) {
    return fail('invalid_plant', { index });
  }
  if (!isCleanString(raw.id)) {
    return fail('invalid_plant_id', { index, field: 'id' });
  }
  const id = raw.id;
  const protoIdx = raw.protoIdx === undefined ? index + 1 : raw.protoIdx;
  if (!isNonNegativeInt(protoIdx)) {
    return fail('invalid_plant_proto_idx', { plantId: id, field: 'protoIdx' });
  }

  const kind = raw.kind === undefined ? 1 : raw.kind;
  const kindNum =
    typeof kind === 'number' && Number.isInteger(kind) && kind >= 0
      ? kind
      : kind === 'tree'
        ? 1
        : kind === 'shrub'
          ? 2
          : kind === 'rock'
            ? 3
            : kind === 'tuft'
              ? 4
              : -1;
  if (kindNum < 0) {
    return fail('invalid_plant_kind', { plantId: id, field: 'kind' });
  }

  const anchors = [];
  if (raw.anchors !== undefined) {
    if (!Array.isArray(raw.anchors)) {
      return fail('invalid_plant_anchors', { plantId: id, field: 'anchors' });
    }
    for (let i = 0; i < raw.anchors.length; i += 1) {
      const a = raw.anchors[i];
      if (!isPlainObject(a) || !isFiniteNumber(a.angleRad) || !isFiniteNumber(a.radiusM) || a.radiusM < 0) {
        return fail('invalid_plant_anchor', { plantId: id, field: 'anchors', anchorIndex: i });
      }
      const jitterAngleRad = a.jitterAngleRad ?? 0;
      const jitterRadiusM = a.jitterRadiusM ?? 0;
      const scale = a.scale ?? undefined;
      if (!isFiniteNumber(jitterAngleRad) || jitterAngleRad < 0 || !isFiniteNumber(jitterRadiusM) || jitterRadiusM < 0) {
        return fail('invalid_plant_anchor', { plantId: id, field: 'anchors', anchorIndex: i });
      }
      if (scale !== undefined && (!isFiniteNumber(scale) || scale <= 0)) {
        return fail('invalid_plant_anchor', { plantId: id, field: 'anchors', anchorIndex: i });
      }
      const tint = a.tint === undefined ? null : normalizeTint(a.tint);
      if (a.tint !== undefined && !tint) {
        return fail('invalid_plant_tint', { plantId: id, field: 'anchors', anchorIndex: i });
      }
      anchors.push({ angleRad: a.angleRad, radiusM: a.radiusM, jitterAngleRad, jitterRadiusM, scale, tint });
    }
  }

  const count = raw.count === undefined ? anchors.length : raw.count;
  if (!isNonNegativeInt(count)) {
    return fail('invalid_plant_count', { plantId: id, field: 'count' });
  }

  const minScale = raw.minScale ?? 1;
  const maxScale = raw.maxScale ?? minScale;
  if (!isFiniteNumber(minScale) || !isFiniteNumber(maxScale) || minScale <= 0 || maxScale < minScale) {
    return fail('invalid_plant_scale', { plantId: id, field: 'minScale' });
  }

  let boundsInfo = null;
  if (raw.bounds !== undefined) {
    boundsInfo = parseBoundsRadius(raw.bounds, 'bounds');
    if (!boundsInfo.ok) return fail(boundsInfo.reason, { plantId: id, field: 'bounds' });
  }
  let rootBoundsInfo = null;
  if (raw.rootBounds !== undefined) {
    rootBoundsInfo = parseBoundsRadius(raw.rootBounds, 'root_bounds');
    if (!rootBoundsInfo.ok) return fail(rootBoundsInfo.reason, { plantId: id, field: 'rootBounds' });
  }

  const canopyRadiusM = raw.canopyRadiusM ?? boundsInfo?.radiusM;
  if (!isFiniteNumber(canopyRadiusM) || canopyRadiusM < 0) {
    return fail('invalid_plant_bounds', { plantId: id, field: 'canopyRadiusM' });
  }

  const rootRadiusM =
    raw.rootRadiusM ??
    rootBoundsInfo?.radiusM ??
    roundTo(canopyRadiusM * (kindNum === 1 ? 0.22 : 0.45), 5);
  if (!isFiniteNumber(rootRadiusM) || rootRadiusM < 0) {
    return fail('invalid_plant_bounds', { plantId: id, field: 'rootRadiusM' });
  }
  if (rootRadiusM > canopyRadiusM + 1e-6) {
    return fail('invalid_plant_bounds', { plantId: id, field: 'rootRadiusM' });
  }

  const contactY = raw.contactY ?? boundsInfo?.minY ?? 0;
  const sinkM = raw.sinkM ?? 0;
  const heightM = raw.heightM ?? boundsInfo?.heightM ?? 0;
  if (!isFiniteNumber(contactY) || !isFiniteNumber(sinkM) || sinkM < 0 || !isFiniteNumber(heightM) || heightM < 0) {
    return fail('invalid_plant_grounding', { plantId: id, field: 'contactY' });
  }

  const minRadiusM = raw.minRadiusM ?? (clearance.obstacleRadiusM + clearance.marginM + canopyRadiusM * minScale);
  const maxRadiusM = raw.maxRadiusM ?? clearance.maxPlaceRadiusM;
  if (!isFiniteNumber(minRadiusM) || minRadiusM < 0 || !isFiniteNumber(maxRadiusM) || maxRadiusM < minRadiusM) {
    return fail('invalid_plant_radius_band', { plantId: id, field: 'minRadiusM' });
  }

  const radiusExponent = raw.radiusExponent ?? 1.0;
  if (!isFiniteNumber(radiusExponent) || radiusExponent <= 0 || radiusExponent > 4) {
    return fail('invalid_plant_radius_band', { plantId: id, field: 'radiusExponent' });
  }

  const canopyOverlapFactor = raw.canopyOverlapFactor ?? (kindNum === 1 ? MEADOW_LAYOUT_DEFAULTS.canopyOverlapFactor : 0.9);
  if (!isFiniteNumber(canopyOverlapFactor) || canopyOverlapFactor <= 0 || canopyOverlapFactor > 1) {
    return fail('invalid_plant_spacing', { plantId: id, field: 'canopyOverlapFactor' });
  }

  const rootMarginM = raw.rootMarginM ?? (kindNum === 1 ? 0.8 : 0.25);
  const minSpacingM = raw.minSpacingM ?? 0;
  const sightlineClearRadiusM = raw.sightlineClearRadiusM ?? (raw.isTall === true || kindNum === 1 ? clearance.sightlineClearRadiusM : 0);
  const maxRootSlopeDeltaM = raw.maxRootSlopeDeltaM ?? Infinity;
  if (
    !isFiniteNumber(rootMarginM) || rootMarginM < 0 ||
    !isFiniteNumber(minSpacingM) || minSpacingM < 0 ||
    !isFiniteNumber(sightlineClearRadiusM) || sightlineClearRadiusM < 0 ||
    (raw.maxRootSlopeDeltaM !== undefined && (!isFiniteNumber(maxRootSlopeDeltaM) || maxRootSlopeDeltaM < 0))
  ) {
    return fail('invalid_plant_spacing', { plantId: id, field: 'minSpacingM' });
  }

  const isTall = raw.isTall === undefined ? kindNum === 1 : Boolean(raw.isTall);
  const allowOverlap = raw.allowOverlap === undefined ? kindNum === 4 : Boolean(raw.allowOverlap);
  const priority = raw.priority === undefined ? (kindNum === 1 ? 10 : kindNum === 3 ? 20 : kindNum === 2 ? 30 : 40) : raw.priority;
  if (!isFiniteNumber(priority)) {
    return fail('invalid_plant_priority', { plantId: id, field: 'priority' });
  }

  const tints = [];
  if (raw.tints !== undefined) {
    if (!Array.isArray(raw.tints) || raw.tints.length === 0) {
      return fail('invalid_plant_tint', { plantId: id, field: 'tints' });
    }
    for (let i = 0; i < raw.tints.length; i += 1) {
      const t = normalizeTint(raw.tints[i]);
      if (!t) return fail('invalid_plant_tint', { plantId: id, field: 'tints' });
      tints.push(t);
    }
  } else {
    tints.push(Object.freeze([255, 255, 255]));
  }

  const maxAttempts = raw.maxAttempts === undefined ? null : raw.maxAttempts;
  if (maxAttempts !== null && (!isNonNegativeInt(maxAttempts) || maxAttempts < 1)) {
    return fail('invalid_plant_max_attempts', { plantId: id, field: 'maxAttempts' });
  }

  return {
    ok: true,
    value: {
      id,
      protoIdx,
      kind: kindNum,
      count,
      minScale,
      maxScale,
      canopyRadiusM,
      rootRadiusM,
      contactY,
      sinkM,
      heightM,
      minRadiusM,
      maxRadiusM,
      radiusExponent,
      canopyOverlapFactor,
      rootMarginM,
      minSpacingM,
      sightlineClearRadiusM,
      maxRootSlopeDeltaM,
      isTall,
      allowOverlap,
      priority,
      tints,
      anchors,
      maxAttempts,
    },
  };
}

/**
 * Deterministically plan meadow plant placements around a central exhibit clearing
 * using actual root/canopy bounding radii and grounded elevation sampling.
 *
 * Pure data belongs in the first argument `{ seed, plants, clearance }`.
 * Trusted query callbacks such as `sampleHeight(x, z)` belong in `options`.
 * Returns a frozen `{ ok: true, ... }` plan or `{ ok: false, reason }` without throwing.
 */
export function planMeadow(input, options = {}) {
  if (!isPlainObject(input)) {
    return fail('invalid_input');
  }
  const purity = checkPureData(input);
  if (!purity.ok) {
    return fail(purity.reason, purity.field ? { field: purity.field } : null);
  }
  if (!isPlainObject(options) && options !== undefined) {
    return fail('invalid_options');
  }

  const { seed, plants, clearance } = input;
  if (!isCleanString(seed)) {
    return fail('invalid_seed', { field: 'seed' });
  }
  if (!Array.isArray(plants)) {
    return fail('invalid_plants', { field: 'plants' });
  }

  const sampleHeight = options?.sampleHeight;
  if (sampleHeight !== undefined && typeof sampleHeight !== 'function') {
    return fail('invalid_sample_height', { field: 'sampleHeight' });
  }

  const clearRes = normalizeClearance(clearance);
  if (!clearRes.ok) return clearRes;
  const clear = clearRes.value;

  const stepHeightM = options?.stepHeightM !== undefined ? options.stepHeightM : clear.stepHeightM;
  if (!isFiniteNumber(stepHeightM) || stepHeightM < 0) {
    return fail('invalid_step_height', { field: 'stepHeightM' });
  }

  const regionId = options?.regionId ?? MEADOW_LAYOUT_DEFAULTS.regionId;
  const generatorVersion = options?.generatorVersion ?? MEADOW_LAYOUT_DEFAULTS.generatorVersion;
  if (!isCleanString(regionId)) {
    return fail('invalid_region_id', { field: 'regionId' });
  }
  if (!Number.isInteger(generatorVersion) || generatorVersion < 1) {
    return fail('invalid_generator_version', { field: 'generatorVersion' });
  }

  const seenIds = new Set();
  const normalizedPlants = [];
  for (let i = 0; i < plants.length; i += 1) {
    const res = normalizePlant(plants[i], i, clear);
    if (!res.ok) return res;
    if (seenIds.has(res.value.id)) {
      return fail('duplicate_plant_id', { plantId: res.value.id });
    }
    seenIds.add(res.value.id);
    normalizedPlants.push(res.value);
  }

  // Canonical placement order: caller array order does not affect layout.
  normalizedPlants.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    if (a.isTall !== b.isTall) return a.isTall ? -1 : 1;
    if (a.canopyRadiusM !== b.canopyRadiusM) return b.canopyRadiusM - a.canopyRadiusM;
    return compareCodePoint(a.id, b.id);
  });

  const rngStreams = createRegionRngStreams({
    worldSeed: seed,
    regionId,
    generatorVersion,
  });

  const baseRequiredRadius = clear.obstacleRadiusM + clear.marginM;
  const exhibitRequiredRadius = clear.exhibitRadiusM > 0 ? clear.exhibitRadiusM + clear.exhibitMarginM : 0;
  const effectiveClearRadiusM = Math.max(baseRequiredRadius, exhibitRequiredRadius);

  const placements = [];
  const solids = [];
  const rejections = {
    clearance: 0,
    outerBounds: 0,
    sightline: 0,
    rootOverlap: 0,
    canopyOverlap: 0,
    spacing: 0,
    slope: 0,
    invalidGround: 0,
  };
  const placedByPlant = {};

  const tryPlace = (plant, candidate, slotIndex) => {
    const { x, z, rotY, scale, tint } = candidate;
    const rx = roundTo(x, 3);
    const rz = roundTo(z, 3);
    const rScale = roundTo(scale, 3);
    const r = Math.hypot(rx, rz);
    const scaledCanopy = roundTo(plant.canopyRadiusM * rScale, 4);
    const scaledRoot = roundTo(plant.rootRadiusM * rScale, 4);

    if (r - scaledCanopy < effectiveClearRadiusM) {
      rejections.clearance += 1;
      return false;
    }
    if (r + scaledCanopy > Math.min(clear.maxPlaceRadiusM, plant.maxRadiusM + scaledCanopy) || r + scaledCanopy > clear.outerRadiusM) {
      rejections.outerBounds += 1;
      return false;
    }
    if (plant.sightlineClearRadiusM > 0 && clear.sightlineHalfAngleRad > 0 && r < plant.sightlineClearRadiusM) {
      const theta = Math.atan2(rx, rz);
      if (Math.abs(angleDiff(theta, clear.sightlineYawRad)) < clear.sightlineHalfAngleRad) {
        rejections.sightline += 1;
        return false;
      }
    }

    for (let i = 0; i < solids.length; i += 1) {
      const other = solids[i];
      const dist = Math.hypot(other.x - rx, other.z - rz);
      if (plant.allowOverlap) {
        // Soft groundcover may sit under canopies, but not inside solid trunks or boulders.
        const trunkBlock = other.kind === 3 ? other.canopyRadiusM : other.rootRadiusM;
        if (dist < trunkBlock + scaledRoot) {
          rejections.rootOverlap += 1;
          return false;
        }
        continue;
      }
      const minRootDist = scaledRoot + other.rootRadiusM + Math.max(plant.rootMarginM, other.rootMarginM);
      if (dist < minRootDist) {
        rejections.rootOverlap += 1;
        return false;
      }
      const overlapFactor = Math.min(plant.canopyOverlapFactor, other.canopyOverlapFactor);
      const minCanopyDist = (scaledCanopy + other.canopyRadiusM) * overlapFactor;
      if (dist < minCanopyDist) {
        rejections.canopyOverlap += 1;
        return false;
      }
      const minExplicit = Math.max(plant.minSpacingM, other.minSpacingM);
      if (minExplicit > 0 && dist < minExplicit) {
        rejections.spacing += 1;
        return false;
      }
    }

    const ground = computePlantGroundY(rx, rz, scaledRoot, sampleHeight, {
      floorY: clear.floorY,
      stepHeightM,
    });
    if (!ground.ok) {
      rejections.invalidGround += 1;
      return false;
    }
    if (ground.spanY > plant.maxRootSlopeDeltaM) {
      rejections.slope += 1;
      return false;
    }

    const y = ground.groundY - plant.contactY * rScale - plant.sinkM;
    if (!isFiniteNumber(y)) {
      rejections.invalidGround += 1;
      return false;
    }

    const record = Object.freeze({
      plantId: plant.id,
      protoIdx: plant.protoIdx,
      kind: plant.kind,
      slotIndex,
      x: rx,
      y: roundTo(y, 3),
      z: rz,
      rotY: roundTo(rotY, 4),
      scale: rScale,
      tint,
      groundY: roundTo(ground.groundY, 3),
      groundSpanY: roundTo(ground.spanY, 3),
      rootRadiusM: roundTo(scaledRoot, 4),
      canopyRadiusM: roundTo(scaledCanopy, 4),
      contactY: plant.contactY,
      isTall: plant.isTall,
      allowOverlap: plant.allowOverlap,
      flags: (plant.allowOverlap ? 1 : 0) | (plant.isTall ? 2 : 0),
    });

    placements.push(record);
    if (!plant.allowOverlap) {
      solids.push({
        x: record.x,
        z: record.z,
        kind: plant.kind,
        rootRadiusM: scaledRoot,
        canopyRadiusM: scaledCanopy,
        rootMarginM: plant.rootMarginM,
        canopyOverlapFactor: plant.canopyOverlapFactor,
        minSpacingM: plant.minSpacingM,
      });
    }
    return true;
  };

  for (let p = 0; p < normalizedPlants.length; p += 1) {
    const plant = normalizedPlants[p];
    const stream = rngStreams.forkEntityStream('ecology', plant.id);
    let placed = 0;
    const target = plant.count;

    // 1. Curated anchors first (still strictly subject to clearance, overlap, and grounding).
    for (let aIdx = 0; aIdx < plant.anchors.length && placed < target; aIdx += 1) {
      const anchor = plant.anchors[aIdx];
      const ang = anchor.angleRad + (stream.next() - 0.5) * anchor.jitterAngleRad;
      const r = anchor.radiusM + (stream.next() - 0.5) * anchor.jitterRadiusM;
      const rotY = stream.next() * TWO_PI;
      const scale = anchor.scale ?? (plant.minScale + (plant.maxScale - plant.minScale) * stream.next());
      const tint = anchor.tint ?? plant.tints[Math.floor(stream.next() * plant.tints.length)];
      if (tryPlace(plant, { x: Math.sin(ang) * r, z: Math.cos(ang) * r, rotY, scale, tint }, placed)) {
        placed += 1;
      }
    }

    // 2. Stochastic deterministic sampling for any remaining count.
    const remaining = target - placed;
    if (remaining > 0) {
      const maxAttempts =
        plant.maxAttempts ??
        Math.max(MEADOW_LAYOUT_DEFAULTS.minAttemptsFloor, remaining * MEADOW_LAYOUT_DEFAULTS.maxAttemptsMultiplier);
      const bandLo = Math.max(plant.minRadiusM, effectiveClearRadiusM + plant.canopyRadiusM * plant.minScale);
      const bandHi = Math.min(plant.maxRadiusM, clear.maxPlaceRadiusM - plant.canopyRadiusM * plant.minScale);
      if (bandHi >= bandLo) {
        for (let attempt = 0; attempt < maxAttempts && placed < target; attempt += 1) {
          const ang = stream.next() * TWO_PI;
          const u = Math.pow(stream.next(), plant.radiusExponent);
          const r = bandLo + u * (bandHi - bandLo);
          const rotY = stream.next() * TWO_PI;
          const scale = plant.minScale + (plant.maxScale - plant.minScale) * stream.next();
          const tint = plant.tints[Math.floor(stream.next() * plant.tints.length)];
          if (tryPlace(plant, { x: Math.sin(ang) * r, z: Math.cos(ang) * r, rotY, scale, tint }, placed)) {
            placed += 1;
          }
        }
      }
    }

    placedByPlant[plant.id] = placed;
  }

  // Deterministic canonical sort on final output records.
  placements.sort((a, b) => {
    if (a.protoIdx !== b.protoIdx) return a.protoIdx - b.protoIdx;
    const idCmp = compareCodePoint(a.plantId, b.plantId);
    if (idCmp !== 0) return idCmp;
    return a.slotIndex - b.slotIndex;
  });

  return Object.freeze({
    ok: true,
    seed,
    regionId,
    generatorVersion,
    clearingFlatRadiusM: clear.flatRadiusM,
    obstacleClearRadiusM: clear.obstacleRadiusM,
    effectiveClearRadiusM,
    clearingFloorY: clear.floorY,
    outerRadiusM: clear.outerRadiusM,
    stepHeightM,
    placements: Object.freeze(placements),
    stats: Object.freeze({
      requestedCount: normalizedPlants.reduce((sum, pl) => sum + pl.count, 0),
      placedCount: placements.length,
      placedByPlant: Object.freeze(placedByPlant),
      rejections: Object.freeze(rejections),
    }),
  });
}

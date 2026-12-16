/**
 * @file src/core/asset_runtime/SurfaceFrame.js
 * Pure, immutable presentation frame input for shared materials, foliage, and atmosphere
 * (Turn 19 shared interface, docs/TURN19_SEED_PLAN.md section 2.2).
 *
 * Zero Three.js dependencies and zero mutable module state.
 * - `seconds` is converted directly from `frame.simMs` (holds steady while paused).
 * - `sample` values already incorporate shelter damping and local heat sources from
 *   `sampleEnvironment` and are preserved without double-damping or double-adding.
 * - Rejects non-plain objects, accessors, symbol/dangerous/unknown keys, non-finite
 *   values, unknown quality tiers, and non-unit `sunDirection` vectors with frozen
 *   `{ ok: false, reason }`.
 */

import {
  SHADER_QUALITY_TIERS,
  normalizeShaderQualityTier,
} from '../../engine/ShaderQuality.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const INPUT_KEYS = new Set(['frame', 'sample', 'tier', 'sunDirection']);
const READ_FRAME_KEYS = new Set([
  'worldId',
  'authority',
  'tick',
  'gameSec',
  'simMs',
  'round',
  'paused',
  'phase',
  'hour',
]);
const SAMPLE_KEYS = new Set(['ambientC', 'rain01', 'shelter01', 'wind', 'heatC']);
const SURFACE_FRAME_KEYS = new Set([
  'tick',
  'seconds',
  'tier',
  'sunDirection',
  'ambientC',
  'rain01',
  'shelter01',
  'wind',
  'heatC',
]);
const VEC2_KEYS = new Set(['x', 'z']);
const VEC3_KEYS = new Set(['x', 'y', 'z']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const ACCEPTED_TIER_TOKENS = new Set(['LOW', 'MEDIUM', 'HIGH', 'STANDARD', 'BALANCED']);

// Matches GelEnvelope orthonormal tolerance (1e-4) to accept Float32 unit vectors
// while rejecting unnormalized vectors.
const UNIT_VECTOR_EPSILON = 1e-4;

const fail = (reason) => Object.freeze({ ok: false, reason });
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);
const isFloat32Finite = (v) => isFiniteNumber(v) && Number.isFinite(Math.fround(v));
const isNonNegativeSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const isTrimmedNonEmptyString = (v) => typeof v === 'string' && v.length > 0 && v === v.trim();
const isNegZero = (v) => Object.is(v, -0);
const cleanZero = (v) => (v === 0 ? 0 : v);

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readExactFields(value, allowedKeys, invalidReason) {
  if (!isPlainRecord(value)) return fail(invalidReason);
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return fail(invalidReason);
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    if (!allowedKeys.has(key)) return fail('unknown_field');
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail(invalidReason);
  }
  if (keys.length !== allowedKeys.size) return fail(invalidReason);
  return value;
}

function validateUnitVec3(value) {
  const checked = readExactFields(value, VEC3_KEYS, 'invalid_sun_direction');
  if (checked.ok === false) return fail('invalid_sun_direction');
  const { x, y, z } = checked;
  if (!isFiniteNumber(x) || !isFiniteNumber(y) || !isFiniteNumber(z)) {
    return fail('invalid_sun_direction');
  }
  const len = Math.hypot(x, y, z);
  if (!Number.isFinite(len) || Math.abs(len - 1) > UNIT_VECTOR_EPSILON) {
    return fail('invalid_sun_direction');
  }
  return checked;
}

function validateWind2(value, reason) {
  const checked = readExactFields(value, VEC2_KEYS, reason);
  if (checked.ok === false) return fail(reason);
  if (!isFiniteNumber(checked.x) || !isFiniteNumber(checked.z)) {
    return fail(reason);
  }
  return checked;
}

function parseReadFrame(value) {
  const checked = readExactFields(value, READ_FRAME_KEYS, 'invalid_frame');
  if (checked.ok === false) return fail('invalid_frame');
  const { worldId, authority, tick, gameSec, simMs, round, paused, phase, hour } = checked;
  if (
    !isTrimmedNonEmptyString(worldId) ||
    typeof authority !== 'string' ||
    !VALID_AUTHORITIES.has(authority) ||
    !isNonNegativeSafeInt(tick) ||
    !isFiniteNumber(gameSec) ||
    gameSec < 0 ||
    !isFiniteNumber(simMs) ||
    simMs < 0 ||
    !(round === null || isNonNegativeSafeInt(round)) ||
    typeof paused !== 'boolean' ||
    !isTrimmedNonEmptyString(phase) ||
    !isFiniteNumber(hour) ||
    hour < 0 ||
    hour >= 24
  ) {
    return fail('invalid_frame');
  }
  const seconds = simMs / 1000;
  if (!isFloat32Finite(seconds)) return fail('invalid_frame');
  return { tick, seconds };
}

function parseSample(value) {
  const checked = readExactFields(value, SAMPLE_KEYS, 'invalid_sample');
  if (checked.ok === false) return fail('invalid_sample');
  const { ambientC, rain01, shelter01, wind, heatC } = checked;
  if (
    !isFiniteNumber(ambientC) ||
    !isFiniteNumber(rain01) ||
    rain01 < 0 ||
    rain01 > 1 ||
    !isFiniteNumber(shelter01) ||
    shelter01 < 0 ||
    shelter01 > 1 ||
    !isFiniteNumber(heatC)
  ) {
    return fail('invalid_sample');
  }
  const cleanWind = validateWind2(wind, 'invalid_sample');
  if (cleanWind.ok === false) return cleanWind;
  return { ambientC, rain01, shelter01, wind: cleanWind, heatC };
}

function parseTier(value) {
  if (!isTrimmedNonEmptyString(value)) return fail('invalid_tier');
  if (!ACCEPTED_TIER_TOKENS.has(value.toUpperCase())) return fail('invalid_tier');
  return normalizeShaderQualityTier(value);
}

/**
 * Construct a frozen pure-data surface frame from a `readFrame` snapshot,
 * a `sampleEnvironment` 5-field result, a `ShaderQuality` tier, and a unit
 * 3D `sunDirection` vector.
 *
 * Consumed by downstream Turn 19 work packages (WP-19I, WP-19J, WP-19N, WP-19O).
 */
export function surfaceFrame(input) {
  if (!isPlainRecord(input)) return fail('invalid_input');
  const keys = Reflect.ownKeys(input);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return fail('invalid_input');
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    if (!INPUT_KEYS.has(key)) return fail('unknown_field');
    const desc = Object.getOwnPropertyDescriptor(input, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail('invalid_input');
  }

  const parsedFrame = hasOwn(input, 'frame') ? parseReadFrame(input.frame) : fail('invalid_frame');
  if (parsedFrame.ok === false) return parsedFrame;

  const parsedSample = hasOwn(input, 'sample') ? parseSample(input.sample) : fail('invalid_sample');
  if (parsedSample.ok === false) return parsedSample;

  const canonicalTier = hasOwn(input, 'tier') ? parseTier(input.tier) : fail('invalid_tier');
  if (canonicalTier.ok === false) return canonicalTier;

  const unitSun = hasOwn(input, 'sunDirection')
    ? validateUnitVec3(input.sunDirection)
    : fail('invalid_sun_direction');
  if (unitSun.ok === false) return unitSun;

  return Object.freeze({
    tick: cleanZero(parsedFrame.tick),
    seconds: cleanZero(parsedFrame.seconds),
    tier: canonicalTier,
    sunDirection: Object.freeze({
      x: cleanZero(unitSun.x),
      y: cleanZero(unitSun.y),
      z: cleanZero(unitSun.z),
    }),
    ambientC: cleanZero(parsedSample.ambientC),
    rain01: cleanZero(parsedSample.rain01),
    shelter01: cleanZero(parsedSample.shelter01),
    wind: Object.freeze({
      x: cleanZero(parsedSample.wind.x),
      z: cleanZero(parsedSample.wind.z),
    }),
    heatC: cleanZero(parsedSample.heatC),
  });
}

/**
 * Validate an already-constructed surface frame passed to `applySurfaceFrame`.
 * Returns the original frozen instance without allocating when already canonical.
 */
export function readSurfaceFrame(value) {
  if (value === null || value === undefined) return fail('missing_frame');
  const checked = readExactFields(value, SURFACE_FRAME_KEYS, 'invalid_surface_frame');
  if (checked.ok === false) {
    return checked.reason === 'dangerous_property' ? checked : fail('invalid_surface_frame');
  }

  const { tick, seconds, tier, sunDirection, ambientC, rain01, shelter01, wind, heatC } = checked;
  if (
    !isNonNegativeSafeInt(tick) ||
    !isFloat32Finite(seconds) ||
    seconds < 0 ||
    typeof tier !== 'string' ||
    !hasOwn(SHADER_QUALITY_TIERS, tier) ||
    !isFiniteNumber(ambientC) ||
    !isFiniteNumber(rain01) ||
    rain01 < 0 ||
    rain01 > 1 ||
    !isFiniteNumber(shelter01) ||
    shelter01 < 0 ||
    shelter01 > 1 ||
    !isFiniteNumber(heatC)
  ) {
    return fail('invalid_surface_frame');
  }

  const unitSun = validateUnitVec3(sunDirection);
  if (unitSun.ok === false) return fail('invalid_sun_direction');

  const cleanWind = validateWind2(wind, 'invalid_surface_frame');
  if (cleanWind.ok === false) return cleanWind;

  if (
    Object.isFrozen(checked) &&
    Object.isFrozen(unitSun) &&
    Object.isFrozen(cleanWind) &&
    !isNegZero(tick) &&
    !isNegZero(seconds) &&
    !isNegZero(unitSun.x) &&
    !isNegZero(unitSun.y) &&
    !isNegZero(unitSun.z) &&
    !isNegZero(ambientC) &&
    !isNegZero(rain01) &&
    !isNegZero(shelter01) &&
    !isNegZero(cleanWind.x) &&
    !isNegZero(cleanWind.z) &&
    !isNegZero(heatC)
  ) {
    return checked;
  }

  return Object.freeze({
    tick: cleanZero(tick),
    seconds: cleanZero(seconds),
    tier,
    sunDirection: Object.freeze({
      x: cleanZero(unitSun.x),
      y: cleanZero(unitSun.y),
      z: cleanZero(unitSun.z),
    }),
    ambientC: cleanZero(ambientC),
    rain01: cleanZero(rain01),
    shelter01: cleanZero(shelter01),
    wind: Object.freeze({
      x: cleanZero(cleanWind.x),
      z: cleanZero(cleanWind.z),
    }),
    heatC: cleanZero(heatC),
  });
}

/**
 * Value equality check for two validated canonical surface frames.
 */
export function sameSurfaceFrame(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.tick === b.tick &&
    a.seconds === b.seconds &&
    a.tier === b.tier &&
    a.sunDirection.x === b.sunDirection.x &&
    a.sunDirection.y === b.sunDirection.y &&
    a.sunDirection.z === b.sunDirection.z &&
    a.ambientC === b.ambientC &&
    a.rain01 === b.rain01 &&
    a.shelter01 === b.shelter01 &&
    a.wind.x === b.wind.x &&
    a.wind.z === b.wind.z &&
    a.heatC === b.heatC
  );
}

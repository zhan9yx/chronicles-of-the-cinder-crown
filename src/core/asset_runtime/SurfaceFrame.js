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
  SHADER_QUALITY_PRESETS,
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
// Matches MaterialChannels Float32 finite uniform bound and AtmosphereAndWeather3D calm floor.
const FLOAT32_MAX = 3.4e38;
const WIND_CALM_EPSILON = 1e-5;

const ZERO_VEC2 = Object.freeze({ x: 0, z: 0 });
const CALM_WIND = Object.freeze({
  space: 'world_xz',
  x: 0,
  z: 0,
  speedMps: 0,
  direction: ZERO_VEC2,
  calm: true,
  clamped: false,
});

// Sorted lexicographically by id to match AtmosphereAndWeather3D STATIC_CAPABILITY_GAPS.
const ATMOSPHERE_FEATURE_SPECS = Object.freeze([
  Object.freeze({
    id: 'atmosphere_thermal_uniform',
    target: 'AtmosphereAndWeather3D',
    bit: 1 << 0,
    unsupportedReason: 'no_temperature_grading_uniform',
  }),
  Object.freeze({
    id: 'sky_cloud_wind_vector',
    target: 'CelestialSkyAndAuroraDome3D',
    bit: 1 << 1,
    unsupportedReason: 'no_wind_advection_uniform',
  }),
  Object.freeze({
    id: 'sky_dome_secondary_rainbow_toggle',
    target: 'CelestialSkyAndAuroraDome3D',
    bit: 1 << 2,
    unsupportedReason: 'single_rainbow_veil_uniform',
  }),
  Object.freeze({
    id: 'volumetric_curtain_shader_tier',
    target: 'VolumetricWeatherCurtainRenderer3D',
    bit: 1 << 3,
    unsupportedReason: 'instance_budget_scaling_only',
  }),
]);

const ATMOSPHERE_FEATURE_KEYS = new Set(ATMOSPHERE_FEATURE_SPECS.map((spec) => spec.id));
const ATMOSPHERE_CAPABILITY_KEYS = new Set([
  'standardDerivatives',
  'contextLost',
  ...ATMOSPHERE_FEATURE_KEYS,
]);
const ATMOSPHERE_OPTION_KEYS = new Set([
  'features',
  'capabilities',
  'maxQualityTier',
  'configGeneration',
  'secondaryRainbow',
]);
const GAP_NO_DERIVATIVES = Object.freeze({
  id: 'no_standard_derivatives',
  target: 'AtmosphereAndWeather3D',
  reason: 'downgraded_to_low_tier',
});
const GAP_TIER_CLAMPED = Object.freeze({
  id: 'quality_tier_clamped',
  target: 'AtmosphereAndWeather3D',
  reason: 'clamped_to_max_approved_budget',
});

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

const clampF32 = (v) => (v < -FLOAT32_MAX ? -FLOAT32_MAX : v > FLOAT32_MAX ? FLOAT32_MAX : v);
const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function readOptionalFields(value, allowedKeys, invalidReason) {
  if (!isPlainRecord(value)) return fail(invalidReason);
  const out = Object.create(null);
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return fail(invalidReason);
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    if (!allowedKeys.has(key)) return fail('unknown_field');
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail(invalidReason);
    out[key] = desc.value;
  }
  return out;
}

function parseBooleanMap(value, allowedKeys, invalidReason) {
  const checked = readOptionalFields(value, allowedKeys, invalidReason);
  if (checked.ok === false) return checked;
  const keys = Object.keys(checked);
  for (let i = 0; i < keys.length; i += 1) {
    if (typeof checked[keys[i]] !== 'boolean') return fail(invalidReason);
  }
  return checked;
}

function parseAtmosphereOptions(options) {
  if (options === undefined) {
    return {
      features: Object.create(null),
      capabilities: Object.create(null),
      maxQualityTier: null,
      configGeneration: null,
      secondaryRainbow: null,
    };
  }
  const checked = readOptionalFields(options, ATMOSPHERE_OPTION_KEYS, 'invalid_options');
  if (checked.ok === false) return checked;

  let features = Object.create(null);
  if (hasOwn(checked, 'features') && checked.features !== undefined) {
    features = parseBooleanMap(checked.features, ATMOSPHERE_FEATURE_KEYS, 'invalid_features');
    if (features.ok === false) return features;
  }

  let capabilities = Object.create(null);
  if (hasOwn(checked, 'capabilities') && checked.capabilities !== undefined) {
    capabilities = parseBooleanMap(
      checked.capabilities,
      ATMOSPHERE_CAPABILITY_KEYS,
      'invalid_capabilities'
    );
    if (capabilities.ok === false) return capabilities;
  }

  let maxQualityTier = null;
  if (
    hasOwn(checked, 'maxQualityTier') &&
    checked.maxQualityTier !== undefined &&
    checked.maxQualityTier !== null
  ) {
    const parsedTier = parseTier(checked.maxQualityTier);
    if (parsedTier.ok === false) return fail('invalid_max_quality_tier');
    maxQualityTier = parsedTier;
  }

  let configGeneration = null;
  if (
    hasOwn(checked, 'configGeneration') &&
    checked.configGeneration !== undefined &&
    checked.configGeneration !== null
  ) {
    if (!isNonNegativeSafeInt(checked.configGeneration)) {
      return fail('invalid_config_generation');
    }
    configGeneration = cleanZero(checked.configGeneration);
  }

  let secondaryRainbow = null;
  if (
    hasOwn(checked, 'secondaryRainbow') &&
    checked.secondaryRainbow !== undefined &&
    checked.secondaryRainbow !== null
  ) {
    if (typeof checked.secondaryRainbow !== 'boolean') {
      return fail('invalid_secondary_rainbow');
    }
    secondaryRainbow = checked.secondaryRainbow;
  }

  return {
    features,
    capabilities,
    maxQualityTier,
    configGeneration,
    secondaryRainbow,
  };
}

function resolveEffectiveTier(requestedTier, maxQualityTier, standardDerivatives) {
  let effective = requestedTier;
  if (
    maxQualityTier !== null &&
    SHADER_QUALITY_PRESETS[maxQualityTier].level < SHADER_QUALITY_PRESETS[effective].level
  ) {
    effective = maxQualityTier;
  }
  if (standardDerivatives === false) {
    effective = SHADER_QUALITY_TIERS.LOW;
  }
  return effective;
}

function projectWorldWind(wind) {
  const wx = wind.x;
  const wz = wind.z;
  const absMax = Math.max(Math.abs(wx), Math.abs(wz));
  if (absMax === 0) return CALM_WIND;
  const sx = wx / absMax;
  const sz = wz / absMax;
  const scaledLen = Math.hypot(sx, sz);
  const rawSpeed = Math.hypot(wx, wz);
  if (Number.isFinite(rawSpeed) && rawSpeed <= WIND_CALM_EPSILON) {
    return CALM_WIND;
  }
  const dirX = cleanZero(sx / scaledLen);
  const dirZ = cleanZero(sz / scaledLen);
  const clamped = !Number.isFinite(rawSpeed) || rawSpeed > FLOAT32_MAX;
  const speedMps = cleanZero(clamped ? FLOAT32_MAX : rawSpeed);
  return Object.freeze({
    space: 'world_xz',
    x: cleanZero(clamped ? dirX * FLOAT32_MAX : wx),
    z: cleanZero(clamped ? dirZ * FLOAT32_MAX : wz),
    speedMps,
    direction: Object.freeze({ x: dirX, z: dirZ }),
    calm: false,
    clamped,
  });
}

function evaluateAtmosphereFeature(spec, requested, supported, contextLost, sheltered, secondaryRainbow) {
  let gapReason = null;
  if (contextLost === true) {
    gapReason = 'context_lost';
  } else if (supported === false) {
    gapReason = spec.unsupportedReason;
  } else if (supported === null) {
    gapReason = 'missing_capability';
  } else if (!requested) {
    gapReason = 'disabled_by_option';
  } else if (sheltered) {
    gapReason = 'sheltered_sky_frame';
  } else if (spec.id === 'sky_dome_secondary_rainbow_toggle' && secondaryRainbow === null) {
    gapReason = 'missing_secondary_rainbow';
  }

  let permReason;
  if (!requested) {
    permReason = 'disabled_by_option';
  } else if (gapReason !== null) {
    permReason = gapReason;
  } else {
    permReason = 'permitted';
  }

  const permission = Object.freeze({
    id: spec.id,
    target: spec.target,
    bit: spec.bit,
    requested,
    supported,
    permitted: permReason === 'permitted',
    reason: permReason,
  });
  const gap = gapReason === null
    ? null
    : Object.freeze({ id: spec.id, target: spec.target, reason: gapReason });

  return { permission, gap };
}

/**
 * Project a validated `SurfaceFrame` into immutable, read-only atmosphere, sky,
 * and volumetric curtain shader inputs with explicit per-feature permissions,
 * capability bitmasks, and missing-input reporting (Turn 23 section 7).
 *
 * Units and invariants:
 * - Reuses `readSurfaceFrame` without mutating, copying over, or altering legacy
 *   `SurfaceFrame` serialization or `sameSurfaceFrame`.
 * - Preserves `tick` and `seconds` (`simMs / 1000`) with zero second clock or RNG.
 * - Preserves `ambientC` and `heatC` independently in degrees Celsius without
 *   double-adding (`ambientC` from `sampleEnvironment` already includes bounded `heatC`).
 * - Projects `wind` strictly in world horizontal XZ coordinates (`m/s`), invariant
 *   under camera motion and quality tier downgrade.
 * - Omitted `options.features` stay `false` (no change to legacy inputs or quality).
 * - Omitted `options.capabilities` entries remain `null` and are listed in `missing`
 *   so absent measurements are never treated as verified support.
 *
 * Consumed by downstream Turn 23 work packages (WP-23X, WP-23Y, WP-23AK).
 */
export function projectAtmosphereInputs(frame, options) {
  const parsed = readSurfaceFrame(frame);
  if (parsed.ok === false) return parsed;

  const opts = parseAtmosphereOptions(options);
  if (opts.ok === false) return opts;

  const standardDerivatives = hasOwn(opts.capabilities, 'standardDerivatives')
    ? opts.capabilities.standardDerivatives
    : null;
  const contextLost = hasOwn(opts.capabilities, 'contextLost')
    ? opts.capabilities.contextLost
    : null;

  const effectiveTier = resolveEffectiveTier(
    parsed.tier,
    opts.maxQualityTier,
    standardDerivatives
  );
  const preset = SHADER_QUALITY_PRESETS[effectiveTier];
  const rainbowPreset = preset.effects.rainbow;
  const sheltered = parsed.shelter01 > 0;
  const tierClamped = effectiveTier !== parsed.tier;

  const missing = [];
  if (standardDerivatives === null) missing.push('capabilities.standardDerivatives');
  if (contextLost === null) missing.push('capabilities.contextLost');

  const capabilitiesOut = { standardDerivatives, contextLost };
  const permissionsOut = {};
  const permissionList = [];
  const gaps = [];
  let requestedMask = 0;
  let supportedMask = 0;
  let reportedMask = 0;
  let permittedMask = 0;

  for (let i = 0; i < ATMOSPHERE_FEATURE_SPECS.length; i += 1) {
    const spec = ATMOSPHERE_FEATURE_SPECS[i];
    const requested = opts.features[spec.id] === true;
    const supported = hasOwn(opts.capabilities, spec.id) ? opts.capabilities[spec.id] : null;
    capabilitiesOut[spec.id] = supported;
    if (supported === null) {
      missing.push(`capabilities.${spec.id}`);
    } else {
      reportedMask |= spec.bit;
      if (supported) supportedMask |= spec.bit;
    }
    if (requested) requestedMask |= spec.bit;
    if (requested && spec.id === 'sky_dome_secondary_rainbow_toggle' && opts.secondaryRainbow === null) {
      missing.push('secondaryRainbow');
    }

    const { permission, gap } = evaluateAtmosphereFeature(
      spec,
      requested,
      supported,
      contextLost,
      sheltered,
      opts.secondaryRainbow
    );
    permissionsOut[spec.id] = permission;
    permissionList.push(permission);
    if (permission.permitted) permittedMask |= spec.bit;
    if (gap !== null) gaps.push(gap);
  }

  if (standardDerivatives === false) gaps.push(GAP_NO_DERIVATIVES);
  if (tierClamped) gaps.push(GAP_TIER_CLAMPED);

  gaps.sort((a, b) => compareStrings(a.id, b.id));
  missing.sort(compareStrings);

  const windProjection = projectWorldWind(parsed.wind);
  const thermalAmbientC = cleanZero(clampF32(parsed.ambientC));
  const thermalHeatC = cleanZero(clampF32(parsed.heatC));
  const thermalClamped = thermalAmbientC !== parsed.ambientC || thermalHeatC !== parsed.heatC;

  const thermalPerm = permissionsOut.atmosphere_thermal_uniform;
  const cloudWindPerm = permissionsOut.sky_cloud_wind_vector;
  const secondaryRainbowPerm = permissionsOut.sky_dome_secondary_rainbow_toggle;
  const curtainPerm = permissionsOut.volumetric_curtain_shader_tier;

  return Object.freeze({
    ok: true,
    frame: parsed,
    tick: parsed.tick,
    seconds: parsed.seconds,
    tier: effectiveTier,
    requestedTier: parsed.tier,
    tierLevel: preset.level,
    tierClamped,
    maxQualityTier: opts.maxQualityTier,
    configGeneration: opts.configGeneration,
    sunDirection: parsed.sunDirection,
    ambientC: parsed.ambientC,
    heatC: parsed.heatC,
    rain01: parsed.rain01,
    shelter01: parsed.shelter01,
    sheltered,
    wind: parsed.wind,
    active: permittedMask !== 0,
    anyRequested: requestedMask !== 0,
    capabilities: Object.freeze(capabilitiesOut),
    masks: Object.freeze({
      requested: requestedMask,
      supported: supportedMask,
      reported: reportedMask,
      permitted: permittedMask,
    }),
    permissions: Object.freeze(permissionsOut),
    permissionList: Object.freeze(permissionList),
    capabilityGaps: Object.freeze(gaps),
    missing: Object.freeze(missing),
    thermal: Object.freeze({
      permitted: thermalPerm.permitted,
      ambientC: thermalAmbientC,
      heatC: thermalHeatC,
      clamped: thermalClamped,
      reason: thermalPerm.reason,
    }),
    sky: Object.freeze({
      tick: parsed.tick,
      seconds: parsed.seconds,
      tier: effectiveTier,
      requestedTier: parsed.tier,
      sunDirection: parsed.sunDirection,
      rain01: parsed.rain01,
      shelter01: parsed.shelter01,
      sheltered,
      cloudWind: Object.freeze({
        permitted: cloudWindPerm.permitted,
        space: windProjection.space,
        x: windProjection.x,
        z: windProjection.z,
        speedMps: windProjection.speedMps,
        direction: windProjection.direction,
        calm: windProjection.calm,
        clamped: windProjection.clamped,
        reason: cloudWindPerm.reason,
      }),
      secondaryRainbow: Object.freeze({
        permitted: secondaryRainbowPerm.permitted,
        value: opts.secondaryRainbow,
        allowedByTier: rainbowPreset.allowSecondaryArc,
        primaryAllowedByTier: rainbowPreset.allowPrimaryArc,
        opacityScale: cleanZero(rainbowPreset.secondaryOpacityScale),
        reason: secondaryRainbowPerm.reason,
      }),
    }),
    curtain: Object.freeze({
      permitted: curtainPerm.permitted,
      tick: parsed.tick,
      seconds: parsed.seconds,
      tier: effectiveTier,
      requestedTier: parsed.tier,
      tierLevel: preset.level,
      tierClamped,
      rain01: parsed.rain01,
      shelter01: parsed.shelter01,
      sheltered,
      wind: windProjection,
      reason: curtainPerm.reason,
    }),
  });
}

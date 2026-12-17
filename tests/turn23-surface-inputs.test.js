import test from 'node:test';
import assert from 'node:assert/strict';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { SHADER_QUALITY_TIERS } from '../src/engine/ShaderQuality.js';
import * as SurfaceFrameModule from '../src/core/asset_runtime/SurfaceFrame.js';
import {
  surfaceFrame,
  readSurfaceFrame,
  sameSurfaceFrame,
  projectAtmosphereInputs,
} from '../src/core/asset_runtime/SurfaceFrame.js';

const WORLD_ID = 'world_turn23_surface_inputs';
const DAY_SUN = Object.freeze({ x: 0, y: 0.8, z: 0.6 });
const ALL_CAPS_TRUE = Object.freeze({
  standardDerivatives: true,
  contextLost: false,
  atmosphere_thermal_uniform: true,
  sky_cloud_wind_vector: true,
  sky_dome_secondary_rainbow_toggle: true,
  volumetric_curtain_shader_tier: true,
});
const ALL_CAPS_FALSE = Object.freeze({
  standardDerivatives: true,
  contextLost: false,
  atmosphere_thermal_uniform: false,
  sky_cloud_wind_vector: false,
  sky_dome_secondary_rainbow_toggle: false,
  volumetric_curtain_shader_tier: false,
});

const near = (a, b, eps = 1e-12) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

function assertDeepFrozen(value, seen = new Set()) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return;
  if (seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true, 'expected value to be frozen');
  for (const key of Reflect.ownKeys(value)) {
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc && Object.prototype.hasOwnProperty.call(desc, 'value')) {
      assertDeepFrozen(desc.value, seen);
    }
  }
}

function makeSurfaceFrame({
  tick = 4,
  simMs = 12500,
  hour = 14,
  paused = false,
  authority = 'solo',
  tier = 'HIGH',
  sunDirection = DAY_SUN,
  weather = 'rain',
  shelter = 0,
  wind = { x: 6, z: -8 },
  climate01 = 0.5,
  heatSources = [],
} = {}) {
  const clock = new WorldClock({ totalGameSeconds: Math.floor(hour * 3600) });
  const frame = readFrame({ worldId: WORLD_ID, authority, clock, tick, simMs, round: 0, paused });
  assert.notEqual(frame.ok, false);
  const sample = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01,
    hour,
    weather,
    shelter,
    wind,
    heatSources,
  });
  assert.notEqual(sample.ok, false);
  const sf = surfaceFrame({ frame, sample, tier, sunDirection });
  assert.notEqual(sf.ok, false);
  return sf;
}

test('SurfaceFrame exports only the canonical contract plus projectAtmosphereInputs', () => {
  assert.deepEqual(Object.keys(SurfaceFrameModule).sort(), [
    'projectAtmosphereInputs',
    'readSurfaceFrame',
    'sameSurfaceFrame',
    'surfaceFrame',
  ]);
});

test('omitted and empty options keep legacy frame, serialization, quality, and flags untouched', () => {
  const sf = makeSurfaceFrame({ tick: 9, simMs: 7500, tier: 'HIGH', wind: { x: 3, z: 4 } });
  const beforeJson = JSON.stringify(sf);
  const beforeClone = JSON.parse(beforeJson);

  const origRandom = Math.random;
  const origDateNow = Date.now;
  const origPerfNow = performance.now;
  let randomCalls = 0;
  let dateCalls = 0;
  let perfCalls = 0;
  Math.random = () => {
    randomCalls += 1;
    return origRandom();
  };
  Date.now = () => {
    dateCalls += 1;
    return origDateNow();
  };
  performance.now = () => {
    perfCalls += 1;
    return origPerfNow.call(performance);
  };

  let pOmitted;
  let pEmpty;
  let pNullProto;
  let pExplicitUndef;
  try {
    pOmitted = projectAtmosphereInputs(sf);
    pEmpty = projectAtmosphereInputs(sf, {});
    pNullProto = projectAtmosphereInputs(sf, Object.create(null));
    pExplicitUndef = projectAtmosphereInputs(sf, {
      features: undefined,
      capabilities: undefined,
      maxQualityTier: undefined,
      configGeneration: undefined,
      secondaryRainbow: undefined,
    });
  } finally {
    Math.random = origRandom;
    Date.now = origDateNow;
    performance.now = origPerfNow;
  }

  assert.equal(randomCalls, 0);
  assert.equal(dateCalls, 0);
  assert.equal(perfCalls, 0);

  assert.equal(JSON.stringify(sf), beforeJson);
  assert.equal(readSurfaceFrame(sf), sf);
  assert.equal(sameSurfaceFrame(sf, beforeClone), true);
  assert.deepEqual(Object.keys(sf).sort(), [
    'ambientC',
    'heatC',
    'rain01',
    'seconds',
    'shelter01',
    'sunDirection',
    'tick',
    'tier',
    'wind',
  ]);

  assert.deepEqual(pEmpty, pOmitted);
  assert.deepEqual(pNullProto, pOmitted);
  assert.deepEqual(pExplicitUndef, pOmitted);
  assertDeepFrozen(pOmitted);

  assert.equal(pOmitted.ok, true);
  assert.equal(pOmitted.frame, sf);
  assert.equal(pOmitted.sunDirection, sf.sunDirection);
  assert.equal(pOmitted.wind, sf.wind);
  assert.equal(pOmitted.tick, 9);
  assert.equal(pOmitted.seconds, 7.5);
  assert.equal(pOmitted.tier, SHADER_QUALITY_TIERS.HIGH);
  assert.equal(pOmitted.requestedTier, SHADER_QUALITY_TIERS.HIGH);
  assert.equal(pOmitted.tierLevel, 2);
  assert.equal(pOmitted.tierClamped, false);
  assert.equal(pOmitted.maxQualityTier, null);
  assert.equal(pOmitted.configGeneration, null);
  assert.equal(pOmitted.active, false);
  assert.equal(pOmitted.anyRequested, false);
  assert.equal(pOmitted.sheltered, false);
  assert.deepEqual(pOmitted.masks, { requested: 0, supported: 0, reported: 0, permitted: 0 });
  assert.deepEqual(pOmitted.capabilities, {
    standardDerivatives: null,
    contextLost: null,
    atmosphere_thermal_uniform: null,
    sky_cloud_wind_vector: null,
    sky_dome_secondary_rainbow_toggle: null,
    volumetric_curtain_shader_tier: null,
  });
  assert.deepEqual(pOmitted.missing, [
    'capabilities.atmosphere_thermal_uniform',
    'capabilities.contextLost',
    'capabilities.sky_cloud_wind_vector',
    'capabilities.sky_dome_secondary_rainbow_toggle',
    'capabilities.standardDerivatives',
    'capabilities.volumetric_curtain_shader_tier',
  ]);
  assert.deepEqual(
    pOmitted.capabilityGaps.map((g) => [g.id, g.reason]),
    [
      ['atmosphere_thermal_uniform', 'missing_capability'],
      ['sky_cloud_wind_vector', 'missing_capability'],
      ['sky_dome_secondary_rainbow_toggle', 'missing_capability'],
      ['volumetric_curtain_shader_tier', 'missing_capability'],
    ]
  );
  for (const perm of pOmitted.permissionList) {
    assert.equal(perm.requested, false);
    assert.equal(perm.supported, null);
    assert.equal(perm.permitted, false);
    assert.equal(perm.reason, 'disabled_by_option');
  }
  assert.equal(pOmitted.thermal.permitted, false);
  assert.equal(pOmitted.sky.cloudWind.permitted, false);
  assert.equal(pOmitted.sky.secondaryRainbow.permitted, false);
  assert.equal(pOmitted.sky.secondaryRainbow.value, null);
  assert.equal(pOmitted.curtain.permitted, false);
});

test('exemplar: same wind frame across two cameras and tier downgrade keeps identical direction and leaves source unchanged', () => {
  const sfHigh = makeSurfaceFrame({ tick: 12, simMs: 24000, tier: 'HIGH', wind: { x: 6, z: -8 } });
  const sfLow = makeSurfaceFrame({ tick: 12, simMs: 24000, tier: 'LOW', wind: { x: 6, z: -8 } });
  const sfHighJson = JSON.stringify(sfHigh);

  // Camera state cannot enter or perturb world-space wind projection.
  const cameraA = { position: { x: 0, y: 5, z: 0 }, yaw: 0 };
  const cameraB = { position: { x: -420, y: 80, z: 310 }, yaw: Math.PI * 0.75 };
  assert.deepEqual(projectAtmosphereInputs(sfHigh, { camera: cameraA }), {
    ok: false,
    reason: 'unknown_field',
  });
  assert.deepEqual(projectAtmosphereInputs(sfHigh, { camera: cameraB }), {
    ok: false,
    reason: 'unknown_field',
  });

  const opts = {
    features: { sky_cloud_wind_vector: true, volumetric_curtain_shader_tier: true },
    capabilities: ALL_CAPS_TRUE,
    configGeneration: 1,
  };
  const projCamA = projectAtmosphereInputs(sfHigh, opts);
  const projCamB = projectAtmosphereInputs(sfHigh, opts);
  const projMedCap = projectAtmosphereInputs(sfHigh, { ...opts, maxQualityTier: 'standard' });
  const projLowCap = projectAtmosphereInputs(sfHigh, { ...opts, maxQualityTier: 'low' });
  const projNoDeriv = projectAtmosphereInputs(sfHigh, {
    ...opts,
    capabilities: { ...ALL_CAPS_TRUE, standardDerivatives: false },
  });
  const projLowFrame = projectAtmosphereInputs(sfLow, opts);

  assert.equal(projCamA.ok, true);
  assert.equal(projCamB.ok, true);
  assert.equal(projMedCap.tier, SHADER_QUALITY_TIERS.MEDIUM);
  assert.equal(projMedCap.tierLevel, 1);
  assert.equal(projMedCap.tierClamped, true);
  assert.equal(projLowCap.tier, SHADER_QUALITY_TIERS.LOW);
  assert.equal(projLowCap.tierLevel, 0);
  assert.equal(projLowCap.tierClamped, true);
  assert.equal(projNoDeriv.tier, SHADER_QUALITY_TIERS.LOW);
  assert.equal(projNoDeriv.tierClamped, true);
  assert.equal(projLowFrame.tier, SHADER_QUALITY_TIERS.LOW);
  assert.equal(projLowFrame.tierClamped, false);

  for (const proj of [projCamA, projCamB, projMedCap, projLowCap, projNoDeriv, projLowFrame]) {
    assert.equal(proj.sky.cloudWind.permitted, true);
    assert.equal(proj.sky.cloudWind.space, 'world_xz');
    assert.equal(proj.sky.cloudWind.calm, false);
    assert.equal(proj.sky.cloudWind.x, 6);
    assert.equal(proj.sky.cloudWind.z, -8);
    assert.equal(proj.sky.cloudWind.speedMps, 10);
    near(proj.sky.cloudWind.direction.x, 0.6);
    near(proj.sky.cloudWind.direction.z, -0.8);
    assert.deepEqual(proj.curtain.wind, {
      space: 'world_xz',
      x: 6,
      z: -8,
      speedMps: 10,
      direction: { x: 0.6, z: -0.8 },
      calm: false,
      clamped: false,
    });
  }

  // Ceilings never upgrade a lower frame tier.
  const noUpgrade = projectAtmosphereInputs(sfLow, { ...opts, maxQualityTier: 'HIGH' });
  assert.equal(noUpgrade.tier, SHADER_QUALITY_TIERS.LOW);
  assert.equal(noUpgrade.tierClamped, false);
  assert.equal(
    noUpgrade.capabilityGaps.some((g) => g.id === 'quality_tier_clamped'),
    false
  );

  // Accepted tier aliases normalize cleanly.
  for (const [alias, expected] of [
    ['low', 'LOW'],
    ['MEDIUM', 'MEDIUM'],
    ['medium', 'MEDIUM'],
    ['standard', 'MEDIUM'],
    ['balanced', 'MEDIUM'],
    ['high', 'HIGH'],
  ]) {
    const res = projectAtmosphereInputs(sfHigh, { maxQualityTier: alias });
    assert.equal(res.maxQualityTier, expected);
    assert.equal(res.tier, expected);
  }

  // Missing standard derivatives emits expected sorted gaps without duplicating clamp on LOW.
  assert.deepEqual(
    projNoDeriv.capabilityGaps.filter(
      (g) => g.id === 'no_standard_derivatives' || g.id === 'quality_tier_clamped'
    ),
    [
      {
        id: 'no_standard_derivatives',
        target: 'AtmosphereAndWeather3D',
        reason: 'downgraded_to_low_tier',
      },
      {
        id: 'quality_tier_clamped',
        target: 'AtmosphereAndWeather3D',
        reason: 'clamped_to_max_approved_budget',
      },
    ]
  );
  const lowNoDeriv = projectAtmosphereInputs(sfLow, {
    capabilities: { ...ALL_CAPS_TRUE, standardDerivatives: false },
  });
  assert.equal(
    lowNoDeriv.capabilityGaps.some((g) => g.id === 'no_standard_derivatives'),
    true
  );
  assert.equal(
    lowNoDeriv.capabilityGaps.some((g) => g.id === 'quality_tier_clamped'),
    false
  );

  assert.equal(JSON.stringify(sfHigh), sfHighJson);
  assert.equal(sameSurfaceFrame(sfHigh, projCamA.frame), true);
  assert.equal(sameSurfaceFrame(sfHigh, sfLow), false);
});

test('world wind handles calm, reversal, subnormal, and Float32-overflowing finite magnitudes safely', () => {
  for (const wind of [
    { x: 0, z: 0 },
    { x: -0, z: -0 },
    { x: 1e-6, z: -1e-6 },
    { x: 1e-5, z: 0 },
    { x: 1e-320, z: 0 },
  ]) {
    const sf = makeSurfaceFrame({ wind });
    const proj = projectAtmosphereInputs(sf);
    assert.equal(proj.sky.cloudWind.calm, true);
    assert.equal(proj.sky.cloudWind.speedMps, 0);
    assert.deepEqual(proj.sky.cloudWind.direction, { x: 0, z: 0 });
    assert.equal(Object.is(proj.sky.cloudWind.x, 0), true);
    assert.equal(Object.is(proj.sky.cloudWind.z, 0), true);
    assert.equal(Object.is(proj.sky.cloudWind.direction.x, 0), true);
    assert.equal(Object.is(proj.sky.cloudWind.direction.z, 0), true);
  }

  const fwd = projectAtmosphereInputs(makeSurfaceFrame({ wind: { x: 3, z: -4 } }));
  const rev = projectAtmosphereInputs(makeSurfaceFrame({ wind: { x: -3, z: 4 } }));
  assert.equal(fwd.sky.cloudWind.speedMps, rev.sky.cloudWind.speedMps);
  near(fwd.sky.cloudWind.direction.x, -rev.sky.cloudWind.direction.x);
  near(fwd.sky.cloudWind.direction.z, -rev.sky.cloudWind.direction.z);

  const hugeSkew = projectAtmosphereInputs(makeSurfaceFrame({ wind: { x: 6e307, z: 8e307 } }));
  assert.equal(hugeSkew.sky.cloudWind.calm, false);
  assert.equal(hugeSkew.sky.cloudWind.clamped, true);
  assert.equal(Number.isFinite(Math.fround(hugeSkew.sky.cloudWind.x)), true);
  assert.equal(Number.isFinite(Math.fround(hugeSkew.sky.cloudWind.z)), true);
  assert.equal(Number.isFinite(Math.fround(hugeSkew.sky.cloudWind.speedMps)), true);
  near(hugeSkew.sky.cloudWind.direction.x, 0.6, 1e-12);
  near(hugeSkew.sky.cloudWind.direction.z, 0.8, 1e-12);
  assert.equal(hugeSkew.wind.x, 6e307);
  assert.equal(hugeSkew.wind.z, 8e307);

  const hugeDiag = projectAtmosphereInputs(makeSurfaceFrame({ wind: { x: 1.5e308, z: 1.5e308 } }));
  assert.equal(hugeDiag.sky.cloudWind.clamped, true);
  assert.equal(Number.isFinite(Math.fround(hugeDiag.sky.cloudWind.speedMps)), true);
  near(hugeDiag.sky.cloudWind.direction.x, Math.SQRT1_2, 1e-12);
  near(hugeDiag.sky.cloudWind.direction.z, Math.SQRT1_2, 1e-12);
});

test('permissions, capability masks, partial readiness, thermal independence, and secondary rainbow gates hold', () => {
  const sf = makeSurfaceFrame({
    tick: 5,
    simMs: 5000,
    tier: 'HIGH',
    weather: 'clear',
    heatSources: [{ key: 'hearth', position: { x: 0, y: 0, z: 0 }, radiusM: 6, deltaC: 11 }],
  });

  // Only cloud wind ready: remaining three keep legacy AtmosphereAndWeather3D gap reasons.
  const partial = projectAtmosphereInputs(sf, {
    features: { sky_cloud_wind_vector: true },
    capabilities: { ...ALL_CAPS_FALSE, sky_cloud_wind_vector: true },
    configGeneration: 3,
  });
  assert.equal(partial.active, true);
  assert.equal(partial.anyRequested, true);
  assert.equal(partial.configGeneration, 3);
  assert.deepEqual(partial.masks, {
    requested: 0b0010,
    supported: 0b0010,
    reported: 0b1111,
    permitted: 0b0010,
  });
  assert.deepEqual(partial.missing, []);
  assert.equal(partial.sky.cloudWind.permitted, true);
  assert.equal(partial.thermal.permitted, false);
  assert.equal(partial.sky.secondaryRainbow.permitted, false);
  assert.equal(partial.curtain.permitted, false);
  assert.deepEqual(partial.capabilityGaps, [
    {
      id: 'atmosphere_thermal_uniform',
      target: 'AtmosphereAndWeather3D',
      reason: 'no_temperature_grading_uniform',
    },
    {
      id: 'sky_dome_secondary_rainbow_toggle',
      target: 'CelestialSkyAndAuroraDome3D',
      reason: 'single_rainbow_veil_uniform',
    },
    {
      id: 'volumetric_curtain_shader_tier',
      target: 'VolumetricWeatherCurtainRenderer3D',
      reason: 'instance_budget_scaling_only',
    },
  ]);

  // Thermal preserves ambientC and heatC independently without adding or subtracting.
  const thermalOn = projectAtmosphereInputs(sf, {
    features: { atmosphere_thermal_uniform: true },
    capabilities: ALL_CAPS_TRUE,
  });
  assert.equal(thermalOn.thermal.permitted, true);
  assert.equal(thermalOn.thermal.ambientC, sf.ambientC);
  assert.equal(thermalOn.thermal.heatC, 11);
  assert.equal(thermalOn.thermal.clamped, false);
  assert.notEqual(thermalOn.thermal.ambientC, sf.ambientC + sf.heatC);

  // Huge finite thermal values clamp for Float32 uniform output while raw frame values stay intact.
  const extremeRaw = {
    ...sf,
    ambientC: 1e308,
    heatC: -1e308,
  };
  const extremeProj = projectAtmosphereInputs(extremeRaw, {
    features: { atmosphere_thermal_uniform: true },
    capabilities: ALL_CAPS_TRUE,
  });
  assert.equal(extremeProj.ambientC, 1e308);
  assert.equal(extremeProj.heatC, -1e308);
  assert.equal(extremeProj.thermal.clamped, true);
  assert.equal(Number.isFinite(Math.fround(extremeProj.thermal.ambientC)), true);
  assert.equal(Number.isFinite(Math.fround(extremeProj.thermal.heatC)), true);

  // Supported-but-disabled features report disabled_by_option gap and keep permitted bit 0.
  const allSupportedOff = projectAtmosphereInputs(sf, { capabilities: ALL_CAPS_TRUE });
  assert.equal(allSupportedOff.active, false);
  assert.deepEqual(allSupportedOff.masks, {
    requested: 0b0000,
    supported: 0b1111,
    reported: 0b1111,
    permitted: 0b0000,
  });
  for (const gap of allSupportedOff.capabilityGaps) {
    assert.equal(gap.reason, 'disabled_by_option');
  }

  // Requested feature without reported capability stays blocked with missing_capability.
  const requestedUnreported = projectAtmosphereInputs(sf, {
    features: { atmosphere_thermal_uniform: true },
    capabilities: { standardDerivatives: true, contextLost: false },
  });
  assert.equal(requestedUnreported.active, false);
  assert.equal(requestedUnreported.anyRequested, true);
  assert.equal(requestedUnreported.permissions.atmosphere_thermal_uniform.supported, null);
  assert.equal(requestedUnreported.permissions.atmosphere_thermal_uniform.permitted, false);
  assert.equal(requestedUnreported.permissions.atmosphere_thermal_uniform.reason, 'missing_capability');
  assert.equal(requestedUnreported.masks.requested, 0b0001);
  assert.equal(requestedUnreported.masks.reported, 0b0000);
  assert.equal(requestedUnreported.masks.permitted, 0b0000);
  assert.equal(requestedUnreported.missing.includes('capabilities.atmosphere_thermal_uniform'), true);

  // Requested feature with explicit false capability uses legacy unsupported reason.
  const requestedUnsupported = projectAtmosphereInputs(sf, {
    features: { atmosphere_thermal_uniform: true },
    capabilities: ALL_CAPS_FALSE,
  });
  assert.equal(requestedUnsupported.permissions.atmosphere_thermal_uniform.supported, false);
  assert.equal(requestedUnsupported.permissions.atmosphere_thermal_uniform.permitted, false);
  assert.equal(
    requestedUnsupported.permissions.atmosphere_thermal_uniform.reason,
    'no_temperature_grading_uniform'
  );

  // Secondary rainbow requires an explicit boolean when opted in; omitted value stays null and blocked.
  const rbMissing = projectAtmosphereInputs(sf, {
    features: { sky_dome_secondary_rainbow_toggle: true },
    capabilities: ALL_CAPS_TRUE,
  });
  assert.equal(rbMissing.sky.secondaryRainbow.permitted, false);
  assert.equal(rbMissing.sky.secondaryRainbow.value, null);
  assert.equal(rbMissing.sky.secondaryRainbow.reason, 'missing_secondary_rainbow');
  assert.deepEqual(rbMissing.missing, ['secondaryRainbow']);

  const rbExplicitFalse = projectAtmosphereInputs(sf, {
    features: { sky_dome_secondary_rainbow_toggle: true },
    capabilities: ALL_CAPS_TRUE,
    secondaryRainbow: false,
  });
  assert.equal(rbExplicitFalse.sky.secondaryRainbow.permitted, true);
  assert.equal(rbExplicitFalse.sky.secondaryRainbow.value, false);
  assert.equal(rbExplicitFalse.sky.secondaryRainbow.allowedByTier, true);
  assert.equal(rbExplicitFalse.sky.secondaryRainbow.primaryAllowedByTier, true);
  assert.equal(rbExplicitFalse.sky.secondaryRainbow.opacityScale, 0.36);
  assert.deepEqual(rbExplicitFalse.missing, []);

  const rbMedTrue = projectAtmosphereInputs(sf, {
    features: { sky_dome_secondary_rainbow_toggle: true },
    capabilities: ALL_CAPS_TRUE,
    maxQualityTier: 'MEDIUM',
    secondaryRainbow: true,
  });
  assert.equal(rbMedTrue.sky.secondaryRainbow.permitted, true);
  assert.equal(rbMedTrue.sky.secondaryRainbow.value, true);
  assert.equal(rbMedTrue.sky.secondaryRainbow.allowedByTier, false);
  assert.equal(rbMedTrue.sky.secondaryRainbow.primaryAllowedByTier, true);
  assert.equal(rbMedTrue.sky.secondaryRainbow.opacityScale, 0);

  // All four enabled and supported: zero capability gaps and full 4-bit masks.
  const allOn = projectAtmosphereInputs(sf, {
    features: {
      atmosphere_thermal_uniform: true,
      sky_cloud_wind_vector: true,
      sky_dome_secondary_rainbow_toggle: true,
      volumetric_curtain_shader_tier: true,
    },
    capabilities: ALL_CAPS_TRUE,
    secondaryRainbow: true,
    maxQualityTier: null,
    configGeneration: -0,
  });
  assert.equal(allOn.active, true);
  assert.equal(Object.is(allOn.configGeneration, 0), true);
  assert.deepEqual(allOn.masks, {
    requested: 0b1111,
    supported: 0b1111,
    reported: 0b1111,
    permitted: 0b1111,
  });
  assert.deepEqual(allOn.capabilityGaps, []);
  assert.deepEqual(allOn.missing, []);
});

test('context loss, sheltered frames, paused timestamps, and non-frozen frames behave deterministically', () => {
  const sf = makeSurfaceFrame({ tick: 20, simMs: 9000, paused: true, tier: 'MEDIUM' });
  const allRequested = {
    atmosphere_thermal_uniform: true,
    sky_cloud_wind_vector: true,
    sky_dome_secondary_rainbow_toggle: true,
    volumetric_curtain_shader_tier: true,
  };

  // Context loss blocks every feature even when all individual capabilities are true.
  const lost = projectAtmosphereInputs(sf, {
    features: allRequested,
    capabilities: { ...ALL_CAPS_TRUE, contextLost: true },
    secondaryRainbow: true,
  });
  assert.equal(lost.active, false);
  assert.equal(lost.masks.permitted, 0);
  for (const perm of lost.permissionList) {
    assert.equal(perm.permitted, false);
    assert.equal(perm.reason, 'context_lost');
  }
  assert.equal(lost.capabilityGaps.length, 4);
  for (const gap of lost.capabilityGaps) {
    assert.equal(gap.reason, 'context_lost');
  }

  // Sheltered frame stays readable with preserved shelter01 and blocks outdoor feature application.
  const shelteredSf = makeSurfaceFrame({ shelter: 0.5, wind: { x: 10, z: 0 }, weather: 'rain' });
  const shelteredProj = projectAtmosphereInputs(shelteredSf, {
    features: allRequested,
    capabilities: ALL_CAPS_TRUE,
    secondaryRainbow: false,
  });
  assert.equal(shelteredProj.ok, true);
  assert.equal(shelteredProj.shelter01, 0.5);
  assert.equal(shelteredProj.sheltered, true);
  assert.equal(shelteredProj.rain01, shelteredSf.rain01);
  assert.deepEqual(shelteredProj.wind, shelteredSf.wind);
  assert.equal(shelteredProj.active, false);
  for (const perm of shelteredProj.permissionList) {
    assert.equal(perm.permitted, false);
    assert.equal(perm.reason, 'sheltered_sky_frame');
  }

  // Paused frames retain identical seconds across advancing ticks.
  const pausedNext = makeSurfaceFrame({ tick: 21, simMs: 9000, paused: true, tier: 'MEDIUM' });
  const p1 = projectAtmosphereInputs(sf, { configGeneration: 2 });
  const p2 = projectAtmosphereInputs(pausedNext, { configGeneration: 2 });
  assert.equal(p1.tick, 20);
  assert.equal(p2.tick, 21);
  assert.equal(p1.seconds, 9);
  assert.equal(p2.seconds, 9);

  // Non-frozen valid plain frame with -0 is normalized without mutating the caller object.
  const mutableFrame = {
    tick: -0,
    seconds: -0,
    tier: 'LOW',
    sunDirection: { x: -0, y: 1, z: -0 },
    ambientC: -0,
    rain01: -0,
    shelter01: -0,
    wind: { x: -0, z: -0 },
    heatC: -0,
  };
  const norm = projectAtmosphereInputs(mutableFrame);
  assert.equal(norm.ok, true);
  assert.equal(Object.isFrozen(mutableFrame), false);
  assert.equal(Object.is(mutableFrame.ambientC, -0), true);
  assert.equal(Object.isFrozen(norm.frame), true);
  assert.equal(Object.is(norm.ambientC, 0), true);
  assert.equal(Object.is(norm.thermal.ambientC, 0), true);
  assert.equal(Object.is(norm.thermal.heatC, 0), true);
  assert.equal(Object.is(norm.tick, 0), true);
  assert.equal(Object.is(norm.seconds, 0), true);
});

test('rejects getters, dangerous properties, invalid types, circular refs, and malformed frames without invoking accessors', () => {
  const sf = makeSurfaceFrame();
  let getterCalls = 0;
  const defineTrap = (target, key, value) => {
    Object.defineProperty(target, key, {
      enumerable: true,
      get() {
        getterCalls += 1;
        return value;
      },
    });
    return target;
  };

  const frameWithGetter = defineTrap({ ...sf }, 'ambientC', 20);
  const windWithGetter = { ...sf, wind: defineTrap({ x: 1, z: 0 }, 'z', 0) };
  const sunWithGetter = { ...sf, sunDirection: defineTrap({ x: 0, y: 1, z: 0 }, 'y', 1) };
  const optsWithGetter = defineTrap({}, 'features', {});
  const featuresWithGetter = { features: defineTrap({}, 'atmosphere_thermal_uniform', true) };
  const capsWithGetter = { capabilities: defineTrap({}, 'standardDerivatives', true) };

  for (const res of [
    projectAtmosphereInputs(frameWithGetter),
    projectAtmosphereInputs(windWithGetter),
    projectAtmosphereInputs(sunWithGetter),
    projectAtmosphereInputs(sf, optsWithGetter),
    projectAtmosphereInputs(sf, featuresWithGetter),
    projectAtmosphereInputs(sf, capsWithGetter),
  ]) {
    assert.equal(res.ok, false);
    assert.equal(Object.isFrozen(res), true);
  }
  assert.equal(getterCalls, 0);

  // Dangerous keys rejected at every nesting level.
  assert.deepEqual(projectAtmosphereInputs(JSON.parse('{"__proto__":{}}')), {
    ok: false,
    reason: 'dangerous_property',
  });
  assert.deepEqual(projectAtmosphereInputs(sf, JSON.parse('{"__proto__":{}}')), {
    ok: false,
    reason: 'dangerous_property',
  });
  assert.deepEqual(projectAtmosphereInputs(sf, { features: JSON.parse('{"constructor":{}}') }), {
    ok: false,
    reason: 'dangerous_property',
  });
  assert.deepEqual(projectAtmosphereInputs(sf, { capabilities: JSON.parse('{"prototype":{}}') }), {
    ok: false,
    reason: 'dangerous_property',
  });

  // Circular objects, symbols, non-enumerable properties, non-plain prototypes, and invalid fields.
  const circOpts = {};
  circOpts.features = circOpts;
  const circCaps = {};
  circCaps.capabilities = circCaps;
  const circFeat = {};
  circFeat.atmosphere_thermal_uniform = circFeat;
  const nonEnumOpts = {};
  Object.defineProperty(nonEnumOpts, 'features', { value: {}, enumerable: false });
  const symOpts = { [Symbol('x')]: true };
  class CustomOpts {}

  const badOptionCases = [
    [null, 'invalid_options'],
    [[], 'invalid_options'],
    ['opts', 'invalid_options'],
    [123, 'invalid_options'],
    [new Date(), 'invalid_options'],
    [new Map(), 'invalid_options'],
    [new CustomOpts(), 'invalid_options'],
    [nonEnumOpts, 'invalid_options'],
    [symOpts, 'invalid_options'],
    [{ ok: true }, 'unknown_field'],
    [{ extra: 1 }, 'unknown_field'],
    [circOpts, 'unknown_field'],
    [circCaps, 'unknown_field'],
    [{ features: null }, 'invalid_features'],
    [{ features: [] }, 'invalid_features'],
    [{ features: circFeat }, 'invalid_features'],
    [{ features: { unknown: true } }, 'unknown_field'],
    [{ features: { atmosphere_thermal_uniform: 1 } }, 'invalid_features'],
    [{ features: { atmosphere_thermal_uniform: 'true' } }, 'invalid_features'],
    [{ features: { atmosphere_thermal_uniform: null } }, 'invalid_features'],
    [{ features: { atmosphere_thermal_uniform: undefined } }, 'invalid_features'],
    [{ capabilities: null }, 'invalid_capabilities'],
    [{ capabilities: [] }, 'invalid_capabilities'],
    [{ capabilities: { unknown: true } }, 'unknown_field'],
    [{ capabilities: { standardDerivatives: 1 } }, 'invalid_capabilities'],
    [{ capabilities: { contextLost: 'no' } }, 'invalid_capabilities'],
    [{ capabilities: { sky_cloud_wind_vector: null } }, 'invalid_capabilities'],
    [{ capabilities: { sky_cloud_wind_vector: undefined } }, 'invalid_capabilities'],
    [{ maxQualityTier: 'ultra' }, 'invalid_max_quality_tier'],
    [{ maxQualityTier: 'bogus' }, 'invalid_max_quality_tier'],
    [{ maxQualityTier: '' }, 'invalid_max_quality_tier'],
    [{ maxQualityTier: ' LOW ' }, 'invalid_max_quality_tier'],
    [{ maxQualityTier: 0 }, 'invalid_max_quality_tier'],
    [{ maxQualityTier: true }, 'invalid_max_quality_tier'],
    [{ configGeneration: -1 }, 'invalid_config_generation'],
    [{ configGeneration: 1.5 }, 'invalid_config_generation'],
    [{ configGeneration: Number.NaN }, 'invalid_config_generation'],
    [{ configGeneration: Number.POSITIVE_INFINITY }, 'invalid_config_generation'],
    [{ configGeneration: Number.MAX_SAFE_INTEGER + 1 }, 'invalid_config_generation'],
    [{ configGeneration: '1' }, 'invalid_config_generation'],
    [{ configGeneration: true }, 'invalid_config_generation'],
    [{ secondaryRainbow: 1 }, 'invalid_secondary_rainbow'],
    [{ secondaryRainbow: 0 }, 'invalid_secondary_rainbow'],
    [{ secondaryRainbow: 'true' }, 'invalid_secondary_rainbow'],
    [{ secondaryRainbow: {} }, 'invalid_secondary_rainbow'],
  ];

  for (const [badOpts, expectedReason] of badOptionCases) {
    const res = projectAtmosphereInputs(sf, badOpts);
    assert.deepEqual(res, { ok: false, reason: expectedReason });
    assert.equal(Object.isFrozen(res), true);
  }

  // Malformed frames propagate readSurfaceFrame rejections.
  const badFrameCases = [
    [null, 'missing_frame'],
    [undefined, 'missing_frame'],
    [{ ...sf, tier: 'low' }, 'invalid_surface_frame'],
    [{ ...sf, tick: -1 }, 'invalid_surface_frame'],
    [{ ...sf, tick: 1.2 }, 'invalid_surface_frame'],
    [{ ...sf, seconds: -1 }, 'invalid_surface_frame'],
    [{ ...sf, seconds: Number.NaN }, 'invalid_surface_frame'],
    [{ ...sf, seconds: 1e308 }, 'invalid_surface_frame'],
    [{ ...sf, ambientC: Number.NaN }, 'invalid_surface_frame'],
    [{ ...sf, heatC: Number.POSITIVE_INFINITY }, 'invalid_surface_frame'],
    [{ ...sf, rain01: 1.1 }, 'invalid_surface_frame'],
    [{ ...sf, shelter01: -0.01 }, 'invalid_surface_frame'],
    [{ ...sf, wind: { x: Number.NaN, z: 0 } }, 'invalid_surface_frame'],
    [{ ...sf, sunDirection: { x: 0, y: 0, z: 0 } }, 'invalid_sun_direction'],
    [{ ...sf, sunDirection: { x: 2, y: 0, z: 0 } }, 'invalid_sun_direction'],
    [{ ...sf, extra: 1 }, 'invalid_surface_frame'],
  ];
  for (const [badFrame, expectedReason] of badFrameCases) {
    const res = projectAtmosphereInputs(badFrame);
    assert.deepEqual(res, { ok: false, reason: expectedReason });
    assert.equal(Object.isFrozen(res), true);
  }
});

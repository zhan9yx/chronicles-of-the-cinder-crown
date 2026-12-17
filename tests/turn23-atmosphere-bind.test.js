import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import {
  surfaceFrame,
  sameSurfaceFrame,
} from '../src/core/asset_runtime/SurfaceFrame.js';
import { SHADER_QUALITY_TIERS } from '../src/engine/ShaderQuality.js';
import { WaterShaderFactory } from '../src/engine/shaders/WaterShaderFactory.js';
import { EffectsShaderPolicy } from '../src/engine/shaders/EffectsShaderPolicy.js';
import * as AtmoModule from '../src/engine/AtmosphereAndWeather3D.js';
import { AtmosphereAndWeather3D } from '../src/engine/AtmosphereAndWeather3D.js';

const WORLD_ID = 'world_turn23_atmosphere_bind';
const DERIVATIVE_RE = /\b(?:dFdx|dFdy|fwidth)\s*\(/;
const FEATURE_IDS = Object.freeze([
  'atmosphere_thermal_uniform',
  'sky_cloud_wind_vector',
  'sky_dome_secondary_rainbow_toggle',
  'volumetric_curtain_shader_tier',
]);
const ALL_FEATURES_TRUE = Object.freeze({
  atmosphere_thermal_uniform: true,
  sky_cloud_wind_vector: true,
  sky_dome_secondary_rainbow_toggle: true,
  volumetric_curtain_shader_tier: true,
});
const ALL_CAPS_FALSE = Object.freeze({
  atmosphere_thermal_uniform: false,
  sky_cloud_wind_vector: false,
  sky_dome_secondary_rainbow_toggle: false,
  volumetric_curtain_shader_tier: false,
});

function unitVec3(x, y, z) {
  const len = Math.hypot(x, y, z);
  return Object.freeze({ x: x / len, y: y / len, z: z / len });
}

const DAY_LOW_SUN = unitVec3(0.55, 0.35, 0.7582875444);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

/**
 * Evaluates the exact thermal grading GLSL branch injected into the real sky dome
 * fragmentShader, after verifying the shader source declares and uses all three
 * uniforms and actually contains the guarded branch with matching coefficients.
 */
function evalThermalBranchFromMaterial(mat, baseRgb, elev) {
  const src = mat.fragmentShader;
  const u = mat.uniforms;
  const hasEnabled = /\buniform\s+float\s+uThermalGradingEnabled\b/.test(src) && u.uThermalGradingEnabled;
  const hasAmbient = /\buniform\s+float\s+uThermalAmbientC\b/.test(src) && u.uThermalAmbientC;
  const hasHeat = /\buniform\s+float\s+uThermalHeatC\b/.test(src) && u.uThermalHeatC;
  if (!hasEnabled || !hasAmbient || !hasHeat) {
    return baseRgb.slice();
  }
  const enabledVal = u.uThermalGradingEnabled.value;
  if (!(enabledVal > 0.5)) {
    return baseRgb.slice();
  }
  assert.ok(src.includes('if ( uThermalGradingEnabled > 0.5 )'), 'missing thermal gate in shader');
  assert.ok(src.includes('clamp( ( tAmbC - 20.0 ) / 30.0, -1.0, 1.0 )'), 'missing ambientC term');
  assert.ok(src.includes('clamp( tHeatC / 45.0, -1.0, 1.0 )'), 'missing heatC term');

  const tAmbC = clamp(u.uThermalAmbientC.value, -273.15, 1000.0);
  const tHeatC = clamp(u.uThermalHeatC.value, -273.15, 1000.0);
  const tAmbDelta = clamp((tAmbC - 20.0) / 30.0, -1.0, 1.0);
  const tHeatDelta = clamp(tHeatC / 45.0, -1.0, 1.0);
  const ambTint = tAmbDelta < 0
    ? [mix(1.0, 0.94, -tAmbDelta), mix(1.0, 0.97, -tAmbDelta), mix(1.0, 1.03, -tAmbDelta)]
    : [mix(1.0, 1.04, tAmbDelta), mix(1.0, 0.99, tAmbDelta), mix(1.0, 0.94, tAmbDelta)];
  const heatElevWeight = 0.25 + 0.75 * (1.0 - smoothstep(0.0, 0.65, Math.max(0.0, elev)));
  const heatTint = tHeatDelta < 0
    ? [
        mix(1.0, 0.95, -tHeatDelta * heatElevWeight),
        mix(1.0, 0.98, -tHeatDelta * heatElevWeight),
        mix(1.0, 1.04, -tHeatDelta * heatElevWeight),
      ]
    : [
        mix(1.0, 1.06, tHeatDelta * heatElevWeight),
        mix(1.0, 0.97, tHeatDelta * heatElevWeight),
        mix(1.0, 0.91, tHeatDelta * heatElevWeight),
      ];
  return [
    Math.max(0.0, baseRgb[0] * ambTint[0] * heatTint[0]),
    Math.max(0.0, baseRgb[1] * ambTint[1] * heatTint[1]),
    Math.max(0.0, baseRgb[2] * ambTint[2] * heatTint[2]),
  ];
}

function near(a, b, eps = 1e-6, label = '') {
  assert.ok(Math.abs(a - b) <= eps, `${label ? `${label}: ` : ''}${a} != ${b} (eps=${eps})`);
}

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

function makeSceneRenderer({ isWebGL2 = true, hasDerivatives = true, isSoftwareRenderer = false } = {}) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#739bc2', 0.00064);
  const sunLight = new THREE.DirectionalLight('#fff0d4', 2.4);
  sunLight.shadow.radius = 1.28;
  scene.add(sunLight);
  scene.add(sunLight.target);
  const ambientLight = new THREE.AmbientLight('#769ecc', 0.25);
  const hemiLight = new THREE.HemisphereLight('#8ab8ea', '#201a16', 0.24);
  const rimLight = new THREE.DirectionalLight('#86b6e8', 0.13);
  const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.5, 2600);
  camera.position.set(4, 8, 12);
  const bloomPass = { enabled: false, threshold: 0.95, strength: 0.0, radius: 0.0 };
  const renderer = {
    toneMappingExposure: 0.96,
    capabilities: { isWebGL2 },
    extensions: {
      has: (name) => name === 'OES_standard_derivatives' && hasDerivatives,
      get: (name) => (name === 'OES_standard_derivatives' && hasDerivatives ? {} : null),
    },
  };
  return {
    scene,
    camera,
    sunLight,
    ambientLight,
    hemiLight,
    rimLight,
    bloomPass,
    renderer,
    isSoftwareRenderer,
    highQuality: true,
    renderDistanceViewMeters: 768,
    _sunOffset: new THREE.Vector3(16, 38, 18),
    _savedSurfaceSunIntensity: 2.4,
    _savedSurfaceSunColor: new THREE.Color('#fff0d4'),
    _baseShadowRadius: 1.28,
    _traumaBloomKick: 0,
  };
}

function makeSf({
  tick = 1,
  simMs = 10000,
  hour = 15,
  paused = false,
  tier = 'HIGH',
  sunDirection = DAY_LOW_SUN,
  weather = 'rain',
  shelter = 0,
  wind = { x: 6, z: -8 },
  ambientC,
  heatC,
  rain01,
} = {}) {
  const clock = new WorldClock({ totalGameSeconds: Math.floor(hour * 3600) });
  const frame = readFrame({
    worldId: WORLD_ID,
    authority: 'solo',
    clock,
    tick,
    simMs,
    round: 0,
    paused,
  });
  assert.notEqual(frame.ok, false);
  const baseSample = sampleEnvironment({
    position: { x: 0, y: 2, z: 0 },
    climate01: 0.5,
    hour,
    weather,
    shelter,
    wind,
    heatSources: [],
  });
  assert.notEqual(baseSample.ok, false);
  const sample = {
    ...baseSample,
    ...(ambientC !== undefined ? { ambientC } : {}),
    ...(heatC !== undefined ? { heatC } : {}),
    ...(rain01 !== undefined ? { rain01 } : {}),
  };
  const sf = surfaceFrame({ frame, sample, tier, sunDirection });
  assert.notEqual(sf.ok, false);
  return sf;
}

function cloneSf(sf) {
  return {
    tick: sf.tick,
    seconds: sf.seconds,
    tier: sf.tier,
    sunDirection: { x: sf.sunDirection.x, y: sf.sunDirection.y, z: sf.sunDirection.z },
    ambientC: sf.ambientC,
    rain01: sf.rain01,
    shelter01: sf.shelter01,
    wind: { x: sf.wind.x, z: sf.wind.z },
    heatC: sf.heatC,
  };
}

function makeNullProtoSf(sf) {
  const sun = Object.assign(Object.create(null), {
    x: sf.sunDirection.x,
    y: sf.sunDirection.y,
    z: sf.sunDirection.z,
  });
  const wind = Object.assign(Object.create(null), { x: sf.wind.x, z: sf.wind.z });
  return Object.assign(Object.create(null), {
    tick: sf.tick,
    seconds: sf.seconds,
    tier: sf.tier,
    sunDirection: sun,
    ambientC: sf.ambientC,
    rain01: sf.rain01,
    shelter01: sf.shelter01,
    wind,
    heatC: sf.heatC,
  });
}

function compileCurtainMaterial(mat) {
  const shader = {
    uniforms: {},
    vertexShader: THREE.ShaderLib.basic.vertexShader,
    fragmentShader: THREE.ShaderLib.basic.fragmentShader,
  };
  mat.onBeforeCompile(shader, {});
  return shader;
}

function gapIds(atmo) {
  const gaps = atmo.getCapabilityGaps();
  assert.equal(Object.isFrozen(gaps), true);
  const ids = gaps.map((g) => g.id);
  assert.deepEqual(ids, ids.slice().sort(), 'capability gaps must stay sorted by id');
  return ids;
}

function gapMap(atmo) {
  return Object.fromEntries(atmo.getCapabilityGaps().map((g) => [g.id, g]));
}

function itemMap(atmo) {
  const report = atmo.getAtmosphereInputReport();
  assertDeepFrozen(report);
  return Object.fromEntries(report.items.map((item) => [item.id, item]));
}

function makeCloudWindOnlyShaderMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCloudWindEnabled: { value: 0.0 },
      uCloudWindOffset: { value: new THREE.Vector2(0.0, 0.0) },
      uTime: { value: 0.0 },
    },
    vertexShader: 'void main() { gl_Position = vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uCloudWindEnabled;
      uniform vec2 uCloudWindOffset;
      uniform float uTime;
      void main() {
        vec2 uv = uCloudWindEnabled > 0.5 ? uCloudWindOffset : vec2(uTime, 0.0);
        gl_FragColor = vec4(uv, 0.0, 1.0);
      }
    `,
  });
}

function defineGetterTrap(target, key, value, counter) {
  Object.defineProperty(target, key, {
    enumerable: true,
    configurable: true,
    get() {
      counter.hits += 1;
      return value;
    },
  });
  return target;
}

test('default zero-diff: omitting atmosphereInputs keeps legacy shaders, uniforms, curtain material, serialization, and RNG untouched while reporting all 4 gaps', (t) => {
  const sr = makeSceneRenderer();
  const atmo = new AtmosphereAndWeather3D(sr, {
    shaderQualityTier: 'HIGH',
    initialWeather: 'rain',
  });
  t.after(() => atmo.dispose());

  const skyMat = atmo.skyAuroraDome.mesh.material;
  const origFrag = skyMat.fragmentShader;
  const origVersion = skyMat.version;
  const origUniformKeys = Object.keys(skyMat.uniforms).sort();
  const origCurtainMat = atmo.volumetricCurtain.precipitationMesh.material;
  const origSceneChildren = sr.scene.children.length;

  let skyApplyCalls = 0;
  let curtainApplyCalls = 0;
  const origSkyApply = atmo.skyAuroraDome.applySkyInputs.bind(atmo.skyAuroraDome);
  const origCurtainApply = atmo.volumetricCurtain.applyCurtainInputs.bind(atmo.volumetricCurtain);
  atmo.skyAuroraDome.applySkyInputs = (slice) => {
    skyApplyCalls += 1;
    return origSkyApply(slice);
  };
  atmo.volumetricCurtain.applyCurtainInputs = (slice) => {
    curtainApplyCalls += 1;
    return origCurtainApply(slice);
  };

  // All 4 gaps present by default with disabled_by_option on ready hardware
  assert.deepEqual(gapIds(atmo), [...FEATURE_IDS]);
  for (const id of FEATURE_IDS) {
    assert.equal(gapMap(atmo)[id].reason, 'disabled_by_option');
  }
  const caps = atmo.getCapabilities();
  assertDeepFrozen(caps);
  assert.equal(caps.atmosphere_thermal_uniform, true);
  assert.equal(caps.sky_cloud_wind_vector, true);
  assert.equal(caps.sky_dome_secondary_rainbow_toggle, true);
  assert.equal(caps.volumetric_curtain_shader_tier, true);
  assert.equal(caps.standardDerivatives, true);
  assert.equal(caps.contextLost, false);

  const sf = makeSf({ tick: 1, simMs: 5000, ambientC: 42, heatC: 18, wind: { x: 10, z: -4 } });
  const serializedBefore = JSON.stringify(sf);

  const origRandom = Math.random;
  const origNow = Date.now;
  let rngCalls = 0;
  let nowCalls = 0;
  Math.random = () => {
    rngCalls += 1;
    return origRandom();
  };
  Date.now = () => {
    nowCalls += 1;
    return origNow();
  };
  t.after(() => {
    Math.random = origRandom;
    Date.now = origNow;
  });

  const res = atmo.applySurfaceFrame(sf);
  assert.deepEqual(res, { ok: true, applied: true });
  assert.equal(Object.isFrozen(res), true);
  assert.equal(rngCalls, 0, 'no Math.random calls');
  assert.equal(nowCalls, 0, 'no Date.now calls');
  assert.equal(skyApplyCalls, 0, 'default path must not invoke applySkyInputs');
  assert.equal(curtainApplyCalls, 0, 'default path must not invoke applyCurtainInputs');
  assert.equal(skyMat.fragmentShader, origFrag);
  assert.equal(skyMat.version, origVersion);
  assert.deepEqual(Object.keys(skyMat.uniforms).sort(), origUniformKeys);
  assert.equal('uThermalGradingEnabled' in skyMat.uniforms, false);
  assert.equal('uThermalAmbientC' in skyMat.uniforms, false);
  assert.equal('uThermalHeatC' in skyMat.uniforms, false);
  assert.equal(skyMat.uniforms.uCloudWindEnabled.value, 0);
  assert.equal(skyMat.uniforms.uCloudWindOffset.value.x, 0);
  assert.equal(skyMat.uniforms.uCloudWindOffset.value.y, 0);
  assert.equal(skyMat.uniforms.uSecondaryRainbowScale.value, 0.42);
  assert.equal(atmo.volumetricCurtain.precipitationMesh.material, origCurtainMat);
  assert.equal(atmo.volumetricCurtain.getCurtainShaderState().mode, 'legacy');
  assert.equal(atmo.volumetricCurtain.getCurtainShaderState().cachedVariantCount, 0);
  assert.equal(atmo.volumetricCurtain.getCurtainShaderState().createdVariantCount, 0);
  assert.equal(sr.scene.children.length, origSceneChildren);
  assert.equal(JSON.stringify(sf), serializedBefore);
  assert.equal(sameSurfaceFrame(sf, JSON.parse(serializedBefore)), true);
  assert.deepEqual(evalThermalBranchFromMaterial(skyMat, [0.4, 0.5, 0.6], 0.25), [0.4, 0.5, 0.6]);

  // All 4 gaps stay reported and frozen identity stays stable across repeated queries
  const g1 = atmo.getCapabilityGaps();
  const g2 = atmo.getCapabilityGaps();
  assert.equal(g1, g2);
  assert.deepEqual(gapIds(atmo), [...FEATURE_IDS]);
  const report = atmo.getAtmosphereInputReport();
  assert.equal(report.ok, true);
  assert.equal(report.anyRequested, false);
  assert.equal(report.active, false);
  for (const id of FEATURE_IDS) {
    assert.deepEqual(itemMap(atmo)[id], {
      id,
      enabled: false,
      applied: false,
      reason: 'disabled_by_option',
    });
  }
});

test('reference exemplar: real materials receive the same frame; when only cloud wind is ready, the other three still report gaps', (t) => {
  // Part A: All 4 requested, but real sky ShaderMaterial only implements cloud wind and curtain tier is unsupported
  const srA = makeSceneRenderer();
  const atmoA = new AtmosphereAndWeather3D(srA, {
    shaderQualityTier: 'HIGH',
    capabilities: { volumetric_curtain_shader_tier: false },
    atmosphereInputs: {
      features: ALL_FEATURES_TRUE,
      secondaryRainbow: true,
    },
  });
  const cloudOnlyMat = makeCloudWindOnlyShaderMaterial();
  atmoA.skyAuroraDome.mesh.material = cloudOnlyMat;
  t.after(() => {
    cloudOnlyMat.dispose();
    atmoA.dispose();
  });

  const sf = makeSf({ tick: 7, simMs: 10000, wind: { x: 5, z: -10 }, ambientC: 38, heatC: 20 });
  const origCurtainMat = atmoA.volumetricCurtain.precipitationMesh.material;
  const origCloudFrag = cloudOnlyMat.fragmentShader;

  assert.deepEqual(atmoA.applySurfaceFrame(sf), { ok: true, applied: true });

  // Cloud wind applied to the real ShaderMaterial
  assert.equal(cloudOnlyMat.uniforms.uCloudWindEnabled.value, 1.0);
  near(cloudOnlyMat.uniforms.uCloudWindOffset.value.x, 5 * 0.002 * 10, 1e-6);
  near(cloudOnlyMat.uniforms.uCloudWindOffset.value.y, -10 * 0.002 * 10, 1e-6);
  // Thermal did NOT patch incompatible material; curtain stayed legacy
  assert.equal(cloudOnlyMat.fragmentShader, origCloudFrag);
  assert.equal('uThermalGradingEnabled' in cloudOnlyMat.uniforms, false);
  assert.equal(atmoA.volumetricCurtain.precipitationMesh.material, origCurtainMat);

  // Only cloud wind cleared; the other 3 remain gaps with exact reasons
  assert.deepEqual(gapIds(atmoA), [
    'atmosphere_thermal_uniform',
    'sky_dome_secondary_rainbow_toggle',
    'volumetric_curtain_shader_tier',
  ]);
  const gapsA = gapMap(atmoA);
  assert.equal(gapsA.atmosphere_thermal_uniform.reason, 'no_temperature_grading_uniform');
  assert.equal(gapsA.sky_dome_secondary_rainbow_toggle.reason, 'single_rainbow_veil_uniform');
  assert.equal(gapsA.volumetric_curtain_shader_tier.reason, 'instance_budget_scaling_only');

  const itemsA = itemMap(atmoA);
  assert.deepEqual(itemsA.sky_cloud_wind_vector, {
    id: 'sky_cloud_wind_vector',
    enabled: true,
    applied: true,
    reason: 'applied',
  });
  assert.deepEqual(itemsA.atmosphere_thermal_uniform, {
    id: 'atmosphere_thermal_uniform',
    enabled: true,
    applied: false,
    reason: 'no_temperature_grading_uniform',
  });
  assert.deepEqual(itemsA.sky_dome_secondary_rainbow_toggle, {
    id: 'sky_dome_secondary_rainbow_toggle',
    enabled: true,
    applied: false,
    reason: 'single_rainbow_veil_uniform',
  });
  assert.deepEqual(itemsA.volumetric_curtain_shader_tier, {
    id: 'volumetric_curtain_shader_tier',
    enabled: true,
    applied: false,
    reason: 'instance_budget_scaling_only',
  });

  // Part B: Full hardware, but only sky_cloud_wind_vector is enabled by option
  const atmoB = new AtmosphereAndWeather3D(null, {
    shaderQualityTier: 'HIGH',
    atmosphereInputs: { features: { sky_cloud_wind_vector: true } },
  });
  t.after(() => atmoB.dispose());

  // Before first frame, requested feature is still a gap (missing_frame), not falsely cleared
  assert.equal(gapMap(atmoB).sky_cloud_wind_vector.reason, 'missing_frame');

  assert.deepEqual(atmoB.applySurfaceFrame(sf), { ok: true, applied: true });
  assert.deepEqual(gapIds(atmoB), [
    'atmosphere_thermal_uniform',
    'sky_dome_secondary_rainbow_toggle',
    'volumetric_curtain_shader_tier',
  ]);
  assert.equal(gapMap(atmoB).atmosphere_thermal_uniform.reason, 'disabled_by_option');
  assert.equal(gapMap(atmoB).sky_dome_secondary_rainbow_toggle.reason, 'disabled_by_option');
  assert.equal(gapMap(atmoB).volumetric_curtain_shader_tier.reason, 'disabled_by_option');
});

test('all 4 features enabled: real thermal shader branch (independent ambientC/heatC, neutral at default/disabled, zero derivatives), cloud wind, secondary rainbow, and tiered curtain variants with independent instance budget', (t) => {
  const sr = makeSceneRenderer();
  const atmo = new AtmosphereAndWeather3D(sr, {
    shaderQualityTier: 'HIGH',
    initialWeather: 'rain',
  });
  t.after(() => atmo.dispose());

  const skyMat = atmo.skyAuroraDome.mesh.material;
  const origFrag = skyMat.fragmentShader;
  const origCurtainMat = atmo.volumetricCurtain.precipitationMesh.material;
  const baseRgb = [0.5, 0.5, 0.5];

  const setRes = atmo.setAtmosphereInputOptions({
    features: ALL_FEATURES_TRUE,
    secondaryRainbow: true,
  });
  assert.equal(setRes.ok, true);
  assert.equal(setRes.configGeneration, 1);

  // Neutral temperature (20 C ambient, 0 C heat) on HIGH tier
  const sfNeutral = makeSf({
    tick: 1,
    simMs: 10000,
    tier: 'HIGH',
    ambientC: 20,
    heatC: 0,
    wind: { x: 8, z: -6 },
    rain01: 0.8,
  });
  assert.deepEqual(atmo.applySurfaceFrame(sfNeutral), { ok: true, applied: true });
  assert.deepEqual(gapIds(atmo), [], 'all 4 gaps cleared when all 4 features are genuinely bound');

  // Verify real shader declarations, usage, cache key, and derivative-free GLSL
  assert.notEqual(skyMat.fragmentShader, origFrag);
  assert.equal(DERIVATIVE_RE.test(skyMat.fragmentShader), false, 'thermal branch must stay derivative-free');
  assert.ok(skyMat.customProgramCacheKey().endsWith(':thermal_v1'));
  assert.equal(skyMat.uniforms.uThermalGradingEnabled.value, 1.0);
  assert.equal(skyMat.uniforms.uThermalAmbientC.value, 20.0);
  assert.equal(skyMat.uniforms.uThermalHeatC.value, 0.0);
  const boundVersion = skyMat.version;

  // Neutral branch when ambientC=20, heatC=0
  assert.deepEqual(evalThermalBranchFromMaterial(skyMat, baseRgb, 0.15), baseRgb);

  // Cold ambientC shifts cooler while heatC stays 0 (independent uniforms)
  const sfCold = makeSf({
    tick: 2,
    simMs: 10050,
    tier: 'HIGH',
    ambientC: -15,
    heatC: 0,
    wind: { x: 8, z: -6 },
    rain01: 0.8,
  });
  assert.deepEqual(atmo.applySurfaceFrame(sfCold), { ok: true, applied: true });
  assert.equal(skyMat.version, boundVersion, 'zero per-frame recompile when updating thermal uniforms');
  assert.equal(skyMat.uniforms.uThermalAmbientC.value, -15);
  assert.equal(skyMat.uniforms.uThermalHeatC.value, 0);
  const coldOut = evalThermalBranchFromMaterial(skyMat, baseRgb, 0.15);
  assert.ok(coldOut[2] > coldOut[0], 'cold ambientC cools tint (B > R)');

  // Hot ambientC shifts warmer while heatC stays 0
  const sfHot = makeSf({
    tick: 3,
    simMs: 10100,
    tier: 'HIGH',
    ambientC: 48,
    heatC: 0,
    wind: { x: -8, z: 6 },
    rain01: 0.8,
  });
  assert.deepEqual(atmo.applySurfaceFrame(sfHot), { ok: true, applied: true });
  assert.equal(skyMat.version, boundVersion);
  const hotOut = evalThermalBranchFromMaterial(skyMat, baseRgb, 0.15);
  assert.ok(hotOut[0] > hotOut[2], 'hot ambientC warms tint (R > B)');
  // Cloud wind reversal flipped offset signs
  assert.ok(skyMat.uniforms.uCloudWindOffset.value.x < 0);
  assert.ok(skyMat.uniforms.uCloudWindOffset.value.y > 0);

  // Positive heatC modulates independently even when ambientC stays constant at 20 C (no double-adding)
  const sfHeat = makeSf({
    tick: 4,
    simMs: 10150,
    tier: 'HIGH',
    ambientC: 20,
    heatC: 35,
    wind: { x: 0, z: 0 },
    rain01: 0.8,
  });
  assert.deepEqual(atmo.applySurfaceFrame(sfHeat), { ok: true, applied: true });
  assert.equal(skyMat.uniforms.uThermalAmbientC.value, 20);
  assert.equal(skyMat.uniforms.uThermalHeatC.value, 35);
  const heatOutHorizon = evalThermalBranchFromMaterial(skyMat, baseRgb, 0.05);
  const heatOutZenith = evalThermalBranchFromMaterial(skyMat, baseRgb, 0.9);
  assert.ok(heatOutHorizon[0] > heatOutHorizon[2], 'positive heatC warms tint');
  assert.ok(heatOutZenith[0] > heatOutZenith[2], 'positive heatC stays active even at zenith');
  assert.ok(heatOutHorizon[0] > heatOutZenith[0], 'heatC influence is stronger near ground');
  // Calm wind zeros cloud wind offset
  assert.equal(skyMat.uniforms.uCloudWindOffset.value.x, 0);
  assert.equal(skyMat.uniforms.uCloudWindOffset.value.y, 0);

  // Negative heatC (cooling aura) shifts cooler independently
  const sfChill = makeSf({
    tick: 5,
    simMs: 10200,
    tier: 'HIGH',
    ambientC: 20,
    heatC: -30,
    rain01: 0.8,
  });
  assert.deepEqual(atmo.applySurfaceFrame(sfChill), { ok: true, applied: true });
  const chillOut = evalThermalBranchFromMaterial(skyMat, baseRgb, 0.1);
  assert.ok(chillOut[2] > chillOut[0], 'negative heatC cools tint');

  // Extreme finite ambientC / heatC stay clamped to finite Float32 values without NaN
  const sfExtreme = makeSf({
    tick: 6,
    simMs: 10250,
    tier: 'HIGH',
    ambientC: 1e308,
    heatC: -1e308,
    rain01: 0.8,
  });
  assert.deepEqual(atmo.applySurfaceFrame(sfExtreme), { ok: true, applied: true });
  assert.equal(Number.isFinite(skyMat.uniforms.uThermalAmbientC.value), true);
  assert.equal(Number.isFinite(skyMat.uniforms.uThermalHeatC.value), true);
  assert.equal(atmo.getAtmosphereInputReport().thermal.clamped, true);
  const extOut = evalThermalBranchFromMaterial(skyMat, baseRgb, 0.2);
  assert.ok(extOut.every((c) => Number.isFinite(c) && c >= 0));

  // Secondary rainbow toggle on HIGH tier uses preset secondaryOpacityScale (0.36)
  near(skyMat.uniforms.uSecondaryRainbowScale.value, 0.36, 1e-6);

  // Volumetric curtain swapped to real preprocessed HIGH variant; compile with Three ShaderLib
  const highCurtainMat = atmo.volumetricCurtain.precipitationMesh.material;
  assert.notEqual(highCurtainMat, origCurtainMat);
  const highShader = compileCurtainMaterial(highCurtainMat);
  assert.ok(highShader.fragmentShader.includes('uCurtainRain01'));
  const reportHigh = atmo.getAtmosphereInputReport();
  assert.equal(reportHigh.curtain.effectiveTier, SHADER_QUALITY_TIERS.HIGH);
  assert.equal(reportHigh.curtain.recompiled, false);
  assert.equal(reportHigh.curtain.instanceBudget.modified, false);
  const highActiveInstances = atmo.activeInstanceCount;
  assert.ok(highActiveInstances > 0, 'curtain stepped and populated active instances on HIGH');

  // Downgrade HIGH -> LOW disposes HIGH curtain variant, drops shader ALU, disables secondary rainbow by tier,
  // and independently scales curtain instance budget down
  let highCurtainDisposed = 0;
  highCurtainMat.addEventListener('dispose', () => {
    highCurtainDisposed += 1;
  });
  const sfLow = makeSf({
    tick: 7,
    simMs: 10300,
    tier: 'LOW',
    ambientC: 20,
    heatC: 0,
    rain01: 0.8,
  });
  assert.deepEqual(atmo.applySurfaceFrame(sfLow), { ok: true, applied: true });
  assert.equal(highCurtainDisposed, 1, 'higher-tier curtain variant disposed on downgrade');
  const reportLow = atmo.getAtmosphereInputReport();
  assert.equal(reportLow.curtain.effectiveTier, SHADER_QUALITY_TIERS.LOW);
  assert.ok(
    reportLow.curtain.shaderWorkload.estimatedFragmentAluScore <
      reportHigh.curtain.shaderWorkload.estimatedFragmentAluScore
  );
  assert.equal(reportLow.curtain.instanceBudget.modified, false);
  assert.ok(atmo.activeInstanceCount < highActiveInstances, 'instance budget scaled independently');
  assert.equal(skyMat.uniforms.uSecondaryRainbowScale.value, 0.0);
  assert.deepEqual(itemMap(atmo).sky_dome_secondary_rainbow_toggle, {
    id: 'sky_dome_secondary_rainbow_toggle',
    enabled: true,
    applied: true,
    reason: 'disabled_by_tier',
  });
  assert.equal(skyMat.version, boundVersion, 'tier switch did not recompile sky dome thermal shader');
});

test('maxQualityTier, capabilities, software renderer, and extensionless WebGL1 propagate to volumetricCurtain and gaps', (t) => {
  // 1. maxQualityTier ceiling
  const capped = new AtmosphereAndWeather3D(null, {
    maxQualityTier: 'MEDIUM',
    atmosphereInputs: {
      features: { volumetric_curtain_shader_tier: true },
    },
  });
  t.after(() => capped.dispose());
  assert.equal(capped.volumetricCurtain.getCurtainShaderState().maxQualityTier, 'MEDIUM');
  const sfHigh = makeSf({ tick: 1, simMs: 1000, tier: 'HIGH', rain01: 0.5 });
  assert.deepEqual(capped.applySurfaceFrame(sfHigh), { ok: true, applied: true });
  assert.equal(capped.getAtmosphereInputReport().curtain.effectiveTier, 'MEDIUM');
  assert.ok(gapIds(capped).includes('quality_tier_clamped'));

  // 2. Software renderer clamps curtain shader tier to LOW without dropping activeQualityTier
  const soft = new AtmosphereAndWeather3D(makeSceneRenderer({ isSoftwareRenderer: true }), {
    atmosphereInputs: {
      features: { volumetric_curtain_shader_tier: true },
    },
  });
  t.after(() => soft.dispose());
  assert.deepEqual(soft.applySurfaceFrame(sfHigh), { ok: true, applied: true });
  assert.equal(soft.activeQualityTier, 'HIGH');
  assert.equal(soft.volumetricCurtain.getCurtainShaderState().effectiveTier, 'LOW');
  assert.equal(gapMap(soft).quality_tier_clamped.reason, 'software_renderer_downgraded_to_low_tier');

  // 3. Extensionless WebGL1 device propagates standardDerivatives=false to curtain & sky
  const noExt = new AtmosphereAndWeather3D(
    makeSceneRenderer({ isWebGL2: false, hasDerivatives: false }),
    {
      capabilities: { standardDerivatives: true }, // cannot escalate missing hardware extension
      atmosphereInputs: { features: { volumetric_curtain_shader_tier: true } },
    }
  );
  t.after(() => noExt.dispose());
  assert.equal(noExt.getCapabilities().standardDerivatives, false);
  assert.equal(noExt.volumetricCurtain.getCurtainShaderState().standardDerivatives, false);
  assert.deepEqual(noExt.applySurfaceFrame(sfHigh), { ok: true, applied: true });
  assert.equal(noExt.activeQualityTier, 'LOW');
  assert.equal(noExt.volumetricCurtain.getCurtainShaderState().effectiveTier, 'LOW');
  assert.ok(gapIds(noExt).includes('no_standard_derivatives'));
  assert.ok(gapIds(noExt).includes('quality_tier_clamped'));

  // 4. All 4 capabilities explicitly false
  const denied = new AtmosphereAndWeather3D(null, {
    capabilities: ALL_CAPS_FALSE,
    atmosphereInputs: { features: ALL_FEATURES_TRUE, secondaryRainbow: true },
  });
  t.after(() => denied.dispose());
  assert.deepEqual(denied.applySurfaceFrame(sfHigh), { ok: true, applied: true });
  const dGaps = gapMap(denied);
  assert.equal(dGaps.atmosphere_thermal_uniform.reason, 'no_temperature_grading_uniform');
  assert.equal(dGaps.sky_cloud_wind_vector.reason, 'no_wind_advection_uniform');
  assert.equal(dGaps.sky_dome_secondary_rainbow_toggle.reason, 'single_rainbow_veil_uniform');
  assert.equal(dGaps.volumetric_curtain_shader_tier.reason, 'instance_budget_scaling_only');
});

test('same-tick idempotency, structural/null-proto clones, configGeneration bypass, and non-sticky per-call options', (t) => {
  const atmo = new AtmosphereAndWeather3D(null, {
    atmosphereInputs: {
      features: ALL_FEATURES_TRUE,
      secondaryRainbow: false,
      configGeneration: 3,
    },
  });
  t.after(() => atmo.dispose());

  let skyCalls = 0;
  let curtainCalls = 0;
  const origSkyApply = atmo.skyAuroraDome.applySkyInputs.bind(atmo.skyAuroraDome);
  const origCurtainApply = atmo.volumetricCurtain.applyCurtainInputs.bind(atmo.volumetricCurtain);
  atmo.skyAuroraDome.applySkyInputs = (slice) => {
    skyCalls += 1;
    return origSkyApply(slice);
  };
  atmo.volumetricCurtain.applyCurtainInputs = (slice) => {
    curtainCalls += 1;
    return origCurtainApply(slice);
  };

  const sf = makeSf({ tick: 12, simMs: 8000, tier: 'HIGH', ambientC: 30, heatC: 5 });
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: true });
  assert.equal(skyCalls, 1);
  assert.equal(curtainCalls, 1);
  assert.equal(atmo.getAtmosphereInputReport().applied, true);
  assert.equal(atmo.getAtmosphereInputReport().configGeneration, 3);

  // Repeat with same reference, structural clone, and null-prototype clone -> zero extra calls
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: false });
  assert.deepEqual(atmo.applySurfaceFrame(cloneSf(sf)), { ok: true, applied: false });
  assert.deepEqual(atmo.applySurfaceFrame(makeNullProtoSf(sf)), { ok: true, applied: false });
  assert.equal(skyCalls, 1);
  assert.equal(curtainCalls, 1);
  assert.equal(atmo.getAtmosphereInputReport().applied, false);
  assert.equal(itemMap(atmo).sky_cloud_wind_vector.applied, true);

  // Bumping configGeneration on the same tick bypasses dedup and re-projects
  assert.deepEqual(
    atmo.setAtmosphereInputOptions({
      features: ALL_FEATURES_TRUE,
      secondaryRainbow: false,
      configGeneration: 4,
    }).configGeneration,
    4
  );
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: false });
  assert.equal(skyCalls, 2);
  assert.equal(curtainCalls, 2);
  assert.equal(atmo.getAtmosphereInputReport().configGeneration, 4);

  // Flipping secondaryRainbow on the same tick is NOT deduplicated
  assert.equal(
    atmo.setAtmosphereInputOptions({
      features: ALL_FEATURES_TRUE,
      secondaryRainbow: true,
    }).ok,
    true
  );
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: true });
  near(atmo.skyAuroraDome.uniforms.uSecondaryRainbowScale.value, 0.36, 1e-6);

  // Per-call override works and is NOT sticky on the subsequent 1-arg call
  const perCallAtmo = new AtmosphereAndWeather3D(null);
  t.after(() => perCallAtmo.dispose());
  assert.deepEqual(
    perCallAtmo.applySurfaceFrame(sf, { features: { sky_cloud_wind_vector: true } }),
    { ok: true, applied: true }
  );
  assert.equal(perCallAtmo.skyAuroraDome.uniforms.uCloudWindEnabled.value, 1.0);
  // Stored options remain disabled
  assert.equal(perCallAtmo.getAtmosphereInputOptions().features.sky_cloud_wind_vector, false);
  // Next 1-arg call reverts back to legacy
  assert.deepEqual(perCallAtmo.applySurfaceFrame(sf), { ok: true, applied: true });
  assert.equal(perCallAtmo.skyAuroraDome.uniforms.uCloudWindEnabled.value, 0.0);
  assert.equal(perCallAtmo.skyAuroraDome.uniforms.uCloudWindOffset.value.x, 0.0);
});

test('fallback and revert restore original parameters, partial disable preserves siblings, and missing/replaced material updates gaps', (t) => {
  const atmo = new AtmosphereAndWeather3D(null);
  t.after(() => atmo.dispose());

  const skyMat = atmo.skyAuroraDome.mesh.material;
  const origFrag = skyMat.fragmentShader;
  const origUniformKeys = Object.keys(skyMat.uniforms).sort();
  const origHadOwnCacheKey = Object.prototype.hasOwnProperty.call(skyMat, 'customProgramCacheKey');
  const origCurtainMat = atmo.volumetricCurtain.precipitationMesh.material;

  atmo.setAtmosphereInputOptions({ features: ALL_FEATURES_TRUE, secondaryRainbow: true });
  const sf = makeSf({ tick: 1, simMs: 10000, tier: 'HIGH', ambientC: 45, heatC: 15, wind: { x: 4, z: 2 } });
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: true });
  assert.deepEqual(gapIds(atmo), []);

  // Setting secondaryRainbow to null immediately reverts ONLY secondary rainbow (keeps cloud wind, thermal, curtain)
  const missingSr = atmo.setAtmosphereInputOptions({
    features: ALL_FEATURES_TRUE,
    secondaryRainbow: null,
  });
  assert.equal(missingSr.ok, true);
  assert.equal(missingSr.reverted, true);
  assert.equal(skyMat.uniforms.uSecondaryRainbowScale.value, 0.42);
  assert.equal(skyMat.uniforms.uCloudWindEnabled.value, 1.0);
  assert.equal(skyMat.uniforms.uThermalGradingEnabled.value, 1.0);
  assert.equal(atmo.volumetricCurtain.getCurtainShaderState().active, true);
  assert.deepEqual(gapIds(atmo), ['sky_dome_secondary_rainbow_toggle']);
  assert.equal(gapMap(atmo).sky_dome_secondary_rainbow_toggle.reason, 'missing_secondary_rainbow');

  // Re-enable secondaryRainbow, then clearAtmosphereInputs() restores all original parameters
  atmo.setAtmosphereInputOptions({ features: ALL_FEATURES_TRUE, secondaryRainbow: true });
  atmo.applySurfaceFrame(sf);
  assert.deepEqual(gapIds(atmo), []);

  // Simulate WorldSystemBinding externally clearing surfaceFrame = null before clearAtmosphereInputs
  atmo.surfaceFrame = null;
  const cleared = atmo.clearAtmosphereInputs();
  assert.equal(cleared.ok, true);
  assert.equal(cleared.reverted, true);
  assertDeepFrozen(cleared);
  assert.equal(skyMat.fragmentShader, origFrag);
  assert.deepEqual(Object.keys(skyMat.uniforms).sort(), origUniformKeys);
  assert.equal(
    Object.prototype.hasOwnProperty.call(skyMat, 'customProgramCacheKey'),
    origHadOwnCacheKey
  );
  assert.equal(skyMat.uniforms.uCloudWindEnabled.value, 0);
  assert.equal(skyMat.uniforms.uCloudWindOffset.value.x, 0);
  assert.equal(skyMat.uniforms.uCloudWindOffset.value.y, 0);
  assert.equal(skyMat.uniforms.uSecondaryRainbowScale.value, 0.42);
  assert.equal(atmo.volumetricCurtain.precipitationMesh.material, origCurtainMat);
  assert.equal(atmo.volumetricCurtain.getCurtainShaderState().cachedVariantCount, 0);
  assert.equal(atmo.volumetricCurtain.getCurtainShaderState().mode, 'legacy');
  assert.deepEqual(gapIds(atmo), [...FEATURE_IDS]);

  // Missing sky material & mismatched curtain material surface exact live gaps
  atmo.setAtmosphereInputOptions({ features: ALL_FEATURES_TRUE, secondaryRainbow: true });
  atmo.applySurfaceFrame(sf);
  const activeCurtainMat = atmo.volumetricCurtain.precipitationMesh.material;
  atmo.skyAuroraDome.mesh.material = null;
  const strayMat = new THREE.MeshBasicMaterial();
  t.after(() => strayMat.dispose());
  atmo.volumetricCurtain.precipitationMesh.material = strayMat;
  const liveGaps = gapMap(atmo);
  assert.equal(liveGaps.atmosphere_thermal_uniform.reason, 'missing_material');
  assert.equal(liveGaps.sky_cloud_wind_vector.reason, 'missing_material');
  assert.equal(liveGaps.sky_dome_secondary_rainbow_toggle.reason, 'missing_material');
  assert.equal(liveGaps.volumetric_curtain_shader_tier.reason, 'material_mismatch');

  // Re-applying while broken updates report honestly without throwing
  atmo.applySurfaceFrame(sf);
  assert.equal(itemMap(atmo).atmosphere_thermal_uniform.applied, false);
  assert.equal(itemMap(atmo).volumetric_curtain_shader_tier.applied, false);
  assert.equal(itemMap(atmo).volumetric_curtain_shader_tier.reason, 'material_mismatch');
  assert.equal(gapMap(atmo).volumetric_curtain_shader_tier.reason, 'material_mismatch');

  // Restore materials and verify in-place fragmentShader tampering & dangling per-call revocation
  atmo.skyAuroraDome.mesh.material = skyMat;
  atmo.volumetricCurtain.precipitationMesh.material = activeCurtainMat;
  atmo.setAtmosphereInputOptions({ features: { atmosphere_thermal_uniform: true } });
  atmo.applySurfaceFrame(sf);
  assert.equal(gapIds(atmo).includes('atmosphere_thermal_uniform'), false);
  skyMat.fragmentShader = origFrag;
  assert.equal(gapMap(atmo).atmosphere_thermal_uniform.reason, 'missing_frame');
  atmo.applySurfaceFrame(sf);
  assert.equal(gapIds(atmo).includes('atmosphere_thermal_uniform'), false);

  // Dangling per-call override revoked via setAtmosphereInputOptions({ features: { sky_cloud_wind_vector: false } })
  atmo.clearAtmosphereInputs();
  atmo.applySurfaceFrame(sf, { features: { sky_cloud_wind_vector: true } });
  assert.equal(skyMat.uniforms.uCloudWindEnabled.value, 1.0);
  const revokeDangling = atmo.setAtmosphereInputOptions({
    features: { sky_cloud_wind_vector: false },
  });
  assert.equal(revokeDangling.ok, true);
  assert.equal(revokeDangling.reverted, true);
  assert.equal(skyMat.uniforms.uCloudWindEnabled.value, 0.0);

  // Camera motion invariance & pause freeze for cloud wind + primary rainbow preserved when toggling secondary off
  const srCam = makeSceneRenderer();
  const atmoCam = new AtmosphereAndWeather3D(srCam, {
    atmosphereInputs: {
      features: { sky_cloud_wind_vector: true, sky_dome_secondary_rainbow_toggle: true },
      secondaryRainbow: false,
    },
  });
  t.after(() => atmoCam.dispose());
  const sfCam1 = makeSf({ tick: 20, simMs: 12000, wind: { x: 5, z: -3 }, paused: false });
  atmoCam.applySurfaceFrame(sfCam1);
  const primaryBefore = atmoCam.skyAuroraDome.uniforms.uSunshowerRainbowStrength.value;
  const offX1 = atmoCam.skyAuroraDome.uniforms.uCloudWindOffset.value.x;
  const offY1 = atmoCam.skyAuroraDome.uniforms.uCloudWindOffset.value.y;
  assert.equal(atmoCam.skyAuroraDome.uniforms.uSecondaryRainbowScale.value, 0.0);
  // Move camera and advance tick while paused (same simMs)
  srCam.camera.position.set(250, 40, -180);
  const sfCamPaused = makeSf({ tick: 21, simMs: 12000, wind: { x: 5, z: -3 }, paused: true });
  atmoCam.applySurfaceFrame(sfCamPaused);
  assert.equal(atmoCam.skyAuroraDome.uniforms.uCloudWindOffset.value.x, offX1);
  assert.equal(atmoCam.skyAuroraDome.uniforms.uCloudWindOffset.value.y, offY1);
  assert.equal(atmoCam.skyAuroraDome.uniforms.uSunshowerRainbowStrength.value, primaryBefore);
});

test('bad frame, bad options, getter traps, dangerous keys, symbol keys, circular objects, non-plain inputs, and sheltered frames are rejected with zero state mutation', (t) => {
  const trap = { hits: 0 };

  // Constructor rejects getters and bad capabilities/atmosphereInputs without mutating sceneRenderer
  const srGuard = makeSceneRenderer();
  assert.throws(
    () => new AtmosphereAndWeather3D(srGuard, defineGetterTrap({}, 'capabilities', {}, trap)),
    /invalid_capabilities/
  );
  assert.equal(trap.hits, 0);
  assert.equal(srGuard.atmosphere, undefined);
  assert.throws(
    () => new AtmosphereAndWeather3D(srGuard, defineGetterTrap({}, 'atmosphereInputs', {}, trap)),
    /invalid_options/
  );
  assert.equal(trap.hits, 0);
  assert.throws(
    () => new AtmosphereAndWeather3D(srGuard, { capabilities: [] }),
    /invalid_capabilities/
  );
  assert.throws(
    () => new AtmosphereAndWeather3D(srGuard, { capabilities: { atmosphere_thermal_uniform: 1 } }),
    /invalid_capabilities/
  );
  assert.throws(
    () => new AtmosphereAndWeather3D(srGuard, { capabilities: JSON.parse('{"__proto__":true}') }),
    /dangerous_property/
  );
  assert.throws(
    () => new AtmosphereAndWeather3D(srGuard, { atmosphereInputs: { unknown: true } }),
    /unknown_field/
  );
  assert.equal(srGuard.atmosphere, undefined);

  const atmo = new AtmosphereAndWeather3D(null, {
    atmosphereInputs: { features: { atmosphere_thermal_uniform: true } },
  });
  t.after(() => atmo.dispose());

  const validSf = makeSf({ tick: 2, simMs: 2000, ambientC: 33, heatC: 7 });
  assert.deepEqual(atmo.applySurfaceFrame(validSf), { ok: true, applied: true });
  const prevReport = atmo.getAtmosphereInputReport();
  const prevOpts = atmo.getAtmosphereInputOptions();
  const prevAmbient = atmo.skyAuroraDome.mesh.material.uniforms.uThermalAmbientC.value;

  // Getter traps on options & features
  const getterOpts = defineGetterTrap({}, 'features', {}, trap);
  const getterFeat = { features: defineGetterTrap({}, 'atmosphere_thermal_uniform', true, trap) };
  const getterSf = cloneSf(validSf);
  defineGetterTrap(getterSf, 'ambientC', 99, trap);

  // Circular, symbol, non-enumerable, dangerous, unknown, privilege-escalation, wrong types
  const circular = {};
  circular.features = circular;
  const symOpts = { [Symbol('x')]: true };
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'features', { value: {}, enumerable: false });
  class CustomOpts {}

  const badOptions = [
    null,
    [],
    'features',
    42,
    new Date(),
    new Map(),
    new CustomOpts(),
    getterOpts,
    getterFeat,
    circular,
    symOpts,
    nonEnum,
    JSON.parse('{"__proto__":{}}'),
    { constructor: {} },
    { prototype: {} },
    { features: JSON.parse('{"__proto__":true}') },
    { features: { bogus_feature: true } },
    { features: { atmosphere_thermal_uniform: 1 } },
    { features: { atmosphere_thermal_uniform: 'true' } },
    { features: { atmosphere_thermal_uniform: null } },
    { features: { atmosphere_thermal_uniform: undefined } },
    { secondaryRainbow: 'yes' },
    { secondaryRainbow: 1 },
    { configGeneration: -1 },
    { configGeneration: 1.5 },
    { configGeneration: Number.NaN },
    { configGeneration: '1' },
    // Capabilities and maxQualityTier cannot be supplied via local toggle options
    { capabilities: { atmosphere_thermal_uniform: true } },
    { maxQualityTier: 'HIGH' },
    { unknown: 1 },
  ];

  for (const bad of badOptions) {
    const resCall = atmo.applySurfaceFrame(validSf, bad);
    assert.equal(resCall.ok, false);
    assert.equal(Object.isFrozen(resCall), true);
    assert.equal(typeof resCall.reason, 'string');
    if (bad !== null) {
      const resSet = atmo.setAtmosphereInputOptions(bad);
      assert.equal(resSet.ok, false);
      assert.equal(Object.isFrozen(resSet), true);
    }
  }
  assert.equal(trap.hits, 0, 'no getter traps invoked on rejected options');

  // Bad frames (including getter and dangerous key)
  const badFrames = [
    null,
    undefined,
    {},
    getterSf,
    JSON.parse('{"__proto__":{},"tick":1}'),
    { ...cloneSf(validSf), ambientC: Number.NaN },
    { ...cloneSf(validSf), heatC: Number.POSITIVE_INFINITY },
    { ...cloneSf(validSf), sunDirection: { x: 0, y: 0, z: 0 } },
    { ...cloneSf(validSf), tier: 'ULTRA' },
  ];
  for (const bad of badFrames) {
    const res = atmo.applySurfaceFrame(bad);
    assert.equal(res.ok, false);
    assert.equal(Object.isFrozen(res), true);
  }
  assert.equal(trap.hits, 0, 'no getter traps invoked on rejected frame');

  // Sheltered frame rejected without mutating active thermal state or gaps
  const shelteredSf = makeSf({ tick: 3, simMs: 3000, shelter: 0.5, ambientC: 10, heatC: 0 });
  assert.deepEqual(atmo.applySurfaceFrame(shelteredSf), { ok: false, reason: 'sheltered_sky_frame' });

  // Also reject bad callOptions even when frame is sheltered
  assert.equal(atmo.applySurfaceFrame(shelteredSf, getterOpts).ok, false);
  assert.equal(trap.hits, 0);

  // Confirm zero state mutation across all rejections
  assert.equal(atmo.surfaceFrame, validSf);
  assert.equal(atmo.getAtmosphereInputReport(), prevReport);
  assert.equal(atmo.getAtmosphereInputOptions(), prevOpts);
  assert.equal(atmo.skyAuroraDome.mesh.material.uniforms.uThermalAmbientC.value, prevAmbient);
});

test('context lost and restored revert overrides, report context_lost gaps, rebuild sky material, and defeat stale dedup', (t) => {
  // 1. Construction with capabilities.contextLost = true
  const preLost = new AtmosphereAndWeather3D(null, {
    capabilities: { contextLost: true },
    atmosphereInputs: { features: ALL_FEATURES_TRUE, secondaryRainbow: true },
  });
  t.after(() => preLost.dispose());
  const sf = makeSf({ tick: 1, simMs: 5000, tier: 'HIGH', ambientC: 40, heatC: 12, wind: { x: 6, z: 3 } });
  assert.deepEqual(preLost.applySurfaceFrame(sf), { ok: false, reason: 'context_lost' });
  assert.equal(preLost.surfaceFrame, null);
  for (const id of FEATURE_IDS) {
    assert.equal(gapMap(preLost)[id].reason, 'context_lost');
  }
  const preRestored = preLost.onContextRestored();
  assert.equal(preRestored.ok, true);
  assert.equal(preRestored.contextLost, false);
  assert.deepEqual(preLost.applySurfaceFrame(sf), { ok: true, applied: true });
  assert.deepEqual(gapIds(preLost), []);

  // 2. Runtime context loss & restore
  const atmo = new AtmosphereAndWeather3D(null, {
    atmosphereInputs: { features: ALL_FEATURES_TRUE, secondaryRainbow: true },
  });
  t.after(() => atmo.dispose());
  const origCurtainMat = atmo.volumetricCurtain.precipitationMesh.material;
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: true });
  assert.deepEqual(gapIds(atmo), []);
  const oldSkyMat = atmo.skyAuroraDome.mesh.material;

  const lost = atmo.onContextLost();
  assert.equal(lost.ok, true);
  assert.equal(lost.contextLost, true);
  assert.equal(lost.reverted, true);
  assertDeepFrozen(lost);
  assert.equal(atmo.getCapabilities().contextLost, true);
  assert.equal(atmo.skyAuroraDome.uniforms.uCloudWindEnabled.value, 0);
  assert.equal(atmo.skyAuroraDome.uniforms.uSecondaryRainbowScale.value, 0.42);
  assert.equal('uThermalGradingEnabled' in oldSkyMat.uniforms, false);
  assert.equal(atmo.volumetricCurtain.precipitationMesh.material, origCurtainMat);
  assert.equal(atmo.volumetricCurtain.getCurtainShaderState().cachedVariantCount, 0);
  for (const id of FEATURE_IDS) {
    assert.equal(gapMap(atmo)[id].reason, 'context_lost');
  }

  // Subsequent applySurfaceFrame blocked while lost
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: false, reason: 'context_lost' });

  // Restore rebuilds sky material and defeats stale dedup on the exact same sf
  let oldSkyDisposed = 0;
  oldSkyMat.addEventListener('dispose', () => {
    oldSkyDisposed += 1;
  });
  const restored = atmo.onContextRestored();
  assert.equal(restored.ok, true);
  assert.equal(restored.contextLost, false);
  assert.equal(restored.contextGeneration, 1);
  assert.equal(oldSkyDisposed, 1);
  const newSkyMat = atmo.skyAuroraDome.mesh.material;
  assert.notEqual(newSkyMat, oldSkyMat);
  assert.equal('uThermalGradingEnabled' in newSkyMat.uniforms, false);

  // Re-applying exact same sf succeeds and re-binds all 4 features onto the restored materials
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: true });
  assert.equal(newSkyMat.uniforms.uThermalGradingEnabled.value, 1.0);
  assert.equal(newSkyMat.uniforms.uCloudWindEnabled.value, 1.0);
  near(newSkyMat.uniforms.uSecondaryRainbowScale.value, 0.36, 1e-6);
  assert.equal(atmo.volumetricCurtain.getCurtainShaderState().active, true);
  assert.deepEqual(gapIds(atmo), []);

  // 3. Direct skyAuroraDome context loss is observed by AtmosphereAndWeather3D
  atmo.skyAuroraDome.onContextLost();
  const skyLostGaps = gapMap(atmo);
  assert.equal(skyLostGaps.atmosphere_thermal_uniform.reason, 'context_lost');
  assert.equal(skyLostGaps.sky_cloud_wind_vector.reason, 'context_lost');
  assert.equal(skyLostGaps.sky_dome_secondary_rainbow_toggle.reason, 'context_lost');
  atmo.applySurfaceFrame(sf);
  atmo.skyAuroraDome.onContextRestored();
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: true });
  assert.deepEqual(gapIds(atmo), []);
});

test('disposal is idempotent, releases owned tiered variants, preserves borrowed factories, and rejects subsequent calls', () => {
  const waterFactory = new WaterShaderFactory();
  const effectsPolicy = new EffectsShaderPolicy();
  const atmo = new AtmosphereAndWeather3D(null, {
    waterShaderFactory: waterFactory,
    effectsShaderPolicy: effectsPolicy,
    atmosphereInputs: { features: ALL_FEATURES_TRUE, secondaryRainbow: true },
  });
  const sf = makeSf({ tick: 1, simMs: 4000, tier: 'HIGH', ambientC: 32, heatC: 6 });
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: true });
  const tieredCurtainMat = atmo.volumetricCurtain.precipitationMesh.material;
  const skyMat = atmo.skyAuroraDome.mesh.material;
  let curtainMatDisposed = 0;
  let skyMatDisposed = 0;
  tieredCurtainMat.addEventListener('dispose', () => {
    curtainMatDisposed += 1;
  });
  skyMat.addEventListener('dispose', () => {
    skyMatDisposed += 1;
  });

  atmo.dispose();
  atmo.dispose();

  assert.equal(curtainMatDisposed, 1);
  assert.equal(skyMatDisposed, 1);
  assert.equal(waterFactory.disposed, false);
  assert.equal(effectsPolicy.disposed, false);
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: false, reason: 'disposed' });
  assert.deepEqual(atmo.setAtmosphereInputOptions({}), { ok: false, reason: 'disposed' });
  assert.deepEqual(atmo.clearAtmosphereInputs(), { ok: false, reason: 'disposed' });
  assert.deepEqual(atmo.onContextLost(), { ok: false, reason: 'disposed' });
  assert.deepEqual(atmo.onContextRestored(), { ok: false, reason: 'disposed' });
  assert.equal(atmo.getCapabilities().disposed, true);
  for (const id of FEATURE_IDS) {
    assert.equal(gapMap(atmo)[id].reason, 'disposed');
  }
  const disposedReport = atmo.getAtmosphereInputReport();
  assertDeepFrozen(disposedReport);
  assert.equal(disposedReport.ok, false);
  assert.equal(disposedReport.disposed, true);
  assert.equal(disposedReport.active, false);

  waterFactory.dispose();
  effectsPolicy.dispose();
});

test('module adds no unexpected named exports and keeps prebound custom thermal ShaderMaterial working', (t) => {
  assert.equal(typeof AtmoModule.AtmosphereAndWeather3D, 'function');
  assert.equal('projectAtmosphereInputs' in AtmoModule, false);

  const atmo = new AtmosphereAndWeather3D(null, {
    atmosphereInputs: { features: { atmosphere_thermal_uniform: true } },
  });
  const preboundMat = new THREE.ShaderMaterial({
    uniforms: {
      uThermalGradingEnabled: { value: 0.0 },
      uThermalAmbientC: { value: 18.0 },
      uThermalHeatC: { value: 1.5 },
    },
    vertexShader: 'void main() { gl_Position = vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uThermalGradingEnabled;
      uniform float uThermalAmbientC;
      uniform float uThermalHeatC;
      void main() {
        float t = uThermalGradingEnabled > 0.5 ? (uThermalAmbientC + uThermalHeatC * 0.1) * 0.01 : 0.0;
        gl_FragColor = vec4(vec3(0.5 + t), 1.0);
      }
    `,
  });
  atmo.skyAuroraDome.mesh.material = preboundMat;
  const origFrag = preboundMat.fragmentShader;
  t.after(() => {
    preboundMat.dispose();
    atmo.dispose();
  });

  const sf = makeSf({ tick: 1, simMs: 1000, ambientC: 29, heatC: 9 });
  assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: true });
  assert.equal(preboundMat.fragmentShader, origFrag, 'prebound shader source untouched');
  assert.equal(preboundMat.uniforms.uThermalGradingEnabled.value, 1.0);
  assert.equal(preboundMat.uniforms.uThermalAmbientC.value, 29);
  assert.equal(preboundMat.uniforms.uThermalHeatC.value, 9);
  assert.equal(gapIds(atmo).includes('atmosphere_thermal_uniform'), false);

  // Clear restores prebound original slot values
  atmo.clearAtmosphereInputs();
  assert.equal(preboundMat.uniforms.uThermalGradingEnabled.value, 0.0);
  assert.equal(preboundMat.uniforms.uThermalAmbientC.value, 18.0);
  assert.equal(preboundMat.uniforms.uThermalHeatC.value, 1.5);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { surfaceFrame } from '../src/core/asset_runtime/SurfaceFrame.js';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import { readWaterLayout } from '../src/core/water/WaterLayout.js';
import { bindWaterBatch } from '../src/core/water/WaterBatch.js';
import {
  SHADER_QUALITY_TIERS,
  ShaderCompileThrashGuard,
  ShaderMaterialCache,
} from '../src/engine/ShaderQuality.js';
import {
  AtmosphereAndWeather3D,
  GLOBAL_SEASON_SHADER_UNIFORMS,
} from '../src/engine/AtmosphereAndWeather3D.js';
import { CelestialSkyAndAuroraDome3D } from '../src/engine/CelestialSkyAndAuroraDome3D.js';
import {
  WaterShaderFactory,
  WATER_MATERIAL_ROLES,
} from '../src/engine/shaders/WaterShaderFactory.js';
import { EffectsShaderPolicy } from '../src/engine/shaders/EffectsShaderPolicy.js';
import { fixtureWaterMaterial } from '../src/engine/shaders/FixtureWaterMaterial.js';
import {
  GLOBAL_WATER_SHADER_UNIFORMS,
  getVoxelLightingAndMaterialParams,
} from '../src/engine/VoxelMesherAndShaders.js';

const WORLD_ID = 'world_turn19_weather_visuals';
const DERIVATIVE_RE = /\b(?:dFdx|dFdy|fwidth)\s*\(/;

function unitSunFromElevationY(y, azimX = 0.6, azimZ = 0.8) {
  const cy = Math.max(-1, Math.min(1, y));
  const horiz = Math.sqrt(Math.max(0, 1 - cy * cy));
  const aLen = Math.hypot(azimX, azimZ) || 1;
  return Object.freeze({
    x: (azimX / aLen) * horiz,
    y: cy,
    z: (azimZ / aLen) * horiz,
  });
}

const DAY_SUN = unitSunFromElevationY(0.8, 0.0, 1.0);
const LOW_SUN = unitSunFromElevationY(0.35, 0.6, 0.8);
const HORIZON_SUN = unitSunFromElevationY(0.0, 1.0, 0.0);
const NIGHT_SUN = unitSunFromElevationY(-0.6, 0.0, 1.0);

function near(a, b, eps = 1e-5, label = '') {
  assert.ok(Math.abs(a - b) <= eps, `${label ? `${label}: ` : ''}${a} != ${b} (eps=${eps})`);
}

function makeFrame({ tick = 1, simMs = 2000, hour = 12, paused = false, authority = 'solo' } = {}) {
  const clock = new WorldClock({ totalGameSeconds: Math.floor(hour * 3600) });
  const result = readFrame({ worldId: WORLD_ID, authority, clock, tick, simMs, round: 0, paused });
  assert.notEqual(result.ok, false);
  return result;
}

function makeSample({
  position = { x: 0, y: 2, z: 0 },
  climate01 = 0.5,
  hour = 12,
  weather = 'clear',
  shelter = 0,
  wind = { x: 2, z: 0 },
  heatSources = [],
} = {}) {
  const result = sampleEnvironment({ position, climate01, hour, weather, shelter, wind, heatSources });
  assert.notEqual(result.ok, false);
  return result;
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

function makeFixtureParts() {
  const layout = readWaterLayout({
    version: 2,
    pools: [
      {
        id: 'basin',
        outlineXZ: [
          [-0.8, -0.4],
          [0.8, -0.4],
          [0.8, 0.4],
          [-0.8, 0.4],
        ],
        bottomY: 0.3,
        levelY: 0.5,
        rimY: 0.62,
        waveM: 0.015,
      },
    ],
    flows: [
      {
        id: 'spout',
        kind: 'pour',
        source: [0.2, 0.9, -0.2],
        landingXZ: [0.2, -0.05],
        receiver: 'basin',
        widthM: 0.04,
      },
    ],
  });
  const pool = layout.pools[0];
  const [tx, , tz] = layout.flows[0].target;
  const pts = [...pool.outlineXZ, [0, 0]];
  const poolPart = {
    role: 'pool',
    positions: new Float32Array(pts.flatMap(([x, z]) => [x, pool.levelY, z])),
    normals: new Float32Array(pts.flatMap(() => [0, 1, 0])),
    uv: new Float32Array(pts.flatMap(([x, z]) => [x, z])),
    flow: new Float32Array(pts.flatMap(([x, z], i) => [0, i === 4 ? 0.35 : 0, pool.waveM, Math.hypot(x - tx, z - tz)])),
    indices: new Uint32Array([0, 4, 1, 1, 4, 2, 2, 4, 3, 3, 4, 0]),
  };
  const { source, target, widthM } = layout.flows[0];
  const end = new THREE.Vector3(...target);
  const dir = end.clone().sub(new THREE.Vector3(...source));
  const normal = new THREE.Vector3(1, 0, 0).cross(dir).normalize();
  const positions = [];
  const normals = [];
  const uv = [];
  const flow = [];
  for (const s of [0, 0.5, 1]) {
    for (const u of [0, 1]) {
      const p = new THREE.Vector3(...source).lerp(end, s);
      p.x += (u - 0.5) * widthM;
      positions.push(...p.toArray());
      normals.push(...normal.toArray());
      uv.push(u, 1 - s);
      flow.push(s, widthM / 2, 0.006, p.distanceTo(end));
    }
  }
  const pourPart = {
    role: 'pour',
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uv: new Float32Array(uv),
    flow: new Float32Array(flow),
    indices: new Uint32Array([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5]),
  };
  return { poolPart, pourPart };
}

test('exemplar: pre-rain to storm continuously drives clouds, light, shadow, fog, and open water while keeping sheltered basin calm and flow anchors intact', (t) => {
  const sr = makeSceneRenderer();
  const guard = new ShaderCompileThrashGuard({ throwOnViolation: true });
  const sharedCache = new ShaderMaterialCache({ thrashGuard: guard });
  const waterFactory = new WaterShaderFactory({ thrashGuard: guard, cache: sharedCache });
  const effectsPolicy = new EffectsShaderPolicy({ thrashGuard: guard, cache: sharedCache });
  const atmo = new AtmosphereAndWeather3D(sr, {
    waterShaderFactory: waterFactory,
    effectsShaderPolicy: effectsPolicy,
    shaderQualityTier: 'HIGH',
    initialWeather: 'clear',
  });
  atmo.setTimeOfDay(12, true);
  atmo.setWeather('clear', { immediate: true });

  const openWater = waterFactory.getWaterMaterial('HIGH', {
    flowSpeed: 1.4,
    waveAmplitudeScale: 0.9,
  });
  const waterfall = waterFactory.getWaterfallMaterial('HIGH', { flowSpeed: 2.1 });
  openWater.uniforms.uFlowDir.value.set(0.8, 0.6).normalize();
  openWater.uniforms.uDynamicRipples.value[0].set(3, -5, 1.5, 0.75);
  const authoredFlowDir = openWater.uniforms.uFlowDir.value.clone();
  const authoredFlowSpeed = openWater.uniforms.uFlowSpeed.value;
  const authoredRipple0 = openWater.uniforms.uDynamicRipples.value[0].clone();
  const authoredWaterfallSpeed = waterfall.uniforms.uFlowSpeed.value;

  // Separate MaterialChannels per shelter domain (outdoor vs indoor)
  const outdoorChannels = new MaterialChannels();
  const indoorChannels = new MaterialChannels();
  const { poolPart, pourPart } = makeFixtureParts();
  const outdoorRoot = new THREE.Group();
  const indoorRoot = new THREE.Group();
  const outdoorBatch = bindWaterBatch(outdoorRoot, [poolPart, pourPart], {
    tier: 'HIGH',
    materialFor: (role, tier) => outdoorChannels.fixture(role, tier),
  });
  const indoorBatch = bindWaterBatch(indoorRoot, [poolPart, pourPart], {
    tier: 'HIGH',
    materialFor: (role, tier) => indoorChannels.fixture(role, tier),
  });
  const indoorPoolFlowBefore = indoorBatch.meshes[0].geometry.attributes.aFlow.array.slice();
  const indoorPourFlowBefore = indoorBatch.meshes[1].geometry.attributes.aFlow.array.slice();
  const initialSceneChildren = sr.scene.children.length;

  t.after(() => {
    outdoorBatch.dispose();
    indoorBatch.dispose();
    outdoorChannels.dispose();
    indoorChannels.dispose();
    atmo.dispose();
    waterFactory.dispose();
    effectsPolicy.dispose();
    sharedCache.disposeTierCache();
  });

  const rainSteps = [0.0, 0.25, 0.5, 0.75, 1.0];
  const trace = [];
  for (let i = 0; i < rainSteps.length; i += 1) {
    const rain01 = rainSteps[i];
    const windX = 1.0 + i * 3.0;
    const frame = makeFrame({ tick: i + 1, simMs: 1000 + i * 50, hour: 12 });
    const baseSample = makeSample({ weather: 'clear', shelter: 0, wind: { x: windX, z: 0 } });
    const outdoorSample = { ...baseSample, rain01 };
    const shelteredSample = makeSample({
      weather: 'thunderstorm',
      shelter: 1.0,
      wind: { x: windX, z: 0 },
    });
    const outdoorSf = surfaceFrame({ frame, sample: outdoorSample, tier: 'HIGH', sunDirection: DAY_SUN });
    const shelteredSf = surfaceFrame({ frame, sample: shelteredSample, tier: 'HIGH', sunDirection: DAY_SUN });

    guard.beginFrame(i + 1);
    assert.deepEqual(atmo.applySurfaceFrame(outdoorSf), { ok: true, applied: true });
    assert.deepEqual(outdoorChannels.applySurfaceFrame(outdoorSf), { ok: true, applied: true });
    assert.deepEqual(indoorChannels.applySurfaceFrame(shelteredSf), { ok: true, applied: true });
    guard.endFrame();

    const fogFactor = atmo.routeCAtmosphere.evaluateHeightFogFactor(
      { x: 0, y: 2, z: 0 },
      { x: 0, y: 2, z: 60 }
    );
    const lighting = getVoxelLightingAndMaterialParams();
    trace.push({
      rain01,
      cloudCover: atmo.skyAuroraDome.uniforms.uCloudCover.value,
      sunIntensity: sr.sunLight.intensity,
      shadowRadius: sr.sunLight.shadow.radius,
      shadowContrast: lighting.shadowContrast,
      fogDensity: sr.scene.fog.density,
      groundMist: atmo.getRouteCFogUniforms().uGroundMistDensity.value,
      valleyFog: atmo.getRouteCFogUniforms().uValleyBandDensity.value,
      horizonFog: atmo.getRouteCFogUniforms().uHorizonScatterDensity.value,
      heightFogFactor: fogFactor.combinedFactor,
      openRainRipple: openWater.uniforms.uRainRipple.value,
      openWaveScale: openWater.uniforms.uWaveAmplitudeScale.value,
      openFogDensity: openWater.uniforms.uFogDensity.value,
      wetness: GLOBAL_SEASON_SHADER_UNIFORMS.uSurfaceWetness.value,
    });

    // Shared sunDir & time across sky, height fog, open water, and fixture water
    near(atmo.skyAuroraDome.uniforms.uSunDir.value.y, DAY_SUN.y, 1e-5, 'sky sunDir.y');
    near(atmo.getRouteCFogUniforms().uSunDir.value.y, DAY_SUN.y, 1e-5, 'routeC sunDir.y');
    near(openWater.uniforms.uSunDir.value.y, DAY_SUN.y, 1e-5, 'openWater sunDir.y');
    near(outdoorChannels.uniforms.uSunDir.value.y, DAY_SUN.y, 1e-5, 'fixture sunDir.y');
    near(openWater.uniforms.uFogDensity.value, sr.scene.fog.density, 1e-6, 'openWater fogDensity');
    near(openWater.uniforms.uTime.value, outdoorSf.seconds, 1e-6, 'openWater uTime');
    near(waterfall.uniforms.uTime.value, outdoorSf.seconds, 1e-6, 'waterfall uTime');
    near(atmo.skyAuroraDome.uniforms.uTime.value, outdoorSf.seconds, 1e-6, 'sky uTime');
    near(atmo.getRouteCFogUniforms().uTime.value, outdoorSf.seconds, 1e-6, 'routeC uTime');

    // Open water flow anchors and interactive ripple slots remain untouched
    assert.ok(openWater.uniforms.uFlowDir.value.distanceTo(authoredFlowDir) < 1e-6);
    assert.equal(openWater.uniforms.uFlowSpeed.value, authoredFlowSpeed);
    assert.equal(waterfall.uniforms.uFlowSpeed.value, authoredWaterfallSpeed);
    assert.equal(waterfall.uniforms.uRainRipple.value, 0);
    assert.ok(openWater.uniforms.uDynamicRipples.value[0].equals(authoredRipple0));

    // Exposed basin receives rain ripples; sheltered basin receives zero; pour stream never ripples
    const [outPoolMesh, outPourMesh] = outdoorBatch.meshes;
    const [inPoolMesh, inPourMesh] = indoorBatch.meshes;
    near(outPoolMesh.material.uniforms.uRain01.value, rain01, 1e-6, 'exposed pool uRain01');
    assert.equal(outPoolMesh.material.uniforms.uRainRippleScale.value, 1);
    assert.equal(outPourMesh.material.uniforms.uRainRippleScale.value, 0);
    assert.equal(inPoolMesh.material.uniforms.uRain01.value, 0);
    assert.equal(inPourMesh.material.uniforms.uRainRippleScale.value, 0);
  }

  for (let i = 1; i < trace.length; i += 1) {
    const prev = trace[i - 1];
    const cur = trace[i];
    assert.ok(cur.cloudCover > prev.cloudCover, `cloudCover step ${i}`);
    assert.ok(cur.sunIntensity < prev.sunIntensity, `sunIntensity step ${i}`);
    assert.ok(cur.shadowRadius > prev.shadowRadius, `shadowRadius step ${i}`);
    assert.ok(cur.shadowContrast < prev.shadowContrast, `shadowContrast step ${i}`);
    assert.ok(cur.fogDensity > prev.fogDensity, `fogDensity step ${i}`);
    assert.ok(cur.groundMist > prev.groundMist, `groundMist step ${i}`);
    assert.ok(cur.valleyFog > prev.valleyFog, `valleyFog step ${i}`);
    assert.ok(cur.horizonFog > prev.horizonFog, `horizonFog step ${i}`);
    assert.ok(cur.heightFogFactor > prev.heightFogFactor, `heightFogFactor step ${i}`);
    assert.ok(cur.openRainRipple > prev.openRainRipple, `openRainRipple step ${i}`);
    assert.ok(cur.openWaveScale > prev.openWaveScale, `openWaveScale step ${i}`);
    assert.ok(cur.wetness > prev.wetness, `wetness step ${i}`);
  }

  // Fixture flow attributes remain byte-for-byte unchanged and no overlay meshes were added
  assert.deepEqual(indoorBatch.meshes[0].geometry.attributes.aFlow.array, indoorPoolFlowBefore);
  assert.deepEqual(indoorBatch.meshes[1].geometry.attributes.aFlow.array, indoorPourFlowBefore);
  assert.equal(sr.scene.children.length, initialSceneChildren);
  assert.equal(guard.perFrameDefineMutations, 0);
  assert.equal(guard.perFrameRecompiles, 0);

  // Returning rain01 to 0 restores routeC forced rain back to NONE
  const drySf = surfaceFrame({
    frame: makeFrame({ tick: 10, simMs: 2000, hour: 12 }),
    sample: makeSample({ weather: 'clear', shelter: 0, wind: { x: 0, z: 0 } }),
    tier: 'HIGH',
    sunDirection: DAY_SUN,
  });
  assert.equal(atmo.routeCAtmosphere.weatherMode, 'rain');
  assert.deepEqual(atmo.applySurfaceFrame(drySf), { ok: true, applied: true });
  assert.equal(atmo.routeCAtmosphere.weatherMode, 'none');
  near(openWater.uniforms.uWaveAmplitudeScale.value, 0.9, 1e-6, 'waveScale restored');
  assert.equal(openWater.uniforms.uRainRipple.value, 0);
});

test('sky rejects sheltered frames and all applySurfaceFrame targets reject invalid input without mutating state', (t) => {
  const sr = makeSceneRenderer();
  const waterFactory = new WaterShaderFactory();
  const effectsPolicy = new EffectsShaderPolicy();
  const atmo = new AtmosphereAndWeather3D(sr, {
    waterShaderFactory: waterFactory,
    effectsShaderPolicy: effectsPolicy,
    initialWeather: 'clear',
  });
  const standaloneSky = new CelestialSkyAndAuroraDome3D();
  const poolMat = fixtureWaterMaterial({ role: 'pool', tier: 'HIGH' });
  const openMat = waterFactory.getWaterMaterial('HIGH');
  const rainbowMat = effectsPolicy.getRainbowMaterial('HIGH');

  t.after(() => {
    poolMat.dispose();
    standaloneSky.dispose();
    atmo.dispose();
    waterFactory.dispose();
    effectsPolicy.dispose();
  });

  const frame = makeFrame({ tick: 3, simMs: 3500, hour: 14 });
  const stormSf = surfaceFrame({
    frame,
    sample: makeSample({ weather: 'thunderstorm', shelter: 0, wind: { x: 10, z: 4 } }),
    tier: 'HIGH',
    sunDirection: DAY_SUN,
  });
  const indoorSf = surfaceFrame({
    frame: makeFrame({ tick: 4, simMs: 3600, hour: 14 }),
    sample: makeSample({ weather: 'thunderstorm', shelter: 0.75, wind: { x: 10, z: 4 } }),
    tier: 'HIGH',
    sunDirection: DAY_SUN,
  });

  assert.deepEqual(atmo.applySurfaceFrame(stormSf), { ok: true, applied: true });
  assert.deepEqual(standaloneSky.applySurfaceFrame(stormSf), { ok: true, applied: true });
  assert.deepEqual(poolMat.applySurfaceFrame(stormSf), { ok: true, applied: true });

  const cloudBefore = atmo.skyAuroraDome.uniforms.uCloudCover.value;
  const fogBefore = sr.scene.fog.density;
  const standaloneCloudBefore = standaloneSky.uniforms.uCloudCover.value;
  const openRippleBefore = openMat.uniforms.uRainRipple.value;
  const poolRainBefore = poolMat.uniforms.uRain01.value;
  const rainbowTimeBefore = rainbowMat.uniforms.uTime.value;

  // Sheltered frames are rejected by global sky/atmosphere (never clear the outdoor storm)
  assert.deepEqual(atmo.applySurfaceFrame(indoorSf), { ok: false, reason: 'sheltered_sky_frame' });
  assert.deepEqual(standaloneSky.applySurfaceFrame(indoorSf), { ok: false, reason: 'sheltered_sky_frame' });
  assert.equal(atmo.skyAuroraDome.uniforms.uCloudCover.value, cloudBefore);
  assert.equal(sr.scene.fog.density, fogBefore);
  assert.equal(standaloneSky.uniforms.uCloudCover.value, standaloneCloudBefore);

  // Local water surfaces accept partial shelter without double-damping (sampleEnvironment already damped rain01)
  assert.deepEqual(poolMat.applySurfaceFrame(indoorSf), { ok: true, applied: true });
  near(poolMat.uniforms.uRain01.value, 0.25, 1e-6, 'pool no double damping');
  assert.deepEqual(waterFactory.applySurfaceFrame(indoorSf), { ok: true, applied: true });
  near(openMat.uniforms.uRainRipple.value, 0.25, 1e-6, 'open water no double damping');
  assert.deepEqual(poolMat.applySurfaceFrame(stormSf), { ok: true, applied: true });
  assert.deepEqual(waterFactory.applySurfaceFrame(stormSf), { ok: true, applied: true });

  const dangerous = JSON.parse('{"__proto__":{},"tick":1}');
  const badValues = [
    null,
    undefined,
    {},
    dangerous,
    { ...stormSf, tier: 'low' },
    { ...stormSf, sunDirection: { x: 0, y: 0, z: 0 } },
    { ...stormSf, rain01: Number.NaN },
  ];

  for (const bad of badValues) {
    for (const target of [atmo, standaloneSky, waterFactory, effectsPolicy, poolMat]) {
      const res = target.applySurfaceFrame(bad);
      assert.equal(res.ok, false);
      assert.ok(Object.isFrozen(res));
      assert.equal(typeof res.reason, 'string');
    }
  }

  assert.equal(atmo.skyAuroraDome.uniforms.uCloudCover.value, cloudBefore);
  assert.equal(sr.scene.fog.density, fogBefore);
  assert.equal(openMat.uniforms.uRainRipple.value, openRippleBefore);
  assert.equal(poolMat.uniforms.uRain01.value, poolRainBefore);
  assert.equal(rainbowMat.uniforms.uTime.value, rainbowTimeBefore);
});

test('no second weather clock: repeat dedup, pause freeze, update() integration, rewind, and gameplay isolation', (t) => {
  const clock = new WorldClock({ epochDay: 4, totalGameSeconds: 15 * 3600 });
  const sr = makeSceneRenderer();
  const waterFactory = new WaterShaderFactory();
  const effectsPolicy = new EffectsShaderPolicy();
  const atmo = new AtmosphereAndWeather3D(sr, {
    worldClock: clock.asReadonly(),
    waterShaderFactory: waterFactory,
    effectsShaderPolicy: effectsPolicy,
    initialWeather: 'clear',
  });
  waterFactory.getWaterMaterial('MEDIUM');
  effectsPolicy.getRainbowMaterial('MEDIUM');

  t.after(() => {
    atmo.dispose();
    waterFactory.dispose();
    effectsPolicy.dispose();
  });

  const clockSnapBefore = clock.getState();
  const calElapsedBefore = atmo._internalCalendar._elapsedSec;
  const calDaysBefore = atmo._internalCalendar.totalDaysElapsed;
  const gameplayBefore = atmo.getActiveGameplayModifiers();

  const sf1 = surfaceFrame({
    frame: readFrame({ worldId: WORLD_ID, authority: 'solo', clock, tick: 10, simMs: 5000, round: 0, paused: false }),
    sample: makeSample({ weather: 'rain', shelter: 0, wind: { x: 6, z: 0 } }),
    tier: 'MEDIUM',
    sunDirection: DAY_SUN,
  });

  const missesBefore = waterFactory.getCacheStats().misses + effectsPolicy.getCacheStats().misses;
  assert.deepEqual(atmo.applySurfaceFrame(sf1), { ok: true, applied: true });
  const curtainElapsed1 = atmo.volumetricCurtain._elapsedSec;

  // Same reference and structural clone return applied: false with zero allocation or clock advance
  assert.deepEqual(atmo.applySurfaceFrame(sf1), { ok: true, applied: false });
  const cloned = { ...sf1, sunDirection: { ...sf1.sunDirection }, wind: { ...sf1.wind } };
  assert.deepEqual(atmo.applySurfaceFrame(cloned), { ok: true, applied: false });
  assert.equal(waterFactory.getCacheStats().misses + effectsPolicy.getCacheStats().misses, missesBefore);
  assert.equal(atmo.volumetricCurtain._elapsedSec, curtainElapsed1);
  near(atmo.skyAuroraDome.uniforms.uTime.value, 5.0);
  near(GLOBAL_SEASON_SHADER_UNIFORMS.uTime.value, 5.0);
  near(GLOBAL_WATER_SHADER_UNIFORMS.uTime.value, 5.0);

  // Subsequent update() calls on the same SurfaceFrame update focus without advancing time or calendar
  for (let i = 0; i < 4; i += 1) {
    atmo.update(0.016, new THREE.Vector3(10 + i, 4, -8));
  }
  near(atmo._elapsedSec, 5.0);
  near(atmo.getRouteCFogUniforms().uTime.value, 5.0);
  near(atmo.skyAuroraDome.uniforms.uTime.value, 5.0);
  assert.equal(atmo.volumetricCurtain._elapsedSec, curtainElapsed1);
  assert.equal(atmo._internalCalendar._elapsedSec, calElapsedBefore);
  assert.equal(atmo._internalCalendar.totalDaysElapsed, calDaysBefore);

  // Paused tick (same simMs) keeps shader time and curtain clock frozen
  const sfPaused = surfaceFrame({
    frame: readFrame({ worldId: WORLD_ID, authority: 'solo', clock, tick: 11, simMs: 5000, round: 0, paused: true }),
    sample: makeSample({ weather: 'rain', shelter: 0, wind: { x: 6, z: 0 } }),
    tier: 'MEDIUM',
    sunDirection: DAY_SUN,
  });
  assert.deepEqual(atmo.applySurfaceFrame(sfPaused), { ok: true, applied: true });
  near(atmo.skyAuroraDome.uniforms.uTime.value, 5.0);
  assert.equal(atmo.volumetricCurtain._elapsedSec, curtainElapsed1);

  // Advancing simMs steps presentation time cleanly
  const sf2 = surfaceFrame({
    frame: readFrame({ worldId: WORLD_ID, authority: 'solo', clock, tick: 12, simMs: 5050, round: 0, paused: false }),
    sample: makeSample({ weather: 'rain', shelter: 0, wind: { x: 6, z: 0 } }),
    tier: 'MEDIUM',
    sunDirection: DAY_SUN,
  });
  assert.deepEqual(atmo.applySurfaceFrame(sf2), { ok: true, applied: true });
  near(atmo.skyAuroraDome.uniforms.uTime.value, 5.05);
  assert.ok(atmo.volumetricCurtain._elapsedSec > curtainElapsed1);
  const curtainElapsed2 = atmo.volumetricCurtain._elapsedSec;

  // Rewind restores uTime without spuriously stepping volumetric curtain forward
  const sfRewind = surfaceFrame({
    frame: readFrame({ worldId: WORLD_ID, authority: 'solo', clock, tick: 13, simMs: 2250, round: 0, paused: false }),
    sample: makeSample({ weather: 'rain', shelter: 0, wind: { x: 6, z: 0 } }),
    tier: 'MEDIUM',
    sunDirection: DAY_SUN,
  });
  assert.deepEqual(atmo.applySurfaceFrame(sfRewind), { ok: true, applied: true });
  near(atmo.skyAuroraDome.uniforms.uTime.value, 2.25);
  assert.equal(atmo.volumetricCurtain._elapsedSec, curtainElapsed2);

  // Bound WorldClock and gameplay modifiers are never mutated by presentation frames
  assert.deepEqual(clock.getState(), clockSnapBefore);
  assert.equal(atmo._internalCalendar._elapsedSec, calElapsedBefore);
  assert.equal(atmo._internalCalendar.totalDaysElapsed, calDaysBefore);
  assert.deepEqual(atmo.getActiveGameplayModifiers(), gameplayBefore);
});

test('day/night boundary transitions smoothly across horizon without NaN and gates solar disc, shafts, aurora, and rainbow', (t) => {
  const sr = makeSceneRenderer();
  const effectsPolicy = new EffectsShaderPolicy();
  const waterFactory = new WaterShaderFactory();
  const atmo = new AtmosphereAndWeather3D(sr, {
    waterShaderFactory: waterFactory,
    effectsShaderPolicy: effectsPolicy,
    shaderQualityTier: 'HIGH',
    initialWeather: 'clear',
  });
  const rainbowMat = effectsPolicy.getRainbowMaterial('HIGH');
  const poolMat = fixtureWaterMaterial({ role: 'pool', tier: 'HIGH' });

  t.after(() => {
    poolMat.dispose();
    atmo.dispose();
    waterFactory.dispose();
    effectsPolicy.dispose();
  });

  const elevations = [0.8, 0.35, 0.02, 0.0, -0.02, -0.35, -0.6];
  const samples = [];
  for (let i = 0; i < elevations.length; i += 1) {
    const sunDir = unitSunFromElevationY(elevations[i], 0.0, 1.0);
    const sf = surfaceFrame({
      frame: makeFrame({ tick: i + 1, simMs: 1000 + i * 20, hour: 12 }),
      sample: makeSample({ weather: 'clear', shelter: 0, wind: { x: 1, z: 0 } }),
      tier: 'HIGH',
      sunDirection: sunDir,
    });
    assert.deepEqual(atmo.applySurfaceFrame(sf), { ok: true, applied: true });
    assert.deepEqual(poolMat.applySurfaceFrame(sf), { ok: true, applied: true });
    const st = atmo.getState();
    assert.ok(Number.isFinite(st.daylightFactor));
    assert.ok(Number.isFinite(st.sunIntensity));
    assert.ok(Number.isFinite(st.fogDensity));
    assert.ok(Number.isFinite(st.auroraIntensity));
    samples.push({
      y: elevations[i],
      daylight: st.daylightFactor,
      sunIntensity: sr.sunLight.intensity,
      isNight: st.isNight,
      stars: atmo.skyAuroraDome.uniforms.uStarStrength.value,
      aurora: atmo.skyAuroraDome.uniforms.uAuroraStrength.value,
      solarVisible: atmo.skyAuroraDome.solarDiscGroup.visible,
      shaftsVisible: atmo.routeCAtmosphere.sunShaftGroup.visible,
    });
  }

  for (let i = 1; i < samples.length; i += 1) {
    assert.ok(samples[i].daylight <= samples[i - 1].daylight, `daylight monotonic at ${samples[i].y}`);
    assert.ok(samples[i].sunIntensity < samples[i - 1].sunIntensity, `sunIntensity monotonic at ${samples[i].y}`);
  }
  // Small step across horizon (+0.02 -> -0.02) stays continuous with no jump
  const above = samples.find((s) => s.y === 0.02);
  const atH = samples.find((s) => s.y === 0.0);
  const below = samples.find((s) => s.y === -0.02);
  assert.ok(Math.abs(above.daylight - below.daylight) < 0.15);
  assert.ok(Math.abs(above.sunIntensity - below.sunIntensity) < 0.25);
  assert.equal(atH.isNight, false);
  assert.equal(below.isNight, true);

  const day = samples[0];
  const night = samples[samples.length - 1];
  assert.equal(day.solarVisible, true);
  assert.equal(day.shaftsVisible, true);
  assert.equal(day.stars, 0);
  assert.equal(day.aurora, 0);
  assert.equal(night.solarVisible, false);
  assert.equal(night.shaftsVisible, false);
  assert.ok(night.stars > 0.5);
  assert.ok(night.aurora > 0.2);

  // Rainbow policy via EffectsShaderPolicy: active in daytime sunshower window, suppressed at night & LOW
  const sunshowerDaySf = surfaceFrame({
    frame: makeFrame({ tick: 20, simMs: 4000, hour: 16 }),
    sample: makeSample({ weather: 'clear', shelter: 0, wind: { x: 1, z: 0 } }),
    tier: 'HIGH',
    sunDirection: LOW_SUN,
  });
  assert.deepEqual(
    effectsPolicy.applySurfaceFrame(sunshowerDaySf, {
      weatherId: 'summer_sunshower_rainbow_mist',
      cloudCover: 0.25,
      fogDensity: 0.0007,
    }),
    { ok: true, applied: true }
  );
  assert.equal(rainbowMat.visible, true);
  assert.ok(rainbowMat.uniforms.uOpacity.value > 0);
  assert.equal(effectsPolicy.evaluateAll().rainbow.renderSecondaryArc, true);

  const sunshowerNightSf = surfaceFrame({
    frame: makeFrame({ tick: 21, simMs: 4100, hour: 23 }),
    sample: makeSample({ weather: 'clear', shelter: 0, wind: { x: 1, z: 0 } }),
    tier: 'HIGH',
    sunDirection: NIGHT_SUN,
  });
  assert.deepEqual(
    effectsPolicy.applySurfaceFrame(sunshowerNightSf, {
      weatherId: 'summer_sunshower_rainbow_mist',
      cloudCover: 0.25,
    }),
    { ok: true, applied: true }
  );
  assert.equal(rainbowMat.visible, false);
  assert.equal(rainbowMat.uniforms.uOpacity.value, 0);
  assert.equal(effectsPolicy.evaluateAurora().enabled, true);

  // Exact horizon stays finite with solar disc hidden
  const horizonSf = surfaceFrame({
    frame: makeFrame({ tick: 22, simMs: 4200, hour: 6 }),
    sample: makeSample({ weather: 'clear', shelter: 0 }),
    tier: 'MEDIUM',
    sunDirection: HORIZON_SUN,
  });
  assert.deepEqual(atmo.applySurfaceFrame(horizonSf), { ok: true, applied: true });
  assert.equal(atmo.skyAuroraDome.solarDiscGroup.visible, false);
});

test('LOW tier, approved quality ceiling, software renderer, and extensionless devices downgrade strictly along ShaderQuality presets', (t) => {
  // 1. LOW tier degradation and monotonic ceiling (never upgrade a LOW material)
  const sr = makeSceneRenderer({ isSoftwareRenderer: false });
  const waterFactory = new WaterShaderFactory();
  const effectsPolicy = new EffectsShaderPolicy();
  const atmo = new AtmosphereAndWeather3D(sr, {
    waterShaderFactory: waterFactory,
    effectsShaderPolicy: effectsPolicy,
    shaderQualityTier: 'HIGH',
  });
  const wLow = waterFactory.getWaterMaterial('LOW');
  const wHigh = waterFactory.getWaterMaterial('HIGH');
  const poolHigh = fixtureWaterMaterial({ role: 'pool', tier: 'HIGH' });
  const rbHigh = effectsPolicy.getRainbowMaterial('HIGH');

  t.after(() => {
    poolHigh.dispose();
    atmo.dispose();
    waterFactory.dispose();
    effectsPolicy.dispose();
  });

  // LOW water GLSL compiles out rain ripple uniform and uses zero derivative intrinsics
  const lowVariant = waterFactory.inspectVariant('LOW');
  const highVariant = waterFactory.inspectVariant('HIGH');
  assert.equal(lowVariant.preprocessedFragment.includes('uRainRipple'), false);
  assert.equal(highVariant.preprocessedFragment.includes('uRainRipple'), true);
  assert.ok(lowVariant.metrics.estimatedFragmentAluScore < highVariant.metrics.estimatedFragmentAluScore);

  const highNightStorm = surfaceFrame({
    frame: makeFrame({ tick: 1, simMs: 1000, hour: 23 }),
    sample: makeSample({ weather: 'rain', shelter: 0, wind: { x: 1e308, z: 0 } }),
    tier: 'HIGH',
    sunDirection: NIGHT_SUN,
  });
  const lowNightStorm = surfaceFrame({
    frame: makeFrame({ tick: 2, simMs: 1050, hour: 23 }),
    sample: makeSample({ weather: 'rain', shelter: 0, wind: { x: 8, z: 0 } }),
    tier: 'LOW',
    sunDirection: NIGHT_SUN,
  });

  assert.deepEqual(atmo.applySurfaceFrame(highNightStorm), { ok: true, applied: true });
  // Huge finite wind stays finite everywhere
  assert.ok(Number.isFinite(wHigh.uniforms.uWaveAmplitudeScale.value));
  assert.ok(Number.isFinite(atmo.getRouteCFogUniforms().uWindVec.value.x));
  assert.equal(sr.bloomPass.enabled, true);
  assert.ok(sr.bloomPass.threshold >= 0.95);
  // LOW material is never upgraded even on a HIGH frame
  assert.equal(wLow.uniforms.uRainRipple.value, 0);
  assert.ok(wLow.uniforms.uMaxCombinedHdr.value <= 0.88);
  assert.ok(wHigh.uniforms.uRainRipple.value > 0.8);

  // Switching to LOW downgrades active outputs and cached HIGH water clamps
  assert.deepEqual(atmo.applySurfaceFrame(lowNightStorm), { ok: true, applied: true });
  assert.deepEqual(poolHigh.applySurfaceFrame(lowNightStorm), { ok: true, applied: true });
  assert.equal(atmo.routeCAtmosphere.tier, SHADER_QUALITY_TIERS.LOW);
  assert.equal(atmo.routeCAtmosphere.weatherFieldMesh.count, 160);
  assert.equal(atmo.routeCAtmosphere.sunShaftGroup.visible, false);
  assert.equal(atmo.skyAuroraDome.uniforms.uAuroraStrength.value, 0);
  assert.equal(atmo.skyAuroraDome.uniforms.uSunshowerRainbowStrength.value, 0);
  assert.equal(atmo.skyAuroraDome.uniforms.uCirrusStrength.value, 0);
  assert.equal(atmo.skyAuroraDome.uniforms.uCrepuscularStrength.value, 0);
  assert.equal(atmo.skyAuroraDome.uniforms.uMilkyWayStrength.value, 0);
  assert.equal(sr.bloomPass.enabled, false);
  assert.equal(wHigh.uniforms.uRainRipple.value, 0);
  assert.ok(wHigh.uniforms.uMaxCombinedHdr.value <= 0.88);
  assert.equal(poolHigh.uniforms.uRainRippleScale.value, 0);
  assert.equal(rbHigh.visible, false);

  // 2. Approved maxQualityTier ceiling blocks upward upgrade and records sorted frozen gap
  const capped = new AtmosphereAndWeather3D(null, { maxQualityTier: 'MEDIUM' });
  t.after(() => capped.dispose());
  const highDay = surfaceFrame({
    frame: makeFrame({ tick: 3, simMs: 1100, hour: 12 }),
    sample: makeSample({ weather: 'clear', shelter: 0 }),
    tier: 'HIGH',
    sunDirection: DAY_SUN,
  });
  assert.deepEqual(capped.applySurfaceFrame(highDay), { ok: true, applied: true });
  assert.equal(capped.activeQualityTier, 'MEDIUM');
  const gaps = capped.getCapabilityGaps();
  assert.ok(Object.isFrozen(gaps));
  const ids = gaps.map((g) => g.id);
  assert.deepEqual(ids, ids.slice().sort());
  assert.ok(ids.includes('quality_tier_clamped'));
  assert.ok(ids.includes('sky_cloud_wind_vector'));
  assert.ok(ids.includes('atmosphere_thermal_uniform'));

  // 3. Extensionless WebGL1 device (no OES_standard_derivatives) degrades to LOW with zero dFdx/dFdy/fwidth
  const srNoExt = makeSceneRenderer({ isWebGL2: false, hasDerivatives: false, isSoftwareRenderer: true });
  const atmoNoExt = new AtmosphereAndWeather3D(srNoExt);
  t.after(() => atmoNoExt.dispose());
  assert.deepEqual(atmoNoExt.applySurfaceFrame(highDay), { ok: true, applied: true });
  assert.equal(atmoNoExt.activeQualityTier, 'LOW');
  assert.equal(srNoExt.bloomPass.enabled, false);
  const noExtIds = atmoNoExt.getCapabilityGaps().map((g) => g.id);
  assert.ok(noExtIds.includes('no_standard_derivatives'));
  assert.ok(noExtIds.includes('quality_tier_clamped'));

  for (const role of ['pool', 'jet', 'pour', 'cascade']) {
    for (const tier of ['LOW', 'MEDIUM', 'HIGH']) {
      const m = fixtureWaterMaterial({
        role,
        tier,
        capabilities: { standardDerivatives: false },
      });
      assert.equal(m.userData.shaderQualityTier, 'LOW');
      assert.equal('WATER_CAPILLARY_NORMALS' in m.defines, false);
      assert.equal('FIXTURE_SPRAY' in m.defines, false);
      assert.equal(DERIVATIVE_RE.test(m.fragmentShader), false, `${role}/${tier} leaked derivatives`);
      assert.equal(m.userData.capabilityGaps[0].id, 'no_standard_derivatives');
      m.dispose();
    }
  }

  // Open water, rainbow, and sky dome shaders are derivative-free on all tiers
  for (const tier of ['LOW', 'MEDIUM', 'HIGH']) {
    for (const role of [WATER_MATERIAL_ROLES.RIVER_SURFACE, WATER_MATERIAL_ROLES.WATERFALL_CASCADE]) {
      const src = waterFactory.inspectVariant(tier, { materialRole: role });
      assert.equal(DERIVATIVE_RE.test(src.preprocessedFragment), false, `water ${tier}/${role}`);
    }
    const rbSrc = effectsPolicy.inspectRainbowVariant(tier);
    assert.equal(DERIVATIVE_RE.test(rbSrc.preprocessedFragment), false, `rainbow ${tier}`);
  }
  assert.equal(DERIVATIVE_RE.test(atmo.skyAuroraDome._material.fragmentShader), false);

  // 4. Software renderer keeps bloom disabled even on HIGH
  const srSoft = makeSceneRenderer({ isSoftwareRenderer: true });
  const atmoSoft = new AtmosphereAndWeather3D(srSoft);
  t.after(() => atmoSoft.dispose());
  assert.deepEqual(atmoSoft.applySurfaceFrame(highDay), { ok: true, applied: true });
  assert.equal(srSoft.bloomPass.enabled, false);
});

test('cache switching, shared uniform cell isolation, and idempotent disposal', (t) => {
  const guard = new ShaderCompileThrashGuard({ throwOnViolation: true });
  const sharedCache = new ShaderMaterialCache({ thrashGuard: guard });
  const sharedUniforms = {
    uTime: { value: 0 },
    uCausticsIntensity: { value: 0.9 },
    uCascadeMistOpacity: { value: 0.5 },
    uWaveAmplitudeScale: { value: 1.0 },
  };
  const waterFactory = new WaterShaderFactory({
    thrashGuard: guard,
    cache: sharedCache,
    sharedWaterUniforms: sharedUniforms,
  });
  const effectsPolicy = new EffectsShaderPolicy({ thrashGuard: guard, cache: sharedCache });

  const wHigh = waterFactory.getWaterMaterial('HIGH');
  const wLow = waterFactory.getWaterMaterial('LOW');
  const rbMed = effectsPolicy.getRainbowMaterial('MEDIUM');

  const sfHigh = surfaceFrame({
    frame: makeFrame({ tick: 1, simMs: 3000, hour: 12 }),
    sample: makeSample({ weather: 'clear', shelter: 0, wind: { x: 3, z: 0 } }),
    tier: 'HIGH',
    sunDirection: DAY_SUN,
  });
  const sfLow = surfaceFrame({
    frame: makeFrame({ tick: 2, simMs: 3050, hour: 12 }),
    sample: makeSample({ weather: 'clear', shelter: 0, wind: { x: 3, z: 0 } }),
    tier: 'LOW',
    sunDirection: DAY_SUN,
  });

  // Co-cached LOW material must not clobber shared caustics/mist or compound waveScale on HIGH frame
  guard.beginFrame(1);
  assert.deepEqual(waterFactory.applySurfaceFrame(sfHigh), { ok: true, applied: true });
  assert.deepEqual(effectsPolicy.applySurfaceFrame(sfHigh), { ok: true, applied: true });
  guard.endFrame();
  near(sharedUniforms.uCausticsIntensity.value, 0.9, 1e-6, 'shared caustics preserved');
  near(sharedUniforms.uCascadeMistOpacity.value, 0.5, 1e-6, 'shared mist preserved');
  near(sharedUniforms.uWaveAmplitudeScale.value, 1.0 * (1 + 0.5 * 0.35), 1e-6, 'waveScale not compounded');
  assert.equal(wLow.uniforms.uMaxCombinedHdr.value, 0.88);
  assert.equal(wHigh.uniforms.uMaxCombinedHdr.value, 1.05);

  // Dispose LOW tier between frames and allocate MEDIUM -> newly created material immediately syncs active frame
  guard.beginFrame(2);
  waterFactory.applySurfaceFrame(sfLow);
  guard.endFrame();
  assert.equal(sharedUniforms.uCausticsIntensity.value, 0);
  const lowDisposed = waterFactory.disposeTierCache('LOW');
  assert.equal(lowDisposed.disposedCount, 1);
  const wMed = waterFactory.getWaterMaterial('MEDIUM');
  near(wMed.uniforms.uTime.value, sfLow.seconds, 1e-6, 'new cached material synced');

  // Disposing AtmosphereAndWeather3D does not dispose borrowed factories
  const atmo = new AtmosphereAndWeather3D(null, {
    waterShaderFactory: waterFactory,
    effectsShaderPolicy: effectsPolicy,
  });
  const sky = atmo.skyAuroraDome;
  atmo.dispose();
  atmo.dispose();
  assert.deepEqual(atmo.applySurfaceFrame(sfHigh), { ok: false, reason: 'disposed' });
  assert.deepEqual(sky.applySurfaceFrame(sfHigh), { ok: false, reason: 'disposed' });
  assert.doesNotThrow(() => atmo.update(0.016));
  assert.equal(waterFactory.disposed, false);
  assert.equal(effectsPolicy.disposed, false);
  assert.equal(rbMed.isShaderMaterial, true);

  // Disposing a factory with a borrowed cache does not wipe the sibling factory's cache entries
  const sizeBeforeBorrowDispose = sharedCache.size;
  waterFactory.dispose();
  waterFactory.dispose();
  assert.deepEqual(waterFactory.applySurfaceFrame(sfHigh), { ok: false, reason: 'disposed' });
  assert.equal(sharedCache.size, sizeBeforeBorrowDispose);
  effectsPolicy.dispose();
  effectsPolicy.dispose();
  assert.deepEqual(effectsPolicy.applySurfaceFrame(sfHigh), { ok: false, reason: 'disposed' });
  sharedCache.disposeTierCache();
  assert.equal(sharedCache.size, 0);
  assert.equal(guard.getStats().protectedMaterialsCount, 0);

  // Owning-cache factory disposes its own cached materials cleanly
  const ownedWater = new WaterShaderFactory();
  ownedWater.getWaterMaterial('MEDIUM');
  ownedWater.getWaterMaterial('HIGH');
  assert.equal(ownedWater.cache.size, 2);
  ownedWater.dispose();
  assert.equal(ownedWater.cache.size, 0);
  assert.equal(ownedWater.thrashGuard.getStats().protectedMaterialsCount, 0);

  // FixtureWaterMaterial dispose rejects subsequent applySurfaceFrame
  const mat = fixtureWaterMaterial({ role: 'pool', tier: 'MEDIUM' });
  t.after(() => mat.dispose());
  mat.dispose();
  assert.deepEqual(mat.applySurfaceFrame(sfHigh), { ok: false, reason: 'disposed' });
});

test('legacy API compatibility: snow weather is preserved and legacy fixture validation throws cleanly', (t) => {
  const atmo = new AtmosphereAndWeather3D(null, { isSoftwareRenderer: true });
  t.after(() => atmo.dispose());

  // Legacy update works without ever calling applySurfaceFrame
  atmo.setTimeOfDay('misty_dawn', true);
  atmo.update(0.016);
  assert.ok(atmo._elapsedSec > 0);
  assert.equal(atmo.surfaceFrame, null);

  // Explicit snow weather is not overwritten when SurfaceFrame has rain01 = 0
  atmo.setWeather('snow', { immediate: true });
  const snowSf = surfaceFrame({
    frame: makeFrame({ tick: 1, simMs: 1000, hour: 10 }),
    sample: makeSample({ weather: 'snow', shelter: 0, wind: { x: 4, z: 2 } }),
    tier: 'MEDIUM',
    sunDirection: DAY_SUN,
  });
  assert.equal(snowSf.rain01, 0);
  assert.deepEqual(atmo.applySurfaceFrame(snowSf), { ok: true, applied: true });
  assert.equal(atmo.routeCAtmosphere.weatherMode, 'snow');

  // Invalid fixtureWaterMaterial inputs continue to throw matching error messages
  assert.throws(() => fixtureWaterMaterial({ role: 'pool', capabilities: [] }), /fixture/);
  assert.throws(() => fixtureWaterMaterial({ role: 'pool', uniforms: { uRain01: { value: 2 } } }), /fixture/);
  assert.throws(() => fixtureWaterMaterial({ role: 'pool', uniforms: { uFogDensity: { value: -0.1 } } }), /fixture/);
});

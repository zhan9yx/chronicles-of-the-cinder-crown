import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { surfaceFrame, projectAtmosphereInputs } from '../src/core/asset_runtime/SurfaceFrame.js';
import {
  SHADER_QUALITY_TIERS,
  ShaderCompileThrashError,
  ShaderCompileThrashGuard,
  analyzeShaderVariantMetrics,
} from '../src/engine/ShaderQuality.js';
import * as SeasonsModule from '../src/engine/SeasonsAndDynamicWeather3D.js';
import {
  VolumetricWeatherCurtainRenderer3D,
  ToroidalWeatherParticleSystem3D,
} from '../src/engine/SeasonsAndDynamicWeather3D.js';

const WORLD_ID = 'world_turn23_curtain_tier';
const DAY_SUN = Object.freeze({ x: 0, y: 0.8, z: 0.6 });
const DERIVATIVE_RE = /\b(?:dFdx|dFdy|fwidth)\s*\(/;
const DIRECTIVE_LEAK_RE = /^\s*#.*\b(?:CURTAIN_|SHADER_QUALITY_)/m;
const TRANSCENDENTAL_RE = /\b(?:atan|sin|cos|pow|exp|smoothstep)\s*\(/g;

const ALL_CAPS_TRUE = Object.freeze({
  standardDerivatives: true,
  contextLost: false,
  atmosphere_thermal_uniform: true,
  sky_cloud_wind_vector: true,
  sky_dome_secondary_rainbow_toggle: true,
  volumetric_curtain_shader_tier: true,
});

const ENABLED_OPTS = Object.freeze({
  features: Object.freeze({ volumetric_curtain_shader_tier: true }),
  capabilities: ALL_CAPS_TRUE,
  configGeneration: 1,
});

const BASELINE_EXPORTS = Object.freeze([
  'DYNAMIC_WEATHER_STATES',
  'GLOBAL_SEASON_SHADER_UNIFORMS',
  'HOSTILE_ATMOSPHERE_PROFILE_IDS',
  'LEGACY_WEATHER_ALIASES',
  'NEAR_CAMERA_PARTICLE_CLEARANCE_M',
  'PEACEFUL_BIOME_ATMOSPHERE_PROFILE_IDS',
  'POST_RAIN_SUNBREAK_DEFAULT_SEC',
  'PRIMARY_RAINBOW_ARCH_RADIUS_M',
  'PRIMARY_RAINBOW_HALF_WIDTH_M',
  'PRIMARY_RAINBOW_OPTICAL_CONE_DEG',
  'RAINBOW_CONTINUOUS_ARC_SEGMENTS',
  'RAINBOW_SPECTRAL_BAND_COUNT',
  'RAINBOW_VALLEY_MIST_FOOT_LOW_M',
  'RAINBOW_VALLEY_MIST_FOOT_SPAN_M',
  'REGIONAL_ATMOSPHERE_ALIASES',
  'REGIONAL_ATMOSPHERE_PROFILES',
  'SECONDARY_RAINBOW_ARCH_RADIUS_M',
  'SECONDARY_RAINBOW_HALF_WIDTH_M',
  'SECONDARY_RAINBOW_OPACITY_SCALE',
  'SECONDARY_RAINBOW_OPTICAL_CONE_DEG',
  'SEASONAL_LIGHTING_PROFILES',
  'SEASON_DEFINITIONS',
  'SEASON_IDS',
  'SEASON_INDEX_MAP',
  'SEASON_ORDER',
  'SUBTERRANEAN_STRATUM_PARTICLE_PROFILES_V18',
  'SeasonAndWeatherCalendar',
  'SeasonsAndDynamicWeather3D',
  'TELEPORT_CURTAIN_PRIME_DISTANCE_M',
  'TEN_COUPLED_DYNAMIC_WEATHERS',
  'ToroidalWeatherParticleSystem3D',
  'V18_BIDIRECTIONAL_WEATHER_ALIASES',
  'V18_WEATHER_ID_ALIASES',
  'V18_WEATHER_PROFILES',
  'V18_WEATHER_PROFILE_IDS',
  'V19_MARITIME_SHIP_CABIN_SHELTER_PROFILES',
  'V19_SPECIALIZED_BUILDING_SHELTER_BLUEPRINTS_12',
  'VolumetricWeatherCurtainRenderer3D',
  'WEATHER_DEFINITIONS',
  'WEATHER_DISPEL_ARTIFACTS',
  'ContinuousDoubleRainbowArc3D',
  'buildContinuousDoubleRainbowArchGeometry',
  'clearRoofShelterVolumes',
  'computeOpticalAntiSolarRainbowState',
  'computeSeasonalWeatherLightingModulation',
  'createDoubleRainbowShaderMaterial',
  'createRegionalAtmosphereBlenderState',
  'createSeasonalProfileAccumulator',
  'default',
  'evaluateRainbowValleyMistFootFeather',
  'findNearestPrecipitationShelterForNpc',
  'findNearestRoofShelterVolume',
  'getGlobalSeasonShaderSnapshot',
  'getRoofShelterRegistrySnapshot',
  'getV18WeatherDisplayNameZh',
  'isPositionShelteredFromPrecipitation',
  'normalizeDynamicWeatherId',
  'normalizeRegionalAtmosphereProfileId',
  'normalizeSeasonId',
  'normalizeSubterraneanStratumFloor',
  'normalizeV18WeatherId',
  'registerRoofShelterVolumes',
  'registerV19SpecializedAndMaritimeShelters',
  'resolveV18WeatherProfileId',
  'sampleBlendedSeasonalProfile',
  'syncGlobalSeasonShaderUniforms',
  'unregisterRoofShelterVolumes',
  'updateMaritimeShipCabinShelterPose',
  'verifyDoubleRainbowGeometryContinuity',
].slice().sort());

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
  tick = 1,
  simMs = 1000,
  hour = 14,
  paused = false,
  tier = 'HIGH',
  weather = 'rain',
  shelter = 0,
  wind = { x: 6, z: -8 },
} = {}) {
  const clock = new WorldClock({ totalGameSeconds: Math.floor(hour * 3600) });
  const frame = readFrame({ worldId: WORLD_ID, authority: 'solo', clock, tick, simMs, round: 0, paused });
  assert.notEqual(frame.ok, false);
  const sample = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.5,
    hour,
    weather,
    shelter,
    wind,
    heatSources: [],
  });
  assert.notEqual(sample.ok, false);
  const sf = surfaceFrame({ frame, sample, tier, sunDirection: DAY_SUN });
  assert.notEqual(sf.ok, false);
  return sf;
}

function projectCurtain(frameOverrides = {}, options = ENABLED_OPTS) {
  const sf = makeSurfaceFrame(frameOverrides);
  const proj = projectAtmosphereInputs(sf, options);
  assert.equal(proj.ok, true, `unexpected projection failure: ${proj.reason}`);
  return proj.curtain;
}

function compileMaterialShader(material) {
  const shader = {
    uniforms: THREE.UniformsUtils.clone(THREE.ShaderLib.basic.uniforms),
    vertexShader: THREE.ShaderLib.basic.vertexShader,
    fragmentShader: THREE.ShaderLib.basic.fragmentShader,
  };
  material.onBeforeCompile(shader, null);
  return shader;
}

function extractCustomFragmentInject(fragmentShader) {
  const start = fragmentShader.indexOf('#include <color_fragment>');
  assert.ok(start >= 0, 'expected #include <color_fragment>');
  const nextInclude = fragmentShader.indexOf('#include <', start + '#include <color_fragment>'.length);
  return nextInclude >= 0 ? fragmentShader.slice(start, nextInclude) : fragmentShader.slice(start);
}

function assertBalancedDelimiters(source, label) {
  let braces = 0;
  let parens = 0;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '{') braces += 1;
    else if (ch === '}') braces -= 1;
    else if (ch === '(') parens += 1;
    else if (ch === ')') parens -= 1;
    assert.ok(braces >= 0, `${label}: unmatched }`);
    assert.ok(parens >= 0, `${label}: unmatched )`);
  }
  assert.equal(braces, 0, `${label}: unbalanced braces (${braces})`);
  assert.equal(parens, 0, `${label}: unbalanced parens (${parens})`);
}

function spyDispose(material) {
  let calls = 0;
  const orig = material.dispose.bind(material);
  material.dispose = (...args) => {
    calls += 1;
    return orig(...args);
  };
  return () => calls;
}

function cloneCurtainPlain(curtain, overrides = {}) {
  return {
    permitted: curtain.permitted,
    tick: curtain.tick,
    seconds: curtain.seconds,
    tier: curtain.tier,
    requestedTier: curtain.requestedTier,
    tierLevel: curtain.tierLevel,
    tierClamped: curtain.tierClamped,
    rain01: curtain.rain01,
    shelter01: curtain.shelter01,
    sheltered: curtain.sheltered,
    wind: {
      space: curtain.wind.space,
      x: curtain.wind.x,
      z: curtain.wind.z,
      speedMps: curtain.wind.speedMps,
      direction: { x: curtain.wind.direction.x, z: curtain.wind.direction.z },
      calm: curtain.wind.calm,
      clamped: curtain.wind.clamped,
    },
    reason: curtain.reason,
    ...overrides,
  };
}

test('zero new module-level named exports are added to SeasonsAndDynamicWeather3D', () => {
  assert.deepEqual(Object.keys(SeasonsModule).sort(), BASELINE_EXPORTS);
  assert.equal(typeof VolumetricWeatherCurtainRenderer3D.prototype.applyCurtainInputs, 'function');
  assert.equal(typeof VolumetricWeatherCurtainRenderer3D.prototype.getCurtainShaderState, 'function');
  assert.equal(typeof VolumetricWeatherCurtainRenderer3D.prototype.disposeTierCache, 'function');
  assert.equal(
    ToroidalWeatherParticleSystem3D.prototype.applyCurtainInputs,
    VolumetricWeatherCurtainRenderer3D.prototype.applyCurtainInputs
  );
});

test('default and disabled paths keep legacy material, zero variant allocation, zero clock, and zero RNG', (t) => {
  const curtain = new VolumetricWeatherCurtainRenderer3D();
  t.after(() => curtain.dispose());

  const origMat = curtain.precipitationMesh.material;
  assert.equal(curtain._material, origMat);
  assert.equal(curtain.weatherMesh, curtain.precipitationMesh);
  assert.equal(origMat.customProgramCacheKey(), 'cinder-crown-v18-volumetric-weather-curtain');

  const initialState = curtain.getCurtainShaderState();
  assertDeepFrozen(initialState);
  assert.equal(initialState.supported, true);
  assert.equal(initialState.enabled, false);
  assert.equal(initialState.active, false);
  assert.equal(initialState.mode, 'legacy');
  assert.equal(initialState.effectiveTier, null);
  assert.equal(initialState.cachedVariantCount, 0);
  assert.equal(initialState.createdVariantCount, 0);
  assert.equal(initialState.disposedVariantCount, 0);
  assert.equal(initialState.maxCachedVariants, 3);
  assert.deepEqual(initialState.capabilityGaps, [
    {
      id: 'volumetric_curtain_shader_tier',
      target: 'VolumetricWeatherCurtainRenderer3D',
      reason: 'disabled_by_option',
    },
  ]);

  const legacyShader = compileMaterialShader(origMat);
  assert.equal(legacyShader.uniforms.uCurtainRain01, undefined);
  assert.equal(legacyShader.uniforms.uParticleSunDir, curtain._particleUniforms.uParticleSunDir);
  assert.ok(legacyShader.fragmentShader.includes('pForwardMie'));
  assert.ok(legacyShader.fragmentShader.includes('cleftNotch'));
  assert.ok(!legacyShader.fragmentShader.includes('uCurtainRain01'));

  const disabledInput = projectAtmosphereInputs(
    makeSurfaceFrame({ tick: 2, simMs: 2000, tier: 'HIGH' })
  ).curtain;
  assert.equal(disabledInput.permitted, false);
  assert.equal(disabledInput.reason, 'disabled_by_option');

  const highInput = projectCurtain({ tick: 3, simMs: 3000, tier: 'HIGH' });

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

  let receipt;
  let highReceipt;
  let disabledRandomCalls = 0;
  let steadyRandomCalls = 0;
  const highInputNext = projectCurtain({ tick: 4, simMs: 4000, tier: 'HIGH' });
  try {
    receipt = curtain.applyCurtainInputs(disabledInput);
    assert.equal(curtain.precipitationMesh.material, origMat);
    disabledRandomCalls = randomCalls;

    // Creating a new THREE.MeshBasicMaterial uses Math.random only for Three.js UUID, never clocks.
    highReceipt = curtain.applyCurtainInputs(highInput);

    randomCalls = 0;
    const steadyReceipt = curtain.applyCurtainInputs(highInputNext);
    assert.equal(steadyReceipt.ok, true);
    assert.equal(steadyReceipt.cacheHit, true);
    steadyRandomCalls = randomCalls;
  } finally {
    Math.random = origRandom;
    Date.now = origDateNow;
    performance.now = origPerfNow;
  }

  assert.equal(disabledRandomCalls, 0);
  assert.equal(steadyRandomCalls, 0);
  assert.equal(dateCalls, 0);
  assert.equal(perfCalls, 0);

  assertDeepFrozen(receipt);
  assert.equal(receipt.ok, true);
  assert.equal(receipt.enabled, false);
  assert.equal(receipt.applied, false);
  assert.equal(receipt.active, false);
  assert.equal(receipt.reverted, false);
  assert.equal(receipt.changed, false);
  assert.equal(receipt.mode, 'legacy');
  assert.equal(receipt.effectiveTier, null);
  assert.equal(receipt.reason, 'disabled_by_option');
  assert.equal(receipt.cachedVariantCount, 0);
  assert.equal(receipt.materialCreated, false);
  assert.deepEqual(receipt.capabilityGaps, [
    {
      id: 'volumetric_curtain_shader_tier',
      target: 'VolumetricWeatherCurtainRenderer3D',
      reason: 'disabled_by_option',
    },
  ]);

  assert.equal(highReceipt.ok, true);
  assert.equal(highReceipt.effectiveTier, 'HIGH');
  assert.notEqual(curtain.precipitationMesh.material, origMat);
});

test('exemplar: same rainstorm downgrades real GLSL shading work across HIGH/MEDIUM/LOW while keeping instance budget untouched and separate', (t) => {
  const curtain = new VolumetricWeatherCurtainRenderer3D();
  t.after(() => curtain.dispose());

  curtain.update(0.016, new THREE.Vector3(0, 6, 0), {
    mode: 'monsoon_downpour_storm',
    weatherIntensity: 0.85,
    season: 'summer',
    daylightFactor: 0.62,
  });

  const stormActive = curtain.activeInstanceCount;
  const stormMeshCount = curtain.precipitationMesh.count;
  const stormMax = curtain.maxInstances;
  const stormSplash = curtain.groundSplashMesh.count;
  const stormTotal = curtain.totalActiveInstances;
  const stormElapsed = curtain._elapsedSec;
  const stormOpacity = curtain._material.opacity;
  const stormMesh = curtain.precipitationMesh;
  const stormGeo = curtain.precipitationMesh.geometry;
  const splashGeo = curtain.groundSplashMesh.geometry;
  const godRayGeo = curtain.godRayConesMesh.geometry;
  const rainbowGeo = curtain.rainbowArchMesh.geometry;
  const lightningGeo = curtain.lightningPillarMesh.geometry;
  assert.ok(stormActive > 0, 'expected active rainstorm instances');
  assert.equal(stormOpacity, 0.93);

  const legacyKey = curtain.precipitationMesh.material.customProgramCacheKey();
  const captured = {};
  for (const [idx, tier] of ['HIGH', 'MEDIUM', 'LOW'].entries()) {
    const inputs = projectCurtain({ tick: 10 + idx, simMs: 10000 + idx * 16, tier, weather: 'rain' });
    const receipt = curtain.applyCurtainInputs(inputs);
    assertDeepFrozen(receipt);
    assert.equal(receipt.ok, true);
    assert.equal(receipt.id, 'volumetric_curtain_shader_tier');
    assert.equal(receipt.enabled, true);
    assert.equal(receipt.applied, true);
    assert.equal(receipt.active, true);
    assert.equal(receipt.switchedTier, true);
    assert.equal(receipt.mode, 'tiered');
    assert.equal(receipt.effectiveTier, tier);
    assert.equal(receipt.recompiled, false);
    assert.equal(receipt.materialCreated, true);
    assert.equal(receipt.programCompileExpected, true);
    assert.deepEqual(receipt.capabilityGaps, []);
    assert.equal(receipt.shaderWorkload.measurementKind, 'static_glsl_estimate');

    // Instance budget and weather meshes/geometries/clock are untouched
    assert.equal(curtain.activeInstanceCount, stormActive);
    assert.equal(curtain.precipitationMesh.count, stormMeshCount);
    assert.equal(curtain.maxInstances, stormMax);
    assert.equal(curtain.groundSplashMesh.count, stormSplash);
    assert.equal(curtain.totalActiveInstances, stormTotal);
    assert.equal(curtain._elapsedSec, stormElapsed);
    assert.equal(curtain.precipitationMesh, stormMesh);
    assert.equal(curtain.weatherMesh, stormMesh);
    assert.equal(curtain.precipitationMesh.geometry, stormGeo);
    assert.equal(curtain.groundSplashMesh.geometry, splashGeo);
    assert.equal(curtain.godRayConesMesh.geometry, godRayGeo);
    assert.equal(curtain.rainbowArchMesh.geometry, rainbowGeo);
    assert.equal(curtain.lightningPillarMesh.geometry, lightningGeo);
    assert.deepEqual(receipt.instanceBudget, {
      maxInstances: stormMax,
      activeInstances: stormActive,
      meshCount: stormMeshCount,
      modeBudget: curtain._resolveBudgetForMode('monsoon_downpour_storm'),
      totalActiveInstances: stormTotal,
      modified: false,
    });

    const mat = curtain.precipitationMesh.material;
    assert.equal(curtain._material, mat);
    assert.equal(mat.opacity, stormOpacity);
    assert.equal(Object.isFrozen(mat.defines), true);
    assert.equal(mat.defines[`SHADER_QUALITY_TIER_${tier}`], 1);

    const shader = compileMaterialShader(mat);
    assert.equal(mat.userData.compileCount, 1);
    assert.ok(!DIRECTIVE_LEAK_RE.test(shader.vertexShader), `${tier} vertex leaked tier directive`);
    assert.ok(!DIRECTIVE_LEAK_RE.test(shader.fragmentShader), `${tier} fragment leaked tier directive`);
    assert.ok(shader.vertexShader.includes('#ifdef USE_INSTANCING'), `${tier} vertex must keep USE_INSTANCING`);
    assert.ok(!DERIVATIVE_RE.test(shader.fragmentShader), `${tier} fragment must not emit derivatives`);
    assertBalancedDelimiters(shader.vertexShader, `${tier} vertex`);
    assertBalancedDelimiters(shader.fragmentShader, `${tier} fragment`);

    // Every declared custom uniform is bound AND genuinely referenced in the fragment body
    const injectedFrag = extractCustomFragmentInject(shader.fragmentShader);
    for (const uName of receipt.shaderWorkload.uniforms) {
      assert.ok(
        new RegExp(`\\buniform\\s+(?:float|vec[234])\\s+${uName}\\s*;`).test(shader.fragmentShader),
        `${tier} missing uniform declaration for ${uName}`
      );
      assert.ok(Object.prototype.hasOwnProperty.call(shader.uniforms, uName), `${tier} unbound uniform ${uName}`);
      assert.ok(new RegExp(`\\b${uName}\\b`).test(injectedFrag), `${tier} unused uniform ${uName} in fragment body`);
    }
    assert.equal(shader.uniforms.uCurtainRain01.value, inputs.rain01);
    assert.equal(shader.uniforms.uParticleLightning, curtain._particleUniforms.uParticleLightning);

    captured[tier] = {
      receipt,
      mat,
      cacheKey: mat.customProgramCacheKey(),
      shader,
      injectedFrag,
      metrics: analyzeShaderVariantMetrics(shader.vertexShader, injectedFrag, mat.defines),
    };
  }

  // Distinct cache keys per variant and distinct from legacy
  const keys = new Set([legacyKey, captured.LOW.cacheKey, captured.MEDIUM.cacheKey, captured.HIGH.cacheKey]);
  assert.equal(keys.size, 4);

  // Disabled defines are strictly omitted (never set to 0)
  for (const macro of [
    'CURTAIN_DIRECTIONAL_LIGHTING',
    'CURTAIN_AERIAL_VEIL',
    'CURTAIN_FORWARD_MIE',
    'CURTAIN_HIGH_DETAIL_SILHOUETTE',
    'CURTAIN_SECONDARY_SWIRL',
  ]) {
    assert.equal(Object.prototype.hasOwnProperty.call(captured.LOW.mat.defines, macro), false);
    assert.equal(captured.HIGH.mat.defines[macro], 1);
  }
  assert.equal(captured.MEDIUM.mat.defines.CURTAIN_DIRECTIONAL_LIGHTING, 1);
  assert.equal(captured.MEDIUM.mat.defines.CURTAIN_AERIAL_VEIL, 1);
  assert.equal(Object.prototype.hasOwnProperty.call(captured.MEDIUM.mat.defines, 'CURTAIN_FORWARD_MIE'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(captured.MEDIUM.mat.defines, 'CURTAIN_HIGH_DETAIL_SILHOUETTE'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(captured.MEDIUM.mat.defines, 'CURTAIN_SECONDARY_SWIRL'), false);

  // Real GLSL branch pruning checks
  const lowFrag = captured.LOW.shader.fragmentShader;
  const medFrag = captured.MEDIUM.shader.fragmentShader;
  const highFrag = captured.HIGH.shader.fragmentShader;
  assert.ok(!captured.LOW.shader.vertexShader.includes('vParticleWorldPos'));
  assert.ok(!captured.LOW.shader.vertexShader.includes('vParticleWorldNormal'));
  assert.ok(!captured.MEDIUM.shader.vertexShader.includes('vParticleWorldPos'));
  assert.ok(captured.MEDIUM.shader.vertexShader.includes('vParticleWorldNormal'));
  assert.ok(captured.HIGH.shader.vertexShader.includes('vParticleWorldPos'));
  assert.ok(captured.HIGH.shader.vertexShader.includes('vParticleWorldNormal'));

  for (const sym of [
    'pForwardMie',
    'pNdotL',
    'pOuterAerialVeil',
    'cleftNotch',
    'midrib',
    'streakTap',
    'uParticleSunDir',
    'uParticleHorizonHazeColor',
  ]) {
    assert.ok(!lowFrag.includes(sym), `LOW fragment must prune ${sym}`);
  }
  assert.equal((captured.LOW.injectedFrag.match(TRANSCENDENTAL_RE) || []).length, 0);

  assert.ok(medFrag.includes('pNdotL'));
  assert.ok(medFrag.includes('pOuterAerialVeil'));
  assert.ok(!medFrag.includes('pForwardMie'));
  assert.ok(!medFrag.includes('cleftNotch'));
  assert.ok(!medFrag.includes('midrib'));
  assert.ok(!medFrag.includes('streakTap'));
  assert.ok(!medFrag.includes('float diamond'));
  assert.ok(!medFrag.includes('sin( vUnitPos.x'));

  for (const sym of [
    'pForwardMie',
    'pNdotL',
    'pOuterAerialVeil',
    'cleftNotch',
    'midrib',
    'streakTap',
    'float diamond',
    'sin( vUnitPos.x',
  ]) {
    assert.ok(highFrag.includes(sym), `HIGH fragment must include ${sym}`);
  }

  // Strictly monotonic static GLSL workload
  const wlLow = captured.LOW.receipt.shaderWorkload;
  const wlMed = captured.MEDIUM.receipt.shaderWorkload;
  const wlHigh = captured.HIGH.receipt.shaderWorkload;
  assert.equal(wlLow.sampleLayers, 1);
  assert.equal(wlMed.sampleLayers, 2);
  assert.equal(wlHigh.sampleLayers, 3);
  assert.equal(wlLow.fragmentMathOps, 0);
  assert.ok(wlLow.vertexCodeLines < wlMed.vertexCodeLines && wlMed.vertexCodeLines < wlHigh.vertexCodeLines);
  assert.ok(wlLow.fragmentCodeLines < wlMed.fragmentCodeLines && wlMed.fragmentCodeLines < wlHigh.fragmentCodeLines);
  assert.ok(wlLow.fragmentMathOps < wlMed.fragmentMathOps && wlMed.fragmentMathOps < wlHigh.fragmentMathOps);
  assert.ok(
    wlLow.estimatedFragmentAluScore < wlMed.estimatedFragmentAluScore &&
      wlMed.estimatedFragmentAluScore < wlHigh.estimatedFragmentAluScore
  );

  // Live uniform update without recompiling or reallocating
  const lowMat = curtain.precipitationMesh.material;
  const lowVersionBefore = lowMat.version;
  const liveInputs = cloneCurtainPlain(projectCurtain({ tick: 15, simMs: 10500, tier: 'LOW' }), { rain01: 0.42 });
  const liveRes = curtain.applyCurtainInputs(liveInputs);
  assert.equal(liveRes.ok, true);
  assert.equal(liveRes.applied, true);
  assert.equal(liveRes.changed, true);
  assert.equal(liveRes.switchedTier, false);
  assert.equal(liveRes.materialCreated, false);
  assert.equal(liveRes.recompiled, false);
  assert.equal(curtain.precipitationMesh.material, lowMat);
  assert.equal(lowMat.version, lowVersionBefore);
  assert.equal(captured.LOW.shader.uniforms.uCurtainRain01.value, 0.42);
});

test('zero per-frame recompiles, exact duplicate dedup, thrash guard protection, and bounded reuse', (t) => {
  const guard = new ShaderCompileThrashGuard({ throwOnViolation: true });
  const curtain = new VolumetricWeatherCurtainRenderer3D({ thrashGuard: guard });
  t.after(() => curtain.dispose());

  const first = projectCurtain({ tick: 1, simMs: 1000, tier: 'LOW' });
  const r1 = curtain.applyCurtainInputs(first);
  assert.equal(r1.ok, true);
  assert.equal(r1.applied, true);
  assert.equal(r1.materialCreated, true);
  const lowMat = curtain.precipitationMesh.material;

  // Same reference and structural clone deduplicate
  const rDupRef = curtain.applyCurtainInputs(first);
  assert.equal(rDupRef.ok, true);
  assert.equal(rDupRef.applied, false);
  assert.equal(rDupRef.active, true);
  assert.equal(rDupRef.changed, false);
  assert.equal(rDupRef.reason, 'unchanged');
  assert.equal(rDupRef.cacheHit, true);
  assert.equal(rDupRef.materialCreated, false);

  const rDupClone = curtain.applyCurtainInputs(cloneCurtainPlain(first));
  assert.equal(rDupClone.ok, true);
  assert.equal(rDupClone.applied, false);
  assert.equal(rDupClone.reason, 'unchanged');

  // 60 steady frames at LOW with varying rain01 inside thrashGuard frame window
  for (let i = 2; i <= 61; i += 1) {
    guard.beginFrame(i);
    const frameIn = cloneCurtainPlain(
      projectCurtain({ tick: i, simMs: i * 100, tier: 'LOW' }),
      { rain01: (i % 10) / 10 }
    );
    const res = curtain.applyCurtainInputs(frameIn);
    guard.endFrame();
    assert.equal(res.ok, true);
    assert.equal(res.applied, true);
    assert.equal(res.switchedTier, false);
    assert.equal(res.materialCreated, false);
    assert.equal(res.cacheHit, true);
    assert.equal(res.recompiled, false);
    assert.equal(curtain.precipitationMesh.material, lowMat);
    assert.equal(lowMat.version, 0);
  }
  assert.equal(guard.assertZeroPerFrameRecompiles(), true);
  assert.equal(curtain.getCurtainShaderState().createdVariantCount, 1);

  // Thrash guard blocks define mutation, deletion, reassignment, and needsUpdate = true
  guard.beginFrame(62);
  assert.throws(() => {
    lowMat.defines.SHADER_QUALITY_TIER_LOW = 0;
  }, ShaderCompileThrashError);
  assert.throws(() => {
    delete lowMat.defines.SHADER_QUALITY_TIER_LOW;
  }, ShaderCompileThrashError);
  assert.throws(() => {
    lowMat.defines = { SHADER_QUALITY_TIER_HIGH: 1 };
  }, ShaderCompileThrashError);
  assert.throws(() => {
    lowMat.needsUpdate = true;
  }, ShaderCompileThrashError);
  guard.endFrame();

  // Upgrade LOW -> MEDIUM -> HIGH stays bounded at <= 3, then downgrade HIGH -> LOW reuses exact lowMat
  const rMed = curtain.applyCurtainInputs(projectCurtain({ tick: 70, simMs: 7000, tier: 'MEDIUM' }));
  assert.equal(rMed.cachedVariantCount, 2);
  const medMat = curtain.precipitationMesh.material;
  const rHigh = curtain.applyCurtainInputs(projectCurtain({ tick: 71, simMs: 7100, tier: 'HIGH' }));
  assert.equal(rHigh.cachedVariantCount, 3);
  const highMat = curtain.precipitationMesh.material;
  assert.deepEqual(curtain.getCurtainShaderState().cachedTiers, ['LOW', 'MEDIUM', 'HIGH']);

  const medDisposeCount = spyDispose(medMat);
  const highDisposeCount = spyDispose(highMat);
  const lowDisposeCount = spyDispose(lowMat);

  const rDown = curtain.applyCurtainInputs(projectCurtain({ tick: 72, simMs: 7200, tier: 'LOW' }));
  assert.equal(rDown.ok, true);
  assert.equal(rDown.effectiveTier, 'LOW');
  assert.equal(rDown.cacheHit, true);
  assert.equal(rDown.materialCreated, false);
  assert.equal(curtain.precipitationMesh.material, lowMat);
  assert.deepEqual(rDown.releasedTiers, ['MEDIUM', 'HIGH']);
  assert.equal(rDown.cachedVariantCount, 1);
  assert.equal(medDisposeCount(), 1);
  assert.equal(highDisposeCount(), 1);
  assert.equal(lowDisposeCount(), 0);
});

test('downgrade releases higher tiers after swap, round-trip recreates cleanly, revoke/context_lost restore legacy, and dispose is idempotent', () => {
  const curtain = new VolumetricWeatherCurtainRenderer3D();
  const legacyMat = curtain.precipitationMesh.material;
  const legacyDisposed = spyDispose(legacyMat);

  curtain.applyCurtainInputs(projectCurtain({ tick: 1, simMs: 1000, tier: 'HIGH' }));
  const highMat1 = curtain.precipitationMesh.material;
  let high1DisposeCalls = 0;
  let meshMatDuringHigh1Dispose = null;
  const origHigh1Dispose = highMat1.dispose.bind(highMat1);
  highMat1.dispose = (...args) => {
    high1DisposeCalls += 1;
    meshMatDuringHigh1Dispose = curtain.precipitationMesh.material;
    return origHigh1Dispose(...args);
  };

  // Downgrade HIGH -> LOW swaps mesh material BEFORE disposing highMat1
  const rLow = curtain.applyCurtainInputs(projectCurtain({ tick: 2, simMs: 2000, tier: 'LOW' }));
  const lowMat = curtain.precipitationMesh.material;
  const lowDisposed = spyDispose(lowMat);
  assert.deepEqual(rLow.releasedTiers, ['HIGH']);
  assert.equal(high1DisposeCalls, 1);
  assert.equal(meshMatDuringHigh1Dispose, lowMat, 'must swap material before disposing previous variant');
  assert.equal(curtain.getCurtainShaderState().cachedVariantCount, 1);

  // Round-trip LOW -> HIGH allocates fresh highMat2 (never reuses disposed highMat1)
  const rHigh2 = curtain.applyCurtainInputs(projectCurtain({ tick: 3, simMs: 3000, tier: 'HIGH' }));
  const highMat2 = curtain.precipitationMesh.material;
  const high2Disposed = spyDispose(highMat2);
  assert.notEqual(highMat2, highMat1);
  assert.equal(rHigh2.materialCreated, true);
  assert.equal(highMat2.customProgramCacheKey(), highMat1.customProgramCacheKey());
  assert.equal(curtain.getCurtainShaderState().cachedVariantCount, 2);

  // disposeTierCache skips active tier and disposes inactive tier cleanly
  const skipRes = curtain.disposeTierCache('HIGH');
  assert.equal(skipRes.ok, true);
  assert.equal(skipRes.disposedCount, 0);
  assert.equal(skipRes.skippedActiveTier, 'HIGH');
  assert.equal(high2Disposed(), 0);

  const badCacheRes = curtain.disposeTierCache('ULTRA');
  assert.equal(badCacheRes.ok, false);
  assert.equal(badCacheRes.reason, 'invalid_tier');

  const pruneLow = curtain.disposeTierCache('LOW');
  assert.equal(pruneLow.ok, true);
  assert.equal(pruneLow.disposedCount, 1);
  assert.deepEqual(pruneLow.disposedTiers, ['LOW']);
  assert.equal(lowDisposed(), 1);
  assert.equal(curtain.getCurtainShaderState().cachedVariantCount, 1);

  // Revoke via disabled_by_option restores exact legacyMat and resets uCurtainRain01
  highMat2.opacity = 0.72;
  const rRevoke = curtain.applyCurtainInputs(
    projectCurtain({ tick: 4, simMs: 4000, tier: 'HIGH' }, {
      features: { volumetric_curtain_shader_tier: false },
      capabilities: ALL_CAPS_TRUE,
    })
  );
  assert.equal(rRevoke.ok, true);
  assert.equal(rRevoke.enabled, false);
  assert.equal(rRevoke.applied, false);
  assert.equal(rRevoke.active, false);
  assert.equal(rRevoke.reverted, true);
  assert.equal(rRevoke.reason, 'disabled_by_option');
  assert.deepEqual(rRevoke.releasedTiers, ['HIGH']);
  assert.equal(curtain.precipitationMesh.material, legacyMat);
  assert.equal(legacyMat.opacity, 0.72);
  assert.equal(curtain._curtainUniforms.uCurtainRain01.value, 1.0);
  assert.equal(high2Disposed(), 1);
  assert.equal(legacyDisposed(), 0);
  assert.equal(curtain.getCurtainShaderState().cachedVariantCount, 0);

  // Re-enable then simulate context loss
  curtain.applyCurtainInputs(projectCurtain({ tick: 5, simMs: 5000, tier: 'MEDIUM' }));
  const medMat = curtain.precipitationMesh.material;
  const medDisposed = spyDispose(medMat);
  const rLost = curtain.applyCurtainInputs(
    projectCurtain({ tick: 6, simMs: 6000, tier: 'MEDIUM' }, {
      features: { volumetric_curtain_shader_tier: true },
      capabilities: { ...ALL_CAPS_TRUE, contextLost: true },
    })
  );
  assert.equal(rLost.ok, false);
  assert.equal(rLost.enabled, true);
  assert.equal(rLost.applied, false);
  assert.equal(rLost.reverted, true);
  assert.equal(rLost.reason, 'context_lost');
  assert.equal(medDisposed(), 1);
  assert.equal(curtain.precipitationMesh.material, legacyMat);
  assert.equal(curtain.getCurtainShaderState().contextLost, true);

  // Recover after context restore, then lose capability
  curtain.applyCurtainInputs(projectCurtain({ tick: 7, simMs: 7000, tier: 'MEDIUM' }));
  assert.equal(curtain.getCurtainShaderState().contextLost, false);
  assert.equal(curtain.getCurtainShaderState().effectiveTier, 'MEDIUM');
  const medMat2 = curtain.precipitationMesh.material;
  const med2Disposed = spyDispose(medMat2);

  for (const [tickOffset, caps, expectedReason] of [
    [8, { ...ALL_CAPS_TRUE, volumetric_curtain_shader_tier: false }, 'instance_budget_scaling_only'],
    [9, { standardDerivatives: true, contextLost: false }, 'missing_capability'],
  ]) {
    if (tickOffset === 9) {
      curtain.applyCurtainInputs(projectCurtain({ tick: 80, simMs: 80000, tier: 'LOW' }));
    }
    const res = curtain.applyCurtainInputs(
      projectCurtain({ tick: tickOffset * 10, simMs: tickOffset * 10000, tier: 'MEDIUM' }, {
        features: { volumetric_curtain_shader_tier: true },
        capabilities: caps,
      })
    );
    assert.equal(res.ok, false);
    assert.equal(res.reason, expectedReason);
    assert.equal(res.reverted, true);
    assert.equal(curtain.precipitationMesh.material, legacyMat);
    assert.equal(curtain.getCurtainShaderState().cachedVariantCount, 0);
  }
  assert.equal(med2Disposed(), 1);

  // Final active tier + dispose() releases each material exactly once and is idempotent
  curtain.applyCurtainInputs(projectCurtain({ tick: 100, simMs: 100000, tier: 'HIGH' }));
  const finalHigh = curtain.precipitationMesh.material;
  const finalHighDisposed = spyDispose(finalHigh);

  curtain.dispose();
  curtain.dispose();
  assert.equal(finalHighDisposed(), 1);
  assert.equal(legacyDisposed(), 1);
  assert.equal(curtain.getCurtainShaderState().disposed, true);
  assert.equal(curtain.getCurtainShaderState().supported, false);
  assert.equal(curtain.getCurtainShaderState().cachedVariantCount, 0);
  assert.equal(curtain.precipitationMesh, null);

  const afterDispose = curtain.applyCurtainInputs(projectCurtain({ tick: 101, simMs: 101000, tier: 'LOW' }));
  assertDeepFrozen(afterDispose);
  assert.equal(afterDispose.ok, false);
  assert.equal(afterDispose.reason, 'disposed');
  assert.equal(afterDispose.materialCreated, false);
  assert.equal(afterDispose.shaderWorkload, null);
});

test('rejects invalid inputs, getters without invocation, dangerous keys, cycles, implicit coercion, and bypasses with zero mutation', (t) => {
  const curtain = new VolumetricWeatherCurtainRenderer3D();
  t.after(() => curtain.dispose());

  const valid = projectCurtain({ tick: 5, simMs: 5000, tier: 'HIGH' });
  const initRes = curtain.applyCurtainInputs(valid);
  assert.equal(initRes.ok, true);
  const activeMat = curtain.precipitationMesh.material;
  const stateBefore = curtain.getCurtainShaderState();

  const expectRejected = (bad, expectedReason, label) => {
    const res = curtain.applyCurtainInputs(bad);
    assertDeepFrozen(res);
    assert.equal(res.ok, false, `${label}: expected ok=false`);
    assert.equal(res.applied, false, `${label}: expected applied=false`);
    if (expectedReason) {
      assert.equal(res.reason, expectedReason, `${label}: expected ${expectedReason}, got ${res.reason}`);
    }
    assert.equal(curtain.precipitationMesh.material, activeMat, `${label}: material must not change`);
    assert.deepEqual(curtain.getCurtainShaderState(), stateBefore, `${label}: state must not change`);
  };

  expectRejected(undefined, 'missing_inputs', 'undefined');
  expectRejected(null, 'missing_inputs', 'null');

  class CustomRecord {}
  for (const val of [42, 'HIGH', true, [], new Date(), new Map(), new Set(), new CustomRecord()]) {
    expectRejected(val, 'invalid_curtain_inputs', `non-plain ${Object.prototype.toString.call(val)}`);
  }

  // Dangerous own keys at root, wind, and direction
  for (const key of ['__proto__', 'constructor', 'prototype']) {
    const rootBad = cloneCurtainPlain(valid);
    Object.defineProperty(rootBad, key, { value: {}, enumerable: true, configurable: true });
    expectRejected(rootBad, 'dangerous_property', `root.${key}`);

    const windBad = cloneCurtainPlain(valid);
    Object.defineProperty(windBad.wind, key, { value: {}, enumerable: true, configurable: true });
    expectRejected(windBad, 'dangerous_property', `wind.${key}`);

    const dirBad = cloneCurtainPlain(valid);
    Object.defineProperty(dirBad.wind.direction, key, { value: {}, enumerable: true, configurable: true });
    expectRejected(dirBad, 'dangerous_property', `direction.${key}`);
  }

  // Accessor getters must never be invoked
  let getterCalls = 0;
  const withGetterRoot = cloneCurtainPlain(valid);
  Object.defineProperty(withGetterRoot, 'rain01', {
    enumerable: true,
    configurable: true,
    get() {
      getterCalls += 1;
      return 0.5;
    },
  });
  expectRejected(withGetterRoot, 'invalid_curtain_inputs', 'root getter');

  const withGetterWind = cloneCurtainPlain(valid);
  Object.defineProperty(withGetterWind.wind, 'speedMps', {
    enumerable: true,
    configurable: true,
    get() {
      getterCalls += 1;
      return 5;
    },
  });
  expectRejected(withGetterWind, 'invalid_curtain_inputs', 'wind getter');

  const withGetterDir = cloneCurtainPlain(valid);
  Object.defineProperty(withGetterDir.wind.direction, 'x', {
    enumerable: true,
    configurable: true,
    get() {
      getterCalls += 1;
      return 1;
    },
  });
  expectRejected(withGetterDir, 'invalid_curtain_inputs', 'direction getter');
  assert.equal(getterCalls, 0, 'getters must never be invoked');

  // Non-enumerable property & symbol key
  const nonEnum = cloneCurtainPlain(valid);
  Object.defineProperty(nonEnum, 'rain01', { value: 0.5, enumerable: false, configurable: true });
  expectRejected(nonEnum, 'invalid_curtain_inputs', 'non-enumerable');

  const symKey = cloneCurtainPlain(valid);
  symKey[Symbol('extra')] = 1;
  expectRejected(symKey, 'invalid_curtain_inputs', 'symbol key');

  // Unknown & missing fields
  expectRejected(cloneCurtainPlain(valid, { extra: 1 }), 'unknown_field', 'unknown root field');
  const unknownWind = cloneCurtainPlain(valid);
  unknownWind.wind.extra = 1;
  expectRejected(unknownWind, 'unknown_field', 'unknown wind field');
  const missingField = cloneCurtainPlain(valid);
  delete missingField.reason;
  expectRejected(missingField, 'invalid_curtain_inputs', 'missing field');

  // Cyclic objects
  const cyclic = cloneCurtainPlain(valid);
  cyclic.wind = cyclic;
  expectRejected(cyclic, 'unknown_field', 'cyclic wind');
  const cyclicDir = cloneCurtainPlain(valid);
  cyclicDir.wind.direction = cyclicDir.wind;
  expectRejected(cyclicDir, 'unknown_field', 'cyclic direction');

  // Implicit coercions & out-of-range numbers
  for (const [label, patch] of [
    ['string tick', { tick: '6' }],
    ['float tick', { tick: 6.5 }],
    ['negative tick', { tick: -1 }],
    ['unsafe tick', { tick: Number.MAX_SAFE_INTEGER + 1 }],
    ['string seconds', { seconds: '5' }],
    ['negative seconds', { seconds: -0.1 }],
    ['NaN seconds', { seconds: Number.NaN }],
    ['Inf seconds', { seconds: Number.POSITIVE_INFINITY }],
    ['f32 overflow seconds', { seconds: 1e39 }],
    ['numeric permitted', { permitted: 1 }],
    ['string rain01', { rain01: '0.5' }],
    ['rain01 < 0', { rain01: -0.01 }],
    ['rain01 > 1', { rain01: 1.01 }],
    ['rain01 NaN', { rain01: Number.NaN }],
    ['shelter01 > 1', { shelter01: 1.2 }],
    ['lowercase tier', { tier: 'low', tierLevel: 0, tierClamped: true }],
    ['alias tier', { tier: 'standard', tierLevel: 1, tierClamped: true }],
    ['padded tier', { tier: 'HIGH ' }],
    ['numeric tier', { tier: 2 }],
    ['string tierLevel', { tierLevel: '2' }],
  ]) {
    expectRejected(cloneCurtainPlain(valid, patch), 'invalid_curtain_inputs', label);
  }

  // Inconsistent / forged bypass invariants
  for (const [label, patch] of [
    ['permitted with disabled reason', { permitted: true, reason: 'disabled_by_option' }],
    ['disallowed with permitted reason', { permitted: false, reason: 'permitted' }],
    ['disallowed with unknown reason', { permitted: false, reason: 'made_up' }],
    ['permitted while sheltered', { permitted: true, sheltered: true, shelter01: 0.5 }],
    ['shelter mismatch', { permitted: false, reason: 'disabled_by_option', shelter01: 0.5, sheltered: false }],
    ['sheltered reason without shelter', { permitted: false, reason: 'sheltered_sky_frame', shelter01: 0, sheltered: false }],
    ['tierLevel mismatch', { tier: 'LOW', tierLevel: 2, tierClamped: true }],
    ['tierClamped mismatch', { tier: 'LOW', requestedTier: 'HIGH', tierLevel: 0, tierClamped: false }],
    ['forged tier upgrade', { tier: 'HIGH', requestedTier: 'LOW', tierLevel: 2, tierClamped: true }],
  ]) {
    expectRejected(cloneCurtainPlain(valid, patch), 'invalid_curtain_inputs', label);
  }

  // Invalid wind payloads
  const badSpace = cloneCurtainPlain(valid);
  badSpace.wind.space = 'camera_xz';
  expectRejected(badSpace, 'invalid_curtain_inputs', 'wind camera space');

  const badCalm = cloneCurtainPlain(valid);
  badCalm.wind.calm = true;
  expectRejected(badCalm, 'invalid_curtain_inputs', 'calm with nonzero speed');

  const badDir = cloneCurtainPlain(valid);
  badDir.wind.direction = { x: 2, z: 0 };
  expectRejected(badDir, 'invalid_curtain_inputs', 'non-unit wind direction');

  const badSpeed = cloneCurtainPlain(valid);
  badSpeed.wind.speedMps = 0;
  expectRejected(badSpeed, 'invalid_curtain_inputs', 'non-calm zero speed');

  // Sheltered frame from projectAtmosphereInputs is rejected without reverting active outdoor tier
  const shelteredInput = projectCurtain({ tick: 6, simMs: 6000, tier: 'LOW', shelter: 0.4 });
  assert.equal(shelteredInput.permitted, false);
  assert.equal(shelteredInput.reason, 'sheltered_sky_frame');
  const shelteredRes = curtain.applyCurtainInputs(shelteredInput);
  assertDeepFrozen(shelteredRes);
  assert.equal(shelteredRes.ok, false);
  assert.equal(shelteredRes.reason, 'sheltered_sky_frame');
  assert.equal(shelteredRes.active, true);
  assert.equal(shelteredRes.effectiveTier, 'HIGH');
  assert.equal(curtain.precipitationMesh.material, activeMat);
  assert.deepEqual(curtain.getCurtainShaderState(), stateBefore);

  // Null-prototype valid record is accepted
  const nullProto = Object.assign(Object.create(null), cloneCurtainPlain(valid, { tick: 7, seconds: 7 }));
  nullProto.wind = Object.assign(Object.create(null), nullProto.wind);
  nullProto.wind.direction = Object.assign(Object.create(null), nullProto.wind.direction);
  const okNullProto = curtain.applyCurtainInputs(nullProto);
  assert.equal(okNullProto.ok, true);
  assert.equal(okNullProto.applied, true);
});

test('renderer-level ceilings, headless unsupported flag, and missing/detached material are enforced', (t) => {
  const highIn = projectCurtain({ tick: 1, simMs: 1000, tier: 'HIGH' });

  const swCurtain = new VolumetricWeatherCurtainRenderer3D({ isSoftwareRenderer: true });
  t.after(() => swCurtain.dispose());
  const swRes = swCurtain.applyCurtainInputs(highIn);
  assert.equal(swRes.ok, true);
  assert.equal(swRes.effectiveTier, SHADER_QUALITY_TIERS.LOW);
  assert.equal(swRes.tierClamped, true);
  assert.deepEqual(swRes.capabilityGaps, [
    {
      id: 'quality_tier_clamped',
      target: 'VolumetricWeatherCurtainRenderer3D',
      reason: 'software_renderer_downgraded_to_low_tier',
    },
  ]);

  const cappedCurtain = new VolumetricWeatherCurtainRenderer3D({ maxQualityTier: 'MEDIUM' });
  t.after(() => cappedCurtain.dispose());
  const capRes = cappedCurtain.applyCurtainInputs(highIn);
  assert.equal(capRes.ok, true);
  assert.equal(capRes.effectiveTier, SHADER_QUALITY_TIERS.MEDIUM);
  assert.equal(capRes.tierClamped, true);

  const noDerivCurtain = new VolumetricWeatherCurtainRenderer3D({
    capabilities: { standardDerivatives: false },
  });
  t.after(() => noDerivCurtain.dispose());
  const ndRes = noDerivCurtain.applyCurtainInputs(highIn);
  assert.equal(ndRes.ok, true);
  assert.equal(ndRes.effectiveTier, SHADER_QUALITY_TIERS.LOW);
  assert.deepEqual(
    ndRes.capabilityGaps.map((g) => g.id),
    ['no_standard_derivatives', 'quality_tier_clamped']
  );

  const headlessCurtain = new VolumetricWeatherCurtainRenderer3D({
    capabilities: { volumetric_curtain_shader_tier: false },
  });
  t.after(() => headlessCurtain.dispose());
  assert.equal(headlessCurtain.getCurtainShaderState().supported, false);
  const hlRes = headlessCurtain.applyCurtainInputs(highIn);
  assert.equal(hlRes.ok, false);
  assert.equal(hlRes.reason, 'instance_budget_scaling_only');
  assert.equal(headlessCurtain.getCurtainShaderState().createdVariantCount, 0);

  // Missing and detached material checks
  const broken = new VolumetricWeatherCurtainRenderer3D();
  const savedMat = broken.precipitationMesh.material;
  const foreignMat = new THREE.MeshBasicMaterial();
  t.after(() => {
    if (broken.precipitationMesh) broken.precipitationMesh.material = savedMat;
    broken.dispose();
    foreignMat.dispose();
  });

  broken.precipitationMesh.material = null;
  assert.equal(broken.getCurtainShaderState().supported, false);
  assert.equal(broken.applyCurtainInputs(highIn).reason, 'missing_material');

  broken.precipitationMesh.material = {};
  assert.equal(broken.applyCurtainInputs(highIn).reason, 'missing_material');

  broken.precipitationMesh.material = foreignMat;
  const mmRes = broken.applyCurtainInputs(highIn);
  assert.equal(mmRes.ok, false);
  assert.equal(mmRes.reason, 'material_mismatch');
  assert.equal(broken.precipitationMesh.material, foreignMat);

  const savedMesh = broken.precipitationMesh;
  broken.precipitationMesh = null;
  assert.equal(broken.applyCurtainInputs(highIn).reason, 'missing_material');
  broken.precipitationMesh = savedMesh;
});

test('ToroidalWeatherParticleSystem3D inherits applyCurtainInputs and calm wind input is accepted', (t) => {
  const legacyAlias = new ToroidalWeatherParticleSystem3D();
  t.after(() => legacyAlias.dispose());
  const calmIn = projectCurtain({ tick: 1, simMs: 1000, tier: 'MEDIUM', wind: { x: 0, z: 0 }, weather: 'clear' });
  assert.equal(calmIn.wind.calm, true);
  const res = legacyAlias.applyCurtainInputs(calmIn);
  assert.equal(res.ok, true);
  assert.equal(res.effectiveTier, 'MEDIUM');
  assert.equal(res.applied, true);
});

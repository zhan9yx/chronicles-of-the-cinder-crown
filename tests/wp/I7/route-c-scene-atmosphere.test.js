/**
 * @file tests/wp/I7/route-c-scene-atmosphere.test.js
 * Wave 7 Integration (I7-Atmo) verification suite for Route C Hook 3 (SceneRenderer3D)
 * and Hook 4 (AtmosphereAndWeather3D):
 * - HeightFogAtmosphereController lifecycle, weather mode mapping, region fog presets,
 *   multi-tick NaN-free updates, and idempotent disposal in headless and scene modes.
 * - SceneRenderer3D Route C flow-water material and cascade ribbon registration,
 *   per-frame wind/sun update, quality tier switch recreation/disposal, and teardown.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { SceneRenderer3D } from '../../../src/engine/SceneRenderer3D.js';
import { AtmosphereAndWeather3D } from '../../../src/engine/AtmosphereAndWeather3D.js';
import {
  HeightFogAtmosphereController,
  WEATHER_PARTICLE_MODES,
  REGION_FOG_PRESETS,
  HEIGHT_FOG_GLSL_CHUNK,
  RENDER_DOMAINS,
  createFlowWaterMaterial,
  evaluateAnalyticHeightFog,
  validateMeshByRenderDomain,
} from '../../../src/engine/hybrid/index.js';
import { SHADER_QUALITY_TIERS } from '../../../src/engine/ShaderQuality.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createMockWebGLRenderer(initialWidth = 1280, initialHeight = 720) {
  let pixelRatio = 1.0;
  let cssWidth = initialWidth;
  let cssHeight = initialHeight;
  let currentRenderTarget = null;
  let clearAlpha = 1;
  const clearColor = new THREE.Color(0x000000);

  const domElement = {
    clientWidth: initialWidth,
    clientHeight: initialHeight,
    style: { width: '100%', height: '100%' },
    addEventListener() {},
    removeEventListener() {},
  };

  const shadowMap = {
    enabled: false,
    autoUpdate: true,
    needsUpdate: false,
    type: THREE.PCFSoftShadowMap,
  };

  const info = {
    autoReset: true,
    render: { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 },
    memory: { geometries: 4, textures: 2 },
    programs: [],
    reset() {
      this.render.calls = 0;
      this.render.triangles = 0;
    },
  };

  return {
    domElement,
    shadowMap,
    info,
    autoClear: true,
    outputColorSpace: THREE.SRGBColorSpace,
    toneMapping: THREE.ACESFilmicToneMapping,
    toneMappingExposure: 1.0,
    capabilities: { maxTextureSize: 4096 },
    state: {
      buffers: {
        stencil: { setTest() {}, setFunc() {} },
      },
    },
    setPixelRatio(v) {
      pixelRatio = v;
    },
    getPixelRatio() {
      return pixelRatio;
    },
    setSize(w, h) {
      cssWidth = w;
      cssHeight = h;
    },
    getSize(target) {
      return target.set(cssWidth, cssHeight);
    },
    getRenderTarget() {
      return currentRenderTarget;
    },
    setRenderTarget(rt) {
      currentRenderTarget = rt;
    },
    getClearColor(out) {
      return out.copy(clearColor);
    },
    setClearColor(col, alpha = 1) {
      clearColor.copy(col);
      clearAlpha = alpha;
    },
    getClearAlpha() {
      return clearAlpha;
    },
    clear() {},
    getContext() {
      return null;
    },
    render() {},
    dispose() {},
  };
}

function assertAllUniformsFinite(uniforms, label) {
  for (const [key, entry] of Object.entries(uniforms)) {
    const val = entry?.value;
    if (typeof val === 'number') {
      assert.ok(Number.isFinite(val), `${label}.${key} must be finite, got ${val}`);
    } else if (val && val.isVector2) {
      assert.ok(
        Number.isFinite(val.x) && Number.isFinite(val.y),
        `${label}.${key} vec2 must be finite`
      );
    } else if (val && val.isVector3) {
      assert.ok(
        Number.isFinite(val.x) && Number.isFinite(val.y) && Number.isFinite(val.z),
        `${label}.${key} vec3 must be finite`
      );
    } else if (val && val.isColor) {
      assert.ok(
        Number.isFinite(val.r) && Number.isFinite(val.g) && Number.isFinite(val.b),
        `${label}.${key} color must be finite`
      );
    }
  }
}

test('I7-Atmo.1: AtmosphereAndWeather3D constructs routeCAtmosphere safely in headless/null-scene mode and disposes idempotently', () => {
  const atmo = new AtmosphereAndWeather3D(null, { isSoftwareRenderer: true });

  try {
    assert.ok(
      atmo.routeCAtmosphere instanceof HeightFogAtmosphereController,
      'routeCAtmosphere must be an instance of HeightFogAtmosphereController'
    );
    assert.equal(atmo.routeCAtmosphere.tier, SHADER_QUALITY_TIERS.MEDIUM);
    assert.equal(atmo.routeCAtmosphere.regionPreset, 'morningstar_valley');
    assert.equal(atmo.routeCAtmosphere.weatherMode, WEATHER_PARTICLE_MODES.NONE);
    assert.equal(atmo.routeCAtmosphere.root.parent, null);

    const fogUniforms = atmo.getRouteCFogUniforms();
    assert.equal(fogUniforms, atmo.routeCAtmosphere.getFogUniforms());
    assertAllUniformsFinite(fogUniforms, 'headlessFogUniforms');

    const domValidation = validateMeshByRenderDomain(
      atmo.routeCAtmosphere.root,
      RENDER_DOMAINS.ATMOSPHERE_FOG
    );
    assert.equal(domValidation.ok, true, JSON.stringify(domValidation.errors));
    assert.equal(domValidation.stats.usesCssBlur, false);
  } finally {
    atmo.dispose();
    // Idempotent second dispose call must not throw
    atmo.dispose();
  }

  assert.equal(atmo.routeCAtmosphere.getState().disposed, true);
  assert.equal(atmo.routeCAtmosphere.root.userData.hybridDisposal.disposed, true);
});

test('I7-Atmo.2: AtmosphereAndWeather3D maps weather modes and region fog presets accurately and mounts into parent scene', () => {
  const scene = new THREE.Scene();
  const atmo = new AtmosphereAndWeather3D(null, {
    scene,
    shaderQualityTier: 'HIGH',
    isSoftwareRenderer: true,
  });

  try {
    assert.equal(atmo.routeCAtmosphere.tier, SHADER_QUALITY_TIERS.HIGH);
    assert.equal(atmo.routeCAtmosphere.root.parent, scene);

    const expectedWeatherMappings = [
      ['rain', WEATHER_PARTICLE_MODES.RAIN],
      ['storm', WEATHER_PARTICLE_MODES.RAIN],
      ['thunderstorm', WEATHER_PARTICLE_MODES.RAIN],
      ['monsoon_downpour_storm', WEATHER_PARTICLE_MODES.RAIN],
      ['snow', WEATHER_PARTICLE_MODES.SNOW],
      ['blizzard', WEATHER_PARTICLE_MODES.SNOW],
      ['winter_snowfall_flurry', WEATHER_PARTICLE_MODES.SNOW],
      ['volcanic_ash_rain', WEATHER_PARTICLE_MODES.EMBER_ASH],
      ['ash', WEATHER_PARTICLE_MODES.EMBER_ASH],
      ['volcanic_cinder_ashfall', WEATHER_PARTICLE_MODES.EMBER_ASH],
      ['pollen', WEATHER_PARTICLE_MODES.POLLEN],
      ['spring_blossoms', WEATHER_PARTICLE_MODES.POLLEN],
      ['spring', WEATHER_PARTICLE_MODES.POLLEN],
      ['autumn_leaves', WEATHER_PARTICLE_MODES.AUTUMN_LEAVES],
      ['falling_leaves', WEATHER_PARTICLE_MODES.AUTUMN_LEAVES],
      ['clear', WEATHER_PARTICLE_MODES.NONE],
    ];

    for (const [weatherInput, expectedMode] of expectedWeatherMappings) {
      atmo.setWeather(weatherInput, { immediate: true });
      assert.equal(
        atmo.routeCAtmosphere.weatherMode,
        expectedMode,
        `setWeather('${weatherInput}') should map to '${expectedMode}'`
      );
      if (expectedMode === WEATHER_PARTICLE_MODES.NONE) {
        assert.equal(atmo.routeCAtmosphere.weatherFieldMesh.visible, false);
      } else {
        assert.equal(atmo.routeCAtmosphere.weatherFieldMesh.visible, true);
        assert.equal(atmo.routeCAtmosphere.weatherFieldMesh.count, 900);
      }
    }

    // Immediate setter also syncs Route C weather mode and intensity
    atmo.setWeatherStateImmediate('volcanic_ash_rain', 0.75);
    assert.equal(atmo.routeCAtmosphere.weatherMode, WEATHER_PARTICLE_MODES.EMBER_ASH);
    assert.equal(atmo.routeCAtmosphere.weatherIntensity, 0.75);

    // Region fog preset delegation across all 5 canonical presets
    for (const presetId of Object.keys(REGION_FOG_PRESETS)) {
      const applied = atmo.setRegionFogPreset(presetId);
      assert.equal(applied, presetId);
      assert.equal(atmo.routeCAtmosphere.regionPreset, presetId);
      const expected = REGION_FOG_PRESETS[presetId];
      const u = atmo.getRouteCFogUniforms();
      assert.equal(u.uGroundMistColor.value.getHex(), expected.groundMistColor);
      assert.equal(u.uValleyBandCenterY.value, expected.valleyBandCenterY);
      assert.equal(u.uHorizonEndM.value, expected.horizonEndM);
    }

    // Subterranean stratum switches fog preset to subterranean_mist and restores surface preset on exit
    atmo.setRegionFogPreset('emeraldbough_glade');
    atmo.setSubterraneanStratumParticleMode(1);
    assert.equal(atmo.routeCAtmosphere.regionPreset, 'subterranean_mist');
    atmo.setSubterraneanStratumParticleMode(0);
    assert.equal(atmo.routeCAtmosphere.regionPreset, 'emeraldbough_glade');
  } finally {
    atmo.dispose();
  }

  assert.equal(atmo.routeCAtmosphere.root.parent, null);
  assert.equal(atmo.routeCAtmosphere.getState().disposed, true);
});

test('I7-Atmo.3: AtmosphereAndWeather3D updates routeCAtmosphere deterministically without NaN across multi-tick weather & teleport steps', () => {
  const mockRenderer = createMockWebGLRenderer();
  const sr = new SceneRenderer3D({
    renderer: mockRenderer,
    cssWidth: 1280,
    cssHeight: 720,
    devicePixelRatio: 1,
    enableEnvironmentProbe: false,
  });
  const atmo = new AtmosphereAndWeather3D(sr, { isSoftwareRenderer: true });

  try {
    assert.equal(atmo.routeCAtmosphere.root.parent, sr.scene);
    assert.equal(sr.getRouteCHeightFogUniforms(), atmo.getRouteCFogUniforms());

    const weathers = ['rain', 'snow', 'volcanic_ash_rain', 'pollen', 'autumn_leaves', 'clear'];
    let prevTime = -1;

    for (let wIdx = 0; wIdx < weathers.length; wIdx += 1) {
      atmo.setWeather(weathers[wIdx], { immediate: true });
      for (let tick = 0; tick < 12; tick += 1) {
        const focus =
          tick === 6
            ? { x: 240 + wIdx * 20, y: 8.5, z: -180 } // triggers teleport snap path too
            : { x: tick * 1.5, y: 3.0 + tick * 0.2, z: -tick * 0.8 };
        atmo.update(1 / 60, focus);

        const fogUniforms = atmo.getRouteCFogUniforms();
        assertAllUniformsFinite(fogUniforms, `fog[${weathers[wIdx]}#${tick}]`);
        assertAllUniformsFinite(atmo.routeCAtmosphere._weatherUniforms, `weather[${weathers[wIdx]}#${tick}]`);
        assertAllUniformsFinite(atmo.routeCAtmosphere._shaftUniforms, `shaft[${weathers[wIdx]}#${tick}]`);

        assert.ok(fogUniforms.uTime.value > prevTime, 'routeCAtmosphere uTime must advance monotonically');
        prevTime = fogUniforms.uTime.value;

        assert.equal(atmo.routeCAtmosphere._weatherUniforms.uFocusPos.value.x, focus.x);
        assert.equal(atmo.routeCAtmosphere._weatherUniforms.uFocusPos.value.y, focus.y);
        assert.equal(atmo.routeCAtmosphere._weatherUniforms.uFocusPos.value.z, focus.z);
      }
    }

    const evalFog = evaluateAnalyticHeightFog(
      { x: 0, y: 2, z: 0 },
      { x: 0, y: 2, z: 140 },
      sr.getRouteCHeightFogUniforms()
    );
    assert.ok(Number.isFinite(evalFog.combinedFactor));
    assert.ok(evalFog.combinedFactor > 0 && evalFog.combinedFactor <= 1);
  } finally {
    atmo.dispose();
    sr.dispose();
  }
});

test('I7-Atmo.4: SceneRenderer3D registers Route C water & cascades, advances them per frame, switches tiers cleanly, and disposes all resources', () => {
  const mockRenderer = createMockWebGLRenderer();
  const sr = new SceneRenderer3D({
    renderer: mockRenderer,
    cssWidth: 1280,
    cssHeight: 720,
    devicePixelRatio: 2,
    enableEnvironmentProbe: false,
  });

  // Standalone fallback height fog uniforms work even before AtmosphereAndWeather3D is attached
  const fallbackFog = sr.getRouteCHeightFogUniforms();
  assertAllUniformsFinite(fallbackFog, 'standaloneFallbackFog');
  assert.equal(sr.getRouteCHeightFogGlslChunk(), HEIGHT_FOG_GLSL_CHUNK);

  const atmo = new AtmosphereAndWeather3D(sr, { isSoftwareRenderer: true });

  const riverGeo = new THREE.PlaneGeometry(16, 16, 4, 4);
  const lakeGeo = new THREE.PlaneGeometry(24, 24, 4, 4);
  const riverMesh = new THREE.Mesh(riverGeo);
  const lakeMesh = new THREE.Mesh(lakeGeo);
  sr.scene.add(riverMesh);
  sr.scene.add(lakeMesh);

  try {
    assert.deepEqual(sr._routeCWaterMaterials, []);
    assert.deepEqual(sr._routeCCascades, []);
    assert.equal(sr.shaderQualityTier, SHADER_QUALITY_TIERS.MEDIUM);
    assert.equal(sr.getRouteCHeightFogUniforms(), atmo.getRouteCFogUniforms());

    // 1. Register option-based flow water material bound to riverMesh
    const riverMatMed = sr.registerRouteCWaterMaterial({
      waterPreset: 'mountain_stream',
      flowDir: { x: 1, z: 0.2 },
      mesh: riverMesh,
    });
    assert.equal(riverMatMed.tier, SHADER_QUALITY_TIERS.MEDIUM);
    assert.equal(riverMesh.material, riverMatMed);
    assert.equal(sr._routeCWaterMaterials.length, 1);

    // 2. Register pre-constructed flow water material assigned to lakeMesh (and verify deduplication)
    const lakeMatMed = createFlowWaterMaterial({
      tier: SHADER_QUALITY_TIERS.MEDIUM,
      waterPreset: 'emerald_lake',
    });
    lakeMesh.material = lakeMatMed;
    const regLake = sr.registerRouteCWaterMaterial(lakeMatMed);
    assert.equal(regLake, lakeMatMed);
    assert.equal(sr.registerRouteCWaterMaterial(lakeMatMed), lakeMatMed);
    assert.equal(sr._routeCWaterMaterials.length, 2);

    // 3. Create & mount cascade ribbon at explicit position/rotation
    const cascadeMed = sr.createAndMountCascade({
      widthM: 3.4,
      heightM: 7.2,
      position: { x: 14, y: 9.5, z: -8 },
      rotation: { x: 0, y: Math.PI * 0.25, z: 0 },
    });
    assert.equal(cascadeMed.tier, SHADER_QUALITY_TIERS.MEDIUM);
    assert.equal(cascadeMed.parent, sr.scene);
    assert.equal(cascadeMed.position.x, 14);
    assert.equal(cascadeMed.position.y, 9.5);
    assert.equal(cascadeMed.position.z, -8);
    assert.equal(cascadeMed.splashSprites.length, 4);
    assert.equal(sr._routeCCascades.length, 1);

    // Domain validation check
    assert.equal(sr.validateRouteCFluidObject(riverMesh).ok, true);
    assert.equal(sr.validateRouteCFluidObject(cascadeMed).ok, true);

    // 4. Advance multiple world ticks and verify fluid shaders advance with shared wind & sun
    atmo.setWeather('rain', { immediate: true });
    atmo.update(1 / 60, { x: 0, y: 2, z: 0 });
    for (let i = 0; i < 15; i += 1) {
      sr.update(1 / 60);
    }
    assert.ok(riverMatMed.uniforms.uTime.value > 0.2);
    assert.ok(lakeMatMed.uniforms.uTime.value > 0.2);
    assert.ok(cascadeMed.uniforms.uTime.value > 0.2);
    assert.equal(riverMatMed.uniforms.uTime.value, sr._elapsedSec);
    assert.equal(cascadeMed.uniforms.uTime.value, sr._elapsedSec);
    assertAllUniformsFinite(riverMatMed.uniforms, 'riverMatMed');
    assertAllUniformsFinite(cascadeMed.uniforms, 'cascadeMed');

    // 5. Switch quality tier MEDIUM -> HIGH via setRenderQualityTier
    let riverMedDisposed = 0;
    let lakeMedDisposed = 0;
    let cascadeMedDisposed = 0;
    const origRiverDispose = riverMatMed.dispose.bind(riverMatMed);
    riverMatMed.dispose = () => {
      riverMedDisposed += 1;
      origRiverDispose();
    };
    const origLakeDispose = lakeMatMed.dispose.bind(lakeMatMed);
    lakeMatMed.dispose = () => {
      lakeMedDisposed += 1;
      origLakeDispose();
    };
    const origCascadeDispose = cascadeMed.dispose.bind(cascadeMed);
    cascadeMed.dispose = () => {
      cascadeMedDisposed += 1;
      origCascadeDispose();
    };

    const highSwitch = sr.setRenderQualityTier('HIGH');
    assert.equal(highSwitch.tier, 'high');
    assert.equal(sr.shaderQualityTier, SHADER_QUALITY_TIERS.HIGH);
    assert.equal(riverMedDisposed, 1, 'Superseded MEDIUM river material must be disposed on HIGH switch');
    assert.equal(lakeMedDisposed, 1, 'Superseded MEDIUM lake material must be disposed on HIGH switch');
    assert.equal(cascadeMedDisposed, 1, 'Superseded MEDIUM cascade must be disposed on HIGH switch');
    assert.equal(riverMatMed.userData.hybridDisposal.disposed, true);
    assert.equal(lakeMatMed.userData.hybridDisposal.disposed, true);
    assert.equal(cascadeMed.userData.hybridDisposal.disposed, true);
    assert.equal(cascadeMed.parent, null);

    // Verify new HIGH assets are active, rebound onto meshes, and preserve transforms
    assert.equal(sr._routeCWaterMaterials.length, 2);
    assert.equal(sr._routeCCascades.length, 1);
    const [riverMatHigh, lakeMatHigh] = sr._routeCWaterMaterials;
    const [cascadeHigh] = sr._routeCCascades;

    assert.equal(riverMatHigh.tier, SHADER_QUALITY_TIERS.HIGH);
    assert.equal(riverMatHigh.defines.FLOW_WATER_CAUSTICS, 1);
    assert.equal(Object.isFrozen(riverMatHigh.defines), true);
    assert.equal(lakeMatHigh.tier, SHADER_QUALITY_TIERS.HIGH);
    assert.equal(riverMesh.material, riverMatHigh, 'Bound mesh material must rebind to recreated HIGH material');
    assert.equal(lakeMesh.material, lakeMatHigh, 'Scene mesh material must rebind to recreated HIGH material');

    assert.equal(cascadeHigh.tier, SHADER_QUALITY_TIERS.HIGH);
    assert.equal(cascadeHigh.parent, sr.scene);
    assert.equal(cascadeHigh.position.x, 14);
    assert.equal(cascadeHigh.position.y, 9.5);
    assert.equal(cascadeHigh.position.z, -8);
    assert.equal(cascadeHigh.splashSprites.length, 6);
    assert.equal(atmo.routeCAtmosphere.tier, SHADER_QUALITY_TIERS.HIGH);
    assert.equal(atmo.routeCAtmosphere.weatherFieldMesh.count, 900);

    // 6. Switch quality tier HIGH -> LOW via setShaderQualityTier
    const lowSwitch = sr.setShaderQualityTier('LOW');
    assert.equal(lowSwitch.changed, true);
    assert.equal(lowSwitch.tier, SHADER_QUALITY_TIERS.LOW);
    assert.equal(lowSwitch.recreatedWaterMaterials, 2);
    assert.equal(lowSwitch.recreatedCascades, 1);
    assert.equal(riverMatHigh.userData.hybridDisposal.disposed, true);
    assert.equal(lakeMatHigh.userData.hybridDisposal.disposed, true);
    assert.equal(cascadeHigh.userData.hybridDisposal.disposed, true);

    const [riverMatLow] = sr._routeCWaterMaterials;
    const [cascadeLow] = sr._routeCCascades;
    assert.equal(riverMatLow.tier, SHADER_QUALITY_TIERS.LOW);
    assert.equal(riverMatLow.defines.FLOW_WATER_DUAL_PHASE, undefined);
    assert.equal(cascadeLow.tier, SHADER_QUALITY_TIERS.LOW);
    assert.equal(cascadeLow.splashSprites.length, 2);
    assert.equal(atmo.routeCAtmosphere.tier, SHADER_QUALITY_TIERS.LOW);
    assert.equal(atmo.routeCAtmosphere.weatherFieldMesh.count, 160);
    assert.equal(atmo.routeCAtmosphere.getState().activeSunShafts, 0);

    // Step after tier switches to confirm no stale/disposed handles crash update()
    for (let i = 0; i < 6; i += 1) {
      sr.update(1 / 60);
    }
    assertAllUniformsFinite(riverMatLow.uniforms, 'riverMatLow');
    assertAllUniformsFinite(cascadeLow.uniforms, 'cascadeLow');

    // 7. Dispose SceneRenderer3D & AtmosphereAndWeather3D cleanly
    const finalWaterMats = [...sr._routeCWaterMaterials];
    const finalCascades = [...sr._routeCCascades];
    atmo.dispose();
    sr.dispose();

    assert.equal(sr._routeCWaterMaterials.length, 0);
    assert.equal(sr._routeCCascades.length, 0);
    for (const m of finalWaterMats) {
      assert.equal(m.userData.hybridDisposal.disposed, true);
    }
    for (const c of finalCascades) {
      assert.equal(c.userData.hybridDisposal.disposed, true);
      assert.equal(c.parent, null);
    }
    assert.equal(atmo.routeCAtmosphere.getState().disposed, true);
  } finally {
    riverGeo.dispose();
    lakeGeo.dispose();
    if (!atmo.routeCAtmosphere.getState().disposed) {
      atmo.dispose();
    }
    if (sr._routeCWaterMaterials.length > 0 || sr._routeCCascades.length > 0) {
      sr.dispose();
    }
  }
});

test('I7-Atmo.5: Modified AtmosphereAndWeather3D and I7 test file pass canonical text hygiene checks', () => {
  const files = [
    'src/engine/AtmosphereAndWeather3D.js',
    'tests/wp/I7/route-c-scene-atmosphere.test.js',
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const res = validateTextHygiene(content, rel);
    assert.equal(res.ok, true, `Text hygiene failure in ${rel}: ${JSON.stringify(res.errors)}`);
  }
});

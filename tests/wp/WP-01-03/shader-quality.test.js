/**
 * @file tests/wp/WP-01-03/shader-quality.test.js
 * WP-01-03 Shader Quality Tiers & TA Material Factory verification suite.
 * Run with: node --test tests/wp/WP-01-03/shader-quality.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SHADER_QUALITY_TIERS,
  DEFAULT_SHADER_QUALITY_TIER,
  SHADER_FEATURE_KEYS,
  SHADER_FEATURE_BITS,
  SHADER_FEATURE_DEFINES,
  SHADER_QUALITY_PRESETS,
  normalizeShaderQualityTier,
  toPerformanceQualityTier,
  computeFeatureMask,
  formatFeatureMask,
  decodeFeatureMask,
  buildMaterialCacheKey,
  resolveShaderQualityConfig,
  ShaderCompileThrashError,
  ShaderCompileThrashGuard,
  TERRAIN_MATERIAL_ROLES,
  WATER_MATERIAL_ROLES,
  EFFECTS_MATERIAL_ROLES,
  evaluateWaterHighlightClamp,
  evaluateWaterfallPolicy,
  evaluateRainbowPolicy,
  evaluateBloomPolicy,
  applyBloomPolicyToRenderer,
  buildEffectToggleAuditMatrix,
  createShaderSystem,
} from '../../../src/engine/shaders/index.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/* ============================================================================
 * 1. Immutable Quality Presets (LOW / MEDIUM default / HIGH) & Performance.d.ts Mapping
 * ========================================================================== */

test('WP-01-03: defines deeply immutable LOW / MEDIUM (default) / HIGH presets aligned with Performance.d.ts', () => {
  assert.equal(DEFAULT_SHADER_QUALITY_TIER, 'MEDIUM');
  assert.deepEqual(Object.keys(SHADER_QUALITY_PRESETS), ['LOW', 'MEDIUM', 'HIGH']);
  assert.equal(SHADER_FEATURE_KEYS.length, 6);

  assert.equal(Object.isFrozen(SHADER_QUALITY_PRESETS), true);
  for (const tier of ['LOW', 'MEDIUM', 'HIGH']) {
    const preset = SHADER_QUALITY_PRESETS[tier];
    assert.equal(Object.isFrozen(preset), true);
    assert.equal(Object.isFrozen(preset.features), true);
    assert.equal(Object.isFrozen(preset.terrain), true);
    assert.equal(Object.isFrozen(preset.water), true);
    assert.equal(Object.isFrozen(preset.water.specularClamp), true);
    assert.equal(Object.isFrozen(preset.effects), true);
    assert.throws(() => {
      preset.features.voronoiCaustics = !preset.features.voronoiCaustics;
    }, TypeError);
  }

  // Tier normalization & Performance.d.ts QualityTier mapping
  assert.equal(normalizeShaderQualityTier(undefined), 'MEDIUM');
  assert.equal(normalizeShaderQualityTier('standard'), 'MEDIUM');
  assert.equal(normalizeShaderQualityTier('balanced'), 'MEDIUM');
  assert.equal(normalizeShaderQualityTier('low'), 'LOW');
  assert.equal(normalizeShaderQualityTier(0), 'LOW');
  assert.equal(normalizeShaderQualityTier('high'), 'HIGH');
  assert.equal(normalizeShaderQualityTier(2), 'HIGH');

  assert.equal(toPerformanceQualityTier('LOW'), 'low');
  assert.equal(toPerformanceQualityTier('MEDIUM'), 'standard');
  assert.equal(toPerformanceQualityTier('HIGH'), 'high');

  // Verify default feature assignments per tier
  assert.deepEqual(SHADER_QUALITY_PRESETS.LOW.features, {
    triplanarMicroRelief: false,
    multiLayerWater: false,
    voronoiCaustics: false,
    waterfallFoamPass: false,
    doubleRainbow: false,
    localPostBloom: false,
  });
  assert.deepEqual(SHADER_QUALITY_PRESETS.MEDIUM.features, {
    triplanarMicroRelief: false,
    multiLayerWater: false,
    voronoiCaustics: false,
    waterfallFoamPass: true,
    doubleRainbow: false,
    localPostBloom: false,
  });
  assert.deepEqual(SHADER_QUALITY_PRESETS.HIGH.features, {
    triplanarMicroRelief: true,
    multiLayerWater: true,
    voronoiCaustics: true,
    waterfallFoamPass: true,
    doubleRainbow: true,
    localPostBloom: true,
  });

  // Feature mask round-trip
  for (const mask of [0, 1, 8, 21, 42, 63]) {
    const decoded = decodeFeatureMask(mask);
    assert.equal(computeFeatureMask(decoded), mask);
    assert.match(formatFeatureMask(mask), /^0x[0-9a-f]{2}$/);
  }
});

/* ============================================================================
 * 2. Static `#ifdef` Branch Pruning Per Tier (Terrain, Water, Waterfall, Rainbow)
 * ========================================================================== */

test('WP-01-03: statically compiles OUT expensive terrain branches on LOW/MEDIUM and prunes distant LOD on HIGH', () => {
  const sys = createShaderSystem({ tier: 'MEDIUM' });

  const lowTerrain = sys.terrain.inspectVariant('LOW');
  const medTerrain = sys.terrain.inspectVariant('MEDIUM');
  const highTerrain = sys.terrain.inspectVariant('HIGH');
  const highDistant = sys.terrain.inspectVariant('HIGH', {
    materialRole: TERRAIN_MATERIAL_ROLES.DISTANT_CHUNK,
  });

  // LOW: single-layer sampling ONLY — no seasonal/noise/near-normal/triplanar code in compiled GLSL
  assert.equal(lowTerrain.defines.SHADER_QUALITY_TIER_LOW, 1);
  assert.equal(lowTerrain.defines.TERRAIN_SINGLE_LAYER, 1);
  assert.equal('TERRAIN_BOUNDED_BLENDING' in lowTerrain.defines, false);
  assert.equal('TERRAIN_NEAR_NORMALS' in lowTerrain.defines, false);
  assert.equal('USE_TRIPLANAR_MICRO_RELIEF' in lowTerrain.defines, false);
  assert.equal(lowTerrain.preprocessedFragment.includes('mvxTriplanarNoise2'), false);
  assert.equal(lowTerrain.preprocessedFragment.includes('mvxNoise2'), false);
  assert.equal(lowTerrain.preprocessedFragment.includes('dFdx( mvxReliefH )'), false);
  assert.equal(lowTerrain.preprocessedFragment.includes('uSeasonWeights'), false);
  assert.equal(lowTerrain.metrics.fragmentNoiseCalls, 0);

  // MEDIUM (default): bounded terrain blending + near-field normals, ZERO 3-plane triplanar micro-relief
  assert.equal(medTerrain.defines.SHADER_QUALITY_TIER_MEDIUM, 1);
  assert.equal(medTerrain.defines.TERRAIN_BOUNDED_BLENDING, 1);
  assert.equal(medTerrain.defines.TERRAIN_NEAR_NORMALS, 1);
  assert.equal('USE_TRIPLANAR_MICRO_RELIEF' in medTerrain.defines, false);
  assert.equal(medTerrain.preprocessedFragment.includes('mvxNoise2'), true);
  assert.equal(medTerrain.preprocessedFragment.includes('dFdx( mvxReliefH )'), true);
  assert.equal(medTerrain.preprocessedFragment.includes('mvxTriplanarNoise2'), false);
  assert.equal(medTerrain.preprocessedFragment.includes('mvxMortar'), false);

  // HIGH: conditional distance-faded triplanar micro-relief compiled IN
  assert.equal(highTerrain.defines.SHADER_QUALITY_TIER_HIGH, 1);
  assert.equal(highTerrain.defines.USE_TRIPLANAR_MICRO_RELIEF, 1);
  assert.equal(highTerrain.preprocessedFragment.includes('mvxTriplanarNoise2'), true);
  assert.equal(highTerrain.preprocessedFragment.includes('uMicroReliefEndM'), true);
  assert.equal(highTerrain.preprocessedFragment.includes('mvxMortar'), true);

  // HIGH distant chunk LOD: forces single-layer vertex-color path even on HIGH
  assert.equal(highDistant.defines.TERRAIN_SINGLE_LAYER, 1);
  assert.equal(highDistant.defines.TERRAIN_DISTANT_LOD, 1);
  assert.equal('USE_TRIPLANAR_MICRO_RELIEF' in highDistant.defines, false);
  assert.equal(highDistant.preprocessedFragment.includes('mvxTriplanarNoise2'), false);
  assert.equal(highDistant.metrics.fragmentNoiseCalls, 0);

  // Strictly increasing fragment ALU complexity LOW < MEDIUM < HIGH
  assert.ok(
    lowTerrain.metrics.estimatedFragmentAluScore < medTerrain.metrics.estimatedFragmentAluScore,
    `Expected LOW ALU (${lowTerrain.metrics.estimatedFragmentAluScore}) < MEDIUM ALU (${medTerrain.metrics.estimatedFragmentAluScore})`
  );
  assert.ok(
    medTerrain.metrics.estimatedFragmentAluScore < highTerrain.metrics.estimatedFragmentAluScore,
    `Expected MEDIUM ALU (${medTerrain.metrics.estimatedFragmentAluScore}) < HIGH ALU (${highTerrain.metrics.estimatedFragmentAluScore})`
  );

  // Verify MeshStandardMaterial onBeforeCompile live shader injection preserves STANDARD define and prunes dead branches
  const medMat = sys.terrain.getTerrainMaterial('MEDIUM');
  assert.equal(medMat.defines.STANDARD, '');
  const mockShader = {
    uniforms: {},
    vertexShader: '#include <common>\nvoid main() {\n#include <project_vertex>\n}',
    fragmentShader: [
      '#include <common>',
      'void main() {',
      '#include <color_fragment>',
      '#include <roughnessmap_fragment>',
      '#include <metalnessmap_fragment>',
      '#include <normal_fragment_maps>',
      '#include <aomap_fragment>',
      '#include <fog_fragment>',
      '}',
    ].join('\n'),
  };
  medMat.onBeforeCompile(mockShader);
  assert.equal(mockShader.fragmentShader.includes('mvxNoise2'), true);
  assert.equal(mockShader.fragmentShader.includes('mvxTriplanarNoise2'), false);
  assert.ok(mockShader.uniforms.uNearNormalEndM.value > 0);

  sys.disposeTierCache();
});

test('WP-01-03: statically compiles OUT Voronoi caustics, GGX, multi-layer water, waterfall foam & double rainbow on lower tiers', () => {
  const sys = createShaderSystem({ tier: 'MEDIUM' });

  const lowWater = sys.water.inspectVariant('LOW');
  const medWater = sys.water.inspectVariant('MEDIUM');
  const highWater = sys.water.inspectVariant('HIGH');

  // LOW: simplified stylized water only — expensive branches statically pruned
  assert.equal(lowWater.defines.WATER_SIMPLIFIED_STYLIZED, 1);
  assert.equal('USE_VORONOI_CAUSTICS' in lowWater.defines, false);
  assert.equal('USE_MULTI_LAYER_WATER' in lowWater.defines, false);
  assert.equal('WATER_SHORELINE_FOAM' in lowWater.defines, false);
  assert.equal('WATER_CAPILLARY_NORMALS' in lowWater.defines, false);
  assert.equal('WATER_ANISOTROPIC_GGX' in lowWater.defines, false);
  assert.equal('WATER_MAX_DYNAMIC_RIPPLES' in lowWater.defines, false);
  assert.equal(lowWater.preprocessedFragment.includes('wsVoronoiCaustics'), false);
  assert.equal(lowWater.preprocessedFragment.includes('wsEvalAnisoGGX'), false);
  assert.equal(lowWater.preprocessedFragment.includes('uDynamicRipples'), false);
  assert.equal(lowWater.preprocessedFragment.includes('uShoreFoamDepthThresholdM'), false);
  assert.equal(lowWater.metrics.fragmentLoops, 0);

  // MEDIUM (default): shoreline foam + capillary normals compiled IN, Voronoi caustics & GGX compiled OUT
  assert.equal(medWater.defines.WATER_SHORELINE_FOAM, 1);
  assert.equal(medWater.defines.WATER_CAPILLARY_NORMALS, 1);
  assert.equal(medWater.defines.WATER_MAX_DYNAMIC_RIPPLES, 4);
  assert.equal('USE_VORONOI_CAUSTICS' in medWater.defines, false);
  assert.equal('USE_MULTI_LAYER_WATER' in medWater.defines, false);
  assert.equal('WATER_ANISOTROPIC_GGX' in medWater.defines, false);
  assert.equal(medWater.preprocessedFragment.includes('uShoreFoamDepthThresholdM'), true);
  assert.equal(medWater.preprocessedFragment.includes('wsVoronoiCaustics'), false);
  assert.equal(medWater.preprocessedFragment.includes('wsEvalAnisoGGX'), false);

  // HIGH: distance-faded Voronoi caustics + anisotropic GGX + multi-layer water compiled IN
  assert.equal(highWater.defines.USE_VORONOI_CAUSTICS, 1);
  assert.equal(highWater.defines.USE_MULTI_LAYER_WATER, 1);
  assert.equal(highWater.defines.WATER_ANISOTROPIC_GGX, 1);
  assert.equal(highWater.defines.WATER_MAX_DYNAMIC_RIPPLES, 8);
  assert.equal(highWater.preprocessedFragment.includes('wsVoronoiCaustics'), true);
  assert.equal(highWater.preprocessedFragment.includes('uCausticsFadeEndM'), true);
  assert.equal(highWater.preprocessedFragment.includes('wsEvalAnisoGGX'), true);

  // Strictly increasing water fragment ALU: LOW < MEDIUM < HIGH
  assert.ok(lowWater.metrics.estimatedFragmentAluScore < medWater.metrics.estimatedFragmentAluScore);
  assert.ok(medWater.metrics.estimatedFragmentAluScore < highWater.metrics.estimatedFragmentAluScore);

  // Water material set layer count: 1 on LOW/MEDIUM, 4 on HIGH
  const lowSet = sys.water.createWaterMaterialSet('LOW');
  const medSet = sys.water.createWaterMaterialSet('MEDIUM');
  const highSet = sys.water.createWaterMaterialSet('HIGH');
  assert.equal(lowSet.activeLayerCount, 1);
  assert.equal(medSet.activeLayerCount, 1);
  assert.equal(highSet.activeLayerCount, 4);
  assert.equal(medSet.layer2SubsurfaceCausticsMaterial, null);
  assert.ok(highSet.layer1RiverbedMaterial && highSet.layer2SubsurfaceCausticsMaterial);

  // Waterfall foam pass pruned on LOW, active on MEDIUM & HIGH
  const lowWf = sys.water.inspectVariant('LOW', { materialRole: WATER_MATERIAL_ROLES.WATERFALL_CASCADE });
  const medWf = sys.water.inspectVariant('MEDIUM', { materialRole: WATER_MATERIAL_ROLES.WATERFALL_CASCADE });
  assert.equal('USE_WATERFALL_FOAM_PASS' in lowWf.defines, false);
  assert.equal(lowWf.preprocessedFragment.includes('wfNoise2'), false);
  assert.equal(medWf.defines.USE_WATERFALL_FOAM_PASS, 1);
  assert.equal(medWf.preprocessedFragment.includes('wfNoise2'), true);

  // Double rainbow secondary arc compiled OUT on MEDIUM, compiled IN on HIGH
  const medRb = sys.effects.inspectRainbowVariant('MEDIUM');
  const highRb = sys.effects.inspectRainbowVariant('HIGH');
  assert.equal('USE_DOUBLE_RAINBOW' in medRb.defines, false);
  assert.equal(medRb.preprocessedFragment.includes('uAlexanderDarkBandStrength'), false);
  assert.equal(highRb.defines.USE_DOUBLE_RAINBOW, 1);
  assert.equal(highRb.preprocessedFragment.includes('uAlexanderDarkBandStrength'), true);

  sys.disposeTierCache();
});

/* ============================================================================
 * 3. Independent Toggle Isolation for ALL 6 Features + A/B Audit Matrix
 * ========================================================================== */

test('WP-01-03: toggles all 6 shader features independently with strict bitmask & shader isolation', () => {
  const sys = createShaderSystem({ tier: 'MEDIUM' });
  const baseline = resolveShaderQualityConfig('MEDIUM');

  for (const key of SHADER_FEATURE_KEYS) {
    const bit = SHADER_FEATURE_BITS[key];
    const defineName = SHADER_FEATURE_DEFINES[key];

    const cfgOff = resolveShaderQualityConfig('MEDIUM', { [key]: false });
    const cfgOn = resolveShaderQualityConfig('MEDIUM', { [key]: true });

    // Exactly 1 bit differs between OFF and ON
    assert.equal(cfgOff.featureMask ^ cfgOn.featureMask, bit, `${key} toggle must flip exactly bit ${bit}`);
    assert.equal(defineName in cfgOff.defines, false, `${defineName} must be omitted when ${key}=false`);
    assert.equal(cfgOn.defines[defineName], 1, `${defineName} must equal 1 when ${key}=true`);

    // All other 5 features remain identical to MEDIUM baseline
    for (const other of SHADER_FEATURE_KEYS) {
      if (other === key) continue;
      assert.equal(cfgOff.features[other], baseline.features[other]);
      assert.equal(cfgOn.features[other], baseline.features[other]);
    }
  }

  // Targeted isolated shader / policy proof for each of the 6 features on MEDIUM:
  // 1) triplanarMicroRelief ON compiles IN mvxTriplanarNoise2 without enabling voronoiCaustics
  const medTriOn = sys.terrain.inspectVariant('MEDIUM', {
    featureOverrides: { triplanarMicroRelief: true },
  });
  const medTriWater = sys.water.inspectVariant('MEDIUM', {
    featureOverrides: { triplanarMicroRelief: true },
  });
  assert.equal(medTriOn.preprocessedFragment.includes('mvxTriplanarNoise2'), true);
  assert.equal(medTriWater.preprocessedFragment.includes('wsVoronoiCaustics'), false);

  // 2) multiLayerWater ON expands water set to 4 layers without enabling voronoiCaustics or triplanar
  const medMultiSet = sys.water.createWaterMaterialSet('MEDIUM', {
    featureOverrides: { multiLayerWater: true },
  });
  assert.equal(medMultiSet.activeLayerCount, 4);
  assert.equal('USE_VORONOI_CAUSTICS' in medMultiSet.surfaceMaterial.defines, false);

  // 3) voronoiCaustics ON compiles IN wsVoronoiCaustics on MEDIUM without enabling multiLayerWater
  const medVoronoi = sys.water.inspectVariant('MEDIUM', {
    featureOverrides: { voronoiCaustics: true },
  });
  assert.equal(medVoronoi.preprocessedFragment.includes('wsVoronoiCaustics'), true);
  assert.equal('USE_MULTI_LAYER_WATER' in medVoronoi.defines, false);

  // 4) waterfallFoamPass OFF compiles OUT wfNoise2 on MEDIUM while keeping shoreline foam intact
  const medNoWfFoam = sys.water.inspectVariant('MEDIUM', {
    materialRole: WATER_MATERIAL_ROLES.WATERFALL_CASCADE,
    featureOverrides: { waterfallFoamPass: false },
  });
  assert.equal(medNoWfFoam.preprocessedFragment.includes('wfNoise2'), false);

  // 5) doubleRainbow ON compiles IN secondary arc on MEDIUM without enabling bloom
  const medDr = sys.effects.inspectRainbowVariant('MEDIUM', {
    featureOverrides: { doubleRainbow: true },
  });
  assert.equal(medDr.preprocessedFragment.includes('uAlexanderDarkBandStrength'), true);
  assert.equal('USE_LOCAL_POST_BLOOM' in medDr.defines, false);

  // 6) localPostBloom ON enables restrained bloom on MEDIUM without enabling doubleRainbow
  const medBloomOn = evaluateBloomPolicy(
    { isSoftwareRenderer: false, hasExistingComposer: false },
    resolveShaderQualityConfig('MEDIUM', { localPostBloom: true })
  );
  assert.equal(medBloomOn.enabled, true);
  assert.equal(medBloomOn.shouldAllocateComposer, true);
  assert.ok(medBloomOn.threshold >= 0.95);

  // Per-effect A/B audit matrix covers all 6 features with positive measurable GPU deltas
  const matrix = buildEffectToggleAuditMatrix('MEDIUM');
  assert.equal(matrix.baseTier, 'MEDIUM');
  assert.equal(matrix.rows.length, 6);
  for (const row of matrix.rows) {
    assert.ok(row.gpuCostDelta > 0, `${row.featureKey} must report positive measurable gpuCostDelta`);
    assert.notEqual(row.offFeatureMaskHex, row.onFeatureMaskHex);
  }

  sys.disposeTierCache();
});

/* ============================================================================
 * 4. Clamped Specular / Fresnel / Foam Uniforms (Screenshot 01 & 09 White-Band Fix)
 * ========================================================================== */

test('WP-01-03: clamps water specular, Fresnel, and foam uniforms to prevent Screenshot 01/09 white-band blowouts', () => {
  const sys = createShaderSystem({ tier: 'MEDIUM' });

  const lowMat = sys.water.getWaterMaterial('LOW');
  const medMat = sys.water.getWaterMaterial('MEDIUM');
  const highMat = sys.water.getWaterMaterial('HIGH');
  const medWfMat = sys.water.getWaterfallMaterial('MEDIUM');

  // Verify explicit clamp uniforms on materials
  assert.ok(lowMat.uniforms.uMaxFresnel.value <= 0.45);
  assert.ok(medMat.uniforms.uMaxFresnel.value <= 0.55);
  assert.ok(medMat.uniforms.uMaxFoamMix.value <= 0.65);
  assert.ok(medMat.uniforms.uMaxFoamLuminance.value <= 0.85);
  assert.ok(medMat.uniforms.uMaxCombinedHdr.value < 0.93, 'MEDIUM water combined HDR must stay strictly below 0.93 bloom threshold');
  assert.ok(medWfMat.uniforms.uWaterfallMaxFoamMix.value <= 0.70);
  assert.ok(highMat.uniforms.uMaxSpecularHdr.value <= 0.85);
  assert.ok(highMat.uniforms.uMaxCombinedHdr.value <= 1.05);

  // Sweep worst-case Screenshot 01 (waterfall/river) & Screenshot 09 (grazing ocean horizon) angles
  const worstCaseSamples = [
    { label: 'screenshot09_grazing_horizon', ndotv: 0.03, ndoth: 0.999, rawFoam: 1.0, rawSunGlint: 2.5 },
    { label: 'screenshot01_river_oblique', ndotv: 0.14, ndoth: 0.995, rawFoam: 0.95, rawSunGlint: 2.2 },
    { label: 'screenshot01_plunge_noon', ndotv: 0.35, ndoth: 0.99, rawFoam: 1.0, rawSunGlint: 2.0 },
    { label: 'steep_sun_glint', ndotv: 0.55, ndoth: 1.0, rawFoam: 0.4, rawSunGlint: 2.5 },
  ];

  for (const sample of worstCaseSamples) {
    const medRes = evaluateWaterHighlightClamp(sample, 'MEDIUM');
    const highRes = evaluateWaterHighlightClamp(sample, 'HIGH');
    const lowRes = evaluateWaterHighlightClamp(sample, 'LOW');

    assert.equal(medRes.withinTierCeiling, true, `MEDIUM exceeded ceiling on ${sample.label}`);
    assert.equal(
      medRes.belowLegacyBloomThreshold,
      true,
      `MEDIUM water (${medRes.combinedHdrLuminance}) must stay below 0.93 bloom threshold on ${sample.label}`
    );
    assert.ok(
      medRes.combinedHdrLuminance < medRes.legacyUnclampedEstimate,
      `MEDIUM clamped (${medRes.combinedHdrLuminance}) must strictly reduce legacy blowout (${medRes.legacyUnclampedEstimate})`
    );
    assert.equal(highRes.withinTierCeiling, true, `HIGH exceeded controlled HDR ceiling on ${sample.label}`);
    assert.ok(highRes.clampedFresnel <= 0.60);
    assert.ok(lowRes.combinedHdrLuminance <= 0.88);
  }

  // Conditional Rainbow & Local Bloom policies prevent Screenshot 01 visual overcrowding
  const clearSkyRb = evaluateRainbowPolicy(
    { weatherId: 'clear', sunElevationDeg: 24, cloudCover: 0.15, distanceM: 45 },
    'MEDIUM'
  );
  assert.equal(clearSkyRb.renderPrimaryArc, false);
  assert.equal(clearSkyRb.reason, 'weather_condition_not_met');

  const noonSunshowerRb = evaluateRainbowPolicy(
    { weatherId: 'summer_sunshower_rainbow_mist', sunElevationDeg: 58, cloudCover: 0.2, distanceM: 45 },
    'HIGH'
  );
  assert.equal(noonSunshowerRb.renderPrimaryArc, false);
  assert.equal(noonSunshowerRb.reason, 'solar_elevation_out_of_optical_window');

  const medSunshowerRb = evaluateRainbowPolicy(
    { weatherId: 'summer_sunshower_rainbow_mist', sunElevationDeg: 24, cloudCover: 0.22, distanceM: 45, hasWaterfallSpray: true },
    'MEDIUM'
  );
  assert.equal(medSunshowerRb.renderPrimaryArc, true);
  assert.equal(medSunshowerRb.renderSecondaryArc, false, 'MEDIUM default must not crowd scene with double rainbow');
  assert.ok(medSunshowerRb.primaryOpacity <= 0.20);

  const highSunshowerRb = evaluateRainbowPolicy(
    { weatherId: 'summer_sunshower_rainbow_mist', sunElevationDeg: 24, cloudCover: 0.22, distanceM: 45, hasWaterfallSpray: true },
    'HIGH'
  );
  assert.equal(highSunshowerRb.renderPrimaryArc, true);
  assert.equal(highSunshowerRb.renderSecondaryArc, true);
  assert.ok(highSunshowerRb.primaryOpacity <= 0.24);

  // Waterfall range culling & bloom lazy composer policy
  const farWf = evaluateWaterfallPolicy({ cameraDistanceM: 180 }, 'MEDIUM');
  assert.equal(farWf.renderFoamPass, false);
  assert.equal(farWf.reason, 'beyond_max_range');

  const medBloom = evaluateBloomPolicy({ hasExistingComposer: true, isSoftwareRenderer: false }, 'MEDIUM');
  assert.equal(medBloom.enabled, false);
  assert.equal(medBloom.shouldReleaseComposer, true);

  const mockRenderer = {
    bloomPass: { enabled: true, threshold: 0.93, strength: 0.30, radius: 0.40 },
    renderer: { toneMappingExposure: 1.25 },
  };
  applyBloomPolicyToRenderer(mockRenderer, medBloom);
  assert.equal(mockRenderer.bloomPass.enabled, false);
  assert.ok(mockRenderer.renderer.toneMappingExposure <= 1.04);

  sys.disposeTierCache();
});

/* ============================================================================
 * 5. Material Cache Keyed by (tier, featureMask, materialRole) & Clean Disposal
 * ========================================================================== */

test('WP-01-03: caches materials by (tier, featureMask, materialRole) and disposes cleanly via disposeTierCache()', () => {
  const sys = createShaderSystem({ tier: 'MEDIUM' });
  const disposedNames = [];

  const attachDisposeSpy = (mat) => {
    const origDispose = mat.dispose.bind(mat);
    mat.dispose = () => {
      disposedNames.push(mat.name);
      return origDispose();
    };
  };

  // Request same (MEDIUM, defaultMask, terrain_voxel_pbr) twice -> strict instance reuse
  const t1 = sys.terrain.getTerrainMaterial('MEDIUM', { returnMetadata: true });
  const t2 = sys.terrain.getTerrainMaterial('MEDIUM', { returnMetadata: true });
  assert.strictEqual(t1.material, t2.material);
  assert.equal(t1.cacheHit, false);
  assert.equal(t2.cacheHit, true);
  assert.equal(t1.cacheKey, buildMaterialCacheKey('MEDIUM', t1.config.featureMask, TERRAIN_MATERIAL_ROLES.VOXEL_PBR));
  attachDisposeSpy(t1.material);

  // Different role -> distinct cached material
  const tDist = sys.terrain.getTerrainMaterial('MEDIUM', {
    materialRole: TERRAIN_MATERIAL_ROLES.DISTANT_CHUNK,
    returnMetadata: true,
  });
  assert.notStrictEqual(tDist.material, t1.material);
  assert.notEqual(tDist.material.customProgramCacheKey(), t1.material.customProgramCacheKey());
  attachDisposeSpy(tDist.material);

  // Different featureMask -> distinct cached material
  const tTri = sys.terrain.getTerrainMaterial('MEDIUM', {
    featureOverrides: { triplanarMicroRelief: true },
    returnMetadata: true,
  });
  assert.notStrictEqual(tTri.material, t1.material);
  attachDisposeSpy(tTri.material);

  // Populate LOW and HIGH water + rainbow materials
  const wLow = sys.water.getWaterMaterial('LOW');
  const wLowAgain = sys.water.getWaterMaterial('LOW');
  assert.strictEqual(wLow, wLowAgain);
  attachDisposeSpy(wLow);

  const wHigh = sys.water.getWaterMaterial('HIGH');
  const rbHigh = sys.effects.getRainbowMaterial('HIGH');
  attachDisposeSpy(wHigh);
  attachDisposeSpy(rbHigh);

  const statsBefore = sys.cache.getStats();
  assert.equal(statsBefore.activeCount, 6);
  assert.equal(statsBefore.hits, 2);
  assert.equal(statsBefore.byTier.LOW, 1);
  assert.equal(statsBefore.byTier.MEDIUM, 3);
  assert.equal(statsBefore.byTier.HIGH, 2);

  // Dispose ONLY LOW tier -> MEDIUM & HIGH remain cached
  const lowDispose = sys.disposeTierCache('LOW');
  assert.equal(lowDispose.targetTier, 'LOW');
  assert.equal(lowDispose.disposedCount, 1);
  assert.equal(lowDispose.remainingCount, 5);
  assert.equal(disposedNames.includes(wLow.name), true);
  assert.equal(disposedNames.includes(t1.material.name), false);

  // Re-requesting LOW after disposal creates a fresh instance
  const wLowFresh = sys.water.getWaterMaterial('LOW');
  assert.notStrictEqual(wLowFresh, wLow);
  attachDisposeSpy(wLowFresh);

  // Dispose ALL remaining cached materials cleanly
  const allDispose = sys.disposeTierCache();
  assert.equal(allDispose.targetTier, 'ALL');
  assert.equal(allDispose.disposedCount, 6);
  assert.equal(allDispose.remainingCount, 0);
  assert.equal(sys.cache.size, 0);
  assert.equal(sys.thrashGuard.getStats().protectedMaterialsCount, 0);
});

/* ============================================================================
 * 6. Compile-Thrash Guard: Frozen Defines & Zero Per-Frame Recompiles Redline
 * ========================================================================== */

test('WP-01-03: enforces frozen defines and catches per-frame define mutations & mid-frame recompiles', () => {
  const sys = createShaderSystem({ tier: 'MEDIUM', throwOnViolation: true });

  const terrainMat = sys.getTerrainMaterial();
  const waterMat = sys.getWaterMaterial();
  const wfMat = sys.getWaterfallMaterial();
  const rbMat = sys.getRainbowMaterial();

  // Every created material's defines object is strictly frozen
  for (const mat of [terrainMat, waterMat, wfMat, rbMat]) {
    assert.equal(Object.isFrozen(mat.defines), true, `${mat.name} defines must be frozen`);
  }

  // Simulate 120 clean render frames updating runtime uniforms ONLY (0 per-frame recompiles!)
  for (let frame = 0; frame < 120; frame++) {
    sys.beginFrame(frame);
    waterMat.uniforms.uTime.value = frame * 0.016;
    wfMat.uniforms.uTime.value = frame * 0.016;
    rbMat.uniforms.uTime.value = frame * 0.016;
    sys.evaluateEffects({
      weatherId: 'summer_sunshower_rainbow_mist',
      sunElevationDeg: 22,
      cameraDistanceM: 35,
    });
    sys.endFrame();
  }

  const cleanStats = sys.thrashGuard.getStats();
  assert.equal(cleanStats.perFrameDefineMutations, 0);
  assert.equal(cleanStats.perFrameRecompiles, 0);
  assert.equal(cleanStats.zeroPerFrameRecompiles, true);
  assert.equal(sys.thrashGuard.assertZeroPerFrameRecompiles(), true);

  // Explicit tier switch BETWEEN frames is allowed and cleanly tracked
  sys.setTier('HIGH');
  assert.equal(sys.controller.getTier(), 'HIGH');
  assert.equal(sys.thrashGuard.explicitTierSwitches, 1);
  assert.equal(sys.thrashGuard.perFrameRecompiles, 0);

  // Now enter a frame and verify EVERY illegal per-frame mutation / recompile is caught!
  sys.beginFrame(121);

  // 1) Mutating a key on material.defines mid-frame
  assert.throws(() => {
    waterMat.defines.USE_VORONOI_CAUSTICS = 1;
  }, ShaderCompileThrashError);

  // 2) Deleting a key on material.defines mid-frame
  assert.throws(() => {
    delete waterMat.defines.SHADER_QUALITY_LEVEL;
  }, ShaderCompileThrashError);

  // 3) Reassigning material.defines mid-frame
  assert.throws(() => {
    terrainMat.defines = { HACK: 1 };
  }, ShaderCompileThrashError);

  // 4) Triggering material.needsUpdate = true mid-frame
  assert.throws(() => {
    waterMat.needsUpdate = true;
  }, ShaderCompileThrashError);

  // 5) Switching tier mid-frame via controller.setTier()
  assert.throws(() => {
    sys.setTier('LOW');
  }, ShaderCompileThrashError);

  // 6) Toggling a feature mid-frame via controller.setFeatureToggle()
  assert.throws(() => {
    sys.setFeatureToggle('voronoiCaustics', false);
  }, ShaderCompileThrashError);

  sys.endFrame();

  // Original frozen defines remained intact despite mutation attempts
  assert.equal('USE_VORONOI_CAUSTICS' in waterMat.defines, false);
  assert.equal(waterMat.defines.SHADER_QUALITY_LEVEL, 1);

  const thrashStats = sys.thrashGuard.getStats();
  assert.ok(thrashStats.perFrameDefineMutations >= 3);
  assert.ok(thrashStats.perFrameRecompiles >= 6);
  assert.equal(thrashStats.zeroPerFrameRecompiles, false);
  assert.throws(() => sys.thrashGuard.assertZeroPerFrameRecompiles(), ShaderCompileThrashError);

  // Non-throwing mode still blocks mutation and increments guard counters
  const silentGuard = new ShaderCompileThrashGuard({ throwOnViolation: false });
  const silentSys = createShaderSystem({ tier: 'LOW', thrashGuard: silentGuard });
  const silentWater = silentSys.getWaterMaterial();
  silentSys.beginFrame(1);
  try {
    silentWater.defines.USE_VORONOI_CAUSTICS = 1;
  } catch {
    // Proxy returning false throws TypeError in strict ESM mode
  }
  silentWater.needsUpdate = true;
  silentSys.endFrame();
  assert.equal(silentGuard.perFrameDefineMutations, 1);
  assert.equal(silentGuard.perFrameRecompiles, 2);
  assert.equal('USE_VORONOI_CAUSTICS' in silentWater.defines, false);

  sys.disposeTierCache();
  silentSys.disposeTierCache();
});

/* ============================================================================
 * 7. Source Text Hygiene (Zero Emoji / Zero Spaced Middle-Dot)
 * ========================================================================== */

test('WP-01-03: all authored shader quality & factory modules pass contract text hygiene', () => {
  const files = [
    'src/engine/ShaderQuality.js',
    'src/engine/shaders/TerrainShaderFactory.js',
    'src/engine/shaders/WaterShaderFactory.js',
    'src/engine/shaders/EffectsShaderPolicy.js',
    'src/engine/shaders/index.js',
  ];
  for (const rel of files) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');
    const res = validateTextHygiene(content, rel);
    assert.equal(res.ok, true, `Text hygiene failed for ${rel}: ${JSON.stringify(res.errors)}`);
  }
});

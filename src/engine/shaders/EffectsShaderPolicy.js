/**
 * @file src/engine/shaders/EffectsShaderPolicy.js
 * WP-01-03 Atmospheric, Waterfall Foam/Mist, Conditional Double Rainbow, and Local
 * Post-Bloom Shader Policy & Cached Effect Material Factory.
 *
 * Addresses Screenshot 01 / P1-03 / P0-04 TA & GPU requirements:
 * - Conditional rainbow activation by weather, solar elevation, cloud cover, and visibility range.
 * - Static `#ifdef USE_DOUBLE_RAINBOW` compilation so secondary 51-deg rainbow & Alexander's
 *   dark band are compiled OUT when `doubleRainbow === false` (LOW & MEDIUM default).
 * - Local restrained Bloom (`threshold >= 0.95`, lazy composer allocation, disabled on LOW/MEDIUM
 *   by default) so clamped water highlights (`<= 0.92` on MEDIUM) never bloom into white bands.
 * - Independent measurable A/B audit matrix across all 6 WP-01-03 feature toggles.
 */

import * as THREE from 'three';
import {
  SHADER_QUALITY_TIERS,
  SHADER_FEATURE_KEYS,
  FEATURE_COST_DELTAS,
  buildStaticShaderDefines,
  resolveShaderQualityConfig,
  analyzeShaderVariantMetrics,
  ShaderMaterialCache,
  ShaderCompileThrashGuard,
} from '../ShaderQuality.js';
import { buildTerrainShaderSources, TERRAIN_MATERIAL_ROLES } from './TerrainShaderFactory.js';
import { buildWaterShaderSources, WATER_MATERIAL_ROLES } from './WaterShaderFactory.js';

export const EFFECTS_MATERIAL_ROLES = Object.freeze({
  RAINBOW_ARC: 'effects_rainbow_arc',
  WATERFALL_MIST: 'effects_waterfall_mist',
});

const SUNSHOWER_WEATHER_IDS = new Set([
  'summer_sunshower_rainbow_mist',
  'sunshower_rainbow',
  'sunshower_double_rainbow',
  'passing_shower',
  'sunshower',
  'rainbow_mist',
  'double_rainbow',
]);

/* ============================================================================
 * STATIC `#ifdef`-GUARDED RAINBOW SHADER TEMPLATE
 * ========================================================================== */

const RAINBOW_VERTEX_GLSL = /* glsl */ `
attribute float aRibbonLayer;
attribute float aSpectrumT;
attribute float aBandOpacityWeight;

varying vec2 vRainbowUv;
varying float vRibbonLayer;
varying float vSpectrumT;
varying float vBandOpacityWeight;
varying vec3 vWorldPos;
varying float vCamDist;

void main() {
  vRainbowUv = uv;
  vRibbonLayer = aRibbonLayer;
  vSpectrumT = aSpectrumT;
  vBandOpacityWeight = aBandOpacityWeight;
  vec4 worldPos4 = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos4.xyz;
  vCamDist = length(cameraPosition - worldPos4.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos4;
}
`;

const RAINBOW_FRAGMENT_GLSL = /* glsl */ `
uniform float uOpacity;
uniform float uMaxOpacity;
uniform float uHorizonY;
uniform float uHorizonFeatherLow;
uniform float uValleyMistSpanM;
uniform float uCloudCover;
uniform float uFogDensity;
uniform vec3 uFogColor;
uniform vec3 uSunColor;
uniform float uTime;

#ifdef USE_DOUBLE_RAINBOW
uniform float uSecondaryOpacityScale;
uniform float uAlexanderDarkBandStrength;
#endif

varying vec2 vRainbowUv;
varying float vRibbonLayer;
varying float vSpectrumT;
varying float vBandOpacityWeight;
varying vec3 vWorldPos;
varying float vCamDist;

vec3 rbSampleSpectrum(float tIn) {
  float s = clamp(tIn, 0.0, 1.0);
  vec3 c = 0.56 + 0.44 * cos(6.2831853 * (vec3(0.00, 0.33, 0.67) + s * 0.80));
  return clamp(c, vec3(0.06), vec3(0.95));
}

void main() {
  if (uOpacity <= 0.002) discard;

  float arcFeather = smoothstep(0.0, 0.18, vRainbowUv.x) * (1.0 - smoothstep(0.82, 1.0, vRainbowUv.x));
  float elevAboveHorizon = vWorldPos.y - uHorizonY;
  float hNorm = clamp((elevAboveHorizon - uHorizonFeatherLow) / max(8.0, uValleyMistSpanM), 0.0, 1.0);
  float quinticFoot = hNorm * hNorm * hNorm * (hNorm * (hNorm * 6.0 - 15.0) + 10.0);
  float cloudAtten = 1.0 - smoothstep(0.35, 0.78, uCloudCover) * 0.72;
  float fogAtten = exp(-uFogDensity * vCamDist * 0.35);

#ifdef USE_DOUBLE_RAINBOW
  // HIGH (or explicit doubleRainbow toggle): Primary 42-deg + reversed secondary 51-deg + Alexander band
  bool isSecondary = vRibbonLayer > 0.5 && vRibbonLayer < 1.5;
  bool isDarkBand = vRibbonLayer >= 1.5;
  float specT = isSecondary ? (1.0 - vSpectrumT) : vSpectrumT;
  vec3 specCol = mix(rbSampleSpectrum(specT), uSunColor, 0.22);
  float layerWeight = isDarkBand
    ? (uAlexanderDarkBandStrength * 0.55)
    : (isSecondary ? uSecondaryOpacityScale : 1.0);
  vec3 outCol = isDarkBand ? (uFogColor * 0.62) : specCol;
  float rawAlpha = uOpacity * layerWeight * vBandOpacityWeight * arcFeather * quinticFoot * cloudAtten * fogAtten;
  float outAlpha = clamp(rawAlpha, 0.0, uMaxOpacity);
#else
  // MEDIUM / LOW: Single primary arc only; secondary rainbow & Alexander band statically compiled OUT
  if (vRibbonLayer > 0.5) discard;
  vec3 outCol = mix(rbSampleSpectrum(vSpectrumT), uSunColor, 0.22);
  float rawAlpha = uOpacity * vBandOpacityWeight * arcFeather * quinticFoot * cloudAtten * fogAtten;
  float outAlpha = clamp(rawAlpha, 0.0, uMaxOpacity);
#endif

  outCol = mix(outCol, uFogColor, clamp(1.0 - fogAtten, 0.0, 0.75));
  gl_FragColor = vec4(outCol, outAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/* ============================================================================
 * PURE POLICY EVALUATORS (NO PER-FRAME DEFINE MUTATION)
 * ========================================================================== */

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Evaluate waterfall foam / mist / splash pass eligibility and highlight clamps.
 */
export function evaluateWaterfallPolicy(context = {}, tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM) {
  const resolved = resolveShaderQualityConfig(tierOrConfig);
  const wf = resolved.effects.waterfall;

  const cameraDistanceM = Number.isFinite(Number(context.cameraDistanceM))
    ? Math.max(0, Number(context.cameraDistanceM))
    : 20.0;
  const inFrustum = context.inFrustum !== false;

  if (!inFrustum) {
    return Object.freeze({
      tier: resolved.tier,
      enabled: false,
      renderFoamPass: false,
      renderMistCloud: false,
      renderSplashSheath: false,
      maxFoamMix: wf.maxFoamMix,
      maxFoamLuminance: wf.maxFoamLuminance,
      mistOpacityScale: 0.0,
      distanceFade: 0.0,
      reason: 'out_of_frustum',
    });
  }

  if (cameraDistanceM > wf.maxRangeM) {
    return Object.freeze({
      tier: resolved.tier,
      enabled: true,
      renderFoamPass: false,
      renderMistCloud: false,
      renderSplashSheath: false,
      maxFoamMix: wf.maxFoamMix,
      maxFoamLuminance: wf.maxFoamLuminance,
      mistOpacityScale: 0.0,
      distanceFade: 0.0,
      reason: 'beyond_max_range',
    });
  }

  const fadeStart = wf.maxRangeM * 0.65;
  const distanceFade =
    cameraDistanceM <= fadeStart
      ? 1.0
      : clamp(1.0 - (cameraDistanceM - fadeStart) / Math.max(1.0, wf.maxRangeM - fadeStart), 0.0, 1.0);

  const renderFoamPass = resolved.features.waterfallFoamPass === true;
  const renderMistCloud = renderFoamPass && wf.enableMistCloud === true && distanceFade > 0.05;
  const renderSplashSheath = renderFoamPass && wf.enableSplashSheath === true && distanceFade > 0.25;

  return Object.freeze({
    tier: resolved.tier,
    enabled: true,
    renderFoamPass,
    renderMistCloud,
    renderSplashSheath,
    maxFoamMix: wf.maxFoamMix,
    maxFoamLuminance: wf.maxFoamLuminance,
    mistOpacityScale: renderMistCloud ? Number((0.46 * distanceFade).toFixed(4)) : 0.0,
    distanceFade: Number(distanceFade.toFixed(4)),
    reason: renderFoamPass ? 'active' : 'foam_pass_disabled_by_quality',
  });
}

/**
 * Evaluate conditional rainbow / double-rainbow activation by weather, solar angle,
 * cloud cover, hostile gloom, and visibility range (Screenshot 01 clutter fix).
 */
export function evaluateRainbowPolicy(context = {}, tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM) {
  const resolved = resolveShaderQualityConfig(tierOrConfig);
  const rb = resolved.effects.rainbow;

  const weatherId = String(context.weatherId || 'clear').trim().toLowerCase();
  const hasSunshowerWeather = SUNSHOWER_WEATHER_IDS.has(weatherId) || context.postRainMist === true;
  const hasWaterfallSpray = context.hasWaterfallSpray === true;
  const sunElevationDeg = Number.isFinite(Number(context.sunElevationDeg))
    ? Number(context.sunElevationDeg)
    : 24.0;
  const cloudCover = clamp(Number(context.cloudCover ?? 0.25), 0.0, 1.0);
  const hostileGloom = clamp(Number(context.hostileGloom ?? 0.0), 0.0, 1.0);
  const distanceM = Number.isFinite(Number(context.distanceM))
    ? Math.max(0, Number(context.distanceM))
    : 60.0;
  const inFrustum = context.inFrustum !== false;

  const disabledResult = (reason) =>
    Object.freeze({
      tier: resolved.tier,
      renderPrimaryArc: false,
      renderSecondaryArc: false,
      primaryOpacity: 0.0,
      secondaryOpacity: 0.0,
      mistRainbowStrength: 0.0,
      reason,
    });

  if (!rb.enabled) return disabledResult('disabled_by_tier');
  if (!inFrustum) return disabledResult('out_of_frustum');
  if (distanceM > rb.maxRangeM) return disabledResult('beyond_max_range');
  if (hostileGloom >= 0.65) return disabledResult('suppressed_by_hostile_gloom');
  if (sunElevationDeg < rb.minSunElevationDeg || sunElevationDeg > rb.maxSunElevationDeg) {
    return disabledResult('solar_elevation_out_of_optical_window');
  }
  if (cloudCover > rb.maxCloudCover) return disabledResult('cloud_cover_too_dense');
  if (rb.requireSunshowerWeather && !hasSunshowerWeather && !hasWaterfallSpray) {
    return disabledResult('weather_condition_not_met');
  }

  // Smooth elevation & cloud attenuation
  const midElev = 0.5 * (rb.minSunElevationDeg + rb.maxSunElevationDeg);
  const halfSpan = Math.max(1.0, 0.5 * (rb.maxSunElevationDeg - rb.minSunElevationDeg));
  const elevFactor = clamp(1.0 - Math.abs(sunElevationDeg - midElev) / (halfSpan * 1.15), 0.25, 1.0);
  const cloudFactor = clamp(1.0 - cloudCover / Math.max(0.01, rb.maxCloudCover) * 0.55, 0.25, 1.0);
  const gloomFactor = 1.0 - hostileGloom * 0.85;
  const distFactor = clamp(1.0 - Math.max(0, distanceM - rb.maxRangeM * 0.65) / Math.max(1.0, rb.maxRangeM * 0.35), 0.0, 1.0);

  const primaryOpacity = Number(
    clamp(rb.maxOpacity * elevFactor * cloudFactor * gloomFactor * distFactor, 0.0, rb.maxOpacity).toFixed(4)
  );
  const allowSecondary = resolved.features.doubleRainbow === true && rb.allowSecondaryArc === true && hasSunshowerWeather;
  const secondaryOpacity = allowSecondary
    ? Number((primaryOpacity * rb.secondaryOpacityScale).toFixed(4))
    : 0.0;
  const mistRainbowStrength = hasWaterfallSpray
    ? Number(clamp(primaryOpacity * 1.65, 0.0, 0.34).toFixed(4))
    : 0.0;

  return Object.freeze({
    tier: resolved.tier,
    renderPrimaryArc: primaryOpacity > 0.004,
    renderSecondaryArc: secondaryOpacity > 0.004,
    primaryOpacity,
    secondaryOpacity,
    mistRainbowStrength,
    reason: allowSecondary ? 'sunshower_double_rainbow' : 'conditional_primary_rainbow',
  });
}

/**
 * Evaluate local post-processing Bloom policy (P0-04 lazy composer + anti-whiteout ceiling).
 */
export function evaluateBloomPolicy(context = {}, tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM) {
  const resolved = resolveShaderQualityConfig(tierOrConfig);
  const bl = resolved.effects.bloom;

  const isSoftwareRenderer = context.isSoftwareRenderer === true;
  const cameraTrauma = clamp(Number(context.cameraTrauma ?? 0.0), 0.0, 1.0);
  const hasExistingComposer = context.hasExistingComposer === true;

  const enabled = resolved.features.localPostBloom === true && !isSoftwareRenderer;

  if (!enabled) {
    return Object.freeze({
      tier: resolved.tier,
      enabled: false,
      shouldAllocateComposer: false,
      shouldReleaseComposer: hasExistingComposer && bl.lazyComposer === true,
      threshold: bl.threshold,
      strength: 0.0,
      radius: 0.0,
      exposureClamp: Object.freeze([...bl.exposureClamp]),
      maxLocalIntensity: 0.0,
      reason: isSoftwareRenderer ? 'disabled_software_renderer' : 'disabled_by_shader_quality',
    });
  }

  const traumaKick = cameraTrauma * 0.06;
  const effectiveStrength = Number(clamp(bl.strength + traumaKick, 0.0, bl.maxStrengthWithTrauma).toFixed(4));
  // Enforce threshold >= 0.95 so clamped MEDIUM/HIGH water highlights stay free of bloom white bands
  const safeThreshold = Math.max(0.95, bl.threshold);

  return Object.freeze({
    tier: resolved.tier,
    enabled: true,
    shouldAllocateComposer: !hasExistingComposer,
    shouldReleaseComposer: false,
    threshold: safeThreshold,
    strength: effectiveStrength,
    radius: bl.radius,
    exposureClamp: Object.freeze([...bl.exposureClamp]),
    maxLocalIntensity: bl.maxStrengthWithTrauma,
    reason: 'active_local_bloom',
  });
}

/**
 * Evaluate aurora visibility policy (night-only, clear-sky, non-LOW tier).
 */
export function evaluateAuroraPolicy(context = {}, tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM) {
  const resolved = resolveShaderQualityConfig(tierOrConfig);
  const au = resolved.effects.aurora;
  const nightFactor = clamp(Number(context.nightFactor ?? 0.0), 0.0, 1.0);
  const cloudCover = clamp(Number(context.cloudCover ?? 0.25), 0.0, 1.0);

  if (!au.enabled || nightFactor < 0.35 || cloudCover > 0.72) {
    return Object.freeze({
      tier: resolved.tier,
      enabled: false,
      opacity: 0.0,
      reason: !au.enabled ? 'disabled_by_tier' : nightFactor < 0.35 ? 'daytime' : 'overcast',
    });
  }

  const opacity = Number(
    clamp(au.maxOpacity * ((nightFactor - 0.35) / 0.65) * (1.0 - cloudCover * 0.65), 0.0, au.maxOpacity).toFixed(4)
  );
  return Object.freeze({
    tier: resolved.tier,
    enabled: opacity > 0.01,
    opacity,
    reason: 'active_nocturnal_aurora',
  });
}

export function evaluateEffectsFramePolicy(context = {}, tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM) {
  const resolved = resolveShaderQualityConfig(tierOrConfig);
  return Object.freeze({
    tier: resolved.tier,
    featureMask: resolved.featureMask,
    waterfall: evaluateWaterfallPolicy(context.waterfall || context, resolved),
    rainbow: evaluateRainbowPolicy(context.rainbow || context, resolved),
    bloom: evaluateBloomPolicy(context.bloom || context, resolved),
    aurora: evaluateAuroraPolicy(context.aurora || context, resolved),
  });
}

/**
 * Safe adapter to apply evaluated bloom policy to a SceneRenderer3D-like object.
 */
export function applyBloomPolicyToRenderer(rendererLike, bloomPolicy) {
  if (!rendererLike || !bloomPolicy) return { applied: false };
  if (rendererLike.bloomPass) {
    rendererLike.bloomPass.enabled = Boolean(bloomPolicy.enabled);
    rendererLike.bloomPass.threshold = bloomPolicy.threshold;
    rendererLike.bloomPass.strength = bloomPolicy.strength;
    rendererLike.bloomPass.radius = bloomPolicy.radius;
  }
  if (rendererLike.renderer && typeof rendererLike.renderer.toneMappingExposure === 'number') {
    const [minExp, maxExp] = bloomPolicy.exposureClamp;
    rendererLike.renderer.toneMappingExposure = clamp(
      rendererLike.renderer.toneMappingExposure,
      minExp,
      maxExp
    );
  }
  return {
    applied: true,
    bloomEnabled: Boolean(bloomPolicy.enabled),
    shouldReleaseComposer: Boolean(bloomPolicy.shouldReleaseComposer),
  };
}

/* ============================================================================
 * RAINBOW SHADER BUILDER & EFFECTS POLICY CLASS
 * ========================================================================== */

export function buildRainbowDefines(config) {
  const resolved = resolveShaderQualityConfig(config);
  const extra = resolved.effects.rainbow.allowPrimaryArc ? { EFFECT_RAINBOW_PRIMARY: 1 } : {};
  return buildStaticShaderDefines(resolved.tier, resolved.features, extra);
}

export function buildRainbowShaderSources(config) {
  const resolved = resolveShaderQualityConfig(config);
  const defines = buildRainbowDefines(resolved);
  const metrics = analyzeShaderVariantMetrics(RAINBOW_VERTEX_GLSL, RAINBOW_FRAGMENT_GLSL, defines);

  return Object.freeze({
    tier: resolved.tier,
    featureMask: resolved.featureMask,
    materialRole: EFFECTS_MATERIAL_ROLES.RAINBOW_ARC,
    defines,
    vertexTemplate: RAINBOW_VERTEX_GLSL,
    fragmentTemplate: RAINBOW_FRAGMENT_GLSL,
    preprocessedVertex: metrics.preprocessedVertex,
    preprocessedFragment: metrics.preprocessedFragment,
    metrics,
  });
}

export class EffectsShaderPolicy {
  constructor(options = {}) {
    this.thrashGuard = options.thrashGuard || new ShaderCompileThrashGuard({
      throwOnViolation: options.throwOnViolation !== false,
    });
    this.cache = options.cache || new ShaderMaterialCache({ thrashGuard: this.thrashGuard });
  }

  getRainbowMaterial(tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM, options = {}) {
    const resolved = resolveShaderQualityConfig(tierOrConfig, options.featureOverrides || null);
    const materialRole = EFFECTS_MATERIAL_ROLES.RAINBOW_ARC;

    const { material, cacheKey, cacheHit } = this.cache.getOrCreate({
      tier: resolved.tier,
      featureMask: resolved.featureMask,
      materialRole,
      create: ({ cacheKey: key }) => {
        const sources = buildRainbowShaderSources(resolved);
        const rb = resolved.effects.rainbow;
        const uniforms = {
          uOpacity: { value: 0.0 },
          uMaxOpacity: { value: rb.maxOpacity },
          uSecondaryOpacityScale: { value: rb.secondaryOpacityScale },
          uAlexanderDarkBandStrength: { value: resolved.features.doubleRainbow ? 0.12 : 0.0 },
          uHorizonY: { value: 0.0 },
          uHorizonFeatherLow: { value: 2.0 },
          uValleyMistSpanM: { value: 26.0 },
          uCloudCover: { value: 0.25 },
          uFogDensity: { value: 0.00085 },
          uFogColor: { value: new THREE.Color('#8bb6de') },
          uSunColor: { value: new THREE.Color('#fff2d6') },
          uTime: { value: 0.0 },
        };

        const mat = new THREE.ShaderMaterial({
          name: `WP0103_${key}`,
          uniforms,
          vertexShader: sources.preprocessedVertex,
          fragmentShader: sources.preprocessedFragment,
          transparent: true,
          depthWrite: false,
          depthTest: true,
          side: THREE.DoubleSide,
          blending: THREE.NormalBlending,
          fog: false,
        });

        mat.customProgramCacheKey = () => `wp0103-effects-${key}`;
        mat.userData = mat.userData || {};
        mat.userData.shaderQualityTier = resolved.tier;
        mat.userData.shaderFeatureMask = resolved.featureMask;
        mat.userData.shaderRole = materialRole;
        mat.userData.shaderCacheKey = key;
        mat.userData.shaderSources = sources;

        this.thrashGuard.protectMaterial(mat, sources.defines, {
          name: mat.name,
          cacheKey: key,
          tier: resolved.tier,
          featureMask: resolved.featureMask,
          materialRole,
        });

        return mat;
      },
    });

    if (options.returnMetadata === true) {
      return { material, cacheKey, cacheHit, config: resolved };
    }
    return material;
  }

  inspectRainbowVariant(tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM, options = {}) {
    const resolved = resolveShaderQualityConfig(tierOrConfig, options.featureOverrides || null);
    return buildRainbowShaderSources(resolved);
  }

  evaluateWaterfall(context, tierOrConfig) {
    return evaluateWaterfallPolicy(context, tierOrConfig);
  }

  evaluateRainbow(context, tierOrConfig) {
    return evaluateRainbowPolicy(context, tierOrConfig);
  }

  evaluateBloom(context, tierOrConfig) {
    return evaluateBloomPolicy(context, tierOrConfig);
  }

  evaluateAurora(context, tierOrConfig) {
    return evaluateAuroraPolicy(context, tierOrConfig);
  }

  evaluateAll(context, tierOrConfig) {
    return evaluateEffectsFramePolicy(context, tierOrConfig);
  }

  disposeTierCache(tier = null) {
    return this.cache.disposeTierCache(tier);
  }

  getCacheStats() {
    return this.cache.getStats();
  }
}

export function createEffectsShaderPolicy(options = {}) {
  return new EffectsShaderPolicy(options);
}

/* ============================================================================
 * MEASURABLE PER-EFFECT A/B AUDIT MATRIX (WP-01-03 ACCEPTANCE DIAGNOSTIC)
 * ========================================================================== */

/**
 * Generates a reproducible per-effect shader complexity & GPU/CPU cost comparison
 * matrix by toggling each of the 6 independent features OFF vs ON on a given tier.
 */
export function buildEffectToggleAuditMatrix(baseTier = SHADER_QUALITY_TIERS.MEDIUM) {
  const baseline = resolveShaderQualityConfig(baseTier);
  const rows = [];

  for (const featureKey of SHADER_FEATURE_KEYS) {
    const offCfg = resolveShaderQualityConfig(baseTier, { [featureKey]: false });
    const onCfg = resolveShaderQualityConfig(baseTier, { [featureKey]: true });

    const terrainOff = buildTerrainShaderSources(offCfg, TERRAIN_MATERIAL_ROLES.VOXEL_PBR);
    const terrainOn = buildTerrainShaderSources(onCfg, TERRAIN_MATERIAL_ROLES.VOXEL_PBR);
    const waterOff = buildWaterShaderSources(offCfg, WATER_MATERIAL_ROLES.RIVER_SURFACE);
    const waterOn = buildWaterShaderSources(onCfg, WATER_MATERIAL_ROLES.RIVER_SURFACE);
    const wfOff = buildWaterShaderSources(offCfg, WATER_MATERIAL_ROLES.WATERFALL_CASCADE);
    const wfOn = buildWaterShaderSources(onCfg, WATER_MATERIAL_ROLES.WATERFALL_CASCADE);
    const rbOff = buildRainbowShaderSources(offCfg);
    const rbOn = buildRainbowShaderSources(onCfg);

    const totalAluOff =
      terrainOff.metrics.estimatedFragmentAluScore +
      waterOff.metrics.estimatedFragmentAluScore +
      wfOff.metrics.estimatedFragmentAluScore +
      rbOff.metrics.estimatedFragmentAluScore;
    const totalAluOn =
      terrainOn.metrics.estimatedFragmentAluScore +
      waterOn.metrics.estimatedFragmentAluScore +
      wfOn.metrics.estimatedFragmentAluScore +
      rbOn.metrics.estimatedFragmentAluScore;

    rows.push(
      Object.freeze({
        featureKey,
        defaultEnabledOnTier: baseline.features[featureKey],
        shaderPass: FEATURE_COST_DELTAS[featureKey].shaderPass,
        offFeatureMaskHex: offCfg.featureMaskHex,
        onFeatureMaskHex: onCfg.featureMaskHex,
        aluScoreOff: totalAluOff,
        aluScoreOn: totalAluOn,
        aluDelta: totalAluOn - totalAluOff,
        waterLayersOff: offCfg.water.maxLayers,
        waterLayersOn: onCfg.water.maxLayers,
        bloomEnabledOff: offCfg.effects.bloom.enabled,
        bloomEnabledOn: onCfg.effects.bloom.enabled,
        gpuCostDelta: Number((onCfg.costProfile.relativeGpuCost - offCfg.costProfile.relativeGpuCost).toFixed(4)),
        cpuCostDelta: Number((onCfg.costProfile.relativeCpuCost - offCfg.costProfile.relativeCpuCost).toFixed(4)),
      })
    );
  }

  return Object.freeze({
    baseTier: baseline.tier,
    performanceTier: baseline.performanceTier,
    baselineFeatureMaskHex: baseline.featureMaskHex,
    rows: Object.freeze(rows),
  });
}

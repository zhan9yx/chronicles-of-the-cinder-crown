/**
 * @file src/engine/ShaderQuality.js
 * WP-01-03 Shader Quality Tiers, Independent Feature Toggles, Static Preprocessor
 * Define Builder, Material Cache, and Per-Frame Compile-Thrash Guard.
 *
 * Redline contract:
 * - Shader `defines` are frozen at material creation / explicit tier switch ONLY.
 * - Per-frame mutation of `material.defines` or triggering `material.needsUpdate = true`
 *   during a frame tick is strictly forbidden and intercepted by ShaderCompileThrashGuard.
 * - Disabled quality branches MUST be omitted from `defines` so GLSL `#ifdef` compiles
 *   them out statically (never left behind runtime `if` branches).
 */

/**
 * Canonical shader quality tier enum.
 * Maps to src/contracts/Performance.d.ts QualityTier ('low' | 'standard' | 'high').
 */
export const SHADER_QUALITY_TIERS = Object.freeze({
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
});

export const DEFAULT_SHADER_QUALITY_TIER = SHADER_QUALITY_TIERS.MEDIUM;

/**
 * Six independent measurable shader feature toggles required by WP-01-03.
 */
export const SHADER_FEATURE_KEYS = Object.freeze([
  'triplanarMicroRelief',
  'multiLayerWater',
  'voronoiCaustics',
  'waterfallFoamPass',
  'doubleRainbow',
  'localPostBloom',
]);

export const SHADER_FEATURE_BITS = Object.freeze({
  triplanarMicroRelief: 1 << 0,
  multiLayerWater: 1 << 1,
  voronoiCaustics: 1 << 2,
  waterfallFoamPass: 1 << 3,
  doubleRainbow: 1 << 4,
  localPostBloom: 1 << 5,
});

export const SHADER_FEATURE_DEFINES = Object.freeze({
  triplanarMicroRelief: 'USE_TRIPLANAR_MICRO_RELIEF',
  multiLayerWater: 'USE_MULTI_LAYER_WATER',
  voronoiCaustics: 'USE_VORONOI_CAUSTICS',
  waterfallFoamPass: 'USE_WATERFALL_FOAM_PASS',
  doubleRainbow: 'USE_DOUBLE_RAINBOW',
  localPostBloom: 'USE_LOCAL_POST_BLOOM',
});

/**
 * Complete registry of static preprocessor macros owned by WP-01-03 shader factories.
 * Used by preprocessGlslWithDefines() to evaluate tier/feature `#ifdef` blocks while
 * preserving Three.js engine built-in directives (USE_FOG, USE_INSTANCING, etc.).
 */
export const KNOWN_SHADER_QUALITY_MACROS = Object.freeze([
  'SHADER_QUALITY_TIER_LOW',
  'SHADER_QUALITY_TIER_MEDIUM',
  'SHADER_QUALITY_TIER_HIGH',
  'SHADER_QUALITY_LEVEL',
  'USE_TRIPLANAR_MICRO_RELIEF',
  'USE_MULTI_LAYER_WATER',
  'USE_VORONOI_CAUSTICS',
  'USE_WATERFALL_FOAM_PASS',
  'USE_DOUBLE_RAINBOW',
  'USE_LOCAL_POST_BLOOM',
  'TERRAIN_SINGLE_LAYER',
  'TERRAIN_BOUNDED_BLENDING',
  'TERRAIN_NEAR_NORMALS',
  'TERRAIN_DISTANT_LOD',
  'TERRAIN_VOXEL_BEVEL',
  'TERRAIN_SUBSURFACE_WRAP',
  'WATER_SIMPLIFIED_STYLIZED',
  'WATER_BOUNDED_SURFACE',
  'WATER_CLAMPED_SPECULAR',
  'WATER_SHORELINE_FOAM',
  'WATER_CAPILLARY_NORMALS',
  'WATER_ANISOTROPIC_GGX',
  'WATER_DYNAMIC_RIPPLES',
  'WATER_MAX_DYNAMIC_RIPPLES',
  'WATER_DEPTH_ABSORPTION',
  'EFFECT_RAINBOW_PRIMARY',
]);

function deepFreeze(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  Object.freeze(obj);
  for (const value of Object.values(obj)) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      deepFreeze(value);
    }
  }
  return obj;
}

/**
 * Immutable shader quality presets (LOW, MEDIUM default, HIGH).
 * Water specular/foam ceilings on MEDIUM & HIGH explicitly eliminate Screenshot 01
 * and Screenshot 09 blown-out white horizontal bands and washed-out waterfall highlights.
 */
export const SHADER_QUALITY_PRESETS = deepFreeze({
  LOW: {
    tier: SHADER_QUALITY_TIERS.LOW,
    level: 0,
    performanceTier: 'low',
    features: {
      triplanarMicroRelief: false,
      multiLayerWater: false,
      voronoiCaustics: false,
      waterfallFoamPass: false,
      doubleRainbow: false,
      localPostBloom: false,
    },
    terrain: {
      mode: 'single_layer',
      maxBlendLayers: 1,
      enableNearFieldNormals: false,
      nearNormalStartM: 0.0,
      nearNormalEndM: 0.0,
      microReliefStartM: 0.0,
      microReliefEndM: 0.0,
      microTextureStrength: 0.0,
      enableVoxelBevelKerf: false,
      enableSeasonalWeatherBlend: false,
      enableSubsurfaceWrap: false,
      brightStoneDamp: 0.14,
    },
    water: {
      mode: 'simplified_stylized',
      maxLayers: 1,
      enableFourLayerFocalOnly: false,
      enableShorelineFoam: false,
      enableCapillaryNormals: false,
      enableAnisotropicGGX: false,
      enableDynamicRipples: false,
      maxDynamicRipples: 0,
      causticsFadeStartM: 0.0,
      causticsFadeEndM: 0.0,
      causticsMaxDepthM: 0.0,
      specularClamp: {
        maxFresnel: 0.42,
        fresnelPower: 4.2,
        maxSpecularHdr: 0.55,
        maxSunGlint: 0.48,
        maxMoonGlint: 0.34,
        maxFoamMix: 0.52,
        maxFoamLuminance: 0.78,
        maxCombinedHdr: 0.88,
        grazingBandDampStart: 0.08,
        grazingBandDampEnd: 0.38,
        bloomSafeCeiling: 0.90,
      },
    },
    effects: {
      waterfall: {
        enableFoamPass: false,
        enableMistCloud: false,
        enableSplashSheath: false,
        maxFoamMix: 0.55,
        maxFoamLuminance: 0.78,
        maxRangeM: 55.0,
        maxOpacity: 0.92,
      },
      rainbow: {
        enabled: false,
        allowPrimaryArc: false,
        allowSecondaryArc: false,
        maxOpacity: 0.0,
        secondaryOpacityScale: 0.0,
        maxRangeM: 0.0,
        requireSunshowerWeather: true,
        minSunElevationDeg: 8.0,
        maxSunElevationDeg: 38.0,
        maxCloudCover: 0.55,
      },
      bloom: {
        enabled: false,
        lazyComposer: true,
        threshold: 1.05,
        strength: 0.0,
        radius: 0.0,
        maxStrengthWithTrauma: 0.0,
        localOnly: true,
        exposureClamp: [0.82, 1.02],
      },
      aurora: {
        enabled: false,
        maxOpacity: 0.0,
        maxRangeM: 0.0,
      },
    },
    costProfile: {
      relativeGpuCost: 0.34,
      relativeCpuCost: 0.42,
      targetPrograms: 4,
    },
  },

  MEDIUM: {
    tier: SHADER_QUALITY_TIERS.MEDIUM,
    level: 1,
    performanceTier: 'standard',
    features: {
      triplanarMicroRelief: false,
      multiLayerWater: false,
      voronoiCaustics: false,
      waterfallFoamPass: true,
      doubleRainbow: false,
      localPostBloom: false,
    },
    terrain: {
      mode: 'bounded_near_normals',
      maxBlendLayers: 2,
      enableNearFieldNormals: true,
      nearNormalStartM: 14.0,
      nearNormalEndM: 28.0,
      microReliefStartM: 0.0,
      microReliefEndM: 0.0,
      microTextureStrength: 0.65,
      enableVoxelBevelKerf: false,
      enableSeasonalWeatherBlend: true,
      enableSubsurfaceWrap: false,
      brightStoneDamp: 0.18,
    },
    water: {
      mode: 'bounded_clamped_surface',
      maxLayers: 1,
      enableFourLayerFocalOnly: false,
      enableShorelineFoam: true,
      enableCapillaryNormals: true,
      enableAnisotropicGGX: false,
      enableDynamicRipples: true,
      maxDynamicRipples: 4,
      causticsFadeStartM: 0.0,
      causticsFadeEndM: 0.0,
      causticsMaxDepthM: 0.0,
      specularClamp: {
        maxFresnel: 0.54,
        fresnelPower: 4.4,
        maxSpecularHdr: 0.68,
        maxSunGlint: 0.62,
        maxMoonGlint: 0.42,
        maxFoamMix: 0.64,
        maxFoamLuminance: 0.84,
        maxCombinedHdr: 0.92,
        grazingBandDampStart: 0.06,
        grazingBandDampEnd: 0.36,
        bloomSafeCeiling: 0.92,
      },
    },
    effects: {
      waterfall: {
        enableFoamPass: true,
        enableMistCloud: true,
        enableSplashSheath: false,
        maxFoamMix: 0.68,
        maxFoamLuminance: 0.84,
        maxRangeM: 95.0,
        maxOpacity: 0.94,
      },
      rainbow: {
        enabled: true,
        allowPrimaryArc: true,
        allowSecondaryArc: false,
        maxOpacity: 0.20,
        secondaryOpacityScale: 0.0,
        maxRangeM: 240.0,
        requireSunshowerWeather: true,
        minSunElevationDeg: 6.0,
        maxSunElevationDeg: 40.0,
        maxCloudCover: 0.60,
      },
      bloom: {
        enabled: false,
        lazyComposer: true,
        threshold: 0.96,
        strength: 0.12,
        radius: 0.28,
        maxStrengthWithTrauma: 0.18,
        localOnly: true,
        exposureClamp: [0.80, 1.04],
      },
      aurora: {
        enabled: true,
        maxOpacity: 0.42,
        maxRangeM: 320.0,
      },
    },
    costProfile: {
      relativeGpuCost: 0.62,
      relativeCpuCost: 0.68,
      targetPrograms: 6,
    },
  },

  HIGH: {
    tier: SHADER_QUALITY_TIERS.HIGH,
    level: 2,
    performanceTier: 'high',
    features: {
      triplanarMicroRelief: true,
      multiLayerWater: true,
      voronoiCaustics: true,
      waterfallFoamPass: true,
      doubleRainbow: true,
      localPostBloom: true,
    },
    terrain: {
      mode: 'conditional_triplanar_micro_relief',
      maxBlendLayers: 4,
      enableNearFieldNormals: true,
      nearNormalStartM: 20.0,
      nearNormalEndM: 44.0,
      microReliefStartM: 24.0,
      microReliefEndM: 48.0,
      microTextureStrength: 0.95,
      enableVoxelBevelKerf: true,
      enableSeasonalWeatherBlend: true,
      enableSubsurfaceWrap: true,
      brightStoneDamp: 0.16,
    },
    water: {
      mode: 'multi_layer_voronoi_clamped',
      maxLayers: 4,
      enableFourLayerFocalOnly: true,
      enableShorelineFoam: true,
      enableCapillaryNormals: true,
      enableAnisotropicGGX: true,
      enableDynamicRipples: true,
      maxDynamicRipples: 8,
      causticsFadeStartM: 12.0,
      causticsFadeEndM: 34.0,
      causticsMaxDepthM: 1.85,
      specularClamp: {
        maxFresnel: 0.60,
        fresnelPower: 4.2,
        maxSpecularHdr: 0.82,
        maxSunGlint: 0.78,
        maxMoonGlint: 0.52,
        maxFoamMix: 0.72,
        maxFoamLuminance: 0.88,
        maxCombinedHdr: 1.05,
        grazingBandDampStart: 0.05,
        grazingBandDampEnd: 0.34,
        bloomSafeCeiling: 1.05,
      },
    },
    effects: {
      waterfall: {
        enableFoamPass: true,
        enableMistCloud: true,
        enableSplashSheath: true,
        maxFoamMix: 0.74,
        maxFoamLuminance: 0.88,
        maxRangeM: 145.0,
        maxOpacity: 0.95,
      },
      rainbow: {
        enabled: true,
        allowPrimaryArc: true,
        allowSecondaryArc: true,
        maxOpacity: 0.24,
        secondaryOpacityScale: 0.36,
        maxRangeM: 320.0,
        requireSunshowerWeather: true,
        minSunElevationDeg: 5.0,
        maxSunElevationDeg: 42.0,
        maxCloudCover: 0.65,
      },
      bloom: {
        enabled: true,
        lazyComposer: true,
        threshold: 0.95,
        strength: 0.15,
        radius: 0.30,
        maxStrengthWithTrauma: 0.24,
        localOnly: true,
        exposureClamp: [0.78, 1.06],
      },
      aurora: {
        enabled: true,
        maxOpacity: 0.64,
        maxRangeM: 480.0,
      },
    },
    costProfile: {
      relativeGpuCost: 1.0,
      relativeCpuCost: 1.0,
      targetPrograms: 10,
    },
  },
});

/**
 * Relative incremental GPU/CPU weights per individual feature toggle for measurable
 * A/B diagnostics and profiling reports.
 */
export const FEATURE_COST_DELTAS = deepFreeze({
  triplanarMicroRelief: { gpuWeight: 0.22, cpuWeight: 0.04, shaderPass: 'terrain' },
  multiLayerWater: { gpuWeight: 0.24, cpuWeight: 0.14, shaderPass: 'water' },
  voronoiCaustics: { gpuWeight: 0.16, cpuWeight: 0.02, shaderPass: 'water' },
  waterfallFoamPass: { gpuWeight: 0.09, cpuWeight: 0.05, shaderPass: 'waterfall' },
  doubleRainbow: { gpuWeight: 0.05, cpuWeight: 0.04, shaderPass: 'atmosphere' },
  localPostBloom: { gpuWeight: 0.18, cpuWeight: 0.08, shaderPass: 'postprocess' },
});

/**
 * Normalize tier input from string, Performance.d.ts QualityTier ('low'|'standard'|'high'),
 * numeric index (0|1|2), or fallback to DEFAULT_SHADER_QUALITY_TIER ('MEDIUM').
 */
export function normalizeShaderQualityTier(input) {
  if (input === null || input === undefined || input === '') {
    return DEFAULT_SHADER_QUALITY_TIER;
  }
  if (typeof input === 'number') {
    if (input <= 0) return SHADER_QUALITY_TIERS.LOW;
    if (input >= 2) return SHADER_QUALITY_TIERS.HIGH;
    return SHADER_QUALITY_TIERS.MEDIUM;
  }
  const key = String(input).trim().toUpperCase();
  if (key === 'LOW' || key === 'L' || key === '0') {
    return SHADER_QUALITY_TIERS.LOW;
  }
  if (key === 'HIGH' || key === 'H' || key === 'ULTRA' || key === '2') {
    return SHADER_QUALITY_TIERS.HIGH;
  }
  if (key === 'MEDIUM' || key === 'MED' || key === 'STANDARD' || key === 'BALANCED' || key === 'M' || key === '1') {
    return SHADER_QUALITY_TIERS.MEDIUM;
  }
  return DEFAULT_SHADER_QUALITY_TIER;
}

/**
 * Convert canonical ShaderQualityTier ('LOW' | 'MEDIUM' | 'HIGH') to
 * src/contracts/Performance.d.ts QualityTier ('low' | 'standard' | 'high').
 */
export function toPerformanceQualityTier(tier) {
  const canonical = normalizeShaderQualityTier(tier);
  return SHADER_QUALITY_PRESETS[canonical].performanceTier;
}

/**
 * Compute deterministic 6-bit integer bitmask from feature flags.
 */
export function computeFeatureMask(features) {
  let mask = 0;
  if (!features || typeof features !== 'object') return mask;
  for (const key of SHADER_FEATURE_KEYS) {
    if (features[key] === true) {
      mask |= SHADER_FEATURE_BITS[key];
    }
  }
  return mask;
}

export function formatFeatureMask(mask) {
  const safe = Number.isInteger(mask) ? (mask & 0x3f) : 0;
  return `0x${safe.toString(16).padStart(2, '0')}`;
}

export function decodeFeatureMask(mask) {
  const safe = Number.isInteger(mask) ? (mask & 0x3f) : 0;
  const out = {};
  for (const key of SHADER_FEATURE_KEYS) {
    out[key] = (safe & SHADER_FEATURE_BITS[key]) !== 0;
  }
  return Object.freeze(out);
}

/**
 * Build canonical cache key: `<TIER>:<MASK_HEX>:<ROLE>`.
 */
export function buildMaterialCacheKey(tier, featureMask, materialRole) {
  const canonicalTier = normalizeShaderQualityTier(tier);
  const role = String(materialRole || 'default').trim();
  return `${canonicalTier}:${formatFeatureMask(featureMask)}:${role}`;
}

/**
 * Build frozen static compile-time GLSL defines.
 * Disabled features are STRICTLY OMITTED (never set to 0) so `#ifdef` compiles them out.
 */
export function buildStaticShaderDefines(tier, features, extraDefines = null) {
  const canonicalTier = normalizeShaderQualityTier(tier);
  const preset = SHADER_QUALITY_PRESETS[canonicalTier];
  const defines = {
    [`SHADER_QUALITY_TIER_${canonicalTier}`]: 1,
    SHADER_QUALITY_LEVEL: preset.level,
  };

  for (const key of SHADER_FEATURE_KEYS) {
    if (features && features[key] === true) {
      defines[SHADER_FEATURE_DEFINES[key]] = 1;
    }
  }

  if (extraDefines && typeof extraDefines === 'object') {
    for (const [k, v] of Object.entries(extraDefines)) {
      if (v === false || v === null || v === undefined) continue;
      defines[k] = v;
    }
  }

  return Object.freeze(defines);
}

/**
 * Resolve a complete immutable shader quality configuration from a tier (or existing config)
 * plus optional independent feature toggle overrides.
 */
export function resolveShaderQualityConfig(tierOrConfig = DEFAULT_SHADER_QUALITY_TIER, featureOverrides = null) {
  let baseTier = DEFAULT_SHADER_QUALITY_TIER;
  let baseOverrides = null;

  if (tierOrConfig && typeof tierOrConfig === 'object') {
    baseTier = normalizeShaderQualityTier(tierOrConfig.tier ?? tierOrConfig.qualityTier);
    baseOverrides = tierOrConfig.features || tierOrConfig.featureOverrides || null;
  } else {
    baseTier = normalizeShaderQualityTier(tierOrConfig);
  }

  const preset = SHADER_QUALITY_PRESETS[baseTier];
  const mergedFeatures = {};
  for (const key of SHADER_FEATURE_KEYS) {
    let val = preset.features[key];
    if (baseOverrides && typeof baseOverrides[key] === 'boolean') {
      val = baseOverrides[key];
    }
    if (featureOverrides && typeof featureOverrides[key] === 'boolean') {
      val = featureOverrides[key];
    }
    mergedFeatures[key] = Boolean(val);
  }

  const featureMask = computeFeatureMask(mergedFeatures);
  const featureMaskHex = formatFeatureMask(featureMask);
  const defines = buildStaticShaderDefines(baseTier, mergedFeatures);

  // Derive consistent terrain / water / effects views respecting independent toggles
  const terrain = {
    ...preset.terrain,
    microReliefStartM: mergedFeatures.triplanarMicroRelief
      ? (preset.terrain.microReliefStartM || 24.0)
      : 0.0,
    microReliefEndM: mergedFeatures.triplanarMicroRelief
      ? (preset.terrain.microReliefEndM || 48.0)
      : 0.0,
    enableTriplanarMicroRelief: mergedFeatures.triplanarMicroRelief,
  };

  const water = {
    ...preset.water,
    maxLayers: mergedFeatures.multiLayerWater ? 4 : 1,
    enableFourLayerFocalOnly: mergedFeatures.multiLayerWater,
    enableVoronoiCaustics: mergedFeatures.voronoiCaustics,
    causticsFadeStartM: mergedFeatures.voronoiCaustics
      ? (preset.water.causticsFadeStartM || 12.0)
      : 0.0,
    causticsFadeEndM: mergedFeatures.voronoiCaustics
      ? (preset.water.causticsFadeEndM || 34.0)
      : 0.0,
    causticsMaxDepthM: mergedFeatures.voronoiCaustics
      ? (preset.water.causticsMaxDepthM || 1.85)
      : 0.0,
    specularClamp: { ...preset.water.specularClamp },
  };

  const effects = {
    waterfall: {
      ...preset.effects.waterfall,
      enableFoamPass: mergedFeatures.waterfallFoamPass,
      enableMistCloud: mergedFeatures.waterfallFoamPass && preset.effects.waterfall.enableMistCloud !== false
        ? true
        : mergedFeatures.waterfallFoamPass,
      enableSplashSheath: mergedFeatures.waterfallFoamPass && baseTier === SHADER_QUALITY_TIERS.HIGH,
    },
    rainbow: {
      ...preset.effects.rainbow,
      enabled: preset.effects.rainbow.enabled || mergedFeatures.doubleRainbow,
      allowPrimaryArc: preset.effects.rainbow.allowPrimaryArc || mergedFeatures.doubleRainbow,
      allowSecondaryArc: mergedFeatures.doubleRainbow,
      maxOpacity: mergedFeatures.doubleRainbow
        ? Math.max(preset.effects.rainbow.maxOpacity, 0.22)
        : preset.effects.rainbow.maxOpacity,
      secondaryOpacityScale: mergedFeatures.doubleRainbow
        ? (preset.effects.rainbow.secondaryOpacityScale || 0.36)
        : 0.0,
      maxRangeM: (preset.effects.rainbow.enabled || mergedFeatures.doubleRainbow)
        ? (preset.effects.rainbow.maxRangeM || 240.0)
        : 0.0,
    },
    bloom: {
      ...preset.effects.bloom,
      enabled: mergedFeatures.localPostBloom,
      strength: mergedFeatures.localPostBloom ? (preset.effects.bloom.strength || 0.14) : 0.0,
      radius: mergedFeatures.localPostBloom ? (preset.effects.bloom.radius || 0.28) : 0.0,
      threshold: preset.effects.bloom.threshold || 0.95,
    },
    aurora: { ...preset.effects.aurora },
  };

  // Compute measurable estimated GPU/CPU cost index for A/B diagnostics
  let gpuCost = 0.28 + preset.level * 0.08;
  let cpuCost = 0.38 + preset.level * 0.10;
  for (const key of SHADER_FEATURE_KEYS) {
    if (mergedFeatures[key]) {
      gpuCost += FEATURE_COST_DELTAS[key].gpuWeight;
      cpuCost += FEATURE_COST_DELTAS[key].cpuWeight;
    }
  }

  return deepFreeze({
    tier: baseTier,
    level: preset.level,
    performanceTier: preset.performanceTier,
    features: mergedFeatures,
    featureMask,
    featureMaskHex,
    defines,
    terrain,
    water,
    effects,
    costProfile: {
      relativeGpuCost: Number(Math.min(1.5, gpuCost).toFixed(4)),
      relativeCpuCost: Number(Math.min(1.5, cpuCost).toFixed(4)),
      enabledFeatureCount: SHADER_FEATURE_KEYS.filter((k) => mergedFeatures[k]).length,
    },
  });
}

/* ============================================================================
 * STATIC GLSL PREPROCESSOR EVALUATOR (BRANCH PRUNING PROOF & ALU AUDIT)
 * ========================================================================== */

const KNOWN_MACRO_SET = new Set(KNOWN_SHADER_QUALITY_MACROS);

function isMacroDefined(defines, name) {
  if (!defines || !Object.prototype.hasOwnProperty.call(defines, name)) return false;
  const val = defines[name];
  return val !== false && val !== undefined && val !== null;
}

function evalSimpleIfExpr(expr, defines, resolveAllMacros) {
  const trimmed = expr.trim();
  const defMatch = /^defined\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)$/.exec(trimmed);
  if (defMatch) {
    const macro = defMatch[1];
    if (!resolveAllMacros && !KNOWN_MACRO_SET.has(macro) && !Object.prototype.hasOwnProperty.call(defines, macro)) {
      return null;
    }
    return isMacroDefined(defines, macro);
  }
  const notDefMatch = /^!\s*defined\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)$/.exec(trimmed);
  if (notDefMatch) {
    const macro = notDefMatch[1];
    if (!resolveAllMacros && !KNOWN_MACRO_SET.has(macro) && !Object.prototype.hasOwnProperty.call(defines, macro)) {
      return null;
    }
    return !isMacroDefined(defines, macro);
  }
  const cmpMatch = /^([A-Za-z_][A-Za-z0-9_]*)\s*(==|!=|>=|<=|>|<)\s*(-?\d+)$/.exec(trimmed);
  if (cmpMatch) {
    const [, macro, op, numStr] = cmpMatch;
    if (!resolveAllMacros && !KNOWN_MACRO_SET.has(macro) && !Object.prototype.hasOwnProperty.call(defines, macro)) {
      return null;
    }
    const lhs = isMacroDefined(defines, macro) ? Number(defines[macro]) : 0;
    const rhs = Number(numStr);
    if (op === '==') return lhs === rhs;
    if (op === '!=') return lhs !== rhs;
    if (op === '>=') return lhs >= rhs;
    if (op === '<=') return lhs <= rhs;
    if (op === '>') return lhs > rhs;
    if (op === '<') return lhs < rhs;
  }
  // Support `defined(A) && defined(B)` and `defined(A) || defined(B)`
  if (trimmed.includes('&&')) {
    const parts = trimmed.split('&&');
    let allKnown = true;
    for (const p of parts) {
      const r = evalSimpleIfExpr(p, defines, resolveAllMacros);
      if (r === null) {
        allKnown = false;
      } else if (r === false) {
        return false;
      }
    }
    return allKnown ? true : null;
  }
  if (trimmed.includes('||')) {
    const parts = trimmed.split('||');
    let allKnown = true;
    for (const p of parts) {
      const r = evalSimpleIfExpr(p, defines, resolveAllMacros);
      if (r === null) {
        allKnown = false;
      } else if (r === true) {
        return true;
      }
    }
    return allKnown ? false : null;
  }
  return null;
}

/**
 * Statically evaluates GLSL `#ifdef / #ifndef / #if / #elif / #else / #endif`
 * blocks against `defines` so dead quality-tier branches are completely stripped.
 * Three.js built-in directives (such as `#ifdef USE_FOG` or `#if NUM_DIR_LIGHTS > 0`)
 * are preserved intact unless `resolveAllMacros: true` is specified.
 */
export function preprocessGlslWithDefines(glslSource, defines = {}, options = {}) {
  const resolveAllMacros = Boolean(options.resolveAllMacros);
  const lines = String(glslSource || '').split('\n');
  const out = [];
  // Stack frames: { managed: boolean, parentActive: boolean, branchTaken: boolean, active: boolean }
  const stack = [];

  const isCurrentlyActive = () => (stack.length === 0 ? true : stack[stack.length - 1].active);

  for (const line of lines) {
    const trimmed = line.trim();
    const ifdefMatch = /^#\s*ifdef\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
    const ifndefMatch = /^#\s*ifndef\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
    const ifMatch = !ifdefMatch && !ifndefMatch ? /^#\s*if\s+(.+)$/.exec(trimmed) : null;
    const elifMatch = /^#\s*elif\s+(.+)$/.exec(trimmed);
    const elseMatch = /^#\s*else\b/.exec(trimmed);
    const endifMatch = /^#\s*endif\b/.exec(trimmed);

    if (ifdefMatch || ifndefMatch || ifMatch) {
      const parentActive = isCurrentlyActive();
      let evalVal = null;
      if (ifdefMatch) {
        const macro = ifdefMatch[1];
        if (resolveAllMacros || KNOWN_MACRO_SET.has(macro) || Object.prototype.hasOwnProperty.call(defines, macro)) {
          evalVal = isMacroDefined(defines, macro);
        }
      } else if (ifndefMatch) {
        const macro = ifndefMatch[1];
        if (resolveAllMacros || KNOWN_MACRO_SET.has(macro) || Object.prototype.hasOwnProperty.call(defines, macro)) {
          evalVal = !isMacroDefined(defines, macro);
        }
      } else if (ifMatch) {
        evalVal = evalSimpleIfExpr(ifMatch[1], defines, resolveAllMacros);
      }

      if (evalVal === null) {
        stack.push({ managed: false, parentActive, branchTaken: false, active: parentActive });
        if (parentActive) out.push(line);
      } else {
        const active = parentActive && evalVal;
        stack.push({ managed: true, parentActive, branchTaken: evalVal, active });
      }
      continue;
    }

    if (elifMatch && stack.length > 0) {
      const top = stack[stack.length - 1];
      if (!top.managed) {
        if (top.parentActive) out.push(line);
      } else if (top.branchTaken || !top.parentActive) {
        top.active = false;
      } else {
        const evalVal = evalSimpleIfExpr(elifMatch[1], defines, resolveAllMacros);
        const cond = Boolean(evalVal);
        top.branchTaken = cond;
        top.active = top.parentActive && cond;
      }
      continue;
    }

    if (elseMatch && stack.length > 0) {
      const top = stack[stack.length - 1];
      if (!top.managed) {
        if (top.parentActive) out.push(line);
      } else {
        top.active = top.parentActive && !top.branchTaken;
        top.branchTaken = true;
      }
      continue;
    }

    if (endifMatch && stack.length > 0) {
      const top = stack.pop();
      if (!top.managed && top.parentActive) {
        out.push(line);
      }
      continue;
    }

    if (isCurrentlyActive()) {
      out.push(line);
    }
  }

  return out.join('\n');
}

/**
 * Inspect preprocessed shader source and estimate active line count & ALU hotspots
 * for verifiable A/B comparisons across quality tiers and feature toggles.
 */
export function analyzeShaderVariantMetrics(vertexSource, fragmentSource, defines = {}) {
  const prepVertex = preprocessGlslWithDefines(vertexSource, defines);
  const prepFragment = preprocessGlslWithDefines(fragmentSource, defines);

  const countMatches = (src, re) => (src.match(re) || []).length;
  const countNonEmptyLines = (src) => src.split('\n').filter((l) => l.trim().length > 0 && !l.trim().startsWith('//')).length;

  const fragLines = countNonEmptyLines(prepFragment);
  const vertLines = countNonEmptyLines(prepVertex);
  const noiseCalls = countMatches(prepFragment, /\b(?:mvxTriplanarNoise2|mvxNoise3|mvxNoise2|wsFbm2|wsNoise2|wsVoronoiCaustics)\s*\(/g);
  const trigPowExpCalls = countMatches(prepFragment, /\b(?:sin|cos|pow|exp|smoothstep|dFdx|dFdy|fwidth)\s*\(/g);
  const loops = countMatches(prepFragment, /\bfor\s*\(/g);

  return Object.freeze({
    activeDefines: Object.freeze(Object.keys(defines).sort()),
    vertexCodeLines: vertLines,
    fragmentCodeLines: fragLines,
    fragmentNoiseCalls: noiseCalls,
    fragmentMathOps: trigPowExpCalls,
    fragmentLoops: loops,
    estimatedFragmentAluScore: fragLines + noiseCalls * 18 + trigPowExpCalls * 3 + loops * 24,
    preprocessedVertex: prepVertex,
    preprocessedFragment: prepFragment,
  });
}

/* ============================================================================
 * COMPILE-THRASH GUARD (ZERO PER-FRAME DEFINE MUTATIONS / RECOMPILES)
 * ========================================================================== */

export class ShaderCompileThrashError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'ShaderCompileThrashError';
    this.code = details.code || 'SHADER_COMPILE_THRASH';
    this.materialName = details.materialName || 'unnamed_material';
    this.property = details.property || 'defines';
    this.frameIndex = details.frameIndex ?? -1;
    this.inFrame = Boolean(details.inFrame);
  }
}

export class ShaderCompileThrashGuard {
  constructor(options = {}) {
    this.throwOnViolation = options.throwOnViolation !== false;
    this._inFrame = false;
    this._currentFrameIndex = -1;
    this._explicitSwitchDepth = 0;
    this._explicitSwitchReason = null;

    this._perFrameDefineMutations = 0;
    this._perFrameRecompiles = 0;
    this._totalDefineMutationAttempts = 0;
    this._totalBlockedRecompiles = 0;
    this._explicitTierSwitches = 0;
    this._protectedMaterials = new Set();
    this._violations = [];
    this._compileSamples = [];
  }

  get inFrame() {
    return this._inFrame;
  }

  get currentFrameIndex() {
    return this._currentFrameIndex;
  }

  get isExplicitSwitchActive() {
    return this._explicitSwitchDepth > 0 && !this._inFrame;
  }

  get perFrameDefineMutations() {
    return this._perFrameDefineMutations;
  }

  get perFrameRecompiles() {
    return this._perFrameRecompiles;
  }

  get totalDefineMutationAttempts() {
    return this._totalDefineMutationAttempts;
  }

  get totalBlockedRecompiles() {
    return this._totalBlockedRecompiles;
  }

  get explicitTierSwitches() {
    return this._explicitTierSwitches;
  }

  beginFrame(frameIndex = this._currentFrameIndex + 1) {
    this._inFrame = true;
    this._currentFrameIndex = Number.isFinite(frameIndex) ? frameIndex : this._currentFrameIndex + 1;
  }

  endFrame() {
    this._inFrame = false;
  }

  beginExplicitTierSwitch(reason = 'tier_switch') {
    if (this._inFrame) {
      const violation = {
        code: 'TIER_SWITCH_DURING_FRAME',
        materialName: 'ShaderQualityController',
        property: 'tier',
        frameIndex: this._currentFrameIndex,
        inFrame: true,
        reason: `Explicit tier switch ("${reason}") attempted mid-frame at frame ${this._currentFrameIndex}`,
      };
      this._perFrameRecompiles += 1;
      this._totalBlockedRecompiles += 1;
      this._violations.push(violation);
      if (this.throwOnViolation) {
        throw new ShaderCompileThrashError(violation.reason, violation);
      }
      return false;
    }
    this._explicitSwitchDepth += 1;
    this._explicitSwitchReason = reason;
    if (this._explicitSwitchDepth === 1) {
      this._explicitTierSwitches += 1;
    }
    return true;
  }

  endExplicitTierSwitch() {
    if (this._explicitSwitchDepth > 0) {
      this._explicitSwitchDepth -= 1;
    }
    if (this._explicitSwitchDepth === 0) {
      this._explicitSwitchReason = null;
    }
  }

  withExplicitTierSwitch(reason, fn) {
    const started = this.beginExplicitTierSwitch(reason);
    if (!started) return undefined;
    try {
      return fn();
    } finally {
      this.endExplicitTierSwitch();
    }
  }

  _recordViolation(code, materialName, property, message, isRecompile = false) {
    const record = {
      code,
      materialName,
      property,
      frameIndex: this._currentFrameIndex,
      inFrame: this._inFrame,
      message,
    };
    this._violations.push(record);
    if (property === 'defines' || code.includes('DEFINE')) {
      this._totalDefineMutationAttempts += 1;
      if (this._inFrame) {
        this._perFrameDefineMutations += 1;
      }
    }
    if (isRecompile || property === 'needsUpdate' || code.includes('RECOMPILE')) {
      this._totalBlockedRecompiles += 1;
      if (this._inFrame) {
        this._perFrameRecompiles += 1;
      }
    }
    if (this.throwOnViolation) {
      throw new ShaderCompileThrashError(message, record);
    }
    return false;
  }

  /**
   * Freezes a material's `defines` object via a strict frozen Proxy and wraps both
   * `material.defines` reassignment and `material.needsUpdate = true` against per-frame
   * shader compile thrashing.
   */
  protectMaterial(material, definesObj, meta = {}) {
    if (!material || typeof material !== 'object') {
      throw new TypeError('protectMaterial requires a Three.js Material instance');
    }
    const materialName = meta.name || material.name || meta.cacheKey || 'ShaderQualityMaterial';
    const frozenTarget = Object.freeze({ ...(definesObj || {}) });
    const guard = this;

    const createGuardedDefinesProxy = (target) =>
      new Proxy(target, {
        set(_t, prop) {
          return guard._recordViolation(
            'FROZEN_DEFINES_MUTATION',
            materialName,
            `defines.${String(prop)}`,
            `Blocked illegal mutation of frozen shader define "${String(prop)}" on "${materialName}" (inFrame=${guard._inFrame})`,
            true
          );
        },
        deleteProperty(_t, prop) {
          return guard._recordViolation(
            'FROZEN_DEFINES_DELETE',
            materialName,
            `defines.${String(prop)}`,
            `Blocked illegal deletion of frozen shader define "${String(prop)}" on "${materialName}" (inFrame=${guard._inFrame})`,
            true
          );
        },
        defineProperty(_t, prop) {
          return guard._recordViolation(
            'FROZEN_DEFINES_DEFINE_PROPERTY',
            materialName,
            `defines.${String(prop)}`,
            `Blocked illegal defineProperty on frozen shader defines "${String(prop)}" of "${materialName}"`,
            true
          );
        },
      });

    let currentProxy = createGuardedDefinesProxy(frozenTarget);

    Object.defineProperty(material, 'defines', {
      enumerable: true,
      configurable: true,
      get() {
        return currentProxy;
      },
      set(nextDefines) {
        if (!guard.isExplicitSwitchActive) {
          guard._recordViolation(
            'FROZEN_DEFINES_REASSIGN',
            materialName,
            'defines',
            `Blocked reassignment of material.defines on "${materialName}" outside an explicit tier switch (inFrame=${guard._inFrame})`,
            true
          );
          return;
        }
        const nextFrozen = Object.freeze({ ...(nextDefines || {}) });
        currentProxy = createGuardedDefinesProxy(nextFrozen);
      },
    });

    Object.defineProperty(material, 'needsUpdate', {
      enumerable: false,
      configurable: true,
      get() {
        return false;
      },
      set(val) {
        if (val !== true) return;
        if (guard._inFrame || !guard.isExplicitSwitchActive) {
          guard._recordViolation(
            'PER_FRAME_RECOMPILE_BLOCKED',
            materialName,
            'needsUpdate',
            `Blocked material.needsUpdate = true recompile trigger on "${materialName}" (inFrame=${guard._inFrame}, explicitSwitch=${guard.isExplicitSwitchActive})`,
            true
          );
          return;
        }
        material.version = (material.version || 0) + 1;
      },
    });

    material.userData = material.userData || {};
    material.userData.shaderQualityGuardProtected = true;
    material.userData.shaderQualityMeta = Object.freeze({
      cacheKey: meta.cacheKey || null,
      tier: meta.tier || null,
      featureMask: meta.featureMask ?? null,
      materialRole: meta.materialRole || null,
    });

    this._protectedMaterials.add(material);
    return material;
  }

  unprotectMaterial(material) {
    this._protectedMaterials.delete(material);
  }

  recordCompileSample(cacheKey, compileTimeMs, programCount = null) {
    this._compileSamples.push(
      Object.freeze({
        cacheKey: String(cacheKey),
        compileTimeMs: Number.isFinite(compileTimeMs) ? Number(compileTimeMs) : 0,
        programCount: Number.isFinite(programCount) ? Number(programCount) : null,
        timestampMs: Date.now(),
      })
    );
  }

  getStats() {
    const totalCompileMs = this._compileSamples.reduce((acc, s) => acc + s.compileTimeMs, 0);
    return Object.freeze({
      inFrame: this._inFrame,
      currentFrameIndex: this._currentFrameIndex,
      protectedMaterialsCount: this._protectedMaterials.size,
      explicitTierSwitches: this._explicitTierSwitches,
      perFrameDefineMutations: this._perFrameDefineMutations,
      perFrameRecompiles: this._perFrameRecompiles,
      totalDefineMutationAttempts: this._totalDefineMutationAttempts,
      totalBlockedRecompiles: this._totalBlockedRecompiles,
      zeroPerFrameRecompiles: this._perFrameDefineMutations === 0 && this._perFrameRecompiles === 0,
      compileSamplesCount: this._compileSamples.length,
      totalCompileTimeMs: Number(totalCompileMs.toFixed(3)),
      violationsCount: this._violations.length,
      violations: Object.freeze(this._violations.slice()),
    });
  }

  assertZeroPerFrameRecompiles() {
    if (this._perFrameDefineMutations > 0 || this._perFrameRecompiles > 0) {
      throw new ShaderCompileThrashError(
        `Per-frame shader compile thrash detected: defineMutations=${this._perFrameDefineMutations}, recompiles=${this._perFrameRecompiles}`,
        {
          code: 'NON_ZERO_PER_FRAME_RECOMPILES',
          frameIndex: this._currentFrameIndex,
          inFrame: this._inFrame,
        }
      );
    }
    return true;
  }

  resetCounters() {
    this._perFrameDefineMutations = 0;
    this._perFrameRecompiles = 0;
    this._totalDefineMutationAttempts = 0;
    this._totalBlockedRecompiles = 0;
    this._explicitTierSwitches = 0;
    this._violations.length = 0;
    this._compileSamples.length = 0;
  }
}

/* ============================================================================
 * SHARED MATERIAL CACHE KEYED BY (tier, featureMask, materialRole)
 * ========================================================================== */

export class ShaderMaterialCache {
  constructor(options = {}) {
    this.thrashGuard = options.thrashGuard || null;
    this._entries = new Map();
    this._hits = 0;
    this._misses = 0;
    this._disposedCount = 0;
  }

  get size() {
    return this._entries.size;
  }

  has(tier, featureMask, materialRole) {
    const key = buildMaterialCacheKey(tier, featureMask, materialRole);
    return this._entries.has(key);
  }

  get(tier, featureMask, materialRole) {
    const key = buildMaterialCacheKey(tier, featureMask, materialRole);
    const entry = this._entries.get(key);
    if (!entry) return null;
    this._hits += 1;
    entry.refCount += 1;
    return entry.material;
  }

  getOrCreate({ tier, featureMask, materialRole, create, onDispose = null }) {
    const canonicalTier = normalizeShaderQualityTier(tier);
    const safeMask = Number.isInteger(featureMask) ? (featureMask & 0x3f) : 0;
    const role = String(materialRole || 'default').trim();
    const key = buildMaterialCacheKey(canonicalTier, safeMask, role);

    const existing = this._entries.get(key);
    if (existing) {
      this._hits += 1;
      existing.refCount += 1;
      return { material: existing.material, cacheKey: key, cacheHit: true };
    }

    this._misses += 1;
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const material = create({ tier: canonicalTier, featureMask: safeMask, materialRole: role, cacheKey: key });
    const elapsedMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;

    if (this.thrashGuard) {
      this.thrashGuard.recordCompileSample(key, elapsedMs);
    }

    this._entries.set(key, {
      cacheKey: key,
      tier: canonicalTier,
      featureMask: safeMask,
      materialRole: role,
      material,
      onDispose,
      refCount: 1,
      createdAtMs: Date.now(),
    });

    return { material, cacheKey: key, cacheHit: false };
  }

  /**
   * Explicitly disposes all cached materials for a given tier (or ALL tiers when
   * `tier` is omitted / 'ALL'), freeing GPU programs and cleaning up guard bindings.
   */
  disposeTierCache(tier = null) {
    const disposeAll = tier === null || tier === undefined || String(tier).toUpperCase() === 'ALL';
    const targetTier = disposeAll ? null : normalizeShaderQualityTier(tier);

    const disposedKeys = [];
    for (const [key, entry] of Array.from(this._entries.entries())) {
      if (!disposeAll && entry.tier !== targetTier) continue;
      if (typeof entry.onDispose === 'function') {
        entry.onDispose(entry.material, entry);
      }
      if (this.thrashGuard) {
        this.thrashGuard.unprotectMaterial(entry.material);
      }
      if (entry.material && typeof entry.material.dispose === 'function') {
        entry.material.dispose();
      }
      this._entries.delete(key);
      this._disposedCount += 1;
      disposedKeys.push(key);
    }

    return Object.freeze({
      targetTier: disposeAll ? 'ALL' : targetTier,
      disposedCount: disposedKeys.length,
      remainingCount: this._entries.size,
      disposedKeys: Object.freeze(disposedKeys),
    });
  }

  listKeys(tier = null) {
    if (!tier) return Array.from(this._entries.keys()).sort();
    const target = normalizeShaderQualityTier(tier);
    return Array.from(this._entries.values())
      .filter((e) => e.tier === target)
      .map((e) => e.cacheKey)
      .sort();
  }

  getStats() {
    const byTier = { LOW: 0, MEDIUM: 0, HIGH: 0 };
    for (const entry of this._entries.values()) {
      byTier[entry.tier] = (byTier[entry.tier] || 0) + 1;
    }
    return Object.freeze({
      activeCount: this._entries.size,
      hits: this._hits,
      misses: this._misses,
      disposedCount: this._disposedCount,
      byTier: Object.freeze(byTier),
      keys: Object.freeze(this.listKeys()),
    });
  }
}

/* ============================================================================
 * SHADER QUALITY CONTROLLER (EXPLICIT TIER / TOGGLE STATE MACHINE)
 * ========================================================================== */

export class ShaderQualityController {
  constructor(options = {}) {
    this._tier = normalizeShaderQualityTier(options.tier ?? DEFAULT_SHADER_QUALITY_TIER);
    this._featureOverrides = {};
    if (options.featureOverrides && typeof options.featureOverrides === 'object') {
      for (const key of SHADER_FEATURE_KEYS) {
        if (typeof options.featureOverrides[key] === 'boolean') {
          this._featureOverrides[key] = options.featureOverrides[key];
        }
      }
    }
    this.thrashGuard = options.thrashGuard || new ShaderCompileThrashGuard({
      throwOnViolation: options.throwOnViolation !== false,
    });
    this.cache = options.cache || new ShaderMaterialCache({ thrashGuard: this.thrashGuard });
    this._subscribers = new Set();
    this._config = resolveShaderQualityConfig(this._tier, this._featureOverrides);
  }

  getTier() {
    return this._tier;
  }

  getConfig() {
    return this._config;
  }

  getFeatureOverrides() {
    return Object.freeze({ ...this._featureOverrides });
  }

  beginFrame(frameIndex) {
    this.thrashGuard.beginFrame(frameIndex);
  }

  endFrame() {
    this.thrashGuard.endFrame();
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this._subscribers.add(listener);
    return () => this._subscribers.delete(listener);
  }

  _notify(prevConfig, nextConfig, reason) {
    for (const fn of this._subscribers) {
      fn(nextConfig, prevConfig, reason);
    }
  }

  /**
   * Explicitly switch shader quality tier (forbidden mid-frame).
   */
  setTier(nextTier, options = {}) {
    const canonical = normalizeShaderQualityTier(nextTier);
    const prevConfig = this._config;
    const prevTier = this._tier;

    if (options.clearOverrides === true) {
      this._featureOverrides = {};
    }

    const nextConfig = resolveShaderQualityConfig(canonical, this._featureOverrides);
    if (canonical === prevTier && nextConfig.featureMask === prevConfig.featureMask) {
      return this._config;
    }

    this.thrashGuard.withExplicitTierSwitch(`setTier:${prevTier}->${canonical}`, () => {
      this._tier = canonical;
      this._config = nextConfig;
      if (options.disposePreviousTier === true && prevTier !== canonical) {
        this.cache.disposeTierCache(prevTier);
      }
      this._notify(prevConfig, nextConfig, 'setTier');
    });

    return this._config;
  }

  /**
   * Toggle a single measurable feature independently (forbidden mid-frame).
   */
  setFeatureToggle(featureKey, enabled) {
    if (!SHADER_FEATURE_KEYS.includes(featureKey)) {
      throw new RangeError(`Unknown shader feature key "${featureKey}". Expected one of: ${SHADER_FEATURE_KEYS.join(', ')}`);
    }
    const prevConfig = this._config;
    const nextOverrides = { ...this._featureOverrides };
    if (enabled === null || enabled === undefined) {
      delete nextOverrides[featureKey];
    } else {
      nextOverrides[featureKey] = Boolean(enabled);
    }

    const nextConfig = resolveShaderQualityConfig(this._tier, nextOverrides);
    if (nextConfig.featureMask === prevConfig.featureMask) {
      this._featureOverrides = nextOverrides;
      return this._config;
    }

    this.thrashGuard.withExplicitTierSwitch(`toggle:${featureKey}=${Boolean(enabled)}`, () => {
      this._featureOverrides = nextOverrides;
      this._config = nextConfig;
      this._notify(prevConfig, nextConfig, `toggle:${featureKey}`);
    });

    return this._config;
  }

  setFeatureOverrides(overrides = {}) {
    const prevConfig = this._config;
    const nextOverrides = { ...this._featureOverrides };
    for (const key of SHADER_FEATURE_KEYS) {
      if (overrides[key] === null) {
        delete nextOverrides[key];
      } else if (typeof overrides[key] === 'boolean') {
        nextOverrides[key] = overrides[key];
      }
    }
    const nextConfig = resolveShaderQualityConfig(this._tier, nextOverrides);
    if (nextConfig.featureMask === prevConfig.featureMask) {
      this._featureOverrides = nextOverrides;
      return this._config;
    }

    this.thrashGuard.withExplicitTierSwitch('setFeatureOverrides', () => {
      this._featureOverrides = nextOverrides;
      this._config = nextConfig;
      this._notify(prevConfig, nextConfig, 'setFeatureOverrides');
    });

    return this._config;
  }

  resetFeatureOverrides() {
    const prevConfig = this._config;
    const nextConfig = resolveShaderQualityConfig(this._tier, {});
    if (nextConfig.featureMask === prevConfig.featureMask && Object.keys(this._featureOverrides).length === 0) {
      return this._config;
    }
    this.thrashGuard.withExplicitTierSwitch('resetFeatureOverrides', () => {
      this._featureOverrides = {};
      this._config = nextConfig;
      this._notify(prevConfig, nextConfig, 'resetFeatureOverrides');
    });
    return this._config;
  }

  disposeTierCache(tier = null) {
    return this.cache.disposeTierCache(tier);
  }

  getDiagnostics() {
    return Object.freeze({
      tier: this._tier,
      performanceTier: this._config.performanceTier,
      featureMask: this._config.featureMask,
      featureMaskHex: this._config.featureMaskHex,
      features: this._config.features,
      costProfile: this._config.costProfile,
      cache: this.cache.getStats(),
      thrashGuard: this.thrashGuard.getStats(),
    });
  }
}

export function createShaderQualityController(options = {}) {
  return new ShaderQualityController(options);
}

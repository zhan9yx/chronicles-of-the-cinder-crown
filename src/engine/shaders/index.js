/**
 * @file src/engine/shaders/index.js
 * WP-01-03 Public Barrel & Unified Shader Quality System Facade.
 *
 * Exports ShaderQuality presets/guard/cache, TerrainShaderFactory,
 * WaterShaderFactory, EffectsShaderPolicy, and createShaderSystem().
 */

export {
  SHADER_QUALITY_TIERS,
  DEFAULT_SHADER_QUALITY_TIER,
  SHADER_FEATURE_KEYS,
  SHADER_FEATURE_BITS,
  SHADER_FEATURE_DEFINES,
  KNOWN_SHADER_QUALITY_MACROS,
  SHADER_QUALITY_PRESETS,
  FEATURE_COST_DELTAS,
  normalizeShaderQualityTier,
  toPerformanceQualityTier,
  computeFeatureMask,
  formatFeatureMask,
  decodeFeatureMask,
  buildMaterialCacheKey,
  buildStaticShaderDefines,
  resolveShaderQualityConfig,
  preprocessGlslWithDefines,
  analyzeShaderVariantMetrics,
  ShaderCompileThrashError,
  ShaderCompileThrashGuard,
  ShaderMaterialCache,
  ShaderQualityController,
  createShaderQualityController,
} from '../ShaderQuality.js';

export {
  TERRAIN_MATERIAL_ROLES,
  buildTerrainDefines,
  buildTerrainUniforms,
  buildTerrainShaderSources,
  applyTerrainShaderPatch,
  TerrainShaderFactory,
  createTerrainShaderFactory,
} from './TerrainShaderFactory.js';

export {
  WATER_MATERIAL_ROLES,
  MAX_WATER_DYNAMIC_RIPPLES,
  evaluateWaterHighlightClamp,
  buildWaterDefines,
  buildWaterUniforms,
  buildWaterShaderSources,
  WaterShaderFactory,
  createWaterShaderFactory,
} from './WaterShaderFactory.js';

export {
  EFFECTS_MATERIAL_ROLES,
  evaluateWaterfallPolicy,
  evaluateRainbowPolicy,
  evaluateBloomPolicy,
  evaluateAuroraPolicy,
  evaluateEffectsFramePolicy,
  applyBloomPolicyToRenderer,
  buildRainbowDefines,
  buildRainbowShaderSources,
  EffectsShaderPolicy,
  createEffectsShaderPolicy,
  buildEffectToggleAuditMatrix,
} from './EffectsShaderPolicy.js';

import {
  DEFAULT_SHADER_QUALITY_TIER,
  ShaderCompileThrashGuard,
  ShaderMaterialCache,
  ShaderQualityController,
} from '../ShaderQuality.js';
import { TerrainShaderFactory } from './TerrainShaderFactory.js';
import { WaterShaderFactory } from './WaterShaderFactory.js';
import { EffectsShaderPolicy } from './EffectsShaderPolicy.js';

/**
 * Convenience facade wiring a single shared ShaderCompileThrashGuard and
 * ShaderMaterialCache across ShaderQualityController, TerrainShaderFactory,
 * WaterShaderFactory, and EffectsShaderPolicy.
 */
export function createShaderSystem(options = {}) {
  const thrashGuard =
    options.thrashGuard ||
    new ShaderCompileThrashGuard({
      throwOnViolation: options.throwOnViolation !== false,
    });
  const cache = options.cache || new ShaderMaterialCache({ thrashGuard });

  const controller = new ShaderQualityController({
    tier: options.tier ?? DEFAULT_SHADER_QUALITY_TIER,
    featureOverrides: options.featureOverrides,
    thrashGuard,
    cache,
    throwOnViolation: options.throwOnViolation !== false,
  });

  const terrain = new TerrainShaderFactory({
    thrashGuard,
    cache,
    sharedSeasonUniforms: options.sharedSeasonUniforms || null,
    sharedLightingUniforms: options.sharedLightingUniforms || null,
  });

  const water = new WaterShaderFactory({
    thrashGuard,
    cache,
    sharedWaterUniforms: options.sharedWaterUniforms || null,
  });

  const effects = new EffectsShaderPolicy({
    thrashGuard,
    cache,
  });

  return {
    controller,
    thrashGuard,
    cache,
    terrain,
    water,
    effects,
    getConfig() {
      return controller.getConfig();
    },
    setTier(nextTier, opts) {
      return controller.setTier(nextTier, opts);
    },
    setFeatureToggle(featureKey, enabled) {
      return controller.setFeatureToggle(featureKey, enabled);
    },
    beginFrame(frameIndex) {
      controller.beginFrame(frameIndex);
    },
    endFrame() {
      controller.endFrame();
    },
    getTerrainMaterial(opts = {}) {
      return terrain.getTerrainMaterial(controller.getConfig(), opts);
    },
    getWaterMaterial(opts = {}) {
      return water.getWaterMaterial(controller.getConfig(), opts);
    },
    getWaterfallMaterial(opts = {}) {
      return water.getWaterfallMaterial(controller.getConfig(), opts);
    },
    createWaterMaterialSet(opts = {}) {
      return water.createWaterMaterialSet(controller.getConfig(), opts);
    },
    getRainbowMaterial(opts = {}) {
      return effects.getRainbowMaterial(controller.getConfig(), opts);
    },
    evaluateEffects(context = {}) {
      return effects.evaluateAll(context, controller.getConfig());
    },
    disposeTierCache(tier = null) {
      return cache.disposeTierCache(tier);
    },
    getDiagnostics() {
      return controller.getDiagnostics();
    },
  };
}

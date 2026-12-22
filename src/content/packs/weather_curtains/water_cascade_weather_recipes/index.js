/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/index.js
 * Wave 7 Round C7 Agent 4 Isolated Polymorphic Asset Pack:
 * pack_c7_water_cascade_weather_recipes (8 continuous water Flow Map recipes +
 * 6 multi-tier waterfall cascade mist recipes + 10 seasonal height-fog & GPU
 * atmospheric particle recipes = 24 VolumetricWeatherCurtainProfileBase entries).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { VolumetricWeatherCurtainProfileBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  WATER_CASCADE_ATMO_SPECS,
} from './recipeCatalog.js';
import { upgradeWaterCascadeWeatherEntry } from './mastercraftPart1.js';
import {
  ATMO_MARKER_VOXEL_SIZE_M,
  SHARED_ATMO_RECIPE_MATERIAL_KEYS,
  buildAtmosphereRecipeMarkerVisual,
} from './voxelAtmosphereMarkerBuilder.js';

import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _w7bS2Mod0 from './standalone/w7_weather_c7_atmo_cascade_cliff_thunder.js';
import * as _w7bS2Mod1 from './standalone/w7_weather_c7_atmo_cascade_icicle_drape.js';
import * as _w7bS2Mod2 from './standalone/w7_weather_c7_atmo_cascade_karst_darkriver.js';
import * as _w7bS2Mod3 from './standalone/w7_weather_c7_atmo_cascade_mossrock_rill.js';
import * as _w7bS2Mod4 from './standalone/w7_weather_c7_atmo_cascade_thermal_steam.js';
import * as _w7bS2Mod5 from './standalone/w7_weather_c7_atmo_cascade_twin_whitewater.js';
import * as _w7bS2Mod6 from './standalone/w7_weather_c7_atmo_fog_autumn_leaf_drift.js';
import * as _w7bS2Mod7 from './standalone/w7_weather_c7_atmo_fog_clear_sun_motes.js';
import * as _w7bS2Mod8 from './standalone/w7_weather_c7_atmo_fog_harbor_brine_mist.js';
import * as _w7bS2Mod9 from './standalone/w7_weather_c7_atmo_fog_marsh_night_miasma.js';
import * as _w7bS2Mod10 from './standalone/w7_weather_c7_atmo_fog_pine_golden_haze.js';
import * as _w7bS2Mod11 from './standalone/w7_weather_c7_atmo_fog_sakura_petal_shower.js';
import * as _w7bS2Mod12 from './standalone/w7_weather_c7_atmo_fog_spring_valley_dawn.js';
import * as _w7bS2Mod13 from './standalone/w7_weather_c7_atmo_fog_summer_firefly_night.js';
import * as _w7bS2Mod14 from './standalone/w7_weather_c7_atmo_fog_volcanic_float_ash.js';
import * as _w7bS2Mod15 from './standalone/w7_weather_c7_atmo_fog_winter_ridge_spindrift.js';
import * as _w7bS2Mod16 from './standalone/w7_weather_c7_atmo_water_brackish_estuary.js';
import * as _w7bS2Mod17 from './standalone/w7_weather_c7_atmo_water_frozen_rift.js';
import * as _w7bS2Mod18 from './standalone/w7_weather_c7_atmo_water_humus_marsh.js';
import * as _w7bS2Mod19 from './standalone/w7_weather_c7_atmo_water_rapid_channel.js';
import * as _w7bS2Mod20 from './standalone/w7_weather_c7_atmo_water_shoal_bay.js';
import * as _w7bS2Mod21 from './standalone/w7_weather_c7_atmo_water_still_deep_lake.js';
import * as _w7bS2Mod22 from './standalone/w7_weather_c7_atmo_water_subterranean_glow.js';
import * as _w7bS2Mod23 from './standalone/w7_weather_c7_atmo_water_sulfur_thermal.js';
export const PACK_ID = 'pack_c7_water_cascade_weather_recipes';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weather_curtains';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'VolumetricWeatherCurtainProfileBase',
]);

const WEATHER_CURTAIN_CAP = ASSET_BUDGETS.weather_curtain;

function buildBaseProfileConfig(spec, iconRecipeId) {
  let primaryHex = 0xdbe8f0;
  let secondaryHex = 0xf2faff;
  let fallMin = 0.4;
  let fallMax = 1.4;
  let windSpeed = 2.2;
  let snowTopFactor = 0.0;
  let wetnessFactor = 0.25;

  if (spec.waterFlowRecipe) {
    primaryHex = spec.waterFlowRecipe.shallowColorHex;
    secondaryHex = spec.waterFlowRecipe.foamColorHex;
    windSpeed = Math.max(0.4, spec.waterFlowRecipe.flowSpeedMps);
    wetnessFactor = 0.85;
  } else if (spec.cascadeMistRecipe) {
    primaryHex = spec.markerPalette.waterHex;
    secondaryHex = spec.markerPalette.foamHex;
    fallMin = Math.max(0.5, spec.cascadeMistRecipe.crestVelocityMps * 0.5);
    fallMax = Math.max(1.2, spec.cascadeMistRecipe.crestVelocityMps);
    windSpeed = spec.cascadeMistRecipe.mistDriftSpeedMps;
    wetnessFactor = 0.92;
  } else if (spec.atmosphereParticleRecipe) {
    const ap = spec.atmosphereParticleRecipe;
    primaryHex = ap.gpuParticles.colorRampHex[0];
    secondaryHex = ap.heightFog.inscatterHex;
    fallMin = ap.gpuParticles.velocityMinMps;
    fallMax = ap.gpuParticles.velocityMaxMps;
    windSpeed = Math.max(0.5, ap.windForceScale * 8.0);
    snowTopFactor = ap.snowDepthFactor;
    wetnessFactor = ap.heightFog.maxDensity * 0.4;
  }

  return {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    icon: iconRecipeId,
    tags: [...spec.tags],
    weatherStateKey: spec.id,
    seasonAffinity: spec.seasonAffinity,
    particleCurtainSpec: {
      morphology: spec.morphology,
      maxParticleCount: spec.atmosphereParticleRecipe
        ? spec.atmosphereParticleRecipe.gpuParticles.maxActiveQuads
        : 900,
      curtainRadiusM: 36.0,
      curtainHeightM: 22.0,
      fallSpeedRangeMps: [fallMin, fallMax],
      flutterFrequencyHz: spec.atmosphereParticleRecipe
        ? spec.atmosphereParticleRecipe.gpuParticles.flutterFreqHz
        : 1.1,
      flutterAmplitudeM: 0.42,
      particleScaleRangeM: [0.05, 0.12],
      primaryHex,
      secondaryHex,
      emissiveStrength: spec.atmosphereParticleRecipe
        ? spec.atmosphereParticleRecipe.gpuParticles.emissiveStrength
        : 0.1,
      opacity: spec.cascadeMistRecipe ? spec.cascadeMistRecipe.mistOpacity : 0.82,
      stretchAlongVelocityFactor: 1.0,
    },
    windVectorSpec: {
      dirX: 0.72,
      dirY: -0.18,
      dirZ: 0.34,
      baseWindSpeedMps: windSpeed,
      gustAmplitudeMps: windSpeed * 0.35,
      gustFrequencyHz: 0.22,
      slantAngleRad: 0.2,
    },
    surfaceNormalOverlaySpec: {
      wetnessRippleFactor: wetnessFactor,
      puddleCoverage: wetnessFactor * 0.5,
      snowAccumulationTopNormalFactor: snowTopFactor,
      ashAccumulationTopNormalFactor: 0.0,
      petalOrLeafLitterFactor: 0.15,
      topNormalThreshold: 0.54,
      overlayTintHex: secondaryHex,
      wetRoughnessMultiplier: 0.88,
    },
  };
}

function materializeRecipeEntry(spec) {
  const i18nKey = `pack.c7.weather_curtains.${spec.id}.name`;
  const i18nLoreKey = `pack.c7.weather_curtains.${spec.id}.lore`;

  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_marker`,
      kind: 'aabb',
      layerMask: 2,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'weather_recipe_volume',
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: 'weather_curtain',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: WEATHER_CURTAIN_CAP.maxPrimitives,
    declaredPrimitives: 28,
    maxVertices: WEATHER_CURTAIN_CAP.maxVertices,
    declaredVertices: 1550,
    maxDrawCalls: WEATHER_CURTAIN_CAP.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_ATMO_RECIPE_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: ATMO_MARKER_VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_ATMO_RECIPE_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_ATMO_RECIPE_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SHARED_ATMO_RECIPE_MATERIAL_KEYS[1]]),
  });

  const descriptor = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weather_curtain',
    domain: PACK_DOMAIN,
    baseClass: 'VolumetricWeatherCurtainProfileBase',
    polityId: spec.polityId,
    recipeFamily: spec.recipeFamily,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new VolumetricWeatherCurtainProfileBase(
        buildBaseProfileConfig(spec, iconRecipe.recipeId)
      );
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.recipeFamily = spec.recipeFamily;
      if (spec.waterFlowRecipe) inst.waterFlowRecipe = spec.waterFlowRecipe;
      if (spec.cascadeMistRecipe) inst.cascadeMistRecipe = spec.cascadeMistRecipe;
      if (spec.atmosphereParticleRecipe) {
        inst.atmosphereParticleRecipe = spec.atmosphereParticleRecipe;
      }
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildAtmosphereRecipeMarkerVisual(spec, ctx);
    },
  };

  if (spec.waterFlowRecipe) {
    descriptor.waterFlowRecipe = spec.waterFlowRecipe;
  }
  if (spec.cascadeMistRecipe) {
    descriptor.cascadeMistRecipe = spec.cascadeMistRecipe;
  }
  if (spec.atmosphereParticleRecipe) {
    descriptor.atmosphereParticleRecipe = spec.atmosphereParticleRecipe;
  }

  return Object.freeze(descriptor);
}

export const entries = Object.freeze(
  WATER_CASCADE_ATMO_SPECS.map((spec) => upgradeWaterCascadeWeatherEntry(materializeRecipeEntry(spec)))
);

export const WATER_FLOW_RECIPE_ENTRIES = Object.freeze(
  entries.filter((e) => e.recipeFamily === 'water_flow')
);

export const CASCADE_MIST_RECIPE_ENTRIES = Object.freeze(
  entries.filter((e) => e.recipeFamily === 'cascade_mist')
);

export const ATMOSPHERE_PARTICLE_RECIPE_ENTRIES = Object.freeze(
  entries.filter((e) => e.recipeFamily === 'atmosphere_particle')
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,
  async load(scope = null) {
    const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      instances,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c7_atmo_cascade_cliff_thunder: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([74, 67, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.85, y: 0, z: -1.9 }), max: Object.freeze({ x: 1.85, y: 3.35, z: 1.9 }) }) }),
  c7_atmo_cascade_icicle_drape: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([74, 67, 71]), bounds: Object.freeze({ min: Object.freeze({ x: -1.85, y: 0, z: -1.775 }), max: Object.freeze({ x: 1.85, y: 3.35, z: 1.775 }) }) }),
  c7_atmo_cascade_karst_darkriver: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([80, 98, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -2, y: 0, z: -2 }), max: Object.freeze({ x: 2, y: 4.9, z: 2 }) }) }),
  c7_atmo_cascade_mossrock_rill: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([76, 63, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.9, y: 0, z: -1.9 }), max: Object.freeze({ x: 1.9, y: 3.15, z: 1.9 }) }) }),
  c7_atmo_cascade_thermal_steam: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([80, 82, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -2, y: 0, z: -2 }), max: Object.freeze({ x: 2, y: 4.1, z: 2 }) }) }),
  c7_atmo_cascade_twin_whitewater: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([84, 92, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -2.1, y: 0, z: -2 }), max: Object.freeze({ x: 2.1, y: 4.6, z: 2 }) }) }),
  c7_atmo_fog_autumn_leaf_drift: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([55, 55, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.375, y: 0, z: -1.175 }), max: Object.freeze({ x: 1.375, y: 2.75, z: 1.175 }) }) }),
  c7_atmo_fog_clear_sun_motes: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([49, 39, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -1.225, y: 0, z: -1.225 }), max: Object.freeze({ x: 1.225, y: 1.95, z: 1.225 }) }) }),
  c7_atmo_fog_harbor_brine_mist: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([49, 59, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -1.225, y: 0, z: -1.225 }), max: Object.freeze({ x: 1.225, y: 2.95, z: 1.225 }) }) }),
  c7_atmo_fog_marsh_night_miasma: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([51, 47, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.275, y: 0, z: -1.175 }), max: Object.freeze({ x: 1.275, y: 2.35, z: 1.175 }) }) }),
  c7_atmo_fog_pine_golden_haze: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([47, 59, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.175, y: 0, z: -1.175 }), max: Object.freeze({ x: 1.175, y: 2.95, z: 1.175 }) }) }),
  c7_atmo_fog_sakura_petal_shower: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([47, 51, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.175, y: 0, z: -1.175 }), max: Object.freeze({ x: 1.175, y: 2.55, z: 1.175 }) }) }),
  c7_atmo_fog_spring_valley_dawn: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([65, 34, 65]), bounds: Object.freeze({ min: Object.freeze({ x: -1.625, y: 0, z: -1.625 }), max: Object.freeze({ x: 1.625, y: 1.7, z: 1.625 }) }) }),
  c7_atmo_fog_summer_firefly_night: Object.freeze({ mod: _w7bS2Mod13, vs: 0.05, span: Object.freeze([47, 49, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.175, y: 0, z: -1.175 }), max: Object.freeze({ x: 1.175, y: 2.45, z: 1.175 }) }) }),
  c7_atmo_fog_volcanic_float_ash: Object.freeze({ mod: _w7bS2Mod14, vs: 0.05, span: Object.freeze([55, 46, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.375, y: 0, z: -1.4 }), max: Object.freeze({ x: 1.375, y: 2.3, z: 1.4 }) }) }),
  c7_atmo_fog_winter_ridge_spindrift: Object.freeze({ mod: _w7bS2Mod15, vs: 0.05, span: Object.freeze([64, 40, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -1.6, y: 0, z: -1.6 }), max: Object.freeze({ x: 1.6, y: 2, z: 1.6 }) }) }),
  c7_atmo_water_brackish_estuary: Object.freeze({ mod: _w7bS2Mod16, vs: 0.05, span: Object.freeze([69, 30, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -1.725, y: 0, z: -1.675 }), max: Object.freeze({ x: 1.725, y: 1.5, z: 1.675 }) }) }),
  c7_atmo_water_frozen_rift: Object.freeze({ mod: _w7bS2Mod17, vs: 0.05, span: Object.freeze([88, 34, 79]), bounds: Object.freeze({ min: Object.freeze({ x: -2.2, y: 0, z: -1.975 }), max: Object.freeze({ x: 2.2, y: 1.7, z: 1.975 }) }) }),
  c7_atmo_water_humus_marsh: Object.freeze({ mod: _w7bS2Mod18, vs: 0.05, span: Object.freeze([81, 23, 81]), bounds: Object.freeze({ min: Object.freeze({ x: -2.025, y: 0, z: -2.025 }), max: Object.freeze({ x: 2.025, y: 1.15, z: 2.025 }) }) }),
  c7_atmo_water_rapid_channel: Object.freeze({ mod: _w7bS2Mod19, vs: 0.05, span: Object.freeze([81, 41, 81]), bounds: Object.freeze({ min: Object.freeze({ x: -2.025, y: 0, z: -2.025 }), max: Object.freeze({ x: 2.025, y: 2.05, z: 2.025 }) }) }),
  c7_atmo_water_shoal_bay: Object.freeze({ mod: _w7bS2Mod20, vs: 0.05, span: Object.freeze([61, 37, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -1.525, y: 0, z: -1.425 }), max: Object.freeze({ x: 1.525, y: 1.85, z: 1.425 }) }) }),
  c7_atmo_water_still_deep_lake: Object.freeze({ mod: _w7bS2Mod21, vs: 0.05, span: Object.freeze([61, 41, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -1.525, y: 0, z: -1.425 }), max: Object.freeze({ x: 1.525, y: 2.05, z: 1.425 }) }) }),
  c7_atmo_water_subterranean_glow: Object.freeze({ mod: _w7bS2Mod22, vs: 0.05, span: Object.freeze([71, 37, 71]), bounds: Object.freeze({ min: Object.freeze({ x: -1.775, y: 0, z: -1.775 }), max: Object.freeze({ x: 1.775, y: 1.85, z: 1.775 }) }) }),
  c7_atmo_water_sulfur_thermal: Object.freeze({ mod: _w7bS2Mod23, vs: 0.05, span: Object.freeze([71, 39, 71]), bounds: Object.freeze({ min: Object.freeze({ x: -1.775, y: 0, z: -1.775 }), max: Object.freeze({ x: 1.775, y: 1.95, z: 1.775 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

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

export const pack = Object.freeze({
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

export default pack;

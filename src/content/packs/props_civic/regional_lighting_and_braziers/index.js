/**
 * @file src/content/packs/props_civic/regional_lighting_and_braziers/index.js
 * Lazy zero-Three.js aggregation pack (`pack_regional_lighting_and_braziers`,
 * 6 iconic cultural outdoor streetlamps, waystation lanterns & atmospheric brazier pillars).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { LAMPS_A_BUILDERS } from './lampsA.js';
import { LAMPS_B_BUILDERS } from './lampsB.js';

export const PACK_ID = 'pack_regional_lighting_and_braziers';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const LIGHTING_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'underdark_drow_enclave',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...LAMPS_A_BUILDERS,
  ...LAMPS_B_BUILDERS,
});

/**
 * Direct mapping from each cultural streetlamp or brazier pillar to its canonical
 * polity/enclave, world-atlas anchor site, sub-biomes, and dusk/night Kelvin light signature
 * aligned with `seed_lighting_frame.gd`.
 */
export const LIGHTING_BIOME_LINKS = Object.freeze({
  lgt_morningstar_wrought_streetlamp: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'alluvial']),
    lampRole: 'capital_gooseneck_streetlamp',
    kelvin: 2450,
    thermalBand: 'warm',
    emissiveHex: '#f0b84e',
    lightTone: 'warm_amber',
    attenuationRadiusM: 12.5,
    spacingHintM: 14,
  }),
  lgt_copperanvil_brass_arc_lamp: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    primarySubBiome: 'terracotta_canyon',
    subBiomes: Object.freeze(['terracotta_canyon', 'basalt_gorge', 'red_mesa', 'copper_uplands']),
    lampRole: 'twin_arc_boiler_lamp',
    kelvin: 2900,
    thermalBand: 'warm',
    emissiveHex: '#f0cc62',
    lightTone: 'warm_golden_arc',
    attenuationRadiusM: 15.0,
    spacingHintM: 16,
  }),
  lgt_emeraldbough_dew_vine_lamp: Object.freeze({
    polityId: 'concord_emerald_bough',
    capitalCityId: 'capital_emeraldbough_whitebirch',
    hubSiteId: 'capital_emeraldbough_whitebirch',
    primarySubBiome: 'whispering_forest',
    subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'eastmere_woods', 'eastmere_lowlands']),
    lampRole: 'woodland_dew_pod_crook_lamp',
    kelvin: 4100,
    thermalBand: 'warm',
    emissiveHex: '#9ee87c',
    lightTone: 'luminous_emerald_gold',
    attenuationRadiusM: 11.5,
    spacingHintM: 13,
  }),
  lgt_frostgate_blueflame_torch_pillar: Object.freeze({
    polityId: 'marches_ironthorn',
    capitalCityId: 'capital_ironthorn_frostgate',
    hubSiteId: 'capital_ironthorn_frostgate',
    primarySubBiome: 'alpine_snowpeak',
    subBiomes: Object.freeze(['alpine_snowpeak', 'snow_divide', 'white_horn_range', 'white_horn_foothills']),
    lampRole: 'wind_baffle_brazier_pillar',
    kelvin: 6800,
    thermalBand: 'cool',
    emissiveHex: '#4cd8e8',
    lightTone: 'cool_copper_teal',
    attenuationRadiusM: 14.0,
    spacingHintM: 15,
  }),
  lgt_desert_pierced_brass_lantern_post: Object.freeze({
    polityId: 'neutral_steppe_nomad_khanate',
    regionId: 'amber_canyon_badlands',
    capitalCityId: null,
    hubSiteId: 'town_caravan_crossing',
    primarySubBiome: 'amber_canyon_badlands',
    subBiomes: Object.freeze(['amber_canyon_badlands', 'terracotta_canyon', 'red_mesa', 'salt_flat_basin']),
    lampRole: 'oasis_pierced_brass_lantern',
    kelvin: 2200,
    thermalBand: 'warm',
    emissiveHex: '#f0b646',
    lightTone: 'warm_honey',
    attenuationRadiusM: 12.0,
    spacingHintM: 14,
  }),
  lgt_drow_violet_crystal_sconce_pillar: Object.freeze({
    polityId: 'underdark_drow_enclave',
    regionId: 'underdark_mycelium_cavern',
    capitalCityId: null,
    hubSiteId: 'town_mistfen',
    primarySubBiome: 'underdark_mycelium_cavern',
    subBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    lampRole: 'underdark_crystal_sconce_spire',
    kelvin: 9200,
    thermalBand: 'cool',
    emissiveHex: '#b868f0',
    lightTone: 'cool_astral_violet',
    attenuationRadiusM: 13.0,
    spacingHintM: 14,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'lgt_morningstar_wrought_streetlamp',
    name: '晨星锻铁鹅颈琥珀街灯',
    nameEn: 'Morningstar Wrought Streetlamp',
    role: 'capital_gooseneck_streetlamp',
    vs: 0.025,
    bounds: {
      min: { x: -0.5, y: 0, z: -0.2875 },
      max: { x: 0.5, y: 3.575, z: 0.2875 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'foliage', 'forged_metal', 'glaze', 'iron', 'stone'],
  },
  {
    id: 'lgt_copperanvil_brass_arc_lamp',
    name: '铜砧双臂锅炉金弧路灯',
    nameEn: 'Copperanvil Brass Arc Lamp',
    role: 'twin_arc_boiler_lamp',
    vs: 0.025,
    bounds: {
      min: { x: -0.5625, y: 0, z: -0.3125 },
      max: { x: 0.5625, y: 3.6, z: 0.3125 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glaze', 'iron', 'stone'],
  },
  {
    id: 'lgt_emeraldbough_dew_vine_lamp',
    name: '翠环白桦藤缠露荚花灯',
    nameEn: 'Emerald Bough Dew Vine Lamp',
    role: 'woodland_dew_pod_crook_lamp',
    vs: 0.025,
    bounds: {
      min: { x: -0.4875, y: 0, z: -0.3 },
      max: { x: 0.4875, y: 3.625, z: 0.3 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'foliage', 'soil', 'stone', 'timber'],
  },
  {
    id: 'lgt_frostgate_blueflame_torch_pillar',
    name: '霜门铜盐蓝焰防风火柱',
    nameEn: 'Frostgate Blueflame Torch Pillar',
    role: 'wind_baffle_brazier_pillar',
    vs: 0.025,
    bounds: {
      min: { x: -0.3625, y: 0, z: -0.3625 },
      max: { x: 0.3625, y: 3.375, z: 0.3625 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'ice', 'iron', 'snow', 'stone'],
  },
  {
    id: 'lgt_desert_pierced_brass_lantern_post',
    name: '沙海镂星锤铜蜂蜜提灯柱',
    nameEn: 'Desert Pierced Brass Lantern Post',
    role: 'oasis_pierced_brass_lantern',
    vs: 0.025,
    bounds: {
      min: { x: -0.525, y: 0, z: -0.2875 },
      max: { x: 0.525, y: 3.575, z: 0.2875 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'glaze', 'sand', 'stone', 'timber'],
  },
  {
    id: 'lgt_drow_violet_crystal_sconce_pillar',
    name: '幽暗银蛛爪紫晶壁灯柱',
    nameEn: 'Drow Violet Crystal Sconce Pillar',
    role: 'underdark_crystal_sconce_spire',
    vs: 0.025,
    bounds: {
      min: { x: -0.3375, y: 0, z: -0.3625 },
      max: { x: 0.3375, y: 3.775, z: 0.3625 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'foliage', 'forged_metal', 'glaze', 'iron', 'stone'],
  },
]);

function bindScopeDispose(handle, scope) {
  if (!handle || typeof handle.dispose !== 'function') return handle;
  if (!scope || typeof scope.onDispose !== 'function' || scope.disposed) return handle;
  const rawDispose = handle.dispose.bind(handle);
  let disposed = false;
  let cancelScope = null;
  const safeDispose = () => {
    if (disposed) return;
    disposed = true;
    const cancel = cancelScope;
    cancelScope = null;
    cancel?.();
    rawDispose();
  };
  try {
    cancelScope = scope.onDispose(() => {
      cancelScope = null;
      safeDispose();
    });
  } catch (err) {
    safeDispose();
    throw err;
  }
  const desc = Object.getOwnPropertyDescriptor(handle, 'dispose');
  if (!desc || desc.writable) handle.dispose = safeDispose;
  return handle;
}

function normalizeEntry(spec) {
  const { id, name, nameEn, role, vs } = spec;
  const rawBuild = BUILDERS[id];
  const lightingLink = LIGHTING_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), regional outdoor streetlamp (${lightingLink.kelvin}K ${lightingLink.lightTone}) for ${lightingLink.primarySubBiome} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'regional_lighting_and_braziers',
    'streetlamp',
    'outdoor_lighting',
    lightingLink.polityId,
    lightingLink.primarySubBiome,
    lightingLink.thermalBand,
    role,
    CATEGORY,
  ]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: CATEGORY,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(64, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(3600, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([...spec.materialKeys]),
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: GEOMETRY_PRIMITIVES,
  });
  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 38,
    elevationDeg: 22,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const dimensions = Object.freeze({
    widthM,
    heightM,
    depthM,
    footprintRadiusM: +((Math.max(widthM, depthM) * 0.5).toFixed(4)),
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 18,
    clearanceRadiusM: +Math.max(0.75, Math.max(widthM, depthM) * 0.55).toFixed(3),
    polityId: lightingLink.polityId,
    preferredBiomes: lightingLink.subBiomes,
    role,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object' && handle.craftTier !== 'v3_mastercraft') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
    }
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  }

  function createInstance() {
    return new PlaceableInteriorFurnishingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      functionalSlotType: 'decor',
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: false,
    });
  }

  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${role}_primary`,
      label: nameEn,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.5).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.15).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.65).toFixed(3) }),
        yawRad: Math.PI,
      }),
    }),
  ]);
  const furnishingMeta = Object.freeze({
    functionalSlotType: 'decor',
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    lightingLink,
    interactionSockets,
  });

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    polityId: lightingLink.polityId,
    biome: lightingLink.primarySubBiome,
    lightingLink,
    dimensions,
    placement,
    furnishingMeta,
    tags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    budget,
    iconRecipe,
    voxelSizeMeters: vs,
    createInstance,
    buildVisual,
    build,
  });
}

export const ENTRIES = Object.freeze(ENTRY_SPECS.map(normalizeEntry));
export const entries = ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: LIGHTING_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  lightingBiomeLinks: LIGHTING_BIOME_LINKS,
  entries: ENTRIES,
  async load(scope = null) {
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    const instances = Object.freeze(activeEntries.map((entry) => entry.createInstance()));
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const cancel = cancelScope;
      cancelScope = null;
      cancel?.();
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      cancelScope = scope.onDispose(() => {
        cancelScope = null;
        dispose();
      });
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: activeEntries,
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

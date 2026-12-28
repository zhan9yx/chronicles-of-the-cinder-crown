/**
 * @file src/content/packs/props_civic/regional_signage_and_roadside/index.js
 * Lazy zero-Three.js aggregation pack (`pack_regional_signage_and_roadside`,
 * 6 iconic polity corridor & roadside storytelling waymarkers covering all 7 road corridors
 * in `godot/data/world_atlas_v1.json`).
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
import { WAYMARKERS_A_BUILDERS } from './waymarkersA.js';
import { WAYMARKERS_B_BUILDERS } from './waymarkersB.js';

export const PACK_ID = 'pack_regional_signage_and_roadside';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...WAYMARKERS_A_BUILDERS,
  ...WAYMARKERS_B_BUILDERS,
});

/**
 * Direct mapping from each regional corridor waymarker to its canonical polity ID,
 * capital/hub anchor, world-atlas road corridor IDs, and sub-biomes.
 */
export const CORRIDOR_WAYMARKER_LINKS = Object.freeze({
  rds_morningstar_heraldic_milestone: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    roadIds: Object.freeze(['grain_road']),
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'alluvial']),
    waymarkerRole: 'royal_milestone_obelisk',
    spacingHintM: 95,
  }),
  rds_copperanvil_brass_waymarker_post: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    roadIds: Object.freeze(['west_trade', 'copper_crest_road']),
    primarySubBiome: 'terracotta_canyon',
    subBiomes: Object.freeze(['terracotta_canyon', 'basalt_gorge', 'red_mesa', 'copper_uplands']),
    waymarkerRole: 'foundry_compass_signpost',
    spacingHintM: 90,
  }),
  rds_emeraldbough_woven_bough_wayarch: Object.freeze({
    polityId: 'concord_emerald_bough',
    capitalCityId: 'capital_emeraldbough_whitebirch',
    hubSiteId: 'capital_emeraldbough_whitebirch',
    roadIds: Object.freeze(['east_forest', 'east_mere_road']),
    primarySubBiome: 'whispering_forest',
    subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'eastmere_woods', 'eastmere_lowlands']),
    waymarkerRole: 'woodland_trail_arch',
    spacingHintM: 120,
  }),
  rds_ironthorn_spiked_border_tollgate: Object.freeze({
    polityId: 'marches_ironthorn',
    capitalCityId: 'capital_ironthorn_frostgate',
    hubSiteId: 'capital_ironthorn_frostgate',
    roadIds: Object.freeze(['north_pass', 'white_horn_pass']),
    primarySubBiome: 'alpine_snowpeak',
    subBiomes: Object.freeze(['alpine_snowpeak', 'snow_divide', 'white_horn_range', 'white_horn_foothills']),
    waymarkerRole: 'frontier_border_tollgate',
    spacingHintM: 160,
  }),
  rds_greyharbor_anchor_tide_bell_post: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    capitalCityId: 'pilot_port_hydro_megacity',
    hubSiteId: 'pilot_port_hydro_megacity',
    roadIds: Object.freeze(['west_trade', 'east_forest', 'grain_road']),
    primarySubBiome: 'coastal_bay',
    subBiomes: Object.freeze(['coastal_bay', 'marsh_fen', 'alluvial']),
    waymarkerRole: 'maritime_channel_marker',
    spacingHintM: 100,
  }),
  rds_steppe_painted_totem_waypost: Object.freeze({
    polityId: 'neutral_steppe_nomad_khanate',
    capitalCityId: null,
    hubSiteId: 'town_steppe',
    roadIds: Object.freeze(['east_mere_road', 'north_pass']),
    primarySubBiome: 'highland_steppe',
    subBiomes: Object.freeze(['highland_steppe', 'wind_grassland', 'windscar_prairie']),
    waymarkerRole: 'nomad_steppe_totem_post',
    spacingHintM: 110,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'rds_morningstar_heraldic_milestone',
    name: '晨星白灰岩纹章里程碑',
    nameEn: 'Morningstar Heraldic Milestone',
    role: 'royal_milestone_obelisk',
    vs: 0.025,
    bounds: {
      min: { x: -0.6875, y: 0, z: -0.5625 },
      max: { x: 0.6875, y: 3.325, z: 0.5625 },
    },
    materialKeys: ['ashlar', 'stone', 'glaze', 'timber', 'brass', 'iron', 'forged_metal', 'glass', 'emissive_rune', 'foliage'],
  },
  {
    id: 'rds_copperanvil_brass_waymarker_post',
    name: '铜砧黄铜齿轮路标柱',
    nameEn: 'Copperanvil Brass Waymarker Post',
    role: 'foundry_compass_signpost',
    vs: 0.025,
    bounds: {
      min: { x: -0.825, y: 0, z: -0.5625 },
      max: { x: 0.825, y: 3.25, z: 0.5625 },
    },
    materialKeys: ['stone', 'ashlar', 'brass', 'iron', 'forged_metal', 'timber', 'glaze', 'glass', 'emissive_rune'],
  },
  {
    id: 'rds_emeraldbough_woven_bough_wayarch',
    name: '翠环活木藤蔓花拱门',
    nameEn: 'Emerald Bough Woven Wayarch',
    role: 'woodland_trail_arch',
    vs: 0.025,
    bounds: {
      min: { x: -1.5375, y: 0, z: -0.3875 },
      max: { x: 1.5375, y: 3.625, z: 0.3875 },
    },
    materialKeys: ['timber', 'endgrain', 'stone', 'soil', 'foliage', 'brass', 'thatch', 'glass', 'emissive_rune'],
  },
  {
    id: 'rds_ironthorn_spiked_border_tollgate',
    name: '铁荆北境尖刺边关拦路杆',
    nameEn: 'Ironthorn Spiked Border Tollgate',
    role: 'frontier_border_tollgate',
    vs: 0.025,
    bounds: {
      min: { x: -1.8125, y: 0, z: -0.6 },
      max: { x: 1.8125, y: 2.925, z: 0.6 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'glass', 'emissive_rune', 'snow'],
  },
  {
    id: 'rds_greyharbor_anchor_tide_bell_post',
    name: '灰帆港铁锚潮钟航标柱',
    nameEn: 'Greyharbor Anchor Tide Bell Post',
    role: 'maritime_channel_marker',
    vs: 0.025,
    bounds: {
      min: { x: -0.8125, y: 0, z: -0.5625 },
      max: { x: 0.8125, y: 3.65, z: 0.5625 },
    },
    materialKeys: ['stone', 'timber', 'endgrain', 'thatch', 'brass', 'iron', 'forged_metal', 'glass', 'emissive_rune', 'foliage'],
  },
  {
    id: 'rds_steppe_painted_totem_waypost',
    name: '草原彩绘双马头图腾路标',
    nameEn: 'Steppe Painted Totem Waypost',
    role: 'nomad_steppe_totem_post',
    vs: 0.025,
    bounds: {
      min: { x: -1.075, y: 0, z: -0.5375 },
      max: { x: 1.075, y: 3.625, z: 0.5375 },
    },
    materialKeys: ['stone', 'soil', 'timber', 'endgrain', 'glaze', 'brass', 'iron', 'silk', 'thatch', 'fur'],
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
  const corridorLink = CORRIDOR_WAYMARKER_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), roadside corridor waymarker for ${corridorLink.polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'regional_signage_and_roadside',
    'corridor_waymarker',
    'roadside_landmark',
    corridorLink.polityId,
    corridorLink.primarySubBiome,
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
    elevationDeg: 24,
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
    footprintRadiusM: +Math.max(widthM, depthM).toFixed(4) * 0.5,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 18,
    clearanceRadiusM: +Math.max(0.9, Math.max(widthM, depthM) * 0.55).toFixed(3),
    polityId: corridorLink.polityId,
    roadIds: corridorLink.roadIds,
    preferredBiomes: corridorLink.subBiomes,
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
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.55).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.15).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.7).toFixed(3) }),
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
    corridorLink,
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
    polityId: corridorLink.polityId,
    biome: corridorLink.primarySubBiome,
    corridorLink,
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  corridorWaymarkerLinks: CORRIDOR_WAYMARKER_LINKS,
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

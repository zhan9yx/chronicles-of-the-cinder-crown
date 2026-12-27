/**
 * @file src/content/packs/props_civic/heraldic_banners_and_festivals/index.js
 * Lazy zero-Three.js aggregation pack (`pack_heraldic_banners_and_festivals`,
 * 6 polity heraldic standards, festival lantern arches & faction territory markers).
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
import { BANNERS_A_BUILDERS } from './bannersA.js';
import { BANNERS_B_BUILDERS } from './bannersB.js';

export const PACK_ID = 'pack_heraldic_banners_and_festivals';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const HERALDIC_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'kingdom_greyharbor_south',
  'blacksail_corsair_syndicate',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...BANNERS_A_BUILDERS,
  ...BANNERS_B_BUILDERS,
});

/**
 * Direct mapping from each heraldic standard, festival garland, or territory
 * marker to its canonical polity/faction ID, anchor hub, and sub-biomes.
 */
export const HERALDIC_POLITY_LINKS = Object.freeze({
  bnr_morningstar_sun_standard: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'alluvial']),
    markerRole: 'royal_heraldic_standard',
    spacingHintM: 42,
  }),
  bnr_copperanvil_forge_gear_pennant: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    primarySubBiome: 'terracotta_canyon',
    subBiomes: Object.freeze(['terracotta_canyon', 'basalt_gorge', 'red_mesa', 'copper_uplands']),
    markerRole: 'guild_forge_standard',
    spacingHintM: 44,
  }),
  bnr_emeraldbough_leaf_arch_garland: Object.freeze({
    polityId: 'concord_emerald_bough',
    capitalCityId: 'capital_emeraldbough_whitebirch',
    hubSiteId: 'capital_emeraldbough_whitebirch',
    primarySubBiome: 'whispering_forest',
    subBiomes: Object.freeze(['whispering_forest', 'silverwoods', 'eastmere_woods', 'eastmere_lowlands']),
    markerRole: 'festival_lantern_arch_garland',
    spacingHintM: 36,
  }),
  bnr_ironthorn_blackiron_war_standard: Object.freeze({
    polityId: 'marches_ironthorn',
    capitalCityId: 'capital_ironthorn_frostgate',
    hubSiteId: 'capital_ironthorn_frostgate',
    primarySubBiome: 'alpine_snowpeak',
    subBiomes: Object.freeze(['alpine_snowpeak', 'snow_divide', 'white_horn_range', 'white_horn_foothills']),
    markerRole: 'frontier_war_standard',
    spacingHintM: 48,
  }),
  bnr_greyharbor_tide_signal_mast: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    capitalCityId: 'pilot_port_hydro_megacity',
    hubSiteId: 'pilot_port_hydro_megacity',
    primarySubBiome: 'coastal_bay',
    subBiomes: Object.freeze(['coastal_bay', 'marsh_fen', 'alluvial']),
    markerRole: 'maritime_signal_standard',
    spacingHintM: 45,
  }),
  bnr_blacksail_corsair_jolly_totem: Object.freeze({
    polityId: 'blacksail_corsair_syndicate',
    factionAliasIds: Object.freeze(['faction_blacksail_pirate_fleet']),
    capitalCityId: null,
    hubSiteId: 'pilot_port_hydro_megacity',
    primarySubBiome: 'shipwreck_river_cove',
    subBiomes: Object.freeze(['shipwreck_river_cove', 'coastal_bay', 'sea_cliff']),
    markerRole: 'corsair_territory_marker',
    spacingHintM: 52,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'bnr_morningstar_sun_standard',
    name: '晨星日芒王室燕尾旗杆',
    nameEn: 'Morningstar Sun Standard',
    role: 'royal_heraldic_standard',
    vs: 0.025,
    bounds: {
      min: { x: -0.6875, y: 0, z: -0.5125 },
      max: { x: 0.6875, y: 4.45, z: 0.5125 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage', 'forged_metal', 'glaze', 'silk', 'stone', 'timber'],
  },
  {
    id: 'bnr_copperanvil_forge_gear_pennant',
    name: '铜砧齿轮铁砧行会战旗',
    nameEn: 'Copperanvil Forge Gear Pennant',
    role: 'guild_forge_standard',
    vs: 0.025,
    bounds: {
      min: { x: -0.7875, y: 0, z: -0.4875 },
      max: { x: 0.7875, y: 4.25, z: 0.4875 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'forged_metal', 'glass', 'glaze', 'iron', 'silk', 'stone'],
  },
  {
    id: 'bnr_emeraldbough_leaf_arch_garland',
    name: '翠环白桦花灯庆典拱彩',
    nameEn: 'Emerald Bough Leaf Arch Garland',
    role: 'festival_lantern_arch_garland',
    vs: 0.025,
    bounds: {
      min: { x: -2.1125, y: 0, z: -0.4125 },
      max: { x: 2.1125, y: 3.65, z: 0.4125 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'foliage', 'glass', 'silk', 'soil', 'stone', 'thatch', 'timber'],
  },
  {
    id: 'bnr_ironthorn_blackiron_war_standard',
    name: '铁荆黑铁棘刺军团战旗',
    nameEn: 'Ironthorn Blackiron War Standard',
    role: 'frontier_war_standard',
    vs: 0.025,
    bounds: {
      min: { x: -0.7625, y: 0, z: -0.4875 },
      max: { x: 0.7625, y: 4.45, z: 0.4875 },
    },
    materialKeys: ['ashlar', 'brass', 'fabric', 'forged_metal', 'glaze', 'iron', 'silk', 'snow', 'stone', 'tile'],
  },
  {
    id: 'bnr_greyharbor_tide_signal_mast',
    name: '灰帆港双帜潮讯信号桅',
    nameEn: 'Greyharbor Tide Signal Mast',
    role: 'maritime_signal_standard',
    vs: 0.025,
    bounds: {
      min: { x: -0.925, y: 0, z: -0.5625 },
      max: { x: 0.925, y: 4.5, z: 0.5625 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'foliage', 'forged_metal', 'glass', 'iron', 'silk', 'stone', 'thatch', 'timber'],
  },
  {
    id: 'bnr_blacksail_corsair_jolly_totem',
    name: '黑帆海盗骷髅界标旗杆',
    nameEn: 'Blacksail Corsair Jolly Totem',
    role: 'corsair_territory_marker',
    vs: 0.025,
    bounds: {
      min: { x: -0.775, y: 0, z: -0.5125 },
      max: { x: 0.775, y: 4.15, z: 0.5125 },
    },
    materialKeys: ['brass', 'emissive_rune', 'fabric', 'forged_metal', 'glass', 'iron', 'sand', 'silk', 'stone', 'thatch', 'timber'],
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
  const polityLink = HERALDIC_POLITY_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), heraldic standard and territory marker for ${polityLink.polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'heraldic_banners_and_festivals',
    'heraldic_standard',
    'territory_marker',
    polityLink.polityId,
    polityLink.primarySubBiome,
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
    polityId: polityLink.polityId,
    preferredBiomes: polityLink.subBiomes,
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
    polityLink,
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
    polityId: polityLink.polityId,
    biome: polityLink.primarySubBiome,
    polityLink,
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
  polityIds: HERALDIC_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  heraldicPolityLinks: HERALDIC_POLITY_LINKS,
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

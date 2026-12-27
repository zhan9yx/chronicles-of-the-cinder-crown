/**
 * @file src/content/packs/furnishings/cultural_market_wagons_and_stalls/index.js
 * Lazy zero-Three.js cultural marketplace stalls & merchant booths pack
 * (`pack_cultural_market_wagons_and_stalls`, domain: 'furnishings', 5 assets @ 0.03m).
 *
 * Exports `MARKET_STALL_POLITY_LINKS`, `ENTRIES`, and `pack`.
 * Pure JS, zero three imports, zero matte fallback, zero static baked fluids.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  INTERIOR_FURNISHING_SLOT_TYPES,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  FISHMONGER_FLUID_CONTAINERS,
  MARKET_STALLS_A_BUILDERS,
  MKT_VS,
} from './stallsA.js';
import { MARKET_STALLS_B_BUILDERS } from './stallsB.js';

export const PACK_ID = 'pack_cultural_market_wagons_and_stalls';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const MARKET_STALL_POLITY_IDS = Object.freeze([
  'concord_emerald_bough',
  'commonwealth_copperanvil',
  'kingdom_greyharbor_south',
  'neutral_steppe_nomad_khanate',
  'kingdom_morningstar',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...MARKET_STALLS_A_BUILDERS,
  ...MARKET_STALLS_B_BUILDERS,
});

/**
 * Direct mapping from each cultural marketplace stall to its canonical polity,
 * verified world-atlas hub site, road corridor IDs, zone roles, and preferred sub-biomes.
 */
export const MARKET_STALL_POLITY_LINKS = Object.freeze({
  mkt_emerald_herbalist_flower_cart: Object.freeze({
    polityId: 'concord_emerald_bough',
    capitalCityId: 'capital_emeraldbough_whitebirch',
    hubSiteId: 'capital_emeraldbough_whitebirch',
    roadIds: Object.freeze(['east_forest']),
    stationRole: 'herbalist_flower_cart',
    zoneRoles: Object.freeze(['market_square', 'apothecary_row', 'guild_promenade']),
    primarySubBiome: 'emerald_druid_grove',
    subBiomes: Object.freeze(['emerald_druid_grove', 'whispering_forest', 'wildflower_meadow']),
    recommendedRadiusM: 1.65,
    spacingHintM: 10,
  }),
  mkt_copperanvil_gemcutter_and_locksmith_booth: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    roadIds: Object.freeze(['west_trade', 'copper_crest_road']),
    stationRole: 'gemcutter_locksmith_booth',
    zoneRoles: Object.freeze(['market_square', 'artisan_arcade', 'foundry_yard']),
    primarySubBiome: 'copper_uplands',
    subBiomes: Object.freeze(['copper_uplands', 'terracotta_canyon', 'basalt_gorge']),
    recommendedRadiusM: 1.7,
    spacingHintM: 11,
  }),
  mkt_greyharbor_fishmonger_ice_counter: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    capitalCityId: 'pilot_port_hydro_megacity',
    hubSiteId: 'pilot_port_hydro_megacity',
    roadIds: Object.freeze(['west_trade', 'grain_road', 'east_forest']),
    stationRole: 'fishmonger_ice_counter',
    zoneRoles: Object.freeze(['harbor_quay', 'market_square', 'fish_wharf']),
    primarySubBiome: 'coastal_bay',
    subBiomes: Object.freeze(['coastal_bay', 'alluvial', 'marsh_fen']),
    recommendedRadiusM: 1.75,
    spacingHintM: 10,
  }),
  mkt_steppe_spice_and_carpet_bazaar: Object.freeze({
    polityId: 'neutral_steppe_nomad_khanate',
    capitalCityId: null,
    hubSiteId: 'town_steppe',
    roadIds: Object.freeze(['east_mere_road', 'north_pass']),
    stationRole: 'spice_carpet_bazaar',
    zoneRoles: Object.freeze(['steppe_market', 'caravan_camp', 'market_square']),
    primarySubBiome: 'highland_steppe',
    subBiomes: Object.freeze(['highland_steppe', 'wind_grassland', 'windscar_prairie']),
    recommendedRadiusM: 1.9,
    spacingHintM: 12,
  }),
  mkt_morningstar_baker_and_cheese_stall: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    roadIds: Object.freeze(['grain_road']),
    stationRole: 'baker_cheese_stall',
    zoneRoles: Object.freeze(['market_square', 'bakery_loading_bay', 'guild_promenade']),
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'windmill_terraced_fields']),
    recommendedRadiusM: 1.7,
    spacingHintM: 10,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'mkt_emerald_herbalist_flower_cart',
    name: '翡翠枝白桦花艺药草手推车',
    nameEn: 'Emerald Bough Herbalist Flower Cart',
    role: 'herbalist_flower_cart',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.COUNTER,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 7,
    vs: MKT_VS,
    bounds: {
      min: { x: -1.26, y: 0, z: -0.84 },
      max: { x: 1.26, y: 2.28, z: 0.84 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage', 'glass', 'glaze', 'iron', 'silk', 'soil', 'thatch', 'timber'],
    sockets: [
      { id: 'flower_cart_counter_front', label: 'Blooming Flower Boxes Counter', role: 'interact', pos: [0.0, 0.99, 0.56], yawRad: Math.PI },
      { id: 'flower_cart_lavender_bundles', label: 'Hanging Dried Lavender Rack', role: 'inspect', pos: [-0.3, 1.56, 0.39], yawRad: Math.PI },
      { id: 'flower_cart_dew_lantern', label: 'Emerald Dew-Lantern Hook', role: 'toggle_light', pos: [1.05, 1.44, 0.57], yawRad: Math.PI },
    ],
  },
  {
    id: 'mkt_copperanvil_gemcutter_and_locksmith_booth',
    name: '铜砧宝石切磨与铜锁工坊摊',
    nameEn: 'Copperanvil Gemcutter and Locksmith Booth',
    role: 'gemcutter_locksmith_booth',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.COUNTER,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 5,
    vs: MKT_VS,
    bounds: {
      min: { x: -1.32, y: 0, z: -0.78 },
      max: { x: 1.32, y: 2.4, z: 0.78 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal', 'glass', 'glaze', 'iron', 'silk', 'stone', 'timber'],
    sockets: [
      { id: 'gem_booth_velvet_trays', label: 'Velvet Faceted Gem Trays', role: 'interact', pos: [-0.06, 1.11, 0.5], yawRad: Math.PI },
      { id: 'gem_booth_padlock_rail', label: 'Brass Gears and Padlocks Wall', role: 'inspect', pos: [0.36, 1.44, -0.32], yawRad: Math.PI },
      { id: 'gem_booth_forge_lamp', label: 'Amber Forge-Lamp Bracket', role: 'toggle_light', pos: [1.14, 1.44, 0.62], yawRad: Math.PI },
    ],
  },
  {
    id: 'mkt_greyharbor_fishmonger_ice_counter',
    name: '灰港碎冰海鲜鱼摊',
    nameEn: 'Greyharbor Fishmonger Ice Counter',
    role: 'fishmonger_ice_counter',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.COUNTER,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 5,
    vs: MKT_VS,
    bounds: {
      min: { x: -1.38, y: 0, z: -0.84 },
      max: { x: 1.38, y: 2.28, z: 0.84 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'fabric', 'glass', 'glaze', 'ice', 'iron', 'scale', 'silk', 'thatch', 'timber'],
    fluidContainers: FISHMONGER_FLUID_CONTAINERS,
    sockets: [
      { id: 'fish_stall_ice_bed', label: 'Dry Chipped-Ice Catch Bed', role: 'interact', pos: [0.06, 0.96, 0.42], yawRad: Math.PI },
      { id: 'fish_stall_brass_scale', label: 'Hanging Brass Balance Scale', role: 'inspect', pos: [-0.42, 1.35, 0.48], yawRad: Math.PI },
      { id: 'fish_stall_harbor_lantern', label: 'Harbor Brass Ship Lantern', role: 'toggle_light', pos: [1.18, 1.44, 0.58], yawRad: Math.PI },
    ],
  },
  {
    id: 'mkt_steppe_spice_and_carpet_bazaar',
    name: '草原香料织毯游牧大帐摊',
    nameEn: 'Steppe Spice and Carpet Bazaar',
    role: 'spice_carpet_bazaar',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.COUNTER,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 6,
    vs: MKT_VS,
    bounds: {
      min: { x: -1.44, y: 0, z: -0.96 },
      max: { x: 1.44, y: 2.52, z: 0.96 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'fabric', 'fur', 'glass', 'glaze', 'iron', 'sand', 'silk', 'thatch', 'timber'],
    sockets: [
      { id: 'bazaar_spice_bowls', label: 'Stepped Brass Spice Bowls', role: 'interact', pos: [0.0, 0.84, 0.36], yawRad: Math.PI },
      { id: 'bazaar_carpet_rack', label: 'Rolled and Hanging Nomad Carpets', role: 'inspect', pos: [-1.08, 0.9, 0.48], yawRad: Math.PI },
      { id: 'bazaar_pierced_lantern', label: 'Pierced Brass Bazaar Lantern', role: 'toggle_light', pos: [0.0, 1.38, 0.66], yawRad: Math.PI },
    ],
  },
  {
    id: 'mkt_morningstar_baker_and_cheese_stall',
    name: '晨星半木烘焙面包与奶酪摊',
    nameEn: 'Morningstar Baker and Cheese Stall',
    role: 'baker_cheese_stall',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.COUNTER,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 5,
    vs: MKT_VS,
    bounds: {
      min: { x: -1.32, y: 0, z: -0.78 },
      max: { x: 1.32, y: 2.4, z: 0.78 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'glass', 'glaze', 'iron', 'plaster', 'silk', 'thatch', 'timber'],
    sockets: [
      { id: 'bakery_pastry_baskets', label: 'Wicker Loaves and Pastry Baskets', role: 'interact', pos: [-0.39, 1.08, 0.48], yawRad: Math.PI },
      { id: 'bakery_cheese_wheels', label: 'Stacked Golden Cheddar Wheels', role: 'inspect', pos: [0.6, 1.14, 0.42], yawRad: Math.PI },
      { id: 'bakery_street_lantern', label: 'Morningstar Street Lantern', role: 'toggle_light', pos: [1.14, 1.44, 0.62], yawRad: Math.PI },
    ],
  },
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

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
  const { id, name, nameEn, role, functionalSlotType, requiresFrontAccessClearance, maxSlopeDeg, vs } = spec;
  const rawBuild = BUILDERS[id];
  const marketStallLink = MARKET_STALL_POLITY_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const lore = `${name} (${nameEn}), vibrant cultural marketplace stall for ${marketStallLink.polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'cultural_market_wagons_and_stalls',
    'market_stall',
    'merchant_booth',
    marketStallLink.polityId,
    marketStallLink.primarySubBiome,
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
    declaredPrimitives: Math.min(96, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(4800, cap.maxVertices),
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
    footprintRadiusM: marketStallLink.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: marketStallLink.recommendedRadiusM,
    polityId: marketStallLink.polityId,
    preferredBiomes: marketStallLink.subBiomes,
    zoneRoles: marketStallLink.zoneRoles,
    roadIds: marketStallLink.roadIds,
    role,
  });

  const interactionSockets = Object.freeze(spec.sockets.map((s) => Object.freeze({
    id: s.id,
    label: s.label,
    role: s.role,
    approachLocal: Object.freeze({
      position: Object.freeze({
        x: s.pos[0],
        y: s.pos[1],
        z: +(s.pos[2] + (s.yawRad === 0 ? -0.35 : 0.35)).toFixed(3),
      }),
      yawRad: s.yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }),
      yawRad: s.yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({
        x: s.pos[0],
        y: s.pos[1],
        z: +(s.pos[2] + (s.yawRad === 0 ? -0.55 : 0.55)).toFixed(3),
      }),
      yawRad: s.yawRad,
    }),
  })));

  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW,
    footprintD,
    heightM,
    voxelSize: vs,
    voxelSizeMeters: vs,
    requiresFrontAccessClearance,
    forbidStaticWater: true,
    marketStallLink,
    interactionSockets,
    colliders,
    ...(spec.fluidContainers ? { fluidContainers: spec.fluidContainers } : {}),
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
    const inst = new PlaceableInteriorFurnishingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      functionalSlotType,
      footprintW,
      footprintD,
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance,
    });
    inst.polityId = marketStallLink.polityId;
    inst.zoneRoles = marketStallLink.zoneRoles;
    return inst;
  }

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
    forbidStaticWater: true,
    polityId: marketStallLink.polityId,
    biome: marketStallLink.primarySubBiome,
    marketStallLink,
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
    ...(spec.fluidContainers ? { fluidContainers: spec.fluidContainers } : {}),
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

export function verifyCulturalMarketWagonsAndStallsPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: MARKET_STALL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  marketStallPolityLinks: MARKET_STALL_POLITY_LINKS,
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

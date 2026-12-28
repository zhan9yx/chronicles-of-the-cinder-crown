/**
 * @file src/content/packs/props_civic/cultural_banners_carts_and_crates/index.js
 * Lazy zero-Three.js regional trade-road supply carts, mining hopper, cargo pallet,
 * nomad yurt sledge & alpine expedition sled pack
 * (`pack_cultural_banners_carts_and_crates`, domain: 'furnishings', 5 assets @ 0.03m).
 *
 * Exports `TRADE_CART_POLITY_LINKS`, `ENTRIES`, and `pack`.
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
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { TRADE_CARTS_A_BUILDERS, VOXEL_SIZE } from './cartsA.js';
import { TRADE_CARTS_B_BUILDERS } from './cartsB.js';

export const PACK_ID = 'pack_cultural_banners_carts_and_crates';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const TRADE_CART_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'kingdom_greyharbor_south',
  'neutral_steppe_nomad_khanate',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...TRADE_CARTS_A_BUILDERS,
  ...TRADE_CARTS_B_BUILDERS,
});

/**
 * Direct mapping from each regional trade-road transport / cargo prop to its
 * canonical polity, verified world-atlas hub site, road corridor IDs, zone roles,
 * and preferred sub-biomes.
 */
export const TRADE_CART_POLITY_LINKS = Object.freeze({
  trd_morningstar_grain_and_wine_handcart: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    roadIds: Object.freeze(['grain_road']),
    stationRole: 'merchant_grain_handcart',
    zoneRoles: Object.freeze(['market_square', 'trade_road_stop', 'bakery_loading_bay']),
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'alluvial']),
    recommendedRadiusM: 1.5,
    spacingHintM: 14,
  }),
  trd_copperanvil_rail_ore_hopper_cart: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    roadIds: Object.freeze(['west_trade', 'copper_crest_road']),
    stationRole: 'mining_ore_hopper_cart',
    zoneRoles: Object.freeze(['mine_headframe', 'foundry_yard', 'trade_road_stop']),
    primarySubBiome: 'copper_uplands',
    subBiomes: Object.freeze(['copper_uplands', 'terracotta_canyon', 'basalt_gorge', 'red_mesa']),
    recommendedRadiusM: 1.45,
    spacingHintM: 10,
  }),
  trd_greyharbor_spice_and_silk_cargo_pallet: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    capitalCityId: 'pilot_port_hydro_megacity',
    hubSiteId: 'pilot_port_hydro_megacity',
    roadIds: Object.freeze(['west_trade', 'grain_road', 'east_forest']),
    stationRole: 'dockside_cargo_pallet',
    zoneRoles: Object.freeze(['harbor_quay', 'warehouse_apron', 'market_square']),
    primarySubBiome: 'coastal_bay',
    subBiomes: Object.freeze(['coastal_bay', 'alluvial', 'marsh_fen']),
    recommendedRadiusM: 1.6,
    spacingHintM: 9,
  }),
  trd_steppe_nomad_yurt_pack_sledge: Object.freeze({
    polityId: 'neutral_steppe_nomad_khanate',
    capitalCityId: null,
    hubSiteId: 'town_steppe',
    roadIds: Object.freeze(['east_mere_road', 'north_pass']),
    stationRole: 'nomad_pack_sledge',
    zoneRoles: Object.freeze(['caravan_camp', 'trade_road_stop', 'steppe_market']),
    primarySubBiome: 'highland_steppe',
    subBiomes: Object.freeze(['highland_steppe', 'wind_grassland', 'windscar_prairie']),
    recommendedRadiusM: 1.65,
    spacingHintM: 12,
  }),
  trd_alpine_ironthorn_supply_dog_sled: Object.freeze({
    polityId: 'marches_ironthorn',
    capitalCityId: 'capital_ironthorn_frostgate',
    hubSiteId: 'capital_ironthorn_frostgate',
    roadIds: Object.freeze(['north_pass', 'white_horn_pass']),
    stationRole: 'alpine_supply_sled',
    zoneRoles: Object.freeze(['frontier_outpost', 'mountain_pass_depot', 'trade_road_stop']),
    primarySubBiome: 'alpine_snowpeak',
    subBiomes: Object.freeze(['alpine_snowpeak', 'snow_divide', 'white_horn_foothills', 'white_horn_range']),
    recommendedRadiusM: 1.6,
    spacingHintM: 14,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'trd_morningstar_grain_and_wine_handcart',
    name: '晨星谷麦酒桶双轮手推车',
    nameEn: 'Morningstar Grain and Wine Handcart',
    role: 'merchant_grain_handcart',
    functionalSlotType: 'storage_chest',
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 8,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.14, y: 0, z: -0.75 },
      max: { x: 1.14, y: 1.38, z: 0.75 },
    },
    materialKeys: ['brass', 'endgrain', 'fabric', 'forged_metal', 'fur', 'iron', 'silk', 'thatch', 'timber'],
    sockets: [
      { id: 'handcart_pull_shafts', label: 'Pulling Shaft Handles', role: 'interact', pos: [-1.14, 0.48, 0], yawRad: Math.PI * 0.5 },
      { id: 'handcart_wine_spigots', label: 'Wine Cask Brass Spigots', role: 'inspect', pos: [1.02, 0.72, 0], yawRad: -Math.PI * 0.5 },
      { id: 'handcart_bread_basket', label: 'Wicker Bread Basket', role: 'storage', pos: [-0.06, 0.96, 0.36], yawRad: Math.PI },
    ],
  },
  {
    id: 'trd_copperanvil_rail_ore_hopper_cart',
    name: '铜砧铁轨铆铜矿斗车',
    nameEn: 'Copperanvil Rail Ore Hopper Cart',
    role: 'mining_ore_hopper_cart',
    functionalSlotType: 'storage_chest',
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 6,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.08, y: 0, z: -0.72 },
      max: { x: 1.08, y: 1.5, z: 0.72 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal', 'glass', 'iron', 'stone', 'timber'],
    sockets: [
      { id: 'ore_cart_brake_lever', label: 'Ratchet Hand-Brake Lever', role: 'interact', pos: [0.32, 0.78, 0.58], yawRad: Math.PI },
      { id: 'ore_cart_miner_lantern', label: 'Amber Miner Lantern', role: 'toggle_light', pos: [-0.93, 1.05, 0], yawRad: Math.PI * 0.5 },
      { id: 'ore_cart_hopper_crest', label: 'Copper and Gold Ore Heap', role: 'storage', pos: [0, 1.25, 0.48], yawRad: Math.PI },
    ],
  },
  {
    id: 'trd_greyharbor_spice_and_silk_cargo_pallet',
    name: '灰港香料绸缎货运托盘',
    nameEn: 'Greyharbor Spice and Silk Cargo Pallet',
    role: 'dockside_cargo_pallet',
    functionalSlotType: 'storage_chest',
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 5,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.14, y: 0, z: -0.84 },
      max: { x: 1.14, y: 1.56, z: 0.84 },
    },
    materialKeys: ['brass', 'endgrain', 'fabric', 'forged_metal', 'glaze', 'iron', 'silk', 'thatch', 'timber'],
    sockets: [
      { id: 'pallet_silk_bolts', label: 'Lashed Indigo and Saffron Silk Bolts', role: 'storage', pos: [-0.54, 1.08, 0.24], yawRad: Math.PI },
      { id: 'pallet_open_spice_crate', label: 'Open Spice Crate and Ginger Jar', role: 'inspect', pos: [0.22, 0.56, -0.36], yawRad: 0 },
      { id: 'pallet_hawser_rope', label: 'Coiled Hemp Hawser and Crowbar', role: 'interact', pos: [-0.06, 0.24, 0.66], yawRad: Math.PI },
    ],
  },
  {
    id: 'trd_steppe_nomad_yurt_pack_sledge',
    name: '草原游牧毡毯穹帐雪橇板车',
    nameEn: 'Steppe Nomad Yurt Pack Sledge',
    role: 'nomad_pack_sledge',
    functionalSlotType: 'storage_chest',
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 10,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.26, y: 0, z: -0.75 },
      max: { x: 1.26, y: 1.44, z: 0.75 },
    },
    materialKeys: ['brass', 'endgrain', 'fabric', 'fur', 'glaze', 'iron', 'silk', 'thatch', 'timber'],
    sockets: [
      { id: 'sledge_harness_yoke', label: 'Front Harness Yoke', role: 'interact', pos: [-1.05, 0.39, 0], yawRad: Math.PI * 0.5 },
      { id: 'sledge_tea_kettle', label: 'Brass Tea Kettle Tray', role: 'inspect', pos: [-0.42, 0.96, 0.36], yawRad: Math.PI },
      { id: 'sledge_felt_carpets', label: 'Rolled Felt Carpets Stack', role: 'storage', pos: [0.12, 0.78, 0.54], yawRad: Math.PI },
    ],
  },
  {
    id: 'trd_alpine_ironthorn_supply_dog_sled',
    name: '铁荆雪原补给犬拉雪橇',
    nameEn: 'Alpine Ironthorn Supply Dog Sled',
    role: 'alpine_supply_sled',
    functionalSlotType: 'storage_chest',
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 12,
    vs: VOXEL_SIZE,
    bounds: {
      min: { x: -1.26, y: 0, z: -0.66 },
      max: { x: 1.26, y: 1.32, z: 0.66 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal', 'fur', 'glass', 'iron', 'snow', 'thatch', 'timber'],
    sockets: [
      { id: 'dogsled_mushing_bar', label: 'Fur-Wrapped Mushing Handlebar', role: 'interact', pos: [1.14, 0.96, 0], yawRad: -Math.PI * 0.5 },
      { id: 'dogsled_storm_lantern', label: 'Blue-Flame Storm Lantern', role: 'toggle_light', pos: [-0.99, 0.93, 0.39], yawRad: Math.PI },
      { id: 'dogsled_snowshoes', label: 'Lashed Wooden Snowshoes', role: 'storage', pos: [-0.06, 0.62, 0.63], yawRad: Math.PI },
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
  const tradeCartLink = TRADE_CART_POLITY_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const lore = `${name} (${nameEn}), regional trade-road cargo transport prop for ${tradeCartLink.polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'cultural_banners_carts_and_crates',
    'trade_road_cargo',
    tradeCartLink.polityId,
    tradeCartLink.primarySubBiome,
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
    declaredPrimitives: Math.min(84, cap.maxPrimitives),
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
    footprintRadiusM: tradeCartLink.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: tradeCartLink.recommendedRadiusM,
    polityId: tradeCartLink.polityId,
    preferredBiomes: tradeCartLink.subBiomes,
    zoneRoles: tradeCartLink.zoneRoles,
    roadIds: tradeCartLink.roadIds,
    role,
  });

  const interactionSockets = Object.freeze(spec.sockets.map((s) => Object.freeze({
    id: s.id,
    label: s.label,
    role: s.role,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: +(s.pos[2] + (s.yawRad === 0 ? -0.35 : 0.35)).toFixed(3) }),
      yawRad: s.yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }),
      yawRad: s.yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: +(s.pos[2] + (s.yawRad === 0 ? -0.55 : 0.55)).toFixed(3) }),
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
    tradeCartLink,
    interactionSockets,
    colliders,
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
    inst.polityId = tradeCartLink.polityId;
    inst.zoneRoles = tradeCartLink.zoneRoles;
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
    polityId: tradeCartLink.polityId,
    biome: tradeCartLink.primarySubBiome,
    tradeCartLink,
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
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

export function verifyCulturalBannersCartsAndCratesPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: TRADE_CART_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  tradeCartPolityLinks: TRADE_CART_POLITY_LINKS,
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

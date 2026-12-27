/**
 * @file src/content/packs/premises/regional_markets_and_feasts/index.js
 * Lazy zero-Three.js multi-culture regional market stalls and trade booths pack
 * (`pack_regional_markets_and_feasts`, domain: 'furnishings', 4 booths at 0.025m craft).
 *
 * Exports `MARKET_STALL_BIOME_LINKS` targeting:
 *   - `amber_canyon_badlands`
 *   - `coastal_saltmarsh_harbor`
 *   - `underdark_mycelium_cavern`
 *   - `alpine_frost_ridge`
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
import * as spiceBazaar from './mkt_des_spice_and_carpet_bazaar.js';
import * as fishmongerStall from './mkt_mar_greyharbor_fishmonger_stall.js';
import * as myconidApotheke from './mkt_udk_myconid_biolum_apotheke.js';
import * as frostgateBooth from './mkt_alp_frostgate_fur_and_hearth_booth.js';

export const PACK_ID = 'pack_regional_markets_and_feasts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_mistfen_apothecary_coven',
  'marches_ironthorn',
  'commonwealth_copperanvil',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const MODULES = Object.freeze({
  mkt_des_spice_and_carpet_bazaar: spiceBazaar,
  mkt_mar_greyharbor_fishmonger_stall: fishmongerStall,
  mkt_udk_myconid_biolum_apotheke: myconidApotheke,
  mkt_alp_frostgate_fur_and_hearth_booth: frostgateBooth,
});

/**
 * Regional biome placement links binding each living trade booth to its native culture biome.
 */
export const MARKET_STALL_BIOME_LINKS = Object.freeze({
  amber_canyon_badlands: Object.freeze({
    assetIds: Object.freeze(['mkt_des_spice_and_carpet_bazaar']),
    climateTag: 'arid_sun_baked',
    tradeSpecialty: 'spices_carpets_coffee',
    spawnRole: 'caravan_bazaar_stall',
    recommendedRadiusM: 2.8,
  }),
  coastal_saltmarsh_harbor: Object.freeze({
    assetIds: Object.freeze(['mkt_mar_greyharbor_fishmonger_stall']),
    climateTag: 'maritime_salt_humid',
    tradeSpecialty: 'fresh_catch_creels_salt_fish',
    spawnRole: 'quay_fishmonger_stall',
    recommendedRadiusM: 2.8,
  }),
  underdark_mycelium_cavern: Object.freeze({
    assetIds: Object.freeze(['mkt_udk_myconid_biolum_apotheke']),
    climateTag: 'subterranean_humid',
    tradeSpecialty: 'bioluminescent_spores_reagents',
    spawnRole: 'cavern_apothecary_kiosk',
    recommendedRadiusM: 2.6,
  }),
  alpine_frost_ridge: Object.freeze({
    assetIds: Object.freeze(['mkt_alp_frostgate_fur_and_hearth_booth']),
    climateTag: 'alpine_subzero_snow',
    tradeSpecialty: 'pelts_wool_blankets_mulled_cider',
    spawnRole: 'winter_outfitter_booth',
    recommendedRadiusM: 2.8,
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'mkt_des_spice_and_carpet_bazaar',
    name: '琥珀峡谷香料与织毯巴扎摊',
    nameEn: 'Desert Spice and Carpet Bazaar Stall',
    category: 'furnishing',
    role: 'spice_carpet_bazaar',
    targetBiome: 'amber_canyon_badlands',
    vs: 0.025,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.85, y: 0, z: -1.25 }),
      max: Object.freeze({ x: 1.85, y: 3.075, z: 1.25 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'foliage', 'glaze', 'iron', 'sand', 'silk', 'stone', 'thatch', 'timber',
    ]),
  }),
  Object.freeze({
    id: 'mkt_mar_greyharbor_fishmonger_stall',
    name: '灰港海盐鲜鱼与蟹笼摊',
    nameEn: 'Greyharbor Fishmonger Stall',
    category: 'furnishing',
    role: 'harbor_fishmonger_stall',
    targetBiome: 'coastal_saltmarsh_harbor',
    vs: 0.025,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.85, y: 0, z: -1.15 }),
      max: Object.freeze({ x: 1.85, y: 2.9, z: 1.15 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'forged_metal', 'glaze', 'ice', 'iron', 'scale', 'silk', 'stone', 'thatch', 'timber',
    ]),
  }),
  Object.freeze({
    id: 'mkt_udk_myconid_biolum_apotheke',
    name: '幽蕈地穴萤光孢子药剂亭',
    nameEn: 'Myconid Bioluminescent Apothecary Kiosk',
    category: 'furnishing',
    role: 'biolum_apothecary_kiosk',
    targetBiome: 'underdark_mycelium_cavern',
    vs: 0.025,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.7875, y: 0, z: -1.1875 }),
      max: Object.freeze({ x: 1.7875, y: 3.2, z: 1.1875 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage',
      'glass', 'glaze', 'iron', 'soil', 'stone', 'timber',
    ]),
  }),
  Object.freeze({
    id: 'mkt_alp_frostgate_fur_and_hearth_booth',
    name: '霜门高山皮毛与暖炉冬具亭',
    nameEn: 'Frostgate Fur and Hearth Booth',
    category: 'furnishing',
    role: 'alpine_fur_hearth_booth',
    targetBiome: 'alpine_frost_ridge',
    vs: 0.025,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.85, y: 0, z: -1.25 }),
      max: Object.freeze({ x: 1.85, y: 3.175, z: 1.25 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'foliage', 'forged_metal', 'fur', 'ice', 'iron', 'silk', 'snow', 'stone', 'timber',
    ]),
  }),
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
  const { id, name, nameEn, category, role, targetBiome, vs, bounds, materialKeys } = spec;
  const mod = MODULES[id];
  const biomeLink = MARKET_STALL_BIOME_LINKS[targetBiome];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), regional trade booth linked to ${targetBiome} (${biomeLink.tradeSpecialty}) authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'regional_markets_and_feasts',
    'market_stall',
    role,
    targetBiome,
    biomeLink.climateTag,
    category,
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
      tag: category,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS.furnishing;
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(64, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(4800, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(2, cap.maxDrawCalls),
    sharedMaterialKeys: materialKeys,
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
    elevationDeg: 28,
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
    footprintRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 8,
    clearanceRadiusM: biomeLink.recommendedRadiusM,
    role,
    preferredBiomes: Object.freeze([targetBiome]),
  });
  const interactionSockets = mod.interactionSockets;
  const furnishingMeta = Object.freeze({
    functionalSlotType: 'counter',
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    biomeLink,
    interactionSockets,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = mod.build(id, innerCtx);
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
      functionalSlotType: 'counter',
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: true,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category,
    domain: PACK_DOMAIN,
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    targetBiomes: Object.freeze([targetBiome]),
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
    biomeLink,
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
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  marketStallBiomeLinks: MARKET_STALL_BIOME_LINKS,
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

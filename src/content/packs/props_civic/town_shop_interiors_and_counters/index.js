/**
 * @file src/content/packs/props_civic/town_shop_interiors_and_counters/index.js
 * Lazy zero-Three.js living-town shop interior counter & merchant display pack
 * (`pack_town_shop_interiors_and_counters`, domain: 'furnishings',
 * 5 hero retail counters & displays sculpted at 0.025m micro-voxel craft across five polities).
 *
 * Exports `SHOP_INTERIOR_LINKS`, `ENTRIES`, `entries`, and `pack`.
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
import { VOXEL_SIZE } from './shared.js';
import { SHOP_COUNTERS_A_BUILDERS } from './shopCountersA.js';
import { SHOP_COUNTERS_B_BUILDERS } from './shopCountersB.js';

export const PACK_ID = 'pack_town_shop_interiors_and_counters';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'concord_emerald_bough',
  'silver_spire_academy',
  'kingdom_greyharbor_south',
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
  ...SHOP_COUNTERS_A_BUILDERS,
  ...SHOP_COUNTERS_B_BUILDERS,
});

/**
 * Direct links binding each retail shop interior counter & display to its
 * canonical polity, shopfront trade role, ambience tag, and recommended floor clearance.
 */
export const SHOP_INTERIOR_LINKS = Object.freeze({
  shp_morningstar_bakery_pastry_counter: Object.freeze({
    polityId: 'kingdom_morningstar',
    roomRole: 'bakery_pastry_showcase',
    ambienceTag: 'warm_oak_braided_bread_lamp',
    recommendedRadiusM: 3.1,
    hasEmissive: true,
    emissiveHex: '#f0dc88',
    hasGlassPanes: true,
  }),
  shp_silverwoods_silk_tailor_display_counter: Object.freeze({
    polityId: 'concord_emerald_bough',
    roomRole: 'silk_tailor_couturier_table',
    ambienceTag: 'elm_silk_bolts_velvet_form',
    recommendedRadiusM: 3.2,
    hasEmissive: true,
    emissiveHex: '#f0dc88',
    hasGlassPanes: false,
  }),
  shp_silver_spire_bookshop_scroll_carousel: Object.freeze({
    polityId: 'silver_spire_academy',
    roomRole: 'antiquarian_bookshop_carousel',
    ambienceTag: 'mahogany_scrolls_cerulean_globe',
    recommendedRadiusM: 2.8,
    hasEmissive: true,
    emissiveHex: '#6cdaf0',
    hasGlassPanes: false,
  }),
  shp_greyharbor_jeweler_velvet_showcase: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    roomRole: 'jeweler_velvet_vitrine',
    ambienceTag: 'walnut_indigo_velvet_gem_lamp',
    recommendedRadiusM: 3.0,
    hasEmissive: true,
    emissiveHex: '#f0e092',
    hasGlassPanes: true,
  }),
  shp_ironthorn_general_store_drygoods_counter: Object.freeze({
    polityId: 'marches_ironthorn',
    roomRole: 'general_store_drygoods_counter',
    ambienceTag: 'spruce_burlap_rope_pan_scale',
    recommendedRadiusM: 3.3,
    hasEmissive: true,
    emissiveHex: '#f0dc88',
    hasGlassPanes: false,
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'shp_morningstar_bakery_pastry_counter',
    name: '晨星烘焙坊糕点玻璃柜台',
    nameEn: 'Morningstar Bakery Pastry Counter',
    functionalSlotType: 'counter',
    role: 'bakery_counter',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.20, y: 0, z: -0.525 }),
      max: Object.freeze({ x: 1.20, y: 1.95, z: 0.525 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      displaySlotCapacity: 8,
      storageSlotCapacity: 4,
      lightRadiusM: 5.0,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'glass',
      'glaze', 'plaster', 'thatch', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_bakery_counter_order',
        label: 'Purchase Warm Braided Loaf or Berry Tart',
        role: 'trade',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.20 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.05, z: 0.58 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.40 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_bakery_counter_weigh',
        label: 'Weigh Flour and Fresh Buns on Brass Scale',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 1.12, z: 0.52 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.38 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'shp_silverwoods_silk_tailor_display_counter',
    name: '银林绸缎裁缝展示裁案',
    nameEn: 'Silverwoods Silk Tailor Display Counter',
    functionalSlotType: 'counter',
    role: 'tailor_counter',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.225, y: 0, z: -0.525 }),
      max: Object.freeze({ x: 1.225, y: 1.80, z: 0.525 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 13,
      displaySlotCapacity: 6,
      storageSlotCapacity: 6,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
      'glass', 'glaze', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_tailor_counter_bolts',
        label: 'Inspect Rolled Emerald, Indigo and Crimson Silks',
        role: 'trade',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.20 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 1.08, z: 0.56 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.40 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_tailor_bodice_fit',
        label: 'Adjust Garment Sash on Velvet Bodice Form',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 1.25, z: 0.45 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 1.38 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'shp_silver_spire_bookshop_scroll_carousel',
    name: '银塔书店旋转卷轴典籍架',
    nameEn: 'Silver Spire Bookshop Scroll Carousel',
    functionalSlotType: 'display_shelf',
    role: 'bookshop_carousel',
    polityId: 'silver_spire_academy',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.725, y: 0, z: -0.725 }),
      max: Object.freeze({ x: 0.725, y: 2.35, z: 0.725 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 14,
      displaySlotCapacity: 12,
      storageSlotCapacity: 8,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'glass',
      'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_bookshop_lectern_read',
        label: 'Consult Open Illuminated Folio on Lectern',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.30 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.15, z: 0.78 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.50 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_bookshop_carousel_spin',
        label: 'Rotate Octagonal Shelf to Browse Sealed Scrolls',
        role: 'trade',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 0.78 }), yawRad: Math.PI * 1.25 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 1.25, z: 0.45 }), yawRad: Math.PI * 1.25 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.00, y: 0, z: 1.00 }), yawRad: Math.PI * 1.25 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'shp_greyharbor_jeweler_velvet_showcase',
    name: '灰港珠宝商天鹅绒玻璃展柜',
    nameEn: 'Greyharbor Jeweler Velvet Showcase',
    functionalSlotType: 'display_shelf',
    role: 'jeweler_showcase',
    polityId: 'kingdom_greyharbor_south',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.10, y: 0, z: -0.50 }),
      max: Object.freeze({ x: 1.10, y: 1.75, z: 0.50 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 15,
      displaySlotCapacity: 10,
      storageSlotCapacity: 6,
      lightRadiusM: 5.0,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'forged_metal',
      'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_jeweler_inspect_gems',
        label: 'Examine Ruby, Emerald and Sapphire Necklaces',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.18 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.22, z: 0.54 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.40 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_jeweler_appraise_loupe',
        label: 'Appraise Ring Setting with Brass Magnifying Loupe',
        role: 'trade',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 1.42, z: 0.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.38 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'shp_ironthorn_general_store_drygoods_counter',
    name: '铁棘边疆杂货铺干货柜台',
    nameEn: 'Ironthorn General Store Drygoods Counter',
    functionalSlotType: 'counter',
    role: 'general_store_counter',
    polityId: 'marches_ironthorn',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.25, y: 0, z: -0.625 }),
      max: Object.freeze({ x: 1.25, y: 1.95, z: 0.625 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      displaySlotCapacity: 6,
      storageSlotCapacity: 10,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
      'glass', 'glaze', 'iron', 'plaster', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_general_store_trade',
        label: 'Weigh Grain and Sign Mercantile Ledger Register',
        role: 'trade',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.28 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 1.05, z: 0.66 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.50 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_general_store_supplies',
        label: 'Bundle Hemp Rope and Storm Lanterns for Travel',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 1.08, z: 0.62 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 1.48 }), yawRad: Math.PI }),
      }),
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
  const {
    id,
    name,
    nameEn,
    functionalSlotType,
    role,
    polityId,
    vs,
    bounds,
    contributionSpec,
    materialKeys,
    interactionSockets,
  } = spec;
  const rawBuild = BUILDERS[id];
  const shopLink = SHOP_INTERIOR_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), interactive ${polityId} living-town shop interior furnishing authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'town_shop_interiors_and_counters',
    'retail_shop_interior',
    'living_town_commerce',
    polityId,
    role,
    shopLink.roomRole,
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
    elevationDeg: 26,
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
    maxSlopeDeg: 2,
    clearanceRadiusM: shopLink.recommendedRadiusM,
    polityId,
    role,
    roomRole: shopLink.roomRole,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    shopLink,
    interactionSockets,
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
      functionalSlotType,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: functionalSlotType === 'display_shelf' || functionalSlotType === 'counter',
      ...(contributionSpec ? { contributionSpec } : {}),
    });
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
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    polityId,
    shopLink,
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

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  shopInteriorLinks: SHOP_INTERIOR_LINKS,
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

/**
 * @file src/content/packs/props_civic/homestead_kitchen_and_cellar_props/index.js
 * Lazy zero-Three.js cozy tavern kitchen, bakery & homestead cellar furnishing pack
 * (`pack_homestead_kitchen_and_cellar_props`, domain: 'furnishings',
 * 5 culinary & larder interior furnishings sculpted at 0.025m micro-voxel craft).
 *
 * Exports `KITCHEN_FURNISHING_LINKS`, `ENTRIES`, `entries`, and `pack`.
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
import { VOXEL_SIZE } from './craftCommon.js';
import { KITCHEN_A_BUILDERS } from './kitchenA.js';
import { KITCHEN_B_BUILDERS } from './kitchenB.js';

export const PACK_ID = 'pack_homestead_kitchen_and_cellar_props';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'marches_ironthorn',
  'kingdom_greyharbor_south',
  'concord_emerald_bough',
  'sunspire_sultanate',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...KITCHEN_A_BUILDERS,
  ...KITCHEN_B_BUILDERS,
});

/**
 * Direct links binding each cozy kitchen, bakery, and cellar furnishing to its
 * canonical polity, interior room role, culinary discipline, and clearance.
 */
export const KITCHEN_FURNISHING_LINKS = Object.freeze({
  ktn_village_domed_brick_bread_oven: Object.freeze({
    polityId: 'kingdom_morningstar',
    roomRole: 'village_bakery_hearth',
    culinaryRole: 'bread_baking',
    ambienceTag: 'terracotta_beehive_sourdough_oven',
    recommendedRadiusM: 3.1,
    hasEmissive: true,
    emissiveHex: '#f0a634',
  }),
  ktn_tavern_butcher_block_and_pot_rack: Object.freeze({
    polityId: 'marches_ironthorn',
    roomRole: 'tavern_prep_kitchen',
    culinaryRole: 'butchery_and_prep',
    ambienceTag: 'endgrain_oak_iron_pot_gantry',
    recommendedRadiusM: 3.0,
    hasEmissive: true,
    emissiveHex: '#f0b848',
  }),
  ktn_cellar_arched_oak_wine_rack: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    roomRole: 'homestead_wine_cellar',
    culinaryRole: 'vintage_storage',
    ambienceTag: 'limestone_arch_oak_casks_and_bottles',
    recommendedRadiusM: 2.8,
    hasEmissive: true,
    emissiveHex: '#f0b848',
  }),
  ktn_farmstead_cheese_press_and_churn_table: Object.freeze({
    polityId: 'concord_emerald_bough',
    roomRole: 'farmstead_dairy_larder',
    culinaryRole: 'dairy_and_cheesemaking',
    ambienceTag: 'spruce_screw_press_butter_churn',
    recommendedRadiusM: 3.0,
    hasEmissive: true,
    emissiveHex: '#f0b848',
  }),
  ktn_spice_larder_and_copper_kettle_hutch: Object.freeze({
    polityId: 'sunspire_sultanate',
    roomRole: 'spice_pantry_and_teahouse',
    culinaryRole: 'spice_and_tea_display',
    ambienceTag: 'arched_cedar_zellige_copper_kettles',
    recommendedRadiusM: 2.8,
    hasEmissive: true,
    emissiveHex: '#f0b848',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'ktn_village_domed_brick_bread_oven',
    name: '乡间红砖穹顶烤面包窑',
    nameEn: 'Village Domed Brick Bread Oven',
    functionalSlotType: 'cooking_hearth',
    role: 'brick_bread_oven',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.825, y: 0, z: -0.70 }),
      max: Object.freeze({ x: 0.825, y: 2.40, z: 0.70 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      displaySlotCapacity: 2,
      storageSlotCapacity: 4,
      lightRadiusM: 6.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'iron', 'plaster', 'thatch', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_bread_oven_bake',
        label: 'Load Sourdough Loaves with Bread Peel',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.90, z: 0.65 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.48 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_bread_oven_wood',
        label: 'Gather Split Birch Firewood from Arch',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.20 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.38, z: 0.50 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'ktn_tavern_butcher_block_and_pot_rack',
    name: '酒馆橡木砧板岛台与铜锅架',
    nameEn: 'Tavern Butcher Block and Pot Rack',
    functionalSlotType: 'counter',
    role: 'butcher_block_island',
    polityId: 'marches_ironthorn',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.00, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 1.00, y: 2.25, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 9,
      displaySlotCapacity: 4,
      storageSlotCapacity: 6,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
      'forged_metal', 'glaze', 'iron', 'plaster', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_butcher_block_chop',
        label: 'Prep Ingredients on Endgrain Butcher Block',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 1.00, z: 0.36 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_butcher_block_pots',
        label: 'Select Copper Saucepan from Overhead Rack',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.30, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 1.65, z: 0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.30, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'ktn_cellar_arched_oak_wine_rack',
    name: '地窖拱形石砌橡木酒桶架',
    nameEn: 'Cellar Arched Oak Wine Rack',
    functionalSlotType: 'storage_chest',
    role: 'cellar_wine_rack',
    polityId: 'kingdom_greyharbor_south',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.95, y: 0, z: -0.50 }),
      max: Object.freeze({ x: 0.95, y: 2.30, z: 0.50 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      displaySlotCapacity: 4,
      storageSlotCapacity: 14,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'glass',
      'glaze', 'iron', 'plaster', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_wine_rack_bottles',
        label: 'Select Sealed Bottle from Oak Cubby',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.72, z: 0.45 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_wine_rack_spigot',
        label: 'Inspect Brass Cask Spigot and Vintage',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.34, y: 0, z: 1.02 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.34, y: 1.28, z: 0.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.34, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'ktn_farmstead_cheese_press_and_churn_table',
    name: '农庄奶酪螺旋压机与黄油搅乳台',
    nameEn: 'Farmstead Cheese Press and Churn Table',
    functionalSlotType: 'dining_table',
    role: 'dairy_press_table',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.00, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 1.00, y: 2.15, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 9,
      displaySlotCapacity: 4,
      customerSeatCapacity: 2,
      lightRadiusM: 4.0,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
      'glaze', 'iron', 'plaster', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_cheese_press_turn',
        label: 'Turn Hardwood Screw on Cheese Press',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.04 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.55, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_butter_churn_dash',
        label: 'Work Dasher Staff in Coopered Butter Churn',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.50, y: 0, z: 1.04 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.50, y: 1.45, z: 0.30 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.50, y: 0, z: 1.28 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'ktn_spice_larder_and_copper_kettle_hutch',
    name: '雪松拱顶香料橱与铜茶壶展示柜',
    nameEn: 'Spice Larder and Copper Kettle Hutch',
    functionalSlotType: 'display_shelf',
    role: 'spice_kettle_hutch',
    polityId: 'sunspire_sultanate',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.95, y: 0, z: -0.45 }),
      max: Object.freeze({ x: 0.95, y: 2.40, z: 0.45 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      displaySlotCapacity: 10,
      storageSlotCapacity: 6,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
      'glass', 'glaze', 'iron', 'plaster', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_spice_hutch_tea',
        label: 'Serve Spiced Tea from Brass Tray',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.00 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.95, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_spice_hutch_jars',
        label: 'Browse Saffron and Paprika Spice Jars',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.00 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.20, y: 1.85, z: 0.22 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.25 }), yawRad: Math.PI }),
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
  const kitchenLink = KITCHEN_FURNISHING_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), cozy ${polityId} kitchen and larder furnishing authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'homestead_kitchen_and_cellar_props',
    'kitchen_furnishing',
    'homestead_larder',
    kitchenLink.culinaryRole,
    polityId,
    role,
    kitchenLink.roomRole,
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
    clearanceRadiusM: kitchenLink.recommendedRadiusM,
    polityId,
    role,
    roomRole: kitchenLink.roomRole,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    kitchenLink,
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
      requiresFrontAccessClearance: true,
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
    kitchenLink,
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
  kitchenFurnishingLinks: KITCHEN_FURNISHING_LINKS,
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

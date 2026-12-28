/**
 * @file src/content/packs/furnishings/homestead_craft_interiors/index.js
 * Lazy zero-Three.js player homestead, cottage, and guild suite interior customization
 * furnishings pack (`pack_homestead_craft_interiors`, domain: 'furnishings',
 * 5 cozy lived-in pieces crafted at 0.025m micro-voxel resolution).
 *
 * Exports `HOMESTEAD_INTERIOR_LINKS` targeting:
 *   - `player_home`
 *   - `cottage`
 *   - `guild_suite`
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
import { HOMESTEAD_INTERIOR_A_BUILDERS, VOXEL_SIZE } from './homesteadInteriorA.js';
import { HOMESTEAD_INTERIOR_B_BUILDERS } from './homesteadInteriorB.js';

export const PACK_ID = 'pack_homestead_craft_interiors';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'kingdom_greyharbor_south',
  'marches_ironthorn',
  'concord_emerald_bough',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...HOMESTEAD_INTERIOR_A_BUILDERS,
  ...HOMESTEAD_INTERIOR_B_BUILDERS,
});

/**
 * Interior placement links binding each customizable furnishing to player homes,
 * rural cottages, and guild suites.
 */
export const HOMESTEAD_INTERIOR_LINKS = Object.freeze({
  player_home: Object.freeze({
    roomCategory: 'customizable_player_home',
    ambienceTag: 'warm_lived_in_sanctuary',
    assetIds: Object.freeze([
      'hom_carved_oak_wardrobe_armoire',
      'hom_scholar_arched_bookshelf',
      'hom_armory_weapon_and_shield_rack',
      'hom_artisan_loom_and_yarn_bench',
      'hom_hearthside_woven_dining_set',
    ]),
    recommendedClearanceM: 2.5,
  }),
  cottage: Object.freeze({
    roomCategory: 'country_cottage_interior',
    ambienceTag: 'cozy_hearthside_homestead',
    assetIds: Object.freeze([
      'hom_carved_oak_wardrobe_armoire',
      'hom_artisan_loom_and_yarn_bench',
      'hom_hearthside_woven_dining_set',
    ]),
    recommendedClearanceM: 2.2,
  }),
  guild_suite: Object.freeze({
    roomCategory: 'guild_private_suite',
    ambienceTag: 'noble_adventurer_quarters',
    assetIds: Object.freeze([
      'hom_carved_oak_wardrobe_armoire',
      'hom_scholar_arched_bookshelf',
      'hom_armory_weapon_and_shield_rack',
      'hom_hearthside_woven_dining_set',
    ]),
    recommendedClearanceM: 2.6,
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'hom_carved_oak_wardrobe_armoire',
    name: '雕花胡桃橡木衣橱',
    nameEn: 'Carved Oak Wardrobe Armoire',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    role: 'wardrobe_armoire',
    wallAnchored: true,
    targetRooms: Object.freeze(['player_home', 'cottage', 'guild_suite']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.9, y: 0, z: -0.45 }),
      max: Object.freeze({ x: 0.9, y: 2.3, z: 0.45 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'fur',
      'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_armoire_doors',
        label: 'Change Attire and Open Wardrobe',
        role: 'wardrobe',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.1 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: 0.46 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_armoire_drawer',
        label: 'Store Folded Linens',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.42, z: 0.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'hom_scholar_arched_bookshelf',
    name: '学者拱顶阶梯书架',
    nameEn: 'Scholar Arched Bookshelf',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    role: 'library_bookshelf',
    wallAnchored: true,
    targetRooms: Object.freeze(['player_home', 'guild_suite']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.0, y: 0, z: -0.4 }),
      max: Object.freeze({ x: 1.0, y: 2.4, z: 0.4 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'feather',
      'foliage', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_bookshelf_browse',
        label: 'Read Bound Tomes and Scrolls',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.2, z: 0.42 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_bookshelf_armillary',
        label: 'Turn Brass Armillary Globe',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.0 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 1.32, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_bookshelf_candle',
        label: 'Trim Scholar Reading Candle',
        role: 'toggle_light',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0, z: 1.0 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0.72, z: 0.42 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'hom_armory_weapon_and_shield_rack',
    name: '铆铁橡木纹章兵器架',
    nameEn: 'Armory Weapon and Shield Rack',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    role: 'trophy_armory_rack',
    wallAnchored: true,
    targetRooms: Object.freeze(['player_home', 'guild_suite']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0, z: -0.45 }),
      max: Object.freeze({ x: 1.1, y: 2.0, z: 0.45 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'feather', 'forged_metal',
      'fur', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_armory_sword',
        label: 'Equip or Rack Greatsword',
        role: 'display',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 1.15, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_armory_shield',
        label: 'Polish Quartered Kite Shield',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0, z: 1.08 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 1.05, z: 0.46 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_armory_bow',
        label: 'String Recurve Bow and Quiver',
        role: 'display',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 1.1, z: 0.36 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'hom_artisan_loom_and_yarn_bench',
    name: '匠人立式织机与毛线凳',
    nameEn: 'Artisan Loom and Yarn Bench',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    role: 'weaving_loom',
    wallAnchored: false,
    targetRooms: Object.freeze(['player_home', 'cottage']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0, z: -0.6 }),
      max: Object.freeze({ x: 1.1, y: 1.9, z: 0.6 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'glaze',
      'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_loom_weave',
        label: 'Sit at Bench and Weave Tapestry',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.55, z: 0.55 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_loom_baskets',
        label: 'Sort Spools and Wicker Yarn Baskets',
        role: 'restock',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0.72, z: 0.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'hom_hearthside_woven_dining_set',
    name: '炉畔织锦橡木餐桌椅组',
    nameEn: 'Hearthside Woven Dining Set',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    role: 'dining_set',
    wallAnchored: false,
    targetRooms: Object.freeze(['player_home', 'cottage', 'guild_suite']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.2, y: 0, z: -0.9 }),
      max: Object.freeze({ x: 1.2, y: 1.1, z: 0.9 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
      'forged_metal', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_dining_seat_sw',
        label: 'Dine by the Table',
        role: 'sit',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0, z: 1.3 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0.5, z: 0.72 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_dining_seat_ne',
        label: 'Take Opposite Seat',
        role: 'sit',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0, z: -1.3 }), yawRad: 0 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0.5, z: -0.72 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0, z: -1.45 }), yawRad: 0 }),
      }),
      Object.freeze({
        id: 'sock_dining_feast',
        label: 'Share Warm Loaf and Roast Platter',
        role: 'eat',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.35 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 0.45 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.5 }), yawRad: Math.PI }),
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
    category,
    functionalSlotType,
    role,
    wallAnchored,
    targetRooms,
    vs,
    bounds,
    materialKeys,
    interactionSockets,
  } = spec;
  const rawBuild = BUILDERS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const roomLinks = Object.freeze(
    Object.fromEntries(targetRooms.map((room) => [room, HOMESTEAD_INTERIOR_LINKS[room]]))
  );
  const lore = `${name} (${nameEn}), customizable interior craft furnishing for ${targetRooms.join(', ')} authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'homestead_craft_interiors',
    'player_homestead',
    role,
    ...targetRooms,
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
    maxSlopeDeg: 4,
    clearanceRadiusM: +(footprintRadiusM + 0.6).toFixed(3),
    role,
    wallAnchored,
    preferredRooms: targetRooms,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    wallAnchored,
    targetRooms,
    roomLinks,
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
    targetRooms,
    roomLinks,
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
  homesteadInteriorLinks: HOMESTEAD_INTERIOR_LINKS,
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

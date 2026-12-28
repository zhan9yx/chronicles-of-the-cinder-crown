/**
 * @file src/content/packs/furnishings/tavern_and_hearth_furnishings/index.js
 * Lazy zero-Three.js tavern, inn, guildhall, and player homestead hero interior
 * furnishings pack (`pack_tavern_and_hearth_furnishings`, domain: 'furnishings',
 * 6 cozy lived-in centerpieces at 0.025m micro-voxel craft).
 *
 * Exports `INTERIOR_ROOM_LINKS` targeting:
 *   - `tavern`
 *   - `inn`
 *   - `guildhall`
 *   - `player_homestead`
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
import { TAVERN_SET_A_BUILDERS, VOXEL_SIZE } from './tavernSetA.js';
import { TAVERN_SET_B_BUILDERS } from './tavernSetB.js';

export const PACK_ID = 'pack_tavern_and_hearth_furnishings';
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
  ...TAVERN_SET_A_BUILDERS,
  ...TAVERN_SET_B_BUILDERS,
});

/**
 * Interior room placement links binding each cozy centerpiece furnishing to tavern,
 * inn, guildhall, and player homestead rooms.
 */
export const INTERIOR_ROOM_LINKS = Object.freeze({
  tavern: Object.freeze({
    roomCategory: 'hospitality_common_room',
    ambienceTag: 'warm_hearth_convivial',
    assetIds: Object.freeze([
      'tvn_stone_hearth_roast_fireplace',
      'tvn_oak_ale_tap_bar_counter',
      'tvn_forged_iron_candelabrum_stand',
    ]),
    recommendedClearanceM: 2.6,
  }),
  inn: Object.freeze({
    roomCategory: 'traveler_guest_chamber',
    ambienceTag: 'restful_candlelit_timber',
    assetIds: Object.freeze([
      'tvn_cozy_timber_bunk_and_chest',
      'tvn_stone_hearth_roast_fireplace',
      'tvn_forged_iron_candelabrum_stand',
    ]),
    recommendedClearanceM: 2.1,
  }),
  guildhall: Object.freeze({
    roomCategory: 'adventurer_strategy_hall',
    ambienceTag: 'scholarly_tactical_warm',
    assetIds: Object.freeze([
      'tvn_adventurer_war_map_table',
      'tvn_alchemy_apothecary_wall_shelf',
      'tvn_forged_iron_candelabrum_stand',
      'tvn_stone_hearth_roast_fireplace',
    ]),
    recommendedClearanceM: 2.8,
  }),
  player_homestead: Object.freeze({
    roomCategory: 'custom_home_interior',
    ambienceTag: 'lived_in_cozy_sanctuary',
    assetIds: Object.freeze([
      'tvn_stone_hearth_roast_fireplace',
      'tvn_oak_ale_tap_bar_counter',
      'tvn_adventurer_war_map_table',
      'tvn_alchemy_apothecary_wall_shelf',
      'tvn_forged_iron_candelabrum_stand',
      'tvn_cozy_timber_bunk_and_chest',
    ]),
    recommendedClearanceM: 2.4,
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'tvn_stone_hearth_roast_fireplace',
    name: '酒馆拱石烤炉壁炉',
    nameEn: 'Stone Hearth Roast Fireplace',
    category: 'furnishing',
    functionalSlotType: 'cooking_hearth',
    role: 'hearth_fireplace',
    wallAnchored: true,
    targetRooms: Object.freeze(['tavern', 'inn', 'guildhall', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.3, y: 0, z: -0.65 }),
      max: Object.freeze({ x: 1.3, y: 2.8, z: 0.65 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'foliage', 'forged_metal', 'iron', 'plaster', 'stone', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_hearth_warm',
        label: 'Warm Hands and Tend Hearth',
        role: 'cook',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.72 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.4 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_hearth_wood',
        label: 'Take Split Firewood',
        role: 'restock',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0.45, z: 0.65 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'tvn_oak_ale_tap_bar_counter',
    name: '橡木双桶麦酒吧台',
    nameEn: 'Oak Ale Tap Bar Counter',
    category: 'furnishing',
    functionalSlotType: 'counter',
    role: 'ale_bar_counter',
    wallAnchored: false,
    targetRooms: Object.freeze(['tavern', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.6, y: 0, z: -0.65 }),
      max: Object.freeze({ x: 1.6, y: 1.5, z: 0.65 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'forged_metal', 'glass', 'glaze', 'iron', 'plaster', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_ale_bar_patron',
        label: 'Order a Frothy Ale',
        role: 'trade',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 0.62 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.4 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_ale_bar_tap',
        label: 'Pull Oak Ale Keg Tap',
        role: 'pour',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0, z: -1.05 }), yawRad: 0 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 1.15, z: -0.35 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0, z: -1.2 }), yawRad: 0 }),
      }),
      Object.freeze({
        id: 'sock_ale_bar_barkeep',
        label: 'Tend Tavern Bar',
        role: 'workstation',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.1 }), yawRad: 0 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: -0.55 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.25 }), yawRad: 0 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'tvn_adventurer_war_map_table',
    name: '冒险者战图沙盘长桌',
    nameEn: 'Adventurer War Map Table',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    role: 'war_map_table',
    wallAnchored: false,
    targetRooms: Object.freeze(['guildhall', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.2, y: 0, z: -0.8 }),
      max: Object.freeze({ x: 1.2, y: 1.2, z: 0.8 }),
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
      'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_war_map_commander',
        label: 'Study World Map Strategy',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.35 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.72 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.5 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_war_map_aide_east',
        label: 'Plan Eastern Campaign',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 1.12, y: 0.9, z: 0 }), yawRad: -Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'tvn_alchemy_apothecary_wall_shelf',
    name: '公会炼金草药壁橱',
    nameEn: 'Alchemy Apothecary Wall Shelf',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    role: 'apothecary_cabinet',
    wallAnchored: true,
    targetRooms: Object.freeze(['guildhall', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0, z: -0.45 }),
      max: Object.freeze({ x: 1.1, y: 2.5, z: 0.45 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'foliage', 'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_apothecary_browse',
        label: 'Inspect Elixir Bottles and Codices',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 1.15, z: 0.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_apothecary_scale',
        label: 'Weigh Dried Lavender on Brass Scale',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0.85, z: 0.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'tvn_forged_iron_candelabrum_stand',
    name: '锻铁车轮落地烛台灯架',
    nameEn: 'Forged Iron Candelabrum Stand',
    category: 'furnishing',
    functionalSlotType: 'lighting',
    role: 'floor_candelabrum',
    wallAnchored: false,
    targetRooms: Object.freeze(['tavern', 'inn', 'guildhall', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.6, y: 0, z: -0.6 }),
      max: Object.freeze({ x: 0.6, y: 2.4, z: 0.6 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'forged_metal', 'iron', 'plaster', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_candelabrum_toggle',
        label: 'Trim Wicks and Light Beeswax Candles',
        role: 'toggle_light',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.1 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.65, z: 0.55 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'tvn_cozy_timber_bunk_and_chest',
    name: '旅店暖被橡木床与锁箱',
    nameEn: 'Cozy Timber Bunk and Chest',
    category: 'furnishing',
    functionalSlotType: 'bed_rest',
    role: 'inn_bed_ensemble',
    wallAnchored: true,
    targetRooms: Object.freeze(['inn', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0, z: -0.8 }),
      max: Object.freeze({ x: 1.1, y: 1.5, z: 0.8 }),
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'fur',
      'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_bunk_sleep',
        label: 'Rest Beneath the Quilted Wool Blanket',
        role: 'sleep',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.65, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0, z: 1.4 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_bunk_chest',
        label: 'Open Bolted Footlocker Chest',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: -0.2 }), yawRad: -Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 1.08, y: 0.45, z: -0.2 }), yawRad: -Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.6, y: 0, z: -0.2 }), yawRad: -Math.PI * 0.5 }),
      }),
      Object.freeze({
        id: 'sock_bunk_candle',
        label: 'Snuff Nightstand Candle',
        role: 'toggle_light',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.82, y: 0, z: 1.2 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.82, y: 0.72, z: 0.65 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.82, y: 0, z: 1.35 }), yawRad: Math.PI }),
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
    Object.fromEntries(targetRooms.map((room) => [room, INTERIOR_ROOM_LINKS[room]]))
  );
  const lore = `${name} (${nameEn}), cozy interior centerpiece for ${targetRooms.join(', ')} authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'tavern_and_hearth_furnishings',
    'interior_hero',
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
  interiorRoomLinks: INTERIOR_ROOM_LINKS,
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

/**
 * @file src/content/packs/furnishings/royal_keep_and_castle_interiors/index.js
 * Lazy zero-Three.js castle keep & noble manor hero interior furnishings pack
 * (`pack_royal_keep_and_castle_interiors`, domain: 'furnishings',
 * 5 Morningstar royal court centerpieces crafted at 0.025m micro-voxel resolution).
 *
 * Note on canonical `INTERIOR_FURNISHING_SLOT_TYPES`:
 * `PlaceableInteriorFurnishingBase` strictly validates its `functionalSlotType`
 * against the 10 canonical slot types (`counter`, `display_shelf`, `workbench_anvil`,
 * `cooking_hearth`, `bed_rest`, `storage_chest`, `dining_table`, `lighting`, `pet_bed`,
 * `decor`). The royal throne therefore registers `functionalSlotType: 'decor'` while
 * tagging `'chair_seat'` on its seat interaction role & tags so both
 * `PlaceableInteriorFurnishingBase` and `InteractionSocket` (`CHAIR_SEAT`) stay aligned.
 *
 * Exports `ROYAL_INTERIOR_LINKS`, `ENTRIES`, and `pack`.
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
import { ROYAL_INTERIOR_A_BUILDERS, VOXEL_SIZE } from './royalA.js';
import { ROYAL_INTERIOR_B_BUILDERS } from './royalB.js';

export const PACK_ID = 'pack_royal_keep_and_castle_interiors';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...ROYAL_INTERIOR_A_BUILDERS,
  ...ROYAL_INTERIOR_B_BUILDERS,
});

/**
 * Interior castle keep placement links binding each Morningstar royal centerpiece
 * to its corresponding throne room, noble suite, armory, banquet hall, or hearth room.
 */
export const ROYAL_INTERIOR_LINKS = Object.freeze({
  royal_throne_room: Object.freeze({
    roomCategory: 'sovereign_audience_throne_hall',
    ambienceTag: 'crimson_marble_gilded_sun',
    polityId: 'kingdom_morningstar',
    assetIds: Object.freeze(['ryl_morningstar_gilded_sun_throne']),
    recommendedClearanceM: 3.0,
  }),
  noble_bedchamber: Object.freeze({
    roomCategory: 'castle_noble_canopy_suite',
    ambienceTag: 'royal_blue_velvet_candlelit_oak',
    polityId: 'kingdom_morningstar',
    assetIds: Object.freeze(['ryl_noble_canopy_fourposter_bed']),
    recommendedClearanceM: 2.8,
  }),
  keep_armory_gallery: Object.freeze({
    roomCategory: 'royal_keep_parade_armory',
    ambienceTag: 'polished_steel_heraldic_crimson',
    polityId: 'kingdom_morningstar',
    assetIds: Object.freeze(['ryl_knights_fullplate_armor_mannequin']),
    recommendedClearanceM: 2.2,
  }),
  great_banquet_hall: Object.freeze({
    roomCategory: 'royal_great_hall_feast_court',
    ambienceTag: 'walnut_candlelit_scarlet_banquet',
    polityId: 'kingdom_morningstar',
    assetIds: Object.freeze(['ryl_great_hall_banquet_feast_table']),
    recommendedClearanceM: 3.4,
  }),
  keep_great_hearth: Object.freeze({
    roomCategory: 'great_hall_stone_hearth_wall',
    ambienceTag: 'roaring_hearth_gilded_tapestry',
    polityId: 'kingdom_morningstar',
    assetIds: Object.freeze(['ryl_stone_hearth_mantel_and_tapestry']),
    recommendedClearanceM: 2.8,
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'ryl_morningstar_gilded_sun_throne',
    name: '晨星镀金旭日王座',
    nameEn: 'Morningstar Gilded Sun Throne',
    category: 'furnishing',
    functionalSlotType: 'decor',
    socketCategory: 'chair_seat',
    role: 'royal_throne',
    polityId: 'kingdom_morningstar',
    wallAnchored: true,
    targetRooms: Object.freeze(['royal_throne_room']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.95, y: 0, z: -0.75 }),
      max: Object.freeze({ x: 0.95, y: 2.6, z: 0.75 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      customerSeatCapacity: 1,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'fur',
      'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_sun_throne_seat',
        label: 'Hold Court on the Sun Throne',
        role: 'sit',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.3 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.94, z: 0.05 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_sun_throne_petition',
        label: 'Kneel Before the Royal Dais',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.5 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.14, z: 0.85 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.65 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'ryl_noble_canopy_fourposter_bed',
    name: '贵族蓝金帷幔四柱大床',
    nameEn: 'Noble Canopy Four-Poster Bed',
    category: 'furnishing',
    functionalSlotType: 'bed_rest',
    role: 'noble_canopy_bed',
    polityId: 'kingdom_morningstar',
    wallAnchored: true,
    targetRooms: Object.freeze(['noble_bedchamber']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0, z: -1.2 }),
      max: Object.freeze({ x: 1.1, y: 2.4, z: 1.2 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 14,
      lightRadiusM: 3.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'fur',
      'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_canopy_bed_rest',
        label: 'Rest Beneath the Royal Canopy',
        role: 'sleep',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0, z: -0.1 }), yawRad: Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.85, z: -0.1 }), yawRad: Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0, z: -0.1 }), yawRad: Math.PI * 0.5 }),
      }),
      Object.freeze({
        id: 'sock_canopy_bed_candle',
        label: 'Trim Bedside Brass Candle-Stand',
        role: 'toggle_light',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: -0.85 }), yawRad: -Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 1.28, z: -0.9 }), yawRad: -Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.6, y: 0, z: -0.85 }), yawRad: -Math.PI * 0.5 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'ryl_knights_fullplate_armor_mannequin',
    name: '骑士全套礼仪板甲架',
    nameEn: 'Knights Full-Plate Armor Mannequin',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    role: 'parade_armor_stand',
    polityId: 'kingdom_morningstar',
    wallAnchored: false,
    targetRooms: Object.freeze(['keep_armory_gallery']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.65, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 0.65, y: 2.2, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 5,
      displaySlotCapacity: 4,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'forged_metal',
      'fur', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_armor_mannequin_inspect',
        label: 'Inspect Heraldic Parade Armor',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.1 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.38, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_armor_mannequin_sword',
        label: 'Draw or Polish Leaning Greatsword',
        role: 'display',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.05, y: 0, z: 0.72 }), yawRad: -Math.PI * 0.65 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 1.08, z: 0.12 }), yawRad: -Math.PI * 0.65 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2, y: 0, z: 0.85 }), yawRad: -Math.PI * 0.65 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'ryl_great_hall_banquet_feast_table',
    name: '大厅胡桃木皇家盛宴长桌',
    nameEn: 'Great Hall Banquet Feast Table',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    role: 'royal_banquet_table',
    polityId: 'kingdom_morningstar',
    wallAnchored: false,
    targetRooms: Object.freeze(['great_banquet_hall']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.5, y: 0, z: -0.75 }),
      max: Object.freeze({ x: 1.5, y: 1.3, z: 0.75 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      customerSeatCapacity: 6,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
      'fur', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_banquet_seat_south',
        label: 'Take a Seat at the Royal Banquet',
        role: 'sit',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.55, z: 0.62 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.4 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_banquet_seat_north',
        label: 'Take Opposite Banquet Seat',
        role: 'sit',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -1.02, y: 0, z: -1.25 }), yawRad: 0 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -1.02, y: 0.55, z: -0.62 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -1.02, y: 0, z: -1.4 }), yawRad: 0 }),
      }),
      Object.freeze({
        id: 'sock_banquet_feast',
        label: 'Carve the Centerpiece Roast Platter',
        role: 'eat',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.02, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 0.1 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.02, y: 0, z: 1.4 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'ryl_stone_hearth_mantel_and_tapestry',
    name: '城堡石砌纹章壁炉与挂毯',
    nameEn: 'Stone Hearth Mantel and Tapestry',
    category: 'furnishing',
    functionalSlotType: 'cooking_hearth',
    role: 'castle_great_hearth',
    polityId: 'kingdom_morningstar',
    wallAnchored: true,
    targetRooms: Object.freeze(['keep_great_hearth']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.3, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 1.3, y: 2.6, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      lightRadiusM: 6.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'forged_metal', 'iron', 'plaster', 'silk', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_hearth_warm',
        label: 'Warm Hands by the Great Hearth',
        role: 'warm',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.52 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_hearth_tend',
        label: 'Tend Firewood with Wrought-Iron Tools',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.98, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.98, y: 0.72, z: 0.45 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.98, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_hearth_tapestry',
        label: 'Admire Gilded Morningstar Tapestry',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.35 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.85, z: 0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.5 }), yawRad: Math.PI }),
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
    socketCategory,
    role,
    polityId,
    wallAnchored,
    targetRooms,
    vs,
    bounds,
    contributionSpec,
    materialKeys,
    interactionSockets,
  } = spec;
  const rawBuild = BUILDERS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const roomLinks = Object.freeze(
    Object.fromEntries(targetRooms.map((room) => [room, ROYAL_INTERIOR_LINKS[room]]))
  );
  const lore = `${name} (${nameEn}), grand ${polityId} castle keep furnishing for ${targetRooms.join(', ')} authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'royal_keep_and_castle_interiors',
    'castle_keep_hero',
    polityId,
    role,
    ...(socketCategory ? [socketCategory] : []),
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
    clearanceRadiusM: +(footprintRadiusM + 0.65).toFixed(3),
    role,
    polityId,
    wallAnchored,
    preferredRooms: targetRooms,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    ...(socketCategory ? { socketCategory } : {}),
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    wallAnchored,
    polityId,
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
    category,
    domain: PACK_DOMAIN,
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    polityId,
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
  royalInteriorLinks: ROYAL_INTERIOR_LINKS,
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

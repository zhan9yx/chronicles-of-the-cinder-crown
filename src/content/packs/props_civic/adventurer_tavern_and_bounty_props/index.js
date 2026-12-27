/**
 * @file src/content/packs/props_civic/adventurer_tavern_and_bounty_props/index.js
 * Lazy zero-Three.js living-town adventurer tavern & guild bounty-board furnishing pack
 * (`pack_adventurer_tavern_and_bounty_props`, domain: 'furnishings',
 * 5 hero furnishings sculpted at 0.025m micro-voxel craft across four polities).
 *
 * Exports `BOUNTY_FURNISHING_LINKS`, `ENTRIES`, `entries`, and `pack`.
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
import { BOUNTY_A_BUILDERS } from './bountyPropsA.js';
import { BOUNTY_B_BUILDERS } from './bountyPropsB.js';

export const PACK_ID = 'pack_adventurer_tavern_and_bounty_props';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'marches_ironthorn',
  'kingdom_greyharbor_south',
  'concord_emerald_bough',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...BOUNTY_A_BUILDERS,
  ...BOUNTY_B_BUILDERS,
});

/**
 * Direct links binding each guild & tavern bounty-board furnishing to its
 * canonical polity, room setting, ambience tag, and recommended floor clearance.
 */
export const BOUNTY_FURNISHING_LINKS = Object.freeze({
  bty_guild_contract_bounty_kiosk: Object.freeze({
    polityId: 'kingdom_morningstar',
    roomRole: 'guildhall_bounty_board',
    ambienceTag: 'oak_parchment_contract_hub',
    recommendedRadiusM: 3.0,
    hasEmissive: true,
    emissiveHex: '#f0dc88',
  }),
  bty_tavern_drake_skull_trophy_hearth: Object.freeze({
    polityId: 'marches_ironthorn',
    roomRole: 'tavern_trophy_hearth',
    ambienceTag: 'ironthorn_wyvern_ember_hearth',
    recommendedRadiusM: 3.4,
    hasEmissive: true,
    emissiveHex: '#f0b640',
  }),
  bty_adventurer_strategy_map_and_dice_table: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    roomRole: 'guild_planning_table',
    ambienceTag: 'oak_map_dice_candlelight',
    recommendedRadiusM: 3.2,
    hasEmissive: true,
    emissiveHex: '#f0e4a0',
  }),
  bty_innkeeper_keyrack_and_ledger_counter: Object.freeze({
    polityId: 'kingdom_morningstar',
    roomRole: 'tavern_reception_counter',
    ambienceTag: 'walnut_brass_ledger_desk',
    recommendedRadiusM: 3.2,
    hasEmissive: true,
    emissiveHex: '#f0dc88',
  }),
  bty_wayfarer_cloak_stand_and_boot_bench: Object.freeze({
    polityId: 'concord_emerald_bough',
    roomRole: 'tavern_entry_hall_tree',
    ambienceTag: 'emerald_cloak_lantern_bench',
    recommendedRadiusM: 2.5,
    hasEmissive: true,
    emissiveHex: '#f0dc88',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'bty_guild_contract_bounty_kiosk',
    name: '公会悬赏契约告示亭',
    nameEn: 'Guild Contract Bounty Kiosk',
    functionalSlotType: 'display_shelf',
    role: 'guild_bounty_kiosk',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.10, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 1.10, y: 2.55, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      displaySlotCapacity: 10,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
      'glass', 'glaze', 'iron', 'plaster', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_bounty_kiosk_read',
        label: 'Browse Sealed Guild Bounty Contracts',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.30, z: 0.65 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_bounty_kiosk_sign',
        label: 'Sign Contract and Stamp Crimson Wax Seal',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 1.20 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0.85, z: 0.62 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'bty_tavern_drake_skull_trophy_hearth',
    name: '酒馆飞龙颅骨战利品壁炉',
    nameEn: 'Tavern Drake Skull Trophy Hearth',
    functionalSlotType: 'cooking_hearth',
    role: 'trophy_hearth',
    polityId: 'marches_ironthorn',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.15, y: 0, z: -0.60 }),
      max: Object.freeze({ x: 1.15, y: 2.90, z: 0.60 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 16,
      lightRadiusM: 7.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain',
      'forged_metal', 'iron', 'plaster', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_trophy_hearth_warm',
        label: 'Warm Hands Beside Wyvern Skull Hearth',
        role: 'warm',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.35 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.90 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.55 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_trophy_hearth_cauldron',
        label: 'Stir Cast-Iron Stew Cauldron on Crane',
        role: 'cook',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0.72, z: 0.75 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.50 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'bty_adventurer_strategy_map_and_dice_table',
    name: '冒险者战术地图与骰子圆桌',
    nameEn: 'Adventurer Strategy Map and Dice Table',
    functionalSlotType: 'dining_table',
    role: 'strategy_map_table',
    polityId: 'kingdom_greyharbor_south',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.10, y: 0, z: -0.90 }),
      max: Object.freeze({ x: 1.10, y: 1.25, z: 0.90 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      customerSeatCapacity: 4,
      lightRadiusM: 4.0,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric',
      'forged_metal', 'glaze', 'iron', 'plaster', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_map_table_plan',
        label: 'Study Campaign Map and Weighted Routes',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.88, y: 0, z: 0.90 }), yawRad: -Math.PI * 0.75 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.60, y: 0.56, z: 0.62 }), yawRad: -Math.PI * 0.75 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -1.10, y: 0, z: 1.10 }), yawRad: -Math.PI * 0.75 }),
      }),
      Object.freeze({
        id: 'sock_map_table_dice',
        label: 'Roll Bone Dice in Velvet Tray',
        role: 'social',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.88, y: 0, z: -0.88 }), yawRad: Math.PI * 0.25 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.60, y: 0.52, z: -0.60 }), yawRad: Math.PI * 0.25 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.10, y: 0, z: -1.08 }), yawRad: Math.PI * 0.25 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'bty_innkeeper_keyrack_and_ledger_counter',
    name: '旅店钥匙架与账簿柜台',
    nameEn: 'Innkeeper Keyrack and Ledger Counter',
    functionalSlotType: 'counter',
    role: 'reception_counter',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.20, y: 0, z: -0.60 }),
      max: Object.freeze({ x: 1.20, y: 2.05, z: 0.60 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      displaySlotCapacity: 4,
      storageSlotCapacity: 8,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
      'fur', 'glass', 'glaze', 'iron', 'plaster', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_inn_counter_checkin',
        label: 'Ring Service Bell and Sign Guest Ledger',
        role: 'trade',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.05, z: 0.65 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_inn_counter_keys',
        label: 'Claim Numbered Brass Room Key',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.20 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.35, z: 0.55 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'bty_wayfarer_cloak_stand_and_boot_bench',
    name: '旅人斗篷衣帽架与靴箱长凳',
    nameEn: 'Wayfarer Cloak Stand and Boot Bench',
    functionalSlotType: 'storage_chest',
    role: 'cloak_bench',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.75, y: 0, z: -0.45 }),
      max: Object.freeze({ x: 0.75, y: 2.10, z: 0.45 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      storageSlotCapacity: 14,
      customerSeatCapacity: 1,
      lightRadiusM: 4.0,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'feather',
      'forged_metal', 'fur', 'glass', 'iron', 'plaster', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_cloak_bench_sit',
        label: 'Rest on Bench and Stow Travel Boots',
        role: 'rest',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.20, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.20, y: 0.62, z: 0.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.20, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_cloak_bench_chest',
        label: 'Open Hinged Oak Storage Chest',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.50, z: 0.50 }), yawRad: Math.PI }),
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
  const bountyLink = BOUNTY_FURNISHING_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), interactive ${polityId} adventurer tavern and guildhall furnishing authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'adventurer_tavern_and_bounty_props',
    'guild_bounty_board',
    'tavern_interior',
    polityId,
    role,
    bountyLink.roomRole,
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
    clearanceRadiusM: bountyLink.recommendedRadiusM,
    polityId,
    role,
    roomRole: bountyLink.roomRole,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    bountyLink,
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
      requiresFrontAccessClearance: functionalSlotType === 'display_shelf' || functionalSlotType === 'cooking_hearth' || functionalSlotType === 'counter',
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
    bountyLink,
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
  bountyFurnishingLinks: BOUNTY_FURNISHING_LINKS,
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

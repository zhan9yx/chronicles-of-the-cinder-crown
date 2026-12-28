/**
 * @file src/content/packs/furnishings/regional_guild_interiors_and_altars/index.js
 * Lazy zero-Three.js regional guildhall civic & faction interior hero furnishings pack
 * (`pack_regional_guild_interiors_and_altars`, domain: 'furnishings',
 * 5 faction signature centerpieces crafted at 0.025m micro-voxel resolution).
 *
 * Exports `GUILD_INTERIOR_LINKS`, `ENTRIES`, and `pack`.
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
import { GUILD_INTERIOR_A_BUILDERS, VOXEL_SIZE } from './guildA.js';
import { GUILD_INTERIOR_B_BUILDERS } from './guildB.js';

export const PACK_ID = 'pack_regional_guild_interiors_and_altars';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'silver_spire_academy',
  'commonwealth_copperanvil',
  'kingdom_greyharbor_south',
  'concord_emerald_bough',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...GUILD_INTERIOR_A_BUILDERS,
  ...GUILD_INTERIOR_B_BUILDERS,
});

/**
 * Interior guildhall placement links binding each regional civic/faction centerpiece
 * to its corresponding guildhall room role and polity identity.
 */
export const GUILD_INTERIOR_LINKS = Object.freeze({
  adventurers_guildhall: Object.freeze({
    roomCategory: 'adventurer_contract_war_room',
    ambienceTag: 'tactical_lanternlit_oak',
    polityId: 'kingdom_morningstar',
    assetIds: Object.freeze(['gld_adventurer_contract_war_table']),
    recommendedClearanceM: 3.0,
  }),
  arcane_academy_rotunda: Object.freeze({
    roomCategory: 'celestial_orrery_observatory',
    ambienceTag: 'marble_astral_cerulean',
    polityId: 'silver_spire_academy',
    assetIds: Object.freeze(['gld_silver_spire_orrery_astrolabe']),
    recommendedClearanceM: 2.8,
  }),
  architects_foundry_hall: Object.freeze({
    roomCategory: 'master_drafting_engineering_office',
    ambienceTag: 'bronze_blueprint_walnut',
    polityId: 'commonwealth_copperanvil',
    assetIds: Object.freeze(['gld_copperanvil_master_blueprint_drafting_desk']),
    recommendedClearanceM: 2.5,
  }),
  merchant_exchange_vault: Object.freeze({
    roomCategory: 'merchant_guild_teller_hall',
    ambienceTag: 'mahogany_gilded_security',
    polityId: 'kingdom_greyharbor_south',
    assetIds: Object.freeze(['gld_merchant_vault_counting_counter']),
    recommendedClearanceM: 2.8,
  }),
  botanical_circle_archive: Object.freeze({
    roomCategory: 'druid_herbarium_apothecary',
    ambienceTag: 'pale_birch_living_sanctuary',
    polityId: 'concord_emerald_bough',
    assetIds: Object.freeze(['gld_druid_herbarium_specimen_cabinet']),
    recommendedClearanceM: 2.4,
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'gld_adventurer_contract_war_table',
    name: '晨星冒险者悬赏沙盘战桌',
    nameEn: 'Adventurer Contract War Table',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    role: 'guild_war_table',
    polityId: 'kingdom_morningstar',
    wallAnchored: false,
    targetRooms: Object.freeze(['adventurers_guildhall']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.3, y: 0, z: -0.8 }),
      max: Object.freeze({ x: 1.3, y: 1.25, z: 0.8 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
      'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_guild_war_table_commander',
        label: 'Assign Bounty Contracts and Plot Routes',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.35 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 0.72 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.55 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_guild_war_table_east',
        label: 'Inspect Relief Map Mountain Passes',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.75, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 1.22, y: 0.92, z: 0 }), yawRad: -Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
      }),
      Object.freeze({
        id: 'sock_guild_war_table_lantern',
        label: 'Trim Brass Table Lantern',
        role: 'toggle_light',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0, z: -1.3 }), yawRad: 0 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 1.12, z: -0.45 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0, z: -1.45 }), yawRad: 0 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'gld_silver_spire_orrery_astrolabe',
    name: '银塔星穹天球浑仪',
    nameEn: 'Silver Spire Orrery Astrolabe',
    category: 'furnishing',
    functionalSlotType: 'decor',
    role: 'celestial_orrery',
    polityId: 'silver_spire_academy',
    wallAnchored: false,
    targetRooms: Object.freeze(['arcane_academy_rotunda']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.9, y: 0, z: -0.9 }),
      max: Object.freeze({ x: 0.9, y: 2.5, z: 0.9 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'glass', 'glaze', 'iron',
      'plaster', 'silk', 'stone',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_orrery_align_rings',
        label: 'Align Celestial Armillary Rings',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.45 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.38, z: 0.85 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.6 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_orrery_read_plaque',
        label: 'Consult Astral Zodiac Index',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0.75, z: 0 }), yawRad: -Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.6, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'gld_copperanvil_master_blueprint_drafting_desk',
    name: '铜砧总工蓝图绘图桌',
    nameEn: 'Copperanvil Master Blueprint Drafting Desk',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    role: 'architect_drafting_desk',
    polityId: 'commonwealth_copperanvil',
    wallAnchored: true,
    targetRooms: Object.freeze(['architects_foundry_hall']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0, z: -0.6 }),
      max: Object.freeze({ x: 1.1, y: 1.9, z: 0.6 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal',
      'glass', 'glaze', 'iron', 'plaster', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_drafting_desk_draw',
        label: 'Draft Engineering Blueprint',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.98, z: 0.55 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_drafting_desk_gears',
        label: 'Inspect Bronze Gear Assembly',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 1.1 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 1.05, z: 0.45 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_drafting_desk_lamp',
        label: 'Adjust Articulated Brass Work-Lamp',
        role: 'toggle_light',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.1 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 1.62, z: 0.3 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'gld_merchant_vault_counting_counter',
    name: '灰港商会金库结算柜台',
    nameEn: 'Merchant Vault Counting Counter',
    category: 'furnishing',
    functionalSlotType: 'counter',
    role: 'guild_teller_counter',
    polityId: 'kingdom_greyharbor_south',
    wallAnchored: false,
    targetRooms: Object.freeze(['merchant_exchange_vault']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.25, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 1.25, y: 1.65, z: 0.55 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal', 'fur',
      'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_vault_counter_client',
        label: 'Deposit Coin or Settle Guild Contract',
        role: 'trade',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.04, z: 0.52 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_vault_counter_teller',
        label: 'Weigh Gold Coins and Audit Ledger',
        role: 'workstation',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.05 }), yawRad: 0 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.06, z: -0.48 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.2 }), yawRad: 0 }),
      }),
      Object.freeze({
        id: 'sock_vault_counter_strongbox',
        label: 'Unlock Iron-Banded Strongbox',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: -1.08 }), yawRad: 0 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0.45, z: -0.42 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: -1.25 }), yawRad: 0 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'gld_druid_herbarium_specimen_cabinet',
    name: '翠枝德鲁伊标本药草档案柜',
    nameEn: 'Druid Herbarium Specimen Cabinet',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    role: 'herbarium_archive_cabinet',
    polityId: 'concord_emerald_bough',
    wallAnchored: true,
    targetRooms: Object.freeze(['botanical_circle_archive']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.0, y: 0, z: -0.45 }),
      max: Object.freeze({ x: 1.0, y: 2.3, z: 0.45 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
      'glass', 'glaze', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_herbarium_drawers',
        label: 'Search Labeled Spice Drawers',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.65, z: 0.46 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_herbarium_spore_jar',
        label: 'Examine Glowing Amber-Emerald Spore Jar',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.32, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.2 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_herbarium_herbs',
        label: 'Harvest Dried Herb Bundle',
        role: 'restock',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 1.65, z: 0.38 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0, z: 1.2 }), yawRad: Math.PI }),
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
    polityId,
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
    Object.fromEntries(targetRooms.map((room) => [room, GUILD_INTERIOR_LINKS[room]]))
  );
  const lore = `${name} (${nameEn}), signature ${polityId} guildhall centerpiece for ${targetRooms.join(', ')} authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'regional_guild_interiors_and_altars',
    'guildhall_hero',
    polityId,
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
    clearanceRadiusM: +(footprintRadiusM + 0.65).toFixed(3),
    role,
    polityId,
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
  guildInteriorLinks: GUILD_INTERIOR_LINKS,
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

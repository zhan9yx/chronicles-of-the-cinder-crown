/**
 * @file src/content/packs/props_civic/adventurer_guild_warroom_and_care_props/index.js
 * Lazy zero-Three.js adventurer guildhall war-room, briefing, whetstone-care &
 * rank-registry props pack (`pack_adventurer_guild_warroom_and_care_props`,
 * domain: 'furnishings', 5 museum-grade fixtures sculpted at 0.025m craft).
 *
 * Exports `GUILD_WARROOM_PROP_LINKS`, `ENTRIES`, `entries`, `pack`, and `default`.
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
import { VOXEL_SIZE } from './guildWarroomCraftHelpers.js';
import {
  buildCopperanvilTacticalSiegeSandtable,
  buildIronthornWhetstoneArmorBench,
  buildMorningstarHeraldryTapestryStand,
} from './guildWarroomPropsA.js';
import {
  buildSilverwoodsGuildRankSealCabinet,
  buildSunspireFalconDispatchLectern,
} from './guildWarroomPropsB.js';

export const PACK_ID = 'pack_adventurer_guild_warroom_and_care_props';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'marches_ironthorn',
  'commonwealth_copperanvil',
  'sunspire_sultanate',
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
  gld_morningstar_heraldry_tapestry_stand: buildMorningstarHeraldryTapestryStand,
  gld_ironthorn_whetstone_armor_bench: buildIronthornWhetstoneArmorBench,
  gld_copperanvil_tactical_siege_sandtable: buildCopperanvilTacticalSiegeSandtable,
  gld_sunspire_falcon_dispatch_lectern: buildSunspireFalconDispatchLectern,
  gld_silverwoods_guild_rank_seal_cabinet: buildSilverwoodsGuildRankSealCabinet,
});

const WHETSTONE_TROUGH_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'ironthorn_whetstone_splash_trough',
    kind: 'carved_stone_splash_trough',
    closedShell: true,
    dry: true,
    dryShell: true,
    forbidStaticWater: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 8.5,
    rimY: 0.9,
    material: 'stone',
  }),
]);

/**
 * Links binding each adventurer guild war-room & equipment-care prop to its
 * canonical subBiome, polity, belt, rarityTier, functional slot, and guildRole.
 */
export const GUILD_WARROOM_PROP_LINKS = Object.freeze({
  gld_morningstar_heraldry_tapestry_stand: Object.freeze({
    subBiome: 'wildflower_meadow',
    polity: 'kingdom_morningstar',
    belt: 'dawn_heartlands',
    rarityTier: 3,
    slot: 'decor',
    guildRole: 'heraldry_briefing_stand',
    hasEmissive: true,
    emissiveHex: '#f0b844',
  }),
  gld_ironthorn_whetstone_armor_bench: Object.freeze({
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'northern_marches',
    rarityTier: 2,
    slot: 'workbench_anvil',
    guildRole: 'armor_maintenance_bench',
    hasEmissive: true,
    emissiveHex: '#ea8224',
  }),
  gld_copperanvil_tactical_siege_sandtable: Object.freeze({
    subBiome: 'terracotta_canyon',
    polity: 'commonwealth_copperanvil',
    belt: 'copper_uplands',
    rarityTier: 4,
    slot: 'dining_table',
    guildRole: 'tactical_war_sandtable',
    hasEmissive: true,
    emissiveHex: '#f0a630',
  }),
  gld_sunspire_falcon_dispatch_lectern: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'sunspire_dunes',
    rarityTier: 3,
    slot: 'counter',
    guildRole: 'falcon_dispatch_lectern',
    hasEmissive: true,
    emissiveHex: '#f0b844',
  }),
  gld_silverwoods_guild_rank_seal_cabinet: Object.freeze({
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    belt: 'sylvan_reaches',
    rarityTier: 3,
    slot: 'display_shelf',
    guildRole: 'rank_seal_registry_cabinet',
    hasEmissive: true,
    emissiveHex: '#6ce4a8',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'gld_morningstar_heraldry_tapestry_stand',
    name: '晨星公会纹章挂毯仪架',
    nameEn: 'Morningstar Heraldry Tapestry Stand',
    functionalSlotType: 'decor',
    guildRole: 'heraldry_briefing_stand',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.15, y: 0, z: -0.5 }),
      max: Object.freeze({ x: 1.15, y: 2.4, z: 0.5 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      lightRadiusM: 5.5,
      prestigeBonus: 6,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain',
      'forged_metal', 'glass', 'iron', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_morningstar_tapestry_inspect',
        label: 'Inspect Sunburst Heraldic Tapestry',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: 0.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_morningstar_sconce_tend',
        label: 'Tend Ceremonial Floor Sconce',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.85, y: 0, z: 0.92 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.85, y: 0.85, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.85, y: 0, z: 1.18 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'gld_ironthorn_whetstone_armor_bench',
    name: '铁棘霜松脚踏磨刀整甲台',
    nameEn: 'Ironthorn Whetstone Armor Bench',
    functionalSlotType: 'workbench_anvil',
    guildRole: 'armor_maintenance_bench',
    polityId: 'marches_ironthorn',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.05, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 1.05, y: 1.7, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 6,
      lightRadiusM: 4.5,
      craftStationTier: 2,
    }),
    fluidContainers: WHETSTONE_TROUGH_CONTAINERS,
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'forged_metal', 'fur', 'glass', 'iron', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_ironthorn_whetstone_sharpen',
        label: 'Sharpen Blade on Treadle Whetstone',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0.95, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_ironthorn_gauntlet_mend',
        label: 'Oil and Repair Steel Gauntlet',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0.95, z: 0.2 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'gld_copperanvil_tactical_siege_sandtable',
    name: '铜砧八角青铜攻城战术沙盘',
    nameEn: 'Copperanvil Tactical Siege Sandtable',
    functionalSlotType: 'dining_table',
    guildRole: 'tactical_war_sandtable',
    polityId: 'commonwealth_copperanvil',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0, z: -1.1 }),
      max: Object.freeze({ x: 1.1, y: 1.5, z: 1.1 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      lightRadiusM: 6.0,
      prestigeBonus: 8,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'forged_metal', 'glaze', 'iron', 'sand', 'stone', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_copperanvil_sandtable_brief',
        label: 'Study Fortress Siege Formation',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.45 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 0.75 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_copperanvil_calipers_measure',
        label: 'Plot Distance with Brass Calipers',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: 0.15 }), yawRad: -Math.PI / 2 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.75, y: 0.98, z: 0.15 }), yawRad: -Math.PI / 2 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.7, y: 0, z: 0.15 }), yawRad: -Math.PI / 2 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'gld_sunspire_falcon_dispatch_lectern',
    name: '日尖塔猎隼急递镶嵌讲案',
    nameEn: 'Sunspire Falcon Dispatch Lectern',
    functionalSlotType: 'counter',
    guildRole: 'falcon_dispatch_lectern',
    polityId: 'sunspire_sultanate',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.95, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 0.95, y: 1.8, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 9,
      lightRadiusM: 5.0,
      storageSlotCapacity: 6,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'feather', 'fur', 'glass', 'glaze', 'iron', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_sunspire_dispatch_sign',
        label: 'Seal and Ring Dispatch Signal Bell',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 1.15, z: 0.3 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_sunspire_perch_check',
        label: 'Inspect Leather-Capped Falconry Perch',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 1.0 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 1.25, z: 0.1 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'gld_silverwoods_guild_rank_seal_cabinet',
    name: '银林冒险者阶位徽印登记柜',
    nameEn: 'Silverwoods Guild Rank Seal Cabinet',
    functionalSlotType: 'display_shelf',
    guildRole: 'rank_seal_registry_cabinet',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.0, y: 0, z: -0.5 }),
      max: Object.freeze({ x: 1.0, y: 2.2, z: 0.5 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      displaySlotCapacity: 11,
      storageSlotCapacity: 6,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'foliage', 'fur', 'glass', 'glaze', 'iron', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_silverwoods_rank_ledger',
        label: 'Log Adventurer Rank in Guild Ledger',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 0.3 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_silverwoods_jade_orb',
        label: 'Verify Seal Against Jade Orb',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0, z: 0.98 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 1.25, z: 0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0, z: 1.22 }), yawRad: Math.PI }),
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
    guildRole,
    polityId,
    vs,
    bounds,
    contributionSpec,
    fluidContainers,
    materialKeys,
    interactionSockets,
  } = spec;
  const rawBuild = BUILDERS[id];
  const guildWarroomPropLink = GUILD_WARROOM_PROP_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), regional ${polityId} adventurer guildhall briefing and maintenance fixture sculpted at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'adventurer_guild_warroom_and_care_props',
    'guild_warroom_prop',
    'adventurer_guild',
    'war_room',
    polityId,
    guildWarroomPropLink.subBiome,
    guildRole,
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
    declaredDrawCalls: Math.min(materialKeys.length, cap.maxDrawCalls),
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
    azimuthDeg: 32,
    elevationDeg: 14,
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
    clearanceRadiusM: +(footprintRadiusM + 0.5).toFixed(3),
    polityId,
    role: guildRole,
  });
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: guildWarroomPropLink.rarityTier,
    provenanceEligible: false,
    biomeTags: Object.freeze([guildWarroomPropLink.subBiome, guildWarroomPropLink.belt]),
    cultureTags: Object.freeze([guildWarroomPropLink.polity]),
    interactionPurpose: guildWarroomPropLink.guildRole,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    guildWarroomPropLink,
    interactionSockets,
    ...(fluidContainers ? { fluidContainers } : {}),
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object') {
      if (handle.craftTier !== 'v3_mastercraft') {
        const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
        if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
      }
      if (fluidContainers && !handle.fluidContainers) {
        const desc = Object.getOwnPropertyDescriptor(handle, 'fluidContainers');
        if (!desc ? Object.isExtensible(handle) : desc.writable) handle.fluidContainers = fluidContainers;
      }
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
      requiresFrontAccessClearance: false,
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
    guildWarroomPropLink,
    discoveryMeta,
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
    ...(fluidContainers ? { fluidContainers } : {}),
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
  guildWarroomPropLinks: GUILD_WARROOM_PROP_LINKS,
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

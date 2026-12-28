/**
 * @file src/content/packs/buildings_rural/homestead_and_defenses/index.js
 * Lazy zero-Three.js aggregation pack (`pack_homestead_and_defenses`,
 * 4 iconic village centerpiece, homestead utility & raid-defense structures).
 *
 * Exports `SETTLEMENT_UTILITY_LINKS` targeting villages, homesteads, and guard
 * raid-defense perimeters, using canonical semantic materials (zero static water,
 * zero fallback solids, grounded strictly at y === 0 at LOD0 & LOD1, rawPruned === 0).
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
import {
  buildVillageStoneWellAndWindlass,
  FLUID_CONTAINERS as WELL_FLUID_CONTAINERS,
  MATERIAL_KEYS as WELL_MATS,
  VOXEL_SIZE_METERS as WELL_VS,
} from './hmd_village_stone_well_and_windlass.js';
import {
  buildFrontierBallistaBastionTower,
  MATERIAL_KEYS as BALLISTA_MATS,
  VOXEL_SIZE_METERS as BALLISTA_VS,
} from './hmd_frontier_ballista_bastion_tower.js';
import {
  buildHomesteadBeehiveHerbPergola,
  FLUID_CONTAINERS as PERGOLA_FLUID_CONTAINERS,
  MATERIAL_KEYS as PERGOLA_MATS,
  VOXEL_SIZE_METERS as PERGOLA_VS,
} from './hmd_homestead_beehive_herb_pergola.js';
import {
  buildGuildNoticeAndBountyKiosk,
  MATERIAL_KEYS as KIOSK_MATS,
  VOXEL_SIZE_METERS as KIOSK_VS,
} from './hmd_guild_notice_and_bounty_kiosk.js';

export const PACK_ID = 'pack_homestead_and_defenses';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  hmd_village_stone_well_and_windlass: buildVillageStoneWellAndWindlass,
  hmd_frontier_ballista_bastion_tower: buildFrontierBallistaBastionTower,
  hmd_homestead_beehive_herb_pergola: buildHomesteadBeehiveHerbPergola,
  hmd_guild_notice_and_bounty_kiosk: buildGuildNoticeAndBountyKiosk,
});

/**
 * Direct placement and gameplay role links targeting villages, homesteads,
 * and guard raid-defense perimeters.
 */
export const SETTLEMENT_UTILITY_LINKS = Object.freeze({
  hmd_village_stone_well_and_windlass: Object.freeze({
    settlementZones: Object.freeze(['village_center', 'hamlet_plaza', 'homestead_courtyard']),
    utilityRole: 'communal_wellhead',
    defenseTier: null,
    dryFluidShell: true,
    recommendedClearanceM: 2.2,
    recommendedCapacity: 5,
    preferredBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'whispering_forest', 'alluvial']),
    roleSummary: 'Village stone well centerpiece with dry glazed mosaic shaft, windlass hoist, and suspended bucket.',
  }),
  hmd_frontier_ballista_bastion_tower: Object.freeze({
    settlementZones: Object.freeze(['raid_defense_perimeter', 'village_gate_flank', 'frontier_watch_line']),
    utilityRole: 'siege_ballista_bastion',
    defenseTier: 'frontier_heavy',
    dryFluidShell: false,
    recommendedClearanceM: 3.4,
    recommendedCapacity: 3,
    preferredBiomes: Object.freeze(['alpine_snowpeak', 'white_horn_foothills', 'highland_steppe', 'terracotta_canyon', 'windward_meadows']),
    roleSummary: 'Fortified stone-and-timber raid-defense turret mounting a heavy repeating siege ballista on a swivel plinth.',
  }),
  hmd_homestead_beehive_herb_pergola: Object.freeze({
    settlementZones: Object.freeze(['homestead_garden', 'farmstead_yard', 'apiary_plot']),
    utilityRole: 'homestead_apiary_garden',
    defenseTier: null,
    dryFluidShell: true,
    recommendedClearanceM: 2.6,
    recommendedCapacity: 3,
    preferredBiomes: Object.freeze(['wildflower_meadow', 'whispering_forest', 'silverwoods', 'eastmere_lowlands']),
    roleSummary: 'Sunlit cedar lattice garden pergola with skep beehives, flowering vines, herb boxes, and dry rain-barrel.',
  }),
  hmd_guild_notice_and_bounty_kiosk: Object.freeze({
    settlementZones: Object.freeze(['village_center', 'guild_square', 'caravan_crossroads']),
    utilityRole: 'guild_bounty_kiosk',
    defenseTier: null,
    dryFluidShell: false,
    recommendedClearanceM: 2.4,
    recommendedCapacity: 6,
    preferredBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'alluvial', 'coastal_bay', 'copper_uplands']),
    roleSummary: 'Double-sided slate-roofed guild contract kiosk with layered parchment bounty flyers, scales, and hooded lantern.',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'hmd_village_stone_well_and_windlass',
    name: '村落石砌辘轳古井',
    nameEn: 'Village Stone Well and Windlass',
    role: 'communal_wellhead',
    functionalSlotType: 'decor',
    vs: WELL_VS,
    forbidStaticWater: true,
    fluidContainers: WELL_FLUID_CONTAINERS,
    bounds: {
      min: { x: -1.3125, y: 0, z: -1.2375 },
      max: { x: 1.3125, y: 3.65, z: 1.2375 },
    },
    materialKeys: WELL_MATS,
  },
  {
    id: 'hmd_frontier_ballista_bastion_tower',
    name: '边境重型连发弩炮堡楼',
    nameEn: 'Frontier Ballista Bastion Tower',
    role: 'siege_ballista_bastion',
    functionalSlotType: 'decor',
    vs: BALLISTA_VS,
    forbidStaticWater: false,
    bounds: {
      min: { x: -2.0469, y: 0, z: -2.2344 },
      max: { x: 2.0469, y: 5.2188, z: 2.2344 },
    },
    materialKeys: BALLISTA_MATS,
  },
  {
    id: 'hmd_homestead_beehive_herb_pergola',
    name: '农庄草编蜂巢香草花架',
    nameEn: 'Homestead Beehive Herb Pergola',
    role: 'homestead_apiary_garden',
    functionalSlotType: 'decor',
    vs: PERGOLA_VS,
    forbidStaticWater: true,
    fluidContainers: PERGOLA_FLUID_CONTAINERS,
    bounds: {
      min: { x: -1.8625, y: 0, z: -1.3875 },
      max: { x: 1.8625, y: 2.675, z: 1.3875 },
    },
    materialKeys: PERGOLA_MATS,
  },
  {
    id: 'hmd_guild_notice_and_bounty_kiosk',
    name: '公会悬赏公告凉亭',
    nameEn: 'Guild Notice and Bounty Kiosk',
    role: 'guild_bounty_kiosk',
    functionalSlotType: 'decor',
    vs: KIOSK_VS,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1.775, y: 0, z: -0.9625 },
      max: { x: 1.775, y: 3.275, z: 0.9625 },
    },
    materialKeys: KIOSK_MATS,
  },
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
  const { id, name, nameEn, role, functionalSlotType, vs, forbidStaticWater } = spec;
  const rawBuild = BUILDERS[id];
  const utilityLink = SETTLEMENT_UTILITY_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), settlement utility structure for ${utilityLink.settlementZones.join(', ')} authored at ${vs} m micro-voxel craft.`;
  const tags = Object.freeze([
    'homestead_and_defenses',
    'village_centerpiece',
    role,
    ...utilityLink.settlementZones,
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
    footprintRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 10,
    clearanceRadiusM: utilityLink.recommendedClearanceM,
    settlementZones: utilityLink.settlementZones,
    preferredBiomes: utilityLink.preferredBiomes,
    role,
  });
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${role}_primary`,
      label: nameEn,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.55).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.15).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.7).toFixed(3) }),
        yawRad: Math.PI,
      }),
    }),
  ]);
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: Boolean(forbidStaticWater),
    settlementUtilityLink: utilityLink,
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
      requiresFrontAccessClearance: false,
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
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: Boolean(forbidStaticWater),
    settlementUtilityLink: utilityLink,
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
    ...(spec.fluidContainers ? { fluidContainers: spec.fluidContainers } : {}),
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  settlementUtilityLinks: SETTLEMENT_UTILITY_LINKS,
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

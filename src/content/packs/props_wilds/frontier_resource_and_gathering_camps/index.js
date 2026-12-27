/**
 * @file src/content/packs/props_wilds/frontier_resource_and_gathering_camps/index.js
 * Lazy zero-Three.js frontier resource-gathering & rural craft camps pack
 * (`pack_frontier_resource_and_gathering_camps`, domain: 'furnishings', 5 assets @ 0.03m).
 *
 * Covers a timber sawmill log cradle with two-man crosscut saw, a stone quarry
 * derrick crane lifting a limestone ashlar block, a woodland charcoal burner
 * kiln mound with glowing draft vents, a riverbank prospector dry sluice box,
 * and an orchard screw-spindle harvest cider press with barrels and baskets.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluids.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  INTERIOR_FURNISHING_SLOT_TYPES,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  RESOURCE_A_BUILDERS,
  RES_VS,
} from './resourceA.js';
import {
  CIDER_PRESS_FLUID_CONTAINERS,
  RESOURCE_B_BUILDERS,
  SLUICE_FLUID_CONTAINERS,
} from './resourceB.js';

export const PACK_ID = 'pack_frontier_resource_and_gathering_camps';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const RESOURCE_CAMP_POLITY_IDS = Object.freeze([
  'concord_emerald_bough',
  'commonwealth_copperanvil',
  'kingdom_morningstar',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...RESOURCE_A_BUILDERS,
  ...RESOURCE_B_BUILDERS,
});

/**
 * Direct mapping from each wilderness resource-gathering landmark to its
 * canonical polity anchor, verified world-atlas hub site, camp zone roles,
 * and preferred open-world sub-biomes.
 */
export const RESOURCE_CAMP_LINKS = Object.freeze({
  res_timber_sawmill_log_cradle: Object.freeze({
    polityId: 'concord_emerald_bough',
    capitalCityId: 'capital_emeraldbough_whitebirch',
    hubSiteId: 'capital_emeraldbough_whitebirch',
    stationRole: 'timber_sawmill_station',
    zoneRoles: Object.freeze(['logging_camp', 'frontier_worksite', 'resource_gathering_camp']),
    primarySubBiome: 'ancient_dense_pinewood',
    subBiomes: Object.freeze([
      'ancient_dense_pinewood',
      'whispering_forest',
      'highland_windswept_larch',
      'emerald_druid_grove',
    ]),
    recommendedRadiusM: 1.75,
    spacingHintM: 18,
  }),
  res_quarry_derrick_and_ashlar_yard: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    stationRole: 'stone_quarry_derrick',
    zoneRoles: Object.freeze(['quarry_yard', 'frontier_worksite', 'resource_gathering_camp']),
    primarySubBiome: 'terracotta_canyon',
    subBiomes: Object.freeze([
      'terracotta_canyon',
      'copper_uplands',
      'amber_canyon_badlands',
      'red_mesa',
    ]),
    recommendedRadiusM: 1.95,
    spacingHintM: 24,
  }),
  res_charcoal_burner_kiln_mound: Object.freeze({
    polityId: 'concord_emerald_bough',
    capitalCityId: 'capital_emeraldbough_whitebirch',
    hubSiteId: 'capital_emeraldbough_whitebirch',
    stationRole: 'charcoal_burner_kiln',
    zoneRoles: Object.freeze(['charcoal_clearing', 'logging_camp', 'resource_gathering_camp']),
    primarySubBiome: 'whispering_forest',
    subBiomes: Object.freeze([
      'whispering_forest',
      'ancient_dense_pinewood',
      'emerald_druid_grove',
      'highland_windswept_larch',
    ]),
    recommendedRadiusM: 1.85,
    spacingHintM: 20,
  }),
  res_riverbank_prospector_sluice_box: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    stationRole: 'prospector_sluice_station',
    zoneRoles: Object.freeze(['riverbank_claim', 'frontier_worksite', 'resource_gathering_camp']),
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze([
      'wildflower_meadow',
      'windward_meadows',
      'alluvial',
      'copper_uplands',
    ]),
    recommendedRadiusM: 1.7,
    spacingHintM: 16,
  }),
  res_orchard_cider_press_and_barrels: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    stationRole: 'orchard_cider_press',
    zoneRoles: Object.freeze(['harvest_orchard', 'farmstead_yard', 'resource_gathering_camp']),
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze([
      'wildflower_meadow',
      'windward_meadows',
      'windmill_terraced_fields',
    ]),
    recommendedRadiusM: 1.6,
    spacingHintM: 18,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'res_timber_sawmill_log_cradle',
    name: '伐木双人锯原木架',
    nameEn: 'Timber Sawmill Log Cradle',
    role: 'timber_sawmill_station',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.WORKBENCH_ANVIL,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 10,
    vs: RES_VS,
    bounds: {
      min: { x: -1.38, y: 0, z: -0.825 },
      max: { x: 1.38, y: 1.8, z: 0.825 },
    },
    materialKeys: ['brass', 'endgrain', 'foliage', 'forged_metal', 'iron', 'sand', 'soil', 'stone', 'thatch', 'timber'],
    sockets: [
      { id: 'sawmill_crosscut_front', label: 'Two-Man Crosscut Saw', role: 'craft', pos: [0.18, 1.08, 0.72], yawRad: Math.PI },
      { id: 'sawmill_lumber_stack', label: 'Sawn Pine Lumber Stack', role: 'storage', pos: [-0.36, 0.56, -0.52], yawRad: 0 },
      { id: 'sawmill_felling_axe', label: 'Chopping Stump and Axe', role: 'interact', pos: [0.96, 0.66, 0.42], yawRad: Math.PI },
    ],
  },
  {
    id: 'res_quarry_derrick_and_ashlar_yard',
    name: '采石场木臂吊机与方石堆场',
    nameEn: 'Quarry Derrick and Ashlar Yard',
    role: 'stone_quarry_derrick',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.WORKBENCH_ANVIL,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 8,
    vs: RES_VS,
    bounds: {
      min: { x: -1.44, y: 0, z: -1.14 },
      max: { x: 1.44, y: 3.24, z: 1.14 },
    },
    materialKeys: ['ashlar', 'brass', 'endgrain', 'foliage', 'forged_metal', 'iron', 'sand', 'soil', 'stone', 'thatch', 'timber'],
    sockets: [
      { id: 'quarry_winch_crank', label: 'Derrick Winch Crank', role: 'interact', pos: [-0.18, 1.26, -0.1], yawRad: Math.PI },
      { id: 'quarry_ashlar_stack', label: 'Cut Limestone Ashlar Yard', role: 'storage', pos: [0.66, 0.72, 0.68], yawRad: Math.PI },
      { id: 'quarry_chisel_bench', label: 'Mason Chisels and Mallet Bench', role: 'craft', pos: [-0.66, 0.48, 0.78], yawRad: Math.PI },
    ],
  },
  {
    id: 'res_charcoal_burner_kiln_mound',
    name: '林间烧炭土窑堆',
    nameEn: 'Charcoal Burner Kiln Mound',
    role: 'charcoal_burner_kiln',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.COOKING_HEARTH,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 10,
    vs: RES_VS,
    bounds: {
      min: { x: -1.35, y: 0, z: -1.305 },
      max: { x: 1.35, y: 1.92, z: 1.305 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage', 'iron', 'soil', 'stone', 'thatch', 'timber'],
    sockets: [
      { id: 'kiln_draft_vents', label: 'Glowing Ember Draft Vent', role: 'cook', pos: [0.18, 0.36, 0.92], yawRad: Math.PI },
      { id: 'kiln_charcoal_sacks', label: 'Burlap Charcoal Sacks', role: 'storage', pos: [0.66, 0.56, 0.76], yawRad: Math.PI },
      { id: 'kiln_cordwood_rick', label: 'Split Oak Cordwood Rick', role: 'interact', pos: [0.58, 0.66, -0.78], yawRad: 0 },
    ],
  },
  {
    id: 'res_riverbank_prospector_sluice_box',
    name: '河岸淘金木槽筛架',
    nameEn: 'Riverbank Prospector Sluice Box',
    role: 'prospector_sluice_station',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.WORKBENCH_ANVIL,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 10,
    vs: RES_VS,
    bounds: {
      min: { x: -1.305, y: 0, z: -0.855 },
      max: { x: 1.305, y: 1.56, z: 0.855 },
    },
    materialKeys: ['ashlar', 'brass', 'endgrain', 'foliage', 'forged_metal', 'iron', 'sand', 'soil', 'stone', 'thatch', 'timber'],
    fluidContainers: SLUICE_FLUID_CONTAINERS,
    sockets: [
      { id: 'sluice_grizzly_hopper', label: 'Grizzly Hopper and Pickaxe', role: 'craft', pos: [-0.66, 1.08, 0.42], yawRad: Math.PI },
      { id: 'sluice_gold_pan', label: 'Brass Gold Pan Station', role: 'interact', pos: [0.54, 0.36, 0.66], yawRad: Math.PI },
      { id: 'sluice_riffle_trough', label: 'Riffle Nuggets Trough', role: 'inspect', pos: [0.06, 0.66, 0.36], yawRad: Math.PI },
    ],
  },
  {
    id: 'res_orchard_cider_press_and_barrels',
    name: '果园螺旋榨汁机与苹果酒桶',
    nameEn: 'Orchard Cider Press and Barrels',
    role: 'orchard_cider_press',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.COUNTER,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 9,
    vs: RES_VS,
    bounds: {
      min: { x: -1.17, y: 0, z: -0.84 },
      max: { x: 1.17, y: 2.28, z: 0.84 },
    },
    materialKeys: ['ashlar', 'brass', 'endgrain', 'foliage', 'forged_metal', 'glaze', 'iron', 'soil', 'stone', 'thatch', 'timber'],
    fluidContainers: CIDER_PRESS_FLUID_CONTAINERS,
    sockets: [
      { id: 'press_capstan_bar', label: 'Cider Press Screw Capstan', role: 'craft', pos: [-0.27, 1.38, 0.42], yawRad: Math.PI },
      { id: 'press_catch_spout', label: 'Stone Catch Trough Spout', role: 'interact', pos: [-0.27, 0.39, 0.6], yawRad: Math.PI },
      { id: 'press_cider_barrels', label: 'Coopered Cider Kegs', role: 'storage', pos: [0.66, 0.6, 0.48], yawRad: Math.PI },
    ],
  },
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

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
  const { id, name, nameEn, role, functionalSlotType, requiresFrontAccessClearance, maxSlopeDeg, vs } = spec;
  const rawBuild = BUILDERS[id];
  const resourceCampLink = RESOURCE_CAMP_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const lore = `${name} (${nameEn}), interactive frontier resource-gathering landmark for ${resourceCampLink.primarySubBiome} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'frontier_resource_and_gathering_camps',
    'resource_gathering_camp',
    'frontier_worksite',
    'rural_craft',
    resourceCampLink.polityId,
    resourceCampLink.primarySubBiome,
    role,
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
    declaredPrimitives: Math.min(96, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(4800, cap.maxVertices),
    maxDrawCalls: Math.min(12, cap.maxDrawCalls),
    declaredDrawCalls: 2,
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
    elevationDeg: 25,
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
    footprintRadiusM: resourceCampLink.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: resourceCampLink.recommendedRadiusM,
    polityId: resourceCampLink.polityId,
    preferredBiomes: resourceCampLink.subBiomes,
    zoneRoles: resourceCampLink.zoneRoles,
    role,
  });

  const interactionSockets = Object.freeze(spec.sockets.map((s) => Object.freeze({
    id: s.id,
    label: s.label,
    role: s.role,
    approachLocal: Object.freeze({
      position: Object.freeze({
        x: s.pos[0],
        y: s.pos[1],
        z: +(s.pos[2] + (s.yawRad === 0 ? -0.35 : 0.35)).toFixed(3),
      }),
      yawRad: s.yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }),
      yawRad: s.yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({
        x: s.pos[0],
        y: s.pos[1],
        z: +(s.pos[2] + (s.yawRad === 0 ? -0.55 : 0.55)).toFixed(3),
      }),
      yawRad: s.yawRad,
    }),
  })));

  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW,
    footprintD,
    heightM,
    voxelSize: vs,
    voxelSizeMeters: vs,
    requiresFrontAccessClearance,
    forbidStaticWater: true,
    resourceCampLink,
    interactionSockets,
    colliders,
    ...(spec.fluidContainers ? { fluidContainers: spec.fluidContainers } : {}),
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
    const inst = new PlaceableInteriorFurnishingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      functionalSlotType,
      footprintW,
      footprintD,
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance,
    });
    inst.polityId = resourceCampLink.polityId;
    inst.zoneRoles = resourceCampLink.zoneRoles;
    return inst;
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
    forbidStaticWater: true,
    polityId: resourceCampLink.polityId,
    biome: resourceCampLink.primarySubBiome,
    resourceCampLink,
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
    ...(spec.fluidContainers ? { fluidContainers: spec.fluidContainers } : {}),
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

export function verifyFrontierResourceAndGatheringCampsPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: RESOURCE_CAMP_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  resourceCampLinks: RESOURCE_CAMP_LINKS,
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

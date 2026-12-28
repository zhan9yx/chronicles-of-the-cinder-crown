/**
 * @file src/content/packs/props_wilds/campsite_and_wayfarer_gear/index.js
 * Lazy zero-Three.js open-world campsite & wayfarer gear pack
 * (`pack_campsite_and_wayfarer_gear`, 5 interactive props, vs = 0.03m).
 *
 * Covers an adventurer iron cookpot tripod, patched canvas expedition tent &
 * bedroll, hunter pelt drying & supply rack, surveyor spyglass & valley map
 * easel, and an ancient rune waystone campfire ring.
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
  CAMPSITE_A_BUILDERS,
  CAMP_VS,
  COOKPOT_FLUID_CONTAINERS,
} from './campsiteA.js';
import { CAMPSITE_B_BUILDERS } from './campsiteB.js';

export const PACK_ID = 'pack_campsite_and_wayfarer_gear';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const CAMPSITE_POLITY_IDS = Object.freeze([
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
  ...CAMPSITE_A_BUILDERS,
  ...CAMPSITE_B_BUILDERS,
});

/**
 * Direct mapping from each wilderness campsite & wayfarer fixture to its
 * canonical polity anchor, verified atlas hub site, camp zone roles, and
 * preferred open-world sub-biomes.
 */
export const CAMPSITE_BIOME_LINKS = Object.freeze({
  cmp_adventurer_iron_cookpot_tripod: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    stationRole: 'camp_cooking_hearth',
    zoneRoles: Object.freeze(['wayfarer_campsite', 'frontier_bivouac', 'roadside_rest_stop']),
    primarySubBiome: 'windward_meadows',
    subBiomes: Object.freeze([
      'windward_meadows',
      'ancient_dense_pinewood',
      'highland_windswept_larch',
      'steppe_grassland',
      'emerald_druid_grove',
    ]),
    recommendedRadiusM: 1.45,
    spacingHintM: 10,
  }),
  cmp_wayfarer_canvas_tent_and_bedroll: Object.freeze({
    polityId: 'kingdom_morningstar',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    stationRole: 'expedition_tent_rest',
    zoneRoles: Object.freeze(['wayfarer_campsite', 'frontier_bivouac', 'surveyor_outpost']),
    primarySubBiome: 'windward_meadows',
    subBiomes: Object.freeze([
      'windward_meadows',
      'windmill_terraced_fields',
      'steppe_grassland',
      'highland_windswept_larch',
      'amber_canyon_badlands',
    ]),
    recommendedRadiusM: 1.9,
    spacingHintM: 12,
  }),
  cmp_hunter_pelt_drying_and_supply_rack: Object.freeze({
    polityId: 'concord_emerald_bough',
    capitalCityId: 'capital_emeraldbough_whitebirch',
    hubSiteId: 'capital_emeraldbough_whitebirch',
    stationRole: 'ranger_supply_rack',
    zoneRoles: Object.freeze(['hunter_camp', 'wayfarer_campsite', 'frontier_bivouac']),
    primarySubBiome: 'ancient_dense_pinewood',
    subBiomes: Object.freeze([
      'ancient_dense_pinewood',
      'emerald_druid_grove',
      'highland_windswept_larch',
      'white_horn_foothills',
    ]),
    recommendedRadiusM: 1.6,
    spacingHintM: 11,
  }),
  cmp_surveyor_spyglass_and_map_easel: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'capital_copperanvil_ironvein',
    stationRole: 'cartographer_field_station',
    zoneRoles: Object.freeze(['surveyor_outpost', 'roadside_rest_stop', 'frontier_bivouac']),
    primarySubBiome: 'highland_windswept_larch',
    subBiomes: Object.freeze([
      'highland_windswept_larch',
      'copper_uplands',
      'windward_meadows',
      'amber_canyon_badlands',
    ]),
    recommendedRadiusM: 1.5,
    spacingHintM: 14,
  }),
  cmp_ancient_waystone_campfire_ring: Object.freeze({
    polityId: 'marches_ironthorn',
    capitalCityId: 'capital_ironthorn_frostgate',
    hubSiteId: 'capital_ironthorn_frostgate',
    stationRole: 'waystone_campfire_ring',
    zoneRoles: Object.freeze(['roadside_rest_stop', 'wayfarer_campsite', 'trail_waypoint']),
    primarySubBiome: 'highland_windswept_larch',
    subBiomes: Object.freeze([
      'highland_windswept_larch',
      'ancient_dense_pinewood',
      'white_horn_foothills',
      'windward_meadows',
      'emerald_druid_grove',
    ]),
    recommendedRadiusM: 1.95,
    spacingHintM: 22,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'cmp_adventurer_iron_cookpot_tripod',
    name: '冒险者三脚铁锅篝火',
    nameEn: 'Adventurer Iron Cookpot Tripod',
    role: 'camp_cooking_hearth',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.COOKING_HEARTH,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 14,
    vs: CAMP_VS,
    bounds: {
      min: { x: -0.945, y: 0, z: -0.99 },
      max: { x: 0.945, y: 2.01, z: 0.99 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage', 'forged_metal', 'glaze', 'iron', 'soil', 'stone', 'thatch', 'timber'],
    fluidContainers: COOKPOT_FLUID_CONTAINERS,
    sockets: [
      { id: 'cookpot_hearth_front', label: 'Camp Cookpot Hearth', role: 'cook', pos: [0, 0.93, 0.92], yawRad: Math.PI },
      { id: 'herb_basket_pick', label: 'Herb and Mushroom Basket', role: 'interact', pos: [0.62, 0.35, 0.56], yawRad: Math.PI },
    ],
  },
  {
    id: 'cmp_wayfarer_canvas_tent_and_bedroll',
    name: '旅人补丁帆布帐篷与睡卷',
    nameEn: 'Wayfarer Canvas Tent and Bedroll',
    role: 'expedition_tent_rest',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.BED_REST,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 10,
    vs: CAMP_VS,
    bounds: {
      min: { x: -1.305, y: 0, z: -1.095 },
      max: { x: 1.305, y: 1.86, z: 1.095 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage', 'fur', 'iron', 'silk', 'soil', 'stone', 'thatch', 'timber'],
    sockets: [
      { id: 'tent_bedroll_rest', label: 'Plaid Wool Bedroll', role: 'sleep', pos: [-0.18, 0.21, 0.72], yawRad: Math.PI },
      { id: 'leather_pack_stash', label: 'Buckled Leather Pack', role: 'interact', pos: [0.34, 0.42, 0.85], yawRad: Math.PI },
      { id: 'camp_lantern_hook', label: 'Hanging Brass Lantern', role: 'light', pos: [0, 1.38, 0.96], yawRad: Math.PI },
    ],
  },
  {
    id: 'cmp_hunter_pelt_drying_and_supply_rack',
    name: '猎人白桦晾皮架与补给桩',
    nameEn: 'Hunter Pelt Drying and Supply Rack',
    role: 'ranger_supply_rack',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DISPLAY_SHELF,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 12,
    vs: CAMP_VS,
    bounds: {
      min: { x: -1.155, y: 0, z: -0.66 },
      max: { x: 1.155, y: 2.1, z: 0.66 },
    },
    materialKeys: ['brass', 'endgrain', 'fabric', 'feather', 'foliage', 'forged_metal', 'fur', 'iron', 'soil', 'stone', 'thatch', 'timber'],
    sockets: [
      { id: 'pelt_rack_front', label: 'Cured Pelt Drying Frame', role: 'inspect', pos: [-0.22, 1.08, 0.55], yawRad: Math.PI },
      { id: 'chopping_stump_hatchet', label: 'Hatchet Chopping Stump', role: 'interact', pos: [0.81, 0.48, 0.35], yawRad: Math.PI },
      { id: 'quiver_arrow_basket', label: 'Wicker Quiver Basket', role: 'interact', pos: [-0.84, 0.55, 0.48], yawRad: Math.PI },
    ],
  },
  {
    id: 'cmp_surveyor_spyglass_and_map_easel',
    name: '勘测者铜镜与山谷舆图画架',
    nameEn: 'Surveyor Spyglass and Map Easel',
    role: 'cartographer_field_station',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.COUNTER,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 10,
    vs: CAMP_VS,
    bounds: {
      min: { x: -1.065, y: 0, z: -0.795 },
      max: { x: 1.065, y: 2.04, z: 0.795 },
    },
    materialKeys: ['brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage', 'fur', 'iron', 'plaster', 'silk', 'soil', 'stone', 'timber'],
    sockets: [
      { id: 'valley_map_inspect', label: 'Valley Parchment Map', role: 'inspect', pos: [-0.27, 1.18, 0.56], yawRad: Math.PI },
      { id: 'brass_spyglass_use', label: 'Tripod Brass Spyglass', role: 'scout', pos: [0.58, 1.32, 0.12], yawRad: 0 },
      { id: 'scroll_case_take', label: 'Leather Scroll Case', role: 'interact', pos: [-0.76, 0.65, 0.32], yawRad: Math.PI },
    ],
  },
  {
    id: 'cmp_ancient_waystone_campfire_ring',
    name: '古碑符文石座篝火环',
    nameEn: 'Ancient Waystone Campfire Ring',
    role: 'waystone_campfire_ring',
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.COOKING_HEARTH,
    requiresFrontAccessClearance: true,
    maxSlopeDeg: 12,
    vs: CAMP_VS,
    bounds: {
      min: { x: -1.29, y: 0, z: -1.185 },
      max: { x: 1.29, y: 1.8, z: 1.185 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage', 'glaze', 'iron', 'soil', 'stone', 'thatch', 'timber'],
    sockets: [
      { id: 'waystone_hearth_front', label: 'Charcoal Ember Hearth', role: 'cook', pos: [0, 0.35, 0.92], yawRad: Math.PI },
      { id: 'granite_bench_rest', label: 'Granite Traveler Seat', role: 'sit', pos: [0.02, 0.36, -0.78], yawRad: 0 },
      { id: 'rune_waystone_activate', label: 'Carved Rune Waystone', role: 'interact', pos: [-0.82, 0.96, -0.52], yawRad: 0.78 },
      { id: 'trail_signpost_read', label: 'Carved Trail Signpost', role: 'inspect', pos: [0.81, 1.26, -0.5], yawRad: -0.6 },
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
  const campsiteBiomeLink = CAMPSITE_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const lore = `${name} (${nameEn}), cozy wilderness campsite and wayfarer gear prop for ${campsiteBiomeLink.primarySubBiome} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'campsite_and_wayfarer_gear',
    'wilderness_campsite',
    'wayfarer',
    'roadside_rest_stop',
    'survival_rpg',
    campsiteBiomeLink.polityId,
    campsiteBiomeLink.primarySubBiome,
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
    footprintRadiusM: campsiteBiomeLink.recommendedRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg,
    clearanceRadiusM: campsiteBiomeLink.recommendedRadiusM,
    polityId: campsiteBiomeLink.polityId,
    preferredBiomes: campsiteBiomeLink.subBiomes,
    zoneRoles: campsiteBiomeLink.zoneRoles,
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
    campsiteBiomeLink,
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
    inst.polityId = campsiteBiomeLink.polityId;
    inst.zoneRoles = campsiteBiomeLink.zoneRoles;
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
    polityId: campsiteBiomeLink.polityId,
    biome: campsiteBiomeLink.primarySubBiome,
    campsiteBiomeLink,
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

export function verifyCampsiteAndWayfarerGearPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: CAMPSITE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  campsiteBiomeLinks: CAMPSITE_BIOME_LINKS,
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

/**
 * @file src/content/packs/props_civic/civic_living_vignettes/index.js
 * Lazy zero-Three.js aggregation pack (`pack_civic_living_vignettes`, 6 living-town civic
 * social vignette props) paired directly with `rust/seed_core/src/npc_social_group.rs`.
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
import { CIVIC_VIGNETTES_A_BUILDERS } from './civicVignettesA.js';
import { CIVIC_VIGNETTES_B_BUILDERS } from './civicVignettesB.js';

export const PACK_ID = 'pack_civic_living_vignettes';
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

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...CIVIC_VIGNETTES_A_BUILDERS,
  ...CIVIC_VIGNETTES_B_BUILDERS,
});

/**
 * Direct mapping from each living-town civic vignette prop to its deterministic
 * collective NPC behavior anchor inside `rust/seed_core/src/npc_social_group.rs`.
 */
export const CIVIC_AI_ANCHOR_LINKS = Object.freeze({
  cvig_town_square_fountain_bench_arc: Object.freeze({
    rustModule: 'rust/seed_core/src/npc_social_group.rs',
    behaviorFn: 'evaluate_social_clusters',
    secondaryBehaviorFns: Object.freeze([]),
    socialAnchorKind: 'town_well',
    alternateAnchorKinds: Object.freeze([]),
    recommendedRadiusM: 2.6,
    recommendedCapacity: 5,
    isCovered: false,
    providesWeatherShelter: false,
    dryFluidShell: true,
    roleSummary: 'Plaza gossip circle focal point with curved limestone seating flanking a dry mosaic lion-spout drinking basin.',
  }),
  cvig_tavern_outdoor_hearth_table_set: Object.freeze({
    rustModule: 'rust/seed_core/src/npc_social_group.rs',
    behaviorFn: 'assign_tavern_hearth_seats',
    secondaryBehaviorFns: Object.freeze([]),
    socialAnchorKind: 'tavern_hearth',
    alternateAnchorKinds: Object.freeze([]),
    recommendedRadiusM: 2.2,
    recommendedCapacity: 6,
    isCovered: false,
    providesWeatherShelter: false,
    dryFluidShell: false,
    roleSummary: 'Evening tavern courtyard seating set anchoring hearth gatherings, ale servings, and warm lantern light.',
  }),
  cvig_bard_wooden_busking_stage: Object.freeze({
    rustModule: 'rust/seed_core/src/npc_social_group.rs',
    behaviorFn: 'evaluate_social_clusters',
    secondaryBehaviorFns: Object.freeze(['assign_tavern_hearth_seats']),
    socialAnchorKind: 'bard_stage',
    alternateAnchorKinds: Object.freeze([]),
    recommendedRadiusM: 2.8,
    recommendedCapacity: 5,
    isCovered: false,
    providesWeatherShelter: false,
    dryFluidShell: false,
    roleSummary: 'Stepped hexagonal oak busker stage attracting daytime listening rings and evening tavern audiences.',
  }),
  cvig_guard_patrol_bell_sentry_box: Object.freeze({
    rustModule: 'rust/seed_core/src/npc_social_group.rs',
    behaviorFn: 'compute_raid_civilian_response',
    secondaryBehaviorFns: Object.freeze([]),
    socialAnchorKind: 'gate_muster',
    alternateAnchorKinds: Object.freeze(['plaza_muster']),
    recommendedRadiusM: 2.4,
    recommendedCapacity: 4,
    isCovered: true,
    providesWeatherShelter: false,
    dryFluidShell: false,
    roleSummary: 'Town watchman alarm-bell sentry box serving as defensive raid-alarm muster anchor for guards and militia.',
  }),
  cvig_market_canvas_rain_shelter_awning: Object.freeze({
    rustModule: 'rust/seed_core/src/npc_social_group.rs',
    behaviorFn: 'compute_shelter_migration',
    secondaryBehaviorFns: Object.freeze([]),
    socialAnchorKind: 'awning',
    alternateAnchorKinds: Object.freeze([]),
    recommendedRadiusM: 2.5,
    recommendedCapacity: 6,
    isCovered: true,
    providesWeatherShelter: true,
    dryFluidShell: false,
    roleSummary: 'Four-post waterproof striped canvas rain shelter providing covered congregation refuge during storms and ashfall.',
  }),
  cvig_caravan_waypost_hitching_rail: Object.freeze({
    rustModule: 'rust/seed_core/src/npc_social_group.rs',
    behaviorFn: 'compute_caravan_convoy_slots',
    secondaryBehaviorFns: Object.freeze([]),
    socialAnchorKind: 'market_stall',
    alternateAnchorKinds: Object.freeze([]),
    corridorRole: 'waypost_stop',
    recommendedRadiusM: 3.2,
    recommendedCapacity: 4,
    isCovered: false,
    providesWeatherShelter: false,
    dryFluidShell: true,
    roleSummary: 'Roadside caravan waypost hitching rail, dry glazed watering trough, hay bale, and kingdom road signpost.',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'cvig_town_square_fountain_bench_arc',
    name: '城镇广场狮首饮水长椅弧',
    nameEn: 'Town Square Fountain Bench Arc',
    category: 'furnishing',
    role: 'social_fountain_bench',
    vs: 0.025,
    forbidStaticWater: true,
    bounds: {
      min: { x: -1.8375, y: 0, z: -1.2375 },
      max: { x: 1.8375, y: 1.575, z: 1.2375 },
    },
    materialKeys: ['ashlar', 'tile', 'timber', 'stone', 'brass', 'foliage', 'soil', 'glaze', 'iron'],
    fluidContainers: Object.freeze([
      Object.freeze({
        id: 'drinking_basin_shell',
        kind: 'open_mosaic_basin',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 147.6,
        rimY: 0.55,
        material: 'glaze',
      }),
    ]),
  },
  {
    id: 'cvig_tavern_outdoor_hearth_table_set',
    name: '酒馆露天炉灯橡木长桌组',
    nameEn: 'Tavern Outdoor Hearth Table Set',
    category: 'furnishing',
    role: 'tavern_hearth_seating',
    vs: 0.025,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1.5375, y: 0, z: -1.1625 },
      max: { x: 1.5375, y: 2.25, z: 1.1625 },
    },
    materialKeys: ['brass', 'iron', 'timber', 'ashlar', 'stone', 'endgrain', 'plaster', 'fabric', 'glass', 'emissive_rune', 'glaze'],
  },
  {
    id: 'cvig_bard_wooden_busking_stage',
    name: '吟游诗人六角木质演艺台',
    nameEn: 'Bard Wooden Busking Stage',
    category: 'furnishing',
    role: 'bard_busking_stage',
    vs: 0.025,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1.7125, y: 0, z: -1.4875 },
      max: { x: 1.7125, y: 2.4, z: 1.4875 },
    },
    materialKeys: ['brass', 'timber', 'silk', 'fabric', 'iron', 'glass', 'emissive_rune', 'stone'],
  },
  {
    id: 'cvig_guard_patrol_bell_sentry_box',
    name: '城镇守卫警钟岗亭',
    nameEn: 'Guard Patrol Bell Sentry Box',
    category: 'furnishing',
    role: 'raid_alarm_sentry_box',
    vs: 0.025,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1, y: 0, z: -0.875 },
      max: { x: 1, y: 3.275, z: 0.875 },
    },
    materialKeys: ['brass', 'glass', 'iron', 'emissive_rune', 'tile', 'timber', 'ashlar', 'stone', 'forged_metal', 'endgrain', 'fabric'],
  },
  {
    id: 'cvig_market_canvas_rain_shelter_awning',
    name: '市集条纹帆布避雨亭棚',
    nameEn: 'Market Canvas Rain Shelter Awning',
    category: 'furnishing',
    role: 'rain_shelter_awning',
    vs: 0.025,
    forbidStaticWater: false,
    bounds: {
      min: { x: -2.2625, y: 0, z: -1.5625 },
      max: { x: 2.2625, y: 3.15, z: 1.5625 },
    },
    materialKeys: ['brass', 'thatch', 'silk', 'fabric', 'timber', 'iron', 'stone', 'ashlar', 'glass', 'emissive_rune', 'endgrain'],
  },
  {
    id: 'cvig_caravan_waypost_hitching_rail',
    name: '商队驿路拴马桩与路标柱',
    nameEn: 'Caravan Waypost Hitching Rail',
    category: 'furnishing',
    role: 'caravan_waypost',
    vs: 0.025,
    forbidStaticWater: true,
    bounds: {
      min: { x: -1.9375, y: 0, z: -0.7875 },
      max: { x: 1.9375, y: 2.6, z: 0.7875 },
    },
    materialKeys: ['thatch', 'stone', 'brass', 'timber', 'endgrain', 'ashlar', 'iron', 'glaze', 'glass', 'emissive_rune', 'plaster', 'soil'],
    fluidContainers: Object.freeze([
      Object.freeze({
        id: 'watering_trough_shell',
        kind: 'open_stone_trough',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 159.6,
        rimY: 0.55,
        material: 'glaze',
      }),
    ]),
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
  const { id, name, nameEn, category, role, vs, forbidStaticWater } = spec;
  const rawBuild = BUILDERS[id];
  const aiLink = CIVIC_AI_ANCHOR_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), living-town civic social vignette paired with npc_social_group::${aiLink.behaviorFn} at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'civic_living_vignettes',
    'living_town',
    role,
    aiLink.socialAnchorKind,
    aiLink.behaviorFn,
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
    maxSlopeDeg: 10,
    clearanceRadiusM: aiLink.recommendedRadiusM,
    role,
    socialAnchorKind: aiLink.socialAnchorKind,
    behaviorFn: aiLink.behaviorFn,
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
    functionalSlotType: 'decor',
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: Boolean(forbidStaticWater),
    aiAnchorLink: aiLink,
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
      functionalSlotType: 'decor',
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
    category,
    domain: PACK_DOMAIN,
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: Boolean(forbidStaticWater),
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
    aiAnchorLink: aiLink,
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
  civicAiAnchorLinks: CIVIC_AI_ANCHOR_LINKS,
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

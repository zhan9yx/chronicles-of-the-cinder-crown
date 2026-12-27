/**
 * @file src/content/packs/props_civic/town_plaza_and_monuments/index.js
 * Lazy zero-Three.js aggregation pack (`pack_town_plaza_and_monuments`,
 * 5 living-town civic plaza focal monuments, stagecoach carriage & festival centerpiece).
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
import { PLAZA_A_BUILDERS } from './plazaA.js';
import { PLAZA_B_BUILDERS } from './plazaB.js';

export const PACK_ID = 'pack_town_plaza_and_monuments';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PLAZA_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'silver_spire_academy',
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
  ...PLAZA_A_BUILDERS,
  ...PLAZA_B_BUILDERS,
});

/**
 * Direct mapping from each civic plaza monument or focal transport piece to its
 * canonical polity/enclave, secondary cultural partner, world-atlas anchor site,
 * district role, and crowd/clearance envelope.
 */
export const PLAZA_MONUMENT_LINKS = Object.freeze({
  plz_morningstar_tiered_sun_fountain: Object.freeze({
    polityId: 'kingdom_morningstar',
    secondaryPolityId: null,
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'alluvial']),
    plazaRole: 'central_sun_fountain',
    dryFluidShell: true,
    recommendedRadiusM: 4.5,
    recommendedCapacity: 12,
    hasEmissive: false,
  }),
  plz_clockwork_astronomical_sundial_pillar: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    secondaryPolityId: 'silver_spire_academy',
    capitalCityId: 'capital_copperanvil_ironvein',
    hubSiteId: 'town_observatory',
    primarySubBiome: 'terracotta_canyon',
    subBiomes: Object.freeze(['terracotta_canyon', 'copper_uplands', 'wildflower_meadow', 'alpine_snowpeak']),
    plazaRole: 'astronomical_sundial_pillar',
    dryFluidShell: false,
    recommendedRadiusM: 3.4,
    recommendedCapacity: 8,
    hasEmissive: true,
    emissiveHex: '#68d4ee',
  }),
  plz_royal_mail_stagecoach_carriage: Object.freeze({
    polityId: 'kingdom_morningstar',
    secondaryPolityId: 'kingdom_greyharbor_south',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'town_caravan_crossing',
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'coastal_bay', 'alluvial']),
    plazaRole: 'royal_mail_stagecoach',
    dryFluidShell: false,
    recommendedRadiusM: 4.2,
    recommendedCapacity: 6,
    hasEmissive: true,
    emissiveHex: '#f0dc86',
  }),
  plz_town_crier_bell_rostrum_and_board: Object.freeze({
    polityId: 'kingdom_morningstar',
    secondaryPolityId: null,
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_morningstar_dawncrest',
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'windward_meadows', 'alluvial']),
    plazaRole: 'town_crier_rostrum',
    dryFluidShell: false,
    recommendedRadiusM: 4.0,
    recommendedCapacity: 10,
    hasEmissive: true,
    emissiveHex: '#f0dc86',
  }),
  plz_festival_maypole_and_garland_booth: Object.freeze({
    polityId: 'kingdom_morningstar',
    secondaryPolityId: 'concord_emerald_bough',
    capitalCityId: 'capital_morningstar_dawncrest',
    hubSiteId: 'capital_emeraldbough_whitebirch',
    primarySubBiome: 'wildflower_meadow',
    subBiomes: Object.freeze(['wildflower_meadow', 'whispering_forest', 'silverwoods', 'eastmere_woods']),
    plazaRole: 'harvest_festival_maypole',
    dryFluidShell: false,
    recommendedRadiusM: 4.8,
    recommendedCapacity: 14,
    hasEmissive: true,
    emissiveHex: '#f0d268',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'plz_morningstar_tiered_sun_fountain',
    name: '晨星三层日冠青瓷喷泉',
    nameEn: 'Morningstar Tiered Sun Fountain',
    role: 'central_sun_fountain',
    vs: 0.04,
    forbidStaticWater: true,
    bounds: {
      min: { x: -1.9, y: 0, z: -1.9 },
      max: { x: 1.9, y: 3.44, z: 1.9 },
    },
    materialKeys: ['ashlar', 'brass', 'foliage', 'glaze', 'iron', 'stone'],
    fluidContainers: Object.freeze([
      Object.freeze({
        id: 'plaza_fountain_main_basin',
        kind: 'open_octagonal_tiered_fountain',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 2150.0,
        rimY: 0.76,
        material: 'glaze',
      }),
      Object.freeze({
        id: 'plaza_fountain_mid_bowl',
        kind: 'open_octagonal_catch_bowl',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 280.0,
        rimY: 1.88,
        material: 'glaze',
      }),
    ]),
  },
  {
    id: 'plz_clockwork_astronomical_sundial_pillar',
    name: '铜砧天文发条星盘日晷柱',
    nameEn: 'Clockwork Astronomical Sundial Pillar',
    role: 'astronomical_sundial_pillar',
    vs: 0.04,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1.18, y: 0, z: -1.18 },
      max: { x: 1.18, y: 3.6, z: 1.18 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glaze', 'iron', 'plaster', 'stone'],
  },
  {
    id: 'plz_royal_mail_stagecoach_carriage',
    name: '王家邮政蓝漆胡桃木驿马车',
    nameEn: 'Royal Mail Stagecoach Carriage',
    role: 'royal_mail_stagecoach',
    vs: 0.04,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1.1, y: 0, z: -2.22 },
      max: { x: 1.1, y: 2.72, z: 2.22 },
    },
    materialKeys: ['brass', 'emissive_rune', 'fabric', 'forged_metal', 'fur', 'glass', 'glaze', 'iron', 'thatch', 'timber'],
  },
  {
    id: 'plz_town_crier_bell_rostrum_and_board',
    name: '城镇宣告官铜钟演说台与告示板',
    nameEn: 'Town Crier Bell Rostrum and Board',
    role: 'town_crier_rostrum',
    vs: 0.04,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1.6, y: 0, z: -1.2 },
      max: { x: 1.6, y: 3.2, z: 1.2 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal', 'iron', 'plaster', 'stone', 'thatch', 'tile', 'timber'],
  },
  {
    id: 'plz_festival_maypole_and_garland_booth',
    name: '丰收庆典彩带五月柱与花灯环亭',
    nameEn: 'Festival Maypole and Garland Booth',
    role: 'harvest_festival_maypole',
    vs: 0.04,
    forbidStaticWater: false,
    bounds: {
      min: { x: -1.78, y: 0, z: -1.78 },
      max: { x: 1.78, y: 4.4, z: 1.78 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage', 'iron', 'silk', 'soil', 'stone', 'thatch', 'timber'],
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
  const { id, name, nameEn, role, vs, forbidStaticWater } = spec;
  const rawBuild = BUILDERS[id];
  const plazaLink = PLAZA_MONUMENT_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), civic plaza centerpiece for ${plazaLink.polityId} sculpted at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'town_plaza_and_monuments',
    'living_town',
    'plaza_centerpiece',
    plazaLink.polityId,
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
    maxSlopeDeg: 8,
    clearanceRadiusM: plazaLink.recommendedRadiusM,
    polityId: plazaLink.polityId,
    preferredBiomes: plazaLink.subBiomes,
    role,
  });
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${role}_primary`,
      label: nameEn,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.6).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.18).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: +(depthM * 0.5 + 0.78).toFixed(3) }),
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
    plazaLink,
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
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: Boolean(forbidStaticWater),
    polityId: plazaLink.polityId,
    plazaLink,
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
  polityIds: PLAZA_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  plazaMonumentLinks: PLAZA_MONUMENT_LINKS,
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

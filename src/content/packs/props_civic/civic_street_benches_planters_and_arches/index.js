/**
 * @file src/content/packs/props_civic/civic_street_benches_planters_and_arches/index.js
 * Lazy zero-Three.js living-city street furniture, plaza benches, planters &
 * illuminated promenade arches pack (`pack_civic_street_benches_planters_and_arches`,
 * domain: 'furnishings', 5 regional cultural street vignettes sculpted at 0.025m craft).
 *
 * Exports `STREET_FURNITURE_LINKS`, `ENTRIES`, `entries`, `pack`, and `default`.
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
import { VOXEL_SIZE } from './streetCraftHelpers.js';
import {
  buildCopperanvilBronzePlanterBrazierBench,
  buildMorningstarMarbleParkBenchAndLamp,
  buildSilverwoodsBlossomTrellisSeat,
} from './streetFurnitureA.js';
import {
  buildGreyharborQuayBollardBenchAndChain,
  buildSunspireMosaicCourtyardPlanterSeat,
} from './streetFurnitureB.js';

export const PACK_ID = 'pack_civic_street_benches_planters_and_arches';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'concord_emerald_bough',
  'commonwealth_copperanvil',
  'sunspire_sultanate',
  'kingdom_greyharbor_south',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  str_morningstar_marble_park_bench_and_lamp: buildMorningstarMarbleParkBenchAndLamp,
  str_silverwoods_blossom_trellis_seat: buildSilverwoodsBlossomTrellisSeat,
  str_copperanvil_bronze_planter_brazier_bench: buildCopperanvilBronzePlanterBrazierBench,
  str_sunspire_mosaic_courtyard_planter_seat: buildSunspireMosaicCourtyardPlanterSeat,
  str_greyharbor_quay_bollard_bench_and_chain: buildGreyharborQuayBollardBenchAndChain,
});

/**
 * Links binding each cultural street bench, planter, or illuminated promenade arch
 * to its polity, urban setting tags, botanical/architectural motif, and emissive hue.
 */
export const STREET_FURNITURE_LINKS = Object.freeze({
  str_morningstar_marble_park_bench_and_lamp: Object.freeze({
    polityId: 'kingdom_morningstar',
    settingRole: 'grand_boulevard_bench',
    venueTags: Object.freeze(['boulevard', 'civic_park', 'promenade']),
    motif: 'cream_limestone_oak_bench_rose_urns_gas_lamp',
    hasEmissive: true,
    emissiveHex: '#f0b844',
  }),
  str_silverwoods_blossom_trellis_seat: Object.freeze({
    polityId: 'concord_emerald_bough',
    settingRole: 'garden_arbor_loveseat',
    venueTags: Object.freeze(['botanical_garden', 'elven_walk', 'courtyard_park']),
    motif: 'birch_living_arbor_climbing_roses_firefly_buds',
    hasEmissive: true,
    emissiveHex: '#5ce09e',
  }),
  str_copperanvil_bronze_planter_brazier_bench: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    settingRole: 'brazier_promenade_planter_bench',
    venueTags: Object.freeze(['stone_boulevard', 'foundry_plaza', 'terrace_avenue']),
    motif: 'riveted_basalt_bronze_bonsai_box_rune_brazier',
    hasEmissive: true,
    emissiveHex: '#f0b844',
  }),
  str_sunspire_mosaic_courtyard_planter_seat: Object.freeze({
    polityId: 'sunspire_sultanate',
    settingRole: 'courtyard_wrap_planter_seat',
    venueTags: Object.freeze(['oasis_plaza', 'bazaar_courtyard', 'palace_terrace']),
    motif: 'zellige_turquoise_bench_citrus_pot_brass_lamps',
    hasEmissive: true,
    emissiveHex: '#f0c250',
  }),
  str_greyharbor_quay_bollard_bench_and_chain: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    settingRole: 'harbor_quay_bench',
    venueTags: Object.freeze(['harbor_quay', 'pier_promenade', 'waterfront']),
    motif: 'mahogany_bench_mooring_bollards_chain_life_ring',
    hasEmissive: true,
    emissiveHex: '#b2e2d4',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'str_morningstar_marble_park_bench_and_lamp',
    name: '晨星大理石公园长椅玫瑰花瓮与瓦斯街灯',
    nameEn: 'Morningstar Marble Park Bench and Lamp',
    functionalSlotType: 'lighting',
    role: 'grand_boulevard_bench',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.3, y: 0, z: -0.475 }),
      max: Object.freeze({ x: 1.3, y: 2.85, z: 0.475 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 7,
      customerSeatCapacity: 2,
      lightRadiusM: 6.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage',
      'glass', 'iron', 'soil', 'stone', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_morningstar_bench_sit',
        label: 'Rest on Cream-Limestone and Oak Bench',
        role: 'sit',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.05, y: 0, z: 0.95 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.05, y: 0.52, z: 0.12 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.05, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_morningstar_lamp_tend',
        label: 'Inspect Wrought-Iron Promenade Gas Lantern',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 0, z: 0.85 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 1.55, z: 0.1 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.1 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'str_silverwoods_blossom_trellis_seat',
    name: '银林白桦繁花藤拱双人长椅',
    nameEn: 'Silverwoods Blossom Trellis Seat',
    functionalSlotType: 'decor',
    role: 'garden_arbor_loveseat',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.15, y: 0, z: -0.425 }),
      max: Object.freeze({ x: 1.15, y: 2.8, z: 0.425 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 8,
      customerSeatCapacity: 2,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain',
      'foliage', 'glass', 'soil', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_silverwoods_trellis_sit',
        label: 'Sit Beneath Climbing Woodland Roses',
        role: 'sit',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 0.08 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_silverwoods_firefly_inspect',
        label: 'Admire Glowing Jade Firefly Buds',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 0.85 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 1.65, z: 0.12 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 0, z: 1.1 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'str_copperanvil_bronze_planter_brazier_bench',
    name: '铜砧玄武岩青铜松栽花箱符文火盆石椅',
    nameEn: 'Copperanvil Bronze Planter Brazier Bench',
    functionalSlotType: 'lighting',
    role: 'brazier_promenade_planter_bench',
    polityId: 'commonwealth_copperanvil',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.3, y: 0, z: -0.425 }),
      max: Object.freeze({ x: 1.3, y: 2.4, z: 0.425 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 7,
      customerSeatCapacity: 2,
      lightRadiusM: 7.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'foliage',
      'forged_metal', 'iron', 'soil', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_copperanvil_bench_sit',
        label: 'Sit on Iron-Strapped Basalt Bench',
        role: 'sit',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0, z: 0.92 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0.54, z: 0.08 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_copperanvil_brazier_warm',
        label: 'Warm Hands by Amber Rune Brazier',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.98, y: 0, z: 0.9 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.98, y: 1.55, z: 0.12 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.08, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'str_sunspire_mosaic_courtyard_planter_seat',
    name: '日尖塔绿松石金纹釉砖橘树庭院环座',
    nameEn: 'Sunspire Mosaic Courtyard Planter Seat',
    functionalSlotType: 'decor',
    role: 'courtyard_wrap_planter_seat',
    polityId: 'sunspire_sultanate',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.15, y: 0, z: -0.65 }),
      max: Object.freeze({ x: 1.15, y: 2.65, z: 0.65 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 9,
      customerSeatCapacity: 4,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'foliage', 'glaze',
      'sand', 'silk', 'soil', 'stone', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_sunspire_mosaic_sit_south',
        label: 'Rest on Zellige Glazed Courtyard Seat',
        role: 'sit',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 0.56 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.3 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_sunspire_citrus_inspect',
        label: 'Inspect Ripening Courtyard Citrus Fruits',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 0, z: 1.0 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 1.45, z: 0.42 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'str_greyharbor_quay_bollard_bench_and_chain',
    name: '灰港桃花心木码头系缆桩铁链长椅与救生圈灯柱',
    nameEn: 'Greyharbor Quay Bollard Bench and Chain',
    functionalSlotType: 'lighting',
    role: 'harbor_quay_bench',
    polityId: 'kingdom_greyharbor_south',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.5, y: 0, z: -0.375 }),
      max: Object.freeze({ x: 1.5, y: 2.6, z: 0.375 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 7,
      customerSeatCapacity: 2,
      lightRadiusM: 6.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'glass', 'iron', 'stone', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_greyharbor_bench_sit',
        label: 'Sit on Weathered Mahogany Harbor Bench',
        role: 'sit',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0, z: 0.9 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0.52, z: 0.08 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_greyharbor_lifering_check',
        label: 'Inspect Quay Life-Ring Buoy and Pier Lantern',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.88 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 1.42, z: 0.14 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 1.12 }), yawRad: Math.PI }),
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
  const furnitureLink = STREET_FURNITURE_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), cultural ${polityId} plaza bench, planter and promenade vignette sculpted at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'civic_street_benches_planters_and_arches',
    'street_furniture',
    'plaza_bench',
    'planter',
    polityId,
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
    role,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    furnitureLink,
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
    furnitureLink,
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
  streetFurnitureLinks: STREET_FURNITURE_LINKS,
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

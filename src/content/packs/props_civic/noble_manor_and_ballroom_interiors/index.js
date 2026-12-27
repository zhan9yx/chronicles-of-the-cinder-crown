/**
 * @file src/content/packs/props_civic/noble_manor_and_ballroom_interiors/index.js
 * Lazy zero-Three.js aristocratic salon, grand ballroom & estate furnishing pack
 * (`pack_noble_manor_and_ballroom_interiors`, domain: 'furnishings',
 * 5 hero furnishings sculpted at 0.025m micro-voxel craft across five polities).
 *
 * Exports `MANOR_FURNISHING_LINKS`, `ENTRIES`, `entries`, and `pack`.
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
import { MANOR_A_BUILDERS, VOXEL_SIZE } from './manorA.js';
import { MANOR_B_BUILDERS } from './manorB.js';

export const PACK_ID = 'pack_noble_manor_and_ballroom_interiors';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'concord_emerald_bough',
  'sunspire_sultanate',
  'kingdom_greyharbor_south',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...MANOR_A_BUILDERS,
  ...MANOR_B_BUILDERS,
});

/**
 * Direct links binding each aristocratic manor & ballroom furnishing to its
 * canonical polity, room setting, ambience tag, and recommended floor clearance.
 */
export const MANOR_FURNISHING_LINKS = Object.freeze({
  mnr_morningstar_gilded_grand_harpsichord: Object.freeze({
    polityId: 'kingdom_morningstar',
    roomRole: 'grand_ballroom_salon',
    ambienceTag: 'walnut_gilt_chamber_music',
    recommendedRadiusM: 3.4,
    hasEmissive: true,
    emissiveHex: '#f0e6a2',
  }),
  mnr_emerald_marble_hearth_mantel: Object.freeze({
    polityId: 'concord_emerald_bough',
    roomRole: 'estate_drawing_room_hearth',
    ambienceTag: 'emerald_marble_crackling_hearth',
    recommendedRadiusM: 3.2,
    hasEmissive: true,
    emissiveHex: '#f0b842',
  }),
  mnr_sunspire_silk_canopy_divan: Object.freeze({
    polityId: 'sunspire_sultanate',
    roomRole: 'embassy_tea_salon',
    ambienceTag: 'saffron_indigo_silk_lounger',
    recommendedRadiusM: 3.4,
    hasEmissive: true,
    emissiveHex: '#f0b842',
  }),
  mnr_greyharbor_brass_celestial_candelabra: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    roomRole: 'ballroom_floor_lighting',
    ambienceTag: 'bronze_armillary_candlelight',
    recommendedRadiusM: 2.2,
    hasEmissive: true,
    emissiveHex: '#f0e6a2',
  }),
  mnr_ironthorn_heraldic_china_vitrine: Object.freeze({
    polityId: 'marches_ironthorn',
    roomRole: 'estate_dining_gallery',
    ambienceTag: 'dark_oak_silver_porcelain',
    recommendedRadiusM: 2.6,
    hasEmissive: true,
    emissiveHex: '#f0dca0',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'mnr_morningstar_gilded_grand_harpsichord',
    name: '晨星镀金胡桃木大键琴',
    nameEn: 'Morningstar Gilded Grand Harpsichord',
    functionalSlotType: 'decor',
    role: 'grand_harpsichord',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.70, y: 0, z: -1.20 }),
      max: Object.freeze({ x: 0.70, y: 2.00, z: 1.20 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 14,
      customerSeatCapacity: 1,
      lightRadiusM: 3.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
      'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_harpsichord_play',
        label: 'Play Double-Manual Grand Harpsichord',
        role: 'perform',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.55 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 1.05 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 1.35 }), yawRad: -Math.PI * 0.5 }),
      }),
      Object.freeze({
        id: 'sock_harpsichord_admire',
        label: 'Admire Painted Morningstar Soundboard Fresco',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0, z: 0.15 }), yawRad: -Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0, z: 0.15 }), yawRad: -Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: 0.15 }), yawRad: -Math.PI * 0.5 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'mnr_emerald_marble_hearth_mantel',
    name: '翡翠大理石庄园壁炉',
    nameEn: 'Emerald Marble Hearth Mantel',
    functionalSlotType: 'cooking_hearth',
    role: 'estate_hearth_mantel',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.10, y: 0, z: -0.55 }),
      max: Object.freeze({ x: 1.10, y: 2.80, z: 0.55 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 15,
      lightRadiusM: 7.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage',
      'forged_metal', 'glaze', 'iron', 'plaster', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_emerald_hearth_warm',
        label: 'Warm Hands Before Emerald Marble Fireplace',
        role: 'warm',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.85 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_emerald_hearth_tend',
        label: 'Tend Fire-Dogs and Ember Logs',
        role: 'craft',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0, z: 1.05 }), yawRad: Math.PI * 0.85 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.82, y: 0.65, z: 0.65 }), yawRad: Math.PI * 0.85 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0, z: 1.25 }), yawRad: Math.PI * 0.85 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'mnr_sunspire_silk_canopy_divan',
    name: '耀塔雪松丝绸华盖卧榻',
    nameEn: 'Sunspire Silk Canopy Divan',
    functionalSlotType: 'bed_rest',
    role: 'silk_canopy_divan',
    polityId: 'sunspire_sultanate',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.35, y: 0, z: -1.00 }),
      max: Object.freeze({ x: 1.35, y: 2.50, z: 1.00 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 16,
      customerSeatCapacity: 2,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'fabric', 'glaze', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_sunspire_divan_rest',
        label: 'Recline Among Brocade Bolsters and Silk Drapes',
        role: 'rest',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.35 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0.65, z: 0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.55 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_sunspire_tea_serve',
        label: 'Pour Mint Tea from Inlaid Brass Tray',
        role: 'social',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.05, y: 0, z: 1.25 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 1.02, y: 0.45, z: 0.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'mnr_greyharbor_brass_celestial_candelabra',
    name: '灰港黄铜浑天七烛立台',
    nameEn: 'Greyharbor Brass Celestial Candelabra',
    functionalSlotType: 'lighting',
    role: 'celestial_candelabra',
    polityId: 'kingdom_greyharbor_south',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.525, y: 0, z: -0.475 }),
      max: Object.freeze({ x: 0.525, y: 2.25, z: 0.475 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      lightRadiusM: 8.0,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'forged_metal', 'glass', 'plaster',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_candelabra_light',
        label: 'Trim and Light Seven Ballroom Candles',
        role: 'toggle_light',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.55, z: 0.42 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_candelabra_admire',
        label: 'Inspect Crystal Armillary Sphere',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0, z: 0.55 }), yawRad: -Math.PI * 0.65 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.55, y: 1.00, z: 0.32 }), yawRad: -Math.PI * 0.65 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.12, y: 0, z: 0.68 }), yawRad: -Math.PI * 0.65 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'mnr_ironthorn_heraldic_china_vitrine',
    name: '铁棘纹章橡木瓷器陈列柜',
    nameEn: 'Ironthorn Heraldic China Vitrine',
    functionalSlotType: 'display_shelf',
    role: 'heraldic_china_vitrine',
    polityId: 'marches_ironthorn',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.90, y: 0, z: -0.45 }),
      max: Object.freeze({ x: 0.90, y: 2.70, z: 0.45 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      displaySlotCapacity: 9,
      storageSlotCapacity: 8,
      lightRadiusM: 3.0,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'fabric', 'forged_metal',
      'glass', 'glaze', 'iron', 'metal', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_vitrine_inspect',
        label: 'Examine Porcelain Chargers and Gilded Urn',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.35, z: 0.52 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_vitrine_drawer',
        label: 'Open Carved Oak Linen Drawers',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 1.02 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0.65, z: 0.52 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 1.25 }), yawRad: Math.PI }),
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
  const manorLink = MANOR_FURNISHING_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), aristocratic ${polityId} manor and grand ballroom furnishing authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'noble_manor_and_ballroom_interiors',
    'aristocratic_interior',
    'ballroom',
    polityId,
    role,
    manorLink.roomRole,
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
    clearanceRadiusM: manorLink.recommendedRadiusM,
    polityId,
    role,
    roomRole: manorLink.roomRole,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    manorLink,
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
      requiresFrontAccessClearance: functionalSlotType === 'display_shelf' || functionalSlotType === 'cooking_hearth',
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
    manorLink,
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
  manorFurnishingLinks: MANOR_FURNISHING_LINKS,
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

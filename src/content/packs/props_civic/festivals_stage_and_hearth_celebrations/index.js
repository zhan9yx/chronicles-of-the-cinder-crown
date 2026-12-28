/**
 * @file src/content/packs/props_civic/festivals_stage_and_hearth_celebrations/index.js
 * Lazy zero-Three.js living-town festival, bard-stage, and hearth celebration props
 * pack (`pack_festivals_stage_and_hearth_celebrations`, domain: 'furnishings',
 * 5 joyful centerpieces sculpted at 0.03m micro-voxel craft to pair with
 * `npc_social_group.rs` bard and festival AI).
 *
 * Exports `FESTIVAL_PROP_LINKS`, `ENTRIES`, and `pack`.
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
import { FESTIVALS_A_BUILDERS, VOXEL_SIZE } from './festivalsA.js';
import { FESTIVALS_B_BUILDERS } from './festivalsB.js';

export const PACK_ID = 'pack_festivals_stage_and_hearth_celebrations';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'marches_ironthorn',
  'concord_emerald_bough',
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
  ...FESTIVALS_A_BUILDERS,
  ...FESTIVALS_B_BUILDERS,
});

/**
 * Direct links binding each festival centerpiece to its canonical polity,
 * social-group celebration role, seasonal occasion, light/crowd envelope,
 * and recommended plaza placement clearance.
 */
export const FESTIVAL_PROP_LINKS = Object.freeze({
  fst_bard_timber_performance_stage: Object.freeze({
    polityId: 'kingdom_morningstar',
    festivalRole: 'bard_performance_stage',
    seasonTag: 'all_seasons',
    socialGroupActivity: 'bard_ballad_performance',
    recommendedRadiusM: 4.8,
    recommendedCapacity: 14,
    hasEmissive: true,
    emissiveHex: '#f0dc86',
  }),
  fst_midwinter_evergreen_lantern_tree: Object.freeze({
    polityId: 'marches_ironthorn',
    festivalRole: 'midwinter_lantern_tree',
    seasonTag: 'midwinter',
    socialGroupActivity: 'hearth_gift_exchange',
    recommendedRadiusM: 4.2,
    recommendedCapacity: 12,
    hasEmissive: true,
    emissiveHex: '#f0c252',
  }),
  fst_harvest_cider_keg_tasting_bar: Object.freeze({
    polityId: 'kingdom_morningstar',
    festivalRole: 'harvest_cider_bar',
    seasonTag: 'autumn_harvest',
    socialGroupActivity: 'cider_toast_gathering',
    recommendedRadiusM: 3.8,
    recommendedCapacity: 10,
    hasEmissive: true,
    emissiveHex: '#f0a636',
  }),
  fst_astral_lantern_release_archway: Object.freeze({
    polityId: 'concord_emerald_bough',
    festivalRole: 'lantern_release_archway',
    seasonTag: 'lantern_vigil',
    socialGroupActivity: 'sky_lantern_release',
    recommendedRadiusM: 4.0,
    recommendedCapacity: 12,
    hasEmissive: true,
    emissiveHex: '#f08c84',
  }),
  fst_street_puppeteer_theater_booth: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    festivalRole: 'street_puppeteer_theater',
    seasonTag: 'market_fair',
    socialGroupActivity: 'puppet_story_show',
    recommendedRadiusM: 3.6,
    recommendedCapacity: 10,
    hasEmissive: true,
    emissiveHex: '#f0dc86',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'fst_bard_timber_performance_stage',
    name: '吟游诗人橡木演艺舞台',
    nameEn: 'Bard Timber Performance Stage',
    functionalSlotType: 'decor',
    role: 'bard_performance_stage',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.68, y: 0, z: -1.08 }),
      max: Object.freeze({ x: 1.68, y: 2.64, z: 1.08 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'forged_metal', 'iron', 'plaster', 'silk', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_bard_stage_perform',
        label: 'Play Lute and Sing Upon Raised Oak Stage',
        role: 'perform',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0, z: 0 }), yawRad: Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.54, z: 0.36 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 2.05, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
      }),
      Object.freeze({
        id: 'sock_bard_stage_audience_left',
        label: 'Cheer and Clap Before Left Footlights',
        role: 'cheer',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.78, y: 0, z: 1.75 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.78, y: 0, z: 1.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 0, z: 2.05 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_bard_stage_audience_right',
        label: 'Cheer and Clap Before Right Footlights',
        role: 'cheer',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 1.75 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 1.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0, z: 2.05 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'fst_midwinter_evergreen_lantern_tree',
    name: '仲冬常青挂灯祈愿雪松',
    nameEn: 'Midwinter Evergreen Lantern Tree',
    functionalSlotType: 'lighting',
    role: 'midwinter_lantern_tree',
    polityId: 'marches_ironthorn',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.26, y: 0, z: -1.26 }),
      max: Object.freeze({ x: 1.26, y: 3.48, z: 1.26 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 14,
      lightRadiusM: 7.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage',
      'forged_metal', 'glaze', 'iron', 'snow', 'soil', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_midwinter_admire_front',
        label: 'Warm Hands and Admire Lantern Garlands',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.85 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.48 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_midwinter_place_gift',
        label: 'Place Ribbon-Tied Gift Beneath Evergreen',
        role: 'social',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0, z: 1.15 }), yawRad: -Math.PI * 0.72 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 1.28, y: 0, z: 0.92 }), yawRad: -Math.PI * 0.72 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 0, z: 1.35 }), yawRad: -Math.PI * 0.72 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'fst_harvest_cider_keg_tasting_bar',
    name: '秋收南瓜苹果酒桶品饮吧台',
    nameEn: 'Harvest Cider Keg Tasting Bar',
    functionalSlotType: 'counter',
    role: 'harvest_cider_bar',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.38, y: 0, z: -0.78 }),
      max: Object.freeze({ x: 1.38, y: 2.28, z: 0.78 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      displaySlotCapacity: 4,
      lightRadiusM: 5.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
      'forged_metal', 'glaze', 'iron', 'thatch', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_cider_bar_tend',
        label: 'Draw Spiced Cider from Brass Keg Spigot',
        role: 'trade',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.66, y: 0, z: -1.22 }), yawRad: 0 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.66, y: 1.12, z: -0.62 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.66, y: 0, z: -1.45 }), yawRad: 0 }),
      }),
      Object.freeze({
        id: 'sock_cider_bar_patron_left',
        label: 'Raise Pewter Mug Beside Center Jack-o-Lantern',
        role: 'social',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0, z: 1.32 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.96, z: 0.76 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0, z: 1.55 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_cider_bar_patron_right',
        label: 'Taste Autumn Harvest Cider at East Counter',
        role: 'social',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 1.32 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0.96, z: 0.76 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 1.55 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'fst_astral_lantern_release_archway',
    name: '星灯祈福红漆铜铃庆典拱门',
    nameEn: 'Astral Lantern Release Archway',
    functionalSlotType: 'lighting',
    role: 'lantern_release_archway',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.5, y: 0, z: -0.72 }),
      max: Object.freeze({ x: 1.5, y: 3.24, z: 0.72 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 13,
      lightRadiusM: 7.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage',
      'forged_metal', 'glaze', 'iron', 'soil', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_archway_pass_through',
        label: 'Walk Beneath Tiered Sky-Lanterns and Gong Chime',
        role: 'social',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.35 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.35 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_archway_lantern_wish',
        label: 'Hang Wish Ribbon by Pillar Blossom Bowl',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.92, y: 0, z: 1.18 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.92, y: 0.65, z: 0.76 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.92, y: 0, z: 1.45 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'fst_street_puppeteer_theater_booth',
    name: '街头蓝金条纹篷木偶戏亭',
    nameEn: 'Street Puppeteer Theater Booth',
    functionalSlotType: 'decor',
    role: 'street_puppeteer_theater',
    polityId: 'kingdom_greyharbor_south',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.2, y: 0, z: -0.72 }),
      max: Object.freeze({ x: 1.2, y: 2.76, z: 0.72 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'foliage', 'forged_metal', 'iron', 'plaster', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_puppet_operate_rear',
        label: 'Operate Hand Puppets from Behind Curtain',
        role: 'perform',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.25 }), yawRad: 0 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.15, z: -0.68 }), yawRad: 0 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.45 }), yawRad: 0 }),
      }),
      Object.freeze({
        id: 'sock_puppet_watch_front',
        label: 'Watch Miniature Castle Puppet Show',
        role: 'cheer',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.48 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.72 }), yawRad: Math.PI }),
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
  const festivalLink = FESTIVAL_PROP_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), joyful ${polityId} festival celebration prop authored at ${vs} m micro-voxel craft for living town gatherings.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'festivals_stage_and_hearth_celebrations',
    'living_town',
    'festival_celebration',
    polityId,
    role,
    festivalLink.seasonTag,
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
    maxSlopeDeg: 6,
    clearanceRadiusM: festivalLink.recommendedRadiusM,
    polityId,
    role,
    seasonTag: festivalLink.seasonTag,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    festivalLink,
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
      requiresFrontAccessClearance: functionalSlotType === 'counter',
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
    festivalLink,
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
  festivalPropLinks: FESTIVAL_PROP_LINKS,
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

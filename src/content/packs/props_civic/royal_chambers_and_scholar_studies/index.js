/**
 * @file src/content/packs/props_civic/royal_chambers_and_scholar_studies/index.js
 * Lazy zero-Three.js noble royal bedchamber & scholar study interior furnishing pack
 * (`pack_royal_chambers_and_scholar_studies`, domain: 'furnishings',
 * 5 manor & castle chamber furnishings sculpted at 0.025m micro-voxel craft).
 *
 * Exports `ROYAL_FURNISHING_LINKS`, `ENTRIES`, `entries`, and `pack`.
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
import { VOXEL_SIZE } from './craftCommon.js';
import {
  buildEmeraldCarvedVanityAndMirror,
  buildMorningstarSovereignFourposterBed,
  buildSilverSpireGrandBookcaseAlcove,
} from './royalA.js';
import {
  buildIronthornTacticianReliefWarTable,
  buildNobleHoundHearthVelvetPetBed,
} from './royalB.js';

export const PACK_ID = 'pack_royal_chambers_and_scholar_studies';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'silver_spire_academy',
  'concord_emerald_bough',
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
  roy_morningstar_sovereign_fourposter_bed: buildMorningstarSovereignFourposterBed,
  roy_silver_spire_grand_bookcase_alcove: buildSilverSpireGrandBookcaseAlcove,
  roy_emerald_carved_vanity_and_mirror: buildEmeraldCarvedVanityAndMirror,
  roy_ironthorn_tactician_relief_war_table: buildIronthornTacticianReliefWarTable,
  roy_noble_hound_hearth_velvet_pet_bed: buildNobleHoundHearthVelvetPetBed,
});

/**
 * Direct links binding each noble chamber, scholar library, and war-room
 * furnishing to its canonical polity, room role, discipline, and clearance.
 */
export const ROYAL_FURNISHING_LINKS = Object.freeze({
  roy_morningstar_sovereign_fourposter_bed: Object.freeze({
    polityId: 'kingdom_morningstar',
    roomRole: 'sovereign_bedchamber',
    chamberRole: 'royal_rest',
    ambienceTag: 'walnut_fourposter_crimson_velvet_canopy',
    recommendedRadiusM: 3.4,
    hasEmissive: true,
    emissiveHex: '#f0b848',
  }),
  roy_silver_spire_grand_bookcase_alcove: Object.freeze({
    polityId: 'silver_spire_academy',
    roomRole: 'scholar_study_library',
    chamberRole: 'grimoire_archive',
    ambienceTag: 'mahogany_arch_orrery_rolling_ladder',
    recommendedRadiusM: 3.2,
    hasEmissive: true,
    emissiveHex: '#68d0ec',
  }),
  roy_emerald_carved_vanity_and_mirror: Object.freeze({
    polityId: 'concord_emerald_bough',
    roomRole: 'noble_dressing_suite',
    chamberRole: 'grooming_and_adornment',
    ambienceTag: 'pale_elm_leaf_mirror_emerald_stool',
    recommendedRadiusM: 2.8,
    hasEmissive: true,
    emissiveHex: '#f0b848',
  }),
  roy_ironthorn_tactician_relief_war_table: Object.freeze({
    polityId: 'marches_ironthorn',
    roomRole: 'war_council_chamber',
    chamberRole: 'strategic_planning',
    ambienceTag: 'iron_oak_3d_relief_topographic_map',
    recommendedRadiusM: 3.5,
    hasEmissive: true,
    emissiveHex: '#f0b848',
  }),
  roy_noble_hound_hearth_velvet_pet_bed: Object.freeze({
    polityId: 'kingdom_morningstar',
    roomRole: 'hearthside_companion_nook',
    chamberRole: 'companion_rest',
    ambienceTag: 'miniature_canopy_fleece_dry_stoneware',
    recommendedRadiusM: 2.2,
    hasEmissive: false,
    emissiveHex: null,
  }),
});

const PET_BOWL_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'hound_drink_bowl',
    kind: 'open_stoneware_pet_bowl',
    closedShell: true,
    dry: true,
    dryShell: true,
    forbidStaticWater: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 1.4,
    rimY: 0.275,
    material: 'glaze',
  }),
  Object.freeze({
    id: 'hound_food_bowl',
    kind: 'open_stoneware_pet_bowl',
    closedShell: true,
    dry: true,
    dryShell: true,
    forbidStaticWater: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 1.4,
    rimY: 0.275,
    material: 'glaze',
  }),
]);

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'roy_morningstar_sovereign_fourposter_bed',
    name: '晨星胡桃木鎏金王冠四柱床',
    nameEn: 'Morningstar Sovereign Four-Poster Bed',
    functionalSlotType: 'bed_rest',
    role: 'sovereign_fourposter_bed',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.025, y: 0, z: -1.15 }),
      max: Object.freeze({ x: 1.025, y: 2.65, z: 1.15 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 18,
      displaySlotCapacity: 1,
      storageSlotCapacity: 2,
      lightRadiusM: 4.5,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'fabric', 'feather', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_sovereign_bed_rest',
        label: 'Rest Beneath the Crimson Canopy',
        role: 'rest',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.20, y: 0, z: 1.48 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.20, y: 0.72, z: 0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.20, y: 0, z: 1.72 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_sovereign_bed_candle',
        label: 'Trim Bedside Beeswax Taper Candle',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.90, y: 0, z: -0.20 }), yawRad: Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0.78, z: -0.78 }), yawRad: Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.28, y: 0, z: -0.20 }), yawRad: Math.PI * 0.5 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'roy_silver_spire_grand_bookcase_alcove',
    name: '银尖塔红木穹拱星仪书柜',
    nameEn: 'Silver Spire Grand Bookcase Alcove',
    functionalSlotType: 'display_shelf',
    role: 'grand_library_bookcase',
    polityId: 'silver_spire_academy',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.05, y: 0, z: -0.45 }),
      max: Object.freeze({ x: 1.05, y: 2.65, z: 0.45 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      displaySlotCapacity: 12,
      storageSlotCapacity: 10,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_bookcase_orrery',
        label: 'Study Brass Orrery in Central Alcove',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.15, z: 0.20 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.32 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_bookcase_ladder',
        label: 'Climb Rolling Brass-Rail Library Ladder',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0, z: 1.10 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 1.45, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0, z: 1.35 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'roy_emerald_carved_vanity_and_mirror',
    name: '翠枝榆木叶雕梳妆台与银镜',
    nameEn: 'Emerald Carved Vanity and Mirror',
    functionalSlotType: 'decor',
    role: 'carved_dressing_vanity',
    polityId: 'concord_emerald_bough',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.75, y: 0, z: -0.575 }),
      max: Object.freeze({ x: 0.75, y: 2.10, z: 0.575 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 11,
      displaySlotCapacity: 4,
      storageSlotCapacity: 4,
      customerSeatCapacity: 1,
      lightRadiusM: 4.0,
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'fabric', 'glass', 'glaze', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_vanity_mirror',
        label: 'Gaze Into Beveled Silver-Glass Mirror',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: -0.25 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.30 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_vanity_jewelry',
        label: 'Open Emerald-Lined Jewelry Box',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.95 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0.88, z: -0.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 1.25 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'roy_ironthorn_tactician_relief_war_table',
    name: '铁棘堡铁箍橡木地形沙盘战台',
    nameEn: 'Ironthorn Tactician Relief War Table',
    functionalSlotType: 'dining_table',
    role: 'tactician_war_table',
    polityId: 'marches_ironthorn',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.10, y: 0, z: -0.70 }),
      max: Object.freeze({ x: 1.10, y: 1.35, z: 0.70 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 13,
      displaySlotCapacity: 6,
      customerSeatCapacity: 6,
      lightRadiusM: 6.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'foliage', 'iron', 'plaster', 'sand', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_war_table_campaign',
        label: 'Review Campaign Pennants on Relief Map',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.98, z: 0.30 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.42 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_war_table_scrolls',
        label: 'Draw Rolled Dispatch from Apron Cubby',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.40, y: 0, z: 1.12 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.40, y: 0.74, z: 0.65 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.40, y: 0, z: 1.38 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'roy_noble_hound_hearth_velvet_pet_bed',
    name: '王室猎犬炉畔丝绒华盖宠榻',
    nameEn: 'Noble Hound Hearth Velvet Pet Bed',
    functionalSlotType: 'pet_bed',
    role: 'canopy_hound_pet_bed',
    polityId: 'kingdom_morningstar',
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.60, y: 0, z: -0.45 }),
      max: Object.freeze({ x: 0.60, y: 1.10, z: 0.45 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 10,
      displaySlotCapacity: 2,
      storageSlotCapacity: 0,
      lightRadiusM: 0,
    }),
    materialKeys: Object.freeze([
      'brass', 'fabric', 'fur', 'glaze', 'iron', 'silk', 'timber',
    ]),
    fluidContainers: PET_BOWL_CONTAINERS,
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_pet_bed_rest',
        label: 'Settle Companion Hound on Fleece Cushion',
        role: 'rest',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 0.90 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0.30, z: 0.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 1.14 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_pet_bed_bowls',
        label: 'Tend Dry Glazed Stoneware Feeding Bowls',
        role: 'storage',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.88 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.28, z: 0.12 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 1.12 }), yawRad: Math.PI }),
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
    fluidContainers,
    interactionSockets,
  } = spec;
  const rawBuild = BUILDERS[id];
  const royalLink = ROYAL_FURNISHING_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), noble ${polityId} bedchamber and scholar study furnishing authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'royal_chambers_and_scholar_studies',
    'royal_furnishing',
    'scholar_study',
    royalLink.chamberRole,
    polityId,
    role,
    royalLink.roomRole,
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
    clearanceRadiusM: royalLink.recommendedRadiusM,
    polityId,
    role,
    roomRole: royalLink.roomRole,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    royalLink,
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
      requiresFrontAccessClearance: true,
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
    royalLink,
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
  royalFurnishingLinks: ROYAL_FURNISHING_LINKS,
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

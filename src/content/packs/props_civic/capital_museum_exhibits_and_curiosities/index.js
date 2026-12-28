/**
 * @file src/content/packs/props_civic/capital_museum_exhibits_and_curiosities/index.js
 * Lazy zero-Three.js capital museum exhibits, fossil skeleton mount & curiosity
 * vitrines pack (`pack_capital_museum_exhibits_and_curiosities`,
 * domain: 'furnishings', 5 museum centerpieces sculpted at 0.025m craft).
 *
 * Exports `MUSEUM_EXHIBIT_LINKS`, `ENTRIES`, `entries`, `pack`, and `default`.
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
import { VOXEL_SIZE } from './museumCraftHelpers.js';
import {
  buildCopperanvilClockworkOrreryCabinet,
  buildMorningstarFossilWyvernSkeletonMount,
  buildSunspireGildedSarcophagusVitrine,
} from './museumExhibitsA.js';
import {
  buildGreyharborGalleonModelAndGlobeCase,
  buildSilverwoodsCrystalBotanicalTerrarium,
} from './museumExhibitsB.js';

export const PACK_ID = 'pack_capital_museum_exhibits_and_curiosities';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'sunspire_sultanate',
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
  mus_morningstar_fossil_wyvern_skeleton_mount: buildMorningstarFossilWyvernSkeletonMount,
  mus_copperanvil_clockwork_orrery_cabinet: buildCopperanvilClockworkOrreryCabinet,
  mus_sunspire_gilded_sarcophagus_vitrine: buildSunspireGildedSarcophagusVitrine,
  mus_greyharbor_galleon_model_and_globe_case: buildGreyharborGalleonModelAndGlobeCase,
  mus_silverwoods_crystal_botanical_terrarium: buildSilverwoodsCrystalBotanicalTerrarium,
});

/**
 * Links binding each museum centerpiece exhibit to its canonical subBiome,
 * polity, atlas belt, discovery rarityTier, furnishing slot, and exhibitTheme.
 */
export const MUSEUM_EXHIBIT_LINKS = Object.freeze({
  mus_morningstar_fossil_wyvern_skeleton_mount: Object.freeze({
    subBiome: 'wildflower_meadow',
    polity: 'kingdom_morningstar',
    belt: 'windward_meadows',
    rarityTier: 4,
    slot: 'decor',
    exhibitTheme: 'paleontology_wyvern_skeleton',
    hasEmissive: true,
    emissiveHex: '#f0b844',
  }),
  mus_copperanvil_clockwork_orrery_cabinet: Object.freeze({
    subBiome: 'terracotta_canyon',
    polity: 'commonwealth_copperanvil',
    belt: 'copper_uplands',
    rarityTier: 3,
    slot: 'lighting',
    exhibitTheme: 'clockwork_celestial_orrery',
    hasEmissive: true,
    emissiveHex: '#f0ba3c',
  }),
  mus_sunspire_gilded_sarcophagus_vitrine: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'red_mesa',
    rarityTier: 4,
    slot: 'display_shelf',
    exhibitTheme: 'royal_funerary_vitrine',
    hasEmissive: true,
    emissiveHex: '#f0b844',
  }),
  mus_greyharbor_galleon_model_and_globe_case: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'mist_marsh',
    rarityTier: 3,
    slot: 'display_shelf',
    exhibitTheme: 'maritime_admiralty_galleon_globe',
    hasEmissive: true,
    emissiveHex: '#58da9a',
  }),
  mus_silverwoods_crystal_botanical_terrarium: Object.freeze({
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    belt: 'silverwoods',
    rarityTier: 3,
    slot: 'decor',
    exhibitTheme: 'elven_crystal_botanical_terrarium',
    hasEmissive: true,
    emissiveHex: '#4ee0a6',
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'mus_morningstar_fossil_wyvern_skeleton_mount',
    name: '晨星远古飞龙化石骨架陈列台',
    nameEn: 'Morningstar Fossil Wyvern Skeleton Mount',
    functionalSlotType: 'decor',
    role: 'paleontology_wyvern_skeleton',
    polityId: 'kingdom_morningstar',
    rarityTier: 4,
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.6, y: 0, z: -1.025 }),
      max: Object.freeze({ x: 1.6, y: 2.7, z: 1.025 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 14,
      displaySlotCapacity: 2,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'glass', 'iron', 'silk', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_wyvern_plaque_read',
        label: 'Read Engraved Ancient Wyvern Plaque',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.45 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.72, z: 0.92 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.65 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_wyvern_wing_examine',
        label: 'Examine Articulated Wyvern Wing Armatures',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0, z: 1.2 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 1.05, y: 1.65, z: 0.2 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: 1.4 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'mus_copperanvil_clockwork_orrery_cabinet',
    name: '铜砧玄武岩齿轮天体浑仪柜',
    nameEn: 'Copperanvil Clockwork Orrery Cabinet',
    functionalSlotType: 'lighting',
    role: 'clockwork_celestial_orrery',
    polityId: 'commonwealth_copperanvil',
    rarityTier: 3,
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.925, y: 0, z: -0.925 }),
      max: Object.freeze({ x: 0.925, y: 2.8, z: 0.925 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      displaySlotCapacity: 1,
      lightRadiusM: 7.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glass',
      'glaze', 'iron', 'stone', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_orrery_crank_turn',
        label: 'Turn Brass Celestial Drive Crank',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 1.35, y: 0, z: 0.2 }), yawRad: -Math.PI * 0.5 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0.72, z: 0.2 }), yawRad: -Math.PI * 0.5 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 1.55, y: 0, z: 0.2 }), yawRad: -Math.PI * 0.5 }),
      }),
      Object.freeze({
        id: 'sock_orrery_dial_read',
        label: 'Study Planetary Meridian Dial Plaques',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.38 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: 0.72 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.58 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'mus_sunspire_gilded_sarcophagus_vitrine',
    name: '日尖塔鎏金王冠面具与琉璃圣瓮展柜',
    nameEn: 'Sunspire Gilded Sarcophagus Vitrine',
    functionalSlotType: 'display_shelf',
    role: 'royal_funerary_vitrine',
    polityId: 'sunspire_sultanate',
    rarityTier: 4,
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0, z: -0.7 }),
      max: Object.freeze({ x: 1.1, y: 2.6, z: 0.7 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 15,
      displaySlotCapacity: 3,
      lightRadiusM: 6.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'glass', 'glaze', 'iron', 'silk', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_vitrine_mask_inspect',
        label: 'Inspect Lapis-and-Gold Royal Crown Mask',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.18 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.48, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.38 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_vitrine_urn_inspect',
        label: 'Inspect Glazed Ceramic Relic Urns',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.15 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 1.25, z: 0.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.75, y: 0, z: 1.35 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'mus_greyharbor_galleon_model_and_globe_case',
    name: '灰港三桅帆船模型与航海地球仪展案',
    nameEn: 'Greyharbor Galleon Model and Globe Case',
    functionalSlotType: 'display_shelf',
    role: 'maritime_admiralty_galleon_globe',
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 3,
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.3, y: 0, z: -0.65 }),
      max: Object.freeze({ x: 1.3, y: 2.5, z: 0.65 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 12,
      displaySlotCapacity: 4,
      lightRadiusM: 5.5,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
      'glass', 'glaze', 'iron', 'silk', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_galleon_model_inspect',
        label: 'Inspect Three-Masted Admiralty Galleon Model',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.12 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 1.35, z: 0.12 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 1.35 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_globe_spin',
        label: 'Examine Painted Cartographer Globe and Chart',
        role: 'interact',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0, z: 1.1 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 1.32, z: 0.15 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 1.32 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'mus_silverwoods_crystal_botanical_terrarium',
    name: '银林晶簇银盆栽穹顶生态展龛',
    nameEn: 'Silverwoods Crystal Botanical Terrarium',
    functionalSlotType: 'decor',
    role: 'elven_crystal_botanical_terrarium',
    polityId: 'concord_emerald_bough',
    rarityTier: 3,
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.925, y: 0, z: -0.925 }),
      max: Object.freeze({ x: 0.925, y: 2.8, z: 0.925 }),
    }),
    contributionSpec: Object.freeze({
      comfortScoreDelta: 13,
      displaySlotCapacity: 2,
      lightRadiusM: 6.0,
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage',
      'glass', 'glaze', 'soil', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_terrarium_bonsai_inspect',
        label: 'Admire Flowering Silver-Bonsai Conservatory',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0, z: 1.38 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 1.65, z: 0.35 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0, z: 1.58 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_terrarium_crystal_inspect',
        label: 'Examine Amethyst and Emerald Crystal Cluster',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 0, z: 1.3 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 1.38, z: 0.42 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0, z: 1.5 }), yawRad: Math.PI }),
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
    rarityTier,
    vs,
    bounds,
    contributionSpec,
    materialKeys,
    interactionSockets,
  } = spec;
  const rawBuild = BUILDERS[id];
  const exhibitLink = MUSEUM_EXHIBIT_LINKS[id];
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), rare ${polityId} museum centerpiece exhibit sculpted at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'capital_museum_exhibits_and_curiosities',
    'museum_exhibit',
    'gallery_centerpiece',
    'curiosity_vitrine',
    polityId,
    exhibitLink.subBiome,
    exhibitLink.belt,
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
    subBiome: exhibitLink.subBiome,
    belt: exhibitLink.belt,
    role,
  });
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    familyId: 'capital_museum_exhibits_and_curiosities',
    variantId: id,
    rarityTier,
    provenanceEligible: true,
    rewardCategory: 'life_masterwork',
    biomeTags: Object.freeze([exhibitLink.subBiome, exhibitLink.belt]),
    cultureTags: Object.freeze([polityId, role]),
    interactionPurpose: functionalSlotType,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    polityId,
    exhibitLink,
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
    exhibitLink,
    discoveryMeta,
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
  museumExhibitLinks: MUSEUM_EXHIBIT_LINKS,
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

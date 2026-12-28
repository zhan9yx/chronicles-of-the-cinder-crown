/**
 * @file src/content/packs/props_wilds/regional_hunting_blinds_and_ranger_caches/index.js
 * Lazy zero-Three.js open-world hunting blinds & wilderness ranger caches pack
 * (`pack_regional_hunting_blinds_and_ranger_caches`, 5 off-road exploration micro-POIs).
 *
 * Folder group: `props_wilds`. Canonical `ASSET_PACK_DOMAINS` contract domain:
 * `'furnishings'` (matching sibling packs under `src/content/packs/props_wilds/`
 * so `validateAssetPackDescriptor` passes strictly without weakening shared validators).
 * Declared budget caps stay strictly within both `ASSET_BUDGETS.prop` and
 * `ASSET_BUDGETS.furnishing`, and runtime drawCalls stay `<= 8` across LOD0 & LOD1.
 *
 * Covers:
 *   1. rng_silverwoods_canopy_ranger_blind    (whispering_forest, concord_emerald_bough, rarityTier 2)
 *   2. rng_ironthorn_snowdrift_trapper_cache  (alpine_frost_ridge, marches_ironthorn, rarityTier 2)
 *   3. rng_amber_canyon_prospector_assay_camp (amber_canyon_badlands, sunspire_sultanate, rarityTier 2)
 *   4. rng_mistfen_reed_skiff_landing_stash   (mistfen_willow_mire, rivervale_confederacy, rarityTier 2)
 *   5. rng_cinder_obsidian_scout_signal_cache (volcanic_ashfall, cinder_abyss, rarityTier 3)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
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
import { CACHES_A_BUILDERS, RANGER_VS } from './cachesA.js';
import { CACHES_B_BUILDERS } from './cachesB.js';

export const PACK_ID = 'pack_regional_hunting_blinds_and_ranger_caches';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';
export const PACK_FOLDER_GROUP = 'props_wilds';

export const RANGER_POLITY_IDS = Object.freeze([
  'concord_emerald_bough',
  'marches_ironthorn',
  'sunspire_sultanate',
  'rivervale_confederacy',
  'cinder_abyss',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...CACHES_A_BUILDERS,
  ...CACHES_B_BUILDERS,
});

/**
 * Direct canonical world-placement & discovery metadata linking each off-road
 * hunting blind or ranger cache to its sub-biome, polity, frontier belt, rarity
 * tier, discovery role, and footprint bounds in meters.
 */
export const RANGER_CACHE_LINKS = Object.freeze({
  rng_silverwoods_canopy_ranger_blind: Object.freeze({
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    belt: 'sylvan_reaches',
    rarityTier: 2,
    discoveryRole: 'canopy_ranger_blind',
    footprintMeters: Object.freeze([2.59, 2.94, 2.24]),
  }),
  rng_ironthorn_snowdrift_trapper_cache: Object.freeze({
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'northern_marches',
    rarityTier: 2,
    discoveryRole: 'snowdrift_trapper_cache',
    footprintMeters: Object.freeze([2.66, 3.22, 2.17]),
  }),
  rng_amber_canyon_prospector_assay_camp: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'sunspire_dunes',
    rarityTier: 2,
    discoveryRole: 'prospector_assay_camp',
    footprintMeters: Object.freeze([2.59, 2.31, 2.38]),
  }),
  rng_mistfen_reed_skiff_landing_stash: Object.freeze({
    subBiome: 'mistfen_willow_mire',
    polity: 'rivervale_confederacy',
    belt: 'wetland_frontier',
    rarityTier: 2,
    discoveryRole: 'reed_skiff_landing_stash',
    footprintMeters: Object.freeze([2.73, 2.66, 2.31]),
  }),
  rng_cinder_obsidian_scout_signal_cache: Object.freeze({
    subBiome: 'volcanic_ashfall',
    polity: 'cinder_abyss',
    belt: 'cinder_frontiers',
    rarityTier: 3,
    discoveryRole: 'obsidian_scout_signal_cache',
    footprintMeters: Object.freeze([2.52, 3.36, 2.31]),
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'rng_silverwoods_canopy_ranger_blind',
    name: '银木叶织树冠巡林哨台',
    nameEn: 'Silverwoods Canopy Ranger Blind',
    role: 'canopy_ranger_blind',
    rarityTier: 2,
    maxSlopeDeg: 14,
    vs: RANGER_VS,
    climateTags: Object.freeze(['sylvan_mist']),
    bounds: {
      min: { x: -1.295, y: 0, z: -1.12 },
      max: { x: 1.295, y: 2.94, z: 1.12 },
    },
    materialKeys: ['brass', 'emissive_rune', 'fabric', 'foliage', 'fur', 'soil', 'stone', 'timber'],
    sockets: [
      { id: 'blind_ladder_climb', label: 'Timber Ladder Rungs', role: 'interact', pos: [0.35, 0.9, 0.88], yawRad: Math.PI },
      { id: 'spyglass_ledge_scout', label: 'Brass Spyglass Ledge', role: 'scout', pos: [-0.05, 2.15, 0.56], yawRad: Math.PI },
    ],
  },
  {
    id: 'rng_ironthorn_snowdrift_trapper_cache',
    name: '铁棘雪原防熊高架补给仓',
    nameEn: 'Ironthorn Snowdrift Trapper Cache',
    role: 'snowdrift_trapper_cache',
    rarityTier: 2,
    maxSlopeDeg: 16,
    vs: RANGER_VS,
    climateTags: Object.freeze(['alpine_frost']),
    bounds: {
      min: { x: -1.33, y: 0, z: -1.085 },
      max: { x: 1.33, y: 3.22, z: 1.085 },
    },
    materialKeys: ['brass', 'emissive_rune', 'fabric', 'fur', 'iron', 'snow', 'stone', 'timber'],
    sockets: [
      { id: 'ration_chest_loot', label: 'Iron-Banded Ration Chest', role: 'storage', pos: [0, 0.56, 0.62], yawRad: Math.PI },
      { id: 'snowshoe_rack_inspect', label: 'Climbing Snowshoes', role: 'inspect', pos: [-0.72, 0.5, 0.72], yawRad: Math.PI },
    ],
  },
  {
    id: 'rng_amber_canyon_prospector_assay_camp',
    name: '琥珀峡谷勘矿遮阳筛台',
    nameEn: 'Amber Canyon Prospector Assay Camp',
    role: 'prospector_assay_camp',
    rarityTier: 2,
    maxSlopeDeg: 15,
    vs: RANGER_VS,
    climateTags: Object.freeze(['arid_canyon']),
    bounds: {
      min: { x: -1.295, y: 0, z: -1.19 },
      max: { x: 1.295, y: 2.31, z: 1.19 },
    },
    materialKeys: ['brass', 'emissive_rune', 'fabric', 'fur', 'iron', 'sand', 'stone', 'timber'],
    sockets: [
      { id: 'ore_sieve_cradle', label: 'Timber Ore-Sieve Cradle', role: 'craft', pos: [-0.14, 0.78, 0.66], yawRad: Math.PI },
      { id: 'crystal_crate_loot', label: 'Amber Specimen Crate', role: 'storage', pos: [0.62, 0.6, 0.32], yawRad: -0.4 },
    ],
  },
  {
    id: 'rng_mistfen_reed_skiff_landing_stash',
    name: '雾沼苇棚巡林泊台秘藏',
    nameEn: 'Mistfen Reed Skiff Landing Stash',
    role: 'reed_skiff_landing_stash',
    rarityTier: 2,
    maxSlopeDeg: 10,
    vs: RANGER_VS,
    climateTags: Object.freeze(['wetland_mist']),
    bounds: {
      min: { x: -1.365, y: 0, z: -1.155 },
      max: { x: 1.365, y: 2.66, z: 1.155 },
    },
    materialKeys: ['brass', 'emissive_rune', 'foliage', 'fur', 'iron', 'soil', 'thatch', 'timber'],
    sockets: [
      { id: 'satchel_keg_stash', label: 'Ranger Satchel and Keg', role: 'storage', pos: [0.24, 0.62, 0.44], yawRad: Math.PI },
      { id: 'eel_trap_inspect', label: 'Wicker Eel-Trap Stack', role: 'inspect', pos: [-0.32, 0.65, 0.48], yawRad: Math.PI },
    ],
  },
  {
    id: 'rng_cinder_obsidian_scout_signal_cache',
    name: '烬域玄石避风信号藏箱',
    nameEn: 'Cinder Obsidian Scout Signal Cache',
    role: 'obsidian_scout_signal_cache',
    rarityTier: 3,
    maxSlopeDeg: 18,
    vs: RANGER_VS,
    climateTags: Object.freeze(['volcanic_ash']),
    bounds: {
      min: { x: -1.26, y: 0, z: -1.155 },
      max: { x: 1.26, y: 3.36, z: 1.155 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'forged_metal', 'iron', 'stone', 'timber'],
    sockets: [
      { id: 'ashproof_strongbox_loot', label: 'Riveted Ranger Strongbox', role: 'storage', pos: [-0.04, 0.68, 0.54], yawRad: Math.PI },
      { id: 'ember_ward_beacon', label: 'Ember-Ward Signal Lantern', role: 'light', pos: [-0.62, 1.98, -0.35], yawRad: Math.PI },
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
  const { id, name, nameEn, role, rarityTier, maxSlopeDeg, vs, climateTags } = spec;
  const rawBuild = BUILDERS[id];
  const rangerLink = RANGER_CACHE_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const footprintRadiusM = round4(Math.hypot(widthM, depthM) * 0.5);
  const lore = `${name} (${nameEn}), off-road wilderness exploration cache in ${rangerLink.subBiome} aligned with ${rangerLink.polity}, sculpted at ${vs} m micro-voxel precision.`;

  const tags = Object.freeze([
    'regional_hunting_blinds_and_ranger_caches',
    'ranger_cache',
    'hunting_blind',
    'offroad_discovery',
    'props_wilds',
    rangerLink.polity,
    rangerLink.subBiome,
    rangerLink.belt,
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

  const propCap = ASSET_BUDGETS.prop;
  const catCap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: Math.min(propCap.maxPrimitives, catCap.maxPrimitives),
    declaredPrimitives: Math.min(propCap.maxPrimitives, catCap.maxPrimitives),
    maxVertices: Math.min(propCap.maxVertices, catCap.maxVertices),
    declaredVertices: Math.min(propCap.maxVertices, catCap.maxVertices),
    maxDrawCalls: Math.min(propCap.maxDrawCalls, catCap.maxDrawCalls),
    declaredDrawCalls: Math.min(propCap.maxDrawCalls, catCap.maxDrawCalls),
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
    maxSlopeDeg,
    clearanceRadiusM: footprintRadiusM,
    polityId: rangerLink.polity,
    preferredBiomes: Object.freeze([rangerLink.subBiome]),
    belt: rangerLink.belt,
    role,
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: false,
    familyId: `rng_${role}`,
    variantId: `var_${id}`,
    appearanceSignature: `appsig_${id}_v1`,
    biomeTags: Object.freeze([rangerLink.subBiome]),
    climateTags,
    cultureTags: Object.freeze([rangerLink.polity]),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey: `pack.regional_hunting_blinds_and_ranger_caches.${id}.name`,
    i18nLoreKey: `pack.regional_hunting_blinds_and_ranger_caches.${id}.lore`,
  });

  const interactionSockets = Object.freeze(spec.sockets.map((s) => Object.freeze({
    id: s.id,
    label: s.label,
    role: s.role,
    approachLocal: Object.freeze({
      position: Object.freeze({
        x: s.pos[0],
        y: s.pos[1],
        z: +(s.pos[2] + (s.yawRad === 0 ? -0.45 : 0.45)).toFixed(3),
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
        z: +(s.pos[2] + (s.yawRad === 0 ? -0.65 : 0.65)).toFixed(3),
      }),
      yawRad: s.yawRad,
    }),
  })));

  const furnishingMeta = Object.freeze({
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.STORAGE_CHEST,
    footprintW,
    footprintD,
    heightM,
    voxelSize: vs,
    voxelSizeMeters: vs,
    requiresFrontAccessClearance: false,
    rangerCacheLink: rangerLink,
    interactionSockets,
    colliders,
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
      functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.STORAGE_CHEST,
      footprintW,
      footprintD,
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: false,
    });
    inst.polityId = rangerLink.polity;
    inst.discoveryRole = rangerLink.discoveryRole;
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
    folderGroup: PACK_FOLDER_GROUP,
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    polityId: rangerLink.polity,
    biome: rangerLink.subBiome,
    rangerCacheLink: rangerLink,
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

export function verifyRegionalHuntingBlindsAndRangerCachesPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  folderGroup: PACK_FOLDER_GROUP,
  polityIds: RANGER_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  rangerCacheLinks: RANGER_CACHE_LINKS,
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

/**
 * @file src/content/packs/props_wilds/traveling_merchants_and_camps/index.js
 * Lazy zero-Three.js open-world encounter pack (`pack_traveling_merchants_and_camps`, 4 stations).
 * Covers traveling merchant wagons, clockwork tinker handcarts, roadside campfire bivouacs,
 * and portable Adventurer Guild frontier bounty posts.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _apothecary from './trv_apothecary_herb_wagon.js';
import * as _tinker from './trv_tinker_clockwork_handcart.js';
import * as _bivouac from './trv_wayfarer_campfire_bivouac.js';
import * as _guildPost from './trv_bounty_guild_field_post.js';

export const PACK_ID = 'pack_traveling_merchants_and_camps';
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

/**
 * Open-world road & sub-biome encounter links mapping each roadside route or
 * wilderness sub-biome to recommended traveling merchant & camp stations.
 */
export const ENCOUNTER_CAMP_BIOME_LINKS = Object.freeze({
  mistfen_post_road: Object.freeze([
    'trv_apothecary_herb_wagon',
    'trv_wayfarer_campfire_bivouac',
  ]),
  willow_reed_marsh: Object.freeze([
    'trv_apothecary_herb_wagon',
    'trv_wayfarer_campfire_bivouac',
  ]),
  emerald_druid_grove: Object.freeze([
    'trv_apothecary_herb_wagon',
    'trv_wayfarer_campfire_bivouac',
  ]),
  trade_post_road: Object.freeze([
    'trv_tinker_clockwork_handcart',
    'trv_bounty_guild_field_post',
    'trv_apothecary_herb_wagon',
    'trv_wayfarer_campfire_bivouac',
  ]),
  frontier_post_road: Object.freeze([
    'trv_bounty_guild_field_post',
    'trv_wayfarer_campfire_bivouac',
    'trv_tinker_clockwork_handcart',
  ]),
  windward_meadows: Object.freeze([
    'trv_wayfarer_campfire_bivouac',
    'trv_apothecary_herb_wagon',
    'trv_bounty_guild_field_post',
  ]),
  steppe_grassland: Object.freeze([
    'trv_tinker_clockwork_handcart',
    'trv_wayfarer_campfire_bivouac',
    'trv_bounty_guild_field_post',
  ]),
  highland_windswept_larch: Object.freeze([
    'trv_tinker_clockwork_handcart',
    'trv_wayfarer_campfire_bivouac',
    'trv_bounty_guild_field_post',
  ]),
  amber_canyon_badlands: Object.freeze([
    'trv_tinker_clockwork_handcart',
    'trv_bounty_guild_field_post',
  ]),
  ancient_dense_pinewood: Object.freeze([
    'trv_apothecary_herb_wagon',
    'trv_wayfarer_campfire_bivouac',
  ]),
  windmill_terraced_fields: Object.freeze([
    'trv_tinker_clockwork_handcart',
    'trv_wayfarer_campfire_bivouac',
    'trv_bounty_guild_field_post',
  ]),
});

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  {
    mod: _apothecary,
    functionalSlotType: 'counter',
    footprintRadiusM: 2.75,
    maxSlopeDeg: 10,
    materialKeys: Object.freeze([
      'timber', 'iron', 'brass', 'silk', 'emissive_rune', 'fabric',
      'foliage', 'thatch', 'glaze', 'glass', 'endgrain', 'fur',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -1.2188, y: 0, z: -2.4375 }),
      max: Object.freeze({ x: 1.2188, y: 3.4063, z: 2.4375 }),
    }),
  },
  {
    mod: _tinker,
    functionalSlotType: 'workbench_anvil',
    footprintRadiusM: 1.65,
    maxSlopeDeg: 12,
    materialKeys: Object.freeze([
      'brass', 'timber', 'iron', 'forged_metal', 'fur',
      'emissive_rune', 'glaze', 'glass', 'thatch', 'fabric',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -0.8375, y: 0, z: -1.35 }),
      max: Object.freeze({ x: 0.8375, y: 2.45, z: 1.35 }),
    }),
  },
  {
    mod: _bivouac,
    functionalSlotType: 'cooking_hearth',
    footprintRadiusM: 2.35,
    maxSlopeDeg: 14,
    materialKeys: Object.freeze([
      'foliage', 'fabric', 'timber', 'thatch', 'fur', 'brass',
      'stone', 'endgrain', 'silk', 'iron', 'emissive_rune', 'glaze', 'soil',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -2.0938, y: 0, z: -1.875 }),
      max: Object.freeze({ x: 2.0938, y: 2.125, z: 1.875 }),
    }),
  },
  {
    mod: _guildPost,
    functionalSlotType: 'counter',
    footprintRadiusM: 2.95,
    maxSlopeDeg: 8,
    materialKeys: Object.freeze([
      'timber', 'thatch', 'iron', 'brass', 'silk', 'fabric', 'stone',
      'glaze', 'forged_metal', 'tile', 'emissive_rune', 'fur', 'ashlar', 'endgrain',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -2.4219, y: 0, z: -1.7969 }),
      max: Object.freeze({ x: 2.4219, y: 3.4688, z: 1.7969 }),
    }),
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

function normalizeEntry(item) {
  const { mod, exactBounds, materialKeys, functionalSlotType, footprintRadiusM, maxSlopeDeg } = item;
  const sp = mod.spec;
  const id = sp.id;
  const vs = sp.voxelSizeMeters;
  const widthM = round4(exactBounds.max.x - exactBounds.min.x);
  const heightM = round4(exactBounds.max.y - exactBounds.min.y);
  const depthM = round4(exactBounds.max.z - exactBounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const interactionSockets = mod.interactionSockets ?? Object.freeze([]);
  const frontageSpec = mod.frontageSpec ?? null;

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'encounter_station',
      bounds: exactBounds,
    }),
  ]);

  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW,
    footprintD,
    heightM,
    voxelSizeMeters: vs,
    requiresFrontAccessClearance: true,
    interactionSockets,
    colliders,
  });

  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(96, cap.maxPrimitives),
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
    maxSlopeDeg,
    clearanceRadiusM: footprintRadiusM,
    biomeIds: sp.biomeIds,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = mod.build(id, innerCtx);
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  }

  function buildAtomicBuffers(ctx = {}) {
    return mod.buildAtomicBuffers(ctx);
  }

  function createInstance() {
    const inst = new PlaceableInteriorFurnishingBase({
      id,
      name: sp.name,
      nameEn: sp.nameEn,
      lore: sp.lore,
      icon: iconRecipe.recipeId,
      tags: [...sp.tags],
      functionalSlotType,
      footprintW,
      footprintD,
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: true,
    });
    inst.polityId = sp.polityId;
    inst.biomeIds = sp.biomeIds;
    inst.frontageSpec = frontageSpec;
    return inst;
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name: sp.name,
    nameEn: sp.nameEn,
    lore: sp.lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    polityId: sp.polityId,
    biomeIds: sp.biomeIds,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    dimensions,
    placement,
    tags: sp.tags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds: exactBounds,
    colliders,
    furnishingMeta,
    budget,
    iconRecipe,
    voxelSizeMeters: vs,
    ...(frontageSpec ? { frontageSpec } : {}),
    ...(interactionSockets.length > 0 ? { interactionSockets } : {}),
    createInstance,
    buildVisual,
    build,
    buildAtomicBuffers,
  });
}

export const ENTRIES = Object.freeze(RAW_MODULES.map(normalizeEntry));
export const entries = ENTRIES;

export function buildAtomicBuffers(assetId, ctx = {}) {
  const entry = ENTRIES.find((e) => e.id === assetId);
  if (!entry) {
    throw new Error(`[${PACK_ID}] Unknown asset id "${assetId}"`);
  }
  return entry.buildAtomicBuffers(ctx);
}

export function verifyTravelingMerchantsAndCampsPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  encounterCampBiomeLinks: ENCOUNTER_CAMP_BIOME_LINKS,
  lazyLoadable: true,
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

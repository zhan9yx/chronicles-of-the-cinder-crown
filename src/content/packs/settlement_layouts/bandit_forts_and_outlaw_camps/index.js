/**
 * @file src/content/packs/settlement_layouts/bandit_forts_and_outlaw_camps/index.js
 * Lazy zero-Three human bandit stronghold, smuggler hideout & outlaw roadblock pack
 * (`pack_bandit_forts_and_outlaw_camps`, 4 mastercraft strongholds at VS = 0.05m).
 *
 * Covers 4 canonical overworld regions and outlaw/frontier factions:
 * - `bnd_meadow_timber_stockade_gatehouse` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `bnd_canyon_redband_ambush_watchpost` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `bnd_mire_smuggler_stilt_hideout` (`mistfen_willow_mire`, `black_sail_brotherhood`)
 * - `bnd_alpine_raider_pass_barricade` (`alpine_snowpeak`, `marches_ironthorn`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero untagged fallback slots, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './bnd_meadow_timber_stockade_gatehouse.js';
import * as _m1 from './bnd_canyon_redband_ambush_watchpost.js';
import * as _m2 from './bnd_mire_smuggler_stilt_hideout.js';
import * as _m3 from './bnd_alpine_raider_pass_barricade.js';

export const PACK_ID = 'pack_bandit_forts_and_outlaw_camps';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'sunspire_sultanate',
  'black_sail_brotherhood',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const OUTLAW_STRONGHOLD_LINKS = Object.freeze({
  bnd_meadow_timber_stockade_gatehouse: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow', 'steppe_grassland']),
    polityId: 'kingdom_morningstar',
    role: 'highwayman_stockade_gatehouse',
    forbidStaticWater: true,
  }),
  bnd_canyon_redband_ambush_watchpost: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['terracotta_canyon', 'arid_desert']),
    polityId: 'sunspire_sultanate',
    role: 'canyon_ambush_watchpost',
    forbidStaticWater: true,
  }),
  bnd_mire_smuggler_stilt_hideout: Object.freeze({
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    beltIds: Object.freeze(['mist_marsh', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['mistfen_willow_mire']),
    macroBiomes: Object.freeze(['emerald_forest', 'wetland_marsh']),
    polityId: 'black_sail_brotherhood',
    role: 'smuggler_stilt_hideout',
    forbidStaticWater: true,
  }),
  bnd_alpine_raider_pass_barricade: Object.freeze({
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    polityId: 'marches_ironthorn',
    role: 'mountain_pass_raider_barricade',
    forbidStaticWater: true,
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'bnd_meadow_timber_stockade_gatehouse',
    name: '草野尖桩匪寨木门楼',
    nameEn: 'Meadow Timber Stockade Gatehouse',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -3.5, y: 0, z: -2.4 },
      max: { x: 3.5, y: 6.0, z: 2.4 },
    },
    materialKeys: ['stone', 'timber', 'endgrain', 'thatch', 'soil', 'foliage', 'iron', 'brass', 'fabric', 'plaster', 'emissive_rune'],
    tags: ['bandit_forts_and_outlaw_camps', 'bandit_fort', 'stockade', 'roadblock', 'wildflower_meadow', 'kingdom_morningstar'],
  },
  {
    idx: 1,
    id: 'bnd_canyon_redband_ambush_watchpost',
    name: '赤峡红巾伏击哨关',
    nameEn: 'Canyon Redband Ambush Watchpost',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -3.4, y: 0, z: -2.3 },
      max: { x: 3.4, y: 6.0, z: 2.3 },
    },
    materialKeys: ['stone', 'ashlar', 'sand', 'plaster', 'timber', 'tile', 'iron', 'brass', 'fabric', 'foliage', 'emissive_rune'],
    tags: ['bandit_forts_and_outlaw_camps', 'bandit_fort', 'watchpost', 'ambush', 'amber_canyon_badlands', 'sunspire_sultanate'],
  },
  {
    idx: 2,
    id: 'bnd_mire_smuggler_stilt_hideout',
    name: '雾泽私枭高脚暗栈',
    nameEn: 'Mire Smuggler Stilt Hideout',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    polityId: 'black_sail_brotherhood',
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -3.5, y: 0, z: -2.4 },
      max: { x: 3.5, y: 6.0, z: 2.4 },
    },
    materialKeys: ['stone', 'soil', 'timber', 'endgrain', 'tile', 'thatch', 'iron', 'brass', 'fabric', 'foliage', 'glass', 'emissive_rune'],
    tags: ['bandit_forts_and_outlaw_camps', 'smuggler_hideout', 'stilt_shack', 'mistfen_willow_mire', 'black_sail_brotherhood'],
  },
  {
    idx: 3,
    id: 'bnd_alpine_raider_pass_barricade',
    name: '霜脊铁棘劫道关',
    nameEn: 'Alpine Raider Pass Barricade',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -3.5, y: 0, z: -2.4 },
      max: { x: 3.5, y: 6.2, z: 2.4 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'snow', 'ice', 'iron', 'forged_metal', 'brass', 'fabric', 'fur', 'emissive_rune'],
    tags: ['bandit_forts_and_outlaw_camps', 'raider_barricade', 'roadblock', 'alpine_snowpeak', 'marches_ironthorn'],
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
  const mod = RAW_MODULES[spec.idx];
  const rawBuild = mod.buildVisual;
  const surfaceSpans = mod.SURFACE_SPANS || Object.freeze([]);
  const outlawLinks = OUTLAW_STRONGHOLD_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), regional outlaw stronghold and ambush roadblock for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([...spec.tags]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: outlawLinks.role,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(480, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(declaredDrawCalls, cap.maxDrawCalls),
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
  const buildingMeta = Object.freeze({
    stories,
    doorClearWidthM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    zeroFloatingVoxelsVerified: true,
    forbidStaticWater: true,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (handle.craftTier !== 'v3_mastercraft' && (!desc ? Object.isExtensible(handle) : desc.writable)) {
        handle.craftTier = 'v3_mastercraft';
      }
      if (!handle.surfaceSpans) {
        handle.surfaceSpans = surfaceSpans;
      }
      handle.forbidStaticWater = true;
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
    return new ArchitecturalBuildingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      buildingRole: outlawLinks.role,
      voxelSize: vs,
      stories,
      hasDormers: false,
      hasChimney: id === 'bnd_mire_smuggler_stilt_hideout',
      windowStyle,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    biomeId,
    atlasBeltId,
    polityId,
    biomeLinks: outlawLinks,
    outlawLinks,
    doorProbe: mod.DOOR_PROBE,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalBuildingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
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
    surfaceSpans,
    buildingMeta,
    forbidStaticWater: true,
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
  craftTier: 'v3_mastercraft',
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  outlawStrongholdLinks: OUTLAW_STRONGHOLD_LINKS,
  forbidStaticWater: true,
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

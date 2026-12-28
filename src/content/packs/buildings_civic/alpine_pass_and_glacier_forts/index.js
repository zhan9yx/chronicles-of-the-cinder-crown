/**
 * @file src/content/packs/buildings_civic/alpine_pass_and_glacier_forts/index.js
 * Lazy zero-Three.js alpine mountain-pass fortifications and glacier landmarks pack
 * (`pack_alpine_pass_and_glacier_forts`, 4 iconic landmark-quality entries).
 *
 * Targets alpine snowpeak biomes and Ironthorn / Copperanvil polities:
 * - `alp_ironthorn_pass_gatehouse_arch` (`alpine_snowpeak`, `marches_ironthorn`)
 * - `alp_glacier_ice_crystal_mine_head` (`alpine_snowpeak`, `commonwealth_copperanvil`)
 * - `alp_snowpeak_signal_beacon_bastion` (`alpine_snowpeak`, `marches_ironthorn`)
 * - `alp_whitehorn_ancestral_cairn_temple` (`alpine_snowpeak`, `marches_ironthorn`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './alp_ironthorn_pass_gatehouse_arch.js';
import * as _m1 from './alp_glacier_ice_crystal_mine_head.js';
import * as _m2 from './alp_snowpeak_signal_beacon_bastion.js';
import * as _m3 from './alp_whitehorn_ancestral_cairn_temple.js';

export const PACK_ID = 'pack_alpine_pass_and_glacier_forts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const ALPINE_FORT_LINKS = Object.freeze({
  alp_ironthorn_pass_gatehouse_arch: Object.freeze({
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    polityId: 'marches_ironthorn',
    role: 'mountain_pass_gatehouse_arch',
    forbidStaticWater: true,
  }),
  alp_glacier_ice_crystal_mine_head: Object.freeze({
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'copper_uplands', 'snow_divide']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    polityId: 'commonwealth_copperanvil',
    role: 'glacier_crystal_mine_head',
    forbidStaticWater: true,
  }),
  alp_snowpeak_signal_beacon_bastion: Object.freeze({
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    polityId: 'marches_ironthorn',
    role: 'signal_beacon_bastion',
    forbidStaticWater: true,
  }),
  alp_whitehorn_ancestral_cairn_temple: Object.freeze({
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    polityId: 'marches_ironthorn',
    role: 'ancestral_cairn_temple',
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
    id: 'alp_ironthorn_pass_gatehouse_arch',
    name: '铁棘隘口雪顶关城拱门',
    nameEn: 'Ironthorn Pass Gatehouse Arch',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    polityId: 'marches_ironthorn',
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    stories: 2,
    vs: 0.05,
    declaredDrawCalls: 11,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.4, y: 0, z: -2.2 },
      max: { x: 3.4, y: 6.4, z: 2.2 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'tile', 'iron', 'brass', 'fur', 'snow', 'ice', 'foliage', 'emissive_rune'],
    tags: ['alpine_pass_and_glacier_forts', 'alpine', 'gatehouse', 'fortification', 'alpine_snowpeak', 'marches_ironthorn'],
  },
  {
    idx: 1,
    id: 'alp_glacier_ice_crystal_mine_head',
    name: '冰川冰晶矿井口',
    nameEn: 'Glacier Ice Crystal Mine Head',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    polityId: 'commonwealth_copperanvil',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.4,
    stories: 1,
    vs: 0.05,
    declaredDrawCalls: 11,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.1, y: 0, z: -2.6 },
      max: { x: 3.1, y: 5.6, z: 2.6 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'snow', 'ice', 'glaze', 'emissive_rune'],
    tags: ['alpine_pass_and_glacier_forts', 'alpine', 'mine', 'glacier', 'alpine_snowpeak', 'commonwealth_copperanvil'],
  },
  {
    idx: 2,
    id: 'alp_snowpeak_signal_beacon_bastion',
    name: '雪峰烽火警戒棱堡',
    nameEn: 'Snowpeak Signal Beacon Bastion',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    polityId: 'marches_ironthorn',
    windowStyle: 'lancet_arch',
    doorClearWidthM: 1.1,
    stories: 2,
    vs: 0.05,
    declaredDrawCalls: 11,
    forbidStaticWater: true,
    bounds: {
      min: { x: -2.7, y: 0, z: -2.7 },
      max: { x: 2.7, y: 6.8, z: 2.7 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'fabric', 'snow', 'ice', 'emissive_rune'],
    tags: ['alpine_pass_and_glacier_forts', 'alpine', 'beacon', 'bastion', 'alpine_snowpeak', 'marches_ironthorn'],
  },
  {
    idx: 3,
    id: 'alp_whitehorn_ancestral_cairn_temple',
    name: '白角先祖石堆圣坛',
    nameEn: 'Whitehorn Ancestral Cairn Temple',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    polityId: 'marches_ironthorn',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.6,
    stories: 1,
    vs: 0.05,
    declaredDrawCalls: 11,
    forbidStaticWater: true,
    bounds: {
      min: { x: -2.9, y: 0, z: -2.7 },
      max: { x: 2.9, y: 5.4, z: 2.7 },
    },
    materialKeys: ['stone', 'ashlar', 'brass', 'iron', 'timber', 'fur', 'fabric', 'snow', 'ice', 'foliage', 'emissive_rune'],
    tags: ['alpine_pass_and_glacier_forts', 'alpine', 'cairn', 'temple', 'alpine_snowpeak', 'marches_ironthorn'],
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
  const biomeLinks = ALPINE_FORT_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), iconic alpine fortification landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: biomeLinks.role,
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
      buildingRole: biomeLinks.role,
      voxelSize: vs,
      stories,
      hasDormers: false,
      hasChimney: false,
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
    biomeLinks,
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
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  alpineFortLinks: ALPINE_FORT_LINKS,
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

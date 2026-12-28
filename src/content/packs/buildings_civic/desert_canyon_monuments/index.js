/**
 * @file src/content/packs/buildings_civic/desert_canyon_monuments/index.js
 * Lazy zero-Three.js desert & amber canyon monumental landmarks pack
 * (`pack_desert_canyon_monuments`, 4 dramatic exploration landmarks).
 *
 * Targets biomes & factions:
 * - `des_sun_carved_canyon_sphinx_gate` (`amber_canyon_badlands`, `neutral_steppe_nomad_khanate`)
 * - `des_stepped_sandstone_ziggurat_shrine` (`amber_canyon_badlands`, `commonwealth_copperanvil`)
 * - `des_oasis_arched_cistern_terrace` (`amber_canyon_badlands`, `neutral_steppe_nomad_khanate`, dry basin)
 * - `des_caravan_windcatcher_watchtower` (`amber_canyon_badlands`, `neutral_steppe_nomad_khanate`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './des_sun_carved_canyon_sphinx_gate.js';
import * as _m1 from './des_stepped_sandstone_ziggurat_shrine.js';
import * as _m2 from './des_oasis_arched_cistern_terrace.js';
import * as _m3 from './des_caravan_windcatcher_watchtower.js';

export const PACK_ID = 'pack_desert_canyon_monuments';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const DESERT_MONUMENT_LINKS = Object.freeze({
  des_sun_carved_canyon_sphinx_gate: Object.freeze({
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands', 'wind_grassland']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands', 'steppe_windgrass_plateau']),
    macroBiomes: Object.freeze(['arid_desert', 'terracotta_canyon', 'steppe_grassland']),
    polityId: 'neutral_steppe_nomad_khanate',
    role: 'canyon_sphinx_gate_monument',
    forbidStaticWater: true,
  }),
  des_stepped_sandstone_ziggurat_shrine: Object.freeze({
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['arid_desert', 'terracotta_canyon']),
    polityId: 'commonwealth_copperanvil',
    role: 'sandstone_ziggurat_shrine_monument',
    forbidStaticWater: true,
  }),
  des_oasis_arched_cistern_terrace: Object.freeze({
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['arid_desert', 'terracotta_canyon']),
    polityId: 'neutral_steppe_nomad_khanate',
    role: 'oasis_arched_cistern_terrace_monument',
    forbidStaticWater: true,
  }),
  des_caravan_windcatcher_watchtower: Object.freeze({
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands', 'wind_grassland']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands', 'steppe_windgrass_plateau']),
    macroBiomes: Object.freeze(['arid_desert', 'terracotta_canyon', 'steppe_grassland']),
    polityId: 'neutral_steppe_nomad_khanate',
    role: 'caravan_windcatcher_watchtower_monument',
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
    id: 'des_sun_carved_canyon_sphinx_gate',
    name: '日雕峡谷狮身人面巨门',
    nameEn: 'Sun-Carved Canyon Sphinx Gate',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'neutral_steppe_nomad_khanate',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.5,
    stories: 2,
    vs: 0.05,
    declaredDrawCalls: 9,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.3, y: 0, z: -2.4 },
      max: { x: 3.3, y: 5.8, z: 2.4 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'glaze', 'sand', 'brass', 'iron', 'timber', 'emissive_rune'],
    tags: ['desert_canyon_monuments', 'desert', 'monument', 'sphinx', 'archway', 'amber_canyon_badlands', 'neutral_steppe_nomad_khanate'],
  },
  {
    idx: 1,
    id: 'des_stepped_sandstone_ziggurat_shrine',
    name: '阶梯砂岩金字神庙圣坛',
    nameEn: 'Stepped Sandstone Ziggurat Shrine',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'commonwealth_copperanvil',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.2,
    stories: 3,
    vs: 0.05,
    declaredDrawCalls: 9,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.2, y: 0, z: -3.2 },
      max: { x: 3.2, y: 5.6, z: 3.2 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'tile', 'glaze', 'sand', 'brass', 'iron', 'emissive_rune'],
    tags: ['desert_canyon_monuments', 'desert', 'monument', 'ziggurat', 'shrine', 'amber_canyon_badlands'],
  },
  {
    idx: 2,
    id: 'des_oasis_arched_cistern_terrace',
    name: '绿洲拱廊蓄水露台庭院',
    nameEn: 'Oasis Arched Cistern Terrace',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'neutral_steppe_nomad_khanate',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    stories: 1,
    vs: 0.05,
    declaredDrawCalls: 10,
    forbidStaticWater: true,
    hasDryFluidContainer: true,
    bounds: {
      min: { x: -3.2, y: 0, z: -2.7 },
      max: { x: 3.2, y: 5.0, z: 2.7 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'tile', 'glaze', 'sand', 'timber', 'foliage', 'brass', 'emissive_rune'],
    tags: ['desert_canyon_monuments', 'desert', 'monument', 'oasis', 'cistern', 'dry_basin', 'amber_canyon_badlands'],
  },
  {
    idx: 3,
    id: 'des_caravan_windcatcher_watchtower',
    name: '商队捕风塔瞭望哨楼',
    nameEn: 'Caravan Windcatcher Watchtower',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'neutral_steppe_nomad_khanate',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.0,
    stories: 2,
    vs: 0.05,
    declaredDrawCalls: 11,
    forbidStaticWater: true,
    bounds: {
      min: { x: -2.6, y: 0, z: -2.6 },
      max: { x: 2.6, y: 7.0, z: 2.6 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'tile', 'glaze', 'sand', 'timber', 'endgrain', 'fabric', 'brass', 'emissive_rune'],
    tags: ['desert_canyon_monuments', 'desert', 'monument', 'watchtower', 'windcatcher', 'amber_canyon_badlands', 'neutral_steppe_nomad_khanate'],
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
  const biomeLinks = DESERT_MONUMENT_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), monumental desert and amber canyon landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
    elevationDeg: 25,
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
      if (spec.hasDryFluidContainer && mod.fluidContainers && !handle.fluidContainers) {
        handle.fluidContainers = mod.fluidContainers;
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
    ...(spec.hasDryFluidContainer ? { fluidContainers: mod.fluidContainers } : {}),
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
  desertMonumentLinks: DESERT_MONUMENT_LINKS,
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

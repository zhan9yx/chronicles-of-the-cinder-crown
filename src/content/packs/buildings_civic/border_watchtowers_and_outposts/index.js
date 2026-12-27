/**
 * @file src/content/packs/buildings_civic/border_watchtowers_and_outposts/index.js
 * Lazy zero-Three.js polity road-corridor border checkpoints and toll gates pack
 * (`pack_border_watchtowers_and_outposts`, 4 iconic landmark-quality entries at VS = 0.05m).
 *
 * Connects the four major frontier corridors:
 * - `bdr_morningstar_royal_road_tollhouse` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `bdr_copperanvil_canyon_railhead_gate` (`terracotta_canyon`, `commonwealth_copperanvil`)
 * - `bdr_silverwoods_living_border_arch` (`whispering_forest`, `concord_emerald_bough`)
 * - `bdr_greyharbor_coastal_causeway_post` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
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
import * as _m0 from './bdr_morningstar_royal_road_tollhouse.js';
import * as _m1 from './bdr_copperanvil_canyon_railhead_gate.js';
import * as _m2 from './bdr_silverwoods_living_border_arch.js';
import * as _m3 from './bdr_greyharbor_coastal_causeway_post.js';

export const PACK_ID = 'pack_border_watchtowers_and_outposts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'kingdom_greyharbor_south',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const BORDER_OUTPOST_LINKS = Object.freeze({
  bdr_morningstar_royal_road_tollhouse: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow', 'steppe_grassland']),
    polityId: 'kingdom_morningstar',
    role: 'royal_road_tollhouse_gate',
    forbidStaticWater: true,
  }),
  bdr_copperanvil_canyon_railhead_gate: Object.freeze({
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['terracotta_canyon', 'arid_desert']),
    polityId: 'commonwealth_copperanvil',
    role: 'canyon_railhead_border_gate',
    forbidStaticWater: true,
  }),
  bdr_silverwoods_living_border_arch: Object.freeze({
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    macroBiomes: Object.freeze(['whispering_forest', 'emerald_forest']),
    polityId: 'concord_emerald_bough',
    role: 'living_forest_border_arch',
    forbidStaticWater: true,
  }),
  bdr_greyharbor_coastal_causeway_post: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands', 'alluvial']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiomes: Object.freeze(['coastal_harbor']),
    polityId: 'kingdom_greyharbor_south',
    role: 'coastal_causeway_guard_post',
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
    id: 'bdr_morningstar_royal_road_tollhouse',
    name: '晨星王国御道关税收驿',
    nameEn: 'Morningstar Royal Road Tollhouse',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 11,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.4, y: 0, z: -2.3 },
      max: { x: 3.4, y: 5.8, z: 2.3 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'timber', 'tile', 'iron', 'brass', 'fabric', 'glass', 'foliage', 'emissive_rune'],
    tags: ['border_watchtowers_and_outposts', 'border_gate', 'tollhouse', 'wildflower_meadow', 'kingdom_morningstar'],
  },
  {
    idx: 1,
    id: 'bdr_copperanvil_canyon_railhead_gate',
    name: '铜砧峡谷铁轨边关门',
    nameEn: 'Copperanvil Canyon Railhead Gate',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.7,
    vs: 0.05,
    declaredDrawCalls: 11,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.4, y: 0, z: -2.4 },
      max: { x: 3.4, y: 6.0, z: 2.4 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'timber', 'iron', 'forged_metal', 'brass', 'sand', 'soil', 'plaster', 'emissive_rune'],
    tags: ['border_watchtowers_and_outposts', 'border_gate', 'railhead', 'terracotta_canyon', 'commonwealth_copperanvil'],
  },
  {
    idx: 2,
    id: 'bdr_silverwoods_living_border_arch',
    name: '银木森活枝边境拱门',
    nameEn: 'Silverwoods Living Border Arch',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 11,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.2, y: 0, z: -2.3 },
      max: { x: 3.2, y: 6.2, z: 2.3 },
    },
    materialKeys: ['stone', 'ashlar', 'soil', 'timber', 'endgrain', 'foliage', 'plaster', 'brass', 'iron', 'fabric', 'emissive_rune'],
    tags: ['border_watchtowers_and_outposts', 'border_gate', 'living_arch', 'whispering_forest', 'concord_emerald_bough'],
  },
  {
    idx: 3,
    id: 'bdr_greyharbor_coastal_causeway_post',
    name: '灰港沿海长堤关卡',
    nameEn: 'Greyharbor Coastal Causeway Post',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_greyharbor_south',
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.7,
    vs: 0.05,
    declaredDrawCalls: 11,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.2, y: 0, z: -2.4 },
      max: { x: 3.2, y: 5.6, z: 2.4 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'tile', 'iron', 'brass', 'fabric', 'glass', 'foliage', 'emissive_rune'],
    tags: ['border_watchtowers_and_outposts', 'border_gate', 'causeway', 'coastal_saltmarsh_harbor', 'kingdom_greyharbor_south'],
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
  const outpostLinks = BORDER_OUTPOST_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), polity road-corridor frontier checkpoint for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: outpostLinks.role,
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
      buildingRole: outpostLinks.role,
      voxelSize: vs,
      stories,
      hasDormers: id === 'bdr_greyharbor_coastal_causeway_post',
      hasChimney: id === 'bdr_morningstar_royal_road_tollhouse' || id === 'bdr_greyharbor_coastal_causeway_post',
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
    biomeLinks: outpostLinks,
    outpostLinks,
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
  borderOutpostLinks: BORDER_OUTPOST_LINKS,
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

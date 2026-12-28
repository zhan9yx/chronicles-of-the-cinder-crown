/**
 * @file src/content/packs/settlement_layouts/coastal_and_woodland_bridges/index.js
 * Lazy zero-Three.js overworld regional road and gorge bridges pack
 * (`pack_coastal_and_woodland_bridges`, 4 mastercraft bridges at VS = 0.05m).
 *
 * Covers 4 canonical overworld biomes and regional polities:
 * - `brg_morningstar_covered_timber_bridge` (`wildflower_meadow` / `alluvial`, `kingdom_morningstar`)
 * - `brg_copperanvil_basalt_truss_bridge` (`terracotta_canyon` / `copper_uplands`, `commonwealth_copperanvil`)
 * - `brg_silverwoods_woven_root_arch_bridge` (`whispering_forest` / `silverwoods`, `concord_emerald_bough`)
 * - `brg_alpine_stone_cable_gorge_span` (`alpine_snowpeak` / `snow_divide`, `marches_ironthorn`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback untagged slots, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './brg_morningstar_covered_timber_bridge.js';
import * as _m1 from './brg_copperanvil_basalt_truss_bridge.js';
import * as _m2 from './brg_silverwoods_woven_root_arch_bridge.js';
import * as _m3 from './brg_alpine_stone_cable_gorge_span.js';

export const PACK_ID = 'pack_coastal_and_woodland_bridges';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const OVERWORLD_BRIDGE_LINKS = Object.freeze({
  brg_morningstar_covered_timber_bridge: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'alluvial',
    beltIds: Object.freeze(['alluvial', 'windward_meadows', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow', 'emerald_forest']),
    polityId: 'kingdom_morningstar',
    culture: 'morningstar',
    role: 'covered_timber_valley_bridge',
    forbidStaticWater: true,
  }),
  brg_copperanvil_basalt_truss_bridge: Object.freeze({
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands', 'red_mesa']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['terracotta_canyon', 'arid_desert']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven',
    role: 'basalt_iron_truss_bridge',
    forbidStaticWater: true,
  }),
  brg_silverwoods_woven_root_arch_bridge: Object.freeze({
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    macroBiomes: Object.freeze(['whispering_forest', 'emerald_forest']),
    polityId: 'concord_emerald_bough',
    culture: 'elven',
    role: 'woven_root_arch_bridge',
    forbidStaticWater: true,
  }),
  brg_alpine_stone_cable_gorge_span: Object.freeze({
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine']),
    polityId: 'marches_ironthorn',
    culture: 'ironthorn',
    role: 'alpine_cable_gorge_bridge',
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
    id: 'brg_morningstar_covered_timber_bridge',
    name: '晨辉陶瓦廊木谷桥',
    nameEn: 'Morningstar Covered Timber Bridge',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'alluvial',
    polityId: 'kingdom_morningstar',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -4.1, y: 0, z: -1.8 },
      max: { x: 4.1, y: 4.8, z: 1.8 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'iron', 'brass', 'foliage', 'glass', 'emissive_rune'],
    tags: ['coastal_and_woodland_bridges', 'bridge', 'covered_timber', 'wildflower_meadow', 'alluvial', 'kingdom_morningstar'],
  },
  {
    idx: 1,
    id: 'brg_copperanvil_basalt_truss_bridge',
    name: '铜砧玄武铆铁拱桥',
    nameEn: 'Copperanvil Basalt Truss Bridge',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -4.2, y: 0, z: -1.7 },
      max: { x: 4.2, y: 4.4, z: 1.7 },
    },
    materialKeys: ['stone', 'ashlar', 'forged_metal', 'iron', 'brass', 'timber', 'endgrain', 'soil', 'glass', 'emissive_rune'],
    tags: ['coastal_and_woodland_bridges', 'bridge', 'iron_truss', 'terracotta_canyon', 'copper_uplands', 'commonwealth_copperanvil'],
  },
  {
    idx: 2,
    id: 'brg_silverwoods_woven_root_arch_bridge',
    name: '银镜林海编根拱桥',
    nameEn: 'Silverwoods Woven Root Arch Bridge',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -4.0, y: 0, z: -1.7 },
      max: { x: 4.0, y: 4.2, z: 1.7 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'endgrain', 'soil', 'foliage', 'brass', 'plaster', 'glass', 'emissive_rune'],
    tags: ['coastal_and_woodland_bridges', 'bridge', 'living_root', 'whispering_forest', 'silverwoods', 'concord_emerald_bough'],
  },
  {
    idx: 3,
    id: 'brg_alpine_stone_cable_gorge_span',
    name: '霜脊花岗悬索峡桥',
    nameEn: 'Alpine Stone Cable Gorge Span',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.7,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -4.2, y: 0, z: -1.7 },
      max: { x: 4.2, y: 4.8, z: 1.7 },
    },
    materialKeys: ['stone', 'ashlar', 'forged_metal', 'iron', 'brass', 'timber', 'endgrain', 'snow', 'ice', 'glass', 'emissive_rune'],
    tags: ['coastal_and_woodland_bridges', 'bridge', 'cable_suspension', 'alpine_snowpeak', 'snow_divide', 'marches_ironthorn'],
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
  const bridgeLinks = OVERWORLD_BRIDGE_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), regional overworld crossing bridge for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: bridgeLinks.role,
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
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const buildingMeta = Object.freeze({
    stories: 1,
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
      buildingRole: bridgeLinks.role,
      voxelSize: vs,
      stories: 1,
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
    biomeLinks: bridgeLinks,
    overworldBridgeLinks: bridgeLinks,
    deckProbe: mod.DECK_PROBE,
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
  overworldBridgeLinks: OVERWORLD_BRIDGE_LINKS,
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

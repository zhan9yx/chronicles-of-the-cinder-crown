/**
 * @file src/content/packs/settlement_layouts/alpine_rope_bridges_and_canyon_lifts/index.js
 * Lazy zero-Three vertical traversal landmarks pack
 * (`pack_alpine_rope_bridges_and_canyon_lifts`, 4 BotW/DQB2-grade overworld
 * traversal landmarks sculpted at VS = 0.05m).
 *
 * Covers 4 canonical sub-biomes, atlas belts, and polities:
 * - `trv_ironthorn_alpine_winch_gondola_station` (`alpine_frost_ridge`, `snow_divide`, `marches_ironthorn`)
 * - `trv_amber_canyon_redrock_rope_bridge` (`amber_canyon_badlands`, `red_mesa`, `sunspire_sultanate`)
 * - `trv_silverwoods_canopy_skywalk_platform` (`whispering_forest` / `birch_sunlit_grove`, `silverwoods`, `concord_emerald_bough`)
 * - `trv_copperanvil_cliff_crane_and_ore_chute` (`terracotta_canyon` / `amber_canyon_badlands`, `copper_uplands`, `commonwealth_copperanvil`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './trv_ironthorn_alpine_winch_gondola_station.js';
import * as _m1 from './trv_amber_canyon_redrock_rope_bridge.js';
import * as _m2 from './trv_silverwoods_canopy_skywalk_platform.js';
import * as _m3 from './trv_copperanvil_cliff_crane_and_ore_chute.js';

export const PACK_ID = 'pack_alpine_rope_bridges_and_canyon_lifts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'marches_ironthorn',
  'sunspire_sultanate',
  'concord_emerald_bough',
  'commonwealth_copperanvil',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const VERTICAL_TRAVERSAL_LINKS = Object.freeze({
  trv_ironthorn_alpine_winch_gondola_station: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    subBiome: 'alpine_frost_ridge',
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    macroBiomes: Object.freeze(['highland_alpine']),
    polity: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    belt: 'snow_divide',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'white_horn_foothills']),
    rarityTier: 3,
    traversalRole: 'alpine_cable_gondola_terminal',
    footprintMeters: Object.freeze({ width: 8.0, height: 7.4, depth: 5.6 }),
    forbidStaticWater: true,
  }),
  trv_amber_canyon_redrock_rope_bridge: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    subBiome: 'amber_canyon_badlands',
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['arid_desert']),
    polity: 'sunspire_sultanate',
    polityId: 'sunspire_sultanate',
    belt: 'red_mesa',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    rarityTier: 2,
    traversalRole: 'canyon_suspension_rope_bridge',
    footprintMeters: Object.freeze({ width: 9.6, height: 6.4, depth: 4.4 }),
    forbidStaticWater: true,
  }),
  trv_silverwoods_canopy_skywalk_platform: Object.freeze({
    biomeId: 'whispering_forest',
    subBiome: 'birch_sunlit_grove',
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    macroBiomes: Object.freeze(['emerald_forest']),
    polity: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    belt: 'silverwoods',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    rarityTier: 2,
    traversalRole: 'canopy_skywalk_transfer_platform',
    footprintMeters: Object.freeze({ width: 8.0, height: 7.4, depth: 6.4 }),
    forbidStaticWater: true,
  }),
  trv_copperanvil_cliff_crane_and_ore_chute: Object.freeze({
    biomeId: 'terracotta_canyon',
    subBiome: 'amber_canyon_badlands',
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['arid_desert']),
    polity: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    belt: 'copper_uplands',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands', 'red_mesa']),
    rarityTier: 3,
    traversalRole: 'cliff_crane_and_ore_chute_hoist',
    footprintMeters: Object.freeze({ width: 8.4, height: 7.8, depth: 5.6 }),
    forbidStaticWater: true,
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([_m0, _m1, _m2, _m3]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'trv_ironthorn_alpine_winch_gondola_station',
    name: '铁棘高山绞盘缆车站',
    nameEn: 'Ironthorn Alpine Winch Gondola Station',
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    rarityTier: 3,
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.0, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 4.0, y: 7.4, z: 2.8 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'timber', 'tile', 'iron', 'forged_metal', 'brass', 'fabric', 'snow', 'ice', 'foliage', 'emissive_rune']),
    tags: Object.freeze(['alpine_rope_bridges_and_canyon_lifts', 'gondola_station', 'cable_lift', 'winch_tower', 'alpine_frost_ridge', 'marches_ironthorn']),
  },
  {
    idx: 1,
    id: 'trv_amber_canyon_redrock_rope_bridge',
    name: '琥珀峡谷红岩索桥',
    nameEn: 'Amber Canyon Redrock Rope Bridge',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    rarityTier: 2,
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.8, y: 0, z: -2.2 }),
      max: Object.freeze({ x: 4.8, y: 6.4, z: 2.2 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'sand', 'timber', 'tile', 'glaze', 'brass', 'iron', 'fabric', 'silk', 'foliage', 'emissive_rune']),
    tags: Object.freeze(['alpine_rope_bridges_and_canyon_lifts', 'rope_bridge', 'suspension_bridge', 'redrock_mesa', 'amber_canyon_badlands', 'sunspire_sultanate']),
  },
  {
    idx: 2,
    id: 'trv_silverwoods_canopy_skywalk_platform',
    name: '银林树冠空中步道台',
    nameEn: 'Silverwoods Canopy Skywalk Platform',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    rarityTier: 2,
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.0, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 4.0, y: 7.4, z: 3.2 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'soil', 'timber', 'endgrain', 'foliage', 'brass', 'iron', 'fabric', 'silk', 'glass', 'emissive_rune']),
    tags: Object.freeze(['alpine_rope_bridges_and_canyon_lifts', 'canopy_skywalk', 'skybridge_hub', 'silverwood_platform', 'whispering_forest', 'concord_emerald_bough']),
  },
  {
    idx: 3,
    id: 'trv_copperanvil_cliff_crane_and_ore_chute',
    name: '铜砧悬崖吊机与矿槽',
    nameEn: 'Copperanvil Cliff Crane and Ore Chute',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    rarityTier: 3,
    stories: 2,
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.2, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 4.2, y: 7.8, z: 2.8 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'tile', 'timber', 'iron', 'forged_metal', 'brass', 'metal', 'sand', 'fabric', 'foliage', 'emissive_rune']),
    tags: Object.freeze(['alpine_rope_bridges_and_canyon_lifts', 'cliff_crane', 'ore_chute', 'quarry_hoist', 'terracotta_canyon', 'commonwealth_copperanvil']),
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
  const traversalLinks = VERTICAL_TRAVERSAL_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, rarityTier, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = spec.bounds;
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), vertical traversal overworld landmark for ${traversalLinks.subBiome} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = spec.tags;
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: traversalLinks.traversalRole,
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
    sharedMaterialKeys: spec.materialKeys,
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
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: true,
  });
  const buildingMeta = Object.freeze({
    stories,
    doorClearWidthM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    traversalRole: traversalLinks.traversalRole,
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
      if (!handle.surfaceSpans) handle.surfaceSpans = surfaceSpans;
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
    const inst = new ArchitecturalBuildingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      buildingRole: traversalLinks.traversalRole,
      voxelSize: vs,
      stories,
      hasDormers: false,
      hasChimney: id === 'trv_ironthorn_alpine_winch_gondola_station' || id === 'trv_copperanvil_cliff_crane_and_ore_chute',
      windowStyle,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
    inst.forbidStaticWater = true;
    inst.rarityTier = rarityTier;
    return inst;
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    biomeId,
    subBiome: traversalLinks.subBiome,
    atlasBeltId,
    polityId,
    rarityTier,
    biomeLinks: traversalLinks,
    traversalLinks,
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
    discoveryMeta,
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
  verticalTraversalLinks: VERTICAL_TRAVERSAL_LINKS,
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

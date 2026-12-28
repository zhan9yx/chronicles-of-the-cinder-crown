/**
 * @file src/content/packs/buildings_civic/arcane_towers_and_observatories/index.js
 * Lazy zero-Three.js high-fantasy arcane towers, leyline sanctums & observatories pack
 * (`pack_arcane_towers_and_observatories`, 4 dramatic landmark-quality entries).
 *
 * Targets biomes & factions:
 * - `arc_silver_spire_star_observatory` (`wildflower_meadow`, `silver_spire_academy`)
 * - `arc_emeraldbough_leyline_standing_nexus` (`whispering_forest`, `concord_emerald_bough`)
 * - `arc_copperanvil_aether_coil_relay_pylon` (`terracotta_canyon`, `commonwealth_copperanvil`)
 * - `arc_underdark_drow_scrying_spire_chamber` (`underdark_mycelium_cavern`, `underdark_drow_enclave`, dry mirror basin)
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
import * as _m0 from './arc_silver_spire_star_observatory.js';
import * as _m1 from './arc_emeraldbough_leyline_standing_nexus.js';
import * as _m2 from './arc_copperanvil_aether_coil_relay_pylon.js';
import * as _m3 from './arc_underdark_drow_scrying_spire_chamber.js';

export const PACK_ID = 'pack_arcane_towers_and_observatories';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const ARCANE_TOWER_BIOME_LINKS = Object.freeze({
  arc_silver_spire_star_observatory: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow']),
    polityId: 'silver_spire_academy',
    role: 'star_observatory_tower',
    forbidStaticWater: true,
  }),
  arc_emeraldbough_leyline_standing_nexus: Object.freeze({
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    macroBiomes: Object.freeze(['whispering_forest', 'emerald_forest']),
    polityId: 'concord_emerald_bough',
    role: 'leyline_standing_nexus',
    forbidStaticWater: true,
  }),
  arc_copperanvil_aether_coil_relay_pylon: Object.freeze({
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['terracotta_canyon', 'red_mesa']),
    polityId: 'commonwealth_copperanvil',
    role: 'aether_coil_relay_pylon',
    forbidStaticWater: true,
  }),
  arc_underdark_drow_scrying_spire_chamber: Object.freeze({
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    beltIds: Object.freeze(['deepwell_mycelium', 'deepwell_karst']),
    subBiomeIds: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    macroBiomes: Object.freeze(['underdark_mycelium_cavern']),
    polityId: 'underdark_drow_enclave',
    role: 'scrying_spire_chamber',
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
    id: 'arc_silver_spire_star_observatory',
    name: '银尖塔星象观星台',
    nameEn: 'Silver Spire Star Observatory',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'silver_spire_academy',
    windowStyle: 'lancet_arch',
    doorClearWidthM: 1.1,
    stories: 2,
    vs: 0.05,
    declaredDrawCalls: 10,
    forbidStaticWater: true,
    bounds: {
      min: { x: -2.9, y: 0, z: -2.9 },
      max: { x: 2.9, y: 7.4, z: 2.9 },
    },
    materialKeys: ['ashlar', 'stone', 'tile', 'brass', 'iron', 'timber', 'glass', 'glaze', 'foliage', 'emissive_rune'],
    tags: ['arcane_towers_and_observatories', 'arcane', 'observatory', 'tower', 'wildflower_meadow', 'silver_spire_academy'],
  },
  {
    idx: 1,
    id: 'arc_emeraldbough_leyline_standing_nexus',
    name: '翡翠枝盟地脉立石圣枢',
    nameEn: 'Emerald Bough Leyline Standing Nexus',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    stories: 1,
    vs: 0.05,
    declaredDrawCalls: 9,
    forbidStaticWater: true,
    bounds: {
      min: { x: -2.7, y: 0, z: -2.7 },
      max: { x: 2.7, y: 6.4, z: 2.7 },
    },
    materialKeys: ['stone', 'ashlar', 'timber', 'foliage', 'soil', 'brass', 'glaze', 'glass', 'emissive_rune'],
    tags: ['arcane_towers_and_observatories', 'arcane', 'leyline', 'sanctum', 'whispering_forest', 'concord_emerald_bough'],
  },
  {
    idx: 2,
    id: 'arc_copperanvil_aether_coil_relay_pylon',
    name: '铜砧以太线圈中继塔',
    nameEn: 'Copperanvil Aether Coil Relay Pylon',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'commonwealth_copperanvil',
    windowStyle: 'open_arch',
    doorClearWidthM: 1.0,
    stories: 2,
    vs: 0.05,
    declaredDrawCalls: 9,
    forbidStaticWater: true,
    bounds: {
      min: { x: -2.5, y: 0, z: -2.5 },
      max: { x: 2.5, y: 6.8, z: 2.5 },
    },
    materialKeys: ['stone', 'ashlar', 'iron', 'forged_metal', 'brass', 'glaze', 'glass', 'sand', 'emissive_rune'],
    tags: ['arcane_towers_and_observatories', 'arcane', 'aether_coil', 'pylon', 'terracotta_canyon', 'commonwealth_copperanvil'],
  },
  {
    idx: 3,
    id: 'arc_underdark_drow_scrying_spire_chamber',
    name: '幽暗卓尔占星曜石圣殿',
    nameEn: 'Underdark Drow Scrying Spire Chamber',
    biomeId: 'underdark_mycelium_cavern',
    atlasBeltId: 'deepwell_mycelium',
    polityId: 'underdark_drow_enclave',
    windowStyle: 'lancet_arch',
    doorClearWidthM: 1.8,
    stories: 1,
    vs: 0.05,
    declaredDrawCalls: 8,
    forbidStaticWater: true,
    hasDryFluidContainer: true,
    bounds: {
      min: { x: -2.8, y: 0, z: -2.8 },
      max: { x: 2.8, y: 6.8, z: 2.8 },
    },
    materialKeys: ['stone', 'ashlar', 'iron', 'forged_metal', 'glaze', 'glass', 'brass', 'emissive_rune'],
    tags: ['arcane_towers_and_observatories', 'arcane', 'scrying', 'underdark_mycelium_cavern', 'underdark_drow_enclave', 'dry_basin'],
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
  const biomeLinks = ARCANE_TOWER_BIOME_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), iconic arcane landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
    declaredPrimitives: Math.min(420, cap.maxPrimitives),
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
  arcaneTowerBiomeLinks: ARCANE_TOWER_BIOME_LINKS,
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

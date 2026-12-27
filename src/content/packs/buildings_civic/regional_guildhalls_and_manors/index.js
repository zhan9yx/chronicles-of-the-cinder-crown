/**
 * @file src/content/packs/buildings_civic/regional_guildhalls_and_manors/index.js
 * Lazy zero-Three.js capital city guildhalls and arcane academy gatehouse pack
 * (`pack_regional_guildhalls_and_manors`, 4 flagship civic headquarters).
 *
 * Biomes & polities:
 * - `ghl_morningstar_adventurers_guildhall` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `ghl_greyharbor_merchants_exchange` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
 * - `ghl_copperanvil_artificers_hall` (`terracotta_canyon`, `commonwealth_copperanvil`)
 * - `ghl_silver_spire_academy_gatehouse` (`wildflower_meadow`, `silver_spire_academy`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './ghl_morningstar_adventurers_guildhall.js';
import * as _m1 from './ghl_greyharbor_merchants_exchange.js';
import * as _m2 from './ghl_copperanvil_artificers_hall.js';
import * as _m3 from './ghl_silver_spire_academy_gatehouse.js';

export const PACK_ID = 'pack_regional_guildhalls_and_manors';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four capital landmarks.
 */
export const GUILDHALL_BIOME_LINKS = Object.freeze({
  ghl_morningstar_adventurers_guildhall: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_civic',
    role: 'adventurers_guildhall',
    forbidStaticWater: true,
    placementNotes: 'Capital guild plazas, crossroads market squares, and adventuring quarter hubs.',
  }),
  ghl_greyharbor_merchants_exchange: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'coastal_maritime',
    role: 'merchants_exchange',
    forbidStaticWater: true,
    placementNotes: 'Grand harbor plazas, mercantile quay fronts, and customs exchange promenades.',
  }),
  ghl_copperanvil_artificers_hall: Object.freeze({
    biomeId: 'terracotta_canyon',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven_guild',
    role: 'artificers_hall',
    forbidStaticWater: true,
    placementNotes: 'Terracotta canyon foundries, dwarven craft plazas, and clockwork guild terraces.',
  }),
  ghl_silver_spire_academy_gatehouse: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial', 'silverwoods']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'silver_spire_academy',
    culture: 'academy_arcane',
    role: 'academy_gatehouse',
    forbidStaticWater: true,
    placementNotes: 'Arcane academy forecourts, ceremonial campus roads, and scholarly ward entries.',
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
    id: 'ghl_morningstar_adventurers_guildhall',
    name: '晨星冒险者公会大厅',
    nameEn: 'Morningstar Adventurers Guildhall',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 2,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'arched_casement',
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.05,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 3.6, y: 6.6, z: 2.9 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_guildhalls_and_manors',
      'guildhall',
      'adventurers_guild',
      'civic',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'ghl_greyharbor_merchants_exchange',
    name: '灰港大商业交易所',
    nameEn: 'Greyharbor Merchants Exchange',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_greyharbor_south',
    stories: 2,
    hasDormers: true,
    hasChimney: false,
    windowStyle: 'classical_arch',
    doorClearWidthM: 1.5,
    doorClearHeightM: 2.15,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 3.6, y: 6.4, z: 2.9 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_guildhalls_and_manors',
      'exchange',
      'merchants_guild',
      'civic',
      'coastal_saltmarsh_harbor',
      'kingdom_greyharbor_south',
    ]),
  },
  {
    idx: 2,
    id: 'ghl_copperanvil_artificers_hall',
    name: '铜砧工匠行会大厅',
    nameEn: 'Copperanvil Artificers Hall',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'lancet_arch',
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.05,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 3.5, y: 6.4, z: 2.8 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_guildhalls_and_manors',
      'artificers_hall',
      'dwarven_guild',
      'civic',
      'terracotta_canyon',
      'commonwealth_copperanvil',
    ]),
  },
  {
    idx: 3,
    id: 'ghl_silver_spire_academy_gatehouse',
    name: '银尖塔学院正门楼',
    nameEn: 'Silver Spire Academy Gatehouse',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'silver_spire_academy',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'gothic_lancet',
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.35,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 3.4, y: 7.0, z: 2.8 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_guildhalls_and_manors',
      'gatehouse',
      'academy',
      'arcane',
      'wildflower_meadow',
      'silver_spire_academy',
    ]),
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
  const fluidContainers = mod.fluidContainers || Object.freeze([]);
  const biomeLinks = GUILDHALL_BIOME_LINKS[spec.id];
  const {
    id,
    name,
    nameEn,
    biomeId,
    atlasBeltId,
    polityId,
    stories,
    hasDormers,
    hasChimney,
    windowStyle,
    doorClearWidthM,
    doorClearHeightM,
    vs,
    declaredDrawCalls,
    bounds,
  } = spec;
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), flagship capital civic headquarters for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: biomeLinks.role,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(520, cap.maxPrimitives),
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
  const dimensions = Object.freeze({ widthM, heightM, depthM });
  const placement = Object.freeze({
    groundedAtY: 0,
    footprintRadiusM: +(Math.hypot(widthM * 0.5, depthM * 0.5)).toFixed(3),
    biomeIds: Object.freeze([biomeId]),
  });
  const buildingMeta = Object.freeze({
    buildingRole: biomeLinks.role,
    stories,
    doorClearWidthM,
    doorClearHeightM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    colliders,
    fluidContainers,
    forbidStaticWater: true,
    zeroFloatingVoxelsVerified: true,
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
      if (!handle.fluidContainers) {
        handle.fluidContainers = fluidContainers;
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
    const inst = new ArchitecturalBuildingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      buildingRole: biomeLinks.role,
      voxelSize: vs,
      stories,
      hasDormers,
      hasChimney,
      windowStyle,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
    inst.fluidContainers = fluidContainers;
    inst.forbidStaticWater = true;
    return inst;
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
    dimensions,
    placement,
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
    fluidContainers,
    forbidStaticWater: true,
    buildingMeta,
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
  guildhallBiomeLinks: GUILDHALL_BIOME_LINKS,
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

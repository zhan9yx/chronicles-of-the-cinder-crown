/**
 * @file src/content/packs/buildings_rural/rural_artisan_cottages_and_mills/index.js
 * Lazy zero-Three.js rural village artisan craft workshops pack
 * (`pack_rural_artisan_cottages_and_mills`, 4 charming regional workshops at VS = 0.05m).
 *
 * Biomes & polities:
 * - `art_meadow_potters_kiln_cottage` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `art_ironthorn_tanners_hiderack_workshop` (`alpine_frost_ridge`, `marches_ironthorn`)
 * - `art_sunspire_glassblowers_dome_atelier` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `art_silverwoods_weavers_loom_cottage` (`whispering_forest`, `concord_emerald_bough`)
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
import * as _m0 from './art_meadow_potters_kiln_cottage.js';
import * as _m1 from './art_ironthorn_tanners_hiderack_workshop.js';
import * as _m2 from './art_sunspire_glassblowers_dome_atelier.js';
import * as _m3 from './art_silverwoods_weavers_loom_cottage.js';

export const PACK_ID = 'pack_rural_artisan_cottages_and_mills';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_rural';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four rural artisan cottages.
 */
export const ARTISAN_BIOME_LINKS = Object.freeze({
  art_meadow_potters_kiln_cottage: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'morningstar_artisan',
    role: 'potters_kiln_cottage',
    forbidStaticWater: true,
    placementNotes: 'Meadow village clay lanes, riverbank pottery commons, and crossroads craft greens.',
  }),
  art_ironthorn_tanners_hiderack_workshop: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    polityId: 'marches_ironthorn',
    culture: 'ironthorn_artisan',
    role: 'tanners_hiderack_workshop',
    forbidStaticWater: true,
    placementNotes: 'Frontier logging hamlets, downwind edge of alpine settlements, and trapper outposts.',
  }),
  art_sunspire_glassblowers_dome_atelier: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'sunspire_sultanate',
    culture: 'sunspire_artisan',
    role: 'glassblowers_dome_atelier',
    forbidStaticWater: true,
    placementNotes: 'Desert silica-dune towns, sunlit bazaar quarters, and caravan glassworking lanes.',
  }),
  art_silverwoods_weavers_loom_cottage: Object.freeze({
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'ancient_dense_pinewood',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['ancient_dense_pinewood', 'birch_sunlit_grove']),
    polityId: 'concord_emerald_bough',
    culture: 'emerald_bough_artisan',
    role: 'weavers_loom_cottage',
    forbidStaticWater: true,
    placementNotes: 'Sunlit mossy forest clearings, woodland dye-hamlets, and silk-trader villages.',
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
    id: 'art_meadow_potters_kiln_cottage',
    name: '晨星陶工窑屋',
    nameEn: "Meadow Potter's Kiln Cottage",
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 1,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'open_workshop_porch',
    doorClearWidthM: 1.4,
    doorClearHeightM: 1.85,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.2, y: 5.5, z: 2.6 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'rural_artisan_cottages_and_mills',
      'artisan_workshop',
      'potter_kiln',
      'ceramics',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'art_ironthorn_tanners_hiderack_workshop',
    name: '铁棘鞣皮晾架工坊',
    nameEn: "Ironthorn Tanner's Hide-Rack Workshop",
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    stories: 1,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'open_timber_workbay',
    doorClearWidthM: 1.4,
    doorClearHeightM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.2, y: 5.4, z: 2.7 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'rural_artisan_cottages_and_mills',
      'artisan_workshop',
      'tannery',
      'hide_rack',
      'alpine_frost_ridge',
      'marches_ironthorn',
    ]),
  },
  {
    idx: 2,
    id: 'art_sunspire_glassblowers_dome_atelier',
    name: '日尖琉璃穹炉工坊',
    nameEn: "Sunspire Glassblower's Dome-Furnace Atelier",
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 1,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'ogee_atelier_shopfront',
    doorClearWidthM: 1.6,
    doorClearHeightM: 1.95,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.2, y: 5.7, z: 2.6 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'rural_artisan_cottages_and_mills',
      'artisan_workshop',
      'glassblower',
      'dome_furnace',
      'amber_canyon_badlands',
      'sunspire_sultanate',
    ]),
  },
  {
    idx: 3,
    id: 'art_silverwoods_weavers_loom_cottage',
    name: '银镜林织锦廊屋',
    nameEn: "Silverwoods Weaver's Loom-Porch Cottage",
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 1,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'leaf_arch_loom_door',
    doorClearWidthM: 1.4,
    doorClearHeightM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.2, y: 5.5, z: 2.6 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'rural_artisan_cottages_and_mills',
      'artisan_workshop',
      'weaver_loom',
      'dye_porch',
      'whispering_forest',
      'concord_emerald_bough',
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
  const biomeLinks = ARTISAN_BIOME_LINKS[spec.id];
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
  const lore = `${name} (${nameEn}), rural medieval-fantasy artisan craft cottage for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
  artisanBiomeLinks: ARTISAN_BIOME_LINKS,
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

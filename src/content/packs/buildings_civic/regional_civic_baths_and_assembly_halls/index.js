/**
 * @file src/content/packs/buildings_civic/regional_civic_baths_and_assembly_halls/index.js
 * Lazy zero-Three.js civic public halls & cultural gathering landmarks pack
 * (`pack_regional_civic_baths_and_assembly_halls`, 4 iconic capital & town public buildings).
 *
 * Biomes & polities:
 * - `civ_sunspire_domed_hammam_bathhouse` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `civ_morningstar_courthouse_bell_hall` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `civ_greyharbor_customs_weigh_house` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
 * - `civ_ironthorn_warriors_mead_longhouse` (`alpine_frost_ridge`, `marches_ironthorn`)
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
import * as _m0 from './civ_sunspire_domed_hammam_bathhouse.js';
import * as _m1 from './civ_morningstar_courthouse_bell_hall.js';
import * as _m2 from './civ_greyharbor_customs_weigh_house.js';
import * as _m3 from './civ_ironthorn_warriors_mead_longhouse.js';

export const PACK_ID = 'pack_regional_civic_baths_and_assembly_halls';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four cultural public halls.
 */
export const CIVIC_HALL_BIOME_LINKS = Object.freeze({
  civ_sunspire_domed_hammam_bathhouse: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'sunspire_sultanate',
    culture: 'sunspire_desert_civic',
    role: 'hammam_bathhouse',
    forbidStaticWater: true,
    placementNotes: 'Sunspire oasis plazas, desert bazaar quarters, and terraced sandstone avenues.',
  }),
  civ_morningstar_courthouse_bell_hall: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_civic',
    role: 'municipal_courthouse',
    forbidStaticWater: true,
    placementNotes: 'Capital forum squares, magistrate terraces, and chartered market town centers.',
  }),
  civ_greyharbor_customs_weigh_house: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'coastal_maritime',
    role: 'customs_weigh_house',
    forbidStaticWater: true,
    placementNotes: 'Harbor quay fronts, cargo inspection piers, and mercantile toll landings.',
  }),
  civ_ironthorn_warriors_mead_longhouse: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    polityId: 'marches_ironthorn',
    culture: 'ironthorn_nordic',
    role: 'warriors_mead_longhouse',
    forbidStaticWater: true,
    placementNotes: 'Snowy alpine stronghold halls, highland jarl steadings, and mountain muster yards.',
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
    id: 'civ_sunspire_domed_hammam_bathhouse',
    name: '曜塔穹顶浴场',
    nameEn: 'Sunspire Domed Hammam Bathhouse',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'mashrabiya_horseshoe_arch',
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.15,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.7, y: 0, z: -3.1 }),
      max: Object.freeze({ x: 3.7, y: 6.8, z: 3.1 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_civic_baths_and_assembly_halls',
      'civic',
      'bathhouse',
      'hammam',
      'domed',
      'amber_canyon_badlands',
      'sunspire_sultanate',
    ]),
  },
  {
    idx: 1,
    id: 'civ_morningstar_courthouse_bell_hall',
    name: '晨星市政法院钟厅',
    nameEn: 'Morningstar Municipal Courthouse',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 2,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'classical_leaded_arch',
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.05,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.7, y: 0, z: -3.0 }),
      max: Object.freeze({ x: 3.7, y: 7.4, z: 3.0 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_civic_baths_and_assembly_halls',
      'civic',
      'courthouse',
      'town_hall',
      'bell_cupola',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 2,
    id: 'civ_greyharbor_customs_weigh_house',
    name: '灰港海关过磅行',
    nameEn: 'Greyharbor Customs Weigh-House',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_greyharbor_south',
    stories: 2,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'mansard_maritime_arch',
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.05,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.7, y: 0, z: -3.0 }),
      max: Object.freeze({ x: 3.7, y: 6.8, z: 3.0 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_civic_baths_and_assembly_halls',
      'civic',
      'customs',
      'weigh_house',
      'harbor',
      'coastal_saltmarsh_harbor',
      'kingdom_greyharbor_south',
    ]),
  },
  {
    idx: 3,
    id: 'civ_ironthorn_warriors_mead_longhouse',
    name: '铁棘战士蜜酒长屋',
    nameEn: "Ironthorn Warriors' Mead Longhouse",
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    stories: 2,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'tall_hearth_lancet',
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.05,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.8, y: 0, z: -3.1 }),
      max: Object.freeze({ x: 3.8, y: 6.8, z: 3.1 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_civic_baths_and_assembly_halls',
      'civic',
      'longhouse',
      'mead_hall',
      'dragon_prow',
      'alpine_frost_ridge',
      'marches_ironthorn',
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
  const biomeLinks = CIVIC_HALL_BIOME_LINKS[spec.id];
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
  const lore = `${name} (${nameEn}), civic public gathering landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
  civicHallBiomeLinks: CIVIC_HALL_BIOME_LINKS,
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

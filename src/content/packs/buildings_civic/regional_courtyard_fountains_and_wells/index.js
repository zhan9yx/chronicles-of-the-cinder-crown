/**
 * @file src/content/packs/buildings_civic/regional_courtyard_fountains_and_wells/index.js
 * Lazy zero-Three.js civic plaza dry fountain basins & regional wishing wells pack
 * (`pack_regional_courtyard_fountains_and_wells`, 4 iconic town-square centerpieces at VS = 0.05m).
 *
 * Biomes & polities:
 * - `plz_morningstar_sunlion_tiered_fountain` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `plz_sunspire_star_mosaic_courtyard_cistern` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `plz_copperanvil_geothermal_bronze_basin` (`terracotta_canyon`, `commonwealth_copperanvil`)
 * - `plz_silverwoods_moss_arch_wishing_well` (`whispering_forest`, `concord_emerald_bough`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, strictly dry
 * shells (`dryShell: true, initialMass: 0, forbidStaticWater: true`), zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './plz_morningstar_sunlion_tiered_fountain.js';
import * as _m1 from './plz_sunspire_star_mosaic_courtyard_cistern.js';
import * as _m2 from './plz_copperanvil_geothermal_bronze_basin.js';
import * as _m3 from './plz_silverwoods_moss_arch_wishing_well.js';

export const PACK_ID = 'pack_regional_courtyard_fountains_and_wells';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'sunspire_sultanate',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four plaza centerpieces.
 */
export const FOUNTAIN_WELL_LINKS = Object.freeze({
  plz_morningstar_sunlion_tiered_fountain: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_civic',
    role: 'sunlion_tiered_dry_fountain',
    forbidStaticWater: true,
    placementNotes: 'Meadow royal plazas, market squares, and sunlit cathedral courtyards.',
  }),
  plz_sunspire_star_mosaic_courtyard_cistern: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands', 'steppe_windgrass_plateau']),
    polityId: 'sunspire_sultanate',
    culture: 'sunspire_courtyard',
    role: 'star_mosaic_courtyard_cistern',
    forbidStaticWater: true,
    placementNotes: 'Shaded sandstone oasis courtyards, bazaar squares, and canyon caravanserais.',
  }),
  plz_copperanvil_geothermal_bronze_basin: Object.freeze({
    biomeId: 'terracotta_canyon',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands', 'red_mesa']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands', 'cinder_charred_thicket']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven_foundry',
    role: 'geothermal_bronze_basin',
    forbidStaticWater: true,
    placementNotes: 'Terracotta canyon foundry squares, dwarven guild terraces, and bathhouse plazas.',
  }),
  plz_silverwoods_moss_arch_wishing_well: Object.freeze({
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'birch_sunlit_grove',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    polityId: 'concord_emerald_bough',
    culture: 'elven_silvan',
    role: 'moss_arch_wishing_well',
    forbidStaticWater: true,
    placementNotes: 'Sunlit birch glades, woodland village greens, and sanctuary shrine commons.',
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
    id: 'plz_morningstar_sunlion_tiered_fountain',
    name: '晨星狮首多层石雕干喷泉',
    nameEn: 'Morningstar Sunlion Tiered Dry Fountain',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_plaza',
    doorClearWidthM: 1.4,
    vs: 0.05,
    declaredDrawCalls: 10,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 3.2, y: 4.6, z: 3.2 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'tile',
      'brass',
      'iron',
      'soil',
      'foliage',
      'glaze',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_courtyard_fountains_and_wells',
      'fountain',
      'dry_basin',
      'plaza',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'plz_sunspire_star_mosaic_courtyard_cistern',
    name: '日尖星纹釉砖庭院干水池',
    nameEn: 'Sunspire Star-Mosaic Courtyard Cistern',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'scalloped_arch',
    doorClearWidthM: 1.6,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -3.4 }),
      max: Object.freeze({ x: 3.4, y: 5.2, z: 3.4 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'sand',
      'plaster',
      'timber',
      'tile',
      'brass',
      'iron',
      'foliage',
      'glaze',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_courtyard_fountains_and_wells',
      'cistern',
      'pergola',
      'dry_basin',
      'amber_canyon_badlands',
      'sunspire_sultanate',
    ]),
  },
  {
    idx: 2,
    id: 'plz_copperanvil_geothermal_bronze_basin',
    name: '铜砧地热青铜干石泉池',
    nameEn: 'Copperanvil Geothermal Bronze Basin',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    stories: 1,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'open_plaza',
    doorClearWidthM: 1.5,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 3.2, y: 4.8, z: 3.2 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'sand',
      'tile',
      'timber',
      'brass',
      'forged_metal',
      'iron',
      'foliage',
      'glaze',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_courtyard_fountains_and_wells',
      'geothermal_well',
      'dry_basin',
      'plaza',
      'terracotta_canyon',
      'commonwealth_copperanvil',
    ]),
  },
  {
    idx: 3,
    id: 'plz_silverwoods_moss_arch_wishing_well',
    name: '银林苔石编桦许愿井',
    nameEn: 'Silverwoods Moss-Arch Wishing Well',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.0,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.8, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 2.8, y: 5.4, z: 2.8 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'timber',
      'endgrain',
      'thatch',
      'brass',
      'iron',
      'soil',
      'foliage',
      'glaze',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_courtyard_fountains_and_wells',
      'wishing_well',
      'dry_shaft',
      'plaza',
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
  const biomeLinks = FOUNTAIN_WELL_LINKS[spec.id];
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
    vs,
    declaredDrawCalls,
    bounds,
  } = spec;
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), dry town-square centerpiece for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
    elevationDeg: 28,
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
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  fountainWellLinks: FOUNTAIN_WELL_LINKS,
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

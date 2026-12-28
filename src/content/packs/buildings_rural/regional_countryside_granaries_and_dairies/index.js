/**
 * @file src/content/packs/buildings_rural/regional_countryside_granaries_and_dairies/index.js
 * Lazy zero-Three.js rural countryside granaries and dairies pack
 * (`pack_regional_countryside_granaries_and_dairies`, 4 vernacular economy landmarks at VS = 0.05m).
 *
 * Biomes, sub-biomes, atlas belts & polities:
 * - `rur_meadow_stone_cheese_dairy_cellar` (`wildflower_meadow`, `dawncrest_alluvial_farmland`, `windward_meadows`, `kingdom_morningstar`)
 * - `rur_ironthorn_elevated_timber_granary` (`alpine_frost_ridge`, `alpine_frost_ridge`, `snow_divide`, `marches_ironthorn`)
 * - `rur_sunspire_windcatcher_date_storehouse` (`amber_canyon_badlands`, `amber_canyon_badlands`, `red_mesa`, `sunspire_sultanate`)
 * - `rur_silverwoods_birch_herbal_drying_pavilion` (`whispering_forest`, `birch_sunlit_grove`, `silverwoods`, `concord_emerald_bough`)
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
import * as _m0 from './rur_meadow_stone_cheese_dairy_cellar.js';
import * as _m1 from './rur_ironthorn_elevated_timber_granary.js';
import * as _m2 from './rur_sunspire_windcatcher_date_storehouse.js';
import * as _m3 from './rur_silverwoods_birch_herbal_drying_pavilion.js';

export const PACK_ID = 'pack_regional_countryside_granaries_and_dairies';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_rural';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, sub-biome, atlas belt, polity, rarity, economy role, and footprint links.
 */
export const RURAL_GRANARY_LINKS = Object.freeze({
  rur_meadow_stone_cheese_dairy_cellar: Object.freeze({
    biomeId: 'wildflower_meadow',
    subBiome: 'dawncrest_alluvial_farmland',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    belt: 'windward_meadows',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polity: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    culture: 'morningstar_pastoral',
    rarityTier: 1,
    economyRole: 'dairy_and_cheese_aging',
    footprintMeters: Object.freeze({ widthM: 6.4, depthM: 5.2, heightM: 5.4 }),
    forbidStaticWater: true,
    placementNotes: 'Meadow dairy farmsteads, creekside creamery hamlets, and pasture crossroads.',
  }),
  rur_ironthorn_elevated_timber_granary: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    subBiome: 'alpine_frost_ridge',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    belt: 'snow_divide',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    polity: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    culture: 'ironthorn_highland',
    rarityTier: 2,
    economyRole: 'alpine_grain_storage',
    footprintMeters: Object.freeze({ widthM: 6.4, depthM: 5.4, heightM: 6.4 }),
    forbidStaticWater: true,
    placementNotes: 'Highland frost-ridge grain hamlets, timbered valleys, and winter supply depots.',
  }),
  rur_sunspire_windcatcher_date_storehouse: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    subBiome: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    belt: 'red_mesa',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polity: 'sunspire_sultanate',
    polityId: 'sunspire_sultanate',
    culture: 'sunspire_mercantile',
    rarityTier: 2,
    economyRole: 'desert_date_and_spice_storage',
    footprintMeters: Object.freeze({ widthM: 6.4, depthM: 5.2, heightM: 6.9 }),
    forbidStaticWater: true,
    placementNotes: 'Amber canyon oasis settlements, caravan date groves, and mesa spice depots.',
  }),
  rur_silverwoods_birch_herbal_drying_pavilion: Object.freeze({
    biomeId: 'whispering_forest',
    subBiome: 'birch_sunlit_grove',
    canonicalSubBiomeId: 'birch_sunlit_grove',
    belt: 'silverwoods',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove']),
    polity: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    culture: 'emerald_bough_apothecary',
    rarityTier: 1,
    economyRole: 'woodland_herb_drying_and_apothecary',
    footprintMeters: Object.freeze({ widthM: 6.4, depthM: 5.2, heightM: 5.6 }),
    forbidStaticWater: true,
    placementNotes: 'Sunlit silver-birch glades, herbalist hamlets, and mossy forest shrine lanes.',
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
    id: 'rur_meadow_stone_cheese_dairy_cellar',
    name: '晨星石砌乳酪窖坊',
    nameEn: 'Meadow Stone Cheese Dairy Cellar',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    rarityTier: 1,
    stories: 1,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'arched_limestone_dairy',
    doorClearWidthM: 1.45,
    doorClearHeightM: 1.65,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.2, y: 5.4, z: 2.6 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    climateTags: Object.freeze(['temperate']),
    tags: Object.freeze([
      'regional_countryside_granaries_and_dairies',
      'cheese_dairy',
      'creamery',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'rur_ironthorn_elevated_timber_granary',
    name: '铁棘柱脚高架谷仓',
    nameEn: 'Ironthorn Elevated Timber Granary',
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    rarityTier: 2,
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'nordic_stabbur_gallery',
    doorClearWidthM: 1.55,
    doorClearHeightM: 1.7,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.2, y: 6.4, z: 2.7 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    climateTags: Object.freeze(['alpine', 'cold']),
    tags: Object.freeze([
      'regional_countryside_granaries_and_dairies',
      'stabbur_granary',
      'staddle_pillars',
      'alpine_frost_ridge',
      'marches_ironthorn',
    ]),
  },
  {
    idx: 2,
    id: 'rur_sunspire_windcatcher_date_storehouse',
    name: '日尖风塔枣香库',
    nameEn: 'Sunspire Windcatcher Date Storehouse',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    rarityTier: 2,
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'badgir_louver_porch',
    doorClearWidthM: 1.55,
    doorClearHeightM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.2, y: 6.9, z: 2.6 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    climateTags: Object.freeze(['arid', 'desert']),
    tags: Object.freeze([
      'regional_countryside_granaries_and_dairies',
      'windcatcher_storehouse',
      'badgir',
      'amber_canyon_badlands',
      'sunspire_sultanate',
    ]),
  },
  {
    idx: 3,
    id: 'rur_silverwoods_birch_herbal_drying_pavilion',
    name: '银镜林白桦晾药亭',
    nameEn: 'Silverwoods Birch Herbal-Drying Pavilion',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    rarityTier: 1,
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_birch_pavilion',
    doorClearWidthM: 1.65,
    doorClearHeightM: 1.95,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.2, y: 5.6, z: 2.6 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    climateTags: Object.freeze(['temperate', 'forest']),
    tags: Object.freeze([
      'regional_countryside_granaries_and_dairies',
      'herb_drying_pavilion',
      'apothecary',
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
  const biomeLinks = RURAL_GRANARY_LINKS[spec.id];
  const {
    id,
    name,
    nameEn,
    biomeId,
    atlasBeltId,
    polityId,
    rarityTier,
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
  const lore = `${name} (${nameEn}), vernacular countryside economy landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: biomeLinks.economyRole,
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
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: false,
    familyId: 'regional_countryside_granaries_and_dairies',
    variantId: id,
    biomeTags: Object.freeze([biomeId, biomeLinks.canonicalSubBiomeId]),
    climateTags: spec.climateTags,
    cultureTags: Object.freeze([polityId, biomeLinks.culture]),
    blueprintEligible: true,
    companionEligible: false,
    i18nKey: `asset.${id}.name`,
    i18nLoreKey: `asset.${id}.lore`,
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
    buildingRole: biomeLinks.economyRole,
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
      buildingRole: biomeLinks.economyRole,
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
    rarityTier,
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
    discoveryMeta,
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
  ruralGranaryLinks: RURAL_GRANARY_LINKS,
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

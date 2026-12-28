/**
 * @file src/content/packs/flora/alpine_cinder_and_steppe_rare_flora/index.js
 * Lazy zero-Three.js alpine, volcanic-ash, amber-canyon, wildflower-meadow, and
 * windswept steppe rare botanical landmark pack
 * (`pack_alpine_cinder_and_steppe_rare_flora`, 5 BiomeAndLandformBase entries).
 *
 * Exports `RARE_BIOME_FLORA_LINKS`, `ENTRIES`, `entries`, `pack`, and default.
 * Pure data only: zero Three.js imports, explicit canonical semantic materials,
 * zero static fluids, zero fallback solid types, drawCalls <= 8,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { VOXEL_SIZE_METERS } from './rareFloraHelpers.js';
import {
  ALPINE_FROSTLOTUS_ID,
  CINDER_EMBERCAP_ID,
  buildAlpineFrostlotusIceBloomCluster,
  buildCinderEmbercapBasaltFernGrove,
} from './alpineCinderFlora.js';
import {
  CANYON_AGAVE_ARCH_ID,
  MEADOW_SUNFLOWER_HEDGE_ID,
  STEPPE_SAGE_CAIRN_ID,
  buildCanyonGoldenAgaveAndSunbloomArch,
  buildMeadowGiantSunflowerAndBerryHedge,
  buildSteppeWindsweptSilverSageCairn,
} from './canyonMeadowSteppeFlora.js';

export const PACK_ID = 'pack_alpine_cinder_and_steppe_rare_flora';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'flora';

export const POLITY_IDS = Object.freeze([
  'marches_ironthorn',
  'cinder_abyss',
  'sunspire_sultanate',
  'kingdom_morningstar',
  'commonwealth_copperanvil',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['BiomeAndLandformBase']);

const CATEGORY = 'flora';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  [ALPINE_FROSTLOTUS_ID]: buildAlpineFrostlotusIceBloomCluster,
  [CINDER_EMBERCAP_ID]: buildCinderEmbercapBasaltFernGrove,
  [CANYON_AGAVE_ARCH_ID]: buildCanyonGoldenAgaveAndSunbloomArch,
  [MEADOW_SUNFLOWER_HEDGE_ID]: buildMeadowGiantSunflowerAndBerryHedge,
  [STEPPE_SAGE_CAIRN_ID]: buildSteppeWindsweptSilverSageCairn,
});

export const RARE_BIOME_FLORA_LINKS = Object.freeze({
  [ALPINE_FROSTLOTUS_ID]: Object.freeze({
    subBiome: 'alpine_frost_ridge',
    targetSubBiomes: Object.freeze(['alpine_frost_ridge']),
    macroBiome: 'highland_alpine',
    polity: 'marches_ironthorn',
    belt: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'alpine_frost_ridge']),
    rarityTier: 3,
    ecologicalRole: 'alpine_scree_glacial_lotus_beacon',
    footprintMeters: Object.freeze({ x: 4.5, y: 3.2, z: 3.9 }),
    accentLuminescence: Object.freeze(['pale_cyan']),
    forbidStaticWater: true,
    silhouetteRole: 'snow_granite_crag_with_ice_lotus_and_krummholz_pine',
  }),
  [CINDER_EMBERCAP_ID]: Object.freeze({
    subBiome: 'volcanic_ashfall',
    targetSubBiomes: Object.freeze(['volcanic_ashfall']),
    macroBiome: 'volcanic_ash',
    polity: 'cinder_abyss',
    belt: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands', 'volcanic_ashfall']),
    rarityTier: 4,
    ecologicalRole: 'volcanic_basalt_geothermal_fern_beacon',
    footprintMeters: Object.freeze({ x: 4.8, y: 3.4, z: 4.3 }),
    accentLuminescence: Object.freeze(['ember_amber']),
    forbidStaticWater: true,
    silhouetteRole: 'hex_basalt_columns_with_crimson_obsidian_ferns_and_ember_pods',
  }),
  [CANYON_AGAVE_ARCH_ID]: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    targetSubBiomes: Object.freeze(['amber_canyon_badlands']),
    macroBiome: 'sunscorched_desert',
    polity: 'sunspire_sultanate',
    belt: 'red_mesa',
    beltIds: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    rarityTier: 2,
    ecologicalRole: 'desert_canyon_arch_succulent_landmark',
    footprintMeters: Object.freeze({ x: 5.0, y: 4.6, z: 3.6 }),
    forbidStaticWater: true,
    silhouetteRole: 'eroded_sandstone_arch_with_agave_rosettes_and_candle_stalks',
  }),
  [MEADOW_SUNFLOWER_HEDGE_ID]: Object.freeze({
    subBiome: 'wildflower_meadow',
    targetSubBiomes: Object.freeze(['wildflower_meadow']),
    macroBiome: 'temperate_meadow',
    polity: 'kingdom_morningstar',
    belt: 'sunlit_pastures',
    beltIds: Object.freeze(['wildflower_meadow', 'sunlit_pastures']),
    rarityTier: 1,
    ecologicalRole: 'meadow_pollinator_hedge_and_sunflower_cluster',
    footprintMeters: Object.freeze({ x: 4.7, y: 4.4, z: 3.9 }),
    forbidStaticWater: true,
    silhouetteRole: 'mossy_meadow_stones_with_giant_sunflowers_and_bramble_hedge',
  }),
  [STEPPE_SAGE_CAIRN_ID]: Object.freeze({
    subBiome: 'terracotta_canyon',
    targetSubBiomes: Object.freeze(['terracotta_canyon']),
    macroBiome: 'highland_steppe',
    polity: 'commonwealth_copperanvil',
    belt: 'terracotta_canyon',
    beltIds: Object.freeze(['terracotta_canyon', 'red_mesa']),
    rarityTier: 2,
    ecologicalRole: 'steppe_windswept_trail_cairn_and_sage_shelter',
    footprintMeters: Object.freeze({ x: 4.3, y: 3.1, z: 4.1 }),
    accentLuminescence: Object.freeze(['amber_resin']),
    forbidStaticWater: true,
    silhouetteRole: 'stacked_limestone_cairn_with_juniper_sage_and_feather_grass',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: ALPINE_FROSTLOTUS_ID,
    name: '高山霜莲冰晶花簇',
    nameEn: 'Alpine Frostlotus Ice Bloom Cluster',
    subGroup: 'alpine_frost_ridge',
    climateTag: 'highland_alpine',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.25, y: 0, z: -1.95 },
      max: { x: 2.25, y: 3.2, z: 1.95 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'foliage', 'glass', 'ice', 'snow', 'stone', 'timber'],
  },
  {
    id: CINDER_EMBERCAP_ID,
    name: '烬冠玄武火蕨菌丛',
    nameEn: 'Cinder Embercap Basalt Fern Grove',
    subGroup: 'volcanic_ashfall',
    climateTag: 'volcanic_ashfall',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.4, y: 0, z: -2.15 },
      max: { x: 2.4, y: 3.4, z: 2.15 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'foliage', 'glaze', 'sand', 'stone', 'timber'],
  },
  {
    id: CANYON_AGAVE_ARCH_ID,
    name: '峡谷金莲龙舌兰石拱',
    nameEn: 'Canyon Golden Agave and Sunbloom Arch',
    subGroup: 'amber_canyon_badlands',
    climateTag: 'arid_badlands',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.5, y: 0, z: -1.8 },
      max: { x: 2.5, y: 4.6, z: 1.8 },
    },
    materialKeys: ['ashlar', 'endgrain', 'foliage', 'glaze', 'sand', 'silk', 'stone', 'timber'],
  },
  {
    id: MEADOW_SUNFLOWER_HEDGE_ID,
    name: '草甸巨型向日葵浆果篱',
    nameEn: 'Meadow Giant Sunflower and Berry Hedge',
    subGroup: 'wildflower_meadow',
    climateTag: 'temperate_meadow',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.35, y: 0, z: -1.95 },
      max: { x: 2.35, y: 4.4, z: 1.95 },
    },
    materialKeys: ['foliage', 'glaze', 'sand', 'silk', 'soil', 'stone', 'timber'],
  },
  {
    id: STEPPE_SAGE_CAIRN_ID,
    name: '荒原风蚀银蒿石堆',
    nameEn: 'Steppe Windswept Silver-Sage Cairn',
    subGroup: 'terracotta_canyon',
    climateTag: 'semi_arid_steppe',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.15, y: 0, z: -2.05 },
      max: { x: 2.15, y: 3.1, z: 2.05 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'endgrain', 'foliage', 'sand', 'stone', 'thatch', 'timber'],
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
  const rawBuild = BUILDERS[spec.id];
  const { id, name, nameEn, vs } = spec;
  const link = RARE_BIOME_FLORA_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name} (${nameEn}), rare non-forest botanical landmark sculpted at ${vs}m micro-voxel precision for ${link.subBiome}.`;
  const tags = Object.freeze([
    'alpine_cinder_and_steppe_rare_flora',
    'flora',
    'rare_biome_landmark',
    'dry_shell',
    link.silhouetteRole,
    link.subBiome,
    link.polity,
    link.belt,
    link.ecologicalRole,
  ]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'flora_rare_biome_solid',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: cap.maxPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: cap.maxDrawCalls,
    sharedMaterialKeys: Object.freeze([...spec.materialKeys]),
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: GEOMETRY_PRIMITIVES,
  });
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    familyId: 'alpine_cinder_and_steppe_rare_flora',
    variantId: id,
    rarityTier: link.rarityTier,
    provenanceEligible: true,
    biomeTags: Object.freeze([link.subBiome, link.macroBiome, link.belt]),
    climateTags: Object.freeze([spec.climateTag]),
    cultureTags: Object.freeze([link.polity]),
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

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object' && handle.craftTier !== 'v3_mastercraft') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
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
    const inst = new BiomeAndLandformBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      biomeKey: link.subBiome,
      floraTypes: [id],
    });
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'BiomeAndLandformBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    dryShell: true,
    forbidStaticWater: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
    tags,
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
    subBiomeLink: link,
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
  domain: PACK_DOMAIN,
  polityIds: POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  rareBiomeFloraLinks: RARE_BIOME_FLORA_LINKS,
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
      domain: PACK_DOMAIN,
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

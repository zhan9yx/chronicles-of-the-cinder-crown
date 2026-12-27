/**
 * @file src/content/packs/flora/exotic_cavern_and_mire_flora/index.js
 * Lazy zero-Three.js exotic botanical & crystal-flora landmark pack
 * (`pack_exotic_cavern_and_mire_flora`, 5 iconic rare sub-biome flora clusters).
 *
 * Exports `EXOTIC_FLORA_BIOME_LINKS`, `ENTRIES`, `entries`, `pack`, and default.
 * Pure data only: zero Three.js imports, explicit canonical semantic materials,
 * zero static fluids, zero fallback solid types, zero spaced middots, zero emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { VOXEL_SIZE_METERS } from './exoticFloraHelpers.js';
import {
  MISTFEN_WILLOW_ID,
  OBSIDIAN_BLOOM_ID,
  SPORE_BELL_GROVE_ID,
  buildCinderObsidianBloom,
  buildDeepwellSporeBellGrove,
  buildMistfenLanternWillow,
} from './exoticFloraA.js';
import {
  FERN_ARCH_ID,
  ICE_LOTUS_ID,
  buildEmeraldFernCanopyArch,
  buildFrostpeakIceLotusCluster,
} from './exoticFloraB.js';

export const PACK_ID = 'pack_exotic_cavern_and_mire_flora';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'flora';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['BiomeAndLandformBase']);

const CATEGORY = 'flora';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  [MISTFEN_WILLOW_ID]: buildMistfenLanternWillow,
  [SPORE_BELL_GROVE_ID]: buildDeepwellSporeBellGrove,
  [OBSIDIAN_BLOOM_ID]: buildCinderObsidianBloom,
  [FERN_ARCH_ID]: buildEmeraldFernCanopyArch,
  [ICE_LOTUS_ID]: buildFrostpeakIceLotusCluster,
});

export const EXOTIC_FLORA_BIOME_LINKS = Object.freeze({
  mistfen_willow_mire: Object.freeze({
    macroBiome: 'emerald_forest',
    canonicalSubBiomes: Object.freeze(['mistfen_willow_mire']),
    beltIds: Object.freeze(['mist_marsh']),
    assetIds: Object.freeze([MISTFEN_WILLOW_ID]),
    silhouetteClass: 'arching_lantern_willow_mire_anchor',
  }),
  deepwell_underdark_cavern: Object.freeze({
    macroBiome: 'deepwell_subterranean',
    canonicalSubBiomes: Object.freeze(['underdark_mycelium_cavern']),
    beltIds: Object.freeze(['deepwell_mycelium']),
    assetIds: Object.freeze([SPORE_BELL_GROVE_ID]),
    silhouetteClass: 'tiered_spore_bell_grove_anchor',
  }),
  cinder_charred_thicket: Object.freeze({
    macroBiome: 'volcanic_ash',
    canonicalSubBiomes: Object.freeze(['cinder_charred_thicket']),
    beltIds: Object.freeze(['copper_uplands']),
    assetIds: Object.freeze([OBSIDIAN_BLOOM_ID]),
    silhouetteClass: 'obsidian_crystal_lotus_bloom_anchor',
  }),
  ancient_dense_pinewood: Object.freeze({
    macroBiome: 'emerald_forest',
    canonicalSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    beltIds: Object.freeze(['eastmere_woods', 'silverwoods']),
    assetIds: Object.freeze([FERN_ARCH_ID]),
    silhouetteClass: 'twin_tree_fern_trail_arch_anchor',
  }),
  alpine_snowpeak: Object.freeze({
    macroBiome: 'highland_alpine',
    canonicalSubBiomes: Object.freeze(['alpine_frost_ridge']),
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'alpine_snowpeak']),
    assetIds: Object.freeze([ICE_LOTUS_ID]),
    silhouetteClass: 'crystalline_ice_lotus_shelf_anchor',
  }),
  [MISTFEN_WILLOW_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['mistfen_willow_mire']),
    canonicalSubBiomes: Object.freeze(['mistfen_willow_mire']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['mist_marsh']),
    accentLuminescence: Object.freeze(['golden_jade']),
    forbidStaticWater: true,
    recommendedWeight: 1.0,
    silhouetteRole: 'gnarled_moss_arch_willow_lantern_landmark',
  }),
  [SPORE_BELL_GROVE_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['deepwell_underdark_cavern']),
    canonicalSubBiomes: Object.freeze(['underdark_mycelium_cavern']),
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_mycelium']),
    accentLuminescence: Object.freeze(['cyan']),
    forbidStaticWater: true,
    recommendedWeight: 1.1,
    silhouetteRole: 'tiered_translucent_spore_bell_grove_landmark',
  }),
  [OBSIDIAN_BLOOM_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['cinder_charred_thicket']),
    canonicalSubBiomes: Object.freeze(['cinder_charred_thicket']),
    macroBiome: 'volcanic_ash',
    beltIds: Object.freeze(['copper_uplands']),
    accentLuminescence: Object.freeze(['ember_amber']),
    forbidStaticWater: true,
    recommendedWeight: 1.0,
    silhouetteRole: 'faceted_obsidian_petal_geothermal_bloom_landmark',
  }),
  [FERN_ARCH_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    canonicalSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['eastmere_woods', 'silverwoods']),
    accentLuminescence: Object.freeze(['pale_gold']),
    forbidStaticWater: true,
    recommendedWeight: 1.0,
    silhouetteRole: 'prehistoric_twin_tree_fern_canopy_arch_landmark',
  }),
  [ICE_LOTUS_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['alpine_snowpeak']),
    canonicalSubBiomes: Object.freeze(['alpine_frost_ridge']),
    macroBiome: 'highland_alpine',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'alpine_snowpeak']),
    accentLuminescence: Object.freeze(['pale_cyan']),
    forbidStaticWater: true,
    recommendedWeight: 1.0,
    silhouetteRole: 'glacial_crystalline_ice_lotus_rosette_landmark',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: MISTFEN_WILLOW_ID,
    name: '雾泽荧光垂柳拱门',
    nameEn: 'Mistfen Lantern Willow',
    subGroup: 'mistfen_willow_mire',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.4, y: 0, z: -1.725 },
      max: { x: 2.4, y: 4.9, z: 1.725 },
    },
    materialKeys: ['emissive_rune', 'endgrain', 'foliage', 'sand', 'silk', 'soil', 'stone', 'timber'],
  },
  {
    id: SPORE_BELL_GROVE_ID,
    name: '深井幽紫孢钟菌林',
    nameEn: 'Deepwell Spore-Bell Grove',
    subGroup: 'deepwell_underdark_cavern',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.025, y: 0, z: -1.925 },
      max: { x: 2.025, y: 5.1, z: 1.925 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'foliage', 'glaze', 'plaster', 'sand', 'silk', 'soil', 'stone'],
  },
  {
    id: OBSIDIAN_BLOOM_ID,
    name: '焦烬黑曜晶莲簇',
    nameEn: 'Cinder Obsidian Bloom',
    subGroup: 'cinder_charred_thicket',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.225, y: 0, z: -2.275 },
      max: { x: 2.225, y: 2.7, z: 2.275 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'foliage', 'glaze', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    id: FERN_ARCH_ID,
    name: '苍翠巨蕨穹顶古拱',
    nameEn: 'Emerald Fern Canopy Arch',
    subGroup: 'ancient_dense_pinewood',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -3.05, y: 0, z: -1.925 },
      max: { x: 3.05, y: 5.1, z: 1.925 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'endgrain', 'foliage', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    id: ICE_LOTUS_ID,
    name: '霜峰冰晶雪莲岩台',
    nameEn: 'Frostpeak Ice-Lotus Cluster',
    subGroup: 'alpine_snowpeak',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.325, y: 0, z: -1.975 },
      max: { x: 2.325, y: 3.25, z: 1.975 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'endgrain', 'foliage', 'glass', 'ice', 'snow', 'stone', 'timber'],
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
  const link = EXOTIC_FLORA_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name} (${nameEn}), rare botanical landmark sculpted at ${vs}m micro-voxel precision for ${spec.subGroup}.`;
  const tags = Object.freeze([
    'exotic_cavern_and_mire_flora',
    'flora',
    'exotic_landmark',
    'dry_shell',
    link.silhouetteRole,
    spec.subGroup,
    ...link.targetSubBiomes,
    ...link.canonicalSubBiomes,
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
      tag: 'flora_exotic_solid',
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
    return new BiomeAndLandformBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      biomeKey: spec.subGroup,
      floraTypes: [id],
    });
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  exoticFloraBiomeLinks: EXOTIC_FLORA_BIOME_LINKS,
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

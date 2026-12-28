/**
 * @file src/content/packs/flora/wilderness_botanical_patches_and_hedges/index.js
 * Lazy zero-Three.js ecological ground-cover, botanical flowerbed, and magical
 * fairy-ring flora pack (`pack_wilderness_botanical_patches_and_hedges`,
 * 5 iconic biome botanical ground-cover clusters).
 *
 * Exports `BOTANICAL_PATCH_BIOME_LINKS`, `ENTRIES`, `entries`, `pack`, and default.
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
import { VOXEL_SIZE_METERS } from './botanicalHelpers.js';
import {
  EDELWEISS_ROCKERY_ID,
  MOONCAP_RING_ID,
  SUNPOPPY_LAVENDER_ID,
  buildAlpineEdelweissSnowRockery,
  buildMeadowSunpoppyLavenderMound,
  buildSilverwoodsMooncapFairyRing,
} from './botanicalsMeadowAlpineAndRing.js';
import {
  PITCHERPLANT_HUMMOCK_ID,
  PRICKLYPEAR_AGAVE_ID,
  buildCanyonPricklypearAgavePatch,
  buildMistfenPitcherplantFireflyHummock,
} from './botanicalsCanyonAndMire.js';

export const PACK_ID = 'pack_wilderness_botanical_patches_and_hedges';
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
  [SUNPOPPY_LAVENDER_ID]: buildMeadowSunpoppyLavenderMound,
  [EDELWEISS_ROCKERY_ID]: buildAlpineEdelweissSnowRockery,
  [MOONCAP_RING_ID]: buildSilverwoodsMooncapFairyRing,
  [PRICKLYPEAR_AGAVE_ID]: buildCanyonPricklypearAgavePatch,
  [PITCHERPLANT_HUMMOCK_ID]: buildMistfenPitcherplantFireflyHummock,
});

export const BOTANICAL_PATCH_BIOME_LINKS = Object.freeze({
  wildflower_meadow: Object.freeze({
    macroBiome: 'emerald_forest',
    canonicalSubBiomes: Object.freeze(['birch_sunlit_grove', 'dawncrest_alluvial_farmland']),
    beltIds: Object.freeze(['windward_meadows', 'silverwoods']),
    assetIds: Object.freeze([SUNPOPPY_LAVENDER_ID]),
    silhouetteClass: 'layered_flowerbed_mound_with_stele',
  }),
  alpine_frost_ridge: Object.freeze({
    macroBiome: 'highland_alpine',
    canonicalSubBiomes: Object.freeze(['alpine_frost_ridge']),
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    assetIds: Object.freeze([EDELWEISS_ROCKERY_ID]),
    silhouetteClass: 'snow_dusted_granite_edelweiss_rockery',
  }),
  ancient_dense_pinewood: Object.freeze({
    macroBiome: 'emerald_forest',
    canonicalSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    beltIds: Object.freeze(['eastmere_woods', 'silverwoods']),
    assetIds: Object.freeze([MOONCAP_RING_ID]),
    silhouetteClass: 'nine_toadstool_luminous_fairy_ring',
  }),
  amber_canyon_badlands: Object.freeze({
    macroBiome: 'arid_desert',
    canonicalSubBiomes: Object.freeze(['amber_canyon_badlands']),
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    assetIds: Object.freeze([PRICKLYPEAR_AGAVE_ID]),
    silhouetteClass: 'terracotta_slab_agave_pricklypear_patch',
  }),
  mistfen_willow_mire: Object.freeze({
    macroBiome: 'emerald_forest',
    canonicalSubBiomes: Object.freeze(['mistfen_willow_mire']),
    beltIds: Object.freeze(['mist_marsh']),
    assetIds: Object.freeze([PITCHERPLANT_HUMMOCK_ID]),
    silhouetteClass: 'peat_tussock_pitcherplant_firefly_cluster',
  }),
  [SUNPOPPY_LAVENDER_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['wildflower_meadow']),
    canonicalSubBiomes: Object.freeze(['birch_sunlit_grove', 'dawncrest_alluvial_farmland']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['windward_meadows', 'silverwoods']),
    elevationRangeM: Object.freeze([6, 78]),
    moistureZone: 'sunlit_temperate_meadow_loam',
    groundCoverClass: 'layered_wildflower_mound',
    forbidStaticWater: true,
    recommendedWeight: 1.5,
    silhouetteRole: 'sunpoppy_lavender_clover_garden_marker_mound',
  }),
  [EDELWEISS_ROCKERY_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['alpine_frost_ridge']),
    canonicalSubBiomes: Object.freeze(['alpine_frost_ridge']),
    macroBiome: 'highland_alpine',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    elevationRangeM: Object.freeze([145, 290]),
    moistureZone: 'frostbound_alpine_scree_ledge',
    groundCoverClass: 'alpine_rockery_cushion',
    forbidStaticWater: true,
    recommendedWeight: 1.6,
    silhouetteRole: 'granite_snow_edelweiss_gentian_krummholz_rockery',
  }),
  [MOONCAP_RING_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    canonicalSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['eastmere_woods', 'silverwoods']),
    elevationRangeM: Object.freeze([28, 108]),
    moistureZone: 'shaded_oldgrowth_moss_clearing',
    groundCoverClass: 'magical_mycelial_fairy_ring',
    accentLuminescence: Object.freeze(['pale_aqua', 'soft_lilac']),
    forbidStaticWater: true,
    recommendedWeight: 1.2,
    silhouetteRole: 'nine_mooncap_toadstool_fairy_ring_fern_tuft',
  }),
  [PRICKLYPEAR_AGAVE_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['amber_canyon_badlands']),
    canonicalSubBiomes: Object.freeze(['amber_canyon_badlands']),
    macroBiome: 'arid_desert',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    elevationRangeM: Object.freeze([18, 146]),
    moistureZone: 'arid_sandstone_mesa_shelf',
    groundCoverClass: 'desert_succulent_slab_patch',
    forbidStaticWater: true,
    recommendedWeight: 1.6,
    silhouetteRole: 'terracotta_agave_pricklypear_blossom_sage_patch',
  }),
  [PITCHERPLANT_HUMMOCK_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['mistfen_willow_mire']),
    canonicalSubBiomes: Object.freeze(['mistfen_willow_mire']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['mist_marsh']),
    elevationRangeM: Object.freeze([0, 26]),
    moistureZone: 'damp_peat_bog_tussock',
    groundCoverClass: 'mire_carnivorous_flora_hummock',
    accentLuminescence: Object.freeze(['golden_jade']),
    forbidStaticWater: true,
    recommendedWeight: 1.4,
    silhouetteRole: 'peat_pitcherplant_cattail_firefly_spore_hummock',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: SUNPOPPY_LAVENDER_ID,
    name: '晨野金罂薰衣石冢',
    nameEn: 'Meadow Sun-Poppy & Lavender Mound',
    subGroup: 'wildflower_meadow',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -1.35, y: 0, z: -1.15 },
      max: { x: 1.35, y: 1.8, z: 1.15 },
    },
    materialKeys: ['ashlar', 'foliage', 'sand', 'silk', 'soil', 'stone', 'timber'],
  },
  {
    id: EDELWEISS_ROCKERY_ID,
    name: '高岭雪绒岩隙冰苔',
    nameEn: 'Alpine Edelweiss & Snow Rockery',
    subGroup: 'alpine_frost_ridge',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -1.4, y: 0, z: -1.1 },
      max: { x: 1.4, y: 1.9, z: 1.1 },
    },
    materialKeys: ['ashlar', 'foliage', 'ice', 'sand', 'silk', 'snow', 'soil', 'stone', 'timber'],
  },
  {
    id: MOONCAP_RING_ID,
    name: '银林月伞灵菌仙环',
    nameEn: 'Silverwoods Moon-Cap Fairy Ring',
    subGroup: 'ancient_dense_pinewood',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -1.5, y: 0, z: -1.5 },
      max: { x: 1.5, y: 1.7, z: 1.5 },
    },
    materialKeys: ['emissive_rune', 'endgrain', 'foliage', 'sand', 'silk', 'soil', 'stone', 'timber'],
  },
  {
    id: PRICKLYPEAR_AGAVE_ID,
    name: '赤峡仙掌龙舌兰坪',
    nameEn: 'Canyon Prickly-Pear & Agave Patch',
    subGroup: 'amber_canyon_badlands',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -1.4, y: 0, z: -1.3 },
      max: { x: 1.4, y: 2.0, z: 1.3 },
    },
    materialKeys: ['ashlar', 'foliage', 'glaze', 'sand', 'silk', 'soil', 'stone', 'timber'],
  },
  {
    id: PITCHERPLANT_HUMMOCK_ID,
    name: '雾泽猪笼萤孢苔丘',
    nameEn: 'Mistfen Pitcher-Plant & Firefly Hummock',
    subGroup: 'mistfen_willow_mire',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -1.5, y: 0, z: -1.45 },
      max: { x: 1.5, y: 2.2, z: 1.45 },
    },
    materialKeys: ['emissive_rune', 'endgrain', 'foliage', 'glaze', 'sand', 'silk', 'soil', 'stone', 'timber'],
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
  const link = BOTANICAL_PATCH_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name} (${nameEn}), ecological ground-cover cluster sculpted at ${vs}m micro-voxel precision for ${spec.subGroup} (${link.moistureZone}).`;
  const tags = Object.freeze([
    'wilderness_botanical_patches_and_hedges',
    'flora',
    'ground_cover',
    'botanical_cluster',
    'dry_shell',
    link.groundCoverClass,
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
      tag: 'flora_botanical_cluster_solid',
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
    elevationDeg: 28,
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
  botanicalPatchBiomeLinks: BOTANICAL_PATCH_BIOME_LINKS,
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

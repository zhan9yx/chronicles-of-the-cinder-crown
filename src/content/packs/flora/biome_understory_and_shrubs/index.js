/**
 * @file src/content/packs/flora/biome_understory_and_shrubs/index.js
 * Lazy zero-Three.js ecological sub-biome understory & botanical ground-cluster pack
 * (`pack_biome_understory_and_shrubs`, 5 distinct BiomeAndLandformBase ground clusters).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './flr_und_oldgrowth_fern_and_shelf_log.js';
import * as _m1 from './flr_und_mistfen_glow_reed_tussock.js';
import * as _m2 from './flr_und_badlands_saguaro_and_agave.js';
import * as _m3 from './flr_und_alpine_krummholz_juniper_mat.js';
import * as _m4 from './flr_und_cinder_bramble_and_ember_cap.js';

export const PACK_ID = 'pack_biome_understory_and_shrubs';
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

const RAW_MODULES = Object.freeze([_m0, _m1, _m2, _m3, _m4]);

export const UNDERSTORY_SUB_BIOME_LINKS = Object.freeze({
  flr_und_oldgrowth_fern_and_shelf_log: Object.freeze({
    targetSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['eastmere_woods', 'silverwoods']),
    groundLayerClass: 'fallen_nurse_log_fern_cluster',
    canopyDensityRange: Object.freeze([0.55, 0.92]),
    elevationRangeM: Object.freeze([16, 110]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.72,
      mossBoost: 0.85,
      duffTint: Object.freeze([0.29, 0.24, 0.16]),
      surfaceNotes: 'Thick pine-needle duff, velvet moss pillows, weathered limestone cobbles, and damp rotting cedar bark',
    }),
    recommendedWeight: 2.0,
    footprintRadiusM: 1.66,
    heightM: 1.2813,
    silhouetteRole: 'low_arching_fern_and_hollow_log_accent',
  }),
  flr_und_mistfen_glow_reed_tussock: Object.freeze({
    targetSubBiomes: Object.freeze(['mistfen_willow_mire']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['mist_marsh']),
    groundLayerClass: 'wetland_reed_and_spore_tussock',
    canopyDensityRange: Object.freeze([0.22, 0.72]),
    elevationRangeM: Object.freeze([0, 28]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.78,
      mossBoost: 0.88,
      duffTint: Object.freeze([0.22, 0.24, 0.16]),
      surfaceNotes: 'Damp peat humus hummocks, river cobbles, olive sedge litter, and drifting marsh mist flora',
    }),
    recommendedWeight: 2.1,
    footprintRadiusM: 1.38,
    heightM: 2.4375,
    silhouetteRole: 'vertical_plumed_reed_and_soft_lantern_beacon',
  }),
  flr_und_badlands_saguaro_and_agave: Object.freeze({
    targetSubBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    macroBiome: 'amber_canyon',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    groundLayerClass: 'arid_succulent_and_strata_cluster',
    canopyDensityRange: Object.freeze([0.02, 0.18]),
    elevationRangeM: Object.freeze([24, 145]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.14,
      mossBoost: 0.0,
      duffTint: Object.freeze([0.66, 0.44, 0.28]),
      surfaceNotes: 'Wind-rippled ochre gravel, sun-baked terracotta sandstone ledges, and pale dry bunchgrass wisps',
    }),
    recommendedWeight: 2.2,
    footprintRadiusM: 1.25,
    heightM: 3.7813,
    silhouetteRole: 'tall_fluted_desert_candelabra_landmark',
  }),
  flr_und_alpine_krummholz_juniper_mat: Object.freeze({
    targetSubBiomes: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    macroBiome: 'highland_alpine',
    beltIds: Object.freeze(['white_horn_foothills', 'snow_divide', 'white_horn_range']),
    groundLayerClass: 'prostrate_windswept_shrub_mat',
    canopyDensityRange: Object.freeze([0.06, 0.42]),
    elevationRangeM: Object.freeze([78, 248]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.36,
      mossBoost: 0.24,
      duffTint: Object.freeze([0.42, 0.41, 0.39]),
      surfaceNotes: 'Fractured frost-crusted granite outcrops, scree gravel, and smooth wind-packed leeward snow drifts',
    }),
    recommendedWeight: 1.9,
    footprintRadiusM: 1.30,
    heightM: 1.1563,
    silhouetteRole: 'low_hugging_evergreen_cushion_and_drift_anchor',
  }),
  flr_und_cinder_bramble_and_ember_cap: Object.freeze({
    targetSubBiomes: Object.freeze(['cinder_charred_thicket']),
    macroBiome: 'volcanic_ash',
    beltIds: Object.freeze(['copper_uplands']),
    groundLayerClass: 'charred_thorn_bramble_and_fungi',
    canopyDensityRange: Object.freeze([0.05, 0.26]),
    elevationRangeM: Object.freeze([42, 215]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.88,
      mossBoost: 0.02,
      duffTint: Object.freeze([0.21, 0.17, 0.15]),
      surfaceNotes: 'Compacted soot-ash drifts, pale pumice grit, and jagged tilted hexagonal dark basalt columns',
    }),
    recommendedWeight: 2.0,
    footprintRadiusM: 1.16,
    heightM: 1.5313,
    silhouetteRole: 'coiled_thorn_arch_and_glowing_crevice_accent',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'flr_und_oldgrowth_fern_and_shelf_log',
    name: '古林朽木菌蕨丛',
    nameEn: 'Old-Growth Fern and Shelf Log',
    vs: 0.03125,
    subGroup: 'ancient_dense_pinewood',
    habitatLabel: '苍翠古松林地',
    bounds: {
      min: { x: -1.6563, y: 0, z: -0.9375 },
      max: { x: 1.6563, y: 1.2813, z: 0.9375 },
    },
    materialKeys: ['endgrain', 'foliage', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    idx: 1,
    id: 'flr_und_mistfen_glow_reed_tussock',
    name: '雾泽荧光蒲苇簇',
    nameEn: 'Mistfen Glow Reed Tussock',
    vs: 0.03125,
    subGroup: 'mistfen_willow_mire',
    habitatLabel: '迷雾柳泽湿泥地',
    bounds: {
      min: { x: -1.375, y: 0, z: -1.2813 },
      max: { x: 1.375, y: 2.4375, z: 1.2813 },
    },
    materialKeys: ['emissive_rune', 'foliage', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    idx: 2,
    id: 'flr_und_badlands_saguaro_and_agave',
    name: '赤岩巨柱仙人掌与龙舌兰',
    nameEn: 'Badlands Saguaro and Agave',
    vs: 0.03125,
    subGroup: 'amber_canyon_badlands',
    habitatLabel: '琥珀赤岩旱峡',
    bounds: {
      min: { x: -1.25, y: 0, z: -1.1094 },
      max: { x: 1.25, y: 3.7813, z: 1.1094 },
    },
    materialKeys: ['endgrain', 'foliage', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    idx: 3,
    id: 'flr_und_alpine_krummholz_juniper_mat',
    name: '高山风雕偃柏雪丛',
    nameEn: 'Alpine Krummholz Juniper Mat',
    vs: 0.03125,
    subGroup: 'alpine_frost_ridge',
    habitatLabel: '霜脊高山风口',
    bounds: {
      min: { x: -1.2969, y: 0, z: -1.0156 },
      max: { x: 1.2969, y: 1.1563, z: 1.0156 },
    },
    materialKeys: ['endgrain', 'foliage', 'sand', 'snow', 'soil', 'stone', 'timber'],
  },
  {
    idx: 4,
    id: 'flr_und_cinder_bramble_and_ember_cap',
    name: '焦烬棘蔓与余烬菇',
    nameEn: 'Cinder Bramble and Ember Cap',
    vs: 0.03125,
    subGroup: 'cinder_charred_thicket',
    habitatLabel: '火山焦土黑岩丛',
    bounds: {
      min: { x: -1.1563, y: 0, z: -1.1406 },
      max: { x: 1.1563, y: 1.5313, z: 1.1406 },
    },
    materialKeys: ['emissive_rune', 'endgrain', 'foliage', 'sand', 'soil', 'stone', 'timber'],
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
  const ent = mod?.entry ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.buildVisual ??
    mod?.build ??
    ent?.buildVisual ??
    ent?.build ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, vs } = spec;
  const link = UNDERSTORY_SUB_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name}，常见于${spec.habitatLabel}的地被生态簇群，构筑层次丰富的林下与荒原过渡景致。`;
  const tags = Object.freeze([
    'biome_understory_and_shrubs',
    'flora',
    'understory_cluster',
    spec.subGroup,
    link.groundLayerClass,
    ...link.targetSubBiomes,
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
      tag: 'flora_understory_solid',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 48,
    maxVertices: cap.maxVertices,
    declaredVertices: 2400,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 1,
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

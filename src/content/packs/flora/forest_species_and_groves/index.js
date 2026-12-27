/**
 * @file src/content/packs/flora/forest_species_and_groves/index.js
 * Lazy zero-Three.js ecological sub-biome signature tree pack
 * (`pack_forest_species_and_groves`, 4 distinct BiomeAndLandformBase tree species).
 * Multi-dimensional forest differentiation: species x canopy density x ecology x elevation.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './flr_eco_ancient_silver_birch_clump.js';
import * as _m1 from './flr_eco_weeping_mistfen_willow.js';
import * as _m2 from './flr_eco_windswept_alpine_larch.js';
import * as _m3 from './flr_eco_charred_cinder_ironwood.js';

export const PACK_ID = 'pack_forest_species_and_groves';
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

const RAW_MODULES = Object.freeze([_m0, _m1, _m2, _m3]);

export const FOREST_SUB_BIOME_LINKS = Object.freeze({
  flr_eco_ancient_silver_birch_clump: Object.freeze({
    targetSubBiomes: Object.freeze(['birch_sunlit_grove']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['silverwoods']),
    canopyDensityClass: 'sparse_open',
    canopyDensityRange: Object.freeze([0.32, 0.62]),
    elevationRangeM: Object.freeze([18, 78]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.28,
      mossBoost: 0.18,
      duffTint: Object.freeze([0.46, 0.41, 0.26]),
      surfaceNotes: 'Sunlit meadow turf flecked with papery leaf litter, golden birch leaves, and mossy fern mounds',
    }),
    recommendedWeight: 2.1,
    footprintRadiusM: 2.75,
    heightM: 8.75,
    silhouetteRole: 'multi_stem_airy_clearing_landmark',
  }),
  flr_eco_weeping_mistfen_willow: Object.freeze({
    targetSubBiomes: Object.freeze(['mistfen_willow_mire']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['mist_marsh']),
    canopyDensityClass: 'moderate_draped',
    canopyDensityRange: Object.freeze([0.38, 0.72]),
    elevationRangeM: Object.freeze([0, 26]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.68,
      mossBoost: 0.82,
      duffTint: Object.freeze([0.24, 0.25, 0.17]),
      surfaceNotes: 'Damp peat humus, velvet mire moss hummocks, river cobbles, and sedge tufts around buttressed knee-roots',
    }),
    recommendedWeight: 2.2,
    footprintRadiusM: 4.03,
    heightM: 7.625,
    silhouetteRole: 'broad_draped_cathedral_mire_canopy',
  }),
  flr_eco_windswept_alpine_larch: Object.freeze({
    targetSubBiomes: Object.freeze(['highland_windswept_larch', 'alpine_frost_ridge']),
    macroBiome: 'highland_alpine',
    beltIds: Object.freeze(['white_horn_foothills', 'snow_divide', 'white_horn_range']),
    canopyDensityClass: 'sparse_windsculpted',
    canopyDensityRange: Object.freeze([0.06, 0.5]),
    elevationRangeM: Object.freeze([72, 240]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.44,
      mossBoost: 0.32,
      duffTint: Object.freeze([0.38, 0.3, 0.2]),
      surfaceNotes: 'Fractured scree rock, wind-packed windward frost-rime drifts, golden needle litter, and sparse alpine moss',
    }),
    recommendedWeight: 1.9,
    footprintRadiusM: 2.69,
    heightM: 7.3125,
    silhouetteRole: 'gale_sculpted_flag_form_krummholz',
  }),
  flr_eco_charred_cinder_ironwood: Object.freeze({
    targetSubBiomes: Object.freeze(['cinder_charred_thicket']),
    macroBiome: 'volcanic_ash',
    beltIds: Object.freeze(['copper_uplands']),
    canopyDensityClass: 'stark_skeletal',
    canopyDensityRange: Object.freeze([0.05, 0.22]),
    elevationRangeM: Object.freeze([48, 210]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.85,
      mossBoost: 0.04,
      duffTint: Object.freeze([0.22, 0.17, 0.15]),
      surfaceNotes: 'Compacted volcanic ash crust, pale pumice grit, and stepped hexagonal dark basalt outcrops',
    }),
    recommendedWeight: 2.0,
    footprintRadiusM: 2.75,
    heightM: 8.25,
    silhouetteRole: 'split_monolith_skeletal_deadwood_spire',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'flr_eco_ancient_silver_birch_clump',
    name: '古银桦多干疏林丛',
    nameEn: 'Ancient Silver Birch Clump',
    vs: 0.0625,
    subGroup: 'birch_sunlit_grove',
    bounds: {
      min: { x: -2.75, y: 0, z: -2.5938 },
      max: { x: 2.75, y: 8.75, z: 2.5938 },
    },
    materialKeys: ['endgrain', 'foliage', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    idx: 1,
    id: 'flr_eco_weeping_mistfen_willow',
    name: '雾泽盘根垂柳',
    nameEn: 'Weeping Mistfen Willow',
    vs: 0.0625,
    subGroup: 'mistfen_willow_mire',
    bounds: {
      min: { x: -4.0313, y: 0, z: -3.8438 },
      max: { x: 4.0313, y: 7.625, z: 3.8438 },
    },
    materialKeys: ['endgrain', 'foliage', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    idx: 2,
    id: 'flr_eco_windswept_alpine_larch',
    name: '风雕高寒金落叶松',
    nameEn: 'Windswept Alpine Larch',
    vs: 0.0625,
    subGroup: 'highland_windswept_larch',
    bounds: {
      min: { x: -2.6875, y: 0, z: -2.1875 },
      max: { x: 2.6875, y: 7.3125, z: 2.1875 },
    },
    materialKeys: ['endgrain', 'foliage', 'sand', 'snow', 'soil', 'stone', 'timber'],
  },
  {
    idx: 3,
    id: 'flr_eco_charred_cinder_ironwood',
    name: '焦烬熔脉铁木枯树',
    nameEn: 'Charred Cinder Ironwood',
    vs: 0.0625,
    subGroup: 'cinder_charred_thicket',
    bounds: {
      min: { x: -2.75, y: 0, z: -2.5625 },
      max: { x: 2.75, y: 8.25, z: 2.5625 },
    },
    materialKeys: ['emissive_rune', 'endgrain', 'sand', 'soil', 'stone', 'timber'],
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
  const link = FOREST_SUB_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name}（${nameEn}），生态亚群系标志树种，按 ${vs}m 微体素精雕，适配 ${link.targetSubBiomes.join('/')} 林冠层次与自然接地。`;
  const tags = Object.freeze([
    'forest_species_and_groves',
    'flora',
    'signature_tree',
    spec.subGroup,
    link.canopyDensityClass,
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
      tag: 'flora_trunk_solid',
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

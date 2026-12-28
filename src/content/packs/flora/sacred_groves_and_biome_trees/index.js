/**
 * @file src/content/packs/flora/sacred_groves_and_biome_trees/index.js
 * Lazy zero-Three.js regional biome hero tree pack
 * (`pack_sacred_groves_and_biome_trees`, 6 distinct multi-dimensional biome hero trees).
 *
 * Exports `SACRED_GROVE_BIOME_LINKS`, `ENTRIES`, `entries`, `pack`, and default.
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
import { VOXEL_SIZE_METERS } from './treeSculptHelpers.js';
import {
  DATE_PALM_ID,
  FROSTNEEDLE_SPRUCE_ID,
  SUNBLOSSOM_CHERRY_ID,
  buildAlpineFrostneedleGiantSpruce,
  buildOasisCrownedDatePalm,
  buildSunblossomCourtyardCherry,
} from './treesTemperateAndAlpine.js';
import {
  MOSS_CYPRESS_ID,
  RED_JUNIPER_ID,
  STARBLOSSOM_SILVERWOOD_ID,
  buildCanyonWindtwistedRedJuniper,
  buildMistfenButtressedMossCypress,
  buildSilverwoodsStarblossomSilverwood,
} from './treesAridMireAndSacred.js';

export const PACK_ID = 'pack_sacred_groves_and_biome_trees';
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
  [SUNBLOSSOM_CHERRY_ID]: buildSunblossomCourtyardCherry,
  [FROSTNEEDLE_SPRUCE_ID]: buildAlpineFrostneedleGiantSpruce,
  [DATE_PALM_ID]: buildOasisCrownedDatePalm,
  [RED_JUNIPER_ID]: buildCanyonWindtwistedRedJuniper,
  [MOSS_CYPRESS_ID]: buildMistfenButtressedMossCypress,
  [STARBLOSSOM_SILVERWOOD_ID]: buildSilverwoodsStarblossomSilverwood,
});

export const SACRED_GROVE_BIOME_LINKS = Object.freeze({
  wildflower_meadow: Object.freeze({
    macroBiome: 'emerald_forest',
    canonicalSubBiomes: Object.freeze(['birch_sunlit_grove', 'dawncrest_alluvial_farmland']),
    beltIds: Object.freeze(['windward_meadows', 'silverwoods']),
    assetIds: Object.freeze([SUNBLOSSOM_CHERRY_ID]),
    silhouetteClass: 'spreading_courtyard_blossom_umbrella',
  }),
  alpine_frost_ridge: Object.freeze({
    macroBiome: 'highland_alpine',
    canonicalSubBiomes: Object.freeze(['alpine_frost_ridge']),
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    assetIds: Object.freeze([FROSTNEEDLE_SPRUCE_ID]),
    silhouetteClass: 'towering_snowladen_conical_spruce',
  }),
  amber_canyon_badlands: Object.freeze({
    macroBiome: 'arid_desert',
    canonicalSubBiomes: Object.freeze(['amber_canyon_badlands']),
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    assetIds: Object.freeze([DATE_PALM_ID]),
    silhouetteClass: 'curved_ringed_oasis_crown_palm',
  }),
  terracotta_canyon: Object.freeze({
    macroBiome: 'arid_desert',
    canonicalSubBiomes: Object.freeze(['amber_canyon_badlands']),
    beltIds: Object.freeze(['red_mesa']),
    assetIds: Object.freeze([RED_JUNIPER_ID]),
    silhouetteClass: 'windtwisted_mesa_bonsai_juniper',
  }),
  mistfen_willow_mire: Object.freeze({
    macroBiome: 'emerald_forest',
    canonicalSubBiomes: Object.freeze(['mistfen_willow_mire']),
    beltIds: Object.freeze(['mist_marsh']),
    assetIds: Object.freeze([MOSS_CYPRESS_ID]),
    silhouetteClass: 'fluted_buttress_moss_draped_cypress',
  }),
  ancient_dense_pinewood: Object.freeze({
    macroBiome: 'emerald_forest',
    canonicalSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    beltIds: Object.freeze(['eastmere_woods', 'silverwoods']),
    assetIds: Object.freeze([STARBLOSSOM_SILVERWOOD_ID]),
    silhouetteClass: 'braided_ivory_starblossom_silverwood',
  }),
  [SUNBLOSSOM_CHERRY_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['wildflower_meadow']),
    canonicalSubBiomes: Object.freeze(['birch_sunlit_grove', 'dawncrest_alluvial_farmland']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['windward_meadows', 'silverwoods']),
    elevationRangeM: Object.freeze([6, 85]),
    moistureZone: 'temperate_courtyard_meadow',
    canopyDensityClass: 'broad_layered_umbrella',
    forbidStaticWater: true,
    recommendedWeight: 1.4,
    silhouetteRole: 'courtyard_gnarled_sunblossom_cherry_hero',
  }),
  [FROSTNEEDLE_SPRUCE_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['alpine_frost_ridge']),
    canonicalSubBiomes: Object.freeze(['alpine_frost_ridge']),
    macroBiome: 'highland_alpine',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    elevationRangeM: Object.freeze([145, 290]),
    moistureZone: 'alpine_snowbound_ridge',
    canopyDensityClass: 'dense_conical_whorled',
    forbidStaticWater: true,
    recommendedWeight: 1.8,
    silhouetteRole: 'snow_weighted_frostneedle_giant_spruce_hero',
  }),
  [DATE_PALM_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['amber_canyon_badlands']),
    canonicalSubBiomes: Object.freeze(['amber_canyon_badlands']),
    macroBiome: 'arid_desert',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    elevationRangeM: Object.freeze([18, 120]),
    moistureZone: 'arid_oasis_margin',
    canopyDensityClass: 'radiating_pinnate_crown',
    forbidStaticWater: true,
    recommendedWeight: 1.5,
    silhouetteRole: 'leaning_ringed_fruiting_date_palm_hero',
  }),
  [RED_JUNIPER_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['terracotta_canyon']),
    canonicalSubBiomes: Object.freeze(['amber_canyon_badlands']),
    macroBiome: 'arid_desert',
    beltIds: Object.freeze(['red_mesa']),
    elevationRangeM: Object.freeze([65, 165]),
    moistureZone: 'windswept_high_mesa_arid',
    canopyDensityClass: 'sparse_terraced_bonsai_pads',
    forbidStaticWater: true,
    recommendedWeight: 1.6,
    silhouetteRole: 'bleached_deadwood_windtwisted_red_juniper_hero',
  }),
  [MOSS_CYPRESS_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['mistfen_willow_mire']),
    canonicalSubBiomes: Object.freeze(['mistfen_willow_mire']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['mist_marsh']),
    elevationRangeM: Object.freeze([0, 26]),
    moistureZone: 'saturated_peat_mire_hummock',
    canopyDensityClass: 'wide_draped_moss_cathedral',
    accentLuminescence: Object.freeze(['jade_spore']),
    forbidStaticWater: true,
    recommendedWeight: 1.7,
    silhouetteRole: 'fluted_knee_root_spanish_moss_cypress_hero',
  }),
  [STARBLOSSOM_SILVERWOOD_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    canonicalSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['eastmere_woods', 'silverwoods']),
    elevationRangeM: Object.freeze([28, 108]),
    moistureZone: 'cool_sacred_oldgrowth_grove',
    canopyDensityClass: 'tall_candelabra_sacred_crown',
    accentLuminescence: Object.freeze(['pale_cyan_emerald']),
    forbidStaticWater: true,
    recommendedWeight: 1.3,
    silhouetteRole: 'braided_ivory_starblossom_silverwood_hero',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: SUNBLOSSOM_CHERRY_ID,
    name: '晨晖庭院金樱巨树',
    nameEn: 'Sunblossom Courtyard Cherry-Gold Tree',
    subGroup: 'wildflower_meadow',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -3.475, y: 0, z: -2.475 },
      max: { x: 3.475, y: 6.05, z: 2.475 },
    },
    materialKeys: ['ashlar', 'endgrain', 'foliage', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    id: FROSTNEEDLE_SPRUCE_ID,
    name: '高岭霜针覆雪巨云杉',
    nameEn: 'Alpine Frost-Needle Giant Spruce',
    subGroup: 'alpine_frost_ridge',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.625, y: 0, z: -2.675 },
      max: { x: 2.625, y: 9.75, z: 2.675 },
    },
    materialKeys: ['ashlar', 'endgrain', 'foliage', 'ice', 'sand', 'snow', 'soil', 'stone', 'timber'],
  },
  {
    id: DATE_PALM_ID,
    name: '赤峡绿洲垂枣冠榈',
    nameEn: 'Desert Oasis Crowned Date-Palm',
    subGroup: 'amber_canyon_badlands',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.475, y: 0, z: -2.375 },
      max: { x: 2.475, y: 8.15, z: 2.375 },
    },
    materialKeys: ['ashlar', 'endgrain', 'foliage', 'glaze', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    id: RED_JUNIPER_ID,
    name: '丹崖风雕枯纹红桧',
    nameEn: 'Amber Canyon Wind-Twisted Juniper-Cedar',
    subGroup: 'terracotta_canyon',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.9, y: 0, z: -1.825 },
      max: { x: 2.9, y: 5.1, z: 1.825 },
    },
    materialKeys: ['ashlar', 'endgrain', 'foliage', 'glaze', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    id: MOSS_CYPRESS_ID,
    name: '雾泽板根垂藓巨柏',
    nameEn: 'Mistfen Buttressed Moss-Cypress',
    subGroup: 'mistfen_willow_mire',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -3.35, y: 0, z: -2.775 },
      max: { x: 3.35, y: 8.2, z: 2.775 },
    },
    materialKeys: ['emissive_rune', 'endgrain', 'foliage', 'sand', 'silk', 'soil', 'stone', 'timber'],
  },
  {
    id: STARBLOSSOM_SILVERWOOD_ID,
    name: '银林盘根星华圣银木',
    nameEn: 'Silverwoods Luminous Star-Blossom Silverwood',
    subGroup: 'ancient_dense_pinewood',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -3.25, y: 0, z: -2.675 },
      max: { x: 3.25, y: 9.35, z: 2.675 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'endgrain', 'foliage', 'silk', 'soil', 'stone', 'timber'],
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
  const link = SACRED_GROVE_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name} (${nameEn}), regional hero biome tree sculpted at ${vs}m micro-voxel precision for ${spec.subGroup} (${link.moistureZone}).`;
  const tags = Object.freeze([
    'sacred_groves_and_biome_trees',
    'flora',
    'hero_tree',
    'dry_shell',
    link.canopyDensityClass,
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
      tag: 'flora_hero_tree_solid',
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
    elevationDeg: 24,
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
  sacredGroveBiomeLinks: SACRED_GROVE_BIOME_LINKS,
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

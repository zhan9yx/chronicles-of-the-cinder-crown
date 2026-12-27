/**
 * @file src/content/packs/flora/rare_biome_landmarks_and_fungi/index.js
 * Lazy zero-Three.js monumental signature fantasy biome flora landmark pack
 * (`pack_rare_biome_landmarks_and_fungi`, 5 oversized BiomeAndLandformBase anchors).
 *
 * Exports `RARE_FLORA_BIOME_LINKS`, `ENTRIES`, `entries`, `pack`, and default.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  BAOBAB_ID,
  ELDER_HEARTTREE_ID,
  MANGROVE_ID,
  buildDesertSunbloomBaobabSucculent,
  buildGiantWhisperingElderHearttree,
  buildMireLanternMangroveCluster,
} from './rareFloraA.js';
import {
  CINDER_BONSAI_ID,
  KRUMMHOLZ_ID,
  buildAlpineWindsculptedKrummholzPine,
  buildCinderEmberleafAshBonsai,
} from './rareFloraB.js';

export const PACK_ID = 'pack_rare_biome_landmarks_and_fungi';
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
  [ELDER_HEARTTREE_ID]: buildGiantWhisperingElderHearttree,
  [MANGROVE_ID]: buildMireLanternMangroveCluster,
  [BAOBAB_ID]: buildDesertSunbloomBaobabSucculent,
  [KRUMMHOLZ_ID]: buildAlpineWindsculptedKrummholzPine,
  [CINDER_BONSAI_ID]: buildCinderEmberleafAshBonsai,
});

export const RARE_FLORA_BIOME_LINKS = Object.freeze({
  whispering_forest: Object.freeze({
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['silverwoods', 'whispering_forest']),
    assetIds: Object.freeze([ELDER_HEARTTREE_ID]),
    silhouetteClass: 'monumental_arch_hearttree_anchor',
  }),
  mist_marsh: Object.freeze({
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['mist_marsh']),
    assetIds: Object.freeze([MANGROVE_ID]),
    silhouetteClass: 'stilt_root_lantern_mangrove_anchor',
  }),
  amber_canyon_badlands: Object.freeze({
    macroBiome: 'sunscorched_desert',
    beltIds: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    assetIds: Object.freeze([BAOBAB_ID]),
    silhouetteClass: 'bottle_trunk_sunbloom_oasis_anchor',
  }),
  alpine_snowpeak: Object.freeze({
    macroBiome: 'highland_alpine',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'alpine_snowpeak']),
    assetIds: Object.freeze([KRUMMHOLZ_ID]),
    silhouetteClass: 'windswept_krummholz_conifer_anchor',
  }),
  volcanic_cinder_badlands: Object.freeze({
    macroBiome: 'volcanic_ash',
    beltIds: Object.freeze(['copper_uplands', 'volcanic_cinder_badlands']),
    assetIds: Object.freeze([CINDER_BONSAI_ID]),
    silhouetteClass: 'emberleaf_ironwood_bonsai_anchor',
  }),
  [ELDER_HEARTTREE_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['whispering_forest']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['whispering_forest', 'silverwoods']),
    accentLuminescence: Object.freeze(['emerald', 'gold']),
    recommendedWeight: 0.9,
    footprintRadiusM: 2.5,
    heightM: 6.35,
    silhouetteRole: 'hollow_arch_elder_hearttree_landmark',
  }),
  [MANGROVE_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['mist_marsh']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['mist_marsh']),
    accentLuminescence: Object.freeze(['pale_teal']),
    recommendedWeight: 1.0,
    footprintRadiusM: 2.025,
    heightM: 4.75,
    silhouetteRole: 'stilt_root_lantern_mangrove_landmark',
  }),
  [BAOBAB_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['amber_canyon_badlands']),
    macroBiome: 'sunscorched_desert',
    beltIds: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    accentLuminescence: Object.freeze([]),
    recommendedWeight: 1.0,
    footprintRadiusM: 2.025,
    heightM: 5.0,
    silhouetteRole: 'bottle_trunk_baobab_succulent_landmark',
  }),
  [KRUMMHOLZ_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['alpine_snowpeak']),
    macroBiome: 'highland_alpine',
    beltIds: Object.freeze(['alpine_snowpeak', 'snow_divide']),
    accentLuminescence: Object.freeze([]),
    recommendedWeight: 1.1,
    footprintRadiusM: 2.25,
    heightM: 3.8,
    silhouetteRole: 'horizontal_flagged_krummholz_landmark',
  }),
  [CINDER_BONSAI_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['volcanic_cinder_badlands']),
    macroBiome: 'volcanic_ash',
    beltIds: Object.freeze(['volcanic_cinder_badlands', 'copper_uplands']),
    accentLuminescence: Object.freeze(['ember_orange']),
    recommendedWeight: 1.0,
    footprintRadiusM: 1.775,
    heightM: 4.35,
    silhouetteRole: 'gnarled_emberleaf_bonsai_landmark',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: ELDER_HEARTTREE_ID,
    name: '低语古林拱心巨树',
    nameEn: 'Giant Whispering Elder Hearttree',
    vs: 0.05,
    subGroup: 'whispering_forest',
    habitatLabel: '低语古林秘境',
    bounds: {
      min: { x: -2.5, y: 0, z: -2.4 },
      max: { x: 2.5, y: 6.35, z: 2.4 },
    },
    materialKeys: ['emissive_rune', 'endgrain', 'foliage', 'soil', 'stone', 'timber'],
  },
  {
    id: MANGROVE_ID,
    name: '迷雾灯笼红树丛',
    nameEn: 'Mire Lantern Mangrove Cluster',
    vs: 0.05,
    subGroup: 'mist_marsh',
    habitatLabel: '迷雾沼泽泥丘',
    bounds: {
      min: { x: -2.025, y: 0, z: -1.95 },
      max: { x: 2.025, y: 4.75, z: 1.95 },
    },
    materialKeys: ['emissive_rune', 'endgrain', 'foliage', 'sand', 'silk', 'soil', 'stone', 'timber'],
  },
  {
    id: BAOBAB_ID,
    name: '炽阳猴面包仙人掌绿洲',
    nameEn: 'Desert Sunbloom Baobab Succulent',
    vs: 0.05,
    subGroup: 'amber_canyon_badlands',
    habitatLabel: '琥珀峡谷荒漠',
    bounds: {
      min: { x: -2.025, y: 0, z: -2.0 },
      max: { x: 2.025, y: 5.0, z: 2.0 },
    },
    materialKeys: ['ashlar', 'endgrain', 'foliage', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    id: KRUMMHOLZ_ID,
    name: '风蚀高寒偃松',
    nameEn: 'Alpine Windsculpted Krummholz Pine',
    vs: 0.05,
    subGroup: 'alpine_snowpeak',
    habitatLabel: '雪峰花岗岩碎石坡',
    bounds: {
      min: { x: -2.25, y: 0, z: -1.725 },
      max: { x: 2.25, y: 3.8, z: 1.725 },
    },
    materialKeys: ['endgrain', 'foliage', 'ice', 'sand', 'snow', 'soil', 'stone', 'timber'],
  },
  {
    id: CINDER_BONSAI_ID,
    name: '余烬叶火山盆景铁木',
    nameEn: 'Cinder Emberleaf Ash Bonsai',
    vs: 0.05,
    subGroup: 'volcanic_cinder_badlands',
    habitatLabel: '灰烬火山玄武岩荒原',
    bounds: {
      min: { x: -1.775, y: 0, z: -1.7 },
      max: { x: 1.775, y: 4.35, z: 1.7 },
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
  const rawBuild = BUILDERS[spec.id];
  const { id, name, nameEn, vs } = spec;
  const link = RARE_FLORA_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name}，扎根于${spec.habitatLabel}的巨型奇幻地标生态群落，按 ${vs}m 微体素精雕，构成远景剪影与近景探索焦点。`;
  const tags = Object.freeze([
    'rare_biome_landmarks_and_fungi',
    'flora',
    'landmark',
    'signature_flora',
    spec.subGroup,
    link.silhouetteRole,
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
      tag: 'flora_landmark_solid',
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
    dryShell: true,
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

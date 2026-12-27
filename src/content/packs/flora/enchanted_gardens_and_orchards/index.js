/**
 * @file src/content/packs/flora/enchanted_gardens_and_orchards/index.js
 * Lazy zero-Three.js palace gardens, productive orchards & oasis botanical
 * centerpiece pack (`pack_enchanted_gardens_and_orchards`, 5 BiomeAndLandformBase anchors).
 *
 * Exports `GARDEN_ORCHARD_LINKS`, `ENTRIES`, `entries`, `pack`, and default.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  APPLE_TREE_ID,
  CHERRY_TREE_ID,
  MOONFLOWER_ARCH_ID,
  buildOrchardGoldenAppleTrellisTree,
  buildPalaceCherryBlossomCourtyardTree,
  buildSilverwoodsMoonflowerTrellisArch,
} from './gardensA.js';
import {
  DATE_PALM_ID,
  HERB_PLANTER_ID,
  buildAbbeyMedicinalHerbPlanterBed,
  buildDesertDatePalmOasisCluster,
} from './gardensB.js';

export const PACK_ID = 'pack_enchanted_gardens_and_orchards';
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
  [CHERRY_TREE_ID]: buildPalaceCherryBlossomCourtyardTree,
  [APPLE_TREE_ID]: buildOrchardGoldenAppleTrellisTree,
  [MOONFLOWER_ARCH_ID]: buildSilverwoodsMoonflowerTrellisArch,
  [DATE_PALM_ID]: buildDesertDatePalmOasisCluster,
  [HERB_PLANTER_ID]: buildAbbeyMedicinalHerbPlanterBed,
});

export const GARDEN_ORCHARD_LINKS = Object.freeze({
  wildflower_meadow: Object.freeze({
    macroBiome: 'sunlit_heartland',
    beltIds: Object.freeze(['wildflower_meadow', 'royal_courtyard', 'monastic_cloister']),
    polityIds: Object.freeze(['kingdom_morningstar']),
    assetIds: Object.freeze([CHERRY_TREE_ID, APPLE_TREE_ID, HERB_PLANTER_ID]),
    silhouetteClass: 'courtyard_orchard_and_herb_centerpieces',
  }),
  whispering_forest: Object.freeze({
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['silverwoods', 'whispering_forest']),
    polityIds: Object.freeze(['concord_emerald_bough']),
    assetIds: Object.freeze([MOONFLOWER_ARCH_ID]),
    silhouetteClass: 'moonflower_elven_arbor_anchor',
  }),
  amber_canyon_badlands: Object.freeze({
    macroBiome: 'sunscorched_desert',
    beltIds: Object.freeze(['amber_canyon_badlands', 'oasis_basin']),
    polityIds: Object.freeze(['kingdom_greyharbor_south', 'neutral_steppe_nomad_khanate']),
    assetIds: Object.freeze([DATE_PALM_ID]),
    silhouetteClass: 'oasis_date_palm_cluster_anchor',
  }),
  [CHERRY_TREE_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['wildflower_meadow']),
    polityId: 'kingdom_morningstar',
    macroBiome: 'sunlit_heartland',
    accentLuminescence: Object.freeze([]),
    recommendedWeight: 1.0,
    footprintRadiusM: 2.15,
    heightM: 4.75,
    silhouetteRole: 'palace_cherry_blossom_courtyard_tree',
  }),
  [APPLE_TREE_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['wildflower_meadow']),
    polityId: 'kingdom_morningstar',
    macroBiome: 'sunlit_heartland',
    accentLuminescence: Object.freeze([]),
    recommendedWeight: 1.1,
    footprintRadiusM: 2.025,
    heightM: 4.3,
    silhouetteRole: 'orchard_golden_apple_trellis_tree',
  }),
  [MOONFLOWER_ARCH_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['whispering_forest']),
    polityId: 'concord_emerald_bough',
    macroBiome: 'emerald_forest',
    accentLuminescence: Object.freeze(['cerulean_emerald']),
    recommendedWeight: 0.9,
    footprintRadiusM: 1.96,
    heightM: 4.28,
    silhouetteRole: 'silverwoods_moonflower_trellis_arch',
  }),
  [DATE_PALM_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['amber_canyon_badlands']),
    polityId: 'kingdom_greyharbor_south',
    macroBiome: 'sunscorched_desert',
    accentLuminescence: Object.freeze([]),
    recommendedWeight: 1.0,
    footprintRadiusM: 2.05,
    heightM: 5.35,
    silhouetteRole: 'desert_date_palm_oasis_cluster',
  }),
  [HERB_PLANTER_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['wildflower_meadow']),
    polityId: 'kingdom_morningstar',
    macroBiome: 'sunlit_heartland',
    accentLuminescence: Object.freeze([]),
    recommendedWeight: 1.0,
    footprintRadiusM: 1.82,
    heightM: 1.84,
    silhouetteRole: 'abbey_medicinal_herb_planter_bed',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: CHERRY_TREE_ID,
    name: '宫廷八角池绯樱树',
    nameEn: 'Palace Cherry Blossom Courtyard Tree',
    vs: 0.05,
    subGroup: 'wildflower_meadow',
    habitatLabel: '晨星王国宫廷庭院',
    bounds: {
      min: { x: -2.15, y: 0, z: -2.0 },
      max: { x: 2.15, y: 4.75, z: 2.0 },
    },
    materialKeys: ['ashlar', 'brass', 'endgrain', 'foliage', 'soil', 'stone', 'timber'],
  },
  {
    id: APPLE_TREE_ID,
    name: '金果藤架苹果老树',
    nameEn: 'Orchard Golden Apple Trellis Tree',
    vs: 0.05,
    subGroup: 'wildflower_meadow',
    habitatLabel: '晨星王国乡间果园',
    bounds: {
      min: { x: -2.025, y: 0, z: -1.9 },
      max: { x: 2.025, y: 4.3, z: 1.9 },
    },
    materialKeys: ['endgrain', 'foliage', 'glaze', 'iron', 'soil', 'stone', 'thatch', 'timber'],
  },
  {
    id: MOONFLOWER_ARCH_ID,
    name: '银林月花白桦拱架',
    nameEn: 'Silverwoods Moonflower Trellis Arch',
    vs: 0.04,
    subGroup: 'whispering_forest',
    habitatLabel: '翡枝盟约银林花廊',
    bounds: {
      min: { x: -1.96, y: 0, z: -1.22 },
      max: { x: 1.96, y: 4.28, z: 1.22 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'endgrain', 'foliage', 'silk', 'soil', 'stone', 'timber'],
  },
  {
    id: DATE_PALM_ID,
    name: '绿洲三干金枣椰林',
    nameEn: 'Desert Date Palm Oasis Cluster',
    vs: 0.05,
    subGroup: 'amber_canyon_badlands',
    habitatLabel: '琥珀峡谷砂岩绿洲',
    bounds: {
      min: { x: -2.05, y: 0, z: -1.85 },
      max: { x: 2.05, y: 5.35, z: 1.85 },
    },
    materialKeys: ['ashlar', 'endgrain', 'foliage', 'glaze', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    id: HERB_PLANTER_ID,
    name: '修道院药草石坛日晷',
    nameEn: 'Abbey Medicinal Herb Planter Bed',
    vs: 0.04,
    subGroup: 'wildflower_meadow',
    habitatLabel: '晨星王国修道院回廊',
    bounds: {
      min: { x: -1.82, y: 0, z: -1.42 },
      max: { x: 1.82, y: 1.84, z: 1.42 },
    },
    materialKeys: ['ashlar', 'brass', 'endgrain', 'foliage', 'silk', 'soil', 'stone', 'timber'],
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
  const link = GARDEN_ORCHARD_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name}，点缀于${spec.habitatLabel}的园林与果园生态景观核心，按 ${vs}m 微体素精雕，呈现繁花、丰硕果实与石木匠艺。`;
  const tags = Object.freeze([
    'enchanted_gardens_and_orchards',
    'flora',
    'garden',
    'centerpiece',
    spec.subGroup,
    link.silhouetteRole,
    link.polityId,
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
      tag: 'flora_garden_solid',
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

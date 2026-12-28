/**
 * @file src/content/packs/biomes/coastal_and_alpine_landforms/index.js
 * Lazy zero-Three.js sculptural macro-terrain geological & biome landform pack
 * (`pack_coastal_and_alpine_landforms`, 5 BiomeAndLandformBase outcrops at vs = 0.05m).
 *
 * Exports `LANDFORM_BIOME_LINKS`, `ENTRIES`, `entries`, `pack`, and default.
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
import {
  ID_CANYON_HOODOO,
  ID_ICICLE_CLIFF,
  ID_TIDEPOOL_ROCK,
  VOXEL_SIZE_METERS,
  buildAlpineFrozenIcicleCliffWall,
  buildCanyonRedSandstoneHoodooSpire,
  buildCoastalBasaltTidepoolRock,
} from './landformsA.js';
import {
  ID_BASALT_CLUSTER,
  ID_FALLEN_LOG,
  buildVolcanicHexagonalBasaltCluster,
  buildWoodlandMossyFallenGiantLog,
} from './landformsB.js';

export const PACK_ID = 'pack_coastal_and_alpine_landforms';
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

const CATEGORY = 'biome_wonder';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  [ID_TIDEPOOL_ROCK]: buildCoastalBasaltTidepoolRock,
  [ID_ICICLE_CLIFF]: buildAlpineFrozenIcicleCliffWall,
  [ID_CANYON_HOODOO]: buildCanyonRedSandstoneHoodooSpire,
  [ID_FALLEN_LOG]: buildWoodlandMossyFallenGiantLog,
  [ID_BASALT_CLUSTER]: buildVolcanicHexagonalBasaltCluster,
});

const TIDEPOOL_FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'coastal_tidepool_basin',
    kind: 'tidepool_basin',
    initialMass: 0,
    dryShell: true,
    forbidStaticWater: true,
    closedShell: true,
    rimY: 0.9,
    floorY: 0.4,
    innerRadiusM: 0.786,
  }),
]);

export const LANDFORM_BIOME_LINKS = Object.freeze({
  coastal_saltmarsh_harbor: Object.freeze({
    macroBiome: 'coastal_harbor',
    beltIds: Object.freeze(['coastal_bay', 'mist_marsh']),
    assetIds: Object.freeze([ID_TIDEPOOL_ROCK]),
    silhouetteClass: 'stratified_basalt_tidepool_rock_anchor',
  }),
  alpine_snowpeak: Object.freeze({
    macroBiome: 'highland_alpine',
    beltIds: Object.freeze(['alpine_snowpeak', 'white_horn_range', 'snow_divide']),
    assetIds: Object.freeze([ID_ICICLE_CLIFF]),
    silhouetteClass: 'frozen_icicle_cliff_curtain_anchor',
  }),
  amber_canyon_badlands: Object.freeze({
    macroBiome: 'terracotta_canyon',
    beltIds: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    assetIds: Object.freeze([ID_CANYON_HOODOO]),
    silhouetteClass: 'cantilevered_sandstone_hoodoo_anchor',
  }),
  ancient_dense_pinewood: Object.freeze({
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['ancient_dense_pinewood', 'silverwoods']),
    assetIds: Object.freeze([ID_FALLEN_LOG]),
    silhouetteClass: 'hollow_mossy_fallen_log_anchor',
  }),
  cinder_charred_thicket: Object.freeze({
    macroBiome: 'volcanic_ash',
    beltIds: Object.freeze(['cinder_charred_thicket', 'copper_uplands']),
    assetIds: Object.freeze([ID_BASALT_CLUSTER]),
    silhouetteClass: 'columnar_basalt_rift_cluster_anchor',
  }),
  [ID_TIDEPOOL_ROCK]: Object.freeze({
    targetSubBiomes: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiome: 'coastal_harbor',
    beltIds: Object.freeze(['coastal_bay', 'mist_marsh']),
    forbidStaticWater: true,
    dryBasinGlaze: true,
    footprintRadiusM: 2.425,
    heightM: 3.75,
    silhouetteRole: 'stratified_coastal_tidepool_outcrop',
  }),
  [ID_ICICLE_CLIFF]: Object.freeze({
    targetSubBiomes: Object.freeze(['alpine_snowpeak']),
    macroBiome: 'highland_alpine',
    beltIds: Object.freeze(['alpine_snowpeak', 'white_horn_range']),
    forbidStaticWater: true,
    footprintRadiusM: 2.225,
    heightM: 5.05,
    silhouetteRole: 'alpine_icicle_cliff_wall_outcrop',
  }),
  [ID_CANYON_HOODOO]: Object.freeze({
    targetSubBiomes: Object.freeze(['amber_canyon_badlands']),
    macroBiome: 'terracotta_canyon',
    beltIds: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    forbidStaticWater: true,
    footprintRadiusM: 2.1,
    heightM: 5.75,
    silhouetteRole: 'cantilevered_canyon_hoodoo_outcrop',
  }),
  [ID_FALLEN_LOG]: Object.freeze({
    targetSubBiomes: Object.freeze(['ancient_dense_pinewood']),
    macroBiome: 'emerald_forest',
    beltIds: Object.freeze(['ancient_dense_pinewood', 'silverwoods']),
    forbidStaticWater: true,
    footprintRadiusM: 2.9,
    heightM: 2.6,
    silhouetteRole: 'hollow_fallen_giant_oak_log_outcrop',
  }),
  [ID_BASALT_CLUSTER]: Object.freeze({
    targetSubBiomes: Object.freeze(['cinder_charred_thicket']),
    macroBiome: 'volcanic_ash',
    beltIds: Object.freeze(['cinder_charred_thicket', 'copper_uplands']),
    forbidStaticWater: true,
    footprintRadiusM: 2.4,
    heightM: 4.8,
    silhouetteRole: 'hexagonal_volcanic_basalt_cluster_outcrop',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: ID_TIDEPOOL_ROCK,
    name: '海岸层理玄武岩潮汐礁岩',
    nameEn: 'Coastal Basalt Tidepool Rock',
    subGroup: 'coastal_saltmarsh_harbor',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.425, y: 0, z: -2.15 },
      max: { x: 2.425, y: 3.75, z: 2.15 },
    },
    materialKeys: ['ashlar', 'foliage', 'glaze', 'plaster', 'sand', 'soil', 'stone'],
    fluidContainers: TIDEPOOL_FLUID_CONTAINERS,
  },
  {
    id: ID_ICICLE_CLIFF,
    name: '高山冰瀑悬檐花岗岩绝壁',
    nameEn: 'Alpine Frozen Icicle Cliff Wall',
    subGroup: 'alpine_snowpeak',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.225, y: 0, z: -1.925 },
      max: { x: 2.225, y: 5.05, z: 1.925 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'glaze', 'ice', 'snow', 'stone'],
    fluidContainers: Object.freeze([]),
  },
  {
    id: ID_CANYON_HOODOO,
    name: '琥珀峡谷红砂岩悬帽石柱',
    nameEn: 'Canyon Red Sandstone Hoodoo Spire',
    subGroup: 'amber_canyon_badlands',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.1, y: 0, z: -2.05 },
      max: { x: 2.1, y: 5.75, z: 2.05 },
    },
    materialKeys: ['ashlar', 'foliage', 'plaster', 'sand', 'stone', 'timber'],
    fluidContainers: Object.freeze([]),
  },
  {
    id: ID_FALLEN_LOG,
    name: '古林苔覆空心倒伏巨木',
    nameEn: 'Woodland Mossy Fallen Giant Log',
    subGroup: 'ancient_dense_pinewood',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.9, y: 0, z: -1.75 },
      max: { x: 2.9, y: 2.6, z: 1.75 },
    },
    materialKeys: ['endgrain', 'foliage', 'plaster', 'soil', 'stone', 'timber'],
    fluidContainers: Object.freeze([]),
  },
  {
    id: ID_BASALT_CLUSTER,
    name: '焦烬裂脉六方玄武岩柱群',
    nameEn: 'Volcanic Hexagonal Basalt Cluster',
    subGroup: 'cinder_charred_thicket',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.4, y: 0, z: -2.275 },
      max: { x: 2.4, y: 4.8, z: 2.275 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'glaze', 'sand', 'soil', 'stone'],
    fluidContainers: Object.freeze([]),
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
  const link = LANDFORM_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name} (${nameEn}), macro-terrain geological landform sculpted at ${vs}m micro-voxel precision for ${spec.subGroup}.`;
  const tags = Object.freeze([
    'coastal_and_alpine_landforms',
    'landform',
    'geology',
    'dry_shell',
    link.silhouetteRole,
    spec.subGroup,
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
      tag: 'landform_outcrop_solid',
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
      floraTypes: [],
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
    fluidContainers: spec.fluidContainers,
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
  landformBiomeLinks: LANDFORM_BIOME_LINKS,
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

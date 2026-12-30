/**
 * @file src/content/packs/biomes/biome_geological_nodes/index.js
 * Lazy zero-Three.js sub-biome geological wonders, harvestable ore nodes &
 * elemental outcrops pack (`pack_biome_geological_nodes`, 6 BiomeAndLandformBase entries).
 *
 * Targets 6 distinct sub-biomes:
 * - `geo_cinder_obsidian_fumarole_spire` (`cinder_charred_thicket`)
 * - `geo_udk_biolum_quartz_geode_cluster` (`underdark_mycelium_cavern`)
 * - `geo_karst_salt_terrace_stalagmite` (`deepwell_salt_karst_darkriver`, dry glazed pools)
 * - `geo_alpine_glacier_mithril_outcrop` (`alpine_frost_ridge`)
 * - `geo_desert_amber_hoodoo_pillar` (`amber_canyon_badlands`)
 * - `geo_coastal_basalt_tidepool_arch` (`coastal_saltmarsh_harbor`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only,
 * zero static water/oil/magma, zero matte_voxel, zero spaced middots, zero emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ID_FUMAROLE,
  ID_GEODE,
  ID_KARST,
  VOXEL_SIZE_METERS,
  buildCinderObsidianFumaroleSpire,
  buildKarstSaltTerraceStalagmite,
  buildUdkBiolumQuartzGeodeCluster,
} from './geoNodesA.js';
import {
  ID_COASTAL_ARCH,
  ID_HOODOO,
  ID_MITHRIL,
  buildAlpineGlacierMithrilOutcrop,
  buildCoastalBasaltTidepoolArch,
  buildDesertAmberHoodooPillar,
} from './geoNodesB.js';

export const PACK_ID = 'pack_biome_geological_nodes';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'biomes';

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

/**
 * Canonical mapping binding each geological outcrop to its exact Wave 1A sub-biome,
 * macro biome, harvestable resource role, and surface characteristics.
 */
export const GEOLOGICAL_SUB_BIOME_LINKS = Object.freeze({
  [ID_FUMAROLE]: Object.freeze({
    targetSubBiomes: Object.freeze(['cinder_charred_thicket']),
    macroBiome: 'volcanic_ash',
    beltIds: Object.freeze(['copper_uplands']),
    resourceRole: 'obsidian_and_sulfur_vent',
    harvestableYields: Object.freeze(['volcanic_obsidian', 'sulfur_crust', 'ember_cinder']),
    forbidStaticWater: true,
    elevationRangeM: Object.freeze([42, 220]),
    footprintRadiusM: 1.62,
    heightM: 3.8,
  }),
  [ID_GEODE]: Object.freeze({
    targetSubBiomes: Object.freeze(['underdark_mycelium_cavern']),
    macroBiome: 'underdark_cavern',
    beltIds: Object.freeze(['deepwell_stratum_3', 'deepwell_stratum_4']),
    resourceRole: 'bioluminescent_quartz_geode',
    harvestableYields: Object.freeze(['luminous_cyan_quartz', 'amethyst_geode_shard']),
    forbidStaticWater: true,
    elevationRangeM: Object.freeze([-180, -24]),
    footprintRadiusM: 1.46,
    heightM: 2.56,
  }),
  [ID_KARST]: Object.freeze({
    targetSubBiomes: Object.freeze(['deepwell_salt_karst_darkriver']),
    macroBiome: 'salt_karst',
    beltIds: Object.freeze(['deepwell_stratum_2', 'deepwell_stratum_4']),
    resourceRole: 'mineral_salt_and_travertine_formation',
    harvestableYields: Object.freeze(['karst_halite_salt', 'travertine_calcium_core']),
    forbidStaticWater: true,
    dryBasinGlaze: true,
    elevationRangeM: Object.freeze([-160, -16]),
    footprintRadiusM: 1.58,
    heightM: 3.6,
  }),
  [ID_MITHRIL]: Object.freeze({
    targetSubBiomes: Object.freeze(['alpine_frost_ridge']),
    macroBiome: 'alpine_snowpeak',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide']),
    resourceRole: 'glacier_mithril_ore_node',
    harvestableYields: Object.freeze(['raw_mithril_ore', 'glacier_rime_crystal']),
    forbidStaticWater: true,
    elevationRangeM: Object.freeze([96, 265]),
    footprintRadiusM: 1.42,
    heightM: 2.64,
  }),
  [ID_HOODOO]: Object.freeze({
    targetSubBiomes: Object.freeze(['amber_canyon_badlands']),
    macroBiome: 'terracotta_canyon',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    resourceRole: 'stratified_sandstone_landmark_pillar',
    harvestableYields: Object.freeze(['amber_ironstone_seam', 'red_ochre_pigment']),
    forbidStaticWater: true,
    elevationRangeM: Object.freeze([28, 165]),
    footprintRadiusM: 1.4,
    heightM: 4.28,
  }),
  [ID_COASTAL_ARCH]: Object.freeze({
    targetSubBiomes: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiome: 'coastal_harbor',
    beltIds: Object.freeze(['coastal_bay', 'mist_marsh']),
    resourceRole: 'columnar_basalt_intertidal_arch',
    harvestableYields: Object.freeze(['sea_kelp_bundle', 'calcified_barnacle_shell', 'columnar_basalt']),
    forbidStaticWater: true,
    elevationRangeM: Object.freeze([0, 14]),
    footprintRadiusM: 2.22,
    heightM: 3.24,
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: ID_FUMAROLE,
    name: '焦烬黑曜石喷气火山锥',
    nameEn: 'Cinder Obsidian Fumarole Spire',
    subGroup: 'cinder_charred_thicket',
    vs: VOXEL_SIZE_METERS,
    buildFn: buildCinderObsidianFumaroleSpire,
    bounds: {
      min: { x: -1.62, y: 0, z: -1.54 },
      max: { x: 1.62, y: 3.8, z: 1.54 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'glaze', 'sand', 'soil', 'stone'],
  },
  {
    id: ID_GEODE,
    name: '幽暗荧辉石英晶洞簇',
    nameEn: 'Bioluminescent Quartz Geode Cluster',
    subGroup: 'underdark_mycelium_cavern',
    vs: VOXEL_SIZE_METERS,
    buildFn: buildUdkBiolumQuartzGeodeCluster,
    bounds: {
      min: { x: -1.46, y: 0, z: -1.34 },
      max: { x: 1.46, y: 2.56, z: 1.34 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'glass', 'glaze', 'soil', 'stone'],
  },
  {
    id: ID_KARST,
    name: '岩溶盐阶钙华石笋',
    nameEn: 'Karst Salt Terrace Stalagmite',
    subGroup: 'deepwell_salt_karst_darkriver',
    vs: VOXEL_SIZE_METERS,
    buildFn: buildKarstSaltTerraceStalagmite,
    bounds: {
      min: { x: -1.58, y: 0, z: -1.5 },
      max: { x: 1.58, y: 3.6, z: 1.5 },
    },
    materialKeys: ['ashlar', 'glaze', 'plaster', 'sand', 'stone'],
  },
  {
    id: ID_MITHRIL,
    name: '冰川裂脉秘银矿露头',
    nameEn: 'Alpine Glacier Veinsilver Outcrop',
    subGroup: 'alpine_frost_ridge',
    vs: VOXEL_SIZE_METERS,
    buildFn: buildAlpineGlacierMithrilOutcrop,
    bounds: {
      min: { x: -1.42, y: 0, z: -1.34 },
      max: { x: 1.42, y: 2.64, z: 1.34 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'forged_metal', 'ice', 'snow', 'stone'],
  },
  {
    id: ID_HOODOO,
    name: '琥珀峡谷风蚀岩柱',
    nameEn: 'Desert Amber Hoodoo Pillar',
    subGroup: 'amber_canyon_badlands',
    vs: VOXEL_SIZE_METERS,
    buildFn: buildDesertAmberHoodooPillar,
    bounds: {
      min: { x: -1.38, y: 0, z: -1.32 },
      max: { x: 1.38, y: 4.28, z: 1.32 },
    },
    materialKeys: ['ashlar', 'glaze', 'plaster', 'sand', 'stone'],
  },
  {
    id: ID_COASTAL_ARCH,
    name: '海岸柱状玄武岩潮汐拱门',
    nameEn: 'Coastal Basalt Tidepool Arch',
    subGroup: 'coastal_saltmarsh_harbor',
    vs: VOXEL_SIZE_METERS,
    buildFn: buildCoastalBasaltTidepoolArch,
    bounds: {
      min: { x: -2.22, y: 0, z: -1.36 },
      max: { x: 2.22, y: 3.24, z: 1.36 },
    },
    materialKeys: ['ashlar', 'foliage', 'plaster', 'sand', 'soil', 'stone'],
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
  const { id, name, nameEn, vs, buildFn } = spec;
  const link = GEOLOGICAL_SUB_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name} (${nameEn}), sub-biome geological wonder and harvestable mineral outcrop sculpted at ${vs}m micro-voxel precision for ${link.targetSubBiomes.join('/')}.`;
  const tags = Object.freeze([
    'biome_geological_nodes',
    'geology',
    'mineral_outcrop',
    'dry_shell',
    link.resourceRole,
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
      tag: 'geological_outcrop_solid',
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
    const handle = buildFn(innerCtx);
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
  geologicalSubBiomeLinks: GEOLOGICAL_SUB_BIOME_LINKS,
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

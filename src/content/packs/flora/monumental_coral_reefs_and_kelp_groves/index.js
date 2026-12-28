/**
 * @file src/content/packs/flora/monumental_coral_reefs_and_kelp_groves/index.js
 * Lazy zero-Three.js coastal coral reef, sea-anemone, giant kelp canopy,
 * pearl/nautilus shell grotto, and subterranean brine-bloom landmark pack
 * (`pack_monumental_coral_reefs_and_kelp_groves`, 5 BiomeAndLandformBase entries).
 *
 * Exports `CORAL_REEF_FLORA_LINKS`, `ENTRIES`, `entries`, `pack`, and default.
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
import { VOXEL_SIZE_METERS } from './coralFloraHelpers.js';
import {
  KELP_CANOPY_ID,
  SEA_ANEMONE_ID,
  STAGHORN_ARCH_ID,
  buildCrimsonStaghornCoralArch,
  buildGiantKelpRibbonCanopy,
  buildLuminousSeaAnemoneCluster,
} from './coralReefFloraA.js';
import {
  BRINE_BLOOM_ID,
  PEARL_GROTTO_ID,
  buildBioluminescentBrineBloom,
  buildPearlNautilusShellGrotto,
} from './coralReefFloraB.js';

export const PACK_ID = 'pack_monumental_coral_reefs_and_kelp_groves';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'flora';

export const POLITY_IDS = Object.freeze([
  'kingdom_greyharbor_south',
  'deepwell_delvers',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['BiomeAndLandformBase']);

const CATEGORY = 'flora';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  [STAGHORN_ARCH_ID]: buildCrimsonStaghornCoralArch,
  [SEA_ANEMONE_ID]: buildLuminousSeaAnemoneCluster,
  [KELP_CANOPY_ID]: buildGiantKelpRibbonCanopy,
  [PEARL_GROTTO_ID]: buildPearlNautilusShellGrotto,
  [BRINE_BLOOM_ID]: buildBioluminescentBrineBloom,
});

export const CORAL_REEF_FLORA_LINKS = Object.freeze({
  [STAGHORN_ARCH_ID]: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    targetSubBiomes: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiome: 'coastal_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'coastal_bay',
    beltIds: Object.freeze(['coastal_bay', 'mist_marsh']),
    rarityTier: 2,
    ecologicalRole: 'coastal_reef_arch_coral_habitat_landmark',
    footprintMeters: Object.freeze({ x: 4.4, y: 3.7, z: 2.7 }),
    forbidStaticWater: true,
    silhouetteRole: 'twin_crimson_staghorn_coral_arch',
  }),
  [SEA_ANEMONE_ID]: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    targetSubBiomes: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiome: 'coastal_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'coastal_bay',
    beltIds: Object.freeze(['coastal_bay', 'mist_marsh']),
    rarityTier: 3,
    ecologicalRole: 'intertidal_bioluminescent_anemone_basin_beacon',
    footprintMeters: Object.freeze({ x: 3.1, y: 1.9, z: 3.0 }),
    accentLuminescence: Object.freeze(['aqua_gold']),
    forbidStaticWater: true,
    silhouetteRole: 'dry_reef_basin_ringed_by_luminous_anemones',
  }),
  [KELP_CANOPY_ID]: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    targetSubBiomes: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiome: 'coastal_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'coastal_bay',
    beltIds: Object.freeze(['coastal_bay', 'mist_marsh']),
    rarityTier: 2,
    ecologicalRole: 'kelp_grove_vertical_canopy_shelter_anchor',
    footprintMeters: Object.freeze({ x: 3.6, y: 4.6, z: 3.4 }),
    forbidStaticWater: true,
    silhouetteRole: 'sweeping_giant_kelp_ribbon_canopy',
  }),
  [PEARL_GROTTO_ID]: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    targetSubBiomes: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiome: 'coastal_harbor',
    polity: 'kingdom_greyharbor_south',
    belt: 'coastal_bay',
    beltIds: Object.freeze(['coastal_bay', 'mist_marsh']),
    rarityTier: 3,
    ecologicalRole: 'coastal_sacred_shell_grotto_pearl_shrine',
    footprintMeters: Object.freeze({ x: 3.6, y: 2.2, z: 3.2 }),
    accentLuminescence: Object.freeze(['pearlescent_moon_white']),
    forbidStaticWater: true,
    silhouetteRole: 'fluted_clam_nautilus_pearl_grotto',
  }),
  [BRINE_BLOOM_ID]: Object.freeze({
    subBiome: 'deepwell_salt_karst_darkriver',
    targetSubBiomes: Object.freeze(['deepwell_salt_karst_darkriver']),
    macroBiome: 'deepwell_subterranean',
    polity: 'deepwell_delvers',
    belt: 'deepwell_karst',
    beltIds: Object.freeze(['deepwell_karst']),
    rarityTier: 4,
    ecologicalRole: 'subterranean_darkriver_shore_bioluminescent_beacon',
    footprintMeters: Object.freeze({ x: 3.2, y: 4.5, z: 3.0 }),
    accentLuminescence: Object.freeze(['turquoise_indigo']),
    forbidStaticWater: true,
    silhouetteRole: 'salt_karst_column_with_cave_lily_blooms',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: STAGHORN_ARCH_ID,
    name: '赤枝鹿角珊瑚拱礁',
    nameEn: 'Crimson Staghorn Coral Arch',
    subGroup: 'coastal_saltmarsh_harbor',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.2, y: 0, z: -1.35 },
      max: { x: 2.2, y: 3.7, z: 1.35 },
    },
    materialKeys: ['ashlar', 'foliage', 'glaze', 'sand', 'scale', 'silk', 'stone'],
  },
  {
    id: SEA_ANEMONE_ID,
    name: '荧冠紫青海葵礁盆',
    nameEn: 'Luminous Sea-Anemone Cluster',
    subGroup: 'coastal_saltmarsh_harbor',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -1.55, y: 0, z: -1.5 },
      max: { x: 1.55, y: 1.9, z: 1.5 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'foliage', 'glaze', 'sand', 'scale', 'silk', 'stone'],
  },
  {
    id: KELP_CANOPY_ID,
    name: '金囊巨带海藻穹林',
    nameEn: 'Giant Kelp Ribbon Canopy',
    subGroup: 'coastal_saltmarsh_harbor',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -1.8, y: 0, z: -1.7 },
      max: { x: 1.8, y: 4.6, z: 1.7 },
    },
    materialKeys: ['ashlar', 'foliage', 'glaze', 'sand', 'scale', 'silk', 'stone', 'timber'],
  },
  {
    id: PEARL_GROTTO_ID,
    name: '明珠鹦鹉螺贝窟',
    nameEn: 'Pearl Nautilus Shell Grotto',
    subGroup: 'coastal_saltmarsh_harbor',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -1.8, y: 0, z: -1.6 },
      max: { x: 1.8, y: 2.2, z: 1.6 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'foliage', 'glaze', 'sand', 'scale', 'silk', 'stone'],
  },
  {
    id: BRINE_BLOOM_ID,
    name: '暗河盐喀荧光兰柱',
    nameEn: 'Bioluminescent Brine Bloom',
    subGroup: 'deepwell_salt_karst_darkriver',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -1.6, y: 0, z: -1.5 },
      max: { x: 1.6, y: 4.5, z: 1.5 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'foliage', 'glaze', 'ice', 'sand', 'silk', 'stone'],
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
  const link = CORAL_REEF_FLORA_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name} (${nameEn}), sculpted coastal and brine-shore botanical landmark at ${vs}m micro-voxel precision for ${link.subBiome}.`;
  const tags = Object.freeze([
    'monumental_coral_reefs_and_kelp_groves',
    'flora',
    'coral_reef_landmark',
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
      tag: 'flora_coral_reef_solid',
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
    familyId: 'monumental_coral_reefs_and_kelp_groves',
    variantId: id,
    rarityTier: link.rarityTier,
    provenanceEligible: true,
    biomeTags: Object.freeze([link.subBiome, link.macroBiome, link.belt]),
    climateTags: Object.freeze([link.subBiome === 'deepwell_salt_karst_darkriver' ? 'subterranean_brine' : 'coastal_temperate']),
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
  coralReefFloraLinks: CORAL_REEF_FLORA_LINKS,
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

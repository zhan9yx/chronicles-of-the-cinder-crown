/**
 * @file src/content/packs/biomes/submerged_and_abyssal_wonders/index.js
 * Lazy zero-Three.js sculptural geological and crystalline biome wonder pack
 * (`pack_submerged_and_abyssal_wonders`, 4 BiomeAndLandformBase wonders at vs = 0.05m).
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
  ID_AMETHYST_GEODE,
  ID_CORAL_AMPHITHEATER,
  ID_LEVIATHAN_RIB_ARCH,
  ID_SPIRIT_ROOT_ARCH,
  VOXEL_SIZE_METERS,
} from './wonderPrimitives.js';
import {
  CORAL_FLUID_CONTAINERS,
  buildCoastalGiantCoralAmphitheater,
  buildDeepwellSplitAmethystGeode,
} from './wondersA.js';
import {
  buildCanyonLeviathanRibArch,
  buildMistfenPetrifiedSpiritRootArch,
} from './wondersB.js';

export const PACK_ID = 'pack_submerged_and_abyssal_wonders';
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
  [ID_CORAL_AMPHITHEATER]: buildCoastalGiantCoralAmphitheater,
  [ID_AMETHYST_GEODE]: buildDeepwellSplitAmethystGeode,
  [ID_LEVIATHAN_RIB_ARCH]: buildCanyonLeviathanRibArch,
  [ID_SPIRIT_ROOT_ARCH]: buildMistfenPetrifiedSpiritRootArch,
});

export const LANDFORM_BIOME_LINKS = Object.freeze({
  coastal_saltmarsh_harbor: Object.freeze({
    macroBiome: 'coastal_harbor',
    beltIds: Object.freeze(['coastal_bay', 'mist_marsh']),
    assetIds: Object.freeze([ID_CORAL_AMPHITHEATER]),
    silhouetteClass: 'giant_coral_reef_amphitheater_wonder',
  }),
  underdark_mycelium_cavern: Object.freeze({
    macroBiome: 'underdark_cavern',
    beltIds: Object.freeze(['deepwell_stratum_3', 'deepwell_stratum_4']),
    assetIds: Object.freeze([ID_AMETHYST_GEODE]),
    silhouetteClass: 'split_amethyst_geode_cavern_wonder',
  }),
  amber_canyon_badlands: Object.freeze({
    macroBiome: 'terracotta_canyon',
    beltIds: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    assetIds: Object.freeze([ID_LEVIATHAN_RIB_ARCH]),
    silhouetteClass: 'leviathan_fossil_rib_arch_wonder',
  }),
  mistfen_willow_mire: Object.freeze({
    macroBiome: 'mistfen_mire',
    beltIds: Object.freeze(['mistfen_willow_mire', 'mist_marsh']),
    assetIds: Object.freeze([ID_SPIRIT_ROOT_ARCH]),
    silhouetteClass: 'petrified_spirit_root_bridge_wonder',
  }),
  [ID_CORAL_AMPHITHEATER]: Object.freeze({
    targetSubBiomes: Object.freeze(['coastal_saltmarsh_harbor']),
    macroBiome: 'coastal_harbor',
    beltIds: Object.freeze(['coastal_bay', 'mist_marsh']),
    forbidStaticWater: true,
    dryBasinGlaze: true,
    footprintRadiusM: 2.4,
    heightM: 3.75,
    silhouetteRole: 'coral_amphitheater_clam_altar_wonder',
  }),
  [ID_AMETHYST_GEODE]: Object.freeze({
    targetSubBiomes: Object.freeze(['underdark_mycelium_cavern']),
    macroBiome: 'underdark_cavern',
    beltIds: Object.freeze(['deepwell_stratum_3', 'deepwell_stratum_4']),
    forbidStaticWater: true,
    footprintRadiusM: 2.3,
    heightM: 4.35,
    silhouetteRole: 'split_amethyst_geode_heart_wonder',
  }),
  [ID_LEVIATHAN_RIB_ARCH]: Object.freeze({
    targetSubBiomes: Object.freeze(['amber_canyon_badlands']),
    macroBiome: 'terracotta_canyon',
    beltIds: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    forbidStaticWater: true,
    footprintRadiusM: 2.55,
    heightM: 4.2,
    silhouetteRole: 'leviathan_fossil_rib_arch_wonder',
  }),
  [ID_SPIRIT_ROOT_ARCH]: Object.freeze({
    targetSubBiomes: Object.freeze(['mistfen_willow_mire']),
    macroBiome: 'mistfen_mire',
    beltIds: Object.freeze(['mistfen_willow_mire', 'mist_marsh']),
    forbidStaticWater: true,
    footprintRadiusM: 2.425,
    heightM: 4.4,
    silhouetteRole: 'petrified_spirit_root_arch_wonder',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: ID_CORAL_AMPHITHEATER,
    name: '海岸巨型珊瑚礁剧场',
    nameEn: 'Coastal Giant Coral Amphitheater',
    subGroup: 'coastal_saltmarsh_harbor',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.4, y: 0, z: -2.15 },
      max: { x: 2.4, y: 3.75, z: 2.15 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'foliage', 'glaze', 'plaster', 'sand', 'stone'],
    fluidContainers: CORAL_FLUID_CONTAINERS,
  },
  {
    id: ID_AMETHYST_GEODE,
    name: '深井裂心紫晶巨洞',
    nameEn: 'Deepwell Split Amethyst Geode',
    subGroup: 'underdark_mycelium_cavern',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.3, y: 0, z: -2.125 },
      max: { x: 2.3, y: 4.35, z: 2.125 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'glaze', 'plaster', 'soil', 'stone'],
    fluidContainers: Object.freeze([]),
  },
  {
    id: ID_LEVIATHAN_RIB_ARCH,
    name: '琥珀峡谷古鲲肋骨拱',
    nameEn: 'Canyon Leviathan Rib Arch',
    subGroup: 'amber_canyon_badlands',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.55, y: 0, z: -2.05 },
      max: { x: 2.55, y: 4.2, z: 2.05 },
    },
    materialKeys: ['ashlar', 'endgrain', 'foliage', 'plaster', 'sand', 'stone', 'timber'],
    fluidContainers: Object.freeze([]),
  },
  {
    id: ID_SPIRIT_ROOT_ARCH,
    name: '雾泽石化灵木根拱',
    nameEn: 'Mistfen Petrified Spirit Root Arch',
    subGroup: 'mistfen_willow_mire',
    vs: VOXEL_SIZE_METERS,
    bounds: {
      min: { x: -2.425, y: 0, z: -2.1 },
      max: { x: 2.425, y: 4.4, z: 2.1 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'endgrain', 'foliage', 'plaster', 'soil', 'stone', 'timber'],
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
  const lore = `${name} (${nameEn}), geological and crystalline biome wonder sculpted at ${vs}m micro-voxel precision for ${spec.subGroup}.`;
  const tags = Object.freeze([
    'submerged_and_abyssal_wonders',
    'biome_wonder',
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
      tag: 'biome_wonder_solid',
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

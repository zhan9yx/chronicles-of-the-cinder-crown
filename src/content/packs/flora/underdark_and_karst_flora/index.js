/**
 * @file src/content/packs/flora/underdark_and_karst_flora/index.js
 * Lazy zero-Three.js subterranean bioluminescent flora & karst fungal cluster pack
 * (`pack_underdark_and_karst_flora`, 5 distinct BiomeAndLandformBase flora clusters).
 *
 * Exports `UNDERDARK_FLORA_LINKS` targeting `underdark_mycelium_cavern` and
 * `deepwell_salt_karst_darkriver`.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  CRYSTAL_FERN_ID,
  MOREL_GROVE_ID,
  SPORE_BELL_TREE_ID,
  buildCrystalMossFernCluster,
  buildGiantLanternMorelGrove,
  buildHangingSporeBellTree,
} from './underdarkFloraA.js';
import {
  SALT_CORAL_ID,
  SHELF_ARCH_ID,
  buildKarstSaltCoralFanBush,
  buildLuminousShelfArchTrunk,
} from './underdarkFloraB.js';

export const PACK_ID = 'pack_underdark_and_karst_flora';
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
  [MOREL_GROVE_ID]: buildGiantLanternMorelGrove,
  [SPORE_BELL_TREE_ID]: buildHangingSporeBellTree,
  [CRYSTAL_FERN_ID]: buildCrystalMossFernCluster,
  [SALT_CORAL_ID]: buildKarstSaltCoralFanBush,
  [SHELF_ARCH_ID]: buildLuminousShelfArchTrunk,
});

export const UNDERDARK_FLORA_LINKS = Object.freeze({
  underdark_mycelium_cavern: Object.freeze({
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_mycelium']),
    assetIds: Object.freeze([
      MOREL_GROVE_ID,
      SPORE_BELL_TREE_ID,
      CRYSTAL_FERN_ID,
      SHELF_ARCH_ID,
    ]),
    groundLayerClass: 'bioluminescent_mycelium_grove',
    elevationRangeM: Object.freeze([-180, -18]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.84,
      mossBoost: 0.78,
      duffTint: Object.freeze([0.16, 0.22, 0.21]),
      surfaceNotes: 'Damp blue-slate basalt shelves, velvet jade cavern moss, indigo humus, and luminous spore-vein dust',
    }),
  }),
  deepwell_salt_karst_darkriver: Object.freeze({
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_karst']),
    assetIds: Object.freeze([
      SALT_CORAL_ID,
      CRYSTAL_FERN_ID,
      SHELF_ARCH_ID,
    ]),
    groundLayerClass: 'calcified_karst_rimstone_flora',
    elevationRangeM: Object.freeze([-220, -24]),
    groundDuffSignature: Object.freeze({
      turfDuffBlend: 0.32,
      mossBoost: 0.28,
      duffTint: Object.freeze([0.72, 0.71, 0.67]),
      surfaceNotes: 'Dry terraced travertine rimstone ledges, pearlescent salt grit, damp karst limestone, and mineral aqua shimmer',
    }),
  }),
  [MOREL_GROVE_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['underdark_mycelium_cavern']),
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_mycelium']),
    bioluminescence: Object.freeze(['amber', 'cyan']),
    recommendedWeight: 2.2,
    footprintRadiusM: 1.675,
    heightM: 4.2,
    silhouetteRole: 'clustered_lantern_fungi_beacon',
  }),
  [SPORE_BELL_TREE_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['underdark_mycelium_cavern']),
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_mycelium']),
    bioluminescence: Object.freeze(['lilac', 'violet']),
    recommendedWeight: 1.9,
    footprintRadiusM: 2.075,
    heightM: 4.8,
    silhouetteRole: 'arching_pendant_canopy_landmark',
  }),
  [CRYSTAL_FERN_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_mycelium', 'deepwell_karst']),
    bioluminescence: Object.freeze(['teal', 'aqua']),
    recommendedWeight: 2.4,
    footprintRadiusM: 1.4063,
    heightM: 2.0938,
    silhouetteRole: 'low_arching_crystalline_understory_accent',
  }),
  [SALT_CORAL_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['deepwell_salt_karst_darkriver']),
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_karst']),
    bioluminescence: Object.freeze(['aqua', 'pearlescent']),
    recommendedWeight: 2.3,
    footprintRadiusM: 1.3438,
    heightM: 2.4375,
    silhouetteRole: 'sculpted_travertine_coral_bank_accent',
  }),
  [SHELF_ARCH_ID]: Object.freeze({
    targetSubBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_mycelium', 'deepwell_karst']),
    bioluminescence: Object.freeze(['cyan', 'emerald']),
    recommendedWeight: 1.8,
    footprintRadiusM: 2.325,
    heightM: 2.6,
    silhouetteRole: 'bridging_arch_fallen_trunk_cover',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: MOREL_GROVE_ID,
    name: '巨型灯笼羊肚菌丛',
    nameEn: 'Giant Lantern Morel Grove',
    vs: 0.05,
    subGroup: 'underdark_mycelium_cavern',
    habitatLabel: '幽暗菌丝溶洞',
    bounds: {
      min: { x: -1.675, y: 0, z: -1.575 },
      max: { x: 1.675, y: 4.2, z: 1.575 },
    },
    materialKeys: ['emissive_rune', 'endgrain', 'foliage', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    id: SPORE_BELL_TREE_ID,
    name: '悬铃孢子伞菌树',
    nameEn: 'Hanging Spore Bell Tree',
    vs: 0.05,
    subGroup: 'underdark_mycelium_cavern',
    habitatLabel: '幽暗菌丝溶洞',
    bounds: {
      min: { x: -2.075, y: 0, z: -1.9 },
      max: { x: 2.075, y: 4.8, z: 1.9 },
    },
    materialKeys: ['emissive_rune', 'endgrain', 'foliage', 'silk', 'soil', 'stone', 'timber'],
  },
  {
    id: CRYSTAL_FERN_ID,
    name: '晶缘幽苔蕨簇',
    nameEn: 'Crystal Moss Fern Cluster',
    vs: 0.03125,
    subGroup: 'underdark_mycelium_cavern',
    habitatLabel: '幽暗菌丝溶洞与盐喀斯特过渡带',
    bounds: {
      min: { x: -1.4063, y: 0, z: -1.2031 },
      max: { x: 1.4063, y: 2.0938, z: 1.2031 },
    },
    materialKeys: ['emissive_rune', 'foliage', 'glass', 'sand', 'soil', 'stone', 'timber'],
  },
  {
    id: SALT_CORAL_ID,
    name: '盐喀斯特扇珊瑚灌簇',
    nameEn: 'Karst Salt Coral Fan Bush',
    vs: 0.03125,
    subGroup: 'deepwell_salt_karst_darkriver',
    habitatLabel: '深井盐喀斯特暗河',
    bounds: {
      min: { x: -1.3438, y: 0, z: -1.2656 },
      max: { x: 1.3438, y: 2.4375, z: 1.2656 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'glaze', 'plaster', 'sand', 'soil', 'stone'],
  },
  {
    id: SHELF_ARCH_ID,
    name: '辉菌拱桥朽木',
    nameEn: 'Luminous Shelf Arch Trunk',
    vs: 0.05,
    subGroup: 'underdark_mycelium_cavern',
    habitatLabel: '幽暗菌丝溶洞与暗河岸阶',
    bounds: {
      min: { x: -2.325, y: 0, z: -1.25 },
      max: { x: 2.325, y: 2.6, z: 1.25 },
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
  const link = UNDERDARK_FLORA_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const lore = `${name}，生长于${spec.habitatLabel}的地下微体素生态群落，借温和生物荧光与矿物微辉点亮幽邃洞穴。`;
  const tags = Object.freeze([
    'underdark_and_karst_flora',
    'flora',
    'subterranean',
    'cavern',
    'bioluminescent',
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
      tag: 'flora_subterranean_solid',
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

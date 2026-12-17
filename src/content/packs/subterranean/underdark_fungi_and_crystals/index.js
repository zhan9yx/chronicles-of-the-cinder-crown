/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/index.js
 * Wave 8 Track C Round C10 - Subagent 5/10 Lazy-Loadable Asset Pack:
 * `pack_c10_underdark_fungi_and_crystals` (domain: 'subterranean'), upgraded to
 * 32/32 full-pack V3 Mastercraft across Part 1 and Part 2.
 *
 * Exports 32 subterranean micro-voxel wonders (`c10_udk_*`):
 *   - 12 Giant Bioluminescent Fungi & Spore Flora (`SubterraneanStratumBiomeBase`)
 *   - 10 Karst Stalactites & Subterranean Crystal Clusters (`SubterraneanStratumBiomeBase`)
 *   - 10 Underground River Ferry Crossings & Cavern Ruins (`SubterraneanSparseEnclaveBase`)
 *
 * Every entry provides top-level `i18nKey` & `i18nLoreKey`, complete `discoveryMeta`
 * compliant with `validateAssetDiscoveryMeta`, grounded micro-voxel geometry (`min.y === 0`),
 * >= 11 exposed distinct colors, and 6-BFS 0 floating voxels.
 */

import {
  hashSeedString32,
  sampleDeterministicFbm2D,
  SubterraneanSparseEnclaveBase,
  SubterraneanStratumBiomeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  UDK_PALETTE,
  UDK_SHARED_MATERIAL_KEYS,
  buildUnderdarkDescriptorMetricsIndex,
  buildUnderdarkVisualHandle,
  createUnderdarkWonderStamper,
} from './underdarkVoxelMesher.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { FUNGI_AND_FLORA_SPECS } from './sculptorsFungiAndFlora.js';
import { CRYSTALS_AND_CROSSINGS_SPECS } from './sculptorsCrystalsAndCrossings.js';
import { upgradeSubterraneanPart1Entry } from './mastercraftPart1.js';
import { upgradeSubterraneanPart2Entry } from './mastercraftPart2.js';

const PACK_ID = 'pack_c10_underdark_fungi_and_crystals';
const EXPECTED_DECLARED_DRAW_CALLS = 2;
const DESCRIPTOR_METRICS_VOXEL_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_SUBMERGED_IDS = new Set([
  'c10_udk_cryst_amber_resin_outcrop',
  'c10_udk_cryst_amethyst_slant_cluster',
  'c10_udk_cryst_magnetite_dark_spire',
  'c10_udk_fungi_azure_moss_carpet',
  'c10_udk_fungi_mycelium_root_rock',
  'c10_udk_fungi_spiral_goldvein_shroom',
  'c10_udk_fungi_twin_violet_cap_tree',
  'c10_udk_ruin_cliff_plank_catwalk',
]);
const DESCRIPTOR_METRICS_BY_ID = buildUnderdarkDescriptorMetricsIndex(DESCRIPTOR_METRICS);

function verifyUnderdarkDescriptorMetrics(specs) {
  const knownIds = new Set();
  for (let i = 0; i < specs.length; i += 1) {
    const spec = specs[i];
    knownIds.add(spec.id);
    const measured = DESCRIPTOR_METRICS_BY_ID.get(spec.id);
    if (!measured) {
      throw new Error(`Missing descriptorMetrics.json row for "${spec.id}" in ${PACK_ID}`);
    }
    const expectedVoxelSize = Number(spec.voxelSizeMeters);
    if (
      !Number.isFinite(expectedVoxelSize) ||
      Math.abs(measured.voxelSizeMeters - expectedVoxelSize) > DESCRIPTOR_METRICS_VOXEL_EPSILON
    ) {
      throw new Error(
        `descriptorMetrics.json voxelSizeMeters mismatch for "${spec.id}": stored=${measured.voxelSizeMeters}, expected=${expectedVoxelSize}`
      );
    }
    if (measured.declaredVertices !== spec.declaredVertices) {
      throw new Error(
        `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, expected=${spec.declaredVertices}`
      );
    }
    if (measured.declaredPrimitives !== spec.declaredPrimitives) {
      throw new Error(
        `descriptorMetrics.json declaredPrimitives mismatch for "${spec.id}": stored=${measured.declaredPrimitives}, expected=${spec.declaredPrimitives}`
      );
    }
    if (measured.declaredDrawCalls !== EXPECTED_DECLARED_DRAW_CALLS) {
      throw new Error(
        `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${EXPECTED_DECLARED_DRAW_CALLS}`
      );
    }
    if (DESCRIPTOR_METRICS_SUBMERGED_IDS.has(spec.id) && !measured.submergedMeta) {
      throw new Error(`Missing descriptorMetrics.json submergedMeta for "${spec.id}" in ${PACK_ID}`);
    }
  }
  if (DESCRIPTOR_METRICS_BY_ID.size !== knownIds.size) {
    const extraIds = Array.from(DESCRIPTOR_METRICS_BY_ID.keys()).filter((id) => !knownIds.has(id));
    throw new Error(
      `Unexpected descriptorMetrics.json row count for ${PACK_ID}: expected ${knownIds.size}, got ${DESCRIPTOR_METRICS_BY_ID.size}${extraIds.length > 0 ? ` (extra: ${extraIds.join(', ')})` : ''}`
    );
  }
}

export const UNDERDARK_POLITY_IDS = Object.freeze([
  'commonwealth_copperanvil',
  'neutral_mistfen_apothecary_coven',
  'neutral_astral_monastic_order',
  'marches_ironthorn',
  'neutral_clockwork_relic_expedition',
]);

export const BASE_CLASSES_USED = Object.freeze([
  'SubterraneanStratumBiomeBase',
  'SubterraneanSparseEnclaveBase',
]);

export const CANONICAL_BIOME_TAGS = Object.freeze([
  'subterranean_fungal_forest',
  'crystal_cavern',
  'underground_river',
]);

export const CANONICAL_CLIMATE_TAGS = Object.freeze([
  'subterranean_humid',
]);

export const CANONICAL_CULTURE_TAGS = Object.freeze([
  'drow_enclave',
  'duergar_forge',
]);

function buildUnderdarkDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: `appsig_${spec.id}_v1`,
    biomeTags: CANONICAL_BIOME_TAGS,
    climateTags: CANONICAL_CLIMATE_TAGS,
    cultureTags: CANONICAL_CULTURE_TAGS,
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function createUnderdarkEntry(spec) {
  const i18nKey = `pack.c10.subterranean.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.subterranean.${spec.id}.lore`;
  const discoveryMeta = buildUnderdarkDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.boundsHalfW, y: 0, z: -spec.boundsHalfD }),
    max: Object.freeze({ x: spec.boundsHalfW, y: spec.boundsHeight, z: spec.boundsHalfD }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'subterranean_wonder_volume',
      bounds,
    }),
  ]);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([UDK_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([UDK_SHARED_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([UDK_SHARED_MATERIAL_KEYS[1]]),
  });

  const budget = Object.freeze({
    category: 'biome_wonder',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 240,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 18000,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: UDK_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const stampWonderFn = createUnderdarkWonderStamper(spec);
  const seedSalt = hashSeedString32(`c10_elev_${spec.id}`);

  function sampleElevationFn(wx, wz) {
    const wave = sampleDeterministicFbm2D(Number(wx || 0), Number(wz || 0), seedSalt, 3, 0.025);
    return Math.round(wave * 3.2 * 1000) / 1000;
  }

  const frozenSpec = Object.freeze({
    ...spec,
    discoveryMeta,
  });

  function createInstance() {
    if (spec.baseClass === 'SubterraneanSparseEnclaveBase') {
      return new SubterraneanSparseEnclaveBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        subterraneanFactionId: spec.subterraneanFactionId,
        minEnclaveSpacingM: 280,
        coverageDensityRatioVsSurface: 0.20,
        targetStratumIndices: [...spec.targetStratumIndices],
        causalInfrastructureType: spec.causalInfrastructureType,
        maxBuildingCount: 2,
        enclaveRadiusM: 28,
      });
    }

    const sIdx = spec.stratumIndex ?? 4;
    return new SubterraneanStratumBiomeBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      biomeKey: spec.id,
      stratumIndex: sIdx,
      stratumId: spec.id,
      nominalDepthBelowSurfaceM: -28 * sIdx,
      elevationRange: [-180, -20],
      moistureRange: [0.58, 0.94],
      temperatureRange: [0.28, 0.52],
      topTurfPalette: [UDK_PALETTE.basaltBase, UDK_PALETTE.slateWet, UDK_PALETTE.glowAzureMoss],
      subSoilPalette: [UDK_PALETTE.basaltDeep, UDK_PALETTE.limestoneDark],
      cliffStrataPalette: [UDK_PALETTE.limestoneDark, UDK_PALETTE.limestoneWarm, UDK_PALETTE.calciteCream],
      weatherPreference: 'cavern_mist',
      ambientMood: 'subterranean_biolume',
      floraTypes: ['bioluminescent_mushroom', 'spore_moss', 'cave_crystal'],
      terrainMorphology: {
        baseFloorY: 0,
        ceilingSpanM: 24,
        hillAmplitudeM: 3.6,
        terraceStepHeightM: 1.2,
        terraceBlendWeight: 0.52,
        stalactiteDensity: 0.48,
        riverChannelWidthM: 6.0,
        riverDepthM: 1.9,
        waterSurfaceOffsetM: -0.4,
        sunkenLakeThreshold: 0.24,
        hasLavaRift: false,
        lavaRiftWidthM: 0,
      },
      lightingProfile: {
        mode: 'bioluminescent_giant_fungi',
        skylightShaftProbability: 0.05,
        bioColdPrimaryHex: UDK_PALETTE.glowCyanBright,
        bioColdSecondaryHex: UDK_PALETTE.glowVioletBright,
        ambientLux: 0.36,
        fogHex: 0x1c2a38,
        fogDensity: 0.014,
      },
      floraAndWaterWeights: {
        grassCoverWeight: 0.12,
        mossAndFernWeight: 0.76,
        giantMushroomWeight: 0.88,
        stalagmiteWeight: 0.64,
        springWaterWeight: 0.58,
        sunkenReedWeight: 0.22,
        thermalVentWeight: 0.04,
      },
      sampleElevationFn,
      stampWonderFn,
    });
  }

  function buildVisual(ctx = {}) {
    const grid = spec.sculptFn();
    return buildUnderdarkVisualHandle(frozenSpec, grid, ctx);
  }

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'biome_wonder',
    domain: 'subterranean',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    discoveryMeta,
    createInstance,
    buildVisual,
  });
}

const ALL_UNDERDARK_SPECS = [...FUNGI_AND_FLORA_SPECS, ...CRYSTALS_AND_CROSSINGS_SPECS];

verifyUnderdarkDescriptorMetrics(ALL_UNDERDARK_SPECS);

export const UNDERDARK_WONDER_ENTRIES = Object.freeze(
  ALL_UNDERDARK_SPECS.map((spec) =>
    upgradeSubterraneanPart2Entry(upgradeSubterraneanPart1Entry(createUnderdarkEntry(spec)))
  )
);

export { UDK_SHARED_MATERIAL_KEYS };

const activePackDisposers = new Set();

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c10_underdark_fungi_and_crystals',
  packVersion: '1.0.0',
  domain: 'subterranean',
  polityIds: UNDERDARK_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: UNDERDARK_WONDER_ENTRIES,

  async load(scope = null) {
    const instances = UNDERDARK_WONDER_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelHook = null;

    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      activePackDisposers.delete(disposeLoaded);
      const fn = cancelHook;
      cancelHook = null;
      try {
        if (typeof fn === 'function' && (!scope || !scope.disposed)) {
          fn();
        }
      } finally {
        instances.length = 0;
      }
    };

    activePackDisposers.add(disposeLoaded);
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      try {
        const cancel = scope.onDispose(() => {
          cancelHook = null;
          disposeLoaded();
        });
        if (typeof cancel === 'function' && !disposed) {
          cancelHook = cancel;
        }
      } catch (err) {
        activePackDisposers.delete(disposeLoaded);
        disposed = true;
        instances.length = 0;
        throw err;
      }
    }

    return Object.freeze({
      packId: PACK_ID,
      entries: UNDERDARK_WONDER_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of UNDERDARK_WONDER_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'SubterraneanSparseEnclaveBase') {
        registry.registerSubterraneanSparseEnclave(inst);
      } else {
        registry.registerSubterraneanStratumBiome(inst);
      }
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const fn of Array.from(activePackDisposers)) {
      fn();
    }
    activePackDisposers.clear();
  },
});

export default pack;

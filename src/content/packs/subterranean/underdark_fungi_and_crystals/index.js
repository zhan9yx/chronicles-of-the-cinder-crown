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

import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _w7bS2Mod0 from './standalone/w7_wonder_c10_udk_cryst_amber_resin_outcrop.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c10_udk_cryst_amethyst_slant_cluster.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c10_udk_cryst_fluorite_hex_prism.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c10_udk_cryst_gypsum_blossom_wall.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c10_udk_cryst_magnetite_dark_spire.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c10_udk_cryst_moonwhite_radial_spray.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c10_udk_fungi_azure_moss_carpet.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c10_udk_fungi_coral_jade_tuft.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c10_udk_fungi_cyan_canopy_shroom.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c10_udk_fungi_darkriver_glow_algae.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c10_udk_fungi_fan_woodear_reef.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c10_udk_fungi_hanging_spore_vine.js';
import * as _w7bS2Mod12 from './standalone/w7_wonder_c10_udk_fungi_lantern_glow_cluster.js';
import * as _w7bS2Mod13 from './standalone/w7_wonder_c10_udk_fungi_mist_puffball_mound.js';
import * as _w7bS2Mod14 from './standalone/w7_wonder_c10_udk_fungi_mycelium_root_rock.js';
import * as _w7bS2Mod15 from './standalone/w7_wonder_c10_udk_fungi_speckled_jelly_cap.js';
import * as _w7bS2Mod16 from './standalone/w7_wonder_c10_udk_fungi_spiral_goldvein_shroom.js';
import * as _w7bS2Mod17 from './standalone/w7_wonder_c10_udk_fungi_twin_violet_cap_tree.js';
import * as _w7bS2Mod18 from './standalone/w7_wonder_c10_udk_karst_calcite_drapery.js';
import * as _w7bS2Mod19 from './standalone/w7_wonder_c10_udk_karst_stalagmite_pillar.js';
import * as _w7bS2Mod20 from './standalone/w7_wonder_c10_udk_karst_travertine_terrace_pool.js';
import * as _w7bS2Mod21 from './standalone/w7_wonder_c10_udk_ruin_bluestone_ferry_steps.js';
import * as _w7bS2Mod22 from './standalone/w7_wonder_c10_udk_ruin_cliff_plank_catwalk.js';
import * as _w7bS2Mod23 from './standalone/w7_wonder_c10_udk_ruin_drow_wrought_waylamp.js';
import * as _w7bS2Mod24 from './standalone/w7_wonder_c10_udk_ruin_duergar_riveted_marker.js';
import * as _w7bS2Mod25 from './standalone/w7_wonder_c10_udk_ruin_dugout_mooring_post.js';
import * as _w7bS2Mod26 from './standalone/w7_wonder_c10_udk_ruin_eddy_cobble_shoal.js';
import * as _w7bS2Mod27 from './standalone/w7_wonder_c10_udk_ruin_glowstone_waystele.js';
import * as _w7bS2Mod28 from './standalone/w7_wonder_c10_udk_ruin_mirror_still_pool.js';
import * as _w7bS2Mod29 from './standalone/w7_wonder_c10_udk_ruin_natural_chasm_arch.js';
import * as _w7bS2Mod30 from './standalone/w7_wonder_c10_udk_ruin_vent_cold_fount.js';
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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c10_udk_cryst_amber_resin_outcrop: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([54, 57, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -1.35, y: 0, z: -1.2 }), max: Object.freeze({ x: 1.35, y: 2.85, z: 1.2 }) }) }),
  c10_udk_cryst_amethyst_slant_cluster: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([107, 115, 103]), bounds: Object.freeze({ min: Object.freeze({ x: -2.675, y: 0, z: -2.575 }), max: Object.freeze({ x: 2.675, y: 5.75, z: 2.575 }) }) }),
  c10_udk_cryst_fluorite_hex_prism: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([98, 113, 99]), bounds: Object.freeze({ min: Object.freeze({ x: -2.45, y: 0, z: -2.475 }), max: Object.freeze({ x: 2.45, y: 5.65, z: 2.475 }) }) }),
  c10_udk_cryst_gypsum_blossom_wall: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([110, 103, 85]), bounds: Object.freeze({ min: Object.freeze({ x: -2.75, y: 0, z: -2.125 }), max: Object.freeze({ x: 2.75, y: 5.15, z: 2.125 }) }) }),
  c10_udk_cryst_magnetite_dark_spire: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([86, 125, 91]), bounds: Object.freeze({ min: Object.freeze({ x: -2.15, y: 0, z: -2.275 }), max: Object.freeze({ x: 2.15, y: 6.25, z: 2.275 }) }) }),
  c10_udk_cryst_moonwhite_radial_spray: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([101, 68, 98]), bounds: Object.freeze({ min: Object.freeze({ x: -2.525, y: 0, z: -2.45 }), max: Object.freeze({ x: 2.525, y: 3.4, z: 2.45 }) }) }),
  c10_udk_fungi_azure_moss_carpet: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([105, 21, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.625, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.625, y: 1.05, z: 2.625 }) }) }),
  c10_udk_fungi_coral_jade_tuft: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([90, 74, 91]), bounds: Object.freeze({ min: Object.freeze({ x: -2.25, y: 0, z: -2.275 }), max: Object.freeze({ x: 2.25, y: 3.7, z: 2.275 }) }) }),
  c10_udk_fungi_cyan_canopy_shroom: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([93, 86, 93]), bounds: Object.freeze({ min: Object.freeze({ x: -2.325, y: 0, z: -2.325 }), max: Object.freeze({ x: 2.325, y: 4.3, z: 2.325 }) }) }),
  c10_udk_fungi_darkriver_glow_algae: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([141, 22, 134]), bounds: Object.freeze({ min: Object.freeze({ x: -3.525, y: 0, z: -3.35 }), max: Object.freeze({ x: 3.525, y: 1.1, z: 3.35 }) }) }),
  c10_udk_fungi_fan_woodear_reef: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([133, 79, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -3.325, y: 0, z: -3.1 }), max: Object.freeze({ x: 3.325, y: 3.95, z: 3.1 }) }) }),
  c10_udk_fungi_hanging_spore_vine: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([137, 129, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -3.425, y: 0, z: -2.725 }), max: Object.freeze({ x: 3.425, y: 6.45, z: 2.725 }) }) }),
  c10_udk_fungi_lantern_glow_cluster: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([118, 109, 119]), bounds: Object.freeze({ min: Object.freeze({ x: -2.95, y: 0, z: -2.975 }), max: Object.freeze({ x: 2.95, y: 5.45, z: 2.975 }) }) }),
  c10_udk_fungi_mist_puffball_mound: Object.freeze({ mod: _w7bS2Mod13, vs: 0.05, span: Object.freeze([59, 49, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -1.475, y: 0, z: -1.45 }), max: Object.freeze({ x: 1.475, y: 2.45, z: 1.45 }) }) }),
  c10_udk_fungi_mycelium_root_rock: Object.freeze({ mod: _w7bS2Mod14, vs: 0.05, span: Object.freeze([55, 46, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -1.375, y: 0, z: -1.4 }), max: Object.freeze({ x: 1.375, y: 2.3, z: 1.4 }) }) }),
  c10_udk_fungi_speckled_jelly_cap: Object.freeze({ mod: _w7bS2Mod15, vs: 0.05, span: Object.freeze([55, 71, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -1.375, y: 0, z: -1.35 }), max: Object.freeze({ x: 1.375, y: 3.55, z: 1.35 }) }) }),
  c10_udk_fungi_spiral_goldvein_shroom: Object.freeze({ mod: _w7bS2Mod16, vs: 0.05, span: Object.freeze([50, 79, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -1.25, y: 0, z: -1.225 }), max: Object.freeze({ x: 1.25, y: 3.95, z: 1.225 }) }) }),
  c10_udk_fungi_twin_violet_cap_tree: Object.freeze({ mod: _w7bS2Mod17, vs: 0.05, span: Object.freeze([98, 117, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -2.45, y: 0, z: -2.4 }), max: Object.freeze({ x: 2.45, y: 5.85, z: 2.4 }) }) }),
  c10_udk_karst_calcite_drapery: Object.freeze({ mod: _w7bS2Mod18, vs: 0.05, span: Object.freeze([109, 117, 85]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.125 }), max: Object.freeze({ x: 2.725, y: 5.85, z: 2.125 }) }) }),
  c10_udk_karst_stalagmite_pillar: Object.freeze({ mod: _w7bS2Mod19, vs: 0.05, span: Object.freeze([89, 132, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -2.225, y: 0, z: -2.2 }), max: Object.freeze({ x: 2.225, y: 6.6, z: 2.2 }) }) }),
  c10_udk_karst_travertine_terrace_pool: Object.freeze({ mod: _w7bS2Mod20, vs: 0.05, span: Object.freeze([109, 53, 110]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.75 }), max: Object.freeze({ x: 2.725, y: 2.65, z: 2.75 }) }) }),
  c10_udk_ruin_bluestone_ferry_steps: Object.freeze({ mod: _w7bS2Mod21, vs: 0.05, span: Object.freeze([103, 47, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -2.575, y: 0, z: -2.6 }), max: Object.freeze({ x: 2.575, y: 2.35, z: 2.6 }) }) }),
  c10_udk_ruin_cliff_plank_catwalk: Object.freeze({ mod: _w7bS2Mod22, vs: 0.05, span: Object.freeze([106, 71, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.65, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.65, y: 3.55, z: 2.625 }) }) }),
  c10_udk_ruin_drow_wrought_waylamp: Object.freeze({ mod: _w7bS2Mod23, vs: 0.05, span: Object.freeze([81, 95, 83]), bounds: Object.freeze({ min: Object.freeze({ x: -2.025, y: 0, z: -2.075 }), max: Object.freeze({ x: 2.025, y: 4.75, z: 2.075 }) }) }),
  c10_udk_ruin_duergar_riveted_marker: Object.freeze({ mod: _w7bS2Mod24, vs: 0.05, span: Object.freeze([108, 123, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.7, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.7, y: 6.15, z: 2.725 }) }) }),
  c10_udk_ruin_dugout_mooring_post: Object.freeze({ mod: _w7bS2Mod25, vs: 0.05, span: Object.freeze([110, 85, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.75, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.75, y: 4.25, z: 2.625 }) }) }),
  c10_udk_ruin_eddy_cobble_shoal: Object.freeze({ mod: _w7bS2Mod26, vs: 0.05, span: Object.freeze([133, 21, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -3.325, y: 0, z: -3.1 }), max: Object.freeze({ x: 3.325, y: 1.05, z: 3.1 }) }) }),
  c10_udk_ruin_glowstone_waystele: Object.freeze({ mod: _w7bS2Mod27, vs: 0.05, span: Object.freeze([110, 129, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.75, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.75, y: 6.45, z: 2.725 }) }) }),
  c10_udk_ruin_mirror_still_pool: Object.freeze({ mod: _w7bS2Mod28, vs: 0.05, span: Object.freeze([59, 37, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -1.475, y: 0, z: -1.45 }), max: Object.freeze({ x: 1.475, y: 1.85, z: 1.45 }) }) }),
  c10_udk_ruin_natural_chasm_arch: Object.freeze({ mod: _w7bS2Mod29, vs: 0.05, span: Object.freeze([79, 57, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -1.975, y: 0, z: -0.925 }), max: Object.freeze({ x: 1.975, y: 2.85, z: 0.925 }) }) }),
  c10_udk_ruin_vent_cold_fount: Object.freeze({ mod: _w7bS2Mod30, vs: 0.05, span: Object.freeze([54, 35, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -1.35, y: 0, z: -1.35 }), max: Object.freeze({ x: 1.35, y: 1.75, z: 1.35 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

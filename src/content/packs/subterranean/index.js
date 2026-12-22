/**
 * @file src/content/packs/subterranean/index.js
 * Track C Carbon Subagent C1-03 (`subterranean`) isolated asset pack (Resculpt Wave R3 V2):
 * `pack_c1_subterranean_six_strata` — 12 subterranean geological biomes,
 * bioluminescent fungal canopies, karst rivers, frozen aquifers, and magma rifts
 * spanning Strata 1 through 6.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import {
  hashSeedString32,
  sampleDeterministicFbm2D,
  SubterraneanStratumBiomeBase,
} from '../../../registry/PolymorphicBaseClasses.js';
import { SUBTERRANEAN_STRATA_SPECS } from './strataDefinitions.js';
import {
  buildSubterraneanWonderVisual,
  createSubterraneanWonderStamper,
  SUBTERRANEAN_VOXEL_SIZE_M,
} from './voxelSubterraneanMesher.js';
import { upgradeSubterraneanStrataEntry } from './mastercraftPart1.js';

import { applyPhase2Pack } from '../phase2Wire.js';
import * as _w7bS2Mod0 from './standalone/w7_wonder_c1_sub_s1_ivy_colonnade_shaft.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c1_sub_s1_sunlit_sinkhole_meadow.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c1_sub_s2_glowworm_curtain_grotto.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c1_sub_s2_travertine_karst_river.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c1_sub_s3_drowned_belfry_lake_isle.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c1_sub_s3_sunken_golden_pasture.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c1_sub_s4_giant_biolum_canopy_forest.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c1_sub_s4_mycelium_spore_bridge_fen.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c1_sub_s5_frozen_crystal_aquifer_vault.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c1_sub_s5_rime_stalagmite_echo_hall.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c1_sub_s6_magma_abyss_basalt_crucible.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c1_sub_s6_obsidian_vent_arch_rift.js';
const LEGACY_C1_VOXEL_M = 0.22;
const V2_SCALE_RATIO = SUBTERRANEAN_VOXEL_SIZE_M / LEGACY_C1_VOXEL_M;

function scaleVec3(vec, ratio) {
  return Object.freeze({
    x: +(vec.x * ratio).toFixed(4),
    y: +(vec.y * ratio).toFixed(4),
    z: +(vec.z * ratio).toFixed(4),
  });
}

function createSubterraneanBiomeEntry(spec) {
  const stampWonderFn = createSubterraneanWonderStamper(spec);
  const seedSalt = hashSeedString32(`elev_${spec.id}`);

  function sampleElevationFn(wx, wz) {
    const wave = sampleDeterministicFbm2D(Number(wx || 0), Number(wz || 0), seedSalt, 3, 0.022);
    const amp = Number(spec.terrainMorphology.hillAmplitudeM || 4.0);
    const step = Number(spec.terrainMorphology.terraceStepHeightM || 1.2);
    const blend = Number(spec.terrainMorphology.terraceBlendWeight || 0.5);
    const raw = wave * amp;
    const terraced = Math.round(raw / step) * step;
    return Math.round((raw * (1 - blend) + terraced * blend) * 1000) / 1000;
  }

  const [nx, ny, nz] = spec.gridDims;
  const halfX = +(nx * SUBTERRANEAN_VOXEL_SIZE_M * 0.5).toFixed(4);
  const maxY = +(ny * SUBTERRANEAN_VOXEL_SIZE_M).toFixed(4);
  const halfZ = +(nz * SUBTERRANEAN_VOXEL_SIZE_M * 0.5).toFixed(4);

  const scaledBounds = Object.freeze({
    min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
    max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
  });

  const scaledColliders = Object.freeze(
    spec.colliders.map((col) =>
      Object.freeze({
        ...col,
        bounds: Object.freeze({
          min: scaleVec3(col.bounds.min, V2_SCALE_RATIO),
          max: scaleVec3(col.bounds.max, V2_SCALE_RATIO),
        }),
      })
    )
  );

  const syncedBudget = Object.freeze({
    ...spec.budget,
    voxelSizeMeters: SUBTERRANEAN_VOXEL_SIZE_M,
    declaredVertices: Math.min(spec.budget.declaredVertices, 6000),
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'biome_wonder',
    domain: 'subterranean',
    baseClass: 'SubterraneanStratumBiomeBase',
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: scaledBounds,
    colliders: scaledColliders,
    budget: syncedBudget,
    iconRecipe: spec.iconRecipe,

    createInstance() {
      return new SubterraneanStratumBiomeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: spec.iconRecipe.recipeId,
        tags: [...spec.tags],
        biomeKey: spec.id,
        stratumIndex: spec.stratumIndex,
        stratumId: spec.id,
        nominalDepthBelowSurfaceM: spec.nominalDepthBelowSurfaceM,
        elevationRange: [...spec.elevationRange],
        moistureRange: [...spec.moistureRange],
        temperatureRange: [...spec.temperatureRange],
        topTurfPalette: [...spec.topTurfPalette],
        subSoilPalette: [...spec.subSoilPalette],
        cliffStrataPalette: [...spec.cliffStrataPalette],
        weatherPreference: spec.weatherPreference,
        ambientMood: spec.ambientMood,
        floraTypes: [...spec.floraTypes],
        terrainMorphology: { ...spec.terrainMorphology },
        lightingProfile: { ...spec.lightingProfile },
        floraAndWaterWeights: { ...spec.floraAndWaterWeights },
        sampleElevationFn,
        stampWonderFn,
      });
    },

    buildVisual(ctx = {}) {
      return buildSubterraneanWonderVisual(spec, ctx);
    },
  });
}

const ENTRIES = Object.freeze(
  SUBTERRANEAN_STRATA_SPECS.map((spec) => upgradeSubterraneanStrataEntry(createSubterraneanBiomeEntry(spec)))
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c1_subterranean_six_strata',
  packVersion: '1.0.0',
  domain: 'subterranean',
  polityIds: Object.freeze([
    'commonwealth_copperanvil',
    'neutral_mistfen_apothecary_coven',
    'neutral_astral_monastic_order',
    'marches_ironthorn',
  ]),
  baseClassesUsed: Object.freeze(['SubterraneanStratumBiomeBase']),
  lazyLoadable: true,
  entries: ENTRIES,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: 'pack_c1_subterranean_six_strata',
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry.registerSubterraneanStratumBiome !== 'function') {
      throw new TypeError('Target WorldContentRegistry must expose registerSubterraneanStratumBiome()');
    }
    let count = 0;
    for (const entry of ENTRIES) {
      registry.registerSubterraneanStratumBiome(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c1_sub_s1_ivy_colonnade_shaft: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([115, 118, 115]), bounds: Object.freeze({ min: Object.freeze({ x: -2.875, y: 0, z: -2.875 }), max: Object.freeze({ x: 2.875, y: 5.9, z: 2.875 }) }) }),
  c1_sub_s1_sunlit_sinkhole_meadow: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([133, 66, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -3.325, y: 0, z: -3.4 }), max: Object.freeze({ x: 3.325, y: 3.3, z: 3.4 }) }) }),
  c1_sub_s2_glowworm_curtain_grotto: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([111, 88, 110]), bounds: Object.freeze({ min: Object.freeze({ x: -2.775, y: 0, z: -2.75 }), max: Object.freeze({ x: 2.775, y: 4.4, z: 2.75 }) }) }),
  c1_sub_s2_travertine_karst_river: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([112, 65, 113]), bounds: Object.freeze({ min: Object.freeze({ x: -2.8, y: 0, z: -2.825 }), max: Object.freeze({ x: 2.8, y: 3.25, z: 2.825 }) }) }),
  c1_sub_s3_drowned_belfry_lake_isle: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([107, 95, 110]), bounds: Object.freeze({ min: Object.freeze({ x: -2.675, y: 0, z: -2.75 }), max: Object.freeze({ x: 2.675, y: 4.75, z: 2.75 }) }) }),
  c1_sub_s3_sunken_golden_pasture: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([109, 58, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.7 }), max: Object.freeze({ x: 2.725, y: 2.9, z: 2.7 }) }) }),
  c1_sub_s4_giant_biolum_canopy_forest: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([137, 127, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -3.425, y: 0, z: -3.4 }), max: Object.freeze({ x: 3.425, y: 6.35, z: 3.4 }) }) }),
  c1_sub_s4_mycelium_spore_bridge_fen: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([144, 58, 135]), bounds: Object.freeze({ min: Object.freeze({ x: -3.6, y: 0, z: -3.375 }), max: Object.freeze({ x: 3.6, y: 2.9, z: 3.375 }) }) }),
  c1_sub_s5_frozen_crystal_aquifer_vault: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([140, 109, 134]), bounds: Object.freeze({ min: Object.freeze({ x: -3.5, y: 0, z: -3.35 }), max: Object.freeze({ x: 3.5, y: 5.45, z: 3.35 }) }) }),
  c1_sub_s5_rime_stalagmite_echo_hall: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([145, 114, 134]), bounds: Object.freeze({ min: Object.freeze({ x: -3.625, y: 0, z: -3.35 }), max: Object.freeze({ x: 3.625, y: 5.7, z: 3.35 }) }) }),
  c1_sub_s6_magma_abyss_basalt_crucible: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([75, 44, 75]), bounds: Object.freeze({ min: Object.freeze({ x: -1.875, y: 0, z: -1.875 }), max: Object.freeze({ x: 1.875, y: 2.2, z: 1.875 }) }) }),
  c1_sub_s6_obsidian_vent_arch_rift: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([84, 84, 71]), bounds: Object.freeze({ min: Object.freeze({ x: -2.1, y: 0, z: -1.775 }), max: Object.freeze({ x: 2.1, y: 4.2, z: 1.775 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

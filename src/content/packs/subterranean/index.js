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

export const pack = Object.freeze({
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

export default pack;

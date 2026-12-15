/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/index.js
 * Wave 8 Round C10 Subagent 4 / Wave 12 Carbon-05 Full-Pack V3 Asset Pack:
 * `pack_c10_desert_oasis_and_volcanic_landforms`
 *
 * Exports 32 desert-oasis vitality clusters, redrock-canyon yardang formations,
 * and volcanic-scoria basalt/crystal landforms (`domain: 'biomes'`, ID prefix `c10_dsv_`).
 *
 * Strictly enforces:
 * - 4-level relative imports to PolymorphicBaseClasses.js and validators.js only.
 * - Top-level `i18nKey` & `i18nLoreKey` (`pack.c10.biomes.<id>.name` / `.lore`).
 * - Complete `discoveryMeta` on all 32 entries passing `validateAssetDiscoveryMeta`
 *   (`rarityTier` in `0..3`, `provenanceEligible: false`, `blueprintEligible: false`,
 *   `companionEligible: false`, 0 forbidden core-adjudicated fields).
 * - Greedy micro-voxel sculptures (`distinctColors >= 12`,
 *   `bounds.min.y === 0`, 6-BFS `0` floating voxels, `usesSmoothPrimitives: false`).
 */

import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { C10_LANDFORM_CATALOG_SPECS } from './landformCatalogSpecs.js';
import { LANDFORM_RECIPE_MAP } from './landformSculptRecipes.js';
import { upgradePart1DesertVolcanicEntry } from './mastercraftPart1.js';
import { upgradePart2DesertVolcanicEntry } from './mastercraftPart2.js';
import {
  DSV_FLORA_VOXEL_M,
  DSV_PROP_VOXEL_M,
  DSV_SHARED_MATERIAL_KEYS,
  DSV_WONDER_VOXEL_M,
  LANDFORM_PALETTE as P,
  buildLandformVisualHandle,
  sampleLandformElevationDelta,
  stampLandformOntoPainter,
} from './landformVoxelMesher.js';

export const C10_DSV_POLITY_IDS = Object.freeze([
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

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const FAMILY_STRATA_PALETTES = Object.freeze({
  desert_oasis_vitality: Object.freeze({
    topTurf: [P.duneGold, P.duneRippleLight, P.frondBright],
    subSoil: [P.wetSand, P.loamOasis],
    cliffStrata: [P.sandstoneOchre, P.sandstoneBuff, P.redrockRust],
    moistureRange: [0.18, 0.65],
    temperatureRange: [0.68, 0.94],
    weatherPreference: 'arid_sun',
  }),
  redrock_canyon_yardang: Object.freeze({
    topTurf: [P.sandstoneOchre, P.gravelTan, P.sandstoneCream],
    subSoil: [P.redrockRust, P.redrockCrimson],
    cliffStrata: [P.redrockVermilion, P.shalePurple, P.ironbandDark],
    moistureRange: [0.06, 0.25],
    temperatureRange: [0.62, 0.92],
    weatherPreference: 'canyon_gust',
  }),
  volcanic_scoria_basalt: Object.freeze({
    topTurf: [P.ashGrey, P.scoriaBlack, P.fireMossOrange],
    subSoil: [P.pumiceTan, P.basaltColumnDark],
    cliffStrata: [P.basaltColumnDark, P.basaltColumnMid, P.hematiteRed],
    moistureRange: [0.08, 0.32],
    temperatureRange: [0.75, 0.98],
    weatherPreference: 'volcanic_ashfall',
  }),
});

function round2(n) {
  return Math.round(n * 100) / 100;
}

function resolveCategoryVoxelSize(category) {
  if (category === 'flora') return DSV_FLORA_VOXEL_M;
  if (category === 'prop') return DSV_PROP_VOXEL_M;
  return DSV_WONDER_VOXEL_M;
}

function buildLandformColliders(spec, bounds) {
  const plinthTop = round2(Math.max(0.2, bounds.max.y * 0.24));
  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_plinth`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'landform_plinth',
      bounds: Object.freeze({
        min: Object.freeze({
          x: round2(bounds.min.x * 0.9),
          y: 0,
          z: round2(bounds.min.z * 0.9),
        }),
        max: Object.freeze({
          x: round2(bounds.max.x * 0.9),
          y: plinthTop,
          z: round2(bounds.max.z * 0.9),
        }),
      }),
    }),
    Object.freeze({
      id: `${spec.id}_col_mass`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'landform_mass',
      bounds: Object.freeze({
        min: Object.freeze({
          x: round2(bounds.min.x * 0.65),
          y: plinthTop,
          z: round2(bounds.min.z * 0.65),
        }),
        max: Object.freeze({
          x: round2(bounds.max.x * 0.65),
          y: round2(bounds.max.y * 0.94),
          z: round2(bounds.max.z * 0.65),
        }),
      }),
    }),
  ]);
}

function makeIconRecipe(entityId, category) {
  return Object.freeze({
    recipeId: `icon_${entityId}`,
    assetId: entityId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${entityId}`,
    azimuthDeg: category === 'biome_wonder' ? 38 : 34,
    elevationDeg: category === 'biome_wonder' ? 28 : 31,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: DSV_SHARED_MATERIAL_KEYS,
    secondaryMaterialIds: DSV_SHARED_MATERIAL_KEYS,
    fixedMaterialIds: DSV_SHARED_MATERIAL_KEYS,
  });
}

function createLandformEntry(spec, idx) {
  const recipeFn = LANDFORM_RECIPE_MAP[spec.id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c10_desert_oasis_and_volcanic_landforms] Missing sculpt recipe for "${spec.id}"`);
  }

  const voxelSizeMeters = resolveCategoryVoxelSize(spec.category);
  const catBudget = ASSET_BUDGETS[spec.category];

  const i18nKey = `pack.c10.biomes.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.biomes.${spec.id}.lore`;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: spec.bounds.min.x,
      y: 0,
      z: spec.bounds.min.z,
    }),
    max: Object.freeze({
      x: spec.bounds.max.x,
      y: spec.bounds.max.y,
      z: spec.bounds.max.z,
    }),
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: spec.id,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze([...spec.biomeTags]),
    climateTags: Object.freeze([...spec.climateTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    sourceEventTags: Object.freeze([...spec.sourceEventTags]),
    interactionPurpose: spec.interactionPurpose,
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const colliders = buildLandformColliders(spec, bounds);
  const iconRecipe = makeIconRecipe(spec.id, spec.category);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: catBudget.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: catBudget.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: catBudget.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys: DSV_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  const strataInfo =
    FAMILY_STRATA_PALETTES[spec.familyId] || FAMILY_STRATA_PALETTES.desert_oasis_vitality;

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'biomes',
    baseClass: 'BiomeAndLandformBase',
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      const seedBias = (idx + 1) * 0.41;
      const instance = new BiomeAndLandformBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        biomeKey: spec.id,
        moistureRange: strataInfo.moistureRange,
        temperatureRange: strataInfo.temperatureRange,
        weatherPreference: strataInfo.weatherPreference,
        topTurfPalette: strataInfo.topTurf,
        subSoilPalette: strataInfo.subSoil,
        cliffStrataPalette: strataInfo.cliffStrata,
        sampleElevationFn: (wx, wz) =>
          sampleLandformElevationDelta(wx, wz, spec.familyId, seedBias),
        stampWonderFn: (painter, wx, wy, wz, variantSeed) =>
          stampLandformOntoPainter(recipeFn, painter, wx, wy, wz, variantSeed),
      });
      instance.discoveryMeta = discoveryMeta;
      return instance;
    },
    buildVisual(ctx = {}) {
      return buildLandformVisualHandle(spec.id, recipeFn, ctx);
    },
  });
}

export const C10_DESERT_VOLCANIC_ENTRIES = Object.freeze(
  C10_LANDFORM_CATALOG_SPECS.map((spec, idx) =>
    upgradePart2DesertVolcanicEntry(
      upgradePart1DesertVolcanicEntry(createLandformEntry(spec, idx))
    )
  )
);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c10_desert_oasis_and_volcanic_landforms',
  packVersion: '1.0.0',
  domain: 'biomes',
  polityIds: C10_DSV_POLITY_IDS,
  baseClassesUsed: Object.freeze(['BiomeAndLandformBase']),
  lazyLoadable: true,
  entries: C10_DESERT_VOLCANIC_ENTRIES,

  async load(scope = null) {
    const instances = C10_DESERT_VOLCANIC_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;

    const handle = {
      packId: 'pack_c10_desert_oasis_and_volcanic_landforms',
      domain: 'biomes',
      entries: C10_DESERT_VOLCANIC_ENTRIES,
      instances: Object.freeze(instances),
      get disposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
      },
    };

    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(() => {
        disposed = true;
      });
    }

    return handle;
  },

  dispose() {},
});

export default pack;

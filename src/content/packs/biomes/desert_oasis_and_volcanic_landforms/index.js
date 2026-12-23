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
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p45Mod0 from './p5p_bleached_bone_sand_mound.js';
import * as _p45Mod1 from './p5p_desert_rose_gypsum_cluster.js';
import * as _p45Mod2 from './p5p_hematite_vein_outcrop.js';
import * as _p45Mod3 from './p5p_oasis_terracotta_flume.js';
import * as _p45Mod4 from './p5p_obsidian_blade_cluster.js';
import * as _p45Mod5 from './p5p_porous_pumice_scree_heap.js';
import * as _p45Mod6 from './p5p_wind_honeycomb_tafoni.js';
import * as _w7Flr0 from './standalone/w7_flora_c10_dsv_twisted_golden_poplar.js';
import * as _w7Flr1 from './standalone/w7_flora_c10_dsv_fruiting_date_palm_clump.js';
import * as _w7Flr2 from './standalone/w7_flora_c10_dsv_ash_charred_snag_trunk.js';
import * as _w7Flr3 from './standalone/w7_flora_c10_dsv_fire_moss_basalt_boulder.js';
import * as _w7Flr4 from './standalone/w7_flora_c10_dsv_cliff_draped_bramble_bush.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c10_dsv_basalt_hex_column_cluster.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c10_dsv_bubbling_ash_mud_pot.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c10_dsv_cooled_ropy_pahoehoe_crust.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c10_dsv_dry_canyon_gravel_wash.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c10_dsv_ember_fissure_scoria_rock.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c10_dsv_lava_cavern_collapsed_skylight.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c10_dsv_layered_sandstone_hoodoo.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c10_dsv_oasis_clear_stone_fount.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c10_dsv_oasis_reed_water_pond.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c10_dsv_ochre_stepped_mesa_rock.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c10_dsv_redrock_natural_arch.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c10_dsv_redrock_slot_skyline.js';
import * as _w7bS2Mod12 from './standalone/w7_wonder_c10_dsv_rippled_sand_dune_crest.js';
import * as _w7bS2Mod13 from './standalone/w7_wonder_c10_dsv_rust_banded_strata_wall.js';
import * as _w7bS2Mod14 from './standalone/w7_wonder_c10_dsv_sulfur_crystal_fumarole.js';
import * as _w7bS2Mod15 from './standalone/w7_wonder_c10_dsv_weathered_sandstone_butte.js';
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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c10_dsv_bleached_bone_sand_mound: Object.freeze({ mod: _p45Mod0, vs: 0.016, span: Object.freeze([120, 104, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.816, y: 0.0, z: -0.624 }), max: Object.freeze({ x: 0.816, y: 1.392, z: 0.624 }) }) }),
  c10_dsv_desert_rose_gypsum_cluster: Object.freeze({ mod: _p45Mod1, vs: 0.012, span: Object.freeze([104, 88, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.528, y: 0.0, z: -0.48 }), max: Object.freeze({ x: 0.528, y: 0.876, z: 0.48 }) }) }),
  c10_dsv_hematite_vein_outcrop: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([97, 92, 89]), bounds: Object.freeze({ min: Object.freeze({ x: -0.85, y: 0.0, z: -0.77 }), max: Object.freeze({ x: 0.85, y: 1.54, z: 0.77 }) }) }),
  c10_dsv_oasis_terracotta_flume: Object.freeze({ mod: _p45Mod3, vs: 0.024, span: Object.freeze([104, 78, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -1.104, y: 0.0, z: -0.504 }), max: Object.freeze({ x: 1.104, y: 1.464, z: 0.504 }) }) }),
  c10_dsv_obsidian_blade_cluster: Object.freeze({ mod: _p45Mod4, vs: 0.024, span: Object.freeze([64, 68, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.636, y: 0.0, z: -0.624 }), max: Object.freeze({ x: 0.636, y: 1.464, z: 0.624 }) }) }),
  c10_dsv_porous_pumice_scree_heap: Object.freeze({ mod: _p45Mod5, vs: 0.03125, span: Object.freeze([60, 42, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8906, y: 0.0, z: -0.7656 }), max: Object.freeze({ x: 0.8906, y: 1.1563, z: 0.7656 }) }) }),
  c10_dsv_wind_honeycomb_tafoni: Object.freeze({ mod: _p45Mod6, vs: 0.04, span: Object.freeze([76, 66, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -1.36, y: 0.0, z: -0.74 }), max: Object.freeze({ x: 1.36, y: 2.36, z: 0.74 }) }) }),
  c10_dsv_twisted_golden_poplar: Object.freeze({ mod: _w7Flr0, vs: 0.0625, span: Object.freeze([66, 83, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -2.0625, y: 0, z: -2.125 }), max: Object.freeze({ x: 2.0625, y: 5.1875, z: 2.125 }) }) }),
  c10_dsv_fruiting_date_palm_clump: Object.freeze({ mod: _w7Flr1, vs: 0.05, span: Object.freeze([76, 82, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -1.9, y: 0, z: -1.8 }), max: Object.freeze({ x: 1.9, y: 4.1, z: 1.8 }) }) }),
  c10_dsv_ash_charred_snag_trunk: Object.freeze({ mod: _w7Flr2, vs: 0.045, span: Object.freeze([46, 68, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -1.035, y: 0, z: -0.9675 }), max: Object.freeze({ x: 1.035, y: 3.06, z: 0.9675 }) }) }),
  c10_dsv_fire_moss_basalt_boulder: Object.freeze({ mod: _w7Flr3, vs: 0.045, span: Object.freeze([49, 31, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -1.1025, y: 0, z: -0.9675 }), max: Object.freeze({ x: 1.1025, y: 1.395, z: 0.9675 }) }) }),
  c10_dsv_cliff_draped_bramble_bush: Object.freeze({ mod: _w7Flr4, vs: 0.045, span: Object.freeze([44, 28, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.99, y: 0, z: -0.8325 }), max: Object.freeze({ x: 0.99, y: 1.26, z: 0.8325 }) }) }),
  c10_dsv_basalt_hex_column_cluster: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([62, 79, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -1.55, y: 0, z: -1.6 }), max: Object.freeze({ x: 1.55, y: 3.95, z: 1.6 }) }) }),
  c10_dsv_bubbling_ash_mud_pot: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([116, 40, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -2.9, y: 0, z: -2.8 }), max: Object.freeze({ x: 2.9, y: 2, z: 2.8 }) }) }),
  c10_dsv_cooled_ropy_pahoehoe_crust: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([126, 29, 115]), bounds: Object.freeze({ min: Object.freeze({ x: -3.15, y: 0, z: -2.875 }), max: Object.freeze({ x: 3.15, y: 1.45, z: 2.875 }) }) }),
  c10_dsv_dry_canyon_gravel_wash: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([135, 57, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -3.375, y: 0, z: -2.5 }), max: Object.freeze({ x: 3.375, y: 2.85, z: 2.5 }) }) }),
  c10_dsv_ember_fissure_scoria_rock: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([109, 77, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.5 }), max: Object.freeze({ x: 2.725, y: 3.85, z: 2.5 }) }) }),
  c10_dsv_lava_cavern_collapsed_skylight: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([109, 76, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.725, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.725, y: 3.8, z: 2.725 }) }) }),
  c10_dsv_layered_sandstone_hoodoo: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([91, 105, 90]), bounds: Object.freeze({ min: Object.freeze({ x: -2.275, y: 0, z: -2.25 }), max: Object.freeze({ x: 2.275, y: 5.25, z: 2.25 }) }) }),
  c10_dsv_oasis_clear_stone_fount: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([103, 63, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.575, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.575, y: 3.15, z: 2.625 }) }) }),
  c10_dsv_oasis_reed_water_pond: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([119, 76, 101]), bounds: Object.freeze({ min: Object.freeze({ x: -2.975, y: 0, z: -2.525 }), max: Object.freeze({ x: 2.975, y: 3.8, z: 2.525 }) }) }),
  c10_dsv_ochre_stepped_mesa_rock: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([137, 102, 119]), bounds: Object.freeze({ min: Object.freeze({ x: -3.425, y: 0, z: -2.975 }), max: Object.freeze({ x: 3.425, y: 5.1, z: 2.975 }) }) }),
  c10_dsv_redrock_natural_arch: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([150, 123, 95]), bounds: Object.freeze({ min: Object.freeze({ x: -3.75, y: 0, z: -2.375 }), max: Object.freeze({ x: 3.75, y: 6.15, z: 2.375 }) }) }),
  c10_dsv_redrock_slot_skyline: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([135, 122, 130]), bounds: Object.freeze({ min: Object.freeze({ x: -3.375, y: 0, z: -3.25 }), max: Object.freeze({ x: 3.375, y: 6.1, z: 3.25 }) }) }),
  c10_dsv_rippled_sand_dune_crest: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([144, 64, 122]), bounds: Object.freeze({ min: Object.freeze({ x: -3.6, y: 0, z: -3.05 }), max: Object.freeze({ x: 3.6, y: 3.2, z: 3.05 }) }) }),
  c10_dsv_rust_banded_strata_wall: Object.freeze({ mod: _w7bS2Mod13, vs: 0.05, span: Object.freeze([78, 60, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -1.95, y: 0, z: -1.15 }), max: Object.freeze({ x: 1.95, y: 3, z: 1.15 }) }) }),
  c10_dsv_sulfur_crystal_fumarole: Object.freeze({ mod: _w7bS2Mod14, vs: 0.05, span: Object.freeze([61, 48, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -1.525, y: 0, z: -1.45 }), max: Object.freeze({ x: 1.525, y: 2.4, z: 1.45 }) }) }),
  c10_dsv_weathered_sandstone_butte: Object.freeze({ mod: _w7bS2Mod15, vs: 0.05, span: Object.freeze([63, 89, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -1.575, y: 0, z: -1.425 }), max: Object.freeze({ x: 1.575, y: 4.45, z: 1.425 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

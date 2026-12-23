/**
 * @file src/content/packs/fauna/index.js
 * Track C Carbon Subagent C5-05 (`fauna`) isolated asset pack:
 * `pack_c2_fauna_natural_wildlife` — 26 grounded plain natural wildlife species
 * (18 C2 baseline + 8 C5 high-frequency common ecological species) spanning all
 * 5 size tiers (`tiny_critter`, `small_fauna`, `medium_herd_predator`,
 * `large_beast`, `colossal_megafauna`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import {
  NaturalFaunaSizeTierArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../registry/PolymorphicBaseClasses.js';
import { FAUNA_SPECIES_SPECS } from './faunaSpeciesSpecs.js';
import { buildNaturalFaunaVisual } from './voxelFaunaMesher.js';
import { upgradeC2FaunaPart1Entry } from './mastercraftPart1.js';
import { upgradeC2FaunaPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_bramble_wild_boar.js';
import * as _p2Mod1 from './b6_p2_coastal_humpback_whale.js';
import * as _p2Mod2 from './b6_p2_forest_sika_deer.js';
import * as _p2Mod3 from './b6_p2_frost_woolly_mammoth.js';
import * as _p2Mod4 from './b6_p2_highland_wool_sheep.js';
import * as _p2Mod5 from './b6_p2_meadow_grey_hare.js';
import * as _p2Mod6 from './b6_p2_mountain_brown_bear.js';
import * as _p2Mod7 from './b6_p2_northern_grey_wolf.js';
import * as _p2Mod8 from './b6_p2_pelagic_reef_turtle.js';
import * as _p2Mod9 from './b6_p2_pine_red_squirrel.js';
import * as _p2Mod10 from './b6_p2_plow_water_ox.js';
import * as _p2Mod11 from './b6_p2_pond_green_frog.js';
import * as _p2Mod12 from './b6_p2_reed_mallard_duck.js';
import * as _p2Mod13 from './b6_p2_speckled_farm_hen.js';
import * as _p2Mod14 from './b6_p2_thicket_hedgehog.js';
import * as _p2Mod15 from './b6_p2_tidal_sand_crab.js';
import * as _p2Mod16 from './b6_p2_tree_sparrow.js';
import * as _p2Mod17 from './b6_p2_tundra_antler_elk.js';
import * as _p2Mod18 from './b6_p2_cliff_mountain_goat.js';
import * as _p2Mod19 from './b6_p2_forest_spotted_deer.js';
import * as _p2Mod20 from './b6_p2_meadow_brown_hare.js';
import * as _p2Mod21 from './b6_p2_pond_white_goose.js';
import * as _p2Mod22 from './b6_p2_riverbank_otter.js';
import * as _p2Mod23 from './b6_p2_c5_thicket_hedgehog.js';
import * as _p2Mod24 from './b6_p2_wetland_grey_crane.js';
import * as _p2Mod25 from './b6_p2_woodland_red_fox.js';

const NINE_CANONICAL_POLITY_IDS = Object.freeze([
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

function createFaunaAssetEntry(spec) {
  const plainCheck = validatePlainNaturalFaunaName(spec.name);
  if (!plainCheck.valid) {
    throw new Error(`Invalid plain fauna name "${spec.name}" on ${spec.id}: ${plainCheck.reason}`);
  }

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    sockets: spec.sockets,
    colliders: spec.colliders,
    plainNamingVerified: true,
    animateStates: Object.freeze([...spec.animateStates]),
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'fauna',
    domain: 'fauna',
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: spec.bounds,
    colliders: spec.colliders,
    budget: spec.budget,
    iconRecipe: spec.iconRecipe,
    creatureMeta,

    createInstance() {
      return new NaturalFaunaSizeTierArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: spec.iconRecipe.recipeId,
        tags: [...spec.tags],
        sizeTier: spec.sizeTier,
        bodySizeM: spec.bodySizeM,
        rigCategory: spec.rigCategory,
        voxelSize: spec.voxelSizeMeters,
        habitatMedium: spec.habitatMedium,
        dietType: spec.dietType,
        boidsSpec: spec.boidsSpec ? { ...spec.boidsSpec } : undefined,
        alertAndEscapeSpec: spec.alertAndEscapeSpec ? { ...spec.alertAndEscapeSpec } : undefined,
        ecologicalCycleSpec: spec.ecologicalCycleSpec ? { ...spec.ecologicalCycleSpec } : undefined,
        buildRigFn(materials, _voxelSize, variantSeed = 0) {
          return buildNaturalFaunaVisual(spec, {
            sharedMaterials: materials || undefined,
            variantSeed,
          });
        },
      });
    },

    buildVisual(ctx = {}) {
      return buildNaturalFaunaVisual(spec, ctx);
    },
  });
}

const ENTRIES = Object.freeze(
  FAUNA_SPECIES_SPECS.map((spec) =>
    upgradeC2FaunaPart2Entry(upgradeC2FaunaPart1Entry(createFaunaAssetEntry(spec)))
  )
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c2_fauna_natural_wildlife',
  packVersion: '1.0.0',
  domain: 'fauna',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['NaturalFaunaSizeTierArchetypeBase']),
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
      packId: 'pack_c2_fauna_natural_wildlife',
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry.registerNaturalFaunaArchetype !== 'function') {
      throw new TypeError('Target WorldContentRegistry must expose registerNaturalFaunaArchetype()');
    }
    let count = 0;
    for (const entry of ENTRIES) {
      registry.registerNaturalFaunaArchetype(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c2_fauna_bramble_wild_boar: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.0135, bounds: Object.freeze({ min: Object.freeze({ x: -0.248, y: 0.0, z: -0.776 }), max: Object.freeze({ x: 0.248, y: 0.896, z: 0.776 }) }) }),
  c2_fauna_coastal_humpback_whale: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.06, bounds: Object.freeze({ min: Object.freeze({ x: -2.97, y: 0.0, z: -4.35 }), max: Object.freeze({ x: 2.97, y: 2.16, z: 4.35 }) }) }),
  c2_fauna_forest_sika_deer: Object.freeze({ mod: _p2Mod2, creature: true, vs: 0.011, bounds: Object.freeze({ min: Object.freeze({ x: -0.2325, y: 0.0, z: -0.75 }), max: Object.freeze({ x: 0.2325, y: 1.77, z: 0.75 }) }) }),
  c2_fauna_frost_woolly_mammoth: Object.freeze({ mod: _p2Mod3, creature: true, vs: 0.028, bounds: Object.freeze({ min: Object.freeze({ x: -0.7375, y: 0.0, z: -1.925 }), max: Object.freeze({ x: 0.7375, y: 2.425, z: 1.925 }) }) }),
  c2_fauna_highland_wool_sheep: Object.freeze({ mod: _p2Mod4, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.2775, y: 0.0, z: -0.69 }), max: Object.freeze({ x: 0.2775, y: 0.885, z: 0.69 }) }) }),
  c2_fauna_meadow_grey_hare: Object.freeze({ mod: _p2Mod5, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.084, y: 0.0, z: -0.208 }), max: Object.freeze({ x: 0.084, y: 0.424, z: 0.208 }) }) }),
  c2_fauna_mountain_brown_bear: Object.freeze({ mod: _p2Mod6, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.41, y: 0.0, z: -1.17 }), max: Object.freeze({ x: 0.41, y: 1.38, z: 1.17 }) }) }),
  c2_fauna_northern_grey_wolf: Object.freeze({ mod: _p2Mod7, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1725, y: 0.0, z: -0.9525 }), max: Object.freeze({ x: 0.1725, y: 0.945, z: 0.9525 }) }) }),
  c2_fauna_pelagic_reef_turtle: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.016, bounds: Object.freeze({ min: Object.freeze({ x: -0.792, y: 0.0, z: -0.768 }), max: Object.freeze({ x: 0.792, y: 0.48, z: 0.768 }) }) }),
  c2_fauna_pine_red_squirrel: Object.freeze({ mod: _p2Mod9, creature: true, vs: 0.006, bounds: Object.freeze({ min: Object.freeze({ x: -0.057, y: 0.0, z: -0.153 }), max: Object.freeze({ x: 0.057, y: 0.264, z: 0.153 }) }) }),
  c2_fauna_plow_water_ox: Object.freeze({ mod: _p2Mod10, creature: true, vs: 0.015, bounds: Object.freeze({ min: Object.freeze({ x: -0.69, y: 0.0, z: -1.19 }), max: Object.freeze({ x: 0.69, y: 1.42, z: 1.19 }) }) }),
  c2_fauna_pond_green_frog: Object.freeze({ mod: _p2Mod11, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.135, y: 0.0, z: -0.153 }), max: Object.freeze({ x: 0.135, y: 0.198, z: 0.153 }) }) }),
  c2_fauna_reed_mallard_duck: Object.freeze({ mod: _p2Mod12, creature: true, vs: 0.01, bounds: Object.freeze({ min: Object.freeze({ x: -0.445, y: 0.0, z: -0.315 }), max: Object.freeze({ x: 0.445, y: 0.41, z: 0.315 }) }) }),
  c2_fauna_speckled_farm_hen: Object.freeze({ mod: _p2Mod13, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.276, y: 0.0, z: -0.2 }), max: Object.freeze({ x: 0.276, y: 0.32, z: 0.2 }) }) }),
  c2_fauna_thicket_hedgehog: Object.freeze({ mod: _p2Mod14, creature: true, vs: 0.006, bounds: Object.freeze({ min: Object.freeze({ x: -0.099, y: 0.0, z: -0.183 }), max: Object.freeze({ x: 0.099, y: 0.198, z: 0.183 }) }) }),
  c2_fauna_tidal_sand_crab: Object.freeze({ mod: _p2Mod15, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.2025, y: 0.0, z: -0.12 }), max: Object.freeze({ x: 0.2025, y: 0.145, z: 0.12 }) }) }),
  c2_fauna_tree_sparrow: Object.freeze({ mod: _p2Mod16, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.292, y: 0.0, z: -0.224 }), max: Object.freeze({ x: 0.292, y: 0.288, z: 0.224 }) }) }),
  c2_fauna_tundra_antler_elk: Object.freeze({ mod: _p2Mod17, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.8375, y: 0.0, z: -1.125 }), max: Object.freeze({ x: 0.8375, y: 2.35, z: 1.125 }) }) }),
  c5_fau_cliff_mountain_goat: Object.freeze({ mod: _p2Mod18, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.2175, y: 0.0, z: -0.7275 }), max: Object.freeze({ x: 0.2175, y: 1.08, z: 0.7275 }) }) }),
  c5_fau_forest_spotted_deer: Object.freeze({ mod: _p2Mod19, creature: true, vs: 0.011, bounds: Object.freeze({ min: Object.freeze({ x: -0.2175, y: 0.0, z: -0.735 }), max: Object.freeze({ x: 0.2175, y: 1.68, z: 0.735 }) }) }),
  c5_fau_meadow_brown_hare: Object.freeze({ mod: _p2Mod20, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.108, y: 0.0, z: -0.264 }), max: Object.freeze({ x: 0.108, y: 0.536, z: 0.264 }) }) }),
  c5_fau_pond_white_goose: Object.freeze({ mod: _p2Mod21, creature: true, vs: 0.012, bounds: Object.freeze({ min: Object.freeze({ x: -0.606, y: 0.0, z: -0.426 }), max: Object.freeze({ x: 0.606, y: 0.744, z: 0.426 }) }) }),
  c5_fau_riverbank_otter: Object.freeze({ mod: _p2Mod22, creature: true, vs: 0.01, bounds: Object.freeze({ min: Object.freeze({ x: -0.105, y: 0.0, z: -0.515 }), max: Object.freeze({ x: 0.105, y: 0.26, z: 0.515 }) }) }),
  c5_fau_thicket_hedgehog: Object.freeze({ mod: _p2Mod23, creature: true, vs: 0.006, bounds: Object.freeze({ min: Object.freeze({ x: -0.093, y: 0.0, z: -0.186 }), max: Object.freeze({ x: 0.093, y: 0.192, z: 0.186 }) }) }),
  c5_fau_wetland_grey_crane: Object.freeze({ mod: _p2Mod24, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.726, y: 0.0, z: -0.48 }), max: Object.freeze({ x: 0.726, y: 1.332, z: 0.48 }) }) }),
  c5_fau_woodland_red_fox: Object.freeze({ mod: _p2Mod25, creature: true, vs: 0.012, bounds: Object.freeze({ min: Object.freeze({ x: -0.114, y: 0.0, z: -0.588 }), max: Object.freeze({ x: 0.114, y: 0.588, z: 0.588 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

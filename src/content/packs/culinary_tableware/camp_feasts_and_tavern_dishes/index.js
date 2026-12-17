/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/index.js
 * Round C6 Agent 7 Asset Pack (Resculpt Wave R2 V2 + Wave 03/05 V3 Mastercraft Full 32/32 Upgrade):
 * `pack_c6_camp_feasts_and_tavern_dishes`
 *
 * Exports 32 camp cookware sets, tavern hard dishes, seafood platters, frontier monster
 * delicacies, hearth breads, tarts, and tavern beverages (domain: 'culinary_tableware',
 * category: 'dish_tableware', baseClass: 'MonsterCulinaryIngredientAndDishBase').
 *
 * Strictly enforces:
 * - 4-level relative imports to PolymorphicBaseClasses.js, validators.js, and VoxelCraftKernel.js.
 * - Single vertex-colored draw call on legacy budgetVariant (maxDrawCalls: 1, declaredDrawCalls: 1).
 * - maxPrimitives: 48, maxVertices: 2400, usesSmoothPrimitives: false.
 * - Grounded feet_bottom_center pivot (0, 0, 0) with bounds.min.y === 0.
 * - 26-neighbor Baked Vertex AO (`hasBakedAO: true`).
 */

import { MonsterCulinaryIngredientAndDishBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { C6_FEAST_CATALOG_SPECS } from './feastCatalogSpecs.js';
import { FEAST_RECIPE_MAP } from './feastSculptRecipes.js';
import {
  FEAST_SHARED_MATERIAL_KEYS,
  FEAST_VOXEL_SIZE_M,
  buildFeastVisualHandle,
} from './feastVoxelMesher.js';
import { upgradeCampFeastPart1Entry } from './mastercraftPart1.js';
import { upgradeCampFeastPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_berry_cream_tart.js';
import * as _p2Mod1 from './cul_p2_black_pepper_thick_steak.js';
import * as _p2Mod2 from './cul_p2_braised_meat_platter_bowl.js';
import * as _p2Mod3 from './cul_p2_cast_iron_camp_cauldron.js';
import * as _p2Mod4 from './cul_p2_charcoal_fish_grill_net.js';
import * as _p2Mod5 from './cul_p2_cinnamon_apple_lattice_pie.js';
import * as _p2Mod6 from './cul_p2_crab_roe_baked_rice_crock.js';
import * as _p2Mod7 from './cul_p2_crag_lizard_ragu_pasta.js';
import * as _p2Mod8 from './cul_p2_cream_wild_mushroom_soup.js';
import * as _p2Mod9 from './cul_p2_crispy_roast_goose_leg.js';
import * as _p2Mod10 from './cul_p2_crispy_skin_whole_roast_chicken.js';
import * as _p2Mod11 from './cul_p2_cumin_lamb_chop_skewers.js';
import * as _p2Mod12 from './cul_p2_garlic_roasted_shrimp_tails.js';
import * as _p2Mod13 from './cul_p2_golden_fried_shrimp_basket.js';
import * as _p2Mod14 from './cul_p2_hand_crank_roast_spit.js';
import * as _p2Mod15 from './cul_p2_herbal_simmered_venison.js';
import * as _p2Mod16 from './cul_p2_honey_glazed_boar_ribs.js';
import * as _p2Mod17 from './cul_p2_honey_waffle_grid_cakes.js';
import * as _p2Mod18 from './cul_p2_iced_peach_nectar_pitcher.js';
import * as _p2Mod19 from './cul_p2_long_spout_copper_teapot.js';
import * as _p2Mod20 from './cul_p2_mud_sealed_fruit_wine_jar.js';
import * as _p2Mod21 from './cul_p2_mushroom_cheese_fondue_pot.js';
import * as _p2Mod22 from './cul_p2_oak_malt_ale_keg.js';
import * as _p2Mod23 from './cul_p2_pan_seared_river_trout.js';
import * as _p2Mod24 from './cul_p2_red_braised_wyvern_stew.js';
import * as _p2Mod25 from './cul_p2_salted_cod_fillet_steak.js';
import * as _p2Mod26 from './cul_p2_smoked_salmon_platter.js';
import * as _p2Mod27 from './cul_p2_spiced_mulled_wine_pewter_cup.js';
import * as _p2Mod28 from './cul_p2_spicy_grilled_sand_scorpion.js';
import * as _p2Mod29 from './cul_p2_stew_terracotta_pot.js';
import * as _p2Mod30 from './cul_p2_three_tier_flatbread_rack.js';
import * as _p2Mod31 from './cul_p2_wheat_ear_round_boule.js';

export const C6_FEAST_POLITY_IDS = Object.freeze([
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

function makeAabbCollider(entityId, bounds) {
  return Object.freeze({
    id: `col_${entityId}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entityId,
    floorId: 0,
    revision: 1,
    tag: 'dish_tableware',
    bounds: Object.freeze({
      min: Object.freeze({ x: bounds.min.x, y: bounds.min.y, z: bounds.min.z }),
      max: Object.freeze({ x: bounds.max.x, y: bounds.max.y, z: bounds.max.z }),
    }),
  });
}

function makeIconRecipe(entityId) {
  return Object.freeze({
    recipeId: `icon_${entityId}`,
    assetId: entityId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${entityId}`,
    azimuthDeg: 36,
    elevationDeg: 34,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: FEAST_SHARED_MATERIAL_KEYS,
    secondaryMaterialIds: FEAST_SHARED_MATERIAL_KEYS,
    fixedMaterialIds: FEAST_SHARED_MATERIAL_KEYS,
  });
}

function createCampFeastEntry(spec) {
  const recipeFn = FEAST_RECIPE_MAP[spec.id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c6_camp_feasts_and_tavern_dishes] Missing sculpt recipe for "${spec.id}"`);
  }

  const voxelSizeMeters = Number(spec.voxelSizeMeters) > 0
    ? Number(spec.voxelSizeMeters)
    : FEAST_VOXEL_SIZE_M;

  const bMin = spec.boundsMin || { x: -0.2, z: -0.2 };
  const bMax = spec.boundsMax || { x: 0.2, y: 0.28, z: 0.2 };
  const bounds = Object.freeze({
    min: Object.freeze({ x: bMin.x, y: 0, z: bMin.z }),
    max: Object.freeze({ x: bMax.x, y: bMax.y, z: bMax.z }),
  });

  const colliders = Object.freeze([makeAabbCollider(spec.id, bounds)]);
  const iconRecipe = makeIconRecipe(spec.id);

  const budget = Object.freeze({
    category: 'dish_tableware',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 48,
    declaredPrimitives: spec.declaredPrimitives ?? 16,
    maxVertices: 2400,
    declaredVertices: spec.declaredVertices ?? 1400,
    maxDrawCalls: 1,
    declaredDrawCalls: 1,
    sharedMaterialKeys: FEAST_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const prepRequirements = [
    {
      stepId: `${spec.id}_prep_main`,
      method: spec.prepMethod,
      labelZh: spec.prepLabelZh,
      checkSkill: spec.prepSkill,
      checkDc: spec.prepDc,
      mandatoryForEdibility: true,
      failurePenaltyType: 'camp_cook_undercooked',
      failureDescZh: '火候与去腥失准导致口感发柴，饱腹与增益折损',
    },
  ];

  const cookwareAndHeatSpec = {
    cookwareType: spec.cookwareType,
    heatLevel: spec.heatLevel,
    cookDurationSec: spec.cookDurationSec,
    requiredIngredients: spec.requiredIngredients,
    optionalSeasonings: spec.optionalSeasonings,
  };

  const nutritionAndBuffs = {
    caloriesKcal: spec.caloriesKcal,
    satietyRestore: spec.satietyRestore,
    hpRestore: spec.hpRestore,
    manaRestore: spec.manaRestore,
    durationMinutes: spec.durationMinutes,
    statModifiers: spec.statModifiers,
    resistancesGranted: spec.resistancesGranted,
    statusCures: [],
    wellFedBuffId: spec.buffId,
    wellFedBuffNameZh: spec.buffNameZh,
  };

  const companionTastingHooks = {
    comp_dwarf_chef: {
      rating: 'love',
      lineZh: `这道${spec.name}火候地道、用料实在，正是出征前该有的热乎硬菜！`,
      dubiousLineZh: `咳，这锅${spec.name}火候过了头，下次可得盯紧炭火！`,
      moraleDelta: 8,
      affinityDelta: 4,
    },
    comp_scout_ranger: {
      rating: 'like',
      lineZh: `${spec.name}香气浓郁又顶饱，吃完走上三十里山路也不觉得乏。`,
      dubiousLineZh: `味道有点怪，不过在野外露营总比啃冷干粮强些。`,
      moraleDelta: 5,
      affinityDelta: 2,
    },
  };

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'dish_tableware',
    domain: 'culinary_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze([...spec.tags]),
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
      return new MonsterCulinaryIngredientAndDishBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        entryKind: spec.entryKind,
        sourceMonsterIds: spec.sourceMonsterIds,
        anatomicalPartId: spec.anatomicalPartId,
        prepRequirements,
        cookwareAndHeatSpec,
        nutritionAndBuffs,
        companionTastingHooks,
        defaultTastingLineZh: spec.defaultTastingLineZh,
      });
    },
    buildVisual(ctx = {}) {
      return buildFeastVisualHandle(spec.id, recipeFn, ctx, voxelSizeMeters);
    },
  });
}

export const C6_CAMP_FEAST_ENTRIES = Object.freeze(
  C6_FEAST_CATALOG_SPECS.map((spec) =>
    upgradeCampFeastPart2Entry(upgradeCampFeastPart1Entry(createCampFeastEntry(spec)))
  )
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c6_camp_feasts_and_tavern_dishes',
  packVersion: '1.0.0',
  domain: 'culinary_tableware',
  polityIds: C6_FEAST_POLITY_IDS,
  baseClassesUsed: Object.freeze(['MonsterCulinaryIngredientAndDishBase']),
  lazyLoadable: true,
  entries: C6_CAMP_FEAST_ENTRIES,

  async load(scope = null) {
    const instances = C6_CAMP_FEAST_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;

    const handle = {
      packId: 'pack_c6_camp_feasts_and_tavern_dishes',
      domain: 'culinary_tableware',
      entries: C6_CAMP_FEAST_ENTRIES,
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
  c6_feast_berry_cream_tart: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([48, 20, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.135, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.135, y: 0.108, z: 0.135 }) }) }),
  c6_feast_black_pepper_thick_steak: Object.freeze({ mod: _p2Mod1, vs: 0.006, span: Object.freeze([58, 18, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.165, y: 0.078, z: 0.117 }) }) }),
  c6_feast_braised_meat_platter_bowl: Object.freeze({ mod: _p2Mod2, vs: 0.006, span: Object.freeze([58, 24, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.174, y: 0.0, z: -0.15 }), max: Object.freeze({ x: 0.174, y: 0.138, z: 0.15 }) }) }),
  c6_feast_cast_iron_camp_cauldron: Object.freeze({ mod: _p2Mod3, vs: 0.006, span: Object.freeze([60, 48, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.144, y: 0.288, z: 0.135 }) }) }),
  c6_feast_charcoal_fish_grill_net: Object.freeze({ mod: _p2Mod4, vs: 0.006, span: Object.freeze([80, 18, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.237, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.237, y: 0.084, z: 0.108 }) }) }),
  c6_feast_cinnamon_apple_lattice_pie: Object.freeze({ mod: _p2Mod5, vs: 0.006, span: Object.freeze([50, 18, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.141, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.141, y: 0.09, z: 0.135 }) }) }),
  c6_feast_crab_roe_baked_rice_crock: Object.freeze({ mod: _p2Mod6, vs: 0.006, span: Object.freeze([48, 24, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.129, y: 0.0, z: -0.129 }), max: Object.freeze({ x: 0.129, y: 0.138, z: 0.129 }) }) }),
  c6_feast_crag_lizard_ragu_pasta: Object.freeze({ mod: _p2Mod7, vs: 0.006, span: Object.freeze([54, 20, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.153 }), max: Object.freeze({ x: 0.153, y: 0.084, z: 0.153 }) }) }),
  c6_feast_cream_wild_mushroom_soup: Object.freeze({ mod: _p2Mod8, vs: 0.006, span: Object.freeze([48, 22, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.132, y: 0.0, z: -0.132 }), max: Object.freeze({ x: 0.132, y: 0.102, z: 0.132 }) }) }),
  c6_feast_crispy_roast_goose_leg: Object.freeze({ mod: _p2Mod9, vs: 0.006, span: Object.freeze([56, 22, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.159, y: 0.114, z: 0.117 }) }) }),
  c6_feast_crispy_skin_whole_roast_chicken: Object.freeze({ mod: _p2Mod10, vs: 0.006, span: Object.freeze([70, 32, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.195, y: 0.0, z: -0.141 }), max: Object.freeze({ x: 0.195, y: 0.162, z: 0.141 }) }) }),
  c6_feast_cumin_lamb_chop_skewers: Object.freeze({ mod: _p2Mod11, vs: 0.006, span: Object.freeze([70, 18, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.198, y: 0.0, z: -0.126 }), max: Object.freeze({ x: 0.198, y: 0.072, z: 0.126 }) }) }),
  c6_feast_garlic_roasted_shrimp_tails: Object.freeze({ mod: _p2Mod12, vs: 0.006, span: Object.freeze([56, 18, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.12 }), max: Object.freeze({ x: 0.156, y: 0.078, z: 0.12 }) }) }),
  c6_feast_golden_fried_shrimp_basket: Object.freeze({ mod: _p2Mod13, vs: 0.006, span: Object.freeze([50, 24, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.147, y: 0.126, z: 0.105 }) }) }),
  c6_feast_hand_crank_roast_spit: Object.freeze({ mod: _p2Mod14, vs: 0.008, span: Object.freeze([92, 68, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.328, y: 0.0, z: -0.164 }), max: Object.freeze({ x: 0.328, y: 0.504, z: 0.164 }) }) }),
  c6_feast_herbal_simmered_venison: Object.freeze({ mod: _p2Mod15, vs: 0.006, span: Object.freeze([58, 24, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.165, y: 0.126, z: 0.117 }) }) }),
  c6_feast_honey_glazed_boar_ribs: Object.freeze({ mod: _p2Mod16, vs: 0.006, span: Object.freeze([74, 24, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.216, y: 0.0, z: -0.138 }), max: Object.freeze({ x: 0.216, y: 0.126, z: 0.138 }) }) }),
  c6_feast_honey_waffle_grid_cakes: Object.freeze({ mod: _p2Mod17, vs: 0.006, span: Object.freeze([48, 20, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.135, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.135, y: 0.108, z: 0.135 }) }) }),
  c6_feast_iced_peach_nectar_pitcher: Object.freeze({ mod: _p2Mod18, vs: 0.006, span: Object.freeze([40, 44, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.099, y: 0.0, z: -0.087 }), max: Object.freeze({ x: 0.099, y: 0.258, z: 0.087 }) }) }),
  c6_feast_long_spout_copper_teapot: Object.freeze({ mod: _p2Mod19, vs: 0.006, span: Object.freeze([60, 42, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.171, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.171, y: 0.246, z: 0.099 }) }) }),
  c6_feast_mud_sealed_fruit_wine_jar: Object.freeze({ mod: _p2Mod20, vs: 0.006, span: Object.freeze([44, 50, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.114, y: 0.0, z: -0.114 }), max: Object.freeze({ x: 0.114, y: 0.294, z: 0.114 }) }) }),
  c6_feast_mushroom_cheese_fondue_pot: Object.freeze({ mod: _p2Mod21, vs: 0.006, span: Object.freeze([54, 38, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.15, y: 0.0, z: -0.12 }), max: Object.freeze({ x: 0.15, y: 0.222, z: 0.12 }) }) }),
  c6_feast_oak_malt_ale_keg: Object.freeze({ mod: _p2Mod22, vs: 0.006, span: Object.freeze([54, 48, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.111, y: 0.0, z: -0.162 }), max: Object.freeze({ x: 0.111, y: 0.282, z: 0.162 }) }) }),
  c6_feast_pan_seared_river_trout: Object.freeze({ mod: _p2Mod23, vs: 0.006, span: Object.freeze([68, 16, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.195, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.195, y: 0.078, z: 0.111 }) }) }),
  c6_feast_red_braised_wyvern_stew: Object.freeze({ mod: _p2Mod24, vs: 0.006, span: Object.freeze([56, 28, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.138 }), max: Object.freeze({ x: 0.144, y: 0.132, z: 0.138 }) }) }),
  c6_feast_salted_cod_fillet_steak: Object.freeze({ mod: _p2Mod25, vs: 0.006, span: Object.freeze([56, 16, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.159, y: 0.078, z: 0.117 }) }) }),
  c6_feast_smoked_salmon_platter: Object.freeze({ mod: _p2Mod26, vs: 0.006, span: Object.freeze([66, 16, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.189, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.189, y: 0.078, z: 0.135 }) }) }),
  c6_feast_spiced_mulled_wine_pewter_cup: Object.freeze({ mod: _p2Mod27, vs: 0.006, span: Object.freeze([28, 30, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.078, y: 0.0, z: -0.063 }), max: Object.freeze({ x: 0.078, y: 0.174, z: 0.063 }) }) }),
  c6_feast_spicy_grilled_sand_scorpion: Object.freeze({ mod: _p2Mod28, vs: 0.006, span: Object.freeze([64, 22, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.18, y: 0.0, z: -0.138 }), max: Object.freeze({ x: 0.18, y: 0.096, z: 0.138 }) }) }),
  c6_feast_stew_terracotta_pot: Object.freeze({ mod: _p2Mod29, vs: 0.006, span: Object.freeze([54, 34, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.141, y: 0.0, z: -0.126 }), max: Object.freeze({ x: 0.141, y: 0.198, z: 0.126 }) }) }),
  c6_feast_three_tier_flatbread_rack: Object.freeze({ mod: _p2Mod30, vs: 0.008, span: Object.freeze([64, 82, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.24, y: 0.0, z: -0.168 }), max: Object.freeze({ x: 0.24, y: 0.656, z: 0.168 }) }) }),
  c6_feast_wheat_ear_round_boule: Object.freeze({ mod: _p2Mod31, vs: 0.006, span: Object.freeze([54, 24, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.15, y: 0.0, z: -0.132 }), max: Object.freeze({ x: 0.15, y: 0.114, z: 0.132 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

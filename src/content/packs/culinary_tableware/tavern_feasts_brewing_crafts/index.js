/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/index.js
 * Wave 7 Round C7 Agent 8 Asset Pack (Resculpt Wave R2 V2 Upgrade):
 * `pack_c7_tavern_feasts_brewing_crafts`
 *
 * Exports 32 regional tavern signature dishes, four-season cask brews, artisan baked pastries,
 * aged cheese/charcuterie boards, and tea/tableware sets (domain: 'culinary_tableware',
 * category: 'dish_tableware', baseClass: 'MonsterCulinaryIngredientAndDishBase').
 */

import { MonsterCulinaryIngredientAndDishBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { C7_TAVERN_CATALOG_SPECS } from './tavernCatalogSpecs.js';
import { TAVERN_RECIPE_MAP } from './tavernSculptRecipes.js';
import {
  TAVERN_SHARED_MATERIAL_KEYS,
  TAVERN_VOXEL_SIZE_M,
  buildTavernVisualHandle,
} from './tavernVoxelMesher.js';
import { upgradePart1TavernEntry } from './mastercraftPart1.js';
import { upgradePart2TavernEntry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_white_porcelain_tea_service.js';
import * as _p4Mod0 from './p4d_air_dried_sausage_board.js';
import * as _p4Mod1 from './p4d_autumn_apple_golden_cider.js';
import * as _p4Mod2 from './p4d_blueberry_cream_cheese_pie.js';
import * as _p4Mod3 from './p4d_brined_olive_mezze_dish.js';
import * as _p4Mod4 from './p4d_brook_honey_sweet_mead.js';
import * as _p4Mod5 from './p4d_butter_flaky_croissant.js';
import * as _p4Mod6 from './p4d_caramel_baked_custard.js';
import * as _p4Mod7 from './p4d_chargrilled_lamb_leg_chop.js';
import * as _p4Mod8 from './p4d_claypot_braised_wild_hare.js';
import * as _p4Mod9 from './p4d_cream_braised_clams.js';
import * as _p4Mod10 from './p4d_crispy_roast_suckling_pig.js';
import * as _p4Mod11 from './p4d_herb_seared_fish_fillet.js';
import * as _p4Mod12 from './p4d_honey_almond_sponge_cake.js';
import * as _p4Mod13 from './p4d_iced_mint_summer_ale.js';
import * as _p4Mod14 from './p4d_mushroom_stuffed_chicken_wings.js';
import * as _p4Mod15 from './p4d_oak_aged_dark_stout.js';
import * as _p4Mod16 from './p4d_orchard_brandy_decanter.js';
import * as _p4Mod17 from './p4d_osmanthus_steamed_rice_cakes.js';
import * as _p4Mod18 from './p4d_peppered_fried_river_shrimp.js';
import * as _p4Mod19 from './p4d_red_copper_wine_warmer_set.js';
import * as _p4Mod20 from './p4d_red_wine_braised_brisket.js';
import * as _p4Mod21 from './p4d_sauerkraut_smoked_sausage_pot.js';
import * as _p4Mod22 from './p4d_sesame_crisp_biscuit_basket.js';
import * as _p4Mod23 from './p4d_sizzling_ironplate_venison.js';
import * as _p4Mod24 from './p4d_smoked_cured_ham_stand.js';
import * as _p4Mod25 from './p4d_tangerine_peel_yellow_wine.js';
import * as _p45Mod0 from './p5d_vernal_elderflower_brew.js';
import * as _p45Mod1 from './p5d_walnut_rye_hearth_loaf.js';
import * as _p45Mod2 from './p5d_walnut_table_condiment_caddy.js';
import * as _p45Mod3 from './p5d_wax_sealed_aged_cheese_wheel.js';
import * as _p45Mod4 from './p5d_winter_spiced_mulled_brew.js';

export const C7_TAVERN_POLITY_IDS = Object.freeze([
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
    primaryMaterialIds: TAVERN_SHARED_MATERIAL_KEYS,
    secondaryMaterialIds: TAVERN_SHARED_MATERIAL_KEYS,
    fixedMaterialIds: TAVERN_SHARED_MATERIAL_KEYS,
  });
}

function createTavernCraftEntry(spec) {
  const recipeFn = TAVERN_RECIPE_MAP[spec.id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c7_tavern_feasts_brewing_crafts] Missing sculpt recipe for "${spec.id}"`);
  }

  const voxelSizeMeters = Number(spec.voxelSizeMeters) > 0
    ? Number(spec.voxelSizeMeters)
    : TAVERN_VOXEL_SIZE_M;

  const bMin = spec.boundsMin || { x: -0.18, z: -0.16 };
  const bMax = spec.boundsMax || { x: 0.18, y: 0.24, z: 0.16 };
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
    sharedMaterialKeys: TAVERN_SHARED_MATERIAL_KEYS,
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
      failurePenaltyType: 'tavern_prep_blemish',
      failureDescZh: '火候或醒发失准，风味与饱腹增益有所折损',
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
    comp_dwarf_brewmaster: {
      rating: 'love',
      lineZh: `这份${spec.name}手艺地道、成色讲究，在老字号酒馆里也是头等招牌！`,
      dubiousLineZh: `唔，这份${spec.name}火候差了半分，下回可得掌稳炉温。`,
      moraleDelta: 8,
      affinityDelta: 4,
    },
    comp_caravan_quartermaster: {
      rating: 'like',
      lineZh: `奔波一整天能在桌前享受到${spec.name}，这一趟押运值了。`,
      dubiousLineZh: `味道稍显生涩，不过比起路上的冷硬口粮已算难得。`,
      moraleDelta: 5,
      affinityDelta: 2,
    },
  };

  const i18nKey = `pack.c7.culinary_tableware.${spec.id}.name`;
  const i18nLoreKey = `pack.c7.culinary_tableware.${spec.id}.lore`;

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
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
      return buildTavernVisualHandle(spec.id, recipeFn, ctx, voxelSizeMeters);
    },
  });
}

export const C7_TAVERN_FEAST_ENTRIES = Object.freeze(
  C7_TAVERN_CATALOG_SPECS.map((spec) => upgradePart2TavernEntry(upgradePart1TavernEntry(createTavernCraftEntry(spec))))
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c7_tavern_feasts_brewing_crafts',
  packVersion: '1.0.0',
  domain: 'culinary_tableware',
  polityIds: C7_TAVERN_POLITY_IDS,
  baseClassesUsed: Object.freeze(['MonsterCulinaryIngredientAndDishBase']),
  lazyLoadable: true,
  entries: C7_TAVERN_FEAST_ENTRIES,

  async load(scope = null) {
    const instances = C7_TAVERN_FEAST_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;

    const handle = {
      packId: 'pack_c7_tavern_feasts_brewing_crafts',
      domain: 'culinary_tableware',
      entries: C7_TAVERN_FEAST_ENTRIES,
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
  c7_tav_white_porcelain_tea_service: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([70, 28, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.198, y: 0.0, z: -0.138 }), max: Object.freeze({ x: 0.198, y: 0.156, z: 0.138 }) }) }),
  c7_tav_air_dried_sausage_board: Object.freeze({ mod: _p4Mod0, vs: 0.006, span: Object.freeze([47, 16, 31]), bounds: Object.freeze({ min: Object.freeze({ x: -0.141, y: 0.0, z: -0.093 }), max: Object.freeze({ x: 0.141, y: 0.096, z: 0.093 }) }) }),
  c7_tav_autumn_apple_golden_cider: Object.freeze({ mod: _p4Mod1, vs: 0.006, span: Object.freeze([47, 35, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.141, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.141, y: 0.21, z: 0.099 }) }) }),
  c7_tav_blueberry_cream_cheese_pie: Object.freeze({ mod: _p4Mod2, vs: 0.006, span: Object.freeze([58, 12, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.174, y: 0.0, z: -0.129 }), max: Object.freeze({ x: 0.174, y: 0.072, z: 0.129 }) }) }),
  c7_tav_brined_olive_mezze_dish: Object.freeze({ mod: _p4Mod3, vs: 0.005, span: Object.freeze([45, 15, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.1125 }), max: Object.freeze({ x: 0.1125, y: 0.075, z: 0.1125 }) }) }),
  c7_tav_brook_honey_sweet_mead: Object.freeze({ mod: _p4Mod4, vs: 0.006, span: Object.freeze([45, 37, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.135, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.135, y: 0.222, z: 0.135 }) }) }),
  c7_tav_butter_flaky_croissant: Object.freeze({ mod: _p4Mod5, vs: 0.006, span: Object.freeze([49, 13, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.147, y: 0.078, z: 0.105 }) }) }),
  c7_tav_caramel_baked_custard: Object.freeze({ mod: _p4Mod6, vs: 0.006, span: Object.freeze([39, 14, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.117, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.117, y: 0.084, z: 0.117 }) }) }),
  c7_tav_chargrilled_lamb_leg_chop: Object.freeze({ mod: _p4Mod7, vs: 0.006, span: Object.freeze([59, 11, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.177, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.177, y: 0.066, z: 0.111 }) }) }),
  c7_tav_claypot_braised_wild_hare: Object.freeze({ mod: _p4Mod8, vs: 0.006, span: Object.freeze([43, 37, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.129, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.129, y: 0.222, z: 0.111 }) }) }),
  c7_tav_cream_braised_clams: Object.freeze({ mod: _p4Mod9, vs: 0.006, span: Object.freeze([51, 17, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.153, y: 0.102, z: 0.108 }) }) }),
  c7_tav_crispy_roast_suckling_pig: Object.freeze({ mod: _p4Mod10, vs: 0.007, span: Object.freeze([63, 17, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2205, y: 0.0, z: -0.1365 }), max: Object.freeze({ x: 0.2205, y: 0.119, z: 0.1365 }) }) }),
  c7_tav_herb_seared_fish_fillet: Object.freeze({ mod: _p4Mod11, vs: 0.006, span: Object.freeze([59, 13, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.177, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.177, y: 0.078, z: 0.105 }) }) }),
  c7_tav_honey_almond_sponge_cake: Object.freeze({ mod: _p4Mod12, vs: 0.006, span: Object.freeze([43, 27, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.129, y: 0.0, z: -0.123 }), max: Object.freeze({ x: 0.129, y: 0.162, z: 0.123 }) }) }),
  c7_tav_iced_mint_summer_ale: Object.freeze({ mod: _p4Mod13, vs: 0.006, span: Object.freeze([35, 36, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.105, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.105, y: 0.216, z: 0.105 }) }) }),
  c7_tav_mushroom_stuffed_chicken_wings: Object.freeze({ mod: _p4Mod14, vs: 0.006, span: Object.freeze([59, 17, 31]), bounds: Object.freeze({ min: Object.freeze({ x: -0.177, y: 0.0, z: -0.093 }), max: Object.freeze({ x: 0.177, y: 0.102, z: 0.093 }) }) }),
  c7_tav_oak_aged_dark_stout: Object.freeze({ mod: _p4Mod15, vs: 0.005, span: Object.freeze([53, 40, 27]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1325, y: 0.0, z: -0.0675 }), max: Object.freeze({ x: 0.1325, y: 0.2, z: 0.0675 }) }) }),
  c7_tav_orchard_brandy_decanter: Object.freeze({ mod: _p4Mod16, vs: 0.006, span: Object.freeze([51, 41, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.153, y: 0.246, z: 0.099 }) }) }),
  c7_tav_osmanthus_steamed_rice_cakes: Object.freeze({ mod: _p4Mod17, vs: 0.006, span: Object.freeze([46, 14, 30]), bounds: Object.freeze({ min: Object.freeze({ x: -0.138, y: 0.0, z: -0.09 }), max: Object.freeze({ x: 0.138, y: 0.084, z: 0.09 }) }) }),
  c7_tav_peppered_fried_river_shrimp: Object.freeze({ mod: _p4Mod18, vs: 0.006, span: Object.freeze([55, 13, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.165, y: 0.078, z: 0.117 }) }) }),
  c7_tav_red_copper_wine_warmer_set: Object.freeze({ mod: _p4Mod19, vs: 0.005, span: Object.freeze([53, 47, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1325, y: 0.0, z: -0.0825 }), max: Object.freeze({ x: 0.1325, y: 0.235, z: 0.0825 }) }) }),
  c7_tav_red_wine_braised_brisket: Object.freeze({ mod: _p4Mod20, vs: 0.006, span: Object.freeze([51, 34, 31]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.093 }), max: Object.freeze({ x: 0.153, y: 0.204, z: 0.093 }) }) }),
  c7_tav_sauerkraut_smoked_sausage_pot: Object.freeze({ mod: _p4Mod21, vs: 0.006, span: Object.freeze([41, 29, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.123, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.123, y: 0.174, z: 0.117 }) }) }),
  c7_tav_sesame_crisp_biscuit_basket: Object.freeze({ mod: _p4Mod22, vs: 0.006, span: Object.freeze([57, 14, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.171, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.171, y: 0.084, z: 0.111 }) }) }),
  c7_tav_sizzling_ironplate_venison: Object.freeze({ mod: _p4Mod23, vs: 0.006, span: Object.freeze([59, 26, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.177, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.177, y: 0.156, z: 0.111 }) }) }),
  c7_tav_smoked_cured_ham_stand: Object.freeze({ mod: _p4Mod24, vs: 0.007, span: Object.freeze([54, 33, 29]), bounds: Object.freeze({ min: Object.freeze({ x: -0.189, y: 0.0, z: -0.1015 }), max: Object.freeze({ x: 0.189, y: 0.231, z: 0.1015 }) }) }),
  c7_tav_tangerine_peel_yellow_wine: Object.freeze({ mod: _p4Mod25, vs: 0.006, span: Object.freeze([48, 36, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.144, y: 0.216, z: 0.096 }) }) }),
  c7_tav_vernal_elderflower_brew: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([64, 30, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.063 }), max: Object.freeze({ x: 0.144, y: 0.162, z: 0.063 }) }) }),
  c7_tav_walnut_rye_hearth_loaf: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([64, 22, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.174, y: 0.0, z: -0.09 }), max: Object.freeze({ x: 0.174, y: 0.102, z: 0.09 }) }) }),
  c7_tav_walnut_table_condiment_caddy: Object.freeze({ mod: _p45Mod2, vs: 0.006, span: Object.freeze([62, 48, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.159, y: 0.222, z: 0.111 }) }) }),
  c7_tav_wax_sealed_aged_cheese_wheel: Object.freeze({ mod: _p45Mod3, vs: 0.006, span: Object.freeze([60, 26, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.15, y: 0.0, z: -0.129 }), max: Object.freeze({ x: 0.15, y: 0.096, z: 0.129 }) }) }),
  c7_tav_winter_spiced_mulled_brew: Object.freeze({ mod: _p45Mod4, vs: 0.006, span: Object.freeze([60, 30, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.138, y: 0.0, z: -0.069 }), max: Object.freeze({ x: 0.138, y: 0.162, z: 0.069 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

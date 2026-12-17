/**
 * @file src/content/packs/culinary_tableware/index.js
 * Track C Carbon Subagent C2-07 Asset Pack: pack_c2_culinary_tableware_feasts
 *
 * Exports 16 regional delicacies, aged vintages, dungeon-monster dishes, and 3D sculpted
 * tableware plating micro-voxel entries inheriting from MonsterCulinaryIngredientAndDishBase.
 *
 * Enforces:
 * - category === 'dish_tableware', maxPrimitives: 48, maxVertices: 2400, maxDrawCalls: 1
 * - Single shared vertex-colored draw call (declaredDrawCalls: 1)
 * - Grounded feet_bottom_center pivot (0, 0, 0) with bounds.min.y === 0
 * - 100% stepped micro-voxel boxes and greedy-merged quads (zero smooth primitives)
 */

import { upgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import { paella } from './paella.js';
import { upgradePart1CulinaryEntry } from './mastercraftPart1.js';
import { upgradePart2CulinaryEntry } from './mastercraftPart2.js';
import { MonsterCulinaryIngredientAndDishBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { CULINARY_RECIPE_MAP } from './culinaryRecipes.js';
import { C5_CULINARY_SPECS } from './c5CulinarySpecs.js';
import {
  CULINARY_SHARED_MATERIAL_KEYS,
  CULINARY_VOXEL_SIZE_M,
  buildCulinaryVisualHandle,
} from './voxelCulinaryMesher.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_greyharbor_seafood_paella_pan.js';
import * as _p2Mod1 from './cul_p2_morningstar_truffle_pheasant.js';
import * as _p2Mod2 from './cul_p2_steppe_roast_lamb_kumis_tray.js';
import * as _p2Mod3 from './cul_p2_deshelled_armor_abalone_tray.js';
import * as _p2Mod4 from './cul_p2_roast_cockatrice_herbed_leg.js';
import * as _p2Mod5 from './cul_p2_campfire_rack_grilled_trout_skewers.js';
import * as _p2Mod6 from './cul_p2_silver_platter_herb_roast_goose.js';
import * as _p4Mod0 from './p4d_casserole_mistfen_lotus_duck_soup.js';
import * as _p4Mod1 from './p4d_copperpot_mandrake_cream_stew.js';
import * as _p4Mod2 from './p4d_flagon_emeraldbough_elderflower_mead.js';
import * as _p4Mod3 from './p4d_goblet_chilled_slime_berry_parfait.js';
import * as _p4Mod4 from './p4d_ing_muted_mandrake_tuber_basket.js';
import * as _p4Mod5 from './p4d_ironplate_spicy_salamander_loin.js';
import * as _p4Mod6 from './p4d_shellbowl_steamed_mimic_crab_roe.js';
import * as _p4Mod7 from './p4d_skillet_seared_myconid_steak.js';
import * as _p4Mod8 from './p4d_slate_frostserpent_sashimi_boat.js';
import * as _p4Mod9 from './p4d_tankard_copperanvil_peat_malt_ale.js';
import * as _p4Mod10 from './p4d_wok_garlic_living_armor_stirfry.js';
import * as _p4Mod11 from './p4d_bamboo_steamer_crab_roe_soup_buns.js';
import * as _p4Mod12 from './p4d_castiron_skillet_sausage_butter_mash.js';
import * as _p4Mod13 from './p4d_copper_pot_beef_root_hot_stew.js';
import * as _p4Mod14 from './p4d_earthen_stove_spiced_mulled_wine.js';
import * as _p4Mod15 from './p4d_oak_board_aged_cheese_cured_ham.js';
import * as _p4Mod16 from './p4d_ruby_claret_carafe_twin_goblets.js';
import * as _p4Mod17 from './p4d_two_tier_porcelain_berry_scone_stand.js';
import * as _p4Mod18 from './p4d_wicker_basket_orchard_fruit_grapes.js';

export const NINE_POLITY_IDS = Object.freeze([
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
    primaryMaterialIds: CULINARY_SHARED_MATERIAL_KEYS,
    secondaryMaterialIds: CULINARY_SHARED_MATERIAL_KEYS,
    fixedMaterialIds: CULINARY_SHARED_MATERIAL_KEYS,
  });
}

function createCulinaryEntry(spec) {
  const {
    id,
    name,
    nameEn,
    lore,
    tags,
    boundsMin,
    boundsMax,
    declaredPrimitives,
    declaredVertices,
    entryKind,
    sourceMonsterIds,
    anatomicalPartId,
    prepRequirements,
    cookwareAndHeatSpec,
    nutritionAndBuffs,
    companionTastingHooks,
    defaultTastingLineZh,
  } = spec;

  const recipeFn = CULINARY_RECIPE_MAP[id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c2_culinary_tableware_feasts] Missing voxel recipe for "${id}"`);
  }

  const bounds = Object.freeze({
    min: Object.freeze({ x: boundsMin.x, y: 0, z: boundsMin.z }),
    max: Object.freeze({ x: boundsMax.x, y: boundsMax.y, z: boundsMax.z }),
  });

  const colliders = Object.freeze([makeAabbCollider(id, bounds)]);
  const iconRecipe = makeIconRecipe(id);

  const budget = Object.freeze({
    category: 'dish_tableware',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 48,
    declaredPrimitives,
    maxVertices: 2400,
    declaredVertices,
    maxDrawCalls: 1,
    declaredDrawCalls: 1,
    sharedMaterialKeys: CULINARY_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: CULINARY_VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  return Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'dish_tableware',
    domain: 'culinary_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze([...tags]),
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
        id,
        name,
        nameEn,
        lore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        entryKind,
        sourceMonsterIds,
        anatomicalPartId,
        prepRequirements,
        cookwareAndHeatSpec,
        nutritionAndBuffs,
        companionTastingHooks,
        defaultTastingLineZh,
      });
    },
    buildVisual(ctx = {}) {
      return buildCulinaryVisualHandle(id, recipeFn, ctx);
    },
  });
}

const CULINARY_SPECS = [
  // 1. ingredient - armor abalone tray
  {
    id: 'c2_dish_ing_deshelled_armor_abalone_tray',
    name: '冰盘鲜切活动铠甲贝柱生肉',
    nameEn: 'Chilled Platter of Deshelled Living-Armor Abalone Adductor',
    lore: '撬开迷宫活动铠甲肘腕甲片后取出的软体群体闭壳肌，剔净苦味黑膜后码放在铺满碎冰的八角青石冷盘上，肉质脆弹似深海鲜鲍。',
    tags: ['culinary', 'ingredient', 'monster_food', 'living_armor', 'octagonal_platter', 'commonwealth_copperanvil'],
    boundsMin: { x: -0.152, z: -0.128 },
    boundsMax: { x: 0.152, y: 0.144, z: 0.128 },
    declaredPrimitives: 16,
    declaredVertices: 1260,
    entryKind: 'ingredient',
    sourceMonsterIds: ['monster_living_armor_colony'],
    anatomicalPartId: 'hinge_adductor_muscle',
    prepRequirements: [
      {
        stepId: 'pry_armor_deshell',
        method: 'deshell',
        labelZh: '沿护手铆钉缝撬甲并刮净铁锈苦胆黑膜',
        checkSkill: '巧手',
        checkDc: 12,
        mandatoryForEdibility: true,
        failurePenaltyType: 'rust_grit_nausea',
        failureDescZh: '残存铁锈砂砾与苦胆膜，嚼之涩口泛呕',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'iron_skillet',
      heatLevel: 'flash_boil',
      cookDurationSec: 6,
      requiredIngredients: [{ ingredientId: 'raw_living_armor_joint_core', qty: 2 }],
      optionalSeasonings: ['crushed_glacier_ice', 'sea_salt'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 310,
      satietyRestore: 24,
      hpRestore: 10,
      manaRestore: 6,
      durationMinutes: 20,
      statModifiers: { DEX: 1 },
      resistancesGranted: [],
      statusCures: [],
      wellFedBuffId: 'buff_meal_c2_armor_abalone_fresh',
      wellFedBuffNameZh: '冰镇贝柱清冽提神',
    },
    companionTastingHooks: {
      comp_dwarf_chef: {
        rating: 'love',
        lineZh: '瞧这雪白紧实的肌理，迷宫活动铠甲里藏着的可是上等海鲜级好肉！',
        dubiousLineZh: '咳咳，黑膜没刮干净，满嘴铁锈苦胆味！',
        moraleDelta: 7,
        affinityDelta: 4,
      },
      comp_elf_mage: {
        rating: 'reluctant',
        lineZh: '一想到它刚才还在挥剑劈砍，就很难把它当成普通贝肉下咽。',
        dubiousLineZh: '我就知道盔甲缝里的东西不能直接吃！',
        moraleDelta: 2,
        affinityDelta: 1,
      },
    },
    defaultTastingLineZh: '冰镇后的活动铠甲闭壳肌脆嫩清甜，毫无预想中的金属腥味。',
  },

  // 2. ingredient - muted mandrake tuber basket
  {
    id: 'c2_dish_ing_muted_mandrake_tuber_basket',
    name: '柳编篮净洗曼德拉甘甜块根',
    nameEn: 'Wicker Basket of Washed Muted Mandrake Sweet Tubers',
    lore: '佩戴蜂蜡耳塞拔出并迅速切去尖叫气囊茎冠的曼德拉肥厚块根，山泉刷净泥沙后盛于衬有亚麻布的八角柳编提篮中，富含绵密甘甜淀粉。',
    tags: ['culinary', 'ingredient', 'monster_food', 'mandrake', 'wicker_basket', 'neutral_mistfen_apothecary_coven'],
    boundsMin: { x: -0.168, z: -0.12 },
    boundsMax: { x: 0.168, y: 0.224, z: 0.12 },
    declaredPrimitives: 18,
    declaredVertices: 1980,
    entryKind: 'ingredient',
    sourceMonsterIds: ['monster_screaming_mandrake'],
    anatomicalPartId: 'taproot_starch_tuber',
    prepRequirements: [
      {
        stepId: 'earplug_mute_crown',
        method: 'mute_earplugs',
        labelZh: '塞紧蜂蜡拔根立斩茎冠须根',
        checkSkill: '求生',
        checkDc: 13,
        mandatoryForEdibility: true,
        failurePenaltyType: 'sonic_tinnitus_daze',
        failureDescZh: '声囊残余震颤混入汁液，食用后耳鸣头晕',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 12,
      requiredIngredients: [{ ingredientId: 'raw_screaming_mandrake', qty: 3 }],
      optionalSeasonings: ['rock_salt', 'spring_water'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 420,
      satietyRestore: 32,
      hpRestore: 8,
      manaRestore: 16,
      durationMinutes: 25,
      statModifiers: { WIS: 1 },
      resistancesGranted: ['psychic'],
      statusCures: ['silenced'],
      wellFedBuffId: 'buff_meal_c2_muted_mandrake_tuber',
      wellFedBuffNameZh: '安神甘薯润泽魔力',
    },
    companionTastingHooks: {
      comp_elf_mage: {
        rating: 'love',
        lineZh: '切去发声冠后魔素温润纯净，既能果腹又是极佳的冥想辅材。',
        dubiousLineZh: '须根里的麻痹皂苷还没拔净，舌头都快麻得念不出咒文了。',
        moraleDelta: 8,
        affinityDelta: 5,
      },
    },
    defaultTastingLineZh: '削净须根的曼德拉块根带有板栗与甜薯般的清新回甘。',
  },

  // 3. dish - living_armor_wok, roaring_sear
  {
    id: 'c2_dish_wok_garlic_living_armor_stirfry',
    name: '活动盾锅蒜香猛火爆炒贝柱',
    nameEn: 'Living-Armor Shield-Wok Garlic Roaring-Sear Stir-Fry',
    lore: '就地取材将活动铠甲的八角圆盾倒扣于铁架上化作导热迅猛的炒锅，猛火热油爆香金黄独头蒜与甜椒，倾入十字花刀贝柱快炒锁汁。',
    tags: ['culinary', 'dish', 'monster_food', 'living_armor_wok', 'roaring_sear', 'octagonal_wok'],
    boundsMin: { x: -0.2, z: -0.12 },
    boundsMax: { x: 0.2, y: 0.192, z: 0.12 },
    declaredPrimitives: 21,
    declaredVertices: 2100,
    entryKind: 'dish',
    sourceMonsterIds: ['monster_living_armor_colony'],
    anatomicalPartId: 'pauldron_shell_and_muscle',
    prepRequirements: [
      {
        stepId: 'deshell_score_muscle',
        method: 'deshell',
        labelZh: '撬甲取肉斜切麦穗花刀猛炒',
        checkSkill: '巧手',
        checkDc: 12,
        mandatoryForEdibility: true,
        failurePenaltyType: 'rubbery_overcooked_chew',
        failureDescZh: '未剔筋膜且刀工不均，贝肉老韧塞牙',
      },
      {
        stepId: 'season_shield_wok',
        method: 'parboil',
        labelZh: '沸水刷净甲壁肥膘润锅祛涩',
        checkSkill: '求生',
        checkDc: 11,
        mandatoryForEdibility: true,
        failurePenaltyType: 'burnt_soot_stomach',
        failureDescZh: '盾锅焦糊粘底，带有浓重烟垢苦味',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'living_armor_wok',
      heatLevel: 'roaring_sear',
      cookDurationSec: 10,
      requiredIngredients: [
        { ingredientId: 'c2_dish_ing_deshelled_armor_abalone_tray', qty: 1 },
        { ingredientId: 'golden_cave_garlic', qty: 2 },
      ],
      optionalSeasonings: ['sweet_red_pepper', 'wild_scallion', 'clarified_butter'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 760,
      satietyRestore: 56,
      hpRestore: 24,
      manaRestore: 10,
      durationMinutes: 45,
      statModifiers: { STR: 1, DEX: 1 },
      resistancesGranted: ['slashing'],
      statusCures: ['exhaustion_mild'],
      wellFedBuffId: 'buff_meal_c2_armor_wok_stirfry',
      wellFedBuffNameZh: '猛火盾锅镬气生津',
    },
    companionTastingHooks: {
      comp_dwarf_chef: {
        rating: 'love',
        lineZh: '用它自己的精钢盾牌当铁锅猛火爆炒，镬气十足，蒜香直冲天灵盖！',
        dubiousLineZh: '火候过了头又没润锅，好好的贝柱炒成了鞋底皮。',
        moraleDelta: 9,
        affinityDelta: 6,
      },
      comp_halfling_scout: {
        rating: 'love',
        lineZh: '焦香蒜瓣配弹牙肉块，再来半块麦饼能把锅底汤汁都蘸光！',
        dubiousLineZh: '呜，咬不动还带一股铁锅焦糊味。',
        moraleDelta: 8,
        affinityDelta: 5,
      },
    },
    defaultTastingLineZh: '盾锅猛火逼出了浓郁蒜香与焦糖镬气，贝柱外焦里嫩汁水丰盈。',
  },

  // 4. dish - dwarven_stockpot, gentle_simmer
  {
    id: 'c2_dish_copperpot_mandrake_cream_stew',
    name: '黄铜双耳煲曼德拉浓香奶油汤',
    nameEn: 'Twin-Handled Brass Stockpot Mandrake Veloute Cream Stew',
    lore: '以厚壁八角黄铜双耳矮人炖锅文火慢煨，将去毒曼德拉块根炖至半融化入鲜奶油高汤，点缀胡萝卜丁与酥脆烤面包粒，浓滑驱寒。',
    tags: ['culinary', 'dish', 'monster_food', 'dwarven_stockpot', 'gentle_simmer', 'octagonal_stockpot'],
    boundsMin: { x: -0.168, z: -0.144 },
    boundsMax: { x: 0.168, y: 0.208, z: 0.144 },
    declaredPrimitives: 16,
    declaredVertices: 2200,
    entryKind: 'dish',
    sourceMonsterIds: ['monster_screaming_mandrake'],
    anatomicalPartId: 'taproot_starch_tuber',
    prepRequirements: [
      {
        stepId: 'soak_saponin_mandrake',
        method: 'mute_earplugs',
        labelZh: '隔音削皮切块温盐水拔麻苷',
        checkSkill: '求生',
        checkDc: 13,
        mandatoryForEdibility: true,
        failurePenaltyType: 'bitter_mouth_numbness',
        failureDescZh: '皂苷溶入浓汤导致整锅汤发苦麻舌',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 22,
      requiredIngredients: [
        { ingredientId: 'c2_dish_ing_muted_mandrake_tuber_basket', qty: 1 },
        { ingredientId: 'meadow_heavy_cream', qty: 1 },
      ],
      optionalSeasonings: ['toasted_croutons', 'sweet_carrot', 'nutmeg'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 820,
      satietyRestore: 62,
      hpRestore: 22,
      manaRestore: 28,
      durationMinutes: 50,
      statModifiers: { INT: 1, WIS: 1 },
      resistancesGranted: ['psychic', 'cold'],
      statusCures: ['frightened'],
      wellFedBuffId: 'buff_meal_c2_mandrake_cream_stew',
      wellFedBuffNameZh: '奶油曼德拉澄明暖意',
    },
    companionTastingHooks: {
      comp_elf_mage: {
        rating: 'love',
        lineZh: '绵密奶香完美包裹了曼德拉的甘甜，枯竭的法术回路瞬间温暖起来。',
        dubiousLineZh: '汤里泛着一股没处理干净的草腥苦涩，实在难以入口。',
        moraleDelta: 9,
        affinityDelta: 6,
      },
    },
    defaultTastingLineZh: '黄铜煲保温极佳，每一勺浓汤都裹着粉糯甘甜的曼德拉薯块。',
  },

  // 5. dish - skewered_campfire
  {
    id: 'c2_dish_platter_roast_cockatrice_herbed_leg',
    name: '雕花橡木盘迷迭香炭烤鸡蛇兽腿',
    nameEn: 'Carved Oak Platter of Rosemary Charcoal-Roast Cockatrice Leg',
    lore: '放净石化腺淤血的肥硕鸡蛇兽后腿，以铁钎穿刺在篝火果木炭上翻烤至皮脆流油，刷迷迭香蜂蜜汁盛入带导汁槽的八角雕花橡木盘。',
    tags: ['culinary', 'dish', 'monster_food', 'skewered_campfire', 'octagonal_platter', 'marches_ironthorn'],
    boundsMin: { x: -0.184, z: -0.12 },
    boundsMax: { x: 0.184, y: 0.176, z: 0.12 },
    declaredPrimitives: 17,
    declaredVertices: 1840,
    entryKind: 'dish',
    sourceMonsterIds: ['monster_basilisk_cockatrice'],
    anatomicalPartId: 'hind_drumstick_thigh',
    prepRequirements: [
      {
        stepId: 'bleed_petrify_tendon',
        method: 'bloodlet',
        labelZh: '挑断石化毒囊放血酸柠揉制',
        checkSkill: '医药',
        checkDc: 14,
        mandatoryForEdibility: true,
        failurePenaltyType: 'jaw_petrify_stiffness',
        failureDescZh: '残余灰血令腮帮僵硬酸麻，消化迟滞',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'skewered_campfire',
      heatLevel: 'roaring_sear',
      cookDurationSec: 18,
      requiredIngredients: [{ ingredientId: 'raw_cockatrice_drumstick', qty: 1 }],
      optionalSeasonings: ['fresh_rosemary', 'wild_honey', 'lemon_wedge'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 910,
      satietyRestore: 68,
      hpRestore: 30,
      manaRestore: 8,
      durationMinutes: 45,
      statModifiers: { STR: 2 },
      resistancesGranted: ['poison'],
      statusCures: ['petrified_partial'],
      wellFedBuffId: 'buff_meal_c2_roast_cockatrice_leg',
      wellFedBuffNameZh: '炭烤鸡蛇兽刚猛血气',
    },
    companionTastingHooks: {
      comp_knight_vanguard: {
        rating: 'love',
        lineZh: '比王都猎苑的烤火鸡腿还要紧实多汁，啃完这根大骨浑身是劲！',
        dubiousLineZh: '嘶，下巴怎么有点发僵，毒腺该不会没剔干净吧？',
        moraleDelta: 8,
        affinityDelta: 5,
      },
    },
    defaultTastingLineZh: '果木炭火将迷迭香渗入紧实腿肉，脆皮下肉汁丰沛。',
  },

  // 6. dish - stepped_goblet slime parfait
  {
    id: 'c2_dish_goblet_chilled_slime_berry_parfait',
    name: '琉璃高脚盏冰镇史莱姆浆果冻',
    nameEn: 'Stepped Crystal Goblet of Chilled Slime Wild-Berry Parfait',
    lore: '提纯中和后的蔚蓝史莱姆胶原凝冻，与寒霜野莓果酱分层盛入八角阶梯琉璃高脚盏内，顶覆雪白打发鲜奶油与薄荷嫩叶，清凉润喉。',
    tags: ['culinary', 'dish', 'dessert', 'slime', 'stepped_goblet', 'neutral_astral_monastic_order'],
    boundsMin: { x: -0.104, z: -0.104 },
    boundsMax: { x: 0.104, y: 0.336, z: 0.104 },
    declaredPrimitives: 14,
    declaredVertices: 1640,
    entryKind: 'dish',
    sourceMonsterIds: ['monster_azure_gelatin_slime'],
    anatomicalPartId: 'purified_collagen_membrane',
    prepRequirements: [
      {
        stepId: 'alkali_ash_neutralize',
        method: 'acid_neutralize',
        labelZh: '草木灰水搓洗中和强酸滤胶',
        checkSkill: '自然',
        checkDc: 12,
        mandatoryForEdibility: true,
        failurePenaltyType: 'acid_tongue_sting',
        failureDescZh: '残酸未尽，果冻入口酸涩刺舌',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'flash_boil',
      cookDurationSec: 9,
      requiredIngredients: [
        { ingredientId: 'raw_slime_gelatin_core', qty: 1 },
        { ingredientId: 'frost_wild_berries', qty: 2 },
      ],
      optionalSeasonings: ['whipped_cream', 'mint_sprig'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 460,
      satietyRestore: 35,
      hpRestore: 14,
      manaRestore: 24,
      durationMinutes: 40,
      statModifiers: { CHA: 1, DEX: 1 },
      resistancesGranted: ['acid'],
      statusCures: [],
      wellFedBuffId: 'buff_meal_c2_slime_berry_parfait',
      wellFedBuffNameZh: '冰晶果冻沁心轻盈',
    },
    companionTastingHooks: {
      comp_halfling_scout: {
        rating: 'love',
        lineZh: '晶莹剔透又酸甜冰爽，谁能想到讨厌的史莱姆能做成宫廷甜品！',
        dubiousLineZh: '哇啊好酸，舌头被蛰得直发麻！',
        moraleDelta: 9,
        affinityDelta: 5,
      },
    },
    defaultTastingLineZh: '琉璃盏中的蓝莓双色凝冻滑嫩弹润，酸甜奶香恰到好处。',
  },

  // 7. dish - steamed mimic crab roe shellbowl
  {
    id: 'c2_dish_shellbowl_steamed_mimic_crab_roe',
    name: '原壳蒸拟态宝箱蟹黄芙蓉盅',
    nameEn: 'Shell-Steamed Treasure-Mimic Crab Roe Custard Bowl',
    lore: '取拟态宝箱怪酷似木纹镶铜锁的赤红背甲为原壳盛器，填入拆出的雪白螯肉与丰腴金黄膏黄，兑入蛋液置于竹屉上文火蒸成滑嫩芙蓉盅。',
    tags: ['culinary', 'dish', 'monster_food', 'mimic', 'steamed_custard', 'kingdom_greyharbor_south'],
    boundsMin: { x: -0.136, z: -0.144 },
    boundsMax: { x: 0.136, y: 0.208, z: 0.144 },
    declaredPrimitives: 16,
    declaredVertices: 2220,
    entryKind: 'dish',
    sourceMonsterIds: ['monster_treasure_mimic'],
    anatomicalPartId: 'carapace_roe_and_claw_meat',
    prepRequirements: [
      {
        stepId: 'scrape_mimic_glue_gland',
        method: 'detoxify',
        labelZh: '刮净黏液腺配黄酒姜汁祛腥',
        checkSkill: '巧手',
        checkDc: 13,
        mandatoryForEdibility: true,
        failurePenaltyType: 'sticky_throat_glue',
        failureDescZh: '残余黏液粘牙糊嗓，鲜味大打折扣',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 16,
      requiredIngredients: [
        { ingredientId: 'raw_mimic_claw_and_roe', qty: 1 },
        { ingredientId: 'farm_fresh_eggs', qty: 2 },
      ],
      optionalSeasonings: ['ginger_wine', 'chopped_chives'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 690,
      satietyRestore: 52,
      hpRestore: 22,
      manaRestore: 18,
      durationMinutes: 45,
      statModifiers: { WIS: 1, CHA: 1 },
      resistancesGranted: [],
      statusCures: [],
      wellFedBuffId: 'buff_meal_c2_mimic_crab_roe_custard',
      wellFedBuffNameZh: '宝箱蟹膏鲜醇滋养',
    },
    companionTastingHooks: {
      comp_dwarf_chef: {
        rating: 'love',
        lineZh: '拟态怪本质就是寄居在箱壳里的巨型甲壳蟹，这口蟹黄蒸蛋鲜得掉眉毛！',
        dubiousLineZh: '黏液腺没刮净，蛋羹黏糊糊得像胶水一样。',
        moraleDelta: 9,
        affinityDelta: 6,
      },
    },
    defaultTastingLineZh: '原壳锁住了浓郁甲壳鲜香，金红膏黄与嫩滑水蒸蛋入口即化。',
  },

  // 8. dish - iron_skillet myconid steak
  {
    id: 'c2_dish_skillet_seared_myconid_steak',
    name: '铸铁平底锅黄油煎荧光巨蕈排',
    nameEn: 'Cast-Iron Skillet Butter-Basted Bioluminescent Myconid Steak',
    lore: '精选幽暗地域无毒巨蕈的厚实伞盖，在八角长柄铸铁平底锅内以草本黄油煎出焦褐菱格烙纹，边缘仍透出淡淡翠青荧光，口感厚实堪比牛排。',
    tags: ['culinary', 'dish', 'monster_food', 'iron_skillet', 'myconid', 'concord_emerald_bough'],
    boundsMin: { x: -0.2, z: -0.144 },
    boundsMax: { x: 0.2, y: 0.16, z: 0.144 },
    declaredPrimitives: 16,
    declaredVertices: 1680,
    entryKind: 'dish',
    sourceMonsterIds: ['monster_underdark_giant_fungus'],
    anatomicalPartId: 'fleshy_pileus_cap',
    prepRequirements: [
      {
        stepId: 'sun_brush_spore_gills',
        method: 'sun_dry',
        labelZh: '轻拍菌褶抖净孢粉微晒收干',
        checkSkill: '自然',
        checkDc: 11,
        mandatoryForEdibility: true,
        failurePenaltyType: 'spore_color_halos',
        failureDescZh: '残存迷幻孢子令视线泛起微弱彩晕',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'iron_skillet',
      heatLevel: 'medium_braise',
      cookDurationSec: 14,
      requiredIngredients: [
        { ingredientId: 'raw_giant_fungus_cap', qty: 1 },
        { ingredientId: 'salted_herb_butter', qty: 1 },
      ],
      optionalSeasonings: ['cherry_tomatoes', 'black_pepper'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 640,
      satietyRestore: 50,
      hpRestore: 20,
      manaRestore: 20,
      durationMinutes: 40,
      statModifiers: { CON: 1 },
      resistancesGranted: ['poison'],
      statusCures: [],
      wellFedBuffId: 'buff_meal_c2_seared_myconid_steak',
      wellFedBuffNameZh: '黄油蕈排醇厚回甘',
    },
    companionTastingHooks: {
      comp_elf_mage: {
        rating: 'love',
        lineZh: '焦香黄油引出了地下灵蕈独有的松木清香，素食亦能如此丰盛。',
        dubiousLineZh: '菌褶里的幻觉孢子没拍干净，天上的星星怎么在转圈。',
        moraleDelta: 8,
        affinityDelta: 5,
      },
    },
    defaultTastingLineZh: '铸铁锅余温令黄油在厚实蕈排上滋滋作响，咬开尽是鲜甜菌汁。',
  },

  // 9. dish - frostserpent sashimi boat
  {
    id: 'c2_dish_slate_frostserpent_sashimi_boat',
    name: '青瓷冰船盘霜鳞水蛇厚切鱼腩',
    nameEn: 'Celadon Ice-Boat Platter of Thick-Cut Frost-Serpent Belly Sashimi',
    lore: '以昂首翘尾的青瓷冰船盘铺满寒冰，整齐码放霜鳞水蛇雪花油脂交错的厚切腹腩刺身，佐以鲜磨山葵泥与陈酿酱油小碟，丰腴清冽。',
    tags: ['culinary', 'dish', 'monster_food', 'sashimi', 'octagonal_platter', 'kingdom_greyharbor_south'],
    boundsMin: { x: -0.2, z: -0.112 },
    boundsMax: { x: 0.2, y: 0.176, z: 0.112 },
    declaredPrimitives: 18,
    declaredVertices: 1820,
    entryKind: 'dish',
    sourceMonsterIds: ['monster_frostscale_sea_serpent'],
    anatomicalPartId: 'marbled_ventral_belly',
    prepRequirements: [
      {
        stepId: 'chill_bleed_frostserpent',
        method: 'bloodlet',
        labelZh: '活缔放血剥鳞烈酒拭净寒毒',
        checkSkill: '求生',
        checkDc: 14,
        mandatoryForEdibility: true,
        failurePenaltyType: 'chilled_stomach_cramp',
        failureDescZh: '表皮寒毒未净，下肚后腹中发冷痉挛',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'iron_skillet',
      heatLevel: 'flash_boil',
      cookDurationSec: 5,
      requiredIngredients: [{ ingredientId: 'raw_frostserpent_ventral_loin', qty: 1 }],
      optionalSeasonings: ['fresh_wasabi', 'aged_soy_sauce'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 580,
      satietyRestore: 46,
      hpRestore: 18,
      manaRestore: 22,
      durationMinutes: 45,
      statModifiers: { DEX: 2 },
      resistancesGranted: ['cold'],
      statusCures: [],
      wellFedBuffId: 'buff_meal_c2_frostserpent_sashimi',
      wellFedBuffNameZh: '霜鳞鱼腩凛冽敏捷',
    },
    companionTastingHooks: {
      comp_halfling_scout: {
        rating: 'love',
        lineZh: '油脂像雪花一样在舌尖化开，蘸一点山葵酱油简直绝了！',
        dubiousLineZh: '阿嚏！寒毒没去干净，冻得牙齿直打颤！',
        moraleDelta: 8,
        affinityDelta: 5,
      },
    },
    defaultTastingLineZh: '青瓷船盘寒气缭绕，厚切水蛇鱼腩柔嫩肥美，入口甘甜无腥。',
  },

  // 10. dish - sizzling ironplate salamander loin
  {
    id: 'c2_dish_ironplate_spicy_salamander_loin',
    name: '滋滋铁板椒麻炙火蜥蜴里脊',
    nameEn: 'Sizzling Iron-Plate Peppercorn-Seared Fire Salamander Loin',
    lore: '胡桃木隔热托盘上承托滚烫黑铁板，洋葱圈上铺满外焦里嫩的火蜥蜴红心里脊切片，淋上滚沸红油干椒与青花椒碎，端上桌时仍热气腾腾。',
    tags: ['culinary', 'dish', 'monster_food', 'sizzling_plate', 'salamander', 'commonwealth_copperanvil'],
    boundsMin: { x: -0.208, z: -0.128 },
    boundsMax: { x: 0.208, y: 0.176, z: 0.128 },
    declaredPrimitives: 22,
    declaredVertices: 1580,
    entryKind: 'dish',
    sourceMonsterIds: ['monster_cinder_salamander'],
    anatomicalPartId: 'dorsal_tenderloin',
    prepRequirements: [
      {
        stepId: 'excise_sulfur_fire_sac',
        method: 'detoxify',
        labelZh: '剥离背脊火囊花椒料酒去腥',
        checkSkill: '医药',
        checkDc: 14,
        mandatoryForEdibility: true,
        failurePenaltyType: 'sulfur_heartburn',
        failureDescZh: '残留硫磺油令喉咙呛辣灼痛',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'iron_skillet',
      heatLevel: 'roaring_sear',
      cookDurationSec: 12,
      requiredIngredients: [
        { ingredientId: 'raw_salamander_tenderloin', qty: 1 },
        { ingredientId: 'crimson_chili_peppercorns', qty: 2 },
      ],
      optionalSeasonings: ['sweet_onion', 'chili_oil'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 850,
      satietyRestore: 60,
      hpRestore: 26,
      manaRestore: 12,
      durationMinutes: 50,
      statModifiers: { STR: 1, CON: 1 },
      resistancesGranted: ['fire'],
      statusCures: ['chilled'],
      wellFedBuffId: 'buff_meal_c2_spicy_salamander_loin',
      wellFedBuffNameZh: '椒麻火蜥热血御炎',
    },
    companionTastingHooks: {
      comp_knight_vanguard: {
        rating: 'love',
        lineZh: '够麻够辣够烫口，一口下去连北境暴风雪都不怕了！',
        dubiousLineZh: '咳咳，这股臭鸡蛋似的硫磺味是怎么回事！',
        moraleDelta: 8,
        affinityDelta: 5,
      },
    },
    defaultTastingLineZh: '滚烫铁板激发出洋葱与青红椒麻异香，火蜥里脊嫩滑弹牙。',
  },

  // 11. combo_feast - stone_oven Morningstar truffle pheasant
  {
    id: 'c2_dish_feast_morningstar_truffle_pheasant',
    name: '晨星银盘松露蜜烤山雉王都御宴',
    nameEn: 'Morningstar Silver-Platter Truffle Honey-Roast Pheasant Royal Feast',
    lore: '晨星王都礼宾司招牌大菜，整只肥嫩金羽山雉腹填黑橡松露与糖烤板栗，经石窑匀火烘烤至表皮琥珀酥亮，盛于鎏金边八角纯银大托盘。',
    tags: ['culinary', 'combo_feast', 'royal_banquet', 'stone_oven', 'octagonal_platter', 'kingdom_morningstar'],
    boundsMin: { x: -0.168, z: -0.128 },
    boundsMax: { x: 0.168, y: 0.176, z: 0.128 },
    declaredPrimitives: 21,
    declaredVertices: 1900,
    entryKind: 'combo_feast',
    sourceMonsterIds: ['fauna_crownlands_golden_pheasant'],
    anatomicalPartId: 'whole_dressed_pheasant',
    prepRequirements: [
      {
        stepId: 'scald_glaze_stuff_truffle',
        method: 'parboil',
        labelZh: '剔砂挂蜜脆皮腹填松露栗泥',
        checkSkill: '巧手',
        checkDc: 13,
        mandatoryForEdibility: true,
        failurePenaltyType: 'dry_breast_lead_grit',
        failureDescZh: '胸肉干柴且偶有未剔净的细砂硌牙',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'stone_oven',
      heatLevel: 'medium_braise',
      cookDurationSec: 28,
      requiredIngredients: [
        { ingredientId: 'dressed_crownlands_pheasant', qty: 1 },
        { ingredientId: 'black_oak_truffle', qty: 2 },
        { ingredientId: 'golden_chestnuts', qty: 3 },
      ],
      optionalSeasonings: ['abbey_wildflower_honey', 'thyme_bouquet'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 1380,
      satietyRestore: 92,
      hpRestore: 40,
      manaRestore: 26,
      durationMinutes: 90,
      statModifiers: { CHA: 2, CON: 1 },
      resistancesGranted: ['radiant'],
      statusCures: ['exhaustion_mild'],
      wellFedBuffId: 'buff_meal_c2_morningstar_pheasant_feast',
      wellFedBuffNameZh: '王都御宴松露荣光',
    },
    companionTastingHooks: {
      comp_knight_vanguard: {
        rating: 'love',
        lineZh: '只有册封骑士大典才见得到的银盘松露烤山雉，脆皮混着松露香太奢华了！',
        dubiousLineZh: '哎呀，外皮烤焦了里面还没入味，暴殄天物啊。',
        moraleDelta: 11,
        affinityDelta: 7,
      },
      comp_elf_mage: {
        rating: 'love',
        lineZh: '黑松露与森林花蜜的香气层次分明，不愧是晨星王都名肴。',
        dubiousLineZh: '火候失衡掩盖了松露原本的幽香。',
        moraleDelta: 9,
        affinityDelta: 5,
      },
    },
    defaultTastingLineZh: '鎏金银盘上的蜜烤山雉皮脆肉嫩，黑松露浓香在口中久久不散。',
  },

  // 12. combo_feast - Steppe roast lamb & kumis tray
  {
    id: 'c2_dish_feast_steppe_roast_lamb_kumis_tray',
    name: '金帐铜盘手把烤羊排与皮囊马奶酒',
    nameEn: 'Golden-Tent Brass Tray of Hand-Pulled Roast Lamb Ribs and Kumis Flask',
    lore: '草原金帐汗庭待客最高礼遇，錾花双耳八角黄铜大盘内高耸着岩盐野孜然炙烤的带骨肥嫩羊肋排，旁配鎏金嘴牛皮囊陈酿马奶酒与银碗。',
    tags: ['culinary', 'combo_feast', 'steppe_banquet', 'octagonal_platter', 'kumis', 'neutral_steppe_nomad_khanate'],
    boundsMin: { x: -0.208, z: -0.12 },
    boundsMax: { x: 0.208, y: 0.24, z: 0.12 },
    declaredPrimitives: 21,
    declaredVertices: 2160,
    entryKind: 'combo_feast',
    sourceMonsterIds: ['fauna_steppe_fat_tail_ram'],
    anatomicalPartId: 'rack_of_ribs',
    prepRequirements: [
      {
        stepId: 'bleed_score_lamb_ribs',
        method: 'bloodlet',
        labelZh: '顺肋断筋放血野韭岩盐腌透',
        checkSkill: '求生',
        checkDc: 12,
        mandatoryForEdibility: true,
        failurePenaltyType: 'heavy_tallow_gaminess',
        failureDescZh: '羊油腥膻厚腻，难以下咽',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'skewered_campfire',
      heatLevel: 'roaring_sear',
      cookDurationSec: 26,
      requiredIngredients: [
        { ingredientId: 'steppe_lamb_rib_rack', qty: 1 },
        { ingredientId: 'fermented_kumis_skin', qty: 1 },
      ],
      optionalSeasonings: ['steppe_rock_salt', 'wild_cumin', 'leek_blossom_sauce'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 1460,
      satietyRestore: 96,
      hpRestore: 44,
      manaRestore: 18,
      durationMinutes: 90,
      statModifiers: { STR: 2, CON: 1 },
      resistancesGranted: ['cold'],
      statusCures: ['chilled'],
      wellFedBuffId: 'buff_meal_c2_steppe_lamb_kumis_feast',
      wellFedBuffNameZh: '金帐手把肉豪迈雄风',
    },
    companionTastingHooks: {
      comp_dwarf_chef: {
        rating: 'love',
        lineZh: '大口撕羊排，大碗灌烈性马奶酒，草原汉子的宴席就是痛快！',
        dubiousLineZh: '血水没放干净，膻味重得连酒都压不住。',
        moraleDelta: 10,
        affinityDelta: 6,
      },
    },
    defaultTastingLineZh: '烤至焦香脱骨的手把羊排蘸上野韭花酱，再饮一口微酸凛冽的马奶酒，豪气顿生。',
  },

  // 13. combo_feast - Greyharbor seafood paella pan
  {
    id: 'c2_dish_feast_greyharbor_seafood_paella_pan',
    name: '南洋双耳大铁盘藏红花海鲜饭',
    nameEn: 'Greyharbor Twin-Handled Paella Pan of Saffron Kraken-Prawn Rice',
    lore: '南洋自由港船长庆功宴必点的红耳八角浅底大铁盘，金黄藏红花鱼高汤米饭底部结出焦脆锅巴，铺满炙烤斑节大虾、海妖触腕切片与贻贝。',
    tags: ['culinary', 'combo_feast', 'seafood_feast', 'octagonal_platter', 'paella', 'kingdom_greyharbor_south'],
    boundsMin: { x: -0.224, z: -0.168 },
    boundsMax: { x: 0.224, y: 0.176, z: 0.168 },
    declaredPrimitives: 21,
    declaredVertices: 2140,
    entryKind: 'combo_feast',
    sourceMonsterIds: ['monster_reef_kraken_spawn'],
    anatomicalPartId: 'tentacle_and_shellfish',
    prepRequirements: [
      {
        stepId: 'pound_kraken_sucker_rings',
        method: 'deshell',
        labelZh: '抠净吸盘角齿木槌拍松去沙',
        checkSkill: '求生',
        checkDc: 12,
        mandatoryForEdibility: true,
        failurePenaltyType: 'sand_grit_chewy_tentacle',
        failureDescZh: '贝壳含沙且触腕角质圈刮伤口腔',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'living_armor_wok',
      heatLevel: 'medium_braise',
      cookDurationSec: 24,
      requiredIngredients: [
        { ingredientId: 'greyharbor_tiger_prawns', qty: 3 },
        { ingredientId: 'kraken_tentacle_medallions', qty: 2 },
        { ingredientId: 'sun_dried_pearl_rice', qty: 2 },
      ],
      optionalSeasonings: ['southern_saffron', 'lemon_wedge', 'sweet_peas'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 1340,
      satietyRestore: 90,
      hpRestore: 38,
      manaRestore: 28,
      durationMinutes: 90,
      statModifiers: { DEX: 2, CON: 1 },
      resistancesGranted: ['lightning'],
      statusCures: [],
      wellFedBuffId: 'buff_meal_c2_greyharbor_paella_feast',
      wellFedBuffNameZh: '南洋藏红花海风盛宴',
    },
    companionTastingHooks: {
      comp_halfling_scout: {
        rating: 'love',
        lineZh: '吸饱了虾膏海鲜汤的金黄锅巴饭挤上柠檬汁，连吃三大勺都不够！',
        dubiousLineZh: '哎哟，贻贝里的海沙没吐干净，硌得牙疼！',
        moraleDelta: 11,
        affinityDelta: 7,
      },
    },
    defaultTastingLineZh: '双耳铁盘内藏红花米粒颗颗金黄油润，大虾与海妖腕肉鲜甜弹牙。',
  },

  // 14. dish - Mistfen lotus duck casserole
  {
    id: 'c2_dish_casserole_mistfen_lotus_duck_soup',
    name: '雾沼紫砂煲百草莲藕老鸭药膳',
    nameEn: 'Mistfen Purple-Clay Casserole of Hundred-Herb Lotus-Root Duck Soup',
    lore: '以透气蓄热的八角双耳紫砂药煲隔火慢炖三时辰，老麻鸭油脂尽化入清亮琥珀药汤，粉糯九孔莲藕片与红枸杞交映，祛湿解毒、固本培元。',
    tags: ['culinary', 'dish', 'medicinal_soup', 'octagonal_stockpot', 'casserole', 'neutral_mistfen_apothecary_coven'],
    boundsMin: { x: -0.152, z: -0.136 },
    boundsMax: { x: 0.152, y: 0.208, z: 0.136 },
    declaredPrimitives: 18,
    declaredVertices: 2160,
    entryKind: 'dish',
    sourceMonsterIds: ['fauna_mistfen_teal_duck'],
    anatomicalPartId: 'whole_simmered_duck',
    prepRequirements: [
      {
        stepId: 'blanch_weed_alkaloid_detox',
        method: 'detoxify',
        labelZh: '焯净鸭腥血沫配百草解瘴气',
        checkSkill: '医药',
        checkDc: 12,
        mandatoryForEdibility: true,
        failurePenaltyType: 'bitter_herb_overdose',
        failureDescZh: '药材配比失当，汤汁苦涩反胃',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 25,
      requiredIngredients: [
        { ingredientId: 'mistfen_old_duck', qty: 1 },
        { ingredientId: 'nine_hole_lotus_root', qty: 2 },
      ],
      optionalSeasonings: ['mistfen_goji_berries', 'hundred_herb_sachet'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 740,
      satietyRestore: 58,
      hpRestore: 34,
      manaRestore: 22,
      durationMinutes: 60,
      statModifiers: { CON: 1, WIS: 1 },
      resistancesGranted: ['poison', 'necrotic'],
      statusCures: ['poisoned', 'diseased'],
      wellFedBuffId: 'buff_meal_c2_mistfen_lotus_duck_soup',
      wellFedBuffNameZh: '百草莲藕清瘴固元',
    },
    companionTastingHooks: {
      comp_elf_mage: {
        rating: 'love',
        lineZh: '莲藕清甜拉丝，草药火候温和不燥，把一路沾染的沼泽湿瘴都驱散了。',
        dubiousLineZh: '苦草放多了，喝起来像一碗熬糊的苦药渣。',
        moraleDelta: 8,
        affinityDelta: 5,
      },
    },
    defaultTastingLineZh: '紫砂煲掀盖清香扑鼻，老鸭酥烂脱骨，粉藕汤清味醇。',
  },

  // 15. dish (beverage) - Copperanvil peat malt ale tankard
  {
    id: 'c2_dish_tankard_copperanvil_peat_malt_ale',
    name: '铜箍橡木扎啤杯泥煤黑麦烈酒',
    nameEn: 'Copper-Hooped Oak Tankard of Peat-Smoked Dark Malt Ale',
    lore: '上下紧箍两道锻打红铜圈的八角焦香橡木大酒杯，注满铜砧山岳泥煤烘麦酿造的深褐重啤，杯顶涌起绵密如云的雪白酒沫，旁附咸味黑麦饼。',
    tags: ['culinary', 'dish', 'beverage', 'ale', 'octagonal_tankard', 'commonwealth_copperanvil'],
    boundsMin: { x: -0.136, z: -0.12 },
    boundsMax: { x: 0.136, y: 0.32, z: 0.12 },
    declaredPrimitives: 14,
    declaredVertices: 1880,
    entryKind: 'dish',
    sourceMonsterIds: ['flora_deepvein_peat_barley'],
    anatomicalPartId: 'roasted_malt_wort',
    prepRequirements: [
      {
        stepId: 'filter_peat_fusel_lees',
        method: 'sun_dry',
        labelZh: '泥煤恒温熏麦石英砂滤苦糟',
        checkSkill: '求生',
        checkDc: 11,
        mandatoryForEdibility: true,
        failurePenaltyType: 'fusel_headache_hangover',
        failureDescZh: '杂醇酒糟未滤净，饮后头疼欲裂',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'dwarven_stockpot',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 15,
      requiredIngredients: [
        { ingredientId: 'peat_smoked_dark_malt', qty: 2 },
        { ingredientId: 'mountain_hops', qty: 1 },
      ],
      optionalSeasonings: ['charred_oak_chips', 'salted_barley_biscuit'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 520,
      satietyRestore: 38,
      hpRestore: 16,
      manaRestore: 10,
      durationMinutes: 55,
      statModifiers: { CON: 2 },
      resistancesGranted: ['cold', 'psychic'],
      statusCures: ['frightened'],
      wellFedBuffId: 'buff_meal_c2_copperanvil_peat_ale',
      wellFedBuffNameZh: '铜砧泥煤烈酒豪胆',
    },
    companionTastingHooks: {
      comp_dwarf_chef: {
        rating: 'love',
        lineZh: '正宗铜砧深炉泥煤烟熏味，泡沫厚得能托住一枚金币，这才叫矮人佳酿！',
        dubiousLineZh: '呸呸，酒糟杂醇都没滤清，喝完准得头疼一整天！',
        moraleDelta: 10,
        affinityDelta: 7,
      },
    },
    defaultTastingLineZh: '绵密麦芽泡沫下是焦糖、泥煤与烘烤橡木交织的醇厚酒体。',
  },

  // 16. dish (beverage) - Emerald Bough elderflower mead flagon
  {
    id: 'c2_dish_flagon_emeraldbough_elderflower_mead',
    name: '翠环青玉执壶接骨木花晨露蜜酒',
    nameEn: 'Emerald-Bough Celadon-Jade Ewer and Cup of Elderflower Dew Mead',
    lore: '心材托盘上并立精雕银丝腰箍的八角青玉执壶与小巧品茗玉盏，壶中盛满古林晨露与接骨木白花陈酿蜜酒，酒色澄金透亮，花香幽远清心。',
    tags: ['culinary', 'dish', 'beverage', 'mead', 'octagonal_flagon', 'stepped_goblet', 'concord_emerald_bough'],
    boundsMin: { x: -0.16, z: -0.104 },
    boundsMax: { x: 0.16, y: 0.32, z: 0.104 },
    declaredPrimitives: 14,
    declaredVertices: 1780,
    entryKind: 'dish',
    sourceMonsterIds: ['flora_ancient_bough_elderflower'],
    anatomicalPartId: 'nectar_dew_ferment',
    prepRequirements: [
      {
        stepId: 'cold_strain_wild_bee_wax',
        method: 'detoxify',
        labelZh: '细绢冷滤毒蜂蜡渣与花粉刺',
        checkSkill: '自然',
        checkDc: 11,
        mandatoryForEdibility: true,
        failurePenaltyType: 'pollen_throat_itch',
        failureDescZh: '生花粉刺未滤净，饮后喉间微痒干咳',
      },
    ],
    cookwareAndHeatSpec: {
      cookwareType: 'stone_oven',
      heatLevel: 'gentle_simmer',
      cookDurationSec: 14,
      requiredIngredients: [
        { ingredientId: 'moonwell_morning_dew', qty: 1 },
        { ingredientId: 'elderflower_forest_honey', qty: 2 },
      ],
      optionalSeasonings: ['fresh_elderflower_sprig'],
    },
    nutritionAndBuffs: {
      caloriesKcal: 440,
      satietyRestore: 30,
      hpRestore: 16,
      manaRestore: 34,
      durationMinutes: 60,
      statModifiers: { INT: 1, CHA: 1 },
      resistancesGranted: ['charm'],
      statusCures: ['charmed'],
      wellFedBuffId: 'buff_meal_c2_emeraldbough_elderflower_mead',
      wellFedBuffNameZh: '翠环花露蜜酒灵思',
    },
    companionTastingHooks: {
      comp_elf_mage: {
        rating: 'love',
        lineZh: '青玉执壶锁住了黎明第一滴花露的清冽，饮罢神清气爽，魔力充盈。',
        dubiousLineZh: '野生蜂蜡渣没滤干净，可惜了这壶好花蜜。',
        moraleDelta: 10,
        affinityDelta: 7,
      },
    },
    defaultTastingLineZh: '青玉盏中澄金蜜酒清甜不腻，接骨木花的清香在唇齿间悠然绽放。',
  },
];

export const CULINARY_ENTRIES = Object.freeze(
  [...CULINARY_SPECS, ...C5_CULINARY_SPECS].map((spec) => masterEntry(createCulinaryEntry(spec)))
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c2_culinary_tableware_feasts',
  packVersion: '1.0.0',
  domain: 'culinary_tableware',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: Object.freeze(['MonsterCulinaryIngredientAndDishBase']),
  lazyLoadable: true,
  entries: CULINARY_ENTRIES,
  async load(scope = null) {
    const instances = Object.freeze(
      CULINARY_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    const loadedHandle = Object.freeze({
      packId: 'pack_c2_culinary_tableware_feasts',
      entries: CULINARY_ENTRIES,
      instances,
      dispose() {
        if (disposed) return;
        disposed = true;
      },
    });
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(() => loadedHandle.dispose());
    }
    return loadedHandle;
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c2_dish_feast_greyharbor_seafood_paella_pan: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([70, 26, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.21, y: 0.0, z: -0.171 }), max: Object.freeze({ x: 0.21, y: 0.12, z: 0.171 }) }) }),
  c2_dish_feast_morningstar_truffle_pheasant: Object.freeze({ mod: _p2Mod1, vs: 0.006, span: Object.freeze([74, 32, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.222, y: 0.0, z: -0.141 }), max: Object.freeze({ x: 0.222, y: 0.144, z: 0.141 }) }) }),
  c2_dish_feast_steppe_roast_lamb_kumis_tray: Object.freeze({ mod: _p2Mod2, vs: 0.006, span: Object.freeze([80, 36, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.234, y: 0.0, z: -0.156 }), max: Object.freeze({ x: 0.234, y: 0.192, z: 0.156 }) }) }),
  c2_dish_ing_deshelled_armor_abalone_tray: Object.freeze({ mod: _p2Mod3, vs: 0.006, span: Object.freeze([64, 22, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.186, y: 0.0, z: -0.144 }), max: Object.freeze({ x: 0.186, y: 0.09, z: 0.144 }) }) }),
  c2_dish_platter_roast_cockatrice_herbed_leg: Object.freeze({ mod: _p2Mod4, vs: 0.006, span: Object.freeze([70, 28, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.207, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.207, y: 0.126, z: 0.135 }) }) }),
  c5_cul_campfire_rack_grilled_trout_skewers: Object.freeze({ mod: _p2Mod5, vs: 0.008, span: Object.freeze([76, 60, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.284, y: 0.0, z: -0.164 }), max: Object.freeze({ x: 0.284, y: 0.456, z: 0.164 }) }) }),
  c5_cul_silver_platter_herb_roast_goose: Object.freeze({ mod: _p2Mod6, vs: 0.006, span: Object.freeze([80, 36, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.237, y: 0.0, z: -0.153 }), max: Object.freeze({ x: 0.237, y: 0.162, z: 0.153 }) }) }),
  c2_dish_casserole_mistfen_lotus_duck_soup: Object.freeze({ mod: _p4Mod0, vs: 0.006, span: Object.freeze([40, 29, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.12, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.12, y: 0.174, z: 0.117 }) }) }),
  c2_dish_copperpot_mandrake_cream_stew: Object.freeze({ mod: _p4Mod1, vs: 0.006, span: Object.freeze([55, 24, 29]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.087 }), max: Object.freeze({ x: 0.165, y: 0.144, z: 0.087 }) }) }),
  c2_dish_flagon_emeraldbough_elderflower_mead: Object.freeze({ mod: _p4Mod2, vs: 0.005, span: Object.freeze([47, 50, 29]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1175, y: 0.0, z: -0.0725 }), max: Object.freeze({ x: 0.1175, y: 0.25, z: 0.0725 }) }) }),
  c2_dish_goblet_chilled_slime_berry_parfait: Object.freeze({ mod: _p4Mod3, vs: 0.005, span: Object.freeze([33, 46, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0825, y: 0.0, z: -0.0825 }), max: Object.freeze({ x: 0.0825, y: 0.23, z: 0.0825 }) }) }),
  c2_dish_ing_muted_mandrake_tuber_basket: Object.freeze({ mod: _p4Mod4, vs: 0.006, span: Object.freeze([39, 26, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.117, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.117, y: 0.156, z: 0.105 }) }) }),
  c2_dish_ironplate_spicy_salamander_loin: Object.freeze({ mod: _p4Mod5, vs: 0.006, span: Object.freeze([57, 20, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.171, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.171, y: 0.12, z: 0.105 }) }) }),
  c2_dish_shellbowl_steamed_mimic_crab_roe: Object.freeze({ mod: _p4Mod6, vs: 0.006, span: Object.freeze([53, 23, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.159, y: 0.138, z: 0.111 }) }) }),
  c2_dish_skillet_seared_myconid_steak: Object.freeze({ mod: _p4Mod7, vs: 0.006, span: Object.freeze([57, 32, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.171, y: 0.0, z: -0.129 }), max: Object.freeze({ x: 0.171, y: 0.192, z: 0.129 }) }) }),
  c2_dish_slate_frostserpent_sashimi_boat: Object.freeze({ mod: _p4Mod8, vs: 0.006, span: Object.freeze([53, 13, 23]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.069 }), max: Object.freeze({ x: 0.159, y: 0.078, z: 0.069 }) }) }),
  c2_dish_tankard_copperanvil_peat_malt_ale: Object.freeze({ mod: _p4Mod9, vs: 0.006, span: Object.freeze([49, 30, 27]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.081 }), max: Object.freeze({ x: 0.147, y: 0.18, z: 0.081 }) }) }),
  c2_dish_wok_garlic_living_armor_stirfry: Object.freeze({ mod: _p4Mod10, vs: 0.006, span: Object.freeze([51, 27, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.153, y: 0.162, z: 0.135 }) }) }),
  c5_cul_bamboo_steamer_crab_roe_soup_buns: Object.freeze({ mod: _p4Mod11, vs: 0.006, span: Object.freeze([51, 39, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.153, y: 0.234, z: 0.111 }) }) }),
  c5_cul_castiron_skillet_sausage_butter_mash: Object.freeze({ mod: _p4Mod12, vs: 0.006, span: Object.freeze([55, 25, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.165, y: 0.15, z: 0.117 }) }) }),
  c5_cul_copper_pot_beef_root_hot_stew: Object.freeze({ mod: _p4Mod13, vs: 0.006, span: Object.freeze([37, 27, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.111, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.111, y: 0.162, z: 0.105 }) }) }),
  c5_cul_earthen_stove_spiced_mulled_wine: Object.freeze({ mod: _p4Mod14, vs: 0.006, span: Object.freeze([47, 41, 27]), bounds: Object.freeze({ min: Object.freeze({ x: -0.141, y: 0.0, z: -0.081 }), max: Object.freeze({ x: 0.141, y: 0.246, z: 0.081 }) }) }),
  c5_cul_oak_board_aged_cheese_cured_ham: Object.freeze({ mod: _p4Mod15, vs: 0.006, span: Object.freeze([57, 17, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.171, y: 0.0, z: -0.102 }), max: Object.freeze({ x: 0.171, y: 0.102, z: 0.102 }) }) }),
  c5_cul_ruby_claret_carafe_twin_goblets: Object.freeze({ mod: _p4Mod16, vs: 0.006, span: Object.freeze([52, 38, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.156, y: 0.228, z: 0.096 }) }) }),
  c5_cul_two_tier_porcelain_berry_scone_stand: Object.freeze({ mod: _p4Mod17, vs: 0.006, span: Object.freeze([39, 42, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.117, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.117, y: 0.252, z: 0.117 }) }) }),
  c5_cul_wicker_basket_orchard_fruit_grapes: Object.freeze({ mod: _p4Mod18, vs: 0.006, span: Object.freeze([51, 23, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.153, y: 0.138, z: 0.108 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

function masterEntry(entry) {
  if (entry.id === 'c2_dish_feast_greyharbor_seafood_paella_pan') return upgrade(entry, paella, 0.006, [67, 21, 53]);
  return upgradePart2CulinaryEntry(upgradePart1CulinaryEntry(entry));
}

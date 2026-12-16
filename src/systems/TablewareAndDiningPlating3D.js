/**
 * src/systems/TablewareAndDiningPlating3D.js
 * 《烬冠之门》(Chronicles of the Cinder Crown) - V19 R4-03
 *
 * 1. V19_EXPANDED_FOOD_AND_DRINK_399:
 *    - Merges 93 existing recipes read-only from FishingAndCookingSystem.js
 *    - Adds +210 handcrafted regional dishes (45 roasts/meats, 40 river/seafood,
 *      45 soups/hotpots/staples, 80 baked desserts/cold-cuts/snacks)
 *    - Adds +96 world wines, ales, spirits & specialty teas (18 ales/beers,
 *      22 wines/fruit ciders, 32 meads/distilled spirits/exotics, 24 teas/fresh drinks)
 *    - Strictly non-inflated economy (everyday 1~18 GP, grand banquet/vintage 22~88 GP)
 *      and concise <= 28-character descriptions.
 *
 * 2. TABLEWARE_VESSELS_24_CATALOG & buildPlatedFoodAndVesselMesh3D:
 *    - 24 distinct 0.016m~0.022m stepped 3D micro-voxel vessels (14 food vessels + 10 drinkware/tea sets)
 *      with plated 3D food/liquid/foam contents and consumption-stage depletion (full -> partial -> empty).
 *    - Strictly 0 smooth primitives (100% MicroVoxelVolume -> greedy-meshed BufferGeometry).
 *
 * 3. TabletopDiningPlatingDirector3D:
 *    - Real 3D tabletop ordering, seat-accurate serving (dish vessel + rising micro-voxel steam +
 *      drink vessel + placemat & chopsticks/cutlery), progressive eating/drinking voxel depletion,
 *      empty plate/cup transition, and waiter table-clearing (clearFinishedTableware3D).
 */

import * as THREE from 'three';
import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial
} from '../engine/VoxelMesherAndShaders.js';
import { CULINARY_RECIPES } from '../systems/FishingAndCookingSystem.js';
import { createThermalVisual } from '../core/asset_runtime/ThermalVisual.js';
import { activeMealTemperature, sampleMealTemperature, startMealTemperature } from '../domain/dining/ThermalStatus.js';

export const TABLEWARE_MIN_VOXEL_SIZE_M = 0.016;
export const TABLEWARE_MAX_VOXEL_SIZE_M = 0.022;

/* ============================================================================
 * 1. 24-ARCHETYPE 3D MICRO-VOXEL TABLEWARE & DRINKWARE CATALOG
 * ========================================================================== */

export const TABLEWARE_VESSELS_24_LIST = Object.freeze([
  // ---- 14 Food Tableware Vessels ----
  Object.freeze({
    id: 'vessel_blue_white_soup_bowl',
    index: 1,
    category: 'food_vessel',
    nameZh: '青花瓷大汤碗',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([22, 16, 22]),
    cutleryDefault: 'chopsticks',
    descZh: '白釉钴蓝缠枝纹深腹大汤碗，配青白瓷调羹。'
  }),
  Object.freeze({
    id: 'vessel_walnut_charcuterie_board',
    index: 2,
    category: 'food_vessel',
    nameZh: '胡桃木长方冷切托盘',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([26, 12, 18]),
    cutleryDefault: 'knife_fork',
    descZh: '厚实深色胡桃木冷切长托盘，带握柄孔与黄铜包角。'
  }),
  Object.freeze({
    id: 'vessel_cast_iron_sizzle_skillet',
    index: 3,
    category: 'food_vessel',
    nameZh: '黑铸铁牛排木垫盘',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([26, 12, 20]),
    cutleryDefault: 'knife_fork',
    descZh: '隔热橡木底座托载滚烫黑铸铁煎盘，锁住肉汁焦香。'
  }),
  Object.freeze({
    id: 'vessel_copper_charcoal_hotpot',
    index: 4,
    category: 'food_vessel',
    nameZh: '紫铜炭火小火锅',
    voxelSizeM: 0.020,
    gridSize: Object.freeze([22, 20, 22]),
    cutleryDefault: 'chopsticks',
    descZh: '红亮紫铜高烟囱炭火暖锅，炉膛微透红炭火光。'
  }),
  Object.freeze({
    id: 'vessel_bamboo_double_steamer',
    index: 5,
    category: 'food_vessel',
    nameZh: '双层青竹小笼蒸屉',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([22, 18, 22]),
    cutleryDefault: 'chopsticks',
    descZh: '篾条细编双层青竹圆蒸笼，透出清雅竹香与蒸汽。'
  }),
  Object.freeze({
    id: 'vessel_earthenware_casserole',
    index: 6,
    category: 'food_vessel',
    nameZh: '粗陶双耳砂锅',
    voxelSizeM: 0.019,
    gridSize: Object.freeze([22, 15, 22]),
    cutleryDefault: 'chopsticks',
    descZh: '赭褐粗陶挂釉双耳深砂锅，蓄热绵长久置不凉。'
  }),
  Object.freeze({
    id: 'vessel_gilded_porcelain_dinner_plate',
    index: 7,
    category: 'food_vessel',
    nameZh: '白瓷描金西餐圆盘',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([24, 11, 24]),
    cutleryDefault: 'knife_fork',
    descZh: '温润象牙骨瓷宽边平盘，盘沿嵌一圈赤金细线。'
  }),
  Object.freeze({
    id: 'vessel_hinoki_sashimi_boat',
    index: 8,
    category: 'food_vessel',
    nameZh: '桧木刺身船型盘',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([28, 14, 16]),
    cutleryDefault: 'chopsticks',
    descZh: '浅色桧木精雕翘首渔舟盘，舱内铺满晶莹碎冰。'
  }),
  Object.freeze({
    id: 'vessel_three_tier_silver_dessert_stand',
    index: 9,
    category: 'food_vessel',
    nameZh: '三层银架下午茶甜点盘',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([22, 24, 22]),
    cutleryDefault: 'knife_fork',
    descZh: '纯银提环中轴串联上中下三层白瓷甜点托盘。'
  }),
  Object.freeze({
    id: 'vessel_lotus_leaf_bamboo_basket',
    index: 10,
    category: 'food_vessel',
    nameZh: '荷叶包竹编小篮',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([22, 13, 20]),
    cutleryDefault: 'chopsticks',
    descZh: '浅口十字竹编方圆小篮，内衬翠绿鲜荷叶托底。'
  }),
  Object.freeze({
    id: 'vessel_granite_bibimbap_stone_bowl',
    index: 11,
    category: 'food_vessel',
    nameZh: '石锅拌饭钵',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([20, 14, 20]),
    cutleryDefault: 'chopsticks',
    descZh: '厚壁青灰花岗岩雕凿热石钵，锅巴焦脆滋滋作响。'
  }),
  Object.freeze({
    id: 'vessel_bronze_footed_compote',
    index: 12,
    category: 'food_vessel',
    nameZh: '青铜高足果盘',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([22, 16, 22]),
    cutleryDefault: 'knife_fork',
    descZh: '古雅绿锈青铜喇叭高足托盘，盛放鲜果冷点。'
  }),
  Object.freeze({
    id: 'vessel_wicker_bread_basket',
    index: 13,
    category: 'food_vessel',
    nameZh: '柳条面包篮',
    voxelSizeM: 0.019,
    gridSize: Object.freeze([24, 13, 18]),
    cutleryDefault: 'knife_fork',
    descZh: '暖黄杞柳编织椭圆面包篮，垫红白格纹亚麻餐布。'
  }),
  Object.freeze({
    id: 'vessel_oak_salad_bowl_with_spoon',
    index: 14,
    category: 'food_vessel',
    nameZh: '带木勺橡木沙拉钵',
    voxelSizeM: 0.018,
    gridSize: Object.freeze([22, 14, 22]),
    cutleryDefault: 'knife_fork',
    descZh: '整木旋削蜜色橡木圆钵，斜倚一把长柄拌菜木勺。'
  }),

  // ---- 10 Drinkware & Tea Vessels ----
  Object.freeze({
    id: 'vessel_iron_hooped_oak_tankard',
    index: 15,
    category: 'drink_vessel',
    nameZh: '铁箍橡木扎啤大酒杯',
    voxelSizeM: 0.017,
    gridSize: Object.freeze([18, 20, 16]),
    hasOverflowFoam: true,
    descZh: '双道黑铁箍扎紧的厚橡木大酒杯，雪白麦酒沫溢过杯沿。'
  }),
  Object.freeze({
    id: 'vessel_chased_silver_wine_goblet',
    index: 16,
    category: 'drink_vessel',
    nameZh: '錾花纯银高脚葡萄酒杯',
    voxelSizeM: 0.016,
    gridSize: Object.freeze([14, 20, 14]),
    hasOverflowFoam: false,
    descZh: '杯壁錾刻藤蔓纹的纯银高脚圣爵，映衬深红酒液。'
  }),
  Object.freeze({
    id: 'vessel_crystal_champagne_flute',
    index: 17,
    category: 'drink_vessel',
    nameZh: '通透水晶高脚香槟杯',
    voxelSizeM: 0.016,
    gridSize: Object.freeze([12, 22, 12]),
    hasOverflowFoam: false,
    descZh: '修长折光白水晶高脚笛杯，金色细密气泡升腾。'
  }),
  Object.freeze({
    id: 'vessel_red_clay_sealed_wine_jar_and_bowl',
    index: 18,
    category: 'drink_vessel',
    nameZh: '红泥拍封大酒坛配粗陶酒碗',
    voxelSizeM: 0.021,
    gridSize: Object.freeze([24, 18, 18]),
    hasOverflowFoam: false,
    descZh: '朱红布封圆腹陶酒坛，旁置一只满酒的粗陶海碗。'
  }),
  Object.freeze({
    id: 'vessel_swan_neck_glass_decanter',
    index: 19,
    category: 'drink_vessel',
    nameZh: '曲颈玻璃醒酒壶',
    voxelSizeM: 0.017,
    gridSize: Object.freeze([20, 20, 16]),
    hasOverflowFoam: false,
    descZh: '宽腹曲颈通透玻璃醒酒器，配一只矮脚品鉴杯。'
  }),
  Object.freeze({
    id: 'vessel_dwarven_twin_ear_pewter_cup',
    index: 20,
    category: 'drink_vessel',
    nameZh: '矮人双耳锡制烈酒杯',
    voxelSizeM: 0.017,
    gridSize: Object.freeze([18, 16, 14]),
    hasOverflowFoam: false,
    descZh: '厚重锤纹八角锡合金烈酒杯，两侧焊铸对称方耳。'
  }),
  Object.freeze({
    id: 'vessel_steppe_oxhorn_kumis_horn',
    index: 21,
    category: 'drink_vessel',
    nameZh: '塞北牛角马奶酒杯',
    voxelSizeM: 0.017,
    gridSize: Object.freeze([20, 18, 14]),
    hasOverflowFoam: false,
    descZh: '弯弧白黑渐变牦牛角酒杯，铜箍镶口架于木托之上。'
  }),
  Object.freeze({
    id: 'vessel_celadon_sake_flask_and_cups',
    index: 22,
    category: 'drink_vessel',
    nameZh: '青瓷清酒壶与小酒盅',
    voxelSizeM: 0.016,
    gridSize: Object.freeze([20, 18, 16]),
    hasOverflowFoam: false,
    descZh: '梅子青釉细颈清酒德利壶，黑木托盘并排两只小酒盅。'
  }),
  Object.freeze({
    id: 'vessel_zisha_teapot_and_twin_cups',
    index: 23,
    category: 'drink_vessel',
    nameZh: '紫砂茶壶配双茶盏',
    voxelSizeM: 0.017,
    gridSize: Object.freeze([22, 16, 18]),
    hasOverflowFoam: false,
    descZh: '栗紫朱泥圆腹茶壶配双只白里紫砂茶盏与竹滤茶盘。'
  }),
  Object.freeze({
    id: 'vessel_sailor_brass_hip_flask',
    index: 24,
    category: 'drink_vessel',
    nameZh: '水手随身黄铜扁酒壶',
    voxelSizeM: 0.016,
    gridSize: Object.freeze([16, 18, 12]),
    hasOverflowFoam: false,
    descZh: '裹棕皮护套的微弧黄铜扁酒壶，旋盖旁置小锡酒盅。'
  })
]);

export const TABLEWARE_VESSELS_24_CATALOG = Object.freeze(
  Object.fromEntries(TABLEWARE_VESSELS_24_LIST.map((v) => [v.id, v]))
);

/* ============================================================================
 * 2. COMPACT ENTRY FACTORY & +210 NEW DISHES + 96 NEW WINES/DRINKS = 399 TOTAL
 * ========================================================================== */

function clampStr28(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  const arr = Array.from(clean);
  return arr.length <= 28 ? clean : arr.slice(0, 27).join('') + '。';
}

function makeDishDef([
  id,
  name,
  subCategory,
  originRegionZh,
  vesselId,
  priceGp,
  tier,
  isHot,
  platingStyle,
  primaryHex,
  secondaryHex,
  garnishHex,
  ingredients,
  buffKey,
  buffVal,
  descZh
]) {
  const clampedDesc = clampStr28(descZh);
  const safePrice = Math.max(1, Math.min(88, Math.round(Number(priceGp) || 8)));
  const safeTier = Math.max(1, Math.min(4, Math.round(Number(tier) || 1)));
  const satiety = safeTier === 1 ? 24 : safeTier === 2 ? 38 : safeTier === 3 ? 56 : 74;
  const buffEffects = {};
  let buffSummaryZh = '饱腹充盈，旅途体力恢复小幅提升';

  if (buffKey === 'tempHp') {
    buffEffects.tempHp = buffVal;
    buffSummaryZh = `临时生命 +${buffVal}（持续至下次短休）`;
  } else if (buffKey === 'heal') {
    buffEffects.instantHealHp = buffVal;
    buffSummaryZh = `立即恢复 ${buffVal} 点生命值`;
  } else if (buffKey === 'melee') {
    buffEffects.meleeDamageBonus = buffVal;
    buffSummaryZh = `近战武器伤害 +${buffVal}（持续 3 场遭遇）`;
  } else if (buffKey === 'ranged') {
    buffEffects.rangedAttackBonus = buffVal;
    buffSummaryZh = `远程命中检定 +${buffVal}（持续 3 场遭遇）`;
  } else if (buffKey === 'stamina') {
    buffEffects.staminaRegenPct = buffVal;
    buffSummaryZh = `耐力与行军恢复效率 +${buffVal}%`;
  } else if (buffKey === 'saveCon') {
    buffEffects.saveBonuses = Object.freeze({ con: buffVal });
    buffSummaryZh = `体质豁免检定 +${buffVal}`;
  } else if (buffKey === 'saveWis') {
    buffEffects.saveBonuses = Object.freeze({ wis: buffVal });
    buffSummaryZh = `感知豁免检定 +${buffVal}`;
  } else if (buffKey === 'morale') {
    buffEffects.moraleBonus = buffVal;
    buffSummaryZh = `队伍士气与魅力交涉检定 +${buffVal}`;
  }

  return Object.freeze({
    id,
    name,
    nameZh: name,
    itemKind: 'dish',
    isBeverage: false,
    category: subCategory,
    subCategory,
    originRegionZh,
    vesselId,
    priceGp: safePrice,
    tier: safeTier,
    isHot: Boolean(isHot),
    platingStyle,
    foodPalette: Object.freeze({
      primaryHex,
      secondaryHex,
      garnishHex
    }),
    ingredients: Object.freeze([...ingredients]),
    satiety,
    hydration: subCategory === 'soups_hotpots_and_staples' ? 22 : 8,
    buffSummaryZh,
    buffEffects: Object.freeze(buffEffects),
    shortDescZh: clampedDesc,
    flavorDesc: clampedDesc
  });
}

function makeDrinkDef([
  id,
  name,
  subCategory,
  originRegionZh,
  vesselId,
  priceGp,
  tier,
  abvPct,
  isHot,
  liquidHex,
  foamHex,
  garnishHex,
  ingredients,
  buffKey,
  buffVal,
  descZh
]) {
  const clampedDesc = clampStr28(descZh);
  const safePrice = Math.max(1, Math.min(88, Math.round(Number(priceGp) || 5)));
  const safeTier = Math.max(1, Math.min(4, Math.round(Number(tier) || 1)));
  const buffEffects = {};
  let buffSummaryZh = '解渴提神，舒缓旅途疲惫';

  if (buffKey === 'courage') {
    buffEffects.fearSaveBonus = buffVal;
    buffSummaryZh = `恐慌豁免 +${buffVal}，微醺豪气倍增`;
  } else if (buffKey === 'coldRes') {
    buffEffects.coldResistanceBonus = buffVal;
    buffSummaryZh = `御寒抗冻检定 +${buffVal}，驱散风雪寒意`;
  } else if (buffKey === 'social') {
    buffEffects.persuasionBonus = buffVal;
    buffSummaryZh = `游说与酒桌打探传闻检定 +${buffVal}`;
  } else if (buffKey === 'focus') {
    buffEffects.concentrationBonus = buffVal;
    buffSummaryZh = `法术专注与洞察检定 +${buffVal}`;
  } else if (buffKey === 'stamina') {
    buffEffects.staminaRegenPct = buffVal;
    buffSummaryZh = `体力恢复效率 +${buffVal}%`;
  } else if (buffKey === 'tempHp') {
    buffEffects.tempHp = buffVal;
    buffSummaryZh = `临时生命 +${buffVal}`;
  }

  return Object.freeze({
    id,
    name,
    nameZh: name,
    itemKind: 'drink',
    isBeverage: true,
    category: subCategory,
    subCategory,
    originRegionZh,
    vesselId,
    priceGp: safePrice,
    tier: safeTier,
    abvPct: Number(abvPct) || 0,
    isAlcoholic: Number(abvPct) > 0.5,
    isHot: Boolean(isHot),
    platingStyle: 'beverage_pour',
    foodPalette: Object.freeze({
      primaryHex: liquidHex,
      secondaryHex: foamHex,
      garnishHex
    }),
    ingredients: Object.freeze([...ingredients]),
    satiety: safeTier <= 2 ? 6 : 10,
    hydration: 38,
    buffSummaryZh,
    buffEffects: Object.freeze(buffEffects),
    shortDescZh: clampedDesc,
    flavorDesc: clampedDesc
  });
}

// ---- A. 炙烤硬菜与肉食 (45 Dishes) ----
const RAW_ROAST_AND_MEATS_45 = [
  ['v19_meat_01_honey_roast_suckling_pig', '脆皮蜜汁烤乳猪', 'roast_and_meats', '晨辉王都', 'vessel_walnut_charcuterie_board', 46, 3, true, 'roast_slab', 0xc85218, 0xf3b25c, 0x3b873e, ['ing_wild_boar_ribs', 'ing_wildflower_honey', 'ing_greyhaven_sea_salt'], 'tempHp', 14, '琥珀脆皮刷满百花蜜汁，咬开油脂甘香四溢。'],
  ['v19_meat_02_red_wine_braised_brisket', '红酒慢炖牛腩', 'roast_and_meats', '日耀庄园', 'vessel_earthenware_casserole', 16, 2, true, 'stew_bowl', 0x6e261a, 0x9c3d28, 0x4b8b3b, ['ing_frost_bison_brisket', 'ing_sweet_onion_garlic', 'ing_crimson_wine'], 'tempHp', 10, '干红与香料文火慢煨，牛腩酥烂浓汁裹满舌尖。'],
  ['v19_meat_03_rosemary_rack_of_lamb', '迷迭香烤羊排', 'roast_and_meats', '银望高地', 'vessel_cast_iron_sizzle_skillet', 18, 2, true, 'steak_skillet', 0x8a3a22, 0xd88b5a, 0x2f6f3e, ['ing_steppe_mutton_chop', 'ing_lemongrass_rosemary', 'ing_fresh_cream_butter'], 'melee', 2, '翠绿迷迭香伴黄油炙烤，外焦里嫩毫无膻气。'],
  ['v19_meat_04_black_pepper_tbone_steak', '黑椒炙烤T骨牛排', 'roast_and_meats', '铜砧山城', 'vessel_cast_iron_sizzle_skillet', 28, 3, true, 'steak_skillet', 0x5c2518, 0xb84a39, 0xe6c35c, ['ing_frost_bison_brisket', 'ing_crushed_black_pepper', 'ing_fresh_cream_butter'], 'melee', 2, '厚切T骨在黑铸铁盘上滋滋冒油，黑椒辛香扑鼻。'],
  ['v19_meat_05_applewood_smoked_roast_duck', '果木烟熏脆皮烤鸭', 'roast_and_meats', '翠峡水镇', 'vessel_gilded_porcelain_dinner_plate', 26, 3, true, 'roast_slab', 0xa63c14, 0xf2c98a, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_applewood_chips', 'ing_wildflower_honey'], 'ranged', 1, '苹果木慢熏出枣红脆皮，片片鸭肉脂香盈口。'],
  ['v19_meat_06_sauerkraut_roasted_pork_knuckle', '德式酸菜烤猪肘', 'roast_and_meats', '铁炉堡垒', 'vessel_walnut_charcuterie_board', 17, 2, true, 'roast_slab', 0x9e471e, 0xe8d595, 0x6b8e23, ['ing_wild_boar_ribs', 'ing_pickled_cabbage', 'ing_copperanvil_dark_ale'], 'saveCon', 1, '猪皮烤至起泡酥脆，配爽口酸菜解腻下酒绝佳。'],
  ['v19_meat_07_charcoal_wild_boar_skewers', '炭烤野猪肉串', 'roast_and_meats', '碎石峡谷', 'vessel_walnut_charcuterie_board', 6, 1, true, 'skewers_board', 0x7d321c, 0xc96a32, 0xd9a441, ['ing_wild_boar_ribs', 'ing_steppe_cumin_spice', 'ing_greyhaven_sea_salt'], 'stamina', 10, '猛火炭炙肥瘦相间野猪肉块，孜然辣粉香气霸道。'],
  ['v19_meat_08_sizzling_garlic_chicken_chop', '铁板滋滋蒜香鸡排', 'roast_and_meats', '向阳农庄', 'vessel_cast_iron_sizzle_skillet', 11, 1, true, 'steak_skillet', 0xc9782b, 0xf5e1a4, 0x4b8b3b, ['ing_plump_fowl_thigh', 'ing_sweet_onion_garlic', 'ing_fresh_cream_butter'], 'stamina', 12, '去骨鸡腿排煎出金黄脆皮，金蒜黄油香气直钻鼻腔。'],
  ['v19_meat_09_puff_pastry_beef_wellington', '酥皮惠灵顿牛柳', 'roast_and_meats', '晨辉王都', 'vessel_gilded_porcelain_dinner_plate', 58, 4, true, 'roast_slab', 0xd6963a, 0x8f2828, 0x3b2f28, ['ing_frost_bison_brisket', 'ing_starfall_black_truffle', 'ing_goldensheaf_flour'], 'tempHp', 16, '金黄网格酥皮紧裹松露蘑菇泥与粉嫩多汁菲力牛柳。'],
  ['v19_meat_10_steppe_hand_pulled_mutton', '草原手把羊肉', 'roast_and_meats', '敕勒草原', 'vessel_walnut_charcuterie_board', 15, 2, true, 'roast_slab', 0xd8c3a5, 0x8c4a32, 0x3b873e, ['ing_steppe_mutton_chop', 'ing_wild_scallion', 'ing_greyhaven_sea_salt'], 'saveCon', 1, '清水带骨现煮草原肥羊，蘸野韭花酱鲜嫩无比。'],
  ['v19_meat_11_dwarf_pepper_beef_short_ribs', '矮人黑椒炭烤牛肋条', 'roast_and_meats', '铜砧山城', 'vessel_cast_iron_sizzle_skillet', 16, 2, true, 'steak_skillet', 0x522116, 0xa8482c, 0xd9a441, ['ing_frost_bison_brisket', 'ing_crushed_black_pepper', 'ing_greyhaven_sea_salt'], 'melee', 1, '带筋牛肋条炭火慢烤，嚼劲十足肉汁浓郁。'],
  ['v19_meat_12_butter_seared_veal_cutlet', '晨辉黄油煎小牛排', 'roast_and_meats', '晨辉王都', 'vessel_gilded_porcelain_dinner_plate', 24, 3, true, 'steak_skillet', 0xb86d38, 0xf5df9e, 0x4b8b3b, ['ing_frost_bison_brisket', 'ing_fresh_cream_butter', 'ing_lemongrass_rosemary'], 'tempHp', 12, '澄清黄油反复淋煎小牛里脊，肉质细嫩奶香馥郁。'],
  ['v19_meat_13_honey_mustard_glazed_ham', '蜜芥脆皮烤火腿', 'roast_and_meats', '金穗平原', 'vessel_walnut_charcuterie_board', 15, 2, true, 'roast_slab', 0xb8432e, 0xe8b248, 0x4b8b3b, ['ing_smoked_dwarf_bacon', 'ing_wildflower_honey', 'ing_mustard_seed'], 'tempHp', 9, '烟熏火腿涂抹蜂蜜黄芥末烘烤，咸甜交织层次分明。'],
  ['v19_meat_14_steppe_cumin_roast_lamb_leg', '塞北孜然炙羊腿', 'roast_and_meats', '敕勒草原', 'vessel_walnut_charcuterie_board', 26, 3, true, 'roast_slab', 0x8c3b1e, 0xd68942, 0x5a8f3d, ['ing_steppe_mutton_chop', 'ing_steppe_cumin_spice', 'ing_sweet_onion_garlic'], 'stamina', 15, '整只小羊腿架火旋转炙烤，表皮焦酥内里汁水丰盈。'],
  ['v19_meat_15_braised_wild_hare_casserole', '铁锅红焖野兔腿', 'roast_and_meats', '迷雾林地', 'vessel_earthenware_casserole', 12, 1, true, 'stew_bowl', 0x7a2f1d, 0xb85d35, 0x4b8b3b, ['ing_forest_hare_haunch', 'ing_sweet_onion_garlic', 'ing_myconid_glow_morel'], 'ranged', 1, '林间野兔腿配山菌浓酱焖烧，肉质紧实鲜香入骨。'],
  ['v19_meat_16_pine_smoked_venison_steak', '松木熏鹿肉厚排', 'roast_and_meats', '霜松断崖', 'vessel_cast_iron_sizzle_skillet', 22, 3, true, 'steak_skillet', 0x63221a, 0x9e3b2e, 0x2f6f3e, ['ing_highland_venison_loin', 'ing_lemongrass_rosemary', 'ing_red_berry_jam'], 'ranged', 2, '松枝冷熏高地牡鹿里脊，佐酸甜红莓酱风味高雅。'],
  ['v19_meat_17_garlic_butter_roast_spring_hen', '蒜香黄油烤春鸡', 'roast_and_meats', '向阳农庄', 'vessel_gilded_porcelain_dinner_plate', 14, 2, true, 'roast_slab', 0xc97626, 0xf2d28b, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_fresh_cream_butter', 'ing_sweet_onion_garlic'], 'heal', 10, '整只农庄嫩春鸡腹塞香蒜烘烤，撕开金皮肉汁四溅。'],
  ['v19_meat_18_caramel_apple_pork_chop', '焦糖苹果焖猪排', 'roast_and_meats', '金穗平原', 'vessel_gilded_porcelain_dinner_plate', 13, 2, true, 'steak_skillet', 0xa35228, 0xe8b968, 0x568c3a, ['ing_wild_boar_ribs', 'ing_orchard_apple', 'ing_fresh_cream_butter'], 'tempHp', 8, '酸甜焦糖苹果片中和厚猪排油脂，果香馥郁可口。'],
  ['v19_meat_19_tomahawk_ribeye_iron_platter', '黑铁炙烤战斧牛排', 'roast_and_meats', '铁炉堡垒', 'vessel_cast_iron_sizzle_skillet', 52, 4, true, 'steak_skillet', 0x571f16, 0xc44936, 0xe3b954, ['ing_frost_bison_brisket', 'ing_greyhaven_sea_salt', 'ing_lemongrass_rosemary'], 'melee', 3, '带长肋骨的重磅霜降战斧牛排，炭火烙痕霸气十足。'],
  ['v19_meat_20_slate_grilled_ox_tongue', '石板盐烤霜牛舌', 'roast_and_meats', '霜脊雪原', 'vessel_cast_iron_sizzle_skillet', 16, 2, true, 'steak_skillet', 0x7d352d, 0xd4746a, 0xe8d56b, ['ing_frost_bison_brisket', 'ing_greyhaven_sea_salt', 'ing_lemon_zest'], 'stamina', 12, '厚切牛舌猛火快炙，挤少许鲜柠汁脆嫩弹牙。'],
  ['v19_meat_21_rock_salt_crispy_roast_goose', '岩盐脆皮烧鹅', 'roast_and_meats', '灰港下城', 'vessel_gilded_porcelain_dinner_plate', 24, 3, true, 'roast_slab', 0x993414, 0xe6b87d, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_greyhaven_sea_salt', 'ing_plum_sauce'], 'tempHp', 12, '古法挂炉烤出玻璃脆皮烧鹅，蘸酸梅酱肥而不腻。'],
  ['v19_meat_22_charcoal_honey_char_siu', '炭火蜜汁叉烧排', 'roast_and_meats', '南洋商埠', 'vessel_gilded_porcelain_dinner_plate', 14, 2, true, 'roast_slab', 0x9e281b, 0xd96b27, 0x4b8b3b, ['ing_wild_boar_ribs', 'ing_wildflower_honey', 'ing_fermented_soy'], 'heal', 9, '梅花肉挂蜜暗火慢烤，边角微焦甜润化渣。'],
  ['v19_meat_23_dwarf_stout_lamb_shank', '矮人麦酒焖羊膝', 'roast_and_meats', '铜砧山城', 'vessel_earthenware_casserole', 18, 2, true, 'stew_bowl', 0x612819, 0xa35638, 0x4b8b3b, ['ing_steppe_mutton_chop', 'ing_copperanvil_dark_ale', 'ing_highland_potato'], 'saveCon', 1, '黑麦世涛啤将羊腱骨胶原彻底炖化，汤汁浓稠挂勺。'],
  ['v19_meat_24_mistwood_hunter_venison_stew', '迷雾猎人炖鹿肉', 'roast_and_meats', '迷雾林地', 'vessel_earthenware_casserole', 15, 2, true, 'stew_bowl', 0x692b1e, 0x9e5c36, 0x3b873e, ['ing_highland_venison_loin', 'ing_myconid_glow_morel', 'ing_highland_potato'], 'tempHp', 10, '野鹿肉块与森林牛肝菌同炖，暖身补气猎人最爱。'],
  ['v19_meat_25_chili_seared_fatty_beef_rolls', '红椒炙烤肥牛卷', 'roast_and_meats', '赤岩边镇', 'vessel_cast_iron_sizzle_skillet', 12, 1, true, 'steak_skillet', 0x852d1e, 0xd94e34, 0x4b8b3b, ['ing_frost_bison_brisket', 'ing_crimson_chili', 'ing_wild_scallion'], 'melee', 1, '薄切肥牛卷裹满香葱红椒铁板快炙，鲜辣过瘾。'],
  ['v19_meat_26_spiced_crispy_roast_quail', '香料脆皮烤鹌鹑', 'roast_and_meats', '沙海绿洲', 'vessel_walnut_charcuterie_board', 9, 1, true, 'skewers_board', 0xa64e24, 0xd99b52, 0x4b8b3b, ['ing_plump_fowl_thigh', 'ing_steppe_cumin_spice', 'ing_greyhaven_sea_salt'], 'ranged', 1, '塞满塞外香料的焦脆小鹌鹑，连细骨都酥香可嚼。'],
  ['v19_meat_27_sizzling_black_pepper_kalbi', '铁板黑椒牛仔骨', 'roast_and_meats', '灰港上城', 'vessel_cast_iron_sizzle_skillet', 18, 2, true, 'steak_skillet', 0x592318, 0xb55438, 0x568c3a, ['ing_frost_bison_brisket', 'ing_crushed_black_pepper', 'ing_sweet_onion_garlic'], 'melee', 1, '三骨连排牛仔骨在洋葱铁板上滋滋冒起白烟。'],
  ['v19_meat_28_herb_butter_seared_duck_breast', '黄油香草煎鸭胸', 'roast_and_meats', '日耀庄园', 'vessel_gilded_porcelain_dinner_plate', 24, 3, true, 'steak_skillet', 0x8f2d24, 0xd48b46, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_fresh_cream_butter', 'ing_lemongrass_rosemary'], 'morale', 2, '菱格鸭皮煎出金油，切开绯红粉嫩佐橙香浓汁。'],
  ['v19_meat_29_spiced_braised_beef_shank', '秘制卤味牛腱拼', 'roast_and_meats', '碎石峡谷', 'vessel_walnut_charcuterie_board', 11, 1, false, 'cold_cuts', 0x6b2c1e, 0xb88655, 0x4b8b3b, ['ing_frost_bison_brisket', 'ing_star_anise_spice', 'ing_fermented_soy'], 'stamina', 10, '十八味老卤浸透金钱牛腱，切片筋花透亮弹韧。'],
  ['v19_meat_30_chestnut_braised_farm_chicken', '栗子红焖土鸡煲', 'roast_and_meats', '向阳农庄', 'vessel_earthenware_casserole', 14, 2, true, 'stew_bowl', 0x8c441e, 0xd9a14a, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_autumn_chestnut', 'ing_fermented_soy'], 'heal', 11, '粉糯秋栗吸饱走地鸡浓汁，砂锅揭盖香气满堂。'],
  ['v19_meat_31_crispy_crackling_pork_belly', '脆皮五花烧肉砖', 'roast_and_meats', '南洋商埠', 'vessel_walnut_charcuterie_board', 13, 2, true, 'roast_slab', 0xd4883b, 0xf2ded0, 0xd9a441, ['ing_wild_boar_ribs', 'ing_greyhaven_sea_salt', 'ing_five_spice_powder'], 'tempHp', 9, '金黄麻皮咔嚓酥响，五层肥瘦相间入口即化。'],
  ['v19_meat_32_charcoal_cumin_lamb_skewers', '焦香孜然烤羊肉串', 'roast_and_meats', '沙海绿洲', 'vessel_walnut_charcuterie_board', 7, 1, true, 'skewers_board', 0x82371e, 0xd17a3a, 0xe3b954, ['ing_steppe_mutton_chop', 'ing_steppe_cumin_spice', 'ing_crimson_chili'], 'stamina', 10, '铁签串起草原羔羊肉与羊尾油，炭火炙出满街浓香。'],
  ['v19_meat_33_honey_mustard_chicken_wings', '蜂蜜芥末烤鸡翅', 'roast_and_meats', '水车驿站', 'vessel_walnut_charcuterie_board', 8, 1, true, 'skewers_board', 0xc97324, 0xf2c14e, 0x4b8b3b, ['ing_plump_fowl_thigh', 'ing_wildflower_honey', 'ing_mustard_seed'], 'morale', 1, '饱满鸡中翅刷蜜芥酱烤至焦亮，酒馆畅谈必点佐菜。'],
  ['v19_meat_34_sizzling_jerky_onion_skillet', '塞北风干牛肉铁板炙', 'roast_and_meats', '敕勒草原', 'vessel_cast_iron_sizzle_skillet', 13, 2, true, 'steak_skillet', 0x5e2218, 0xc77d48, 0x4b8b3b, ['ing_frost_bison_brisket', 'ing_sweet_onion_garlic', 'ing_steppe_cumin_spice'], 'stamina', 14, '半风干草原牛肉淋热牛油与洋葱同炙，越嚼越香。'],
  ['v19_meat_35_rattan_pepper_goose_web_pot', '藤椒铁锅焖鹅掌', 'roast_and_meats', '翠峡水镇', 'vessel_earthenware_casserole', 15, 2, true, 'stew_bowl', 0x7d3f22, 0xc98a4b, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_green_peppercorn', 'ing_sweet_onion_garlic'], 'ranged', 1, '胶质丰厚的鹅掌翼焖至软糯脱骨，清麻微辣开胃。'],
  ['v19_meat_36_bacon_wrapped_asparagus_filet', '培根卷芦笋牛柳', 'roast_and_meats', '日耀庄园', 'vessel_gilded_porcelain_dinner_plate', 17, 2, true, 'steak_skillet', 0x9c3228, 0x4b8b3b, 0xe6c35c, ['ing_smoked_dwarf_bacon', 'ing_frost_bison_brisket', 'ing_spring_asparagus'], 'tempHp', 10, '烟熏培根紧裹鲜嫩芦笋与牛柳煎熟，荤素恰到好处。'],
  ['v19_meat_37_truffle_foie_gras_tournedos', '黑松露煎鹅肝牛排', 'roast_and_meats', '晨辉王都', 'vessel_gilded_porcelain_dinner_plate', 76, 4, true, 'steak_skillet', 0x5c231a, 0xd99e6a, 0x26201d, ['ing_frost_bison_brisket', 'ing_starfall_black_truffle', 'ing_fresh_cream_butter'], 'morale', 3, '肥美焦香鹅肝叠于厚切菲力之上，刨满黑松露薄片。'],
  ['v19_meat_38_magma_chili_glazed_pork_ribs', '熔岩辣酱烤猪肋', 'roast_and_meats', '赤岩火山港', 'vessel_cast_iron_sizzle_skillet', 16, 2, true, 'roast_slab', 0x8f1e14, 0xd94826, 0xe8b948, ['ing_wild_boar_ribs', 'ing_crimson_chili', 'ing_wildflower_honey'], 'melee', 2, '火山椒甜辣浓酱厚涂整扇猪肋排，炙烤得红亮诱人。'],
  ['v19_meat_39_fermented_curd_crispy_pork_cutlet', '南乳脆皮炸猪排', 'roast_and_meats', '灰港下城', 'vessel_gilded_porcelain_dinner_plate', 9, 1, true, 'roast_slab', 0xc97b2c, 0xf2d49b, 0x4b8b3b, ['ing_wild_boar_ribs', 'ing_goldensheaf_flour', 'ing_fermented_curd'], 'tempHp', 7, '红腐乳腌渍猪大排裹面包糠酥炸，切条外脆里嫩。'],
  ['v19_meat_40_tangerine_peel_duck_casserole', '砂锅陈皮炖老鸭', 'roast_and_meats', '沉钟修道院', 'vessel_earthenware_casserole', 16, 2, true, 'stew_bowl', 0x6e381f, 0xb87642, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_aged_tangerine_peel', 'ing_ginger_root'], 'saveWis', 1, '十年新会陈皮理气化湿，老鸭慢炖至汤清肉烂。'],
  ['v19_meat_41_steppe_flame_roasted_lamb_ribs', '草原炙烤羊排骨', 'roast_and_meats', '敕勒草原', 'vessel_walnut_charcuterie_board', 17, 2, true, 'roast_slab', 0x85381e, 0xd48746, 0x4b8b3b, ['ing_steppe_mutton_chop', 'ing_greyhaven_sea_salt', 'ing_steppe_cumin_spice'], 'saveCon', 1, '肋间油膜烤得焦黄滋响，徒手撕扯大快朵颐。'],
  ['v19_meat_42_hickory_smoked_beef_brisket', '果木慢熏牛胸肉', 'roast_and_meats', '铁炉堡垒', 'vessel_walnut_charcuterie_board', 24, 3, true, 'roast_slab', 0x3d1c16, 0xa83e32, 0xd9a441, ['ing_frost_bison_brisket', 'ing_applewood_chips', 'ing_crushed_black_pepper'], 'tempHp', 13, '十二小时核桃木低温慢熏，黑胡椒外壳下粉红多汁。'],
  ['v19_meat_43_sizzling_scallion_sliced_mutton', '铁板葱爆羊肉', 'roast_and_meats', '北境关城', 'vessel_cast_iron_sizzle_skillet', 12, 1, true, 'steak_skillet', 0x733120, 0xdbe8b5, 0x3b873e, ['ing_steppe_mutton_chop', 'ing_wild_scallion', 'ing_fermented_soy'], 'stamina', 11, '猛火铁板将大葱白与嫩羊肉爆出浓郁镬气。'],
  ['v19_meat_44_golden_garlic_fried_spring_chicken', '金蒜脆皮炸仔鸡', 'roast_and_meats', '翠峡水镇', 'vessel_lotus_leaf_bamboo_basket', 11, 1, true, 'skewers_board', 0xd18328, 0xf5dc8c, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_sweet_onion_garlic', 'ing_greyhaven_sea_salt'], 'ranged', 1, '金黄炸蒜酥铺满薄脆鸡块，椒盐辛香酥脆掉渣。'],
  ['v19_meat_45_royal_stuffed_turkey_roulade', '王都皇家烤火鸡卷', 'roast_and_meats', '晨辉王都', 'vessel_gilded_porcelain_dinner_plate', 38, 3, true, 'roast_slab', 0xb86828, 0xe8cfa2, 0x8f1d1d, ['ing_plump_fowl_thigh', 'ing_autumn_chestnut', 'ing_red_berry_jam'], 'tempHp', 14, '火鸡胸卷入栗子香肠馅烘烤切片，淋蔓越莓红酒汁。']
];

// ---- B. 河海鲜珍 (40 Dishes) ----
const RAW_RIVER_AND_SEAFOOD_40 = [
  ['v19_sea_01_butter_lemon_seared_seabass', '黄油柠檬煎海鲈', 'river_and_seafood', '灰港主城', 'vessel_gilded_porcelain_dinner_plate', 16, 2, true, 'seafood_fillet', 0xd99b43, 0xf7f2e6, 0xf2d24b, ['ing_greyhaven_salmon', 'ing_fresh_cream_butter', 'ing_lemon_zest'], 'ranged', 1, '海鲈鱼皮煎得焦脆金黄，黄油柠檬白汁清爽鲜甜。'],
  ['v19_sea_02_garlic_vermicelli_steamed_lobster', '蒜蓉粉丝蒸大龙虾', 'river_and_seafood', '南洋商埠', 'vessel_gilded_porcelain_dinner_plate', 64, 4, true, 'lobster_platter', 0xd9381e, 0xfaf0d7, 0x3b873e, ['ing_blue_claw_prawn', 'ing_sweet_onion_garlic', 'ing_mung_bean_vermicelli'], 'tempHp', 16, '开背红甲大龙虾铺满金银蒜蓉，粉丝吸尽鲜甜虾汁。'],
  ['v19_sea_03_brandy_gratin_bay_scallops', '白兰地焗海湾扇贝', 'river_and_seafood', '日耀海岸', 'vessel_gilded_porcelain_dinner_plate', 26, 3, true, 'shellfish_plate', 0xe3a842, 0xf5ebd6, 0x3b873e, ['ing_bay_scallop', 'ing_fresh_cream_butter', 'ing_aged_brandy'], 'morale', 2, '白兰地焰香融入奶油芝士，扇贝柱嫩滑鲜甜。'],
  ['v19_sea_04_charcoal_bluefin_toro_steak', '炭烤深海蓝鳍金枪鱼腹', 'river_and_seafood', '外海灯塔港', 'vessel_cast_iron_sizzle_skillet', 58, 4, true, 'seafood_fillet', 0x7d2927, 0xd96b68, 0x4b8b3b, ['ing_emperor_golden_roe_belly', 'ing_greyhaven_sea_salt', 'ing_lemon_zest'], 'tempHp', 15, '备长炭轻炙霜降金枪大腹表层，脂香丰腴入口即融。'],
  ['v19_sea_05_seafood_saffron_paella', '海鲜藏红花烩饭', 'river_and_seafood', '南洋商埠', 'vessel_cast_iron_sizzle_skillet', 28, 3, true, 'stew_bowl', 0xe69f22, 0xd93b26, 0x3b873e, ['ing_sunken_marsh_wild_rice', 'ing_blue_claw_prawn', 'ing_saffron_threads'], 'stamina', 16, '金黄藏红花米饭吸饱海鲜高汤，铺满大虾青口与鱿鱼。'],
  ['v19_sea_06_crispy_calamari_rings', '酥炸鱿鱼圈', 'river_and_seafood', '灰港船坞', 'vessel_lotus_leaf_bamboo_basket', 8, 1, true, 'skewers_board', 0xd99b38, 0xf7eed8, 0xf2d24b, ['ing_lantern_squid_mantle', 'ing_goldensheaf_flour', 'ing_lemon_zest'], 'ranged', 1, '金黄酥脆面衣裹着弹牙鲜鱿圈，挤鲜柠檬汁佐麦酒。'],
  ['v19_sea_07_steamed_roe_mud_crab', '清蒸膏蟹', 'river_and_seafood', '芦苇渔渡', 'vessel_gilded_porcelain_dinner_plate', 34, 3, true, 'lobster_platter', 0xd1421f, 0xf29f24, 0x3b873e, ['ing_snow_crab_leg', 'ing_ginger_root', 'ing_aged_rice_wine'], 'saveWis', 1, '红亮蟹壳下满溢橘红丰腴蟹膏，蘸姜醋汁原汁原味。'],
  ['v19_sea_08_sea_urchin_sashimi_boat', '海胆刺身船', 'river_and_seafood', '东海群岛', 'vessel_hinoki_sashimi_boat', 54, 4, false, 'sashimi_ice', 0xf2941b, 0xe0f4ff, 0x2f7d32, ['ing_golden_sea_urchin', 'ing_greyhaven_salmon', 'ing_wasabi_root'], 'saveWis', 2, '桧木冰船盛满金黄甘甜海胆与厚切鱼生，鲜若海风。'],
  ['v19_sea_09_sailor_salt_cod_brandade', '水手咸鱼土豆泥', 'river_and_seafood', '灰港船坞', 'vessel_earthenware_casserole', 6, 1, true, 'stew_bowl', 0xebd9a8, 0xc99c52, 0x4b8b3b, ['ing_salted_cod', 'ing_highland_potato', 'ing_fresh_cream_butter'], 'saveCon', 1, '盐渍鳕鱼拆丝混入奶香土豆泥烘烤，远航水手家常味。'],
  ['v19_sea_10_scallion_oil_steamed_grouper', '灰港葱油清蒸石斑', 'river_and_seafood', '灰港主城', 'vessel_gilded_porcelain_dinner_plate', 26, 3, true, 'seafood_fillet', 0xf2ede4, 0x8c5328, 0x3b873e, ['ing_magma_red_snapper', 'ing_wild_scallion', 'ing_fermented_soy'], 'heal', 14, '滚油激出细葱丝浓香，石斑蒜瓣肉洁白滑嫩。'],
  ['v19_sea_11_herb_butter_baked_mussels', '香草黄油焗青口贝', 'river_and_seafood', '白崖海湾', 'vessel_cast_iron_sizzle_skillet', 12, 1, true, 'shellfish_plate', 0x283342, 0xe8b548, 0x4b8b3b, ['ing_bay_mussels', 'ing_fresh_cream_butter', 'ing_lemongrass_rosemary'], 'tempHp', 8, '黑亮贝壳盛着蒜香香草黄油汁，拿法棍蘸汁妙不可言。'],
  ['v19_sea_12_charcoal_garlic_oysters', '炭烤蒜香生蚝半打', 'river_and_seafood', '海港夜市', 'vessel_walnut_charcuterie_board', 14, 2, true, 'shellfish_plate', 0x8a857d, 0xe8c766, 0xd93b26, ['ing_rock_oyster', 'ing_sweet_onion_garlic', 'ing_crimson_chili'], 'saveCon', 1, '肥美生蚝在炭火上咕嘟冒汁，蒜蓉小米辣鲜香滚烫。'],
  ['v19_sea_13_teppan_soy_king_prawns', '铁板酱烤大明虾', 'river_and_seafood', '南洋商埠', 'vessel_cast_iron_sizzle_skillet', 18, 2, true, 'lobster_platter', 0xd44622, 0x8c3a1e, 0x4b8b3b, ['ing_blue_claw_prawn', 'ing_fermented_soy', 'ing_fresh_cream_butter'], 'ranged', 1, '大明虾壳炙出焦香酱色，虾脑甘醇虾肉紧实弹牙。'],
  ['v19_sea_14_dill_lemon_smoked_salmon', '柠檬莳萝烟熏三文鱼', 'river_and_seafood', '霜湾渔港', 'vessel_walnut_charcuterie_board', 15, 2, false, 'cold_cuts', 0xe86f4a, 0xf5e27a, 0x3b873e, ['ing_greyhaven_salmon', 'ing_lemon_zest', 'ing_dill_herb'], 'ranged', 1, '冷熏橘红鱼片柔润似绸，点缀酸豆莳萝与柠檬角。'],
  ['v19_sea_15_golden_broth_sour_spicy_fish', '金汤酸辣鱼片锅', 'river_and_seafood', '翠峡水镇', 'vessel_copper_charcoal_hotpot', 17, 2, true, 'hotpot_simmer', 0xe6a822, 0xfaf5eb, 0xd92e1e, ['ing_rainbow_trout_fillet', 'ing_pickled_chili', 'ing_pumpkin_puree'], 'stamina', 14, '黄灯笼椒熬出澄亮酸爽金汤，无刺雪白鱼片嫩滑入味。'],
  ['v19_sea_16_lotus_steamed_river_eel', '竹笼荷叶粉蒸河鳗', 'river_and_seafood', '芦苇渔渡', 'vessel_bamboo_double_steamer', 18, 2, true, 'steamer_buns', 0xb88a4b, 0x376e37, 0xd94826, ['ing_abbey_glow_eel', 'ing_sunken_marsh_wild_rice', 'ing_lotus_leaf'], 'tempHp', 10, '五香米粉裹住肥美河鳗段垫荷叶蒸透，清香软糯。'],
  ['v19_sea_17_golden_beer_battered_cod', '脆炸黄金鳕鱼条', 'river_and_seafood', '灰港船坞', 'vessel_wicker_bread_basket', 9, 1, true, 'skewers_board', 0xdba038, 0xfcf8f0, 0xf2d24b, ['ing_frostridge_crystal_taimen', 'ing_copperanvil_dark_ale', 'ing_goldensheaf_flour'], 'tempHp', 7, '麦酒面糊炸出蓬松金脆外壳，内里雪白鳕鱼肉鲜嫩烫口。'],
  ['v19_sea_18_harbor_spicy_stir_fried_clams', '海港辣炒花蛤', 'river_and_seafood', '海港夜市', 'vessel_blue_white_soup_bowl', 7, 1, true, 'shellfish_plate', 0xc97f42, 0xd92e1e, 0x3b873e, ['ing_harbor_clams', 'ing_crimson_chili', 'ing_sweet_onion_garlic'], 'morale', 1, '紫苏蒜辣爆炒吐尽泥沙的肥嫩花蛤，宵夜佐酒一绝。'],
  ['v19_sea_19_black_truffle_seared_black_cod', '黑松露煎银鳕鱼', 'river_and_seafood', '晨辉王都', 'vessel_gilded_porcelain_dinner_plate', 48, 4, true, 'seafood_fillet', 0xe6c88a, 0x26201d, 0x4b8b3b, ['ing_frostridge_crystal_taimen', 'ing_starfall_black_truffle', 'ing_fresh_cream_butter'], 'saveWis', 2, '油脂丰厚的深海银鳕煎至两面金黄，佐松露奶油浓汁。'],
  ['v19_sea_20_sweet_shrimp_surf_clam_boat', '甜虾北极贝刺身船', 'river_and_seafood', '东海群岛', 'vessel_hinoki_sashimi_boat', 32, 3, false, 'sashimi_ice', 0xe84a38, 0xdff5ff, 0x2f7d32, ['ing_blue_claw_prawn', 'ing_surf_clam', 'ing_wasabi_root'], 'ranged', 2, '晶莹碎冰衬托胭脂红甜虾与爽脆北极贝，清甜回甘。'],
  ['v19_sea_21_seafood_tofu_claypot', '砂锅海鲜豆腐煲', 'river_and_seafood', '翠峡水镇', 'vessel_earthenware_casserole', 13, 2, true, 'stew_bowl', 0xf2dec2, 0xe05a38, 0x3b873e, ['ing_blue_claw_prawn', 'ing_spring_water_tofu', 'ing_lantern_squid_mantle'], 'heal', 11, '虾仁鱿鱼与鸡蛋嫩豆腐在砂锅中咕嘟慢煨，鲜美烫嘴。'],
  ['v19_sea_22_salt_pepper_crispy_river_shrimp', '椒盐酥炸小河虾', 'river_and_seafood', '水车驿站', 'vessel_lotus_leaf_bamboo_basket', 8, 1, true, 'skewers_board', 0xd95f2b, 0xf2c97d, 0x3b873e, ['ing_river_shrimp', 'ing_greyhaven_sea_salt', 'ing_crushed_black_pepper'], 'ranged', 1, '清溪小河虾旺火酥炸至连须带壳皆脆，撒葱花椒盐。'],
  ['v19_sea_23_white_wine_butter_clams', '白葡萄酒黄油煮蛤蜊', 'river_and_seafood', '日耀海岸', 'vessel_blue_white_soup_bowl', 15, 2, true, 'shellfish_plate', 0xe6d3a3, 0xf7e38d, 0x3b873e, ['ing_harbor_clams', 'ing_white_wine', 'ing_fresh_cream_butter'], 'morale', 1, '干白果酸吊出蛤蜊海洋鲜甜，浓白乳化汤汁醇厚迷人。'],
  ['v19_sea_24_chargrilled_octopus_pesto', '炭烤章鱼足配青酱', 'river_and_seafood', '白崖海湾', 'vessel_gilded_porcelain_dinner_plate', 22, 3, true, 'seafood_fillet', 0x8f2d38, 0x3b873e, 0xe8c96b, ['ing_octopus_tentacle', 'ing_basil_pine_nut', 'ing_olive_oil'], 'saveCon', 1, '慢煮再炭烤的粗壮章鱼足外焦内糯，罗勒松子青酱提鲜。'],
  ['v19_sea_25_stone_pot_abalone_sauce_rice', '石锅鲍鱼捞饭', 'river_and_seafood', '晨辉王都', 'vessel_granite_bibimbap_stone_bowl', 62, 4, true, 'stone_bowl_rice', 0x7a4421, 0xf5efe6, 0x3b873e, ['ing_golden_abalone', 'ing_sunken_marsh_wild_rice', 'ing_rich_poultry_broth'], 'tempHp', 16, '弹糯溏心鲜鲍浇满金黄浓鲍汁，拌入滚烫石锅米饭。'],
  ['v19_sea_26_garlic_olive_oil_gambas', '蒜香橄榄油浸大虾', 'river_and_seafood', '南洋商埠', 'vessel_cast_iron_sizzle_skillet', 16, 2, true, 'lobster_platter', 0xe0522b, 0xd9ad3b, 0x4b8b3b, ['ing_blue_claw_prawn', 'ing_olive_oil', 'ing_sweet_onion_garlic'], 'stamina', 12, '沸腾金黄橄榄油浸润蒜片干椒与虾仁，鲜香热辣扑面。'],
  ['v19_sea_27_pan_flounder_caper_sauce', '香煎比目鱼配酸豆汁', 'river_and_seafood', '灰港上城', 'vessel_gilded_porcelain_dinner_plate', 18, 2, true, 'seafood_fillet', 0xd69e4e, 0xf5f0e4, 0x4d7a32, ['ing_flatfish_fillet', 'ing_fresh_cream_butter', 'ing_pickled_capers'], 'ranged', 1, '焦化榛果黄油配微酸刺山柑花蕾，衬出比目鱼细腻肉质。'],
  ['v19_sea_28_red_wine_braised_octopus', '红酒炖八爪鱼', 'river_and_seafood', '白崖海湾', 'vessel_earthenware_casserole', 17, 2, true, 'stew_bowl', 0x6b222b, 0xa8434d, 0x4b8b3b, ['ing_octopus_tentacle', 'ing_crimson_wine', 'ing_sweet_onion_garlic'], 'saveCon', 1, '八爪鱼在红酒番茄汁中文火慢焖，软嫩入味酒香醇厚。'],
  ['v19_sea_29_crispy_nori_shrimp_rolls', '脆皮紫菜虾滑卷', 'river_and_seafood', '海港茶楼', 'vessel_lotus_leaf_bamboo_basket', 12, 1, true, 'skewers_board', 0x243b2c, 0xf29f79, 0xe6b84c, ['ing_blue_claw_prawn', 'ing_dried_seaweed', 'ing_goldensheaf_flour'], 'heal', 8, '头水紫菜卷起手打鲜虾滑酥炸，海苔脆香虾肉弹嫩。'],
  ['v19_sea_30_steamed_emerald_mandarin_fish', '清蒸翠峡桂鱼', 'river_and_seafood', '翠峡水镇', 'vessel_gilded_porcelain_dinner_plate', 24, 3, true, 'seafood_fillet', 0xf5f2eb, 0x8f5226, 0x3b873e, ['ing_stream_sweetfish', 'ing_wild_scallion', 'ing_fermented_soy'], 'saveWis', 1, '活水桃花桂鱼火候恰到好处，鱼刺极少鲜嫩胜似蟹肉。'],
  ['v19_sea_31_salt_grilled_saury_lime', '盐烤秋刀鱼配青柠', 'river_and_seafood', '东海群岛', 'vessel_walnut_charcuterie_board', 7, 1, true, 'seafood_fillet', 0x6e7885, 0xc98838, 0x6ab04c, ['ing_autumn_saury', 'ing_greyhaven_sea_salt', 'ing_lime_wedge'], 'stamina', 9, '粗海盐锁住秋刀鱼丰沛秋脂，挤青柠配白萝卜泥。'],
  ['v19_sea_32_crab_roe_braised_tofu', '蟹粉扒时蔬嫩豆腐', 'river_and_seafood', '芦苇渔渡', 'vessel_blue_white_soup_bowl', 22, 3, true, 'stew_bowl', 0xeb9c26, 0xfaf7f0, 0x3b873e, ['ing_snow_crab_leg', 'ing_spring_water_tofu', 'ing_garden_greens'], 'heal', 13, '现拆金黄蟹黄蟹肉烩入滑嫩水豆腐，满口江南鲜醇。'],
  ['v19_sea_33_lobster_mac_and_cheese_skillet', '海湾龙虾芝士焗通心粉', 'river_and_seafood', '灰港上城', 'vessel_cast_iron_sizzle_skillet', 28, 3, true, 'stew_bowl', 0xe6a12e, 0xd94126, 0x4b8b3b, ['ing_blue_claw_prawn', 'ing_aged_cheddar', 'ing_goldensheaf_flour'], 'tempHp', 13, '拉丝车达芝士裹满弹嫩龙虾肉块与弯管面，焦香浓郁。'],
  ['v19_sea_34_pan_seared_spanish_mackerel', '渔港香煎马鲛鱼', 'river_and_seafood', '灰港船坞', 'vessel_gilded_porcelain_dinner_plate', 10, 1, true, 'seafood_fillet', 0xc98a3b, 0xf0e9dc, 0x3b873e, ['ing_harbor_mackerel', 'ing_greyhaven_sea_salt', 'ing_fermented_soy'], 'stamina', 10, '横切厚片海捕马鲛鱼干煎至金黄，咸鲜紧实极下酒饭。'],
  ['v19_sea_35_coconut_curry_mud_crab', '椰香咖喱大肉蟹', 'river_and_seafood', '南洋商埠', 'vessel_earthenware_casserole', 32, 3, true, 'lobster_platter', 0xd98c1e, 0xd13b1f, 0x3b873e, ['ing_snow_crab_leg', 'ing_coconut_milk', 'ing_golden_curry_spice'], 'tempHp', 13, '南洋黄咖喱与椰浆蛋花包裹肥厚蟹钳，拌饭一滴不剩。'],
  ['v19_sea_36_black_pepper_swordfish_steak', '铁板黑椒剑鱼排', 'river_and_seafood', '外海灯塔港', 'vessel_cast_iron_sizzle_skillet', 24, 3, true, 'seafood_fillet', 0x9e5e32, 0xebd9be, 0x4b8b3b, ['ing_sturgeon_iron_cut', 'ing_crushed_black_pepper', 'ing_fresh_cream_butter'], 'melee', 2, '深海剑鱼厚排肉质紧致堪比牛排，黑椒柠檬焦香四溢。'],
  ['v19_sea_37_chilled_citrus_marinated_red_shrimp', '冰镇柠檬生腌红虾', 'river_and_seafood', '东海群岛', 'vessel_hinoki_sashimi_boat', 26, 3, false, 'sashimi_ice', 0xd93829, 0xe3f6ff, 0x56ab2f, ['ing_blue_claw_prawn', 'ing_lemon_zest', 'ing_crimson_chili'], 'ranged', 2, '深海红虾浸入青柠芫荽冰汁，肉质软糯似果冻般清甜。'],
  ['v19_sea_38_satay_fish_head_casserole', '砂锅沙茶鱼头煲', 'river_and_seafood', '南洋商埠', 'vessel_earthenware_casserole', 15, 2, true, 'stew_bowl', 0x8c4722, 0xd99b52, 0x3b873e, ['ing_sturgeon_iron_cut', 'ing_satay_paste', 'ing_spring_water_tofu'], 'saveCon', 1, '煎香大鱼头吸满浓郁沙茶花生酱香，鱼脸胶质糯滑。'],
  ['v19_sea_39_crispy_soft_shell_crab_tartar', '酥炸软壳蟹配塔塔酱', 'river_and_seafood', '白崖海湾', 'vessel_lotus_leaf_bamboo_basket', 18, 2, true, 'lobster_platter', 0xd4842a, 0xf7f3e3, 0x4b8b3b, ['ing_snow_crab_leg', 'ing_goldensheaf_flour', 'ing_pickled_capers'], 'ranged', 1, '刚蜕壳的肥蟹整只酥炸免剥壳，蘸酸黄瓜塔塔酱香脆满口。'],
  ['v19_sea_40_subterranean_blind_whitefish_soup', '暗河清炖盲眼白鱼', 'river_and_seafood', '地下二层菌林', 'vessel_blue_white_soup_bowl', 24, 3, true, 'stew_bowl', 0xf2f5f7, 0xdbe8f0, 0x45d1a8, ['ing_abbey_glow_eel', 'ing_myconid_glow_morel', 'ing_greyhaven_sea_salt'], 'saveWis', 2, '地下净水暗渠罕见雪白肥鱼配灵蕈清炖，汤白如乳至鲜。']
];

// ---- C. 汤羹热锅与面点主食 (45 Dishes) ----
const RAW_SOUPS_HOTPOTS_AND_STAPLES_45 = [
  ['v19_staple_01_cream_truffle_mushroom_soup', '奶油松露蘑菇浓汤', 'soups_hotpots_and_staples', '晨辉王都', 'vessel_blue_white_soup_bowl', 18, 2, true, 'stew_bowl', 0xd9cdb8, 0x3b2f28, 0x4b8b3b, ['ing_starfall_black_truffle', 'ing_fresh_cream_butter', 'ing_myconid_glow_morel'], 'saveWis', 1, '野菌与鲜奶油打成丝绒浓汤，滴松露油醇香绵密。'],
  ['v19_staple_02_tomato_oxtail_soup', '番茄牛尾汤', 'soups_hotpots_and_staples', '金穗平原', 'vessel_blue_white_soup_bowl', 14, 2, true, 'stew_bowl', 0xc93824, 0x7d2e1e, 0x4b8b3b, ['ing_frost_bison_brisket', 'ing_sun_ripe_tomato', 'ing_sweet_onion_garlic'], 'heal', 12, '沙瓤红番茄慢熬出浓郁酸甜红汤，牛尾骨髓软糯脱骨。'],
  ['v19_staple_03_french_onion_gruyere_soup', '法式洋葱起司汤', 'soups_hotpots_and_staples', '日耀庄园', 'vessel_earthenware_casserole', 13, 2, true, 'stew_bowl', 0x8c4a1e, 0xf2cf66, 0x4b8b3b, ['ing_sweet_onion_garlic', 'ing_aged_cheddar', 'ing_goldensheaf_flour'], 'tempHp', 9, '焦糖化洋葱牛肉清汤盖烤法棍与融化拉丝芝士顶盖。'],
  ['v19_staple_04_harbor_clam_chowder', '海港蛤蜊周打浓汤', 'soups_hotpots_and_staples', '灰港主城', 'vessel_blue_white_soup_bowl', 12, 1, true, 'stew_bowl', 0xf2eadc, 0xd4a359, 0x3b873e, ['ing_harbor_clams', 'ing_fresh_cream_butter', 'ing_highland_potato'], 'saveCon', 1, '培根碎与肥蛤蜊炖入奶白土豆浓汤，海风寒夜最暖胃。'],
  ['v19_staple_05_crab_roe_shrimp_xiaolongbao', '鲜虾蟹黄小笼蒸饺', 'soups_hotpots_and_staples', '翠峡水镇', 'vessel_bamboo_double_steamer', 16, 2, true, 'steamer_buns', 0xf7f2e6, 0xeb9b28, 0x3b873e, ['ing_snow_crab_leg', 'ing_blue_claw_prawn', 'ing_goldensheaf_flour'], 'heal', 11, '薄皮十八褶兜满滚烫金黄蟹粉汤汁，轻提慢吸鲜掉眉。'],
  ['v19_staple_06_hand_pulled_beef_ramen', '手工牛肉拉面', 'soups_hotpots_and_staples', '北境关城', 'vessel_blue_white_soup_bowl', 8, 1, true, 'noodle_bowl', 0xd9b36c, 0x732c1e, 0x3b873e, ['ing_goldensheaf_flour', 'ing_frost_bison_brisket', 'ing_wild_scallion'], 'stamina', 12, '清亮牛骨原汤配劲道手工拉面、白萝卜片与大片卤牛肉。'],
  ['v19_staple_07_carbonara_fettuccine', '培根蛋酱宽面', 'soups_hotpots_and_staples', '日耀庄园', 'vessel_gilded_porcelain_dinner_plate', 13, 2, true, 'noodle_bowl', 0xf2c957, 0xa8382b, 0x26201d, ['ing_goldensheaf_flour', 'ing_smoked_dwarf_bacon', 'ing_aged_cheddar'], 'stamina', 12, '焦脆烟熏培根与蛋黄干酪乳化裹满宽面，现磨黑椒提香。'],
  ['v19_staple_08_brick_oven_margherita_pizza', '石窑玛格丽特薄饼', 'soups_hotpots_and_staples', '白崖海湾', 'vessel_walnut_charcuterie_board', 12, 1, true, 'flatbread_board', 0xc93420, 0xf7f3e6, 0x2f7d32, ['ing_goldensheaf_flour', 'ing_sun_ripe_tomato', 'ing_aged_cheddar'], 'morale', 1, '果木石窑猛火烤出豹纹焦边薄饼，番茄水牛芝士罗勒清香。'],
  ['v19_staple_09_steppe_mutton_pilaf', '草原手抓羊肉饭', 'soups_hotpots_and_staples', '沙海绿洲', 'vessel_gilded_porcelain_dinner_plate', 14, 2, true, 'stone_bowl_rice', 0xe6a838, 0x7d331f, 0xd94826, ['ing_sunken_marsh_wild_rice', 'ing_steppe_mutton_chop', 'ing_sweet_carrot'], 'stamina', 14, '黄萝卜葡萄干与羊排油脂焖透长粒米，粒粒油亮甘甜。'],
  ['v19_staple_10_dwarven_rye_meat_pie', '矮人黑麦肉馅派', 'soups_hotpots_and_staples', '铜砧山城', 'vessel_walnut_charcuterie_board', 10, 1, true, 'roast_slab', 0x9e632b, 0x6b281c, 0xd9a441, ['ing_goldensheaf_flour', 'ing_wild_boar_ribs', 'ing_copperanvil_dark_ale'], 'saveCon', 1, '厚实黑麦酥壳锁住滚烫黑啤碎肉浓汁，矿工下井扎实口粮。'],
  ['v19_staple_11_spicy_tallow_copper_hotpot', '紫铜炭火麻辣牛油火锅', 'soups_hotpots_and_staples', '赤岩边镇', 'vessel_copper_charcoal_hotpot', 28, 3, true, 'hotpot_simmer', 0xb82216, 0xeb6b26, 0x3b873e, ['ing_frost_bison_brisket', 'ing_crimson_chili', 'ing_green_peppercorn'], 'melee', 2, '红亮牛油锅底翻滚花椒干椒，毛肚肥牛七上八下麻辣酣畅。'],
  ['v19_staple_12_steppe_clear_broth_mutton_hotpot', '塞北清汤铜锅涮羊肉', 'soups_hotpots_and_staples', '敕勒草原', 'vessel_copper_charcoal_hotpot', 26, 3, true, 'hotpot_simmer', 0xede6d5, 0xc94a38, 0x3b873e, ['ing_steppe_mutton_chop', 'ing_wild_scallion', 'ing_sesame_paste'], 'saveCon', 2, '泉水葱姜沸汤轻涮薄如纸的羊肉卷，蘸麻酱鲜嫩回甜。'],
  ['v19_staple_13_bamboo_pith_old_hen_casserole', '砂锅老母鸡竹荪汤', 'soups_hotpots_and_staples', '翠峡水镇', 'vessel_earthenware_casserole', 24, 3, true, 'stew_bowl', 0xf2d272, 0xfaf7ef, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_myconid_glow_morel', 'ing_ginger_root'], 'heal', 16, '三年老母鸡慢煨出澄黄鸡油金汤，网状竹荪吸满鲜汤。'],
  ['v19_staple_14_velvet_pumpkin_cream_soup', '金秋南瓜奶油浓汤', 'soups_hotpots_and_staples', '向阳农庄', 'vessel_blue_white_soup_bowl', 7, 1, true, 'stew_bowl', 0xeb9824, 0xfaf5e8, 0x3b873e, ['ing_pumpkin_puree', 'ing_fresh_cream_butter', 'ing_roasted_pumpkin_seed'], 'heal', 7, '蜜本南瓜熬成金黄丝滑甜汤，淋淡奶油漩涡与脆南瓜籽。'],
  ['v19_staple_15_borscht_beef_beet_stew', '罗宋红菜炖牛肉汤', 'soups_hotpots_and_staples', '北境关城', 'vessel_blue_white_soup_bowl', 11, 1, true, 'stew_bowl', 0xa82424, 0xf7f2eb, 0x4b8b3b, ['ing_frost_bison_brisket', 'ing_sun_ripe_tomato', 'ing_highland_potato'], 'tempHp', 8, '甜菜番茄与牛腩卷心菜慢炖酸甜浓汤，点一勺酸奶油。'],
  ['v19_staple_16_glowing_myconid_chicken_hotpot', '地下荧光菌菇土鸡锅', 'soups_hotpots_and_staples', '地下二层菌林', 'vessel_copper_charcoal_hotpot', 30, 3, true, 'hotpot_simmer', 0xd9b86c, 0x4de6c7, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_myconid_glow_morel', 'ing_walking_mushroom'], 'saveWis', 2, '七种迷宫鲜菌与土鸡共冶一炉，微泛碧蓝灵光鲜美绝伦。'],
  ['v19_staple_17_pickled_cabbage_pork_copper_pot', '酸菜白肉紫铜热锅', 'soups_hotpots_and_staples', '霜松断崖', 'vessel_copper_charcoal_hotpot', 18, 2, true, 'hotpot_simmer', 0xded29e, 0xf2e4d8, 0x3b873e, ['ing_wild_boar_ribs', 'ing_pickled_cabbage', 'ing_frozen_tofu'], 'saveCon', 1, '爽脆积酸菜吸走五花白肉片油腻，冻豆腐吸饱热汤。'],
  ['v19_staple_18_black_garlic_tonkotsu_ramen', '黑蒜豚骨叉烧拉面', 'soups_hotpots_and_staples', '东海群岛', 'vessel_blue_white_soup_bowl', 14, 2, true, 'noodle_bowl', 0xf0e4cc, 0x8f3824, 0x262422, ['ing_wild_boar_ribs', 'ing_goldensheaf_flour', 'ing_soft_boiled_egg'], 'stamina', 13, '浓白猪骨汤淋焦香黑蒜油，配炙烤叉烧片与流心溏心蛋。'],
  ['v19_staple_19_scallion_oil_dried_shrimp_noodles', '葱油开洋拌面', 'soups_hotpots_and_staples', '翠峡水镇', 'vessel_blue_white_soup_bowl', 6, 1, true, 'noodle_bowl', 0xb87632, 0xe85f38, 0x243b24, ['ing_goldensheaf_flour', 'ing_wild_scallion', 'ing_river_shrimp'], 'stamina', 9, '焦脆熬葱油拌入爽滑细面与金钩虾米，酱香浓郁咸甜适口。'],
  ['v19_staple_20_sizzling_stone_pot_bibimbap', '石锅牛肉蔬菜拌饭', 'soups_hotpots_and_staples', '水车驿站', 'vessel_granite_bibimbap_stone_bowl', 12, 1, true, 'stone_bowl_rice', 0xf29f24, 0x852d1e, 0x3b873e, ['ing_sunken_marsh_wild_rice', 'ing_frost_bison_brisket', 'ing_soft_boiled_egg'], 'stamina', 12, '五色时蔬牛肉丝环绕太阳蛋，拌辣酱在滚石钵底烙出焦香锅巴。'],
  ['v19_staple_21_jade_shrimp_shumai_steamer', '竹笼翡翠烧麦皇', 'soups_hotpots_and_staples', '海港茶楼', 'vessel_bamboo_double_steamer', 13, 2, true, 'steamer_buns', 0x52a852, 0xf29b38, 0xd93824, ['ing_goldensheaf_flour', 'ing_blue_claw_prawn', 'ing_snow_crab_leg'], 'heal', 9, '碧绿菠菜薄皮束住整颗虾仁猪肉馅，顶缀橙红蟹籽。'],
  ['v19_staple_22_crispy_bottom_pan_fried_buns', '脆底生煎鲜肉包', 'soups_hotpots_and_staples', '灰港下城', 'vessel_cast_iron_sizzle_skillet', 7, 1, true, 'steamer_buns', 0xf7f3eb, 0xc97b28, 0x262422, ['ing_goldensheaf_flour', 'ing_wild_boar_ribs', 'ing_black_sesame'], 'tempHp', 7, '底壳金黄酥脆撒满黑芝麻香葱，咬破松软面皮肉汤滚烫。'],
  ['v19_staple_23_truffle_wild_mushroom_tagliatelle', '黑松露野菌烩意面', 'soups_hotpots_and_staples', '日耀庄园', 'vessel_gilded_porcelain_dinner_plate', 24, 3, true, 'noodle_bowl', 0xd9be8c, 0x2b231e, 0x4b8b3b, ['ing_goldensheaf_flour', 'ing_starfall_black_truffle', 'ing_fresh_cream_butter'], 'saveWis', 1, '手工鸡蛋宽面吸饱松露奶油野菌汁，森林气息馥郁悠长。'],
  ['v19_staple_24_squid_ink_seafood_spaghetti', '海鲜墨鱼汁意面', 'soups_hotpots_and_staples', '白崖海湾', 'vessel_gilded_porcelain_dinner_plate', 17, 2, true, 'noodle_bowl', 0x1e222b, 0xe35432, 0x4b8b3b, ['ing_goldensheaf_flour', 'ing_lantern_squid_mantle', 'ing_blue_claw_prawn'], 'ranged', 1, '乌亮墨鱼汁面条鲜味深邃，铺满红虾仁与蒜香花蛤。'],
  ['v19_staple_25_quattro_formaggi_stone_pizza', '石窑四重芝士薄饼', 'soups_hotpots_and_staples', '晨辉王都', 'vessel_walnut_charcuterie_board', 16, 2, true, 'flatbread_board', 0xf2c957, 0xd48f2a, 0xf7f2e6, ['ing_goldensheaf_flour', 'ing_aged_cheddar', 'ing_wildflower_honey'], 'tempHp', 10, '四种陈年乳酪交融出咸香瀑布，淋少许百花蜜风味绝妙。'],
  ['v19_staple_26_dwarven_cheddar_potato_meat_pie', '矮人土豆芝士焗肉派', 'soups_hotpots_and_staples', '铁炉堡垒', 'vessel_earthenware_casserole', 12, 1, true, 'stew_bowl', 0xe09d32, 0x6e2b1c, 0x4b8b3b, ['ing_highland_potato', 'ing_steppe_mutton_chop', 'ing_aged_cheddar'], 'saveCon', 1, '绵密奶香土豆泥封盖碎羊肉浓汁，表面烤出金黄焦壳。'],
  ['v19_staple_27_lotus_leaf_cured_meat_sticky_rice', '荷叶腊味糯米鸡', 'soups_hotpots_and_staples', '南洋商埠', 'vessel_bamboo_double_steamer', 11, 1, true, 'steamer_buns', 0x3b6e38, 0xc98842, 0x9e2b22, ['ing_sunken_marsh_wild_rice', 'ing_plump_fowl_thigh', 'ing_smoked_dwarf_bacon'], 'stamina', 12, '干荷叶包裹鸡块腊肠咸蛋黄糯米蒸透，拆叶满室清香。'],
  ['v19_staple_28_claypot_cured_sausage_rice', '砂锅腊味煲仔饭', 'soups_hotpots_and_staples', '灰港下城', 'vessel_earthenware_casserole', 12, 1, true, 'stone_bowl_rice', 0x9c2a22, 0xf5efe4, 0x3b873e, ['ing_sunken_marsh_wild_rice', 'ing_smoked_dwarf_bacon', 'ing_fermented_soy'], 'stamina', 12, '玫瑰腊肠油脂渗入丝苗米饭，沿锅边淋甜豉油铲出脆锅巴。'],
  ['v19_staple_29_golden_sour_beef_vermicelli', '金汤肥牛酸辣粉', 'soups_hotpots_and_staples', '赤岩边镇', 'vessel_blue_white_soup_bowl', 9, 1, true, 'noodle_bowl', 0xd98a1e, 0x8f2e22, 0x3b873e, ['ing_frost_bison_brisket', 'ing_mung_bean_vermicelli', 'ing_pickled_chili'], 'stamina', 10, '酸辣金汤配滑溜红薯粉与肥牛片，炸黄豆酥脆提香。'],
  ['v19_staple_30_pork_cabbage_boiled_dumplings', '手工猪肉白菜水饺', 'soups_hotpots_and_staples', '向阳农庄', 'vessel_gilded_porcelain_dinner_plate', 6, 1, true, 'steamer_buns', 0xf7f4eb, 0xe8dcc4, 0x3b873e, ['ing_goldensheaf_flour', 'ing_wild_boar_ribs', 'ing_sweet_cabbage'], 'heal', 8, '现擀筋道面皮包入鲜甜霜打白菜猪肉馅，蘸陈醋辣油暖心。'],
  ['v19_staple_31_pan_fried_beef_carrot_patties', '牛肉胡萝卜馅饼', 'soups_hotpots_and_staples', '北境关城', 'vessel_wicker_bread_basket', 7, 1, true, 'flatbread_board', 0xc9832c, 0x7a2e1e, 0xe67e22, ['ing_goldensheaf_flour', 'ing_frost_bison_brisket', 'ing_sweet_carrot'], 'tempHp', 7, '两面烙得金黄酥脆的薄皮大馅饼，牛肉胡萝卜汁水滚烫。'],
  ['v19_staple_32_garlic_herb_butter_baguette_basket', '黄油蒜香法棍切片篮', 'soups_hotpots_and_staples', '日耀庄园', 'vessel_wicker_bread_basket', 5, 1, true, 'bread_basket', 0xd99b38, 0xf5e39e, 0x3b873e, ['ing_goldensheaf_flour', 'ing_fresh_cream_butter', 'ing_sweet_onion_garlic'], 'tempHp', 5, '麦香法棍斜切涂满香草蒜蓉黄油烘脆，配浓汤绝配。'],
  ['v19_staple_33_walnut_rye_sourdough_basket', '核桃黑麦酸种面包篮', 'soups_hotpots_and_staples', '铜砧山城', 'vessel_wicker_bread_basket', 6, 1, false, 'bread_basket', 0x7a4e2d, 0xd9c29e, 0xf2d26b, ['ing_goldensheaf_flour', 'ing_walnut_kernels', 'ing_fresh_cream_butter'], 'saveCon', 1, '外皮坚韧麦香深沉的酸种黑面包，嵌满香脆核桃仁。'],
  ['v19_staple_34_creamy_spinach_beef_lasagna', '奶油菠菜肉酱千层面', 'soups_hotpots_and_staples', '晨辉王都', 'vessel_earthenware_casserole', 16, 2, true, 'roast_slab', 0xd98324, 0xc93420, 0x377a37, ['ing_goldensheaf_flour', 'ing_frost_bison_brisket', 'ing_aged_cheddar'], 'tempHp', 10, '层层宽面夹着番茄牛肉酱、白酱菠菜与厚厚焦香拉丝芝士。'],
  ['v19_staple_35_baked_beef_curry_rice', '芝士咖喱牛肉焗饭', 'soups_hotpots_and_staples', '南洋商埠', 'vessel_earthenware_casserole', 14, 2, true, 'stone_bowl_rice', 0xe8a82e, 0x9e561e, 0x3b873e, ['ing_sunken_marsh_wild_rice', 'ing_frost_bison_brisket', 'ing_golden_curry_spice'], 'stamina', 12, '浓香咖喱牛腩盖饭铺满马苏里拉芝士烤至金黄微焦。'],
  ['v19_staple_36_shredded_chicken_cold_soba', '鸡丝麻酱凉拌荞麦面', 'soups_hotpots_and_staples', '翠峡水镇', 'vessel_oak_salad_bowl_with_spoon', 8, 1, false, 'noodle_bowl', 0x9e8c73, 0xf0e4ce, 0x3b873e, ['ing_buckwheat_flour', 'ing_plump_fowl_thigh', 'ing_sesame_paste'], 'ranged', 1, '冰镇荞麦面铺手撕嫩鸡丝与黄瓜丝，浓香麻酱消暑爽口。'],
  ['v19_staple_37_harbor_seafood_congee_casserole', '砂锅生滚海鲜粥', 'soups_hotpots_and_staples', '灰港主城', 'vessel_earthenware_casserole', 14, 2, true, 'stew_bowl', 0xf7f5f0, 0xe35832, 0x3b873e, ['ing_sunken_marsh_wild_rice', 'ing_blue_claw_prawn', 'ing_snow_crab_leg'], 'heal', 12, '米粒熬至开花绵绸，出锅前滚入鲜虾膏蟹与姜丝干贝。'],
  ['v19_staple_38_ham_cheese_croissant_sandwich', '火腿芝士可颂三明治', 'soups_hotpots_and_staples', '晨辉王都', 'vessel_wicker_bread_basket', 9, 1, true, 'bread_basket', 0xd9922e, 0xd95f59, 0xf2c94c, ['ing_goldensheaf_flour', 'ing_smoked_dwarf_bacon', 'ing_aged_cheddar'], 'stamina', 9, '蜂巢起酥黄油牛角包夹入烟熏火腿片与半融车达芝士。'],
  ['v19_staple_39_steppe_milk_tea_roasted_millet', '草原奶茶泡炒米钵', 'soups_hotpots_and_staples', '敕勒草原', 'vessel_blue_white_soup_bowl', 6, 1, true, 'stew_bowl', 0xd9be96, 0xb87e38, 0xf2dfa8, ['ing_roasted_millet', 'ing_fresh_cream_butter', 'ing_brick_tea'], 'saveCon', 1, '滚烫咸香砖茶鲜奶冲入焦香黄炒米与奶皮子，牧民御寒早点。'],
  ['v19_staple_40_crispy_chive_egg_pockets', '脆皮韭菜鸡蛋盒子', 'soups_hotpots_and_staples', '向阳农庄', 'vessel_lotus_leaf_bamboo_basket', 5, 1, true, 'flatbread_board', 0xd69d3e, 0x3b873e, 0xf2cf52, ['ing_goldensheaf_flour', 'ing_spring_chives', 'ing_farm_eggs'], 'heal', 6, '月牙薄饼干烙出金黄虎皮斑，内裹鲜韭炒蛋与虾皮粉丝。'],
  ['v19_staple_41_steamed_honey_char_siu_buns', '竹笼蚝皇叉烧包', 'soups_hotpots_and_staples', '海港茶楼', 'vessel_bamboo_double_steamer', 8, 1, true, 'steamer_buns', 0xfaf7f0, 0x9e2b1e, 0xf2e3c6, ['ing_goldensheaf_flour', 'ing_wild_boar_ribs', 'ing_wildflower_honey'], 'heal', 8, '雪白开花松软包子露出红亮蜜汁叉烧芡馅，甜咸宣软。'],
  ['v19_staple_42_stone_bowl_seafood_soybean_stew', '石锅海鲜大酱汤', 'soups_hotpots_and_staples', '东海群岛', 'vessel_granite_bibimbap_stone_bowl', 11, 1, true, 'stew_bowl', 0xa85824, 0xf2eadc, 0x3b873e, ['ing_harbor_clams', 'ing_spring_water_tofu', 'ing_fermented_soy'], 'saveCon', 1, '沸腾石钵翻滚花蛤虾仁西葫芦与嫩豆腐，酱香浓郁配饭神品。'],
  ['v19_staple_43_bolognese_pappardelle', '慢熬番茄肉酱宽面', 'soups_hotpots_and_staples', '日耀庄园', 'vessel_gilded_porcelain_dinner_plate', 13, 2, true, 'noodle_bowl', 0xb83420, 0xebca78, 0xf7f3e8, ['ing_goldensheaf_flour', 'ing_frost_bison_brisket', 'ing_sun_ripe_tomato'], 'tempHp', 8, '牛猪双肉配红酒番茄慢熬三小时浓酱，刨满帕玛森雪花干酪。'],
  ['v19_staple_44_sizzling_beef_black_pepper_udon', '铁板黑椒牛柳炒乌冬', 'soups_hotpots_and_staples', '海港夜市', 'vessel_cast_iron_sizzle_skillet', 11, 1, true, 'noodle_bowl', 0x8f4e26, 0xebe0cc, 0x4b8b3b, ['ing_goldensheaf_flour', 'ing_frost_bison_brisket', 'ing_crushed_black_pepper'], 'stamina', 11, '粗圆弹滑乌冬面吸满黑椒洋葱酱汁，与嫩牛柳在铁板上滋响。'],
  ['v19_staple_45_royal_chicken_consomme_wontons', '王都金丝鸡汤云吞', 'soups_hotpots_and_staples', '晨辉王都', 'vessel_blue_white_soup_bowl', 16, 2, true, 'stew_bowl', 0xf2d479, 0xfaf5eb, 0x3b873e, ['ing_goldensheaf_flour', 'ing_plump_fowl_thigh', 'ing_blue_claw_prawn'], 'heal', 13, '清澈见底的老鸡火腿高汤中浮着金鱼尾薄皮鲜虾云吞与蛋皮丝。']
];

// ---- D. 烘焙甜点、冷盘小菜与风味小吃 (80 Dishes) ----
const RAW_DESSERTS_COLDCUTS_AND_SNACKS_80 = [
  ['v19_snack_01_cinnamon_caramel_apple_pie', '肉桂焦糖苹果派', 'desserts_coldcuts_and_snacks', '金穗平原', 'vessel_gilded_porcelain_dinner_plate', 9, 1, true, 'dessert_tart', 0xd68f32, 0xe8be68, 0x7a3e1c, ['ing_orchard_apple', 'ing_goldensheaf_flour', 'ing_cinnamon_bark'], 'morale', 1, '编织酥皮下满是肉桂焦糖软糯苹果丁，温热香甜治愈人心。'],
  ['v19_snack_02_wild_blueberry_cheese_tart', '野蓝莓乳酪塔', 'desserts_coldcuts_and_snacks', '迷雾林地', 'vessel_three_tier_silver_dessert_stand', 14, 2, false, 'tiered_sweets', 0x362f6b, 0xf7f2e4, 0xd9a148, ['ing_wild_blueberry', 'ing_fresh_cream_butter', 'ing_goldensheaf_flour'], 'saveWis', 1, '爆浆紫蓝莓铺满丝滑微酸奶油乳酪芯，黄油塔底酥脆。'],
  ['v19_snack_03_honey_butter_waffle_stack', '多层蜂蜜华夫饼', 'desserts_coldcuts_and_snacks', '向阳农庄', 'vessel_gilded_porcelain_dinner_plate', 8, 1, true, 'dessert_tart', 0xd99432, 0xf5dc78, 0xe03e2d, ['ing_goldensheaf_flour', 'ing_wildflower_honey', 'ing_fresh_cream_butter'], 'stamina', 9, '三层方格酥软华夫顶着融化黄油球，金黄百花蜜顺格流淌。'],
  ['v19_snack_04_strawberry_cream_mille_feuille', '草莓奶油千层酥', 'desserts_coldcuts_and_snacks', '晨辉王都', 'vessel_three_tier_silver_dessert_stand', 18, 2, false, 'tiered_sweets', 0xd93238, 0xfcf9f2, 0xd6963c, ['ing_fresh_strawberry', 'ing_fresh_cream_butter', 'ing_goldensheaf_flour'], 'morale', 2, '焦糖薄脆千层酥皮夹入香草外交官奶油与鲜红草莓。'],
  ['v19_snack_05_osmanthus_glutinous_rice_cake', '桂花糯米糕', 'desserts_coldcuts_and_snacks', '翠峡水镇', 'vessel_lotus_leaf_bamboo_basket', 5, 1, true, 'steamer_buns', 0xfaf7f0, 0xf2c12e, 0x3b873e, ['ing_sunken_marsh_wild_rice', 'ing_gold_osmanthus', 'ing_wildflower_honey'], 'heal', 6, '雪白软糯方糕淋满金桂花蜜糖桂酱，清甜不粘牙。'],
  ['v19_snack_06_aged_cheddar_ham_charcuterie', '陈年车达奶酪火腿冷切拼盘', 'desserts_coldcuts_and_snacks', '日耀庄园', 'vessel_walnut_charcuterie_board', 22, 3, false, 'cold_cuts', 0xb8382c, 0xebad32, 0x5c366e, ['ing_aged_cheddar', 'ing_smoked_dwarf_bacon', 'ing_vine_grapes'], 'morale', 2, '橡果火腿薄片、三年陈车达黄酪配紫葡萄坚果，佐红酒绝品。'],
  ['v19_snack_07_pickled_gherkin_olive_dish', '腌黄瓜橄榄佐酒碟', 'desserts_coldcuts_and_snacks', '灰港主城', 'vessel_bronze_footed_compote', 3, 1, false, 'snack_dish', 0x568232, 0x2e2a33, 0xd94826, ['ing_pickled_gherkin', 'ing_green_olives', 'ing_greyhaven_sea_salt'], 'saveCon', 1, '爽脆酸黄瓜与油浸青黑橄榄，一口解尽烈酒油肉之腻。'],
  ['v19_snack_08_marinated_soft_boiled_eggs', '溏心琥珀卤蛋', 'desserts_coldcuts_and_snacks', '水车驿站', 'vessel_blue_white_soup_bowl', 2, 1, false, 'snack_dish', 0x8c4e24, 0xf28d1b, 0xf7f4eb, ['ing_farm_eggs', 'ing_fermented_soy', 'ing_star_anise_spice'], 'heal', 4, '老卤冷浸对半切开的农庄土鸡蛋，橘红流心蛋黄绵密浓香。'],
  ['v19_snack_09_salt_roasted_pine_nuts', '椒盐烤松子', 'desserts_coldcuts_and_snacks', '霜松断崖', 'vessel_lotus_leaf_bamboo_basket', 4, 1, false, 'snack_dish', 0xa86f3c, 0xf2e4c9, 0x3b873e, ['ing_pine_nuts', 'ing_greyhaven_sea_salt', 'ing_crushed_black_pepper'], 'ranged', 1, '高崖红松大松子微盐烘焙开口，油脂清香停不下嘴。'],
  ['v19_snack_10_french_creme_brulee', '法式焦糖布丁', 'desserts_coldcuts_and_snacks', '晨辉王都', 'vessel_gilded_porcelain_dinner_plate', 10, 1, false, 'dessert_tart', 0xc96b1e, 0xf7e6a8, 0xd93238, ['ing_fresh_cream_butter', 'ing_farm_eggs', 'ing_vanilla_bean'], 'morale', 1, '银勺敲碎琥珀脆糖壳，底下香草籽蛋奶冻细腻嫩滑。'],
  ['v19_snack_11_tiramisu_mascarpone_slice', '提拉米苏咖啡慕斯', 'desserts_coldcuts_and_snacks', '白崖海湾', 'vessel_gilded_porcelain_dinner_plate', 14, 2, false, 'dessert_tart', 0x4a2c1d, 0xf5ebd8, 0x73462d, ['ing_fresh_cream_butter', 'ing_roasted_coffee_bean', 'ing_cocoa_powder'], 'saveWis', 1, '朗姆咖啡酒浸手指饼干叠马斯卡彭奶霜，微苦可可粉收尾。'],
  ['v19_snack_12_molten_dark_chocolate_cake', '熔岩黑巧热蛋糕', 'desserts_coldcuts_and_snacks', '晨辉王都', 'vessel_gilded_porcelain_dinner_plate', 15, 2, true, 'dessert_tart', 0x2b1a14, 0x4d281c, 0xfaf7f0, ['ing_cocoa_powder', 'ing_fresh_cream_butter', 'ing_goldensheaf_flour'], 'morale', 2, '切开温热微酥黑巧蛋糕体，浓郁暖热巧克力浆缓缓流淌。'],
  ['v19_snack_13_lemon_meringue_tartlet', '柠檬蛋白霜脆塔', 'desserts_coldcuts_and_snacks', '日耀海岸', 'vessel_three_tier_silver_dessert_stand', 12, 2, false, 'tiered_sweets', 0xf7f5f0, 0xf2d238, 0xc98b38, ['ing_lemon_zest', 'ing_farm_eggs', 'ing_goldensheaf_flour'], 'saveWis', 1, '火枪微炙云朵蛋白霜，包裹清新酸爽的鲜柠檬凝乳。'],
  ['v19_snack_14_pistachio_raspberry_macarons', '开心果覆盆子马卡龙', 'desserts_coldcuts_and_snacks', '晨辉王都', 'vessel_three_tier_silver_dessert_stand', 22, 3, false, 'tiered_sweets', 0x88c468, 0xd9385a, 0xf7f2e8, ['ing_almond_flour', 'ing_pistachio_nuts', 'ing_red_berry_jam'], 'morale', 2, '少女酥胸杏仁圆饼裙边精致，坚果浓香碰撞酸甜树莓。'],
  ['v19_snack_15_honey_fig_prosciutto_platter', '蜂蜜无花果火腿冷盘', 'desserts_coldcuts_and_snacks', '日耀庄园', 'vessel_walnut_charcuterie_board', 17, 2, false, 'cold_cuts', 0x5c2c4d, 0xc94238, 0xe8b948, ['ing_ripe_figs', 'ing_smoked_dwarf_bacon', 'ing_wildflower_honey'], 'morale', 1, '蜜糖紫无花果瓣裹风干生火腿与芝麻菜，淋陈年黑醋。'],
  ['v19_snack_16_smoked_salmon_avocado_salad', '烟熏三文鱼牛油果沙拉', 'desserts_coldcuts_and_snacks', '灰港上城', 'vessel_oak_salad_bowl_with_spoon', 15, 2, false, 'salad_bowl', 0x6ab04c, 0xe86f4a, 0xf5f2e6, ['ing_greyhaven_salmon', 'ing_ripe_avocado', 'ing_garden_greens'], 'ranged', 1, '绵密牛油果块与烟熏红鲑玫瑰卷拌油醋嫩叶，清新健康。'],
  ['v19_snack_17_caesar_grilled_chicken_salad', '凯撒烤鸡脆面包沙拉', 'desserts_coldcuts_and_snacks', '金穗平原', 'vessel_oak_salad_bowl_with_spoon', 11, 1, false, 'salad_bowl', 0x529e3e, 0xd4963e, 0xf7f3e6, ['ing_plump_fowl_thigh', 'ing_garden_greens', 'ing_aged_cheddar'], 'stamina', 9, '罗马生菜裹鳀鱼蒜香凯撒酱，铺炭烤鸡胸、脆吐司丁与干酪片。'],
  ['v19_snack_18_wood_ear_cucumber_cold_dish', '凉拌木耳拍黄瓜碟', 'desserts_coldcuts_and_snacks', '翠峡水镇', 'vessel_blue_white_soup_bowl', 3, 1, false, 'snack_dish', 0x4d9e38, 0x262220, 0xd93224, ['ing_crisp_cucumber', 'ing_wood_ear_fungus', 'ing_sweet_onion_garlic'], 'stamina', 6, '刀拍脆黄瓜与山黑木耳拌蒜泥香醋红油，爽脆开胃。'],
  ['v19_snack_19_five_spice_sliced_beef_coldcut', '五香酱牛肉冷切盘', 'desserts_coldcuts_and_snacks', '北境关城', 'vessel_walnut_charcuterie_board', 12, 1, false, 'cold_cuts', 0x61261a, 0xa86b42, 0x3b873e, ['ing_frost_bison_brisket', 'ing_five_spice_powder', 'ing_fermented_soy'], 'melee', 1, '干切薄片五香牛展肉纹如松花，蘸蒜泥醋汁下酒上品。'],
  ['v19_snack_20_garlic_chili_sliced_pork_rolls', '蒜泥白肉薄切卷', 'desserts_coldcuts_and_snacks', '赤岩边镇', 'vessel_gilded_porcelain_dinner_plate', 10, 1, false, 'cold_cuts', 0xf2e4d8, 0xc92a1e, 0x4b8b3b, ['ing_wild_boar_ribs', 'ing_crisp_cucumber', 'ing_sweet_onion_garlic'], 'saveCon', 1, '透光二刀白肉片卷入清脆黄瓜丝，浇复制甜酱油与蒜泥红油。'],
  ['v19_snack_21_osmanthus_honey_yam_sticks', '蜜汁桂花山药', 'desserts_coldcuts_and_snacks', '沉钟修道院', 'vessel_gilded_porcelain_dinner_plate', 6, 1, false, 'snack_dish', 0xfaf8f5, 0xebc132, 0xd93238, ['ing_iron_rod_yam', 'ing_gold_osmanthus', 'ing_wildflower_honey'], 'heal', 7, '雪白铁棍山药条冰镇脆糯，淋琥珀桂花蜜清雅养胃。'],
  ['v19_snack_22_caramel_spun_sweet_potato', '拔丝红薯金块', 'desserts_coldcuts_and_snacks', '向阳农庄', 'vessel_gilded_porcelain_dinner_plate', 6, 1, true, 'dessert_tart', 0xe68422, 0xf5d46b, 0x262422, ['ing_honey_sweet_potato', 'ing_cane_sugar', 'ing_black_sesame'], 'stamina', 8, '滚烫蜜薯块裹脆亮金糖衣，夹起拉出尺长银丝蘸凉水脆甜。'],
  ['v19_snack_23_crispy_golden_spring_rolls', '酥炸黄金三丝春卷', 'desserts_coldcuts_and_snacks', '海港茶楼', 'vessel_lotus_leaf_bamboo_basket', 6, 1, true, 'skewers_board', 0xdba036, 0xf5e5b8, 0x3b873e, ['ing_goldensheaf_flour', 'ing_wild_boar_ribs', 'ing_bamboo_shoots'], 'ranged', 1, '薄如蝉翼面皮卷冬笋香菇肉丝炸得金脆，蘸喼汁鲜美咔嚓。'],
  ['v19_snack_24_crispy_fermented_stinky_tofu', '椒盐脆皮臭豆腐', 'desserts_coldcuts_and_snacks', '海港夜市', 'vessel_blue_white_soup_bowl', 4, 1, true, 'snack_dish', 0x2b2724, 0xd93824, 0x3b873e, ['ing_spring_water_tofu', 'ing_crimson_chili', 'ing_wild_scallion'], 'saveCon', 1, '墨黑酥壳戳破灌入蒜汁酸豆角辣汤，闻着微臭吃着奇香。'],
  ['v19_snack_25_charcoal_honey_chestnuts', '炭烤蜂蜜糖炒栗子', 'desserts_coldcuts_and_snacks', '迷雾林地', 'vessel_lotus_leaf_bamboo_basket', 5, 1, true, 'snack_dish', 0x633219, 0xf2c852, 0x9e5e2b, ['ing_autumn_chestnut', 'ing_wildflower_honey', 'ing_cane_sugar'], 'stamina', 7, '黑砂炒至笑口微裂的油亮山栗，剥壳金黄粉糯甘甜。'],
  ['v19_snack_26_frosted_almond_biscotti', '糖霜扁桃仁脆饼', 'desserts_coldcuts_and_snacks', '日耀庄园', 'vessel_wicker_bread_basket', 6, 1, false, 'bread_basket', 0xc98f4b, 0xf7f3eb, 0x8c582b, ['ing_goldensheaf_flour', 'ing_almond_flour', 'ing_wildflower_honey'], 'stamina', 8, '二次烘烤的香脆杏仁长饼，耐储存且最宜浸甜酒或热咖啡。'],
  ['v19_snack_27_matcha_azuki_crepe_cake', '抹茶红豆千层蛋糕', 'desserts_coldcuts_and_snacks', '东海群岛', 'vessel_gilded_porcelain_dinner_plate', 15, 2, false, 'dessert_tart', 0x5c8f38, 0xf7f5ed, 0x6b2428, ['ing_matcha_powder', 'ing_fresh_cream_butter', 'ing_red_azuki_bean'], 'saveWis', 1, '二十层翠绿宇治茶薄饼叠蜜红豆鲜奶油，茶韵回甘微苦不腻。'],
  ['v19_snack_28_salted_caramel_profiterole_tower', '焦糖海盐泡芙塔', 'desserts_coldcuts_and_snacks', '晨辉王都', 'vessel_three_tier_silver_dessert_stand', 26, 3, false, 'tiered_sweets', 0xc97b2c, 0x9e4e1c, 0xfaf5eb, ['ing_goldensheaf_flour', 'ing_fresh_cream_butter', 'ing_greyhaven_sea_salt'], 'morale', 2, '冰凉卡仕达小泡芙用海盐焦糖垒成金字塔，甜咸酥滑。'],
  ['v19_snack_29_butter_shortbread_tea_assortment', '黄油曲奇下午茶拼盘', 'desserts_coldcuts_and_snacks', '向阳农庄', 'vessel_three_tier_silver_dessert_stand', 12, 1, false, 'tiered_sweets', 0xe8bc66, 0x613b24, 0xd93838, ['ing_goldensheaf_flour', 'ing_fresh_cream_butter', 'ing_cocoa_powder'], 'morale', 1, '挤花发酵黄油酥曲奇与果酱夹心饼，奶香浓郁酥松化口。'],
  ['v19_snack_30_black_forest_cherry_cake', '黑森林樱桃奶油蛋糕', 'desserts_coldcuts_and_snacks', '银望高地', 'vessel_gilded_porcelain_dinner_plate', 16, 2, false, 'dessert_tart', 0x2e1c17, 0xfaf7f2, 0xa81c28, ['ing_cocoa_powder', 'ing_black_cherry', 'ing_fresh_cream_butter'], 'morale', 2, '樱桃白兰地酒渍黑樱桃藏于巧克力屑与雪白鲜奶油之间。'],
  ['v19_snack_31_earl_grey_scones_clotted_cream', '伯爵茶司康配凝脂奶油', 'desserts_coldcuts_and_snacks', '晨辉王都', 'vessel_three_tier_silver_dessert_stand', 13, 2, true, 'tiered_sweets', 0xd6a35c, 0xfcfaf2, 0xc92832, ['ing_goldensheaf_flour', 'ing_fresh_cream_butter', 'ing_black_tea_leaves'], 'saveWis', 1, '佛手柑茶香温热司康掰开，厚抹凝脂奶油与树莓果酱。'],
  ['v19_snack_32_mango_coconut_sago_bowl', '芒果椰浆西米露', 'desserts_coldcuts_and_snacks', '南洋商埠', 'vessel_blue_white_soup_bowl', 8, 1, false, 'stew_bowl', 0xf5f2eb, 0xf2a81d, 0xe8d8b5, ['ing_ripe_mango', 'ing_coconut_milk', 'ing_tapioca_pearls'], 'heal', 7, '冰凉浓醇椰奶浮满晶莹西米与大块吕宋甜芒，果香扑鼻。'],
  ['v19_snack_33_chilled_pomelo_mango_nectar', '冰镇杨枝甘露碗', 'desserts_coldcuts_and_snacks', '南洋商埠', 'vessel_blue_white_soup_bowl', 10, 1, false, 'stew_bowl', 0xf2b024, 0xf7f5f0, 0xe34d42, ['ing_ripe_mango', 'ing_red_pomelo', 'ing_coconut_milk'], 'saveWis', 1, '香浓芒果汁融椰浆，红西柚粒微酸爆汁清凉消暑。'],
  ['v19_snack_34_red_wine_poached_spiced_pear', '红酒炖香梨甜盅', 'desserts_coldcuts_and_snacks', '日耀庄园', 'vessel_bronze_footed_compote', 14, 2, true, 'dessert_tart', 0x7a1c2e, 0x4a121d, 0xd99b38, ['ing_orchard_pear', 'ing_crimson_wine', 'ing_cinnamon_bark'], 'morale', 1, '整颗雪梨在肉桂丁香干红中慢浸成宝石红，清润醉人。'],
  ['v19_snack_35_walnut_fudge_brownie_squares', '核桃浓巧布朗尼方糕', 'desserts_coldcuts_and_snacks', '铜砧山城', 'vessel_walnut_charcuterie_board', 9, 1, false, 'dessert_tart', 0x331d16, 0xb88b58, 0xf7f2e8, ['ing_cocoa_powder', 'ing_walnut_kernels', 'ing_fresh_cream_butter'], 'stamina', 9, '扎实湿润重黑巧方糕嵌满烘脆核桃仁，能量充沛耐饥。'],
  ['v19_snack_36_parma_ham_cantaloupe_platter', '帕尔玛火腿蜜瓜盘', 'desserts_coldcuts_and_snacks', '白崖海湾', 'vessel_gilded_porcelain_dinner_plate', 16, 2, false, 'cold_cuts', 0xf29f4b, 0xc9423a, 0x4b8b3b, ['ing_smoked_dwarf_bacon', 'ing_sweet_melon', 'ing_mint_leaf'], 'morale', 1, '咸香柔嫩风干火腿披在多汁冰镇蜜瓜角上，咸甜天作之合。'],
  ['v19_snack_37_brie_cheese_fig_walnut_board', '布里奶酪坚果冷盘', 'desserts_coldcuts_and_snacks', '日耀庄园', 'vessel_walnut_charcuterie_board', 22, 3, false, 'cold_cuts', 0xf5efe0, 0xa87644, 0x7a2438, ['ing_brie_cheese', 'ing_walnut_kernels', 'ing_wildflower_honey'], 'morale', 2, '白霉软芯布里乳酪切角流心，配核桃蔓越莓干与薄脆饼。'],
  ['v19_snack_38_sausage_gherkin_beer_platter', '德式香肠酸黄瓜冷拼', 'desserts_coldcuts_and_snacks', '铁炉堡垒', 'vessel_walnut_charcuterie_board', 15, 2, true, 'cold_cuts', 0x9e3a26, 0xd49e52, 0x568232, ['ing_wild_boar_ribs', 'ing_pickled_gherkin', 'ing_mustard_seed'], 'saveCon', 1, '脆皮芝士肠、白肠与烟熏红肠切片，蘸粗粒黄芥末配扎啤。'],
  ['v19_snack_39_spicy_marinated_duck_tongues', '香辣卤鸭舌佐酒碟', 'desserts_coldcuts_and_snacks', '翠峡水镇', 'vessel_blue_white_soup_bowl', 11, 1, false, 'snack_dish', 0x73321e, 0xc93824, 0x3b873e, ['ing_plump_fowl_thigh', 'ing_crimson_chili', 'ing_star_anise_spice'], 'ranged', 1, '酱香微麻的脆嫩卤鸭舌根根入味，酒客闲聊消磨良伴。'],
  ['v19_snack_40_salted_edamame_peanut_duo', '盐水毛豆花生拼碟', 'desserts_coldcuts_and_snacks', '水车驿站', 'vessel_lotus_leaf_bamboo_basket', 2, 1, false, 'snack_dish', 0x5ea83c, 0xc99c68, 0x7a3e24, ['ing_green_edamame', 'ing_shelled_peanuts', 'ing_star_anise_spice'], 'stamina', 5, '八角桂皮盐水煮毛豆与大花生，清爽咸鲜路边茶摊必备。'],
  ['v19_snack_41_crispy_mozzarella_sticks', '脆炸拉丝芝士条', 'desserts_coldcuts_and_snacks', '灰港船坞', 'vessel_wicker_bread_basket', 8, 1, true, 'skewers_board', 0xd68f2e, 0xfaf5e6, 0xc93224, ['ing_aged_cheddar', 'ing_goldensheaf_flour', 'ing_sun_ripe_tomato'], 'tempHp', 6, '金脆面包糠外壳咬开拉出尺长热奶酪丝，蘸意式番茄红酱。'],
  ['v19_snack_42_garlic_herb_stuffed_mushroom_caps', '蒜香芝士烤蘑菇盏', 'desserts_coldcuts_and_snacks', '迷雾林地', 'vessel_cast_iron_sizzle_skillet', 9, 1, true, 'shellfish_plate', 0x6b4e38, 0xe8c458, 0x3b873e, ['ing_myconid_glow_morel', 'ing_sweet_onion_garlic', 'ing_aged_cheddar'], 'saveWis', 1, '圆润口蘑伞托满蒜蓉培根芝士烘烤，蘑菇鲜汁蓄满小盏。'],
  ['v19_snack_43_bacon_enoki_mushroom_skewers', '培根卷金针菇串', 'desserts_coldcuts_and_snacks', '海港夜市', 'vessel_walnut_charcuterie_board', 6, 1, true, 'skewers_board', 0xa83828, 0xf2ead5, 0x3b873e, ['ing_smoked_dwarf_bacon', 'ing_myconid_glow_morel', 'ing_fermented_soy'], 'stamina', 7, '焦香烟熏培根吸进甜辣烧烤汁，内里金针菇爽脆多汁。'],
  ['v19_snack_44_honey_roasted_pumpkin_salad', '蜂蜜烤南瓜坚果沙拉钵', 'desserts_coldcuts_and_snacks', '向阳农庄', 'vessel_oak_salad_bowl_with_spoon', 9, 1, false, 'salad_bowl', 0xeb8c24, 0x4d9438, 0xf5efe6, ['ing_pumpkin_puree', 'ing_garden_greens', 'ing_wildflower_honey'], 'heal', 8, '焦边甜糯烤南瓜块配羽衣甘蓝、山羊奶酪碎与蜂蜜芥末汁。'],
  ['v19_snack_45_greek_feta_tomato_olive_salad', '白崖羊奶酪番茄沙拉', 'desserts_coldcuts_and_snacks', '白崖海湾', 'vessel_oak_salad_bowl_with_spoon', 10, 1, false, 'salad_bowl', 0xd93426, 0xfaf7f2, 0x3f7a32, ['ing_sun_ripe_tomato', 'ing_crisp_cucumber', 'ing_green_olives'], 'saveCon', 1, '红熟番茄脆黄瓜黑橄榄淋初榨橄榄油，顶覆咸香白羊酪砖。'],
  ['v19_snack_46_sour_spicy_lemon_chicken_feet', '酸辣柠檬无骨鸡爪', 'desserts_coldcuts_and_snacks', '南洋商埠', 'vessel_blue_white_soup_bowl', 9, 1, false, 'snack_dish', 0xebd9c3, 0xf2d238, 0xd92e1e, ['ing_plump_fowl_thigh', 'ing_lemon_zest', 'ing_crimson_chili'], 'ranged', 1, '冰镇去骨凤爪浸满青黄柠檬百香果酸辣汁，脆爽筋道。'],
  ['v19_snack_47_sesame_chili_jellyfish_salad', '芝麻红油拌海蜇头', 'desserts_coldcuts_and_snacks', '灰港主城', 'vessel_blue_white_soup_bowl', 11, 1, false, 'snack_dish', 0xc97638, 0x4d9e38, 0xf5ebd8, ['ing_crystal_jellyfish', 'ing_crisp_cucumber', 'ing_sesame_oil'], 'ranged', 1, '琥珀色厚脆海蜇头拌陈醋香油白芝麻，嘎嘣清脆。'],
  ['v19_snack_48_osmanthus_fermented_rice_dumplings', '桂花酒酿小圆子', 'desserts_coldcuts_and_snacks', '翠峡水镇', 'vessel_blue_white_soup_bowl', 5, 1, true, 'stew_bowl', 0xfaf7f0, 0xf2c94c, 0xd99b26, ['ing_sunken_marsh_wild_rice', 'ing_sweet_rice_wine', 'ing_gold_osmanthus'], 'heal', 6, '清甜微醺米酒冲开蛋花与软糯小汤圆，撒满干桂花暖胃。'],
  ['v19_snack_49_chilled_almond_tofu_pudding', '冰酪杏仁豆腐盏', 'desserts_coldcuts_and_snacks', '沉钟修道院', 'vessel_blue_white_soup_bowl', 6, 1, false, 'snack_dish', 0xfcfbf7, 0xf2be38, 0xc92a2a, ['ing_almond_flour', 'ing_fresh_cream_butter', 'ing_gold_osmanthus'], 'saveWis', 1, '南杏现磨凝成洁白滑嫩冰酪，淋糖桂花与枸杞清润沁心。'],
  ['v19_snack_50_crispy_fried_fresh_milk_bricks', '脆皮鲜奶炸方砖', 'desserts_coldcuts_and_snacks', '海港茶楼', 'vessel_gilded_porcelain_dinner_plate', 7, 1, true, 'dessert_tart', 0xe3a338, 0xfcfaf5, 0xf2d26b, ['ing_fresh_cream_butter', 'ing_goldensheaf_flour', 'ing_cane_sugar'], 'morale', 1, '金黄薄脆外壳包裹滚烫丝滑鲜奶冻芯，外酥里嫩奶香十足。'],
  ['v19_snack_51_brown_sugar_ciba_soybean', '红糖糍粑配黄豆粉', 'desserts_coldcuts_and_snacks', '赤岩边镇', 'vessel_walnut_charcuterie_board', 6, 1, true, 'dessert_tart', 0xd99e48, 0x5c2214, 0xe8d08c, ['ing_sunken_marsh_wild_rice', 'ing_brown_sugar', 'ing_roasted_soy_flour'], 'stamina', 8, '外酥内糯热糯米条裹满炒黄豆粉，浇浓稠古法黑红糖浆。'],
  ['v19_snack_52_salted_yolk_lotus_pastry', '蛋黄酥皮莲蓉饼', 'desserts_coldcuts_and_snacks', '翠峡水镇', 'vessel_lotus_leaf_bamboo_basket', 8, 1, false, 'tiered_sweets', 0xdfa23e, 0xeb7b1e, 0x262422, ['ing_goldensheaf_flour', 'ing_lotus_seed_paste', 'ing_salted_duck_yolk'], 'morale', 1, '层层起酥圆饼包裹清甜白莲蓉与起沙流油咸鸭蛋黄。'],
  ['v19_snack_53_chilled_mung_bean_cakes', '绿豆冰糕四色碟', 'desserts_coldcuts_and_snacks', '水车驿站', 'vessel_gilded_porcelain_dinner_plate', 5, 1, false, 'tiered_sweets', 0xd8e08e, 0x6b282c, 0x5c8f38, ['ing_mung_bean_flour', 'ing_fresh_cream_butter', 'ing_red_azuki_bean'], 'saveWis', 1, '脱皮绿豆细筛压模印出祥云花纹，入口即化清凉微甜。'],
  ['v19_snack_54_blueberry_new_york_cheesecake', '蓝莓重芝士蛋糕', 'desserts_coldcuts_and_snacks', '晨辉王都', 'vessel_gilded_porcelain_dinner_plate', 14, 2, false, 'dessert_tart', 0xf2df9e, 0x3b2c6e, 0xb87e3c, ['ing_fresh_cream_butter', 'ing_wild_blueberry', 'ing_goldensheaf_flour'], 'morale', 1, '醇厚绵密水浴烤重乳酪切角，淋果肉饱满的野蓝莓果酱。'],
  ['v19_snack_55_caramel_banana_crepe', '焦糖香蕉法式可丽饼', 'desserts_coldcuts_and_snacks', '白崖海湾', 'vessel_gilded_porcelain_dinner_plate', 9, 1, true, 'flatbread_board', 0xe6b55c, 0xc97324, 0xfaf7f0, ['ing_goldensheaf_flour', 'ing_ripe_banana', 'ing_fresh_cream_butter'], 'stamina', 8, '黄油煎薄软饼折扇裹住焦糖煎甜蕉与鲜奶油球。'],
  ['v19_snack_56_vanilla_gelato_rum_raisin', '朗姆葡萄香草冰酪球', 'desserts_coldcuts_and_snacks', '南洋商埠', 'vessel_bronze_footed_compote', 10, 1, false, 'dessert_tart', 0xfaf5e4, 0x522a24, 0x3b873e, ['ing_fresh_cream_butter', 'ing_vine_grapes', 'ing_dark_rum'], 'morale', 1, '高足铜盏盛双球香草籽手工冰淇淋，缀满酒香葡萄干。'],
  ['v19_snack_57_seaweed_pork_floss_puff', '海苔肉松奶油小贝', 'desserts_coldcuts_and_snacks', '向阳农庄', 'vessel_wicker_bread_basket', 6, 1, false, 'bread_basket', 0xc98f48, 0x263d29, 0xf7f2e6, ['ing_goldensheaf_flour', 'ing_wild_boar_ribs', 'ing_dried_seaweed'], 'stamina', 7, '松软戚风圆糕抹沙拉酱滚满酥脆海苔肉松，咸甜松软。'],
  ['v19_snack_58_raisin_oatmeal_hearth_scones', '葡萄干燕麦粗粮司康', 'desserts_coldcuts_and_snacks', '金穗平原', 'vessel_wicker_bread_basket', 5, 1, true, 'bread_basket', 0xb8864c, 0x4d282e, 0xf2dfa8, ['ing_rolled_oats', 'ing_vine_grapes', 'ing_fresh_cream_butter'], 'stamina', 8, '烘焙燕麦片与甜葡萄干揉入黄油司康，饱腹感极强。'],
  ['v19_snack_59_honey_butter_grilled_corn', '蜂蜜黄油炭烤甜玉米', 'desserts_coldcuts_and_snacks', '向阳农庄', 'vessel_walnut_charcuterie_board', 4, 1, true, 'skewers_board', 0xf2c42e, 0xc9761e, 0x4b8b3b, ['ing_sweet_corn', 'ing_fresh_cream_butter', 'ing_wildflower_honey'], 'stamina', 7, '饱满水果玉米刷蜂蜜黄油炭烤微焦，颗粒爆汁清甜。'],
  ['v19_snack_60_crispy_beer_onion_rings', '酥脆麦酒炸洋葱圈篮', 'desserts_coldcuts_and_snacks', '灰港船坞', 'vessel_wicker_bread_basket', 6, 1, true, 'bread_basket', 0xd9942e, 0xf7f2e6, 0xc93824, ['ing_sweet_onion_garlic', 'ing_goldensheaf_flour', 'ing_copperanvil_dark_ale'], 'tempHp', 5, '甜紫洋葱厚圈裹麦酒脆浆炸至金黄，外酥内甜下酒利器。'],
  ['v19_snack_61_cumin_chili_baby_potatoes', '孜然铁板烤小土豆碟', 'desserts_coldcuts_and_snacks', '碎石峡谷', 'vessel_cast_iron_sizzle_skillet', 5, 1, true, 'steak_skillet', 0xc98328, 0xe8c96b, 0x3b873e, ['ing_highland_potato', 'ing_steppe_cumin_spice', 'ing_wild_scallion'], 'stamina', 7, '高山小黄土豆压扁煎出焦脆锅巴皮，撒满孜然辣椒葱花。'],
  ['v19_snack_62_century_egg_silken_tofu', '凉拌皮蛋嫩豆腐', 'desserts_coldcuts_and_snacks', '翠峡水镇', 'vessel_blue_white_soup_bowl', 4, 1, false, 'snack_dish', 0xf7f5f0, 0x2e2a24, 0xc92e1e, ['ing_spring_water_tofu', 'ing_preserved_egg', 'ing_wild_scallion'], 'saveWis', 1, '冰凉内酯嫩豆腐铺松花溏心皮蛋角，淋姜蒜陈醋麻油。'],
  ['v19_snack_63_pickled_pepper_chicken_claws', '泡椒野山椒凤爪碟', 'desserts_coldcuts_and_snacks', '赤岩边镇', 'vessel_blue_white_soup_bowl', 7, 1, false, 'snack_dish', 0xf2ece1, 0xd93224, 0x568232, ['ing_plump_fowl_thigh', 'ing_pickled_chili', 'ing_ginger_root'], 'ranged', 1, '老坛野山椒浸渍脆骨白凤爪，酸辣冲鼻清脆带劲。'],
  ['v19_snack_64_herbal_marbled_tea_eggs', '五香红茶大理石纹卤蛋', 'desserts_coldcuts_and_snacks', '水车驿站', 'vessel_lotus_leaf_bamboo_basket', 2, 1, true, 'snack_dish', 0x9e6b3e, 0x5c3419, 0xf2cf52, ['ing_farm_eggs', 'ing_black_tea_leaves', 'ing_star_anise_spice'], 'stamina', 5, '敲裂蛋壳浸入红茶八角卤汁慢煨，蛋白印满琥珀冰裂茶纹。'],
  ['v19_snack_65_amber_honey_glazed_walnuts', '琥珀芝麻脆核桃仁', 'desserts_coldcuts_and_snacks', '沉钟修道院', 'vessel_bronze_footed_compote', 7, 1, false, 'snack_dish', 0xa8581e, 0xf5e5c6, 0xf7f5f0, ['ing_walnut_kernels', 'ing_wildflower_honey', 'ing_white_sesame'], 'saveWis', 1, '山核桃仁裹薄脆晶亮蜂蜜糖衣撒白芝麻，香甜酥脆补脑。'],
  ['v19_snack_66_spiced_crunchy_broad_beans', '怪味酥脆蚕豆花生碟', 'desserts_coldcuts_and_snacks', '灰港下城', 'vessel_lotus_leaf_bamboo_basket', 3, 1, false, 'snack_dish', 0xb86828, 0xd93824, 0xe8c468, ['ing_broad_beans', 'ing_shelled_peanuts', 'ing_crimson_chili'], 'stamina', 5, '甜咸麻辣五味俱全的开花脆蚕豆，配粗陶麦酒百吃不厌。'],
  ['v19_snack_67_smoked_duck_orange_arugula_salad', '烟熏鸭胸鲜橙沙拉', 'desserts_coldcuts_and_snacks', '日耀庄园', 'vessel_oak_salad_bowl_with_spoon', 15, 2, false, 'salad_bowl', 0x4d9438, 0xa8382c, 0xf29f24, ['ing_plump_fowl_thigh', 'ing_sweet_orange', 'ing_garden_greens'], 'ranged', 1, '粉嫩烟熏鸭胸片配甜橙果肉与苦苣，柑橘油醋汁清爽怡人。'],
  ['v19_snack_68_orchard_apple_walnut_salad', '果园苹果核桃田园沙拉', 'desserts_coldcuts_and_snacks', '金穗平原', 'vessel_oak_salad_bowl_with_spoon', 8, 1, false, 'salad_bowl', 0x5ca33e, 0xd93832, 0xa87642, ['ing_orchard_apple', 'ing_walnut_kernels', 'ing_garden_greens'], 'heal', 7, '红苹果薄片、烤核桃与蔓越莓干拌酸奶酱，脆甜开胃。'],
  ['v19_snack_69_raspberry_dark_ganache_tart', '树莓黑巧甘纳许塔', 'desserts_coldcuts_and_snacks', '晨辉王都', 'vessel_three_tier_silver_dessert_stand', 16, 2, false, 'tiered_sweets', 0x2e1a14, 0xd92848, 0x3b873e, ['ing_cocoa_powder', 'ing_red_berry_jam', 'ing_fresh_cream_butter'], 'morale', 2, '可可酥塔盛满丝滑黑巧甘纳许，镶满鲜红酸甜树莓果粒。'],
  ['v19_snack_70_peach_oolong_jelly_mousse', '蜜桃乌龙茶冻慕斯', 'desserts_coldcuts_and_snacks', '翠峡水镇', 'vessel_gilded_porcelain_dinner_plate', 13, 2, false, 'dessert_tart', 0xf5c8c2, 0xd98f38, 0xfaf7f2, ['ing_ripe_peach', 'ing_oolong_tea_leaves', 'ing_fresh_cream_butter'], 'saveWis', 1, '粉嫩水蜜桃奶慕斯顶覆晶莹炭焙乌龙茶冻，果香茶韵交融。'],
  ['v19_snack_71_chestnut_mont_blanc_tart', '秋栗蒙布朗雪山塔', 'desserts_coldcuts_and_snacks', '银望高地', 'vessel_three_tier_silver_dessert_stand', 17, 2, false, 'tiered_sweets', 0x8c5e38, 0xfaf7f2, 0x5e3418, ['ing_autumn_chestnut', 'ing_fresh_cream_butter', 'ing_aged_rum'], 'morale', 2, '朗姆栗子泥挤成绵密细丝覆于蛋白酥芯，顶缀整颗糖渍栗。'],
  ['v19_snack_72_purple_yam_layered_cake', '紫薯山药双色糕', 'desserts_coldcuts_and_snacks', '沉钟修道院', 'vessel_lotus_leaf_bamboo_basket', 6, 1, false, 'tiered_sweets', 0x6e3b85, 0xfaf7f2, 0xf2c438, ['ing_iron_rod_yam', 'ing_purple_sweet_potato', 'ing_wildflower_honey'], 'heal', 7, '天然紫薯泥与白山药叠压成梅花软糕，细腻微甜低脂养身。'],
  ['v19_snack_73_candied_hawthorn_skewer_plate', '冰糖山楂雪球碟', 'desserts_coldcuts_and_snacks', '北境关城', 'vessel_gilded_porcelain_dinner_plate', 4, 1, false, 'snack_dish', 0xc92222, 0xfaf8f5, 0xe8c97a, ['ing_red_hawthorn', 'ing_cane_sugar', 'ing_white_sesame'], 'morale', 1, '霜白糖衣包裹去核红山楂果球，酸甜冰脆消食解腻。'],
  ['v19_snack_74_black_sesame_paste_tangyuan', '石磨黑芝麻糊汤圆碗', 'desserts_coldcuts_and_snacks', '翠峡水镇', 'vessel_blue_white_soup_bowl', 6, 1, true, 'stew_bowl', 0x262426, 0xfaf8f5, 0xd9a13b, ['ing_black_sesame', 'ing_sunken_marsh_wild_rice', 'ing_cane_sugar'], 'heal', 7, '乌亮浓香石磨黑芝麻糊中浮着三颗流沙花生白汤圆。'],
  ['v19_snack_75_smoked_plum_crystal_jelly', '冰镇乌梅桂花凝露', 'desserts_coldcuts_and_snacks', '沙海绿洲', 'vessel_bronze_footed_compote', 6, 1, false, 'snack_dish', 0x4a1e24, 0xf2c94c, 0xf7f5f0, ['ing_smoked_plum', 'ing_gold_osmanthus', 'ing_cane_sugar'], 'stamina', 7, '乌梅甘草陈皮熬汤凝成琥珀凉冻，酷暑行军生津止渴。'],
  ['v19_snack_76_vanilla_custard_dorayaki', '香草卡仕达铜锣烧', 'desserts_coldcuts_and_snacks', '东海群岛', 'vessel_lotus_leaf_bamboo_basket', 6, 1, false, 'dessert_tart', 0xb86d29, 0xf5e29e, 0x6b2428, ['ing_goldensheaf_flour', 'ing_farm_eggs', 'ing_wildflower_honey'], 'morale', 1, '蜂蜜烤软圆饼夹入冰凉香草卡仕达酱与颗粒蜜红豆。'],
  ['v19_snack_77_maple_bacon_pancake_stack', '枫糖脆培根松饼叠', 'desserts_coldcuts_and_snacks', '铁炉堡垒', 'vessel_gilded_porcelain_dinner_plate', 10, 1, true, 'dessert_tart', 0xc98632, 0x9e3224, 0xf2cf5c, ['ing_goldensheaf_flour', 'ing_smoked_dwarf_bacon', 'ing_maple_syrup'], 'stamina', 10, '蓬松热酪乳松饼配焦脆咸培根条，浇满琥珀树枫糖浆。'],
  ['v19_snack_78_parmesan_truffle_fries_basket', '帕玛森松露薯条篮', 'desserts_coldcuts_and_snacks', '灰港上城', 'vessel_wicker_bread_basket', 12, 2, true, 'bread_basket', 0xe0a83b, 0xfaf7f0, 0x3b873e, ['ing_highland_potato', 'ing_starfall_black_truffle', 'ing_aged_cheddar'], 'morale', 1, '现炸金脆粗薯条拌白松露油，撒满欧芹碎与帕玛森干酪绒。'],
  ['v19_snack_79_walking_mushroom_tempura', '酥炸走路菇天妇罗', 'desserts_coldcuts_and_snacks', '地下一层墓廊', 'vessel_lotus_leaf_bamboo_basket', 14, 2, true, 'skewers_board', 0xebd89e, 0xd48e5c, 0x3b873e, ['ing_walking_mushroom', 'ing_goldensheaf_flour', 'ing_greyhaven_sea_salt'], 'stamina', 11, '迷宫鲜摘肥嫩走路菇挂冰水面衣轻炸，薄脆多汁蘸抹茶盐。'],
  ['v19_snack_80_glowing_nectar_slime_terrine', '荧光蜜露史莱姆果冻盏', 'desserts_coldcuts_and_snacks', '地下三层花房', 'vessel_bronze_footed_compote', 18, 2, false, 'dessert_tart', 0x4de6d9, 0xf2a8c4, 0xf5e26b, ['ing_slime_gelatin', 'ing_wildflower_honey', 'ing_lemon_zest'], 'saveWis', 2, '净水史莱姆明胶凝住地下花蜜与果粒，Q弹微光清甜回魔。']
];

// ---- E. 麦酒与啤酒 (18 Drinks) ----
const RAW_ALES_AND_BEERS_18 = [
  ['v19_beer_01_copperanvil_oak_rye_stout', '铜砧橡木桶黑麦世涛啤', 'ales_and_beers', '铜砧山城', 'vessel_iron_hooped_oak_tankard', 6, 1, 6.8, false, 0x241610, 0xf5ebd6, 0x8c5a32, ['ing_roasted_barley', 'ing_rye_malt', 'ing_bitter_hops'], 'courage', 1, '烘烤黑麦赋予浓烈咖啡黑巧香气，绵密奶泡久聚不散。'],
  ['v19_beer_02_dawn_goldensheaf_witbier', '晨辉金穗小麦白啤', 'ales_and_beers', '金穗平原', 'vessel_iron_hooped_oak_tankard', 5, 1, 4.8, false, 0xebc148, 0xfcfaf2, 0xf2a824, ['ing_goldensheaf_wheat', 'ing_orange_peel', 'ing_coriander_seed'], 'stamina', 8, '未过滤金黄云雾酒体透着陈皮芫荽清香，泡沫洁白如云。'],
  ['v19_beer_03_bitter_hop_pale_ale', '苦啤酒花琥珀艾尔', 'ales_and_beers', '水车驿站', 'vessel_iron_hooped_oak_tankard', 4, 1, 5.4, false, 0xc96e1e, 0xfaf5e8, 0x6b8e23, ['ing_pale_malt', 'ing_bitter_hops', 'ing_spring_water'], 'courage', 1, '峡谷野酒花带来松针柑橘爽利苦度，麦芽回甘干净利落。'],
  ['v19_beer_04_spiced_ginger_ale_mug', '辛香鲜姜汁麦酒', 'ales_and_beers', '灰港船坞', 'vessel_iron_hooped_oak_tankard', 4, 1, 4.2, false, 0xd99628, 0xfaf7ef, 0xe6c86e, ['ing_pale_malt', 'ing_ginger_root', 'ing_wildflower_honey'], 'coldRes', 1, '鲜榨老姜辛辣暖意融入清爽麦酒，驱散海雾湿寒。'],
  ['v19_beer_05_abbey_caramel_dubbel', '焦糖修道院双料啤', 'ales_and_beers', '沉钟修道院', 'vessel_chased_silver_wine_goblet', 12, 2, 7.2, false, 0x6e2b18, 0xf2e4cc, 0xc97b2c, ['ing_abbey_malt', 'ing_brown_candy_sugar', 'ing_abbey_yeast'], 'focus', 1, '修道院古窖二次发酵，红棕酒液满溢太妃糖与熟李果香。'],
  ['v19_beer_06_abbey_golden_tripel', '修道院金装三料烈艾尔', 'ales_and_beers', '沉钟修道院', 'vessel_chased_silver_wine_goblet', 15, 2, 9.2, false, 0xe0a82e, 0xfcfaf2, 0xf2d26b, ['ing_abbey_malt', 'ing_cane_sugar', 'ing_noble_hops'], 'courage', 2, '澄亮金黄酒体暗藏九度烈劲，辛香花果气泡细腻高雅。'],
  ['v19_beer_07_greyhaven_seabreeze_pilsner', '灰港海风皮尔森淡啤', 'ales_and_beers', '灰港主城', 'vessel_iron_hooped_oak_tankard', 4, 1, 4.6, false, 0xf2ce48, 0xffffff, 0xe8d57a, ['ing_pilsner_malt', 'ing_noble_hops', 'ing_spring_water'], 'stamina', 7, '金黄透亮脆爽杀口，海港码头水手收工畅饮第一选。'],
  ['v19_beer_08_dwarven_peat_smoked_porter', '矮人泥煤烟熏波特黑啤', 'ales_and_beers', '铁炉堡垒', 'vessel_iron_hooped_oak_tankard', 8, 2, 6.5, false, 0x1e130e, 0xebd9be, 0x7a4824, ['ing_smoked_malt', 'ing_roasted_barley', 'ing_bitter_hops'], 'coldRes', 1, '高地泥煤烘麦酿出篝火烟熏厚重酒体，配烤肉刚劲绝伦。'],
  ['v19_beer_09_honey_citrus_summer_ale', '蜂蜜柑橘夏日艾尔', 'ales_and_beers', '向阳农庄', 'vessel_iron_hooped_oak_tankard', 6, 1, 4.5, false, 0xeba828, 0xfcf9f0, 0xf2941b, ['ing_pale_malt', 'ing_wildflower_honey', 'ing_sweet_orange'], 'social', 1, '农庄百花蜜与鲜甜橙皮入酿，甘润果香顺喉极易入口。'],
  ['v19_beer_10_red_copper_keller_lager', '红铜琥珀窖藏拉格', 'ales_and_beers', '银望高地', 'vessel_iron_hooped_oak_tankard', 6, 1, 5.2, false, 0xb84e1e, 0xf7efe0, 0xd98a32, ['ing_munich_malt', 'ing_noble_hops', 'ing_spring_water'], 'stamina', 8, '岩洞低温慢熟三月，红铜色酒液充盈烤面包壳麦芽甜香。'],
  ['v19_beer_11_cedar_barrel_imperial_stout', '雪松木桶陈酿帝国世涛', 'ales_and_beers', '铜砧山城', 'vessel_dwarven_twin_ear_pewter_cup', 26, 3, 11.5, false, 0x170e0a, 0xe3cca8, 0x9e632b, ['ing_roasted_barley', 'ing_cedar_aging', 'ing_molasses'], 'courage', 2, '如墨浓稠的十一度重磅黑啤，雪松木香混合黑糖烈酒尾韵。'],
  ['v19_beer_12_wild_berry_sour_wheat_ale', '迷雾野莓酸小麦精酿', 'ales_and_beers', '迷雾林地', 'vessel_crystal_champagne_flute', 9, 2, 4.3, false, 0xc92e58, 0xfce8ef, 0x5c366e, ['ing_goldensheaf_wheat', 'ing_wild_blueberry', 'ing_red_berry_jam'], 'focus', 1, '树莓蓝莓浸染出瑰丽宝石粉红，酸甜活泼清爽解腻。'],
  ['v19_beer_13_mill_gorge_fresh_draft_ale', '水车峡谷鲜酿生啤', 'ales_and_beers', '碎石峡谷', 'vessel_iron_hooped_oak_tankard', 3, 1, 4.4, false, 0xe6b438, 0xffffff, 0xd99b26, ['ing_pale_malt', 'ing_bitter_hops', 'ing_gorge_spring'], 'stamina', 6, '橡木桶旅店当日开桶鲜打生啤，麦香鲜活泡沫溢满木杯。'],
  ['v19_beer_14_charred_malt_doppelbock', '炭烤麦芽双料博克黑啤', 'ales_and_beers', '北境关城', 'vessel_iron_hooped_oak_tankard', 10, 2, 7.8, false, 0x3b1c12, 0xf2e3c9, 0xa85824, ['ing_munich_malt', 'ing_roasted_barley', 'ing_noble_hops'], 'coldRes', 1, '素有液体面包之称的浓醇黑博克，麦芽焦甜浑厚顶饱御寒。'],
  ['v19_beer_15_oatmeal_velvet_milk_stout', '燕麦丝滑奶油世涛', 'ales_and_beers', '金穗平原', 'vessel_iron_hooped_oak_tankard', 7, 1, 5.5, false, 0x261710, 0xfaf3e6, 0xd9be96, ['ing_rolled_oats', 'ing_roasted_barley', 'ing_milk_lactose'], 'tempHp', 6, '金穗燕麦与乳糖酿就天鹅绒般顺滑酒体，甜润拿铁风味。'],
  ['v19_beer_16_hop_tempest_double_ipa', '酒花风暴双倍IPA', 'ales_and_beers', '外海灯塔港', 'vessel_iron_hooped_oak_tankard', 12, 2, 8.2, false, 0xd9831e, 0xfaf7f0, 0x5ea83c, ['ing_pale_malt', 'ing_triple_hops', 'ing_citrus_peel'], 'courage', 1, '三倍干投热带果香酒花，澎湃西柚松脂香气与强劲回苦。'],
  ['v19_beer_17_cinnamon_pumpkin_harvest_ale', '肉桂南瓜秋收麦酒', 'ales_and_beers', '向阳农庄', 'vessel_iron_hooped_oak_tankard', 7, 1, 5.6, false, 0xd46e1e, 0xf7eedc, 0x7a3e1c, ['ing_pumpkin_puree', 'ing_cinnamon_bark', 'ing_pale_malt'], 'social', 1, '烤甜南瓜泥与肉桂豆蔻同酿，秋日庆典温暖甜辛香气。'],
  ['v19_beer_18_glacier_cold_brew_crisp_lager', '冰川冷萃清爽拉格', 'ales_and_beers', '霜脊雪原', 'vessel_iron_hooped_oak_tankard', 5, 1, 4.7, false, 0xf5dc6b, 0xffffff, 0xdff5ff, ['ing_pilsner_malt', 'ing_glacier_ice_water', 'ing_noble_hops'], 'focus', 1, '冰川融水零度慢酿，凛冽清透一饮涤尽燥热。']
];

// ---- F. 葡萄酒与庄园果酒 (22 Drinks) ----
const RAW_WINES_AND_CIDERS_22 = [
  ['v19_wine_01_dawn_valley_cabernet_dry_red', '晨辉山谷赤霞珠干红', 'wines_and_ciders', '日耀庄园', 'vessel_swan_neck_glass_decanter', 28, 3, 13.8, false, 0x5c0f1d, 0x8f1d2e, 0x4b8b3b, ['ing_cabernet_grapes', 'ing_french_oak_aging'], 'social', 2, '深宝石红酒体经橡木桶陈酿，黑醋栗与雪松单宁饱满优雅。'],
  ['v19_wine_02_glacier_late_harvest_noble_rot', '冰川晚收贵腐甜白', 'wines_and_ciders', '霜脊雪原', 'vessel_crystal_champagne_flute', 68, 4, 11.5, false, 0xebb424, 0xfcf5d8, 0xf2d26b, ['ing_noble_rot_grapes', 'ing_wildflower_honey'], 'social', 3, '金琥珀液体黄金凝缩杏干蜂蜜芬芳，甜美与酸度完美平衡。'],
  ['v19_wine_03_blush_rose_sparkling_brut', '桃红起泡葡萄酿', 'wines_and_ciders', '白崖海湾', 'vessel_crystal_champagne_flute', 24, 3, 12.0, false, 0xe86b84, 0xfceef2, 0xd93248, ['ing_pinot_grapes', 'ing_champagne_yeast'], 'social', 2, '三文鱼粉酒液升腾细密珍珠气泡，野草莓花香明快浪漫。'],
  ['v19_wine_04_green_plum_orchard_wine', '翠峡青梅果酒', 'wines_and_ciders', '翠峡水镇', 'vessel_celadon_sake_flask_and_cups', 9, 1, 10.5, false, 0xc9b848, 0xf5f2dc, 0x5ea83c, ['ing_green_plum', 'ing_rock_sugar', 'ing_rice_spirit'], 'focus', 1, '五月脆青梅冰糖封坛周年，酸甜生津梅香幽远。'],
  ['v19_wine_05_black_cherry_velvet_liqueur', '黑樱桃丝绒利口酒', 'wines_and_ciders', '银望高地', 'vessel_chased_silver_wine_goblet', 16, 2, 18.0, false, 0x4d0d1c, 0x9e243b, 0xa81c28, ['ing_black_cherry', 'ing_aged_brandy', 'ing_cane_sugar'], 'social', 1, '深紫红浓稠酒液满溢熟樱桃与杏仁核香气，微甜醇美。'],
  ['v19_wine_06_crisp_orchard_apple_cider', '爽口果园苹果西打', 'wines_and_ciders', '向阳农庄', 'vessel_iron_hooped_oak_tankard', 4, 1, 4.8, false, 0xebc84b, 0xfcfaf0, 0xd93832, ['ing_orchard_apple', 'ing_cider_yeast'], 'stamina', 7, '鲜压红青双苹自然发酵微气泡，酸甜清脆果香纯粹。'],
  ['v19_wine_07_sparkling_bartlett_poire_cider', '香梨微醺气泡酒', 'wines_and_ciders', '金穗平原', 'vessel_crystal_champagne_flute', 8, 1, 5.2, false, 0xf2e38c, 0xffffff, 0x88c468, ['ing_orchard_pear', 'ing_cider_yeast'], 'social', 1, '浅金透明酒液跃动清脆梨香气泡，入口甘冽清爽。'],
  ['v19_wine_08_sunflare_estate_pinot_noir', '日耀庄园黑皮诺红酒', 'wines_and_ciders', '日耀庄园', 'vessel_chased_silver_wine_goblet', 34, 3, 13.2, false, 0x7d1828, 0xb83246, 0x5c366e, ['ing_pinot_grapes', 'ing_french_oak_aging'], 'social', 2, '通透红宝石色泽散发红樱桃与林地蕈菇幽香，丝滑细腻。'],
  ['v19_wine_09_oaked_chardonnay_dry_white', '橡木桶霞多丽干白', 'wines_and_ciders', '日耀庄园', 'vessel_chased_silver_wine_goblet', 22, 3, 13.5, false, 0xe8cc68, 0xfcf8e8, 0xf2d24b, ['ing_chardonnay_grapes', 'ing_french_oak_aging'], 'focus', 2, '烘烤橡木赋予烤榛子黄油圆润质感，佐白肉海鲜极佳。'],
  ['v19_wine_10_sauvignon_blanc_citrus_white', '白崖长相思青柠干白', 'wines_and_ciders', '白崖海湾', 'vessel_crystal_champagne_flute', 16, 2, 12.5, false, 0xe6eb9e, 0xffffff, 0x6ab04c, ['ing_white_grapes', 'ing_lime_wedge'], 'focus', 1, '海风矿物质感交织百香果青柠酸度，配生蚝刺身一绝。'],
  ['v19_wine_11_peppery_shiraz_full_red', '赤岩西拉黑椒干红', 'wines_and_ciders', '赤岩边镇', 'vessel_swan_neck_glass_decanter', 26, 3, 14.5, false, 0x3d0a17, 0x7a182b, 0x26201d, ['ing_shiraz_grapes', 'ing_crushed_black_pepper'], 'courage', 2, '紫黑浓郁酒体迸发黑莓李子与现磨黑胡椒辛香，雄浑奔放。'],
  ['v19_wine_12_ruby_tawny_fortified_port', '宝石红波特加强甜酒', 'wines_and_ciders', '灰港上城', 'vessel_swan_neck_glass_decanter', 32, 3, 19.5, false, 0x6b1020, 0xa82838, 0xd99b38, ['ing_cabernet_grapes', 'ing_aged_brandy'], 'coldRes', 2, '白兰地锁住葡萄天然甜润，黑巧干果浓香配蓝纹奶酪绝妙。'],
  ['v19_wine_13_amber_nutty_oloroso_sherry', '琥珀雪莉坚果陈酿', 'wines_and_ciders', '南洋商埠', 'vessel_chased_silver_wine_goblet', 24, 3, 18.0, false, 0xa85218, 0xe09d42, 0xb88b58, ['ing_palomino_grapes', 'ing_solera_oak'], 'social', 2, '索莱拉叠桶陈化出深琥珀酒色，烤核桃焦糖咸鲜韵味独特。'],
  ['v19_wine_14_spiced_cinnamon_mulled_wine', '热红酒肉桂丁香酿', 'wines_and_ciders', '霜松断崖', 'vessel_dwarven_twin_ear_pewter_cup', 10, 1, 9.5, true, 0x6e1422, 0xd95f38, 0xf29f24, ['ing_crimson_wine', 'ing_cinnamon_bark', 'ing_sweet_orange'], 'coldRes', 2, '甜橙肉桂八角与红酒微沸飘出暖香热气，雪夜驱寒良药。'],
  ['v19_wine_15_mistwood_wild_blueberry_wine', '迷雾野蓝莓庄园果酒', 'wines_and_ciders', '迷雾林地', 'vessel_chased_silver_wine_goblet', 14, 2, 11.0, false, 0x2f1d5c, 0x6e4ea8, 0x362f6b, ['ing_wild_blueberry', 'ing_wildflower_honey'], 'focus', 1, '高山野生蓝莓整果发酵，紫晶酒液酸甜柔和果香充沛。'],
  ['v19_wine_16_raspberry_pomegranate_nectar_wine', '覆盆子石榴红颜甜酒', 'wines_and_ciders', '晨辉王都', 'vessel_crystal_champagne_flute', 18, 2, 10.0, false, 0xc91e3b, 0xfce6eb, 0xd92848, ['ing_red_berry_jam', 'ing_ruby_pomegranate', 'ing_cane_sugar'], 'social', 1, '红石榴与树莓交织出艳丽绯红酒光，清甜微酸备受青睐。'],
  ['v19_wine_17_white_peach_moscato_fizz', '蜜桃莫斯卡托微泡酒', 'wines_and_ciders', '向阳农庄', 'vessel_crystal_champagne_flute', 14, 2, 5.5, false, 0xf7e3a8, 0xffffff, 0xf5c8c2, ['ing_muscat_grapes', 'ing_ripe_peach'], 'social', 1, '五度轻盈微醺气泡满载白桃荔枝橙花甜香，沁人心脾。'],
  ['v19_wine_18_elderflower_riesling_brew', '接骨木花雷司令白酿', 'wines_and_ciders', '银望高地', 'vessel_crystal_champagne_flute', 18, 2, 11.5, false, 0xe8efad, 0xffffff, 0xfaf7eb, ['ing_white_grapes', 'ing_elderflower_blossom'], 'focus', 1, '清冽高地雷司令浸润白接骨木花香，清雅如山涧春风。'],
  ['v19_wine_19_osmanthus_golden_apricot_wine', '金桂甜杏庄园果酒', 'wines_and_ciders', '翠峡水镇', 'vessel_celadon_sake_flask_and_cups', 12, 2, 12.0, false, 0xebb02e, 0xfcf5dc, 0xf2c12e, ['ing_golden_apricot', 'ing_gold_osmanthus', 'ing_wildflower_honey'], 'social', 1, '熟杏果肉与金秋丹桂同酿，琥珀酒液芬芳甜润。'],
  ['v19_wine_20_mulberry_amethyst_vintage', '桑葚紫晶古窖果酒', 'wines_and_ciders', '沉钟修道院', 'vessel_chased_silver_wine_goblet', 15, 2, 12.8, false, 0x331238, 0x73327d, 0x4b8b3b, ['ing_black_mulberry', 'ing_wildflower_honey'], 'tempHp', 8, '紫黑熟桑葚低温慢酿，口感醇厚温润滋补气血。'],
  ['v19_wine_21_hawthorn_ruby_digestif_wine', '山楂红颜消食果酒', 'wines_and_ciders', '北境关城', 'vessel_celadon_sake_flask_and_cups', 8, 1, 10.5, false, 0xa81c22, 0xf2c8cc, 0xc92222, ['ing_red_hawthorn', 'ing_rock_sugar'], 'stamina', 8, '北境红山楂酿出明亮胭脂酒液，酸甜开胃大餐解腻佳酿。'],
  ['v19_wine_22_mist_gorge_frost_icewine', '迷雾峡谷霜冻冰白酿', 'wines_and_ciders', '霜松断崖', 'vessel_crystal_champagne_flute', 78, 4, 10.5, false, 0xf2c438, 0xffffff, 0xdff5ff, ['ing_frozen_grapes', 'ing_glacier_ice_water'], 'social', 3, '零下八度夜采冰葡萄压榨，每一滴皆浓缩热带蜜果精华。']
];

// ---- G. 蜂蜜酒、蒸馏烈酒与异域佳酿 (32 Drinks) ----
const RAW_MEADS_SPIRITS_AND_EXOTICS_32 = [
  ['v19_spirit_01_aged_amber_wildflower_mead', '陈年琥珀蜂蜜酒', 'meads_spirits_and_exotics', '金穗平原', 'vessel_iron_hooped_oak_tankard', 12, 2, 14.0, false, 0xd98f1e, 0xfaf0d2, 0xf2c42e, ['ing_wildflower_honey', 'ing_spring_water', 'ing_mead_yeast'], 'social', 1, '百花原蜜与山泉橡木桶陈酿三年，温润蜜香甘醇绵长。'],
  ['v19_spirit_02_dwarven_peated_single_malt', '矮人泥煤烟熏麦芽威士忌', 'meads_spirits_and_exotics', '铜砧山城', 'vessel_dwarven_twin_ear_pewter_cup', 36, 3, 46.0, false, 0xb8681e, 0xe6b55c, 0x7a4824, ['ing_smoked_malt', 'ing_highland_peat', 'ing_charred_oak'], 'courage', 2, '浓烈泥煤篝火海盐气息直击灵魂，余韵温暖悠长。'],
  ['v19_spirit_03_south_seas_black_spiced_rum', '南洋水手黑朗姆酒', 'meads_spirits_and_exotics', '南洋商埠', 'vessel_sailor_brass_hip_flask', 15, 2, 42.0, false, 0x3b180e, 0x8c4722, 0xd99b38, ['ing_molasses', 'ing_vanilla_bean', 'ing_cinnamon_bark'], 'courage', 1, '黑糖蜜蒸馏陈酿出深褐烈酒，香草焦糖风味粗犷豪迈。'],
  ['v19_spirit_04_juniper_botanical_dry_gin', '杜松子草本干琴酒', 'meads_spirits_and_exotics', '白崖海湾', 'vessel_crystal_champagne_flute', 18, 2, 43.0, false, 0xe8f5f7, 0xffffff, 0x3b873e, ['ing_juniper_berries', 'ing_coriander_seed', 'ing_lemon_zest'], 'focus', 1, '高崖杜松子与十二味香草铜釜蒸馏，清冽松林冷香凛然。'],
  ['v19_spirit_05_estate_amber_grape_brandy', '庄园琥珀白兰地烈酒', 'meads_spirits_and_exotics', '日耀庄园', 'vessel_swan_neck_glass_decanter', 38, 3, 40.0, false, 0xa85216, 0xe09d42, 0xd99b38, ['ing_white_grapes', 'ing_french_oak_aging'], 'social', 2, '葡萄原酒双次铜壶蒸馏入桶，烤杏仁香草果干层次华丽。'],
  ['v19_spirit_06_steppe_fermented_mare_kumis', '塞北发酵马奶酒', 'meads_spirits_and_exotics', '敕勒草原', 'vessel_steppe_oxhorn_kumis_horn', 8, 1, 3.5, false, 0xf5f2e8, 0xffffff, 0xd9be96, ['ing_mare_milk', 'ing_kumis_starter'], 'stamina', 10, '皮囊反复搅打发酵的微酸微泡白马奶酒，解腻生津壮骨。'],
  ['v19_spirit_07_spring_sakura_ginjo_sake', '春樱吟酿清酒', 'meads_spirits_and_exotics', '东海群岛', 'vessel_celadon_sake_flask_and_cups', 24, 3, 15.5, false, 0xf2f7f5, 0xffffff, 0xf5c8d2, ['ing_polished_sake_rice', 'ing_koji_mold', 'ing_sakura_petal'], 'focus', 2, '精米步合五成低温慢酿，澄澈似水透出蜜瓜与淡樱幽香。'],
  ['v19_spirit_08_warm_osmanthus_shaoxing_wine', '温热桂花陈年黄酒', 'meads_spirits_and_exotics', '翠峡水镇', 'vessel_red_clay_sealed_wine_jar_and_bowl', 14, 2, 16.0, true, 0xa85e1e, 0xe8be5c, 0xf2c12e, ['ing_sunken_marsh_wild_rice', 'ing_gold_osmanthus', 'ing_wheat_qu'], 'coldRes', 1, '红泥酒坛拍封温烫，琥珀酒液飘着金桂姜丝醇和暖腹。'],
  ['v19_spirit_09_labyrinth_myconid_tonic_liquor', '地下荧光灵蕈药酒', 'meads_spirits_and_exotics', '地下二层菌林', 'vessel_celadon_sake_flask_and_cups', 32, 3, 35.0, false, 0x26b8a8, 0x8cf5e8, 0x4de6c7, ['ing_myconid_glow_morel', 'ing_undine_spring', 'ing_rice_spirit'], 'focus', 2, '深层发光灵蕈浸入魔泉烈酒，微泛青碧荧光清神醒脑。'],
  ['v19_spirit_10_dragonbreath_chili_vodka', '龙息辣椒烈伏特加', 'meads_spirits_and_exotics', '赤岩火山港', 'vessel_sailor_brass_hip_flask', 17, 2, 50.0, false, 0xd93222, 0xf7e6e4, 0x8f1e14, ['ing_wheat_spirit', 'ing_crimson_chili', 'ing_crushed_black_pepper'], 'coldRes', 2, '火山龙息红椒浸泡五十度纯净烈酒，一口入喉如吞烈焰。'],
  ['v19_spirit_11_royal_sherry_cask_single_malt', '皇家雪莉桶单一麦芽威士忌', 'meads_spirits_and_exotics', '晨辉王都', 'vessel_swan_neck_glass_decanter', 84, 4, 48.0, false, 0x9e4714, 0xd99238, 0xf2c438, ['ing_golden_barley', 'ing_solera_oak', 'ing_highland_spring'], 'social', 3, '十八年雪莉桶陈酿深琥珀威士忌，无花果干黑巧尾韵悠远。'],
  ['v19_spirit_12_charred_oak_bourbon_whiskey', '焦糖新橡木桶波本威士忌', 'meads_spirits_and_exotics', '金穗平原', 'vessel_dwarven_twin_ear_pewter_cup', 22, 3, 45.0, false, 0xb85e19, 0xe6ad4c, 0xc9761e, ['ing_sweet_corn', 'ing_rye_malt', 'ing_charred_oak'], 'courage', 2, '甜玉米主酿重度炙烤新桶熟化，爆棚香草太妃糖醇厚甜烈。'],
  ['v19_spirit_13_gold_agave_sea_salt_tequila', '金龙舌兰海盐烈酒', 'meads_spirits_and_exotics', '沙海绿洲', 'vessel_sailor_brass_hip_flask', 18, 2, 40.0, false, 0xe0b438, 0xfaf5dc, 0x6ab04c, ['ing_desert_agave', 'ing_greyhaven_sea_salt', 'ing_lime_wedge'], 'courage', 1, '烘烤荒漠蓝龙舌兰芯蒸馏，舔海盐咬青柠一饮而尽酣畅淋漓。'],
  ['v19_spirit_14_coconut_white_island_rum', '南洋椰香白朗姆酒', 'meads_spirits_and_exotics', '东海群岛', 'vessel_crystal_champagne_flute', 14, 2, 28.0, false, 0xf5f7f7, 0xffffff, 0xe8d8b5, ['ing_cane_sugar', 'ing_coconut_milk'], 'social', 1, '清澈甘蔗朗姆融合鲜椰肉芬芳，清甜柔顺恍若海岛微风。'],
  ['v19_spirit_15_emerald_wormwood_absinthe', '翡翠苦艾茴香烈酒', 'meads_spirits_and_exotics', '迷雾林地', 'vessel_crystal_champagne_flute', 42, 3, 62.0, false, 0x32b868, 0xb8f2cf, 0x4b8b3b, ['ing_wormwood_herb', 'ing_star_anise_spice', 'ing_fennel_seed'], 'focus', 2, '绿精灵高浓缩草本烈酒，滴冰水幻化乳白云雾激发灵感。'],
  ['v19_spirit_16_grand_xo_amber_cognac', '百年古窖XO琥珀干邑', 'meads_spirits_and_exotics', '晨辉王都', 'vessel_swan_neck_glass_decanter', 88, 4, 41.0, false, 0x8f3e12, 0xd4882e, 0xf2c438, ['ing_ugni_blanc_grapes', 'ing_limousin_oak'], 'social', 3, '皇室宴席压轴琼浆，紫罗兰雪茄盒与陈皮丝绒醇香流连忘返。'],
  ['v19_spirit_17_steppe_distilled_arkhi_spirit', '塞北烈性蒸馏阿日黑奶酒', 'meads_spirits_and_exotics', '敕勒草原', 'vessel_steppe_oxhorn_kumis_horn', 16, 2, 38.0, false, 0xf2f5f7, 0xffffff, 0xd9be96, ['ing_mare_milk', 'ing_kumis_starter'], 'coldRes', 2, '发酵马奶再经铜锅蒸馏提纯，清亮带淡雅乳香却烈性十足。'],
  ['v19_spirit_18_red_clay_sorghum_firewater', '高粱红泥拍封烧刀子', 'meads_spirits_and_exotics', '北境关城', 'vessel_red_clay_sealed_wine_jar_and_bowl', 12, 2, 56.0, false, 0xf5f7fa, 0xffffff, 0xb8281e, ['ing_red_sorghum', 'ing_barley_pea_qu'], 'coldRes', 2, '五十六度纯粮固态蒸馏烈酒，大碗豪饮一线火烧暖透胸膛。'],
  ['v19_spirit_19_ten_year_huadiao_rice_wine', '十年陈泥封花雕黄酒', 'meads_spirits_and_exotics', '翠峡水镇', 'vessel_red_clay_sealed_wine_jar_and_bowl', 26, 3, 16.5, true, 0x994e18, 0xd99b42, 0xc92828, ['ing_sunken_marsh_wild_rice', 'ing_wheat_qu', 'ing_smoked_plum'], 'social', 2, '地窖十年陈化如琥珀凝脂，温烫后放一颗话梅甘鲜绝伦。'],
  ['v19_spirit_20_bamboo_leaf_herbal_liquor', '翠竹叶青草本露酒', 'meads_spirits_and_exotics', '翠峡水镇', 'vessel_celadon_sake_flask_and_cups', 16, 2, 42.0, false, 0xa8c958, 0xebf5d2, 0x3b873e, ['ing_red_sorghum', 'ing_bamboo_leaves', 'ing_sandalwood_herb'], 'focus', 1, '金绿透亮汾酒浸淡竹叶与砂仁陈皮，甜绵微苦清芳回甘。'],
  ['v19_spirit_21_frost_plum_cloudy_nigori_sake', '寒梅雪浊清酒小盅', 'meads_spirits_and_exotics', '东海群岛', 'vessel_celadon_sake_flask_and_cups', 15, 2, 14.0, false, 0xf2f0eb, 0xffffff, 0xe86b84, ['ing_polished_sake_rice', 'ing_koji_mold'], 'social', 1, '保留细滑酒糟米乳的乳白浊酒，绵甜顺口有如初雪消融。'],
  ['v19_spirit_22_longan_wolfberry_tonic_wine', '桂圆枸杞养生暖药酒', 'meads_spirits_and_exotics', '沉钟修道院', 'vessel_celadon_sake_flask_and_cups', 14, 2, 24.0, true, 0x852a1c, 0xc95e38, 0xd92e1e, ['ing_dried_longan', 'ing_red_wolfberry', 'ing_rice_spirit'], 'tempHp', 9, '红枣枸杞桂圆肉浸粮酒慢养百日，甘甜温补恢复旅途元气。'],
  ['v19_spirit_23_pine_needle_hunter_schnapps', '霜松针树脂猎人烈酒', 'meads_spirits_and_exotics', '霜松断崖', 'vessel_sailor_brass_hip_flask', 15, 2, 44.0, false, 0x6b8f48, 0xd8ebbf, 0x2f6f3e, ['ing_pine_needles', 'ing_wildflower_honey', 'ing_grain_spirit'], 'coldRes', 2, '高山松芽嫩针浸渍烈酒，入口凛冽松香令风雪巡林客精神一振。'],
  ['v19_spirit_24_damask_rose_dew_spirit', '玫瑰露芬芳甜烈酒', 'meads_spirits_and_exotics', '晨辉王都', 'vessel_crystal_champagne_flute', 22, 3, 36.0, false, 0xd94873, 0xfce6ee, 0xa81c48, ['ing_crimson_rose_petals', 'ing_rock_sugar', 'ing_rice_spirit'], 'social', 2, '清晨带露重瓣红玫瑰头道蒸馏，馥郁花香萦绕齿颊经久不散。'],
  ['v19_spirit_25_roasted_coffee_cocoa_liqueur', '炭焙咖啡可可力娇酒', 'meads_spirits_and_exotics', '白崖海湾', 'vessel_chased_silver_wine_goblet', 16, 2, 22.0, false, 0x291710, 0x6e442d, 0x4a2c1d, ['ing_roasted_coffee_bean', 'ing_cocoa_powder', 'ing_dark_rum'], 'focus', 1, '深烘咖啡豆与可可碎浸入朗姆甜酒，浓醇香甜提神解乏。'],
  ['v19_spirit_26_velvet_cream_whiskey_liqueur', '牧场奶油威士忌甜酒', 'meads_spirits_and_exotics', '向阳农庄', 'vessel_chased_silver_wine_goblet', 15, 2, 17.0, false, 0xdec8a8, 0xfaf5eb, 0x8c5a32, ['ing_fresh_cream_butter', 'ing_golden_barley', 'ing_cocoa_powder'], 'social', 1, '新鲜牧场厚奶油调和陈年威士忌与香草可可，丝滑甜美。'],
  ['v19_spirit_27_glacier_peppermint_schnapps', '薄荷冰川绿宝石利口酒', 'meads_spirits_and_exotics', '霜脊雪原', 'vessel_crystal_champagne_flute', 13, 2, 26.0, false, 0x22b888, 0xc2fae6, 0x3b873e, ['ing_mint_leaf', 'ing_glacier_ice_water', 'ing_cane_sugar'], 'focus', 1, '翠绿通透酒液直透冰川薄荷凉意，餐后净口神清气爽。'],
  ['v19_spirit_28_dwarven_forge_70_fire_spirit', '矮人熔炉七十度火酒', 'meads_spirits_and_exotics', '铁炉堡垒', 'vessel_dwarven_twin_ear_pewter_cup', 30, 3, 70.0, false, 0xe6831e, 0xffd266, 0xd9381e, ['ing_triple_distilled_malt', 'ing_cinnamon_bark'], 'courage', 3, '可点燃油灯的矮人铁匠镇店烈酿，唯有真豪杰敢一饮见底。'],
  ['v19_spirit_29_corsair_spiced_dark_rum_jar', '海盗香料黑朗姆大坛', 'meads_spirits_and_exotics', '外海灯塔港', 'vessel_red_clay_sealed_wine_jar_and_bowl', 22, 3, 45.0, false, 0x451b0e, 0x9c4e24, 0xd99b38, ['ing_molasses', 'ing_nutmeg_clove', 'ing_orange_peel'], 'courage', 2, '肉豆蔻丁香陈皮浸入陈年黑朗姆，拍开泥封全酒馆飘香。'],
  ['v19_spirit_30_starfall_ambergris_royal_mead', '星陨龙涎香皇室蜜酒', 'meads_spirits_and_exotics', '晨辉王都', 'vessel_swan_neck_glass_decanter', 72, 4, 16.0, false, 0xe6a122, 0xfcf2c2, 0xf2d26b, ['ing_royal_jelly_honey', 'ing_saffron_threads', 'ing_french_oak_aging'], 'social', 3, '藏红花与蜂王原蜜十年窖藏，金光流转宛如饮下液态星辰。'],
  ['v19_spirit_31_golden_kingdom_cellar_mead', '黄金乡古窖蜂王蜜酿', 'meads_spirits_and_exotics', '地下五层黄金田庄', 'vessel_chased_silver_wine_goblet', 66, 4, 15.5, false, 0xf2b824, 0xfff8d6, 0xd99b26, ['ing_royal_jelly_honey', 'ing_undine_spring'], 'tempHp', 14, '沉没黄金乡地窖封存百年的古蜜酒，甘美醇厚蕴含魔力生机。'],
  ['v19_spirit_32_abyss_chill_daiginjo_sake', '深渊暗河冰镇大吟酿', 'meads_spirits_and_exotics', '地下六层观星深渊', 'vessel_celadon_sake_flask_and_cups', 56, 4, 16.0, false, 0xe6f4fa, 0xffffff, 0x60a5fa, ['ing_polished_sake_rice', 'ing_undine_spring'], 'focus', 3, '以地下极寒灵泉酿造的冰清大吟酿，凛冽澄明涤荡心神。']
];

// ---- H. 非酒精茗茶与鲜榨特饮 (24 Drinks) ----
const RAW_TEAS_AND_NON_ALCOHOLIC_24 = [
  ['v19_tea_01_alpine_cloud_mist_green_tea', '高山云雾明前春茶', 'teas_and_non_alcoholic', '翠峡水镇', 'vessel_zisha_teapot_and_twin_cups', 8, 2, 0, true, 0xc8d97a, 0xf5fae0, 0x5ea83c, ['ing_spring_tea_buds', 'ing_gorge_spring'], 'focus', 1, '云雾高山明前嫩芽冲泡，汤色嫩绿清亮兰香豆香悠长。'],
  ['v19_tea_02_charcoal_roasted_rock_oolong', '炭焙武夷岩韵乌龙', 'teas_and_non_alcoholic', '赤岩边镇', 'vessel_zisha_teapot_and_twin_cups', 12, 2, 0, true, 0xb86824, 0xf2dcb8, 0x7a3e1c, ['ing_oolong_tea_leaves', 'ing_gorge_spring'], 'focus', 2, '果木慢火细焙出醇厚岩骨花香，七泡余香犹存极解油腻。'],
  ['v19_tea_03_iced_honey_lemon_sparkler', '蜂蜜鲜柠檬冰爽特饮', 'teas_and_non_alcoholic', '白崖海湾', 'vessel_crystal_champagne_flute', 4, 1, 0, false, 0xf5e684, 0xffffff, 0xf2d238, ['ing_lemon_zest', 'ing_wildflower_honey', 'ing_mint_leaf'], 'stamina', 7, '手捣香水柠檬片调和百花蜜冰泉，酸甜冰爽一扫暑气。'],
  ['v19_tea_04_hot_spiced_cinnamon_apple_tea', '热香料肉桂苹果茶', 'teas_and_non_alcoholic', '金穗平原', 'vessel_zisha_teapot_and_twin_cups', 6, 1, 0, true, 0xc96b24, 0xf7e8c8, 0xd93832, ['ing_orchard_apple', 'ing_black_tea_leaves', 'ing_cinnamon_bark'], 'coldRes', 1, '鲜苹果丁与肉桂红茶同煮，果香暖甜不饮酒者冬日最爱。'],
  ['v19_tea_05_fresh_pasture_warm_milk', '鲜挤牧场醇香热牛奶', 'teas_and_non_alcoholic', '向阳农庄', 'vessel_iron_hooped_oak_tankard', 3, 1, 0, true, 0xfcfbf7, 0xffffff, 0xf5e2a8, ['ing_fresh_cream_butter', 'ing_wildflower_honey'], 'tempHp', 6, '晨间牧场现挤温热全脂鲜乳，凝结一层厚实香甜奶皮。'],
  ['v19_tea_06_rich_velvet_hot_cocoa', '浓郁棉花糖热可可', 'teas_and_non_alcoholic', '晨辉王都', 'vessel_dwarven_twin_ear_pewter_cup', 7, 1, 0, true, 0x452618, 0xfcfaf7, 0x73462d, ['ing_cocoa_powder', 'ing_fresh_cream_butter', 'ing_cane_sugar'], 'coldRes', 1, '纯黑可可融化于滚烫鲜奶，浮着半融雪白烤棉花糖与奶泡。'],
  ['v19_tea_07_jasmine_silver_needle_tea', '茉莉银针窨制花茶', 'teas_and_non_alcoholic', '翠峡水镇', 'vessel_zisha_teapot_and_twin_cups', 9, 2, 0, true, 0xe8e69e, 0xfcfce8, 0xfaf7f0, ['ing_spring_tea_buds', 'ing_jasmine_blossom'], 'focus', 1, '七次伏天茉莉鲜花窨制白毫银针，未尝茶味先闻满室芬芳。'],
  ['v19_tea_08_aged_vintage_ripe_puerh', '十年陈宫廷普洱熟茶', 'teas_and_non_alcoholic', '南洋商埠', 'vessel_zisha_teapot_and_twin_cups', 22, 3, 0, true, 0x591914, 0xb85842, 0x7a3e1c, ['ing_aged_puerh_brick', 'ing_gorge_spring'], 'tempHp', 10, '汤色红浓透亮如陈年红酒，陈香枣香绵滑温和护胃消食。'],
  ['v19_tea_09_pine_smoked_lapsang_souchong', '正山松烟桂圆红茶', 'teas_and_non_alcoholic', '霜松断崖', 'vessel_zisha_teapot_and_twin_cups', 10, 2, 0, true, 0xa8381c, 0xf2ceb0, 0x852a1c, ['ing_black_tea_leaves', 'ing_pine_wood_smoke'], 'coldRes', 1, '金骏眉旁系松柴熏焙红茶，独特松烟香化作桂圆汤甜。'],
  ['v19_tea_10_osmanthus_west_lake_longjing', '金桂龙井清茗', 'teas_and_non_alcoholic', '翠峡水镇', 'vessel_zisha_teapot_and_twin_cups', 11, 2, 0, true, 0xd1db7a, 0xfafce6, 0xf2c12e, ['ing_spring_tea_buds', 'ing_gold_osmanthus'], 'focus', 1, '扁平翠绿龙井茶旗枪舒展，点缀金黄桂花清甘爽口。'],
  ['v19_tea_11_chilled_hawthorn_smoked_plum_brew', '古法冰镇桂花酸梅汤', 'teas_and_non_alcoholic', '水车驿站', 'vessel_red_clay_sealed_wine_jar_and_bowl', 3, 1, 0, false, 0x4d181c, 0xd9a17c, 0xf2c12e, ['ing_smoked_plum', 'ing_red_hawthorn', 'ing_gold_osmanthus'], 'stamina', 8, '乌梅山楂陈皮甘草井水冰镇，酸甜回甘消解火锅烤肉燥气。'],
  ['v19_tea_12_fresh_squeezed_blood_orange_nectar', '鲜榨日耀甜橙果露', 'teas_and_non_alcoholic', '日耀庄园', 'vessel_crystal_champagne_flute', 5, 1, 0, false, 0xf28c18, 0xfce6b8, 0xf29f24, ['ing_sweet_orange', 'ing_wildflower_honey'], 'stamina', 7, '阳光果园现摘脐橙冷压鲜榨，满满果粒维他命活力充沛。'],
  ['v19_tea_13_virgin_mint_lime_mojito', '薄荷青柠无醇气泡饮', 'teas_and_non_alcoholic', '白崖海湾', 'vessel_crystal_champagne_flute', 6, 1, 0, false, 0xd8f5e0, 0xffffff, 0x3b873e, ['ing_lime_wedge', 'ing_mint_leaf', 'ing_sparkling_spring'], 'focus', 1, '嫩薄荷叶与青柠冰块碰撞天然苏打泉水，清凉透顶零负担。'],
  ['v19_tea_14_strawberry_pasture_yogurt_smoothie', '鲜草莓牧场酸奶昔', 'teas_and_non_alcoholic', '向阳农庄', 'vessel_crystal_champagne_flute', 7, 1, 0, false, 0xf29bb0, 0xfcf5f7, 0xd93238, ['ing_fresh_strawberry', 'ing_fresh_cream_butter', 'ing_wildflower_honey'], 'tempHp', 6, '田园红颜草莓搅入浓稠发酵酸奶，粉润绵密酸甜可人。'],
  ['v19_tea_15_brown_sugar_ginger_jujube_tea', '黑糖老姜红枣暖胃茶', 'teas_and_non_alcoholic', '北境关城', 'vessel_zisha_teapot_and_twin_cups', 5, 1, 0, true, 0x732818, 0xd99e79, 0xc92222, ['ing_brown_sugar', 'ing_ginger_root', 'ing_red_jujube'], 'coldRes', 2, '古法黑糖配小黄姜红枣慢熬，辛甜热流顷刻驱散寒气。'],
  ['v19_tea_16_damask_rose_hibiscus_tisane', '玫瑰洛神红宝石花果茶', 'teas_and_non_alcoholic', '沙海绿洲', 'vessel_swan_neck_glass_decanter', 8, 1, 0, true, 0xb81838, 0xf7d4dc, 0xd94873, ['ing_crimson_rose_petals', 'ing_hibiscus_calyx', 'ing_wildflower_honey'], 'social', 1, '无咖啡因绯红透亮花果茗饮，玫瑰芬芳伴洛神酸甜生津。'],
  ['v19_tea_17_uji_matcha_velvet_latte', '石磨抹茶鲜奶拿铁', 'teas_and_non_alcoholic', '东海群岛', 'vessel_celadon_sake_flask_and_cups', 8, 1, 0, true, 0x6ba342, 0xfaf8f2, 0x5c8f38, ['ing_matcha_powder', 'ing_fresh_cream_butter', 'ing_cane_sugar'], 'focus', 1, '茶筅击拂翠绿抹茶融绵密蒸汽热奶泡，微苦茶香醇滑温柔。'],
  ['v19_tea_18_charcoal_roasted_cafe_latte', '炭烧榛果拿铁热咖啡', 'teas_and_non_alcoholic', '灰港上城', 'vessel_dwarven_twin_ear_pewter_cup', 8, 1, 0, true, 0x6e4429, 0xfaf5eb, 0x3b2216, ['ing_roasted_coffee_bean', 'ing_fresh_cream_butter'], 'focus', 1, '浓缩深烘意式咖啡注入丝滑热牛奶拉花，唤醒清晨专注力。'],
  ['v19_tea_19_ice_drip_cold_brew_black_coffee', '冰滴冷萃庄园黑咖啡', 'teas_and_non_alcoholic', '南洋商埠', 'vessel_swan_neck_glass_decanter', 10, 2, 0, false, 0x24140e, 0x7a4e32, 0xd99b38, ['ing_roasted_coffee_bean', 'ing_glacier_ice_water'], 'focus', 2, '冰水八小时慢滴萃取零酸涩，透出黑巧柑橘与威士忌酒香感。'],
  ['v19_tea_20_pandan_coconut_cooling_milk', '香兰叶椰汁冰清补凉', 'teas_and_non_alcoholic', '南洋商埠', 'vessel_blue_white_soup_bowl', 6, 1, 0, false, 0xf2f7ef, 0xffffff, 0x5ea83c, ['ing_coconut_milk', 'ing_pandan_leaf', 'ing_lotus_seed_paste'], 'stamina', 8, '斑斓叶清香融入鲜榨冰椰奶，绿豆薏米百合清润消暑。'],
  ['v19_tea_21_honey_citron_yuzu_hot_tea', '蜂蜜黄金柚子热茶', 'teas_and_non_alcoholic', '东海群岛', 'vessel_zisha_teapot_and_twin_cups', 6, 1, 0, true, 0xebc438, 0xfcf8e6, 0xf2a81d, ['ing_golden_yuzu', 'ing_wildflower_honey'], 'social', 1, '蜜渍金柚皮丝冲入热泉，柑橘清香温润嗓音舒缓咽喉。'],
  ['v19_tea_22_snow_pear_lily_soothing_nectar', '雪梨百合银耳润肺饮', 'teas_and_non_alcoholic', '沉钟修道院', 'vessel_blue_white_soup_bowl', 7, 1, 0, true, 0xf5eedc, 0xffffff, 0xd93224, ['ing_orchard_pear', 'ing_snow_fungus', 'ing_rock_sugar'], 'tempHp', 7, '银耳慢炖出胶质浓羹配清甜雪梨块，滋阴润燥温润如玉。'],
  ['v19_tea_23_steppe_savory_butter_milk_tea', '塞北咸香酥油砖奶茶', 'teas_and_non_alcoholic', '敕勒草原', 'vessel_steppe_oxhorn_kumis_horn', 5, 1, 0, true, 0xd4b285, 0xf5ebd6, 0xe8c458, ['ing_brick_tea', 'ing_fresh_cream_butter', 'ing_greyhaven_sea_salt'], 'coldRes', 1, '黑砖茶与鲜牦牛奶加微盐黄油熬煮，咸香浓郁高原续航圣品。'],
  ['v19_tea_24_undine_slime_mint_crystal_dew', '地下净水史莱姆薄荷晶露', 'teas_and_non_alcoholic', '地下三层花房', 'vessel_crystal_champagne_flute', 16, 2, 0, false, 0x52ebdc, 0xe6fffc, 0x3b873e, ['ing_undine_spring', 'ing_slime_gelatin', 'ing_mint_leaf'], 'focus', 2, '温蒂妮灵泉与净水史莱姆晶珠调配的无醇冷露，澄澈甘冽。']
];

export const V19_ROAST_AND_MEAT_DISHES_45 = Object.freeze(RAW_ROAST_AND_MEATS_45.map(makeDishDef));
export const V19_RIVER_AND_SEAFOOD_DISHES_40 = Object.freeze(RAW_RIVER_AND_SEAFOOD_40.map(makeDishDef));
export const V19_SOUPS_HOTPOTS_AND_STAPLES_45 = Object.freeze(RAW_SOUPS_HOTPOTS_AND_STAPLES_45.map(makeDishDef));
export const V19_DESSERTS_COLDCUTS_AND_SNACKS_80 = Object.freeze(RAW_DESSERTS_COLDCUTS_AND_SNACKS_80.map(makeDishDef));

export const V19_NEW_CULINARY_DISHES_210 = Object.freeze([
  ...V19_ROAST_AND_MEAT_DISHES_45,
  ...V19_RIVER_AND_SEAFOOD_DISHES_40,
  ...V19_SOUPS_HOTPOTS_AND_STAPLES_45,
  ...V19_DESSERTS_COLDCUTS_AND_SNACKS_80
]);

export const V19_ALES_AND_BEERS_18 = Object.freeze(RAW_ALES_AND_BEERS_18.map(makeDrinkDef));
export const V19_WINES_AND_CIDERS_22 = Object.freeze(RAW_WINES_AND_CIDERS_22.map(makeDrinkDef));
export const V19_MEADS_SPIRITS_AND_EXOTICS_32 = Object.freeze(RAW_MEADS_SPIRITS_AND_EXOTICS_32.map(makeDrinkDef));
export const V19_TEAS_AND_NON_ALCOHOLIC_24 = Object.freeze(RAW_TEAS_AND_NON_ALCOHOLIC_24.map(makeDrinkDef));

export const V19_BEVERAGES_AND_WINES_96 = Object.freeze([
  ...V19_ALES_AND_BEERS_18,
  ...V19_WINES_AND_CIDERS_22,
  ...V19_MEADS_SPIRITS_AND_EXOTICS_32,
  ...V19_TEAS_AND_NON_ALCOHOLIC_24
]);

/**
 * Maps each of the 93 existing recipes from FishingAndCookingSystem.js onto
 * an authentic vessel from TABLEWARE_VESSELS_24_CATALOG and assigns a non-inflated
 * tavern/banquet menu price (1~18 GP everyday, 22~88 GP tier 3~4 feast) without mutating source.
 */
function normalizeLegacy93RecipeEntry(recipe, idx) {
  const hay = `${recipe.id || ''} ${recipe.name || ''} ${recipe.category || ''} ${recipe.cookingTechnique || ''}`.toLowerCase();
  const tier = Math.max(1, Math.min(4, Number(recipe.tier || 1)));
  let vesselId = 'vessel_gilded_porcelain_dinner_plate';
  let platingStyle = 'roast_slab';
  let isHot = true;
  let primaryHex = 0xc9782b;
  let secondaryHex = 0xf2d49b;
  let garnishHex = 0x3b873e;

  if (hay.includes('hotpot') || hay.includes('火锅')) {
    vesselId = 'vessel_copper_charcoal_hotpot';
    platingStyle = 'hotpot_simmer';
    primaryHex = 0xd94e28;
    secondaryHex = 0xf5dcb0;
  } else if (hay.includes('sashimi') || hay.includes('刺身') || hay.includes('生鱼')) {
    vesselId = 'vessel_hinoki_sashimi_boat';
    platingStyle = 'sashimi_ice';
    isHot = false;
    primaryHex = 0xe8644a;
    secondaryHex = 0xdff5ff;
  } else if (hay.includes('dumpling') || hay.includes('bun') || hay.includes('蒸') || hay.includes('饺')) {
    vesselId = 'vessel_bamboo_double_steamer';
    platingStyle = 'steamer_buns';
    primaryHex = 0xf7f2e6;
    secondaryHex = 0xe8a838;
  } else if (hay.includes('soup') || hay.includes('bisque') || hay.includes('浓汤') || hay.includes('汤') || hay.includes('羹')) {
    vesselId = 'vessel_blue_white_soup_bowl';
    platingStyle = 'stew_bowl';
    primaryHex = 0xe6a838;
    secondaryHex = 0xfaf5eb;
  } else if (hay.includes('stew') || hay.includes('braise') || hay.includes('慢炖') || hay.includes('煲') || hay.includes('焖')) {
    vesselId = 'vessel_earthenware_casserole';
    platingStyle = 'stew_bowl';
    primaryHex = 0x7d321e;
    secondaryHex = 0xc98a4b;
  } else if (hay.includes('steak') || hay.includes('grill') || hay.includes('pan_seared') || hay.includes('煎') || hay.includes('炙') || hay.includes('烤')) {
    vesselId = (idx & 1) === 0 ? 'vessel_cast_iron_sizzle_skillet' : 'vessel_walnut_charcuterie_board';
    platingStyle = 'steak_skillet';
    primaryHex = 0x8f3a22;
    secondaryHex = 0xe3a84b;
  } else if (hay.includes('tart') || hay.includes('pie') || hay.includes('cake') || hay.includes('pudding') || hay.includes('甜') || hay.includes('派') || hay.includes('糕')) {
    vesselId = (idx & 1) === 0 ? 'vessel_three_tier_silver_dessert_stand' : 'vessel_bronze_footed_compote';
    platingStyle = 'dessert_tart';
    isHot = false;
    primaryHex = 0xd98f38;
    secondaryHex = 0xfaf5eb;
  } else if (hay.includes('salad') || hay.includes('凉拌')) {
    vesselId = 'vessel_oak_salad_bowl_with_spoon';
    platingStyle = 'salad_bowl';
    isHot = false;
    primaryHex = 0x529e3e;
    secondaryHex = 0xe86f4a;
  } else if (hay.includes('rice') || hay.includes('饭')) {
    vesselId = 'vessel_granite_bibimbap_stone_bowl';
    platingStyle = 'stone_bowl_rice';
  }

  // Non-inflated pricing strictly partitioned into everyday 1~18 GP vs grand feast 22~88 GP
  let priceGp = 8;
  if (tier === 1) priceGp = 5 + (idx % 7); // 5..11 GP
  else if (tier === 2) priceGp = 11 + (idx % 8); // 11..18 GP
  else if (tier === 3) priceGp = 24 + ((idx * 3) % 24); // 24..47 GP
  else priceGp = 48 + ((idx * 5) % 41); // 48..88 GP

  const firstClause = String(recipe.flavorDesc || recipe.name || '精制传统料理。')
    .replace(/\s+/g, ' ')
    .split(/[。！？；]/)[0];

  return Object.freeze({
    ...recipe,
    nameZh: recipe.name,
    itemKind: 'dish',
    isBeverage: false,
    subCategory: 'legacy_culinary_93',
    originRegionZh: recipe.isDungeonMeshiRecipe ? '地下生态迷宫' : '四大王国经典',
    vesselId,
    priceGp,
    tier,
    isHot,
    platingStyle,
    foodPalette: Object.freeze({
      primaryHex,
      secondaryHex,
      garnishHex
    }),
    satiety: Number(recipe.nutritionProfile?.satietyScore) || (tier * 20),
    hydration: hay.includes('汤') || hay.includes('soup') ? 24 : 10,
    shortDescZh: clampStr28(firstClause)
  });
}

export const V19_LEGACY_RECIPES_93_PLATED = Object.freeze(
  CULINARY_RECIPES.slice(0, 93).map((r, i) => normalizeLegacy93RecipeEntry(r, i))
);

export const V19_EXPANDED_FOOD_AND_DRINK_399 = Object.freeze([
  ...V19_LEGACY_RECIPES_93_PLATED,
  ...V19_NEW_CULINARY_DISHES_210,
  ...V19_BEVERAGES_AND_WINES_96
]);

export const V19_FOOD_AND_DRINK_BY_ID = Object.freeze(
  Object.fromEntries(V19_EXPANDED_FOOD_AND_DRINK_399.map((entry) => [entry.id, entry]))
);

export function resolveFoodOrDrinkEntry(idOrObj) {
  if (!idOrObj) return V19_ROAST_AND_MEAT_DISHES_45[0];
  if (typeof idOrObj === 'string') {
    if (V19_FOOD_AND_DRINK_BY_ID[idOrObj]) return V19_FOOD_AND_DRINK_BY_ID[idOrObj];
    const byName = V19_EXPANDED_FOOD_AND_DRINK_399.find(
      (it) => it.name === idOrObj || it.nameZh === idOrObj
    );
    return byName || V19_ROAST_AND_MEAT_DISHES_45[0];
  }
  if (typeof idOrObj === 'object') {
    if (idOrObj.id && V19_FOOD_AND_DRINK_BY_ID[idOrObj.id]) {
      return { ...V19_FOOD_AND_DRINK_BY_ID[idOrObj.id], ...idOrObj };
    }
    return idOrObj;
  }
  return V19_ROAST_AND_MEAT_DISHES_45[0];
}

/* ============================================================================
 * 3. 3D STEPPED MICRO-VOXEL SCULPTOR FOR ALL 24 VESSELS & PLATED CONTENTS
 * ========================================================================== */

function hashInt3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return (h ^ (h >> 16)) >>> 0;
}

function quantizeRatioStage(ratioRaw = 1.0) {
  const r = Number.isFinite(Number(ratioRaw)) ? Math.max(0, Math.min(1, Number(ratioRaw))) : 1.0;
  if (r <= 0.04) return 0; // Empty finished plate / cup
  if (r <= 0.42) return 1; // Nearly finished (~30% left)
  if (r <= 0.78) return 2; // Half eaten (~65% left)
  return 3; // Freshly served full plate / full pour (100%)
}

function sculptDishFoodContents(vol, cx, baseFillY, cz, maxRadius, stage, palette, platingStyle) {
  if (stage <= 0) {
    // Finished meal: leave only 2~3 tiny glaze/sauce trace pixels on the plate floor
    vol.set(Math.round(cx - 1), baseFillY, Math.round(cz), palette.primaryHex, MAT_MATTE);
    vol.set(Math.round(cx + 1), baseFillY, Math.round(cz + 1), palette.secondaryHex, MAT_MATTE);
    return baseFillY + 1;
  }

  const scale = stage === 3 ? 1.0 : stage === 2 ? 0.74 : 0.46;
  const r = Math.max(1.8, maxRadius * scale);
  const pCol = palette.primaryHex || 0xb85228;
  const sCol = palette.secondaryHex || 0xf2cf78;
  const gCol = palette.garnishHex || 0x3b873e;

  if (platingStyle === 'stew_bowl' || platingStyle === 'hotpot_simmer') {
    const soupTop = baseFillY + (stage === 3 ? 2 : 1);
    vol.cylinder(
      cx,
      cz,
      baseFillY,
      soupTop,
      r,
      r,
      (x, _y, z) => (((x + z) % 3 === 0) ? sCol : pCol),
      MAT_MATTE
    );
    if (stage >= 2) {
      vol.box(cx - 2, soupTop, cz - 1, cx - 1, soupTop, cz, sCol, MAT_MATTE);
      vol.box(cx + 1, soupTop, cz, cx + 2, soupTop, cz + 1, pCol, MAT_MATTE);
      vol.set(Math.round(cx), soupTop, Math.round(cz - 1), gCol, MAT_MATTE);
      vol.set(Math.round(cx + 1), soupTop, Math.round(cz + 1), gCol, MAT_MATTE);
    }
    return soupTop + 1;
  }

  if (platingStyle === 'noodle_bowl' || platingStyle === 'stone_bowl_rice') {
    const moundH = stage === 3 ? 2.4 : 1.5;
    vol.ellipsoid(
      cx,
      baseFillY + 1,
      cz,
      r,
      moundH,
      r,
      (x, y, z) => (hashInt3(x, y, z) % 3 === 0 ? pCol : sCol),
      MAT_MATTE
    );
    if (stage >= 2) {
      vol.box(cx - 2, baseFillY + 2, cz - 1, cx + 1, baseFillY + 3, cz + 1, pCol, MAT_MATTE);
      vol.set(Math.round(cx), baseFillY + 3, Math.round(cz), gCol, MAT_MATTE);
    }
    return Math.ceil(baseFillY + moundH + 2);
  }

  if (platingStyle === 'steamer_buns') {
    const bunOffsets =
      stage === 3
        ? [[-2.2, -1.8], [2.2, -1.8], [-2.2, 2.0], [2.2, 2.0], [0, 0.1]]
        : stage === 2
          ? [[-2.0, -1.5], [2.0, -1.5], [0, 1.8]]
          : [[0, 0]];
    for (const [dx, dz] of bunOffsets) {
      vol.ellipsoid(cx + dx, baseFillY + 1.2, cz + dz, 1.7, 1.5, 1.7, pCol, MAT_MATTE);
      vol.set(Math.round(cx + dx), Math.round(baseFillY + 2.5), Math.round(cz + dz), sCol, MAT_MATTE);
    }
    return baseFillY + 4;
  }

  if (platingStyle === 'sashimi_ice' || platingStyle === 'lobster_platter') {
    vol.cylinder(cx, cz, baseFillY, baseFillY + 1, r, r, sCol, MAT_MATTE);
    const sliceCount = stage === 3 ? 4 : stage === 2 ? 2 : 1;
    for (let i = 0; i < sliceCount; i++) {
      const sx = Math.round(cx - r * 0.6 + i * 1.8);
      vol.box(sx, baseFillY + 1, Math.round(cz - 2), sx + 1, baseFillY + 2, Math.round(cz + 2), pCol, MAT_MATTE);
    }
    vol.set(Math.round(cx - r * 0.5), baseFillY + 2, Math.round(cz), gCol, MAT_MATTE);
    return baseFillY + 3;
  }

  if (platingStyle === 'skewers_board' || platingStyle === 'cold_cuts' || platingStyle === 'flatbread_board') {
    const count = stage === 3 ? 3 : stage === 2 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const zOff = Math.round(cz - 2 + i * 2);
      vol.box(Math.round(cx - r), baseFillY, zOff, Math.round(cx + r), baseFillY + 1, zOff + 1, pCol, MAT_MATTE);
      vol.set(Math.round(cx - 1 + i), baseFillY + 2, zOff, sCol, MAT_MATTE);
    }
    vol.set(Math.round(cx + 2), baseFillY + 2, Math.round(cz), gCol, MAT_MATTE);
    return baseFillY + 3;
  }

  // Default roast_slab / steak_skillet / seafood_fillet / dessert_tart / salad_bowl / bread_basket
  const slabRx = r;
  const slabRz = Math.max(1.6, r * 0.78);
  const slabRy = stage === 3 ? 2.2 : stage === 2 ? 1.6 : 1.1;
  vol.ellipsoid(
    cx,
    baseFillY + slabRy * 0.55,
    cz,
    slabRx,
    slabRy,
    slabRz,
    (x, y, z) => (((x + y + z) % 4 === 0) ? sCol : pCol),
    MAT_MATTE
  );
  if (stage >= 2) {
    vol.set(Math.round(cx - 1), Math.round(baseFillY + slabRy + 1), Math.round(cz), gCol, MAT_MATTE);
    vol.set(Math.round(cx + 1), Math.round(baseFillY + slabRy + 1), Math.round(cz - 1), gCol, MAT_MATTE);
  }
  return Math.ceil(baseFillY + slabRy + 2);
}

function sculptVesselAndFoodVolume(vesselSpec, entry, stage = 3) {
  const [gx, gy, gz] = vesselSpec.gridSize;
  const vol = new MicroVoxelVolume(gx, gy, gz);
  const cx = (gx - 1) * 0.5;
  const cz = (gz - 1) * 0.5;
  const pal = entry?.foodPalette || {
    primaryHex: 0xb85228,
    secondaryHex: 0xf2cf78,
    garnishHex: 0x3b873e
  };
  const style = entry?.platingStyle || 'roast_slab';
  let steamTopVoxelY = 8;

  switch (vesselSpec.id) {
    case 'vessel_blue_white_soup_bowl': {
      vol.cylinder(cx, cz, 0, 2, 4.2, 4.6, 0xe2e8f0, MAT_MATTE);
      for (let y = 2; y <= 8; y++) {
        const rad = 4.8 + (y - 2) * 0.62;
        vol.cylinder(
          cx,
          cz,
          y,
          y + 1,
          rad,
          rad,
          (x, yy, z) => (yy === 8 || yy === 5 ? (((x + z) & 1) ? 0x2b4c9e : 0xf8fafc) : 0xf8fafc),
          MAT_MATTE
        );
        if (y >= 3) {
          vol.cylinder(cx, cz, y, y + 1, rad - 1.25, rad - 1.25, 0);
        }
      }
      vol.line(cx + 2, 6, cz - 1, cx + 7, 11, cz - 5, 0.75, 0xf8fafc, MAT_MATTE);
      steamTopVoxelY = sculptDishFoodContents(vol, cx, 5, cz, 6.4, stage, pal, 'stew_bowl');
      break;
    }

    case 'vessel_walnut_charcuterie_board': {
      vol.box(2, 0, 2, gx - 3, 2, gz - 3, (x, _y, z) => (((x + z) % 3 === 0) ? 0x4a2f1d : 0x5c3a24), MAT_MATTE);
      vol.box(gx - 5, 1, Math.round(cz - 2), gx - 4, 2, Math.round(cz + 2), 0); // Carved handle slot
      vol.set(2, 2, 2, 0xd4a353, MAT_METAL);
      vol.set(2, 2, gz - 3, 0xd4a353, MAT_METAL);
      steamTopVoxelY = sculptDishFoodContents(vol, cx - 1, 3, cz, 7.2, stage, pal, style);
      break;
    }

    case 'vessel_cast_iron_sizzle_skillet': {
      // Warm oak wooden under-liner trivet
      vol.cylinder(cx - 1, cz, 0, 2, 7.8, 8.2, 0x8c5a32, MAT_MATTE);
      // Seasoned black cast-iron skillet + handle
      vol.cylinder(cx - 1, cz, 2, 5, 6.8, 7.3, 0x22252a, MAT_METAL);
      vol.cylinder(cx - 1, cz, 3, 5, 5.7, 5.9, 0);
      vol.box(Math.round(cx + 6), 3, Math.round(cz - 1), gx - 2, 4, Math.round(cz + 1), 0x22252a, MAT_METAL);
      steamTopVoxelY = sculptDishFoodContents(vol, cx - 1, 3, cz, 5.2, stage, pal, style);
      break;
    }

    case 'vessel_copper_charcoal_hotpot': {
      // Base furnace pedestal with glowing ember window
      vol.cylinder(cx, cz, 0, 4, 4.4, 3.8, 0x9c4e28, MAT_METAL);
      vol.set(Math.round(cx), 2, Math.round(cz + 3), 0xff591f, MAT_EMISSIVE);
      vol.set(Math.round(cx), 2, Math.round(cz - 3), 0xff591f, MAT_EMISSIVE);
      // Wide copper basin
      for (let y = 4; y <= 9; y++) {
        const rad = 4.6 + Math.sin(((y - 4) / 5) * Math.PI * 0.7) * 3.4;
        vol.cylinder(cx, cz, y, y + 1, rad, rad, 0xc96534, MAT_METAL);
        if (y >= 6) vol.cylinder(cx, cz, y, y + 1, rad - 1.2, rad - 1.2, 0);
      }
      // Twin brass ring handles
      vol.box(2, 7, Math.round(cz - 1), 3, 8, Math.round(cz + 1), 0xe0b252, MAT_METAL);
      vol.box(gx - 4, 7, Math.round(cz - 1), gx - 3, 8, Math.round(cz + 1), 0xe0b252, MAT_METAL);
      steamTopVoxelY = sculptDishFoodContents(vol, cx, 7, cz, 6.2, stage, pal, 'hotpot_simmer');
      // Central copper chimney rising above broth
      vol.cylinder(cx, cz, 4, 15, 1.6, 1.3, 0xb85628, MAT_METAL);
      vol.set(Math.round(cx), 14, Math.round(cz), 0xff7b29, MAT_EMISSIVE);
      steamTopVoxelY = Math.max(steamTopVoxelY, 15);
      break;
    }

    case 'vessel_bamboo_double_steamer': {
      for (let tierIdx = 0; tierIdx < 2; tierIdx++) {
        const y0 = tierIdx * 5;
        vol.cylinder(
          cx,
          cz,
          y0,
          y0 + 5,
          7.4,
          7.4,
          (x, y, z) => ((y === y0 + 2 || ((x + z) & 1) === 0) ? 0xc9aa6b : 0xb39254),
          MAT_MATTE
        );
        vol.cylinder(cx, cz, y0 + 1, y0 + 5, 6.1, 6.1, 0);
        // Slatted bamboo floor
        vol.cylinder(cx, cz, y0 + 1, y0 + 2, 6.1, 6.1, 0xa38448, MAT_MATTE);
      }
      steamTopVoxelY = sculptDishFoodContents(vol, cx, 7, cz, 5.4, stage, pal, 'steamer_buns');
      break;
    }

    case 'vessel_earthenware_casserole': {
      vol.cylinder(cx, cz, 0, 2, 5.2, 5.6, 0x613822, MAT_MATTE);
      for (let y = 2; y <= 8; y++) {
        const rad = 5.8 + Math.sin(((y - 2) / 6) * Math.PI * 0.75) * 1.8;
        vol.cylinder(cx, cz, y, y + 1, rad, rad, y === 8 ? 0x8c5332 : 0x734126, MAT_MATTE);
        if (y >= 4) vol.cylinder(cx, cz, y, y + 1, rad - 1.3, rad - 1.3, 0);
      }
      vol.box(2, 6, Math.round(cz - 1), 4, 8, Math.round(cz + 1), 0x613822, MAT_MATTE);
      vol.box(gx - 5, 6, Math.round(cz - 1), gx - 3, 8, Math.round(cz + 1), 0x613822, MAT_MATTE);
      steamTopVoxelY = sculptDishFoodContents(vol, cx, 6, cz, 5.8, stage, pal, 'stew_bowl');
      break;
    }

    case 'vessel_gilded_porcelain_dinner_plate': {
      vol.cylinder(cx, cz, 0, 1, 6.4, 7.2, 0xeae6df, MAT_MATTE);
      vol.cylinder(
        cx,
        cz,
        1,
        3,
        7.4,
        9.4,
        (x, _y, z) => {
          const d = Math.hypot(x - cx, z - cz);
          return d >= 8.3 ? 0xe5b84b : 0xfcfbf7;
        },
        MAT_MATTE
      );
      vol.cylinder(cx, cz, 2, 3, 6.6, 6.6, 0);
      steamTopVoxelY = sculptDishFoodContents(vol, cx, 2, cz, 5.8, stage, pal, style);
      break;
    }

    case 'vessel_hinoki_sashimi_boat': {
      for (let x = 2; x <= gx - 3; x++) {
        const u = (x - 2) / Math.max(1, gx - 5);
        const halfW = Math.max(1.2, Math.sin(Math.pow(u, 0.85) * Math.PI) * 5.4);
        const keelY = u > 0.78 ? Math.round((u - 0.78) * 12) : 0;
        const gunwaleY = 4 + (u > 0.72 ? Math.round((u - 0.72) * 14) : 0);
        vol.box(
          x,
          keelY,
          Math.round(cz - halfW),
          x,
          gunwaleY,
          Math.round(cz + halfW),
          0xdfc18d,
          MAT_MATTE
        );
        if (halfW > 2.3 && x < gx - 7) {
          vol.box(x, 2, Math.round(cz - halfW + 1.2), x, gunwaleY, Math.round(cz + halfW - 1.2), 0);
        }
      }
      if (stage > 0) {
        // Crushed ice bed inside cypress hull
        vol.box(5, 2, Math.round(cz - 3), gx - 9, 3, Math.round(cz + 3), 0xdff5ff, MAT_MATTE);
      }
      steamTopVoxelY = sculptDishFoodContents(vol, cx - 2, 4, cz, 5.5, stage, pal, 'sashimi_ice');
      break;
    }

    case 'vessel_three_tier_silver_dessert_stand': {
      // Silver pedestal & central spindle + top carry ring
      vol.cylinder(cx, cz, 0, 2, 4.4, 3.2, 0xcfd6e0, MAT_METAL);
      vol.box(Math.round(cx), 1, Math.round(cz), Math.round(cx), 20, Math.round(cz), 0xd8dee8, MAT_METAL);
      vol.box(Math.round(cx - 1), 20, Math.round(cz), Math.round(cx + 1), 22, Math.round(cz), 0xe2e8f0, MAT_METAL);
      const tiers = [
        { y: 3, r: 8.2 },
        { y: 10, r: 6.4 },
        { y: 16, r: 4.8 }
      ];
      for (let ti = 0; ti < tiers.length; ti++) {
        const t = tiers[ti];
        vol.cylinder(
          cx,
          cz,
          t.y,
          t.y + 1,
          t.r,
          t.r,
          (x, _y, z) => (Math.hypot(x - cx, z - cz) > t.r - 1.1 ? 0xd8dee8 : 0xfcfbf7),
          MAT_MATTE
        );
        if (stage > ti) {
          vol.ellipsoid(cx - 2, t.y + 2, cz, 1.5, 1.3, 1.5, pal.primaryHex, MAT_MATTE);
          vol.ellipsoid(cx + 2, t.y + 2, cz, 1.5, 1.3, 1.5, pal.secondaryHex, MAT_MATTE);
          vol.set(Math.round(cx), t.y + 2, Math.round(cz + 1), pal.garnishHex, MAT_MATTE);
        }
      }
      steamTopVoxelY = 21;
      break;
    }

    case 'vessel_lotus_leaf_bamboo_basket': {
      vol.box(
        3,
        0,
        3,
        gx - 4,
        4,
        gz - 4,
        (x, y, z) => (((x + y + z) & 1) ? 0xc8a968 : 0xab8b4b),
        MAT_MATTE
      );
      vol.box(4, 1, 4, gx - 5, 4, gz - 5, 0);
      // Fresh emerald lotus leaf lining overhanging corners
      vol.box(4, 1, 4, gx - 5, 2, gz - 5, 0x2f7d38, MAT_MATTE);
      vol.set(3, 4, 3, 0x3b9644, MAT_MATTE);
      vol.set(gx - 4, 4, gz - 4, 0x3b9644, MAT_MATTE);
      steamTopVoxelY = sculptDishFoodContents(vol, cx, 3, cz, 5.6, stage, pal, style);
      break;
    }

    case 'vessel_granite_bibimbap_stone_bowl': {
      for (let y = 0; y <= 7; y++) {
        const rad = 5.4 + (y / 7) * 2.0;
        vol.cylinder(
          cx,
          cz,
          y,
          y + 1,
          rad,
          rad,
          (x, yy, z) => (hashInt3(x, yy, z) % 3 === 0 ? 0x4b525c : 0x343940),
          MAT_MATTE
        );
        if (y >= 2) vol.cylinder(cx, cz, y, y + 1, rad - 1.5, rad - 1.5, 0);
      }
      steamTopVoxelY = sculptDishFoodContents(vol, cx, 4, cz, 5.2, stage, pal, 'stone_bowl_rice');
      break;
    }

    case 'vessel_bronze_footed_compote': {
      vol.cylinder(cx, cz, 0, 2, 4.6, 3.2, 0x6e5a38, MAT_METAL);
      vol.cylinder(cx, cz, 2, 7, 1.7, 1.9, 0x7d6842, MAT_METAL);
      vol.cylinder(cx, cz, 7, 10, 3.8, 7.8, 0x8c7448, MAT_METAL);
      vol.cylinder(cx, cz, 8, 10, 6.4, 6.4, 0);
      steamTopVoxelY = sculptDishFoodContents(vol, cx, 8, cz, 5.4, stage, pal, style);
      break;
    }

    case 'vessel_wicker_bread_basket': {
      vol.ellipsoid(
        cx,
        3,
        cz,
        9.4,
        3.5,
        6.8,
        (x, y, z) => (((x + y + z) & 1) ? 0xc99648 : 0xa87832),
        MAT_MATTE
      );
      vol.ellipsoid(cx, 4.2, cz, 7.8, 3.2, 5.4, 0);
      // Red-and-cream checkered linen cloth liner
      vol.box(
        Math.round(cx - 6),
        2,
        Math.round(cz - 4),
        Math.round(cx + 6),
        3,
        Math.round(cz + 4),
        (x, _y, z) => (((x + z) & 1) ? 0xc9342b : 0xf7f2e6),
        MAT_MATTE
      );
      steamTopVoxelY = sculptDishFoodContents(vol, cx, 4, cz, 6.2, stage, pal, style);
      break;
    }

    case 'vessel_oak_salad_bowl_with_spoon': {
      for (let y = 0; y <= 7; y++) {
        const rad = 4.6 + Math.sin((y / 7) * Math.PI * 0.65) * 3.4;
        vol.cylinder(cx, cz, y, y + 1, rad, rad, (y & 1) ? 0x9e6b3b : 0x8a5b2e, MAT_MATTE);
        if (y >= 2) vol.cylinder(cx, cz, y, y + 1, rad - 1.2, rad - 1.2, 0);
      }
      vol.line(cx + 2, 5, cz, cx + 8, 11, cz - 4, 0.8, 0xc99658, MAT_MATTE);
      steamTopVoxelY = sculptDishFoodContents(vol, cx, 4, cz, 6.0, stage, pal, 'salad_bowl');
      break;
    }

    // ---- 10 Drinkware & Tea Vessels ----
    case 'vessel_iron_hooped_oak_tankard': {
      const mugCx = cx - 1.5;
      for (let y = 0; y <= 12; y++) {
        const isHoop = y === 2 || y === 9;
        vol.cylinder(
          mugCx,
          cz,
          y,
          y + 1,
          4.8,
          4.6,
          isHoop ? 0x2c3038 : ((y & 1) ? 0x855329 : 0x734621),
          isHoop ? MAT_METAL : MAT_MATTE
        );
        if (y >= 2) vol.cylinder(mugCx, cz, y, y + 1, 3.4, 3.4, 0);
      }
      // Sturdy oak D-handle on +X
      vol.box(Math.round(mugCx + 4), 3, Math.round(cz - 1), Math.round(mugCx + 7), 10, Math.round(cz + 1), 0x734621, MAT_MATTE);
      vol.box(Math.round(mugCx + 4), 5, Math.round(cz - 1), Math.round(mugCx + 5), 8, Math.round(cz + 1), 0);
      if (stage > 0) {
        const fillTop = stage === 3 ? 12 : stage === 2 ? 9 : 5;
        vol.cylinder(mugCx, cz, 2, fillTop, 3.3, 3.3, pal.primaryHex, MAT_MATTE);
        if (stage === 3) {
          // Iconic overflowing snowy-white beer/milk foam crown cascading down one side
          vol.ellipsoid(mugCx, 13, cz, 4.4, 2.1, 4.4, pal.secondaryHex || 0xffffff, MAT_MATTE);
          vol.box(Math.round(mugCx - 4), 8, Math.round(cz + 2), Math.round(mugCx - 3), 13, Math.round(cz + 3), pal.secondaryHex || 0xffffff, MAT_MATTE);
        }
      }
      steamTopVoxelY = 15;
      break;
    }

    case 'vessel_chased_silver_wine_goblet': {
      vol.cylinder(cx, cz, 0, 2, 3.6, 2.2, 0xcbd2dc, MAT_METAL);
      vol.cylinder(cx, cz, 2, 8, 1.1, 1.1, 0xd8dfe8, MAT_METAL);
      vol.sphere(cx, 5, cz, 1.6, 0xe5b84b, MAT_METAL);
      for (let y = 8; y <= 15; y++) {
        const rad = 2.0 + ((y - 8) / 7) * 2.4;
        vol.cylinder(
          cx,
          cz,
          y,
          y + 1,
          rad,
          rad,
          y === 12 ? 0xe5b84b : 0xd8dfe8,
          MAT_METAL
        );
        if (y >= 9) vol.cylinder(cx, cz, y, y + 1, rad - 1.0, rad - 1.0, 0);
      }
      if (stage > 0) {
        const wineTop = stage === 3 ? 14 : stage === 2 ? 12 : 10;
        vol.cylinder(cx, cz, 9, wineTop, 2.8, 3.1, pal.primaryHex, MAT_MATTE);
      }
      steamTopVoxelY = 16;
      break;
    }

    case 'vessel_crystal_champagne_flute': {
      vol.cylinder(cx, cz, 0, 1, 3.2, 2.4, 0xdbeafe, MAT_MATTE);
      vol.box(Math.round(cx), 1, Math.round(cz), Math.round(cx), 8, Math.round(cz), 0xe0f2fe, MAT_MATTE);
      for (let y = 8; y <= 18; y++) {
        const rad = 2.0 + ((y - 8) / 10) * 0.9;
        vol.cylinder(cx, cz, y, y + 1, rad, rad, 0xdbeafe, MAT_MATTE);
        if (y >= 9) vol.cylinder(cx, cz, y, y + 1, rad - 0.85, rad - 0.85, 0);
      }
      if (stage > 0) {
        const liqTop = stage === 3 ? 17 : stage === 2 ? 14 : 11;
        vol.cylinder(cx, cz, 9, liqTop, 1.8, 1.9, pal.primaryHex, MAT_MATTE);
        if (stage >= 2) {
          vol.set(Math.round(cx), liqTop, Math.round(cz), pal.secondaryHex || 0xffffff, MAT_EMISSIVE);
        }
      }
      steamTopVoxelY = 19;
      break;
    }

    case 'vessel_red_clay_sealed_wine_jar_and_bowl': {
      // Plump stoneware wine jar on left + crimson cloth mud seal
      const jx = 7.5;
      for (let y = 0; y <= 13; y++) {
        const u = y / 13;
        const rad = y >= 11 ? 3.2 : 3.8 + Math.sin(u * Math.PI) * 2.8;
        const col = y >= 11 ? 0xb8241e : 0x6e3d24;
        vol.cylinder(jx, cz, y, y + 1, rad, rad, col, MAT_MATTE);
      }
      // Wide rough clay drinking bowl on right
      const bx = 18.0;
      for (let y = 0; y <= 5; y++) {
        const rad = 2.8 + y * 0.45;
        vol.cylinder(bx, cz, y, y + 1, rad, rad, 0x855236, MAT_MATTE);
        if (y >= 1) vol.cylinder(bx, cz, y, y + 1, rad - 1.0, rad - 1.0, 0);
      }
      if (stage > 0) {
        const bowlTop = stage === 3 ? 5 : stage === 2 ? 4 : 2;
        vol.cylinder(bx, cz, 1, bowlTop, 3.4, 3.6, pal.primaryHex, MAT_MATTE);
      }
      steamTopVoxelY = 10;
      break;
    }

    case 'vessel_swan_neck_glass_decanter': {
      const dx = 7.5;
      for (let y = 0; y <= 8; y++) {
        const rad = 3.2 + Math.sin((y / 8) * Math.PI) * 2.8;
        vol.cylinder(dx, cz, y, y + 1, rad, rad, 0xdbeafe, MAT_MATTE);
        if (y >= 1 && y <= 7) {
          vol.cylinder(dx, cz, y, y + 1, Math.max(1.8, rad - 1.1), Math.max(1.8, rad - 1.1), 0);
        }
      }
      if (stage > 0) {
        const fillH = stage === 3 ? 6 : stage === 2 ? 4 : 2;
        for (let y = 1; y < 1 + fillH; y++) {
          const innerR = Math.max(1.7, 3.2 + Math.sin((y / 8) * Math.PI) * 2.8 - 1.15);
          vol.cylinder(dx, cz, y, y + 1, innerR, innerR, pal.primaryHex, MAT_MATTE);
        }
      }
      // Curved swan-neck spout
      vol.line(dx, 8, cz, dx - 2, 13, cz, 1.3, 0xdbeafe, MAT_MATTE);
      vol.line(dx - 2, 13, cz, dx + 2, 17, cz, 1.1, 0xdbeafe, MAT_MATTE);
      // Side tasting tumbler
      const gx2 = 15.5;
      vol.cylinder(gx2, cz, 0, 6, 2.4, 2.6, 0xdbeafe, MAT_MATTE);
      vol.cylinder(gx2, cz, 1, 6, 1.5, 1.6, 0);
      if (stage > 0) {
        vol.cylinder(gx2, cz, 1, stage >= 2 ? 5 : 3, 1.5, 1.5, pal.primaryHex, MAT_MATTE);
      }
      steamTopVoxelY = 17;
      break;
    }

    case 'vessel_dwarven_twin_ear_pewter_cup': {
      for (let y = 0; y <= 11; y++) {
        const col = y === 3 || y === 9 ? 0xc99a48 : 0x8b939e;
        vol.cylinder(cx, cz, y, y + 1, 4.2, 4.5, col, MAT_METAL);
        if (y >= 2) vol.cylinder(cx, cz, y, y + 1, 3.1, 3.3, 0);
      }
      // Twin angular dwarven handles on -X and +X
      vol.box(1, 4, Math.round(cz - 1), 3, 9, Math.round(cz + 1), 0x8b939e, MAT_METAL);
      vol.box(gx - 4, 4, Math.round(cz - 1), gx - 2, 9, Math.round(cz + 1), 0x8b939e, MAT_METAL);
      if (stage > 0) {
        const fillTop = stage === 3 ? 10 : stage === 2 ? 8 : 4;
        vol.cylinder(cx, cz, 2, fillTop, 3.1, 3.1, pal.primaryHex, MAT_MATTE);
      }
      steamTopVoxelY = 12;
      break;
    }

    case 'vessel_steppe_oxhorn_kumis_horn': {
      // Carved dark wood cradle stand
      vol.box(5, 0, Math.round(cz - 3), 13, 2, Math.round(cz + 3), 0x5c3820, MAT_MATTE);
      vol.box(7, 2, Math.round(cz - 2), 8, 6, Math.round(cz + 2), 0x5c3820, MAT_MATTE);
      // Curved oxhorn body sweeping from low tip (-X) up to wide brass-rimmed mouth (+X)
      for (let s = 0; s <= 14; s++) {
        const u = s / 14;
        const hx = 3 + u * 12;
        const hy = 3 + u * u * 10;
        const hr = 1.0 + u * 2.8;
        const hornCol = u > 0.88 ? 0xd4a353 : u < 0.35 ? 0x2c2a29 : 0xebe3d0;
        vol.sphere(hx, hy, cz, hr, hornCol, u > 0.88 ? MAT_METAL : MAT_MATTE);
      }
      vol.cylinder(15, cz, 11, 15, 2.4, 2.5, 0);
      if (stage > 0) {
        const hornFillTop = stage === 3 ? 15 : stage === 2 ? 14 : 12;
        vol.cylinder(15, cz, 11, hornFillTop, 2.3, 2.3, pal.primaryHex, MAT_MATTE);
      }
      steamTopVoxelY = 16;
      break;
    }

    case 'vessel_celadon_sake_flask_and_cups': {
      // Black lacquered wooden tray
      vol.box(1, 0, 2, gx - 2, 1, gz - 3, 0x241d1a, MAT_MATTE);
      // Jade-celadon narrow-neck tokuri sake flask
      const fx = 6.5;
      for (let y = 1; y <= 13; y++) {
        const rad = y <= 7 ? 2.4 + Math.sin((y / 7) * Math.PI) * 1.8 : y <= 10 ? 1.5 : 2.1;
        vol.cylinder(fx, cz, y, y + 1, rad, rad, 0x9ec7b8, MAT_MATTE);
      }
      // Twin miniature ochoko sake cups
      const sakeCups = [[14, cz - 2.5], [14, cz + 2.5]];
      for (let ci = 0; ci < sakeCups.length; ci++) {
        const [cupX, cupZ] = sakeCups[ci];
        vol.cylinder(cupX, cupZ, 1, 5, 2.0, 2.2, 0x9ec7b8, MAT_MATTE);
        vol.cylinder(cupX, cupZ, 2, 5, 1.3, 1.4, 0);
        if (stage === 3 || (stage === 2 && ci === 0)) {
          vol.cylinder(cupX, cupZ, 2, 5, 1.3, 1.3, pal.primaryHex, MAT_MATTE);
        } else if (stage >= 1 && ci === 0) {
          vol.cylinder(cupX, cupZ, 2, 3, 1.3, 1.3, pal.primaryHex, MAT_MATTE);
        } else if (stage === 2 && ci === 1) {
          vol.cylinder(cupX, cupZ, 2, 3, 1.3, 1.3, pal.primaryHex, MAT_MATTE);
        }
      }
      steamTopVoxelY = 14;
      break;
    }

    case 'vessel_zisha_teapot_and_twin_cups': {
      // Slotted bamboo tea tray
      vol.box(1, 0, 1, gx - 2, 1, gz - 2, (x, _y, z) => (((x + z) & 1) ? 0xb89652 : 0x9e7d3e), MAT_MATTE);
      // Yixing purple-clay round teapot + spout + handle + lid pearl
      const tx = 7.0;
      vol.ellipsoid(tx, 5, cz, 4.4, 3.6, 4.4, 0x6b362a, MAT_MATTE);
      vol.cylinder(tx, cz, 8, 9, 2.6, 2.4, 0x7a3e30, MAT_MATTE);
      vol.set(Math.round(tx), 9, Math.round(cz), 0x8c4738, MAT_MATTE);
      vol.line(tx + 3, 5, cz, tx + 6, 8, cz, 0.9, 0x6b362a, MAT_MATTE); // Spout
      vol.box(2, 4, Math.round(cz), 3, 7, Math.round(cz), 0x6b362a, MAT_MATTE); // Handle
      // Two zisha teacups with white porcelain interior
      const teaCups = [[16, cz - 3], [16, cz + 3]];
      for (let ci = 0; ci < teaCups.length; ci++) {
        const [cupX, cupZ] = teaCups[ci];
        vol.cylinder(cupX, cupZ, 1, 5, 2.2, 2.5, 0x6b362a, MAT_MATTE);
        vol.cylinder(cupX, cupZ, 2, 5, 1.5, 1.6, 0);
        if (stage === 3 || (stage === 2 && ci === 0)) {
          vol.cylinder(cupX, cupZ, 2, 5, 1.4, 1.5, pal.primaryHex, MAT_MATTE);
        } else if (stage >= 1 && ci === 0) {
          vol.cylinder(cupX, cupZ, 2, 3, 1.4, 1.4, pal.primaryHex, MAT_MATTE);
        } else if (stage === 2 && ci === 1) {
          vol.cylinder(cupX, cupZ, 2, 3, 1.4, 1.4, pal.primaryHex, MAT_MATTE);
        }
      }
      steamTopVoxelY = 11;
      break;
    }

    case 'vessel_sailor_brass_hip_flask':
    default: {
      // Brass pocket hip flask with brown leather belly wrap & screw cap
      const fx = 6.5;
      vol.box(
        Math.round(fx - 3),
        0,
        Math.round(cz - 2),
        Math.round(fx + 3),
        12,
        Math.round(cz + 2),
        (_x, y) => (y >= 3 && y <= 9 ? 0x633b20 : 0xd4a348),
        MAT_METAL
      );
      vol.cylinder(fx, cz, 12, 15, 1.3, 1.3, 0xe5b84b, MAT_METAL);
      // Small metal shot cap beside flask
      const sx = 12.5;
      vol.cylinder(sx, cz, 0, 5, 1.9, 2.1, 0xcbd2dc, MAT_METAL);
      vol.cylinder(sx, cz, 1, 5, 1.2, 1.3, 0);
      if (stage > 0) {
        const shotTop = stage === 3 ? 5 : stage === 2 ? 3 : 2;
        vol.cylinder(sx, cz, 1, shotTop, 1.2, 1.2, pal.primaryHex, MAT_MATTE);
      }
      steamTopVoxelY = 15;
      break;
    }
  }

  return { vol, steamTopVoxelY };
}

// The table's existing subtree ledger owns both the thermal geometry and its
// material. Keep animation handles outside serializable Three userData.
const thermalVisuals = new WeakMap();

export function buildPlaceSettingCutleryAndMat3D(cutleryStyle = 'chopsticks', sharedMats = {}) {
  const vs = 0.016;
  const vol = new MicroVoxelVolume(32, 3, 22);
  // Woven bamboo / linen tabletop placemat (y = 0)
  vol.box(
    2,
    0,
    2,
    29,
    0,
    19,
    (x, _y, z) => {
      if (x === 2 || x === 29 || z === 2 || z === 19) return 0x8f5d32;
      return ((x + z) & 1) ? 0xd8c39e : 0xcbb288;
    },
    MAT_MATTE
  );

  if (cutleryStyle === 'knife_fork') {
    // Left steel fork (x = 3..4)
    vol.box(3, 1, 5, 4, 1, 13, 0x6e4427, MAT_MATTE);
    vol.box(3, 1, 13, 4, 1, 17, 0xd8dee8, MAT_METAL);
    // Right steel steak knife (x = 27..28)
    vol.box(27, 1, 5, 28, 1, 12, 0x6e4427, MAT_MATTE);
    vol.box(27, 1, 12, 28, 1, 18, 0xe2e8f0, MAT_METAL);
  } else {
    // Ceramic chopstick rest + twin hardwood chopsticks along front edge
    vol.box(23, 1, 4, 25, 2, 5, 0xf8fafc, MAT_MATTE);
    vol.box(7, 1, 4, 26, 1, 4, 0x5c341d, MAT_MATTE);
    vol.box(7, 1, 5, 26, 1, 5, 0x5c341d, MAT_MATTE);
  }

  const group = buildVoxelMeshGroup(
    vol,
    vs,
    { x: -16 * vs, y: 0, z: -11 * vs },
    sharedMats
  );
  group.name = `table_placemat_${cutleryStyle}`;
  return group;
}

const _VESSEL_GEOM_PROTO_CACHE = new Map();

/**
 * Builds a complete 3D stepped micro-voxel vessel + food/liquid mesh group
 * for any of the 399 dishes/beverages and any of the 24 tableware archetypes.
 */
export function buildPlatedFoodAndVesselMesh3D(itemOrOptions = {}, sharedMats = {}) {
  const opts =
    typeof itemOrOptions === 'string' ? { itemId: itemOrOptions } : itemOrOptions || {};
  const source = opts.entry || opts.itemId || opts.dishId || opts.drinkId || opts;
  const entry = resolveFoodOrDrinkEntry(source);
  const vesselId =
    opts.vesselId && TABLEWARE_VESSELS_24_CATALOG[opts.vesselId]
      ? opts.vesselId
      : TABLEWARE_VESSELS_24_CATALOG[entry.vesselId]
        ? entry.vesselId
        : entry.isBeverage
          ? 'vessel_iron_hooped_oak_tankard'
          : 'vessel_gilded_porcelain_dinner_plate';
  const vesselSpec = TABLEWARE_VESSELS_24_CATALOG[vesselId];
  const vs = vesselSpec.voxelSizeM;
  const stage =
    opts.stage !== undefined
      ? Math.max(0, Math.min(3, Number(opts.stage) | 0))
      : quantizeRatioStage(opts.remainingRatio ?? 1.0);

  const cacheKey = `${vesselSpec.id}::${entry.id}::s${stage}`;
  const hasCustomMats = Boolean(sharedMats && (sharedMats.pbrMaterial || sharedMats.emissiveMaterial));
  let cached = !hasCustomMats ? _VESSEL_GEOM_PROTO_CACHE.get(cacheKey) : null;

  if (!cached) {
    const { vol, steamTopVoxelY } = sculptVesselAndFoodVolume(vesselSpec, entry, stage);
    let filledVoxelCount = 0;
    for (let i = 0; i < vol.data.length; i++) {
      if (vol.data[i] !== 0) filledVoxelCount++;
    }
    const [gx, , gz] = vesselSpec.gridSize;
    const protoGroup = buildVoxelMeshGroup(
      vol,
      vs,
      { x: -gx * 0.5 * vs, y: 0, z: -gz * 0.5 * vs },
      sharedMats
    );
    cached = {
      protoGroup,
      filledVoxelCount,
      steamOriginY: steamTopVoxelY * vs
    };
    if (!hasCustomMats) {
      protoGroup.traverse((child) => {
        if (child?.geometry) {
          child.geometry.userData = child.geometry.userData || {};
          child.geometry.userData._isSharedTablewareProtoGeom = true;
        }
      });
      if (_VESSEL_GEOM_PROTO_CACHE.size > 512) {
        const oldestKey = _VESSEL_GEOM_PROTO_CACHE.keys().next().value;
        const evicted = _VESSEL_GEOM_PROTO_CACHE.get(oldestKey);
        _VESSEL_GEOM_PROTO_CACHE.delete(oldestKey);
        if (evicted?.protoGroup) {
          evicted.protoGroup.traverse((child) => {
            if (child?.geometry) {
              delete child.geometry.userData?._isSharedTablewareProtoGeom;
              child.geometry.dispose();
            }
          });
        }
      }
      _VESSEL_GEOM_PROTO_CACHE.set(cacheKey, cached);
    }
  }

  const root = new THREE.Group();
  root.name = `plated_vessel_${vesselSpec.id}_${entry.id}_s${stage}`;
  const bodyClone = cached.protoGroup.clone(true);
  root.add(bodyClone);

  const gameSec = opts.gameSec ?? 0;
  const thermalStatus = stage === 0 || opts.includeSteam === false ||
    (typeof source === 'string' && source !== entry.id) ? null :
    Object.hasOwn(opts, 'thermalStatus') ? activeMealTemperature(opts.thermalStatus, gameSec) :
      startMealTemperature(entry, gameSec);
  const visual = thermalStatus && createThermalVisual({
    root, kind:thermalStatus.kind, originY:cached.steamOriginY,
  });
  if (visual) thermalVisuals.set(root, visual);

  root.userData = {
    entryId: entry.id,
    entryNameZh: entry.nameZh || entry.name,
    isBeverage: Boolean(entry.isBeverage),
    vesselId: vesselSpec.id,
    vesselNameZh: vesselSpec.nameZh,
    voxelSizeM: vs,
    consumptionStage: stage,
    filledVoxelCount: cached.filledVoxelCount,
    isEmptyVessel: stage === 0,
    thermalStatus,
    isSteaming: false,
    steamOriginY: cached.steamOriginY,
    steamGroup: visual?.node ?? null
  };
  animatePlatedSteamVisuals3D(root, opts.animationSec ?? 0, opts.ambientC, gameSec);
  return root;
}

export function animatePlatedSteamVisuals3D(vesselRoot, elapsedSec = 0, ambientC = 20, gameSec = elapsedSec) {
  const visual = thermalVisuals.get(vesselRoot);
  if (!visual) return;
  const ud = vesselRoot.userData;
  const state = sampleMealTemperature(ud.thermalStatus, gameSec, ambientC);
  visual.update(state, elapsedSec);
  ud.isSteaming = state.effect === 'steam';
  ud.thermalEffect = state.effect;
  if (!state.kind) {
    ud.thermalStatus = null;
    thermalVisuals.delete(vesselRoot);
  }
}

/* ============================================================================
 * 4. 3D RESTAURANT / TAVERN / PLAYER INN TABLETOP REAL PLATING DIRECTOR
 * ========================================================================== */

function countOwnedSubtreeGeometries(rootObj) {
  if (!rootObj || typeof rootObj.traverse !== 'function') return 0;
  const seen = new Set();
  rootObj.traverse((node) => {
    const g = node?.geometry;
    if (g && !g.userData?._isSharedTablewareProtoGeom && !g.userData?._tablewareGeomDisposed) {
      seen.add(g);
    }
  });
  return seen.size;
}

function disposeOwnedSubtreeGeometries(rootObj, ledger = null, sharedMaterials = null) {
  if (!rootObj || typeof rootObj.traverse !== 'function') return 0;
  const toDispose = new Set();
  const matsToDispose = new Set();
  rootObj.traverse((node) => {
    const g = node?.geometry;
    if (g && !g.userData?._isSharedTablewareProtoGeom && !g.userData?._tablewareGeomDisposed) {
      toDispose.add(g);
    }
    const rawMat = node?.material;
    const matList = Array.isArray(rawMat) ? rawMat : rawMat ? [rawMat] : [];
    for (const m of matList) {
      if (
        m &&
        typeof m.dispose === 'function' &&
        m !== sharedMaterials?.pbrMaterial &&
        m !== sharedMaterials?.emissiveMaterial &&
        !m.userData?._isSharedTablewareMat &&
        !m.userData?._tablewareMatDisposed
      ) {
        matsToDispose.add(m);
      }
    }
  });
  for (const g of toDispose) {
    g.userData = g.userData || {};
    g.userData._tablewareGeomDisposed = true;
    g.dispose();
    if (ledger) ledger.disposedGeometries += 1;
  }
  for (const m of matsToDispose) {
    m.userData = m.userData || {};
    m.userData._tablewareMatDisposed = true;
    m.dispose();
  }
  return toDispose.size;
}

/* ============================================================================
 * 3B. V19 R7-02 NINE-POLITY TERROIRS, SEVEN VENUE SCALES & HUMBLE STALL GATES
 * ========================================================================== */

export const NINE_POLITY_CULINARY_TERROIRS = Object.freeze({
  dawncrest_royal_crown: Object.freeze({
    id: 'dawncrest_royal_crown',
    nameZh: '晨辉王冠王畿',
    matchRegionsZh: Object.freeze(['晨辉王都', '日耀庄园', '金穗平原']),
    preferredDishVessels: Object.freeze([
      'vessel_gilded_porcelain_dinner_plate',
      'vessel_three_tier_silver_dessert_stand',
      'vessel_walnut_charcuterie_board'
    ]),
    preferredDrinkVessels: Object.freeze([
      'vessel_crystal_champagne_flute',
      'vessel_swan_neck_glass_decanter',
      'vessel_chased_silver_wine_goblet'
    ])
  }),
  greyhaven_maritime_league: Object.freeze({
    id: 'greyhaven_maritime_league',
    nameZh: '灰港白鸥海贸同盟',
    matchRegionsZh: Object.freeze(['灰港主城', '灰港船坞', '灰港上城', '灰港下城', '白崖海湾', '外海灯塔港', '日耀海岸', '海港茶楼', '海港夜市']),
    preferredDishVessels: Object.freeze([
      'vessel_hinoki_sashimi_boat',
      'vessel_bamboo_double_steamer',
      'vessel_earthenware_casserole'
    ]),
    preferredDrinkVessels: Object.freeze([
      'vessel_sailor_brass_hip_flask',
      'vessel_iron_hooped_oak_tankard',
      'vessel_crystal_champagne_flute'
    ])
  }),
  copperanvil_dwarven_holds: Object.freeze({
    id: 'copperanvil_dwarven_holds',
    nameZh: '铜砧矮人山岳诸堡',
    matchRegionsZh: Object.freeze(['铜砧山城', '铁炉堡垒', '碎石峡谷']),
    preferredDishVessels: Object.freeze([
      'vessel_walnut_charcuterie_board',
      'vessel_cast_iron_sizzle_skillet',
      'vessel_copper_charcoal_hotpot'
    ]),
    preferredDrinkVessels: Object.freeze([
      'vessel_iron_hooped_oak_tankard',
      'vessel_dwarven_twin_ear_pewter_cup'
    ])
  }),
  chile_northern_steppe_khanate: Object.freeze({
    id: 'chile_northern_steppe_khanate',
    nameZh: '敕勒塞北草原汗庭',
    matchRegionsZh: Object.freeze(['敕勒草原', '北境关城']),
    preferredDishVessels: Object.freeze([
      'vessel_walnut_charcuterie_board',
      'vessel_cast_iron_sizzle_skillet',
      'vessel_copper_charcoal_hotpot'
    ]),
    preferredDrinkVessels: Object.freeze([
      'vessel_steppe_oxhorn_kumis_horn',
      'vessel_red_clay_sealed_wine_jar_and_bowl'
    ])
  }),
  mistwood_elven_sylvans: Object.freeze({
    id: 'mistwood_elven_sylvans',
    nameZh: '迷雾翠峡精灵林邦',
    matchRegionsZh: Object.freeze(['迷雾林地', '翠峡水镇', '霜松断崖']),
    preferredDishVessels: Object.freeze([
      'vessel_lotus_leaf_bamboo_basket',
      'vessel_oak_salad_bowl_with_spoon',
      'vessel_bronze_footed_compote'
    ]),
    preferredDrinkVessels: Object.freeze([
      'vessel_zisha_teapot_and_twin_cups',
      'vessel_celadon_sake_flask_and_cups'
    ])
  }),
  redrock_oasis_caravan_emirates: Object.freeze({
    id: 'redrock_oasis_caravan_emirates',
    nameZh: '赤岩沙海绿洲商邦',
    matchRegionsZh: Object.freeze(['赤岩边镇', '沙海绿洲', '赤岩火山港']),
    preferredDishVessels: Object.freeze([
      'vessel_walnut_charcuterie_board',
      'vessel_cast_iron_sizzle_skillet',
      'vessel_granite_bibimbap_stone_bowl'
    ]),
    preferredDrinkVessels: Object.freeze([
      'vessel_zisha_teapot_and_twin_cups',
      'vessel_chased_silver_wine_goblet'
    ])
  }),
  frostridge_highland_clans: Object.freeze({
    id: 'frostridge_highland_clans',
    nameZh: '霜脊银望雪原氏族',
    matchRegionsZh: Object.freeze(['霜脊雪原', '银望高地', '霜湾渔港']),
    preferredDishVessels: Object.freeze([
      'vessel_copper_charcoal_hotpot',
      'vessel_earthenware_casserole',
      'vessel_cast_iron_sizzle_skillet'
    ]),
    preferredDrinkVessels: Object.freeze([
      'vessel_iron_hooped_oak_tankard',
      'vessel_red_clay_sealed_wine_jar_and_bowl'
    ])
  }),
  south_seas_archipelago_ports: Object.freeze({
    id: 'south_seas_archipelago_ports',
    nameZh: '南洋东海群岛商埠',
    matchRegionsZh: Object.freeze(['南洋商埠', '东海群岛', '芦苇渔渡']),
    preferredDishVessels: Object.freeze([
      'vessel_hinoki_sashimi_boat',
      'vessel_bamboo_double_steamer',
      'vessel_lotus_leaf_bamboo_basket'
    ]),
    preferredDrinkVessels: Object.freeze([
      'vessel_sailor_brass_hip_flask',
      'vessel_celadon_sake_flask_and_cups'
    ])
  }),
  sunken_abbey_and_underdark_enclaves: Object.freeze({
    id: 'sunken_abbey_and_underdark_enclaves',
    nameZh: '沉钟修道院与地下暗河城邦',
    matchRegionsZh: Object.freeze(['沉钟修道院', '地下生态迷宫', '地下二层菌林', '地下三层花房', '地下一层墓廊', '地下五层黄金田庄', '地下六层观星深渊']),
    preferredDishVessels: Object.freeze([
      'vessel_copper_charcoal_hotpot',
      'vessel_earthenware_casserole',
      'vessel_blue_white_soup_bowl'
    ]),
    preferredDrinkVessels: Object.freeze([
      'vessel_chased_silver_wine_goblet',
      'vessel_earthenware_casserole',
      'vessel_iron_hooped_oak_tankard'
    ])
  })
});

export const REGIONAL_DINING_VENUE_ARCHETYPES = Object.freeze({
  royal_capital_grand_three_story_restaurant: Object.freeze({
    id: 'royal_capital_grand_three_story_restaurant',
    nameZh: '王都三层迎宾大酒楼',
    defaultPolityId: 'dawncrest_royal_crown',
    allowLuxuryBanquet: true,
    allowAfternoonTea: true,
    minPriceGp: 12,
    maxPriceGp: 99,
    signaturePairs: Object.freeze([
      Object.freeze({
        dishId: 'v19_meat_09_puff_pastry_beef_wellington',
        drinkId: 'v19_wine_02_glacier_late_harvest_noble_rot',
        dishVesselId: 'vessel_gilded_porcelain_dinner_plate',
        drinkVesselId: 'vessel_crystal_champagne_flute'
      }),
      Object.freeze({
        dishId: 'v19_meat_01_honey_roast_suckling_pig',
        drinkId: 'v19_wine_01_dawn_valley_cabernet_dry_red',
        dishVesselId: 'vessel_gilded_porcelain_dinner_plate',
        drinkVesselId: 'vessel_swan_neck_glass_decanter'
      }),
      Object.freeze({
        dishId: 'recipe_04_starfall_truffle_seared_venison',
        drinkId: 'v19_wine_03_blush_rose_sparkling_brut',
        dishVesselId: 'vessel_gilded_porcelain_dinner_plate',
        drinkVesselId: 'vessel_chased_silver_wine_goblet'
      })
    ])
  }),
  coastal_harbor_seafood_tavern: Object.freeze({
    id: 'coastal_harbor_seafood_tavern',
    nameZh: '沿海港口海鲜酒馆',
    defaultPolityId: 'greyhaven_maritime_league',
    allowLuxuryBanquet: true,
    allowAfternoonTea: false,
    minPriceGp: 4,
    maxPriceGp: 78,
    signaturePairs: Object.freeze([
      Object.freeze({
        dishId: 'recipe_06_cinder_crown_emperor_sashimi_boat',
        drinkId: 'v19_spirit_03_south_seas_black_spiced_rum',
        dishVesselId: 'vessel_hinoki_sashimi_boat',
        drinkVesselId: 'vessel_sailor_brass_hip_flask'
      }),
      Object.freeze({
        dishId: 'recipe_64_charcoal_grilled_bay_lobster_mare_cheese',
        drinkId: 'v19_beer_07_greyhaven_seabreeze_pilsner',
        dishVesselId: 'vessel_bamboo_double_steamer',
        drinkVesselId: 'vessel_iron_hooped_oak_tankard'
      }),
      Object.freeze({
        dishId: 'recipe_03_greyhaven_cream_snow_crab_bisque',
        drinkId: 'v19_beer_16_hop_tempest_double_ipa',
        dishVesselId: 'vessel_blue_white_soup_bowl',
        drinkVesselId: 'vessel_iron_hooped_oak_tankard'
      })
    ])
  }),
  northern_steppe_coaching_post: Object.freeze({
    id: 'northern_steppe_coaching_post',
    nameZh: '塞北草原车马驿站',
    defaultPolityId: 'chile_northern_steppe_khanate',
    allowLuxuryBanquet: false,
    allowAfternoonTea: true,
    minPriceGp: 3,
    maxPriceGp: 32,
    signaturePairs: Object.freeze([
      Object.freeze({
        dishId: 'v19_meat_10_steppe_hand_pulled_mutton',
        drinkId: 'v19_spirit_06_steppe_fermented_mare_kumis',
        dishVesselId: 'vessel_walnut_charcuterie_board',
        drinkVesselId: 'vessel_steppe_oxhorn_kumis_horn'
      }),
      Object.freeze({
        dishId: 'v19_meat_14_steppe_cumin_roast_lamb_leg',
        drinkId: 'v19_spirit_17_steppe_distilled_arkhi_spirit',
        dishVesselId: 'vessel_walnut_charcuterie_board',
        drinkVesselId: 'vessel_steppe_oxhorn_kumis_horn'
      }),
      Object.freeze({
        dishId: 'v19_staple_39_steppe_milk_tea_roasted_millet',
        drinkId: 'v19_tea_23_steppe_savory_butter_milk_tea',
        dishVesselId: 'vessel_blue_white_soup_bowl',
        drinkVesselId: 'vessel_steppe_oxhorn_kumis_horn'
      })
    ])
  }),
  dwarven_mountain_alehouse: Object.freeze({
    id: 'dwarven_mountain_alehouse',
    nameZh: '矮人山城麦酒馆',
    defaultPolityId: 'copperanvil_dwarven_holds',
    allowLuxuryBanquet: false,
    allowAfternoonTea: false,
    minPriceGp: 3,
    maxPriceGp: 45,
    signaturePairs: Object.freeze([
      Object.freeze({
        dishId: 'v19_meat_06_sauerkraut_roasted_pork_knuckle',
        drinkId: 'v19_beer_01_copperanvil_oak_rye_stout',
        dishVesselId: 'vessel_walnut_charcuterie_board',
        drinkVesselId: 'vessel_iron_hooped_oak_tankard'
      }),
      Object.freeze({
        dishId: 'recipe_02_copperanvil_ale_braised_boar_ribs',
        drinkId: 'v19_beer_08_dwarven_peat_smoked_porter',
        dishVesselId: 'vessel_earthenware_casserole',
        drinkVesselId: 'vessel_iron_hooped_oak_tankard'
      }),
      Object.freeze({
        dishId: 'v19_meat_11_dwarf_pepper_beef_short_ribs',
        drinkId: 'v19_beer_11_cedar_barrel_imperial_stout',
        dishVesselId: 'vessel_cast_iron_sizzle_skillet',
        drinkVesselId: 'vessel_dwarven_twin_ear_pewter_cup'
      })
    ])
  }),
  elven_forest_tea_pavilion: Object.freeze({
    id: 'elven_forest_tea_pavilion',
    nameZh: '精灵林间茶寮',
    defaultPolityId: 'mistwood_elven_sylvans',
    allowLuxuryBanquet: false,
    allowAfternoonTea: true,
    minPriceGp: 3,
    maxPriceGp: 36,
    signaturePairs: Object.freeze([
      Object.freeze({
        dishId: 'recipe_01_pan_seared_trout_lemongrass',
        drinkId: 'v19_wine_04_green_plum_orchard_wine',
        dishVesselId: 'vessel_lotus_leaf_bamboo_basket',
        drinkVesselId: 'vessel_celadon_sake_flask_and_cups'
      }),
      Object.freeze({
        dishId: 'recipe_30_travertine_onsen_poached_salmon_rice',
        drinkId: 'v19_tea_15_brown_sugar_ginger_jujube_tea',
        dishVesselId: 'vessel_oak_salad_bowl_with_spoon',
        drinkVesselId: 'vessel_zisha_teapot_and_twin_cups'
      })
    ])
  }),
  subterranean_river_lantern_eatery: Object.freeze({
    id: 'subterranean_river_lantern_eatery',
    nameZh: '地下暗河提灯食肆',
    defaultPolityId: 'sunken_abbey_and_underdark_enclaves',
    allowLuxuryBanquet: true,
    allowAfternoonTea: false,
    minPriceGp: 5,
    maxPriceGp: 72,
    signaturePairs: Object.freeze([
      Object.freeze({
        dishId: 'dm_recipe_01_scorpion_walking_mushroom_slime_hotpot',
        drinkId: 'v19_beer_05_abbey_caramel_dubbel',
        dishVesselId: 'vessel_copper_charcoal_hotpot',
        drinkVesselId: 'vessel_iron_hooped_oak_tankard'
      }),
      Object.freeze({
        dishId: 'recipe_23_myconid_cream_glow_morel_soup',
        drinkId: 'v19_beer_08_dwarven_peat_smoked_porter',
        dishVesselId: 'vessel_blue_white_soup_bowl',
        drinkVesselId: 'vessel_dwarven_twin_ear_pewter_cup'
      })
    ])
  }),
  rural_roadside_humble_tea_stall: Object.freeze({
    id: 'rural_roadside_humble_tea_stall',
    nameZh: '乡野路畔粗茶摊',
    defaultPolityId: 'dawncrest_royal_crown',
    allowLuxuryBanquet: false,
    allowAfternoonTea: true,
    minPriceGp: 1,
    maxPriceGp: 8,
    signaturePairs: Object.freeze([
      Object.freeze({
        dishId: 'v19_staple_19_scallion_oil_dried_shrimp_noodles',
        drinkId: 'v19_tea_15_brown_sugar_ginger_jujube_tea',
        dishVesselId: 'vessel_blue_white_soup_bowl',
        drinkVesselId: 'vessel_zisha_teapot_and_twin_cups'
      }),
      Object.freeze({
        dishId: 'v19_staple_40_crispy_chive_egg_pockets',
        drinkId: 'v19_tea_15_brown_sugar_ginger_jujube_tea',
        dishVesselId: 'vessel_lotus_leaf_bamboo_basket',
        drinkVesselId: 'vessel_zisha_teapot_and_twin_cups'
      }),
      Object.freeze({
        dishId: 'recipe_08_mill_fisherman_potato_chowder',
        drinkId: 'v19_beer_13_mill_gorge_fresh_draft_ale',
        dishVesselId: 'vessel_earthenware_casserole',
        drinkVesselId: 'vessel_red_clay_sealed_wine_jar_and_bowl'
      })
    ])
  }),
  town_everyday_tavern: Object.freeze({
    id: 'town_everyday_tavern',
    nameZh: '村镇寻常小店酒馆',
    defaultPolityId: 'dawncrest_royal_crown',
    allowLuxuryBanquet: false,
    allowAfternoonTea: false,
    minPriceGp: 2,
    maxPriceGp: 20,
    signaturePairs: Object.freeze([
      Object.freeze({
        dishId: 'v19_staple_19_scallion_oil_dried_shrimp_noodles',
        drinkId: 'v19_spirit_18_red_clay_sorghum_firewater',
        dishVesselId: 'vessel_blue_white_soup_bowl',
        drinkVesselId: 'vessel_red_clay_sealed_wine_jar_and_bowl'
      }),
      Object.freeze({
        dishId: 'recipe_08_mill_fisherman_potato_chowder',
        drinkId: 'v19_beer_13_mill_gorge_fresh_draft_ale',
        dishVesselId: 'vessel_earthenware_casserole',
        drinkVesselId: 'vessel_iron_hooped_oak_tankard'
      })
    ])
  }),
  player_leased_tavern_inn: Object.freeze({
    id: 'player_leased_tavern_inn',
    nameZh: '玩家自营酒馆食肆',
    defaultPolityId: 'dawncrest_royal_crown',
    allowLuxuryBanquet: false,
    allowAfternoonTea: true,
    minPriceGp: 3,
    maxPriceGp: 28,
    signaturePairs: Object.freeze([
      Object.freeze({
        dishId: 'v19_meat_08_sizzling_garlic_chicken_chop',
        drinkId: 'v19_beer_02_dawn_goldensheaf_witbier',
        dishVesselId: 'vessel_cast_iron_sizzle_skillet',
        drinkVesselId: 'vessel_iron_hooped_oak_tankard'
      }),
      Object.freeze({
        dishId: 'v19_staple_30_pork_cabbage_boiled_dumplings',
        drinkId: 'v19_beer_09_honey_citrus_summer_ale',
        dishVesselId: 'vessel_bamboo_double_steamer',
        drinkVesselId: 'vessel_iron_hooped_oak_tankard'
      })
    ])
  })
});

const LUXURY_BANQUET_KEYWORDS_REGEX =
  /惠灵顿|威灵顿|牛柳|松露|皇家|帝王|贵腐|香槟|起泡|龙虾|刺身|银架|鹅肝|鱼子|战斧|乳猪|雪蟹|哲罗鲑|星斑|陈酿|吟酿|威士忌|白兰地|波特/;

const LUXURY_BANNED_HUMBLE_VESSELS = new Set([
  'vessel_three_tier_silver_dessert_stand',
  'vessel_crystal_champagne_flute',
  'vessel_chased_silver_wine_goblet',
  'vessel_swan_neck_glass_decanter',
  'vessel_hinoki_sashimi_boat',
  'vessel_gilded_porcelain_dinner_plate',
  'vessel_bronze_footed_compote',
  'vessel_cast_iron_sizzle_skillet'
]);

export function isLuxuryBanquetDishOrDrink(entry) {
  if (!entry) return false;
  if (Number(entry.priceGp || 0) >= 22) return true;
  if (Number(entry.tier || 1) >= 3) return true;
  if (entry.category === 'high_gastronomy' || entry.category === 'legendary_banquet') return true;
  if (LUXURY_BANNED_HUMBLE_VESSELS.has(entry.vesselId) && entry.vesselId !== 'vessel_gilded_porcelain_dinner_plate') {
    return true;
  }
  const text = `${entry.nameZh || ''}${entry.name || ''}${entry.id || ''}`;
  return LUXURY_BANQUET_KEYWORDS_REGEX.test(text);
}

function normalizeRusticVesselForHumbleStall(entry) {
  if (!entry) return 'vessel_blue_white_soup_bowl';
  if (entry.isBeverage) {
    return entry.subCategory === 'teas_and_non_alcoholic'
      ? 'vessel_zisha_teapot_and_twin_cups'
      : 'vessel_red_clay_sealed_wine_jar_and_bowl';
  }
  if (!LUXURY_BANNED_HUMBLE_VESSELS.has(entry.vesselId)) {
    return entry.vesselId || 'vessel_blue_white_soup_bowl';
  }
  if (/饼|包|饺|盒|卷|篮/.test(entry.nameZh || '')) return 'vessel_lotus_leaf_bamboo_basket';
  if (/面包|麦/.test(entry.nameZh || '')) return 'vessel_wicker_bread_basket';
  return 'vessel_blue_white_soup_bowl';
}

function resolveVenueAndPolityProfile(venueContextOrType = {}, options = {}) {
  const ctx =
    typeof venueContextOrType === 'string'
      ? { venueType: venueContextOrType, ...options }
      : { ...(venueContextOrType || {}), ...(options || {}) };

  const rawHint = `${ctx.venueType || ''} ${ctx.venueArchetypeId || ''} ${ctx.venueNameZh || ''} ${ctx.prosperityTier || ''}`.toLowerCase();

  let venueId = 'town_everyday_tavern';
  if (REGIONAL_DINING_VENUE_ARCHETYPES[ctx.venueType]) {
    venueId = ctx.venueType;
  } else if (REGIONAL_DINING_VENUE_ARCHETYPES[ctx.venueArchetypeId]) {
    venueId = ctx.venueArchetypeId;
  } else if (/粗茶摊|穷村|路畔|破烂|棚户|草棚|humble|stall|slum|poor/.test(rawHint)) {
    venueId = 'rural_roadside_humble_tea_stall';
  } else if (/三层|迎宾大酒楼|王都.*酒楼|皇家.*宴|grand|royal|three_story|banquet/.test(rawHint)) {
    venueId = 'royal_capital_grand_three_story_restaurant';
  } else if (/海港|海鲜|港口|白鸥|灰港|船坞|南洋|白崖|harbor|coastal|seafood|port/.test(rawHint)) {
    venueId = 'coastal_harbor_seafood_tavern';
  } else if (/草原|车马驿|塞北|敕勒|官道.*驿|steppe|coaching|post|nomad/.test(rawHint)) {
    venueId = 'northern_steppe_coaching_post';
  } else if (/矮人|山城|铜砧|铁炉|麦酒馆|dwarven|dwarf|alehouse/.test(rawHint)) {
    venueId = 'dwarven_mountain_alehouse';
  } else if (/精灵|林间|茶寮|迷雾林|翠峡.*茶|elven|elf|tea_pavilion/.test(rawHint)) {
    venueId = 'elven_forest_tea_pavilion';
  } else if (/地下|暗河|提灯|菌林|迷宫|subterranean|underground|dungeon|lantern/.test(rawHint)) {
    venueId = 'subterranean_river_lantern_eatery';
  } else if (/自营|承租|玩家.*酒馆|leased|player_inn/.test(rawHint)) {
    venueId = 'player_leased_tavern_inn';
  }

  const venue = REGIONAL_DINING_VENUE_ARCHETYPES[venueId];
  const polHint = `${ctx.polityId || ''} ${ctx.regionNameZh || ''} ${ctx.venueNameZh || ''} ${rawHint}`.toLowerCase();

  let polityId = venue.defaultPolityId;
  if (NINE_POLITY_CULINARY_TERROIRS[ctx.polityId]) {
    polityId = ctx.polityId;
  } else if (/灰港|白鸥|白崖|海湾|外海|greyhaven|harbor/.test(polHint)) {
    polityId = 'greyhaven_maritime_league';
  } else if (/铜砧|铁炉|矮人|碎石|copperanvil|dwarf/.test(polHint)) {
    polityId = 'copperanvil_dwarven_holds';
  } else if (/敕勒|草原|塞北|北境|steppe|chile/.test(polHint)) {
    polityId = 'chile_northern_steppe_khanate';
  } else if (/迷雾|翠峡|霜松|精灵|mistwood|elven/.test(polHint)) {
    polityId = 'mistwood_elven_sylvans';
  } else if (/赤岩|沙海|绿洲|redrock|oasis/.test(polHint)) {
    polityId = 'redrock_oasis_caravan_emirates';
  } else if (/霜脊|银望|雪原|frostridge/.test(polHint)) {
    polityId = 'frostridge_highland_clans';
  } else if (/南洋|东海|群岛|south_seas/.test(polHint)) {
    polityId = 'south_seas_archipelago_ports';
  } else if (/沉钟|地下|暗河|菌林|underdark|subterranean/.test(polHint)) {
    polityId = 'sunken_abbey_and_underdark_enclaves';
  } else if (/晨辉|日耀|金穗|王都|dawncrest/.test(polHint)) {
    polityId = 'dawncrest_royal_crown';
  }

  return { venue, polity: NINE_POLITY_CULINARY_TERROIRS[polityId], ctx };
}

/**
 * Curates a venue-scale & 9-polity regional menu from the 399 food & beverage catalog.
 * Guarantees rural humble tea stalls serve 0 luxury banquet dishes and 0 luxury vessels.
 */
export function curateRegionalVenueMenu399(venueContextOrType = {}, options = {}) {
  const { venue, polity, ctx } = resolveVenueAndPolityProfile(venueContextOrType, options);
  const windowInfo = evaluateShichenDiningWindow(ctx.shichen ?? ctx.hourOfDay ?? 12.0);
  const isHumbleStall = venue.id === 'rural_roadside_humble_tea_stall';
  const maxDishes = Math.max(4, Number(ctx.maxDishes || 16));
  const maxDrinks = Math.max(3, Number(ctx.maxDrinks || 10));

  const candidateDishes = [];
  const candidateDrinks = [];

  for (const item of V19_EXPANDED_FOOD_AND_DRINK_399) {
    const price = Number(item.priceGp || 1);
    const tier = Number(item.tier || 1);

    if (isHumbleStall) {
      if (price > 8 || tier > 1 || isLuxuryBanquetDishOrDrink(item)) continue;
      if (item.isBeverage && item.subCategory === 'wines_and_ciders' && price > 6) continue;
    } else {
      if (!venue.allowLuxuryBanquet && (price > venue.maxPriceGp || tier >= 4)) continue;
      if (price < venue.minPriceGp && venue.id === 'royal_capital_grand_three_story_restaurant' && !item.isBeverage) {
        continue;
      }
    }

    let score = 10;
    if (polity.matchRegionsZh.some((r) => String(item.originRegionZh || '').includes(r))) {
      score += 35;
    }
    if (venue.id === 'royal_capital_grand_three_story_restaurant') {
      if (tier >= 3 || price >= 24) score += 28;
      if (windowInfo.isAfternoonTeaWindow && item.vesselId === 'vessel_three_tier_silver_dessert_stand') {
        score += 45;
      }
    } else if (venue.id === 'coastal_harbor_seafood_tavern') {
      if (item.subCategory === 'river_and_seafood' || /鱼|虾|蟹|龙虾|刺身|海鲜|朗姆/.test(item.nameZh || '')) {
        score += 36;
      }
    } else if (venue.id === 'northern_steppe_coaching_post') {
      if (/羊|牛|马奶|奶茶|草原|塞北|烧刀子/.test(`${item.nameZh || ''}${item.originRegionZh || ''}`)) {
        score += 38;
      }
    } else if (venue.id === 'dwarven_mountain_alehouse') {
      if (/猪肘|肋排|牛排|世涛|黑啤|麦酒|矮人|铜砧|铁炉/.test(`${item.nameZh || ''}${item.originRegionZh || ''}`)) {
        score += 38;
      }
    } else if (venue.id === 'elven_forest_tea_pavilion') {
      if (item.subCategory === 'teas_and_non_alcoholic' || /茶|果|梅|鳟|荷叶|沙拉/.test(item.nameZh || '')) {
        score += 34;
      }
    } else if (venue.id === 'subterranean_river_lantern_eatery') {
      if (/地下|迷宫|菌|史莱姆|荧光|火锅/.test(`${item.nameZh || ''}${item.originRegionZh || ''}`)) {
        score += 40;
      }
    } else if (isHumbleStall) {
      if (/茶|面|饼|粥|汤|水饺|盒|土豆|麦/.test(item.nameZh || '')) score += 32;
      score += Math.max(0, 9 - price) * 2;
    }

    const effectiveVesselId = isHumbleStall
      ? normalizeRusticVesselForHumbleStall(item)
      : item.vesselId;

    const decorated = Object.freeze({
      ...item,
      curatedVesselId: effectiveVesselId,
      curatedScore: score
    });

    if (item.isBeverage) candidateDrinks.push(decorated);
    else candidateDishes.push(decorated);
  }

  candidateDishes.sort((a, b) => b.curatedScore - a.curatedScore || a.index - b.index);
  candidateDrinks.sort((a, b) => b.curatedScore - a.curatedScore || a.index - b.index);

  const dishes = candidateDishes.slice(0, maxDishes);
  const drinks = candidateDrinks.slice(0, maxDrinks);

  // Build authentic featured tabletop combos
  const featuredCombos = [];
  for (const sig of venue.signaturePairs) {
    const d = V19_FOOD_AND_DRINK_BY_ID[sig.dishId];
    const b = V19_FOOD_AND_DRINK_BY_ID[sig.drinkId];
    if (!d || !b) continue;
    if (isHumbleStall && (isLuxuryBanquetDishOrDrink(d) || isLuxuryBanquetDishOrDrink(b))) continue;
    featuredCombos.push(
      Object.freeze({
        dish: d,
        drink: b,
        dishVesselId: isHumbleStall ? normalizeRusticVesselForHumbleStall(d) : (sig.dishVesselId || d.vesselId),
        drinkVesselId: isHumbleStall ? normalizeRusticVesselForHumbleStall(b) : (sig.drinkVesselId || b.vesselId)
      })
    );
  }

  // Afternoon tea special combo for 3-story Royal Grand Restaurant
  if (venue.id === 'royal_capital_grand_three_story_restaurant' && windowInfo.isAfternoonTeaWindow) {
    const silverStandDessert = dishes.find((x) => x.vesselId === 'vessel_three_tier_silver_dessert_stand') ||
      V19_DESSERTS_COLDCUTS_AND_SNACKS_80.find((x) => x.vesselId === 'vessel_three_tier_silver_dessert_stand');
    const nobleTeaOrWine = V19_FOOD_AND_DRINK_BY_ID.v19_wine_02_glacier_late_harvest_noble_rot || drinks[0];
    if (silverStandDessert && nobleTeaOrWine) {
      featuredCombos.unshift(
        Object.freeze({
          dish: silverStandDessert,
          drink: nobleTeaOrWine,
          dishVesselId: 'vessel_three_tier_silver_dessert_stand',
          drinkVesselId: nobleTeaOrWine.vesselId
        })
      );
    }
  }

  for (let i = 0; i < Math.min(dishes.length, drinks.length) && featuredCombos.length < 6; i++) {
    featuredCombos.push(
      Object.freeze({
        dish: dishes[i],
        drink: drinks[i % drinks.length],
        dishVesselId: dishes[i].curatedVesselId,
        drinkVesselId: drinks[i % drinks.length].curatedVesselId
      })
    );
  }

  return Object.freeze({
    venueArchetypeId: venue.id,
    venueTitleZh: venue.nameZh,
    polityId: polity.id,
    polityNameZh: polity.nameZh,
    shichenPhase: windowInfo.mealWindowId,
    isLuxuryAllowed: Boolean(venue.allowLuxuryBanquet && !isHumbleStall),
    maxPriceCapGp: isHumbleStall ? 8 : venue.maxPriceGp,
    signatureCombo: featuredCombos[0] || null,
    featuredCombos: Object.freeze(featuredCombos),
    dishes: Object.freeze(dishes),
    drinks: Object.freeze(drinks),
    allMenuEntries: Object.freeze([...dishes, ...drinks])
  });
}

/* ============================================================================
 * 3C. TWELVE-SHICHEN MEAL WINDOW EVALUATOR & TABLESIDE PET MORSEL PROFILES
 * ========================================================================== */

const SHICHEN_NAME_TO_HOUR = Object.freeze({
  zi: 0.25,
  子时: 0.25,
  子夜: 0.25,
  midnight: 0.25,
  chou: 2.0,
  丑时: 2.0,
  yin: 4.0,
  寅时: 4.0,
  mao: 6.2,
  卯时: 6.2,
  chen: 8.0,
  辰时: 8.0,
  si: 10.0,
  巳时: 10.0,
  wu: 12.2,
  午时: 12.2,
  lunch: 12.2,
  午市: 12.2,
  wei: 14.2,
  未时: 14.2,
  shen: 16.0,
  申时: 16.0,
  you: 18.5,
  酉时: 18.5,
  dinner: 19.2,
  夜市: 19.5,
  xu: 20.4,
  戌时: 20.4,
  hai: 22.0,
  亥时: 22.0
});

export function evaluateShichenDiningWindow(shichenOrHour = 12.0) {
  let hour = 12.0;
  if (typeof shichenOrHour === 'number' && Number.isFinite(shichenOrHour)) {
    hour = ((shichenOrHour % 24) + 24) % 24;
  } else if (typeof shichenOrHour === 'string') {
    const trimmed = shichenOrHour.trim();
    if (SHICHEN_NAME_TO_HOUR[trimmed] !== undefined) {
      hour = SHICHEN_NAME_TO_HOUR[trimmed];
    } else if (/^d+(.d+)?$/.test(trimmed)) {
      hour = ((Number(trimmed) % 24) + 24) % 24;
    } else if (/^(d{1,2}):(d{2})$/.test(trimmed)) {
      const [, hh, mm] = trimmed.match(/^(d{1,2}):(d{2})$/);
      hour = (((Number(hh) + Number(mm) / 60) % 24) + 24) % 24;
    }
  } else if (shichenOrHour && typeof shichenOrHour === 'object') {
    return evaluateShichenDiningWindow(
      shichenOrHour.hourOfDay ?? shichenOrHour.shichen ?? shichenOrHour.hour ?? 12.0
    );
  }

  // Midday rush: 11:00 ~ 13:45 (11.0 .. 13.75)
  const isMiddayLunchPeak = hour >= 11.0 && hour <= 13.75;
  // Evening tavern/banquet rush: 17:30 ~ 22:45 (17.5 .. 22.75)
  const isEveningTavernPeak = hour >= 17.5 && hour <= 22.75;
  const isPeakMealTime = isMiddayLunchPeak || isEveningTavernPeak;
  const isAfternoonTeaWindow = hour > 13.75 && hour < 17.5;
  const isMidnightClosingHours = hour > 22.75 || hour < 6.5;

  let shichenNameZh = '午时';
  if (hour >= 23 || hour < 1) shichenNameZh = '子时';
  else if (hour < 3) shichenNameZh = '丑时';
  else if (hour < 5) shichenNameZh = '寅时';
  else if (hour < 7) shichenNameZh = '卯时';
  else if (hour < 9) shichenNameZh = '辰时';
  else if (hour < 11) shichenNameZh = '巳时';
  else if (hour < 13) shichenNameZh = '午时';
  else if (hour < 15) shichenNameZh = '未时';
  else if (hour < 17) shichenNameZh = '申时';
  else if (hour < 19) shichenNameZh = '酉时';
  else if (hour < 21) shichenNameZh = '戌时';
  else shichenNameZh = '亥时';

  const mealWindowId = isMiddayLunchPeak
    ? 'midday_lunch_peak'
    : isEveningTavernPeak
      ? 'evening_tavern_banquet_peak'
      : isAfternoonTeaWindow
        ? 'afternoon_tea_interlude'
        : isMidnightClosingHours
          ? 'midnight_closed_bussing'
          : 'morning_prep_hours';

  return Object.freeze({
    hourOfDay: Number(hour.toFixed(3)),
    shichenNameZh,
    mealWindowId,
    isMiddayLunchPeak,
    isEveningTavernPeak,
    isPeakMealTime,
    isAfternoonTeaWindow,
    isMidnightClosingHours
  });
}

export const TABLESIDE_PET_MORSEL_PROFILES = Object.freeze({
  pastoral_hound: Object.freeze({
    speciesId: 'pastoral_hound',
    speciesNameZh: '田园猎犬',
    preferredMorselType: 'roast_meat',
    morselNameZh: '无调料鲜烤嫩肉块',
    beggingCueZh: '乖巧蹲坐在桌边，黑亮眼睛盯着餐盘轻轻摇动尾巴',
    savorFeedbackZh: '小心接过无调料鲜烤嫩肉块欢快咀嚼，把毛茸茸的下巴搭在你靴边摇尾示好。'
  }),
  tabby_housecat: Object.freeze({
    speciesId: 'tabby_housecat',
    speciesNameZh: '虎斑家猫',
    preferredMorselType: 'fresh_fish',
    morselNameZh: '去刺无盐鲜嫩鱼片',
    beggingCueZh: '端坐在木凳旁竖起耳朵，尾巴尖轻轻勾住你的裤脚细声喵呜',
    savorFeedbackZh: '低头细细舔食去刺无盐鲜嫩鱼片，喉咙里发出满足的呼噜声并轻蹭你的手背。'
  }),
  woodland_red_fox: Object.freeze({
    speciesId: 'woodland_red_fox',
    speciesNameZh: '林间赤狐',
    preferredMorselType: 'roast_poultry_or_meat',
    morselNameZh: '无盐果木炙嫩肉丁',
    beggingCueZh: '蓬松大尾在桌脚旁轻扫地面，歪着脑袋眼神发亮地望向你',
    savorFeedbackZh: '轻巧叼走无盐果木炙嫩肉丁，眯起琥珀色眼睛拿鼻尖温顺轻碰你的指节。'
  }),
  harbor_otter: Object.freeze({
    speciesId: 'harbor_otter',
    speciesNameZh: '海港水獭',
    preferredMorselType: 'fresh_seafood',
    morselNameZh: '鲜甜白灼虾贝鱼片',
    beggingCueZh: '人立蹲坐在桌旁合拢两只小前爪，胡须一颤一颤地仰头讨食',
    savorFeedbackZh: '双手捧住鲜甜白灼虾贝鱼片小口吃完，开心地原地打转轻拍你的小腿。'
  }),
  hunting_falcon: Object.freeze({
    speciesId: 'hunting_falcon',
    speciesNameZh: '巡林猎隼',
    preferredMorselType: 'roast_meat',
    morselNameZh: '无盐鲜切瘦肉条',
    beggingCueZh: '收拢双翼稳立在椅背上，偏头用清亮目光注视你的餐具',
    savorFeedbackZh: '精准啄食无盐鲜切瘦肉条，轻理羽翼蹭了蹭你的肩头。'
  }),
  tawny_owl: Object.freeze({
    speciesId: 'tawny_owl',
    speciesNameZh: '灰林猫头鹰',
    preferredMorselType: 'roast_meat',
    morselNameZh: '去筋鲜嫩肉丝',
    beggingCueZh: '圆睁双眼蹲在桌角木栏上，发出轻柔咕咕声',
    savorFeedbackZh: '咽下去筋鲜嫩肉丝后惬意半阖眼帘，蓬起羽毛静静陪伴身旁。'
  }),
  masked_ferret: Object.freeze({
    speciesId: 'masked_ferret',
    speciesNameZh: '灰耳雪貂',
    preferredMorselType: 'roast_meat',
    morselNameZh: '温热去脂鲜肉粒',
    beggingCueZh: '探出小脑袋扒着你的膝头好奇嗅闻餐盘香气',
    savorFeedbackZh: '捧着温热去脂鲜肉粒吃得津津有味，顺着衣袖钻进你怀里打滚。'
  }),
  moss_box_turtle: Object.freeze({
    speciesId: 'moss_box_turtle',
    speciesNameZh: '青苔小岩龟',
    preferredMorselType: 'fresh_greens',
    morselNameZh: '清甜嫩菜芯与鲜果片',
    beggingCueZh: '慢吞吞爬到靴边伸长脖子仰望餐桌',
    savorFeedbackZh: '一口口啃完清甜嫩菜芯与鲜果片，安心贴在你脚背旁小憩。'
  }),
  mini_walking_shroom: Object.freeze({
    speciesId: 'mini_walking_shroom',
    speciesNameZh: '小走路菇',
    preferredMorselType: 'clear_broth_herb',
    morselNameZh: '温润清汤山菌碎',
    beggingCueZh: '迈着两只短根须小脚在桌边轻轻摇晃菌伞',
    savorFeedbackZh: '吸收温润清汤山菌碎后伞盖欢快轻颤，贴着桌腿乖巧蹲好。'
  })
});

const _PRIVATE_TABLESIDE_PET_OBJ_BONDS = new WeakMap();
const _PRIVATE_TABLESIDE_PET_KEY_BONDS = new Map();

const QUALITATIVE_PET_TABLESIDE_BOND_TIERS_ZH = Object.freeze([
  '眼神发亮摇尾亲近',
  '欢快摇尾贴膝依恋',
  '眯眼轻蹭满心信赖',
  '寸步不离生死相随'
]);

function recordPrivateTablesidePetBond(petRef, fallbackKey) {
  let count = 0;
  if (petRef && typeof petRef === 'object') {
    count = (_PRIVATE_TABLESIDE_PET_OBJ_BONDS.get(petRef) || 0) + 1;
    _PRIVATE_TABLESIDE_PET_OBJ_BONDS.set(petRef, count);
  } else {
    const k = String(fallbackKey || 'companion_pet_default');
    count = (_PRIVATE_TABLESIDE_PET_KEY_BONDS.get(k) || 0) + 1;
    _PRIVATE_TABLESIDE_PET_KEY_BONDS.set(k, count);
  }
  if (count >= 6) return QUALITATIVE_PET_TABLESIDE_BOND_TIERS_ZH[3];
  if (count >= 3) return QUALITATIVE_PET_TABLESIDE_BOND_TIERS_ZH[2];
  if (count >= 2) return QUALITATIVE_PET_TABLESIDE_BOND_TIERS_ZH[1];
  return QUALITATIVE_PET_TABLESIDE_BOND_TIERS_ZH[0];
}

function stripAnyDigitsForQualitativeBond(str) {
  return String(str || '').replace(/[0-9]+/g, '');
}

export class TabletopDiningPlatingDirector3D {
  constructor(options = {}) {
    this.parentGroup = options.parentGroup || options.scene || new THREE.Group();
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'TabletopDiningPlatingDirector3DRoot';
    if (this.parentGroup && typeof this.parentGroup.add === 'function') {
      this.parentGroup.add(this.rootGroup);
    }
    this._ownsInternalPbrMat = !options.pbrMaterial;
    this._ownsInternalEmissiveMat = !options.emissiveMaterial;
    this.sharedMaterials = {
      pbrMaterial: options.pbrMaterial || createVoxelPBRMaterial(),
      emissiveMaterial: options.emissiveMaterial || createVoxelEmissiveMaterial()
    };
    this.petDirector = options.petDirector || null;
    this.activeSeatOrders = new Map();
    this._ordersByServingId = new Map();
    this._ordersByCommandId = new Map();
    this.ambientVenueTables = new Map();
    this._tableTurnoverCounters = new Map();
    this._geometryLedger = {
      allocatedGeometries: 0,
      disposedGeometries: 0,
      totalOrdersServed: 0,
      totalOrdersCleared: 0,
      totalStageSwaps: 0,
      idempotentReplays: 0
    };
    this.elapsedSec = 0;
    this.gameSeconds = options.gameSeconds;
    this.ambientCAt = options.ambientCAt;
    this._orderSeq = 1;
    this._disposed = false;
  }

  _buildSeatKey(tableId, seatIndex) {
    return `${String(tableId || 'table_default')}::seat_${Number(seatIndex) | 0}`;
  }

  _normalizeLockToken(rawToken) {
    if (typeof rawToken !== 'string') return null;
    const trimmed = rawToken.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  _makeIdempotentReplayView(existing) {
    existing.replayCount = (existing.replayCount || 0) + 1;
    const replayView = Object.create(existing);
    Object.assign(replayView, existing, {
      idempotentReplay: true,
      replayCount: existing.replayCount
    });
    return replayView;
  }

  hasServing(servingOrCommandId) {
    const token = this._normalizeLockToken(servingOrCommandId);
    if (!token) return false;
    return this._ordersByServingId.has(token) || this._ordersByCommandId.has(token);
  }

  getOrderByServingId(servingId) {
    const token = this._normalizeLockToken(servingId);
    return token ? (this._ordersByServingId.get(token) || null) : null;
  }

  getOrderByCommandId(commandId) {
    const token = this._normalizeLockToken(commandId);
    return token ? (this._ordersByCommandId.get(token) || null) : null;
  }

  getSeatOrder(tableId, seatIndex = 0) {
    return this.activeSeatOrders.get(this._buildSeatKey(tableId, seatIndex)) || null;
  }

  _thermalContext(position) {
    return {
      gameSec:this.gameSeconds?.() ?? this.elapsedSec,
      animationSec:this.elapsedSec,
      ambientC:this.ambientCAt ? this.ambientCAt(position) : 20,
    };
  }

  _updateTemperatures(rec) {
    if (!rec.dishThermalStatus && !rec.drinkThermalStatus) return;
    const {gameSec, animationSec, ambientC} = this._thermalContext(rec.tableWorldPos);
    rec.dishThermalStatus = activeMealTemperature(rec.dishThermalStatus, gameSec);
    rec.drinkThermalStatus = activeMealTemperature(rec.drinkThermalStatus, gameSec);
    animatePlatedSteamVisuals3D(rec.dishMesh, animationSec, ambientC, gameSec);
    animatePlatedSteamVisuals3D(rec.drinkMesh, animationSec + 0.7, ambientC, gameSec);
    if (rec.currentStage === 3) {
      rec.state = rec.dishMesh.userData.isSteaming || rec.drinkMesh.userData.isSteaming
        ? 'steaming_fresh' : 'served_fresh';
    }
  }

  _computeSeatTransform({
    tableWorldPos = { x: 0, y: 0, z: 0 },
    tableTopY = undefined,
    seatIndex = 0,
    maxSeats = 4,
    tableRadiusM = 0.48,
    seatWorldPos = null,
    seatYaw = undefined
  }) {
    const tx = Number(tableWorldPos.x) || 0;
    const tz = Number(tableWorldPos.z) || 0;
    const topY = Number.isFinite(Number(tableTopY))
      ? Number(tableTopY)
      : (Number(tableWorldPos.y) || 0) + 0.76;

    if (seatWorldPos && Number.isFinite(Number(seatWorldPos.x))) {
      const sx = Number(seatWorldPos.x);
      const sz = Number(seatWorldPos.z) || 0;
      const yaw = Number.isFinite(Number(seatYaw))
        ? Number(seatYaw)
        : Math.atan2(tx - sx, tz - sz);
      return { x: sx, y: topY, z: sz, yaw };
    }

    const total = Math.max(1, Number(maxSeats) || 4);
    const idx = ((Number(seatIndex) | 0) % total + total) % total;
    const angle = (idx / total) * Math.PI * 2;
    const r = Math.max(0.22, Number(tableRadiusM) || 0.44);
    const sx = tx + Math.sin(angle) * r;
    const sz = tz + Math.cos(angle) * r;
    const yaw = Number.isFinite(Number(seatYaw)) ? Number(seatYaw) : angle + Math.PI;
    return { x: sx, y: topY, z: sz, yaw };
  }

  /**
   * Serves a freshly plated 3D micro-voxel dish + steaming puffs + beverage vessel + placemat/cutlery
   * accurately onto the specified dining table seat.
   */
  serveOrderOntoDiningTable3D(orderParams = {}) {
    if (this._disposed) {
      return null;
    }
    const servingId = this._normalizeLockToken(orderParams.servingId);
    const commandId = this._normalizeLockToken(orderParams.commandId);
    const tableWorldPos = orderParams.tableWorldPos || { x: 0, y: 0, z: 0 };
    const seatIndex = Number(orderParams.seatIndex ?? 0) | 0;
    const tableId =
      orderParams.tableId ||
      `tbl_${Math.round((Number(tableWorldPos.x) || 0) * 10)}_${Math.round((Number(tableWorldPos.z) || 0) * 10)}`;
    const seatKey = this._buildSeatKey(tableId, seatIndex);

    // 1. Strict servingId idempotency lock: never duplicate-plate an already served servingId!
    if (servingId && this._ordersByServingId.has(servingId)) {
      const existing = this._ordersByServingId.get(servingId);
      if (commandId && !existing.commandId) {
        existing.commandId = commandId;
        this._ordersByCommandId.set(commandId, existing);
      }
      this._geometryLedger.idempotentReplays += 1;
      return this._makeIdempotentReplayView(existing);
    }

    // 2. Strict commandId idempotency lock: deduplicate duplicate UI/dialogue/proximity callbacks!
    if (commandId && this._ordersByCommandId.has(commandId)) {
      const existing = this._ordersByCommandId.get(commandId);
      const isDistinctBanquetSeat =
        Boolean(servingId) &&
        Boolean(existing.servingId) &&
        servingId !== existing.servingId &&
        seatKey !== existing.seatKey;
      if (!isDistinctBanquetSeat) {
        if (servingId && !existing.servingId) {
          existing.servingId = servingId;
          this._ordersByServingId.set(servingId, existing);
        }
        this._geometryLedger.idempotentReplays += 1;
        return this._makeIdempotentReplayView(existing);
      }
    }

    if (this.activeSeatOrders.has(seatKey)) {
      this.clearFinishedTableware3D({ seatKey, forceClearUnfinished: true });
    }

    const dishEntry = orderParams.dishId
      ? resolveFoodOrDrinkEntry(orderParams.dishId)
      : V19_ROAST_AND_MEAT_DISHES_45[0];
    const drinkEntry = orderParams.drinkId
      ? resolveFoodOrDrinkEntry(orderParams.drinkId)
      : V19_ALES_AND_BEERS_18[0];

    const dishVesselSpec =
      TABLEWARE_VESSELS_24_CATALOG[orderParams.dishVesselId || dishEntry.vesselId] ||
      TABLEWARE_VESSELS_24_CATALOG.vessel_gilded_porcelain_dinner_plate;
    const drinkVesselSpec =
      TABLEWARE_VESSELS_24_CATALOG[orderParams.drinkVesselId || drinkEntry.vesselId] ||
      TABLEWARE_VESSELS_24_CATALOG.vessel_iron_hooped_oak_tankard;

    const cutleryStyle =
      orderParams.cutleryStyle || dishVesselSpec.cutleryDefault || 'chopsticks';
    const pose = this._computeSeatTransform({
      ...orderParams,
      tableWorldPos
    });

    const seatAnchor = new THREE.Group();
    seatAnchor.name = `dining_seat_setting_${seatKey}`;
    seatAnchor.position.set(pose.x, pose.y, pose.z);
    seatAnchor.rotation.y = pose.yaw;

    const placematMesh = buildPlaceSettingCutleryAndMat3D(cutleryStyle, this.sharedMaterials);
    seatAnchor.add(placematMesh);

    const context = this._thermalContext(tableWorldPos);
    // Older unregistered menu ids can fall back to a generic display model.
    // They must not inherit that model's temperature or gameplay benefit.
    const servingStatus = (key, id, entry) => Object.hasOwn(orderParams, key)
      ? activeMealTemperature(orderParams[key], context.gameSec, entry)
      : id && id !== entry.id ? null : startMealTemperature(entry, context.gameSec);
    const dishThermalStatus = servingStatus('dishThermalStatus', orderParams.dishId, dishEntry);
    const drinkThermalStatus = servingStatus('drinkThermalStatus', orderParams.drinkId, drinkEntry);
    const dishMesh = buildPlatedFoodAndVesselMesh3D(
      {
        ...context,
        thermalStatus:dishThermalStatus,
        entry: dishEntry,
        vesselId: dishVesselSpec.id,
        stage: 3
      },
      this.sharedMaterials
    );
    dishMesh.position.set(-0.04, 0.016, 0.02);
    seatAnchor.add(dishMesh);

    const drinkMesh = buildPlatedFoodAndVesselMesh3D(
      {
        ...context,
        thermalStatus:drinkThermalStatus,
        entry: drinkEntry,
        vesselId: drinkVesselSpec.id,
        stage: 3
      },
      this.sharedMaterials
    );
    drinkMesh.position.set(0.18, 0.016, -0.07);
    seatAnchor.add(drinkMesh);

    this.rootGroup.add(seatAnchor);
    this._geometryLedger.allocatedGeometries += countOwnedSubtreeGeometries(seatAnchor);
    this._geometryLedger.totalOrdersServed += 1;

    const authoritativeBillGp =
      orderParams.totalBillGp !== undefined && Number.isFinite(Number(orderParams.totalBillGp))
        ? Number(orderParams.totalBillGp)
        : Number(dishEntry.priceGp || 0) + Number(drinkEntry.priceGp || 0);

    const record = {
      orderId: orderParams.orderId || `dining_order_${this._orderSeq++}`,
      servingId,
      commandId,
      transactionId: this._normalizeLockToken(orderParams.transactionId),
      settledViaLedger: Boolean(orderParams.settledViaLedger || orderParams.transactionId),
      idempotentReplay: false,
      replayCount: 0,
      seatKey,
      tableId,
      tableWorldPos: {
        x: Number(tableWorldPos.x) || 0,
        y: Number(tableWorldPos.y) || 0,
        z: Number(tableWorldPos.z) || 0
      },
      seatIndex,
      customerId: orderParams.customerId || `diner_${seatIndex}`,
      isAmbientNpcOrder: Boolean(orderParams.isAmbientNpcOrder),
      isPlayerOrder: Boolean(orderParams.isPlayerOrder),
      venueArchetypeId: orderParams.venueArchetypeId || null,
      polityId: orderParams.polityId || null,
      state: dishMesh.userData.isSteaming || drinkMesh.userData.isSteaming ? 'steaming_fresh' : 'served_fresh',
      consumptionProgress: 0,
      remainingRatio: 1.0,
      currentStage: 3,
      totalDurationSec: Math.max(2, Number(orderParams.diningDurationSec) || 24),
      bussingDelaySec: Math.max(0, Number(orderParams.bussingDelaySec ?? 2.0)),
      stageZeroReachedAtSec: null,
      morselsSharedCount: 0,
      dishThermalStatus,
      drinkThermalStatus,
      dishEntry,
      drinkEntry,
      dishVesselId: dishVesselSpec.id,
      drinkVesselId: drinkVesselSpec.id,
      cutleryStyle,
      seatWorldPos: { x: pose.x, y: pose.y, z: pose.z },
      seatYaw: pose.yaw,
      seatAnchor,
      placematMesh,
      dishMesh,
      drinkMesh,
      totalBillGp: authoritativeBillGp
    };

    this.activeSeatOrders.set(seatKey, record);
    if (servingId) {
      this._ordersByServingId.set(servingId, record);
    }
    if (commandId && !this._ordersByCommandId.has(commandId)) {
      this._ordersByCommandId.set(commandId, record);
    }
    return record;
  }

  _swapRecordConsumptionStage(record, nextStage) {
    if (!record || record.currentStage === nextStage) return;
    record.currentStage = nextStage;
    this._geometryLedger.totalStageSwaps += 1;
    const context = this._thermalContext(record.tableWorldPos);
    record.dishThermalStatus = nextStage ? activeMealTemperature(record.dishThermalStatus, context.gameSec) : null;
    record.drinkThermalStatus = nextStage ? activeMealTemperature(record.drinkThermalStatus, context.gameSec) : null;

    if (record.dishMesh) {
      record.seatAnchor.remove(record.dishMesh);
      disposeOwnedSubtreeGeometries(record.dishMesh, this._geometryLedger, this.sharedMaterials);
      record.dishMesh = null;
    }
    if (record.drinkMesh) {
      record.seatAnchor.remove(record.drinkMesh);
      disposeOwnedSubtreeGeometries(record.drinkMesh, this._geometryLedger, this.sharedMaterials);
      record.drinkMesh = null;
    }

    record.dishMesh = buildPlatedFoodAndVesselMesh3D(
      {
        ...context,
        thermalStatus:record.dishThermalStatus,
        entry: record.dishEntry,
        vesselId: record.dishVesselId,
        stage: nextStage
      },
      this.sharedMaterials
    );
    record.dishMesh.position.set(-0.04, 0.016, 0.02);
    record.seatAnchor.add(record.dishMesh);
    this._geometryLedger.allocatedGeometries += countOwnedSubtreeGeometries(record.dishMesh);

    record.drinkMesh = buildPlatedFoodAndVesselMesh3D(
      {
        ...context,
        thermalStatus:record.drinkThermalStatus,
        entry: record.drinkEntry,
        vesselId: record.drinkVesselId,
        stage: nextStage
      },
      this.sharedMaterials
    );
    record.drinkMesh.position.set(0.18, 0.016, -0.07);
    record.seatAnchor.add(record.drinkMesh);
    this._geometryLedger.allocatedGeometries += countOwnedSubtreeGeometries(record.drinkMesh);

    if (nextStage === 0) {
      record.state = 'finished_awaiting_bussing';
      record.stageZeroReachedAtSec = this.elapsedSec;
    } else {
      record.state = 'dining_in_progress';
    }
  }

  /**
   * Advances eating & drinking progress for a specific table seat (by delta or explicit consumptionProgress 0..1),
   * progressively depleting food/liquid micro-voxels until switching to empty plates/cups ready for bussing.
   */
  advanceSeatConsumption3D(seatKeyOrOrderId, progressDelta = 0.35) {
    let rec =
      this.activeSeatOrders.get(seatKeyOrOrderId) ||
      this._ordersByServingId.get(seatKeyOrOrderId) ||
      this._ordersByCommandId.get(seatKeyOrOrderId) ||
      null;
    if (!rec) {
      for (const candidate of this.activeSeatOrders.values()) {
        if (
          candidate.orderId === seatKeyOrOrderId ||
          candidate.servingId === seatKeyOrOrderId ||
          candidate.commandId === seatKeyOrOrderId
        ) {
          rec = candidate;
          break;
        }
      }
    }
    if (!rec) return null;

    rec.consumptionProgress = Math.max(0, Math.min(1, rec.consumptionProgress + Number(progressDelta || 0)));
    rec.remainingRatio = Number((1 - rec.consumptionProgress).toFixed(3));
    const targetStage = quantizeRatioStage(rec.remainingRatio);
    this._swapRecordConsumptionStage(rec, targetStage);
    return rec;
  }

  /**
   * Per-frame simulation tick: animates rising micro-voxel steam puffs and optionally auto-advances
   * NPC/player dining progress over `totalDurationSec`.
   */
  update(dtSec = 0.016, options = {}) {
    const dt = Math.max(0, Number(dtSec) || 0);
    this.elapsedSec += dt;
    const autoConsume = options.autoAdvanceConsumption !== false;

    for (const rec of this.activeSeatOrders.values()) {
      this._updateTemperatures(rec);
      if (autoConsume && rec.currentStage > 0 && dt > 0) {
        this.advanceSeatConsumption3D(rec.seatKey, dt / rec.totalDurationSec);
      }
    }
    return this.activeSeatOrders.size;
  }

  /**
   * Waiter bussing action: clears empty finished plates/cups (or specific seatKey / tableId) from the 3D tabletop.
   */
  clearFinishedTableware3D(filter = null) {
    const cleared = [];
    const targetSeatKey = typeof filter === 'string' ? filter : filter?.seatKey || null;
    const targetOrderId = filter?.orderId || null;
    const targetServingId = filter?.servingId || null;
    const targetCommandId = filter?.commandId || null;
    const targetTableId = filter?.tableId || null;
    const forceClear = Boolean(filter?.forceClearUnfinished);

    const onlyAmbientNpc = Boolean(filter?.onlyAmbientNpc);

    for (const [key, rec] of Array.from(this.activeSeatOrders.entries())) {
      if (onlyAmbientNpc && !rec.isAmbientNpcOrder) continue;
      const matchKey = targetSeatKey
        ? key === targetSeatKey ||
          rec.orderId === targetSeatKey ||
          rec.servingId === targetSeatKey ||
          rec.commandId === targetSeatKey
        : true;
      const matchOrder = targetOrderId ? rec.orderId === targetOrderId : true;
      const matchServing = targetServingId ? rec.servingId === targetServingId : true;
      const matchCommand = targetCommandId ? rec.commandId === targetCommandId : true;
      const matchTable = targetTableId ? rec.tableId === targetTableId : true;
      if (!matchKey || !matchOrder || !matchServing || !matchCommand || !matchTable) continue;

      const hasExplicitHandle = Boolean(targetSeatKey || targetOrderId || targetServingId || targetCommandId);
      const canClear =
        forceClear ||
        (hasExplicitHandle && rec.currentStage === 0) ||
        (!hasExplicitHandle && rec.currentStage === 0);

      if (!canClear) continue;

      if (rec.seatAnchor) {
        disposeOwnedSubtreeGeometries(rec.seatAnchor, this._geometryLedger, this.sharedMaterials);
        if (rec.seatAnchor.parent) {
          rec.seatAnchor.parent.remove(rec.seatAnchor);
        }
        if (typeof rec.seatAnchor.clear === 'function') {
          rec.seatAnchor.clear();
        }
      }
      rec.placematMesh = null;
      rec.dishMesh = null;
      rec.drinkMesh = null;
      rec.seatAnchor = null;
      this._geometryLedger.totalOrdersCleared += 1;
      rec.state = 'cleared_by_waiter';
      this.activeSeatOrders.delete(key);
      if (rec.servingId && this._ordersByServingId.get(rec.servingId) === rec) {
        this._ordersByServingId.delete(rec.servingId);
      }
      if (rec.commandId && this._ordersByCommandId.get(rec.commandId) === rec) {
        this._ordersByCommandId.delete(rec.commandId);
      }
      cleared.push({
        orderId: rec.orderId,
        servingId: rec.servingId,
        commandId: rec.commandId,
        seatKey: rec.seatKey,
        tableId: rec.tableId,
        seatIndex: rec.seatIndex,
        dishId: rec.dishEntry.id,
        drinkId: rec.drinkEntry.id,
        dishVesselId: rec.dishVesselId,
        drinkVesselId: rec.drinkVesselId,
        totalBillGp: rec.totalBillGp
      });
    }
    return cleared;
  }

  /**
   * Registers ambient tavern / 3-story restaurant / coaching post / tea stall / player-inn tables
   * for automatic 12-shichen meal-peak serving, progressive 4-stage eating, cup clinking & bussing.
   */
  registerAmbientVenueTables3D(tables = []) {
    if (!Array.isArray(tables)) return this.ambientVenueTables.size;
    for (const tbl of tables) {
      if (!tbl || typeof tbl !== 'object') continue;
      const tableId =
        tbl.tableId ||
        tbl.id ||
        `ambient_tbl_${this.ambientVenueTables.size + 1}`;
      this.ambientVenueTables.set(tableId, {
        ...tbl,
        tableId,
        tableWorldPos: tbl.tableWorldPos || tbl.position || { x: 0, y: 0, z: 0 },
        maxSeats: Math.max(1, Number(tbl.maxSeats || 4))
      });
    }
    return this.ambientVenueTables.size;
  }

  curateRegionalVenueMenu399(venueContextOrType = {}, options = {}) {
    return curateRegionalVenueMenu399(venueContextOrType, options);
  }

  /**
   * Twelve-shichen meal-peak ambient NPC tabletop auto-serving, 4-stage eating depletion,
   * lively cup-clinking toasts, waiter empty-plate bussing (strict .dispose()), and new guest turnover.
   */
  syncAmbientTavernDinerTablesByShichen3D(syncOptions = {}) {
    const dtSec = Math.max(0, Number(syncOptions.dtSec || 0));
    if (dtSec > 0) {
      this.elapsedSec += dtSec;
    }

    if (Array.isArray(syncOptions.tables) && syncOptions.tables.length > 0) {
      this.registerAmbientVenueTables3D(syncOptions.tables);
    }

    const targetTables =
      Array.isArray(syncOptions.tables) && syncOptions.tables.length > 0
        ? syncOptions.tables.map((t) => this.ambientVenueTables.get(t.tableId || t.id) || t)
        : Array.from(this.ambientVenueTables.values());

    const targetTableIdSet = new Set(targetTables.map((t) => t.tableId || t.id));
    const windowInfo = evaluateShichenDiningWindow(
      syncOptions.shichen ?? syncOptions.hourOfDay ?? 12.0
    );

    const newlyServedOrders = [];
    const stageTransitions = [];
    const bussedEmptyOrders = [];
    const toastClinkEvents = [];

    // 1. Advance existing ambient orders on target tables & run waiter bussing with strict .dispose()
    for (const rec of Array.from(this.activeSeatOrders.values())) {
      if (!rec.isAmbientNpcOrder) continue;
      if (targetTableIdSet.size > 0 && !targetTableIdSet.has(rec.tableId)) continue;

      this._updateTemperatures(rec);

      if (dtSec > 0 && rec.currentStage > 0) {
        const prevStage = rec.currentStage;
        this.advanceSeatConsumption3D(rec.seatKey, dtSec / rec.totalDurationSec);
        if (rec.currentStage !== prevStage) {
          stageTransitions.push({
            seatKey: rec.seatKey,
            tableId: rec.tableId,
            fromStage: prevStage,
            toStage: rec.currentStage,
            dishId: rec.dishEntry.id
          });
        }
      }

      const shouldForceCloseBus =
        windowInfo.isMidnightClosingHours ||
        (!windowInfo.isPeakMealTime && !windowInfo.isAfternoonTeaWindow && Boolean(syncOptions.clearOffPeakTables));

      const readyToBusEmpty =
        rec.currentStage === 0 &&
        (syncOptions.immediateBussingOnEmpty !== false ||
          this.elapsedSec - (rec.stageZeroReachedAtSec ?? this.elapsedSec) >= rec.bussingDelaySec);

      if (shouldForceCloseBus || readyToBusEmpty) {
        const cleared = this.clearFinishedTableware3D({
          seatKey: rec.seatKey,
          forceClearUnfinished: shouldForceCloseBus
        });
        if (cleared.length > 0) {
          bussedEmptyOrders.push(...cleared);
          const prevTurn = this._tableTurnoverCounters.get(rec.tableId) || 0;
          this._tableTurnoverCounters.set(rec.tableId, prevTurn + 1);
        }
      }
    }

    // 2. Serve terroir-authentic 3D tableware & dishes for lunch rush (11:00~13:45) and evening feast (17:30~22:45)
    for (const tbl of targetTables) {
      const tableId = tbl.tableId || tbl.id;
      const menu = curateRegionalVenueMenu399(tbl, { hourOfDay: windowInfo.hourOfDay });
      const venueSpec = REGIONAL_DINING_VENUE_ARCHETYPES[menu.venueArchetypeId];

      const activeForAfternoonTea =
        windowInfo.isAfternoonTeaWindow &&
        Boolean(venueSpec?.allowAfternoonTea) &&
        syncOptions.enableAfternoonTea !== false;

      if (!windowInfo.isPeakMealTime && !activeForAfternoonTea) {
        continue;
      }

      const maxSeats = Math.max(1, Number(tbl.maxSeats || 4));
      let targetSeatCount = Number(tbl.activeDinerSeats);
      if (!Number.isFinite(targetSeatCount)) {
        if (windowInfo.isEveningTavernPeak) {
          targetSeatCount = Math.max(2, Math.min(maxSeats, Math.round(maxSeats * 0.85)));
        } else if (windowInfo.isMiddayLunchPeak) {
          targetSeatCount = Math.max(2, Math.min(maxSeats, Math.round(maxSeats * 0.75)));
        } else {
          targetSeatCount = Math.max(1, Math.floor(maxSeats * 0.5));
        }
      }

      const combos = menu.featuredCombos;
      if (!combos || combos.length === 0) continue;
      const turnoverOffset = this._tableTurnoverCounters.get(tableId) || 0;

      for (let sIdx = 0; sIdx < targetSeatCount; sIdx++) {
        const seatKey = this._buildSeatKey(tableId, sIdx);
        if (this.activeSeatOrders.has(seatKey)) continue;

        const combo = combos[(sIdx + turnoverOffset) % combos.length];
        const rec = this.serveOrderOntoDiningTable3D({
          tableId,
          tableWorldPos: tbl.tableWorldPos || tbl.position || { x: 0, y: 0, z: 0 },
          tableTopY: tbl.tableTopY,
          tableRadiusM: tbl.tableRadiusM ?? 0.46,
          maxSeats,
          seatIndex: sIdx,
          customerId: `npc_${tableId}_s${sIdx}_g${turnoverOffset}`,
          isAmbientNpcOrder: true,
          venueArchetypeId: menu.venueArchetypeId,
          polityId: menu.polityId,
          dishId: combo.dish.id,
          drinkId: combo.drink.id,
          dishVesselId: combo.dishVesselId,
          drinkVesselId: combo.drinkVesselId,
          diningDurationSec: Number(tbl.diningDurationSec || syncOptions.diningDurationSec || 18),
          bussingDelaySec: Number(syncOptions.bussingDelaySec ?? 1.5)
        });
        newlyServedOrders.push(rec);
      }

      // 3. Lively tablemates cup-clinking toast gesture during peak dining & tavern hours
      if (syncOptions.enableToastClink !== false && windowInfo.isPeakMealTime) {
        const seatedAtTable = [];
        for (let sIdx = 0; sIdx < maxSeats; sIdx++) {
          const r = this.activeSeatOrders.get(this._buildSeatKey(tableId, sIdx));
          if (r && r.currentStage >= 1 && r.drinkMesh) seatedAtTable.push(r);
        }
        if (seatedAtTable.length >= 2) {
          const clinkPhase = Math.sin(this.elapsedSec * 2.4 + seatedAtTable[0].seatIndex);
          const liftY = clinkPhase > 0.35 ? 0.036 : 0.016;
          const tiltRad = clinkPhase > 0.35 ? 0.14 : 0.0;
          seatedAtTable[0].drinkMesh.position.y = liftY;
          seatedAtTable[0].drinkMesh.rotation.z = tiltRad;
          seatedAtTable[1].drinkMesh.position.y = liftY;
          seatedAtTable[1].drinkMesh.rotation.z = -tiltRad;
          if (clinkPhase > 0.35) {
            toastClinkEvents.push({
              tableId,
              venueArchetypeId: menu.venueArchetypeId,
              seatA: seatedAtTable[0].seatIndex,
              seatB: seatedAtTable[1].seatIndex,
              drinkNameZhA: seatedAtTable[0].drinkEntry.nameZh,
              drinkVesselIdA: seatedAtTable[0].drinkVesselId,
              drinkVesselIdB: seatedAtTable[1].drinkVesselId,
              toastCueZh: `${menu.venueTitleZh}同桌食客举起${TABLEWARE_VESSELS_24_CATALOG[seatedAtTable[0].drinkVesselId]?.nameZh || '酒杯'}相碰畅饮`
            });
          }
        }
      }
    }

    let activeAmbientOrdersCount = 0;
    for (const r of this.activeSeatOrders.values()) {
      if (r.isAmbientNpcOrder) activeAmbientOrdersCount += 1;
    }

    return {
      windowInfo,
      mealWindowId: windowInfo.mealWindowId,
      shichenNameZh: windowInfo.shichenNameZh,
      isPeakMealTime: windowInfo.isPeakMealTime,
      isClosingHours: windowInfo.isMidnightClosingHours,
      activeAmbientOrdersCount,
      newlyServedOrders,
      stageTransitions,
      bussedEmptyOrders,
      toastClinkEvents,
      memoryTelemetry: this.getMemoryTelemetry()
    };
  }

  /**
   * Shares an unseasoned fresh roast meat / deboned fish morsel from the tabletop dish
   * with a tableside companion pet (hound, tabby cat, red fox, harbor otter, etc.),
   * emitting concise warm feedback and deepening qualitative pet rapport with ZERO numbers exposed.
   */
  shareTabletopMorselWithCompanionPet(shareParams = {}) {
    let rec = null;
    if (shareParams.seatKey && this.activeSeatOrders.has(shareParams.seatKey)) {
      rec = this.activeSeatOrders.get(shareParams.seatKey);
    } else if (shareParams.orderId) {
      for (const candidate of this.activeSeatOrders.values()) {
        if (candidate.orderId === shareParams.orderId) {
          rec = candidate;
          break;
        }
      }
    } else if (shareParams.tableId) {
      for (const candidate of this.activeSeatOrders.values()) {
        if (candidate.tableId === shareParams.tableId && candidate.currentStage > 0) {
          rec = candidate;
          break;
        }
      }
    } else {
      for (const candidate of this.activeSeatOrders.values()) {
        if (!candidate.isAmbientNpcOrder && candidate.currentStage > 0) {
          rec = candidate;
          break;
        }
      }
      if (!rec) {
        for (const candidate of this.activeSeatOrders.values()) {
          if (candidate.currentStage > 0) {
            rec = candidate;
            break;
          }
        }
      }
    }

    if (!rec) {
      return {
        ok: false,
        reasonCode: 'NO_ACTIVE_TABLETOP_DISH',
        feedbackZh: '面前餐桌上尚未摆上菜肴，先点一道热菜再与桌边伙伴分食吧。'
      };
    }
    if (rec.currentStage <= 0) {
      return {
        ok: false,
        reasonCode: 'PLATE_ALREADY_EMPTY',
        feedbackZh: '盘中餐食已经吃尽，再添一盘鲜肉或鲜鱼喂给桌边乖巧等待的伙伴吧。'
      };
    }

    const petObj = shareParams.pet && typeof shareParams.pet === 'object' ? shareParams.pet : null;
    const petDirector = shareParams.petDirector || this.petDirector || null;
    const petInstanceId =
      shareParams.petInstanceId || petObj?.petInstanceId || petObj?.id || null;

    let resolvedSpeciesId =
      shareParams.petSpeciesId ||
      shareParams.speciesId ||
      petObj?.speciesId ||
      null;

    if (!resolvedSpeciesId && petDirector?.adoptedPets && petInstanceId) {
      resolvedSpeciesId = petDirector.adoptedPets.get(petInstanceId)?.speciesId || null;
    }
    if (!resolvedSpeciesId && petDirector?.adoptedPets?.size > 0) {
      const firstAdopted = petDirector.adoptedPets.values().next().value;
      resolvedSpeciesId = firstAdopted?.speciesId || null;
    }
    if (!TABLESIDE_PET_MORSEL_PROFILES[resolvedSpeciesId]) {
      resolvedSpeciesId = 'pastoral_hound';
    }

    const profile = TABLESIDE_PET_MORSEL_PROFILES[resolvedSpeciesId];
    const petNameZh = stripAnyDigitsForQualitativeBond(
      shareParams.petNicknameZh ||
        petObj?.nicknameZh ||
        petObj?.nameZh ||
        profile.speciesNameZh
    );

    const dishText = `${rec.dishEntry.nameZh || ''}${rec.dishEntry.subCategory || ''}`;
    const isSeafoodDish =
      rec.dishEntry.subCategory === 'river_and_seafood' ||
      /鱼|鲑|鳟|虾|蟹|贝|鳗|刺身|海鲜/.test(dishText);

    let morselNameZh = profile.morselNameZh;
    if (
      (resolvedSpeciesId === 'pastoral_hound' || resolvedSpeciesId === 'woodland_red_fox') &&
      isSeafoodDish
    ) {
      morselNameZh = '去刺无盐鲜烤鱼腹肉';
    } else if (
      (resolvedSpeciesId === 'tabby_housecat' || resolvedSpeciesId === 'harbor_otter') &&
      !isSeafoodDish
    ) {
      morselNameZh = '无盐撕细鲜嫩肉丝';
    }

    // Deplete a small morsel portion from the 3D tabletop dish
    rec.morselsSharedCount = (rec.morselsSharedCount || 0) + 1;
    this.advanceSeatConsumption3D(rec.seatKey, 0.16);

    // Deepen qualitative pet rapport via PetCompanionDirector3D (if present) + private closure ledger
    let directorDemeanorZh = '';
    if (petDirector && typeof petDirector.interactWithAdoptedPet === 'function') {
      const targetId =
        petInstanceId ||
        (petDirector.adoptedPets?.size > 0 ? petDirector.adoptedPets.keys().next().value : null);
      if (targetId) {
        const interactRes = petDirector.interactWithAdoptedPet(targetId, 'hand_feed_treat');
        if (interactRes?.demeanorTagZh) {
          directorDemeanorZh = stripAnyDigitsForQualitativeBond(interactRes.demeanorTagZh);
        }
      }
    }

    const privateTierZh = recordPrivateTablesidePetBond(
      petObj,
      petInstanceId || resolvedSpeciesId
    );
    const qualitativeBondStageZh = stripAnyDigitsForQualitativeBond(
      directorDemeanorZh || privateTierZh
    );
    const feedbackZh = stripAnyDigitsForQualitativeBond(
      `你从盘中夹起一小块${morselNameZh}递到桌边，${petNameZh}${profile.savorFeedbackZh}`
    );

    return Object.freeze({
      ok: true,
      seatKey: rec.seatKey,
      tableId: rec.tableId,
      petSpeciesId: profile.speciesId,
      petNameZh,
      morselNameZh,
      petBeggingCueZh: `${petNameZh}${profile.beggingCueZh}`,
      feedbackZh,
      qualitativeBondStageZh,
      petPostureStateId: 'tableside_tail_wag_savoring',
      dishRemainingStage: rec.currentStage
    });
  }

  serializeState() {
    const orders = [];
    const gameSec = this.gameSeconds?.() ?? this.elapsedSec;
    for (const rec of this.activeSeatOrders.values()) {
      orders.push({
        orderId: rec.orderId,
        servingId: rec.servingId,
        commandId: rec.commandId,
        transactionId: rec.transactionId,
        settledViaLedger: rec.settledViaLedger,
        tableId: rec.tableId,
        tableWorldPos: { ...rec.tableWorldPos },
        seatIndex: rec.seatIndex,
        seatWorldPos: { ...rec.seatWorldPos },
        seatYaw: rec.seatYaw,
        customerId: rec.customerId,
        isAmbientNpcOrder: rec.isAmbientNpcOrder,
        isPlayerOrder: rec.isPlayerOrder,
        venueArchetypeId: rec.venueArchetypeId,
        polityId: rec.polityId,
        consumptionProgress: rec.consumptionProgress,
        currentStage: rec.currentStage,
        totalDurationSec: rec.totalDurationSec,
        bussingDelaySec: rec.bussingDelaySec,
        morselsSharedCount: rec.morselsSharedCount,
        dishId: rec.dishEntry?.id || null,
        drinkId: rec.drinkEntry?.id || null,
        dishThermalStatus: activeMealTemperature(rec.dishThermalStatus, gameSec),
        drinkThermalStatus: activeMealTemperature(rec.drinkThermalStatus, gameSec),
        dishVesselId: rec.dishVesselId,
        drinkVesselId: rec.drinkVesselId,
        cutleryStyle: rec.cutleryStyle,
        totalBillGp: rec.totalBillGp
      });
    }
    return {
      schemaVersion: 1,
      elapsedSec: this.elapsedSec,
      orderSeq: this._orderSeq,
      orders
    };
  }

  restoreState(snapshot = {}) {
    if (!snapshot || typeof snapshot !== 'object') return this;
    this.clearFinishedTableware3D({ forceClearUnfinished: true });
    this._ordersByServingId.clear();
    this._ordersByCommandId.clear();
    if (typeof snapshot.elapsedSec === 'number' && Number.isFinite(snapshot.elapsedSec)) {
      this.elapsedSec = Math.max(0, snapshot.elapsedSec);
    }
    if (typeof snapshot.orderSeq === 'number' && Number.isFinite(snapshot.orderSeq)) {
      this._orderSeq = Math.max(1, Math.floor(snapshot.orderSeq));
    }
    if (Array.isArray(snapshot.orders)) {
      for (const item of snapshot.orders) {
        if (!item || typeof item !== 'object') continue;
        const rec = this.serveOrderOntoDiningTable3D({
          orderId: item.orderId,
          servingId: item.servingId,
          commandId: item.commandId,
          transactionId: item.transactionId,
          settledViaLedger: item.settledViaLedger,
          tableId: item.tableId,
          tableWorldPos: item.tableWorldPos,
          seatIndex: item.seatIndex,
          seatWorldPos: item.seatWorldPos,
          tableTopY: item.seatWorldPos?.y,
          seatYaw: item.seatYaw,
          customerId: item.customerId,
          isAmbientNpcOrder: item.isAmbientNpcOrder,
          isPlayerOrder: item.isPlayerOrder,
          venueArchetypeId: item.venueArchetypeId,
          polityId: item.polityId,
          diningDurationSec: item.totalDurationSec,
          bussingDelaySec: item.bussingDelaySec,
          dishId: item.dishId,
          drinkId: item.drinkId,
          dishThermalStatus: item.dishThermalStatus ?? null,
          drinkThermalStatus: item.drinkThermalStatus ?? null,
          dishVesselId: item.dishVesselId,
          drinkVesselId: item.drinkVesselId,
          cutleryStyle: item.cutleryStyle,
          totalBillGp: item.totalBillGp
        });
        if (rec && typeof item.consumptionProgress === 'number' && item.consumptionProgress > 0) {
          this.advanceSeatConsumption3D(rec.seatKey, item.consumptionProgress);
        }
        if (rec && typeof item.morselsSharedCount === 'number') {
          rec.morselsSharedCount = item.morselsSharedCount;
        }
      }
    }
    return this;
  }

  getMemoryTelemetry() {
    return {
      allocatedGeometries: this._geometryLedger.allocatedGeometries,
      disposedGeometries: this._geometryLedger.disposedGeometries,
      liveOwnedGeometries:
        this._geometryLedger.allocatedGeometries - this._geometryLedger.disposedGeometries,
      totalOrdersServed: this._geometryLedger.totalOrdersServed,
      totalOrdersCleared: this._geometryLedger.totalOrdersCleared,
      totalStageSwaps: this._geometryLedger.totalStageSwaps,
      idempotentReplays: this._geometryLedger.idempotentReplays,
      trackedServingIdsCount: this._ordersByServingId.size,
      trackedCommandIdsCount: this._ordersByCommandId.size,
      activeSeatOrdersCount: this.activeSeatOrders.size,
      sceneChildCount: this.rootGroup.children.length,
      disposed: this._disposed
    };
  }

  dispose() {
    this.clearFinishedTableware3D({ forceClearUnfinished: true });
    this._ordersByServingId.clear();
    this._ordersByCommandId.clear();
    this._tableTurnoverCounters.clear();
    if (this.rootGroup) {
      if (this.rootGroup.parent) {
        this.rootGroup.parent.remove(this.rootGroup);
      }
      if (typeof this.rootGroup.clear === 'function') {
        this.rootGroup.clear();
      }
    }
    if (this._ownsInternalPbrMat && this.sharedMaterials?.pbrMaterial) {
      this.sharedMaterials.pbrMaterial.dispose?.();
    }
    if (this._ownsInternalEmissiveMat && this.sharedMaterials?.emissiveMaterial) {
      this.sharedMaterials.emissiveMaterial.dispose?.();
    }
    this.ambientVenueTables.clear();
    this._disposed = true;
    if (_defaultDiningDirectorSingleton === this) {
      _defaultDiningDirectorSingleton = null;
    }
  }
}

let _defaultDiningDirectorSingleton = null;

export function resetDefaultDiningDirector3D() {
  if (_defaultDiningDirectorSingleton) {
    _defaultDiningDirectorSingleton.dispose();
    _defaultDiningDirectorSingleton = null;
  }
}

function getOrCreateDefaultDiningDirector(directorOrParent = null) {
  if (directorOrParent instanceof TabletopDiningPlatingDirector3D) {
    return directorOrParent;
  }
  if (!_defaultDiningDirectorSingleton) {
    _defaultDiningDirectorSingleton = new TabletopDiningPlatingDirector3D({
      parentGroup: directorOrParent || new THREE.Group()
    });
  } else if (directorOrParent && typeof directorOrParent.add === 'function') {
    directorOrParent.add(_defaultDiningDirectorSingleton.rootGroup);
  }
  return _defaultDiningDirectorSingleton;
}

export function serveOrderOntoDiningTable3D(orderParams = {}, directorOrParent = null) {
  const director = getOrCreateDefaultDiningDirector(directorOrParent);
  return director.serveOrderOntoDiningTable3D(orderParams);
}

export function clearFinishedTableware3D(filter = null, directorOrParent = null) {
  const director = getOrCreateDefaultDiningDirector(directorOrParent);
  return director.clearFinishedTableware3D(filter);
}

export function syncAmbientTavernDinerTablesByShichen3D(syncOptions = {}, directorOrParent = null) {
  const director = getOrCreateDefaultDiningDirector(directorOrParent);
  return director.syncAmbientTavernDinerTablesByShichen3D(syncOptions);
}

export function shareTabletopMorselWithCompanionPet(shareParams = {}, directorOrParent = null) {
  const director = getOrCreateDefaultDiningDirector(directorOrParent);
  return director.shareTabletopMorselWithCompanionPet(shareParams);
}

export default TabletopDiningPlatingDirector3D;

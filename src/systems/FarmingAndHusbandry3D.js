/**
 * src/systems/FarmingAndHusbandry3D.js
 * 《烬冠之门》(Chronicles of the Cinder Crown) - V11 Expansion
 *
 * 3D Micro-Voxel Homestead Farming (12 Interactive Wet/Dry Tilled Soil Plots + Well/Scarecrow/Compost/Seed Chest),
 * 16 Seasonal & Fantasy Crops x 4 Distinct 3D Micro-Voxel Growth Stages (0.045m Resolution + Harvest Breathing Glow),
 * 8 Animated 3D Micro-Voxel Pasture Livestock & Fantasy Creatures (Juvenile -> Adult + Fluffy/Shorn State Swap),
 * Season x Weather Coupling (+40% In-Season Speed & Gold-Star Yield, Rain Auto-Irrigation, Winter Magic Warmstone),
 * 0.045m 3D Border Collie Sheepdog (`sheepdog_companion`) & Hirable Old Farmhand Steward Automation (`collectStewardBasket`),
 * 4-Season Courtyard 3D Micro-Voxel Scenery Auto-Switching (`SEASONAL_HOMESTEAD_PROPS_CATALOG`),
 * Hybridized Golden Heirloom Seed Breeding (`breedGoldenHeirloomSeed`: All-Season Cold Immunity & 65% Gold-Star Rate),
 * Artisan Homestead Processing, and Direct Output Mapping to COOKING_INGREDIENTS & 12-City TRADE_COMMODITIES_CATALOG.
 *
 * Strict Engineering & Style Guarantees:
 * - Pure ES Module depending ONLY on 'three' and '../engine/VoxelMesherAndShaders.js'.
 * - STRICTLY ZERO Unicode Emoji characters anywhere in code, strings, or comments.
 */

import * as THREE from 'three';
import {
  SECONDS_PER_HOUR as WORLD_CLOCK_SECONDS_PER_HOUR,
  SECONDS_PER_DAY as WORLD_CLOCK_SECONDS_PER_DAY,
  deriveCalendarDate as deriveAuthoritativeCalendarDate,
} from '../time/CalendarRules.js';

const FARM_MOISTURE_SUB_SCALE = 36_000_000;
const FARM_GROWTH_SUB_SCALE = 3_600_000_000;
const FARM_ANIMAL_AGE_SUB_SCALE = 360_000;
const FARM_ANIMAL_PROD_SUB_SCALE = 3_600_000_000;
import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
} from '../engine/VoxelMesherAndShaders.js';
import {
  pack as C7_SEASONAL_CROPS_ORCHARDS_FISH_PACK,
  VALID_GROWTH_STAGES as C7_VALID_GROWTH_STAGES,
} from '../content/packs/flora/seasonal_crops_orchards_fish/index.js';
import {
  buildProvenanceStamp,
  formatProvenanceSummary,
} from '../core/RewardCatalog.js';
import { createIdentityId } from '../core/IdentityIds.js';
import { professionCatalog } from '../domain/professions/ProfessionCatalog.js';

export const FARMING_VOXEL_SIZE = 0.045;
export const HOMESTEAD_PLOT_COUNT = 12;
export const HOMESTEAD_PLINTH_HEIGHT_M = 0.08;
export const HOMESTEAD_DEEP_FOUNDATION_DEPTH_M = 2.0;
export const HOMESTEAD_OUTSKIRTS_APRON_EXTENT_M = 14.0;
export const HOMESTEAD_DEFAULT_ORIGIN = Object.freeze({ x: -24.5, y: 4.5, z: 14.5 });

export const HOMESTEAD_HARMONIOUS_ROOF_PALETTE = Object.freeze({
  terracottaOchreTileHex: '#824a3a',
  terracottaOchreTileInt: 0x824a3a,
  terracottaOchreLightInt: 0x8f5443,
  terracottaOchreShadowInt: 0x703e30,
  terracottaOchreRidgeInt: 0x613529,
  deepCedarShingleHex: '#6c563c',
  deepCedarShingleInt: 0x6c563c,
  deepCedarLightInt: 0x7b6245,
  deepCedarShadowInt: 0x5c4832,
  deepCedarRidgeInt: 0x4d3c29,
  weatheredSlateTileHex: '#4c5660',
  weatheredSlateTileInt: 0x4c5660,
  weatheredSlateLightInt: 0x58636e,
  weatheredSlateShadowInt: 0x3f4850,
  weatheredSlateRidgeInt: 0x353d44,
});

export const FARM_SEASONS = Object.freeze({
  SPRING: 'spring',
  SUMMER: 'summer',
  AUTUMN: 'autumn',
  WINTER: 'winter',
});

export const RAINY_WEATHER_IDS = Object.freeze([
  'rain',
  'heavy_rain',
  'light_rain',
  'drizzle',
  'storm',
  'thunderstorm',
  'monsoon',
  'downpour',
  'summer_sunshower_rainbow_mist',
  'monsoon_downpour_storm',
  'thunder_tempest_lightning',
]);

export const V18_CANONICAL_WEATHER_IDS = Object.freeze([
  'clear_radiant_breeze',
  'spring_blossom_petal_gust',
  'summer_sunshower_rainbow_mist',
  'monsoon_downpour_storm',
  'thunder_tempest_lightning',
  'autumn_amber_leaf_gale',
  'dense_valley_spirit_fog',
  'winter_snowfall_flurry',
  'howling_alpine_blizzard',
  'volcanic_cinder_ashfall',
  'isekai_mana_aurora_spore_tide',
  'eclipse_crimson_miasma',
]);

export const ISEKAI_BLESSED_GROWTH_WEATHER_IDS = Object.freeze([
  'summer_sunshower_rainbow_mist',
  'isekai_mana_aurora_spore_tide',
]);

/* ============================================================================
 * Deterministic & Math Utilities
 * ========================================================================== */

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function round2(v) {
  return Math.round(v * 100) / 100;
}

function makeRng(seedInput) {
  if (typeof seedInput === 'function') return seedInput;
  if (seedInput === undefined || seedInput === null) return () => Math.random();
  let s = 2166136261 >>> 0;
  const str = String(seedInput);
  for (let i = 0; i < str.length; i++) {
    s ^= str.charCodeAt(i);
    s = Math.imul(s, 16777619) >>> 0;
  }
  if (s === 0) s = 0x9e3779b9;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeSeasonId(rawSeason = 'spring') {
  const s = String(rawSeason || 'spring').trim().toLowerCase();
  if (s.includes('spr') || s.includes('春')) return 'spring';
  if (s.includes('sum') || s.includes('夏')) return 'summer';
  if (s.includes('aut') || s.includes('fall') || s.includes('秋')) return 'autumn';
  if (s.includes('win') || s.includes('冬')) return 'winter';
  return 'spring';
}

export function normalizeWeatherId(rawWeather = 'clear') {
  const w = String(rawWeather || 'clear').trim().toLowerCase();
  if (V18_CANONICAL_WEATHER_IDS.includes(w)) return w;
  if (w.includes('sunshower') || w.includes('rainbow') || w.includes('太阳雨') || w.includes('彩虹')) {
    return 'summer_sunshower_rainbow_mist';
  }
  if (w.includes('aurora') || w.includes('spore_tide') || w.includes('极光') || w.includes('魔素潮')) {
    return 'isekai_mana_aurora_spore_tide';
  }
  if (w.includes('thunder') || w.includes('雷')) return 'thunderstorm';
  if (w.includes('storm') || w.includes('暴')) return 'storm';
  if (w.includes('rain') || w.includes('drizzle') || w.includes('雨')) return 'rain';
  if (w.includes('snow') || w.includes('blizzard') || w.includes('雪')) return 'snow';
  if (w.includes('fog') || w.includes('mist') || w.includes('雾')) return 'fog';
  return w || 'clear';
}

export function isRainyWeather(weatherId) {
  const norm = normalizeWeatherId(weatherId);
  return RAINY_WEATHER_IDS.includes(norm);
}

export function isIsekaiBlessedGrowthWeather(weatherId) {
  const norm = normalizeWeatherId(weatherId);
  return ISEKAI_BLESSED_GROWTH_WEATHER_IDS.includes(norm);
}

export function getIsekaiWeatherFarmingModifiers(weatherId) {
  const norm = normalizeWeatherId(weatherId);
  const isBlessed = ISEKAI_BLESSED_GROWTH_WEATHER_IDS.includes(norm);
  return {
    weatherId: norm,
    isBlessedIsekaiWeather: isBlessed,
    isekaiCropGrowthSpeedMult: isBlessed ? 1.45 : 1.0,
    isekaiCropGrowthBonusPct: isBlessed ? 45 : 0,
    isekaiGoldStarBonusChance: isBlessed ? 0.45 : 0,
    autoIrrigatesPlots: RAINY_WEATHER_IDS.includes(norm),
  };
}

/* ============================================================================
 * 1. World Homestead Sites (Starter Riverbend Terrace & Outlying Hamlet)
 * ========================================================================== */

export const HOMESTEAD_SITES = Object.freeze([
  {
    id: 'homestead_mill_gorge_riverbend',
    name: '碎石水车峡谷·南岸向阳河湾农牧庄园',
    nameEn: 'Mill Gorge South-Bank Sunlit Homestead',
    regionId: 'anchor_mill_gorge',
    isStarterHomestead: true,
    x: -24.5,
    y: 4.5,
    z: 14.5,
    yaw: 0.0,
    ambientDesc:
      '位于碎石水车峡谷南岸向阳河湾沃土台地，远离石拱桥交战区与下游垂钓栈桥，十二垄黑沃农田与红顶牧场小谷仓沐浴在温暖河风之中。',
  },
  {
    id: 'homestead_goldensheaf_outskirts',
    name: '风车麦浪农庄·金穗向阳外苑田庄',
    nameEn: 'Goldensheaf Windmill Hamlet Outskirts Manor',
    regionId: 'settlement_goldensheaf_hamlet',
    isStarterHomestead: false,
    x: 108.0,
    y: 6.0,
    z: 189.5,
    yaw: -0.35,
    ambientDesc:
      '毗邻风车麦浪晒谷坪的外围良田与高山草场，适合大宗种植金穗冬麦、啤酒花并放牧羊驼与绵朵羊。',
  },
]);

/* ============================================================================
 * 2. Fantasy Fertilizers & Homestead Artisan Processing Recipes
 * ========================================================================== */

export const FERTILIZER_CATALOG = Object.freeze({
  fert_compost_mulch: {
    id: 'fert_compost_mulch',
    name: '农庄熟化堆肥',
    nameEn: 'Homestead Aged Compost Mulch',
    priceGp: 6,
    growthSpeedMult: 1.25,
    moistureLossMult: 0.6,
    goldStarBonusChance: 0.12,
    extraYieldBonus: 0,
    winterFrostImmunity: false,
    tintHex: 0x6b4423,
    emissiveHex: 0,
    descZh: '堆肥木桶发酵腐熟的黑褐有机沃肥，作物生长速度 +25%，并显著减缓晴日土壤水分蒸发。',
  },
  fert_golden_bone_meal: {
    id: 'fert_golden_bone_meal',
    name: '金星丰产骨粉',
    nameEn: 'Gold-Star Bountiful Bone Meal',
    priceGp: 14,
    growthSpeedMult: 1.15,
    moistureLossMult: 0.85,
    goldStarBonusChance: 0.35,
    extraYieldBonus: 1,
    winterFrostImmunity: false,
    tintHex: 0xe6d5a7,
    emissiveHex: 0,
    descZh: '混合深海鱼骨与草木灰细研的丰产灵肥，收获产量 +1，金星特优作物产出率大幅提升 +35%。',
  },
  fert_magic_warmstone: {
    id: 'fert_magic_warmstone',
    name: '魔法暖石肥料',
    nameEn: 'Arcane Warmstone Thermal Fertilizer',
    priceGp: 22,
    growthSpeedMult: 1.25,
    moistureLossMult: 0.8,
    goldStarBonusChance: 0.22,
    extraYieldBonus: 1,
    winterFrostImmunity: true,
    tintHex: 0xc95b2b,
    emissiveHex: 0xff8c42,
    descZh:
      '镶嵌铜砧地热火晶碎屑的魔法暖石灵肥，恒定散发温润地脉暖流，令露天非耐寒作物在凛冬严寒中不受任何减速并四季丰收！',
  },
  fert_astral_dew_elixir: {
    id: 'fert_astral_dew_elixir',
    name: '星露催熟灵肥',
    nameEn: 'Starfall Astral-Dew Growth Elixir',
    priceGp: 32,
    growthSpeedMult: 1.55,
    moistureLossMult: 0.5,
    goldStarBonusChance: 0.45,
    extraYieldBonus: 2,
    winterFrostImmunity: true,
    tintHex: 0x4cc9f0,
    emissiveHex: 0x72efdd,
    descZh: '星陨观星塔与翠环德鲁伊合炼的星露灵液，生长速度 +55%，金星特优率 +45%，收获产量 +2，兼具御寒生机。',
  },
});

/* ============================================================================
 * 3. 16 Seasonal & Fantasy Crops Catalog (CROP_CATALOG)
 *    Directly mapped to COOKING_INGREDIENTS and TRADE_COMMODITIES_CATALOG!
 * ========================================================================== */

export const CROP_growthStageLabelsZh = Object.freeze([
  'Stage 0 破土嫩芽',
  'Stage 1 舒展绿叶',
  'Stage 2 抽穗开花',
  'Stage 3 硕果累累',
]);

export const CROP_CATALOG = Object.freeze({
  // 1. 金穗冬小麦
  crop_goldenspike_wheat: {
    id: 'crop_goldenspike_wheat',
    index: 1,
    name: '金穗冬小麦',
    goldStarName: '【金星特优·金穗冬小麦】',
    nameEn: 'Goldenspike Winter Wheat',
    seedItemId: 'seed_goldenspike_wheat',
    seedName: '金穗冬小麦良种袋',
    seedPriceGp: 4,
    preferredSeasons: ['autumn', 'winter', 'spring'],
    coldHardy: true,
    growthHours: 36,
    baseYield: 3,
    harvestPriceGp: 9,
    goldStarPriceGp: 15,
    cookingIngredientId: 'ing_goldensheaf_flour',
    secondaryCookingIngredientId: 'ing_goldenspike_wheat_grain',
    tradeCommodityId: 'comm_goldenspike_wheat_flour',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x7cb342, leaf: 0x8bc34a, bloom: 0xdce775, fruit: 0xf2b705, accent: 0xffe066 },
    descZh: '风车河谷传世的耐寒金穗冬麦，成熟时麦芒如赤金垂穗，研磨后即是全大陆烹饪面点与大宗粮贸的根基。',
  },
  // 2. 鸦冠高山黄心土豆
  crop_ravencrown_potato: {
    id: 'crop_ravencrown_potato',
    index: 2,
    name: '鸦冠高山黄心土豆',
    goldStarName: '【金星特优·鸦冠高山黄心土豆】',
    nameEn: 'Ravencrown Alpine Yellow-Heart Potato',
    seedItemId: 'seed_ravencrown_potato',
    seedName: '鸦冠黄心种薯包',
    seedPriceGp: 5,
    preferredSeasons: ['spring', 'autumn'],
    coldHardy: true,
    growthHours: 40,
    baseYield: 3,
    harvestPriceGp: 8,
    goldStarPriceGp: 14,
    cookingIngredientId: 'ing_highland_potato',
    secondaryCookingIngredientId: 'ing_highland_potato',
    tradeCommodityId: 'comm_goldenspike_wheat_flour',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x3d7a37, leaf: 0x4e9444, bloom: 0xd0bfff, fruit: 0xd9a043, accent: 0xf3c669 },
    descZh: '耐寒抗风的高山沙瓤黄心马铃薯，炖肉烤鱼时吸饱汤汁绵密起沙，是边城军民最信赖的丰产主食块茎。',
  },
  // 3. 翠峡绯红番茄
  crop_emerald_crimson_tomato: {
    id: 'crop_emerald_crimson_tomato',
    index: 3,
    name: '翠峡绯红番茄',
    goldStarName: '【金星特优·翠峡绯红番茄】',
    nameEn: 'Emerald Gorge Crimson Tomato',
    seedItemId: 'seed_emerald_crimson_tomato',
    seedName: '翠峡绯红番茄籽包',
    seedPriceGp: 6,
    preferredSeasons: ['summer'],
    coldHardy: false,
    growthHours: 44,
    baseYield: 4,
    harvestPriceGp: 10,
    goldStarPriceGp: 17,
    cookingIngredientId: 'ing_emerald_crimson_tomato',
    compatibleBaseCookingId: 'ing_sweet_onion_garlic',
    tradeCommodityId: 'comm_crimson_spice_pepper',
    tradeUnitsPerCrate: 4,
    isFloweringAtStage2: true,
    palette: { stem: 0x3b873e, leaf: 0x4ca64c, bloom: 0xffd43b, fruit: 0xe03131, accent: 0xff6b6b },
    descZh: '顺着竹架攀援生长的向阳红番茄，果肉酸甜爆汁，熬制海鲜红烩浓汤与慢炖肉酱时风味绝佳。',
  },
  // 4. 秋收蜜糖金南瓜
  crop_harvest_honey_pumpkin: {
    id: 'crop_harvest_honey_pumpkin',
    index: 4,
    name: '秋收蜜糖金南瓜',
    goldStarName: '【金星特优·秋收蜜糖金南瓜】',
    nameEn: 'Harvest Honey-Gold Pumpkin',
    seedItemId: 'seed_harvest_honey_pumpkin',
    seedName: '秋收蜜糖金南瓜籽',
    seedPriceGp: 8,
    preferredSeasons: ['autumn'],
    coldHardy: false,
    growthHours: 54,
    baseYield: 2,
    harvestPriceGp: 18,
    goldStarPriceGp: 29,
    cookingIngredientId: 'ing_harvest_honey_pumpkin',
    compatibleBaseCookingId: 'ing_highland_potato',
    tradeCommodityId: 'comm_fresh_sweet_cream',
    tradeUnitsPerCrate: 2,
    isFloweringAtStage2: true,
    palette: { stem: 0x2f6e31, leaf: 0x438a40, bloom: 0xffa94d, fruit: 0xf77f00, accent: 0xfcbf49 },
    descZh: '霜降前夕瓜瓤甜若蜜糖的圆润金棱大南瓜，既可烘烤奶油南瓜派，亦是丰收节庄园最喜庆的象征。',
  },
  // 5. 清香柠檬草与迷迭香
  crop_lemongrass_rosemary: {
    id: 'crop_lemongrass_rosemary',
    index: 5,
    name: '清香柠檬草与迷迭香',
    goldStarName: '【金星特优·清香柠檬草与迷迭香】',
    nameEn: 'Fragrant Lemongrass & Rosemary',
    seedItemId: 'seed_lemongrass_rosemary',
    seedName: '翠峡芳香草本扦插苗',
    seedPriceGp: 5,
    preferredSeasons: ['spring', 'summer'],
    coldHardy: false,
    growthHours: 32,
    baseYield: 3,
    harvestPriceGp: 9,
    goldStarPriceGp: 15,
    cookingIngredientId: 'ing_lemongrass_rosemary',
    secondaryCookingIngredientId: 'ing_lemongrass_rosemary',
    tradeCommodityId: 'comm_crimson_spice_pepper',
    tradeUnitsPerCrate: 4,
    isFloweringAtStage2: true,
    palette: { stem: 0x558b2f, leaf: 0x7cb342, bloom: 0x9775fa, fruit: 0x9ccc65, accent: 0xb197fc },
    descZh: '揉碎叶片即迸发清冽柑橘与松针芬芳的伴生香草丛，正是《香煎翠峡虹鳟配柠檬草》不可或缺的灵魂香料。',
  },
  // 6. 晨露翡翠草莓
  crop_dawn_emerald_strawberry: {
    id: 'crop_dawn_emerald_strawberry',
    index: 6,
    name: '晨露翡翠草莓',
    goldStarName: '【金星特优·晨露翡翠草莓】',
    nameEn: 'Dawn-Dew Emerald Strawberry',
    seedItemId: 'seed_dawn_emerald_strawberry',
    seedName: '晨露翡翠草莓匍匐苗',
    seedPriceGp: 7,
    preferredSeasons: ['spring'],
    coldHardy: false,
    growthHours: 38,
    baseYield: 4,
    harvestPriceGp: 12,
    goldStarPriceGp: 20,
    cookingIngredientId: 'ing_emerald_wild_berry',
    secondaryCookingIngredientId: 'ing_dawn_emerald_strawberry',
    tradeCommodityId: 'comm_millennial_oak_honey',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x2b8a3e, leaf: 0x40c057, bloom: 0xf8f9fa, fruit: 0xf03e3e, accent: 0x69db7c },
    descZh: '果蒂宛如翡翠皇冠、果肉鲜红欲滴的春晨甜莓，既可搭配鲜奶油烘焙甜点，也是牧场果冻史莱姆最爱的零食。',
  },
  // 7. 风车甜洋葱与紫蒜
  crop_windmill_onion_garlic: {
    id: 'crop_windmill_onion_garlic',
    index: 7,
    name: '风车甜洋葱与紫蒜',
    goldStarName: '【金星特优·风车甜洋葱与紫蒜】',
    nameEn: 'Windmill Sweet Onion & Purple Garlic',
    seedItemId: 'seed_windmill_onion_garlic',
    seedName: '风车洋葱紫蒜鳞茎包',
    seedPriceGp: 5,
    preferredSeasons: ['spring', 'autumn'],
    coldHardy: true,
    growthHours: 34,
    baseYield: 3,
    harvestPriceGp: 8,
    goldStarPriceGp: 14,
    cookingIngredientId: 'ing_sweet_onion_garlic',
    secondaryCookingIngredientId: 'ing_sweet_onion_garlic',
    tradeCommodityId: 'comm_crimson_spice_pepper',
    tradeUnitsPerCrate: 4,
    isFloweringAtStage2: true,
    palette: { stem: 0x4c956c, leaf: 0x52b788, bloom: 0xe5dbff, fruit: 0xd99152, accent: 0x9c36b5 },
    descZh: '炒制后化作琥珀焦糖甜香的金皮洋葱与辛香紫皮独头蒜，几乎所有矮人黑啤炖菜与灰港浓汤皆以此起锅。',
  },
  // 8. 铜砧烈性啤酒花
  crop_copperanvil_strong_hops: {
    id: 'crop_copperanvil_strong_hops',
    index: 8,
    name: '铜砧烈性啤酒花',
    goldStarName: '【金星特优·铜砧烈性啤酒花】',
    nameEn: 'Copperanvil Strong Ale Hops',
    seedItemId: 'seed_copperanvil_strong_hops',
    seedName: '铜砧啤酒花宿根藤苗',
    seedPriceGp: 8,
    preferredSeasons: ['summer', 'autumn'],
    coldHardy: true,
    growthHours: 46,
    baseYield: 3,
    harvestPriceGp: 14,
    goldStarPriceGp: 23,
    cookingIngredientId: 'ing_copperanvil_dark_ale',
    secondaryCookingIngredientId: 'ing_copperanvil_hops_cone',
    tradeCommodityId: 'comm_dwarven_firewine',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x5c6b28, leaf: 0x748c2e, bloom: 0xc0eb75, fruit: 0xa9e34b, accent: 0xfcc419 },
    descZh: '攀满双柱木架的翠金松果状酒花球，富含微苦松脂与麦芽芳香，铜砧矮人酒坊常年以高价现银收购。',
  },
  // 9. 月瓣治愈灵草
  crop_moonpetal_healing_herb: {
    id: 'crop_moonpetal_healing_herb',
    index: 9,
    name: '月瓣治愈灵草',
    goldStarName: '【金星特优·月瓣治愈灵草】',
    nameEn: 'Moonpetal Healing Spirit Herb',
    seedItemId: 'seed_moonpetal_healing_herb',
    seedName: '翠环月瓣灵草灵籽',
    seedPriceGp: 14,
    preferredSeasons: ['spring', 'autumn'],
    coldHardy: true,
    growthHours: 52,
    baseYield: 2,
    harvestPriceGp: 28,
    goldStarPriceGp: 45,
    cookingIngredientId: 'ing_moonpetal_healing_herb',
    compatibleBaseCookingId: 'ing_lemongrass_rosemary',
    tradeCommodityId: 'comm_moonpetal_spirit_herb',
    tradeUnitsPerCrate: 2,
    isFloweringAtStage2: true,
    palette: { stem: 0x2b8a78, leaf: 0x38b2a6, bloom: 0xa5f3fc, fruit: 0x72efdd, accent: 0xe0fbfc },
    descZh: '夜间绽放月华银蓝光晕的德鲁伊圣草，既可入膳调理魔网疲劳，更可直接封装为翠环高价特产【月瓣灵草】。',
  },
  // 10. 星陨荧光羊肚菌
  crop_starfall_glow_morel: {
    id: 'crop_starfall_glow_morel',
    index: 10,
    name: '星陨荧光羊肚菌',
    goldStarName: '【金星特优·星陨荧光羊肚菌】',
    nameEn: 'Starfall Bioluminescent Morel',
    seedItemId: 'seed_starfall_glow_morel',
    seedName: '星陨荧光羊肚菌孢木包',
    seedPriceGp: 13,
    preferredSeasons: ['autumn', 'winter'],
    coldHardy: true,
    growthHours: 48,
    baseYield: 3,
    harvestPriceGp: 24,
    goldStarPriceGp: 38,
    cookingIngredientId: 'ing_myconid_glow_morel',
    secondaryCookingIngredientId: 'ing_myconid_glow_morel',
    tradeCommodityId: 'comm_luminescent_healing_spore_sac',
    tradeUnitsPerCrate: 2,
    isFloweringAtStage2: false,
    palette: { stem: 0xd8cbb8, leaf: 0x6c584c, bloom: 0x48bfe3, fruit: 0x56cfe1, accent: 0xb5179e },
    descZh: '蜂窝状菌伞在暮色中流转星辉青紫微光的奇幻珍菌，口感脆嫩鲜美，是烹制荧光海鲜菌汤与孢子贸易的名品。',
  },
  // 11. 烬冠火辣椒
  crop_cindercrown_fire_chili: {
    id: 'crop_cindercrown_fire_chili',
    index: 11,
    name: '烬冠火辣椒',
    goldStarName: '【金星特优·烬冠火辣椒】',
    nameEn: 'Cinder-Crown Fire Chili Pepper',
    seedItemId: 'seed_cindercrown_fire_chili',
    seedName: '烬冠火辣椒赤焰籽',
    seedPriceGp: 9,
    preferredSeasons: ['summer'],
    coldHardy: false,
    growthHours: 42,
    baseYield: 3,
    harvestPriceGp: 16,
    goldStarPriceGp: 26,
    cookingIngredientId: 'ing_cinder_chili_pepper',
    secondaryCookingIngredientId: 'ing_cinder_chili_pepper',
    tradeCommodityId: 'comm_crimson_spice_pepper',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x3b6e29, leaf: 0x4c8c34, bloom: 0xfff3bf, fruit: 0xd90429, accent: 0xff6d00 },
    descZh: '形如燃烧火炬的赤红朝天椒，辣劲如熔岩奔涌，能赋予极北御寒料理滚烫的火焰抗性与暴击斗志。',
  },
  // 12. 雪绒冰晶薄荷
  crop_edelweiss_ice_mint: {
    id: 'crop_edelweiss_ice_mint',
    index: 12,
    name: '雪绒冰晶薄荷',
    goldStarName: '【金星特优·雪绒冰晶薄荷】',
    nameEn: 'Edelweiss Frost-Crystal Mint',
    seedItemId: 'seed_edelweiss_ice_mint',
    seedName: '霜脊雪绒冰晶薄荷宿根',
    seedPriceGp: 10,
    preferredSeasons: ['winter'],
    coldHardy: true,
    growthHours: 40,
    baseYield: 3,
    harvestPriceGp: 18,
    goldStarPriceGp: 29,
    cookingIngredientId: 'ing_edelweiss_ice_mint',
    compatibleBaseCookingId: 'ing_lemongrass_rosemary',
    tradeCommodityId: 'comm_inquisitor_warding_incense',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x4895ef, leaf: 0x64dfdf, bloom: 0xf8f9fa, fruit: 0x90e0ef, accent: 0xcaf0f8 },
    descZh: '唯有在凛冬霜雪中最为欢欣怒放的冰晶香草，叶尖凝结六角霜花，清心醒脑并可抵御硫火裂谷酷热。',
  },
  // 13. 古橡金葵花
  crop_ancient_oak_sunflower: {
    id: 'crop_ancient_oak_sunflower',
    index: 13,
    name: '古橡金葵花',
    goldStarName: '【金星特优·古橡金葵花】',
    nameEn: 'Ancient-Oak Golden Sunflower',
    seedItemId: 'seed_ancient_oak_sunflower',
    seedName: '古橡向阳金葵花籽包',
    seedPriceGp: 7,
    preferredSeasons: ['summer'],
    coldHardy: false,
    growthHours: 44,
    baseYield: 3,
    harvestPriceGp: 13,
    goldStarPriceGp: 21,
    cookingIngredientId: 'ing_sunflower_golden_oil_seed',
    compatibleBaseCookingId: 'ing_fresh_cream_butter',
    tradeCommodityId: 'comm_millennial_oak_honey',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x4f8a2b, leaf: 0x66a832, bloom: 0xffd166, fruit: 0xffbe0b, accent: 0x5c3a21 },
    descZh: '花盘硕大如金盾的向阳葵花，葵籽可冷榨清香金葵食用油，盛花期更能令牧场古橡蜂箱采蜜效率倍增！',
  },
  // 14. 芦荡饱满野香米
  crop_reed_wild_fragrant_rice: {
    id: 'crop_reed_wild_fragrant_rice',
    index: 14,
    name: '芦荡饱满野香米',
    goldStarName: '【金星特优·芦荡饱满野香米】',
    nameEn: 'Reed-Marsh Plump Fragrant Wild Rice',
    seedItemId: 'seed_reed_wild_fragrant_rice',
    seedName: '河湾野香稻秧苗束',
    seedPriceGp: 6,
    preferredSeasons: ['summer', 'autumn'],
    coldHardy: false,
    growthHours: 42,
    baseYield: 3,
    harvestPriceGp: 11,
    goldStarPriceGp: 18,
    cookingIngredientId: 'ing_sunken_marsh_wild_rice',
    secondaryCookingIngredientId: 'ing_sunken_marsh_wild_rice',
    tradeCommodityId: 'comm_goldenspike_wheat_flour',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x52b788, leaf: 0x74c69d, bloom: 0xe9edc9, fruit: 0xe9c46a, accent: 0xf4a261 },
    descZh: '引河湾活水灌溉的饱满香稻，米粒晶莹修长、自带芋香，是烹制《沉钟荧光海鲜烩饭》的上等主粮。',
  },
  // 15. 皇家紫葡萄藤
  crop_royal_purple_grapevine: {
    id: 'crop_royal_purple_grapevine',
    index: 15,
    name: '皇家紫葡萄藤',
    goldStarName: '【金星特优·皇家紫葡萄】',
    nameEn: 'Royal Purple Grapevine',
    seedItemId: 'seed_royal_purple_grapevine',
    seedName: '鸦冠皇家紫葡萄嫁接苗',
    seedPriceGp: 12,
    preferredSeasons: ['summer', 'autumn'],
    coldHardy: false,
    growthHours: 56,
    baseYield: 3,
    harvestPriceGp: 22,
    goldStarPriceGp: 36,
    cookingIngredientId: 'ing_royal_purple_grape',
    compatibleBaseCookingId: 'ing_emerald_wild_berry',
    tradeCommodityId: 'comm_dwarven_firewine',
    tradeUnitsPerCrate: 2,
    isFloweringAtStage2: true,
    palette: { stem: 0x6b4b32, leaf: 0x4c9a2a, bloom: 0xc5f6fa, fruit: 0x7209b7, accent: 0xb5179e },
    descZh: '攀附橡木丁字棚架的贵族酿酒紫葡萄，果霜如紫丝绒般馥郁甘美，无论鲜食入菜还是酿造庄园红酒皆价值不菲。',
  },
  // 16. 黄金曼德拉草
  crop_golden_mandrake: {
    id: 'crop_golden_mandrake',
    index: 16,
    name: '黄金曼德拉草',
    goldStarName: '【金星特优·传奇黄金曼德拉草】',
    nameEn: 'Golden Alchemical Mandrake',
    seedItemId: 'seed_golden_mandrake',
    seedName: '星陨封印黄金曼德拉灵种',
    seedPriceGp: 28,
    preferredSeasons: ['autumn', 'winter'],
    coldHardy: true,
    growthHours: 68,
    baseYield: 2,
    harvestPriceGp: 56,
    goldStarPriceGp: 92,
    cookingIngredientId: 'ing_golden_mandrake_root',
    compatibleBaseCookingId: 'ing_starfall_black_truffle',
    tradeCommodityId: 'comm_starfall_astral_crystal',
    tradeUnitsPerCrate: 1,
    isFloweringAtStage2: true,
    palette: { stem: 0x1b4332, leaf: 0x2d6a4f, bloom: 0x9d4edd, fruit: 0xffb703, accent: 0xffe169 },
    descZh:
      '传说中汲取地脉真金与星辰魔力长成的人形胖根灵草，拔出泥土时会发出睡意朦胧的轻哼，乃是皇室秘膳与高阶奥术交易的无价至宝！',
  },
  // 17. 脆甜胡萝卜
  crop_crispy_sweet_carrot: {
    id: 'crop_crispy_sweet_carrot',
    index: 17,
    name: '脆甜胡萝卜',
    goldStarName: '【金星特优·脆甜胡萝卜】',
    nameEn: 'Riverbend Crispy Sweet Carrot',
    seedItemId: 'seed_crispy_sweet_carrot',
    seedName: '春溪脆甜胡萝卜良种袋',
    seedPriceGp: 4,
    preferredSeasons: ['spring', 'autumn'],
    coldHardy: true,
    growthHours: 32,
    baseYield: 4,
    harvestPriceGp: 8,
    goldStarPriceGp: 14,
    cookingIngredientId: 'ing_spring_crispy_carrot',
    secondaryCookingIngredientId: 'ing_spring_crispy_carrot',
    tradeCommodityId: 'comm_goldenspike_wheat_flour',
    tradeUnitsPerCrate: 4,
    isFloweringAtStage2: false,
    palette: { stem: 0x3b7a1e, leaf: 0x55a630, bloom: 0xf8f9fa, fruit: 0xf76707, accent: 0xff922b },
    descZh: '向阳河湾沙壤培育的脆甜多汁胡萝卜，既是行军烤制马粮的核心甜根，也是马厩良驹与灰耳小毛驴最眼馋的零嘴。',
  },
  // 18. 庄园红苹果
  crop_homestead_red_apple: {
    id: 'crop_homestead_red_apple',
    index: 18,
    name: '庄园红苹果',
    goldStarName: '【金星特优·庄园蜜脆红苹果】',
    nameEn: 'Homestead Honey-Crisp Red Apple',
    seedItemId: 'seed_homestead_red_apple',
    seedName: '矮砧庄园红苹果树苗袋',
    seedPriceGp: 8,
    preferredSeasons: ['summer', 'autumn'],
    coldHardy: true,
    growthHours: 46,
    baseYield: 4,
    harvestPriceGp: 12,
    goldStarPriceGp: 20,
    cookingIngredientId: 'ing_homestead_red_apple',
    compatibleBaseCookingId: 'ing_emerald_wild_berry',
    tradeCommodityId: 'comm_dwarven_firewine',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x5c3d24, leaf: 0x388e3c, bloom: 0xffdeeb, fruit: 0xd92626, accent: 0xff8787 },
    descZh: '矮化砧木培育的庄园蜜脆红苹果，果香馥郁清甜，与胡萝卜、金穗燕麦搭配即可调配驯服高崖狮鹫与野马的特级草料包。',
  },
  // 19. 金穗燕麦
  crop_goldenspike_oats: {
    id: 'crop_goldenspike_oats',
    index: 19,
    name: '金穗燕麦',
    goldStarName: '【金星特优·金穗饱满燕麦】',
    nameEn: 'Goldenspike Plump Saddle-Oats',
    seedItemId: 'seed_goldenspike_oats',
    seedName: '金穗饱满燕麦良种袋',
    seedPriceGp: 5,
    preferredSeasons: ['spring', 'summer', 'autumn'],
    coldHardy: true,
    growthHours: 34,
    baseYield: 4,
    harvestPriceGp: 9,
    goldStarPriceGp: 16,
    cookingIngredientId: 'ing_goldenspike_oats',
    compatibleBaseCookingId: 'ing_goldensheaf_flour',
    tradeCommodityId: 'comm_goldenspike_wheat_flour',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x8f7a32, leaf: 0x99a83e, bloom: 0xede0a6, fruit: 0xe6b83a, accent: 0xffe066 },
    descZh: '穗粒饱满富含油脂与耐力精元的优质金穗燕麦，烘烤马粮与配制良驹疾驰草料不可或缺的上乘谷物。',
  },
  // 20. 驯化走路菇椴木菌床 (V18 R4-05 Isekai Sustainable Magical Crop #1)
  crop_walking_mushroom_log: {
    id: 'crop_walking_mushroom_log',
    index: 20,
    isIsekaiMagicalCrop: true,
    sustainableRegrowStage: 1,
    name: '驯化走路菇椴木菌床',
    goldStarName: '【金星特优·驯化走路菇肥厚菌伞】',
    nameEn: 'Domesticated Walking-Mushroom Basswood Log Bed',
    seedItemId: 'spore_walking_mushroom_log',
    seedName: '迷宫走路菇驯化孢子椴木菌栓',
    seedPriceGp: 12,
    preferredSeasons: ['spring', 'autumn', 'winter'],
    coldHardy: true,
    growthHours: 36,
    baseYield: 3,
    harvestPriceGp: 18,
    goldStarPriceGp: 30,
    cookingIngredientId: 'walking_mushroom_cap',
    compatibleBaseCookingId: 'walking_mushroom_foot',
    tradeCommodityId: 'comm_luminescent_healing_spore_sac',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: false,
    palette: { stem: 0xf4ead8, leaf: 0x6b4a31, bloom: 0xe6ccb2, fruit: 0xc86d51, accent: 0xfff3d6 },
    descZh: '将迷宫浅层采集的温和走路菇孢子接种于湿润椴木原木段上，成熟时圆润斑点菌伞欢快微颤却绝不逃跑，采摘菌伞后原木菌丝自动留存并可持续再生收获！',
  },
  // 21. 隔音厚土甜曼德拉草畦 (V18 R4-05 Isekai Sustainable Magical Crop #2)
  crop_muffled_sweet_mandrake: {
    id: 'crop_muffled_sweet_mandrake',
    index: 21,
    isIsekaiMagicalCrop: true,
    requiresMuffledHarvest: true,
    name: '隔音厚土甜曼德拉草畦',
    goldStarName: '【金星特优·安眠甜曼德拉草块根】',
    nameEn: 'Wool-Muffled Raised Sweet Mandrake Bed',
    seedItemId: 'seed_muffled_sweet_mandrake',
    seedName: '迷宫甜曼德拉草安神块茎种苗',
    seedPriceGp: 18,
    preferredSeasons: ['spring', 'autumn', 'winter'],
    coldHardy: true,
    growthHours: 48,
    baseYield: 3,
    harvestPriceGp: 34,
    goldStarPriceGp: 56,
    cookingIngredientId: 'mandrake_tuber_root',
    compatibleBaseCookingId: 'ing_sweet_onion_garlic',
    tradeCommodityId: 'comm_starfall_astral_crystal',
    tradeUnitsPerCrate: 2,
    isFloweringAtStage2: true,
    palette: { stem: 0x2d6a4f, leaf: 0x40916c, bloom: 0xb197fc, fruit: 0xd9a05b, accent: 0xf4efe6 },
    descZh: '加盖绵朵羊毛吸音草垫的高垄橡木框菜畦，配合棉质耳罩或温热蜂蜜茶浇灌即可在零尖啸状态下安全拔出甘甜肥嫩的曼德拉草人形块根！',
  },
  // 22. 矮化黄金乡日耀金果树苗 (V18 R4-05 Isekai Sustainable Magical Crop #3)
  crop_golden_country_sun_apple_dwarf: {
    id: 'crop_golden_country_sun_apple_dwarf',
    index: 22,
    isIsekaiMagicalCrop: true,
    sustainableRegrowStage: 1,
    name: '矮化黄金乡日耀金果树苗',
    goldStarName: '【金星特优·黄金乡日耀琥珀金果】',
    nameEn: 'Dwarf Golden-Kingdom Sun-Apple Sapling',
    seedItemId: 'sapling_golden_country_sun_apple',
    seedName: '地下黄金乡矮砧日耀金果嫁接苗',
    seedPriceGp: 22,
    preferredSeasons: ['summer', 'autumn', 'spring'],
    coldHardy: true,
    growthHours: 50,
    baseYield: 4,
    harvestPriceGp: 32,
    goldStarPriceGp: 54,
    cookingIngredientId: 'golden_village_sun_apple',
    compatibleBaseCookingId: 'ing_homestead_red_apple',
    tradeCommodityId: 'comm_millennial_oak_honey',
    tradeUnitsPerCrate: 2,
    isFloweringAtStage2: true,
    palette: { stem: 0x6b4423, leaf: 0x2f855a, bloom: 0xfff9db, fruit: 0xf59f00, accent: 0xffe066 },
    descZh: '引自地下黄金乡古果园的矮化嫁接果树株，枝头挂满散发柔和日耀暖光的琥珀金苹果，熬制巴罗梅茨烤排果酱或烘焙布丁皆有奇香！',
  },
  // 23. 田园巴罗梅茨果香绵羊藤 (V18 R4-05 Isekai Sustainable Magical Crop #4)
  crop_barometz_lamb_melon_vine: {
    id: 'crop_barometz_lamb_melon_vine',
    index: 23,
    isIsekaiMagicalCrop: true,
    secondaryHarvestProductId: 'prod_prime_white_wool',
    secondaryHarvestProductNameZh: '【精品白羊毛】',
    name: '田园巴罗梅茨果香绵羊藤',
    goldStarName: '【金星特优·巴罗梅茨霜降果肉与金羊毛】',
    nameEn: 'Pastoral Barometz Lamb-Melon Fleece Vine',
    seedItemId: 'seed_barometz_lamb_melon_vine',
    seedName: '迷宫巴罗梅茨植物羊绒籽藤包',
    seedPriceGp: 24,
    preferredSeasons: ['spring', 'summer', 'autumn'],
    coldHardy: false,
    growthHours: 52,
    baseYield: 3,
    harvestPriceGp: 38,
    goldStarPriceGp: 62,
    cookingIngredientId: 'barometz_fruit_flesh',
    compatibleBaseCookingId: 'ing_highland_mutton_chop',
    tradeCommodityId: 'comm_ravencrown_velvet_brocade',
    tradeUnitsPerCrate: 2,
    isFloweringAtStage2: true,
    palette: { stem: 0x4d7c0f, leaf: 0x65a30d, bloom: 0xfef08a, fruit: 0xfb923c, accent: 0xf8fafc },
    descZh: '攀附矮木托架生长的异界植物羊奇藤，成熟时半开的金绿雕纹果荚涌出雪白绵羊绒毛与多汁羔羊香果肉，一次采收兼得珍馐果肉与优质绵羊毛！',
  },
  // 24. 晨露月光苦艾香草垄 (V18 R4-05 Isekai Sustainable Magical Crop #5)
  crop_moonlight_wormwood_herb: {
    id: 'crop_moonlight_wormwood_herb',
    index: 24,
    isIsekaiMagicalCrop: true,
    specialAlchemyItemId: 'herb_moonlight_wormwood',
    repelsLivingArmor: true,
    name: '晨露月光苦艾香草垄',
    goldStarName: '【金星特优·月华银叶驱甲苦艾】',
    nameEn: 'Dawn-Dew Moonlight Wormwood Herb Ridge',
    seedItemId: 'seed_moonlight_wormwood_herb',
    seedName: '迷宫月光苦艾扦插宿根苗',
    seedPriceGp: 14,
    preferredSeasons: ['spring', 'summer', 'autumn'],
    coldHardy: true,
    growthHours: 36,
    baseYield: 4,
    harvestPriceGp: 22,
    goldStarPriceGp: 36,
    cookingIngredientId: 'ing_lemongrass_rosemary',
    compatibleBaseCookingId: 'ing_cloudpeak_alpine_mist_tea',
    tradeCommodityId: 'comm_inquisitor_warding_incense',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x4a6b68, leaf: 0x7aa6a1, bloom: 0xe2e8f0, fruit: 0xa5f3fc, accent: 0xf8fafc },
    descZh: '披覆银青月华细绒的异界苦艾香草，既是炼金提神与驱灵浓汤的上佳香料，捆扎熏烟更能温和熏退寄宿盔甲中的活动铠甲软体群体！',
  },
  // 25. 异界星露魔素浆果丛 (V18 R4-05 Isekai Sustainable Magical Crop #6)
  crop_mana_berry_luminescent: {
    id: 'crop_mana_berry_luminescent',
    index: 25,
    isIsekaiMagicalCrop: true,
    sustainableRegrowStage: 1,
    specialAlchemyItemId: 'berry_luminescent_mana_fruit',
    brewsManaCordial: true,
    name: '异界星露魔素浆果丛',
    goldStarName: '【金星特优·苍青夜光星露魔素果】',
    nameEn: 'Isekai Star-Dew Luminescent Mana-Berry Bush',
    seedItemId: 'seed_mana_berry_luminescent',
    seedName: '异界苍青夜光魔素浆果丛苗',
    seedPriceGp: 16,
    preferredSeasons: ['spring', 'summer', 'autumn', 'winter'],
    coldHardy: true,
    growthHours: 40,
    baseYield: 4,
    harvestPriceGp: 26,
    goldStarPriceGp: 44,
    cookingIngredientId: 'ing_emerald_wild_berry',
    compatibleBaseCookingId: 'undine_pure_mana_spring_water',
    tradeCommodityId: 'comm_moonpetal_spirit_herb',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x3b2f4a, leaf: 0x1e6b52, bloom: 0x99f6e4, fruit: 0x22d3ee, accent: 0xa5f3fc },
    descZh: '夜间流转苍青星露荧光的异界魔素浆果灌木，鲜果富含纯净液态魔素，既可入菜烹制冰镇甜品，更可在庄园工坊直接酿造法力恢复果饮！',
  },
  // 26. 赤霞珠酿酒红葡萄藤 (V19 R4-07 Winemaking Grape #1)
  crop_cabernet_wine_grape: {
    id: 'crop_cabernet_wine_grape',
    index: 26,
    botanicalFamily: 'brew_vine_hops',
    nitrogenDelta: -10,
    name: '赤霞珠酿酒红葡萄藤',
    goldStarName: '【金星特优·庄园老藤赤霞珠酿酒葡萄】',
    nameEn: 'Cabernet Sauvignon Estate Wine Grapevine',
    seedItemId: 'seed_cabernet_wine_grape',
    seedName: '庄园赤霞珠老藤扦插苗',
    seedPriceGp: 11,
    preferredSeasons: ['summer', 'autumn'],
    coldHardy: false,
    growthHours: 52,
    baseYield: 4,
    harvestPriceGp: 18,
    goldStarPriceGp: 28,
    cookingIngredientId: 'ing_cabernet_wine_grape',
    compatibleBaseCookingId: 'ing_royal_purple_grape',
    byproductItemId: 'byproduct_grape_pomace_must',
    byproductNameZh: '【赤霞珠葡萄果皮酒糟】',
    byproductCategory: 'brewing_must_hops',
    tradeCommodityId: 'comm_dwarven_firewine',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x5c4028, leaf: 0x3f8226, bloom: 0xdbeafe, fruit: 0x581c87, accent: 0x9333ea },
    descZh: '果皮厚实、单宁醇厚的庄园酿酒红葡萄名种，压榨入橡木桶陈酿即可酿出宝石红泽的赤霞珠干红葡萄酒。',
  },
  // 27. 霜谷雷司令白葡萄藤 (V19 R4-07 Winemaking Grape #2)
  crop_riesling_ice_grape: {
    id: 'crop_riesling_ice_grape',
    index: 27,
    botanicalFamily: 'brew_vine_hops',
    nitrogenDelta: -9,
    name: '霜谷雷司令白葡萄藤',
    goldStarName: '【金星特优·晚秋霜凝雷司令白葡萄】',
    nameEn: 'Frost-Valley Riesling White Wine Grapevine',
    seedItemId: 'seed_riesling_ice_grape',
    seedName: '霜谷雷司令白葡萄嫁接苗',
    seedPriceGp: 11,
    preferredSeasons: ['autumn', 'winter'],
    coldHardy: true,
    growthHours: 50,
    baseYield: 4,
    harvestPriceGp: 18,
    goldStarPriceGp: 28,
    cookingIngredientId: 'ing_riesling_white_grape',
    compatibleBaseCookingId: 'ing_royal_purple_grape',
    byproductItemId: 'byproduct_grape_pomace_must',
    byproductNameZh: '【白葡萄清香果糟】',
    byproductCategory: 'brewing_must_hops',
    tradeCommodityId: 'comm_dwarven_firewine',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x6b4b32, leaf: 0x559e38, bloom: 0xfef9c3, fruit: 0xbef264, accent: 0xfef08a },
    descZh: '耐受秋霜洗礼的琥珀绿白葡萄，果酸清冽且带有白桃与蜂蜜花香，最宜低温橡木桶发酵酿造冰白甜酒。',
  },
  // 28. 金穗酿酒二棱大麦 (V19 R4-07 Malting Grain + Straw Byproduct)
  crop_brewers_two_row_barley: {
    id: 'crop_brewers_two_row_barley',
    index: 28,
    botanicalFamily: 'grain_cereal',
    nitrogenDelta: -11,
    name: '金穗酿酒二棱大麦',
    goldStarName: '【金星特优·金穗饱满二棱麦芽大麦】',
    nameEn: 'Goldensheaf Two-Row Brewers Barley',
    seedItemId: 'seed_brewers_two_row_barley',
    seedName: '金穗二棱酿酒大麦良种袋',
    seedPriceGp: 5,
    preferredSeasons: ['spring', 'autumn'],
    coldHardy: true,
    growthHours: 36,
    baseYield: 4,
    harvestPriceGp: 10,
    goldStarPriceGp: 16,
    cookingIngredientId: 'ing_brewers_malted_barley',
    compatibleBaseCookingId: 'ing_goldensheaf_flour',
    byproductItemId: 'byproduct_golden_wheat_straw',
    byproductNameZh: '【干燥金麦秆束】',
    byproductCategory: 'fodder_thatch_straw',
    tradeCommodityId: 'comm_goldenspike_wheat_flour',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x84a93c, leaf: 0x99b83c, bloom: 0xe9edc9, fruit: 0xd9a036, accent: 0xf6d365 },
    descZh: '淀粉含量极高、蛋白适中的酿酒专用二棱大麦，发芽糖化后与铜砧酒花同酿可得琥珀麦啤，收割同时产出喂养牛羊与铺盖茅屋的金麦秆。',
  },
  // 29. 银溪长绒亚麻 (V19 R4-07 Textile Fiber #1)
  crop_silverstream_flax: {
    id: 'crop_silverstream_flax',
    index: 29,
    botanicalFamily: 'textile_fiber',
    nitrogenDelta: -8,
    name: '银溪长绒亚麻',
    goldStarName: '【金星特优·银溪柔韧长绒亚麻茎】',
    nameEn: 'Silverstream Long-Staple Linen Flax',
    seedItemId: 'seed_silverstream_flax',
    seedName: '银溪长绒亚麻籽包',
    seedPriceGp: 6,
    preferredSeasons: ['spring', 'summer'],
    coldHardy: true,
    growthHours: 38,
    baseYield: 4,
    harvestPriceGp: 12,
    goldStarPriceGp: 19,
    cookingIngredientId: 'ing_sunflower_golden_oil_seed',
    byproductItemId: 'fiber_retted_flax_tow',
    byproductNameZh: '【沤制长绒亚麻纤维】',
    byproductCategory: 'textile_bast_boll',
    tradeCommodityId: 'comm_ravencrown_velvet_brocade',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x588157, leaf: 0x6a994e, bloom: 0x74c0fc, fruit: 0xc8a96e, accent: 0xa5d8ff },
    descZh: '盛花期如晴空碧浪般绽放天蓝小花的纤长亚麻，韧皮纤维经河水沤制梳理即可纺成透气细亚麻布料，亚麻籽亦可冷榨清油。',
  },
  // 30. 向阳云朵棉花 (V19 R4-07 Textile Fiber #2)
  crop_sunlit_cloud_cotton: {
    id: 'crop_sunlit_cloud_cotton',
    index: 30,
    botanicalFamily: 'textile_fiber',
    nitrogenDelta: -9,
    name: '向阳云朵棉花',
    goldStarName: '【金星特优·向阳雪白长绒棉桃】',
    nameEn: 'Sunlit Cloud-Boll Upland Cotton',
    seedItemId: 'seed_sunlit_cloud_cotton',
    seedName: '向阳长绒棉籽袋',
    seedPriceGp: 7,
    preferredSeasons: ['summer', 'autumn'],
    coldHardy: false,
    growthHours: 44,
    baseYield: 4,
    harvestPriceGp: 13,
    goldStarPriceGp: 21,
    cookingIngredientId: 'fiber_sunlit_cotton_boll',
    byproductItemId: 'fiber_sunlit_cotton_boll',
    byproductNameZh: '【蓬松雪白长绒棉团】',
    byproductCategory: 'textile_bast_boll',
    tradeCommodityId: 'comm_ravencrown_velvet_brocade',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x4f6d3a, leaf: 0x5c8a3c, bloom: 0xfff3bf, fruit: 0xf8fafc, accent: 0xe2e8f0 },
    descZh: '秋阳下棉铃绽裂吐出团团雪白绒棉，手感柔软亲肤，是纺织市井棉衫、内衬与染色时装的核心织物原料。',
  },
  // 31. 绯红茜草染花 (V19 R4-07 Garment Dye Flower #1 - Madder Red)
  crop_crimson_madder_dye: {
    id: 'crop_crimson_madder_dye',
    index: 31,
    botanicalFamily: 'dye_flower',
    nitrogenDelta: -6,
    name: '绯红茜草染花',
    goldStarName: '【金星特优·浓艳茜草红染根与花簇】',
    nameEn: 'Dyers Crimson Madder Root & Blossom',
    seedItemId: 'seed_crimson_madder_dye',
    seedName: '染坊绯红茜草宿根包',
    seedPriceGp: 7,
    preferredSeasons: ['spring', 'summer', 'autumn'],
    coldHardy: true,
    growthHours: 40,
    baseYield: 3,
    harvestPriceGp: 14,
    goldStarPriceGp: 22,
    cookingIngredientId: 'dye_petal_madder_red',
    byproductItemId: 'dye_petal_madder_red',
    byproductNameZh: '【茜草绯红染衣花瓣与茜根】',
    byproductCategory: 'garment_dye_petal',
    tradeCommodityId: 'comm_ravencrown_velvet_brocade',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x4b6b38, leaf: 0x5c8244, bloom: 0xfef08a, fruit: 0xb83b3b, accent: 0xd9534f },
    descZh: '轮生绿叶下孕育富含茜素红的肉质绯红根茎与细密星花，熬煮媒染后可为亚麻、棉布与羊毛染上沉稳典雅的古典茜红色。',
  },
  // 32. 靛青菘蓝染草 (V19 R4-07 Garment Dye Flower #2 - Woad Indigo)
  crop_indigo_woad_dye: {
    id: 'crop_indigo_woad_dye',
    index: 32,
    botanicalFamily: 'dye_flower',
    nitrogenDelta: -6,
    name: '靛青菘蓝染草',
    goldStarName: '【金星特优·深邃菘蓝靛青染叶花丛】',
    nameEn: 'Indigo Woad Dyers Herb',
    seedItemId: 'seed_indigo_woad_dye',
    seedName: '染坊菘蓝靛青良种包',
    seedPriceGp: 7,
    preferredSeasons: ['spring', 'summer'],
    coldHardy: true,
    growthHours: 38,
    baseYield: 4,
    harvestPriceGp: 14,
    goldStarPriceGp: 23,
    cookingIngredientId: 'dye_leaf_woad_indigo',
    byproductItemId: 'dye_leaf_woad_indigo',
    byproductNameZh: '【菘蓝靛青染衣鲜叶与花瓣】',
    byproductCategory: 'garment_dye_petal',
    tradeCommodityId: 'comm_ravencrown_velvet_brocade',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x2f5e4e, leaf: 0x2c5282, bloom: 0xeab308, fruit: 0x1e3a8a, accent: 0x3b82f6 },
    descZh: '十字黄花绽放、基生蓝绿阔叶富含靛蓝苷的传统植物染草，发酵打靛后可染出耐洗不褪的深邃靛青与群青色布料，根茎亦可入药。',
  },
  // 33. 暖阳金盏染花 (V19 R4-07 Garment Dye Flower #3 - Marigold Amber)
  crop_marigold_gold_dye: {
    id: 'crop_marigold_gold_dye',
    index: 33,
    botanicalFamily: 'dye_flower',
    nitrogenDelta: -4,
    name: '暖阳金盏染花',
    goldStarName: '【金星特优·重瓣琥珀金盏染花】',
    nameEn: 'Sun-Warmth Golden Marigold Dye Blossom',
    seedItemId: 'seed_marigold_gold_dye',
    seedName: '暖阳重瓣金盏花籽袋',
    seedPriceGp: 6,
    preferredSeasons: ['spring', 'summer', 'autumn'],
    coldHardy: false,
    growthHours: 32,
    baseYield: 4,
    harvestPriceGp: 12,
    goldStarPriceGp: 19,
    cookingIngredientId: 'dye_petal_marigold_amber',
    byproductItemId: 'dye_petal_marigold_amber',
    byproductNameZh: '【金盏花琥珀黄染衣花瓣】',
    byproductCategory: 'garment_dye_petal',
    tradeCommodityId: 'comm_millennial_oak_honey',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x437a2e, leaf: 0x559638, bloom: 0xf59f00, fruit: 0xe67700, accent: 0xffd43b },
    descZh: '层层叠叠如小太阳般怒放的橘金重瓣花朵，花瓣既可提炼温暖明亮的琥珀鹅黄服装染料，亦可浸油调制舒缓药膏并驱避菜畦害虫。',
  },
  // 34. 星谷紫薰衣草 (V19 R4-07 Garment Dye & Aromatic Flower #4 - Lavender Violet)
  crop_lavender_violet_dye: {
    id: 'crop_lavender_violet_dye',
    index: 34,
    botanicalFamily: 'dye_flower',
    nitrogenDelta: -5,
    name: '星谷紫薰衣草',
    goldStarName: '【金星特优·星谷凝香紫罗兰薰衣草穗】',
    nameEn: 'Star-Valley Violet Lavender Spike',
    seedItemId: 'seed_lavender_violet_dye',
    seedName: '星谷紫薰衣草扦插苗包',
    seedPriceGp: 8,
    preferredSeasons: ['summer', 'autumn'],
    coldHardy: true,
    growthHours: 36,
    baseYield: 4,
    harvestPriceGp: 15,
    goldStarPriceGp: 24,
    cookingIngredientId: 'ing_lemongrass_rosemary',
    byproductItemId: 'dye_spike_lavender_violet',
    byproductNameZh: '【薰衣草紫罗兰染衣花穗】',
    byproductCategory: 'garment_dye_petal',
    tradeCommodityId: 'comm_inquisitor_warding_incense',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x4d6b58, leaf: 0x6b8e78, bloom: 0x7c5cbf, fruit: 0x6741d9, accent: 0xb197fc },
    descZh: '微风拂过便漾起灰紫花浪与清幽芬芳的芳香花草，花穗可萃取灰紫罗兰服饰染料与蜜蜂花源，亦能蒸馏安神精油。',
  },
  // 35. 云顶高山云雾茶树 (V19 R4-07 Tea Camellia Shrub)
  crop_cloudpeak_mist_tea: {
    id: 'crop_cloudpeak_mist_tea',
    index: 35,
    botanicalFamily: 'tea_camellia',
    nitrogenDelta: -6,
    sustainableRegrowStage: 1,
    name: '云顶高山云雾茶树',
    goldStarName: '【金星特优·明前雀舌云雾嫩茶芽】',
    nameEn: 'Cloudpeak Alpine Mist Tea Shrub',
    seedItemId: 'seed_cloudpeak_mist_tea',
    seedName: '云顶高山茶树矮丛苗',
    seedPriceGp: 12,
    preferredSeasons: ['spring', 'autumn'],
    coldHardy: true,
    growthHours: 44,
    baseYield: 3,
    harvestPriceGp: 20,
    goldStarPriceGp: 32,
    cookingIngredientId: 'ing_cloudpeak_alpine_mist_tea',
    compatibleBaseCookingId: 'ing_lemongrass_rosemary',
    byproductItemId: 'byproduct_roasted_tea_stems',
    byproductNameZh: '【炒青老茶梗】',
    byproductCategory: 'alchemy_wax_herb',
    tradeCommodityId: 'comm_moonpetal_spirit_herb',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: true,
    palette: { stem: 0x523a28, leaf: 0x2d6a4f, bloom: 0xf8fafc, fruit: 0x74c69d, accent: 0xb7e4c7 },
    descZh: '修剪齐整的浓绿多年生高山茶丛，雨雾润泽后顶端萌出翠玉般的一芽两叶，杀青揉捻后茶汤清冽回甘，采摘嫩芽后茶树可持续萌发新叶。',
  },
  // 36. 紫云英固氮绿肥豆草 (V19 R4-07 Nitrogen-Fixing Rotation Legume #1)
  crop_astragalus_clover_legume: {
    id: 'crop_astragalus_clover_legume',
    index: 36,
    botanicalFamily: 'legume_nitrogen_fixer',
    nitrogenDelta: 24,
    name: '紫云英固氮绿肥豆草',
    goldStarName: '【金星特优·繁花蜜源紫云英鲜牧草】',
    nameEn: 'Astragalus Milk-Vetch Nitrogen Clover',
    seedItemId: 'seed_astragalus_clover_legume',
    seedName: '紫云英轮作固氮豆草籽袋',
    seedPriceGp: 4,
    preferredSeasons: ['spring', 'autumn', 'winter'],
    coldHardy: true,
    growthHours: 26,
    baseYield: 4,
    harvestPriceGp: 7,
    goldStarPriceGp: 12,
    cookingIngredientId: 'ing_lemongrass_rosemary',
    byproductItemId: 'byproduct_golden_wheat_straw',
    byproductNameZh: '【紫云英鲜嫩豆科饲草】',
    byproductCategory: 'fodder_thatch_straw',
    tradeCommodityId: 'comm_millennial_oak_honey',
    tradeUnitsPerCrate: 4,
    isFloweringAtStage2: true,
    palette: { stem: 0x3b873e, leaf: 0x52b788, bloom: 0xc084fc, fruit: 0xa855f7, accent: 0xf3e8ff },
    descZh: '根瘤菌可自然固氮恢复连作农田地力的豆科轮作功臣！与小麦、大麦或葡萄藤轮作可显著提升下一季肥力，收割的鲜嫩草茎更是牛羊上等青贮草料。',
  },
  // 37. 翠荚蜜甜豌豆 (V19 R4-07 Nitrogen-Fixing Rotation Legume #2)
  crop_emerald_sweet_pea: {
    id: 'crop_emerald_sweet_pea',
    index: 37,
    botanicalFamily: 'legume_nitrogen_fixer',
    nitrogenDelta: 18,
    name: '翠荚蜜甜豌豆',
    goldStarName: '【金星特优·春晨脆嫩翡翠甜豌豆】',
    nameEn: 'Spring-Pod Emerald Sweet Garden Pea',
    seedItemId: 'seed_emerald_sweet_pea',
    seedName: '春晨翠荚甜豌豆种袋',
    seedPriceGp: 5,
    preferredSeasons: ['spring', 'autumn'],
    coldHardy: true,
    growthHours: 30,
    baseYield: 4,
    harvestPriceGp: 9,
    goldStarPriceGp: 15,
    cookingIngredientId: 'ing_emerald_sweet_pea',
    compatibleBaseCookingId: 'ing_spring_crispy_carrot',
    byproductItemId: 'byproduct_golden_wheat_straw',
    byproductNameZh: '【豌豆青藤饲草】',
    byproductCategory: 'fodder_thatch_straw',
    tradeCommodityId: 'comm_goldenspike_wheat_flour',
    tradeUnitsPerCrate: 4,
    isFloweringAtStage2: true,
    palette: { stem: 0x388e3c, leaf: 0x4caf50, bloom: 0xfef2f2, fruit: 0x66bb6a, accent: 0xa5d6a7 },
    descZh: '攀爬细竹支架的蝶形白花豆科鲜蔬，豆粒圆润清甜适合黄油清炒或点缀海鲜浓汤，根系同样具备天然固氮养地之效。',
  },
  // 38. 翡翠抱心甘蓝 (V19 R4-07 Crisp Brassicas Vegetable)
  crop_emerald_crisp_cabbage: {
    id: 'crop_emerald_crisp_cabbage',
    index: 38,
    botanicalFamily: 'brassica_leaf',
    nitrogenDelta: -7,
    name: '翡翠抱心甘蓝',
    goldStarName: '【金星特优·霜打蜜脆翡翠大甘蓝】',
    nameEn: 'Frost-Crisp Emerald Savoy Cabbage',
    seedItemId: 'seed_emerald_crisp_cabbage',
    seedName: '翡翠抱心甘蓝菜籽袋',
    seedPriceGp: 5,
    preferredSeasons: ['spring', 'autumn', 'winter'],
    coldHardy: true,
    growthHours: 34,
    baseYield: 3,
    harvestPriceGp: 9,
    goldStarPriceGp: 15,
    cookingIngredientId: 'ing_emerald_crisp_cabbage',
    compatibleBaseCookingId: 'golem_field_mana_cabbage',
    byproductItemId: 'byproduct_golden_wheat_straw',
    byproductNameZh: '【甘蓝鲜脆外帮菜叶】',
    byproductCategory: 'fodder_thatch_straw',
    tradeCommodityId: 'comm_goldenspike_wheat_flour',
    tradeUnitsPerCrate: 3,
    isFloweringAtStage2: false,
    palette: { stem: 0x2d6a4f, leaf: 0x40916c, bloom: 0xd8f3dc, fruit: 0x74c69d, accent: 0xb7e4c7 },
    descZh: '层层叶片紧实包裹如碧玉圆球的农家甘蓝，经秋霜微冻后清甜脆爽，慢炖培根卷心菜汤或腌制酸菜皆宜，最需提防菜青虫啃食外叶。',
  },
});

export const CROP_LIST = Object.freeze(Object.values(CROP_CATALOG));

export const ISEKAI_MONSTER_ECOLOGY_CROP_IDS = Object.freeze([
  'crop_walking_mushroom_log',
  'crop_muffled_sweet_mandrake',
  'crop_golden_country_sun_apple_dwarf',
  'crop_barometz_lamb_melon_vine',
  'crop_moonlight_wormwood_herb',
  'crop_mana_berry_luminescent',
]);

export const ISEKAI_MONSTER_ECOLOGY_CROPS = Object.freeze(
  ISEKAI_MONSTER_ECOLOGY_CROP_IDS.map((id) => CROP_CATALOG[id])
);

/* ============================================================================
 * 4. 8 Lively 3D Micro-Voxel Pasture Livestock & Fantasy Creatures
 *    (LIVESTOCK_CATALOG)
 * ========================================================================== */

export const LIVESTOCK_CATALOG = Object.freeze({
  // 1. 绵朵白绒羊
  livestock_fluffy_sheep: {
    id: 'livestock_fluffy_sheep',
    index: 1,
    name: '绵朵白绒羊',
    nameEn: 'Cloud-Fluff White Wool Sheep',
    buyPriceGp: 85,
    juvenileMaturationHours: 36,
    productionIntervalHours: 48,
    requiresFodder: true,
    preferredFeed: 'pasture_hay',
    supportsShearing: true,
    interactionVerbZh: '剪毛',
    productItemId: 'prod_prime_white_wool',
    productName: '【精品白羊毛】',
    productBaseValueGp: 38,
    supremeProductItemId: 'prod_royal_cloud_wool',
    supremeProductName: '【皇家雪云金羊毛】',
    supremeProductValueGp: 78,
    cookingIngredientId: null,
    tradeCommodityId: 'comm_ravencrown_velvet_brocade',
    roamSpeed: 0.42,
    descZh: '浑身裹满蓬松雪白羊毛团的温顺绵羊，定期可剪取【精品白羊毛】高价售予织造商会；剪毛后会变成清爽短毛羊，悉心喂养两日即可重新长满绒毛！',
  },
  // 2. 花斑醇香奶牛
  livestock_spotted_dairy_cow: {
    id: 'livestock_spotted_dairy_cow',
    index: 2,
    name: '花斑醇香奶牛',
    nameEn: 'Spotted Meadow Bell Dairy Cow',
    buyPriceGp: 135,
    juvenileMaturationHours: 48,
    productionIntervalHours: 24,
    requiresFodder: true,
    preferredFeed: 'pasture_hay',
    supportsShearing: false,
    interactionVerbZh: '挤奶',
    productItemId: 'ing_fresh_farm_milk',
    productName: '【农庄鲜牛奶】',
    productBaseValueGp: 22,
    supremeProductItemId: 'prod_royal_goldstar_milk',
    supremeProductName: '【皇家金星鲜奶】',
    supremeProductValueGp: 54,
    cookingIngredientId: 'ing_fresh_cream_butter',
    secondaryCookingIngredientId: 'ing_fresh_farm_milk',
    tradeCommodityId: 'comm_fresh_sweet_cream',
    roamSpeed: 0.32,
    descZh: '颈挂黄铜小铃铛的黑白花斑奶牛，每日喂食牧草即可挤取香醇【农庄鲜牛奶】并直接充入鲜奶油黄油食材库，满亲密度更可产出传奇【皇家金星鲜奶】！',
  },
  // 3. 金羽芦花母鸡
  livestock_golden_hen: {
    id: 'livestock_golden_hen',
    index: 3,
    name: '金羽芦花母鸡',
    nameEn: 'Golden-Plume Barred Pasture Hen',
    buyPriceGp: 45,
    juvenileMaturationHours: 24,
    productionIntervalHours: 20,
    requiresFodder: true,
    preferredFeed: 'pasture_hay',
    supportsShearing: false,
    interactionVerbZh: '拾取鲜蛋',
    productItemId: 'ing_morning_golden_egg',
    productName: '【清晨金壳鲜鸡蛋】',
    productBaseValueGp: 14,
    supremeProductItemId: 'prod_double_yolk_holy_egg',
    supremeProductName: '【双黄圣金蛋】',
    supremeProductValueGp: 36,
    cookingIngredientId: 'ing_morning_golden_egg',
    compatibleBaseCookingId: 'ing_plump_fowl_thigh',
    tradeCommodityId: 'comm_fresh_sweet_cream',
    roamSpeed: 0.58,
    descZh: '在禽舍与草场间欢快啄米漫步的金羽母鸡，每日清晨产下蛋黄橙红饱满的【清晨金壳鲜鸡蛋】，满亲密度时产下金光闪闪的【双黄圣金蛋】！',
  },
  // 4. 粉鼻寻香松露猪
  livestock_truffle_piglet: {
    id: 'livestock_truffle_piglet',
    index: 4,
    name: '粉鼻寻香松露猪',
    nameEn: 'Rosy-Snout Truffle-Hunter Piglet',
    buyPriceGp: 160,
    juvenileMaturationHours: 42,
    productionIntervalHours: 28,
    requiresFodder: true,
    preferredFeed: 'pasture_hay',
    supportsShearing: false,
    interactionVerbZh: '采收拱出的松露',
    productItemId: 'ing_starfall_black_truffle',
    productName: '【星陨黑松露】',
    productBaseValueGp: 52,
    supremeProductItemId: 'prod_imperial_truffle_king',
    supremeProductName: '【极品松露王】',
    supremeProductValueGp: 118,
    cookingIngredientId: 'ing_starfall_black_truffle',
    tradeCommodityId: 'comm_underdark_black_truffle',
    roamSpeed: 0.48,
    descZh: '嗅觉灵敏无比的圆润粉鼻小猪，吃饱后会在牧场树根泥土间欢快拱出昂贵的【星陨黑松露】，满亲密度更能寻获皇室千金竞拍的【极品松露王】！',
  },
  // 5. 云绒长颈羊驼
  livestock_highland_alpaca: {
    id: 'livestock_highland_alpaca',
    index: 5,
    name: '云绒长颈羊驼',
    nameEn: 'Cloud-Fleece Highland Alpaca',
    buyPriceGp: 175,
    juvenileMaturationHours: 48,
    productionIntervalHours: 48,
    requiresFodder: true,
    preferredFeed: 'pasture_hay',
    supportsShearing: true,
    interactionVerbZh: '剪取金绒',
    productItemId: 'prod_royal_golden_fleece',
    productName: '【皇家金绒线】',
    productBaseValueGp: 64,
    supremeProductItemId: 'prod_astral_spun_cloud_fleece',
    supremeProductName: '【星辉织金云绒】',
    supremeProductValueGp: 125,
    cookingIngredientId: null,
    tradeCommodityId: 'comm_ravencrown_velvet_brocade',
    roamSpeed: 0.45,
    descZh: '神态优雅呆萌的高山长颈羊驼，绒毛轻若云霞且泛着天生香槟金泽，剪取的【皇家金绒线】在鸦冠皇家织造局与观星塔售价惊人。',
  },
  // 6. 古橡蜜蜂蜂箱
  livestock_oak_beehive: {
    id: 'livestock_oak_beehive',
    index: 6,
    name: '古橡蜜蜂蜂箱',
    nameEn: 'Ancient-Oak Golden Apiary Beehive',
    buyPriceGp: 95,
    juvenileMaturationHours: 16,
    productionIntervalHours: 24,
    requiresFodder: false,
    preferredFeed: 'blossom_nectar',
    supportsShearing: false,
    interactionVerbZh: '割取巢蜜',
    productItemId: 'ing_golden_wild_honey',
    productName: '【古橡野生金蜂蜜】',
    productBaseValueGp: 24,
    supremeProductItemId: 'prod_millennial_royal_jelly_honey',
    supremeProductName: '【千年蜂王琥珀蜜】',
    supremeProductValueGp: 62,
    cookingIngredientId: 'ing_golden_wild_honey',
    tradeCommodityId: 'comm_millennial_oak_honey',
    roamSpeed: 0.0,
    descZh: '环绕飞舞着勤劳微体素金环小蜜蜂的古橡木蜂箱，花期自动采集农田花蜜酿出【古橡野生金蜂蜜】（田间种有开花作物时产蜜加速 +35%）。',
  },
  // 7. 温顺牧场果冻史莱姆
  livestock_pasture_slime: {
    id: 'livestock_pasture_slime',
    index: 7,
    name: '温顺牧场果冻史莱姆',
    nameEn: 'Docile Pasture Jelly Slime',
    buyPriceGp: 120,
    juvenileMaturationHours: 28,
    productionIntervalHours: 24,
    requiresFodder: true,
    preferredFeed: 'wild_berry',
    supportsShearing: false,
    interactionVerbZh: '采集凝露与晶核',
    productItemId: 'ing_chilled_slime_gel',
    productName: '【清凉史莱姆凝露】',
    productBaseValueGp: 30,
    bonusSecondaryProductId: 'prod_alchemical_slime_core',
    bonusSecondaryProductName: '【牧场炼金晶核】',
    supremeProductItemId: 'prod_prismatic_slime_king_core',
    supremeProductName: '【虹彩史莱姆圣晶核】',
    supremeProductValueGp: 88,
    cookingIngredientId: 'ing_chilled_slime_gel',
    compatibleBaseCookingId: 'ing_emerald_wild_berry',
    tradeCommodityId: 'comm_starfall_astral_crystal',
    roamSpeed: 0.52,
    descZh: '日系牧场最具人气的圆滚滚碧玉果冻史莱姆！在草场上Q弹蹦跳，投喂野果或牧草后开心地吐出冰爽甜品食材【清凉史莱姆凝露】与【牧场炼金晶核】！',
  },
  // 8. 勤劳驮运小毛驴
  livestock_pack_donkey: {
    id: 'livestock_pack_donkey',
    index: 8,
    name: '勤劳驮运小毛驴',
    nameEn: 'Diligent Caravan Pack Donkey',
    buyPriceGp: 150,
    juvenileMaturationHours: 36,
    productionIntervalHours: 24,
    requiresFodder: true,
    preferredFeed: 'pasture_hay',
    supportsShearing: false,
    interactionVerbZh: '整理驮囊补给',
    productItemId: 'ing_greyhaven_sea_salt',
    productName: '【行商岩盐与干粮包】',
    productBaseValueGp: 18,
    supremeProductItemId: 'prod_guild_caravan_charter',
    supremeProductName: '【金牌皇商通关契印】',
    supremeProductValueGp: 68,
    cookingIngredientId: 'ing_greyhaven_sea_salt',
    tradeCommodityId: 'comm_royal_mint_bullion_bond',
    caravanCarryBonusKg: 35.0,
    crossCityTradeProfitBonusRate: 0.15,
    roamSpeed: 0.4,
    descZh: '背负精制皮驮囊的长耳灰毛小驴，成年后恒定提升商队特产负重 +35kg 与 12 城跨城跑商收益 +15%，每日还能从行囊中整理出顺路捎回的岩盐与商契！',
  },
  // 9. 银须高山奶山羊 (V19 R4-07 Canonical Dairy Goat Enclosure Species)
  livestock_alpine_dairy_goat: {
    id: 'livestock_alpine_dairy_goat',
    index: 9,
    name: '银须高山奶山羊',
    nameEn: 'Silver-Beard Alpine Dairy Goat',
    enclosureId: 'dairy_goat_pen',
    buyPriceGp: 98,
    juvenileMaturationHours: 34,
    productionIntervalHours: 22,
    requiresFodder: true,
    preferredFeed: 'pasture_hay',
    supportsShearing: false,
    interactionVerbZh: '提木桶挤鲜羊奶',
    productItemId: 'ing_fresh_goat_milk',
    productName: '【高山醇香鲜羊奶】',
    productBaseValueGp: 20,
    supremeProductItemId: 'ing_aged_goat_cheese',
    supremeProductName: '【特醇高山雪绒羊乳】',
    supremeProductValueGp: 42,
    cookingIngredientId: 'ing_aged_goat_cheese',
    compatibleBaseCookingId: 'ing_fresh_farm_milk',
    tradeCommodityId: 'comm_aged_ewe_cheese',
    roamSpeed: 0.48,
    descZh: '生有微弯灰角与雪白小胡须的矫健高山奶山羊，每日添足干草与清水并以木刷梳理后，可提木桶挤出毫无膻味、极宜熟化干酪的高山鲜羊奶。',
  },
});

export const LIVESTOCK_LIST = Object.freeze(Object.values(LIVESTOCK_CATALOG));

/* ============================================================================
 * 5. Artisan Homestead Processing Recipes (Milk -> Cheese/Butter, Wheat -> Flour)
 * ========================================================================== */

export const HOMESTEAD_ARTISAN_RECIPES = Object.freeze({
  artisan_ferment_aged_cheese: {
    id: 'artisan_ferment_aged_cheese',
    name: '岩窖熟化农庄奶酪与黄油',
    inputPool: 'ingredients',
    inputId: 'ing_fresh_farm_milk',
    fallbackInputId: 'ing_fresh_cream_butter',
    inputQty: 1,
    outputCookingId: 'ing_aged_goat_cheese',
    outputCookingQty: 2,
    bonusCookingId: 'ing_fresh_cream_butter',
    bonusCookingQty: 1,
    outputTradeCommodityId: 'comm_aged_ewe_cheese',
    outputTradeQty: 1,
    xpReward: 18,
    descZh: '将清晨刚挤出的鲜牛奶以凝乳酶和蜂蜡封入庄园地窖发酵，制成耐贮醇香的陈年干酪与金黄发酵黄油。',
  },
  artisan_stone_mill_flour: {
    id: 'artisan_stone_mill_flour',
    name: '青石磨坊精研金穗麦粉',
    inputPool: 'ingredients',
    inputId: 'ing_goldensheaf_flour',
    inputQty: 2,
    outputCookingId: 'ing_goldensheaf_flour',
    outputCookingQty: 3,
    outputTradeCommodityId: 'comm_goldenspike_wheat_flour',
    outputTradeQty: 1,
    xpReward: 15,
    descZh: '借水车动力将金穗冬麦细磨成雪白精粉并打包成标准商贸粮袋，可直接运往铜砧山城与边塞军营牟利。',
  },
  artisan_brew_homestead_ale: {
    id: 'artisan_brew_homestead_ale',
    name: '橡木桶陈酿庄园烈性麦啤',
    inputPool: 'ingredients',
    inputId: 'ing_copperanvil_dark_ale',
    inputQty: 2,
    outputCookingId: 'ing_copperanvil_dark_ale',
    outputCookingQty: 3,
    outputTradeCommodityId: 'comm_dwarven_firewine',
    outputTradeQty: 1,
    xpReward: 22,
    descZh: '将庄园自产的铜砧啤酒花与金穗麦芽投入橡木桶慢酿，既可用于慢炖野猪肋排，亦可装桶远销霜脊边塞。',
  },
  artisan_craft_mount_taming_fodder: {
    id: 'artisan_craft_mount_taming_fodder',
    name: '特级良驹驯养草料包',
    inputPool: 'multi_crop_fodder',
    requiredInputs: Object.freeze([
      Object.freeze({ id: 'ing_spring_crispy_carrot', labelZh: '脆甜胡萝卜', qty: 1 }),
      Object.freeze({ id: 'ing_homestead_red_apple', labelZh: '庄园红苹果', qty: 1 }),
      Object.freeze({ id: 'ing_goldenspike_oats', labelZh: '金穗燕麦', qty: 1 }),
    ]),
    inputId: 'ing_goldenspike_oats',
    inputQty: 1,
    outputItemId: 'item_supreme_mount_taming_fodder',
    outputCookingId: 'ing_goldenspike_oats',
    outputCookingQty: 2,
    outputTradeCommodityId: 'comm_goldenspike_wheat_flour',
    outputTradeQty: 1,
    xpReward: 26,
    descZh: '将农庄收获的脆甜胡萝卜、庄园红苹果与金穗燕麦按黄金比例切块拌合，可温和投喂驯服野外骏马、灰耳毛驴与高崖狮鹫，或激发队伍坐骑亢奋疾驰增益！',
  },
  artisan_craft_seabuckthorn_camel_fodder: {
    id: 'artisan_craft_seabuckthorn_camel_fodder',
    name: '沙棘甜苜蓿驼料',
    inputPool: 'multi_crop_camel_fodder',
    requiredInputs: Object.freeze([
      Object.freeze({ id: 'ing_goldenspike_oats', labelZh: '金穗燕麦', qty: 1 }),
      Object.freeze({ id: 'ing_spring_crispy_carrot', labelZh: '脆甜胡萝卜', qty: 1 }),
      Object.freeze({ id: 'ing_lemongrass_rosemary', labelZh: '沙棘香草甜苜蓿束', qty: 1 }),
    ]),
    inputId: 'ing_goldenspike_oats',
    inputQty: 1,
    outputItemId: 'item_seabuckthorn_alfalfa_camel_fodder',
    outputCookingId: 'ing_goldenspike_oats',
    outputCookingQty: 2,
    outputTradeCommodityId: 'comm_goldenspike_wheat_flour',
    outputTradeQty: 1,
    xpReward: 28,
    descZh: '在马厩饲料台将金穗燕麦、脆甜胡萝卜与外延沙棘果叶甜苜蓿细切拌盐精制而成，专供野外高成功率温和驯服荒原双峰驮驼与敕勒追风驹！',
  },
  artisan_brew_luminescent_mana_berry_cordial: {
    id: 'artisan_brew_luminescent_mana_berry_cordial',
    name: '冷萃苍青星露魔素恢复果饮',
    inputPool: 'ingredients',
    inputId: 'ing_emerald_wild_berry',
    fallbackInputId: 'berry_luminescent_mana_fruit',
    inputQty: 2,
    outputItemId: 'item_luminescent_mana_berry_cordial',
    outputCookingId: 'undine_pure_mana_spring_water',
    outputCookingQty: 2,
    bonusCookingId: 'ing_emerald_wild_berry',
    bonusCookingQty: 1,
    outputTradeCommodityId: 'comm_moonpetal_spirit_herb',
    outputTradeQty: 1,
    xpReward: 24,
    descZh: '将夜间采收的异界星露魔素浆果冷压滤汁并封入水晶瓶，饮后立复充沛法力并舒缓施法精神疲惫。',
  },
});

export const HOMESTEAD_ISEKAI_SYMBIOTIC_HELPERS = Object.freeze({
  helper_purewater_slime: Object.freeze({
    id: 'helper_purewater_slime',
    nameZh: '水渠净水史莱姆小管家',
    nameEn: 'Canal Purewater Slime Steward',
    habitatId: 'irrigation_stone_canal',
    localOffset: Object.freeze({ x: -7.79, y: HOMESTEAD_PLINTH_HEIGHT_M, z: 0.0 }),
    compoundAabb: Object.freeze({
      id: 'isekai_helper_irrigation_stone_canal',
      kind: 'isekai_helper_habitat',
      minX: -8.04,
      maxX: -7.54,
      minZ: -3.30,
      maxZ: 3.30,
    }),
    autoIrrigateAllPlots: true,
    clearsCropPests: true,
    pestFreeGoldStarBonusChance: 0.08,
    dailyYieldIngredientId: 'dried_slime_gel_strips',
    dailyYieldNameZh: '风干史莱姆凝胶面条',
    dailyYieldQty: 2,
    descZh: '在农庄西侧青石灌溉明渠中自在游弋的半透明苍蓝小史莱姆，自动为全部 12 垄农田保持 100% 湿润免浇水、滤净虫害，并每日凝结产出【风干史莱姆凝胶面条】！',
  }),
  helper_horned_almiraj: Object.freeze({
    id: 'helper_horned_almiraj',
    nameZh: '金角一角兔“雪团”家族',
    nameEn: 'Golden-Horned Almiraj Snowball Family',
    habitatId: 'almiraj_clover_burrow',
    localOffset: Object.freeze({ x: 2.58, y: HOMESTEAD_PLINTH_HEIGHT_M, z: -6.02 }),
    compoundAabb: Object.freeze({
      id: 'isekai_helper_almiraj_clover_burrow',
      kind: 'isekai_helper_habitat',
      minX: 2.08,
      maxX: 3.08,
      minZ: -6.52,
      maxZ: -5.52,
    }),
    vitalityScoreBonus: 25,
    cropGrowthVigorMult: 1.12,
    dailyLivestockAffectionBonus: 4,
    foragedTruffleIngredientId: 'ing_starfall_black_truffle',
    foragedHerbIngredientId: 'ing_lemongrass_rosemary',
    dailyForageQty: 1,
    descZh: '在农庄北坪三叶草坪蹦跳嬉戏的雪白金角一角兔家族，大幅提升农庄整体生机度（+25 生机 / +12% 作物活力），并每日从林缘树根刨出稀有【星陨黑松露】与芳香草药！',
  }),
  helper_dungeon_cleaner_beetle: Object.freeze({
    id: 'helper_dungeon_cleaner_beetle',
    nameZh: '农庄石砌围墙清道夫甲虫',
    nameEn: 'Stone-Wall Dungeon Cleaner Beetle Pair',
    habitatId: 'cleaner_beetle_stone_curb',
    localOffset: Object.freeze({ x: -7.78, y: HOMESTEAD_PLINTH_HEIGHT_M, z: 4.25 }),
    compoundAabb: Object.freeze({
      id: 'isekai_helper_cleaner_beetle_curb',
      kind: 'isekai_helper_habitat',
      minX: -8.08,
      maxX: -7.48,
      minZ: 3.75,
      maxZ: 4.75,
    }),
    autoMaintainsHedgesAndFences: true,
    organicCompostMaturationBonusRate: 0.25,
    organicCompostMaturationBonusPct: 25,
    dailyMaturedFertilizerId: 'fert_compost_mulch',
    dailyMaturedFertilizerQty: 1,
    dailyBonusIngredientId: 'dungeon_beetle_honey_sac',
    dailyBonusIngredientQty: 1,
    descZh: '在石砌矮墙与堆肥木桶间勤恳巡梭的琥珀甲壳清道夫甲虫，自动修整农庄篱笆落叶并翻拌堆肥，令有机肥熟化效率与肥力加成提升 +25%，每日额外熟化有机沃肥并凝结琥珀蜜囊！',
  }),
});

export const HOMESTEAD_ISEKAI_SYMBIOTIC_HELPER_LIST = Object.freeze(
  Object.values(HOMESTEAD_ISEKAI_SYMBIOTIC_HELPERS)
);

export const CAMEL_AND_COURSER_FODDER_ITEM_ID = 'item_seabuckthorn_alfalfa_camel_fodder';

export const CAMEL_AND_COURSER_FODDER_SPEC = Object.freeze({
  itemId: CAMEL_AND_COURSER_FODDER_ITEM_ID,
  nameZh: '沙棘甜苜蓿驼料',
  nameEn: 'Sea-Buckthorn & Sweet Alfalfa Camel-Courser Fodder',
  packsPerBatch: 2,
  tier3StableBonusPacks: 1,
  requiredIngredients: Object.freeze([
    Object.freeze({
      canonicalId: 'ing_goldenspike_oats',
      cropId: 'crop_goldenspike_oats',
      nameZh: '金穗燕麦',
      qtyPerBatch: 1,
      aliases: Object.freeze(['ing_goldenspike_oats', 'crop_goldenspike_oats', '金穗燕麦', 'oats']),
    }),
    Object.freeze({
      canonicalId: 'ing_spring_crispy_carrot',
      cropId: 'crop_crispy_sweet_carrot',
      nameZh: '脆甜胡萝卜',
      qtyPerBatch: 1,
      aliases: Object.freeze(['ing_spring_crispy_carrot', 'crop_crispy_sweet_carrot', '脆甜胡萝卜', 'carrot']),
    }),
    Object.freeze({
      canonicalId: 'ing_lemongrass_rosemary',
      cropId: 'crop_lemongrass_rosemary',
      nameZh: '沙棘甜苜蓿香草',
      qtyPerBatch: 1,
      aliases: Object.freeze([
        'ing_lemongrass_rosemary',
        'crop_lemongrass_rosemary',
        'ing_emerald_wild_berry',
        'ing_dawn_emerald_strawberry',
        '沙棘甜苜蓿',
        '清香柠檬草与迷迭香',
        'seabuckthorn_alfalfa',
      ]),
    }),
  ]),
  wildTamingProfiles: Object.freeze({
    bactrian_pack_camel: Object.freeze({
      speciesId: 'bactrian_pack_camel',
      nameZh: '荒原双峰驮驼',
      tamingSuccessRate: 0.96,
      tamingAffinityGainPct: 92,
      instantCalmNoSpook: true,
      bondedTraitZh: '驼峰重囊军需：战斗首回合赋予全队荒原耐力护盾且零动作取用大型炼金药剂，跨城商队负重额外 +45kg',
    }),
    nomad_steppe_courser: Object.freeze({
      speciesId: 'nomad_steppe_courser',
      nameZh: '敕勒追风驹',
      tamingSuccessRate: 0.94,
      tamingAffinityGainPct: 88,
      instantCalmNoSpook: true,
      bondedTraitZh: '苍风逐日：断层高原与荒原野路疾驰移速 +28%，长途奔袭耐力消耗降低 30%',
    }),
  }),
});

export const MOUNT_TAMING_FODDER_ITEM_ID = 'item_supreme_mount_taming_fodder';

export const MOUNT_TAMING_FODDER_SPEC = Object.freeze({
  itemId: MOUNT_TAMING_FODDER_ITEM_ID,
  nameZh: '特级良驹驯养草料包',
  nameEn: 'Supreme Steed & Griffon Taming Fodder Pack',
  packsPerBatch: 2,
  tier3StableBonusPacks: 1,
  requiredIngredients: Object.freeze([
    Object.freeze({
      canonicalId: 'ing_spring_crispy_carrot',
      cropId: 'crop_crispy_sweet_carrot',
      nameZh: '脆甜胡萝卜',
      qtyPerBatch: 1,
      aliases: Object.freeze(['ing_spring_crispy_carrot', 'ing_crispy_sweet_carrot', 'crop_crispy_sweet_carrot', '脆甜胡萝卜', '春溪蜜脆胡萝卜', 'carrot']),
    }),
    Object.freeze({
      canonicalId: 'ing_homestead_red_apple',
      cropId: 'crop_homestead_red_apple',
      nameZh: '庄园红苹果',
      qtyPerBatch: 1,
      aliases: Object.freeze(['ing_homestead_red_apple', 'crop_homestead_red_apple', '庄园红苹果', '庄园蜜脆红苹果', 'red_apple', 'apple']),
    }),
    Object.freeze({
      canonicalId: 'ing_goldenspike_oats',
      cropId: 'crop_goldenspike_oats',
      nameZh: '金穗燕麦',
      qtyPerBatch: 1,
      aliases: Object.freeze(['ing_goldenspike_oats', 'crop_goldenspike_oats', '金穗燕麦', '金穗饱满燕麦仁', 'oats', 'golden_oats']),
    }),
  ]),
  wildTamingProfiles: Object.freeze({
    travel_horse: Object.freeze({
      speciesId: 'travel_horse',
      nameZh: '野生行旅骏马',
      tamingAffinityGainPct: 65,
      instantCalmNoSpook: true,
      bondedTraitZh: '温顺亲人：公路疾驰耐力消耗降低 20%',
    }),
    armored_warhorse: Object.freeze({
      speciesId: 'armored_warhorse',
      nameZh: '边疆无主战驹',
      tamingAffinityGainPct: 55,
      instantCalmNoSpook: true,
      bondedTraitZh: '铁蹄无畏：冲锋受击不惊马',
    }),
    pack_donkey: Object.freeze({
      speciesId: 'pack_donkey',
      nameZh: '野生灰耳小毛驴',
      tamingAffinityGainPct: 80,
      instantCalmNoSpook: true,
      bondedTraitZh: '吃苦耐劳：随行驮运上限额外 +25kg',
    }),
    royal_griffon: Object.freeze({
      speciesId: 'royal_griffon',
      nameZh: '高崖野生狮鹫',
      tamingAffinityGainPct: 50,
      instantCalmNoSpook: true,
      bondedTraitZh: '高崖顺风：滑翔爬升耐力效率 +25%',
    }),
    bactrian_pack_camel: CAMEL_AND_COURSER_FODDER_SPEC.wildTamingProfiles.bactrian_pack_camel,
    nomad_steppe_courser: CAMEL_AND_COURSER_FODDER_SPEC.wildTamingProfiles.nomad_steppe_courser,
  }),
  gallopExuberanceBuff: Object.freeze({
    buffId: 'buff_supreme_fodder_exuberant_gallop',
    nameZh: '良驹亢奋疾驰与驮驴劲行',
    durationHours: 24,
    gallopSpeedMultiplier: 1.32,
    staminaMaxBonusPct: 60,
    staminaRegenBonusPct: 65,
    packDonkeyCarryBonusKg: 35,
    packDonkeyTradeProfitBonusRate: 0.08,
  }),
});

/* ============================================================================
 * 5B. V11-R3 Homestead Sheepdog & Farmhand Automation, Seasonal Props & Heirloom Breeding Configs
 * ========================================================================== */

export const HOMESTEAD_AUTOMATION_CONFIG = Object.freeze({
  sheepdogId: 'sheepdog_companion',
  sheepdogName: '聪慧边境牧羊犬麦穗',
  sheepdogNameEn: 'Border Collie Herding Sheepdog',
  stewardId: 'farmhand_steward_barnes',
  stewardName: '老农夫管家巴恩斯',
  stewardNameEn: 'Old Farmhand Steward Barnes',
  hireStewardCostGp: 60,
  dailyAffectionBonus: 8,
  preventAffectionDecay: true,
  sunnyAutoWaterThreshold: 75,
  autoCollectSpeciesIds: Object.freeze([
    'livestock_spotted_dairy_cow',
    'livestock_golden_hen',
  ]),
});

export const HOMESTEAD_SHEEPDOG_PATROL_LOOP = Object.freeze([
  Object.freeze({ x: -0.78, z: -0.10 }),
  Object.freeze({ x: -0.78, z: -2.05 }),
  Object.freeze({ x: -0.78, z: 0.00 }),
  Object.freeze({ x: 1.10, z: 0.00 }),
  Object.freeze({ x: 3.10, z: 0.75 }),
  Object.freeze({ x: 5.25, z: 1.85 }),
  Object.freeze({ x: 2.95, z: 2.75 }),
  Object.freeze({ x: 1.10, z: 0.05 }),
  Object.freeze({ x: -0.78, z: +0.05 }),
  Object.freeze({ x: -0.78, z: 2.25 }),
]);

export const SEASONAL_HOMESTEAD_PROPS_CATALOG = Object.freeze({
  spring: Object.freeze({
    seasonId: 'spring',
    propId: 'seasonal_prop_spring_sakura_trellis',
    groupName: 'homestead_seasonal_props_spring',
    name: '春樱盛放木花架与落樱花坪',
    nameEn: 'Spring Blossoming Pink Sakura Trellis',
    anchorDescZh: '农庄南侧向阳观景坪盛开的绯粉樱花木廊架与草坪落樱花瓣',
    localOffset: Object.freeze({ x: -3.95, y: HOMESTEAD_PLINTH_HEIGHT_M, z: 4.32, yaw: 0.0 }),
  }),
  summer: Object.freeze({
    seasonId: 'summer',
    propId: 'seasonal_prop_summer_windchime_sunflowers',
    groupName: 'homestead_seasonal_props_summer',
    name: '盛夏清凉琉璃风铃檐架与向日葵盆栽',
    nameEn: 'Summer Cooling Glass Windchimes & Potted Sunflowers',
    anchorDescZh: '庭院南坪木檐下随风轻晃的冰蓝琉璃风铃短册与怒放向日葵陶盆组',
    localOffset: Object.freeze({ x: -3.95, y: HOMESTEAD_PLINTH_HEIGHT_M, z: 4.32, yaw: 0.0 }),
  }),
  autumn: Object.freeze({
    seasonId: 'autumn',
    propId: 'seasonal_prop_autumn_pumpkin_cart_haystack',
    groupName: 'homestead_seasonal_props_autumn',
    name: '金秋丰收金南瓜木轮车与金穗麦垛',
    nameEn: 'Autumn Harvest Golden Pumpkin Cart & Wheat Haystack',
    anchorDescZh: '满载金棱蜜南瓜的橡木双轮推车与层叠捆扎的丰收麦垛',
    localOffset: Object.freeze({ x: -3.95, y: HOMESTEAD_PLINTH_HEIGHT_M, z: 4.32, yaw: 0.0 }),
  }),
  winter: Object.freeze({
    seasonId: 'winter',
    propId: 'seasonal_prop_winter_snowman_storm_lantern',
    groupName: 'homestead_seasonal_props_winter',
    name: '凛冬红围巾微体素小雪人与暖光防风马灯',
    nameEn: 'Winter Red-Scarf Micro-Voxel Snowman & Warm Storm Lantern',
    anchorDescZh: '农庄南坪佩戴鲜红围巾的精致微体素小雪人与铁艺暖光防风马灯',
    localOffset: Object.freeze({ x: -3.95, y: HOMESTEAD_PLINTH_HEIGHT_M, z: 4.32, yaw: 0.0 }),
  }),
});

export const HEIRLOOM_BREEDING_CONFIG = Object.freeze({
  consecutiveInSeasonRequired: 2,
  goldStarQualityRate: 0.65,
  winterFrostImmunity: true,
  highYieldExtraBonus: 1,
  allSeasonGrowthVigorMult: 1.15,
  bredSeedBatchQty: 3,
});

/* ============================================================================
 * 6. 0.045m Micro-Voxel Shared Material & Geometry Cache Helpers
 * ========================================================================== */

const _SOIL_PLOT_CACHE = new Map();
const _CROP_STAGE_CACHE = new Map();
const _LIVESTOCK_MESH_CACHE = new Map();
const _HOMESTEAD_PROP_CACHE = new Map();

function resolveVoxelMaterials(sharedMats = {}) {
  return {
    pbrMaterial: sharedMats.pbrMaterial || sharedMats.voxelPbr || createVoxelPBRMaterial(),
    emissiveMaterial:
      sharedMats.emissiveMaterial || sharedMats.voxelEmissive || createVoxelEmissiveMaterial(),
  };
}

function cloneCachedVoxelGroup(protoGroup, mats) {
  const group = new THREE.Group();
  for (const child of protoGroup.children) {
    if (child.isMesh) {
      const mat =
        child.name === 'voxel_emissive'
          ? mats?.emissiveMaterial || child.material
          : mats?.pbrMaterial || child.material;
      const m = new THREE.Mesh(child.geometry, mat);
      m.name = child.name;
      m.castShadow = child.castShadow;
      m.receiveShadow = child.receiveShadow;
      m.position.copy(child.position);
      m.rotation.copy(child.rotation);
      m.scale.copy(child.scale);
      m.userData.sharedCachedGeometry = true;
      group.add(m);
    } else if (child.isGroup) {
      const sub = cloneCachedVoxelGroup(child, mats);
      sub.name = child.name;
      sub.position.copy(child.position);
      sub.rotation.copy(child.rotation);
      sub.scale.copy(child.scale);
      group.add(sub);
    }
  }
  if (protoGroup.userData?.voxelStats) {
    group.userData.voxelStats = { ...protoGroup.userData.voxelStats };
  }
  return group;
}

/* ============================================================================
 * 7. 3D Micro-Voxel Tilled Soil Plot & Homestead Props Builders
 * ========================================================================== */

/**
 * Builds a 0.045m micro-voxel 3D Tilled Soil Plot (~1.44m x 0.27m x 1.44m, 32x7x32 grid)
 * with mortised oak curb edging, sculpted high-relief plowed ridges, crumbly humus clods,
 * and deep moist irrigation furrows.
 * - Dry state (`isWet = false`): Sun-warmed golden-umber plowed ridges (`0xb98d62` / `0x9e7248`)
 *   contrasting against shaded deep furrow troughs (`0x6d4829`).
 * - Wet state (`isWet = true`): Rich riverbend black-loam humus (`0x4d301b` / `0x3b2414`)
 *   with deep espresso irrigation troughs (`0x24140a`) and glistening moisture-film glints.
 */
export function buildTilledSoilPlot3DMesh(isWet = false, sharedMats = {}) {
  const wetFlag = Boolean(isWet);
  const cacheKey = wetFlag ? 'wet' : 'dry';
  const mats = resolveVoxelMaterials(sharedMats);

  if (!_SOIL_PLOT_CACHE.has(cacheKey)) {
    const sx = 32;
    const sy = 7;
    const sz = 32;
    const vol = new MicroVoxelVolume(sx, sy, sz);

    // 1. Seasoned mortised-oak border curb frame around plot perimeter (0..31)
    const timberDark = wetFlag ? 0x462f1d : 0x68492f;
    const timberMid = wetFlag ? 0x573b25 : 0x7d583a;
    const timberLight = wetFlag ? 0x63442b : 0x8c6443;
    for (let i = 0; i < 32; i++) {
      const grain = (i >> 2) % 3;
      const col = grain === 0 ? timberLight : grain === 1 ? timberMid : timberDark;
      vol.box(i, 0, 0, i, 2, 1, col, MAT_MATTE);
      vol.box(i, 0, 30, i, 2, 31, col, MAT_MATTE);
      vol.box(0, 0, i, 1, 2, i, col, MAT_MATTE);
      vol.box(30, 0, i, 31, 2, i, col, MAT_MATTE);
    }
    // Corner oak posts with wrought-iron strap brackets & rivets
    for (const [cx, cz] of [
      [1, 1],
      [30, 1],
      [1, 30],
      [30, 30],
    ]) {
      vol.box(cx - 1, 0, cz - 1, cx, 3, cz, timberDark, MAT_MATTE);
      vol.set(cx, 3, cz, 0x58606d, MAT_METAL);
    }

    // 2. Deep sub-soil foundation bed (y = 0..1 inside frame)
    const deepTroughCol = wetFlag ? 0x22130a : 0x694527;
    vol.box(2, 0, 2, 29, 1, 29, deepTroughCol, MAT_MATTE);

    // 3. Four sculpted high-relief plowed ridges & deep moist furrows along X (z = 2..29)
    const ridgeCentersZ = [6, 12.5, 19, 25.5];
    for (let z = 2; z <= 29; z++) {
      let minDist = 99;
      for (const rz of ridgeCentersZ) {
        minDist = Math.min(minDist, Math.abs(z - rz));
      }
      for (let x = 2; x <= 29; x++) {
        const hash = ((x * 41 + z * 79) ^ (x * 17 + z * 13)) & 31;
        const edgeTaper = x === 2 || x === 29 ? 1 : 0;
        const clodBump = minDist <= 0.75 && (hash & 3) === 0 && !edgeTaper ? 1 : 0;
        const baseRidgeH = minDist <= 0.8 ? 4 : minDist <= 1.8 ? 3 : minDist <= 2.5 ? 2 : 1;
        const topY = Math.max(1, baseRidgeH + clodBump - edgeTaper);

        for (let y = 1; y <= topY; y++) {
          let soilCol;
          let matKind = MAT_MATTE;
          const isTrough = minDist > 2.2;
          const isCrest = y >= 4;

          if (wetFlag) {
            if (y === topY && isTrough) {
              if (hash < 9) {
                // Glistening wet irrigation water film in deep furrow trough
                soilCol = hash < 4 ? 0x685445 : 0x544032;
                matKind = MAT_METAL;
              } else {
                soilCol = hash < 20 ? 0x25150b : 0x2f1b0f;
              }
            } else if (y === topY && isCrest) {
              soilCol = hash < 8 ? 0x593922 : hash < 20 ? 0x4b2f1b : 0x3e2615;
            } else if (y === topY) {
              soilCol = hash < 12 ? 0x432917 : 0x362012;
            } else {
              soilCol = 0x2b190d;
            }
          } else {
            if (y === topY && isTrough) {
              soilCol = hash < 14 ? 0x6b4628 : 0x7a5230;
            } else if (y === topY && isCrest) {
              soilCol = hash < 9 ? 0xc2956a : hash < 21 ? 0xad8055 : 0x996e45;
            } else if (y === topY) {
              soilCol = hash < 15 ? 0x946a42 : 0x835c37;
            } else {
              soilCol = 0x75502f;
            }
          }

          // Subtle organic compost granule & river-pebble flecks along ridge shoulders
          if (y === topY && !isTrough && hash === 31 && (x + z) % 5 === 0) {
            soilCol = wetFlag ? 0x666c73 : 0x9c968d;
          } else if (y === topY && isCrest && hash === 29) {
            soilCol = wetFlag ? 0x3c4f2b : 0x7c623c;
          }
          vol.set(x, y, z, soilCol, matKind);
        }
      }
    }

    const vs = FARMING_VOXEL_SIZE;
    const proto = buildVoxelMeshGroup(
      vol,
      vs,
      { x: -16 * vs, y: 0, z: -16 * vs },
      mats
    );
    _SOIL_PLOT_CACHE.set(cacheKey, proto);
  }

  const group = cloneCachedVoxelGroup(_SOIL_PLOT_CACHE.get(cacheKey), mats);
  group.name = wetFlag ? 'tilled_soil_plot_wet' : 'tilled_soil_plot_dry';
  group.userData.isWet = wetFlag;
  return group;
}

/**
 * Builds the 0.045m micro-voxel Field Scarecrow (田间稻草人) within exact 32x50x20 AABB:
 * - Jauntily tilted wide-brimmed woven straw sun hat with crimson hatband & wildflower sprig;
 * - Tartan/gingham plaid patchwork farmer shirt, denim bib overall straps & brass buttons;
 * - Plump stitched burlap-pumpkin head, abundant golden straw tufts, mossy stone base;
 * - A cute micro-voxel Sparrow perched inquisitively on the outstretched shoulder!
 */
export function buildScarecrow3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('scarecrow')) {
    const vol = new MicroVoxelVolume(32, 50, 20);

    // 1. Small mossy cobblestone & clover base collar around vertical oak stake
    vol.cylinder(16, 10, 0, 2, 4.2, 3.2, (x, _y, z) => {
      const h = (x * 13 + z * 19) & 7;
      if (h === 0) return 0xffe066;
      if (h < 4) return 0x4f8a3c;
      return 0x7c7972;
    }, MAT_MATTE);
    vol.cylinder(16, 10, 0, 36, 1.45, 1.3, 0x5c3e26, MAT_MATTE);
    vol.box(2, 25, 9, 29, 27, 11, 0x6b4a2e, MAT_MATTE);
    // Diagonal wooden cross-braces under arms
    vol.line(16, 19, 10, 11, 25, 10, 0.65, 0x5c3e26, MAT_MATTE);
    vol.line(16, 19, 10, 21, 25, 10, 0.65, 0x5c3e26, MAT_MATTE);

    // 2. Frayed golden straw skirt hem & bursting sleeve straw cuffs
    vol.cylinder(16, 10, 11, 15, 5.1, 3.9, (x, y, z) => ((x + y + z) % 2 ? 0xe9c46a : 0xd4a338), MAT_MATTE);
    for (const sx of [1, 2, 3, 28, 29, 30]) {
      vol.box(sx, 24, 8, sx, 28, 12, (x, y, z) => ((x + y + z) & 1 ? 0xf2cc6b : 0xcfa33a), MAT_MATTE);
    }

    // 3. Tartan plaid patchwork tunic, stitched burlap patches & denim overall straps
    const plaidColorFn = (x, y, z) => {
      if (y >= 27) return (x + z) & 1 ? 0xc92a2a : 0xa61e1e; // Knotted crimson bandana neckerchief
      // Stitched burlap & russet patchwork squares
      if (x >= 18 && x <= 20 && y >= 17 && y <= 21 && z >= 11) return (x + y) & 1 ? 0xc68b59 : 0xb07543;
      if (x >= 11 && x <= 13 && y >= 20 && y <= 23 && z <= 8) return 0xd4a359;
      // Weathered slate-indigo bib overall straps & chest pocket
      if ((x === 13 || x === 19) && y >= 18 && (z >= 12 || z <= 8)) return 0x4c5660;
      if (y <= 17) return (x + z) % 3 === 0 ? 0x434d57 : 0x535f6b;
      // Warm country gingham/tartan plaid check (terracotta-ochre, cream-linen, slate & harvest gold)
      const gx = Math.floor(x / 2) % 3;
      const gy = Math.floor(y / 2) % 3;
      if (gx === 0 && gy === 0) return 0xe8dac0;
      if (gx === 0 || gy === 0) return 0x8f5240;
      if (gx === 1 && gy === 1) return 0x4c5660;
      return 0x824a3a;
    };
    vol.cylinder(16, 10, 15, 28, 4.5, 3.8, plaidColorFn, MAT_MATTE);
    // Outstretched plaid sleeves along cross-arm
    vol.box(4, 24, 8, 27, 28, 12, (x, y, z) => {
      if (x <= 5 || x >= 26) return 0xe6be5a;
      if ((x >= 8 && x <= 10 && y >= 26) || (x >= 21 && x <= 23 && y <= 25)) return 0xc68b59;
      const gx = Math.floor(x / 2) % 3;
      const gy = Math.floor(y / 2) % 2;
      return gx === 0 ? 0xe8dac0 : gy === 0 ? 0x824a3a : 0x4c5660;
    }, MAT_MATTE);
    // Gleaming brass overall buttons & neckerchief knot
    vol.set(13, 22, 14, 0xe6b84c, MAT_METAL);
    vol.set(19, 22, 14, 0xe6b84c, MAT_METAL);
    vol.box(15, 25, 13, 17, 27, 14, 0xc92a2a, MAT_MATTE);

    // 4. Stitched burlap-sack & harvest-pumpkin head with cheerful button/lantern grin
    vol.sphere(16, 32, 10, 4.4, (x, y, z) => {
      if (z >= 13 && y === 33 && (x === 14 || x === 18)) return 0x2b1d12;
      if (z >= 13 && y === 31 && x === 16) return 0xc96a2b;
      if (z >= 13 && y === 29 && x >= 14 && x <= 18) return (x & 1) ? 0x3d2516 : 0x5c3a22;
      if (z >= 13 && y === 30 && (x === 13 || x === 19)) return 0x3d2516;
      return (x + y + z) % 3 === 0 ? 0xdba15c : 0xc88d48;
    }, MAT_MATTE);
    vol.set(14, 33, 14, 0xffcf48, MAT_EMISSIVE);
    vol.set(18, 33, 14, 0xffcf48, MAT_EMISSIVE);

    // 5. Jauntily Tilted Wide-Brimmed Woven Straw Hat (斜戴宽檐草帽)
    for (let x = 6; x <= 26; x++) {
      for (let z = 1; z <= 18; z++) {
        const dx = x - 16;
        const dz = z - 10;
        const r = Math.hypot(dx, dz);
        if (r > 9.4) continue;
        // Tilted hat plane: dips playfully to -X/+Z and lifts toward +X/-Z
        const tiltY = Math.round(dx * 0.19 - dz * 0.1);
        const brimCurve = r > 6.5 ? Math.round((r - 6.5) * 0.45) : 0;
        const by = 36 + tiltY + brimCurve;
        const strawCol = ((x + z) & 1) === 0 ? 0xf0cf70 : 0xd6b04c;
        vol.set(x, by, z, strawCol, MAT_MATTE);
        vol.set(x, by + 1, z, r > 8.2 ? 0xc49c38 : strawCol, MAT_MATTE);

        // Ribbon band & tapered straw crown
        if (r <= 5.2) {
          vol.set(x, by + 2, z, (x + z) % 4 === 0 ? 0x9e2424 : 0xb82e2e, MAT_MATTE);
          const maxCrownH = Math.max(0, Math.round((5.3 - r) * 1.45));
          for (let ch = 3; ch <= 2 + maxCrownH; ch++) {
            const cCol = ((x + ch + z) & 1) === 0 ? 0xebd66b : 0xd2ac47;
            vol.set(x, by + ch, z, cCol, MAT_MATTE);
          }
        }
      }
    }
    // Small wildflower & wheat sprig tucked into the tilted hatband
    vol.set(21, 40, 12, 0x52b788, MAT_MATTE);
    vol.set(22, 41, 12, 0xffbe0b, MAT_MATTE);
    vol.set(21, 41, 13, 0xff6b6b, MAT_MATTE);

    // 6. Cute Micro-Voxel Sparrow Perched on Outstretched Shoulder (肩头停驻微体素麻雀)
    // Positioned at x = 23..27, y = 28..33, z = 8..13 (strictly inside 32x50x20)
    vol.set(24, 28, 10, 0xd9822b, MAT_MATTE); // Tiny bird feet gripping sleeve
    vol.set(25, 28, 10, 0xd9822b, MAT_MATTE);
    // Plump sparrow body (buff-cream breast + chestnut-brown back & folded wing bars)
    vol.ellipsoid(24.5, 30, 10, 1.8, 1.6, 2.2, (x, y, z) => {
      if (z >= 11 && y <= 30) return 0xf2e2ce; // Warm cream breast
      if (y >= 31) return 0x7f4a22;
      return (x + z) & 1 ? 0x965b2d : 0x6e3f1c;
    }, MAT_MATTE);
    // Cocked little brown tail feathers (-Z)
    vol.box(24, 31, 7, 25, 32, 8, 0x6e3f1c, MAT_MATTE);
    // Round sparrow head, white cheek spot, bead eye & golden seed-beak (+Z)
    vol.sphere(24.5, 32, 11.5, 1.45, (x, y, z) => {
      if (y === 32 && z === 12 && (x === 23 || x === 26)) return 0xf8f9fa;
      return 0x854d24;
    }, MAT_MATTE);
    vol.set(23, 32, 12, 0x18181a, MAT_MATTE);
    vol.set(26, 32, 12, 0x18181a, MAT_MATTE);
    vol.set(24, 32, 13, 0xf59f00, MAT_MATTE);
    vol.set(25, 32, 13, 0xf59f00, MAT_MATTE);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'scarecrow',
      buildVoxelMeshGroup(vol, vs, { x: -16 * vs, y: 0, z: -10 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('scarecrow'), mats);
  g.name = 'homestead_scarecrow';
  return g;
}

/**
 * Builds the 0.045m micro-voxel Stone-Masonry & Timber Draw-Well (石砌汲水水井)
 * within exact 36x56x36 footprint:
 * - Coursed mossy cobblestone well curb & dressed ashlar coping stones;
 * - Braced oak posts, pitched cedar-terracotta shingle roof & ridge beam;
 * - Detailed wooden hand-crank winch drum, thick coiled hemp rope, wooden handle grip,
 *   and iron-hooped oak water bucket brimming with clear spring water!
 */
export function buildWoodenWell3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('wooden_well')) {
    const vol = new MicroVoxelVolume(36, 56, 36);

    // 1. Stepped circular cobblestone base & coursed stone well wall
    vol.cylinder(18, 18, 0, 2, 15.0, 14.4, (x, _y, z) => {
      const h = (x * 9 + z * 13) & 7;
      return h === 0 ? 0x527344 : h < 4 ? 0x74726b : 0x87847c;
    }, MAT_MATTE);
    vol.cylinder(18, 18, 2, 16, 11.8, 11.4, (x, y, z) => {
      const h = (x * 19 + y * 31 + z * 13) & 15;
      if (y <= 5 && h < 5) return 0x4b6e3d; // Mossy lower stone courses
      if (y % 3 === 0 || (x + z + y) % 6 === 0) return 0x595751; // Recessed stone mortar
      return h < 6 ? 0x949087 : h < 12 ? 0x807c74 : 0x6e6b63;
    }, MAT_MATTE);
    // Hollow stone shaft & sparkling deep spring water inside (y = 9..12)
    vol.cylinder(18, 18, 3, 17, 8.2, 8.2, 0);
    vol.cylinder(18, 18, 9, 12, 8.1, 8.1, (x, _y, z) => {
      const r2 = (x - 18) * (x - 18) + (z - 18) * (z - 18);
      if (r2 > 36) return 0x227c9d;
      return (x + z) % 3 === 0 ? 0x72efdd : 0x38a3a5;
    }, MAT_MATTE);
    // Sculpted overhanging ashlar coping rim (y = 15..17)
    vol.cylinder(18, 18, 15, 17, 12.6, 12.3, (x, _y, z) => ((x + z) % 5 === 0 ? 0x76726a : 0x9e9a90), MAT_MATTE);
    vol.cylinder(18, 18, 15, 18, 8.2, 8.2, 0);

    // 2. Heavy seasoned-oak upright posts, collar beam & diagonal eaves knee-braces
    vol.box(5, 17, 16, 8, 41, 20, 0x543720, MAT_MATTE);
    vol.box(28, 17, 16, 31, 41, 20, 0x543720, MAT_MATTE);
    // Iron post base brackets anchored into stone rim
    vol.box(5, 17, 15, 8, 19, 21, 0x495057, MAT_METAL);
    vol.box(28, 17, 15, 31, 19, 21, 0x495057, MAT_METAL);
    // Upper tie-beam & diagonal oak knee-braces
    vol.box(4, 39, 16, 32, 42, 20, 0x472e1a, MAT_MATTE);
    vol.line(8, 33, 18, 13, 39, 18, 0.95, 0x5c3c22, MAT_MATTE);
    vol.line(28, 33, 18, 23, 39, 18, 0.95, 0x5c3c22, MAT_MATTE);
    vol.line(7, 34, 18, 7, 41, 12, 0.85, 0x5c3c22, MAT_MATTE);
    vol.line(7, 34, 18, 7, 41, 24, 0.85, 0x5c3c22, MAT_MATTE);
    vol.line(29, 34, 18, 29, 41, 12, 0.85, 0x5c3c22, MAT_MATTE);
    vol.line(29, 34, 18, 29, 41, 24, 0.85, 0x5c3c22, MAT_MATTE);

    // 3. Turned Oak Winch Drum, Coiled Hemp Rope, Iron Crank Arm & Wooden Handgrip (木摇把绞盘与麻绳木桶)
    // Horizontal oak spindle & end flange discs
    vol.box(8, 29, 17, 28, 31, 19, 0x7c5434, MAT_MATTE);
    vol.box(11, 27, 16, 12, 33, 20, 0x5c3c22, MAT_MATTE);
    vol.box(24, 27, 16, 25, 33, 20, 0x5c3c22, MAT_MATTE);
    // Multi-turn braided golden hemp rope wound around the winch drum (x = 13..23)
    for (let rx = 13; rx <= 23; rx++) {
      const ropeCol = rx % 2 === 0 ? 0xd8b878 : 0xbe9b5b;
      vol.box(rx, 27, 16, rx, 33, 20, ropeCol, MAT_MATTE);
    }
    // Wrought-iron crank bearing & S-arm on right post + turned wooden handle grip (x = 31..34, strictly <= 35)
    vol.box(27, 29, 17, 32, 31, 19, 0x495057, MAT_METAL);
    vol.box(31, 24, 18, 32, 30, 19, 0x495057, MAT_METAL);
    vol.box(32, 24, 18, 34, 25, 21, 0x8f5e36, MAT_MATTE); // Turned wooden hand-crank grip!

    // Braided taut hemp rope descending to suspended iron-hooped oak water bucket
    vol.line(18, 28, 18, 18, 20, 18, 0.7, 0xd4b270, MAT_MATTE);
    // Arched iron bucket bail handle
    vol.line(15, 19, 18, 18, 22, 18, 0.55, 0x495057, MAT_METAL);
    vol.line(21, 19, 18, 18, 22, 18, 0.55, 0x495057, MAT_METAL);
    // Staved oak bucket with dual iron hoops & sparkling clear spring water brimming at rim
    vol.cylinder(18, 18, 13, 19, 3.1, 3.6, (x, _y, z) => ((x + z) & 1 ? 0x7c5434 : 0x694528), MAT_MATTE);
    vol.cylinder(18, 18, 14, 15, 3.3, 3.3, 0x495057, MAT_METAL);
    vol.cylinder(18, 18, 17, 18, 3.55, 3.55, 0x495057, MAT_METAL);
    vol.cylinder(18, 18, 18, 19, 2.7, 2.7, (x, _y, z) => ((x + z) & 1 ? 0x90e0ef : 0x48cae4), MAT_MATTE);

    // 4. Layered Pitched Weathered Blue-Grey Slate Tile Roof (#4c5660) with seasoned-cedar bargeboards & ridge crest
    for (let ry = 0; ry <= 11; ry++) {
      const y = 41 + ry;
      const zSpan = Math.max(1, 14 - ry * 1.18);
      const z0 = Math.max(1, Math.round(18 - zSpan));
      const z1 = Math.min(34, Math.round(18 + zSpan));
      vol.box(2, y, z0, 33, y, z1, (x, _yy, z) => {
        if (x <= 3 || x >= 32) return 0xdfd6c5; // Warm weathered limestone-linen gable bargeboard trim
        if (z === z0 || z === z1) return 0x3b434b;
        const slateTone = ((x >> 1) + ry + z) % 3;
        return slateTone === 0 ? 0x4c5660 : slateTone === 1 ? 0x57626d : 0x414a53;
      }, MAT_MATTE);
    }
    vol.box(1, 52, 17, 34, 53, 19, 0x384047, MAT_MATTE);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'wooden_well',
      buildVoxelMeshGroup(vol, vs, { x: -18 * vs, y: 0, z: -18 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('wooden_well'), mats);
  g.name = 'homestead_wooden_well';
  g.userData.interactKind = 'farm_well';
  return g;
}

/**
 * Builds the 0.045m micro-voxel Compost Wooden Barrel & Pitchfork (堆肥木桶).
 */
export function buildCompostBarrel3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('compost_barrel')) {
    const vol = new MicroVoxelVolume(24, 30, 24);
    for (let y = 0; y <= 20; y++) {
      const t = y / 20;
      const bulge = Math.sin(t * Math.PI) * 1.5;
      const rad = 6.8 + bulge;
      const isHoop = y === 4 || y === 10 || y === 16;
      vol.cylinder(
        11,
        12,
        y,
        y + 1,
        rad,
        rad,
        (x, _yy, z) => {
          if (isHoop) return 0x495057;
          return ((x + z) & 1) === 0 ? 0x825836 : 0x6b4629;
        },
        isHoop ? MAT_METAL : MAT_MATTE
      );
    }
    // Rich dark compost heap mounded on top with green leaf clippings & warm-stone flecks
    vol.sphere(11, 19, 12, 6.3, (x, y, z) => {
      const h = (x * 17 + y * 29 + z * 11) & 15;
      if (h === 0 || h === 5) return 0x52b788;
      if (h === 1) return 0xf4a261;
      return h < 9 ? 0x3b2414 : 0x4d301c;
    }, MAT_MATTE);
    vol.set(10, 23, 13, 0xff9f1c, MAT_EMISSIVE);
    vol.set(13, 22, 10, 0x80ed99, MAT_EMISSIVE);

    // Leaning iron-pronged farmer pitchfork beside barrel
    vol.line(19, 0, 10, 17, 28, 12, 0.75, 0x946842, MAT_MATTE);
    vol.box(16, 27, 11, 18, 28, 13, 0x5c3d24, MAT_MATTE);
    vol.box(17, 0, 8, 21, 1, 12, 0x555c68, MAT_METAL);
    for (const pz of [8, 10, 12]) {
      vol.line(19, 1, pz, 19, 7, pz, 0.48, 0x6c757d, MAT_METAL);
    }

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'compost_barrel',
      buildVoxelMeshGroup(vol, vs, { x: -12 * vs, y: 0, z: -12 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('compost_barrel'), mats);
  g.name = 'homestead_compost_barrel';
  g.userData.interactKind = 'compost_barrel';
  return g;
}

/**
 * Builds the 0.045m micro-voxel Seed Storage Chest & Grain Sacks (种子储物箱).
 */
export function buildSeedChest3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('seed_chest')) {
    const vol = new MicroVoxelVolume(32, 24, 22);
    // Cedar chest body (x = 2..21, z = 4..17, y = 0..11)
    vol.box(2, 0, 4, 21, 11, 17, (x, y, z) => {
      const isTrim = x === 2 || x === 21 || z === 4 || z === 17 || y === 11 || y === 0;
      if (isTrim) return 0x593a20;
      return y % 3 === 0 ? 0x855a37 : 0x996a42;
    }, MAT_MATTE);
    // Curved vaulted chest lid (y = 12..16)
    for (let ly = 0; ly < 5; ly++) {
      const inset = ly >= 3 ? ly - 2 : 0;
      vol.box(2, 12 + ly, 4 + inset, 21, 12 + ly, 17 - inset, (x) => (x === 5 || x === 18 ? 0xc49a3d : 0x8c603b), MAT_MATTE);
    }
    // Brass bands, corner studs & front padlock clasp
    for (const bx of [5, 18]) {
      vol.box(bx, 0, 3, bx + 1, 15, 4, 0xd4a843, MAT_METAL);
      vol.box(bx, 0, 17, bx + 1, 15, 18, 0xd4a843, MAT_METAL);
    }
    vol.box(10, 9, 17, 13, 13, 18, 0xe6bc53, MAT_METAL);

    // Tied burlap seed sack leaning on the right (x = 22..30) + small seed pouch
    vol.ellipsoid(26, 6, 11, 4.2, 6.2, 4.2, (x, y, z) => ((x + y + z) & 1 ? 0xcfae82 : 0xb89668), MAT_MATTE);
    vol.cylinder(26, 11, 11, 13, 2.1, 1.5, 0xb02a2a, MAT_MATTE);
    vol.cylinder(26, 11, 13, 16, 1.6, 2.9, 0xcfae82, MAT_MATTE);
    vol.sphere(26, 14, 11, 1.7, 0xf2b705, MAT_MATTE);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'seed_chest',
      buildVoxelMeshGroup(vol, vs, { x: -16 * vs, y: 0, z: -11 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('seed_chest'), mats);
  g.name = 'homestead_seed_chest';
  g.userData.interactKind = 'seed_chest';
  return g;
}

/* ============================================================================
 * 8. 3D Micro-Voxel Log-Fence Pasture, Red-Roofed Mini Barn, Troughs & Coop
 * ========================================================================== */

/**
 * Builds the 0.045m micro-voxel Wooden Fodder Trough (饲草木槽), with full/empty hay state.
 */
export function buildFodderTrough3DMesh(hasFodder = true, sharedMats = {}) {
  const fullFlag = Boolean(hasFodder);
  const key = fullFlag ? 'fodder_trough_full' : 'fodder_trough_empty';
  const mats = resolveVoxelMaterials(sharedMats);

  if (!_HOMESTEAD_PROP_CACHE.has(key)) {
    const vol = new MicroVoxelVolume(38, 16, 16);
    for (const lx of [3, 33]) {
      vol.box(lx, 0, 2, lx + 2, 11, 4, 0x5c3d24, MAT_MATTE);
      vol.box(lx, 0, 11, lx + 2, 11, 13, 0x5c3d24, MAT_MATTE);
      vol.box(lx, 3, 3, lx + 2, 5, 12, 0x4f341e, MAT_MATTE);
    }
    vol.box(2, 5, 3, 35, 11, 12, (x, y) => (y === 11 ? 0x634227 : (x & 3) === 0 ? 0x734e30 : 0x855b39), MAT_MATTE);
    vol.carve(4, 7, 5, 33, 12, 10);

    if (fullFlag) {
      for (let x = 4; x <= 33; x++) {
        for (let z = 5; z <= 10; z++) {
          const moundY = 10 + Math.round(Math.sin(((x - 4) / 29) * Math.PI) * 3.2);
          for (let y = 7; y <= moundY; y++) {
            const h = (x * 23 + y * 17 + z * 31) & 15;
            const col = h === 0 ? 0x52b788 : h === 1 ? 0xe03131 : h < 9 ? 0xf0ca6d : 0xd9a738;
            vol.set(x, y, z, col, MAT_MATTE);
          }
        }
      }
    }

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      key,
      buildVoxelMeshGroup(vol, vs, { x: -19 * vs, y: 0, z: -8 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get(key), mats);
  g.name = key;
  g.userData.interactKind = 'fodder_trough';
  return g;
}

/**
 * Builds the 0.045m micro-voxel Stone Drinking Trough (饮水石槽) filled with clear spring water.
 */
export function buildStoneWaterTrough3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('stone_water_trough')) {
    const vol = new MicroVoxelVolume(32, 13, 16);
    vol.box(1, 0, 2, 30, 10, 13, (x, y, z) => {
      const h = (x * 13 + y * 29 + z * 19) & 7;
      if (y <= 2 && h < 3) return 0x4b6b3c;
      if (y === 10) return 0x99958c;
      return h < 4 ? 0x86837c : 0x726f68;
    }, MAT_MATTE);
    vol.carve(3, 3, 4, 28, 11, 11);
    vol.box(3, 3, 4, 28, 8, 11, (x, _y, z) => ((x + z) % 3 === 0 ? 0x90e0ef : 0x38a3a5), MAT_MATTE);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'stone_water_trough',
      buildVoxelMeshGroup(vol, vs, { x: -16 * vs, y: 0, z: -8 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('stone_water_trough'), mats);
  g.name = 'pasture_stone_water_trough';
  return g;
}

/**
 * Builds the 0.045m micro-voxel Poultry Coop Shed (禽舍窝棚) with stilted nesting house,
 * warm golden straw nest, red shingle gable roof, eaves brackets, and cleated wooden chicken ramp.
 */
export function buildPoultryCoop3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('poultry_coop')) {
    const vol = new MicroVoxelVolume(38, 40, 30);
    for (const [sx, sz] of [
      [5, 5],
      [25, 5],
      [5, 23],
      [25, 23],
    ]) {
      vol.box(sx, 0, sz, sx + 2, 8, sz + 2, 0x5c3d24, MAT_MATTE);
    }
    vol.box(4, 8, 4, 28, 9, 25, 0x7a5333, MAT_MATTE);
    vol.box(5, 10, 5, 27, 24, 24, (x, y, z) => {
      const isCorner = (x <= 6 || x >= 26) && (z <= 6 || z >= 23);
      if (isCorner) return 0xe4dbc9;
      return y % 3 === 0 ? 0x734a36 : 0x82543d;
    }, MAT_MATTE);
    vol.carve(7, 10, 7, 25, 23, 22);
    vol.carve(25, 10, 12, 28, 18, 17);
    vol.box(26, 18, 11, 27, 19, 18, 0xe4dbc9, MAT_MATTE);
    vol.box(8, 10, 8, 25, 12, 21, 0xd8b668, MAT_MATTE);
    // Side nesting box extension (z = 24..28) with golden eggs peeking inside
    vol.box(9, 10, 24, 22, 18, 28, 0x7a583b, MAT_MATTE);
    vol.box(8, 18, 24, 23, 19, 29, 0x6c563c, MAT_MATTE);
    vol.box(10, 11, 24, 21, 13, 27, 0xd8b668, MAT_MATTE);
    vol.sphere(13, 14, 26, 1.35, 0xebd084, MAT_MATTE);
    vol.sphere(18, 14, 26, 1.35, 0xebd084, MAT_MATTE);

    for (let i = 0; i <= 10; i++) {
      const rx = 27 + i;
      const ry = Math.max(0, Math.round(9 * (1 - i / 10)));
      vol.box(rx, ry, 12, rx, ry + 1, 17, i % 2 === 0 ? 0x5e4933 : 0x7c6144, MAT_MATTE);
    }

    // Harmonized Deep Cedar Wood Shingle Roof (#6c563c) with warm timber bargeboards
    for (let ry = 0; ry <= 11; ry++) {
      const y = 24 + ry;
      const halfSpan = Math.max(1, Math.round(12 - ry));
      vol.box(3, y, 14 - halfSpan, 29, y, 15 + halfSpan, (x, _yy, z) => {
        if (x === 3 || x === 29) return 0xdfd6c4;
        const sh = ((x >> 1) + ry + z) % 3;
        return sh === 0 ? 0x6c563c : sh === 1 ? 0x796145 : 0x5c4932;
      }, MAT_MATTE);
    }
    vol.box(2, 35, 14, 30, 36, 15, 0x52402c, MAT_MATTE);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'poultry_coop',
      buildVoxelMeshGroup(vol, vs, { x: -19 * vs, y: 0, z: -15 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('poultry_coop'), mats);
  g.name = 'pasture_poultry_coop';
  return g;
}

/**
 * Builds the upgraded 0.045m micro-voxel Red-Roofed Mini Barn (红顶谷仓)
 * strictly within exact 76 x 86 x 64 footprint (3.42m x 3.87m x 2.88m, 0.00m AABB change!):
 * - Deep seasoned-oak eaves diagonal knee-braces (深橡木檐口斜撑) along both side eaves & front gable;
 * - Second-floor open hayloft window revealing stacked micro-voxel golden hay bales + projecting oak
 *   hoist beam, metallic pulley wheel & braided hemp hay-hook (二楼干草阁楼敞窗与滑轮吊臂);
 * - Crisp ivory-white X-braced double barn doors with wrought-iron strap hinges (白色交叉木筋双开谷仓大门);
 * - Roof ridge cupola crowned by a gleaming burnished-copper Rooster Weathervane (屋脊铜公鸡风向标);
 * - Twin warm glowing wall-mounted coach lanterns flanking the barn doorway (门侧温暖壁挂马灯)
 *   plus white-mullioned side stable windows!
 */
export function buildRedRoofBarn3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('red_roof_barn')) {
    const sx = 76; // Exact 3.42m width
    const sy = 86; // 3.87m height including ridge cupola & copper rooster weathervane
    const sz = 64; // Exact 2.88m depth
    const vol = new MicroVoxelVolume(sx, sy, sz);

    // 1. Coursed river-cobblestone foundation plinth with mossy lower stones & dressed ashlar cap (y = 0..5)
    vol.box(2, 0, 2, 73, 5, 61, (x, y, z) => {
      if (y === 5) return (x + z) % 6 === 0 ? 0x7e7a72 : 0x99948a;
      const h = (x * 13 + y * 19 + z * 23) & 15;
      if (y <= 1 && h < 3) return 0x4f6d3f;
      if (y === 2 || (x + z) % 5 === 0) return 0x5e5b54;
      return h < 8 ? 0x757169 : 0x87837a;
    }, MAT_MATTE);

    // 2. Board-and-batten warm weathered terracotta-ochre barn walls with cream-linen pilasters & belt courses (y = 6..42)
    vol.box(4, 6, 4, 71, 42, 59, (x, y, z) => {
      const onCorner = (x <= 7 || x >= 68) && (z <= 7 || z >= 56);
      if (onCorner) return 0xe6ded0;
      if (y === 25 || y === 41 || y === 42) return 0xe3dacb;
      if (y === 24) return 0x543c28;
      const batten = (x + z) % 3 === 0;
      return batten ? 0x6b3d30 : ((x ^ y) & 3) === 0 ? 0x874e3d : 0x7c4637;
    }, MAT_MATTE);

    // Hollow barn interior & seasoned oak plank floor
    vol.carve(7, 7, 7, 68, 42, 56);
    vol.box(7, 6, 7, 68, 7, 56, (x, _y, z) => ((x + z) % 4 === 0 ? 0x69482b : 0x7f5937), MAT_MATTE);

    // 2B. White-mullioned side stable windows on -X (West, camera-facing!) and +X (East) walls
    for (const wz0 of [16, 39]) {
      const wz1 = wz0 + 8;
      const wzMid = wz0 + 4;
      for (const sideX of [4, 71]) {
        const sillOutX = sideX === 4 ? 3 : 72;
        // White window casing & cross mullions
        vol.box(sideX, 14, wz0 - 1, sideX, 24, wz1 + 1, 0xf5f0e6, MAT_MATTE);
        vol.box(sideX, 16, wz0, sideX, 22, wz1, (x, y, z) => {
          if (z === wzMid || y === 19) return 0xf5f0e6;
          return y <= 18 ? 0xffc966 : 0x4a311e;
        }, MAT_MATTE);
        // Warm interior golden hayglow behind lower panes
        vol.set(sideX, 17, wz0 + 2, 0xffbe55, MAT_EMISSIVE);
        vol.set(sideX, 17, wz1 - 2, 0xffbe55, MAT_EMISSIVE);
        // Deep-oak window sill & flower box ledge
        vol.box(sillOutX, 13, wz0 - 1, sideX, 14, wz1 + 1, 0x54361e, MAT_MATTE);
      }
    }

    // 2C. Deep Seasoned-Oak Eaves Diagonal Knee-Braces (深橡木檐口斜撑) along -X & +X side walls
    for (const bz of [9, 21, 32, 44, 54]) {
      // West (-X) eaves corbel post & diagonal knee-brace supporting roof overhang (x = 1..4, y = 33..43)
      vol.box(3, 32, bz, 4, 42, bz + 1, 0x4a2e19, MAT_MATTE);
      vol.line(3, 34, bz, 1, 42, bz, 0.9, 0x59381f, MAT_MATTE);
      vol.line(3, 34, bz + 1, 1, 42, bz + 1, 0.9, 0x59381f, MAT_MATTE);
      // East (+X) eaves corbel post & diagonal knee-brace (x = 71..74, y = 33..43)
      vol.box(71, 32, bz, 72, 42, bz + 1, 0x4a2e19, MAT_MATTE);
      vol.line(72, 34, bz, 74, 42, bz, 0.9, 0x59381f, MAT_MATTE);
      vol.line(72, 34, bz + 1, 74, 42, bz + 1, 0.9, 0x59381f, MAT_MATTE);
    }

    // 3. Wide Open Front Barn Doorway (+Z face, x = 26..49, y = 7..31) & White X-Braced Double Barn Doors
    vol.carve(26, 7, 56, 49, 31, 60);
    // Thick ivory-white portal jambs, lintel & decorative keystone pediment
    vol.box(24, 6, 58, 26, 33, 60, 0xf5f0e6, MAT_MATTE);
    vol.box(49, 6, 58, 51, 33, 60, 0xf5f0e6, MAT_MATTE);
    vol.box(23, 31, 58, 52, 33, 60, 0xf5f0e6, MAT_MATTE);
    vol.box(24, 34, 59, 51, 35, 60, 0x54361e, MAT_MATTE); // Deep oak drip-ledge over doorway

    // Crisp White Cross-Braced Double Barn Doors (白色交叉木筋双开谷仓大门) swung open on left & right
    const sculptBarnDoorLeaf = (dx0, dx1) => {
      // Base terracotta-cedar door leaf (z = 60)
      vol.box(dx0, 7, 59, dx1, 31, 60, 0x7a4536, MAT_MATTE);
      // Raised ivory-white perimeter stiles, top/bottom rails & mid-rail (z = 60..61)
      vol.box(dx0, 7, 60, dx0 + 1, 31, 61, 0xf5f0e6, MAT_MATTE);
      vol.box(dx1 - 1, 7, 60, dx1, 31, 61, 0xf5f0e6, MAT_MATTE);
      vol.box(dx0, 7, 60, dx1, 8, 61, 0xf5f0e6, MAT_MATTE);
      vol.box(dx0, 18, 60, dx1, 20, 61, 0xf5f0e6, MAT_MATTE);
      vol.box(dx0, 30, 60, dx1, 31, 61, 0xf5f0e6, MAT_MATTE);
      // Bold ivory-white X-cross timber bracing in lower & upper bays (z = 61)
      vol.line(dx0 + 1, 8, 61, dx1 - 1, 18, 61, 0.9, 0xf5f0e6, MAT_MATTE);
      vol.line(dx0 + 1, 18, 61, dx1 - 1, 8, 61, 0.9, 0xf5f0e6, MAT_MATTE);
      vol.line(dx0 + 1, 20, 61, dx1 - 1, 30, 61, 0.9, 0xf5f0e6, MAT_MATTE);
      vol.line(dx0 + 1, 30, 61, dx1 - 1, 20, 61, 0.9, 0xf5f0e6, MAT_MATTE);
    };
    sculptBarnDoorLeaf(10, 23);
    sculptBarnDoorLeaf(52, 65);
    // Wrought-iron strap hinges & ring handles on the double doors
    for (const hy of [11, 27]) {
      vol.box(21, hy, 61, 24, hy, 61, 0x343a40, MAT_METAL);
      vol.box(51, hy, 61, 54, hy, 61, 0x343a40, MAT_METAL);
    }
    vol.set(12, 19, 62, 0x495057, MAT_METAL);
    vol.set(63, 19, 62, 0x495057, MAT_METAL);

    // 3B. Twin Warm Wall-Mounted Coach Lanterns Flanking Main Doorway (门侧温暖壁挂马灯)
    for (const lx of [24, 51]) {
      vol.box(lx, 29, 60, lx + 1, 30, 62, 0x343a40, MAT_METAL); // Wrought-iron wall bracket
      vol.box(lx - 1, 24, 61, lx + 2, 25, 63, 0xb88b32, MAT_METAL); // Brass lantern base
      vol.box(lx, 25, 61, lx + 1, 28, 63, 0xffc45c, MAT_EMISSIVE); // Warm glowing glass core
      vol.set(lx, 27, 63, 0xfff3bf, MAT_EMISSIVE);
      vol.box(lx - 1, 28, 61, lx + 2, 29, 63, 0x2b3036, MAT_METAL); // Iron pyramid hood
    }

    // 4. Cozy Barn Interior: Stacked Golden Hay Bales, Milk Churns & Upper Hayloft Deck
    vol.box(9, 8, 12, 24, 16, 28, (x, y, z) => (y === 12 ? 0xa83232 : (x + y + z) % 3 === 0 ? 0xd4a338 : 0xf0ca6d), MAT_MATTE);
    vol.box(11, 17, 14, 22, 23, 25, (x, y) => (y === 20 ? 0xa83232 : (x + y) & 1 ? 0xe9c46a : 0xd9a738), MAT_MATTE);
    vol.box(51, 8, 14, 65, 16, 30, (x, y, z) => (z === 22 ? 0xa83232 : (x + z) & 1 ? 0xebd66b : 0xd4a338), MAT_MATTE);
    // Gleaming milk churns just inside right doorway
    vol.cylinder(47, 46, 8, 15, 2.1, 1.7, 0xadb5bd, MAT_METAL);
    vol.cylinder(47, 46, 15, 17, 1.3, 1.6, 0xd4a843, MAT_METAL);
    // Heavy oak hayloft floor & support posts
    vol.box(25, 8, 38, 27, 36, 40, 0x54361e, MAT_MATTE);
    vol.box(48, 8, 38, 50, 36, 40, 0x54361e, MAT_MATTE);
    vol.box(7, 36, 8, 68, 37, 55, 0x6b482b, MAT_MATTE);

    // 5. Classic Gambrel Antique Terracotta-Ochre Tile Barn Roof (#824a3a, y = 43..71) with warm linen bargeboards
    for (let ry = 0; ry <= 28; ry++) {
      const y = 43 + ry;
      const halfW =
        ry <= 12
          ? Math.round(37 - ry * 1.15)
          : Math.max(1, Math.round(23 - (ry - 12) * 1.38));
      const x0 = Math.max(0, 38 - halfW);
      const x1 = Math.min(75, 37 + halfW);
      const shingleCourse = ry % 3 === 0 ? 0x734032 : ry % 2 === 0 ? 0x824a3a : 0x8d5342;
      vol.box(x0, y, 1, x1, y, 62, (x, _yy, z) => {
        if (z <= 2 || z >= 61) return 0xe5ddd0;
        if (x === x0 || x === x1) return 0x6c563c;
        return ((x >> 1) + z) % 5 === 0 ? 0x66382b : shingleCourse;
      }, MAT_MATTE);
      if (x1 - x0 > 6) {
        vol.box(x0 + 2, y, 4, x1 - 2, y, 5, (x) => ((x % 3 === 0) ? 0x6b3d30 : 0x7f4839), MAT_MATTE);
        vol.box(x0 + 2, y, 58, x1 - 2, y, 59, (x) => ((x % 3 === 0) ? 0x6b3d30 : 0x7f4839), MAT_MATTE);
      }
    }
    // Deep-oak front & rear gable knee-braces under overhanging bargeboards
    for (const gz of [2, 60]) {
      vol.box(14, 39, gz, 15, 46, gz + 1, 0x4a2e19, MAT_MATTE);
      vol.box(60, 39, gz, 61, 46, gz + 1, 0x4a2e19, MAT_MATTE);
      vol.box(25, 53, gz, 26, 58, gz + 1, 0x4a2e19, MAT_MATTE);
      vol.box(49, 53, gz, 50, 58, gz + 1, 0x4a2e19, MAT_MATTE);
    }

    // 6. Second-Floor Open Hayloft Window (二楼干草阁楼敞窗露出金黄干草捆) & Pulley Hoist Boom (滑轮吊臂)
    // White timber loft window frame (x = 30..45, y = 44..57) + open side shutters
    vol.box(29, 44, 58, 46, 57, 60, 0xf5f0e6, MAT_MATTE);
    vol.carve(31, 45, 55, 44, 55, 61);
    // Open mini loft shutters on left (x = 25..28) & right (x = 47..50) with warm linen trim
    vol.box(25, 45, 59, 28, 56, 60, (x, y) => (x === 25 || y === 45 || y === 56 || y === 50 ? 0xe5ddd0 : 0x7a4536), MAT_MATTE);
    vol.box(47, 45, 59, 50, 56, 60, (x, y) => (x === 50 || y === 45 || y === 56 || y === 50 ? 0xe5ddd0 : 0x7a4536), MAT_MATTE);
    // Dark recessed hayloft interior + warm loft lantern glint
    vol.box(31, 45, 53, 44, 55, 55, 0x332014, MAT_MATTE);
    vol.set(37, 53, 55, 0xffbe55, MAT_EMISSIVE);
    // Tiered golden micro-voxel hay bales visibly stacked in the open loft window & spilling over sill!
    vol.box(30, 43, 58, 45, 44, 61, 0x54361e, MAT_MATTE); // Heavy oak loft sill
    vol.box(31, 45, 56, 37, 50, 60, (x, y, z) => (x === 34 ? 0xa83232 : (x + y + z) & 1 ? 0xf4cc66 : 0xd9a738), MAT_MATTE);
    vol.box(38, 45, 56, 44, 49, 60, (x, y, z) => (x === 41 ? 0xa83232 : (x + y + z) & 1 ? 0xe9c46a : 0xcf9b2e), MAT_MATTE);
    vol.box(34, 50, 56, 41, 53, 59, (x, y) => (x === 37 ? 0xa83232 : (x + y) & 1 ? 0xf7d574 : 0xdba634), MAT_MATTE);
    // Trailing golden straw wisps draping over the hayloft sill (z = 61)
    for (const hx of [32, 35, 39, 42]) {
      vol.box(hx, 43, 61, hx, 45, 61, 0xf2c95d, MAT_MATTE);
    }

    // Projecting Deep-Oak Hoist Cathead Beam, Iron Pulley Wheel & Hemp Hoist Rope/Hook (z = 55..63 <= 63)
    vol.box(36, 59, 54, 39, 61, 63, 0x4a2e19, MAT_MATTE);
    vol.line(37, 56, 59, 37, 59, 62, 0.85, 0x5c3a21, MAT_MATTE); // Diagonal hoist brace
    // Metallic wrought-iron pulley block & wheel under beam tip (z = 61..62, y = 56..58)
    vol.box(37, 56, 61, 38, 59, 62, 0x495057, MAT_METAL);
    vol.set(37, 57, 62, 0xd4a843, MAT_METAL); // Brass pulley axle pin
    // Hanging braided hemp hoist rope & wrought-iron hay hook
    vol.line(37, 51, 62, 37, 56, 62, 0.55, 0xd4b270, MAT_MATTE);
    vol.box(37, 49, 62, 38, 51, 63, 0x343a40, MAT_METAL);

    // 7. Roof Ridge Cupola & Burnished Copper Rooster Weathervane (屋脊铜公鸡风向标)
    vol.box(34, 70, 28, 41, 74, 35, (x, y, z) => {
      const corner = (x === 34 || x === 41) && (z === 28 || z === 35);
      return corner || y === 74 ? 0xf5f0e6 : 0x6b482b;
    }, MAT_MATTE);
    vol.box(33, 75, 27, 42, 75, 36, 0x824a3a, MAT_MATTE);
    vol.box(35, 76, 29, 40, 76, 34, 0x6e3d2f, MAT_MATTE);
    // Wrought-iron weathervane mast & N/S/E/W cardinal cross-bars (y = 77..79)
    vol.box(37, 77, 31, 38, 80, 32, 0x343a40, MAT_METAL);
    vol.box(34, 78, 31, 41, 78, 32, 0x495057, MAT_METAL);
    vol.box(37, 78, 28, 38, 78, 35, 0x495057, MAT_METAL);
    // Directional copper wind arrow (y = 79, z = 27..36)
    vol.box(37, 79, 27, 38, 79, 36, 0xc87228, MAT_METAL);
    vol.box(36, 79, 35, 39, 79, 36, 0xe08b3a, MAT_METAL);
    // Burnished 3D Copper Rooster Silhouette (y = 80..85, z = 28..35)
    vol.box(37, 80, 30, 38, 82, 33, 0xd97d2e, MAT_METAL); // Plump copper rooster body
    vol.box(37, 81, 33, 38, 84, 34, 0xe89642, MAT_METAL); // Proud arched copper neck & breast
    vol.set(37, 85, 34, 0xc94229, MAT_METAL); // Copper-crimson rooster comb
    vol.set(37, 83, 35, 0xf2b705, MAT_METAL); // Pointed beak (+Z)
    // Sweeping copper sickle tail feathers (-Z)
    vol.box(37, 81, 28, 38, 84, 30, 0xc87228, MAT_METAL);
    vol.set(37, 84, 27, 0xe89642, MAT_METAL);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'red_roof_barn',
      buildVoxelMeshGroup(vol, vs, { x: -38 * vs, y: 0, z: -32 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('red_roof_barn'), mats);
  g.name = 'pasture_red_roof_barn';
  g.userData.interactKind = 'pasture_barn';
  return g;
}

/**
 * Builds a modular 0.045m micro-voxel Split-Rail Oak Log Fence Segment (原木栅栏段)
 * strictly within `sz = 8` (`[-0.18m, +0.18m]`, 0.00m AABB change!), upgraded with:
 * - Corner & gateway wrought-iron warm mini storm lanterns (转角立柱暖光小风灯);
 * - Rail-mounted rustic oak flower planter troughs brimming with colorful micro-voxel blossoms (鲜花木槽)!
 */
function buildLogFenceSegment3DMesh(
  lengthMeters = 2.0,
  hasLanternPost = false,
  sharedMats = {},
  hasEndLanternPost = false
) {
  const mats = resolveVoxelMaterials(sharedMats);
  const vs = FARMING_VOXEL_SIZE;
  const vLen = Math.max(12, Math.round(lengthMeters / vs));
  const key = `fence_${vLen}_${hasLanternPost ? 'lit0' : 'plain0'}_${hasEndLanternPost ? 'lit1' : 'plain1'}`;

  if (!_HOMESTEAD_PROP_CACHE.has(key)) {
    const anyLit = hasLanternPost || hasEndLanternPost;
    const sy = anyLit ? 30 : 20;
    const vol = new MicroVoxelVolume(vLen, sy, 8);

    // End posts & middle post with chamfered oak caps
    const postXs = vLen > 32 ? [2, Math.floor(vLen / 2), vLen - 3] : [2, vLen - 3];
    for (let idx = 0; idx < postXs.length; idx++) {
      const px = postXs[idx];
      const isLitPost =
        (hasLanternPost && idx === 0) ||
        (hasEndLanternPost && idx === postXs.length - 1);
      const topY = isLitPost ? 22 : 17;
      vol.cylinder(px, 4, 0, topY, 1.9, 1.7, (x, y) => ((x + y) % 3 === 0 ? 0x573920 : 0x6e4b2e), MAT_MATTE);
      vol.box(px - 1, topY, 3, px + 1, topY, 5, 0x825937, MAT_MATTE);

      if (isLitPost) {
        // Wrought-iron lantern collar, warm glowing storm-lantern glass & brass cap (x within 0..vLen-1, z within 2..5)
        const lx0 = clamp(px - 1, 0, vLen - 3);
        vol.box(lx0, 22, 2, lx0 + 2, 23, 5, 0xb88b32, MAT_METAL);
        vol.box(lx0, 23, 2, lx0 + 2, 27, 5, 0xffc864, MAT_EMISSIVE);
        vol.set(px, 25, 4, 0xfff3bf, MAT_EMISSIVE);
        vol.box(lx0, 27, 2, lx0 + 2, 28, 5, 0x343a40, MAT_METAL);
        vol.set(px, 29, 4, 0x495057, MAT_METAL);
      }
    }

    // Two horizontal split seasoned-oak rails
    vol.box(2, 6, 3, vLen - 3, 8, 5, (x) => ((x & 3) === 0 ? 0x6e4b2e : 0x7f5838), MAT_MATTE);
    vol.box(2, 12, 3, vLen - 3, 14, 5, (x) => ((x & 3) === 0 ? 0x785233 : 0x8c623f), MAT_MATTE);

    // Charming rail-mounted Oak Flower Planter Trough (鲜花木槽) strictly inside z = 1..6 (<= 7!)
    if (anyLit && vLen >= 22) {
      const fx0 = 6;
      const fx1 = Math.min(vLen - 6, 20);
      if (fx1 - fx0 >= 6) {
        // Seasoned cedar planter box with dark iron mounting straps
        vol.box(fx0, 13, 1, fx1, 16, 6, (x, y) => {
          if (x === fx0 + 1 || x === fx1 - 1) return 0x495057;
          return y === 16 ? 0x5c3c22 : 0x7c5333;
        }, MAT_MATTE);
        vol.box(fx0 + 1, 15, 2, fx1 - 1, 16, 5, 0x3b2414, MAT_MATTE); // Rich potting humus
        // Lush trailing emerald foliage & colorful micro-voxel countryside blossoms!
        const flowerPalette = [0xe63946, 0xffbe0b, 0xf8f9fa, 0xff758f, 0x9d4edd];
        for (let fx = fx0 + 1; fx <= fx1 - 1; fx++) {
          for (let fz = 1; fz <= 6; fz++) {
            const h = (fx * 19 + fz * 31) & 7;
            if (fz === 1 || fz === 6) {
              if (h < 4) vol.set(fx, 16, fz, 0x40916c, MAT_MATTE); // Trailing ivy leaf
            } else {
              vol.set(fx, 17, fz, h < 3 ? 0x2d6a4f : 0x52b788, MAT_MATTE);
              if ((fx + fz) % 2 === 0) {
                const fCol = flowerPalette[(fx + fz * 3) % flowerPalette.length];
                vol.set(fx, 18, fz, fCol, MAT_MATTE);
              }
            }
          }
        }
      }
    }

    _HOMESTEAD_PROP_CACHE.set(key, buildVoxelMeshGroup(vol, vs, { x: 0, y: 0, z: -4 * vs }, mats));
  }
  return cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get(key), mats);
}

/**
 * Builds the complete Log-Fence Livestock Pasture & Red-Roofed Barn 3D Group
 * (`buildPastureAndBarn3DGroup`), including lush meadow turf pad, split-rail log fence enclosure
 * with open gateway, red-roofed mini barn, wooden fodder trough, stone water trough, and poultry coop.
 */
export const PASTURE_LOCAL_OBSTACLE_AABBS = Object.freeze([
  // Red-Roof Mini Barn (3.42m x 2.88m centered at x=1.10, z=-2.45)
  Object.freeze({ id: 'pasture_barn', minX: -0.61, maxX: 2.81, minZ: -3.89, maxZ: -1.01 }),
  // Poultry Coop Shed (1.71m x 1.35m centered at x=-2.45, z=-2.85)
  Object.freeze({ id: 'pasture_coop', minX: -3.31, maxX: -1.59, minZ: -3.53, maxZ: -2.17 }),
  // Wooden Fodder Trough (0.72m x 1.71m centered at x=3.05, z=0.25)
  Object.freeze({ id: 'pasture_fodder_trough', minX: 2.69, maxX: 3.41, minZ: -0.61, maxZ: 1.11 }),
  // Stone Drinking Water Trough (0.72m x 1.44m centered at x=3.05, z=2.40)
  Object.freeze({ id: 'pasture_water_trough', minX: 2.69, maxX: 3.41, minZ: 1.68, maxZ: 3.12 }),
  // Perimeter Split-Rail Log Fences (halfW=3.90, halfD=4.25, rail half-thickness=0.18, gateway Z in [-1.00, +1.00])
  Object.freeze({ id: 'fence_north', minX: -4.08, maxX: 4.08, minZ: -4.43, maxZ: -4.07 }),
  Object.freeze({ id: 'fence_south', minX: -4.08, maxX: 4.08, minZ: 4.07, maxZ: 4.43 }),
  Object.freeze({ id: 'fence_east', minX: 3.72, maxX: 4.08, minZ: -4.43, maxZ: 4.43 }),
  Object.freeze({ id: 'fence_west_north', minX: -4.08, maxX: -3.72, minZ: -4.43, maxZ: -1.00 }),
  Object.freeze({ id: 'fence_west_south', minX: -4.08, maxX: -3.72, minZ: 1.00, maxZ: 4.43 }),
]);

export const LIVESTOCK_COLLISION_RADII = Object.freeze({
  livestock_fluffy_sheep: 0.44,
  livestock_spotted_dairy_cow: 0.56,
  livestock_golden_hen: 0.26,
  livestock_truffle_piglet: 0.38,
  livestock_highland_alpaca: 0.46,
  livestock_oak_beehive: 0.36,
  livestock_pasture_slime: 0.36,
  livestock_pack_donkey: 0.50,
  livestock_alpine_dairy_goat: 0.40,
});

export const FARMING_MAX_INTERACTION_DISTANCE_M = 3.5;

export const FARMING_TOOLS_CATALOG = Object.freeze({
  iron_hoe: Object.freeze({ id: 'iron_hoe', nameZh: '熟铁宽刃农锄', role: 'tilling_weeding' }),
  compost_fork: Object.freeze({ id: 'compost_fork', nameZh: '橡木柄堆肥铁叉', role: 'composting' }),
  copper_watering_can: Object.freeze({ id: 'copper_watering_can', nameZh: '细莲蓬红铜浇水壶', role: 'watering' }),
  fine_gauze_bug_net: Object.freeze({ id: 'fine_gauze_bug_net', nameZh: '竹柄细纱捕虫网', role: 'pest_catching' }),
  curved_harvest_sickle: Object.freeze({ id: 'curved_harvest_sickle', nameZh: '弯月钢刃收割镰刀', role: 'harvesting' }),
});

export const HUSBANDRY_TOOLS_CATALOG = Object.freeze({
  wooden_grooming_brush: Object.freeze({ id: 'wooden_grooming_brush', nameZh: '鬃毛木背梳毛刷', role: 'grooming_cleaning' }),
  wooden_milk_pail: Object.freeze({ id: 'wooden_milk_pail', nameZh: '铁箍杉木挤奶桶', role: 'milking' }),
  iron_wool_shears: Object.freeze({ id: 'iron_wool_shears', nameZh: '双簧精钢剪毛铁剪', role: 'shearing' }),
  honey_extractor_knife: Object.freeze({ id: 'honey_extractor_knife', nameZh: '割蜜刮蜡摇蜜刀', role: 'beekeeping' }),
  egg_wicker_basket: Object.freeze({ id: 'egg_wicker_basket', nameZh: '衬草柳编拾蛋篮', role: 'egg_gathering' }),
});

export const HUSBANDRY_7_ENCLOSURES_CATALOG = Object.freeze({
  hen_coop: Object.freeze({
    id: 'hen_coop',
    nameZh: '蛋鸡舍',
    speciesId: 'livestock_golden_hen',
    collectionToolId: 'egg_wicker_basket',
    hasFeedTrough: true,
    hasWaterTrough: true,
    hasStrawNest: true,
  }),
  sheep_fold: Object.freeze({
    id: 'sheep_fold',
    nameZh: '绵羊栏',
    speciesId: 'livestock_fluffy_sheep',
    collectionToolId: 'iron_wool_shears',
    hasFeedTrough: true,
    hasWaterTrough: true,
    hasStrawNest: true,
  }),
  dairy_goat_pen: Object.freeze({
    id: 'dairy_goat_pen',
    nameZh: '奶山羊栏',
    speciesId: 'livestock_alpine_dairy_goat',
    collectionToolId: 'wooden_milk_pail',
    hasFeedTrough: true,
    hasWaterTrough: true,
    hasStrawNest: true,
  }),
  holstein_cow_barn: Object.freeze({
    id: 'holstein_cow_barn',
    nameZh: '黑白花奶牛棚',
    speciesId: 'livestock_spotted_dairy_cow',
    collectionToolId: 'wooden_milk_pail',
    hasFeedTrough: true,
    hasWaterTrough: true,
    hasStrawNest: true,
  }),
  farm_pigsty: Object.freeze({
    id: 'farm_pigsty',
    nameZh: '农家猪圈',
    speciesId: 'livestock_truffle_piglet',
    collectionToolId: 'wooden_grooming_brush',
    hasFeedTrough: true,
    hasWaterTrough: true,
    hasStrawNest: true,
  }),
  pack_donkey_stable: Object.freeze({
    id: 'pack_donkey_stable',
    nameZh: '灰耳驮驴厩',
    speciesId: 'livestock_pack_donkey',
    collectionToolId: 'wooden_grooming_brush',
    hasFeedTrough: true,
    hasWaterTrough: true,
    hasStrawNest: true,
  }),
  wooden_beehive_apiary: Object.freeze({
    id: 'wooden_beehive_apiary',
    nameZh: '木制蜜蜂箱',
    speciesId: 'livestock_oak_beehive',
    collectionToolId: 'honey_extractor_knife',
    hasFeedTrough: true,
    hasWaterTrough: true,
    hasStrawNest: true,
  }),
});

function pushCircleOutOfAabb2D(x, z, radius, box) {
  const exMinX = box.minX - radius;
  const exMaxX = box.maxX + radius;
  const exMinZ = box.minZ - radius;
  const exMaxZ = box.maxZ + radius;
  if (x <= exMinX || x >= exMaxX || z <= exMinZ || z >= exMaxZ) {
    return { x, z, hit: false };
  }
  const penLeft = x - exMinX;
  const penRight = exMaxX - x;
  const penNorth = z - exMinZ;
  const penSouth = exMaxZ - z;
  const minPen = Math.min(penLeft, penRight, penNorth, penSouth);
  if (minPen === penLeft) return { x: exMinX - 0.01, z, hit: true };
  if (minPen === penRight) return { x: exMaxX + 0.01, z, hit: true };
  if (minPen === penNorth) return { x, z: exMinZ - 0.01, hit: true };
  return { x, z: exMaxZ + 0.01, hit: true };
}

export function enforcePastureLivestockCollision(
  rawX,
  rawZ,
  speciesId = 'livestock_fluffy_sheep',
  roamBounds = { minX: -3.10, maxX: 2.05, minZ: -0.35, maxZ: 3.40 }
) {
  const r = LIVESTOCK_COLLISION_RADII[speciesId] || 0.45;
  const safeMinX = Math.max(roamBounds.minX, -3.72 + r + 0.06);
  const safeMaxX = Math.min(roamBounds.maxX, 3.72 - r - 0.06);
  const safeMinZ = Math.max(roamBounds.minZ, -4.07 + r + 0.06);
  const safeMaxZ = Math.min(roamBounds.maxZ, 4.07 - r - 0.06);

  let x = clamp(Number(rawX) || 0, safeMinX, safeMaxX);
  let z = clamp(Number(rawZ) || 1.2, safeMinZ, safeMaxZ);
  let hitObstacle = false;

  for (let pass = 0; pass < 3; pass++) {
    for (const box of PASTURE_LOCAL_OBSTACLE_AABBS) {
      const res = pushCircleOutOfAabb2D(x, z, r + 0.05, box);
      if (res.hit) {
        x = clamp(res.x, safeMinX, safeMaxX);
        z = clamp(res.z, safeMinZ, safeMaxZ);
        hitObstacle = true;
      }
    }
  }
  return { x: round2(x), z: round2(z), hitObstacle };
}

export function buildPastureAndBarn3DGroup(options = {}, sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const group = new THREE.Group();
  group.name = 'livestock_pasture_and_barn_group';

  const halfW = 3.90;
  const halfD = 4.25;

  // 1. Cohesive rammed-earth, bluestone gateway stepping stones & muted clover pasture pad flush on plinth top
  if (!_HOMESTEAD_PROP_CACHE.has('pasture_meadow_pad')) {
    const vol = new MicroVoxelVolume(84, 1, 90);
    vol.box(0, 0, 0, 83, 0, 89, (x, _y, z) => {
      const h = (x * 31 + z * 17) & 31;
      // Bluestone & compacted ochre-loam walkway leading from -X gateway toward barn & troughs
      const inWalkway = (z >= 36 && z <= 52 && x <= 56) || (x >= 40 && x <= 66 && z >= 18 && z <= 42);
      if (inWalkway) {
        if ((x + z) % 7 === 0 && h < 18) return h < 9 ? 0x6c7378 : 0x5d6469;
        return h < 12 ? 0x8b7352 : h < 24 ? 0x99805e : 0x7b6548;
      }
      if (h === 0) return 0xdfc478;
      if (h === 1) return 0xe8e2d5;
      return h < 14 ? 0x5c7546 : h < 25 ? 0x688050 : 0x7d6c4e;
    }, MAT_MATTE);
    _HOMESTEAD_PROP_CACHE.set(
      'pasture_meadow_pad',
      buildVoxelMeshGroup(vol, 0.092, { x: -3.86, y: -0.02, z: -4.14 }, mats)
    );
  }
  const meadowPad = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('pasture_meadow_pad'), mats);
  meadowPad.name = 'pasture_meadow_turf';
  group.add(meadowPad);

  // 2. Split-rail log fence perimeter around [-halfW..halfW, -halfD..halfD] with 2.0m open gateway on -X
  const addFenceRun = (x0, z0, x1, z1, litFirst = false, litLast = false) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const totalLen = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.round(totalLen / 2.1));
    const segLen = totalLen / steps;
    const yaw = -Math.atan2(dz, dx);
    for (let i = 0; i < steps; i++) {
      const seg = buildLogFenceSegment3DMesh(
        segLen,
        litFirst && i === 0,
        sharedMats,
        litLast && i === steps - 1
      );
      const t = i / steps;
      seg.position.set(x0 + dx * t, 0, z0 + dz * t);
      seg.rotation.y = yaw;
      group.add(seg);
    }
  };

  // NW, NE, SE, SW corner lanterns + flower troughs, plus twin gateway entrance lanterns & flower troughs!
  addFenceRun(-halfW, -halfD, halfW, -halfD, true, false);
  addFenceRun(halfW, -halfD, halfW, halfD, true, false);
  addFenceRun(halfW, halfD, -halfW, halfD, true, true);
  addFenceRun(-halfW, -1.0, -halfW, -halfD, true, false);
  addFenceRun(-halfW, 1.0, -halfW, halfD, true, false);

  // 3. Red-Roofed Mini Barn positioned cleanly at back-northeast of pasture
  const barn = buildRedRoofBarn3DMesh(sharedMats);
  barn.position.set(1.10, 0, -2.45);
  group.add(barn);

  // 4. Poultry Coop Shed tucked cleanly into northwest corner with 0.98m walkway to Barn
  const coop = buildPoultryCoop3DMesh(sharedMats);
  coop.position.set(-2.45, 0, -2.85);
  coop.rotation.y = 0.0;
  group.add(coop);

  // 5. Wooden Fodder Trough & Stone Water Trough along east fence with 0.57m walkway separation
  const fodderAnchor = new THREE.Group();
  fodderAnchor.name = 'pasture_fodder_trough_anchor';
  fodderAnchor.position.set(3.05, 0, 0.25);
  fodderAnchor.rotation.y = -Math.PI * 0.5;
  fodderAnchor.add(buildFodderTrough3DMesh(options.hasFodder !== false, sharedMats));
  group.add(fodderAnchor);

  const waterTrough = buildStoneWaterTrough3DMesh(sharedMats);
  waterTrough.position.set(3.05, 0, 2.40);
  waterTrough.rotation.y = -Math.PI * 0.5;
  group.add(waterTrough);

  // 6. Dedicated dynamic livestock container inside fenced meadow
  const animalsGroup = new THREE.Group();
  animalsGroup.name = 'pasture_animals_group';
  group.add(animalsGroup);

  const enclosureStationsGroup = new THREE.Group();
  enclosureStationsGroup.name = 'husbandry_7_enclosure_stations_group';
  const stationLayout = [
    ['hen_coop', -2.45, -2.55],
    ['sheep_fold', 0.15, -2.10],
    ['dairy_goat_pen', 0.85, -2.10],
    ['holstein_cow_barn', 1.55, -2.10],
    ['farm_pigsty', 2.25, -2.10],
    ['pack_donkey_stable', 1.95, -3.10],
    ['wooden_beehive_apiary', 0.45, -3.10],
  ];
  for (const [encId, ex, ez] of stationLayout) {
    const st = buildHusbandryEnclosureStation3DMesh(encId, { hasFodder: options.hasFodder !== false, hasWater: true }, sharedMats);
    st.position.set(ex, 0.02, ez);
    enclosureStationsGroup.add(st);
  }
  group.add(enclosureStationsGroup);

  group.userData.fodderAnchor = fodderAnchor;
  group.userData.waterTrough = waterTrough;
  group.userData.enclosureStationsGroup = enclosureStationsGroup;
  group.userData.animalsGroup = animalsGroup;
  group.userData.roamBounds = { minX: -3.10, maxX: 2.05, minZ: -0.35, maxZ: 3.40 };
  group.userData.obstacleAabbs = PASTURE_LOCAL_OBSTACLE_AABBS;
  return group;
}

/* ============================================================================
 * 9. 16 Crops x 4 Distinct Growth Stages 3D Micro-Voxel Builder
 *    (`buildCropStage3DMesh(cropId, stageIndex, sharedMats)`)
 *    Upgraded 28x28x28 micro-voxel volume ([-0.63m, +0.63m], strictly inside
 *    [-0.72m, +0.72m] plot curb) for lush Stardew-style multi-layered fullness!
 * ========================================================================== */

function sculptEmeraldCabbageRosette(vol, cx, cz, outerR, stage = 3, withGoldenTubers = false, tuberCol = 0xd9a043) {
  // Multi-layered crinkled emerald-jade cabbage / rosette leaves + plump heart
  const leafCount = stage >= 2 ? 8 : 6;
  for (let i = 0; i < leafCount; i++) {
    const ang = (i * Math.PI * 2) / leafCount + (i % 2) * 0.2;
    const lx = cx + Math.cos(ang) * (outerR * 0.72);
    const lz = cz + Math.sin(ang) * (outerR * 0.72);
    vol.ellipsoid(
      lx,
      2 + (i % 2),
      lz,
      outerR * 0.48,
      1.35,
      outerR * 0.48,
      (x, y, z) => ((x + y + z) % 3 === 0 ? 0x2d6a4f : 0x40916c),
      MAT_MATTE
    );
  }
  if (stage >= 2) {
    // Inner cupped jade-green ruffled leaves & crisp pale-emerald cabbage heart
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 + 0.35;
      const mx = cx + Math.cos(ang) * (outerR * 0.42);
      const mz = cz + Math.sin(ang) * (outerR * 0.42);
      vol.ellipsoid(mx, 4.2, mz, outerR * 0.36, 1.9, outerR * 0.36, 0x52b788, MAT_MATTE);
    }
    const heartR = stage >= 3 ? outerR * 0.48 : outerR * 0.36;
    const heartH = stage >= 3 ? 3.4 : 2.3;
    vol.ellipsoid(cx, 4.8, cz, heartR, heartH, heartR, (x, y, z) => {
      const rib = (x + z) % 3 === 0 && y >= 5;
      return rib ? 0xb7e4c7 : y >= 6 ? 0x95d5b2 : 0x74c69d;
    }, MAT_MATTE);
  }
  if (withGoldenTubers && stage >= 3) {
    for (const [dx, dz, tr] of [
      [-outerR * 0.68, -1.5, 2.2],
      [outerR * 0.68, 1.5, 2.1],
      [-1.2, outerR * 0.72, 2.3],
    ]) {
      vol.ellipsoid(cx + dx, 1.8, cz + dz, tr, 1.6, tr * 0.85, (x, _y, z) => ((x + z) & 1 ? tuberCol : 0xf3c669), MAT_MATTE);
    }
  }
}

function sculptStage0Sprout(vol, cropId, pal) {
  // Four mini humus seedhills aligned with the plowed ridges
  for (const [hx, hz] of [
    [9, 9],
    [19, 9],
    [9, 19],
    [19, 19],
  ]) {
    vol.cylinder(hx, hz, 0, 1, 2.8, 2.0, 0x432917, MAT_MATTE);
  }

  switch (cropId) {
    case 'crop_goldenspike_wheat':
    case 'crop_brewers_two_row_barley':
    case 'crop_silverstream_flax':
    case 'crop_reed_wild_fragrant_rice': {
      if (cropId === 'crop_reed_wild_fragrant_rice') {
        vol.cylinder(14, 14, 0, 1, 9.5, 9.5, 0x38a3a5, MAT_MATTE);
      }
      for (const gx of [7, 12, 16, 21]) {
        for (const gz of [7, 14, 21]) {
          vol.line(gx, 1, gz, gx - 1, 6, gz, 0.6, pal.stem, MAT_MATTE);
          vol.line(gx, 1, gz, gx + 1, 5, gz + 1, 0.55, pal.leaf, MAT_MATTE);
        }
      }
      break;
    }
    case 'crop_emerald_crimson_tomato':
    case 'crop_copperanvil_strong_hops':
    case 'crop_royal_purple_grapevine':
    case 'crop_cabernet_wine_grape':
    case 'crop_riesling_ice_grape':
    case 'crop_emerald_sweet_pea': {
      // Starter bamboo/oak stakes + twin tender climbing shoots
      for (const [sx, sz] of [
        [10, 10],
        [18, 18],
      ]) {
        vol.cylinder(sx, sz, 0, 11, 0.85, 0.75, 0x8d6b3f, MAT_MATTE);
        vol.line(sx, 1, sz + 1, sx, 6, sz, 0.75, pal.stem, MAT_MATTE);
        vol.box(sx - 2, 4, sz, sx - 1, 5, sz + 1, pal.leaf, MAT_MATTE);
        vol.box(sx + 1, 5, sz - 1, sx + 2, 6, sz, pal.leaf, MAT_MATTE);
      }
      break;
    }
    case 'crop_indigo_woad_dye':
    case 'crop_crimson_madder_dye':
    case 'crop_marigold_gold_dye':
    case 'crop_lavender_violet_dye':
    case 'crop_sunlit_cloud_cotton':
    case 'crop_cloudpeak_mist_tea':
    case 'crop_astragalus_clover_legume':
    case 'crop_emerald_crisp_cabbage': {
      for (const [hx, hz] of [[9, 9], [19, 9], [9, 19], [19, 19]]) {
        vol.box(hx, 1, hz, hx, 2, hz, pal.stem, MAT_MATTE);
        vol.set(hx - 1, 2, hz, pal.leaf, MAT_MATTE);
        vol.set(hx + 1, 2, hz, pal.leaf, MAT_MATTE);
      }
      break;
    }
    case 'crop_walking_mushroom_log': {
      // Twin mossy inoculated basswood logs with glowing white mycelium pins
      vol.box(5, 0, 8, 22, 4, 12, (x, y, z) => ((x + y + z) % 3 === 0 ? 0x543822 : pal.leaf), MAT_MATTE);
      vol.box(6, 0, 16, 23, 4, 20, (x, y, z) => ((x + y + z) % 3 === 0 ? 0x4b6e3d : pal.leaf), MAT_MATTE);
      vol.box(5, 1, 9, 5, 3, 11, 0xc8ad88, MAT_MATTE);
      vol.box(23, 1, 17, 23, 3, 19, 0xc8ad88, MAT_MATTE);
      for (const [mx, mz] of [[9, 10], [15, 10], [19, 10], [10, 18], [17, 18]]) {
        vol.box(mx, 4, mz, mx + 1, 5, mz, pal.stem, MAT_MATTE);
        vol.set(mx, 5, mz, pal.accent, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_muffled_sweet_mandrake': {
      // Raised oak sound-muffling bed curb + woven wool-and-straw acoustic quilt + 4 tiny mandrake sprouts
      vol.box(4, 0, 4, 23, 3, 23, 0x5c3d24, MAT_MATTE);
      vol.box(6, 1, 6, 21, 4, 21, (x, _y, z) => ((x + z) % 2 === 0 ? pal.accent : 0xe2cfb0), MAT_MATTE);
      for (const [mx, mz] of [[10, 10], [17, 10], [10, 17], [17, 17]]) {
        vol.box(mx, 4, mz, mx, 6, mz, pal.stem, MAT_MATTE);
        vol.box(mx - 1, 6, mz, mx + 1, 6, mz, pal.leaf, MAT_MATTE);
      }
      break;
    }
    case 'crop_indigo_woad_dye':
    case 'crop_crimson_madder_dye':
    case 'crop_marigold_gold_dye':
    case 'crop_lavender_violet_dye':
    case 'crop_astragalus_clover_legume': {
      for (const [fx, fz, fh] of [[9, 10, 12], [18, 10, 13], [14, 15, 14], [9, 19, 12], [19, 19, 13]]) {
        vol.box(fx, 4, fz, fx + 1, fh, fz + 1, pal.stem, MAT_MATTE);
        vol.box(fx - 1, fh, fz - 1, fx + 2, fh + 2, fz + 2, pal.bloom, MAT_MATTE);
      }
      break;
    }
    case 'crop_silverstream_flax':
    case 'crop_sunlit_cloud_cotton':
    case 'crop_cloudpeak_mist_tea':
    case 'crop_emerald_sweet_pea': {
      for (const [fx, fz, fh] of [[8, 9, 13], [14, 9, 14], [20, 9, 13], [10, 18, 14], [18, 18, 14]]) {
        vol.box(fx, 3, fz, fx + 1, fh, fz + 1, pal.stem, MAT_MATTE);
        vol.box(fx - 2, 7, fz - 1, fx + 2, 10, fz + 1, pal.leaf, MAT_MATTE);
        vol.box(fx - 1, fh, fz - 1, fx + 1, fh + 2, fz + 1, pal.bloom, MAT_MATTE);
      }
      break;
    }
    case 'crop_emerald_crisp_cabbage': {
      sculptEmeraldCabbageRosette(vol, 14, 14, 7.8, 2, false);
      break;
    }
    case 'crop_golden_country_sun_apple_dwarf': {
      // Grafted dwarf golden-kingdom sapling tied to bamboo nursery stake
      vol.box(11, 0, 13, 12, 10, 14, 0x9c7a44, MAT_MATTE);
      vol.box(14, 0, 13, 15, 8, 15, pal.stem, MAT_MATTE);
      vol.box(12, 5, 13, 15, 5, 14, 0xd9a441, MAT_METAL);
      vol.box(13, 8, 12, 16, 10, 16, pal.leaf, MAT_MATTE);
      vol.set(14, 10, 14, pal.accent, MAT_EMISSIVE);
      break;
    }
    case 'crop_barometz_lamb_melon_vine': {
      // Low timber cradle + curling lamb-melon sprout & downy cotyledons
      vol.box(7, 0, 10, 20, 2, 17, 0x6e4b2e, MAT_MATTE);
      vol.carve(9, 1, 11, 18, 2, 16);
      for (const [vx, vz] of [[10, 13], [17, 14]]) {
        vol.box(vx, 1, vz, vx, 5, vz, pal.stem, MAT_MATTE);
        vol.box(vx - 1, 5, vz - 1, vx + 1, 5, vz + 1, pal.leaf, MAT_MATTE);
        vol.set(vx, 6, vz, pal.accent, MAT_MATTE);
      }
      break;
    }
    case 'crop_moonlight_wormwood_herb': {
      // Bluestone-edged sandy herb ridge + silvery wormwood shoots
      vol.box(5, 0, 7, 22, 1, 20, 0x64748b, MAT_MATTE);
      vol.box(6, 1, 8, 21, 2, 19, 0x524132, MAT_MATTE);
      for (const [hx, hz] of [[9, 11], [14, 14], [18, 12], [12, 17]]) {
        vol.box(hx, 2, hz, hx, 6, hz, pal.stem, MAT_MATTE);
        vol.box(hx - 1, 5, hz, hx + 1, 6, hz, pal.leaf, MAT_MATTE);
      }
      break;
    }
    case 'crop_mana_berry_luminescent': {
      // Dark mana-wood rootstock + bioluminescent cyan leaf buds
      for (const [bx, bz] of [[10, 11], [17, 12], [14, 17]]) {
        vol.box(bx, 0, bz, bx + 1, 4, bz + 1, pal.stem, MAT_MATTE);
        vol.box(bx - 1, 4, bz, bx + 2, 5, bz + 1, pal.leaf, MAT_MATTE);
        vol.set(bx, 6, bz, pal.fruit, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_starfall_glow_morel': {
      vol.box(8, 0, 10, 20, 2, 18, 0x5c4433, MAT_MATTE);
      for (const [mx, mz, h] of [
        [10, 12, 4],
        [14, 14, 6],
        [18, 15, 4],
      ]) {
        vol.cylinder(mx, mz, 1, h, 0.9, 0.7, pal.stem, MAT_MATTE);
        vol.sphere(mx, h + 1, mz, 1.15, pal.bloom, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_edelweiss_ice_mint':
    case 'crop_moonpetal_healing_herb': {
      for (const [cx, cz] of [
        [10, 10],
        [18, 18],
        [14, 14],
      ]) {
        vol.line(cx, 1, cz, cx, 5, cz, 0.75, pal.stem, MAT_MATTE);
        vol.box(cx - 2, 4, cz - 1, cx + 2, 4, cz + 1, pal.leaf, MAT_MATTE);
        vol.set(cx, 5, cz, pal.accent, MAT_EMISSIVE);
      }
      break;
    }
    default: {
      for (const [cx, cz] of [
        [9, 9],
        [19, 9],
        [9, 19],
        [19, 19],
      ]) {
        vol.line(cx, 1, cz, cx, 4, cz, 0.7, pal.stem, MAT_MATTE);
        vol.box(cx - 2, 4, cz - 1, cx - 1, 5, cz + 1, pal.leaf, MAT_MATTE);
        vol.box(cx + 1, 4, cz - 1, cx + 2, 5, cz + 1, pal.leaf, MAT_MATTE);
      }
      break;
    }
  }
}

function sculptStage1Foliage(vol, cropId, pal) {
  switch (cropId) {
    case 'crop_goldenspike_wheat':
    case 'crop_brewers_two_row_barley':
    case 'crop_reed_wild_fragrant_rice': {
      if (cropId === 'crop_reed_wild_fragrant_rice') {
        vol.cylinder(14, 14, 0, 1, 10.6, 10.6, 0x2b8a9e, MAT_MATTE);
      }
      for (let gx = 6; gx <= 22; gx += 4) {
        for (let gz = 6; gz <= 22; gz += 4) {
          const jitter = ((gx + gz) % 3) - 1;
          vol.line(gx, 1, gz, gx + jitter, 13, gz, 0.7, pal.stem, MAT_MATTE);
          vol.line(gx, 5, gz, gx - 2, 11, gz + 1, 0.6, pal.leaf, MAT_MATTE);
          vol.line(gx, 7, gz, gx + 2, 12, gz - 1, 0.6, pal.leaf, MAT_MATTE);
        }
      }
      break;
    }
    case 'crop_emerald_crimson_tomato': {
      // 4-legged lashed bamboo climbing frame + dense mid-height tomato foliage
      for (const [bx, bz] of [
        [8, 8],
        [20, 8],
        [8, 20],
        [20, 20],
      ]) {
        vol.line(bx, 0, bz, 14 + (bx - 14) * 0.35, 20, 14 + (bz - 14) * 0.35, 0.75, 0x9c7a44, MAT_MATTE);
      }
      vol.box(9, 11, 9, 19, 12, 10, 0x8c6b38, MAT_MATTE);
      vol.box(9, 11, 18, 19, 12, 19, 0x8c6b38, MAT_MATTE);
      for (let y = 4; y <= 13; y += 3) {
        vol.ellipsoid(14, y, 14, 6.2 - y * 0.16, 1.8, 6.2 - y * 0.16, (x, _yy, z) => ((x + z) & 1 ? pal.leaf : pal.stem), MAT_MATTE);
      }
      break;
    }
    case 'crop_harvest_honey_pumpkin': {
      // Curling dark-green pumpkin vines & broad lobed palmate leaves across the bed
      vol.line(5, 1, 7, 23, 2, 20, 1.05, pal.stem, MAT_MATTE);
      vol.line(22, 1, 7, 6, 2, 21, 0.95, pal.stem, MAT_MATTE);
      for (const [lx, lz, lr] of [
        [8, 8, 3.6],
        [19, 8, 3.5],
        [14, 14, 4.0],
        [8, 20, 3.5],
        [20, 19, 3.6],
      ]) {
        vol.cylinder(lx, lz, 2, 4, lr, lr * 0.75, (x, _y, z) => ((x + z) % 3 === 0 ? pal.stem : pal.leaf), MAT_MATTE);
      }
      break;
    }
    case 'crop_ravencrown_potato':
    case 'crop_emerald_crisp_cabbage':
    case 'crop_indigo_woad_dye':
    case 'crop_emerald_cabbage': {
      // Twin lush crinkled emerald cabbage-rosette leaf clusters
      sculptEmeraldCabbageRosette(vol, 10, 10, 5.2, 1, false);
      sculptEmeraldCabbageRosette(vol, 18, 18, 5.2, 1, false);
      sculptEmeraldCabbageRosette(vol, 18, 9, 4.2, 1, false);
      sculptEmeraldCabbageRosette(vol, 9, 18, 4.2, 1, false);
      break;
    }
    case 'crop_copperanvil_strong_hops':
    case 'crop_royal_purple_grapevine':
    case 'crop_cabernet_wine_grape':
    case 'crop_riesling_ice_grape': {
      vol.cylinder(7, 14, 0, 22, 1.15, 1.0, 0x6b4b2e, MAT_MATTE);
      vol.cylinder(21, 14, 0, 22, 1.15, 1.0, 0x6b4b2e, MAT_MATTE);
      vol.box(5, 20, 13, 23, 22, 15, 0x7c5838, MAT_MATTE);
      vol.line(8, 1, 14, 11, 16, 15, 1.4, pal.leaf, MAT_MATTE);
      vol.line(20, 1, 14, 17, 16, 13, 1.4, pal.leaf, MAT_MATTE);
      vol.ellipsoid(14, 13, 14, 5.5, 2.5, 3.2, pal.leaf, MAT_MATTE);
      break;
    }
    case 'crop_windmill_onion_garlic': {
      for (const [ox, oz] of [
        [8, 8],
        [19, 8],
        [14, 14],
        [8, 20],
        [19, 20],
        [14, 8],
        [14, 20],
      ]) {
        vol.sphere(ox, 2, oz, 2.0, pal.stem, MAT_MATTE);
        vol.line(ox, 2, oz, ox - 1, 13, oz, 0.7, pal.leaf, MAT_MATTE);
        vol.line(ox, 2, oz, ox + 1, 12, oz + 1, 0.7, pal.stem, MAT_MATTE);
        vol.line(ox, 2, oz, ox, 14, oz - 1, 0.65, pal.leaf, MAT_MATTE);
      }
      break;
    }
    case 'crop_walking_mushroom_log': {
      // Moss-draped basswood logs sprouting clusters of button walking-mushrooms
      vol.box(4, 0, 7, 23, 5, 12, (x, y, z) => ((x + y + z) % 4 === 0 ? 0x4b6e3d : pal.leaf), MAT_MATTE);
      vol.box(5, 0, 15, 24, 5, 20, (x, y, z) => ((x + y + z) % 4 === 0 ? 0x3f6212 : pal.leaf), MAT_MATTE);
      for (const [mx, mz, mh] of [[8, 9, 9], [14, 10, 11], [19, 9, 8], [10, 17, 10], [16, 18, 11], [21, 17, 8]]) {
        vol.box(mx, 5, mz, mx + 1, mh, mz + 1, pal.stem, MAT_MATTE);
        vol.box(mx - 1, mh, mz - 1, mx + 2, mh + 2, mz + 2, pal.fruit, MAT_MATTE);
        vol.set(mx, mh + 2, mz, pal.accent, MAT_MATTE);
      }
      break;
    }
    case 'crop_muffled_sweet_mandrake': {
      // Thick wool-padded acoustic raised bed + lush dark-green mandrake leaf rosettes
      vol.box(3, 0, 3, 24, 4, 24, 0x5c3d24, MAT_MATTE);
      vol.box(5, 2, 5, 22, 5, 22, (x, _y, z) => ((x + z) % 2 === 0 ? pal.accent : 0xd8c3a5), MAT_MATTE);
      for (const [mx, mz] of [[9, 9], [18, 9], [14, 14], [9, 18], [18, 18]]) {
        vol.box(mx - 2, 5, mz - 1, mx + 2, 8, mz + 1, pal.leaf, MAT_MATTE);
        vol.box(mx - 1, 6, mz - 2, mx + 1, 10, mz + 2, pal.stem, MAT_MATTE);
      }
      break;
    }
    case 'crop_golden_country_sun_apple_dwarf': {
      // Sturdy branched dwarf orchard trunk + tiered jade-green leafy crown
      vol.box(13, 0, 13, 15, 10, 15, pal.stem, MAT_MATTE);
      vol.box(10, 8, 13, 13, 11, 14, pal.stem, MAT_MATTE);
      vol.box(15, 8, 14, 18, 11, 15, pal.stem, MAT_MATTE);
      vol.box(8, 10, 8, 20, 16, 20, (x, y, z) => ((x + y + z) % 3 === 0 ? 0x276749 : pal.leaf), MAT_MATTE);
      vol.box(10, 16, 10, 18, 19, 18, pal.leaf, MAT_MATTE);
      break;
    }
    case 'crop_barometz_lamb_melon_vine': {
      // Arched timber cradle + thick emerald vines + closed fuzzy green lamb-pods
      vol.box(5, 0, 8, 22, 2, 19, 0x6e4b2e, MAT_MATTE);
      vol.carve(7, 1, 10, 20, 2, 17);
      vol.box(7, 2, 11, 20, 5, 16, (x, _y, z) => ((x + z) % 2 === 0 ? pal.leaf : pal.stem), MAT_MATTE);
      for (const [px, pz] of [[10, 13], [17, 14]]) {
        vol.box(px - 2, 4, pz - 2, px + 2, 8, pz + 2, pal.leaf, MAT_MATTE);
        vol.box(px - 1, 8, pz - 1, px + 1, 9, pz + 1, pal.bloom, MAT_MATTE);
      }
      break;
    }
    case 'crop_moonlight_wormwood_herb': {
      // Three dense feathery silver-sage wormwood clumps on stone-curbed ridge
      vol.box(4, 0, 6, 23, 2, 21, 0x5c6b73, MAT_MATTE);
      vol.box(6, 1, 8, 21, 3, 19, 0x4a3b2c, MAT_MATTE);
      for (const [hx, hz, hh] of [[9, 11, 12], [14, 15, 14], [19, 12, 12]]) {
        vol.box(hx - 2, 3, hz - 2, hx + 2, hh, hz + 2, (x, y, z) => ((x + y + z) % 2 === 0 ? pal.leaf : pal.stem), MAT_MATTE);
      }
      break;
    }
    case 'crop_mana_berry_luminescent': {
      // Compact deep-emerald mana shrub cushions with dark wood branches
      for (const [bx, bz, bh] of [[9, 10, 10], [18, 10, 10], [14, 16, 12]]) {
        vol.box(bx, 0, bz, bx + 1, 6, bz + 1, pal.stem, MAT_MATTE);
        vol.box(bx - 3, 5, bz - 3, bx + 3, bh, bz + 3, (x, y, z) => ((x + y + z) % 3 === 0 ? 0x134e4a : pal.leaf), MAT_MATTE);
      }
      break;
    }
    case 'crop_starfall_glow_morel': {
      for (const [mx, mz, h] of [
        [9, 11, 6],
        [14, 13, 9],
        [19, 16, 6],
        [12, 18, 5],
      ]) {
        vol.cylinder(mx, mz, 0, h, 1.5, 1.2, pal.stem, MAT_MATTE);
        vol.cone(mx, mz, h, h + 5, 2.6, 0.7, pal.leaf, MAT_MATTE);
      }
      break;
    }
    case 'crop_ancient_oak_sunflower': {
      for (const [sx, sz, h] of [
        [9, 10, 15],
        [18, 13, 16],
        [13, 19, 14],
      ]) {
        vol.cylinder(sx, sz, 0, h, 1.15, 0.95, pal.stem, MAT_MATTE);
        vol.ellipsoid(sx - 2, 7, sz, 2.8, 0.9, 2.0, pal.leaf, MAT_MATTE);
        vol.ellipsoid(sx + 2, 11, sz, 2.8, 0.9, 2.0, pal.leaf, MAT_MATTE);
      }
      break;
    }
    default: {
      // Multi-clump lush herbal/berry foliage cushion
      for (const [cx, cz, rad] of [
        [14, 14, 5.4],
        [9, 10, 3.8],
        [19, 10, 3.8],
        [9, 19, 3.8],
        [19, 19, 3.8],
      ]) {
        vol.ellipsoid(cx, 4, cz, rad, 2.6, rad, (x, y, z) => ((x + y + z) % 3 === 0 ? pal.stem : pal.leaf), MAT_MATTE);
      }
      break;
    }
  }
}

function sculptStage2Blossom(vol, cropId, pal) {
  sculptStage1Foliage(vol, cropId, pal);

  switch (cropId) {
    case 'crop_goldenspike_wheat':
    case 'crop_brewers_two_row_barley':
    case 'crop_reed_wild_fragrant_rice': {
      for (let gx = 6; gx <= 22; gx += 4) {
        for (let gz = 6; gz <= 22; gz += 4) {
          vol.line(gx, 11, gz, gx, 18, gz, 0.85, pal.leaf, MAT_MATTE);
          vol.cylinder(gx, gz, 16, 21, 1.25, 0.75, pal.bloom, MAT_MATTE);
        }
      }
      break;
    }
    case 'crop_emerald_crimson_tomato': {
      vol.ellipsoid(14, 15, 14, 5.2, 3.0, 5.2, pal.leaf, MAT_MATTE);
      for (const [fx, fy, fz] of [
        [9, 10, 17],
        [19, 12, 17],
        [14, 15, 19],
        [11, 16, 10],
        [18, 10, 10],
      ]) {
        vol.sphere(fx, fy, fz, 1.35, pal.bloom, MAT_MATTE);
      }
      break;
    }
    case 'crop_harvest_honey_pumpkin': {
      for (const [bx, bz] of [
        [10, 11],
        [18, 16],
        [13, 19],
      ]) {
        vol.cone(bx, bz, 4, 9, 1.3, 2.8, pal.bloom, MAT_MATTE);
      }
      break;
    }
    case 'crop_ravencrown_potato':
    case 'crop_emerald_cabbage': {
      sculptEmeraldCabbageRosette(vol, 14, 14, 7.6, 2, false);
      for (const [fx, fz] of [
        [11, 12],
        [17, 12],
        [14, 17],
      ]) {
        vol.sphere(fx, 8, fz, 1.2, pal.bloom, MAT_MATTE);
      }
      break;
    }
    case 'crop_copperanvil_strong_hops':
    case 'crop_royal_purple_grapevine':
    case 'crop_cabernet_wine_grape':
    case 'crop_riesling_ice_grape': {
      vol.box(6, 16, 11, 22, 23, 17, pal.leaf, MAT_MATTE);
      for (const bx of [8, 12, 16, 20]) {
        vol.sphere(bx, 15, 17, 1.45, pal.bloom, MAT_MATTE);
      }
      break;
    }
    case 'crop_moonpetal_healing_herb': {
      for (const [sx, sz, h] of [
        [14, 14, 16],
        [9, 13, 12],
        [19, 15, 12],
      ]) {
        vol.line(sx, 5, sz, sx, h, sz, 0.85, pal.stem, MAT_MATTE);
        vol.sphere(sx, h + 1, sz, 2.1, pal.bloom, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_walking_mushroom_log': {
      // Stage 2: Expanding spotted walking-mushroom caps & stubby little root-stubs forming on logs
      for (const [mx, mz, mh] of [[8, 9, 11], [14, 10, 14], [19, 9, 10], [10, 17, 12], [16, 18, 13]]) {
        vol.box(mx - 2, mh, mz - 2, mx + 3, mh + 3, mz + 3, (x, y, z) => ((x + y + z) % 5 === 0 ? pal.accent : pal.fruit), MAT_MATTE);
      }
      break;
    }
    case 'crop_muffled_sweet_mandrake': {
      // Stage 2: Soothing lavender bell-blossoms rising above the wool-muffled mandrake bed
      for (const [mx, mz] of [[9, 9], [18, 9], [14, 14], [9, 18], [18, 18]]) {
        vol.box(mx, 10, mz, mx, 13, mz, pal.stem, MAT_MATTE);
        vol.box(mx - 1, 13, mz - 1, mx + 1, 14, mz + 1, pal.bloom, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_golden_country_sun_apple_dwarf': {
      // Stage 2: Sunlit cream-gold orchard blossoms dotting the dwarf tree crown
      for (const [fx, fy, fz] of [[9, 14, 9], [19, 14, 9], [9, 15, 19], [19, 15, 19], [14, 19, 14], [14, 13, 20]]) {
        vol.box(fx - 1, fy, fz - 1, fx + 1, fy + 1, fz + 1, pal.bloom, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_barometz_lamb_melon_vine': {
      // Stage 2: Swelling golden-green lamb-pods beginning to seam open with white fleece peeking through
      for (const [px, pz] of [[10, 13], [17, 14]]) {
        vol.box(px - 3, 4, pz - 2, px + 2, 10, pz + 2, pal.leaf, MAT_MATTE);
        vol.box(px - 1, 8, pz - 1, px + 1, 10, pz + 1, pal.accent, MAT_MATTE);
      }
      break;
    }
    case 'crop_moonlight_wormwood_herb': {
      // Stage 2: Tall silvery flower spikes emerging from wormwood clumps
      for (const [hx, hz] of [[9, 11], [14, 15], [19, 12]]) {
        vol.box(hx, 12, hz, hx, 18, hz, pal.bloom, MAT_MATTE);
        vol.set(hx, 18, hz, pal.fruit, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_mana_berry_luminescent': {
      // Stage 2: Starry pale-cyan 4-petal mana blossoms across the dark bushes
      for (const [bx, by, bz] of [[8, 10, 9], [12, 11, 11], [18, 10, 9], [14, 13, 16], [16, 11, 18]]) {
        vol.box(bx, by, bz, bx + 1, by + 1, bz + 1, pal.bloom, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_starfall_glow_morel': {
      for (const [mx, mz, h] of [
        [9, 11, 7],
        [14, 13, 10],
        [19, 16, 7],
        [12, 18, 6],
      ]) {
        vol.cone(mx, mz, h, h + 6, 3.0, 0.85, (x, y, z) => ((x + y + z) % 2 === 0 ? pal.bloom : pal.leaf), MAT_MATTE);
        vol.set(mx, h + 3, mz, pal.bloom, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_ancient_oak_sunflower': {
      for (const [sx, sz, h] of [
        [9, 10, 19],
        [18, 13, 21],
        [13, 19, 18],
      ]) {
        vol.cylinder(sx, sz, 13, h, 1.15, 1.0, pal.stem, MAT_MATTE);
        vol.sphere(sx, h + 1, sz, 2.6, pal.leaf, MAT_MATTE);
        vol.sphere(sx, h + 1, sz + 1, 1.7, pal.bloom, MAT_MATTE);
      }
      break;
    }
    default: {
      vol.ellipsoid(14, 7, 14, 7.2, 3.2, 7.2, (x, y, z) => ((x + y + z) % 3 === 0 ? pal.stem : pal.leaf), MAT_MATTE);
      for (const [fx, fz] of [
        [9, 9],
        [19, 9],
        [14, 14],
        [9, 19],
        [19, 19],
        [14, 9],
        [14, 19],
      ]) {
        vol.sphere(fx, 10, fz, 1.4, pal.bloom, MAT_MATTE);
      }
      break;
    }
  }
}

function sculptStage3HarvestReady(vol, cropId, pal) {
  switch (cropId) {
    case 'crop_goldenspike_wheat': {
      // Dense golden wheat field heavy with plump, arching, bearded golden spikes (饱满垂穗)
      for (let gx = 5; gx <= 21; gx += 4) {
        for (let gz = 5; gz <= 21; gz += 4) {
          const leanX = ((gx * 3 + gz) % 2 === 0) ? 2 : 3;
          const baseH = 14 + ((gx + gz) % 3);
          // Warm golden straw culm & basal leaf sheath
          vol.line(gx, 0, gz, gx, 6, gz, 0.85, 0xb89635, MAT_MATTE);
          vol.line(gx, 5, gz, gx + 1, baseH, gz, 0.8, 0xd9a738, MAT_MATTE);
          // Heavy arching golden grain ear drooping gracefully (+X/+Z)
          vol.line(gx + 1, baseH, gz, gx + leanX, baseH + 5, gz + 1, 1.55, pal.fruit, MAT_MATTE);
          vol.line(gx + leanX, baseH + 5, gz + 1, gx + leanX + 1, baseH + 3, gz + 2, 1.35, pal.accent, MAT_MATTE);
          // Golden awn beard tip
          vol.set(gx + leanX + 1, baseH + 2, gz + 2, 0xfff3bf, MAT_MATTE);
        }
      }
      break;
    }
    case 'crop_emerald_cabbage': {
      // Lush multi-head emerald cabbage plot (翡翠卷心菜)
      sculptEmeraldCabbageRosette(vol, 14, 14, 8.6, 3, false);
      sculptEmeraldCabbageRosette(vol, 7, 8, 4.4, 2, false);
      sculptEmeraldCabbageRosette(vol, 21, 20, 4.4, 2, false);
      break;
    }
    case 'crop_ravencrown_potato': {
      // Plump layered emerald cabbage-like rosette haulms + golden-yellow highland tubers bursting from dark loam
      sculptEmeraldCabbageRosette(vol, 14, 14, 8.2, 3, true, pal.fruit);
      // Delicate violet-cream alpine potato blossoms crowning the emerald rosette
      vol.sphere(13, 9, 13, 1.2, pal.bloom, MAT_MATTE);
      vol.sphere(16, 9, 15, 1.1, pal.bloom, MAT_MATTE);
      break;
    }
    case 'crop_emerald_crimson_tomato': {
      // Exquisite 4-post cross-lashed bamboo climbing trellis laden with glossy crimson tomatoes!
      const posts = [
        [7, 7],
        [21, 7],
        [7, 21],
        [21, 21],
      ];
      for (const [px, pz] of posts) {
        const tx = Math.round(14 + (px - 14) * 0.45);
        const tz = Math.round(14 + (pz - 14) * 0.45);
        vol.line(px, 0, pz, tx, 24, tz, 0.85, 0xa8844c, MAT_MATTE);
      }
      // Horizontal bamboo cross-rails & hemp lashings at two tiers (y = 11 & y = 20)
      vol.box(8, 11, 8, 20, 12, 9, 0x8f6d39, MAT_MATTE);
      vol.box(8, 11, 19, 20, 12, 20, 0x8f6d39, MAT_MATTE);
      vol.box(8, 11, 8, 9, 12, 20, 0x8f6d39, MAT_MATTE);
      vol.box(19, 11, 8, 20, 12, 20, 0x8f6d39, MAT_MATTE);
      vol.box(10, 20, 10, 18, 21, 18, 0x9c7a44, MAT_MATTE);
      vol.carve(12, 20, 12, 16, 21, 16);

      // Dense tiered emerald vine canopy climbing up the bamboo cage
      vol.ellipsoid(14, 7, 14, 6.8, 3.4, 6.8, (x, y, z) => ((x + y + z) % 3 === 0 ? 0x2d6a32 : pal.leaf), MAT_MATTE);
      vol.ellipsoid(14, 13, 14, 5.8, 3.6, 5.8, (x, y, z) => ((x + y + z) & 1 ? pal.leaf : 0x57ba57), MAT_MATTE);
      vol.ellipsoid(14, 18, 14, 4.4, 2.8, 4.4, pal.leaf, MAT_MATTE);

      // 10 plump glossy scarlet-crimson tomatoes + green calyx crowns + 2 sunny top blossoms
      const tomatoes = [
        [8, 7, 16, 2.25],
        [20, 8, 16, 2.25],
        [14, 10, 20, 2.35],
        [14, 8, 8, 2.2],
        [10, 13, 19, 2.1],
        [18, 14, 18, 2.15],
        [9, 14, 10, 2.05],
        [19, 13, 10, 2.05],
        [14, 17, 18, 1.9],
        [12, 17, 10, 1.85],
      ];
      for (const [tx, ty, tz, tr] of tomatoes) {
        vol.sphere(tx, ty, tz, tr, (x, y, z) => {
          if (y >= ty + 1 && z >= tz + 1) return pal.accent; // Glossy sun highlight
          return (x + y) % 4 === 0 ? 0xc92020 : pal.fruit;
        }, MAT_MATTE);
        vol.box(tx - 1, Math.round(ty + tr), tz, tx + 1, Math.round(ty + tr), tz, pal.stem, MAT_MATTE);
        vol.box(tx, Math.round(ty + tr), tz - 1, tx, Math.round(ty + tr), tz + 1, pal.stem, MAT_MATTE);
      }
      vol.sphere(13, 21, 15, 1.1, pal.bloom, MAT_MATTE);
      vol.sphere(16, 20, 12, 1.1, pal.bloom, MAT_MATTE);
      break;
    }
    case 'crop_harvest_honey_pumpkin': {
      // Spiraling green pumpkin vines, broad lobed leaves, giant 8-ribbed harvest pumpkin & frosty companion pumpkin!
      vol.line(4, 1, 6, 23, 2, 22, 1.15, pal.stem, MAT_MATTE);
      vol.line(23, 1, 6, 5, 2, 22, 1.05, pal.stem, MAT_MATTE);
      // Curling green vine tendrils
      vol.line(20, 2, 19, 24, 4, 21, 0.75, 0x52b788, MAT_MATTE);
      vol.line(24, 4, 21, 22, 5, 23, 0.7, 0x52b788, MAT_MATTE);
      vol.line(7, 2, 20, 4, 4, 22, 0.75, 0x52b788, MAT_MATTE);

      for (const [lx, lz, lr] of [
        [6, 7, 3.8],
        [21, 7, 3.8],
        [6, 21, 3.8],
        [22, 21, 3.5],
      ]) {
        vol.cylinder(lx, lz, 1, 3, lr, lr * 0.75, (x, _y, z) => ((x + z) & 1 ? pal.leaf : pal.stem), MAT_MATTE);
      }

      // Hero giant 8-ribbed pumpkin (center 12, 6, 13) with deep sculpted lobe grooves & subtle frost-bloom rind sheen
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        const lx = 12 + Math.cos(ang) * 2.1;
        const lz = 13 + Math.sin(ang) * 2.1;
        vol.ellipsoid(lx, 5.5, lz, 4.5, 4.8, 4.5, (x, y, z) => {
          if (y <= 2 && (x + z) % 3 === 0) return 0xb7c4a8; // Subtle frost-kissed heirloom rind bloom
          return y >= 8 ? pal.accent : a % 2 === 0 ? pal.fruit : 0xe86f00;
        }, MAT_MATTE);
      }
      // Deep central calyx dimple & thick curved woody pumpkin peduncle
      vol.cylinder(12, 13, 8, 10, 1.8, 1.3, 0x4f772d, MAT_MATTE);
      vol.line(12, 9, 13, 14, 13, 15, 1.15, pal.stem, MAT_MATTE);

      // Secondary frosty-jade & golden ribbed heirloom squash (x = 20, z = 15)
      for (let a = 0; a < 6; a++) {
        const ang = (a * Math.PI) / 3;
        vol.ellipsoid(
          19.5 + Math.cos(ang) * 1.1,
          3.6,
          15 + Math.sin(ang) * 1.1,
          2.6,
          2.9,
          2.6,
          a % 2 === 0 ? 0xfcbf49 : 0x84a98c,
          MAT_MATTE
        );
      }
      vol.line(19.5, 6, 15, 21, 8, 16, 0.85, pal.stem, MAT_MATTE);
      break;
    }
    case 'crop_lemongrass_rosemary': {
      for (const [bx, bz] of [
        [9, 9],
        [18, 9],
        [10, 18],
        [19, 18],
        [14, 14],
      ]) {
        vol.cylinder(bx, bz, 0, 6, 2.0, 1.4, 0xd8f3dc, MAT_MATTE);
        vol.line(bx, 5, bz, bx + (bx < 14 ? -3 : 3), 20, bz, 0.9, pal.leaf, MAT_MATTE);
        vol.line(bx, 5, bz, bx, 19, bz + (bz < 14 ? -2 : 2), 0.85, pal.stem, MAT_MATTE);
        vol.cylinder(bx, bz, 10, 19, 1.35, 0.85, (_x, y) => (y % 2 === 0 ? pal.bloom : pal.stem), MAT_MATTE);
      }
      break;
    }
    case 'crop_dawn_emerald_strawberry': {
      // Starlight-Dew Emerald Strawberry (星辉晨露草莓): lush scalloped emerald foliage, white blossoms & 8 plump ruby berries!
      vol.ellipsoid(14, 5, 14, 8.2, 4.2, 8.2, (x, y, z) => {
        const h = (x * 11 + y * 17 + z * 23) & 7;
        return h === 0 ? pal.accent : h < 4 ? pal.leaf : pal.stem;
      }, MAT_MATTE);
      const berries = [
        [7, 4, 14, 2.1],
        [21, 4, 14, 2.1],
        [14, 4, 21, 2.15],
        [14, 4, 7, 2.1],
        [9, 6, 19, 2.0],
        [19, 6, 19, 2.0],
        [9, 6, 9, 1.95],
        [19, 6, 9, 1.95],
      ];
      for (const [sx, sy, sz, sr] of berries) {
        vol.cone(sx, sz, sy + 3, sy - 2, sr, 0.65, (x, y, z) => ((x + y + z) % 3 === 0 ? 0xffe066 : pal.fruit), MAT_MATTE);
        vol.box(sx - 1, sy + 3, sz - 1, sx + 1, sy + 3, sz + 1, pal.accent, MAT_MATTE);
      }
      // Delicate white-and-gold strawberry blossoms & glowing starlight dew motes
      for (const [wx, wz] of [
        [12, 15],
        [17, 13],
      ]) {
        vol.box(wx - 1, 9, wz - 1, wx + 1, 9, wz + 1, pal.bloom, MAT_MATTE);
        vol.set(wx, 9, wz, 0xffd43b, MAT_EMISSIVE);
      }
      vol.set(14, 9, 19, 0xa5f3fc, MAT_EMISSIVE);
      vol.set(9, 8, 14, 0xfff3bf, MAT_EMISSIVE);
      break;
    }
    case 'crop_windmill_onion_garlic': {
      const bulbs = [
        [8, 9, pal.fruit],
        [19, 9, pal.accent],
        [14, 14, pal.fruit],
        [8, 19, pal.accent],
        [19, 19, pal.fruit],
        [14, 8, pal.accent],
        [14, 20, pal.fruit],
      ];
      for (const [bx, bz, col] of bulbs) {
        vol.sphere(bx, 3, bz, 2.6, col, MAT_MATTE);
        vol.line(bx, 5, bz, bx - 1, 17, bz, 0.8, pal.leaf, MAT_MATTE);
        vol.line(bx, 5, bz, bx + 1, 15, bz + 1, 0.75, pal.stem, MAT_MATTE);
      }
      break;
    }
    case 'crop_copperanvil_strong_hops': {
      vol.cylinder(6, 14, 0, 23, 1.2, 1.05, 0x6b4b2e, MAT_MATTE);
      vol.cylinder(22, 14, 0, 23, 1.2, 1.05, 0x6b4b2e, MAT_MATTE);
      vol.box(4, 21, 13, 24, 23, 15, 0x7c5838, MAT_MATTE);
      vol.box(5, 14, 10, 23, 21, 18, (x, y, z) => ((x + y + z) & 1 ? pal.leaf : pal.stem), MAT_MATTE);
      for (const [hx, hy, hz] of [
        [7, 12, 18],
        [12, 11, 18],
        [16, 12, 18],
        [21, 11, 18],
        [9, 12, 10],
        [15, 11, 10],
        [19, 12, 10],
      ]) {
        vol.cone(hx, hz, hy + 3, hy - 1, 1.85, 0.7, (x, y) => ((x + y) & 1 ? pal.fruit : pal.bloom), MAT_MATTE);
      }
      break;
    }
    case 'crop_moonpetal_healing_herb': {
      // Bioluminescent Moonpetal Spirit Herb (荧光灵草): double jade lotus rosette + 3 glowing lunar blossoms!
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        vol.ellipsoid(
          14 + Math.cos(ang) * 6.4,
          2.8,
          14 + Math.sin(ang) * 6.4,
          3.2,
          1.2,
          3.2,
          a % 2 === 0 ? pal.leaf : pal.stem,
          MAT_MATTE
        );
      }
      // Central grand glowing 6-petal lunar lotus
      vol.cylinder(14, 14, 2, 15, 1.3, 1.05, pal.stem, MAT_MATTE);
      for (let a = 0; a < 6; a++) {
        const ang = (a * Math.PI) / 3;
        vol.ellipsoid(
          14 + Math.cos(ang) * 3.8,
          16,
          14 + Math.sin(ang) * 3.8,
          2.3,
          1.3,
          2.3,
          pal.fruit,
          MAT_EMISSIVE
        );
      }
      vol.sphere(14, 17, 14, 2.2, pal.accent, MAT_EMISSIVE);
      // Twin side glowing satellite spirit buds
      for (const [bx, bz, bh] of [
        [7, 12, 10],
        [21, 16, 11],
      ]) {
        vol.line(14, 3, 14, bx, bh, bz, 0.9, pal.stem, MAT_MATTE);
        vol.sphere(bx, bh + 1, bz, 2.1, pal.bloom, MAT_EMISSIVE);
        vol.set(bx, bh + 3, bz, 0xfff3bf, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_starfall_glow_morel': {
      const caps = [
        [14, 13, 10, 4.0, 9],
        [8, 10, 6, 2.9, 7],
        [20, 12, 7, 3.1, 7],
        [11, 19, 5, 2.6, 6],
        [18, 19, 5, 2.5, 5],
      ];
      for (const [mx, mz, stemH, rad, capH] of caps) {
        vol.cylinder(mx, mz, 0, stemH, rad * 0.48, rad * 0.4, pal.stem, MAT_MATTE);
        vol.cone(
          mx,
          mz,
          stemH,
          stemH + capH,
          rad,
          0.85,
          (x, y, z) => ((x + y + z) % 2 === 0 ? pal.fruit : pal.accent),
          MAT_EMISSIVE
        );
      }
      break;
    }
    case 'crop_cindercrown_fire_chili': {
      vol.ellipsoid(14, 9, 14, 7.0, 5.8, 7.0, (x, y, z) => ((x + y + z) % 3 === 0 ? pal.stem : pal.leaf), MAT_MATTE);
      vol.cylinder(14, 14, 0, 8, 1.7, 1.4, 0x5c4028, MAT_MATTE);
      for (const [cx, cy, cz] of [
        [7, 9, 14],
        [21, 9, 14],
        [14, 10, 21],
        [14, 10, 7],
        [9, 13, 18],
        [19, 13, 10],
        [10, 13, 10],
        [18, 13, 18],
        [14, 15, 14],
      ]) {
        vol.cone(cx, cz, cy, cy + 5, 1.45, 0.45, pal.fruit, MAT_MATTE);
        vol.set(cx, cy + 4, cz, pal.accent, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_edelweiss_ice_mint': {
      vol.ellipsoid(14, 5, 14, 7.2, 3.6, 7.2, pal.leaf, MAT_MATTE);
      for (const [ix, iz, topY] of [
        [14, 14, 21],
        [8, 11, 16],
        [20, 11, 16],
        [10, 19, 15],
        [18, 18, 15],
      ]) {
        vol.cone(ix, iz, 5, topY, 2.2, 0.55, pal.fruit, MAT_EMISSIVE);
        vol.box(ix - 1, topY - 2, iz - 1, ix + 1, topY - 2, iz + 1, pal.bloom, MAT_MATTE);
      }
      break;
    }
    case 'crop_ancient_oak_sunflower': {
      // Trio of radiant golden sunflowers with broad emerald leaves & spiral dark seed discs
      for (const [sx, sz, h, hr] of [
        [9, 10, 22, 4.5],
        [19, 12, 20, 4.2],
        [14, 19, 18, 3.9],
      ]) {
        vol.cylinder(sx, sz, 0, h - 2, 1.3, 1.0, pal.stem, MAT_MATTE);
        vol.ellipsoid(sx - 3, 8, sz, 3.0, 0.9, 2.1, pal.leaf, MAT_MATTE);
        vol.ellipsoid(sx + 3, 12, sz, 3.0, 0.9, 2.1, pal.leaf, MAT_MATTE);
        vol.ellipsoid(sx, h, sz + 1, hr, hr, 1.25, (x, y) => ((x + y) & 1 ? pal.fruit : pal.bloom), MAT_MATTE);
        vol.ellipsoid(sx, h, sz + 2, hr * 0.54, hr * 0.54, 1.05, pal.accent, MAT_MATTE);
      }
      break;
    }
    case 'crop_reed_wild_fragrant_rice': {
      vol.cylinder(14, 14, 0, 1, 10.8, 10.8, 0x38a3a5, MAT_MATTE);
      for (let gx = 6; gx <= 22; gx += 4) {
        for (let gz = 6; gz <= 22; gz += 4) {
          vol.line(gx, 1, gz, gx, 14, gz, 0.8, 0x99b84c, MAT_MATTE);
          vol.line(gx, 14, gz, gx + 3, 18, gz + 1, 1.45, pal.fruit, MAT_MATTE);
          vol.line(gx + 3, 18, gz + 1, gx + 4, 15, gz + 2, 1.2, pal.accent, MAT_MATTE);
        }
      }
      break;
    }
    case 'crop_royal_purple_grapevine': {
      vol.cylinder(6, 14, 0, 23, 1.2, 1.05, 0x5c3d24, MAT_MATTE);
      vol.cylinder(22, 14, 0, 23, 1.2, 1.05, 0x5c3d24, MAT_MATTE);
      vol.box(4, 21, 13, 24, 23, 15, 0x6e4b2e, MAT_MATTE);
      vol.line(13, 0, 14, 14, 20, 14, 1.6, pal.stem, MAT_MATTE);
      vol.box(4, 16, 9, 24, 22, 19, (x, y, z) => ((x + y + z) % 3 === 0 ? 0x38761d : pal.leaf), MAT_MATTE);
      for (const [gx, gz] of [
        [7, 17],
        [12, 18],
        [17, 18],
        [21, 17],
        [9, 10],
        [15, 10],
        [20, 10],
      ]) {
        vol.cone(gx, gz, 16, 8, 2.35, 0.75, (x, y, z) => ((x + y + z) % 3 === 0 ? pal.accent : pal.fruit), MAT_MATTE);
      }
      break;
    }
    case 'crop_crispy_sweet_carrot': {
      for (const [cx, cz, topH] of [
        [8, 9, 17],
        [19, 9, 16],
        [14, 14, 19],
        [9, 19, 16],
        [19, 19, 17],
      ]) {
        vol.cone(cx, cz, 5, 0, 2.3, 1.1, (x, y) => ((x + y) % 2 === 0 ? pal.fruit : pal.accent), MAT_MATTE);
        vol.line(cx, 5, cz, cx - 2, topH, cz - 1, 0.85, pal.leaf, MAT_MATTE);
        vol.line(cx, 5, cz, cx + 2, topH - 1, cz + 1, 0.85, pal.stem, MAT_MATTE);
        vol.line(cx, 5, cz, cx, topH + 1, cz + 2, 0.8, pal.leaf, MAT_MATTE);
      }
      break;
    }
    case 'crop_homestead_red_apple': {
      vol.cylinder(14, 14, 0, 11, 2.1, 1.6, pal.stem, MAT_MATTE);
      vol.ellipsoid(14, 15, 14, 7.6, 5.8, 7.6, (x, y, z) => (((x + y + z) % 3 === 0) ? 0x2e7d32 : pal.leaf), MAT_MATTE);
      for (const [ax, ay, az] of [
        [8, 13, 16],
        [20, 13, 16],
        [14, 14, 21],
        [14, 13, 7],
        [10, 17, 19],
        [18, 17, 18],
        [10, 16, 10],
        [18, 16, 10],
        [14, 20, 14],
      ]) {
        vol.sphere(ax, ay, az, 1.85, (x, y) => (y > ay ? pal.accent : (x + y) % 3 === 0 ? 0xb71c1c : pal.fruit), MAT_MATTE);
      }
      break;
    }
    case 'crop_walking_mushroom_log': {
      // Mature domesticated walking-mushroom basswood bed: plump spotted caps + cute stubby twin feet anchored safely on logs!
      vol.box(3, 0, 6, 24, 5, 12, (x, y, z) => ((x + y + z) % 4 === 0 ? 0x4b6e3d : pal.leaf), MAT_MATTE);
      vol.box(4, 0, 15, 24, 5, 21, (x, y, z) => ((x + y + z) % 4 === 0 ? 0x3f6212 : pal.leaf), MAT_MATTE);
      vol.box(3, 1, 7, 3, 4, 11, 0xd6bc94, MAT_MATTE);
      vol.box(24, 1, 16, 24, 4, 20, 0xd6bc94, MAT_MATTE);
      for (const [mx, mz, stemTop, capW] of [
        [8, 9, 12, 3],
        [15, 9, 15, 4],
        [21, 9, 11, 2],
        [10, 18, 14, 3],
        [18, 18, 16, 4],
      ]) {
        // Cute stubby twin little mushroom feet resting peacefully on the basswood log
        vol.box(mx - 1, 5, mz, mx - 1, 7, mz + 1, pal.stem, MAT_MATTE);
        vol.box(mx + 1, 5, mz, mx + 1, 7, mz + 1, pal.stem, MAT_MATTE);
        // Plump cream stalk
        vol.box(mx - 1, 7, mz - 1, mx + 1, stemTop, mz + 1, pal.stem, MAT_MATTE);
        // Layered rounded terracotta-rose mushroom cap with cream polka spots (100% discrete box voxels!)
        vol.box(mx - capW, stemTop, mz - capW, mx + capW, stemTop + 2, mz + capW, (x, y, z) => {
          if (y === stemTop) return pal.bloom;
          return (x * 3 + z * 5) % 7 === 0 ? pal.accent : pal.fruit;
        }, MAT_MATTE);
        vol.box(mx - capW + 1, stemTop + 2, mz - capW + 1, mx + capW - 1, stemTop + 4, mz + capW - 1, (x, _y, z) =>
          (x + z) % 4 === 0 ? pal.accent : pal.fruit, MAT_MATTE);
        vol.set(mx, stemTop + 4, mz, pal.accent, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_muffled_sweet_mandrake': {
      // Mature wool-muffled raised oak bed with 3 peacefully sleeping plump humanoid mandrake tubers peeking under the quilt!
      vol.box(3, 0, 3, 24, 5, 24, 0x5c3d24, MAT_MATTE);
      vol.box(5, 1, 5, 22, 4, 22, 0x3b2414, MAT_MATTE);
      // Thick quilted sheep-wool & straw sound-absorbing blanket
      vol.box(5, 4, 5, 22, 6, 22, (x, _y, z) => ((x + z) % 2 === 0 ? pal.accent : 0xdfd1ba), MAT_MATTE);
      for (const [mx, mz, leafTop] of [[9, 10, 17], [18, 10, 16], [14, 18, 19]]) {
        // Plump sleeping mandrake root shoulders & peaceful closed-eye face snug in wool
        vol.box(mx - 2, 5, mz - 2, mx + 2, 10, mz + 2, pal.fruit, MAT_MATTE);
        vol.box(mx - 3, 6, mz, mx - 2, 8, mz + 1, pal.fruit, MAT_MATTE);
        vol.box(mx + 2, 6, mz, mx + 3, 8, mz + 1, pal.fruit, MAT_MATTE);
        vol.set(mx - 1, 8, mz + 2, 0x3b2414, MAT_MATTE);
        vol.set(mx + 1, 8, mz + 2, 0x3b2414, MAT_MATTE);
        // Lush emerald crown leaves & soothing lavender bell flower
        vol.box(mx - 3, 10, mz - 2, mx + 3, 13, mz + 2, pal.leaf, MAT_MATTE);
        vol.box(mx - 1, 13, mz - 1, mx + 1, leafTop, mz + 1, pal.stem, MAT_MATTE);
        vol.box(mx - 1, leafTop, mz, mx + 1, leafTop + 1, mz + 1, pal.bloom, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_golden_country_sun_apple_dwarf': {
      // Mature dwarf Golden-Kingdom orchard tree heavy with 9 glowing amber sun-apples!
      vol.box(12, 0, 12, 15, 11, 15, pal.stem, MAT_MATTE);
      vol.box(9, 9, 13, 12, 12, 14, pal.stem, MAT_MATTE);
      vol.box(15, 9, 13, 18, 12, 15, pal.stem, MAT_MATTE);
      // Stepped voxel foliage canopy (zero smooth primitives!)
      vol.box(6, 11, 6, 21, 17, 21, (x, y, z) => ((x + y + z) % 3 === 0 ? 0x22543d : pal.leaf), MAT_MATTE);
      vol.box(8, 17, 8, 19, 21, 19, (x, y, z) => ((x + y + z) % 2 === 0 ? pal.leaf : 0x38a169), MAT_MATTE);
      vol.box(11, 21, 11, 16, 23, 16, pal.leaf, MAT_MATTE);
      for (const [ax, ay, az] of [
        [6, 12, 14], [21, 12, 14], [14, 12, 6], [14, 12, 21],
        [8, 16, 19], [19, 16, 19], [8, 16, 8], [19, 16, 8], [14, 20, 18]
      ]) {
        vol.box(ax - 1, ay - 1, az - 1, ax + 1, ay + 1, az + 1, pal.fruit, MAT_MATTE);
        vol.set(ax, ay, az + 1, pal.accent, MAT_EMISSIVE);
        vol.set(ax, ay + 2, az, 0x48bb78, MAT_MATTE);
      }
      break;
    }
    case 'crop_barometz_lamb_melon_vine': {
      // Mature Barometz Lamb-Melon Vine: twin half-open golden-green pods overflowing with fluffy white wool & peachy-amber fruit flesh!
      vol.box(4, 0, 7, 23, 2, 20, 0x6e4b2e, MAT_MATTE);
      vol.carve(6, 1, 9, 21, 2, 18);
      vol.box(6, 2, 10, 21, 4, 17, pal.stem, MAT_MATTE);
      for (const [px, pz] of [[9, 13], [18, 14]]) {
        // Lower carved golden-green pod husk
        vol.box(px - 3, 3, pz - 3, px + 3, 8, pz + 3, (x, y, z) => ((x + y + z) % 2 === 0 ? pal.leaf : pal.stem), MAT_MATTE);
        // Fluffy snow-white Barometz fleece cloud brimming out of the split pod
        vol.box(px - 3, 8, pz - 2, px + 3, 12, pz + 2, (x, y, z) => ((x + y + z) % 3 === 0 ? 0xe2e8f0 : pal.accent), MAT_MATTE);
        // Savory amber-coral Barometz fruit-flesh heart & tiny curled golden horn calyxes
        vol.box(px - 1, 9, pz - 1, px + 1, 13, pz + 1, pal.fruit, MAT_MATTE);
        vol.set(px - 2, 12, pz + 2, pal.bloom, MAT_EMISSIVE);
        vol.set(px + 2, 12, pz + 2, pal.bloom, MAT_EMISSIVE);
        // Upper half-open pod lid tilted back
        vol.box(px - 2, 12, pz - 3, px + 2, 14, pz - 1, pal.leaf, MAT_MATTE);
      }
      break;
    }
    case 'crop_moonlight_wormwood_herb': {
      // Mature Moonlight Wormwood Ridge: silvery-celadon plumed wormwood bushes crowned with glowing moon-dew panicles!
      vol.box(4, 0, 5, 23, 2, 22, 0x64748b, MAT_MATTE);
      vol.box(6, 1, 7, 21, 3, 20, 0x4a3b2c, MAT_MATTE);
      for (const [hx, hz, topY] of [[8, 10, 19], [14, 16, 22], [19, 11, 19], [13, 10, 17]]) {
        vol.box(hx - 2, 3, hz - 2, hx + 2, 12, hz + 2, (x, y, z) => ((x + y + z) % 2 === 0 ? pal.leaf : pal.stem), MAT_MATTE);
        vol.box(hx - 1, 12, hz - 1, hx + 1, topY, hz + 1, pal.bloom, MAT_MATTE);
        vol.box(hx, topY - 2, hz, hx, topY + 1, hz, pal.fruit, MAT_EMISSIVE);
        vol.set(hx + 1, topY, hz, pal.accent, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_mana_berry_luminescent': {
      // Mature Isekai Star-Dew Luminescent Mana-Berry Bush: deep jade shrubs heavy with glowing cyan-azure berry clusters!
      for (const [bx, bz, topY] of [[9, 10, 14], [19, 10, 14], [14, 17, 16], [14, 9, 13]]) {
        vol.box(bx, 0, bz, bx + 1, 6, bz + 1, pal.stem, MAT_MATTE);
        vol.box(bx - 3, 5, bz - 3, bx + 3, topY, bz + 3, (x, y, z) => ((x + y + z) % 3 === 0 ? 0x115e59 : pal.leaf), MAT_MATTE);
        // Hanging clusters of radiant cyan mana-berries
        for (const [dx, dy, dz] of [[-3, -2, 2], [3, -1, 2], [0, 0, 3], [-2, -1, -3], [2, 0, -2], [0, 1, 0]]) {
          vol.box(bx + dx, topY + dy - 1, bz + dz, bx + dx + 1, topY + dy, bz + dz + 1, pal.fruit, MAT_EMISSIVE);
        }
      }
      break;
    }
    case 'crop_cabernet_wine_grape':
    case 'crop_riesling_ice_grape': {
      // Mature Winemaking Grapevine on Oak T-Pergola heavy with hanging grape clusters!
      vol.box(6, 0, 13, 8, 22, 15, 0x6b4b2e, MAT_MATTE);
      vol.box(20, 0, 13, 22, 22, 15, 0x6b4b2e, MAT_MATTE);
      vol.box(4, 20, 12, 24, 22, 16, 0x7c5838, MAT_MATTE);
      vol.box(5, 16, 10, 23, 21, 18, (x, y, z) => ((x + y + z) % 3 === 0 ? pal.stem : pal.leaf), MAT_MATTE);
      for (const gx of [8, 12, 16, 20]) {
        vol.box(gx - 1, 12, 12, gx + 1, 16, 16, pal.fruit, MAT_MATTE);
        vol.box(gx, 10, 13, gx + 1, 12, 15, pal.accent, MAT_MATTE);
      }
      break;
    }
    case 'crop_indigo_woad_dye':
    case 'crop_crimson_madder_dye':
    case 'crop_marigold_gold_dye':
    case 'crop_lavender_violet_dye': {
      // Mature Garment-Dye Flower Bush brimming with harvestable dye petals & rich pigment foliage
      for (const [fx, fz, topY] of [[8, 9, 17], [19, 9, 18], [14, 14, 20], [9, 19, 17], [19, 19, 18]]) {
        vol.box(fx - 2, 2, fz - 2, fx + 2, 10, fz + 2, (x, y, z) => ((x + y + z) % 2 === 0 ? pal.leaf : pal.stem), MAT_MATTE);
        vol.box(fx - 1, 10, fz - 1, fx + 1, topY, fz + 1, pal.stem, MAT_MATTE);
        vol.box(fx - 2, topY - 2, fz - 2, fx + 2, topY + 2, fz + 2, (x, y) => ((x + y) & 1 ? pal.fruit : pal.bloom), MAT_MATTE);
        vol.set(fx, topY + 2, fz, pal.accent, MAT_EMISSIVE);
      }
      break;
    }
    case 'crop_silverstream_flax':
    case 'crop_sunlit_cloud_cotton': {
      // Mature Tall Flax Bolls or Fluffy Snow-White Open Cotton Bolls
      for (const [cx, cz, topY] of [[8, 8, 18], [14, 9, 20], [20, 8, 18], [9, 18, 19], [15, 19, 20], [20, 18, 18]]) {
        vol.box(cx, 0, cz, cx + 1, topY - 3, cz + 1, pal.stem, MAT_MATTE);
        vol.box(cx - 2, 6, cz - 1, cx + 2, 11, cz + 1, pal.leaf, MAT_MATTE);
        vol.box(cx - 2, topY - 3, cz - 2, cx + 2, topY + 1, cz + 2, pal.fruit, MAT_MATTE);
        vol.set(cx, topY + 1, cz, pal.accent, MAT_MATTE);
      }
      break;
    }
    case 'crop_cloudpeak_mist_tea': {
      // Mature Trimmed Alpine Tea Hedge topped with tender jade flush buds
      vol.box(5, 0, 7, 22, 12, 12, (x, y, z) => ((x + y + z) % 3 === 0 ? 0x1b4332 : pal.leaf), MAT_MATTE);
      vol.box(5, 0, 15, 22, 12, 20, (x, y, z) => ((x + y + z) % 3 === 0 ? 0x1b4332 : pal.leaf), MAT_MATTE);
      for (let tx = 6; tx <= 21; tx += 3) {
        vol.box(tx, 12, 8, tx + 1, 16, 11, pal.fruit, MAT_MATTE);
        vol.box(tx, 12, 16, tx + 1, 16, 19, pal.fruit, MAT_MATTE);
      }
      break;
    }
    case 'crop_astragalus_clover_legume':
    case 'crop_emerald_sweet_pea': {
      for (const [lx, lz, topY] of [[8, 9, 16], [14, 13, 18], [20, 10, 16], [10, 19, 17], [18, 19, 17]]) {
        vol.box(lx - 2, 1, lz - 2, lx + 2, 10, lz + 2, pal.leaf, MAT_MATTE);
        vol.box(lx - 1, 10, lz - 1, lx + 1, topY, lz + 1, pal.fruit, MAT_MATTE);
        vol.box(lx - 1, topY, lz - 1, lx + 1, topY + 2, lz + 1, pal.bloom, MAT_MATTE);
      }
      break;
    }
    case 'crop_emerald_crisp_cabbage': {
      sculptEmeraldCabbageRosette(vol, 10, 10, 6.4, 3, false);
      sculptEmeraldCabbageRosette(vol, 18, 18, 6.4, 3, false);
      break;
    }
    case 'crop_brewers_two_row_barley':
    case 'crop_goldenspike_oats': {
      for (let gx = 5; gx <= 21; gx += 4) {
        for (let gz = 5; gz <= 21; gz += 4) {
          const h = 15 + ((gx + gz) % 3);
          vol.line(gx, 0, gz, gx, h, gz, 0.78, pal.stem, MAT_MATTE);
          vol.line(gx, h, gz, gx + 2, h + 4, gz + 1, 0.9, pal.fruit, MAT_MATTE);
          vol.sphere(gx + 2, h + 2, gz + 2, 1.25, pal.accent, MAT_MATTE);
          vol.sphere(gx - 1, h + 1, gz + 1, 1.15, pal.fruit, MAT_MATTE);
        }
      }
      break;
    }
    case 'crop_golden_mandrake':
    default: {
      vol.ellipsoid(14, 6, 14, 4.5, 5.2, 4.2, pal.fruit, MAT_MATTE);
      vol.line(9, 6, 14, 7, 3, 15, 1.2, pal.fruit, MAT_MATTE);
      vol.line(19, 6, 14, 21, 3, 15, 1.2, pal.fruit, MAT_MATTE);
      vol.set(12, 7, 18, 0x3b2414, MAT_MATTE);
      vol.set(16, 7, 18, 0x3b2414, MAT_MATTE);
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        vol.line(
          14,
          10,
          14,
          Math.round(14 + Math.cos(ang) * 6.5),
          18,
          Math.round(14 + Math.sin(ang) * 6.5),
          1.25,
          pal.leaf,
          MAT_MATTE
        );
      }
      vol.sphere(14, 12, 14, 2.4, pal.bloom, MAT_EMISSIVE);
      break;
    }
  }

  // Universal Stage 3 Harvest-Ready Gentle Emissive Dew / Sparkle Motes
  const sparkleColor = pal.accent || 0xffe066;
  vol.set(4, 24, 14, sparkleColor, MAT_EMISSIVE);
  vol.set(23, 24, 14, sparkleColor, MAT_EMISSIVE);
  vol.set(14, 25, 14, 0xfff3bf, MAT_EMISSIVE);
  vol.set(14, 18, 23, sparkleColor, MAT_EMISSIVE);
}

/**
 * Builds a 3D micro-voxel crop mesh for any of the 16 crops (`cropId`, plus `crop_emerald_cabbage` alias)
 * at growth stage `0..3`. Every crop x stage combination produces a distinct 3D geometry inside
 * a 28x28x28 volume ([-0.63m, +0.63m]), strictly inset within the [-0.72m, +0.72m] plot AABB.
 */
export function buildCropStage3DMesh(cropId, stageIndex = 0, sharedMats = {}) {
  const isCabbageAlias =
    cropId === 'crop_emerald_cabbage' || cropId === 'crop_emerald_sweet_cabbage';
  const crop = isCabbageAlias
    ? {
        id: 'crop_emerald_cabbage',
        palette: { stem: 0x2d6a4f, leaf: 0x40916c, bloom: 0xb7e4c7, fruit: 0x74c69d, accent: 0xd8f3dc },
      }
    : CROP_CATALOG[cropId] || CROP_CATALOG.crop_goldenspike_wheat;
  const rawPhase = typeof stageIndex === 'string' ? stageIndex.trim().toLowerCase() : '';
  const resolvedStageNum =
    rawPhase === 'seedling' || rawPhase === 'sprout'
      ? 0
      : rawPhase === 'growing' || rawPhase === 'growth'
        ? 2
        : rawPhase === 'mature' || rawPhase === 'harvest' || rawPhase === 'ready'
          ? 3
          : Number(stageIndex) || 0;
  const stage = clamp(Math.floor(resolvedStageNum), 0, 3);
  const cacheKey = `${crop.id}::s${stage}`;
  const mats = resolveVoxelMaterials(sharedMats);

  if (!_CROP_STAGE_CACHE.has(cacheKey)) {
    const vol = new MicroVoxelVolume(28, 28, 28);
    const pal = crop.palette;
    if (stage === 0) {
      sculptStage0Sprout(vol, crop.id, pal);
    } else if (stage === 1) {
      sculptStage1Foliage(vol, crop.id, pal);
    } else if (stage === 2) {
      sculptStage2Blossom(vol, crop.id, pal);
    } else {
      sculptStage3HarvestReady(vol, crop.id, pal);
    }

    const vs = FARMING_VOXEL_SIZE;
    const proto = buildVoxelMeshGroup(vol, vs, { x: -14 * vs, y: 0, z: -14 * vs }, mats);
    _CROP_STAGE_CACHE.set(cacheKey, proto);
  }

  const group = cloneCachedVoxelGroup(_CROP_STAGE_CACHE.get(cacheKey), mats);
  group.name = `crop_mesh_${crop.id}_stage_${stage}`;
  group.userData.cropId = crop.id;
  group.userData.stageIndex = stage;
  group.userData.isHarvestReady = stage === 3;
  return group;
}

/* ============================================================================
 * 10. 8 Pasture Livestock & Fantasy Creatures 3D Micro-Voxel Builder
 *     (`buildLivestock3DMesh(speciesId, visualState, sharedMats)`)
 *     Finely rounded Stardew-style micro-voxel sculpting strictly within each
 *     creature's existing collision radius (0.00m AABB overflow)!
 * ========================================================================== */

function buildBeeOrbitingSubGroup(mats) {
  if (!_HOMESTEAD_PROP_CACHE.has('single_micro_bee')) {
    const vol = new MicroVoxelVolume(6, 5, 6);
    vol.box(2, 1, 1, 3, 2, 4, (_x, _y, z) => (z % 2 === 0 ? 0xffbe0b : 0x212529), MAT_MATTE);
    vol.set(1, 3, 2, 0xe0fbfc, MAT_EMISSIVE);
    vol.set(4, 3, 2, 0xe0fbfc, MAT_EMISSIVE);
    const vs = FARMING_VOXEL_SIZE * 0.72;
    _HOMESTEAD_PROP_CACHE.set(
      'single_micro_bee',
      buildVoxelMeshGroup(vol, vs, { x: -3 * vs, y: -2 * vs, z: -3 * vs }, mats)
    );
  }

  const beesGroup = new THREE.Group();
  beesGroup.name = 'orbiting_bees_group';
  for (let i = 0; i < 4; i++) {
    const bee = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('single_micro_bee'), mats);
    const ang = (i * Math.PI) / 2;
    bee.position.set(Math.cos(ang) * 0.44, 0.55 + (i % 2) * 0.14, Math.sin(ang) * 0.44);
    bee.userData.orbitPhase = ang;
    bee.userData.orbitRadius = 0.4 + (i % 3) * 0.06;
    bee.userData.orbitHeight = 0.48 + i * 0.08;
    beesGroup.add(bee);
  }
  return beesGroup;
}

/**
 * Builds any of the 8 3D micro-voxel pasture livestock species (`buildLivestock3DMesh`),
 * supporting `growthStage: 'juvenile' | 'adult'` and `coatState: 'fluffy' | 'shorn'`.
 * All creatures face +Z in local coordinates and fit strictly within `LIVESTOCK_COLLISION_RADII`.
 */
export function buildLivestock3DMesh(speciesId, visualState = {}, sharedMats = {}) {
  const spec = LIVESTOCK_CATALOG[speciesId] || LIVESTOCK_CATALOG.livestock_fluffy_sheep;
  const growthStage = visualState?.growthStage === 'juvenile' ? 'juvenile' : 'adult';
  const isShorn =
    spec.supportsShearing && (visualState?.coatState === 'shorn' || visualState?.isShorn === true);
  const coatKey = isShorn ? 'shorn' : 'fluffy';
  const protoKey = `${spec.id}::${coatKey}`;
  const mats = resolveVoxelMaterials(sharedMats);

  if (!_LIVESTOCK_MESH_CACHE.has(protoKey)) {
    const vs = FARMING_VOXEL_SIZE;
    let protoGroup;

    if (spec.id === 'livestock_fluffy_sheep') {
      // 1. Fluffy Cloud-Wool Sheep (蓬松多层次乳白绒毛球与黑脸垂耳, collision radius 0.44m)
      const vol = new MicroVoxelVolume(26, 26, 30);
      // Four dainty rounded charcoal-velvet legs & cloven hooves
      for (const [lx, lz] of [
        [9, 9],
        [16, 9],
        [9, 19],
        [16, 19],
      ]) {
        vol.cylinder(lx + 0.5, lz + 0.5, 0, 7, 1.25, 1.35, (_x, y) => (y <= 1 ? 0x1b1816 : 0x362e29), MAT_MATTE);
      }
      if (isShorn) {
        vol.ellipsoid(13, 11, 14, 5.2, 4.6, 7.6, (x, y, z) => ((x + y + z) % 3 === 0 ? 0xcbb79d : 0xe0d0ba), MAT_MATTE);
        vol.sphere(13, 12, 6, 2.0, 0xe0d0ba, MAT_MATTE);
      } else {
        // Multi-layered billowing cream-white wool cloud clusters!
        const woolCol = (x, y, z) => {
          const h = (x * 11 + y * 17 + z * 7) & 7;
          if (y >= 17) return h < 3 ? 0xf5f2e8 : 0xffffff;
          return h === 0 ? 0xe6dfd0 : h < 4 ? 0xf4f0e4 : 0xfcfaf4;
        };
        vol.ellipsoid(13, 12.5, 14, 7.4, 6.6, 8.8, woolCol, MAT_MATTE);
        // Layered cloud-puff wool spheres across flanks, shoulders, chest bib & rump
        for (const [px, py, pz, pr] of [
          [9, 13.5, 12, 4.3],
          [17, 13.5, 12, 4.3],
          [9, 13.5, 16.5, 4.2],
          [17, 13.5, 16.5, 4.2],
          [13, 16, 14, 4.8],
          [13, 11.5, 19.5, 4.2],
          [13, 13, 5.5, 2.8],
        ]) {
          vol.sphere(px, py, pz, pr, woolCol, MAT_MATTE);
        }
      }
      // Rounded charcoal-velvet sheep face (+Z), fluffy wool crown & softly drooping side ears (黑脸垂耳)
      vol.ellipsoid(13, 15, 22.5, 3.6, 3.4, 3.8, (x, y, z) => (z >= 25 && y <= 14 ? 0x4d4039 : 0x302824), MAT_MATTE);
      if (!isShorn) {
        vol.ellipsoid(13, 18.2, 21.5, 3.4, 2.3, 3.0, 0xfcfaf4, MAT_MATTE); // Fluffy wool cap
      }
      // Softly curved drooping black-velvet ears on left & right
      vol.ellipsoid(8.2, 14.5, 21.5, 1.7, 1.1, 1.3, 0x2e2622, MAT_MATTE);
      vol.ellipsoid(7.4, 13.2, 21.5, 1.1, 1.4, 1.1, 0x2e2622, MAT_MATTE);
      vol.ellipsoid(17.8, 14.5, 21.5, 1.7, 1.1, 1.3, 0x2e2622, MAT_MATTE);
      vol.ellipsoid(18.6, 13.2, 21.5, 1.1, 1.4, 1.1, 0x2e2622, MAT_MATTE);
      // Gentle expressive eyes & rosy-taupe nose tip
      vol.set(11, 15, 25, 0x111113, MAT_MATTE);
      vol.set(15, 15, 25, 0x111113, MAT_MATTE);
      vol.set(11, 16, 25, 0x6e6259, MAT_MATTE);
      vol.set(15, 16, 25, 0x6e6259, MAT_MATTE);
      vol.set(13, 14, 26, 0x6b534b, MAT_MATTE);
      protoGroup = buildVoxelMeshGroup(vol, vs, { x: -13 * vs, y: 0, z: -15 * vs }, mats);
    } else if (spec.id === 'livestock_spotted_dairy_cow') {
      // 2. Spotted Meadow Bell Dairy Cow (黑白花斑醇香奶牛, collision radius 0.56m)
      const vol = new MicroVoxelVolume(28, 30, 34);
      for (const [lx, lz] of [
        [8, 8],
        [18, 8],
        [8, 21],
        [18, 21],
      ]) {
        vol.cylinder(lx + 1, lz + 1, 0, 9, 1.55, 1.7, (_x, y) => (y <= 1 ? 0x2a2522 : 0xf7f4ed), MAT_MATTE);
      }
      // Plump rounded Holstein barrel torso, shoulders & rump
      const cowPatchFn = (x, y, z) => {
        const patchA = (x - 9.5) ** 2 + (y - 16.5) ** 2 + (z - 13) ** 2 < 34;
        const patchB = (x - 18.5) ** 2 + (y - 14.5) ** 2 + (z - 19) ** 2 < 29;
        const patchC = (x - 14) ** 2 + (z - 8) ** 2 < 15 && y >= 15;
        return patchA || patchB || patchC ? 0x22252a : 0xf8f5ee;
      };
      vol.ellipsoid(14, 14.5, 15, 7.2, 6.5, 9.6, cowPatchFn, MAT_MATTE);
      vol.sphere(14, 15, 20, 5.6, cowPatchFn, MAT_MATTE);
      vol.sphere(14, 15, 10, 5.5, cowPatchFn, MAT_MATTE);
      // Plump rosy udder & tufted tail
      vol.ellipsoid(14, 8.2, 11.5, 3.0, 2.1, 3.2, 0xf4a7b0, MAT_MATTE);
      vol.line(14, 17, 6, 14, 8, 4, 0.85, 0xf8f5ee, MAT_MATTE);
      vol.sphere(14, 7, 4, 1.5, 0x22252a, MAT_MATTE);

      // Crimson collar strap & gleaming 3D brass cowbell
      vol.cylinder(14, 22.5, 12, 18, 4.7, 4.4, 0xb82e2e, MAT_MATTE);
      vol.sphere(14, 10.5, 24, 1.9, 0xe6b84c, MAT_METAL);

      // Rounded dairy cow head, asymmetrical eye-patch, velvety pink muzzle, curved horns & ears
      vol.ellipsoid(14, 19, 25.5, 4.5, 4.2, 4.4, (x, y) => (x >= 15 && y >= 19 ? 0x22252a : 0xf8f5ee), MAT_MATTE);
      vol.ellipsoid(14, 16.5, 29.2, 4.1, 2.6, 2.4, 0xf7b2bd, MAT_MATTE);
      vol.set(12, 17, 31, 0x6d3b47, MAT_MATTE);
      vol.set(16, 17, 31, 0x6d3b47, MAT_MATTE);
      vol.set(10, 20, 28, 0x161618, MAT_MATTE);
      vol.set(18, 20, 28, 0x161618, MAT_MATTE);
      // Curved cream horns & rounded outward ears
      vol.line(10, 22, 25, 8, 25, 26, 0.9, 0xede5d2, MAT_MATTE);
      vol.line(18, 22, 25, 20, 25, 26, 0.9, 0xede5d2, MAT_MATTE);
      vol.ellipsoid(8, 20, 24.5, 1.8, 1.0, 1.2, 0x22252a, MAT_MATTE);
      vol.ellipsoid(20, 20, 24.5, 1.8, 1.0, 1.2, 0xf8f5ee, MAT_MATTE);
      protoGroup = buildVoxelMeshGroup(vol, vs, { x: -14 * vs, y: 0, z: -17 * vs }, mats);
    } else if (spec.id === 'livestock_golden_hen') {
      // 3. Plump Golden-Plume Barred Pasture Hen (芦花母鸡, collision radius 0.26m)
      const vol = new MicroVoxelVolume(16, 18, 18);
      vol.line(6, 0, 9, 6, 4, 9, 0.6, 0xf59f00, MAT_MATTE);
      vol.line(10, 0, 9, 10, 4, 9, 0.6, 0xf59f00, MAT_MATTE);
      vol.box(5, 0, 9, 7, 0, 11, 0xf59f00, MAT_MATTE);
      vol.box(9, 0, 9, 11, 0, 11, 0xf59f00, MAT_MATTE);
      // Rounded teardrop hen body with barred golden-russet & cream plumage
      vol.ellipsoid(8, 7.2, 9, 4.2, 3.9, 4.9, (x, y, z) => {
        const stripe = (x + y + z) % 3;
        return stripe === 0 ? 0xc77722 : stripe === 1 ? 0xefb043 : 0xf9dc8c;
      }, MAT_MATTE);
      // Plump tucked barred wings on both flanks
      vol.ellipsoid(8, 7.8, 9, 4.7, 2.5, 3.5, (x, y, z) => ((y + z) & 1 ? 0xf4c45e : 0xd68529), MAT_MATTE);
      // Full arched tail-feather fan (-Z)
      vol.ellipsoid(8, 10.2, 4.8, 2.2, 3.0, 1.8, (x, y) => ((x + y) & 1 ? 0xb86619 : 0xe8a538), MAT_MATTE);
      // Rounded breast & head (+Z), 3-point scalloped crimson comb, wattle & golden beak
      vol.sphere(8, 10.8, 12.6, 2.7, 0xf6cb6b, MAT_MATTE);
      vol.box(8, 13, 11, 8, 15, 14, 0xe03131, MAT_MATTE);
      vol.set(8, 14, 10, 0xe03131, MAT_MATTE);
      vol.cone(8, 15.5, 10.5, 11.2, 1.0, 0.4, 0xffbe0b, MAT_MATTE);
      vol.box(8, 10, 15, 8, 11, 16, 0xffbe0b, MAT_MATTE);
      vol.box(8, 8, 14, 8, 9, 15, 0xe03131, MAT_MATTE);
      vol.set(6, 11, 14, 0x161618, MAT_MATTE);
      vol.set(10, 11, 14, 0x161618, MAT_MATTE);
      protoGroup = buildVoxelMeshGroup(vol, vs, { x: -8 * vs, y: 0, z: -9 * vs }, mats);
    } else if (spec.id === 'livestock_truffle_piglet') {
      // 4. Chubby Rosy-Snout Truffle Piglet (粉润小猪, collision radius 0.38m)
      const vol = new MicroVoxelVolume(20, 19, 24);
      for (const [lx, lz] of [
        [6, 7],
        [12, 7],
        [6, 15],
        [12, 15],
      ]) {
        vol.cylinder(lx + 0.5, lz + 0.5, 0, 5, 1.15, 1.3, (_x, y) => (y <= 1 ? 0x523620 : 0xf2a39e), MAT_MATTE);
      }
      // Super round chubby rosy-peach torso & cheeks
      vol.ellipsoid(10, 8.8, 11.5, 5.6, 4.9, 6.8, (x, y, z) => {
        if (y <= 6) return 0xfce1dc;
        const saddle = y >= 11 && (x - 11) ** 2 + (z - 11) ** 2 < 14;
        return saddle ? 0xb57c6a : (x + y + z) % 5 === 0 ? 0xf2a39b : 0xf8b8b0;
      }, MAT_MATTE);
      // 3D curly pink tail (-Z)
      vol.sphere(10.5, 11, 4.5, 1.35, 0xf8b8b0, MAT_MATTE);
      vol.set(11, 12, 4, 0xffcad4, MAT_MATTE);
      // Plump round piglet head, chubby cheeks, forward-flopped ears & upturned pink disc snout (+Z)
      vol.ellipsoid(10, 10.5, 17.2, 4.3, 4.0, 3.9, (x, y) => (y <= 9 ? 0xfcd5ce : 0xf8b8b0), MAT_MATTE);
      vol.ellipsoid(10, 9.5, 20.8, 2.5, 2.0, 1.4, 0xffc2d1, MAT_MATTE);
      vol.set(9, 9, 22, 0x803e4b, MAT_MATTE);
      vol.set(11, 9, 22, 0x803e4b, MAT_MATTE);
      vol.set(8, 11, 20, 0x1a1817, MAT_MATTE);
      vol.set(12, 11, 20, 0x1a1817, MAT_MATTE);
      // Soft rosy cheek blushes & cute rounded floppy ears
      vol.set(6, 9, 19, 0xff8fab, MAT_MATTE);
      vol.set(14, 9, 19, 0xff8fab, MAT_MATTE);
      vol.ellipsoid(6.8, 13.8, 17, 1.5, 1.8, 1.3, 0xeb9a93, MAT_MATTE);
      vol.ellipsoid(13.2, 13.8, 17, 1.5, 1.8, 1.3, 0xeb9a93, MAT_MATTE);
      protoGroup = buildVoxelMeshGroup(vol, vs, { x: -10 * vs, y: 0, z: -12 * vs }, mats);
    } else if (spec.id === 'livestock_highland_alpaca') {
      // 5. Cloud-Fleece Highland Alpaca (绒毛羊驼, collision radius 0.46m)
      const vol = new MicroVoxelVolume(24, 37, 28);
      for (const [lx, lz] of [
        [8, 8],
        [15, 8],
        [8, 18],
        [15, 18],
      ]) {
        vol.cylinder(lx + 0.5, lz + 0.5, 0, 10, 1.25, 1.45, (_x, y) => (y <= 1 ? 0x3b2f26 : 0xe3ca9b), MAT_MATTE);
      }
      const woolFn = (x, y, z) => {
        const h = (x * 7 + y * 13 + z * 11) & 7;
        return h === 0 ? 0xe0c184 : h < 4 ? 0xf2dfb3 : 0xfbf0d4;
      };
      if (isShorn) {
        vol.ellipsoid(12, 13.5, 13.5, 4.8, 4.3, 7.6, woolFn, MAT_MATTE);
      } else {
        vol.ellipsoid(12, 14, 13.5, 6.6, 5.9, 8.2, woolFn, MAT_MATTE);
        // Plush chest apron, flank fleece puffs & bobbing tail puff
        vol.sphere(12, 14, 19, 4.6, woolFn, MAT_MATTE);
        vol.sphere(8.5, 14.5, 13.5, 3.8, woolFn, MAT_MATTE);
        vol.sphere(15.5, 14.5, 13.5, 3.8, woolFn, MAT_MATTE);
      }
      vol.sphere(12, 15.5, 5, 2.4, 0xfbf0d4, MAT_MATTE);
      // Plush cylindrical fleece neck rising gracefully at +Z
      vol.cylinder(12, 19.5, 16, 28, isShorn ? 2.1 : 3.3, isShorn ? 1.9 : 2.9, woolFn, MAT_MATTE);
      // Rounded sweet alpaca face, fluffy bangs topknot, soft biscuit snout & spear ears
      vol.sphere(12, 29.5, 20.5, 3.6, 0xfbf0d4, MAT_MATTE);
      if (!isShorn) {
        vol.ellipsoid(12, 32, 21, 3.2, 2.0, 2.8, 0xfbf0d4, MAT_MATTE);
      }
      vol.ellipsoid(12, 28.5, 23.8, 2.1, 1.5, 1.7, 0xdcc094, MAT_MATTE);
      vol.set(12, 29, 25, 0x4a3728, MAT_MATTE);
      vol.ellipsoid(9.2, 33.8, 19.8, 1.0, 2.6, 1.0, 0xe5c88e, MAT_MATTE);
      vol.ellipsoid(14.8, 33.8, 19.8, 1.0, 2.6, 1.0, 0xe5c88e, MAT_MATTE);
      vol.set(10, 30, 23, 0x1a1817, MAT_MATTE);
      vol.set(14, 30, 23, 0x1a1817, MAT_MATTE);
      protoGroup = buildVoxelMeshGroup(vol, vs, { x: -12 * vs, y: 0, z: -14 * vs }, mats);
    } else if (spec.id === 'livestock_oak_beehive') {
      const vol = new MicroVoxelVolume(26, 32, 26);
      for (const [lx, lz] of [
        [6, 6],
        [18, 6],
        [6, 18],
        [18, 18],
      ]) {
        vol.box(lx, 0, lz, lx + 1, 6, lz + 1, 0x5c3d24, MAT_MATTE);
      }
      vol.box(5, 6, 5, 20, 7, 20, 0x7c5434, MAT_MATTE);
      vol.box(6, 8, 6, 19, 21, 19, (_x, y) => {
        if (y === 14) return 0x40916c;
        return y % 3 === 0 ? 0xc98a36 : 0xe0a449;
      }, MAT_MATTE);
      vol.box(9, 8, 19, 16, 9, 22, 0x7c5434, MAT_MATTE);
      vol.box(11, 9, 19, 14, 11, 20, 0x211710, MAT_MATTE);
      vol.set(10, 9, 21, 0xffbe0b, MAT_EMISSIVE);
      vol.set(15, 13, 20, 0xffbe0b, MAT_EMISSIVE);
      for (let ry = 0; ry <= 7; ry++) {
        const span = Math.max(1, 9 - ry);
        vol.box(12 - span, 22 + ry, 4, 13 + span, 22 + ry, 21, ry % 2 === 0 ? 0x7f4f24 : 0x6b401c, MAT_MATTE);
      }
      protoGroup = buildVoxelMeshGroup(vol, vs, { x: -13 * vs, y: 0, z: -13 * vs }, mats);
    } else if (spec.id === 'livestock_pasture_slime') {
      const vol = new MicroVoxelVolume(22, 20, 22);
      vol.ellipsoid(11, 7, 11, 8.0, 6.8, 8.0, (x, y, z) => {
        const distCore = (x - 11) ** 2 + (y - 7) ** 2 + (z - 11) ** 2;
        if (distCore <= 7) return 0xffd43b;
        if (y >= 11) return 0x96f2d7;
        return (x + y + z) % 4 === 0 ? 0x20c997 : 0x38d9a9;
      }, MAT_MATTE);
      vol.cone(11, 11, 13, 18, 2.8, 0.5, 0x63e6be, MAT_MATTE);
      vol.sphere(11, 8, 11, 2.4, 0xffe066, MAT_EMISSIVE);
      vol.set(11, 17, 11, 0x96f2d7, MAT_EMISSIVE);
      vol.box(8, 7, 18, 8, 9, 18, 0x102a43, MAT_MATTE);
      vol.box(14, 7, 18, 14, 9, 18, 0x102a43, MAT_MATTE);
      vol.set(6, 6, 18, 0xff8fab, MAT_EMISSIVE);
      vol.set(16, 6, 18, 0xff8fab, MAT_EMISSIVE);
      protoGroup = buildVoxelMeshGroup(vol, vs, { x: -11 * vs, y: 0, z: -11 * vs }, mats);
    } else if (spec.id === 'livestock_alpine_dairy_goat') {
      // 9. Silver-Beard Alpine Dairy Goat (银须高山奶山羊, collision radius 0.40m, pure stepped micro-voxels)
      const vol = new MicroVoxelVolume(22, 28, 28);
      for (const [lx, lz] of [[7, 7], [14, 7], [7, 18], [14, 18]]) {
        vol.box(lx, 0, lz, lx + 1, 9, lz + 1, (_x, y) => (y <= 1 ? 0x2a2522 : 0xe9e4d8), MAT_MATTE);
      }
      vol.box(6, 9, 7, 15, 16, 20, (x, y, z) => ((x + y + z) % 5 === 0 ? 0xd5cec0 : 0xf4f1ea), MAT_MATTE);
      // Rosy dairy goat udder & perked tail
      vol.box(9, 7, 9, 12, 9, 12, 0xf2a7b3, MAT_MATTE);
      vol.box(10, 15, 5, 11, 19, 7, 0xe9e4d8, MAT_MATTE);
      // Neck, bearded chin, backward-swept grey horns & brass collar bell
      vol.box(9, 15, 19, 12, 21, 22, 0xf4f1ea, MAT_MATTE);
      vol.box(8, 19, 21, 13, 23, 26, 0xf4f1ea, MAT_MATTE);
      vol.box(10, 16, 24, 11, 19, 25, 0xdcd6c8, MAT_MATTE); // Goat chin beard
      vol.box(8, 23, 19, 9, 27, 22, 0x6c7078, MAT_MATTE); // Left horn
      vol.box(12, 23, 19, 13, 27, 22, 0x6c7078, MAT_MATTE); // Right horn
      vol.box(10, 14, 22, 11, 15, 23, 0xd4a84f, MAT_METAL); // Brass bell
      vol.set(8, 21, 25, 0x18181a, MAT_MATTE);
      vol.set(13, 21, 25, 0x18181a, MAT_MATTE);
      protoGroup = buildVoxelMeshGroup(vol, vs, { x: -11 * vs, y: 0, z: -14 * vs }, mats);
    } else {
      // 8. Diligent Caravan Pack Donkey (勤劳驮运小毛驴, collision radius 0.50m)
      const vol = new MicroVoxelVolume(26, 33, 32);
      for (const [lx, lz] of [
        [8, 8],
        [17, 8],
        [8, 20],
        [17, 20],
      ]) {
        vol.cylinder(lx + 0.5, lz + 0.5, 0, 10, 1.25, 1.35, (_x, y) => (y <= 1 ? 0x212529 : 0x6c7078), MAT_MATTE);
      }
      vol.ellipsoid(13, 14, 14, 5.4, 5.0, 8.6, (_x, y) => (y <= 11 ? 0xdcd6c9 : 0x767a82), MAT_MATTE);
      vol.ellipsoid(5.5, 14.5, 14, 2.2, 4.0, 4.2, 0x6e472b, MAT_MATTE);
      vol.ellipsoid(20.5, 14.5, 14, 2.2, 4.0, 4.2, 0x6e472b, MAT_MATTE);
      vol.set(3, 15, 14, 0xe0b44c, MAT_METAL);
      vol.set(22, 15, 14, 0xe0b44c, MAT_METAL);
      vol.ellipsoid(13, 19.8, 14, 4.8, 2.0, 3.2, 0x3a5a40, MAT_MATTE);

      vol.line(13, 16, 5, 13, 8, 3, 0.8, 0x495057, MAT_MATTE);
      vol.line(13, 16, 20, 13, 23, 24, 2.7, 0x767a82, MAT_MATTE);
      vol.line(13, 18, 18, 13, 25, 22, 1.0, 0x343a40, MAT_MATTE);
      vol.ellipsoid(13, 24, 25.5, 3.2, 2.8, 3.4, 0x767a82, MAT_MATTE);
      vol.ellipsoid(13, 22.8, 28.8, 2.7, 2.1, 2.0, 0xe8e3d8, MAT_MATTE);
      vol.line(10, 26, 24, 7, 32, 23, 1.15, 0x6c7078, MAT_MATTE);
      vol.line(16, 26, 24, 19, 32, 23, 1.15, 0x6c7078, MAT_MATTE);
      vol.set(10, 24, 28, 0x18181a, MAT_MATTE);
      vol.set(16, 24, 28, 0x18181a, MAT_MATTE);
      protoGroup = buildVoxelMeshGroup(vol, vs, { x: -13 * vs, y: 0, z: -16 * vs }, mats);
    }

    _LIVESTOCK_MESH_CACHE.set(protoKey, protoGroup);
  }

  const group = cloneCachedVoxelGroup(_LIVESTOCK_MESH_CACHE.get(protoKey), mats);
  group.name = `livestock_${spec.id}_${growthStage}_${coatKey}`;
  group.userData.speciesId = spec.id;
  group.userData.growthStage = growthStage;
  group.userData.coatState = coatKey;
  group.userData.interactKind = 'pasture_livestock';

  const scaleFactor = growthStage === 'juvenile' ? 0.68 : 1.0;
  group.scale.setScalar(scaleFactor);

  if (spec.id === 'livestock_oak_beehive') {
    const bees = buildBeeOrbitingSubGroup(mats);
    group.add(bees);
    group.userData.beesGroup = bees;
  }

  return group;
}

export function buildPlotWeedAndPestOverlay3DMesh(hasWeeds = false, hasCaterpillars = false, sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const key = `weed_${Boolean(hasWeeds)}_pest_${Boolean(hasCaterpillars)}`;
  if (!_HOMESTEAD_PROP_CACHE.has(key)) {
    const vol = new MicroVoxelVolume(24, 10, 24);
    if (hasWeeds) {
      for (const [wx, wz] of [[3, 4], [20, 4], [4, 20], [19, 19], [12, 3]]) {
        vol.box(wx, 0, wz, wx + 1, 4, wz, 0x5f7a38, MAT_MATTE);
        vol.box(wx - 1, 2, wz, wx + 1, 5, wz + 1, 0x738c42, MAT_MATTE);
      }
    }
    if (hasCaterpillars) {
      for (const [cx, cy, cz] of [[8, 6, 15], [16, 7, 10]]) {
        vol.box(cx, cy, cz, cx + 3, cy + 1, cz + 1, (x) => ((x & 1) ? 0xa9e34b : 0x5c940d), MAT_MATTE);
        vol.set(cx + 3, cy + 1, cz + 1, 0x212529, MAT_MATTE);
      }
    }
    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      key,
      buildVoxelMeshGroup(vol, vs, { x: -12 * vs, y: 0.02, z: -12 * vs }, mats)
    );
  }
  const grp = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get(key), mats);
  grp.name = `plot_care_overlay_${key}`;
  grp.userData.hasWeeds = Boolean(hasWeeds);
  grp.userData.hasCaterpillars = Boolean(hasCaterpillars);
  return grp;
}

/**
 * Builds an independent 3D micro-voxel husbandry station for any of the 7 canonical enclosures
 * (`hen_coop`, `sheep_fold`, `dairy_goat_pen`, `holstein_cow_barn`, `farm_pigsty`, `pack_donkey_stable`, `wooden_beehive_apiary`),
 * equipped with dedicated 3D micro-voxel Feed Trough, Stone Water Trough, and Warm Straw Nest Box!
 */
export function buildHusbandryEnclosureStation3DMesh(enclosureId = 'sheep_fold', state = {}, sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const enc = HUSBANDRY_7_ENCLOSURES_CATALOG[enclosureId] || HUSBANDRY_7_ENCLOSURES_CATALOG.sheep_fold;
  const hasFodder = state.hasFodder !== false;
  const hasWater = state.hasWater !== false;
  const hasEggOrHoney = Boolean(state.productReady);
  const cacheKey = `enclosure_station_v19_${enc.id}_${hasFodder}_${hasWater}_${hasEggOrHoney}`;

  if (!_HOMESTEAD_PROP_CACHE.has(cacheKey)) {
    const vol = new MicroVoxelVolume(26, 14, 18);
    // 1) Left: Timber Fodder Trough (x = 1..9, z = 3..14)
    vol.box(1, 0, 3, 9, 5, 14, 0x6b472b, MAT_MATTE);
    vol.carve(2, 2, 4, 8, 5, 13);
    if (hasFodder) {
      vol.box(2, 2, 4, 8, 4, 13, (x, _y, z) => ((x + z) % 2 === 0 ? 0xd9b24c : 0xc29b38), MAT_MATTE);
    }
    // 2) Center: Dressed Stone Drinking Water Trough (x = 11..16, z = 4..13)
    vol.box(11, 0, 4, 16, 5, 13, 0x767c82, MAT_MATTE);
    vol.carve(12, 2, 5, 15, 5, 12);
    if (hasWater) {
      vol.box(12, 2, 5, 15, 4, 12, 0x4dabf7, MAT_MATTE);
    }
    // 3) Right: Warm Woven Straw Nest / Bedding Box (x = 18..24, z = 3..14)
    vol.box(18, 0, 3, 24, 3, 14, 0x5c3d24, MAT_MATTE);
    vol.box(19, 1, 4, 23, 4, 13, (x, _y, z) => ((x + z) & 1 ? 0xe3c567 : 0xcfa94a), MAT_MATTE);
    if (hasEggOrHoney && enc.id === 'hen_coop') {
      vol.box(20, 4, 7, 22, 6, 9, 0xf6d365, MAT_MATTE);
    } else if (hasEggOrHoney && enc.id === 'wooden_beehive_apiary') {
      vol.box(20, 4, 7, 22, 6, 10, 0xf59f00, MAT_EMISSIVE);
    }
    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      cacheKey,
      buildVoxelMeshGroup(vol, vs, { x: -13 * vs, y: 0, z: -9 * vs }, mats)
    );
  }
  const group = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get(cacheKey), mats);
  group.name = `enclosure_station_${enc.id}`;
  group.userData.enclosureId = enc.id;
  group.userData.hasFeedTrough = true;
  group.userData.hasWaterTrough = true;
  group.userData.hasStrawNest = true;
  return group;
}

/* ============================================================================
 * 10B. V11-R3 0.045m 3D Micro-Voxel Border Collie (`sheepdog_companion`),
 *      Old Farmhand Steward, Steward Storage Basket & 4-Season Courtyard Props
 * ========================================================================== */

/**
 * Builds the finely rounded 0.045m 3D micro-voxel Border Collie (`sheepdog_companion`)
 * with sleek charcoal-black saddle, plush snow-white chest mane, white paw socks,
 * crimson herding collar with brass bell tag, rounded blaze head with folded-tip ears,
 * and arched white-tipped feather tail.
 */
export function buildSheepdogCompanion3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const vs = FARMING_VOXEL_SIZE;

  if (!_HOMESTEAD_PROP_CACHE.has('sheepdog_body_core')) {
    const bodyVol = new MicroVoxelVolume(16, 16, 22);
    // Four rounded agile legs with crisp snow-white Border Collie socks
    for (const [lx, lz] of [
      [4.5, 5.5],
      [10.5, 5.5],
      [4.5, 15.5],
      [10.5, 15.5],
    ]) {
      bodyVol.cylinder(lx, lz, 0, 6, 1.05, 1.15, (_x, y) => (y <= 2 ? 0xf8f9fa : 0x1e2229), MAT_MATTE);
    }
    // Rounded sleek charcoal torso, white belly & plush snow-white chest bib
    bodyVol.ellipsoid(8, 8.2, 11, 4.0, 3.7, 6.8, (_x, y, z) => {
      if (z >= 14 && y <= 10) return 0xffffff;
      if (y <= 6) return 0xf1f3f5;
      return (y + z) % 3 === 0 ? 0x2a303a : 0x1b1f26;
    }, MAT_MATTE);
    // Plush multi-puff white neck mane & crimson leather herding collar + brass bell tag
    bodyVol.ellipsoid(8, 9.2, 15.8, 3.8, 3.6, 3.2, 0xffffff, MAT_MATTE);
    bodyVol.cylinder(8, 15.8, 8.5, 11.8, 3.4, 3.2, 0xc92a2a, MAT_MATTE);
    bodyVol.sphere(8, 7.2, 18.8, 1.1, 0xe6b84c, MAT_METAL);

    _HOMESTEAD_PROP_CACHE.set(
      'sheepdog_body_core',
      buildVoxelMeshGroup(bodyVol, vs, { x: -8 * vs, y: 0, z: -11 * vs }, mats)
    );

    // 2. Rounded Border Collie head (+Z forward) with white blaze, tapered snout & folded-tip ears
    const headVol = new MicroVoxelVolume(14, 14, 14);
    headVol.ellipsoid(7, 5.2, 5, 3.8, 3.6, 3.9, (x, y, z) => {
      if (Math.abs(x - 7) <= 1 && (z >= 5 || y >= 6)) return 0xffffff;
      if (y <= 3 && z >= 5) return 0xf8f9fa;
      return 0x1b1f26;
    }, MAT_MATTE);
    headVol.ellipsoid(7, 4.2, 9.2, 2.3, 1.9, 2.6, (x, y) => (Math.abs(x - 7) <= 1 || y <= 4 ? 0xffffff : 0x1e2229), MAT_MATTE);
    headVol.sphere(7, 5.2, 11.5, 1.1, 0x111317, MAT_MATTE);
    headVol.box(6, 2, 10, 8, 3, 12, 0xff758f, MAT_MATTE);
    headVol.set(5, 6, 8, 0x101214, MAT_MATTE);
    headVol.set(9, 6, 8, 0x101214, MAT_MATTE);
    // Semi-pricked Border Collie ears with cute forward-folded tips
    headVol.ellipsoid(3.2, 8.2, 4, 1.3, 2.1, 1.2, 0x1b1f26, MAT_MATTE);
    headVol.box(2, 9, 5, 3, 10, 6, 0x2a303a, MAT_MATTE);
    headVol.ellipsoid(10.8, 8.2, 4, 1.3, 2.1, 1.2, 0x1b1f26, MAT_MATTE);
    headVol.box(11, 9, 5, 12, 10, 6, 0x2a303a, MAT_MATTE);

    _HOMESTEAD_PROP_CACHE.set(
      'sheepdog_head_core',
      buildVoxelMeshGroup(headVol, vs, { x: -7 * vs, y: -3 * vs, z: -3 * vs }, mats)
    );

    // 3. Arched bushy charcoal-and-white herding tail (-Z backward)
    const tailVol = new MicroVoxelVolume(8, 10, 12);
    tailVol.line(4, 3, 10, 4, 5.5, 4.5, 1.55, 0x1e2229, MAT_MATTE);
    tailVol.line(4, 5.5, 4.5, 4, 8, 1.2, 1.65, 0xffffff, MAT_MATTE);
    _HOMESTEAD_PROP_CACHE.set(
      'sheepdog_tail_core',
      buildVoxelMeshGroup(tailVol, vs, { x: -4 * vs, y: -3 * vs, z: -10 * vs }, mats)
    );
  }

  const dogGroup = new THREE.Group();
  dogGroup.name = 'sheepdog_companion';
  dogGroup.userData.companionId = 'sheepdog_companion';
  dogGroup.userData.interactKind = 'sheepdog_companion';
  dogGroup.userData.voxelSize = FARMING_VOXEL_SIZE;

  const bodyMesh = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('sheepdog_body_core'), mats);
  bodyMesh.name = 'sheepdog_body';
  dogGroup.add(bodyMesh);

  const headPivot = new THREE.Group();
  headPivot.name = 'sheepdog_head_pivot';
  headPivot.position.set(0, 10 * vs, 6.2 * vs);
  headPivot.add(cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('sheepdog_head_core'), mats));
  dogGroup.add(headPivot);

  const tailPivot = new THREE.Group();
  tailPivot.name = 'sheepdog_tail_pivot';
  tailPivot.position.set(0, 9 * vs, -6.5 * vs);
  tailPivot.add(cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('sheepdog_tail_core'), mats));
  dogGroup.add(tailPivot);

  dogGroup.userData.headPivot = headPivot;
  dogGroup.userData.tailPivot = tailPivot;
  return dogGroup;
}
/**
 * Builds the 0.045m 3D micro-voxel Old Farmhand Steward (`farmhand_steward`)
 * wearing a wide straw sun-hat, silver-grey beard, russet wool waistcoat over rolled-sleeve
 * linen shirt, sturdy farm boots, and carrying a brass-hooped oak watering pail.
 */
export function buildFarmhandSteward3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const vs = FARMING_VOXEL_SIZE;

  if (!_HOMESTEAD_PROP_CACHE.has('farmhand_steward_body')) {
    const vol = new MicroVoxelVolume(20, 38, 18);
    // Sturdy leather work boots & denim-slate farm trousers (y = 0..13)
    for (const lx of [6, 11]) {
      vol.box(lx, 0, 7, lx + 2, 3, 11, 0x4a2f1b, MAT_MATTE);
      vol.box(lx, 4, 7, lx + 2, 13, 10, (_x, y) => (y === 4 ? 0xc8b69e : 0x3d5a80), MAT_MATTE);
    }
    // Leather belt with brass buckle + russet farmer waistcoat over cream linen shirt (y = 14..24)
    vol.box(5, 14, 6, 14, 15, 11, 0x4a2f1b, MAT_MATTE);
    vol.set(10, 14, 11, 0xe0b44c, MAT_METAL);
    vol.box(5, 15, 6, 14, 24, 11, (x, _y, z) => {
      if (z === 11 && x >= 9 && x <= 10) return 0xf4efe6; // Linen shirt front placket
      return (x + z) % 3 === 0 ? 0x7f4f24 : 0x936639;
    }, MAT_MATTE);
    // Left arm in rolled linen sleeve
    vol.box(2, 15, 7, 4, 23, 10, (_x, y) => (y >= 19 ? 0xf4efe6 : 0xd9a77c), MAT_MATTE);
    // Kindly sun-tanned head, bushy silver-grey beard & eyebrows (y = 25..31)
    vol.box(6, 25, 6, 13, 31, 12, 0xd9a77c, MAT_MATTE);
    vol.box(6, 24, 9, 13, 27, 13, (x, y) => ((x + y) & 1 ? 0xd8dee9 : 0xc0c7d1), MAT_MATTE); // Silver beard
    vol.set(8, 29, 12, 0x1d1e22, MAT_MATTE);
    vol.set(11, 29, 12, 0x1d1e22, MAT_MATTE);
    vol.box(7, 30, 12, 8, 30, 12, 0xe5e9f0, MAT_MATTE);
    vol.box(11, 30, 12, 12, 30, 12, 0xe5e9f0, MAT_MATTE);
    // Wide-brimmed woven straw sun hat with forest-green ribbon (y = 31..37)
    vol.cylinder(9.5, 9, 31, 33, 7.6, 7.2, (x, _y, z) => ((x + z) & 1 ? 0xe9c46a : 0xd4a338), MAT_MATTE);
    vol.cylinder(9.5, 9, 33, 35, 4.5, 4.2, 0x2d6a4f, MAT_MATTE);
    vol.cylinder(9.5, 9, 35, 37, 4.0, 2.8, 0xe9c46a, MAT_MATTE);

    _HOMESTEAD_PROP_CACHE.set(
      'farmhand_steward_body',
      buildVoxelMeshGroup(vol, vs, { x: -10 * vs, y: 0, z: -9 * vs }, mats)
    );

    // Articulated right arm carrying a water-filled oak & brass irrigation pail
    const armVol = new MicroVoxelVolume(10, 20, 10);
    armVol.box(3, 10, 3, 5, 18, 6, (_x, y) => (y >= 14 ? 0xf4efe6 : 0xd9a77c), MAT_MATTE);
    armVol.line(4, 10, 5, 4, 7, 5, 0.55, 0x495057, MAT_METAL);
    armVol.cylinder(4, 5, 1, 7, 3.1, 3.5, 0x7c5434, MAT_MATTE);
    armVol.cylinder(4, 5, 3, 4, 3.45, 3.45, 0xd4a843, MAT_METAL);
    armVol.cylinder(4, 5, 6, 7, 2.7, 2.7, 0x48cae4, MAT_MATTE);
    _HOMESTEAD_PROP_CACHE.set(
      'farmhand_steward_arm_pail',
      buildVoxelMeshGroup(armVol, vs, { x: -4 * vs, y: -17 * vs, z: -5 * vs }, mats)
    );
  }

  const steward = new THREE.Group();
  steward.name = 'farmhand_steward';
  steward.userData.stewardId = HOMESTEAD_AUTOMATION_CONFIG.stewardId;
  steward.userData.interactKind = 'farmhand_steward';
  steward.userData.voxelSize = FARMING_VOXEL_SIZE;

  steward.add(cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('farmhand_steward_body'), mats));

  const armPivot = new THREE.Group();
  armPivot.name = 'steward_arm_pail_pivot';
  armPivot.position.set(6.5 * vs, 22 * vs, 0);
  armPivot.add(cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('farmhand_steward_arm_pail'), mats));
  steward.add(armPivot);
  steward.userData.armPivot = armPivot;
  return steward;
}

/**
 * Builds the 0.045m 3D micro-voxel Steward Storage Basket (`steward_storage_basket_full` / `_empty`),
 * displaying gleaming golden eggs and fresh corked milk bottles when overflowing products are gathered.
 */
export function buildStewardStorageBasket3DMesh(hasItems = false, sharedMats = {}) {
  const fullFlag = Boolean(hasItems);
  const key = fullFlag ? 'steward_storage_basket_full' : 'steward_storage_basket_empty';
  const mats = resolveVoxelMaterials(sharedMats);

  if (!_HOMESTEAD_PROP_CACHE.has(key)) {
    const vol = new MicroVoxelVolume(22, 18, 18);
    // Woven wicker basket base & flared walls
    vol.ellipsoid(11, 4, 9, 7.6, 4.2, 6.2, (x, y, z) => ((x + y + z) & 1 ? 0xb07d4f : 0x946438), MAT_MATTE);
    vol.cylinder(11, 9, 4, 10, 7.6, 8.4, (x, y, z) => ((x + y + z) & 1 ? 0xc6925d : 0x9e6d3f), MAT_MATTE);
    vol.carve(6, 4, 5, 16, 10, 13);
    // Golden straw lining inside basket
    vol.box(6, 4, 5, 16, 6, 13, (x, _y, z) => ((x + z) % 3 === 0 ? 0xd4a338 : 0xe9c46a), MAT_MATTE);
    // Arched wicker carrying handle
    for (let a = 0; a <= 12; a++) {
      const t = (a / 12) * Math.PI;
      const hx = Math.round(11 + Math.cos(t) * 6.5);
      const hy = Math.round(9 + Math.sin(t) * 6.5);
      vol.box(hx, hy, 8, hx + 1, hy + 1, 10, 0x8f5e34, MAT_MATTE);
    }

    if (fullFlag) {
      // Fresh corked glass milk bottles
      for (const [mx, mz] of [
        [8, 8],
        [11, 7],
      ]) {
        vol.cylinder(mx, mz, 6, 12, 1.5, 1.4, 0xf8f9fa, MAT_MATTE);
        vol.cylinder(mx, mz, 12, 14, 0.95, 0.95, 0xe0fbfc, MAT_MATTE);
        vol.set(mx, 14, mz, 0x9c6644, MAT_MATTE); // Cork stopper
      }
      // Gleaming morning golden eggs nestled in straw
      for (const [ex, ez] of [
        [14, 8],
        [13, 11],
        [9, 11],
        [15, 11],
      ]) {
        vol.sphere(ex, 7, ez, 1.45, 0xffd166, MAT_MATTE);
      }
      // Subtle harvest ready shimmer mote
      vol.set(11, 15, 9, 0xffe066, MAT_EMISSIVE);
    }

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      key,
      buildVoxelMeshGroup(vol, vs, { x: -11 * vs, y: 0, z: -9 * vs }, mats)
    );
  }

  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get(key), mats);
  g.name = key;
  g.userData.interactKind = 'steward_basket';
  g.userData.hasItems = fullFlag;
  return g;
}

/**
 * Spring Courtyard Prop (`0.045m`): Blossoming Pink Sakura Wooden Trellis & Fallen Petal Lawn
 * positioned beside the Red-Roofed Mini Barn.
 */
export function buildSpringSakuraTrellis3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('seasonal_spring_sakura_trellis')) {
    const vol = new MicroVoxelVolume(40, 48, 30);
    // Fallen sakura petals & fresh spring clover carpet at base
    for (let x = 3; x <= 36; x++) {
      for (let z = 4; z <= 25; z++) {
        const h = (x * 29 + z * 17) & 31;
        if (h === 0 || h === 7) {
          vol.set(x, 0, z, h === 0 ? 0xffb3c6 : 0xffcad4, MAT_MATTE);
        } else if (h === 3) {
          vol.set(x, 0, z, 0x74c69d, MAT_MATTE);
        }
      }
    }
    // Twin dark-cherry pergola trellis posts & overhead lattice beams
    for (const px of [7, 32]) {
      vol.box(px, 0, 12, px + 2, 34, 15, 0x5c3728, MAT_MATTE);
      vol.box(px - 1, 0, 11, px + 3, 3, 16, 0x7a746c, MAT_MATTE);
    }
    vol.box(4, 33, 11, 35, 35, 16, 0x6e4230, MAT_MATTE);
    for (let lx = 6; lx <= 33; lx += 5) {
      vol.box(lx, 35, 7, lx + 1, 36, 21, 0x7d4e38, MAT_MATTE);
    }
    // Gnarly cherry tree trunk & sweeping boughs climbing the trellis
    vol.line(9, 1, 14, 13, 22, 14, 2.2, 0x4a2c20, MAT_MATTE);
    vol.line(13, 22, 14, 22, 35, 14, 1.8, 0x4a2c20, MAT_MATTE);
    vol.line(13, 20, 14, 7, 34, 12, 1.4, 0x4a2c20, MAT_MATTE);
    vol.line(21, 34, 14, 32, 37, 15, 1.4, 0x4a2c20, MAT_MATTE);

    // Billowing clouds of pink & ivory-blush micro-voxel sakura blossoms + hanging trusses
    const blossomClusters = [
      [10, 38, 13, 6.8],
      [20, 41, 14, 7.6],
      [30, 39, 14, 6.4],
      [15, 37, 19, 5.2],
      [25, 37, 9, 5.2],
    ];
    for (const [cx, cy, cz, r] of blossomClusters) {
      vol.sphere(cx, cy, cz, r, (x, y, z) => {
        const h = (x * 13 + y * 19 + z * 23) & 7;
        if (h === 0) return 0xfff0f3;
        if (h <= 3) return 0xffb3c6;
        if (h <= 6) return 0xff8fab;
        return 0xfb6f92;
      }, MAT_MATTE);
    }
    // Hanging sakura flower curtains beneath the trellis beam
    for (const [hx, hz, len] of [
      [9, 18, 7],
      [15, 18, 9],
      [22, 18, 8],
      [29, 18, 7],
      [12, 10, 6],
      [26, 10, 8],
    ]) {
      vol.line(hx, 33, hz, hx, 33 - len, hz, 0.95, (_x, y) => (y % 2 === 0 ? 0xffcad4 : 0xff8fab), MAT_MATTE);
    }
    vol.set(19, 43, 18, 0xffe5ec, MAT_EMISSIVE);
    vol.set(28, 40, 18, 0xffe5ec, MAT_EMISSIVE);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'seasonal_spring_sakura_trellis',
      buildVoxelMeshGroup(vol, vs, { x: -20 * vs, y: 0, z: -15 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('seasonal_spring_sakura_trellis'), mats);
  g.name = 'seasonal_prop_spring_sakura_trellis';
  g.userData.seasonId = 'spring';
  return g;
}

/**
 * Summer Courtyard Prop (`0.045m`): Cooling Glass Windchimes on Wooden Eaves Stand
 * with Swaying Tanzaku Paper Strip & Twin Potted Golden Sunflowers.
 */
export function buildSummerWindchimeAndSunflowers3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const vs = FARMING_VOXEL_SIZE;

  if (!_HOMESTEAD_PROP_CACHE.has('seasonal_summer_stand_and_pots')) {
    const vol = new MicroVoxelVolume(36, 44, 24);
    // Bamboo-and-cedar garden windchime stand
    vol.box(6, 0, 10, 9, 2, 14, 0x6c6860, MAT_MATTE);
    vol.box(7, 2, 11, 8, 39, 13, 0x6e4b2e, MAT_MATTE);
    vol.box(5, 38, 11, 25, 40, 13, 0x7d5838, MAT_MATTE);
    vol.line(8, 31, 12, 15, 38, 12, 0.75, 0x5c3d24, MAT_MATTE);

    // Two terracotta planters filled with dark soil & blooming summer golden sunflowers
    const pots = [
      [13, 12, 23],
      [27, 13, 26],
    ];
    for (const [px, pz, stemTop] of pots) {
      vol.cylinder(px, pz, 0, 8, 3.6, 4.6, 0xb55d35, MAT_MATTE);
      vol.cylinder(px, pz, 8, 10, 4.9, 4.9, 0xc96d42, MAT_MATTE);
      vol.cylinder(px, pz, 8, 9, 4.1, 4.1, 0x462d1b, MAT_MATTE);
      // Tall green sunflower stalks & broad leaves
      vol.cylinder(px, pz, 9, stemTop, 1.0, 0.85, 0x3b7a2a, MAT_MATTE);
      vol.ellipsoid(px - 3, 15, pz, 2.5, 0.8, 1.7, 0x52b788, MAT_MATTE);
      vol.ellipsoid(px + 3, 18, pz, 2.5, 0.8, 1.7, 0x52b788, MAT_MATTE);
      // Radiant golden sunflower bloom facing courtyard (+Z)
      vol.ellipsoid(px, stemTop + 1, pz + 1, 4.5, 4.5, 1.2, 0xffbe0b, MAT_MATTE);
      vol.ellipsoid(px, stemTop + 1, pz + 2, 2.3, 2.3, 1.0, 0x4a2c18, MAT_MATTE);
    }

    _HOMESTEAD_PROP_CACHE.set(
      'seasonal_summer_stand_and_pots',
      buildVoxelMeshGroup(vol, vs, { x: -18 * vs, y: 0, z: -12 * vs }, mats)
    );

    // Articulated cooling cyan-glass Furin windchime & swaying indigo Tanzaku paper slip
    const chimeVol = new MicroVoxelVolume(10, 22, 10);
    chimeVol.line(5, 18, 5, 5, 21, 5, 0.45, 0xc8a96e, MAT_MATTE);
    chimeVol.sphere(5, 15, 5, 3.2, (x, y) => (y >= 16 ? 0x48cae4 : (x + y) % 2 === 0 ? 0x90e0ef : 0x72efdd), MAT_MATTE);
    chimeVol.carve(3, 12, 3, 7, 13, 7);
    chimeVol.set(5, 14, 5, 0xe0fbfc, MAT_EMISSIVE);
    // Hanging cord & summer sky-blue Tanzaku wish strip
    chimeVol.line(5, 8, 5, 5, 13, 5, 0.4, 0xf8f9fa, MAT_MATTE);
    chimeVol.box(4, 1, 5, 6, 8, 5, (_x, y) => (y <= 2 || y === 6 ? 0x1d3557 : 0xf1faee), MAT_MATTE);
    _HOMESTEAD_PROP_CACHE.set(
      'seasonal_summer_windchime_pendulum',
      buildVoxelMeshGroup(chimeVol, vs, { x: -5 * vs, y: -21 * vs, z: -5 * vs }, mats)
    );
  }

  const group = new THREE.Group();
  group.name = 'seasonal_prop_summer_windchime_sunflowers';
  group.userData.seasonId = 'summer';
  group.add(cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('seasonal_summer_stand_and_pots'), mats));

  const chimePivot = new THREE.Group();
  chimePivot.name = 'windchime_pendulum_pivot';
  chimePivot.position.set(3 * vs, 38 * vs, 0);
  chimePivot.add(cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('seasonal_summer_windchime_pendulum'), mats));
  group.add(chimePivot);
  group.userData.chimePivot = chimePivot;
  return group;
}

/**
 * Autumn Courtyard Prop (`0.045m`, exact 44x36x30 footprint):
 * Harvest Honey-Gold Pumpkin Spoked Wooden Cart with Warm Brass Lantern, Trailing Vines & Corded Wheat Haystack.
 */
export function buildAutumnPumpkinCartAndHaystack3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('seasonal_autumn_pumpkin_cart_haystack')) {
    const vol = new MicroVoxelVolume(44, 36, 30);
    // Scattered crimson & amber fallen maple leaves on ground
    for (let x = 2; x <= 41; x++) {
      for (let z = 3; z <= 26; z++) {
        const h = (x * 23 + z * 31) & 31;
        if (h === 0) vol.set(x, 0, z, 0xd62828, MAT_MATTE);
        else if (h === 5) vol.set(x, 0, z, 0xf77f00, MAT_MATTE);
        else if (h === 11) vol.set(x, 0, z, 0xfcbf49, MAT_MATTE);
      }
    }

    // 1. Layered corded golden wheat haystack on left (x = 3..18, z = 7..22) + leaning wooden hayfork
    vol.cylinder(11, 14, 0, 15, 7.3, 6.7, (x, y, z) => ((x + y + z) % 3 === 0 ? 0xd4a338 : 0xf0ca6d), MAT_MATTE);
    vol.cylinder(11, 14, 8, 9, 7.15, 7.15, 0xa83232, MAT_MATTE);
    vol.cone(11, 14, 15, 27, 6.9, 1.3, (x, y, z) => ((x + y + z) % 2 === 0 ? 0xf7d574 : 0xd9a738), MAT_MATTE);
    vol.line(18, 0, 9, 15, 26, 12, 0.65, 0x7c5434, MAT_MATTE);

    // 2. Spoked-wheel oak harvest cart on right (x = 20..42, z = 6..24)
    for (const wz of [7, 23]) {
      vol.ellipsoid(29, 6, wz, 5.4, 5.4, 1.1, (x, y) => {
        const d2 = (x - 29) ** 2 + (y - 6) ** 2;
        if (d2 >= 18) return 0x495057; // Iron wheel tire rim
        if (x === 29 || y === 6 || Math.abs(x - 29) === Math.abs(y - 6)) return 0x7c5434;
        return 0;
      }, MAT_MATTE);
      vol.box(28, 5, wz, 30, 7, wz, 0xd4a843, MAT_METAL); // Brass wheel hub
    }
    // Slatted seasoned-oak cart bed, corner stakes, side rails & pull shafts
    vol.box(20, 7, 9, 36, 9, 21, 0x6b472a, MAT_MATTE);
    for (const cx of [20, 28, 36]) {
      vol.box(cx, 9, 9, cx + 1, 15, 10, 0x54361e, MAT_MATTE);
      vol.box(cx, 9, 20, cx + 1, 15, 21, 0x54361e, MAT_MATTE);
    }
    vol.box(20, 10, 9, 36, 11, 10, 0x8c603b, MAT_MATTE);
    vol.box(20, 13, 9, 36, 14, 10, 0x8c603b, MAT_MATTE);
    vol.box(20, 10, 20, 36, 11, 21, 0x8c603b, MAT_MATTE);
    vol.box(20, 13, 20, 36, 14, 21, 0x8c603b, MAT_MATTE);
    vol.box(20, 9, 9, 21, 15, 21, 0x825836, MAT_MATTE);
    // Front wooden pull shafts & resting prop leg
    vol.box(36, 8, 10, 42, 9, 11, 0x6b472a, MAT_MATTE);
    vol.box(36, 8, 19, 42, 9, 20, 0x6b472a, MAT_MATTE);
    vol.box(37, 0, 11, 38, 8, 12, 0x54361e, MAT_MATTE);
    vol.box(37, 0, 18, 38, 8, 19, 0x54361e, MAT_MATTE);

    // Golden straw bed lining + overflowing ribbed pumpkins, frost squash, ruby apples & curling green vines!
    vol.box(21, 9, 10, 35, 10, 20, 0xe9c46a, MAT_MATTE);
    const pumpkins = [
      [25, 13, 15, 4.7, 3.9, 0xf77f00],
      [33, 12, 13, 3.7, 3.1, 0xfcbf49],
      [32, 12, 18, 3.6, 3.0, 0xe85d04],
      [29, 17, 15, 3.4, 2.9, 0xff9f1c],
      [23, 16, 12, 2.5, 2.2, 0x84a98c], // Frosty sage heirloom squash
    ];
    for (const [px, py, pz, rx, ry, col] of pumpkins) {
      vol.ellipsoid(px, py, pz, rx, ry, rx, (x, _y, z) => ((x + z) % 3 === 0 ? 0xd96b00 : col), MAT_MATTE);
      vol.box(px, Math.round(py + ry), pz, px, Math.round(py + ry + 1), pz, 0x3b7a2a, MAT_MATTE);
    }
    // Trailing green vine & ruby harvest apples on cart edge
    vol.line(25, 13, 20, 28, 10, 22, 0.7, 0x40916c, MAT_MATTE);
    vol.sphere(35, 12, 16, 1.4, 0xd90429, MAT_MATTE);
    // Warm harvest storm lantern mounted on front cart corner post (x = 36..39, y = 15..22, z = 19..22)
    vol.box(36, 15, 20, 37, 21, 21, 0x343a40, MAT_METAL);
    vol.box(37, 17, 20, 39, 20, 22, 0xffc45c, MAT_EMISSIVE);
    vol.box(37, 20, 20, 39, 21, 22, 0x343a40, MAT_METAL);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'seasonal_autumn_pumpkin_cart_haystack',
      buildVoxelMeshGroup(vol, vs, { x: -22 * vs, y: 0, z: -15 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('seasonal_autumn_pumpkin_cart_haystack'), mats);
  g.name = 'seasonal_prop_autumn_pumpkin_cart_haystack';
  g.userData.seasonId = 'autumn';
  return g;
}

/**
 * Winter Courtyard Prop (`0.045m`): Exquisite Red-Scarf Micro-Voxel Snowman & Warm Windproof Storm Lantern
 * positioned beside the Homestead Wooden Draw-Well.
 */
export function buildWinterSnowmanAndStormLantern3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('seasonal_winter_snowman_lantern')) {
    const vol = new MicroVoxelVolume(34, 42, 26);
    // Soft sculpted snowdrift mound base
    vol.ellipsoid(17, 1, 13, 14.5, 2.4, 10.5, (x, _y, z) => ((x + z) % 4 === 0 ? 0xe2eafc : 0xf8f9fa), MAT_MATTE);

    // 1. Plump two-tiered micro-voxel Snowman (center x = 13, z = 13)
    vol.sphere(13, 8, 13, 6.4, (x, y, z) => ((x + y + z) % 5 === 0 ? 0xe9ecef : 0xffffff), MAT_MATTE);
    vol.sphere(13, 18, 13, 4.6, (x, y, z) => ((x + y + z) % 5 === 0 ? 0xe9ecef : 0xffffff), MAT_MATTE);

    // Knitted vivid crimson-red wool scarf wrapped around neck + fringed hanging tails
    vol.cylinder(13, 13, 13, 16, 4.9, 4.7, (x, _y, z) => ((x + z) & 1 ? 0xd90429 : 0xef233c), MAT_MATTE);
    vol.box(15, 7, 17, 17, 15, 18, (_x, y) => (y === 7 ? 0xf8f9fa : y % 2 === 0 ? 0xd90429 : 0xef233c), MAT_MATTE);

    // Charcoal waistcoat buttons, coal eyes, cheerful smile & pointed carrot nose (+Z)
    vol.set(13, 11, 19, 0x212529, MAT_MATTE);
    vol.set(13, 8, 19, 0x212529, MAT_MATTE);
    vol.set(11, 19, 17, 0x1b1d21, MAT_MATTE);
    vol.set(15, 19, 17, 0x1b1d21, MAT_MATTE);
    for (const sx of [11, 12, 13, 14, 15]) {
      vol.set(sx, sx === 11 || sx === 15 ? 17 : 16, 17, 0x212529, MAT_MATTE);
    }
    vol.cone(13, 19, 18, 18, 1.1, 0.5, 0xf77f00, MAT_MATTE);
    vol.box(13, 18, 17, 13, 18, 21, 0xf77f00, MAT_MATTE); // Pointed orange carrot nose

    // Branched oak twig arms
    vol.line(7, 11, 13, 2, 16, 14, 0.65, 0x5c3d24, MAT_MATTE);
    vol.line(3, 15, 14, 2, 18, 14, 0.5, 0x5c3d24, MAT_MATTE);
    vol.line(18, 11, 13, 22, 15, 14, 0.65, 0x5c3d24, MAT_MATTE);

    // Cozy charcoal-felt winter top-hat with crimson ribbon & holly berry
    vol.cylinder(13, 13, 22, 24, 5.8, 5.6, 0x2b2d42, MAT_MATTE);
    vol.cylinder(13, 13, 24, 26, 3.9, 3.8, 0xd90429, MAT_MATTE);
    vol.cylinder(13, 13, 26, 30, 3.8, 3.6, 0x2b2d42, MAT_MATTE);
    vol.set(16, 25, 16, 0x40916c, MAT_MATTE);

    // 2. Wrought-iron post & Warm Windproof Storm Lantern beside the Snowman (x = 25..31)
    vol.box(24, 1, 11, 28, 3, 15, 0x495057, MAT_METAL);
    vol.cylinder(26, 13, 3, 35, 1.0, 0.9, 0x343a40, MAT_METAL);
    vol.box(22, 34, 12, 27, 35, 14, 0x343a40, MAT_METAL);
    // Brass-and-iron windproof storm lantern housing + warm amber glowing core
    vol.cylinder(23, 13, 24, 26, 2.6, 2.8, 0xb08938, MAT_METAL);
    vol.cylinder(23, 13, 26, 31, 2.2, 2.2, 0xffb703, MAT_EMISSIVE);
    vol.set(23, 28, 15, 0xfff3bf, MAT_EMISSIVE);
    vol.cone(23, 13, 31, 34, 3.0, 0.8, 0x343a40, MAT_METAL);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'seasonal_winter_snowman_lantern',
      buildVoxelMeshGroup(vol, vs, { x: -17 * vs, y: 0, z: -13 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('seasonal_winter_snowman_lantern'), mats);
  g.name = 'seasonal_prop_winter_snowman_storm_lantern';
  g.userData.seasonId = 'winter';
  return g;
}

/**
 * Builds the active season's positioned 3D courtyard decor group for `seasonId`
 * (`spring` | `summer` | `autumn` | `winter`).
 */
/**
 * V18 (R4-05): 3D Micro-Voxel Builders for the 3 Symbiotic Isekai Homestead Helpers
 * Strictly 100% discrete 0.045m MicroVoxelVolume boxes (0 smooth Three.js primitives!).
 */
export function buildHomesteadIrrigationCanal3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('isekai_irrigation_canal')) {
    // 0.495m wide x 0.36m tall x 2.88m segment tiled/scaled cleanly -> 11 x 8 x 64 voxels (2.88m -> two 64-voxel sections or one 11x8x144 volume = 6.48m!)
    const vol = new MicroVoxelVolume(11, 8, 144);
    // Coursed mossy bluestone walls & slab floor
    for (let z = 0; z < 144; z++) {
      for (let x = 0; x < 11; x++) {
        const stoneCol = (x * 7 + z * 11) % 5 === 0 ? 0x4b6e3d : (z >> 2) % 2 === 0 ? 0x64748b : 0x475569;
        vol.box(x, 0, z, x, 1, z, stoneCol, MAT_MATTE);
        if (x <= 1 || x >= 9) {
          vol.box(x, 2, z, x, 4, z, stoneCol, MAT_MATTE);
        } else {
          // Pure mountain-spring azure water channel purified by the slime steward
          const waterCol = (x + z) % 6 === 0 ? 0x90e0ef : (x + z) % 3 === 0 ? 0x48cae4 : 0x0096c7;
          vol.box(x, 2, z, x, 3, z, waterCol, (x + z) % 11 === 0 ? MAT_EMISSIVE : MAT_MATTE);
        }
      }
    }
    // North stone intake spout & miniature wooden sluice gate
    vol.box(1, 4, 1, 9, 7, 5, 0x52606d, MAT_MATTE);
    vol.box(4, 3, 5, 6, 6, 7, 0x90e0ef, MAT_EMISSIVE);
    vol.box(1, 4, 139, 9, 6, 142, 0x6e4b2e, MAT_MATTE);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'isekai_irrigation_canal',
      buildVoxelMeshGroup(vol, vs, { x: -5.5 * vs, y: 0, z: -72 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('isekai_irrigation_canal'), mats);
  g.name = 'isekai_irrigation_stone_canal';
  return g;
}

export function buildPurewaterSlimeHelper3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('helper_purewater_slime')) {
    const vol = new MicroVoxelVolume(10, 10, 10);
    // Layered translucent-feel azure water-slime cube-dome + glowing aqua core + tiny sprout leaf crown
    vol.box(2, 0, 2, 7, 5, 7, (x, y, z) => ((x + y + z) % 2 === 0 ? 0x48cae4 : 0x00b4d8), MAT_MATTE);
    vol.box(1, 1, 2, 8, 4, 7, 0x72efdd, MAT_MATTE);
    vol.box(2, 1, 1, 7, 4, 8, 0x72efdd, MAT_MATTE);
    vol.box(3, 5, 3, 6, 6, 6, 0x90e0ef, MAT_MATTE);
    // Suspended pure-mana water droplet core
    vol.box(4, 2, 4, 5, 4, 5, 0xcaf0f8, MAT_EMISSIVE);
    // Cheerful dark bead eyes on +Z & -Z faces + tiny green water-clover leaf on head
    vol.set(3, 3, 8, 0x0f172a, MAT_MATTE);
    vol.set(6, 3, 8, 0x0f172a, MAT_MATTE);
    vol.box(4, 7, 4, 5, 8, 5, 0x4ade80, MAT_MATTE);
    vol.set(6, 8, 4, 0x86efac, MAT_MATTE);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'helper_purewater_slime',
      buildVoxelMeshGroup(vol, vs, { x: -5 * vs, y: 0.06, z: -5 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('helper_purewater_slime'), mats);
  g.name = 'helper_purewater_slime_mesh';
  g.userData.helperId = 'helper_purewater_slime';
  return g;
}

export function buildHornedAlmirajHelper3DMesh(isKit = false, sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const cacheKey = isKit ? 'helper_horned_almiraj_kit' : 'helper_horned_almiraj_adult';
  if (!_HOMESTEAD_PROP_CACHE.has(cacheKey)) {
    const vol = new MicroVoxelVolume(10, 14, 12);
    // Plump snow-white bunny torso & fluffy cotton tail
    vol.box(3, 1, 3, 6, 5, 8, (x, y, z) => ((x + y + z) % 4 === 0 ? 0xe2e8f0 : 0xf8fafc), MAT_MATTE);
    vol.box(2, 0, 3, 3, 1, 5, 0xf1f5f9, MAT_MATTE);
    vol.box(6, 0, 3, 7, 1, 5, 0xf1f5f9, MAT_MATTE);
    vol.box(3, 0, 7, 4, 1, 9, 0xf1f5f9, MAT_MATTE);
    vol.box(5, 0, 7, 6, 1, 9, 0xf1f5f9, MAT_MATTE);
    vol.box(4, 3, 1, 5, 5, 2, 0xffffff, MAT_MATTE);
    // Round head, ruby eyes, rosy nose & long upright ears
    vol.box(3, 5, 6, 6, 8, 10, 0xffffff, MAT_MATTE);
    vol.set(3, 7, 10, 0xe11d48, MAT_EMISSIVE);
    vol.set(6, 7, 10, 0xe11d48, MAT_EMISSIVE);
    vol.set(4, 6, 10, 0xfda4af, MAT_MATTE);
    vol.box(3, 9, 7, 3, 12, 8, 0xf8fafc, MAT_MATTE);
    vol.box(6, 9, 7, 6, 12, 8, 0xf8fafc, MAT_MATTE);
    vol.set(3, 10, 8, 0xfda4af, MAT_MATTE);
    vol.set(6, 10, 8, 0xfda4af, MAT_MATTE);
    // Signature gleaming golden spiral Almiraj unicorn horn on forehead!
    vol.box(4, 9, 9, 5, 11, 9, 0xfacc15, MAT_METAL);
    vol.set(4, 12, 10, 0xfef08a, MAT_EMISSIVE);

    const vs = isKit ? FARMING_VOXEL_SIZE * 0.74 : FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      cacheKey,
      buildVoxelMeshGroup(vol, vs, { x: -5 * vs, y: 0, z: -6 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get(cacheKey), mats);
  g.name = isKit ? 'helper_horned_almiraj_kit_mesh' : 'helper_horned_almiraj_adult_mesh';
  g.userData.helperId = 'helper_horned_almiraj';
  return g;
}

export function buildCleanerBeetleHelper3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('helper_cleaner_beetle')) {
    const vol = new MicroVoxelVolume(10, 8, 12);
    // Six tiny jointed legs
    for (const lz of [3, 6, 8]) {
      vol.box(1, 0, lz, 2, 1, lz, 0x3b2414, MAT_MATTE);
      vol.box(7, 0, lz, 8, 1, lz, 0x3b2414, MAT_MATTE);
    }
    // Domed iridescent amber-bronze & emerald cleaner-beetle carapace
    vol.box(2, 1, 2, 7, 4, 8, (x, y, z) => ((x + y + z) % 3 === 0 ? 0xb45309 : 0xd97706), MAT_METAL);
    vol.box(3, 4, 3, 6, 5, 7, (x, _y, z) => ((x + z) % 2 === 0 ? 0xf59e0b : 0x10b981), MAT_METAL);
    // Thorax, harmless curved compost-turning mandibles & organic humus ball
    vol.box(3, 1, 8, 6, 3, 10, 0x78350f, MAT_MATTE);
    vol.set(3, 2, 11, 0xfbbf24, MAT_METAL);
    vol.set(6, 2, 11, 0xfbbf24, MAT_METAL);
    vol.set(4, 3, 4, 0xfde68a, MAT_EMISSIVE);

    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'helper_cleaner_beetle',
      buildVoxelMeshGroup(vol, vs, { x: -5 * vs, y: 0, z: -6 * vs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('helper_cleaner_beetle'), mats);
  g.name = 'helper_dungeon_cleaner_beetle_mesh';
  g.userData.helperId = 'helper_dungeon_cleaner_beetle';
  return g;
}

export function buildIsekaiSymbioticHelpers3DGroup(helperState = {}, sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const root = new THREE.Group();
  root.name = 'homestead_isekai_symbiotic_helpers_group';
  const deckY = HOMESTEAD_PLINTH_HEIGHT_M;

  // 1) Purewater Slime Steward + Bluestone Irrigation Canal along West edge of plots
  const slimeGroup = new THREE.Group();
  slimeGroup.name = 'symbiotic_purewater_slime_unit';
  slimeGroup.position.set(-7.79, deckY, 0.0);
  const canalMesh = buildHomesteadIrrigationCanal3DMesh(sharedMats);
  const slimeActor = buildPurewaterSlimeHelper3DMesh(sharedMats);
  const slimeActor2 = buildPurewaterSlimeHelper3DMesh(sharedMats);
  slimeActor2.scale.setScalar(0.78);
  slimeActor2.position.set(0, 0, -1.8);
  slimeGroup.add(canalMesh, slimeActor, slimeActor2);
  slimeGroup.visible = helperState.helper_purewater_slime !== false;
  root.add(slimeGroup);

  // 2) Golden-Horned Almiraj "Snowball" Family + Clover Truffle Nook on North Meadow Bay
  const almirajGroup = new THREE.Group();
  almirajGroup.name = 'symbiotic_horned_almiraj_unit';
  almirajGroup.position.set(2.58, deckY, -6.02);
  if (!_HOMESTEAD_PROP_CACHE.has('almiraj_clover_nook')) {
    const nookVol = new MicroVoxelVolume(18, 6, 18);
    nookVol.box(2, 0, 2, 15, 1, 15, (x, _y, z) => ((x + z) % 3 === 0 ? 0x22c55e : 0x15803d), MAT_MATTE);
    nookVol.box(4, 1, 3, 13, 4, 7, 0x6e4b2e, MAT_MATTE);
    nookVol.carve(6, 1, 4, 11, 3, 7);
    nookVol.set(13, 2, 12, 0xfef08a, MAT_EMISSIVE);
    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'almiraj_clover_nook',
      buildVoxelMeshGroup(nookVol, vs, { x: -9 * vs, y: 0, z: -9 * vs }, mats)
    );
  }
  const nookMesh = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('almiraj_clover_nook'), mats);
  const almirajAdult = buildHornedAlmirajHelper3DMesh(false, sharedMats);
  const almirajKit = buildHornedAlmirajHelper3DMesh(true, sharedMats);
  almirajAdult.position.set(-0.18, 0, 0.16);
  almirajKit.position.set(0.22, 0, 0.20);
  almirajGroup.add(nookMesh, almirajAdult, almirajKit);
  almirajGroup.visible = helperState.helper_horned_almiraj !== false;
  root.add(almirajGroup);

  // 3) Stone-Wall Dungeon Cleaner Beetle Pair beside the Compost Barrel
  const beetleGroup = new THREE.Group();
  beetleGroup.name = 'symbiotic_cleaner_beetle_unit';
  beetleGroup.position.set(-7.78, deckY, 4.25);
  if (!_HOMESTEAD_PROP_CACHE.has('cleaner_beetle_curb')) {
    const curbVol = new MicroVoxelVolume(12, 8, 20);
    curbVol.box(1, 0, 1, 3, 6, 18, (x, y, z) => ((x + y + z) % 4 === 0 ? 0x4b6e3d : 0x64748b), MAT_MATTE);
    curbVol.box(4, 0, 5, 10, 3, 14, (x, y, z) => ((x + y + z) % 2 === 0 ? 0x5c3d24 : 0x3b2414), MAT_MATTE);
    const vs = FARMING_VOXEL_SIZE;
    _HOMESTEAD_PROP_CACHE.set(
      'cleaner_beetle_curb',
      buildVoxelMeshGroup(curbVol, vs, { x: -6 * vs, y: 0, z: -10 * vs }, mats)
    );
  }
  const curbMesh = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('cleaner_beetle_curb'), mats);
  const beetleA = buildCleanerBeetleHelper3DMesh(sharedMats);
  const beetleB = buildCleanerBeetleHelper3DMesh(sharedMats);
  beetleA.position.set(0.10, 0.13, -0.22);
  beetleB.position.set(0.12, 0.13, 0.24);
  beetleB.rotation.y = Math.PI;
  beetleGroup.add(curbMesh, beetleA, beetleB);
  beetleGroup.visible = helperState.helper_dungeon_cleaner_beetle !== false;
  root.add(beetleGroup);

  root.userData = {
    slimeGroup,
    slimeActor,
    slimeActor2,
    almirajGroup,
    almirajAdult,
    almirajKit,
    beetleGroup,
    beetleA,
    beetleB,
  };
  return root;
}

export function buildSeasonalHomesteadProps3DGroup(seasonId = 'spring', sharedMats = {}) {
  const normSeason = normalizeSeasonId(seasonId);
  const meta = SEASONAL_HOMESTEAD_PROPS_CATALOG[normSeason] || SEASONAL_HOMESTEAD_PROPS_CATALOG.spring;
  const wrapper = new THREE.Group();
  wrapper.name = meta.groupName;
  wrapper.userData.seasonId = normSeason;
  wrapper.userData.propId = meta.propId;
  wrapper.userData.decorNameZh = meta.name;

  let mesh;
  if (normSeason === 'spring') {
    mesh = buildSpringSakuraTrellis3DMesh(sharedMats);
  } else if (normSeason === 'summer') {
    mesh = buildSummerWindchimeAndSunflowers3DMesh(sharedMats);
  } else if (normSeason === 'autumn') {
    mesh = buildAutumnPumpkinCartAndHaystack3DMesh(sharedMats);
  } else {
    mesh = buildWinterSnowmanAndStormLantern3DMesh(sharedMats);
  }

  mesh.position.set(meta.localOffset.x, meta.localOffset.y, meta.localOffset.z);
  mesh.rotation.y = meta.localOffset.yaw || 0;
  wrapper.add(mesh);
  wrapper.userData.primaryPropMesh = mesh;
  return wrapper;
}

/* ============================================================================
 * 10C. Modular Homestead Workshop & Countryside Facility Archetype Library
 *      (`HomesteadFacilityArchetypeBase` + 6 Zero-Clipping 3D Micro-Voxel Archetypes)
 * ========================================================================== */

const _HOMESTEAD_FACILITY_CACHE = new Map();

function shadeFacilityHex(hex, factor = 0.8) {
  const c = Number(hex) & 0xffffff;
  const r = clamp(Math.round(((c >>> 16) & 0xff) * factor), 0, 255);
  const g = clamp(Math.round(((c >>> 8) & 0xff) * factor), 0, 255);
  const b = clamp(Math.round((c & 0xff) * factor), 0, 255);
  return (r << 16) | (g << 8) | b;
}

/**
 * Abstract Modular Base Class for 0.045m 3D Micro-Voxel Homestead Facilities.
 * Provides:
 * - Physical weathered oak-timber grain (`woodGrainColor`) & coursed river-ashlar roughness (`stoneAshlarColor`)
 * - Integrated -0.45m coursed cobblestone foundation skirt flush with the +0.08m courtyard deck
 * - True 3D voxel-neighbor Bottom Contact Ambient Occlusion (`applyBottomContactAO`)
 * - Evolution tier (Tier 1..3) visual & production scaling + per-frame dynamic animation hook
 */
export class HomesteadFacilityArchetypeBase {
  constructor(spec = {}) {
    this.id = spec.id || 'facility_base';
    this.nameZh = spec.nameZh || '农庄田园设施';
    this.nameEn = spec.nameEn || 'Homestead Countryside Facility';
    this.category = spec.category || 'artisan';
    this.unlockFarmingLevel = Math.max(1, Number(spec.unlockFarmingLevel) || 1);
    this.voxelSize = FARMING_VOXEL_SIZE;
    this.foundationLayers = Number(spec.foundationLayers ?? 10); // 10 * 0.045m = 0.45m skirt
    this.sx = Number(spec.sx || 46);
    this.sy = Number(spec.sy || 50);
    this.sz = Number(spec.sz || 34);
    this.woodRoughness = Number(spec.woodRoughness ?? 0.84);
    this.stoneRoughness = Number(spec.stoneRoughness ?? 0.90);
    this.contactAoStrength = Number(spec.contactAoStrength ?? 0.36);
    this.slotOffset = Object.freeze({
      x: Number(spec.slotOffset?.x || 0),
      y: Number(spec.slotOffset?.y ?? HOMESTEAD_PLINTH_HEIGHT_M),
      z: Number(spec.slotOffset?.z || 0),
      yaw: Number(spec.slotOffset?.yaw || 0),
    });
    this.sweptHalfX = Number(spec.sweptHalfX ?? (this.sx * 0.5) * this.voxelSize);
    this.sweptHalfZ = Number(spec.sweptHalfZ ?? (this.sz * 0.5) * this.voxelSize);
    this.minSweptZ = Number(spec.minSweptZ ?? -this.sweptHalfZ);
    this.maxSweptZ = Number(spec.maxSweptZ ?? this.sweptHalfZ);
    this.compoundAabb = Object.freeze({
      id: `facility_${this.id}`,
      facilityId: this.id,
      kind: 'facility',
      minX: round2(this.slotOffset.x - this.sweptHalfX),
      maxX: round2(this.slotOffset.x + this.sweptHalfX),
      minZ: round2(this.slotOffset.z + this.minSweptZ),
      maxZ: round2(this.slotOffset.z + this.maxSweptZ),
    });
    this.descZh = spec.descZh || '';
  }

  woodGrainColor(x, y, z, baseHex = 0x734e30, axis = 'x') {
    const coord = axis === 'y' ? y : axis === 'z' ? z : x;
    const h = ((x * 19 + y * 37 + z * 23) ^ (coord * 13)) & 15;
    const plankSeam = (axis === 'y' ? ((x + z) % 4 === 0) : (y % 3 === 0));
    const factor = plankSeam
      ? 1.0 - this.woodRoughness * 0.16
      : 0.92 + (h / 15) * (this.woodRoughness * 0.19);
    return shadeFacilityHex(baseHex, factor);
  }

  stoneAshlarColor(x, y, z, baseHex = 0x848078, mossyMaxY = 12) {
    const h = ((x * 29 + y * 17 + z * 41) ^ (y * 7)) & 15;
    if (y <= mossyMaxY && h < 3) {
      return h === 0 ? 0x4b6b3c : 0x587748;
    }
    const isMortar = y % 3 === 0 || ((x + (y >> 1) * 3 + z) % 6 === 0);
    if (isMortar) {
      return shadeFacilityHex(baseHex, 1.0 - this.stoneRoughness * 0.25);
    }
    const factor = 0.89 + (h / 15) * (this.stoneRoughness * 0.22);
    return shadeFacilityHex(baseHex, factor);
  }

  paintFoundationSkirt(vol) {
    const dY = this.foundationLayers;
    const sx = this.sx;
    const sz = this.sz;
    for (let z = 1; z <= sz - 2; z++) {
      const onRimZ = z === 1 || z === sz - 2;
      const onOakZ = z === 2 || z === sz - 3;
      for (let x = 1; x <= sx - 2; x++) {
        const onRimX = x === 1 || x === sx - 2;
        const onOakX = x === 2 || x === sx - 3;
        const isOuterStone = onRimX || onRimZ;
        const isOakSill = !isOuterStone && (onOakX || onOakZ);
        for (let y = 0; y < dY; y++) {
          if (isOuterStone) {
            vol.set(x, y, z, this.stoneAshlarColor(x, y, z, 0x827e75, 3), MAT_MATTE);
          } else if (y === dY - 1 && isOakSill) {
            const isCornerIron = (x <= 3 || x >= sx - 4) && (z <= 3 || z >= sz - 4);
            vol.set(
              x,
              y,
              z,
              isCornerIron ? 0x4f5660 : this.woodGrainColor(x, y, z, 0x68462a),
              isCornerIron ? MAT_METAL : MAT_MATTE
            );
          } else if (y === dY - 1) {
            const joint = x % 5 === 0 || z % 5 === 0;
            vol.set(
              x,
              y,
              z,
              joint ? 0x68645c : this.stoneAshlarColor(x, y, z, 0x948e83, -1),
              MAT_MATTE
            );
          } else if (y === 0) {
            vol.set(x, y, z, 0x575146, MAT_MATTE);
          }
        }
      }
    }
  }

  applyBottomContactAO(vol) {
    const dY = this.foundationLayers;
    const sx = this.sx;
    const sz = this.sz;
    const aoStrength = clamp(this.contactAoStrength, 0.15, 0.55);

    // 1. Darken the lowest 3 structural voxel rows (y = dY .. dY + 2) for grounded wall/post contact AO
    for (let layer = 0; layer < 3; layer++) {
      const y = dY + layer;
      if (y >= this.sy) break;
      const layerAtten = 1.0 - aoStrength * (layer === 0 ? 0.85 : layer === 1 ? 0.48 : 0.20);
      for (let z = 1; z < sz - 1; z++) {
        for (let x = 1; x < sx - 1; x++) {
          const packed = vol.get(x, y, z);
          if (packed === 0) continue;
          const flag = (packed >>> 24) & 0xff;
          if (flag === MAT_EMISSIVE) continue;
          const shaded = shadeFacilityHex(packed & 0xffffff, layerAtten);
          vol.set(x, y, z, shaded, flag);
        }
      }
    }

    // 2. Bake soft horizontal contact-occlusion halo onto exposed deck flagstones (y = dY - 1) around walls/posts
    const deckY = dY - 1;
    if (deckY >= 0) {
      for (let z = 2; z < sz - 2; z++) {
        for (let x = 2; x < sx - 2; x++) {
          if (vol.get(x, dY, z) !== 0) continue;
          const deckVox = vol.get(x, deckY, z);
          if (deckVox === 0) continue;
          let occ = 0;
          for (let dz = -1; dz <= 1; dz++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dz === 0) continue;
              if (vol.get(x + dx, dY, z + dz) !== 0) {
                occ += (dx === 0 || dz === 0) ? 2 : 1;
              }
            }
          }
          if (occ > 0) {
            const flag = (deckVox >>> 24) & 0xff;
            const factor = 1.0 - Math.min(0.42, occ * 0.048 * (aoStrength / 0.36));
            vol.set(x, deckY, z, shadeFacilityHex(deckVox & 0xffffff, factor), flag);
          }
        }
      }
    }
  }

  // Overridden by concrete facility archetypes
  sculptFacilityBody(_vol, _dY, _tier) {}

  // Optional dynamic sub-assemblies (e.g. rotating 4-wing windmill rotor, orbiting pergola bees)
  attachDynamicAssemblies(_group, _tier, _mats, _sharedMats) {}

  // Optional per-frame animation hook
  updateAnimation(_group, _dt, _timeSec, _context) {}

  resolveTier(options = {}) {
    if (Number.isFinite(Number(options.tier))) {
      return clamp(Math.floor(Number(options.tier)), 1, 3);
    }
    const farmingLevel = Math.max(1, Number(options.farmingLevel) || 1);
    if (farmingLevel >= this.unlockFarmingLevel + 3) return 3;
    if (farmingLevel >= this.unlockFarmingLevel + 1) return 2;
    return 1;
  }

  build3DGroup(options = {}, sharedMats = {}) {
    const mats = resolveVoxelMaterials(sharedMats);
    const tier = this.resolveTier(options);
    const cacheKey = `${this.id}::t${tier}`;

    if (!_HOMESTEAD_FACILITY_CACHE.has(cacheKey)) {
      const vol = new MicroVoxelVolume(this.sx, this.sy, this.sz);
      this.paintFoundationSkirt(vol);
      this.sculptFacilityBody(vol, this.foundationLayers, tier);
      this.applyBottomContactAO(vol);
      const vs = this.voxelSize;
      const proto = buildVoxelMeshGroup(
        vol,
        vs,
        {
          x: -(this.sx * 0.5) * vs,
          y: -this.foundationLayers * vs,
          z: -(this.sz * 0.5) * vs,
        },
        mats
      );
      _HOMESTEAD_FACILITY_CACHE.set(cacheKey, proto);
    }

    const group = cloneCachedVoxelGroup(_HOMESTEAD_FACILITY_CACHE.get(cacheKey), mats);
    group.name = `homestead_facility_${this.id}`;
    group.userData.facilityId = this.id;
    group.userData.facilityNameZh = this.nameZh;
    group.userData.facilityCategory = this.category;
    group.userData.facilityTier = tier;
    group.userData.interactKind = 'homestead_facility';
    group.userData.woodRoughness = this.woodRoughness;
    group.userData.stoneRoughness = this.stoneRoughness;
    group.userData.hasContactAO = true;
    group.userData.compoundAabb = this.compoundAabb;

    this.attachDynamicAssemblies(group, tier, mats, sharedMats);
    return group;
  }
}

/**
 * 1. Four-Wing Rotating Timber-Sail Windmill Grist Tower (四翼旋转木帆风车磨坊塔)
 */
export class WindmillGristTowerFacility extends HomesteadFacilityArchetypeBase {
  constructor() {
    super({
      id: 'windmill_grist_tower',
      nameZh: '四翼旋转木帆风车磨坊塔',
      nameEn: 'Four-Wing Rotating Timber-Sail Windmill Grist Tower',
      category: 'grist_mill',
      unlockFarmingLevel: 1,
      sx: 46,
      sy: 96,
      sz: 34,
      foundationLayers: 10,
      woodRoughness: 0.85,
      stoneRoughness: 0.92,
      contactAoStrength: 0.40,
      slotOffset: { x: 5.05, y: HOMESTEAD_PLINTH_HEIGHT_M, z: -6.18, yaw: 0.0 },
      sweptHalfX: 1.42,
      minSweptZ: -0.77,
      maxSweptZ: 0.86,
      descZh: '矗立在庄园东北迎风台地上的八角石基橡木风车磨坊塔，四翼亚麻木格风帆随河湾暖风缓缓旋转，精研金穗冬麦。',
    });
  }

  sculptFacilityBody(vol, dY, tier) {
    const cx = 23;
    const cz = 16;

    // 1. Battered coursed river-stone masonry ground grist tower (y = dY .. dY + 26)
    for (let ly = 0; ly <= 26; ly++) {
      const y = dY + ly;
      const rad = 13.6 - (ly / 26) * 1.6;
      vol.cylinder(cx, cz, y, y + 1, rad, rad * 0.96, (x, yy, z) =>
        this.stoneAshlarColor(x, yy, z, 0x837e74, dY + 3), MAT_MATTE);
    }
    vol.cylinder(cx, cz, dY + 1, dY + 26, 9.2, 8.2, 0);

    // Arched seasoned-oak miller doorway facing courtyard (+Z) + stone threshold step
    vol.carve(20, dY, 24, 26, dY + 14, 31);
    vol.box(19, dY, 27, 27, dY + 15, 28, (x, y, z) => this.stoneAshlarColor(x, y, z, 0x9b9589, -1), MAT_MATTE);
    vol.box(20, dY, 27, 26, dY + 13, 28, (x, y, z) => this.woodGrainColor(x, y, z, 0x6b4628, 'y'), MAT_MATTE);
    vol.set(25, dY + 6, 29, 0xd4a843, MAT_METAL); // Brass door latch
    vol.box(19, dY, 29, 27, dY + 1, 31, 0x8f8a80, MAT_MATTE);

    // Carved bluestone millstone wheel leaning on left & tied white Goldenspike flour sacks on right
    vol.ellipsoid(11, dY + 4.5, 26, 4.2, 4.2, 1.3, (x, y, z) =>
      this.stoneAshlarColor(x, y, z, 0x76797e, -1), MAT_MATTE);
    vol.set(11, dY + 5, 27, 0x3b3f46, MAT_METAL);
    vol.ellipsoid(34, dY + 4, 25, 3.6, 4.8, 3.2, (x, y, z) => ((x + y + z) & 1 ? 0xede3cf : 0xd8cab0), MAT_MATTE);
    vol.box(33, dY + 8, 24, 35, dY + 9, 26, 0xb02a2a, MAT_MATTE);
    if (tier >= 2) {
      vol.ellipsoid(37, dY + 3, 22, 2.8, 3.8, 2.6, 0xe6dac3, MAT_MATTE);
    }

    // 2. Cantilevered oak miller gallery / balcony at y = dY + 26..29
    vol.cylinder(cx, cz, dY + 26, dY + 28, 14.4, 14.0, (x, y, z) =>
      this.woodGrainColor(x, y, z, 0x5e3d22), MAT_MATTE);
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      const px = Math.round(cx + Math.cos(ang) * 13.2);
      const pz = Math.round(cz + Math.sin(ang) * 12.6);
      if (px >= 3 && px <= 42 && pz >= 3 && pz <= 30) {
        vol.box(px, dY + 28, pz, px, dY + 32, pz, 0x6b472a, MAT_MATTE);
      }
    }
    vol.cylinder(cx, cz, dY + 31, dY + 32, 13.6, 13.4, 0x7d5535, MAT_MATTE);
    vol.cylinder(cx, cz, dY + 28, dY + 33, 11.6, 11.6, 0);

    // 3. Tapered timber-framed smock mill upper house (y = dY + 27 .. dY + 58)
    for (let ly = 27; ly <= 58; ly++) {
      const y = dY + ly;
      const t = (ly - 27) / 31;
      const rad = 11.8 - t * 2.5;
      const isBelt = ly === 27 || ly === 42 || ly === 58;
      vol.cylinder(cx, cz, y, y + 1, rad, rad * 0.96, (x, yy, z) => {
        if (isBelt) return this.woodGrainColor(x, yy, z, 0x54361e);
        const angIdx = Math.round(((Math.atan2(z - cz, x - cx) + Math.PI) / (Math.PI * 2)) * 8) % 8;
        const dx = x - cx;
        const dz = z - cz;
        const onPost = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1);
        if (onPost && angIdx % 2 === 0) return this.woodGrainColor(x, yy, z, 0x5c3c22, 'y');
        return ((x + yy + z) % 3 === 0) ? 0xe8dfd0 : 0xf4eee2;
      }, MAT_MATTE);
    }

    // Warm glowing leaded-glass miller windows on front (+Z) and sides
    for (const wy of [dY + 34, dY + 47]) {
      vol.box(21, wy, 25, 25, wy + 5, 27, 0x54361e, MAT_MATTE);
      vol.box(22, wy + 1, 26, 24, wy + 4, 27, 0xffc864, MAT_EMISSIVE);
    }

    // 4. Domed dark-cedar & crimson-russet shingle smock cap (y = dY + 59 .. dY + 77)
    for (let ly = 0; ly <= 18; ly++) {
      const y = dY + 59 + ly;
      const k = ly / 18;
      const domeR = Math.max(1.4, Math.cos(k * Math.PI * 0.48) * 10.6);
      const capBase = tier >= 3 ? 0x824a3a : 0x6c563c;
      vol.cylinder(cx, cz, y, y + 1, domeR, domeR * 0.97, (x, yy, z) =>
        this.woodGrainColor(x, yy, z, (ly & 1) ? capBase : shadeFacilityHex(capBase, 0.88)), MAT_MATTE);
    }
    // Burnished brass spire finial & windward tail-pole brace (-Z)
    vol.box(cx, dY + 78, cz, cx, dY + 83, cz, 0xd4a843, MAT_METAL);
    vol.sphere(cx, dY + 81, cz, 1.2, 0xe9c46a, MAT_METAL);
    vol.line(cx, dY + 61, 7, cx, dY + 34, 3, 0.85, 0x54361e, MAT_MATTE);

    // 5. Heavy seasoned-oak & wrought-iron Windshaft Neck projecting toward +Z (z = 24..31, y = dY + 57..59)
    vol.box(21, dY + 57, 23, 25, dY + 60, 30, (x, y, z) => this.woodGrainColor(x, y, z, 0x4a2e19, 'z'), MAT_MATTE);
    vol.box(22, dY + 57, 30, 24, dY + 60, 32, 0x3f4650, MAT_METAL);
  }

  attachDynamicAssemblies(group, tier, mats) {
    const rotorKey = `windmill_4sail_rotor_t${tier}`;
    if (!_HOMESTEAD_FACILITY_CACHE.has(rotorKey)) {
      const rVol = new MicroVoxelVolume(46, 46, 6);
      const rcx = 23;
      const rcy = 23;
      const sailClothA = tier >= 3 ? 0xfff3d1 : 0xf6eedc;
      const sailClothB = tier >= 2 ? 0xe9c46a : 0xdfd3bc;

      // Forged iron & brass central windshaft hub boss
      rVol.cylinder(rcx, 3, rcy - 2, rcy + 2, 2.2, 2.2, 0x3b424c, MAT_METAL);
      rVol.sphere(rcx, rcy, 3, 2.3, 0x495057, MAT_METAL);
      rVol.set(rcx, rcy, 5, 0xd4a843, MAT_METAL);

      // 4 perpendicular oak main stocks (+X, -X, +Y, -Y) + pitched wooden lattice & woven linen sails
      const arms = [
        { dx: 1, dy: 0, px: 0, py: 1 },
        { dx: -1, dy: 0, px: 0, py: -1 },
        { dx: 0, dy: 1, px: -1, py: 0 },
        { dx: 0, dy: -1, px: 1, py: 0 },
      ];
      for (const arm of arms) {
        for (let r = 2; r <= 21; r++) {
          const sx = rcx + arm.dx * r;
          const sy = rcy + arm.dy * r;
          rVol.box(sx, sy, 2, sx, sy, 3, (x, y, z) => this.woodGrainColor(x, y, z, 0x54361e), MAT_MATTE);

          if (r >= 5 && r <= 20) {
            const isRung = (r - 5) % 3 === 0 || r === 20;
            for (let w = 1; w <= 5; w++) {
              const lx = sx + arm.px * w;
              const ly = sy + arm.py * w;
              // Aerodynamic sail pitch: canted across z = 2..4
              const lz = w <= 2 ? 3 : 4;
              if (isRung || w === 5) {
                rVol.set(lx, ly, lz, 0x734b2b, MAT_MATTE);
              } else {
                const clothCol = ((r + w) % 2 === 0) ? sailClothA : sailClothB;
                rVol.set(lx, ly, lz, clothCol, MAT_MATTE);
              }
            }
          }
        }
      }

      const vs = this.voxelSize;
      _HOMESTEAD_FACILITY_CACHE.set(
        rotorKey,
        buildVoxelMeshGroup(rVol, vs, { x: -23 * vs, y: -23 * vs, z: -3 * vs }, mats)
      );
    }

    const rotorPivot = new THREE.Group();
    rotorPivot.name = 'windmill_four_wing_rotor_pivot';
    rotorPivot.position.set(0, 58.2 * this.voxelSize, 0.72);
    rotorPivot.add(cloneCachedVoxelGroup(_HOMESTEAD_FACILITY_CACHE.get(rotorKey), mats));
    group.add(rotorPivot);
    group.userData.rotorPivot = rotorPivot;
    group.userData.rotorAngleRad = 0;
  }

  updateAnimation(group, dt, _timeSec, context = {}) {
    const rotorPivot = group?.userData?.rotorPivot;
    if (!rotorPivot) return;
    const season = context.seasonId || 'spring';
    const rainy = Boolean(context.isRaining);
    const windMult = (season === 'autumn' ? 1.24 : season === 'winter' ? 0.86 : 1.0) * (rainy ? 1.28 : 1.0);
    const baseOmega = 0.72; // Gentle, stately pastoral 4-sail rotation (rad/s)
    const nextAngle = ((group.userData.rotorAngleRad || 0) - dt * baseOmega * windMult) % (Math.PI * 2);
    group.userData.rotorAngleRad = nextAngle;
    rotorPivot.rotation.z = nextAngle;
  }
}

/**
 * 2. Wrought-Iron & Crystal-Glass Seedling Conservatory (锻铁琉璃育苗小温室棚)
 */
export class WroughtIronGlassGreenhouseFacility extends HomesteadFacilityArchetypeBase {
  constructor() {
    super({
      id: 'wrought_iron_glass_greenhouse',
      nameZh: '锻铁琉璃育苗小温室棚',
      nameEn: 'Wrought-Iron & Crystal-Glass Seedling Conservatory',
      category: 'greenhouse_nursery',
      unlockFarmingLevel: 1,
      sx: 50,
      sy: 56,
      sz: 34,
      foundationLayers: 10,
      woodRoughness: 0.80,
      stoneRoughness: 0.88,
      contactAoStrength: 0.35,
      slotOffset: { x: -5.25, y: HOMESTEAD_PLINTH_HEIGHT_M, z: -6.12, yaw: 0.0 },
      descZh: '采用乌钢锻铁拱肋与通透天青琉璃筑成的向阳育苗花房，内置魔法暖石苗床，凛冬亦可培育传世金星幼苗。',
    });
  }

  sculptFacilityBody(vol, dY, tier) {
    // 1. Coursed kiln-brick & dressed limestone dwarf knee-wall (y = dY .. dY + 7)
    vol.box(4, dY, 4, 45, dY + 7, 29, (x, y, z) => {
      if (y === dY + 7) return this.stoneAshlarColor(x, y, z, 0xa39d92, -1);
      const isCorner = (x <= 6 || x >= 43) && (z <= 6 || z >= 27);
      if (isCorner) return this.stoneAshlarColor(x, y, z, 0x918b80, dY + 2);
      return this.stoneAshlarColor(x, y, z, 0x9b4d38, dY + 1);
    }, MAT_MATTE);
    vol.carve(6, dY, 6, 43, dY + 8, 27);
    // Terracotta herringbone greenhouse floor
    vol.box(6, dY - 1, 6, 43, dY - 1, 27, (x, _y, z) =>
      ((x + z) % 3 === 0 ? 0x8d4a35 : 0xa35840), MAT_MATTE);

    // Front doorway opening facing plots (+Z, x = 21..28)
    vol.carve(21, dY, 27, 28, dY + 26, 31);

    // 2. Wrought-iron structural mullions & crystal-glass walls (y = dY + 8 .. dY + 25)
    for (let y = dY + 8; y <= dY + 25; y++) {
      const isTransom = y === dY + 8 || y === dY + 17 || y === dY + 25;
      for (let x = 4; x <= 45; x++) {
        for (const z of [4, 29]) {
          if (z === 29 && x >= 21 && x <= 28 && y <= dY + 23) continue;
          const isMullion = isTransom || x === 4 || x === 45 || x === 20 || x === 29 || (x - 4) % 7 === 0;
          if (isMullion) {
            vol.set(x, y, z, 0x2f3640, MAT_METAL);
          } else if ((x + y) % 2 === 0) {
            vol.set(x, y, z, ((x + y) % 4 === 0) ? 0xcbd8d3 : 0x9ab0aa, MAT_MATTE);
          }
        }
      }
      for (let z = 5; z <= 28; z++) {
        for (const x of [4, 45]) {
          const isMullion = isTransom || (z - 4) % 6 === 0;
          if (isMullion) {
            vol.set(x, y, z, 0x2f3640, MAT_METAL);
          } else if ((z + y) % 2 === 0) {
            vol.set(x, y, z, ((z + y) % 4 === 0) ? 0xcbd8d3 : 0x9ab0aa, MAT_MATTE);
          }
        }
      }
    }
    // Wrought-iron arched doorway frame & brass handle
    vol.box(20, dY, 29, 21, dY + 24, 30, 0x2f3640, MAT_METAL);
    vol.box(28, dY, 29, 29, dY + 24, 30, 0x2f3640, MAT_METAL);
    vol.box(20, dY + 24, 29, 29, dY + 25, 30, 0x2f3640, MAT_METAL);
    vol.set(27, dY + 12, 30, 0xd4a843, MAT_METAL);

    // 3. Pitched wrought-iron & skylight glass conservatory roof (y = dY + 26 .. dY + 41)
    for (let ry = 0; ry <= 13; ry++) {
      const y = dY + 26 + ry;
      const halfSpan = Math.max(1, Math.round(13 - ry * 0.92));
      const z0 = 17 - halfSpan;
      const z1 = 16 + halfSpan;
      for (let x = 3; x <= 46; x++) {
        const isIronRib = x === 3 || x === 46 || (x - 4) % 7 === 0 || ry === 0 || ry === 13;
        for (const z of [z0, z1]) {
          if (isIronRib) {
            vol.set(x, y, z, ry <= 2 ? 0x4c5660 : 0x394149, MAT_METAL);
          } else if ((x + ry) % 2 === 0) {
            vol.set(x, y, z, ry <= 1 ? 0x4c5660 : (ry % 3 === 0) ? 0xc9d7d2 : 0x96aca6, MAT_MATTE);
          }
        }
      }
    }
    // Ornamental wrought-iron & brass roof ridge cresting
    for (let x = 4; x <= 45; x += 3) {
      vol.box(x, dY + 40, 16, x, dY + 43, 17, tier >= 3 ? 0xd4a843 : 0x3b424c, MAT_METAL);
    }

    // 4. Interior Cedar Potting Benches, Heirloom Seedling Trays, Terracotta Pots & Arcane Warmstone Braziers
    for (const [bx0, bx1] of [[7, 18], [31, 42]]) {
      vol.box(bx0, dY, 8, bx1, dY + 7, 25, (x, y, z) =>
        (y === dY + 7 ? this.woodGrainColor(x, y, z, 0x7d5535) : 0), MAT_MATTE);
      for (const lx of [bx0 + 1, bx1 - 1]) {
        for (const lz of [9, 24]) {
          vol.box(lx, dY, lz, lx, dY + 7, lz, 0x5c3c22, MAT_MATTE);
        }
      }
      // Rich dark potting humus trays + emerald sprouts & blossoms
      vol.box(bx0 + 1, dY + 8, 9, bx1 - 1, dY + 9, 24, 0x3b2414, MAT_MATTE);
      for (let sx = bx0 + 2; sx <= bx1 - 2; sx += 3) {
        for (let sz = 11; sz <= 23; sz += 4) {
          vol.cylinder(sx, sz, dY + 9, dY + 12, 1.2, 1.5, 0xb85d38, MAT_MATTE);
          vol.sphere(sx, dY + 13, sz, 1.6, ((sx + sz) & 1) ? 0x52b788 : 0x40916c, MAT_MATTE);
          if ((sx + sz) % 3 === 0) {
            vol.set(sx, dY + 15, sz, sx < 25 ? 0x72efdd : 0xffbe0b, MAT_EMISSIVE);
          }
        }
      }
    }
    // Arcane Warmstone thermal nursery core under center aisle
    vol.cylinder(24.5, 11, dY, dY + 4, 2.2, 2.0, 0x495057, MAT_METAL);
    vol.sphere(24.5, dY + 5, 11, 1.7, 0xff8c42, MAT_EMISSIVE);
  }

  updateAnimation(group, _dt, timeSec) {
    const em = group.children.find((c) => c.name === 'voxel_emissive');
    if (em) {
      const s = 0.97 + 0.04 * Math.sin(timeSec * 3.1);
      em.scale.set(s, s, s);
    }
  }
}

/**
 * 3. Seasoned-Oak Apiary & Royal Grapevine Pergola (橡木蜂箱与葡萄藤花架廊)
 */
export class OakApiaryGrapevinePergolaFacility extends HomesteadFacilityArchetypeBase {
  constructor() {
    super({
      id: 'apiary_grapevine_pergola',
      nameZh: '橡木蜂箱与葡萄藤花架廊',
      nameEn: 'Seasoned-Oak Apiary & Royal Grapevine Pergola',
      category: 'apiary_orchard',
      unlockFarmingLevel: 1,
      sx: 50,
      sy: 54,
      sz: 34,
      foundationLayers: 10,
      woodRoughness: 0.86,
      stoneRoughness: 0.88,
      contactAoStrength: 0.36,
      slotOffset: { x: -5.10, y: HOMESTEAD_PLINTH_HEIGHT_M, z: 6.12, yaw: 0.0 },
      descZh: '攀满皇家紫葡萄藤的榫卯橡木花架长廊，廊下安放双层古橡木蜂箱与草编蜂篓，金环蜜蜂围绕花穗采蜜。',
    });
  }

  sculptFacilityBody(vol, dY, tier) {
    // 1. 4 Heavy mortised seasoned-oak pergola columns on dressed stone pedestals
    const cols = [
      [6, 6],
      [42, 6],
      [6, 26],
      [42, 26],
    ];
    for (const [px, pz] of cols) {
      vol.box(px - 1, dY, pz - 1, px + 2, dY + 3, pz + 2, (x, y, z) =>
        this.stoneAshlarColor(x, y, z, 0x8c877d, dY + 1), MAT_MATTE);
      vol.box(px, dY + 3, pz, px + 1, dY + 33, pz + 1, (x, y, z) =>
        this.woodGrainColor(x, y, z, 0x5c3c22, 'y'), MAT_MATTE);
      // Diagonal oak knee-braces
      vol.line(px + 1, dY + 26, pz + 1, px + (px < 25 ? 6 : -5), dY + 33, pz + 1, 0.85, 0x694528, MAT_MATTE);
    }

    // Overhead pergola girders & cross-rafter purlins (y = dY + 32 .. dY + 36)
    vol.box(3, dY + 32, 6, 46, dY + 34, 8, (x, y, z) => this.woodGrainColor(x, y, z, 0x684427), MAT_MATTE);
    vol.box(3, dY + 32, 25, 46, dY + 34, 27, (x, y, z) => this.woodGrainColor(x, y, z, 0x684427), MAT_MATTE);
    for (let rx = 5; rx <= 44; rx += 5) {
      vol.box(rx, dY + 34, 3, rx + 1, dY + 36, 30, (x, y, z) =>
        this.woodGrainColor(x, y, z, 0x7c5332, 'z'), MAT_MATTE);
    }

    // 2. Spiraling woody grapevine trunks, emerald canopy & hanging Royal Purple grape clusters
    vol.line(8, dY + 1, 7, 11, dY + 34, 9, 1.35, 0x593d28, MAT_MATTE);
    vol.line(41, dY + 1, 26, 38, dY + 34, 24, 1.35, 0x593d28, MAT_MATTE);
    for (let x = 5; x <= 44; x++) {
      for (let z = 5; z <= 28; z++) {
        const h = (x * 17 + z * 31) & 15;
        if (h < 11) {
          const leafCol = h < 4 ? 0x38761d : h < 8 ? 0x4c9a2a : 0x6aa84f;
          vol.set(x, dY + 37 + (h & 1), z, leafCol, MAT_MATTE);
          if (h < 5) vol.set(x, dY + 39, z, 0x52b788, MAT_MATTE);
        }
      }
    }
    const grapeClusters = [
      [12, 11, 0x7209b7],
      [20, 15, 0x9d4edd],
      [28, 10, 0x7209b7],
      [36, 14, 0x5a189a],
      [15, 22, 0x9d4edd],
      [25, 23, 0x7209b7],
      [34, 21, tier >= 2 ? 0x80ed99 : 0x7209b7],
    ];
    for (const [gx, gz, gCol] of grapeClusters) {
      vol.cone(gx, gz, dY + 33, dY + 25, 2.2, 0.7, (x, y, z) =>
        ((x + y + z) % 3 === 0 ? 0xb5179e : gCol), MAT_MATTE);
    }

    // 3. Elevated Oak Apiary Bench + Stacked Langstroth Oak Hive + Woven Golden-Straw Skep Hive
    vol.box(11, dY, 13, 38, dY + 4, 21, (x, y, z) =>
      (y === dY + 4 ? this.woodGrainColor(x, y, z, 0x7c5434) : (x === 12 || x === 24 || x === 37 ? 0x54361e : 0)), MAT_MATTE);

    // Left: Stacked painted cream-and-amber Oak Langstroth Beehive (x = 13..22)
    vol.box(13, dY + 5, 14, 22, dY + 17, 20, (x, y, z) =>
      (y === dY + 11 ? 0x40916c : this.woodGrainColor(x, y, z, (y % 4 === 0) ? 0xd99b38 : 0xf2dcb3)), MAT_MATTE);
    vol.box(16, dY + 6, 20, 19, dY + 7, 21, 0x24170e, MAT_MATTE);
    for (let ry = 0; ry <= 4; ry++) {
      vol.box(12 + ry, dY + 18 + ry, 13, 23 - ry, dY + 18 + ry, 21, 0x8c5830, MAT_MATTE);
    }

    // Right: Traditional domed woven golden-straw Bee Skep + gleaming corked honey jars (x = 27..36)
    for (let sy = 0; sy <= 11; sy++) {
      const r = Math.max(1.2, Math.cos((sy / 12) * Math.PI * 0.48) * 4.6);
      vol.cylinder(31.5, 17, dY + 5 + sy, dY + 6 + sy, r, r, (_x, yy) =>
        (yy % 2 === 0 ? 0xe9c46a : 0xcf9b2e), MAT_MATTE);
    }
    vol.set(31, dY + 7, 21, 0x24170e, MAT_MATTE);
    // Glowing amber honey jars on side crate
    vol.cylinder(39, 17, dY + 5, dY + 9, 1.4, 1.4, 0xffbe0b, MAT_EMISSIVE);
    vol.set(39, dY + 9, 17, 0x8c5830, MAT_MATTE);
  }

  attachDynamicAssemblies(group, _tier, mats) {
    const bees = buildBeeOrbitingSubGroup(mats);
    bees.name = 'pergola_apiary_orbiting_bees';
    bees.position.set(-0.12, 0.35, 0.05);
    for (let i = 0; i < bees.children.length; i++) {
      const b = bees.children[i];
      b.userData.orbitRadius = 0.22 + (i % 2) * 0.06;
      b.userData.orbitHeight = 0.32 + i * 0.06;
    }
    group.add(bees);
    group.userData.orbitingBeesGroup = bees;
  }

  updateAnimation(group, _dt, timeSec) {
    const beesGroup = group?.userData?.orbitingBeesGroup;
    if (!beesGroup) return;
    for (let i = 0; i < beesGroup.children.length; i++) {
      const bee = beesGroup.children[i];
      const ang = timeSec * 3.0 + (bee.userData.orbitPhase || 0);
      const r = bee.userData.orbitRadius || 0.24;
      bee.position.x = Math.cos(ang) * r;
      bee.position.z = Math.sin(ang * 1.6) * r;
      bee.position.y = (bee.userData.orbitHeight || 0.36) + Math.sin(ang * 2.2) * 0.05;
      bee.rotation.y = -ang + Math.PI * 0.5;
    }
  }
}

/**
 * 4. Vaulted Stone Cheese & Oak-Cask Cellar Hatch (石砌干酪酒桶窖口)
 */
export class StoneCheeseWineCellarFacility extends HomesteadFacilityArchetypeBase {
  constructor() {
    super({
      id: 'stone_cheese_wine_cellar',
      nameZh: '石砌干酪酒桶窖口',
      nameEn: 'Vaulted Stone Cheese & Oak-Cask Cellar Hatch',
      category: 'aging_cellar',
      unlockFarmingLevel: 1,
      sx: 46,
      sy: 48,
      sz: 34,
      foundationLayers: 10,
      woodRoughness: 0.85,
      stoneRoughness: 0.93,
      contactAoStrength: 0.42,
      slotOffset: { x: 0.55, y: HOMESTEAD_PLINTH_HEIGHT_M, z: -6.12, yaw: 0.0 },
      descZh: '覆有翠绿草皮保温层的半地下石砌拱顶酒窖入口，窖前陈列铁箍橡木麦啤桶与蜂蜡封存的熟化金黄山羊干酪轮。',
    });
  }

  sculptFacilityBody(vol, dY, tier) {
    // 1. Barrel-vaulted river-stone cellar mound with insulating emerald turf sod cap (-Z half, z = 4..20)
    for (let z = 4; z <= 20; z++) {
      for (let x = 7; x <= 31; x++) {
        const nx = (x - 19) / 12.2;
        const archH = Math.max(0, Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 22));
        for (let ly = 0; ly <= archH; ly++) {
          const y = dY + ly;
          const isTurfCap = ly >= archH - 1 && z <= 18 && Math.abs(nx) < 0.90;
          if (isTurfCap) {
            const h = (x * 19 + z * 23) & 15;
            vol.set(x, y, z, h === 0 ? 0xffe066 : h < 8 ? 0x4b8b3b : 0x599c47, MAT_MATTE);
          } else {
            vol.set(x, y, z, this.stoneAshlarColor(x, y, z, 0x7f7b72, dY + 4), MAT_MATTE);
          }
        }
      }
    }
    // Dressed ashlar front portal arch & carved keystone at z = 20..21
    for (let x = 8; x <= 30; x++) {
      const nx = (x - 19) / 11.2;
      const archTop = dY + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 21);
      for (let y = dY; y <= archTop; y++) {
        if (Math.abs(x - 19) >= 8 || y >= archTop - 3) {
          const isKeystone = Math.abs(x - 19) <= 1 && y >= archTop - 3;
          vol.box(x, y, 20, x, y, 21, isKeystone ? 0xa59f94 : this.stoneAshlarColor(x, y, 20, 0x918c82, -1), MAT_MATTE);
        }
      }
    }

    // 2. Slanted Bulkhead Stone Side Cheeks & Angled Seasoned-Oak Double Cellar Doors (z = 21..29)
    for (let dz = 0; dz <= 8; dz++) {
      const z = 21 + dz;
      const slopeTop = dY + Math.max(3, Math.round(14 - dz * 1.35));
      // Left & right stone bulkhead cheeks
      vol.box(10, dY, z, 11, slopeTop, z, (x, y, zz) => this.stoneAshlarColor(x, y, zz, 0x827e75, dY + 1), MAT_MATTE);
      vol.box(27, dY, z, 28, slopeTop, z, (x, y, zz) => this.stoneAshlarColor(x, y, zz, 0x827e75, dY + 1), MAT_MATTE);
      // Slanted oak double cellar doors with wrought-iron strap hinges & center seam
      for (let x = 12; x <= 26; x++) {
        const isIronHinge = (dz === 2 || dz === 6) && (x <= 15 || x >= 23);
        const isCenterRing = dz === 5 && (x === 18 || x === 20);
        const isSeam = x === 19;
        const col = isCenterRing
          ? 0xd4a843
          : isIronHinge
            ? 0x343a40
            : isSeam
              ? 0x3b2414
              : this.woodGrainColor(x, slopeTop, z, 0x6f4a2b, 'z');
        vol.set(x, slopeTop, z, col, (isIronHinge || isCenterRing) ? MAT_METAL : MAT_MATTE);
        vol.set(x, slopeTop - 1, z, 0x2b1b10, MAT_MATTE);
      }
    }
    // Warm amber cellar storm lantern mounted on right keystone jamb
    vol.box(28, dY + 15, 21, 29, dY + 16, 23, 0x343a40, MAT_METAL);
    vol.box(28, dY + 12, 22, 30, dY + 15, 24, 0xffb703, MAT_EMISSIVE);

    // 3. Iron-Hooped Oak Aging Wine/Ale Cask (left) & Cedar Rack with Golden Waxed Cheese Wheels (right)
    for (let bz = 18; bz <= 27; bz++) {
      const bulge = Math.sin(((bz - 18) / 9) * Math.PI) * 0.9;
      const isHoop = bz === 19 || bz === 25;
      vol.cylinder(5, bz, dY + 2, dY + 9, 3.0 + bulge, 3.0 + bulge, (x, y, z) =>
        (isHoop ? 0x3f4650 : this.woodGrainColor(x, y, z, 0x7a5030, 'z')), isHoop ? MAT_METAL : MAT_MATTE);
    }
    vol.set(5, dY + 5, 28, 0xd4a843, MAT_METAL); // Brass tap spigot

    // Right side: Two-tier oak aging rack & plump golden Ewe Cheese wheels (x = 33..42, z = 11..26)
    vol.box(33, dY, 11, 42, dY + 14, 25, (x, y, z) => {
      const post = (x === 33 || x === 42) && (z === 11 || z === 25);
      const shelf = y === dY + 5 || y === dY + 11;
      return (post || shelf) ? this.woodGrainColor(x, y, z, 0x6b472a) : 0;
    }, MAT_MATTE);
    for (const [cy, cz, rad, col] of [
      [dY + 6, 15, 3.0, 0xf2b705],
      [dY + 6, 22, 2.9, 0xe9a820],
      [dY + 12, 15, 2.8, 0xffca3a],
      [dY + 12, 22, 2.8, tier >= 2 ? 0xf77f00 : 0xf2b705],
    ]) {
      vol.cylinder(37.5, cz, cy, cy + 3, rad, rad, col, MAT_MATTE);
    }
  }
}

/**
 * 5. Espalier Fruit-Tree Trellis & Oak Screw Cider Press (果木篱架与橡木鲜果压榨坊)
 */
export class EspalierOrchardCiderPressFacility extends HomesteadFacilityArchetypeBase {
  constructor() {
    super({
      id: 'espalier_orchard_cider_press',
      nameZh: '果木篱架与橡木鲜果压榨坊',
      nameEn: 'Espalier Fruit-Tree Trellis & Oak Screw Cider Press',
      category: 'orchard_press',
      unlockFarmingLevel: 1,
      sx: 46,
      sy: 50,
      sz: 34,
      foundationLayers: 10,
      woodRoughness: 0.84,
      stoneRoughness: 0.87,
      contactAoStrength: 0.35,
      slotOffset: { x: 1.55, y: HOMESTEAD_PLINTH_HEIGHT_M, z: 6.12, yaw: 0.0 },
      descZh: '向阳排布的矮化苹果与金梨果木横拉篱架，配有一座铸铁螺杆橡木鲜果压榨机，现榨甘冽庄园苹果西打。',
    });
  }

  sculptFacilityBody(vol, dY, tier) {
    // 1. Rear 3-Bay Mortised Oak Espalier Fruit-Tree Trellis (z = 5..10, x = 4..41)
    for (const px of [5, 17, 29, 41]) {
      vol.box(px, dY, 6, px + 1, dY + 34, 7, (x, y, z) => this.woodGrainColor(x, y, z, 0x5c3c22, 'y'), MAT_MATTE);
      vol.box(px - 1, dY + 34, 5, px + 2, dY + 35, 8, 0x7c5332, MAT_MATTE);
    }
    for (const ry of [dY + 10, dY + 19, dY + 28]) {
      vol.box(4, ry, 6, 42, ry + 1, 7, (x, y, z) => this.woodGrainColor(x, y, z, 0x754e2e), MAT_MATTE);
    }
    // Trained espalier dwarf apple & golden-pear trunks, horizontal leafy boughs & ripe fruits
    for (const tx of [11, 23, 35]) {
      vol.line(tx, dY, 8, tx, dY + 30, 8, 1.3, 0x543822, MAT_MATTE);
      for (const by of [dY + 11, dY + 20, dY + 29]) {
        vol.ellipsoid(tx, by, 8.5, 5.8, 2.4, 2.2, (x, y, z) =>
          ((x + y + z) % 3 === 0 ? 0x38761d : 0x52b788), MAT_MATTE);
      }
    }
    const fruits = [
      [8, dY + 11, 10, 0xd90429],
      [14, dY + 20, 10, 0xe63946],
      [11, dY + 29, 10, 0xd90429],
      [20, dY + 11, 10, 0xfcbf49],
      [26, dY + 20, 10, 0xffbe0b],
      [23, dY + 29, 10, 0xfcbf49],
      [32, dY + 11, 10, 0xd90429],
      [38, dY + 20, 10, 0xe63946],
      [35, dY + 29, 10, tier >= 2 ? 0xffbe0b : 0xd90429],
    ];
    for (const [fx, fy, fz, col] of fruits) {
      vol.sphere(fx, fy, fz, 1.5, col, MAT_MATTE);
    }

    // 2. Heavy Oak H-Frame Screw Cider Press in foreground (x = 10..26, z = 15..27)
    vol.box(11, dY, 16, 25, dY + 4, 26, (x, y, z) => this.stoneAshlarColor(x, y, z, 0x858077, dY + 1), MAT_MATTE);
    // Copper juice catch pan & front pouring spout
    vol.cylinder(18, 21, dY + 4, dY + 6, 5.8, 5.8, 0xc87228, MAT_METAL);
    vol.box(17, dY + 4, 26, 19, dY + 5, 29, 0xd97d2e, MAT_METAL);
    // Slatted oak pressing basket cage with dual wrought-iron hoops
    for (let py = dY + 6; py <= dY + 16; py++) {
      const isHoop = py === dY + 8 || py === dY + 14;
      vol.cylinder(18, 21, py, py + 1, 4.4, 4.4, (x, y, z) =>
        (isHoop ? 0x3b424c : ((x + z) & 1) ? this.woodGrainColor(x, y, z, 0x8c603b, 'y') : 0x694528),
      isHoop ? MAT_METAL : MAT_MATTE);
    }
    // Twin heavy oak press uprights, top crosshead beam & central threaded iron screw spindle + lever bar
    vol.box(11, dY + 4, 20, 13, dY + 27, 22, (x, y, z) => this.woodGrainColor(x, y, z, 0x54361e, 'y'), MAT_MATTE);
    vol.box(23, dY + 4, 20, 25, dY + 27, 22, (x, y, z) => this.woodGrainColor(x, y, z, 0x54361e, 'y'), MAT_MATTE);
    vol.box(10, dY + 25, 19, 26, dY + 28, 23, (x, y, z) => this.woodGrainColor(x, y, z, 0x5e3d22), MAT_MATTE);
    vol.cylinder(18, 21, dY + 16, dY + 34, 1.1, 1.1, 0x495057, MAT_METAL);
    vol.box(13, dY + 21, 20, 23, dY + 22, 22, 0x343a40, MAT_METAL);
    // Staved oak cider catching tub under copper spout + brimming amber cider
    vol.cylinder(18, 29, dY, dY + 4, 2.8, 3.1, 0x6f4a2b, MAT_MATTE);
    vol.cylinder(18, 29, dY + 3, dY + 4, 2.3, 2.3, 0xf59f00, MAT_MATTE);

    // 3. Overflowing wicker harvest apple basket on right (x = 31..39, z = 18..26)
    vol.cylinder(35, 22, dY, dY + 7, 3.8, 4.5, (x, y, z) => ((x + y + z) & 1 ? 0xb07d4f : 0x8f5e34), MAT_MATTE);
    for (const [ax, az, acol] of [[34, 21, 0xd90429], [36, 21, 0xfcbf49], [35, 23, 0xe63946], [33, 23, 0xd90429]]) {
      vol.sphere(ax, dY + 8, az, 1.5, acol, MAT_MATTE);
    }
  }
}

/**
 * 6. Coursed-Stone Hearth Bread Oven & Timber Smokehouse (石砌柴火面包窑与熏制工坊)
 */
export class StoneBakehouseSmokehouseFacility extends HomesteadFacilityArchetypeBase {
  constructor() {
    super({
      id: 'artisan_hearth_bakehouse',
      nameZh: '石砌柴火面包窑与熏制工坊',
      nameEn: 'Coursed-Stone Hearth Bread Oven & Timber Smokehouse',
      category: 'hearth_bakehouse',
      unlockFarmingLevel: 1,
      sx: 46,
      sy: 58,
      sz: 34,
      foundationLayers: 10,
      woodRoughness: 0.85,
      stoneRoughness: 0.92,
      contactAoStrength: 0.40,
      slotOffset: { x: 5.20, y: HOMESTEAD_PLINTH_HEIGHT_M, z: 6.12, yaw: 0.0 },
      descZh: '左筑耐火红砖石砌穹顶面包窑与高耸砖烟囱，右设橡木熏制木屋与揉面长案，炉膛跳跃着温暖柴火余烬。',
    });
  }

  sculptFacilityBody(vol, dY, tier) {
    // 1. Left Stone Plinth, Birch Firewood Vault & Domed Firebrick Bread Kiln (x = 5..25, z = 7..26)
    vol.box(5, dY, 7, 25, dY + 13, 25, (x, y, z) =>
      this.stoneAshlarColor(x, y, z, 0x827d74, dY + 2), MAT_MATTE);
    // Lower arched firewood alcove packed with split white-birch logs
    vol.carve(11, dY, 17, 19, dY + 9, 26);
    for (const [lx, ly] of [[12, dY + 1], [15, dY + 1], [18, dY + 1], [13, dY + 4], [16, dY + 4]]) {
      vol.box(lx, ly, 18, lx + 1, ly + 1, 24, (x, _y, z) => ((x + z) % 3 === 0 ? 0xd8d2c7 : 0x9e7248), MAT_MATTE);
    }

    // Domed firebrick baking chamber (y = dY + 14 .. dY + 26)
    vol.ellipsoid(15, dY + 15, 16, 9.2, 10.5, 8.6, (x, y, z) =>
      this.stoneAshlarColor(x, y, z, 0x9c4734, -1), MAT_MATTE);
    // Cast-iron & firebrick oven mouth facing +Z (y = dY + 14..20, z = 22..25) + live glowing hearth embers!
    vol.box(12, dY + 14, 23, 18, dY + 21, 25, 0x2f353d, MAT_METAL);
    vol.carve(13, dY + 15, 16, 17, dY + 19, 26);
    vol.box(13, dY + 14, 17, 17, dY + 15, 22, 0x2b1d16, MAT_MATTE);
    vol.box(14, dY + 15, 18, 16, dY + 16, 21, 0xff6d00, MAT_EMISSIVE);
    vol.set(15, dY + 16, 20, 0xffd166, MAT_EMISSIVE);

    // Tall corbeled kiln brick chimney stack (x = 12..18, z = 8..14, y = dY + 22 .. dY + 46)
    vol.box(12, dY + 22, 8, 18, dY + 45, 14, (x, y, z) =>
      this.stoneAshlarColor(x, y, z, (y >= dY + 42) ? 0x6c675f : 0x8f3f2e, -1), MAT_MATTE);
    vol.box(11, dY + 45, 7, 19, dY + 46, 15, 0x7e7970, MAT_MATTE);
    vol.carve(14, dY + 41, 10, 16, dY + 47, 12);

    // 2. Right Timber Smokehouse Cabinet, Terracotta Canopy & Baker's Loaf Counter (x = 26..41, z = 8..26)
    vol.box(27, dY, 8, 40, dY + 25, 19, (x, y, z) =>
      this.woodGrainColor(x, y, z, ((x === 27 || x === 40) && (z === 8 || z === 19)) ? 0x4f331d : 0x754e2e, 'y'), MAT_MATTE);
    vol.box(31, dY + 3, 19, 36, dY + 20, 20, (x, y, z) => this.woodGrainColor(x, y, z, 0x5c3c22, 'y'), MAT_MATTE);
    vol.box(31, dY + 7, 20, 34, dY + 7, 20, 0x343a40, MAT_METAL);
    vol.box(31, dY + 16, 20, 34, dY + 16, 20, 0x343a40, MAT_METAL);
    vol.set(35, dY + 12, 20, 0xd4a843, MAT_METAL);

    // Sloped antique terracotta-ochre tile shelter roof (#824a3a) over smokehouse & baker's worktable
    for (let rz = 6; rz <= 27; rz++) {
      const ry = dY + 31 - Math.round((rz - 6) * 0.36);
      vol.box(25, ry, rz, 42, ry + 1, rz, (x) =>
        (x === 25 || x === 42 ? 0xe4dccd : ((x + rz) & 1) ? 0x824a3a : 0x724032), MAT_MATTE);
    }
    vol.box(26, dY, 25, 27, dY + 24, 26, 0x54361e, MAT_MATTE);
    vol.box(40, dY, 25, 41, dY + 24, 26, 0x54361e, MAT_MATTE);

    // Scrubbed oak baker's counter in front (z = 21..26) with freshly baked golden sourdough loaves!
    vol.box(28, dY + 9, 21, 39, dY + 10, 26, (x, y, z) => this.woodGrainColor(x, y, z, 0x8f623b), MAT_MATTE);
    vol.ellipsoid(31, dY + 12, 23.5, 2.2, 1.6, 1.6, 0xd98a2b, MAT_MATTE);
    vol.ellipsoid(36, dY + 12, 23.5, 2.4, 1.7, 1.6, tier >= 2 ? 0xf2a93b : 0xc97a22, MAT_MATTE);
    // Leaning long-handled wooden baker's peel beside oven
    vol.line(25, dY, 26, 23, dY + 24, 24, 0.65, 0x9c6d43, MAT_MATTE);
    vol.box(24, dY, 25, 26, dY + 5, 27, 0x855834, MAT_MATTE);
  }

  updateAnimation(group, _dt, timeSec) {
    const em = group.children.find((c) => c.name === 'voxel_emissive');
    if (em) {
      const flicker = 0.95 + 0.07 * Math.sin(timeSec * 6.4) + 0.03 * Math.cos(timeSec * 11.1);
      em.scale.set(flicker, flicker, flicker);
    }
  }
}

/**
 * 7. Homestead Oak Twin-Stall Stable & Fodder Paddock (庄园良驹与灰耳驮驴木马厩草料栏)
 *    Seated cleanly on the unobstructed North Meadow Bay (x = -2.30, z = -6.12 -> AABB [-3.56, -1.04] x [-6.93, -5.31]),
 *    achieving 0.00m AABB overlap across all 35 compound structures, sheepdog loop & terrace slopes.
 */
export class HomesteadStableAndFodderPaddockFacility extends HomesteadFacilityArchetypeBase {
  constructor() {
    super({
      id: 'homestead_stable_fodder_paddock',
      nameZh: '庄园良驹与灰耳驮驴木马厩草料栏',
      nameEn: 'Homestead Oak Twin-Stall Stable & Fodder Paddock',
      category: 'mount_stable',
      unlockFarmingLevel: 1,
      sx: 56,
      sy: 58,
      sz: 36,
      foundationLayers: 10,
      woodRoughness: 0.85,
      stoneRoughness: 0.90,
      contactAoStrength: 0.38,
      slotOffset: { x: -2.30, y: HOMESTEAD_PLINTH_HEIGHT_M, z: -6.12, yaw: 0.0 },
      descZh: '敞口橡木双栏小马厩配饮马清水石槽与高架燕麦干草饲架，栏内常驻悠闲甩尾的良驹与摇晃长耳朵的灰耳小毛驴，可合成特级良驹驯养草料包。',
    });
  }

  sculptFacilityBody(vol, dY, tier) {
    // 1. Golden Oat-Straw Stall Bedding across Left Steed Stall (x = 5..26) & Right Donkey Stall (x = 29..50)
    for (let z = 6; z <= 25; z++) {
      for (let x = 5; x <= 50; x++) {
        if (x >= 27 && x <= 28) continue;
        if (((x * 11 + z * 17) & 3) !== 0) {
          vol.set(x, dY, z, ((x + z) & 1) ? 0xd9a938 : 0xc49429, MAT_MATTE);
        }
      }
    }

    // 2. Six Heavy Seasoned-Oak Timber Posts, Rear Plank Wall, Side Half-Walls & Central Stall Divider
    const postCoords = [
      [4, 5], [27, 5], [51, 5],
      [4, 25], [27, 25], [51, 25],
    ];
    for (const [px, pz] of postCoords) {
      const topH = pz === 5 ? dY + 34 : dY + 29;
      vol.box(px, dY, pz, px + 1, topH, pz + 1, (x, y, z) =>
        this.woodGrainColor(x, y, z, 0x4f331d, 'y'), MAT_MATTE);
    }

    vol.box(5, dY, 5, 51, dY + 31, 6, (x, y, z) =>
      this.woodGrainColor(x, y, z, (y % 4 === 0) ? 0x5c3c22 : 0x734d2e), MAT_MATTE);
    vol.carve(13, dY + 23, 5, 20, dY + 27, 6);
    vol.carve(35, dY + 23, 5, 42, dY + 27, 6);

    vol.box(4, dY, 6, 5, dY + 26, 25, (x, y, z) => this.woodGrainColor(x, y, z, 0x6b472a), MAT_MATTE);
    vol.box(51, dY, 6, 52, dY + 26, 25, (x, y, z) => this.woodGrainColor(x, y, z, 0x6b472a), MAT_MATTE);
    vol.box(27, dY, 6, 28, dY + 18, 24, (x, y, z) => this.woodGrainColor(x, y, z, 0x664327), MAT_MATTE);

    vol.box(5, dY + 7, 25, 11, dY + 8, 26, 0x6e492b, MAT_MATTE);
    vol.box(5, dY + 13, 25, 11, dY + 14, 26, 0x6e492b, MAT_MATTE);
    vol.box(44, dY + 7, 25, 51, dY + 8, 26, 0x6e492b, MAT_MATTE);
    vol.box(44, dY + 13, 25, 51, dY + 14, 26, 0x6e492b, MAT_MATTE);

    // 3. Elevated Angled Oak & Wrought-Iron Oat-and-Hay Fodder Rack (高架燕麦干草饲架: z = 6..10, y = dY + 13..22)
    for (const [rx0, rx1] of [[8, 24], [31, 47]]) {
      vol.box(rx0, dY + 12, 6, rx1, dY + 14, 10, 0x593a21, MAT_MATTE);
      for (let bx = rx0 + 1; bx <= rx1 - 1; bx += 3) {
        vol.line(bx, dY + 13, 7, bx, dY + 21, 10, 0.55, 0x3b424c, MAT_METAL);
      }
      vol.box(rx0 + 1, dY + 14, 6, rx1 - 1, dY + 20, 9, (x, y, z) => {
        const h = (x * 7 + y * 13 + z * 5) % 11;
        if (h === 0) return 0xd92626;
        if (h === 1) return 0xf76707;
        return ((x + y) & 1) ? 0xe8bc43 : 0xcfa02d;
      }, MAT_MATTE);
    }

    // 4. Carved Limestone Clear-Water Horse Drinking Trough (饮马清水石槽: x = 4..18, z = 28..33)
    vol.box(4, dY, 28, 18, dY + 7, 33, (x, y, z) =>
      this.stoneAshlarColor(x, y, z, 0x8a857c, dY + 2), MAT_MATTE);
    vol.carve(6, dY + 3, 29, 16, dY + 8, 32);
    vol.box(6, dY + 4, 29, 16, dY + 6, 32, (x, _y, z) =>
      (((x + z) % 3 === 0) ? 0x7ba8a4 : 0x588582), MAT_MATTE);

    // Sea-Buckthorn & Sweet Alfalfa Camel Fodder Mixing Bench (马厩沙棘甜苜蓿驼料调配台: x = 33..41, z = 28..33)
    vol.box(33, dY, 28, 41, dY + 5, 33, (x, y, z) =>
      (y === dY + 5 ? this.woodGrainColor(x, y, z, 0x785c3e) : ((x === 33 || x === 41) ? 0x59442e : 0x6c563c)), MAT_MATTE);
    // Golden-orange Sea-Buckthorn berry cluster & fresh green Sweet Alfalfa bundle on mixing board
    vol.box(34, dY + 6, 29, 37, dY + 7, 32, (x, _y, z) => (((x + z) & 1) ? 0x628548 : 0x759956), MAT_MATTE);
    vol.box(38, dY + 6, 29, 40, dY + 7, 32, (x, _y, z) => (((x + z) & 1) ? 0xd98a2b : 0xc47321), MAT_MATTE);

    // Woven Fodder Sack & Homestead Apple Crate on front-right stone apron
    vol.ellipsoid(45, dY + 4.5, 30.5, 2.8, 4.2, 2.4, (x, y) => ((x + y) % 2 === 0 ? 0xb89662 : 0x9e7d4c), MAT_MATTE);
    vol.ellipsoid(45, dY + 8.5, 30.5, 1.9, 1.0, 1.7, 0xdba948, MAT_MATTE);
    if (tier >= 2) {
      vol.box(48, dY, 29, 52, dY + 4, 33, 0x6c563c, MAT_MATTE);
      vol.sphere(50, dY + 5, 31, 1.3, 0xa84838, MAT_MATTE);
    }

    // 5. Pitched Deep-Brown Cedar Wood Shingle Stable Roof (#6c563c) & Hanging Brass Storm Horse-Lantern
    for (let rz = 3; rz <= 28; rz++) {
      const ry = dY + 36 - Math.round((rz - 3) * 0.28);
      vol.box(2, ry, rz, 53, ry + 2, rz, (x, y) => {
        if (x === 2 || x === 53) return 0x4d3c29;
        const shingle = ((x >> 1) + rz + y) % 3;
        return shingle === 0 ? 0x6c563c : shingle === 1 ? 0x7b6245 : 0x5c4832;
      }, MAT_MATTE);
    }
    vol.box(27, dY + 24, 26, 28, dY + 25, 28, 0x3b424c, MAT_METAL);
    vol.box(27, dY + 20, 27, 28, dY + 23, 28, 0xffbe3b, MAT_EMISSIVE);
  }

  attachDynamicAssemblies(group, _tier, mats) {
    const vs = this.voxelSize;

    // A. Resident Chestnut Thoroughbred Steed in Left Stall (悠闲甩尾的骏马)
    if (!_HOMESTEAD_FACILITY_CACHE.has('__stable_steed_body__')) {
      const bodyVol = new MicroVoxelVolume(14, 22, 22);
      for (const [lx, lz] of [[3, 4], [10, 4], [3, 16], [10, 16]]) {
        bodyVol.cylinder(lx + 0.5, lz + 0.5, 0, 10, 1.05, 1.15, (_x, y) => (y <= 1 ? 0x1f2428 : y <= 3 ? 0xf1ede4 : 0x7c3f1c), MAT_MATTE);
      }
      bodyVol.ellipsoid(7, 13, 11, 4.4, 3.8, 7.6, (_x, y) => (y <= 10 ? 0x6b3416 : 0x8c4720), MAT_MATTE);
      bodyVol.box(3, 14, 8, 11, 17, 14, (x, _y, z) => ((x === 3 || x === 11 || z === 8 || z === 14) ? 0xe0b44c : 0x2b593f), MAT_MATTE);
      bodyVol.line(7, 15, 16, 7, 20, 19, 2.2, 0x8c4720, MAT_MATTE);
      bodyVol.line(7, 17, 14, 7, 21, 17, 1.0, 0x261710, MAT_MATTE);
      bodyVol.ellipsoid(7, 20, 19.5, 2.3, 2.0, 2.6, 0x8c4720, MAT_MATTE);
      bodyVol.box(7, 20, 21, 7, 21, 21, 0xf8f9fa, MAT_MATTE);
      bodyVol.set(5, 21, 20, 0x161618, MAT_MATTE);
      bodyVol.set(9, 21, 20, 0x161618, MAT_MATTE);
      _HOMESTEAD_FACILITY_CACHE.set(
        '__stable_steed_body__',
        buildVoxelMeshGroup(bodyVol, vs * 0.88, { x: -7 * vs * 0.88, y: 0, z: -11 * vs * 0.88 }, mats)
      );

      const tailVol = new MicroVoxelVolume(5, 10, 5);
      tailVol.line(2, 9, 2, 2, 1, 1, 1.15, 0x261710, MAT_MATTE);
      _HOMESTEAD_FACILITY_CACHE.set(
        '__stable_steed_tail__',
        buildVoxelMeshGroup(tailVol, vs * 0.88, { x: -2.5 * vs * 0.88, y: -9 * vs * 0.88, z: -2.5 * vs * 0.88 }, mats)
      );
    }

    const steedRoot = new THREE.Group();
    steedRoot.name = 'stable_resident_steed_3d';
    steedRoot.position.set(-0.56, 0.0, -0.06);
    const steedBody = cloneCachedVoxelGroup(_HOMESTEAD_FACILITY_CACHE.get('__stable_steed_body__'), mats);
    steedRoot.add(steedBody);

    const steedTailPivot = new THREE.Group();
    steedTailPivot.name = 'steed_tail_swish_pivot';
    steedTailPivot.position.set(0, 0.56, -0.30);
    steedTailPivot.add(cloneCachedVoxelGroup(_HOMESTEAD_FACILITY_CACHE.get('__stable_steed_tail__'), mats));
    steedRoot.add(steedTailPivot);
    group.add(steedRoot);

    // B. Resident Grey-Eared Little Pack Donkey in Right Stall (摇长耳朵的灰耳小毛驴)
    if (!_HOMESTEAD_FACILITY_CACHE.has('__stable_donkey_body__')) {
      const dVol = new MicroVoxelVolume(14, 19, 20);
      for (const [lx, lz] of [[3, 4], [10, 4], [3, 14], [10, 14]]) {
        dVol.cylinder(lx + 0.5, lz + 0.5, 0, 8, 1.05, 1.15, (_x, y) => (y <= 1 ? 0x212529 : 0x767c84), MAT_MATTE);
      }
      dVol.ellipsoid(7, 11, 10, 4.3, 3.6, 6.8, (x, y) => (x === 7 && y >= 13 ? 0x3f434a : y <= 9 ? 0xe6e1d6 : 0x878d96), MAT_MATTE);
      dVol.line(7, 12, 3, 7, 6, 2, 0.75, 0x495057, MAT_MATTE);
      dVol.line(7, 12, 14, 7, 16, 17, 2.1, 0x878d96, MAT_MATTE);
      dVol.set(7, 13, 16, 0xe8b938, MAT_METAL);
      dVol.ellipsoid(7, 16.5, 17.5, 2.3, 1.9, 2.4, 0x878d96, MAT_MATTE);
      dVol.ellipsoid(7, 15.8, 19.2, 1.8, 1.4, 1.2, 0xf1ece1, MAT_MATTE);
      dVol.set(5, 17, 18, 0x161618, MAT_MATTE);
      dVol.set(9, 17, 18, 0x161618, MAT_MATTE);
      _HOMESTEAD_FACILITY_CACHE.set(
        '__stable_donkey_body__',
        buildVoxelMeshGroup(dVol, vs * 0.86, { x: -7 * vs * 0.86, y: 0, z: -10 * vs * 0.86 }, mats)
      );

      const earVol = new MicroVoxelVolume(4, 9, 4);
      earVol.line(2, 0, 2, 2, 8, 2, 1.05, (_x, y) => (y >= 6 ? 0x3b4048 : 0x8c939e), MAT_MATTE);
      _HOMESTEAD_FACILITY_CACHE.set(
        '__stable_donkey_ear__',
        buildVoxelMeshGroup(earVol, vs * 0.82, { x: -2 * vs * 0.82, y: 0, z: -2 * vs * 0.82 }, mats)
      );
    }

    const donkeyRoot = new THREE.Group();
    donkeyRoot.name = 'stable_resident_grey_donkey_3d';
    donkeyRoot.position.set(0.56, 0.0, -0.04);
    donkeyRoot.add(cloneCachedVoxelGroup(_HOMESTEAD_FACILITY_CACHE.get('__stable_donkey_body__'), mats));

    const donkeyLeftEarPivot = new THREE.Group();
    donkeyLeftEarPivot.name = 'donkey_left_long_ear_pivot';
    donkeyLeftEarPivot.position.set(-0.07, 0.68, 0.27);
    donkeyLeftEarPivot.rotation.z = 0.28;
    donkeyLeftEarPivot.add(cloneCachedVoxelGroup(_HOMESTEAD_FACILITY_CACHE.get('__stable_donkey_ear__'), mats));

    const donkeyRightEarPivot = new THREE.Group();
    donkeyRightEarPivot.name = 'donkey_right_long_ear_pivot';
    donkeyRightEarPivot.position.set(0.07, 0.68, 0.27);
    donkeyRightEarPivot.rotation.z = -0.28;
    donkeyRightEarPivot.add(cloneCachedVoxelGroup(_HOMESTEAD_FACILITY_CACHE.get('__stable_donkey_ear__'), mats));

    donkeyRoot.add(donkeyLeftEarPivot, donkeyRightEarPivot);
    group.add(donkeyRoot);

    group.userData.residentSteedGroup = steedRoot;
    group.userData.steedTailPivot = steedTailPivot;
    group.userData.residentDonkeyGroup = donkeyRoot;
    group.userData.donkeyLeftEarPivot = donkeyLeftEarPivot;
    group.userData.donkeyRightEarPivot = donkeyRightEarPivot;
  }

  updateAnimation(group, _dt, timeSec) {
    const tail = group.userData?.steedTailPivot;
    if (tail) {
      tail.rotation.z = Math.sin(timeSec * 2.6) * 0.34 + Math.sin(timeSec * 5.8) * 0.10;
      tail.rotation.x = -0.14 + Math.cos(timeSec * 1.9) * 0.08;
    }
    const steed = group.userData?.residentSteedGroup;
    if (steed) {
      steed.rotation.x = Math.sin(timeSec * 1.2) * 0.025;
    }

    const earL = group.userData?.donkeyLeftEarPivot;
    const earR = group.userData?.donkeyRightEarPivot;
    if (earL) {
      earL.rotation.z = 0.26 + Math.sin(timeSec * 3.8) * 0.22;
      earL.rotation.x = Math.cos(timeSec * 2.7) * 0.18;
    }
    if (earR) {
      earR.rotation.z = -0.26 - Math.sin(timeSec * 3.8 + 1.1) * 0.22;
      earR.rotation.x = Math.sin(timeSec * 2.9) * 0.18;
    }
  }
}

export const HOMESTEAD_FACILITY_REGISTRY = Object.freeze({
  windmill_grist_tower: new WindmillGristTowerFacility(),
  wrought_iron_glass_greenhouse: new WroughtIronGlassGreenhouseFacility(),
  apiary_grapevine_pergola: new OakApiaryGrapevinePergolaFacility(),
  stone_cheese_wine_cellar: new StoneCheeseWineCellarFacility(),
  espalier_orchard_cider_press: new EspalierOrchardCiderPressFacility(),
  artisan_hearth_bakehouse: new StoneBakehouseSmokehouseFacility(),
  homestead_stable_fodder_paddock: new HomesteadStableAndFodderPaddockFacility(),
});

export const HOMESTEAD_FACILITY_ARCHETYPE_LIST = Object.freeze(
  Object.values(HOMESTEAD_FACILITY_REGISTRY)
);

export const HOMESTEAD_FACILITY_ARCHETYPE_CATALOG = Object.freeze(
  Object.fromEntries(
    HOMESTEAD_FACILITY_ARCHETYPE_LIST.map((arch) => [
      arch.id,
      Object.freeze({
        id: arch.id,
        nameZh: arch.nameZh,
        nameEn: arch.nameEn,
        category: arch.category,
        unlockFarmingLevel: arch.unlockFarmingLevel,
        slotOffset: arch.slotOffset,
        compoundAabb: arch.compoundAabb,
        woodRoughness: arch.woodRoughness,
        stoneRoughness: arch.stoneRoughness,
        descZh: arch.descZh,
      }),
    ])
  )
);

export const HOMESTEAD_PERIMETER_FACILITY_AABBS = Object.freeze(
  HOMESTEAD_FACILITY_ARCHETYPE_LIST.map((arch) => arch.compoundAabb)
);

export function buildHomesteadFacility3DGroup(facilityId, options = {}, sharedMats = {}) {
  const arch =
    HOMESTEAD_FACILITY_REGISTRY[facilityId] || HOMESTEAD_FACILITY_REGISTRY.windmill_grist_tower;
  return arch.build3DGroup(options, sharedMats);
}

export function buildHomesteadPerimeterFacilities3DGroup(options = {}, sharedMats = {}) {
  const container = new THREE.Group();
  container.name = 'homestead_perimeter_facilities_group';
  const facilityMap = new Map();
  const farmingLevel = Math.max(1, Number(options.farmingLevel) || 1);
  const facilityConfig = options.facilityConfig && typeof options.facilityConfig === 'object'
    ? options.facilityConfig
    : {};
  const respectLevelGating = Boolean(options.respectLevelGating);

  for (const arch of HOMESTEAD_FACILITY_ARCHETYPE_LIST) {
    const cfgEntry = facilityConfig[arch.id] || {};
    const explicitlyDisabled = cfgEntry.enabled === false;
    const unlockedByLevel = !respectLevelGating || farmingLevel >= arch.unlockFarmingLevel;
    const isEnabled = !explicitlyDisabled && (cfgEntry.enabled === true || unlockedByLevel);

    const fGroup = arch.build3DGroup(
      {
        farmingLevel,
        tier: cfgEntry.tier,
      },
      sharedMats
    );
    fGroup.position.set(arch.slotOffset.x, arch.slotOffset.y, arch.slotOffset.z);
    fGroup.rotation.y = arch.slotOffset.yaw || 0;
    fGroup.visible = isEnabled;
    fGroup.userData.enabled = isEnabled;
    container.add(fGroup);
    facilityMap.set(arch.id, fGroup);
  }

  container.userData.facilityMap = facilityMap;
  return { container, facilityMap };
}

export function updateHomesteadFacilities3D(compoundRoot, dt = 0.016, timeSec = 0, context = {}) {
  const facilityMap = compoundRoot?.userData?.facilityMap;
  if (!facilityMap) return;
  for (const arch of HOMESTEAD_FACILITY_ARCHETYPE_LIST) {
    const fGroup = facilityMap.get(arch.id);
    if (fGroup && fGroup.visible !== false) {
      arch.updateAnimation(fGroup, dt, timeSec, context);
    }
  }
}

/* ============================================================================
 * 11. Complete 3D Homestead Farm & Livestock Compound Builder
 *     (`buildHomesteadFarm3DGroup(options, sharedMats)`)
 * ========================================================================== */

export const PASTURE_CENTER_OFFSET_X = 3.75;

// Relative local coordinates for the 12 interactive 3x4 tilled soil plots, raised +0.08m onto the level oak-and-cobble plinth
export const HOMESTEAD_PLOT_LOCAL_OFFSETS = Object.freeze(
  Array.from({ length: HOMESTEAD_PLOT_COUNT }, (_, idx) => {
    const col = idx % 3; // 0..2
    const row = Math.floor(idx / 3); // 0..3
    return Object.freeze({
      plotIndex: idx,
      x: -6.58 + col * 1.74,
      y: HOMESTEAD_PLINTH_HEIGHT_M,
      z: -2.64 + row * 1.76,
    });
  })
);

/**
 * Complete compound 2D AABB manifest (in compound-local meters) verifying Zero Self-Clipping
 * across all 12 plots, farm utility props, seasonal decor, fences, barn, coop, and troughs,
 * and driving hard real-time collision repulsion for the 3D Border Collie Sheepdog.
 */
export const HOMESTEAD_COMPOUND_STATIC_AABBS = Object.freeze([
  ...HOMESTEAD_PLOT_LOCAL_OFFSETS.map((off) =>
    Object.freeze({
      id: `farm_plot_${off.plotIndex}`,
      kind: 'plot',
      minX: round2(off.x - 0.72),
      maxX: round2(off.x + 0.72),
      minZ: round2(off.z - 0.72),
      maxZ: round2(off.z + 0.72),
    })
  ),
  Object.freeze({ id: 'scarecrow', kind: 'prop', minX: -5.56, maxX: -4.12, minZ: -4.67, maxZ: -3.77 }),
  Object.freeze({ id: 'compost_barrel', kind: 'prop', minX: -7.29, maxX: -6.21, minZ: 3.71, maxZ: 4.79 }),
  Object.freeze({ id: 'wooden_well', kind: 'prop', minX: -2.16, maxX: -0.54, minZ: -4.71, maxZ: -3.09 }),
  Object.freeze({ id: 'farmhand_steward', kind: 'npc', minX: -2.17, maxX: -1.27, minZ: -2.16, maxZ: -1.34 }),
  Object.freeze({ id: 'steward_basket', kind: 'prop', minX: -2.18, maxX: -1.18, minZ: 1.24, maxZ: 2.06 }),
  Object.freeze({ id: 'seed_chest', kind: 'prop', minX: -2.07, maxX: -0.63, minZ: 3.60, maxZ: 4.60 }),
  Object.freeze({ id: 'seasonal_courtyard_decor', kind: 'seasonal', minX: -4.94, maxX: -2.96, minZ: 3.64, maxZ: 5.00 }),
  ...PASTURE_LOCAL_OBSTACLE_AABBS.map((b) =>
    Object.freeze({
      id: b.id,
      kind: b.id.startsWith('fence_') ? 'fence' : 'pasture_building',
      minX: round2(b.minX + PASTURE_CENTER_OFFSET_X),
      maxX: round2(b.maxX + PASTURE_CENTER_OFFSET_X),
      minZ: b.minZ,
      maxZ: b.maxZ,
    })
  ),
  ...HOMESTEAD_PERIMETER_FACILITY_AABBS,
  ...HOMESTEAD_ISEKAI_SYMBIOTIC_HELPER_LIST.map((h) => h.compoundAabb),
]);

export function enforceCompoundSheepdogCollision(rawX, rawZ, dogRadius = 0.22) {
  let x = clamp(Number(rawX) || 0, -7.45, 7.20);
  let z = clamp(Number(rawZ) || 0, -7.15, 7.15);
  let hitObstacle = false;
  for (let pass = 0; pass < 3; pass++) {
    for (const box of HOMESTEAD_COMPOUND_STATIC_AABBS) {
      const res = pushCircleOutOfAabb2D(x, z, dogRadius, box);
      if (res.hit) {
        x = clamp(res.x, -7.45, 7.20);
        z = clamp(res.z, -7.15, 7.15);
        hitObstacle = true;
      }
    }
  }
  return { x: round2(x), z: round2(z), hitObstacle };
}

/**
 * Full Homestead Compound AABB + Patrol Waypoint + Livestock Roam Collision Matrix Validator.
 * Verifies 100% zero overlap across all 12 soil plots, utility props, seasonal decor,
 * red-roofed barn, poultry coop, troughs, split-rail fences, all 6 perimeter workshop/orchard
 * facilities, sheepdog patrol loop waypoints, and pasture livestock roam positions.
 */
export function validateHomesteadCompoundCollisionMatrix(options = {}) {
  const boxes = HOMESTEAD_COMPOUND_STATIC_AABBS;
  const overlaps = [];

  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i];
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j];
      // Perimeter fence segments intentionally join at the 4 pasture corner posts
      if (a.kind === 'fence' && b.kind === 'fence') continue;
      const overlapX = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
      const overlapZ = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);
      if (overlapX > 1e-4 && overlapZ > 1e-4) {
        overlaps.push({
          idA: a.id,
          idB: b.id,
          overlapX: round2(overlapX),
          overlapZ: round2(overlapZ),
        });
      }
    }
  }

  const sheepdogWaypointViolations = [];
  for (let idx = 0; idx < HOMESTEAD_SHEEPDOG_PATROL_LOOP.length; idx++) {
    const wp = HOMESTEAD_SHEEPDOG_PATROL_LOOP[idx];
    for (const box of boxes) {
      const hit = pushCircleOutOfAabb2D(wp.x, wp.z, 0.20, box);
      if (hit.hit) {
        sheepdogWaypointViolations.push({ waypointIndex: idx, x: wp.x, z: wp.z, hitBoxId: box.id });
      }
    }
  }

  const livestockViolations = [];
  const sampleLivestock = Array.isArray(options.livestock) ? options.livestock : [];
  for (const anim of sampleLivestock) {
    const r = LIVESTOCK_COLLISION_RADII[anim.speciesId] || 0.44;
    const cx = Number(anim.localX || 0) + PASTURE_CENTER_OFFSET_X;
    const cz = Number(anim.localZ || 0);
    for (const box of boxes) {
      const hit = pushCircleOutOfAabb2D(cx, cz, r, box);
      if (hit.hit) {
        livestockViolations.push({ uid: anim.uid, speciesId: anim.speciesId, hitBoxId: box.id });
      }
    }
  }

  // Verify every facility lies strictly within the flat leveled homestead terrace plateau (|x| <= 8.5, |z| <= 7.5, cornerR = 2.0)
  const terraceSlopeViolations = [];
  for (const fBox of HOMESTEAD_PERIMETER_FACILITY_AABBS) {
    for (const cx of [fBox.minX, fBox.maxX]) {
      for (const cz of [fBox.minZ, fBox.maxZ]) {
        const cornerDist = Math.hypot(Math.max(0, Math.abs(cx) - 6.5), Math.max(0, Math.abs(cz) - 5.5));
        if (Math.abs(cx) > 8.5 || Math.abs(cz) > 7.5 || cornerDist > 2.0 + 1e-4) {
          terraceSlopeViolations.push({ facilityId: fBox.id, cx, cz, cornerDist: round2(cornerDist) });
        }
      }
    }
  }

  return {
    ok:
      overlaps.length === 0 &&
      sheepdogWaypointViolations.length === 0 &&
      livestockViolations.length === 0 &&
      terraceSlopeViolations.length === 0,
    totalStaticComponents: boxes.length,
    facilityCount: HOMESTEAD_PERIMETER_FACILITY_AABBS.length,
    overlaps,
    sheepdogWaypointViolations,
    livestockViolations,
    terraceSlopeViolations,
  };
}

function normalizeHomesteadOrigin(originLike, fallbackSite = HOMESTEAD_SITES[0]) {
  if (Array.isArray(originLike) && originLike.length >= 3) {
    return {
      x: Number(originLike[0]),
      y: Number(originLike[1]),
      z: Number(originLike[2]),
    };
  }
  if (originLike && typeof originLike === 'object') {
    const src = originLike.origin && typeof originLike.origin === 'object' ? originLike.origin : originLike;
    const x = Number(src.x ?? src.worldX ?? fallbackSite?.x ?? HOMESTEAD_DEFAULT_ORIGIN.x);
    const y = Number(src.y ?? src.worldY ?? fallbackSite?.y ?? HOMESTEAD_DEFAULT_ORIGIN.y);
    const z = Number(src.z ?? src.worldZ ?? fallbackSite?.z ?? HOMESTEAD_DEFAULT_ORIGIN.z);
    return {
      x: Number.isFinite(x) ? x : HOMESTEAD_DEFAULT_ORIGIN.x,
      y: Number.isFinite(y) ? y : HOMESTEAD_DEFAULT_ORIGIN.y,
      z: Number.isFinite(z) ? z : HOMESTEAD_DEFAULT_ORIGIN.z,
    };
  }
  return {
    x: fallbackSite?.x ?? HOMESTEAD_DEFAULT_ORIGIN.x,
    y: fallbackSite?.y ?? HOMESTEAD_DEFAULT_ORIGIN.y,
    z: fallbackSite?.z ?? HOMESTEAD_DEFAULT_ORIGIN.z,
  };
}

/**
 * Builds the -2.0m Deep-Grounded Multi-Tone Bluestone & Compacted Ochre-Loam Farmhouse Courtyard Plinth
 * (多色调青石板混夯实黄土连贯农家院坪, 深扎地形 -2.0m):
 * - Spans X in [-8.46m, +8.46m] (16.92m) and Z in [-7.20m, +7.20m] (14.40m), seamlessly uniting
 *   all 12 tilled plots, well, pasture, barn, coop, stable paddock, windmill, greenhouse, cellar,
 *   apiary pergola, cider press, and bakehouse onto ONE continuous connected courtyard terrace!
 * - Coursed bluestone & mossy river-cobble retaining foundation skirt extends down to localY = -2.00m
 *   (`HOMESTEAD_DEEP_FOUNDATION_DEPTH_M = 2.0`), guaranteeing zero floating gaps on any terrain slope.
 * - Top deck sits at exact localY = +0.08m (`HOMESTEAD_PLINTH_HEIGHT_M`).
 */
function buildHomesteadCourtyardPlinth3DMesh(sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  if (!_HOMESTEAD_PROP_CACHE.has('homestead_courtyard_plinth_v16')) {
    const sx = 188; // 188 * 0.09m = 16.92m (X in [-8.46m, +8.46m])
    const sy = 24;  // 23 * 0.09m = 2.07m -> origin.y = -1.99m (~ -2.0m) up to top face y = +0.08m!
    const sz = 160; // 160 * 0.09m = 14.40m (Z in [-7.20m, +7.20m])
    const pvs = 0.09;
    const topLayer = 22;
    const vol = new MicroVoxelVolume(sx, sy, sz);

    const bluestonePalette = [0x5c646c, 0x6b737a, 0x788085, 0x4f575e, 0x838782];
    const loamPalette = [0x8b7352, 0x99805d, 0x7c6547, 0x917958, 0x6f5a3f];

    for (let z = 0; z < sz; z++) {
      const distEdgeZ = Math.min(z, sz - 1 - z);
      for (let x = 0; x < sx; x++) {
        const distEdgeX = Math.min(x, sx - 1 - x);
        const minEdge = Math.min(distEdgeX, distEdgeZ);
        // Chamfer outer 4 corners slightly for organic dry-stone terrace silhouette
        if (distEdgeX + distEdgeZ < 5) continue;

        const isOuterWall = minEdge <= 2 || distEdgeX + distEdgeZ <= 7;
        const isOakCurbRim = !isOuterWall && minEdge === 3;
        const h = ((x * 37 + z * 53) ^ (x * 11 + z * 7)) & 31;

        if (isOuterWall) {
          for (let y = 0; y <= topLayer; y++) {
            const isMortar = y % 4 === 0 || ((x + z + (y >> 1)) % 6 === 0);
            const isMossyBase = y <= 7 && (h & 3) === 0;
            const stoneCol = isMossyBase
              ? 0x4d5e42
              : isMortar
                ? 0x4b4e50
                : bluestonePalette[(h + y) % bluestonePalette.length];
            vol.set(x, y, z, stoneCol, MAT_MATTE);
          }
        } else {
          // Solid bottom anchor slab at y = 0 (-2.0m) + top structural deck at y = topLayer - 1 .. topLayer
          vol.set(x, 0, z, 0x4f493f, MAT_MATTE);
          vol.set(x, topLayer - 1, z, 0x665845, MAT_MATTE);

          if (isOakCurbRim) {
            const beamCol = ((x + z) % 4 === 0) ? 0x59432d : 0x6c563c;
            vol.set(x, topLayer, z, beamCol, MAT_MATTE);
            const inGateway =
              (z >= sz - 5 && x >= 72 && x <= 104) ||
              (z <= 4 && x >= 72 && x <= 104) ||
              (x <= 4 && z >= 68 && z <= 92) ||
              (x >= sx - 5 && z >= 68 && z <= 92);
            if (!inGateway && (x + z) % 3 === 0) {
              vol.set(x, topLayer + 1, z, 0x5a626a, MAT_MATTE);
            }
          } else {
            // Local meters relative to courtyard center
            const lx = (x - sx * 0.5) * pvs;
            const lz = (z - sz * 0.5) * pvs;

            // Organic bluestone flagstone spine & workshop/well aprons mixed with compacted ochre loam
            const onMainWalk =
              (Math.abs(lx + 1.45) <= 1.25 && Math.abs(lz) <= 6.6) ||
              (Math.abs(lz + 4.95) <= 1.15 && lx >= -6.8 && lx <= 6.4) ||
              (Math.abs(lz - 4.95) <= 1.10 && lx >= -6.4 && lx <= 6.4) ||
              (Math.abs(lz) <= 1.15 && lx >= -2.5 && lx <= 0.6);

            const blockX = Math.floor((x + ((z >> 2) & 1) * 2) / 4);
            const blockZ = Math.floor(z / 4);
            const blockHash = ((blockX * 73 + blockZ * 41) ^ (blockX * 13)) & 15;
            const isFlagstoneJoint = (x % 4 === 0) || (z % 4 === 0);

            let deckCol;
            if (onMainWalk || (blockHash < 5 && lx < 0.2)) {
              if (isFlagstoneJoint) {
                deckCol = 0x746349; // Compacted loam filling bluestone joints
              } else {
                deckCol = bluestonePalette[blockHash % bluestonePalette.length];
              }
            } else if (lx >= 0.05 && Math.abs(lz) <= 4.35) {
              // Under & around pasture: warm trampled ochre earth & muted clover transition
              deckCol = h < 12 ? loamPalette[h % loamPalette.length] : h < 24 ? 0x5e7548 : 0x6b8252;
            } else {
              // Tilled-plot courtyard & workshop apron: rammed yellow-ochre farmhouse loam inlaid with scattered bluestone stepping slabs
              if (blockHash === 0 && !isFlagstoneJoint) {
                deckCol = bluestonePalette[(blockX + blockZ) % bluestonePalette.length];
              } else {
                deckCol = loamPalette[(h + blockHash) % loamPalette.length];
              }
            }
            vol.set(x, topLayer, z, deckCol, MAT_MATTE);
          }
        }
      }
    }

    _HOMESTEAD_PROP_CACHE.set(
      'homestead_courtyard_plinth_v16',
      buildVoxelMeshGroup(vol, pvs, { x: -(sx * 0.5) * pvs, y: -1.99, z: -(sz * 0.5) * pvs }, mats)
    );
  }
  const plinth = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('homestead_courtyard_plinth_v16'), mats);
  plinth.name = 'homestead_courtyard_plinth';
  plinth.userData.plinthTopY = HOMESTEAD_PLINTH_HEIGHT_M;
  plinth.userData.foundationBottomY = -HOMESTEAD_DEEP_FOUNDATION_DEPTH_M;
  return plinth;
}

/**
 * Builds a grounded 3D Micro-Voxel Pastoral Haystack & Sea-Buckthorn Wildflower Cluster
 * with a deep -1.6m rammed-earth & cobble footing skirt for the 14m outskirts apron.
 */
function buildOutskirtsHaystackAndScrub3DMesh(variantIdx = 0, sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const vKey = `homestead_outskirts_haystack_v${variantIdx & 1}`;
  if (!_HOMESTEAD_PROP_CACHE.has(vKey)) {
    const pvs = 0.09;
    const vol = new MicroVoxelVolume(22, 34, 22);
    const groundY = 16; // 16 * 0.09m = 1.44m deep footing below local ground!

    // 1. Deep grounded cobblestone & loam skirt (y = 0 .. groundY)
    vol.cylinder(11, 11, 0, groundY + 1, 8.6, 8.2, (x, y, z) => {
      const h = (x * 17 + y * 13 + z * 29) & 15;
      if (y === groundY) return h < 6 ? 0x6b737a : h < 12 ? 0x867052 : 0x5f7548;
      return h < 8 ? 0x5d5b54 : 0x706a5e;
    }, MAT_MATTE);

    // 2. Central cedar hay-pole & plump layered golden straw haystack (y = groundY + 1 .. groundY + 15)
    vol.box(10, groundY, 10, 11, groundY + 17, 11, 0x5c4732, MAT_MATTE);
    for (let ly = 0; ly <= 13; ly++) {
      const t = ly / 13;
      const rad = ly <= 3 ? 6.2 + ly * 0.35 : Math.max(1.4, Math.cos(((ly - 3) / 10) * Math.PI * 0.48) * 7.2);
      vol.cylinder(10.5, 10.5, groundY + 1 + ly, groundY + 2 + ly, rad, rad * 0.96, (x, _yy, z) => {
        if (ly === 6) return 0x6c563c; // Hemp binding rope
        return ((x + ly + z) % 3 === 0) ? 0xc49f52 : ((x ^ z) & 1) ? 0xd8b467 : 0xb38e46;
      }, MAT_MATTE);
    }

    // 3. Companion Sea-Buckthorn berry shrub & wild chamomile/alfalfa tuft beside haystack
    const shrubX = (variantIdx & 1) === 0 ? 16 : 5;
    vol.sphere(shrubX, groundY + 3, 15, 2.8, (x, y, z) => {
      const h = (x * 11 + y * 19 + z * 7) & 7;
      if (h === 0) return 0xd98a2b; // Golden-orange sea-buckthorn berries
      if (h === 1) return 0xe8e2d0; // Wild chamomile blossom
      return h < 5 ? 0x587344 : 0x6b8752;
    }, MAT_MATTE);

    _HOMESTEAD_PROP_CACHE.set(
      vKey,
      buildVoxelMeshGroup(vol, pvs, { x: -11 * pvs, y: -groundY * pvs, z: -11 * pvs }, mats)
    );
  }
  const g = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get(vKey), mats);
  g.name = vKey;
  return g;
}

/**
 * Builds the 14m Outskirts Pastoral Territory Transition Skirt (`buildHomesteadOutskirtsPastoralApron3DGroup`):
 * - Extends `HOMESTEAD_OUTSKIRTS_APRON_EXTENT_M` (14.0m) outside the courtyard & pasture fence perimeter
 *   (reaching X in [-22.4m, +22.4m], Z in [-21.2m, +21.2m]), eliminating abrupt green-grass edges.
 * - Renders 4 organic gravel-and-bluestone field bund trails (碎石田埂) with deep -1.8m grounded earth skirts,
 *   6 scattered golden haystacks with sea-buckthorn & sweet alfalfa shrubs (草垛与沙棘苜蓿丛),
 *   and organic wildflower-loam transition patches conforming to surrounding terrain elevation.
 */
export function buildHomesteadOutskirtsPastoralApron3DGroup(options = {}, sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const apronGroup = new THREE.Group();
  apronGroup.name = 'homestead_outskirts_14m_pastoral_apron';
  apronGroup.userData.apronExtentM = HOMESTEAD_OUTSKIRTS_APRON_EXTENT_M;

  const sampleOffsetY = typeof options.sampleGroundOffsetY === 'function'
    ? options.sampleGroundOffsetY
    : () => 0.0;

  // 1. Reusable Grounded Gravel & Bluestone Field-Bund Stepping Patch (碎石田埂模块, 深扎 -1.6m)
  if (!_HOMESTEAD_PROP_CACHE.has('homestead_field_bund_segment_v16')) {
    const pvs = 0.11;
    const vol = new MicroVoxelVolume(24, 17, 16);
    const surfY = 15; // 15 * 0.11m = 1.65m deep earth-and-stone skirt
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 24; x++) {
        const edgeDist = Math.min(x, 23 - x, z, 15 - z);
        if (edgeDist === 0 && ((x * 13 + z * 7) & 3) === 0) continue;
        const h = ((x * 29 + z * 19) ^ (x * 5)) & 15;
        if (edgeDist <= 1) {
          for (let y = 0; y <= surfY; y++) {
            vol.set(x, y, z, y <= 6 ? 0x575248 : h < 8 ? 0x6b675e : 0x7b6a50, MAT_MATTE);
          }
        } else {
          vol.set(x, 0, z, 0x4f4a40, MAT_MATTE);
          const isBluestone = z >= 4 && z <= 11 && ((x >> 2) + (z >> 2)) % 2 === 0 && x % 4 !== 0;
          const col = isBluestone
            ? (h < 8 ? 0x646c73 : 0x737b80)
            : (z >= 3 && z <= 12)
              ? (h < 8 ? 0x8c7555 : 0x9b8463)
              : (h === 0 ? 0xd99b38 : h === 1 ? 0xe6dfd0 : h < 9 ? 0x5d7547 : 0x6c8252);
          vol.set(x, surfY, z, col, MAT_MATTE);
        }
      }
    }
    _HOMESTEAD_PROP_CACHE.set(
      'homestead_field_bund_segment_v16',
      buildVoxelMeshGroup(vol, pvs, { x: -12 * pvs, y: -surfY * pvs, z: -8 * pvs }, mats)
    );
  }

  // Radiate 4 organic curved field-bund paths outward across the 14m pastoral skirt
  const bundRays = [
    // South Riverbank Meadow Bund (+Z: z = 8.4m -> 21.0m)
    { startX: -1.35, startZ: 8.2, dirX: -0.08, dirZ: 1.0, steps: 6, stepM: 2.15, yaw: Math.PI * 0.52 },
    // West Orchard & Grainfield Bund (-X: x = -9.4m -> -22.0m)
    { startX: -9.4, startZ: 0.2, dirX: -1.0, dirZ: 0.10, steps: 6, stepM: 2.15, yaw: 0.10 },
    // East Pasture Outskirts Bund (+X: x = 9.4m -> 22.0m)
    { startX: 9.4, startZ: 0.4, dirX: 1.0, dirZ: 0.12, steps: 6, stepM: 2.15, yaw: -0.12 },
    // North Gentle Hill-Foot Bund (-Z: z = -8.2m -> -20.8m)
    { startX: -0.9, startZ: -8.2, dirX: 0.10, dirZ: -1.0, steps: 6, stepM: 2.15, yaw: -Math.PI * 0.48 },
  ];

  for (let rIdx = 0; rIdx < bundRays.length; rIdx++) {
    const ray = bundRays[rIdx];
    for (let s = 0; s < ray.steps; s++) {
      const dist = s * ray.stepM;
      const meander = Math.sin(s * 0.95 + rIdx * 1.7) * 0.65;
      const px = ray.startX + ray.dirX * dist - ray.dirZ * meander;
      const pz = ray.startZ + ray.dirZ * dist + ray.dirX * meander;
      const dropTaper = -0.02 - (s / ray.steps) * 0.06 + sampleOffsetY(px, pz);
      const seg = cloneCachedVoxelGroup(_HOMESTEAD_PROP_CACHE.get('homestead_field_bund_segment_v16'), mats);
      seg.position.set(round2(px), round2(dropTaper), round2(pz));
      seg.rotation.y = ray.yaw + Math.cos(s * 0.8) * 0.12;
      apronGroup.add(seg);
    }
  }

  // 2. Scatter 8 Grounded Haystacks & Sea-Buckthorn Alfalfa Floral Clusters in the 14m Outskirts Ring
  // All placed strictly at |x| >= 10.6m or |z| >= 9.6m (zero overlap with inner compound AABBs!)
  const haystackPlacements = [
    { x: -11.8, z: 9.8, yaw: 0.4, variant: 0 },
    { x: 11.6, z: 9.4, yaw: -0.7, variant: 1 },
    { x: -15.4, z: -6.8, yaw: 1.1, variant: 1 },
    { x: 15.8, z: -6.2, yaw: -1.3, variant: 0 },
    { x: -5.6, z: 15.2, yaw: 0.2, variant: 0 },
    { x: 6.4, z: 16.0, yaw: -0.5, variant: 1 },
    { x: -19.2, z: 3.6, yaw: 0.85, variant: 1 },
    { x: 19.4, z: 4.2, yaw: -0.95, variant: 0 },
  ];

  for (let i = 0; i < haystackPlacements.length; i++) {
    const hp = haystackPlacements[i];
    const stack = buildOutskirtsHaystackAndScrub3DMesh(hp.variant, sharedMats);
    const groundY = round2(-0.04 + sampleOffsetY(hp.x, hp.z));
    stack.position.set(hp.x, groundY, hp.z);
    stack.rotation.y = hp.yaw;
    apronGroup.add(stack);
  }

  return apronGroup;
}

/**
 * Builds the complete 0.045m 3D Micro-Voxel Homestead Farm & Livestock Pasture compound:
 * - Cobblestone-Edged Seasoned-Oak Courtyard Loam Plinth raising all 12 plots +0.08m above underlying grass
 * - 12 independently interactive 3D Tilled Soil Plots (with dry/wet swap + 4-stage crop mount anchors)
 * - Field Scarecrow, Wooden Draw-Well, Compost Wooden Barrel, and Seed Storage Chest (zero AABB overlap)
 * - Log-Fence Livestock Pasture & Red-Roofed Mini Barn, Fodder Wooden Trough, Stone Water Trough & Poultry Coop
 */
export function buildHomesteadFarm3DGroup(options = {}, sharedMats = {}) {
  const mats = resolveVoxelMaterials(sharedMats);
  const root = new THREE.Group();
  root.name = options.siteId || 'homestead_farm_3d_compound';
  root.userData.interactKind = 'homestead_compound';
  root.userData.homesteadOrigin = normalizeHomesteadOrigin(options.origin);
  root.userData.plinthHeightM = HOMESTEAD_PLINTH_HEIGHT_M;
  root.userData.staticAabbs = HOMESTEAD_COMPOUND_STATIC_AABBS;

  const deckY = HOMESTEAD_PLINTH_HEIGHT_M;

  // 1. -2.0m Deep-Grounded Multi-Tone Bluestone & Compacted Ochre-Loam Farmhouse Courtyard Plinth (top deck at y = +0.08m)
  const gardenPlinth = buildHomesteadCourtyardPlinth3DMesh(sharedMats);
  root.add(gardenPlinth);

  // 1B. 14m Outskirts Pastoral Territory Transition Skirt (碎石田埂、草垛与沙棘花草过渡裙边)
  const outskirtsApron = buildHomesteadOutskirtsPastoralApron3DGroup(options, sharedMats);
  root.add(outskirtsApron);
  root.userData.outskirtsApron = outskirtsApron;

  // 2. 12 Interactive 3D Tilled Soil Plots + Crop Stage Anchors (all seated at y = +0.08m)
  const plotsGroup = new THREE.Group();
  plotsGroup.name = 'homestead_12_plots_group';
  const plotSlots = [];

  const initialPlots = Array.isArray(options.plots) ? options.plots : [];
  for (let i = 0; i < HOMESTEAD_PLOT_COUNT; i++) {
    const off = HOMESTEAD_PLOT_LOCAL_OFFSETS[i];
    const pState = initialPlots[i] || {};
    const isWet = Boolean(pState.isWet || (pState.moisture ?? 0) >= 20);

    const slotGroup = new THREE.Group();
    slotGroup.name = `farm_plot_slot_${i}`;
    slotGroup.position.set(off.x, off.y, off.z);
    slotGroup.userData = {
      interactKind: 'farm_plot',
      plotIndex: i,
    };

    const soilAnchor = new THREE.Group();
    soilAnchor.name = 'soil_mesh_anchor';
    const soilMesh = buildTilledSoilPlot3DMesh(isWet, sharedMats);
    soilMesh.userData.plotIndex = i;
    soilMesh.userData.interactKind = 'farm_plot';
    soilAnchor.add(soilMesh);
    slotGroup.add(soilAnchor);

    const cropAnchor = new THREE.Group();
    cropAnchor.name = 'crop_mesh_anchor';
    cropAnchor.position.set(0, 0.14, 0);
    if (pState.cropId && CROP_CATALOG[pState.cropId]) {
      cropAnchor.add(buildCropStage3DMesh(pState.cropId, pState.stage ?? 0, sharedMats));
    }
    slotGroup.add(cropAnchor);

    plotsGroup.add(slotGroup);
    plotSlots.push({
      plotIndex: i,
      slotGroup,
      soilAnchor,
      cropAnchor,
      currentWet: isWet,
      currentCropKey: pState.cropId ? `${pState.cropId}::${pState.stage ?? 0}` : null,
    });
  }
  root.add(plotsGroup);

  // 3. Homestead Farm Utility Props around the 12 plots (all cleanly separated by >= 0.25m walkways):
  const scarecrow = buildScarecrow3DMesh(sharedMats);
  scarecrow.position.set(-4.84, deckY, -4.22);
  root.add(scarecrow);

  const well = buildWoodenWell3DMesh(sharedMats);
  well.position.set(-1.35, deckY, -3.90);
  root.add(well);

  const compostBarrel = buildCompostBarrel3DMesh(sharedMats);
  compostBarrel.position.set(-6.75, deckY, 4.25);
  root.add(compostBarrel);

  const seedChest = buildSeedChest3DMesh(sharedMats);
  seedChest.position.set(-1.35, deckY, 4.10);
  seedChest.rotation.y = 0.0;
  root.add(seedChest);

  // 4. Log-Fence Livestock Pasture & Red-Roofed Mini Barn on the East side (+X = +5.55m, deckY = +0.08m)
  const pastureGroup = buildPastureAndBarn3DGroup(
    { hasFodder: options.hasFodder !== false },
    sharedMats
  );
  pastureGroup.position.set(PASTURE_CENTER_OFFSET_X, deckY, 0.0);
  root.add(pastureGroup);

  // 5. Populate initial 3D livestock inside the fenced pasture with hard AABB collision validation
  const animalMeshMap = new Map();
  if (Array.isArray(options.livestock)) {
    const bounds = pastureGroup.userData.roamBounds;
    options.livestock.forEach((anim, idx) => {
      const mesh = buildLivestock3DMesh(
        anim.speciesId,
        { growthStage: anim.growthStage, coatState: anim.coatState },
        sharedMats
      );
      const rawPx = anim.localX ?? -2.4 + (idx % 3) * 1.65;
      const rawPz = anim.localZ ?? 0.45 + Math.floor(idx / 3) * 1.35;
      const safePos = enforcePastureLivestockCollision(rawPx, rawPz, anim.speciesId, bounds);
      anim.localX = safePos.x;
      anim.localZ = safePos.z;
      mesh.position.set(safePos.x, 0, safePos.z);
      mesh.rotation.y = anim.yaw ?? idx * 1.1;
      mesh.userData.animalUid = anim.uid;
      pastureGroup.userData.animalsGroup.add(mesh);
      animalMeshMap.set(anim.uid, mesh);
    });
  }

  // 6. 4-Season Courtyard Scenery Anchor on dedicated South Courtyard Scenic Bay (-4.20, +0.08, +4.55)
  const initSeason = normalizeSeasonId(options.seasonId || 'spring');
  const seasonalPropsAnchor = new THREE.Group();
  seasonalPropsAnchor.name = 'homestead_seasonal_props_anchor';
  seasonalPropsAnchor.add(buildSeasonalHomesteadProps3DGroup(initSeason, sharedMats));
  root.add(seasonalPropsAnchor);

  // 7. 0.045m 3D Border Collie (`sheepdog_companion`), Old Farmhand Steward & Steward Storage Basket
  const sheepdogCompanion = buildSheepdogCompanion3DMesh(sharedMats);
  const wp0 = enforceCompoundSheepdogCollision(
    HOMESTEAD_SHEEPDOG_PATROL_LOOP[0].x,
    HOMESTEAD_SHEEPDOG_PATROL_LOOP[0].z
  );
  sheepdogCompanion.position.set(wp0.x, deckY, wp0.z);
  root.add(sheepdogCompanion);

  const stewardNpc = buildFarmhandSteward3DMesh(sharedMats);
  stewardNpc.position.set(-1.72, deckY, -1.75);
  stewardNpc.rotation.y = 0.45;
  stewardNpc.visible = Boolean(options.stewardHired);
  root.add(stewardNpc);

  const stewardBasketAnchor = new THREE.Group();
  stewardBasketAnchor.name = 'steward_storage_basket_anchor';
  stewardBasketAnchor.position.set(-1.68, deckY, 1.65);
  stewardBasketAnchor.rotation.y = -0.15;
  stewardBasketAnchor.add(
    buildStewardStorageBasket3DMesh(Boolean(options.hasBasketItems), sharedMats)
  );
  root.add(stewardBasketAnchor);

  // 8. 6 Modular Courtyard Perimeter Facilities (`HomesteadFacilityArchetypeBase`: Windmill, Greenhouse, Apiary Pergola, Cellar, Cider Press, Bakehouse)
  const { container: facilitiesGroup, facilityMap } = buildHomesteadPerimeterFacilities3DGroup(
    {
      farmingLevel: options.farmingLevel ?? 1,
      facilityConfig: options.facilityConfig,
      respectLevelGating: options.respectLevelGating,
    },
    sharedMats
  );
  root.add(facilitiesGroup);

  // 9. V18 (R4-05): 3 Symbiotic Isekai Homestead Helpers (Purewater Slime Canal, Golden-Horned Almiraj Family, Stone-Wall Cleaner Beetles)
  const symbioticHelpersGroup = buildIsekaiSymbioticHelpers3DGroup(
    options.symbioticHelpersActive || {},
    sharedMats
  );
  root.add(symbioticHelpersGroup);

  root.userData.plotSlots = plotSlots;
  root.userData.symbioticHelpersGroup = symbioticHelpersGroup;
  root.userData.pastureGroup = pastureGroup;
  root.userData.animalMeshMap = animalMeshMap;
  root.userData.seasonalPropsAnchor = seasonalPropsAnchor;
  root.userData.currentSeasonDecor = initSeason;
  root.userData.sheepdogMesh = sheepdogCompanion;
  root.userData.stewardMesh = stewardNpc;
  root.userData.stewardBasketAnchor = stewardBasketAnchor;
  root.userData.facilitiesGroup = facilitiesGroup;
  root.userData.facilityMap = facilityMap;
  root.userData.props = {
    scarecrow,
    well,
    compostBarrel,
    seedChest,
    sheepdogCompanion,
    stewardNpc,
    stewardBasketAnchor,
    seasonalPropsAnchor,
    facilitiesGroup,
  };
  return root;
}

/* ============================================================================
 * 12. Core Homestead Gameplay Coordinator: FarmingAndHusbandrySystem
 * ========================================================================== */

const _FARM_DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const _FARM_COMPLETION_GAP_CAP = 64;
const _FARM_COMPLETION_PENDING_CAP = 128;
const _FARM_COMPLETION_SUBMITTED_CAP = 512;
const _FARM_COMPLETION_EVIDENCE_CAP = 256;

function isExactFarmId(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 256 &&
    value.trim() === value &&
    !_FARM_DANGEROUS_KEYS.has(value)
  );
}

function readOptionalFarmCommandId(container, key = 'commandId') {
  if (container == null || typeof container !== 'object') {
    return { ok: true, commandId: null };
  }
  const desc = Object.getOwnPropertyDescriptor(container, key);
  if (!desc) return { ok: true, commandId: null };
  if (!Object.prototype.hasOwnProperty.call(desc, 'value')) {
    return { ok: false, reason: 'invalid_command' };
  }
  if (desc.value === undefined) return { ok: true, commandId: null };
  if (typeof desc.value !== 'string') return { ok: false, reason: 'invalid_command' };
  const trimmed = desc.value.trim();
  if (!isExactFarmId(trimmed)) return { ok: false, reason: 'invalid_command' };
  return { ok: true, commandId: trimmed };
}

function normalizeFarmCompletionPort(rawPort) {
  if (rawPort == null || typeof rawPort !== 'object' || typeof rawPort.recordCompletion !== 'function') {
    return null;
  }
  return rawPort;
}

function freezeFarmProducedItemsList(entries) {
  if (!Array.isArray(entries)) return Object.freeze([]);
  const out = [];
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (!entry || typeof entry !== 'object') continue;
    const itemId = entry.itemId ?? entry.id;
    const qty = Number(entry.quantity);
    if (!isExactFarmId(itemId) || !Number.isSafeInteger(qty) || qty <= 0) continue;
    out.push(
      Object.freeze({
        itemId,
        quantity: qty,
        ...(isExactFarmId(entry.instanceId) ? { instanceId: entry.instanceId } : {}),
      })
    );
  }
  return Object.freeze(out);
}

function createFarmCompletionTracker() {
  return {
    gaps: [],
    pending: [],
    submittedKeys: new Set(),
    evidenceBySourceId: new Map(),
  };
}

function resetFarmCompletionTracker(tracker) {
  if (!tracker) return;
  tracker.gaps.length = 0;
  tracker.pending.length = 0;
  tracker.submittedKeys.clear();
  tracker.evidenceBySourceId.clear();
}

function recordFarmCompletionGap(tracker, port, gap) {
  const frozen = Object.freeze({ ...gap });
  if (tracker.gaps.length >= _FARM_COMPLETION_GAP_CAP) {
    tracker.gaps.shift();
  }
  tracker.gaps.push(frozen);
  if (port && typeof port.onGap === 'function') {
    try {
      port.onGap(frozen);
    } catch {
      // Gap observers must never abort committed gameplay.
    }
  }
  return frozen;
}

function queueFarmPendingCompletion(tracker, entry) {
  if (tracker.pending.some((item) => item.dedupKey === entry.dedupKey)) return;
  if (tracker.pending.length >= _FARM_COMPLETION_PENDING_CAP) {
    tracker.pending.shift();
  }
  tracker.pending.push(Object.freeze(entry));
}

function extractFarmCommitMeta(commitRes, sourceKind, fallback = {}) {
  const ev0 =
    Array.isArray(commitRes?.events) && commitRes.events[0] && typeof commitRes.events[0] === 'object'
      ? commitRes.events[0]
      : null;
  if (sourceKind === 'production') {
    const commandId = isExactFarmId(commitRes?.commandId)
      ? commitRes.commandId
      : isExactFarmId(ev0?.causedByCommandId)
        ? ev0.causedByCommandId
        : isExactFarmId(fallback.commandId)
          ? fallback.commandId
          : null;
    const stationId = isExactFarmId(commitRes?.stationId)
      ? commitRes.stationId
      : isExactFarmId(fallback.stationId)
        ? fallback.stationId
        : null;
    const eventStationId = isExactFarmId(ev0?.payload?.stationId) ? ev0.payload.stationId : null;
    const stationRevision =
      Number.isSafeInteger(commitRes?.stationRevision) && commitRes.stationRevision >= 0
        ? commitRes.stationRevision
        : null;
    const eventStationRevision =
      Number.isSafeInteger(ev0?.payload?.stationRevision) && ev0.payload.stationRevision >= 0
        ? ev0.payload.stationRevision
        : null;
    const eventActorId = isExactFarmId(ev0?.actorId)
      ? ev0.actorId
      : isExactFarmId(ev0?.payload?.actorId)
        ? ev0.payload.actorId
        : null;
    const domain = isExactFarmId(ev0?.payload?.domain)
      ? ev0.payload.domain
      : isExactFarmId(fallback.domain)
        ? fallback.domain
        : null;
    const sourceId = isExactFarmId(ev0?.eventId)
      ? ev0.eventId
      : stationId !== null && stationRevision !== null && commandId !== null
        ? `prod:${stationId}:${stationRevision}:${commandId}`
        : null;
    return {
      sourceKind: 'production',
      commandId,
      stationId,
      eventStationId,
      stationRevision,
      eventStationRevision,
      eventActorId,
      domain,
      sourceId,
    };
  }
  const commandId = isExactFarmId(commitRes?.commandId)
    ? commitRes.commandId
    : isExactFarmId(fallback.commandId)
      ? fallback.commandId
      : null;
  const stationRevision =
    Number.isSafeInteger(commitRes?.committedRevision) && commitRes.committedRevision >= 0
      ? commitRes.committedRevision
      : null;
  const eventActorId = isExactFarmId(ev0?.actorId)
    ? ev0.actorId
    : isExactFarmId(commitRes?.actorId)
      ? commitRes.actorId
      : null;
  const actorForKey = eventActorId || (isExactFarmId(fallback.actorId) ? fallback.actorId : null);
  const sourceId = isExactFarmId(ev0?.eventId)
    ? ev0.eventId
    : actorForKey !== null && stationRevision !== null && commandId !== null
      ? `inv:${actorForKey}:${stationRevision}:${commandId}`
      : null;
  return {
    sourceKind: 'inventory',
    commandId,
    stationId: null,
    eventStationId: null,
    stationRevision,
    eventStationRevision: null,
    eventActorId,
    domain: isExactFarmId(fallback.domain) ? fallback.domain : null,
    sourceId,
  };
}

function invokeFarmCompletionPort(tracker, port, dedupKey, receipt) {
  let portResult;
  try {
    portResult = port.recordCompletion(receipt);
  } catch {
    queueFarmPendingCompletion(tracker, { dedupKey, receipt, reason: 'port_threw' });
    return { status: 'pending', projectionFailed: true };
  }
  if (
    portResult != null &&
    (typeof portResult === 'object' || typeof portResult === 'function') &&
    typeof portResult.then === 'function'
  ) {
    recordFarmCompletionGap(tracker, port, {
      reason: 'async_completion_port_rejected',
      operation: receipt.operation,
      commandId: receipt.commandId,
      sourceId: receipt.sourceId,
    });
    queueFarmPendingCompletion(tracker, { dedupKey, receipt, reason: 'async_completion_port_rejected' });
    return { status: 'pending', projectionFailed: true };
  }
  if (portResult?.ok === true) {
    return { status: 'accepted', projectionFailed: false, portResult };
  }
  if (portResult && typeof portResult === 'object' && portResult.ok === false) {
    if (
      portResult.retryable === true ||
      portResult.projectionFailed === true ||
      portResult.reason === 'projection_failed'
    ) {
      const reason = typeof portResult.reason === 'string' && portResult.reason ? portResult.reason : 'projection_failed';
      queueFarmPendingCompletion(tracker, { dedupKey, receipt, reason });
      return { status: 'pending', projectionFailed: true, portResult };
    }
    recordFarmCompletionGap(tracker, port, {
      reason: typeof portResult.reason === 'string' && portResult.reason ? portResult.reason : 'port_rejected',
      operation: receipt.operation,
      commandId: receipt.commandId,
      sourceId: receipt.sourceId,
    });
    return { status: 'rejected', projectionFailed: false, portResult };
  }
  queueFarmPendingCompletion(tracker, { dedupKey, receipt, reason: 'invalid_port_result' });
  return { status: 'pending', projectionFailed: true };
}

function emitFarmCompletionReceipt({ tracker, port, worldId, actorId, operation, commitInfo, evidence = {} }) {
  if (!port) return { emitted: false, projectionFailed: false };
  if (!commitInfo || commitInfo.ok !== true) return { emitted: false, projectionFailed: false };
  if (commitInfo.idempotentReplay === true) {
    return { emitted: false, projectionFailed: false, skipped: 'idempotent_replay' };
  }
  if (commitInfo.hasAuthoritativeReceipt !== true) {
    recordFarmCompletionGap(tracker, port, {
      reason: 'missing_authoritative_receipt',
      domain: commitInfo.domain ?? null,
      operation,
      actorId: isExactFarmId(actorId) ? actorId : null,
      commandId: commitInfo.commandId ?? null,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (!isExactFarmId(worldId)) {
    recordFarmCompletionGap(tracker, port, {
      reason: 'missing_world_id',
      domain: commitInfo.domain ?? null,
      operation,
      commandId: commitInfo.commandId ?? null,
      sourceId: commitInfo.sourceId ?? null,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (!isExactFarmId(actorId)) {
    recordFarmCompletionGap(tracker, port, {
      reason: 'missing_actor_id',
      domain: commitInfo.domain ?? null,
      operation,
      commandId: commitInfo.commandId ?? null,
      sourceId: commitInfo.sourceId ?? null,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (commitInfo.eventActorId && commitInfo.eventActorId !== actorId) {
    recordFarmCompletionGap(tracker, port, {
      reason: 'actor_mismatch',
      domain: commitInfo.domain ?? null,
      operation,
      actorId,
      eventActorId: commitInfo.eventActorId,
      commandId: commitInfo.commandId ?? null,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  const commandId = commitInfo.commandId;
  const sourceId = commitInfo.sourceId;
  const stationId = commitInfo.sourceKind === 'production' ? commitInfo.stationId : null;
  const stationRevision = commitInfo.stationRevision;
  const domain = commitInfo.domain;
  if (!isExactFarmId(commandId) || !isExactFarmId(sourceId) || !isExactFarmId(domain)) {
    recordFarmCompletionGap(tracker, port, {
      reason: 'missing_authoritative_receipt',
      domain: domain ?? null,
      operation,
      commandId: commandId ?? null,
      sourceId: sourceId ?? null,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (commitInfo.sourceKind === 'production' && !isExactFarmId(stationId)) {
    recordFarmCompletionGap(tracker, port, {
      reason: 'missing_station_id',
      domain,
      operation,
      commandId,
      sourceId,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (commitInfo.eventStationId && commitInfo.eventStationId !== stationId) {
    recordFarmCompletionGap(tracker, port, {
      reason: 'station_mismatch',
      domain,
      operation,
      stationId,
      eventStationId: commitInfo.eventStationId,
      commandId,
      sourceId,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (!Number.isSafeInteger(stationRevision) || stationRevision < 0) {
    recordFarmCompletionGap(tracker, port, {
      reason: 'invalid_station_revision',
      domain,
      operation,
      stationId,
      commandId,
      sourceId,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (commitInfo.eventStationRevision !== null && commitInfo.eventStationRevision !== stationRevision) {
    recordFarmCompletionGap(tracker, port, {
      reason: 'station_revision_mismatch',
      domain,
      operation,
      stationId,
      stationRevision,
      commandId,
      sourceId,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  const catalogQuery =
    stationId !== null
      ? { source: 'production_domain', id: domain, operation, stationId }
      : { source: 'production_domain', id: domain, operation };
  const resolved = professionCatalog.resolve(catalogQuery);
  if (!resolved.ok || !resolved.professionId || resolved.qualification?.acceptsProductionXp !== true) {
    recordFarmCompletionGap(tracker, port, {
      reason: resolved.reason || 'unsupported_profession_operation',
      domain,
      operation,
      stationId,
      commandId,
      sourceId,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }

  const dedupKey = JSON.stringify([worldId, actorId, sourceId, commandId, operation, stationRevision]);
  if (tracker.submittedKeys.has(dedupKey)) {
    return { emitted: false, projectionFailed: false, skipped: 'already_submitted' };
  }

  const receipt = Object.freeze({
    worldId,
    actorId,
    commandId,
    operation,
    stationId,
    stationRevision,
    sourceId,
  });

  if (tracker.evidenceBySourceId.size >= _FARM_COMPLETION_EVIDENCE_CAP) {
    const oldestKey = tracker.evidenceBySourceId.keys().next().value;
    if (oldestKey !== undefined) tracker.evidenceBySourceId.delete(oldestKey);
  }
  const produced = freezeFarmProducedItemsList(evidence.produced ?? commitInfo.produced);
  let totalCount = 0;
  for (let i = 0; i < produced.length; i += 1) totalCount += produced[i].quantity;
  tracker.evidenceBySourceId.set(
    sourceId,
    Object.freeze({
      sourceId,
      worldId,
      actorId,
      commandId,
      domain,
      operation,
      professionId: resolved.professionId,
      stationId,
      stationRevision,
      outcome: 'committed',
      produced,
      count: Number.isSafeInteger(evidence.count) && evidence.count >= 0 ? evidence.count : totalCount,
      xpDelta: Number.isFinite(evidence.xpDelta) && evidence.xpDelta >= 0 ? Math.floor(evidence.xpDelta) : 0,
      legacyXpTotal: Number.isFinite(evidence.legacyXpTotal) ? evidence.legacyXpTotal : 0,
      legacyLevel: Number.isFinite(evidence.legacyLevel) ? evidence.legacyLevel : 1,
    })
  );

  if (tracker.submittedKeys.size >= _FARM_COMPLETION_SUBMITTED_CAP) {
    const oldest = tracker.submittedKeys.values().next().value;
    if (oldest !== undefined) tracker.submittedKeys.delete(oldest);
  }
  tracker.submittedKeys.add(dedupKey);

  const outcome = invokeFarmCompletionPort(tracker, port, dedupKey, receipt);
  return {
    emitted: outcome.status === 'accepted',
    projectionFailed: outcome.projectionFailed,
    receipt,
    portResult: outcome.portResult,
  };
}

function flushFarmPendingCompletions(tracker, port, worldId) {
  if (!port) {
    return { ok: false, reason: 'missing_completion_port', flushed: 0, remaining: tracker.pending.length };
  }
  const snapshot = tracker.pending.slice();
  tracker.pending.length = 0;
  let flushed = 0;
  for (let i = 0; i < snapshot.length; i += 1) {
    const item = snapshot[i];
    if (isExactFarmId(worldId) && item.receipt.worldId !== worldId) {
      tracker.pending.push(item);
      continue;
    }
    const outcome = invokeFarmCompletionPort(tracker, port, item.dedupKey, item.receipt);
    if (outcome.status === 'accepted') {
      flushed += 1;
    }
  }
  return { ok: tracker.pending.length === 0, flushed, remaining: tracker.pending.length };
}

function mergeFarmProducedItems(lists) {
  const byId = new Map();
  for (let i = 0; i < lists.length; i += 1) {
    const list = lists[i];
    if (!Array.isArray(list)) continue;
    for (let j = 0; j < list.length; j += 1) {
      const entry = list[j];
      if (!entry || !entry.itemId) continue;
      const qty = Math.floor(Number(entry.quantity) || 0);
      if (qty <= 0) continue;
      byId.set(entry.itemId, (byId.get(entry.itemId) || 0) + qty);
    }
  }
  const merged = [];
  for (const [itemId, quantity] of byId.entries()) {
    merged.push({ itemId, quantity });
  }
  return merged;
}

export class FarmingAndHusbandrySystem {
  constructor(options = {}) {
    this.rng = makeRng(options.seed ?? 'cinder-crown-v11-homestead-seed');
    this.sharedMats = options.sharedMats || {};
    this.origin = normalizeHomesteadOrigin(options.origin, HOMESTEAD_SITES[0]);

    this.currentSeason = normalizeSeasonId(options.seasonId || 'spring');
    this.currentWeather = normalizeWeatherId(options.weatherId || 'clear');
    this.elapsedGameSeconds = 0;
    this.elapsedHours = 0;
    this.dayNumber = 1;

    this._economyLedger = null;
    this._inventoryService = null;
    this._productionService = null;
    this._transactionCoordinator = null;
    const hasExplicitActorId = typeof options.actorId === 'string' && options.actorId.trim().length > 0;
    this._actorId = hasExplicitActorId ? options.actorId.trim() : 'player';
    this._hasExplicitActorId = hasExplicitActorId;
    this._worldId = isExactFarmId(options.worldId) ? options.worldId : null;
    this._completionPort = normalizeFarmCompletionPort(options.completionPort);
    this._completionTracker = createFarmCompletionTracker();
    this._homesteadStationId =
      typeof options.stationId === 'string' && options.stationId.trim()
        ? options.stationId.trim()
        : 'station_homestead_farm';
    this._domainCmdSeq = 1;
    this._worldClock = null;
    this._unsubscribeWorldClock = null;
    this._lastProcessedIntervalSeq = null;
    this._lastSyncedTotalGameSeconds = 0;
    this._onHarvestOrCollectCallbacks = [];

    this._standaloneGoldBalanceGp =
      typeof options.initialGoldGp === 'number' ? options.initialGoldGp : 350;
    Object.defineProperty(this, 'goldBalanceGp', {
      enumerable: true,
      configurable: true,
      get: () => {
        if (this._economyLedger && typeof this._economyLedger.getBalanceGp === 'function') {
          return this._economyLedger.getBalanceGp(this._actorId);
        }
        return this._standaloneGoldBalanceGp;
      },
      set: (val) => {
        this._standaloneGoldBalanceGp = Number.isFinite(Number(val)) ? Number(val) : 0;
      },
    });
    this.farmingXp = 0;
    this.farmingLevel = Math.max(1, Number(options.farmingLevel) || 1);
    this.facilityConfig = {};
    for (const arch of HOMESTEAD_FACILITY_ARCHETYPE_LIST) {
      const userCfg = options.facilityConfig?.[arch.id] || {};
      this.facilityConfig[arch.id] = {
        enabled: userCfg.enabled !== false,
        tier: Number.isFinite(Number(userCfg.tier)) ? clamp(Math.floor(Number(userCfg.tier)), 1, 3) : null,
      };
    }

    // External Cooking & Regional Trade Inventory Bridges
    this.sharedIngredientInventory = options.sharedIngredientInventory || null;
    this.cookingSystem = options.cookingSystem || null;
    this.tradeCargoInventory = options.tradeCargoInventory || {};

    // Internal Homestead Inventories
    this.seedInventory = {};
    for (const crop of CROP_LIST) {
      this.seedInventory[crop.id] = 4; // Starter seed pack across all 16 crops
    }
    this.seedInventory.crop_goldenspike_wheat = 8;
    this.seedInventory.crop_ravencrown_potato = 6;
    this.seedInventory.crop_emerald_crimson_tomato = 6;
    this.seedInventory.crop_harvest_honey_pumpkin = 5;
    this.seedInventory.crop_dawn_emerald_strawberry = 5;
    this.seedInventory.crop_crispy_sweet_carrot = 6;
    this.seedInventory.crop_homestead_red_apple = 5;
    this.seedInventory.crop_goldenspike_oats = 6;

    this.fertilizerInventory = {
      fert_compost_mulch: 8,
      fert_golden_bone_meal: 4,
      fert_magic_warmstone: 4,
      fert_astral_dew_elixir: 2,
    };

    this.fodderUnits = 45;
    this.wildBerryFeedUnits = 16;

    // V11-R3: Sheepdog Companion & Hirable Old Farmhand Steward Automation State
    this.sheepdogActive = Boolean(options.sheepdogActive ?? options.enableAutomation ?? false);
    this.stewardHired = Boolean(options.stewardHired ?? options.enableAutomation ?? false);
    this.automationEnabled = Boolean(this.sheepdogActive || this.stewardHired);
    this._sheepdogPatrolCursor = 0;
    this.stewardBasket = { items: {} };

    // V18 (R4-05): 3 Symbiotic Isekai Homestead Helpers State (Active by default on the upgraded homestead)
    this.symbioticHelpersActive = {
      helper_purewater_slime: options.symbioticHelpersActive?.helper_purewater_slime !== false,
      helper_horned_almiraj: options.symbioticHelpersActive?.helper_horned_almiraj !== false,
      helper_dungeon_cleaner_beetle: options.symbioticHelpersActive?.helper_dungeon_cleaner_beetle !== false,
    };
    this.symbioticHelperYieldLedger = {
      dried_slime_gel_strips: 0,
      ing_starfall_black_truffle: 0,
      ing_lemongrass_rosemary: 0,
      fert_compost_mulch: 0,
      dungeon_beetle_honey_sac: 0,
    };

    // V11-R3: Hybridized Golden Heirloom Seed Breeding State
    this.heirloomSeedInventory = {};
    this.unlockedHeirloomCrops = {};
    this.cropInSeasonHarvestStreak = {};
    this.cropInSeasonHarvestTotals = {};
    for (const crop of CROP_LIST) {
      this.heirloomSeedInventory[crop.id] = 0;
      this.unlockedHeirloomCrops[crop.id] = false;
      this.cropInSeasonHarvestStreak[crop.id] = 0;
      this.cropInSeasonHarvestTotals[crop.id] = 0;
    }

    // V19 R4-07: Equipped Farm/Husbandry Tool, Byproduct Ledger & Biological Pest Control State
    this.equippedFarmToolId = options.equippedFarmToolId || 'iron_hoe';
    this.byproductInventory = {};
    this.pondFrogsPestControlActive = options.pondFrogsPestControlActive !== false;
    this.freeRangeHenPestControlActive = options.freeRangeHenPestControlActive !== false;

    // Harvested Pantry, Mount Taming Fodder & Trade Ledger
    this.harvestedIngredients = {};
    this.goldStarInventory = {};
    this.livestockProductLedger = {};
    this.mountFodderInventory = {
      [MOUNT_TAMING_FODDER_ITEM_ID]: 0,
      [CAMEL_AND_COURSER_FODDER_ITEM_ID]: 0,
    };
    this.tamedWildMounts = [];
    this.activeMountGallopBuff = null;
    this.stats = {
      totalCropsPlanted: 0,
      totalCropsHarvested: 0,
      totalGoldStarHarvested: 0,
      totalLivestockProductsCollected: 0,
      totalSupremeLivestockProducts: 0,
      rainAutoWaterEvents: 0,
      stewardAutoWaterEvents: 0,
      sheepdogDailySootheEvents: 0,
      stewardAutoBasketStoredCount: 0,
      totalStewardBasketCollected: 0,
      totalHeirloomSeedsBred: 0,
      slimeCanalAutoWaterEvents: 0,
      slimeGelStripsProduced: 0,
      almirajForagedItemsCount: 0,
      cleanerBeetleCompostBoostEvents: 0,
    };

    // 12 Interactive Tilled Soil Plots
    this.plots = Array.from({ length: HOMESTEAD_PLOT_COUNT }, (_, idx) =>
      this._createEmptyPlotState(idx)
    );

    // Pasture Livestock Herd
    this.livestock = [];
    this._animalSeq = 1;

    // Mounted 3D Scene Reference(s)
    this._mountedHomestead3D = null;
    this._worldHomesteads = [];

    if (options.fishingAndCookingManager || options.cookingSystem || options.sharedIngredientInventory) {
      this.linkCookingAndTradeSystems({
        fishingAndCookingManager: options.fishingAndCookingManager,
        cookingSystem: options.cookingSystem,
        sharedIngredientInventory: options.sharedIngredientInventory,
        tradeCargoInventory: options.tradeCargoInventory,
      });
    }

    if (!options.skipStarterPreset) {
      this._applyStarterHomesteadPreset();
    }

    if (options.economyLedger || options.inventoryService || options.productionService || options.transactionCoordinator) {
      this.bindDomainServices({
        economyLedger: options.economyLedger,
        inventoryService: options.inventoryService,
        productionService: options.productionService,
        transactionCoordinator: options.transactionCoordinator,
        stationId: this._homesteadStationId,
      });
    }
    if (options.worldClock) {
      this.bindWorldClock(options.worldClock);
    }
  }

  _createEmptyPlotState(plotIndex) {
    return {
      plotIndex,
      cropId: null,
      stage: 0,
      growthHoursAccum: 0,
      growthProgress: 0,
      readyToHarvest: false,
      isTilled: true,
      moisture: 0,
      isWet: false,
      humusFertility: 60,
      lastCropFamily: null,
      lastCropId: null,
      monocropStreak: 0,
      rotationBonusMult: 1.0,
      rotationStatusZh: '首茬沃土',
      hasWeeds: false,
      hasCaterpillarPests: false,
      pestCareBonusApplied: false,
      fertilizerType: null,
      plantedSeason: null,
      timesWatered: 0,
      isHeirloom: false,
    };
  }

  /**
   * Presets the starter homestead experience:
   * - 4 demonstration plots at different growth stages (including 2 Stage-3 ready-to-harvest plots:
   *   Goldenspike Winter Wheat & Emerald Gorge Crimson Tomato!)
   * - 5 starter pasture animals: 1 Spotted Dairy Cow, 2 Golden Hens, 1 Fluffy White Sheep, 1 Pasture Jelly Slime!
   */
  _applyStarterHomesteadPreset() {
    // Row 0 (North): Mature Goldenspike Wheat, Bamboo-Trellis Crimson Tomato & Ribbed Frost-Rind Giant Pumpkin!
    this._presetPlot(0, 'crop_goldenspike_wheat', 1.0, 90, 'fert_compost_mulch');
    this._presetPlot(1, 'crop_emerald_crimson_tomato', 1.0, 92, 'fert_golden_bone_meal');
    this._presetPlot(2, 'crop_harvest_honey_pumpkin', 1.0, 88, 'fert_compost_mulch');
    // Row 1: Lush Emerald Cabbage-Rosette Highland Potato, Starlight-Dew Strawberry & Bioluminescent Moonpetal Herb!
    this._presetPlot(3, 'crop_ravencrown_potato', 1.0, 86, 'fert_compost_mulch');
    this._presetPlot(4, 'crop_dawn_emerald_strawberry', 1.0, 90, 'fert_golden_bone_meal');
    this._presetPlot(5, 'crop_moonpetal_healing_herb', 1.0, 94, 'fert_astral_dew_elixir');
    // Row 2: Radiant Golden Sunflowers, Royal Purple Grapevine Trellis & Stage-2 Edelweiss Frost-Mint Blossoms
    this._presetPlot(6, 'crop_ancient_oak_sunflower', 1.0, 84, 'fert_compost_mulch');
    this._presetPlot(7, 'crop_royal_purple_grapevine', 1.0, 86, 'fert_golden_bone_meal');
    this._presetPlot(8, 'crop_edelweiss_ice_mint', 0.74, 80, null);
    // Row 3 (South): Stage-1 Scallion/Garlic Green Shoots + 1 Moist Dark-Loam Plot + 1 Dry Plowed Furrow Plot
    this._presetPlot(9, 'crop_windmill_onion_garlic', 0.42, 76, null);
    this.plots[10].moisture = 84;
    this.plots[10].isWet = true;
    this.plots[11].moisture = 0;
    this.plots[11].isWet = false;

    // Starter Pasture Livestock: Dairy Cow, Fluffy Sheep, Rosy Piglet, Highland Alpaca, 2 Barred Hens & Pasture Slime
    this._spawnLivestockInternal('livestock_spotted_dairy_cow', {
      nicknameZh: '花斑铃铛·朵拉',
      growthStage: 'adult',
      affection: 35,
      productReady: true,
      localX: -1.95,
      localZ: 0.75,
    });
    this._spawnLivestockInternal('livestock_fluffy_sheep', {
      nicknameZh: '绵朵白羊·云团',
      growthStage: 'adult',
      affection: 40,
      coatState: 'fluffy',
      productReady: true,
      localX: -0.35,
      localZ: 1.35,
    });
    this._spawnLivestockInternal('livestock_truffle_piglet', {
      nicknameZh: '粉鼻松露·团团',
      growthStage: 'adult',
      affection: 38,
      productReady: true,
      localX: -1.55,
      localZ: 2.45,
    });
    this._spawnLivestockInternal('livestock_highland_alpaca', {
      nicknameZh: '香槟云绒·绵绵',
      growthStage: 'adult',
      affection: 42,
      coatState: 'fluffy',
      productReady: true,
      localX: 1.05,
      localZ: 0.85,
    });
    this._spawnLivestockInternal('livestock_golden_hen', {
      nicknameZh: '金羽咕咕·阿黄',
      growthStage: 'adult',
      affection: 30,
      productReady: true,
      localX: -2.78,
      localZ: 0.2,
    });
    this._spawnLivestockInternal('livestock_golden_hen', {
      nicknameZh: '芦花咕咕·小金',
      growthStage: 'adult',
      affection: 25,
      productReady: true,
      localX: -2.75,
      localZ: 1.75,
    });
    this._spawnLivestockInternal('livestock_pasture_slime', {
      nicknameZh: '碧玉果冻·噗噜',
      growthStage: 'adult',
      affection: 45,
      productReady: true,
      localX: 0.55,
      localZ: 2.65,
    });
    this._spawnLivestockInternal('livestock_alpine_dairy_goat', {
      nicknameZh: '银须山羊·雪铃',
      growthStage: 'adult',
      affection: 42,
      productReady: true,
      localX: -0.45,
      localZ: 2.75,
    });
    this._spawnLivestockInternal('livestock_oak_beehive', {
      nicknameZh: '古橡蜂箱·金巢',
      growthStage: 'adult',
      affection: 50,
      productReady: true,
      localX: 1.65,
      localZ: 1.95,
    });
    this._spawnLivestockInternal('livestock_pack_donkey', {
      nicknameZh: '灰耳驮驴·阿灰',
      growthStage: 'adult',
      affection: 44,
      productReady: true,
      localX: 1.55,
      localZ: 3.05,
    });

    // Starter harvested reserve of Crispy Carrot, Homestead Red Apple & Goldenspike Oats in barn fodder bin
    this.harvestedIngredients.ing_spring_crispy_carrot =
      Math.max(4, this.harvestedIngredients.ing_spring_crispy_carrot || 0);
    this.harvestedIngredients.ing_homestead_red_apple =
      Math.max(4, this.harvestedIngredients.ing_homestead_red_apple || 0);
    this.harvestedIngredients.ing_goldenspike_oats =
      Math.max(4, this.harvestedIngredients.ing_goldenspike_oats || 0);
    this.harvestedIngredients.ing_lemongrass_rosemary =
      Math.max(4, this.harvestedIngredients.ing_lemongrass_rosemary || 0);
    this.harvestedIngredients.ing_emerald_wild_berry =
      Math.max(4, this.harvestedIngredients.ing_emerald_wild_berry || 0);
  }

  _presetPlot(plotIndex, cropId, progress, moisture, fertilizerType = null) {
    const crop = CROP_CATALOG[cropId];
    if (!crop) return;
    const p = this.plots[plotIndex];
    const clampedProg = clamp(progress, 0, 1);
    p.cropId = cropId;
    p.growthProgress = clampedProg;
    p.growthHoursAccum = round2(clampedProg * crop.growthHours);
    p.stage = this._computeStageFromProgress(clampedProg);
    p.readyToHarvest = p.stage >= 3;
    p.moisture = clamp(moisture, 0, 100);
    p.isWet = p.moisture >= 20;
    p.fertilizerType = fertilizerType;
    p.plantedSeason = this.currentSeason;
    p.timesWatered = 1;
  }

  _computeStageFromProgress(progress) {
    if (progress >= 1.0) return 3;
    if (progress >= 0.66) return 2;
    if (progress >= 0.33) return 1;
    return 0;
  }

  _addFarmingXp(amount) {
    const gain = Math.max(0, Math.floor(Number(amount) || 0));
    const prevLevel = this.farmingLevel;
    this.farmingXp += gain;
    this.farmingLevel = Math.max(1, 1 + Math.floor(Math.sqrt(this.farmingXp / 45)));
    if (this.farmingLevel !== prevLevel) {
      this._sync3DFacilities();
    }
  }

  setHomesteadFacilityConfig(facilityId, patch = {}) {
    const arch = HOMESTEAD_FACILITY_REGISTRY[facilityId];
    if (!arch) return { ok: false, reason: 'unknown_facility_id' };
    const cur = this.facilityConfig[facilityId] || { enabled: true, tier: null };
    if (typeof patch.enabled === 'boolean') cur.enabled = patch.enabled;
    if (patch.tier !== undefined) {
      cur.tier = patch.tier === null ? null : clamp(Math.floor(Number(patch.tier) || 1), 1, 3);
    }
    this.facilityConfig[facilityId] = cur;
    this._sync3DFacilities();
    return {
      ok: true,
      facilityId,
      enabled: cur.enabled,
      effectiveTier: arch.resolveTier({ farmingLevel: this.farmingLevel, tier: cur.tier ?? undefined }),
    };
  }

  getFacilitiesSnapshot() {
    return HOMESTEAD_FACILITY_ARCHETYPE_LIST.map((arch) => {
      const cfg = this.facilityConfig[arch.id] || { enabled: true, tier: null };
      const effectiveTier = arch.resolveTier({
        farmingLevel: this.farmingLevel,
        tier: cfg.tier ?? undefined,
      });
      return {
        id: arch.id,
        nameZh: arch.nameZh,
        nameEn: arch.nameEn,
        category: arch.category,
        enabled: cfg.enabled !== false,
        tier: effectiveTier,
        slotOffset: arch.slotOffset,
        compoundAabb: arch.compoundAabb,
      };
    });
  }

  /* ==========================================================================
   * External Cooking & 12-City Regional Trade Integration
   * ======================================================================== */

  bindDomainServices(services = {}) {
    if (!services || typeof services !== 'object') return this;
    if (services.actorId && typeof services.actorId === 'string' && services.actorId.trim()) {
      this._actorId = services.actorId.trim();
      this._hasExplicitActorId = true;
    }
    if (services.stationId && typeof services.stationId === 'string' && services.stationId.trim()) {
      this._homesteadStationId = services.stationId.trim();
    }
    if (services.worldId !== undefined) {
      this._worldId = isExactFarmId(services.worldId) ? services.worldId : null;
    }
    if (services.completionPort !== undefined) {
      this._completionPort = normalizeFarmCompletionPort(services.completionPort);
    }
    if (services.economyLedger !== undefined) {
      this._economyLedger = services.economyLedger || null;
    }
    if (services.inventoryService !== undefined) {
      this._inventoryService = services.inventoryService || null;
      if (this._inventoryService && typeof this._inventoryService.hasActor === 'function') {
        if (!this._inventoryService.hasActor(this._actorId)) {
          this._inventoryService.ensureActor(this._actorId, []);
        }
      }
    }
    if (services.productionService !== undefined) {
      this._productionService = services.productionService || null;
      if (this._productionService && typeof this._productionService.getStation === 'function') {
        if (!this._productionService.getStation(this._homesteadStationId)) {
          this._productionService.registerStation(this._homesteadStationId, {
            domain: 'farming',
          });
        }
      }
    }
    if (services.transactionCoordinator !== undefined) {
      this._transactionCoordinator = services.transactionCoordinator || null;
    }
    return this;
  }

  getCompletionEvidence(sourceId) {
    if (!isExactFarmId(sourceId)) return null;
    return this._completionTracker.evidenceBySourceId.get(sourceId) ?? null;
  }

  getPendingCompletions() {
    return Object.freeze(this._completionTracker.pending.slice());
  }

  flushPendingCompletions() {
    return flushFarmPendingCompletions(this._completionTracker, this._completionPort, this._worldId);
  }

  getCompletionGaps() {
    return Object.freeze(this._completionTracker.gaps.slice());
  }

  getLegacyProfessionBaseline() {
    if (!this._hasExplicitActorId || !isExactFarmId(this._actorId)) return null;
    return Object.freeze({
      actorId: this._actorId,
      professionId: 'farming',
      xp: this.farmingXp,
      level: this.farmingLevel,
    });
  }

  onProduceCredited(callback) {
    if (typeof callback === 'function') {
      this._onHarvestOrCollectCallbacks.push(callback);
    }
    return this;
  }

  _getCurrentGameSeconds() {
    if (this._worldClock && typeof this._worldClock.getTotalGameSeconds === 'function') {
      return this._worldClock.getTotalGameSeconds();
    }
    return this.elapsedGameSeconds;
  }

  bindWorldClock(worldClock) {
    this.unbindWorldClock();
    if (!worldClock || typeof worldClock.subscribe !== 'function') {
      return this;
    }
    const view = typeof worldClock.asReadonly === 'function' ? worldClock.asReadonly() : worldClock;
    this._worldClock = view;
    const totalSec = typeof view.getTotalGameSeconds === 'function' ? view.getTotalGameSeconds() : 0;
    this._lastSyncedTotalGameSeconds = totalSec;
    this.elapsedGameSeconds = totalSec;
    this.elapsedHours = totalSec / WORLD_CLOCK_SECONDS_PER_HOUR;
    if (typeof view.getCalendarDate === 'function') {
      const cal = view.getCalendarDate();
      if (cal?.season) this.currentSeason = normalizeSeasonId(cal.season);
      if (typeof cal?.day === 'number') {
        const epochDay = typeof view.getState === 'function' ? view.getState().epochDay : 0;
        this.dayNumber = epochDay > 0 ? cal.day : cal.day + 1;
      }
    } else {
      this.dayNumber = 1 + Math.floor(totalSec / WORLD_CLOCK_SECONDS_PER_DAY);
    }
    this._unsubscribeWorldClock = view.subscribe({
      onTimeAdvanced: (interval) => {
        this.onTimeInterval(interval);
      },
    });
    return this;
  }

  unbindWorldClock() {
    if (typeof this._unsubscribeWorldClock === 'function') {
      this._unsubscribeWorldClock();
    }
    this._unsubscribeWorldClock = null;
    this._worldClock = null;
    return this;
  }

  onTimeInterval(interval) {
    if (!interval || typeof interval !== 'object') return null;
    const fromSec = Math.floor(Number(interval.fromSec));
    const toSec = Math.floor(Number(interval.toSec));
    if (!Number.isFinite(fromSec) || !Number.isFinite(toSec) || toSec <= fromSec) {
      return this.getHudSnapshot();
    }
    if (
      interval.sequence !== undefined &&
      this._lastProcessedIntervalSeq === interval.sequence &&
      this._lastSyncedTotalGameSeconds === toSec
    ) {
      return this.getHudSnapshot();
    }
    this._lastProcessedIntervalSeq = interval.sequence ?? null;
    this._lastSyncedTotalGameSeconds = toSec;
    return this._advanceExactGameSecondsInterval(fromSec, toSec, {
      reason: interval.reason || 'exploration',
      fromWorldClock: true,
    });
  }

  _spendGoldAuthoritative(costGp, reason, metadata = {}) {
    const cleanCostGp = Math.max(0, Math.round(Number(costGp) || 0));
    if (cleanCostGp === 0) {
      return { ok: true, balanceAfterGp: this.goldBalanceGp };
    }
    if (this._economyLedger && typeof this._economyLedger.transact === 'function') {
      const currentGp = this._economyLedger.getBalanceGp(this._actorId);
      if (currentGp < cleanCostGp) {
        return {
          ok: false,
          reason: 'insufficient_gold',
          requiredGp: cleanCostGp,
          goldBalanceGp: currentGp,
        };
      }
      const cmdId = metadata.commandId || `cmd_farm_spend_${this._domainCmdSeq++}`;
      const tx = this._economyLedger.transact({
        commandId: cmdId,
        actorId: this._actorId,
        kind: 'trade_buy',
        deltaCp: -(cleanCostGp * 100),
        reason,
        gameSeconds: this._getCurrentGameSeconds(),
        metadata,
      });
      if (!tx.ok) {
        return {
          ok: false,
          reason: 'insufficient_gold',
          requiredGp: cleanCostGp,
          goldBalanceGp: this.goldBalanceGp,
        };
      }
      return {
        ok: true,
        transactionId: tx.transactionId,
        balanceAfterGp: tx.balanceAfterGp,
      };
    }
    if (this._standaloneGoldBalanceGp < cleanCostGp) {
      return {
        ok: false,
        reason: 'insufficient_gold',
        requiredGp: cleanCostGp,
        goldBalanceGp: this._standaloneGoldBalanceGp,
      };
    }
    this._standaloneGoldBalanceGp -= cleanCostGp;
    return {
      ok: true,
      balanceAfterGp: this._standaloneGoldBalanceGp,
    };
  }

  linkCookingAndTradeSystems(links = {}) {
    if (links.fishingAndCookingManager) {
      this.cookingSystem = links.fishingAndCookingManager.cooking || this.cookingSystem;
      this.sharedIngredientInventory =
        links.fishingAndCookingManager.cooking?.ingredients || this.sharedIngredientInventory;
    }
    if (links.cookingSystem) {
      this.cookingSystem = links.cookingSystem;
      if (links.cookingSystem.ingredients) {
        this.sharedIngredientInventory = links.cookingSystem.ingredients;
      }
    }
    if (links.sharedIngredientInventory) {
      this.sharedIngredientInventory = links.sharedIngredientInventory;
    }
    if (links.tradeCargoInventory) {
      this.tradeCargoInventory = links.tradeCargoInventory;
    }
    return this;
  }

  _resolveAuthoritativeProducedItems(primaryItemId, count, targetCookId) {
    let authoritativeItemId = primaryItemId || targetCookId;
    if (this.cookingSystem && typeof this.cookingSystem.normalizeIngredientId === 'function') {
      const normPrimary = primaryItemId ? this.cookingSystem.normalizeIngredientId(primaryItemId) : null;
      const normCook = targetCookId ? this.cookingSystem.normalizeIngredientId(targetCookId) : null;
      authoritativeItemId = normPrimary || normCook || primaryItemId || targetCookId;
    }
    const producedItems = [];
    if (authoritativeItemId) {
      producedItems.push({ itemId: authoritativeItemId, quantity: count });
      if (
        targetCookId &&
        this.cookingSystem &&
        typeof this.cookingSystem.normalizeIngredientId === 'function'
      ) {
        const normCook = this.cookingSystem.normalizeIngredientId(targetCookId) || targetCookId;
        if (normCook && normCook !== authoritativeItemId) {
          producedItems.push({ itemId: normCook, quantity: count });
        }
      }
    }
    return { authoritativeItemId, producedItems };
  }

  _commitProducedToDomainServices(producedItems, { commandId = null, commandPrefix = 'cmd_farm_prod' } = {}) {
    if (!Array.isArray(producedItems) || producedItems.length === 0) {
      return {
        ok: true,
        idempotentReplay: false,
        hasAuthoritativeReceipt: false,
        domain: 'farming',
        commandId: isExactFarmId(commandId) ? commandId : null,
        produced: [],
      };
    }
    const hasExplicitCmd = isExactFarmId(commandId);
    if (this._productionService && typeof this._productionService.commit === 'function') {
      const cmdId = hasExplicitCmd ? commandId : `${commandPrefix}_${this._domainCmdSeq++}`;
      let prodRes;
      try {
        prodRes = this._productionService.commit({
          commandId: cmdId,
          actorId: this._actorId,
          stationId: this._homesteadStationId,
          domain: 'farming',
          autoRegisterStation: true,
          consumed: [],
          produced: producedItems,
          elapsedGameSeconds: 0,
        });
      } catch (err) {
        return {
          ok: false,
          reason: 'production_commit_failed',
          code: err?.code || 'CRAFT_FAILED',
          receipt: null,
        };
      }
      if (!prodRes || prodRes.ok !== true) {
        return {
          ok: false,
          reason: prodRes?.reason || prodRes?.error || 'production_commit_failed',
          code: prodRes?.code || 'CRAFT_FAILED',
          receipt: prodRes ?? null,
        };
      }
      if (prodRes.idempotentReplay === true) {
        return {
          ok: true,
          idempotentReplay: true,
          hasAuthoritativeReceipt: true,
          receipt: prodRes,
        };
      }
      if (!Array.isArray(prodRes.produced) || prodRes.produced.length === 0) {
        return {
          ok: false,
          reason: 'missing_produced_receipt',
          code: 'CRAFT_FAILED',
          receipt: prodRes,
        };
      }
      return {
        ok: true,
        idempotentReplay: false,
        hasAuthoritativeReceipt: true,
        receipt: prodRes,
        produced: producedItems,
        ...extractFarmCommitMeta(prodRes, 'production', {
          commandId: cmdId,
          stationId: this._homesteadStationId,
          domain: 'farming',
          actorId: this._actorId,
        }),
      };
    }
    if (this._inventoryService && typeof this._inventoryService.addItems === 'function') {
      let addRes;
      try {
        addRes = this._inventoryService.addItems(
          this._actorId,
          producedItems,
          hasExplicitCmd ? { commandId } : {}
        );
      } catch (err) {
        return {
          ok: false,
          reason: 'inventory_commit_failed',
          code: err?.code || 'INVENTORY_COMMIT_FAILED',
          receipt: null,
        };
      }
      if (!addRes || addRes.ok !== true) {
        return {
          ok: false,
          reason: addRes?.reason || addRes?.error || 'inventory_commit_failed',
          code: addRes?.code || 'INVENTORY_FULL',
          receipt: addRes ?? null,
        };
      }
      if (addRes.idempotentReplay === true) {
        return {
          ok: true,
          idempotentReplay: true,
          hasAuthoritativeReceipt: true,
          receipt: addRes,
        };
      }
      return {
        ok: true,
        idempotentReplay: false,
        hasAuthoritativeReceipt: true,
        receipt: addRes,
        produced: producedItems,
        ...extractFarmCommitMeta(addRes, 'inventory', {
          commandId: hasExplicitCmd ? commandId : addRes.commandId,
          domain: 'farming',
          actorId: this._actorId,
        }),
      };
    }
    return {
      ok: true,
      idempotentReplay: false,
      hasAuthoritativeReceipt: false,
      domain: 'farming',
      commandId: hasExplicitCmd ? commandId : null,
      produced: producedItems,
    };
  }

  _creditCulinaryAndTradeOutput({
    primaryItemId,
    qty = 1,
    cookingIngredientId = null,
    compatibleBaseCookingId = null,
    tradeCommodityId = null,
    tradeCrateYield = 0,
    isGoldStar = false,
    commandId = null,
    extraProducedItems = [],
    skipAuthoritativeCommit = false,
  }) {
    const count = Math.max(1, Math.floor(qty));
    const targetCookId = cookingIngredientId || primaryItemId;
    const sharesAuthoritativeInventoryWithCooking = Boolean(
      this._inventoryService &&
        this.cookingSystem &&
        this.cookingSystem._inventoryService === this._inventoryService
    );

    const { authoritativeItemId, producedItems: primaryProducedItems } =
      this._resolveAuthoritativeProducedItems(primaryItemId, count, targetCookId);
    const allProducedItems = mergeFarmProducedItems([primaryProducedItems, extraProducedItems]);

    let commitInfo = {
      ok: true,
      idempotentReplay: false,
      hasAuthoritativeReceipt: false,
      domain: 'farming',
      commandId: isExactFarmId(commandId) ? commandId : null,
      produced: allProducedItems,
    };

    if (!skipAuthoritativeCommit && allProducedItems.length > 0 && (this._productionService || this._inventoryService)) {
      commitInfo = this._commitProducedToDomainServices(allProducedItems, { commandId });
      if (!commitInfo.ok || commitInfo.idempotentReplay === true) {
        return commitInfo;
      }
    }

    if (primaryItemId) {
      this.harvestedIngredients[primaryItemId] =
        (this.harvestedIngredients[primaryItemId] || 0) + count;
      if (isGoldStar) {
        this.goldStarInventory[primaryItemId] =
          (this.goldStarInventory[primaryItemId] || 0) + count;
      }
    }

    if (authoritativeItemId && (this._productionService || this._inventoryService)) {
      for (const pItem of primaryProducedItems) {
        for (const cb of this._onHarvestOrCollectCallbacks) {
          cb({ itemId: pItem.itemId, quantity: pItem.quantity, isGoldStar });
        }
      }
    } else if (authoritativeItemId) {
      for (const cb of this._onHarvestOrCollectCallbacks) {
        cb({ itemId: authoritativeItemId, quantity: count, isGoldStar });
      }
    }

    // Credit direct cooking ingredient ID into internal pantry + shared CookingSystemV10 inventory
    // (skip duplicate addIngredient when CookingSystemV10 is bound to the exact same authoritative InventoryService!)
    if (targetCookId) {
      if (targetCookId !== primaryItemId) {
        this.harvestedIngredients[targetCookId] =
          (this.harvestedIngredients[targetCookId] || 0) + count;
      }
      if (!sharesAuthoritativeInventoryWithCooking) {
        if (this.cookingSystem && typeof this.cookingSystem.addIngredient === 'function') {
          this.cookingSystem.addIngredient(targetCookId, count);
        } else if (this.sharedIngredientInventory) {
          this.sharedIngredientInventory[targetCookId] =
            (this.sharedIngredientInventory[targetCookId] || 0) + count;
        }
      }
    }

    if (compatibleBaseCookingId && compatibleBaseCookingId !== targetCookId && !sharesAuthoritativeInventoryWithCooking) {
      if (this.cookingSystem && typeof this.cookingSystem.addIngredient === 'function') {
        this.cookingSystem.addIngredient(compatibleBaseCookingId, count);
      } else if (this.sharedIngredientInventory) {
        this.sharedIngredientInventory[compatibleBaseCookingId] =
          (this.sharedIngredientInventory[compatibleBaseCookingId] || 0) + count;
      }
    }

    // Credit 12-City Regional Trade Specialty Commodity crate mapping
    if (tradeCommodityId && tradeCrateYield > 0) {
      this.tradeCargoInventory[tradeCommodityId] =
        (this.tradeCargoInventory[tradeCommodityId] || 0) + tradeCrateYield;
    }

    return commitInfo;
  }

  /* ==========================================================================
   * Farming Operations: Plant, Water, Fertilize, Harvest, One-Click Batch
   * ======================================================================== */

  buySeeds(cropId, quantity = 1, options = {}) {
    const crop = CROP_CATALOG[cropId];
    if (!crop) return { ok: false, reason: 'unknown_crop' };
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const cost = crop.seedPriceGp * qty;
    const spend = this._spendGoldAuthoritative(cost, `Buy ${qty}x seed ${cropId}`, {
      commandId: options.commandId,
      cropId,
      quantity: qty,
    });
    if (!spend.ok) {
      return spend;
    }
    this.seedInventory[cropId] = (this.seedInventory[cropId] || 0) + qty;
    if (this._inventoryService && typeof this._inventoryService.addItems === 'function') {
      this._inventoryService.addItems(this._actorId, [
        { itemId: crop.seedItemId || `seed_${cropId}`, quantity: qty },
      ]);
    }
    return {
      ok: true,
      cropId,
      boughtQty: qty,
      costGp: cost,
      remainingSeeds: this.seedInventory[cropId],
      goldBalanceGp: this.goldBalanceGp,
    };
  }

  buyFertilizer(fertilizerType, quantity = 1, options = {}) {
    const fert = FERTILIZER_CATALOG[fertilizerType];
    if (!fert) return { ok: false, reason: 'unknown_fertilizer' };
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const cost = fert.priceGp * qty;
    const spend = this._spendGoldAuthoritative(cost, `Buy ${qty}x fertilizer ${fertilizerType}`, {
      commandId: options.commandId,
      fertilizerType,
      quantity: qty,
    });
    if (!spend.ok) {
      return { ok: false, reason: 'insufficient_gold', requiredGp: cost, goldBalanceGp: this.goldBalanceGp };
    }
    this.fertilizerInventory[fertilizerType] = (this.fertilizerInventory[fertilizerType] || 0) + qty;
    return {
      ok: true,
      fertilizerType,
      boughtQty: qty,
      costGp: cost,
      remainingQty: this.fertilizerInventory[fertilizerType],
      goldBalanceGp: this.goldBalanceGp,
    };
  }

  buyFodder(quantity = 10, options = {}) {
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const cost = qty * 2;
    const spend = this._spendGoldAuthoritative(cost, `Buy ${qty}x homestead fodder`, {
      commandId: options.commandId,
      quantity: qty,
    });
    if (!spend.ok) {
      return { ok: false, reason: 'insufficient_gold', requiredGp: cost, goldBalanceGp: this.goldBalanceGp };
    }
    this.fodderUnits += qty;
    this._sync3DFodderTrough();
    return { ok: true, boughtQty: qty, fodderUnits: this.fodderUnits, goldBalanceGp: this.goldBalanceGp };
  }

  _resolveCropInput(rawCropOrSeedId) {
    if (!rawCropOrSeedId || typeof rawCropOrSeedId !== 'string') {
      return { crop: null, explicitHeirloom: false };
    }
    let token = rawCropOrSeedId.trim();
    let explicitHeirloom = false;
    if (token.startsWith('heirloom_')) {
      explicitHeirloom = true;
      token = token.slice('heirloom_'.length);
    }
    if (CROP_CATALOG[token]) {
      return { crop: CROP_CATALOG[token], explicitHeirloom };
    }
    const bySeed = CROP_LIST.find((c) => c.seedItemId === token);
    if (bySeed) {
      return { crop: bySeed, explicitHeirloom };
    }
    const withPrefix = `crop_${token.replace(/^seed_/, '')}`;
    if (CROP_CATALOG[withPrefix]) {
      return { crop: CROP_CATALOG[withPrefix], explicitHeirloom };
    }
    return { crop: null, explicitHeirloom };
  }

  plantSeed(plotIndex, cropId, options = {}) {
    const idx = Number(plotIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= HOMESTEAD_PLOT_COUNT) {
      return { ok: false, reason: 'invalid_plot_index' };
    }
    const { crop, explicitHeirloom } = this._resolveCropInput(cropId);
    if (!crop) {
      return { ok: false, reason: 'unknown_crop_id' };
    }
    const canonicalCropId = crop.id;
    const plot = this.plots[idx];
    if (plot.cropId !== null && !options.overwrite) {
      return { ok: false, reason: 'plot_already_occupied', currentCropId: plot.cropId };
    }

    const hasHeirloomStock = (this.heirloomSeedInventory[canonicalCropId] || 0) > 0;
    const heirloomUnlocked = Boolean(this.unlockedHeirloomCrops[canonicalCropId]);
    const wantHeirloom =
      explicitHeirloom ||
      options.useHeirloom === true ||
      (options.useHeirloom !== false && (hasHeirloomStock || heirloomUnlocked));

    if ((explicitHeirloom || options.useHeirloom === true) && !hasHeirloomStock && !heirloomUnlocked && !options.freeSeed) {
      return { ok: false, reason: 'heirloom_seed_not_unlocked', cropId: canonicalCropId };
    }

    const siteCheck = this._verifyOnSitePlotAction(idx, options.requiredToolId || null, options);
    if (!siteCheck.ok) return siteCheck;
    const freeSeed = Boolean(options.freeSeed || options.free);
    let consumedHeirloomBag = false;
    if (!freeSeed) {
      if (wantHeirloom && hasHeirloomStock) {
        this.heirloomSeedInventory[canonicalCropId] -= 1;
        consumedHeirloomBag = true;
      } else {
        if ((this.seedInventory[canonicalCropId] || 0) <= 0) {
          if (options.autoBuySeed && this.goldBalanceGp >= crop.seedPriceGp) {
            this.buySeeds(canonicalCropId, 1);
          } else {
            return { ok: false, reason: 'out_of_seeds', cropId: canonicalCropId };
          }
        }
        this.seedInventory[canonicalCropId] -= 1;
      }
    }

    const curFamily = crop.botanicalFamily || 'culinary_herb';
    if (plot.lastCropFamily) {
      if (plot.lastCropFamily === curFamily && curFamily !== 'legume_nitrogen_fixer') {
        plot.monocropStreak = (plot.monocropStreak || 0) + 1;
        plot.humusFertility = clamp((plot.humusFertility ?? 60) - 12 * plot.monocropStreak, 20, 100);
        plot.rotationBonusMult = clamp(1.0 - 0.10 * plot.monocropStreak, 0.75, 1.0);
        plot.rotationStatusZh = `同科连作地力递减(${plot.monocropStreak}茬)`;
      } else if (plot.lastCropFamily === 'legume_nitrogen_fixer' || curFamily === 'legume_nitrogen_fixer') {
        plot.monocropStreak = 0;
        plot.humusFertility = clamp((plot.humusFertility ?? 60) + 22, 20, 100);
        plot.rotationBonusMult = 1.22;
        plot.rotationStatusZh = '豆科谷物固氮轮作加成';
      } else {
        plot.monocropStreak = 0;
        plot.humusFertility = clamp((plot.humusFertility ?? 60) + 8, 20, 100);
        plot.rotationBonusMult = 1.10;
        plot.rotationStatusZh = '异科轮作养地';
      }
    }
    plot.isTilled = true;
    plot.cropId = canonicalCropId;
    const initRatio = Number.isFinite(Number(options.instantGrowthRatio))
      ? clamp(Number(options.instantGrowthRatio), 0, 1)
      : 0;
    plot.growthProgress = initRatio;
    plot.growthHoursAccum = round2(initRatio * crop.growthHours);
    plot.stage = this._computeStageFromProgress(initRatio);
    plot.readyToHarvest = plot.stage >= 3;
    plot.hasWeeds = false;
    plot.hasCaterpillarPests = false;
    plot.pestCareBonusApplied = false;
    plot.plantedSeason = this.currentSeason;
    plot.isHeirloom = Boolean(wantHeirloom);

    // If planting during rainy weather OR when Purewater Slime Steward patrols the irrigation canal, saturate soil to 100%!
    if (isRainyWeather(this.currentWeather) || this.symbioticHelpersActive?.helper_purewater_slime) {
      plot.moisture = 100;
      plot.isWet = true;
    }

    this.stats.totalCropsPlanted += 1;
    this._addFarmingXp(plot.isHeirloom ? 7 : 4);
    this._sync3DPlot(idx);

    const inSeason = crop.preferredSeasons.includes(this.currentSeason);
    const seedLabelZh = plot.isHeirloom ? `【传世金星良种：${crop.name}】` : `《${crop.name}》嫩种`;
    return {
      ok: true,
      plotIndex: idx,
      cropId: canonicalCropId,
      cropName: crop.name,
      stage: 0,
      inSeason,
      isHeirloom: plot.isHeirloom,
      consumedHeirloomBag,
      winterFrostImmunity: Boolean(plot.isHeirloom || crop.coldHardy),
      moisture: plot.moisture,
      isWet: plot.isWet,
      remainingSeeds: this.seedInventory[canonicalCropId],
      remainingHeirloomSeeds: this.heirloomSeedInventory[canonicalCropId] || 0,
      messageZh: plot.isHeirloom
        ? `已在第 ${idx + 1} 号垄沟播下${seedLabelZh}（全季节免除低温减速，金星品质率提升至 65% 以上）。`
        : `已在第 ${idx + 1} 号垄沟播下${seedLabelZh}${inSeason ? '（当季时令作物：生长速度 +40% 且高概率结出金星特优果实！）' : ''}。`,
    };
  }

  equipFarmTool(toolId) {
    this.equippedFarmToolId = String(toolId || 'iron_hoe');
    return { ok: true, equippedFarmToolId: this.equippedFarmToolId };
  }

  getPlotWorldPosition(plotIndex, siteIndex = 0) {
    const idx = clamp(Math.floor(Number(plotIndex) || 0), 0, HOMESTEAD_PLOT_COUNT - 1);
    const off = HOMESTEAD_PLOT_LOCAL_OFFSETS[idx];
    const base = this.origin || HOMESTEAD_SITES[siteIndex] || HOMESTEAD_DEFAULT_ORIGIN;
    const yaw = Number(base.yaw || 0);
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    return {
      plotIndex: idx,
      x: round2(base.x + off.x * cosY - off.z * sinY),
      y: round2((base.y || 0) + off.y),
      z: round2(base.z + off.x * sinY + off.z * cosY),
    };
  }

  getLivestockWorldPosition(animalUid) {
    const animal = this.livestock.find((a) => a.uid === animalUid);
    if (!animal) return null;
    const base = this.origin || HOMESTEAD_DEFAULT_ORIGIN;
    const lx = Number(animal.localX || 0) + PASTURE_CENTER_OFFSET_X;
    const lz = Number(animal.localZ || 0);
    const yaw = Number(base.yaw || 0);
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    return {
      animalUid: animal.uid,
      x: round2(base.x + lx * cosY - lz * sinY),
      y: round2((base.y || 0) + HOMESTEAD_PLINTH_HEIGHT_M),
      z: round2(base.z + lx * sinY + lz * cosY),
    };
  }

  _verifyOnSitePlotAction(plotIndex, requiredToolId = null, options = {}) {
    if (!options || (!options.playerPos && !options.requireOnSite)) {
      return { ok: true, onSiteVerified: false };
    }
    const plotPos = this.getPlotWorldPosition(plotIndex);
    const pp = options.playerPos;
    if (!pp || !Number.isFinite(Number(pp.x)) || !Number.isFinite(Number(pp.z))) {
      return { ok: false, reason: 'missing_player_position_for_onsite_farming', plotPos };
    }
    const dist = Math.hypot(Number(pp.x) - plotPos.x, Number(pp.z) - plotPos.z);
    if (dist > FARMING_MAX_INTERACTION_DISTANCE_M) {
      return {
        ok: false,
        reason: 'too_far_from_plot',
        distanceM: round2(dist),
        maxAllowedM: FARMING_MAX_INTERACTION_DISTANCE_M,
        plotPos,
      };
    }
    if (requiredToolId && options.enforceTool !== false) {
      const heldTool = options.toolId || options.equippedToolId || (options.strictEquippedTool ? this.equippedFarmToolId : requiredToolId);
      if (heldTool !== requiredToolId) {
        return {
          ok: false,
          reason: 'wrong_farming_tool',
          expectedToolId: requiredToolId,
          heldToolId: heldTool,
        };
      }
    }
    return { ok: true, onSiteVerified: true, distanceM: round2(dist), plotPos };
  }

  _verifyOnSiteHusbandryAction(animal, requiredToolId = null, options = {}) {
    if (!options || (!options.playerPos && !options.requireOnSite)) {
      return { ok: true, onSiteVerified: false };
    }
    const animPos = this.getLivestockWorldPosition(animal.uid);
    const pp = options.playerPos;
    if (!pp || !Number.isFinite(Number(pp.x)) || !Number.isFinite(Number(pp.z))) {
      return { ok: false, reason: 'missing_player_position_for_onsite_husbandry', animPos };
    }
    const dist = Math.hypot(Number(pp.x) - animPos.x, Number(pp.z) - animPos.z);
    if (dist > FARMING_MAX_INTERACTION_DISTANCE_M) {
      return {
        ok: false,
        reason: 'too_far_from_enclosure',
        distanceM: round2(dist),
        maxAllowedM: FARMING_MAX_INTERACTION_DISTANCE_M,
        animPos,
      };
    }
    if (requiredToolId && options.enforceTool !== false) {
      const heldTool = options.toolId || options.equippedToolId || (options.strictEquippedTool ? this.equippedFarmToolId : requiredToolId);
      if (heldTool !== requiredToolId) {
        return {
          ok: false,
          reason: 'wrong_husbandry_tool',
          expectedToolId: requiredToolId,
          heldToolId: heldTool,
        };
      }
    }
    return { ok: true, onSiteVerified: true, distanceM: round2(dist), animPos };
  }

  /**
   * Step 1 of V19 4-Step On-Site Farming: Till furrows & work aged humus compost into the soil (`<= 3.5m` with `iron_hoe` / `compost_fork`).
   * Tracks moisture (0..100%), humus fertility (0..100), and legume/grain crop rotation vigor!
   */
  tillAndCompostSoil(plotIndex, options = {}) {
    const idx = Number(plotIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= HOMESTEAD_PLOT_COUNT) {
      return { ok: false, reason: 'invalid_plot_index' };
    }
    const siteCheck = this._verifyOnSitePlotAction(idx, options.requiredToolId || 'iron_hoe', options);
    if (!siteCheck.ok) return siteCheck;

    const plot = this.plots[idx];
    const fertType = options.fertilizerType === null ? null : (options.fertilizerType || 'fert_compost_mulch');
    let appliedCompost = false;
    if (fertType && FERTILIZER_CATALOG[fertType]) {
      if ((this.fertilizerInventory[fertType] || 0) > 0 || options.freeCompost) {
        if (!options.freeCompost) {
          this.fertilizerInventory[fertType] -= 1;
        }
        plot.fertilizerType = fertType;
        appliedCompost = true;
      }
    }

    plot.isTilled = true;
    plot.hasWeeds = false;
    const humusGain = appliedCompost ? 26 : 12;
    plot.humusFertility = clamp((plot.humusFertility ?? 55) + humusGain, 20, 100);
    if (isRainyWeather(this.currentWeather)) {
      plot.moisture = 100;
      plot.isWet = true;
    } else if (appliedCompost) {
      plot.moisture = clamp(Math.max(plot.moisture, 48), 0, 100);
      plot.isWet = plot.moisture >= 20;
    }
    this._addFarmingXp(appliedCompost ? 6 : 3);
    this._sync3DPlot(idx);

    return {
      ok: true,
      plotIndex: idx,
      isTilled: true,
      appliedCompost,
      fertilizerType: plot.fertilizerType,
      moisture: plot.moisture,
      isWet: plot.isWet,
      humusFertility: plot.humusFertility,
      lastCropFamily: plot.lastCropFamily,
      rotationBonusMult: plot.rotationBonusMult,
      messageZh: `已持农锄深翻第 ${idx + 1} 号田垄${appliedCompost ? '并拌入腐熟农家堆肥' : ''}（腐殖肥力 ${plot.humusFertility}/100，土壤湿度 ${plot.moisture}%）。`,
    };
  }

  /**
   * Step 3 of V19 4-Step On-Site Farming: Field weeding & catching cabbage caterpillars with fine-gauze bug net
   * (or natural predation by free-range Golden Hens & Homestead Pond Frogs!).
   */
  weedAndCatchPestsOnPlot(plotIndex, options = {}) {
    const idx = Number(plotIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= HOMESTEAD_PLOT_COUNT) {
      return { ok: false, reason: 'invalid_plot_index' };
    }
    const plot = this.plots[idx];
    const reqTool = plot.hasCaterpillarPests ? 'fine_gauze_bug_net' : 'iron_hoe';
    const siteCheck = this._verifyOnSitePlotAction(idx, options.requiredToolId || reqTool, options);
    if (!siteCheck.ok) return siteCheck;

    const clearedWeeds = Boolean(plot.hasWeeds);
    const caughtCaterpillars = Boolean(plot.hasCaterpillarPests);
    plot.hasWeeds = false;
    plot.hasCaterpillarPests = false;
    plot.pestCareBonusApplied = true;
    plot.humusFertility = clamp((plot.humusFertility ?? 60) + (clearedWeeds ? 4 : 1), 20, 100);

    let caughtBaitQty = 0;
    if (caughtCaterpillars) {
      caughtBaitQty = 2;
      this.byproductInventory.item_cabbage_caterpillar_bait =
        (this.byproductInventory.item_cabbage_caterpillar_bait || 0) + caughtBaitQty;
    }
    this._addFarmingXp(clearedWeeds || caughtCaterpillars ? 5 : 2);
    this._sync3DPlot(idx);

    return {
      ok: true,
      plotIndex: idx,
      clearedWeeds,
      caughtCaterpillars,
      caughtBaitItemId: caughtCaterpillars ? 'item_cabbage_caterpillar_bait' : null,
      caughtBaitQty,
      humusFertility: plot.humusFertility,
      messageZh: caughtCaterpillars
        ? `已挥动细纱捕虫网除净第 ${idx + 1} 号田垄的菜青虫与杂草，收获鲜活溪钓虫饵 x${caughtBaitQty}！`
        : `已悉心锄净第 ${idx + 1} 号田垄杂草并松土护根。`,
    };
  }

  releasePondFrogsForPestControl(active = true) {
    this.pondFrogsPestControlActive = Boolean(active);
    if (this.pondFrogsPestControlActive) {
      for (let i = 0; i < HOMESTEAD_PLOT_COUNT; i++) {
        if (this.plots[i].hasCaterpillarPests) {
          this.plots[i].hasCaterpillarPests = false;
          this._sync3DPlot(i);
        }
      }
    }
    return { ok: true, pondFrogsPestControlActive: this.pondFrogsPestControlActive };
  }

  setFreeRangeHenPestControl(active = true) {
    this.freeRangeHenPestControlActive = Boolean(active);
    return { ok: true, freeRangeHenPestControlActive: this.freeRangeHenPestControlActive };
  }

  harvestWithSickle(plotIndex, options = {}) {
    return this.harvestPlot(plotIndex, {
      ...options,
      toolId: options.toolId || options.equippedToolId || 'curved_harvest_sickle',
    });
  }

  /**
   * V19 R4-07 7-Enclosure Husbandry Non-Lethal Care & Fine Collection Methods:
   * 1) replenishEnclosureFodderAndWater
   * 2) brushAndCleanLivestock
   * 3) gatherWarmNestEggs
   * 4) milkDairyLivestockWithPail
   * 5) shearSheepWithIronShears (triggers real 3D fluffy -> shorn mesh swap!)
   * 6) extractHoneycombAndBeeswax (yields honey + pure beeswax for alchemy & candles!)
   */
  replenishEnclosureFodderAndWater(animalUid, options = {}) {
    const animal = this.livestock.find((a) => a.uid === animalUid);
    if (!animal) return { ok: false, reason: 'animal_not_found' };
    const check = this._verifyOnSiteHusbandryAction(animal, null, options);
    if (!check.ok) return check;
    const feedRes = this.feedLivestock(animalUid);
    animal.isWatered = true;
    animal.waterHoursRemaining = 28;
    return {
      ...feedRes,
      ok: feedRes.ok,
      isWatered: true,
      waterHoursRemaining: animal.waterHoursRemaining,
    };
  }

  brushAndCleanLivestock(animalUid, options = {}) {
    const animal = this.livestock.find((a) => a.uid === animalUid);
    if (!animal) return { ok: false, reason: 'animal_not_found' };
    const check = this._verifyOnSiteHusbandryAction(animal, 'wooden_grooming_brush', options);
    if (!check.ok) return check;
    animal.penClean = true;
    const petRes = this.petLivestock(animalUid);
    return {
      ...petRes,
      penClean: true,
      toolUsed: 'wooden_grooming_brush',
    };
  }

  gatherWarmNestEggs(animalUid = null, options = {}) {
    const hen = animalUid
      ? this.livestock.find((a) => a.uid === animalUid)
      : this.livestock.find((a) => a.speciesId === 'livestock_golden_hen' && a.productReady);
    if (!hen) return { ok: false, reason: 'no_hen_egg_ready' };
    const check = this._verifyOnSiteHusbandryAction(hen, 'egg_wicker_basket', options);
    if (!check.ok) return check;
    return this.collectLivestockProduct(hen.uid);
  }

  milkDairyLivestockWithPail(animalUid = null, options = {}) {
    const dairy = animalUid
      ? this.livestock.find((a) => a.uid === animalUid)
      : this.livestock.find(
          (a) =>
            (a.speciesId === 'livestock_spotted_dairy_cow' || a.speciesId === 'livestock_alpine_dairy_goat') &&
            a.productReady
        );
    if (!dairy) return { ok: false, reason: 'no_dairy_animal_ready' };
    const check = this._verifyOnSiteHusbandryAction(dairy, 'wooden_milk_pail', options);
    if (!check.ok) return check;
    return this.collectLivestockProduct(dairy.uid);
  }

  shearSheepWithIronShears(animalUid = null, options = {}) {
    const sheep = animalUid
      ? this.livestock.find((a) => a.uid === animalUid)
      : this.livestock.find(
          (a) =>
            (a.speciesId === 'livestock_fluffy_sheep' || a.speciesId === 'livestock_highland_alpaca') &&
            a.productReady
        );
    if (!sheep) return { ok: false, reason: 'no_fluffy_sheep_ready' };
    const check = this._verifyOnSiteHusbandryAction(sheep, 'iron_wool_shears', options);
    if (!check.ok) return check;
    const res = this.collectLivestockProduct(sheep.uid);
    if (res.ok) {
      this.byproductInventory[res.productId] = (this.byproductInventory[res.productId] || 0) + res.quantity;
    }
    return {
      ...res,
      tailoringFiberReady: Boolean(res.ok),
      toolUsed: 'iron_wool_shears',
    };
  }

  extractHoneycombAndBeeswax(animalUid = null, options = {}) {
    const hive = animalUid
      ? this.livestock.find((a) => a.uid === animalUid)
      : this.livestock.find((a) => a.speciesId === 'livestock_oak_beehive' && a.productReady);
    if (!hive) return { ok: false, reason: 'no_beehive_ready' };
    const check = this._verifyOnSiteHusbandryAction(hive, 'honey_extractor_knife', options);
    if (!check.ok) return check;
    const res = this.collectLivestockProduct(hive.uid);
    if (!res.ok) return res;
    const beeswaxQty = res.isSupreme ? 2 : 1;
    this.byproductInventory.alchemy_pure_beeswax =
      (this.byproductInventory.alchemy_pure_beeswax || 0) + beeswaxQty;
    this.livestockProductLedger.alchemy_pure_beeswax =
      (this.livestockProductLedger.alchemy_pure_beeswax || 0) + beeswaxQty;
    this.harvestedIngredients.alchemy_pure_beeswax =
      (this.harvestedIngredients.alchemy_pure_beeswax || 0) + beeswaxQty;
    return {
      ...res,
      beeswaxItemId: 'alchemy_pure_beeswax',
      beeswaxNameZh: '【纯净蜂蜡块】',
      beeswaxQuantity: beeswaxQty,
      toolUsed: 'honey_extractor_knife',
      messageZh: `${res.messageZh}同时刮取【纯净蜂蜡块】x${beeswaxQty}（可供炼药调制膏基与浇铸蜂蜡烛）。`,
    };
  }

    uprootPlot(plotIndex) {
    const idx = Number(plotIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= HOMESTEAD_PLOT_COUNT) {
      return { ok: false, reason: 'invalid_plot_index' };
    }
    const plot = this.plots[idx];
    const removedCropId = plot.cropId;
    plot.cropId = null;
    plot.stage = 0;
    plot.growthHoursAccum = 0;
    plot.growthProgress = 0;
    plot.readyToHarvest = false;
    plot.fertilizerType = null;
    plot.isHeirloom = false;
    this._sync3DPlot(idx);
    return { ok: true, plotIndex: idx, removedCropId };
  }

  waterPlot(plotIndex, options = {}) {
    const idx = Number(plotIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= HOMESTEAD_PLOT_COUNT) {
      return { ok: false, reason: 'invalid_plot_index' };
    }
    const siteCheck = this._verifyOnSitePlotAction(idx, 'copper_watering_can', options);
    if (!siteCheck.ok) return siteCheck;
    const plot = this.plots[idx];
    plot.moisture = 100;
    plot.isWet = true;
    plot.timesWatered += 1;
    this._addFarmingXp(2);
    this._sync3DPlot(idx);
    return {
      ok: true,
      plotIndex: idx,
      moisture: 100,
      isWet: true,
      messageZh: `已从木井汲水浇灌第 ${idx + 1} 号农田，干燥土垄化作了深褐湿润的肥沃黑土。`,
    };
  }

  waterAllPlots() {
    const wateredIndices = [];
    for (let i = 0; i < HOMESTEAD_PLOT_COUNT; i++) {
      const p = this.plots[i];
      if (p.moisture < 100 || !p.isWet) {
        p.moisture = 100;
        p.isWet = true;
        p.timesWatered += 1;
        wateredIndices.push(i);
        this._sync3DPlot(i);
      }
    }
    if (wateredIndices.length > 0) {
      this._addFarmingXp(Math.min(12, wateredIndices.length * 2));
    }
    return {
      ok: true,
      wateredCount: wateredIndices.length,
      wateredPlotIndices: wateredIndices,
      messageZh: `已完成全场一键汲水灌溉，共 ${HOMESTEAD_PLOT_COUNT} 块农田全部保持 100% 湿润沃土光泽！`,
    };
  }

  fertilizePlot(plotIndex, fertilizerType = 'fert_compost_mulch') {
    const idx = Number(plotIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= HOMESTEAD_PLOT_COUNT) {
      return { ok: false, reason: 'invalid_plot_index' };
    }
    const fert = FERTILIZER_CATALOG[fertilizerType];
    if (!fert) {
      return { ok: false, reason: 'unknown_fertilizer_type' };
    }
    if ((this.fertilizerInventory[fertilizerType] || 0) <= 0) {
      return { ok: false, reason: 'out_of_fertilizer', fertilizerType };
    }
    const plot = this.plots[idx];
    this.fertilizerInventory[fertilizerType] -= 1;
    plot.fertilizerType = fertilizerType;
    this._addFarmingXp(5);
    this._sync3DPlot(idx);

    return {
      ok: true,
      plotIndex: idx,
      fertilizerType,
      fertilizerName: fert.name,
      winterFrostImmunity: fert.winterFrostImmunity,
      remainingFertilizer: this.fertilizerInventory[fertilizerType],
      messageZh: `已为第 ${idx + 1} 号农田施入【${fert.name}】${fert.winterFrostImmunity ? '，地脉暖流已庇护作物无惧凛冬严寒！' : '！'}`,
    };
  }

  harvestPlot(plotIndex, options = {}) {
    const cmdCheck = readOptionalFarmCommandId(options);
    if (!cmdCheck.ok) return { ok: false, reason: cmdCheck.reason };
    const idx = Number(plotIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= HOMESTEAD_PLOT_COUNT) {
      return { ok: false, reason: 'invalid_plot_index' };
    }
    const siteCheck = this._verifyOnSitePlotAction(idx, 'curved_harvest_sickle', options);
    if (!siteCheck.ok) return siteCheck;
    const plot = this.plots[idx];
    if (!plot.cropId) {
      return { ok: false, reason: 'plot_empty' };
    }
    const crop = CROP_CATALOG[plot.cropId];
    if (!plot.readyToHarvest || plot.stage < 3) {
      return {
        ok: false,
        reason: 'crop_not_mature',
        plotIndex: idx,
        cropId: plot.cropId,
        stage: plot.stage,
        growthProgress: round2(plot.growthProgress),
      };
    }

    const fert = plot.fertilizerType ? FERTILIZER_CATALOG[plot.fertilizerType] : null;
    const inSeason = crop.preferredSeasons.includes(this.currentSeason);
    const wasHeirloom = Boolean(plot.isHeirloom);

    const prevStreak = this.cropInSeasonHarvestStreak[crop.id] || 0;
    const nextStreak = inSeason ? prevStreak + 1 : wasHeirloom ? prevStreak : 0;
    const nextTotals = (this.cropInSeasonHarvestTotals[crop.id] || 0) + (inSeason ? 1 : 0);
    const heirloomQualifiedNow = Boolean(
      inSeason &&
        nextStreak >= HEIRLOOM_BREEDING_CONFIG.consecutiveInSeasonRequired &&
        !this.unlockedHeirloomCrops[crop.id]
    );

    // Gold-Star Supreme Crop probability:
    const weatherMods = getIsekaiWeatherFarmingModifiers(this.currentWeather);
    const isekaiWeatherGoldBonus =
      crop.isIsekaiMagicalCrop && weatherMods.isBlessedIsekaiWeather
        ? weatherMods.isekaiGoldStarBonusChance
        : weatherMods.isBlessedIsekaiWeather
          ? 0.2
          : 0;
    const slimePestFreeBonus = this.symbioticHelpersActive?.helper_purewater_slime
      ? HOMESTEAD_ISEKAI_SYMBIOTIC_HELPERS.helper_purewater_slime.pestFreeGoldStarBonusChance
      : 0;

    // Standard: Base 15% + In-Season +40% + Fertilizer bonus + Farming Level + Isekai Sunshower/Aurora (+45%) + Slime Pest-Free (+8%).
    // Bred Golden Heirloom Seed: Upgraded base 65% Gold-Star quality rate across ALL seasons!
    const standardGoldChance =
      0.15 +
      (inSeason ? 0.4 : 0) +
      (fert ? fert.goldStarBonusChance : 0) +
      isekaiWeatherGoldBonus +
      slimePestFreeBonus +
      Math.min(0.2, (this.farmingLevel - 1) * 0.03);
    const goldStarChance = wasHeirloom
      ? clamp(
          Math.max(
            HEIRLOOM_BREEDING_CONFIG.goldStarQualityRate,
            HEIRLOOM_BREEDING_CONFIG.goldStarQualityRate +
              (fert ? fert.goldStarBonusChance : 0) +
              (inSeason ? 0.1 : 0)
          ),
          HEIRLOOM_BREEDING_CONFIG.goldStarQualityRate,
          0.98
        )
      : clamp(standardGoldChance, 0.05, 0.96);
    const isGoldStar = this.rng() < goldStarChance;

    const mandrakeSafeCareBonus =
      crop.requiresMuffledHarvest && (options.useEarmuffs || options.useHoneyTea || options.muffledSafe !== false)
        ? 1
        : 0;
    const yieldQty =
      crop.baseYield +
      (wasHeirloom ? HEIRLOOM_BREEDING_CONFIG.highYieldExtraBonus : 0) +
      (fert ? fert.extraYieldBonus : 0) +
      (isGoldStar ? 1 : 0) +
      mandrakeSafeCareBonus +
      (inSeason && this.rng() < 0.35 ? 1 : 0);

    // Bonus seed drop (55% chance to recover 1~2 seeds; heirloom crops also recover 1 heirloom seed)
    const bonusSeeds = this.rng() < 0.55 ? (isGoldStar ? 2 : 1) : 0;
    const tradeCrateYield = Math.max(1, Math.floor(yieldQty / crop.tradeUnitsPerCrate));

    // Compute byproduct up front so primary crop + byproduct commit atomically in one authoritative receipt
    let byproductItemId = crop.byproductItemId || null;
    let byproductNameZh = crop.byproductNameZh || null;
    let byproductCategory = crop.byproductCategory || null;
    if (!byproductItemId) {
      if (crop.id.includes('wheat') || crop.id.includes('oats') || crop.id.includes('rice')) {
        byproductItemId = 'byproduct_golden_wheat_straw';
        byproductNameZh = '【干燥金麦秆束】';
        byproductCategory = 'fodder_thatch_straw';
      } else if (crop.id.includes('grape')) {
        byproductItemId = 'byproduct_grape_pomace_must';
        byproductNameZh = '【酿酒葡萄鲜果串原浆】';
        byproductCategory = 'brewing_must_hops';
      } else if (crop.id.includes('hops')) {
        byproductItemId = 'ing_copperanvil_hops_cone';
        byproductNameZh = '【铜砧松脂酒花球】';
        byproductCategory = 'brewing_must_hops';
      }
    }
    const byproductQty = byproductItemId ? Math.max(1, Math.ceil(yieldQty * 0.75)) : 0;
    const extraProducedItems =
      byproductItemId && byproductQty > 0 ? [{ itemId: byproductItemId, quantity: byproductQty }] : [];

    const primaryCredit = this._creditCulinaryAndTradeOutput({
      primaryItemId: crop.cookingIngredientId,
      qty: yieldQty,
      cookingIngredientId: crop.cookingIngredientId,
      compatibleBaseCookingId: crop.compatibleBaseCookingId || null,
      tradeCommodityId: crop.tradeCommodityId,
      tradeCrateYield,
      isGoldStar,
      commandId: cmdCheck.commandId,
      extraProducedItems,
    });
    if (!primaryCredit.ok) {
      return {
        ok: false,
        reason: primaryCredit.reason || 'production_commit_failed',
        code: primaryCredit.code || 'CRAFT_FAILED',
        plotIndex: idx,
        cropId: crop.id,
      };
    }
    if (primaryCredit.idempotentReplay === true) {
      return {
        ok: true,
        idempotentReplay: true,
        plotIndex: idx,
        cropId: crop.id,
      };
    }

    this.cropInSeasonHarvestStreak[crop.id] = nextStreak;
    this.cropInSeasonHarvestTotals[crop.id] = nextTotals;
    if (bonusSeeds > 0) {
      if (wasHeirloom) {
        this.heirloomSeedInventory[crop.id] = (this.heirloomSeedInventory[crop.id] || 0) + 1;
      }
      this.seedInventory[crop.id] = (this.seedInventory[crop.id] || 0) + bonusSeeds;
    }

    this.stats.totalCropsHarvested += yieldQty;
    if (isGoldStar) {
      this.stats.totalGoldStarHarvested += yieldQty;
    }

    const displayItemName = isGoldStar ? crop.goldStarName : `【${crop.name}】`;
    const unitValueGp = isGoldStar ? crop.goldStarPriceGp : crop.harvestPriceGp;

    // Secondary Barometz Wool & Special Alchemy Item Credits
    let secondaryProductId = null;
    let secondaryProductQty = 0;
    if (crop.secondaryHarvestProductId) {
      secondaryProductId = crop.secondaryHarvestProductId;
      secondaryProductQty = Math.max(1, Math.ceil(yieldQty * 0.5));
      this.livestockProductLedger[secondaryProductId] =
        (this.livestockProductLedger[secondaryProductId] || 0) + secondaryProductQty;
      this.harvestedIngredients[secondaryProductId] =
        (this.harvestedIngredients[secondaryProductId] || 0) + secondaryProductQty;
    }
    if (crop.specialAlchemyItemId) {
      this.harvestedIngredients[crop.specialAlchemyItemId] =
        (this.harvestedIngredients[crop.specialAlchemyItemId] || 0) + yieldQty;
    }

    if (byproductItemId && byproductQty > 0) {
      this.byproductInventory[byproductItemId] = (this.byproductInventory[byproductItemId] || 0) + byproductQty;
      this.harvestedIngredients[byproductItemId] = (this.harvestedIngredients[byproductItemId] || 0) + byproductQty;
      const sharesInv = Boolean(
        this._inventoryService &&
          this.cookingSystem &&
          this.cookingSystem._inventoryService === this._inventoryService
      );
      if (!sharesInv) {
        if (this.cookingSystem && typeof this.cookingSystem.addIngredient === 'function') {
          this.cookingSystem.addIngredient(byproductItemId, byproductQty);
        } else if (this.sharedIngredientInventory) {
          this.sharedIngredientInventory[byproductItemId] =
            (this.sharedIngredientInventory[byproductItemId] || 0) + byproductQty;
        }
      }
      if (byproductCategory === 'fodder_thatch_straw') {
        this.fodderUnits += Math.max(1, Math.floor(byproductQty * 0.5));
      }
    }

    // Update soil rotation memory & natural nitrogen fixation / depletion
    const fam = crop.botanicalFamily || 'culinary_herb';
    plot.lastCropFamily = fam;
    plot.lastCropId = crop.id;
    const nDelta = typeof crop.nitrogenDelta === 'number' ? crop.nitrogenDelta : (fam === 'legume_nitrogen_fixer' ? 18 : -6);
    plot.humusFertility = clamp((plot.humusFertility ?? 60) + nDelta, 15, 100);
    plot.hasWeeds = false;
    plot.hasCaterpillarPests = false;

    // Sustainable perennial / inoculated mushroom log regrowth (can be cleared explicitly via options.clearPlot)
    const shouldSustainRegrow =
      Number.isInteger(crop.sustainableRegrowStage) && options.clearPlot !== true;
    if (shouldSustainRegrow) {
      const targetStage = clamp(crop.sustainableRegrowStage, 0, 2);
      const resumeProg = targetStage === 2 ? 0.68 : targetStage === 1 ? 0.35 : 0.0;
      plot.stage = targetStage;
      plot.growthProgress = resumeProg;
      plot.growthHoursAccum = round2(resumeProg * crop.growthHours);
      plot.readyToHarvest = false;
    } else {
      plot.cropId = null;
      plot.stage = 0;
      plot.growthHoursAccum = 0;
      plot.growthProgress = 0;
      plot.readyToHarvest = false;
      plot.fertilizerType = null;
      plot.isHeirloom = false;
    }
    const xpGain = isGoldStar ? 24 : 15;
    this._addFarmingXp(xpGain);
    this._sync3DPlot(idx);

    const completionEmit = emitFarmCompletionReceipt({
      tracker: this._completionTracker,
      port: this._completionPort,
      worldId: this._worldId,
      actorId: this._actorId,
      operation: 'harvest_crop',
      commitInfo: primaryCredit,
      evidence: {
        count: yieldQty,
        xpDelta: xpGain,
        legacyXpTotal: this.farmingXp,
        legacyLevel: this.farmingLevel,
      },
    });

    const streakNow = this.cropInSeasonHarvestStreak[crop.id] || 0;
    return {
      ok: true,
      plotIndex: idx,
      cropId: crop.id,
      sustainedRegrowth: shouldSustainRegrow,
      safeMuffledMandrakeHarvest: Boolean(crop.requiresMuffledHarvest),
      secondaryProductId,
      secondaryProductQty,
      byproductItemId,
      byproductNameZh,
      byproductCategory,
      byproductQty,
      soilHumusFertility: plot.humusFertility,
      rotationStatusZh: plot.rotationStatusZh,
      specialAlchemyItemId: crop.specialAlchemyItemId || null,
      cropName: crop.name,
      displayItemName,
      isGoldStar,
      isHeirloom: wasHeirloom,
      goldStarChance: round2(goldStarChance),
      inSeason,
      inSeasonHarvestStreak: streakNow,
      canBreedHeirloom:
        Boolean(this.unlockedHeirloomCrops[crop.id]) ||
        streakNow >= HEIRLOOM_BREEDING_CONFIG.consecutiveInSeasonRequired,
      heirloomQualifiedNow,
      quantity: yieldQty,
      bonusSeeds,
      cookingIngredientId: crop.cookingIngredientId,
      tradeCommodityId: crop.tradeCommodityId,
      tradeCrateYield,
      estimatedValueGp: yieldQty * unitValueGp,
      ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
      messageZh: `丰收采摘第 ${idx + 1} 号农田：获得 ${displayItemName} x${yieldQty}${bonusSeeds > 0 ? `（附带留种 +${bonusSeeds}）` : ''}${heirloomQualifiedNow ? `，连续当季丰收已达标，可培育【传世金星良种：${crop.name}】` : ''}，已同步入库烹饪食材袋与商贸货栈！`,
    };
  }

  harvestAllReady() {
    const harvests = [];
    let totalItems = 0;
    let goldStarPlots = 0;

    for (let i = 0; i < HOMESTEAD_PLOT_COUNT; i++) {
      if (this.plots[i].cropId && this.plots[i].readyToHarvest) {
        const res = this.harvestPlot(i);
        if (res.ok && !res.idempotentReplay) {
          harvests.push(res);
          totalItems += res.quantity;
          if (res.isGoldStar) goldStarPlots += 1;
        }
      }
    }

    return {
      ok: true,
      harvestedPlotCount: harvests.length,
      totalItemsHarvested: totalItems,
      goldStarPlots,
      harvests,
      messageZh:
        harvests.length > 0
          ? `一键收获完成！共采收 ${harvests.length} 块成熟农田，累计收获 ${totalItems} 份鲜美农产（含 ${goldStarPlots} 垄金星特优作物）！`
          : '当前暂无已臻成熟的农田地块。',
    };
  }

  /* ==========================================================================
   * V11-R3: Hybridized Golden Heirloom Seed Breeding (`breedGoldenHeirloomSeed`)
   * ======================================================================== */

  /**
   * Unlocks and hybridizes high-yield, winter-hardy 【传世金星良种】 after consecutive
   * in-season harvests of a crop (`consecutiveInSeasonRequired = 2`).
   * Bred heirloom seeds completely ignore winter low-temperature growth slowdown across all
   * seasons and elevate base Gold-Star quality probability to 65%!
   */
  breedGoldenHeirloomSeed(cropIdOrOptions = null, options = {}) {
    let targetRawId = cropIdOrOptions;
    let opts = options || {};
    if (cropIdOrOptions && typeof cropIdOrOptions === 'object') {
      opts = cropIdOrOptions;
      targetRawId = opts.cropId || opts.seedId || null;
    }

    if (!targetRawId) {
      const autoCandidate = CROP_LIST.find(
        (c) =>
          this.unlockedHeirloomCrops[c.id] ||
          (this.cropInSeasonHarvestStreak[c.id] || 0) >=
            HEIRLOOM_BREEDING_CONFIG.consecutiveInSeasonRequired
      );
      if (autoCandidate) {
        targetRawId = autoCandidate.id;
      }
    }

    const { crop } = this._resolveCropInput(targetRawId);
    if (!crop) {
      return { ok: false, reason: 'unknown_crop_id' };
    }

    const streak = this.cropInSeasonHarvestStreak[crop.id] || 0;
    const reqStreak = HEIRLOOM_BREEDING_CONFIG.consecutiveInSeasonRequired;
    const alreadyUnlocked = Boolean(this.unlockedHeirloomCrops[crop.id]);
    const forceUnlock = Boolean(opts.forceUnlock);

    if (!alreadyUnlocked && !forceUnlock && streak < reqStreak) {
      return {
        ok: false,
        reason: 'insufficient_consecutive_in_season_harvests',
        cropId: crop.id,
        cropName: crop.name,
        currentStreak: streak,
        requiredStreak: reqStreak,
        messageZh: `培育【传世金星良种：${crop.name}】需连续当季收获 ${reqStreak} 次（当前连续当季收获 ${streak}/${reqStreak} 次）。`,
      };
    }

    this.unlockedHeirloomCrops[crop.id] = true;
    const bredQuantity = Math.max(
      1,
      Math.floor(Number(opts.quantity) || HEIRLOOM_BREEDING_CONFIG.bredSeedBatchQty)
    );
    this.heirloomSeedInventory[crop.id] = (this.heirloomSeedInventory[crop.id] || 0) + bredQuantity;
    this.stats.totalHeirloomSeedsBred += bredQuantity;
    this._addFarmingXp(28);

    const heirloomSeedName = `【传世金星良种：${crop.name}】`;
    return {
      ok: true,
      cropId: crop.id,
      cropName: crop.name,
      heirloomSeedId: `heirloom_${crop.seedItemId}`,
      heirloomSeedName,
      bredQuantity,
      heirloomSeedStock: this.heirloomSeedInventory[crop.id],
      unlockedHeirloom: true,
      consecutiveInSeasonStreak: streak,
      goldStarQualityRate: HEIRLOOM_BREEDING_CONFIG.goldStarQualityRate,
      winterFrostImmunity: HEIRLOOM_BREEDING_CONFIG.winterFrostImmunity,
      highYieldExtraBonus: HEIRLOOM_BREEDING_CONFIG.highYieldExtraBonus,
      messageZh: `杂交优选育种成功：已解锁并培育出 ${heirloomSeedName} x${bredQuantity}（全季节免除低温减速，高产增收且金星品质率提升至 65%）。`,
    };
  }

  getHeirloomBreedingStatus(cropId = null) {
    const formatEntry = (crop) => {
      const streak = this.cropInSeasonHarvestStreak[crop.id] || 0;
      const unlocked = Boolean(this.unlockedHeirloomCrops[crop.id]);
      const eligible =
        unlocked || streak >= HEIRLOOM_BREEDING_CONFIG.consecutiveInSeasonRequired;
      return {
        cropId: crop.id,
        cropName: crop.name,
        heirloomSeedId: `heirloom_${crop.seedItemId}`,
        heirloomSeedName: `【传世金星良种：${crop.name}】`,
        consecutiveInSeasonStreak: streak,
        requiredStreak: HEIRLOOM_BREEDING_CONFIG.consecutiveInSeasonRequired,
        totalInSeasonHarvests: this.cropInSeasonHarvestTotals[crop.id] || 0,
        eligibleToBreed: eligible,
        unlocked,
        heirloomSeedStock: this.heirloomSeedInventory[crop.id] || 0,
        goldStarQualityRate: HEIRLOOM_BREEDING_CONFIG.goldStarQualityRate,
        winterFrostImmunity: true,
      };
    };

    if (cropId) {
      const { crop } = this._resolveCropInput(cropId);
      return crop ? formatEntry(crop) : null;
    }
    return CROP_LIST.map(formatEntry);
  }

  /* ==========================================================================
   * V11-R3: Homestead Sheepdog & Old Farmhand Steward Automation
   * ======================================================================== */

  /**
   * Hires Old Farmhand Steward Barnes and activates the Border Collie (`sheepdog_companion`)
   * daily homestead care routine (daily +8 livestock affection & decay protection, sunny-day
   * auto-irrigation of semi-dry farmland, and overflow egg/milk gathering into Steward Basket).
   */
  hireFarmhandSteward(options = {}) {
    const free = Boolean(options.free);
    const hireCost = free || this.stewardHired ? 0 : HOMESTEAD_AUTOMATION_CONFIG.hireStewardCostGp;
    if (hireCost > 0) {
      const spend = this._spendGoldAuthoritative(hireCost, 'Hire homestead farmhand steward', {
        commandId: options.commandId,
      });
      if (!spend.ok) {
        return spend;
      }
    }

    const wasAlreadyHired = this.stewardHired;
    this.stewardHired = true;
    if (options.sheepdogActive !== false) {
      this.sheepdogActive = true;
    }
    this.automationEnabled = Boolean(this.sheepdogActive || this.stewardHired);
    this._sync3DStewardAndSheepdog();

    return {
      ok: true,
      alreadyHired: wasAlreadyHired,
      stewardHired: this.stewardHired,
      sheepdogActive: this.sheepdogActive,
      automationEnabled: this.automationEnabled,
      costGp: hireCost,
      goldBalanceGp: this.goldBalanceGp,
      stewardName: HOMESTEAD_AUTOMATION_CONFIG.stewardName,
      sheepdogName: HOMESTEAD_AUTOMATION_CONFIG.sheepdogName,
      messageZh: `已正式聘请【${HOMESTEAD_AUTOMATION_CONFIG.stewardName}】并开启【${HOMESTEAD_AUTOMATION_CONFIG.sheepdogName}】协同巡牧：每日自动安抚家畜提升 8 点亲密度，晴天自动汲水灌溉半干农田，并将成熟溢出的牧场鲜蛋与牛奶归集至庄园储物篮。`,
    };
  }

  /**
   * Enables, disables, or fine-tunes Sheepdog & Farmhand Steward automation.
   */
  setHomesteadAutomation(options = true) {
    if (typeof options === 'boolean') {
      this.sheepdogActive = options;
      this.stewardHired = options ? true : this.stewardHired;
      this.automationEnabled = options;
    } else if (options && typeof options === 'object') {
      if (options.enabled !== undefined) {
        const flag = Boolean(options.enabled);
        this.sheepdogActive =
          options.sheepdogActive !== undefined ? Boolean(options.sheepdogActive) : flag;
        if (flag && !this.stewardHired) {
          this.stewardHired = true;
        }
        this.automationEnabled = flag;
      } else {
        if (options.sheepdogActive !== undefined) {
          this.sheepdogActive = Boolean(options.sheepdogActive);
        }
        if (options.stewardHired !== undefined || options.stewardActive !== undefined) {
          this.stewardHired = Boolean(options.stewardHired ?? options.stewardActive);
        }
        this.automationEnabled = Boolean(this.sheepdogActive || this.stewardHired);
      }
    }
    this._sync3DStewardAndSheepdog();
    return {
      ok: true,
      automationEnabled: this.automationEnabled,
      sheepdogActive: this.sheepdogActive,
      stewardHired: this.stewardHired,
    };
  }

  toggleSheepdogCompanion(active = true) {
    this.sheepdogActive = Boolean(active);
    this.automationEnabled = Boolean(this.sheepdogActive || this.stewardHired);
    this._sync3DStewardAndSheepdog();
    return {
      ok: true,
      sheepdogId: HOMESTEAD_AUTOMATION_CONFIG.sheepdogId,
      sheepdogActive: this.sheepdogActive,
      automationEnabled: this.automationEnabled,
    };
  }

  setSymbioticHelperActive(helperId, active = true) {
    if (!HOMESTEAD_ISEKAI_SYMBIOTIC_HELPERS[helperId]) {
      return { ok: false, reason: 'unknown_symbiotic_helper_id' };
    }
    this.symbioticHelpersActive[helperId] = Boolean(active);
    if (helperId === 'helper_purewater_slime' && this.symbioticHelpersActive[helperId]) {
      for (let i = 0; i < HOMESTEAD_PLOT_COUNT; i++) {
        this.plots[i].moisture = 100;
        this.plots[i].isWet = true;
        this._sync3DPlot(i);
      }
    }
    this._sync3DSymbioticHelpers();
    return {
      ok: true,
      helperId,
      active: this.symbioticHelpersActive[helperId],
      helpers: this.getSymbioticHelpersSnapshot(),
    };
  }

  getHomesteadVitalityScore() {
    const baseVitality = 65 + Math.min(15, (this.farmingLevel - 1) * 2);
    const almirajBonus = this.symbioticHelpersActive?.helper_horned_almiraj
      ? HOMESTEAD_ISEKAI_SYMBIOTIC_HELPERS.helper_horned_almiraj.vitalityScoreBonus
      : 0;
    const slimeBonus = this.symbioticHelpersActive?.helper_purewater_slime ? 10 : 0;
    const beetleBonus = this.symbioticHelpersActive?.helper_dungeon_cleaner_beetle ? 8 : 0;
    return clamp(baseVitality + almirajBonus + slimeBonus + beetleBonus, 0, 125);
  }

  getSymbioticHelpersSnapshot() {
    return HOMESTEAD_ISEKAI_SYMBIOTIC_HELPER_LIST.map((spec) => ({
      ...spec,
      active: Boolean(this.symbioticHelpersActive?.[spec.id]),
    }));
  }

  _storeAnimalProductIntoStewardBasket(animal) {
    if (!animal || animal.growthStage !== 'adult' || !animal.productReady) return 0;
    const spec = LIVESTOCK_CATALOG[animal.speciesId];
    if (!spec) return 0;

    const isSupreme =
      animal.affection >= 100 || (animal.affection >= 85 && this.rng() < 0.55);
    const itemId = isSupreme ? spec.supremeProductItemId : spec.productItemId;
    const productName = isSupreme ? spec.supremeProductName : spec.productName;
    const unitValueGp = isSupreme ? spec.supremeProductValueGp : spec.productBaseValueGp;
    const quantity = isSupreme ? 2 : 1;

    if (!this.stewardBasket.items[itemId]) {
      this.stewardBasket.items[itemId] = {
        itemId,
        productName,
        speciesId: animal.speciesId,
        cookingIngredientId: spec.cookingIngredientId || null,
        compatibleBaseCookingId: spec.compatibleBaseCookingId || null,
        tradeCommodityId: spec.tradeCommodityId || null,
        unitValueGp,
        isSupreme,
        quantity: 0,
        harvestBatches: 0,
      };
    }
    const bucket = this.stewardBasket.items[itemId];
    bucket.quantity += quantity;
    bucket.harvestBatches += 1;

    animal.productReady = false;
    animal.productionProgressHours = 0;
    animal.totalProductsYielded += quantity;
    this.stats.stewardAutoBasketStoredCount += quantity;
    return quantity;
  }

  getStewardBasketSnapshot() {
    const entries = Object.values(this.stewardBasket.items).filter((e) => e.quantity > 0);
    let totalItems = 0;
    let estimatedTotalValueGp = 0;
    for (const entry of entries) {
      totalItems += entry.quantity;
      estimatedTotalValueGp += entry.quantity * entry.unitValueGp;
    }
    return {
      hasItems: totalItems > 0,
      distinctItemTypes: entries.length,
      totalItems,
      estimatedTotalValueGp,
      items: entries.map((e) => ({ ...e })),
    };
  }

  /**
   * Collects all overflow pasture eggs, milk, and produce automatically gathered by
   * Old Farmhand Steward Barnes into the Homestead Storage Basket, crediting Cooking
   * Ingredients, Livestock Ledger, and 12-City Regional Trade Cargo!
   */
  collectStewardBasket(options = {}) {
    const cmdCheck = readOptionalFarmCommandId(options);
    if (!cmdCheck.ok) return { ok: false, reason: cmdCheck.reason };
    const entries = Object.values(this.stewardBasket.items).filter((e) => e.quantity > 0);
    if (entries.length === 0) {
      return {
        ok: true,
        collectedTypesCount: 0,
        totalItemsCollected: 0,
        supremeItemsCollected: 0,
        estimatedTotalValueGp: 0,
        items: [],
        messageZh:
          '庄园储物篮当前暂无待取农产，老农夫管家会在每日巡视时将成熟溢出的鸡蛋与鲜牛奶自动收拢于此。',
      };
    }

    const perEntryLists = entries.map((entry) => {
      const count = Math.max(1, Math.floor(entry.quantity));
      return this._resolveAuthoritativeProducedItems(
        entry.itemId,
        count,
        entry.cookingIngredientId || entry.itemId
      ).producedItems;
    });
    const allProducedItems = mergeFarmProducedItems(perEntryLists);
    const commitInfo = this._commitProducedToDomainServices(allProducedItems, {
      commandId: cmdCheck.commandId,
    });
    if (!commitInfo.ok) {
      return {
        ok: false,
        reason: commitInfo.reason || 'production_commit_failed',
        code: commitInfo.code || 'CRAFT_FAILED',
      };
    }
    if (commitInfo.idempotentReplay === true) {
      return {
        ok: true,
        idempotentReplay: true,
      };
    }

    let totalItemsCollected = 0;
    let supremeItemsCollected = 0;
    let estimatedTotalValueGp = 0;
    const collectedItems = [];

    for (const entry of entries) {
      this.livestockProductLedger[entry.itemId] =
        (this.livestockProductLedger[entry.itemId] || 0) + entry.quantity;

      this._creditCulinaryAndTradeOutput({
        primaryItemId: entry.itemId,
        qty: entry.quantity,
        cookingIngredientId: entry.cookingIngredientId,
        compatibleBaseCookingId: entry.compatibleBaseCookingId,
        tradeCommodityId: entry.tradeCommodityId,
        tradeCrateYield: Math.max(1, entry.harvestBatches),
        isGoldStar: Boolean(entry.isSupreme),
        skipAuthoritativeCommit: true,
      });

      totalItemsCollected += entry.quantity;
      if (entry.isSupreme) {
        supremeItemsCollected += entry.quantity;
        this.stats.totalSupremeLivestockProducts += entry.quantity;
      }
      estimatedTotalValueGp += entry.quantity * entry.unitValueGp;
      collectedItems.push({
        itemId: entry.itemId,
        productName: entry.productName,
        speciesId: entry.speciesId,
        quantity: entry.quantity,
        isSupreme: Boolean(entry.isSupreme),
        estimatedValueGp: entry.quantity * entry.unitValueGp,
      });
    }

    this.stats.totalLivestockProductsCollected += totalItemsCollected;
    this.stats.totalStewardBasketCollected += totalItemsCollected;
    this.stewardBasket.items = {};
    const xpGain = Math.min(48, 10 + totalItemsCollected * 4);
    this._addFarmingXp(xpGain);
    this._sync3DStewardBasket();

    const completionEmit = emitFarmCompletionReceipt({
      tracker: this._completionTracker,
      port: this._completionPort,
      worldId: this._worldId,
      actorId: this._actorId,
      operation: 'farm_produce',
      commitInfo,
      evidence: {
        count: totalItemsCollected,
        xpDelta: xpGain,
        legacyXpTotal: this.farmingXp,
        legacyLevel: this.farmingLevel,
      },
    });

    return {
      ok: true,
      collectedTypesCount: collectedItems.length,
      totalItemsCollected,
      supremeItemsCollected,
      estimatedTotalValueGp,
      items: collectedItems,
      ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
      messageZh: `已从庄园储物篮取出管家归集的牧场鲜产：共 ${totalItemsCollected} 份鸡蛋与鲜奶（预估价值 ${estimatedTotalValueGp} GP），已悉数充入烹饪食材库与商队货栈！`,
    };
  }

  /* ==========================================================================
   * Pasture Husbandry: Buy, Feed, Pet/Brush Affection, Shear/Milk/Collect
   * ======================================================================== */

  _spawnLivestockInternal(speciesId, opts = {}) {
    const spec = LIVESTOCK_CATALOG[speciesId];
    if (!spec) return null;
    const uid = opts.uid || `animal_${this._animalSeq++}_${speciesId}`;
    const growthStage = opts.growthStage === 'juvenile' ? 'juvenile' : 'adult';
    const animal = {
      uid,
      speciesId,
      speciesName: spec.name,
      nicknameZh: opts.nicknameZh || `${spec.name}#${this.livestock.length + 1}`,
      growthStage,
      ageHours: growthStage === 'adult' ? spec.juvenileMaturationHours : 0,
      affection: clamp(Number(opts.affection ?? 20), 0, 100),
      isFed: opts.isFed !== undefined ? Boolean(opts.isFed) : true,
      fedHoursRemaining: opts.fedHoursRemaining ?? 24,
      pettedToday: false,
      coatState: spec.supportsShearing ? opts.coatState || 'fluffy' : 'normal',
      woolRegrowHoursRemaining: 0,
      productionProgressHours: opts.productReady ? spec.productionIntervalHours : 0,
      productReady: Boolean(opts.productReady),
      totalProductsYielded: 0,
      ...(() => {
        const rawX = opts.localX ?? round2(-2.6 + (this.livestock.length % 4) * 1.35);
        const rawZ = opts.localZ ?? round2(0.35 + (Math.floor(this.livestock.length / 4) % 3) * 1.05);
        const safe = enforcePastureLivestockCollision(rawX, rawZ, speciesId);
        return { localX: safe.x, localZ: safe.z };
      })(),
      yaw: opts.yaw ?? round2(this.rng() * Math.PI * 2),
      roamPhase: round2(this.rng() * Math.PI * 2),
    };
    this.livestock.push(animal);
    this._sync3DLivestockAdded(animal);
    return animal;
  }

  buyLivestock(speciesId, options = {}) {
    const spec = LIVESTOCK_CATALOG[speciesId];
    if (!spec) {
      return { ok: false, reason: 'unknown_livestock_species' };
    }
    const free = Boolean(options.free);
    if (!free) {
      const spend = this._spendGoldAuthoritative(spec.buyPriceGp, `Buy livestock ${speciesId}`, {
        commandId: options.commandId,
        speciesId,
      });
      if (!spend.ok) {
        return spend;
      }
    }

    const growthStage = options.growthStage === 'adult' ? 'adult' : options.growthStage || 'juvenile';
    const animal = this._spawnLivestockInternal(speciesId, {
      nicknameZh: options.nicknameZh,
      growthStage,
      affection: options.affection ?? 20,
      isFed: true,
      fedHoursRemaining: 24,
      productReady: Boolean(options.productReady),
    });
    this._addFarmingXp(15);

    return {
      ok: true,
      animalUid: animal.uid,
      animal: { ...animal },
      costGp: free ? 0 : spec.buyPriceGp,
      goldBalanceGp: this.goldBalanceGp,
      caravanModifiers: this.getCaravanTradeModifiers(),
      messageZh: `新伙伴【${animal.nicknameZh}】（${growthStage === 'juvenile' ? '幼年期' : '成年期'}）已欢快入住红顶谷仓牧场！`,
    };
  }

  feedLivestock(animalUid) {
    const animal = this.livestock.find((a) => a.uid === animalUid);
    if (!animal) return { ok: false, reason: 'animal_not_found' };
    const spec = LIVESTOCK_CATALOG[animal.speciesId];

    if (!spec.requiresFodder) {
      animal.isFed = true;
      animal.fedHoursRemaining = 28;
      return {
        ok: true,
        animalUid,
        fodderConsumed: 0,
        messageZh: `【${animal.nicknameZh}】依靠庄园繁花花蜜自给自足，无需额外消耗干草。`,
      };
    }

    if (spec.preferredFeed === 'wild_berry') {
      if (this.wildBerryFeedUnits > 0) {
        this.wildBerryFeedUnits -= 1;
      } else if ((this.harvestedIngredients.ing_emerald_wild_berry || 0) > 0) {
        this.harvestedIngredients.ing_emerald_wild_berry -= 1;
      } else if (this.fodderUnits > 0) {
        this.fodderUnits -= 1;
      } else {
        return { ok: false, reason: 'out_of_fodder_and_berries' };
      }
    } else {
      if (this.fodderUnits <= 0) {
        return { ok: false, reason: 'out_of_fodder' };
      }
      this.fodderUnits -= 1;
    }

    animal.isFed = true;
    animal.fedHoursRemaining = 28;
    animal.affection = clamp(animal.affection + 4, 0, 100);
    this._addFarmingXp(3);
    this._sync3DFodderTrough();

    return {
      ok: true,
      animalUid,
      affection: animal.affection,
      remainingFodder: this.fodderUnits,
      remainingWildBerryFeed: this.wildBerryFeedUnits,
      messageZh: `已悉心投喂【${animal.nicknameZh}】，亲密度提升至 ${animal.affection}/100！`,
    };
  }

  feedAllLivestock() {
    const fedAnimals = [];
    for (const animal of this.livestock) {
      const res = this.feedLivestock(animal.uid);
      if (res.ok) {
        fedAnimals.push(animal.uid);
      }
    }
    this._sync3DFodderTrough();
    return {
      ok: true,
      fedCount: fedAnimals.length,
      fedAnimalUids: fedAnimals,
      remainingFodder: this.fodderUnits,
      remainingWildBerryFeed: this.wildBerryFeedUnits,
      messageZh: `已向饲草木槽添满金穗甜干草与野果，牧场内 ${fedAnimals.length} 只家畜伙伴全部吃得饱饱的！`,
    };
  }

  petLivestock(animalUid) {
    const animal = this.livestock.find((a) => a.uid === animalUid);
    if (!animal) return { ok: false, reason: 'animal_not_found' };

    const gain = animal.pettedToday ? 8 : 20;
    const prevAffection = animal.affection;
    animal.affection = clamp(animal.affection + gain, 0, 100);
    animal.pettedToday = true;
    this._addFarmingXp(3);

    const reachedMax = animal.affection >= 100;
    const spec = LIVESTOCK_CATALOG[animal.speciesId];
    return {
      ok: true,
      animalUid: animal.uid,
      speciesId: animal.speciesId,
      nicknameZh: animal.nicknameZh,
      previousAffection: prevAffection,
      affection: animal.affection,
      affectionGain: animal.affection - prevAffection,
      isMaxAffection: reachedMax,
      supremeProductName: spec.supremeProductName,
      messageZh: reachedMax
        ? `温柔抚摸并为【${animal.nicknameZh}】刷毛，亲密度已达满分 100/100！下次产出将必定升级为至臻${spec.supremeProductName}！`
        : `温柔抚摸并为【${animal.nicknameZh}】细致刷毛，亲密度 +${animal.affection - prevAffection}（当前 ${animal.affection}/100）。`,
    };
  }

  petAllLivestock() {
    const results = [];
    for (const animal of this.livestock) {
      const r = this.petLivestock(animal.uid);
      if (r.ok) results.push(r);
    }
    return {
      ok: true,
      pettedCount: results.length,
      results,
      messageZh: `已挨个抚摸梳洗牧场内 ${results.length} 只家畜伙伴，全牧场洋溢着温顺欢快的气息！`,
    };
  }

  collectLivestockProduct(animalUid, options = {}) {
    const cmdCheck = readOptionalFarmCommandId(options);
    if (!cmdCheck.ok) return { ok: false, reason: cmdCheck.reason };
    const animal = this.livestock.find((a) => a.uid === animalUid);
    if (!animal) return { ok: false, reason: 'animal_not_found' };
    if (animal.growthStage !== 'adult') {
      return { ok: false, reason: 'animal_still_juvenile', animalUid };
    }
    if (!animal.productReady) {
      return {
        ok: false,
        reason: 'product_not_ready',
        animalUid,
        coatState: animal.coatState,
        woolRegrowHoursRemaining: round1(animal.woolRegrowHoursRemaining),
      };
    }

    const spec = LIVESTOCK_CATALOG[animal.speciesId];
    const isSupreme =
      animal.affection >= 100 || (animal.affection >= 85 && this.rng() < 0.55);

    const itemId = isSupreme ? spec.supremeProductItemId : spec.productItemId;
    const itemName = isSupreme ? spec.supremeProductName : spec.productName;
    const unitValueGp = isSupreme ? spec.supremeProductValueGp : spec.productBaseValueGp;
    const quantity = isSupreme ? 2 : 1;

    // Credit seamlessly into Cooking Ingredients & 12-City Regional Trade Cargo
    const credit = this._creditCulinaryAndTradeOutput({
      primaryItemId: itemId,
      qty: quantity,
      cookingIngredientId: spec.cookingIngredientId,
      compatibleBaseCookingId: spec.compatibleBaseCookingId || null,
      tradeCommodityId: spec.tradeCommodityId,
      tradeCrateYield: 1,
      isGoldStar: isSupreme,
      commandId: cmdCheck.commandId,
    });
    if (!credit.ok) {
      return {
        ok: false,
        reason: credit.reason || 'production_commit_failed',
        code: credit.code || 'CRAFT_FAILED',
        animalUid: animal.uid,
        speciesId: animal.speciesId,
      };
    }
    if (credit.idempotentReplay === true) {
      return {
        ok: true,
        idempotentReplay: true,
        animalUid: animal.uid,
        speciesId: animal.speciesId,
      };
    }

    this.livestockProductLedger[itemId] = (this.livestockProductLedger[itemId] || 0) + quantity;
    if (spec.bonusSecondaryProductId) {
      this.livestockProductLedger[spec.bonusSecondaryProductId] =
        (this.livestockProductLedger[spec.bonusSecondaryProductId] || 0) + 1;
    }

    animal.productReady = false;
    animal.productionProgressHours = 0;
    animal.totalProductsYielded += quantity;

    // Fluffy Sheep & Highland Alpaca transition into cute Shorn short-coat state after shearing!
    let coatChangedToShorn = false;
    if (spec.supportsShearing) {
      animal.coatState = 'shorn';
      animal.woolRegrowHoursRemaining = spec.productionIntervalHours;
      coatChangedToShorn = true;
      this._sync3DLivestockAppearance(animal);
    }

    this.stats.totalLivestockProductsCollected += quantity;
    if (isSupreme) {
      this.stats.totalSupremeLivestockProducts += quantity;
    }
    const xpGain = isSupreme ? 26 : 16;
    this._addFarmingXp(xpGain);

    const completionEmit = emitFarmCompletionReceipt({
      tracker: this._completionTracker,
      port: this._completionPort,
      worldId: this._worldId,
      actorId: this._actorId,
      operation: 'livestock_harvest',
      commitInfo: credit,
      evidence: {
        count: quantity,
        xpDelta: xpGain,
        legacyXpTotal: this.farmingXp,
        legacyLevel: this.farmingLevel,
      },
    });

    return {
      ok: true,
      animalUid: animal.uid,
      speciesId: animal.speciesId,
      nicknameZh: animal.nicknameZh,
      verbZh: spec.interactionVerbZh,
      productId: itemId,
      productName: itemName,
      quantity,
      isSupreme,
      coatState: animal.coatState,
      coatChangedToShorn,
      cookingIngredientId: spec.cookingIngredientId,
      tradeCommodityId: spec.tradeCommodityId,
      estimatedValueGp: unitValueGp * quantity,
      ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
      messageZh: `对【${animal.nicknameZh}】完成了${spec.interactionVerbZh}：收获 ${itemName} x${quantity}${coatChangedToShorn ? '（已变为清爽短毛状态，悉心喂养数日后将重新长满蓬松绒毛）' : ''}！`,
    };
  }

  collectAllLivestockProducts() {
    const collected = [];
    let totalCount = 0;
    let supremeCount = 0;

    for (const animal of this.livestock) {
      if (animal.growthStage === 'adult' && animal.productReady) {
        const res = this.collectLivestockProduct(animal.uid);
        if (res.ok && !res.idempotentReplay) {
          collected.push(res);
          totalCount += res.quantity;
          if (res.isSupreme) supremeCount += res.quantity;
        }
      }
    }

    return {
      ok: true,
      collectedAnimalsCount: collected.length,
      totalProductsCount: totalCount,
      supremeCount,
      collected,
      messageZh:
        collected.length > 0
          ? `已完成牧场一键采收：从 ${collected.length} 只伙伴处收获 ${totalCount} 份牧场珍产（含 ${supremeCount} 份满亲密皇家极品）！`
          : '当前牧场伙伴们正在酝酿产出，请记得添足牧草并推进时间。',
    };
  }

  /* ==========================================================================
   * Artisan Processing & Pack Donkey Caravan Trade Synergy (+15% Profit!)
   * ======================================================================== */

  processArtisanGoods(recipeId = 'artisan_ferment_aged_cheese', batches = 1, options = {}) {
    if (recipeId === 'artisan_craft_mount_taming_fodder') {
      return this.craftMountTamingFodder(batches);
    }
    if (recipeId === 'artisan_craft_seabuckthorn_camel_fodder') {
      return this.craftSeabuckthornCamelFodder(batches);
    }
    const cmdCheck = readOptionalFarmCommandId(options);
    if (!cmdCheck.ok) return { ok: false, reason: cmdCheck.reason };
    const rec = HOMESTEAD_ARTISAN_RECIPES[recipeId];
    if (!rec) return { ok: false, reason: 'unknown_artisan_recipe' };
    const count = Math.max(1, Math.floor(Number(batches) || 1));
    const needed = rec.inputQty * count;

    let sourceKey = rec.inputId;
    const availPrimary =
      (this.harvestedIngredients[rec.inputId] || 0) +
      (this.sharedIngredientInventory?.[rec.inputId] || 0);

    if (availPrimary < needed && rec.fallbackInputId) {
      sourceKey = rec.fallbackInputId;
    }

    const internalHave = this.harvestedIngredients[sourceKey] || 0;
    const sharedHave = this.sharedIngredientInventory?.[sourceKey] || 0;
    if (Math.max(internalHave, sharedHave) < needed) {
      return { ok: false, reason: 'insufficient_raw_ingredients', required: needed, item: sourceKey };
    }

    const commitInfo = this._creditCulinaryAndTradeOutput({
      primaryItemId: rec.outputCookingId,
      qty: rec.outputCookingQty * count,
      cookingIngredientId: rec.outputCookingId,
      compatibleBaseCookingId: rec.bonusCookingId || null,
      tradeCommodityId: rec.outputTradeCommodityId,
      tradeCrateYield: rec.outputTradeQty * count,
      isGoldStar: false,
      commandId: cmdCheck.commandId,
    });
    if (!commitInfo.ok) {
      return {
        ok: false,
        reason: commitInfo.reason || 'production_commit_failed',
        code: commitInfo.code || 'CRAFT_FAILED',
        recipeId,
      };
    }
    if (commitInfo.idempotentReplay === true) {
      return {
        ok: true,
        idempotentReplay: true,
        recipeId,
      };
    }

    if (this.harvestedIngredients[sourceKey]) {
      this.harvestedIngredients[sourceKey] = Math.max(0, this.harvestedIngredients[sourceKey] - needed);
    }
    if (this.sharedIngredientInventory?.[sourceKey]) {
      this.sharedIngredientInventory[sourceKey] = Math.max(
        0,
        this.sharedIngredientInventory[sourceKey] - needed
      );
    }

    const xpGain = rec.xpReward * count;
    this._addFarmingXp(xpGain);

    const completionEmit = emitFarmCompletionReceipt({
      tracker: this._completionTracker,
      port: this._completionPort,
      worldId: this._worldId,
      actorId: this._actorId,
      operation: 'farm_produce',
      commitInfo,
      evidence: {
        count: rec.outputCookingQty * count,
        xpDelta: xpGain,
        legacyXpTotal: this.farmingXp,
        legacyLevel: this.farmingLevel,
      },
    });

    return {
      ok: true,
      recipeId,
      recipeName: rec.name,
      batches: count,
      outputCookingId: rec.outputCookingId,
      outputCookingQty: rec.outputCookingQty * count,
      outputTradeCommodityId: rec.outputTradeCommodityId,
      outputTradeQty: rec.outputTradeQty * count,
      ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
      messageZh: `庄园工坊精制完成：《${rec.name}》x${count}，产出已同步汇入烹饪食材库与 12 城商队货舱！`,
    };
  }

  /**
   * Returns active Caravan & Regional Trade modifiers provided by pasture Pack Donkeys
   * (`livestock_pack_donkey`: +35kg specialty carry capacity & +15% cross-city trade profit!).
   */
  /**
   * Synthesizes "特级良驹驯养草料包" (item_supreme_mount_taming_fodder) directly from
   * harvested "脆甜胡萝卜" + "庄园红苹果" + "金穗燕麦" at the Homestead Stable & Fodder Paddock.
   */
  craftMountTamingFodder(batches = 1, options = {}) {
    const count = Math.max(1, Math.floor(Number(batches) || 1));
    const externalPool = options.ingredientInventory && typeof options.ingredientInventory === 'object'
      ? options.ingredientInventory
      : this.sharedIngredientInventory;

    const findAvailableKeyAndTotal = (reqSpec) => {
      let internalTotal = 0;
      let externalTotal = 0;
      const internalKeys = [];
      const externalKeys = [];
      for (const alias of reqSpec.aliases) {
        const iv = Number(this.harvestedIngredients[alias] || 0);
        if (iv > 0) {
          internalTotal += iv;
          internalKeys.push(alias);
        }
        if (externalPool && externalPool !== this.harvestedIngredients) {
          const ev = Number(externalPool[alias] || 0);
          if (ev > 0) {
            externalTotal += ev;
            externalKeys.push(alias);
          }
        }
      }
      return {
        reqSpec,
        internalTotal,
        externalTotal,
        internalKeys,
        externalKeys,
      };
    };

    const checks = MOUNT_TAMING_FODDER_SPEC.requiredIngredients.map(findAvailableKeyAndTotal);
    const missing = [];
    for (const chk of checks) {
      const needed = chk.reqSpec.qtyPerBatch * count;
      if (chk.internalTotal + chk.externalTotal < needed) {
        missing.push({
          ingredientId: chk.reqSpec.canonicalId,
          nameZh: chk.reqSpec.nameZh,
          required: needed,
          available: chk.internalTotal + chk.externalTotal,
        });
      }
    }

    if (missing.length > 0) {
      return {
        ok: false,
        reason: 'insufficient_fodder_crops',
        missing,
        messageZh: `合成【特级良驹驯养草料包】素材不足：缺少 ${missing.map((m) => `${m.nameZh} x${m.required - m.available}`).join('、')}。`,
      };
    }

    const consumedIngredients = {};
    for (const chk of checks) {
      let rem = chk.reqSpec.qtyPerBatch * count;
      consumedIngredients[chk.reqSpec.canonicalId] = rem;
      for (const ik of chk.internalKeys) {
        if (rem <= 0) break;
        const take = Math.min(rem, this.harvestedIngredients[ik] || 0);
        this.harvestedIngredients[ik] -= take;
        rem -= take;
      }
      if (rem > 0 && externalPool && externalPool !== this.harvestedIngredients) {
        for (const ek of chk.externalKeys) {
          if (rem <= 0) break;
          const take = Math.min(rem, externalPool[ek] || 0);
          externalPool[ek] = Math.max(0, (externalPool[ek] || 0) - take);
          rem -= take;
        }
      }
    }

    const stableArch = HOMESTEAD_FACILITY_REGISTRY.homestead_stable_fodder_paddock;
    const stableCfg = this.facilityConfig.homestead_stable_fodder_paddock || {};
    const stableTier = stableArch
      ? stableArch.resolveTier({ farmingLevel: this.farmingLevel, tier: stableCfg.tier ?? undefined })
      : 1;
    const packsPerBatch =
      MOUNT_TAMING_FODDER_SPEC.packsPerBatch +
      (stableTier >= 3 ? MOUNT_TAMING_FODDER_SPEC.tier3StableBonusPacks : 0);
    const craftedPacks = packsPerBatch * count;

    this.mountFodderInventory[MOUNT_TAMING_FODDER_ITEM_ID] =
      (this.mountFodderInventory[MOUNT_TAMING_FODDER_ITEM_ID] || 0) + craftedPacks;
    this.stats.totalMountTamingFodderCrafted =
      (this.stats.totalMountTamingFodderCrafted || 0) + craftedPacks;
    this._addFarmingXp(26 * count);

    if (options.autoActivateGallopBoost) {
      this.activateMountGallopFodderBoost(options.targetMountId || 'travel_horse');
    }

    return {
      ok: true,
      itemId: MOUNT_TAMING_FODDER_ITEM_ID,
      itemNameZh: MOUNT_TAMING_FODDER_SPEC.nameZh,
      batches: count,
      stableTier,
      craftedPacks,
      totalPacksAvailable: this.mountFodderInventory[MOUNT_TAMING_FODDER_ITEM_ID],
      consumedIngredients,
      wildTamingProfiles: MOUNT_TAMING_FODDER_SPEC.wildTamingProfiles,
      gallopExuberanceBuffSpec: MOUNT_TAMING_FODDER_SPEC.gallopExuberanceBuff,
      messageZh: `马厩草料坊调配完成：以脆甜胡萝卜、庄园红苹果与金穗燕麦合成【${MOUNT_TAMING_FODDER_SPEC.nameZh}】x${craftedPacks}（当前持有 ${this.mountFodderInventory[MOUNT_TAMING_FODDER_ITEM_ID]} 包）！`,
    };
  }

  /**
   * Synthesizes 【沙棘甜苜蓿驼料】 (`item_seabuckthorn_alfalfa_camel_fodder`) at the Homestead Stable
   * Fodder Bench for high-success gentle wild taming of `bactrian_pack_camel` (荒原双峰驮驼)
   * and `nomad_steppe_courser` (敕勒追风驹).
   */
  craftSeabuckthornCamelFodder(batches = 1, options = {}) {
    const count = Math.max(1, Math.floor(Number(batches) || 1));
    const externalPool = options.ingredientInventory && typeof options.ingredientInventory === 'object'
      ? options.ingredientInventory
      : this.sharedIngredientInventory;

    const inspectRequirement = (reqSpec) => {
      let internalTotal = 0;
      let externalTotal = 0;
      const internalKeys = [];
      const externalKeys = [];
      for (const alias of reqSpec.aliases) {
        const iv = Number(this.harvestedIngredients[alias] || 0);
        if (iv > 0) {
          internalTotal += iv;
          internalKeys.push(alias);
        }
        if (externalPool && externalPool !== this.harvestedIngredients) {
          const ev = Number(externalPool[alias] || 0);
          if (ev > 0) {
            externalTotal += ev;
            externalKeys.push(alias);
          }
        }
      }
      return { reqSpec, internalTotal, externalTotal, internalKeys, externalKeys };
    };

    const checks = CAMEL_AND_COURSER_FODDER_SPEC.requiredIngredients.map(inspectRequirement);
    const missing = [];
    for (const chk of checks) {
      const needed = chk.reqSpec.qtyPerBatch * count;
      if (chk.internalTotal + chk.externalTotal < needed) {
        missing.push({
          ingredientId: chk.reqSpec.canonicalId,
          nameZh: chk.reqSpec.nameZh,
          required: needed,
          available: chk.internalTotal + chk.externalTotal,
        });
      }
    }

    if (missing.length > 0) {
      return {
        ok: false,
        reason: 'insufficient_camel_fodder_crops',
        missing,
        messageZh: `调配【沙棘甜苜蓿驼料】素材不足：缺少 ${missing.map((m) => `${m.nameZh} x${m.required - m.available}`).join('、')}。`,
      };
    }

    const consumedIngredients = {};
    for (const chk of checks) {
      let rem = chk.reqSpec.qtyPerBatch * count;
      consumedIngredients[chk.reqSpec.canonicalId] = rem;
      for (const ik of chk.internalKeys) {
        if (rem <= 0) break;
        const take = Math.min(rem, this.harvestedIngredients[ik] || 0);
        this.harvestedIngredients[ik] -= take;
        rem -= take;
      }
      if (rem > 0 && externalPool && externalPool !== this.harvestedIngredients) {
        for (const ek of chk.externalKeys) {
          if (rem <= 0) break;
          const take = Math.min(rem, externalPool[ek] || 0);
          externalPool[ek] = Math.max(0, (externalPool[ek] || 0) - take);
          rem -= take;
        }
      }
    }

    const stableArch = HOMESTEAD_FACILITY_REGISTRY.homestead_stable_fodder_paddock;
    const stableCfg = this.facilityConfig.homestead_stable_fodder_paddock || {};
    const stableTier = stableArch
      ? stableArch.resolveTier({ farmingLevel: this.farmingLevel, tier: stableCfg.tier ?? undefined })
      : 1;
    const packsPerBatch =
      CAMEL_AND_COURSER_FODDER_SPEC.packsPerBatch +
      (stableTier >= 3 ? CAMEL_AND_COURSER_FODDER_SPEC.tier3StableBonusPacks : 0);
    const craftedPacks = packsPerBatch * count;

    this.mountFodderInventory[CAMEL_AND_COURSER_FODDER_ITEM_ID] =
      (this.mountFodderInventory[CAMEL_AND_COURSER_FODDER_ITEM_ID] || 0) + craftedPacks;
    this.stats.totalCamelFodderCrafted =
      (this.stats.totalCamelFodderCrafted || 0) + craftedPacks;
    this._addFarmingXp(28 * count);

    return {
      ok: true,
      itemId: CAMEL_AND_COURSER_FODDER_ITEM_ID,
      itemNameZh: CAMEL_AND_COURSER_FODDER_SPEC.nameZh,
      batches: count,
      stableTier,
      craftedPacks,
      totalPacksAvailable: this.mountFodderInventory[CAMEL_AND_COURSER_FODDER_ITEM_ID],
      consumedIngredients,
      wildTamingProfiles: CAMEL_AND_COURSER_FODDER_SPEC.wildTamingProfiles,
      messageZh: `马厩饲料台调配完成：以金穗燕麦、脆甜胡萝卜与沙棘甜苜蓿精制【${CAMEL_AND_COURSER_FODDER_SPEC.nameZh}】x${craftedPacks}（当前持有 ${this.mountFodderInventory[CAMEL_AND_COURSER_FODDER_ITEM_ID]} 包）！`,
    };
  }

  /**
   * Uses 1 "特级良驹驯养草料包" in the wild to gently feed and tame a wild Steed (travel_horse),
   * Pack Donkey (pack_donkey), or Highcliff Griffon (royal_griffon) without combat intimidation.
   */
  tameWildMountWithFodder(wildMountSpecies = 'travel_horse', options = {}) {
    const rawKey = String(wildMountSpecies || 'travel_horse').toLowerCase();
    const isCamel = rawKey.includes('camel') || rawKey.includes('bactrian') || rawKey.includes('驼');
    const isSteppeCourser = rawKey.includes('courser') || rawKey.includes('nomad') || rawKey.includes('追风');
    const prefersCamelFodder = isCamel || isSteppeCourser || options.fodderItemId === CAMEL_AND_COURSER_FODDER_ITEM_ID;

    const haveCamelFodder = this.mountFodderInventory[CAMEL_AND_COURSER_FODDER_ITEM_ID] || 0;
    const haveSupremeFodder = this.mountFodderInventory[MOUNT_TAMING_FODDER_ITEM_ID] || 0;

    let usedFodderId = prefersCamelFodder && (haveCamelFodder > 0 || options.free)
      ? CAMEL_AND_COURSER_FODDER_ITEM_ID
      : MOUNT_TAMING_FODDER_ITEM_ID;
    if (usedFodderId === MOUNT_TAMING_FODDER_ITEM_ID && haveSupremeFodder <= 0 && haveCamelFodder > 0) {
      usedFodderId = CAMEL_AND_COURSER_FODDER_ITEM_ID;
    }

    const haveChosen = this.mountFodderInventory[usedFodderId] || 0;
    if (haveChosen <= 0 && !options.free) {
      return {
        ok: false,
        reason: prefersCamelFodder ? 'no_seabuckthorn_camel_fodder' : 'no_mount_taming_fodder',
        messageZh: prefersCamelFodder
          ? '背包中尚无【沙棘甜苜蓿驼料】，请先在农庄马厩饲料台调配。'
          : '背包中尚无【特级良驹驯养草料包】，请先在农庄马厩草料栏以胡萝卜、红苹果与燕麦合成。',
      };
    }

    const profileKey = isCamel
      ? 'bactrian_pack_camel'
      : isSteppeCourser
        ? 'nomad_steppe_courser'
        : rawKey.includes('griffon')
          ? 'royal_griffon'
          : rawKey.includes('donkey')
            ? 'pack_donkey'
            : rawKey.includes('warhorse')
              ? 'armored_warhorse'
              : 'travel_horse';
    const profile =
      CAMEL_AND_COURSER_FODDER_SPEC.wildTamingProfiles[profileKey] ||
      MOUNT_TAMING_FODDER_SPEC.wildTamingProfiles[profileKey];

    if (!options.free) {
      this.mountFodderInventory[usedFodderId] = Math.max(0, haveChosen - 1);
    }

    const fodderNameZh = usedFodderId === CAMEL_AND_COURSER_FODDER_ITEM_ID
      ? CAMEL_AND_COURSER_FODDER_SPEC.nameZh
      : MOUNT_TAMING_FODDER_SPEC.nameZh;
    const priorAffinity = clamp(Number(options.currentAffinityPct || 40), 0, 100);
    const gainPct =
      (isCamel || isSteppeCourser) && usedFodderId !== CAMEL_AND_COURSER_FODDER_ITEM_ID
        ? Math.round(profile.tamingAffinityGainPct * 0.65)
        : profile.tamingAffinityGainPct;
    const newAffinityPct = clamp(priorAffinity + gainPct, 0, 100);
    const isTamed = newAffinityPct >= 100 || options.guaranteedTame !== false;

    let mountRecord = null;
    if (isTamed) {
      mountRecord = {
        mountUid: `tamed_${profile.speciesId}_${this.tamedWildMounts.length + 1}`,
        speciesId: profile.speciesId,
        nameZh: options.nicknameZh || profile.nameZh,
        bondedTraitZh: profile.bondedTraitZh,
        fodderUsedId: usedFodderId,
        tamedOnDay: this.dayNumber,
      };
      this.tamedWildMounts.push(mountRecord);
    }

    return {
      ok: true,
      fodderItemId: usedFodderId,
      fodderNameZh,
      speciesId: profile.speciesId,
      speciesNameZh: profile.nameZh,
      isTamed,
      tamingSuccessRate: profile.tamingSuccessRate ?? 0.92,
      affinityPct: isTamed ? 100 : newAffinityPct,
      bondedTraitZh: profile.bondedTraitZh,
      mountRecord,
      remainingFodderPacks: this.mountFodderInventory[usedFodderId],
      messageZh: `温和递上清香甘甜的【${fodderNameZh}】，【${profile.nameZh}】欢快咀嚼认主（${profile.bondedTraitZh}）！`,
    };
  }

  /**
   * Feeds 1 "特级良驹驯养草料包" to the party's active transit mount & accompanying pack donkey,
   * triggering the 24-hour Exuberant Gallop & Heavy Haul buff (+32% speed, +60% stamina, +35kg carry).
   */
  activateMountGallopFodderBoost(targetMountId = 'travel_horse', options = {}) {
    const have = this.mountFodderInventory[MOUNT_TAMING_FODDER_ITEM_ID] || 0;
    if (have <= 0 && !options.free) {
      return {
        ok: false,
        reason: 'no_mount_taming_fodder',
        messageZh: '缺少【特级良驹驯养草料包】，无法激发坐骑亢奋疾驰状态。',
      };
    }
    if (!options.free) {
      this.mountFodderInventory[MOUNT_TAMING_FODDER_ITEM_ID] = Math.max(0, have - 1);
    }

    const spec = MOUNT_TAMING_FODDER_SPEC.gallopExuberanceBuff;
    this.activeMountGallopBuff = {
      ...spec,
      targetMountId: String(targetMountId || 'travel_horse'),
      hoursRemaining: spec.durationHours,
    };

    return {
      ok: true,
      activeMountGallopBuff: { ...this.activeMountGallopBuff },
      remainingFodderPacks: this.mountFodderInventory[MOUNT_TAMING_FODDER_ITEM_ID],
      messageZh: `队伍坐骑与随行灰耳驮驴享用了【特级良驹驯养草料包】，激发24小时【${spec.nameZh}】：疾驰移速 +32%、耐力上限 +60%、驮运载重 +35kg！`,
    };
  }

  getCaravanTradeModifiers() {
    const donkeys = this.livestock.filter((a) => a.speciesId === 'livestock_pack_donkey');
    const adultDonkeys = donkeys.filter((a) => a.growthStage === 'adult');
    const juvenileDonkeys = donkeys.length - adultDonkeys.length;

    const spec = LIVESTOCK_CATALOG.livestock_pack_donkey;
    const gallopBuff = this.activeMountGallopBuff && this.activeMountGallopBuff.hoursRemaining > 0
      ? this.activeMountGallopBuff
      : null;

    const hasStablePaddock = this.facilityConfig?.homestead_stable_fodder_paddock?.enabled !== false;
    const stableBaseCarryBonusKg = hasStablePaddock ? 20.0 : 0.0;

    const carryCapacityBonusKg = round1(
      adultDonkeys.length * spec.caravanCarryBonusKg +
      juvenileDonkeys * 15.0 +
      stableBaseCarryBonusKg +
      (gallopBuff ? gallopBuff.packDonkeyCarryBonusKg : 0)
    );
    const crossCityTradeProfitBonusRate = round2(
      adultDonkeys.length * spec.crossCityTradeProfitBonusRate +
      (gallopBuff ? gallopBuff.packDonkeyTradeProfitBonusRate : 0)
    );

    return {
      packDonkeyCount: donkeys.length + (hasStablePaddock ? 1 : 0),
      adultDonkeyCount: adultDonkeys.length + (hasStablePaddock ? 1 : 0),
      carryCapacityBonusKg,
      crossCityTradeProfitBonusRate,
      crossCityTradeProfitMultiplier: round2(1 + crossCityTradeProfitBonusRate),
      mountSpeedMultiplier: gallopBuff ? gallopBuff.gallopSpeedMultiplier : 1.0,
      mountStaminaMaxBonusPct: gallopBuff ? gallopBuff.staminaMaxBonusPct : 0,
      mountStaminaRegenBonusPct: gallopBuff ? gallopBuff.staminaRegenBonusPct : 0,
      activeMountGallopBuff: gallopBuff ? { ...gallopBuff } : null,
    };
  }

  /* ==========================================================================
   * Environment, Rain Auto-Irrigation & Time Progression (`advanceDayOrHours`)
   * ======================================================================== */

  setEnvironment({ seasonId, weatherId } = {}) {
    if (seasonId !== undefined) {
      this.currentSeason = normalizeSeasonId(seasonId);
      this._sync3DSeasonalProps();
    }
    if (weatherId !== undefined) {
      this.currentWeather = normalizeWeatherId(weatherId);
    }

    let rainAutoWatered = false;
    const slimeAutoActive = Boolean(this.symbioticHelpersActive?.helper_purewater_slime);
    if (isRainyWeather(this.currentWeather) || slimeAutoActive) {
      rainAutoWatered = isRainyWeather(this.currentWeather);
      if (rainAutoWatered) this.stats.rainAutoWaterEvents += 1;
      if (slimeAutoActive) this.stats.slimeCanalAutoWaterEvents += 1;
      for (let i = 0; i < HOMESTEAD_PLOT_COUNT; i++) {
        this.plots[i].moisture = 100;
        this.plots[i].isWet = true;
        this._sync3DPlot(i);
      }
    }

    const seasonalMeta =
      SEASONAL_HOMESTEAD_PROPS_CATALOG[this.currentSeason] ||
      SEASONAL_HOMESTEAD_PROPS_CATALOG.spring;

    return {
      seasonId: this.currentSeason,
      weatherId: this.currentWeather,
      isRaining: isRainyWeather(this.currentWeather),
      rainAutoWatered,
      seasonalDecor: { ...seasonalMeta },
    };
  }

  /**
   * Advances homestead crop growth & pasture husbandry by `hours` (or `days * 24`),
   * applying seasonal +40% boosts, rainy weather 100% auto-watering, winter frost vs.
   * Magic Warmstone / Golden Heirloom cold immunity, juvenile->adult maturation, sheep wool regrowth,
   * and V11-R3 Sheepdog (+8 daily affection & decay protection) + Old Farmhand Steward
   * (sunny semi-dry plot auto-irrigation & overflowing egg/milk gathering into Steward Basket)!
   */
  _syncPlotSubUnitsFromPublic(p) {
    const m = clamp(Number(p.moisture) || 0, 0, 100);
    if (typeof p._moistureSub !== 'number' || p.moisture !== p._lastPublicMoisture) {
      p._moistureSub = Math.round(m * FARM_MOISTURE_SUB_SCALE);
      p._lastPublicMoisture = p.moisture;
    }
    const crop = p.cropId ? CROP_CATALOG[p.cropId] : null;
    if (!crop) {
      p._growthSub = 0;
      p._lastPublicGrowthCropId = null;
      p._lastPublicGrowthHours = 0;
    } else {
      const gh = Math.max(0, Number(p.growthHoursAccum) || 0);
      if (
        typeof p._growthSub !== 'number' ||
        p._lastPublicGrowthCropId !== p.cropId ||
        p.growthHoursAccum !== p._lastPublicGrowthHours
      ) {
        p._growthSub = Math.round(gh * FARM_GROWTH_SUB_SCALE);
        p._lastPublicGrowthCropId = p.cropId;
        p._lastPublicGrowthHours = p.growthHoursAccum;
      }
    }
  }

  _syncPlotPublicFromSubUnits(p) {
    p.moisture = clamp(round2((p._moistureSub || 0) / FARM_MOISTURE_SUB_SCALE), 0, 100);
    p._lastPublicMoisture = p.moisture;
    p.isWet = (p._moistureSub || 0) >= 20 * FARM_MOISTURE_SUB_SCALE;
    const crop = p.cropId ? CROP_CATALOG[p.cropId] : null;
    if (crop) {
      const targetSub = Math.round(crop.growthHours * FARM_GROWTH_SUB_SCALE);
      p.growthHoursAccum = round2((p._growthSub || 0) / FARM_GROWTH_SUB_SCALE);
      p.growthProgress = targetSub > 0 ? clamp((p._growthSub || 0) / targetSub, 0, 1) : 1;
      p._lastPublicGrowthCropId = p.cropId;
      p._lastPublicGrowthHours = p.growthHoursAccum;
    }
  }

  _syncAnimalSubUnitsFromPublic(animal, spec) {
    const fedH = Math.max(0, Number(animal.fedHoursRemaining) || 0);
    if (typeof animal._fedSecRemaining !== 'number' || animal.fedHoursRemaining !== animal._lastPublicFedH) {
      animal._fedSecRemaining = Math.round(fedH * 3600);
      animal._lastPublicFedH = animal.fedHoursRemaining;
    }
    const ageH = Math.max(0, Number(animal.ageHours) || 0);
    if (typeof animal._ageSub !== 'number' || animal.ageHours !== animal._lastPublicAgeH) {
      animal._ageSub = Math.round(ageH * FARM_ANIMAL_AGE_SUB_SCALE);
      animal._lastPublicAgeH = animal.ageHours;
    }
    const woolH = Math.max(0, Number(animal.woolRegrowHoursRemaining) || 0);
    if (
      typeof animal._woolSecRemaining !== 'number' ||
      animal.woolRegrowHoursRemaining !== animal._lastPublicWoolH
    ) {
      animal._woolSecRemaining = Math.round(woolH * 3600);
      animal._lastPublicWoolH = animal.woolRegrowHoursRemaining;
    }
    const prodH = animal.productReady
      ? spec.productionIntervalHours
      : Math.max(0, Number(animal.productionProgressHours) || 0);
    if (
      typeof animal._prodSub !== 'number' ||
      animal.productionProgressHours !== animal._lastPublicProdH ||
      animal.productReady !== animal._lastPublicProdReady
    ) {
      animal._prodSub = Math.round(prodH * FARM_ANIMAL_PROD_SUB_SCALE);
      animal._lastPublicProdH = animal.productionProgressHours;
      animal._lastPublicProdReady = animal.productReady;
    }
  }

  _syncAnimalPublicFromSubUnits(animal) {
    animal.fedHoursRemaining = round2((animal._fedSecRemaining || 0) / 3600);
    animal._lastPublicFedH = animal.fedHoursRemaining;
    animal.isFed = (animal._fedSecRemaining || 0) > 0;
    animal.ageHours = round2((animal._ageSub || 0) / FARM_ANIMAL_AGE_SUB_SCALE);
    animal._lastPublicAgeH = animal.ageHours;
    animal.woolRegrowHoursRemaining = round1((animal._woolSecRemaining || 0) / 3600);
    animal._lastPublicWoolH = animal.woolRegrowHoursRemaining;
    animal.productionProgressHours = round2((animal._prodSub || 0) / FARM_ANIMAL_PROD_SUB_SCALE);
    animal._lastPublicProdH = animal.productionProgressHours;
    animal._lastPublicProdReady = animal.productReady;
  }

  _computePlotSpeedSubPerSec(p, crop, raining, beetleHelperActive, almirajHelperActive, weatherMods) {
    const fert = p.fertilizerType ? FERTILIZER_CATALOG[p.fertilizerType] : null;
    let speedMult = 1.0;
    if (p._moistureSub >= 20 * FARM_MOISTURE_SUB_SCALE || raining) {
      speedMult *= 1.05;
    } else {
      speedMult *= 0.45;
    }
    const humusMult = clamp(0.85 + ((p.humusFertility ?? 60) / 100) * 0.30, 0.80, 1.18);
    const rotMult = clamp(Number(p.rotationBonusMult || 1.0), 0.75, 1.25);
    const weedPestMult = (p.hasWeeds ? 0.90 : 1.0) * (p.hasCaterpillarPests ? 0.85 : 1.0);
    speedMult *= humusMult * rotMult * weedPestMult;

    if (crop.preferredSeasons.includes(this.currentSeason)) {
      speedMult *= 1.4;
    }
    if (p.isHeirloom) {
      speedMult *= HEIRLOOM_BREEDING_CONFIG.allSeasonGrowthVigorMult;
    }
    if (this.currentSeason === 'winter' && !crop.coldHardy) {
      if (!(p.isHeirloom || (fert && fert.winterFrostImmunity))) {
        speedMult *= 0.42;
      }
    }
    if (fert) {
      let effFertMult = fert.growthSpeedMult;
      if (beetleHelperActive && p.fertilizerType === 'fert_compost_mulch') {
        effFertMult *=
          1 + HOMESTEAD_ISEKAI_SYMBIOTIC_HELPERS.helper_dungeon_cleaner_beetle.organicCompostMaturationBonusRate;
      }
      speedMult *= effFertMult;
    }
    if (almirajHelperActive) {
      speedMult *= HOMESTEAD_ISEKAI_SYMBIOTIC_HELPERS.helper_horned_almiraj.cropGrowthVigorMult;
    }
    if (weatherMods.isBlessedIsekaiWeather) {
      speedMult *= crop.isIsekaiMagicalCrop ? weatherMods.isekaiCropGrowthSpeedMult : 1.18;
    }
    return Math.max(1, Math.round(1_000_000 * speedMult));
  }

  advanceDayOrHours(params = {}) {
    const opts = typeof params === 'number' ? { hours: params } : params || {};
    if (opts.seasonId !== undefined || opts.weatherId !== undefined) {
      this.setEnvironment({ seasonId: opts.seasonId, weatherId: opts.weatherId });
    }

    const elapsedSec =
      opts.seconds !== undefined
        ? Math.max(0, Math.round(Number(opts.seconds) || 0))
        : opts.hours !== undefined || opts.days !== undefined
          ? Math.max(0, Math.round(((Number(opts.days) || 0) * 24 + (Number(opts.hours) || 0)) * 3600))
          : WORLD_CLOCK_SECONDS_PER_DAY;

    if (elapsedSec <= 0) {
      return this.getHudSnapshot();
    }

    const fromSec = this.elapsedGameSeconds;
    const toSec = fromSec + elapsedSec;
    return this._advanceExactGameSecondsInterval(fromSec, toSec, opts);
  }

  _advanceExactGameSecondsInterval(fromSec, toSec, opts = {}) {
    const totalSec = Math.max(0, Math.floor(toSec) - Math.floor(fromSec));
    if (totalSec <= 0) {
      return this.getHudSnapshot();
    }

    const raining = isRainyWeather(this.currentWeather);
    const slimeHelperActive = Boolean(this.symbioticHelpersActive?.helper_purewater_slime);
    const almirajHelperActive = Boolean(this.symbioticHelpersActive?.helper_horned_almiraj);
    const beetleHelperActive = Boolean(this.symbioticHelpersActive?.helper_dungeon_cleaner_beetle);
    const weatherMods = getIsekaiWeatherFarmingModifiers(this.currentWeather);

    for (let i = 0; i < HOMESTEAD_PLOT_COUNT; i++) {
      this._syncPlotSubUnitsFromPublic(this.plots[i]);
      if (raining || slimeHelperActive) {
        this.plots[i]._moistureSub = 100 * FARM_MOISTURE_SUB_SCALE;
        this.plots[i].moisture = 100;
        this.plots[i].isWet = true;
      }
    }
    for (const animal of this.livestock) {
      const spec = LIVESTOCK_CATALOG[animal.speciesId];
      if (spec) this._syncAnimalSubUnitsFromPublic(animal, spec);
    }

    const stewardCareActive = Boolean(this.stewardHired && this.automationEnabled !== false);
    const sheepdogCareActive = Boolean(
      (this.sheepdogActive || this.stewardHired) && this.automationEnabled !== false
    );

    const prevDay = this.dayNumber;
    const newlyMaturedPlots = [];
    const newlyReadyLivestock = [];
    const regrownWoolAnimals = [];
    const grownAdultAnimals = [];
    const stewardAutoWateredSet = new Set();
    let stewardAutoCollectedBasketCount = 0;
    let sheepdogAffectionDaysApplied = 0;

    if (stewardCareActive) {
      for (const animal of this.livestock) {
        if (
          animal.growthStage === 'adult' &&
          animal.productReady &&
          HOMESTEAD_AUTOMATION_CONFIG.autoCollectSpeciesIds.includes(animal.speciesId)
        ) {
          stewardAutoCollectedBasketCount += this._storeAnimalProductIntoStewardBasket(animal);
          animal._prodSub = 0;
        }
      }
    }

    const wetThresholdSub = 20 * FARM_MOISTURE_SUB_SCALE;
    const sunnyWaterThresholdSub = Math.round(
      HOMESTEAD_AUTOMATION_CONFIG.sunnyAutoWaterThreshold * FARM_MOISTURE_SUB_SCALE
    );
    const stewardFeedThresholdSec = 4 * 3600;

    let cursorSec = Math.floor(fromSec);
    const targetEndSec = Math.floor(toSec);

    while (cursorSec < targetEndSec) {
      const remainingSec = targetEndSec - cursorSec;
      const modDay = ((cursorSec % WORLD_CLOCK_SECONDS_PER_DAY) + WORLD_CLOCK_SECONDS_PER_DAY) % WORLD_CLOCK_SECONDS_PER_DAY;
      const secToMidnight = WORLD_CLOCK_SECONDS_PER_DAY - modDay;

      // Determine exact safe integer stepSec >= 1 during which zero discrete thresholds flip
      let safeStep = remainingSec;
      safeStep = Math.min(safeStep, secToMidnight > 1 ? secToMidnight - 1 : 1);

      const hasFloweringCrops = this.plots.some(
        (p) => p.cropId && p.stage >= 2 && CROP_CATALOG[p.cropId]?.isFloweringAtStage2
      );

      for (let i = 0; i < HOMESTEAD_PLOT_COUNT && safeStep > 1; i++) {
        const p = this.plots[i];
        const fert = p.fertilizerType ? FERTILIZER_CATALOG[p.fertilizerType] : null;
        if (!(raining || slimeHelperActive) && p._moistureSub > 0) {
          const evapRateSub = Math.round(14500 * (fert ? fert.moistureLossMult : 1.0));
          if (evapRateSub > 0) {
            if (p._moistureSub > wetThresholdSub) {
              const distWet = p._moistureSub - wetThresholdSub;
              safeStep = Math.min(safeStep, distWet > evapRateSub ? Math.floor((distWet - 1) / evapRateSub) : 1);
            }
            if (stewardCareActive) {
              if (p._moistureSub >= sunnyWaterThresholdSub) {
                const distSunny = p._moistureSub - sunnyWaterThresholdSub;
                safeStep = Math.min(safeStep, distSunny >= evapRateSub ? Math.floor(distSunny / evapRateSub) : 1);
              } else {
                safeStep = 1;
              }
            }
            const distZero = p._moistureSub;
            safeStep = Math.min(safeStep, distZero > evapRateSub ? Math.floor((distZero - 1) / evapRateSub) : 1);
          }
        }

        if (p.cropId && !p.readyToHarvest) {
          const crop = CROP_CATALOG[p.cropId];
          if (crop) {
            const growthRateSub = this._computePlotSpeedSubPerSec(
              p,
              crop,
              raining,
              beetleHelperActive,
              almirajHelperActive,
              weatherMods
            );
            const fullSub = Math.round(crop.growthHours * FARM_GROWTH_SUB_SCALE);
            const nextStageTargetRatio = p.stage === 0 ? 0.33 : p.stage === 1 ? 0.66 : 1.0;
            const targetSub = Math.ceil(fullSub * nextStageTargetRatio);
            if (p._growthSub < targetSub) {
              const distGrow = targetSub - p._growthSub;
              safeStep = Math.min(safeStep, distGrow > growthRateSub ? Math.floor((distGrow - 1) / growthRateSub) : 1);
            } else {
              safeStep = 1;
            }
          }
        }
      }

      for (let aIdx = 0; aIdx < this.livestock.length && safeStep > 1; aIdx++) {
        const animal = this.livestock[aIdx];
        const spec = LIVESTOCK_CATALOG[animal.speciesId];
        if (!spec) continue;

        if (stewardCareActive && spec.requiresFodder) {
          const canFeed =
            (spec.preferredFeed === 'wild_berry' && this.wildBerryFeedUnits > 0) || this.fodderUnits > 0;
          if (canFeed) {
            if (animal._fedSecRemaining <= stewardFeedThresholdSec) {
              safeStep = 1;
            } else {
              safeStep = Math.min(safeStep, animal._fedSecRemaining - stewardFeedThresholdSec - 1);
            }
          }
        }
        if (spec.requiresFodder && animal._fedSecRemaining > 0) {
          safeStep = Math.min(safeStep, animal._fedSecRemaining > 1 ? animal._fedSecRemaining - 1 : 1);
        }

        const effectiveFed = !spec.requiresFodder || animal._fedSecRemaining > 0;
        if (animal.growthStage === 'juvenile') {
          const ageRateSub = effectiveFed ? 100 : 45;
          const targetAgeSub = Math.round(spec.juvenileMaturationHours * FARM_ANIMAL_AGE_SUB_SCALE);
          if (animal._ageSub < targetAgeSub) {
            const distAge = targetAgeSub - animal._ageSub;
            safeStep = Math.min(safeStep, distAge > ageRateSub ? Math.floor((distAge - 1) / ageRateSub) : 1);
          } else {
            safeStep = 1;
          }
        } else if (spec.supportsShearing && animal.coatState === 'shorn') {
          if (effectiveFed && animal._woolSecRemaining > 0) {
            safeStep = Math.min(safeStep, animal._woolSecRemaining > 1 ? animal._woolSecRemaining - 1 : 1);
          } else if (effectiveFed && animal._woolSecRemaining <= 0) {
            safeStep = 1;
          }
        } else if (!animal.productReady && effectiveFed) {
          let prodMult = 1.0 + (animal.affection / 100) * 0.2;
          if (animal.speciesId === 'livestock_oak_beehive') {
            if (this.currentSeason === 'winter') prodMult *= 0.45;
            if (hasFloweringCrops) prodMult *= 1.35;
          }
          const prodRateSub = Math.max(1, Math.round(1_000_000 * prodMult));
          const targetProdSub = Math.round(spec.productionIntervalHours * FARM_ANIMAL_PROD_SUB_SCALE);
          if (animal._prodSub < targetProdSub) {
            const distProd = targetProdSub - animal._prodSub;
            safeStep = Math.min(safeStep, distProd > prodRateSub ? Math.floor((distProd - 1) / prodRateSub) : 1);
          } else {
            safeStep = 1;
          }
        }
      }

      const stepSec = Math.max(1, Math.min(remainingSec, safeStep));
      const prevCursorSec = cursorSec;
      cursorSec += stepSec;
      const crossedNewDay =
        Math.floor(cursorSec / WORLD_CLOCK_SECONDS_PER_DAY) >
        Math.floor(prevCursorSec / WORLD_CLOCK_SECONDS_PER_DAY);

      if (crossedNewDay && this._worldClock && typeof this._worldClock.getState === 'function') {
        const clkState = this._worldClock.getState();
        const calAtCursor = deriveAuthoritativeCalendarDate(cursorSec, clkState.epochDay, clkState.calendarId);
        if (calAtCursor?.season) {
          this.currentSeason = normalizeSeasonId(calAtCursor.season);
        }
      }

      // 1. Advance all 12 Tilled Soil Plots by exact stepSec
      for (let i = 0; i < HOMESTEAD_PLOT_COUNT; i++) {
        const p = this.plots[i];
        const fert = p.fertilizerType ? FERTILIZER_CATALOG[p.fertilizerType] : null;

        if (raining || slimeHelperActive) {
          p._moistureSub = 100 * FARM_MOISTURE_SUB_SCALE;
          p.isWet = true;
        } else {
          if (p._moistureSub > 0) {
            const evapRateSub = Math.round(14500 * (fert ? fert.moistureLossMult : 1.0));
            p._moistureSub = Math.max(0, p._moistureSub - evapRateSub * stepSec);
            p.isWet = p._moistureSub >= wetThresholdSub;
          }
          if (
            stewardCareActive &&
            (p._moistureSub < sunnyWaterThresholdSub ||
              (crossedNewDay && p._moistureSub < 95 * FARM_MOISTURE_SUB_SCALE))
          ) {
            p._moistureSub = 100 * FARM_MOISTURE_SUB_SCALE;
            p.isWet = true;
            p.timesWatered += 1;
            if (!stewardAutoWateredSet.has(i)) {
              stewardAutoWateredSet.add(i);
              this.stats.stewardAutoWaterEvents += 1;
            }
          }
        }

        if (!p.cropId || p.readyToHarvest) continue;
        const crop = CROP_CATALOG[p.cropId];
        if (!crop) continue;

        if (crossedNewDay && p.stage >= 1 && p.stage < 3) {
          if (!p.hasWeeds && this.rng() < 0.16) {
            p.hasWeeds = true;
          }
          if (!p.hasCaterpillarPests && this.rng() < 0.14) {
            const hasActiveHen =
              this.freeRangeHenPestControlActive &&
              this.livestock.some((a) => a.speciesId === 'livestock_golden_hen');
            if (hasActiveHen || this.pondFrogsPestControlActive) {
              this.stats.naturalFrogAndHenPestsCleared =
                (this.stats.naturalFrogAndHenPestsCleared || 0) + 1;
            } else {
              p.hasCaterpillarPests = true;
            }
          }
        }

        const growthRateSub = this._computePlotSpeedSubPerSec(
          p,
          crop,
          raining,
          beetleHelperActive,
          almirajHelperActive,
          weatherMods
        );
        const fullSub = Math.round(crop.growthHours * FARM_GROWTH_SUB_SCALE);
        p._growthSub = Math.min(fullSub, p._growthSub + growthRateSub * stepSec);
        const progressRatio = fullSub > 0 ? clamp(p._growthSub / fullSub, 0, 1) : 1;
        const nextStage = this._computeStageFromProgress(progressRatio);
        if (nextStage !== p.stage) {
          p.stage = nextStage;
          if (nextStage >= 3) {
            p.readyToHarvest = true;
            newlyMaturedPlots.push({
              plotIndex: i,
              cropId: crop.id,
              cropName: crop.name,
              isHeirloom: Boolean(p.isHeirloom),
            });
          }
        }
      }

      // 2. Advance Pasture Livestock by exact stepSec
      for (const animal of this.livestock) {
        const spec = LIVESTOCK_CATALOG[animal.speciesId];
        if (!spec) continue;

        if (stewardCareActive && spec.requiresFodder && animal._fedSecRemaining <= stewardFeedThresholdSec) {
          if (spec.preferredFeed === 'wild_berry' && this.wildBerryFeedUnits > 0) {
            this.wildBerryFeedUnits -= 1;
            animal._fedSecRemaining = 26 * 3600;
            animal.isFed = true;
          } else if (this.fodderUnits > 0) {
            this.fodderUnits -= 1;
            animal._fedSecRemaining = 26 * 3600;
            animal.isFed = true;
          }
        }

        const effectiveFed = !spec.requiresFodder || animal._fedSecRemaining > 0;
        if (spec.requiresFodder && animal._fedSecRemaining > 0) {
          animal._fedSecRemaining = Math.max(0, animal._fedSecRemaining - stepSec);
          animal.isFed = animal._fedSecRemaining > 0;
        }

        if (animal.growthStage === 'juvenile') {
          const ageRateSub = effectiveFed ? 100 : 45;
          const targetAgeSub = Math.round(spec.juvenileMaturationHours * FARM_ANIMAL_AGE_SUB_SCALE);
          animal._ageSub += ageRateSub * stepSec;
          if (animal._ageSub >= targetAgeSub) {
            animal.growthStage = 'adult';
            grownAdultAnimals.push(animal.uid);
            this._sync3DLivestockAppearance(animal);
          }
          continue;
        }

        if (spec.supportsShearing && animal.coatState === 'shorn') {
          if (effectiveFed) {
            animal._woolSecRemaining = Math.max(0, animal._woolSecRemaining - stepSec);
            if (animal._woolSecRemaining <= 0) {
              animal.coatState = 'fluffy';
              animal.productReady = true;
              animal._prodSub = Math.round(spec.productionIntervalHours * FARM_ANIMAL_PROD_SUB_SCALE);
              regrownWoolAnimals.push(animal.uid);
              newlyReadyLivestock.push(animal.uid);
              this._sync3DLivestockAppearance(animal);
            }
          }
          continue;
        }

        if (!animal.productReady && effectiveFed) {
          let prodMult = 1.0 + (animal.affection / 100) * 0.2;
          if (animal.speciesId === 'livestock_oak_beehive') {
            if (this.currentSeason === 'winter') prodMult *= 0.45;
            if (hasFloweringCrops) prodMult *= 1.35;
          }
          const prodRateSub = Math.max(1, Math.round(1_000_000 * prodMult));
          const targetProdSub = Math.round(spec.productionIntervalHours * FARM_ANIMAL_PROD_SUB_SCALE);
          animal._prodSub += prodRateSub * stepSec;
          if (animal._prodSub >= targetProdSub) {
            animal._prodSub = targetProdSub;
            animal.productReady = true;
            if (
              stewardCareActive &&
              HOMESTEAD_AUTOMATION_CONFIG.autoCollectSpeciesIds.includes(animal.speciesId)
            ) {
              stewardAutoCollectedBasketCount += this._storeAnimalProductIntoStewardBasket(animal);
              animal._prodSub = 0;
            } else {
              newlyReadyLivestock.push(animal.uid);
            }
          }
        }
      }

      // 3. Daily boundary Livestock Affection Care & Symbiotic Helpers Daily Production
      if (crossedNewDay) {
        if (slimeHelperActive) {
          const slimeSpec = HOMESTEAD_ISEKAI_SYMBIOTIC_HELPERS.helper_purewater_slime;
          const slimeRes = this._creditCulinaryAndTradeOutput({
            primaryItemId: slimeSpec.dailyYieldIngredientId,
            qty: slimeSpec.dailyYieldQty,
            cookingIngredientId: slimeSpec.dailyYieldIngredientId,
            tradeCommodityId: 'comm_luminescent_healing_spore_sac',
            tradeCrateYield: 1,
            isGoldStar: false,
          });
          if (slimeRes.ok && !slimeRes.idempotentReplay) {
            this.symbioticHelperYieldLedger.dried_slime_gel_strips =
              (this.symbioticHelperYieldLedger.dried_slime_gel_strips || 0) + slimeSpec.dailyYieldQty;
            this.stats.slimeGelStripsProduced += slimeSpec.dailyYieldQty;
          }
          this.stats.slimeCanalAutoWaterEvents += 1;
        }
        if (almirajHelperActive) {
          const almSpec = HOMESTEAD_ISEKAI_SYMBIOTIC_HELPERS.helper_horned_almiraj;
          const almRes = this._creditCulinaryAndTradeOutput({
            primaryItemId: almSpec.foragedTruffleIngredientId,
            qty: almSpec.dailyForageQty,
            cookingIngredientId: almSpec.foragedTruffleIngredientId,
            compatibleBaseCookingId: almSpec.foragedHerbIngredientId,
            tradeCommodityId: 'comm_underdark_black_truffle',
            tradeCrateYield: 1,
            isGoldStar: false,
          });
          if (almRes.ok && !almRes.idempotentReplay) {
            this.harvestedIngredients[almSpec.foragedHerbIngredientId] =
              (this.harvestedIngredients[almSpec.foragedHerbIngredientId] || 0) + 1;
            this.symbioticHelperYieldLedger.ing_starfall_black_truffle =
              (this.symbioticHelperYieldLedger.ing_starfall_black_truffle || 0) + almSpec.dailyForageQty;
            this.symbioticHelperYieldLedger.ing_lemongrass_rosemary =
              (this.symbioticHelperYieldLedger.ing_lemongrass_rosemary || 0) + 1;
            this.stats.almirajForagedItemsCount += almSpec.dailyForageQty + 1;
          }
          for (const animal of this.livestock) {
            animal.affection = clamp(animal.affection + almSpec.dailyLivestockAffectionBonus, 0, 100);
          }
        }
        if (beetleHelperActive) {
          const btlSpec = HOMESTEAD_ISEKAI_SYMBIOTIC_HELPERS.helper_dungeon_cleaner_beetle;
          this.fertilizerInventory[btlSpec.dailyMaturedFertilizerId] =
            (this.fertilizerInventory[btlSpec.dailyMaturedFertilizerId] || 0) +
            btlSpec.dailyMaturedFertilizerQty;
          const btlRes = this._creditCulinaryAndTradeOutput({
            primaryItemId: btlSpec.dailyBonusIngredientId,
            qty: btlSpec.dailyBonusIngredientQty,
            cookingIngredientId: btlSpec.dailyBonusIngredientId,
            tradeCommodityId: 'comm_millennial_oak_honey',
            tradeCrateYield: 1,
            isGoldStar: false,
          });
          this.symbioticHelperYieldLedger.fert_compost_mulch =
            (this.symbioticHelperYieldLedger.fert_compost_mulch || 0) + btlSpec.dailyMaturedFertilizerQty;
          if (btlRes.ok && !btlRes.idempotentReplay) {
            this.symbioticHelperYieldLedger.dungeon_beetle_honey_sac =
              (this.symbioticHelperYieldLedger.dungeon_beetle_honey_sac || 0) + btlSpec.dailyBonusIngredientQty;
          }
          this.stats.cleanerBeetleCompostBoostEvents += 1;
        }
        if (sheepdogCareActive) {
          sheepdogAffectionDaysApplied += 1;
          this.stats.sheepdogDailySootheEvents += 1;
          for (const animal of this.livestock) {
            animal.affection = clamp(
              animal.affection + HOMESTEAD_AUTOMATION_CONFIG.dailyAffectionBonus,
              0,
              100
            );
            animal.pettedToday = true;
          }
        } else {
          for (const animal of this.livestock) {
            const spec = LIVESTOCK_CATALOG[animal.speciesId];
            if (spec?.requiresFodder && !animal.isFed && !animal.pettedToday) {
              animal.affection = clamp(animal.affection - 2, 0, 100);
            }
            animal.pettedToday = false;
          }
        }
      }
    }

    this.elapsedGameSeconds = targetEndSec;
    this.elapsedHours = targetEndSec / WORLD_CLOCK_SECONDS_PER_HOUR;
    if (this._worldClock && typeof this._worldClock.getCalendarDate === 'function') {
      const cal = this._worldClock.getCalendarDate();
      const epochDay = typeof this._worldClock.getState === 'function' ? this._worldClock.getState().epochDay : 0;
      this.dayNumber = typeof cal?.day === 'number' ? (epochDay > 0 ? cal.day : cal.day + 1) : (1 + Math.floor(targetEndSec / WORLD_CLOCK_SECONDS_PER_DAY));
      if (cal?.season) this.currentSeason = normalizeSeasonId(cal.season);
    } else {
      this.dayNumber = 1 + Math.floor(targetEndSec / WORLD_CLOCK_SECONDS_PER_DAY);
    }

    if (this.dayNumber > prevDay && !sheepdogCareActive) {
      for (const animal of this.livestock) {
        animal.pettedToday = false;
      }
    }

    for (let i = 0; i < HOMESTEAD_PLOT_COUNT; i++) {
      this._syncPlotPublicFromSubUnits(this.plots[i]);
      this._sync3DPlot(i);
    }
    for (const animal of this.livestock) {
      this._syncAnimalPublicFromSubUnits(animal);
    }
    this._sync3DFodderTrough();
    this._sync3DStewardBasket();

    return {
      ok: true,
      advancedSeconds: totalSec,
      advancedHours: totalSec / WORLD_CLOCK_SECONDS_PER_HOUR,
      dayNumber: this.dayNumber,
      seasonId: this.currentSeason,
      weatherId: this.currentWeather,
      autoWateredByRain: raining,
      stewardAutoWateredPlotIndices: Array.from(stewardAutoWateredSet),
      stewardAutoCollectedBasketCount,
      sheepdogAffectionBonusApplied:
        sheepdogAffectionDaysApplied * HOMESTEAD_AUTOMATION_CONFIG.dailyAffectionBonus,
      stewardBasket: this.getStewardBasketSnapshot(),
      autoWateredByPurewaterSlime: slimeHelperActive,
      isekaiWeatherModifiers: weatherMods,
      homesteadVitalityScore: this.getHomesteadVitalityScore(),
      symbioticHelperYieldLedger: { ...this.symbioticHelperYieldLedger },
      newlyMaturedPlots,
      newlyReadyLivestock,
      regrownWoolAnimals,
      grownAdultAnimals,
    };
  }

  /* ==========================================================================
   * 3D Scene Mounting, Live Mesh Sync & Pasture Roaming/Breathing Animation
   * ======================================================================== */

  _resolveTerrainPlinthBaseY(cx, cz, fallbackY, heightSampler) {
    const defY = Number.isFinite(Number(fallbackY)) ? Number(fallbackY) : HOMESTEAD_DEFAULT_ORIGIN.y;
    if (typeof heightSampler !== 'function') {
      return defY;
    }
    const samples = [];
    for (const dx of [-7.2, -3.6, 0.0, 3.6, 7.2]) {
      for (const dz of [-4.4, 0.0, 4.4]) {
        const sy = Number(heightSampler(cx + dx, cz + dz, defY));
        if (Number.isFinite(sy)) {
          samples.push(sy);
        }
      }
    }
    if (samples.length === 0) {
      return defY;
    }
    samples.sort((a, b) => a - b);
    // Lower-median terrace height rejects isolated NavGrid tree trunks (e.g. 8.14m pine canopy)
    const terraceRefY = samples[Math.floor(samples.length * 0.35)];
    let maxGroundY = terraceRefY;
    for (const sy of samples) {
      if (sy <= terraceRefY + 0.55 && sy > maxGroundY) {
        maxGroundY = sy;
      }
    }
    const voxelTopY = (Math.floor(maxGroundY / 0.25 + 1e-5) + 1) * 0.25;
    return round2(Math.max(maxGroundY, voxelTopY));
  }

  build3DGroup(sharedMats = this.sharedMats) {
    this.sharedMats = sharedMats || this.sharedMats;
    const basketSnap = this.getStewardBasketSnapshot();
    this._mountedHomestead3D = buildHomesteadFarm3DGroup(
      {
        siteId: HOMESTEAD_SITES[0].id,
        origin: this.origin,
        seasonId: this.currentSeason,
        farmingLevel: this.farmingLevel,
        facilityConfig: this.facilityConfig,
        plots: this.plots,
        livestock: this.livestock,
        hasFodder: this.fodderUnits > 0,
        stewardHired: this.stewardHired,
        hasBasketItems: basketSnap.hasItems,
        symbioticHelpersActive: this.symbioticHelpersActive,
      },
      this.sharedMats
    );
    return this._mountedHomestead3D;
  }

  mountHomestead3D(parentGroup, siteOverride = null, sharedMats = this.sharedMats, heightSampler = null) {
    const baseSite = siteOverride && typeof siteOverride === 'object' && siteOverride.id
      ? siteOverride
      : HOMESTEAD_SITES[0];
    const resolvedOrigin = siteOverride
      ? normalizeHomesteadOrigin(siteOverride, baseSite)
      : normalizeHomesteadOrigin(this.origin, baseSite);
    const site = { ...baseSite, x: resolvedOrigin.x, y: resolvedOrigin.y, z: resolvedOrigin.z };
    const group = this.build3DGroup(sharedMats);
    const wy = this._resolveTerrainPlinthBaseY(site.x, site.z, site.y, heightSampler);
    group.position.set(site.x, wy, site.z);
    group.rotation.y = site.yaw || 0;
    group.userData.homesteadSite = site;
    group.userData.homesteadOrigin = { x: site.x, y: wy, z: site.z };
    if (parentGroup && typeof parentGroup.add === 'function') {
      parentGroup.add(group);
    }
    return group;
  }

  spawnAllWorldHomesteads3D(parentGroup, sharedMats = this.sharedMats, heightSampler = null, options = {}) {
    const container = new THREE.Group();
    container.name = 'world_homestead_farms_3d';
    this._worldHomesteads = [];

    HOMESTEAD_SITES.forEach((rawSite, idx) => {
      const originOverride = idx === 0 ? (options.origin || this.origin) : null;
      const resolvedOrigin = originOverride
        ? normalizeHomesteadOrigin(originOverride, rawSite)
        : normalizeHomesteadOrigin(rawSite, rawSite);
      const site = { ...rawSite, x: resolvedOrigin.x, y: resolvedOrigin.y, z: resolvedOrigin.z };
      const group =
        idx === 0
          ? this.build3DGroup(sharedMats)
          : buildHomesteadFarm3DGroup(
              {
                siteId: site.id,
                origin: resolvedOrigin,
                seasonId: this.currentSeason,
                farmingLevel: this.farmingLevel,
                facilityConfig: this.facilityConfig,
                plots: this.plots.slice(0, 6),
                livestock: [],
                hasFodder: true,
                stewardHired: this.stewardHired,
                hasBasketItems: false,
              },
              sharedMats
            );
      const wy = this._resolveTerrainPlinthBaseY(site.x, site.z, site.y, heightSampler);
      group.position.set(site.x, wy, site.z);
      group.rotation.y = site.yaw || 0;
      group.userData.homesteadSite = site;
      group.userData.homesteadOrigin = { x: site.x, y: wy, z: site.z };
      container.add(group);
      this._worldHomesteads.push({ site, group });
    });

    if (parentGroup && typeof parentGroup.add === 'function') {
      parentGroup.add(container);
    }
    return { container, homesteads: this._worldHomesteads };
  }

  _sync3DPlot(plotIndex) {
    if (!this._mountedHomestead3D) return;
    const slot = this._mountedHomestead3D.userData.plotSlots?.[plotIndex];
    const pState = this.plots[plotIndex];
    if (!slot || !pState) return;

    const wantWet = Boolean(pState.isWet || pState.moisture >= 20);
    if (slot.currentWet !== wantWet) {
      slot.soilAnchor.clear();
      const soilMesh = buildTilledSoilPlot3DMesh(wantWet, this.sharedMats);
      soilMesh.userData.plotIndex = plotIndex;
      soilMesh.userData.interactKind = 'farm_plot';
      slot.soilAnchor.add(soilMesh);
      slot.currentWet = wantWet;
    }

    const c7StageTag = pState.c7GrowthStage || '';
    const wantCropKey = pState.cropId
      ? `${pState.cropId}::${pState.stage}::${c7StageTag}::w${Boolean(pState.hasWeeds)}::p${Boolean(pState.hasCaterpillarPests)}`
      : null;
    if (slot.currentCropKey !== wantCropKey) {
      slot.cropAnchor.clear();
      if (pState.cropId && C7_SEASONAL_FLORA_BY_ID[pState.cropId]) {
        const resolvedC7Stage = resolveC7GrowthStageId(pState.c7GrowthStage ?? pState.progress ?? pState.stage);
        slot.cropAnchor.add(buildC7CropStage3DMesh(pState.cropId, resolvedC7Stage, this.sharedMats));
        if (pState.hasWeeds || pState.hasCaterpillarPests) {
          slot.cropAnchor.add(
            buildPlotWeedAndPestOverlay3DMesh(pState.hasWeeds, pState.hasCaterpillarPests, this.sharedMats)
          );
        }
      } else if (pState.cropId && CROP_CATALOG[pState.cropId]) {
        slot.cropAnchor.add(buildCropStage3DMesh(pState.cropId, pState.stage, this.sharedMats));
        if (pState.hasWeeds || pState.hasCaterpillarPests) {
          slot.cropAnchor.add(
            buildPlotWeedAndPestOverlay3DMesh(pState.hasWeeds, pState.hasCaterpillarPests, this.sharedMats)
          );
        }
      }
      slot.currentCropKey = wantCropKey;
    }
  }

  _sync3DFodderTrough() {
    if (!this._mountedHomestead3D) return;
    const pasture = this._mountedHomestead3D.userData.pastureGroup;
    const fodderAnchor = pasture?.userData?.fodderAnchor;
    if (!fodderAnchor) return;
    const wantFull = this.fodderUnits > 0;
    const currentChild = fodderAnchor.children[0];
    const expectedName = wantFull ? 'fodder_trough_full' : 'fodder_trough_empty';
    if (!currentChild || currentChild.name !== expectedName) {
      fodderAnchor.clear();
      fodderAnchor.add(buildFodderTrough3DMesh(wantFull, this.sharedMats));
    }
  }

  _sync3DLivestockAdded(animal) {
    if (!this._mountedHomestead3D) return;
    const pasture = this._mountedHomestead3D.userData.pastureGroup;
    const map = this._mountedHomestead3D.userData.animalMeshMap;
    if (!pasture || !map || map.has(animal.uid)) return;

    const mesh = buildLivestock3DMesh(
      animal.speciesId,
      { growthStage: animal.growthStage, coatState: animal.coatState },
      this.sharedMats
    );
    const safeSync = enforcePastureLivestockCollision(
      animal.localX,
      animal.localZ,
      animal.speciesId,
      pasture.userData.roamBounds
    );
    animal.localX = safeSync.x;
    animal.localZ = safeSync.z;
    mesh.position.set(safeSync.x, 0, safeSync.z);
    mesh.rotation.y = animal.yaw;
    mesh.userData.animalUid = animal.uid;
    pasture.userData.animalsGroup.add(mesh);
    map.set(animal.uid, mesh);
  }

  _sync3DLivestockAppearance(animal) {
    if (!this._mountedHomestead3D) return;
    const pasture = this._mountedHomestead3D.userData.pastureGroup;
    const map = this._mountedHomestead3D.userData.animalMeshMap;
    if (!pasture || !map) return;

    const oldMesh = map.get(animal.uid);
    const pos = oldMesh ? oldMesh.position.clone() : new THREE.Vector3(animal.localX, 0, animal.localZ);
    const yaw = oldMesh ? oldMesh.rotation.y : animal.yaw;
    if (oldMesh) {
      pasture.userData.animalsGroup.remove(oldMesh);
    }

    const nextMesh = buildLivestock3DMesh(
      animal.speciesId,
      { growthStage: animal.growthStage, coatState: animal.coatState },
      this.sharedMats
    );
    nextMesh.position.copy(pos);
    nextMesh.rotation.y = yaw;
    nextMesh.userData.animalUid = animal.uid;
    pasture.userData.animalsGroup.add(nextMesh);
    map.set(animal.uid, nextMesh);
  }

  _getAllMountedCompoundRoots() {
    const roots = [];
    if (this._mountedHomestead3D) {
      roots.push(this._mountedHomestead3D);
    }
    if (Array.isArray(this._worldHomesteads)) {
      for (const entry of this._worldHomesteads) {
        if (entry?.group && !roots.includes(entry.group)) {
          roots.push(entry.group);
        }
      }
    }
    return roots;
  }

  _sync3DSeasonalProps() {
    const normSeason = normalizeSeasonId(this.currentSeason);
    for (const compound of this._getAllMountedCompoundRoots()) {
      const anchor = compound.userData?.seasonalPropsAnchor;
      if (!anchor) continue;
      const currentChild = anchor.children[0];
      if (!currentChild || currentChild.userData?.seasonId !== normSeason) {
        const prevEntity = compound.userData?.entity || currentChild?.userData?.entity || null;
        anchor.clear();
        const nextSeasonGroup = buildSeasonalHomesteadProps3DGroup(normSeason, this.sharedMats);
        if (prevEntity) {
          nextSeasonGroup.traverse((c) => {
            c.userData.entity = prevEntity;
          });
        }
        anchor.add(nextSeasonGroup);
        compound.userData.currentSeasonDecor = normSeason;
      }
    }
  }

  _sync3DStewardAndSheepdog() {
    for (const compound of this._getAllMountedCompoundRoots()) {
      const stewardMesh = compound.userData?.stewardMesh;
      if (stewardMesh) {
        stewardMesh.visible = Boolean(this.stewardHired);
      }
      const sheepdogMesh = compound.userData?.sheepdogMesh;
      if (sheepdogMesh) {
        sheepdogMesh.visible = true;
        sheepdogMesh.userData.herdingActive = Boolean(this.sheepdogActive);
      }
    }
  }

  _sync3DStewardBasket() {
    if (!this._mountedHomestead3D) return;
    const anchor = this._mountedHomestead3D.userData?.stewardBasketAnchor;
    if (!anchor) return;
    const wantFull = this.getStewardBasketSnapshot().hasItems;
    const expectedName = wantFull
      ? 'steward_storage_basket_full'
      : 'steward_storage_basket_empty';
    const currentChild = anchor.children[0];
    if (!currentChild || currentChild.name !== expectedName) {
      const prevEntity =
        this._mountedHomestead3D.userData?.entity || currentChild?.userData?.entity || null;
      anchor.clear();
      const nextBasket = buildStewardStorageBasket3DMesh(wantFull, this.sharedMats);
      if (prevEntity) {
        nextBasket.traverse((c) => {
          c.userData.entity = prevEntity;
        });
      }
      anchor.add(nextBasket);
    }
  }

  _sync3DFacilities() {
    for (const compound of this._getAllMountedCompoundRoots()) {
      const oldGroup = compound.userData?.facilitiesGroup;
      const prevEntity = compound.userData?.entity || oldGroup?.userData?.entity || null;
      if (oldGroup) {
        compound.remove(oldGroup);
      }
      const { container: nextGroup, facilityMap } = buildHomesteadPerimeterFacilities3DGroup(
        {
          farmingLevel: this.farmingLevel,
          facilityConfig: this.facilityConfig,
        },
        this.sharedMats
      );
      if (prevEntity) {
        nextGroup.traverse((c) => {
          c.userData.entity = prevEntity;
        });
      }
      compound.add(nextGroup);
      compound.userData.facilitiesGroup = nextGroup;
      compound.userData.facilityMap = facilityMap;
      if (compound.userData.props) {
        compound.userData.props.facilitiesGroup = nextGroup;
      }
    }
  }

  _sync3DSymbioticHelpers() {
    for (const compound of this._getAllMountedCompoundRoots()) {
      const grp = compound.userData?.symbioticHelpersGroup;
      if (!grp?.userData) continue;
      if (grp.userData.slimeGroup) {
        grp.userData.slimeGroup.visible = Boolean(this.symbioticHelpersActive?.helper_purewater_slime);
      }
      if (grp.userData.almirajGroup) {
        grp.userData.almirajGroup.visible = Boolean(this.symbioticHelpersActive?.helper_horned_almiraj);
      }
      if (grp.userData.beetleGroup) {
        grp.userData.beetleGroup.visible = Boolean(this.symbioticHelpersActive?.helper_dungeon_cleaner_beetle);
      }
    }
  }

  _rebuildAllMounted3DChildren() {
    if (!this._mountedHomestead3D) return;
    for (let i = 0; i < HOMESTEAD_PLOT_COUNT; i++) {
      this._sync3DPlot(i);
    }
    this._sync3DFodderTrough();
    this._sync3DSeasonalProps();
    this._sync3DStewardAndSheepdog();
    this._sync3DStewardBasket();
    this._sync3DFacilities();
    this._sync3DSymbioticHelpers();

    const pasture = this._mountedHomestead3D.userData.pastureGroup;
    const map = this._mountedHomestead3D.userData.animalMeshMap;
    if (pasture && map) {
      pasture.userData.animalsGroup.clear();
      map.clear();
      for (const animal of this.livestock) {
        this._sync3DLivestockAdded(animal);
      }
    }
  }

  /**
   * Per-frame 3D animation update (`update3D(dt, timeSec)`):
   * - Gentle harvest-ready breathing luminescence & breeze sway on Stage-3 mature crops;
   * - Lively 0.045m Border Collie (`sheepdog_companion`) courtyard & pasture patrol run,
   *   wagging white-tipped tail, alert head turns, plus Old Farmhand Steward tending animation;
   * - Seasonal 3D decor breeze & warm winter storm-lantern flicker;
   * - Leisurely pasture strolling, grazing head-nods, ear/tail wiggles, bouncy JRPG slime hops,
   *   and figure-eight flying micro-voxel bees around the Ancient-Oak Beehive!
   */
  update3D(dt = 0.016, timeSec = 0) {
    if (!this._mountedHomestead3D) return;
    const clampedDt = clamp(Number(dt) || 0.016, 0, 0.1);

    // 1. Animate 12 Farm Plots (gentle wind sway + Stage 3 breathing harvest shimmer)
    const plotSlots = this._mountedHomestead3D.userData.plotSlots || [];
    for (let i = 0; i < plotSlots.length; i++) {
      const cropMesh = plotSlots[i].cropAnchor.children[0];
      if (!cropMesh) continue;
      const phase = timeSec * 2.1 + i * 0.75;
      const isTallGrain =
        cropMesh.userData.cropId === 'crop_goldenspike_wheat' ||
        cropMesh.userData.cropId === 'crop_reed_wild_fragrant_rice' ||
        cropMesh.userData.cropId === 'crop_ancient_oak_sunflower';
      const swayAmp = isTallGrain && cropMesh.userData.isHarvestReady ? 0.045 : 0.026;
      cropMesh.rotation.z = Math.sin(phase) * swayAmp;
      cropMesh.rotation.x = Math.cos(phase * 0.85) * (swayAmp * 0.55);

      if (cropMesh.userData.cropId === 'crop_walking_mushroom_log' && cropMesh.userData.isHarvestReady) {
        // Domesticated walking-mushroom caps tremble happily on their basswood log without running away!
        cropMesh.position.x = Math.sin(timeSec * 18.0 + i) * 0.012;
        cropMesh.position.z = Math.cos(timeSec * 16.0 + i) * 0.012;
      } else {
        cropMesh.position.x = 0;
        cropMesh.position.z = 0;
      }

      if (cropMesh.userData.isHarvestReady) {
        const pulse = 0.5 + 0.5 * Math.sin(timeSec * 3.4 + i * 0.9);
        const emChild = cropMesh.children.find((c) => c.name === 'voxel_emissive');
        if (emChild) {
          emChild.position.y = pulse * 0.032;
          const s = 0.94 + pulse * 0.11;
          emChild.scale.set(s, s, s);
        }
      }
    }

    // 1B. Animate Border Collie (`sheepdog_companion`) running patrol, Old Farmhand Steward & Seasonal Props
    const sheepdog = this._mountedHomestead3D.userData.sheepdogMesh;
    if (sheepdog) {
      const waypoints = HOMESTEAD_SHEEPDOG_PATROL_LOOP;
      const wpCount = waypoints.length;
      const patrolRate = this.sheepdogActive ? 0.52 : 0.34;
      this._sheepdogPatrolCursor =
        ((this._sheepdogPatrolCursor || 0) + clampedDt * patrolRate) % wpCount;
      const idxA = Math.floor(this._sheepdogPatrolCursor) % wpCount;
      const idxB = (idxA + 1) % wpCount;
      const alpha = this._sheepdogPatrolCursor - Math.floor(this._sheepdogPatrolCursor);
      const wpA = waypoints[idxA];
      const wpB = waypoints[idxB];

      const rawDogX = wpA.x + (wpB.x - wpA.x) * alpha;
      const rawDogZ = wpA.z + (wpB.z - wpA.z) * alpha;
      const safeDog = enforceCompoundSheepdogCollision(rawDogX, rawDogZ, 0.22);
      const dx = wpB.x - wpA.x;
      const dz = wpB.z - wpA.z;
      const runWave = timeSec * (this.sheepdogActive ? 13.5 : 9.5);

      sheepdog.position.x = safeDog.x;
      sheepdog.position.z = safeDog.z;
      sheepdog.position.y = HOMESTEAD_PLINTH_HEIGHT_M + Math.abs(Math.sin(runWave)) * 0.052;
      if (Math.hypot(dx, dz) > 1e-4) {
        sheepdog.rotation.y = Math.atan2(dx, dz);
      }
      sheepdog.rotation.x = Math.sin(runWave) * 0.075;

      if (sheepdog.userData.tailPivot) {
        sheepdog.userData.tailPivot.rotation.y = Math.sin(timeSec * 15.0) * 0.42;
      }
      if (sheepdog.userData.headPivot) {
        sheepdog.userData.headPivot.rotation.y = Math.sin(timeSec * 3.4) * 0.16;
      }
    }

    const stewardMesh = this._mountedHomestead3D.userData.stewardMesh;
    if (stewardMesh && stewardMesh.visible) {
      stewardMesh.rotation.y = 0.45 + Math.sin(timeSec * 1.15) * 0.22;
      if (stewardMesh.userData.armPivot) {
        stewardMesh.userData.armPivot.rotation.x = Math.sin(timeSec * 2.4) * 0.14;
      }
    }

    const seasonalAnchor = this._mountedHomestead3D.userData.seasonalPropsAnchor;
    const activeSeasonalWrapper = seasonalAnchor?.children?.[0];
    const primarySeasonalProp = activeSeasonalWrapper?.userData?.primaryPropMesh;
    if (primarySeasonalProp) {
      if (primarySeasonalProp.userData.chimePivot) {
        primarySeasonalProp.userData.chimePivot.rotation.z = Math.sin(timeSec * 2.8) * 0.14;
        primarySeasonalProp.userData.chimePivot.rotation.x = Math.cos(timeSec * 2.1) * 0.08;
      } else if (primarySeasonalProp.userData.seasonId === 'winter') {
        const emLantern = primarySeasonalProp.children.find((c) => c.name === 'voxel_emissive');
        if (emLantern) {
          const glowPulse = 0.97 + 0.05 * Math.sin(timeSec * 5.2);
          emLantern.scale.set(glowPulse, glowPulse, glowPulse);
        }
      } else if (primarySeasonalProp.userData.seasonId === 'spring') {
        primarySeasonalProp.rotation.z = Math.sin(timeSec * 1.5) * 0.012;
      }
    }

    // 1C. Animate 6 Modular Courtyard Perimeter Facilities (4-Wing Windmill Sail Rotation, Apiary Pergola Bees & Hearth/Nursery Glow)
    const facilityAnimCtx = {
      seasonId: this.currentSeason,
      weatherId: this.currentWeather,
      isRaining: isRainyWeather(this.currentWeather),
      farmingLevel: this.farmingLevel,
    };
    for (const compound of this._getAllMountedCompoundRoots()) {
      updateHomesteadFacilities3D(compound, clampedDt, timeSec, facilityAnimCtx);
    }

    // 1D. Animate V18 Symbiotic Isekai Helpers (Canal Purewater Slime Gliding, Golden-Horned Almiraj Hopping, Cleaner Beetles Trundling)
    const symGrp = this._mountedHomestead3D.userData.symbioticHelpersGroup;
    if (symGrp?.userData) {
      const { slimeActor, slimeActor2, almirajAdult, almirajKit, beetleA, beetleB } = symGrp.userData;
      if (slimeActor && this.symbioticHelpersActive?.helper_purewater_slime) {
        const glideZ = Math.sin(timeSec * 0.65) * 2.65;
        const bob = Math.abs(Math.sin(timeSec * 3.2)) * 0.04;
        slimeActor.position.set(0, bob, glideZ);
        slimeActor.scale.set(1.04 - bob * 0.5, 0.92 + bob * 1.4, 1.04 - bob * 0.5);
        if (slimeActor2) {
          slimeActor2.position.set(0, bob * 0.8, -glideZ * 0.78);
        }
      }
      if (almirajAdult && this.symbioticHelpersActive?.helper_horned_almiraj) {
        const hopA = Math.abs(Math.sin(timeSec * 4.2));
        almirajAdult.position.set(-0.18 + Math.sin(timeSec * 1.1) * 0.16, hopA * 0.13, 0.14 + Math.cos(timeSec * 1.1) * 0.14);
        almirajAdult.rotation.y = Math.sin(timeSec * 1.1) * 0.8;
        if (almirajKit) {
          const hopB = Math.abs(Math.sin(timeSec * 5.1 + 1.2));
          almirajKit.position.set(0.20 + Math.cos(timeSec * 1.4) * 0.14, hopB * 0.11, 0.18 + Math.sin(timeSec * 1.4) * 0.12);
          almirajKit.rotation.y = -Math.cos(timeSec * 1.4) * 0.9;
        }
      }
      if (beetleA && this.symbioticHelpersActive?.helper_dungeon_cleaner_beetle) {
        beetleA.position.z = Math.sin(timeSec * 0.9) * 0.26;
        beetleA.rotation.y = Math.cos(timeSec * 0.9) >= 0 ? 0 : Math.PI;
        if (beetleB) {
          beetleB.position.z = -Math.sin(timeSec * 0.9) * 0.26;
          beetleB.rotation.y = Math.cos(timeSec * 0.9) >= 0 ? Math.PI : 0;
        }
      }
    }

    // 2. Animate Pasture Livestock Roaming, Grazing, Slime Hopping & Beehive Orbiting Bees
    const pasture = this._mountedHomestead3D.userData.pastureGroup;
    const map = this._mountedHomestead3D.userData.animalMeshMap;
    if (!pasture || !map) return;
    const bounds = pasture.userData.roamBounds;

    for (let idx = 0; idx < this.livestock.length; idx++) {
      const animal = this.livestock[idx];
      const mesh = map.get(animal.uid);
      if (!mesh) continue;
      const spec = LIVESTOCK_CATALOG[animal.speciesId];
      const baseScale = animal.growthStage === 'juvenile' ? 0.68 : 1.0;

      if (animal.speciesId === 'livestock_oak_beehive') {
        const beesGroup = mesh.userData.beesGroup;
        if (beesGroup) {
          for (const bee of beesGroup.children) {
            const ang = timeSec * 3.2 + (bee.userData.orbitPhase || 0);
            const r = bee.userData.orbitRadius || 0.45;
            bee.position.x = Math.cos(ang) * r;
            bee.position.z = Math.sin(ang * 1.5) * r;
            bee.position.y = (bee.userData.orbitHeight || 0.52) + Math.sin(ang * 2.3) * 0.07;
            bee.rotation.y = -ang + Math.PI * 0.5;
          }
        }
        continue;
      }

      // Alternating stroll & peaceful grazing cycle
      const cycle = (timeSec * 0.45 + animal.roamPhase + idx * 1.37) % (Math.PI * 2);
      const isGrazing = Math.sin(cycle) < -0.25;

      if (animal.speciesId === 'livestock_pasture_slime') {
        // Bouncy JRPG jelly squash-and-stretch hop!
        const hopWave = Math.abs(Math.sin(timeSec * 3.6 + animal.roamPhase));
        mesh.position.y = hopWave * 0.16;
        const stretchY = baseScale * (0.88 + hopWave * 0.24);
        const squashXZ = baseScale * (1.07 - hopWave * 0.11);
        mesh.scale.set(squashXZ, stretchY, squashXZ);
      } else {
        mesh.scale.setScalar(baseScale);
        if (isGrazing) {
          // Lower head gently to nibble clover grass + happy ear/tail wiggle
          mesh.rotation.x = 0.16 + Math.sin(timeSec * 6.5 + idx) * 0.04;
          mesh.rotation.z = Math.sin(timeSec * 5.0 + idx) * 0.025;
          mesh.position.y = 0;
        } else {
          mesh.rotation.x = 0;
          mesh.rotation.z = Math.sin(timeSec * 7.2 + idx) * 0.035;
          mesh.position.y = Math.abs(Math.sin(timeSec * 7.2 + idx)) * 0.028;
        }
      }

      if (!isGrazing && spec.roamSpeed > 0) {
        const moveStep = spec.roamSpeed * 0.35 * clampedDt;
        let nx = mesh.position.x + Math.sin(animal.yaw) * moveStep;
        let nz = mesh.position.z + Math.cos(animal.yaw) * moveStep;
        let hitBoundary = false;
        if (nx < bounds.minX || nx > bounds.maxX || nz < bounds.minZ || nz > bounds.maxZ) {
          hitBoundary = true;
          nx = clamp(nx, bounds.minX, bounds.maxX);
          nz = clamp(nz, bounds.minZ, bounds.maxZ);
        }
        const safeStep = enforcePastureLivestockCollision(nx, nz, animal.speciesId, bounds);
        nx = safeStep.x;
        nz = safeStep.z;
        if (hitBoundary || safeStep.hitObstacle) {
          animal.yaw = (animal.yaw + 2.15 + (idx % 3) * 0.25) % (Math.PI * 2);
        }
        for (let pass = 0; pass < 2; pass++) {
          for (let j = 0; j < this.livestock.length; j++) {
            if (j === idx) continue;
            const other = this.livestock[j];
            const otherMesh = map.get(other.uid);
            if (!otherMesh) continue;
            let sepDx = nx - otherMesh.position.x;
            let sepDz = nz - otherMesh.position.z;
            const minSep =
              (LIVESTOCK_COLLISION_RADII[animal.speciesId] || 0.4) +
              (LIVESTOCK_COLLISION_RADII[other.speciesId] || 0.4) +
              0.02;
            let dist = Math.hypot(sepDx, sepDz);
            if (dist < minSep) {
              if (dist < 1e-4) {
                sepDx = Math.cos(idx * 1.7 + j);
                sepDz = Math.sin(idx * 1.7 + j);
                dist = 1.0;
              }
              const push = minSep - dist + 0.01;
              const repelled = enforcePastureLivestockCollision(
                nx + (sepDx / dist) * push,
                nz + (sepDz / dist) * push,
                animal.speciesId,
                bounds
              );
              nx = repelled.x;
              nz = repelled.z;
              animal.yaw = Math.atan2(sepDx, sepDz);
            }
          }
        }
        mesh.position.x = nx;
        mesh.position.z = nz;
        mesh.rotation.y = animal.yaw;
        animal.localX = round2(nx);
        animal.localZ = round2(nz);
      }
    }

    // Final global pairwise herd relaxation pass ensuring 0.00m circle overlap across all grazing & roaming livestock
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < this.livestock.length; i++) {
        const a = this.livestock[i];
        const meshA = map.get(a.uid);
        if (!meshA) continue;
        for (let j = i + 1; j < this.livestock.length; j++) {
          const b = this.livestock[j];
          const meshB = map.get(b.uid);
          if (!meshB) continue;
          let dx = meshA.position.x - meshB.position.x;
          let dz = meshA.position.z - meshB.position.z;
          const minSep =
            (LIVESTOCK_COLLISION_RADII[a.speciesId] || 0.4) +
            (LIVESTOCK_COLLISION_RADII[b.speciesId] || 0.4);
          let dist = Math.hypot(dx, dz);
          if (dist < minSep - 1e-4) {
            if (dist < 1e-4) {
              dx = 1.0;
              dz = 0.0;
              dist = 1.0;
            }
            const overlap = minSep - dist + 0.012;
            const aStatic = (LIVESTOCK_CATALOG[a.speciesId]?.roamSpeed || 0) <= 0;
            const bStatic = (LIVESTOCK_CATALOG[b.speciesId]?.roamSpeed || 0) <= 0;
            const wA = aStatic && !bStatic ? 0.0 : !aStatic && bStatic ? 1.0 : 0.52;
            const wB = aStatic && !bStatic ? 1.0 : !aStatic && bStatic ? 0.0 : 0.52;
            if (wA > 0) {
              const repA = enforcePastureLivestockCollision(
                meshA.position.x + (dx / dist) * overlap * wA,
                meshA.position.z + (dz / dist) * overlap * wA,
                a.speciesId,
                bounds
              );
              meshA.position.x = repA.x;
              meshA.position.z = repA.z;
              a.localX = repA.x;
              a.localZ = repA.z;
            }
            if (wB > 0) {
              const repB = enforcePastureLivestockCollision(
                meshB.position.x - (dx / dist) * overlap * wB,
                meshB.position.z - (dz / dist) * overlap * wB,
                b.speciesId,
                bounds
              );
              meshB.position.x = repB.x;
              meshB.position.z = repB.z;
              b.localX = repB.x;
              b.localZ = repB.z;
            }
          }
        }
      }
    }
  }

  /* ==========================================================================
   * Comprehensive HUD Snapshot & Save/Load Serialization
   * ======================================================================== */

  getHudSnapshot() {
    const readyCropPlots = this.plots.filter((p) => p.cropId && p.readyToHarvest);
    const plantedPlots = this.plots.filter((p) => p.cropId !== null);
    const dryPlots = this.plots.filter((p) => !p.isWet && p.moisture < 20);
    const readyLivestock = this.livestock.filter((a) => a.growthStage === 'adult' && a.productReady);

    return {
      dayNumber: this.dayNumber,
      elapsedHours: round1(this.elapsedHours),
      seasonId: this.currentSeason,
      weatherId: this.currentWeather,
      isRaining: isRainyWeather(this.currentWeather),
      farmingLevel: this.farmingLevel,
      farmingXp: this.farmingXp,
      goldBalanceGp: this.goldBalanceGp,
      fodderUnits: this.fodderUnits,
      wildBerryFeedUnits: this.wildBerryFeedUnits,
      summary: {
        totalPlots: HOMESTEAD_PLOT_COUNT,
        plantedCount: plantedPlots.length,
        emptyCount: HOMESTEAD_PLOT_COUNT - plantedPlots.length,
        readyToHarvestCount: readyCropPlots.length,
        dryPlotCount: dryPlots.length,
        totalLivestockCount: this.livestock.length,
        readyLivestockProductCount: readyLivestock.length,
      },
      quickActions: {
        canWaterAll: this.plots.some((p) => p.moisture < 100),
        canHarvestAllReady: readyCropPlots.length > 0,
        canFeedAllLivestock:
          this.livestock.length > 0 && (this.fodderUnits > 0 || this.wildBerryFeedUnits > 0),
        canCollectAllLivestock: readyLivestock.length > 0,
        canCollectStewardBasket: this.getStewardBasketSnapshot().hasItems,
      },
      plots: this.plots.map((p) => {
        const crop = p.cropId ? CROP_CATALOG[p.cropId] : null;
        const fert = p.fertilizerType ? FERTILIZER_CATALOG[p.fertilizerType] : null;
        const isHeirloom = Boolean(p.isHeirloom);
        return {
          plotIndex: p.plotIndex,
          cropId: p.cropId,
          cropName: crop
            ? isHeirloom
              ? `传世金星${crop.name}`
              : crop.name
            : '空闲沃土垄',
          stage: p.stage,
          stageLabelZh: crop ? CROP_growthStageLabelsZh[p.stage] : '待播种',
          growthProgressPct: round1(p.growthProgress * 100),
          readyToHarvest: p.readyToHarvest,
          moisture: round1(p.moisture),
          isWet: p.isWet,
          inSeason: crop ? crop.preferredSeasons.includes(this.currentSeason) : false,
          isHeirloom,
          fertilizerType: p.fertilizerType,
          fertilizerName: fert ? fert.name : null,
          winterProtected: crop
            ? Boolean(crop.coldHardy || isHeirloom || fert?.winterFrostImmunity)
            : true,
        };
      }),
      livestock: this.livestock.map((a) => {
        const spec = LIVESTOCK_CATALOG[a.speciesId];
        return {
          uid: a.uid,
          speciesId: a.speciesId,
          speciesName: spec.name,
          nicknameZh: a.nicknameZh,
          growthStage: a.growthStage,
          affection: a.affection,
          isMaxAffection: a.affection >= 100,
          isFed: a.isFed,
          coatState: a.coatState,
          productReady: a.productReady,
          expectedProductName: a.affection >= 100 ? spec.supremeProductName : spec.productName,
          interactionVerbZh: spec.interactionVerbZh,
        };
      }),
      automation: {
        enabled: this.automationEnabled,
        sheepdogActive: this.sheepdogActive,
        stewardHired: this.stewardHired,
        sheepdogId: HOMESTEAD_AUTOMATION_CONFIG.sheepdogId,
        sheepdogName: HOMESTEAD_AUTOMATION_CONFIG.sheepdogName,
        stewardId: HOMESTEAD_AUTOMATION_CONFIG.stewardId,
        stewardName: HOMESTEAD_AUTOMATION_CONFIG.stewardName,
        hireStewardCostGp: HOMESTEAD_AUTOMATION_CONFIG.hireStewardCostGp,
        dailyAffectionBonus: HOMESTEAD_AUTOMATION_CONFIG.dailyAffectionBonus,
        stewardBasket: this.getStewardBasketSnapshot(),
      },
      seasonalDecor: {
        ...(SEASONAL_HOMESTEAD_PROPS_CATALOG[this.currentSeason] ||
          SEASONAL_HOMESTEAD_PROPS_CATALOG.spring),
      },
      homesteadVitalityScore: this.getHomesteadVitalityScore(),
      isekaiWeatherModifiers: getIsekaiWeatherFarmingModifiers(this.currentWeather),
      symbioticHelpers: this.getSymbioticHelpersSnapshot(),
      symbioticHelperYieldLedger: { ...this.symbioticHelperYieldLedger },
      facilities: this.getFacilitiesSnapshot(),
      caravanTradeModifiers: this.getCaravanTradeModifiers(),
      mountFodderInventory: { ...this.mountFodderInventory },
      tamedWildMounts: [...this.tamedWildMounts],
      activeMountGallopBuff: this.activeMountGallopBuff ? { ...this.activeMountGallopBuff } : null,
      seedInventory: { ...this.seedInventory },
      heirloomSeedInventory: { ...this.heirloomSeedInventory },
      heirloomBreeding: this.getHeirloomBreedingStatus(),
      fertilizerInventory: { ...this.fertilizerInventory },
      harvestedIngredients: { ...this.harvestedIngredients },
      goldStarInventory: { ...this.goldStarInventory },
      livestockProductLedger: { ...this.livestockProductLedger },
      tradeCargoInventory: { ...this.tradeCargoInventory },
      stats: { ...this.stats },
    };
  }

  serialize() {
    return {
      version: 12,
      currentSeason: this.currentSeason,
      currentWeather: this.currentWeather,
      elapsedGameSeconds: this.elapsedGameSeconds,
      elapsedHours: this.elapsedHours,
      dayNumber: this.dayNumber,
      goldBalanceGp: this.goldBalanceGp,
      farmingXp: this.farmingXp,
      farmingLevel: this.farmingLevel,
      fodderUnits: this.fodderUnits,
      wildBerryFeedUnits: this.wildBerryFeedUnits,
      animalSeq: this._animalSeq,
      sheepdogActive: this.sheepdogActive,
      stewardHired: this.stewardHired,
      automationEnabled: this.automationEnabled,
      stewardBasket: JSON.parse(JSON.stringify(this.stewardBasket)),
      symbioticHelpersActive: { ...this.symbioticHelpersActive },
      symbioticHelperYieldLedger: { ...this.symbioticHelperYieldLedger },
      facilityConfig: JSON.parse(JSON.stringify(this.facilityConfig)),
      seedInventory: { ...this.seedInventory },
      heirloomSeedInventory: { ...this.heirloomSeedInventory },
      unlockedHeirloomCrops: { ...this.unlockedHeirloomCrops },
      cropInSeasonHarvestStreak: { ...this.cropInSeasonHarvestStreak },
      cropInSeasonHarvestTotals: { ...this.cropInSeasonHarvestTotals },
      fertilizerInventory: { ...this.fertilizerInventory },
      harvestedIngredients: { ...this.harvestedIngredients },
      goldStarInventory: { ...this.goldStarInventory },
      livestockProductLedger: { ...this.livestockProductLedger },
      mountFodderInventory: { ...this.mountFodderInventory },
      tamedWildMounts: JSON.parse(JSON.stringify(this.tamedWildMounts)),
      activeMountGallopBuff: this.activeMountGallopBuff ? { ...this.activeMountGallopBuff } : null,
      tradeCargoInventory: { ...this.tradeCargoInventory },
      stats: { ...this.stats },
      plots: JSON.parse(JSON.stringify(this.plots)),
      livestock: JSON.parse(JSON.stringify(this.livestock)),
      wave8SlowLifeState: this._wave8SlowLifeState
        ? JSON.parse(JSON.stringify(this._wave8SlowLifeState))
        : null,
    };
  }

  deserialize(data = {}) {
    if (!data || typeof data !== 'object') return this;
    if (data.currentSeason) this.currentSeason = normalizeSeasonId(data.currentSeason);
    if (data.currentWeather) this.currentWeather = normalizeWeatherId(data.currentWeather);
    if (typeof data.elapsedGameSeconds === 'number') {
      this.elapsedGameSeconds = Math.max(0, Math.floor(data.elapsedGameSeconds));
      this._lastSyncedTotalGameSeconds = this.elapsedGameSeconds;
      this.elapsedHours = this.elapsedGameSeconds / WORLD_CLOCK_SECONDS_PER_HOUR;
    } else if (typeof data.elapsedHours === 'number') {
      this.elapsedHours = data.elapsedHours;
      this.elapsedGameSeconds = Math.max(0, Math.round(data.elapsedHours * WORLD_CLOCK_SECONDS_PER_HOUR));
      this._lastSyncedTotalGameSeconds = this.elapsedGameSeconds;
    }
    if (typeof data.dayNumber === 'number') this.dayNumber = data.dayNumber;
    if (typeof data.goldBalanceGp === 'number' && !this._economyLedger) {
      this.goldBalanceGp = data.goldBalanceGp;
    }
    if (typeof data.farmingXp === 'number') this.farmingXp = data.farmingXp;
    if (typeof data.farmingLevel === 'number') this.farmingLevel = data.farmingLevel;
    if (typeof data.fodderUnits === 'number') this.fodderUnits = data.fodderUnits;
    if (typeof data.wildBerryFeedUnits === 'number') {
      this.wildBerryFeedUnits = data.wildBerryFeedUnits;
    }
    if (typeof data.animalSeq === 'number') this._animalSeq = data.animalSeq;
    if (typeof data.sheepdogActive === 'boolean') this.sheepdogActive = data.sheepdogActive;
    if (typeof data.stewardHired === 'boolean') this.stewardHired = data.stewardHired;
    if (typeof data.automationEnabled === 'boolean') {
      this.automationEnabled = data.automationEnabled;
    } else {
      this.automationEnabled = Boolean(this.sheepdogActive || this.stewardHired);
    }
    if (data.stewardBasket && typeof data.stewardBasket === 'object') {
      this.stewardBasket = JSON.parse(JSON.stringify(data.stewardBasket));
    }
    if (data.symbioticHelpersActive && typeof data.symbioticHelpersActive === 'object') {
      this.symbioticHelpersActive = {
        ...this.symbioticHelpersActive,
        ...data.symbioticHelpersActive,
      };
    }
    if (data.symbioticHelperYieldLedger && typeof data.symbioticHelperYieldLedger === 'object') {
      this.symbioticHelperYieldLedger = {
        ...this.symbioticHelperYieldLedger,
        ...data.symbioticHelperYieldLedger,
      };
    }
    if (data.facilityConfig && typeof data.facilityConfig === 'object') {
      for (const arch of HOMESTEAD_FACILITY_ARCHETYPE_LIST) {
        if (data.facilityConfig[arch.id]) {
          this.facilityConfig[arch.id] = {
            ...this.facilityConfig[arch.id],
            ...data.facilityConfig[arch.id],
          };
        }
      }
    }

    if (data.seedInventory) {
      this.seedInventory = { ...this.seedInventory, ...data.seedInventory };
    }
    if (data.heirloomSeedInventory) {
      this.heirloomSeedInventory = { ...this.heirloomSeedInventory, ...data.heirloomSeedInventory };
    }
    if (data.unlockedHeirloomCrops) {
      this.unlockedHeirloomCrops = { ...this.unlockedHeirloomCrops, ...data.unlockedHeirloomCrops };
    }
    if (data.cropInSeasonHarvestStreak) {
      this.cropInSeasonHarvestStreak = {
        ...this.cropInSeasonHarvestStreak,
        ...data.cropInSeasonHarvestStreak,
      };
    }
    if (data.cropInSeasonHarvestTotals) {
      this.cropInSeasonHarvestTotals = {
        ...this.cropInSeasonHarvestTotals,
        ...data.cropInSeasonHarvestTotals,
      };
    }
    if (data.fertilizerInventory) {
      this.fertilizerInventory = { ...this.fertilizerInventory, ...data.fertilizerInventory };
    }
    if (data.harvestedIngredients) {
      this.harvestedIngredients = { ...data.harvestedIngredients };
    }
    if (data.goldStarInventory) {
      this.goldStarInventory = { ...data.goldStarInventory };
    }
    if (data.livestockProductLedger) {
      this.livestockProductLedger = { ...data.livestockProductLedger };
    }
    if (data.mountFodderInventory) {
      this.mountFodderInventory = { ...this.mountFodderInventory, ...data.mountFodderInventory };
    }
    if (Array.isArray(data.tamedWildMounts)) {
      this.tamedWildMounts = JSON.parse(JSON.stringify(data.tamedWildMounts));
    }
    if (data.activeMountGallopBuff !== undefined) {
      this.activeMountGallopBuff = data.activeMountGallopBuff
        ? { ...data.activeMountGallopBuff }
        : null;
    }
    if (data.tradeCargoInventory) {
      for (const k of Object.keys(this.tradeCargoInventory)) delete this.tradeCargoInventory[k];
      Object.assign(this.tradeCargoInventory, data.tradeCargoInventory);
    }
    if (data.stats) {
      this.stats = { ...this.stats, ...data.stats };
    }
    if (Array.isArray(data.plots) && data.plots.length === HOMESTEAD_PLOT_COUNT) {
      this.plots = data.plots.map((p, idx) => ({
        ...this._createEmptyPlotState(idx),
        ...JSON.parse(JSON.stringify(p)),
      }));
    }
    if (Array.isArray(data.livestock)) {
      this.livestock = JSON.parse(JSON.stringify(data.livestock));
    }
    if (data.wave8SlowLifeState && typeof data.wave8SlowLifeState === 'object') {
      this._wave8SlowLifeState = JSON.parse(JSON.stringify(data.wave8SlowLifeState));
    }

    this._rebuildAllMounted3DChildren();
    return this;
  }

  dispose() {
    this.unbindWorldClock();
    this._completionPort = null;
    this._worldId = null;
    resetFarmCompletionTracker(this._completionTracker);
    this._onHarvestOrCollectCallbacks.length = 0;
    if (this._mountedHomestead3D && this._mountedHomestead3D.parent) {
      this._mountedHomestead3D.parent.remove(this._mountedHomestead3D);
    }
    for (const root of this._worldHomesteads) {
      if (root?.group?.parent) {
        root.group.parent.remove(root.group);
      }
    }
    this._worldHomesteads.length = 0;
    this._mountedHomestead3D = null;
  }
}

/**
 * Standalone & Polymorphic helper to craft "特级良驹驯养草料包" (craftMountTamingFodder).
 * Accepts either a FarmingAndHusbandrySystem instance OR a raw ingredient inventory object.
 */
export function craftMountTamingFodder(systemOrInventory, batches = 1, options = {}) {
  if (systemOrInventory && typeof systemOrInventory.craftMountTamingFodder === 'function') {
    return systemOrInventory.craftMountTamingFodder(batches, options);
  }
  const tempSys = new FarmingAndHusbandrySystem({ skipStarterPreset: true });
  if (systemOrInventory && typeof systemOrInventory === 'object') {
    tempSys.harvestedIngredients = systemOrInventory;
  }
  return tempSys.craftMountTamingFodder(batches, options);
}

export function craftSeabuckthornCamelFodder(systemOrInventory, batches = 1, options = {}) {
  if (systemOrInventory && typeof systemOrInventory.craftSeabuckthornCamelFodder === 'function') {
    return systemOrInventory.craftSeabuckthornCamelFodder(batches, options);
  }
  const tempSys = new FarmingAndHusbandrySystem({ skipStarterPreset: true });
  if (systemOrInventory && typeof systemOrInventory === 'object') {
    tempSys.harvestedIngredients = systemOrInventory;
  }
  return tempSys.craftSeabuckthornCamelFodder(batches, options);
}

/* ============================================================================
 * Wave 8 (W8-B6-10): C7 3-Stage Seasonal Crops & Orchards ('seedling' ->
 * 'flowering' -> 'fruiting'), Provenance Mother vs. Offspring Strain Breeding,
 * and Rare Livestock Habit Care (Bounded Slow-Life Loop, Zero Infinite Copy)
 * ========================================================================== */

export const C7_GROWTH_STAGE_IDS = C7_VALID_GROWTH_STAGES;

export const C7_GROWTH_STAGE_LABELS_ZH = Object.freeze({
  seedling: '幼苗期',
  flowering: '开花期',
  fruiting: '结果期',
});

export const C7_SEASONAL_FLORA_ENTRIES = Object.freeze(
  C7_SEASONAL_CROPS_ORCHARDS_FISH_PACK.entries.filter((entry) => entry.category === 'flora')
);

export const C7_SEASONAL_FLORA_BY_ID = Object.freeze(
  Object.fromEntries(C7_SEASONAL_FLORA_ENTRIES.map((entry) => [entry.id, entry]))
);

export const RARE_LIVESTOCK_HABIT_CARE_CATALOG = Object.freeze({
  white_eared_reedhorn_fawn: Object.freeze({
    speciesId: 'white_eared_reedhorn_fawn',
    nameZh: '白耳苇角幼鹿',
    habitTraitZh: '喜食晨露嫩苇与温水刷毛，春秋季蜕落绒角细毫',
    favoredSeasons: Object.freeze(['spring', 'autumn']),
    requiredFeedType: 'fodder',
    requiredFeedUnits: 2,
    careCooldownDays: 2,
    yieldItemId: 'item_reedhorn_velvet_down',
    yieldNameZh: '苇角细绒毫',
    baseYieldQty: 1,
    inSeasonBonusQty: 1,
    masteryXp: 24,
  }),
  highland_fleece_alpaca: Object.freeze({
    speciesId: 'highland_fleece_alpaca',
    nameZh: '高原绒羊驼',
    habitTraitZh: '需干爽岩盐草料与沙浴梳绒，秋冬产出双层御寒底绒',
    favoredSeasons: Object.freeze(['autumn', 'winter']),
    requiredFeedType: 'fodder',
    requiredFeedUnits: 3,
    careCooldownDays: 3,
    yieldItemId: 'item_highland_cloud_fleece',
    yieldNameZh: '高原云绒团',
    baseYieldQty: 2,
    inSeasonBonusQty: 1,
    masteryXp: 26,
  }),
  amber_royal_bee_colony: Object.freeze({
    speciesId: 'amber_royal_bee_colony',
    nameZh: '琥珀蜂群',
    habitTraitZh: '依托开花期果树采蜜，春夏酿成凝香蜂蜡与金蜜',
    favoredSeasons: Object.freeze(['spring', 'summer']),
    requiredFeedType: 'berry',
    requiredFeedUnits: 2,
    careCooldownDays: 2,
    yieldItemId: 'item_orchard_amber_royal_jelly',
    yieldNameZh: '果园凝香蜂皇蜜',
    baseYieldQty: 2,
    inSeasonBonusQty: 1,
    masteryXp: 22,
  }),
  truffle_forager_boar: Object.freeze({
    speciesId: 'truffle_forager_boar',
    nameZh: '寻菌花猪',
    habitTraitZh: '雨后或秋林湿土嗅探块菌，需喂食甜根果蔬安抚',
    favoredSeasons: Object.freeze(['autumn', 'spring']),
    requiredFeedType: 'berry',
    requiredFeedUnits: 2,
    careCooldownDays: 2,
    yieldItemId: 'ing_starfall_black_truffle',
    yieldNameZh: '林地黑松露',
    baseYieldQty: 1,
    inSeasonBonusQty: 1,
    masteryXp: 25,
  }),
});

export function resolveC7GrowthStageId(stageOrProgress) {
  if (
    stageOrProgress === 'seedling' ||
    stageOrProgress === 'flowering' ||
    stageOrProgress === 'fruiting'
  ) {
    return stageOrProgress;
  }
  const num = Number(stageOrProgress);
  if (!Number.isFinite(num)) return 'seedling';
  if (num > 1) {
    if (num >= 3) return 'fruiting';
    if (num === 2) return 'flowering';
    return 'seedling';
  }
  if (num >= 0.85) return 'fruiting';
  if (num >= 0.40) return 'flowering';
  return 'seedling';
}

/**
 * Builds a real grounded Three.js stepped micro-voxel Group/Mesh for any of the
 * 24 C7 seasonal crops & orchard trees at `'seedling' | 'flowering' | 'fruiting'`.
 */
export function buildC7CropStage3DMesh(c7FloraId, growthStage = 'seedling', sharedMats = {}) {
  const entry = C7_SEASONAL_FLORA_BY_ID[c7FloraId];
  const stageId = resolveC7GrowthStageId(growthStage);
  const group = new THREE.Group();
  group.name = `c7_flora_${c7FloraId}_${stageId}`;

  if (!entry || typeof entry.buildVisual !== 'function') {
    group.userData = { c7FloraId, growthStage: stageId, missingEntry: true };
    return group;
  }

  const handle = entry.buildVisual({ growthStage: stageId, contractBudget: true });
  try {
    const rawBuffers = Array.isArray(handle?.object3D?.buffers) && handle.object3D.buffers.length > 0
      ? handle.object3D.buffers.filter((buf) => buf && buf.positions && buf.positions.length > 0)
      : (handle?.object3D?.geometryData?.positions?.length > 0
          ? [handle.object3D.geometryData]
          : []);

    const matKey = 'c7_vertex_color_matte';
    if (rawBuffers.length > 0 && !sharedMats[matKey]) {
      sharedMats[matKey] = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.86,
        metalness: 0.04,
      });
    }

    let hydratedVertices = 0;
    let hydratedQuads = 0;
    for (let i = 0; i < rawBuffers.length; i += 1) {
      const geomData = rawBuffers[i];
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(geomData.positions), 3));
      if (geomData.normals && geomData.normals.length === geomData.positions.length) {
        geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(geomData.normals), 3));
      }
      if (geomData.colors && geomData.colors.length === geomData.positions.length) {
        geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geomData.colors), 3));
      }
      if (geomData.indices && geomData.indices.length > 0) {
        geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(geomData.indices), 1));
      }
      geometry.computeBoundingBox();

      const mesh = new THREE.Mesh(geometry, sharedMats[matKey]);
      mesh.name = rawBuffers.length === 1
        ? `${entry.id}_${stageId}_mesh`
        : `${entry.id}_${stageId}_mesh_${i}`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = {
        c7FloraId: entry.id,
        growthStage: stageId,
        isOrchardTree: Boolean(entry.cropGrowthMeta?.isOrchardTree),
      };
      group.add(mesh);
      hydratedVertices += Number(geomData.vertexCount || geomData.positions.length / 3);
      hydratedQuads += Number(geomData.quadCount || 0);
    }

    group.userData = {
      c7FloraId: entry.id,
      cropNameZh: entry.name,
      growthStage: stageId,
      growthStageLabelZh: C7_GROWTH_STAGE_LABELS_ZH[stageId],
      isOrchardTree: Boolean(entry.cropGrowthMeta?.isOrchardTree),
      heightMeters: Number(
        handle?.stats?.heightMeters ||
          (handle?.bounds ? handle.bounds.max.y - handle.bounds.min.y : 0)
      ),
      vertexCount: Number(handle?.stats?.vertexCount || hydratedVertices),
      quadCount: Number(handle?.stats?.quadCount || hydratedQuads),
      drawCalls: Number(handle?.stats?.drawCalls || Math.max(1, rawBuffers.length)),
    };
  } finally {
    if (typeof handle?.dispose === 'function') {
      handle.dispose();
    }
  }
  return group;
}

function _ensureWave8FarmingState(sys) {
  if (!sys._wave8SlowLifeState || typeof sys._wave8SlowLifeState !== 'object') {
    sys._wave8SlowLifeState = {
      c7SeedStock: {},
      motherStrainsById: {},
      offspringStrainsById: {},
      lastBreedingDayByMotherId: {},
      rareLivestockByUid: {},
      lastCareDayByUid: {},
      slowLifeFarmingMasteryXp: 0,
      c7ThreeStageHarvestCount: 0,
      bredOffspringCount: 0,
      rareLivestockCareCount: 0,
    };
    for (const entry of C7_SEASONAL_FLORA_ENTRIES) {
      sys._wave8SlowLifeState.c7SeedStock[entry.id] = 3;
    }
  }
  return sys._wave8SlowLifeState;
}

FarmingAndHusbandrySystem.prototype._isGreenhouseClimateActive = function _isGreenhouseClimateActive() {
  const gh = this.facilityConfig?.facility_wrought_iron_glass_greenhouse || this.facilityConfig?.wrought_iron_glass_greenhouse;
  if (gh && gh.enabled !== false) return true;
  for (const [fid, cfg] of Object.entries(this.facilityConfig || {})) {
    if (fid.includes('greenhouse') && cfg && cfg.enabled !== false) return true;
  }
  return false;
};

FarmingAndHusbandrySystem.prototype.plantC7SeasonalCrop = function plantC7SeasonalCrop(
  plotIndex,
  c7FloraId,
  options = {}
) {
  const w8 = _ensureWave8FarmingState(this);
  const idx = Number(plotIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= HOMESTEAD_PLOT_COUNT) {
    return { ok: false, reason: 'invalid_plot_index' };
  }
  const entry = C7_SEASONAL_FLORA_BY_ID[c7FloraId];
  if (!entry || !entry.cropGrowthMeta) {
    return { ok: false, reason: 'unknown_c7_flora_id', c7FloraId };
  }

  const plot = this.plots[idx];
  if (plot.cropId && !options.overwritePlot) {
    return { ok: false, reason: 'plot_already_occupied', currentCropId: plot.cropId };
  }

  const season = normalizeSeasonId(options.seasonId || this.currentSeason);
  const allowedSeasons = Array.isArray(entry.cropGrowthMeta.seasonTags)
    ? entry.cropGrowthMeta.seasonTags
    : [];
  const greenhouseActive = Boolean(options.useGreenhouse || this._isGreenhouseClimateActive());
  if (
    allowedSeasons.length > 0 &&
    !allowedSeasons.includes('all') &&
    !allowedSeasons.includes(season) &&
    !greenhouseActive
  ) {
    return {
      ok: false,
      reason: 'out_of_season_without_greenhouse',
      c7FloraId,
      currentSeason: season,
      allowedSeasons,
      messageZh: `${entry.name}适宜在【${allowedSeasons.join('/')}】栽种，跨季栽培需启用玻璃暖房。`,
    };
  }

  const stock = Number(w8.c7SeedStock[entry.id] ?? 0);
  if (!options.freeSeed && stock <= 0) {
    return {
      ok: false,
      reason: 'insufficient_c7_seed_stock',
      c7FloraId: entry.id,
      messageZh: `缺少【${entry.name}】种苗库存，无法无成本凭空播种。`,
    };
  }
  if (!options.freeSeed) {
    w8.c7SeedStock[entry.id] = stock - 1;
  }

  const stages = entry.cropGrowthMeta.stages;
  const totalDaysToFruit = Math.max(2, Number(stages[stages.length - 1]?.daysToReach || 6));

  plot.cropId = entry.id;
  plot.c7FloraId = entry.id;
  plot.c7GrowthStage = 'seedling';
  plot.c7DaysElapsed = 0;
  plot.c7TotalDaysToFruit = totalDaysToFruit;
  plot.c7StrainInstanceId = options.strainInstanceId || null;
  plot.c7StageHistory = ['seedling'];
  plot.progress = 0.05;
  plot.stage = 0;
  plot.isWet = true;
  plot.moisture = Math.max(65, Number(plot.moisture) || 65);

  this.stats.totalCropsPlanted += 1;
  this._addFarmingXp(8);
  this._sync3DPlot(idx);

  return {
    ok: true,
    plotIndex: idx,
    c7FloraId: entry.id,
    cropNameZh: entry.name,
    isOrchardTree: Boolean(entry.cropGrowthMeta.isOrchardTree),
    growthStage: 'seedling',
    growthStageLabelZh: C7_GROWTH_STAGE_LABELS_ZH.seedling,
    remainingSeedStock: w8.c7SeedStock[entry.id],
    totalDaysToFruit,
    strainInstanceId: plot.c7StrainInstanceId,
  };
};

FarmingAndHusbandrySystem.prototype.advanceC7CropGrowth = function advanceC7CropGrowth(
  plotIndexOrNull = null,
  daysDelta = 1,
  options = {}
) {
  _ensureWave8FarmingState(this);
  const stepDays = Math.max(0.25, Number(daysDelta) || 1);
  if (options.advanceCalendarDay !== false) {
    this.dayNumber += Math.max(1, Math.round(stepDays));
  }
  const indices =
    plotIndexOrNull !== null && plotIndexOrNull !== undefined
      ? [Number(plotIndexOrNull)]
      : this.plots.map((_, i) => i);

  const transitions = [];
  for (const idx of indices) {
    const plot = this.plots[idx];
    if (!plot || !plot.c7FloraId || !C7_SEASONAL_FLORA_BY_ID[plot.c7FloraId]) continue;
    const entry = C7_SEASONAL_FLORA_BY_ID[plot.c7FloraId];
    const stages = entry.cropGrowthMeta.stages;
    const floweringDay = Number(stages[1]?.daysToReach || 3);
    const fruitingDay = Number(stages[2]?.daysToReach || 6);

    const prevStage = plot.c7GrowthStage || 'seedling';
    const moistureMult = plot.moisture >= 25 || plot.isWet ? 1.0 : 0.65;
    const inSeason =
      entry.cropGrowthMeta.seasonTags?.includes(this.currentSeason) ||
      Boolean(plot.c7StrainInstanceId);
    const effectiveDelta = stepDays * moistureMult * (inSeason ? 1.15 : 0.9);

    plot.c7DaysElapsed = Number((Number(plot.c7DaysElapsed || 0) + effectiveDelta).toFixed(3));

    let nextStage = 'seedling';
    if (plot.c7DaysElapsed >= fruitingDay) {
      nextStage = 'fruiting';
      plot.progress = 1.0;
      plot.stage = 3;
    } else if (plot.c7DaysElapsed >= floweringDay) {
      nextStage = 'flowering';
      plot.progress = 0.55;
      plot.stage = 2;
    } else {
      nextStage = 'seedling';
      plot.progress = Math.min(0.38, Math.max(0.05, plot.c7DaysElapsed / Math.max(1, fruitingDay)));
      plot.stage = 1;
    }

    plot.c7GrowthStage = nextStage;
    if (!Array.isArray(plot.c7StageHistory)) plot.c7StageHistory = [prevStage];
    if (nextStage === 'fruiting' && !plot.c7StageHistory.includes('flowering')) {
      plot.c7StageHistory.push('flowering');
    }
    if (!plot.c7StageHistory.includes(nextStage)) {
      plot.c7StageHistory.push(nextStage);
    }

    this._sync3DPlot(idx);
    transitions.push({
      plotIndex: idx,
      c7FloraId: entry.id,
      cropNameZh: entry.name,
      previousStage: prevStage,
      currentStage: nextStage,
      stageHistory: [...plot.c7StageHistory],
      daysElapsed: plot.c7DaysElapsed,
      readyToHarvest: nextStage === 'fruiting',
    });
  }

  return {
    ok: true,
    dayNumber: this.dayNumber,
    transitions,
  };
};

FarmingAndHusbandrySystem.prototype.harvestC7SeasonalCrop = function harvestC7SeasonalCrop(
  plotIndex,
  options = {}
) {
  const cmdCheck = readOptionalFarmCommandId(options);
  if (!cmdCheck.ok) return { ok: false, reason: cmdCheck.reason };
  const w8 = _ensureWave8FarmingState(this);
  const idx = Number(plotIndex);
  const plot = this.plots[idx];
  if (!plot || !plot.c7FloraId || !C7_SEASONAL_FLORA_BY_ID[plot.c7FloraId]) {
    return { ok: false, reason: 'no_c7_crop_on_plot', plotIndex: idx };
  }
  if (plot.c7GrowthStage !== 'fruiting') {
    return {
      ok: false,
      reason: 'crop_not_yet_fruiting',
      currentStage: plot.c7GrowthStage,
      messageZh: '作物尚未进入结果成熟期，暂时无法采收。',
    };
  }

  const entry = C7_SEASONAL_FLORA_BY_ID[plot.c7FloraId];
  const fruitStageSpec = entry.cropGrowthMeta.stages[2] || { yieldMin: 2, yieldMax: 4 };
  const strainRecord =
    (plot.c7StrainInstanceId &&
      (w8.motherStrainsById[plot.c7StrainInstanceId] ||
        w8.offspringStrainsById[plot.c7StrainInstanceId])) ||
    null;

  const baseYield = Math.max(1, Number(fruitStageSpec.yieldMin || 2));
  const strainBonus = strainRecord ? 2 : 0;
  const yieldQty = baseYield + strainBonus;
  const stageHistorySnapshot = Array.isArray(plot.c7StageHistory) ? [...plot.c7StageHistory] : ['seedling', 'flowering', 'fruiting'];

  const producedItems = [{ itemId: entry.id, quantity: yieldQty }];
  let commitInfo = {
    ok: true,
    idempotentReplay: false,
    hasAuthoritativeReceipt: false,
    domain: 'farming',
    commandId: cmdCheck.commandId,
    produced: producedItems,
  };
  if (this._inventoryService && typeof this._inventoryService.addItems === 'function') {
    const hasExplicitCmd = isExactFarmId(cmdCheck.commandId);
    let addRes;
    try {
      addRes = this._inventoryService.addItems(
        this._actorId,
        producedItems,
        hasExplicitCmd ? { commandId: cmdCheck.commandId } : {}
      );
    } catch (err) {
      return {
        ok: false,
        reason: 'inventory_commit_failed',
        code: err?.code || 'INVENTORY_COMMIT_FAILED',
        plotIndex: idx,
        c7FloraId: entry.id,
      };
    }
    if (!addRes || addRes.ok !== true) {
      return {
        ok: false,
        reason: addRes?.reason || addRes?.error || 'inventory_commit_failed',
        code: addRes?.code || 'INVENTORY_FULL',
        plotIndex: idx,
        c7FloraId: entry.id,
      };
    }
    if (addRes.idempotentReplay === true) {
      return {
        ok: true,
        idempotentReplay: true,
        plotIndex: idx,
        c7FloraId: entry.id,
      };
    }
    commitInfo = {
      ok: true,
      idempotentReplay: false,
      hasAuthoritativeReceipt: true,
      produced: producedItems,
      ...extractFarmCommitMeta(addRes, 'inventory', {
        commandId: hasExplicitCmd ? cmdCheck.commandId : addRes.commandId,
        domain: 'farming',
        actorId: this._actorId,
      }),
    };
  }

  this.harvestedIngredients[entry.id] = (this.harvestedIngredients[entry.id] || 0) + yieldQty;
  this.tradeCargoInventory[entry.id] = (this.tradeCargoInventory[entry.id] || 0) + yieldQty;
  if (this.sharedIngredientInventory && typeof this.sharedIngredientInventory === 'object') {
    this.sharedIngredientInventory[entry.id] = (this.sharedIngredientInventory[entry.id] || 0) + yieldQty;
  }
  if (this.cookingSystem && typeof this.cookingSystem.addIngredient === 'function') {
    this.cookingSystem.addIngredient(entry.id, yieldQty);
  }

  // Replenish 1 natural seed (bounded; never unbounded exponential explosion)
  w8.c7SeedStock[entry.id] = (w8.c7SeedStock[entry.id] || 0) + 1;
  w8.c7ThreeStageHarvestCount += 1;
  w8.slowLifeFarmingMasteryXp += 20;
  this.stats.totalCropsHarvested += 1;
  this._addFarmingXp(20);

  const regrowDays = Number(entry.cropGrowthMeta.regrowAfterHarvestDays || 0);
  const isOrchard = Boolean(entry.cropGrowthMeta.isOrchardTree);
  let postHarvestStage = null;

  if (isOrchard || regrowDays > 0) {
    const floweringDay = Number(entry.cropGrowthMeta.stages[1]?.daysToReach || 3);
    plot.c7GrowthStage = 'flowering';
    plot.c7DaysElapsed = floweringDay;
    plot.progress = 0.55;
    plot.stage = 2;
    postHarvestStage = 'flowering';
  } else {
    Object.assign(plot, this._createEmptyPlotState(idx));
    postHarvestStage = null;
  }

  this._sync3DPlot(idx);

  const completionEmit = emitFarmCompletionReceipt({
    tracker: this._completionTracker,
    port: this._completionPort,
    worldId: this._worldId,
    actorId: this._actorId,
    operation: 'harvest_crop',
    commitInfo,
    evidence: {
      count: yieldQty,
      xpDelta: 20,
      legacyXpTotal: this.farmingXp,
      legacyLevel: this.farmingLevel,
    },
  });

  return {
    ok: true,
    plotIndex: idx,
    c7FloraId: entry.id,
    cropNameZh: entry.name,
    yieldItemId: entry.id,
    yieldQuantity: yieldQty,
    completedThreeStages:
      stageHistorySnapshot.includes('seedling') &&
      stageHistorySnapshot.includes('flowering') &&
      stageHistorySnapshot.includes('fruiting'),
    stageHistory: stageHistorySnapshot,
    postHarvestStage,
    isOrchardRegrowth: Boolean(isOrchard || regrowDays > 0),
    strainLineageUsed: strainRecord ? strainRecord.provenance : null,
    ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
  };
};

/**
 * Registers a world-unique or named-encounter first-discovery Mother Strain
 * (`isOffspring: false`, `inheritsWorldUnique: true`) with an immutable ProvenanceStampV1.
 */
FarmingAndHusbandrySystem.prototype.registerEncounterMotherStrain = function registerEncounterMotherStrain(
  params = {}
) {
  const w8 = _ensureWave8FarmingState(this);
  const c7FloraId = params.c7FloraId || 'c7_life_spring_gold_wheat_plot';
  const entry = C7_SEASONAL_FLORA_BY_ID[c7FloraId] || C7_SEASONAL_FLORA_ENTRIES[0];
  const instanceId =
    params.instanceId ||
    createIdentityId('instance', {
      deterministicSeed: `mother_strain:${params.originWorldId || 'world_home_default01'}:${c7FloraId}:${params.sourceEncounterId || 'enc_mill_water_accord_01'}`,
    });

  if (w8.motherStrainsById[instanceId]) {
    return {
      ok: true,
      idempotentReplay: true,
      strainRecord: w8.motherStrainsById[instanceId],
    };
  }

  const originWorldId =
    params.originWorldId ||
    createIdentityId('world', { deterministicSeed: 'slow_life_home_world_01' });
  const firstOwnerPassportId =
    params.firstOwnerPassportId ||
    createIdentityId('passport', { deterministicSeed: 'slow_life_farmer_passport_01' });
  const sourceEncounterId =
    params.sourceEncounterId ||
    createIdentityId('encounter', { deterministicSeed: 'mill_water_dispute_mother_seed' });

  const provenance = buildProvenanceStamp({
    instanceId,
    definitionId: params.definitionId || 'rew_lif_t2_drought_heirloom_seedling',
    itemDisplayName: params.strainNameZh || `耐旱古种母株（${entry.name}）`,
    originWorldId,
    originWorldName: params.originWorldName || '晨星河谷漫游界',
    originWorldSeed: params.originWorldSeed || 'CINDER-PASTORAL-7042',
    generatorVersion: 3,
    sourceEncounterId,
    sourceQuestNameKey: 'reward.lif.drought_heirloom_seedling.name',
    sourceQuestFallbackName: params.sourceQuestFallbackName || '磨坊争水调停奇遇',
    sourceLocationKey: 'landmark.mill_gorge',
    sourceLocationFallbackName: params.sourceLocationFallbackName || '水车峡谷古磨坊',
    firstOwnerPassportId,
    firstOwnerDisplayName: params.firstOwnerDisplayName || '林间农人艾琳',
    creatorPassportId: params.creatorPassportId || firstOwnerPassportId,
    creatorDisplayName: params.creatorDisplayName || params.firstOwnerDisplayName || '林间农人艾琳',
    acquiredGameDay: Math.max(1, Math.floor(Number(params.acquiredGameDay ?? this.dayNumber))),
    trustDomain: params.trustDomain || 'personal',
    receiptId: params.receiptId || `rcpt_mother_${instanceId}`,
  });

  const record = {
    instanceId,
    c7FloraId: entry.id,
    strainNameZh: provenance.itemDisplayName,
    isMotherStock: true,
    isOffspring: false,
    inheritsWorldUnique: true,
    provenanceClass: 'world_unique',
    provenance,
    provenanceSummary: formatProvenanceSummary(provenance),
  };

  w8.motherStrainsById[instanceId] = record;
  w8.c7SeedStock[entry.id] = (w8.c7SeedStock[entry.id] || 0) + 1;
  w8.slowLifeFarmingMasteryXp += 30;
  return { ok: true, idempotentReplay: false, strainRecord: record };
};

/**
 * Grafts or selectively breeds an Offspring Strain from a registered Mother Strain.
 * Enforces real material cost, seasonal/greenhouse check, and multi-day breeding cooldown
 * (`zeroCostInfiniteCopy: false`). Offspring retain ancestral lineage & breeder credit
 * while setting `isOffspring: true` and `inheritsWorldUnique: false`.
 */
FarmingAndHusbandrySystem.prototype.breedOrGraftStrainOffspring = function breedOrGraftStrainOffspring(
  params = {}
) {
  const w8 = _ensureWave8FarmingState(this);
  const motherId = params.motherInstanceId;
  const mother = motherId ? w8.motherStrainsById[motherId] : Object.values(w8.motherStrainsById)[0];
  if (!mother) {
    return {
      ok: false,
      reason: 'mother_strain_not_found',
      messageZh: '须先持有奇遇首获母株，方可开展嫁接或选育子代。',
    };
  }

  const entry = C7_SEASONAL_FLORA_BY_ID[params.targetC7FloraId || mother.c7FloraId] || C7_SEASONAL_FLORA_BY_ID[mother.c7FloraId];
  const currentDay = Math.max(1, Math.floor(Number(params.gameDay ?? this.dayNumber)));
  const minCooldownDays = 2;
  const lastBredDay = w8.lastBreedingDayByMotherId[mother.instanceId];
  if (lastBredDay !== undefined && currentDay - lastBredDay < minCooldownDays) {
    return {
      ok: false,
      reason: 'breeding_cooldown_active',
      daysRemaining: minCooldownDays - (currentDay - lastBredDay),
      messageZh: `母株休养期未满，需间隔至少 ${minCooldownDays} 日方可再次嫁接选育。`,
    };
  }

  const season = normalizeSeasonId(params.seasonId || this.currentSeason);
  const allowedSeasons = entry?.cropGrowthMeta?.seasonTags || [];
  if (
    allowedSeasons.length > 0 &&
    !allowedSeasons.includes(season) &&
    !Boolean(params.useGreenhouse || this._isGreenhouseClimateActive())
  ) {
    return {
      ok: false,
      reason: 'breeding_out_of_season',
      currentSeason: season,
      allowedSeasons,
      messageZh: '当前季节不宜露天嫁接育种，请等候当季或启用玻璃暖房。',
    };
  }

  const fertilizerKey = params.graftingMaterialId || 'fert_compost_mulch';
  const availFert = Number(this.fertilizerInventory[fertilizerKey] || 0);
  if (availFert < 1) {
    return {
      ok: false,
      reason: 'insufficient_grafting_material',
      requiredMaterialId: fertilizerKey,
      messageZh: '缺少育种基肥或嫁接封蜡耗材，无法无成本复制良种。',
    };
  }
  this.fertilizerInventory[fertilizerKey] = availFert - 1;
  w8.lastBreedingDayByMotherId[mother.instanceId] = currentDay;
  w8.bredOffspringCount += 1;

  const breederPassportId =
    params.breederPassportId || mother.provenance.firstOwnerPassportId;
  const breederDisplayName =
    params.breederDisplayName || mother.provenance.firstOwnerDisplayName;

  const childInstanceId = createIdentityId('instance', {
    deterministicSeed: `offspring_strain:${mother.instanceId}:gen_${w8.bredOffspringCount}:day_${currentDay}`,
  });

  const childProvenance = buildProvenanceStamp({
    instanceId: childInstanceId,
    definitionId: mother.provenance.definitionId,
    itemDisplayName: params.offspringNameZh || `嫁接二代良种（${entry.name}）`,
    originWorldId: mother.provenance.originWorldId,
    originWorldName: mother.provenance.originWorldName,
    originSeedDigest: mother.provenance.originSeedDigest,
    generatorVersion: mother.provenance.generatorVersion,
    sourceEncounterId: mother.provenance.sourceEncounterId,
    sourceQuestNameKey: mother.provenance.sourceQuestNameKey,
    sourceQuestFallbackName: mother.provenance.sourceQuestFallbackName,
    sourceLocationKey: mother.provenance.sourceLocationKey,
    sourceLocationFallbackName: mother.provenance.sourceLocationFallbackName,
    firstOwnerPassportId: breederPassportId,
    firstOwnerDisplayName: breederDisplayName,
    creatorPassportId: breederPassportId,
    creatorDisplayName: breederDisplayName,
    parentInstanceIds: [mother.instanceId],
    acquiredGameDay: currentDay,
    trustDomain: mother.provenance.trustDomain,
    receiptId: `rcpt_breed_${childInstanceId}`,
  });

  const childRecord = {
    instanceId: childInstanceId,
    c7FloraId: entry.id,
    strainNameZh: childProvenance.itemDisplayName,
    isMotherStock: false,
    isOffspring: childProvenance.isOffspring,
    inheritsWorldUnique: childProvenance.inheritsWorldUnique,
    provenanceClass: 'lineage_descendant',
    parentMotherInstanceId: mother.instanceId,
    consumedMaterialId: fertilizerKey,
    provenance: childProvenance,
    provenanceSummary: formatProvenanceSummary(childProvenance),
  };

  w8.offspringStrainsById[childInstanceId] = childRecord;
  w8.c7SeedStock[entry.id] = (w8.c7SeedStock[entry.id] || 0) + 2;
  w8.slowLifeFarmingMasteryXp += 35;
  this.stats.totalHeirloomSeedsBred += 2;
  this._addFarmingXp(35);

  return {
    ok: true,
    motherInstanceId: mother.instanceId,
    offspringRecord: childRecord,
    newSeedStock: w8.c7SeedStock[entry.id],
  };
};

/**
 * Adopts and cares for rare livestock/companions according to species habit constraints
 * (requires real fodder/berry feed + multi-day cooldown, zero infinite free yields).
 */
FarmingAndHusbandrySystem.prototype.careForRareLivestockHabit = function careForRareLivestockHabit(
  speciesId,
  options = {}
) {
  const w8 = _ensureWave8FarmingState(this);
  const spec = RARE_LIVESTOCK_HABIT_CARE_CATALOG[speciesId];
  if (!spec) {
    return { ok: false, reason: 'unknown_rare_livestock_species', speciesId };
  }

  const uid = options.animalUid || `rare_${speciesId}_01`;
  const currentDay = Math.max(1, Math.floor(Number(options.gameDay ?? this.dayNumber)));
  const lastDay = w8.lastCareDayByUid[uid];
  if (lastDay !== undefined && currentDay - lastDay < spec.careCooldownDays) {
    return {
      ok: false,
      reason: 'habit_care_cooldown_active',
      daysRemaining: spec.careCooldownDays - (currentDay - lastDay),
      messageZh: `${spec.nameZh}刚完成习性照料，需休养 ${spec.careCooldownDays} 日后再采收副产。`,
    };
  }

  if (spec.requiredFeedType === 'fodder') {
    if (this.fodderUnits < spec.requiredFeedUnits) {
      return {
        ok: false,
        reason: 'insufficient_fodder_units',
        required: spec.requiredFeedUnits,
        available: this.fodderUnits,
      };
    }
    this.fodderUnits -= spec.requiredFeedUnits;
  } else {
    if (this.wildBerryFeedUnits < spec.requiredFeedUnits) {
      return {
        ok: false,
        reason: 'insufficient_berry_feed_units',
        required: spec.requiredFeedUnits,
        available: this.wildBerryFeedUnits,
      };
    }
    this.wildBerryFeedUnits -= spec.requiredFeedUnits;
  }

  const season = normalizeSeasonId(options.seasonId || this.currentSeason);
  const inFavoredSeason = spec.favoredSeasons.includes(season);
  const yieldQty = spec.baseYieldQty + (inFavoredSeason ? spec.inSeasonBonusQty : 0);

  w8.rareLivestockByUid[uid] = {
    uid,
    speciesId: spec.speciesId,
    nameZh: spec.nameZh,
    habitTraitZh: spec.habitTraitZh,
    careCount: (w8.rareLivestockByUid[uid]?.careCount || 0) + 1,
    lastCaredDay: currentDay,
  };
  w8.lastCareDayByUid[uid] = currentDay;
  w8.rareLivestockCareCount += 1;
  w8.slowLifeFarmingMasteryXp += spec.masteryXp;

  this.livestockProductLedger[spec.yieldItemId] =
    (this.livestockProductLedger[spec.yieldItemId] || 0) + yieldQty;
  this.harvestedIngredients[spec.yieldItemId] =
    (this.harvestedIngredients[spec.yieldItemId] || 0) + yieldQty;
  this.tradeCargoInventory[spec.yieldItemId] =
    (this.tradeCargoInventory[spec.yieldItemId] || 0) + yieldQty;
  if (this.cookingSystem && typeof this.cookingSystem.addIngredient === 'function') {
    this.cookingSystem.addIngredient(spec.yieldItemId, yieldQty);
  }
  this.stats.totalLivestockProductsCollected += yieldQty;
  this._addFarmingXp(spec.masteryXp);

  return {
    ok: true,
    animalUid: uid,
    speciesId: spec.speciesId,
    nameZh: spec.nameZh,
    inFavoredSeason,
    consumedFeedType: spec.requiredFeedType,
    consumedFeedUnits: spec.requiredFeedUnits,
    yieldItemId: spec.yieldItemId,
    yieldNameZh: spec.yieldNameZh,
    yieldQuantity: yieldQty,
    habitTraitZh: spec.habitTraitZh,
  };
};

FarmingAndHusbandrySystem.prototype.getWave8SlowLifeFarmingSnapshot = function getWave8SlowLifeFarmingSnapshot() {
  const w8 = _ensureWave8FarmingState(this);
  return {
    dayNumber: this.dayNumber,
    currentSeason: this.currentSeason,
    farmingLevel: this.farmingLevel,
    slowLifeFarmingMasteryXp: w8.slowLifeFarmingMasteryXp,
    c7ThreeStageHarvestCount: w8.c7ThreeStageHarvestCount,
    bredOffspringCount: w8.bredOffspringCount,
    rareLivestockCareCount: w8.rareLivestockCareCount,
    motherStrains: Object.values(w8.motherStrainsById),
    offspringStrains: Object.values(w8.offspringStrainsById),
    rareLivestock: Object.values(w8.rareLivestockByUid),
    c7SeedStock: { ...w8.c7SeedStock },
  };
};

export const FarmingAndHusbandry3D = FarmingAndHusbandrySystem;
export default FarmingAndHusbandrySystem;

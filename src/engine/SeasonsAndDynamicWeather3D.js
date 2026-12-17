// src/engine/SeasonsAndDynamicWeather3D.js
// V18 Wave-1 R1-05: 12-State Isekai Volumetric Weather Spectrum, 5-Layer Zero-GC InstancedMesh
// VolumetricWeatherCurtainRenderer3D (+/-36m x 28m Toroidal Camera-Following Box, Tilted Rain Prisms,
// GroundSplashRipples, Tumbling Blossom/Maple Plates, Sinusoidal Hex-Snow, Ascending Mana Aurora Spores,
// Demon-Lord Eclipse Crimson Miasma, Micro-Voxel Double Rainbow Arch, Forked Lightning Pillar & God-Ray Cones),
// 3-Shichen Weather Forecast Queue, and Full Gameplay/Shader Ecosystem Coupling.

import * as THREE from 'three';
import {
  SEASON_IDS,
  SEASON_INDEX_MAP,
  GLOBAL_SEASON_SHADER_UNIFORMS,
  syncGlobalSeasonShaderUniforms,
  getGlobalSeasonShaderSnapshot,
} from './VoxelMesherAndShaders.js';
import {
  SHADER_QUALITY_TIERS,
  SHADER_QUALITY_PRESETS,
  normalizeShaderQualityTier,
  buildMaterialCacheKey,
  buildStaticShaderDefines,
  preprocessGlslWithDefines,
  analyzeShaderVariantMetrics,
  ShaderCompileThrashGuard,
} from './ShaderQuality.js';

// Non-destructively extend GLOBAL_SEASON_SHADER_UNIFORMS with V18 Isekai weather uniforms
if (!GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeGlow) {
  GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeGlow = { value: 0.0 };
}
if (!GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonTint) {
  GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonTint = { value: 0.0 };
}
if (!GLOBAL_SEASON_SHADER_UNIFORMS.uRainbowArcStrength) {
  GLOBAL_SEASON_SHADER_UNIFORMS.uRainbowArcStrength = { value: 0.0 };
}
if (!GLOBAL_SEASON_SHADER_UNIFORMS.uWeatherIntensity) {
  GLOBAL_SEASON_SHADER_UNIFORMS.uWeatherIntensity = { value: 1.0 };
}

export {
  SEASON_IDS,
  SEASON_INDEX_MAP,
  GLOBAL_SEASON_SHADER_UNIFORMS,
  syncGlobalSeasonShaderUniforms,
  getGlobalSeasonShaderSnapshot,
};

export const SEASON_ORDER = SEASON_IDS;

/**
 * V18 Canonical 12-State Isekai & Four-Season Volumetric Weather Profile IDs.
 */
export const V18_WEATHER_PROFILE_IDS = Object.freeze([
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

/**
 * Canonical dynamic 3D weather states exposed to Celestial Wheel UI (8 classic IDs + 4 V18 Isekai/scenic states = 12).
 */
export const DYNAMIC_WEATHER_STATES = Object.freeze([
  'clear',
  'spring_blossoms',
  'summer_sunshower_rainbow_mist',
  'falling_leaves',
  'summer_fireflies',
  'dense_valley_spirit_fog',
  'rain',
  'thunderstorm',
  'snow',
  'blizzard',
  'isekai_mana_aurora_spore_tide',
  'eclipse_crimson_miasma',
]);

/**
 * Extended recognized non-wheel weather & hostile/calamity particle profile IDs.
 */
const EXTENDED_WEATHER_PROFILE_IDS = Object.freeze([
  ...V18_WEATHER_PROFILE_IDS,
  'cloudy',
  'mist',
  'highland_gale',
  'coastal_monsoon',
  'ash_embers',
  'volcanic_ash_embers',
  'necro_graveyard_mist',
]);

/**
 * V17 Ten Signature Gameplay-Coupled Dynamic Weathers (100% preserved for upstream telemetry).
 */
export const TEN_COUPLED_DYNAMIC_WEATHERS = Object.freeze([
  'clear',
  'mist',
  'rain',
  'thunderstorm',
  'highland_gale',
  'blizzard',
  'volcanic_ash_embers',
  'necro_graveyard_mist',
  'coastal_monsoon',
  'falling_leaves',
]);

export const WEATHER_DISPEL_ARTIFACTS = Object.freeze({
  bronze_serenity_sanskrit_bell: Object.freeze({
    id: 'bronze_serenity_sanskrit_bell',
    nameZh: '青铜静心梵铃',
    radiusM: 18.0,
    durationSec: 90.0,
    dispelsWeathers: Object.freeze([
      'volcanic_ash_embers',
      'volcanic_cinder_ashfall',
      'necro_graveyard_mist',
      'eclipse_crimson_miasma',
      'dense_valley_spirit_fog',
      'ash_embers',
      'mist',
    ]),
    fogAttenuationMultiplier: 0.38,
    particleSuppressionMultiplier: 0.16,
    loreZh: '云顶隐修院秘铸青铜梵铃，清越音波可震散周围 18m 内的灼肺火山灰雨、幽冥寒雾与蚀日魔瘴。',
  }),
  luminescent_mist_dispel_vial: Object.freeze({
    id: 'luminescent_mist_dispel_vial',
    nameZh: '幽光驱雾瓶',
    radiusM: 16.0,
    durationSec: 75.0,
    dispelsWeathers: Object.freeze([
      'necro_graveyard_mist',
      'volcanic_ash_embers',
      'volcanic_cinder_ashfall',
      'dense_valley_spirit_fog',
      'eclipse_crimson_miasma',
      'mist',
      'ash_embers',
    ]),
    fogAttenuationMultiplier: 0.35,
    particleSuppressionMultiplier: 0.15,
    loreZh: '封存荧光草泽灵露与星辉磷火的琉璃提瓶，开启后在 16m 半径内净除幽谷灵雾、幽冥寒雾与火山毒灰。',
  }),
});

/**
 * Backward-compatible mapping from V7-V18 weather aliases (English & Chinese) to physical profile keys.
 */
/**
 * Bidirectional canonical <-> short/HUD/polymorphic weather alias pairs for V18 12-state spectrum.
 */
export const V18_BIDIRECTIONAL_WEATHER_ALIASES = Object.freeze({
  // Short / HUD / Polymorphic alias -> V18 canonical ID
  clear_sky: 'clear_radiant_breeze',
  summer_sunlit_pollen: 'clear_radiant_breeze',
  spring_sakura_breeze: 'spring_blossom_petal_gust',
  spring_sakura: 'spring_blossom_petal_gust',
  summer_sunshower_rainbow: 'summer_sunshower_rainbow_mist',
  sunshower_double_rainbow: 'summer_sunshower_rainbow_mist',
  passing_shower: 'summer_sunshower_rainbow_mist',
  monsoon_downpour_rain: 'monsoon_downpour_storm',
  monsoon_slanted_rain: 'monsoon_downpour_storm',
  coastal_tradewind_spray: 'monsoon_downpour_storm',
  thunder_tempest_deluge: 'thunder_tempest_lightning',
  autumn_maple_gust: 'autumn_amber_leaf_gale',
  autumn_gale: 'autumn_amber_leaf_gale',
  badland_dust_squall: 'autumn_amber_leaf_gale',
  dense_mist: 'dense_valley_spirit_fog',
  winter_gentle_snowfall: 'winter_snowfall_flurry',
  frostspine_polar_blizzard: 'howling_alpine_blizzard',
  volcanic_ash: 'volcanic_cinder_ashfall',
  mana_aurora_spore: 'isekai_mana_aurora_spore_tide',
  astral_mana_aurora_spore: 'isekai_mana_aurora_spore_tide',
  mana_aurora_tide: 'isekai_mana_aurora_spore_tide',
  starfall_meteor: 'isekai_mana_aurora_spore_tide',
  crimson_eclipse: 'eclipse_crimson_miasma',
  demon_solar_eclipse: 'eclipse_crimson_miasma',
  blighted_crimson_miasma: 'eclipse_crimson_miasma',
  crimson_blood_rain: 'eclipse_crimson_miasma',

  // V18 canonical ID -> primary short / showcase alias (bidirectional lookup)
  clear_radiant_breeze: 'clear_sky',
  spring_blossom_petal_gust: 'spring_sakura_breeze',
  summer_sunshower_rainbow_mist: 'summer_sunshower_rainbow',
  monsoon_downpour_storm: 'monsoon_downpour_rain',
  thunder_tempest_lightning: 'thunder_tempest_deluge',
  autumn_amber_leaf_gale: 'autumn_maple_gust',
  dense_valley_spirit_fog: 'dense_mist',
  winter_snowfall_flurry: 'winter_gentle_snowfall',
  howling_alpine_blizzard: 'frostspine_polar_blizzard',
  volcanic_cinder_ashfall: 'volcanic_ash',
  isekai_mana_aurora_spore_tide: 'mana_aurora_spore',
  eclipse_crimson_miasma: 'crimson_eclipse',
});

/**
 * Exhaustive V7-V18 weather alias table (English & Chinese) mapping to canonical V18 or physical profile keys.
 */
export const LEGACY_WEATHER_ALIASES = Object.freeze({
  // V18 12 canonical IDs map directly to themselves
  clear_radiant_breeze: 'clear_radiant_breeze',
  spring_blossom_petal_gust: 'spring_blossom_petal_gust',
  summer_sunshower_rainbow_mist: 'summer_sunshower_rainbow_mist',
  monsoon_downpour_storm: 'monsoon_downpour_storm',
  thunder_tempest_lightning: 'thunder_tempest_lightning',
  autumn_amber_leaf_gale: 'autumn_amber_leaf_gale',
  dense_valley_spirit_fog: 'dense_valley_spirit_fog',
  winter_snowfall_flurry: 'winter_snowfall_flurry',
  howling_alpine_blizzard: 'howling_alpine_blizzard',
  volcanic_cinder_ashfall: 'volcanic_cinder_ashfall',
  isekai_mana_aurora_spore_tide: 'isekai_mana_aurora_spore_tide',
  eclipse_crimson_miasma: 'eclipse_crimson_miasma',

  // V18 R8-03 full bidirectional showcase, HUD & polymorphic aliases -> canonical V18 IDs
  clear_sky: 'clear_radiant_breeze',
  radiant_breeze: 'clear_radiant_breeze',
  summer_sunlit_pollen: 'clear_radiant_breeze',
  sunny: 'clear_radiant_breeze',
  spring_sakura_breeze: 'spring_blossom_petal_gust',
  spring_sakura: 'spring_blossom_petal_gust',
  sakura_breeze: 'spring_blossom_petal_gust',
  sakura_petal_gust: 'spring_blossom_petal_gust',
  blossom_petal_gust: 'spring_blossom_petal_gust',
  summer_sunshower_rainbow: 'summer_sunshower_rainbow_mist',
  sunshower_double_rainbow: 'summer_sunshower_rainbow_mist',
  sunshower_rainbow: 'summer_sunshower_rainbow_mist',
  passing_shower: 'summer_sunshower_rainbow_mist',
  double_rainbow: 'summer_sunshower_rainbow_mist',
  monsoon_downpour_rain: 'monsoon_downpour_storm',
  monsoon_slanted_rain: 'monsoon_downpour_storm',
  monsoon_rain: 'monsoon_downpour_storm',
  slanted_rain: 'monsoon_downpour_storm',
  coastal_tradewind_spray: 'monsoon_downpour_storm',
  storm_squall: 'monsoon_downpour_storm',
  abyssal_sea_rain: 'monsoon_downpour_storm',
  thunder_tempest_deluge: 'thunder_tempest_lightning',
  thunder_tempest: 'thunder_tempest_lightning',
  tempest_lightning: 'thunder_tempest_lightning',
  lightning_storm: 'thunder_tempest_lightning',
  autumn_maple_gust: 'autumn_amber_leaf_gale',
  autumn_gale: 'autumn_amber_leaf_gale',
  badland_dust_squall: 'autumn_amber_leaf_gale',
  dense_mist: 'dense_valley_spirit_fog',
  valley_spirit_fog: 'dense_valley_spirit_fog',
  winter_gentle_snowfall: 'winter_snowfall_flurry',
  snowfall_flurry: 'winter_snowfall_flurry',
  gentle_snowfall: 'winter_snowfall_flurry',
  light_snow: 'winter_snowfall_flurry',
  frostspine_polar_blizzard: 'howling_alpine_blizzard',
  alpine_blizzard: 'howling_alpine_blizzard',
  polar_blizzard: 'howling_alpine_blizzard',
  cinder_ashfall: 'volcanic_cinder_ashfall',
  mana_aurora_spore: 'isekai_mana_aurora_spore_tide',
  astral_mana_aurora_spore: 'isekai_mana_aurora_spore_tide',
  mana_aurora_tide: 'isekai_mana_aurora_spore_tide',
  starfall_meteor: 'isekai_mana_aurora_spore_tide',
  demon_solar_eclipse: 'eclipse_crimson_miasma',
  blighted_crimson_miasma: 'eclipse_crimson_miasma',
  crimson_blood_rain: 'eclipse_crimson_miasma',

  // Chinese & descriptive aliases for V18 12 states
  '澄澈晴空与暖阳浮尘微风': 'clear_radiant_breeze',
  '暖阳微风': 'clear_radiant_breeze',
  '晴朗微风': 'clear_radiant_breeze',
  '春樱漫舞晴风': 'spring_blossom_petal_gust',
  '春樱吹雪': 'spring_blossom_petal_gust',
  '异界春樱与灵花漫舞风': 'spring_blossom_petal_gust',
  '春樱灵花风': 'spring_blossom_petal_gust',
  '盛夏太阳雨双虹': 'summer_sunshower_rainbow_mist',
  '盛夏太阳雨': 'summer_sunshower_rainbow_mist',
  '盛夏太阳雨与虹彩水雾': 'summer_sunshower_rainbow_mist',
  '太阳雨': 'summer_sunshower_rainbow_mist',
  '虹彩太阳雨': 'summer_sunshower_rainbow_mist',
  '骤雨初歇': 'summer_sunshower_rainbow_mist',
  'sunshower': 'summer_sunshower_rainbow_mist',
  'rainbow_mist': 'summer_sunshower_rainbow_mist',
  '季风倾盆豪雨': 'monsoon_downpour_storm',
  '季风豪雨': 'monsoon_downpour_storm',
  '季风斜雨': 'monsoon_downpour_storm',
  '疾风骤雨': 'monsoon_downpour_storm',
  '绵密秋雨': 'monsoon_downpour_storm',
  'downpour': 'monsoon_downpour_storm',
  'heavy_rain': 'monsoon_downpour_storm',
  '雷暴裂空天威': 'thunder_tempest_lightning',
  '雷暴天威': 'thunder_tempest_lightning',
  '雷暴怒潮': 'thunder_tempest_lightning',
  '雷暴骤雨': 'thunder_tempest_lightning',
  '金秋枫叶流风': 'autumn_amber_leaf_gale',
  '金风落叶': 'autumn_amber_leaf_gale',
  '幽谷灵雾': 'dense_valley_spirit_fog',
  '幽谷浓雾': 'dense_valley_spirit_fog',
  '河谷浓雾': 'dense_valley_spirit_fog',
  '幽谷灵雾与丁达尔斜射光束': 'dense_valley_spirit_fog',
  'spirit_fog': 'dense_valley_spirit_fog',
  '瑞雪纷飞': 'winter_snowfall_flurry',
  '凛冬瑞雪': 'winter_snowfall_flurry',
  '极寒高山暴风雪': 'howling_alpine_blizzard',
  '极寒暴风雪': 'howling_alpine_blizzard',
  '凛冬暴风雪': 'howling_alpine_blizzard',
  '凛冬风雪': 'howling_alpine_blizzard',
  '火山黑灰余烬': 'volcanic_cinder_ashfall',
  '烬冠火山灰': 'volcanic_cinder_ashfall',
  '熔岩落灰': 'volcanic_cinder_ashfall',
  '火山黑灰与余烬火星': 'volcanic_cinder_ashfall',
  '魔素极光孢潮': 'isekai_mana_aurora_spore_tide',
  '魔素极光潮': 'isekai_mana_aurora_spore_tide',
  '魔素极光孢子潮': 'isekai_mana_aurora_spore_tide',
  '星陨流光': 'isekai_mana_aurora_spore_tide',
  'mana_spore_tide': 'isekai_mana_aurora_spore_tide',
  'mana_aurora': 'isekai_mana_aurora_spore_tide',
  '魔王蚀日绯红': 'eclipse_crimson_miasma',
  '魔王蚀日': 'eclipse_crimson_miasma',
  '绯红血雨': 'eclipse_crimson_miasma',
  '魔王蚀日绯红瘴雾': 'eclipse_crimson_miasma',
  '蚀日绯红瘴雾': 'eclipse_crimson_miasma',
  'crimson_eclipse': 'eclipse_crimson_miasma',
  'eclipse_miasma': 'eclipse_crimson_miasma',

  // Legacy V7-V17 aliases preserved 100%
  clear_autumn: 'clear',
  '晴空': 'clear',
  '澄澈晴空': 'clear_radiant_breeze',
  dusk_fireflies: 'summer_fireflies',
  canyon_rain: 'rain',
  light_rain: 'rain',
  drizzle: 'rain',
  '细雨': 'rain',
  '绵绵细雨': 'rain',
  '雷暴': 'thunderstorm',
  '雷暴倾盆': 'thunderstorm',
  cloudy: 'cloudy',
  overcast: 'cloudy',
  partly_cloudy: 'cloudy',
  mist: 'mist',
  fog: 'mist',
  thin_mist: 'mist',
  morning_mist: 'mist',
  '晨雾': 'mist',
  '晨岚薄雾': 'mist',
  highland_gale: 'highland_gale',
  plateau_gale: 'highland_gale',
  steppe_gale: 'highland_gale',
  '高原劲风': 'highland_gale',
  northern_blizzard: 'blizzard',
  '北境暴风雪': 'blizzard',
  ash_embers: 'ash_embers',
  volcanic_ash_embers: 'volcanic_ash_embers',
  volcanic_ash: 'volcanic_cinder_ashfall',
  volcanic_ash_rain: 'volcanic_ash_embers',
  '火山灰雨': 'volcanic_ash_embers',
  necro_graveyard_mist: 'necro_graveyard_mist',
  necro_mist: 'necro_graveyard_mist',
  graveyard_mist: 'necro_graveyard_mist',
  nether_cold_mist: 'necro_graveyard_mist',
  '幽冥寒雾': 'necro_graveyard_mist',
  '死灵寒雾': 'necro_graveyard_mist',
  coastal_monsoon: 'coastal_monsoon',
  sea_monsoon: 'coastal_monsoon',
  monsoon: 'monsoon_downpour_storm',
  '海岸季风': 'coastal_monsoon',
  '顺风季风': 'coastal_monsoon',
  autumn_leaf_wind: 'falling_leaves',
  '金秋落叶风': 'falling_leaves',
  '金秋枫叶舞': 'falling_leaves',
});

/**
 * Maps any V7-V18 weather key to its canonical V18 12-state profile ID.
 */
const LEGACY_TO_V18_PROFILE_MAP = Object.freeze({
  clear: 'clear_radiant_breeze',
  clear_autumn: 'clear_radiant_breeze',
  cloudy: 'clear_radiant_breeze',
  spring_blossoms: 'spring_blossom_petal_gust',
  summer_sunshower_rainbow_mist: 'summer_sunshower_rainbow_mist',
  rain: 'monsoon_downpour_storm',
  coastal_monsoon: 'monsoon_downpour_storm',
  thunderstorm: 'thunder_tempest_lightning',
  falling_leaves: 'autumn_amber_leaf_gale',
  highland_gale: 'autumn_amber_leaf_gale',
  mist: 'dense_valley_spirit_fog',
  snow: 'winter_snowfall_flurry',
  blizzard: 'howling_alpine_blizzard',
  ash_embers: 'volcanic_cinder_ashfall',
  volcanic_ash_embers: 'volcanic_cinder_ashfall',
  summer_fireflies: 'isekai_mana_aurora_spore_tide',
  necro_graveyard_mist: 'eclipse_crimson_miasma',
});

export const V18_WEATHER_ID_ALIASES = Object.freeze({
  ...LEGACY_WEATHER_ALIASES,
  ...LEGACY_TO_V18_PROFILE_MAP,
});

/**
 * Canonical V18 12-state weather ID normalizer (`normalizeV18WeatherId(rawId)`).
 * Resolves all V18 canonical IDs, showcase/HUD/polymorphic aliases, legacy V7-V17 IDs,
 * and Chinese display names to one of the 12 `V18_WEATHER_PROFILE_IDS`.
 */
export function normalizeV18WeatherId(rawId) {
  let raw = '';
  if (rawId && typeof rawId === 'object') {
    raw = String(
      rawId.v18WeatherId ||
        rawId.weatherId ||
        rawId.currentWeather ||
        rawId.currentWeatherId ||
        rawId.weather ||
        rawId.id ||
        rawId.weatherNameZh ||
        rawId.currentWeatherNameZh ||
        ''
    ).trim();
  } else {
    raw = String(rawId || '').trim();
  }
  if (!raw) return 'clear_radiant_breeze';
  const lower = raw.toLowerCase();
  if (V18_WEATHER_PROFILE_IDS.includes(lower)) return lower;

  const aliased = LEGACY_WEATHER_ALIASES[raw] || LEGACY_WEATHER_ALIASES[lower] || lower;
  if (V18_WEATHER_PROFILE_IDS.includes(aliased)) return aliased;
  if (Object.prototype.hasOwnProperty.call(LEGACY_TO_V18_PROFILE_MAP, aliased)) {
    return LEGACY_TO_V18_PROFILE_MAP[aliased];
  }

  // Priority-ordered substring matching (sunshower/eclipse/monsoon checked strictly before mist/fog!)
  if (lower.includes('sunshower') || lower.includes('rainbow') || raw.includes('太阳雨') || raw.includes('双虹') || raw.includes('骤雨初歇')) {
    return 'summer_sunshower_rainbow_mist';
  }
  if (lower.includes('eclipse') || lower.includes('blood_rain') || raw.includes('蚀日') || raw.includes('血雨')) {
    return 'eclipse_crimson_miasma';
  }
  if (lower.includes('aurora') || lower.includes('mana') || lower.includes('spore') || lower.includes('starfall') || raw.includes('极光') || raw.includes('魔素') || raw.includes('孢')) {
    return 'isekai_mana_aurora_spore_tide';
  }
  if (lower.includes('sakura') || lower.includes('blossom') || lower.includes('petal') || raw.includes('樱')) {
    return 'spring_blossom_petal_gust';
  }
  if (lower.includes('thunder') || lower.includes('tempest') || lower.includes('lightning') || raw.includes('雷')) {
    return 'thunder_tempest_lightning';
  }
  if (lower.includes('monsoon') || lower.includes('downpour') || lower.includes('slanted_rain') || lower.includes('rain') || lower.includes('drizzle') || raw.includes('豪雨') || raw.includes('斜雨') || raw.includes('骤雨') || raw.includes('秋雨') || raw.includes('细雨')) {
    return 'monsoon_downpour_storm';
  }
  if (lower.includes('blizzard') || lower.includes('frostspine') || lower.includes('whiteout') || raw.includes('暴风雪') || raw.includes('暴雪')) {
    return 'howling_alpine_blizzard';
  }
  if (lower.includes('snow') || lower.includes('flurry') || raw.includes('瑞雪') || raw.includes('雪')) {
    return 'winter_snowfall_flurry';
  }
  if (lower.includes('volcan') || lower.includes('cinder') || lower.includes('ash') || lower.includes('ember') || raw.includes('火山') || raw.includes('余烬') || raw.includes('落灰')) {
    return 'volcanic_cinder_ashfall';
  }
  if (lower.includes('maple') || lower.includes('autumn') || lower.includes('leaf') || lower.includes('gale') || raw.includes('枫') || raw.includes('落叶') || raw.includes('劲风')) {
    return 'autumn_amber_leaf_gale';
  }
  if (lower.includes('spirit_fog') || lower.includes('fog') || lower.includes('mist') || raw.includes('灵雾') || raw.includes('浓雾') || raw.includes('晨雾')) {
    return 'dense_valley_spirit_fog';
  }
  return 'clear_radiant_breeze';
}

export function resolveV18WeatherProfileId(weatherInput) {
  return normalizeV18WeatherId(weatherInput);
}

export function getV18WeatherDisplayNameZh(weatherInput) {
  const canonicalId = normalizeV18WeatherId(weatherInput);
  return V18_WEATHER_PROFILES[canonicalId]?.nameZh || '澄澈晴空';
}

let _sharedActiveV18WeatherSync = {
  v18WeatherId: 'autumn_amber_leaf_gale',
  weatherNameZh: '金秋枫叶流风',
  intensity: 1.0,
  updatedSeq: 0,
};

/**
 * V18 12-State Isekai & Four-Season Volumetric Weather Spectrum (`V18_WEATHER_PROFILES`).
 * Couples physical chiaroscuro lighting, 5-layer volumetric curtain parameters, physical wind vector speeds,
 * shader wetness/snow/mana/eclipse/lightning outputs, and deep CRPG/Isekai gameplay mechanics.
 */
export const V18_WEATHER_PROFILES = Object.freeze({
  // 1) 澄澈晴空与暖阳浮尘微风
  clear_radiant_breeze: Object.freeze({
    id: 'clear_radiant_breeze',
    v18ProfileId: 'clear_radiant_breeze',
    legacyWeatherId: 'clear',
    category: 'seasonal',
    isIsekaiPhenomenon: false,
    nameZh: '澄澈晴空',
    shortNameZh: '澄澈晴空',
    nameEn: 'Clear Radiant Breeze & Sunlit Motes',
    gameplaySummaryZh: '视野澄明开阔，全队先攻 +1，察觉检定 +1，露天行军移速 +1.0m',
    sunMultiplier: 1.05,
    hemiMultiplier: 0.98,
    ambientMultiplier: 0.96,
    rimMultiplier: 1.00,
    minKeyToFillRatio: 6.2,
    fogDensityDelta: -0.0012,
    fogTintHex: '#739cc4',
    fogTintBlend: 0.08,
    bloomDelta: 0.02,
    targetWetness: 0.0,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.08,
    mieScatteringScale: 1.15,
    horizonHazeBoost: 0.0,
    windSpeedMps: 2.8,
    curtainArchetype: 'radiant_breeze_motes',
    godRayBaseStrength: 0.42,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 112,
    softwareInstances: 26,
  }),

  // 2) 异界春樱与灵花漫舞风
  spring_blossom_petal_gust: Object.freeze({
    id: 'spring_blossom_petal_gust',
    v18ProfileId: 'spring_blossom_petal_gust',
    legacyWeatherId: 'spring_blossoms',
    category: 'isekai_seasonal',
    isIsekaiPhenomenon: true,
    nameZh: '春樱漫舞晴风',
    shortNameZh: '春樱漫舞晴风',
    nameEn: 'Isekai Sakura & Spirit-Blossom Gust',
    gameplaySummaryZh: '粉白春樱与苍翠灵花随风旋舞，旅途心情士气 +1，游说与交涉检定 +1',
    sunMultiplier: 1.04,
    hemiMultiplier: 0.98,
    ambientMultiplier: 0.96,
    rimMultiplier: 1.02,
    minKeyToFillRatio: 5.8,
    fogDensityDelta: -0.0006,
    fogTintHex: '#7da4cb',
    fogTintBlend: 0.12,
    bloomDelta: 0.04,
    targetWetness: 0.0,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.16,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.14,
    mieScatteringScale: 1.10,
    horizonHazeBoost: 0.03,
    windSpeedMps: 5.4,
    curtainArchetype: 'blossom_petal_vortex',
    godRayBaseStrength: 0.30,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 340,
    softwareInstances: 120,
  }),

  // 3) 盛夏太阳雨与虹彩水雾
  summer_sunshower_rainbow_mist: Object.freeze({
    id: 'summer_sunshower_rainbow_mist',
    v18ProfileId: 'summer_sunshower_rainbow_mist',
    legacyWeatherId: 'rain',
    category: 'isekai_seasonal',
    isIsekaiPhenomenon: true,
    nameZh: '盛夏太阳雨双虹',
    shortNameZh: '盛夏太阳雨',
    nameEn: 'Golden Sunshower & Double Rainbow Mist',
    gameplaySummaryZh: '金阳穿透稀疏银雨并在远空凝成双虹弧带，农田自动灌溉生长 +40%，心情与垂钓咬钩率大幅提升',
    sunMultiplier: 0.96,
    hemiMultiplier: 0.90,
    ambientMultiplier: 0.86,
    rimMultiplier: 1.04,
    minKeyToFillRatio: 5.6,
    fogDensityDelta: 0.0006,
    fogTintHex: '#76a4cc',
    fogTintBlend: 0.18,
    bloomDelta: 0.05,
    targetWetness: 0.54,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.12,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.32,
    mieScatteringScale: 1.32,
    horizonHazeBoost: 0.10,
    windSpeedMps: 4.2,
    curtainArchetype: 'sunshower_rainbow',
    godRayBaseStrength: 0.76,
    rainbowArcBaseStrength: 1.0,
    hasGroundSplashRipples: true,
    hasForkedLightningPillar: false,
    gpuInstances: 240,
    softwareInstances: 88,
  }),

  // 4) 疾风骤雨
  monsoon_downpour_storm: Object.freeze({
    id: 'monsoon_downpour_storm',
    v18ProfileId: 'monsoon_downpour_storm',
    legacyWeatherId: 'rain',
    category: 'storm',
    isIsekaiPhenomenon: false,
    nameZh: '季风倾盆豪雨',
    shortNameZh: '季风豪雨',
    nameEn: 'Wind-Slanted Monsoon Downpour & Splash Ripples',
    gameplaySummaryZh: '受风矢倾斜的密集雨幕与地面溅水涟漪：火系伤害 -15%，雷电感电伤害 +25% 且传导连锁 +1，农田免浇水',
    sunMultiplier: 0.70,
    hemiMultiplier: 0.64,
    ambientMultiplier: 0.60,
    rimMultiplier: 0.88,
    minKeyToFillRatio: 5.0,
    fogDensityDelta: 0.0026,
    fogTintHex: '#516f8c',
    fogTintBlend: 0.36,
    bloomDelta: 0.03,
    targetWetness: 0.92,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.82,
    mieScatteringScale: 0.50,
    horizonHazeBoost: 0.22,
    windSpeedMps: 13.8,
    curtainArchetype: 'slanted_rain_downpour',
    godRayBaseStrength: 0.0,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: true,
    hasForkedLightningPillar: false,
    gpuInstances: 440,
    softwareInstances: 136,
  }),

  // 5) 雷暴天威
  thunder_tempest_lightning: Object.freeze({
    id: 'thunder_tempest_lightning',
    v18ProfileId: 'thunder_tempest_lightning',
    legacyWeatherId: 'thunderstorm',
    category: 'storm',
    isIsekaiPhenomenon: false,
    nameZh: '雷暴裂空天威',
    shortNameZh: '雷暴天威',
    nameEn: 'Thunder Tempest & Forked Sky-Pillar Lightning',
    gameplaySummaryZh: '乌云压顶与锯齿分叉闪电光柱：火系 -30%，雷系感电 +35%（范围 +4m、连锁 +2），雷霆裂鳞鳗王出没',
    sunMultiplier: 0.54,
    hemiMultiplier: 0.48,
    ambientMultiplier: 0.44,
    rimMultiplier: 0.84,
    minKeyToFillRatio: 4.8,
    fogDensityDelta: 0.0040,
    fogTintHex: '#364a63',
    fogTintBlend: 0.48,
    bloomDelta: 0.07,
    targetWetness: 1.0,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.94,
    mieScatteringScale: 0.32,
    horizonHazeBoost: 0.28,
    windSpeedMps: 17.6,
    curtainArchetype: 'tempest_lightning_storm',
    godRayBaseStrength: 0.0,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: true,
    hasForkedLightningPillar: true,
    gpuInstances: 480,
    softwareInstances: 84,
  }),

  // 6) 金秋枫叶流风
  autumn_amber_leaf_gale: Object.freeze({
    id: 'autumn_amber_leaf_gale',
    v18ProfileId: 'autumn_amber_leaf_gale',
    legacyWeatherId: 'falling_leaves',
    category: 'seasonal',
    isIsekaiPhenomenon: false,
    nameZh: '金秋枫叶流风',
    shortNameZh: '金秋枫流',
    nameEn: 'Autumn Amber & Crimson Maple Gale',
    gameplaySummaryZh: '金黄银杏与赭红枫叶乘风滑翔，顺风行军追风驹与双峰驼队耐力恢复提升，行商移速 +14%',
    sunMultiplier: 1.04,
    hemiMultiplier: 0.94,
    ambientMultiplier: 0.92,
    rimMultiplier: 0.99,
    minKeyToFillRatio: 6.2,
    fogDensityDelta: -0.0002,
    fogTintHex: '#769cc2',
    fogTintBlend: 0.10,
    bloomDelta: 0.02,
    targetWetness: 0.0,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.16,
    mieScatteringScale: 1.24,
    horizonHazeBoost: 0.05,
    windSpeedMps: 9.6,
    curtainArchetype: 'amber_maple_gale',
    godRayBaseStrength: 0.28,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 310,
    softwareInstances: 52,
  }),

  // 7) 幽谷灵雾与丁达尔斜射光束
  dense_valley_spirit_fog: Object.freeze({
    id: 'dense_valley_spirit_fog',
    v18ProfileId: 'dense_valley_spirit_fog',
    legacyWeatherId: 'mist',
    category: 'isekai_atmosphere',
    isIsekaiPhenomenon: true,
    nameZh: '幽谷灵雾',
    shortNameZh: '幽谷灵雾',
    nameEn: 'Dense Valley Spirit-Fog & Volumetric God-Ray Cones',
    gameplaySummaryZh: '乳白灵雾漫过林谷且斜阳凝为丁达尔光束，全队潜行隐匿检定 +3，超远距射击视野微缩',
    sunMultiplier: 0.86,
    hemiMultiplier: 0.78,
    ambientMultiplier: 0.74,
    rimMultiplier: 0.96,
    minKeyToFillRatio: 5.4,
    fogDensityDelta: 0.0024,
    fogTintHex: '#789ec0',
    fogTintBlend: 0.36,
    bloomDelta: 0.05,
    targetWetness: 0.22,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.20,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.38,
    mieScatteringScale: 1.38,
    horizonHazeBoost: 0.26,
    windSpeedMps: 2.2,
    curtainArchetype: 'spirit_fog_godrays',
    godRayBaseStrength: 1.0,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 210,
    softwareInstances: 40,
  }),

  // 8) 瑞雪纷飞
  winter_snowfall_flurry: Object.freeze({
    id: 'winter_snowfall_flurry',
    v18ProfileId: 'winter_snowfall_flurry',
    legacyWeatherId: 'snow',
    category: 'seasonal',
    isIsekaiPhenomenon: false,
    nameZh: '瑞雪纷飞',
    shortNameZh: '瑞雪纷飞',
    nameEn: 'Sinusoidal Hex-Crystal Winter Snowfall',
    gameplaySummaryZh: '六角冰晶雪片随正弦风场轻柔飘摇，驱动地表与屋脊积雪厚度渐增，冰霜伤害 +15%',
    sunMultiplier: 0.90,
    hemiMultiplier: 0.82,
    ambientMultiplier: 0.78,
    rimMultiplier: 0.98,
    minKeyToFillRatio: 5.6,
    fogDensityDelta: 0.0014,
    fogTintHex: '#6f90af',
    fogTintBlend: 0.24,
    bloomDelta: 0.03,
    targetWetness: 0.0,
    snowOverride: 0.94,
    frostFloor: 0.88,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.40,
    mieScatteringScale: 0.94,
    horizonHazeBoost: 0.16,
    windSpeedMps: 3.8,
    curtainArchetype: 'sinusoidal_snow_flurry',
    godRayBaseStrength: 0.16,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 340,
    softwareInstances: 58,
  }),

  // 9) 极寒暴风雪
  howling_alpine_blizzard: Object.freeze({
    id: 'howling_alpine_blizzard',
    v18ProfileId: 'howling_alpine_blizzard',
    legacyWeatherId: 'blizzard',
    category: 'storm',
    isIsekaiPhenomenon: false,
    nameZh: '极寒暴风雪',
    shortNameZh: '极寒暴雪',
    nameEn: 'Howling Alpine Whiteout Blizzard',
    gameplaySummaryZh: '横向高速冰晶雪幕封山：非牦牛或冰龙坐骑移速受限，饮用热汤魔物料理或热马奶酒可完全免疫寒颤',
    sunMultiplier: 0.64,
    hemiMultiplier: 0.58,
    ambientMultiplier: 0.54,
    rimMultiplier: 0.95,
    minKeyToFillRatio: 5.0,
    fogDensityDelta: 0.0086,
    fogTintHex: '#5c7c9e',
    fogTintBlend: 0.56,
    bloomDelta: 0.04,
    targetWetness: 0.0,
    snowOverride: 1.0,
    frostFloor: 1.0,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.88,
    mieScatteringScale: 0.46,
    horizonHazeBoost: 0.33,
    windSpeedMps: 21.5,
    curtainArchetype: 'alpine_blizzard_gale',
    godRayBaseStrength: 0.0,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 480,
    softwareInstances: 84,
  }),

  // 10) 火山黑灰与余烬火星
  volcanic_cinder_ashfall: Object.freeze({
    id: 'volcanic_cinder_ashfall',
    v18ProfileId: 'volcanic_cinder_ashfall',
    legacyWeatherId: 'volcanic_ash_embers',
    category: 'calamity',
    isIsekaiPhenomenon: false,
    nameZh: '火山黑灰余烬',
    shortNameZh: '火山余烬',
    nameEn: 'Volcanic Char-Ash Flakes & Rising Ember Sparks',
    gameplaySummaryZh: '暗黑焦灰絮片与上升赤红火星交织：火系法术威力 +20%，露天察觉 -2（梵铃与驱雾瓶可局部净除）',
    sunMultiplier: 0.74,
    hemiMultiplier: 0.54,
    ambientMultiplier: 0.46,
    rimMultiplier: 1.08,
    minKeyToFillRatio: 6.4,
    fogDensityDelta: 0.0021,
    fogTintHex: '#4a1c14',
    fogTintBlend: 0.38,
    bloomDelta: 0.06,
    targetWetness: 0.0,
    snowOverride: 0.0,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.18,
    cloudCover: 0.76,
    mieScatteringScale: 0.62,
    horizonHazeBoost: 0.18,
    windSpeedMps: 6.4,
    curtainArchetype: 'volcanic_ash_and_embers',
    godRayBaseStrength: 0.0,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 300,
    softwareInstances: 56,
  }),

  // 11) 【异世界特色】魔素极光孢子潮
  isekai_mana_aurora_spore_tide: Object.freeze({
    id: 'isekai_mana_aurora_spore_tide',
    v18ProfileId: 'isekai_mana_aurora_spore_tide',
    legacyWeatherId: 'summer_fireflies',
    category: 'isekai_phenomenon',
    isIsekaiPhenomenon: true,
    nameZh: '魔素极光孢潮',
    shortNameZh: '魔素极光潮',
    nameEn: 'Isekai Mana-Aurora Ascending Spore Tide',
    gameplaySummaryZh: '苍青与琥珀色发光魔素孢子自大地向夜空升腾：法术位共鸣回复速度 +50%，神秘遗物鉴定大成功率 +25% 且奥术 +2',
    sunMultiplier: 0.94,
    hemiMultiplier: 0.88,
    ambientMultiplier: 0.84,
    rimMultiplier: 1.18,
    minKeyToFillRatio: 5.8,
    fogDensityDelta: -0.0002,
    fogTintHex: '#2f6e86',
    fogTintBlend: 0.24,
    skyZenithOverrideHex: '#0d2b4c',
    skyMidOverrideHex: '#1b5876',
    rimTintOverrideHex: '#3cf2d2',
    bloomDelta: 0.08,
    targetWetness: 0.0,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 1.0,
    targetEclipseCrimsonTint: 0.0,
    auroraBoostOverride: 0.92,
    cloudCover: 0.12,
    mieScatteringScale: 1.16,
    horizonHazeBoost: 0.08,
    windSpeedMps: 2.6,
    curtainArchetype: 'isekai_mana_spores',
    godRayBaseStrength: 0.34,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 360,
    softwareInstances: 64,
  }),

  // 12) 【异世界异变】魔王蚀日绯红瘴雾
  eclipse_crimson_miasma: Object.freeze({
    id: 'eclipse_crimson_miasma',
    v18ProfileId: 'eclipse_crimson_miasma',
    legacyWeatherId: 'necro_graveyard_mist',
    category: 'isekai_calamity',
    isIsekaiPhenomenon: true,
    nameZh: '魔王蚀日绯红',
    shortNameZh: '魔王蚀日',
    nameEn: 'Demon-Lord Eclipse & Crimson Copper Miasma',
    gameplaySummaryZh: '天光化作暗绯紫铜色且暗红魔瘴翻涌：敌对暗域魔物进入精英狂暴态，击败强敌高阶魔核与秘宝掉率翻倍（x2.0）',
    sunMultiplier: 0.64,
    hemiMultiplier: 0.46,
    ambientMultiplier: 0.40,
    rimMultiplier: 1.24,
    minKeyToFillRatio: 6.6,
    fogDensityDelta: 0.0028,
    fogTintHex: '#4c1828',
    fogTintBlend: 0.56,
    skyZenithOverrideHex: '#220916',
    skyMidOverrideHex: '#4f1728',
    sunTintOverrideHex: '#d9543e',
    rimTintOverrideHex: '#ff3b52',
    bloomDelta: 0.07,
    targetWetness: 0.16,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 1.0,
    cloudCover: 0.80,
    mieScatteringScale: 0.56,
    horizonHazeBoost: 0.25,
    windSpeedMps: 7.2,
    curtainArchetype: 'eclipse_crimson_miasma',
    godRayBaseStrength: 0.0,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 340,
    softwareInstances: 62,
  }),
});

export const SEASON_DEFINITIONS = Object.freeze({
  spring: Object.freeze({
    id: 'spring',
    index: 0,
    nameZh: '翠春',
    nameEn: 'Verdant Spring',
    subtitleZh: '嫩翠草甸与异界春樱灵花风',
    defaultWeather: 'spring_blossoms',
    weatherPool: Object.freeze([
      'clear_radiant_breeze',
      'spring_blossom_petal_gust',
      'dense_valley_spirit_fog',
      'monsoon_downpour_storm',
      'isekai_mana_aurora_spore_tide',
    ]),
    weatherWeights: Object.freeze([0.26, 0.36, 0.12, 0.14, 0.12]),
    baselineSnow: 0.0,
    baselineFrost: 0.0,
    sakuraBloomRatio: 0.64,
    skyTintHex: '#82b8ee',
    skyTintStrength: 0.34,
    sunColorTintHex: '#fff3dc',
    sunTintStrength: 0.34,
    groundBounceHex: '#1f281c',
    groundTintStrength: 0.26,
    rimTintHex: '#98caf8',
    rimTintStrength: 0.34,
    fogTintHex: '#76a2cc',
    fogTintStrength: 0.20,
    fogDensityScale: 0.90,
    sunIntensityScale: 1.03,
    hemiIntensityScale: 0.97,
    ambientIntensityScale: 0.95,
    rimIntensityScale: 1.00,
    sunElevationScale: 1.04,
    exposureDelta: 0.0,
    emissiveWarmth: 0.22,
    auroraBoost: 0.12,
    minKeyToFillFloor: 5.4,
    mieGlowScale: 1.04,
    horizonHazeScale: 1.00,
    favoredCrops: Object.freeze(['sakura_spirit_tea', 'emerald_dew_herb', 'spring_barley']),
    seasonalCropYieldMultiplier: 1.25,
    fishKing: Object.freeze({
      id: 'sakura_mirror_carp_king',
      nameZh: '樱瓣镜鲤王',
      nameEn: 'Sakura Mirror Carp King',
      peakWeathers: Object.freeze(['spring_blossoms', 'spring_blossom_petal_gust', 'rain', 'monsoon_downpour_storm']),
    }),
  }),
  summer: Object.freeze({
    id: 'summer',
    index: 1,
    nameZh: '盛夏',
    nameEn: 'High Summer',
    subtitleZh: '虹彩太阳雨与魔素流萤星夜',
    defaultWeather: 'summer_sunshower_rainbow_mist',
    weatherPool: Object.freeze([
      'clear_radiant_breeze',
      'summer_sunshower_rainbow_mist',
      'monsoon_downpour_storm',
      'thunder_tempest_lightning',
      'isekai_mana_aurora_spore_tide',
    ]),
    weatherWeights: Object.freeze([0.26, 0.26, 0.18, 0.16, 0.14]),
    baselineSnow: 0.0,
    baselineFrost: 0.0,
    sakuraBloomRatio: 0.0,
    skyTintHex: '#6eb4f6',
    skyTintStrength: 0.42,
    sunColorTintHex: '#fff2cc',
    sunTintStrength: 0.36,
    groundBounceHex: '#1a251c',
    groundTintStrength: 0.28,
    rimTintHex: '#78c4fc',
    rimTintStrength: 0.40,
    fogTintHex: '#6f9ec9',
    fogTintStrength: 0.22,
    fogDensityScale: 0.82,
    sunIntensityScale: 1.06,
    hemiIntensityScale: 0.98,
    ambientIntensityScale: 0.96,
    rimIntensityScale: 1.02,
    sunElevationScale: 1.15,
    exposureDelta: 0.0,
    emissiveWarmth: 0.18,
    auroraBoost: 0.10,
    minKeyToFillFloor: 5.6,
    mieGlowScale: 0.98,
    horizonHazeScale: 0.95,
    favoredCrops: Object.freeze(['sunflare_melon', 'golden_hops', 'firefly_lotus']),
    seasonalCropYieldMultiplier: 1.30,
    fishKing: Object.freeze({
      id: 'emerald_lantern_sturgeon_king',
      nameZh: '流萤碧鳞鲟王',
      nameEn: 'Emerald Lantern Sturgeon King',
      peakWeathers: Object.freeze([
        'summer_fireflies',
        'isekai_mana_aurora_spore_tide',
        'summer_sunshower_rainbow_mist',
        'thunderstorm',
        'thunder_tempest_lightning',
      ]),
    }),
  }),
  autumn: Object.freeze({
    id: 'autumn',
    index: 2,
    nameZh: '金秋',
    nameEn: 'Golden Autumn',
    subtitleZh: '琥珀斜阳暖晖与红枫金叶流风',
    defaultWeather: 'falling_leaves',
    weatherPool: Object.freeze([
      'clear_radiant_breeze',
      'autumn_amber_leaf_gale',
      'dense_valley_spirit_fog',
      'monsoon_downpour_storm',
      'volcanic_cinder_ashfall',
    ]),
    weatherWeights: Object.freeze([0.24, 0.38, 0.16, 0.14, 0.08]),
    baselineSnow: 0.0,
    baselineFrost: 0.0,
    sakuraBloomRatio: 0.0,
    skyTintHex: '#79aee4',
    skyTintStrength: 0.36,
    sunColorTintHex: '#ffc874',
    sunTintStrength: 0.54,
    groundBounceHex: '#241a14',
    groundTintStrength: 0.28,
    rimTintHex: '#8ebce8',
    rimTintStrength: 0.34,
    fogTintHex: '#779ec3',
    fogTintStrength: 0.22,
    fogDensityScale: 0.94,
    sunIntensityScale: 1.05,
    hemiIntensityScale: 0.93,
    ambientIntensityScale: 0.91,
    rimIntensityScale: 1.00,
    sunElevationScale: 0.80,
    exposureDelta: 0.0,
    emissiveWarmth: 0.46,
    auroraBoost: 0.18,
    minKeyToFillFloor: 5.8,
    mieGlowScale: 1.24,
    horizonHazeScale: 1.05,
    favoredCrops: Object.freeze(['amber_pumpkin', 'crimson_maple_wheat', 'cinder_truffle']),
    seasonalCropYieldMultiplier: 1.35,
    fishKing: Object.freeze({
      id: 'maple_crown_salmon_king',
      nameZh: '枫冠赤金鲑王',
      nameEn: 'Maple Crown Salmon King',
      peakWeathers: Object.freeze(['falling_leaves', 'autumn_amber_leaf_gale', 'rain', 'monsoon_downpour_storm']),
    }),
  }),
  winter: Object.freeze({
    id: 'winter',
    index: 3,
    nameZh: '凛冬',
    nameEn: 'Rime Winter',
    subtitleZh: '冰蓝冷影瑞雪与极寒雪幕蚀日',
    defaultWeather: 'snow',
    weatherPool: Object.freeze([
      'clear_radiant_breeze',
      'winter_snowfall_flurry',
      'howling_alpine_blizzard',
      'isekai_mana_aurora_spore_tide',
      'eclipse_crimson_miasma',
    ]),
    weatherWeights: Object.freeze([0.22, 0.38, 0.22, 0.10, 0.08]),
    baselineSnow: 0.80,
    baselineFrost: 0.84,
    sakuraBloomRatio: 0.0,
    snowHighlightHex: '#e8f1f8',
    snowColdShadowHex: '#94b8dc',
    skyTintHex: '#72aae6',
    skyTintStrength: 0.52,
    sunColorTintHex: '#ffeed2',
    sunTintStrength: 0.42,
    groundBounceHex: '#171f2a',
    groundTintStrength: 0.30,
    rimTintHex: '#8ec4f2',
    rimTintStrength: 0.50,
    fogTintHex: '#7ca3c8',
    fogTintStrength: 0.24,
    fogDensityScale: 0.92,
    sunIntensityScale: 1.03,
    hemiIntensityScale: 0.90,
    ambientIntensityScale: 0.86,
    rimIntensityScale: 1.06,
    sunElevationScale: 0.72,
    exposureDelta: -0.02,
    emissiveWarmth: 0.92,
    auroraBoost: 0.36,
    minKeyToFillFloor: 6.0,
    mieGlowScale: 1.14,
    horizonHazeScale: 1.08,
    favoredCrops: Object.freeze(['frost_ginseng', 'icecrystal_turnip', 'winter_rye']),
    seasonalCropYieldMultiplier: 1.15,
    fishKing: Object.freeze({
      id: 'glacial_rime_trout_king',
      nameZh: '凛霜冰晶鳟王',
      nameEn: 'Glacial Rime Trout King',
      peakWeathers: Object.freeze(['snow', 'winter_snowfall_flurry', 'blizzard', 'howling_alpine_blizzard']),
    }),
  }),
});

export const SEASONAL_LIGHTING_PROFILES = Object.freeze({
  spring: Object.freeze({
    def: SEASON_DEFINITIONS.spring,
    skyTint: new THREE.Color(SEASON_DEFINITIONS.spring.skyTintHex),
    sunTint: new THREE.Color(SEASON_DEFINITIONS.spring.sunColorTintHex),
    groundBounce: new THREE.Color(SEASON_DEFINITIONS.spring.groundBounceHex),
    rimTint: new THREE.Color(SEASON_DEFINITIONS.spring.rimTintHex),
    fogTint: new THREE.Color(SEASON_DEFINITIONS.spring.fogTintHex),
  }),
  summer: Object.freeze({
    def: SEASON_DEFINITIONS.summer,
    skyTint: new THREE.Color(SEASON_DEFINITIONS.summer.skyTintHex),
    sunTint: new THREE.Color(SEASON_DEFINITIONS.summer.sunColorTintHex),
    groundBounce: new THREE.Color(SEASON_DEFINITIONS.summer.groundBounceHex),
    rimTint: new THREE.Color(SEASON_DEFINITIONS.summer.rimTintHex),
    fogTint: new THREE.Color(SEASON_DEFINITIONS.summer.fogTintHex),
  }),
  autumn: Object.freeze({
    def: SEASON_DEFINITIONS.autumn,
    skyTint: new THREE.Color(SEASON_DEFINITIONS.autumn.skyTintHex),
    sunTint: new THREE.Color(SEASON_DEFINITIONS.autumn.sunColorTintHex),
    groundBounce: new THREE.Color(SEASON_DEFINITIONS.autumn.groundBounceHex),
    rimTint: new THREE.Color(SEASON_DEFINITIONS.autumn.rimTintHex),
    fogTint: new THREE.Color(SEASON_DEFINITIONS.autumn.fogTintHex),
  }),
  winter: Object.freeze({
    def: SEASON_DEFINITIONS.winter,
    skyTint: new THREE.Color(SEASON_DEFINITIONS.winter.skyTintHex),
    sunTint: new THREE.Color(SEASON_DEFINITIONS.winter.sunColorTintHex),
    groundBounce: new THREE.Color(SEASON_DEFINITIONS.winter.groundBounceHex),
    rimTint: new THREE.Color(SEASON_DEFINITIONS.winter.rimTintHex),
    fogTint: new THREE.Color(SEASON_DEFINITIONS.winter.fogTintHex),
    snowHighlight: new THREE.Color(SEASON_DEFINITIONS.winter.snowHighlightHex),
    snowColdShadow: new THREE.Color(SEASON_DEFINITIONS.winter.snowColdShadowHex),
  }),
});

const PROFILE_LIST = [
  SEASONAL_LIGHTING_PROFILES.spring,
  SEASONAL_LIGHTING_PROFILES.summer,
  SEASONAL_LIGHTING_PROFILES.autumn,
  SEASONAL_LIGHTING_PROFILES.winter,
];

export const HOSTILE_ATMOSPHERE_PROFILE_IDS = Object.freeze([
  'cinder_volcano_gloom',
  'undead_blight_miasma',
  'orc_war_storm',
  'frostbone_whiteout_gloom',
  'corsair_abyssal_squall',
]);

export const PEACEFUL_BIOME_ATMOSPHERE_PROFILE_IDS = Object.freeze([
  'ocean_azure_breeze',
  'fault_plateau_zenith',
  'alpine_snowpeak_clarity',
  'emerald_lake_basin',
]);

export const REGIONAL_ATMOSPHERE_PROFILES = Object.freeze({
  cinder_volcano_gloom: Object.freeze({
    id: 'cinder_volcano_gloom',
    category: 'hostile',
    nameZh: '烬冠火山焦土阴霾',
    nameEn: 'Cinder Crown Volcanic Gloom',
    zenithColorHex: '#161014',
    midSkyColorHex: '#2c1514',
    horizonFogColorHex: '#4a1c14',
    hostileCloudTintHex: '#5c2216',
    sunColorHex: '#d96b38',
    ambientColorHex: '#1d1112',
    hemiSkyColorHex: '#3a1b16',
    hemiGroundColorHex: '#140807',
    rimColorHex: '#e04e24',
    mieTintHex: '#c85228',
    skyOverrideStrength: 1.0,
    fogOverrideStrength: 1.0,
    sunColorStrength: 0.98,
    fillColorStrength: 0.96,
    rimColorStrength: 0.96,
    sunScale: 0.58,
    ambientScale: 0.38,
    hemiScale: 0.34,
    rimScale: 0.96,
    ambientMaxCeiling: 0.056,
    minKeyToFillRatio: 6.8,
    fogDensityScale: 1.42,
    cloudCoverFloor: 0.78,
    hostileGloomMix: 1.0,
    mieGlowScale: 0.60,
    exposureDelta: -0.03,
    bloomDelta: 0.05,
    emissiveWarmthFloor: 0.94,
    snowFloor: 0.0,
    frostFloor: 0.0,
    wetnessFloor: 0.0,
    preferredParticleMode: 'volcanic_cinder_ashfall',
    particleDensityScale: 1.0,
  }),
  undead_blight_miasma: Object.freeze({
    id: 'undead_blight_miasma',
    category: 'hostile',
    nameZh: '沉钟死灵腐沼瘴雾',
    nameEn: 'Sunken Bell Undead Blight Miasma',
    zenithColorHex: '#0d171a',
    midSkyColorHex: '#152728',
    horizonFogColorHex: '#1f3836',
    hostileCloudTintHex: '#284a46',
    sunColorHex: '#9ed4cb',
    ambientColorHex: '#0c181a',
    hemiSkyColorHex: '#1d3837',
    hemiGroundColorHex: '#070e0d',
    rimColorHex: '#5ec7b8',
    mieTintHex: '#7ab8ad',
    skyOverrideStrength: 1.0,
    fogOverrideStrength: 1.0,
    sunColorStrength: 0.98,
    fillColorStrength: 0.96,
    rimColorStrength: 0.96,
    sunScale: 0.54,
    ambientScale: 0.36,
    hemiScale: 0.32,
    rimScale: 0.92,
    ambientMaxCeiling: 0.048,
    minKeyToFillRatio: 6.8,
    fogDensityScale: 1.54,
    cloudCoverFloor: 0.74,
    hostileGloomMix: 0.96,
    mieGlowScale: 0.52,
    exposureDelta: -0.04,
    bloomDelta: 0.04,
    emissiveWarmthFloor: 0.88,
    snowFloor: 0.0,
    frostFloor: 0.16,
    wetnessFloor: 0.28,
    preferredParticleMode: 'necro_graveyard_mist',
    particleDensityScale: 1.0,
  }),
  orc_war_storm: Object.freeze({
    id: 'orc_war_storm',
    category: 'hostile',
    nameZh: '赤牙兽人烽火雷暴',
    nameEn: 'Redfang Orc War-Smoke Storm',
    zenithColorHex: '#1e1a16',
    midSkyColorHex: '#2d241c',
    horizonFogColorHex: '#3d3024',
    hostileCloudTintHex: '#4f3b29',
    sunColorHex: '#dfb074',
    ambientColorHex: '#1a1510',
    hemiSkyColorHex: '#382c20',
    hemiGroundColorHex: '#100c09',
    rimColorHex: '#c97b42',
    mieTintHex: '#c98c50',
    skyOverrideStrength: 1.0,
    fogOverrideStrength: 1.0,
    sunColorStrength: 0.95,
    fillColorStrength: 0.95,
    rimColorStrength: 0.94,
    sunScale: 0.60,
    ambientScale: 0.41,
    hemiScale: 0.35,
    rimScale: 0.95,
    ambientMaxCeiling: 0.062,
    minKeyToFillRatio: 6.5,
    fogDensityScale: 1.34,
    cloudCoverFloor: 0.80,
    hostileGloomMix: 0.90,
    mieGlowScale: 0.58,
    exposureDelta: -0.025,
    bloomDelta: 0.03,
    emissiveWarmthFloor: 0.84,
    snowFloor: 0.0,
    frostFloor: 0.0,
    wetnessFloor: 0.0,
    preferredParticleMode: 'volcanic_cinder_ashfall',
    particleDensityScale: 0.62,
  }),
  frostbone_whiteout_gloom: Object.freeze({
    id: 'frostbone_whiteout_gloom',
    category: 'hostile',
    nameZh: '霜骸极北寒渊阴霾',
    nameEn: 'Frostbone Whiteout Abyss Gloom',
    zenithColorHex: '#131d29',
    midSkyColorHex: '#1f2e3f',
    horizonFogColorHex: '#2c3e52',
    hostileCloudTintHex: '#3a516a',
    sunColorHex: '#b8d6f4',
    ambientColorHex: '#0f1824',
    hemiSkyColorHex: '#263a50',
    hemiGroundColorHex: '#091018',
    rimColorHex: '#7ec0f6',
    mieTintHex: '#8fb6dc',
    skyOverrideStrength: 1.0,
    fogOverrideStrength: 1.0,
    sunColorStrength: 0.96,
    fillColorStrength: 0.95,
    rimColorStrength: 0.96,
    sunScale: 0.60,
    ambientScale: 0.39,
    hemiScale: 0.34,
    rimScale: 0.98,
    ambientMaxCeiling: 0.058,
    minKeyToFillRatio: 6.6,
    fogDensityScale: 1.48,
    cloudCoverFloor: 0.76,
    hostileGloomMix: 0.88,
    mieGlowScale: 0.60,
    exposureDelta: -0.025,
    bloomDelta: 0.02,
    emissiveWarmthFloor: 0.94,
    snowFloor: 0.88,
    frostFloor: 0.92,
    wetnessFloor: 0.0,
    preferredParticleMode: 'howling_alpine_blizzard',
    particleDensityScale: 0.80,
  }),
  corsair_abyssal_squall: Object.freeze({
    id: 'corsair_abyssal_squall',
    category: 'hostile',
    nameZh: '黑帆暗礁暴风海雾',
    nameEn: 'Black-Sail Corsair Abyssal Squall',
    zenithColorHex: '#101a24',
    midSkyColorHex: '#192836',
    horizonFogColorHex: '#243746',
    hostileCloudTintHex: '#2e4659',
    sunColorHex: '#a6c8de',
    ambientColorHex: '#0d1720',
    hemiSkyColorHex: '#213647',
    hemiGroundColorHex: '#080e14',
    rimColorHex: '#64a8cc',
    mieTintHex: '#7ba6c4',
    skyOverrideStrength: 1.0,
    fogOverrideStrength: 1.0,
    sunColorStrength: 0.95,
    fillColorStrength: 0.95,
    rimColorStrength: 0.95,
    sunScale: 0.56,
    ambientScale: 0.38,
    hemiScale: 0.33,
    rimScale: 0.94,
    ambientMaxCeiling: 0.055,
    minKeyToFillRatio: 6.6,
    fogDensityScale: 1.44,
    cloudCoverFloor: 0.82,
    hostileGloomMix: 0.90,
    mieGlowScale: 0.56,
    exposureDelta: -0.03,
    bloomDelta: 0.03,
    emissiveWarmthFloor: 0.88,
    snowFloor: 0.0,
    frostFloor: 0.0,
    wetnessFloor: 0.78,
    preferredParticleMode: 'monsoon_downpour_storm',
    particleDensityScale: 0.84,
  }),
  ocean_azure_breeze: Object.freeze({
    id: 'ocean_azure_breeze',
    category: 'peaceful_biome',
    nameZh: '碧海晴湾海风晴岚',
    nameEn: 'Southern Ocean Azure Sea-Breeze',
    zenithColorHex: '#1c5ca8',
    midSkyColorHex: '#4f95d6',
    horizonFogColorHex: '#72aad8',
    hostileCloudTintHex: '#72aad8',
    sunColorHex: '#fff3da',
    ambientColorHex: '#6d99c8',
    hemiSkyColorHex: '#84beee',
    hemiGroundColorHex: '#182430',
    rimColorHex: '#8cd0fc',
    mieTintHex: '#ffe8c2',
    skyOverrideStrength: 0.42,
    fogOverrideStrength: 0.38,
    sunColorStrength: 0.24,
    fillColorStrength: 0.26,
    rimColorStrength: 0.34,
    sunScale: 1.03,
    ambientScale: 0.96,
    hemiScale: 0.97,
    rimScale: 1.04,
    ambientMaxCeiling: 0.165,
    minKeyToFillRatio: 7.27,
    fogDensityScale: 0.88,
    cloudCoverFloor: 0.08,
    hostileGloomMix: 0.0,
    mieGlowScale: 1.06,
    exposureDelta: 0.0,
    bloomDelta: 0.01,
    emissiveWarmthFloor: 0.0,
    snowFloor: 0.0,
    frostFloor: 0.0,
    wetnessFloor: 0.0,
    preferredParticleMode: null,
    particleDensityScale: 1.0,
  }),
  fault_plateau_zenith: Object.freeze({
    id: 'fault_plateau_zenith',
    category: 'peaceful_biome',
    nameZh: '断层高原澄澈深穹',
    nameEn: 'High-Altitude Fault Plateau Cobalt Zenith',
    zenithColorHex: '#174896',
    midSkyColorHex: '#4882c2',
    horizonFogColorHex: '#6e9cc8',
    hostileCloudTintHex: '#6e9cc8',
    sunColorHex: '#fff4dc',
    ambientColorHex: '#6892c0',
    hemiSkyColorHex: '#7eb2e6',
    hemiGroundColorHex: '#201914',
    rimColorHex: '#8ec4f6',
    mieTintHex: '#ffe6be',
    skyOverrideStrength: 0.48,
    fogOverrideStrength: 0.34,
    sunColorStrength: 0.24,
    fillColorStrength: 0.24,
    rimColorStrength: 0.30,
    sunScale: 1.05,
    ambientScale: 0.93,
    hemiScale: 0.94,
    rimScale: 1.03,
    ambientMaxCeiling: 0.160,
    minKeyToFillRatio: 7.27,
    fogDensityScale: 0.82,
    cloudCoverFloor: 0.06,
    hostileGloomMix: 0.0,
    mieGlowScale: 1.04,
    exposureDelta: 0.0,
    bloomDelta: 0.0,
    emissiveWarmthFloor: 0.0,
    snowFloor: 0.0,
    frostFloor: 0.0,
    wetnessFloor: 0.0,
    preferredParticleMode: null,
    particleDensityScale: 1.0,
  }),
  alpine_snowpeak_clarity: Object.freeze({
    id: 'alpine_snowpeak_clarity',
    category: 'peaceful_biome',
    nameZh: '圣洁雪峰凛冽晴空',
    nameEn: 'Alpine Snowpeak Crystal Clarity',
    zenithColorHex: '#1a4f9c',
    midSkyColorHex: '#4e89c8',
    horizonFogColorHex: '#78a4ce',
    hostileCloudTintHex: '#78a4ce',
    sunColorHex: '#fff1d6',
    ambientColorHex: '#6a95c4',
    hemiSkyColorHex: '#82b6ec',
    hemiGroundColorHex: '#17202c',
    rimColorHex: '#96ccf8',
    mieTintHex: '#ffebd0',
    skyOverrideStrength: 0.40,
    fogOverrideStrength: 0.34,
    sunColorStrength: 0.22,
    fillColorStrength: 0.26,
    rimColorStrength: 0.34,
    sunScale: 1.04,
    ambientScale: 0.92,
    hemiScale: 0.93,
    rimScale: 1.05,
    ambientMaxCeiling: 0.155,
    minKeyToFillRatio: 7.27,
    fogDensityScale: 0.86,
    cloudCoverFloor: 0.10,
    hostileGloomMix: 0.0,
    mieGlowScale: 1.08,
    exposureDelta: -0.005,
    bloomDelta: 0.01,
    emissiveWarmthFloor: 0.0,
    snowFloor: 0.0,
    frostFloor: 0.0,
    wetnessFloor: 0.0,
    preferredParticleMode: null,
    particleDensityScale: 1.0,
  }),
  emerald_lake_basin: Object.freeze({
    id: 'emerald_lake_basin',
    category: 'peaceful_biome',
    nameZh: '翡翠湖泽平畴清岚',
    nameEn: 'Emerald Lake & River Meadow Basin',
    zenithColorHex: '#215ba2',
    midSkyColorHex: '#5491c8',
    horizonFogColorHex: '#74a2ca',
    hostileCloudTintHex: '#74a2ca',
    sunColorHex: '#fff1d4',
    ambientColorHex: '#709ac6',
    hemiSkyColorHex: '#86b8ea',
    hemiGroundColorHex: '#1b241c',
    rimColorHex: '#88bce8',
    mieTintHex: '#ffe6c0',
    skyOverrideStrength: 0.30,
    fogOverrideStrength: 0.28,
    sunColorStrength: 0.18,
    fillColorStrength: 0.20,
    rimColorStrength: 0.22,
    sunScale: 1.02,
    ambientScale: 0.97,
    hemiScale: 0.98,
    rimScale: 1.01,
    ambientMaxCeiling: 0.168,
    minKeyToFillRatio: 7.27,
    fogDensityScale: 0.92,
    cloudCoverFloor: 0.08,
    hostileGloomMix: 0.0,
    mieGlowScale: 1.04,
    exposureDelta: 0.0,
    bloomDelta: 0.0,
    emissiveWarmthFloor: 0.0,
    snowFloor: 0.0,
    frostFloor: 0.0,
    wetnessFloor: 0.0,
    preferredParticleMode: null,
    particleDensityScale: 1.0,
  }),
});

export const REGIONAL_ATMOSPHERE_ALIASES = Object.freeze({
  cinder_volcano_gloom: 'cinder_volcano_gloom',
  volcano: 'cinder_volcano_gloom',
  cinder_volcano: 'cinder_volcano_gloom',
  volcanic_wastes: 'cinder_volcano_gloom',
  cinder_cult: 'cinder_volcano_gloom',
  lava_wastes: 'cinder_volcano_gloom',
  undead_blight_miasma: 'undead_blight_miasma',
  undead: 'undead_blight_miasma',
  necromancer: 'undead_blight_miasma',
  blight_swamp: 'undead_blight_miasma',
  graveyard_marsh: 'undead_blight_miasma',
  sunken_bell: 'undead_blight_miasma',
  orc_war_storm: 'orc_war_storm',
  orc: 'orc_war_storm',
  redfang_orc: 'orc_war_storm',
  orc_badlands: 'orc_war_storm',
  war_storm: 'orc_war_storm',
  frostbone_whiteout_gloom: 'frostbone_whiteout_gloom',
  frostbone: 'frostbone_whiteout_gloom',
  frost_troll: 'frostbone_whiteout_gloom',
  snow_hostile: 'frostbone_whiteout_gloom',
  arctic_abyss: 'frostbone_whiteout_gloom',
  corsair_abyssal_squall: 'corsair_abyssal_squall',
  corsair: 'corsair_abyssal_squall',
  pirate: 'corsair_abyssal_squall',
  black_sail: 'corsair_abyssal_squall',
  reef_squall: 'corsair_abyssal_squall',
  ocean_azure_breeze: 'ocean_azure_breeze',
  ocean: 'ocean_azure_breeze',
  marine_bay: 'ocean_azure_breeze',
  sea_bay: 'ocean_azure_breeze',
  coast: 'ocean_azure_breeze',
  fault_plateau_zenith: 'fault_plateau_zenith',
  plateau: 'fault_plateau_zenith',
  fault_plateau: 'fault_plateau_zenith',
  high_plateau: 'fault_plateau_zenith',
  mesa: 'fault_plateau_zenith',
  alpine_snowpeak_clarity: 'alpine_snowpeak_clarity',
  alpine: 'alpine_snowpeak_clarity',
  snow_mountain: 'alpine_snowpeak_clarity',
  high_mountain: 'alpine_snowpeak_clarity',
  emerald_lake_basin: 'emerald_lake_basin',
  lake: 'emerald_lake_basin',
  river: 'emerald_lake_basin',
  plains: 'emerald_lake_basin',
  hills: 'emerald_lake_basin',
});

export function normalizeRegionalAtmosphereProfileId(profileId) {
  const raw = String(profileId || '').toLowerCase().trim();
  if (!raw || raw === 'none' || raw === 'peaceful' || raw === 'default') {
    return null;
  }
  if (Object.prototype.hasOwnProperty.call(REGIONAL_ATMOSPHERE_PROFILES, raw)) {
    return raw;
  }
  if (Object.prototype.hasOwnProperty.call(REGIONAL_ATMOSPHERE_ALIASES, raw)) {
    return REGIONAL_ATMOSPHERE_ALIASES[raw];
  }
  return null;
}

function createRegionalLiveStruct(baseDef = REGIONAL_ATMOSPHERE_PROFILES.cinder_volcano_gloom) {
  return {
    zenithColor: new THREE.Color(baseDef.zenithColorHex),
    midSkyColor: new THREE.Color(baseDef.midSkyColorHex),
    horizonFogColor: new THREE.Color(baseDef.horizonFogColorHex),
    hostileCloudTint: new THREE.Color(baseDef.hostileCloudTintHex),
    sunColor: new THREE.Color(baseDef.sunColorHex),
    ambientColor: new THREE.Color(baseDef.ambientColorHex),
    hemiSkyColor: new THREE.Color(baseDef.hemiSkyColorHex),
    hemiGroundColor: new THREE.Color(baseDef.hemiGroundColorHex),
    rimColor: new THREE.Color(baseDef.rimColorHex),
    mieTintColor: new THREE.Color(baseDef.mieTintHex),
    skyOverrideStrength: baseDef.skyOverrideStrength,
    fogOverrideStrength: baseDef.fogOverrideStrength,
    sunColorStrength: baseDef.sunColorStrength,
    fillColorStrength: baseDef.fillColorStrength,
    rimColorStrength: baseDef.rimColorStrength,
    sunScale: baseDef.sunScale,
    ambientScale: baseDef.ambientScale,
    hemiScale: baseDef.hemiScale,
    rimScale: baseDef.rimScale,
    ambientMaxCeiling: baseDef.ambientMaxCeiling,
    minKeyToFillRatio: baseDef.minKeyToFillRatio,
    fogDensityScale: baseDef.fogDensityScale,
    cloudCoverFloor: baseDef.cloudCoverFloor,
    hostileGloomMix: baseDef.hostileGloomMix,
    mieGlowScale: baseDef.mieGlowScale,
    exposureDelta: baseDef.exposureDelta,
    bloomDelta: baseDef.bloomDelta,
    emissiveWarmthFloor: baseDef.emissiveWarmthFloor,
    snowFloor: baseDef.snowFloor,
    frostFloor: baseDef.frostFloor,
    wetnessFloor: baseDef.wetnessFloor,
    preferredParticleMode: baseDef.preferredParticleMode,
    particleDensityScale: baseDef.particleDensityScale,
  };
}

function assignColorInput(dstColor, val, fallbackHex) {
  if (val && val.isColor) {
    dstColor.copy(val);
  } else if (typeof val === 'string' && val.trim().length > 0) {
    dstColor.set(val.trim());
  } else if (typeof val === 'number' && Number.isFinite(val)) {
    dstColor.setHex(val);
  } else {
    dstColor.set(fallbackHex);
  }
}

function copyRegionalLiveStruct(dst, src) {
  dst.zenithColor.copy(src.zenithColor);
  dst.midSkyColor.copy(src.midSkyColor);
  dst.horizonFogColor.copy(src.horizonFogColor);
  dst.hostileCloudTint.copy(src.hostileCloudTint);
  dst.sunColor.copy(src.sunColor);
  dst.ambientColor.copy(src.ambientColor);
  dst.hemiSkyColor.copy(src.hemiSkyColor);
  dst.hemiGroundColor.copy(src.hemiGroundColor);
  dst.rimColor.copy(src.rimColor);
  dst.mieTintColor.copy(src.mieTintColor);
  dst.skyOverrideStrength = src.skyOverrideStrength;
  dst.fogOverrideStrength = src.fogOverrideStrength;
  dst.sunColorStrength = src.sunColorStrength;
  dst.fillColorStrength = src.fillColorStrength;
  dst.rimColorStrength = src.rimColorStrength;
  dst.sunScale = src.sunScale;
  dst.ambientScale = src.ambientScale;
  dst.hemiScale = src.hemiScale;
  dst.rimScale = src.rimScale;
  dst.ambientMaxCeiling = src.ambientMaxCeiling;
  dst.minKeyToFillRatio = src.minKeyToFillRatio;
  dst.fogDensityScale = src.fogDensityScale;
  dst.cloudCoverFloor = src.cloudCoverFloor;
  dst.hostileGloomMix = src.hostileGloomMix;
  dst.mieGlowScale = src.mieGlowScale;
  dst.exposureDelta = src.exposureDelta;
  dst.bloomDelta = src.bloomDelta;
  dst.emissiveWarmthFloor = src.emissiveWarmthFloor;
  dst.snowFloor = src.snowFloor;
  dst.frostFloor = src.frostFloor;
  dst.wetnessFloor = src.wetnessFloor;
  dst.preferredParticleMode = src.preferredParticleMode;
  dst.particleDensityScale = src.particleDensityScale;
}

function dampScalarToward(cur, target, expAlpha, minLinearStep) {
  const diff = target - cur;
  if (Math.abs(diff) <= 1e-5) return target;
  const expStep = diff * expAlpha;
  const stepMag = Math.max(Math.abs(expStep), minLinearStep);
  if (stepMag >= Math.abs(diff)) return target;
  return cur + Math.sign(diff) * stepMag;
}

export function createRegionalAtmosphereBlenderState() {
  const defaultBase = REGIONAL_ATMOSPHERE_PROFILES.cinder_volcano_gloom;
  const targetStruct = createRegionalLiveStruct(defaultBase);
  const liveStruct = createRegionalLiveStruct(defaultBase);

  return {
    activeProfileId: 'none',
    targetProfileId: 'none',
    category: 'peaceful',
    weight: 0.0,
    targetWeight: 0.0,
    transitionDurationSec: 1.8,
    target: targetStruct,
    live: liveStruct,

    setInfluence(input = {}, options = {}) {
      const cfg = input && typeof input === 'object' ? input : {};
      const immediate = Boolean(cfg.immediate ?? options?.immediate ?? false);
      const custom = cfg.customProfile && typeof cfg.customProfile === 'object' ? cfg.customProfile : null;
      const resolvedId = normalizeRegionalAtmosphereProfileId(cfg.profileId ?? custom?.id);
      const rawWeight = cfg.weight !== undefined ? Number(cfg.weight) : resolvedId || custom ? 1.0 : 0.0;
      const clampedWeight = Number.isFinite(rawWeight) ? clamp(rawWeight, 0.0, 1.0) : 0.0;

      if (clampedWeight <= 0.0 || (!resolvedId && !custom)) {
        this.targetWeight = 0.0;
        this.targetProfileId = 'none';
        if (immediate) {
          this.weight = 0.0;
          this.activeProfileId = 'none';
          this.category = 'peaceful';
        }
        return this.getSnapshot();
      }

      const baseDef =
        (resolvedId && REGIONAL_ATMOSPHERE_PROFILES[resolvedId]) ||
        (custom?.category === 'peaceful_biome'
          ? REGIONAL_ATMOSPHERE_PROFILES.ocean_azure_breeze
          : REGIONAL_ATMOSPHERE_PROFILES.cinder_volcano_gloom);

      this.targetProfileId = resolvedId || String(custom?.id || 'custom_regional_profile');
      this.category = String(custom?.category || baseDef.category || 'hostile');
      this.targetWeight = clampedWeight;

      assignColorInput(this.target.zenithColor, custom?.zenithColor ?? custom?.zenithColorHex, baseDef.zenithColorHex);
      assignColorInput(this.target.midSkyColor, custom?.midSkyColor ?? custom?.midSkyColorHex, baseDef.midSkyColorHex);
      assignColorInput(
        this.target.horizonFogColor,
        custom?.horizonFogColor ?? custom?.horizonFogColorHex ?? custom?.fogColor ?? custom?.fogColorHex,
        baseDef.horizonFogColorHex
      );
      assignColorInput(this.target.hostileCloudTint, custom?.hostileCloudTint ?? custom?.hostileCloudTintHex, baseDef.hostileCloudTintHex);
      assignColorInput(this.target.sunColor, custom?.sunColor ?? custom?.sunColorHex, baseDef.sunColorHex);
      assignColorInput(this.target.ambientColor, custom?.ambientColor ?? custom?.ambientColorHex, baseDef.ambientColorHex);
      assignColorInput(this.target.hemiSkyColor, custom?.hemiSkyColor ?? custom?.hemiSkyColorHex, baseDef.hemiSkyColorHex);
      assignColorInput(this.target.hemiGroundColor, custom?.hemiGroundColor ?? custom?.hemiGroundColorHex, baseDef.hemiGroundColorHex);
      assignColorInput(this.target.rimColor, custom?.rimColor ?? custom?.rimColorHex, baseDef.rimColorHex);
      assignColorInput(this.target.mieTintColor, custom?.mieTintColor ?? custom?.mieTintHex, baseDef.mieTintHex);

      this.target.skyOverrideStrength = clamp(Number(custom?.skyOverrideStrength ?? baseDef.skyOverrideStrength), 0.0, 1.0);
      this.target.fogOverrideStrength = clamp(Number(custom?.fogOverrideStrength ?? baseDef.fogOverrideStrength), 0.0, 1.0);
      this.target.sunColorStrength = clamp(Number(custom?.sunColorStrength ?? baseDef.sunColorStrength), 0.0, 1.0);
      this.target.fillColorStrength = clamp(Number(custom?.fillColorStrength ?? baseDef.fillColorStrength), 0.0, 1.0);
      this.target.rimColorStrength = clamp(Number(custom?.rimColorStrength ?? baseDef.rimColorStrength), 0.0, 1.0);
      this.target.sunScale = clamp(Number(custom?.sunScale ?? baseDef.sunScale), 0.20, 1.35);
      this.target.ambientScale = clamp(Number(custom?.ambientScale ?? baseDef.ambientScale), 0.15, 1.20);
      this.target.hemiScale = clamp(Number(custom?.hemiScale ?? baseDef.hemiScale), 0.15, 1.20);
      this.target.rimScale = clamp(Number(custom?.rimScale ?? baseDef.rimScale), 0.40, 1.80);
      this.target.ambientMaxCeiling = clamp(Number(custom?.ambientMaxCeiling ?? baseDef.ambientMaxCeiling), 0.018, 0.280);
      this.target.minKeyToFillRatio = clamp(Number(custom?.minKeyToFillRatio ?? baseDef.minKeyToFillRatio), 6.0, 12.0);
      this.target.fogDensityScale = clamp(Number(custom?.fogDensityScale ?? baseDef.fogDensityScale), 0.65, 2.20);
      this.target.cloudCoverFloor = clamp(Number(custom?.cloudCoverFloor ?? baseDef.cloudCoverFloor), 0.0, 1.0);
      this.target.hostileGloomMix = clamp(Number(custom?.hostileGloomMix ?? baseDef.hostileGloomMix), 0.0, 1.0);
      this.target.mieGlowScale = clamp(Number(custom?.mieGlowScale ?? baseDef.mieGlowScale), 0.15, 1.50);
      this.target.exposureDelta = clamp(Number(custom?.exposureDelta ?? baseDef.exposureDelta), -0.08, 0.06);
      this.target.bloomDelta = clamp(Number(custom?.bloomDelta ?? baseDef.bloomDelta), -0.05, 0.10);
      this.target.emissiveWarmthFloor = clamp(Number(custom?.emissiveWarmthFloor ?? baseDef.emissiveWarmthFloor), 0.0, 1.0);
      this.target.snowFloor = clamp(Number(custom?.snowFloor ?? baseDef.snowFloor), 0.0, 1.0);
      this.target.frostFloor = clamp(Number(custom?.frostFloor ?? baseDef.frostFloor), 0.0, 1.0);
      this.target.wetnessFloor = clamp(Number(custom?.wetnessFloor ?? baseDef.wetnessFloor), 0.0, 1.0);
      const customPMode =
        custom?.preferredParticleMode !== undefined
          ? custom.preferredParticleMode
          : custom?.particleMode !== undefined
            ? custom.particleMode
            : baseDef.preferredParticleMode;
      this.target.preferredParticleMode = customPMode && customPMode !== 'none' ? String(customPMode) : null;
      this.target.particleDensityScale = clamp(
        Number(custom?.particleDensityScale ?? baseDef.particleDensityScale ?? 1.0),
        0.1,
        1.5
      );

      if (this.weight <= 0.0005 || immediate) {
        copyRegionalLiveStruct(this.live, this.target);
        this.activeProfileId = this.targetProfileId;
      }

      if (immediate) {
        this.weight = this.targetWeight;
      }
      return this.getSnapshot();
    },

    update(dt) {
      const clampedDt = clamp(Number(dt) || 1 / 60, 0.0001, 0.25);
      const expAlpha = 1.0 - Math.exp(-2.68 * clampedDt);
      const minWeightLinear = (clampedDt / this.transitionDurationSec) * 0.24;

      this.weight = dampScalarToward(this.weight, this.targetWeight, expAlpha, minWeightLinear);

      if (this.targetWeight > 0.0001) {
        this.activeProfileId = this.targetProfileId;
        const colorAlpha = clamp(expAlpha * 1.18 + minWeightLinear * 0.85, 0.0, 1.0);
        this.live.zenithColor.lerp(this.target.zenithColor, colorAlpha);
        this.live.midSkyColor.lerp(this.target.midSkyColor, colorAlpha);
        this.live.horizonFogColor.lerp(this.target.horizonFogColor, colorAlpha);
        this.live.hostileCloudTint.lerp(this.target.hostileCloudTint, colorAlpha);
        this.live.sunColor.lerp(this.target.sunColor, colorAlpha);
        this.live.ambientColor.lerp(this.target.ambientColor, colorAlpha);
        this.live.hemiSkyColor.lerp(this.target.hemiSkyColor, colorAlpha);
        this.live.hemiGroundColor.lerp(this.target.hemiGroundColor, colorAlpha);
        this.live.rimColor.lerp(this.target.rimColor, colorAlpha);
        this.live.mieTintColor.lerp(this.target.mieTintColor, colorAlpha);

        this.live.skyOverrideStrength = dampScalarToward(this.live.skyOverrideStrength, this.target.skyOverrideStrength, expAlpha, minWeightLinear);
        this.live.fogOverrideStrength = dampScalarToward(this.live.fogOverrideStrength, this.target.fogOverrideStrength, expAlpha, minWeightLinear);
        this.live.sunColorStrength = dampScalarToward(this.live.sunColorStrength, this.target.sunColorStrength, expAlpha, minWeightLinear);
        this.live.fillColorStrength = dampScalarToward(this.live.fillColorStrength, this.target.fillColorStrength, expAlpha, minWeightLinear);
        this.live.rimColorStrength = dampScalarToward(this.live.rimColorStrength, this.target.rimColorStrength, expAlpha, minWeightLinear);
        this.live.sunScale = dampScalarToward(this.live.sunScale, this.target.sunScale, expAlpha, minWeightLinear);
        this.live.ambientScale = dampScalarToward(this.live.ambientScale, this.target.ambientScale, expAlpha, minWeightLinear);
        this.live.hemiScale = dampScalarToward(this.live.hemiScale, this.target.hemiScale, expAlpha, minWeightLinear);
        this.live.rimScale = dampScalarToward(this.live.rimScale, this.target.rimScale, expAlpha, minWeightLinear);
        this.live.ambientMaxCeiling = dampScalarToward(this.live.ambientMaxCeiling, this.target.ambientMaxCeiling, expAlpha, minWeightLinear * 0.25);
        this.live.minKeyToFillRatio = dampScalarToward(this.live.minKeyToFillRatio, this.target.minKeyToFillRatio, expAlpha, minWeightLinear * 2.0);
        this.live.fogDensityScale = dampScalarToward(this.live.fogDensityScale, this.target.fogDensityScale, expAlpha, minWeightLinear);
        this.live.cloudCoverFloor = dampScalarToward(this.live.cloudCoverFloor, this.target.cloudCoverFloor, expAlpha, minWeightLinear);
        this.live.hostileGloomMix = dampScalarToward(this.live.hostileGloomMix, this.target.hostileGloomMix, expAlpha, minWeightLinear);
        this.live.mieGlowScale = dampScalarToward(this.live.mieGlowScale, this.target.mieGlowScale, expAlpha, minWeightLinear);
        this.live.exposureDelta = dampScalarToward(this.live.exposureDelta, this.target.exposureDelta, expAlpha, minWeightLinear * 0.1);
        this.live.bloomDelta = dampScalarToward(this.live.bloomDelta, this.target.bloomDelta, expAlpha, minWeightLinear * 0.1);
        this.live.emissiveWarmthFloor = dampScalarToward(this.live.emissiveWarmthFloor, this.target.emissiveWarmthFloor, expAlpha, minWeightLinear);
        this.live.snowFloor = dampScalarToward(this.live.snowFloor, this.target.snowFloor, expAlpha, minWeightLinear);
        this.live.frostFloor = dampScalarToward(this.live.frostFloor, this.target.frostFloor, expAlpha, minWeightLinear);
        this.live.wetnessFloor = dampScalarToward(this.live.wetnessFloor, this.target.wetnessFloor, expAlpha, minWeightLinear);
        this.live.particleDensityScale = dampScalarToward(this.live.particleDensityScale, this.target.particleDensityScale, expAlpha, minWeightLinear);
        if (this.weight >= 0.35 || !this.live.preferredParticleMode) {
          this.live.preferredParticleMode = this.target.preferredParticleMode;
        }
      } else if (this.weight <= 0.0001) {
        this.weight = 0.0;
        this.activeProfileId = 'none';
        this.category = 'peaceful';
      }

      return this.weight;
    },

    getSnapshot() {
      return {
        profileId: this.weight > 0.0001 ? this.activeProfileId : 'none',
        targetProfileId: this.targetProfileId,
        category: this.weight > 0.0001 ? this.category : 'peaceful',
        weight: Number(this.weight.toFixed(4)),
        targetWeight: Number(this.targetWeight.toFixed(4)),
        hostileGloomMix: Number((this.weight * this.live.hostileGloomMix).toFixed(4)),
        preferredParticleMode: this.weight > 0.15 ? this.live.preferredParticleMode : null,
      };
    },
  };
}

export function createSeasonalProfileAccumulator() {
  return {
    skyTint: new THREE.Color(),
    skyTintStrength: 0,
    sunTint: new THREE.Color(),
    sunTintStrength: 0,
    groundBounce: new THREE.Color(),
    groundTintStrength: 0,
    rimTint: new THREE.Color(),
    rimTintStrength: 0,
    fogTint: new THREE.Color(),
    fogTintStrength: 0,
    fogDensityScale: 1,
    sunIntensityScale: 1,
    hemiIntensityScale: 0.94,
    ambientIntensityScale: 0.92,
    rimIntensityScale: 1,
    sunElevationScale: 1,
    exposureDelta: 0,
    emissiveWarmth: 0.25,
    auroraBoost: 0.15,
    minKeyToFillFloor: 5.6,
    mieGlowScale: 1.08,
    horizonHazeScale: 1.0,
  };
}

export function sampleBlendedSeasonalProfile(seasonWeights, out = createSeasonalProfileAccumulator()) {
  const wxRaw = Math.max(0, Number(seasonWeights?.x ?? seasonWeights?.spring ?? 0));
  const wyRaw = Math.max(0, Number(seasonWeights?.y ?? seasonWeights?.summer ?? 0));
  const wzRaw = Math.max(0, Number(seasonWeights?.z ?? seasonWeights?.autumn ?? 0));
  const wwRaw = Math.max(0, Number(seasonWeights?.w ?? seasonWeights?.winter ?? 0));
  const sum = wxRaw + wyRaw + wzRaw + wwRaw;
  const inv = sum > 1e-6 ? 1.0 / sum : 0.0;
  const w0 = sum > 1e-6 ? wxRaw * inv : 0.0;
  const w1 = sum > 1e-6 ? wyRaw * inv : 0.0;
  const w2 = sum > 1e-6 ? wzRaw * inv : 1.0;
  const w3 = sum > 1e-6 ? wwRaw * inv : 0.0;
  const weights = [w0, w1, w2, w3];

  out.skyTint.setRGB(0, 0, 0);
  out.sunTint.setRGB(0, 0, 0);
  out.groundBounce.setRGB(0, 0, 0);
  out.rimTint.setRGB(0, 0, 0);
  out.fogTint.setRGB(0, 0, 0);

  let skyTintStrength = 0;
  let sunTintStrength = 0;
  let groundTintStrength = 0;
  let rimTintStrength = 0;
  let fogTintStrength = 0;
  let fogDensityScale = 0;
  let sunIntensityScale = 0;
  let hemiIntensityScale = 0;
  let ambientIntensityScale = 0;
  let rimIntensityScale = 0;
  let sunElevationScale = 0;
  let exposureDelta = 0;
  let emissiveWarmth = 0;
  let auroraBoost = 0;
  let minKeyToFillFloor = 0;
  let mieGlowScale = 0;
  let horizonHazeScale = 0;

  for (let i = 0; i < 4; i++) {
    const w = weights[i];
    if (w <= 1e-6) continue;
    const p = PROFILE_LIST[i];
    const d = p.def;

    out.skyTint.r += p.skyTint.r * w;
    out.skyTint.g += p.skyTint.g * w;
    out.skyTint.b += p.skyTint.b * w;

    out.sunTint.r += p.sunTint.r * w;
    out.sunTint.g += p.sunTint.g * w;
    out.sunTint.b += p.sunTint.b * w;

    out.groundBounce.r += p.groundBounce.r * w;
    out.groundBounce.g += p.groundBounce.g * w;
    out.groundBounce.b += p.groundBounce.b * w;

    out.rimTint.r += p.rimTint.r * w;
    out.rimTint.g += p.rimTint.g * w;
    out.rimTint.b += p.rimTint.b * w;

    out.fogTint.r += p.fogTint.r * w;
    out.fogTint.g += p.fogTint.g * w;
    out.fogTint.b += p.fogTint.b * w;

    skyTintStrength += d.skyTintStrength * w;
    sunTintStrength += d.sunTintStrength * w;
    groundTintStrength += d.groundTintStrength * w;
    rimTintStrength += d.rimTintStrength * w;
    fogTintStrength += d.fogTintStrength * w;
    fogDensityScale += d.fogDensityScale * w;
    sunIntensityScale += d.sunIntensityScale * w;
    hemiIntensityScale += d.hemiIntensityScale * w;
    ambientIntensityScale += (d.ambientIntensityScale ?? d.hemiIntensityScale) * w;
    rimIntensityScale += d.rimIntensityScale * w;
    sunElevationScale += d.sunElevationScale * w;
    exposureDelta += d.exposureDelta * w;
    emissiveWarmth += d.emissiveWarmth * w;
    auroraBoost += d.auroraBoost * w;
    minKeyToFillFloor += (d.minKeyToFillFloor ?? 5.4) * w;
    mieGlowScale += (d.mieGlowScale ?? 1.0) * w;
    horizonHazeScale += (d.horizonHazeScale ?? 1.0) * w;
  }

  out.skyTintStrength = skyTintStrength;
  out.sunTintStrength = sunTintStrength;
  out.groundTintStrength = groundTintStrength;
  out.rimTintStrength = rimTintStrength;
  out.fogTintStrength = fogTintStrength;
  out.fogDensityScale = fogDensityScale;
  out.sunIntensityScale = sunIntensityScale;
  out.hemiIntensityScale = hemiIntensityScale;
  out.ambientIntensityScale = ambientIntensityScale;
  out.rimIntensityScale = rimIntensityScale;
  out.sunElevationScale = sunElevationScale;
  out.exposureDelta = exposureDelta;
  out.emissiveWarmth = emissiveWarmth;
  out.auroraBoost = auroraBoost;
  out.minKeyToFillFloor = minKeyToFillFloor;
  out.mieGlowScale = mieGlowScale;
  out.horizonHazeScale = horizonHazeScale;
  return out;
}

/**
 * Combined WEATHER_DEFINITIONS registry:
 * Includes all 12 V18 Isekai/Seasonal Volumetric Profiles AND all legacy V7-V17 weather keys
 * so both new V18 callers and legacy callers work with 100% zero breakage.
 */
export const WEATHER_DEFINITIONS = Object.freeze({
  ...V18_WEATHER_PROFILES,
  clear: Object.freeze({
    ...V18_WEATHER_PROFILES.clear_radiant_breeze,
    id: 'clear',
    nameZh: '澄澈晴空',
    nameEn: 'Clear Sky & Tyndall Sunbeams',
  }),
  spring_blossoms: Object.freeze({
    ...V18_WEATHER_PROFILES.spring_blossom_petal_gust,
    id: 'spring_blossoms',
    nameZh: '春樱花吹雪',
    nameEn: 'Sakura Blossom Breeze',
  }),
  falling_leaves: Object.freeze({
    ...V18_WEATHER_PROFILES.autumn_amber_leaf_gale,
    id: 'falling_leaves',
    nameZh: '金秋枫叶舞',
    nameEn: 'Autumn Maple Cascade',
  }),
  summer_fireflies: Object.freeze({
    id: 'summer_fireflies',
    v18ProfileId: 'isekai_mana_aurora_spore_tide',
    legacyWeatherId: 'summer_fireflies',
    nameZh: '盛夏流萤星夜',
    nameEn: 'Starlit Meadow Fireflies',
    sunMultiplier: 1.02,
    hemiMultiplier: 0.95,
    ambientMultiplier: 0.93,
    rimMultiplier: 0.98,
    minKeyToFillRatio: 5.8,
    fogDensityDelta: -0.0003,
    fogTintHex: '#628fb8',
    fogTintBlend: 0.12,
    bloomDelta: 0.06,
    targetWetness: 0.0,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.45,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.10,
    mieScatteringScale: 1.04,
    horizonHazeBoost: 0.03,
    windSpeedMps: 2.4,
    curtainArchetype: 'summer_fireflies',
    godRayBaseStrength: 0.18,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 240,
    softwareInstances: 46,
  }),
  cloudy: Object.freeze({
    id: 'cloudy',
    v18ProfileId: 'clear_radiant_breeze',
    legacyWeatherId: 'cloudy',
    nameZh: '流云疏影',
    nameEn: 'Broken Cloud Chiaroscuro',
    sunMultiplier: 0.84,
    hemiMultiplier: 0.78,
    ambientMultiplier: 0.74,
    rimMultiplier: 0.92,
    minKeyToFillRatio: 5.2,
    fogDensityDelta: 0.0007,
    fogTintHex: '#6989a9',
    fogTintBlend: 0.22,
    bloomDelta: 0.01,
    targetWetness: 0.0,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.56,
    mieScatteringScale: 0.76,
    horizonHazeBoost: 0.14,
    windSpeedMps: 4.5,
    curtainArchetype: 'radiant_breeze_motes',
    godRayBaseStrength: 0.22,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 72,
    softwareInstances: 18,
  }),
  mist: Object.freeze({
    ...V18_WEATHER_PROFILES.dense_valley_spirit_fog,
    id: 'mist',
    nameZh: '晨岚薄雾',
    nameEn: 'Rayleigh Valley Mist',
  }),
  rain: Object.freeze({
    ...V18_WEATHER_PROFILES.monsoon_downpour_storm,
    id: 'rain',
    nameZh: '绵绵细雨',
    nameEn: 'Silver Rain & Ripples',
    targetWetness: 0.86,
    windSpeedMps: 8.6,
    gpuInstances: 340,
    softwareInstances: 58,
  }),
  thunderstorm: Object.freeze({
    ...V18_WEATHER_PROFILES.thunder_tempest_lightning,
    id: 'thunderstorm',
    nameZh: '雷暴倾盆',
    nameEn: 'Torrential Thunderstorm',
  }),
  snow: Object.freeze({
    ...V18_WEATHER_PROFILES.winter_snowfall_flurry,
    id: 'snow',
    nameZh: '凛冬瑞雪',
    nameEn: 'Hexagonal Winter Snowfall',
  }),
  blizzard: Object.freeze({
    ...V18_WEATHER_PROFILES.howling_alpine_blizzard,
    id: 'blizzard',
    nameZh: '极寒暴风雪',
    nameEn: 'Arctic Gale Blizzard',
  }),
  ash_embers: Object.freeze({
    ...V18_WEATHER_PROFILES.volcanic_cinder_ashfall,
    id: 'ash_embers',
    nameZh: '烬渊余烬',
    nameEn: 'Abyssal Cinder Embers',
    gpuInstances: 180,
    softwareInstances: 42,
  }),
  volcanic_ash_embers: Object.freeze({
    ...V18_WEATHER_PROFILES.volcanic_cinder_ashfall,
    id: 'volcanic_ash_embers',
    nameZh: '火山黑灰余烬',
    nameEn: 'Volcanic Char-Ash Flakes & Smoldering Rising Embers',
  }),
  necro_graveyard_mist: Object.freeze({
    id: 'necro_graveyard_mist',
    v18ProfileId: 'eclipse_crimson_miasma',
    legacyWeatherId: 'necro_graveyard_mist',
    nameZh: '幽冥死灵寒雾',
    nameEn: 'Ground-Hugging Spectral Graveyard Death-Mist',
    sunMultiplier: 0.70,
    hemiMultiplier: 0.50,
    ambientMultiplier: 0.44,
    rimMultiplier: 1.06,
    minKeyToFillRatio: 6.4,
    fogDensityDelta: 0.0026,
    fogTintHex: '#1f3836',
    fogTintBlend: 0.40,
    bloomDelta: 0.04,
    targetWetness: 0.24,
    snowOverride: null,
    frostFloor: 0.16,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.72,
    mieScatteringScale: 0.54,
    horizonHazeBoost: 0.24,
    windSpeedMps: 3.0,
    curtainArchetype: 'necro_graveyard_mist',
    godRayBaseStrength: 0.0,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 220,
    softwareInstances: 46,
  }),
  highland_gale: Object.freeze({
    id: 'highland_gale',
    v18ProfileId: 'autumn_amber_leaf_gale',
    legacyWeatherId: 'highland_gale',
    nameZh: '高原劲风',
    nameEn: 'Highland Steppe Gale',
    sunMultiplier: 1.02,
    hemiMultiplier: 0.94,
    ambientMultiplier: 0.90,
    rimMultiplier: 1.05,
    minKeyToFillRatio: 6.0,
    fogDensityDelta: 0.0004,
    fogTintHex: '#7c9ab5',
    fogTintBlend: 0.16,
    bloomDelta: 0.02,
    targetWetness: 0.0,
    snowOverride: null,
    frostFloor: 0.08,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.26,
    mieScatteringScale: 1.12,
    horizonHazeBoost: 0.12,
    windSpeedMps: 14.5,
    curtainArchetype: 'highland_gale',
    godRayBaseStrength: 0.15,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: false,
    hasForkedLightningPillar: false,
    gpuInstances: 220,
    softwareInstances: 42,
  }),
  coastal_monsoon: Object.freeze({
    id: 'coastal_monsoon',
    v18ProfileId: 'monsoon_downpour_storm',
    legacyWeatherId: 'coastal_monsoon',
    nameZh: '海岸季风',
    nameEn: 'Coastal Sea-Spray Monsoon',
    sunMultiplier: 0.92,
    hemiMultiplier: 0.86,
    ambientMultiplier: 0.82,
    rimMultiplier: 1.04,
    minKeyToFillRatio: 5.5,
    fogDensityDelta: 0.0012,
    fogTintHex: '#688ea8',
    fogTintBlend: 0.24,
    bloomDelta: 0.03,
    targetWetness: 0.48,
    snowOverride: null,
    frostFloor: 0.0,
    targetManaSporeGlow: 0.0,
    targetEclipseCrimsonTint: 0.0,
    cloudCover: 0.44,
    mieScatteringScale: 1.06,
    horizonHazeBoost: 0.18,
    windSpeedMps: 13.2,
    curtainArchetype: 'slanted_rain_downpour',
    godRayBaseStrength: 0.0,
    rainbowArcBaseStrength: 0.0,
    hasGroundSplashRipples: true,
    hasForkedLightningPillar: false,
    gpuInstances: 260,
    softwareInstances: 48,
  }),
});

export function computeSeasonalWeatherLightingModulation(
  seasonWeights,
  weatherId = 'clear',
  daylightFactor = 0.95,
  out = {},
  regionalBlender = null
) {
  const sProf = sampleBlendedSeasonalProfile(seasonWeights);
  const resolvedWeather = resolvePhysicalWeatherKey(weatherId);
  const wDef = WEATHER_DEFINITIONS[resolvedWeather] || WEATHER_DEFINITIONS.clear;

  const clampedDaylight = clamp(Number(daylightFactor) ?? 0.95, 0.05, 1.2);
  const dayWeight = clamp((clampedDaylight - 0.16) / 0.78, 0.18, 1.0);
  const nightWeight = clamp(1.0 - (clampedDaylight - 0.24) / 0.56, 0.0, 1.0);

  const seasonalSunScale = THREE.MathUtils.lerp(1.0, sProf.sunIntensityScale, 0.52 * dayWeight);
  const seasonalHemiScale = THREE.MathUtils.lerp(
    0.92,
    sProf.hemiIntensityScale,
    0.65 * dayWeight + 0.35 * (1.0 - nightWeight)
  );
  const seasonalAmbientScale = THREE.MathUtils.lerp(
    0.88,
    sProf.ambientIntensityScale,
    0.65 * dayWeight + 0.35 * (1.0 - nightWeight)
  );

  let sunScale = seasonalSunScale * wDef.sunMultiplier;
  let hemiScale = seasonalHemiScale * wDef.hemiMultiplier * THREE.MathUtils.lerp(1.0, 0.88, nightWeight);
  let ambientScale =
    seasonalAmbientScale *
    (wDef.ambientMultiplier ?? wDef.hemiMultiplier * 0.94) *
    THREE.MathUtils.lerp(1.0, 0.84, nightWeight);
  let rimScale = sProf.rimIntensityScale * (wDef.rimMultiplier ?? 1.0);
  let cloudCover = wDef.cloudCover ?? 0.12;
  let mieGlowStrength = sProf.mieGlowScale * (wDef.mieScatteringScale ?? 1.0);
  let emissiveWarmth = Math.max(nightWeight * 0.96, sProf.emissiveWarmth);

  let minRequiredKeyToFill = Math.max(
    4.5,
    Math.min(sProf.minKeyToFillFloor ?? 5.4, wDef.minKeyToFillRatio ?? 5.0)
  );

  const regW = regionalBlender && typeof regionalBlender.weight === 'number' ? regionalBlender.weight : 0.0;
  if (regW > 1e-5 && regionalBlender.live) {
    const rLive = regionalBlender.live;
    sunScale *= THREE.MathUtils.lerp(1.0, rLive.sunScale, regW);
    hemiScale *= THREE.MathUtils.lerp(1.0, rLive.hemiScale, regW);
    ambientScale *= THREE.MathUtils.lerp(1.0, rLive.ambientScale, regW);
    rimScale *= THREE.MathUtils.lerp(1.0, rLive.rimScale, regW);
    cloudCover = Math.max(cloudCover, regW * rLive.cloudCoverFloor);
    mieGlowStrength *= THREE.MathUtils.lerp(1.0, rLive.mieGlowScale, regW);
    emissiveWarmth = Math.max(emissiveWarmth, regW * rLive.emissiveWarmthFloor);
    minRequiredKeyToFill = THREE.MathUtils.lerp(minRequiredKeyToFill, rLive.minKeyToFillRatio, regW);
  }

  const maxFillScaleRatio = sunScale * 0.95;
  const effectiveFillScale = Math.max(1e-4, 0.34 * ambientScale + 0.66 * hemiScale);
  if (effectiveFillScale > maxFillScaleRatio) {
    const damp = maxFillScaleRatio / effectiveFillScale;
    ambientScale *= damp;
    hemiScale *= damp;
  }

  out.weatherId = resolvedWeather;
  out.v18WeatherId = wDef.v18ProfileId || resolveV18WeatherProfileId(resolvedWeather);
  out.sunScale = Number(sunScale.toFixed(4));
  out.hemiScale = Number(hemiScale.toFixed(4));
  out.ambientScale = Number(ambientScale.toFixed(4));
  out.rimScale = Number(rimScale.toFixed(4));
  out.minKeyToFillRatio = Number(minRequiredKeyToFill.toFixed(3));
  out.mieGlowStrength = Number(mieGlowStrength.toFixed(4));
  out.horizonHazeBoost = Number(
    ((sProf.horizonHazeScale - 1.0) * 0.6 + (wDef.horizonHazeBoost ?? 0.0)).toFixed(4)
  );
  out.cloudCover = Number(cloudCover.toFixed(4));
  out.emissiveWarmth = Number(emissiveWarmth.toFixed(4));
  out.manaSporeGlow = Number((wDef.targetManaSporeGlow ?? 0.0).toFixed(4));
  out.eclipseCrimsonTint = Number((wDef.targetEclipseCrimsonTint ?? 0.0).toFixed(4));
  out.regionalWeight = Number(regW.toFixed(4));
  out.hostileGloomMix = Number(
    (regW > 1e-5 && regionalBlender?.live ? regW * regionalBlender.live.hostileGloomMix : 0.0).toFixed(4)
  );
  return out;
}

// Curated seasonal, atmospheric & Isekai micro-voxel particle palettes
const SAKURA_AND_SPIRIT_PETAL_PALETTE = [
  new THREE.Color('#fff8fb'),
  new THREE.Color('#ffd4e4'),
  new THREE.Color('#ff9ec3'),
  new THREE.Color('#ffb3ce'),
  new THREE.Color('#e0fff5'),
  new THREE.Color('#ffe6f1'),
];

const AUTUMN_MAPLE_PALETTE = [
  new THREE.Color('#c82822'),
  new THREE.Color('#df4822'),
  new THREE.Color('#e87624'),
  new THREE.Color('#f2a830'),
  new THREE.Color('#f7cc48'),
  new THREE.Color('#a61f22'),
  new THREE.Color('#d45b1e'),
  new THREE.Color('#ebb63b'),
];

const SUMMER_FIREFLY_PALETTE = [
  new THREE.Color('#ffe066'),
  new THREE.Color('#ffc238'),
  new THREE.Color('#ffd14c'),
  new THREE.Color('#c6ff58'),
  new THREE.Color('#7aff92'),
];

const SNOW_CRYSTAL_PALETTE = [
  new THREE.Color('#e8f1f8'),
  new THREE.Color('#f4f9fd'),
  new THREE.Color('#d4e4f2'),
  new THREE.Color('#bfd4e6'),
];

const VOLCANIC_ASH_PALETTE = [
  new THREE.Color('#161315'),
  new THREE.Color('#211c1e'),
  new THREE.Color('#2b2325'),
  new THREE.Color('#1b1718'),
  new THREE.Color('#33292a'),
];

const VOLCANIC_EMBER_PALETTE = [
  new THREE.Color('#9e1b0e'),
  new THREE.Color('#c82c14'),
  new THREE.Color('#e0461a'),
  new THREE.Color('#ff6a26'),
];

const NECRO_MIST_PALETTE = [
  new THREE.Color('#275e59'),
  new THREE.Color('#32756e'),
  new THREE.Color('#3e8a80'),
  new THREE.Color('#1f4c4a'),
  new THREE.Color('#4aa194'),
];

const VALLEY_SPIRIT_FOG_PALETTE = [
  new THREE.Color('#d8ecfa'),
  new THREE.Color('#c4e2f5'),
  new THREE.Color('#e6f4fc'),
  new THREE.Color('#bde0ef'),
];

const ISEKAI_MANA_SPORE_PALETTE = [
  new THREE.Color('#38f2d2'),
  new THREE.Color('#2be0a8'),
  new THREE.Color('#5cd8ff'),
  new THREE.Color('#ffca58'),
  new THREE.Color('#ffa834'),
  new THREE.Color('#7efce0'),
];

const ECLIPSE_CRIMSON_MIASMA_PALETTE = [
  new THREE.Color('#8c1428'),
  new THREE.Color('#b82038'),
  new THREE.Color('#5a1026'),
  new THREE.Color('#d93848'),
  new THREE.Color('#460d20'),
];

const DOUBLE_RAINBOW_SPECTRAL_BANDS = [
  new THREE.Color('#f2645a'),
  new THREE.Color('#f59b4c'),
  new THREE.Color('#f7d458'),
  new THREE.Color('#66d98a'),
  new THREE.Color('#58c4f2'),
  new THREE.Color('#6e82eb'),
  new THREE.Color('#a874e8'),
];

// Particle procedural shader style constants (encoded into aParticleStyle InstancedBufferAttribute)
const STYLE_VOXEL_FLAKE = 0.0;
const STYLE_SOFT_VOLUMETRIC = 1.0;
const STYLE_SPLASH_RING = 2.0;
const STYLE_HEX_SNOW = 3.0;
const STYLE_RAIN_STREAK = 4.0;
const STYLE_SAKURA_PETAL = 5.0;
const STYLE_FIREFLY_ORB = 6.0;
const STYLE_MAPLE_LEAF = 7.0;
const STYLE_VOLCANIC_ASH = 8.0;
const STYLE_VOLCANIC_EMBER = 9.0;
const STYLE_NECRO_MIST = 10.0;
const STYLE_MANA_SPORE = 11.0;
const STYLE_ECLIPSE_MIASMA = 12.0;

export const TELEPORT_CURTAIN_PRIME_DISTANCE_M = 28.0;
export const NEAR_CAMERA_PARTICLE_CLEARANCE_M = 2.8;

const SUBTERRANEAN_F1_TYNDALL_DUST_PALETTE = [
  new THREE.Color('#fff4d2'),
  new THREE.Color('#e8f2dc'),
  new THREE.Color('#f5dfb0'),
  new THREE.Color('#cfe6d8'),
];

const SUBTERRANEAN_F2_MUSHROOM_SPORE_PALETTE = [
  new THREE.Color('#26e6a4'),
  new THREE.Color('#38bdf8'),
  new THREE.Color('#52f7c2'),
  new THREE.Color('#2298f2'),
  new THREE.Color('#7bfce2'),
];

const SUBTERRANEAN_F3_DARK_RIVER_MIST_PALETTE = [
  new THREE.Color('#8ce8f8'),
  new THREE.Color('#bceeff'),
  new THREE.Color('#64d2e8'),
  new THREE.Color('#d8f6ff'),
];

const SUBTERRANEAN_F4_GEOTHERMAL_EMBER_PALETTE = [
  new THREE.Color('#ff8c2a'),
  new THREE.Color('#ff4d1c'),
  new THREE.Color('#ffd15c'),
  new THREE.Color('#f25c24'),
];

const SUBTERRANEAN_F5_GOLDEN_POLLEN_PALETTE = [
  new THREE.Color('#ffd86b'),
  new THREE.Color('#fff1b8'),
  new THREE.Color('#f7ba42'),
  new THREE.Color('#ffe89c'),
  new THREE.Color('#e8f5a2'),
];

const SUBTERRANEAN_F6_STARVEIN_RUNE_PALETTE = [
  new THREE.Color('#d8e8ff'),
  new THREE.Color('#9ec5ff'),
  new THREE.Color('#b89eff'),
  new THREE.Color('#7ee8fa'),
  new THREE.Color('#f0f6ff'),
];

export const SUBTERRANEAN_STRATUM_PARTICLE_PROFILES_V18 = Object.freeze({
  1: Object.freeze({
    floorIndex: 1,
    floorCode: 'F1',
    id: 'stratum_f1_sinkhole_tyndall_dust',
    nameZh: 'F1 天坑丁达尔微尘',
    particleCount: 72,
    softwareCount: 28,
    godRayStrength: 0.22,
    opacity: 0.72,
    summaryZh: '天坑裂隙斜射日光中的暖白与苔青丁达尔空气浮尘'
  }),
  2: Object.freeze({
    floorIndex: 2,
    floorCode: 'F2',
    id: 'stratum_f2_biolum_mushroom_spores',
    nameZh: 'F2 幽蓝与翡翠双色漂浮蘑菇荧光孢子',
    particleCount: 88,
    softwareCount: 32,
    godRayStrength: 0.0,
    opacity: 0.88,
    summaryZh: '巨型发光菌林间缓缓升腾呼吸的幽蓝与翡翠双色荧光孢子'
  }),
  3: Object.freeze({
    floorIndex: 3,
    floorCode: 'F3',
    id: 'stratum_f3_dark_river_cool_mist_beads',
    nameZh: 'F3 地下暗河清凉水雾微珠',
    particleCount: 76,
    softwareCount: 28,
    godRayStrength: 0.0,
    opacity: 0.76,
    summaryZh: '沉没水道与暗河石拱桥畔轻盈悬浮的清凉水雾微珠'
  }),
  4: Object.freeze({
    floorIndex: 4,
    floorCode: 'F4',
    id: 'stratum_f4_geothermal_rising_embers',
    nameZh: 'F4 地热上升金红余烬火星',
    particleCount: 84,
    softwareCount: 32,
    godRayStrength: 0.0,
    opacity: 0.90,
    summaryZh: '矮人地热梯田与熔炉裂谷随热流盘旋上升的金红余烬火星'
  }),
  5: Object.freeze({
    floorIndex: 5,
    floorCode: 'F5',
    id: 'stratum_f5_golden_country_pollen_down',
    nameZh: 'F5 沉没黄金乡温暖金苹果花粉与蒲公英绒光',
    particleCount: 92,
    softwareCount: 34,
    godRayStrength: 0.18,
    opacity: 0.86,
    summaryZh: '地下黄金乡果园与牧场间温柔摇曳的金苹果花粉与蒲公英绒光'
  }),
  6: Object.freeze({
    floorIndex: 6,
    floorCode: 'F6',
    id: 'stratum_f6_starvein_mithril_rune_dust',
    nameZh: 'F6 古代星脉秘银符文浮尘',
    particleCount: 80,
    softwareCount: 30,
    godRayStrength: 0.0,
    opacity: 0.88,
    summaryZh: '最底层古代星脉核心失重悬浮的秘银与紫晶符文微粒'
  })
});

export function normalizeSubterraneanStratumFloor(floorInput) {
  if (floorInput === null || floorInput === undefined || floorInput === false) return 0;
  if (typeof floorInput === 'number') {
    if (!Number.isFinite(floorInput) || floorInput <= 0) return 0;
    return clamp(Math.round(floorInput), 1, 6);
  }
  const raw = String(floorInput).trim().toLowerCase();
  if (!raw || raw === '0' || raw === 'none' || raw === 'off' || raw === 'surface' || raw === 'outdoor') {
    return 0;
  }
  const m = /f?([1-6])/.exec(raw);
  if (m) return clamp(Number(m[1]), 1, 6);
  return 0;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function wrapToroidal(val, halfSpan) {
  const span = halfSpan * 2;
  if (val >= -halfSpan && val <= halfSpan) return val;
  return ((((val + halfSpan) % span) + span) % span) - halfSpan;
}

function wrapRange(val, minVal, maxVal) {
  const span = maxVal - minVal;
  if (val >= minVal && val <= maxVal) return val;
  return ((((val - minVal) % span) + span) % span) + minVal;
}

function safeSetQuatFromUpToDir(dstQuat, upAxis, dirVec) {
  const lenSq = dirVec.x * dirVec.x + dirVec.y * dirVec.y + dirVec.z * dirVec.z;
  if (!Number.isFinite(lenSq) || lenSq < 1e-8) {
    dstQuat.identity();
    return dstQuat;
  }
  const inv = 1.0 / Math.sqrt(lenSq);
  const nx = dirVec.x * inv;
  const ny = dirVec.y * inv;
  const nz = dirVec.z * inv;
  if (ny < -0.9999) {
    dstQuat.set(1, 0, 0, 0);
    return dstQuat;
  }
  const dot = ny;
  const s = Math.sqrt((1 + dot) * 2);
  const invS = 1 / s;
  dstQuat.set(nz * invS, 0, -nx * invS, s * 0.5).normalize();
  return dstQuat;
}

export function normalizeSeasonId(seasonInput) {
  if (typeof seasonInput === 'number' && Number.isFinite(seasonInput)) {
    const idx = ((Math.floor(seasonInput) % 4) + 4) % 4;
    return SEASON_IDS[idx];
  }
  const key = String(seasonInput || '').toLowerCase().trim();
  if (Object.prototype.hasOwnProperty.call(SEASON_INDEX_MAP, key)) {
    return key;
  }
  return 'autumn';
}

export function normalizeDynamicWeatherId(weatherInput) {
  const raw = String(weatherInput || '').trim();
  if (!raw) return 'clear';
  const key = raw.toLowerCase();
  if (DYNAMIC_WEATHER_STATES.includes(key)) return key;
  if (EXTENDED_WEATHER_PROFILE_IDS.includes(key)) return key;
  if (Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, raw)) {
    const mappedRaw = LEGACY_WEATHER_ALIASES[raw];
    if (DYNAMIC_WEATHER_STATES.includes(mappedRaw) || EXTENDED_WEATHER_PROFILE_IDS.includes(mappedRaw)) {
      return mappedRaw;
    }
  }
  if (Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, key)) {
    const mapped = LEGACY_WEATHER_ALIASES[key];
    if (DYNAMIC_WEATHER_STATES.includes(mapped) || EXTENDED_WEATHER_PROFILE_IDS.includes(mapped)) {
      return mapped;
    }
  }
  return normalizeV18WeatherId(raw);
}

function resolvePhysicalWeatherKey(weatherInput) {
  if (weatherInput && typeof weatherInput === 'object') {
    return normalizeV18WeatherId(weatherInput);
  }
  const raw = String(weatherInput || '').trim();
  if (!raw) return 'clear';
  const key = raw.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(WEATHER_DEFINITIONS, key)) {
    return key;
  }
  if (Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, raw)) {
    const mappedRaw = LEGACY_WEATHER_ALIASES[raw];
    if (Object.prototype.hasOwnProperty.call(WEATHER_DEFINITIONS, mappedRaw)) {
      return mappedRaw;
    }
  }
  if (Object.prototype.hasOwnProperty.call(LEGACY_WEATHER_ALIASES, key)) {
    const mapped = LEGACY_WEATHER_ALIASES[key];
    if (Object.prototype.hasOwnProperty.call(WEATHER_DEFINITIONS, mapped)) {
      return mapped;
    }
  }
  const v18Canonical = normalizeV18WeatherId(raw);
  if (Object.prototype.hasOwnProperty.call(WEATHER_DEFINITIONS, v18Canonical)) {
    return v18Canonical;
  }
  return 'clear';
}

function resolveShichenNameZh(hourFloat) {
  const h = (((Number(hourFloat) || 0) % 24) + 24) % 24;
  const names = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];
  const idx = Math.floor(((h + 1) % 24) / 2) % 12;
  return names[idx];
}

// ============================================================================
// V19 R1-04: Continuous Seamless Volumetric Double Rainbow Constants & Builders
// (0 smooth geometric primitives; 100% raw indexed THREE.BufferGeometry)
// ============================================================================
export const RAINBOW_CONTINUOUS_ARC_SEGMENTS = 128;
export const RAINBOW_SPECTRAL_BAND_COUNT = 7;
export const PRIMARY_RAINBOW_ARCH_RADIUS_M = 260.0;
export const PRIMARY_RAINBOW_HALF_WIDTH_M = 8.4; // 7 bands * 2.4m = 16.8m (251.6m .. 268.4m)
export const SECONDARY_RAINBOW_ARCH_RADIUS_M = 315.0;
export const SECONDARY_RAINBOW_HALF_WIDTH_M = 8.4; // 7 bands * 2.4m = 16.8m (306.6m .. 323.4m)
export const SECONDARY_RAINBOW_OPACITY_SCALE = 0.42;
export const PRIMARY_RAINBOW_OPTICAL_CONE_DEG = 42.0;
export const SECONDARY_RAINBOW_OPTICAL_CONE_DEG = 51.0;
export const RAINBOW_VALLEY_MIST_FOOT_LOW_M = -2.0;
export const RAINBOW_VALLEY_MIST_FOOT_SPAN_M = 68.0;

/**
 * Evaluates the C2-continuous quintic Horizon Valley-Mist Foot Feathering curve (0.0 .. 1.0).
 * Ensures both rainbow feet emerge softly from humid valley water mist & waterfall spray
 * without stabbing into nearby terrain or terminating with a sharp mid-air cutoff.
 */
export function evaluateRainbowValleyMistFootFeather(
  elevAboveHorizonM,
  arcUvU = 0.5,
  options = {}
) {
  const lowM = Number.isFinite(Number(options.featherLowM))
    ? Number(options.featherLowM)
    : RAINBOW_VALLEY_MIST_FOOT_LOW_M;
  const spanM = Math.max(8.0, Number(options.featherSpanM) || RAINBOW_VALLEY_MIST_FOOT_SPAN_M);
  const hNorm = clamp((Number(elevAboveHorizonM) - lowM) / spanM, 0.0, 1.0);
  const quinticHeightMist = hNorm * hNorm * hNorm * (hNorm * (hNorm * 6.0 - 15.0) + 10.0);

  const u = clamp(Number(arcUvU) || 0.0, 0.0, 1.0);
  const footLeft = clamp(u / 0.16, 0.0, 1.0);
  const footRight = clamp((1.0 - u) / 0.16, 0.0, 1.0);
  const endNorm = Math.min(footLeft, footRight);
  const arcFootMist = endNorm * endNorm * (3.0 - 2.0 * endNorm);

  const timeSec = Number(options.timeSec) || 0.0;
  const vaporDrift =
    1.0 -
    (1.0 - quinticHeightMist) *
      0.16 *
      (0.5 + 0.5 * Math.sin(u * 14.0 - timeSec * 0.45));

  const alphaWeight = clamp(quinticHeightMist * arcFootMist * vaporDrift, 0.0, 1.0);
  const mistColorBlend = clamp(1.0 - quinticHeightMist * 0.92, 0.0, 1.0);
  return {
    alphaWeight: Number(alphaWeight.toFixed(6)),
    quinticHeightMist: Number(quinticHeightMist.toFixed(6)),
    arcFootMist: Number(arcFootMist.toFixed(6)),
    mistColorBlend: Number(mistColorBlend.toFixed(6)),
  };
}

/**
 * Solves exact optical Anti-Solar direction (-sunDir), solar elevation angle, depression depth,
 * and physical visibility gate:
 *  - Anti-solar vector strictly equals -normalize(sunDir) (dot === -1.0).
 *  - Visible ONLY when 0 deg < solarElevationDeg <= 42 deg (vanishes at high noon > 42 deg and sunset/night <= 0 deg),
 *    surface overworld (subterraneanFloor === 0), and sunshower / post-rain sunbreak weather.
 */
export function computeOpticalAntiSolarRainbowState(sunDirInput, options = {}) {
  let sx = 0.64;
  let sy = 0.44;
  let sz = 0.52;
  if (sunDirInput && typeof sunDirInput === 'object') {
    const rx = Number(sunDirInput.x);
    const ry = Number(sunDirInput.y);
    const rz = Number(sunDirInput.z);
    const len = Math.hypot(rx, ry, rz);
    if (Number.isFinite(len) && len > 1e-6) {
      sx = rx / len;
      sy = ry / len;
      sz = rz / len;
    }
  }
  const normLen = Math.hypot(sx, sy, sz) || 1.0;
  sx /= normLen;
  sy /= normLen;
  sz /= normLen;

  const isExplicitNight = Boolean(options.isNight);
  if (isExplicitNight && sy > 0) {
    sy = -Math.abs(sy);
  }

  const antiSolarDir = { x: -sx, y: -sy, z: -sz };
  const horizLen = Math.hypot(antiSolarDir.x, antiSolarDir.z);
  const antiAzimuthX = horizLen > 1e-5 ? antiSolarDir.x / horizLen : 0.0;
  const antiAzimuthZ = horizLen > 1e-5 ? antiSolarDir.z / horizLen : -1.0;

  const solarElevationRad = Math.asin(clamp(sy, -1.0, 1.0));
  const solarElevationDeg = THREE.MathUtils.radToDeg(solarElevationRad);
  const maxSolarElevDeg = Number(options.maxSolarElevationDeg) || PRIMARY_RAINBOW_OPTICAL_CONE_DEG;

  let solarElevationGate = 0.0;
  if (solarElevationDeg > 0.0 && solarElevationDeg < maxSolarElevDeg) {
    const dawnRise = clamp(solarElevationDeg / 3.5, 0.0, 1.0);
    const dawnSmooth = dawnRise * dawnRise * (3.0 - 2.0 * dawnRise);
    const noonFade = clamp((maxSolarElevDeg - solarElevationDeg) / 2.8, 0.0, 1.0);
    const noonSmooth = noonFade * noonFade * (3.0 - 2.0 * noonFade);
    solarElevationGate = dawnSmooth * noonSmooth;
  }

  const subFloor = normalizeSubterraneanStratumFloor(options.subterraneanFloor ?? 0);
  const isSubterranean = subFloor >= 1 || Boolean(options.isSubterranean);
  const weatherId = String(options.weatherId || 'summer_sunshower_rainbow_mist').toLowerCase();
  const isOvercast = Boolean(options.isOvercastCloudy) || weatherId === 'cloudy' || weatherId === 'overcast';
  const postRainTimer = Number(options.postRainSunbreakTimer ?? 0.0);

  const isAllowedWeather =
    !isOvercast &&
    (weatherId === 'summer_sunshower_rainbow_mist' ||
      weatherId === 'sunshower_rainbow' ||
      (postRainTimer > 0.001 &&
        (weatherId === 'clear' || weatherId === 'clear_radiant_breeze')));

  const daylightFactor = Number.isFinite(Number(options.daylightFactor))
    ? Number(options.daylightFactor)
    : sy > 0.02
      ? 0.92
      : 0.0;
  const daylightGate = clamp((daylightFactor - 0.24) / 0.48, 0.0, 1.0);

  const opticalVisibilityFactor =
    isSubterranean || !isAllowedWeather || isExplicitNight
      ? 0.0
      : Number((solarElevationGate * daylightGate).toFixed(6));

  const opticalPlaneDistM =
    PRIMARY_RAINBOW_ARCH_RADIUS_M / Math.tan(THREE.MathUtils.degToRad(PRIMARY_RAINBOW_OPTICAL_CONE_DEG));
  const clampedElevRad = clamp(solarElevationRad, -0.35, THREE.MathUtils.degToRad(58.0));
  const antiSolarDepressionM = opticalPlaneDistM * Math.tan(Math.max(0.0, clampedElevRad));
  const primaryCrestAltitudeAboveHorizonM = PRIMARY_RAINBOW_ARCH_RADIUS_M - antiSolarDepressionM;

  return {
    sunDir: { x: sx, y: sy, z: sz },
    antiSolarDir,
    antiAzimuthXZ: { x: antiAzimuthX, z: antiAzimuthZ },
    antiSolarDotProduct: Number((sx * antiSolarDir.x + sy * antiSolarDir.y + sz * antiSolarDir.z).toFixed(6)),
    solarElevationRad,
    solarElevationDeg: Number(solarElevationDeg.toFixed(4)),
    solarElevationGate: Number(solarElevationGate.toFixed(6)),
    daylightGate: Number(daylightGate.toFixed(6)),
    isSubterranean,
    isAllowedWeather,
    opticalVisibilityFactor,
    opticalPlaneDistM: Number(opticalPlaneDistM.toFixed(3)),
    antiSolarDepressionM: Number(antiSolarDepressionM.toFixed(3)),
    primaryCrestAltitudeAboveHorizonM: Number(primaryCrestAltitudeAboveHorizonM.toFixed(3)),
    archYawRad: Math.atan2(-antiAzimuthX, -antiAzimuthZ),
  };
}
export const POST_RAIN_SUNBREAK_DEFAULT_SEC = 24.0;

/**
 * Builds an open-ended 12-faceted micro-voxel splash crown ribbon via raw BufferGeometry
 * (pure indexed BufferGeometry, 0 smooth primitives).
 */
function buildFacetedSplashCrownBufferGeometry(sides = 12, topRadius = 0.50, bottomRadius = 0.43, height = 0.032) {
  const segs = Math.max(6, sides | 0);
  const cols = segs + 1;
  const vertCount = cols * 2;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const colors = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = new Uint16Array(segs * 6);
  const halfH = height * 0.5;

  for (let s = 0; s <= segs; s++) {
    const u = s / segs;
    const ang = (s % segs) * ((Math.PI * 2.0) / segs);
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);

    const topIdx = s * 2;
    const botIdx = topIdx + 1;

    positions[topIdx * 3] = cosA * topRadius;
    positions[topIdx * 3 + 1] = halfH;
    positions[topIdx * 3 + 2] = sinA * topRadius;
    normals[topIdx * 3] = cosA;
    normals[topIdx * 3 + 1] = 0.24;
    normals[topIdx * 3 + 2] = sinA;
    colors[topIdx * 3] = 0.35;
    colors[topIdx * 3 + 1] = 0.42;
    colors[topIdx * 3 + 2] = 0.48;
    uvs[topIdx * 2] = u;
    uvs[topIdx * 2 + 1] = 1.0;

    positions[botIdx * 3] = cosA * bottomRadius;
    positions[botIdx * 3 + 1] = -halfH;
    positions[botIdx * 3 + 2] = sinA * bottomRadius;
    normals[botIdx * 3] = cosA;
    normals[botIdx * 3 + 1] = 0.24;
    normals[botIdx * 3 + 2] = sinA;
    colors[botIdx * 3] = 0.82;
    colors[botIdx * 3 + 1] = 0.92;
    colors[botIdx * 3 + 2] = 1.0;
    uvs[botIdx * 2] = u;
    uvs[botIdx * 2 + 1] = 0.0;
  }

  let ptr = 0;
  for (let s = 0; s < segs; s++) {
    const a = s * 2;
    const b = a + 1;
    const c = (s + 1) * 2;
    const d = c + 1;
    indices[ptr++] = a;
    indices[ptr++] = b;
    indices[ptr++] = c;
    indices[ptr++] = c;
    indices[ptr++] = b;
    indices[ptr++] = d;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds an open-ended 12-faceted Tyndall god-ray shaft via raw BufferGeometry
 * with 6 longitudinal feathering rings (bottom v=0 and top v=1 fade smoothly to 0.000
 * so there is ZERO hard-edged oval bottom cap on waterfalls and ZERO end-on ring rim).
 */
function buildFacetedGodRayBeamBufferGeometry(sides = 12, bottomRadius = 0.92, topRadius = 0.14, height = 1.0) {
  const segs = Math.max(6, sides | 0);
  const rings = 6;
  const cols = segs + 1;
  const rows = rings + 1;
  const vertCount = cols * rows;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const colors = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = new Uint16Array(segs * rings * 6);
  const halfH = height * 0.5;

  for (let r = 0; r <= rings; r++) {
    const v = r / rings;
    const y = -halfH + v * height;
    const rad = bottomRadius + (topRadius - bottomRadius) * v;
    // Smooth longitudinal C2 bell feathering: 0.0 at bottom rim (v=0) and 0.0 at top rim (v=1)
    const bell = Math.pow(Math.sin(Math.PI * v), 2.1);

    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const ang = (s % segs) * ((Math.PI * 2.0) / segs);
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const idx = r * cols + s;

      positions[idx * 3] = cosA * rad;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = sinA * rad;
      normals[idx * 3] = cosA;
      normals[idx * 3 + 1] = 0.25;
      normals[idx * 3 + 2] = sinA;
      colors[idx * 3] = bell;
      colors[idx * 3 + 1] = bell;
      colors[idx * 3 + 2] = bell;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  let ptr = 0;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * cols + s;
      const b = (r + 1) * cols + s;
      const c = a + 1;
      const d = b + 1;
      indices[ptr++] = a;
      indices[ptr++] = c;
      indices[ptr++] = b;
      indices[ptr++] = c;
      indices[ptr++] = d;
      indices[ptr++] = b;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds the 100% shared-vertex welded Continuous Seamless Volumetric Double Rainbow Arch BufferGeometry:
 *  - Ribbon Layer 0 (Primary Arch): 128 contiguous arc segments (129 shared radial columns) x 7 spectral bands (8 radial rings),
 *    centered at R = 260.0m (~42 deg antisolar cone), outer Red (268.4m) -> inner Violet (251.6m).
 *  - Ribbon Layer 1 (Alexander's Dark Band): 128 contiguous arc segments x 2 radial sub-bands spanning R = 268.4m .. 306.6m,
 *    welded to the outer border of Primary and inner border of Secondary.
 *  - Ribbon Layer 2 (Secondary Outer Arch / 副虹-霓): 128 contiguous arc segments x 7 spectral bands (8 radial rings),
 *    centered at R = 315.0m (~51 deg outer cone), strictly reversed spectrum (红内紫外: inner Red 306.6m -> outer Violet 323.4m),
 *    rendered at 0.42x opacity of the Primary Arch.
 *
 * Every arc segment s shares the exact same vertex indices & coordinates with segment s + 1 on column (s + 1),
 * guaranteeing 0.000000 m adjacent vertex distance error and zero gaps/cracks.
 */
export function buildContinuousDoubleRainbowArchGeometry(options = {}) {
  const arcSegments = Math.max(32, Number(options.arcSegments) || RAINBOW_CONTINUOUS_ARC_SEGMENTS); // 128
  const spectralBands = Math.max(7, Number(options.spectralBands) || RAINBOW_SPECTRAL_BAND_COUNT);   // 7
  const primaryRadiusM = Number(options.primaryRadiusM) || PRIMARY_RAINBOW_ARCH_RADIUS_M;            // 260.0
  const primaryHalfWidthM = Number(options.primaryHalfWidthM) || PRIMARY_RAINBOW_HALF_WIDTH_M;       // 8.4
  const secondaryRadiusM = Number(options.secondaryRadiusM) || SECONDARY_RAINBOW_ARCH_RADIUS_M;      // 315.0
  const secondaryHalfWidthM = Number(options.secondaryHalfWidthM) || SECONDARY_RAINBOW_HALF_WIDTH_M; // 8.4
  const darkBandSubdivisions = 2;

  const primaryInnerR = primaryRadiusM - primaryHalfWidthM;     // 251.6m
  const primaryOuterR = primaryRadiusM + primaryHalfWidthM;     // 268.4m
  const secondaryInnerR = secondaryRadiusM - secondaryHalfWidthM; // 306.6m
  const secondaryOuterR = secondaryRadiusM + secondaryHalfWidthM; // 323.4m

  // Full semicircle sweep into valley-mist horizon floor so arch feet never hang cut off in mid-air
  const thetaMin = -0.04;
  const thetaMax = Math.PI + 0.04;
  const thetaSpan = thetaMax - thetaMin;

  const cols = arcSegments + 1; // 129 shared cross-section columns
  const primaryRows = spectralBands + 1; // 8
  const darkRows = darkBandSubdivisions + 1; // 3
  const secondaryRows = spectralBands + 1; // 8

  const primaryVertOffset = 0;
  const darkVertOffset = primaryVertOffset + cols * primaryRows;
  const secondaryVertOffset = darkVertOffset + cols * darkRows;
  const totalVerts = secondaryVertOffset + cols * secondaryRows;

  const totalQuads = arcSegments * (spectralBands + darkBandSubdivisions + spectralBands);
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const aRibbonLayer = new Float32Array(totalVerts);
  const aSpectrumT = new Float32Array(totalVerts);
  const aBandOpacityWeight = new Float32Array(totalVerts);
  const indices = totalVerts > 65535 ? new Uint32Array(totalQuads * 6) : new Uint16Array(totalQuads * 6);

  const writeRibbonVertices = (vertBase, rowCount, rInner, rOuter, layerId, reverseSpectrum, opacityScale) => {
    const bandCount = rowCount - 1;
    for (let s = 0; s <= arcSegments; s++) {
      const u = s / arcSegments;
      const theta = thetaMin + thetaSpan * u;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      for (let b = 0; b < rowCount; b++) {
        const v = b / bandCount; // 0.0 at inner radius -> 1.0 at outer radius
        const r = rInner + (rOuter - rInner) * v;
        const idx = vertBase + s * rowCount + b;

        positions[idx * 3] = cosT * r;
        positions[idx * 3 + 1] = sinT * r;
        positions[idx * 3 + 2] = 0.0;

        normals[idx * 3] = 0.0;
        normals[idx * 3 + 1] = 0.0;
        normals[idx * 3 + 2] = 1.0;

        uvs[idx * 2] = u;
        uvs[idx * 2 + 1] = v;

        aRibbonLayer[idx] = layerId;
        // spectrumT: 0.0 = Red, 1.0 = Violet.
        // Primary (outer Red -> inner Violet): v=1 (outer) -> spectrumT=0 (Red); v=0 (inner) -> spectrumT=1 (Violet).
        // Secondary (inner Red -> outer Violet, 红内紫外): v=0 (inner) -> spectrumT=0 (Red); v=1 (outer) -> spectrumT=1 (Violet).
        aSpectrumT[idx] = reverseSpectrum ? v : (1.0 - v);
        aBandOpacityWeight[idx] = opacityScale;
      }
    }
  };

  writeRibbonVertices(primaryVertOffset, primaryRows, primaryInnerR, primaryOuterR, 0.0, false, 1.0);
  writeRibbonVertices(darkVertOffset, darkRows, primaryOuterR, secondaryInnerR, 1.0, false, 1.0);
  writeRibbonVertices(
    secondaryVertOffset,
    secondaryRows,
    secondaryInnerR,
    secondaryOuterR,
    2.0,
    true,
    SECONDARY_RAINBOW_OPACITY_SCALE
  );

  let iPtr = 0;
  const appendRibbonIndices = (vertBase, rowCount) => {
    const bandCount = rowCount - 1;
    for (let s = 0; s < arcSegments; s++) {
      const colA = vertBase + s * rowCount;
      const colB = vertBase + (s + 1) * rowCount;
      for (let b = 0; b < bandCount; b++) {
        const v00 = colA + b;
        const v10 = colB + b;
        const v11 = colB + b + 1;
        const v01 = colA + b + 1;

        indices[iPtr++] = v00;
        indices[iPtr++] = v10;
        indices[iPtr++] = v11;

        indices[iPtr++] = v00;
        indices[iPtr++] = v11;
        indices[iPtr++] = v01;
      }
    }
  };

  const primaryIndexStart = 0;
  appendRibbonIndices(primaryVertOffset, primaryRows);
  const primaryIndexCount = iPtr - primaryIndexStart;

  const darkIndexStart = iPtr;
  appendRibbonIndices(darkVertOffset, darkRows);
  const darkIndexCount = iPtr - darkIndexStart;

  const secondaryIndexStart = iPtr;
  appendRibbonIndices(secondaryVertOffset, secondaryRows);
  const secondaryIndexCount = iPtr - secondaryIndexStart;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('aRibbonLayer', new THREE.BufferAttribute(aRibbonLayer, 1));
  geo.setAttribute('aSpectrumT', new THREE.BufferAttribute(aSpectrumT, 1));
  geo.setAttribute('aBandOpacityWeight', new THREE.BufferAttribute(aBandOpacityWeight, 1));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeBoundingSphere();

  geo.userData = {
    isContinuousSeamlessDoubleRainbow: true,
    arcSegments,
    spectralBands,
    darkBandSubdivisions,
    thetaMin,
    thetaMax,
    primaryRadiusM,
    primaryInnerR,
    primaryOuterR,
    alexanderDarkBandInnerR: primaryOuterR,
    alexanderDarkBandOuterR: secondaryInnerR,
    secondaryRadiusM,
    secondaryInnerR,
    secondaryOuterR,
    secondaryOpacityScale: SECONDARY_RAINBOW_OPACITY_SCALE,
    secondaryReversedSpectrum: true,
    primaryVertOffset,
    primaryRows,
    darkVertOffset,
    darkRows,
    secondaryVertOffset,
    secondaryRows,
    primaryIndexStart,
    primaryIndexCount,
    darkIndexStart,
    darkIndexCount,
    secondaryIndexStart,
    secondaryIndexCount,
  };

  return geo;
}

/**
 * Audits adjacent arc-segment boundary vertices across both the Primary (R=260m) and Secondary (R=315m)
 * rainbow ribbons in the indexed BufferGeometry to certify 0.000000 m seam error and reversed spectrum order.
 */
export function verifyDoubleRainbowGeometryContinuity(geometry) {
  if (!geometry || !geometry.attributes?.position || !geometry.index) {
    return { valid: false, maxAdjacentVertexGapM: Infinity };
  }
  const posAttr = geometry.attributes.position;
  const specAttr = geometry.attributes.aSpectrumT;
  const weightAttr = geometry.attributes.aBandOpacityWeight;
  const idxArr = geometry.index.array;
  const meta = geometry.userData || {};
  const arcSegments = meta.arcSegments || RAINBOW_CONTINUOUS_ARC_SEGMENTS;
  const bands = meta.spectralBands || RAINBOW_SPECTRAL_BAND_COUNT;

  const measureRibbonMaxSeamError = (indexStart) => {
    let maxGap = 0.0;
    let sharedIndexMatches = 0;
    let totalCheckedBoundaries = 0;
    for (let s = 0; s < arcSegments - 1; s++) {
      for (let b = 0; b < bands; b++) {
        const quadCurBase = indexStart + (s * bands + b) * 6;
        const quadNextBase = indexStart + ((s + 1) * bands + b) * 6;
        // In each quad: tri0=(v00, v10, v11), tri1=(v00, v11, v01)
        // Right edge of segment s is (v10 = idx[quadCurBase+1], v11 = idx[quadCurBase+2])
        // Left edge of segment s+1 is (v00_next = idx[quadNextBase+0], v01_next = idx[quadNextBase+5])
        const curRightBot = idxArr[quadCurBase + 1];
        const curRightTop = idxArr[quadCurBase + 2];
        const nextLeftBot = idxArr[quadNextBase + 0];
        const nextLeftTop = idxArr[quadNextBase + 5];

        if (curRightBot === nextLeftBot) sharedIndexMatches++;
        if (curRightTop === nextLeftTop) sharedIndexMatches++;
        totalCheckedBoundaries += 2;

        const dx0 = posAttr.getX(curRightBot) - posAttr.getX(nextLeftBot);
        const dy0 = posAttr.getY(curRightBot) - posAttr.getY(nextLeftBot);
        const dz0 = posAttr.getZ(curRightBot) - posAttr.getZ(nextLeftBot);
        const gap0 = Math.hypot(dx0, dy0, dz0);
        if (gap0 > maxGap) maxGap = gap0;

        const dx1 = posAttr.getX(curRightTop) - posAttr.getX(nextLeftTop);
        const dy1 = posAttr.getY(curRightTop) - posAttr.getY(nextLeftTop);
        const dz1 = posAttr.getZ(curRightTop) - posAttr.getZ(nextLeftTop);
        const gap1 = Math.hypot(dx1, dy1, dz1);
        if (gap1 > maxGap) maxGap = gap1;
      }
    }
    return { maxGap, sharedIndexMatches, totalCheckedBoundaries };
  };

  const measureSpectralBandRadialSeamError = (indexStart, bandCount) => {
    let maxBandGap = 0.0;
    for (let s = 0; s < arcSegments; s++) {
      for (let b = 0; b < bandCount - 1; b++) {
        const quadInner = indexStart + (s * bandCount + b) * 6;
        const quadOuter = indexStart + (s * bandCount + (b + 1)) * 6;
        const bOut0 = idxArr[quadInner + 5];
        const bOut1 = idxArr[quadInner + 2];
        const nextIn0 = idxArr[quadOuter + 0];
        const nextIn1 = idxArr[quadOuter + 1];
        const g0 = Math.hypot(
          posAttr.getX(bOut0) - posAttr.getX(nextIn0),
          posAttr.getY(bOut0) - posAttr.getY(nextIn0),
          posAttr.getZ(bOut0) - posAttr.getZ(nextIn0)
        );
        const g1 = Math.hypot(
          posAttr.getX(bOut1) - posAttr.getX(nextIn1),
          posAttr.getY(bOut1) - posAttr.getY(nextIn1),
          posAttr.getZ(bOut1) - posAttr.getZ(nextIn1)
        );
        if (g0 > maxBandGap) maxBandGap = g0;
        if (g1 > maxBandGap) maxBandGap = g1;
      }
    }
    return maxBandGap;
  };

  const primaryAudit = measureRibbonMaxSeamError(meta.primaryIndexStart ?? 0);
  const secondaryAudit = measureRibbonMaxSeamError(meta.secondaryIndexStart ?? 0);
  const primaryBandGapM = measureSpectralBandRadialSeamError(meta.primaryIndexStart ?? 0, bands);
  const secondaryBandGapM = measureSpectralBandRadialSeamError(meta.secondaryIndexStart ?? 0, bands);

  let alexanderWeldMaxGapM = 0.0;
  const pRows = meta.primaryRows ?? 8;
  const dRows = meta.darkRows ?? 3;
  const sRows = meta.secondaryRows ?? 8;
  const pBase = meta.primaryVertOffset ?? 0;
  const dBase = meta.darkVertOffset ?? 0;
  const sBase = meta.secondaryVertOffset ?? 0;
  for (let s = 0; s <= arcSegments; s++) {
    const pOutV = pBase + s * pRows + (pRows - 1);
    const dInV = dBase + s * dRows;
    const dOutV = dBase + s * dRows + (dRows - 1);
    const sInV = sBase + s * sRows;
    const w0 = Math.hypot(
      posAttr.getX(pOutV) - posAttr.getX(dInV),
      posAttr.getY(pOutV) - posAttr.getY(dInV),
      posAttr.getZ(pOutV) - posAttr.getZ(dInV)
    );
    const w1 = Math.hypot(
      posAttr.getX(dOutV) - posAttr.getX(sInV),
      posAttr.getY(dOutV) - posAttr.getY(sInV),
      posAttr.getZ(dOutV) - posAttr.getZ(sInV)
    );
    if (w0 > alexanderWeldMaxGapM) alexanderWeldMaxGapM = w0;
    if (w1 > alexanderWeldMaxGapM) alexanderWeldMaxGapM = w1;
  }

  const maxSpectralBandGapM = Math.max(primaryBandGapM, secondaryBandGapM, alexanderWeldMaxGapM);
  const maxAdjacentVertexGapM = Math.max(primaryAudit.maxGap, secondaryAudit.maxGap, maxSpectralBandGapM);

  // Verify radii & reversed spectral order (Primary: inner=1 Violet, outer=0 Red; Secondary: inner=0 Red, outer=1 Violet)
  const pInnerIdx = meta.primaryVertOffset ?? 0;
  const pOuterIdx = pInnerIdx + (meta.primaryRows ?? 8) - 1;
  const sInnerIdx = meta.secondaryVertOffset ?? 0;
  const sOuterIdx = sInnerIdx + (meta.secondaryRows ?? 8) - 1;

  const pInnerR = Math.hypot(posAttr.getX(pInnerIdx), posAttr.getY(pInnerIdx));
  const pOuterR = Math.hypot(posAttr.getX(pOuterIdx), posAttr.getY(pOuterIdx));
  const sInnerR = Math.hypot(posAttr.getX(sInnerIdx), posAttr.getY(sInnerIdx));
  const sOuterR = Math.hypot(posAttr.getX(sOuterIdx), posAttr.getY(sOuterIdx));

  const primaryCenterRadiusM = Number(((pInnerR + pOuterR) * 0.5).toFixed(4));
  const secondaryCenterRadiusM = Number(((sInnerR + sOuterR) * 0.5).toFixed(4));
  const primaryInnerSpectrumT = specAttr ? specAttr.getX(pInnerIdx) : 1.0;
  const primaryOuterSpectrumT = specAttr ? specAttr.getX(pOuterIdx) : 0.0;
  const secondaryInnerSpectrumT = specAttr ? specAttr.getX(sInnerIdx) : 0.0;
  const secondaryOuterSpectrumT = specAttr ? specAttr.getX(sOuterIdx) : 1.0;
  const secondaryOpacityWeight = weightAttr ? Number(weightAttr.getX(sInnerIdx).toFixed(4)) : SECONDARY_RAINBOW_OPACITY_SCALE;

  return {
    valid:
      maxAdjacentVertexGapM === 0.0 &&
      Math.abs(primaryCenterRadiusM - PRIMARY_RAINBOW_ARCH_RADIUS_M) < 1e-3 &&
      Math.abs(secondaryCenterRadiusM - SECONDARY_RAINBOW_ARCH_RADIUS_M) < 1e-3 &&
      primaryOuterSpectrumT === 0.0 &&
      primaryInnerSpectrumT === 1.0 &&
      secondaryInnerSpectrumT === 0.0 &&
      secondaryOuterSpectrumT === 1.0,
    arcSegments,
    spectralBands: bands,
    maxAdjacentVertexGapM,
    maxSpectralBandGapM,
    alexanderWeldMaxGapM,
    primaryMaxGapM: primaryAudit.maxGap,
    secondaryMaxGapM: secondaryAudit.maxGap,
    sharedIndexMatches: primaryAudit.sharedIndexMatches + secondaryAudit.sharedIndexMatches,
    totalCheckedBoundaries: primaryAudit.totalCheckedBoundaries + secondaryAudit.totalCheckedBoundaries,
    primaryCenterRadiusM,
    secondaryCenterRadiusM,
    alexanderDarkBandSpanM: [Number(pOuterR.toFixed(2)), Number(sInnerR.toFixed(2))],
    primaryOuterRedInnerViolet: primaryOuterSpectrumT === 0.0 && primaryInnerSpectrumT === 1.0,
    secondaryInnerRedOuterViolet: secondaryInnerSpectrumT === 0.0 && secondaryOuterSpectrumT === 1.0,
    secondaryOpacityScale: secondaryOpacityWeight,
  };
}

/**
 * Creates the volumetric optical double-rainbow ShaderMaterial with:
 *  - Smooth C1 7-stop optical CIE/sRGB spectral dispersion (Primary: Red outer -> Violet inner; Secondary: Red inner -> Violet outer)
 *  - Radial Gaussian/smoothstep soft feathering (zero hard ribbon edges)
 *  - Alexander's Dark Band subtle optical sky darkening between R=260m and R=315m
 *  - Horizon elevation fade (uHorizonFeatherLow .. uHorizonFeatherHigh)
 *  - Soft atmospheric cloud & exponential Rayleigh/Mie fog dissolution
 */
export function createDoubleRainbowShaderMaterial() {
  const uniforms = {
    uOpacity: { value: 0.0 },
    uSecondaryOpacityScale: { value: SECONDARY_RAINBOW_OPACITY_SCALE },
    uAlexanderDarkBandStrength: { value: 0.14 },
    uHorizonY: { value: 0.0 },
    uHorizonFeatherLow: { value: RAINBOW_VALLEY_MIST_FOOT_LOW_M },
    uHorizonFeatherHigh: { value: RAINBOW_VALLEY_MIST_FOOT_LOW_M + RAINBOW_VALLEY_MIST_FOOT_SPAN_M },
    uValleyMistSpanM: { value: RAINBOW_VALLEY_MIST_FOOT_SPAN_M },
    uValleyMistColor: { value: new THREE.Color('#b9d8ea') },
    uAntiSolarDir: { value: new THREE.Vector3(-0.64, -0.44, -0.52).normalize() },
    uSolarElevationDeg: { value: 28.0 },
    uCloudCover: { value: 0.24 },
    uFogDensity: { value: 0.00085 },
    uFogColor: { value: new THREE.Color('#8bb6de') },
    uSunColor: { value: new THREE.Color('#fff2d6') },
    uTime: { value: 0.0 },
  };

  const material = new THREE.ShaderMaterial({
    name: 'v19_continuous_volumetric_double_rainbow_shader',
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    fog: false,
    vertexShader: /* glsl */ `
      attribute float aRibbonLayer;
      attribute float aSpectrumT;
      attribute float aBandOpacityWeight;

      varying vec2 vRainbowUv;
      varying float vRibbonLayer;
      varying float vSpectrumT;
      varying float vBandOpacityWeight;
      varying vec3 vWorldPos;
      varying float vCamDist;

      void main() {
        vRainbowUv = uv;
        vRibbonLayer = aRibbonLayer;
        vSpectrumT = aSpectrumT;
        vBandOpacityWeight = aBandOpacityWeight;
        vec4 worldPos4 = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos4.xyz;
        vCamDist = length(cameraPosition - worldPos4.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos4;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform float uSecondaryOpacityScale;
      uniform float uAlexanderDarkBandStrength;
      uniform float uHorizonY;
      uniform float uHorizonFeatherLow;
      uniform float uHorizonFeatherHigh;
      uniform float uValleyMistSpanM;
      uniform vec3 uValleyMistColor;
      uniform vec3 uAntiSolarDir;
      uniform float uSolarElevationDeg;
      uniform float uCloudCover;
      uniform float uFogDensity;
      uniform vec3 uFogColor;
      uniform vec3 uSunColor;
      uniform float uTime;

      varying vec2 vRainbowUv;
      varying float vRibbonLayer;
      varying float vSpectrumT;
      varying float vBandOpacityWeight;
      varying vec3 vWorldPos;
      varying float vCamDist;

      vec3 sampleOpticalSevenBandSpectrum(float tIn) {
        float t = clamp(tIn, 0.0, 1.0) * 6.0;
        vec3 c0 = vec3(1.00, 0.36, 0.32); // Red
        vec3 c1 = vec3(1.00, 0.62, 0.25); // Orange
        vec3 c2 = vec3(1.00, 0.88, 0.34); // Yellow
        vec3 c3 = vec3(0.35, 0.90, 0.54); // Green
        vec3 c4 = vec3(0.30, 0.80, 0.98); // Cyan
        vec3 c5 = vec3(0.42, 0.52, 0.96); // Blue
        vec3 c6 = vec3(0.68, 0.44, 0.94); // Violet

        if (t < 1.0) return mix(c0, c1, smoothstep(0.0, 1.0, t));
        if (t < 2.0) return mix(c1, c2, smoothstep(0.0, 1.0, t - 1.0));
        if (t < 3.0) return mix(c2, c3, smoothstep(0.0, 1.0, t - 2.0));
        if (t < 4.0) return mix(c3, c4, smoothstep(0.0, 1.0, t - 3.0));
        if (t < 5.0) return mix(c4, c5, smoothstep(0.0, 1.0, t - 4.0));
        return mix(c5, c6, smoothstep(0.0, 1.0, t - 5.0));
      }

      void main() {
        if (uOpacity <= 0.002) discard;

        // C2 Quintic Horizon Valley-Mist & Waterfall-Spray Foot Feathering
        float arcEndFeather = smoothstep(0.0, 0.16, vRainbowUv.x) * (1.0 - smoothstep(0.84, 1.0, vRainbowUv.x));
        float elevAboveHorizon = vWorldPos.y - uHorizonY;
        float mistSpan = max(8.0, uValleyMistSpanM);
        float hNorm = clamp((elevAboveHorizon - uHorizonFeatherLow) / mistSpan, 0.0, 1.0);
        float quinticValleyMist = hNorm * hNorm * hNorm * (hNorm * (hNorm * 6.0 - 15.0) + 10.0);
        float valleyVaporWisps = 1.0 - (1.0 - quinticValleyMist) * 0.18 * (0.5 + 0.5 * sin(vRainbowUv.x * 15.0 - uTime * 0.42));
        float horizonFeather = quinticValleyMist * valleyVaporWisps;

        float cloudVeil = 0.88 + 0.12 * sin(vRainbowUv.x * 19.0 + uTime * 0.22) * cos(vRainbowUv.y * 5.0 - uTime * 0.15);
        float cloudAtten = 1.0 - smoothstep(0.36, 0.82, uCloudCover) * 0.72;
        float fogOpticalDepth = uFogDensity * vCamDist * 0.36;
        float fogTransmittance = clamp(exp(-fogOpticalDepth * fogOpticalDepth), 0.24, 1.0);
        vec3 humidValleyMistTint = mix(uFogColor * 1.06, uValleyMistColor, 0.45);

        if (abs(vRibbonLayer - 1.0) < 0.35) {
          float darkBell = sin(clamp(vRainbowUv.y, 0.0, 1.0) * 3.14159265);
          float darkAlpha = uOpacity * uAlexanderDarkBandStrength * darkBell * arcEndFeather * horizonFeather * cloudAtten * fogTransmittance;
          if (darkAlpha < 0.003) discard;
          vec3 darkSkyTone = mix(vec3(0.07, 0.11, 0.20), humidValleyMistTint * 0.66, 0.52 - 0.22 * quinticValleyMist);
          gl_FragColor = vec4(darkSkyTone, clamp(darkAlpha, 0.0, 0.22));
          return;
        }

        bool isSecondary = vRibbonLayer > 1.5;
        float radialCoord = clamp(vRainbowUv.y, 0.0, 1.0);
        float edgeFeather = smoothstep(0.0, 0.19, radialCoord) * (1.0 - smoothstep(0.81, 1.0, radialCoord));
        float radialCentered = (radialCoord - 0.5) * 2.0;
        float gaussianCore = exp(-radialCentered * radialCentered * 1.35);
        float radialEnvelope = mix(edgeFeather, edgeFeather * gaussianCore * 1.22, 0.62);

        vec3 spectralRgb = sampleOpticalSevenBandSpectrum(vSpectrumT);
        vec3 sunTinted = spectralRgb * mix(vec3(1.0), uSunColor * 1.12, 0.28);
        float shimmer = 0.95 + 0.05 * sin(vRainbowUv.x * 36.0 - uTime * 0.85 + vSpectrumT * 6.28318);
        vec3 luminousRgb = sunTinted * (isSecondary ? 1.18 : 1.34) * shimmer;
        vec3 skyBlendedRgb = mix(uFogColor * 1.04, luminousRgb, clamp(0.45 + 0.55 * fogTransmittance, 0.0, 1.0));
        vec3 finalRgb = mix(humidValleyMistTint, skyBlendedRgb, clamp(0.18 + 0.82 * quinticValleyMist, 0.0, 1.0));

        float layerOpacityScale = isSecondary ? uSecondaryOpacityScale : clamp(vBandOpacityWeight, 0.0, 1.0);
        float alpha = uOpacity
          * layerOpacityScale
          * radialEnvelope
          * arcEndFeather
          * horizonFeather
          * cloudVeil
          * cloudAtten
          * (0.42 + 0.58 * fogTransmittance);

        if (alpha < 0.003) discard;
        gl_FragColor = vec4(finalRgb, clamp(alpha, 0.0, 0.88));
      }
    `,
  });

  return { material, uniforms };
}

export class ContinuousDoubleRainbowArc3D {
  constructor(options = {}) {
    this.arcSegments = Math.max(32, Number(options.arcSegments) || RAINBOW_CONTINUOUS_ARC_SEGMENTS);
    this.spectralBands = Math.max(7, Number(options.spectralBands) || RAINBOW_SPECTRAL_BAND_COUNT);
    this.primaryRadiusM = Number(options.primaryRadiusM) || PRIMARY_RAINBOW_ARCH_RADIUS_M;
    this.secondaryRadiusM = Number(options.secondaryRadiusM) || SECONDARY_RAINBOW_ARCH_RADIUS_M;
    this.secondaryOpacityScale = Number(options.secondaryOpacityScale) || SECONDARY_RAINBOW_OPACITY_SCALE;
    this.skyDome = options.skyDome || null;

    this.geometry = buildContinuousDoubleRainbowArchGeometry({
      arcSegments: this.arcSegments,
      spectralBands: this.spectralBands,
      primaryRadiusM: this.primaryRadiusM,
      secondaryRadiusM: this.secondaryRadiusM,
    });
    const shader = createDoubleRainbowShaderMaterial();
    this.material = shader.material;
    this.uniforms = shader.uniforms;
    this.material.opacity = 0.0;

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.name = 'v19_continuous_volumetric_double_rainbow_arch';
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.renderOrder = -5;
    this.mesh.raycast = () => {};
    this.mesh.visible = false;
    this.mesh.count = 0;

    this.maxQuadCells = this.arcSegments * this.spectralBands * 2;
    this.currentOpacity = 0.0;
    this.targetOpacity = 0.0;
    this.lastAntiSolarState = null;
    this._tmpSkySolarDir = new THREE.Vector3(0.64, 0.44, 0.52).normalize();
  }

  attachSkyDome(skyDome) {
    this.skyDome = skyDome || null;
    return this;
  }

  verifyContinuity() {
    return verifyDoubleRainbowGeometryContinuity(this.geometry);
  }

  evaluateFootMistFeather(elevAboveHorizonM, arcUvU = 0.5, options = {}) {
    return evaluateRainbowValleyMistFootFeather(elevAboveHorizonM, arcUvU, options);
  }

  hideImmediate() {
    this.currentOpacity = 0.0;
    this.targetOpacity = 0.0;
    this.mesh.visible = false;
    this.mesh.count = 0;
    this.material.opacity = 0.0;
    this.uniforms.uOpacity.value = 0.0;
  }

  update(dtSec = 0.016, observerPos = { x: 0, y: 0, z: 0 }, params = {}) {
    const dt = Math.max(0.0, Number(dtSec) || 0.0);
    const immediate = Boolean(params.immediate);
    const cx = Number(observerPos?.x) || 0.0;
    const cy = Number(observerPos?.y) || 0.0;
    const cz = Number(observerPos?.z) || 0.0;

    const activeSkyDome = params.skyDome || this.skyDome || null;
    const liveSkySunDir =
      params.trueSolarDir ||
      (activeSkyDome && typeof activeSkyDome.getTrueSolarDirection === 'function'
        ? activeSkyDome.getTrueSolarDirection(this._tmpSkySolarDir)
        : null) ||
      params.sunDir ||
      (activeSkyDome && typeof activeSkyDome.getSunDirection === 'function'
        ? activeSkyDome.getSunDirection(this._tmpSkySolarDir)
        : null) ||
      activeSkyDome?.uniforms?.uSunDir?.value ||
      null;

    const optical = computeOpticalAntiSolarRainbowState(liveSkySunDir, {
      weatherId: params.weatherId || params.calendarWeather || 'clear',
      isOvercastCloudy: params.isOvercastCloudy,
      postRainSunbreakTimer: params.postRainSunbreakTimer,
      subterraneanFloor: params.subterraneanFloor,
      isSubterranean: Boolean(params.isSubterranean) || cy < -25.0 || Math.abs(cx) > 1600 || Math.abs(cz) > 1600,
      isNight: params.isNight,
      daylightFactor: params.daylightFactor,
      maxSolarElevationDeg: params.maxSolarElevationDeg,
    });
    this.lastAntiSolarState = optical;

    const baseStrength = clamp(Number(params.rainbowStrength ?? 1.0), 0.0, 1.0);
    this.targetOpacity = clamp(baseStrength * optical.opticalVisibilityFactor * 0.74, 0.0, 0.78);

    if (optical.isSubterranean || immediate) {
      this.currentOpacity = this.targetOpacity;
    } else if (dt > 0.0) {
      const rate = this.targetOpacity > this.currentOpacity ? 3.2 : 4.6;
      const alpha = 1.0 - Math.exp(-dt * rate);
      this.currentOpacity += (this.targetOpacity - this.currentOpacity) * alpha;
    } else {
      this.currentOpacity = this.targetOpacity;
    }

    if (this.currentOpacity <= 0.004) {
      this.hideImmediate();
      return optical;
    }

    this.mesh.visible = true;
    this.mesh.count = this.maxQuadCells;
    this.material.opacity = this.currentOpacity;

    const horizonBaseY = Number.isFinite(Number(params.groundY))
      ? Number(params.groundY) - 2.0
      : cy - 4.0;

    const distOut = optical.opticalPlaneDistM;
    const centerX = cx + optical.antiAzimuthXZ.x * distOut;
    const centerY = horizonBaseY - optical.antiSolarDepressionM;
    const centerZ = cz + optical.antiAzimuthXZ.z * distOut;

    this.mesh.position.set(centerX, centerY, centerZ);
    this.mesh.rotation.set(0, optical.archYawRad, 0);
    this.mesh.scale.set(1, 1, 1);

    this.uniforms.uOpacity.value = this.currentOpacity;
    this.uniforms.uSecondaryOpacityScale.value = this.secondaryOpacityScale;
    this.uniforms.uHorizonY.value = horizonBaseY;
    this.uniforms.uHorizonFeatherLow.value = RAINBOW_VALLEY_MIST_FOOT_LOW_M;
    this.uniforms.uValleyMistSpanM.value = Number(params.valleyMistSpanM) || RAINBOW_VALLEY_MIST_FOOT_SPAN_M;
    this.uniforms.uHorizonFeatherHigh.value =
      RAINBOW_VALLEY_MIST_FOOT_LOW_M + this.uniforms.uValleyMistSpanM.value;
    this.uniforms.uAntiSolarDir.value.set(
      optical.antiSolarDir.x,
      optical.antiSolarDir.y,
      optical.antiSolarDir.z
    );
    this.uniforms.uSolarElevationDeg.value = optical.solarElevationDeg;
    this.uniforms.uCloudCover.value = clamp(Number(params.cloudCover ?? 0.24), 0.0, 1.0);
    this.uniforms.uFogDensity.value = clamp(Number(params.fogDensity ?? 0.00085), 0.0001, 0.006);
    this.uniforms.uTime.value = Number(params.timeSec ?? 0.0);

    if (params.fogColor?.isColor) {
      this.uniforms.uFogColor.value.copy(params.fogColor);
      this.uniforms.uValleyMistColor.value.copy(params.fogColor).lerp(new THREE.Color('#dff0f8'), 0.35);
    }
    if (params.sunColor?.isColor) {
      this.uniforms.uSunColor.value.copy(params.sunColor);
    }
    return optical;
  }

  dispose() {
    if (this.mesh?.parent) {
      this.mesh.parent.remove(this.mesh);
    }
    this.geometry?.dispose();
    this.material?.dispose();
  }
}

// ============================================================================
// V19 R1-04: All-Weather Roof / Eaves / Rental-House / Ship-Cabin Shelter
// Spatial Hash Mask Registry (Zero-GC O(1) per-particle occlusion & NPC AI query)
// ============================================================================
const SHELTER_GRID_CELL_SIZE_M = 16.0;
const _roofShelterVolumes = [];
const _roofShelterById = new Map();
const _roofShelterSpatialGrid = new Map();
let _roofShelterAutoSeq = 1;
let _roofShelterVersion = 1;

function _shelterCellHashKey(cellX, cellZ) {
  return ((cellX & 0xffff) << 16) | (cellZ & 0xffff);
}

function _rebuildRoofShelterSpatialGrid() {
  _roofShelterSpatialGrid.clear();
  for (let idx = 0; idx < _roofShelterVolumes.length; idx++) {
    const v = _roofShelterVolumes[idx];
    const minCellX = Math.floor((v.aabbMinX - 2.6) / SHELTER_GRID_CELL_SIZE_M);
    const maxCellX = Math.floor((v.aabbMaxX + 2.6) / SHELTER_GRID_CELL_SIZE_M);
    const minCellZ = Math.floor((v.aabbMinZ - 2.6) / SHELTER_GRID_CELL_SIZE_M);
    const maxCellZ = Math.floor((v.aabbMaxZ + 2.6) / SHELTER_GRID_CELL_SIZE_M);
    for (let cx = minCellX; cx <= maxCellX; cx++) {
      for (let cz = minCellZ; cz <= maxCellZ; cz++) {
        const key = _shelterCellHashKey(cx, cz);
        let bucket = _roofShelterSpatialGrid.get(key);
        if (!bucket) {
          bucket = [];
          _roofShelterSpatialGrid.set(key, bucket);
        }
        bucket.push(idx);
      }
    }
  }
  _roofShelterVersion++;
}

function _normalizeSingleRoofShelterVolume(raw, defaultSourceId = 'world') {
  if (!raw || typeof raw !== 'object') return null;

  const sourceId = String(raw.sourceId || raw.ownerId || defaultSourceId || 'world');
  const id = String(raw.id || raw.volumeId || `${sourceId}_shelter_${_roofShelterAutoSeq++}`);
  const kind = String(raw.kind || raw.type || raw.category || 'eaves').toLowerCase();
  const nameZh = String(
    raw.nameZh ||
      raw.labelZh ||
      (kind.includes('ship') || kind.includes('cabin')
        ? '大帆船船舱遮蔽区'
        : kind.includes('rental') || kind.includes('house') || kind.includes('interior')
          ? '出租屋室内遮蔽区'
          : kind.includes('tea') || kind.includes('shed')
            ? '路畔茶棚檐下遮蔽区'
            : kind.includes('tavern')
              ? '酒馆大堂遮蔽区'
              : '城镇屋檐遮蔽区')
  );
  const overhangM = Math.max(0.0, Number(raw.eavesOverhangM ?? raw.overhangM ?? raw.paddingXZ ?? 0.0) || 0.0);
  const yaw = Number(raw.yaw ?? raw.rotationY ?? 0.0) || 0.0;
  const hasRotation = Math.abs(yaw) > 1e-4;
  const cosNegYaw = hasRotation ? Math.cos(-yaw) : 1.0;
  const sinNegYaw = hasRotation ? Math.sin(-yaw) : 0.0;

  let cx = 0;
  let cz = 0;
  let hx = 2.0;
  let hz = 2.0;
  let floorY = -2.0;
  let roofY = 4.0;
  let isCircular = false;
  let radiusSq = 0.0;

  const boxMin = raw.min || raw.bounds?.min || raw.box3?.min || null;
  const boxMax = raw.max || raw.bounds?.max || raw.box3?.max || null;

  if (
    Number.isFinite(Number(raw.minX)) &&
    Number.isFinite(Number(raw.maxX)) &&
    Number.isFinite(Number(raw.minZ)) &&
    Number.isFinite(Number(raw.maxZ))
  ) {
    const x0 = Math.min(Number(raw.minX), Number(raw.maxX));
    const x1 = Math.max(Number(raw.minX), Number(raw.maxX));
    const z0 = Math.min(Number(raw.minZ), Number(raw.maxZ));
    const z1 = Math.max(Number(raw.minZ), Number(raw.maxZ));
    cx = (x0 + x1) * 0.5;
    cz = (z0 + z1) * 0.5;
    hx = Math.max(0.25, (x1 - x0) * 0.5 + overhangM);
    hz = Math.max(0.25, (z1 - z0) * 0.5 + overhangM);
    floorY = Number.isFinite(Number(raw.floorY ?? raw.minY)) ? Number(raw.floorY ?? raw.minY) : 0.0;
    roofY = Number.isFinite(Number(raw.roofY ?? raw.maxY ?? raw.ceilingY))
      ? Number(raw.roofY ?? raw.maxY ?? raw.ceilingY)
      : floorY + (Number(raw.height) || 4.2);
  } else if (boxMin && boxMax && Number.isFinite(Number(boxMin.x)) && Number.isFinite(Number(boxMax.x))) {
    const x0 = Math.min(Number(boxMin.x), Number(boxMax.x));
    const x1 = Math.max(Number(boxMin.x), Number(boxMax.x));
    const z0 = Math.min(Number(boxMin.z), Number(boxMax.z));
    const z1 = Math.max(Number(boxMin.z), Number(boxMax.z));
    cx = (x0 + x1) * 0.5;
    cz = (z0 + z1) * 0.5;
    hx = Math.max(0.25, (x1 - x0) * 0.5 + overhangM);
    hz = Math.max(0.25, (z1 - z0) * 0.5 + overhangM);
    floorY = Number.isFinite(Number(raw.floorY ?? boxMin.y)) ? Number(raw.floorY ?? boxMin.y) : 0.0;
    roofY = Number.isFinite(Number(raw.roofY ?? boxMax.y)) ? Number(raw.roofY ?? boxMax.y) : floorY + 4.2;
  } else {
    const centerObj = raw.center || raw.position || raw;
    cx = Array.isArray(centerObj) ? Number(centerObj[0]) || 0 : Number(centerObj.x ?? raw.cx ?? 0) || 0;
    const baseCy = Array.isArray(centerObj) ? Number(centerObj[1]) || 0 : Number(centerObj.y ?? raw.cy ?? 0) || 0;
    cz = Array.isArray(centerObj) ? Number(centerObj[2]) || 0 : Number(centerObj.z ?? raw.cz ?? 0) || 0;

    if (Number.isFinite(Number(raw.radius)) && Number(raw.radius) > 0 && !raw.width && !raw.halfExtents && !raw.size) {
      const r = Math.max(0.35, Number(raw.radius) + overhangM);
      isCircular = true;
      radiusSq = r * r;
      hx = r;
      hz = r;
    } else {
      const he = raw.halfExtents;
      const sz = raw.size;
      if (he) {
        hx = (Array.isArray(he) ? Number(he[0]) : Number(he.x ?? he.hx ?? 2.0)) + overhangM;
        hz = (Array.isArray(he) ? Number(he[2] ?? he[1]) : Number(he.z ?? he.hz ?? 2.0)) + overhangM;
      } else if (sz) {
        hx = (Array.isArray(sz) ? Number(sz[0]) : Number(sz.x ?? sz.width ?? 4.0)) * 0.5 + overhangM;
        hz = (Array.isArray(sz) ? Number(sz[2] ?? sz[1]) : Number(sz.z ?? sz.depth ?? 4.0)) * 0.5 + overhangM;
      } else {
        hx = (Number(raw.halfWidth ?? (Number(raw.width ?? 4.0) * 0.5)) || 2.0) + overhangM;
        hz = (Number(raw.halfDepth ?? (Number(raw.depth ?? 4.0) * 0.5)) || 2.0) + overhangM;
      }
      hx = Math.max(0.25, hx);
      hz = Math.max(0.25, hz);
    }

    const hTotal = Number(
      raw.height ??
        (raw.size ? (Array.isArray(raw.size) ? raw.size[1] : raw.size.y) : undefined) ??
        (raw.halfExtents ? (Array.isArray(raw.halfExtents) ? raw.halfExtents[1] * 2 : (raw.halfExtents.y ?? 2) * 2) : undefined) ??
        4.2
    ) || 4.2;

    if (Number.isFinite(Number(raw.floorY ?? raw.minY))) {
      floorY = Number(raw.floorY ?? raw.minY);
      roofY = Number.isFinite(Number(raw.roofY ?? raw.maxY ?? raw.ceilingY))
        ? Number(raw.roofY ?? raw.maxY ?? raw.ceilingY)
        : floorY + hTotal;
    } else if (Number.isFinite(Number(raw.roofY ?? raw.maxY ?? raw.ceilingY))) {
      roofY = Number(raw.roofY ?? raw.maxY ?? raw.ceilingY);
      floorY = roofY - hTotal;
    } else {
      floorY = baseCy - hTotal * 0.5;
      roofY = baseCy + hTotal * 0.5;
    }
  }

  if (roofY < floorY) {
    const tmp = roofY;
    roofY = floorY;
    floorY = tmp;
  }

  const absCos = Math.abs(cosNegYaw);
  const absSin = Math.abs(sinNegYaw);
  const worldSpanX = isCircular ? hx : hx * absCos + hz * absSin;
  const worldSpanZ = isCircular ? hz : hx * absSin + hz * absCos;

  const standSource = raw.shelterPoint || raw.entrancePos || raw.doorwayPos || null;
  const shelterStandX = standSource && Number.isFinite(Number(standSource.x)) ? Number(standSource.x) : cx;
  const shelterStandY = standSource && Number.isFinite(Number(standSource.y)) ? Number(standSource.y) : floorY;
  const shelterStandZ = standSource && Number.isFinite(Number(standSource.z)) ? Number(standSource.z) : cz;

  const openSides = Boolean(
    raw.openSides ?? (kind === 'eaves' || kind === 'tea_shed' || kind === 'canopy' || kind === 'porch')
  );

  const structuralState = raw.structuralState ? String(raw.structuralState) : null;
  const rawHoles = Array.isArray(raw.leakHoles) ? raw.leakHoles : [];
  const leakHoles = [];
  for (let h = 0; h < rawHoles.length; h++) {
    const hole = rawHoles[h];
    if (!hole || typeof hole !== 'object') continue;
    if (
      Number.isFinite(Number(hole.minLocalX)) &&
      Number.isFinite(Number(hole.maxLocalX)) &&
      Number.isFinite(Number(hole.minLocalZ)) &&
      Number.isFinite(Number(hole.maxLocalZ))
    ) {
      leakHoles.push({
        isBox: true,
        minX: Math.min(Number(hole.minLocalX), Number(hole.maxLocalX)),
        maxX: Math.max(Number(hole.minLocalX), Number(hole.maxLocalX)),
        minZ: Math.min(Number(hole.minLocalZ), Number(hole.maxLocalZ)),
        maxZ: Math.max(Number(hole.minLocalZ), Number(hole.maxLocalZ)),
      });
    } else {
      const lx = Number(hole.localX ?? hole.dx ?? 0) || 0;
      const lz = Number(hole.localZ ?? hole.dz ?? 0) || 0;
      const rM = Math.max(0.15, Number(hole.radiusM ?? hole.radius ?? 0.55) || 0.55);
      leakHoles.push({
        isBox: false,
        lx,
        lz,
        rSq: rM * rM,
        radiusM: rM,
      });
    }
  }

  return {
    id,
    sourceId,
    kind,
    nameZh,
    structuralState,
    leakHoles,
    hasRoofLeakHoles: leakHoles.length > 0,
    openSides,
    isCircular,
    cx,
    cy: (floorY + roofY) * 0.5,
    cz,
    hx,
    hz,
    radiusSq,
    floorY,
    roofY,
    yaw,
    hasRotation,
    cosNegYaw,
    sinNegYaw,
    aabbMinX: cx - worldSpanX,
    aabbMaxX: cx + worldSpanX,
    aabbMinZ: cz - worldSpanZ,
    aabbMaxZ: cz + worldSpanZ,
    shelterStandX,
    shelterStandY,
    shelterStandZ,
    capacity: Math.max(1, Number(raw.capacity) || 6),
  };
}

function _pointFallsThroughRoofLeakHole(vol, localX, localZ) {
  const holes = vol.leakHoles;
  if (!holes || holes.length === 0) return false;
  for (let i = 0; i < holes.length; i++) {
    const h = holes[i];
    if (h.isBox) {
      if (localX >= h.minX && localX <= h.maxX && localZ >= h.minZ && localZ <= h.maxZ) {
        return true;
      }
    } else {
      const hx = localX - h.lx;
      const hz = localZ - h.lz;
      if (hx * hx + hz * hz <= h.rSq) {
        return true;
      }
    }
  }
  return false;
}

function _pointInsideVolumeFootprintXZ(vol, px, pz) {
  if (px < vol.aabbMinX || px > vol.aabbMaxX || pz < vol.aabbMinZ || pz > vol.aabbMaxZ) {
    return false;
  }
  const dx = px - vol.cx;
  const dz = pz - vol.cz;
  if (vol.isCircular) {
    if (dx * dx + dz * dz > vol.radiusSq) return false;
    return !_pointFallsThroughRoofLeakHole(vol, dx, dz);
  }
  const localX = vol.hasRotation ? dx * vol.cosNegYaw - dz * vol.sinNegYaw : dx;
  const localZ = vol.hasRotation ? dx * vol.sinNegYaw + dz * vol.cosNegYaw : dz;
  if (Math.abs(localX) > vol.hx || Math.abs(localZ) > vol.hz) {
    return false;
  }
  return !_pointFallsThroughRoofLeakHole(vol, localX, localZ);
}

/**
 * Zero-GC fast spatial-hash test used directly inside the 520-particle & 128-splash inner loop.
 * `windSlopeX = windVx / fallVy`, `windSlopeZ = windVz / fallVy` accounts for wind-slanted rain shadows under eaves.
 */
function _isWorldPointShelteredFast(wx, wy, wz, windSlopeX = 0.0, windSlopeZ = 0.0, floorMargin = 0.85) {
  if (_roofShelterVolumes.length === 0) return false;
  const cellX = Math.floor(wx / SHELTER_GRID_CELL_SIZE_M);
  const cellZ = Math.floor(wz / SHELTER_GRID_CELL_SIZE_M);
  const bucket = _roofShelterSpatialGrid.get(_shelterCellHashKey(cellX, cellZ));
  if (!bucket) return false;

  const hasWindSlant = windSlopeX !== 0.0 || windSlopeZ !== 0.0;
  for (let i = 0; i < bucket.length; i++) {
    const vol = _roofShelterVolumes[bucket[i]];
    if (!vol) continue;
    if (wy > vol.roofY + 0.06 || wy < vol.floorY - floorMargin) continue;

    // 1. Direct vertical roof / enclosed cabin / rental interior occlusion
    if (_pointInsideVolumeFootprintXZ(vol, wx, wz)) {
      return true;
    }

    // 2. Wind-slanted rain trajectory shadow: rain passing through the roof plane at y = vol.roofY
    if (hasWindSlant) {
      const dropDistY = Math.min(6.0, Math.max(0.0, vol.roofY - wy));
      if (dropDistY > 0.02) {
        const entryX = wx - clamp(windSlopeX * dropDistY, -2.4, 2.4);
        const entryZ = wz - clamp(windSlopeZ * dropDistY, -2.4, 2.4);
        if (_pointInsideVolumeFootprintXZ(vol, entryX, entryZ)) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Registers one or more 3D roof/eaves/rental-interior/tea-shed/ship-cabin precipitation shelter volumes.
 * Supports AABBs, yaw-rotated OBBs, and circular pavilions; automatically indexes into a 16m 2D spatial hash grid.
 */
export function registerRoofShelterVolumes(volumes, options = {}) {
  const sourceId = String(options.sourceId || 'world');
  if (options.clearAll === true) {
    _roofShelterVolumes.length = 0;
    _roofShelterById.clear();
  } else if (options.replaceSource === true && options.sourceId) {
    for (let i = _roofShelterVolumes.length - 1; i >= 0; i--) {
      if (_roofShelterVolumes[i].sourceId === sourceId) {
        _roofShelterById.delete(_roofShelterVolumes[i].id);
        _roofShelterVolumes.splice(i, 1);
      }
    }
  }

  const list = Array.isArray(volumes) ? volumes : volumes ? [volumes] : [];
  let registeredCount = 0;
  const registeredIds = [];

  for (let i = 0; i < list.length; i++) {
    const norm = _normalizeSingleRoofShelterVolume(list[i], sourceId);
    if (!norm) continue;
    if (_roofShelterById.has(norm.id)) {
      const existingIdx = _roofShelterById.get(norm.id);
      _roofShelterVolumes[existingIdx] = norm;
    } else {
      _roofShelterById.set(norm.id, _roofShelterVolumes.length);
      _roofShelterVolumes.push(norm);
    }
    registeredIds.push(norm.id);
    registeredCount++;
  }

  _rebuildRoofShelterSpatialGrid();
  return {
    ok: true,
    registeredCount,
    totalVolumes: _roofShelterVolumes.length,
    gridBuckets: _roofShelterSpatialGrid.size,
    version: _roofShelterVersion,
    registeredIds,
  };
}

/**
 * Removes registered roof shelter volumes matching a sourceId, volume id, or predicate function.
 */
export function unregisterRoofShelterVolumes(sourceIdOrVolumeId) {
  if (!sourceIdOrVolumeId) return 0;
  let removed = 0;
  const isFn = typeof sourceIdOrVolumeId === 'function';
  const targetKey = isFn ? '' : String(sourceIdOrVolumeId);

  for (let i = _roofShelterVolumes.length - 1; i >= 0; i--) {
    const v = _roofShelterVolumes[i];
    const match = isFn ? Boolean(sourceIdOrVolumeId(v)) : v.id === targetKey || v.sourceId === targetKey;
    if (match) {
      _roofShelterVolumes.splice(i, 1);
      removed++;
    }
  }
  if (removed > 0) {
    _roofShelterById.clear();
    for (let i = 0; i < _roofShelterVolumes.length; i++) {
      _roofShelterById.set(_roofShelterVolumes[i].id, i);
    }
    _rebuildRoofShelterSpatialGrid();
  }
  return removed;
}

/**
 * Clears all roof shelter volumes (or only those belonging to `sourceId` when specified).
 */
export function clearRoofShelterVolumes(sourceId = null) {
  if (sourceId !== null && sourceId !== undefined && String(sourceId).length > 0) {
    return unregisterRoofShelterVolumes(String(sourceId));
  }
  const count = _roofShelterVolumes.length;
  _roofShelterVolumes.length = 0;
  _roofShelterById.clear();
  _roofShelterSpatialGrid.clear();
  _roofShelterVersion++;
  return count;
}

/**
 * Queries whether a world position `(x, y, z)` or `{x, y, z}` / `[x, y, z]` is sheltered from outdoor
 * rain, snow, blizzard, or ash by a registered town eave, roadside tea shed, rental house interior, or ship cabin.
 */
export function isPositionShelteredFromPrecipitation(xOrPos, y = undefined, z = undefined, options = {}) {
  if (_roofShelterVolumes.length === 0) return false;

  let wx = 0;
  let wy = 0;
  let wz = 0;
  let opts = options;

  if (typeof xOrPos === 'number') {
    wx = xOrPos;
    wy = Number(y) || 0;
    wz = Number(z) || 0;
  } else if (Array.isArray(xOrPos)) {
    wx = Number(xOrPos[0]) || 0;
    wy = Number(xOrPos[1]) || 0;
    wz = Number(xOrPos[2]) || 0;
    if (y && typeof y === 'object') opts = y;
  } else if (xOrPos && typeof xOrPos === 'object') {
    wx = Number(xOrPos.x) || 0;
    wy = Number(xOrPos.y) || 0;
    wz = Number(xOrPos.z) || 0;
    if (y && typeof y === 'object') opts = y;
  } else {
    return false;
  }

  let windSlopeX = 0.0;
  let windSlopeZ = 0.0;
  if (opts && typeof opts === 'object') {
    if (Number.isFinite(Number(opts.windSlopeX)) || Number.isFinite(Number(opts.windSlopeZ))) {
      windSlopeX = Number(opts.windSlopeX) || 0.0;
      windSlopeZ = Number(opts.windSlopeZ) || 0.0;
    } else if (opts.windVector && Number.isFinite(Number(opts.windVector.x))) {
      const fallVy = Math.max(4.0, Number(opts.fallSpeedMps) || 18.0);
      windSlopeX = (Number(opts.windVector.x) || 0) / fallVy;
      windSlopeZ = (Number(opts.windVector.z) || 0) / fallVy;
    }
  }

  const floorMargin = Number.isFinite(Number(opts?.floorMargin)) ? Number(opts.floorMargin) : 0.85;
  return _isWorldPointShelteredFast(wx, wy, wz, windSlopeX, windSlopeZ, floorMargin);
}

/**
 * Finds the nearest dry roof shelter (eaves, roadside tea shed, tavern, rental house porch, ship cabin)
 * within `maxRadiusM` for NPC AI dynamic rain-evasion behavior.
 */
export function findNearestRoofShelterVolume(worldPos, maxRadiusM = 64.0, options = {}) {
  if (_roofShelterVolumes.length === 0 || !worldPos) return null;
  const px = Array.isArray(worldPos) ? Number(worldPos[0]) || 0 : Number(worldPos.x) || 0;
  const py = Array.isArray(worldPos) ? Number(worldPos[1]) || 0 : Number(worldPos.y) || 0;
  const pz = Array.isArray(worldPos) ? Number(worldPos[2]) || 0 : Number(worldPos.z) || 0;
  const maxR = Math.max(1.0, Number(maxRadiusM) || 64.0);
  const maxRSq = maxR * maxR;
  const preferredKind = options?.preferredKind ? String(options.preferredKind).toLowerCase() : '';

  let bestVol = null;
  let bestScoreSq = Infinity;
  let bestDistM = Infinity;

  for (let i = 0; i < _roofShelterVolumes.length; i++) {
    const v = _roofShelterVolumes[i];
    if (Math.abs(py - v.floorY) > 18.0) continue;
    const dx = v.shelterStandX - px;
    const dz = v.shelterStandZ - pz;
    const distSq = dx * dx + dz * dz;
    if (distSq > maxRSq) continue;
    const kindWeight = preferredKind && v.kind.includes(preferredKind) ? 0.65 : 1.0;
    const scoreSq = distSq * kindWeight;
    if (scoreSq < bestScoreSq) {
      bestScoreSq = scoreSq;
      bestVol = v;
      bestDistM = Math.sqrt(distSq);
    }
  }

  if (!bestVol) return null;
  return {
    id: bestVol.id,
    sourceId: bestVol.sourceId,
    kind: bestVol.kind,
    nameZh: bestVol.nameZh,
    distanceM: Number(bestDistM.toFixed(2)),
    alreadyInside: _isWorldPointShelteredFast(px, py, pz, 0, 0, 0.9),
    targetPosition: {
      x: Number(bestVol.shelterStandX.toFixed(3)),
      y: Number(bestVol.shelterStandY.toFixed(3)),
      z: Number(bestVol.shelterStandZ.toFixed(3)),
    },
    roofY: bestVol.roofY,
    floorY: bestVol.floorY,
  };
}

export const findNearestPrecipitationShelterForNpc = findNearestRoofShelterVolume;

export const V19_SPECIALIZED_BUILDING_SHELTER_BLUEPRINTS_12 = Object.freeze({
  royal_bastion_prison_dungeon: Object.freeze({
    id: 'royal_bastion_prison_dungeon',
    nameZh: '王城铁栅治安牢狱遮蔽区',
    width: 15.0,
    depth: 15.0,
    height: 7.6,
    eavesOverhangM: 0.95,
    isCircular: false,
  }),
  grand_domed_auction_house: Object.freeze({
    id: 'grand_domed_auction_house',
    nameZh: '皇家八角穹顶大拍卖行遮蔽区',
    radius: 8.6,
    height: 11.4,
    eavesOverhangM: 1.25,
    isCircular: true,
  }),
  silk_brocade_fashion_boutique: Object.freeze({
    id: 'silk_brocade_fashion_boutique',
    nameZh: '锦绣绸缎成衣庄挑檐遮蔽区',
    width: 13.5,
    depth: 13.5,
    height: 6.8,
    eavesOverhangM: 1.65,
    isCircular: false,
  }),
  master_luthier_instrument_conservatory: Object.freeze({
    id: 'master_luthier_instrument_conservatory',
    nameZh: '天籁珍奇乐器坊遮蔽区',
    width: 12.5,
    depth: 12.5,
    height: 6.5,
    eavesOverhangM: 1.30,
    isCircular: false,
  }),
  grand_three_story_banquet_restaurant: Object.freeze({
    id: 'grand_three_story_banquet_restaurant',
    nameZh: '三层飞檐迎宾大酒楼与回廊遮蔽区',
    width: 15.2,
    depth: 15.2,
    height: 12.0,
    eavesOverhangM: 1.85,
    isCircular: false,
  }),
  weapon_and_armory_guild_shop: Object.freeze({
    id: 'weapon_and_armory_guild_shop',
    nameZh: '百兵铁匠甲胄行遮蔽区',
    width: 13.5,
    depth: 13.5,
    height: 6.4,
    eavesOverhangM: 1.40,
    isCircular: false,
  }),
  timber_stone_building_material_yard: Object.freeze({
    id: 'timber_stone_building_material_yard',
    nameZh: '木石砖瓦建材行遮蔽区',
    width: 14.5,
    depth: 14.5,
    height: 6.0,
    eavesOverhangM: 1.35,
    isCircular: false,
  }),
  blooming_florist_and_herb_garden_shop: Object.freeze({
    id: 'blooming_florist_and_herb_garden_shop',
    nameZh: '芬芳鲜花与花艺染料铺遮蔽区',
    width: 12.5,
    depth: 12.5,
    height: 5.8,
    eavesOverhangM: 1.20,
    isCircular: false,
  }),
  companion_pet_and_feed_emporium: Object.freeze({
    id: 'companion_pet_and_feed_emporium',
    nameZh: '百兽萌宠与宠粮铺遮蔽区',
    width: 13.5,
    depth: 13.5,
    height: 5.8,
    eavesOverhangM: 1.25,
    isCircular: false,
  }),
  artisan_furniture_carpentry_hall: Object.freeze({
    id: 'artisan_furniture_carpentry_hall',
    nameZh: '巧匠木器家具行遮蔽区',
    width: 14.0,
    depth: 14.0,
    height: 6.2,
    eavesOverhangM: 1.35,
    isCircular: false,
  }),
  regional_coaching_post_and_stables: Object.freeze({
    id: 'regional_coaching_post_and_stables',
    nameZh: '四方官道车马大驿站门洞与马厩遮蔽区',
    width: 15.6,
    depth: 15.6,
    height: 6.6,
    eavesOverhangM: 1.60,
    isCircular: false,
  }),
  rustic_village_barter_stall_and_well: Object.freeze({
    id: 'rustic_village_barter_stall_and_well',
    nameZh: '村口木棚小杂货摊遮蔽区',
    width: 8.6,
    depth: 6.6,
    height: 3.9,
    eavesOverhangM: 0.90,
    isCircular: false,
  }),
});

export const V19_MARITIME_SHIP_CABIN_SHELTER_PROFILES = Object.freeze({
  twin_mast_armed_caravel: Object.freeze({
    vesselClassId: 'twin_mast_armed_caravel',
    nameZh: '双桅远洋大帆船船尾舱室遮蔽区',
    sternOffsetM: -5.2,
    cabinWidthM: 4.8,
    cabinLengthM: 5.8,
    deckElevationM: 0.45,
    cabinCeilingHeightM: 3.6,
    eavesOverhangM: 0.35,
  }),
  dwarven_steam_paddle_barge: Object.freeze({
    vesselClassId: 'dwarven_steam_paddle_barge',
    nameZh: '矮人铁甲明轮蒸汽船船尾舵舱遮蔽区',
    sternOffsetM: -5.4,
    cabinWidthM: 5.8,
    cabinLengthM: 6.6,
    deckElevationM: 0.45,
    cabinCeilingHeightM: 3.9,
    eavesOverhangM: 0.40,
  }),
  royal_three_mast_galleon: Object.freeze({
    vesselClassId: 'royal_three_mast_galleon',
    nameZh: '皇家三桅盖伦旗舰尾楼大船舱遮蔽区',
    sternOffsetM: -6.8,
    cabinWidthM: 6.2,
    cabinLengthM: 7.4,
    deckElevationM: 0.50,
    cabinCeilingHeightM: 4.4,
    eavesOverhangM: 0.45,
  }),
  lateen_merchant_cutter: Object.freeze({
    vesselClassId: 'lateen_merchant_cutter',
    nameZh: '单桅轻快商船后舱遮蔽区',
    sternOffsetM: -3.2,
    cabinWidthM: 3.1,
    cabinLengthM: 3.8,
    deckElevationM: 0.35,
    cabinCeilingHeightM: 2.9,
    eavesOverhangM: 0.25,
  }),
});

export function registerV19SpecializedAndMaritimeShelters(payload = {}, options = {}) {
  const sourceId = String(options.sourceId || 'v19_specialized_and_maritime');
  const volumesToRegister = [];
  const summary = {
    specializedCount: 0,
    renovatedShopfrontCount: 0,
    ramshackleShantyCount: 0,
    maritimeShipCabinCount: 0,
    rentalInspectionRecords: [],
    shipCabinRecords: [],
  };

  const rawBuildings = [];
  if (Array.isArray(payload.specializedBuildings)) {
    rawBuildings.push(...payload.specializedBuildings);
  }
  if (Array.isArray(payload.settlements)) {
    for (const s of payload.settlements) {
      if (Array.isArray(s?.specializedBuildings)) rawBuildings.push(...s.specializedBuildings);
      if (Array.isArray(s?.buildings)) {
        for (const b of s.buildings) {
          if (V19_SPECIALIZED_BUILDING_SHELTER_BLUEPRINTS_12[b?.archetypeId || b?.buildingType || b?.type]) {
            rawBuildings.push(b);
          }
        }
      }
    }
  }

  for (let i = 0; i < rawBuildings.length; i++) {
    const b = rawBuildings[i];
    if (!b || typeof b !== 'object') continue;
    const archKey = String(b.archetypeId || b.buildingType || b.type || 'grand_three_story_banquet_restaurant');
    const bp =
      V19_SPECIALIZED_BUILDING_SHELTER_BLUEPRINTS_12[archKey] ||
      V19_SPECIALIZED_BUILDING_SHELTER_BLUEPRINTS_12.grand_three_story_banquet_restaurant;
    const pos = b.position || b.worldPos || b.center || b;
    const bx = Number(pos.x ?? 0) || 0;
    const by = Number(b.floorY ?? pos.y ?? 0) || 0;
    const bz = Number(pos.z ?? 0) || 0;
    const yaw = Number(b.yaw ?? b.rotationY ?? 0) || 0;
    const id = String(b.id || `spec_${archKey}_${i + 1}`);

    if (bp.isCircular || b.isCircular) {
      volumesToRegister.push({
        id,
        sourceId,
        kind: 'specialized_civic_dome',
        nameZh: b.nameZh || bp.nameZh,
        center: { x: bx, y: by + (Number(b.height || bp.height) * 0.5), z: bz },
        floorY: by,
        roofY: by + Number(b.height || bp.height),
        radius: Number(b.radius || bp.radius || 8.6),
        eavesOverhangM: Number(b.eavesOverhangM ?? bp.eavesOverhangM ?? 1.2),
        openSides: false,
      });
    } else {
      volumesToRegister.push({
        id,
        sourceId,
        kind: 'specialized_civic_interior_and_eaves',
        nameZh: b.nameZh || bp.nameZh,
        center: { x: bx, y: by + (Number(b.height || bp.height) * 0.5), z: bz },
        floorY: by,
        roofY: by + Number(b.height || bp.height),
        width: Number(b.width ?? b.footprint ?? bp.width),
        depth: Number(b.depth ?? b.footprint ?? bp.depth),
        eavesOverhangM: Number(b.eavesOverhangM ?? bp.eavesOverhangM ?? 1.35),
        yaw,
        openSides: false,
      });
    }
    summary.specializedCount++;
  }

  const rawRentals = [];
  if (Array.isArray(payload.leasedPremises)) rawRentals.push(...payload.leasedPremises);
  if (Array.isArray(payload.rentalHouses)) rawRentals.push(...payload.rentalHouses);
  if (payload.premisesManager?.interiorBuilders instanceof Map) {
    for (const builder of payload.premisesManager.interiorBuilders.values()) {
      rawRentals.push(builder);
    }
  }

  for (let i = 0; i < rawRentals.length; i++) {
    const item = rawRentals[i];
    if (!item || typeof item !== 'object') continue;
    const rsv = item.rainShelterVolume || item;
    const state = String(
      item.structuralState ||
        rsv.structuralState ||
        (item.isRenovated === false ? 'ramshackle_shanty' : 'weatherproof_tiled_shopfront')
    );
    const isRenovated = state === 'weatherproof_tiled_shopfront';

    let cx = 0;
    let cz = 0;
    let floorY = 0;
    let widthM = Number(item.widthM ?? item.width ?? 6.8) || 6.8;
    let depthM = Number(item.depthM ?? item.depth ?? 5.6) || 5.6;
    let heightM = Number(item.ceilingHeightM ?? item.height ?? 3.8) || 3.8;

    if (
      Number.isFinite(Number(rsv.minX)) &&
      Number.isFinite(Number(rsv.maxX)) &&
      Number.isFinite(Number(rsv.minZ)) &&
      Number.isFinite(Number(rsv.maxZ))
    ) {
      widthM = Math.abs(Number(rsv.maxX) - Number(rsv.minX));
      depthM = Math.abs(Number(rsv.maxZ) - Number(rsv.minZ));
      cx = (Number(rsv.minX) + Number(rsv.maxX)) * 0.5;
      cz = (Number(rsv.minZ) + Number(rsv.maxZ)) * 0.5;
      floorY = Number(rsv.minY ?? rsv.floorY ?? 0) || 0;
      if (Number.isFinite(Number(rsv.maxY))) {
        heightM = Math.max(2.6, Number(rsv.maxY) - floorY);
      }
    } else if (item.worldOrigin) {
      cx = Number(item.worldOrigin.x || 0) + widthM * 0.5;
      cz = Number(item.worldOrigin.z || 0) + depthM * 0.5;
      floorY = Number(item.worldOrigin.y || 0);
    } else {
      const p = item.position || item.worldPos || item.center || item;
      cx = Number(p.x ?? 0) || 0;
      floorY = Number(item.floorY ?? p.y ?? 0) || 0;
      cz = Number(p.z ?? 0) || 0;
    }

    const yaw = Number(item.yaw ?? item.rotationY ?? 0) || 0;
    const premId = String(item.premisesId || item.id || rsv.premisesId || `rental_premises_${i + 1}`);
    const volId = `v19_rental_${premId}`;

    const defaultShantyHoles = [
      { localX: -widthM * 0.16, localZ: -depthM * 0.12, radiusM: 0.58 },
      { localX: widthM * 0.20, localZ: depthM * 0.14, radiusM: 0.52 },
    ];
    const leakHoles = isRenovated
      ? []
      : Array.isArray(item.leakHoles) && item.leakHoles.length > 0
        ? item.leakHoles
        : defaultShantyHoles;

    volumesToRegister.push({
      id: volId,
      sourceId,
      kind: isRenovated ? 'weatherproof_tiled_shopfront' : 'ramshackle_shanty',
      structuralState: state,
      nameZh: item.nameZh || (isRenovated ? '翻新青瓦防雨商铺遮蔽区' : '未修缮破洞茅草屋半遮蔽区'),
      center: { x: cx, y: floorY + heightM * 0.5, z: cz },
      floorY,
      roofY: floorY + heightM,
      width: widthM,
      depth: depthM,
      eavesOverhangM: isRenovated ? Number(item.eavesOverhangM ?? 1.15) : 0.15,
      yaw,
      leakHoles,
      openSides: false,
    });

    if (isRenovated) summary.renovatedShopfrontCount++;
    else summary.ramshackleShantyCount++;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const toWorld = (lx, lz) => ({
      x: Number((cx + lx * cosY - lz * sinY).toFixed(3)),
      y: Number((floorY + 1.2).toFixed(3)),
      z: Number((cz + lx * sinY + lz * cosY).toFixed(3)),
    });

    summary.rentalInspectionRecords.push({
      id: volId,
      premisesId: premId,
      structuralState: state,
      isWeatherproof100Pct: isRenovated,
      leakSamplePoints: leakHoles.map((h) => toWorld(Number(h.localX ?? 0), Number(h.localZ ?? 0))),
      drySamplePoints: [
        toWorld(0, 0),
        toWorld(-widthM * 0.36, depthM * 0.30),
        toWorld(widthM * 0.34, -depthM * 0.30),
      ],
    });
  }

  const rawShips = [];
  if (Array.isArray(payload.maritimeVessels)) rawShips.push(...payload.maritimeVessels);
  if (Array.isArray(payload.ships)) rawShips.push(...payload.ships);
  if (payload.maritimeDirector?.activeVessel) rawShips.push(payload.maritimeDirector.activeVessel);
  if (payload.maritimeDirector?.mooredVessels instanceof Map) {
    for (const v of payload.maritimeDirector.mooredVessels.values()) {
      if (!rawShips.includes(v)) rawShips.push(v);
    }
  } else if (Array.isArray(payload.maritimeDirector?.mooredVessels)) {
    for (const v of payload.maritimeDirector.mooredVessels) {
      if (!rawShips.includes(v)) rawShips.push(v);
    }
  }

  for (let i = 0; i < rawShips.length; i++) {
    const ship = rawShips[i];
    if (!ship || typeof ship !== 'object') continue;
    const clsId = String(ship.vesselClassId || ship.archetypeId || ship.vesselId || ship.id || ship.vesselClass || 'twin_mast_armed_caravel');
    if (clsId === 'coastal_wooden_skiff' || clsId === 'skiff') continue;
    const prof =
      V19_MARITIME_SHIP_CABIN_SHELTER_PROFILES[clsId] ||
      (clsId.includes('steam')
        ? V19_MARITIME_SHIP_CABIN_SHELTER_PROFILES.dwarven_steam_paddle_barge
        : V19_MARITIME_SHIP_CABIN_SHELTER_PROFILES.twin_mast_armed_caravel);

    const pos = ship.position || ship;
    const sx = Number(pos.x ?? 0) || 0;
    const sy = Number(pos.y ?? 0) || 0;
    const sz = Number(pos.z ?? 0) || 0;
    const headingYaw = Number(ship.headingRad ?? ship.yaw ?? ship.rotationY ?? 0) || 0;

    const sternOffset = Number(ship.sternOffsetM ?? prof.sternOffsetM);
    const cabinCx = sx + Math.sin(headingYaw) * sternOffset;
    const cabinCz = sz + Math.cos(headingYaw) * sternOffset;
    const cabinFloorY = sy + Number(ship.deckElevationM ?? prof.deckElevationM);
    const cabinRoofY = cabinFloorY + Number(ship.cabinCeilingHeightM ?? prof.cabinCeilingHeightM);
    const shipId = String(ship.id || ship.instanceId || `ship_${clsId}_${i + 1}`);
    const volId = `v19_ship_cabin_${shipId}`;

    volumesToRegister.push({
      id: volId,
      sourceId,
      kind: 'maritime_ship_stern_cabin',
      nameZh: ship.nameZh ? `${ship.nameZh}船尾舱室` : prof.nameZh,
      center: { x: cabinCx, y: (cabinFloorY + cabinRoofY) * 0.5, z: cabinCz },
      floorY: cabinFloorY,
      roofY: cabinRoofY,
      width: Number(ship.cabinWidthM ?? prof.cabinWidthM),
      depth: Number(ship.cabinLengthM ?? prof.cabinLengthM),
      eavesOverhangM: Number(ship.eavesOverhangM ?? prof.eavesOverhangM),
      yaw: headingYaw,
      openSides: false,
    });
    summary.maritimeShipCabinCount++;
    summary.shipCabinRecords.push({
      id: volId,
      vesselId: shipId,
      vesselClassId: clsId,
      cabinCenter: {
        x: Number(cabinCx.toFixed(3)),
        y: Number((cabinFloorY + 1.2).toFixed(3)),
        z: Number(cabinCz.toFixed(3)),
      },
      yaw: headingYaw,
    });
  }

  const regRes = registerRoofShelterVolumes(volumesToRegister, {
    ...options,
    sourceId,
  });

  return {
    ...regRes,
    ...summary,
  };
}

export function updateMaritimeShipCabinShelterPose(vesselId, shipPose = {}) {
  return registerV19SpecializedAndMaritimeShelters(
    {
      maritimeVessels: [{ id: vesselId, ...shipPose }],
    },
    { replaceSource: false }
  );
}

export function getRoofShelterRegistrySnapshot() {
  return {
    totalVolumes: _roofShelterVolumes.length,
    gridCellSizeM: SHELTER_GRID_CELL_SIZE_M,
    gridBuckets: _roofShelterSpatialGrid.size,
    version: _roofShelterVersion,
    volumes: _roofShelterVolumes.map((v) => ({
      id: v.id,
      sourceId: v.sourceId,
      kind: v.kind,
      nameZh: v.nameZh,
      cx: Number(v.cx.toFixed(2)),
      cz: Number(v.cz.toFixed(2)),
      hx: Number(v.hx.toFixed(2)),
      hz: Number(v.hz.toFixed(2)),
      floorY: Number(v.floorY.toFixed(2)),
      roofY: Number(v.roofY.toFixed(2)),
    })),
  };
}

const CURTAIN_FEATURE_ID = 'volumetric_curtain_shader_tier';
const CURTAIN_FEATURE_TARGET = 'VolumetricWeatherCurtainRenderer3D';
const CURTAIN_LEGACY_PROGRAM_KEY = 'cinder-crown-v18-volumetric-weather-curtain';
const CURTAIN_MATERIAL_ROLE = 'volumetric_curtain';
const CURTAIN_MAX_CACHED_VARIANTS = 3;
const CURTAIN_FLOAT32_MAX = 3.4e38;
const CURTAIN_UNIT_EPSILON = 1e-4;
const CURTAIN_EMPTY_ARRAY = Object.freeze([]);

const CURTAIN_DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CURTAIN_INPUT_KEYS = new Set([
  'permitted',
  'tick',
  'seconds',
  'tier',
  'requestedTier',
  'tierLevel',
  'tierClamped',
  'rain01',
  'shelter01',
  'sheltered',
  'wind',
  'reason',
]);
const CURTAIN_WIND_KEYS = new Set([
  'space',
  'x',
  'z',
  'speedMps',
  'direction',
  'calm',
  'clamped',
]);
const CURTAIN_WIND_DIR_KEYS = new Set(['x', 'z']);
const CURTAIN_DISALLOWED_REASONS = new Set([
  'disabled_by_option',
  'context_lost',
  'instance_budget_scaling_only',
  'missing_capability',
  'sheltered_sky_frame',
]);
const CURTAIN_TIER_ORDER = Object.freeze([
  SHADER_QUALITY_TIERS.LOW,
  SHADER_QUALITY_TIERS.MEDIUM,
  SHADER_QUALITY_TIERS.HIGH,
]);
const CURTAIN_ALL_OPTIONAL_MACROS = Object.freeze([
  'CURTAIN_DIRECTIONAL_LIGHTING',
  'CURTAIN_AERIAL_VEIL',
  'CURTAIN_FORWARD_MIE',
  'CURTAIN_HIGH_DETAIL_SILHOUETTE',
  'CURTAIN_SECONDARY_SWIRL',
]);

const CURTAIN_TIER_SPECS = Object.freeze({
  [SHADER_QUALITY_TIERS.LOW]: Object.freeze({
    tier: SHADER_QUALITY_TIERS.LOW,
    level: SHADER_QUALITY_PRESETS.LOW.level,
    sampleLayers: 1,
    extraDefines: Object.freeze({}),
    uniformNames: Object.freeze([
      'uParticleDaylight',
      'uParticleLightning',
      'uCurtainRain01',
    ]),
  }),
  [SHADER_QUALITY_TIERS.MEDIUM]: Object.freeze({
    tier: SHADER_QUALITY_TIERS.MEDIUM,
    level: SHADER_QUALITY_PRESETS.MEDIUM.level,
    sampleLayers: 2,
    extraDefines: Object.freeze({
      CURTAIN_DIRECTIONAL_LIGHTING: 1,
      CURTAIN_AERIAL_VEIL: 1,
    }),
    uniformNames: Object.freeze([
      'uParticleSunDir',
      'uParticleSunColor',
      'uParticleSkyShadowColor',
      'uParticleHorizonHazeColor',
      'uParticleDaylight',
      'uParticleLightning',
      'uCurtainRain01',
    ]),
  }),
  [SHADER_QUALITY_TIERS.HIGH]: Object.freeze({
    tier: SHADER_QUALITY_TIERS.HIGH,
    level: SHADER_QUALITY_PRESETS.HIGH.level,
    sampleLayers: 3,
    extraDefines: Object.freeze({
      CURTAIN_DIRECTIONAL_LIGHTING: 1,
      CURTAIN_AERIAL_VEIL: 1,
      CURTAIN_FORWARD_MIE: 1,
      CURTAIN_HIGH_DETAIL_SILHOUETTE: 1,
      CURTAIN_SECONDARY_SWIRL: 1,
    }),
    uniformNames: Object.freeze([
      'uParticleSunDir',
      'uParticleSunColor',
      'uParticleSkyShadowColor',
      'uParticleHorizonHazeColor',
      'uParticleDaylight',
      'uParticleLightning',
      'uCurtainRain01',
    ]),
  }),
});

const CURTAIN_LEGACY_UNIFORM_NAMES = Object.freeze([
  'uParticleSunDir',
  'uParticleSunColor',
  'uParticleSkyShadowColor',
  'uParticleHorizonHazeColor',
  'uParticleDaylight',
  'uParticleLightning',
]);

const CURTAIN_LEGACY_VERTEX_COMMON = `#include <common>
attribute float aParticleStyle;
varying float vParticleStyle;
varying vec3 vUnitPos;
varying vec3 vParticleWorldPos;
varying vec3 vParticleWorldNormal;
varying float vParticleCamDist;`;

const CURTAIN_LEGACY_VERTEX_BEGIN = `#include <begin_vertex>
vParticleStyle = aParticleStyle;
vUnitPos = position;
vec4 pInstLocal = vec4( transformed, 1.0 );
vec3 pInstNorm = normal;
#ifdef USE_INSTANCING
  pInstLocal = instanceMatrix * pInstLocal;
  pInstNorm = mat3( instanceMatrix ) * pInstNorm;
#endif
vec4 pWorld4 = modelMatrix * pInstLocal;
vParticleWorldPos = pWorld4.xyz;
vParticleWorldNormal = normalize( mat3( modelMatrix ) * pInstNorm + vec3( 1e-6 ) );
vParticleCamDist = length( cameraPosition - pWorld4.xyz );`;

const CURTAIN_LEGACY_FRAGMENT_COMMON = `#include <common>
uniform vec3 uParticleSunDir;
uniform vec3 uParticleSunColor;
uniform vec3 uParticleSkyShadowColor;
uniform vec3 uParticleHorizonHazeColor;
uniform float uParticleDaylight;
uniform float uParticleLightning;
varying float vParticleStyle;
varying vec3 vUnitPos;
varying vec3 vParticleWorldPos;
varying vec3 vParticleWorldNormal;
varying float vParticleCamDist;`;

const CURTAIN_LEGACY_FRAGMENT_COLOR = `#include <color_fragment>
vec3 pSunDir = normalize( uParticleSunDir + vec3( 1e-6 ) );
vec3 pViewRay = normalize( vParticleWorldPos - cameraPosition + vec3( 1e-6 ) );
vec3 pNorm = normalize( vParticleWorldNormal + vec3( 1e-6 ) );
float pNdotL = dot( pNorm, pSunDir );
float pForwardMie = pow( clamp( dot( pViewRay, pSunDir ), 0.0, 1.0 ), 4.2 );
float pNearComfortFade = smoothstep( 0.85, 2.55, vParticleCamDist );
float pOuterAerialVeil = smoothstep( 18.0, 35.5, vParticleCamDist );

if ( abs( vParticleStyle - 1.0 ) < 0.35 ) {
  float fx = 1.0 - smoothstep( 0.0, 0.5, abs( vUnitPos.x ) );
  float fy = 1.0 - smoothstep( 0.0, 0.5, abs( vUnitPos.y ) );
  float fz = 1.0 - smoothstep( 0.0, 0.5, abs( vUnitPos.z ) );
  float softBeam = pow( clamp( min( fx, fz ) * fy * 1.25, 0.0, 1.0 ), 1.45 );
  if ( softBeam < 0.015 ) discard;
  diffuseColor.a *= softBeam * mix( 0.55, 1.0, pNearComfortFade );
} else if ( abs( vParticleStyle - 2.0 ) < 0.35 ) {
  float rad = length( vUnitPos.xz ) * 2.0;
  float ring = smoothstep( 0.54, 0.74, rad ) * ( 1.0 - smoothstep( 0.82, 1.0, rad ) );
  if ( ring < 0.03 ) discard;
  vec3 splashRim = mix( uParticleSkyShadowColor * 0.85, uParticleSunColor * 1.08, 0.35 + 0.45 * pForwardMie );
  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * splashRim, 0.48 );
  diffuseColor.a *= ring * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.42 );
} else if ( abs( vParticleStyle - 3.0 ) < 0.35 ) {
  vec2 hexUv = abs( vUnitPos.y ) > 0.48
    ? vUnitPos.xz
    : ( abs( vUnitPos.x ) > 0.48 ? vUnitPos.zy : vUnitPos.xy );
  float rHex = length( hexUv ) * 2.0;
  float theta = atan( hexUv.y, hexUv.x );
  float star6 = 0.62 + 0.38 * cos( theta * 6.0 );
  float flake = 1.0 - smoothstep( star6 * 0.68, star6, rHex );
  if ( flake < 0.04 ) discard;
  float crystalSunFace = smoothstep( -0.25, 0.55, abs( pNdotL ) );
  vec3 coldCrystalShadow = diffuseColor.rgb * mix( vec3( 0.52, 0.68, 0.90 ), uParticleSkyShadowColor * 1.15, 0.45 );
  vec3 litCrystalKey = diffuseColor.rgb * mix( vec3( 0.96, 1.0, 1.06 ), uParticleSunColor * 1.12, 0.38 );
  vec3 crystalCol = mix( coldCrystalShadow, litCrystalKey, crystalSunFace );
  crystalCol += uParticleSunColor * ( pForwardMie * ( 0.14 + 0.18 * uParticleDaylight ) * ( 1.0 - rHex * 0.4 ) );
  crystalCol = mix( crystalCol, uParticleHorizonHazeColor, pOuterAerialVeil * 0.52 );
  diffuseColor.rgb = crystalCol;
  diffuseColor.a *= flake * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.32 );
} else if ( abs( vParticleStyle - 4.0 ) < 0.35 ) {
  float streakFade = 1.0 - smoothstep( 0.16, 0.50, abs( vUnitPos.y ) );
  float cylCore = 1.0 - smoothstep( 0.0, 0.46, max( abs( vUnitPos.x ), abs( vUnitPos.z ) ) );
  vec3 rainShadowTint = diffuseColor.rgb * mix( vec3( 0.74, 0.88, 1.04 ), uParticleSkyShadowColor * 1.12, 0.30 );
  vec3 rainGlintTint = diffuseColor.rgb * ( vec3( 1.14, 1.22, 1.34 ) + uParticleSunColor * ( 0.38 * pForwardMie ) );
  vec3 streakCol = mix( rainShadowTint, rainGlintTint, clamp( cylCore * 0.65 + pForwardMie * 0.45 + uParticleLightning * 0.6, 0.0, 1.0 ) );
  diffuseColor.rgb = mix( streakCol, uParticleHorizonHazeColor, pOuterAerialVeil * 0.42 );
  diffuseColor.a *= ( 0.58 + 0.42 * streakFade ) * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.28 );
} else if ( abs( vParticleStyle - 5.0 ) < 0.35 ) {
  vec2 pUv = abs( vUnitPos.y ) > 0.46 ? vUnitPos.xz * 2.0 : vUnitPos.xy * 2.0;
  float py = pUv.y;
  float widthCurve = clamp( 0.86 - py * 0.20 - py * py * 0.46, 0.16, 0.94 );
  float cleftNotch = smoothstep( 0.28, 0.86, py ) * exp( -abs( pUv.x ) * 9.5 ) * 0.36;
  float petalDist = length( vec2( pUv.x / max( widthCurve, 0.12 ), py + cleftNotch ) );
  float petalMask = 1.0 - smoothstep( 0.80, 0.99, petalDist );
  if ( petalMask < 0.05 ) discard;
  float blushGrad = clamp( 0.50 + py * 0.50, 0.0, 1.0 );
  vec3 petalIvoryRim = diffuseColor.rgb * vec3( 1.24, 1.16, 1.20 );
  vec3 petalRoseCore = diffuseColor.rgb * vec3( 1.04, 0.74, 0.88 );
  vec3 petalBase = mix( petalIvoryRim, petalRoseCore, blushGrad * ( 1.0 - smoothstep( 0.52, 0.92, petalDist ) * 0.55 ) );
  float sunLitT = smoothstep( -0.35, 0.45, pNdotL );
  vec3 coolPetalShade = petalBase * mix( vec3( 0.68, 0.74, 0.92 ), uParticleSkyShadowColor * 1.16, 0.32 );
  vec3 warmPetalKey = petalBase * mix( vec3( 1.16, 1.08, 1.10 ), uParticleSunColor * 1.18, 0.32 );
  vec3 petalCol = mix( coolPetalShade, warmPetalKey, sunLitT );
  petalCol += petalBase * uParticleSunColor * ( pForwardMie * 0.38 * ( 0.45 + 0.55 * petalDist ) );
  diffuseColor.rgb = mix( petalCol, uParticleHorizonHazeColor, pOuterAerialVeil * 0.36 );
  diffuseColor.a *= petalMask * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.22 );
} else if ( abs( vParticleStyle - 6.0 ) < 0.35 ) {
  float r3 = length( vUnitPos ) * 2.0;
  float core = exp( -r3 * r3 * 8.5 );
  float halo = pow( clamp( 1.0 - r3, 0.0, 1.0 ), 1.85 );
  float glow = clamp( core * 0.74 + halo * 0.56, 0.0, 1.0 );
  if ( glow < 0.025 ) discard;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.38, 1.26, 0.88 ), core * 0.56 );
  diffuseColor.a *= glow * pNearComfortFade;
} else if ( abs( vParticleStyle - 7.0 ) < 0.35 ) {
  vec2 lUv = abs( vUnitPos.y ) > 0.46 ? vUnitPos.xz * 2.0 : vUnitPos.xy * 2.0;
  float rLeaf = length( lUv );
  float ang = atan( lUv.y, lUv.x );
  float lobes = 0.64 + 0.32 * abs( cos( ang * 2.5 ) ) * ( 0.65 + 0.35 * sin( ang ) );
  float leafMask = 1.0 - smoothstep( lobes * 0.78, lobes, rLeaf );
  if ( leafMask < 0.05 ) discard;
  float midrib = exp( -abs( lUv.x ) * 14.0 ) * ( 1.0 - smoothstep( 0.0, 0.85, rLeaf ) );
  vec3 leafAlbedo = diffuseColor.rgb * ( 0.90 + 0.18 * ( 1.0 - rLeaf ) + 0.14 * midrib );
  float leafSunT = smoothstep( -0.35, 0.45, pNdotL );
  vec3 leafCoolShade = leafAlbedo * mix( vec3( 0.46, 0.52, 0.70 ), uParticleSkyShadowColor, 0.35 );
  vec3 leafWarmKey = leafAlbedo * mix( vec3( 1.06, 0.98, 0.88 ), uParticleSunColor * 1.18, 0.42 );
  vec3 leafCol = mix( leafCoolShade, leafWarmKey, leafSunT );
  leafCol += leafAlbedo * uParticleSunColor * ( pForwardMie * 0.38 );
  diffuseColor.rgb = mix( leafCol, uParticleHorizonHazeColor, pOuterAerialVeil * 0.46 );
  diffuseColor.a *= leafMask * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.28 );
} else if ( abs( vParticleStyle - 8.0 ) < 0.35 ) {
  vec2 aUv = abs( vUnitPos.y ) > 0.45 ? vUnitPos.xz * 2.0 : vUnitPos.xy * 2.0;
  float rAsh = length( aUv );
  float aAng = atan( aUv.y, aUv.x );
  float ragged = 0.68 + 0.20 * cos( aAng * 3.0 + 0.7 ) + 0.12 * sin( aAng * 5.0 - 1.2 );
  float ashMask = 1.0 - smoothstep( ragged * 0.74, ragged, rAsh );
  if ( ashMask < 0.05 ) discard;
  float edgeChar = smoothstep( ragged * 0.48, ragged * 0.88, rAsh );
  vec3 sootCore = diffuseColor.rgb * ( 0.72 + 0.28 * smoothstep( -0.4, 0.6, pNdotL ) );
  vec3 emberEdge = uParticleSunColor * ( 0.14 + 0.22 * pForwardMie ) * edgeChar;
  vec3 ashCol = mix( sootCore + emberEdge, uParticleHorizonHazeColor * 0.68, pOuterAerialVeil * 0.44 );
  diffuseColor.rgb = ashCol;
  diffuseColor.a *= ashMask * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.24 );
} else if ( abs( vParticleStyle - 9.0 ) < 0.35 ) {
  vec3 ePos = vec3( vUnitPos.x * 2.2, vUnitPos.y * 1.7, vUnitPos.z * 2.2 );
  float rEmber = length( ePos );
  float hotCore = exp( -rEmber * rEmber * 7.2 );
  float emberAura = pow( clamp( 1.0 - rEmber, 0.0, 1.0 ), 1.9 );
  float sparkAlpha = clamp( hotCore * 0.82 + emberAura * 0.54, 0.0, 1.0 );
  if ( sparkAlpha < 0.03 ) discard;
  vec3 moltenCenter = vec3( 1.48, 0.46, 0.14 );
  diffuseColor.rgb = mix( diffuseColor.rgb, moltenCenter, hotCore * 0.68 );
  diffuseColor.a *= sparkAlpha * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.22 );
} else if ( abs( vParticleStyle - 10.0 ) < 0.35 ) {
  float radXZ = length( vUnitPos.xz ) * 2.0;
  float radY = abs( vUnitPos.y ) * 2.0;
  float sw = 0.5 + 0.5 * sin( vUnitPos.x * 7.5 + vUnitPos.z * 6.2 ) * cos( vUnitPos.z * 5.4 - vUnitPos.x * 4.8 );
  float mistEnvelope = pow( clamp( 1.0 - radXZ, 0.0, 1.0 ), 1.55 ) * pow( clamp( 1.0 - radY, 0.0, 1.0 ), 1.40 );
  float mistDensity = mistEnvelope * ( 0.68 + 0.44 * sw );
  if ( mistDensity < 0.02 ) discard;
  vec3 spectralRim = mix( diffuseColor.rgb, uParticleSunColor * vec3( 0.85, 0.96, 0.96 ), 0.22 + 0.24 * pForwardMie );
  vec3 mistCol = mix( spectralRim, uParticleHorizonHazeColor, pOuterAerialVeil * 0.54 );
  diffuseColor.rgb = mistCol;
  diffuseColor.a *= clamp( mistDensity * 0.78, 0.0, 0.82 ) * smoothstep( 0.95, 3.40, vParticleCamDist ) * ( 1.0 - pOuterAerialVeil * 0.35 );
} else if ( abs( vParticleStyle - 11.0 ) < 0.35 ) {
  // Isekai Ascending Bioluminescent Mana Aurora Spore: Crystalline Diamond Kernel + Soft Leyline Halo
  float rSpore = length( vUnitPos ) * 2.0;
  float diamond = 1.0 - clamp( ( abs( vUnitPos.x ) + abs( vUnitPos.y ) * 0.78 + abs( vUnitPos.z ) ) * 1.65, 0.0, 1.0 );
  float core = exp( -rSpore * rSpore * 7.6 );
  float aura = pow( clamp( 1.0 - rSpore, 0.0, 1.0 ), 1.65 );
  float manaAlpha = clamp( core * 0.80 + diamond * 0.42 + aura * 0.52, 0.0, 1.0 );
  if ( manaAlpha < 0.025 ) discard;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.35, 1.42, 1.38 ), core * 0.58 );
  diffuseColor.a *= manaAlpha * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.18 );
} else if ( abs( vParticleStyle - 12.0 ) < 0.35 ) {
  // Demon-Lord Eclipse Crimson Miasma Mote: Dark Abyssal Core + Blood-Copper Corona
  float rMiasma = length( vUnitPos ) * 2.0;
  float corona = smoothstep( 0.18, 0.62, rMiasma ) * ( 1.0 - smoothstep( 0.66, 1.0, rMiasma ) );
  float inner = exp( -rMiasma * rMiasma * 4.8 );
  float mAlpha = clamp( inner * 0.72 + corona * 0.68, 0.0, 0.92 );
  if ( mAlpha < 0.03 ) discard;
  vec3 crimsonRim = diffuseColor.rgb * vec3( 1.45, 0.42, 0.54 );
  diffuseColor.rgb = mix( diffuseColor.rgb * 0.38, crimsonRim, clamp( corona * 1.25, 0.0, 1.0 ) );
  diffuseColor.a *= mAlpha * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.25 );
}`;

const CURTAIN_VARIANT_VERTEX_COMMON = `#include <common>
attribute float aParticleStyle;
varying float vParticleStyle;
varying vec3 vUnitPos;
#ifdef CURTAIN_FORWARD_MIE
varying vec3 vParticleWorldPos;
#endif
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
varying vec3 vParticleWorldNormal;
#endif
varying float vParticleCamDist;`;

const CURTAIN_VARIANT_VERTEX_BEGIN = `#include <begin_vertex>
vParticleStyle = aParticleStyle;
vUnitPos = position;
vec4 pInstLocal = vec4( transformed, 1.0 );
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
vec3 pInstNorm = normal;
#endif
#ifdef USE_INSTANCING
  pInstLocal = instanceMatrix * pInstLocal;
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  pInstNorm = mat3( instanceMatrix ) * pInstNorm;
#endif
#endif
vec4 pWorld4 = modelMatrix * pInstLocal;
#ifdef CURTAIN_FORWARD_MIE
vParticleWorldPos = pWorld4.xyz;
#endif
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
vParticleWorldNormal = normalize( mat3( modelMatrix ) * pInstNorm + vec3( 1e-6 ) );
#endif
vParticleCamDist = length( cameraPosition - pWorld4.xyz );`;

const CURTAIN_VARIANT_FRAGMENT_COMMON = `#include <common>
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
uniform vec3 uParticleSunDir;
uniform vec3 uParticleSunColor;
uniform vec3 uParticleSkyShadowColor;
#endif
#ifdef CURTAIN_AERIAL_VEIL
uniform vec3 uParticleHorizonHazeColor;
#endif
uniform float uParticleDaylight;
uniform float uParticleLightning;
uniform float uCurtainRain01;
varying float vParticleStyle;
varying vec3 vUnitPos;
#ifdef CURTAIN_FORWARD_MIE
varying vec3 vParticleWorldPos;
#endif
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
varying vec3 vParticleWorldNormal;
#endif
varying float vParticleCamDist;`;

const CURTAIN_VARIANT_FRAGMENT_COLOR = `#include <color_fragment>
float pRainFactor = clamp( uCurtainRain01, 0.0, 1.0 );
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
vec3 pSunDir = normalize( uParticleSunDir + vec3( 1e-6 ) );
vec3 pNorm = normalize( vParticleWorldNormal + vec3( 1e-6 ) );
float pNdotL = dot( pNorm, pSunDir );
float pNearComfortFade = smoothstep( 0.85, 2.55, vParticleCamDist );
#else
float pNearComfortFade = clamp( ( vParticleCamDist - 0.85 ) * 0.5882353, 0.0, 1.0 );
float pLowDayTint = 0.86 + 0.14 * clamp( uParticleDaylight, 0.0, 1.2 );
#endif
#ifdef CURTAIN_FORWARD_MIE
vec3 pViewRay = normalize( vParticleWorldPos - cameraPosition + vec3( 1e-6 ) );
float pForwardMie = pow( clamp( dot( pViewRay, pSunDir ), 0.0, 1.0 ), 4.2 );
#endif
#ifdef CURTAIN_AERIAL_VEIL
float pOuterAerialVeil = smoothstep( 18.0, 35.5, vParticleCamDist );
#endif

if ( abs( vParticleStyle - 1.0 ) < 0.35 ) {
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float fx = 1.0 - smoothstep( 0.0, 0.5, abs( vUnitPos.x ) );
  float fy = 1.0 - smoothstep( 0.0, 0.5, abs( vUnitPos.y ) );
  float fz = 1.0 - smoothstep( 0.0, 0.5, abs( vUnitPos.z ) );
  float softBeam = pow( clamp( min( fx, fz ) * fy * 1.25, 0.0, 1.0 ), 1.45 );
#else
  float fBox = clamp( 1.0 - max( max( abs( vUnitPos.x ), abs( vUnitPos.y ) ), abs( vUnitPos.z ) ) * 2.0, 0.0, 1.0 );
  float softBeam = fBox * fBox;
#endif
  if ( softBeam < 0.015 ) discard;
  diffuseColor.a *= softBeam * mix( 0.55, 1.0, pNearComfortFade );
} else if ( abs( vParticleStyle - 2.0 ) < 0.35 ) {
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float rad = length( vUnitPos.xz ) * 2.0;
  float ring = smoothstep( 0.54, 0.74, rad ) * ( 1.0 - smoothstep( 0.82, 1.0, rad ) );
  if ( ring < 0.03 ) discard;
#ifdef CURTAIN_FORWARD_MIE
  float splashMie = 0.35 + 0.45 * pForwardMie;
#else
  float splashMie = 0.35;
#endif
  vec3 splashRim = mix( uParticleSkyShadowColor * 0.85, uParticleSunColor * 1.08, splashMie );
  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * splashRim, 0.48 );
  diffuseColor.a *= ring * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.42 );
#else
  float radSq = dot( vUnitPos.xz, vUnitPos.xz ) * 4.0;
  float ring = clamp( ( radSq - 0.29 ) * 3.8, 0.0, 1.0 ) * clamp( ( 1.0 - radSq ) * 3.2, 0.0, 1.0 );
  if ( ring < 0.03 ) discard;
  diffuseColor.a *= ring * pNearComfortFade;
#endif
} else if ( abs( vParticleStyle - 3.0 ) < 0.35 ) {
  vec2 hexUv = abs( vUnitPos.y ) > 0.48
    ? vUnitPos.xz
    : ( abs( vUnitPos.x ) > 0.48 ? vUnitPos.zy : vUnitPos.xy );
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float rHex = length( hexUv ) * 2.0;
  float theta = atan( hexUv.y, hexUv.x );
  float star6 = 0.62 + 0.38 * cos( theta * 6.0 );
  float flake = 1.0 - smoothstep( star6 * 0.68, star6, rHex );
  if ( flake < 0.04 ) discard;
  float crystalSunFace = smoothstep( -0.25, 0.55, abs( pNdotL ) );
  vec3 coldCrystalShadow = diffuseColor.rgb * mix( vec3( 0.52, 0.68, 0.90 ), uParticleSkyShadowColor * 1.15, 0.45 );
  vec3 litCrystalKey = diffuseColor.rgb * mix( vec3( 0.96, 1.0, 1.06 ), uParticleSunColor * 1.12, 0.38 );
  vec3 crystalCol = mix( coldCrystalShadow, litCrystalKey, crystalSunFace );
#ifdef CURTAIN_FORWARD_MIE
  crystalCol += uParticleSunColor * ( pForwardMie * ( 0.14 + 0.18 * uParticleDaylight ) * ( 1.0 - rHex * 0.4 ) );
#else
  crystalCol *= ( 0.92 + 0.10 * clamp( uParticleDaylight, 0.0, 1.2 ) );
#endif
  crystalCol = mix( crystalCol, uParticleHorizonHazeColor, pOuterAerialVeil * 0.52 );
  diffuseColor.rgb = crystalCol;
  diffuseColor.a *= flake * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.32 );
#else
  float rOct = max( max( abs( hexUv.x ), abs( hexUv.y ) ), ( abs( hexUv.x ) + abs( hexUv.y ) ) * 0.7071068 ) * 2.0;
  float flake = clamp( ( 0.92 - rOct ) * 3.5, 0.0, 1.0 );
  if ( flake < 0.04 ) discard;
  diffuseColor.rgb *= pLowDayTint;
  diffuseColor.a *= flake * pNearComfortFade;
#endif
} else if ( abs( vParticleStyle - 4.0 ) < 0.35 ) {
  float rainGlintScale = 0.78 + 0.22 * pRainFactor;
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float streakFade = 1.0 - smoothstep( 0.16, 0.50, abs( vUnitPos.y ) );
#ifdef CURTAIN_HIGH_DETAIL_SILHOUETTE
  float streakTap = 1.0 - smoothstep( 0.08, 0.50, abs( vUnitPos.y ) * 1.12 );
  streakFade = mix( streakFade, 0.5 * ( streakFade + streakTap ), 0.30 * pRainFactor );
#endif
  float cylCore = 1.0 - smoothstep( 0.0, 0.46, max( abs( vUnitPos.x ), abs( vUnitPos.z ) ) );
  vec3 rainShadowTint = diffuseColor.rgb * mix( vec3( 0.74, 0.88, 1.04 ), uParticleSkyShadowColor * 1.12, 0.30 );
#ifdef CURTAIN_FORWARD_MIE
  vec3 rainGlintTint = diffuseColor.rgb * ( vec3( 1.14, 1.22, 1.34 ) * rainGlintScale + uParticleSunColor * ( 0.38 * pForwardMie * rainGlintScale ) );
  float streakMix = clamp( cylCore * 0.65 + pForwardMie * 0.45 + uParticleLightning * 0.6, 0.0, 1.0 );
#else
  vec3 rainGlintTint = diffuseColor.rgb * ( vec3( 1.14, 1.22, 1.34 ) * rainGlintScale );
  float streakMix = clamp( cylCore * 0.65 + uParticleLightning * 0.6, 0.0, 1.0 );
#endif
  vec3 streakCol = mix( rainShadowTint, rainGlintTint, streakMix );
  diffuseColor.rgb = mix( streakCol, uParticleHorizonHazeColor, pOuterAerialVeil * 0.42 );
  diffuseColor.a *= ( 0.58 + 0.42 * streakFade ) * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.28 );
#else
  float streakFade = clamp( 1.0 - max( abs( vUnitPos.y ) - 0.16, 0.0 ) * 2.941176, 0.0, 1.0 );
  float cylCore = clamp( 1.0 - max( abs( vUnitPos.x ), abs( vUnitPos.z ) ) * 2.173913, 0.0, 1.0 );
  vec3 rainShadowTint = diffuseColor.rgb * vec3( 0.78, 0.90, 1.04 );
  vec3 rainGlintTint = diffuseColor.rgb * ( vec3( 1.12, 1.20, 1.32 ) * rainGlintScale );
  diffuseColor.rgb = mix( rainShadowTint, rainGlintTint, clamp( cylCore * 0.65 + uParticleLightning * 0.6, 0.0, 1.0 ) );
  diffuseColor.a *= ( 0.58 + 0.42 * streakFade ) * pNearComfortFade;
#endif
} else if ( abs( vParticleStyle - 5.0 ) < 0.35 ) {
  vec2 pUv = abs( vUnitPos.y ) > 0.46 ? vUnitPos.xz * 2.0 : vUnitPos.xy * 2.0;
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float py = pUv.y;
  float widthCurve = clamp( 0.86 - py * 0.20 - py * py * 0.46, 0.16, 0.94 );
#ifdef CURTAIN_HIGH_DETAIL_SILHOUETTE
  float cleftNotch = smoothstep( 0.28, 0.86, py ) * exp( -abs( pUv.x ) * 9.5 ) * 0.36;
  float petalDist = length( vec2( pUv.x / max( widthCurve, 0.12 ), py + cleftNotch ) );
#else
  float petalDist = length( vec2( pUv.x / max( widthCurve, 0.12 ), py ) );
#endif
  float petalMask = 1.0 - smoothstep( 0.80, 0.99, petalDist );
  if ( petalMask < 0.05 ) discard;
  float blushGrad = clamp( 0.50 + py * 0.50, 0.0, 1.0 );
  vec3 petalIvoryRim = diffuseColor.rgb * vec3( 1.24, 1.16, 1.20 );
  vec3 petalRoseCore = diffuseColor.rgb * vec3( 1.04, 0.74, 0.88 );
#ifdef CURTAIN_HIGH_DETAIL_SILHOUETTE
  vec3 petalBase = mix( petalIvoryRim, petalRoseCore, blushGrad * ( 1.0 - smoothstep( 0.52, 0.92, petalDist ) * 0.55 ) );
#else
  vec3 petalBase = mix( petalIvoryRim, petalRoseCore, blushGrad * 0.72 );
#endif
  float sunLitT = smoothstep( -0.35, 0.45, pNdotL );
  vec3 coolPetalShade = petalBase * mix( vec3( 0.68, 0.74, 0.92 ), uParticleSkyShadowColor * 1.16, 0.32 );
  vec3 warmPetalKey = petalBase * mix( vec3( 1.16, 1.08, 1.10 ), uParticleSunColor * 1.18, 0.32 );
  vec3 petalCol = mix( coolPetalShade, warmPetalKey, sunLitT );
#ifdef CURTAIN_FORWARD_MIE
  petalCol += petalBase * uParticleSunColor * ( pForwardMie * 0.38 * ( 0.45 + 0.55 * petalDist ) );
#endif
  diffuseColor.rgb = mix( petalCol, uParticleHorizonHazeColor, pOuterAerialVeil * 0.36 );
  diffuseColor.a *= petalMask * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.22 );
#else
  float petalMask = clamp( ( 0.92 - dot( pUv, pUv ) ) * 3.0, 0.0, 1.0 );
  if ( petalMask < 0.05 ) discard;
  diffuseColor.rgb *= pLowDayTint;
  diffuseColor.a *= petalMask * pNearComfortFade;
#endif
} else if ( abs( vParticleStyle - 6.0 ) < 0.35 ) {
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float r3 = length( vUnitPos ) * 2.0;
  float core = exp( -r3 * r3 * 8.5 );
  float halo = pow( clamp( 1.0 - r3, 0.0, 1.0 ), 1.85 );
  float glow = clamp( core * 0.74 + halo * 0.56, 0.0, 1.0 );
#else
  float r3Sq = dot( vUnitPos, vUnitPos ) * 4.0;
  float core = clamp( 1.0 - r3Sq * 2.4, 0.0, 1.0 );
  core *= core;
  float glow = clamp( core * 0.80 + clamp( 1.0 - r3Sq, 0.0, 1.0 ) * 0.36, 0.0, 1.0 );
#endif
  if ( glow < 0.025 ) discard;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.38, 1.26, 0.88 ), core * 0.56 );
  diffuseColor.a *= glow * pNearComfortFade;
} else if ( abs( vParticleStyle - 7.0 ) < 0.35 ) {
  vec2 lUv = abs( vUnitPos.y ) > 0.46 ? vUnitPos.xz * 2.0 : vUnitPos.xy * 2.0;
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float rLeaf = length( lUv );
  float ang = atan( lUv.y, lUv.x );
#ifdef CURTAIN_HIGH_DETAIL_SILHOUETTE
  float lobes = 0.64 + 0.32 * abs( cos( ang * 2.5 ) ) * ( 0.65 + 0.35 * sin( ang ) );
#else
  float lobes = 0.68 + 0.28 * abs( cos( ang * 2.5 ) );
#endif
  float leafMask = 1.0 - smoothstep( lobes * 0.78, lobes, rLeaf );
  if ( leafMask < 0.05 ) discard;
#ifdef CURTAIN_HIGH_DETAIL_SILHOUETTE
  float midrib = exp( -abs( lUv.x ) * 14.0 ) * ( 1.0 - smoothstep( 0.0, 0.85, rLeaf ) );
  vec3 leafAlbedo = diffuseColor.rgb * ( 0.90 + 0.18 * ( 1.0 - rLeaf ) + 0.14 * midrib );
#else
  vec3 leafAlbedo = diffuseColor.rgb * ( 0.92 + 0.16 * ( 1.0 - rLeaf ) );
#endif
  float leafSunT = smoothstep( -0.35, 0.45, pNdotL );
  vec3 leafCoolShade = leafAlbedo * mix( vec3( 0.46, 0.52, 0.70 ), uParticleSkyShadowColor, 0.35 );
  vec3 leafWarmKey = leafAlbedo * mix( vec3( 1.06, 0.98, 0.88 ), uParticleSunColor * 1.18, 0.42 );
  vec3 leafCol = mix( leafCoolShade, leafWarmKey, leafSunT );
#ifdef CURTAIN_FORWARD_MIE
  leafCol += leafAlbedo * uParticleSunColor * ( pForwardMie * 0.38 );
#endif
  diffuseColor.rgb = mix( leafCol, uParticleHorizonHazeColor, pOuterAerialVeil * 0.46 );
  diffuseColor.a *= leafMask * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.28 );
#else
  float leafMask = clamp( ( 0.88 - dot( lUv, lUv ) ) * 3.0, 0.0, 1.0 );
  if ( leafMask < 0.05 ) discard;
  diffuseColor.rgb *= pLowDayTint;
  diffuseColor.a *= leafMask * pNearComfortFade;
#endif
} else if ( abs( vParticleStyle - 8.0 ) < 0.35 ) {
  vec2 aUv = abs( vUnitPos.y ) > 0.45 ? vUnitPos.xz * 2.0 : vUnitPos.xy * 2.0;
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float rAsh = length( aUv );
  float aAng = atan( aUv.y, aUv.x );
#ifdef CURTAIN_HIGH_DETAIL_SILHOUETTE
  float ragged = 0.68 + 0.20 * cos( aAng * 3.0 + 0.7 ) + 0.12 * sin( aAng * 5.0 - 1.2 );
#else
  float ragged = 0.70 + 0.22 * cos( aAng * 3.0 + 0.7 );
#endif
  float ashMask = 1.0 - smoothstep( ragged * 0.74, ragged, rAsh );
  if ( ashMask < 0.05 ) discard;
  vec3 sootCore = diffuseColor.rgb * ( 0.72 + 0.28 * smoothstep( -0.4, 0.6, pNdotL ) );
#ifdef CURTAIN_FORWARD_MIE
  float edgeChar = smoothstep( ragged * 0.48, ragged * 0.88, rAsh );
  vec3 emberEdge = uParticleSunColor * ( 0.14 + 0.22 * pForwardMie ) * edgeChar;
  vec3 ashCol = mix( sootCore + emberEdge, uParticleHorizonHazeColor * 0.68, pOuterAerialVeil * 0.44 );
#else
  vec3 ashCol = mix( sootCore, uParticleHorizonHazeColor * 0.68, pOuterAerialVeil * 0.44 );
#endif
  diffuseColor.rgb = ashCol;
  diffuseColor.a *= ashMask * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.24 );
#else
  float ashMask = clamp( ( 0.82 - dot( aUv, aUv ) ) * 3.2, 0.0, 1.0 );
  if ( ashMask < 0.05 ) discard;
  diffuseColor.rgb *= pLowDayTint;
  diffuseColor.a *= ashMask * pNearComfortFade;
#endif
} else if ( abs( vParticleStyle - 9.0 ) < 0.35 ) {
  vec3 ePos = vec3( vUnitPos.x * 2.2, vUnitPos.y * 1.7, vUnitPos.z * 2.2 );
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float rEmber = length( ePos );
  float hotCore = exp( -rEmber * rEmber * 7.2 );
  float emberAura = pow( clamp( 1.0 - rEmber, 0.0, 1.0 ), 1.9 );
  float sparkAlpha = clamp( hotCore * 0.82 + emberAura * 0.54, 0.0, 1.0 );
  if ( sparkAlpha < 0.03 ) discard;
  vec3 moltenCenter = vec3( 1.48, 0.46, 0.14 );
  diffuseColor.rgb = mix( diffuseColor.rgb, moltenCenter, hotCore * 0.68 );
  diffuseColor.a *= sparkAlpha * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.22 );
#else
  float rESq = dot( ePos, ePos );
  float hotCore = clamp( 1.0 - rESq * 2.2, 0.0, 1.0 );
  hotCore *= hotCore;
  float sparkAlpha = clamp( hotCore * 0.82 + clamp( 1.0 - rESq, 0.0, 1.0 ) * 0.42, 0.0, 1.0 );
  if ( sparkAlpha < 0.03 ) discard;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.48, 0.46, 0.14 ), hotCore * 0.68 );
  diffuseColor.a *= sparkAlpha * pNearComfortFade;
#endif
} else if ( abs( vParticleStyle - 10.0 ) < 0.35 ) {
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float radXZ = length( vUnitPos.xz ) * 2.0;
  float radY = abs( vUnitPos.y ) * 2.0;
  float mistEnvelope = pow( clamp( 1.0 - radXZ, 0.0, 1.0 ), 1.55 ) * pow( clamp( 1.0 - radY, 0.0, 1.0 ), 1.40 );
#ifdef CURTAIN_SECONDARY_SWIRL
  float sw = 0.5 + 0.5 * sin( vUnitPos.x * 7.5 + vUnitPos.z * 6.2 ) * cos( vUnitPos.z * 5.4 - vUnitPos.x * 4.8 );
  float mistDensity = mistEnvelope * ( 0.68 + 0.44 * sw );
#else
  float mistDensity = mistEnvelope * 0.90;
#endif
  if ( mistDensity < 0.02 ) discard;
#ifdef CURTAIN_FORWARD_MIE
  vec3 spectralRim = mix( diffuseColor.rgb, uParticleSunColor * vec3( 0.85, 0.96, 0.96 ), 0.22 + 0.24 * pForwardMie );
#else
  vec3 spectralRim = mix( diffuseColor.rgb, uParticleSunColor * vec3( 0.85, 0.96, 0.96 ), 0.22 );
#endif
  vec3 mistCol = mix( spectralRim, uParticleHorizonHazeColor, pOuterAerialVeil * 0.54 );
  diffuseColor.rgb = mistCol;
  diffuseColor.a *= clamp( mistDensity * 0.78, 0.0, 0.82 ) * smoothstep( 0.95, 3.40, vParticleCamDist ) * ( 1.0 - pOuterAerialVeil * 0.35 );
#else
  float mXZ = clamp( 1.0 - dot( vUnitPos.xz, vUnitPos.xz ) * 4.0, 0.0, 1.0 );
  float mY = clamp( 1.0 - abs( vUnitPos.y ) * 2.0, 0.0, 1.0 );
  float mistDensity = mXZ * mY * mY;
  if ( mistDensity < 0.02 ) discard;
  diffuseColor.rgb *= pLowDayTint;
  diffuseColor.a *= clamp( mistDensity * 0.78, 0.0, 0.82 ) * pNearComfortFade;
#endif
} else if ( abs( vParticleStyle - 11.0 ) < 0.35 ) {
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float rSpore = length( vUnitPos ) * 2.0;
  float core = exp( -rSpore * rSpore * 7.6 );
  float aura = pow( clamp( 1.0 - rSpore, 0.0, 1.0 ), 1.65 );
#ifdef CURTAIN_HIGH_DETAIL_SILHOUETTE
  float diamond = 1.0 - clamp( ( abs( vUnitPos.x ) + abs( vUnitPos.y ) * 0.78 + abs( vUnitPos.z ) ) * 1.65, 0.0, 1.0 );
  float manaAlpha = clamp( core * 0.80 + diamond * 0.42 + aura * 0.52, 0.0, 1.0 );
#else
  float manaAlpha = clamp( core * 0.80 + aura * 0.52, 0.0, 1.0 );
#endif
  if ( manaAlpha < 0.025 ) discard;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.35, 1.42, 1.38 ), core * 0.58 );
  diffuseColor.a *= manaAlpha * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.18 );
#else
  float rSSq = dot( vUnitPos, vUnitPos ) * 4.0;
  float diamond = 1.0 - clamp( ( abs( vUnitPos.x ) + abs( vUnitPos.y ) * 0.78 + abs( vUnitPos.z ) ) * 1.65, 0.0, 1.0 );
  float core = clamp( 1.0 - rSSq * 2.4, 0.0, 1.0 );
  float manaAlpha = clamp( core * core * 0.80 + diamond * 0.50, 0.0, 1.0 );
  if ( manaAlpha < 0.025 ) discard;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.35, 1.42, 1.38 ), core * 0.58 );
  diffuseColor.a *= manaAlpha * pNearComfortFade;
#endif
} else if ( abs( vParticleStyle - 12.0 ) < 0.35 ) {
#ifdef CURTAIN_DIRECTIONAL_LIGHTING
  float rMiasma = length( vUnitPos ) * 2.0;
  float corona = smoothstep( 0.18, 0.62, rMiasma ) * ( 1.0 - smoothstep( 0.66, 1.0, rMiasma ) );
  float inner = exp( -rMiasma * rMiasma * 4.8 );
  float mAlpha = clamp( inner * 0.72 + corona * 0.68, 0.0, 0.92 );
  if ( mAlpha < 0.03 ) discard;
  vec3 crimsonRim = diffuseColor.rgb * vec3( 1.45, 0.42, 0.54 );
  diffuseColor.rgb = mix( diffuseColor.rgb * 0.38, crimsonRim, clamp( corona * 1.25, 0.0, 1.0 ) );
  diffuseColor.a *= mAlpha * pNearComfortFade * ( 1.0 - pOuterAerialVeil * 0.25 );
#else
  float rMSq = dot( vUnitPos, vUnitPos ) * 4.0;
  float inner = clamp( 1.0 - rMSq * 2.0, 0.0, 1.0 );
  float corona = clamp( ( rMSq - 0.12 ) * 3.0, 0.0, 1.0 ) * clamp( ( 1.0 - rMSq ) * 2.8, 0.0, 1.0 );
  float mAlpha = clamp( inner * 0.72 + corona * 0.68, 0.0, 0.92 );
  if ( mAlpha < 0.03 ) discard;
  vec3 crimsonRim = diffuseColor.rgb * vec3( 1.45, 0.42, 0.54 );
  diffuseColor.rgb = mix( diffuseColor.rgb * 0.38, crimsonRim, clamp( corona * 1.25, 0.0, 1.0 ) );
  diffuseColor.a *= mAlpha * pNearComfortFade;
#endif
}`;

// Bounded pure-data cache of preprocessed GLSL chunks and static workload estimates (at most 3 canonical tiers).
const _curtainVariantSpecCache = new Map();
let _legacyCurtainWorkloadCache = null;

function _curtainHasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function _curtainIsPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function _curtainCleanZero(v) {
  return v === 0 ? 0 : v;
}

function _curtainCompareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function _curtainReadExactRecord(value, allowedKeys, invalidReason) {
  if (!_curtainIsPlainRecord(value)) return { ok: false, reason: invalidReason };
  const keys = Reflect.ownKeys(value);
  const out = Object.create(null);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return { ok: false, reason: invalidReason };
    if (CURTAIN_DANGEROUS_KEYS.has(key)) return { ok: false, reason: 'dangerous_property' };
    if (!allowedKeys.has(key)) return { ok: false, reason: 'unknown_field' };
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !_curtainHasOwn(desc, 'value')) {
      return { ok: false, reason: invalidReason };
    }
    out[key] = desc.value;
  }
  if (keys.length !== allowedKeys.size) return { ok: false, reason: invalidReason };
  return { ok: true, value: out };
}

function _curtainIsFiniteNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function _curtainValidateWind(rawWind) {
  const checked = _curtainReadExactRecord(rawWind, CURTAIN_WIND_KEYS, 'invalid_curtain_inputs');
  if (!checked.ok) return checked;
  const w = checked.value;
  if (
    w.space !== 'world_xz' ||
    !_curtainIsFiniteNumber(w.x) ||
    !_curtainIsFiniteNumber(w.z) ||
    !_curtainIsFiniteNumber(w.speedMps) ||
    Math.abs(w.x) > CURTAIN_FLOAT32_MAX ||
    Math.abs(w.z) > CURTAIN_FLOAT32_MAX ||
    w.speedMps < 0 ||
    w.speedMps > CURTAIN_FLOAT32_MAX ||
    typeof w.calm !== 'boolean' ||
    typeof w.clamped !== 'boolean'
  ) {
    return { ok: false, reason: 'invalid_curtain_inputs' };
  }
  const dirChecked = _curtainReadExactRecord(w.direction, CURTAIN_WIND_DIR_KEYS, 'invalid_curtain_inputs');
  if (!dirChecked.ok) return dirChecked;
  const d = dirChecked.value;
  if (!_curtainIsFiniteNumber(d.x) || !_curtainIsFiniteNumber(d.z)) {
    return { ok: false, reason: 'invalid_curtain_inputs' };
  }
  if (w.calm) {
    if (d.x !== 0 || d.z !== 0 || w.x !== 0 || w.z !== 0 || w.speedMps !== 0 || w.clamped) {
      return { ok: false, reason: 'invalid_curtain_inputs' };
    }
  } else {
    const dirLen = Math.hypot(d.x, d.z);
    if (!Number.isFinite(dirLen) || Math.abs(dirLen - 1) > CURTAIN_UNIT_EPSILON || !(w.speedMps > 0)) {
      return { ok: false, reason: 'invalid_curtain_inputs' };
    }
  }
  return { ok: true };
}

function _readCurtainInputs(raw) {
  if (raw === null || raw === undefined) {
    return { ok: false, reason: 'missing_inputs' };
  }
  const checked = _curtainReadExactRecord(raw, CURTAIN_INPUT_KEYS, 'invalid_curtain_inputs');
  if (!checked.ok) return checked;
  const v = checked.value;
  if (
    typeof v.permitted !== 'boolean' ||
    typeof v.tick !== 'number' ||
    !Number.isSafeInteger(v.tick) ||
    v.tick < 0 ||
    !_curtainIsFiniteNumber(v.seconds) ||
    v.seconds < 0 ||
    !Number.isFinite(Math.fround(v.seconds)) ||
    typeof v.tier !== 'string' ||
    !_curtainHasOwn(SHADER_QUALITY_TIERS, v.tier) ||
    typeof v.requestedTier !== 'string' ||
    !_curtainHasOwn(SHADER_QUALITY_TIERS, v.requestedTier) ||
    typeof v.tierLevel !== 'number' ||
    !Number.isSafeInteger(v.tierLevel) ||
    typeof v.tierClamped !== 'boolean' ||
    !_curtainIsFiniteNumber(v.rain01) ||
    v.rain01 < 0 ||
    v.rain01 > 1 ||
    !_curtainIsFiniteNumber(v.shelter01) ||
    v.shelter01 < 0 ||
    v.shelter01 > 1 ||
    typeof v.sheltered !== 'boolean' ||
    typeof v.reason !== 'string'
  ) {
    return { ok: false, reason: 'invalid_curtain_inputs' };
  }

  const tierPreset = SHADER_QUALITY_PRESETS[v.tier];
  const requestedPreset = SHADER_QUALITY_PRESETS[v.requestedTier];
  if (
    v.tierLevel !== tierPreset.level ||
    tierPreset.level > requestedPreset.level ||
    v.tierClamped !== (v.tier !== v.requestedTier) ||
    v.sheltered !== (v.shelter01 > 0)
  ) {
    return { ok: false, reason: 'invalid_curtain_inputs' };
  }

  if (v.permitted) {
    if (v.reason !== 'permitted' || v.sheltered || v.shelter01 !== 0) {
      return { ok: false, reason: 'invalid_curtain_inputs' };
    }
  } else {
    if (!CURTAIN_DISALLOWED_REASONS.has(v.reason)) {
      return { ok: false, reason: 'invalid_curtain_inputs' };
    }
    if (v.reason === 'sheltered_sky_frame' && !v.sheltered) {
      return { ok: false, reason: 'invalid_curtain_inputs' };
    }
  }

  const windCheck = _curtainValidateWind(v.wind);
  if (!windCheck.ok) return windCheck;

  return {
    ok: true,
    value: {
      permitted: v.permitted,
      tick: _curtainCleanZero(v.tick),
      seconds: _curtainCleanZero(v.seconds),
      tier: v.tier,
      requestedTier: v.requestedTier,
      tierLevel: tierPreset.level,
      tierClamped: v.tierClamped,
      rain01: _curtainCleanZero(v.rain01),
      shelter01: _curtainCleanZero(v.shelter01),
      sheltered: v.sheltered,
      reason: v.reason,
    },
  };
}

function _getLegacyCurtainWorkload() {
  if (_legacyCurtainWorkloadCache) return _legacyCurtainWorkloadCache;
  const vertexSource = `${CURTAIN_LEGACY_VERTEX_COMMON}\n${CURTAIN_LEGACY_VERTEX_BEGIN}`;
  const fragmentSource = `${CURTAIN_LEGACY_FRAGMENT_COMMON}\n${CURTAIN_LEGACY_FRAGMENT_COLOR}`;
  const metrics = analyzeShaderVariantMetrics(vertexSource, fragmentSource, {});
  const atanCalls = (fragmentSource.match(/\batan\s*\(/g) || []).length;
  _legacyCurtainWorkloadCache = Object.freeze({
    cacheKey: 'LEGACY',
    programCacheKey: CURTAIN_LEGACY_PROGRAM_KEY,
    sampleLayers: 3,
    vertexCodeLines: metrics.vertexCodeLines,
    fragmentCodeLines: metrics.fragmentCodeLines,
    fragmentMathOps: metrics.fragmentMathOps + atanCalls,
    estimatedFragmentAluScore: metrics.estimatedFragmentAluScore + atanCalls * 3,
    activeDefines: CURTAIN_EMPTY_ARRAY,
    uniforms: CURTAIN_LEGACY_UNIFORM_NAMES,
    measurementKind: 'static_glsl_estimate',
  });
  return _legacyCurtainWorkloadCache;
}

function _getCompiledCurtainVariantSpec(tier) {
  const existing = _curtainVariantSpecCache.get(tier);
  if (existing) return existing;
  const tierSpec = CURTAIN_TIER_SPECS[tier];
  const defines = buildStaticShaderDefines(tier, null, tierSpec.extraDefines);
  const evalDefines = { ...defines };
  for (let i = 0; i < CURTAIN_ALL_OPTIONAL_MACROS.length; i += 1) {
    const macro = CURTAIN_ALL_OPTIONAL_MACROS[i];
    if (!_curtainHasOwn(evalDefines, macro)) {
      evalDefines[macro] = false;
    }
  }
  const vertexCommon = preprocessGlslWithDefines(CURTAIN_VARIANT_VERTEX_COMMON, evalDefines);
  const vertexBegin = preprocessGlslWithDefines(CURTAIN_VARIANT_VERTEX_BEGIN, evalDefines);
  const fragmentCommon = preprocessGlslWithDefines(CURTAIN_VARIANT_FRAGMENT_COMMON, evalDefines);
  const fragmentColor = preprocessGlslWithDefines(CURTAIN_VARIANT_FRAGMENT_COLOR, evalDefines);
  const combinedVertex = `${vertexCommon}\n${vertexBegin}`;
  const combinedFragment = `${fragmentCommon}\n${fragmentColor}`;
  const metrics = analyzeShaderVariantMetrics(combinedVertex, combinedFragment, defines);
  const atanCalls = (combinedFragment.match(/\batan\s*\(/g) || []).length;
  const cacheKey = buildMaterialCacheKey(tier, 0, CURTAIN_MATERIAL_ROLE);
  const programCacheKey = `${CURTAIN_LEGACY_PROGRAM_KEY}:${cacheKey}`;

  const compiled = Object.freeze({
    tier,
    level: tierSpec.level,
    sampleLayers: tierSpec.sampleLayers,
    cacheKey,
    programCacheKey,
    defines,
    uniformNames: tierSpec.uniformNames,
    vertexCommon,
    vertexBegin,
    fragmentCommon,
    fragmentColor,
    shaderWorkload: Object.freeze({
      cacheKey,
      programCacheKey,
      sampleLayers: tierSpec.sampleLayers,
      vertexCodeLines: metrics.vertexCodeLines,
      fragmentCodeLines: metrics.fragmentCodeLines,
      fragmentMathOps: metrics.fragmentMathOps + atanCalls,
      estimatedFragmentAluScore: metrics.estimatedFragmentAluScore + atanCalls * 3,
      activeDefines: metrics.activeDefines,
      uniforms: tierSpec.uniformNames,
      measurementKind: 'static_glsl_estimate',
    }),
  });
  _curtainVariantSpecCache.set(tier, compiled);
  return compiled;
}

function _buildCurtainGap(id, reason) {
  return Object.freeze({ id, target: CURTAIN_FEATURE_TARGET, reason });
}

/**
 * V18 High-Performance Zero-GC 5-Layer `THREE.InstancedMesh` Volumetric Weather Curtain Renderer (`VolumetricWeatherCurtainRenderer3D`).
 *
 * Wraps particles inside a true `+/-36m x 28m` (`72m x 72m x 28m`) toroidal camera-following box
 * with zero per-frame object allocations and zero GC jitter, distinguishing 5 dedicated pre-allocated meshes:
 * 1. `precipitationMesh` (`this.weatherMesh`): Wind-tilted slender rain prisms, tumbling sakura/maple plates,
 *    sinusoidal hexagonal snow crystals, horizontal blizzard ice streaks, ascending bioluminescent Isekai mana spores,
 *    Demon-Lord eclipse crimson miasma motes, and volcanic char-ash + rising ember sparks.
 * 2. `groundSplashMesh` (`GroundSplashRipples`): Expanding hollow water-splash ripple rings on wet ground.
 * 3. `godRayConesMesh` (`VolumetricGodRayCones`): Slanted volumetric Tyndall sunbeam cones in valley spirit fog & sunshowers.
 * 4. `rainbowArchMesh`: Micro-voxel antisolar Double Rainbow Sky Arch during `summer_sunshower_rainbow_mist` & rain->clear transitions.
 * 5. `lightningPillarMesh`: Jagged forked micro-voxel distant lightning pillar synchronized with `lightningFlashIntensity`.
 */
export class VolumetricWeatherCurtainRenderer3D {
  constructor(options = {}) {
    this.scene = options.scene || null;
    this.camera = options.camera || null;
    this.isSoftwareRenderer = Boolean(options.isSoftwareRenderer);
    this._subterraneanFloorIndex = normalizeSubterraneanStratumFloor(options.subterraneanFloor ?? 0);
    this._subterraneanExplicitlyDisabled = false;

    // +/-36m horizontal toroidal half-span (72m x 72m footprint) x 28m vertical span (-4m .. +24m)
    this.toroidalHalfSpanXZ = 36.0;
    this.toroidalMinY = -4.0;
    this.toroidalMaxY = 24.0;
    this.toroidalSpanY = this.toroidalMaxY - this.toroidalMinY; // Exact 28.0m!

    this.maxInstances = options.maxInstances ?? (this.isSoftwareRenderer ? 180 : 520);
    this.maxSplashInstances = this.isSoftwareRenderer ? 56 : 128;
    this.maxGodRayInstances = this.isSoftwareRenderer ? 6 : 18;
    this.primaryRainbowSteps = RAINBOW_CONTINUOUS_ARC_SEGMENTS;   // 128 continuous shared-vertex segments
    this.primaryRainbowBands = RAINBOW_SPECTRAL_BAND_COUNT;       // 7 spectral bands
    this.secondaryRainbowSteps = RAINBOW_CONTINUOUS_ARC_SEGMENTS; // 128 continuous shared-vertex segments
    this.secondaryRainbowBands = RAINBOW_SPECTRAL_BAND_COUNT;     // 7 reversed spectral bands
    this.primaryRainbowRadiusM = PRIMARY_RAINBOW_ARCH_RADIUS_M;   // 260.0m (~42 deg antisolar cone)
    this.secondaryRainbowRadiusM = SECONDARY_RAINBOW_ARCH_RADIUS_M; // 315.0m (outer reversed secondary arch)
    this.secondaryRainbowOpacityScale = SECONDARY_RAINBOW_OPACITY_SCALE; // 0.42x of primary
    this.maxRainbowInstances =
      this.primaryRainbowSteps * this.primaryRainbowBands +
      this.secondaryRainbowSteps * this.secondaryRainbowBands; // 1792 welded continuous quad cells
    this.maxLightningSegments = 64; // 28 main trunk + 36 forked branches

    this.activeInstanceCount = 0;
    this.activeSplashCount = 0;
    this.activeGodRayCount = 0;
    this.activeRainbowCount = 0;
    this.activeLightningSegmentCount = 0;
    this.totalActiveInstances = 0;
    this.culledShelteredParticleCount = 0;
    this.culledShelteredSplashCount = 0;
    this.activeMode = 'falling_leaves';

    this._elapsedSec = 0;
    this._prevFocusX = 0;
    this._prevFocusY = 6;
    this._prevFocusZ = 0;
    this._hasPrevFocus = false;

    // Pre-allocated Zero-GC math scratch structs
    this._dummyMatrix = new THREE.Matrix4();
    this._dummyPos = new THREE.Vector3();
    this._dummyQuat = new THREE.Quaternion();
    this._dummyEuler = new THREE.Euler();
    this._dummyScale = new THREE.Vector3(1, 1, 1);
    this._upAxis = new THREE.Vector3(0, 1, 0);
    this._dirScratch = new THREE.Vector3(0.52, 0.78, 0.34).normalize();
    this._windVecScratch = new THREE.Vector3();
    this._streakAxisScratch = new THREE.Vector3();
    this._normalScratch = new THREE.Vector3();
    this._boltMidScratch = new THREE.Vector3();
    this._boltAxisScratch = new THREE.Vector3();
    this._tmpColor = new THREE.Color();
    this._primedCamPos = new THREE.Vector3(0, 6, 0);
    this._primedCamFwd = new THREE.Vector3(0, -0.12, -1).normalize();
    this._camBasisFwd = new THREE.Vector3(0, -0.12, -1).normalize();
    this._camBasisRight = new THREE.Vector3(1, 0, 0);
    this._camBasisUp = new THREE.Vector3(0, 1, 0);
    this._camFwdXZ = { x: 0, z: -1 };
    this._hasCamFwd = false;
    this._hasPrimedCamera = false;
    this._lastPrimedArchetype = '';
    this._primedHoldFrames = 0;

    this._windTiltQuat = new THREE.Quaternion();
    this._blizzardTiltQuat = new THREE.Quaternion();
    this._sunBeamQuat = new THREE.Quaternion();

    // Shared GPU uniforms for 3D particle directional shading & aerial depth
    this._particleUniforms = {
      uParticleSunDir: { value: new THREE.Vector3(0.55, 0.62, 0.52).normalize() },
      uParticleSunColor: { value: new THREE.Color('#fff0d4') },
      uParticleSkyShadowColor: { value: new THREE.Color('#5a86b8') },
      uParticleHorizonHazeColor: { value: new THREE.Color('#739bc2') },
      uParticleDaylight: { value: 0.95 },
      uParticleLightning: { value: 0.0 },
    };
    // Shared tiered curtain shader uniforms (bound only to tiered material variants)
    this._curtainUniforms = {
      uCurtainRain01: { value: 1.0 },
    };

    const optCaps = options.capabilities && typeof options.capabilities === 'object'
      ? options.capabilities
      : null;
    this._maxQualityTier =
      typeof options.maxQualityTier === 'string' && options.maxQualityTier.trim().length > 0
        ? normalizeShaderQualityTier(options.maxQualityTier)
        : null;
    this._hasStandardDerivatives = optCaps?.standardDerivatives === false ? false : true;
    this._supportsShaderTier = optCaps?.volumetric_curtain_shader_tier === false ? false : true;
    this._shaderThrashGuard = options.thrashGuard || new ShaderCompileThrashGuard({ throwOnViolation: true });
    this._shaderVariantCache = new Map();
    this._shaderVariantHits = 0;
    this._shaderVariantMisses = 0;
    this._shaderVariantCreatedCount = 0;
    this._shaderVariantDisposedCount = 0;
    this._legacyMaterial = null;
    this._activeShaderTier = null;
    this._curtainTierEnabled = false;
    this._contextLost = false;
    this._disposed = false;
    this._lastAppliedTick = null;
    this._lastAppliedSeconds = null;
    this._lastAppliedRequestedTier = null;
    this._lastAppliedTierClamped = false;
    this._lastCurtainCapabilityGaps = Object.freeze([
      _buildCurtainGap(
        CURTAIN_FEATURE_ID,
        this._supportsShaderTier ? 'disabled_by_option' : 'instance_budget_scaling_only'
      ),
    ]);

    // Per-instance TypedArrays for Layer 1 Precipitation Curtain
    this._px = new Float32Array(this.maxInstances);
    this._py = new Float32Array(this.maxInstances);
    this._pz = new Float32Array(this.maxInstances);
    this._pSeed = new Float32Array(this.maxInstances);
    this._pPhase = new Float32Array(this.maxInstances);
    this._pSpeed = new Float32Array(this.maxInstances);
    this._pPaletteIdx = new Uint8Array(this.maxInstances);
    this._pStyles = new Float32Array(this.maxInstances);

    // Per-instance TypedArrays for Layer 2 GroundSplashRipples
    this._sx = new Float32Array(this.maxSplashInstances);
    this._sz = new Float32Array(this.maxSplashInstances);
    this._sSeed = new Float32Array(this.maxSplashInstances);
    this._sSpeed = new Float32Array(this.maxSplashInstances);
    this._sCycleCache = new Int32Array(this.maxSplashInstances);

    // Per-instance TypedArrays for Layer 3 VolumetricGodRayCones
    this._gx = new Float32Array(this.maxGodRayInstances);
    this._gz = new Float32Array(this.maxGodRayInstances);
    this._gPhase = new Float32Array(this.maxGodRayInstances);
    this._gScale = new Float32Array(this.maxGodRayInstances);

    // Pre-allocated buffers for Layer 5 Forked Micro-Voxel Lightning Pillar
    this._builtBoltStrikeId = -1;
    this._boltRng = 0x71a9d31f;
    this._boltOriginXZ = { x: -115.0, z: -150.0 };
    this._boltStartX = new Float32Array(this.maxLightningSegments);
    this._boltStartY = new Float32Array(this.maxLightningSegments);
    this._boltStartZ = new Float32Array(this.maxLightningSegments);
    this._boltEndX = new Float32Array(this.maxLightningSegments);
    this._boltEndY = new Float32Array(this.maxLightningSegments);
    this._boltEndZ = new Float32Array(this.maxLightningSegments);
    this._boltThickness = new Float32Array(this.maxLightningSegments);
    this._boltIsBranch = new Uint8Array(this.maxLightningSegments);

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'atmosphere_microvoxel_weather';

    this._initAllInstancedLayers();
  }

  _nextBoltRand() {
    this._boltRng = (this._boltRng * 1664525 + 1013904223) >>> 0;
    return this._boltRng / 0xffffffff;
  }

  _initAllInstancedLayers() {
    // 1. Primary Toroidal Precipitation Curtain InstancedMesh
    this._geometry = new THREE.BoxGeometry(1, 1, 1);
    this._styleAttribute = new THREE.InstancedBufferAttribute(this._pStyles, 1);
    this._styleAttribute.setUsage(THREE.DynamicDrawUsage);
    this._geometry.setAttribute('aParticleStyle', this._styleAttribute);

    this._material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    const pUniforms = this._particleUniforms;
    this._material.customProgramCacheKey = () => CURTAIN_LEGACY_PROGRAM_KEY;
    this._material.onBeforeCompile = (shader) => {
      shader.uniforms.uParticleSunDir = pUniforms.uParticleSunDir;
      shader.uniforms.uParticleSunColor = pUniforms.uParticleSunColor;
      shader.uniforms.uParticleSkyShadowColor = pUniforms.uParticleSkyShadowColor;
      shader.uniforms.uParticleHorizonHazeColor = pUniforms.uParticleHorizonHazeColor;
      shader.uniforms.uParticleDaylight = pUniforms.uParticleDaylight;
      shader.uniforms.uParticleLightning = pUniforms.uParticleLightning;

      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', CURTAIN_LEGACY_VERTEX_COMMON)
        .replace('#include <begin_vertex>', CURTAIN_LEGACY_VERTEX_BEGIN);

      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', CURTAIN_LEGACY_FRAGMENT_COMMON)
        .replace('#include <color_fragment>', CURTAIN_LEGACY_FRAGMENT_COLOR);
    };
    this._legacyMaterial = this._material;

    this.precipitationMesh = new THREE.InstancedMesh(this._geometry, this._material, this.maxInstances);
    this.precipitationMesh.name = 'v18_toroidal_precipitation_curtain';
    this.precipitationMesh.frustumCulled = false;
    this.precipitationMesh.castShadow = false;
    this.precipitationMesh.receiveShadow = false;
    this.precipitationMesh.raycast = () => {};
    this.weatherMesh = this.precipitationMesh;

    // 2. GroundSplashRipples Pre-Allocated InstancedMesh (water-elevation gated ultra-subtle ripple, opacity <= 0.052)
    this._splashGeo = buildFacetedSplashCrownBufferGeometry(12, 0.48, 0.41, 0.032);
    this._splashMat = new THREE.MeshBasicMaterial({
      color: 0xdcf0ff,
      vertexColors: true,
      transparent: true,
      opacity: 0.048,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.groundSplashMesh = new THREE.InstancedMesh(this._splashGeo, this._splashMat, this.maxSplashInstances);
    this.groundSplashMesh.name = 'v18_ground_splash_ripples';
    this.groundSplashMesh.frustumCulled = false;
    this.groundSplashMesh.castShadow = false;
    this.groundSplashMesh.receiveShadow = false;
    this.groundSplashMesh.raycast = () => {};
    this.groundSplashMesh.visible = false;
    this.groundSplashMesh.count = 0;

    // 3. VolumetricGodRayCones Pre-Allocated InstancedMesh (feathered Tyndall veil, opacity <= 0.032, 0 hard bottom cap)
    this._godRayGeo = buildFacetedGodRayBeamBufferGeometry(12, 0.92, 0.14, 1.0);
    this._godRayMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      vertexColors: true,
      transparent: true,
      opacity: 0.028,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.godRayConesMesh = new THREE.InstancedMesh(this._godRayGeo, this._godRayMat, this.maxGodRayInstances);
    this.godRayConesMesh.name = 'v18_volumetric_god_ray_cones';
    this.godRayConesMesh.frustumCulled = false;
    this.godRayConesMesh.castShadow = false;
    this.godRayConesMesh.receiveShadow = false;
    this.godRayConesMesh.raycast = () => {};
    this.godRayConesMesh.visible = false;
    this.godRayConesMesh.count = 0;

    // 4. V19 R8-02 ContinuousDoubleRainbowArc3D (128 shared-vertex segments x 7 bands, Valley-Mist Foot Feathering & Anti-Solar Coupling)
    this.doubleRainbowArc = new ContinuousDoubleRainbowArc3D({
      arcSegments: this.primaryRainbowSteps,
      spectralBands: this.primaryRainbowBands,
      primaryRadiusM: this.primaryRainbowRadiusM,
      secondaryRadiusM: this.secondaryRainbowRadiusM,
    });
    this._rainbowGeo = this.doubleRainbowArc.geometry;
    this._rainbowMat = this.doubleRainbowArc.material;
    this._rainbowUniforms = this.doubleRainbowArc.uniforms;
    this.rainbowArchMesh = this.doubleRainbowArc.mesh;

    // 5. Jagged Forked Micro-Voxel Distant Lightning Pillar Pre-Allocated InstancedMesh
    this._lightningGeo = new THREE.BoxGeometry(1, 1, 1);
    this._lightningMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    this.lightningPillarMesh = new THREE.InstancedMesh(
      this._lightningGeo,
      this._lightningMat,
      this.maxLightningSegments
    );
    this.lightningPillarMesh.name = 'v18_microvoxel_forked_lightning_pillar';
    this.lightningPillarMesh.frustumCulled = false;
    this.lightningPillarMesh.castShadow = false;
    this.lightningPillarMesh.receiveShadow = false;
    this.lightningPillarMesh.raycast = () => {};
    this.lightningPillarMesh.visible = false;
    this.lightningPillarMesh.count = 0;

    // Deterministic LCG initialization across all pre-allocated buffers
    let seed = 0x9e3779b9;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    const spanXZ = this.toroidalHalfSpanXZ * 2.0; // 72m (-36m .. +36m)
    for (let i = 0; i < this.maxInstances; i++) {
      this._px[i] = (nextRand() - 0.5) * spanXZ;
      this._py[i] = this.toroidalMinY + nextRand() * this.toroidalSpanY;
      this._pz[i] = (nextRand() - 0.5) * spanXZ;
      this._pSeed[i] = nextRand();
      this._pPhase[i] = nextRand() * Math.PI * 2;
      this._pSpeed[i] = 0.72 + nextRand() * 0.68;
      this._pPaletteIdx[i] = i % 24;
      this._pStyles[i] = STYLE_VOXEL_FLAKE;

      this._dummyPos.set(this._px[i], -9999, this._pz[i]);
      this._dummyQuat.identity();
      this._dummyScale.set(0.001, 0.001, 0.001);
      this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
      this.precipitationMesh.setMatrixAt(i, this._dummyMatrix);
      this.precipitationMesh.setColorAt(i, AUTUMN_MAPLE_PALETTE[i % AUTUMN_MAPLE_PALETTE.length]);
    }
    this.precipitationMesh.instanceMatrix.needsUpdate = true;
    if (this.precipitationMesh.instanceColor) this.precipitationMesh.instanceColor.needsUpdate = true;
    this._styleAttribute.needsUpdate = true;

    for (let i = 0; i < this.maxSplashInstances; i++) {
      this._sx[i] = (nextRand() - 0.5) * 64.0;
      this._sz[i] = (nextRand() - 0.5) * 64.0;
      this._sSeed[i] = nextRand();
      this._sSpeed[i] = 0.8 + nextRand() * 0.65;
      this._sCycleCache[i] = -1;
      this._dummyPos.set(0, -9999, 0);
      this._dummyScale.set(0.01, 0.01, 0.01);
      this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
      this.groundSplashMesh.setMatrixAt(i, this._dummyMatrix);
      this.groundSplashMesh.setColorAt(i, SNOW_CRYSTAL_PALETTE[0]);
    }
    this.groundSplashMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < this.maxGodRayInstances; i++) {
      const ringR = 8.0 + (i % 6) * 4.6 + nextRand() * 2.2;
      const ang = (i / this.maxGodRayInstances) * Math.PI * 2.0 + nextRand() * 0.35;
      this._gx[i] = Math.cos(ang) * ringR;
      this._gz[i] = Math.sin(ang) * ringR;
      this._gPhase[i] = nextRand() * Math.PI * 2;
      this._gScale[i] = 0.78 + nextRand() * 0.62;
      this._dummyPos.set(0, -9999, 0);
      this._dummyScale.set(0.01, 0.01, 0.01);
      this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
      this.godRayConesMesh.setMatrixAt(i, this._dummyMatrix);
      this.godRayConesMesh.setColorAt(i, SUMMER_FIREFLY_PALETTE[0]);
    }
    this.godRayConesMesh.instanceMatrix.needsUpdate = true;

    this.rainbowArchMesh.visible = false;
    this.rainbowArchMesh.count = 0;

    for (let i = 0; i < this.maxLightningSegments; i++) {
      this._dummyPos.set(0, -9999, 0);
      this._dummyScale.set(0.01, 0.01, 0.01);
      this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
      this.lightningPillarMesh.setMatrixAt(i, this._dummyMatrix);
      this.lightningPillarMesh.setColorAt(i, SNOW_CRYSTAL_PALETTE[1]);
    }
    this.lightningPillarMesh.instanceMatrix.needsUpdate = true;
    this._rebuildForkedLightningTopologyInPlace(1, 1);

    this.rootGroup.add(this.precipitationMesh);
    this.rootGroup.add(this.groundSplashMesh);
    this.rootGroup.add(this.godRayConesMesh);
    this.rootGroup.add(this.rainbowArchMesh);
    this.rootGroup.add(this.lightningPillarMesh);

    if (this.scene) {
      this.scene.add(this.rootGroup);
    }
  }

  attachToScene(scene) {
    if (scene && this.rootGroup && this.rootGroup.parent !== scene) {
      scene.add(this.rootGroup);
      this.scene = scene;
    }
  }

  _resolveBudgetForMode(mode) {
    const def = WEATHER_DEFINITIONS[mode] || WEATHER_DEFINITIONS.clear;
    const desired = this.isSoftwareRenderer ? def.softwareInstances : def.gpuInstances;
    return Math.min(this.maxInstances, Math.max(0, desired));
  }

  /**
   * Re-generates a jagged 3D micro-voxel forked lightning pillar topology in-place (0 heap allocations).
   */
  _rebuildForkedLightningTopologyInPlace(strikeSeedId = 1, azimuthSign = 1) {
    this._builtBoltStrikeId = strikeSeedId;
    this._boltRng = ((0x6d2b79f5 ^ (strikeSeedId * 2654435761)) >>> 0) || 0x13579bdf;

    let azAngle;
    if (this._hasCamFwd) {
      const camBaseAz = Math.atan2(this._camFwdXZ.z, this._camFwdXZ.x);
      azAngle = camBaseAz + (azimuthSign >= 0 ? 0.22 : -0.22) + (this._nextBoltRand() - 0.5) * 0.14;
    } else {
      azAngle = (azimuthSign >= 0 ? -0.68 : -2.42) + (this._nextBoltRand() - 0.5) * 0.45;
    }
    const dist = 152.0 + this._nextBoltRand() * 34.0;
    const ox = Math.cos(azAngle) * dist;
    const oz = Math.sin(azAngle) * dist;
    this._boltOriginXZ.x = ox;
    this._boltOriginXZ.z = oz;

    const trunkSteps = 28;
    const boltPitchY = this._hasCamFwd ? clamp(this._camBasisFwd.y * dist, -135.0, 40.0) : 0.0;
    const topY = (this._hasCamFwd ? 76.0 : 148.0) + boltPitchY;
    const botY = (this._hasCamFwd ? -56.0 : -8.0) + boltPitchY;
    const stepDy = (botY - topY) / trunkSteps;

    let curX = ox;
    let curY = topY;
    let curZ = oz;
    let segIdx = 0;

    for (let s = 0; s < trunkSteps && segIdx < this.maxLightningSegments; s++) {
      const jitterScale = s === trunkSteps - 1 ? 1.5 : 5.6;
      const nextX = curX + (this._nextBoltRand() - 0.5) * jitterScale * 2.0;
      const nextY = curY + stepDy;
      const nextZ = curZ + (this._nextBoltRand() - 0.5) * jitterScale * 2.0;

      this._boltStartX[segIdx] = curX;
      this._boltStartY[segIdx] = curY;
      this._boltStartZ[segIdx] = curZ;
      this._boltEndX[segIdx] = nextX;
      this._boltEndY[segIdx] = nextY;
      this._boltEndZ[segIdx] = nextZ;
      this._boltThickness[segIdx] = 1.48 - (s / trunkSteps) * 0.48;
      this._boltIsBranch[segIdx] = 0;
      segIdx++;

      curX = nextX;
      curY = nextY;
      curZ = nextZ;
    }

    // Add 9 forked side branches (each 4 jagged micro-voxel segments = 36 segments -> total 64)
    for (let b = 0; b < 9 && segIdx < this.maxLightningSegments; b++) {
      const anchorIdx = 3 + ((b * 3) % 21);
      let bx = this._boltEndX[anchorIdx];
      let by = this._boltEndY[anchorIdx];
      let bz = this._boltEndZ[anchorIdx];
      const outDirX = (b % 2 === 0 ? 1 : -1) * (3.8 + this._nextBoltRand() * 4.4);
      const outDirZ = (this._nextBoltRand() - 0.5) * 6.8;

      for (let k = 0; k < 4 && segIdx < this.maxLightningSegments; k++) {
        const nx = bx + outDirX + (this._nextBoltRand() - 0.5) * 2.6;
        const ny = by - (5.2 + this._nextBoltRand() * 3.4);
        const nz = bz + outDirZ + (this._nextBoltRand() - 0.5) * 2.6;

        this._boltStartX[segIdx] = bx;
        this._boltStartY[segIdx] = by;
        this._boltStartZ[segIdx] = bz;
        this._boltEndX[segIdx] = nx;
        this._boltEndY[segIdx] = ny;
        this._boltEndZ[segIdx] = nz;
        this._boltThickness[segIdx] = Math.max(0.36, 0.86 - k * 0.16);
        this._boltIsBranch[segIdx] = 1;
        segIdx++;

        bx = nx;
        by = ny;
        bz = nz;
      }
    }
  }

  _updateGroundSplashRipples(
    clampedDt,
    cx,
    cy,
    cz,
    groundOffsetY,
    active,
    isStorm,
    intensity,
    nightT,
    lightningFlash,
    isSunshower = false,
    waterLevelY = null
  ) {
    if (!active || intensity <= 0.02) {
      this.groundSplashMesh.visible = false;
      this.groundSplashMesh.count = 0;
      this.activeSplashCount = 0;
      return;
    }

    const count = Math.min(
      this.maxSplashInstances,
      Math.max(8, Math.round(this.maxSplashInstances * clamp(intensity, 0.25, 1.0) * (isStorm ? 0.85 : 0.48)))
    );
    this.groundSplashMesh.visible = true;
    this.groundSplashMesh.count = count;
    // Strict low-glare cap <= 0.052 (<= 0.036 in sunshower rainbow mist) so grassy hillsides stay clean & crisp
    this._splashMat.opacity = isSunshower ? 0.034 : isStorm ? 0.052 : 0.044;

    const resolvedWaterY = Number.isFinite(Number(waterLevelY))
      ? Number(waterLevelY)
      : cz > 340 || cx < -980
        ? 3.8
        : 2.0;
    const baseGroundY = cy + groundOffsetY;
    const lockToWaterPlane = isSunshower || Math.abs(baseGroundY - resolvedWaterY) <= 7.5;

    const time = this._elapsedSec;
    const halfSpan = 32.0;
    this._dummyQuat.identity();
    let visibleSplashCount = 0;
    let culledSplashCount = 0;

    for (let i = 0; i < count; i++) {
      const seed = this._sSeed[i];
      const spd = this._sSpeed[i];
      const cycleHz = (isStorm ? 2.8 : 2.0) * spd;
      const curFloat = time * cycleHz + seed * 13.37;
      const curCycle = Math.floor(curFloat);
      const ringLife = curFloat - curCycle;

      if (this._sCycleCache[i] !== curCycle) {
        this._sCycleCache[i] = curCycle;
        const h1 = Math.sin(curCycle * 12.9898 + i * 78.233) * 43758.5453;
        const h2 = Math.sin(curCycle * 39.3467 + i * 11.135) * 24634.6345;
        const u1 = h1 - Math.floor(h1);
        const u2 = h2 - Math.floor(h2);
        if (this._hasCamFwd) {
          const cfx = this._camFwdXZ.x;
          const cfz = this._camFwdXZ.z;
          const dG = 5.5 + 23.0 * Math.sqrt(u1);
          const latG = (u2 * 2.0 - 1.0) * 0.72 * dG;
          this._sx[i] = clamp(cfx * dG - cfz * latG, -31.5, 31.5);
          this._sz[i] = clamp(cfz * dG + cfx * latG, -31.5, 31.5);
        } else {
          this._sx[i] = (u1 - 0.5) * halfSpan * 2.0;
          this._sz[i] = (u2 - 0.5) * halfSpan * 2.0;
        }
      }

      const lx = wrapToroidal(this._sx[i], halfSpan);
      const lz = wrapToroidal(this._sz[i], halfSpan);
      const wx = cx + lx;
      const wz = cz + lz;
      // Anchor strictly to actual water surface plane in sunshower / water-valley reach so 0 discs float on grass slopes!
      const wy = lockToWaterPlane
        ? resolvedWaterY + 0.028 + (seed - 0.5) * 0.016
        : baseGroundY + 0.025 + (seed - 0.5) * 0.02;

      // In sunshower mode, suppress hillside instances far above or away from water reach
      const hillsideCull =
        isSunshower && Math.abs(cy - resolvedWaterY) > 14.0 && (i % 3 !== 0);

      if (
        hillsideCull ||
        (_roofShelterVolumes.length > 0 && _isWorldPointShelteredFast(wx, wy, wz, 0.0, 0.0, 1.15))
      ) {
        culledSplashCount++;
        this._dummyPos.set(wx, -9999, wz);
        this._dummyScale.set(0.0001, 0.0001, 0.0001);
        this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
        this.groundSplashMesh.setMatrixAt(i, this._dummyMatrix);
        continue;
      }

      visibleSplashCount++;
      const diameter = 0.16 + ringLife * (isStorm ? 0.52 : 0.38);
      const fade = Math.max(0.06, Math.pow(1.0 - ringLife * 0.90, 1.15) * (0.65 + lightningFlash * 0.65));

      this._dummyPos.set(wx, wy, wz);
      this._dummyScale.set(diameter, 0.65, diameter);
      this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
      this.groundSplashMesh.setMatrixAt(i, this._dummyMatrix);

      const lum = THREE.MathUtils.lerp(0.68, 0.34, nightT) * fade;
      this._tmpColor.setRGB(lum * 0.84, lum * 0.96, lum * 1.10);
      this.groundSplashMesh.setColorAt(i, this._tmpColor);
    }

    this.activeSplashCount = visibleSplashCount;
    this.culledShelteredSplashCount = culledSplashCount;
    if (visibleSplashCount === 0) {
      this.groundSplashMesh.visible = false;
    }
    this.groundSplashMesh.instanceMatrix.needsUpdate = true;
    if (this.groundSplashMesh.instanceColor) this.groundSplashMesh.instanceColor.needsUpdate = true;
  }

  _updateVolumetricGodRayCones(cx, cy, cz, sunDir, daylightFactor, godRayStrength, season) {
    const effStrength = godRayStrength * clamp((daylightFactor - 0.20) / 0.72, 0.0, 1.0);
    if (effStrength <= 0.025) {
      this.godRayConesMesh.visible = false;
      this.godRayConesMesh.count = 0;
      this.activeGodRayCount = 0;
      return;
    }

    const count = this.maxGodRayInstances;
    // Ultra-soft Tyndall atmospheric veil strictly <= 0.032 (<= 0.035 gate!) so waterfalls & rainbows stay crystal-clear
    this._godRayMat.opacity = clamp(0.010 + effStrength * 0.022, 0.008, 0.032);

    safeSetQuatFromUpToDir(this._sunBeamQuat, this._upAxis, sunDir);
    const sLen = Math.hypot(sunDir.x, sunDir.y, sunDir.z) || 1.0;
    const snx = sunDir.x / sLen;
    const sny = sunDir.y / sLen;
    const snz = sunDir.z / sLen;
    const time = this._elapsedSec;
    let visibleCones = 0;

    for (let i = 0; i < count; i++) {
      const phase = this._gPhase[i];
      const sc = this._gScale[i];
      const pulse = 0.58 + 0.42 * Math.sin(time * 0.65 + phase);
      const lx = this._gx[i] * 1.45 + Math.sin(time * 0.18 + phase) * 1.2;
      const lz = this._gz[i] * 1.45 + Math.cos(time * 0.16 + phase) * 1.2;
      const ly = 9.2 + (i % 3) * 1.6;

      // Suppress coaxial end-on viewing (prevents hollow ring projection when looking up along +/-sunDir!)
      const distToCam = Math.hypot(lx, ly, lz) || 1.0;
      const alignAbs = Math.abs((lx * snx + ly * sny + lz * snz) / distToCam);
      const endOnSuppression = 1.0 - clamp((alignAbs - 0.52) / 0.26, 0.0, 1.0);
      const nearSuppression = clamp(( Math.hypot(lx, lz) - 11.0 ) / 6.0, 0.0, 1.0);
      const shaftGate = endOnSuppression * nearSuppression;

      if (shaftGate <= 0.03) {
        this._dummyPos.set(cx + lx, -9999, cz + lz);
        this._dummyScale.set(0.001, 0.001, 0.001);
        this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
        this.godRayConesMesh.setMatrixAt(i, this._dummyMatrix);
        this._tmpColor.setRGB(0, 0, 0);
        this.godRayConesMesh.setColorAt(i, this._tmpColor);
        continue;
      }

      visibleCones++;
      this._dummyPos.set(cx + lx, cy + ly, cz + lz);
      this._dummyQuat.copy(this._sunBeamQuat);
      this._dummyScale.set(2.4 * sc, 22.0 * sc, 2.4 * sc);
      this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
      this.godRayConesMesh.setMatrixAt(i, this._dummyMatrix);

      const lum = effStrength * pulse * shaftGate * 0.88;
      if (season === 'spring') {
        this._tmpColor.setRGB(1.02 * lum, 0.97 * lum, 0.88 * lum);
      } else if (season === 'summer') {
        this._tmpColor.setRGB(1.05 * lum, 0.99 * lum, 0.82 * lum);
      } else {
        this._tmpColor.setRGB(1.08 * lum, 0.92 * lum, 0.72 * lum);
      }
      this.godRayConesMesh.setColorAt(i, this._tmpColor);
    }

    this.godRayConesMesh.visible = visibleCones > 0;
    this.godRayConesMesh.count = count;
    this.activeGodRayCount = visibleCones;
    this.godRayConesMesh.instanceMatrix.needsUpdate = true;
    if (this.godRayConesMesh.instanceColor) this.godRayConesMesh.instanceColor.needsUpdate = true;
  }

  _hideDoubleRainbowArchImmediate() {
    this.doubleRainbowArc?.hideImmediate?.();
    this.activeRainbowCount = 0;
  }

  verifyDoubleRainbowContinuity() {
    return verifyDoubleRainbowGeometryContinuity(this._rainbowGeo);
  }

  registerRoofShelterVolumes(volumes, options = {}) {
    return registerRoofShelterVolumes(volumes, options);
  }

  registerV19SpecializedAndMaritimeShelters(payload = {}, options = {}) {
    return registerV19SpecializedAndMaritimeShelters(payload, options);
  }

  updateMaritimeShipCabinShelterPose(vesselId, shipPose = {}) {
    return updateMaritimeShipCabinShelterPose(vesselId, shipPose);
  }

  unregisterRoofShelterVolumes(sourceIdOrVolumeId) {
    return unregisterRoofShelterVolumes(sourceIdOrVolumeId);
  }

  clearRoofShelterVolumes(sourceId = null) {
    return clearRoofShelterVolumes(sourceId);
  }

  isPositionShelteredFromPrecipitation(xOrPos, y = undefined, z = undefined, options = {}) {
    return isPositionShelteredFromPrecipitation(xOrPos, y, z, options);
  }

  findNearestRoofShelterVolume(worldPos, maxRadiusM = 64.0, options = {}) {
    return findNearestRoofShelterVolume(worldPos, maxRadiusM, options);
  }

  _updateSkyDoubleRainbowArch(cx, cy, cz, sunDir, daylightFactor, rainbowStrength, env = {}, dtSec = 0.016) {
    const subFloor = env.subterraneanFloor !== undefined
      ? normalizeSubterraneanStratumFloor(env.subterraneanFloor)
      : this._subterraneanFloorIndex;
    const isSub = subFloor >= 1 || this._subterraneanExplicitlyDisabled || cy < -25 || Math.abs(cx) > 1600 || Math.abs(cz) > 1600;
    const calWeather = String(env.calendarWeather || this.activeMode || '').toLowerCase();
    const curtainMode = String(this.activeMode || '').toLowerCase();
    const effectiveWeather =
      calWeather === 'summer_sunshower_rainbow_mist' || curtainMode === 'summer_sunshower_rainbow_mist'
        ? 'summer_sunshower_rainbow_mist'
        : calWeather || curtainMode;
    const wDef = WEATHER_DEFINITIONS[this.activeMode] || WEATHER_DEFINITIONS.clear;

    this.doubleRainbowArc.update(
      dtSec,
      { x: cx, y: cy, z: cz },
      {
        skyDome: env.skyDome || null,
        trueSolarDir: env.trueSolarDir || null,
        sunDir,
        isNight: env.isNight,
        daylightFactor,
        rainbowStrength,
        weatherId: effectiveWeather,
        isOvercastCloudy: Boolean(env.isOvercastCloudy) || calWeather === 'cloudy' || curtainMode === 'cloudy',
        postRainSunbreakTimer: env.postRainSunbreakTimer,
        subterraneanFloor: subFloor,
        isSubterranean: isSub,
        immediate: Boolean(env.immediateRainbow || env._fromPrime),
        cloudCover: env.cloudCover ?? wDef.cloudCover ?? 0.24,
        fogDensity: env.fogDensity ?? 0.00085,
        groundY: env.groundY,
        timeSec: this._elapsedSec,
        fogColor: env.fogColor?.isColor ? env.fogColor : this._particleUniforms.uParticleHorizonHazeColor.value,
        sunColor: env.sunColor?.isColor ? env.sunColor : this._particleUniforms.uParticleSunColor.value,
      }
    );

    this.activeRainbowCount = this.rainbowArchMesh.visible ? this.maxRainbowInstances : 0;
  }

  _updateForkedLightningPillar(cx, cy, cz, lightningFlash, strikeCount = 1, azimuthSign = 1) {
    if (lightningFlash <= 0.02) {
      this.lightningPillarMesh.visible = false;
      this.lightningPillarMesh.count = 0;
      this.activeLightningSegmentCount = 0;
      return;
    }

    if (strikeCount !== this._builtBoltStrikeId) {
      this._rebuildForkedLightningTopologyInPlace(Math.max(1, strikeCount | 0), azimuthSign);
    }

    this.lightningPillarMesh.visible = true;
    this.lightningPillarMesh.count = this.maxLightningSegments;
    this.activeLightningSegmentCount = this.maxLightningSegments;
    this._lightningMat.opacity = clamp(lightningFlash * 0.98, 0.08, 1.0);

    for (let i = 0; i < this.maxLightningSegments; i++) {
      const sx = cx + this._boltStartX[i];
      const sy = cy + this._boltStartY[i];
      const sz = cz + this._boltStartZ[i];
      const ex = cx + this._boltEndX[i];
      const ey = cy + this._boltEndY[i];
      const ez = cz + this._boltEndZ[i];

      this._boltMidScratch.set((sx + ex) * 0.5, (sy + ey) * 0.5, (sz + ez) * 0.5);
      this._boltAxisScratch.set(ex - sx, ey - sy, ez - sz);
      const segLen = Math.max(0.25, this._boltAxisScratch.length());
      safeSetQuatFromUpToDir(this._dummyQuat, this._upAxis, this._boltAxisScratch);

      const thick = this._boltThickness[i] * (0.75 + 0.45 * lightningFlash);
      this._dummyScale.set(thick, segLen * 1.04, thick);
      this._dummyMatrix.compose(this._boltMidScratch, this._dummyQuat, this._dummyScale);
      this.lightningPillarMesh.setMatrixAt(i, this._dummyMatrix);

      const isBranch = this._boltIsBranch[i] === 1;
      const hdr = (isBranch ? 1.15 : 1.85) * lightningFlash;
      this._tmpColor.setRGB(0.84 * hdr, 0.93 * hdr, 1.18 * hdr);
      this.lightningPillarMesh.setColorAt(i, this._tmpColor);
    }

    this.lightningPillarMesh.instanceMatrix.needsUpdate = true;
    if (this.lightningPillarMesh.instanceColor) this.lightningPillarMesh.instanceColor.needsUpdate = true;
  }

  _syncCameraBasisInPlace(cameraPos = null, cameraForward = null) {
    if (cameraPos) {
      if (Array.isArray(cameraPos)) {
        this._primedCamPos.set(Number(cameraPos[0]) || 0, Number(cameraPos[1] ?? 6), Number(cameraPos[2]) || 0);
      } else if (typeof cameraPos.x === 'number') {
        this._primedCamPos.set(cameraPos.x, Number(cameraPos.y ?? 6), Number(cameraPos.z ?? 0));
      }
      this._hasPrimedCamera = true;
    } else if (this.camera?.position) {
      this._primedCamPos.copy(this.camera.position);
      this._hasPrimedCamera = true;
    }

    let gotFwd = false;
    if (cameraForward) {
      if (Array.isArray(cameraForward)) {
        this._primedCamFwd.set(Number(cameraForward[0]) || 0, Number(cameraForward[1]) || 0, Number(cameraForward[2]) || 0);
        gotFwd = this._primedCamFwd.lengthSq() > 1e-6;
      } else if (typeof cameraForward.x === 'number') {
        this._primedCamFwd.set(cameraForward.x, Number(cameraForward.y) || 0, Number(cameraForward.z) || 0);
        gotFwd = this._primedCamFwd.lengthSq() > 1e-6;
      }
    } else if (this.camera && typeof this.camera.getWorldDirection === 'function') {
      if (typeof this.camera.updateMatrixWorld === 'function') {
        this.camera.updateMatrixWorld();
      }
      this.camera.getWorldDirection(this._primedCamFwd);
      gotFwd = this._primedCamFwd.lengthSq() > 1e-6;
    }

    if (gotFwd) {
      this._primedCamFwd.normalize();
      this._hasCamFwd = true;
    } else if (!this._hasCamFwd) {
      this._primedCamFwd.set(0, -0.12, -1).normalize();
      this._hasCamFwd = true;
    }

    this._camBasisFwd.copy(this._primedCamFwd);
    if (Math.abs(this._camBasisFwd.y) > 0.985) {
      this._camBasisRight.set(1, 0, 0).cross(this._camBasisFwd).normalize();
    } else {
      this._camBasisRight.crossVectors(this._camBasisFwd, this._upAxis).normalize();
    }
    this._camBasisUp.crossVectors(this._camBasisRight, this._camBasisFwd).normalize();

    const hLen = Math.hypot(this._camBasisFwd.x, this._camBasisFwd.z);
    if (hLen > 1e-4) {
      this._camFwdXZ.x = this._camBasisFwd.x / hLen;
      this._camFwdXZ.z = this._camBasisFwd.z / hLen;
    } else {
      this._camFwdXZ.x = 0;
      this._camFwdXZ.z = -1;
    }
  }

  _distributeParticlesInCameraGoldenFrustum(count, isFastFall, isSubterranean) {
    const cam = this.camera;
    const fovDeg = cam?.isPerspectiveCamera && Number.isFinite(cam.fov) ? clamp(cam.fov, 30, 100) : 52;
    const aspect = cam?.isPerspectiveCamera && Number.isFinite(cam.aspect) ? clamp(cam.aspect, 0.6, 3.2) : 16 / 9;
    const tanHalfV = Math.tan((fovDeg * 0.5 * Math.PI) / 180.0);
    const tanHalfH = tanHalfV * aspect;

    const minDepth = isFastFall ? 5.6 : 3.6;
    const maxDepth = isSubterranean ? 26.5 : 33.6;
    const depthSpan = maxDepth - minDepth;

    const fx = this._camBasisFwd.x;
    const fy = this._camBasisFwd.y;
    const fz = this._camBasisFwd.z;
    const rx = this._camBasisRight.x;
    const ry = this._camBasisRight.y;
    const rz = this._camBasisRight.z;
    const ux = this._camBasisUp.x;
    const uy = this._camBasisUp.y;
    const uz = this._camBasisUp.z;

    const total = Math.max(1, count);
    for (let i = 0; i < count; i++) {
      const seed = this._pSeed[i];
      const uDepth = (i + 0.5) / total;
      const uHoriz = (i * 0.61803398875 + seed * 0.23) % 1.0;
      const uVert = (i * 0.38196601125 + seed * 0.41) % 1.0;

      const d = minDepth + depthSpan * Math.sqrt(uDepth);
      const inCore = i % 25 !== 24;
      const hSpread = inCore ? 0.76 : 0.88;
      const vSpread = inCore ? 0.72 : 0.85;
      const vBias = isFastFall ? 0.14 : 0.0;

      const u = (uHoriz * 2.0 - 1.0) * hSpread * d * tanHalfH;
      const vNorm = clamp((uVert * 2.0 - 1.0) * vSpread + vBias, -0.82, 0.85);
      const v = vNorm * d * tanHalfV;

      let lx = fx * d + rx * u + ux * v;
      let ly = fy * d + ry * u + uy * v;
      let lz = fz * d + rz * u + uz * v;

      if (Math.abs(fy) < 0.20) {
        const minBandY = isSubterranean ? -1.8 : -2.0;
        const maxBandY = isSubterranean ? 9.5 : 22.0;
        const maxConeY = fy * d + 0.82 * d * tanHalfV;
        const minConeY = fy * d - 0.82 * d * tanHalfV;
        const loY = Math.max(minBandY, minConeY);
        const hiY = Math.min(maxBandY, maxConeY);
        if (hiY > loY) {
          ly = clamp(ly, loY, hiY);
        }
      }

      const maxAllowedXZ = isSubterranean ? 26.8 : 34.5;
      const maxAbsXZ = Math.max(Math.abs(lx), Math.abs(lz));
      if (maxAbsXZ > maxAllowedXZ) {
        const s = maxAllowedXZ / maxAbsXZ;
        lx *= s;
        ly *= s;
        lz *= s;
      }

      const r3 = Math.hypot(lx, ly, lz);
      const minClear = isFastFall ? 5.2 : 3.55;
      if (r3 < minClear) {
        const push = minClear / Math.max(0.05, r3);
        lx *= push;
        ly *= push;
        lz *= push;
      }

      this._px[i] = lx;
      this._py[i] = ly;
      this._pz[i] = lz;
    }

    const time = this._elapsedSec;
    const cfx = this._camFwdXZ.x;
    const cfz = this._camFwdXZ.z;
    const crx = -cfz;
    const crz = cfx;
    for (let i = 0; i < this.maxSplashInstances; i++) {
      const uD = (i + 0.5) / this.maxSplashInstances;
      const uL = ((i * 0.61803398875 + this._sSeed[i] * 0.19) % 1.0) * 2.0 - 1.0;
      const dG = 4.2 + 24.5 * Math.sqrt(uD);
      const latG = uL * 0.78 * dG * Math.min(1.15, tanHalfH);
      this._sx[i] = clamp(cfx * dG + crx * latG, -31.5, 31.5);
      this._sz[i] = clamp(cfz * dG + crz * latG, -31.5, 31.5);
      this._sSeed[i] = (i * 0.371 + 0.11) % 1.0;
      const cycleStorm = Math.floor(time * (2.8 * this._sSpeed[i]) + this._sSeed[i] * 13.37);
      const cycleRain = Math.floor(time * (2.0 * this._sSpeed[i]) + this._sSeed[i] * 13.37);
      this._sCycleCache[i] = this.activeMode.includes('thunder') ? cycleStorm : cycleRain;
    }
  }

  /**
   * V18: Switches the zero-GC volumetric curtain into Subterranean F1~F6 Six-Stratum Ecological Particle Mode
   * (64 ~ 96 lightweight Tyndall dust / bioluminescent spores / river mist beads / geothermal embers /
   *  Golden-Country pollen / Starvein mithril rune dust), or 0/null to return to outdoor surface weather.
   */
  setSubterraneanStratumParticleMode(floorIndex, options = {}) {
    if (floorIndex === 'off') {
      this._subterraneanFloorIndex = 0;
      this._subterraneanExplicitlyDisabled = true;
      this.precipitationMesh.visible = false;
      this.groundSplashMesh.visible = false;
      this.godRayConesMesh.visible = false;
      this.rainbowArchMesh.visible = false;
      this.lightningPillarMesh.visible = false;
      this.activeInstanceCount = 0;
      this.totalActiveInstances = 0;
      return { active: false, floorIndex: 0, profile: null, activeParticles: 0 };
    }

    this._subterraneanExplicitlyDisabled = false;
    const normFloor = normalizeSubterraneanStratumFloor(floorIndex);
    this._subterraneanFloorIndex = normFloor;

    if (normFloor === 0) {
      if (options.primeImmediate !== false) {
        this.primeWeatherCurtainAroundCamera(
          options.cameraPos || null,
          options.cameraForward || null,
          options.weatherId || this.activeMode,
          options
        );
      }
      return {
        active: false,
        floorIndex: 0,
        profile: null,
        activeParticles: this.activeInstanceCount,
      };
    }

    const prof = SUBTERRANEAN_STRATUM_PARTICLE_PROFILES_V18[normFloor];
    this._syncCameraBasisInPlace(options.cameraPos || null, options.cameraForward || null);
    const camPos = this._hasPrimedCamera
      ? this._primedCamPos
      : { x: this._prevFocusX, y: this._prevFocusY, z: this._prevFocusZ };

    this._prevFocusX = camPos.x;
    this._prevFocusY = camPos.y;
    this._prevFocusZ = camPos.z;
    this._hasPrevFocus = true;

    const desiredCount = this.isSoftwareRenderer && !options.forceFullBudget ? prof.softwareCount : prof.particleCount;
    this._distributeParticlesInCameraGoldenFrustum(desiredCount, false, true);
    this._primedHoldFrames = 4;

    this.update(0.001, camPos, {
      subterraneanFloor: normFloor,
      cameraPos: camPos,
      cameraForward: this._primedCamFwd,
      daylightFactor: options.daylightFactor ?? 0.82,
      _fromPrime: true,
    });

    return {
      active: true,
      floorIndex: normFloor,
      floorCode: prof.floorCode,
      profileId: prof.id,
      nameZh: prof.nameZh,
      activeParticles: this.activeInstanceCount,
      profile: prof,
    };
  }

  getSubterraneanStratumParticleMode() {
    const f = this._subterraneanFloorIndex;
    const prof = f >= 1 && f <= 6 ? SUBTERRANEAN_STRATUM_PARTICLE_PROFILES_V18[f] : null;
    return {
      active: f >= 1 && f <= 6,
      floorIndex: f,
      profile: prof,
      activeParticles: this.activeInstanceCount,
    };
  }

  /**
   * V18: First-Frame-Full Camera-Frustum Weather Curtain Priming (primeWeatherCurtainAroundCamera).
   * Immediately populates all active precipitation / sakura / snow / volcanic ash / mana spore instances
   * inside the camera's forward golden composition cone (3.5m ~ 34m distance, -2m ~ +22m height band,
   * strict >= 2.8m near-clipping clearance), pre-warms ground splash ripples, and anchors the 238-segment
   * Double Rainbow Arch (summer_sunshower_rainbow_mist) and 64-segment Forked Lightning Pillar
   * (thunder_tempest_lightning) in front-side of the camera sightline on Frame 0.
   */
  primeWeatherCurtainAroundCamera(cameraPos = null, cameraForward = null, weatherId = null, options = {}) {
    if (options.camera && options.camera.isCamera) {
      this.camera = options.camera;
    }
    this._syncCameraBasisInPlace(cameraPos, cameraForward);
    const camPos = this._primedCamPos;

    if (weatherId && !options.keepSubterranean) {
      const asSubFloor = String(weatherId).toLowerCase().startsWith('stratum_f')
        ? normalizeSubterraneanStratumFloor(weatherId)
        : 0;
      if (asSubFloor > 0) {
        return this.setSubterraneanStratumParticleMode(asSubFloor, {
          ...options,
          cameraPos: camPos,
          cameraForward: this._primedCamFwd,
        });
      }
      this._subterraneanFloorIndex = 0;
    }

    if (this._subterraneanFloorIndex >= 1 && this._subterraneanFloorIndex <= 6) {
      return this.setSubterraneanStratumParticleMode(this._subterraneanFloorIndex, {
        ...options,
        cameraPos: camPos,
        cameraForward: this._primedCamFwd,
      });
    }

    const resolvedMode = resolvePhysicalWeatherKey(weatherId || this.activeMode || 'clear');
    const wDef = WEATHER_DEFINITIONS[resolvedMode] || WEATHER_DEFINITIONS.clear;
    const archetype = wDef.curtainArchetype || 'radiant_breeze_motes';
    const intensity = clamp(Number(options.weatherIntensity ?? 1.0), 0.25, 1.5);

    const baseDesired =
      typeof options.overrideCount === 'number'
        ? options.overrideCount
        : this._resolveBudgetForMode(resolvedMode);
    const count = Math.min(this.maxInstances, Math.max(0, Math.round(baseDesired * Math.min(1.25, intensity))));

    const isFastFall =
      archetype === 'slanted_rain_downpour' ||
      archetype === 'tempest_lightning_storm' ||
      archetype === 'sunshower_rainbow' ||
      archetype === 'alpine_blizzard_gale';

    this.activeMode = resolvedMode;
    this._lastPrimedArchetype = archetype;
    this._prevFocusX = camPos.x;
    this._prevFocusY = camPos.y;
    this._prevFocusZ = camPos.z;
    this._hasPrevFocus = true;
    this._primedHoldFrames = 6;

    this._distributeParticlesInCameraGoldenFrustum(count, isFastFall, false);

    const isThunder = archetype === 'tempest_lightning_storm' || resolvedMode.includes('thunder');
    const strikeId = Number(options.lightningStrikeCount ?? (this._builtBoltStrikeId > 0 ? this._builtBoltStrikeId + 1 : 1));
    const azSign = options.boltAzimuthSign ?? 1;
    this._rebuildForkedLightningTopologyInPlace(strikeId, azSign);

    const isSunshowerRainbowMode = resolvedMode === 'summer_sunshower_rainbow_mist';
    const postRainTimer = Number(options.postRainSunbreakTimer ?? 0.0);
    const isPostRainClearRainbow =
      !options.isOvercastCloudy &&
      (resolvedMode === 'clear' || resolvedMode === 'clear_radiant_breeze') &&
      postRainTimer > 0.001;
    const isRainbowMode = isSunshowerRainbowMode || isPostRainClearRainbow;

    this.update(0.001, camPos, {
      mode: resolvedMode,
      calendarWeather: options.calendarWeather || resolvedMode,
      postRainSunbreakTimer: postRainTimer,
      isOvercastCloudy: Boolean(options.isOvercastCloudy) || resolvedMode === 'cloudy',
      cloudCover: options.cloudCover ?? wDef.cloudCover,
      fogDensity: options.fogDensity,
      overrideCount: options.overrideCount,
      weatherIntensity: intensity,
      season: options.season || 'spring',
      daylightFactor: options.daylightFactor ?? 0.92,
      lightningFlash: isThunder ? Math.max(0.95, Number(options.lightningFlash ?? 0.95)) : Number(options.lightningFlash ?? 0.0),
      lightningStrikeCount: strikeId,
      boltAzimuthSign: azSign,
      rainbowArcStrength: isRainbowMode
        ? Math.max(0.94, Number(options.rainbowArcStrength ?? wDef.rainbowArcBaseStrength ?? 0.94))
        : Number(options.rainbowArcStrength ?? 0.0),
      godRayIntensity: options.godRayIntensity ?? wDef.godRayBaseStrength ?? 0.0,
      windDirectionXZ: options.windDirectionXZ,
      windSpeedMps: options.windSpeedMps ?? wDef.windSpeedMps,
      sunOffset: options.sunOffset,
      sunDir: options.sunDir,
      sunColor: options.sunColor,
      skyShadowColor: options.skyShadowColor,
      fogColor: options.fogColor,
      groundY: options.groundY ?? (camPos.y - 1.5),
      cameraPos: camPos,
      cameraForward: this._primedCamFwd,
      _fromPrime: true,
    });

    return {
      ok: true,
      mode: resolvedMode,
      v18WeatherId: resolveV18WeatherProfileId(resolvedMode),
      archetype,
      activeParticles: this.activeInstanceCount,
      activeSplashCount: this.activeSplashCount,
      activeGodRayCount: this.activeGodRayCount,
      activeRainbowCount: this.activeRainbowCount,
      activeLightningSegmentCount: this.activeLightningSegmentCount,
      totalActiveInstances: this.totalActiveInstances,
    };
  }

  _updateSubterraneanStratumParticles(clampedDt, cx, cy, cz, floorIdx, env = {}) {
    const prof = SUBTERRANEAN_STRATUM_PARTICLE_PROFILES_V18[floorIdx] || SUBTERRANEAN_STRATUM_PARTICLE_PROFILES_V18[1];
    const desired =
      typeof env.overrideCount === 'number'
        ? clamp(Math.round(env.overrideCount), 16, 96)
        : (this.isSoftwareRenderer ? prof.softwareCount : prof.particleCount);
    const count = Math.min(this.maxInstances, desired);

    this.rootGroup.visible = true;
    this.activeMode = prof.id;
    this.activeInstanceCount = count;
    this.precipitationMesh.visible = count > 0;
    this.precipitationMesh.count = count;

    this.groundSplashMesh.visible = false;
    this.groundSplashMesh.count = 0;
    this.activeSplashCount = 0;

    this._hideDoubleRainbowArchImmediate();

    this.lightningPillarMesh.visible = false;
    this.lightningPillarMesh.count = 0;
    this.activeLightningSegmentCount = 0;

    if (prof.godRayStrength > 0.01) {
      this._dirScratch.set(0.24, 0.94, 0.22).normalize();
      this._updateVolumetricGodRayCones(cx, cy, cz, this._dirScratch, 0.88, prof.godRayStrength, 'spring');
      this.godRayConesMesh.count = Math.min(4, this.maxGodRayInstances);
      this.activeGodRayCount = this.godRayConesMesh.count;
      this._godRayMat.opacity = Math.min(0.032, this._godRayMat.opacity);
    } else {
      this.godRayConesMesh.visible = false;
      this.godRayConesMesh.count = 0;
      this.activeGodRayCount = 0;
    }

    let camShiftX = 0;
    let camShiftY = 0;
    let camShiftZ = 0;
    if (this._hasPrevFocus && !env._fromPrime) {
      const dx = cx - this._prevFocusX;
      const dy = cy - this._prevFocusY;
      const dz = cz - this._prevFocusZ;
      const jumpDist = Math.hypot(dx, dz);
      if (jumpDist > TELEPORT_CURTAIN_PRIME_DISTANCE_M || Math.abs(dy) > 22.0) {
        this._syncCameraBasisInPlace(env.cameraPos || { x: cx, y: cy, z: cz }, env.cameraForward || null);
        this._distributeParticlesInCameraGoldenFrustum(count, false, true);
        this._primedHoldFrames = 6;
      } else {
        camShiftX = dx;
        camShiftY = dy;
        camShiftZ = dz;
      }
    }
    if (this._primedHoldFrames > 0 && !env._fromPrime) {
      this._primedHoldFrames--;
    }
    this._prevFocusX = cx;
    this._prevFocusY = cy;
    this._prevFocusZ = cz;
    this._hasPrevFocus = true;

    this._material.opacity = prof.opacity;
    const time = this._elapsedSec;
    const halfXZ = 28.0;
    const subRayMidY = this._hasCamFwd ? clamp(this._camBasisFwd.y * 15.0, -18.0, 12.0) : 2.5;
    const minY = subRayMidY - 14.5;
    const maxY = subRayMidY + 14.5;
    const skipSubPrimeWrap = Boolean(env._fromPrime) || this._primedHoldFrames > 0;

    const camRefX = Number.isFinite(env.cameraPos?.x) ? env.cameraPos.x : (this.camera?.position ? this.camera.position.x : cx);
    const camRefY = Number.isFinite(env.cameraPos?.y) ? env.cameraPos.y : (this.camera?.position ? this.camera.position.y : cy);
    const camRefZ = Number.isFinite(env.cameraPos?.z) ? env.cameraPos.z : (this.camera?.position ? this.camera.position.z : cz);

    for (let i = 0; i < count; i++) {
      const seed = this._pSeed[i];
      const phase = this._pPhase[i];
      const spd = this._pSpeed[i];

      let lx = this._px[i] - camShiftX;
      let ly = this._py[i] - camShiftY;
      let lz = this._pz[i] - camShiftZ;

      if (floorIdx === 1) {
        lx += Math.sin(time * 0.52 + phase) * 0.34 * clampedDt;
        ly += (-0.18 * spd + Math.cos(time * 0.48 + phase) * 0.14) * clampedDt;
        lz += Math.cos(time * 0.46 + seed * 6.28) * 0.34 * clampedDt;
        const shimmer = 0.55 + 0.45 * Math.sin(time * 1.7 + phase);
        const sz = 0.048 + 0.026 * shimmer;
        this._dummyQuat.identity();
        this._dummyScale.set(sz, sz, sz);
        const col = SUBTERRANEAN_F1_TYNDALL_DUST_PALETTE[i % SUBTERRANEAN_F1_TYNDALL_DUST_PALETTE.length];
        this._tmpColor.copy(col).multiplyScalar(0.95 + 0.35 * shimmer);
        this._pStyles[i] = STYLE_SOFT_VOLUMETRIC;
      } else if (floorIdx === 2) {
        const helix = time * (0.85 + 0.28 * spd) + phase;
        lx += Math.cos(helix) * 0.52 * clampedDt;
        ly += (0.38 + spd * 0.34) * clampedDt;
        lz += Math.sin(helix * 0.92) * 0.52 * clampedDt;
        const pulse = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(time * 2.0 + phase));
        const sz = 0.056 + 0.032 * pulse;
        this._dummyEuler.set(time * 0.5 + phase, helix, 0);
        this._dummyQuat.setFromEuler(this._dummyEuler);
        this._dummyScale.set(sz, sz * 1.18, sz);
        const col = SUBTERRANEAN_F2_MUSHROOM_SPORE_PALETTE[i % SUBTERRANEAN_F2_MUSHROOM_SPORE_PALETTE.length];
        this._tmpColor.copy(col).multiplyScalar(1.45 * pulse);
        this._pStyles[i] = (i & 1) === 0 ? STYLE_MANA_SPORE : STYLE_FIREFLY_ORB;
      } else if (floorIdx === 3) {
        lx += Math.sin(time * 0.64 + phase) * 0.48 * clampedDt;
        ly += Math.sin(time * 1.15 + phase * 1.3) * 0.24 * clampedDt;
        lz += (0.35 + Math.cos(time * 0.58 + phase) * 0.32) * clampedDt;
        const glint = 0.52 + 0.48 * Math.sin(time * 2.2 + phase);
        const sz = 0.048 + 0.028 * glint;
        this._dummyQuat.identity();
        this._dummyScale.set(sz, sz, sz);
        const col = SUBTERRANEAN_F3_DARK_RIVER_MIST_PALETTE[i % SUBTERRANEAN_F3_DARK_RIVER_MIST_PALETTE.length];
        this._tmpColor.copy(col).multiplyScalar(1.12 * glint);
        this._pStyles[i] = STYLE_FIREFLY_ORB;
      } else if (floorIdx === 4) {
        const curl = time * (1.75 + 0.42 * spd) + phase;
        lx += Math.sin(curl) * 0.78 * clampedDt;
        ly += (1.10 + spd * 0.95) * clampedDt;
        lz += Math.cos(curl * 0.9) * 0.78 * clampedDt;
        const flicker = 0.55 + 0.45 * Math.sin(time * 4.6 + phase);
        const sz = 0.046 + 0.030 * seed;
        this._dummyEuler.set(0, curl * 0.4, Math.sin(curl) * 0.28);
        this._dummyQuat.setFromEuler(this._dummyEuler);
        this._dummyScale.set(sz * 0.85, sz * 1.35, sz * 0.85);
        const col = SUBTERRANEAN_F4_GEOTHERMAL_EMBER_PALETTE[i % SUBTERRANEAN_F4_GEOTHERMAL_EMBER_PALETTE.length];
        this._tmpColor.copy(col).multiplyScalar(1.55 * flicker);
        this._pStyles[i] = STYLE_VOLCANIC_EMBER;
      } else if (floorIdx === 5) {
        const sway = time * (0.76 + 0.24 * spd) + phase;
        lx += Math.sin(sway) * 0.56 * clampedDt;
        ly += (Math.cos(sway * 1.2) * 0.28 - 0.08) * clampedDt;
        lz += Math.cos(sway * 0.85) * 0.56 * clampedDt;
        const glow = 0.58 + 0.42 * Math.sin(time * 1.65 + phase);
        const isPetalFluff = i % 3 === 0;
        const sz = isPetalFluff ? (0.072 + 0.026 * seed) : (0.054 + 0.028 * glow);
        this._dummyEuler.set(Math.sin(sway) * 0.5, sway, Math.cos(sway) * 0.4);
        this._dummyQuat.setFromEuler(this._dummyEuler);
        this._dummyScale.set(sz, isPetalFluff ? 0.022 : sz, sz * (isPetalFluff ? 0.82 : 1.0));
        const col = SUBTERRANEAN_F5_GOLDEN_POLLEN_PALETTE[i % SUBTERRANEAN_F5_GOLDEN_POLLEN_PALETTE.length];
        this._tmpColor.copy(col).multiplyScalar(1.28 * glow);
        this._pStyles[i] = isPetalFluff ? STYLE_SAKURA_PETAL : STYLE_FIREFLY_ORB;
      } else {
        const orbit = time * (0.62 + 0.22 * spd) + phase;
        lx += Math.cos(orbit) * 0.42 * clampedDt;
        ly += Math.sin(orbit * 0.75 + phase) * 0.26 * clampedDt;
        lz += Math.sin(orbit) * 0.42 * clampedDt;
        const runePulse = 0.50 + 0.50 * Math.sin(time * 2.1 + phase);
        const sz = 0.052 + 0.030 * runePulse;
        this._dummyEuler.set(orbit * 0.6, orbit, phase * 0.5);
        this._dummyQuat.setFromEuler(this._dummyEuler);
        this._dummyScale.set(sz, sz * 1.22, sz);
        const col = SUBTERRANEAN_F6_STARVEIN_RUNE_PALETTE[i % SUBTERRANEAN_F6_STARVEIN_RUNE_PALETTE.length];
        this._tmpColor.copy(col).multiplyScalar(1.42 * runePulse);
        this._pStyles[i] = STYLE_MANA_SPORE;
      }

      if (!skipSubPrimeWrap) {
        lx = wrapToroidal(lx, halfXZ);
        lz = wrapToroidal(lz, halfXZ);
        ly = wrapRange(ly, minY, maxY);
      }

      let wx = cx + lx;
      let wy = cy + ly;
      let wz = cz + lz;
      const cdx = wx - camRefX;
      const cdy = wy - camRefY;
      const cdz = wz - camRefZ;
      const cDistSq = cdx * cdx + cdy * cdy + cdz * cdz;
      if (cDistSq < 3.05 * 3.05) {
        const pushD = 4.2 + seed * 12.0;
        wx = camRefX + this._camBasisFwd.x * pushD + this._camBasisRight.x * ((seed - 0.5) * 4.0);
        wy = camRefY + this._camBasisFwd.y * pushD + this._camBasisUp.y * ((seed - 0.5) * 2.4);
        wz = camRefZ + this._camBasisFwd.z * pushD + this._camBasisRight.z * ((seed - 0.5) * 4.0);
        lx = wx - cx;
        ly = wy - cy;
        lz = wz - cz;
      }

      this._px[i] = lx;
      this._py[i] = ly;
      this._pz[i] = lz;

      this._dummyPos.set(wx, wy, wz);
      this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
      this.precipitationMesh.setMatrixAt(i, this._dummyMatrix);
      this.precipitationMesh.setColorAt(i, this._tmpColor);
    }

    this.culledShelteredParticleCount = 0;
    this.precipitationMesh.instanceMatrix.needsUpdate = true;
    if (this.precipitationMesh.instanceColor) this.precipitationMesh.instanceColor.needsUpdate = true;
    this._styleAttribute.needsUpdate = true;
    this.totalActiveInstances = this.activeInstanceCount + this.activeGodRayCount;
  }

  /**
   * Simulates and uploads all 5 pre-allocated volumetric weather curtain layers in Zero-GC.
   */
  update(dt, focusPos, env = {}) {
    if (!this.precipitationMesh) return;

    const clampedDt = clamp(Number(dt) || 1 / 60, 0.0001, 0.1);
    this._elapsedSec += clampedDt;

    const cx = Number.isFinite(focusPos?.x) ? focusPos.x : 0;
    const cy = Number.isFinite(focusPos?.y) ? focusPos.y : 6;
    const cz = Number.isFinite(focusPos?.z) ? focusPos.z : 0;

    if (env.cameraPos || env.cameraForward || this.camera) {
      this._syncCameraBasisInPlace(env.cameraPos || null, env.cameraForward || null);
    }

    const explicitSubFloor = env.subterraneanFloor !== undefined
      ? normalizeSubterraneanStratumFloor(env.subterraneanFloor)
      : this._subterraneanFloorIndex;
    const inSubQuadrant = Math.abs(cx) > 1600 || Math.abs(cz) > 1600 || cy < -25;

    if (this._subterraneanExplicitlyDisabled && inSubQuadrant && explicitSubFloor === 0) {
      this.rootGroup.visible = false;
      this.precipitationMesh.visible = false;
      this.activeInstanceCount = 0;
      this.totalActiveInstances = 0;
      return;
    }

    if (explicitSubFloor >= 1 && explicitSubFloor <= 6) {
      this._updateSubterraneanStratumParticles(clampedDt, cx, cy, cz, explicitSubFloor, env);
      return;
    }
    if (inSubQuadrant) {
      const autoFloor = cy > -60 ? 1 : cy > -110 ? 2 : cy > -160 ? 3 : cy > -210 ? 4 : cy > -260 ? 5 : 6;
      this._updateSubterraneanStratumParticles(clampedDt, cx, cy, cz, autoFloor, env);
      return;
    }
    this.rootGroup.visible = true;

    const rawMode = env.mode || 'clear';
    const wDef = WEATHER_DEFINITIONS[rawMode] || WEATHER_DEFINITIONS.clear;
    const archetype = wDef.curtainArchetype || 'radiant_breeze_motes';
    const season = env.season || 'autumn';
    const intensity = clamp(Number(env.weatherIntensity ?? 1.0), 0.0, 1.5);

    const baseDesired =
      typeof env.overrideCount === 'number'
        ? env.overrideCount
        : this._resolveBudgetForMode(rawMode);
    const count = Math.min(
      this.maxInstances,
      Math.max(0, Math.round(baseDesired * (intensity <= 0.001 ? 0 : Math.max(0.25, Math.min(1.25, intensity)))))
    );

    this.activeMode = rawMode;
    this.activeInstanceCount = count;
    this.precipitationMesh.count = count;

    // Fixed +/-36m x 28m camera-following toroidal volume
    const halfXZ = this.toroidalHalfSpanXZ; // 36.0m
    const minY = this.toroidalMinY;         // -4.0m
    const maxY = this.toroidalMaxY;         // +24.0m

    const isFastFallArch =
      archetype === 'slanted_rain_downpour' ||
      archetype === 'tempest_lightning_storm' ||
      archetype === 'sunshower_rainbow' ||
      archetype === 'alpine_blizzard_gale';

    let camShiftX = 0;
    let camShiftY = 0;
    let camShiftZ = 0;
    if (!env._fromPrime) {
      const jumpedOver28m =
        this._hasPrevFocus &&
        (Math.hypot(cx - this._prevFocusX, cz - this._prevFocusZ) > TELEPORT_CURTAIN_PRIME_DISTANCE_M ||
          Math.abs(cy - this._prevFocusY) > TELEPORT_CURTAIN_PRIME_DISTANCE_M);
      const archetypeSwitched = this._lastPrimedArchetype !== archetype;

      if (!this._hasPrevFocus || jumpedOver28m || archetypeSwitched) {
        this._syncCameraBasisInPlace(env.cameraPos || { x: cx, y: cy, z: cz }, env.cameraForward || null);
        this._distributeParticlesInCameraGoldenFrustum(count, isFastFallArch, false);
        this._lastPrimedArchetype = archetype;
        this._primedHoldFrames = 5;
        if (jumpedOver28m && (archetype === 'tempest_lightning_storm' || rawMode.includes('thunder'))) {
          this._rebuildForkedLightningTopologyInPlace((this._builtBoltStrikeId || 1) + 1, env.boltAzimuthSign ?? 1);
        }
      } else {
        camShiftX = cx - this._prevFocusX;
        camShiftY = cy - this._prevFocusY;
        camShiftZ = cz - this._prevFocusZ;
      }
    }
    if (this._primedHoldFrames > 0 && !env._fromPrime) {
      this._primedHoldFrames--;
    }
    this._prevFocusX = cx;
    this._prevFocusY = cy;
    this._prevFocusZ = cz;
    this._hasPrevFocus = true;

    const time = this._elapsedSec;
    const daylightFactor = clamp(Number(env.daylightFactor ?? 0.9), 0.05, 1.2);
    const nightT = clamp(1.0 - (daylightFactor - 0.24) / 0.56, 0.0, 1.0);
    const diurnalSurfaceLight = THREE.MathUtils.lerp(clamp(daylightFactor, 0.42, 1.06), 0.26, nightT);
    const lightningFlash = clamp(Number(env.lightningFlash ?? 0.0), 0.0, 1.35);
    const groundOffsetY = clamp((Number(env.groundY ?? (cy - 1.5))) - cy, -6.0, 1.5);

    // Physical 3D wind vector
    const windDirX = Number.isFinite(env.windDirectionXZ?.x) ? env.windDirectionXZ.x : 0.866;
    const windDirZ = Number.isFinite(env.windDirectionXZ?.z) ? env.windDirectionXZ.z : 0.5;
    const baseWindSpeed = Number(env.windSpeedMps ?? wDef.windSpeedMps ?? 4.0) * clamp(intensity, 0.3, 1.35);
    const gustFactor = 0.86 + 0.26 * Math.sin(time * 0.95) + 0.12 * Math.cos(time * 2.15);
    const windVx = windDirX * baseWindSpeed * gustFactor;
    const windVz = windDirZ * baseWindSpeed * gustFactor;
    this._windVecScratch.set(windVx, 0, windVz);

    // Sun direction & particle uniforms (reads live CelestialSkyAndAuroraDome3D sunDir when linked)
    const skySun = env.skyDome?.getSunDirection?.() || env.skyDome?.uniforms?.uSunDir?.value || null;
    if (env.trueSolarDir && env.trueSolarDir.lengthSq?.() > 0.01) {
      this._dirScratch.copy(env.trueSolarDir).normalize();
    } else if (skySun && skySun.lengthSq?.() > 0.01) {
      this._dirScratch.copy(skySun).normalize();
    } else if (env.sunDir && env.sunDir.lengthSq?.() > 0.01) {
      this._dirScratch.copy(env.sunDir).normalize();
    } else if (env.sunOffset && env.sunOffset.lengthSq?.() > 0.01) {
      this._dirScratch.copy(env.sunOffset).normalize();
    } else {
      this._dirScratch.set(0.64, 0.44, 0.52).normalize();
    }
    this._particleUniforms.uParticleSunDir.value.copy(this._dirScratch);

    if (env.sunColor?.isColor) {
      this._particleUniforms.uParticleSunColor.value.copy(env.sunColor);
    } else {
      this._particleUniforms.uParticleSunColor.value.set(nightT > 0.5 ? '#a4caff' : '#fff0d4');
    }
    if (env.skyShadowColor?.isColor) {
      this._particleUniforms.uParticleSkyShadowColor.value.copy(env.skyShadowColor);
    } else {
      this._particleUniforms.uParticleSkyShadowColor.value.set(
        nightT > 0.5 ? '#2c4872' : season === 'winter' ? '#6ca4dc' : '#5e8cc0'
      );
    }
    if (env.fogColor?.isColor) {
      this._particleUniforms.uParticleHorizonHazeColor.value.copy(env.fogColor);
    } else {
      this._particleUniforms.uParticleHorizonHazeColor.value.set(nightT > 0.5 ? '#12203c' : '#739bc2');
    }
    this._particleUniforms.uParticleDaylight.value = daylightFactor;
    this._particleUniforms.uParticleLightning.value = Math.min(1.0, lightningFlash);

    // Compute wind-tilted rain & blizzard streak quaternions safely (zero NaN)
    const isStormRain = archetype === 'tempest_lightning_storm';
    const rainFallVy = isStormRain ? 26.0 : archetype === 'sunshower_rainbow' ? 16.5 : 21.0;
    this._streakAxisScratch.set(-windVx * 0.42, rainFallVy, -windVz * 0.42);
    safeSetQuatFromUpToDir(this._windTiltQuat, this._upAxis, this._streakAxisScratch);

    this._streakAxisScratch.set(-windVx, 9.2, -windVz);
    safeSetQuatFromUpToDir(this._blizzardTiltQuat, this._upAxis, this._streakAxisScratch);

    // Update Layer 2: GroundSplashRipples (water-surface gated & low-glare <= 0.052)
    const splashActive = Boolean(wDef.hasGroundSplashRipples);
    this._updateGroundSplashRipples(
      clampedDt,
      cx,
      cy,
      cz,
      groundOffsetY,
      splashActive,
      isStormRain,
      intensity,
      nightT,
      Math.min(1.0, lightningFlash),
      archetype === 'sunshower_rainbow' || rawMode === 'summer_sunshower_rainbow_mist',
      env.waterLevelY ?? null
    );

    // Update Layer 3: VolumetricGodRayCones
    const godRayStrength = Number(env.godRayIntensity ?? wDef.godRayBaseStrength ?? 0.0) * intensity;
    this._updateVolumetricGodRayCones(cx, cy, cz, this._dirScratch, daylightFactor, godRayStrength, season);

    // Update Layer 4: V19 Continuous Seamless Volumetric Double Rainbow Arch (strictly gated)
    const rainbowStrength =
      rawMode === 'summer_sunshower_rainbow_mist'
        ? Math.max(Number(env.rainbowArcStrength ?? 0.0), Number(wDef.rainbowArcBaseStrength ?? 0.94) * intensity)
        : Number(env.rainbowArcStrength ?? 0.0);
    this._updateSkyDoubleRainbowArch(cx, cy, cz, this._dirScratch, daylightFactor, rainbowStrength, env, clampedDt);

    // Update Layer 5: Jagged Forked Micro-Voxel Distant Lightning Pillar
    this._updateForkedLightningPillar(
      cx,
      cy,
      cz,
      lightningFlash,
      env.lightningStrikeCount ?? 1,
      env.boltAzimuthSign ?? 1
    );

    if (count <= 0) {
      this.precipitationMesh.visible = false;
      this.totalActiveInstances =
        this.activeSplashCount +
        this.activeGodRayCount +
        this.activeRainbowCount +
        this.activeLightningSegmentCount;
      return;
    }
    this.precipitationMesh.visible = true;
    this._material.opacity =
      archetype === 'spirit_fog_godrays' || archetype === 'necro_graveyard_mist'
        ? 0.72
        : archetype === 'radiant_breeze_motes'
          ? 0.68
          : 0.93;

    const shelterCheckRequired =
      _roofShelterVolumes.length > 0 &&
      (archetype === 'slanted_rain_downpour' ||
        archetype === 'tempest_lightning_storm' ||
        archetype === 'sunshower_rainbow' ||
        archetype === 'sinusoidal_snow_flurry' ||
        archetype === 'alpine_blizzard_gale' ||
        archetype === 'volcanic_ash_and_embers' ||
        archetype === 'blossom_petal_vortex' ||
        archetype === 'amber_maple_gale' ||
        archetype === 'highland_gale');
    const shelterFallSpeed =
      archetype === 'tempest_lightning_storm' || archetype === 'slanted_rain_downpour' || archetype === 'sunshower_rainbow'
        ? rainFallVy
        : archetype === 'alpine_blizzard_gale'
          ? 9.2
          : 2.2;
    const shelterWindSlopeX = shelterCheckRequired ? (windVx * 0.42) / Math.max(1.5, shelterFallSpeed) : 0.0;
    const shelterWindSlopeZ = shelterCheckRequired ? (windVz * 0.42) / Math.max(1.5, shelterFallSpeed) : 0.0;
    let culledParticles = 0;

    for (let i = 0; i < count; i++) {
      const seed = this._pSeed[i];
      const phase = this._pPhase[i];
      const spd = this._pSpeed[i];

      let lx = this._px[i] - camShiftX;
      let ly = this._py[i] - camShiftY;
      let lz = this._pz[i] - camShiftZ;

      const radialNorm = clamp(Math.hypot(lx, lz) / halfXZ, 0.0, 1.0);
      const depthScale = 0.88 + 0.30 * seed + 0.14 * radialNorm;

      if (archetype === 'blossom_petal_vortex') {
        const vortexAngle = time * (1.28 + 0.45 * spd) + phase;
        const spiralVx = windVx * 0.45 + Math.cos(vortexAngle) * 1.65;
        const spiralVz = windVz * 0.45 + Math.sin(vortexAngle * 0.88) * 1.45;
        const thermalVy = -0.82 * spd + Math.sin(time * 2.1 + phase * 1.4) * 0.42;

        lx += spiralVx * clampedDt;
        ly += thermalVy * clampedDt;
        lz += spiralVz * clampedDt;

        this._dummyEuler.set(
          Math.sin(time * 2.35 * spd + phase) * 0.98,
          vortexAngle * 1.15,
          Math.cos(time * 2.8 + phase) * 1.08
        );
        this._dummyQuat.setFromEuler(this._dummyEuler);
        const petalSize = (0.155 + seed * 0.085) * depthScale;
        this._dummyScale.set(petalSize, 0.032, petalSize * 0.82);

        this._normalScratch.set(0, 1, 0).applyQuaternion(this._dummyQuat);
        const tumbleCatch = 1.02 + 0.36 * Math.max(0, this._normalScratch.dot(this._dirScratch));
        const basePetal = SAKURA_AND_SPIRIT_PETAL_PALETTE[this._pPaletteIdx[i] % SAKURA_AND_SPIRIT_PETAL_PALETTE.length];
        this._tmpColor.copy(basePetal).multiplyScalar(diurnalSurfaceLight * tumbleCatch);
        this._pStyles[i] = STYLE_SAKURA_PETAL;
      } else if (archetype === 'amber_maple_gale' || archetype === 'highland_gale') {
        const pendulum = Math.sin(time * (1.55 + 0.35 * spd) + phase);
        const stallLift = Math.abs(pendulum) * 0.54;
        const fallRate = Math.max(0.34, 1.20 - stallLift) * spd;

        lx += (windVx * 0.52 + pendulum * 1.6) * clampedDt;
        ly -= fallRate * clampedDt;
        lz += (windVz * 0.52 + Math.cos(time * 1.24 + phase) * 1.15) * clampedDt;

        this._dummyEuler.set(
          pendulum * 0.94 + time * 0.85 * spd,
          time * 1.44 * spd + seed * 6.28,
          Math.sin(time * 2.25 + phase) * 0.96
        );
        this._dummyQuat.setFromEuler(this._dummyEuler);
        const leafScale = (0.140 + seed * 0.072) * depthScale;
        this._dummyScale.set(leafScale, 0.024, leafScale * 0.84);

        this._normalScratch.set(0, 1, 0).applyQuaternion(this._dummyQuat);
        const leafCatch = 0.80 + 0.34 * Math.max(0, this._normalScratch.dot(this._dirScratch));
        const baseLeaf = AUTUMN_MAPLE_PALETTE[this._pPaletteIdx[i] % AUTUMN_MAPLE_PALETTE.length];
        this._tmpColor.copy(baseLeaf).multiplyScalar(diurnalSurfaceLight * leafCatch);
        this._pStyles[i] = STYLE_MAPLE_LEAF;
      } else if (
        archetype === 'slanted_rain_downpour' ||
        archetype === 'tempest_lightning_storm' ||
        archetype === 'sunshower_rainbow'
      ) {
        const isSunshower = archetype === 'sunshower_rainbow';
        const velMult = 0.86 + 0.34 * spd;
        lx += windVx * 0.42 * velMult * clampedDt;
        ly -= rainFallVy * velMult * clampedDt;
        lz += windVz * 0.42 * velMult * clampedDt;

        this._dummyQuat.copy(this._windTiltQuat);
        const streakLen = ((isStormRain ? 1.44 : isSunshower ? 1.04 : 1.36) + seed * 0.48) * (0.94 + 0.20 * radialNorm);
        const streakW = isSunshower ? (0.028 + 0.006 * seed) : (0.036 + 0.008 * seed);
        this._dummyScale.set(streakW, streakLen, streakW);

        const flashBoost = 1.0 + Math.min(1.2, lightningFlash) * 1.75;
        const rainLight = THREE.MathUtils.lerp(isSunshower ? 1.08 : 0.96, 0.42, nightT);
        const sheen = (0.76 + 0.38 * seed) * rainLight * flashBoost;
        if (isSunshower) {
          this._tmpColor.setRGB(sheen * 1.10, sheen * 1.04, sheen * 0.92);
        } else {
          this._tmpColor.setRGB(sheen * 0.95, sheen * 1.08, sheen * 1.25);
        }
        this._pStyles[i] = STYLE_RAIN_STREAK;
      } else if (archetype === 'sinusoidal_snow_flurry') {
        const driftX = windVx * 0.32 + Math.sin(time * 0.96 + phase) * 1.05;
        const driftZ = windVz * 0.32 + Math.cos(time * 0.84 + phase * 1.25) * 0.95;
        const fallVy = 1.32 + spd * 0.86 + 0.28 * Math.sin(time * 1.65 + phase);

        lx += driftX * clampedDt;
        ly -= fallVy * clampedDt;
        lz += driftZ * clampedDt;

        this._dummyEuler.set(time * 0.9 * spd + phase, time * 1.1 * spd + seed * 6.28, time * 0.7 + phase);
        this._dummyQuat.setFromEuler(this._dummyEuler);
        const flakeSize = (0.096 + seed * 0.064) * depthScale;
        this._dummyScale.set(flakeSize, flakeSize, flakeSize * 0.36);

        const snowCol = SNOW_CRYSTAL_PALETTE[this._pPaletteIdx[i] % SNOW_CRYSTAL_PALETTE.length];
        this._tmpColor.copy(snowCol).multiplyScalar(diurnalSurfaceLight * (0.86 + 0.26 * seed));
        this._pStyles[i] = STYLE_HEX_SNOW;
      } else if (archetype === 'alpine_blizzard_gale') {
        const surge = 0.88 + 0.28 * spd;
        lx += windVx * surge * clampedDt;
        ly += (-9.2 * surge + Math.sin(time * 4.2 + phase) * 1.35) * clampedDt;
        lz += windVz * surge * clampedDt;

        if ((i & 1) === 0) {
          this._dummyQuat.copy(this._blizzardTiltQuat);
          this._dummyScale.set(0.046, (0.64 + seed * 0.44) * depthScale, 0.046);
          this._pStyles[i] = STYLE_RAIN_STREAK;
        } else {
          this._dummyEuler.set(time * 3.8 + phase, time * 4.4 + seed * 6.28, phase);
          this._dummyQuat.setFromEuler(this._dummyEuler);
          const crystalSize = (0.102 + seed * 0.068) * depthScale;
          this._dummyScale.set(crystalSize, crystalSize, crystalSize * 0.40);
          this._pStyles[i] = STYLE_HEX_SNOW;
        }
        const iceBri = diurnalSurfaceLight * (0.84 + 0.24 * seed);
        this._tmpColor.setRGB(0.84 * iceBri, 0.93 * iceBri, 1.06 * iceBri);
      } else if (archetype === 'volcanic_ash_and_embers') {
        const isRisingEmber = i % 4 === 0;
        if (!isRisingEmber) {
          const flutter = Math.sin(time * (1.42 + 0.34 * spd) + phase);
          const fallSpeed = Math.max(0.30, (0.94 - Math.abs(flutter) * 0.36) * spd);

          lx += (windVx * 0.32 + flutter * 1.18) * clampedDt;
          ly -= fallSpeed * clampedDt;
          lz += (windVz * 0.32 + Math.cos(time * 1.14 + phase) * 0.92) * clampedDt;

          this._dummyEuler.set(flutter * 0.88 + time * 0.78 * spd, time * 1.24 * spd + seed * 6.28, phase);
          this._dummyQuat.setFromEuler(this._dummyEuler);
          const ashSize = (0.104 + seed * 0.062) * depthScale;
          this._dummyScale.set(ashSize, 0.024, ashSize * 0.82);

          const ashTone = VOLCANIC_ASH_PALETTE[this._pPaletteIdx[i] % VOLCANIC_ASH_PALETTE.length];
          this._tmpColor.copy(ashTone).multiplyScalar(THREE.MathUtils.lerp(0.96, 0.56, nightT));
          this._pStyles[i] = STYLE_VOLCANIC_ASH;
        } else {
          const curlAngle = time * (2.1 + 0.52 * spd) + phase;
          lx += (Math.sin(curlAngle) * 1.25 + windVx * 0.18) * clampedDt;
          ly += (1.55 + spd * 1.65) * clampedDt;
          lz += (Math.cos(curlAngle * 0.92) * 1.20 + windVz * 0.18) * clampedDt;

          const flicker = 0.56 + 0.44 * Math.pow(0.5 + 0.5 * Math.sin(time * 5.4 + phase), 1.6);
          const sparkSize = (0.068 + 0.048 * seed) * depthScale;
          this._dummyEuler.set(0, curlAngle * 0.5, Math.sin(curlAngle) * 0.35);
          this._dummyQuat.setFromEuler(this._dummyEuler);
          this._dummyScale.set(sparkSize * 0.85, sparkSize * 1.42, sparkSize * 0.85);

          const emberCol = VOLCANIC_EMBER_PALETTE[this._pPaletteIdx[i] % VOLCANIC_EMBER_PALETTE.length];
          this._tmpColor.copy(emberCol).multiplyScalar(1.52 * flicker);
          this._pStyles[i] = STYLE_VOLCANIC_EMBER;
        }
      } else if (archetype === 'isekai_mana_spores' || archetype === 'summer_fireflies') {
        const isSpores = archetype === 'isekai_mana_spores';
        const helix = time * (1.15 + 0.35 * spd) + phase;
        lx += (Math.cos(helix) * 0.92 + windVx * 0.15) * clampedDt;
        ly += (isSpores ? (0.95 + spd * 0.85) : Math.sin(time * 1.55 + phase) * 0.48) * clampedDt;
        lz += (Math.sin(helix * 0.94) * 0.92 + windVz * 0.15) * clampedDt;

        const rawPulse = 0.5 + 0.5 * Math.sin(time * (2.1 + spd * 1.2) + phase);
        const pulse = 0.32 + 0.68 * (rawPulse * rawPulse);
        const orbSize = (0.095 + 0.075 * pulse) * depthScale;
        this._dummyEuler.set(time * 0.8 + phase, helix, phase * 0.5);
        this._dummyQuat.setFromEuler(this._dummyEuler);
        this._dummyScale.set(orbSize, orbSize * (isSpores ? 1.24 : 1.0), orbSize);

        const pal = isSpores ? ISEKAI_MANA_SPORE_PALETTE : SUMMER_FIREFLY_PALETTE;
        const baseCol = pal[this._pPaletteIdx[i] % pal.length];
        const nightBoost = daylightFactor < 0.55 ? 1.52 : 1.16;
        this._tmpColor.copy(baseCol).multiplyScalar(1.38 * pulse * nightBoost);
        this._pStyles[i] = isSpores ? STYLE_MANA_SPORE : STYLE_FIREFLY_ORB;
      } else if (archetype === 'eclipse_crimson_miasma') {
        const coil = time * (0.92 + 0.38 * spd) + phase;
        lx += (Math.sin(coil) * 1.15 + windVx * 0.24) * clampedDt;
        ly += (0.42 * Math.sin(time * 1.2 + phase) + (i % 3 === 0 ? 0.68 : -0.34)) * clampedDt;
        lz += (Math.cos(coil * 0.88) * 1.15 + windVz * 0.24) * clampedDt;

        const pulse = 0.54 + 0.46 * Math.sin(time * 1.85 + phase);
        const mSize = (0.16 + 0.14 * seed) * depthScale;
        this._dummyEuler.set(coil * 0.4, coil, phase);
        this._dummyQuat.setFromEuler(this._dummyEuler);
        this._dummyScale.set(mSize * 1.25, mSize * 0.85, mSize * 1.25);

        const mCol = ECLIPSE_CRIMSON_MIASMA_PALETTE[this._pPaletteIdx[i] % ECLIPSE_CRIMSON_MIASMA_PALETTE.length];
        this._tmpColor.copy(mCol).multiplyScalar(1.28 * pulse);
        this._pStyles[i] = STYLE_ECLIPSE_MIASMA;
      } else if (archetype === 'spirit_fog_godrays' || archetype === 'necro_graveyard_mist') {
        const isSpiritFog = archetype === 'spirit_fog_godrays';
        lx += (Math.sin(time * 0.38 + phase) * 0.46 + windVx * 0.14) * clampedDt;
        lz += (Math.cos(time * 0.34 + seed * 6.28) * 0.46 + windVz * 0.14) * clampedDt;
        if (this._primedHoldFrames > 0 && isSpiritFog) {
          ly += Math.sin(time * 0.65 + phase) * 0.18 * clampedDt;
        } else {
          const hoverBand = 0.24 + seed * (isSpiritFog ? 3.8 : 1.6) + Math.sin(time * 0.65 + phase) * 0.22;
          ly = THREE.MathUtils.lerp(ly, groundOffsetY + hoverBand, isSpiritFog ? 0.08 : 0.35);
        }

        const wispW = (1.85 + seed * 1.75) * depthScale;
        const wispH = (0.44 + seed * 0.36) * (0.86 + 0.14 * Math.sin(time * 0.82 + phase));
        this._dummyEuler.set(0, time * 0.10 * ((i & 1) === 0 ? 1 : -1) + phase, 0);
        this._dummyQuat.setFromEuler(this._dummyEuler);
        this._dummyScale.set(wispW, wispH, wispW * 0.88);

        const pal = isSpiritFog ? VALLEY_SPIRIT_FOG_PALETTE : NECRO_MIST_PALETTE;
        const mistBase = pal[this._pPaletteIdx[i] % pal.length];
        const mistLum = THREE.MathUtils.lerp(isSpiritFog ? 0.88 : 0.76, 0.44, nightT);
        this._tmpColor.copy(mistBase).multiplyScalar(mistLum);
        this._pStyles[i] = STYLE_NECRO_MIST;
      } else {
        // 'radiant_breeze_motes': Warm golden sunlit breeze dust motes
        lx += (windVx * 0.22 + Math.sin(time * 0.68 + phase) * 0.52) * clampedDt;
        ly += Math.cos(time * 0.54 + phase * 1.3) * 0.26 * clampedDt;
        lz += (windVz * 0.22 + Math.cos(time * 0.62 + seed * 6.28) * 0.52) * clampedDt;

        const shimmer = 0.48 + 0.52 * Math.sin(time * 1.95 + phase);
        const moteSize = (0.056 + 0.036 * shimmer) * depthScale;
        this._dummyQuat.identity();
        this._dummyScale.set(moteSize, moteSize, moteSize);
        const moteLight = shimmer * diurnalSurfaceLight;
        this._tmpColor.setRGB(1.16 * moteLight, 0.98 * moteLight, 0.74 * moteLight);
        this._pStyles[i] = STYLE_SOFT_VOLUMETRIC;
      }

      // Seamless camera-frustum-centered toroidal wrapping (preserves lower-frustum cone on pitched-down shots)
      const skipOutPrimeWrap = Boolean(env._fromPrime) || this._primedHoldFrames > 0;
      if (!skipOutPrimeWrap) {
        lx = wrapToroidal(lx, halfXZ);
        lz = wrapToroidal(lz, halfXZ);
        if (archetype !== 'spirit_fog_godrays' && archetype !== 'necro_graveyard_mist') {
          const rayMidY = this._hasCamFwd ? clamp(this._camBasisFwd.y * 18.5, -22.0, 14.0) : 10.0;
          const wrapLoY = this._hasCamFwd ? rayMidY - 18.5 : minY;
          const wrapHiY = this._hasCamFwd ? rayMidY + 18.5 : maxY;
          ly = wrapRange(ly, wrapLoY, wrapHiY);
        }
      }

      let wx = cx + lx;
      let wy = cy + ly;
      let wz = cz + lz;

      const camRefX = Number.isFinite(env.cameraPos?.x) ? env.cameraPos.x : (this.camera?.position ? this.camera.position.x : cx);
      const camRefY = Number.isFinite(env.cameraPos?.y) ? env.cameraPos.y : (this.camera?.position ? this.camera.position.y : cy);
      const camRefZ = Number.isFinite(env.cameraPos?.z) ? env.cameraPos.z : (this.camera?.position ? this.camera.position.z : cz);
      const cdx = wx - camRefX;
      const cdy = wy - camRefY;
      const cdz = wz - camRefZ;
      if (cdx * cdx + cdy * cdy + cdz * cdz < 2.98 * 2.98) {
        const pushD = (isFastFallArch ? 5.8 : 4.4) + seed * 14.0;
        const latJit = ((i * 0.61803398875) % 1.0 - 0.5) * 5.0;
        wx = camRefX + this._camBasisFwd.x * pushD + this._camBasisRight.x * latJit;
        wy = camRefY + this._camBasisFwd.y * pushD + this._camBasisUp.y * ((seed - 0.5) * 3.0);
        wz = camRefZ + this._camBasisFwd.z * pushD + this._camBasisRight.z * latJit;
        const ndx = wx - camRefX;
        const ndy = wy - camRefY;
        const ndz = wz - camRefZ;
        const nDist = Math.hypot(ndx, ndy, ndz);
        if (nDist < 2.90) {
          const sPush = 2.95 / Math.max(0.05, nDist);
          wx = camRefX + ndx * sPush;
          wy = camRefY + ndy * sPush;
          wz = camRefZ + ndz * sPush;
        }
        lx = wx - cx;
        ly = wy - cy;
        lz = wz - cz;
      }

      this._px[i] = lx;
      this._py[i] = ly;
      this._pz[i] = lz;

      if (shelterCheckRequired && _isWorldPointShelteredFast(wx, wy, wz, shelterWindSlopeX, shelterWindSlopeZ, 0.85)) {
        culledParticles++;
        this._dummyPos.set(wx, -9999, wz);
        this._dummyScale.set(0.0001, 0.0001, 0.0001);
        this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
        this.precipitationMesh.setMatrixAt(i, this._dummyMatrix);
        continue;
      }

      this._dummyPos.set(wx, wy, wz);
      this._dummyMatrix.compose(this._dummyPos, this._dummyQuat, this._dummyScale);
      this.precipitationMesh.setMatrixAt(i, this._dummyMatrix);
      this.precipitationMesh.setColorAt(i, this._tmpColor);
    }

    this.culledShelteredParticleCount = culledParticles;
    this.precipitationMesh.instanceMatrix.needsUpdate = true;
    if (this.precipitationMesh.instanceColor) {
      this.precipitationMesh.instanceColor.needsUpdate = true;
    }
    this._styleAttribute.needsUpdate = true;

    this.totalActiveInstances =
      this.activeInstanceCount +
      this.activeSplashCount +
      this.activeGodRayCount +
      this.activeRainbowCount +
      this.activeLightningSegmentCount;
  }

  _createTieredCurtainMaterialVariant(tier) {
    const spec = _getCompiledCurtainVariantSpec(tier);
    const pUniforms = this._particleUniforms;
    const cUniforms = this._curtainUniforms;
    const mat = new THREE.MeshBasicMaterial({
      name: `VolumetricCurtain_${spec.cacheKey}`,
      color: 0xffffff,
      transparent: true,
      opacity: this._material ? this._material.opacity : 0.92,
      depthWrite: false,
    });
    mat.customProgramCacheKey = () => spec.programCacheKey;
    mat.onBeforeCompile = (shader) => {
      for (let i = 0; i < spec.uniformNames.length; i += 1) {
        const uName = spec.uniformNames[i];
        shader.uniforms[uName] = _curtainHasOwn(cUniforms, uName)
          ? cUniforms[uName]
          : pUniforms[uName];
      }
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', spec.vertexCommon)
        .replace('#include <begin_vertex>', spec.vertexBegin);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', spec.fragmentCommon)
        .replace('#include <color_fragment>', spec.fragmentColor);
      mat.userData.lastCompiledShader = shader;
      mat.userData.compileCount = (mat.userData.compileCount || 0) + 1;
    };
    mat.userData = mat.userData || {};
    mat.userData.curtainShaderTier = spec.tier;
    mat.userData.shaderCacheKey = spec.cacheKey;
    mat.userData.shaderWorkload = spec.shaderWorkload;
    mat.userData.compileCount = 0;
    this._shaderThrashGuard.protectMaterial(mat, spec.defines, {
      name: mat.name,
      cacheKey: spec.cacheKey,
      tier: spec.tier,
      featureMask: 0,
      materialRole: CURTAIN_MATERIAL_ROLE,
    });
    const entry = Object.freeze({ tier: spec.tier, level: spec.level, spec, material: mat });
    this._shaderVariantCache.set(spec.tier, entry);
    this._shaderVariantCreatedCount += 1;
    return entry;
  }

  _disposeTieredVariantEntry(tier) {
    const entry = this._shaderVariantCache.get(tier);
    if (!entry) return false;
    this._shaderVariantCache.delete(tier);
    this._shaderThrashGuard.unprotectMaterial(entry.material);
    entry.material.dispose();
    this._shaderVariantDisposedCount += 1;
    return true;
  }

  _releaseTieredVariantsAbove(maxLevel) {
    const released = [];
    for (let i = 0; i < CURTAIN_TIER_ORDER.length; i += 1) {
      const tier = CURTAIN_TIER_ORDER[i];
      if (SHADER_QUALITY_PRESETS[tier].level > maxLevel && this._disposeTieredVariantEntry(tier)) {
        released.push(tier);
      }
    }
    return released.length > 0 ? Object.freeze(released) : CURTAIN_EMPTY_ARRAY;
  }

  _revertToLegacyCurtainMaterial(releaseAll) {
    const hadTier = this._activeShaderTier !== null;
    if (
      hadTier &&
      this.precipitationMesh &&
      this._legacyMaterial &&
      this._legacyMaterial.isMaterial
    ) {
      if (this._material) {
        this._legacyMaterial.opacity = this._material.opacity;
        this._legacyMaterial.visible = this._material.visible;
      }
      this._material = this._legacyMaterial;
      this.precipitationMesh.material = this._legacyMaterial;
    }
    this._curtainUniforms.uCurtainRain01.value = 1.0;
    this._activeShaderTier = null;
    this._curtainTierEnabled = false;
    this._lastAppliedTick = null;
    this._lastAppliedSeconds = null;
    this._lastAppliedRequestedTier = null;
    this._lastAppliedTierClamped = false;
    const releasedTiers = releaseAll ? this._releaseTieredVariantsAbove(-1) : CURTAIN_EMPTY_ARRAY;
    return { reverted: hadTier, releasedTiers };
  }

  _readInstanceBudgetSnapshot() {
    return Object.freeze({
      maxInstances: this.maxInstances,
      activeInstances: this.activeInstanceCount,
      meshCount: this.precipitationMesh ? this.precipitationMesh.count : 0,
      modeBudget: this._resolveBudgetForMode(this.activeMode),
      totalActiveInstances: this.totalActiveInstances,
      modified: false,
    });
  }

  _hasValidCurtainMaterialBinding() {
    if (
      !this.precipitationMesh ||
      !this._material ||
      !this._legacyMaterial ||
      !this.precipitationMesh.material ||
      !this.precipitationMesh.material.isMaterial ||
      !this._legacyMaterial.isMaterial
    ) {
      return 'missing_material';
    }
    if (this.precipitationMesh.material !== this._material) {
      return 'material_mismatch';
    }
    return null;
  }

  _currentShaderWorkload() {
    if (this._disposed || this._hasValidCurtainMaterialBinding() !== null) return null;
    if (this._activeShaderTier !== null) {
      const entry = this._shaderVariantCache.get(this._activeShaderTier);
      return entry ? entry.spec.shaderWorkload : null;
    }
    return _getLegacyCurtainWorkload();
  }

  _makeCurtainReceipt(fields) {
    const active = this._activeShaderTier !== null;
    return Object.freeze({
      ok: fields.ok,
      id: CURTAIN_FEATURE_ID,
      target: CURTAIN_FEATURE_TARGET,
      enabled: fields.enabled,
      applied: fields.applied,
      active,
      changed: Boolean(fields.changed),
      switchedTier: Boolean(fields.switchedTier),
      reverted: Boolean(fields.reverted),
      mode: active ? 'tiered' : 'legacy',
      requestedTier: fields.requestedTier ?? null,
      inputTier: fields.inputTier ?? null,
      effectiveTier: this._activeShaderTier,
      effectiveLevel: active ? SHADER_QUALITY_PRESETS[this._activeShaderTier].level : null,
      previousTier: fields.previousTier ?? null,
      tierClamped: Boolean(fields.tierClamped),
      reason: fields.reason,
      cacheHit: Boolean(fields.cacheHit),
      materialCreated: Boolean(fields.materialCreated),
      programCompileExpected: Boolean(fields.materialCreated),
      recompiled: false,
      releasedTiers: fields.releasedTiers || CURTAIN_EMPTY_ARRAY,
      cachedVariantCount: this._shaderVariantCache.size,
      maxCachedVariants: CURTAIN_MAX_CACHED_VARIANTS,
      shaderWorkload: fields.shaderWorkload !== undefined ? fields.shaderWorkload : this._currentShaderWorkload(),
      instanceBudget: this._readInstanceBudgetSnapshot(),
      capabilityGaps: fields.capabilityGaps,
    });
  }

  /**
   * Apply projected read-only curtain inputs from `projectAtmosphereInputs(frame, options).curtain`
   * (Turn 23 section 7, WP-23Y; consumed by WP-23AK).
   *
   * Selects a real statically preprocessed GLSL shader variant (`LOW`, `MEDIUM`, or `HIGH`)
   * from a bounded per-renderer cache (<= 3 variants) without mutating frozen defines,
   * triggering per-frame `needsUpdate` recompiles, altering instance budgets, or advancing
   * a second clock. Strictly higher-tier cached variants are disposed immediately on downgrade,
   * and all cached tiered variants are disposed on disable, capability loss, context loss, or
   * `dispose()`.
   */
  applyCurtainInputs(inputs) {
    const previousTier = this._activeShaderTier;
    if (this._disposed) {
      const gaps = Object.freeze([_buildCurtainGap(CURTAIN_FEATURE_ID, 'disposed')]);
      this._lastCurtainCapabilityGaps = gaps;
      return this._makeCurtainReceipt({
        ok: false,
        enabled: false,
        applied: false,
        previousTier,
        reason: 'disposed',
        shaderWorkload: null,
        capabilityGaps: gaps,
      });
    }

    const materialIssue = this._hasValidCurtainMaterialBinding();
    if (materialIssue !== null) {
      const gaps = Object.freeze([_buildCurtainGap(CURTAIN_FEATURE_ID, materialIssue)]);
      return this._makeCurtainReceipt({
        ok: false,
        enabled: false,
        applied: false,
        previousTier,
        reason: materialIssue,
        shaderWorkload: null,
        capabilityGaps: gaps,
      });
    }

    const parsedResult = _readCurtainInputs(inputs);
    if (!parsedResult.ok) {
      const gaps = Object.freeze([_buildCurtainGap(CURTAIN_FEATURE_ID, parsedResult.reason)]);
      return this._makeCurtainReceipt({
        ok: false,
        enabled: false,
        applied: false,
        previousTier,
        reason: parsedResult.reason,
        capabilityGaps: gaps,
      });
    }

    const parsed = parsedResult.value;
    if (!parsed.permitted) {
      const isDisabled = parsed.reason === 'disabled_by_option';
      const isSheltered = parsed.reason === 'sheltered_sky_frame';
      let reverted = false;
      let releasedTiers = CURTAIN_EMPTY_ARRAY;
      const gapList = [_buildCurtainGap(CURTAIN_FEATURE_ID, parsed.reason)];
      if (parsed.tierClamped) {
        gapList.push(_buildCurtainGap('quality_tier_clamped', 'clamped_to_max_approved_budget'));
      }
      gapList.sort((a, b) => _curtainCompareStrings(a.id, b.id));
      const gaps = Object.freeze(gapList);
      if (!isSheltered) {
        if (parsed.reason === 'context_lost') {
          this._contextLost = true;
        }
        const rev = this._revertToLegacyCurtainMaterial(true);
        reverted = rev.reverted;
        releasedTiers = rev.releasedTiers;
        this._lastCurtainCapabilityGaps = gaps;
      }
      return this._makeCurtainReceipt({
        ok: isDisabled,
        enabled: !isDisabled,
        applied: false,
        changed: reverted || releasedTiers.length > 0,
        switchedTier: reverted,
        reverted,
        requestedTier: parsed.requestedTier,
        inputTier: parsed.tier,
        previousTier,
        tierClamped: parsed.tierClamped,
        reason: parsed.reason,
        releasedTiers,
        capabilityGaps: gaps,
      });
    }

    if (!this._supportsShaderTier) {
      const rev = this._revertToLegacyCurtainMaterial(true);
      const gaps = Object.freeze([
        _buildCurtainGap(CURTAIN_FEATURE_ID, 'instance_budget_scaling_only'),
      ]);
      this._lastCurtainCapabilityGaps = gaps;
      return this._makeCurtainReceipt({
        ok: false,
        enabled: true,
        applied: false,
        changed: rev.reverted || rev.releasedTiers.length > 0,
        switchedTier: rev.reverted,
        reverted: rev.reverted,
        requestedTier: parsed.requestedTier,
        inputTier: parsed.tier,
        previousTier,
        tierClamped: parsed.tierClamped,
        reason: 'instance_budget_scaling_only',
        releasedTiers: rev.releasedTiers,
        capabilityGaps: gaps,
      });
    }

    let effectiveTier = parsed.tier;
    let clampedByMax = false;
    let clampedByDerivatives = false;
    let clampedBySoftware = false;
    if (
      this._maxQualityTier &&
      SHADER_QUALITY_PRESETS[this._maxQualityTier].level < SHADER_QUALITY_PRESETS[effectiveTier].level
    ) {
      effectiveTier = this._maxQualityTier;
      clampedByMax = true;
    }
    if (!this._hasStandardDerivatives && effectiveTier !== SHADER_QUALITY_TIERS.LOW) {
      effectiveTier = SHADER_QUALITY_TIERS.LOW;
      clampedByDerivatives = true;
    }
    if (this.isSoftwareRenderer && effectiveTier !== SHADER_QUALITY_TIERS.LOW) {
      effectiveTier = SHADER_QUALITY_TIERS.LOW;
      clampedBySoftware = true;
    }

    const effectiveLevel = SHADER_QUALITY_PRESETS[effectiveTier].level;
    const tierClamped = parsed.tierClamped || clampedByMax || clampedByDerivatives || clampedBySoftware;
    const gapList = [];
    if (!this._hasStandardDerivatives) {
      gapList.push(_buildCurtainGap('no_standard_derivatives', 'downgraded_to_low_tier'));
    }
    if (tierClamped) {
      gapList.push(
        _buildCurtainGap(
          'quality_tier_clamped',
          clampedBySoftware && !clampedByDerivatives && !clampedByMax && !parsed.tierClamped
            ? 'software_renderer_downgraded_to_low_tier'
            : 'clamped_to_max_approved_budget'
        )
      );
    }
    gapList.sort((a, b) => _curtainCompareStrings(a.id, b.id));
    const gaps = gapList.length > 0 ? Object.freeze(gapList) : CURTAIN_EMPTY_ARRAY;
    this._lastCurtainCapabilityGaps = gaps;

    const rainChanged = this._curtainUniforms.uCurtainRain01.value !== parsed.rain01;
    const isExactDuplicate =
      previousTier === effectiveTier &&
      this._curtainTierEnabled &&
      !this._contextLost &&
      !rainChanged &&
      this._lastAppliedTick === parsed.tick &&
      this._lastAppliedSeconds === parsed.seconds &&
      this._lastAppliedRequestedTier === parsed.requestedTier &&
      this._lastAppliedTierClamped === tierClamped;

    if (isExactDuplicate) {
      return this._makeCurtainReceipt({
        ok: true,
        enabled: true,
        applied: false,
        changed: false,
        switchedTier: false,
        requestedTier: parsed.requestedTier,
        inputTier: parsed.tier,
        previousTier,
        tierClamped,
        reason: 'unchanged',
        cacheHit: true,
        materialCreated: false,
        capabilityGaps: gaps,
      });
    }

    let switchedTier = false;
    let cacheHit = true;
    let materialCreated = false;
    let releasedTiers = CURTAIN_EMPTY_ARRAY;

    if (previousTier !== effectiveTier) {
      let entry = this._shaderVariantCache.get(effectiveTier);
      if (entry) {
        this._shaderVariantHits += 1;
        cacheHit = true;
        materialCreated = false;
      } else {
        this._shaderVariantMisses += 1;
        entry = this._createTieredCurtainMaterialVariant(effectiveTier);
        cacheHit = false;
        materialCreated = true;
      }
      entry.material.opacity = this._material.opacity;
      entry.material.visible = this._material.visible;
      this._material = entry.material;
      this.precipitationMesh.material = entry.material;
      switchedTier = true;
      releasedTiers = this._releaseTieredVariantsAbove(effectiveLevel);
    } else if (this._shaderVariantCache.has(effectiveTier)) {
      this._shaderVariantHits += 1;
      cacheHit = true;
    }

    this._curtainUniforms.uCurtainRain01.value = parsed.rain01;
    this._activeShaderTier = effectiveTier;
    this._curtainTierEnabled = true;
    this._contextLost = false;
    this._lastAppliedTick = parsed.tick;
    this._lastAppliedSeconds = parsed.seconds;
    this._lastAppliedRequestedTier = parsed.requestedTier;
    this._lastAppliedTierClamped = tierClamped;

    return this._makeCurtainReceipt({
      ok: true,
      enabled: true,
      applied: true,
      changed: switchedTier || rainChanged || releasedTiers.length > 0,
      switchedTier,
      reverted: false,
      requestedTier: parsed.requestedTier,
      inputTier: parsed.tier,
      previousTier,
      tierClamped,
      reason: 'applied',
      cacheHit,
      materialCreated,
      releasedTiers,
      capabilityGaps: gaps,
    });
  }

  /**
   * Read a frozen snapshot of the current curtain shader tier state, bounded cache
   * counters, static GLSL workload estimate, separate instance budget, and capability gaps.
   * Consumed by WP-23AK to probe runtime shader-tier readiness before projecting inputs.
   */
  getCurtainShaderState() {
    const materialIssue = this._disposed ? 'disposed' : this._hasValidCurtainMaterialBinding();
    const supported = materialIssue === null && this._supportsShaderTier;
    const active = this._activeShaderTier !== null;
    const cachedTiers = [];
    for (let i = 0; i < CURTAIN_TIER_ORDER.length; i += 1) {
      const tier = CURTAIN_TIER_ORDER[i];
      if (this._shaderVariantCache.has(tier)) cachedTiers.push(tier);
    }
    const gaps = materialIssue !== null
      ? Object.freeze([_buildCurtainGap(CURTAIN_FEATURE_ID, materialIssue)])
      : this._lastCurtainCapabilityGaps;
    return Object.freeze({
      id: CURTAIN_FEATURE_ID,
      supported,
      enabled: this._curtainTierEnabled,
      active,
      disposed: this._disposed,
      contextLost: this._contextLost,
      mode: active ? 'tiered' : 'legacy',
      effectiveTier: this._activeShaderTier,
      effectiveLevel: active ? SHADER_QUALITY_PRESETS[this._activeShaderTier].level : null,
      maxQualityTier: this._maxQualityTier,
      isSoftwareRenderer: this.isSoftwareRenderer,
      standardDerivatives: this._hasStandardDerivatives,
      cachedTiers: cachedTiers.length > 0 ? Object.freeze(cachedTiers) : CURTAIN_EMPTY_ARRAY,
      cachedVariantCount: this._shaderVariantCache.size,
      maxCachedVariants: CURTAIN_MAX_CACHED_VARIANTS,
      cacheHits: this._shaderVariantHits,
      cacheMisses: this._shaderVariantMisses,
      createdVariantCount: this._shaderVariantCreatedCount,
      disposedVariantCount: this._shaderVariantDisposedCount,
      defineMutations: this._shaderThrashGuard.totalDefineMutationAttempts,
      blockedRecompiles: this._shaderThrashGuard.totalBlockedRecompiles,
      shaderWorkload: this._currentShaderWorkload(),
      instanceBudget: this._readInstanceBudgetSnapshot(),
      capabilityGaps: gaps,
    });
  }

  /**
   * Dispose inactive cached tiered curtain material variants without unbinding or
   * disposing the currently active material.
   */
  disposeTierCache(tier = null) {
    const disposeAll = tier === null || tier === undefined || String(tier).toUpperCase() === 'ALL';
    let targetTier = null;
    if (!disposeAll) {
      if (typeof tier !== 'string' || !_curtainHasOwn(SHADER_QUALITY_TIERS, tier)) {
        return Object.freeze({
          ok: false,
          reason: 'invalid_tier',
          targetTier: null,
          disposedCount: 0,
          remainingCount: this._shaderVariantCache.size,
          disposedTiers: CURTAIN_EMPTY_ARRAY,
          skippedActiveTier: null,
        });
      }
      targetTier = tier;
    }
    const disposedTiers = [];
    let skippedActiveTier = null;
    for (let i = 0; i < CURTAIN_TIER_ORDER.length; i += 1) {
      const candidate = CURTAIN_TIER_ORDER[i];
      if (!disposeAll && candidate !== targetTier) continue;
      if (!this._shaderVariantCache.has(candidate)) continue;
      if (candidate === this._activeShaderTier) {
        skippedActiveTier = candidate;
        continue;
      }
      if (this._disposeTieredVariantEntry(candidate)) {
        disposedTiers.push(candidate);
      }
    }
    return Object.freeze({
      ok: true,
      targetTier: disposeAll ? 'ALL' : targetTier,
      disposedCount: disposedTiers.length,
      remainingCount: this._shaderVariantCache.size,
      disposedTiers: disposedTiers.length > 0 ? Object.freeze(disposedTiers) : CURTAIN_EMPTY_ARRAY,
      skippedActiveTier,
    });
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this.rootGroup && this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
    for (const mesh of [
      this.precipitationMesh,
      this.groundSplashMesh,
      this.godRayConesMesh,
      this.rainbowArchMesh,
      this.lightningPillarMesh,
    ]) {
      mesh?.dispose?.();
    }
    this._geometry?.dispose();
    const disposedMats = new Set();
    for (let i = 0; i < CURTAIN_TIER_ORDER.length; i += 1) {
      const tier = CURTAIN_TIER_ORDER[i];
      const entry = this._shaderVariantCache.get(tier);
      if (entry) {
        disposedMats.add(entry.material);
        this._disposeTieredVariantEntry(tier);
      }
    }
    if (this._legacyMaterial && !disposedMats.has(this._legacyMaterial)) {
      disposedMats.add(this._legacyMaterial);
      this._legacyMaterial.dispose();
    }
    if (this._material && !disposedMats.has(this._material)) {
      this._material.dispose();
    }
    this._material = null;
    this._legacyMaterial = null;
    this._activeShaderTier = null;
    this._curtainTierEnabled = false;
    this._lastAppliedTick = null;
    this._lastAppliedSeconds = null;
    this._lastAppliedRequestedTier = null;
    this._lastAppliedTierClamped = false;
    this._lastCurtainCapabilityGaps = Object.freeze([
      _buildCurtainGap(CURTAIN_FEATURE_ID, 'disposed'),
    ]);
    this._splashGeo?.dispose();
    this._splashMat?.dispose();
    this._godRayGeo?.dispose();
    this._godRayMat?.dispose();
    this._rainbowGeo?.dispose();
    this._rainbowMat?.dispose();
    this._lightningGeo?.dispose();
    this._lightningMat?.dispose();
    this._geometry = null;
    this._splashGeo = null;
    this._splashMat = null;
    this._godRayGeo = null;
    this._godRayMat = null;
    this._rainbowGeo = null;
    this._rainbowMat = null;
    this._lightningGeo = null;
    this._lightningMat = null;
    this.precipitationMesh = null;
    this.weatherMesh = null;
  }
}

/**
 * 100% Backward-Compatible Export Alias: `ToroidalWeatherParticleSystem3D` now inherits all V18
 * 5-layer Volumetric Weather Curtain capabilities while preserving its exact constructor & API.
 */
export class ToroidalWeatherParticleSystem3D extends VolumetricWeatherCurtainRenderer3D {}

/**
 * 28-Day Four-Season Progression Calendar, V18 12-State Isekai Weather Controller,
 * 3-Shichen Weather Forecast Queue, Thunderstorm Lightning Scheduler & Tactical/Isekai Gameplay Matrix.
 */
export class SeasonAndWeatherCalendar {
  constructor(options = {}) {
    this.daysPerSeason = Math.max(1, Number(options.daysPerSeason) || 7);
    this.daysPerYear = this.daysPerSeason * 4;

    const initialSeason = normalizeSeasonId(options.initialSeason || 'autumn');
    const initSeasonIdx = SEASON_INDEX_MAP[initialSeason];
    this.totalDaysElapsed =
      typeof options.initialDay === 'number' && Number.isFinite(options.initialDay)
        ? Math.max(0, options.initialDay)
        : initSeasonIdx * this.daysPerSeason;

    this.currentSeason = initialSeason;
    this.currentWeather = resolvePhysicalWeatherKey(
      options.initialWeather || SEASON_DEFINITIONS[initialSeason].defaultWeather
    );
    this.v18WeatherId = resolveV18WeatherProfileId(this.currentWeather);
    this.weatherIntensity = 1.0;

    this._manualSeasonOverride = false;

    this.seasonWeights = new THREE.Vector4(
      initSeasonIdx === 0 ? 1 : 0,
      initSeasonIdx === 1 ? 1 : 0,
      initSeasonIdx === 2 ? 1 : 0,
      initSeasonIdx === 3 ? 1 : 0
    );
    this._targetSeasonWeights = this.seasonWeights.clone();

    this.snowAccumulation = this._computeTargetSnow();
    this.wetnessGloss = this._computeTargetWetness();
    this.frostRimIntensity = this._computeTargetFrost();
    this.sakuraBloomRatio = this._computeTargetSakuraRatio();
    this._isOvercastCloudy = this.currentWeather === 'cloudy';
    this.postRainSunbreakDurationSec = Math.max(4.0, Number(options.postRainSunbreakDurationSec) || POST_RAIN_SUNBREAK_DEFAULT_SEC);
    this.postRainSunbreakTimer = 0.0;
    this._rainbowTransitionAfterglow = 0.0;
    this.manaSporeGlow = this._computeTargetManaSporeGlow();
    this.eclipseCrimsonTint = this._computeTargetEclipseCrimsonTint();
    this.rainbowArcStrength = this._computeTargetRainbowStrength();
    this.godRayIntensity = this._computeTargetGodRayIntensity();

    this.seasonTransitionLambda = options.seasonTransitionLambda ?? 5.6;
    this.snowAccumulateLambda = options.snowAccumulateLambda ?? 4.5;
    this.snowMeltLambda = options.snowMeltLambda ?? 4.6;
    this.wetnessBuildLambda = options.wetnessBuildLambda ?? 4.8;
    this.wetnessDryLambda = options.wetnessDryLambda ?? 4.4;

    this.lightningFlash = 0.0;
    this.lightningStrikeCount = 0;
    this._boltActive = false;
    this._boltAge = 0.0;
    this._boltDuration = 0.46;
    this._boltPeak = 1.0;
    this._nextBoltCountdown = 0.36;
    this._boltAzimuthSign = 1;
    this._rngState = 0x51f2a9c3;
    this.onThunderStrike = typeof options.onThunderStrike === 'function' ? options.onThunderStrike : null;

    this._blendedProfile = createSeasonalProfileAccumulator();
    this._lightingModScratch = {};
    this._elapsedSec = 0.0;
    this._windDirectionXZ = { x: 0.866, z: 0.5 };
    this._activeDispelZones = [];
    this._dispelSeq = 1;
    this.syncToGlobalUniforms();
  }

  _nextRand() {
    this._rngState = (this._rngState * 1664525 + 1013904223) >>> 0;
    return this._rngState / 0xffffffff;
  }

  _isThunderWeather(wId = this.currentWeather) {
    return wId === 'thunderstorm' || wId === 'thunder_tempest_lightning';
  }

  _isRainyWeather(wId = this.currentWeather) {
    return (
      wId === 'rain' ||
      wId === 'monsoon_downpour_storm' ||
      wId === 'thunderstorm' ||
      wId === 'thunder_tempest_lightning' ||
      wId === 'coastal_monsoon' ||
      wId === 'summer_sunshower_rainbow_mist'
    );
  }

  _computeTargetSnow() {
    const wDef = WEATHER_DEFINITIONS[this.currentWeather] || WEATHER_DEFINITIONS.clear;
    const scale = clamp(this.weatherIntensity, 0.0, 1.25);
    if (typeof wDef.snowOverride === 'number') {
      return clamp(wDef.snowOverride * Math.min(1.0, Math.max(0.35, scale)), 0.0, 1.0);
    }
    const winterW = this._targetSeasonWeights.w;
    if (winterW > 0.02) {
      if (this._isRainyWeather(this.currentWeather)) {
        return clamp(0.42 * winterW, 0.0, 1.0);
      }
      return clamp(SEASON_DEFINITIONS.winter.baselineSnow * winterW, 0.0, 1.0);
    }
    return 0.0;
  }

  _computeTargetWetness() {
    const wDef = WEATHER_DEFINITIONS[this.currentWeather] || WEATHER_DEFINITIONS.clear;
    return clamp((wDef.targetWetness ?? 0.0) * clamp(this.weatherIntensity, 0.0, 1.2), 0.0, 1.0);
  }

  _computeTargetFrost() {
    const wDef = WEATHER_DEFINITIONS[this.currentWeather] || WEATHER_DEFINITIONS.clear;
    const winterFrost = SEASON_DEFINITIONS.winter.baselineFrost * this._targetSeasonWeights.w;
    return clamp(Math.max((wDef.frostFloor ?? 0.0) * Math.min(1.0, this.weatherIntensity), winterFrost), 0.0, 1.0);
  }

  _computeTargetSakuraRatio() {
    const springW = this._targetSeasonWeights.x;
    const isBlossom =
      this.currentWeather === 'spring_blossoms' || this.currentWeather === 'spring_blossom_petal_gust';
    const blossomBonus = isBlossom ? 0.20 * Math.min(1.2, this.weatherIntensity) : 0.0;
    return clamp(springW * SEASON_DEFINITIONS.spring.sakuraBloomRatio + blossomBonus, 0.0, 0.92);
  }

  _computeTargetManaSporeGlow() {
    const wDef = WEATHER_DEFINITIONS[this.currentWeather] || WEATHER_DEFINITIONS.clear;
    return clamp((wDef.targetManaSporeGlow ?? 0.0) * clamp(this.weatherIntensity, 0.0, 1.25), 0.0, 1.0);
  }

  _computeTargetEclipseCrimsonTint() {
    const wDef = WEATHER_DEFINITIONS[this.currentWeather] || WEATHER_DEFINITIONS.clear;
    return clamp((wDef.targetEclipseCrimsonTint ?? 0.0) * clamp(this.weatherIntensity, 0.0, 1.25), 0.0, 1.0);
  }

  _isSunnyClearForSunbreak(weatherKey = this.currentWeather, isOvercast = this._isOvercastCloudy) {
    if (isOvercast) return false;
    return weatherKey === 'clear' || weatherKey === 'clear_radiant_breeze';
  }

  _computeTargetRainbowStrength() {
    if (this.currentWeather === 'summer_sunshower_rainbow_mist') {
      const wDef = WEATHER_DEFINITIONS.summer_sunshower_rainbow_mist;
      return clamp((wDef.rainbowArcBaseStrength ?? 0.94) * clamp(this.weatherIntensity, 0.0, 1.2), 0.0, 1.0);
    }
    if (this._isSunnyClearForSunbreak(this.currentWeather, this._isOvercastCloudy) && this.postRainSunbreakTimer > 0.001) {
      return clamp(this._rainbowTransitionAfterglow, 0.0, 1.0);
    }
    return 0.0;
  }

  _computeTargetGodRayIntensity() {
    const wDef = WEATHER_DEFINITIONS[this.currentWeather] || WEATHER_DEFINITIONS.clear;
    return clamp((wDef.godRayBaseStrength ?? 0.0) * clamp(this.weatherIntensity, 0.0, 1.25), 0.0, 1.0);
  }

  getBlendedSeasonalProfile() {
    return sampleBlendedSeasonalProfile(this.seasonWeights, this._blendedProfile);
  }

  evaluateLightingModulation(daylightFactor = 0.95, regionalBlender = null) {
    return computeSeasonalWeatherLightingModulation(
      this.seasonWeights,
      this.currentWeather,
      daylightFactor,
      this._lightingModScratch,
      regionalBlender
    );
  }

  setThunderCallback(callback) {
    this.onThunderStrike = typeof callback === 'function' ? callback : null;
  }

  setSeason(seasonId, options = {}) {
    const nextSeason = normalizeSeasonId(seasonId);
    const idx = SEASON_INDEX_MAP[nextSeason];
    this.currentSeason = nextSeason;
    this._manualSeasonOverride = true;

    const currentYearIdx = Math.floor(this.totalDaysElapsed / this.daysPerYear);
    const dayOffsetInSeason = this.totalDaysElapsed % this.daysPerSeason;
    this.totalDaysElapsed =
      currentYearIdx * this.daysPerYear +
      idx * this.daysPerSeason +
      Math.min(this.daysPerSeason - 0.5, dayOffsetInSeason);

    this._targetSeasonWeights.set(
      idx === 0 ? 1 : 0,
      idx === 1 ? 1 : 0,
      idx === 2 ? 1 : 0,
      idx === 3 ? 1 : 0
    );

    if (options.syncRecommendedWeather) {
      this.setWeather(SEASON_DEFINITIONS[nextSeason].defaultWeather, { immediate: false });
    }

    if (options.immediate) {
      this.seasonWeights.copy(this._targetSeasonWeights);
      this.snowAccumulation = this._computeTargetSnow();
      this.wetnessGloss = this._computeTargetWetness();
      this.frostRimIntensity = this._computeTargetFrost();
      this.sakuraBloomRatio = this._computeTargetSakuraRatio();
      this.manaSporeGlow = this._computeTargetManaSporeGlow();
      this.eclipseCrimsonTint = this._computeTargetEclipseCrimsonTint();
      this.rainbowArcStrength = this._computeTargetRainbowStrength();
      this.godRayIntensity = this._computeTargetGodRayIntensity();
    }

    this.syncToGlobalUniforms();
    return this.getCalendarState();
  }

  cycleSeason(options = {}) {
    const curIdx = SEASON_INDEX_MAP[this.currentSeason] ?? 2;
    const nextSeason = SEASON_IDS[(curIdx + 1) % 4];
    this.setSeason(nextSeason, options);
    return nextSeason;
  }

  setWeather(weatherId, options = {}) {
    const prevWeather = this.currentWeather;
    const prevWasRain = this._isRainyWeather(prevWeather);
    const rawStr = String(weatherId || '').trim();
    const rawLower = rawStr.toLowerCase();
    const resolved = resolvePhysicalWeatherKey(weatherId);
    const isCloudyInput =
      resolved === 'cloudy' ||
      rawLower === 'cloudy' ||
      rawLower === 'overcast' ||
      rawLower === 'partly_cloudy' ||
      rawStr.includes('阴');

    this._isOvercastCloudy = isCloudyInput;
    this.currentWeather = resolved;
    this.v18WeatherId = normalizeV18WeatherId(weatherId || resolved);
    const v18Prof = V18_WEATHER_PROFILES[this.v18WeatherId] || V18_WEATHER_PROFILES.clear_radiant_breeze;
    this.currentWeatherNameZh = isCloudyInput ? (WEATHER_DEFINITIONS.cloudy?.nameZh || '层云阴翳') : v18Prof.nameZh;
    if (options.intensity !== undefined && Number.isFinite(Number(options.intensity))) {
      this.weatherIntensity = clamp(Number(options.intensity), 0.0, 1.5);
    }

    _sharedActiveV18WeatherSync = {
      v18WeatherId: this.v18WeatherId,
      weatherNameZh: this.currentWeatherNameZh,
      intensity: this.weatherIntensity,
      updatedSeq: (_sharedActiveV18WeatherSync.updatedSeq || 0) + 1,
    };

    // Strict physical rainbow meteorology:
    // 1. `summer_sunshower_rainbow_mist` activates intrinsic sunshower double rainbow.
    // 2. Rain -> sunny clear (`clear` / `clear_radiant_breeze`, NEVER `cloudy`/`overcast`) starts `postRainSunbreakTimer`.
    // 3. Any storm, downpour, blizzard, eclipse, ashfall, fog, snow, or overcast state immediately zeroes all rainbow timers!
    if (resolved === 'summer_sunshower_rainbow_mist') {
      this.postRainSunbreakTimer = 0.0;
      this._rainbowTransitionAfterglow = 0.0;
    } else if (prevWasRain && this._isSunnyClearForSunbreak(resolved, isCloudyInput) && options.suppressPostRainRainbow !== true) {
      const customDur = Number(options.postRainSunbreakSec ?? this.postRainSunbreakDurationSec);
      this.postRainSunbreakTimer = Number.isFinite(customDur) && customDur > 0 ? customDur : POST_RAIN_SUNBREAK_DEFAULT_SEC;
      this._rainbowTransitionAfterglow = 0.92;
    } else {
      this.postRainSunbreakTimer = 0.0;
      this._rainbowTransitionAfterglow = 0.0;
      this.rainbowArcStrength = 0.0;
    }

    if (this._isThunderWeather(resolved)) {
      this._boltActive = false;
      this._nextBoltCountdown = 0.24;
    } else {
      this._boltActive = false;
      this.lightningFlash = 0.0;
    }

    if (options.immediate !== false) {
      this.snowAccumulation = this._computeTargetSnow();
      this.wetnessGloss = this._computeTargetWetness();
      this.frostRimIntensity = this._computeTargetFrost();
      this.sakuraBloomRatio = this._computeTargetSakuraRatio();
      this.manaSporeGlow = this._computeTargetManaSporeGlow();
      this.eclipseCrimsonTint = this._computeTargetEclipseCrimsonTint();
      this.rainbowArcStrength = this._computeTargetRainbowStrength();
      this.godRayIntensity = this._computeTargetGodRayIntensity();
    }

    this.syncToGlobalUniforms();
    return this.getCalendarState();
  }

  setWeatherImmediate(weatherId, intensity = 1.0) {
    return this.setWeatherStateImmediate(weatherId, intensity);
  }

  /**
   * V18 One-Click Immediate Weather Setter (`setWeatherStateImmediate(weatherId, intensity)`).
   * Synchronously snaps the active weather profile & shader uniforms and outputs
   * `{ wetness, snowAccumulation, manaSporeGlow, eclipseCrimsonTint, lightningFlash }`.
   */
  setWeatherStateImmediate(weatherId, intensity = 1.0) {
    const clampedIntensity = Number.isFinite(Number(intensity)) ? clamp(Number(intensity), 0.0, 1.5) : 1.0;
    this.weatherIntensity = clampedIntensity;
    this.setWeather(weatherId, { immediate: true, intensity: clampedIntensity });

    if (this._isThunderWeather(this.currentWeather) && clampedIntensity > 0.05) {
      this.triggerLightningBolt(0.95 * Math.min(1.25, clampedIntensity));
    }

    this.syncToGlobalUniforms();
    const prof = V18_WEATHER_PROFILES[this.v18WeatherId] || V18_WEATHER_PROFILES.clear_radiant_breeze;
    return {
      weatherId: this.v18WeatherId,
      canonicalWeather: this.currentWeather,
      weatherNameZh: prof.nameZh,
      intensity: Number(this.weatherIntensity.toFixed(4)),
      wetness: Number(this.wetnessGloss.toFixed(4)),
      snowAccumulation: Number(this.snowAccumulation.toFixed(4)),
      manaSporeGlow: Number(this.manaSporeGlow.toFixed(4)),
      eclipseCrimsonTint: Number(this.eclipseCrimsonTint.toFixed(4)),
      lightningFlash: Number(this.lightningFlash.toFixed(4)),
      lightningFlashIntensity: Number(this.lightningFlash.toFixed(4)),
      frostRimIntensity: Number(this.frostRimIntensity.toFixed(4)),
      rainbowArcStrength: Number(this.rainbowArcStrength.toFixed(4)),
      postRainSunbreakTimer: Number(this.postRainSunbreakTimer.toFixed(3)),
      isOvercastCloudy: Boolean(this._isOvercastCloudy),
      godRayIntensity: Number(this.godRayIntensity.toFixed(4)),
    };
  }

  /**
   * V18 Real-Time 3-Shichen Weather Forecast Queue (`getUpcomingWeatherForecast(hoursAhead)`).
   * Deterministically predicts the next 3 shichen (future 3 double-hour periods) weather evolution for HUD display.
   */
  getUpcomingWeatherForecast(hoursAhead = 6, currentHourOfDay = 16.5) {
    const totalHours = Math.max(1.5, Number(hoursAhead) || 6.0);
    const slotCount = 3;
    const stepHours = totalHours / slotCount;
    const shichenLabels = ['下一时辰', '二时辰后', '三时辰后'];
    const confidences = [92, 81, 70];

    const forecasts = [];
    let prevV18Id = this.v18WeatherId;
    const baseHour = Number.isFinite(Number(currentHourOfDay)) ? Number(currentHourOfDay) : 16.5;

    for (let s = 0; s < slotCount; s++) {
      const offsetH = stepHours * (s + 1);
      const futureDays = this.totalDaysElapsed + offsetH / 24.0;
      const dayInYear = ((futureDays % this.daysPerYear) + this.daysPerYear) % this.daysPerYear;
      const predSeasonIdx = Math.floor(dayInYear / this.daysPerSeason) % 4;
      const predSeason = SEASON_IDS[predSeasonIdx];
      const sDef = SEASON_DEFINITIONS[predSeason];
      const predHour = (((baseHour + offsetH) % 24) + 24) % 24;
      const isNightWindow = predHour >= 20.0 || predHour <= 5.0;

      // Deterministic hash seeded by calendar shichen bucket
      const bucketKey = Math.floor(futureDays * 12) + s * 37 + predSeasonIdx * 131;
      let h = (0x811c9dc5 ^ (bucketKey * 1664525 + 1013904223)) >>> 0;
      h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
      const rand01 = (h >>> 0) / 0xffffffff;

      let chosenV18Id = null;
      // Causal weather chain rules (e.g., post-downpour sunshower rainbow, nocturnal Isekai mana spore tide)
      if (
        (prevV18Id === 'monsoon_downpour_storm' || prevV18Id === 'thunder_tempest_lightning') &&
        !isNightWindow &&
        rand01 < 0.42
      ) {
        chosenV18Id = 'summer_sunshower_rainbow_mist';
      } else if (isNightWindow && rand01 > 0.78) {
        chosenV18Id = rand01 > 0.92 ? 'eclipse_crimson_miasma' : 'isekai_mana_aurora_spore_tide';
      } else {
        let acc = 0;
        for (let k = 0; k < sDef.weatherPool.length; k++) {
          acc += sDef.weatherWeights[k];
          if (rand01 <= acc) {
            chosenV18Id = resolveV18WeatherProfileId(sDef.weatherPool[k]);
            break;
          }
        }
      }
      if (!chosenV18Id || !V18_WEATHER_PROFILES[chosenV18Id]) {
        chosenV18Id = resolveV18WeatherProfileId(sDef.defaultWeather);
      }

      const prof = V18_WEATHER_PROFILES[chosenV18Id];
      const predIntensity = Number((0.78 + ((h & 0xff) / 255) * 0.36).toFixed(2));
      forecasts.push({
        stepIndex: s + 1,
        shichenOrder: s + 1,
        shichenLabel: shichenLabels[s],
        shichenLabelZh: shichenLabels[s],
        shichenClockZh: resolveShichenNameZh(predHour),
        hoursOffset: Number(offsetH.toFixed(2)),
        predictedHourOfDay: Number(predHour.toFixed(2)),
        seasonId: predSeason,
        seasonNameZh: sDef.nameZh,
        weatherId: chosenV18Id,
        v18ProfileId: chosenV18Id,
        legacyWeatherId: prof.legacyWeatherId,
        nameZh: prof.nameZh,
        shortNameZh: prof.shortNameZh,
        nameEn: prof.nameEn,
        category: prof.category,
        isIsekaiPhenomenon: prof.isIsekaiPhenomenon,
        intensity: predIntensity,
        confidencePct: confidences[s],
        windSpeedMps: Number((prof.windSpeedMps * predIntensity).toFixed(1)),
        gameplayHintZh: prof.gameplaySummaryZh,
      });

      prevV18Id = chosenV18Id;
    }

    return forecasts;
  }

  cycleWeather(options = {}) {
    const idx = DYNAMIC_WEATHER_STATES.indexOf(this.currentWeather);
    const nextWeather = DYNAMIC_WEATHER_STATES[(idx + 1) % DYNAMIC_WEATHER_STATES.length];
    this.setWeather(nextWeather, options);
    return nextWeather;
  }

  rollSeasonalWeather(seasonId = this.currentSeason) {
    const sDef = SEASON_DEFINITIONS[normalizeSeasonId(seasonId)];
    const pool = sDef.weatherPool;
    const weights = sDef.weatherWeights;
    const r = this._nextRand();
    let acc = 0;
    for (let i = 0; i < pool.length; i++) {
      acc += weights[i];
      if (r <= acc) {
        return pool[i];
      }
    }
    return sDef.defaultWeather;
  }

  advanceDays(deltaDays = 1, options = {}) {
    const d = Number(deltaDays);
    if (!Number.isFinite(d) || d === 0) {
      return this.getCalendarState();
    }

    const prevWholeDay = Math.floor(this.totalDaysElapsed);
    const prevSeason = this.currentSeason;

    this.totalDaysElapsed = Math.max(0, this.totalDaysElapsed + d);
    this._manualSeasonOverride = false;

    const dayInYear = ((this.totalDaysElapsed % this.daysPerYear) + this.daysPerYear) % this.daysPerYear;
    const seasonFloat = dayInYear / this.daysPerSeason;
    const seasonIdx = Math.floor(seasonFloat) % 4;
    const nextSeasonIdx = (seasonIdx + 1) % 4;
    const progressInSeason = seasonFloat - Math.floor(seasonFloat);

    this.currentSeason = SEASON_IDS[seasonIdx];

    const cuspStart = 0.82;
    let nextWeight = 0.0;
    if (progressInSeason > cuspStart) {
      const t = (progressInSeason - cuspStart) / (1.0 - cuspStart);
      nextWeight = t * t * (3.0 - 2.0 * t) * 0.5;
    }

    const wArr = [0, 0, 0, 0];
    wArr[seasonIdx] = 1.0 - nextWeight;
    wArr[nextSeasonIdx] = nextWeight;
    this._targetSeasonWeights.set(wArr[0], wArr[1], wArr[2], wArr[3]);

    const newWholeDay = Math.floor(this.totalDaysElapsed);
    const crossedSeason = this.currentSeason !== prevSeason;
    const autoRoll = options.autoRollWeather !== false;

    if (autoRoll && (crossedSeason || newWholeDay > prevWholeDay)) {
      if (crossedSeason) {
        this.setWeather(SEASON_DEFINITIONS[this.currentSeason].defaultWeather, { immediate: Boolean(options.immediate) });
      } else {
        this.setWeather(this.rollSeasonalWeather(this.currentSeason), { immediate: Boolean(options.immediate) });
      }
    }

    if (options.immediate) {
      this.seasonWeights.copy(this._targetSeasonWeights);
      this.snowAccumulation = this._computeTargetSnow();
      this.wetnessGloss = this._computeTargetWetness();
      this.frostRimIntensity = this._computeTargetFrost();
      this.sakuraBloomRatio = this._computeTargetSakuraRatio();
      this.manaSporeGlow = this._computeTargetManaSporeGlow();
      this.eclipseCrimsonTint = this._computeTargetEclipseCrimsonTint();
      this.rainbowArcStrength = this._computeTargetRainbowStrength();
      this.godRayIntensity = this._computeTargetGodRayIntensity();
      this.syncToGlobalUniforms();
    }

    return this.getCalendarState();
  }

  triggerLightningBolt(intensity = 1.0) {
    this._boltActive = true;
    this._boltAge = 0.0;
    this._boltDuration = 0.52;
    this._boltPeak = clamp(Number(intensity) || 1.0, 0.35, 1.35);
    this._boltAzimuthSign = this.lightningStrikeCount % 2 === 0 ? 1 : -1;
    this.lightningStrikeCount += 1;
    this.lightningFlash = this._boltPeak;

    if (typeof this.onThunderStrike === 'function') {
      this.onThunderStrike({
        intensity: this._boltPeak,
        acousticDelaySec: Number((0.18 + this._nextRand() * 0.65).toFixed(3)),
        strikeCount: this.lightningStrikeCount,
        season: this.currentSeason,
        weather: this.currentWeather,
        v18WeatherId: this.v18WeatherId,
      });
    }

    this.syncToGlobalUniforms();
    return this.lightningFlash;
  }

  update(dt) {
    const clampedDt = clamp(Number(dt) || 1 / 60, 0.0001, 0.1);
    this._elapsedSec += clampedDt;

    const sAlpha = 1.0 - Math.exp(-this.seasonTransitionLambda * clampedDt);
    this.seasonWeights.lerp(this._targetSeasonWeights, sAlpha);
    const l1Diff =
      Math.abs(this.seasonWeights.x - this._targetSeasonWeights.x) +
      Math.abs(this.seasonWeights.y - this._targetSeasonWeights.y) +
      Math.abs(this.seasonWeights.z - this._targetSeasonWeights.z) +
      Math.abs(this.seasonWeights.w - this._targetSeasonWeights.w);
    if (l1Diff < 0.004) {
      this.seasonWeights.copy(this._targetSeasonWeights);
    } else {
      const wSum =
        this.seasonWeights.x +
        this.seasonWeights.y +
        this.seasonWeights.z +
        this.seasonWeights.w;
      if (wSum > 1e-6) {
        this.seasonWeights.multiplyScalar(1.0 / wSum);
      }
    }

    const isBlizzardNow =
      this.currentWeather === 'blizzard' || this.currentWeather === 'howling_alpine_blizzard';
    const targetSnow = this._computeTargetSnow();
    const snowLambda =
      targetSnow >= this.snowAccumulation
        ? isBlizzardNow
          ? this.snowAccumulateLambda * 1.24
          : this.snowAccumulateLambda
        : this.snowMeltLambda;
    const snowAlpha = 1.0 - Math.exp(-snowLambda * clampedDt);
    this.snowAccumulation = THREE.MathUtils.lerp(this.snowAccumulation, targetSnow, snowAlpha);
    if (Math.abs(this.snowAccumulation - targetSnow) < 0.002) {
      this.snowAccumulation = targetSnow;
    }

    const targetWet = this._computeTargetWetness();
    const wetLambda = targetWet >= this.wetnessGloss ? this.wetnessBuildLambda : this.wetnessDryLambda;
    const wetAlpha = 1.0 - Math.exp(-wetLambda * clampedDt);
    this.wetnessGloss = THREE.MathUtils.lerp(this.wetnessGloss, targetWet, wetAlpha);
    if (Math.abs(this.wetnessGloss - targetWet) < 0.002) {
      this.wetnessGloss = targetWet;
    }

    const targetFrost = this._computeTargetFrost();
    this.frostRimIntensity = THREE.MathUtils.lerp(this.frostRimIntensity, targetFrost, snowAlpha);
    if (Math.abs(this.frostRimIntensity - targetFrost) < 0.002) {
      this.frostRimIntensity = targetFrost;
    }

    const targetSakura = this._computeTargetSakuraRatio();
    this.sakuraBloomRatio = THREE.MathUtils.lerp(this.sakuraBloomRatio, targetSakura, sAlpha);

    // Advance & decay `postRainSunbreakTimer` smoothly when rain clears to sunny sky; snap to 0 otherwise
    if (this.postRainSunbreakTimer > 0.0) {
      if (!this._isSunnyClearForSunbreak(this.currentWeather, this._isOvercastCloudy)) {
        this.postRainSunbreakTimer = 0.0;
        this._rainbowTransitionAfterglow = 0.0;
        this.rainbowArcStrength = 0.0;
      } else {
        this.postRainSunbreakTimer = Math.max(0.0, this.postRainSunbreakTimer - clampedDt);
        const remRatio = clamp(
          this.postRainSunbreakTimer / Math.max(0.001, this.postRainSunbreakDurationSec),
          0.0,
          1.0
        );
        const smoothFadeOut = remRatio * remRatio * (3.0 - 2.0 * remRatio);
        this._rainbowTransitionAfterglow = this.postRainSunbreakTimer > 0.001 ? 0.92 * smoothFadeOut : 0.0;
      }
    } else {
      this._rainbowTransitionAfterglow = 0.0;
    }

    const phenomAlpha = 1.0 - Math.exp(-3.6 * clampedDt);
    this.manaSporeGlow = THREE.MathUtils.lerp(this.manaSporeGlow, this._computeTargetManaSporeGlow(), phenomAlpha);
    this.eclipseCrimsonTint = THREE.MathUtils.lerp(
      this.eclipseCrimsonTint,
      this._computeTargetEclipseCrimsonTint(),
      phenomAlpha
    );
    const targetRainbow = this._computeTargetRainbowStrength();
    if (targetRainbow <= 0.0 && this.currentWeather !== 'summer_sunshower_rainbow_mist' && this.postRainSunbreakTimer <= 0.0) {
      this.rainbowArcStrength = 0.0;
    } else {
      this.rainbowArcStrength = THREE.MathUtils.lerp(this.rainbowArcStrength, targetRainbow, phenomAlpha);
    }
    this.godRayIntensity = THREE.MathUtils.lerp(
      this.godRayIntensity,
      this._computeTargetGodRayIntensity(),
      phenomAlpha
    );

    if (this._isThunderWeather(this.currentWeather)) {
      if (this._boltActive) {
        this._boltAge += clampedDt;
        const normT = this._boltAge / this._boltDuration;
        if (normT >= 1.0) {
          this._boltActive = false;
          this.lightningFlash = 0.0;
          this._nextBoltCountdown = 3.6 + this._nextRand() * 4.4;
        } else {
          const pulseA = Math.exp(-normT * 10.5);
          const pulseB = Math.exp(-Math.pow((normT - 0.36) * 13.5, 2.0)) * 0.94;
          this.lightningFlash = clamp(Math.max(pulseA, pulseB) * this._boltPeak, 0.0, 1.35);
        }
      } else {
        this.lightningFlash = 0.0;
        this._nextBoltCountdown -= clampedDt;
        if (this._nextBoltCountdown <= 0.0) {
          this.triggerLightningBolt(0.94 + this._nextRand() * 0.24);
        }
      }
    } else {
      this._boltActive = false;
      this.lightningFlash = 0.0;
    }

    if (this._activeDispelZones.length > 0) {
      for (let i = this._activeDispelZones.length - 1; i >= 0; i--) {
        this._activeDispelZones[i].remainingSec -= clampedDt;
        if (this._activeDispelZones[i].remainingSec <= 0) {
          this._activeDispelZones.splice(i, 1);
        }
      }
    }

    this.syncToGlobalUniforms();
    return getGlobalSeasonShaderSnapshot();
  }

  syncToGlobalUniforms() {
    const seasonIdx = SEASON_INDEX_MAP[this.currentSeason] ?? 2;
    if (GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeGlow) {
      GLOBAL_SEASON_SHADER_UNIFORMS.uManaSporeGlow.value = this.manaSporeGlow;
    }
    if (GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonTint) {
      GLOBAL_SEASON_SHADER_UNIFORMS.uEclipseCrimsonTint.value = this.eclipseCrimsonTint;
    }
    if (GLOBAL_SEASON_SHADER_UNIFORMS.uRainbowArcStrength) {
      GLOBAL_SEASON_SHADER_UNIFORMS.uRainbowArcStrength.value = this.rainbowArcStrength;
    }
    if (GLOBAL_SEASON_SHADER_UNIFORMS.uWeatherIntensity) {
      GLOBAL_SEASON_SHADER_UNIFORMS.uWeatherIntensity.value = this.weatherIntensity;
    }
    return syncGlobalSeasonShaderUniforms({
      seasonId: seasonIdx,
      seasonWeights: this.seasonWeights,
      snowAccumulation: this.snowAccumulation,
      wetnessGloss: this.wetnessGloss,
      surfaceWetness: this.wetnessGloss,
      frostRimIntensity: this.frostRimIntensity,
      lightningFlash: Math.min(1.0, this.lightningFlash),
      sakuraBloomRatio: this.sakuraBloomRatio,
      manaSporeGlow: this.manaSporeGlow,
      eclipseCrimsonTint: this.eclipseCrimsonTint,
      time: this._elapsedSec,
    });
  }

  setWindDirection(dx = 0.866, dz = 0.5) {
    const len = Math.hypot(Number(dx) || 0, Number(dz) || 0);
    if (len > 1e-5) {
      this._windDirectionXZ.x = Number(dx) / len;
      this._windDirectionXZ.z = Number(dz) / len;
    }
    return { ...this._windDirectionXZ };
  }

  getWindDirection() {
    return { ...this._windDirectionXZ };
  }

  getWindSpeedMps() {
    const wDef = WEATHER_DEFINITIONS[this.currentWeather] || WEATHER_DEFINITIONS.clear;
    return Number(((wDef.windSpeedMps ?? 3.2) * clamp(this.weatherIntensity, 0.2, 1.35)).toFixed(2));
  }

  activateWeatherDispelArtifact(itemIdOrName = 'bronze_serenity_sanskrit_bell', worldPos = { x: 0, y: 0, z: 0 }, options = {}) {
    const rawKey = String(itemIdOrName || '').trim();
    const lowerKey = rawKey.toLowerCase();
    let art = WEATHER_DISPEL_ARTIFACTS[lowerKey] || null;
    if (!art) {
      if (rawKey.includes('梵铃') || lowerKey.includes('bell') || lowerKey.includes('sanskrit')) {
        art = WEATHER_DISPEL_ARTIFACTS.bronze_serenity_sanskrit_bell;
      } else if (rawKey.includes('驱雾瓶') || lowerKey.includes('vial') || lowerKey.includes('bottle')) {
        art = WEATHER_DISPEL_ARTIFACTS.luminescent_mist_dispel_vial;
      } else {
        art = WEATHER_DISPEL_ARTIFACTS.bronze_serenity_sanskrit_bell;
      }
    }
    const radiusM = Math.max(4.0, Number(options.radiusM ?? art.radiusM) || 18.0);
    const durationSec = Math.max(5.0, Number(options.durationSec ?? art.durationSec) || 90.0);
    const zone = {
      zoneId: `dispel_zone_${this._dispelSeq++}`,
      artifactId: art.id,
      artifactNameZh: art.nameZh,
      center: {
        x: Number(worldPos?.x) || 0,
        y: Number(worldPos?.y) || 0,
        z: Number(worldPos?.z) || 0,
      },
      radiusM,
      durationSec,
      remainingSec: durationSec,
      dispelsWeathers: [...art.dispelsWeathers],
      fogAttenuationMultiplier: art.fogAttenuationMultiplier,
      particleSuppressionMultiplier: art.particleSuppressionMultiplier,
    };
    this._activeDispelZones.push(zone);
    return {
      ok: true,
      zone,
      dispelledCurrentWeather: zone.dispelsWeathers.includes(this.currentWeather),
      messageZh: `激发【${art.nameZh}】净界！周围 ${radiusM}m 内火山灰雨、灵雾与暗域魔瘴被尽数驱散（持续 ${durationSec}s）。`,
    };
  }

  clearWeatherDispelZones() {
    const count = this._activeDispelZones.length;
    this._activeDispelZones.length = 0;
    return count;
  }

  registerRoofShelterVolumes(volumes, options = {}) {
    return registerRoofShelterVolumes(volumes, options);
  }

  registerV19SpecializedAndMaritimeShelters(payload = {}, options = {}) {
    return registerV19SpecializedAndMaritimeShelters(payload, options);
  }

  updateMaritimeShipCabinShelterPose(vesselId, shipPose = {}) {
    return updateMaritimeShipCabinShelterPose(vesselId, shipPose);
  }

  unregisterRoofShelterVolumes(sourceIdOrVolumeId) {
    return unregisterRoofShelterVolumes(sourceIdOrVolumeId);
  }

  clearRoofShelterVolumes(sourceId = null) {
    return clearRoofShelterVolumes(sourceId);
  }

  isPositionShelteredFromPrecipitation(xOrPos, y = undefined, z = undefined, options = {}) {
    return isPositionShelteredFromPrecipitation(xOrPos, y, z, options);
  }

  findNearestRoofShelterVolume(worldPos, maxRadiusM = 64.0, options = {}) {
    return findNearestRoofShelterVolume(worldPos, maxRadiusM, options);
  }

  queryLocalDispelStatus(worldPos = null) {
    const activeZones = this._activeDispelZones.filter((z) => z.remainingSec > 0);
    if (activeZones.length === 0) {
      return {
        hasActiveZone: false,
        insideDispelZone: false,
        hazardDispelledLocally: false,
        matchedArtifactId: null,
        matchedArtifactNameZh: null,
        fogAttenuationMultiplier: 1.0,
        particleSuppressionMultiplier: 1.0,
        activeZonesCount: 0,
      };
    }
    let matched = null;
    if (!worldPos || typeof worldPos.x !== 'number') {
      matched = activeZones[activeZones.length - 1];
    } else {
      for (const z of activeZones) {
        const d = Math.hypot((Number(worldPos.x) || 0) - z.center.x, (Number(worldPos.z) || 0) - z.center.z);
        if (d <= z.radiusM) {
          matched = z;
          break;
        }
      }
    }
    const dispelled = Boolean(matched && matched.dispelsWeathers.includes(this.currentWeather));
    return {
      hasActiveZone: true,
      insideDispelZone: Boolean(matched),
      hazardDispelledLocally: dispelled,
      matchedArtifactId: matched?.artifactId || null,
      matchedArtifactNameZh: matched?.artifactNameZh || null,
      remainingSec: matched ? Number(matched.remainingSec.toFixed(2)) : 0,
      fogAttenuationMultiplier: dispelled ? matched.fogAttenuationMultiplier : 1.0,
      particleSuppressionMultiplier: dispelled ? matched.particleSuppressionMultiplier : 1.0,
      activeZonesCount: activeZones.length,
    };
  }

  resolveSpellWeatherCoupling(spellSpec = {}, context = {}) {
    const mods = this.getActiveGameplayModifiers(context);
    const dmgType = String(spellSpec.damageType || spellSpec.element || '').toLowerCase();
    const baseDmg = Number(spellSpec.baseDamage ?? 20);
    const baseRadius = Number(spellSpec.aoeRadiusM ?? spellSpec.radiusM ?? 0);
    let damageMultiplier = 1.0;
    let aoeRadiusBonusM = 0;
    let chainTargetsBonus = 0;
    let noteZh = '常规气象施法环境';

    if (dmgType === 'fire' || dmgType === '火焰') {
      damageMultiplier = mods.combat.fireDamageMultiplier;
      if (damageMultiplier < 1.0) noteZh = '疾风骤雨浸润衰减火系威力并扑灭地表余焰';
      else if (damageMultiplier > 1.0) noteZh = '火山余烬助长火系威能';
    } else if (dmgType === 'lightning' || dmgType === 'thunder' || dmgType === '闪电' || dmgType === '雷电') {
      damageMultiplier = mods.combat.lightningDamageMultiplier;
      aoeRadiusBonusM = mods.elementalConduction.lightningAoERadiusBonusM;
      chainTargetsBonus = mods.elementalConduction.lightningChainTargetsBonus;
      if (mods.elementalConduction.wetConductiveGround) {
        noteZh = `湿润石板与积水感电连锁：雷电伤害 x${damageMultiplier.toFixed(2)}，传导范围 +${aoeRadiusBonusM}m，额外连锁 +${chainTargetsBonus} 目标`;
      }
    } else if (dmgType === 'cold' || dmgType === '寒冷' || dmgType === '冰霜') {
      damageMultiplier = mods.combat.coldDamageMultiplier;
      if (damageMultiplier > 1.0) noteZh = '瑞雪与极寒雪幕强化冰霜冻结伤害';
    }

    return {
      damageType: spellSpec.damageType || dmgType,
      baseDamage: baseDmg,
      finalDamage: Math.round(baseDmg * damageMultiplier),
      damageMultiplier,
      baseAoERadiusM: baseRadius,
      finalAoERadiusM: Number((baseRadius + aoeRadiusBonusM).toFixed(2)),
      aoeRadiusBonusM,
      chainTargetsBonus,
      wetConductiveGround: mods.elementalConduction.wetConductiveGround,
      noteZh,
    };
  }

  evaluateWeatherGameplayCoupling(context = {}) {
    return this.getActiveGameplayModifiers(context);
  }

  getActiveGameplayModifiers(context = {}) {
    const ctx = context && typeof context === 'object' ? context : {};
    const season = this.currentSeason;
    const weather = this.currentWeather;
    const v18Id = this.v18WeatherId;
    const sDef = SEASON_DEFINITIONS[season] || SEASON_DEFINITIONS.autumn;
    const wDef = WEATHER_DEFINITIONS[weather] || WEATHER_DEFINITIONS.clear;

    const isSunshower = v18Id === 'summer_sunshower_rainbow_mist';
    const isDownpour = weather === 'monsoon_downpour_storm';
    const isLegacyRain = weather === 'rain';
    const isRain = isDownpour || isLegacyRain;
    const isThunderstorm = weather === 'thunderstorm' || v18Id === 'thunder_tempest_lightning';
    const isRainOrStorm = isRain || isThunderstorm;
    const isCoastalMonsoon = weather === 'coastal_monsoon';
    const isHighlandGale = weather === 'highland_gale';
    const isAutumnGale = v18Id === 'autumn_amber_leaf_gale';
    const isBlossomGust = v18Id === 'spring_blossom_petal_gust';
    const isSpiritFog = v18Id === 'dense_valley_spirit_fog';
    const isSnow = v18Id === 'winter_snowfall_flurry';
    const isBlizzard = v18Id === 'howling_alpine_blizzard';
    const isVolcanicAsh = v18Id === 'volcanic_cinder_ashfall';
    const isManaSporeTide = weather === 'isekai_mana_aurora_spore_tide';
    const isEclipseMiasma = weather === 'eclipse_crimson_miasma';
    const isNecroMist = weather === 'necro_graveyard_mist';
    const isClearRadiant = v18Id === 'clear_radiant_breeze';

    // 1. Check localized dispel sanctuary
    const dispelStatus = this.queryLocalDispelStatus(ctx.position || ctx.worldPos || null);
    const ashActive = isVolcanicAsh && !dispelStatus.hazardDispelledLocally;
    const necroMistActive = isNecroMist && !dispelStatus.hazardDispelledLocally;
    const eclipseMiasmaActive = isEclipseMiasma && !dispelStatus.hazardDispelledLocally;

    // 2. Physical PBR Wetness & Snow Specular Coupling
    const effectiveWetness = Math.max(this.wetnessGloss, wDef.targetWetness ?? 0.0);
    const wetSurfaceActive = isRainOrStorm || isSunshower || isCoastalMonsoon || effectiveWetness >= 0.38;
    const pbrMaterialCoupling = {
      wetnessGloss: Number(effectiveWetness.toFixed(3)),
      wetSurfaceActive,
      stoneStreetRoughnessMultiplier: isThunderstorm ? 0.44 : isRain ? 0.52 : isSunshower ? 0.68 : 1.0,
      roofTileSpecularBoost: isThunderstorm ? 1.92 : isRain ? 1.65 : isSunshower ? 1.38 : 1.0,
      wetStoneAlbedoDarkening: isRainOrStorm ? 0.86 : isSunshower ? 0.92 : 1.0,
      snowCoverDepthRatio: Number(this.snowAccumulation.toFixed(3)),
      manaSporeGlow: Number(this.manaSporeGlow.toFixed(3)),
      eclipseCrimsonTint: Number(this.eclipseCrimsonTint.toFixed(3)),
    };

    // 3. Elemental Spell Conduction & Attenuation (monsoon_downpour_storm: Fire -15%, Lightning +25%)
    const fireDamageMultiplier = isThunderstorm
      ? 0.70
      : isDownpour || isRain
        ? 0.85
        : isCoastalMonsoon || isSunshower
          ? 0.92
          : ashActive
            ? 1.20
            : 1.0;
    const lightningDamageMultiplier = isThunderstorm
      ? 1.35
      : isDownpour || isRain
        ? 1.25
        : isCoastalMonsoon || isSunshower
          ? 1.12
          : 1.0;
    const coldDamageMultiplier = isBlizzard
      ? 1.28
      : isSnow
        ? 1.15
        : isRainOrStorm
          ? 1.18
          : necroMistActive
            ? 1.12
            : 1.0;
    const wetConductiveGround = isRainOrStorm || effectiveWetness >= 0.50;
    const lightningAoERadiusBonusM = isThunderstorm ? 4.0 : isRain ? 3.0 : isCoastalMonsoon ? 1.2 : 0.0;
    const lightningChainTargetsBonus = isThunderstorm ? 2 : isRain ? 1 : 0;
    const extinguishBurningSurfaces = isRainOrStorm;

    // 4. Howling Alpine Blizzard Cold Slow & Mount/Meal Immunity (高原长毛牦牛 / 霜翼冰龙 / 热汤魔物料理 / 热马奶酒)
    const rawMount = String(ctx.mountId || ctx.mountType || ctx.mountName || '').toLowerCase();
    const rawConsumables = [
      ...(Array.isArray(ctx.activeConsumables) ? ctx.activeConsumables : []),
      ...(Array.isArray(ctx.activeBuffs) ? ctx.activeBuffs : []),
      ctx.activeDrinkId || '',
      ctx.activeMealId || '',
      ctx.activeFoodBuffId || '',
      ctx.activeFoodNameZh || '',
    ]
      .map((x) => String(x || '').toLowerCase())
      .join('|');

    const ridingWoollyYak =
      rawMount.includes('yak') || rawMount.includes('牦牛') || rawMount.includes('highland_woolly_yak');
    const ridingFrostWyvernOrIceDragon =
      rawMount.includes('frost_wyvern') ||
      rawMount.includes('ice_dragon') ||
      rawMount.includes('冰翼龙') ||
      rawMount.includes('冰龙') ||
      rawMount.includes('寒霜飞龙');
    const drankHotKumisOrMonsterSoup =
      rawConsumables.includes('kumis') ||
      rawConsumables.includes('mare_milk') ||
      rawConsumables.includes('马奶酒') ||
      rawConsumables.includes('热汤') ||
      rawConsumables.includes('浓汤') ||
      rawConsumables.includes('暖锅') ||
      rawConsumables.includes('hotpot') ||
      rawConsumables.includes('冻羹') ||
      rawConsumables.includes('hearth_stew') ||
      rawConsumables.includes('hot_soup') ||
      rawConsumables.includes('cast_iron_pot');

    const coldImmunityActive = Boolean(
      ridingWoollyYak || ridingFrostWyvernOrIceDragon || drankHotKumisOrMonsterSoup || ctx.coldImmune
    );
    const coldImmunitySourceZh = ridingWoollyYak
      ? '骑乘高原长毛牦牛（厚绒御寒免疫暴风雪寒颤减速）'
      : ridingFrostWyvernOrIceDragon
        ? '骑乘极北霜翼冰龙（凛冬龙鳞免疫暴风雪寒颤减速）'
        : drankHotKumisOrMonsterSoup
          ? '享用热汤魔物料理/敕勒热马奶酒（暖流护体免疫寒颤减速）'
          : null;

    const rawOnFootMoveMult = isBlizzard ? 0.70 : isSnow && season === 'winter' ? 0.88 : 1.0;
    const rawOutdoorDeltaM = isBlizzard
      ? -1.8
      : isSnow && season === 'winter'
        ? -0.8
        : isClearRadiant || isBlossomGust
          ? 1.0
          : 0.0;
    const effectiveMoveSpeedMultiplier = coldImmunityActive && rawOnFootMoveMult < 1.0 ? 1.0 : rawOnFootMoveMult;
    const outdoorMovementDeltaM = coldImmunityActive && rawOutdoorDeltaM < 0 ? 0.0 : rawOutdoorDeltaM;

    // 5. Tailwind Gale / Monsoon Mount Stamina Coupling
    const isWindchaserSteed =
      rawMount.includes('windchaser') ||
      rawMount.includes('追风驹') ||
      rawMount.includes('steppe_steed') ||
      rawMount.includes('草原马');
    const isBactrianCamelCaravan =
      rawMount.includes('camel') ||
      rawMount.includes('bactrian') ||
      rawMount.includes('双峰驼') ||
      rawMount.includes('驼队');

    let tailwindAlignment = 1.0;
    if (ctx.travelDirXZ && typeof ctx.travelDirXZ.x === 'number') {
      const tLen = Math.hypot(ctx.travelDirXZ.x, ctx.travelDirXZ.z || 0);
      if (tLen > 1e-5) {
        tailwindAlignment =
          (ctx.travelDirXZ.x / tLen) * this._windDirectionXZ.x +
          ((ctx.travelDirXZ.z || 0) / tLen) * this._windDirectionXZ.z;
      }
    }
    const isWindWeather = isCoastalMonsoon || isHighlandGale || isAutumnGale || isDownpour;
    const hasTailwind = isWindWeather && tailwindAlignment >= -0.15;
    let mountStaminaRegenMultiplier = 1.0;
    let tailwindSpeedBonusPct = 0;
    if (hasTailwind && (isWindchaserSteed || isBactrianCamelCaravan)) {
      mountStaminaRegenMultiplier = isCoastalMonsoon || isDownpour ? 1.55 : isHighlandGale ? 1.48 : 1.32;
      tailwindSpeedBonusPct = isWindchaserSteed ? 18 : 14;
    } else if (hasTailwind) {
      mountStaminaRegenMultiplier = 1.15;
      tailwindSpeedBonusPct = 6;
    } else if (isBlizzard && !coldImmunityActive) {
      mountStaminaRegenMultiplier = 0.72;
    }

    // 6. V18 Isekai & Skill Check Modifiers:
    // - spring_blossom_petal_gust: Morale +1, Diplomacy/Persuasion +1
    // - dense_valley_spirit_fog: Stealth +3
    // - isekai_mana_aurora_spore_tide: Spell Slot Resonance Regen x1.5 (+50%), Relic Appraisal Great-Success +25%, Arcana +2
    // - eclipse_crimson_miasma: Hostile Dark-Domain Elite Frenzy active + High-Tier Magic Core Drop Rate x2.0
    const stealthCheckBonus = isSpiritFog && !dispelStatus.hazardDispelledLocally ? 3 : 0;
    const diplomacyAndPersuasionBonus = isBlossomGust ? 1 : 0;
    const arcanaCheckBonus = isManaSporeTide ? 2 : 0;
    const spellSlotRecoveryMultiplier = isManaSporeTide ? 1.50 : 1.0;
    const relicAppraisalCritBonusPct = isManaSporeTide ? 25 : 0;
    const hostileEliteFrenzyActive = eclipseMiasmaActive;
    const highTierMagicCoreDropMultiplier = isEclipseMiasma ? 2.0 : 1.0;

    const isekaiPhenomenaCoupling = {
      activeV18WeatherId: v18Id,
      manaAuroraSporeTideActive: isManaSporeTide,
      spellSlotRecoveryMultiplier,
      manaResonanceRegenBonusPct: isManaSporeTide ? 50 : 0,
      relicAppraisalCritBonusPct,
      arcanaCheckBonus,
      eclipseCrimsonMiasmaActive: eclipseMiasmaActive,
      hostileEliteFrenzyActive,
      hostileFrenzyDamageMultiplier: hostileEliteFrenzyActive ? 1.22 : 1.0,
      highTierMagicCoreDropMultiplier,
      springBlossomSocialBlessing: isBlossomGust,
      diplomacyCheckBonus: diplomacyAndPersuasionBonus,
      persuasionCheckBonus: diplomacyAndPersuasionBonus,
      spiritFogStealthVeil: stealthCheckBonus > 0,
      stealthCheckBonus,
      sunshowerDoubleRainbowActive: isSunshower || this.rainbowArcStrength > 0.15,
    };

    const localHazardState = {
      volcanicAshChokeActive: ashActive,
      necroColdMistActive: necroMistActive,
      eclipseCrimsonMiasmaActive: eclipseMiasmaActive,
      hazardDispelledLocally: dispelStatus.hazardDispelledLocally,
      dispelledByArtifactZh: dispelStatus.hazardDispelledLocally ? dispelStatus.matchedArtifactNameZh : null,
      visionRadiusMultiplier: ashActive
        ? 0.68
        : necroMistActive || eclipseMiasmaActive
          ? 0.66
          : isSpiritFog
            ? 0.80
            : isBlizzard
              ? 0.62
              : 1.0,
      perceptionCheckBonus: ashActive || necroMistActive ? -2 : isSpiritFog ? -1 : isClearRadiant ? 1 : 0,
      stealthCheckBonus,
      diplomacyCheckBonus: diplomacyAndPersuasionBonus,
      arcanaCheckBonus,
      healingReceivedMultiplier: necroMistActive ? 0.75 : 1.0,
      wisdomSaveBonus: necroMistActive || eclipseMiasmaActive ? -2 : 0,
    };

    const coldSpellSaveDcBonus = isBlizzard ? 1 : 0;
    const partyInitiativeBonus = isClearRadiant ? 1 : 0;
    const partyMoraleBonus = isBlossomGust || isSunshower || isClearRadiant ? 1 : necroMistActive || eclipseMiasmaActive ? -1 : 0;

    const autoIrrigateFarmland = isRainOrStorm || isCoastalMonsoon || isSunshower;
    const farmlandMoisturePct = isRainOrStorm ? 100 : isSunshower || isCoastalMonsoon ? 90 : isSnow || isBlizzard ? 75 : 60;
    const cropGrowthSpeedMultiplier = isSunshower
      ? 1.40
      : isRainOrStorm
        ? 1.35
        : isCoastalMonsoon
          ? 1.20
          : season === 'winter'
            ? 0.85
            : 1.0;
    const rainCropGrowthBonusPct = Math.max(0, Math.round((cropGrowthSpeedMultiplier - 1.0) * 100));

    const unlockedFishKings = [
      {
        id: sDef.fishKing.id,
        nameZh: sDef.fishKing.nameZh,
        nameEn: sDef.fishKing.nameEn,
        season,
        weatherBoosted: sDef.fishKing.peakWeathers.includes(weather) || sDef.fishKing.peakWeathers.includes(v18Id),
        spawnWeightMultiplier:
          sDef.fishKing.peakWeathers.includes(weather) || sDef.fishKing.peakWeathers.includes(v18Id) ? 2.0 : 1.15,
      },
    ];
    if (isThunderstorm) {
      unlockedFishKings.push({
        id: 'stormscale_thunder_eel_king',
        nameZh: '雷霆裂鳞鳗王',
        nameEn: 'Stormscale Thunder Eel King',
        season,
        weatherBoosted: true,
        spawnWeightMultiplier: 2.25,
      });
    }

    const fishingBiteRateMultiplier = isSunshower
      ? 1.28
      : isRainOrStorm
        ? 1.25
        : isCoastalMonsoon || isBlossomGust || isManaSporeTide
          ? 1.18
          : isBlizzard
            ? 0.80
            : 1.0;

    const activeEffectsZh = [];
    if (isBlossomGust) {
      activeEffectsZh.push('异界春樱与灵花漫舞风：旅途心情士气 +1，游说与交涉检定 +1');
    }
    if (isSunshower) {
      activeEffectsZh.push('盛夏太阳雨与虹彩水雾：双虹悬空，农田自动灌溉生长 +40%，垂钓咬钩率 +28%');
    }
    if (isRainOrStorm) {
      activeEffectsZh.push(
        `疾风骤雨/雷暴导电：火焰伤害 ${Math.round((fireDamageMultiplier - 1) * 100)}%，雷电感电伤害 +${Math.round((lightningDamageMultiplier - 1) * 100)}%（传导 +${lightningAoERadiusBonusM}m，连锁 +${lightningChainTargetsBonus}）`
      );
      activeEffectsZh.push('甘霖灌溉：全农田免浇水湿润度 100%');
    }
    if (stealthCheckBonus > 0) {
      activeEffectsZh.push('幽谷灵雾与丁达尔光束：林谷灵雾掩护，全队潜行隐匿检定 +3');
    }
    if (isManaSporeTide) {
      activeEffectsZh.push('魔素极光孢子潮：大地魔素升腾共鸣，法术位回复速度 +50%，神秘遗物鉴定大成功率 +25%，奥术检定 +2');
    }
    if (isEclipseMiasma) {
      activeEffectsZh.push('魔王蚀日绯红瘴雾：敌对暗域魔物进入精英狂暴态，击败强敌高阶魔核掉率翻倍（x2.0）');
    }
    if (isBlizzard) {
      if (coldImmunityActive) {
        activeEffectsZh.push(`极寒暴风雪御寒生效（${coldImmunitySourceZh}）：完全免疫寒颤与移速惩罚`);
      } else {
        activeEffectsZh.push('极寒暴风雪：非牦牛或冰龙坐骑移速受限（x0.70），饮用热汤魔物料理可免疫寒颤');
      }
    } else if (isSnow) {
      activeEffectsZh.push('瑞雪纷飞：冰霜伤害 +15%，地表与屋顶积雪实时渐增');
    }
    if (hasTailwind && isWindWeather) {
      activeEffectsZh.push(
        `顺风劲吹：追风驹与双峰驼队耐力恢复 x${mountStaminaRegenMultiplier.toFixed(2)}，行军移速 +${tailwindSpeedBonusPct}%`
      );
    }
    if (isVolcanicAsh || isNecroMist) {
      if (dispelStatus.hazardDispelledLocally) {
        activeEffectsZh.push(`净界庇护（${dispelStatus.matchedArtifactNameZh}）：局部驱散灾厄毒雾与火山灰雨`);
      } else if (ashActive) {
        activeEffectsZh.push('火山黑灰与余烬火星：火系伤害 +20%，露天察觉 -2（可用青铜静心梵铃局部驱散）');
      } else if (necroMistActive) {
        activeEffectsZh.push('幽冥死灵寒雾：受疗效率 75%，感知豁免 -2');
      }
    }
    activeEffectsZh.push(
      `时令物产：【${sDef.nameZh}】专属鱼王「${unlockedFishKings[0].nameZh}」现身，时令作物收成 x${sDef.seasonalCropYieldMultiplier.toFixed(2)}`
    );

    return {
      season,
      seasonNameZh: sDef.nameZh,
      weather,
      v18WeatherId: v18Id,
      weatherNameZh: wDef.nameZh,
      partyMoraleBonus,
      diplomacyCheckBonus: diplomacyAndPersuasionBonus,
      persuasionCheckBonus: diplomacyAndPersuasionBonus,
      stealthCheckBonus,
      arcanaCheckBonus,
      fireDamageMultiplier,
      lightningDamageMultiplier,
      coldDamageMultiplier,
      moveSpeedMultiplier: effectiveMoveSpeedMultiplier,
      onFootMoveSpeedMultiplier: rawOnFootMoveMult,
      blizzardColdImmune: coldImmunityActive,
      chilledStatusRisk: Boolean(isBlizzard && !coldImmunityActive),
      spellSlotRecoveryMultiplier,
      relicAppraisalCritBonusPct,
      hostileEliteFrenzyActive,
      highTierMagicCoreDropMultiplier,
      autoIrrigateFarmland,
      pbrMaterialCoupling,
      isekaiPhenomenaCoupling,
      skillChecks: {
        stealthCheckBonus,
        diplomacyCheckBonus: diplomacyAndPersuasionBonus,
        persuasionCheckBonus: diplomacyAndPersuasionBonus,
        arcanaCheckBonus,
        perceptionCheckBonus: localHazardState.perceptionCheckBonus,
        relicAppraisalCritBonusPct,
      },
      elementalConduction: {
        wetConductiveGround,
        fireDamageMultiplier,
        lightningDamageMultiplier,
        lightningAoERadiusBonusM,
        lightningChainTargetsBonus,
        extinguishBurningSurfaces,
      },
      mountAndThermalCoupling: {
        coldImmunityActive,
        coldImmunitySourceZh,
        onFootMoveSpeedMultiplier: rawOnFootMoveMult,
        effectiveMoveSpeedMultiplier,
        effectiveOutdoorMovementDeltaM: outdoorMovementDeltaM,
        tailwindActive: hasTailwind,
        tailwindAlignment: Number(tailwindAlignment.toFixed(3)),
        windDirectionXZ: { ...this._windDirectionXZ },
        windSpeedMps: this.getWindSpeedMps(),
        mountStaminaRegenMultiplier,
        tailwindSpeedBonusPct,
        ridingWoollyYak,
        ridingFrostWyvernOrIceDragon,
        isWindchaserSteed,
        isBactrianCamelCaravan,
      },
      precipitationShelter: (() => {
        const queryPos = ctx.position || ctx.worldPos || null;
        const sheltered = queryPos ? isPositionShelteredFromPrecipitation(queryPos) : false;
        const shouldSeekShelter = Boolean(
          !sheltered && queryPos && (isRainOrStorm || isSunshower || isBlizzard || isSnow || ashActive)
        );
        return {
          sheltered,
          registeredShelterVolumes: _roofShelterVolumes.length,
          nearestShelter: shouldSeekShelter ? findNearestRoofShelterVolume(queryPos, 72.0) : null,
        };
      })(),
      localHazardState,
      dispelStatus,
      combat: {
        fireDamageMultiplier,
        fireDamageDeltaPct: Math.round((fireDamageMultiplier - 1.0) * 100),
        lightningDamageMultiplier,
        lightningDamageDeltaPct: Math.round((lightningDamageMultiplier - 1.0) * 100),
        lightningAoERadiusBonusM,
        lightningChainTargetsBonus,
        coldDamageMultiplier,
        coldDamageDeltaPct: Math.round((coldDamageMultiplier - 1.0) * 100),
        extinguishBurningSurfaces,
        outdoorMovementDeltaM,
        effectiveMoveSpeedMultiplier,
        coldImmunityActive,
        coldSpellSaveDcBonus,
        partyInitiativeBonus,
        partyMoraleBonus,
        stealthCheckBonus,
        diplomacyCheckBonus: diplomacyAndPersuasionBonus,
        arcanaCheckBonus,
        spellSlotRecoveryMultiplier,
        relicAppraisalCritBonusPct,
        hostileEliteFrenzyActive,
        highTierMagicCoreDropMultiplier,
        visionRadiusMultiplier: localHazardState.visionRadiusMultiplier,
        healingReceivedMultiplier: localHazardState.healingReceivedMultiplier,
      },
      farming: {
        autoIrrigateFarmland,
        wateringExempt: autoIrrigateFarmland,
        farmlandMoisturePct,
        cropGrowthSpeedMultiplier,
        cropGrowthBonusPct: rainCropGrowthBonusPct,
        favoredSeasonalCrops: [...sDef.favoredCrops],
        seasonalCropYieldMultiplier: sDef.seasonalCropYieldMultiplier,
      },
      fishing: {
        biteRateMultiplier: fishingBiteRateMultiplier,
        activeSeasonFishKing: unlockedFishKings[0],
        unlockedSeasonalFishKings: unlockedFishKings,
      },
      activeEffectsZh,
    };
  }

  getCalendarState() {
    const year = Math.floor(this.totalDaysElapsed / this.daysPerYear) + 1;
    const dayInYearZero =
      ((this.totalDaysElapsed % this.daysPerYear) + this.daysPerYear) % this.daysPerYear;
    const dayOfYear = Math.floor(dayInYearZero) + 1;
    const dayOfSeason = (Math.floor(dayInYearZero) % this.daysPerSeason) + 1;
    const sDef = SEASON_DEFINITIONS[this.currentSeason] || SEASON_DEFINITIONS.autumn;
    const v18Id = normalizeV18WeatherId(this.v18WeatherId || this.currentWeather);
    const v18Prof = V18_WEATHER_PROFILES[v18Id] || V18_WEATHER_PROFILES.clear_radiant_breeze;
    const wDef = WEATHER_DEFINITIONS[this.currentWeather] || v18Prof;
    this.v18WeatherId = v18Id;
    this.currentWeatherNameZh = v18Prof.nameZh;

    return {
      year,
      dayOfYear,
      dayOfSeason,
      daysPerSeason: this.daysPerSeason,
      daysPerYear: this.daysPerYear,
      totalDaysElapsed: Number(this.totalDaysElapsed.toFixed(3)),
      season: this.currentSeason,
      seasonIndex: sDef.index,
      seasonNameZh: sDef.nameZh,
      seasonNameEn: sDef.nameEn,
      weather: this.currentWeather,
      weatherId: v18Id,
      v18WeatherId: v18Id,
      currentWeather: v18Id,
      currentWeatherId: v18Id,
      weatherAliasId: V18_BIDIRECTIONAL_WEATHER_ALIASES[v18Id] || v18Id,
      weatherIntensity: Number(this.weatherIntensity.toFixed(4)),
      weatherNameZh: v18Prof.nameZh,
      currentWeatherNameZh: v18Prof.nameZh,
      shortWeatherNameZh: v18Prof.shortNameZh,
      weatherNameEn: v18Prof.nameEn || wDef.nameEn,
      snowAccumulation: Number(this.snowAccumulation.toFixed(4)),
      wetnessGloss: Number(this.wetnessGloss.toFixed(4)),
      wetness: Number(this.wetnessGloss.toFixed(4)),
      frostRimIntensity: Number(this.frostRimIntensity.toFixed(4)),
      sakuraBloomRatio: Number(this.sakuraBloomRatio.toFixed(4)),
      manaSporeGlow: Number(this.manaSporeGlow.toFixed(4)),
      eclipseCrimsonTint: Number(this.eclipseCrimsonTint.toFixed(4)),
      rainbowArcStrength: Number(this.rainbowArcStrength.toFixed(4)),
      godRayIntensity: Number(this.godRayIntensity.toFixed(4)),
      lightningFlash: Number(this.lightningFlash.toFixed(4)),
      lightningFlashIntensity: Number(this.lightningFlash.toFixed(4)),
      lightningStrikeCount: this.lightningStrikeCount,
      windSpeedMps: this.getWindSpeedMps(),
      windDirectionXZ: { ...this._windDirectionXZ },
      seasonWeights: {
        spring: Number(this.seasonWeights.x.toFixed(4)),
        summer: Number(this.seasonWeights.y.toFixed(4)),
        autumn: Number(this.seasonWeights.z.toFixed(4)),
        winter: Number(this.seasonWeights.w.toFixed(4)),
      },
    };
  }

  getCelestialWheelOptions() {
    return {
      seasons: SEASON_IDS.map((id) => ({
        id,
        nameZh: SEASON_DEFINITIONS[id].nameZh,
        nameEn: SEASON_DEFINITIONS[id].nameEn,
        subtitleZh: SEASON_DEFINITIONS[id].subtitleZh,
        defaultWeather: SEASON_DEFINITIONS[id].defaultWeather,
      })),
      weathers: DYNAMIC_WEATHER_STATES.map((id) => ({
        id,
        v18ProfileId: resolveV18WeatherProfileId(id),
        nameZh: WEATHER_DEFINITIONS[id].nameZh,
        nameEn: WEATHER_DEFINITIONS[id].nameEn,
      })),
      v18WeatherProfiles: V18_WEATHER_PROFILE_IDS.map((id) => ({
        id,
        nameZh: V18_WEATHER_PROFILES[id].nameZh,
        shortNameZh: V18_WEATHER_PROFILES[id].shortNameZh,
        nameEn: V18_WEATHER_PROFILES[id].nameEn,
        category: V18_WEATHER_PROFILES[id].category,
        gameplaySummaryZh: V18_WEATHER_PROFILES[id].gameplaySummaryZh,
      })),
    };
  }
}

export class SeasonsAndDynamicWeather3D {
  constructor(sceneRenderer, options = {}) {
    this.sceneRenderer = sceneRenderer || null;
    this.isSoftwareRenderer = Boolean(
      options.isSoftwareRenderer ?? sceneRenderer?.isSoftwareRenderer
    );

    this.calendar = new SeasonAndWeatherCalendar(options);
    const resolvedScene = sceneRenderer?.isScene
      ? sceneRenderer
      : sceneRenderer?.scene || options.scene || null;
    this.camera = options.camera || sceneRenderer?.camera || null;
    this.volumetricCurtain = new VolumetricWeatherCurtainRenderer3D({
      scene: resolvedScene,
      camera: this.camera,
      isSoftwareRenderer: this.isSoftwareRenderer,
      maxInstances: options.maxInstances,
      subterraneanFloor: options.subterraneanFloor,
    });
    this.particles = this.volumetricCurtain;
    this.particleSystem = this.volumetricCurtain;
    this.weatherMesh = this.volumetricCurtain.weatherMesh;

    this._regionalBlender = createRegionalAtmosphereBlenderState();
    this._resolvedParticleMode = this.calendar.currentWeather;
    this.currentWeather = this.calendar.v18WeatherId;
    this.currentWeatherNameZh = getV18WeatherDisplayNameZh(this.calendar.v18WeatherId);
    this._lastSyncedSeq = _sharedActiveV18WeatherSync.updatedSeq || 0;
    this._focusPos = new THREE.Vector3(0, 6, 0);
  }

  _syncLocalWeatherFieldsFromCalendar() {
    this.currentWeather = normalizeV18WeatherId(this.calendar.v18WeatherId || this.calendar.currentWeather);
    this.currentWeatherNameZh = getV18WeatherDisplayNameZh(this.currentWeather);
    this._lastSyncedSeq = _sharedActiveV18WeatherSync.updatedSeq || 0;
  }

  _pullSharedWeatherIfExternallyUpdated() {
    if ((_sharedActiveV18WeatherSync.updatedSeq || 0) > (this._lastSyncedSeq || 0)) {
      const targetId = _sharedActiveV18WeatherSync.v18WeatherId;
      if (targetId && this.calendar.v18WeatherId !== targetId) {
        this.calendar.setWeather(targetId, {
          immediate: true,
          intensity: _sharedActiveV18WeatherSync.intensity ?? 1.0,
        });
      }
      this._syncLocalWeatherFieldsFromCalendar();
    }
  }

  setRegionalAtmosphereInfluence(influence = {}, options = {}) {
    return this._regionalBlender.setInfluence(influence, options);
  }

  getRegionalAtmosphereState() {
    return this._regionalBlender.getSnapshot();
  }

  setSeason(seasonId, options) {
    const res = this.calendar.setSeason(seasonId, options);
    this._syncLocalWeatherFieldsFromCalendar();
    return res;
  }

  cycleSeason(options) {
    const res = this.calendar.cycleSeason(options);
    this._syncLocalWeatherFieldsFromCalendar();
    return res;
  }

  setWeather(weatherId, options = {}) {
    const rawStr = String(weatherId || '').trim();
    const rawLower = rawStr.toLowerCase();
    const isCloudyExplicit =
      rawLower === 'cloudy' || rawLower === 'overcast' || rawLower === 'partly_cloudy' || rawStr.includes('阴');
    const canonical = normalizeV18WeatherId(weatherId);
    const phys = resolvePhysicalWeatherKey(weatherId);
    const effectiveKey = isCloudyExplicit
      ? 'cloudy'
      : V18_WEATHER_PROFILE_IDS.includes(phys)
        ? phys
        : (phys !== 'clear' || rawLower.includes('clear') ? phys : canonical);
    const res = this.calendar.setWeather(effectiveKey, options);
    this._resolvedParticleMode = this.calendar.currentWeather;
    this._syncLocalWeatherFieldsFromCalendar();
    if (options?.immediate !== false) {
      const camObj = this.camera || this.sceneRenderer?.camera || null;
      this.primeWeatherCurtainAroundCamera(
        camObj?.position || this._focusPos,
        null,
        this.calendar.currentWeather,
        {
          weatherIntensity: this.calendar.weatherIntensity,
          season: this.calendar.currentSeason,
          daylightFactor: 0.9,
          lightningFlash: this.calendar.lightningFlash,
          lightningStrikeCount: this.calendar.lightningStrikeCount,
          boltAzimuthSign: this.calendar._boltAzimuthSign,
          rainbowArcStrength: this.calendar.rainbowArcStrength,
          calendarWeather: this.calendar.currentWeather,
          postRainSunbreakTimer: this.calendar.postRainSunbreakTimer,
          isOvercastCloudy: this.calendar._isOvercastCloudy,
          godRayIntensity: this.calendar.godRayIntensity,
          windDirectionXZ: this.calendar._windDirectionXZ,
          windSpeedMps: this.calendar.getWindSpeedMps(),
        }
      );
    }
    return res;
  }

  setWeatherImmediate(weatherId, intensity = 1.0) {
    return this.setWeatherStateImmediate(weatherId, intensity);
  }

  setWeatherStateImmediate(weatherId, intensity = 1.0) {
    const rawStr = String(weatherId || '').trim();
    const rawLower = rawStr.toLowerCase();
    const isCloudyExplicit =
      rawLower === 'cloudy' || rawLower === 'overcast' || rawLower === 'partly_cloudy' || rawStr.includes('阴');
    const canonical = normalizeV18WeatherId(weatherId);
    const phys = resolvePhysicalWeatherKey(weatherId);
    const effectiveKey = isCloudyExplicit
      ? 'cloudy'
      : V18_WEATHER_PROFILE_IDS.includes(phys)
        ? phys
        : (phys !== 'clear' || rawLower.includes('clear') ? phys : canonical);
    const out = this.calendar.setWeatherStateImmediate(effectiveKey, intensity);
    this._resolvedParticleMode = this.calendar.currentWeather;
    this._syncLocalWeatherFieldsFromCalendar();
    const camObj = this.camera || this.sceneRenderer?.camera || null;
    this.primeWeatherCurtainAroundCamera(
      camObj?.position || this._focusPos,
      null,
      this.calendar.currentWeather,
      {
        weatherIntensity: this.calendar.weatherIntensity,
        season: this.calendar.currentSeason,
        daylightFactor: 0.9,
        lightningFlash: this.calendar.lightningFlash,
        lightningStrikeCount: this.calendar.lightningStrikeCount,
        boltAzimuthSign: this.calendar._boltAzimuthSign,
        rainbowArcStrength: this.calendar.rainbowArcStrength,
        calendarWeather: this.calendar.currentWeather,
        postRainSunbreakTimer: this.calendar.postRainSunbreakTimer,
        isOvercastCloudy: this.calendar._isOvercastCloudy,
        godRayIntensity: this.calendar.godRayIntensity,
        windDirectionXZ: this.calendar._windDirectionXZ,
        windSpeedMps: this.calendar.getWindSpeedMps(),
      }
    );
    return out;
  }

  primeWeatherCurtainAroundCamera(cameraPos = null, cameraForward = null, weatherId = null, options = {}) {
    let targetCurtainMode = weatherId;
    if (weatherId && !String(weatherId).toLowerCase().startsWith('stratum_f')) {
      const reqPhys = resolvePhysicalWeatherKey(weatherId);
      targetCurtainMode = reqPhys;
      if (this.calendar.currentWeather !== reqPhys) {
        this.calendar.setWeatherStateImmediate(reqPhys, options.weatherIntensity ?? this.calendar.weatherIntensity);
      }
      this._resolvedParticleMode = this.calendar.currentWeather;
      this._syncLocalWeatherFieldsFromCalendar();
    }
    const camObj = options.camera || this.camera || this.sceneRenderer?.camera || null;
    if (camObj) this.volumetricCurtain.camera = camObj;
    const effPos = cameraPos || camObj?.position || this._focusPos;
    if (effPos && typeof effPos.x === 'number') {
      this._focusPos.set(effPos.x, effPos.y ?? 6, effPos.z ?? 0);
    } else if (Array.isArray(effPos)) {
      this._focusPos.set(effPos[0] || 0, effPos[1] ?? 6, effPos[2] || 0);
    }
    return this.volumetricCurtain.primeWeatherCurtainAroundCamera(
      effPos,
      cameraForward,
      targetCurtainMode || this.calendar.currentWeather,
      {
        weatherIntensity: this.calendar.weatherIntensity,
        season: this.calendar.currentSeason,
        daylightFactor: 0.9,
        lightningFlash: this.calendar.lightningFlash,
        lightningStrikeCount: this.calendar.lightningStrikeCount,
        boltAzimuthSign: this.calendar._boltAzimuthSign,
        rainbowArcStrength: this.calendar.rainbowArcStrength,
        calendarWeather: this.calendar.currentWeather,
        postRainSunbreakTimer: this.calendar.postRainSunbreakTimer,
        isOvercastCloudy: this.calendar._isOvercastCloudy,
        godRayIntensity: this.calendar.godRayIntensity,
        windDirectionXZ: this.calendar._windDirectionXZ,
        windSpeedMps: this.calendar.getWindSpeedMps(),
        ...options,
      }
    );
  }

  setSubterraneanStratumParticleMode(floorIndex, options = {}) {
    const res = this.volumetricCurtain.setSubterraneanStratumParticleMode(floorIndex, options);
    this._resolvedParticleMode = res.active ? res.profileId : this.calendar.currentWeather;
    return res;
  }

  getSubterraneanStratumParticleMode() {
    return this.volumetricCurtain.getSubterraneanStratumParticleMode();
  }

  getUpcomingWeatherForecast(hoursAhead = 6) {
    return this.calendar.getUpcomingWeatherForecast(hoursAhead);
  }

  cycleWeather(options) {
    return this.calendar.cycleWeather(options);
  }

  advanceDays(deltaDays, options) {
    return this.calendar.advanceDays(deltaDays, options);
  }

  triggerLightningBolt(intensity) {
    return this.calendar.triggerLightningBolt(intensity);
  }

  setThunderCallback(callback) {
    this.calendar.setThunderCallback(callback);
  }

  getActiveGameplayModifiers(context = {}) {
    this._pullSharedWeatherIfExternallyUpdated();
    return this.calendar.getActiveGameplayModifiers(context);
  }

  getHudWeatherSnapshot() {
    this._pullSharedWeatherIfExternallyUpdated();
    const st = this.getState();
    return {
      weatherId: st.v18WeatherId,
      v18WeatherId: st.v18WeatherId,
      currentWeather: st.currentWeather,
      currentWeatherId: st.v18WeatherId,
      weatherAliasId: st.weatherAliasId,
      weatherNameZh: st.weatherNameZh,
      currentWeatherNameZh: st.currentWeatherNameZh,
      shortWeatherNameZh: st.shortWeatherNameZh,
      seasonId: st.season,
      seasonNameZh: st.seasonNameZh,
      weatherIntensity: st.weatherIntensity,
      wetness: st.wetness,
      snowAccumulation: st.snowAccumulation,
      activeParticles: st.activeParticles,
      activeSplashCount: this.volumetricCurtain.activeSplashCount,
      activeRainbowCount: this.volumetricCurtain.activeRainbowCount,
    };
  }

  evaluateWeatherGameplayCoupling(context = {}) {
    return this.calendar.evaluateWeatherGameplayCoupling(context);
  }

  resolveSpellWeatherCoupling(spellSpec = {}, context = {}) {
    return this.calendar.resolveSpellWeatherCoupling(spellSpec, context);
  }

  activateWeatherDispelArtifact(itemIdOrName, worldPos = this._focusPos, options = {}) {
    return this.calendar.activateWeatherDispelArtifact(itemIdOrName, worldPos, options);
  }

  clearWeatherDispelZones() {
    return this.calendar.clearWeatherDispelZones();
  }

  queryLocalDispelStatus(worldPos = this._focusPos) {
    return this.calendar.queryLocalDispelStatus(worldPos);
  }

  registerRoofShelterVolumes(volumes, options = {}) {
    return registerRoofShelterVolumes(volumes, options);
  }

  registerV19SpecializedAndMaritimeShelters(payload = {}, options = {}) {
    return registerV19SpecializedAndMaritimeShelters(payload, options);
  }

  updateMaritimeShipCabinShelterPose(vesselId, shipPose = {}) {
    return updateMaritimeShipCabinShelterPose(vesselId, shipPose);
  }

  unregisterRoofShelterVolumes(sourceIdOrVolumeId) {
    return unregisterRoofShelterVolumes(sourceIdOrVolumeId);
  }

  clearRoofShelterVolumes(sourceId = null) {
    return clearRoofShelterVolumes(sourceId);
  }

  isPositionShelteredFromPrecipitation(xOrPos, y = undefined, z = undefined, options = {}) {
    return isPositionShelteredFromPrecipitation(xOrPos, y, z, options);
  }

  findNearestRoofShelterVolume(worldPos = this._focusPos, maxRadiusM = 64.0, options = {}) {
    return findNearestRoofShelterVolume(worldPos, maxRadiusM, options);
  }

  findNearestPrecipitationShelterForNpc(worldPos = this._focusPos, maxRadiusM = 64.0, options = {}) {
    return findNearestRoofShelterVolume(worldPos, maxRadiusM, options);
  }

  getRoofShelterRegistrySnapshot() {
    return getRoofShelterRegistrySnapshot();
  }

  verifyDoubleRainbowContinuity() {
    return this.volumetricCurtain.verifyDoubleRainbowContinuity();
  }

  setWindDirection(dx, dz) {
    return this.calendar.setWindDirection(dx, dz);
  }

  getWindDirection() {
    return this.calendar.getWindDirection();
  }

  getCelestialWheelOptions() {
    return this.calendar.getCelestialWheelOptions();
  }

  evaluateLightingModulation(daylightFactor = 0.95) {
    return this.calendar.evaluateLightingModulation(daylightFactor, this._regionalBlender);
  }

  getState() {
    this._pullSharedWeatherIfExternallyUpdated();
    this._syncLocalWeatherFieldsFromCalendar();
    const regSnap = this._regionalBlender.getSnapshot();
    return {
      ...this.calendar.getCalendarState(),
      resolvedParticleMode: this._resolvedParticleMode,
      activeParticles: this.volumetricCurtain.activeInstanceCount,
      totalActiveCurtainInstances: this.volumetricCurtain.totalActiveInstances,
      maxParticles: this.volumetricCurtain.maxInstances,
      regionalProfileId: regSnap.profileId,
      regionalWeight: regSnap.weight,
      regionalTargetWeight: regSnap.targetWeight,
      hostileGloomMix: regSnap.hostileGloomMix,
      lightingModulation: this.evaluateLightingModulation(0.95),
      shaderUniforms: getGlobalSeasonShaderSnapshot(),
    };
  }

  update(dt, focusPos, env = {}) {
    let resolvedEnv = env && typeof env === 'object' ? env : {};
    let resolvedFocus = focusPos;
    if (
      focusPos &&
      typeof focusPos === 'object' &&
      !Array.isArray(focusPos) &&
      typeof focusPos.x !== 'number' &&
      (focusPos.focusPos || focusPos.timeHours !== undefined || focusPos.daylightFactor !== undefined)
    ) {
      resolvedEnv = focusPos;
      resolvedFocus = focusPos.focusPos || null;
    }
    if (resolvedFocus) {
      if (Array.isArray(resolvedFocus)) {
        this._focusPos.set(resolvedFocus[0] || 0, resolvedFocus[1] ?? 6, resolvedFocus[2] || 0);
      } else if (typeof resolvedFocus.x === 'number') {
        this._focusPos.set(resolvedFocus.x, resolvedFocus.y ?? 6, resolvedFocus.z ?? 0);
      }
    } else if (this.sceneRenderer?.cameraController?.currentTarget) {
      this._focusPos.copy(this.sceneRenderer.cameraController.currentTarget);
    }

    this._regionalBlender.update(dt);
    this.calendar.update(dt);

    const regW = this._regionalBlender.weight;
    const rLive = this._regionalBlender.live;
    if (regW > 0.01 && (rLive.snowFloor > 0 || rLive.frostFloor > 0 || rLive.wetnessFloor > 0)) {
      syncGlobalSeasonShaderUniforms({
        snowAccumulation: Math.max(this.calendar.snowAccumulation, regW * rLive.snowFloor),
        frostRimIntensity: Math.max(this.calendar.frostRimIntensity, regW * rLive.frostFloor),
        wetnessGloss: Math.max(this.calendar.wetnessGloss, regW * rLive.wetnessFloor),
      });
    }

    let particleMode = resolvedEnv.mode || this.calendar.currentWeather;
    let overrideCount = resolvedEnv.overrideCount;
    if (!resolvedEnv.mode && regW >= 0.18 && rLive.preferredParticleMode) {
      const wCur = this.calendar.v18WeatherId;
      if (wCur !== 'thunder_tempest_lightning' && wCur !== 'howling_alpine_blizzard') {
        particleMode = rLive.preferredParticleMode;
        const baseBudget = this.volumetricCurtain._resolveBudgetForMode(particleMode);
        const ramp = clamp((regW - 0.14) / 0.72, 0.12, 1.0);
        overrideCount = Math.max(4, Math.round(baseBudget * ramp * (rLive.particleDensityScale ?? 1.0)));
      }
    }
    const localDispel = this.calendar.queryLocalDispelStatus(this._focusPos);
    if (localDispel.hazardDispelledLocally) {
      const baseCnt =
        typeof overrideCount === 'number'
          ? overrideCount
          : this.volumetricCurtain._resolveBudgetForMode(particleMode);
      overrideCount = Math.max(4, Math.round(baseCnt * localDispel.particleSuppressionMultiplier));
    }
    this._resolvedParticleMode = particleMode;

    const camObj = resolvedEnv.camera || this.camera || this.sceneRenderer?.camera || null;
    if (camObj) this.volumetricCurtain.camera = camObj;
    const curtainAnchor = resolvedEnv.cameraPos || camObj?.position || this._focusPos;

    this.volumetricCurtain.update(dt, curtainAnchor, {
      mode: particleMode,
      overrideCount,
      weatherIntensity: this.calendar.weatherIntensity,
      season: this.calendar.currentSeason,
      daylightFactor: resolvedEnv.daylightFactor ?? 0.9,
      lightningFlash: this.calendar.lightningFlash,
      lightningStrikeCount: this.calendar.lightningStrikeCount,
      boltAzimuthSign: this.calendar._boltAzimuthSign,
      rainbowArcStrength: this.calendar.rainbowArcStrength,
      calendarWeather: this.calendar.currentWeather,
      postRainSunbreakTimer: this.calendar.postRainSunbreakTimer,
      isOvercastCloudy: this.calendar._isOvercastCloudy,
      godRayIntensity: this.calendar.godRayIntensity,
      windDirectionXZ: this.calendar._windDirectionXZ,
      windSpeedMps: this.calendar.getWindSpeedMps(),
      sunOffset: resolvedEnv.sunOffset,
      sunDir: resolvedEnv.sunDir,
      sunColor: resolvedEnv.sunColor ?? (regW > 0.25 ? rLive.sunColor : undefined),
      skyShadowColor: resolvedEnv.skyShadowColor ?? (regW > 0.25 ? rLive.hemiSkyColor : undefined),
      fogColor: resolvedEnv.fogColor ?? (regW > 0.25 ? rLive.horizonFogColor : undefined),
      groundY: resolvedEnv.groundY ?? (this._focusPos.y - 1.5),
      cameraPos: curtainAnchor,
      cameraForward: resolvedEnv.cameraForward || null,
      subterraneanFloor: resolvedEnv.subterraneanFloor,
    });
  }

  dispose() {
    this.volumetricCurtain.dispose();
    this.weatherMesh = null;
  }
}

export default SeasonsAndDynamicWeather3D;

/**
 * @file src/dev/showcase/PreviewCapabilities.js
 * Single pure, engine-free source of truth for showcase preview capabilities,
 * `replacementSystem` visibility gating, non-version capability labels, and
 * human-readable pack display names.
 *
 * Shared by:
 * - `scripts/build/showcase-index-worker.mjs` (build-time extraction)
 * - `scripts/build/showcase-index.mjs` (catalog index encoding & cache hash)
 * - `src/dev/showcase/CatalogIndexClient.js` (client decoding & stale checks)
 * - `src/dev/showcase/WeatherPreview.js` (supported particle morphology table)
 * - `src/dev/assetViewerApp.js` (fallback path, filtering, and UI labels)
 *
 * Zero Three.js, zero DOM, zero `src/world/**`, zero `src/app/**`, zero packs.
 */

import { replacementSystem } from '../../core/asset_runtime/WorldAssetPolicy.js';
import { mealThermalProfile } from '../../domain/dining/ThermalStatus.js';

export const PREVIEW_CAPABILITY_SCHEMA_VERSION = 3;

export const CAPABILITY_FLAGS = Object.freeze({
  NONE: 0,
  HAS_BAKED_AO: 1 << 0,
  HAS_BUILD_VISUAL: 1 << 1,
  LIVE_WEATHER: 1 << 2,
  HIDDEN_REPLACEMENT: 1 << 3,
  THERMAL: 1 << 4,
  WEARABLE: 1 << 5,
  MECHANISM: 1 << 6,
  WATER: 1 << 7,
  ANIMATED_RIG: 1 << 8,
  CUTAWAY_BUILDING: 1 << 9,
  DYNAMIC_SURFACE: 1 << 10,
  REPLACED_BY_ENGINE: 1 << 11,
  WIND_DRIVEN: 1 << 12,
  CLOCK_DRIVEN: 1 << 13,
  ACTUATOR: 1 << 14,
  ROOM_KIT: 1 << 15,
  DEFERRED_MECHANISM: 1 << 16,
  LIVE_EXPRESSION: 1 << 17,
});

const INTERACTIVE_CAPABILITY_MASK =
  CAPABILITY_FLAGS.LIVE_WEATHER |
  CAPABILITY_FLAGS.LIVE_EXPRESSION |
  CAPABILITY_FLAGS.THERMAL |
  CAPABILITY_FLAGS.WEARABLE |
  CAPABILITY_FLAGS.MECHANISM |
  CAPABILITY_FLAGS.WATER |
  CAPABILITY_FLAGS.ANIMATED_RIG |
  CAPABILITY_FLAGS.CUTAWAY_BUILDING;

export const WEATHER_RECIPE_FAMILIES = Object.freeze([
  'water_flow',
  'cascade_mist',
  'atmosphere_particle',
]);

const WEATHER_RECIPE_FAMILY_SET = new Set(WEATHER_RECIPE_FAMILIES);

export const WEATHER_PARTICLE_SHAPES = Object.freeze({
  slanted_rain_streaks: Object.freeze(['rain']),
  thunder_storm_hail: Object.freeze(['rain', 'snow']),
  sakura_petals: Object.freeze(['autumn_leaves']),
  autumn_maple_leaves: Object.freeze(['autumn_leaves']),
  crystalline_snowflakes: Object.freeze(['snow']),
  volcanic_cinder_ash: Object.freeze(['ember_ash']),
  mana_aurora_spores: Object.freeze(['pollen']),
  subterranean_glow_spores: Object.freeze(['pollen']),
  crimson_miasma_wisp: Object.freeze(['pollen']),
  golden_meadow_pollen: Object.freeze(['pollen']),
  coastal_sea_mist_spray: Object.freeze(['pollen']),
  badland_ochre_sand: Object.freeze(['pollen']),
});

export const LIVE_WEATHER_SYSTEMS = Object.freeze(['weather_fx', 'water_weather_fx']);

const LIVE_WEATHER_SYSTEM_SET = new Set(LIVE_WEATHER_SYSTEMS);

const LIVE_EXPRESSION_PACK_ID = 'pack_c7_race_facial_expressions';
const REQUIRED_EXPRESSION_EMOTION_KEYS = Object.freeze([
  'calm',
  'joy',
  'anger',
  'surprise',
  'focus',
  'fatigue',
  'talk',
  'hurt',
]);

// Closed paired table mirroring the 17 canonical C7 facial entries in
// `src/avatar/ExpressionBinding.js` so catalog indexing stays zero-Three.js.
const LIVE_EXPRESSION_SPECS = Object.freeze({
  c7_face_human: Object.freeze({ raceKey: 'human', pupilShape: 'round_voxel', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: false }),
  c7_face_elf: Object.freeze({ raceKey: 'elf', pupilShape: 'round_voxel', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: true }),
  c7_face_drow: Object.freeze({ raceKey: 'drow', pupilShape: 'vertical_slit', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: true }),
  c7_face_dwarf: Object.freeze({ raceKey: 'dwarf', pupilShape: 'round_voxel', hasSnout: false, hasTusks: false, hasBeard: true, hasMovableEars: false }),
  c7_face_duergar: Object.freeze({ raceKey: 'duergar', pupilShape: 'round_voxel', hasSnout: false, hasTusks: false, hasBeard: true, hasMovableEars: false }),
  c7_face_halfling: Object.freeze({ raceKey: 'halfling', pupilShape: 'round_voxel', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: false }),
  c7_face_half_orc: Object.freeze({ raceKey: 'half_orc', pupilShape: 'round_voxel', hasSnout: false, hasTusks: true, hasBeard: false, hasMovableEars: false }),
  c7_face_half_elf: Object.freeze({ raceKey: 'half_elf', pupilShape: 'round_voxel', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: true }),
  c7_face_gnome: Object.freeze({ raceKey: 'gnome', pupilShape: 'round_voxel', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: true }),
  c7_face_saltcave_gnome: Object.freeze({ raceKey: 'saltcave_gnome', pupilShape: 'round_voxel', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: true }),
  c7_face_tiefling: Object.freeze({ raceKey: 'tiefling', pupilShape: 'luminous_solid', hasSnout: false, hasTusks: true, hasBeard: false, hasMovableEars: true }),
  c7_face_dragonborn: Object.freeze({ raceKey: 'dragonborn', pupilShape: 'vertical_slit', hasSnout: true, hasTusks: true, hasBeard: false, hasMovableEars: false }),
  c7_face_clifferry_folk: Object.freeze({ raceKey: 'clifferry_folk', pupilShape: 'vertical_slit', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: true }),
  c7_face_lampborn: Object.freeze({ raceKey: 'lampborn', pupilShape: 'luminous_solid', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: false }),
  c7_face_ridgeborn: Object.freeze({ raceKey: 'ridgeborn', pupilShape: 'round_voxel', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: false }),
  c7_face_catfolk: Object.freeze({ raceKey: 'catfolk', pupilShape: 'vertical_slit', hasSnout: true, hasTusks: true, hasBeard: false, hasMovableEars: true }),
  c7_face_woodland_giant: Object.freeze({ raceKey: 'woodland_giant', pupilShape: 'amber_horizontal', hasSnout: false, hasTusks: false, hasBeard: false, hasMovableEars: true }),
});

export const REPLACEMENT_SYSTEM_INFO = Object.freeze({
  weather_fx: Object.freeze({
    label: '体积气象系统',
    liveAdapter: true,
    reason: '已接入引擎体积气象与风场动态预览，无需查看静态替代占位。',
  }),
  water_weather_fx: Object.freeze({
    label: '水体与气象配方',
    liveAdapter: true,
    reason: '已接入引擎水面流动、瀑布水雾或气象粒子动态预览。',
  }),
  avatar_expression: Object.freeze({
    label: '角色表情系统',
    liveAdapter: true,
    reason: '已接入角色表情状态机动态预览，选中后可切换神态与眨眼；缺少完整表情元数据的条目仍默认隐藏。',
  }),
  layout: Object.freeze({
    label: '聚落布局规划器',
    liveAdapter: false,
    reason: '该条目已改由聚落布局规划器在世界生成时处理，当前仅保留静态占位。',
  }),
  polity_ui: Object.freeze({
    label: '政体与势力界面',
    liveAdapter: false,
    reason: '该条目已改由政体数据与界面层呈现，当前仅保留静态替代占位。',
  }),
  wardrobe_ui: Object.freeze({
    label: '衣橱分区图谱',
    liveAdapter: false,
    reason: '该条目已改由衣橱分区数据与试穿系统管理，当前仅保留静态占位。',
  }),
  story_data: Object.freeze({
    label: '剧情与事件数据',
    liveAdapter: false,
    reason: '该条目已改由剧情与事件数据层消费，无独立三维展品。',
  }),
  marine_encounter: Object.freeze({
    label: '海域遭遇系统',
    liveAdapter: false,
    reason: '该条目已改由海域遭遇事件与生物系统调度，当前仅保留静态占位。',
  }),
});

const FALLBACK_REPLACEMENT_INFO = Object.freeze({
  label: '引擎替代系统',
  liveAdapter: false,
  reason: '该条目已改由引擎或数据系统接管，当前仅保留静态替代占位。',
});

export const CAPABILITY_FILTER_OPTIONS = Object.freeze([
  Object.freeze({ id: 'all', label: '全部预览能力', mask: 0 }),
  Object.freeze({ id: 'weather', label: '动态天气', mask: CAPABILITY_FLAGS.LIVE_WEATHER }),
  Object.freeze({ id: 'expression', label: '角色表情', mask: CAPABILITY_FLAGS.LIVE_EXPRESSION }),
  Object.freeze({ id: 'water', label: '动态水景', mask: CAPABILITY_FLAGS.WATER }),
  Object.freeze({ id: 'thermal', label: '冷热餐食', mask: CAPABILITY_FLAGS.THERMAL }),
  Object.freeze({ id: 'mechanism', label: '可动机构', mask: CAPABILITY_FLAGS.MECHANISM }),
  Object.freeze({ id: 'wearable', label: '人体试穿', mask: CAPABILITY_FLAGS.WEARABLE }),
  Object.freeze({ id: 'animated', label: '骨骼动作', mask: CAPABILITY_FLAGS.ANIMATED_RIG }),
  Object.freeze({ id: 'building', label: '建筑剖切', mask: CAPABILITY_FLAGS.CUTAWAY_BUILDING }),
  Object.freeze({ id: 'static', label: '静态展品', mask: 0 }),
  Object.freeze({
    id: 'replacement_stub',
    label: '替代占位',
    mask: CAPABILITY_FLAGS.HIDDEN_REPLACEMENT,
    advancedOnly: true,
  }),
]);

const CAPABILITY_OPTION_BY_ID = new Map(CAPABILITY_FILTER_OPTIONS.map((opt) => [opt.id, opt]));

const CAPABILITY_BADGE_LABELS = Object.freeze([
  Object.freeze([CAPABILITY_FLAGS.LIVE_WEATHER, '动态天气']),
  Object.freeze([CAPABILITY_FLAGS.LIVE_EXPRESSION, '角色表情']),
  Object.freeze([CAPABILITY_FLAGS.WATER, '动态水景']),
  Object.freeze([CAPABILITY_FLAGS.THERMAL, '冷热餐食']),
  Object.freeze([CAPABILITY_FLAGS.WEARABLE, '人体试穿']),
  Object.freeze([CAPABILITY_FLAGS.MECHANISM, '可动机构']),
  Object.freeze([CAPABILITY_FLAGS.WIND_DRIVEN, '风力驱动']),
  Object.freeze([CAPABILITY_FLAGS.CLOCK_DRIVEN, '时钟联动']),
  Object.freeze([CAPABILITY_FLAGS.ACTUATOR, '可动开合']),
  Object.freeze([CAPABILITY_FLAGS.ANIMATED_RIG, '骨骼动作']),
  Object.freeze([CAPABILITY_FLAGS.CUTAWAY_BUILDING, '建筑剖切']),
  Object.freeze([CAPABILITY_FLAGS.DYNAMIC_SURFACE, '动态材质']),
  Object.freeze([CAPABILITY_FLAGS.DEFERRED_MECHANISM, '待拆件标注']),
  Object.freeze([CAPABILITY_FLAGS.HIDDEN_REPLACEMENT, '静态替代占位']),
]);

const PACK_DISPLAY_NAMES = Object.freeze({
  dev_exemplars: '开发样板',
  pack_c1_biomes_surface_wonders: '地表地貌与奇观',
  pack_c1_flora_instanced_botany: '常规植被与林木',
  pack_c1_subterranean_six_strata: '地下六层地貌',
  pack_c1_buildings_rural_massing: '村镇建筑基础',
  pack_c1_buildings_civic_landmarks: '主城公共地标',
  pack_c1_labyrinth_structures_enclaves: '深井结构与飞地',
  pack_c1_furnishings_interior_fixtures: '室内家具与陈设',
  pack_c1_premises_leasable_blueprints: '可租商铺蓝图',
  pack_c1_settlement_layouts_landmarks: '聚落布局与地标',
  pack_c1_weather_curtains_volumetric: '体积气象幕',
  pack_c2_races_classes_builds: '种族与职业设定',
  pack_c2_monsters_isekai_ecology: '生态魔物图鉴',
  pack_c2_fauna_natural_wildlife: '自然野生动物',
  pack_c2_pets_companions: '伙伴与宠物',
  pack_c2_wardrobe_fashion_dyes: '衣橱服饰与染色',
  pack_c2_weapons_tools_instruments: '武器工具与乐器',
  pack_c2_culinary_tableware_feasts: '宴席料理与餐具',
  pack_c2_relics_artifacts_curios: '遗物古玩与奇珍',
  pack_c2_maritime_vessels_islands: '航海船只与岛屿',
  pack_c2_quests_factions_contracts: '任务势力与契约',
  pack_c3_culture_kingdom_morningstar: '晨星王国风貌',
  pack_c3_culture_commonwealth_copperanvil: '赤砧联邦风貌',
  pack_c3_culture_concord_emerald_bough: '翠枝协约风貌',
  pack_c3_culture_marches_ironthorn: '铁棘边疆风貌',
  pack_c3_culture_steppe_nomad_khanate: '草原游牧汗国风貌',
  pack_c3_culture_greyharbor_south: '南灰港城邦风貌',
  pack_c3_culture_astral_monastic_order: '观星修会风貌',
  pack_c3_culture_mistfen_apothecary_coven: '雾泽药师会风貌',
  pack_c3_culture_clockwork_relic_expedition: '发条遗迹团风貌',
  pack_c3_culture_pelagic_eight_isles: '远洋八岛风貌',
  pack_c4_culture_morningstar_harvest_tourney: '晨星丰收比武',
  pack_c4_culture_copperanvil_deepforge_railworks: '赤砧深炉轨工',
  pack_c4_culture_emerald_bough_starlight_sanctum: '翠枝星露圣所',
  pack_c4_culture_ironthorn_frostpass_garrison: '铁棘霜隘戍堡',
  pack_c4_culture_steppe_naadam_caravan_bazaar: '草原商队集市',
  pack_c4_culture_greyharbor_shipyard_admiralty: '灰港船坞海务',
  pack_c4_culture_astral_order_scriptorium_sanctuary: '观星抄经圣殿',
  pack_c4_culture_mistfen_spore_alchemists_market: '雾泽孢子炼金市',
  pack_c4_culture_clockwork_grand_orrery_foundry: '发条星仪大铸厂',
  pack_c4_culture_pelagic_coral_sanctuary_regatta: '远洋珊瑚帆赛',
  pack_c6_homeland_spawns_villages: '故里聚落与村舍',
  pack_c6_guild_and_frontier_halls: '行会与边疆大厅',
  pack_c6_route_c_cloaks_hair_expressions: '披风发束与饰件',
  pack_c6_mh_monster_ecology_parts: '生态巨兽与素材',
  pack_c6_mh_monster_forged_gear: '巨兽素材锻装',
  pack_c6_isekai_slow_life_homestead: '田园宅邸与器具',
  pack_c6_camp_feasts_and_tavern_dishes: '营地炊事与酒馆菜',
  pack_c6_wow_mounts_caravans_companions: '坐骑商队与随从',
  pack_c6_labyrinth_floors_and_ff_crystals: '深井层域与晶簇',
  pack_c6_random_encounters_and_copy_audit: '随机遭遇与事件',
  pack_c7_race_facial_expressions: '种族面部表情',
  pack_c7_route_c_soft_cloth_parts: '柔布垂坠饰件',
  pack_c7_legacy_wardrobe_zone_meta: '衣橱分区图谱集',
  pack_c7_water_cascade_weather_recipes: '水体瀑布与气象配方',
  pack_c7_homeland_micro_villages_b: '故里村落扩展',
  pack_c7_territory_town_building_kits: '领地城镇建筑套件',
  pack_c7_seasonal_crops_orchards_fish: '时令作物果园与鱼',
  pack_c7_tavern_feasts_brewing_crafts: '酒馆宴饮与酿造',
  pack_c7_mh_apex_monsters_and_gear: '顶阶巨兽与装备',
  pack_c7_deepwell_biomes_and_living_npcs: '深井生态与行者',
  pack_c8_random_biome_landmarks: '随机生态地标',
  pack_c8_living_town_streets_and_squares: '市井街巷与广场',
  pack_c8_interior_shops_and_guild_rooms: '商铺内景与会室',
  pack_c8_seasonal_festivals_and_fairs: '四季庆典与庙会',
  pack_c8_ranch_livestock_pets_and_coops: '牧场牲畜与禽舍',
  pack_c8_artisan_crafts_music_and_alchemy: '匠作乐器与炼金',
  pack_c8_warfront_and_calamity_setpieces: '战线与灾变布景',
  pack_c8_mh_subspecies_and_endgame_gear: '亚种巨兽与高阶装',
  pack_c8_deepwell_boss_arenas_and_relics: '深井首领厅与遗物',
  pack_c8_guild_commissions_and_chronicles: '行会委托与典籍',
  pack_c9_grand_freeport_landmarks: '自由港大港地标',
  pack_c9_grand_capital_core_plazas: '王都核心广场',
  pack_c9_hub_social_exhibits_and_life: '主城展陈与日常',
  pack_c9_rare_encounter_clue_sites: '稀有遭遇线索点',
  pack_c9_signature_provenance_weapons: '传世名锻武器',
  pack_c9_signature_relics_and_garments: '典藏遗物与礼服',
  pack_c9_rare_crops_orchards_and_crafts: '珍稀作物与精工',
  pack_c9_rare_color_morph_companions: '珍稀毛色伙伴',
  pack_c9_deepwell_secret_floors_and_bosses: '深井秘层与首领',
  pack_c9_world_event_and_estate_blueprints: '世界事件与庄园',
  pack_c10_temperate_and_birch_forests: '温带与白桦林',
  pack_c10_alpine_snow_and_highland_flora: '高山雪线与高地植被',
  pack_c10_coastal_saltmarsh_and_reefs: '海岸盐沼与礁石',
  pack_c10_desert_oasis_and_volcanic_landforms: '沙漠绿洲与火山',
  pack_c10_underdark_fungi_and_crystals: '幽暗菌群与晶脉',
  pack_c10_roads_bridges_and_waystations: '道路桥梁与驿站',
  pack_c10_farmlands_pastures_and_fences: '农田牧草与篱笆',
  pack_c10_urban_streets_lanterns_and_clutter: '城镇街灯与杂物',
  pack_c10_ambient_wildlife_and_critters: '环境小兽与飞禽',
  pack_c10_ancient_ruins_and_shrines: '古遗迹与神龛',
  pack_c11_17race_civilian_wardrobe_a: '各族常服甲集',
  pack_c11_17race_civilian_wardrobe_b: '各族常服乙集',
  pack_c11_artisan_workshops_and_machines: '匠人工坊与机械',
  pack_c11_music_arts_and_collectibles: '音乐艺术与藏品',
  pack_c11_carriages_ships_and_airships: '马车船舰与飞艇',
  pack_c11_mh_ecosystem_mid_tier_beasts: '中阶生态巨兽',
  pack_c11_mh_mid_tier_forged_arsenal: '中阶素材武库',
  pack_c11_tavern_banquets_and_regional_snacks: '酒馆盛宴与风味小吃',
  pack_c11_deepwell_traps_puzzles_and_camps: '深井机关谜题与营地',
  pack_c11_living_world_story_props_and_clues: '世界故事道具与线索',
  pack_c12_quest_bespoke_props: '任务定制道具',
  pack_fauna_creature_families_core: '生物族群核心',
  pack_fauna_creature_families_hostiles: '敌对生物族群',
  pack_fauna_creature_families_wildlife: '野生生物族群',
  pack_fauna_creature_families_expansion: '扩展生物族群',
});

function hasOwn(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function isPlainObject(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object') return { ok: false, exists: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, exists: false, value: undefined };
  if ('get' in desc || 'set' in desc) return { ok: false, exists: true, value: undefined };
  return { ok: true, exists: true, value: desc.value };
}

function humanizePackId(packId) {
  const raw = String(packId || '').trim();
  if (!raw) return '';
  const stripped = raw
    .replace(/^pack_(?:c\d+_)?/i, '')
    .replace(/^(?:culture_|fauna_)/i, '')
    .replace(/\broute_c\b/gi, '');
  const tokens = stripped
    .split('_')
    .filter((tok) => tok && !/^(?:v\d+|c\d+|mh|wow|ff)$/i.test(tok));
  if (tokens.length === 0) return raw.replace(/^pack_/i, '').replace(/_/g, ' ');
  return tokens.map((tok) => tok.charAt(0).toUpperCase() + tok.slice(1)).join(' ');
}

/**
 * Format a pack identifier for display. By default hides raw `pack_c*`
 * technical prefixes behind clean readable labels; keeps raw `packId` intact
 * when `showTechnical` is enabled.
 */
export function formatPackDisplayName(packId, { showTechnical = false } = {}) {
  const raw = String(packId || '').trim();
  if (!raw) return '';
  if (showTechnical) return raw;
  if (hasOwn(PACK_DISPLAY_NAMES, raw)) return PACK_DISPLAY_NAMES[raw];
  return humanizePackId(raw);
}

/**
 * Format an internal `craftTier` into user-facing capability wording without
 * exposing `v1`/`v2`/`v3` version suffixes.
 */
export function formatCraftTierLabel(craftTier, { short = false } = {}) {
  if (craftTier === 'v3_mastercraft') return short ? '高精' : '高精雕琢';
  if (craftTier === 'v2_sculpted') return short ? '光影' : '烘焙光影';
  return short ? '基础' : '基础待修';
}

/**
 * Verify whether an engine-replaced weather/water entry supplies real inputs
 * accepted by `WeatherPreview.js` (never inferring from asset names alone).
 */
export function hasLiveWeatherAdapter(entry, system = null) {
  if (!entry || typeof entry !== 'object') return false;
  const resolved = system === null ? replacementSystem(entry.packId || '', entry) : system;
  if (!LIVE_WEATHER_SYSTEM_SET.has(resolved)) return false;

  if (typeof entry.recipeFamily === 'string' && WEATHER_RECIPE_FAMILY_SET.has(entry.recipeFamily)) {
    if (entry.recipeFamily === 'water_flow') return Boolean(entry.waterFlowRecipe);
    if (entry.recipeFamily === 'cascade_mist') return Boolean(entry.cascadeMistRecipe);
    if (entry.recipeFamily === 'atmosphere_particle') return Boolean(entry.atmosphereParticleRecipe);
    return false;
  }

  if (typeof entry.createInstance === 'function') {
    try {
      const profile = entry.createInstance();
      const curtain = profile?.particleCurtainSpec;
      const wind = profile?.windVectorSpec;
      return Boolean(
        curtain &&
          wind &&
          typeof curtain.maxParticleCount === 'number' &&
          curtain.maxParticleCount > 0 &&
          typeof curtain.morphology === 'string' &&
          hasOwn(WEATHER_PARTICLE_SHAPES, curtain.morphology)
      );
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Verify whether an `avatar_expression` catalog entry belongs to the 17 paired
 * C7 racial facial entries and supplies complete, accessor-free metadata that
 * matches its expected morphology (never inferring from asset names alone).
 */
export function hasLiveExpressionAdapter(entry, system = null) {
  if (!isPlainObject(entry)) return false;
  const idProp = readOwnData(entry, 'id');
  const packIdProp = readOwnData(entry, 'packId');
  const categoryProp = readOwnData(entry, 'category');
  const baseClassProp = readOwnData(entry, 'baseClass');
  const metaProp = readOwnData(entry, 'facialExpressionMeta');
  if (!idProp.ok || !packIdProp.ok || !categoryProp.ok || !baseClassProp.ok || !metaProp.ok) {
    return false;
  }
  const entryPackId = packIdProp.exists && packIdProp.value !== undefined ? packIdProp.value : '';
  if (entryPackId !== null && entryPackId !== '' && entryPackId !== LIVE_EXPRESSION_PACK_ID) {
    return false;
  }
  const id = typeof idProp.value === 'string' ? idProp.value : '';
  if (!id) return false;

  const summary = {
    id,
    category: categoryProp.exists ? categoryProp.value : undefined,
    baseClass: baseClassProp.exists ? baseClassProp.value : undefined,
  };
  const resolved =
    system === null ? replacementSystem(typeof entryPackId === 'string' ? entryPackId : '', summary) : system;
  if (resolved !== 'avatar_expression') return false;
  if (!hasOwn(LIVE_EXPRESSION_SPECS, id)) return false;

  const spec = LIVE_EXPRESSION_SPECS[id];
  const meta = metaProp.value;
  if (!isPlainObject(meta)) return false;

  const metaEntryId = readOwnData(meta, 'entryId');
  const metaRaceKey = readOwnData(meta, 'raceKey');
  const anatomyProp = readOwnData(meta, 'anatomyProfile');
  const emotionsProp = readOwnData(meta, 'emotions');
  if (!metaEntryId.ok || !metaRaceKey.ok || !anatomyProp.ok || !emotionsProp.ok) return false;
  if (metaEntryId.value !== id || metaRaceKey.value !== spec.raceKey) return false;

  const anatomy = anatomyProp.value;
  if (!isPlainObject(anatomy)) return false;
  const pupilProp = readOwnData(anatomy, 'pupilShape');
  const irisProp = readOwnData(anatomy, 'irisPresetsHex');
  const scleraProp = readOwnData(anatomy, 'scleraHex');
  const browProp = readOwnData(anatomy, 'browArchetype');
  const muzzleProp = readOwnData(anatomy, 'muzzleAndJawOffset');
  const earProp = readOwnData(anatomy, 'earAndHornOffsets');
  const blinkProp = readOwnData(anatomy, 'blinkCadence');
  if (!pupilProp.ok || !irisProp.ok || !scleraProp.ok || !browProp.ok || !muzzleProp.ok || !earProp.ok || !blinkProp.ok) {
    return false;
  }
  if (pupilProp.value !== spec.pupilShape) return false;
  if (!Array.isArray(irisProp.value) || irisProp.value.length === 0) return false;
  for (let i = 0; i < irisProp.value.length; i += 1) {
    const item = readOwnData(irisProp.value, i);
    if (!item.ok || !item.exists || typeof item.value !== 'number' || !Number.isFinite(item.value)) {
      return false;
    }
  }
  if (typeof scleraProp.value !== 'number' || !Number.isFinite(scleraProp.value)) return false;

  const brow = browProp.value;
  const muzzle = muzzleProp.value;
  const ear = earProp.value;
  const blink = blinkProp.value;
  if (!isPlainObject(brow) || !isPlainObject(muzzle) || !isPlainObject(ear) || !isPlainObject(blink)) {
    return false;
  }
  const finiteFields = [
    [brow, 'browWidthM', true],
    [brow, 'browThicknessM', true],
    [brow, 'ridgeForwardOffsetM', false],
    [brow, 'defaultArchSlope', false],
    [muzzle, 'muzzleForwardM', false],
    [muzzle, 'jawWidthScale', true],
    [muzzle, 'tuskProtrusionM', false],
    [muzzle, 'beardMaskCoverage', false],
    [blink, 'meanIntervalSec', true],
    [blink, 'jitterSec', false],
    [blink, 'closeDurationMs', true],
    [blink, 'openDurationMs', true],
    [blink, 'doubleBlinkProbability', false],
  ];
  for (let i = 0; i < finiteFields.length; i += 1) {
    const [holder, field, mustBePositive] = finiteFields[i];
    const prop = readOwnData(holder, field);
    if (!prop.ok || !prop.exists || typeof prop.value !== 'number' || !Number.isFinite(prop.value)) {
      return false;
    }
    if (mustBePositive && prop.value <= 0) return false;
  }
  if (blink.jitterSec < 0) return false;
  const earMovable = readOwnData(ear, 'hasMovableEars');
  if (!earMovable.ok || !earMovable.exists || typeof earMovable.value !== 'boolean') return false;
  if (earMovable.value !== spec.hasMovableEars) return false;
  if ((muzzle.muzzleForwardM >= 0.03) !== spec.hasSnout) return false;
  if ((muzzle.tuskProtrusionM > 0.005) !== spec.hasTusks) return false;
  if ((muzzle.beardMaskCoverage >= 0.35) !== spec.hasBeard) return false;

  const emotions = emotionsProp.value;
  if (!isPlainObject(emotions)) return false;
  for (let i = 0; i < REQUIRED_EXPRESSION_EMOTION_KEYS.length; i += 1) {
    const em = readOwnData(emotions, REQUIRED_EXPRESSION_EMOTION_KEYS[i]);
    if (!em.ok || !em.exists || !isPlainObject(em.value)) return false;
  }
  return true;
}

/**
 * Compute deterministic capability flags and default visibility from a raw
 * catalog entry descriptor and `WorldAssetPolicy.replacementSystem`.
 */
export function classifyEntryCapabilities(packId, entry = {}, { hasBakedAO } = {}) {
  const safeEntry = entry && typeof entry === 'object' ? entry : {};
  const system = replacementSystem(packId, safeEntry) || null;
  const hasBuildVisual =
    typeof safeEntry.buildVisual === 'function' ||
    safeEntry.hasBuildVisual === true ||
    safeEntry._hasBuildVisual === true;
  const bakedAO =
    typeof hasBakedAO === 'boolean'
      ? hasBakedAO
      : Boolean(safeEntry.hasBakedAO || safeEntry.craftMeta?.hasBakedAO);

  const liveWeather = hasLiveWeatherAdapter(safeEntry, system);
  const liveExpression = hasLiveExpressionAdapter(safeEntry, system);
  const hiddenByDefault = Boolean(system && !liveWeather && !liveExpression);

  const kineticParts = Array.isArray(safeEntry.kineticParts) ? safeEntry.kineticParts : [];
  let hasWind = false;
  let hasClock = false;
  let hasKineticActuator = false;
  for (let i = 0; i < kineticParts.length; i += 1) {
    const part = kineticParts[i];
    if (!part || typeof part !== 'object') continue;
    if (part.mode === 'wind' || (part.mode === 'rotate' && part.wind === true)) hasWind = true;
    if (part.mode === 'clock') hasClock = true;
    if (part.mode === 'actuator') hasKineticActuator = true;
  }

  const articulations = Array.isArray(safeEntry.furnishingMeta?.articulations)
    ? safeEntry.furnishingMeta.articulations
    : [];
  const hasMechanism = kineticParts.length > 0 || articulations.length > 0;
  const hasActuator = hasKineticActuator || articulations.length > 0;
  const hasDeferredMechanism =
    !hasMechanism &&
    Boolean(
      (Array.isArray(safeEntry.articulationMetadata) && safeEntry.articulationMetadata.length > 0) ||
        (Array.isArray(safeEntry.furnishingMeta?.articulationMetadata) &&
          safeEntry.furnishingMeta.articulationMetadata.length > 0) ||
        safeEntry.kineticMetadata != null ||
        safeEntry.atomicMetadata != null
    );

  const hasWater = Boolean(
    (Array.isArray(safeEntry.waterFeatures) && safeEntry.waterFeatures.length > 0) ||
      safeEntry.waterLayout ||
      (liveWeather &&
        (safeEntry.recipeFamily === 'water_flow' || safeEntry.recipeFamily === 'cascade_mist'))
  );
  const hasThermal = Boolean(mealThermalProfile(safeEntry));
  const hasWearable = Boolean(
    hasBuildVisual &&
      (safeEntry.category === 'garment' ||
        safeEntry.garmentMeta?.slot ||
        safeEntry.rigSchema === 'voxel_v3_wearable')
  );
  const hasAnimatedRig = Boolean(
    safeEntry.motionProfile ||
      (Array.isArray(safeEntry.availableActions) && safeEntry.availableActions.length > 0) ||
      safeEntry.creatureFamily ||
      safeEntry.creatureMeta?.articulated ||
      safeEntry.rigSchema
  );
  const hasRoomKit = hasOwn(safeEntry, 'roomKit');
  const hasCutawayBuilding = Boolean(
    safeEntry.buildingMeta ||
      safeEntry.category === 'building' ||
      safeEntry.category === 'complex' ||
      hasRoomKit
  );
  const hasDynamicSurface = Boolean(
    (Array.isArray(safeEntry.clothParts) && safeEntry.clothParts.length > 0) ||
      (Array.isArray(safeEntry.glassPanes) && safeEntry.glassPanes.length > 0)
  );

  let flags = CAPABILITY_FLAGS.NONE;
  if (bakedAO) flags |= CAPABILITY_FLAGS.HAS_BAKED_AO;
  if (hasBuildVisual) flags |= CAPABILITY_FLAGS.HAS_BUILD_VISUAL;
  if (liveWeather) flags |= CAPABILITY_FLAGS.LIVE_WEATHER;
  if (liveExpression) flags |= CAPABILITY_FLAGS.LIVE_EXPRESSION;
  if (hiddenByDefault) flags |= CAPABILITY_FLAGS.HIDDEN_REPLACEMENT;
  if (hasThermal) flags |= CAPABILITY_FLAGS.THERMAL;
  if (hasWearable) flags |= CAPABILITY_FLAGS.WEARABLE;
  if (hasMechanism) flags |= CAPABILITY_FLAGS.MECHANISM;
  if (hasWater) flags |= CAPABILITY_FLAGS.WATER;
  if (hasAnimatedRig) flags |= CAPABILITY_FLAGS.ANIMATED_RIG;
  if (hasCutawayBuilding) flags |= CAPABILITY_FLAGS.CUTAWAY_BUILDING;
  if (hasDynamicSurface) flags |= CAPABILITY_FLAGS.DYNAMIC_SURFACE;
  if (system) flags |= CAPABILITY_FLAGS.REPLACED_BY_ENGINE;
  if (hasWind) flags |= CAPABILITY_FLAGS.WIND_DRIVEN;
  if (hasClock) flags |= CAPABILITY_FLAGS.CLOCK_DRIVEN;
  if (hasActuator) flags |= CAPABILITY_FLAGS.ACTUATOR;
  if (hasRoomKit) flags |= CAPABILITY_FLAGS.ROOM_KIT;
  if (hasDeferredMechanism) flags |= CAPABILITY_FLAGS.DEFERRED_MECHANISM;

  return Object.freeze({
    flags,
    replacementSystem: system,
    hasLiveWeather: liveWeather,
    hasLiveExpression: liveExpression,
    hiddenByDefault,
  });
}

/**
 * Decode a stored capability bitmask into canonical query fields.
 */
export function capabilitiesFromFlags(rawFlags, system = null) {
  const flags = Number.isFinite(rawFlags) ? rawFlags | 0 : 0;
  const resolvedSystem = typeof system === 'string' && system.length > 0 ? system : null;
  const hasLiveWeather = (flags & CAPABILITY_FLAGS.LIVE_WEATHER) !== 0;
  const hasLiveExpression = (flags & CAPABILITY_FLAGS.LIVE_EXPRESSION) !== 0;
  const hiddenByDefault = (flags & CAPABILITY_FLAGS.HIDDEN_REPLACEMENT) !== 0;
  const list = [];
  if (hasLiveWeather) list.push('weather');
  if (hasLiveExpression) list.push('expression');
  if ((flags & CAPABILITY_FLAGS.WATER) !== 0) list.push('water');
  if ((flags & CAPABILITY_FLAGS.THERMAL) !== 0) list.push('thermal');
  if ((flags & CAPABILITY_FLAGS.MECHANISM) !== 0) list.push('mechanism');
  if ((flags & CAPABILITY_FLAGS.WEARABLE) !== 0) list.push('wearable');
  if ((flags & CAPABILITY_FLAGS.ANIMATED_RIG) !== 0) list.push('animated');
  if ((flags & CAPABILITY_FLAGS.CUTAWAY_BUILDING) !== 0) list.push('building');
  if (hiddenByDefault) list.push('replacement_stub');
  else if (list.length === 0) list.push('static');

  return Object.freeze({
    flags,
    replacementSystem: resolvedSystem,
    hasLiveWeather,
    hasLiveExpression,
    hiddenByDefault,
    list: Object.freeze(list),
  });
}

export function isHiddenReplacement(item) {
  if (!item || typeof item !== 'object') return false;
  if (item.hiddenByDefault === true) return true;
  const flags = Number(item.capabilityFlags ?? 0);
  return (flags & CAPABILITY_FLAGS.HIDDEN_REPLACEMENT) !== 0;
}

export function matchesCapabilityFilter(item, capabilityFilter = 'all') {
  if (!capabilityFilter || capabilityFilter === 'all') return true;
  const opt = CAPABILITY_OPTION_BY_ID.get(capabilityFilter);
  if (!opt) return false;
  const flags = Number(item?.capabilityFlags ?? 0);
  if (capabilityFilter === 'static') {
    return (
      (flags & CAPABILITY_FLAGS.HIDDEN_REPLACEMENT) === 0 &&
      (flags & INTERACTIVE_CAPABILITY_MASK) === 0
    );
  }
  return (flags & opt.mask) !== 0;
}

export function describeHiddenReplacement(item) {
  if (!isHiddenReplacement(item)) return null;
  const system =
    typeof item?.replacementSystem === 'string' && item.replacementSystem.length > 0
      ? item.replacementSystem
      : null;
  const info =
    system && hasOwn(REPLACEMENT_SYSTEM_INFO, system)
      ? REPLACEMENT_SYSTEM_INFO[system]
      : FALLBACK_REPLACEMENT_INFO;
  return Object.freeze({
    system,
    label: info.label,
    reason: info.reason,
    summary: `已由「${info.label}」接管，默认目录已隐藏该静态替代占位。`,
  });
}

export function formatPrimaryCapabilityBadge(item) {
  const flags = Number(item?.capabilityFlags ?? 0);
  if ((flags & CAPABILITY_FLAGS.HIDDEN_REPLACEMENT) !== 0) {
    return { label: '替代占位', cls: 'tier-pill--v1' };
  }
  if ((flags & CAPABILITY_FLAGS.LIVE_WEATHER) !== 0) {
    return {
      label: (flags & CAPABILITY_FLAGS.WATER) !== 0 ? '动态水景' : '动态天气',
      cls: 'tier-pill--v2',
    };
  }
  if ((flags & CAPABILITY_FLAGS.LIVE_EXPRESSION) !== 0) {
    return { label: '角色表情', cls: 'tier-pill--v2' };
  }
  if ((flags & CAPABILITY_FLAGS.THERMAL) !== 0) return { label: '冷热餐食', cls: 'tier-pill--v2' };
  if ((flags & CAPABILITY_FLAGS.WEARABLE) !== 0) return { label: '人体试穿', cls: 'tier-pill--v2' };
  if ((flags & CAPABILITY_FLAGS.MECHANISM) !== 0) return { label: '可动机构', cls: 'tier-pill--v2' };
  if ((flags & CAPABILITY_FLAGS.WATER) !== 0) return { label: '动态水景', cls: 'tier-pill--v2' };
  if ((flags & CAPABILITY_FLAGS.ANIMATED_RIG) !== 0) return { label: '骨骼动作', cls: 'tier-pill--v2' };
  const tier = item?.craftTier || 'v1_legacy';
  return {
    label: formatCraftTierLabel(tier, { short: true }),
    cls: tier !== 'v1_legacy' ? 'tier-pill--v2' : 'tier-pill--v1',
  };
}

export function formatCapabilityLabels(rawFlags) {
  const flags = Number.isFinite(rawFlags) ? rawFlags | 0 : 0;
  const out = [];
  for (let i = 0; i < CAPABILITY_BADGE_LABELS.length; i += 1) {
    const [bit, label] = CAPABILITY_BADGE_LABELS[i];
    if ((flags & bit) !== 0) out.push(label);
  }
  if (out.length === 0) out.push('静态展品');
  return out;
}

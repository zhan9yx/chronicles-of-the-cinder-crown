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

export const PREVIEW_CAPABILITY_SCHEMA_VERSION = 4;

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
  LIVE_WARDROBE: 1 << 18,
  DUAL_VARIANT: 1 << 19,
});

const INTERACTIVE_CAPABILITY_MASK =
  CAPABILITY_FLAGS.LIVE_WEATHER |
  CAPABILITY_FLAGS.LIVE_EXPRESSION |
  CAPABILITY_FLAGS.LIVE_WARDROBE |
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

const LIVE_WARDROBE_PACK_ID = 'pack_c7_legacy_wardrobe_zone_meta';
const LIVE_WARDROBE_SOURCE_TIER = 'core_140_catalog';
const LIVE_WARDROBE_SOURCE_PACK_ID = 'core_wardrobe_140';
const LIVE_WARDROBE_MAX_RECORDS = 2048;
const LIVE_WARDROBE_MAX_ZONES = 64;
const FORBIDDEN_OWN_KEYS = Object.freeze(['__proto__', 'constructor', 'prototype']);

const LIVE_WARDROBE_SPECS = Object.freeze({
  c7_wzone_atlas_head_face: Object.freeze({
    coveredSlots: Object.freeze(['headwear_hat', 'face_accessory']),
  }),
  c7_wzone_atlas_upper_torso: Object.freeze({
    coveredSlots: Object.freeze(['upper_outfit']),
  }),
  c7_wzone_atlas_lower_foot: Object.freeze({
    coveredSlots: Object.freeze(['lower_outfit', 'footwear_shoes']),
  }),
  c7_wzone_atlas_cloak_waist: Object.freeze({
    coveredSlots: Object.freeze(['cloak_backpiece', 'waist_ornament']),
  }),
});

// Closed 140-entry garment-to-slot table mirroring `FASHION_GARMENTS_140_LIST` in
// `src/systems/WardrobeFashionAndDyeSystem3D.js` so catalog indexing stays zero-Three.js.
const CORE_WARDROBE_IDS_BY_SLOT = Object.freeze({
  headwear_hat: Object.freeze([
    'hat_academy_astrolabe_spire_hat',
    'hat_academy_novice_cowl',
    'hat_common_baker_flat_cap',
    'hat_common_bamboo_rain_kasa',
    'hat_common_patched_linen_hood',
    'hat_dwarf_feast_horned_coronet',
    'hat_dwarf_runebrass_guild_cap',
    'hat_elven_canopy_stalker_hood',
    'hat_elven_reed_mist_kasa',
    'hat_elven_silverleaf_wreath',
    'hat_maritime_admiral_tricorn',
    'hat_maritime_sailor_striped_cap',
    'hat_maritime_storm_bosun_tricorn',
    'hat_nomad_sable_ushanka',
    'hat_nomad_snowfox_winter_cap',
    'hat_sunspire_auric_laurel_coronet',
    'hat_sunspire_chamberlain_beret',
    'hat_sunspire_velvet_cavalier',
    'hat_troupe_harlequin_velvet_cap',
    'hat_troupe_plumage_cavalier',
  ]),
  face_accessory: Object.freeze([
    'face_academy_alchemist_fume_goggles',
    'face_academy_astrolabe_monocle',
    'face_academy_silver_round_glasses',
    'face_common_copper_hoop_earring',
    'face_common_linen_dust_kerchief',
    'face_common_tortoiseshell_glasses',
    'face_dwarf_appraiser_loupe_monocle',
    'face_dwarf_furnace_brass_goggles',
    'face_elven_dewdrop_leaf_earring',
    'face_elven_mist_silk_veil',
    'face_maritime_pearl_compass_earring',
    'face_maritime_squall_salt_goggles',
    'face_nomad_falconer_turquoise_earring',
    'face_nomad_glacier_snow_goggles',
    'face_nomad_sandstorm_veil',
    'face_sunspire_noble_gold_monocle',
    'face_sunspire_opera_gilded_mask',
    'face_sunspire_ruby_drop_earring',
    'face_troupe_phantom_velvet_mask',
    'face_troupe_rose_lace_veil',
  ]),
  upper_outfit: Object.freeze([
    'upper_academy_herbology_capelet_smock',
    'upper_academy_star_uniform_tunic',
    'upper_common_patchwork_hemp_smock',
    'upper_common_ranger_leather_capelet',
    'upper_common_tavern_bartender_vest',
    'upper_common_weathered_ronin_tunic',
    'upper_dwarf_guildhall_banquet_doublet',
    'upper_dwarf_master_smith_apron',
    'upper_elven_leafvein_embroidered_tunic',
    'upper_elven_warden_capelet_coat',
    'upper_maritime_captain_tailcoat',
    'upper_maritime_sailor_striped_shirt',
    'upper_maritime_squall_capelet_reefer',
    'upper_nomad_sable_collar_deel',
    'upper_nomad_steppe_falconer_jacket',
    'upper_sunspire_crimson_court_vest',
    'upper_sunspire_duelist_doublet',
    'upper_sunspire_velvet_tailcoat',
    'upper_troupe_acrobat_slashed_doublet',
    'upper_troupe_troubadour_tailcoat',
  ]),
  lower_outfit: Object.freeze([
    'lower_academy_pleated_uniform_skirt',
    'lower_academy_scholar_tailored_slacks',
    'lower_common_carpenter_kneepad_pants',
    'lower_common_country_linen_skirt',
    'lower_common_mudstained_wayfarer_pants',
    'lower_common_patched_rolled_hemp_pants',
    'lower_dwarf_forge_kneepad_trousers',
    'lower_dwarf_thane_pleated_kilt',
    'lower_elven_glade_pleated_skirt',
    'lower_elven_lily_wrap_culottes',
    'lower_elven_strider_breeches',
    'lower_maritime_captain_breeches',
    'lower_maritime_dockwright_kneepad_pants',
    'lower_maritime_sailor_wide_pants',
    'lower_nomad_festival_pleated_skirt',
    'lower_nomad_suede_riding_chaps',
    'lower_sunspire_court_riding_breeches',
    'lower_sunspire_velvet_pleated_skirt',
    'lower_troupe_dancer_layered_skirt',
    'lower_troupe_stage_striped_breeches',
  ]),
  footwear_shoes: Object.freeze([
    'shoe_academy_field_expedition_boots',
    'shoe_academy_silver_buckle_loafers',
    'shoe_common_deerskin_walker_boots',
    'shoe_common_mason_hobnail_boots',
    'shoe_common_merchant_clean_brogues',
    'shoe_common_patched_canvas_shoes',
    'shoe_common_straw_wayfarer_sandals',
    'shoe_dwarf_guildmaster_brogues',
    'shoe_dwarf_steeltoe_riveted_boots',
    'shoe_elven_deerskin_leaf_boots',
    'shoe_elven_vine_woven_sandals',
    'shoe_maritime_captain_cuffed_sea_boots',
    'shoe_maritime_deckhand_rope_sandals',
    'shoe_maritime_harbor_riveted_waders',
    'shoe_nomad_felt_lined_riding_boots',
    'shoe_nomad_steppe_suede_ankle_boots',
    'shoe_sunspire_cavalier_riding_boots',
    'shoe_sunspire_court_buckle_brogues',
    'shoe_troupe_fencer_cuffed_boots',
    'shoe_troupe_velvet_ribbon_brogues',
  ]),
  cloak_backpiece: Object.freeze([
    'cloak_academy_prefect_short_cape',
    'cloak_academy_stargazer_swallowtail',
    'cloak_common_herbalist_bamboo_creel',
    'cloak_common_patchwork_rain_poncho',
    'cloak_common_shepherd_fleece_greatcape',
    'cloak_common_street_busker_lute_wrap',
    'cloak_common_wayfarer_short_cloak',
    'cloak_dwarf_bearfur_thane_greatcape',
    'cloak_dwarf_prospector_ore_basket',
    'cloak_elven_apothecary_herb_basket',
    'cloak_elven_leaf_mantle_short_cloak',
    'cloak_elven_moonlight_swallowtail',
    'cloak_maritime_admiral_storm_cape',
    'cloak_maritime_watch_short_oilcape',
    'cloak_nomad_horseman_short_mantle',
    'cloak_nomad_wolffur_blizzard_greatcape',
    'cloak_sunspire_ermine_winter_greatcape',
    'cloak_sunspire_heraldic_swallowtail',
    'cloak_troupe_ballad_crimson_lute_cape',
    'cloak_troupe_bard_lute_shawl',
  ]),
  waist_ornament: Object.freeze([
    'waist_academy_alchemist_vial_holster',
    'waist_academy_astrolabe_scroll_belt',
    'waist_common_brass_buckle_leather_belt',
    'waist_common_carpenter_plier_holster',
    'waist_common_mugwort_mosquito_sachet',
    'waist_common_shopkeeper_abacus_pendant',
    'waist_common_wayfarer_tin_water_flask',
    'waist_dwarf_darkale_pewter_flask',
    'waist_dwarf_gold_abacus_ledger_belt',
    'waist_dwarf_master_tool_holster',
    'waist_elven_celadon_jade_pendant',
    'waist_elven_fragrant_herb_sachet',
    'waist_maritime_anchor_buckle_belt',
    'waist_maritime_rum_hip_flask',
    'waist_nomad_kumis_silver_flask',
    'waist_nomad_steppe_spice_sachet',
    'waist_sunspire_heraldic_brass_belt',
    'waist_sunspire_royal_jade_tassel',
    'waist_troupe_duelist_sword_tassel',
    'waist_troupe_rose_perfume_sachet',
  ]),
});

const CORE_WARDROBE_SLOT_BY_ID = (() => {
  const map = new Map();
  const slotNames = Object.keys(CORE_WARDROBE_IDS_BY_SLOT);
  for (let i = 0; i < slotNames.length; i += 1) {
    const slot = slotNames[i];
    const ids = CORE_WARDROBE_IDS_BY_SLOT[slot];
    for (let j = 0; j < ids.length; j += 1) {
      map.set(ids[j], slot);
    }
  }
  return map;
})();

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
    liveAdapter: true,
    reason: '已接入隔离衣橱试穿与双通道染色预览，选中后可切换槽位、成衣样本与染区；缺少完整分区与样本规格的条目仍默认隐藏。',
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
  Object.freeze({ id: 'wardrobe', label: '衣橱试穿', mask: CAPABILITY_FLAGS.LIVE_WARDROBE }),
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
  Object.freeze([CAPABILITY_FLAGS.LIVE_WARDROBE, '衣橱试穿']),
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
  pack_megacity_pilot_kit: '海港水力巨城模块套件',
  pack_megacity_pilot_landmarks: '海港水力巨城核心地标',
  pack_portable_items: '通用硬质便携小件',
  pack_hero_avatar_exemplars: '英雄人形精雕样板',
  pack_urban_section_kit: '街道断面路沿与排水构件',
  pack_foundation_edge_kit: '墙脚接地与店前外摆构件',
  pack_streetwall_connectors: '沿街墙面连接与拱廊构件',
  pack_landform_local_details: '局部地貌细节与岩石小景',
  pack_eco_canopy_clusters: '生态林冠与灌丛群落',
  pack_culinary_common_everyday_staples: '日常基础口粮与空腔餐具',
  pack_weapons_common_starter_melee: '基础木铁近战武器',
  pack_props_micro_garnish_floaters: '微体素汤饮漂浮配料与点缀',
  pack_props_common_everyday_containers: '日常基础空腔容器与贮水器皿',
  pack_weapons_common_starter_ranged_shields: '基础木制弓弩、投具与盾牌',
  pack_wardrobe_common_everyday_footwear: '日常基础布鞋、草履与工靴',
  pack_wardrobe_common_everyday_garments: '日常基础麻布衣裤与劳作外褂',
  pack_weapons_tools_common_everyday_tools: '日常农作、木工与炊事手持工具',
  pack_props_common_camp_lighting_gear: '露营行囊、照明火具与行旅杂项',
  pack_furnishings_common_humble_furniture: '农家与平价旅店朴素木作家具',
  pack_props_common_street_yard_clutter: '街巷院落柴堆、围栏与户外杂物',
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

function readOwnEnumerableData(obj, key) {
  if (!obj || typeof obj !== 'object') return { ok: false, exists: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, exists: false, value: undefined };
  if (!desc.enumerable || 'get' in desc || 'set' in desc) {
    return { ok: false, exists: true, value: undefined };
  }
  return { ok: true, exists: true, value: desc.value };
}

function isCleanPlainRecord(val) {
  if (!isPlainObject(val)) return false;
  if (Object.getOwnPropertySymbols(val).length > 0) return false;
  for (let i = 0; i < FORBIDDEN_OWN_KEYS.length; i += 1) {
    if (hasOwn(val, FORBIDDEN_OWN_KEYS[i])) return false;
  }
  return true;
}

function isCanonicalId(val) {
  return typeof val === 'string' && val.length > 0 && val.length <= 128 && val === val.trim() && !/\s/.test(val);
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

function isValidStandaloneExpressionSpecObject(spec) {
  if (!isPlainObject(spec)) return false;
  const containerKeys = ['presets', 'expressions', 'states', 'emotions', 'channels'];
  for (let i = 0; i < containerKeys.length; i += 1) {
    const prop = readOwnData(spec, containerKeys[i]);
    if (!prop.ok) return false;
    if (!prop.exists || prop.value == null) continue;
    if (Array.isArray(prop.value) && prop.value.length > 0) return true;
    if (isPlainObject(prop.value) && Object.keys(prop.value).length > 0) return true;
  }
  return false;
}

function hasStandaloneExpressionSpec(entry) {
  if (!isPlainObject(entry)) return false;
  const flagProp = readOwnData(entry, 'hasExpressionSpec');
  if (!flagProp.ok) return false;
  if (flagProp.exists && flagProp.value === true) return true;

  const specProp = readOwnData(entry, 'expressionSpec');
  if (!specProp.ok) return false;
  if (specProp.exists && isValidStandaloneExpressionSpecObject(specProp.value)) return true;

  const metaProp = readOwnData(entry, 'creatureMeta');
  if (metaProp.ok && metaProp.exists && isPlainObject(metaProp.value)) {
    const nestedProp = readOwnData(metaProp.value, 'expressionSpec');
    if (nestedProp.ok && nestedProp.exists && isValidStandaloneExpressionSpecObject(nestedProp.value)) {
      return true;
    }
  }
  return false;
}

/**
 * Verify whether a catalog entry supports live expression preview:
 *   1. Any non-replaced creature/character entry exposing a valid standalone
 *      `expressionSpec` (or serialized `hasExpressionSpec === true`), OR
 *   2. An `avatar_expression` catalog entry belonging to the 17 paired C7 racial
 *      facial entries supplying complete, accessor-free `facialExpressionMeta`.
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
  const id = typeof idProp.value === 'string' ? idProp.value : '';

  const summary = {
    id,
    category: categoryProp.exists ? categoryProp.value : undefined,
    baseClass: baseClassProp.exists ? baseClassProp.value : undefined,
  };
  const resolved =
    system === null ? replacementSystem(typeof entryPackId === 'string' ? entryPackId : '', summary) : system;

  // Standalone expressionSpec / hasExpressionSpec on non-replaced assets (creatures, races, heroes)
  if (!resolved && hasStandaloneExpressionSpec(entry)) {
    return true;
  }

  if (entryPackId !== null && entryPackId !== '' && entryPackId !== LIVE_EXPRESSION_PACK_ID) {
    return false;
  }
  if (!id) return false;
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

function isValidWardrobeZoneArray(raw, { requireNonEmpty = false, requireSoftPhysics = false } = {}) {
  if (!Array.isArray(raw) || raw.length > LIVE_WARDROBE_MAX_ZONES) return false;
  if (requireNonEmpty && raw.length === 0) return false;
  for (let i = 0; i < raw.length; i += 1) {
    const item = readOwnEnumerableData(raw, String(i));
    if (!item.ok || !item.exists || !isCleanPlainRecord(item.value)) return false;
    const zoneId = readOwnEnumerableData(item.value, 'zoneId');
    const anchorBone = readOwnEnumerableData(item.value, 'anchorBone');
    if (!zoneId.ok || !zoneId.exists || !isCanonicalId(zoneId.value)) return false;
    if (!anchorBone.ok || !anchorBone.exists || !isCanonicalId(anchorBone.value)) return false;
    if (requireSoftPhysics) {
      const fields = ['stiffness', 'damping', 'windScale', 'collisionRadius'];
      for (let f = 0; f < fields.length; f += 1) {
        const prop = readOwnEnumerableData(item.value, fields[f]);
        if (!prop.ok || !prop.exists || typeof prop.value !== 'number' || !Number.isFinite(prop.value)) {
          return false;
        }
      }
    }
  }
  return true;
}

/**
 * Verify whether a `wardrobe_ui` catalog entry belongs to the 4 canonical
 * `pack_c7_legacy_wardrobe_zone_meta` slot-group atlas entries and supplies
 * complete, accessor-free, enumerable slot, zone, dual-channel dye, and
 * registered `core_140_catalog` garment sample evidence.
 */
export function hasLiveWardrobeAdapter(entry, system = null) {
  if (!isCleanPlainRecord(entry)) return false;
  const idProp = readOwnEnumerableData(entry, 'id');
  const packIdProp = readOwnEnumerableData(entry, 'packId');
  const categoryProp = readOwnEnumerableData(entry, 'category');
  const domainProp = readOwnEnumerableData(entry, 'domain');
  const baseClassProp = readOwnEnumerableData(entry, 'baseClass');
  const metaProp = readOwnEnumerableData(entry, 'zoneAtlasMeta');
  const iconProp = readOwnEnumerableData(entry, 'iconRecipe');
  const createProp = readOwnEnumerableData(entry, 'createInstance');
  if (
    !idProp.ok ||
    !packIdProp.ok ||
    !categoryProp.ok ||
    !domainProp.ok ||
    !baseClassProp.ok ||
    !metaProp.ok ||
    !iconProp.ok ||
    !createProp.ok
  ) {
    return false;
  }
  if (typeof createProp.value !== 'function') return false;
  if (domainProp.value !== 'wardrobe') return false;

  const entryPackId = packIdProp.exists && packIdProp.value !== undefined ? packIdProp.value : '';
  if (entryPackId !== null && entryPackId !== '' && entryPackId !== LIVE_WARDROBE_PACK_ID) {
    return false;
  }
  const id = isCanonicalId(idProp.value) ? idProp.value : '';
  if (!id || !hasOwn(LIVE_WARDROBE_SPECS, id)) return false;

  const summary = {
    id,
    category: categoryProp.exists ? categoryProp.value : undefined,
    baseClass: baseClassProp.exists ? baseClassProp.value : undefined,
  };
  const resolved =
    system === null ? replacementSystem(typeof entryPackId === 'string' ? entryPackId : '', summary) : system;
  if (resolved !== 'wardrobe_ui') return false;

  const iconRecipe = iconProp.value;
  if (!isCleanPlainRecord(iconRecipe)) return false;
  const tintProp = readOwnEnumerableData(iconRecipe, 'tintChannels');
  if (!tintProp.ok || !tintProp.exists || !Array.isArray(tintProp.value) || tintProp.value.length < 2) {
    return false;
  }
  if (tintProp.value.length > 8) return false;
  let hasPrimaryTint = false;
  let hasSecondaryTint = false;
  for (let i = 0; i < tintProp.value.length; i += 1) {
    const ch = readOwnEnumerableData(tintProp.value, String(i));
    if (!ch.ok || !ch.exists || typeof ch.value !== 'string') return false;
    if (ch.value === 'primary') hasPrimaryTint = true;
    if (ch.value === 'secondary') hasSecondaryTint = true;
  }
  if (!hasPrimaryTint || !hasSecondaryTint) return false;

  const meta = metaProp.value;
  if (!isCleanPlainRecord(meta)) return false;
  const atlasIdProp = readOwnEnumerableData(meta, 'atlasId');
  const slotsProp = readOwnEnumerableData(meta, 'coveredSlots');
  const totalProp = readOwnEnumerableData(meta, 'totalRecords');
  const toggleProp = readOwnEnumerableData(meta, 'routeCToggleableCount');
  const rigidProp = readOwnEnumerableData(meta, 'pureRigidCount');
  const recordsProp = readOwnEnumerableData(meta, 'records');
  if (
    !atlasIdProp.ok ||
    !slotsProp.ok ||
    !totalProp.ok ||
    !toggleProp.ok ||
    !rigidProp.ok ||
    !recordsProp.ok
  ) {
    return false;
  }
  if (atlasIdProp.value !== id) return false;

  const spec = LIVE_WARDROBE_SPECS[id];
  const coveredSlots = slotsProp.value;
  if (!Array.isArray(coveredSlots) || coveredSlots.length !== spec.coveredSlots.length) {
    return false;
  }
  const coveredSlotSet = new Set();
  for (let i = 0; i < coveredSlots.length; i += 1) {
    const slotItem = readOwnEnumerableData(coveredSlots, String(i));
    if (!slotItem.ok || !slotItem.exists || slotItem.value !== spec.coveredSlots[i]) {
      return false;
    }
    coveredSlotSet.add(slotItem.value);
  }
  if (coveredSlotSet.size !== spec.coveredSlots.length) return false;

  const records = recordsProp.value;
  if (!Array.isArray(records) || records.length === 0 || records.length > LIVE_WARDROBE_MAX_RECORDS) {
    return false;
  }
  if (
    !Number.isSafeInteger(totalProp.value) ||
    totalProp.value !== records.length ||
    !Number.isSafeInteger(toggleProp.value) ||
    toggleProp.value < 0 ||
    !Number.isSafeInteger(rigidProp.value) ||
    rigidProp.value < 0 ||
    toggleProp.value + rigidProp.value !== records.length
  ) {
    return false;
  }

  const seenGarmentIds = new Set();
  const liveCountBySlot = new Map();
  let routeCToggleCount = 0;
  for (let i = 0; i < records.length; i += 1) {
    const recItem = readOwnEnumerableData(records, String(i));
    if (!recItem.ok || !recItem.exists || !isCleanPlainRecord(recItem.value)) return false;
    const rec = recItem.value;
    const gid = readOwnEnumerableData(rec, 'garmentId');
    const slot = readOwnEnumerableData(rec, 'slot');
    const shellLayer = readOwnEnumerableData(rec, 'shellLayer');
    const tier = readOwnEnumerableData(rec, 'sourceTier');
    const srcPack = readOwnEnumerableData(rec, 'sourcePackId');
    const canToggle = readOwnEnumerableData(rec, 'canToggleRouteC');
    const rigidZones = readOwnEnumerableData(rec, 'rigidMicroVoxelZones');
    const softZones = readOwnEnumerableData(rec, 'routeCSoftClothZones');
    if (
      !gid.ok ||
      !slot.ok ||
      !shellLayer.ok ||
      !tier.ok ||
      !srcPack.ok ||
      !canToggle.ok ||
      !rigidZones.ok ||
      !softZones.ok
    ) {
      return false;
    }
    if (!isCanonicalId(gid.value) || seenGarmentIds.has(gid.value)) return false;
    seenGarmentIds.add(gid.value);
    if (typeof slot.value !== 'string' || !coveredSlotSet.has(slot.value)) return false;
    if (!Number.isSafeInteger(shellLayer.value) || shellLayer.value < 1 || shellLayer.value > 8) {
      return false;
    }
    if (!isCanonicalId(tier.value) || !isCanonicalId(srcPack.value)) return false;
    if (typeof canToggle.value !== 'boolean') return false;
    if (!isValidWardrobeZoneArray(rigidZones.value, { requireNonEmpty: true })) return false;
    if (!isValidWardrobeZoneArray(softZones.value, { requireSoftPhysics: true })) return false;
    if (canToggle.value && softZones.value.length === 0) return false;
    if (canToggle.value) routeCToggleCount += 1;

    if (tier.value === LIVE_WARDROBE_SOURCE_TIER) {
      if (srcPack.value !== LIVE_WARDROBE_SOURCE_PACK_ID) return false;
      if (CORE_WARDROBE_SLOT_BY_ID.get(gid.value) !== slot.value) return false;
      liveCountBySlot.set(slot.value, (liveCountBySlot.get(slot.value) || 0) + 1);
    }
  }
  if (routeCToggleCount !== toggleProp.value) return false;
  for (let i = 0; i < spec.coveredSlots.length; i += 1) {
    if ((liveCountBySlot.get(spec.coveredSlots[i]) || 0) < 1) return false;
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
  const liveWardrobe = packId === LIVE_WARDROBE_PACK_ID && hasLiveWardrobeAdapter(safeEntry, system);
  const hiddenByDefault = Boolean(system && !liveWeather && !liveExpression && !liveWardrobe);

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
  const hasDualVariant = Boolean(
    (safeEntry.styleVariants &&
      typeof safeEntry.styleVariants === 'object' &&
      safeEntry.styleVariants.v1 &&
      safeEntry.styleVariants.v2) ||
      safeEntry.hasDualVariant === true
  );

  let flags = CAPABILITY_FLAGS.NONE;
  if (bakedAO) flags |= CAPABILITY_FLAGS.HAS_BAKED_AO;
  if (hasBuildVisual) flags |= CAPABILITY_FLAGS.HAS_BUILD_VISUAL;
  if (liveWeather) flags |= CAPABILITY_FLAGS.LIVE_WEATHER;
  if (liveExpression) flags |= CAPABILITY_FLAGS.LIVE_EXPRESSION;
  if (liveWardrobe) flags |= CAPABILITY_FLAGS.LIVE_WARDROBE;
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
  if (hasDualVariant) flags |= CAPABILITY_FLAGS.DUAL_VARIANT;

  return Object.freeze({
    flags,
    replacementSystem: system,
    hasLiveWeather: liveWeather,
    hasLiveExpression: liveExpression,
    hasLiveWardrobe: liveWardrobe,
    hasDualVariant,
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
  const hasLiveWardrobe = (flags & CAPABILITY_FLAGS.LIVE_WARDROBE) !== 0;
  const hasDualVariant = (flags & CAPABILITY_FLAGS.DUAL_VARIANT) !== 0;
  const hiddenByDefault = (flags & CAPABILITY_FLAGS.HIDDEN_REPLACEMENT) !== 0;
  const list = [];
  if (hasLiveWeather) list.push('weather');
  if (hasLiveExpression) list.push('expression');
  if (hasLiveWardrobe) list.push('wardrobe');
  if ((flags & CAPABILITY_FLAGS.WATER) !== 0) list.push('water');
  if ((flags & CAPABILITY_FLAGS.THERMAL) !== 0) list.push('thermal');
  if ((flags & CAPABILITY_FLAGS.MECHANISM) !== 0) list.push('mechanism');
  if ((flags & CAPABILITY_FLAGS.WEARABLE) !== 0) list.push('wearable');
  if ((flags & CAPABILITY_FLAGS.ANIMATED_RIG) !== 0) list.push('animated');
  if ((flags & CAPABILITY_FLAGS.CUTAWAY_BUILDING) !== 0) list.push('building');
  if (hasDualVariant) list.push('dual_variant');
  if (hiddenByDefault) list.push('replacement_stub');
  else if (list.length === 0) list.push('static');

  return Object.freeze({
    flags,
    replacementSystem: resolvedSystem,
    hasLiveWeather,
    hasLiveExpression,
    hasLiveWardrobe,
    hasDualVariant,
    hiddenByDefault,
    list: Object.freeze(list),
  });
}

export function isDualVariantAsset(item) {
  if (!item || typeof item !== 'object') return false;
  if (item.hasDualVariant === true) return true;
  const flags = Number(item.capabilityFlags ?? 0);
  if ((flags & CAPABILITY_FLAGS.DUAL_VARIANT) !== 0) return true;
  const sv = item.entry?.styleVariants ?? item.styleVariants;
  return Boolean(sv && typeof sv === 'object' && sv.v1 && sv.v2);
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
  if ((flags & CAPABILITY_FLAGS.LIVE_WARDROBE) !== 0) {
    return { label: '衣橱试穿', cls: 'tier-pill--v2' };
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

class_name SeedCityDresser
extends Node3D

## Deterministic Capital street-dressing orchestrator (`WP-V02-C`).
## Populates all 6 Capital districts (Zone A..F) plus Outer Wilds trailheads
## with 900+ real baked catalog street props using:
##   1. Batched MultiMeshInstance3D extracted from real baked .glb LOD0 meshes
##      for high-density static clutter (lanterns, crates, barrels, benches,
##      planters, bollards, moorings, storm drains, banners, barricades).
##   2. Interactive Node3D instances hydrated via SeedAssetHydrator for stalls,
##      merchant carts/wagons, dry plaza wells/fountains, shop signposts,
##      bounty boards, outdoor tavern/cafe tables, jib hoists & forge stations.
##
## Strictly enforces:
##   - Zero building-footprint overlaps (L01..L20, MC-01..MC-20, V1 buildings).
##   - Zero NPC station, district spawn, hydro focal, canal, or ramp-corridor blocks.
##   - Zero prop-to-prop overlaps via 2D spatial hash grid.
##   - Zero orphan node leaks on clear_dressing() / _exit_tree().

const Fixtures = preload("res://scripts/seed_fixture_library.gd")
const Round5City = preload("res://scripts/seed_round5_city.gd")
const Expansion = preload("res://scripts/seed_city_expansion.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")
const FloraPolicy = preload("res://scripts/seed_flora_policy.gd")
const SPATIAL_CELL_SIZE_M: float = 4.5
const HEIGHT_OVERLAP_TOLERANCE_M: float = 18.0
const PROP_SURFACE_LIFT_M: float = 0.010

# Hydro-Mill Vertical Slice bounds (`120 m x 125 m`, `y = 34m`) for dense hero-zone dressing
const HYDROMILL_SLICE_X_MIN: float = -380.0
const HYDROMILL_SLICE_X_MAX: float = -260.0
const HYDROMILL_SLICE_Z_MIN: float = -545.0
const HYDROMILL_SLICE_Z_MAX: float = -420.0
const V05_ACTIVE_DISTRICT_CENTER_XZ: Vector2 = Vector2(-310.0, -500.0)
const V05_ACTIVE_NEAR_RADIUS_M: float = 220.0

# Prioritized real catalog evergreen urban street trees (`WP-V03-CATALOG`) filtered via
# SeedFloraPolicy. Curated garden/park blossom & autumn accents are fetched dynamically from
# SeedFloraPolicy.species_group() only inside policy-approved `urban_garden` / `urban_park` zones.
const CATALOG_TREE_POOL: Array[String] = [
	"c1_flora_summer_canopy_white_oak",
	"c10_bir_tiered_canopy_ancient_oak",
	"c10_bir_verdant_tulip_poplar",
	"c10_bir_mossy_old_beech_tree",
	"c10_bir_buttress_giant_whitebirch",
	"c10_bir_waterside_weeping_willow",
	"c6_home_red_apple_tree",
	"c10_alp_cliff_welcome_pine",
]

const CATALOG_SHRUB_POOL: Array[String] = [
	"c1_flora_dawn_briar_rose_bush",
	"c10_bir_hydrangea_bloom_shrub",
	"c10_bir_clover_wildflower_sward",
	"c5_flr_streamside_cattail_reed_bed",
]

# Interactive catalog IDs hydrated as live Node3D props with Jolt colliders & InteractionRay tags.
const INTERACTIVE_PROP_SPECS: Dictionary = {
	# Market stalls & awnings
	"c10_urb_striped_market_awning": {"kind": "market_stall", "label": "红白遮阳商棚", "hint": "按 E 浏览商摊"},
	"c10_urb_bamboo_shade_canopy": {"kind": "market_stall", "label": "竹篾凉棚商摊", "hint": "按 E 浏览商摊"},
	"c10_urb_slanted_veggie_stall": {"kind": "market_stall", "label": "鲜蔬木摊架", "hint": "按 E 选购鲜蔬"},
	"c10_urb_bamboo_redfruit_stand": {"kind": "market_stall", "label": "竹筐红果摊", "hint": "按 E 选购鲜果"},
	"c10_urb_clayjar_pickle_counter": {"kind": "market_stall", "label": "酱菜售卖台", "hint": "按 E 选购酱菜"},
	"c10_urb_cloth_bolt_upright_rack": {"kind": "market_stall", "label": "布匹立式架", "hint": "按 E 挑选布料"},
	"c10_urb_salted_fish_drying_rack": {"kind": "market_stall", "label": "咸鱼晾晒架", "hint": "按 E 查看海产"},
	"c8_str_dawn_veggie_stalls": {"kind": "market_stall", "label": "早市菜摊列", "hint": "按 E 逛早市"},
	"c8_str_used_book_curio_stall": {"kind": "market_stall", "label": "旧书杂货摊", "hint": "按 E 翻看旧书杂货"},
	"c8_str_pottery_wicker_stall": {"kind": "market_stall", "label": "陶器草编摊", "hint": "按 E 浏览陶器"},
	"c8_str_flatbread_soup_stall": {"kind": "market_stall", "label": "烤饼热汤摊", "hint": "按 E 购买热食"},
	"c8_str_cobbler_tinker_rig": {"kind": "workbench", "label": "修鞋补锅担", "hint": "按 E 修补装备"},
	"c10_rdw_peddler_awning_pack_stall": {"kind": "market_stall", "label": "行商货担摊", "hint": "按 E 与行商交易"},
	"c8_fest_spring_tea_tasting_stall": {"kind": "market_stall", "label": "新茶品茗摊", "hint": "按 E 品茗歇脚"},
	"c8_fest_spring_flower_basket_stall": {"kind": "market_stall", "label": "彩绘花篮摊", "hint": "按 E 挑选花篮"},
	# Merchant carts & wagons
	"c10_urb_twowheel_plank_handcart": {"kind": "cart", "label": "双轮手推货车", "hint": "按 E 检视货车"},
	"c9_exh_caravan_sample_wagon": {"kind": "cart", "label": "货样陈列商车", "hint": "按 E 查看商队货样"},
	"c9_exh_charcoal_chestnut_cart": {"kind": "market_stall", "label": "炭火烤栗车", "hint": "按 E 买一份热栗子"},
	"c11_veh_dwarven_armored_orecart": {"kind": "cart", "label": "铁甲运矿车", "hint": "按 E 检视矿石"},
	"c11_veh_birch_carved_outing_cart": {"kind": "cart", "label": "白桦游春马车", "hint": "按 E 检视马车"},
	"c11_veh_single_axle_mail_gig": {"kind": "cart", "label": "轻便邮递车", "hint": "按 E 查收驿信"},
	"c10_cst_burlap_salt_barrow": {"kind": "cart", "label": "运盐独轮车", "hint": "按 E 检视盐袋"},
	"c11_trp_expedition_two_wheel_cart": {"kind": "cart", "label": "远征双轮补给车", "hint": "按 E 整备行囊"},
	# Dry plaza fountains, wells & basins
	"c10_urb_windlass_street_well": {"kind": "fluid_container", "label": "辘轳街石井", "hint": "按 E 提水打井"},
	"c10_urb_octagonal_water_basin": {"kind": "fluid_container", "label": "八角石水池", "hint": "按 E 检视水池"},
	"c9_exh_stone_dove_water_basin": {"kind": "fluid_container", "label": "石砌喂鸽盆", "hint": "按 E 投喂广场鸽"},
	"c10_rdw_roadside_horse_trough": {"kind": "fluid_container", "label": "拴马饮水槽", "hint": "按 E 检视水槽"},
	"c10_frm_castiron_lever_pump_well": {"kind": "fluid_container", "label": "杠杆压水井", "hint": "按 E 压杆汲水"},
	"c8_str_stepped_stone_well": {"kind": "fluid_container", "label": "石阶汲水井", "hint": "按 E 汲取井水"},
	"c9_exh_carved_compass_fountain": {"kind": "fluid_container", "label": "罗盘石喷泉", "hint": "按 E 检视喷泉"},
	# Shop signposts, bounty boards & civic steles
	"c10_urb_stepped_cap_notice_pillar": {"kind": "notice_board", "label": "街角告示柱", "hint": "按 E 阅读市政告示"},
	"c9_exh_wrought_shop_signpost": {"kind": "signpost", "label": "铁艺商铺路牌", "hint": "按 E 查看街区指引"},
	"c9_exh_tavern_tankard_signrack": {"kind": "signpost", "label": "酒馆木幌招牌", "hint": "按 E 查看酒馆招牌"},
	"c9_exh_grand_guild_bounty_board": {"kind": "notice_board", "label": "公会大悬赏榜", "hint": "按 E 查看悬赏委托"},
	"c9_exh_party_recruit_board": {"kind": "notice_board", "label": "冒险小队招募板", "hint": "按 E 浏览小队招募"},
	"c9_exh_four_realms_rate_board": {"kind": "notice_board", "label": "四国汇率翻牌架", "hint": "按 E 查询当日行情"},
	"c9_exh_carrier_dove_post_pillar": {"kind": "notice_board", "label": "信鸽投递柱", "hint": "按 E 寄送信鸽"},
	"c8_str_guild_crest_pillar": {"kind": "signpost", "label": "行会徽章石柱", "hint": "按 E 铭览行会徽记"},
	"c8_str_sundial_shadow_altar": {"kind": "signpost", "label": "石晷日影坛", "hint": "按 E 校准日晷时刻"},
	"c10_rdw_fourway_wood_signpost": {"kind": "signpost", "label": "四向指路木牌", "hint": "按 E 辨明城道方向"},
	"c10_urb_nightwatch_brass_gong": {"kind": "mechanism", "label": "守夜铜锣架", "hint": "按 E 敲响更锣"},
	# Outdoor tables, seating, harbor hoists & forge stations
	"c9_exh_parasol_cafe_table_set": {"kind": "seating", "label": "遮阳露天茶座", "hint": "按 E 落座小憩"},
	"c6_home_patio_tea_table": {"kind": "seating", "label": "露台圆茶桌", "hint": "按 E 落座品茶"},
	"c6_home_rattan_rocking_chair": {"kind": "seating", "label": "藤编摇椅", "hint": "按 E 休憩"},
	"c3_it_furn_ironbound_pine_feast_bench_table": {"kind": "seating", "label": "铁箍松木宴桌", "hint": "按 E 围桌小酌"},
	"c8_fest_autumn_tasting_banquet_table": {"kind": "seating", "label": "百味试吃长桌", "hint": "按 E 试吃特色菜"},
	"c9_exh_dockside_jib_hoist": {"kind": "mechanism", "label": "船坞起货吊机", "hint": "按 E 检视起货绞盘"},
	"c9_exh_brass_harbor_spyglass": {"kind": "signpost", "label": "黄铜港湾观景镜", "hint": "按 E 眺望海港远景"},
	"c11_mch_twin_gear_bellows_forge": {"kind": "workbench", "label": "双齿风箱熔炉", "hint": "按 E 使用锻炉"},
	"c9_exh_twin_pillar_lantern_arch": {"kind": "arch", "label": "彩绘灯笼牌坊", "hint": "按 E 赏灯"},
	"c9_exh_vine_trellis_photo_arch": {"kind": "arch", "label": "藤蔓花廊拱架", "hint": "按 E 穿行花廊"},
}

# District theme palettes (every entry is a verified catalog asset in SEED_WORLD_GROUPS)
const DISTRICT_THEMES: Dictionary = {
	"Zone A": {
		"lamps": [
			"c10_urb_brass_windproof_lamp",
			"c10_urb_bluestone_low_bollard",
			"c10_urb_twinarm_iron_lamppost",
		],
		"edge_props": [
			"c9_exh_quay_bronze_bollard",
			"c6_home_mooring_wood_post",
			"pi_item_rope_coil",
			"c10_cst_bamboo_crabpot_stack",
			"c6_home_net_drying_rack",
			"c6_homeland_harbor_bronze_anchor_stele",
		],
		"clutter": [
			"c10_urb_roped_cargo_crate_pile",
			"c10_urb_oak_ale_cask_stack",
			"c10_urb_burlap_grain_pallet",
			"c8_str_backalley_crate_pile",
			"pi_item_cargo_crate",
			"pi_item_wine_barrel",
			"pi_item_ale_cask",
			"c10_urb_ironband_street_bin",
			"c10_urb_alley_hitching_bollard",
		],
		"benches": [
			"c9_exh_wrought_seaview_bench",
			"c10_urb_stoneslab_alley_bench",
		],
		"planters": [
			"c10_urb_claypot_geranium_box",
			"c10_urb_stone_step_planter_pair",
		],
		"interactive_stalls": [
			"c10_urb_salted_fish_drying_rack",
			"c10_urb_striped_market_awning",
			"c10_rdw_peddler_awning_pack_stall",
			"c8_str_flatbread_soup_stall",
		],
		"interactive_carts": [
			"c10_urb_twowheel_plank_handcart",
			"c10_cst_burlap_salt_barrow",
			"c9_exh_dockside_jib_hoist",
		],
		"interactive_civic": [
			"c9_exh_brass_harbor_spyglass",
			"c9_exh_four_realms_rate_board",
			"c10_urb_stepped_cap_notice_pillar",
			"c9_exh_tavern_tankard_signrack",
			"c10_urb_windlass_street_well",
			"c3_it_furn_ironbound_pine_feast_bench_table",
		],
		"portal_props": [
			"c9_exh_wrought_shop_signpost",
			"c10_rdw_fourway_wood_signpost",
			"c10_urb_twinarm_iron_lamppost",
		],
	},
	"Zone B": {
		"lamps": [
			"c10_urb_twinarm_iron_lamppost",
			"c10_urb_beam_paper_lantern_row",
			"c9_exh_castiron_promenade_lamp",
			"c8_str_nightlamp_hitching_post",
		],
		"edge_props": [
			"c10_urb_bluestone_low_bollard",
			"c10_urb_claypot_geranium_box",
			"c10_urb_wicker_flower_basket",
			"c10_urb_archway_bunting_banner",
			"c10_urb_stoneslab_alley_bench",
		],
		"clutter": [
			"c10_urb_roped_cargo_crate_pile",
			"c10_urb_oak_ale_cask_stack",
			"c10_urb_burlap_grain_pallet",
			"c10_urb_vented_bread_hamper",
			"c10_urb_ironband_street_bin",
			"c10_urb_bootblack_footrest",
			"c10_urb_alley_hitching_bollard",
			"c10_urb_tinbucket_yoke_set",
			"c8_str_wallbase_planter_steps",
			"c8_str_backalley_crate_pile",
		],
		"benches": [
			"c10_urb_stoneslab_alley_bench",
			"c9_exh_wrought_seaview_bench",
			"c10_rdw_shaded_traveler_bench",
		],
		"planters": [
			"c10_urb_claypot_geranium_box",
			"c10_urb_wicker_flower_basket",
			"c9_exh_stepped_bloom_planter",
			"c8_str_wallbase_planter_steps",
		],
		"interactive_stalls": [
			"c10_urb_striped_market_awning",
			"c10_urb_bamboo_shade_canopy",
			"c10_urb_slanted_veggie_stall",
			"c10_urb_bamboo_redfruit_stand",
			"c10_urb_clayjar_pickle_counter",
			"c10_urb_cloth_bolt_upright_rack",
			"c8_str_dawn_veggie_stalls",
			"c8_str_used_book_curio_stall",
			"c8_str_pottery_wicker_stall",
			"c8_str_flatbread_soup_stall",
			"c8_fest_spring_tea_tasting_stall",
			"c8_fest_spring_flower_basket_stall",
			"c10_rdw_peddler_awning_pack_stall",
		],
		"interactive_carts": [
			"c9_exh_charcoal_chestnut_cart",
			"c9_exh_caravan_sample_wagon",
			"c10_urb_twowheel_plank_handcart",
			"c11_veh_single_axle_mail_gig",
		],
		"interactive_civic": [
			"c9_exh_parasol_cafe_table_set",
			"c8_fest_autumn_tasting_banquet_table",
			"c10_urb_windlass_street_well",
			"c10_urb_octagonal_water_basin",
			"c9_exh_twin_pillar_lantern_arch",
			"c9_exh_wrought_shop_signpost",
			"c9_exh_tavern_tankard_signrack",
			"c10_urb_stepped_cap_notice_pillar",
		],
		"portal_props": [
			"c9_exh_twin_pillar_lantern_arch",
			"c10_rdw_fourway_wood_signpost",
			"c9_exh_wrought_shop_signpost",
		],
	},
	"Zone C": {
		"lamps": [
			"c10_urb_brass_windproof_lamp",
			"c10_rdw_night_guide_stone_lantern",
			"c3_ca_furn_geothermal_slag_brazier_lamp",
			"c10_urb_bluestone_low_bollard",
		],
		"edge_props": [
			"c10_urb_rainwater_copper_vat",
			"c8_str_barrel_rain_gutter",
			"c10_urb_bluestone_low_bollard",
			"c10_rdw_shaded_traveler_bench",
			"c6_home_herb_wood_planter",
		],
		"clutter": [
			"c10_urb_burlap_grain_pallet",
			"c8_str_firewood_stack_corner",
			"c10_urb_tinbucket_yoke_set",
			"c10_urb_leaning_wall_ladder",
			"c10_urb_roped_cargo_crate_pile",
			"c10_urb_oak_ale_cask_stack",
			"pi_item_grain_sack",
			"pi_item_wine_barrel",
			"c10_urb_alley_hitching_bollard",
		],
		"benches": [
			"c10_rdw_shaded_traveler_bench",
			"c10_urb_stoneslab_alley_bench",
		],
		"planters": [
			"c6_home_herb_wood_planter",
			"c10_urb_stone_step_planter_pair",
			"c10_urb_claypot_geranium_box",
		],
		"interactive_stalls": [
			"c8_str_cobbler_tinker_rig",
			"c11_mch_twin_gear_bellows_forge",
			"c10_urb_bamboo_shade_canopy",
		],
		"interactive_carts": [
			"c11_veh_dwarven_armored_orecart",
			"c10_urb_twowheel_plank_handcart",
			"c11_trp_expedition_two_wheel_cart",
		],
		"interactive_civic": [
			"c10_rdw_roadside_horse_trough",
			"c10_frm_castiron_lever_pump_well",
			"c10_urb_windlass_street_well",
			"c10_rdw_fourway_wood_signpost",
			"c10_urb_stepped_cap_notice_pillar",
			"c6_home_patio_tea_table",
			"c6_home_rattan_rocking_chair",
		],
		"portal_props": [
			"c10_rdw_night_guide_stone_lantern",
			"c10_rdw_fourway_wood_signpost",
			"c3_ca_furn_geothermal_slag_brazier_lamp",
		],
	},
	"Zone D": {
		"lamps": [
			"c10_urb_twinarm_iron_lamppost",
			"c9_exh_castiron_promenade_lamp",
			"c8_str_nightlamp_hitching_post",
			"c10_urb_beam_paper_lantern_row",
		],
		"edge_props": [
			"c10_urb_stone_step_planter_pair",
			"c8_str_wallbase_planter_steps",
			"c10_urb_stoneslab_alley_bench",
			"c10_urb_bluestone_low_bollard",
			"c10_urb_archway_bunting_banner",
		],
		"clutter": [
			"c10_urb_oak_ale_cask_stack",
			"c10_urb_roped_cargo_crate_pile",
			"c10_urb_cobbler_repair_kitbox",
			"c10_urb_leaning_wall_ladder",
			"c10_urb_ironband_street_bin",
			"c8_str_barrel_rain_gutter",
			"c10_urb_alley_hitching_bollard",
			"c5_furn_heraldic_tapestry_polearm_rack",
			"c8_str_firewood_stack_corner",
			"c10_urb_vented_bread_hamper",
		],
		"benches": [
			"c10_urb_stoneslab_alley_bench",
			"c9_exh_wrought_seaview_bench",
			"c10_rdw_shaded_traveler_bench",
		],
		"planters": [
			"c10_urb_stone_step_planter_pair",
			"c10_urb_claypot_geranium_box",
			"c8_str_wallbase_planter_steps",
			"c9_exh_stepped_bloom_planter",
		],
		"interactive_stalls": [
			"c8_str_cobbler_tinker_rig",
			"c8_str_used_book_curio_stall",
			"c8_str_pottery_wicker_stall",
			"c10_urb_cloth_bolt_upright_rack",
			"c8_fest_spring_tea_tasting_stall",
			"c11_mch_twin_gear_bellows_forge",
		],
		"interactive_carts": [
			"c11_veh_single_axle_mail_gig",
			"c10_urb_twowheel_plank_handcart",
			"c9_exh_charcoal_chestnut_cart",
		],
		"interactive_civic": [
			"c9_exh_grand_guild_bounty_board",
			"c9_exh_party_recruit_board",
			"c9_exh_wrought_shop_signpost",
			"c9_exh_tavern_tankard_signrack",
			"c9_exh_carrier_dove_post_pillar",
			"c8_str_guild_crest_pillar",
			"c9_exh_parasol_cafe_table_set",
			"c6_home_patio_tea_table",
			"c10_urb_octagonal_water_basin",
			"c10_urb_windlass_street_well",
			"c10_urb_nightwatch_brass_gong",
			"c9_exh_twin_pillar_lantern_arch",
		],
		"portal_props": [
			"c9_exh_twin_pillar_lantern_arch",
			"c8_str_guild_crest_pillar",
			"c9_exh_wrought_shop_signpost",
		],
	},
	"Zone E": {
		"lamps": [
			"c9_exh_castiron_promenade_lamp",
			"c10_urb_twinarm_iron_lamppost",
			"c8_war_purifying_brazier_array",
			"c3_ca_furn_geothermal_slag_brazier_lamp",
		],
		"edge_props": [
			"c4_it_furn_halberd_shield_armory_stand",
			"mc_wild_split_rail_pasture_fence",
			"c10_urb_bluestone_low_bollard",
			"c9_exh_stepped_bloom_planter",
			"c9_exh_wrought_seaview_bench",
		],
		"clutter": [
			"c8_war_ordnance_crate_stack",
			"c10_frm_stonepost_hitching_rail",
			"c5_furn_heraldic_tapestry_polearm_rack",
			"c4_it_furn_halberd_shield_armory_stand",
			"c10_urb_archway_bunting_banner",
			"c10_urb_roped_cargo_crate_pile",
			"c10_urb_ironband_street_bin",
			"c10_urb_alley_hitching_bollard",
		],
		"benches": [
			"c9_exh_wrought_seaview_bench",
			"c10_urb_stoneslab_alley_bench",
		],
		"planters": [
			"c9_exh_stepped_bloom_planter",
			"c10_urb_stone_step_planter_pair",
			"c10_urb_claypot_geranium_box",
		],
		"interactive_stalls": [
			"c10_urb_striped_market_awning",
			"c8_fest_spring_tea_tasting_stall",
			"c8_fest_spring_flower_basket_stall",
		],
		"interactive_carts": [
			"c11_veh_birch_carved_outing_cart",
			"c9_exh_caravan_sample_wagon",
			"c11_veh_single_axle_mail_gig",
		],
		"interactive_civic": [
			"c10_urb_nightwatch_brass_gong",
			"c9_exh_four_realms_rate_board",
			"c9_exh_grand_guild_bounty_board",
			"c9_exh_carrier_dove_post_pillar",
			"c9_exh_parasol_cafe_table_set",
			"c9_exh_stone_dove_water_basin",
			"c10_urb_octagonal_water_basin",
			"c8_str_guild_crest_pillar",
			"c10_urb_stepped_cap_notice_pillar",
			"c9_exh_vine_trellis_photo_arch",
		],
		"portal_props": [
			"c8_war_purifying_brazier_array",
			"c10_urb_nightwatch_brass_gong",
			"c8_str_guild_crest_pillar",
		],
	},
	"Zone F": {
		"lamps": [
			"c9_exh_castiron_promenade_lamp",
			"c10_urb_bluestone_low_bollard",
			"c8_war_purifying_brazier_array",
		],
		"edge_props": [
			"c9_exh_stepped_bloom_planter",
			"c10_urb_stone_step_planter_pair",
			"c9_exh_wrought_seaview_bench",
			"c4_ms_furn_heraldic_lance_armor_rack",
			"c10_urb_archway_bunting_banner",
		],
		"clutter": [
			"c4_ms_furn_heraldic_lance_armor_rack",
			"c4_it_furn_halberd_shield_armory_stand",
			"c5_furn_heraldic_tapestry_polearm_rack",
			"c8_war_ordnance_crate_stack",
			"c10_urb_bluestone_low_bollard",
			"c9_exh_stepped_bloom_planter",
		],
		"benches": [
			"c9_exh_wrought_seaview_bench",
		],
		"planters": [
			"c9_exh_stepped_bloom_planter",
			"c10_urb_stone_step_planter_pair",
		],
		"interactive_stalls": [
			"c9_exh_vine_trellis_photo_arch",
			"c9_exh_twin_pillar_lantern_arch",
		],
		"interactive_carts": [
			"c11_veh_birch_carved_outing_cart",
		],
		"interactive_civic": [
			"c8_str_sundial_shadow_altar",
			"c9_exh_stone_dove_water_basin",
			"c8_str_guild_crest_pillar",
			"c9_exh_carrier_dove_post_pillar",
			"c9_exh_brass_harbor_spyglass",
			"c10_urb_nightwatch_brass_gong",
			"c9_exh_carved_compass_fountain",
			"c10_urb_octagonal_water_basin",
		],
		"portal_props": [
			"c9_exh_vine_trellis_photo_arch",
			"c8_war_purifying_brazier_array",
			"c8_str_guild_crest_pillar",
		],
	},
	"Zone W": {
		"lamps": [
			"c10_rdw_night_guide_stone_lantern",
		],
		"edge_props": [
			"mc_wild_split_rail_pasture_fence",
			"c10_frm_stonepost_hitching_rail",
			"c8_str_firewood_stack_corner",
		],
		"clutter": [
			"c8_str_firewood_stack_corner",
			"c10_urb_roped_cargo_crate_pile",
		],
		"benches": [
			"c10_rdw_shaded_traveler_bench",
		],
		"planters": [
			"c6_home_herb_wood_planter",
		],
		"interactive_stalls": [
			"c10_rdw_peddler_awning_pack_stall",
		],
		"interactive_carts": [
			"c11_trp_expedition_two_wheel_cart",
		],
		"interactive_civic": [
			"c10_rdw_fourway_wood_signpost",
			"c10_rdw_roadside_horse_trough",
		],
		"portal_props": [
			"c10_rdw_fourway_wood_signpost",
			"c10_rdw_night_guide_stone_lantern",
		],
	},
}

var _multimesh_root: Node3D = null
var _interactive_root: Node3D = null
var _collision_body: StaticBody3D = null

var _building_exclusions: Array[Dictionary] = []
var _soft_exclusions: Array[Dictionary] = []
var _connector_corridors: Array[Dictionary] = []
var _terraces_ref: Array = []

var _spatial_grid: Dictionary = {}
var _placed_props: Array[Dictionary] = []
var _pending_static_batches: Dictionary = {}
var _prototype_cache: Dictionary = {}
var _multimesh_nodes: Array[MultiMeshInstance3D] = []
var _interactive_nodes: Array[Node3D] = []
var _interactables_out: Array = []
var _fluid_basins_out: Array = []
var _district_counts: Dictionary = {}
var _unique_entry_ids: Dictionary = {}
var _available_catalog_trees: Array[String] = []
var _available_garden_trees: Array[String] = []
var _available_catalog_shrubs: Array[String] = []
var _placed_catalog_trees_count: int = 0
var _hydromill_slice_prop_count: int = 0
var _stats: Dictionary = {}

# WP-050-R v0.5 Hillside-City Relief & Re-Grounding state (inactive by default -> 100% v0.4 legacy)
var _relief_v5_active: bool = false
var _relief_v5_plan: Dictionary = {}
var _relief_v5_city_solution: Dictionary = {}
var _relief_v5_support_fn: Callable = Callable()
var _v5_bounds_xz: Array[float] = []
var _v5_cut_polygons: Array[Dictionary] = []
var _v5_protected_volumes: Array[Dictionary] = []
var _v5_parcel_exclusions: Array[Dictionary] = []
var _v5_street_edges: Array[Dictionary] = []
var _v5_underpass_clearances: Array[Dictionary] = []
var _v5_regrounded_props: int = 0
var _v5_skipped_cut_props: int = 0
var _v5_max_grounding_gap_mm: float = 0.0

# WP-PROP-03 opt-in v0.7 SeedPropDresser delegation (OFF by default -> 100% backward compatible)
var use_prop_placement_v7: bool = false
var _prop_dresser_v7: SeedPropDresser = null
var _owns_prop_dresser_v7: bool = false
var _prop_v7_bearing_provider: Object = null
var _v7_capital_summary: Dictionary = {}

# M2-08 district grammar (live for full Capital plans; towns via dress_town_precincts)
const GRAMMAR_PATHS := {
	"profiles": "res://data/district_grammar/district_profiles_v1.json",
	"roles": "res://data/district_grammar/socket_roles_v1.json",
	"capital": "res://data/district_grammar/capital_precincts_v1.json",
	"towns": "res://data/district_grammar/town_precincts_v1.json",
}
const GRAMMAR_REGISTRY_PATH := "res://data/full_catalog_registry.json"
const GRAMMAR_FRONTS := {"+x": Vector2(1, 0), "-x": Vector2(-1, 0), "+z": Vector2(0, 1), "-z": Vector2(0, -1)}
static var _grammar_docs: Dictionary = {}
static var _grammar_registry: Dictionary = {}
static var _grammar_registry_loaded := false
var district_grammar_enabled: bool = true
var district_grammar_world_seed: int = 20261221
var _grammar_dresser: SeedPropDresser = null
var _grammar_pool: SeedWorldAssetPool = null
var _grammar_reports: Dictionary = {}
var _grammar_palettes: Dictionary = {}
var _grammar_summary: Dictionary = {}

# V5-08 Greyharbor Plaza & Functional Life Clusters runtime state
var _plaza_root: Node3D = null
var _plaza_materialization: Dictionary = {}
var _plaza_reserved_rings: Array[Dictionary] = []
var _plaza_legacy_yield_rects: Array[Dictionary] = []


func _exit_tree() -> void:
	clear_dressing(true)


func clear_dressing(reset_relief_v5: bool = false) -> void:
	for root_child: Node in [_multimesh_root, _interactive_root, _collision_body, _plaza_root]:
		if root_child != null and is_instance_valid(root_child):
			if root_child.get_parent() == self:
				remove_child(root_child)
			root_child.free()

	_multimesh_root = null
	_interactive_root = null
	_collision_body = null
	_plaza_root = null
	_plaza_materialization.clear()
	_plaza_reserved_rings.clear()
	_plaza_legacy_yield_rects.clear()
	clear_district_grammar()

	_building_exclusions.clear()
	_soft_exclusions.clear()
	_connector_corridors.clear()
	_terraces_ref = []
	_spatial_grid.clear()
	_placed_props.clear()
	_pending_static_batches.clear()
	_prototype_cache.clear()
	_multimesh_nodes.clear()
	_interactive_nodes.clear()
	_interactables_out.clear()
	_fluid_basins_out.clear()
	_district_counts.clear()
	_unique_entry_ids.clear()
	_available_catalog_trees.clear()
	_available_garden_trees.clear()
	_available_catalog_shrubs.clear()
	_placed_catalog_trees_count = 0
	_hydromill_slice_prop_count = 0
	_v5_regrounded_props = 0
	_v5_skipped_cut_props = 0
	_v5_max_grounding_gap_mm = 0.0
	_stats.clear()

	if reset_relief_v5:
		_relief_v5_active = false
		_relief_v5_plan.clear()
		_relief_v5_city_solution.clear()
		_relief_v5_support_fn = Callable()
		_v5_bounds_xz.clear()
		_v5_cut_polygons.clear()
		_v5_protected_volumes.clear()
		_v5_parcel_exclusions.clear()
		_v5_street_edges.clear()
		_v5_underpass_clearances.clear()
		if _owns_prop_dresser_v7 and _prop_dresser_v7 != null and is_instance_valid(_prop_dresser_v7):
			_prop_dresser_v7.cleanup()
			if _prop_dresser_v7.get_parent() == self:
				remove_child(_prop_dresser_v7)
			_prop_dresser_v7.free()
			_prop_dresser_v7 = null
			_owns_prop_dresser_v7 = false
		elif not _owns_prop_dresser_v7:
			_prop_dresser_v7 = null
		_prop_v7_bearing_provider = null
		_v7_capital_summary.clear()


func configure_relief_v5(
	plan_dict: Dictionary,
	city_solution: Dictionary,
	support_fn: Callable = Callable()
) -> Dictionary:
	_relief_v5_plan = plan_dict.duplicate(true) if plan_dict != null else {}
	_relief_v5_city_solution = city_solution.duplicate(true) if city_solution != null else {}
	_relief_v5_support_fn = support_fn
	_relief_v5_active = (not _relief_v5_plan.is_empty()) or (not _relief_v5_city_solution.is_empty())

	_v5_bounds_xz.clear()
	_v5_cut_polygons.clear()
	_v5_protected_volumes.clear()
	_v5_parcel_exclusions.clear()
	_v5_street_edges.clear()
	_v5_underpass_clearances.clear()

	if _relief_v5_active:
		_v5_parse_bounds()
		_v5_parse_cut_polygons()
		_v5_parse_protected_volumes()
		_v5_parse_parcel_exclusions()
		_v5_parse_street_edges()
		_v5_parse_underpass_clearances()

	return {
		"ok": true,
		"relief_v5_active": _relief_v5_active,
		"cut_polygon_count": _v5_cut_polygons.size(),
		"protected_volume_count": _v5_protected_volumes.size(),
		"parcel_exclusion_count": _v5_parcel_exclusions.size(),
		"street_edge_count": _v5_street_edges.size(),
		"underpass_clearance_count": _v5_underpass_clearances.size(),
		"has_support_fn": _relief_v5_support_fn.is_valid(),
	}


func is_relief_v5_active() -> bool:
	return _relief_v5_active


## Opt-in WP-PROP-03 v0.7 SeedPropDresser delegation hooks (inactive unless explicitly enabled).
func attach_prop_dresser(dresser: SeedPropDresser, enable_v7: bool = true) -> void:
	if _owns_prop_dresser_v7 and _prop_dresser_v7 != null and is_instance_valid(_prop_dresser_v7) and _prop_dresser_v7 != dresser:
		_prop_dresser_v7.cleanup()
		if _prop_dresser_v7.get_parent() == self:
			remove_child(_prop_dresser_v7)
		_prop_dresser_v7.free()
	_prop_dresser_v7 = dresser
	_owns_prop_dresser_v7 = false
	use_prop_placement_v7 = enable_v7 and (dresser != null)
	if _prop_dresser_v7 != null and _prop_v7_bearing_provider != null:
		_prop_dresser_v7.set_bearing_provider(_prop_v7_bearing_provider)


func detach_prop_dresser() -> void:
	if _owns_prop_dresser_v7 and _prop_dresser_v7 != null and is_instance_valid(_prop_dresser_v7):
		_prop_dresser_v7.cleanup()
		if _prop_dresser_v7.get_parent() == self:
			remove_child(_prop_dresser_v7)
		_prop_dresser_v7.free()
	_prop_dresser_v7 = null
	_owns_prop_dresser_v7 = false
	use_prop_placement_v7 = false


func get_prop_dresser() -> SeedPropDresser:
	return _prop_dresser_v7


func is_prop_placement_v7_active() -> bool:
	return use_prop_placement_v7 and _prop_dresser_v7 != null and is_instance_valid(_prop_dresser_v7)


func set_prop_placement_v7_bearing_provider(provider: Object) -> void:
	_prop_v7_bearing_provider = provider
	if _prop_dresser_v7 != null and is_instance_valid(_prop_dresser_v7):
		_prop_dresser_v7.set_bearing_provider(provider)


## Opt-in v0.7 district dressing via SeedPropDresser (<= 5 static draw calls/district + query_bearing_v7).
func dress_district_v7(
	request: Dictionary,
	bearing_provider: Object = null,
	hydrator: SeedAssetHydrator = null
) -> Dictionary:
	if _prop_dresser_v7 == null or not is_instance_valid(_prop_dresser_v7):
		_prop_dresser_v7 = SeedPropDresser.new()
		_prop_dresser_v7.name = "SeedPropDresserV7"
		add_child(_prop_dresser_v7)
		_owns_prop_dresser_v7 = true
		_prop_dresser_v7.configure(hydrator, bearing_provider if bearing_provider != null else _prop_v7_bearing_provider)
	elif hydrator != null:
		_prop_dresser_v7.set_hydrator(hydrator)
	use_prop_placement_v7 = true
	var eff_bearing: Object = bearing_provider if bearing_provider != null else _prop_v7_bearing_provider
	return _prop_dresser_v7.dress_exterior_district(request, eff_bearing, true)


func update_prop_dresser_v7_viewer(viewer_pos: Vector3, camera_or_basis: Variant = null) -> Dictionary:
	if not is_prop_placement_v7_active():
		return {"ok": false, "reason": "prop_dresser_v7_inactive"}
	var cam: Camera3D = camera_or_basis as Camera3D if (camera_or_basis is Camera3D) else null
	return _prop_dresser_v7.update_viewer_distance(viewer_pos, cam)


func get_v7_dressing_summary() -> Dictionary:
	return _v7_capital_summary.duplicate(true)


## Dress Capital districts & register enterable interiors via live SeedPropDresser (`WP-PROP-03`).
## Enforces strictly <= 5 static draw calls per district, query_bearing_v7 grounding,
## cast_shadow = OFF > 25m on small props, and < 28m / 34m interior hydration hysteresis.
func dress_capital_districts_v7(
	world_seed: int,
	site_revision: int,
	plan: Dictionary,
	city_solution: Dictionary = {},
	bearing_provider: Object = null,
	hydrator: SeedAssetHydrator = null
) -> Dictionary:
	if _prop_dresser_v7 == null or not is_instance_valid(_prop_dresser_v7):
		_prop_dresser_v7 = SeedPropDresser.new()
		_prop_dresser_v7.name = "SeedPropDresserV7"
		add_child(_prop_dresser_v7)
		_owns_prop_dresser_v7 = true
		_prop_dresser_v7.configure(hydrator, bearing_provider if bearing_provider != null else _prop_v7_bearing_provider)
	else:
		if hydrator != null:
			_prop_dresser_v7.set_hydrator(hydrator)
		if bearing_provider != null:
			_prop_dresser_v7.set_bearing_provider(bearing_provider)
		_prop_dresser_v7.ensure_initialized()

	use_prop_placement_v7 = true
	var eff_bearing: Object = bearing_provider if bearing_provider != null else _prop_v7_bearing_provider
	var eff_rev: int = maxi(1, site_revision)

	var district_specs: Array[Dictionary] = _build_capital_v7_district_requests(world_seed, eff_rev, plan, city_solution)
	var district_reports: Dictionary = {}
	var total_placements: int = 0
	var max_static_dc: int = 0
	var dressed_count: int = 0

	for req: Dictionary in district_specs:
		var did: String = str(req.get("district_id", ""))
		if did.is_empty():
			continue
		var dres: Dictionary = _prop_dresser_v7.dress_exterior_district(req, eff_bearing, true)
		var ok_flag: bool = bool(dres.get("ok", false))
		var pcount: int = int(dres.get("placement_count", 0))
		var sdc: int = int(dres.get("static_draw_calls", 0))
		if ok_flag and pcount > 0:
			dressed_count += 1
			total_placements += pcount
			max_static_dc = maxi(max_static_dc, sdc)
		district_reports[did] = {
			"ok": ok_flag,
			"placement_count": pcount,
			"static_draw_calls": sdc,
			"bearing_applied": bool(dres.get("bearing_applied", false)),
			"layout_digest_sha256": str(dres.get("layout_digest_sha256", "")),
			"grounding_stats": (dres.get("grounding_stats", {}) as Dictionary).duplicate(true),
		}

	var registered_interiors: Array[String] = _register_capital_interiors_v7(world_seed, eff_rev, plan)
	var d_stats: Dictionary = _prop_dresser_v7.get_dresser_stats()
	_v7_capital_summary = {
		"ok": dressed_count > 0,
		"use_prop_placement_v7": use_prop_placement_v7,
		"site_revision": eff_rev,
		"districts_attempted": district_specs.size(),
		"districts_dressed": dressed_count,
		"total_placements": total_placements,
		"max_static_draw_calls": max_static_dc,
		"registered_interiors": registered_interiors,
		"registered_interior_count": registered_interiors.size(),
		"dry_fluid_containers_count": int(d_stats.get("dry_fluid_containers_count", 0)),
		"fallback_box_count": int(d_stats.get("fallback_box_count", 0)),
		"combined_digest_sha256": _prop_dresser_v7.get_combined_digest(),
		"district_reports": district_reports,
	}
	return _v7_capital_summary.duplicate(true)


func _build_capital_v7_district_requests(
	world_seed: int,
	site_revision: int,
	plan: Dictionary,
	city_solution: Dictionary
) -> Array[Dictionary]:
	# Build compact, exclusion-aware exterior district requests anchored to real Capital plazas & quays
	var base_exclusions: Array = []
	for br: Dictionary in _building_exclusions:
		base_exclusions.append({
			"id": str(br.get("id", "bld")),
			"kind": "building",
			"min_x": float(br.get("raw_x0", 0.0)) - 1.2,
			"max_x": float(br.get("raw_x1", 0.0)) + 1.2,
			"min_z": float(br.get("raw_z0", 0.0)) - 1.2,
			"max_z": float(br.get("raw_z1", 0.0)) + 1.2,
			"min_y": float(br.get("y", 0.0)) - 12.0,
			"max_y": float(br.get("y", 0.0)) + 24.0,
		})
	for sr: Dictionary in _soft_exclusions:
		base_exclusions.append({
			"id": "soft_excl_%d" % base_exclusions.size(),
			"kind": "protected",
			"min_x": float(sr.get("x0", 0.0)),
			"max_x": float(sr.get("x1", 0.0)),
			"min_z": float(sr.get("z0", 0.0)),
			"max_z": float(sr.get("z1", 0.0)),
			"min_y": float(sr.get("y", 0.0)) - 8.0,
			"max_y": float(sr.get("y", 0.0)) + 14.0,
		})

	var district_anchors: Array[Dictionary] = [
		{"id": "harbor", "cx": -260.0, "cz": -175.0, "y": 2.0, "harbor": true, "industrial": false},
		{"id": "market", "cx": -60.0, "cz": -410.0, "y": 12.0, "harbor": false, "industrial": false},
		{"id": "hydro_mill", "cx": -275.0, "cz": -510.0, "y": 34.0, "harbor": true, "industrial": true},
		{"id": "guild", "cx": -75.0, "cz": -660.0, "y": 42.0, "harbor": false, "industrial": false},
		{"id": "inner_city", "cx": 260.0, "cz": -910.0, "y": 78.0, "harbor": false, "industrial": false},
		{"id": "citadel", "cx": 295.0, "cz": -1125.0, "y": 136.0, "harbor": false, "industrial": false},
	]

	# Use live district spawn elevations from plan when present
	var spawns: Dictionary = plan.get("district_spawns", {}) as Dictionary
	var spawn_key_map: Dictionary = {
		"harbor": "harbor_quay",
		"market": "market_plaza",
		"hydro_mill": "hydro_mill",
		"guild": "guild_terrace",
		"citadel": "citadel_crown",
	}
	for da: Dictionary in district_anchors:
		var sk: String = str(spawn_key_map.get(str(da["id"]), ""))
		if not sk.is_empty() and spawns.has(sk) and spawns[sk] is Dictionary:
			var sp_pos: Vector3 = _vec3((spawns[sk] as Dictionary).get("pos", [da["cx"], da["y"], da["cz"]]))
			da["y"] = sp_pos.y

	# Collect v0.5 solved street edges inside the pilot bounds for hydro_mill if present
	var solved_v5_streets: Array = []
	var raw_edges: Variant = city_solution.get("street_edges", city_solution.get("streets", []))
	if raw_edges is Array:
		for e_raw: Variant in (raw_edges as Array):
			if not (e_raw is Dictionary):
				continue
			var ed: Dictionary = e_raw as Dictionary
			var kind_s: String = str(ed.get("kind", "street"))
			if kind_s == "switchback_bridge" or kind_s == "stair_street":
				continue
			var pts_raw: Variant = ed.get("pts", ed.get("points", []))
			if not (pts_raw is Array) or (pts_raw as Array).size() < 2:
				continue
			var pts_arr: Array = []
			for pt_v: Variant in (pts_raw as Array):
				var v3: Vector3 = _vec3(pt_v)
				pts_arr.append([v3.x, v3.y, v3.z])
			if pts_arr.size() >= 2:
				solved_v5_streets.append({
					"id": str(ed.get("id", "v5_street_%d" % solved_v5_streets.size())),
					"pts": pts_arr,
					"width_m": clampf(float(ed.get("width_m", 5.6)), 4.5, 9.0),
					"kind": kind_s,
					"grade": 0.0,
					"layer": 0,
				})
			if solved_v5_streets.size() >= 4:
				break

	var out: Array[Dictionary] = []
	for d_idx: int in range(district_anchors.size()):
		var da: Dictionary = district_anchors[d_idx]
		var did: String = str(da["id"])
		var cx: float = float(da["cx"])
		var cz: float = float(da["cz"])
		var deck_y: float = float(da["y"])

		var streets: Array = []
		if did == "hydro_mill" and not solved_v5_streets.is_empty():
			streets = solved_v5_streets.duplicate(true)
		else:
			streets = [
				{
					"id": "cap_%s_ave" % did,
					"pts": [[cx - 28.0, deck_y, cz], [cx + 28.0, deck_y, cz]],
					"width_m": 6.8,
					"kind": "boulevard",
					"grade": 0.0,
					"layer": 0,
				},
				{
					"id": "cap_%s_lane" % did,
					"pts": [[cx - 22.0, deck_y, cz + 20.0], [cx + 22.0, deck_y, cz + 20.0]],
					"width_m": 5.4,
					"kind": "street",
					"grade": 0.0,
					"layer": 0,
				},
			]

		var plazas: Array = [
			{
				"plaza_id": "cap_%s_plaza" % did,
				"center_xz": [cx, cz - 20.0],
				"radius_m": 15.0,
				"elevation_y_m": deck_y,
				"incoming_street_angles_rad": [0.0, PI * 0.5, PI, PI * 1.5],
				"tavern_bakery_angles_rad": [PI * 0.25],
			}
		]

		var piers: Array = []
		if bool(da["harbor"]):
			piers.append({
				"pier_id": "cap_%s_quay" % did,
				"edge_start_xz": [cx - 22.0, cz + 30.0],
				"edge_end_xz": [cx + 22.0, cz + 30.0],
				"inland_normal_xz": [0.0, -1.0],
				"deck_depth_m": 10.0,
				"deck_y_m": deck_y,
				"water_level_y_m": deck_y - 2.2,
				"is_industrial": bool(da["industrial"]),
			})

		# Filter exclusions to a tight 95m neighborhood around this district so solver stays fast
		var local_exclusions: Array = []
		for ex_v: Variant in base_exclusions:
			var ex: Dictionary = ex_v as Dictionary
			if (
				float(ex["max_x"]) >= cx - 95.0
				and float(ex["min_x"]) <= cx + 95.0
				and float(ex["max_z"]) >= cz - 95.0
				and float(ex["min_z"]) <= cz + 95.0
			):
				local_exclusions.append(ex)

		out.append({
			"world_seed": world_seed,
			"site_revision": site_revision,
			"district_id": "capital_%s" % did,
			"chunk_x": d_idx,
			"chunk_z": 0,
			"streets": streets,
			"buildings": [],
			"plazas": plazas,
			"harbor_piers": piers,
			"exclusions": local_exclusions,
			"prefer_baked": true,
		})
	return out


func _register_capital_interiors_v7(world_seed: int, site_revision: int, plan: Dictionary) -> Array[String]:
	if _prop_dresser_v7 == null or not is_instance_valid(_prop_dresser_v7):
		return []
	var role_to_arch: Dictionary = {
		"tavern": "tavern_inn",
		"smithy": "blacksmith_forge",
		"bakery": "kitchen_bakery",
		"shop": "shop_market_interior",
		"market": "shop_market_interior",
		"teahouse": "tavern_inn",
		"guild_hall": "guild_hall",
		"civic": "noble_hall",
		"harbor": "harbor_customs_dock",
		"warehouse": "warehouse_cellar",
		"alchemist": "alchemist_apothecary",
		"library": "library_study",
	}
	var registered: Array[String] = []
	var used_ids: Dictionary = {}
	var v1_list: Array = plan.get("v1_buildings", []) as Array

	for idx: int in range(v1_list.size()):
		var b_raw: Variant = v1_list[idx]
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var bid: String = str(b.get("id", "cap_int_%02d" % idx)).strip_edges()
		if bid.is_empty() or used_ids.has(bid):
			continue
		var role_s: String = str(b.get("role", "")).strip_edges().to_lower()
		if not role_to_arch.has(role_s):
			continue
		var arch_id: String = role_to_arch[role_s]
		var bpos: Vector3 = _vec3(b.get("pos", [0.0, 0.0, 0.0]))
		if _relief_v5_active and _v5_point_in_cut_polygons(bpos.x, bpos.z):
			continue
		var bsz: Vector3 = _vec3(b.get("size_m", [11.0, 4.0, 9.0]))
		var hx: float = clampf(bsz.x * 0.42, 4.2, 6.2)
		var hz: float = clampf(bsz.z * 0.42, 3.8, 5.2)
		var yaw_rad: float = deg_to_rad(float(b.get("rot_y_deg", 0.0)))
		var rid: String = "room_%s_ground" % _sanitize_name(bid)

		var room_req: Dictionary = {
			"world_seed": world_seed + idx * 19,
			"site_revision": site_revision,
			"building_id": bid,
			"building_stratum": "Enterable",
			"room": {
				"room_id": rid,
				"floor_id": 0,
				"kind": arch_id,
				"vertices": [
					{"x": -hx, "z": -hz},
					{"x": hx, "z": -hz},
					{"x": hx, "z": hz},
					{"x": -hx, "z": hz},
				],
				"work_surfaces": [],
			},
			"all_rooms": [],
			"floor_slab": {
				"floor_id": 0,
				"elevation_m": 0.25,
				"ceiling_m": 3.4,
				"thickness_m": 0.2,
			},
			"openings": [
				{
					"id": "door_main",
					"kind": "Door",
					"floor_id": 0,
					"room_a": rid,
					"room_b": null,
					"is_entrance": true,
					"center": {"x": 0.0, "z": hz},
					"width_m": 1.25,
					"height_m": 2.2,
					"clear_samples": 4,
					"total_samples": 4,
					"infill": null,
					"has_glass_pane": false,
					"swing_inward": true,
				},
				{
					"id": "win_north",
					"kind": "Window",
					"floor_id": 0,
					"room_a": rid,
					"room_b": null,
					"is_entrance": false,
					"center": {"x": 0.0, "z": -hz},
					"width_m": 1.35,
					"height_m": 1.2,
					"clear_samples": 4,
					"total_samples": 4,
					"infill": "Glass",
					"has_glass_pane": false,
					"swing_inward": false,
				},
			],
			"stairs": [],
			"obstacles": [],
			"archetype_hint": arch_id,
			"prefer_baked": true,
		}

		var world_xf: Transform3D = Transform3D(Basis(Vector3.UP, yaw_rad), bpos)
		var reg_res: Dictionary = _prop_dresser_v7.register_building({
			"building_id": bid,
			"center": bpos + Vector3(0.0, 1.6, 0.0),
			"half_extents": Vector3(hx, 3.4, hz),
			"yaw_rad": yaw_rad,
			"world_transform": world_xf,
			"doorway_portals": [
				{"center": world_xf * Vector3(0.0, 1.1, hz), "normal": (world_xf.basis * Vector3(0.0, 0.0, 1.0)).normalized()},
			],
			"solve_request": room_req,
			"revision": site_revision,
		})
		if bool(reg_res.get("ok", false)):
			# Pre-populate dormant SHA-256 layout digest (0 scene nodes mounted) so combined_digest is bit-exact before & after F5/F9
			_prop_dresser_v7.get_building_digest(bid)
			used_ids[bid] = true
			registered.append(bid)
	return registered


func get_stats() -> Dictionary:
	return _stats.duplicate(true)


func get_placed_props() -> Array[Dictionary]:
	return _placed_props


func get_building_exclusion_rects() -> Array[Dictionary]:
	return _building_exclusions


func get_interactables() -> Array:
	return _interactables_out


func get_fluid_basins() -> Array:
	return _fluid_basins_out


func get_multimesh_count() -> int:
	return _multimesh_nodes.size()


func get_interactive_count() -> int:
	return _interactive_nodes.size()


func get_plaza_materialization_report() -> Dictionary:
	return _plaza_materialization.duplicate(true)


func get_plaza_root() -> Node3D:
	return _plaza_root


func _mount_capital_overhead_festoons(plan: Dictionary) -> Dictionary:
	var summary := {
		"span_count": 0,
		"cable_segments": 0,
		"lantern_count": 0,
		"banner_count": 0,
		"multimesh_batches": 0,
	}
	# Aggregate any plaza-level festoons already materialized by V5PlazaRuntime
	for mat_v: Variant in _plaza_materialization.values():
		if mat_v is Dictionary:
			var fs: Dictionary = (mat_v as Dictionary).get("overhead_festoons", {}) as Dictionary
			summary["span_count"] = int(summary["span_count"]) + int(fs.get("span_count", 0))
			summary["cable_segments"] = int(summary["cable_segments"]) + int(fs.get("cable_segments", 0))
			summary["lantern_count"] = int(summary["lantern_count"]) + int(fs.get("lantern_count", 0))
			summary["banner_count"] = int(summary["banner_count"]) + int(fs.get("banner_count", 0))
			summary["multimesh_batches"] = int(summary["multimesh_batches"]) + int(fs.get("multimesh_batches", 0))

	if _plaza_root == null:
		return summary

	var spans: Array[Dictionary] = []
	var spawns: Dictionary = plan.get("district_spawns", {}) as Dictionary
	var city_id: String = str(plan.get("city_id", "pilot_port_hydro_megacity"))
	for dkey: Variant in spawns.keys():
		var dname: String = str(dkey)
		if dname not in ["market_plaza", "harbor_quay", "commercial_street", "artisan_guild"]:
			continue
		var sp_d: Dictionary = spawns[dkey] as Dictionary
		var p: Vector3 = _vec3(sp_d.get("pos", Vector3.ZERO))
		var half_w: float = 7.2
		var ay: float = p.y + 5.25
		for step_i: int in range(2):
			var z_off: float = -10.0 + float(step_i) * 20.0
			spans.append({
				"id": "dresser_festoon_%s_%d" % [dname, step_i],
				"a": Vector3(p.x - half_w, ay, p.z + z_off),
				"b": Vector3(p.x + half_w, ay, p.z + z_off),
				"a_ground_y": p.y,
				"b_ground_y": p.y,
				"sag_m": 0.72,
				"lantern_count": 4,
				"banner_count": 4,
				"kind": "combined",
			})

	if not spans.is_empty():
		var built: Dictionary = PlazaRuntime.build_overhead_festoon_spans(
			_plaza_root,
			spans,
			city_id,
			"CapitalLaneFestoons"
		)
		var bs: Dictionary = built.get("stats", {}) as Dictionary
		summary["span_count"] = int(summary["span_count"]) + int(bs.get("span_count", 0))
		summary["cable_segments"] = int(summary["cable_segments"]) + int(bs.get("cable_segments", 0))
		summary["lantern_count"] = int(summary["lantern_count"]) + int(bs.get("lantern_count", 0))
		summary["banner_count"] = int(summary["banner_count"]) + int(bs.get("banner_count", 0))
		summary["multimesh_batches"] = int(summary["multimesh_batches"]) + int(bs.get("multimesh_batches", 0))
	return summary


func apply_quality_tier(quality_tier: String) -> void:
	var scale_mult: float = 1.0
	match quality_tier.strip_edges():
		"Low":
			scale_mult = 0.58
		"Medium":
			scale_mult = 0.80
		"Ultra":
			scale_mult = 1.35
		_:
			scale_mult = 1.0
	for mmi: MultiMeshInstance3D in _multimesh_nodes:
		if mmi != null and is_instance_valid(mmi):
			var base_vis: float = float(mmi.get_meta("base_vis_end_m", 240.0))
			mmi.visibility_range_end = base_vis * scale_mult
	for inode: Node3D in _interactive_nodes:
		if inode != null and is_instance_valid(inode):
			_apply_visibility_range_recursive(inode, 260.0 * scale_mult, 22.0)
	if _prop_dresser_v7 != null and is_instance_valid(_prop_dresser_v7):
		_prop_dresser_v7.set_quality_tier(quality_tier)


func _apply_visibility_range_recursive(node: Node, end_m: float, margin_m: float) -> void:
	if node is GeometryInstance3D:
		var gi: GeometryInstance3D = node as GeometryInstance3D
		gi.visibility_range_end = end_m
		gi.visibility_range_end_margin = margin_m
	for child: Node in node.get_children():
		_apply_visibility_range_recursive(child, end_m, margin_m)


func dress_capital(
	hydrator: SeedAssetHydrator,
	plan: Dictionary,
	landmarks_map: Dictionary,
	terraces: Array,
	connectors: Array,
	extra_building_exclusions: Array[Dictionary] = [],
	extra_occupied_points: Array[Dictionary] = []
) -> Dictionary:
	clear_dressing()

	var effective_hydrator: SeedAssetHydrator = hydrator if hydrator != null else SeedAssetHydrator.new()
	_terraces_ref = terraces
	_discover_available_catalog_flora()

	_multimesh_root = Node3D.new()
	_multimesh_root.name = "DressedStaticMultiMeshes"
	add_child(_multimesh_root)

	_interactive_root = Node3D.new()
	_interactive_root.name = "DressedInteractiveProps"
	add_child(_interactive_root)

	_collision_body = StaticBody3D.new()
	_collision_body.name = "DressedPropCollisionBody"
	add_child(_collision_body)

	_plaza_root = Node3D.new()
	_plaza_root.name = "PlazaMaterialization"
	add_child(_plaza_root)

	# 1. Build strict exclusion geometry from ALL buildings, spawns, NPCs, props, hydro & connectors
	_build_exclusion_volumes(plan, landmarks_map, connectors, extra_building_exclusions, extra_occupied_points)

	# 2. Seeded deterministic street-dressing pass across all walkable terraces
	var rng: RandomNumberGenerator = RandomNumberGenerator.new()
	rng.seed = 20261221

	# 2a. Dress connector / staircase portal flanks with welcoming lanterns, arches & signposts
	_plan_connector_portals(connectors, terraces, rng)
	var round5_stats := _plan_round5_city(plan, terraces, effective_hydrator)

	# 2b. Dress building-perimeter vignettes right outside V1 & Kit entrances (zero overlap!)
	_plan_building_perimeter_vignettes(plan, terraces, rng)

	# 2c. Dress every walkable Capital terrace (edge overlooks/quays, avenues, plazas, district rows)
	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var tid: String = str(t.get("id", ""))
		if tid == "seabed_harbor_basin" or tid == "t2_hydro_canal_bed":
			continue
		_dress_single_terrace(t, terraces, rng)

	# 2d. High-craft hero-zone dressing pass inside the 120m x 125m Hydro-Mill vertical slice
	#     In v0.5 mode, skip legacy flat y=34 grid dressing and instead re-ground hillside street
	#     props onto solved v0.5 climbing streets/parcels via support_fn (<= 25 mm gap, 0 archway blocks).
	if _relief_v5_active:
		_dress_relief_v5_hillside_streets(rng)
	else:
		_dress_hydromill_vertical_slice_hero_zone(terraces, rng)

	# 2e. Gracefully plant real catalog trees & shrubs along avenues and plazas in legacy v0.4 mode.
	#     DEF-04: In v0.5 mode, trees/shrubs/wildflowers/grass belong strictly to SeedHabitatRenderer
	#     (crown-proxy LOD <= 250k budget); never scatter duplicate un-decimated LOD0 flora MultiMeshes!
	if not _relief_v5_active and not _available_catalog_trees.is_empty() \
			and FloraPolicy.owner_of(&"capital_relief_near", _relief_v5_active, &"urban") == &"seed_city_dresser":
		_dress_catalog_avenue_and_plaza_trees(terraces, rng)

	# Infill goes last so neither old save IDs nor old entrance locations move.
	_plaza_legacy_yield_rects.clear()
	var round6_stats := _plan_expansion(plan, terraces, effective_hydrator)

	# 3. Hydrate interactive Node3D instances & compile batched MultiMeshInstance3D static clutter
	var source_counts: Dictionary = {"catalog": 0, "m1_samples": 0, "spike": 0, "fallback": 0}
	var interactive_hydrated: int = 0
	var static_instanced: int = 0
	var collider_count: int = 0
	var fixture_pool := Fixtures.pool_for(self)

	# Collect static placements grouped by entry_id; hydrate interactive placements directly
	var static_records_by_id: Dictionary = {}
	for rec: Dictionary in _placed_props:
		var eid: String = str(rec["entry_id"])
		var mode: String = str(rec["mode"])
		var pos: Vector3 = rec["pos"] as Vector3
		var rot_y: float = float(rec["rot_y"])
		var scale_f: float = float(rec.get("scale", 1.0))

		if mode == "interactive":
			var proto_bounds: AABB = _peek_entry_bounds(effective_hydrator, eid)
			var ground_lift: float = _compute_ground_lift_y(proto_bounds)
			var xform: Transform3D = Transform3D(
				Basis(Vector3.UP, rot_y).scaled(Vector3(scale_f, scale_f, scale_f)),
				pos + Vector3(0.0, ground_lift, 0.0)
			)
			var ispec: Dictionary = INTERACTIVE_PROP_SPECS.get(eid, {}) as Dictionary
			var ikind: String = str(ispec.get("kind", "generic"))
			var ilabel: String = str(ispec.get("label", eid))
			var ihint: String = str(ispec.get("hint", "按 E 交互"))
			var opt_fc: Array = []
			if ikind == "fluid_container":
				var sz_v: Vector3 = proto_bounds.size if proto_bounds.size.length_squared() > 0.01 else Vector3(1.4, 1.0, 1.4)
				opt_fc.append({
					"id": str(rec["id"]),
					"fluidKind": "water",
					"initialVolumeLiters": 0.0,
					"closedShell": true,
					"sizeMeters": [maxf(sz_v.x * 0.72, 0.4), maxf(sz_v.y * 0.55, 0.35), maxf(sz_v.z * 0.72, 0.4)],
				})
			var hres: Dictionary = effective_hydrator.hydrate_asset(
				eid,
				_interactive_root,
				xform,
				{
					"node_name": str(rec["id"]),
					"collision": true,
					"interactable_id": str(rec["id"]),
					"interactable_kind": ikind,
					"interactable_label": ilabel,
					"interactable_hint": ihint,
					"fluid_containers": opt_fc,
				}
			)
			var src: String = str(hres.get("hydrated_from", "fallback"))
			source_counts[src] = int(source_counts.get(src, 0)) + 1
			rec["hydrated_from"] = src
			var hnode: Node3D = hres.get("node", null) as Node3D
			if hnode != null:
				hnode.set_meta("district_zone", str(rec["zone_id"]))
				hnode.set_meta("street_role", str(rec["role"]))
				if _relief_v5_active:
					hnode.set_meta("relief_category", "other")
				_apply_visibility_range_recursive(hnode, 260.0, 22.0)
				Fixtures.register_hydrated(hnode, hres, "city")
				_interactive_nodes.append(hnode)
				interactive_hydrated += 1
			for it: Variant in (hres.get("interactables", []) as Array):
				_interactables_out.append(it)
			for fc: Variant in (hres.get("fluid_containers", []) as Array):
				_fluid_basins_out.append(fc)
		else:
			if not static_records_by_id.has(eid):
				static_records_by_id[eid] = []
			(static_records_by_id[eid] as Array).append(rec)

	# Build MultiMeshInstance3D batches from real baked .glb LOD0 meshes
	for eid_raw: Variant in static_records_by_id.keys():
		var eid: String = str(eid_raw)
		var group_recs: Array = static_records_by_id[eid_raw] as Array
		if group_recs.is_empty():
			continue
		var proto: Dictionary = _get_or_extract_glb_prototype(effective_hydrator, eid)
		var src: String = str(proto.get("hydrated_from", "fallback"))
		var parts: Array = proto.get("parts", []) as Array
		var fixture_sockets: Array[Dictionary] = proto["fixture_sockets"]
		var dim_baked_emission := fixture_pool != null and not fixture_sockets.is_empty() and bool(proto["fixture_material"])
		var bounds: AABB = proto.get("bounds", AABB(Vector3(-0.5, 0.0, -0.5), Vector3(1.0, 1.0, 1.0))) as AABB
		var ground_lift: float = _compute_ground_lift_y(bounds)
		if proto.is_building:
			# Submerged plinths sit below grade. The entrance is at local y=0.
			ground_lift = 0.0
		var is_flush_ground: bool = eid == "c10_urb_irongrate_storm_drain"
		if is_flush_ground:
			ground_lift = -bounds.position.y + 0.004

		for rec_raw: Variant in group_recs:
			var rec: Dictionary = rec_raw as Dictionary
			rec["hydrated_from"] = src
			source_counts[src] = int(source_counts.get(src, 0)) + 1
			static_instanced += 1
			if rec.has("round5_district"):
				var count := Round5City.add_open_colliders(_collision_body, rec, proto, ground_lift)
				if count >= 0:
					collider_count += count
					continue

			# Add solid Jolt collider for medium/large static street clutter (skip flush drains/tiny items)
			if not is_flush_ground and bounds.size.y >= 0.45 and maxf(bounds.size.x, bounds.size.z) >= 0.35:
				var col_pos: Vector3 = (rec["pos"] as Vector3) + Vector3.UP * float(rec.get("mount_lift", ground_lift))
				var rot_y: float = float(rec["rot_y"])
				var scale_f: float = float(rec.get("scale", 1.0))
				var cs: CollisionShape3D = CollisionShape3D.new()
				cs.name = "Col_%s" % str(rec["id"])
				var bs: BoxShape3D = BoxShape3D.new()
				bs.size = Vector3(
					clampf(bounds.size.x * scale_f * 0.88, 0.25, 6.0),
					clampf(bounds.size.y * scale_f * 0.92, 0.35, 6.0),
					clampf(bounds.size.z * scale_f * 0.88, 0.25, 6.0)
				)
				cs.shape = bs
				var center_local: Vector3 = bounds.get_center() * scale_f
				var rot_basis: Basis = Basis(Vector3.UP, rot_y)
				cs.transform = Transform3D(rot_basis, col_pos + rot_basis * center_local)
				_collision_body.add_child(cs)
				collider_count += 1

		# Create MultiMeshInstance3D batches per sub-mesh part of the real baked .glb
		var max_dim: float = maxf(bounds.size.x, maxf(bounds.size.y, bounds.size.z))
		var vis_end_m: float = 340.0 if max_dim >= 2.2 else (240.0 if max_dim >= 1.0 else 175.0)
		if _relief_v5_active:
			# DEF-04 v0.5 LOD & visibility budget:
			# - Near active district (<= V05_ACTIVE_NEAR_RADIUS_M or re-grounded hillside props):
			#   use real baked catalog LOD1/LOD2 meshes (4x-12x leaner than raw LOD0) with tight visibility_range_end.
			# - Distant districts (> V05_ACTIVE_NEAR_RADIUS_M):
			#   thin redundant distant clutter and batch with lightweight sculpted low-poly silhouette proxy meshes
			#   so DressedStaticMultiMeshes stays cleanly within Astra Section 10.3 budgets!
			var near_recs: Array = []
			var far_recs: Array = []
			var far_stride_idx: int = 0
			for rec_raw: Variant in group_recs:
				var rec: Dictionary = rec_raw as Dictionary
				var pos_v: Vector3 = rec["pos"] as Vector3
				var dist_to_pilot: float = Vector2(pos_v.x, pos_v.z).distance_to(V05_ACTIVE_DISTRICT_CENTER_XZ)
				if rec.has("round6_slot") or rec.has("round5_district") or rec.has("v5_cluster_id") or not fixture_sockets.is_empty() or bool(rec.get("regrounded_v5", false)) or dist_to_pilot <= V05_ACTIVE_NEAR_RADIUS_M:
					near_recs.append(rec)
				else:
					# Keep 1 in 2 distant street props as stylized silhouette proxies
					if (far_stride_idx % 2) == 0:
						far_recs.append(rec)
					far_stride_idx += 1

			var near_vis_end: float = clampf(vis_end_m * 0.65, 95.0, 175.0)
			var far_vis_end: float = clampf(vis_end_m * 0.55, 85.0, 155.0)
			var lod0_tris: int = int(proto.get("lod0_tris", 0))
			var near_parts: Array = proto.get("lod2_parts", []) as Array if lod0_tris > 6000 else (proto.get("lod1_parts", []) as Array)
			if near_parts.is_empty():
				near_parts = proto.get("lod1_parts", []) as Array
			if near_parts.is_empty():
				near_parts = parts

			if not near_recs.is_empty():
				for part_idx: int in range(near_parts.size()):
					var part: Dictionary = near_parts[part_idx] as Dictionary
					var part_mesh: Mesh = part.get("mesh", null) as Mesh
					if part_mesh == null:
						continue
					var part_local_xform: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
					var mm: MultiMesh = MultiMesh.new()
					mm.transform_format = MultiMesh.TRANSFORM_3D
					mm.mesh = fixture_pool.fixture_mesh(part_mesh) if dim_baked_emission else part_mesh
					mm.instance_count = near_recs.size()
					var inst_xforms: Array = []
					inst_xforms.resize(near_recs.size())

					for inst_idx: int in range(near_recs.size()):
						var rec: Dictionary = near_recs[inst_idx] as Dictionary
						var pos: Vector3 = rec["pos"] as Vector3
						var rot_y: float = float(rec["rot_y"])
						var scale_f: float = float(rec.get("scale", 1.0))
						var inst_xform: Transform3D = Transform3D(
							Basis(Vector3.UP, rot_y).scaled(Vector3(scale_f, scale_f, scale_f)),
							pos + Vector3.UP * float(rec.get("mount_lift", ground_lift))
						)
						var final_xf: Transform3D = inst_xform * part_local_xform
						mm.set_instance_transform(inst_idx, final_xf)
						inst_xforms[inst_idx] = final_xf

					var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
					mmi.name = "MM_%s_near_p%d" % [_sanitize_name(eid), part_idx]
					mmi.multimesh = mm
					mmi.visibility_range_end = near_vis_end
					mmi.visibility_range_end_margin = 16.0
					mmi.set_meta("base_vis_end_m", near_vis_end)
					mmi.set_meta("entry_id", eid)
					mmi.set_meta("hydrated_from", src)
					mmi.set_meta("instance_count", near_recs.size())
					mmi.set_meta("instance_transforms", inst_xforms)
					mmi.set_meta("relief_category", "other")
					_multimesh_root.add_child(mmi)
					_multimesh_nodes.append(mmi)
					if part_idx == 0 and fixture_pool != null:
						_register_fixture_batch(fixture_pool, mmi, eid, near_recs, fixture_sockets, ground_lift, proto["fixture_transform"])

			if not far_recs.is_empty():
				var proxy_mesh: Mesh = proto.get("proxy_mesh", null) as Mesh
				if proxy_mesh != null:
					var mm_far: MultiMesh = MultiMesh.new()
					mm_far.transform_format = MultiMesh.TRANSFORM_3D
					mm_far.mesh = proxy_mesh
					mm_far.instance_count = far_recs.size()
					var far_xforms: Array = []
					far_xforms.resize(far_recs.size())
					for inst_idx: int in range(far_recs.size()):
						var rec: Dictionary = far_recs[inst_idx] as Dictionary
						var pos: Vector3 = rec["pos"] as Vector3
						var rot_y: float = float(rec["rot_y"])
						var scale_f: float = float(rec.get("scale", 1.0))
						var inst_xform: Transform3D = Transform3D(
							Basis(Vector3.UP, rot_y).scaled(Vector3(scale_f, scale_f, scale_f)),
							pos + Vector3(0.0, ground_lift, 0.0)
						)
						mm_far.set_instance_transform(inst_idx, inst_xform)
						far_xforms[inst_idx] = inst_xform

					var mmi_far: MultiMeshInstance3D = MultiMeshInstance3D.new()
					mmi_far.name = "MM_%s_far_proxy" % _sanitize_name(eid)
					mmi_far.multimesh = mm_far
					mmi_far.visibility_range_end = far_vis_end
					mmi_far.visibility_range_end_margin = 16.0
					mmi_far.set_meta("base_vis_end_m", far_vis_end)
					mmi_far.set_meta("entry_id", eid)
					mmi_far.set_meta("hydrated_from", src)
					mmi_far.set_meta("instance_count", far_recs.size())
					mmi_far.set_meta("instance_transforms", far_xforms)
					mmi_far.set_meta("relief_category", "other")
					_multimesh_root.add_child(mmi_far)
					_multimesh_nodes.append(mmi_far)
		else:
			# Keep each compact block local to its bounds, including sockets.
			# The half-diagonal stays below half the shortest prop draw range.
			# Distributed batches still span multiple blocks in the world frame.
			var origin := Vector3.ZERO
			if not group_recs.is_empty():
				var envelope := AABB(group_recs[0].pos, Vector3.ZERO)
				for placement: Dictionary in group_recs:
					envelope = envelope.expand(placement.pos)
				if envelope.size.length_squared() <= 96.0 * 96.0:
					origin = envelope.get_center()
			for part_idx: int in range(parts.size()):
				var part: Dictionary = parts[part_idx] as Dictionary
				var part_mesh: Mesh = part.get("mesh", null) as Mesh
				if part_mesh == null:
					continue
				var part_local_xform: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
				var mm: MultiMesh = MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				mm.mesh = fixture_pool.fixture_mesh(part_mesh) if dim_baked_emission else part_mesh
				mm.instance_count = group_recs.size()

				for inst_idx: int in range(group_recs.size()):
					var rec: Dictionary = group_recs[inst_idx] as Dictionary
					var pos: Vector3 = rec["pos"] as Vector3
					var rot_y: float = float(rec["rot_y"])
					var scale_f: float = float(rec.get("scale", 1.0))
					var inst_xform: Transform3D = Transform3D(
						Basis(Vector3.UP, rot_y).scaled(Vector3(scale_f, scale_f, scale_f)),
						pos + Vector3.UP * float(rec.get("mount_lift", ground_lift))
					)
					inst_xform.origin -= origin
					mm.set_instance_transform(inst_idx, inst_xform * part_local_xform)

				var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
				mmi.position = origin
				mmi.name = "MM_%s_p%d" % [_sanitize_name(eid), part_idx]
				mmi.multimesh = mm
				mmi.visibility_range_end = vis_end_m
				mmi.visibility_range_end_margin = 18.0
				mmi.set_meta("base_vis_end_m", vis_end_m)
				mmi.set_meta("entry_id", eid)
				mmi.set_meta("hydrated_from", src)
				mmi.set_meta("instance_count", group_recs.size())
				_multimesh_root.add_child(mmi)
				_multimesh_nodes.append(mmi)
				if part_idx == 0 and fixture_pool != null:
					_register_fixture_batch(fixture_pool, mmi, eid, group_recs, fixture_sockets, ground_lift, proto["fixture_transform"])

	# 3b. Wave 2 (W2-06): Mount instanced overhead lantern festoon cables & banners
	# across primary capital commercial corridors (batched MultiMeshInstance3D, <= 4 draw calls)
	var overhead_festoon_stats: Dictionary = _mount_capital_overhead_festoons(plan)

	# 4. Run self-audit against all building footprints
	var overlap_audit: Dictionary = audit_building_overlaps()

	_stats = {
		"ok": true,
		"total_props": _placed_props.size(),
		"round5_city": round5_stats,
		"round6_city": round6_stats,
		"plaza_materialization": _plaza_materialization.duplicate(true),
		"overhead_festoons": overhead_festoon_stats,
		"hydromill_slice_props": _hydromill_slice_prop_count,
		"catalog_trees_available": _available_catalog_trees.size(),
		"catalog_trees_placed": _placed_catalog_trees_count,
		"multimesh_instances": static_instanced,
		"multimesh_batches": _multimesh_nodes.size(),
		"interactive_instances": interactive_hydrated,
		"static_colliders": collider_count,
		"unique_catalog_entries": _unique_entry_ids.size(),
		"district_counts": _district_counts.duplicate(true),
		"hydrated_sources": source_counts.duplicate(true),
		"fallback_count": int(source_counts.get("fallback", 0)),
		"building_overlap_count": int(overlap_audit.get("overlap_count", 0)),
		"interactables_added": _interactables_out.size(),
		"fluid_basins_added": _fluid_basins_out.size(),
		"relief_v5_active": _relief_v5_active,
		"v05_regrounded_props": _v5_regrounded_props,
		"v05_skipped_cut_props": _v5_skipped_cut_props,
		"v05_max_grounding_gap_mm": _v5_max_grounding_gap_mm,
	}

	# 5. M2-08 functional socket grammar for the L01..L20 landmark forecourts (full plans only).
	if district_grammar_enabled and not (plan.get("landmarks", []) as Array).is_empty():
		var grammar_ctx := _grammar_live_context(effective_hydrator)
		for op: Dictionary in extra_occupied_points:
			grammar_ctx.obstacles.append({"pos": _vec3(op.get("pos", Vector3.ZERO)), "radius": maxf(float(op.get("radius", 1.25)), 0.5)})
		_stats["district_grammar"] = dress_capital_precincts(district_grammar_world_seed, plan, effective_hydrator, grammar_ctx)
	return _stats


func audit_building_overlaps() -> Dictionary:
	var overlaps: Array[Dictionary] = []
	for rec: Dictionary in _placed_props:
		var pos: Vector3 = rec["pos"] as Vector3
		var radius: float = float(rec.get("footprint_radius", 0.6))
		for br: Dictionary in _building_exclusions:
			if absf(pos.y - float(br["y"])) > HEIGHT_OVERLAP_TOLERANCE_M:
				continue
			if (
				pos.x >= float(br["raw_x0"]) - radius
				and pos.x <= float(br["raw_x1"]) + radius
				and pos.z >= float(br["raw_z0"]) - radius
				and pos.z <= float(br["raw_z1"]) + radius
			):
				overlaps.append({
					"prop_id": str(rec["id"]),
					"entry_id": str(rec["entry_id"]),
					"building_id": str(br["id"]),
					"pos": pos,
				})
				break
	return {
		"overlap_count": overlaps.size(),
		"overlaps": overlaps,
	}


# ============================================================================
# Exclusion Volume Construction (Zero Overlap Guarantee)
# ============================================================================

func _build_exclusion_volumes(
	plan: Dictionary,
	landmarks_map: Dictionary,
	connectors: Array,
	extra_building_exclusions: Array[Dictionary] = [],
	extra_occupied_points: Array[Dictionary] = []
) -> void:
	# 1. L01..L20 Hero Landmarks (union of envelope_m and hydrated bounds)
	for lm_raw: Variant in (plan.get("landmarks", []) as Array):
		if not (lm_raw is Dictionary):
			continue
		var lm: Dictionary = lm_raw as Dictionary
		var lid: String = str(lm.get("id", ""))
		var pos: Vector3 = _vec3(lm.get("godot_pos", [0.0, 0.0, 0.0]))
		var env: Vector3 = _vec3(lm.get("envelope_m", [24.0, 16.0, 24.0]))
		var hx: float = env.x * 0.5
		var hz: float = env.z * 0.5
		if landmarks_map.has(lid):
			var lm_rec: Dictionary = landmarks_map[lid] as Dictionary
			var b_raw: Variant = lm_rec.get("bounds", AABB())
			if b_raw is AABB:
				var ab: AABB = b_raw as AABB
				if ab.size.length_squared() > 1.0:
					hx = maxf(hx, maxf(absf(ab.position.x), absf(ab.position.x + ab.size.x)))
					hz = maxf(hz, maxf(absf(ab.position.z), absf(ab.position.z + ab.size.z)))
		var pad: float = 2.6
		_building_exclusions.append({
			"id": lid,
			"kind": "landmark",
			"raw_x0": pos.x - hx,
			"raw_x1": pos.x + hx,
			"raw_z0": pos.z - hz,
			"raw_z1": pos.z + hz,
			"x0": pos.x - hx - pad,
			"x1": pos.x + hx + pad,
			"z0": pos.z - hz - pad,
			"z1": pos.z + hz + pad,
			"y": pos.y,
		})

	# 2. MC-01..MC-20 Megacity Kit Placements (exact rotated XZ AABB)
	for k_raw: Variant in (plan.get("kit_placements", []) as Array):
		if not (k_raw is Dictionary):
			continue
		var k: Dictionary = k_raw as Dictionary
		var pos: Vector3 = _vec3(k.get("pos", [0.0, 0.0, 0.0]))
		if _relief_v5_active and _v5_point_in_cut_polygons(pos.x, pos.z, 0.0):
			continue
		var sz: Vector3 = _vec3(k.get("size_m", [16.0, 12.0, 12.0]))
		var rot_y: float = deg_to_rad(float(k.get("rot_y_deg", 0.0)))
		var ext: Vector2 = _rotated_xz_half_extents(sz.x * 0.5, sz.z * 0.5, rot_y)
		var pad: float = 2.2
		_building_exclusions.append({
			"id": str(k.get("id", "")),
			"kind": "kit",
			"raw_x0": pos.x - ext.x,
			"raw_x1": pos.x + ext.x,
			"raw_z0": pos.z - ext.y,
			"raw_z1": pos.z + ext.y,
			"x0": pos.x - ext.x - pad,
			"x1": pos.x + ext.x + pad,
			"z0": pos.z - ext.y - pad,
			"z1": pos.z + ext.y + pad,
			"y": pos.y,
		})

	# 3. V1 District Buildings (exact rotated XZ AABB)
	for b_raw: Variant in (plan.get("v1_buildings", []) as Array):
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var pos: Vector3 = _vec3(b.get("pos", [0.0, 0.0, 0.0]))
		if _relief_v5_active and _v5_point_in_cut_polygons(pos.x, pos.z, 0.0):
			continue
		var sz: Vector3 = _vec3(b.get("size_m", [12.0, 9.0, 10.0]))
		var rot_y: float = deg_to_rad(float(b.get("rot_y_deg", 0.0)))
		var ext: Vector2 = _rotated_xz_half_extents(sz.x * 0.5, sz.z * 0.5, rot_y)
		var pad: float = 2.0
		_building_exclusions.append({
			"id": str(b.get("id", "")),
			"kind": "v1_building",
			"raw_x0": pos.x - ext.x,
			"raw_x1": pos.x + ext.x,
			"raw_z0": pos.z - ext.y,
			"raw_z1": pos.z + ext.y,
			"x0": pos.x - ext.x - pad,
			"x1": pos.x + ext.x + pad,
			"z0": pos.z - ext.y - pad,
			"z1": pos.z + ext.y + pad,
			"y": pos.y,
		})

	# 3b. v0.5 solved mountain-city parcels/plinths (exact rotated XZ footprint)
	if _relief_v5_active:
		for pe: Dictionary in _v5_parcel_exclusions:
			_building_exclusions.append(pe.duplicate(true))

	# 4. Soft exclusions: existing hero props, NPC stations, district spawns, player spawn, hydro focal
	for p_raw: Variant in (plan.get("fluid_and_furnishing_props", []) as Array):
		if p_raw is Dictionary:
			var p: Dictionary = p_raw as Dictionary
			var pos: Vector3 = _vec3(p.get("pos", [0.0, 0.0, 0.0]))
			var sz: Vector3 = _vec3(p.get("size_m", [2.0, 1.5, 2.0]))
			var r: float = maxf(sz.x, sz.z) * 0.5 + 2.2
			_soft_exclusions.append({"x0": pos.x - r, "x1": pos.x + r, "z0": pos.z - r, "z1": pos.z + r, "y": pos.y})

	for n_raw: Variant in (plan.get("npc_stations", []) as Array):
		if n_raw is Dictionary:
			var pos: Vector3 = _vec3((n_raw as Dictionary).get("pos", [0.0, 0.0, 0.0]))
			_soft_exclusions.append({"x0": pos.x - 4.0, "x1": pos.x + 4.0, "z0": pos.z - 4.0, "z1": pos.z + 4.0, "y": pos.y})

	var spawns: Dictionary = plan.get("district_spawns", {}) as Dictionary
	for sk_raw: Variant in spawns.keys():
		var sd: Variant = spawns[sk_raw]
		if sd is Dictionary:
			var pos: Vector3 = _vec3((sd as Dictionary).get("pos", [0.0, 0.0, 0.0]))
			_soft_exclusions.append({"x0": pos.x - 5.5, "x1": pos.x + 5.5, "z0": pos.z - 5.5, "z1": pos.z + 5.5, "y": pos.y})

	# 4b. V5-08 Greyharbor Market Plaza reserved event ring (2.0-4.4m) & architectural bay yield rects
	if spawns.has("market_plaza") and spawns["market_plaza"] is Dictionary:
		var mp_anchor: Vector3 = _vec3((spawns["market_plaza"] as Dictionary).get("pos", [68.0, 12.0, -440.0]))
		var mp_plan: Dictionary = Expansion.compose_plaza_plan("market_plaza")
		var ev_ring: Dictionary = mp_plan.get("reserved_event_ring", {}) as Dictionary
		if not ev_ring.is_empty():
			var ev_off: Vector2 = ev_ring.get("center", Vector2.ZERO) as Vector2
			_plaza_reserved_rings.append({
				"district": "market_plaza",
				"world_center": Vector2(mp_anchor.x + ev_off.x, mp_anchor.z + ev_off.y),
				"inner_r": float(ev_ring.get("inner_r", 2.0)),
				"outer_r": float(ev_ring.get("outer_r", 4.4)),
				"y": mp_anchor.y,
			})
		for arc_raw: Variant in (mp_plan.get("frontage_arcs", []) as Array):
			if arc_raw is Dictionary:
				for bay_raw: Variant in ((arc_raw as Dictionary).get("bays", []) as Array):
					if bay_raw is Dictionary:
						var boff: Vector2 = (bay_raw as Dictionary).get("offset", Vector2.ZERO) as Vector2
						var bx: float = mp_anchor.x + boff.x
						var bz: float = mp_anchor.z + boff.y
						_plaza_legacy_yield_rects.append({
							"x0": bx - 7.5, "x1": bx + 7.5,
							"z0": bz - 7.5, "z1": bz + 7.5,
							"y": mp_anchor.y,
						})
		for clu_raw: Variant in (mp_plan.get("life_clusters", []) as Array):
			if clu_raw is Dictionary:
				for m_raw: Variant in ((clu_raw as Dictionary).get("members", []) as Array):
					if m_raw is Dictionary:
						var moff: Vector2 = (m_raw as Dictionary).get("offset", Vector2.ZERO) as Vector2
						var mx: float = mp_anchor.x + moff.x
						var mz: float = mp_anchor.z + moff.y
						_plaza_legacy_yield_rects.append({
							"x0": mx - 2.2, "x1": mx + 2.2,
							"z0": mz - 2.2, "z1": mz + 2.2,
							"y": mp_anchor.y,
						})

	var p_spawn: Vector3 = _vec3(plan.get("player_spawn", [-324.0, 34.0, -468.0]))
	_soft_exclusions.append({"x0": p_spawn.x - 5.5, "x1": p_spawn.x + 5.5, "z0": p_spawn.z - 5.5, "z1": p_spawn.z + 5.5, "y": p_spawn.y})

	var hf: Dictionary = plan.get("hydro_mill_focal", {}) as Dictionary
	if hf.has("anchor"):
		var ha: Vector3 = _vec3(hf["anchor"])
		_soft_exclusions.append({"x0": ha.x - 7.5, "x1": ha.x + 7.5, "z0": ha.z - 7.5, "z1": ha.z + 7.5, "y": ha.y})
	if hf.has("waterfall_source_pos"):
		var wf: Vector3 = _vec3(hf["waterfall_source_pos"])
		_soft_exclusions.append({"x0": wf.x - 6.0, "x1": wf.x + 6.0, "z0": wf.z - 6.0, "z1": wf.z + 6.0, "y": wf.y})
	if hf.has("canal_basin_bounds") and (hf["canal_basin_bounds"] is Dictionary):
		var cb: Dictionary = hf["canal_basin_bounds"] as Dictionary
		var cpos: Vector3 = _vec3(cb.get("position", [-336.0, 30.5, -544.0]))
		var csz: Vector3 = _vec3(cb.get("size", [18.0, 4.5, 48.0]))
		_soft_exclusions.append({
			"x0": cpos.x - 2.5,
			"x1": cpos.x + csz.x + 2.5,
			"z0": cpos.z - 2.5,
			"z1": cpos.z + csz.z + 2.5,
			"y": cpos.y + 3.5,
		})
	for ww_raw: Variant in (hf.get("waterwheel_anchors", []) as Array):
		if ww_raw is Dictionary:
			var wp: Vector3 = _vec3((ww_raw as Dictionary).get("pos", [0.0, 0.0, 0.0]))
			_soft_exclusions.append({"x0": wp.x - 6.0, "x1": wp.x + 6.0, "z0": wp.z - 6.0, "z1": wp.z + 6.0, "y": wp.y})

	# 5. Connector corridors (keep walkable ramp lanes & landing aprons clear!)
	for c_raw: Variant in connectors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var p_from: Vector3 = _vec3(c.get("from", [0.0, 0.0, 0.0]))
		var p_to: Vector3 = _vec3(c.get("to", [0.0, 0.0, -10.0]))
		var seg_xz: Vector2 = Vector2(p_to.x - p_from.x, p_to.z - p_from.z)
		var seg_len: float = seg_xz.length()
		if seg_len < 0.5:
			continue
		var dir: Vector2 = seg_xz / seg_len
		var perp: Vector2 = Vector2(-dir.y, dir.x)
		var hw: float = maxf(float(c.get("width_m", 10.0)) * 0.5 + 1.6, 4.5)
		_connector_corridors.append({
			"from_xz": Vector2(p_from.x, p_from.z),
			"dir": dir,
			"perp": perp,
			"len": seg_len,
			"half_width": hw,
			"y_min": minf(p_from.y, p_to.y) - 6.0,
			"y_max": maxf(p_from.y, p_to.y) + 6.0,
		})

	# 6. Extra building footprints (e.g. Hydro-Mill Slice Composer framing cottages)
	for eb: Dictionary in extra_building_exclusions:
		_building_exclusions.append(eb.duplicate(true))

	# 7. Seed spatial grid with already-placed curated slice props/trees so zero overlaps occur
	for op: Dictionary in extra_occupied_points:
		var opos: Vector3 = _vec3(op.get("pos", Vector3.ZERO))
		var orad: float = maxf(float(op.get("radius", 1.25)), 0.5)
		var ocx: int = int(floor(opos.x / SPATIAL_CELL_SIZE_M))
		var ocz: int = int(floor(opos.z / SPATIAL_CELL_SIZE_M))
		var okey: Vector2i = Vector2i(ocx, ocz)
		if not _spatial_grid.has(okey):
			_spatial_grid[okey] = []
		(_spatial_grid[okey] as Array).append({"pos": opos, "radius": orad})


# ============================================================================
# Urban Composition & Placement Layers
# ============================================================================

func _plan_connector_portals(
	connectors: Array,
	terraces: Array,
	rng: RandomNumberGenerator
) -> void:
	for c_raw: Variant in connectors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var p_from: Vector3 = _vec3(c.get("from", [0.0, 0.0, 0.0]))
		var p_to: Vector3 = _vec3(c.get("to", [0.0, 0.0, -10.0]))
		var width_m: float = maxf(float(c.get("width_m", 10.0)), 4.0)
		var seg_xz: Vector2 = Vector2(p_to.x - p_from.x, p_to.z - p_from.z)
		if seg_xz.length() < 1.0:
			continue
		var dir: Vector2 = seg_xz.normalized()
		var right: Vector2 = Vector2(-dir.y, dir.x)
		var yaw: float = atan2(dir.x, dir.y)

		for end_idx: int in range(2):
			var anchor: Vector3 = p_from if end_idx == 0 else p_to
			var inward_sgn: float = -1.0 if end_idx == 0 else 1.0
			var host_t: Dictionary = _find_terrace_at(anchor.x, anchor.z, anchor.y, terraces)
			if host_t.is_empty():
				continue
			var zone_id: String = str(host_t.get("zone_id", "Zone B"))
			var tid: String = str(host_t.get("id", ""))
			var top_y: float = float(host_t.get("top_y", anchor.y))
			var theme: Dictionary = _get_theme(zone_id)
			var lamps: Array = theme["lamps"] as Array
			var portals: Array = theme["portal_props"] as Array

			# Place paired portal lanterns & signposts just outside connector apron flanks
			var flank_off: float = width_m * 0.5 + 2.8
			var back_off: float = 3.2 * inward_sgn
			for side: float in [-1.0, 1.0]:
				var px: float = anchor.x + dir.x * back_off + right.x * (side * flank_off)
				var pz: float = anchor.z + dir.y * back_off + right.y * (side * flank_off)
				var eid: String = str(lamps[rng.randi() % lamps.size()])
				if side > 0.0 and end_idx == 0 and not portals.is_empty():
					eid = str(portals[rng.randi() % portals.size()])
				var mode: String = "interactive" if INTERACTIVE_PROP_SPECS.has(eid) else "multimesh"
				_try_place_prop(
					eid,
					zone_id,
					tid,
					"stair_portal",
					mode,
					Vector3(px, top_y, pz),
					yaw + (PI * 0.5 if side > 0.0 else -PI * 0.5),
					host_t,
					terraces,
					1.0
				)


func _plan_building_perimeter_vignettes(
	plan: Dictionary,
	terraces: Array,
	rng: RandomNumberGenerator
) -> void:
	# Place curated doorstep life around V1 district buildings (crates, casks, lanterns, tables, signposts)
	var bld_list: Array = plan.get("v1_buildings", []) as Array
	for b_raw: Variant in bld_list:
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var pos: Vector3 = _vec3(b.get("pos", [0.0, 0.0, 0.0]))
		var sz: Vector3 = _vec3(b.get("size_m", [12.0, 9.0, 10.0]))
		var rot_y: float = deg_to_rad(float(b.get("rot_y_deg", 0.0)))
		var role: String = str(b.get("role", ""))
		var host_t: Dictionary = _find_terrace_at(pos.x, pos.z, pos.y, terraces)
		if host_t.is_empty():
			continue
		var zone_id: String = str(host_t.get("zone_id", "Zone B"))
		var tid: String = str(host_t.get("id", ""))
		var top_y: float = float(host_t.get("top_y", pos.y))
		var theme: Dictionary = _get_theme(zone_id)
		var ext: Vector2 = _rotated_xz_half_extents(sz.x * 0.5, sz.z * 0.5, rot_y)

		var ring_x: float = ext.x + 3.8
		var ring_z: float = ext.y + 3.8
		var vignette_ids: Array[String] = _choose_building_vignette_ids(role, theme, rng)
		var offsets: Array[Vector2] = [
			Vector2(-ring_x * 0.55, ring_z),
			Vector2(ring_x * 0.55, ring_z),
			Vector2(ring_x, -ring_z * 0.35),
			Vector2(-ring_x, -ring_z * 0.35),
			Vector2(0.0, -ring_z),
		]
		for idx: int in range(mini(vignette_ids.size(), offsets.size())):
			var off: Vector2 = offsets[idx]
			var eid: String = vignette_ids[idx]
			var mode: String = "interactive" if INTERACTIVE_PROP_SPECS.has(eid) else "multimesh"
			_try_place_prop(
				eid,
				zone_id,
				tid,
				"building_vignette",
				mode,
				Vector3(pos.x + off.x, top_y, pos.z + off.y),
				rot_y + float(idx) * (PI * 0.5),
				host_t,
				terraces,
				1.0
			)


func _choose_building_vignette_ids(role: String, theme: Dictionary, rng: RandomNumberGenerator) -> Array[String]:
	var lamps: Array = theme["lamps"] as Array
	var clutter: Array = theme["clutter"] as Array
	var lamp_id: String = str(lamps[rng.randi() % lamps.size()])
	var clut_id: String = str(clutter[rng.randi() % clutter.size()])
	match role:
		"tavern":
			return [
				"c9_exh_tavern_tankard_signrack",
				"c10_urb_oak_ale_cask_stack",
				"c3_it_furn_ironbound_pine_feast_bench_table",
				lamp_id,
				"c10_urb_stoneslab_alley_bench",
			]
		"smithy":
			return [
				"c11_mch_twin_gear_bellows_forge",
				"c11_veh_dwarven_armored_orecart",
				"c8_str_firewood_stack_corner",
				"c10_urb_tinbucket_yoke_set",
				lamp_id,
			]
		"bakery":
			return [
				"c10_urb_vented_bread_hamper",
				"c10_urb_striped_market_awning",
				"c9_exh_wrought_shop_signpost",
				"c10_urb_burlap_grain_pallet",
				lamp_id,
			]
		"guild_hall", "civic":
			return [
				"c9_exh_grand_guild_bounty_board",
				"c8_str_guild_crest_pillar",
				"c9_exh_stepped_bloom_planter",
				"c9_exh_wrought_seaview_bench",
				lamp_id,
			]
		_:
			return [
				lamp_id,
				clut_id,
				"c10_urb_claypot_geranium_box",
				"c8_str_barrel_rain_gutter",
				"c10_urb_stoneslab_alley_bench",
			]


func _dress_single_terrace(
	t: Dictionary,
	all_terraces: Array,
	rng: RandomNumberGenerator
) -> void:
	var tid: String = str(t.get("id", ""))
	var zone_id: String = str(t.get("zone_id", "Zone B"))
	var x_min: float = float(t["x_min"])
	var x_max: float = float(t["x_max"])
	var z_min: float = float(t["z_min"])
	var z_max: float = float(t["z_max"])
	var top_y: float = float(t["top_y"])
	var span_x: float = x_max - x_min
	var span_z: float = z_max - z_min
	if span_x < 14.0 or span_z < 14.0:
		return

	var theme: Dictionary = _get_theme(zone_id)
	var mid_x: float = (x_min + x_max) * 0.5
	var mid_z: float = (z_min + z_max) * 0.5

	# Layer A: Waterfront Quays & Exposed Terrace Overlook Edges
	_dress_terrace_edges(t, all_terraces, theme, rng)

	# Layer B: Main Cross-Terrace Boulevards (replacing old 4-box fake lanterns & 2-box planters!)
	if zone_id != "Zone W":
		_dress_terrace_avenues(t, all_terraces, theme, rng)

	# Layer C: Central Plaza Framing, Fountains/Wells, Cafe Vignettes & Civic Anchors
	if span_x >= 60.0 and span_z >= 50.0 and zone_id != "Zone W":
		_dress_terrace_plaza_ring(t, all_terraces, theme, mid_x, mid_z, rng)

	# Layer D: District-Specific Urban Streets (Market Stalls, Harbor Cargo Yards, Guild Courtyards, Rampart Barricades, Citadel Colonades, Wilds Camp)
	_dress_district_blocks(t, all_terraces, theme, rng)


func _dress_terrace_edges(
	t: Dictionary,
	all_terraces: Array,
	theme: Dictionary,
	rng: RandomNumberGenerator
) -> void:
	var tid: String = str(t.get("id", ""))
	var zone_id: String = str(t.get("zone_id", ""))
	var x_min: float = float(t["x_min"])
	var x_max: float = float(t["x_max"])
	var z_min: float = float(t["z_min"])
	var z_max: float = float(t["z_max"])
	var top_y: float = float(t["top_y"])
	var mid_x: float = (x_min + x_max) * 0.5
	var mid_z: float = (z_min + z_max) * 0.5

	var lamps: Array = theme["lamps"] as Array
	var edge_props: Array = theme["edge_props"] as Array
	var benches: Array = theme["benches"] as Array

	var step_x: float = 22.0 if zone_id == "Zone A" else (26.0 if zone_id != "Zone W" else 44.0)
	# South & North edges
	for edge_sgn: float in [-1.0, 1.0]:
		var edge_z: float = (z_max - 2.8) if edge_sgn > 0.0 else (z_min + 2.8)
		var probe_z: float = (z_max + 2.5) if edge_sgn > 0.0 else (z_min - 2.5)
		var yaw: float = 0.0 if edge_sgn > 0.0 else PI
		var x_cur: float = x_min + 12.0
		var idx: int = 0
		while x_cur <= x_max - 12.0:
			if not _has_higher_or_equal_terrace_at(x_cur, probe_z, top_y, all_terraces):
				var eid: String = ""
				if idx % 3 == 0:
					eid = str(lamps[idx % lamps.size()])
				elif idx % 3 == 1:
					eid = str(edge_props[rng.randi() % edge_props.size()])
				else:
					eid = str(benches[idx % benches.size()])
				var mode: String = "interactive" if INTERACTIVE_PROP_SPECS.has(eid) else "multimesh"
				_try_place_prop(eid, zone_id, tid, "terrace_edge", mode, Vector3(x_cur, top_y, edge_z), yaw, t, all_terraces, 1.0)
				# Pair harbor bollards with coiled ropes or spyglass on quays
				if zone_id == "Zone A" and idx % 4 == 1:
					var side_eid: String = "pi_item_rope_coil" if idx % 8 == 1 else "c9_exh_brass_harbor_spyglass"
					var side_mode: String = "interactive" if INTERACTIVE_PROP_SPECS.has(side_eid) else "multimesh"
					_try_place_prop(side_eid, zone_id, tid, "quay_detail", side_mode, Vector3(x_cur + 2.2, top_y, edge_z), yaw, t, all_terraces, 1.0)
			x_cur += step_x
			idx += 1

	# West & East edges (especially Harbor wharves, Hydro-Mill canal overlooks, Acropolis cliffs)
	var step_z: float = 24.0 if zone_id in ["Zone A", "Zone C", "Zone F"] else 32.0
	if zone_id == "Zone W":
		step_z = 54.0
	for side_sgn: float in [-1.0, 1.0]:
		var edge_x: float = (x_max - 2.8) if side_sgn > 0.0 else (x_min + 2.8)
		var probe_x: float = (x_max + 2.5) if side_sgn > 0.0 else (x_min - 2.5)
		var yaw: float = (PI * 0.5) if side_sgn > 0.0 else (-PI * 0.5)
		var z_cur: float = z_min + 14.0
		var idx: int = 0
		while z_cur <= z_max - 14.0:
			if not _has_higher_or_equal_terrace_at(probe_x, z_cur, top_y, all_terraces):
				var eid: String = str(lamps[idx % lamps.size()]) if idx % 2 == 0 else str(edge_props[rng.randi() % edge_props.size()])
				var mode: String = "interactive" if INTERACTIVE_PROP_SPECS.has(eid) else "multimesh"
				_try_place_prop(eid, zone_id, tid, "terrace_edge", mode, Vector3(edge_x, top_y, z_cur), yaw, t, all_terraces, 1.0)
			z_cur += step_z
			idx += 1

	# Avoid unused warning on mid_x/mid_z
	if mid_x == INF and mid_z == INF:
		pass


func _dress_terrace_avenues(
	t: Dictionary,
	all_terraces: Array,
	theme: Dictionary,
	rng: RandomNumberGenerator
) -> void:
	var tid: String = str(t.get("id", ""))
	var zone_id: String = str(t.get("zone_id", ""))
	var x_min: float = float(t["x_min"])
	var x_max: float = float(t["x_max"])
	var z_min: float = float(t["z_min"])
	var z_max: float = float(t["z_max"])
	var top_y: float = float(t["top_y"])
	var span_x: float = x_max - x_min
	var span_z: float = z_max - z_min
	var mid_x: float = (x_min + x_max) * 0.5
	var mid_z: float = (z_min + z_max) * 0.5

	var lamps: Array = theme["lamps"] as Array
	var planters: Array = theme["planters"] as Array
	var benches: Array = theme["benches"] as Array
	var clutter: Array = theme["clutter"] as Array

	var verge_cfg: Dictionary = FloraPolicy.road_verge_config()
	var u_band: Array = verge_cfg.get("urban_shoulder_band_m", [1.2, 6.5]) as Array
	var u_space: Array = verge_cfg.get("urban_prop_spacing_m", [5.5, 11.0]) as Array
	var min_clusters: int = maxi(int(verge_cfg.get("min_verge_clusters_per_100m", 8)), 1)
	var hedge_ratio: float = clampf(float(verge_cfg.get("hedgerow_and_low_wall_ratio", 0.55)), 0.0, 1.0)
	var band_min: float = float(u_band[0]) if u_band.size() >= 1 else 1.2
	var band_max: float = float(u_band[1]) if u_band.size() >= 2 else 6.5
	var space_max: float = float(u_space[1]) if u_space.size() >= 2 else 11.0
	var curb_step_m: float = clampf(minf(space_max, 100.0 / float(min_clusters)), 6.5, 12.5)
	var curb_inner_m: float = 5.6 + band_min
	var curb_outer_m: float = 5.6 + clampf(band_min + (band_max - band_min) * 0.62, 3.2, band_max)

	# East-West central avenue curbside lanterns, planters, bollards, benches & outer verge clusters
	if span_x >= 56.0 and span_z >= 44.0:
		var step_ew: float = curb_step_m if span_x <= 420.0 else minf(curb_step_m * 1.25, 14.0)
		var ax: float = x_min + 12.0
		var idx: int = 0
		while ax <= x_max - 12.0:
			for side: float in [-1.0, 1.0]:
				var az: float = mid_z + side * curb_inner_m
				var yaw: float = 0.0 if side < 0.0 else PI
				var slot: int = (idx + (0 if side < 0.0 else 2)) % 4
				var eid: String = ""
				if slot == 0:
					eid = str(lamps[idx % lamps.size()])
				elif slot == 1:
					eid = str(planters[idx % planters.size()])
				elif slot == 2:
					eid = str(benches[idx % benches.size()])
				else:
					eid = str(clutter[rng.randi() % clutter.size()])
				var mode: String = "interactive" if INTERACTIVE_PROP_SPECS.has(eid) else "multimesh"
				_try_place_prop(eid, zone_id, tid, "avenue_curb", mode, Vector3(ax, top_y, az), yaw, t, all_terraces, 1.0)
				# Wide urban shoulder band: pair outer curb planters/hedges, crates/barrels, or benches
				if span_z >= 56.0:
					var outer_z: float = mid_z + side * curb_outer_m
					var outer_eid: String = str(planters[(idx + 1) % planters.size()]) if (float((idx * 7 + (1 if side > 0.0 else 3)) % 10) / 10.0 < hedge_ratio) else str(clutter[(idx + 2) % clutter.size()])
					_try_place_prop(outer_eid, zone_id, tid, "urban_verge_shoulder", "multimesh", Vector3(ax + 1.8 * side, top_y, outer_z), yaw, t, all_terraces, 1.0)
				# Flush iron storm drainage grate on curb gutter every second bay
				if idx % 2 == 0 and side > 0.0:
					_try_place_prop(
						"c10_urb_irongrate_storm_drain",
						zone_id,
						tid,
						"storm_drain",
						"multimesh",
						Vector3(ax + 4.2, top_y, mid_z + 5.2),
						0.0,
						t,
						all_terraces,
						1.0
					)
			ax += step_ew
			idx += 1

	# North-South cross-avenue curbs & wide verge shoulders
	if span_z >= 70.0 and span_x >= 56.0:
		var step_ns: float = curb_step_m if span_z <= 260.0 else minf(curb_step_m * 1.25, 14.0)
		var az: float = z_min + 12.0
		var idx: int = 0
		while az <= z_max - 12.0:
			if absf(az - mid_z) > 10.0:
				for side: float in [-1.0, 1.0]:
					var ax: float = mid_x + side * curb_inner_m
					var yaw: float = (PI * 0.5) if side < 0.0 else (-PI * 0.5)
					var eid: String = str(lamps[idx % lamps.size()]) if ((idx + (0 if side < 0.0 else 1)) % 2 == 0) else str(planters[idx % planters.size()])
					_try_place_prop(eid, zone_id, tid, "avenue_curb", "multimesh", Vector3(ax, top_y, az), yaw, t, all_terraces, 1.0)
					if span_x >= 68.0 and idx % 2 == 1:
						var outer_x: float = mid_x + side * curb_outer_m
						var outer_eid: String = str(benches[idx % benches.size()]) if (idx % 4 == 1) else str(clutter[idx % clutter.size()])
						_try_place_prop(outer_eid, zone_id, tid, "urban_verge_shoulder", "multimesh", Vector3(outer_x, top_y, az + 1.5 * side), yaw, t, all_terraces, 1.0)
			az += step_ns
			idx += 1


func _dress_terrace_plaza_ring(
	t: Dictionary,
	all_terraces: Array,
	theme: Dictionary,
	mid_x: float,
	mid_z: float,
	rng: RandomNumberGenerator
) -> void:
	var tid: String = str(t.get("id", ""))
	var zone_id: String = str(t.get("zone_id", ""))
	var span_x: float = float(t["x_max"]) - float(t["x_min"])
	var span_z: float = float(t["z_max"]) - float(t["z_min"])
	var top_y: float = float(t["top_y"])

	var plaza_hx: float = minf(span_x * 0.22, 36.0)
	var plaza_hz: float = minf(span_z * 0.22, 28.0)
	var civic: Array = theme["interactive_civic"] as Array
	var planters: Array = theme["planters"] as Array
	var lamps: Array = theme["lamps"] as Array

	# 4 plaza corners -> planters + lamps + benches
	var corners: Array[Vector2] = [
		Vector2(-plaza_hx, -plaza_hz),
		Vector2(plaza_hx, -plaza_hz),
		Vector2(plaza_hx, plaza_hz),
		Vector2(-plaza_hx, plaza_hz),
	]
	for c_idx: int in range(corners.size()):
		var c: Vector2 = corners[c_idx]
		var cx: float = mid_x + c.x
		var cz: float = mid_z + c.y
		var yaw: float = atan2(-c.x, -c.y)
		_try_place_prop(str(lamps[c_idx % lamps.size()]), zone_id, tid, "plaza_corner", "multimesh", Vector3(cx, top_y, cz), yaw, t, all_terraces, 1.0)
		var inset_x: float = mid_x + c.x * 0.78
		var inset_z: float = mid_z + c.y * 0.78
		_try_place_prop(str(planters[c_idx % planters.size()]), zone_id, tid, "plaza_planter", "multimesh", Vector3(inset_x, top_y, inset_z), yaw, t, all_terraces, 1.0)

	# 4 plaza cardinal focal points -> interactive fountains, wells, noticeboards, sundials, cafe tables
	var cardinals: Array[Vector2] = [
		Vector2(0.0, -plaza_hz * 0.62),
		Vector2(plaza_hx * 0.62, 0.0),
		Vector2(0.0, plaza_hz * 0.62),
		Vector2(-plaza_hx * 0.62, 0.0),
	]
	for k_idx: int in range(cardinals.size()):
		var card: Vector2 = cardinals[k_idx]
		var eid: String = str(civic[(k_idx + rng.randi()) % civic.size()])
		var mode: String = "interactive" if INTERACTIVE_PROP_SPECS.has(eid) else "multimesh"
		_try_place_prop(
			eid,
			zone_id,
			tid,
			"plaza_focal",
			mode,
			Vector3(mid_x + card.x, top_y, mid_z + card.y),
			float(k_idx) * (PI * 0.5),
			t,
			all_terraces,
			1.0
		)


func _dress_district_blocks(
	t: Dictionary,
	all_terraces: Array,
	theme: Dictionary,
	rng: RandomNumberGenerator
) -> void:
	var tid: String = str(t.get("id", ""))
	var zone_id: String = str(t.get("zone_id", ""))
	var x_min: float = float(t["x_min"])
	var x_max: float = float(t["x_max"])
	var z_min: float = float(t["z_min"])
	var z_max: float = float(t["z_max"])
	var top_y: float = float(t["top_y"])
	var span_x: float = x_max - x_min
	var span_z: float = z_max - z_min

	var stalls: Array = theme["interactive_stalls"] as Array
	var carts: Array = theme["interactive_carts"] as Array
	var civic: Array = theme["interactive_civic"] as Array
	var clutter: Array = theme["clutter"] as Array
	var lamps: Array = theme["lamps"] as Array
	var benches: Array = theme["benches"] as Array
	var planters: Array = theme["planters"] as Array

	# Adaptive district grid density: denser in Market/Guild/Harbor/Hydro-Mill/Acropolis, lighter in Wilds
	var cell_x: float = 34.0
	var cell_z: float = 30.0
	match zone_id:
		"Zone B":
			cell_x = 34.0
			cell_z = 30.0
		"Zone A":
			cell_x = 36.0
			cell_z = 30.0
		"Zone C":
			cell_x = 26.0
			cell_z = 26.0
		"Zone D":
			cell_x = 36.0
			cell_z = 32.0
		"Zone E":
			cell_x = 36.0
			cell_z = 32.0
		"Zone F":
			cell_x = 28.0
			cell_z = 26.0
		"Zone W":
			cell_x = 68.0
			cell_z = 64.0

	var x_cur: float = x_min + minf(18.0, span_x * 0.25)
	var col_i: int = 0
	while x_cur <= x_max - 14.0:
		var z_cur: float = z_min + minf(16.0, span_z * 0.25)
		var row_i: int = 0
		while z_cur <= z_max - 14.0:
			var jitter_x: float = rng.randf_range(-3.2, 3.2)
			var jitter_z: float = rng.randf_range(-3.2, 3.2)
			var px: float = x_cur + jitter_x
			var pz: float = z_cur + jitter_z
			var yaw: float = float((col_i + row_i) % 4) * (PI * 0.5)
			var pattern: int = (col_i * 7 + row_i * 11) % 10

			if pattern == 0 and not stalls.is_empty():
				# Interactive stall / vendor booth + accompanying clutter crates beside it!
				var stall_id: String = str(stalls[(col_i + row_i) % stalls.size()])
				var placed_stall: bool = _try_place_prop(stall_id, zone_id, tid, "market_stall", "interactive", Vector3(px, top_y, pz), yaw, t, all_terraces, 1.0)
				if placed_stall:
					var crate_id: String = str(clutter[rng.randi() % clutter.size()])
					_try_place_prop(crate_id, zone_id, tid, "stall_clutter", "multimesh", Vector3(px + 2.6, top_y, pz + 1.4), yaw + 0.35, t, all_terraces, 1.0)
					var lamp_id: String = str(lamps[rng.randi() % lamps.size()])
					_try_place_prop(lamp_id, zone_id, tid, "stall_lamp", "multimesh", Vector3(px - 2.6, top_y, pz - 1.2), yaw, t, all_terraces, 1.0)
			elif pattern == 1 and not carts.is_empty():
				# Merchant cart / wagon + cargo crates
				var cart_id: String = str(carts[(col_i + row_i) % carts.size()])
				var placed_cart: bool = _try_place_prop(cart_id, zone_id, tid, "merchant_cart", "interactive", Vector3(px, top_y, pz), yaw + rng.randf_range(-0.3, 0.3), t, all_terraces, 1.0)
				if placed_cart:
					var cargo_id: String = str(clutter[rng.randi() % clutter.size()])
					_try_place_prop(cargo_id, zone_id, tid, "cart_cargo", "multimesh", Vector3(px + 2.4, top_y, pz - 1.5), yaw, t, all_terraces, 1.0)
			elif pattern == 2 and not civic.is_empty():
				# Civic centerpiece (well, basin, cafe table, bounty board, sundial, signpost) + bench
				var civ_id: String = str(civic[(col_i * 3 + row_i) % civic.size()])
				var civ_mode: String = "interactive" if INTERACTIVE_PROP_SPECS.has(civ_id) else "multimesh"
				if _try_place_prop(civ_id, zone_id, tid, "civic_vignette", civ_mode, Vector3(px, top_y, pz), yaw, t, all_terraces, 1.0):
					var bench_id: String = str(benches[rng.randi() % benches.size()])
					_try_place_prop(bench_id, zone_id, tid, "plaza_bench", "multimesh", Vector3(px - 2.5, top_y, pz + 2.0), yaw + PI * 0.5, t, all_terraces, 1.0)
			elif pattern in [3, 4, 5]:
				# Urban street cluster: lamp + crate/barrel/banner/rack or planter pair
				var main_clut: String = str(clutter[(col_i + row_i * 3) % clutter.size()])
				_try_place_prop(main_clut, zone_id, tid, "street_clutter", "multimesh", Vector3(px, top_y, pz), yaw, t, all_terraces, 1.0)
				if pattern == 4:
					var sec_clut: String = str(clutter[(col_i * 2 + row_i + 1) % clutter.size()])
					_try_place_prop(sec_clut, zone_id, tid, "street_clutter", "multimesh", Vector3(px + 2.1, top_y, pz + 1.1), yaw + 0.5, t, all_terraces, 1.0)
			elif pattern in [6, 7]:
				# Street planter + bench resting nook
				var pl_id: String = str(planters[(col_i + row_i) % planters.size()])
				_try_place_prop(pl_id, zone_id, tid, "street_planter", "multimesh", Vector3(px, top_y, pz), yaw, t, all_terraces, 1.0)
				if pattern == 7:
					var bn_id: String = str(benches[(col_i + row_i) % benches.size()])
					_try_place_prop(bn_id, zone_id, tid, "street_bench", "multimesh", Vector3(px + 2.3, top_y, pz), yaw, t, all_terraces, 1.0)
			elif pattern == 8:
				# Street lamppost / brazier
				var lp_id: String = str(lamps[(col_i + row_i) % lamps.size()])
				_try_place_prop(lp_id, zone_id, tid, "street_lamp", "multimesh", Vector3(px, top_y, pz), yaw, t, all_terraces, 1.0)
			else:
				# Secondary market stall in Zone B/D, barricade/banner in Zone E/F, cargo/mooring in Zone A/C
				if zone_id in ["Zone B", "Zone D"] and not stalls.is_empty():
					var s2: String = str(stalls[(col_i * 5 + row_i) % stalls.size()])
					_try_place_prop(s2, zone_id, tid, "market_stall", "interactive", Vector3(px, top_y, pz), yaw, t, all_terraces, 1.0)
				else:
					var edge_id: String = str((theme["edge_props"] as Array)[(col_i + row_i) % (theme["edge_props"] as Array).size()])
					_try_place_prop(edge_id, zone_id, tid, "district_accent", "multimesh", Vector3(px, top_y, pz), yaw, t, all_terraces, 1.0)

			z_cur += cell_z
			row_i += 1
		x_cur += cell_x
		col_i += 1


# ============================================================================
# Collision-Free Candidate Validation & Spatial Hash
# ============================================================================

func _plan_round5_city(plan: Dictionary, terraces: Array, hydrator: SeedAssetHydrator) -> Dictionary:
	var stats := {"placed": 0, "rejected": 0, "rejected_slots": [], "missing": [], "by_district": {}}
	var hosts := {}
	for terrace: Dictionary in terraces:
		# A relief cut can leave several disjoint pieces with new collision IDs.
		var source: String = terrace.get("source_terrace_id", terrace.id)
		if not hosts.has(source):
			hosts[source] = []
		hosts[source].append(terrace)
	var spawns: Dictionary = plan.get("district_spawns", {})
	var districts: Dictionary = Round5City.Layout.data.districts
	for original: String in districts:
		var district := original
		var spec: Dictionary = districts[district]
		var assets: Dictionary = spec.assets
		if not hosts.has(spec.terrace) and spec.has("whenTerraceRemoved"):
			# Composition v6 replaces the guild deck and removes its collision.
			# Use the artisan storefronts on the market deck in that layout.
			district = spec.whenTerraceRemoved.district
			assets = spec.whenTerraceRemoved.assets
			spec = districts[district]
		if not spawns.has(district) or not hosts.has(spec.terrace):
			for eid: String in assets:
				for slot: Array in assets[eid]:
					stats.rejected += 1
					stats.rejected_slots.append({"district": district, "id": eid, "offset": slot, "reason": "missing_host"})
			continue
		var spawn := _vec3(spawns[district].pos)
		var placed := 0
		for eid: String in assets:
			if not _catalog_glb_exists(eid) or not FileAccess.file_exists("res://assets/catalog/%s.meta.json" % eid):
				stats.missing.append(eid)
				continue
			var proto := _get_or_extract_glb_prototype(hydrator, eid, true)
			if proto.hydrated_from != "catalog" or proto.parts.is_empty():
				stats.missing.append(eid)
				continue
			var bounds: AABB = proto.bounds
			var reach := bounds.position.abs().max(bounds.end.abs())
			var radius := Vector2(reach.x, reach.z).length()
			for slot: Array in assets[eid]:
				if stats.placed >= Round5City.MAX_PLACEMENTS:
					return stats
				var point := Vector3(spawn.x + slot[0], spawn.y, spawn.z + slot[1])
				var host := _find_terrace_at(point.x, point.z, spawn.y, hosts[spec.terrace])
				point.y = host.get("top_y", spawn.y)
				if host.is_empty() or not Round5City.clears_paths(point, radius, spawn, plan.get("ceremonial_spine_waypoints", [])) \
						or not _try_place_prop(eid, host.zone_id, host.id, "round5_%s" % district,
							"multimesh", point, deg_to_rad(slot[2]), host, terraces, 1.0, radius):
					stats.rejected += 1
					stats.rejected_slots.append({"district": district, "id": eid, "offset": slot})
					continue
				_placed_props.back()["round5_district"] = district
				# Also reserve the full footprint in the subsequent Rust pass and
				# outside the one-cell lookup radius of the street clutter grid.
				var r := radius + (1.5 if proto.is_building else 0.35)
				_soft_exclusions.append({"x0": point.x - r, "x1": point.x + r,
					"z0": point.z - r, "z1": point.z + r, "y": point.y})
				placed += 1
				stats.placed += 1
		stats.by_district[district] = stats.by_district.get(district, 0) + placed
	return stats


func _plan_expansion(plan: Dictionary, terraces: Array, hydrator: SeedAssetHydrator) -> Dictionary:
	_plaza_legacy_yield_rects.clear()
	var expansion := Expansion.new(hydrator)
	var stats := {
		"placed": 0,
		"rejected": 0,
		"by_district": {},
		"rejected_by_reason": {},
		"slots": [],
		"plaza_materialization": {},
	}
	var anchors := Expansion.anchors(plan)
	var seed_value := int(plan.get("world_seed", preload("res://data/world_atlas_v1.json").data.freeport_survey_seed))
	var stream := get_parent()
	var ground := Callable(stream, "get_ground_height_at") if stream != null and stream.has_method("get_ground_height_at") else Callable()
	if _plaza_root == null:
		_plaza_root = Node3D.new()
		_plaza_root.name = "PlazaMaterialization"
		add_child(_plaza_root)
	_plaza_materialization.clear()
	for district: String in anchors:
		var anchor := _vec3(anchors[district])
		stats.by_district[district] = 0
		var plaza_plan: Dictionary = Expansion.compose_plaza_plan(district)
		for slot: Dictionary in plaza_plan.get("slots", []):
			if stats.by_district[district] >= Expansion.BUDGETS[district]:
				break
			var point := anchor + Vector3(slot.offset.x, 0, slot.offset.y)
			var host := _find_terrace_at(point.x, point.z, anchor.y, terraces)
			if host.is_empty() or absf(host.top_y - anchor.y) > Expansion.MAX_GAP_M:
				_reject_slot(stats, "missing_deck")
				continue
			var item := expansion.select(district, slot.id, slot.kind_index, seed_value)
			if item.is_empty():
				_reject_slot(stats, "no_eligible_asset")
				continue
			var proto := _get_or_extract_glb_prototype(hydrator, item.entry, true)
			if proto.hydrated_from != "catalog" or proto.parts.is_empty() or proto.is_building:
				_reject_slot(stats, "missing_geometry")
				continue
			var bounds: AABB = proto.bounds
			var reach := bounds.position.abs().max(bounds.end.abs())
			var radius := maxf(item.radius, Vector2(reach.x, reach.z).length())
			point.y = host.top_y
			if not Round5City.clears_paths(point, radius, anchor, plan.get("ceremonial_spine_waypoints", [])) \
					or not Expansion.clears_doors(point, radius, _building_exclusions):
				_reject_slot(stats, "approach")
				continue
			var gap := _deck_gap(point, radius, host, ground)
			if not is_finite(gap) or gap > Expansion.MAX_GAP_M:
				_reject_slot(stats, "missing_support")
				continue
			if not _try_place_prop(item.entry, host.zone_id, host.id, item.role, "multimesh",
					point, slot.yaw, host, terraces, 1.0, radius):
				_reject_slot(stats, "occupied")
				continue
			var rec: Dictionary = _placed_props.back()
			rec.id = slot.id
			rec.round6_slot = slot.id
			rec.round6_district = district
			rec.mount_lift = -bounds.position.y
			# Forward the measured footprint into the subsequent Rust solve.
			var reserve := radius + 0.5
			_soft_exclusions.append({"x0": point.x - reserve, "x1": point.x + reserve,
				"z0": point.z - reserve, "z1": point.z + reserve, "y": point.y})
			stats.slots.append({"slot_id": slot.id, "entry_id": item.entry, "pos": point, "radius": radius,
				"district": district, "zone": Expansion.PROFILES[district][0], "support_gap_m": gap})
			stats.placed += 1
			stats.by_district[district] += 1
		# V5-08: Materialize ALL planned frontage_arcs, concentric paving_rings, and functional life_clusters
		if district == "market_plaza" and not (plaza_plan.get("life_clusters", []) as Array).is_empty():
			var mat_report: Dictionary = PlazaRuntime.materialize_plaza_for_district(
				self,
				district,
				plaza_plan,
				anchor,
				plan,
				terraces,
				hydrator,
				ground,
				_plaza_root,
				_collision_body
			)
			_plaza_materialization[district] = mat_report
			stats.plaza_materialization[district] = mat_report
	return stats


static func _reject_slot(stats: Dictionary, reason: String) -> void:
	stats.rejected += 1
	stats.rejected_by_reason[reason] = stats.rejected_by_reason.get(reason, 0) + 1


## The active, cut Jolt deck must contain the whole footprint. Also check the
## stream's live sampler where the relief and retained decks meet.
static func _deck_gap(point: Vector3, radius: float, host: Dictionary, ground: Callable) -> float:
	if point.x - radius <= host.x_min or point.x + radius >= host.x_max \
			or point.z - radius <= host.z_min or point.z + radius >= host.z_max:
		return INF
	var gap := absf(point.y - host.top_y)
	if ground.is_valid():
		for x: float in [-radius, 0.0, radius]:
			for z: float in [-radius, 0.0, radius]:
				var y: float = ground.call(Vector2(point.x + x, point.z + z))
				if not is_finite(y):
					return INF
				gap = maxf(gap, absf(y - point.y))
	return gap


func _estimate_prop_radius(entry_id: String, mode: String) -> float:
	if mode == "interactive":
		if entry_id.contains("wagon") or entry_id.contains("stall") or entry_id.contains("awning") or entry_id.contains("canopy") or entry_id.contains("arch") or entry_id.contains("fountain") or entry_id.contains("jib_hoist"):
			return 2.1
		if entry_id.contains("cart") or entry_id.contains("table") or entry_id.contains("well") or entry_id.contains("basin") or entry_id.contains("forge") or entry_id.contains("trough") or entry_id.contains("board"):
			return 1.5
		return 1.15
	if entry_id == "c10_urb_irongrate_storm_drain":
		return 0.55
	if entry_id.contains("bench") or entry_id.contains("planter") or entry_id.contains("crate") or entry_id.contains("cask") or entry_id.contains("pallet") or entry_id.contains("fence") or entry_id.contains("rail") or entry_id.contains("brazier") or entry_id.contains("rack"):
		return 1.1
	return 0.78


func _try_place_prop(
	entry_id: String,
	zone_id: String,
	terrace_id: String,
	role: String,
	mode: String,
	pos: Vector3,
	rot_y: float,
	host_terrace: Dictionary,
	all_terraces: Array,
	scale_f: float = 1.0,
	measured_radius: float = 0.0
) -> bool:
	var radius: float = (measured_radius if measured_radius > 0.0 else _estimate_prop_radius(entry_id, mode)) * scale_f
	var margin: float = radius + 0.85

	# 1. Strictly inside host terrace playable footprint
	if (
		pos.x < float(host_terrace["x_min"]) + margin
		or pos.x > float(host_terrace["x_max"]) - margin
		or pos.z < float(host_terrace["z_min"]) + margin
		or pos.z > float(host_terrace["z_max"]) - margin
	):
		return false

	# 1b. v0.5 hard gate: skip any legacy terrace prop falling inside cut-out old flat slabs,
	#     protected volumes, or open under-bridge/archway clearances
	if _relief_v5_active:
		if _v5_point_in_cut_polygons(pos.x, pos.z, radius + 0.35):
			_v5_skipped_cut_props += 1
			return false
		if _v5_point_in_protected_volumes(pos, radius):
			return false
		if _v5_point_in_underpass_clearances(pos, radius):
			return false

	# 2. Must NOT be buried under an overlapping higher terrace (e.g. East Bastion Pad over Seawall Apron)
	if _has_strictly_higher_terrace_at(pos.x, pos.z, pos.y, all_terraces):
		return false
	if measured_radius > 0.0:
		if _relief_v5_active and _v5_point_on_any_street_carriageway(pos, radius):
			return false
		for slab: Dictionary in all_terraces:
			if slab.top_y > pos.y + 0.05 and pos.x + radius >= slab.x_min and pos.x - radius <= slab.x_max \
					and pos.z + radius >= slab.z_min and pos.z - radius <= slab.z_max:
				return false

	# 3. Strict zero overlap with ALL building footprints (L01..L20, MC-01..MC-20, V1 buildings)
	for br: Dictionary in _building_exclusions:
		if absf(pos.y - float(br["y"])) > HEIGHT_OVERLAP_TOLERANCE_M:
			continue
		if (
			pos.x >= float(br["x0"]) - radius
			and pos.x <= float(br["x1"]) + radius
			and pos.z >= float(br["z0"]) - radius
			and pos.z <= float(br["z1"]) + radius
		):
			return false

	# 4. Strict clearance from NPCs, spawns, hydro focal, canal & existing hero props
	for sr: Dictionary in _soft_exclusions:
		if absf(pos.y - float(sr["y"])) > HEIGHT_OVERLAP_TOLERANCE_M:
			continue
		if (
			pos.x >= float(sr["x0"]) - radius
			and pos.x <= float(sr["x1"]) + radius
			and pos.z >= float(sr["z0"]) - radius
			and pos.z <= float(sr["z1"]) + radius
		):
			return false

	# 5. Strict clearance from connector ramps & stairs corridors
	for cor: Dictionary in _connector_corridors:
		if pos.y < float(cor["y_min"]) or pos.y > float(cor["y_max"]):
			continue
		var rel: Vector2 = Vector2(pos.x, pos.z) - (cor["from_xz"] as Vector2)
		var along: float = rel.dot(cor["dir"] as Vector2)
		var across: float = absf(rel.dot(cor["perp"] as Vector2))
		if along >= -3.8 - radius and along <= float(cor["len"]) + 3.8 + radius and across <= float(cor["half_width"]) + radius:
			return false

	# 5b. Protect Hydro-Mill vertical-slice sightline corridors from tall blocking props
	if (
		pos.x >= HYDROMILL_SLICE_X_MIN
		and pos.x <= HYDROMILL_SLICE_X_MAX
		and pos.z >= HYDROMILL_SLICE_Z_MIN
		and pos.z <= HYDROMILL_SLICE_Z_MAX
		and absf(pos.y - 34.0) <= 3.0
	):
		if SeedHydromillSliceComposer.point_in_protected_sightline(pos.x, pos.z, radius * 0.5):
			return false

	# 5c. V5-08: Protect plaza reserved_event_ring (2.0-4.4m) & architectural bay yield rects
	var is_round5_authored: bool = role.begins_with("round5_")
	for ring_rec: Dictionary in _plaza_reserved_rings:
		if absf(pos.y - float(ring_rec.get("y", 0.0))) > 4.0:
			continue
		var check_r: float = 0.08 if is_round5_authored else radius
		if PlazaRuntime.intrudes_reserved_event_ring(Vector2(pos.x, pos.z), check_r, ring_rec):
			return false
	if not is_round5_authored:
		for yr: Dictionary in _plaza_legacy_yield_rects:
			if absf(pos.y - float(yr.get("y", 0.0))) > 4.0:
				continue
			if (
				pos.x >= float(yr["x0"]) - radius
				and pos.x <= float(yr["x1"]) + radius
				and pos.z >= float(yr["z0"]) - radius
				and pos.z <= float(yr["z1"]) + radius
			):
				return false

	# 6. Spatial hash prop-to-prop anti-overlap
	var cx: int = int(floor(pos.x / SPATIAL_CELL_SIZE_M))
	var cz: int = int(floor(pos.z / SPATIAL_CELL_SIZE_M))
	var span := 1 if measured_radius <= 0.0 else ceili(radius / SPATIAL_CELL_SIZE_M) + 1
	for dx: int in range(-span, span + 1):
		for dz: int in range(-span, span + 1):
			var key: Vector2i = Vector2i(cx + dx, cz + dz)
			if not _spatial_grid.has(key):
				continue
			var bucket: Array = _spatial_grid[key] as Array
			for other_raw: Variant in bucket:
				var other: Dictionary = other_raw as Dictionary
				var opos: Vector3 = other["pos"] as Vector3
				if absf(pos.y - opos.y) > 4.0:
					continue
				var min_d: float = radius + float(other["radius"]) + 0.35
				var ddx: float = pos.x - opos.x
				var ddz: float = pos.z - opos.z
				if ddx * ddx + ddz * ddz < min_d * min_d:
					return false

	# Commit placement
	var prop_idx: int = _placed_props.size()
	var prop_id: String = "sd_%s_%04d_%s" % [zone_id.replace(" ", "").to_lower(), prop_idx, _sanitize_name(entry_id).left(24)]
	var rec: Dictionary = {
		"id": prop_id,
		"entry_id": entry_id,
		"zone_id": zone_id,
		"terrace_id": terrace_id,
		"role": role,
		"mode": mode,
		"pos": pos,
		"rot_y": rot_y,
		"scale": scale_f,
		"footprint_radius": radius,
		"hydrated_from": "pending",
	}
	_placed_props.append(rec)
	_district_counts[zone_id] = int(_district_counts.get(zone_id, 0)) + 1
	_unique_entry_ids[entry_id] = int(_unique_entry_ids.get(entry_id, 0)) + 1
	if (
		pos.x >= HYDROMILL_SLICE_X_MIN
		and pos.x <= HYDROMILL_SLICE_X_MAX
		and pos.z >= HYDROMILL_SLICE_Z_MIN
		and pos.z <= HYDROMILL_SLICE_Z_MAX
		and absf(pos.y - 34.0) <= 6.0
	):
		_hydromill_slice_prop_count += 1
	if _available_catalog_trees.has(entry_id):
		_placed_catalog_trees_count += 1

	var cell_key: Vector2i = Vector2i(cx, cz)
	if not _spatial_grid.has(cell_key):
		_spatial_grid[cell_key] = []
	(_spatial_grid[cell_key] as Array).append({"pos": pos, "radius": radius})
	return true


# ============================================================================
# Real Baked .glb Mesh Extraction for MultiMeshInstance3D (0 Orphan Leaks)
# ============================================================================

func _peek_entry_bounds(hydrator: SeedAssetHydrator, entry_id: String) -> AABB:
	var proto: Dictionary = _get_or_extract_glb_prototype(hydrator, entry_id)
	return proto.get("bounds", AABB(Vector3(-0.6, 0.0, -0.6), Vector3(1.2, 1.4, 1.2))) as AABB


func _register_fixture_batch(pool: Fixtures.Pool, owner: Node3D, entry_id: String,
		records: Array, sockets: Array[Dictionary], ground_lift: float, fixture_transform: Transform3D) -> void:
	if sockets.is_empty():
		return
	var block_to_owner := owner.transform.affine_inverse()
	for rec: Dictionary in records:
		var pos: Vector3 = rec["pos"]
		var scale_f := float(rec.get("scale", 1.0))
		var basis := Basis(Vector3.UP, float(rec["rot_y"])).scaled(Vector3.ONE * scale_f)
		var xform := Transform3D(basis, pos + Vector3.UP * float(rec.get("mount_lift", ground_lift)))
		pool.register_fixture(owner, entry_id, str(rec["id"]), block_to_owner * xform * fixture_transform, sockets, "city")


func _get_or_extract_glb_prototype(hydrator: SeedAssetHydrator, entry_id: String, strict: bool = false) -> Dictionary:
	if _prototype_cache.has(entry_id):
		return _prototype_cache[entry_id] as Dictionary

	var hres: Dictionary = hydrator.hydrate_asset(
		entry_id,
		null,
		Transform3D.IDENTITY,
		{"collision": false, "node_name": "Proto_%s" % entry_id,
			"allow_registry_fallback": not strict, "forbid_temp_fallback": strict}
	)
	var src: String = str(hres.get("hydrated_from", "fallback"))
	var bounds: AABB = hres.get("bounds", AABB()) as AABB
	var parts: Array = []
	var lod1_parts: Array = []
	var lod2_parts: Array = []
	var lod0_tris: int = 0
	var fixture_transform := Transform3D.IDENTITY
	var root_node: Node3D = hres.get("node", null) as Node3D
	if root_node != null:
		var visual := root_node.get_child(0) as Node3D if root_node.get_child_count() > 0 else null
		if visual != null:
			fixture_transform = visual.transform
		_collect_visible_mesh_parts(root_node, Transform3D.IDENTITY, parts)
		if _relief_v5_active:
			lod0_tris = _count_parts_tris(parts)
			_extract_lod_tier_parts(root_node, 1, lod1_parts)
			_extract_lod_tier_parts(root_node, 2, lod2_parts)
		if bounds.size.length_squared() < 1e-5:
			bounds = _compute_parts_aabb(parts)
		root_node.free()

	if bounds.size.length_squared() < 1e-5:
		bounds = AABB(Vector3(-0.5, 0.0, -0.5), Vector3(1.0, 1.0, 1.0))

	var proxy_mesh: Mesh = _build_lowpoly_prop_proxy_mesh(entry_id, bounds) if _relief_v5_active else null
	var meta: Dictionary = hres.get("meta", {})
	var sockets: Array[Dictionary] = []
	if src != "fallback" and not bool(hres.get("fallback_resolved", false)):
		sockets = Fixtures.sockets_for(entry_id, meta)
	var proto: Dictionary = {
		"entry_id": entry_id,
		"is_building": meta.get("category", "") in ["building", "complex"],
		"colliders": meta.get("colliders", []),
		"hydrated_from": src,
		"bounds": bounds,
		"parts": parts,
		"lod1_parts": lod1_parts,
		"lod2_parts": lod2_parts,
		"lod0_tris": lod0_tris,
		"proxy_mesh": proxy_mesh,
		"fixture_sockets": sockets,
		"fixture_transform": fixture_transform,
		"fixture_material": not sockets.is_empty() and Fixtures.should_control_baked_emission(entry_id, meta),
	}
	_prototype_cache[entry_id] = proto
	return proto


func _extract_lod_tier_parts(root_node: Node3D, tier: int, out_parts: Array) -> void:
	if root_node == null or not root_node.has_meta("lod_nodes"):
		return
	var lod_map_raw: Variant = root_node.get_meta("lod_nodes")
	if not (lod_map_raw is Dictionary):
		return
	var lod_map: Dictionary = lod_map_raw as Dictionary
	var target_grp: Variant = lod_map.get(tier, [])
	if not (target_grp is Array) or (target_grp as Array).is_empty():
		return
	# Temporarily toggle visibility exclusively to target LOD tier to extract real baked LOD meshes
	var saved_vis: Array = []
	for k: int in [0, 1, 2]:
		var g: Variant = lod_map.get(k, [])
		if g is Array:
			for n_raw: Variant in (g as Array):
				if typeof(n_raw) == TYPE_OBJECT and is_instance_valid(n_raw) and n_raw is Node3D:
					var n3: Node3D = n_raw as Node3D
					saved_vis.append([n3, n3.visible])
					n3.visible = (k == tier)
	_collect_visible_mesh_parts(root_node, Transform3D.IDENTITY, out_parts)
	for sv: Variant in saved_vis:
		var pair: Array = sv as Array
		(pair[0] as Node3D).visible = bool(pair[1])


func _count_parts_tris(parts: Array) -> int:
	var tot: int = 0
	for p_raw: Variant in parts:
		var m: Mesh = (p_raw as Dictionary).get("mesh", null) as Mesh
		if m == null:
			continue
		for s: int in range(m.get_surface_count()):
			if m.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
				continue
			var il: int = m.surface_get_array_index_len(s)
			tot += (il / 3) if il >= 3 else (m.surface_get_array_len(s) / 3)
	return tot


func _build_lowpoly_prop_proxy_mesh(entry_id: String, bounds: AABB) -> ArrayMesh:
	# Lightweight chamfered 2-tier silhouette ArrayMesh (~24-36 tris) for distant v0.5 district street props
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var low_id: String = entry_id.to_lower()
	var base_col := Color(0.50, 0.45, 0.39, 1.0)
	var cap_col := Color(0.60, 0.54, 0.46, 1.0)
	if low_id.contains("lamp") or low_id.contains("lantern") or low_id.contains("brazier"):
		base_col = Color(0.26, 0.27, 0.30, 1.0)
		cap_col = Color(0.86, 0.68, 0.34, 1.0)
	elif low_id.contains("planter") or low_id.contains("geranium") or low_id.contains("flower") or low_id.contains("herb"):
		base_col = Color(0.54, 0.42, 0.32, 1.0)
		cap_col = Color(0.32, 0.48, 0.25, 1.0)
	elif low_id.contains("crate") or low_id.contains("barrel") or low_id.contains("cask") or low_id.contains("pallet") or low_id.contains("bench") or low_id.contains("fence") or low_id.contains("wood"):
		base_col = Color(0.46, 0.33, 0.21, 1.0)
		cap_col = Color(0.55, 0.41, 0.27, 1.0)
	elif low_id.contains("banner") or low_id.contains("tapestry"):
		base_col = Color(0.58, 0.22, 0.20, 1.0)
		cap_col = Color(0.76, 0.62, 0.28, 1.0)

	var sz: Vector3 = Vector3(
		maxf(bounds.size.x, 0.25),
		maxf(bounds.size.y, 0.25),
		maxf(bounds.size.z, 0.25)
	)
	var ctr: Vector3 = bounds.get_center()
	var y0: float = bounds.position.y
	if sz.y >= 1.6 and maxf(sz.x, sz.z) <= sz.y * 0.65:
		# Tall slender prop (lamppost / banner / stele): slender shaft + wider cap head (24 tris)
		var post_w: float = clampf(minf(sz.x, sz.z) * 0.35, 0.14, 0.45)
		_append_proxy_prism(st, Vector3(ctr.x, y0 + sz.y * 0.42, ctr.z), Vector3(post_w, sz.y * 0.84, post_w), base_col)
		_append_proxy_prism(st, Vector3(ctr.x, y0 + sz.y * 0.90, ctr.z), Vector3(sz.x * 0.68, sz.y * 0.20, sz.z * 0.68), cap_col)
	else:
		# Ground prop (planter / bench / crate / barrel / bollard): base body + upper crown (24 tris)
		_append_proxy_prism(st, Vector3(ctr.x, y0 + sz.y * 0.36, ctr.z), Vector3(sz.x * 0.92, sz.y * 0.72, sz.z * 0.92), base_col)
		_append_proxy_prism(st, Vector3(ctr.x, y0 + sz.y * 0.84, ctr.z), Vector3(sz.x * 0.80, sz.y * 0.32, sz.z * 0.80), cap_col)

	st.generate_normals()
	var mesh: ArrayMesh = st.commit()
	var mat: ShaderMaterial = _get_shared_proxy_prop_material()
	if mesh.get_surface_count() > 0:
		mesh.surface_set_material(0, mat)
	return mesh


static var _proxy_prop_shader_mat: ShaderMaterial = null


static func clear_static_cache() -> void:
	_proxy_prop_shader_mat = null
	_grammar_docs.clear()
	_grammar_registry.clear()
	_grammar_registry_loaded = false


static func _get_shared_proxy_prop_material() -> ShaderMaterial:
	if _proxy_prop_shader_mat != null:
		return _proxy_prop_shader_mat
	var sh := Shader.new()
	sh.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;
void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = 0.86;
	METALLIC = 0.08;
}
"""
	var sm := ShaderMaterial.new()
	sm.shader = sh
	_proxy_prop_shader_mat = sm
	return _proxy_prop_shader_mat


func _append_proxy_prism(st: SurfaceTool, ctr: Vector3, sz: Vector3, col: Color) -> void:
	var h: Vector3 = sz * 0.5
	var p000 := ctr + Vector3(-h.x, -h.y, -h.z)
	var p001 := ctr + Vector3(-h.x, -h.y, h.z)
	var p010 := ctr + Vector3(-h.x, h.y, -h.z)
	var p011 := ctr + Vector3(-h.x, h.y, h.z)
	var p100 := ctr + Vector3(h.x, -h.y, -h.z)
	var p101 := ctr + Vector3(h.x, -h.y, h.z)
	var p110 := ctr + Vector3(h.x, h.y, -h.z)
	var p111 := ctr + Vector3(h.x, h.y, h.z)
	var side_c: Color = col.darkened(0.14)
	var bot_c: Color = col.darkened(0.24)
	_emit_proxy_quad(st, p011, p111, p110, p010, col)
	_emit_proxy_quad(st, p000, p100, p101, p001, bot_c)
	_emit_proxy_quad(st, p001, p101, p111, p011, side_c)
	_emit_proxy_quad(st, p100, p000, p010, p110, side_c)
	_emit_proxy_quad(st, p101, p100, p110, p111, side_c.darkened(0.06))
	_emit_proxy_quad(st, p000, p001, p011, p010, side_c.darkened(0.06))


func _emit_proxy_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	st.set_smooth_group(-1)
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(c)
	st.set_color(col)
	st.add_vertex(b)
	st.set_smooth_group(-1)
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(d)
	st.set_color(col)
	st.add_vertex(c)


func _collect_visible_mesh_parts(node: Node, acc_xform: Transform3D, out_parts: Array) -> void:
	var cur_xform: Transform3D = acc_xform
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if not n3.visible:
			return
		cur_xform = acc_xform * n3.transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var dup_mesh: Mesh = mi.mesh.duplicate(false) as Mesh
			if dup_mesh != null:
				var sc: int = dup_mesh.get_surface_count()
				for s_idx: int in range(sc):
					var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
					if active_mat != null:
						dup_mesh.surface_set_material(s_idx, active_mat)
				out_parts.append({
					"mesh": dup_mesh,
					"local_xform": cur_xform,
				})
	for child: Node in node.get_children():
		_collect_visible_mesh_parts(child, cur_xform, out_parts)


func _compute_parts_aabb(parts: Array) -> AABB:
	var has_any: bool = false
	var acc: AABB = AABB()
	for p_raw: Variant in parts:
		var p: Dictionary = p_raw as Dictionary
		var m: Mesh = p.get("mesh", null) as Mesh
		if m == null:
			continue
		var xf: Transform3D = p.get("local_xform", Transform3D.IDENTITY) as Transform3D
		var b: AABB = xf * m.get_aabb()
		if not has_any:
			acc = b
			has_any = true
		else:
			acc = acc.merge(b)
	return acc if has_any else AABB()


func _compute_ground_lift_y(bounds: AABB) -> float:
	if bounds.size.length_squared() < 1e-5:
		return PROP_SURFACE_LIFT_M
	if absf(bounds.position.y) <= 2.0:
		return -bounds.position.y + PROP_SURFACE_LIFT_M
	return PROP_SURFACE_LIFT_M


# ============================================================================
# Terrace & Geometry Helpers
# ============================================================================

func _get_theme(zone_id: String) -> Dictionary:
	if DISTRICT_THEMES.has(zone_id):
		return DISTRICT_THEMES[zone_id] as Dictionary
	return DISTRICT_THEMES["Zone B"] as Dictionary


func _find_terrace_at(px: float, pz: float, ref_y: float, terraces: Array) -> Dictionary:
	var best: Dictionary = {}
	var best_diff: float = INF
	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var tid: String = str(t.get("id", ""))
		if tid == "seabed_harbor_basin" or tid == "t2_hydro_canal_bed":
			continue
		if (
			px >= float(t["x_min"])
			and px <= float(t["x_max"])
			and pz >= float(t["z_min"])
			and pz <= float(t["z_max"])
		):
			var dy: float = absf(float(t["top_y"]) - ref_y)
			if dy < best_diff and dy <= 6.0:
				best_diff = dy
				best = t
	return best


func _has_higher_or_equal_terrace_at(px: float, pz: float, ref_y: float, terraces: Array) -> bool:
	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		if (
			px >= float(t["x_min"]) - 0.5
			and px <= float(t["x_max"]) + 0.5
			and pz >= float(t["z_min"]) - 0.5
			and pz <= float(t["z_max"]) + 0.5
		):
			if float(t["top_y"]) >= ref_y - 0.5:
				return true
	return false


func _has_strictly_higher_terrace_at(px: float, pz: float, ref_y: float, terraces: Array) -> bool:
	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		if (
			px >= float(t["x_min"]) - 0.5
			and px <= float(t["x_max"]) + 0.5
			and pz >= float(t["z_min"]) - 0.5
			and pz <= float(t["z_max"]) + 0.5
		):
			if float(t["top_y"]) > ref_y + 0.25:
				return true
	return false


func _rotated_xz_half_extents(hx: float, hz: float, rot_y: float) -> Vector2:
	var c: float = absf(cos(rot_y))
	var s: float = absf(sin(rot_y))
	return Vector2(hx * c + hz * s, hx * s + hz * c)


func _sanitize_name(raw: String) -> String:
	var out: String = raw.replace("/", "_").replace(":", "_").replace(" ", "_").replace(".", "_")
	return out if not out.is_empty() else "prop"


# ============================================================================
# V03-KM Hydro-Mill Vertical Slice Hero-Zone Dressing & Catalog Flora Trees
# ============================================================================

func _catalog_glb_exists(entry_id: String) -> bool:
	var res_p: String = "res://assets/catalog/%s.glb" % entry_id
	return FileAccess.file_exists(res_p) or FileAccess.file_exists(ProjectSettings.globalize_path(res_p))


func _discover_available_catalog_flora() -> void:
	_available_catalog_trees.clear()
	_available_garden_trees.clear()
	_available_catalog_shrubs.clear()
	var base_trees: Array = FloraPolicy.filter_palette(CATALOG_TREE_POOL, &"coastal_bay", &"evergreen_temperate", &"urban")
	for tid_v: Variant in base_trees:
		var tid: String = str(tid_v)
		if FloraPolicy.admit(StringName(tid), &"coastal_bay", &"evergreen_temperate", &"urban") and _catalog_glb_exists(tid):
			_available_catalog_trees.append(tid)
	# Curated urban garden/park accents admitted strictly inside urban_garden / urban_park zones.
	for grp_sn: StringName in [&"blossom_shrine_trees", &"autumn_grove_trees"]:
		var z_sn: StringName = &"urban_garden" if grp_sn == &"blossom_shrine_trees" else &"urban_park"
		for gid: String in FloraPolicy.species_group(grp_sn):
			if FloraPolicy.admit(StringName(gid), &"coastal_bay", z_sn, &"urban") and _catalog_glb_exists(gid):
				_available_garden_trees.append(gid)
	var base_shrubs: Array = FloraPolicy.filter_palette(CATALOG_SHRUB_POOL, &"coastal_bay", &"evergreen_temperate", &"understory")
	for sid_v: Variant in base_shrubs:
		var sid: String = str(sid_v)
		if FloraPolicy.admit(StringName(sid), &"coastal_bay", &"evergreen_temperate", &"understory") and _catalog_glb_exists(sid):
			_available_catalog_shrubs.append(sid)


func _dress_hydromill_vertical_slice_hero_zone(terraces: Array, rng: RandomNumberGenerator) -> void:
	# Tightly composed hero-zone dressing across the 120m x 125m Hydro-Mill vertical slice
	# (`x: -380..-260`, `z: -545..-450`, `y = 34m`) filling out artisan alleys, mill yards,
	# workshop stoops, grain loading docks, smithy yard, and overlook promenade with functional
	# real catalog prop clusters (zero random noise, zero overlaps, zero sightline blocks!).
	var hero_clusters: Array[Array] = [
		["c10_urb_burlap_grain_pallet", "pi_item_grain_sack", "c10_urb_roped_cargo_crate_pile", "c10_urb_oak_ale_cask_stack"],
		["c10_urb_claypot_geranium_box", "c10_urb_wicker_flower_basket", "c6_home_herb_wood_planter", "c10_urb_stone_step_planter_pair"],
		["c10_urb_brass_windproof_lamp", "c10_rdw_night_guide_stone_lantern", "c10_urb_bluestone_low_bollard", "c8_str_nightlamp_hitching_post"],
		["c8_str_firewood_stack_corner", "c10_urb_tinbucket_yoke_set", "c10_urb_rainwater_copper_vat", "c8_str_barrel_rain_gutter"],
		["c10_urb_stoneslab_alley_bench", "c9_exh_wrought_seaview_bench", "c10_rdw_shaded_traveler_bench", "c10_urb_ironband_street_bin"],
		["pi_item_cargo_crate", "pi_item_wine_barrel", "pi_item_ale_cask", "c10_urb_vented_bread_hamper"],
		["c8_str_backalley_crate_pile", "c10_urb_leaning_wall_ladder", "c10_urb_alley_hitching_bollard", "c6_home_mooring_wood_post"],
	]
	var hero_interactive: Array[String] = [
		"c10_urb_twowheel_plank_handcart",
		"c10_urb_striped_market_awning",
		"c10_urb_bamboo_shade_canopy",
		"c10_rdw_peddler_awning_pack_stall",
		"c8_str_cobbler_tinker_rig",
		"c10_rdw_roadside_horse_trough",
		"c10_frm_castiron_lever_pump_well",
		"c6_home_patio_tea_table",
		"c11_trp_expedition_two_wheel_cart",
		"c10_urb_stepped_cap_notice_pillar",
	]

	var x_step: float = 6.2
	var z_step: float = 6.0
	var gx: float = HYDROMILL_SLICE_X_MIN + 2.5
	var col_i: int = 0
	while gx <= HYDROMILL_SLICE_X_MAX - 2.5:
		var gz: float = HYDROMILL_SLICE_Z_MIN + 3.0
		var row_i: int = 0
		while gz <= -452.0:
			var px: float = gx + rng.randf_range(-1.15, 1.15)
			var pz: float = gz + rng.randf_range(-1.15, 1.15)
			var host_t: Dictionary = _find_terrace_at(px, pz, 34.0, terraces)
			if not host_t.is_empty():
				var tid: String = str(host_t.get("id", ""))
				var yaw: float = float((col_i + row_i) % 4) * (PI * 0.5) + rng.randf_range(-0.18, 0.18)
				var pat: int = (col_i * 5 + row_i * 7) % 11
				var eid: String = ""
				var mode: String = "multimesh"
				if pat == 0:
					eid = hero_interactive[(col_i + row_i) % hero_interactive.size()]
					mode = "interactive"
				else:
					var grp: Array = hero_clusters[(col_i + row_i * 2) % hero_clusters.size()]
					eid = str(grp[(col_i * 3 + row_i) % grp.size()])
				var placed: bool = _try_place_prop(eid, "Zone C", tid, "hydromill_slice_cluster", mode, Vector3(px, 34.0, pz), yaw, host_t, terraces, 1.0)
				if placed and pat in [1, 3, 6]:
					# Tightly paired companion prop right beside primary prop (living cluster feel!)
					var sec_grp: Array = hero_clusters[(col_i + row_i + 1) % hero_clusters.size()]
					var sec_eid: String = str(sec_grp[(col_i + row_i * 2) % sec_grp.size()])
					var off_x: float = 2.05 if (col_i % 2 == 0) else -2.05
					var off_z: float = 1.15 if (row_i % 2 == 0) else -1.15
					_try_place_prop(sec_eid, "Zone C", tid, "hydromill_slice_pair", "multimesh", Vector3(px + off_x, 34.0, pz + off_z), yaw + 0.45, host_t, terraces, 1.0)
			gz += z_step
			row_i += 1
		gx += x_step
		col_i += 1


func _dress_catalog_avenue_and_plaza_trees(terraces: Array, rng: RandomNumberGenerator) -> void:
	if _available_catalog_trees.is_empty():
		return
	if FloraPolicy.owner_of(&"capital_relief_near", _relief_v5_active, &"urban") != &"seed_city_dresser":
		return
	var verge_cfg: Dictionary = FloraPolicy.road_verge_config()
	var u_band: Array = verge_cfg.get("urban_shoulder_band_m", [1.2, 6.5]) as Array
	var u_space: Array = verge_cfg.get("urban_prop_spacing_m", [5.5, 11.0]) as Array
	var band_max: float = float(u_band[1]) if u_band.size() >= 2 else 6.5
	var space_max: float = float(u_space[1]) if u_space.size() >= 2 else 11.0
	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var tid: String = str(t.get("id", ""))
		var zone_id: String = str(t.get("zone_id", ""))
		if tid == "seabed_harbor_basin" or tid == "t2_hydro_canal_bed":
			continue
		var x_min: float = float(t["x_min"])
		var x_max: float = float(t["x_max"])
		var z_min: float = float(t["z_min"])
		var z_max: float = float(t["z_max"])
		var top_y: float = float(t["top_y"])
		var span_x: float = x_max - x_min
		var span_z: float = z_max - z_min
		if span_x < 42.0 or span_z < 36.0:
			continue

		var is_garden_plaza: bool = zone_id in ["Zone E", "Zone F"]
		var urban_zone: StringName = &"urban_garden" if is_garden_plaza else &"evergreen_temperate"
		var ecological_niche: StringName = &"sanctuary_garden" if is_garden_plaza else &"urban_courtyard_park"
		var canopy_mult: float = FloraPolicy.botanical_density_multiplier(ecological_niche, &"coastal_bay", &"canopy")
		var shrub_mult: float = FloraPolicy.botanical_density_multiplier(ecological_niche, &"coastal_bay", &"understory")
		if canopy_mult <= 0.0:
			continue
		var active_trees: Array[String] = _available_catalog_trees.duplicate()
		if is_garden_plaza and not _available_garden_trees.is_empty():
			for gtid: String in _available_garden_trees:
				if FloraPolicy.admit(StringName(gtid), &"coastal_bay", urban_zone, &"urban"):
					active_trees.append(gtid)
		var mid_z: float = (z_min + z_max) * 0.5
		var base_step_x: float = clampf(space_max * 1.65, 14.0, 20.0) if zone_id in ["Zone B", "Zone C", "Zone D"] else clampf(space_max * 2.1, 18.0, 26.0)
		var step_x: float = clampf(base_step_x / clampf(canopy_mult / 0.45, 0.70, 1.25), 14.0, 28.0)
		var tree_lat_m: float = 5.6 + clampf(band_max * 0.85, 4.5, band_max)
		var ax: float = x_min + 14.0
		var idx: int = 0
		while ax <= x_max - 14.0:
			for side: float in [-1.0, 1.0]:
				var az: float = mid_z + side * tree_lat_m
				var tree_id: String = active_trees[(idx + (0 if side < 0.0 else 3)) % active_trees.size()]
				if not FloraPolicy.admit(StringName(tree_id), &"coastal_bay", urban_zone, &"urban"):
					tree_id = FloraPolicy.resolve_admitted_species(StringName(tree_id), &"coastal_bay", urban_zone, &"urban")
				var sc: float = rng.randf_range(0.88, 1.12)
				var placed_tree: bool = _try_place_prop(tree_id, zone_id, tid, "avenue_tree", "multimesh", Vector3(ax, top_y, az), rng.randf_range(0.0, TAU), t, terraces, sc)
				if placed_tree and shrub_mult > 0.0 and not _available_catalog_shrubs.is_empty():
					var sh_id: String = _available_catalog_shrubs[idx % _available_catalog_shrubs.size()]
					if FloraPolicy.admit(StringName(sh_id), &"coastal_bay", urban_zone, &"understory"):
						_try_place_prop(sh_id, zone_id, tid, "tree_understory_shrub", "multimesh", Vector3(ax + 2.1, top_y, az + side * 1.4), rng.randf_range(0.0, TAU), t, terraces, 1.0)
			ax += step_x
			idx += 1


## Pure, config-driven urban street-verge & bridge-approach cluster planner.
## Enriches wide urban road shoulders with sculpted street trees, low planter curbs,
## lantern posts, bollards, benches, and stacked crates/barrels while preserving
## clear pedestrian/cart travel lanes and strictly enforcing `SeedFloraPolicy.admit()`.
static func plan_urban_road_verge_clusters(
	street_segments: Array,
	biome: StringName = &"coastal_bay",
	urban_zone: StringName = &"evergreen_temperate",
	seed_value: int = 20261221,
	ecological_niche: StringName = &"urban_courtyard_park"
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if FloraPolicy.owner_of(&"capital_relief_near", true, &"urban") != &"seed_city_dresser":
		return out
	if street_segments.is_empty():
		return out
	var cfg: Dictionary = FloraPolicy.road_verge_config()
	var u_band: Array = cfg.get("urban_shoulder_band_m", [1.2, 6.5]) as Array
	var u_space: Array = cfg.get("urban_prop_spacing_m", [5.5, 11.0]) as Array
	var min_clusters_per_100m: int = maxi(int(cfg.get("min_verge_clusters_per_100m", 8)), 1)
	var hedge_ratio: float = clampf(float(cfg.get("hedgerow_and_low_wall_ratio", 0.55)), 0.0, 1.0)
	var canopy_mask: float = FloraPolicy.botanical_density_multiplier(ecological_niche, biome, &"canopy")
	var shrub_mask: float = FloraPolicy.botanical_density_multiplier(ecological_niche, biome, &"understory")
	var eff_hedge_ratio: float = clampf(hedge_ratio * clampf(shrub_mask / 0.55, 0.0, 1.25), 0.0, 1.0)
	var band_min: float = float(u_band[0]) if u_band.size() >= 1 else 1.2
	var band_max: float = float(u_band[1]) if u_band.size() >= 2 else 6.5
	var space_min: float = float(u_space[0]) if u_space.size() >= 1 else 5.5
	var space_max: float = float(u_space[1]) if u_space.size() >= 2 else 11.0
	var spacing_m: float = clampf(
		minf(space_max, 100.0 / maxf(float(min_clusters_per_100m) * 0.5, 1.0)),
		space_min,
		space_max
	)

	var candidate_trees: Array = CATALOG_TREE_POOL.duplicate()
	if String(urban_zone) == "urban_garden":
		for gid: String in FloraPolicy.species_group(&"blossom_shrine_trees"):
			candidate_trees.append(gid)
	elif String(urban_zone) == "urban_park":
		for gid: String in FloraPolicy.species_group(&"autumn_grove_trees"):
			candidate_trees.append(gid)
	var admitted_trees: Array = FloraPolicy.filter_palette(candidate_trees, biome, urban_zone, &"urban")
	var admitted_shrubs: Array = FloraPolicy.filter_palette(CATALOG_SHRUB_POOL, biome, urban_zone, &"understory")
	var lamps: Array[String] = ["c10_urb_twinarm_iron_lamppost", "c10_urb_brass_windproof_lamp", "c10_rdw_night_guide_stone_lantern"]
	var planters: Array[String] = ["c10_urb_stone_step_planter_pair", "c10_urb_claypot_geranium_box", "c8_str_wallbase_planter_steps"]
	var benches: Array[String] = ["c10_urb_stoneslab_alley_bench", "c9_exh_wrought_seaview_bench", "c10_rdw_shaded_traveler_bench"]
	var bollards_clutter: Array[String] = ["c10_urb_bluestone_low_bollard", "c10_urb_roped_cargo_crate_pile", "c10_urb_oak_ale_cask_stack"]

	var seg_idx: int = 0
	for seg_v: Variant in street_segments:
		if not (seg_v is Dictionary):
			continue
		var seg: Dictionary = seg_v as Dictionary
		var a: Vector2 = seg.get("a", Vector2.ZERO) as Vector2
		var b: Vector2 = seg.get("b", Vector2.ZERO) as Vector2
		var width_m: float = maxf(float(seg.get("width_m", 7.0)), 4.0)
		var half_w: float = width_m * 0.5
		var seg_len: float = a.distance_to(b)
		if seg_len < 4.0:
			continue
		var dir: Vector2 = (b - a) / seg_len
		var perp := Vector2(-dir.y, dir.x)
		var steps: int = maxi(1, int(ceil(seg_len / spacing_m)))
		for si: int in range(steps):
			var t: float = (float(si) + 0.5) / float(steps)
			var mid: Vector2 = a.lerp(b, t)
			for side_sgn: float in [-1.0, 1.0]:
				var h: int = abs((seed_value ^ (seg_idx * 131 + si * 37 + (11 if side_sgn > 0.0 else 23))))
				var yaw: float = atan2(-perp.x * side_sgn, -perp.y * side_sgn)
				var inner_lat: float = half_w + band_min
				var inner_pt: Vector2 = mid + perp * side_sgn * inner_lat
				var slot: int = (seg_idx + si + (0 if side_sgn < 0.0 else 2)) % 4
				var inner_eid: String = ""
				var inner_role: String = ""
				match slot:
					0:
						inner_eid = lamps[h % lamps.size()]
						inner_role = "urban_verge_lantern"
					1:
						inner_eid = planters[h % planters.size()]
						inner_role = "urban_verge_planter"
					2:
						inner_eid = benches[h % benches.size()]
						inner_role = "urban_verge_bench"
					_:
						inner_eid = bollards_clutter[h % bollards_clutter.size()]
						inner_role = "urban_verge_bollard_or_cargo"
				out.append({
					"point": inner_pt,
					"yaw": yaw,
					"entry_id": inner_eid,
					"role": inner_role,
					"layer": &"urban",
					"lateral_from_edge_m": band_min,
				})
				var outer_lat_from_edge: float = clampf(band_min + (band_max - band_min) * 0.58, band_min + 1.2, band_max)
				var outer_pt: Vector2 = mid + perp * side_sgn * (half_w + outer_lat_from_edge)
				if canopy_mask > 0.0 and (si + seg_idx) % 2 == 0 and not admitted_trees.is_empty():
					var tid: String = str(admitted_trees[h % admitted_trees.size()])
					if FloraPolicy.admit(StringName(tid), biome, urban_zone, &"urban"):
						out.append({
							"point": outer_pt,
							"yaw": float(h % 360) * PI / 180.0,
							"entry_id": tid,
							"role": "urban_verge_tree",
							"layer": &"urban",
							"ecological_niche": ecological_niche,
							"lateral_from_edge_m": outer_lat_from_edge,
						})
				elif shrub_mask > 0.0 and float(h % 100) / 100.0 < eff_hedge_ratio and not admitted_shrubs.is_empty():
					var sid: String = str(admitted_shrubs[h % admitted_shrubs.size()])
					if FloraPolicy.admit(StringName(sid), biome, urban_zone, &"understory"):
						out.append({
							"point": outer_pt,
							"yaw": yaw,
							"entry_id": sid,
							"role": "urban_verge_hedge",
							"layer": &"understory",
							"ecological_niche": ecological_niche,
							"lateral_from_edge_m": outer_lat_from_edge,
						})
		seg_idx += 1
	return out


func _vec3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
	return Vector3.ZERO


# ============================================================================
# WP-050-R v0.5 Relief Hillside Street Dressing & Re-Grounding Helpers
# ============================================================================

func _v5_parse_bounds() -> void:
	var raw: Variant = _relief_v5_plan.get("boundsXZ", _relief_v5_city_solution.get("bounds_xz", []))
	if raw is Array and (raw as Array).size() >= 4:
		var arr: Array = raw as Array
		_v5_bounds_xz = [float(arr[0]), float(arr[1]), float(arr[2]), float(arr[3])]
	else:
		_v5_bounds_xz = [-460.0, -610.0, -140.0, -310.0]


func _v5_parse_cut_polygons() -> void:
	var raw_cuts: Variant = _relief_v5_plan.get("legacyTerraceCuts", null)
	if not (raw_cuts is Array) or (raw_cuts as Array).is_empty():
		raw_cuts = _relief_v5_city_solution.get("legacy_terrace_cuts", _relief_v5_city_solution.get("legacyTerraceCuts", []))
	if not (raw_cuts is Array):
		return
	for c_raw: Variant in (raw_cuts as Array):
		if not (c_raw is Dictionary):
			continue
		var cd: Dictionary = c_raw as Dictionary
		var poly_raw: Variant = cd.get("polygonXZ", cd.get("polygon_xz", []))
		var pts: Array[Vector2] = []
		var x0: float = INF
		var x1: float = -INF
		var z0: float = INF
		var z1: float = -INF
		if poly_raw is Array:
			for p_raw: Variant in (poly_raw as Array):
				if p_raw is Array and (p_raw as Array).size() >= 2:
					var px: float = float((p_raw as Array)[0])
					var pz: float = float((p_raw as Array)[1])
					pts.append(Vector2(px, pz))
					x0 = minf(x0, px)
					x1 = maxf(x1, px)
					z0 = minf(z0, pz)
					z1 = maxf(z1, pz)
		if pts.size() >= 3:
			_v5_cut_polygons.append({
				"id": str(cd.get("id", cd.get("terraceId", ""))),
				"terrace_id": str(cd.get("terraceId", cd.get("terrace_id", ""))),
				"pts": pts,
				"x0": x0,
				"x1": x1,
				"z0": z0,
				"z1": z1,
			})


func _v5_parse_protected_volumes() -> void:
	var raw_pvs: Variant = _relief_v5_plan.get("protectedVolumes", null)
	if not (raw_pvs is Array) or (raw_pvs as Array).is_empty():
		raw_pvs = _relief_v5_city_solution.get("protected_volumes", _relief_v5_city_solution.get("protectedVolumes", []))
	if not (raw_pvs is Array):
		return
	for pv_raw: Variant in (raw_pvs as Array):
		if not (pv_raw is Dictionary):
			continue
		var pv: Dictionary = pv_raw as Dictionary
		var geom_raw: Variant = pv.get("geometry", {})
		if not (geom_raw is Dictionary):
			continue
		var geom: Dictionary = geom_raw as Dictionary
		var min_y: float = float(pv.get("minY", pv.get("min_y_m", -1e6)))
		var max_y: float = float(pv.get("maxY", pv.get("max_y_m", 1e6)))
		if pv.has("min_y_q"):
			min_y = float(pv["min_y_q"]) * 0.0005
		if pv.has("max_y_q"):
			max_y = float(pv["max_y_q"]) * 0.0005
		var clearance: float = float(pv.get("clearanceM", pv.get("clearance_m", 0.5)))
		if pv.has("clearance_q"):
			clearance = float(pv["clearance_q"]) * 0.0005
		var shape: String = str(geom.get("shape", geom.get("type", ""))).to_lower()
		var entry: Dictionary = {
			"id": str(pv.get("id", "")),
			"shape": shape,
			"min_y": min_y,
			"max_y": max_y,
			"clearance": maxf(clearance, 0.0),
		}
		if shape in ["aabb_xz", "aabb"]:
			var min_xz: Variant = geom.get("minXZ", null)
			var max_xz: Variant = geom.get("maxXZ", null)
			var b_xz: Variant = geom.get("boundsXZ", geom.get("bounds_xz", null))
			if min_xz is Array and max_xz is Array and (min_xz as Array).size() >= 2 and (max_xz as Array).size() >= 2:
				entry["x0"] = float((min_xz as Array)[0])
				entry["z0"] = float((min_xz as Array)[1])
				entry["x1"] = float((max_xz as Array)[0])
				entry["z1"] = float((max_xz as Array)[1])
				_v5_protected_volumes.append(entry)
			elif b_xz is Array and (b_xz as Array).size() >= 4:
				entry["x0"] = float((b_xz as Array)[0])
				entry["z0"] = float((b_xz as Array)[1])
				entry["x1"] = float((b_xz as Array)[2])
				entry["z1"] = float((b_xz as Array)[3])
				_v5_protected_volumes.append(entry)
		elif shape in ["cylinder_xz", "cylinder"]:
			var ctr: Variant = geom.get("centerXZ", geom.get("center_xz", null))
			if ctr is Array and (ctr as Array).size() >= 2:
				entry["cx"] = float((ctr as Array)[0])
				entry["cz"] = float((ctr as Array)[1])
				entry["radius"] = float(geom.get("radiusM", geom.get("radius_m", 2.0)))
				_v5_protected_volumes.append(entry)
		elif shape in ["corridor_xz", "capsule"]:
			var pts: Array[Vector2] = []
			var poly_raw: Variant = geom.get("polylineXZ", geom.get("polyline_xz", null))
			if poly_raw is Array:
				for p_raw: Variant in (poly_raw as Array):
					if p_raw is Array and (p_raw as Array).size() >= 2:
						pts.append(Vector2(float((p_raw as Array)[0]), float((p_raw as Array)[1])))
			elif geom.has("aXZ") and geom.has("bXZ"):
				var axz: Array = geom["aXZ"] as Array
				var bxz: Array = geom["bXZ"] as Array
				if axz.size() >= 2 and bxz.size() >= 2:
					pts.append(Vector2(float(axz[0]), float(axz[1])))
					pts.append(Vector2(float(bxz[0]), float(bxz[1])))
			if pts.size() >= 2:
				entry["pts"] = pts
				entry["half_width"] = float(geom.get("halfWidthM", geom.get("half_width_m", geom.get("radiusM", 2.0))))
				_v5_protected_volumes.append(entry)
		elif shape == "polygon":
			var pts: Array[Vector2] = []
			var poly_raw: Variant = geom.get("pointsXZ", geom.get("polygonXZ", []))
			if poly_raw is Array:
				for p_raw: Variant in (poly_raw as Array):
					if p_raw is Array and (p_raw as Array).size() >= 2:
						pts.append(Vector2(float((p_raw as Array)[0]), float((p_raw as Array)[1])))
			if pts.size() >= 3:
				entry["pts"] = pts
				_v5_protected_volumes.append(entry)


func _v5_parse_parcel_exclusions() -> void:
	var plinth_by_parcel: Dictionary = {}
	var plinths_raw: Variant = _relief_v5_city_solution.get("plinths", [])
	if plinths_raw is Array:
		for pl_raw: Variant in (plinths_raw as Array):
			if pl_raw is Dictionary:
				var pl: Dictionary = pl_raw as Dictionary
				plinth_by_parcel[str(pl.get("parcel_id", ""))] = pl

	var parcels_arr: Array = []
	var sol_parcels: Variant = _relief_v5_city_solution.get("parcels", null)
	if sol_parcels is Dictionary:
		parcels_arr = (sol_parcels as Dictionary).get("parcels", []) as Array
	elif sol_parcels is Array:
		parcels_arr = sol_parcels as Array
	elif _relief_v5_plan.get("parcels", null) is Array:
		parcels_arr = _relief_v5_plan.get("parcels", []) as Array

	for p_raw: Variant in parcels_arr:
		if not (p_raw is Dictionary):
			continue
		var pd: Dictionary = p_raw as Dictionary
		var pid: String = str(pd.get("id", ""))
		var cx: float = 0.0
		var cz: float = 0.0
		var c_raw: Variant = pd.get("center_xz", pd.get("centerXZ", null))
		if c_raw is Array and (c_raw as Array).size() >= 2:
			cx = float((c_raw as Array)[0])
			cz = float((c_raw as Array)[1])
		else:
			continue
		var sz_raw: Variant = pd.get("footprint_m", pd.get("footprintSizeM", [10.0, 10.0]))
		var sx: float = 10.0
		var sz: float = 10.0
		if sz_raw is Array and (sz_raw as Array).size() >= 2:
			sx = float((sz_raw as Array)[0])
			sz = float((sz_raw as Array)[(sz_raw as Array).size() - 1])
		var rot_rad: float = deg_to_rad(float(pd.get("rotation_deg", pd.get("rotationDeg", 0.0))))
		var py: float = float(pd.get("floor_y_m", pd.get("floorElevationYM", 34.0)))
		if plinth_by_parcel.has(pid):
			var pl: Dictionary = plinth_by_parcel[pid] as Dictionary
			if pl.has("floor_y_m"):
				py = float(pl["floor_y_m"])
			elif pl.has("floor_y_q"):
				py = float(pl["floor_y_q"]) * 0.0005
		var ext: Vector2 = _rotated_xz_half_extents(sx * 0.5, sz * 0.5, rot_rad)
		var pad: float = 1.85
		_v5_parcel_exclusions.append({
			"id": pid,
			"kind": "v05_parcel",
			"raw_x0": cx - ext.x,
			"raw_x1": cx + ext.x,
			"raw_z0": cz - ext.y,
			"raw_z1": cz + ext.y,
			"x0": cx - ext.x - pad,
			"x1": cx + ext.x + pad,
			"z0": cz - ext.y - pad,
			"z1": cz + ext.y + pad,
			"y": py,
		})


func _v5_parse_street_edges() -> void:
	var streets_raw: Variant = _relief_v5_city_solution.get("streets", _relief_v5_city_solution.get("street_graph", {}))
	if not (streets_raw is Dictionary):
		return
	var streets: Dictionary = streets_raw as Dictionary
	var nodes_by_id: Dictionary = {}
	for n_raw: Variant in (streets.get("nodes", []) as Array):
		if not (n_raw is Dictionary):
			continue
		var nd: Dictionary = n_raw as Dictionary
		var nid: String = str(nd.get("id", ""))
		if nid.is_empty():
			continue
		if nd.has("position_q") and nd["position_q"] is Array and (nd["position_q"] as Array).size() >= 3:
			var pq: Array = nd["position_q"] as Array
			nodes_by_id[nid] = Vector3(float(pq[0]) * 0.0005, float(pq[1]) * 0.0005, float(pq[2]) * 0.0005)
			continue
		var found_p3: bool = false
		for pk: String in ["posXYZ", "positionXYZ", "pos", "position"]:
			if nd.has(pk) and nd[pk] is Array and (nd[pk] as Array).size() >= 3:
				var p3a: Array = nd[pk] as Array
				nodes_by_id[nid] = Vector3(float(p3a[0]), float(p3a[1]), float(p3a[2]))
				found_p3 = true
				break
		if found_p3:
			continue
		var xz: Variant = nd.get("position_xz", nd.get("positionXZ", null))
		var elev: float = float(nd.get("elevation_m", nd.get("elevationM", 0.0)))
		if nd.has("elevation_q"):
			elev = float(nd["elevation_q"]) * 0.0005
		if xz is Array and (xz as Array).size() >= 2:
			nodes_by_id[nid] = Vector3(float((xz as Array)[0]), elev, float((xz as Array)[1]))

	for e_raw: Variant in (streets.get("edges", []) as Array):
		if not (e_raw is Dictionary):
			continue
		var ed: Dictionary = e_raw as Dictionary
		var pts: Array[Vector3] = []
		var wq_raw: Variant = ed.get("waypoints_q", null)
		if wq_raw is Array:
			for wp_raw: Variant in (wq_raw as Array):
				if wp_raw is Array and (wp_raw as Array).size() >= 3:
					var wa: Array = wp_raw as Array
					pts.append(Vector3(float(wa[0]) * 0.0005, float(wa[1]) * 0.0005, float(wa[2]) * 0.0005))
		if pts.size() < 2:
			var poly_raw: Variant = ed.get("polyline", ed.get("polyline_xyz", ed.get("waypoints", [])))
			if poly_raw is Array:
				for p_raw: Variant in (poly_raw as Array):
					if p_raw is Array and (p_raw as Array).size() >= 3:
						pts.append(Vector3(float((p_raw as Array)[0]), float((p_raw as Array)[1]), float((p_raw as Array)[2])))
		if pts.size() < 2:
			var fn: String = str(ed.get("from_node", ed.get("from_node_id", ed.get("fromNodeId", ed.get("from", "")))))
			var tn: String = str(ed.get("to_node", ed.get("to_node_id", ed.get("toNodeId", ed.get("to", "")))))
			if nodes_by_id.has(fn) and nodes_by_id.has(tn):
				pts.append(nodes_by_id[fn] as Vector3)
				pts.append(nodes_by_id[tn] as Vector3)
		if pts.size() < 2:
			continue
		var width_m: float = float(ed.get("width_m", ed.get("widthM", 6.0)))
		if ed.has("width_q"):
			width_m = float(ed["width_q"]) * 0.0005
		var kind: String = str(ed.get("kind", "normal_street")).to_lower()
		var layer: int = int(ed.get("layer", 0))
		var eid: String = str(ed.get("id", ""))
		_v5_street_edges.append({
			"id": eid,
			"kind": kind,
			"layer": layer,
			"width_m": maxf(width_m, 2.4),
			"grade": float(ed.get("grade", 0.0)),
			"pts": pts,
		})


func _v5_parse_underpass_clearances() -> void:
	# 1. Explicit underpass clearances computed by SeedMountainCity / SeedStreetBuilder
	var u_raw: Variant = _relief_v5_city_solution.get("underpass_clearances", [])
	if u_raw is Array:
		for item_raw: Variant in (u_raw as Array):
			if not (item_raw is Dictionary):
				continue
			var u: Dictionary = item_raw as Dictionary
			var ctr: Vector3 = _vec3(u.get("center", u.get("position", Vector3.ZERO)))
			var span: float = maxf(float(u.get("clear_width_m", u.get("width_m", 6.0))), 3.5)
			var length_m: float = maxf(float(u.get("length_m", u.get("depth_m", 12.0))), 6.0)
			var floor_y: float = float(u.get("floor_y_m", ctr.y - 1.0))
			var ceil_y: float = float(u.get("ceiling_y_m", floor_y + float(u.get("clear_height_m", 4.5))))
			_v5_underpass_clearances.append({
				"id": str(u.get("id", u.get("edge_id", "underpass"))),
				"kind": "box",
				"x0": ctr.x - maxf(span, length_m) * 0.5 - 1.5,
				"x1": ctr.x + maxf(span, length_m) * 0.5 + 1.5,
				"z0": ctr.z - maxf(span, length_m) * 0.5 - 1.5,
				"z1": ctr.z + maxf(span, length_m) * 0.5 + 1.5,
				"min_y": floor_y - 1.5,
				"max_y": ceil_y + 1.5,
			})

	# 2. Plan cliffEdges[].passageways (exact archways & vaulted underpasses)
	var cliff_edges: Variant = _relief_v5_plan.get("cliffEdges", [])
	if cliff_edges is Array:
		for ce_raw: Variant in (cliff_edges as Array):
			if not (ce_raw is Dictionary):
				continue
			var pws: Variant = (ce_raw as Dictionary).get("passageways", [])
			if not (pws is Array):
				continue
			for pw_raw: Variant in (pws as Array):
				if not (pw_raw is Dictionary):
					continue
				var pw: Dictionary = pw_raw as Dictionary
				var pts: Array[Vector2] = []
				var cl_raw: Variant = pw.get("centerlineXYZ", [])
				if cl_raw is Array:
					for pt_raw: Variant in (cl_raw as Array):
						if pt_raw is Array and (pt_raw as Array).size() >= 3:
							pts.append(Vector2(float((pt_raw as Array)[0]), float((pt_raw as Array)[2])))
				if pts.size() >= 2:
					var cw: float = float(pw.get("clearWidthM", 6.0))
					var fy: float = float(pw.get("walkableFloorYM", 15.0))
					var ch: float = float(pw.get("clearHeightM", 4.5))
					var uy: float = float(pw.get("upperDeckYM", fy + ch + 2.5))
					_v5_underpass_clearances.append({
						"id": str(pw.get("id", "passageway")),
						"kind": "corridor",
						"pts": pts,
						"half_width": cw * 0.5 + 2.2,
						"min_y": fy - 1.5,
						"max_y": maxf(fy + ch, uy) + 1.5,
					})

	# 3. Rust solved arches
	var arches_raw: Variant = _relief_v5_city_solution.get("arches", [])
	if arches_raw is Array:
		for a_raw: Variant in (arches_raw as Array):
			if not (a_raw is Dictionary):
				continue
			var a: Dictionary = a_raw as Dictionary
			var ctr: Variant = a.get("center_xz", a.get("centerXZ", null))
			if ctr is Array and (ctr as Array).size() >= 2:
				var cx: float = float((ctr as Array)[0])
				var cz: float = float((ctr as Array)[1])
				var span: float = maxf(float(a.get("span_m", a.get("clear_width_m", 6.0))), 4.0)
				var thick: float = maxf(float(a.get("thickness_m", 10.0)), 6.0)
				var fy: float = float(a.get("floor_y_m", 15.0))
				var cy: float = float(a.get("crown_y_m", fy + 6.0))
				var r_box: float = maxf(span, thick) * 0.5 + 2.5
				_v5_underpass_clearances.append({
					"id": str(a.get("id", "arch")),
					"kind": "box",
					"x0": cx - r_box,
					"x1": cx + r_box,
					"z0": cz - r_box,
					"z1": cz + r_box,
					"min_y": fy - 1.5,
					"max_y": cy + 2.0,
				})

	# 4. Underpass & bridge edges from street graph (keep under-bridge corridors open!)
	for se: Dictionary in _v5_street_edges:
		var sid: String = str(se["id"]).to_lower()
		var kind: String = str(se["kind"])
		if sid.find("under") != -1 or sid.find("arch") != -1 or sid.find("vault") != -1 or kind == "switchback_bridge":
			var pts3: Array[Vector3] = se["pts"] as Array[Vector3]
			var pts2: Array[Vector2] = []
			var min_y: float = INF
			var max_y: float = -INF
			for p3: Vector3 in pts3:
				pts2.append(Vector2(p3.x, p3.z))
				min_y = minf(min_y, p3.y)
				max_y = maxf(max_y, p3.y)
			if pts2.size() >= 2:
				_v5_underpass_clearances.append({
					"id": "edge_%s" % str(se["id"]),
					"kind": "corridor",
					"pts": pts2,
					"half_width": float(se["width_m"]) * 0.5 + 1.8,
					"min_y": min_y - 9.0,
					"max_y": max_y + 3.5,
				})


func _v5_point_in_cut_polygons(px: float, pz: float, margin: float = 0.0) -> bool:
	for cp: Dictionary in _v5_cut_polygons:
		if (
			px < float(cp["x0"]) - margin
			or px > float(cp["x1"]) + margin
			or pz < float(cp["z0"]) - margin
			or pz > float(cp["z1"]) + margin
		):
			continue
		var pts: Array[Vector2] = cp["pts"] as Array[Vector2]
		if _v5_point_in_polygon_xz(Vector2(px, pz), pts):
			return true
		if margin > 0.0 and _v5_distance_to_polygon_edges_xz(Vector2(px, pz), pts) <= margin:
			return true
	return false


func _v5_point_in_protected_volumes(pos: Vector3, radius: float = 0.0) -> bool:
	var p2 := Vector2(pos.x, pos.z)
	for pv: Dictionary in _v5_protected_volumes:
		if pos.y + 2.5 < float(pv["min_y"]) or pos.y > float(pv["max_y"]) + 0.5:
			continue
		var pad: float = radius + float(pv.get("clearance", 0.0))
		var shape: String = str(pv["shape"])
		if shape in ["aabb_xz", "aabb"]:
			if (
				pos.x >= float(pv["x0"]) - pad
				and pos.x <= float(pv["x1"]) + pad
				and pos.z >= float(pv["z0"]) - pad
				and pos.z <= float(pv["z1"]) + pad
			):
				return true
		elif shape in ["cylinder_xz", "cylinder"]:
			var r: float = float(pv["radius"]) + pad
			if p2.distance_squared_to(Vector2(float(pv["cx"]), float(pv["cz"]))) <= r * r:
				return true
		elif shape in ["corridor_xz", "capsule"]:
			var hw: float = float(pv["half_width"]) + pad
			var pts: Array[Vector2] = pv["pts"] as Array[Vector2]
			if _v5_distance_to_polyline_xz(p2, pts) <= hw:
				return true
		elif shape == "polygon":
			var pts: Array[Vector2] = pv["pts"] as Array[Vector2]
			if _v5_point_in_polygon_xz(p2, pts) or _v5_distance_to_polygon_edges_xz(p2, pts) <= pad:
				return true
	return false


func _v5_point_in_underpass_clearances(pos: Vector3, radius: float = 0.0) -> bool:
	var p2 := Vector2(pos.x, pos.z)
	for u: Dictionary in _v5_underpass_clearances:
		if pos.y + 2.5 < float(u["min_y"]) or pos.y > float(u["max_y"]):
			continue
		if str(u["kind"]) == "box":
			if (
				pos.x >= float(u["x0"]) - radius
				and pos.x <= float(u["x1"]) + radius
				and pos.z >= float(u["z0"]) - radius
				and pos.z <= float(u["z1"]) + radius
			):
				return true
		else:
			var pts: Array[Vector2] = u["pts"] as Array[Vector2]
			if _v5_distance_to_polyline_xz(p2, pts) <= float(u["half_width"]) + radius:
				return true
	return false


func _v5_point_on_any_street_carriageway(pos: Vector3, radius: float, allow_wide_sidewalk: bool = false) -> bool:
	var p2 := Vector2(pos.x, pos.z)
	for se: Dictionary in _v5_street_edges:
		var pts3: Array[Vector3] = se["pts"] as Array[Vector3]
		var w_m: float = float(se["width_m"])
		var half_w: float = w_m * 0.5
		var clear_hw: float = half_w + radius + 0.15
		if allow_wide_sidewalk and w_m >= 6.5 and radius <= 0.80:
			# Preserve at least 4.6 m central cart/pedestrian carriageway while allowing sidewalk lanterns/planters
			clear_hw = maxf(half_w - 1.10, 2.30) + radius
		for i: int in range(pts3.size() - 1):
			var a: Vector3 = pts3[i]
			var b: Vector3 = pts3[i + 1]
			var seg_min_y: float = minf(a.y, b.y) - 4.0
			var seg_max_y: float = maxf(a.y, b.y) + 4.5
			if pos.y < seg_min_y or pos.y > seg_max_y:
				continue
			var a2 := Vector2(a.x, a.z)
			var b2 := Vector2(b.x, b.z)
			var ab: Vector2 = b2 - a2
			var len_sq: float = ab.length_squared()
			var t: float = 0.0 if len_sq < 1e-6 else clampf((p2 - a2).dot(ab) / len_sq, 0.0, 1.0)
			var closest: Vector2 = a2 + ab * t
			if p2.distance_squared_to(closest) < clear_hw * clear_hw:
				return true
	return false


func _v5_query_support(px: float, pz: float, ref_y: float, max_drop_m: float = 8.0, clearance_m: float = 1.6) -> Dictionary:
	if not _relief_v5_support_fn.is_valid():
		return {"ok": false, "found": false, "y": ref_y, "y_m": ref_y}
	var query_y: float = ref_y + 2.2
	var argc: int = _relief_v5_support_fn.get_argument_count()
	var res: Variant = null
	if argc == 1:
		res = _relief_v5_support_fn.call(Vector3(px, query_y, pz))
	elif argc == 2:
		res = _relief_v5_support_fn.call(px, pz)
	elif argc == 3:
		res = _relief_v5_support_fn.call(px, query_y, pz)
	else:
		res = _relief_v5_support_fn.call(px, query_y, pz, max_drop_m, clearance_m)
	if res is Dictionary:
		var d: Dictionary = res as Dictionary
		var found: bool = bool(d.get("found", d.get("ok", false)))
		if found:
			var sy: float = float(d.get("y_m", d.get("y", d.get("support_y_m", d.get("height_m", ref_y)))))
			if is_finite(sy):
				return {"ok": true, "found": true, "y": sy, "y_m": sy, "normal": d.get("normal", Vector3.UP)}
		return {"ok": false, "found": false, "y": ref_y, "y_m": ref_y}
	if res is float or res is int:
		var sy_f: float = float(res)
		if is_finite(sy_f):
			return {"ok": true, "found": true, "y": sy_f, "y_m": sy_f, "normal": Vector3.UP}
	return {"ok": false, "found": false, "y": ref_y, "y_m": ref_y}


func _dress_relief_v5_hillside_streets(rng: RandomNumberGenerator) -> void:
	if not _relief_v5_support_fn.is_valid() or _v5_street_edges.is_empty():
		return
	if FloraPolicy.owner_of(&"capital_relief_near", _relief_v5_active, &"urban") != &"seed_city_dresser":
		return

	var verge_cfg: Dictionary = FloraPolicy.road_verge_config()
	var u_band: Array = verge_cfg.get("urban_shoulder_band_m", [1.2, 6.5]) as Array
	var u_space: Array = verge_cfg.get("urban_prop_spacing_m", [5.5, 11.0]) as Array
	var band_min: float = float(u_band[0]) if u_band.size() >= 1 else 1.2
	var band_max: float = float(u_band[1]) if u_band.size() >= 2 else 6.5
	var step_m: float = clampf(float(u_space[0]) if u_space.size() >= 1 else 5.5, 5.0, 7.5)
	var bridge_approach_m: float = float(verge_cfg.get("bridgehead_approach_length_m", 18.0))
	var hedge_ratio: float = clampf(float(verge_cfg.get("hedgerow_and_low_wall_ratio", 0.55)), 0.0, 1.0)

	var street_lamps: Array[String] = [
		"c10_urb_brass_windproof_lamp",
		"c10_rdw_night_guide_stone_lantern",
		"c10_urb_bluestone_low_bollard",
		"c8_str_nightlamp_hitching_post",
	]
	var brazier_id := "c10_run_stone_hand_brazier"
	for eid: String in Round5City.Layout.data.hillsideLamps:
		if _catalog_glb_exists(eid):
			street_lamps.append(eid)
	var have_brazier := _catalog_glb_exists(brazier_id)
	var street_benches: Array[String] = [
		"c10_urb_stoneslab_alley_bench",
		"c9_exh_wrought_seaview_bench",
		"c10_rdw_shaded_traveler_bench",
	]
	var street_planters: Array[String] = [
		"c10_urb_claypot_geranium_box",
		"c10_urb_stone_step_planter_pair",
		"c6_home_herb_wood_planter",
		"c10_urb_wicker_flower_basket",
	]
	var street_clutter: Array[String] = [
		"c10_urb_burlap_grain_pallet",
		"c10_urb_oak_ale_cask_stack",
		"c10_urb_roped_cargo_crate_pile",
		"c8_str_firewood_stack_corner",
		"c10_urb_ironband_street_bin",
	]
	var street_interactive: Array[String] = [
		"c10_urb_stepped_cap_notice_pillar",
		"c9_exh_wrought_shop_signpost",
		"c10_rdw_fourway_wood_signpost",
		"c10_urb_twowheel_plank_handcart",
		"c10_urb_windlass_street_well",
	]

	var edge_idx: int = 0
	for se: Dictionary in _v5_street_edges:
		var kind: String = str(se["kind"])
		var layer: int = int(se["layer"])
		var eid_edge: String = str(se["id"]).to_lower()
		var pts: Array[Vector3] = se["pts"] as Array[Vector3]
		var w_m: float = float(se["width_m"])
		var half_w: float = w_m * 0.5
		# Dress dry bridgehead approach flanks just off bridge ends, never on the bridge deck itself.
		if kind == "switchback_bridge" or eid_edge.find("bridge") != -1:
			if pts.size() >= 2:
				var end_pairs: Array = [
					{"origin": pts[0], "out_dir": Vector2(pts[0].x - pts[1].x, pts[0].z - pts[1].z)},
					{"origin": pts[pts.size() - 1], "out_dir": Vector2(pts[pts.size() - 1].x - pts[pts.size() - 2].x, pts[pts.size() - 1].z - pts[pts.size() - 2].z)},
				]
				for ep_i: int in range(end_pairs.size()):
					var ep: Dictionary = end_pairs[ep_i] as Dictionary
					var o3: Vector3 = ep["origin"] as Vector3
					var out2: Vector2 = ep["out_dir"] as Vector2
					if out2.length_squared() < 1e-4:
						continue
					out2 = out2.normalized()
					var perp_b := Vector2(-out2.y, out2.x)
					var app_d: float = 2.6
					var app_i: int = 0
					while app_d <= bridge_approach_m:
						for side_sgn: float in [-1.0, 1.0]:
							var prop_b: String = street_lamps[(edge_idx + app_i) % street_lamps.size()] if (app_i % 3 == 0) else (
								street_planters[(edge_idx + app_i) % street_planters.size()] if (app_i % 3 == 1) else street_benches[(edge_idx + app_i) % street_benches.size()]
							)
							var lat_b: float = half_w + maxf(band_min, 1.2) + 0.65
							var bx: float = o3.x + out2.x * app_d + perp_b.x * side_sgn * lat_b
							var bz: float = o3.z + out2.y * app_d + perp_b.y * side_sgn * lat_b
							var yaw_b: float = atan2(-perp_b.x * side_sgn, -perp_b.y * side_sgn)
							_try_place_prop_v5_regrounded(
								prop_b,
								"Zone C",
								"v05_bridgehead_%s" % str(se["id"]),
								"v05_bridgehead_approach",
								"multimesh",
								bx,
								bz,
								o3.y,
								yaw_b,
								false
							)
						app_d += step_m
						app_i += 1
			edge_idx += 1
			continue
		# Never place props on stair flights or underpass throats
		if kind == "stair_street" or layer > 0:
			edge_idx += 1
			continue
		if eid_edge.find("under") != -1 or eid_edge.find("arch") != -1 or eid_edge.find("vault") != -1:
			edge_idx += 1
			continue

		var seg_sample_i: int = 0
		for i: int in range(pts.size() - 1):
			var a: Vector3 = pts[i]
			var b: Vector3 = pts[i + 1]
			var delta_xz := Vector2(b.x - a.x, b.z - a.z)
			var seg_len: float = delta_xz.length()
			if seg_len < 5.0:
				continue
			var dir2: Vector2 = delta_xz / seg_len
			var perp2 := Vector2(-dir2.y, dir2.x)
			var dist: float = 2.6
			while dist <= seg_len - 2.6:
				var t: float = dist / seg_len
				var mid_p: Vector3 = a.lerp(b, t)
				for side_sgn: float in [-1.0, 1.0]:
					var face_yaw: float = atan2(-perp2.x * side_sgn, -perp2.y * side_sgn)
					var pat: int = (edge_idx * 3 + seg_sample_i * 5 + (0 if side_sgn < 0.0 else 2)) % 9
					var prop_eid: String = ""
					var mode: String = "multimesh"
					if pat == 0:
						prop_eid = street_interactive[(edge_idx + seg_sample_i) % street_interactive.size()]
						mode = "interactive"
					elif pat in [1, 4, 7]:
						prop_eid = street_lamps[(edge_idx + seg_sample_i) % street_lamps.size()]
						if have_brazier and pat == 7 and (edge_idx + seg_sample_i) % 7 == 2:
							prop_eid = brazier_id
					elif pat in [2, 6]:
						prop_eid = street_planters[(edge_idx + seg_sample_i) % street_planters.size()]
					elif pat == 3:
						prop_eid = street_benches[(edge_idx + seg_sample_i) % street_benches.size()]
					else:
						prop_eid = street_clutter[(edge_idx + seg_sample_i) % street_clutter.size()]

					var est_r: float = _estimate_prop_radius(prop_eid, mode)
					var offsets: Array[float] = [half_w + est_r + maxf(0.45, band_min * 0.45), half_w + est_r + band_min + 0.55]
					var allow_sw: Array[bool] = [false, false]
					if w_m >= 6.5 and est_r <= 0.80:
						offsets.append(half_w - 0.55)
						allow_sw.append(true)
					for oi: int in range(offsets.size()):
						var lateral: float = offsets[oi]
						var cx: float = mid_p.x + perp2.x * side_sgn * lateral
						var cz: float = mid_p.z + perp2.y * side_sgn * lateral
						if _try_place_prop_v5_regrounded(
							prop_eid,
							"Zone C",
							"v05_street_%s" % str(se["id"]),
							"v05_hillside_street_flank",
							mode,
							cx,
							cz,
							mid_p.y,
							face_yaw + rng.randf_range(-0.10, 0.10),
							allow_sw[oi]
						):
							break
					# Outer urban shoulder dressing where road verge exceeds open curb clearance
					var outer_lat: float = half_w + clampf(band_min + (band_max - band_min) * 0.48, 2.6, band_max)
					var outer_eid: String = street_planters[(edge_idx + seg_sample_i + 1) % street_planters.size()] if (float((edge_idx + seg_sample_i * 3) % 10) / 10.0 < hedge_ratio) else street_clutter[(edge_idx + seg_sample_i + 2) % street_clutter.size()]
					_try_place_prop_v5_regrounded(
						outer_eid,
						"Zone C",
						"v05_street_%s" % str(se["id"]),
						"v05_hillside_verge_shoulder",
						"multimesh",
						mid_p.x + perp2.x * side_sgn * outer_lat,
						mid_p.z + perp2.y * side_sgn * outer_lat,
						mid_p.y,
						face_yaw + rng.randf_range(-0.12, 0.12),
						false
					)
				dist += step_m
				seg_sample_i += 1
		edge_idx += 1

	# Also place re-grounded lanterns, planters, benches & cargo clusters around stepped v0.5 parcel terraces
	var p_idx: int = 0
	for pe: Dictionary in _v5_parcel_exclusions:
		var px0: float = float(pe["x0"])
		var px1: float = float(pe["x1"])
		var pz0: float = float(pe["z0"])
		var pz1: float = float(pe["z1"])
		var py: float = float(pe["y"])
		var mid_x: float = (px0 + px1) * 0.5
		var mid_z: float = (pz0 + pz1) * 0.5
		var perim_spots: Array[Dictionary] = [
			{"x": mid_x, "z": pz1 + 1.15, "yaw": 0.0},
			{"x": mid_x, "z": pz0 - 1.15, "yaw": PI},
			{"x": px1 + 1.15, "z": mid_z, "yaw": PI * 0.5},
			{"x": px0 - 1.15, "z": mid_z, "yaw": -PI * 0.5},
		]
		var s_idx: int = 0
		for sp: Dictionary in perim_spots:
			var eid_p: String = street_lamps[(p_idx + s_idx) % street_lamps.size()] if (s_idx % 2 == 0) else street_planters[(p_idx + s_idx) % street_planters.size()]
			if (p_idx + s_idx) % 5 == 0:
				eid_p = street_benches[p_idx % street_benches.size()]
			elif (p_idx + s_idx) % 7 == 0:
				eid_p = street_clutter[p_idx % street_clutter.size()]
			_try_place_prop_v5_regrounded(
				eid_p,
				"Zone C",
				"v05_parcel_%s" % str(pe["id"]),
				"v05_parcel_terrace_prop",
				"multimesh",
				float(sp["x"]),
				float(sp["z"]),
				py,
				float(sp["yaw"]),
				false
			)
			s_idx += 1
		p_idx += 1


func _try_place_prop_v5_regrounded(
	entry_id: String,
	zone_id: String,
	terrace_id: String,
	role: String,
	mode: String,
	px: float,
	pz: float,
	ref_y: float,
	rot_y: float,
	allow_wide_sidewalk: bool = false
) -> bool:
	var radius: float = _estimate_prop_radius(entry_id, mode)
	if _v5_bounds_xz.size() >= 4:
		if (
			px < _v5_bounds_xz[0] + radius + 1.5
			or px > _v5_bounds_xz[2] - radius - 1.5
			or pz < _v5_bounds_xz[1] + radius + 1.5
			or pz > _v5_bounds_xz[3] - radius - 1.5
		):
			return false

	# Query real v0.5 support surface & reject cliff drop-offs or ungrounded spots
	var sup: Dictionary = _v5_query_support(px, pz, ref_y)
	if not bool(sup.get("ok", false)):
		return false
	var sup_y: float = float(sup["y"])
	if absf(sup_y - ref_y) > 1.60:
		return false

	# Verify gentle local slope beneath the prop footprint so base corners never overhang a cliff
	var probe_r: float = clampf(radius * 0.45, 0.28, 0.50)
	for off: Vector2 in [
		Vector2(probe_r, 0.0),
		Vector2(-probe_r, 0.0),
		Vector2(0.0, probe_r),
		Vector2(0.0, -probe_r),
	]:
		var s_nb: Dictionary = _v5_query_support(px + off.x, pz + off.y, sup_y)
		if not bool(s_nb.get("ok", false)):
			return false
		if absf(float(s_nb["y"]) - sup_y) > 0.32:
			return false

	var pos := Vector3(px, sup_y, pz)

	# Must not intrude into protected volumes, underpass/archway clearances, street carriageways, or buildings
	if _v5_point_in_protected_volumes(pos, radius + 0.35):
		return false
	if _v5_point_in_underpass_clearances(pos, radius + 0.35):
		return false
	if _v5_point_on_any_street_carriageway(pos, radius, allow_wide_sidewalk):
		return false

	for br: Dictionary in _building_exclusions:
		if absf(pos.y - float(br["y"])) > HEIGHT_OVERLAP_TOLERANCE_M:
			continue
		if (
			pos.x >= float(br["x0"]) - radius
			and pos.x <= float(br["x1"]) + radius
			and pos.z >= float(br["z0"]) - radius
			and pos.z <= float(br["z1"]) + radius
		):
			return false

	for sr: Dictionary in _soft_exclusions:
		if absf(pos.y - float(sr["y"])) > HEIGHT_OVERLAP_TOLERANCE_M:
			continue
		if (
			pos.x >= float(sr["x0"]) - radius
			and pos.x <= float(sr["x1"]) + radius
			and pos.z >= float(sr["z0"]) - radius
			and pos.z <= float(sr["z1"]) + radius
		):
			return false

	# Spatial hash anti-overlap
	var cx: int = int(floor(pos.x / SPATIAL_CELL_SIZE_M))
	var cz: int = int(floor(pos.z / SPATIAL_CELL_SIZE_M))
	for dx: int in range(-1, 2):
		for dz: int in range(-1, 2):
			var key: Vector2i = Vector2i(cx + dx, cz + dz)
			if not _spatial_grid.has(key):
				continue
			var bucket: Array = _spatial_grid[key] as Array
			for other_raw: Variant in bucket:
				var other: Dictionary = other_raw as Dictionary
				var opos: Vector3 = other["pos"] as Vector3
				if absf(pos.y - opos.y) > 4.0:
					continue
				var min_d: float = radius + float(other["radius"]) + 0.45
				var ddx: float = pos.x - opos.x
				var ddz: float = pos.z - opos.z
				if ddx * ddx + ddz * ddz < min_d * min_d:
					return false

	var prop_idx: int = _placed_props.size()
	var prop_id: String = "sd_v05_%04d_%s" % [prop_idx, _sanitize_name(entry_id).left(24)]
	var gap_mm: float = PROP_SURFACE_LIFT_M * 1000.0
	var rec: Dictionary = {
		"id": prop_id,
		"entry_id": entry_id,
		"zone_id": zone_id,
		"terrace_id": terrace_id,
		"role": role,
		"mode": mode,
		"pos": pos,
		"rot_y": rot_y,
		"scale": 1.0,
		"footprint_radius": radius,
		"hydrated_from": "pending",
		"regrounded_v5": true,
		"support_y": sup_y,
		"grounding_gap_mm": gap_mm,
	}
	_placed_props.append(rec)
	_district_counts[zone_id] = int(_district_counts.get(zone_id, 0)) + 1
	_unique_entry_ids[entry_id] = int(_unique_entry_ids.get(entry_id, 0)) + 1
	_v5_regrounded_props += 1
	_v5_max_grounding_gap_mm = maxf(_v5_max_grounding_gap_mm, gap_mm)
	if (
		pos.x >= HYDROMILL_SLICE_X_MIN
		and pos.x <= HYDROMILL_SLICE_X_MAX
		and pos.z >= HYDROMILL_SLICE_Z_MIN
		and pos.z <= HYDROMILL_SLICE_Z_MAX
	):
		_hydromill_slice_prop_count += 1

	var cell_key: Vector2i = Vector2i(cx, cz)
	if not _spatial_grid.has(cell_key):
		_spatial_grid[cell_key] = []
	(_spatial_grid[cell_key] as Array).append({"pos": pos, "radius": radius})
	return true


func _v5_point_in_polygon_xz(p: Vector2, pts: Array[Vector2]) -> bool:
	var n: int = pts.size()
	if n < 3:
		return false
	var inside: bool = false
	var j: int = n - 1
	for i: int in range(n):
		var pi: Vector2 = pts[i]
		var pj: Vector2 = pts[j]
		if ((pi.y > p.y) != (pj.y > p.y)) and (p.x < (pj.x - pi.x) * (p.y - pi.y) / ((pj.y - pi.y) + 1e-12) + pi.x):
			inside = not inside
		j = i
	return inside


func _v5_distance_to_polyline_xz(p: Vector2, pts: Array[Vector2]) -> float:
	var best: float = INF
	for i: int in range(pts.size() - 1):
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[i + 1]
		var ab: Vector2 = b - a
		var len_sq: float = ab.length_squared()
		var t: float = 0.0 if len_sq < 1e-8 else clampf((p - a).dot(ab) / len_sq, 0.0, 1.0)
		best = minf(best, p.distance_to(a + ab * t))
	return best


func _v5_distance_to_polygon_edges_xz(p: Vector2, pts: Array[Vector2]) -> float:
	var n: int = pts.size()
	var best: float = INF
	for i: int in range(n):
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[(i + 1) % n]
		var ab: Vector2 = b - a
		var len_sq: float = ab.length_squared()
		var t: float = 0.0 if len_sq < 1e-8 else clampf((p - a).dot(ab) / len_sq, 0.0, 1.0)
		best = minf(best, p.distance_to(a + ab * t))
	return best


# ============================================================================
# M2-08 District & Town Functional Socket Grammar (L01..L20 + 6 profiles)
# ============================================================================
#
# Declarative grammar lives in `res://data/district_grammar/**`:
#   - district_profiles_v1.json: harbor / market / artisan / inner_city / high_city / village
#     zones, reserved circulation, keep-away relations and Rust profile parameters.
#   - socket_roles_v1.json: functional socket roles resolved strictly through reviewed
#     world_asset_pool_v1 semantics (category/role, zones, surface, bounds, tags, fluid, cloth).
#   - capital_precincts_v1.json / town_precincts_v1.json: L01..L20 forecourts and town greens.
# Planning is pure data; mounting goes through a dedicated SeedPropDresser (<= 5 static
# draw calls per precinct, interactive stalls / dry-shell vessels hydrated individually).

static func load_district_grammar(force: bool = false) -> Dictionary:
	if not force and not _grammar_docs.is_empty():
		return _grammar_docs
	var docs: Dictionary = {}
	for key: String in GRAMMAR_PATHS.keys():
		var path: String = GRAMMAR_PATHS[key]
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path)) if FileAccess.file_exists(path) else null
		if not parsed is Dictionary or parsed.get("schemaVersion") != 1:
			return {"ok": false, "error": "invalid_district_grammar", "path": path}
		docs[key] = parsed
	docs["ok"] = true
	_grammar_docs = docs
	return docs


static func _grammar_registry_row(asset_id: String) -> Dictionary:
	if not _grammar_registry_loaded:
		_grammar_registry_loaded = true
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(GRAMMAR_REGISTRY_PATH)) \
				if FileAccess.file_exists(GRAMMAR_REGISTRY_PATH) else null
		if parsed is Dictionary:
			for row: Dictionary in parsed.get("entries", []):
				_grammar_registry[str(row.get("id", ""))] = row
	return _grammar_registry.get(asset_id, {})


static func _grammar_hash(text: String) -> int:
	return text.sha256_text().substr(0, 12).hex_to_int()


func get_capital_precincts() -> Array:
	var g := load_district_grammar()
	return (g.get("capital", {}) as Dictionary).get("precincts", []) if g.get("ok", false) else []


func get_town_precincts() -> Array:
	var g := load_district_grammar()
	return (g.get("towns", {}) as Dictionary).get("precincts", []) if g.get("ok", false) else []


func get_grammar_dresser() -> SeedPropDresser:
	return _grammar_dresser


func get_district_grammar_summary() -> Dictionary:
	return _grammar_summary.duplicate(true)


func get_district_grammar_report(district_id: String) -> Dictionary:
	return _grammar_reports.get(district_id, {})


func clear_district_grammar() -> void:
	if _grammar_dresser != null and is_instance_valid(_grammar_dresser):
		_grammar_dresser.cleanup()
		if _grammar_dresser.get_parent() == self:
			remove_child(_grammar_dresser)
		_grammar_dresser.free()
	_grammar_dresser = null
	_grammar_reports.clear()
	_grammar_palettes.clear()
	_grammar_summary.clear()


## Resolve every L01..L20 precinct against the site plan and mount the accepted sockets.
func dress_capital_precincts(world_seed: int, plan: Dictionary, hydrator: SeedAssetHydrator, context: Dictionary = {}) -> Dictionary:
	var ctx := context.duplicate()
	ctx["plan"] = plan
	return _dress_precinct_list(get_capital_precincts(), world_seed, hydrator, ctx, "capital")


## Dress procedural town greens with the village profile (anchors from world_atlas_v1.json).
func dress_town_precincts(world_seed: int, atlas: Dictionary, hydrator: SeedAssetHydrator, context: Dictionary = {}) -> Dictionary:
	var ctx := context.duplicate()
	ctx["atlas"] = atlas
	return _dress_precinct_list(get_town_precincts(), world_seed, hydrator, ctx, "towns")


func _dress_precinct_list(precincts: Array, world_seed: int, hydrator: SeedAssetHydrator, ctx: Dictionary, scope: String) -> Dictionary:
	var by_district: Dictionary = {}
	var placed := 0
	var rejected := 0
	var max_dc := 0
	for precinct: Dictionary in precincts:
		var res := dress_district_precinct(precinct, world_seed, hydrator, ctx)
		var did := str(res.get("district_id", precinct.get("id", "")))
		by_district[did] = {
			"ok": res.get("ok", false),
			"profile": res.get("profile", ""),
			"placed": res.get("placement_count", 0),
			"rejected": res.get("rejected_count", 0),
			"static_draw_calls": res.get("static_draw_calls", 0),
			"interactive_count": res.get("interactive_count", 0),
			"digest": res.get("layout_digest_sha256", ""),
		}
		placed += int(res.get("placement_count", 0))
		rejected += int(res.get("rejected_count", 0))
		max_dc = maxi(max_dc, int(res.get("static_draw_calls", 0)))
	var summary := {
		"ok": true,
		"scope": scope,
		"world_seed": world_seed,
		"precinct_count": by_district.size(),
		"placed": placed,
		"rejected": rejected,
		"max_static_draw_calls": max_dc,
		"by_district": by_district,
	}
	_grammar_summary[scope] = summary
	return summary


## Plan + mount one precinct. Mounting is skipped (plan only) when `context.mount == false`.
func dress_district_precinct(precinct: Dictionary, world_seed: int, hydrator: SeedAssetHydrator, context: Dictionary = {}) -> Dictionary:
	var ctx := context.duplicate()
	if hydrator != null and not ctx.has("hydrator"):
		ctx["hydrator"] = hydrator
	var report := plan_district_precinct(precinct, world_seed, ctx)
	if not report.get("ok", false):
		return report
	var did: String = report.district_id
	_grammar_reports[did] = report
	if not bool(ctx.get("mount", true)):
		return report
	var dresser := _ensure_grammar_dresser(hydrator)
	var placements: Array = []
	for socket: Dictionary in report.sockets:
		placements.append({
			"placement_id": socket.placement_id,
			"entry_id": socket.entry_id,
			"position": socket.position + Vector3.UP * float(socket.mount_lift),
			"yaw_rad": socket.yaw_rad,
			"scale": 1.0,
			"role": "m208_" + str(socket.role),
			"layer": "m208_" + str(socket.zone_id),
			"mount_interactive": socket.mount == "interactive",
			"dry_fluid_container": socket.dry_fluid_container,
			"collision_enabled": true,
			"priority_rank": int(socket.priority),
		})
	var mounted := dresser.mount_grammar_district(did, placements, report.layout_digest_sha256)
	report["static_draw_calls"] = int(mounted.get("static_draw_calls", 0))
	report["interactive_count"] = int(mounted.get("interactive_count", 0))
	report["static_instance_count"] = int(mounted.get("static_instance_count", 0))
	report["skipped_unbaked"] = int(mounted.get("skipped_unbaked", 0))
	report["mounted"] = mounted.get("ok", false)
	return report


func _ensure_grammar_dresser(hydrator: SeedAssetHydrator) -> SeedPropDresser:
	if _grammar_dresser == null or not is_instance_valid(_grammar_dresser):
		_grammar_dresser = SeedPropDresser.new()
		_grammar_dresser.name = "DistrictGrammarDresser"
		add_child(_grammar_dresser)
	if hydrator != null:
		_grammar_dresser.set_hydrator(hydrator)
	return _grammar_dresser


## Pure-data precinct solve. Context keys (all optional):
##   plan / atlas, support_fn(x, z, ref_y) -> {ok, y}, building_rects, soft_rects, corridors,
##   obstacles [{pos, radius}], extra_reject(pos, radius) -> String, pool, hydrator.
func plan_district_precinct(precinct: Dictionary, world_seed: int, context: Dictionary = {}) -> Dictionary:
	var grammar := load_district_grammar()
	if not grammar.get("ok", false):
		return grammar
	var profiles: Dictionary = grammar.profiles.profiles
	var profile_id := str(precinct.get("profile", ""))
	if not profiles.has(profile_id):
		return {"ok": false, "error": "unknown_profile", "profile": profile_id}
	var profile: Dictionary = profiles[profile_id]
	var frame := _grammar_frame(precinct, context)
	if not frame.get("ok", false):
		return frame
	var did: String = frame.district_id
	var settings: Dictionary = grammar.profiles.frame
	var reserved := _grammar_reserved(profile, frame)
	var raw := _grammar_expand(profile, frame, reserved)
	var pool: SeedWorldAssetPool = context.get("pool", null)
	if pool == null:
		if _grammar_pool == null:
			_grammar_pool = Expansion.WorldPool.shared()
		pool = _grammar_pool
	var support: Callable = context.get("support_fn", Callable())
	var hydrator: Object = context.get("hydrator", null)
	var keep_away: Dictionary = grammar.profiles.get("keep_away", {})
	var budget := int(settings.get("interactive_budget", 24))
	var setback: float = float(settings.wall_setback_m) if not frame.footprint.is_empty() else 0.0
	var accepted: Array[Dictionary] = []
	var rejected: Array[Dictionary] = []
	var zone_filled: Dictionary = {}
	var interactive := 0
	for socket: Dictionary in raw:
		var only_if: String = socket.get("only_if_unfilled", "")
		if not only_if.is_empty() and zone_filled.has(only_if):
			continue
		var role_id: String = socket.role
		var spec := _grammar_role_spec(grammar, role_id)
		if spec.is_empty():
			rejected.append(_grammar_reject(socket, "unknown_role"))
			continue
		var zone_tags: Array = socket.get("zone_tags", spec.get("zone_tags", profile.zone_tags))
		var palette := _grammar_palette(pool, spec, role_id, zone_tags, socket.covered, did, world_seed, hydrator)
		if palette.is_empty():
			rejected.append(_grammar_reject(socket, "no_semantic_candidate"))
			continue
		var entry: String = palette[_grammar_hash("%d|%s|%s" % [world_seed, did, socket.socket_id]) % palette.size()]
		var row := pool.get_entry(entry)
		var bounds: Array = row.get("boundsM", [1.0, 1.0, 1.0])
		var half := Vector2(float(bounds[0]) * 0.5, float(bounds[2]) * 0.5)
		var placed := _grammar_pose(socket, half, reserved, frame, settings)
		var uv: Vector2 = placed.uv
		var axes: Array = placed.axes
		var ext := _grammar_obb_extent(axes, half)
		var clearance := float(spec.get("clearance_m", 0.25))
		var reason := ""
		if absf(uv.x) + ext.x > float(frame.H) + 0.01 or uv.y - ext.y < setback - 0.001 or uv.y + ext.y > float(frame.D) + 0.01:
			reason = "outside_precinct"
		var anchors_ring: bool = spec.get("rust_socket_role", "") == "focal_landmark"
		if reason.is_empty():
			for shape: Dictionary in reserved:
				# A focal centred inside an event ring anchors it; the annulus stays open.
				if anchors_ring and shape.shape == "ring" and uv.distance_to(shape.center) <= float(shape.inner_r):
					continue
				if _grammar_shape_hits(shape, uv, axes, half, clearance):
					reason = str(shape.kind)
					break
		if reason.is_empty():
			for other: Dictionary in accepted:
				if _grammar_obb_overlap(uv, axes, half + Vector2.ONE * clearance * 0.5,
						other.local_uv, other.local_axes, other.half_extents + Vector2.ONE * 0.125):
					reason = "prop_overlap"
					break
				var away := float((keep_away.get(role_id, {}) as Dictionary).get(other.role,
						(keep_away.get(other.role, {}) as Dictionary).get(role_id, 0.0)))
				if away > 0.0 and uv.distance_to(other.local_uv) < away:
					reason = "keep_away"
					break
		var world_xz := _grammar_to_world(frame, uv)
		var radius := half.length()
		if reason.is_empty():
			reason = _grammar_world_reject(context, frame, world_xz, radius)
		var ground := {}
		if reason.is_empty():
			ground = _grammar_ground(support, frame, world_xz, uv, axes, half, settings)
			reason = str(ground.get("reason", ""))
		var mount: String = spec.get("mount", "static")
		if reason.is_empty() and mount == "interactive" and interactive >= budget:
			reason = "interactive_budget"
		if not reason.is_empty():
			rejected.append(_grammar_reject(socket, reason, entry))
			continue
		if mount == "interactive":
			interactive += 1
		zone_filled[socket.zone_id] = true
		var world_dir: Vector2 = frame.R * placed.facing.x + frame.F * placed.facing.y
		accepted.append({
			"socket_id": socket.socket_id,
			"placement_id": "%s/%s" % [did, socket.socket_id],
			"district_id": did,
			"profile": profile_id,
			"zone_id": socket.zone_id,
			"priority": socket.priority,
			"role": role_id,
			"rust_socket_role": spec.get("rust_socket_role", ""),
			"activity": spec.get("activity", ""),
			"entry_id": entry,
			"category": row.get("category", ""),
			"semantic_role": (row.get("world", {}) as Dictionary).get("role", ""),
			"mount": mount,
			"dry_fluid_container": spec.get("fluid", "forbid") == "dry_shell",
			"covered": socket.covered,
			"local_uv": uv,
			"local_axes": axes,
			"half_extents": half,
			"radius": radius,
			"position": Vector3(world_xz.x, float(ground.y), world_xz.y),
			"yaw_rad": atan2(world_dir.x, world_dir.y),
			"support_gap_m": float(ground.gap),
			"mount_lift": _grammar_mount_lift(hydrator, entry),
		})
	var lines := PackedStringArray()
	for socket: Dictionary in accepted:
		lines.append("%s|%s|%.3f|%.3f|%.3f|%.4f" % [socket.placement_id, socket.entry_id,
			socket.position.x, socket.position.y, socket.position.z, socket.yaw_rad])
	var reasons: Dictionary = {}
	for rec: Dictionary in rejected:
		reasons[rec.reason] = int(reasons.get(rec.reason, 0)) + 1
	return {
		"ok": true,
		"district_id": did,
		"profile": profile_id,
		"rust_archetype": profile.get("rust_archetype", ""),
		"zone_tags": profile.zone_tags,
		"world_seed": world_seed,
		"frame": frame,
		"reserved": reserved,
		"sockets": accepted,
		"placement_count": accepted.size(),
		"interactive_planned": interactive,
		"rejected": rejected,
		"rejected_count": rejected.size(),
		"rejected_by_reason": reasons,
		"layout_digest_sha256": "\n".join(lines).sha256_text(),
	}


func _grammar_reject(socket: Dictionary, reason: String, entry: String = "") -> Dictionary:
	return {"socket_id": socket.socket_id, "role": socket.role, "zone_id": socket.zone_id, "reason": reason, "entry_id": entry}


func _grammar_role_spec(grammar: Dictionary, role_id: String) -> Dictionary:
	var roles: Dictionary = grammar.roles.roles
	if not roles.has(role_id):
		return {}
	var spec: Dictionary = (grammar.roles.defaults as Dictionary).duplicate(true)
	var own: Dictionary = roles[role_id]
	for key: String in own.keys():
		if key == "tags_deny":
			spec[key] = (spec.get(key, []) as Array) + (own[key] as Array)
		else:
			spec[key] = own[key]
	return spec


## Local precinct frame: origin at the anchor facade centre, F = outward front, R = along facade.
func _grammar_frame(precinct: Dictionary, context: Dictionary) -> Dictionary:
	var front := str(precinct.get("front", "+z"))
	if not GRAMMAR_FRONTS.has(front):
		return {"ok": false, "error": "invalid_front", "front": front}
	var f: Vector2 = GRAMMAR_FRONTS[front]
	var frame := {
		"ok": true,
		"district_id": "m208_" + str(precinct.get("id", "")),
		"precinct_id": str(precinct.get("id", "")),
		"front": front,
		"F": f,
		"R": Vector2(f.y, -f.x),
		"H": float(precinct.get("frontage_half_width_m", 20.0)),
		"D": float(precinct.get("forecourt_depth_m", 20.0)),
		"water_edge": bool(precinct.get("water_edge", false)),
		"respect_hero_slice": bool(precinct.get("respect_hero_slice", false)),
		"door": precinct.get("door", {}),
		"footprint": {},
		"landmark_id": str(precinct.get("landmark_id", "")),
	}
	if precinct.has("origin"):
		var o := _vec3(precinct.origin)
		frame["origin"] = Vector2(o.x, o.z)
		frame["ref_y"] = o.y
		return frame
	if precinct.has("landmark_id"):
		var plan: Dictionary = context.get("plan", {})
		for lm: Dictionary in plan.get("landmarks", []):
			if str(lm.get("id", "")) != frame.landmark_id:
				continue
			var c := _vec3(lm.get("godot_pos", [0.0, 0.0, 0.0]))
			var env := _vec3(lm.get("envelope_m", [24.0, 16.0, 24.0]))
			var half_depth: float = env.z * 0.5 if absf(f.y) > 0.5 else env.x * 0.5
			frame["origin"] = Vector2(c.x, c.z) + f * half_depth
			frame["ref_y"] = c.y
			frame["footprint"] = {"x0": c.x - env.x * 0.5, "x1": c.x + env.x * 0.5, "z0": c.z - env.z * 0.5, "z1": c.z + env.z * 0.5}
			return frame
		return {"ok": false, "error": "landmark_not_in_plan", "landmark_id": frame.landmark_id}
	if precinct.has("site_id"):
		var atlas: Dictionary = context.get("atlas", {})
		for site: Dictionary in atlas.get("sites", []):
			if str(site.get("id", "")) != str(precinct.site_id):
				continue
			var off: Array = precinct.get("origin_offset_m", [0.0, 0.0])
			frame["origin"] = Vector2(float(site.get("x", 0.0)) + float(off[0]), float(site.get("z", 0.0)) + float(off[1]))
			frame["ref_y"] = float(site.get("elevation_m", 0.0))
			return frame
		return {"ok": false, "error": "site_not_in_atlas", "site_id": precinct.site_id}
	return {"ok": false, "error": "precinct_has_no_anchor"}


func _grammar_to_world(frame: Dictionary, uv: Vector2) -> Vector2:
	return frame.origin + frame.R * uv.x + frame.F * uv.y


static func _grammar_param(profile: Dictionary, raw: Variant) -> float:
	if raw is String:
		return float((profile.get("params", {}) as Dictionary).get(raw, 0.0))
	return float(raw)


## Reserved circulation, door aprons and event space as local axis-aligned rects or rings.
func _grammar_reserved(profile: Dictionary, frame: Dictionary) -> Array[Dictionary]:
	var h: float = frame.H
	var d: float = frame.D
	var out: Array[Dictionary] = []
	var door: Dictionary = frame.door if not (frame.door as Dictionary).is_empty() else profile.get("door_apron", {})
	if not frame.footprint.is_empty() or not (frame.door as Dictionary).is_empty():
		var du := float(door.get("u_m", 0.0))
		var dhw := float(door.get("half_width_m", 3.0))
		out.append({"id": "door_apron", "kind": "door_apron", "shape": "rect",
			"u0": du - dhw, "u1": du + dhw, "v0": -1.0, "v1": float(door.get("depth_m", 4.0))})
	for raw: Dictionary in profile.get("reserved", []):
		if raw.get("requires", "") == "water_edge" and not frame.water_edge:
			continue
		var shape := {"id": raw.id, "kind": raw.kind, "surface_hint": raw.get("surface_hint", "")}
		if raw.has("axis"):
			var hw := _grammar_param(profile, raw.get("half_width_m", 2.0))
			shape["half_width_m"] = hw
			shape["axis"] = raw.axis
			shape["shape"] = "rect"
			if raw.axis == "u":
				var cv: float = float(raw.at_v_m) if raw.has("at_v_m") else float(raw.get("at_v", 0.5)) * d
				shape["center"] = cv
				shape.merge({"u0": -h - 8.0, "u1": h + 8.0, "v0": cv - hw, "v1": cv + hw}, true)
			else:
				var cu: float = float(raw.at_u_m) if raw.has("at_u_m") else float(raw.get("at_u", 0.0)) * h
				shape["center"] = cu
				shape.merge({"u0": cu - hw, "u1": cu + hw,
					"v0": float(raw.get("v_from", 0.0)) * d - (1.0 if float(raw.get("v_from", 0.0)) <= 0.0 else 0.0),
					"v1": float(raw.get("v_to", 1.0)) * d + (8.0 if float(raw.get("v_to", 1.0)) >= 1.0 else 0.0)}, true)
		elif raw.has("rect_u"):
			shape["shape"] = "rect"
			shape.merge({"u0": float(raw.rect_u[0]) * h, "u1": float(raw.rect_u[1]) * h,
				"v0": float(raw.rect_v[0]) * d, "v1": float(raw.rect_v[1]) * d + (8.0 if float(raw.rect_v[1]) >= 1.0 else 0.0)}, true)
		else:
			shape["shape"] = "ring"
			shape["center"] = Vector2(float(raw.center[0]) * h, float(raw.center[1]) * d)
			shape["inner_r"] = _grammar_param(profile, raw.get("inner_r_m", 0.0))
			shape["outer_r"] = _grammar_param(profile, raw.get("outer_r_m", raw.get("radius_m", 3.0)))
		out.append(shape)
	return out


func _grammar_reserved_by_id(reserved: Array, id: String) -> Dictionary:
	for shape: Dictionary in reserved:
		if shape.id == id:
			return shape
	return {}


## Expand zone patterns into ordered raw sockets (zone priority, pattern order, index).
func _grammar_expand(profile: Dictionary, frame: Dictionary, reserved: Array[Dictionary]) -> Array[Dictionary]:
	var h: float = frame.H
	var d: float = frame.D
	var zones: Array = (profile.get("zones", []) as Array).duplicate()
	var order: Array = range(zones.size())
	order.sort_custom(func(a: int, b: int) -> bool:
		var pa := int(zones[a].get("priority", 100))
		var pb := int(zones[b].get("priority", 100))
		return pa < pb or (pa == pb and a < b))
	var focal_raw: Array = profile.get("focal", [0.0, 0.5])
	var focal := Vector2(float(focal_raw[0]) * h, float(focal_raw[1]) * d)
	var out: Array[Dictionary] = []
	for zi: int in order:
		var zone: Dictionary = zones[zi]
		if zone.get("requires", "") == "water_edge" and not frame.water_edge:
			continue
		var covered: bool = bool(zone.get("covered", false)) and bool(profile.get("colonnade_enclosure", false))
		var patterns: Array = zone.get("patterns", [])
		for pi: int in patterns.size():
			var pat: Dictionary = patterns[pi]
			var pts := _grammar_pattern_points(profile, pat, h, d, reserved)
			for k: int in pts.size():
				var pt: Dictionary = pts[k]
				var socket := {
					"socket_id": "%s.p%d.%02d" % [zone.id, pi, k],
					"zone_id": zone.id,
					"priority": int(zone.get("priority", 100)),
					"role": pat.role,
					"covered": covered,
					"uv": pt.uv,
					"facing": pat.get("facing", "away_from_facade"),
					"center": pt.get("center", Vector2.ZERO),
					"focal": focal,
				}
				for key: String in ["zone_tags", "only_if_unfilled"]:
					if pat.has(key):
						socket[key] = pat[key]
				if pat.has("at_v_lane_edge"):
					socket["lane_edge"] = {"lane": pat.at_v_lane_edge, "side": int(pat.get("lane_side", -1))}
				out.append(socket)
	return out


func _grammar_pattern_points(profile: Dictionary, pat: Dictionary, h: float, d: float, reserved: Array[Dictionary]) -> Array[Dictionary]:
	var pts: Array[Dictionary] = []
	var mirror := bool(pat.get("mirror", false))
	var at_v := func() -> float:
		if pat.has("at_v_edge_m"):
			return d - float(pat.at_v_edge_m)
		if pat.has("at_v_m"):
			return float(pat.at_v_m)
		return float(pat.get("at_v", 0.5)) * d
	match str(pat.get("type", "point")):
		"row":
			var pitch := maxf(_grammar_param(profile, pat.get("pitch_m", 4.0)), 0.5)
			var along_u: bool = pat.get("axis", "u") == "u"
			var scale: float = h if along_u else d
			var a := float(pat.get("from", -1.0)) * scale
			var b := float(pat.get("to", 1.0)) * scale
			if b + 1e-6 < a:
				return pts
			var n := int(floor((b - a) / pitch + 1e-6)) + 1
			var start := a + ((b - a) - float(n - 1) * pitch) * 0.5
			var fixed: float = at_v.call() if along_u else (float(pat.at_u_m) if pat.has("at_u_m") else float(pat.get("at_u", 0.0)) * h)
			for i: int in n:
				var s := start + float(i) * pitch
				pts.append({"uv": Vector2(s, fixed) if along_u else Vector2(fixed, s)})
			if mirror and not along_u:
				for i: int in n:
					pts.append({"uv": Vector2(-fixed, start + float(i) * pitch)})
			elif mirror:
				for i: int in n:
					pts.append({"uv": Vector2(-(start + float(i) * pitch), fixed)})
		"pairs":
			var axis_shape := _grammar_reserved_by_id(reserved, str(pat.get("offset_from_reserved", "")))
			var offset: float = float(axis_shape.get("half_width_m", 0.0)) + float(pat.get("offset_extra_m", 0.0)) \
					if not axis_shape.is_empty() else float(pat.get("offset_u_m", 3.0))
			var vs: Array[float] = []
			if pat.has("at_v_m"):
				vs.append(float(pat.at_v_m))
			else:
				var pitch_v := maxf(_grammar_param(profile, pat.get("pitch_m", 8.0)), 0.5)
				var a_v := float(pat.get("from", 0.0)) * d
				var b_v := float(pat.get("to", 1.0)) * d
				var n_v := int(floor((b_v - a_v) / pitch_v + 1e-6)) + 1 if b_v >= a_v else 0
				for i: int in n_v:
					vs.append(a_v + float(i) * pitch_v)
			for v: float in vs:
				pts.append({"uv": Vector2(-offset, v)})
				pts.append({"uv": Vector2(offset, v)})
		"ring":
			var c := Vector2(float(pat.center[0]) * h, float(pat.center[1]) * d)
			var r := _grammar_param(profile, pat.get("radius_m", 5.0))
			var count := maxi(int(pat.get("count_per_arc", 1)), 1)
			for arc: Array in pat.get("arcs", [[0.0, 360.0]]):
				for i: int in count:
					var t := 0.5 if count == 1 else float(i) / float(count - 1)
					var ang := deg_to_rad(lerpf(float(arc[0]), float(arc[1]), t))
					pts.append({"uv": c + Vector2(sin(ang), cos(ang)) * r, "center": c})
		"cluster":
			var grid: Array = pat.get("grid", [1, 1])
			var spacing: Array = pat.get("spacing_m", [2.0, 2.0])
			var centers: Array[Vector2] = [Vector2(float(pat.center[0]) * h, float(pat.center[1]) * d)]
			if mirror:
				centers.append(Vector2(-centers[0].x, centers[0].y))
			for cc: Vector2 in centers:
				for i: int in int(grid[0]):
					for j: int in int(grid[1]):
						pts.append({"uv": cc + Vector2((float(i) - (float(grid[0]) - 1.0) * 0.5) * float(spacing[0]),
							(float(j) - (float(grid[1]) - 1.0) * 0.5) * float(spacing[1]))})
		_:
			var u: float = float(pat.at_m[0]) if pat.has("at_m") else float(pat.get("at", [0.0, 0.5])[0]) * h
			var v: float = at_v.call() if (pat.has("at_v_edge_m") or pat.has("at_v_m")) \
					else (float(pat.at_m[1]) if pat.has("at_m") else float(pat.get("at", [0.0, 0.5])[1]) * d)
			pts.append({"uv": Vector2(u, v)})
			if mirror:
				pts.append({"uv": Vector2(-u, v)})
	return pts


func _grammar_facing(socket: Dictionary, uv: Vector2, reserved: Array) -> Vector2:
	var mode: String = socket.facing
	var dir := Vector2(0.0, 1.0)
	if mode.begins_with("toward_lane:"):
		var lane := _grammar_reserved_by_id(reserved, mode.get_slice(":", 1))
		if lane.get("axis", "") == "u":
			dir = Vector2(0.0, signf(float(lane.center) - uv.y))
		elif lane.get("axis", "") == "v":
			dir = Vector2(signf(float(lane.center) - uv.x), 0.0)
	else:
		match mode:
			"toward_facade":
				dir = Vector2(0.0, -1.0)
			"away_from_facade", "along_v":
				dir = Vector2(0.0, 1.0)
			"along_u":
				dir = Vector2(1.0, 0.0)
			"toward_axis":
				dir = Vector2(-signf(uv.x), 0.0)
			"away_from_axis":
				dir = Vector2(signf(uv.x), 0.0)
			"inward":
				dir = (socket.center as Vector2) - uv
			"toward_focal":
				dir = (socket.focal as Vector2) - uv
	if dir.length_squared() < 1e-8:
		dir = Vector2(0.0, -1.0)
	return dir.normalized()


## Final local pose: facing axes plus lane-edge snapping that depends on the chosen footprint.
func _grammar_pose(socket: Dictionary, half: Vector2, reserved: Array, frame: Dictionary, settings: Dictionary) -> Dictionary:
	var uv: Vector2 = socket.uv
	var lane_edge: Dictionary = socket.get("lane_edge", {})
	var lane := _grammar_reserved_by_id(reserved, str(lane_edge.get("lane", ""))) if not lane_edge.is_empty() else {}
	if not lane.is_empty() and lane.get("axis", "") == "u":
		var side := float(lane_edge.side)
		uv.y = float(lane.center) + side * (float(lane.half_width_m) + 1.0)
		var facing0 := _grammar_facing(socket, uv, reserved)
		var axes0 := [Vector2(facing0.y, -facing0.x), facing0]
		var ext0 := _grammar_obb_extent(axes0, half)
		uv.y = float(lane.center) + side * (float(lane.half_width_m) + float(settings.get("lane_edge_gap_m", 0.3)) + ext0.y)
	var facing := _grammar_facing(socket, uv, reserved)
	return {"uv": uv, "facing": facing, "axes": [Vector2(facing.y, -facing.x), facing]}


## Half extents of an oriented footprint along the local u / v axes. axes = [right, forward].
static func _grammar_obb_extent(axes: Array, half: Vector2) -> Vector2:
	var right: Vector2 = axes[0]
	var fwd: Vector2 = axes[1]
	return Vector2(absf(right.x) * half.x + absf(fwd.x) * half.y, absf(right.y) * half.x + absf(fwd.y) * half.y)


static func _grammar_obb_overlap(ca: Vector2, axes_a: Array, ha: Vector2, cb: Vector2, axes_b: Array, hb: Vector2) -> bool:
	var delta := cb - ca
	for axis: Vector2 in [axes_a[0], axes_a[1], axes_b[0], axes_b[1]]:
		var ra := absf((axes_a[0] as Vector2).dot(axis)) * ha.x + absf((axes_a[1] as Vector2).dot(axis)) * ha.y
		var rb := absf((axes_b[0] as Vector2).dot(axis)) * hb.x + absf((axes_b[1] as Vector2).dot(axis)) * hb.y
		if absf(delta.dot(axis)) >= ra + rb:
			return false
	return true


static func _grammar_shape_hits(shape: Dictionary, uv: Vector2, axes: Array, half: Vector2, clearance: float) -> bool:
	if shape.shape == "rect":
		var c := Vector2((float(shape.u0) + float(shape.u1)) * 0.5, (float(shape.v0) + float(shape.v1)) * 0.5)
		var h := Vector2((float(shape.u1) - float(shape.u0)) * 0.5, (float(shape.v1) - float(shape.v0)) * 0.5)
		return _grammar_obb_overlap(uv, axes, half + Vector2.ONE * clearance, c, [Vector2.RIGHT, Vector2.DOWN], h)
	# Nearest footprint point uses the extent along the radial direction; the farthest
	# point (inner disc test) uses the circumscribed radius.
	var to_c: Vector2 = uv - (shape.center as Vector2)
	var dist := to_c.length()
	var n := to_c / dist if dist > 1e-4 else Vector2(0.0, 1.0)
	var radial := absf((axes[0] as Vector2).dot(n)) * half.x + absf((axes[1] as Vector2).dot(n)) * half.y + clearance
	return dist + half.length() + clearance > float(shape.inner_r) and dist - radial < float(shape.outer_r)


## World-space context gates: other buildings (doorstep strip), soft exclusions, connector
## corridors, existing props and caller-supplied street / hero-slice rejections.
func _grammar_world_reject(context: Dictionary, frame: Dictionary, xz: Vector2, radius: float) -> String:
	var ref_y: float = frame.ref_y
	var own: String = frame.landmark_id
	for rect: Dictionary in context.get("building_rects", []):
		if not own.is_empty() and str(rect.get("id", "")) == own:
			continue
		if absf(ref_y - float(rect.get("y", ref_y))) > 4.0:
			continue
		var cx := clampf(xz.x, float(rect.x0), float(rect.x1))
		var cz := clampf(xz.y, float(rect.z0), float(rect.z1))
		if Vector2(xz.x - cx, xz.y - cz).length() < radius + 1.6:
			return "building_apron"
	for rect: Dictionary in context.get("soft_rects", []):
		if absf(ref_y - float(rect.get("y", ref_y))) > HEIGHT_OVERLAP_TOLERANCE_M:
			continue
		if xz.x >= float(rect.x0) - radius and xz.x <= float(rect.x1) + radius \
				and xz.y >= float(rect.z0) - radius and xz.y <= float(rect.z1) + radius:
			return "soft_exclusion"
	for cor: Dictionary in context.get("corridors", []):
		if ref_y < float(cor.y_min) or ref_y > float(cor.y_max):
			continue
		var rel: Vector2 = xz - (cor.from_xz as Vector2)
		var along: float = rel.dot(cor.dir)
		var across: float = absf(rel.dot(cor.perp))
		if along >= -3.8 - radius and along <= float(cor.len) + 3.8 + radius and across <= float(cor.half_width) + radius:
			return "vehicle_lane"
	for ob: Dictionary in context.get("obstacles", []):
		var op: Vector3 = ob.pos
		if absf(op.y - ref_y) > 4.0:
			continue
		if Vector2(op.x, op.z).distance_to(xz) < float(ob.radius) + radius + 0.25:
			return "occupied"
	var extra: Callable = context.get("extra_reject", Callable())
	if extra.is_valid():
		var why := str(extra.call(Vector3(xz.x, ref_y, xz.y), radius))
		if not why.is_empty():
			return why
	if frame.respect_hero_slice and xz.x >= HYDROMILL_SLICE_X_MIN and xz.x <= HYDROMILL_SLICE_X_MAX \
			and xz.y >= HYDROMILL_SLICE_Z_MIN and xz.y <= HYDROMILL_SLICE_Z_MAX \
			and SeedHydromillSliceComposer.point_in_protected_sightline(xz.x, xz.y, radius * 0.5):
		return "hero_sightline"
	return ""


## Footprint grounding: centre + 4 corners must be supported within the gap tolerance.
func _grammar_ground(support: Callable, frame: Dictionary, xz: Vector2, uv: Vector2, axes: Array, half: Vector2, settings: Dictionary) -> Dictionary:
	var ref_y: float = frame.ref_y
	if not support.is_valid():
		return {"y": ref_y, "gap": 0.0}
	var probes: Array[Vector2] = [uv]
	for su: float in [-0.9, 0.9]:
		for sv: float in [-0.9, 0.9]:
			probes.append(uv + (axes[0] as Vector2) * half.x * su + (axes[1] as Vector2) * half.y * sv)
	var lo := INF
	var hi := -INF
	for p: Vector2 in probes:
		var w := _grammar_to_world(frame, p)
		var s: Variant = support.call(w.x, w.y, ref_y)
		if not s is Dictionary or not bool(s.get("ok", false)) or not is_finite(float(s.get("y", NAN))):
			return {"reason": "unsupported"}
		lo = minf(lo, float(s.y))
		hi = maxf(hi, float(s.y))
	if hi - lo > float(settings.get("max_grounding_gap_m", 0.025)):
		return {"reason": "uneven_footing"}
	if absf(hi - ref_y) > float(settings.get("max_deck_offset_m", 3.0)):
		return {"reason": "off_deck"}
	return {"y": hi, "gap": hi - lo}


func _grammar_mount_lift(hydrator: Object, entry: String) -> float:
	if hydrator == null or not hydrator.has_method("get_formal_asset_metadata"):
		return 0.0
	var meta: Dictionary = hydrator.call("get_formal_asset_metadata", entry)
	var lo: Dictionary = meta.get("bounds", {}).get("min", {})
	var min_y := float(lo.get("y", 0.0))
	return -min_y if is_finite(min_y) else 0.0


## Reviewed semantic palette for one role inside one precinct. The eligible set depends only
## on the role, zone tags and colonnade cover; the palette subset is keyed by seed + district.
func _grammar_palette(pool: SeedWorldAssetPool, spec: Dictionary, role_id: String, zone_tags: Array, covered: bool,
		district_id: String, world_seed: int, hydrator: Object = null) -> PackedStringArray:
	var zones := PackedStringArray(zone_tags)
	var eligible_key := "%s|%s|%s|%s" % [role_id, ",".join(zones), covered, hydrator != null]
	if not _grammar_palettes.has(eligible_key):
		_grammar_palettes[eligible_key] = _grammar_eligible(pool, spec, zones, covered, hydrator)
	var eligible: PackedStringArray = _grammar_palettes[eligible_key]
	var limit := maxi(int(spec.get("palette_size", 2)), 1)
	if eligible.size() <= limit:
		return eligible
	var ranked: Array = Array(eligible)
	var key_of := func(id: String) -> int:
		return _grammar_hash("%d|%s|%s|%s" % [world_seed, district_id, role_id, id])
	ranked.sort_custom(func(a: String, b: String) -> bool:
		var ka: int = key_of.call(a)
		var kb: int = key_of.call(b)
		return ka < kb or (ka == kb and a < b))
	var palette := PackedStringArray(ranked.slice(0, limit))
	palette.sort()
	return palette


## With a hydrator, rows also need a current bake (`SeedWorldAssetPool.bake_rejection`), the
## same evidence SeedCityExpansion measures before it mounts reviewed geometry.
func _grammar_eligible(pool: SeedWorldAssetPool, spec: Dictionary, zones: PackedStringArray, covered: bool, hydrator: Object = null) -> PackedStringArray:
	var surfaces: Array = (spec.get("surfaces", ["ground"]) as Array).duplicate()
	var covered_surface := str(spec.get("covered_surface", ""))
	if not covered_surface.is_empty() and not covered:
		surfaces.erase(covered_surface)
	var max_b: Array = spec.get("max_bounds_m", [3.4, 4.6, 3.4])
	var deny: Array = spec.get("tags_deny", [])
	var any_of: Array = spec.get("tags_any", [])
	var canonical: Array = spec.get("canonical", [])
	var fluid := str(spec.get("fluid", "forbid"))
	var static_mount: bool = spec.get("mount", "static") == "static"
	var mode := str(spec.get("integration_mode", "socket"))
	var seen: Dictionary = {}
	var found := PackedStringArray()
	for query_spec: String in spec.get("queries", []):
		for zone: String in zones:
			var query := {"category": query_spec.get_slice("/", 0), "role": query_spec.get_slice("/", 1), "zone": zone, "mode": mode}
			for row: Dictionary in pool.query_candidates(query):
				var id: String = row.get("assetId", "")
				if seen.has(id):
					continue
				seen[id] = true
				if not _grammar_row_eligible(pool, row, surfaces, max_b, deny, any_of, canonical, fluid, static_mount, mode):
					continue
				if hydrator != null and hydrator.has_method("get_formal_asset_metadata") \
						and not pool.bake_rejection(row, hydrator.call("get_formal_asset_metadata", id)).is_empty():
					continue
				found.append(id)
	var preferred := PackedStringArray()
	for id: String in canonical:
		if found.has(id):
			preferred.append(id)
	if not preferred.is_empty():
		return preferred
	found.sort()
	return found


func _grammar_row_eligible(pool: SeedWorldAssetPool, row: Dictionary, surfaces: Array, max_b: Array, deny: Array,
		any_of: Array, canonical: Array, fluid: String, static_mount: bool, mode: String) -> bool:
	var id: String = row.get("assetId", "")
	var world: Dictionary = row.get("world", {})
	var placement: Dictionary = world.get("placement", {})
	if row.get("reviewStatus") != "reviewed" or bool(row.get("previewOnlyMesh", true)) or row.get("scaleSemantic") != null:
		return false
	if pool.world_mesh_route(id) != Expansion.WorldPool.WORLD_MESH:
		return false
	if (world.get("integration", {}) as Dictionary).get("mode") != mode or world.get("rarity") == "unique":
		return false
	if not str(placement.get("surface", "")) in surfaces:
		return false
	var bounds: Array = row.get("boundsM", [])
	if bounds.size() != 3:
		return false
	for i: int in 3:
		if float(bounds[i]) <= 0.0 or float(bounds[i]) > float(max_b[i]):
			return false
	var reg := _grammar_registry_row(id)
	if reg.is_empty() or str(reg.get("glbRelPath", "")).is_empty() or reg.get("worldBakeRoute", "") != Expansion.WorldPool.WORLD_MESH:
		return false
	var has_fluid := bool(reg.get("hasFluidContainers", false))
	if (fluid == "forbid" and has_fluid) or (fluid == "dry_shell" and not has_fluid):
		return false
	if static_mount and bool(reg.get("hasClothParts", false)):
		return false
	var tags: Array = reg.get("tags", [])
	for tag: String in deny:
		if tag in tags:
			return false
	if not any_of.is_empty() and not id in canonical:
		var hit := false
		for tag: String in any_of:
			if tag in tags:
				hit = true
				break
		if not hit:
			return false
	return true


## Live context derived from the legacy Capital dressing state (exclusions, corridors, props).
func _grammar_live_context(hydrator: SeedAssetHydrator) -> Dictionary:
	var obstacles: Array = []
	for rec: Dictionary in _placed_props:
		obstacles.append({"pos": rec.pos, "radius": float(rec.get("footprint_radius", 0.8))})
	var terraces: Array = _terraces_ref
	var support := func(px: float, pz: float, ref_y: float) -> Dictionary:
		if _relief_v5_active:
			return _v5_query_support(px, pz, ref_y)
		var t := _find_terrace_at(px, pz, ref_y, terraces)
		if t.is_empty() or _has_strictly_higher_terrace_at(px, pz, float(t.top_y), terraces):
			return {"ok": false}
		return {"ok": true, "y": float(t.top_y)}
	var extra := func(pos: Vector3, radius: float) -> String:
		if not _relief_v5_active:
			return ""
		if _v5_point_in_cut_polygons(pos.x, pos.z, radius + 0.35):
			return "relief_cut"
		if _v5_point_in_protected_volumes(pos, radius) or _v5_point_in_underpass_clearances(pos, radius):
			return "protected_volume"
		if _v5_point_on_any_street_carriageway(pos, radius):
			return "vehicle_lane"
		return ""
	return {
		"hydrator": hydrator,
		"support_fn": support,
		"building_rects": _building_exclusions,
		"soft_rects": _soft_exclusions,
		"corridors": _connector_corridors,
		"obstacles": obstacles,
		"extra_reject": extra,
	}

class_name SeedCapitalInteriorAndPatrol
extends RefCounted

## 4 non-pilot capitals depth (copperanvil, emeraldbough, ironthorn, morningstar),
## 14-archetype ground-floor interior dressing with Rust room_kit clearance parity,
## and wilderness bridge / water-crossing / monster-camp NPC patrol & caravan routing.

const MIN_DOOR_CLEAR_WIDTH_M: float = 0.80
const MIN_DOOR_CLEAR_HEIGHT_M: float = 1.90
const MIN_DOOR_SWING_RADIUS_M: float = 1.25
const DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M: float = 1.50
const DEFAULT_WINDOW_SILL_Y_M: float = 0.95
const MIN_HEARTH_RUG_SEPARATION_M: float = 0.65
const CAMP_DETOUR_BUFFER_M: float = 18.0
const RAID_INTERCEPT_RADIUS_M: float = 140.0

const ROOM_ARCHETYPES_14: Array[String] = [
	"tavern_inn",
	"blacksmith_forge",
	"alchemist_apothecary",
	"library_study",
	"noble_hall",
	"peasant_home",
	"kitchen_bakery",
	"shop_market_interior",
	"temple_shrine",
	"guardhouse_barracks",
	"warehouse_cellar",
	"bathhouse_courtyard",
	"guild_hall",
	"harbor_customs_dock",
]

const NON_PILOT_CAPITAL_PROFILES: Dictionary = {
	"capital_copperanvil_ironvein": {
		"short_id": "copperanvil",
		"display_name": "Ironvein",
		"center": Vector3(-4370.0, 128.0, -1790.0),
		"bounds_xz": [-4630.0, -2050.0, -4110.0, -1530.0],
		"radius_m": 220.0,
		"biome_id": "terracotta_canyon",
		"faction_id": "iron_anvil_guild",
		"signature_precinct": "ironvein_assay_foundry_plaza",
		"landmarks": [
			{"id": "CA01", "building_id": "bld_ca_granite_twin_causeway", "role": "bridge_span"},
			{"id": "CA02", "building_id": "bld_ca_forge_n_01", "role": "artisan_workshop"},
			{"id": "CA03", "building_id": "bld_ca_assay_n_01", "role": "civic_landmark"},
			{"id": "CA04", "building_id": "bld_ca_assay_n_02", "role": "artisan_workshop"},
			{"id": "CA06", "building_id": "bld_ca_blast_mint_armory", "role": "guild_hall"},
			{"id": "CA08", "building_id": "bld_ca_stone_vault_alehall", "role": "tavern_inn"},
		],
		"faction_events": [
			{"event_id": "ca_furnace_delivery", "rep_delta": 12, "price_delta_bps": -400, "summary": "Assay foundry ore quota fulfilled."},
			{"event_id": "ca_bridge_raider_repel", "rep_delta": 18, "price_delta_bps": -600, "summary": "Granite Twin Causeway cleared of kobold sappers."},
			{"event_id": "ca_smelter_embargo", "rep_delta": -10, "price_delta_bps": 700, "summary": "Smelter guild suspends ingot discounts during shortage."},
		],
		"market_specialties": [
			{"item_id": "iron_ingot", "base_price": 24, "supply_tier": "abundant"},
			{"item_id": "copper_ore", "base_price": 14, "supply_tier": "abundant"},
			{"item_id": "ember_shard", "base_price": 32, "supply_tier": "normal"},
			{"item_id": "quenched_greataxe", "base_price": 96, "supply_tier": "rare"},
		],
	},
	"capital_emeraldbough_whitebirch": {
		"short_id": "emeraldbough",
		"display_name": "Whitebirch",
		"center": Vector3(4360.0, 52.0, -2020.0),
		"bounds_xz": [4120.0, -2260.0, 4600.0, -1780.0],
		"radius_m": 204.0,
		"biome_id": "whispering_forest",
		"faction_id": "morningstar_guild",
		"signature_precinct": "whitebirch_conservatory_terrace",
		"landmarks": [
			{"id": "EB01", "building_id": "bld_eb_living_bough_gatehouse", "role": "monument_gate"},
			{"id": "EB02", "building_id": "bld_eb_prom_n_01", "role": "tavern_inn"},
			{"id": "EB03", "building_id": "bld_eb_canopy_lantern_bridge", "role": "bridge_span"},
			{"id": "EB04", "building_id": "bld_eb_conservatory_herbarium", "role": "civic_landmark"},
			{"id": "EB07", "building_id": "bld_eb_rootwoven_council_spire", "role": "guild_hall"},
			{"id": "EB08", "building_id": "bld_eb_silvermirror_moon_pavilion", "role": "temple_shrine"},
		],
		"faction_events": [
			{"event_id": "eb_moonwell_stewardship", "rep_delta": 14, "price_delta_bps": -450, "summary": "Herbarium tonic reserves replenished."},
			{"event_id": "eb_spider_hollow_purge", "rep_delta": 20, "price_delta_bps": -650, "summary": "Venomsilk brood cleared off the forest lane."},
			{"event_id": "eb_timber_poaching_fine", "rep_delta": -12, "price_delta_bps": 650, "summary": "Canopy wardens levy surcharge for poached heartwood."},
		],
		"market_specialties": [
			{"item_id": "moonlight_herb", "base_price": 16, "supply_tier": "abundant"},
			{"item_id": "silver_tea_leaf", "base_price": 22, "supply_tier": "abundant"},
			{"item_id": "silk_bolt", "base_price": 38, "supply_tier": "normal"},
			{"item_id": "apothecary_elixir", "base_price": 54, "supply_tier": "rare"},
		],
	},
	"capital_ironthorn_frostgate": {
		"short_id": "ironthorn",
		"display_name": "Frostgate",
		"center": Vector3(-950.0, 208.0, -5440.0),
		"bounds_xz": [-1210.0, -5700.0, -690.0, -5180.0],
		"radius_m": 224.0,
		"biome_id": "alpine_snowpeak",
		"faction_id": "cinder_garrison",
		"signature_precinct": "frostgate_muster_plaza",
		"landmarks": [
			{"id": "IT01", "building_id": "bld_it_twin_turret_portcullis_gatehouse", "role": "monument_gate"},
			{"id": "IT02", "building_id": "bld_it_frostpass_portcullis_tollgate", "role": "rampart_gatehouse"},
			{"id": "IT03", "building_id": "bld_it_sup_wn_01", "role": "guardhouse_barracks"},
			{"id": "IT04", "building_id": "bld_it_sup_wn_02", "role": "commercial_shophouse"},
			{"id": "IT07", "building_id": "bld_it_heavy_timber_hunters_hall", "role": "guild_hall"},
			{"id": "IT08", "building_id": "bld_it_heated_stone_stables", "role": "warehouse_cellar"},
		],
		"faction_events": [
			{"event_id": "it_beacon_resupply", "rep_delta": 15, "price_delta_bps": -500, "summary": "Ridge watchtowers stocked with lamp oil and pelts."},
			{"event_id": "it_wolf_pack_culled", "rep_delta": 22, "price_delta_bps": -700, "summary": "Frost wolf alpha driven away from White Horn Pass."},
			{"event_id": "it_toll_evasion", "rep_delta": -14, "price_delta_bps": 800, "summary": "Garrison raises inspection tariff on unregistered carts."},
		],
		"market_specialties": [
			{"item_id": "winter_pelt", "base_price": 26, "supply_tier": "abundant"},
			{"item_id": "frost_crystal", "base_price": 40, "supply_tier": "normal"},
			{"item_id": "salted_venison", "base_price": 12, "supply_tier": "abundant"},
			{"item_id": "ironthorn_halberd", "base_price": 112, "supply_tier": "rare"},
		],
	},
	"capital_morningstar_dawncrest": {
		"short_id": "morningstar",
		"display_name": "Dawncrest",
		"center": Vector3(4020.0, 18.0, 880.0),
		"bounds_xz": [3740.0, 600.0, 4300.0, 1160.0],
		"radius_m": 238.0,
		"biome_id": "wildflower_meadow",
		"faction_id": "morningstar_guild",
		"signature_precinct": "dawncrest_sunmeadow_market_ring",
		"landmarks": [
			{"id": "MS01", "building_id": "bld_ms_twin_arch_rivergate", "role": "monument_gate"},
			{"id": "MS02", "building_id": "bld_ms_prom_n_04", "role": "market_arcade"},
			{"id": "MS03", "building_id": "bld_ms_stepped_vault_auction_hall", "role": "civic_landmark"},
			{"id": "MS05", "building_id": "bld_ms_sun_crown_chancery", "role": "noble_hall"},
			{"id": "MS06", "building_id": "bld_ms_griffin_chancery_manor", "role": "noble_hall"},
			{"id": "MS08", "building_id": "bld_ms_abbey_meadery_cloister", "role": "tavern_inn"},
		],
		"faction_events": [
			{"event_id": "ms_grain_convoy_escort", "rep_delta": 16, "price_delta_bps": -500, "summary": "Morningstar grain convoy arrived intact across Dawnwater bridge."},
			{"event_id": "ms_bandit_watch_cleared", "rep_delta": 18, "price_delta_bps": -600, "summary": "Ruined watchpost bandits dispersed off the grain road."},
			{"event_id": "ms_auction_default", "rep_delta": -10, "price_delta_bps": 600, "summary": "Chancery tightens credit after missed guild auction bond."},
		],
		"market_specialties": [
			{"item_id": "grain_sack", "base_price": 10, "supply_tier": "abundant"},
			{"item_id": "abbey_mead", "base_price": 18, "supply_tier": "abundant"},
			{"item_id": "gilded_tapestry", "base_price": 68, "supply_tier": "normal"},
			{"item_id": "royal_signet_seal", "base_price": 124, "supply_tier": "rare"},
		],
	},
}

# Verified world_glb room kits matching all 14 Rust room_placement archetypes.
# Room coordinate convention: centered at (0, 0, 0), entrance door at (0, 0, +half_d),
# window on the north/west wall at (-half_w, 0, -0.5) casting light cone depth 1.50m into room.
const INTERIOR_ROOM_KITS: Dictionary = {
	"tavern_inn": [
		{"entry": "c1_furn_roasting_spit_tavern_hearth", "offset": Vector3(0.0, 0.0, -3.2), "yaw": 0.0, "half": Vector2(0.95, 0.65), "role": "hearth", "is_hearth": true},
		{"entry": "c1_furn_ironwood_riveted_bar_counter", "offset": Vector3(-2.4, 0.0, -1.6), "yaw": 1.57, "half": Vector2(0.90, 0.45), "role": "counter"},
		{"entry": "c1_furn_trestle_feast_dining_table", "offset": Vector3(2.2, 0.0, -0.6), "yaw": 0.0, "half": Vector2(1.00, 0.60), "role": "dining_table"},
		{"entry": "c1_furn_octagonal_oak_ale_cask_rack", "offset": Vector3(-2.8, 0.0, -3.0), "yaw": 0.0, "half": Vector2(0.60, 0.50), "role": "storage"},
		{"entry": "c3_sk_furn_madder_carpet_low_feast_table", "offset": Vector3(0.0, 0.0, 0.2), "yaw": 0.0, "half": Vector2(0.95, 0.70), "role": "rug_table", "is_rug": true},
	],
	"blacksmith_forge": [
		{"entry": "c1_furn_dwarven_bellows_forge_anvil", "offset": Vector3(-2.0, 0.0, -2.8), "yaw": 0.0, "half": Vector2(0.90, 0.70), "role": "hearth", "is_hearth": true},
		{"entry": "c11_mch_twin_gear_bellows_forge", "offset": Vector3(2.1, 0.0, -2.8), "yaw": 0.0, "half": Vector2(0.85, 0.65), "role": "workbench"},
		{"entry": "c3_ca_furn_geothermal_slag_brazier_lamp", "offset": Vector3(2.8, 0.0, 1.4), "yaw": 0.0, "half": Vector2(0.40, 0.40), "role": "lamp"},
		{"entry": "c1_furn_oak_abacus_shop_counter", "offset": Vector3(-2.3, 0.0, 1.2), "yaw": 0.0, "half": Vector2(0.85, 0.42), "role": "counter"},
	],
	"alchemist_apothecary": [
		{"entry": "c1_furn_clockwork_alchemical_workbench", "offset": Vector3(0.0, 0.0, -2.8), "yaw": 0.0, "half": Vector2(0.95, 0.55), "role": "workbench"},
		{"entry": "c1_furn_apothecary_herb_drawer_cabinet", "offset": Vector3(2.8, 0.0, -2.4), "yaw": -1.57, "half": Vector2(0.85, 0.42), "role": "tall_shelf", "tall": true},
		{"entry": "c11_mch_alchemy_copper_still_tower", "offset": Vector3(-2.4, 0.0, -2.6), "yaw": 0.0, "half": Vector2(0.65, 0.65), "role": "hearth", "is_hearth": true},
		{"entry": "c3_eb_furn_moonstone_lotus_hanging_lamp", "offset": Vector3(0.0, 2.2, 0.0), "yaw": 0.0, "half": Vector2(0.35, 0.35), "role": "lamp"},
	],
	"library_study": [
		{"entry": "c3_as_furn_celestial_scroll_pigeonhole_rack", "offset": Vector3(2.8, 0.0, -2.4), "yaw": -1.57, "half": Vector2(0.85, 0.45), "role": "tall_shelf", "tall": true},
		{"entry": "c3_ms_furn_royal_seal_oak_high_desk", "offset": Vector3(0.0, 0.0, -2.4), "yaw": 0.0, "half": Vector2(0.90, 0.55), "role": "desk"},
		{"entry": "c1_furn_brass_six_arm_candelabra", "offset": Vector3(-2.2, 0.0, -2.6), "yaw": 0.0, "half": Vector2(0.35, 0.35), "role": "lamp"},
		{"entry": "c3_sk_furn_madder_carpet_low_feast_table", "offset": Vector3(0.0, 0.0, 0.4), "yaw": 0.0, "half": Vector2(0.90, 0.65), "role": "rug_table", "is_rug": true},
	],
	"noble_hall": [
		{"entry": "c3_ms_furn_stained_heraldic_hearth", "offset": Vector3(0.0, 0.0, -3.4), "yaw": 0.0, "half": Vector2(1.05, 0.60), "role": "hearth", "is_hearth": true},
		{"entry": "c3_ms_furn_royal_seal_oak_high_desk", "offset": Vector3(2.4, 0.0, -2.2), "yaw": -0.4, "half": Vector2(0.90, 0.52), "role": "desk"},
		{"entry": "c1_furn_brass_six_arm_candelabra", "offset": Vector3(-2.6, 0.0, -2.2), "yaw": 0.0, "half": Vector2(0.35, 0.35), "role": "lamp"},
		{"entry": "c3_sk_furn_madder_carpet_low_feast_table", "offset": Vector3(0.0, 0.0, 0.2), "yaw": 0.0, "half": Vector2(1.00, 0.72), "role": "rug_table", "is_rug": true},
	],
	"peasant_home": [
		{"entry": "c1_furn_masonry_copperpot_cooking_hearth", "offset": Vector3(-1.8, 0.0, -2.8), "yaw": 0.0, "half": Vector2(0.80, 0.60), "role": "hearth", "is_hearth": true},
		{"entry": "c1_furn_pine_traveler_bunk_bed", "offset": Vector3(2.3, 0.0, -2.4), "yaw": -1.57, "half": Vector2(0.95, 0.55), "role": "bed"},
		{"entry": "c1_furn_embroidered_companion_pet_bed", "offset": Vector3(-2.2, 0.0, 0.8), "yaw": 0.0, "half": Vector2(0.55, 0.45), "role": "rug_pet", "is_rug": true},
		{"entry": "c10_rdw_shaded_traveler_bench", "offset": Vector3(2.2, 0.0, 1.0), "yaw": 1.57, "half": Vector2(0.75, 0.38), "role": "seating"},
	],
	"kitchen_bakery": [
		{"entry": "c1_furn_masonry_copperpot_cooking_hearth", "offset": Vector3(0.0, 0.0, -3.1), "yaw": 0.0, "half": Vector2(0.90, 0.60), "role": "hearth", "is_hearth": true},
		{"entry": "c10_urb_clayjar_pickle_counter", "offset": Vector3(-2.3, 0.0, -1.8), "yaw": 1.57, "half": Vector2(0.85, 0.45), "role": "counter"},
		{"entry": "c1_furn_trestle_feast_dining_table", "offset": Vector3(2.2, 0.0, -1.4), "yaw": 0.0, "half": Vector2(0.90, 0.55), "role": "workbench"},
		{"entry": "c1_furn_octagonal_oak_ale_cask_rack", "offset": Vector3(2.6, 0.0, -3.1), "yaw": 0.0, "half": Vector2(0.58, 0.48), "role": "storage"},
	],
	"shop_market_interior": [
		{"entry": "c1_furn_oak_abacus_shop_counter", "offset": Vector3(0.0, 0.0, -1.8), "yaw": 0.0, "half": Vector2(1.00, 0.45), "role": "counter"},
		{"entry": "c1_furn_tiered_curio_display_shelf", "offset": Vector3(2.8, 0.0, -2.5), "yaw": -1.57, "half": Vector2(0.85, 0.42), "role": "tall_shelf", "tall": true},
		{"entry": "c3_eb_furn_vine_inlaid_silk_display_rack", "offset": Vector3(-2.5, 0.0, -2.4), "yaw": 0.5, "half": Vector2(0.75, 0.42), "role": "display"},
		{"entry": "c10_urb_cloth_bolt_upright_rack", "offset": Vector3(2.5, 0.0, 1.2), "yaw": -0.3, "half": Vector2(0.55, 0.42), "role": "display"},
	],
	"temple_shrine": [
		{"entry": "c10_run_stone_hand_brazier", "offset": Vector3(-1.8, 0.0, -2.6), "yaw": 0.0, "half": Vector2(0.45, 0.45), "role": "hearth", "is_hearth": true},
		{"entry": "c10_run_stone_hand_brazier", "offset": Vector3(1.8, 0.0, -2.6), "yaw": 0.0, "half": Vector2(0.45, 0.45), "role": "hearth", "is_hearth": true},
		{"entry": "c1_furn_brass_six_arm_candelabra", "offset": Vector3(0.0, 0.0, -3.2), "yaw": 0.0, "half": Vector2(0.40, 0.40), "role": "altar_light"},
		{"entry": "c10_urb_stoneslab_alley_bench", "offset": Vector3(0.0, 0.0, 0.2), "yaw": 0.0, "half": Vector2(0.95, 0.40), "role": "seating"},
	],
	"guardhouse_barracks": [
		{"entry": "c3_it_furn_wolfpelt_bunk_alcove_bed", "offset": Vector3(-2.5, 0.0, -2.6), "yaw": 0.0, "half": Vector2(0.90, 0.58), "role": "bed"},
		{"entry": "c3_it_furn_ironbound_pine_feast_bench_table", "offset": Vector3(2.1, 0.0, -1.6), "yaw": 0.0, "half": Vector2(0.95, 0.55), "role": "dining_table"},
		{"entry": "c1_furn_carved_guild_standing_signboard", "offset": Vector3(2.6, 0.0, 1.4), "yaw": -0.6, "half": Vector2(0.45, 0.35), "role": "duty_board"},
		{"entry": "c3_ca_furn_riveted_strongbox_vault_counter", "offset": Vector3(-2.3, 0.0, 1.0), "yaw": 0.0, "half": Vector2(0.80, 0.45), "role": "armory_counter"},
	],
	"warehouse_cellar": [
		{"entry": "c1_furn_octagonal_oak_ale_cask_rack", "offset": Vector3(-2.5, 0.0, -2.6), "yaw": 0.0, "half": Vector2(0.70, 0.55), "role": "storage"},
		{"entry": "c1_furn_mithril_clasped_camphor_chest", "offset": Vector3(2.4, 0.0, -2.6), "yaw": -0.4, "half": Vector2(0.70, 0.48), "role": "storage"},
		{"entry": "c11_mch_treadle_shuttle_loom", "offset": Vector3(2.3, 0.0, 0.8), "yaw": -1.57, "half": Vector2(0.82, 0.55), "role": "workbench"},
		{"entry": "c10_urb_beam_paper_lantern_row", "offset": Vector3(0.0, 2.3, -1.0), "yaw": 0.0, "half": Vector2(0.60, 0.25), "role": "lamp"},
	],
	"bathhouse_courtyard": [
		{"entry": "c10_alp_hotspring_steam_pool", "offset": Vector3(0.0, 0.0, -2.4), "yaw": 0.0, "half": Vector2(1.25, 0.95), "role": "basin"},
		{"entry": "c10_run_spring_bamboo_water_basin", "offset": Vector3(-2.6, 0.0, 0.4), "yaw": 0.5, "half": Vector2(0.55, 0.55), "role": "basin"},
		{"entry": "c10_rdw_shaded_traveler_bench", "offset": Vector3(2.6, 0.0, 0.5), "yaw": -1.57, "half": Vector2(0.78, 0.38), "role": "seating"},
		{"entry": "c3_eb_furn_moonstone_lotus_hanging_lamp", "offset": Vector3(0.0, 2.2, 0.0), "yaw": 0.0, "half": Vector2(0.35, 0.35), "role": "lamp"},
	],
	"guild_hall": [
		{"entry": "c3_gh_furn_mahogany_sextant_chart_table", "offset": Vector3(0.0, 0.0, -2.1), "yaw": 0.0, "half": Vector2(1.00, 0.65), "role": "chart_table"},
		{"entry": "c1_furn_carved_guild_standing_signboard", "offset": Vector3(-2.7, 0.0, -2.2), "yaw": 0.4, "half": Vector2(0.45, 0.35), "role": "quest_board"},
		{"entry": "c11_mch_gem_cutting_water_bench", "offset": Vector3(2.5, 0.0, -2.4), "yaw": -0.5, "half": Vector2(0.80, 0.52), "role": "workbench"},
		{"entry": "c3_gh_furn_shipwheel_brass_lantern_chandelier", "offset": Vector3(0.0, 2.4, -0.8), "yaw": 0.0, "half": Vector2(0.45, 0.45), "role": "lamp"},
		{"entry": "c10_urb_archway_bunting_banner", "offset": Vector3(0.0, 2.3, 2.6), "yaw": 0.0, "half": Vector2(0.85, 0.15), "role": "banner"},
	],
	"harbor_customs_dock": [
		{"entry": "c3_pi_furn_driftwood_pearl_barter_counter", "offset": Vector3(0.0, 0.0, -2.0), "yaw": 0.0, "half": Vector2(1.00, 0.48), "role": "counter"},
		{"entry": "c3_ca_furn_riveted_strongbox_vault_counter", "offset": Vector3(2.6, 0.0, -2.5), "yaw": -1.57, "half": Vector2(0.82, 0.46), "role": "vault"},
		{"entry": "c1_furn_mithril_clasped_camphor_chest", "offset": Vector3(-2.5, 0.0, -2.6), "yaw": 0.3, "half": Vector2(0.70, 0.48), "role": "storage"},
		{"entry": "c3_gh_furn_shipwheel_brass_lantern_chandelier", "offset": Vector3(0.0, 2.4, -0.4), "yaw": 0.0, "half": Vector2(0.45, 0.45), "role": "lamp"},
	],
}

const CAPITAL_BUILDING_ROLE_TO_ROOM: Dictionary = {
	"tavern_inn": "tavern_inn",
	"artisan_workshop": "blacksmith_forge",
	"commercial_shophouse": "shop_market_interior",
	"market_arcade": "shop_market_interior",
	"guild_hall": "guild_hall",
	"civic_landmark": "library_study",
	"noble_manor": "noble_hall",
	"domed_civic_hall": "noble_hall",
	"temple_shrine": "temple_shrine",
	"guardhouse_barracks": "guardhouse_barracks",
	"rampart_gatehouse": "guardhouse_barracks",
	"watchtower": "guardhouse_barracks",
	"warehouse_cellar": "warehouse_cellar",
	"customs_hall": "harbor_customs_dock",
	"residential_rowhouse": "peasant_home",
}


static func get_non_pilot_capital_ids() -> Array[String]:
	var ids: Array[String] = []
	for k: Variant in NON_PILOT_CAPITAL_PROFILES.keys():
		ids.append(str(k))
	ids.sort()
	return ids


static func get_capital_profile(capital_id: String) -> Dictionary:
	var clean: String = capital_id.strip_edges().to_lower()
	if NON_PILOT_CAPITAL_PROFILES.has(clean):
		return (NON_PILOT_CAPITAL_PROFILES[clean] as Dictionary).duplicate(true)
	for k: Variant in NON_PILOT_CAPITAL_PROFILES.keys():
		var prof: Dictionary = NON_PILOT_CAPITAL_PROFILES[k] as Dictionary
		if str(prof.get("short_id", "")) == clean:
			return prof.duplicate(true)
	return {}


static func get_capital_market_specialties(capital_id: String) -> Array[Dictionary]:
	var prof: Dictionary = get_capital_profile(capital_id)
	var out: Array[Dictionary] = []
	for item_v: Variant in (prof.get("market_specialties", []) as Array):
		if item_v is Dictionary:
			out.append((item_v as Dictionary).duplicate(true))
	return out


static func evaluate_capital_faction_event(capital_id: String, event_id: String, standing: int = 0) -> Dictionary:
	var prof: Dictionary = get_capital_profile(capital_id)
	if prof.is_empty():
		return {"ok": false, "reason": "unknown_capital"}
	var clean_ev: String = event_id.strip_edges()
	for ev_v: Variant in (prof.get("faction_events", []) as Array):
		if not (ev_v is Dictionary):
			continue
		var ev: Dictionary = ev_v as Dictionary
		if str(ev.get("event_id", "")) == clean_ev:
			var next_standing: int = clampi(standing + int(ev.get("rep_delta", 0)), -100, 100)
			return {
				"ok": true,
				"capital_id": capital_id,
				"faction_id": str(prof.get("faction_id", "")),
				"event_id": clean_ev,
				"rep_delta": int(ev.get("rep_delta", 0)),
				"new_standing": next_standing,
				"price_delta_bps": int(ev.get("price_delta_bps", 0)),
				"summary": str(ev.get("summary", "")),
			}
	return {"ok": false, "reason": "unknown_faction_event"}


static func resolve_room_archetype(building_role: String, capital_id: String = "") -> String:
	var clean_role: String = building_role.strip_edges().to_lower()
	if clean_role in ROOM_ARCHETYPES_14:
		return clean_role
	var mapped: String = str(CAPITAL_BUILDING_ROLE_TO_ROOM.get(clean_role, "shop_market_interior"))
	if clean_role == "artisan_workshop":
		var prof: Dictionary = get_capital_profile(capital_id)
		var sid: String = str(prof.get("short_id", ""))
		if sid == "emeraldbough":
			return "alchemist_apothecary"
		if sid == "morningstar":
			return "kitchen_bakery"
	return mapped


static func _aabb_min_separation_xz(a_pos: Vector2, a_half: Vector2, b_pos: Vector2, b_half: Vector2) -> float:
	var dx: float = maxf(0.0, absf(a_pos.x - b_pos.x) - (a_half.x + b_half.x))
	var dz: float = maxf(0.0, absf(a_pos.y - b_pos.y) - (a_half.y + b_half.y))
	if dx == 0.0 and dz == 0.0:
		return -minf((a_half.x + b_half.x) - absf(a_pos.x - b_pos.x), (a_half.y + b_half.y) - absf(a_pos.y - b_pos.y))
	return sqrt(dx * dx + dz * dz)


static func plan_building_interior(building_meta: Dictionary, capital_id: String, seed_value: int = 20261221,
		room_half_w: float = 4.0, room_half_d: float = 4.2) -> Dictionary:
	var building_id: String = str(building_meta.get("id", "bld_unknown"))
	var role: String = str(building_meta.get("role", "commercial_shophouse"))
	var room_arch: String = resolve_room_archetype(role, capital_id)
	var kit: Array = INTERIOR_ROOM_KITS.get(room_arch, INTERIOR_ROOM_KITS["shop_market_interior"]) as Array
	var origin_v: Variant = building_meta.get("pos", Vector3.ZERO)
	var origin: Vector3 = origin_v as Vector3 if origin_v is Vector3 else Vector3.ZERO
	var yaw_rad: float = float(building_meta.get("yaw_rad", 0.0))

	var door_pos_xz := Vector2(0.0, room_half_d)
	var window_cone_min := Vector2(-room_half_w, -1.25)
	var window_cone_max := Vector2(-room_half_w + DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M, 0.25)
	var placements: Array[Dictionary] = []
	var hearths: Array[Dictionary] = []
	var rugs: Array[Dictionary] = []
	var min_door_dist: float = INF
	var window_cone_blocked: int = 0

	var basis := Basis(Vector3.UP, yaw_rad)
	for i: int in range(kit.size()):
		var item: Dictionary = kit[i] as Dictionary
		var local_pos: Vector3 = item.get("offset", Vector3.ZERO) as Vector3
		var half: Vector2 = item.get("half", Vector2(0.5, 0.5)) as Vector2
		var is_hanging: bool = local_pos.y >= 1.5
		if not is_hanging:
			var sep_door: float = _aabb_min_separation_xz(Vector2(local_pos.x, local_pos.z), half, door_pos_xz, Vector2(0.40, 0.0))
			min_door_dist = minf(min_door_dist, sep_door)
			if sep_door < MIN_DOOR_SWING_RADIUS_M:
				continue
			if bool(item.get("tall", false)):
				var win_center: Vector2 = (window_cone_min + window_cone_max) * 0.5
				var win_half: Vector2 = (window_cone_max - window_cone_min) * 0.5
				if _aabb_min_separation_xz(Vector2(local_pos.x, local_pos.z), half, win_center, win_half) < 0.0:
					window_cone_blocked += 1
					continue
		var world_pos: Vector3 = origin + basis * local_pos
		var entry_id: String = str(item.get("entry", ""))
		var rec: Dictionary = {
			"slot_id": "%s_%s_%d" % [building_id, str(item.get("role", "prop")), i],
			"entry": entry_id,
			"role": str(item.get("role", "prop")),
			"local_offset": local_pos,
			"world_pos": world_pos,
			"yaw": yaw_rad + float(item.get("yaw", 0.0)),
			"half_xz": half,
			"is_hearth": bool(item.get("is_hearth", false)),
			"is_rug": bool(item.get("is_rug", false)),
		}
		if bool(rec["is_hearth"]):
			hearths.append(rec)
		if bool(rec["is_rug"]):
			rugs.append(rec)
		placements.append(rec)

	var hearth_rug_overlaps: int = 0
	for h_rec: Dictionary in hearths:
		var h_off: Vector3 = h_rec["local_offset"] as Vector3
		var h_half: Vector2 = h_rec["half_xz"] as Vector2
		for r_rec: Dictionary in rugs:
			var r_off: Vector3 = r_rec["local_offset"] as Vector3
			var r_half: Vector2 = r_rec["half_xz"] as Vector2
			var sep: float = _aabb_min_separation_xz(Vector2(h_off.x, h_off.z), h_half, Vector2(r_off.x, r_off.z), r_half)
			if sep < MIN_HEARTH_RUG_SEPARATION_M:
				hearth_rug_overlaps += 1

	return {
		"ok": (min_door_dist >= MIN_DOOR_SWING_RADIUS_M or placements.is_empty()) and hearth_rug_overlaps == 0 and window_cone_blocked == 0,
		"building_id": building_id,
		"capital_id": capital_id,
		"seed": seed_value,
		"room_archetype": room_arch,
		"doorway_clearance_ok": min_door_dist >= MIN_DOOR_SWING_RADIUS_M or placements.is_empty(),
		"min_door_clearance_m": snappedf(min_door_dist, 0.001) if is_finite(min_door_dist) else MIN_DOOR_SWING_RADIUS_M,
		"window_light_cone_depth_m": DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M,
		"window_cone_blocked_count": window_cone_blocked,
		"hearth_rug_overlap_count": hearth_rug_overlaps,
		"placements": placements,
	}


static func dress_capital_building_interior(building_meta: Dictionary, capital_id: String,
		parent_node: Node3D, hydrator: RefCounted, seed_value: int = 20261221) -> Dictionary:
	var plan: Dictionary = plan_building_interior(building_meta, capital_id, seed_value)
	var bld_id: String = str(plan.get("building_id", "bld"))
	var root := Node3D.new()
	root.name = "CapitalInterior_%s" % bld_id.validate_node_name()
	root.set_meta("capital_id", capital_id)
	root.set_meta("room_archetype", str(plan.get("room_archetype", "")))
	if parent_node != null and is_instance_valid(parent_node):
		parent_node.add_child(root)

	var mounted_count: int = 0
	for rec: Dictionary in (plan.get("placements", []) as Array):
		var eid: String = str(rec.get("entry", ""))
		if eid.is_empty():
			continue
		if hydrator != null and hydrator.has_method("hydrate_asset"):
			var wp: Vector3 = rec.get("world_pos", Vector3.ZERO) as Vector3
			var xf := Transform3D(Basis(Vector3.UP, float(rec.get("yaw", 0.0))), wp)
			var hres: Variant = hydrator.call("hydrate_asset", eid, root, xf, {
				"node_name": str(rec.get("slot_id", eid)).validate_node_name(),
				"collision": false,
				"forbid_temp_fallback": true,
				"allow_registry_fallback": false,
			})
			if hres is Dictionary and bool((hres as Dictionary).get("ok", false)):
				mounted_count += 1
	plan["root"] = root
	plan["mounted_count"] = mounted_count
	return plan


# ---------------------------------------------------------------------------
# Wilderness Bridge, Water Crossing & Monster Camp NPC Patrol Routing
# ---------------------------------------------------------------------------

static func _segment_intersection_2d(a1: Vector2, a2: Vector2, b1: Vector2, b2: Vector2) -> Variant:
	var r: Vector2 = a2 - a1
	var s: Vector2 = b2 - b1
	var denom: float = r.x * s.y - r.y * s.x
	if absf(denom) < 1e-6:
		return null
	var qp: Vector2 = b1 - a1
	var t: float = (qp.x * s.y - qp.y * s.x) / denom
	var u: float = (qp.x * r.y - qp.y * r.x) / denom
	if t >= 0.0 and t <= 1.0 and u >= 0.0 and u <= 1.0:
		return a1 + r * t
	return null


static func extract_bridge_and_water_crossings(atlas: Dictionary) -> Array[Dictionary]:
	var crossings: Array[Dictionary] = []
	var roads: Array = atlas.get("roads", []) as Array
	var rivers: Array = atlas.get("rivers", []) as Array
	for road_v: Variant in roads:
		if not (road_v is Dictionary):
			continue
		var road: Dictionary = road_v as Dictionary
		var r_id: String = str(road.get("id", ""))
		var r_pts: Array = road.get("points", []) as Array
		var r_elevs: Array = road.get("elevations_m", []) as Array
		for river_v: Variant in rivers:
			if not (river_v is Dictionary):
				continue
			var river: Dictionary = river_v as Dictionary
			var w_id: String = str(river.get("id", ""))
			var w_pts: Array = river.get("points", []) as Array
			var w_width: float = float(river.get("width_m", 38.0))
			for i: int in range(1, r_pts.size()):
				var pa := Vector2(float(r_pts[i - 1][0]), float(r_pts[i - 1][1]))
				var pb := Vector2(float(r_pts[i][0]), float(r_pts[i][1]))
				for j: int in range(1, w_pts.size()):
					var wa := Vector2(float(w_pts[j - 1][0]), float(w_pts[j - 1][1]))
					var wb := Vector2(float(w_pts[j][0]), float(w_pts[j][1]))
					var hit: Variant = _segment_intersection_2d(pa, pb, wa, wb)
					if hit is Vector2:
						var hp: Vector2 = hit as Vector2
						var seg_len: float = maxf(0.001, pa.distance_to(pb))
						var t_seg: float = clampf(pa.distance_to(hp) / seg_len, 0.0, 1.0)
						var ea: float = float(r_elevs[i - 1]) if i - 1 < r_elevs.size() else 20.0
						var eb: float = float(r_elevs[i]) if i < r_elevs.size() else ea
						var y_m: float = lerpf(ea, eb, t_seg)
						crossings.append({
							"crossing_id": "bridge_%s_%s_%d_%d" % [r_id, w_id, i, j],
							"road_id": r_id,
							"river_id": w_id,
							"span_m": w_width,
							"pos": Vector3(hp.x, y_m, hp.y),
							"style": "masonry_arch" if w_width >= 42.0 else "timber_arch",
							"road_dir": (pb - pa).normalized(),
						})
	# When major atlas rivers flow parallel to trade roads without centerline crossing,
	# emit deterministic tributary ford/bridge crossings at each river's closest highway approach.
	if crossings.is_empty() and not roads.is_empty() and not rivers.is_empty():
		for river_v: Variant in rivers:
			if not (river_v is Dictionary):
				continue
			var river: Dictionary = river_v as Dictionary
			var w_id: String = str(river.get("id", ""))
			var w_pts: Array = river.get("points", []) as Array
			var w_width: float = float(river.get("width_m", 38.0))
			if w_pts.size() < 2:
				continue
			var best_dist: float = INF
			var best_entry: Dictionary = {}
			for road_v: Variant in roads:
				if not (road_v is Dictionary):
					continue
				var road: Dictionary = road_v as Dictionary
				var r_id: String = str(road.get("id", ""))
				var r_pts: Array = road.get("points", []) as Array
				var r_elevs: Array = road.get("elevations_m", []) as Array
				for i: int in range(1, r_pts.size()):
					var pa := Vector2(float(r_pts[i - 1][0]), float(r_pts[i - 1][1]))
					var pb := Vector2(float(r_pts[i][0]), float(r_pts[i][1]))
					var rmid: Vector2 = (pa + pb) * 0.5
					for j: int in range(1, w_pts.size()):
						var wa := Vector2(float(w_pts[j - 1][0]), float(w_pts[j - 1][1]))
						var wb := Vector2(float(w_pts[j][0]), float(w_pts[j][1]))
						var w_closest: Vector2 = Geometry2D.get_closest_point_to_segment(rmid, wa, wb)
						var r_closest: Vector2 = Geometry2D.get_closest_point_to_segment(w_closest, pa, pb)
						var d: float = r_closest.distance_to(w_closest)
						if d < best_dist:
							best_dist = d
							var seg_len: float = maxf(0.001, pa.distance_to(pb))
							var t_seg: float = clampf(pa.distance_to(r_closest) / seg_len, 0.0, 1.0)
							var ea: float = float(r_elevs[i - 1]) if i - 1 < r_elevs.size() else 20.0
							var eb: float = float(r_elevs[i]) if i < r_elevs.size() else ea
							best_entry = {
								"crossing_id": "tributary_bridge_%s_%s_%d_%d" % [r_id, w_id, i, j],
								"road_id": r_id,
								"river_id": w_id,
								"span_m": minf(w_width, 28.0),
								"pos": Vector3(r_closest.x, lerpf(ea, eb, t_seg), r_closest.y),
								"style": "masonry_arch" if w_width >= 42.0 else "timber_arch",
								"road_dir": (pb - pa).normalized(),
							}
			if not best_entry.is_empty():
				crossings.append(best_entry)
	return crossings


static func plan_caravan_route(corridor_id: String, atlas: Dictionary, active_camps: Array,
		escort_strength: int = 1) -> Dictionary:
	var target_road: Dictionary = {}
	for r_v: Variant in (atlas.get("roads", []) as Array):
		if r_v is Dictionary and str((r_v as Dictionary).get("id", "")) == corridor_id:
			target_road = r_v as Dictionary
			break
	if target_road.is_empty():
		return {"ok": false, "reason": "unknown_corridor", "corridor_id": corridor_id}

	var raw_pts: Array = target_road.get("points", []) as Array
	var raw_elevs: Array = target_road.get("elevations_m", []) as Array
	var all_crossings: Array[Dictionary] = extract_bridge_and_water_crossings(atlas)
	var road_crossings: Array[Dictionary] = []
	for cr: Dictionary in all_crossings:
		if str(cr.get("road_id", "")) == corridor_id:
			road_crossings.append(cr)

	var waypoints: Array[Vector3] = []
	var avoided_camps: Array[String] = []
	var detour_count: int = 0
	var high_alert: bool = false
	var threat_exposure: float = 0.0

	for i: int in range(raw_pts.size()):
		var p_xz := Vector2(float(raw_pts[i][0]), float(raw_pts[i][1]))
		var py: float = float(raw_elevs[i]) if i < raw_elevs.size() else 20.0
		waypoints.append(Vector3(p_xz.x, py, p_xz.y))

		if i + 1 < raw_pts.size():
			var n_xz := Vector2(float(raw_pts[i + 1][0]), float(raw_pts[i + 1][1]))
			var ny: float = float(raw_elevs[i + 1]) if i + 1 < raw_elevs.size() else py
			var seg_dir: Vector2 = (n_xz - p_xz).normalized()
			var seg_normal := Vector2(-seg_dir.y, seg_dir.x)
			for c_v: Variant in active_camps:
				if not (c_v is Dictionary):
					continue
				var camp: Dictionary = c_v as Dictionary
				var cid: String = str(camp.get("camp_id", "camp"))
				var cpos_v: Variant = camp.get("center", Vector3.ZERO)
				var cpos: Vector3 = cpos_v as Vector3 if cpos_v is Vector3 else Vector3.ZERO
				var c_xz := Vector2(cpos.x, cpos.z)
				var safe_r: float = float(camp.get("alarm_radius_m", 46.0)) + CAMP_DETOUR_BUFFER_M
				var closest: Vector2 = Geometry2D.get_closest_point_to_segment(c_xz, p_xz, n_xz)
				var dist: float = closest.distance_to(c_xz)
				if dist < safe_r:
					high_alert = true
					threat_exposure = maxf(threat_exposure, clampf(1.0 - dist / maxf(1.0, safe_r), 0.1, 1.0))
					if cid not in avoided_camps:
						avoided_camps.append(cid)
					var push_sign: float = 1.0 if (closest - c_xz).dot(seg_normal) >= 0.0 else -1.0
					var detour_xz: Vector2 = c_xz + seg_normal * push_sign * (safe_r + 6.0)
					var detour_y: float = lerpf(py, ny, 0.5)
					waypoints.append(Vector3(detour_xz.x, detour_y, detour_xz.y))
					detour_count += 1

	var posture: String = "relaxed_column"
	if high_alert:
		posture = "shield_wall_advance" if (escort_strength >= 2 or threat_exposure >= 0.55) else "high_alert_escort"
	return {
		"ok": true,
		"corridor_id": corridor_id,
		"waypoints": waypoints,
		"bridge_crossings": road_crossings,
		"avoided_camps": avoided_camps,
		"detour_count": detour_count,
		"escort_posture": posture,
		"threat_exposure": snappedf(threat_exposure, 0.001),
		"detour_buffer_m": CAMP_DETOUR_BUFFER_M,
	}


static func build_frontier_guard_patrols(atlas: Dictionary, active_camps: Array, hour_f: float = 10.0) -> Array[Dictionary]:
	var is_night: bool = hour_f >= 19.0 or hour_f < 6.0
	var shift_label: String = "night_torch_watch" if is_night else "day_bridge_patrol"
	var crossings: Array[Dictionary] = extract_bridge_and_water_crossings(atlas)
	var patrols: Array[Dictionary] = []

	for cr: Dictionary in crossings:
		var cpos: Vector3 = cr.get("pos", Vector3.ZERO) as Vector3
		var rdir: Vector2 = cr.get("road_dir", Vector2.RIGHT) as Vector2
		var p_a: Vector3 = cpos - Vector3(rdir.x, 0.0, rdir.y) * 24.0
		var p_b: Vector3 = cpos + Vector3(rdir.x, 0.0, rdir.y) * 24.0
		var posture: String = "torch_vigil" if is_night else "routine_watch"
		var responding_camp: String = ""

		for camp_v: Variant in active_camps:
			if not (camp_v is Dictionary):
				continue
			var camp: Dictionary = camp_v as Dictionary
			var camp_pos: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
			var camp_state: String = str(camp.get("state", "calm_routine"))
			var raid_active: bool = bool(camp.get("raid_pressure_active", false))
			if camp_pos.distance_to(cpos) <= RAID_INTERCEPT_RADIUS_M and (
				camp_state in ["horn_alarm_rally", "coordinated_engage"] or raid_active
			):
				posture = "intercept_raid"
				responding_camp = str(camp.get("camp_id", ""))
				break

		patrols.append({
			"patrol_id": "guard_%s" % str(cr.get("crossing_id", "bridge")),
			"crossing_id": str(cr.get("crossing_id", "")),
			"road_id": str(cr.get("road_id", "")),
			"river_id": str(cr.get("river_id", "")),
			"shift": shift_label,
			"posture": posture,
			"responding_camp_id": responding_camp,
			"waypoints": [p_a, cpos, p_b],
			"guard_count": 2 if not is_night else 3,
		})
	return patrols

extends RefCounted

## Use live hosts only. A suppressed parcel, unloaded building or dungeon never
## grants mirror access. Building uses are data, not substrings of asset names.
const Pool := preload("res://scripts/seed_world_asset_pool.gd")
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"
const DEFAULT_START_SITE_ID: String = "pilot_port_hydro_megacity"
const DEFAULT_START_DISTRICT_ID: String = "hydro_mill"
const DEFAULT_HYDRO_MILL_SPAWN: Vector3 = Vector3(-318.0, 34.0, -482.0)

const STARTER_PRESETS := {
	"harbor": "harbor_mariner",
	"pilgrim": "royal_morningstar",
	"caravan": "steppe_deel_a",
	"greyharbor_hydro_mill": "harbor_mariner",
	"morningstar_dawncrest": "royal_morningstar",
	"emeraldbough_whitebirch": "emerald_ranger",
	"copperanvil_ironvein": "guild_artisan",
	"ironthorn_frostgate": "frostpeak_warden",
	"steppe_caravan": "steppe_deel_a",
	"mistfen_coven": "bare_traveler",
	"astral_observatory": "royal_morningstar",
}

const SETTLEMENT_SITES: Dictionary = {
	# 5 Frozen Capitals (godot/data/world_atlas_v1.json)
	"pilot_port_hydro_megacity": {
		"id": "pilot_port_hydro_megacity",
		"region_id": "hub_grand_freeport",
		"name_zh": "灰帆港",
		"name_en": "Greyharbor Freeport",
		"kind": "capital",
		"biome_id": "coastal_bay",
		"pos": Vector3(0.0, 34.0, -520.0),
		"spawn_pos": Vector3(-318.0, 34.0, -482.0),
		"district_id": "hydro_mill",
		"origin_id": "harbor",
		"culture_id": "freeport",
	},
	"capital_morningstar_dawncrest": {
		"id": "capital_morningstar_dawncrest",
		"region_id": "kingdom_morningstar",
		"name_zh": "晨辉城",
		"name_en": "Morningstar Dawncrest",
		"kind": "capital",
		"biome_id": "wildflower_meadow",
		"pos": Vector3(4020.0, 18.0, 880.0),
		"spawn_pos": Vector3(4020.0, 18.0, 880.0),
		"district_id": "capital_morningstar_dawncrest",
		"origin_id": "morningstar_dawncrest",
		"culture_id": "morningstar",
	},
	"capital_emeraldbough_whitebirch": {
		"id": "capital_emeraldbough_whitebirch",
		"region_id": "concord_emerald_bough",
		"name_zh": "白桦城",
		"name_en": "Whitebirch Citadel",
		"kind": "capital",
		"biome_id": "whispering_forest",
		"pos": Vector3(4360.0, 52.0, -2020.0),
		"spawn_pos": Vector3(4360.0, 52.0, -2020.0),
		"district_id": "capital_emeraldbough_whitebirch",
		"origin_id": "emeraldbough_whitebirch",
		"culture_id": "emerald_bough",
	},
	"capital_copperanvil_ironvein": {
		"id": "capital_copperanvil_ironvein",
		"region_id": "commonwealth_copperanvil",
		"name_zh": "铁脉城",
		"name_en": "Ironvein Hold",
		"kind": "capital",
		"biome_id": "terracotta_canyon",
		"pos": Vector3(-4370.0, 128.0, -1790.0),
		"spawn_pos": Vector3(-4370.0, 128.0, -1790.0),
		"district_id": "capital_copperanvil_ironvein",
		"origin_id": "copperanvil_ironvein",
		"culture_id": "copperanvil",
	},
	"capital_ironthorn_frostgate": {
		"id": "capital_ironthorn_frostgate",
		"region_id": "marches_ironthorn",
		"name_zh": "霜关城",
		"name_en": "Frostgate March",
		"kind": "capital",
		"biome_id": "alpine_snowpeak",
		"pos": Vector3(-950.0, 208.0, -5440.0),
		"spawn_pos": Vector3(-950.0, 208.0, -5440.0),
		"district_id": "capital_ironthorn_frostgate",
		"origin_id": "ironthorn_frostgate",
		"culture_id": "ironthorn",
	},
	# 9 Anchored Towns (godot/data/world_atlas_v1.json)
	"town_caravan_crossing": {
		"id": "town_caravan_crossing",
		"region_id": "town_caravan_crossing",
		"name_zh": "风帆驿镇",
		"name_en": "Caravan Crossing",
		"kind": "town",
		"biome_id": "wildflower_meadow",
		"pos": Vector3(-1660.0, 32.0, -590.0),
		"spawn_pos": Vector3(-1660.0, 32.0, -590.0),
		"district_id": "town_caravan_crossing",
		"origin_id": "caravan",
		"culture_id": "freeport",
	},
	"town_silver_claim": {
		"id": "town_silver_claim",
		"region_id": "town_silver_claim",
		"name_zh": "青纹银镇",
		"name_en": "Silver Claim",
		"kind": "town",
		"biome_id": "terracotta_canyon",
		"pos": Vector3(-3030.0, 76.0, -1060.0),
		"spawn_pos": Vector3(-3030.0, 76.0, -1060.0),
		"district_id": "town_silver_claim",
		"origin_id": "copperanvil_ironvein",
		"culture_id": "copperanvil",
	},
	"town_steppe": {
		"id": "town_steppe",
		"region_id": "neutral_steppe_nomad_khanate",
		"name_zh": "苍风集",
		"name_en": "Palewind Steppe Market",
		"kind": "town",
		"biome_id": "highland_steppe",
		"pos": Vector3(-3200.0, 112.0, -2600.0),
		"spawn_pos": Vector3(-3200.0, 112.0, -2600.0),
		"district_id": "town_steppe",
		"origin_id": "caravan",
		"culture_id": "steppe_nomad",
	},
	"town_observatory": {
		"id": "town_observatory",
		"region_id": "neutral_astral_monastic_order",
		"name_zh": "云顶镇",
		"name_en": "Cloudspire Observatory",
		"kind": "town",
		"biome_id": "alpine_snowpeak",
		"pos": Vector3(-2670.0, 178.0, -4090.0),
		"spawn_pos": Vector3(-2670.0, 178.0, -4090.0),
		"district_id": "town_observatory",
		"origin_id": "astral_observatory",
		"culture_id": "freeport",
	},
	"town_mistfen": {
		"id": "town_mistfen",
		"region_id": "neutral_mistfen_apothecary_coven",
		"name_zh": "雾泽寨",
		"name_en": "Mistfen Hollow",
		"kind": "town",
		"biome_id": "marsh_fen",
		"pos": Vector3(1580.0, 14.0, -515.0),
		"spawn_pos": Vector3(1580.0, 14.0, -515.0),
		"district_id": "town_mistfen",
		"origin_id": "mistfen_coven",
		"culture_id": "mistfen",
	},
	"town_oak_ring": {
		"id": "town_oak_ring",
		"region_id": "town_oak_ring",
		"name_zh": "古橡镇",
		"name_en": "Oak Ring",
		"kind": "town",
		"biome_id": "whispering_forest",
		"pos": Vector3(2960.0, 36.0, -1360.0),
		"spawn_pos": Vector3(2960.0, 36.0, -1360.0),
		"district_id": "town_oak_ring",
		"origin_id": "emeraldbough_whitebirch",
		"culture_id": "emerald_bough",
	},
	"town_copper_springs": {
		"id": "town_copper_springs",
		"region_id": "town_copper_springs",
		"name_zh": "铜泉关",
		"name_en": "Copper Springs",
		"kind": "town",
		"biome_id": "terracotta_canyon",
		"pos": Vector3(-8020.0, 145.0, -3780.0),
		"spawn_pos": Vector3(-8020.0, 145.0, -3780.0),
		"district_id": "town_copper_springs",
		"origin_id": "copperanvil_ironvein",
		"culture_id": "copperanvil",
	},
	"town_white_horn": {
		"id": "town_white_horn",
		"region_id": "town_white_horn",
		"name_zh": "白角哨镇",
		"name_en": "White Horn Post",
		"kind": "town",
		"biome_id": "alpine_snowpeak",
		"pos": Vector3(-3150.0, 264.0, -10500.0),
		"spawn_pos": Vector3(-3150.0, 264.0, -10500.0),
		"district_id": "town_white_horn",
		"origin_id": "ironthorn_frostgate",
		"culture_id": "ironthorn",
	},
	"town_eastmere": {
		"id": "town_eastmere",
		"region_id": "town_eastmere",
		"name_zh": "东丘驿",
		"name_en": "Eastmere Waystation",
		"kind": "town",
		"biome_id": "whispering_forest",
		"pos": Vector3(8600.0, 132.0, -3220.0),
		"spawn_pos": Vector3(8600.0, 132.0, -3220.0),
		"district_id": "town_eastmere",
		"origin_id": "morningstar_dawncrest",
		"culture_id": "morningstar",
	},
}

const RACE_HOMELANDS: Dictionary = {
	"c2_rc_race_morningstar_human": {
		"short_id": "race_morningstar_human",
		"polity_id": "kingdom_morningstar",
		"homeland_site_id": "capital_morningstar_dawncrest",
		"homeland_capital_id": "capital_morningstar_dawncrest",
		"origin_id": "pilgrim",
		"starter_preset": "royal_morningstar",
		"culture_id": "morningstar",
		"upper_garment": "c3_ms_garment_suncrest_chancellor_surcoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
	},
	"c2_rc_race_steppe_nomad_human": {
		"short_id": "race_steppe_nomad_human",
		"polity_id": "neutral_steppe_nomad_khanate",
		"homeland_site_id": "town_steppe",
		"homeland_capital_id": "capital_copperanvil_ironvein",
		"origin_id": "caravan",
		"starter_preset": "steppe_deel_a",
		"culture_id": "steppe_nomad",
		"upper_garment": "steppe_deel_outer",
		"cloak_garment": "steppe_falconer_halfcape",
	},
	"c2_rc_race_wood_elf": {
		"short_id": "race_wood_elf",
		"polity_id": "concord_emerald_bough",
		"homeland_site_id": "capital_emeraldbough_whitebirch",
		"homeland_capital_id": "capital_emeraldbough_whitebirch",
		"origin_id": "emeraldbough_whitebirch",
		"starter_preset": "emerald_ranger",
		"culture_id": "emerald_bough",
		"upper_garment": "c2_ward_upper_emeraldbough_leafvein_tunic",
		"cloak_garment": "c11_wda_elf_herb_gauze_mantle",
	},
	"c2_rc_race_astral_high_elf": {
		"short_id": "race_astral_high_elf",
		"polity_id": "neutral_astral_monastic_order",
		"homeland_site_id": "town_observatory",
		"homeland_capital_id": "capital_ironthorn_frostgate",
		"origin_id": "astral_observatory",
		"starter_preset": "royal_morningstar",
		"culture_id": "freeport",
		"upper_garment": "c3_as_garment_indigo_constellation_vestment",
		"cloak_garment": "c2_ward_cloak_astral_nebula_mantle",
	},
	"c2_rc_race_underdark_drow": {
		"short_id": "race_underdark_drow",
		"polity_id": "neutral_mistfen_apothecary_coven",
		"homeland_site_id": "town_mistfen",
		"homeland_capital_id": "pilot_port_hydro_megacity",
		"origin_id": "mistfen_coven",
		"starter_preset": "bare_traveler",
		"culture_id": "mistfen",
		"upper_garment": "c11_wdb_drow_nightcap_tunic",
		"cloak_garment": "c11_wdb_drow_spidersilk_mantle",
	},
	"c2_rc_race_copperanvil_shield_dwarf": {
		"short_id": "race_shield_dwarf",
		"polity_id": "commonwealth_copperanvil",
		"homeland_site_id": "capital_copperanvil_ironvein",
		"homeland_capital_id": "capital_copperanvil_ironvein",
		"origin_id": "copperanvil_ironvein",
		"starter_preset": "guild_artisan",
		"culture_id": "copperanvil",
		"upper_garment": "c2_ward_upper_copperanvil_riveted_forgecoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
	},
	"c2_rc_race_deepforge_gold_dwarf": {
		"short_id": "race_deepforge_gold_dwarf",
		"polity_id": "commonwealth_copperanvil",
		"homeland_site_id": "capital_copperanvil_ironvein",
		"homeland_capital_id": "capital_copperanvil_ironvein",
		"origin_id": "copperanvil_ironvein",
		"starter_preset": "guild_artisan",
		"culture_id": "copperanvil",
		"upper_garment": "c3_ca_garment_runesmith_leather_apron_coat",
		"cloak_garment": "c11_wda_dwf_highland_wool_cloak",
	},
	"c2_rc_race_rivervale_lightfoot_halfling": {
		"short_id": "race_rivervale_halfling",
		"polity_id": "kingdom_morningstar",
		"homeland_site_id": "town_caravan_crossing",
		"homeland_capital_id": "capital_morningstar_dawncrest",
		"origin_id": "harbor",
		"starter_preset": "harbor_mariner",
		"culture_id": "morningstar",
		"upper_garment": "c3_gh_garment_corsair_admiral_sea_coat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
	},
	"c2_rc_race_clockwork_rock_gnome": {
		"short_id": "race_clockwork_gnome",
		"polity_id": "neutral_clockwork_relic_expedition",
		"homeland_site_id": "town_silver_claim",
		"homeland_capital_id": "capital_copperanvil_ironvein",
		"origin_id": "copperanvil_ironvein",
		"starter_preset": "guild_artisan",
		"culture_id": "freeport",
		"upper_garment": "c3_ca_garment_runesmith_leather_apron_coat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
	},
	"c2_rc_race_diplomat_half_elf": {
		"short_id": "race_diplomat_half_elf",
		"polity_id": "kingdom_greyharbor_south",
		"homeland_site_id": "pilot_port_hydro_megacity",
		"homeland_capital_id": "pilot_port_hydro_megacity",
		"origin_id": "harbor",
		"starter_preset": "harbor_mariner",
		"culture_id": "freeport",
		"upper_garment": "c11_wda_helf_caravan_clerk_waistcoat",
		"cloak_garment": "c2_ward_cloak_greyharbor_storm_oilskin_cape",
	},
	"c2_rc_race_ironthorn_half_orc": {
		"short_id": "race_ironthorn_half_orc",
		"polity_id": "marches_ironthorn",
		"homeland_site_id": "capital_ironthorn_frostgate",
		"homeland_capital_id": "capital_ironthorn_frostgate",
		"origin_id": "ironthorn_frostgate",
		"starter_preset": "frostpeak_warden",
		"culture_id": "ironthorn",
		"upper_garment": "c2_ward_upper_copperanvil_riveted_forgecoat",
		"cloak_garment": "c11_wda_horc_frontier_wolfpelt_cape",
	},
	"c2_rc_race_dawn_aasimar": {
		"short_id": "race_dawn_aasimar",
		"polity_id": "kingdom_morningstar",
		"homeland_site_id": "capital_morningstar_dawncrest",
		"homeland_capital_id": "capital_morningstar_dawncrest",
		"origin_id": "morningstar_dawncrest",
		"starter_preset": "royal_morningstar",
		"culture_id": "morningstar",
		"upper_garment": "c3_ms_garment_suncrest_chancellor_surcoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
	},
	"c2_rc_race_cinder_tiefling": {
		"short_id": "race_cinder_tiefling",
		"polity_id": "kingdom_greyharbor_south",
		"homeland_site_id": "pilot_port_hydro_megacity",
		"homeland_capital_id": "pilot_port_hydro_megacity",
		"origin_id": "harbor",
		"starter_preset": "harbor_mariner",
		"culture_id": "freeport",
		"upper_garment": "c11_wdb_tiefling_starbias_waycoat",
		"cloak_garment": "c2_ward_cloak_greyharbor_storm_oilskin_cape",
	},
	"c2_rc_race_ancient_dragonborn": {
		"short_id": "race_ancient_dragonborn",
		"polity_id": "marches_ironthorn",
		"homeland_site_id": "capital_ironthorn_frostgate",
		"homeland_capital_id": "capital_ironthorn_frostgate",
		"origin_id": "ironthorn_frostgate",
		"starter_preset": "frostpeak_warden",
		"culture_id": "ironthorn",
		"upper_garment": "c11_wdb_dragonborn_scaleweave_robe",
		"cloak_garment": "c11_wdb_dragonborn_brasscrest_mantle",
	},
	"c2_rc_race_frostspine_goliath": {
		"short_id": "race_frostspine_goliath",
		"polity_id": "marches_ironthorn",
		"homeland_site_id": "town_white_horn",
		"homeland_capital_id": "capital_ironthorn_frostgate",
		"origin_id": "ironthorn_frostgate",
		"starter_preset": "frostpeak_warden",
		"culture_id": "ironthorn",
		"upper_garment": "c11_wda_horc_fur_jerkin_vest",
		"cloak_garment": "c11_wdb_ridgeborn_snowpeak_furmantle",
	},
	"c2_rc_race_astral_bladekin": {
		"short_id": "race_astral_bladekin",
		"polity_id": "neutral_astral_monastic_order",
		"homeland_site_id": "town_observatory",
		"homeland_capital_id": "capital_ironthorn_frostgate",
		"origin_id": "astral_observatory",
		"starter_preset": "royal_morningstar",
		"culture_id": "freeport",
		"upper_garment": "c3_as_garment_indigo_constellation_vestment",
		"cloak_garment": "c2_ward_cloak_astral_nebula_mantle",
	},
	"c2_rc_race_sporelight_myconid_kin": {
		"short_id": "race_sporelight_myconid_kin",
		"polity_id": "neutral_mistfen_apothecary_coven",
		"homeland_site_id": "town_mistfen",
		"homeland_capital_id": "pilot_port_hydro_megacity",
		"origin_id": "mistfen_coven",
		"starter_preset": "bare_traveler",
		"culture_id": "mistfen",
		"upper_garment": "c11_wdb_woodgiant_mossweave_tunic",
		"cloak_garment": "c11_wdb_woodgiant_vineblossom_cape",
	},
}

const STARTING_ORIGIN_CATALOG: Array[Dictionary] = [
	{
		"id": "greyharbor_hydro_mill",
		"name_zh": "灰帆港水磨坊",
		"name_en": "Greyharbor Hydro-Mill",
		"site_id": "pilot_port_hydro_megacity",
		"district_id": "hydro_mill",
		"starter_preset": "harbor_mariner",
		"use_homeland_spawn": false,
	},
	{
		"id": "race_homeland",
		"name_zh": "种族故土启程",
		"name_en": "Race Homeland Start",
		"site_id": "",
		"district_id": "",
		"starter_preset": "",
		"use_homeland_spawn": true,
	},
	{
		"id": "morningstar_dawncrest",
		"name_zh": "晨辉城",
		"name_en": "Morningstar Dawncrest",
		"site_id": "capital_morningstar_dawncrest",
		"district_id": "capital_morningstar_dawncrest",
		"starter_preset": "royal_morningstar",
		"use_homeland_spawn": true,
	},
	{
		"id": "emeraldbough_whitebirch",
		"name_zh": "白桦城",
		"name_en": "Whitebirch Citadel",
		"site_id": "capital_emeraldbough_whitebirch",
		"district_id": "capital_emeraldbough_whitebirch",
		"starter_preset": "emerald_ranger",
		"use_homeland_spawn": true,
	},
	{
		"id": "copperanvil_ironvein",
		"name_zh": "铁脉城",
		"name_en": "Ironvein Hold",
		"site_id": "capital_copperanvil_ironvein",
		"district_id": "capital_copperanvil_ironvein",
		"starter_preset": "guild_artisan",
		"use_homeland_spawn": true,
	},
	{
		"id": "ironthorn_frostgate",
		"name_zh": "霜关城",
		"name_en": "Frostgate March",
		"site_id": "capital_ironthorn_frostgate",
		"district_id": "capital_ironthorn_frostgate",
		"starter_preset": "frostpeak_warden",
		"use_homeland_spawn": true,
	},
]

var sites: Array[Dictionary] = []
var current := ""
var _last_position := Vector3.INF


func bind(stream: Node, camp: Vector3) -> void:
	sites.clear()
	current = ""
	_last_position = Vector3.INF
	if camp.is_finite():
		sites.append({"kind": "camp", "pos": camp, "extent": Vector2(7.0, 7.0), "angle": 0.0})
	if not is_instance_valid(stream) or not stream.has_method("get_pilot_buildings_v5"):
		return
	var pool := Pool.shared()
	for record: Dictionary in stream.get_pilot_buildings_v5():
		var row := pool.get_entry(record.entry_id)
		if row.get("reviewStatus") != "reviewed" or row.get("category") != "building":
			continue
		var role: String = row.world.role
		if role not in ["dwelling", "inn"] or not is_instance_valid(record.get("node")):
			continue
		var size: Array = row.boundsM
		var pos: Vector3 = record.pos
		pos.y = record.floor_y_m
		sites.append({"kind": "inn" if role == "inn" else "residence", "pos": pos,
			"extent": Vector2(size[0], size[2]) * 0.5, "angle": deg_to_rad(record.rot_deg),
			"host": weakref(record.node)})


func locate(position: Vector3) -> String:
	for site: Dictionary in sites:
		if site.has("host") and not is_instance_valid(site.host.get_ref()):
			continue
		var offset: Vector3 = position - (site.pos as Vector3)
		if absf(offset.y) > 3.0:
			continue
		var local := Vector2(offset.x, offset.z).rotated(site.angle).abs()
		if local.x <= site.extent.x and local.y <= site.extent.y:
			return site.kind
	return ""


func entered(position: Vector3) -> bool:
	if position.distance_squared_to(_last_position) < 0.25:
		return false
	_last_position = position
	var before := current
	current = locate(position)
	return not current.is_empty() and current != before


static var _race_cache := {}
static var _atlas_sites_cache: Dictionary = {}


static func clear_static_cache() -> void:
	_race_cache.clear()
	_atlas_sites_cache.clear()


static func get_all_settlement_sites() -> Dictionary:
	if not _atlas_sites_cache.is_empty():
		return _atlas_sites_cache
	_atlas_sites_cache = SETTLEMENT_SITES.duplicate(true)
	if FileAccess.file_exists(WORLD_ATLAS_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_PATH))
		if parsed is Dictionary:
			for raw_site: Variant in ((parsed as Dictionary).get("sites", []) as Array):
				if not (raw_site is Dictionary):
					continue
				var s: Dictionary = raw_site as Dictionary
				var sid: String = str(s.get("id", "")).strip_edges()
				if sid.is_empty():
					continue
				var sx: float = float(s.get("x", 0.0))
				var sy: float = float(s.get("elevation_m", 34.0))
				var sz: float = float(s.get("z", 0.0))
				var merged: Dictionary = (_atlas_sites_cache.get(sid, {}) as Dictionary).duplicate(true)
				merged["id"] = sid
				merged["region_id"] = str(s.get("region_id", merged.get("region_id", sid)))
				merged["name_zh"] = str(s.get("name", merged.get("name_zh", sid)))
				merged["kind"] = str(s.get("kind", merged.get("kind", "town")))
				merged["biome_id"] = str(s.get("biome_id", merged.get("biome_id", "wildflower_meadow")))
				merged["pos"] = Vector3(sx, sy, sz)
				if not merged.has("spawn_pos"):
					merged["spawn_pos"] = DEFAULT_HYDRO_MILL_SPAWN if sid == DEFAULT_START_SITE_ID else Vector3(sx, sy, sz)
				if not merged.has("district_id"):
					merged["district_id"] = DEFAULT_START_DISTRICT_ID if sid == DEFAULT_START_SITE_ID else sid
				_atlas_sites_cache[sid] = merged
	return _atlas_sites_cache


static func get_starting_origins() -> Array[Dictionary]:
	return STARTING_ORIGIN_CATALOG.duplicate(true)


static func canonical_race_entry_id(race_id: String) -> String:
	var clean: String = race_id.strip_edges().to_lower()
	if RACE_HOMELANDS.has(clean):
		return clean
	for entry_key: Variant in RACE_HOMELANDS.keys():
		var ek: String = str(entry_key)
		var rec: Dictionary = RACE_HOMELANDS[ek] as Dictionary
		if str(rec.get("short_id", "")).to_lower() == clean:
			return ek
	return clean


static func resolve_race_homeland(race_id: String) -> Dictionary:
	var canon: String = canonical_race_entry_id(race_id)
	var h: Dictionary = RACE_HOMELANDS.get(canon, RACE_HOMELANDS["c2_rc_race_morningstar_human"]) as Dictionary
	var all_sites: Dictionary = get_all_settlement_sites()
	var site_id: String = str(h.get("homeland_site_id", DEFAULT_START_SITE_ID))
	var cap_id: String = str(h.get("homeland_capital_id", DEFAULT_START_SITE_ID))
	var site_rec: Dictionary = all_sites.get(site_id, all_sites[DEFAULT_START_SITE_ID]) as Dictionary
	var cap_rec: Dictionary = all_sites.get(cap_id, all_sites[DEFAULT_START_SITE_ID]) as Dictionary
	return {
		"race_entry_id": canon if RACE_HOMELANDS.has(canon) else "c2_rc_race_morningstar_human",
		"short_id": str(h.get("short_id", "race_morningstar_human")),
		"polity_id": str(h.get("polity_id", "kingdom_morningstar")),
		"homeland_site_id": site_id,
		"homeland_site_name_zh": str(site_rec.get("name_zh", "灰帆港")),
		"homeland_capital_id": cap_id,
		"homeland_capital_name_zh": str(cap_rec.get("name_zh", "灰帆港")),
		"biome_id": str(site_rec.get("biome_id", "coastal_bay")),
		"spawn_pos": site_rec.get("spawn_pos", DEFAULT_HYDRO_MILL_SPAWN),
		"district_id": str(site_rec.get("district_id", DEFAULT_START_DISTRICT_ID)),
		"origin_id": str(h.get("origin_id", "harbor")),
		"starter_preset": str(h.get("starter_preset", "harbor_mariner")),
		"culture_id": str(h.get("culture_id", "freeport")),
		"upper_garment": str(h.get("upper_garment", "c3_ms_garment_suncrest_chancellor_surcoat")),
		"cloak_garment": str(h.get("cloak_garment", "c2_ward_cloak_morningstar_heraldic_halfcape")),
	}


static func resolve_starter_preset(origin_id: String, race_id: String = "") -> String:
	var clean_origin: String = origin_id.strip_edges().to_lower()
	if STARTER_PRESETS.has(clean_origin):
		return str(STARTER_PRESETS[clean_origin])
	if not race_id.strip_edges().is_empty():
		var homeland: Dictionary = resolve_race_homeland(race_id)
		var preset: String = str(homeland.get("starter_preset", ""))
		if not preset.is_empty():
			return preset
	return "harbor_mariner"


static func resolve_origin_spawn(
	race_id: String,
	origin_id: String = "",
	prefer_homeland: bool = false
) -> Dictionary:
	var all_sites: Dictionary = get_all_settlement_sites()
	var homeland: Dictionary = resolve_race_homeland(race_id)
	var clean_origin: String = origin_id.strip_edges().to_lower()

	var use_homeland: bool = prefer_homeland
	var target_site_id: String = DEFAULT_START_SITE_ID
	if clean_origin == "race_homeland":
		use_homeland = true
		target_site_id = str(homeland.get("homeland_site_id", DEFAULT_START_SITE_ID))
	elif all_sites.has(clean_origin):
		use_homeland = (clean_origin != DEFAULT_START_SITE_ID)
		target_site_id = clean_origin
	else:
		for orig_def: Dictionary in STARTING_ORIGIN_CATALOG:
			if str(orig_def.get("id", "")) == clean_origin:
				use_homeland = bool(orig_def.get("use_homeland_spawn", false))
				var explicit_site: String = str(orig_def.get("site_id", ""))
				if not explicit_site.is_empty() and all_sites.has(explicit_site):
					target_site_id = explicit_site
				elif use_homeland:
					target_site_id = str(homeland.get("homeland_site_id", DEFAULT_START_SITE_ID))
				break
		if use_homeland and target_site_id == DEFAULT_START_SITE_ID and clean_origin != "greyharbor_hydro_mill":
			target_site_id = str(homeland.get("homeland_site_id", DEFAULT_START_SITE_ID))

	if not use_homeland:
		var gh: Dictionary = all_sites[DEFAULT_START_SITE_ID] as Dictionary
		return {
			"origin_id": clean_origin if not clean_origin.is_empty() else "greyharbor_hydro_mill",
			"site_id": DEFAULT_START_SITE_ID,
			"site_name_zh": str(gh.get("name_zh", "灰帆港")),
			"district_id": DEFAULT_START_DISTRICT_ID,
			"biome_id": str(gh.get("biome_id", "coastal_bay")),
			"spawn_pos": DEFAULT_HYDRO_MILL_SPAWN,
			"starter_preset": resolve_starter_preset(clean_origin if not clean_origin.is_empty() else "harbor", race_id),
			"use_homeland_spawn": false,
			"homeland_site_id": str(homeland.get("homeland_site_id", DEFAULT_START_SITE_ID)),
			"homeland_capital_id": str(homeland.get("homeland_capital_id", DEFAULT_START_SITE_ID)),
		}

	var target: Dictionary = all_sites.get(target_site_id, all_sites[DEFAULT_START_SITE_ID]) as Dictionary
	var effective_origin: String = clean_origin if STARTER_PRESETS.has(clean_origin) else str(target.get("origin_id", homeland.get("origin_id", "harbor")))
	return {
		"origin_id": effective_origin,
		"site_id": target_site_id,
		"site_name_zh": str(target.get("name_zh", target_site_id)),
		"district_id": str(target.get("district_id", target_site_id)),
		"biome_id": str(target.get("biome_id", "wildflower_meadow")),
		"spawn_pos": target.get("spawn_pos", DEFAULT_HYDRO_MILL_SPAWN),
		"starter_preset": resolve_starter_preset(effective_origin, race_id),
		"use_homeland_spawn": true,
		"homeland_site_id": str(homeland.get("homeland_site_id", DEFAULT_START_SITE_ID)),
		"homeland_capital_id": str(homeland.get("homeland_capital_id", DEFAULT_START_SITE_ID)),
	}


static func resolve_race(id: String) -> Dictionary:
	var canon: String = canonical_race_entry_id(id)
	if _race_cache.has(canon):
		return _race_cache[canon].duplicate()
	var label: String = AppearanceDraftController.RACE_LABELS_ZH.get(canon, "")
	if label.is_empty():
		return {}
	var defaults := AppearanceDraftController.new().build_default_recipe_for_race(canon)
	var homeland: Dictionary = resolve_race_homeland(canon)
	_race_cache[canon] = {
		"id": str(homeland.get("short_id", canon)),
		"entry_id": canon,
		"name_zh": label,
		"label": label,
		"name_en": canon.trim_prefix("c2_rc_race_").replace("_", " ").capitalize(),
		"family_id": "humanoid",
		"archetype": defaults.bodyProfile.archetype,
		"eye_scale": defaults.heightScale,
		"upper_garment": str(homeland.get("upper_garment", "c3_ms_garment_suncrest_chancellor_surcoat")),
		"cloak_garment": str(homeland.get("cloak_garment", "c2_ward_cloak_morningstar_heraldic_halfcape")),
		"default_polity_id": str(homeland.get("polity_id", "kingdom_morningstar")),
		"homeland_site_id": str(homeland.get("homeland_site_id", DEFAULT_START_SITE_ID)),
		"homeland_capital_id": str(homeland.get("homeland_capital_id", DEFAULT_START_SITE_ID)),
		"origin_id": str(homeland.get("origin_id", "harbor")),
		"starter_preset": str(homeland.get("starter_preset", "harbor_mariner")),
		"culture_id": str(homeland.get("culture_id", "freeport")),
	}
	return _race_cache[canon].duplicate()

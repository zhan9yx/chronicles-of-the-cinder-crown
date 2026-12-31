class_name WorldCharacterService
extends "res://scripts/world_services/world_service_base.gd"

## Service 4/11: Playable character race, hero voxel avatar hydration, XPBD cloth,
## M3-03 motion-verified cape runtime bridge, appearance recipe v2, equipment/wardrobe
## transactions, combat weapon state, 1P/3P visibility, and character zone lifecycle.

const V02_XPBD_CLOTH_PATH: String = "res://scripts/xpbd_cloth_collider.gd"
const LocalGeometry = preload("res://scripts/seed_local_geometry.gd")
const StudioSites := preload("res://scripts/seed_studio_sites.gd")
const StudioFlow := preload("res://scripts/seed_studio_flow.gd")
const StudioActor := preload("res://scripts/studio_stage_avatar.gd")
const WardrobeRuntime := preload("res://scripts/seed_wardrobe_runtime.gd")

const PLAYABLE_RACES: Array[Dictionary] = [
	# Original 6 legacy playable races preserved first for save & index compatibility
	{
		"id": "race_morningstar_human",
		"name_en": "Morningstar Human",
		"name_zh": "晨星人类",
		"label": "晨星人类 (Morningstar Human)",
		"entry_id": "c2_rc_race_morningstar_human",
		"family_id": "human",
		"archetype": "standard",
		"eye_scale": 1.00,
		"upper_garment": "c3_ms_garment_suncrest_chancellor_surcoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.24, 0.34, 0.50, 1.0),
		"trouser_color": Color(0.22, 0.21, 0.20, 1.0),
		"boot_color": Color(0.30, 0.20, 0.13, 1.0),
		"default_polity_id": "kingdom_morningstar",
		"homeland_site_id": "capital_morningstar_dawncrest",
		"homeland_capital_id": "capital_morningstar_dawncrest",
		"origin_id": "pilgrim",
		"starter_preset": "royal_morningstar",
		"culture_id": "morningstar",
	},
	{
		"id": "race_shield_dwarf",
		"name_en": "Shield Dwarf",
		"name_zh": "铜砧盾矮人",
		"label": "铜砧盾矮人 (Shield Dwarf)",
		"entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"family_id": "dwarf",
		"archetype": "stout",
		"eye_scale": 0.86,
		"upper_garment": "c2_ward_upper_copperanvil_riveted_forgecoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.46, 0.27, 0.18, 1.0),
		"trouser_color": Color(0.24, 0.20, 0.18, 1.0),
		"boot_color": Color(0.26, 0.18, 0.14, 1.0),
		"default_polity_id": "commonwealth_copperanvil",
		"homeland_site_id": "capital_copperanvil_ironvein",
		"homeland_capital_id": "capital_copperanvil_ironvein",
		"origin_id": "copperanvil_ironvein",
		"starter_preset": "guild_artisan",
		"culture_id": "copperanvil",
	},
	{
		"id": "race_clockwork_gnome",
		"name_en": "Clockwork Gnome",
		"name_zh": "发条岩侏儒",
		"label": "发条岩侏儒 (Clockwork Gnome)",
		"entry_id": "c2_rc_race_clockwork_rock_gnome",
		"family_id": "gnome",
		"archetype": "petite",
		"eye_scale": 0.78,
		"upper_garment": "c3_ca_garment_runesmith_leather_apron_coat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.34, 0.42, 0.30, 1.0),
		"trouser_color": Color(0.26, 0.23, 0.19, 1.0),
		"boot_color": Color(0.32, 0.22, 0.14, 1.0),
		"default_polity_id": "neutral_clockwork_relic_expedition",
		"homeland_site_id": "town_silver_claim",
		"homeland_capital_id": "capital_copperanvil_ironvein",
		"origin_id": "copperanvil_ironvein",
		"starter_preset": "guild_artisan",
		"culture_id": "freeport",
	},
	{
		"id": "race_rivervale_halfling",
		"name_en": "Rivervale Halfling",
		"name_zh": "河谷轻足半身人",
		"label": "河谷轻足半身人 (Rivervale Halfling)",
		"entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"family_id": "halfling",
		"archetype": "petite",
		"eye_scale": 0.80,
		"upper_garment": "c3_gh_garment_corsair_admiral_sea_coat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.22, 0.38, 0.34, 1.0),
		"trouser_color": Color(0.28, 0.24, 0.18, 1.0),
		"boot_color": Color(0.34, 0.22, 0.14, 1.0),
		"default_polity_id": "kingdom_morningstar",
		"homeland_site_id": "town_caravan_crossing",
		"homeland_capital_id": "capital_morningstar_dawncrest",
		"origin_id": "harbor",
		"starter_preset": "harbor_mariner",
		"culture_id": "morningstar",
	},
	{
		"id": "race_ironthorn_half_orc",
		"name_en": "Ironthorn Half-Orc",
		"name_zh": "铁棘半兽人",
		"label": "铁棘半兽人 (Ironthorn Half-Orc)",
		"entry_id": "c2_rc_race_ironthorn_half_orc",
		"family_id": "half_orc",
		"archetype": "stout",
		"eye_scale": 1.08,
		"upper_garment": "c2_ward_upper_copperanvil_riveted_forgecoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.30, 0.26, 0.22, 1.0),
		"trouser_color": Color(0.20, 0.19, 0.18, 1.0),
		"boot_color": Color(0.24, 0.16, 0.12, 1.0),
		"default_polity_id": "marches_ironthorn",
		"homeland_site_id": "capital_ironthorn_frostgate",
		"homeland_capital_id": "capital_ironthorn_frostgate",
		"origin_id": "ironthorn_frostgate",
		"starter_preset": "frostpeak_warden",
		"culture_id": "ironthorn",
	},
	{
		"id": "race_dawn_aasimar",
		"name_en": "Dawn Aasimar",
		"name_zh": "晨曦阿斯莫",
		"label": "晨曦阿斯莫 (Dawn Aasimar)",
		"entry_id": "c2_rc_race_dawn_aasimar",
		"family_id": "human",
		"archetype": "standard",
		"eye_scale": 1.02,
		"upper_garment": "c3_ms_garment_suncrest_chancellor_surcoat",
		"cloak_garment": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"tunic_color": Color(0.62, 0.54, 0.36, 1.0),
		"trouser_color": Color(0.28, 0.28, 0.32, 1.0),
		"boot_color": Color(0.36, 0.26, 0.16, 1.0),
		"default_polity_id": "kingdom_morningstar",
		"homeland_site_id": "capital_morningstar_dawncrest",
		"homeland_capital_id": "capital_morningstar_dawncrest",
		"origin_id": "morningstar_dawncrest",
		"starter_preset": "royal_morningstar",
		"culture_id": "morningstar",
	},
	# Additional 11 canonical races from data/characters/race_appearance_profiles.json
	{
		"id": "race_steppe_nomad_human",
		"name_en": "Golden Tent Steppe Nomad Human",
		"name_zh": "草原游牧人类",
		"label": "草原游牧人类 (Steppe Nomad Human)",
		"entry_id": "c2_rc_race_steppe_nomad_human",
		"family_id": "human",
		"archetype": "standard",
		"eye_scale": 1.01,
		"upper_garment": "steppe_deel_outer",
		"cloak_garment": "steppe_falconer_halfcape",
		"tunic_color": Color(0.28, 0.44, 0.56, 1.0),
		"trouser_color": Color(0.26, 0.22, 0.18, 1.0),
		"boot_color": Color(0.32, 0.22, 0.14, 1.0),
		"default_polity_id": "neutral_steppe_nomad_khanate",
		"homeland_site_id": "town_steppe",
		"homeland_capital_id": "capital_copperanvil_ironvein",
		"origin_id": "caravan",
		"starter_preset": "steppe_deel_a",
		"culture_id": "steppe_nomad",
	},
	{
		"id": "race_wood_elf",
		"name_en": "Emerald Bough Wood Elf",
		"name_zh": "林地精灵",
		"label": "林地精灵 (Wood Elf)",
		"entry_id": "c2_rc_race_wood_elf",
		"family_id": "elf",
		"archetype": "petite",
		"eye_scale": 0.98,
		"upper_garment": "c2_ward_upper_emeraldbough_leafvein_tunic",
		"cloak_garment": "c11_wda_elf_herb_gauze_mantle",
		"tunic_color": Color(0.22, 0.44, 0.30, 1.0),
		"trouser_color": Color(0.24, 0.28, 0.20, 1.0),
		"boot_color": Color(0.28, 0.20, 0.14, 1.0),
		"default_polity_id": "concord_emerald_bough",
		"homeland_site_id": "capital_emeraldbough_whitebirch",
		"homeland_capital_id": "capital_emeraldbough_whitebirch",
		"origin_id": "emeraldbough_whitebirch",
		"starter_preset": "emerald_ranger",
		"culture_id": "emerald_bough",
	},
	{
		"id": "race_astral_high_elf",
		"name_en": "Astral Observatory High Elf",
		"name_zh": "星穹高精灵",
		"label": "星穹高精灵 (Astral High Elf)",
		"entry_id": "c2_rc_race_astral_high_elf",
		"family_id": "elf",
		"archetype": "standard",
		"eye_scale": 1.04,
		"upper_garment": "c3_as_garment_indigo_constellation_vestment",
		"cloak_garment": "c2_ward_cloak_astral_nebula_mantle",
		"tunic_color": Color(0.20, 0.28, 0.48, 1.0),
		"trouser_color": Color(0.18, 0.22, 0.30, 1.0),
		"boot_color": Color(0.26, 0.24, 0.32, 1.0),
		"default_polity_id": "neutral_astral_monastic_order",
		"homeland_site_id": "town_observatory",
		"homeland_capital_id": "capital_ironthorn_frostgate",
		"origin_id": "astral_observatory",
		"starter_preset": "royal_morningstar",
		"culture_id": "freeport",
	},
	{
		"id": "race_underdark_drow",
		"name_en": "Underdark Obsidian Drow",
		"name_zh": "幽暗卓尔",
		"label": "幽暗卓尔 (Underdark Drow)",
		"entry_id": "c2_rc_race_underdark_drow",
		"family_id": "elf",
		"archetype": "petite",
		"eye_scale": 0.96,
		"upper_garment": "c11_wdb_drow_nightcap_tunic",
		"cloak_garment": "c11_wdb_drow_spidersilk_mantle",
		"tunic_color": Color(0.22, 0.18, 0.30, 1.0),
		"trouser_color": Color(0.16, 0.15, 0.20, 1.0),
		"boot_color": Color(0.18, 0.16, 0.22, 1.0),
		"default_polity_id": "neutral_mistfen_apothecary_coven",
		"homeland_site_id": "town_mistfen",
		"homeland_capital_id": "pilot_port_hydro_megacity",
		"origin_id": "mistfen_coven",
		"starter_preset": "bare_traveler",
		"culture_id": "mistfen",
	},
	{
		"id": "race_deepforge_gold_dwarf",
		"name_en": "Deepforge Geothermal Gold Dwarf",
		"name_zh": "深炉金矮人",
		"label": "深炉金矮人 (Deepforge Gold Dwarf)",
		"entry_id": "c2_rc_race_deepforge_gold_dwarf",
		"family_id": "dwarf",
		"archetype": "stout",
		"eye_scale": 0.86,
		"upper_garment": "c3_ca_garment_runesmith_leather_apron_coat",
		"cloak_garment": "c11_wda_dwf_highland_wool_cloak",
		"tunic_color": Color(0.56, 0.38, 0.18, 1.0),
		"trouser_color": Color(0.26, 0.22, 0.18, 1.0),
		"boot_color": Color(0.28, 0.20, 0.14, 1.0),
		"default_polity_id": "commonwealth_copperanvil",
		"homeland_site_id": "capital_copperanvil_ironvein",
		"homeland_capital_id": "capital_copperanvil_ironvein",
		"origin_id": "copperanvil_ironvein",
		"starter_preset": "guild_artisan",
		"culture_id": "copperanvil",
	},
	{
		"id": "race_diplomat_half_elf",
		"name_en": "Free Concord Diplomat Half-Elf",
		"name_zh": "使节半精灵",
		"label": "使节半精灵 (Diplomat Half-Elf)",
		"entry_id": "c2_rc_race_diplomat_half_elf",
		"family_id": "half_elf",
		"archetype": "standard",
		"eye_scale": 1.00,
		"upper_garment": "c11_wda_helf_caravan_clerk_waistcoat",
		"cloak_garment": "c2_ward_cloak_greyharbor_storm_oilskin_cape",
		"tunic_color": Color(0.24, 0.38, 0.44, 1.0),
		"trouser_color": Color(0.22, 0.24, 0.26, 1.0),
		"boot_color": Color(0.28, 0.20, 0.15, 1.0),
		"default_polity_id": "kingdom_greyharbor_south",
		"homeland_site_id": "pilot_port_hydro_megacity",
		"homeland_capital_id": "pilot_port_hydro_megacity",
		"origin_id": "harbor",
		"starter_preset": "harbor_mariner",
		"culture_id": "freeport",
	},
	{
		"id": "race_cinder_tiefling",
		"name_en": "Cinder Crown Flameblood Tiefling",
		"name_zh": "余烬提夫林",
		"label": "余烬提夫林 (Cinder Tiefling)",
		"entry_id": "c2_rc_race_cinder_tiefling",
		"family_id": "tiefling",
		"archetype": "standard",
		"eye_scale": 1.02,
		"upper_garment": "c11_wdb_tiefling_starbias_waycoat",
		"cloak_garment": "c2_ward_cloak_greyharbor_storm_oilskin_cape",
		"tunic_color": Color(0.46, 0.20, 0.18, 1.0),
		"trouser_color": Color(0.20, 0.18, 0.20, 1.0),
		"boot_color": Color(0.24, 0.16, 0.14, 1.0),
		"default_polity_id": "kingdom_greyharbor_south",
		"homeland_site_id": "pilot_port_hydro_megacity",
		"homeland_capital_id": "pilot_port_hydro_megacity",
		"origin_id": "harbor",
		"starter_preset": "harbor_mariner",
		"culture_id": "freeport",
	},
	{
		"id": "race_ancient_dragonborn",
		"name_en": "Ancient Bronze and Frost-Silver Dragonborn",
		"name_zh": "古裔龙人",
		"label": "古裔龙人 (Ancient Dragonborn)",
		"entry_id": "c2_rc_race_ancient_dragonborn",
		"family_id": "dragonborn",
		"archetype": "stout",
		"eye_scale": 1.12,
		"upper_garment": "c11_wdb_dragonborn_scaleweave_robe",
		"cloak_garment": "c11_wdb_dragonborn_brasscrest_mantle",
		"tunic_color": Color(0.48, 0.34, 0.22, 1.0),
		"trouser_color": Color(0.24, 0.22, 0.20, 1.0),
		"boot_color": Color(0.26, 0.20, 0.16, 1.0),
		"default_polity_id": "marches_ironthorn",
		"homeland_site_id": "capital_ironthorn_frostgate",
		"homeland_capital_id": "capital_ironthorn_frostgate",
		"origin_id": "ironthorn_frostgate",
		"starter_preset": "frostpeak_warden",
		"culture_id": "ironthorn",
	},
	{
		"id": "race_frostspine_goliath",
		"name_en": "Frostspine Peak Goliath",
		"name_zh": "霜脊歌利亚",
		"label": "霜脊歌利亚 (Frostspine Goliath)",
		"entry_id": "c2_rc_race_frostspine_goliath",
		"family_id": "goliath",
		"archetype": "stout",
		"eye_scale": 1.14,
		"upper_garment": "c11_wda_horc_fur_jerkin_vest",
		"cloak_garment": "c11_wdb_ridgeborn_snowpeak_furmantle",
		"tunic_color": Color(0.36, 0.40, 0.44, 1.0),
		"trouser_color": Color(0.24, 0.25, 0.28, 1.0),
		"boot_color": Color(0.26, 0.22, 0.20, 1.0),
		"default_polity_id": "marches_ironthorn",
		"homeland_site_id": "town_white_horn",
		"homeland_capital_id": "capital_ironthorn_frostgate",
		"origin_id": "ironthorn_frostgate",
		"starter_preset": "frostpeak_warden",
		"culture_id": "ironthorn",
	},
	{
		"id": "race_astral_bladekin",
		"name_en": "Astral Silver-Blade Kin",
		"name_zh": "星刃眷族",
		"label": "星刃眷族 (Astral Bladekin)",
		"entry_id": "c2_rc_race_astral_bladekin",
		"family_id": "astral_bladekin",
		"archetype": "standard",
		"eye_scale": 1.03,
		"upper_garment": "c3_as_garment_indigo_constellation_vestment",
		"cloak_garment": "c2_ward_cloak_astral_nebula_mantle",
		"tunic_color": Color(0.24, 0.34, 0.46, 1.0),
		"trouser_color": Color(0.20, 0.24, 0.30, 1.0),
		"boot_color": Color(0.26, 0.24, 0.28, 1.0),
		"default_polity_id": "neutral_astral_monastic_order",
		"homeland_site_id": "town_observatory",
		"homeland_capital_id": "capital_ironthorn_frostgate",
		"origin_id": "astral_observatory",
		"starter_preset": "royal_morningstar",
		"culture_id": "freeport",
	},
	{
		"id": "race_sporelight_myconid_kin",
		"name_en": "Sporelight Under-River Myconid Kin",
		"name_zh": "孢光菌裔",
		"label": "孢光菌裔 (Sporelight Myconid Kin)",
		"entry_id": "c2_rc_race_sporelight_myconid_kin",
		"family_id": "myconid_kin",
		"archetype": "standard",
		"eye_scale": 0.96,
		"upper_garment": "c11_wdb_woodgiant_mossweave_tunic",
		"cloak_garment": "c11_wdb_woodgiant_vineblossom_cape",
		"tunic_color": Color(0.24, 0.46, 0.42, 1.0),
		"trouser_color": Color(0.22, 0.28, 0.26, 1.0),
		"boot_color": Color(0.26, 0.24, 0.20, 1.0),
		"default_polity_id": "neutral_mistfen_apothecary_coven",
		"homeland_site_id": "town_mistfen",
		"homeland_capital_id": "pilot_port_hydro_megacity",
		"origin_id": "mistfen_coven",
		"starter_preset": "bare_traveler",
		"culture_id": "mistfen",
	},
]

const LEGACY_CHARACTER_RACE_MAP: Dictionary = {
	"char_cinder": "race_morningstar_human",
	"char_artisan": "race_shield_dwarf",
	"char_ranger": "race_rivervale_halfling",
	"human": "race_morningstar_human",
	"dwarf": "race_shield_dwarf",
	"gnome": "race_clockwork_gnome",
	"halfling": "race_rivervale_halfling",
	"half_orc": "race_ironthorn_half_orc",
	"aasimar": "race_dawn_aasimar",
	"elf": "race_wood_elf",
	"drow": "race_underdark_drow",
	"tiefling": "race_cinder_tiefling",
	"dragonborn": "race_ancient_dragonborn",
	"goliath": "race_frostspine_goliath",
}


class _LocalCharacterAppearanceHubShim extends Node:
	var _recipes: Dictionary = {}
	var _revisions: Dictionary = {}
	var _receipts_by_cmd: Dictionary = {}
	var _validator: AppearanceDraftController = null

	func _ensure_validator() -> AppearanceDraftController:
		if _validator == null:
			_validator = AppearanceDraftController.new()
		return _validator

	func register_character_v2(recipe: Dictionary) -> Dictionary:
		var aid: String = str(recipe.get("actorId", "player_hero")).strip_edges()
		if aid.is_empty():
			aid = "player_hero"
		var rev: int = maxi(1, int(recipe.get("revision", 1)))
		var copy: Dictionary = recipe.duplicate(true)
		copy["actorId"] = aid
		copy["revision"] = rev
		_recipes[aid] = copy
		_revisions[aid] = rev
		return {"ok": true, "actor_id": aid, "appearance_revision": rev, "recipe": copy.duplicate(true)}

	func get_character_appearance(actor_id: String) -> Dictionary:
		var aid: String = actor_id.strip_edges()
		if not _recipes.has(aid):
			return {"ok": false, "code": "unknown_actor", "error": "Unknown actor '%s'" % aid}
		return {
			"ok": true,
			"actor_id": aid,
			"appearance_revision": int(_revisions.get(aid, 1)),
			"recipe": (_recipes[aid] as Dictionary).duplicate(true),
		}

	func update_character_appearance(cmd_id: String, actor_id: String, edit: Dictionary) -> Dictionary:
		var aid: String = actor_id.strip_edges()
		var cid: String = cmd_id.strip_edges()
		if not cid.is_empty() and _receipts_by_cmd.has(cid):
			var prev: Dictionary = (_receipts_by_cmd[cid] as Dictionary).duplicate(true)
			prev["is_idempotent_replay"] = true
			return prev
		var cur_rev: int = int(_revisions.get(aid, 1))
		if edit.has("expected_revision") and int(edit["expected_revision"]) != cur_rev:
			return {
				"ok": false,
				"code": "revision_mismatch",
				"error": "Expected revision %d, actual %d" % [int(edit["expected_revision"]), cur_rev],
			}
		var rec_v: Variant = edit.get("recipe", null)
		if not (rec_v is Dictionary):
			return {"ok": false, "code": "invalid_edit", "error": "Missing recipe dictionary"}
		var candidate: Dictionary = (rec_v as Dictionary).duplicate(true)
		candidate["actorId"] = aid
		var val_res: Dictionary = _ensure_validator().validate_recipe(candidate)
		if not bool(val_res.get("ok", false)):
			return val_res
		var next_rev: int = cur_rev + 1
		candidate["revision"] = next_rev
		_recipes[aid] = candidate
		_revisions[aid] = next_rev
		var receipt: Dictionary = {
			"ok": true,
			"actor_id": aid,
			"cmd_id": cid,
			"committed_revision": next_rev,
			"recipe": candidate.duplicate(true),
			"is_idempotent_replay": false,
		}
		if not cid.is_empty():
			_receipts_by_cmd[cid] = receipt.duplicate(true)
		return receipt


# M1-11 canonical state keys
var _active_race_id: String = "race_morningstar_human"
var _player_recipe: Dictionary = {}
var _wardrobe_slots: Dictionary = {}
var _active_weapon_id: String = "iron_longsword"
var _loaded_zones: Dictionary = {} # zone_id -> bool
var _tx_seq: int = 0

# Hero avatar, XPBD cloth & 1P/3P wardrobe runtime state (single owner)
var _studio_actor: RefCounted = null
var _hero_avatar_node: Node3D = null
var _hero_animator: CreatureAnimator = null
var _hero_wearable_fitter: WearableFitter = null
var _hero_wearable_count: int = 0
var _hero_garment_ids: Array[String] = []
var _hero_hydrated_from: String = "fallback"
var _hero_anim_primitive: String = "idle"
var _hero_action_time_sec: float = 0.0
var _hero_active_action: String = "idle"
var _hero_upper_action: String = ""
var _hero_upper_weight: float = 0.0
var _hero_xpbd_collider_script: Script = null
var _hero_cape_sheet: Dictionary = {}
var _hero_xpbd_last_audit: Dictionary = {}
var _using_v02_xpbd_cloth: bool = false
var _wardrobe_1p_sync: Node = null
var _using_v04_wardrobe_sync: bool = false

# Character v2 runtime state (single owner)
var _hero_avatar_rig_v2: AvatarRig = null
var _hero_assembler_v2: CharacterAssembler = null
var _hero_facial_channels: FacialChannels = null
var _hero_eye_materials_v2: Array[ShaderMaterial] = []
var _hero_appearance_recipe_v2: Dictionary = {}
var _hero_mounted_v2_plans: Dictionary = {}
var _hero_expression_state: Dictionary = {
	"expression": "neutral",
	"eye_state": "normal",
	"jaw_open_rad": 0.0,
	"shutter_step": 0,
	"rebind_revision": 0,
}
var _character_save_adapter: CharacterSaveAdapter = null
var _character_replicator: CharacterReplicationController = null
var _local_character_hub_shim: Node = null
var _applying_customizer_receipt: bool = false
var _preserving_custom_recipe_on_rehydrate: bool = false
var _character_v2_cmd_seq: int = 0
var _character_v2_rebind_rev: int = 0
var _loaded_character_zones: Dictionary = {}
var _zone_character_specs_cache: Dictionary = {}
var _zone_character_signatures_cache: Dictionary = {}
var _active_origin_spawn: Dictionary = {}


func get_service_id() -> StringName:
	return &"world_character"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"character.active_race_id",
		"character.player_recipe",
		"character.wardrobe_slots",
		"character.active_weapon_id",
		"character.loaded_zones",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_bootstrap", "world_streaming"])


# ------------------------------------------------------------------------------
# M1-11 Service Contract API + M3-03 Motion Verdict Cape Bridge
# ------------------------------------------------------------------------------

func select_race(race_id: String) -> Error:
	var clean: String = race_id.strip_edges()
	if clean.is_empty():
		return ERR_INVALID_PARAMETER
	_active_race_id = clean
	_player_recipe["raceId"] = clean
	if _context != null:
		_context.emit_domain_event(&"character.race_changed", {"race_id": clean}, _last_tick)
	return OK


func get_active_race_id() -> String:
	return _active_race_id


func apply_appearance_recipe(recipe: Dictionary) -> Dictionary:
	if recipe.is_empty():
		return {"ok": false, "reason": "empty_recipe"}
	_player_recipe = recipe.duplicate(true)
	if _player_recipe.has("raceId"):
		_active_race_id = str(_player_recipe["raceId"])
	if _context != null:
		_context.emit_domain_event(&"character.appearance_committed", {
			"actor_id": str(_player_recipe.get("actorId", "player_hero")),
			"revision": int(_player_recipe.get("revision", 1)),
		}, _last_tick)
	return {"ok": true, "recipe": _player_recipe.duplicate(true)}


func execute_equipment_tx(op: Dictionary) -> Dictionary:
	var slot_id: String = str(op.get("slot_id", "")).strip_edges()
	var item_id: String = str(op.get("item_id", "")).strip_edges()
	var action: String = str(op.get("action", "equip")).strip_edges().to_lower()
	if slot_id.is_empty():
		return {"ok": false, "reason": "missing_slot_id"}
	_tx_seq += 1
	if action == "unequip" or item_id.is_empty():
		_wardrobe_slots.erase(slot_id)
	else:
		_wardrobe_slots[slot_id] = item_id
	var receipt: Dictionary = {
		"ok": true,
		"tx_seq": _tx_seq,
		"action": action,
		"slot_id": slot_id,
		"item_id": item_id,
	}
	if _context != null:
		_context.emit_domain_event(&"character.equipment_tx", receipt, _last_tick)
	return receipt


func set_active_weapon(weapon_id: String) -> void:
	var clean: String = weapon_id.strip_edges()
	if clean.is_empty():
		return
	_active_weapon_id = clean


func get_active_weapon_id() -> String:
	return _active_weapon_id


func sync_character_zone(zone_id: String, loaded: bool) -> Dictionary:
	var clean: String = zone_id.strip_edges()
	if clean.is_empty():
		return {"ok": false}
	_loaded_zones[clean] = loaded
	return {"ok": true, "zone_id": clean, "loaded": loaded}


func get_cape_motion_verdict(asset_id: String, race_id: String = "") -> Dictionary:
	var target_race: String = race_id.strip_edges()
	if target_race.is_empty():
		var spec: Dictionary = get_race_spec(_active_race_id)
		target_race = str(spec.get("entry_id", "c2_rc_race_morningstar_human"))
	return WardrobeRuntime.get_motion_verdict(asset_id, target_race)


func inspect_wardrobe_fit(asset_id: String, race_id: String = "") -> Dictionary:
	var target_race: String = race_id.strip_edges()
	if target_race.is_empty():
		var spec: Dictionary = get_race_spec(_active_race_id)
		target_race = str(spec.get("entry_id", "c2_rc_race_morningstar_human"))
	return WardrobeRuntime.inspect_fit(target_race, asset_id)


func get_wardrobe_motion_summary() -> Dictionary:
	return WardrobeRuntime.get_runtime_summary()


# ------------------------------------------------------------------------------
# Playable Race Switching, Hero Avatar Hydration, XPBD Cloth & Starter Garments
# ------------------------------------------------------------------------------

func normalize_race_id(raw_id: String) -> String:
	var clean: String = raw_id.strip_edges().to_lower()
	if LEGACY_CHARACTER_RACE_MAP.has(clean):
		return str(LEGACY_CHARACTER_RACE_MAP[clean])
	for r: Dictionary in PLAYABLE_RACES:
		if str(r["id"]).to_lower() == clean or str(r["entry_id"]).to_lower() == clean or str(r["name_en"]).to_lower() == clean:
			return str(r["id"])
	if AppearanceDraftController.RACE_LABELS_ZH.has(clean):
		return clean
	return str(PLAYABLE_RACES[0]["id"])


func get_race_spec(race_id: String) -> Dictionary:
	var norm: String = normalize_race_id(race_id)
	for r: Dictionary in PLAYABLE_RACES:
		if str(r["id"]) == norm:
			return r
	var studio_race := StudioSites.resolve_race(norm)
	return studio_race if not studio_race.is_empty() else PLAYABLE_RACES[0]


func get_playable_races() -> Array[Dictionary]:
	return PLAYABLE_RACES.duplicate(true)


func get_homeland_spawn_for_race(
	race_id: String,
	origin_id: String = "",
	prefer_homeland: bool = false
) -> Dictionary:
	var spec: Dictionary = get_race_spec(race_id)
	var canon_entry: String = str(spec.get("entry_id", race_id))
	return StudioSites.resolve_origin_spawn(canon_entry, origin_id, prefer_homeland)


func get_active_origin_spawn() -> Dictionary:
	return _active_origin_spawn.duplicate(true)


func get_active_race_info() -> Dictionary:
	var spec: Dictionary = get_race_spec(_active_race_id)
	var out: Dictionary = spec.duplicate(true)
	out["wearable_count"] = _hero_wearable_count
	out["garment_ids"] = _hero_garment_ids.duplicate()
	out["hydrated_from"] = _hero_hydrated_from
	if not _active_origin_spawn.is_empty():
		out["origin_spawn"] = _active_origin_spawn.duplicate(true)
	return out


func get_hero_wearable_count() -> int:
	return _hero_wearable_count


func switch_playable_race(race_id: String) -> Dictionary:
	var w: Variant = _world()
	if w != null and bool(w._studio_embarked):
		return {"ok": false, "reason": "race_locked"}
	var norm: String = normalize_race_id(race_id)
	_active_race_id = norm
	hydrate_player_voxel_avatar()

	var info: Dictionary = get_active_race_info()
	if w != null:
		if w.hud != null:
			w.hud.set_active_race_highlight(_active_race_id)
			w.hud.show_toast("主角种族切换为: %s (已穿戴 %d 件起始服饰)" % [str(info["label"]), _hero_wearable_count], 2.2)
			w.hud.push_log("角色外观已切换为 %s, 穿戴 %d 件起始装备。" % [str(info["name_zh"]), _hero_wearable_count], "action")
		w.call("submit_runtime_command", "set_tag", {
			"key": "player_race_id",
			"value": _active_race_id,
		})
		w.playable_race_changed.emit(_active_race_id, info)
	if _context != null:
		_context.emit_domain_event(&"character.race_changed", {"race_id": _active_race_id}, _last_tick)
	return {"ok": true, "race": info}


func cycle_playable_race() -> Dictionary:
	var cur_idx: int = 0
	for i: int in range(PLAYABLE_RACES.size()):
		if str(PLAYABLE_RACES[i]["id"]) == _active_race_id:
			cur_idx = i
			break
	var next_race: Dictionary = PLAYABLE_RACES[(cur_idx + 1) % PLAYABLE_RACES.size()]
	return switch_playable_race(str(next_race["id"]))


func hydrate_player_voxel_avatar() -> void:
	var w: Variant = _world()
	if w == null or w.player == null:
		return
	var avatar_root: Node3D = w.player.get_node_or_null("AvatarVisual") as Node3D
	if avatar_root == null:
		return

	var saved_wardrobe_state: Dictionary = {}
	var reattach_wardrobe: bool = false
	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("is_attached") and bool(_wardrobe_1p_sync.call("is_attached")):
		if _wardrobe_1p_sync.has_method("export_state"):
			var raw_ws: Variant = _wardrobe_1p_sync.call("export_state")
			if raw_ws is Dictionary:
				saved_wardrobe_state = (raw_ws as Dictionary).duplicate(true)
		if _wardrobe_1p_sync.has_method("detach_from_world"):
			_wardrobe_1p_sync.call("detach_from_world")
		reattach_wardrobe = true

	teardown_hero_character_v2_nodes()

	_hero_avatar_node = null
	_hero_animator = null
	_hero_wearable_fitter = null
	_hero_wearable_count = 0
	_hero_garment_ids.clear()
	_hero_hydrated_from = "fallback"

	for child: Node in avatar_root.get_children():
		avatar_root.remove_child(child)
		child.free()

	var race: Dictionary = get_race_spec(_active_race_id)
	var hero_entry_id: String = str(race["entry_id"])
	var archetype: String = str(race.get("archetype", "standard"))
	var upper_id: String = str(race.get("upper_garment", "")).strip_edges()
	var cloak_id: String = str(race.get("cloak_garment", "")).strip_edges()

	var catalog_wearables: Array = []
	var studio_embarked: bool = bool(w._studio_embarked)
	if studio_embarked:
		upper_id = ""
		cloak_id = ""
	if not upper_id.is_empty():
		if w._hydrator == null or not w._hydrator.has_method("has_formal_asset") or bool(w._hydrator.call("has_formal_asset", upper_id)):
			catalog_wearables.append({"entry_id": upper_id, "slot": "torso", "body_radius": 0.28})
	if not cloak_id.is_empty():
		if w._hydrator == null or not w._hydrator.has_method("has_formal_asset") or bool(w._hydrator.call("has_formal_asset", cloak_id)):
			catalog_wearables.append({"entry_id": cloak_id, "slot": "cape", "body_radius": 0.28})

	var hero_node: Node3D = null
	var fitter: WearableFitter = null
	var hydrated_eye_mats: Array[ShaderMaterial] = []

	if not studio_embarked and w._hydrator != null and w._hydrator.has_method("hydrate_asset"):
		var hres: Dictionary = w._hydrator.call(
			"hydrate_asset",
			hero_entry_id,
			avatar_root,
			Transform3D.IDENTITY,
			{
				"node_name": "HeroVoxelAvatar",
				"as_creature": true,
				"family_id": str(race.get("family_id", "human")),
				"archetype": "biped",
				"collision": false,
				"wearables": catalog_wearables,
			}
		)
		if bool(hres.get("ok", false)) and hres.get("node", null) is Node3D:
			hero_node = hres["node"] as Node3D
			_hero_hydrated_from = str(hres.get("hydrated_from", "fallback"))
			if hres.get("animator", null) is CreatureAnimator:
				_hero_animator = hres["animator"] as CreatureAnimator
			if hres.get("wearable_fitter", null) is WearableFitter:
				fitter = hres["wearable_fitter"] as WearableFitter
			var raw_em: Variant = hres.get("eye_materials", [])
			if raw_em is Array:
				for em_v: Variant in (raw_em as Array):
					if em_v is ShaderMaterial and is_instance_valid(em_v):
						hydrated_eye_mats.append(em_v as ShaderMaterial)
			if _hero_hydrated_from != "fallback":
				w._loaded_glb_count = int(w._loaded_glb_count) + 1
				for cw: Variant in catalog_wearables:
					if cw is Dictionary:
						_hero_garment_ids.append(str((cw as Dictionary)["entry_id"]))

	if hero_node == null:
		hero_node = Node3D.new()
		hero_node.name = "HeroVoxelAvatar"
		avatar_root.add_child(hero_node)

	if fitter == null:
		fitter = WearableFitter.new()
		fitter.name = "HeroWearableFitter"
		hero_node.add_child(fitter)

	_hero_avatar_node = hero_node
	_hero_wearable_fitter = fitter
	_hero_anim_primitive = "idle"
	_hero_eye_materials_v2 = hydrated_eye_mats
	attach_hero_character_v2_rig(hero_node, fitter, race, archetype)

	if not studio_embarked:
		_fit_starter_voxel_garments(hero_node, fitter, race, archetype)
	_hero_wearable_count = maxi(fitter.get_fitted_count(), _hero_assembler_v2.get_mounted_records().size() if _hero_assembler_v2 != null else 0)
	init_hero_xpbd_cloth()

	if reattach_wardrobe and _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync):
		var rpg_rebind: Node = null
		if w._subsystem_hub != null and is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("get_rpg_progression"):
			var raw_rpg_r: Variant = w._subsystem_hub.call("get_rpg_progression")
			if raw_rpg_r is Node and is_instance_valid(raw_rpg_r):
				rpg_rebind = raw_rpg_r as Node
		_wardrobe_1p_sync.call("attach_to_world", w.player, _hero_wearable_fitter, rpg_rebind, w.hud, _hero_avatar_node, w._hydrator)
		if not saved_wardrobe_state.is_empty() and _wardrobe_1p_sync.has_method("import_state"):
			_wardrobe_1p_sync.call("import_state", saved_wardrobe_state)
		_hero_wearable_count = maxi(_hero_wearable_fitter.get_fitted_count(), _hero_assembler_v2.get_mounted_records().size() if _hero_assembler_v2 != null else 0)

	var target_eye_scale: float = float(race.get("eye_scale", 1.0))
	if _preserving_custom_recipe_on_rehydrate and not _hero_appearance_recipe_v2.is_empty():
		var custom_hs: float = float(_hero_appearance_recipe_v2.get("heightScale", 0.0))
		if custom_hs >= 0.72 and custom_hs <= 1.25:
			target_eye_scale = clampf(custom_hs, 0.72, 1.18)
	w.player.set_avatar_eye_height_scale(target_eye_scale)
	if is_instance_valid(w._hunt):
		w._hunt.refit()
		w._hunt.sync_slot()
	if w.player.has_method("_sync_avatar_shadow_mode"):
		w.player.call("_sync_avatar_shadow_mode")


func init_hero_xpbd_cloth() -> void:
	_hero_cape_sheet.clear()
	_hero_xpbd_last_audit.clear()
	_using_v02_xpbd_cloth = false
	if _hero_avatar_node == null or not is_instance_valid(_hero_avatar_node):
		return
	if _hero_xpbd_collider_script == null and ResourceLoader.exists(V02_XPBD_CLOTH_PATH):
		var sres: Resource = ResourceLoader.load(V02_XPBD_CLOTH_PATH)
		if sres is Script:
			_hero_xpbd_collider_script = sres as Script
	if _hero_xpbd_collider_script == null:
		return
	var sheet_v: Variant = _hero_xpbd_collider_script.call("create_cape_sheet", _hero_avatar_node, 5, 7, 0.46, 0.84)
	if sheet_v is Dictionary and not (sheet_v as Dictionary).is_empty():
		_hero_cape_sheet = sheet_v as Dictionary
		_using_v02_xpbd_cloth = true


func trigger_player_action(action_name: String, context: Dictionary = {}) -> Dictionary:
	var clean_act: String = action_name.strip_edges().to_lower()
	if clean_act.is_empty():
		return {"ok": false, "reason": "empty_action"}
	var w: Variant = _world()
	var dur: float = float(context.get("duration_s", -1.0))
	var upper_only: bool = bool(context.get("upper_overlay", false))
	var res: Dictionary = {"ok": true, "action": clean_act, "upper_overlay": upper_only}
	if w != null and w.player != null and w.player.has_method("trigger_player_action"):
		res = w.player.call("trigger_player_action", clean_act, dur, upper_only) as Dictionary
		if not bool(res.get("ok", false)):
			return res
	if upper_only:
		_hero_upper_action = clean_act
		_hero_upper_weight = clampf(float(context.get("upper_weight", 0.92)), 0.0, 1.0)
	else:
		_hero_active_action = clean_act
	var expr_meta: Dictionary = _apply_hero_action_facial_sync(clean_act, _hero_action_time_sec)
	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		var pose_ctx: Dictionary = context.duplicate(true)
		if upper_only:
			pose_ctx["upper_action"] = clean_act
			pose_ctx["upper_weight"] = _hero_upper_weight
		_hero_avatar_rig_v2.blend_action_pose(_hero_active_action, _hero_action_time_sec, 0.016, pose_ctx)
	res["expression"] = str(expr_meta.get("expression", "neutral"))
	res["upper_action"] = _hero_upper_action
	res["upper_weight"] = _hero_upper_weight
	return res


func trigger_player_emote(emote_name: String, context: Dictionary = {}) -> Dictionary:
	var clean_em: String = emote_name.strip_edges().to_lower()
	var w: Variant = _world()
	if w != null and w.player != null and w.player.has_method("trigger_player_emote"):
		var dur: float = float(context.get("duration_s", -1.0))
		var p_res: Dictionary = w.player.call("trigger_player_emote", clean_em, dur) as Dictionary
		if not bool(p_res.get("ok", false)):
			return p_res
		var is_overlay: bool = bool(p_res.get("upper_overlay", false))
		if is_overlay:
			_hero_upper_action = clean_em
			_hero_upper_weight = clampf(float(context.get("upper_weight", 0.92)), 0.0, 1.0)
		else:
			_hero_active_action = clean_em
		var expr_meta: Dictionary = _apply_hero_action_facial_sync(clean_em, _hero_action_time_sec)
		if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
			var pose_ctx: Dictionary = context.duplicate(true)
			if is_overlay:
				pose_ctx["upper_action"] = clean_em
				pose_ctx["upper_weight"] = _hero_upper_weight
			_hero_avatar_rig_v2.blend_action_pose(_hero_active_action, _hero_action_time_sec, 0.016, pose_ctx)
		p_res["expression"] = str(expr_meta.get("expression", "neutral"))
		p_res["upper_action"] = _hero_upper_action
		p_res["upper_weight"] = _hero_upper_weight
		return p_res
	return trigger_player_action(clean_em, context)


func get_hero_action_state() -> Dictionary:
	return {
		"action": _hero_active_action,
		"upper_action": _hero_upper_action,
		"upper_weight": _hero_upper_weight,
		"anim_time_s": _hero_action_time_sec,
		"expression": str(_hero_expression_state.get("expression", "neutral")),
	}


func _apply_hero_action_facial_sync(action_name: String, t_val: float) -> Dictionary:
	var expr_meta: Dictionary = FacialChannels.resolve_expression_for_humanoid_action(action_name)
	var expr: String = str(expr_meta.get("expression", "neutral"))
	var estate: String = str(expr_meta.get("eye_state", "normal"))
	if _hero_facial_channels == null:
		_hero_facial_channels = FacialChannels.new()
	var sampled: Dictionary = _hero_facial_channels.sample(expr, t_val, estate, action_name, 1.8)
	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2) and _hero_avatar_rig_v2.skeleton != null:
		var f_rots: Dictionary = FacialChannels.compute_facial_bone_rotations(sampled, expr_meta, t_val)
		for bn_v: Variant in f_rots.keys():
			var bn: String = str(bn_v)
			var bidx: int = _hero_avatar_rig_v2.skeleton.find_bone(bn)
			if bidx >= 0:
				_hero_avatar_rig_v2.skeleton.set_bone_pose_rotation(bidx, Quaternion.from_euler(f_rots[bn] as Vector3))
	for sm: ShaderMaterial in _hero_eye_materials_v2:
		if sm != null and is_instance_valid(sm):
			_hero_facial_channels.apply_to_shader_material(sm)
	_hero_expression_state["expression"] = str(sampled.get("expression", expr))
	_hero_expression_state["eye_state"] = estate
	_hero_expression_state["jaw_open_rad"] = snappedf(float(sampled.get("jaw_open_rad", 0.0)), 0.001)
	_hero_expression_state["shutter_step"] = int(sampled.get("shutter_step", 0))
	_hero_expression_state["blink_closed"] = snappedf(float(sampled.get("blink_closed", 0.0)), 0.001)
	_hero_expression_state["pupil_dilation"] = snappedf(float(sampled.get("pupil_dilation", 0.45)), 0.001)
	return expr_meta


func step_hero_animation_and_cloth(delta: float) -> void:
	var w: Variant = _world()
	if w == null or w.player == null:
		return
	var dt: float = maxf(0.0, delta)
	_hero_action_time_sec += dt
	var horiz_speed: float = Vector2(w.player.velocity.x, w.player.velocity.z).length()
	var desired_prim: String = "idle"
	var upper_act: String = ""
	var upper_w: float = 0.0
	var blend_s: float = 0.18

	if w.player.has_method("resolve_player_action_state"):
		var astate: Dictionary = w.player.call("resolve_player_action_state") as Dictionary
		desired_prim = str(astate.get("action", "idle"))
		upper_act = str(astate.get("upper_action", ""))
		upper_w = clampf(float(astate.get("upper_weight", 0.0)), 0.0, 1.0)
		blend_s = float(astate.get("blend_s", 0.18))
	elif w.player.get_locomotion_state() == PlayerController.LocomotionState.ROLLING:
		desired_prim = "dodge"
		blend_s = 0.08
	elif horiz_speed > 7.2:
		desired_prim = "sprint"
	elif horiz_speed > 5.0:
		desired_prim = "run"
	elif horiz_speed > 3.2:
		desired_prim = "jog"
	elif horiz_speed > 0.45:
		desired_prim = "walk"

	_hero_active_action = desired_prim
	_hero_upper_action = upper_act
	_hero_upper_weight = upper_w

	if _hero_animator != null and is_instance_valid(_hero_animator):
		var anim_prim: String = upper_act if (not upper_act.is_empty() and upper_w >= 0.55 and desired_prim == "idle") else desired_prim
		if anim_prim != _hero_anim_primitive:
			_hero_anim_primitive = anim_prim
			_hero_animator.transition_to_cue({
				"primitive": anim_prim,
				"channel": "locomotion" if anim_prim in ["walk", "jog", "run", "sprint", "crouch_walk", "swim", "climb"] else "posture",
				"intensity": 0.85 if anim_prim in ["run", "sprint", "heavy_cleave", "combo_slash_3"] else 0.55,
				"loop_mode": "loop",
				"variant_seed": 1,
			}, blend_s)
		_hero_animator.step_animation(dt)

	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		var pose_ctx: Dictionary = {"blend_s": blend_s}
		if not upper_act.is_empty() and upper_w > 0.001:
			pose_ctx["upper_action"] = upper_act
			pose_ctx["upper_weight"] = upper_w
		_hero_avatar_rig_v2.blend_action_pose(desired_prim, _hero_action_time_sec, dt, pose_ctx)
		var expr_src: String = upper_act if (not upper_act.is_empty() and upper_w >= 0.45) else desired_prim
		_apply_hero_action_facial_sync(expr_src, _hero_action_time_sec)

	if is_instance_valid(_wardrobe_1p_sync):
		_wardrobe_1p_sync.call("step_catalog_action", dt)

	if _hero_wearable_fitter != null and is_instance_valid(_hero_wearable_fitter):
		var weather_id: String = str(w.WEATHER_MODES[w._weather_index]["id"])
		var wind_vec := Vector3(0.6, 0.0, -0.8) if weather_id == "clear" else Vector3(2.4, 0.0, -1.6)
		if w._atmosphere_v2 != null and is_instance_valid(w._atmosphere_v2) and w._atmosphere_v2.has_method("get_wind_vector"):
			wind_vec = w._atmosphere_v2.call("get_wind_vector") as Vector3
		_hero_wearable_fitter.step_secondary_motion(delta, w.player.velocity, wind_vec)
		var in_first_person: bool = w.player.has_method("is_first_person") and bool(w.player.call("is_first_person"))
		var wardrobe_owns_cape: bool = _using_v04_wardrobe_sync and _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("step_cape_cloth")
		if not in_first_person:
			if wardrobe_owns_cape:
				var w_audit_v: Variant = _wardrobe_1p_sync.call("step_cape_cloth", delta, wind_vec)
				if w_audit_v is Dictionary:
					_hero_xpbd_last_audit = w_audit_v as Dictionary
			elif _using_v02_xpbd_cloth and _hero_xpbd_collider_script != null and _hero_avatar_node != null and is_instance_valid(_hero_avatar_node) and not _hero_cape_sheet.is_empty():
				var audit_v: Variant = _hero_xpbd_collider_script.call("step_xpbd_sheet", _hero_cape_sheet, _hero_avatar_node, delta, wind_vec, 2, 2)
				if audit_v is Dictionary:
					_hero_xpbd_last_audit = audit_v as Dictionary


func _fit_starter_voxel_garments(
	hero_node: Node3D,
	fitter: WearableFitter,
	race: Dictionary,
	archetype: String
) -> void:
	var arch_scale: Vector3 = WearableFitter.BODY_ARCHETYPE_SCALES.get(archetype, Vector3.ONE) as Vector3
	var tunic_col: Color = race.get("tunic_color", Color(0.24, 0.34, 0.50, 1.0)) as Color
	var trouser_col: Color = race.get("trouser_color", Color(0.22, 0.21, 0.20, 1.0)) as Color
	var boot_col: Color = race.get("boot_color", Color(0.30, 0.20, 0.13, 1.0)) as Color

	if fitter.get_fitted_count() == 0:
		var tunic_node: Node3D = _make_voxel_garment_piece("StarterTunic", Vector3(0.48, 0.56, 0.28) * arch_scale, tunic_col)
		fitter.fit_wearable(hero_node, "torso", tunic_node, 0.26 * arch_scale.x)
		_hero_garment_ids.append("starter_voxel_tunic")

	var belt_node: Node3D = _make_voxel_garment_piece("StarterBelt", Vector3(0.46, 0.10, 0.28) * arch_scale, Color(0.34, 0.21, 0.12, 1.0), Color(0.86, 0.68, 0.28, 1.0))
	fitter.fit_wearable(hero_node, "belt", belt_node, 0.24 * arch_scale.x)
	_hero_garment_ids.append("starter_leather_belt")

	var trouser_l: Node3D = _make_voxel_garment_piece("StarterTrouserL", Vector3(0.18, 0.38, 0.19) * arch_scale, trouser_col)
	fitter.fit_wearable(hero_node, "thigh_l", trouser_l, 0.16 * arch_scale.x)
	var trouser_r: Node3D = _make_voxel_garment_piece("StarterTrouserR", Vector3(0.18, 0.38, 0.19) * arch_scale, trouser_col)
	fitter.fit_wearable(hero_node, "thigh_r", trouser_r, 0.16 * arch_scale.x)
	_hero_garment_ids.append("starter_traveler_trousers")

	var boot_l: Node3D = _make_voxel_garment_piece("StarterBootL", Vector3(0.15, 0.16, 0.24) * arch_scale, boot_col)
	fitter.fit_wearable(hero_node, "foot_l", boot_l, 0.14 * arch_scale.x)
	var boot_r: Node3D = _make_voxel_garment_piece("StarterBootR", Vector3(0.15, 0.16, 0.24) * arch_scale, boot_col)
	fitter.fit_wearable(hero_node, "foot_r", boot_r, 0.14 * arch_scale.x)
	_hero_garment_ids.append("starter_leather_boots")


func _make_voxel_garment_piece(
	piece_name: String,
	dims: Vector3,
	base_col: Color,
	accent_col: Color = Color(0.0, 0.0, 0.0, 0.0)
) -> Node3D:
	var holder := Node3D.new()
	holder.name = piece_name

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_garment_box(st, Vector3.ZERO, dims, base_col)
	if accent_col.a > 0.1:
		_append_garment_box(st, Vector3(0.0, 0.0, dims.z * 0.52), Vector3(dims.x * 0.24, dims.y * 0.85, 0.04), accent_col)
	st.generate_normals()

	var mi := MeshInstance3D.new()
	mi.name = piece_name + "Mesh"
	mi.mesh = st.commit()
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.80
	mi.material_override = mat
	holder.add_child(mi)
	return holder


func _append_garment_box(st: SurfaceTool, center: Vector3, sz: Vector3, col: Color) -> void:
	var h: Vector3 = sz * 0.5
	var p000: Vector3 = center + Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = center + Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = center + Vector3(-h.x, h.y, -h.z)
	var p011: Vector3 = center + Vector3(-h.x, h.y, h.z)
	var p100: Vector3 = center + Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = center + Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = center + Vector3(h.x, h.y, -h.z)
	var p111: Vector3 = center + Vector3(h.x, h.y, h.z)
	_emit_garment_quad(st, p001, p101, p111, p011, col)
	_emit_garment_quad(st, p100, p000, p010, p110, col.darkened(0.08))
	_emit_garment_quad(st, p011, p111, p110, p010, col.lightened(0.08))
	_emit_garment_quad(st, p000, p100, p101, p001, col.darkened(0.18))
	_emit_garment_quad(st, p101, p100, p110, p111, col.darkened(0.04))
	_emit_garment_quad(st, p000, p001, p011, p010, col.darkened(0.10))


func _emit_garment_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(b)
	st.set_color(col)
	st.add_vertex(c)
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(c)
	st.set_color(col)
	st.add_vertex(d)


# ------------------------------------------------------------------------------
# Character v2 Integration (Customizer, Save Migration, NPC Presenter,
# 2PC Equipment Tx, Rig/Expression Rebind, Weapon Swap, 1P/3P, Zone Lifecycle)
# ------------------------------------------------------------------------------

func get_hero_avatar_rig_v2() -> AvatarRig:
	return _hero_avatar_rig_v2


func get_hero_assembler_v2() -> CharacterAssembler:
	return _hero_assembler_v2


func get_hero_facial_channels() -> FacialChannels:
	return _hero_facial_channels


func get_character_save_adapter() -> CharacterSaveAdapter:
	var w: Variant = _world()
	var seed_id: String = str(w._world_seed_id) if w != null else "cinder_crown_20261221"
	if _character_save_adapter == null:
		_character_save_adapter = CharacterSaveAdapter.new()
		_character_save_adapter.clear_state("quicksave", seed_id)
	return _character_save_adapter


func get_character_replicator() -> CharacterReplicationController:
	if _character_replicator == null:
		_character_replicator = CharacterReplicationController.new()
		_character_replicator.set_authority(true, 1)
	return _character_replicator


func get_npc_appearance_presenter() -> NpcAppearancePresenter:
	var w: Variant = _world()
	if w != null and w._npc_ecology != null and is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("get_appearance_presenter"):
		var pv: Variant = w._npc_ecology.call("get_appearance_presenter")
		if pv is NpcAppearancePresenter:
			return pv as NpcAppearancePresenter
	return null


func get_player_appearance_recipe_v2() -> Dictionary:
	return _hero_appearance_recipe_v2.duplicate(true)


func get_hero_expression_state() -> Dictionary:
	return _hero_expression_state.duplicate(true)


func next_character_v2_cmd_id(prefix: String) -> String:
	_character_v2_cmd_seq += 1
	return "cmd_%s_%d" % [prefix.strip_edges().to_lower(), _character_v2_cmd_seq]


func prepare_ecology_layout_for_character_v2(raw_layout: Variant) -> Dictionary:
	var w: Variant = _world()
	var out: Dictionary = {}
	if raw_layout is Dictionary:
		out = (raw_layout as Dictionary).duplicate(false)
	if w != null:
		out["world_seed"] = w._world_seed
		if w._subsystem_hub != null and is_instance_valid(w._subsystem_hub):
			out["subsystem_hub"] = w._subsystem_hub
	if out.has("npc_stations") and out["npc_stations"] is Array:
		var seen: Dictionary = {}
		var dedup: Array = []
		for item: Variant in (out["npc_stations"] as Array):
			if not (item is Dictionary):
				continue
			var sd: Dictionary = item as Dictionary
			var nid: String = str(sd.get("stable_npc_id", sd.get("id", ""))).strip_edges()
			if nid.is_empty() or seen.has(nid):
				continue
			seen[nid] = true
			dedup.append(sd)
		out["npc_stations"] = dedup
	return out


func strip_npc_temp_fallback_placeholders() -> void:
	var w: Variant = _world()
	if w == null or w._npc_ecology == null or not is_instance_valid(w._npc_ecology) or not w._npc_ecology.has_method("get_npcs"):
		return
	var npcs_v: Variant = w._npc_ecology.call("get_npcs")
	if not (npcs_v is Array):
		return
	for npc_raw: Variant in (npcs_v as Array):
		if not (npc_raw is Dictionary):
			continue
		var npc: Dictionary = npc_raw as Dictionary
		var host_node: Node3D = npc.get("node", null) as Node3D
		var rig: AvatarRig = npc.get("avatar_rig", null) as AvatarRig
		if host_node == null or not is_instance_valid(host_node):
			continue
		if rig == null or not is_instance_valid(rig):
			continue
		var fb_rig: Node = host_node.get_node_or_null("FallbackVoxelRig")
		if fb_rig != null and is_instance_valid(fb_rig):
			var anim: CreatureAnimator = npc.get("animator", null) as CreatureAnimator
			if anim != null and is_instance_valid(anim) and rig.skeleton != null:
				anim.set("_skeleton", rig.skeleton)
				if anim.has_method("bind_motion_v2"):
					anim.call("bind_motion_v2", rig.skeleton, "humanoid", {"topology": "humanoid"})
			if w._hydrator != null and w._hydrator.has_method("release_hydrated_hierarchy"):
				w._hydrator.call("release_hydrated_hierarchy", fb_rig)
			else:
				host_node.remove_child(fb_rig)
				fb_rig.free()
			host_node.set_meta("hydrated_from", "modular_v2_presenter")
			npc["hydrated_from"] = "modular_v2_presenter"
			var presenter_eye_mats: Array[ShaderMaterial] = collect_eye_shader_materials(host_node)
			if not presenter_eye_mats.is_empty():
				npc["eye_materials"] = presenter_eye_mats


func build_sculpted_hero_modular_body_v2(rig: AvatarRig, palette: Dictionary) -> Array[ShaderMaterial]:
	var w: Variant = _world()
	var eye_mats: Array[ShaderMaterial] = []
	if rig == null or not is_instance_valid(rig) or rig.skeleton == null:
		return eye_mats

	var skin_col: Color = AvatarRig.parse_palette_color(palette.get("skin_living", "#dca57c"), Color(0.86, 0.65, 0.49, 1.0))
	var hair_col: Color = AvatarRig.parse_palette_color(palette.get("hair", "#2b211a"), Color(0.17, 0.13, 0.10, 1.0))
	var iris_col: Color = AvatarRig.parse_palette_color(palette.get("eye_iris", "#3d6e8c"), Color(0.24, 0.43, 0.55, 1.0))

	var body_defs: Array[Dictionary] = [
		{"name": "HeroHeadShell", "bone": "head", "region": "HEAD", "size": Vector3(0.24, 0.25, 0.24), "offset": Vector3(0.0, 0.04, 0.0), "channel": "skin_living"},
		{"name": "HeroNeckShell", "bone": "neck", "region": "NECK", "size": Vector3(0.11, 0.10, 0.11), "offset": Vector3(0.0, 0.02, 0.0), "channel": "skin_living"},
		{"name": "HeroChestShell", "bone": "chest", "region": "TORSO_UPPER", "size": Vector3(0.36, 0.32, 0.22), "offset": Vector3(0.0, 0.0, 0.0), "channel": "skin_living"},
		{"name": "HeroAbdomenShell", "bone": "spine", "region": "TORSO_LOWER", "size": Vector3(0.30, 0.22, 0.20), "offset": Vector3(0.0, 0.0, 0.0), "channel": "skin_living"},
		{"name": "HeroPelvisShell", "bone": "pelvis", "region": "PELVIS", "size": Vector3(0.31, 0.18, 0.21), "offset": Vector3(0.0, 0.0, 0.0), "channel": "skin_living"},
		{"name": "HeroHandLShell", "bone": "hand.L", "region": "HAND_L", "size": Vector3(0.08, 0.10, 0.09), "offset": Vector3(0.0, -0.02, 0.0), "channel": "skin_living"},
		{"name": "HeroHandRShell", "bone": "hand.R", "region": "HAND_R", "size": Vector3(0.08, 0.10, 0.09), "offset": Vector3(0.0, -0.02, 0.0), "channel": "skin_living"},
	]
	for bdef: Dictionary in body_defs:
		var bone_name: String = str(bdef["bone"])
		var att: BoneAttachment3D = rig.get_or_create_anchor(bone_name)
		if att == null:
			continue
		var holder := Node3D.new()
		holder.name = str(bdef["name"])
		holder.position = bdef["offset"] as Vector3
		holder.set_meta("body_region", str(bdef["region"]))
		var mi := MeshInstance3D.new()
		mi.name = str(bdef["name"]) + "Mesh"
		mi.mesh = LocalGeometry.prism(bdef["size"] as Vector3, 0.022, skin_col, 1.0)
		mi.set_meta("palette_channel", str(bdef["channel"]))
		mi.set_meta("body_region", str(bdef["region"]))
		holder.add_child(mi)
		att.add_child(holder)

	var face_root := Node3D.new()
	face_root.name = "HeroModularFaceV2"
	var eye_shader: Shader = null
	if w != null and w._hydrator != null and w._hydrator.has_method("get_voxel_shader_for_pass"):
		eye_shader = w._hydrator.call("get_voxel_shader_for_pass", "opaque") as Shader
	for side_x: float in [-0.052, 0.052]:
		var eye_mi := MeshInstance3D.new()
		eye_mi.name = "OptionBEye_%s" % ("L" if side_x < 0.0 else "R")
		eye_mi.mesh = LocalGeometry.prism(Vector3(0.042, 0.036, 0.018), 0.004, iris_col, 1.0)
		eye_mi.position = Vector3(side_x, 0.045, 0.112)
		eye_mi.set_meta("is_option_b_eye", true)
		eye_mi.set_meta("palette_channel", "eye_iris")
		var sm := ShaderMaterial.new()
		if eye_shader != null:
			sm.shader = eye_shader
		sm.set_shader_parameter("eye_shutter_steps", FacialChannels.SHUTTER_STEPS)
		sm.set_shader_parameter("eye_shutter_step", 0)
		sm.set_shader_parameter("eye_recess_depth_vox", 1.0)
		sm.set_shader_parameter("eye_blink_closed", 0.0)
		sm.set_shader_parameter("eye_pupil_dilation", 0.45)
		sm.set_shader_parameter("eye_catchlight_gain", 0.94)
		sm.set_meta("is_option_b_eye_material", true)
		eye_mi.material_override = sm
		eye_mats.append(sm)
		face_root.add_child(eye_mi)
	rig.attach_modular_part("face", face_root, "head.face")

	var hair_id: String = str(_hero_appearance_recipe_v2.get("hairstyleId", "c6_rc_hair_wavy_short"))
	var h_def := Node3D.new()
	h_def.name = "HairDefault"
	var h_def_mi := MeshInstance3D.new()
	h_def_mi.name = "HairDefaultMesh"
	h_def_mi.mesh = LocalGeometry.dome(0.135, 0.115, 0.140, 6, 12, hair_col)
	h_def_mi.set_meta("palette_channel", "hair")
	h_def.add_child(h_def_mi)

	var h_hat := Node3D.new()
	h_hat.name = "HairUnderHat"
	var h_hat_mi := MeshInstance3D.new()
	h_hat_mi.name = "HairUnderHatMesh"
	h_hat_mi.mesh = LocalGeometry.dome(0.128, 0.075, 0.132, 5, 10, hair_col)
	h_hat_mi.position = Vector3(0.0, -0.025, -0.01)
	h_hat_mi.set_meta("palette_channel", "hair")
	h_hat.add_child(h_hat_mi)

	var h_helm := Node3D.new()
	h_helm.name = "HairUnderHelmet"
	var h_helm_mi := MeshInstance3D.new()
	h_helm_mi.name = "HairUnderHelmetMesh"
	h_helm_mi.mesh = LocalGeometry.dome(0.118, 0.052, 0.122, 4, 8, hair_col)
	h_helm_mi.position = Vector3(0.0, -0.045, -0.015)
	h_helm_mi.set_meta("palette_channel", "hair")
	h_helm.add_child(h_helm_mi)

	rig.register_hair_variants(hair_id, {
		"hair.default": h_def,
		"hair.under_hat": h_hat,
		"hair.under_helmet": h_helm,
	})
	rig.set_palette_overrides(palette, true)
	return eye_mats


func teardown_hero_character_v2_nodes() -> void:
	if _hero_assembler_v2 != null and is_instance_valid(_hero_assembler_v2):
		_hero_assembler_v2.teardown()
		if _hero_assembler_v2.get_parent() != null:
			_hero_assembler_v2.get_parent().remove_child(_hero_assembler_v2)
		_hero_assembler_v2.free()
	_studio_actor = null
	_hero_assembler_v2 = null

	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		_hero_avatar_rig_v2.clear_modular_parts(true)
		if _hero_avatar_rig_v2.get_parent() != null:
			_hero_avatar_rig_v2.get_parent().remove_child(_hero_avatar_rig_v2)
		_hero_avatar_rig_v2.free()
	_hero_avatar_rig_v2 = null
	_hero_eye_materials_v2.clear()


func attach_hero_character_v2_rig(
	hero_node: Node3D,
	fitter: WearableFitter,
	race: Dictionary,
	archetype: String
) -> void:
	var w: Variant = _world()
	if hero_node == null or not is_instance_valid(hero_node):
		return

	if _hero_appearance_recipe_v2.is_empty() or not _preserving_custom_recipe_on_rehydrate:
		_hero_appearance_recipe_v2 = build_default_hero_recipe_v2(race)

	var rig := AvatarRig.new()
	rig.name = "HeroAvatarRigV2"
	hero_node.add_child(rig)
	var rig_arch: String = str((_hero_appearance_recipe_v2.get("bodyProfile", {}) as Dictionary).get("archetype", archetype))
	rig.initialize_rig_v2(rig_arch, {
		"include_facial_bones": true,
		"include_split_skirt_bones": true,
		"enable_motion_v2": true,
	})
	rig.set_saved_hairstyle_id(str(_hero_appearance_recipe_v2.get("hairstyleId", "c6_rc_hair_wavy_short")))
	var pal_ov: Dictionary = extract_palette_overrides_from_recipe(_hero_appearance_recipe_v2)

	var studio_embarked: bool = w != null and bool(w._studio_embarked)
	var fb_rig: Node = hero_node.get_node_or_null("FallbackVoxelRig")
	if studio_embarked:
		_hero_hydrated_from = "studio_live"
		hero_node.set_meta("hydrated_from", _hero_hydrated_from)
	elif _hero_hydrated_from == "fallback" or fb_rig != null:
		var built_eye_mats: Array[ShaderMaterial] = build_sculpted_hero_modular_body_v2(rig, pal_ov)
		if _hero_eye_materials_v2.is_empty():
			_hero_eye_materials_v2 = built_eye_mats
		if fb_rig != null and is_instance_valid(fb_rig):
			if _hero_animator != null and is_instance_valid(_hero_animator) and rig.skeleton != null:
				_hero_animator.set("_skeleton", rig.skeleton)
				if _hero_animator.has_method("bind_motion_v2"):
					_hero_animator.call("bind_motion_v2", rig.skeleton, "humanoid", {"topology": "humanoid"})
			if w != null and w._hydrator != null and w._hydrator.has_method("release_hydrated_hierarchy"):
				w._hydrator.call("release_hydrated_hierarchy", fb_rig)
			else:
				hero_node.remove_child(fb_rig)
				fb_rig.free()
		_hero_hydrated_from = "modular_v2_presenter"
		hero_node.set_meta("hydrated_from", "modular_v2_presenter")
	else:
		rig.set_palette_overrides(pal_ov, false)

	var asm := CharacterAssembler.new()
	asm.name = "HeroCharacterAssemblerV2"
	hero_node.add_child(asm)
	asm.bind_avatar(rig, fitter, "player_hero")
	asm.set_actor_palette(pal_ov)

	_hero_avatar_rig_v2 = rig
	_hero_assembler_v2 = asm
	if studio_embarked:
		_studio_actor = StudioActor.new()
		_studio_actor.bind(rig, asm, true)
		refresh_studio_actor()
		_hero_animator = CreatureAnimator.new()
		hero_node.add_child(_hero_animator)
		_hero_animator.bind_motion_v2(rig.skeleton, "humanoid", {"topology": "humanoid"})

	if _hero_facial_channels == null:
		_hero_facial_channels = FacialChannels.new()
	var pupil_raw: String = str(_hero_appearance_recipe_v2.get("eyePupilStyle", "round"))
	var iris_c: Color = AvatarRig.parse_palette_color(_hero_appearance_recipe_v2.get("eyeIrisHex", "#3d6e8c"), Color(0.24, 0.43, 0.55, 1.0))
	_hero_facial_channels.configure_species(true, 0.0, 1, pupil_raw, iris_c, false)

	if not _hero_mounted_v2_plans.is_empty():
		var saved_plans: Dictionary = _hero_mounted_v2_plans.duplicate(true)
		_hero_mounted_v2_plans.clear()
		var pkeys: Array = saved_plans.keys()
		pkeys.sort()
		for pk_v: Variant in pkeys:
			var pdict: Dictionary = saved_plans[pk_v] as Dictionary
			var hydrated_plan: Dictionary = prepare_runtime_garment_plan_v2(pdict)
			var eq_res: Dictionary = _hero_assembler_v2.equip_garment_plan(hydrated_plan, true, next_character_v2_cmd_id("rehydrate_equip"))
			if bool(eq_res.get("ok", false)):
				_hero_mounted_v2_plans[str(pdict.get("item_instance_id", pk_v))] = pdict

	rebind_player_rig_and_expression(
		str(_hero_expression_state.get("expression", "neutral")),
		str(_hero_expression_state.get("eye_state", "normal"))
	)


func build_default_hero_recipe_v2(race_spec: Dictionary) -> Dictionary:
	var raw_entry: String = str(race_spec.get("entry_id", "c2_rc_race_morningstar_human"))
	var norm_race: Dictionary = CharacterSaveAdapter.normalize_legacy_race_id(raw_entry)
	var canon_race_id: String = str(norm_race.get("race_id", "c2_rc_race_morningstar_human"))
	var arch_raw: String = str(race_spec.get("archetype", "standard")).strip_edges().to_lower()
	var arch: String = arch_raw if arch_raw in ["petite", "standard", "stout"] else "standard"
	var eye_scale: float = clampf(float(race_spec.get("eye_scale", 1.0)), 0.88, 1.14)
	var h_permille: int = clampi(int(round(eye_scale * 1000.0)), CharacterSaveAdapter.HEIGHT_PERMILLE_MIN, CharacterSaveAdapter.HEIGHT_PERMILLE_MAX)
	var h_cm: int = clampi(int(round(176.0 * (float(h_permille) / 1000.0))), CharacterSaveAdapter.HEIGHT_CM_MIN, CharacterSaveAdapter.HEIGHT_CM_MAX)
	var tunic_c: Color = race_spec.get("tunic_color", Color(0.24, 0.34, 0.50, 1.0)) as Color
	var trouser_c: Color = race_spec.get("trouser_color", Color(0.22, 0.21, 0.20, 1.0)) as Color
	var boot_c: Color = race_spec.get("boot_color", Color(0.30, 0.20, 0.13, 1.0)) as Color
	return {
		"schemaVersion": CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION,
		"actorId": "player_hero",
		"raceId": canon_race_id,
		"rigVersion": CharacterSaveAdapter.CANONICAL_RIG_VERSION_V2,
		"rigProfileId": arch,
		"bodyProfile": {
			"profileId": "body_%s" % arch,
			"archetype": arch,
			"heightPermille": h_permille,
			"shoulderPermille": 1080 if arch == "stout" else (940 if arch == "petite" else 1000),
			"waistPermille": 1060 if arch == "stout" else (940 if arch == "petite" else 1000),
			"hipPermille": 1040 if arch == "stout" else (960 if arch == "petite" else 1000),
			"musclePermille": 1120 if arch == "stout" else (920 if arch == "petite" else 1000),
		},
		"heightScale": snappedf(float(h_permille) / 1000.0, 0.001),
		"heightCm": h_cm,
		"facePresetId": "face_default_01",
		"faceStyle": CharacterSaveAdapter.DEFAULT_FACE_STYLE,
		"eyeShapeId": CharacterSaveAdapter.DEFAULT_EYE_SHAPE_ID,
		"noseStyleId": CharacterSaveAdapter.DEFAULT_NOSE_STYLE_ID,
		"mouthStyleId": CharacterSaveAdapter.DEFAULT_MOUTH_STYLE_ID,
		"hairstyleId": "c6_rc_hair_wavy_short",
		"eyebrowId": "brow_natural_01",
		"beardId": null,
		"faceAccessoryId": null,
		"earHornAttachmentId": null,
		"skinToneHex": "#dca57c",
		"hairColorHex": "#2b211a",
		"eyeIrisHex": "#3d6e8c",
		"eyePupilStyle": "round",
		"eyebrowColorHex": "#241c16",
		"beardColorHex": "#2b211a",
		"tattooScarId": null,
		"paletteChannels": {
			"skin_base": "#dca57c",
			"hair_base": "#2b211a",
			"iris_bright": "#3d6e8c",
			"brow": "#241c16",
			"fabric_primary": "#" + tunic_c.to_html(false),
			"fabric_trim": "#" + boot_c.to_html(false),
			"leather": "#" + trouser_c.to_html(false),
		},
		"generatorVersion": 1,
		"revision": 1,
	}


func extract_palette_overrides_from_recipe(recipe: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	var pch_v: Variant = recipe.get("paletteChannels", recipe.get("palette_channels", null))
	if pch_v is Dictionary:
		for k: Variant in (pch_v as Dictionary).keys():
			out[str(k)] = str((pch_v as Dictionary)[k])
	var skin_hex: String = str(recipe.get("skinToneHex", recipe.get("skin_tone_hex", ""))).strip_edges()
	var hair_hex: String = str(recipe.get("hairColorHex", recipe.get("hair_color_hex", ""))).strip_edges()
	var iris_hex: String = str(recipe.get("eyeIrisHex", recipe.get("eye_iris_hex", ""))).strip_edges()
	if not skin_hex.is_empty():
		out["skin_living"] = skin_hex
		out["skin_base"] = skin_hex
	if not hair_hex.is_empty():
		out["hair"] = hair_hex
		out["hair_base"] = hair_hex
	if not iris_hex.is_empty():
		out["eye_iris"] = iris_hex
	return out


func refresh_studio_actor() -> Dictionary:
	if _studio_actor == null:
		return {"ok": true}
	var outfit := {}
	for plan: Dictionary in _hero_mounted_v2_plans.values():
		if plan.has("r6_wardrobe"):
			outfit[plan.host_slot] = {"asset_id": plan.item_id}
	return _studio_actor.apply_live(_hero_appearance_recipe_v2, outfit)


func normalize_hero_recipe_v2(raw_recipe: Dictionary, bump_revision: bool = false, replace_recipe: bool = false) -> Dictionary:
	if replace_recipe:
		var replacement: Dictionary = CharacterSaveAdapter.canonicalize_json(raw_recipe)
		if bump_revision:
			replacement.revision = maxi(int(_hero_appearance_recipe_v2.get("revision", 0)) + 1, int(replacement.get("revision", 1)))
		return replacement
	var base: Dictionary = _hero_appearance_recipe_v2.duplicate(true)
	if base.is_empty():
		base = build_default_hero_recipe_v2(get_race_spec(_active_race_id))
	var merged: Dictionary = base.duplicate(true)
	for k: Variant in raw_recipe.keys():
		var ks: String = str(k)
		if ks == "bodyProfile" and raw_recipe[k] is Dictionary:
			var bp: Dictionary = (merged.get("bodyProfile", {}) as Dictionary).duplicate(true)
			for bk: Variant in (raw_recipe[k] as Dictionary).keys():
				bp[str(bk)] = (raw_recipe[k] as Dictionary)[bk]
			merged["bodyProfile"] = bp
		elif ks == "paletteChannels" and raw_recipe[k] is Dictionary:
			var pc: Dictionary = (merged.get("paletteChannels", {}) as Dictionary).duplicate(true)
			for pk: Variant in (raw_recipe[k] as Dictionary).keys():
				pc[str(pk)] = str((raw_recipe[k] as Dictionary)[pk])
			merged["paletteChannels"] = pc
		elif ks == "face_style":
			if not raw_recipe.has("faceStyle"):
				merged["faceStyle"] = raw_recipe[k]
		elif ks == "eye_shape_id":
			if not raw_recipe.has("eyeShapeId"):
				merged["eyeShapeId"] = raw_recipe[k]
		elif ks == "nose_style_id":
			if not raw_recipe.has("noseStyleId"):
				merged["noseStyleId"] = raw_recipe[k]
		elif ks == "mouth_style_id":
			if not raw_recipe.has("mouthStyleId"):
				merged["mouthStyleId"] = raw_recipe[k]
		elif ks == "face_accessory_id":
			if not raw_recipe.has("faceAccessoryId"):
				merged["faceAccessoryId"] = raw_recipe[k]
		else:
			merged[ks] = raw_recipe[k]

	merged["schemaVersion"] = CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION
	merged["actorId"] = "player_hero"
	merged["rigVersion"] = CharacterSaveAdapter.CANONICAL_RIG_VERSION_V2
	var raw_race: String = str(merged.get("raceId", _active_race_id))
	var rnorm: Dictionary = CharacterSaveAdapter.normalize_legacy_race_id(raw_race)
	merged["raceId"] = str(rnorm.get("race_id", "c2_rc_race_morningstar_human"))

	var bp_out: Dictionary = (merged.get("bodyProfile", {}) as Dictionary).duplicate(true)
	var arch_s: String = str(bp_out.get("archetype", merged.get("rigProfileId", "standard"))).strip_edges().to_lower()
	if not (arch_s in ["petite", "standard", "stout"]):
		arch_s = "standard"
	bp_out["archetype"] = arch_s
	if not CharacterSaveAdapter.is_valid_slug(str(bp_out.get("profileId", ""))):
		bp_out["profileId"] = "body_%s" % arch_s
	var hp_val: int = int(bp_out.get("heightPermille", int(round(float(merged.get("heightScale", 1.0)) * 1000.0))))
	hp_val = clampi(hp_val, CharacterSaveAdapter.HEIGHT_PERMILLE_MIN, CharacterSaveAdapter.HEIGHT_PERMILLE_MAX)
	bp_out["heightPermille"] = hp_val
	for mk: String in ["shoulderPermille", "waistPermille", "hipPermille", "musclePermille"]:
		bp_out[mk] = clampi(int(bp_out.get(mk, 1000)), CharacterSaveAdapter.BODY_MORPH_PERMILLE_MIN, CharacterSaveAdapter.BODY_MORPH_PERMILLE_MAX)
	merged["bodyProfile"] = bp_out
	merged["rigProfileId"] = arch_s
	merged["heightScale"] = snappedf(float(hp_val) / 1000.0, 0.001)
	merged["heightCm"] = clampi(int(merged.get("heightCm", int(round(176.0 * (float(hp_val) / 1000.0))))), CharacterSaveAdapter.HEIGHT_CM_MIN, CharacterSaveAdapter.HEIGHT_CM_MAX)

	for slug_k: Array in [
		["facePresetId", "face_default_01"],
		["hairstyleId", "c6_rc_hair_wavy_short"],
		["eyebrowId", "brow_natural_01"],
	]:
		var sk: String = str(slug_k[0])
		if not CharacterSaveAdapter.is_valid_slug(str(merged.get(sk, ""))):
			merged[sk] = str(slug_k[1])

	for hex_k: Array in [
		["skinToneHex", "#dca57c"],
		["hairColorHex", "#2b211a"],
		["eyeIrisHex", "#3d6e8c"],
		["eyebrowColorHex", "#241c16"],
	]:
		var hk: String = str(hex_k[0])
		var hv: String = str(merged.get(hk, "")).strip_edges().to_lower()
		if not CharacterSaveAdapter.is_valid_hex_color(hv):
			hv = str(hex_k[1])
		merged[hk] = hv

	var pupil_s: String = str(merged.get("eyePupilStyle", "round")).strip_edges().to_lower()
	if not CharacterSaveAdapter.VALID_EYE_PUPIL_STYLES.has(pupil_s):
		pupil_s = "round"
	merged["eyePupilStyle"] = pupil_s
	_normalize_dual_face_and_8axis_fields(merged)
	merged["generatorVersion"] = maxi(1, int(merged.get("generatorVersion", 1)))

	var prev_rev: int = int(base.get("revision", 1))
	var next_rev: int = maxi(1, int(merged.get("revision", prev_rev)))
	if bump_revision:
		next_rev = maxi(prev_rev + 1, next_rev)
	merged["revision"] = next_rev

	var pch_in: Dictionary = (merged.get("paletteChannels", {}) as Dictionary).duplicate(true)
	var pch: Dictionary = {}
	for ck_raw: Variant in pch_in.keys():
		var ck: String = str(ck_raw).strip_edges()
		var cv: String = str(pch_in[ck_raw]).strip_edges().to_lower()
		if not CharacterSaveAdapter.is_valid_hex_color(cv):
			continue
		if AppearanceDraftController.CANONICAL_PALETTE_CHANNELS_15.has(ck):
			pch[ck] = cv
		elif ck == "skin_living":
			pch["skin_base"] = cv
		elif ck == "hair":
			pch["hair_base"] = cv
		elif ck == "eye_iris":
			pch["iris_bright"] = cv
		elif ck == "cloth_primary":
			pch["fabric_primary"] = cv
		elif ck == "cloth_secondary":
			pch["leather"] = cv
		elif ck == "cloth_accent":
			pch["fabric_trim"] = cv
	pch["skin_base"] = str(merged["skinToneHex"])
	pch["hair_base"] = str(merged["hairColorHex"])
	pch["iris_dark"] = str(merged["eyeIrisHex"])
	if not pch.has("iris_bright"):
		pch["iris_bright"] = str(merged["eyeIrisHex"])
	pch["brow"] = str(merged["eyebrowColorHex"])
	merged["paletteChannels"] = pch
	return CharacterSaveAdapter.canonicalize_json(merged) as Dictionary


func init_character_v2_services() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	adapter.clear_state("quicksave", str(w._world_seed_id))
	var replicator: CharacterReplicationController = get_character_replicator()
	replicator.reset()
	replicator.set_authority(true, 1)

	if w._subsystem_hub != null and is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("get_subsystem"):
		var net_v: Variant = w._subsystem_hub.call("get_subsystem", "net_session")
		if net_v is Node and is_instance_valid(net_v) and (net_v as Node).has_method("bind_subsystem_hub"):
			(net_v as Node).call("bind_subsystem_hub", w._subsystem_hub)

	sync_hero_record_to_adapter_and_hub()
	index_live_npcs_for_character_v2()
	replicator.sync_from_adapter(adapter)


func finalize_character_v2_boot() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if is_instance_valid(w.hud):
		w.hud.set_character_race_locked(bool(w._studio_embarked))
	if not bool(w._launch_config.get("load_save", false)):
		var launch_recipe: Variant = w._launch_config.get("appearance_recipe", null)
		var race_for_spawn: String = str(w._launch_config.get("character_entry_id", _active_race_id))
		if launch_recipe is Dictionary and not (launch_recipe as Dictionary).is_empty():
			var committed := (launch_recipe as Dictionary).duplicate(true)
			committed.erase("wardrobe")
			race_for_spawn = str(committed.get("raceId", race_for_spawn))
			apply_player_appearance_recipe_v2(committed, {"source": "launch_config", "replace_recipe": bool(w._studio_embarked), "bump_revision": not bool(w._studio_embarked)})
			if bool(w._studio_embarked):
				grant_origin_outfit(committed)
		var launch_origin_id: String = str(w._launch_config.get("starting_origin_id", ""))
		var use_homeland: bool = bool(w._launch_config.get("use_homeland_spawn", false))
		_active_origin_spawn = get_homeland_spawn_for_race(race_for_spawn, launch_origin_id, use_homeland)
		if use_homeland and bool(_active_origin_spawn.get("use_homeland_spawn", false)) and is_instance_valid(w.player):
			var sp_v: Variant = _active_origin_spawn.get("spawn_pos", Vector3.ZERO)
			if sp_v is Vector3 and (sp_v as Vector3).is_finite():
				w.player.global_position = sp_v as Vector3
				w._active_district_id = str(_active_origin_spawn.get("district_id", w._active_district_id))
		var launch_legacy: Variant = w._launch_config.get("legacy_character_save", null)
		if launch_legacy is Dictionary and not (launch_legacy as Dictionary).is_empty():
			restore_legacy_character_save(launch_legacy as Dictionary, "launch_legacy")


func grant_origin_outfit(recipe: Dictionary) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var origin: String = str(recipe.get("originId", w._launch_config.get("starting_origin_id", "harbor")))
	var race_id: String = str(recipe.get("raceId", _active_race_id))
	var preset: String = StudioSites.resolve_starter_preset(origin, race_id)
	if not SeedWardrobe1pSync.OUTFIT_PRESETS.has(preset):
		preset = "harbor_mariner"
	if is_instance_valid(_wardrobe_1p_sync):
		_wardrobe_1p_sync.equip_outfit_preset(preset, false)
	for item: String in SeedWardrobe1pSync.OUTFIT_PRESETS[preset].values():
		if item not in ["cloak_none", "glove_none"]:
			w._inventory[item] = 1
	for item: Dictionary in StudioFlow.starter_gear_for(recipe):
		w._inventory[item.id] = 1


func cleanup_character_v2_runtime() -> void:
	var w: Variant = _world()
	var hud_v: Variant = w.get("hud") if (w != null and is_instance_valid(w)) else null
	if hud_v != null and is_instance_valid(hud_v):
		if hud_v.has_method("is_character_customizer_open") and bool(hud_v.call("is_character_customizer_open")):
			hud_v.call("close_character_customizer", true)
		if hud_v.has_method("get_character_customizer"):
			var cust: Variant = hud_v.call("get_character_customizer")
			if is_instance_valid(cust) and cust is Node:
				if (cust as Node).has_method("cleanup"):
					(cust as Node).call("cleanup")
	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync):
		if _wardrobe_1p_sync.has_method("detach_from_world"):
			_wardrobe_1p_sync.call("detach_from_world")
	_wardrobe_1p_sync = null
	_using_v04_wardrobe_sync = false
	teardown_hero_character_v2_nodes()
	if _local_character_hub_shim != null and is_instance_valid(_local_character_hub_shim):
		if _local_character_hub_shim.get_parent() != null:
			_local_character_hub_shim.get_parent().remove_child(_local_character_hub_shim)
		_local_character_hub_shim.free()
	_local_character_hub_shim = null
	_hero_facial_channels = null
	_hero_appearance_recipe_v2.clear()
	_hero_mounted_v2_plans.clear()
	_loaded_character_zones.clear()
	_zone_character_specs_cache.clear()
	_zone_character_signatures_cache.clear()
	_hero_cape_sheet.clear()
	_hero_xpbd_last_audit.clear()
	_hero_xpbd_collider_script = null
	_using_v02_xpbd_cloth = false
	_hero_avatar_node = null
	_hero_animator = null
	_hero_wearable_fitter = null
	if _character_replicator != null:
		_character_replicator.reset()
	_character_replicator = null
	if _character_save_adapter != null:
		var seed_id: String = str(w._world_seed_id) if w != null else "cinder_crown_20261221"
		_character_save_adapter.clear_state("quicksave", seed_id)
	_character_save_adapter = null


func build_character_record_for_adapter(
	stable_id: String,
	recipe: Dictionary,
	assembler: CharacterAssembler,
	is_player: bool,
	extra_meta: Dictionary = {}
) -> Dictionary:
	var w: Variant = _world()
	var active_dist: String = str(w._active_district_id) if w != null else "hydro_mill"
	var canon_recipe: Dictionary = CharacterSaveAdapter.canonicalize_json(recipe) as Dictionary
	var app_rev: int = maxi(1, int(canon_recipe.get("revision", 1)))
	canon_recipe["revision"] = app_rev
	var loadout_rev: int = assembler.get_revision() if (assembler != null and is_instance_valid(assembler)) else 0
	var worn_layers: Dictionary = {"L1": {}, "L2": {}, "L3": {}, "L4": {}}
	var inv_slots: Dictionary = {}
	var refcounts: Dictionary = {}
	var hidden_regions: Array = []

	if assembler != null and is_instance_valid(assembler):
		var recs: Dictionary = assembler.get_mounted_records()
		var rkeys: Array = recs.keys()
		rkeys.sort()
		for rk_v: Variant in rkeys:
			var rdict: Dictionary = recs[rk_v] as Dictionary
			var iid: String = str(rdict.get("item_instance_id", rk_v))
			var gid: String = str(rdict.get("item_id", ""))
			var hslot: String = str(rdict.get("host_slot", "upper_outfit"))
			if hslot.is_empty():
				hslot = "upper_outfit"
			var mslots: Array = (rdict.get("mount_slots", ["outer_top"]) as Array).duplicate()
			var layer_n: int = clampi(int(rdict.get("layer", 2)), 1, 4)
			var dyes: Dictionary = {}
			var raw_pal: Variant = rdict.get("palette_overrides", {})
			if raw_pal is Dictionary:
				for dk: Variant in (raw_pal as Dictionary).keys():
					dyes[str(dk)] = str((raw_pal as Dictionary)[dk])
			var item_ref: Dictionary = {
				"itemInstanceId": iid,
				"garmentId": gid,
				"hostSlot": hslot,
				"mountSlots": mslots,
				"layer": layer_n,
				"dyeChannels": dyes,
				"hiddenByOverride": false,
			}
			var lbucket: Dictionary = worn_layers["L%d" % layer_n] as Dictionary
			for ms_v: Variant in mslots:
				lbucket[str(ms_v)] = item_ref.duplicate(true)
			inv_slots[hslot] = iid
		refcounts = assembler.get_body_mask_refcounts()
		for reg_k: Variant in refcounts.keys():
			if int(refcounts[reg_k]) > 0:
				hidden_regions.append(str(reg_k))
		hidden_regions.sort()

	var hair_st: Dictionary = {}
	if assembler != null and is_instance_valid(assembler):
		hair_st = assembler.get_hair_coexistence_state()
	var active_hw: Variant = str(hair_st.get("active_headwear_item_id", ""))
	if str(active_hw).is_empty():
		active_hw = null
	var hair_state_v2: Dictionary = {
		"activeHairstyleId": str(canon_recipe.get("hairstyleId", "c6_rc_hair_wavy_short")),
		"renderVariant": str(hair_st.get("render_variant", "hair.default")),
		"hiddenRegions": (hair_st.get("hidden_regions", []) as Array).duplicate(),
		"activeHeadwearItemId": active_hw,
	}

	var rec: Dictionary = {
		"stableId": stable_id,
		"isPlayer": is_player,
		"isNamedNpc": bool(extra_meta.get("is_named_npc", false)),
		"cultureId": str(extra_meta.get("culture_id", "freeport")),
		"role": str(extra_meta.get("role", "adventurer" if is_player else "civilian")),
		"districtId": str(extra_meta.get("district", active_dist)),
		"appearanceRevision": app_rev,
		"loadoutRevision": loadout_rev,
		"appearanceRecipe": canon_recipe,
		"loadoutState": {
			"loadout": {
				"schemaVersion": CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION,
				"actorId": stable_id,
				"revision": loadout_rev,
				"inventorySlots": inv_slots,
				"wornLayers": worn_layers,
				"hairState": hair_state_v2,
			},
			"maskedZoneRefcount": refcounts,
			"hiddenBodyRegions": hidden_regions,
		},
		"missingAssetGaps": [],
		"appliedCmdIds": [],
		"commandReceipts": {},
	}
	return CharacterSaveAdapter.canonicalize_json(rec) as Dictionary


func sync_hero_record_to_adapter_and_hub() -> Dictionary:
	var w: Variant = _world()
	if _hero_appearance_recipe_v2.is_empty():
		_hero_appearance_recipe_v2 = build_default_hero_recipe_v2(get_race_spec(_active_race_id))
	var studio_embarked: bool = w != null and bool(w._studio_embarked)
	var norm_recipe: Dictionary = normalize_hero_recipe_v2(_hero_appearance_recipe_v2, false, studio_embarked)
	_hero_appearance_recipe_v2 = norm_recipe

	if w != null and w._subsystem_hub != null and is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("register_character_v2"):
		w._subsystem_hub.call("register_character_v2", norm_recipe)

	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	var active_dist: String = str(w._active_district_id) if w != null else "hydro_mill"
	var hero_rec: Dictionary = build_character_record_for_adapter(
		"player_hero",
		norm_recipe,
		_hero_assembler_v2,
		true,
		{"culture_id": "morningstar", "role": "adventurer", "district": active_dist}
	)
	var up_res: Dictionary = adapter.upsert_committed_record(hero_rec)
	if _character_replicator != null:
		_character_replicator.register_authoritative_actor(hero_rec, 1)
	return up_res


func index_live_npcs_for_character_v2() -> void:
	var w: Variant = _world()
	_loaded_character_zones.clear()
	_zone_character_specs_cache.clear()
	_zone_character_signatures_cache.clear()
	if w == null or w._npc_ecology == null or not is_instance_valid(w._npc_ecology) or not w._npc_ecology.has_method("get_npcs"):
		return
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	var npcs_v: Variant = w._npc_ecology.call("get_npcs")
	if not (npcs_v is Array):
		return
	for npc_raw: Variant in (npcs_v as Array):
		if not (npc_raw is Dictionary):
			continue
		var npc: Dictionary = npc_raw as Dictionary
		var nid: String = str(npc.get("id", "")).strip_edges()
		if nid.is_empty():
			continue
		var dist: String = str(npc.get("district", "hydro_mill")).strip_edges()
		if dist.is_empty():
			dist = "hydro_mill"
		if not _loaded_character_zones.has(dist):
			_loaded_character_zones[dist] = {
				"zone_id": dist,
				"loaded": true,
				"npc_ids": [],
				"unload_count": 0,
				"reload_count": 0,
			}
			_zone_character_specs_cache[dist] = []
			_zone_character_signatures_cache[dist] = {}
		var zrec: Dictionary = _loaded_character_zones[dist] as Dictionary
		var z_ids: Array = zrec["npc_ids"] as Array
		if not z_ids.has(nid):
			z_ids.append(nid)
		var home_p: Vector3 = npc.get("home_pos", Vector3.ZERO) as Vector3
		var spec_entry: Dictionary = {
			"id": nid,
			"stable_npc_id": nid,
			"is_named_npc": bool(npc.get("is_named_npc", false)),
			"culture_id": str(npc.get("culture_id", "freeport")),
			"role": str(npc.get("role", "town_guard")),
			"name_zh": str(npc.get("name_zh", nid)),
			"name_en": str(npc.get("name_en", nid)),
			"entry_id": str(npc.get("entry_id", "c2_rc_race_morningstar_human")),
			"district": dist,
			"pos": home_p,
			"rot_y_deg": rad_to_deg(float(npc.get("home_yaw", 0.0))),
		}
		(_zone_character_specs_cache[dist] as Array).append(spec_entry)
		(_zone_character_signatures_cache[dist] as Dictionary)[nid] = str(npc.get("visual_signature", ""))

		var identity: Dictionary = npc.get("appearance_identity", {}) as Dictionary
		var npc_recipe_raw: Dictionary = (identity.get("appearance_recipe", {}) as Dictionary).duplicate(true)
		var npc_recipe: Dictionary = normalize_npc_recipe_for_adapter(nid, npc_recipe_raw, identity, npc)
		var npc_asm: CharacterAssembler = npc.get("character_assembler", null) as CharacterAssembler
		var npc_record: Dictionary = build_character_record_for_adapter(nid, npc_recipe, npc_asm, false, {
			"is_named_npc": bool(npc.get("is_named_npc", false)),
			"culture_id": str(npc.get("culture_id", "freeport")),
			"role": str(npc.get("role", "town_guard")),
			"district": dist,
		})
		adapter.upsert_committed_record(npc_record)


func normalize_npc_recipe_for_adapter(
	npc_id: String,
	raw_recipe: Dictionary,
	identity: Dictionary,
	npc_rec: Dictionary
) -> Dictionary:
	var r: Dictionary = raw_recipe.duplicate(true)
	r["schemaVersion"] = CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION
	r["actorId"] = npc_id
	r["rigVersion"] = CharacterSaveAdapter.CANONICAL_RIG_VERSION_V2
	var raw_race: String = str(r.get("raceId", identity.get("race_id", npc_rec.get("entry_id", "c2_rc_race_morningstar_human"))))
	r["raceId"] = str(CharacterSaveAdapter.normalize_legacy_race_id(raw_race).get("race_id", "c2_rc_race_morningstar_human"))
	var arch_s: String = str(identity.get("body_archetype", "standard")).strip_edges().to_lower()
	if not (arch_s in ["petite", "standard", "stout"]):
		arch_s = "standard"
	var bp: Dictionary = (r.get("bodyProfile", {}) as Dictionary).duplicate(true)
	if not CharacterSaveAdapter.is_valid_slug(str(bp.get("profileId", ""))):
		bp["profileId"] = "body_%s" % arch_s
	bp["archetype"] = arch_s
	bp["heightPermille"] = clampi(int(bp.get("heightPermille", identity.get("height_permille", 1000))), CharacterSaveAdapter.HEIGHT_PERMILLE_MIN, CharacterSaveAdapter.HEIGHT_PERMILLE_MAX)
	bp["shoulderPermille"] = clampi(int(bp.get("shoulderPermille", identity.get("shoulder_permille", 1000))), CharacterSaveAdapter.BODY_MORPH_PERMILLE_MIN, CharacterSaveAdapter.BODY_MORPH_PERMILLE_MAX)
	bp["waistPermille"] = clampi(int(bp.get("waistPermille", identity.get("waist_permille", 1000))), CharacterSaveAdapter.BODY_MORPH_PERMILLE_MIN, CharacterSaveAdapter.BODY_MORPH_PERMILLE_MAX)
	bp["hipPermille"] = clampi(int(bp.get("hipPermille", identity.get("hip_permille", 1000))), CharacterSaveAdapter.BODY_MORPH_PERMILLE_MIN, CharacterSaveAdapter.BODY_MORPH_PERMILLE_MAX)
	bp["musclePermille"] = clampi(int(bp.get("musclePermille", identity.get("muscle_permille", 1000))), CharacterSaveAdapter.BODY_MORPH_PERMILLE_MIN, CharacterSaveAdapter.BODY_MORPH_PERMILLE_MAX)
	r["bodyProfile"] = bp
	r["heightCm"] = clampi(int(r.get("heightCm", identity.get("height_cm", 176))), CharacterSaveAdapter.HEIGHT_CM_MIN, CharacterSaveAdapter.HEIGHT_CM_MAX)
	for pair: Array in [
		["facePresetId", str(identity.get("face_preset_id", "face_default_01"))],
		["hairstyleId", str(identity.get("hairstyle_id", "c6_rc_hair_wavy_short"))],
		["eyebrowId", str(identity.get("eyebrow_id", "brow_natural_01"))],
	]:
		var pk: String = str(pair[0])
		var cand: String = str(r.get(pk, pair[1]))
		r[pk] = cand if CharacterSaveAdapter.is_valid_slug(cand) else "default_01"
	for hpair: Array in [
		["skinToneHex", str(identity.get("skin_tone_hex", "#dca57c"))],
		["hairColorHex", str(identity.get("hair_color_hex", "#2b211a"))],
		["eyeIrisHex", str(identity.get("eye_iris_hex", "#3d6e8c"))],
		["eyebrowColorHex", str(identity.get("eyebrow_color_hex", "#241c16"))],
	]:
		var hk: String = str(hpair[0])
		var hv: String = str(r.get(hk, hpair[1])).strip_edges().to_lower()
		r[hk] = hv if CharacterSaveAdapter.is_valid_hex_color(hv) else "#554433"
	var pstyle: String = str(r.get("eyePupilStyle", identity.get("eye_pupil_style", "round"))).strip_edges().to_lower()
	r["eyePupilStyle"] = pstyle if CharacterSaveAdapter.VALID_EYE_PUPIL_STYLES.has(pstyle) else "round"
	_normalize_dual_face_and_8axis_fields(r, identity)
	r["generatorVersion"] = maxi(1, int(r.get("generatorVersion", 1)))
	r["revision"] = maxi(1, int(r.get("revision", 1)))
	return CharacterSaveAdapter.canonicalize_json(r) as Dictionary


func _normalize_dual_face_and_8axis_fields(recipe: Dictionary, fallback: Dictionary = {}) -> void:
	var raw_fs: Variant = recipe.get("faceStyle", null)
	if raw_fs == null or str(raw_fs).strip_edges().is_empty():
		raw_fs = recipe.get("face_style", fallback.get("face_style", fallback.get("faceStyle", CharacterSaveAdapter.DEFAULT_FACE_STYLE)))
	var fs_s: String = str(raw_fs).strip_edges().to_lower() if raw_fs != null else CharacterSaveAdapter.DEFAULT_FACE_STYLE
	recipe["faceStyle"] = fs_s if CharacterSaveAdapter.VALID_FACE_STYLES.has(fs_s) else CharacterSaveAdapter.DEFAULT_FACE_STYLE
	recipe.erase("face_style")

	var raw_es: Variant = recipe.get("eyeShapeId", null)
	if raw_es == null or str(raw_es).strip_edges().is_empty():
		raw_es = recipe.get("eye_shape_id", fallback.get("eye_shape_id", fallback.get("eyeShapeId", CharacterSaveAdapter.DEFAULT_EYE_SHAPE_ID)))
	var es_s: String = str(raw_es).strip_edges() if raw_es != null else CharacterSaveAdapter.DEFAULT_EYE_SHAPE_ID
	recipe["eyeShapeId"] = es_s if CharacterSaveAdapter.VALID_EYE_SHAPE_IDS.has(es_s) else CharacterSaveAdapter.DEFAULT_EYE_SHAPE_ID
	recipe.erase("eye_shape_id")

	var raw_ns: Variant = recipe.get("noseStyleId", null)
	if raw_ns == null or str(raw_ns).strip_edges().is_empty():
		raw_ns = recipe.get("nose_style_id", fallback.get("nose_style_id", fallback.get("noseStyleId", CharacterSaveAdapter.DEFAULT_NOSE_STYLE_ID)))
	var ns_s: String = str(raw_ns).strip_edges() if raw_ns != null else CharacterSaveAdapter.DEFAULT_NOSE_STYLE_ID
	recipe["noseStyleId"] = ns_s if CharacterSaveAdapter.VALID_NOSE_STYLE_IDS.has(ns_s) else CharacterSaveAdapter.DEFAULT_NOSE_STYLE_ID
	recipe.erase("nose_style_id")

	var raw_ms: Variant = recipe.get("mouthStyleId", null)
	if raw_ms == null or str(raw_ms).strip_edges().is_empty():
		raw_ms = recipe.get("mouth_style_id", fallback.get("mouth_style_id", fallback.get("mouthStyleId", CharacterSaveAdapter.DEFAULT_MOUTH_STYLE_ID)))
	var ms_s: String = str(raw_ms).strip_edges() if raw_ms != null else CharacterSaveAdapter.DEFAULT_MOUTH_STYLE_ID
	recipe["mouthStyleId"] = ms_s if CharacterSaveAdapter.VALID_MOUTH_STYLE_IDS.has(ms_s) else CharacterSaveAdapter.DEFAULT_MOUTH_STYLE_ID
	recipe.erase("mouth_style_id")

	var raw_fa: Variant = recipe.get("faceAccessoryId", null)
	if raw_fa == null:
		if recipe.has("face_accessory_id"):
			raw_fa = recipe.get("face_accessory_id", null)
		elif fallback.has("face_accessory_3d_id") and not str(fallback.get("face_accessory_3d_id", "")).strip_edges().is_empty():
			raw_fa = fallback.get("face_accessory_3d_id", null)
		elif fallback.has("faceAccessoryId"):
			raw_fa = fallback.get("faceAccessoryId", null)
		elif fallback.has("face_accessory_id"):
			raw_fa = fallback.get("face_accessory_id", null)
	var fa_out: Variant = null
	if raw_fa != null:
		var fa_s: String = str(raw_fa).strip_edges()
		if not fa_s.is_empty() and fa_s.to_lower() != "none" and CharacterSaveAdapter.VALID_FACE_ACCESSORY_IDS.has(fa_s):
			fa_out = fa_s
	recipe["faceAccessoryId"] = fa_out
	recipe.erase("face_accessory_id")


func has_active_rust_character_bridge() -> bool:
	var w: Variant = _world()
	if w == null or w._subsystem_hub == null or not is_instance_valid(w._subsystem_hub):
		return false
	if w._subsystem_hub.has_method("get_diagnostics"):
		var diag: Dictionary = w._subsystem_hub.call("get_diagnostics") as Dictionary
		return bool(diag.get("character_motion_loaded", false)) or bool(diag.get("rust_hub_loaded", false))
	return false


func get_character_customizer_hub(initial_recipe: Dictionary) -> Node:
	var w: Variant = _world()
	if has_active_rust_character_bridge():
		if w._subsystem_hub.has_method("register_character_v2") and not initial_recipe.is_empty():
			w._subsystem_hub.call("register_character_v2", initial_recipe)
		return w._subsystem_hub
	if _local_character_hub_shim == null or not is_instance_valid(_local_character_hub_shim):
		_local_character_hub_shim = _LocalCharacterAppearanceHubShim.new()
		_local_character_hub_shim.name = "LocalCharacterAppearanceHubShim"
		if w != null:
			w.add_child(_local_character_hub_shim)
	if not initial_recipe.is_empty():
		_local_character_hub_shim.call("register_character_v2", initial_recipe)
	return _local_character_hub_shim


func open_magic_mirror() -> Dictionary:
	var w: Variant = _world()
	if w == null or not is_instance_valid(w.hud) or not is_instance_valid(w.player) or bool(w.call("_is_in_dungeon")):
		return {"ok": false, "code": "mirror_site_required"}
	var site: Variant = w._studio_sites.locate(w.player.global_position)
	var recipe: Dictionary = get_player_appearance_recipe_v2()
	var check: Dictionary = w._studio_flow.begin_mirror(site, recipe, Callable(w, "apply_player_appearance_recipe_v2"))
	if not check.get("ok", false):
		w.hud.show_toast(check.get("error", "请在住宅、旅店或营地使用魔镜。"))
		return check
	if bool(w._cursor_locked):
		w.call("_set_cursor_locked", false)
	var opened: Dictionary = w.hud.open_character_customizer(null, "player_hero", null, recipe, "mirror", w._studio_flow.commit_mirror)
	if not opened.get("ok", false):
		w._studio_flow.cancel_mirror()
	return opened


func open_character_customizer(initial_recipe: Dictionary = {}) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "code": "hud_unavailable", "error": "SeedWorldMain is unavailable"}
	if bool(w._studio_embarked):
		return open_magic_mirror()
	var eff_recipe: Dictionary = initial_recipe.duplicate(true) if not initial_recipe.is_empty() else _hero_appearance_recipe_v2.duplicate(true)
	if eff_recipe.is_empty():
		eff_recipe = build_default_hero_recipe_v2(get_race_spec(_active_race_id))
	if w.hud != null and is_instance_valid(w.hud) and w.hud.has_method("open_character_customizer"):
		var active_hub: Node = get_character_customizer_hub(eff_recipe)
		return w.hud.call("open_character_customizer", active_hub, "player_hero", null, eff_recipe) as Dictionary
	return {"ok": false, "code": "hud_unavailable", "error": "SeedHud is unavailable"}


func close_character_customizer(cancel_draft: bool = true) -> void:
	var w: Variant = _world()
	if w != null and w.hud != null and is_instance_valid(w.hud) and w.hud.has_method("close_character_customizer"):
		w.hud.call("close_character_customizer", cancel_draft)


func create_new_game_character_via_customizer(edits: Dictionary, commit: bool = true) -> Dictionary:
	var w: Variant = _world()
	var open_res: Dictionary = open_character_customizer(_hero_appearance_recipe_v2)
	if not bool(open_res.get("ok", false)):
		return open_res
	var cust: CharacterCustomizer = w.hud.get_character_customizer() if (w != null and w.hud != null and w.hud.has_method("get_character_customizer")) else null
	if cust == null or not is_instance_valid(cust):
		return {"ok": false, "code": "customizer_missing", "error": "CharacterCustomizer node missing"}

	if edits.has("race_id"):
		cust.select_race(str(edits["race_id"]))
	elif edits.has("raceId"):
		cust.select_race(str(edits["raceId"]))
	if edits.has("body_build"):
		cust.select_body_build(str(edits["body_build"]))
	if edits.has("height_scale"):
		cust.set_height_scale(float(edits["height_scale"]))
	elif edits.has("heightScale"):
		cust.set_height_scale(float(edits["heightScale"]))
	if edits.has("body_morphs") and edits["body_morphs"] is Dictionary:
		var bm: Dictionary = edits["body_morphs"] as Dictionary
		cust.set_body_morphs(
			int(bm.get("shoulderPermille", 1000)),
			int(bm.get("waistPermille", 1000)),
			int(bm.get("hipPermille", 1000)),
			int(bm.get("musclePermille", 1000))
		)
	if edits.has("face_preset_id"):
		cust.select_face_preset(str(edits["face_preset_id"]))
	elif edits.has("facePresetId"):
		cust.select_face_preset(str(edits["facePresetId"]))
	if edits.has("face_style"):
		cust.select_face_style(str(edits["face_style"]))
	elif edits.has("faceStyle"):
		cust.select_face_style(str(edits["faceStyle"]))
	if edits.has("eye_shape_id"):
		cust.select_eye_shape(str(edits["eye_shape_id"]))
	elif edits.has("eyeShapeId"):
		cust.select_eye_shape(str(edits["eyeShapeId"]))
	if edits.has("eye_pupil_style"):
		cust.select_eye_pupil_style(str(edits["eye_pupil_style"]))
	elif edits.has("eyePupilStyle"):
		cust.select_eye_pupil_style(str(edits["eyePupilStyle"]))
	if edits.has("nose_style_id"):
		cust.select_nose_style(str(edits["nose_style_id"]))
	elif edits.has("noseStyleId"):
		cust.select_nose_style(str(edits["noseStyleId"]))
	if edits.has("mouth_style_id"):
		cust.select_mouth_style(str(edits["mouth_style_id"]))
	elif edits.has("mouthStyleId"):
		cust.select_mouth_style(str(edits["mouthStyleId"]))
	if edits.has("hairstyle_id"):
		cust.select_hairstyle(str(edits["hairstyle_id"]))
	elif edits.has("hairstyleId"):
		cust.select_hairstyle(str(edits["hairstyleId"]))
	if edits.has("eyebrow_id"):
		cust.select_eyebrow(str(edits["eyebrow_id"]))
	elif edits.has("eyebrowId"):
		cust.select_eyebrow(str(edits["eyebrowId"]))
	if edits.has("beard_id"):
		cust.select_beard(edits["beard_id"])
	elif edits.has("beardId"):
		cust.select_beard(edits["beardId"])
	if edits.has("face_accessory_id"):
		cust.select_face_accessory(edits["face_accessory_id"])
	elif edits.has("faceAccessoryId"):
		cust.select_face_accessory(edits["faceAccessoryId"])
	if edits.has("ear_horn_attachment_id"):
		cust.select_ear_horn(edits["ear_horn_attachment_id"])
	elif edits.has("earHornAttachmentId"):
		cust.select_ear_horn(edits["earHornAttachmentId"])
	if edits.has("tattoo_scar_id"):
		cust.select_tattoo_scar(edits["tattoo_scar_id"])
	elif edits.has("tattooScarId"):
		cust.select_tattoo_scar(edits["tattooScarId"])
	if edits.has("skin_color"):
		cust.select_skin_color(str(edits["skin_color"]))
	elif edits.has("skinToneHex"):
		cust.select_skin_color(str(edits["skinToneHex"]))
	if edits.has("hair_color"):
		cust.select_hair_color(str(edits["hair_color"]))
	elif edits.has("hairColorHex"):
		cust.select_hair_color(str(edits["hairColorHex"]))
	if edits.has("eye_iris_color"):
		cust.select_eye_iris_color(str(edits["eye_iris_color"]))
	elif edits.has("eyeIrisHex"):
		cust.select_eye_iris_color(str(edits["eyeIrisHex"]))

	if not commit:
		var cancel_res: Dictionary = cust.cancel_changes()
		close_character_customizer(true)
		return {
			"ok": true,
			"committed": false,
			"cancel_receipt": cancel_res,
			"live_recipe": get_player_appearance_recipe_v2(),
		}

	var cmd_id: String = next_character_v2_cmd_id("customizer_confirm")
	var conf_res: Dictionary = cust.confirm_changes(cmd_id)
	return {
		"ok": bool(conf_res.get("ok", false)),
		"committed": bool(conf_res.get("ok", false)),
		"confirm_receipt": conf_res,
		"live_recipe": get_player_appearance_recipe_v2(),
	}


func on_hud_character_customizer_confirmed(receipt: Dictionary) -> void:
	if receipt.get("live_applied", false):
		return
	_applying_customizer_receipt = true
	var rec: Dictionary = (receipt.get("recipe", {}) as Dictionary).duplicate(true)
	if not rec.is_empty():
		apply_player_appearance_recipe_v2(rec, {"source": "character_customizer", "receipt": receipt})
	_applying_customizer_receipt = false


func on_hud_character_customizer_closed(_committed: bool) -> void:
	var w: Variant = _world()
	if w != null:
		w._studio_flow.cancel_mirror()
	_applying_customizer_receipt = false


func apply_player_appearance_recipe_v2(recipe: Dictionary, opts: Dictionary = {}) -> Dictionary:
	var w: Variant = _world()
	if recipe.is_empty():
		return {"ok": false, "code": "empty_appearance_recipe", "error": "Appearance recipe is empty"}

	if opts.has("expected_revision") and int(opts.expected_revision) != int(_hero_appearance_recipe_v2.get("revision", -1)):
		return {"ok": false, "code": "mirror_revision_conflict", "error": "角色档案已变更，请重新打开魔镜。"}
	var previous_recipe := _hero_appearance_recipe_v2.duplicate(true)
	var prev_race_id: String = str(_hero_appearance_recipe_v2.get("raceId", ""))
	var bump_rev: bool = bool(opts.get("bump_revision", true))
	var replace := bool(opts.get("replace_recipe", false))
	if replace:
		var checked := get_character_save_adapter().validate_appearance_recipe(recipe)
		if not checked.get("ok", false):
			return checked
	var norm_recipe: Dictionary = normalize_hero_recipe_v2(recipe, bump_rev, replace)
	var next_race_id: String = str(norm_recipe.get("raceId", "c2_rc_race_morningstar_human"))
	_hero_appearance_recipe_v2 = norm_recipe
	_player_recipe = norm_recipe.duplicate(true)

	var mapped_playable: String = normalize_race_id(next_race_id)
	var race_changed: bool = (not prev_race_id.is_empty() and prev_race_id != next_race_id) or (mapped_playable != _active_race_id and is_known_playable_race_entry(next_race_id))
	if is_known_playable_race_entry(next_race_id):
		_active_race_id = mapped_playable

	if race_changed and bool(opts.get("allow_rehydrate", true)):
		_preserving_custom_recipe_on_rehydrate = true
		hydrate_player_voxel_avatar()
		_preserving_custom_recipe_on_rehydrate = false
	else:
		if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
			var pal_ov: Dictionary = extract_palette_overrides_from_recipe(norm_recipe)
			_hero_avatar_rig_v2.set_saved_hairstyle_id(str(norm_recipe.get("hairstyleId", "c6_rc_hair_wavy_short")))
			_hero_avatar_rig_v2.set_palette_overrides(pal_ov, true)
			var hs_val: float = float(norm_recipe.get("heightScale", 1.0))
			var bp_d: Dictionary = norm_recipe.get("bodyProfile", {}) as Dictionary
			var sh_scale: float = float(bp_d.get("shoulderPermille", 1000)) / 1000.0
			_hero_avatar_rig_v2.scale = Vector3(
				clampf(0.5 + 0.5 * sh_scale, 0.85, 1.18),
				clampf(hs_val, 0.85, 1.16),
				clampf(0.5 + 0.5 * sh_scale, 0.85, 1.18)
			)
			if _hero_assembler_v2 != null and is_instance_valid(_hero_assembler_v2):
				_hero_assembler_v2.set_actor_palette(pal_ov)

	var visual := refresh_studio_actor()
	if not visual.ok:
		_hero_appearance_recipe_v2 = previous_recipe
		refresh_studio_actor()
		return visual
	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("apply_appearance_recipe_v2"):
		_wardrobe_1p_sync.call("apply_appearance_recipe_v2", norm_recipe, false)
	elif w != null and w.player != null:
		w.player.set_avatar_eye_height_scale(clampf(float(norm_recipe.get("heightScale", 1.0)), 0.72, 1.18))

	if _hero_facial_channels != null:
		var iris_c: Color = AvatarRig.parse_palette_color(norm_recipe.get("eyeIrisHex", "#3d6e8c"), Color(0.24, 0.43, 0.55, 1.0))
		_hero_facial_channels.configure_species(true, 0.0, 1, str(norm_recipe.get("eyePupilStyle", "round")), iris_c, false)

	var rebind_res: Dictionary = rebind_player_rig_and_expression()
	var sync_res: Dictionary = sync_hero_record_to_adapter_and_hub()

	if w != null:
		if w.hud != null and is_instance_valid(w.hud):
			w.hud.set_active_race_highlight(_active_race_id)
		w.character_appearance_committed.emit("player_hero", norm_recipe.duplicate(true))
	return {
		"ok": true,
		"actor_id": "player_hero",
		"recipe": norm_recipe.duplicate(true),
		"rebind": rebind_res,
		"character_digest_sha256": str(sync_res.get("character_digest_sha256", "")),
	}


func is_known_playable_race_entry(race_id: String) -> bool:
	if AppearanceDraftController.RACE_LABELS_ZH.has(race_id):
		return true
	var clean: String = race_id.strip_edges().to_lower()
	for r: Dictionary in PLAYABLE_RACES:
		if str(r["id"]).to_lower() == clean or str(r["entry_id"]).to_lower() == clean:
			return true
	return false


func restore_legacy_character_save(
	legacy_payload: Dictionary,
	slot_id: String = "legacy_restore"
) -> Dictionary:
	var w: Variant = _world()
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	var hub: Node = w._subsystem_hub if w != null else null
	var imp: Dictionary = adapter.import_character_snapshot(legacy_payload, hub, slot_id)
	if not bool(imp.get("ok", false)):
		return {
			"ok": false,
			"rolled_back": true,
			"code": str(imp.get("code", "legacy_restore_failed")),
			"error": str(imp.get("error", "Legacy character restore failed")),
			"state_mutated": false,
		}

	var records: Dictionary = imp.get("records", {}) as Dictionary
	var hero_rec: Dictionary = records.get("player_hero", {}) as Dictionary
	if not hero_rec.is_empty():
		var hero_recipe: Dictionary = (hero_rec.get("appearanceRecipe", {}) as Dictionary).duplicate(true)
		apply_player_appearance_recipe_v2(hero_recipe, {"source": "legacy_restore", "bump_revision": false})
		apply_migrated_loadout_v2_to_hero(hero_rec)

	var prog: Dictionary = imp.get("player_progress", {}) as Dictionary
	if w != null:
		if prog.has("world_day"):
			w._world_day = maxi(1, int(prog["world_day"]))
		if prog.has("world_minutes"):
			w._world_minutes = float(prog["world_minutes"])
		if prog.has("inventory") and prog["inventory"] is Dictionary:
			for ik: Variant in (prog["inventory"] as Dictionary).keys():
				w._inventory[str(ik)] = (prog["inventory"] as Dictionary)[ik]

	var npc_reconciled: int = reconcile_npcs_from_character_records(records)
	if _character_replicator != null:
		_character_replicator.sync_from_adapter(adapter)

	return {
		"ok": true,
		"migrated_from_legacy": bool(imp.get("migrated_from_legacy", false)),
		"actor_count": int(imp.get("actor_count", records.size())),
		"npc_count": int(imp.get("npc_count", 0)),
		"npc_reconciled": npc_reconciled,
		"duplicate_npc_count": get_duplicate_npc_count(),
		"replaced_chancellor_count": int(imp.get("replaced_chancellor_count", 0)),
		"preserved_named_npc_count": int(imp.get("preserved_named_npc_count", 0)),
		"missing_asset_gap_count": int(imp.get("missing_asset_gap_count", 0)),
		"character_digest_sha256": str(imp.get("character_digest_sha256", "")),
		"hero_recipe": get_player_appearance_recipe_v2(),
	}


func apply_migrated_loadout_v2_to_hero(hero_rec: Dictionary) -> void:
	var ls: Dictionary = hero_rec.get("loadoutState", {}) as Dictionary
	var loadout: Dictionary = ls.get("loadout", {}) as Dictionary
	if loadout.is_empty():
		return
	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("apply_character_loadout_v2"):
		_wardrobe_1p_sync.call("apply_character_loadout_v2", loadout, _hero_appearance_recipe_v2, {}, false)
	if _hero_assembler_v2 != null and is_instance_valid(_hero_assembler_v2):
		var wl: Dictionary = loadout.get("wornLayers", {}) as Dictionary
		var seen_inst: Dictionary = {}
		for lkey: String in ["L1", "L2", "L3", "L4"]:
			var bucket: Variant = wl.get(lkey, null)
			if not (bucket is Dictionary):
				continue
			for ms_v: Variant in (bucket as Dictionary).keys():
				var item_v: Variant = (bucket as Dictionary)[ms_v]
				if not (item_v is Dictionary):
					continue
				var item_d: Dictionary = item_v as Dictionary
				var iid: String = str(item_d.get("itemInstanceId", ""))
				if iid.is_empty() or seen_inst.has(iid):
					continue
				seen_inst[iid] = true
				var gid: String = str(item_d.get("garmentId", ""))
				if gid.is_empty():
					continue
				var plan: Dictionary = {
					"item_instance_id": iid,
					"item_id": gid,
					"host_slot": str(item_d.get("hostSlot", "upper_outfit")),
					"mount_slots": (item_d.get("mountSlots", [str(ms_v)]) as Array).duplicate(),
					"layer": clampi(int(item_d.get("layer", 2)), 1, 4),
					"body_mask": [],
					"palette_overrides": (item_d.get("dyeChannels", {}) as Dictionary).duplicate(true),
				}
				equip_player_garment_v2(plan, true, next_character_v2_cmd_id("legacy_equip"))


func reconcile_npcs_from_character_records(records: Dictionary) -> int:
	var w: Variant = _world()
	if w == null or w._npc_ecology == null or not is_instance_valid(w._npc_ecology):
		return 0
	var presenter: NpcAppearancePresenter = get_npc_appearance_presenter()
	var reconciled: int = 0
	var keys: Array = records.keys()
	keys.sort()
	for k_v: Variant in keys:
		var sid: String = str(k_v)
		var rec: Dictionary = records[k_v] as Dictionary
		if bool(rec.get("isPlayer", false)) or sid == "player_hero":
			continue
		var live_npc: Dictionary = w._npc_ecology.call("get_npc_by_id", sid) as Dictionary if w._npc_ecology.has_method("get_npc_by_id") else {}
		if not live_npc.is_empty():
			var host_node: Node3D = live_npc.get("node", null) as Node3D
			var rec_recipe: Dictionary = rec.get("appearanceRecipe", {}) as Dictionary
			if presenter != null and host_node != null and is_instance_valid(host_node):
				var spec_upd: Dictionary = {
					"id": sid,
					"stable_npc_id": sid,
					"race_id": str(rec_recipe.get("raceId", live_npc.get("entry_id", "c2_rc_race_morningstar_human"))),
					"culture_id": str(rec.get("cultureId", live_npc.get("culture_id", "freeport"))),
					"role": str(rec.get("role", live_npc.get("role", "town_guard"))),
					"district": str(rec.get("districtId", live_npc.get("district", "hydro_mill"))),
					"is_named_npc": bool(rec.get("isNamedNpc", live_npc.get("is_named_npc", false))),
				}
				var proj: Dictionary = presenter.project_npc_actor(sid, host_node, spec_upd)
				if bool(proj.get("ok", false)):
					live_npc["avatar_rig"] = proj.get("avatar_rig", live_npc.get("avatar_rig", null))
					live_npc["character_assembler"] = proj.get("assembler", live_npc.get("character_assembler", null))
					live_npc["wearable_fitter"] = proj.get("wearable_fitter", null)
					live_npc["visual_signature"] = str(proj.get("visual_signature", live_npc.get("visual_signature", "")))
					live_npc["has_chancellor_surcoat"] = bool(proj.get("has_chancellor_surcoat", false))
					w._npc_ecology.refresh_npc_visual_caches(sid)
			reconciled += 1
	strip_npc_temp_fallback_placeholders()
	return reconciled


func build_sculpted_garment_mesh_v2(plan: Dictionary) -> ArrayMesh:
	var mslots: Array = plan.get("mount_slots", plan.get("mountSlots", ["outer_top"])) as Array
	var primary_slot: String = str(mslots[0]) if not mslots.is_empty() else "outer_top"
	var dims: Vector3 = Vector3(0.46, 0.54, 0.28)
	var base_col: Color = Color(0.24, 0.36, 0.50, 1.0)
	if primary_slot in ["hat", "helmet", "crown"]:
		dims = Vector3(0.30, 0.16, 0.30)
		base_col = Color(0.42, 0.34, 0.24, 1.0)
	elif primary_slot in ["cape", "shawl", "back_accessory"]:
		dims = Vector3(0.48, 0.72, 0.08)
		base_col = Color(0.56, 0.20, 0.16, 1.0)
	elif primary_slot in ["belt", "belt.L", "belt.R", "apron"]:
		dims = Vector3(0.44, 0.12, 0.28)
		base_col = Color(0.34, 0.22, 0.12, 1.0)
	elif primary_slot in ["glove.L", "glove.R", "bracer.L", "bracer.R"]:
		dims = Vector3(0.12, 0.18, 0.12)
		base_col = Color(0.32, 0.24, 0.18, 1.0)
	elif primary_slot in ["foot.L", "foot.R"]:
		dims = Vector3(0.14, 0.16, 0.24)
		base_col = Color(0.28, 0.18, 0.12, 1.0)
	elif primary_slot in ["outer_bottom", "under_bottom", "skirt", "greaves"]:
		dims = Vector3(0.38, 0.44, 0.24)
		base_col = Color(0.22, 0.22, 0.24, 1.0)
	elif primary_slot == "armor_chest":
		dims = Vector3(0.49, 0.56, 0.31)
		base_col = Color(0.38, 0.24, 0.18, 1.0)

	var pal_v: Variant = plan.get("palette_overrides", plan.get("dye_channels", {}))
	if pal_v is Dictionary and (pal_v as Dictionary).has("cloth_primary"):
		base_col = AvatarRig.parse_palette_color((pal_v as Dictionary)["cloth_primary"], base_col)

	return LocalGeometry.prism(dims, 0.018, base_col, 1.0)


func prepare_runtime_garment_plan_v2(raw_plan: Dictionary) -> Dictionary:
	var w: Variant = _world()
	var plan: Dictionary = raw_plan.duplicate(true)
	if (
		plan.has("mesh_resource_or_glb")
		or plan.has("meshResourceOrGlb")
		or plan.has("mesh_resource")
		or plan.has("meshResource")
		or plan.has("glb_path")
		or plan.has("glbPath")
		or plan.has("bone_parts")
		or plan.has("fitted_parts")
		or plan.has("fittedParts")
		or plan.has("rigid_sockets")
		or plan.has("rigidSockets")
		or plan.has("split_skirt_panels")
		or plan.has("splitSkirtPanels")
		or plan.has("cloth_parts")
		or plan.has("clothParts")
		or plan.has("cloth_anchors")
		or plan.has("clothAnchors")
	):
		return plan
	var item_id: String = WearableFitter.extract_plan_item_id(plan)
	if not item_id.is_empty() and w != null and w._hydrator != null and w._hydrator.has_method("get_formal_asset_glb_path"):
		var formal_glb: String = str(w._hydrator.call("get_formal_asset_glb_path", item_id)).strip_edges()
		if not formal_glb.is_empty():
			plan["glb_path"] = formal_glb
			return plan
	if not bool(plan.get("strict_missing_resource", false)):
		plan["mesh_resource"] = build_sculpted_garment_mesh_v2(plan)
	return plan


func strip_runtime_nodes_from_plan(raw_plan: Dictionary) -> Dictionary:
	var clean: Dictionary = {}
	for k: Variant in raw_plan.keys():
		var ks: String = str(k)
		if ks in ["node", "resource", "mesh", "mesh_resource", "meshResource", "mesh_resource_or_glb", "meshResourceOrGlb"]:
			continue
		var v: Variant = raw_plan[k]
		if v is Object:
			continue
		clean[ks] = CharacterSaveAdapter.canonicalize_json(v)
	return clean


func equip_player_garment_v2(
	plan: Dictionary,
	allow_replace: bool = true,
	cmd_id: String = ""
) -> Dictionary:
	var w: Variant = _world()
	if _hero_assembler_v2 == null or not is_instance_valid(_hero_assembler_v2):
		return {"ok": false, "rolled_back": true, "error": "missing_hero_assembler_v2"}
	if plan.is_empty():
		return {"ok": false, "rolled_back": true, "error": "empty_garment_plan"}

	var eff_cmd: String = cmd_id.strip_edges() if not cmd_id.strip_edges().is_empty() else next_character_v2_cmd_id("equip")
	var pre_rev: int = _hero_assembler_v2.get_revision()

	var required_tags: Array = plan.get("required_tags", []) as Array
	var item_tags: Array = plan.get("item_tags", plan.get("tags", [])) as Array
	for rtag_v: Variant in required_tags:
		if not item_tags.has(rtag_v):
			return {
				"ok": false,
				"rolled_back": true,
				"error": "invalid_garment_tag",
				"detail": "Missing required garment tag '%s'" % str(rtag_v),
				"revision": pre_rev,
			}
	var forbidden_tags: Array = plan.get("forbidden_tags", []) as Array
	for ftag_v: Variant in forbidden_tags:
		if item_tags.has(ftag_v):
			return {
				"ok": false,
				"rolled_back": true,
				"error": "forbidden_garment_tag",
				"detail": "Forbidden garment tag '%s' rejected atomically" % str(ftag_v),
				"revision": pre_rev,
			}
	if bool(plan.get("forbid_temp_fallback", false)) and plan.has("asset_id"):
		var aid: String = str(plan["asset_id"]).strip_edges()
		if w != null and w._hydrator != null and w._hydrator.has_method("has_formal_asset") and not bool(w._hydrator.call("has_formal_asset", aid)):
			return {
				"ok": false,
				"rolled_back": true,
				"error": "missing_formal_asset",
				"detail": "Strict production mode refused missing formal garment asset '%s'" % aid,
				"revision": pre_rev,
			}

	var runtime_plan: Dictionary = prepare_runtime_garment_plan_v2(plan)
	var owns_built_node: bool = (not plan.has("node") and runtime_plan.has("node") and runtime_plan["node"] is Node)
	var prep: Dictionary = _hero_assembler_v2.prepare_equip(runtime_plan, allow_replace, eff_cmd)
	if not bool(prep.get("ok", false)):
		if owns_built_node and is_instance_valid(runtime_plan["node"]):
			var orphan_n: Node = runtime_plan["node"] as Node
			if orphan_n.get_parent() == null:
				orphan_n.free()
		return {
			"ok": false,
			"rolled_back": true,
			"error": str(prep.get("error", "prepare_equip_rejected")),
			"detail": str(prep.get("detail", "")),
			"region": str(prep.get("region", "")),
			"revision": _hero_assembler_v2.get_revision(),
		}

	var tx_id: String = str(prep.get("tx_id", ""))
	if bool(plan.get("simulate_commit_abort", false)):
		_hero_assembler_v2.abort_tx(tx_id)
		return {
			"ok": false,
			"rolled_back": true,
			"aborted_tx_id": tx_id,
			"error": "simulated_commit_abort",
			"revision": _hero_assembler_v2.get_revision(),
		}

	var commit_res: Dictionary = _hero_assembler_v2.commit_tx(tx_id)
	if not bool(commit_res.get("ok", false)):
		_hero_assembler_v2.abort_tx(tx_id)
		return {
			"ok": false,
			"rolled_back": true,
			"error": str(commit_res.get("error", "commit_tx_failed")),
			"revision": _hero_assembler_v2.get_revision(),
		}

	var inst_id: String = WearableFitter.extract_plan_instance_id(plan)
	var replaced_ids: Array = commit_res.get("replaced_ids", []) as Array
	for rep_v: Variant in replaced_ids:
		_hero_mounted_v2_plans.erase(str(rep_v))
	_hero_mounted_v2_plans[inst_id] = strip_runtime_nodes_from_plan(plan)

	_hero_wearable_count = maxi(
		_hero_wearable_fitter.get_fitted_count() if (_hero_wearable_fitter != null and is_instance_valid(_hero_wearable_fitter)) else 0,
		_hero_assembler_v2.get_mounted_records().size()
	)
	var rebind_res: Dictionary = rebind_player_rig_and_expression()
	if w != null and w.player != null and w.player.has_method("_sync_avatar_shadow_mode"):
		w.player.call("_sync_avatar_shadow_mode")
	var sync_res: Dictionary = sync_hero_record_to_adapter_and_hub()

	var out: Dictionary = {
		"ok": true,
		"rolled_back": false,
		"tx_id": tx_id,
		"item_instance_id": inst_id,
		"item_id": WearableFitter.extract_plan_item_id(plan),
		"revision": _hero_assembler_v2.get_revision(),
		"mounted_count": _hero_assembler_v2.get_mounted_records().size(),
		"masked_zone_refcount": _hero_assembler_v2.get_body_mask_refcounts(),
		"hair_state": _hero_assembler_v2.get_hair_coexistence_state(),
		"rebind": rebind_res,
		"character_digest_sha256": str(sync_res.get("character_digest_sha256", "")),
	}
	if w != null:
		w.character_equipment_tx_committed.emit("player_hero", out.duplicate(true))
	return out


func unequip_player_garment_v2(item_instance_or_id: String, cmd_id: String = "") -> Dictionary:
	var w: Variant = _world()
	if _hero_assembler_v2 == null or not is_instance_valid(_hero_assembler_v2):
		return {"ok": false, "rolled_back": true, "error": "missing_hero_assembler_v2"}
	var eff_cmd: String = cmd_id.strip_edges() if not cmd_id.strip_edges().is_empty() else next_character_v2_cmd_id("unequip")
	var res: Dictionary = _hero_assembler_v2.unequip_garment(item_instance_or_id, eff_cmd)
	if not bool(res.get("ok", false)):
		return {
			"ok": false,
			"rolled_back": true,
			"error": str(res.get("error", "unequip_rejected")),
			"detail": str(res.get("detail", "")),
			"revision": _hero_assembler_v2.get_revision(),
		}

	var key_clean: String = item_instance_or_id.strip_edges()
	_hero_mounted_v2_plans.erase(key_clean)
	for pk_v: Variant in _hero_mounted_v2_plans.keys().duplicate():
		var pd: Dictionary = _hero_mounted_v2_plans[pk_v] as Dictionary
		if str(pd.get("item_id", "")) == key_clean:
			_hero_mounted_v2_plans.erase(pk_v)

	var rebind_res: Dictionary = rebind_player_rig_and_expression()
	if w != null and w.player != null and w.player.has_method("_sync_avatar_shadow_mode"):
		w.player.call("_sync_avatar_shadow_mode")
	var sync_res: Dictionary = sync_hero_record_to_adapter_and_hub()

	var out: Dictionary = {
		"ok": true,
		"rolled_back": false,
		"removed_id": key_clean,
		"revision": _hero_assembler_v2.get_revision(),
		"mounted_count": _hero_assembler_v2.get_mounted_records().size(),
		"masked_zone_refcount": _hero_assembler_v2.get_body_mask_refcounts(),
		"hair_state": _hero_assembler_v2.get_hair_coexistence_state(),
		"rebind": rebind_res,
		"character_digest_sha256": str(sync_res.get("character_digest_sha256", "")),
	}
	if w != null:
		w.character_equipment_tx_committed.emit("player_hero", out.duplicate(true))
	return out


func execute_character_equipment_tx(op_dict: Dictionary) -> Dictionary:
	var op: String = str(op_dict.get("op", "equip")).strip_edges().to_lower()
	var cmd_id: String = str(op_dict.get("cmd_id", ""))
	if op == "unequip":
		return unequip_player_garment_v2(str(op_dict.get("item_instance_id", op_dict.get("item_id", ""))), cmd_id)
	var plan: Dictionary = op_dict.get("plan", op_dict) as Dictionary
	var allow_rep: bool = bool(op_dict.get("allow_replace", op == "swap"))
	return equip_player_garment_v2(plan, allow_rep, cmd_id)


func collect_eye_shader_materials(root_node: Node) -> Array[ShaderMaterial]:
	var found: Array[ShaderMaterial] = []
	if root_node == null or not is_instance_valid(root_node):
		return found
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var mat: Material = mi.material_override
			if mat is ShaderMaterial:
				var sm: ShaderMaterial = mat as ShaderMaterial
				if bool(mi.get_meta("is_option_b_eye", false)) or bool(sm.get_meta("is_option_b_eye_material", false)) or mi.name.to_lower().contains("eye"):
					if not found.has(sm):
						found.append(sm)
		for child: Node in cur.get_children():
			stack.append(child)
	return found


func rebind_player_rig_and_expression(
	expression_name: String = "",
	eye_state: String = "",
	sim_time_sec: float = -1.0
) -> Dictionary:
	var w: Variant = _world()
	var expr: String = expression_name.strip_edges().to_lower()
	if expr.is_empty():
		expr = str(_hero_expression_state.get("expression", "neutral"))
	var estate: String = eye_state.strip_edges().to_lower()
	if estate.is_empty():
		estate = str(_hero_expression_state.get("eye_state", "normal"))
	var sim_tick: int = int(w.call("get_sim_tick")) if w != null else maxi(0, _last_tick)
	var t_val: float = sim_time_sec if sim_time_sec >= 0.0 else (float(sim_tick) * 0.05)

	var bone_count: int = 0
	var has_facial_bones: bool = false
	var has_split_skirt_bones: bool = false
	var pivots_intact: bool = false
	var motion_v2_bound: bool = false

	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		if _hero_avatar_rig_v2.skeleton == null:
			_hero_avatar_rig_v2.initialize_rig_v2("standard", {"include_facial_bones": true, "include_split_skirt_bones": true, "enable_motion_v2": true})
		else:
			_hero_avatar_rig_v2.ensure_facial_bones()
			_hero_avatar_rig_v2.ensure_split_skirt_bones()
			_hero_avatar_rig_v2.set_motion_v2_enabled(true)
		bone_count = _hero_avatar_rig_v2.skeleton.get_bone_count()
		has_facial_bones = (
			_hero_avatar_rig_v2.has_bone_name("jaw")
			and _hero_avatar_rig_v2.has_bone_name("eyelid.L")
			and _hero_avatar_rig_v2.has_bone_name("eyelid.R")
			and _hero_avatar_rig_v2.has_bone_name("brow.L")
			and _hero_avatar_rig_v2.has_bone_name("brow.R")
		)
		has_split_skirt_bones = (
			_hero_avatar_rig_v2.has_bone_name("skirt_F")
			and _hero_avatar_rig_v2.has_bone_name("skirt_B")
		)
		pivots_intact = _hero_avatar_rig_v2.verify_pivots_intact()
		motion_v2_bound = _hero_avatar_rig_v2.is_motion_v2_enabled()

		if _hero_assembler_v2 != null and is_instance_valid(_hero_assembler_v2):
			_hero_assembler_v2.set_actor_palette(extract_palette_overrides_from_recipe(_hero_appearance_recipe_v2))

	if _hero_facial_channels == null:
		_hero_facial_channels = FacialChannels.new()
	var sampled: Dictionary = _hero_facial_channels.sample(expr, t_val, estate, _hero_anim_primitive, 1.8)

	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2) and _hero_avatar_rig_v2.skeleton != null:
		var skel: Skeleton3D = _hero_avatar_rig_v2.skeleton
		var jaw_idx: int = skel.find_bone("jaw")
		if jaw_idx >= 0:
			skel.set_bone_pose_rotation(jaw_idx, Quaternion.from_euler(Vector3(float(sampled.get("jaw_open_rad", 0.0)), 0.0, 0.0)))
		var lid_pitch: float = float(sampled.get("blink_closed", 0.0)) * 0.42
		for lid_b: String in ["eyelid.L", "eyelid.R"]:
			var lidx: int = skel.find_bone(lid_b)
			if lidx >= 0:
				skel.set_bone_pose_rotation(lidx, Quaternion.from_euler(Vector3(lid_pitch, 0.0, 0.0)))
		var brow_pitch: float = 0.0
		if expr in ["angry", "hostile", "snarl", "roar"]:
			brow_pitch = 0.24
		elif expr in ["happy", "victory", "curious", "alert"]:
			brow_pitch = -0.16
		elif expr in ["sad", "fear"]:
			brow_pitch = -0.10
		for br_b: String in ["brow.L", "brow.R"]:
			var bidx: int = skel.find_bone(br_b)
			if bidx >= 0:
				skel.set_bone_pose_rotation(bidx, Quaternion.from_euler(Vector3(brow_pitch, 0.0, 0.0)))

	var all_eye_mats: Array[ShaderMaterial] = []
	for em: ShaderMaterial in _hero_eye_materials_v2:
		if em != null and is_instance_valid(em) and not all_eye_mats.has(em):
			all_eye_mats.append(em)
	if _hero_avatar_node != null and is_instance_valid(_hero_avatar_node):
		for discovered: ShaderMaterial in collect_eye_shader_materials(_hero_avatar_node):
			if not all_eye_mats.has(discovered):
				all_eye_mats.append(discovered)
	_hero_eye_materials_v2 = all_eye_mats

	var mats_updated: int = 0
	for sm: ShaderMaterial in _hero_eye_materials_v2:
		if _hero_facial_channels.apply_to_shader_material(sm):
			mats_updated += 1

	_character_v2_rebind_rev += 1
	_hero_expression_state = {
		"expression": str(sampled.get("expression", expr)),
		"eye_state": estate,
		"jaw_open_rad": snappedf(float(sampled.get("jaw_open_rad", 0.0)), 0.001),
		"shutter_step": int(sampled.get("shutter_step", 0)),
		"blink_closed": snappedf(float(sampled.get("blink_closed", 0.0)), 0.001),
		"pupil_dilation": snappedf(float(sampled.get("pupil_dilation", 0.45)), 0.001),
		"rebind_revision": _character_v2_rebind_rev,
	}

	return {
		"ok": (bone_count >= 27 and has_facial_bones and has_split_skirt_bones and pivots_intact and motion_v2_bound),
		"bone_count": bone_count,
		"has_facial_bones": has_facial_bones,
		"has_split_skirt_bones": has_split_skirt_bones,
		"pivots_intact": pivots_intact,
		"motion_v2_bound": motion_v2_bound,
		"expression": str(_hero_expression_state["expression"]),
		"eye_state": estate,
		"jaw_open_rad": float(_hero_expression_state["jaw_open_rad"]),
		"shutter_step": int(_hero_expression_state["shutter_step"]),
		"eye_materials_updated": mats_updated,
		"rebind_revision": _character_v2_rebind_rev,
	}


func swap_combat_weapon(weapon_spec: Dictionary) -> Dictionary:
	var w: Variant = _world()
	if w == null or w._combat_ecology_loop == null or not is_instance_valid(w._combat_ecology_loop) or not w._combat_ecology_loop.has_method("swap_player_weapon_mid_combat"):
		return {"ok": false, "code": "combat_loop_unavailable", "error": "SeedCombatEcologyLoop is unavailable"}
	var res: Dictionary = w._combat_ecology_loop.call(
		"swap_player_weapon_mid_combat",
		weapon_spec,
		w.player,
		_hero_avatar_rig_v2,
		_wardrobe_1p_sync
	) as Dictionary
	if bool(res.get("ok", false)):
		_active_weapon_id = str(weapon_spec.get("item_id", _active_weapon_id))
		if is_instance_valid(w._hunt):
			w._hunt.sync_slot()
		if w.player != null and w.player.has_method("_sync_avatar_shadow_mode"):
			w.player.call("_sync_avatar_shadow_mode")
		sync_hero_record_to_adapter_and_hub()
	return res


func get_active_combat_weapon_state() -> Dictionary:
	var w: Variant = _world()
	if w != null and w._combat_ecology_loop != null and is_instance_valid(w._combat_ecology_loop) and w._combat_ecology_loop.has_method("get_active_player_weapon_state"):
		return w._combat_ecology_loop.call("get_active_player_weapon_state") as Dictionary
	return {
		"item_id": "sword",
		"instance_id": "inst_starter_sword",
		"weapon_class": "1h_sword",
		"combat_set_id": "1h_sword",
	}


func sync_restored_combat_weapon_to_hero() -> void:
	var w: Variant = _world()
	var ws: Dictionary = get_active_combat_weapon_state()
	if ws.is_empty():
		return
	var item_id: String = str(ws.get("item_id", "sword"))
	var inst_id: String = str(ws.get("instance_id", "inst_starter_sword"))
	var cset: String = str(ws.get("combat_set_id", "1h_sword"))
	var off_item: String = str(ws.get("offhand_item_id", ""))
	var off_inst: String = str(ws.get("offhand_instance_id", ""))
	var off_wc: String = str(ws.get("offhand_weapon_class", ""))
	if _wardrobe_1p_sync != null and is_instance_valid(_wardrobe_1p_sync) and _wardrobe_1p_sync.has_method("equip_weapon_instance"):
		_wardrobe_1p_sync.call("equip_weapon_instance", item_id, inst_id, cset, off_item, off_inst, off_wc)
	elif w != null and w.player != null and w.player.has_method("set_held_equipment_instance"):
		w.player.call("set_held_equipment_instance", item_id, inst_id, cset, off_item, off_inst, off_wc)
	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		_hero_avatar_rig_v2.apply_combat_set_v2(cset, 0.25, {"weapon_class": cset, "restored": true})


func on_player_perspective_changed(is_fp: bool, _preset_name: String, _fov_deg: float) -> void:
	var w: Variant = _world()
	if w != null and is_instance_valid(w._hunt):
		w._hunt.perspective(is_fp)
	sync_character_v2_perspective_visibility(is_fp)


func sync_character_v2_perspective_visibility(is_fp: bool) -> void:
	var w: Variant = _world()
	if w == null or w.player == null or not is_instance_valid(w.player):
		return
	if w.player.has_method("_sync_avatar_shadow_mode"):
		w.player.call("_sync_avatar_shadow_mode")
	var desired_shadow: int = (
		GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
		if is_fp
		else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	)
	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		var stack: Array[Node] = [_hero_avatar_rig_v2]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is GeometryInstance3D:
				(cur as GeometryInstance3D).cast_shadow = desired_shadow
			for ch: Node in cur.get_children():
				stack.append(ch)


func set_camera_perspective_v2(first_person: bool) -> Dictionary:
	var w: Variant = _world()
	if w == null or w.player == null or not is_instance_valid(w.player):
		return {"ok": false, "error": "player_unavailable"}
	w.player.set_first_person(first_person)
	sync_character_v2_perspective_visibility(first_person)
	return get_camera_perspective_visibility_state()


func toggle_camera_perspective_v2() -> Dictionary:
	var w: Variant = _world()
	if w == null or w.player == null or not is_instance_valid(w.player):
		return {"ok": false, "error": "player_unavailable"}
	var now_fp: bool = w.player.toggle_camera_perspective()
	sync_character_v2_perspective_visibility(now_fp)
	return get_camera_perspective_visibility_state()


func get_camera_perspective_visibility_state() -> Dictionary:
	var w: Variant = _world()
	if w == null or w.player == null or not is_instance_valid(w.player):
		return {"ok": false}
	var is_fp: bool = w.player.is_first_person()
	var fp_root: Node3D = w.player.camera.get_node_or_null("FirstPersonViewmodelRoot") as Node3D if (w.player.camera != null) else null
	var tp_root: Node3D = w.player.get_node_or_null("AvatarVisual") as Node3D
	var shadow_sum: Dictionary = w.player.get_avatar_shadow_mode_summary() if w.player.has_method("get_avatar_shadow_mode_summary") else {}

	var rig_shadows_only: int = 0
	var rig_visible_on: int = 0
	if _hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2):
		var stack: Array[Node] = [_hero_avatar_rig_v2]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is GeometryInstance3D:
				var gi: GeometryInstance3D = cur as GeometryInstance3D
				if gi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY:
					rig_shadows_only += 1
				elif gi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
					rig_visible_on += 1
			for ch: Node in cur.get_children():
				stack.append(ch)

	return {
		"ok": true,
		"is_first_person": is_fp,
		"fp_viewmodel_visible": fp_root != null and fp_root.visible,
		"tp_avatar_visible": tp_root != null and tp_root.visible,
		"tp_shadow_summary": shadow_sum,
		"rig_v2_shadows_only_count": rig_shadows_only,
		"rig_v2_cast_on_count": rig_visible_on,
	}


func export_character_v2_save_state() -> Dictionary:
	var w: Variant = _world()
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	sync_hero_record_to_adapter_and_hub()
	var outfits: Dictionary = {}
	if w != null and is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("export_npc_outfits"):
		outfits = w._npc_ecology.export_npc_outfits()
	var exp_res: Dictionary = adapter.export_character_snapshot(null, "quicksave", {
		"world_day": int(w._world_day) if w != null else 1,
		"selected_character_id": _active_race_id,
	}, outfits)
	var snap: Dictionary = exp_res.get("snapshot", {}) as Dictionary if bool(exp_res.get("ok", false)) else {}

	var plans_sorted: Array = []
	var pkeys: Array = _hero_mounted_v2_plans.keys()
	pkeys.sort()
	for pk_v: Variant in pkeys:
		plans_sorted.append(strip_runtime_nodes_from_plan(_hero_mounted_v2_plans[pk_v] as Dictionary))

	var ws: Dictionary = get_active_combat_weapon_state()
	var weapon_clean: Dictionary = {
		"item_id": str(ws.get("item_id", "sword")),
		"instance_id": str(ws.get("instance_id", "inst_starter_sword")),
		"weapon_class": str(ws.get("weapon_class", "1h_sword")),
		"combat_set_id": str(ws.get("combat_set_id", "1h_sword")),
		"offhand_item_id": str(ws.get("offhand_item_id", "")),
		"offhand_instance_id": str(ws.get("offhand_instance_id", "")),
		"offhand_weapon_class": str(ws.get("offhand_weapon_class", "")),
	}

	var studio_embarked: bool = w != null and bool(w._studio_embarked)
	var core_state: Dictionary = {
		"character_schema_version": CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION,
		"character_snapshot": snap,
		"hero_appearance_recipe": normalize_hero_recipe_v2(_hero_appearance_recipe_v2, false, studio_embarked),
		"hero_mounted_v2_plans": plans_sorted,
		"hero_expression": {
			"expression": str(_hero_expression_state.get("expression", "neutral")),
			"eye_state": str(_hero_expression_state.get("eye_state", "normal")),
		},
		"hero_active_weapon": weapon_clean,
		"hero_first_person": w.player.is_first_person() if (w != null and w.player != null and is_instance_valid(w.player)) else true,
	}
	var canonical_core: Dictionary = CharacterSaveAdapter.canonicalize_json(core_state) as Dictionary
	var digest: String = CharacterSaveAdapter.compute_canonical_digest(canonical_core)
	canonical_core["character_digest_sha256"] = digest
	return canonical_core


func validate_character_v2_save_state(raw_v: Variant, expected_seed: int = 0) -> Dictionary:
	var w: Variant = _world()
	if not (raw_v is Dictionary):
		return {"ok": false, "code": "malformed_character_v2_state", "error": "character_v2_state must be a Dictionary"}
	var st: Dictionary = raw_v as Dictionary
	var sv: int = int(st.get("character_schema_version", -1))
	if sv > CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_future_character_schema",
			"error": "Future character_schema_version %d > %d" % [sv, CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION],
		}
	if sv != CharacterSaveAdapter.CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_character_schema",
			"error": "Invalid character_schema_version %d" % sv,
		}
	var claimed: String = str(st.get("character_digest_sha256", "")).strip_edges()
	var valid_hex: bool = bool(w.call("_is_valid_sha256_hex", claimed)) if w != null else (claimed.length() == 64)
	if not valid_hex:
		return {"ok": false, "code": "corrupt_character_digest", "error": "character_digest_sha256 invalid format"}
	var check_body: Dictionary = st.duplicate(true)
	check_body.erase("character_digest_sha256")
	var recomputed: String = CharacterSaveAdapter.compute_canonical_digest(check_body)
	if claimed.to_lower() != recomputed.to_lower():
		return {
			"ok": false,
			"code": "character_digest_mismatch",
			"error": "character_v2_state digest mismatch",
		}
	var snap_v: Variant = st.get("character_snapshot", null)
	if snap_v is Dictionary and not (snap_v as Dictionary).is_empty():
		var scratch_adapter: CharacterSaveAdapter = CharacterSaveAdapter.new()
		var vres: Dictionary = scratch_adapter.validate_v2_snapshot(snap_v as Dictionary)
		if not bool(vres.get("ok", false)):
			return vres
		if snap_v.has("npc_outfits"):
			return CharacterSaveAdapter.validate_npc_outfit_snapshot(snap_v.npc_outfits, expected_seed)
	return {"ok": true}


func restore_character_v2_save_state(st: Dictionary, preserve_wardrobe_slots: bool, hub_restored: bool = false) -> Dictionary:
	var w: Variant = _world()
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	var snap_v: Variant = st.get("character_snapshot", null)
	if snap_v is Dictionary and not (snap_v as Dictionary).is_empty():
		var hub: Node = null if hub_restored else (w._subsystem_hub if w != null else null)
		var imp: Dictionary = adapter.import_character_snapshot(snap_v as Dictionary, hub, "quicksave")
		if not bool(imp.get("ok", false)):
			return imp
		if w != null and not imp.get("npc_outfits", {}).is_empty() and is_instance_valid(w._npc_ecology):
			w._npc_ecology.set_world_seed(w._world_seed)
			if not w._npc_ecology.restore_npc_outfits(imp.npc_outfits):
				return {"ok": false, "reason": "npc_outfits_restore_failed"}
		else:
			reconcile_npcs_from_character_records(imp.get("records", {}) as Dictionary)

	var rec_v: Variant = st.get("hero_appearance_recipe", null)
	if rec_v is Dictionary and not (rec_v as Dictionary).is_empty():
		var applied := apply_player_appearance_recipe_v2(rec_v as Dictionary, {
			"source": "quick_load",
			"replace_recipe": w != null and bool(w._studio_embarked),
			"bump_revision": false,
			"allow_rehydrate": true,
		})
		if not applied.get("ok", false):
			return applied

	var saved_loadout_rev: int = 0
	if snap_v is Dictionary:
		var snap_recs: Variant = (snap_v as Dictionary).get("records", null)
		if snap_recs is Dictionary and (snap_recs as Dictionary).has("player_hero"):
			var h_snap_rec: Variant = (snap_recs as Dictionary)["player_hero"]
			if h_snap_rec is Dictionary:
				saved_loadout_rev = int((h_snap_rec as Dictionary).get("loadoutRevision", 0))

	if _hero_assembler_v2 != null and is_instance_valid(_hero_assembler_v2):
		_hero_assembler_v2.teardown()
		_hero_mounted_v2_plans.clear()
		var plans_v: Variant = st.get("hero_mounted_v2_plans", [])
		if plans_v is Array:
			for p_raw: Variant in (plans_v as Array):
				if p_raw is Dictionary:
					var equipped := equip_player_garment_v2(p_raw as Dictionary, true, next_character_v2_cmd_id("restore_equip"))
					if not equipped.get("ok", false):
						return equipped
		_hero_assembler_v2.set("_revision", saved_loadout_rev)
		var restored_body := refresh_studio_actor()
		if not restored_body.ok:
			return restored_body

	var expr_v: Variant = st.get("hero_expression", {})
	if expr_v is Dictionary:
		rebind_player_rig_and_expression(
			str((expr_v as Dictionary).get("expression", "neutral")),
			str((expr_v as Dictionary).get("eye_state", "normal"))
		)

	var w_v: Variant = st.get("hero_active_weapon", null)
	if w != null and w_v is Dictionary and not (w_v as Dictionary).is_empty():
		if w._combat_ecology_loop != null and is_instance_valid(w._combat_ecology_loop) and w._combat_ecology_loop.has_method("swap_player_weapon_mid_combat"):
			w._combat_ecology_loop.call("swap_player_weapon_mid_combat", w_v as Dictionary, w.player, _hero_avatar_rig_v2, _wardrobe_1p_sync if not preserve_wardrobe_slots else null)

	if st.has("hero_first_person") and w != null and w.player != null and is_instance_valid(w.player):
		set_camera_perspective_v2(bool(st.get("hero_first_person", true)))

	sync_hero_record_to_adapter_and_hub()
	if _character_replicator != null:
		_character_replicator.sync_from_adapter(adapter)

	var post_state: Dictionary = export_character_v2_save_state()
	return {
		"ok": true,
		"character_digest_sha256": str(post_state.get("character_digest_sha256", "")),
	}


func restore_legacy_character_from_save_envelope(env: Dictionary) -> Dictionary:
	var w: Variant = _world()
	var seed_id: String = str(w._world_seed_id) if w != null else "cinder_crown_20261221"
	var w_day: int = int(w._world_day) if w != null else 1
	var legacy_subset: Dictionary = {
		"legacy_version": "0.5",
		"schema_version": int(env.get("schema_version", 1)),
		"world_seed": str(env.get("world_seed_id", seed_id)),
		"selected_character_id": str(env.get("selected_character_id", _active_race_id)),
		"world_day": int(env.get("world_day", w_day)),
	}
	if env.has("wardrobe_sync_state") and env["wardrobe_sync_state"] is Dictionary:
		legacy_subset["wardrobe_sync_state"] = (env["wardrobe_sync_state"] as Dictionary).duplicate(true)
	if env.has("npcs") and env["npcs"] is Array:
		legacy_subset["npcs"] = (env["npcs"] as Array).duplicate(true)
	var adapter: CharacterSaveAdapter = get_character_save_adapter()
	var hub: Node = w._subsystem_hub if w != null else null
	var imp: Dictionary = adapter.import_character_snapshot(legacy_subset, hub, "quicksave")
	if bool(imp.get("ok", false)):
		var records: Dictionary = imp.get("records", {}) as Dictionary
		var hrec: Dictionary = records.get("player_hero", {}) as Dictionary
		if not hrec.is_empty():
			var hrecipe: Dictionary = (hrec.get("appearanceRecipe", {}) as Dictionary).duplicate(true)
			apply_player_appearance_recipe_v2(hrecipe, {"source": "legacy_quick_load", "bump_revision": false, "allow_rehydrate": false})
		if _character_replicator != null:
			_character_replicator.sync_from_adapter(adapter)
		return {"ok": true, "character_digest_sha256": str(imp.get("character_digest_sha256", ""))}
	return {"ok": false, "character_digest_sha256": ""}


func unload_character_zone(zone_id: String) -> Dictionary:
	var w: Variant = _world()
	var target_zone: String = zone_id.strip_edges()
	if target_zone.is_empty():
		return {"ok": false, "error": "empty_zone_id"}
	if w == null or w._npc_ecology == null or not is_instance_valid(w._npc_ecology):
		return {"ok": false, "error": "npc_ecology_unavailable"}

	var presenter: NpcAppearancePresenter = get_npc_appearance_presenter()
	var npcs_arr: Array = w._npc_ecology.call("get_npcs") as Array if w._npc_ecology.has_method("get_npcs") else []
	var npc_idx_v: Variant = w._npc_ecology.get("_npc_index")
	var npc_idx: Dictionary = npc_idx_v as Dictionary if (npc_idx_v is Dictionary) else {}

	var unloaded_ids: Array[String] = []
	var freed_nodes: int = 0
	var cleared_materials: int = 0
	var i: int = npcs_arr.size() - 1
	while i >= 0:
		var rec_v: Variant = npcs_arr[i]
		if rec_v is Dictionary:
			var rec: Dictionary = rec_v as Dictionary
			var rec_dist: String = str(rec.get("district", "")).strip_edges()
			if target_zone == "all" or rec_dist == target_zone:
				var nid: String = str(rec.get("id", "")).strip_edges()
				if presenter != null and not nid.is_empty():
					presenter.teardown_npc(nid)
				var n_node: Variant = rec.get("node", null)
				if n_node is Node and is_instance_valid(n_node):
					if w._hydrator != null and w._hydrator.has_method("release_hydrated_hierarchy"):
						var rel: Dictionary = w._hydrator.call("release_hydrated_hierarchy", n_node) as Dictionary
						freed_nodes += int(rel.get("freed_nodes", 0))
						cleared_materials += int(rel.get("cleared_materials", 0))
					else:
						var nn: Node = n_node as Node
						if nn.get_parent() != null:
							nn.get_parent().remove_child(nn)
						nn.free()
						freed_nodes += 1
				npcs_arr.remove_at(i)
				npc_idx.erase(nid)
				unloaded_ids.append(nid)
		i -= 1

	if target_zone == "all":
		for zk: Variant in _loaded_character_zones.keys():
			var zentry: Dictionary = _loaded_character_zones[zk] as Dictionary
			zentry["loaded"] = false
			zentry["unload_count"] = int(zentry.get("unload_count", 0)) + 1
			_loaded_zones[str(zk)] = false
	elif _loaded_character_zones.has(target_zone):
		var zentry2: Dictionary = _loaded_character_zones[target_zone] as Dictionary
		zentry2["loaded"] = false
		zentry2["unload_count"] = int(zentry2.get("unload_count", 0)) + 1
		_loaded_zones[target_zone] = false

	w._ecology_pop_cache["npc_count"] = npcs_arr.size()
	w.call("_refresh_interaction_magnet_pool")

	var report: Dictionary = {
		"ok": true,
		"zone_id": target_zone,
		"unloaded_npc_ids": unloaded_ids,
		"unloaded_count": unloaded_ids.size(),
		"remaining_npc_count": npcs_arr.size(),
		"freed_nodes": freed_nodes,
		"cleared_materials": cleared_materials,
	}
	w.character_zone_lifecycle_changed.emit(target_zone, false, report.duplicate(true))
	return report


func reload_character_zone(zone_id: String) -> Dictionary:
	var w: Variant = _world()
	var target_zone: String = zone_id.strip_edges()
	if target_zone.is_empty():
		return {"ok": false, "error": "empty_zone_id"}
	if w == null or w._npc_ecology == null or not is_instance_valid(w._npc_ecology):
		return {"ok": false, "error": "npc_ecology_unavailable"}

	var zones_to_reload: Array[String] = []
	if target_zone == "all":
		for zk: Variant in _zone_character_specs_cache.keys():
			zones_to_reload.append(str(zk))
		zones_to_reload.sort()
	elif _zone_character_specs_cache.has(target_zone):
		zones_to_reload.append(target_zone)
	else:
		return {"ok": false, "error": "unknown_character_zone", "zone_id": target_zone}

	var specs_to_spawn: Array = []
	var expected_sigs: Dictionary = {}
	for zid: String in zones_to_reload:
		var cached_specs: Array = _zone_character_specs_cache.get(zid, []) as Array
		var cached_sigs: Dictionary = _zone_character_signatures_cache.get(zid, {}) as Dictionary
		for sp_raw: Variant in cached_specs:
			if not (sp_raw is Dictionary):
				continue
			var sp: Dictionary = (sp_raw as Dictionary).duplicate(true)
			var nid: String = str(sp.get("stable_npc_id", sp.get("id", ""))).strip_edges()
			var existing: Dictionary = w._npc_ecology.call("get_npc_by_id", nid) as Dictionary if w._npc_ecology.has_method("get_npc_by_id") else {}
			if not existing.is_empty():
				continue
			specs_to_spawn.append(sp)
			if cached_sigs.has(nid):
				expected_sigs[nid] = str(cached_sigs[nid])

	var reloaded_ids: Array[String] = []
	var signatures_matched: bool = true
	if not specs_to_spawn.is_empty() and w._npc_ecology.has_method("spawn_npc_crowd"):
		var sp_res: Dictionary = w._npc_ecology.call("spawn_npc_crowd", w._hydrator, specs_to_spawn, {
			"world_seed": w._world_seed,
			"subsystem_hub": w._subsystem_hub,
		}) as Dictionary
		strip_npc_temp_fallback_placeholders()
		var spawned_arr: Array = sp_res.get("npcs", []) as Array
		var adapter: CharacterSaveAdapter = get_character_save_adapter()
		for n_raw: Variant in spawned_arr:
			if not (n_raw is Dictionary):
				continue
			var nrec: Dictionary = n_raw as Dictionary
			var nid: String = str(nrec.get("id", ""))
			reloaded_ids.append(nid)
			if expected_sigs.has(nid) and str(nrec.get("visual_signature", "")) != str(expected_sigs[nid]):
				signatures_matched = false
			var ident: Dictionary = nrec.get("appearance_identity", {}) as Dictionary
			var nrecipe: Dictionary = normalize_npc_recipe_for_adapter(nid, ident.get("appearance_recipe", {}) as Dictionary, ident, nrec)
			var nasm: CharacterAssembler = nrec.get("character_assembler", null) as CharacterAssembler
			var arec: Dictionary = build_character_record_for_adapter(nid, nrecipe, nasm, false, {
				"is_named_npc": bool(nrec.get("is_named_npc", false)),
				"culture_id": str(nrec.get("culture_id", "freeport")),
				"role": str(nrec.get("role", "town_guard")),
				"district": str(nrec.get("district", target_zone)),
			})
			adapter.upsert_committed_record(arec)
		if _character_replicator != null:
			_character_replicator.sync_from_adapter(adapter)

	for zid: String in zones_to_reload:
		if _loaded_character_zones.has(zid):
			var zentry: Dictionary = _loaded_character_zones[zid] as Dictionary
			zentry["loaded"] = true
			zentry["reload_count"] = int(zentry.get("reload_count", 0)) + 1
			_loaded_zones[zid] = true

	var all_npcs: Array = w._npc_ecology.call("get_npcs") as Array if w._npc_ecology.has_method("get_npcs") else []
	w._ecology_pop_cache["npc_count"] = all_npcs.size()
	w.call("_refresh_interaction_magnet_pool")

	var dup_cnt: int = get_duplicate_npc_count()
	var report: Dictionary = {
		"ok": dup_cnt == 0,
		"zone_id": target_zone,
		"reloaded_npc_ids": reloaded_ids,
		"reloaded_count": reloaded_ids.size(),
		"total_npc_count": all_npcs.size(),
		"duplicate_npc_count": dup_cnt,
		"signatures_matched": signatures_matched,
	}
	w.character_zone_lifecycle_changed.emit(target_zone, true, report.duplicate(true))
	return report


func get_character_zone_state(zone_id: String = "") -> Dictionary:
	if zone_id.strip_edges().is_empty():
		return _loaded_character_zones.duplicate(true)
	return (_loaded_character_zones.get(zone_id.strip_edges(), {}) as Dictionary).duplicate(true)


func get_duplicate_npc_count() -> int:
	var w: Variant = _world()
	if w == null or w._npc_ecology == null or not is_instance_valid(w._npc_ecology) or not w._npc_ecology.has_method("get_npcs"):
		return 0
	var npcs_v: Variant = w._npc_ecology.call("get_npcs")
	if not (npcs_v is Array):
		return 0
	var seen: Dictionary = {}
	var dupes: int = 0
	for n_raw: Variant in (npcs_v as Array):
		if not (n_raw is Dictionary):
			continue
		var nid: String = str((n_raw as Dictionary).get("id", "")).strip_edges()
		if seen.has(nid):
			dupes += 1
		else:
			seen[nid] = true
	return dupes


func get_npc_character_v2_summary() -> Dictionary:
	var w: Variant = _world()
	var presenter: NpcAppearancePresenter = get_npc_appearance_presenter()
	var npcs_v: Array = w._npc_ecology.call("get_npcs") as Array if (w != null and w._npc_ecology != null and is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("get_npcs")) else []
	var races: Dictionary = {}
	var signatures: Dictionary = {}
	var outfitted_count: int = 0
	for n_raw: Variant in npcs_v:
		if not (n_raw is Dictionary):
			continue
		var nd: Dictionary = n_raw as Dictionary
		var rid: String = str(nd.get("entry_id", ""))
		if not rid.is_empty():
			races[rid] = int(races.get(rid, 0)) + 1
		var vsig: String = str(nd.get("visual_signature", ""))
		if not vsig.is_empty():
			signatures[vsig] = int(signatures.get(vsig, 0)) + 1
		if bool(nd.get("outfitted", false)):
			outfitted_count += 1
	return {
		"npc_count": npcs_v.size(),
		"outfitted_count": outfitted_count,
		"unique_race_count": races.size(),
		"unique_visual_signature_count": signatures.size(),
		"duplicate_npc_count": get_duplicate_npc_count(),
		"presenter_world_seed": presenter.get_world_seed() if presenter != null else 0,
		"diversity_report": presenter.get_crowd_diversity_report() if presenter != null else {},
	}


func get_character_v2_production_audit() -> Dictionary:
	var w: Variant = _world()
	var hero_audit: Dictionary = {"clean": true, "box_mesh_count": 0, "capsule_mesh_count": 0, "sphere_mesh_count": 0, "fallback_rig_count": 0, "fallback_meta_count": 0, "findings": []}
	if w != null and w._hydrator != null and w._hydrator.has_method("audit_subtree_for_temp_placeholders") and _hero_avatar_node != null and is_instance_valid(_hero_avatar_node):
		hero_audit = w._hydrator.call("audit_subtree_for_temp_placeholders", _hero_avatar_node) as Dictionary

	var npc_box_total: int = 0
	var npc_capsule_total: int = 0
	var npc_sphere_total: int = 0
	var npc_fallback_rigs: int = 0
	var npc_temp_fallback_count: int = 0
	var npc_findings: Array[String] = []
	var npcs_v: Array = w._npc_ecology.call("get_npcs") as Array if (w != null and w._npc_ecology != null and is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("get_npcs")) else []
	for n_raw: Variant in npcs_v:
		if not (n_raw is Dictionary):
			continue
		var nd: Dictionary = n_raw as Dictionary
		var n_node: Node3D = nd.get("node", null) as Node3D
		if n_node != null and is_instance_valid(n_node) and w != null and w._hydrator != null and w._hydrator.has_method("audit_subtree_for_temp_placeholders"):
			var na: Dictionary = w._hydrator.call("audit_subtree_for_temp_placeholders", n_node) as Dictionary
			npc_box_total += int(na.get("box_mesh_count", 0))
			npc_capsule_total += int(na.get("capsule_mesh_count", 0))
			npc_sphere_total += int(na.get("sphere_mesh_count", 0))
			npc_fallback_rigs += int(na.get("fallback_rig_count", 0))
			if not bool(na.get("clean", true)):
				npc_temp_fallback_count += 1
				for f_v: Variant in (na.get("findings", []) as Array):
					npc_findings.append("%s:%s" % [str(nd.get("id", "npc")), str(f_v)])

	var hero_bones: int = _hero_avatar_rig_v2.skeleton.get_bone_count() if (_hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2) and _hero_avatar_rig_v2.skeleton != null) else 0
	var hero_pivots: bool = _hero_avatar_rig_v2.verify_pivots_intact() if (_hero_avatar_rig_v2 != null and is_instance_valid(_hero_avatar_rig_v2)) else false
	var dup_npcs: int = get_duplicate_npc_count()
	var total_box: int = int(hero_audit.get("box_mesh_count", 0)) + npc_box_total
	var total_cap: int = int(hero_audit.get("capsule_mesh_count", 0)) + npc_capsule_total
	var total_sph: int = int(hero_audit.get("sphere_mesh_count", 0)) + npc_sphere_total
	var total_fb_rig: int = int(hero_audit.get("fallback_rig_count", 0)) + npc_fallback_rigs
	var hero_clean: bool = bool(hero_audit.get("clean", false))
	var strict_enabled: bool = bool(w._hydrator.call("is_production_strict_character_assets")) if (w != null and w._hydrator != null and w._hydrator.has_method("is_production_strict_character_assets")) else false

	return {
		"ok": hero_clean and npc_temp_fallback_count == 0 and total_box == 0 and total_cap == 0 and total_sph == 0 and total_fb_rig == 0 and dup_npcs == 0 and hero_bones >= 27 and hero_pivots,
		"production_strict_character_assets": strict_enabled,
		"hero_has_temp_fallback": not hero_clean,
		"hero_hydrated_from": _hero_hydrated_from,
		"hero_bone_count": hero_bones,
		"hero_pivots_intact": hero_pivots,
		"npc_count": npcs_v.size(),
		"npc_temp_fallback_count": npc_temp_fallback_count,
		"duplicate_npc_count": dup_npcs,
		"box_mesh_count": total_box,
		"capsule_mesh_count": total_cap,
		"sphere_mesh_count": total_sph,
		"fallback_rig_count": total_fb_rig,
		"hero_findings": (hero_audit.get("findings", []) as Array).duplicate(),
		"npc_findings": npc_findings,
		"hydrator_fallback_audit": w._hydrator.call("get_fallback_audit") as Dictionary if (w != null and w._hydrator != null and w._hydrator.has_method("get_fallback_audit")) else {},
	}


# ------------------------------------------------------------------------------
# Unified Service Lifecycle
# ------------------------------------------------------------------------------

func _on_configure(context: WorldContext) -> Error:
	_active_race_id = str(context.launch_config.get("selected_character_id", _active_race_id))
	_player_recipe = {
		"actorId": "player_hero",
		"raceId": _active_race_id,
		"revision": 1,
	}
	_wardrobe_slots = {
		"upper": "c3_ms_garment_suncrest_chancellor_surcoat",
		"cloak": "c2_ward_cloak_morningstar_heraldic_halfcape",
	}
	_active_weapon_id = "iron_longsword"
	_loaded_zones = {"hydro_mill": true}
	_tx_seq = 0
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"active_race_id": _active_race_id,
		"player_recipe": _player_recipe.duplicate(true),
		"wardrobe_slots": _wardrobe_slots.duplicate(true),
		"active_weapon_id": _active_weapon_id,
		"loaded_zones": _loaded_zones.duplicate(true),
		"tx_seq": _tx_seq,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_active_race_id = str(data.get("active_race_id", "race_morningstar_human"))
	_player_recipe = (data.get("player_recipe", {}) as Dictionary).duplicate(true)
	_wardrobe_slots = (data.get("wardrobe_slots", {}) as Dictionary).duplicate(true)
	_active_weapon_id = str(data.get("active_weapon_id", "iron_longsword"))
	_loaded_zones = (data.get("loaded_zones", {}) as Dictionary).duplicate(true)
	_tx_seq = int(data.get("tx_seq", 0))
	return OK


func _on_shutdown() -> void:
	cleanup_character_v2_runtime()

class_name SeedRpgProgressionV2
extends Node

## Deepened RPG Progression, Sub-Professions, Elemental Synergies, Wardrobe Stats,
## and Rank x Role + Naming-Gated Evolution Runtime (WP-V02-G).
##
## Features:
## - Main Class + Log-Horizon-style Sub-Professions (Blacksmith, Alchemist, Chef,
##   Scribe, Navigator, BeastTamer, Merchant) with independent XP, ranks, recipes,
##   and passive/active bonuses.
## - Active skill cooldowns, mana/stamina pools, and combo window chaining.
## - Elemental / Water / Fire spell synergies:
##     * wet + lightning -> electro_chain
##     * wet + frost -> shatter_freeze
##     * oil + fire -> ignition_blaze
##     * hot/fire + water (or quench) -> water_quench_steam
## - Equipment & wardrobe stat aggregation hooked into canonical garment/weapon IDs.
## - Orthogonal Rank (Fodder/Normal/Elite/Boss) x Role (Warrior/Tank/Mage/Ranger/
##   Assassin/Healer) + Commander overlay encounters & Naming-Gated Evolution hooks.
## - Optional untyped Rust SeedSubsystemHubNode sync + atomic F5/F9 persistence.

signal sub_profession_changed(sub_id: String, details: Dictionary)
signal canonical_profession_changed(profession_id: String, details: Dictionary)
signal canonical_profession_xp_awarded(profession_id: String, xp: int, rank: int)
signal skill_executed(result: Dictionary)
signal elemental_synergy_triggered(synergy_id: String, target_id: String, bonus_damage: int)
signal equipment_changed(slot: String, item_id: String, stats: Dictionary)
signal evolution_committed(entity_id: String, new_species: String, given_name: String)
signal npc_equipment_lifecycle_changed(npc_id: String, event_type: String, result: Dictionary)

const SCHEMA_VERSION: int = 2

# Decoupled BG3 x MMO Action-Economy, Multi-System Skill, and Pluggable Progression Contract (A3)
const CONTRACT_SCHEMA_VERSION: int = 1
const ACTION: String = "action"
const BONUS_ACTION: String = "bonus_action"
const REACTION: String = "reaction"
const MOVEMENT_M: String = "movement_m"
const CANONICAL_ACTION_SLOTS: Array[String] = [ACTION, BONUS_ACTION, REACTION, MOVEMENT_M]

const POOL_SPELL_SLOTS: String = "spell_slots"
const POOL_STAMINA: String = "stamina"
const POOL_MANA: String = "mana"
const POOL_QI: String = "qi"
const POOL_FOCUS: String = "focus"
const POOL_COOLDOWN_S: String = "cooldown_s"
const STANDARD_RESOURCE_POOLS: Array[String] = [
	POOL_SPELL_SLOTS, POOL_STAMINA, POOL_MANA, POOL_QI, POOL_FOCUS, POOL_COOLDOWN_S,
]

const SYSTEM_DND_SPELL: String = "dnd_spell"
const SYSTEM_MARTIAL_ART: String = "martial_art"
const SYSTEM_ELEMENTAL_ART: String = "elemental_art"
const SYSTEM_AURA_PASSIVE: String = "aura_passive"
const SYSTEM_PROFESSION_ART: String = "profession_art"
const SYSTEM_RACIAL_TRAIT: String = "racial_trait"
const CANONICAL_SKILL_SYSTEMS: Array[String] = [
	SYSTEM_DND_SPELL, SYSTEM_MARTIAL_ART, SYSTEM_ELEMENTAL_ART,
	SYSTEM_AURA_PASSIVE, SYSTEM_PROFESSION_ART, SYSTEM_RACIAL_TRAIT,
]

const STIMULUS_FIRE: String = "fire"
const STIMULUS_WATER: String = "water"
const STIMULUS_ICE: String = "ice"
const STIMULUS_LIGHTNING: String = "lightning"
const STIMULUS_POISON: String = "poison"
const STIMULUS_PHYSICAL: String = "physical"
const CANONICAL_CHEMISTRY_STIMULI: Array[String] = [
	STIMULUS_FIRE, STIMULUS_WATER, STIMULUS_ICE,
	STIMULUS_LIGHTNING, STIMULUS_POISON, STIMULUS_PHYSICAL,
]


## Abstract base adapter for pluggable XP, level, slot-unlock, and attribute progression rules.
class ProgressionProvider extends RefCounted:
	func get_provider_id() -> String:
		return "abstract_provider"

	func is_placeholder() -> bool:
		return false

	func evaluate_xp_award(_actor_state: Dictionary, _event_descriptor: Dictionary) -> Dictionary:
		return {"ok": false, "reason": "unimplemented_provider", "provider_id": get_provider_id()}

	func resolve_level_for_xp(_total_xp: float, _actor_state: Dictionary = {}) -> Dictionary:
		return {"ok": false, "reason": "unimplemented_provider", "provider_id": get_provider_id()}

	func resolve_unlocked_slots(_actor_state: Dictionary, _registered_skills: Dictionary = {}) -> Dictionary:
		return {"ok": false, "reason": "unimplemented_provider", "provider_id": get_provider_id()}

	func resolve_attribute_modifiers(_actor_state: Dictionary) -> Dictionary:
		return {"ok": true, "provider_id": get_provider_id(), "modifiers": {}}


## Default transparent pass-through provider while final BG3 x MMO XP/level numbers remain frozen.
class PassthroughProgressionProvider extends ProgressionProvider:
	func get_provider_id() -> String:
		return "passthrough_placeholder"

	func is_placeholder() -> bool:
		return true

	func evaluate_xp_award(actor_state: Dictionary, event_descriptor: Dictionary) -> Dictionary:
		var base_xp: float = maxf(0.0, float(event_descriptor.get("raw_xp", event_descriptor.get("xp", 0.0))))
		var current_xp: float = maxf(0.0, float(actor_state.get("total_xp", actor_state.get("xp", 0.0))))
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": true,
			"event_kind": str(event_descriptor.get("kind", "generic")),
			"raw_xp": base_xp,
			"awarded_xp": base_xp,
			"previous_total_xp": current_xp,
			"next_total_xp": current_xp + base_xp,
		}

	func resolve_level_for_xp(total_xp: float, actor_state: Dictionary = {}) -> Dictionary:
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": true,
			"total_xp": maxf(0.0, total_xp),
			"level": maxi(1, int(actor_state.get("level", 1))),
			"next_level_xp": null,
			"curve_locked": false,
		}

	func resolve_unlocked_slots(actor_state: Dictionary, registered_skills: Dictionary = {}) -> Dictionary:
		var all_skill_ids: Array[String] = []
		for sid_v: Variant in registered_skills.keys():
			all_skill_ids.append(str(sid_v))
		all_skill_ids.sort()
		var custom_caps: Dictionary = {}
		if actor_state.get("slot_capacities", null) is Dictionary:
			custom_caps = (actor_state["slot_capacities"] as Dictionary).duplicate(true)
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": true,
			"unlocked_skill_ids": all_skill_ids,
			"unbounded_slot_policy": true,
			"slot_capacities": custom_caps,
		}

	func resolve_attribute_modifiers(actor_state: Dictionary) -> Dictionary:
		var base_attrs: Dictionary = {}
		if actor_state.get("attributes", null) is Dictionary:
			base_attrs = (actor_state["attributes"] as Dictionary).duplicate(true)
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": true,
			"modifiers": base_attrs,
		}

const MAIN_CLASSES: Dictionary = {
	"cinder_warden": {
		"name_zh": "烬冠守望者", "base_hp": 160, "base_mana": 120, "base_stamina": 110,
		"base_atk": 22, "base_def": 14, "base_mag": 20,
	},
	"vanguard_knight": {
		"name_zh": "重盾先锋", "base_hp": 210, "base_mana": 70, "base_stamina": 135,
		"base_atk": 24, "base_def": 24, "base_mag": 10,
	},
	"arc_arcanist": {
		"name_zh": "秘法术士", "base_hp": 120, "base_mana": 185, "base_stamina": 90,
		"base_atk": 12, "base_def": 10, "base_mag": 32,
	},
	"wilds_strider": {
		"name_zh": "荒野游侠", "base_hp": 145, "base_mana": 105, "base_stamina": 145,
		"base_atk": 26, "base_def": 13, "base_mag": 16,
	},
}

const SUB_PROFESSIONS: Dictionary = {
	"Blacksmith": {
		"id": "Blacksmith", "rust_id": "blacksmith", "name_zh": "铁匠",
		"passive_bonus": {"atk": 5, "def": 4, "stamina": 10},
		"recipes": ["quenched_steel_edge", "copperanvil_warhammer", "reinforced_bucket"],
		"active_skill": "forge_temper_strike",
	},
	"Alchemist": {
		"id": "Alchemist", "rust_id": "alchemist", "name_zh": "炼金术师",
		"passive_bonus": {"mag": 6, "mana": 20, "elem_bonus_pct": 12},
		"recipes": ["healing_draught", "ember_oil_flask", "frost_resist_elixir"],
		"active_skill": "oil_flask_toss",
	},
	"Chef": {
		"id": "Chef", "rust_id": "chef", "name_zh": "大厨",
		"passive_bonus": {"hp": 25, "stamina": 20, "food_duration_pct": 35},
		"recipes": ["royal_venison_stew", "hearth_bread", "ember_spiced_broth"],
		"active_skill": "field_feast_aura",
	},
	"Scribe": {
		"id": "Scribe", "rust_id": "scribe", "name_zh": "抄写师",
		"passive_bonus": {"mag": 7, "mana": 25, "cd_reduction_pct": 10},
		"recipes": ["water_jet_scroll", "storm_arc_scroll", "warding_sigil"],
		"active_skill": "rune_overcharge",
	},
	"Navigator": {
		"id": "Navigator", "rust_id": "navigator", "name_zh": "航海领航员",
		"passive_bonus": {"stamina": 25, "def": 3, "move_speed_pct": 10},
		"recipes": ["sea_chart_folio", "brass_sextant", "storm_oilskin"],
		"active_skill": "tide_surge_step",
	},
	"BeastTamer": {
		"id": "BeastTamer", "rust_id": "beast_tamer", "name_zh": "驯兽师",
		"passive_bonus": {"hp": 15, "atk": 4, "naming_affinity": 1},
		"recipes": ["taming_whistle", "wolf_bond_jerky", "calming_incense"],
		"active_skill": "pack_flank_command",
	},
	"Merchant": {
		"id": "Merchant", "rust_id": "merchant", "name_zh": "行商",
		"passive_bonus": {"hp": 10, "stamina": 15, "trade_discount_pct": 12},
		"recipes": ["caravan_ledger", "weighted_coin_pouch", "customs_seal"],
		"active_skill": "coin_bribe_distract",
	},
}

# Canonical 21 professions reconciled with src/domain/professions/ProfessionCatalog.js
const CANONICAL_PROFESSIONS_21: Dictionary = {
	"alchemy": {
		"id": "alchemy", "rust_id": "alchemy", "name_zh": "炼金", "category": "craft",
		"sub_group": "Alchemist", "station_type": "alchemy_bench",
		"passive_bonus": {"mag": 4, "mana": 12, "elem_bonus_pct": 8},
		"recipes": ["healing_draught", "frost_resist_elixir", "ember_oil", "prof_alchemy_panacea"],
		"active_skill": "oil_flask_toss",
	},
	"baking": {
		"id": "baking", "rust_id": "baking", "name_zh": "烘焙", "category": "culinary",
		"sub_group": "Chef", "station_type": "cooking_hearth",
		"passive_bonus": {"hp": 12, "stamina": 12, "food_duration_pct": 15},
		"recipes": ["hearth_bread", "prof_baking_rye_loaf"],
		"active_skill": "field_feast_aura",
	},
	"brewing": {
		"id": "brewing", "rust_id": "brewing", "name_zh": "陈酿", "category": "culinary",
		"sub_group": "Chef", "station_type": "cooking_hearth",
		"passive_bonus": {"hp": 10, "stamina": 15, "cold_resist_add": 6},
		"recipes": ["warm_spiced_broth", "prof_brewing_harbor_ale"],
		"active_skill": "field_feast_aura",
	},
	"butchery": {
		"id": "butchery", "rust_id": "butchery", "name_zh": "屠宰", "category": "processing",
		"sub_group": "Chef", "station_type": "cooking_hearth",
		"passive_bonus": {"atk": 3, "hp": 10, "trophy_yield_pct": 10},
		"recipes": ["venison_stew", "prof_butchery_smoked_cuts"],
		"active_skill": "dawn_cleave",
	},
	"carpentry": {
		"id": "carpentry", "rust_id": "carpentry", "name_zh": "木工", "category": "craft",
		"sub_group": "Blacksmith", "station_type": "forge_anvil",
		"passive_bonus": {"def": 3, "stamina": 10, "build_discount_pct": 10},
		"recipes": ["reinforced_bucket", "quiver_arrows", "prof_carpentry_oak_crate"],
		"active_skill": "forge_temper_strike",
	},
	"cooking": {
		"id": "cooking", "rust_id": "cooking", "name_zh": "庖厨", "category": "culinary",
		"sub_group": "Chef", "station_type": "cooking_hearth",
		"passive_bonus": {"hp": 18, "stamina": 15, "food_duration_pct": 25},
		"recipes": ["hearth_bread", "venison_stew", "warm_spiced_broth", "prof_cooking_spiced_pottage"],
		"active_skill": "field_feast_aura",
	},
	"dyeing": {
		"id": "dyeing", "rust_id": "dyeing", "name_zh": "印染", "category": "textile",
		"sub_group": "Alchemist", "station_type": "alchemy_bench",
		"passive_bonus": {"mana": 12, "mag": 3, "dye_efficiency_pct": 15},
		"recipes": ["prof_dyeing_verdigris_vat"],
		"active_skill": "rune_overcharge",
	},
	"farming": {
		"id": "farming", "rust_id": "farming", "name_zh": "农艺", "category": "gathering",
		"sub_group": "Merchant", "station_type": "market_ledger",
		"passive_bonus": {"hp": 14, "stamina": 14, "harvest_yield_pct": 12},
		"recipes": ["prof_farming_seed_bundle"],
		"active_skill": "tide_surge_step",
	},
	"fishing": {
		"id": "fishing", "rust_id": "fishing", "name_zh": "垂钓", "category": "gathering",
		"sub_group": "Navigator", "station_type": "market_ledger",
		"passive_bonus": {"stamina": 16, "mana": 8, "catch_bonus_pct": 15},
		"recipes": ["prof_fishing_salted_catch"],
		"active_skill": "tide_surge_step",
	},
	"herbalism": {
		"id": "herbalism", "rust_id": "herbalism", "name_zh": "草药", "category": "gathering",
		"sub_group": "Alchemist", "station_type": "alchemy_bench",
		"passive_bonus": {"mana": 14, "hp": 8, "herb_yield_pct": 15},
		"recipes": ["prof_herbalism_dried_salve"],
		"active_skill": "oil_flask_toss",
	},
	"hunting": {
		"id": "hunting", "rust_id": "hunting", "name_zh": "狩猎", "category": "gathering",
		"sub_group": "BeastTamer", "station_type": "market_ledger",
		"passive_bonus": {"atk": 4, "stamina": 12, "trophy_drop_pct": 15},
		"recipes": ["prof_hunting_field_snare"],
		"active_skill": "pack_flank_command",
	},
	"masonry": {
		"id": "masonry", "rust_id": "masonry", "name_zh": "石工", "category": "craft",
		"sub_group": "Blacksmith", "station_type": "forge_anvil",
		"passive_bonus": {"def": 5, "hp": 12, "fortify_bonus_pct": 12},
		"recipes": ["prof_masonry_dressed_ashlar"],
		"active_skill": "forge_temper_strike",
	},
	"metallurgy": {
		"id": "metallurgy", "rust_id": "metallurgy", "name_zh": "冶炼", "category": "craft",
		"sub_group": "Blacksmith", "station_type": "forge_anvil",
		"passive_bonus": {"atk": 4, "def": 3, "smelt_yield_pct": 14},
		"recipes": ["quenched_steel_edge", "prof_metallurgy_refined_ingot"],
		"active_skill": "forge_temper_strike",
	},
	"milling": {
		"id": "milling", "rust_id": "milling", "name_zh": "磨面", "category": "processing",
		"sub_group": "Chef", "station_type": "cooking_hearth",
		"passive_bonus": {"stamina": 12, "hp": 8, "hydro_efficiency_pct": 12},
		"recipes": ["prof_milling_fine_flour"],
		"active_skill": "tide_surge_step",
	},
	"mining": {
		"id": "mining", "rust_id": "mining", "name_zh": "采矿", "category": "gathering",
		"sub_group": "Blacksmith", "station_type": "forge_anvil",
		"passive_bonus": {"stamina": 16, "def": 3, "ore_yield_pct": 15},
		"recipes": ["prof_mining_assay_pickhead"],
		"active_skill": "forge_temper_strike",
	},
	"music": {
		"id": "music", "rust_id": "music", "name_zh": "乐艺", "category": "arts",
		"sub_group": "Scribe", "station_type": "market_ledger",
		"passive_bonus": {"mana": 16, "mag": 4, "cd_reduction_pct": 8},
		"recipes": ["prof_music_lute_strings"],
		"active_skill": "rune_overcharge",
	},
	"salt_making": {
		"id": "salt_making", "rust_id": "salt_making", "name_zh": "晒盐", "category": "processing",
		"sub_group": "Navigator", "station_type": "cooking_hearth",
		"passive_bonus": {"hp": 10, "stamina": 10, "preservation_pct": 20},
		"recipes": ["prof_salt_making_sea_salt"],
		"active_skill": "tide_surge_step",
	},
	"smithing": {
		"id": "smithing", "rust_id": "smithing", "name_zh": "锻冶", "category": "craft",
		"sub_group": "Blacksmith", "station_type": "forge_anvil",
		"passive_bonus": {"atk": 5, "def": 4, "stamina": 10},
		"recipes": ["iron_blade", "quenched_steel_edge", "copper_lantern", "prof_smithing_riveted_buckler"],
		"active_skill": "forge_temper_strike",
	},
	"tailoring": {
		"id": "tailoring", "rust_id": "tailoring", "name_zh": "裁织", "category": "textile",
		"sub_group": "Merchant", "station_type": "market_ledger",
		"passive_bonus": {"def": 4, "mana": 10, "cold_resist_add": 10},
		"recipes": ["prof_tailoring_travel_cloak"],
		"active_skill": "coin_bribe_distract",
	},
	"tinkering": {
		"id": "tinkering", "rust_id": "tinkering", "name_zh": "制表", "category": "craft",
		"sub_group": "Scribe", "station_type": "forge_anvil",
		"passive_bonus": {"mag": 4, "stamina": 10, "trade_discount_pct": 8},
		"recipes": ["copper_lantern", "quiver_bolts", "prof_tinkering_brass_gearset"],
		"active_skill": "rune_overcharge",
	},
	"veterinary": {
		"id": "veterinary", "rust_id": "veterinary", "name_zh": "兽医", "category": "care",
		"sub_group": "BeastTamer", "station_type": "alchemy_bench",
		"passive_bonus": {"hp": 14, "mana": 10, "naming_affinity": 1},
		"recipes": ["prof_veterinary_packbeast_balm"],
		"active_skill": "pack_flank_command",
	},
}

const SUB_TO_CANONICAL_PROF: Dictionary = {
	"Blacksmith": "smithing",
	"Alchemist": "alchemy",
	"Chef": "cooking",
	"Scribe": "music",
	"Navigator": "fishing",
	"BeastTamer": "hunting",
	"Merchant": "tailoring",
}

const SKILLS: Dictionary = {
	"dawn_cleave": {
		"skill_id": "dawn_cleave", "name_zh": "晨曦顺劈", "element": "physical",
		"mana_cost": 0, "stamina_cost": 16, "cooldown_s": 1.2, "base_damage": 28,
		"rust_spell": "",
	},
	"water_jet": {
		"skill_id": "water_jet", "name_zh": "激流水柱", "element": "water",
		"mana_cost": 14, "stamina_cost": 6, "cooldown_s": 1.5, "base_damage": 22,
		"rust_spell": "water_jet",
	},
	"storm_arc": {
		"skill_id": "storm_arc", "name_zh": "雷霆弧击", "element": "lightning",
		"mana_cost": 20, "stamina_cost": 8, "cooldown_s": 2.4, "base_damage": 30,
		"rust_spell": "storm_arc",
	},
	"frost_lance": {
		"skill_id": "frost_lance", "name_zh": "寒霜冰枪", "element": "frost",
		"mana_cost": 18, "stamina_cost": 6, "cooldown_s": 2.0, "base_damage": 26,
		"rust_spell": "frost_lance",
	},
	"oil_flask_toss": {
		"skill_id": "oil_flask_toss", "name_zh": "抛掷火油瓶", "element": "oil",
		"mana_cost": 8, "stamina_cost": 10, "cooldown_s": 2.0, "base_damage": 10,
		"rust_spell": "",
	},
	"ember_flare": {
		"skill_id": "ember_flare", "name_zh": "余烬烈焰", "element": "fire",
		"mana_cost": 16, "stamina_cost": 8, "cooldown_s": 2.0, "base_damage": 29,
		"rust_spell": "ember_flare",
	},
	"steam_quench": {
		"skill_id": "steam_quench", "name_zh": "水淬爆蒸", "element": "quench",
		"mana_cost": 18, "stamina_cost": 10, "cooldown_s": 2.5, "base_damage": 27,
		"rust_spell": "steam_quench",
	},
}

const EQUIPMENT_CATALOG: Dictionary = {
	"c9_wpn_dawn_giltridge_longsword": {
		"item_id": "c9_wpn_dawn_giltridge_longsword", "slot": "main_hand",
		"name_zh": "晨曦金脊长剑", "atk": 16, "def": 2, "mag": 4, "hp": 0, "mana": 0, "stamina": 5,
	},
	"c2_wep_copperanvil_runic_warhammer": {
		"item_id": "c2_wep_copperanvil_runic_warhammer", "slot": "main_hand",
		"name_zh": "铜砧符文战锤", "atk": 22, "def": 4, "mag": 2, "hp": 10, "mana": 0, "stamina": 0,
	},
	"c3_ms_garment_suncrest_chancellor_surcoat": {
		"item_id": "c3_ms_garment_suncrest_chancellor_surcoat", "slot": "torso",
		"name_zh": "晨星纹章长袍", "atk": 0, "def": 8, "mag": 10, "hp": 15, "mana": 20, "stamina": 5,
	},
	"c2_ward_upper_copperanvil_riveted_forgecoat": {
		"item_id": "c2_ward_upper_copperanvil_riveted_forgecoat", "slot": "torso",
		"name_zh": "铜砧铆钉工匠外套", "atk": 3, "def": 14, "mag": 0, "hp": 25, "mana": 0, "stamina": 10,
	},
	"c3_ca_garment_runesmith_leather_apron_coat": {
		"item_id": "c3_ca_garment_runesmith_leather_apron_coat", "slot": "torso",
		"name_zh": "符文铁匠皮围裙大衣", "atk": 5, "def": 11, "mag": 4, "hp": 18, "mana": 8, "stamina": 12,
	},
	"c3_gh_garment_corsair_admiral_sea_coat": {
		"item_id": "c3_gh_garment_corsair_admiral_sea_coat", "slot": "torso",
		"name_zh": "灰港海商大衣", "atk": 2, "def": 9, "mag": 6, "hp": 12, "mana": 12, "stamina": 18,
	},
	"c2_ward_cloak_morningstar_heraldic_halfcape": {
		"item_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "slot": "cloak",
		"host_slot": "cloak_backpiece", "mount_slots": ["cape"], "layer": 4, "max_durability": 90,
		"name_zh": "晨星半披风", "atk": 1, "def": 5, "mag": 4, "hp": 10, "mana": 10, "stamina": 8,
	},
	"steppe_deel_inner": {
		"item_id": "steppe_deel_inner", "slot": "under_top",
		"host_slot": "upper_outfit", "mount_slots": ["under_top"], "layer": 1, "max_durability": 85,
		"name_zh": "草原贴身衬衣", "atk": 0, "def": 4, "mag": 2, "hp": 10, "mana": 5, "stamina": 10,
	},
	"steppe_deel_outer": {
		"item_id": "steppe_deel_outer", "slot": "torso",
		"host_slot": "upper_outfit", "mount_slots": ["outer_top"], "layer": 2, "max_durability": 100,
		"name_zh": "金帐斜襟游牧长袍", "atk": 2, "def": 10, "mag": 4, "hp": 18, "mana": 8, "stamina": 14,
	},
	"steppe_falconer_vest": {
		"item_id": "steppe_falconer_vest", "slot": "armor_chest",
		"host_slot": "upper_outfit", "mount_slots": ["armor_chest"], "layer": 3, "max_durability": 120,
		"name_zh": "猎鹰札甲游骑马甲", "atk": 4, "def": 14, "mag": 2, "hp": 22, "mana": 4, "stamina": 12,
	},
	"steppe_fur_felt_hat": {
		"item_id": "steppe_fur_felt_hat", "slot": "head",
		"host_slot": "headwear_hat", "mount_slots": ["hat"], "layer": 2, "max_durability": 75,
		"name_zh": "狐毛边草原毡帽", "atk": 0, "def": 4, "mag": 3, "hp": 8, "mana": 6, "stamina": 6,
	},
	"steppe_iron_helm": {
		"item_id": "steppe_iron_helm", "slot": "helmet",
		"host_slot": "headwear_hat", "mount_slots": ["helmet"], "layer": 3, "max_durability": 130,
		"name_zh": "草原铁盔", "atk": 0, "def": 11, "mag": 0, "hp": 16, "mana": 0, "stamina": 2,
	},
	"steppe_deel_boots": {
		"item_id": "steppe_deel_boots", "slot": "feet",
		"host_slot": "footwear_shoes", "mount_slots": ["foot.L", "foot.R"], "layer": 2, "max_durability": 95,
		"name_zh": "翘尖草原骑马靴", "atk": 1, "def": 5, "mag": 0, "hp": 8, "mana": 0, "stamina": 14,
	},
	"steppe_falconer_halfcape": {
		"item_id": "steppe_falconer_halfcape", "slot": "cloak",
		"host_slot": "cloak_backpiece", "mount_slots": ["cape"], "layer": 4, "max_durability": 85,
		"name_zh": "狼毛领半幅风斗篷", "atk": 1, "def": 6, "mag": 3, "hp": 12, "mana": 6, "stamina": 12,
	},
	"steppe_falconer_gauntlet_b": {
		"item_id": "steppe_falconer_gauntlet_b", "slot": "gloves",
		"host_slot": "gloves", "mount_slots": ["glove.L", "glove.R"], "layer": 2, "max_durability": 90,
		"name_zh": "猎鹰驯雕皮护手", "atk": 4, "def": 6, "mag": 0, "hp": 6, "mana": 0, "stamina": 8,
	},
	"steppe_riding_trousers": {
		"item_id": "steppe_riding_trousers", "slot": "legs",
		"host_slot": "lower_outfit", "mount_slots": ["outer_bottom"], "layer": 2, "max_durability": 95,
		"name_zh": "草原刺绣骑马裤", "atk": 0, "def": 6, "mag": 0, "hp": 12, "mana": 0, "stamina": 10,
	},
	"c2_ward_hat_morningstar_plumed_beret": {
		"item_id": "c2_ward_hat_morningstar_plumed_beret", "slot": "head",
		"host_slot": "headwear_hat", "mount_slots": ["hat"], "layer": 2, "max_durability": 70,
		"name_zh": "晨星羽饰贝雷帽", "atk": 0, "def": 3, "mag": 5, "hp": 6, "mana": 10, "stamina": 4,
	},
	"c7_wzone_trade_silk_collar_coat": {
		"item_id": "c7_wzone_trade_silk_collar_coat", "slot": "torso",
		"host_slot": "upper_outfit", "mount_slots": ["outer_top"], "layer": 2, "max_durability": 90,
		"name_zh": "灰港丝领商袍", "atk": 1, "def": 8, "mag": 7, "hp": 14, "mana": 14, "stamina": 10,
	},
	"c2_ward_cloak_greyharbor_storm_oilskin_cape": {
		"item_id": "c2_ward_cloak_greyharbor_storm_oilskin_cape", "slot": "cloak",
		"host_slot": "cloak_backpiece", "mount_slots": ["cape"], "layer": 4, "max_durability": 100,
		"name_zh": "灰港防雨油布披风", "atk": 0, "def": 7, "mag": 2, "hp": 12, "mana": 4, "stamina": 14,
	},
	"c7_wzone_forge_oxhide_apron": {
		"item_id": "c7_wzone_forge_oxhide_apron", "slot": "waist",
		"host_slot": "waist_ornament", "mount_slots": ["apron"], "layer": 3, "max_durability": 110,
		"name_zh": "锻炉牛皮围裙", "atk": 2, "def": 9, "mag": 0, "hp": 14, "mana": 0, "stamina": 8,
	},
}

const VALID_RANKS: Array[String] = ["Fodder", "Normal", "Elite", "Boss"]
const VALID_ROLES: Array[String] = ["Warrior", "Tank", "Mage", "Ranger", "Assassin", "Healer"]

const RANK_MULTIPLIERS: Dictionary = {
	"Fodder": {"hp": 0.55, "atk": 0.65, "def": 0.60, "xp": 15},
	"Normal": {"hp": 1.00, "atk": 1.00, "def": 1.00, "xp": 40},
	"Elite": {"hp": 2.20, "atk": 1.55, "def": 1.45, "xp": 120},
	"Boss": {"hp": 5.50, "atk": 2.30, "def": 2.00, "xp": 420},
}

const ROLE_WEIGHTS: Dictionary = {
	"Warrior": {"hp": 1.10, "atk": 1.20, "def": 1.05, "tactic": "engage_frontline"},
	"Tank": {"hp": 1.55, "atk": 0.85, "def": 1.50, "tactic": "guard_allies"},
	"Mage": {"hp": 0.80, "atk": 1.40, "def": 0.75, "tactic": "elemental_barrage"},
	"Ranger": {"hp": 0.90, "atk": 1.25, "def": 0.85, "tactic": "kite_high_ground"},
	"Assassin": {"hp": 0.85, "atk": 1.45, "def": 0.80, "tactic": "flank_backline"},
	"Healer": {"hp": 0.95, "atk": 0.75, "def": 0.95, "tactic": "sustain_squad"},
}

const EVOLUTION_EDGES: Dictionary = {
	"grey_wolf->ashmane_direwolf": {
		"from_species": "grey_wolf", "to_species": "ashmane_direwolf",
		"min_level": 5, "min_kills": 3, "requires_naming": true,
		"promoted_rank": "Elite", "promoted_role": "Assassin",
	},
	"goblin_scavenger->goblin_captain": {
		"from_species": "goblin_scavenger", "to_species": "goblin_captain",
		"min_level": 6, "min_kills": 5, "requires_naming": true,
		"promoted_rank": "Elite", "promoted_role": "Warrior",
	},
	"steam_slag_golem->cinder_colossus": {
		"from_species": "steam_slag_golem", "to_species": "cinder_colossus",
		"min_level": 10, "min_kills": 8, "requires_naming": true,
		"promoted_rank": "Boss", "promoted_role": "Tank",
	},
}

var _subsystem_hub: Node = null
var _npc_appearance_presenter: NpcAppearancePresenter = null
var _npc_ecology_runtime: Node = null
var _main_class: String = "cinder_warden"
var _sub_profession: String = "Blacksmith"
var _sub_prof_xp: Dictionary = {}
var _sub_prof_rank: Dictionary = {}
var _active_profession_21: String = "smithing"
var _prof21_xp: Dictionary = {}
var _prof21_rank: Dictionary = {}
var _equipped: Dictionary = {}
var _cooldowns_s: Dictionary = {}
var _encounters: Dictionary = {} # unit_id -> Dictionary
var _authorized_namers: Dictionary = {"player_hero": true, "npc_guild_master_aldric": true}
var _evolution_log: Array[Dictionary] = []
var _npc_equipment_history: Array[Dictionary] = []
var _npc_durability_overrides: Dictionary = {} # npc_id -> { item_instance_id -> dur dict }

var _hp: int = 160
var _mana: int = 120
var _stamina: int = 110
var _last_skill_id: String = ""
var _combo_window_s: float = 0.0
var _combo_count: int = 0
var _initialized: bool = false

# Decoupled BG3 x MMO progression contract state (open multi-system skills + pluggable provider)
var _progression_provider: Object = null
var _contract_systems: Dictionary = {}
var _contract_stimuli: Dictionary = {}
var _contract_skills_by_id: Dictionary = {}
var _contract_ready: bool = false


func _ready() -> void:
	if not _initialized:
		initialize(null)


func initialize(subsystem_hub: Node = null) -> void:
	_subsystem_hub = subsystem_hub
	if _initialized:
		return
	_initialized = true
	_reset_defaults()


func bind_subsystem_hub(subsystem_hub: Node) -> void:
	_subsystem_hub = subsystem_hub
	if _npc_appearance_presenter != null and _subsystem_hub != null:
		_npc_appearance_presenter.bind_subsystem_hub(_subsystem_hub, false)


func bind_npc_appearance_presenter(presenter: NpcAppearancePresenter) -> void:
	_npc_appearance_presenter = presenter
	if _npc_appearance_presenter != null and _subsystem_hub != null and _npc_appearance_presenter.get_subsystem_hub() == null:
		_npc_appearance_presenter.bind_subsystem_hub(_subsystem_hub, false)


func bind_npc_ecology_runtime(ecology_runtime: Node) -> void:
	_npc_ecology_runtime = ecology_runtime
	if _npc_ecology_runtime != null and is_instance_valid(_npc_ecology_runtime) and _npc_ecology_runtime.has_method("get_appearance_presenter"):
		var pres_raw: Variant = _npc_ecology_runtime.call("get_appearance_presenter")
		if pres_raw is NpcAppearancePresenter:
			bind_npc_appearance_presenter(pres_raw as NpcAppearancePresenter)


func get_npc_appearance_presenter() -> NpcAppearancePresenter:
	if _npc_appearance_presenter != null:
		return _npc_appearance_presenter
	if _npc_ecology_runtime != null and is_instance_valid(_npc_ecology_runtime) and _npc_ecology_runtime.has_method("get_appearance_presenter"):
		var pres_raw: Variant = _npc_ecology_runtime.call("get_appearance_presenter")
		if pres_raw is NpcAppearancePresenter:
			_npc_appearance_presenter = pres_raw as NpcAppearancePresenter
			return _npc_appearance_presenter
	return null


func _reset_defaults() -> void:
	_main_class = "cinder_warden"
	_sub_profession = "Blacksmith"
	_active_profession_21 = "smithing"
	_sub_prof_xp.clear()
	_sub_prof_rank.clear()
	for sp in SUB_PROFESSIONS.keys():
		_sub_prof_xp[sp] = 0
		_sub_prof_rank[sp] = 1
	_prof21_xp.clear()
	_prof21_rank.clear()
	for cp in CANONICAL_PROFESSIONS_21.keys():
		_prof21_xp[cp] = 0
		_prof21_rank[cp] = 1
	_equipped = {
		"main_hand": "c9_wpn_dawn_giltridge_longsword",
		"torso": "c3_ms_garment_suncrest_chancellor_surcoat",
		"cloak": "c2_ward_cloak_morningstar_heraldic_halfcape",
	}
	_cooldowns_s.clear()
	_evolution_log.clear()
	_npc_equipment_history.clear()
	_npc_durability_overrides.clear()
	var stats: Dictionary = compute_hero_stats()
	_hp = int(stats["max_hp"])
	_mana = int(stats["max_mana"])
	_stamina = int(stats["max_stamina"])
	_last_skill_id = ""
	_combo_window_s = 0.0
	_combo_count = 0

	# Seed canonical wilds & frontier encounters across Rank x Role + Commander
	_encounters.clear()
	register_encounter_unit("goblin_scavenger_01", "goblin_scavenger", "Fodder", "Assassin", false, 2, 0)
	register_encounter_unit("goblin_shaman_01", "goblin_scavenger", "Normal", "Mage", false, 4, 2)
	register_encounter_unit("goblin_chief_01", "goblin_captain", "Elite", "Warrior", true, 7, 6)
	register_encounter_unit("companion_wolf_01", "grey_wolf", "Normal", "Assassin", false, 6, 4)
	register_encounter_unit("frontier_golem_01", "steam_slag_golem", "Elite", "Tank", false, 9, 5)
	register_encounter_unit("redsand_frilldrake_boss", "redsand_frilldrake", "Boss", "Tank", true, 14, 12)


func step_rpg(dt_s: float) -> void:
	if not _initialized:
		initialize(_subsystem_hub)
	var safe_dt: float = clampf(dt_s, 0.0, 5.0)
	for sk in _cooldowns_s.keys():
		_cooldowns_s[sk] = maxf(0.0, float(_cooldowns_s[sk]) - safe_dt)
	if _combo_window_s > 0.0:
		_combo_window_s = maxf(0.0, _combo_window_s - safe_dt)
		if _combo_window_s <= 0.0:
			_combo_count = 0
	var stats: Dictionary = compute_hero_stats()
	_mana = mini(int(stats["max_mana"]), _mana + int(round(safe_dt * 6.0)))
	_stamina = mini(int(stats["max_stamina"]), _stamina + int(round(safe_dt * 10.0)))


func set_main_class(class_id: String) -> Dictionary:
	if not MAIN_CLASSES.has(class_id):
		return {"ok": false, "reason": "unknown_main_class"}
	_main_class = class_id
	var stats: Dictionary = compute_hero_stats()
	_hp = mini(_hp, int(stats["max_hp"]))
	_mana = mini(_mana, int(stats["max_mana"]))
	_stamina = mini(_stamina, int(stats["max_stamina"]))
	return {"ok": true, "main_class": _main_class, "stats": stats}


func select_sub_profession(sub_id: String) -> Dictionary:
	var norm_lower: String = sub_id.strip_edges().to_lower()
	if CANONICAL_PROFESSIONS_21.has(norm_lower) and not SUB_PROFESSIONS.has(sub_id):
		return select_profession(norm_lower)
	if not SUB_PROFESSIONS.has(sub_id):
		return {"ok": false, "reason": "unknown_sub_profession"}
	_sub_profession = sub_id
	var linked_cp: String = str(SUB_TO_CANONICAL_PROF.get(sub_id, _active_profession_21))
	if CANONICAL_PROFESSIONS_21.has(linked_cp):
		_active_profession_21 = linked_cp
	var spec: Dictionary = SUB_PROFESSIONS[sub_id]
	if _subsystem_hub != null and _subsystem_hub.has_method("select_sub_profession"):
		_subsystem_hub.call("select_sub_profession", str(spec["rust_id"]))
	var details: Dictionary = {
		"ok": true,
		"sub_profession": sub_id,
		"canonical_profession": _active_profession_21,
		"name_zh": str(spec["name_zh"]),
		"rank": int(_sub_prof_rank.get(sub_id, 1)),
		"xp": int(_sub_prof_xp.get(sub_id, 0)),
		"recipes": (spec["recipes"] as Array).duplicate(),
		"active_skill": str(spec["active_skill"]),
		"stats": compute_hero_stats(),
	}
	sub_profession_changed.emit(sub_id, details)
	return details


func select_profession(profession_id: String) -> Dictionary:
	var norm_id: String = profession_id.strip_edges().to_lower()
	if norm_id == "blacksmithing" or norm_id == "blacksmith":
		norm_id = "smithing"
	elif norm_id == "alchemist":
		norm_id = "alchemy"
	elif norm_id == "chef":
		norm_id = "cooking"
	elif norm_id == "merchant" or norm_id == "mercantile":
		norm_id = "tailoring"
	if not CANONICAL_PROFESSIONS_21.has(norm_id):
		return {"ok": false, "reason": "unknown_profession", "profession_id": profession_id}
	_active_profession_21 = norm_id
	var spec: Dictionary = CANONICAL_PROFESSIONS_21[norm_id] as Dictionary
	var sub_group: String = str(spec.get("sub_group", "Blacksmith"))
	if SUB_PROFESSIONS.has(sub_group):
		_sub_profession = sub_group
	if _subsystem_hub != null and _subsystem_hub.has_method("select_sub_profession"):
		var rust_key: String = str((SUB_PROFESSIONS.get(_sub_profession, {}) as Dictionary).get("rust_id", norm_id))
		_subsystem_hub.call("select_sub_profession", rust_key)
	var details: Dictionary = {
		"ok": true,
		"profession_id": norm_id,
		"sub_profession": _sub_profession,
		"name_zh": str(spec["name_zh"]),
		"category": str(spec["category"]),
		"station_type": str(spec["station_type"]),
		"rank": int(_prof21_rank.get(norm_id, 1)),
		"xp": int(_prof21_xp.get(norm_id, 0)),
		"recipes": (spec["recipes"] as Array).duplicate(),
		"active_skill": str(spec["active_skill"]),
		"stats": compute_hero_stats(),
	}
	canonical_profession_changed.emit(norm_id, details)
	sub_profession_changed.emit(_sub_profession, details)
	return details


func award_sub_profession_xp(delta_xp: int) -> Dictionary:
	if delta_xp <= 0:
		return {"ok": false, "reason": "non_positive_xp"}
	var cur_xp: int = int(_sub_prof_xp.get(_sub_profession, 0)) + delta_xp
	_sub_prof_xp[_sub_profession] = cur_xp
	var new_rank: int = 1 + int(cur_xp / 100)
	_sub_prof_rank[_sub_profession] = new_rank
	if CANONICAL_PROFESSIONS_21.has(_active_profession_21):
		var cp_xp: int = int(_prof21_xp.get(_active_profession_21, 0)) + delta_xp
		_prof21_xp[_active_profession_21] = cp_xp
		_prof21_rank[_active_profession_21] = 1 + int(cp_xp / 100)
		canonical_profession_xp_awarded.emit(_active_profession_21, cp_xp, int(_prof21_rank[_active_profession_21]))
	if _subsystem_hub != null and _subsystem_hub.has_method("award_sub_profession_xp"):
		_subsystem_hub.call("award_sub_profession_xp", delta_xp)
	return {
		"ok": true,
		"sub_profession": _sub_profession,
		"canonical_profession": _active_profession_21,
		"xp": cur_xp,
		"rank": new_rank,
	}


func award_profession_xp(profession_id: String, delta_xp: int) -> Dictionary:
	if delta_xp <= 0:
		return {"ok": false, "reason": "non_positive_xp"}
	var norm_id: String = profession_id.strip_edges().to_lower()
	if norm_id == "blacksmithing" or norm_id == "blacksmith":
		norm_id = "smithing"
	elif norm_id == "alchemist":
		norm_id = "alchemy"
	elif norm_id == "chef":
		norm_id = "cooking"
	if not CANONICAL_PROFESSIONS_21.has(norm_id):
		return {"ok": false, "reason": "unknown_profession", "profession_id": profession_id}
	var next_xp: int = int(_prof21_xp.get(norm_id, 0)) + delta_xp
	var next_rank: int = 1 + int(next_xp / 100)
	_prof21_xp[norm_id] = next_xp
	_prof21_rank[norm_id] = next_rank
	var sub_group: String = str((CANONICAL_PROFESSIONS_21[norm_id] as Dictionary).get("sub_group", _sub_profession))
	if SUB_PROFESSIONS.has(sub_group):
		var sg_xp: int = int(_sub_prof_xp.get(sub_group, 0)) + delta_xp
		_sub_prof_xp[sub_group] = sg_xp
		_sub_prof_rank[sub_group] = 1 + int(sg_xp / 100)
	if _subsystem_hub != null and _subsystem_hub.has_method("award_sub_profession_xp"):
		_subsystem_hub.call("award_sub_profession_xp", delta_xp)
	canonical_profession_xp_awarded.emit(norm_id, next_xp, next_rank)
	return {
		"ok": true,
		"profession_id": norm_id,
		"name_zh": str((CANONICAL_PROFESSIONS_21[norm_id] as Dictionary)["name_zh"]),
		"xp": next_xp,
		"rank": next_rank,
	}


func get_canonical_profession_catalog() -> Dictionary:
	return CANONICAL_PROFESSIONS_21.duplicate(true)


func get_all_profession_states() -> Dictionary:
	var out: Dictionary = {}
	var keys: Array = CANONICAL_PROFESSIONS_21.keys()
	keys.sort()
	for k: Variant in keys:
		var pid: String = str(k)
		var spec: Dictionary = CANONICAL_PROFESSIONS_21[pid] as Dictionary
		out[pid] = {
			"id": pid,
			"name_zh": str(spec["name_zh"]),
			"category": str(spec["category"]),
			"station_type": str(spec["station_type"]),
			"sub_group": str(spec["sub_group"]),
			"xp": int(_prof21_xp.get(pid, 0)),
			"rank": int(_prof21_rank.get(pid, 1)),
			"active": pid == _active_profession_21,
		}
	return out


func get_profession_receipt_rows() -> Array[Dictionary]:
	var rows: Array[Dictionary] = []
	var states: Dictionary = get_all_profession_states()
	var keys: Array = states.keys()
	keys.sort()
	for k: Variant in keys:
		var st: Dictionary = states[str(k)] as Dictionary
		rows.append({
			"id": str(st["id"]),
			"name_zh": str(st["name_zh"]),
			"tier": int(st["rank"]),
			"xp": int(st["xp"]),
			"active": bool(st["active"]),
			"station_type": str(st["station_type"]),
			"audience_scope": "public",
		})
	return rows


func equip_item(item_id: String) -> Dictionary:
	if not EQUIPMENT_CATALOG.has(item_id):
		return {"ok": false, "reason": "unknown_equipment_item"}
	var item: Dictionary = EQUIPMENT_CATALOG[item_id]
	var slot: String = str(item["slot"])
	_equipped[slot] = item_id
	var stats: Dictionary = compute_hero_stats()
	if _subsystem_hub != null and _subsystem_hub.has_method("equip_item"):
		_subsystem_hub.call("equip_item", slot, item_id)
	equipment_changed.emit(slot, item_id, stats)
	return {"ok": true, "slot": slot, "item_id": item_id, "stats": stats}


# ============================================================================
# Authoritative NPC Equipment Progression Lifecycle (WP-AC28)
# Events: purchase, gift, unequip, replace, break
# ============================================================================

func process_npc_shop_purchase(
	npc_id: String,
	item_id: String,
	price_gold: int = 0,
	extra: Dictionary = {}
) -> Dictionary:
	var payload: Dictionary = _build_npc_item_payload(item_id, extra)
	payload["price_gold"] = maxi(0, price_gold)
	return _dispatch_npc_equipment_event(npc_id, "purchase", payload)


func gift_item_to_npc(
	npc_id: String,
	item_id: String,
	giver_id: String = "player_hero",
	extra: Dictionary = {}
) -> Dictionary:
	var payload: Dictionary = _build_npc_item_payload(item_id, extra)
	payload["giver_id"] = giver_id.strip_edges() if not giver_id.strip_edges().is_empty() else "player_hero"
	return _dispatch_npc_equipment_event(npc_id, "gift", payload)


func unequip_npc_item(
	npc_id: String,
	target: Dictionary = {}
) -> Dictionary:
	return _dispatch_npc_equipment_event(npc_id, "unequip", target.duplicate(true))


func replace_npc_item(
	npc_id: String,
	new_item_id: String,
	extra: Dictionary = {}
) -> Dictionary:
	var payload: Dictionary = _build_npc_item_payload(new_item_id, extra)
	payload["new_garment_id"] = new_item_id.strip_edges()
	return _dispatch_npc_equipment_event(npc_id, "replace", payload)


func apply_npc_equipment_wear(
	npc_id: String,
	target: Dictionary,
	durability_damage: int,
	extra: Dictionary = {}
) -> Dictionary:
	var dmg: int = maxi(0, durability_damage)
	var presenter: NpcAppearancePresenter = get_npc_appearance_presenter()
	if presenter == null:
		return {"ok": false, "reason": "no_npc_appearance_presenter", "npc_id": npc_id}
	var summary: Dictionary = presenter.get_npc_loadout_summary(npc_id)
	if not bool(summary.get("ok", false)):
		return {"ok": false, "reason": "unknown_npc", "npc_id": npc_id}

	var dur_table: Dictionary = summary.get("item_durability", {}) as Dictionary
	var target_inst: String = _resolve_npc_durability_instance(dur_table, target)
	if target_inst.is_empty():
		return {"ok": false, "reason": "target_item_not_found", "npc_id": npc_id}

	var npc_dur_map: Dictionary = _npc_durability_overrides.get(npc_id, {}) as Dictionary
	var entry: Dictionary = (dur_table.get(target_inst, {}) as Dictionary).duplicate(true)
	if npc_dur_map.has(target_inst):
		entry = (npc_dur_map[target_inst] as Dictionary).duplicate(true)
	var cur_dur: int = int(entry.get("current", 100))
	var next_dur: int = maxi(0, cur_dur - dmg)
	entry["current"] = next_dur
	entry["broken"] = next_dur <= 0
	npc_dur_map[target_inst] = entry
	_npc_durability_overrides[npc_id] = npc_dur_map

	var pres_actor: Dictionary = presenter.get_npc_presentation(npc_id)
	var pres_dur: Dictionary = pres_actor.get("item_durability", {}) as Dictionary
	if pres_dur.has(target_inst):
		(pres_dur[target_inst] as Dictionary)["current"] = next_dur

	if next_dur <= 0:
		var break_target: Dictionary = target.duplicate(true)
		break_target["item_instance_id"] = target_inst
		return break_npc_equipment(
			npc_id,
			break_target,
			str(extra.get("reason", "durability_depleted")),
			extra
		)

	return {
		"ok": true,
		"npc_id": npc_id,
		"item_instance_id": target_inst,
		"durability_remaining": next_dur,
		"broken": false,
	}


func break_npc_equipment(
	npc_id: String,
	target: Dictionary = {},
	reason: String = "durability_depleted",
	extra: Dictionary = {}
) -> Dictionary:
	var payload: Dictionary = target.duplicate(true)
	for k: Variant in extra.keys():
		if not payload.has(k):
			payload[k] = extra[k]
	payload["reason"] = reason
	return _dispatch_npc_equipment_event(npc_id, "break", payload)


func get_npc_equipment_history(npc_id: String = "") -> Array[Dictionary]:
	var clean: String = npc_id.strip_edges()
	if clean.is_empty():
		return _npc_equipment_history.duplicate(true)
	var filtered: Array[Dictionary] = []
	for rec: Dictionary in _npc_equipment_history:
		if str(rec.get("npc_id", "")) == clean:
			filtered.append(rec.duplicate(true))
	return filtered


func get_npc_durability_state(npc_id: String) -> Dictionary:
	var out: Dictionary = {}
	var presenter: NpcAppearancePresenter = get_npc_appearance_presenter()
	if presenter != null:
		var summary: Dictionary = presenter.get_npc_loadout_summary(npc_id)
		if bool(summary.get("ok", false)):
			out = (summary.get("item_durability", {}) as Dictionary).duplicate(true)
	if _npc_durability_overrides.has(npc_id):
		var ovr: Dictionary = _npc_durability_overrides[npc_id] as Dictionary
		for k: Variant in ovr.keys():
			out[str(k)] = (ovr[k] as Dictionary).duplicate(true)
	return out


func _build_npc_item_payload(item_id: String, extra: Dictionary) -> Dictionary:
	var payload: Dictionary = extra.duplicate(true)
	var clean_id: String = item_id.strip_edges()
	payload["garment_id"] = clean_id
	payload["item_id"] = clean_id
	if EQUIPMENT_CATALOG.has(clean_id):
		var cat: Dictionary = EQUIPMENT_CATALOG[clean_id] as Dictionary
		if not payload.has("slot") and cat.has("slot"):
			payload["slot"] = str(cat["slot"])
		if not payload.has("host_slot") and cat.has("host_slot"):
			payload["host_slot"] = str(cat["host_slot"])
		if not payload.has("mount_slots") and cat.has("mount_slots"):
			payload["mount_slots"] = (cat["mount_slots"] as Array).duplicate()
		if not payload.has("layer") and cat.has("layer"):
			payload["layer"] = int(cat["layer"])
		if not payload.has("max_durability") and cat.has("max_durability"):
			payload["max_durability"] = int(cat["max_durability"])
	return payload


func _resolve_npc_durability_instance(dur_table: Dictionary, target: Dictionary) -> String:
	var req_inst: String = str(target.get("item_instance_id", "")).strip_edges()
	if not req_inst.is_empty() and dur_table.has(req_inst):
		return req_inst
	var req_gid: String = str(target.get("garment_id", target.get("item_id", ""))).strip_edges()
	if not req_gid.is_empty():
		for inst_k: Variant in dur_table.keys():
			var d: Dictionary = dur_table[inst_k] as Dictionary
			if str(d.get("garment_id", "")) == req_gid and int(d.get("current", 0)) > 0:
				return str(inst_k)
	var req_slot: String = str(target.get("host_slot", target.get("weapon_slot", target.get("slot", "")))).strip_edges()
	if not req_slot.is_empty():
		for inst_k: Variant in dur_table.keys():
			var d: Dictionary = dur_table[inst_k] as Dictionary
			if str(d.get("host_slot", "")) == req_slot and int(d.get("current", 0)) > 0:
				return str(inst_k)
	return ""


func _dispatch_npc_equipment_event(
	npc_id: String,
	event_type: String,
	payload: Dictionary
) -> Dictionary:
	var res: Dictionary = {}
	if _npc_ecology_runtime != null and is_instance_valid(_npc_ecology_runtime) and _npc_ecology_runtime.has_method("on_npc_equipment_event"):
		var raw: Variant = _npc_ecology_runtime.call("on_npc_equipment_event", npc_id, event_type, payload)
		if raw is Dictionary:
			res = raw as Dictionary
	else:
		var presenter: NpcAppearancePresenter = get_npc_appearance_presenter()
		if presenter == null:
			return {
				"ok": false,
				"reason": "no_npc_appearance_presenter",
				"npc_id": npc_id,
				"event_type": event_type,
			}
		res = presenter.on_npc_equipment_event(npc_id, event_type, payload)

	if bool(res.get("ok", false)):
		var hist_entry: Dictionary = {
			"npc_id": npc_id,
			"event_type": event_type,
			"item_id": str(res.get("garment_id", res.get("new_garment_id", res.get("broken_garment_id", res.get("unequipped_garment_id", res.get("item_id", "")))))),
			"item_instance_id": str(res.get("item_instance_id", res.get("new_item_instance_id", res.get("broken_instance_id", res.get("unequipped_instance_id", ""))))),
			"hub_loadout_revision": int(res.get("hub_loadout_revision", 0)),
		}
		_npc_equipment_history.append(hist_entry)
		if event_type == "break":
			var broken_inst: String = str(res.get("broken_instance_id", ""))
			if not broken_inst.is_empty():
				var npc_dur_map: Dictionary = _npc_durability_overrides.get(npc_id, {}) as Dictionary
				npc_dur_map[broken_inst] = {
					"current": 0,
					"max": 100,
					"garment_id": str(res.get("broken_garment_id", "")),
					"host_slot": str(res.get("host_slot", "")),
					"broken": true,
				}
				_npc_durability_overrides[npc_id] = npc_dur_map
		npc_equipment_lifecycle_changed.emit(npc_id, event_type, res)

	return res


func compute_hero_stats() -> Dictionary:
	var cls: Dictionary = MAIN_CLASSES.get(_main_class, MAIN_CLASSES["cinder_warden"])
	var max_hp: int = int(cls["base_hp"])
	var max_mana: int = int(cls["base_mana"])
	var max_stamina: int = int(cls["base_stamina"])
	var atk: int = int(cls["base_atk"])
	var def_val: int = int(cls["base_def"])
	var mag: int = int(cls["base_mag"])

	var sp: Dictionary = SUB_PROFESSIONS.get(_sub_profession, {})
	var sp_bonus: Dictionary = sp.get("passive_bonus", {}) as Dictionary
	var sp_rank: int = int(_sub_prof_rank.get(_sub_profession, 1))
	max_hp += int(sp_bonus.get("hp", 0)) + (sp_rank - 1) * 4
	max_mana += int(sp_bonus.get("mana", 0)) + (sp_rank - 1) * 4
	max_stamina += int(sp_bonus.get("stamina", 0)) + (sp_rank - 1) * 3
	atk += int(sp_bonus.get("atk", 0))
	def_val += int(sp_bonus.get("def", 0))
	mag += int(sp_bonus.get("mag", 0))

	for slot in _equipped.keys():
		var iid: String = str(_equipped[slot])
		if EQUIPMENT_CATALOG.has(iid):
			var eq: Dictionary = EQUIPMENT_CATALOG[iid]
			max_hp += int(eq.get("hp", 0))
			max_mana += int(eq.get("mana", 0))
			max_stamina += int(eq.get("stamina", 0))
			atk += int(eq.get("atk", 0))
			def_val += int(eq.get("def", 0))
			mag += int(eq.get("mag", 0))

	var cp_rank: int = int(_prof21_rank.get(_active_profession_21, 1))
	if cp_rank > 1:
		max_hp += (cp_rank - 1) * 2
		max_stamina += (cp_rank - 1) * 2

	return {
		"main_class": _main_class,
		"sub_profession": _sub_profession,
		"active_profession_21": _active_profession_21,
		"profession_21_rank": cp_rank,
		"profession_21_count": CANONICAL_PROFESSIONS_21.size(),
		"max_hp": max_hp,
		"max_mana": max_mana,
		"max_stamina": max_stamina,
		"atk": atk,
		"def": def_val,
		"mag": mag,
		"equipped": _equipped.duplicate(),
	}


func register_encounter_unit(
	unit_id: String,
	species_id: String,
	rank: String,
	role: String,
	is_commander: bool,
	level: int = 3,
	kills: int = 0
) -> Dictionary:
	var valid_rank: String = rank if VALID_RANKS.has(rank) else "Normal"
	var valid_role: String = role if VALID_ROLES.has(role) else "Warrior"
	var rm: Dictionary = RANK_MULTIPLIERS[valid_rank]
	var rw: Dictionary = ROLE_WEIGHTS[valid_role]
	var max_hp: int = int(round(100.0 * float(rm["hp"]) * float(rw["hp"])))
	var atk: int = int(round(18.0 * float(rm["atk"]) * float(rw["atk"])))
	var def_val: int = int(round(10.0 * float(rm["def"]) * float(rw["def"])))
	var unit: Dictionary = {
		"unit_id": unit_id,
		"species_id": species_id,
		"given_name": "",
		"rank": valid_rank,
		"role": valid_role,
		"is_commander": is_commander,
		"commander_aura_atk_pct": 20 if is_commander else 0,
		"tactic": str(rw["tactic"]),
		"level": level,
		"kills": kills,
		"hp": max_hp,
		"max_hp": max_hp,
		"atk": atk,
		"def": def_val,
		"states": {"wet": false, "oiled": false, "burning": false, "frozen": false, "shocked": false},
	}
	_encounters[unit_id] = unit
	return unit.duplicate(true)


func cast_skill(skill_id: String, target_id: String) -> Dictionary:
	if not SKILLS.has(skill_id):
		return {"ok": false, "reason": "unknown_skill"}
	if not _encounters.has(target_id):
		return {"ok": false, "reason": "unknown_target"}
	var cd_rem: float = float(_cooldowns_s.get(skill_id, 0.0))
	if cd_rem > 0.001:
		return {"ok": false, "reason": "on_cooldown", "cooldown_remaining_s": cd_rem}

	var sk: Dictionary = SKILLS[skill_id]
	var mana_cost: int = int(sk["mana_cost"])
	var stam_cost: int = int(sk["stamina_cost"])
	if _mana < mana_cost:
		return {"ok": false, "reason": "insufficient_mana"}
	if _stamina < stam_cost:
		return {"ok": false, "reason": "insufficient_stamina"}

	_mana -= mana_cost
	_stamina -= stam_cost
	var stats: Dictionary = compute_hero_stats()
	var sp_bonus: Dictionary = SUB_PROFESSIONS.get(_sub_profession, {}).get("passive_bonus", {}) as Dictionary
	var cd_red: float = float(sp_bonus.get("cd_reduction_pct", 0)) / 100.0
	_cooldowns_s[skill_id] = float(sk["cooldown_s"]) * (1.0 - cd_red)

	if _combo_window_s > 0.0 and _last_skill_id != "" and _last_skill_id != skill_id:
		_combo_count += 1
	else:
		_combo_count = 1
	_last_skill_id = skill_id
	_combo_window_s = 4.0

	var elem: String = str(sk["element"])
	var base_dmg: int = int(sk["base_damage"]) + (int(stats["atk"]) / 2 if elem == "physical" else int(stats["mag"]) / 2)
	var combo_mult: float = 1.0 + minf(0.45, float(_combo_count - 1) * 0.15)
	var target: Dictionary = _encounters[target_id]
	var t_states: Dictionary = target["states"]

	var synergies: Array[String] = []
	var synergy_mult: float = 1.0
	match elem:
		"water":
			if bool(t_states["burning"]):
				synergies.append("water_quench_steam")
				synergy_mult *= 1.50
				t_states["burning"] = false
			t_states["wet"] = true
		"lightning":
			if bool(t_states["wet"]):
				synergies.append("wet_lightning_electro_chain")
				synergy_mult *= 1.75
				t_states["shocked"] = true
				t_states["wet"] = false
		"frost":
			if bool(t_states["wet"]):
				synergies.append("wet_frost_shatter_freeze")
				synergy_mult *= 1.60
				t_states["frozen"] = true
				t_states["wet"] = false
		"oil":
			t_states["oiled"] = true
		"fire":
			if bool(t_states["oiled"]):
				synergies.append("oil_fire_ignition_blaze")
				synergy_mult *= 1.85
				t_states["oiled"] = false
				t_states["burning"] = true
			elif bool(t_states["wet"]):
				synergies.append("water_quench_steam")
				synergy_mult *= 1.50
				t_states["wet"] = false
			else:
				t_states["burning"] = true
		"quench":
			synergies.append("water_quench_steam")
			synergy_mult *= 1.55
			t_states["burning"] = false
			t_states["wet"] = true

	var final_dmg: int = maxi(1, int(round(float(base_dmg) * combo_mult * synergy_mult)) - int(target["def"]) / 3)
	target["hp"] = maxi(0, int(target["hp"]) - final_dmg)

	var rust_spell: String = str(sk.get("rust_spell", ""))
	if _subsystem_hub != null and not rust_spell.is_empty() and _subsystem_hub.has_method("cast_spell_synergy"):
		var rust_node: String = "oil_slick_zone" if (elem == "fire" and synergies.has("oil_fire_ignition_blaze")) else "encounter_target_01"
		_subsystem_hub.call("cast_spell_synergy", rust_spell, rust_node)

	for syn in synergies:
		elemental_synergy_triggered.emit(syn, target_id, final_dmg)

	var result: Dictionary = {
		"ok": true,
		"skill_id": skill_id,
		"target_id": target_id,
		"element": elem,
		"damage": final_dmg,
		"combo_count": _combo_count,
		"synergies": synergies,
		"target_hp": int(target["hp"]),
		"mana_remaining": _mana,
		"stamina_remaining": _stamina,
	}
	skill_executed.emit(result)
	return result


func attempt_named_evolution(
	entity_id: String,
	to_species: String,
	namer_id: String,
	assigned_name: String
) -> Dictionary:
	if not _encounters.has(entity_id):
		return {"ok": false, "reason": "unknown_entity"}
	var unit: Dictionary = _encounters[entity_id]
	var edge_key: String = "%s->%s" % [str(unit["species_id"]), to_species]
	if not EVOLUTION_EDGES.has(edge_key):
		return {"ok": false, "reason": "invalid_evolution_edge"}
	var edge: Dictionary = EVOLUTION_EDGES[edge_key]
	if bool(edge["requires_naming"]):
		if not _authorized_namers.has(namer_id):
			return {"ok": false, "reason": "unauthorized_namer"}
		if assigned_name.strip_edges().is_empty():
			return {"ok": false, "reason": "empty_given_name"}
	if int(unit["level"]) < int(edge["min_level"]):
		return {"ok": false, "reason": "level_too_low"}
	if int(unit["kills"]) < int(edge["min_kills"]):
		return {"ok": false, "reason": "kills_too_low"}

	# Mirror through Rust SeedSubsystemHubNode if bound
	if _subsystem_hub != null and _subsystem_hub.has_method("attempt_named_evolution"):
		var rust_res: Variant = _subsystem_hub.call(
			"attempt_named_evolution",
			entity_id,
			to_species,
			namer_id,
			assigned_name,
			int(unit["level"]),
			int(unit["kills"])
		)
		if rust_res is Dictionary and not bool((rust_res as Dictionary).get("ok", true)):
			return {"ok": false, "reason": str((rust_res as Dictionary).get("error", "rust_rejected"))}

	unit["species_id"] = to_species
	unit["given_name"] = assigned_name.strip_edges()
	unit["rank"] = str(edge["promoted_rank"])
	unit["role"] = str(edge["promoted_role"])
	var rm: Dictionary = RANK_MULTIPLIERS[unit["rank"]]
	var rw: Dictionary = ROLE_WEIGHTS[unit["role"]]
	unit["max_hp"] = int(round(100.0 * float(rm["hp"]) * float(rw["hp"])))
	unit["hp"] = int(unit["max_hp"])
	unit["atk"] = int(round(18.0 * float(rm["atk"]) * float(rw["atk"])))
	unit["def"] = int(round(10.0 * float(rm["def"]) * float(rw["def"])))

	var record: Dictionary = {
		"entity_id": entity_id,
		"to_species": to_species,
		"given_name": unit["given_name"],
		"namer_id": namer_id,
		"new_rank": unit["rank"],
		"new_role": unit["role"],
	}
	_evolution_log.append(record)
	evolution_committed.emit(entity_id, to_species, str(unit["given_name"]))
	return {"ok": true, "record": record, "unit": unit.duplicate(true)}


func get_encounter_unit(unit_id: String) -> Dictionary:
	if not _encounters.has(unit_id):
		return {}
	return _encounters[unit_id].duplicate(true)


func get_commander_squad_summary() -> Dictionary:
	var commanders: Array[String] = []
	var by_rank: Dictionary = {}
	var by_role: Dictionary = {}
	for uid in _encounters.keys():
		var u: Dictionary = _encounters[uid]
		if bool(u["is_commander"]):
			commanders.append(str(uid))
		var r: String = str(u["rank"])
		var rl: String = str(u["role"])
		by_rank[r] = int(by_rank.get(r, 0)) + 1
		by_role[rl] = int(by_role.get(rl, 0)) + 1
	return {
		"total_units": _encounters.size(),
		"commanders": commanders,
		"by_rank": by_rank,
		"by_role": by_role,
	}


func export_state() -> Dictionary:
	return {
		"schema_version": SCHEMA_VERSION,
		"main_class": _main_class,
		"sub_profession": _sub_profession,
		"sub_prof_xp": _sub_prof_xp.duplicate(true),
		"sub_prof_rank": _sub_prof_rank.duplicate(true),
		"active_profession_21": _active_profession_21,
		"prof21_xp": _prof21_xp.duplicate(true),
		"prof21_rank": _prof21_rank.duplicate(true),
		"equipped": _equipped.duplicate(true),
		"cooldowns_s": _cooldowns_s.duplicate(true),
		"encounters": _encounters.duplicate(true),
		"evolution_log": _evolution_log.duplicate(true),
		"npc_equipment_history": _npc_equipment_history.duplicate(true),
		"npc_durability_overrides": _npc_durability_overrides.duplicate(true),
		"hp": _hp,
		"mana": _mana,
		"stamina": _stamina,
		"last_skill_id": _last_skill_id,
		"combo_window_s": _combo_window_s,
		"combo_count": _combo_count,
	}


func import_state(data: Dictionary) -> bool:
	if not _initialized:
		initialize(_subsystem_hub)
	if int(data.get("schema_version", 0)) != SCHEMA_VERSION:
		return false
	_main_class = str(data.get("main_class", "cinder_warden"))
	_sub_profession = str(data.get("sub_profession", "Blacksmith"))
	if data.has("sub_prof_xp") and data["sub_prof_xp"] is Dictionary:
		_sub_prof_xp = (data["sub_prof_xp"] as Dictionary).duplicate(true)
	if data.has("sub_prof_rank") and data["sub_prof_rank"] is Dictionary:
		_sub_prof_rank = (data["sub_prof_rank"] as Dictionary).duplicate(true)
	_active_profession_21 = str(data.get("active_profession_21", SUB_TO_CANONICAL_PROF.get(_sub_profession, "smithing")))
	if data.has("prof21_xp") and data["prof21_xp"] is Dictionary:
		_prof21_xp = (data["prof21_xp"] as Dictionary).duplicate(true)
	if data.has("prof21_rank") and data["prof21_rank"] is Dictionary:
		_prof21_rank = (data["prof21_rank"] as Dictionary).duplicate(true)
	for cp in CANONICAL_PROFESSIONS_21.keys():
		if not _prof21_xp.has(cp):
			_prof21_xp[cp] = 0
		if not _prof21_rank.has(cp):
			_prof21_rank[cp] = 1
	if data.has("equipped") and data["equipped"] is Dictionary:
		_equipped = (data["equipped"] as Dictionary).duplicate(true)
	if data.has("cooldowns_s") and data["cooldowns_s"] is Dictionary:
		_cooldowns_s = (data["cooldowns_s"] as Dictionary).duplicate(true)
	if data.has("encounters") and data["encounters"] is Dictionary:
		_encounters = (data["encounters"] as Dictionary).duplicate(true)
	if data.has("evolution_log") and data["evolution_log"] is Array:
		_evolution_log.clear()
		for item in data["evolution_log"]:
			if item is Dictionary:
				_evolution_log.append((item as Dictionary).duplicate(true))
	_npc_equipment_history.clear()
	if data.has("npc_equipment_history") and data["npc_equipment_history"] is Array:
		for h_item in data["npc_equipment_history"]:
			if h_item is Dictionary:
				_npc_equipment_history.append((h_item as Dictionary).duplicate(true))
	_npc_durability_overrides.clear()
	if data.has("npc_durability_overrides") and data["npc_durability_overrides"] is Dictionary:
		_npc_durability_overrides = (data["npc_durability_overrides"] as Dictionary).duplicate(true)
	_hp = int(data.get("hp", 160))
	_mana = int(data.get("mana", 120))
	_stamina = int(data.get("stamina", 110))
	_last_skill_id = str(data.get("last_skill_id", ""))
	_combo_window_s = float(data.get("combo_window_s", 0.0))
	_combo_count = int(data.get("combo_count", 0))
	return true


# ============================================================================
# Decoupled BG3 x MMO Action-Economy, Multi-System Skills & Provider Contract
# ============================================================================

func _ensure_contract_initialized() -> void:
	if _contract_ready:
		return
	_contract_ready = true
	for sys_id: String in CANONICAL_SKILL_SYSTEMS:
		_contract_systems[sys_id] = {"system_id": sys_id, "canonical": true}
	for stim_id: String in CANONICAL_CHEMISTRY_STIMULI:
		_contract_stimuli[stim_id] = {"element": stim_id, "canonical": true}
	if _progression_provider == null:
		_progression_provider = PassthroughProgressionProvider.new()


func create_action_economy_state(
	slot_capacities: Dictionary = {},
	resource_pools: Dictionary = {}
) -> Dictionary:
	_ensure_contract_initialized()
	var action_caps: Dictionary = {
		ACTION: maxf(0.0, float(slot_capacities.get(ACTION, 1.0))),
		BONUS_ACTION: maxf(0.0, float(slot_capacities.get(BONUS_ACTION, 1.0))),
		REACTION: maxf(0.0, float(slot_capacities.get(REACTION, 1.0))),
		MOVEMENT_M: maxf(0.0, float(slot_capacities.get(MOVEMENT_M, 9.0))),
	}
	for extra_k: Variant in slot_capacities.keys():
		var slot_key: String = str(extra_k).strip_edges().to_lower()
		if not slot_key.is_empty() and not action_caps.has(slot_key):
			action_caps[slot_key] = maxf(0.0, float(slot_capacities[extra_k]))

	var pools_cur: Dictionary = {}
	var pools_max: Dictionary = {}
	var cooldowns_s: Dictionary = {}
	for pool_k: Variant in resource_pools.keys():
		var pool_id: String = str(pool_k).strip_edges().to_lower()
		if pool_id.is_empty():
			continue
		var raw_val: Variant = resource_pools[pool_k]
		if pool_id == POOL_COOLDOWN_S and raw_val is Dictionary:
			for cd_k: Variant in (raw_val as Dictionary).keys():
				cooldowns_s[str(cd_k)] = maxf(0.0, float((raw_val as Dictionary)[cd_k]))
		elif raw_val is Dictionary:
			var sub_d: Dictionary = raw_val as Dictionary
			if sub_d.has("current") or sub_d.has("max"):
				var mx: float = maxf(0.0, float(sub_d.get("max", sub_d.get("current", 0.0))))
				pools_cur[pool_id] = clampf(float(sub_d.get("current", mx)), 0.0, mx)
				pools_max[pool_id] = mx
			else:
				var tiered_cur: Dictionary = {}
				var tiered_max: Dictionary = {}
				for tier_k: Variant in sub_d.keys():
					var tv: float = maxf(0.0, float(sub_d[tier_k]))
					tiered_cur[str(tier_k)] = tv
					tiered_max[str(tier_k)] = tv
				pools_cur[pool_id] = tiered_cur
				pools_max[pool_id] = tiered_max
		else:
			var scalar_v: float = maxf(0.0, float(raw_val))
			pools_cur[pool_id] = scalar_v
			pools_max[pool_id] = scalar_v

	return {
		"schema_version": CONTRACT_SCHEMA_VERSION,
		"action_slots": action_caps.duplicate(true),
		"action_capacities": action_caps,
		"resource_pools": pools_cur,
		"resource_capacities": pools_max,
		"cooldowns_s": cooldowns_s,
	}


func can_afford_cost(
	economy_state: Dictionary,
	cost_descriptor: Dictionary,
	skill_id: String = ""
) -> Dictionary:
	_ensure_contract_initialized()
	var missing: Array[Dictionary] = []
	var slots: Dictionary = economy_state.get("action_slots", {}) as Dictionary
	var pools: Dictionary = economy_state.get("resource_pools", {}) as Dictionary
	var cooldowns: Dictionary = economy_state.get("cooldowns_s", {}) as Dictionary

	var clean_skill: String = skill_id.strip_edges()
	if not clean_skill.is_empty():
		var rem_cd: float = float(cooldowns.get(clean_skill, 0.0))
		if rem_cd > 1e-4:
			missing.append({"kind": "cooldown", "resource": clean_skill, "remaining_s": snappedf(rem_cd, 0.001)})

	var req_slots: Dictionary = {}
	if cost_descriptor.get("action_slots", null) is Dictionary:
		req_slots = (cost_descriptor["action_slots"] as Dictionary).duplicate()
	for slot_name: String in CANONICAL_ACTION_SLOTS:
		if cost_descriptor.has(slot_name):
			req_slots[slot_name] = float(cost_descriptor[slot_name])
	for s_key_v: Variant in req_slots.keys():
		var s_key: String = str(s_key_v).strip_edges().to_lower()
		var need: float = maxf(0.0, float(req_slots[s_key_v]))
		if need > 0.0:
			var have: float = float(slots.get(s_key, 0.0))
			if have + 1e-5 < need:
				missing.append({"kind": "action_slot", "resource": s_key, "required": need, "available": have})

	var req_pools: Dictionary = {}
	if cost_descriptor.get("resource_pools", null) is Dictionary:
		req_pools = (cost_descriptor["resource_pools"] as Dictionary).duplicate(true)
	for pool_name: String in STANDARD_RESOURCE_POOLS:
		if pool_name != POOL_COOLDOWN_S and cost_descriptor.has(pool_name):
			req_pools[pool_name] = cost_descriptor[pool_name]
	for p_key_v: Variant in req_pools.keys():
		var p_key: String = str(p_key_v).strip_edges().to_lower()
		var req_val: Variant = req_pools[p_key_v]
		if req_val is Dictionary:
			var have_map: Dictionary = pools.get(p_key, {}) as Dictionary if (pools.get(p_key, null) is Dictionary) else {}
			for tier_k: Variant in (req_val as Dictionary).keys():
				var tk: String = str(tier_k)
				var need_t: float = maxf(0.0, float((req_val as Dictionary)[tier_k]))
				if need_t > 0.0:
					var have_t: float = float(have_map.get(tk, 0.0))
					if have_t + 1e-5 < need_t:
						missing.append({"kind": "resource_pool_tier", "resource": p_key, "tier": tk, "required": need_t, "available": have_t})
		else:
			var need_p: float = maxf(0.0, float(req_val))
			if need_p > 0.0:
				var have_p: float = float(pools.get(p_key, 0.0)) if not (pools.get(p_key, null) is Dictionary) else 0.0
				if have_p + 1e-5 < need_p:
					missing.append({"kind": "resource_pool", "resource": p_key, "required": need_p, "available": have_p})

	return {"ok": missing.is_empty(), "missing": missing}


func consume_cost(
	economy_state: Dictionary,
	cost_descriptor: Dictionary,
	skill_id: String = ""
) -> Dictionary:
	var check: Dictionary = can_afford_cost(economy_state, cost_descriptor, skill_id)
	if not bool(check.get("ok", false)):
		return {"ok": false, "reason": "insufficient_resources", "missing": check.get("missing", [])}

	var slots: Dictionary = economy_state.get("action_slots", {}) as Dictionary
	var pools: Dictionary = economy_state.get("resource_pools", {}) as Dictionary
	var cooldowns: Dictionary = economy_state.get("cooldowns_s", {}) as Dictionary

	var req_slots: Dictionary = {}
	if cost_descriptor.get("action_slots", null) is Dictionary:
		req_slots = (cost_descriptor["action_slots"] as Dictionary).duplicate()
	for slot_name: String in CANONICAL_ACTION_SLOTS:
		if cost_descriptor.has(slot_name):
			req_slots[slot_name] = float(cost_descriptor[slot_name])
	for s_key_v: Variant in req_slots.keys():
		var s_key: String = str(s_key_v).strip_edges().to_lower()
		var need: float = maxf(0.0, float(req_slots[s_key_v]))
		if need > 0.0:
			slots[s_key] = maxf(0.0, float(slots.get(s_key, 0.0)) - need)

	var req_pools: Dictionary = {}
	if cost_descriptor.get("resource_pools", null) is Dictionary:
		req_pools = (cost_descriptor["resource_pools"] as Dictionary).duplicate(true)
	for pool_name: String in STANDARD_RESOURCE_POOLS:
		if pool_name != POOL_COOLDOWN_S and cost_descriptor.has(pool_name):
			req_pools[pool_name] = cost_descriptor[pool_name]
	for p_key_v: Variant in req_pools.keys():
		var p_key: String = str(p_key_v).strip_edges().to_lower()
		var req_val: Variant = req_pools[p_key_v]
		if req_val is Dictionary:
			var have_map: Dictionary = pools.get(p_key, {}) as Dictionary
			for tier_k: Variant in (req_val as Dictionary).keys():
				var tk: String = str(tier_k)
				var need_t: float = maxf(0.0, float((req_val as Dictionary)[tier_k]))
				if need_t > 0.0:
					have_map[tk] = maxf(0.0, float(have_map.get(tk, 0.0)) - need_t)
			pools[p_key] = have_map
		else:
			var need_p: float = maxf(0.0, float(req_val))
			if need_p > 0.0:
				pools[p_key] = maxf(0.0, float(pools.get(p_key, 0.0)) - need_p)

	var cd_val: float = maxf(0.0, float(cost_descriptor.get(POOL_COOLDOWN_S, 0.0)))
	var clean_skill: String = skill_id.strip_edges()
	if cd_val > 0.0 and not clean_skill.is_empty():
		cooldowns[clean_skill] = cd_val

	economy_state["action_slots"] = slots
	economy_state["resource_pools"] = pools
	economy_state["cooldowns_s"] = cooldowns
	return {
		"ok": true,
		"skill_id": clean_skill,
		"action_slots": slots.duplicate(true),
		"resource_pools": pools.duplicate(true),
		"cooldowns_s": cooldowns.duplicate(true),
	}


func reset_turn_resources(
	economy_state: Dictionary,
	turn_capacities: Dictionary = {},
	delta_s: float = 0.0
) -> Dictionary:
	_ensure_contract_initialized()
	var caps: Dictionary = economy_state.get("action_capacities", {}) as Dictionary
	var slots: Dictionary = economy_state.get("action_slots", {}) as Dictionary
	for k_v: Variant in caps.keys():
		var k: String = str(k_v)
		slots[k] = maxf(0.0, float(turn_capacities.get(k, caps[k_v])))
	for ov_v: Variant in turn_capacities.keys():
		var ok: String = str(ov_v).strip_edges().to_lower()
		if not ok.is_empty():
			var val: float = maxf(0.0, float(turn_capacities[ov_v]))
			slots[ok] = val
			caps[ok] = val

	var cooldowns: Dictionary = economy_state.get("cooldowns_s", {}) as Dictionary
	var step_s: float = maxf(0.0, delta_s)
	if step_s > 0.0:
		var expired: Array[String] = []
		for sid_v: Variant in cooldowns.keys():
			var sid: String = str(sid_v)
			var next_cd: float = maxf(0.0, float(cooldowns[sid_v]) - step_s)
			if next_cd <= 1e-4:
				expired.append(sid)
			else:
				cooldowns[sid] = next_cd
		for exp_id: String in expired:
			cooldowns.erase(exp_id)

	economy_state["action_slots"] = slots
	economy_state["action_capacities"] = caps
	economy_state["cooldowns_s"] = cooldowns
	return economy_state


func register_skill_system(system_id: String, metadata: Dictionary = {}) -> Dictionary:
	_ensure_contract_initialized()
	var clean_id: String = system_id.strip_edges().to_lower()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_system_id"}
	var entry: Dictionary = metadata.duplicate(true)
	entry["system_id"] = clean_id
	entry["canonical"] = CANONICAL_SKILL_SYSTEMS.has(clean_id)
	_contract_systems[clean_id] = entry
	return {"ok": true, "system_id": clean_id}


func list_skill_systems() -> Array[String]:
	_ensure_contract_initialized()
	var out: Array[String] = []
	for k_v: Variant in _contract_systems.keys():
		out.append(str(k_v))
	out.sort()
	return out


func register_chemistry_stimulus(element_id: String, metadata: Dictionary = {}) -> Dictionary:
	_ensure_contract_initialized()
	var clean_id: String = element_id.strip_edges().to_lower()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_element_id"}
	var entry: Dictionary = metadata.duplicate(true)
	entry["element"] = clean_id
	entry["canonical"] = CANONICAL_CHEMISTRY_STIMULI.has(clean_id)
	_contract_stimuli[clean_id] = entry
	return {"ok": true, "element": clean_id}


func register_contract_skill(skill_descriptor: Dictionary) -> Dictionary:
	_ensure_contract_initialized()
	var skill_id: String = str(skill_descriptor.get("skill_id", skill_descriptor.get("id", ""))).strip_edges()
	if skill_id.is_empty():
		return {"ok": false, "reason": "missing_skill_id"}

	var system_id: String = str(skill_descriptor.get("system_id", "")).strip_edges().to_lower()
	if system_id.is_empty() or not _contract_systems.has(system_id):
		return {"ok": false, "reason": "unregistered_skill_system", "system_id": system_id}

	var norm_tags: Array[String] = []
	var seen_tags: Dictionary = {}
	var raw_tags: Variant = skill_descriptor.get("tags", [])
	if raw_tags is Array:
		for t_v: Variant in (raw_tags as Array):
			var tok: String = str(t_v).strip_edges().to_lower()
			if not tok.is_empty() and not seen_tags.has(tok):
				seen_tags[tok] = true
				norm_tags.append(tok)
	norm_tags.sort()

	var casting_cost: Dictionary = {}
	if skill_descriptor.get("casting_cost", null) is Dictionary:
		casting_cost = (skill_descriptor["casting_cost"] as Dictionary).duplicate(true)

	var chem_hook: Dictionary = {}
	var raw_chem: Variant = skill_descriptor.get("chemistry_stimulus", null)
	if raw_chem is String:
		var elem_str: String = (raw_chem as String).strip_edges().to_lower()
		if not elem_str.is_empty():
			chem_hook = {"element": elem_str}
	elif raw_chem is Dictionary:
		chem_hook = (raw_chem as Dictionary).duplicate(true)
	if not chem_hook.is_empty():
		var elem: String = str(chem_hook.get("element", "")).strip_edges().to_lower()
		if elem.is_empty() or not _contract_stimuli.has(elem):
			return {"ok": false, "reason": "unsupported_chemistry_stimulus", "element": elem}
		chem_hook["element"] = elem
		if not chem_hook.has("intensity_01"):
			chem_hook["intensity_01"] = 1.0

	var slot_reqs: Dictionary = {}
	if skill_descriptor.get("slot_requirements", null) is Dictionary:
		slot_reqs = (skill_descriptor["slot_requirements"] as Dictionary).duplicate(true)

	var record: Dictionary = {
		"skill_id": skill_id,
		"system_id": system_id,
		"display_key": str(skill_descriptor.get("display_key", skill_id)),
		"tags": norm_tags,
		"casting_cost": casting_cost,
		"chemistry_stimulus": chem_hook,
		"slot_requirements": slot_reqs,
		"metadata": (skill_descriptor.get("metadata", {}) as Dictionary).duplicate(true) if (skill_descriptor.get("metadata", null) is Dictionary) else {},
	}
	_contract_skills_by_id[skill_id] = record
	return {"ok": true, "skill_id": skill_id, "system_id": system_id}


func unregister_contract_skill(skill_id: String) -> bool:
	_ensure_contract_initialized()
	var clean_id: String = skill_id.strip_edges()
	if not _contract_skills_by_id.has(clean_id):
		return false
	_contract_skills_by_id.erase(clean_id)
	return true


func get_contract_skill(skill_id: String) -> Dictionary:
	_ensure_contract_initialized()
	var clean_id: String = skill_id.strip_edges()
	if not _contract_skills_by_id.has(clean_id):
		return {}
	return (_contract_skills_by_id[clean_id] as Dictionary).duplicate(true)


func list_contract_skills(filters: Dictionary = {}) -> Array[Dictionary]:
	_ensure_contract_initialized()
	var filter_sys: String = str(filters.get("system_id", "")).strip_edges().to_lower()
	var filter_tag: String = str(filters.get("tag", "")).strip_edges().to_lower()
	var filter_elem: String = str(filters.get("chemistry_element", "")).strip_edges().to_lower()

	var keys: Array = _contract_skills_by_id.keys()
	keys.sort()
	var out: Array[Dictionary] = []
	for k_v: Variant in keys:
		var rec: Dictionary = _contract_skills_by_id[k_v] as Dictionary
		if not filter_sys.is_empty() and str(rec.get("system_id", "")) != filter_sys:
			continue
		if not filter_tag.is_empty() and not (rec.get("tags", []) as Array).has(filter_tag):
			continue
		if not filter_elem.is_empty():
			var chem: Dictionary = rec.get("chemistry_stimulus", {}) as Dictionary
			if str(chem.get("element", "")) != filter_elem:
				continue
		out.append(rec.duplicate(true))
	return out


func resolve_skill_chemistry_hook(skill_id: String) -> Dictionary:
	var rec: Dictionary = get_contract_skill(skill_id)
	if rec.is_empty():
		return {"ok": false, "reason": "unknown_skill", "skill_id": skill_id}
	var hook: Dictionary = (rec.get("chemistry_stimulus", {}) as Dictionary).duplicate(true)
	return {
		"ok": true,
		"skill_id": str(rec["skill_id"]),
		"system_id": str(rec["system_id"]),
		"has_stimulus": not hook.is_empty(),
		"chemistry_stimulus": hook,
	}


func evaluate_skill_activation(
	actor_state: Dictionary,
	skill_id: String,
	economy_state: Dictionary,
	commit_spend: bool = false
) -> Dictionary:
	var rec: Dictionary = get_contract_skill(skill_id)
	if rec.is_empty():
		return {"ok": false, "reason": "unknown_skill", "skill_id": skill_id}

	var unlock_res: Dictionary = resolve_unlocked_slots(actor_state)
	var unlocked_ids: Array = unlock_res.get("unlocked_skill_ids", []) as Array
	if not bool(unlock_res.get("unbounded_slot_policy", false)) and not unlocked_ids.has(str(rec["skill_id"])):
		return {
			"ok": false,
			"reason": "skill_not_unlocked",
			"skill_id": str(rec["skill_id"]),
			"unlock_resolution": unlock_res,
		}

	var cost_desc: Dictionary = rec.get("casting_cost", {}) as Dictionary
	var cost_res: Dictionary = consume_cost(economy_state, cost_desc, str(rec["skill_id"])) if commit_spend else can_afford_cost(economy_state, cost_desc, str(rec["skill_id"]))
	if not bool(cost_res.get("ok", false)):
		return {
			"ok": false,
			"reason": str(cost_res.get("reason", "insufficient_resources")),
			"skill_id": str(rec["skill_id"]),
			"cost_check": cost_res,
		}

	return {
		"ok": true,
		"committed": commit_spend,
		"skill_id": str(rec["skill_id"]),
		"system_id": str(rec["system_id"]),
		"chemistry_stimulus": (rec.get("chemistry_stimulus", {}) as Dictionary).duplicate(true),
		"cost_result": cost_res,
		"provider_id": get_provider_id(),
	}


func set_progression_provider(provider: Object) -> Dictionary:
	_ensure_contract_initialized()
	if provider == null:
		return {"ok": false, "reason": "null_provider"}
	for req_method: String in ["evaluate_xp_award", "resolve_level_for_xp", "resolve_unlocked_slots"]:
		if not provider.has_method(req_method):
			return {"ok": false, "reason": "missing_provider_method", "method": req_method}
	_progression_provider = provider
	return {"ok": true, "provider_id": get_provider_id()}


func get_progression_provider() -> Object:
	_ensure_contract_initialized()
	return _progression_provider


func get_provider_id() -> String:
	_ensure_contract_initialized()
	if _progression_provider != null and _progression_provider.has_method("get_provider_id"):
		return str(_progression_provider.call("get_provider_id"))
	return "unknown_provider"


func evaluate_xp_award(actor_state: Dictionary, event_descriptor: Dictionary) -> Dictionary:
	_ensure_contract_initialized()
	var res: Variant = _progression_provider.call("evaluate_xp_award", actor_state, event_descriptor)
	return (res as Dictionary).duplicate(true) if res is Dictionary else {"ok": false, "reason": "invalid_provider_reply"}


func resolve_level_for_xp(total_xp: float, actor_state: Dictionary = {}) -> Dictionary:
	_ensure_contract_initialized()
	var res: Variant = _progression_provider.call("resolve_level_for_xp", total_xp, actor_state)
	return (res as Dictionary).duplicate(true) if res is Dictionary else {"ok": false, "reason": "invalid_provider_reply"}


func resolve_unlocked_slots(actor_state: Dictionary) -> Dictionary:
	_ensure_contract_initialized()
	var res: Variant = _progression_provider.call("resolve_unlocked_slots", actor_state, _contract_skills_by_id)
	return (res as Dictionary).duplicate(true) if res is Dictionary else {"ok": false, "reason": "invalid_provider_reply"}


func resolve_attribute_modifiers(actor_state: Dictionary) -> Dictionary:
	_ensure_contract_initialized()
	if _progression_provider != null and _progression_provider.has_method("resolve_attribute_modifiers"):
		var res: Variant = _progression_provider.call("resolve_attribute_modifiers", actor_state)
		if res is Dictionary:
			return (res as Dictionary).duplicate(true)
	return {"ok": true, "provider_id": get_provider_id(), "modifiers": {}}


func get_progression_contract_summary() -> Dictionary:
	_ensure_contract_initialized()
	var counts_by_system: Dictionary = {}
	for sys_id: String in list_skill_systems():
		counts_by_system[sys_id] = 0
	for rec_v: Variant in _contract_skills_by_id.values():
		if rec_v is Dictionary:
			var sid: String = str((rec_v as Dictionary).get("system_id", ""))
			counts_by_system[sid] = int(counts_by_system.get(sid, 0)) + 1
	var is_ph: bool = bool(_progression_provider.call("is_placeholder")) if (_progression_provider != null and _progression_provider.has_method("is_placeholder")) else false
	return {
		"schema_version": CONTRACT_SCHEMA_VERSION,
		"provider_id": get_provider_id(),
		"is_placeholder_provider": is_ph,
		"canonical_action_slots": CANONICAL_ACTION_SLOTS.duplicate(),
		"standard_resource_pools": STANDARD_RESOURCE_POOLS.duplicate(),
		"registered_systems": list_skill_systems(),
		"registered_stimuli": _contract_stimuli.keys(),
		"total_registered_skills": _contract_skills_by_id.size(),
		"skills_by_system": counts_by_system,
	}

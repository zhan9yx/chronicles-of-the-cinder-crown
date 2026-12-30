extends RefCounted

## Deterministic multi-dimensional (sex x age x race) resident roster for the
## crowd runtime. The world seed and settlement archetype alone decide identity,
## demographics, race, culture, occupation, facial channels, homes, schedule
## offsets, and the 7-slot loadout. Presentation quality never reaches this file.
## Storage is struct-of-arrays so 1,000+ residents stay cheap at SIM_ABSTRACT.
const Outfit = preload("res://scripts/seed_npc_outfit.gd")
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const CosmeticsV7 = preload("res://scripts/studio_stage_cosmetics.gd")
const Schedule = preload("res://scripts/npc_population/npc_schedule.gd")
const VERSION := 2
const DEFAULT_COUNT := 1000
const MAX_COUNT := 4096
const DIASPORA_PERMILLE := 60
const ANTI_CLONE_CELL_M := 18.0
const ROLE_EVERYDAY_KEYWORDS := {
	"merchant": ["tunic", "coat", "doublet", "vest", "sash", "hat", "cap", "boots", "cloak"],
	"harbor": ["coat", "tunic", "sailor", "oilskin", "cape", "cap", "boots", "girdle"],
	"smith": ["apron", "forge", "coat", "jacket", "girdle", "boots", "overalls", "smock"],
	"alchemist": ["apron", "vial", "girdle", "coat", "tunic", "hood", "boots", "sash"],
	"guard": ["cape", "halfcape", "cloak", "mantle", "doublet", "pauldron", "boots", "hood"],
	"ranger": ["cloak", "hood", "tunic", "riding", "belt", "girdle", "boots", "hunting"],
	"scout": ["cloak", "hood", "tunic", "riding", "belt", "boots", "jerkin"],
	"falconer": ["cloak", "halfcape", "belt", "riding", "boots", "hat", "tunic"],
	"scholar": ["coat", "tunic", "mantle", "sash", "vest", "boots", "cap"],
	"civilian": ["tunic", "linen", "apron", "vest", "smock", "overalls", "straw", "newsboy", "wool", "soft"],
}
const ROLE_GLOVE_POOL := {
	"guard": ["glove_forged_iron_vanguard_gauntlets", "glove_gilded_paladin_plate_gauntlets", "glove_fingerless_travel_leather"],
	"smith": ["glove_brass_riveted_smithing_gauntlets", "glove_fingerless_travel_leather"],
	"merchant": ["glove_silk_ceremonial_dress_gloves", "glove_fingerless_travel_leather", "glove_wool_lined_frost_mitts"],
	"scholar": ["glove_arcane_runethread_caster_wraps", "glove_silk_ceremonial_dress_gloves"],
	"alchemist": ["glove_arcane_runethread_caster_wraps", "glove_fingerless_travel_leather"],
	"ranger": ["glove_ranger_archery_bracer_gloves", "glove_fingerless_travel_leather", "glove_wool_lined_frost_mitts"],
	"scout": ["glove_ranger_archery_bracer_gloves", "glove_fingerless_travel_leather"],
	"falconer": ["glove_ranger_archery_bracer_gloves", "glove_fingerless_travel_leather"],
	"harbor": ["glove_fingerless_travel_leather", "glove_wool_lined_frost_mitts"],
	"civilian": ["glove_fingerless_travel_leather", "glove_wool_lined_frost_mitts", "glove_silk_ceremonial_dress_gloves"],
}
const WARDROBE_PATH := "res://../data/characters/cultural_wardrobes.json"
const PALETTE_PATH := "res://../data/characters/palette_sets.json"
const FACE_PROFILES_PATH := "res://../data/characters/face_profiles.json"
const BODY_PROFILES_PATH := "res://../data/characters/body_profiles.json"
const DEMOGRAPHIC_RULES_PATH := "res://../data/characters/npc_demographic_rules.v1.json"
## Default capital population share per culture (in permille); settlement
## archetype overrides are loaded authoritatively from npc_demographic_rules.v1.json.
const CULTURE_SHARE := {
	"freeport": 460, "steppe_nomad": 140, "morningstar": 120, "copperanvil": 80,
	"emerald_bough": 70, "ironthorn": 70, "mistfen": 60,
}
## Default district anchors on the capital plan. Callers may override them.
const DISTRICT_ANCHORS := {
	"freeport": Vector3(0, 0, 0), "steppe_nomad": Vector3(-260, 0, 120),
	"morningstar": Vector3(150, 0, -180), "copperanvil": Vector3(220, 0, 140),
	"emerald_bough": Vector3(-180, 0, -220), "ironthorn": Vector3(320, 0, -40),
	"mistfen": Vector3(-320, 0, -60),
}
const HOME_RADIUS_M := 70.0
const WORK_RADIUS_M := 45.0

## Binding V7 Option-3 Human-Rig Demographic Boundary (2026-12-30):
## V7 human rig & V7 hair/face/garment presets strictly target standard
## human/town-civilian bodies. Bespoke demihumans, beastkin, and monstrous
## species MUST route to bespoke species rigs — NEVER V7 human preset assembly.
const RIG_ROUTE_V7_HUMAN := "v7_human_rig"
const RIG_ROUTE_BESPOKE_SPECIES := "bespoke_species_rig"
const BESPOKE_DEMIHUMAN_MONSTER_TOKENS: Array[String] = [
	"werewolf", "goblin", "dragonborn", "lizardfolk", "kobold", "gnoll",
	"minotaur", "undead", "skeleton", "zombie", "vampire", "ghost", "wraith",
	"dryad", "myconid", "beastkin", "wolfkin", "catfolk", "foxkin", "centaur",
	"harpy", "satyr", "troll", "ogre", "boarfolk", "bugbear", "hobgoblin",
	"treant", "golem", "slime", "demon", "drake", "wyvern", "dragon",
]
const V7_DEFAULT_HUMAN_FALLBACK_RACES: Array[String] = [
	"c2_rc_race_morningstar_human",
	"c2_rc_race_steppe_nomad_human",
]
## Strict pure-human allowlist for V7-PRESET-01..04 (122) & COMMON-14 (25).
## Demihumans, half-breeds, beastkin, and monstrous species are strictly excluded.
const V7_PURE_HUMAN_RACE_IDS: Array[String] = [
	"human",
	"c2_rc_race_morningstar_human",
	"c2_rc_race_steppe_nomad_human",
]
const V7_PRESET_POOL_KEYS: Array[String] = [
	"hair_presets",
	"face_presets",
	"child_garments",
	"elder_garments",
	"common_traveler_wearables",
]
const V7_PRESET_KIND_ALIASES := {
	"hair": "hair_presets",
	"hair_preset": "hair_presets",
	"hair_presets": "hair_presets",
	"face": "face_presets",
	"face_preset": "face_presets",
	"face_presets": "face_presets",
	"child": "child_garments",
	"child_garment": "child_garments",
	"child_garments": "child_garments",
	"elder": "elder_garments",
	"elder_garment": "elder_garments",
	"elder_garments": "elder_garments",
	"common": "common_traveler_wearables",
	"traveler": "common_traveler_wearables",
	"common_traveler": "common_traveler_wearables",
	"common_traveler_wearables": "common_traveler_wearables",
}
const V7_PRESET_VALID_SEXES: Array[String] = ["male", "female", "unisex"]
const V7_PRESET_ELDER_GARMENT_COHORTS: Array[String] = ["middle_aged", "elder"]

var world_seed := 0
var count := 0
var digest := ""
var settlement_archetype := "capital"
var races := PackedStringArray()
var pools: Array[Dictionary] = []
var dyes: Array[Dictionary] = []
var demographic_rules: Dictionary = {}

# Core SoA columns
var ids := PackedStringArray()
var race_index := PackedInt32Array()
var pool_index := PackedInt32Array()
var dye_index := PackedInt32Array()
var height_permille := PackedInt32Array()
var schedule_offset_h := PackedFloat32Array()
var outfit_seed := PackedInt64Array()
var home := PackedVector3Array()
var work := PackedVector3Array()
var shelter := PackedVector3Array()
var tavern := PackedVector3Array()
var role_kind := PackedByteArray()
var has_rain_cloak := PackedByteArray()
var glove_id := PackedStringArray()
var outfit_signature := PackedStringArray()
var primary_color := PackedColorArray()
var secondary_color := PackedColorArray()
## One packed column per slot in Outfit.LOADOUT_ORDER. "" means unworn.
var loadout_columns: Array[PackedStringArray] = []

# Multi-dimensional demographic & Option-3 facial SoA columns
var sex := PackedStringArray()
var age_cohort := PackedStringArray()
var face_preset_id := PackedStringArray()
var hairstyle_id := PackedStringArray()
var hair_palette_id := PackedStringArray()
var beard_id := PackedStringArray()
var eyebrow_id := PackedStringArray()
var eye_shape_id := PackedStringArray()
var nose_style_id := PackedStringArray()
var mouth_style_id := PackedStringArray()
var lip_palette_id := PackedStringArray()
var iris_palette_id := PackedStringArray()
var skin_palette_id := PackedStringArray()
var head_scale_permille := PackedInt32Array()
var posture_stoop_deg := PackedFloat32Array()
var profession_slot := PackedStringArray()
var stat_profile_slot := PackedStringArray()
var profession_overlay_id := PackedStringArray()
var stat_profile_hook := PackedStringArray()
var hostile_variant_slot := PackedStringArray()
var rig_assembly_route := PackedStringArray()
var v7_human_rig_eligible := PackedByteArray()

var _index_by_id: Dictionary = {}
var _parent_race_by_id: Dictionary = {}
var _modular_baseline_by_id: Dictionary = {}
var _skin_palettes: Array = []
var _hair_palettes: Array = []
var _iris_palettes: Array = []
var _face_presets: Array = []
var _hairstyles: Array = []
var _eyebrows: Array = []
var _beards: Array = []
var _eye_shapes: Array = []
var _nose_styles: Array = []
var _mouth_styles: Array = []
var _lip_palettes: Array = []
var _v7_presets_loaded := false
var _v7_presets_by_pool: Dictionary = {}
var _v7_preset_index: Dictionary = {}
var _profiles_loaded := false
var _profession_overlays: Dictionary = {}
var _stat_profiles: Dictionary = {}
var _hostile_mob_profiles: Dictionary = {}
var _hostile_mob_by_ecology_faction: Dictionary = {}


static func _roll(key: String, modulo: int) -> int:
	return ("npcpop.%d|%s" % [VERSION, key]).sha256_text().left(12).hex_to_int() % maxi(modulo, 1)


static func _unit(key: String) -> float:
	return float(_roll(key, 1000003)) / 1000003.0


static func _seed_u63(key: String) -> int:
	var raw: PackedByteArray = ("npcpop.%d|%s" % [VERSION, key]).sha256_buffer()
	var acc := 0
	for b_i: int in range(7):
		acc = (acc << 8) | int(raw[b_i])
	return acc if acc > 0 else 1


static func _read_json(path: String) -> Dictionary:
	for candidate: String in [
		ProjectSettings.globalize_path(path),
		ProjectSettings.globalize_path(path.replace("res://../", "res://")),
		path,
		path.replace("res://../", "res://"),
	]:
		if FileAccess.file_exists(candidate):
			var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(candidate))
			if parsed is Dictionary:
				return parsed as Dictionary
	return {}


static func _resolve_archetype_name(rules: Dictionary, raw_name: String) -> String:
	var archetypes: Dictionary = rules.get("settlement_archetypes", {}) as Dictionary
	var default_arch: String = str(rules.get("defaultSettlementArchetype", "capital"))
	var clean: String = raw_name.strip_edges().to_lower()
	if clean.is_empty():
		return default_arch
	if archetypes.has(clean):
		return clean
	var aliases: Dictionary = rules.get("settlement_archetype_aliases", {}) as Dictionary
	var mapped: String = str(aliases.get(clean, "")).strip_edges().to_lower()
	if not mapped.is_empty() and archetypes.has(mapped):
		return mapped
	return default_arch


var _gen_slot_opts_cache: Dictionary = {}
var _gen_role_match_cache: Dictionary = {}
var _gen_blocked_match_cache: Dictionary = {}
var _gen_pref_match_cache: Dictionary = {}


static func _is_segment_monster_token(low: String) -> bool:
	var allow_orc_compound: bool = low.contains("half_orc") or low.contains("halforc")
	for seg: String in low.replace("-", "_").replace(" ", "_").split("_", false):
		if not allow_orc_compound and (seg == "orc" or seg == "orcs" or seg == "orcish"):
			return true
		if seg == "imp" or seg == "imps":
			return true
	return false


## Returns true when `race_or_species_id` is a bespoke demihuman, beastkin, or
## monstrous species that MUST NOT be routed through V7 human-rig preset assembly.
static func is_bespoke_demihuman_or_monster_race(
	race_or_species_id: String,
	modular_baseline: String = ""
) -> bool:
	var base_low: String = modular_baseline.strip_edges().to_lower()
	if base_low == "species_unique_head_humanoid_body" or base_low == "bespoke_species_rig":
		return true
	var low: String = race_or_species_id.strip_edges().to_lower()
	if low.is_empty():
		return false
	if _is_segment_monster_token(low):
		return true
	for tok: String in BESPOKE_DEMIHUMAN_MONSTER_TOKENS:
		if low.contains(tok):
			return true
	return false


## Returns true ONLY for standard human/town-civilian bodies eligible for V7
## Option-3 human-rig hair/face/garment preset assembly.
static func is_v7_human_rig_eligible(
	race_or_species_id: String,
	modular_baseline: String = ""
) -> bool:
	return not is_bespoke_demihuman_or_monster_race(race_or_species_id, modular_baseline)


static func resolve_rig_assembly_route(
	race_or_species_id: String,
	modular_baseline: String = ""
) -> String:
	return RIG_ROUTE_V7_HUMAN if is_v7_human_rig_eligible(race_or_species_id, modular_baseline) else RIG_ROUTE_BESPOKE_SPECIES


## Strips any bespoke demihuman/beastkin/monstrous race IDs from a V7 human-rig
## allowedRaces list, falling back to canonical human town races if none survive.
static func sanitize_v7_allowed_races(
	raw_races: Array,
	modular_baselines: Dictionary = {}
) -> PackedStringArray:
	var out := PackedStringArray()
	var seen: Dictionary = {}
	for rv: Variant in raw_races:
		var rid: String = str(rv).strip_edges()
		if rid.is_empty() or seen.has(rid):
			continue
		var mb: String = str(modular_baselines.get(rid, ""))
		if is_v7_human_rig_eligible(rid, mb):
			seen[rid] = true
			out.append(rid)
	if out.is_empty():
		for fb: String in V7_DEFAULT_HUMAN_FALLBACK_RACES:
			out.append(fb)
	return out


## Returns true strictly for pure-human species identifiers allowed to consume
## V7-PRESET-01..04 and COMMON-14 pools (excludes elves, dwarves, half-breeds,
## beastkin, draconic, greenskin, undead, fiend, and monstrous races).
static func is_pure_human_race(race_id: String) -> bool:
	var low: String = race_id.strip_edges().to_lower()
	return not low.is_empty() and V7_PURE_HUMAN_RACE_IDS.has(low)


static func _is_preset_sex_allowed(allowed_sexes: Array, sex_id: String) -> bool:
	var clean_sex: String = sex_id.strip_edges().to_lower()
	if allowed_sexes.is_empty() or clean_sex.is_empty():
		return false
	for sv: Variant in allowed_sexes:
		if str(sv).strip_edges().to_lower() == clean_sex:
			return true
	if allowed_sexes.size() == 1 and str(allowed_sexes[0]).strip_edges().to_lower() == "unisex":
		return V7_PRESET_VALID_SEXES.has(clean_sex)
	return false


static func _is_v7_preset_entry_allowed(
	entry: Dictionary,
	race_id: String,
	sex_id: String,
	age_cohort_id: String,
	pool_key: String = ""
) -> bool:
	if entry.is_empty() or not is_pure_human_race(race_id):
		return false
	var allowed_races: Array = entry.get("allowed_races", []) as Array
	if allowed_races.size() != 1 or str(allowed_races[0]).strip_edges().to_lower() != "human":
		return false
	var clean_sex: String = sex_id.strip_edges().to_lower()
	var clean_cohort: String = age_cohort_id.strip_edges().to_lower()
	if clean_cohort.is_empty():
		return false
	var allowed_sexes: Array = entry.get("allowed_sexes", []) as Array
	if not _is_preset_sex_allowed(allowed_sexes, clean_sex):
		return false
	var allowed_cohorts: Array = entry.get("allowed_age_cohorts", []) as Array
	var cohort_ok := false
	for cv: Variant in allowed_cohorts:
		if str(cv).strip_edges().to_lower() == clean_cohort:
			cohort_ok = true
			break
	if not cohort_ok:
		return false
	var slot_s: String = str(entry.get("slot", "")).strip_edges().to_lower()
	if slot_s == "facial_hair" and (clean_cohort == "child" or clean_sex == "female"):
		return false
	var resolved_pool: String = pool_key if not pool_key.is_empty() else str(entry.get("_pool_key", ""))
	if resolved_pool == "child_garments" and clean_cohort != "child":
		return false
	if resolved_pool == "elder_garments" and not V7_PRESET_ELDER_GARMENT_COHORTS.has(clean_cohort):
		return false
	return true


func _ensure_v7_presets_loaded() -> void:
	if _v7_presets_loaded:
		return
	if demographic_rules.is_empty():
		demographic_rules = _read_json(DEMOGRAPHIC_RULES_PATH)
	_v7_presets_by_pool.clear()
	_v7_preset_index.clear()
	var section: Dictionary = demographic_rules.get("v7_pure_human_presets", {}) as Dictionary
	for pool_key: String in V7_PRESET_POOL_KEYS:
		var bucket: Array[Dictionary] = []
		var raw_list: Array = section.get(pool_key, []) as Array
		for raw_item: Variant in raw_list:
			if not (raw_item is Dictionary):
				continue
			var item: Dictionary = (raw_item as Dictionary).duplicate(true)
			var item_id: String = str(item.get("id", "")).strip_edges()
			if item_id.is_empty():
				continue
			item["_pool_key"] = pool_key
			bucket.append(item)
			_v7_preset_index[item_id] = item
		_v7_presets_by_pool[pool_key] = bucket
	_v7_presets_loaded = true


## Returns deterministic deep-copied pure-human preset entries filtered strictly
## by race_id (human only), sex_id, age_cohort_id, and optional pool or slot kind.
## Non-human races always receive an empty array.
func get_v7_pure_human_presets_for(
	race_id: String,
	sex_id: String,
	age_cohort_id: String,
	kind: String = ""
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not is_pure_human_race(race_id):
		return out
	_ensure_v7_presets_loaded()
	var clean_kind: String = kind.strip_edges().to_lower()
	var target_pools: Array[String] = []
	var slot_filter := ""
	if clean_kind.is_empty() or clean_kind == "all":
		target_pools = V7_PRESET_POOL_KEYS.duplicate()
	elif V7_PRESET_KIND_ALIASES.has(clean_kind):
		target_pools.append(str(V7_PRESET_KIND_ALIASES[clean_kind]))
	else:
		target_pools = V7_PRESET_POOL_KEYS.duplicate()
		slot_filter = clean_kind
	for pool_key: String in target_pools:
		var bucket: Array = _v7_presets_by_pool.get(pool_key, []) as Array
		for entry_v: Variant in bucket:
			var entry: Dictionary = entry_v as Dictionary
			if not slot_filter.is_empty() and str(entry.get("slot", "")).strip_edges().to_lower() != slot_filter:
				continue
			if _is_v7_preset_entry_allowed(entry, race_id, sex_id, age_cohort_id, pool_key):
				var copy: Dictionary = entry.duplicate(true)
				copy.erase("_pool_key")
				out.append(copy)
	return out


## Strictly validates whether a V7-PRESET-01..04 or COMMON-14 item may be
## equipped/assigned to (race_id, sex_id, age_cohort_id). Always returns false
## for non-human races, unknown IDs, or cross-sex / cross-cohort pairings.
func is_v7_preset_allowed(
	item_id: String,
	race_id: String,
	sex_id: String,
	age_cohort_id: String
) -> bool:
	if not is_pure_human_race(race_id):
		return false
	var clean_id: String = item_id.strip_edges()
	if clean_id.is_empty():
		return false
	_ensure_v7_presets_loaded()
	if not _v7_preset_index.has(clean_id):
		return false
	var entry: Dictionary = _v7_preset_index[clean_id] as Dictionary
	return _is_v7_preset_entry_allowed(entry, race_id, sex_id, age_cohort_id, str(entry.get("_pool_key", "")))


func get_v7_preset_entry(item_id: String) -> Dictionary:
	var clean_id: String = item_id.strip_edges()
	if clean_id.is_empty():
		return {}
	_ensure_v7_presets_loaded()
	if not _v7_preset_index.has(clean_id):
		return {}
	var copy: Dictionary = (_v7_preset_index[clean_id] as Dictionary).duplicate(true)
	copy.erase("_pool_key")
	return copy


func get_v7_preset_counts() -> Dictionary:
	_ensure_v7_presets_loaded()
	var counts := {}
	var total := 0
	for pool_key: String in V7_PRESET_POOL_KEYS:
		var sz: int = (_v7_presets_by_pool.get(pool_key, []) as Array).size()
		counts[pool_key] = sz
		total += sz
	counts["total"] = total
	return counts


func _ensure_profiles_loaded() -> void:
	if _profiles_loaded:
		return
	if demographic_rules.is_empty():
		demographic_rules = _read_json(DEMOGRAPHIC_RULES_PATH)
	_profession_overlays.clear()
	_stat_profiles.clear()
	_hostile_mob_profiles.clear()
	_hostile_mob_by_ecology_faction.clear()
	var raw_ov: Variant = demographic_rules.get("profession_overlays", {})
	if raw_ov is Dictionary:
		for rk_v: Variant in (raw_ov as Dictionary).keys():
			var rk: String = str(rk_v).strip_edges().to_lower()
			var entry_v: Variant = (raw_ov as Dictionary)[rk_v]
			if not rk.is_empty() and entry_v is Dictionary:
				_profession_overlays[rk] = (entry_v as Dictionary).duplicate(true)
	var raw_sp: Variant = demographic_rules.get("stat_profiles", {})
	if raw_sp is Dictionary:
		for sk_v: Variant in (raw_sp as Dictionary).keys():
			var sk: String = str(sk_v).strip_edges().to_lower()
			var entry_v: Variant = (raw_sp as Dictionary)[sk_v]
			if not sk.is_empty() and entry_v is Dictionary:
				_stat_profiles[sk] = (entry_v as Dictionary).duplicate(true)
	var raw_hp: Variant = demographic_rules.get("hostile_mob_profiles", {})
	if raw_hp is Dictionary:
		for fk_v: Variant in (raw_hp as Dictionary).keys():
			var fk: String = str(fk_v).strip_edges().to_lower()
			var entry_v: Variant = (raw_hp as Dictionary)[fk_v]
			if not fk.is_empty() and entry_v is Dictionary:
				var copy: Dictionary = (entry_v as Dictionary).duplicate(true)
				_hostile_mob_profiles[fk] = copy
				var eco_id: String = str(copy.get("ecology_faction_id", "")).strip_edges().to_lower()
				if not eco_id.is_empty():
					_hostile_mob_by_ecology_faction[eco_id] = fk
	_profiles_loaded = true


## Returns a deep-copied profession overlay gated by age cohort and race.
## For non-human races, `common_traveler_wearable_ids` (pure-human COMMON-14) are stripped.
func get_profession_overlay(
	role_id: String,
	race_id: String = "",
	age_cohort_id: String = ""
) -> Dictionary:
	_ensure_profiles_loaded()
	var clean_role: String = role_id.strip_edges().to_lower()
	if clean_role.is_empty() or not _profession_overlays.has(clean_role):
		return {}
	var entry: Dictionary = (_profession_overlays[clean_role] as Dictionary).duplicate(true)
	var clean_cohort: String = age_cohort_id.strip_edges().to_lower()
	if not clean_cohort.is_empty():
		var allowed_cohorts: Array = entry.get("allowed_age_cohorts", []) as Array
		if not allowed_cohorts.is_empty() and not allowed_cohorts.has(clean_cohort):
			return {}
	var clean_race: String = race_id.strip_edges()
	if not clean_race.is_empty() and not is_pure_human_race(clean_race):
		entry["common_traveler_wearable_ids"] = []
		entry["wearables_stripped_for_non_human"] = true
	elif not clean_race.is_empty() and not clean_cohort.is_empty():
		var filtered: Array[String] = []
		for wid_v: Variant in (entry.get("common_traveler_wearable_ids", []) as Array):
			var wid: String = str(wid_v).strip_edges()
			if wid.is_empty():
				continue
			if is_v7_preset_allowed(wid, clean_race, "male", clean_cohort) or is_v7_preset_allowed(wid, clean_race, "female", clean_cohort):
				filtered.append(wid)
		entry["common_traveler_wearable_ids"] = filtered
		entry["wearables_stripped_for_non_human"] = false
	return entry


## Returns an extensible SeedRpgProgressionV2 stat profile contract descriptor.
func get_stat_profile(role_id: String) -> Dictionary:
	_ensure_profiles_loaded()
	var clean_role: String = role_id.strip_edges().to_lower()
	if clean_role.is_empty():
		return {}
	if _stat_profiles.has(clean_role):
		return (_stat_profiles[clean_role] as Dictionary).duplicate(true)
	if _profession_overlays.has(clean_role):
		var sp_id: String = str((_profession_overlays[clean_role] as Dictionary).get("stat_profile_id", "")).strip_edges().to_lower()
		if not sp_id.is_empty() and _stat_profiles.has(sp_id):
			return (_stat_profiles[sp_id] as Dictionary).duplicate(true)
	return {}


## Returns a deep-copied hostile mob faction profile keyed by lair faction_id or ecology alias.
func get_hostile_mob_profile(faction_id: String) -> Dictionary:
	_ensure_profiles_loaded()
	var clean: String = faction_id.strip_edges().to_lower()
	if clean.is_empty():
		return {}
	var resolved_key: String = ""
	if _hostile_mob_profiles.has(clean):
		resolved_key = clean
	elif _hostile_mob_by_ecology_faction.has(clean):
		resolved_key = str(_hostile_mob_by_ecology_faction[clean])
	if resolved_key.is_empty() or not _hostile_mob_profiles.has(resolved_key):
		return {}
	var out: Dictionary = (_hostile_mob_profiles[resolved_key] as Dictionary).duplicate(true)
	if resolved_key != "bandit_hideout":
		out["rig_domain"] = "creature_bespoke"
		out["allow_v7_human_rig"] = false
		out["allowed_races"] = []
	return out


func list_hostile_mob_factions() -> Array[String]:
	_ensure_profiles_loaded()
	var out: Array[String] = []
	for k_v: Variant in _hostile_mob_profiles.keys():
		out.append(str(k_v))
	out.sort()
	return out


func generate(seed_value: int, resident_count: int = DEFAULT_COUNT, options: Dictionary = {}) -> bool:
	_gen_slot_opts_cache.clear()
	_gen_role_match_cache.clear()
	_gen_blocked_match_cache.clear()
	_gen_pref_match_cache.clear()
	if seed_value <= 0 or resident_count <= 0 or resident_count > MAX_COUNT:
		return false
	_load_catalogs()
	if races.is_empty() or pools.is_empty() or demographic_rules.is_empty():
		return false
	world_seed = seed_value
	count = resident_count
	var req_arch: String = str(options.get("settlement_archetype", options.get("archetype", "")))
	settlement_archetype = _resolve_archetype_name(demographic_rules, req_arch)
	var arch_cfg: Dictionary = (demographic_rules.get("settlement_archetypes", {}) as Dictionary).get(settlement_archetype, {}) as Dictionary
	var anchors: Dictionary = DISTRICT_ANCHORS.duplicate()
	if options.get("district_anchors") is Dictionary:
		anchors.merge(options.district_anchors, true)
	_resize(resident_count)

	var pools_by_culture := {}
	var civilian_pools_by_culture := {}
	var fallback_civilian_pool := 0
	for i: int in pools.size():
		var culture: String = str(pools[i].cultureId)
		var role_s: String = str(pools[i].role)
		if not pools_by_culture.has(culture):
			pools_by_culture[culture] = []
		pools_by_culture[culture].append(i)
		if role_s == "civilian":
			if not civilian_pools_by_culture.has(culture):
				civilian_pools_by_culture[culture] = []
			civilian_pools_by_culture[culture].append(i)
			if culture == "freeport":
				fallback_civilian_pool = i

	var culture_shares: Dictionary = arch_cfg.get("culture_share_permille", CULTURE_SHARE) as Dictionary
	var cultures := culture_shares.keys()
	cultures.sort()
	var share_total := 0
	for culture_v: Variant in cultures:
		var culture: String = str(culture_v)
		share_total += int(culture_shares[culture]) if pools_by_culture.has(culture) else 0

	var sex_order: Array = demographic_rules.get("sexOrder", ["male", "female"]) as Array
	var cohort_order: Array = demographic_rules.get("ageCohortOrder", ["child", "young_adult", "adult", "middle_aged", "elder"]) as Array
	var sex_ratios: Dictionary = arch_cfg.get("sex_ratios", {"male": 0.5, "female": 0.5}) as Dictionary
	var cohort_ratios: Dictionary = arch_cfg.get("age_cohort_ratios", {"adult": 1.0}) as Dictionary
	var arch_race_dist: Dictionary = arch_cfg.get("race_distribution", {}) as Dictionary
	var diaspora_permille: int = int(arch_cfg.get("diaspora_permille", DIASPORA_PERMILLE))
	var sex_rules_map: Dictionary = demographic_rules.get("sex_rules", {}) as Dictionary
	var age_cohorts_map: Dictionary = demographic_rules.get("age_cohorts", {}) as Dictionary
	var profession_overlays: Dictionary = demographic_rules.get("profession_overlays", {}) as Dictionary
	var stat_profiles: Dictionary = demographic_rules.get("stat_profiles", {}) as Dictionary
	var hostile_profiles: Dictionary = demographic_rules.get("hostile_mob_profiles", {}) as Dictionary
	var requested_hostile: String = str(options.get("hostile_variant_id", "")).strip_edges()
	# Never route bespoke demihuman/beastkin/monstrous hostile species through V7 town crowd assembly.
	if not requested_hostile.is_empty():
		var req_hp: Dictionary = get_hostile_mob_profile(requested_hostile)
		var blocked_by_ssot: bool = (not req_hp.is_empty()) and (not bool(req_hp.get("allow_v7_human_rig", false)) or str(req_hp.get("rig_domain", "")) == "creature_bespoke")
		if blocked_by_ssot or is_bespoke_demihuman_or_monster_race(requested_hostile):
			requested_hostile = ""

	# Optional explicit allowedRaces / strict_v7_human_only demographic boundary filter.
	var strict_v7_human_only: bool = bool(options.get("strict_v7_human_only", false))
	var raw_allowed_v: Variant = options.get("allowedRaces", options.get("allowed_races", null))
	var active_races := PackedStringArray()
	if raw_allowed_v is Array and not (raw_allowed_v as Array).is_empty():
		var sanitized: PackedStringArray = sanitize_v7_allowed_races(raw_allowed_v as Array, _modular_baseline_by_id)
		for sr: String in sanitized:
			if races.has(sr):
				active_races.append(sr)
		if active_races.is_empty():
			for fb_r: String in V7_DEFAULT_HUMAN_FALLBACK_RACES:
				if races.has(fb_r):
					active_races.append(fb_r)
		strict_v7_human_only = true
	elif strict_v7_human_only:
		for r_cand: String in races:
			var mb_c: String = str(_modular_baseline_by_id.get(r_cand, ""))
			if is_v7_human_rig_eligible(r_cand, mb_c):
				active_races.append(r_cand)
	else:
		active_races = races
	if active_races.is_empty():
		active_races = races

	var effective_arch_race_dist: Dictionary = arch_race_dist
	if strict_v7_human_only:
		effective_arch_race_dist = {}
		for rk_v: Variant in arch_race_dist.keys():
			var rk_s: String = str(rk_v)
			if active_races.has(rk_s) and is_v7_human_rig_eligible(rk_s, str(_modular_baseline_by_id.get(rk_s, ""))):
				effective_arch_race_dist[rk_s] = arch_race_dist[rk_v]

	var lines := PackedStringArray()
	lines.resize(resident_count)
	var worn_rows: Array[PackedStringArray] = []
	var diaspora := _roll("%d|%s|diaspora_start" % [seed_value, settlement_archetype], active_races.size())
	var rng := RandomNumberGenerator.new()

	for i: int in resident_count:
		var id := "npcpop_%d_%04d" % [seed_value, i]
		var key := "%d|%s|%s" % [seed_value, settlement_archetype, id]
		rng.seed = _seed_u63(key)

		var sex_v := _pick_ratio_key(rng, sex_order, sex_ratios, "male")
		var cohort_v := _pick_ratio_key(rng, cohort_order, cohort_ratios, "adult")
		var sex_rule: Dictionary = sex_rules_map.get(sex_v, {}) as Dictionary
		var cohort_rule: Dictionary = age_cohorts_map.get(cohort_v, {}) as Dictionary

		var culture := _weighted_culture(rng, cultures, culture_shares, pools_by_culture, share_total)
		var culture_pools: Array = pools_by_culture[culture]
		var p: int = culture_pools[rng.randi_range(0, culture_pools.size() - 1)]
		var blocked_roles: Array = cohort_rule.get("blocked_roles", []) as Array
		if not blocked_roles.is_empty() and blocked_roles.has(str(pools[p].role)):
			var civ_list: Array = civilian_pools_by_culture.get(culture, []) as Array
			if not civ_list.is_empty():
				p = int(civ_list[rng.randi_range(0, civ_list.size() - 1)])
			else:
				p = fallback_civilian_pool
		var pool: Dictionary = pools[p]

		var race := _pick_race_for_archetype(rng, pool, effective_arch_race_dist, diaspora_permille, active_races)
		if race.is_empty() or not active_races.has(race):
			race = active_races[diaspora % active_races.size()]
			diaspora += 1
		var r := races.find(race)
		if r < 0:
			race = active_races[0]
			r = maxi(0, races.find(race))
		var parent_race: String = str(_parent_race_by_id.get(race, "human"))
		var mod_baseline: String = str(_modular_baseline_by_id.get(race, ""))
		var is_v7_rig: bool = is_v7_human_rig_eligible(race, mod_baseline)
		var rig_route_v: String = RIG_ROUTE_V7_HUMAN if is_v7_rig else RIG_ROUTE_BESPOKE_SPECIES

		var d := _pick_dye(rng, pool, cohort_rule)
		var anchor: Vector3 = anchors.get(culture, Vector3.ZERO)

		var h_range: Array = cohort_rule.get("height_permille_range", [960, 1060]) as Array
		var h_lo: int = int(h_range[0]) if h_range.size() >= 2 else 960
		var h_hi: int = int(h_range[1]) if h_range.size() >= 2 else 1060
		var h_pm: int = rng.randi_range(mini(h_lo, h_hi), maxi(h_lo, h_hi))
		var head_pm: int = int(round(float(cohort_rule.get("head_scale_mul", 1.0)) * 1000.0))
		var stoop_deg: float = float(cohort_rule.get("posture_stoop_deg", 0.0))

		var face_v := _pick_face_preset(rng, parent_race, cohort_rule)
		var hair_v := _pick_hairstyle(rng, race, culture, sex_v, sex_rule, cohort_rule)
		var hair_pal_v := _pick_hair_palette(rng, parent_race, cohort_v, cohort_rule)
		var beard_v := _pick_beard(rng, parent_race, sex_v, sex_rule, cohort_rule)
		var brow_v := _pick_eyebrow(rng, cohort_rule)
		var eye_v := _pick_simple_pool(rng, _eye_shapes, "almond_neutral_01")
		var nose_v := _pick_filtered_pool(rng, _nose_styles, cohort_rule.get("blocked_nose_style_ids", []) as Array, "straight_classic_01")
		var mouth_v := _pick_mouth_style(rng, parent_race, cohort_rule)
		var lip_v := _pick_lip_palette(rng, sex_rule, cohort_rule)
		var skin_v := _pick_skin_palette(rng, parent_race, cohort_rule)
		var iris_v := _pick_iris_palette(rng, parent_race, cohort_rule)

		var prof_v: String = "youth" if cohort_v == "child" else str(pool.role)
		var ov_id_v: String = ""
		var stat_v: String = ""
		var stat_hook_v: String = ""
		if profession_overlays.has(prof_v) and profession_overlays[prof_v] is Dictionary:
			var ov_d: Dictionary = profession_overlays[prof_v] as Dictionary
			ov_id_v = prof_v
			stat_v = str(ov_d.get("stat_profile_id", ""))
		if not stat_v.is_empty() and stat_profiles.has(stat_v) and stat_profiles[stat_v] is Dictionary:
			stat_hook_v = str((stat_profiles[stat_v] as Dictionary).get("scaling_hook", ""))
		var hostile_v: String = ""
		if not requested_hostile.is_empty() and cohort_v != "child":
			var allow_hostile_for_race: bool = (requested_hostile != "bandit_hideout") or is_pure_human_race(race)
			if allow_hostile_for_race and (hostile_profiles.is_empty() or hostile_profiles.has(requested_hostile)):
				hostile_v = requested_hostile

		ids[i] = id
		race_index[i] = r
		pool_index[i] = p
		dye_index[i] = d
		height_permille[i] = h_pm
		schedule_offset_h[i] = snappedf(rng.randf() * 3.0 - 1.5, 0.01)
		outfit_seed[i] = rng.randi_range(0, 1 << 30)
		var home_pt := anchor + _disc_rng(rng, HOME_RADIUS_M)
		var work_pt := anchor + _disc("%s|%s|work" % [culture, pool.role], WORK_RADIUS_M * 0.35) + _disc_rng(rng, WORK_RADIUS_M * 0.5)
		home[i] = home_pt
		work[i] = work_pt
		# Covered arcade/porch/awning cluster near each resident's daily district route
		var shelter_cluster := anchor + _disc("%s|shelter|%d" % [culture, i % 6], WORK_RADIUS_M * 0.42)
		shelter[i] = shelter_cluster if home_pt.distance_squared_to(work_pt) > 225.0 else home_pt.lerp(work_pt, 0.35)
		# Warm tavern hearth / lantern square anchor for evening & night social gathering
		tavern[i] = anchor + _disc("%s|tavern|%d" % [culture, i % 3], WORK_RADIUS_M * 0.22)
		role_kind[i] = Schedule.classify_role_kind(str(pool.role), cohort_v)
		var dye: Dictionary = dyes[d] if d >= 0 else {}
		primary_color[i] = _tint_fabric_color(Color.html(str(dye.get("fabricPrimary", "#6b6b6b"))), rng)
		secondary_color[i] = _tint_fabric_color(Color.html(str(dye.get("fabricTrim", "#c8b48a"))), rng)

		sex[i] = sex_v
		age_cohort[i] = cohort_v
		face_preset_id[i] = face_v
		hairstyle_id[i] = hair_v
		hair_palette_id[i] = hair_pal_v
		beard_id[i] = beard_v
		eyebrow_id[i] = brow_v
		eye_shape_id[i] = eye_v
		nose_style_id[i] = nose_v
		mouth_style_id[i] = mouth_v
		lip_palette_id[i] = lip_v
		iris_palette_id[i] = iris_v
		skin_palette_id[i] = skin_v
		head_scale_permille[i] = head_pm
		posture_stoop_deg[i] = stoop_deg
		profession_slot[i] = prof_v
		stat_profile_slot[i] = stat_v
		profession_overlay_id[i] = ov_id_v
		stat_profile_hook[i] = stat_hook_v
		hostile_variant_slot[i] = hostile_v
		rig_assembly_route[i] = rig_route_v
		v7_human_rig_eligible[i] = 1 if is_v7_rig else 0

		var loadout := _cohort_seven_slot_loadout(
			rng, race, culture, str(pool.factionId), str(pool.role), cohort_rule, sex_rule
		)
		var worn := PackedStringArray()
		for slot: String in Outfit.LOADOUT_ORDER:
			worn.append(loadout.get(slot, ""))
		worn_rows.append(worn)
		glove_id[i] = _pick_v7_glove(rng, str(pool.role), cohort_v, cohort_rule)
		has_rain_cloak[i] = 1 if (not str(loadout.get("cloak_backpiece", "")).is_empty() or str(loadout.get("headwear_hat", "")).to_lower().contains("hood")) else 0
		_index_by_id[id] = i

	loadout_columns.clear()
	for s: int in Outfit.LOADOUT_ORDER.size():
		var column := PackedStringArray()
		column.resize(resident_count)
		for i: int in resident_count:
			column[i] = worn_rows[i][s]
		loadout_columns.append(column)

	_deduplicate_adjacent_outfits(seed_value, age_cohorts_map, sex_rules_map)

	for i: int in resident_count:
		var worn_final := PackedStringArray()
		for s: int in Outfit.LOADOUT_ORDER.size():
			worn_final.append(loadout_columns[s][i])
		var dye_f: Dictionary = dyes[dye_index[i]] if dye_index[i] >= 0 else {}
		var dye_id_f: String = str(dye_f.get("id", ""))
		outfit_signature[i] = _compute_outfit_signature(i, dye_id_f)
		has_rain_cloak[i] = 1 if (not loadout_columns[4][i].is_empty() or loadout_columns[5][i].to_lower().contains("hood")) else 0
		lines[i] = "%s|%s|%s|%s|%s|%s|%s|%d|%s|%s|%s|%s|%s|%s|%s|%s|%.2f|%s|%s" % [
			ids[i], race_of(i), culture_of(i), occupation_of(i), sex[i], age_cohort[i], dye_id_f,
			height_permille[i], hairstyle_id[i], hair_palette_id[i], beard_id[i], eyebrow_id[i],
			eye_shape_id[i], nose_style_id[i], mouth_style_id[i], lip_palette_id[i],
			schedule_offset_h[i], ",".join(worn_final), glove_id[i],
		]
	digest = "\n".join(lines).sha256_text()
	_gen_slot_opts_cache.clear()
	_gen_role_match_cache.clear()
	_gen_blocked_match_cache.clear()
	_gen_pref_match_cache.clear()
	return true


func index_of(id: String) -> int:
	return int(_index_by_id.get(id, -1))


func race_of(i: int) -> String:
	return races[race_index[i]]


func parent_race_of(i: int) -> String:
	return str(_parent_race_by_id.get(race_of(i), "human"))


func culture_of(i: int) -> String:
	return pools[pool_index[i]].cultureId


func occupation_of(i: int) -> String:
	return pools[pool_index[i]].role


func faction_of(i: int) -> String:
	return pools[pool_index[i]].factionId


func dye_of(i: int) -> Dictionary:
	return dyes[dye_index[i]] if dye_index[i] >= 0 else {}


func sex_of(i: int) -> String:
	return sex[i]


func age_cohort_of(i: int) -> String:
	return age_cohort[i]


func hairstyle_of(i: int) -> String:
	return hairstyle_id[i]


func hair_palette_of(i: int) -> String:
	return hair_palette_id[i]


func beard_of(i: int) -> String:
	return beard_id[i]


func eyebrow_of(i: int) -> String:
	return eyebrow_id[i]


func eye_shape_of(i: int) -> String:
	return eye_shape_id[i]


func nose_style_of(i: int) -> String:
	return nose_style_id[i]


func mouth_style_of(i: int) -> String:
	return mouth_style_id[i]


func lip_palette_of(i: int) -> String:
	return lip_palette_id[i]


func head_scale_of(i: int) -> float:
	return float(head_scale_permille[i]) * 0.001


func posture_stoop_of(i: int) -> float:
	return posture_stoop_deg[i]


func profession_slot_of(i: int) -> String:
	return profession_slot[i]


func stat_profile_slot_of(i: int) -> String:
	return stat_profile_slot[i]


func profession_overlay_id_of(i: int) -> String:
	return profession_overlay_id[i] if (i >= 0 and i < profession_overlay_id.size()) else ""


func stat_profile_hook_of(i: int) -> String:
	return stat_profile_hook[i] if (i >= 0 and i < stat_profile_hook.size()) else ""


func hostile_variant_slot_of(i: int) -> String:
	return hostile_variant_slot[i]


func rig_assembly_route_of(i: int) -> String:
	return rig_assembly_route[i] if (i >= 0 and i < rig_assembly_route.size()) else RIG_ROUTE_V7_HUMAN


func is_v7_human_rig_of(i: int) -> bool:
	return (v7_human_rig_eligible[i] == 1) if (i >= 0 and i < v7_human_rig_eligible.size()) else true


func loadout_of(i: int, slots: Array = Outfit.LOADOUT_ORDER) -> Dictionary:
	var out := {}
	for s: int in Outfit.LOADOUT_ORDER.size():
		var slot: String = Outfit.LOADOUT_ORDER[s]
		if slots.has(slot) and not loadout_columns[s][i].is_empty():
			out[slot] = loadout_columns[s][i]
	return out


## Full 8-slot V7 wardrobe loadout including canonical C-grip gloves when worn.
func loadout_v7_of(i: int) -> Dictionary:
	var out := loadout_of(i, Outfit.LOADOUT_ORDER)
	if i >= 0 and i < glove_id.size() and not glove_id[i].is_empty():
		out["gloves"] = glove_id[i]
	return out


func glove_of(i: int) -> String:
	return glove_id[i] if (i >= 0 and i < glove_id.size()) else ""


func outfit_signature_of(i: int) -> String:
	return outfit_signature[i] if (i >= 0 and i < outfit_signature.size()) else ""


func role_kind_of(i: int) -> int:
	return int(role_kind[i]) if (i >= 0 and i < role_kind.size()) else Schedule.RoleKind.CIVILIAN


## Measures unique everyday outfit signatures among residents gathered near `center`.
func get_plaza_outfit_diversity(center: Vector3, radius_m: float = 45.0) -> Dictionary:
	var r_sq := radius_m * radius_m
	var total := 0
	var unique_sigs: Dictionary = {}
	var unique_dyes: Dictionary = {}
	var unique_uppers: Dictionary = {}
	var with_gloves := 0
	var with_cloaks := 0
	for i: int in count:
		if work[i].distance_squared_to(center) <= r_sq or home[i].distance_squared_to(center) <= r_sq:
			total += 1
			unique_sigs[outfit_signature[i]] = true
			unique_dyes[str(dye_of(i).get("id", ""))] = true
			if not loadout_columns[0][i].is_empty():
				unique_uppers[loadout_columns[0][i]] = true
			if not glove_id[i].is_empty():
				with_gloves += 1
			if has_rain_cloak[i] == 1:
				with_cloaks += 1
	return {
		"sampled_count": total,
		"unique_outfit_signatures": unique_sigs.size(),
		"unique_ratio": float(unique_sigs.size()) / maxf(1.0, float(total)),
		"unique_dye_palettes": unique_dyes.size(),
		"unique_upper_garments": unique_uppers.size(),
		"gloves_worn_count": with_gloves,
		"cloaks_worn_count": with_cloaks,
	}


## Canonical identity for one resident. Never includes tier or presentation.
func identity_of(i: int) -> Dictionary:
	return {
		"npc_id": ids[i], "race_id": race_of(i), "culture_id": culture_of(i),
		"occupation": occupation_of(i), "faction_id": faction_of(i),
		"settlement_archetype": settlement_archetype,
		"sex": sex[i], "age_cohort": age_cohort[i],
		"dye_palette_id": str(dye_of(i).get("id", "")), "height_permille": height_permille[i],
		"head_scale_permille": head_scale_permille[i], "posture_stoop_deg": posture_stoop_deg[i],
		"face_preset_id": face_preset_id[i], "hairstyle_id": hairstyle_id[i],
		"hair_palette_id": hair_palette_id[i], "beard_id": beard_id[i],
		"eyebrow_id": eyebrow_id[i], "eye_shape_id": eye_shape_id[i],
		"nose_style_id": nose_style_id[i], "mouth_style_id": mouth_style_id[i],
		"lip_palette_id": lip_palette_id[i], "iris_palette_id": iris_palette_id[i],
		"skin_palette_id": skin_palette_id[i],
		"profession_slot": profession_slot[i],
		"stat_profile_slot": stat_profile_slot[i],
		"profession_overlay_id": profession_overlay_id_of(i),
		"stat_profile_hook": stat_profile_hook_of(i),
		"hostile_variant_slot": hostile_variant_slot[i],
		"rig_assembly_route": rig_assembly_route[i],
		"v7_human_rig_eligible": v7_human_rig_eligible[i] == 1,
		"schedule_offset_h": schedule_offset_h[i], "outfit_seed": outfit_seed[i],
		"home": home[i], "work": work[i], "loadout": loadout_of(i),
	}


func get_demographic_summary() -> Dictionary:
	var by_cohort := {}
	var by_sex := {}
	var by_race := {}
	var elder_hair_ids: Array = demographic_rules.get("elder_hairstyle_ids", ["elder_receding_15"]) as Array
	var silver_ids: Array = demographic_rules.get("silver_grey_hair_palette_ids", []) as Array
	var female_beard_races: Array = ((demographic_rules.get("sex_rules", {}) as Dictionary).get("female", {}) as Dictionary).get("beard_allowed_parent_races", ["dwarf"]) as Array
	var child_with_beard := 0
	var child_with_elder_hair := 0
	var female_with_beard := 0
	var non_dwarf_female_beard := 0
	var child_height_violation := 0
	var elder_total := 0
	var elder_silver := 0
	var v7_human_rig_count := 0
	var bespoke_species_rig_count := 0
	var v7_boundary_violations := 0
	for i: int in count:
		var c: String = age_cohort[i]
		var s: String = sex[i]
		var r: String = race_of(i)
		var pr: String = parent_race_of(i)
		var mb: String = str(_modular_baseline_by_id.get(r, ""))
		var route_s: String = rig_assembly_route_of(i)
		if route_s == RIG_ROUTE_V7_HUMAN:
			v7_human_rig_count += 1
			if is_bespoke_demihuman_or_monster_race(r, mb):
				v7_boundary_violations += 1
		else:
			bespoke_species_rig_count += 1
		by_cohort[c] = int(by_cohort.get(c, 0)) + 1
		by_sex[s] = int(by_sex.get(s, 0)) + 1
		by_race[r] = int(by_race.get(r, 0)) + 1
		var has_beard := not beard_id[i].is_empty()
		if c == "child":
			if has_beard:
				child_with_beard += 1
			if elder_hair_ids.has(hairstyle_id[i]):
				child_with_elder_hair += 1
			if float(height_permille[i]) * 0.001 >= 0.78:
				child_height_violation += 1
		if s == "female" and has_beard:
			female_with_beard += 1
			if not female_beard_races.has(pr):
				non_dwarf_female_beard += 1
		if c == "elder":
			elder_total += 1
			if silver_ids.has(hair_palette_id[i]):
				elder_silver += 1
	var cohort_ratios := {}
	var sex_ratios := {}
	var denom: float = maxf(1.0, float(count))
	for ck: Variant in by_cohort.keys():
		cohort_ratios[str(ck)] = float(by_cohort[ck]) / denom
	for sk: Variant in by_sex.keys():
		sex_ratios[str(sk)] = float(by_sex[sk]) / denom
	return {
		"settlement_archetype": settlement_archetype,
		"resident_count": count,
		"by_age_cohort": by_cohort,
		"age_cohort_ratios": cohort_ratios,
		"by_sex": by_sex,
		"sex_ratios": sex_ratios,
		"unique_races": by_race.size(),
		"by_race": by_race,
		"child_with_beard": child_with_beard,
		"child_with_elder_hair": child_with_elder_hair,
		"female_with_beard": female_with_beard,
		"non_dwarf_female_beard": non_dwarf_female_beard,
		"child_height_violation": child_height_violation,
		"elder_silver_hair_ratio": float(elder_silver) / maxf(1.0, float(elder_total)),
		"v7_human_rig_count": v7_human_rig_count,
		"bespoke_species_rig_count": bespoke_species_rig_count,
		"v7_boundary_violations": v7_boundary_violations,
		"forbidden_combo_count": child_with_beard + child_with_elder_hair + non_dwarf_female_beard + child_height_violation + v7_boundary_violations,
	}


func clear() -> void:
	_resize(0)
	_index_by_id.clear()
	count = 0
	digest = ""


func _resize(n: int) -> void:
	# Packed columns are value types, so resize each member in place.
	ids.resize(n)
	race_index.resize(n)
	pool_index.resize(n)
	dye_index.resize(n)
	height_permille.resize(n)
	schedule_offset_h.resize(n)
	outfit_seed.resize(n)
	home.resize(n)
	work.resize(n)
	shelter.resize(n)
	tavern.resize(n)
	role_kind.resize(n)
	has_rain_cloak.resize(n)
	glove_id.resize(n)
	outfit_signature.resize(n)
	primary_color.resize(n)
	secondary_color.resize(n)
	sex.resize(n)
	age_cohort.resize(n)
	face_preset_id.resize(n)
	hairstyle_id.resize(n)
	hair_palette_id.resize(n)
	beard_id.resize(n)
	eyebrow_id.resize(n)
	eye_shape_id.resize(n)
	nose_style_id.resize(n)
	mouth_style_id.resize(n)
	lip_palette_id.resize(n)
	iris_palette_id.resize(n)
	skin_palette_id.resize(n)
	head_scale_permille.resize(n)
	posture_stoop_deg.resize(n)
	profession_slot.resize(n)
	stat_profile_slot.resize(n)
	profession_overlay_id.resize(n)
	stat_profile_hook.resize(n)
	hostile_variant_slot.resize(n)
	rig_assembly_route.resize(n)
	v7_human_rig_eligible.resize(n)
	loadout_columns.clear()
	for slot: String in Outfit.LOADOUT_ORDER:
		var column := PackedStringArray()
		column.resize(n)
		loadout_columns.append(column)


func _load_catalogs() -> void:
	if not races.is_empty() and not demographic_rules.is_empty():
		return
	demographic_rules = _read_json(DEMOGRAPHIC_RULES_PATH)
	_v7_presets_loaded = false
	_ensure_v7_presets_loaded()
	_profiles_loaded = false
	_ensure_profiles_loaded()
	var bake := _read_json(Wardrobe.BAKE_PATH)
	var known: Array = (bake.get("races", {}) as Dictionary).keys()
	known.sort()
	races = PackedStringArray(known)

	var body := _read_json(BODY_PROFILES_PATH)
	var race_profiles: Dictionary = body.get("raceProfiles", {}) as Dictionary
	_modular_baseline_by_id.clear()
	for r_id: Variant in race_profiles.keys():
		if race_profiles[r_id] is Dictionary:
			var rp_d: Dictionary = race_profiles[r_id] as Dictionary
			_parent_race_by_id[str(r_id)] = str(rp_d.get("parentRaceId", "human"))
			_modular_baseline_by_id[str(r_id)] = str(rp_d.get("modularBaseline", "standard_humanoid_core"))

	# Guard against external monstrous/beastkin/demihuman IDs leaking into town crowd races
	var filtered_known: Array = []
	for kr: Variant in known:
		var ks: String = str(kr)
		if race_profiles.has(ks) or is_v7_human_rig_eligible(ks):
			filtered_known.append(ks)
	races = PackedStringArray(filtered_known)

	var wardrobe := _read_json(WARDROBE_PATH)
	var palette := _read_json(PALETTE_PATH)
	var face_profiles := _read_json(FACE_PROFILES_PATH)
	_skin_palettes = (palette.get("skinPalettes", []) as Array).duplicate(true)
	_hair_palettes = (palette.get("hairPalettes", []) as Array).duplicate(true)
	_iris_palettes = (palette.get("eyeIrisPalettes", []) as Array).duplicate(true)
	_face_presets = (palette.get("facePresets", []) as Array).duplicate(true)
	_hairstyles = (palette.get("hairstyles", []) as Array).duplicate(true)
	_eyebrows = (palette.get("eyebrows", []) as Array).duplicate(true)
	_beards = (palette.get("beards", []) as Array).duplicate(true)
	_eye_shapes = _dict_to_weighted_pool(face_profiles.get("eyeShapes", {}) as Dictionary, 10)
	_nose_styles = _dict_to_weighted_pool(face_profiles.get("noseStyles", {}) as Dictionary, 10)
	_mouth_styles = _dict_to_weighted_pool(face_profiles.get("mouthStyles", {}) as Dictionary, 10)
	_append_missing_pool_entries(_face_presets, face_profiles.get("facePresets", {}) as Dictionary, 10)
	_append_missing_pool_entries(_hairstyles, face_profiles.get("hairstyles", {}) as Dictionary, 10)
	_append_missing_pool_entries(_eyebrows, face_profiles.get("eyebrows", {}) as Dictionary, 10)
	_append_missing_pool_entries(_beards, face_profiles.get("beards", {}) as Dictionary, 8)
	_lip_palettes = []
	for lp: Dictionary in CosmeticsV7.OPTION3_LIP_COLORS:
		_lip_palettes.append({"id": str(lp["id"]), "weight": 10})

	var dye_ids := {}
	dyes.clear()
	for raw: Variant in palette.get("regionalDyePalettes", []):
		if raw is Dictionary and not str(raw.get("id", "")).is_empty():
			dye_ids[raw.id] = dyes.size()
			dyes.append(raw)
	pools.clear()
	for raw: Variant in wardrobe.get("culturalPools", []):
		# Named-office pools (the chancellor) are never drawn for residents.
		if not raw is Dictionary or raw.get("role") == "chancellor":
			continue
		var pool: Dictionary = raw.duplicate(true)
		var weights: Array = []
		for entry: Dictionary in pool.get("raceWeights", []):
			if races.has(str(entry.get("raceId", ""))):
				weights.append(entry)
		pool.raceWeights = weights
		var palettes: Array[int] = []
		for dye_id: Variant in pool.get("paletteSets", []):
			if dye_ids.has(dye_id):
				palettes.append(dye_ids[dye_id])
		pool["_dyes"] = palettes
		pools.append(pool)
	pools.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return "%s/%s" % [a.cultureId, a.role] < "%s/%s" % [b.cultureId, b.role])


static func _dict_to_weighted_pool(source: Dictionary, default_weight: int = 10) -> Array:
	var out: Array = []
	var keys: Array = source.keys()
	keys.sort()
	for k_raw: Variant in keys:
		var k: String = str(k_raw).strip_edges()
		if k.is_empty():
			continue
		var entry: Dictionary = {}
		if source[k_raw] is Dictionary:
			entry = (source[k_raw] as Dictionary).duplicate(true)
		entry["id"] = k
		entry["weight"] = int(entry.get("weight", default_weight))
		out.append(entry)
	return out


static func _append_missing_pool_entries(target: Array, source: Dictionary, default_weight: int = 10) -> void:
	var existing: Dictionary = {}
	for item_raw: Variant in target:
		if item_raw is Dictionary and (item_raw as Dictionary).get("id", null) != null:
			existing[str((item_raw as Dictionary)["id"])] = true
	var keys: Array = source.keys()
	keys.sort()
	for k_raw: Variant in keys:
		var k: String = str(k_raw).strip_edges()
		if k.is_empty() or existing.has(k):
			continue
		var entry: Dictionary = {}
		if source[k_raw] is Dictionary:
			entry = (source[k_raw] as Dictionary).duplicate(true)
		entry["id"] = k
		entry["weight"] = int(entry.get("weight", default_weight))
		target.append(entry)
		existing[k] = true


func _pick_ratio_key(rng: RandomNumberGenerator, ordered_keys: Array, ratios: Dictionary, fallback: String) -> String:
	var total := 0
	var weights: Array[int] = []
	for k_v: Variant in ordered_keys:
		var k: String = str(k_v)
		var w: int = maxi(0, int(round(float(ratios.get(k, 0.0)) * 10000.0)))
		weights.append(w)
		total += w
	if total <= 0:
		return fallback
	var roll: int = rng.randi_range(0, total - 1)
	for idx: int in range(ordered_keys.size()):
		roll -= weights[idx]
		if roll < 0:
			return str(ordered_keys[idx])
	return str(ordered_keys[ordered_keys.size() - 1]) if not ordered_keys.is_empty() else fallback


func _weighted_culture(rng: RandomNumberGenerator, cultures: Array, share_map: Dictionary, available: Dictionary, total: int) -> String:
	if total <= 0:
		return str(available.keys()[0])
	var roll := rng.randi_range(0, total - 1)
	for culture_v: Variant in cultures:
		var culture: String = str(culture_v)
		if not available.has(culture):
			continue
		roll -= int(share_map.get(culture, 0))
		if roll < 0:
			return culture
	return str(available.keys()[0])


func _pick_race_for_archetype(
	rng: RandomNumberGenerator,
	pool: Dictionary,
	arch_race_dist: Dictionary,
	diaspora_permille: int,
	allowed_races: PackedStringArray = PackedStringArray()
) -> String:
	var candidate_races: PackedStringArray = allowed_races if not allowed_races.is_empty() else races
	if rng.randi_range(0, 999) < diaspora_permille:
		return ""
	if not arch_race_dist.is_empty():
		var total := 0
		var entries: Array[Array] = []
		for r_id: String in candidate_races:
			var base_w: int = int(arch_race_dist.get(r_id, 0))
			if base_w <= 0:
				continue
			# Blend settlement archetype race ratio with cultural pool affinity.
			var cult_mul := 1
			for pw: Dictionary in pool.raceWeights:
				if str(pw.get("raceId", "")) == r_id:
					cult_mul = 2
					break
			var eff_w := base_w * cult_mul
			entries.append([r_id, eff_w])
			total += eff_w
		if total > 0:
			var roll := rng.randi_range(0, total - 1)
			for row: Array in entries:
				roll -= int(row[1])
				if roll < 0:
					return str(row[0])
	if pool.raceWeights.is_empty():
		return ""
	var p_total := 0
	var p_entries: Array[Dictionary] = []
	for entry: Dictionary in pool.raceWeights:
		var erid: String = str(entry.raceId)
		if candidate_races.has(erid):
			p_entries.append(entry)
			p_total += int(entry.weight)
	if p_entries.is_empty():
		return ""
	var p_roll := rng.randi_range(0, maxi(p_total - 1, 0))
	for entry: Dictionary in p_entries:
		p_roll -= int(entry.weight)
		if p_roll < 0:
			return str(entry.raceId)
	return str(p_entries[0].raceId)


func _pick_dye(rng: RandomNumberGenerator, pool: Dictionary, cohort_rule: Dictionary) -> int:
	var choices: Array = pool.get("_dyes", [])
	var pref_dyes: Array = cohort_rule.get("preferred_dye_palette_ids", []) as Array
	if dyes.is_empty():
		return -1
	# Mix cultural pool dyes (72%) with full 27-palette cosmopolitan everyday dyes (28%)
	# so town markets and plazas show rich varied textiles instead of uniform color clones.
	if choices.is_empty() or (dyes.size() > choices.size() and rng.randi_range(0, 99) < 28):
		var total_all := 0
		var weights_all: Array[int] = []
		for d_idx: int in range(dyes.size()):
			var w := maxi(1, int(dyes[d_idx].get("weight", 1)))
			if not pref_dyes.is_empty() and pref_dyes.has(str(dyes[d_idx].get("id", ""))):
				w *= 3
			weights_all.append(w)
			total_all += w
		var roll_all := rng.randi_range(0, maxi(total_all - 1, 0))
		for idx: int in range(dyes.size()):
			roll_all -= weights_all[idx]
			if roll_all < 0:
				return idx
		return 0
	var total := 0
	var weights: Array[int] = []
	for d: int in choices:
		var w := maxi(1, int(dyes[d].get("weight", 1)))
		if not pref_dyes.is_empty() and pref_dyes.has(str(dyes[d].get("id", ""))):
			w *= 3
		weights.append(w)
		total += w
	var roll := rng.randi_range(0, maxi(total - 1, 0))
	for idx: int in range(choices.size()):
		roll -= weights[idx]
		if roll < 0:
			return int(choices[idx])
	return int(choices[0])


static func _tint_fabric_color(base: Color, rng: RandomNumberGenerator) -> Color:
	var h := fposmod(base.h + rng.randf_range(-0.032, 0.032), 1.0)
	var s := clampf(base.s + rng.randf_range(-0.07, 0.07), 0.06, 0.92)
	var v := clampf(base.v + rng.randf_range(-0.07, 0.07), 0.14, 0.95)
	return Color.from_hsv(h, s, v, base.a)


func _pick_weighted_entries(rng: RandomNumberGenerator, entries: Array, fallback: String) -> String:
	if entries.is_empty():
		return fallback
	var total := 0
	for e_v: Variant in entries:
		var e: Dictionary = e_v as Dictionary
		total += maxi(1, int(e.get("_w", e.get("weight", 1))))
	if total <= 0:
		return str((entries[0] as Dictionary).get("id", fallback))
	var roll := rng.randi_range(0, total - 1)
	for e_v: Variant in entries:
		var e: Dictionary = e_v as Dictionary
		roll -= maxi(1, int(e.get("_w", e.get("weight", 1))))
		if roll < 0:
			return str(e.get("id", fallback))
	return str((entries[entries.size() - 1] as Dictionary).get("id", fallback))


func _filter_parent_race(items: Array, parent_race: String) -> Array:
	var out: Array = []
	for item_v: Variant in items:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var allowed: Array = item.get("allowedParentRaces", []) as Array
		if allowed.is_empty() or allowed.has(parent_race):
			out.append(item)
	return out if not out.is_empty() else items


func _pick_face_preset(rng: RandomNumberGenerator, parent_race: String, cohort_rule: Dictionary) -> String:
	var blocked: Array = cohort_rule.get("blocked_face_preset_ids", []) as Array
	var preferred: Array = cohort_rule.get("preferred_face_preset_ids", []) as Array
	var candidates: Array = []
	for item: Dictionary in _filter_parent_race(_face_presets, parent_race):
		var fid: String = str(item.get("id", ""))
		if fid.is_empty() or blocked.has(fid):
			continue
		var w := maxi(1, int(item.get("weight", 10)))
		if preferred.has(fid):
			w *= 2
		candidates.append({"id": fid, "_w": w})
	return _pick_weighted_entries(rng, candidates, "face_oval_balanced_01")


func _pick_hairstyle(
	rng: RandomNumberGenerator,
	race: String,
	culture: String,
	sex_v: String,
	sex_rule: Dictionary,
	cohort_rule: Dictionary
) -> String:
	var blocked_cohort: Array = cohort_rule.get("blocked_hairstyle_ids", []) as Array
	var blocked_sex: Array = sex_rule.get("blocked_hairstyle_ids", []) as Array
	if race == "c2_rc_race_sporelight_myconid_kin":
		if not blocked_cohort.has("shaved_close_07") and not blocked_sex.has("shaved_close_07"):
			return "shaved_close_07"
		return "short_crop_01"
	var pref_cohort: Array = cohort_rule.get("preferred_hairstyle_ids", []) as Array
	var pref_sex: Array = sex_rule.get("preferred_hairstyle_ids", []) as Array
	var candidates: Array = []
	for item_v: Variant in _hairstyles:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var hid: String = str(item.get("id", ""))
		if hid.is_empty() or blocked_cohort.has(hid) or blocked_sex.has(hid):
			continue
		var w := maxi(1, int(item.get("weight", 10)))
		var ctags: Array = item.get("cultureTags", []) as Array
		if ctags.has(culture):
			w *= 2
		if pref_cohort.has(hid):
			w *= 3
		if pref_sex.has(hid):
			w *= 2
		candidates.append({"id": hid, "_w": w})
	var fb_map: Dictionary = cohort_rule.get("fallback_hairstyle_by_sex", {}) as Dictionary
	var fb: String = str(fb_map.get(sex_v, "short_crop_01"))
	return _pick_weighted_entries(rng, candidates, fb)


func _pick_hair_palette(rng: RandomNumberGenerator, parent_race: String, cohort_v: String, cohort_rule: Dictionary) -> String:
	var silver_prob: float = float(cohort_rule.get("silver_hair_probability", 0.0))
	var silver_ids: Array = cohort_rule.get("silver_hair_palette_ids", []) as Array
	if cohort_v == "elder" and not silver_ids.is_empty() and rng.randf() < silver_prob:
		return str(silver_ids[rng.randi_range(0, silver_ids.size() - 1)])
	var sp_prob: float = float(cohort_rule.get("salt_and_pepper_probability", 0.0))
	var sp_ids: Array = cohort_rule.get("salt_and_pepper_hair_palette_ids", []) as Array
	if not sp_ids.is_empty() and rng.randf() < sp_prob:
		return str(sp_ids[rng.randi_range(0, sp_ids.size() - 1)])
	var blocked: Array = cohort_rule.get("blocked_hair_palette_ids", []) as Array
	var candidates: Array = []
	for item: Dictionary in _filter_parent_race(_hair_palettes, parent_race):
		var pid: String = str(item.get("id", ""))
		if pid.is_empty() or blocked.has(pid):
			continue
		candidates.append({"id": pid, "_w": maxi(1, int(item.get("weight", 10)))})
	var fb: String = str(cohort_rule.get("fallback_hair_palette_id", "hair_chestnut_warm"))
	return _pick_weighted_entries(rng, candidates, fb)


func _pick_beard(
	rng: RandomNumberGenerator,
	parent_race: String,
	sex_v: String,
	sex_rule: Dictionary,
	cohort_rule: Dictionary
) -> String:
	# Strictly zero beards on children and females across generated town crowds.
	if not bool(cohort_rule.get("beard_allowed", true)) or sex_v == "female":
		return ""
	var allowed_parent_races: Array = sex_rule.get("beard_allowed_parent_races", []) as Array
	var sex_allows := bool(sex_rule.get("beard_allowed", false))
	if not sex_allows and not allowed_parent_races.has(parent_race):
		return ""
	var prob: float = float(cohort_rule.get("beard_probability", 0.35))
	if parent_race == "dwarf":
		prob = maxf(prob, float(sex_rule.get("dwarven_beard_probability", 0.86)))
	elif parent_race == "elf":
		prob = minf(prob, float(sex_rule.get("elven_beard_probability", 0.05)))
	if rng.randf() >= prob:
		return ""
	var allowed_ids: Array = cohort_rule.get("allowed_beard_ids", []) as Array
	var pref_ids: Array = cohort_rule.get("preferred_beard_ids", []) as Array
	var candidates: Array = []
	for item: Dictionary in _filter_parent_race(_beards, parent_race):
		var raw_id: Variant = item.get("id", null)
		if raw_id == null:
			continue
		var bid: String = str(raw_id).strip_edges()
		if bid.is_empty():
			continue
		if not allowed_ids.is_empty() and not allowed_ids.has(bid):
			continue
		var w := maxi(1, int(item.get("weight", 10)))
		if pref_ids.has(bid):
			w *= 3
		candidates.append({"id": bid, "_w": w})
	if candidates.is_empty():
		return ""
	return _pick_weighted_entries(rng, candidates, "")


func _pick_eyebrow(rng: RandomNumberGenerator, cohort_rule: Dictionary) -> String:
	var blocked: Array = cohort_rule.get("blocked_eyebrow_ids", []) as Array
	var pref: Array = cohort_rule.get("preferred_eyebrow_ids", []) as Array
	var candidates: Array = []
	for item_v: Variant in _eyebrows:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var bid: String = str(item.get("id", ""))
		if bid.is_empty() or blocked.has(bid):
			continue
		var w := maxi(1, int(item.get("weight", 10)))
		if pref.has(bid):
			w *= 3
		candidates.append({"id": bid, "_w": w})
	return _pick_weighted_entries(rng, candidates, "straight_02")


func _pick_simple_pool(rng: RandomNumberGenerator, pool: Array, fallback: String) -> String:
	return _pick_weighted_entries(rng, pool, fallback)


func _pick_filtered_pool(rng: RandomNumberGenerator, pool: Array, blocked: Array, fallback: String) -> String:
	var candidates: Array = []
	for item_v: Variant in pool:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var pid: String = str(item.get("id", ""))
		if pid.is_empty() or blocked.has(pid):
			continue
		candidates.append({"id": pid, "_w": maxi(1, int(item.get("weight", 10)))})
	return _pick_weighted_entries(rng, candidates, fallback)


func _pick_mouth_style(rng: RandomNumberGenerator, parent_race: String, cohort_rule: Dictionary) -> String:
	var blocked: Array = cohort_rule.get("blocked_mouth_style_ids", []) as Array
	var candidates: Array = []
	for item_v: Variant in _mouth_styles:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var mid: String = str(item.get("id", ""))
		if mid.is_empty() or blocked.has(mid):
			continue
		var w := maxi(1, int(item.get("weight", 10)))
		if mid == "fanged_orcish_05":
			w = 28 if parent_race == "half_orc" else 2
		candidates.append({"id": mid, "_w": w})
	return _pick_weighted_entries(rng, candidates, "balanced_neutral_01")


func _pick_lip_palette(rng: RandomNumberGenerator, sex_rule: Dictionary, cohort_rule: Dictionary) -> String:
	var allowed: Array = cohort_rule.get("allowed_option3_lip_color_ids", []) as Array
	var pref: Array = sex_rule.get("preferred_lip_color_ids", []) as Array
	var candidates: Array = []
	for item_v: Variant in _lip_palettes:
		var item: Dictionary = item_v as Dictionary
		var lid: String = str(item.get("id", ""))
		if not allowed.is_empty() and not allowed.has(lid):
			continue
		var w := 24 if pref.has(lid) else 10
		candidates.append({"id": lid, "_w": w})
	return _pick_weighted_entries(rng, candidates, "natural_warm")


func _pick_skin_palette(rng: RandomNumberGenerator, parent_race: String, cohort_rule: Dictionary) -> String:
	var blocked: Array = cohort_rule.get("blocked_skin_palette_ids", []) as Array
	var bright: Array = cohort_rule.get("bright_skin_palette_ids", []) as Array
	var candidates: Array = []
	for item: Dictionary in _filter_parent_race(_skin_palettes, parent_race):
		var sid: String = str(item.get("id", ""))
		if sid.is_empty() or blocked.has(sid):
			continue
		var w := maxi(1, int(item.get("weight", 10)))
		if bright.has(sid):
			w *= 3
		candidates.append({"id": sid, "_w": w})
	return _pick_weighted_entries(rng, candidates, "skin_warm_ochre_04")


func _pick_iris_palette(rng: RandomNumberGenerator, parent_race: String, cohort_rule: Dictionary) -> String:
	var bright: Array = cohort_rule.get("bright_iris_palette_ids", []) as Array
	var candidates: Array = []
	for item: Dictionary in _filter_parent_race(_iris_palettes, parent_race):
		var iid: String = str(item.get("id", ""))
		if iid.is_empty():
			continue
		var w := maxi(1, int(item.get("weight", 10)))
		if bright.has(iid):
			w *= 3
		candidates.append({"id": iid, "_w": w})
	return _pick_weighted_entries(rng, candidates, "iris_harbor_blue")


static func _matches_any_keyword(text: String, keywords: Array) -> bool:
	if keywords.is_empty():
		return false
	var low := text.to_lower()
	for kw_v: Variant in keywords:
		var kw := str(kw_v).to_lower()
		if not kw.is_empty() and low.contains(kw):
			return true
	return false


func _cached_slot_options(race_id: String, slot: String) -> Array:
	var key := "%s|%s" % [race_id, slot]
	if _gen_slot_opts_cache.has(key):
		return _gen_slot_opts_cache[key] as Array
	var opts: Array = Outfit.slot_options(race_id, slot)
	_gen_slot_opts_cache[key] = opts
	return opts


func _cached_role_match(rid: String, role_s: String, role_kw: Array) -> bool:
	var key := "%s|%s" % [role_s, rid]
	var hit: Variant = _gen_role_match_cache.get(key, null)
	if hit != null:
		return bool(hit)
	var m := _matches_any_keyword(rid, role_kw)
	_gen_role_match_cache[key] = m
	return m


func _cached_kw_match(cache: Dictionary, tag: String, rid: String, kws: Array) -> bool:
	if kws.is_empty():
		return false
	var key := "%s|%s" % [tag, rid]
	var hit: Variant = cache.get(key, null)
	if hit != null:
		return bool(hit)
	var m := _matches_any_keyword(rid, kws)
	cache[key] = m
	return m


func _cohort_seven_slot_loadout(
	rng: RandomNumberGenerator,
	race_id: String,
	culture: String,
	faction: String,
	role_s: String,
	cohort_rule: Dictionary,
	sex_rule: Dictionary
) -> Dictionary:
	var blocked_kw: Array = []
	blocked_kw.append_array(cohort_rule.get("blocked_outfit_keywords", []) as Array)
	blocked_kw.append_array(sex_rule.get("blocked_outfit_keywords", []) as Array)
	var pref_kw: Array = []
	pref_kw.append_array(cohort_rule.get("preferred_outfit_keywords", []) as Array)
	var role_kw: Array = ROLE_EVERYDAY_KEYWORDS.get(role_s, ROLE_EVERYDAY_KEYWORDS["civilian"]) as Array
	var blocked_tag := ",".join(PackedStringArray(blocked_kw)) if not blocked_kw.is_empty() else ""
	var pref_tag := ",".join(PackedStringArray(pref_kw)) if not pref_kw.is_empty() else ""
	var loadout := {}
	var chosen: Array[String] = []
	for slot: String in Outfit.LOADOUT_ORDER:
		var wear_permille: int = int(Outfit.LOADOUT_WEAR_PERMILLE[slot])
		# Slightly boost cloaks & hats on travelers/guards/merchants for rich everyday silhouette variety
		if slot == "cloak_backpiece" and role_s in ["guard", "ranger", "scout", "falconer", "merchant"]:
			wear_permille = mini(820, wear_permille + 220)
		elif slot == "headwear_hat" and role_s in ["merchant", "harbor", "civilian", "ranger"]:
			wear_permille = mini(780, wear_permille + 100)
		var is_core: bool = slot in ["upper_outfit", "lower_outfit", "footwear_shoes"]
		if not is_core and rng.randi_range(0, 999) >= wear_permille:
			continue
		var all_opts: Array = _cached_slot_options(race_id, slot)
		if all_opts.is_empty():
			continue
		var free: Array = []
		if not blocked_kw.is_empty():
			for opt: Dictionary in all_opts:
				if not _cached_kw_match(_gen_blocked_match_cache, blocked_tag, str(opt.get("id", "")), blocked_kw):
					free.append(opt)
		if free.is_empty():
			if is_core:
				free = all_opts
			else:
				continue
		var picked_id := _pick_non_conflicting_slot_item(rng, free, culture, faction, pref_tag, pref_kw, role_s, role_kw, chosen)
		if picked_id.is_empty() and is_core and free.size() < all_opts.size():
			picked_id = _pick_non_conflicting_slot_item(rng, all_opts, culture, faction, pref_tag, pref_kw, role_s, role_kw, chosen)
		if not picked_id.is_empty():
			loadout[slot] = picked_id
			chosen.append(picked_id)
	return loadout


func _pick_non_conflicting_slot_item(
	rng: RandomNumberGenerator,
	free: Array,
	culture: String,
	faction: String,
	pref_tag: String,
	pref_kw: Array,
	role_s: String,
	role_kw: Array,
	chosen: Array[String]
) -> String:
	var n_free := free.size()
	if n_free == 0:
		return ""
	var pool := free.duplicate()
	var weights := PackedInt32Array()
	weights.resize(n_free)
	var total := 0
	for idx: int in n_free:
		var row: Dictionary = pool[idx]
		var rid: String = str(row.get("id", ""))
		var tags: Array = row.get("cultures", [])
		# Balanced weighting: local culture stays distinctive (5x) while cosmopolitan
		# everyday garments still appear (2x) so neighboring residents diversify naturally.
		var w := 5 if (tags.has(culture) or tags.has(faction)) else 2
		if not pref_kw.is_empty() and _cached_kw_match(_gen_pref_match_cache, pref_tag, rid, pref_kw):
			w *= 2
		if _cached_role_match(rid, role_s, role_kw):
			w *= 2
		weights[idx] = w
		total += w
	while not pool.is_empty():
		var roll := rng.randi_range(0, maxi(total - 1, 0))
		var pick_idx := pool.size() - 1
		for idx: int in range(pool.size()):
			roll -= weights[idx]
			if roll < 0:
				pick_idx = idx
				break
		var pick: Dictionary = pool[pick_idx]
		var pid: String = str(pick.get("id", ""))
		var clear := true
		for prior: String in chosen:
			if not Wardrobe.conflict_reason(prior, pid).is_empty():
				clear = false
				break
		if clear:
			return pid
		total -= weights[pick_idx]
		pool.remove_at(pick_idx)
		weights.remove_at(pick_idx)
	return ""


func _pick_v7_glove(rng: RandomNumberGenerator, role_s: String, cohort_v: String, cohort_rule: Dictionary) -> String:
	var wear_pct := 25 if cohort_v == "child" else (82 if role_s in ["guard", "smith", "ranger", "scout"] else 62)
	if rng.randi_range(0, 99) >= wear_pct:
		return ""
	var blocked_kw: Array = cohort_rule.get("blocked_outfit_keywords", []) as Array
	var base_pool: Array = ROLE_GLOVE_POOL.get(role_s, ROLE_GLOVE_POOL["civilian"]) as Array
	var candidates: Array[String] = []
	for gid_v: Variant in base_pool:
		var gid: String = str(gid_v)
		if blocked_kw.is_empty() or not _matches_any_keyword(gid, blocked_kw):
			candidates.append(gid)
	if candidates.is_empty():
		for gid_v: Variant in Outfit.V7_DEFAULT_GLOVE_IDS:
			var gid: String = str(gid_v)
			if blocked_kw.is_empty() or not _matches_any_keyword(gid, blocked_kw):
				candidates.append(gid)
	if candidates.is_empty():
		return ""
	return candidates[rng.randi_range(0, candidates.size() - 1)]


func _compute_outfit_signature(i: int, dye_id: String) -> String:
	return "%s|%s|%s|%s|%s|%s|%s|%s|%s" % [
		loadout_columns[0][i],
		loadout_columns[1][i],
		loadout_columns[2][i],
		loadout_columns[3][i],
		loadout_columns[4][i],
		loadout_columns[5][i],
		loadout_columns[6][i],
		glove_id[i],
		dye_id,
	]


## Deterministic anti-clone spatial pass: ensures neighboring plaza/district NPCs
## never wear identical outfits while preserving 100% demographic & wardrobe validity.
func _deduplicate_adjacent_outfits(seed_value: int, age_cohorts_map: Dictionary, sex_rules_map: Dictionary) -> void:
	if count <= 1 or dyes.is_empty():
		return
	var cell_sigs: Dictionary = {} # "cx,cz" -> Dictionary(sig -> true)
	var cell_upper_dye: Dictionary = {} # "cx,cz" -> Dictionary("upper|dye" -> true)
	var rng := RandomNumberGenerator.new()
	for i: int in count:
		var wp := work[i]
		var cx := floori(wp.x / ANTI_CLONE_CELL_M)
		var cz := floori(wp.z / ANTI_CLONE_CELL_M)
		var ckey := "%d,%d" % [cx, cz]
		if not cell_sigs.has(ckey):
			cell_sigs[ckey] = {}
			cell_upper_dye[ckey] = {}
		var used_sigs: Dictionary = cell_sigs[ckey]
		var used_ud: Dictionary = cell_upper_dye[ckey]
		var dye_id: String = str(dyes[dye_index[i]].get("id", "")) if dye_index[i] >= 0 else ""
		var sig := _compute_outfit_signature(i, dye_id)
		var ud := "%s|%s" % [loadout_columns[0][i], dye_id]
		if not used_sigs.has(sig) and not used_ud.has(ud):
			used_sigs[sig] = true
			used_ud[ud] = true
			continue

		rng.seed = _seed_u63("%d|anticlone|%d" % [seed_value, i])
		var race_id := race_of(i)
		var cohort_v := age_cohort[i]
		var sex_v := sex[i]
		var cohort_rule: Dictionary = age_cohorts_map.get(cohort_v, {}) as Dictionary
		var sex_rule: Dictionary = sex_rules_map.get(sex_v, {}) as Dictionary
		var blocked_kw: Array = []
		blocked_kw.append_array(cohort_rule.get("blocked_outfit_keywords", []) as Array)
		blocked_kw.append_array(sex_rule.get("blocked_outfit_keywords", []) as Array)

		# 1. Try shifting dye palette across the 27-palette catalog for immediate visual distinction
		var best_d := dye_index[i]
		for attempt: int in range(dyes.size()):
			var cand_d := (dye_index[i] + 1 + attempt * 7 + (i % 5)) % dyes.size()
			var cand_dye_id := str(dyes[cand_d].get("id", ""))
			var cand_ud := "%s|%s" % [loadout_columns[0][i], cand_dye_id]
			var cand_sig := _compute_outfit_signature(i, cand_dye_id)
			if not used_sigs.has(cand_sig) and not used_ud.has(cand_ud):
				best_d = cand_d
				dye_id = cand_dye_id
				sig = cand_sig
				ud = cand_ud
				break
		if best_d != dye_index[i]:
			dye_index[i] = best_d
			primary_color[i] = _tint_fabric_color(Color.html(str(dyes[best_d].get("fabricPrimary", "#6b6b6b"))), rng)
			secondary_color[i] = _tint_fabric_color(Color.html(str(dyes[best_d].get("fabricTrim", "#c8b48a"))), rng)

		# 2. If still colliding in a dense plaza cell, swap an upper/cloak/headwear/glove piece cleanly
		if used_sigs.has(sig) or used_ud.has(ud):
			var chosen_other: Array[String] = []
			for s_other: int in range(1, Outfit.LOADOUT_ORDER.size()):
				if not loadout_columns[s_other][i].is_empty():
					chosen_other.append(loadout_columns[s_other][i])
			var upper_opts: Array = _cached_slot_options(race_id, "upper_outfit")
			for opt_v: Variant in upper_opts:
				var opt: Dictionary = opt_v as Dictionary
				var cand_up := str(opt.get("id", ""))
				if cand_up.is_empty() or cand_up == loadout_columns[0][i]:
					continue
				if not blocked_kw.is_empty() and _matches_any_keyword(cand_up, blocked_kw):
					continue
				var conflict := false
				for prior: String in chosen_other:
					if not Wardrobe.conflict_reason(prior, cand_up).is_empty():
						conflict = true
						break
				if conflict:
					continue
				var cand_ud := "%s|%s" % [cand_up, dye_id]
				if not used_ud.has(cand_ud):
					loadout_columns[0][i] = cand_up
					sig = _compute_outfit_signature(i, dye_id)
					ud = cand_ud
					break
		if used_sigs.has(sig):
			var alt_glove := _pick_v7_glove(rng, occupation_of(i), cohort_v, cohort_rule)
			if not alt_glove.is_empty() and alt_glove != glove_id[i]:
				glove_id[i] = alt_glove
				sig = _compute_outfit_signature(i, dye_id)

		used_sigs[sig] = true
		used_ud[ud] = true


func _disc(key: String, radius: float) -> Vector3:
	var angle := _unit(key + "|a") * TAU
	var dist := sqrt(_unit(key + "|r")) * radius
	return Vector3(snappedf(cos(angle) * dist, 0.01), 0.0, snappedf(sin(angle) * dist, 0.01))


func _disc_rng(rng: RandomNumberGenerator, radius: float) -> Vector3:
	var angle := rng.randf() * TAU
	var dist := sqrt(rng.randf()) * radius
	return Vector3(snappedf(cos(angle) * dist, 0.01), 0.0, snappedf(sin(angle) * dist, 0.01))

class_name WorldExpansionCatalogService
extends RefCounted

## Data-driven multi-dimensional biome, flora, structure, fauna, and camp asset
## resolution service for procedural world generation.
##
## Primary data sources:
## - res://data/full_catalog_biome_rules.json (12 canonical sub-biomes, aliases, tier weights)
## - res://data/wave_expansion_biome_catalog_v1.json (optional generated expansion pack index)

const DEFAULT_BIOME_RULES_PATH: String = "res://data/full_catalog_biome_rules.json"
const DEFAULT_EXPANSION_CATALOG_PATH: String = "res://data/wave_expansion_biome_catalog_v1.json"

const FNV1A_OFFSET_BASIS_32: int = 2166136261
const FNV1A_PRIME_32: int = 16777619
const LCG_MULT_32: int = 1664525
const LCG_INC_32: int = 1013904223
const U32_MASK: int = 0xffffffff

const AREA_TIER_POCKET: String = "pocket"
const AREA_TIER_EXPANSE: String = "expanse"
const AREA_TIER_HEARTLAND: String = "heartland"

const LAIR_TIER_T1: String = "T1_outpost"
const LAIR_TIER_T2: String = "T2_camp"
const LAIR_TIER_T3: String = "T3_stronghold"

const STRUCTURE_DOMAINS: Array[String] = [
	"buildings_civic",
	"buildings_rural",
	"settlement_layouts",
	"labyrinth_structures",
	"premises",
	"cultures",
	"subterranean",
]

const STRUCTURE_CATEGORIES: Array[String] = [
	"building",
	"complex",
]

const FLORA_DOMAINS: Array[String] = [
	"flora",
	"biomes",
]

const FAUNA_CATEGORIES: Array[String] = [
	"fauna",
	"pet",
	"creature",
]

const POCKET_STRUCTURE_TOKENS: Array[String] = [
	"shrine",
	"waystone",
	"wayshrine",
	"cairn",
	"ruin",
	"ruined",
	"camp",
	"campsite",
	"watchpost",
	"sentry",
	"hut",
	"shed",
	"cot",
	"marker",
	"altar",
	"lean_to",
	"shelter",
	"flume",
]

const EXPANSE_STRUCTURE_TOKENS: Array[String] = [
	"cottage",
	"house",
	"dwelling",
	"homestead",
	"farmhouse",
	"farmstead",
	"lodge",
	"cabin",
	"workshop",
	"smithy",
	"forge",
	"mill",
	"sawmill",
	"windmill",
	"gristmill",
	"kiln",
	"foundry",
	"granary",
	"storehouse",
	"warehouse",
	"depot",
	"stable",
	"corral",
	"boathall",
	"boatyard",
	"tannery",
	"dyeworks",
	"brewhouse",
	"lab",
	"yard",
	"horology",
	"atelier",
	"bakery",
]

const HEARTLAND_STRUCTURE_TOKENS: Array[String] = [
	"tavern",
	"inn",
	"hall",
	"tower",
	"watchtower",
	"spire",
	"arcane",
	"mana",
	"scriptorium",
	"sanctum",
	"sanctuary",
	"chapel",
	"abbey",
	"enclave",
	"villa",
	"manor",
	"estate",
	"bazaar",
	"exchange",
	"market",
	"customs",
	"council",
	"guild",
	"barracks",
	"bastion",
	"citadel",
	"pavilion",
	"conservatory",
	"apothecarion",
	"bathhouse",
	"plaza",
	"longhall",
]

const APEX_AND_DRAGON_TOKENS: Array[String] = [
	"apex",
	"dragon",
	"wyvern",
	"frilldrake",
	"drake",
	"behemoth",
	"colossus",
	"mammoth",
	"boss",
	"endgame",
	"mythic",
	"basilisk",
	"wendigo",
	"golem",
	"plumeserpent",
	"flamelion",
	"lure_wyrm",
]

const NOCTURNAL_UNDEAD_TOKENS: Array[String] = [
	"undead",
	"wraith",
	"specter",
	"spectre",
	"revenant",
	"skeleton",
	"skeletal",
	"zombie",
	"ghost",
	"necropolis",
	"crypt",
	"ossuary",
	"phantom",
	"reaper",
	"drowned_revenant",
	"bone_colossus",
	"nocturnal",
	"midnight",
	"umbral",
	"shadow",
	"stalker",
	"owl",
]

const PEACEFUL_FAUNA_TOKENS: Array[String] = [
	"wildlife",
	"livestock",
	"ranch",
	"passive",
	"companion",
	"pet",
	"mount",
	"deer",
	"fox",
	"hare",
	"squirrel",
	"sparrow",
	"sheep",
	"goat",
	"cattle",
	"cow",
	"chicken",
	"pig",
	"donkey",
	"goose",
	"duck",
	"mallard",
	"frog",
	"otter",
	"terrapin",
	"turtle",
	"camel",
	"mustang",
	"yak",
	"macaw",
	"seagull",
	"gull",
	"ptarmigan",
	"fennec",
	"jerboa",
	"lizard",
	"gecko",
	"whitefish",
	"shrimp",
	"stag",
	"crab",
	"badger",
	"husky",
	"ram",
	"falcon",
]

const ARCHETYPE_RACE_MAP: Dictionary = {
	"goblin_watchtower_camp": "goblin",
	"kobold_sunken_warren": "kobold",
	"orc_rib_palisade_warcamp": "orc",
	"bandit_ruined_watchpost": "bandit",
	"wolf_icebone_den": "wolf",
	"spider_cocoon_hollow": "spider",
	"troll_slag_roost": "troll",
	"boarfolk_mud_stockade": "boarfolk",
	"lizardfolk_fen_shrine_camp": "lizardfolk",
	"skeleton_sunken_crypt_camp": "skeleton",
	"drow_underdark_watch_camp": "drow",
}

const ARCHETYPE_DEFAULT_SUB_BIOME: Dictionary = {
	"goblin_watchtower_camp": "birch_sunlit_grove",
	"kobold_sunken_warren": "amber_canyon_badlands",
	"orc_rib_palisade_warcamp": "steppe_windgrass_plateau",
	"bandit_ruined_watchpost": "dawncrest_alluvial_farmland",
	"wolf_icebone_den": "alpine_frost_ridge",
	"spider_cocoon_hollow": "ancient_dense_pinewood",
	"troll_slag_roost": "cinder_charred_thicket",
	"boarfolk_mud_stockade": "ancient_dense_pinewood",
	"lizardfolk_fen_shrine_camp": "mistfen_willow_mire",
	"skeleton_sunken_crypt_camp": "mistfen_willow_mire",
	"drow_underdark_watch_camp": "underdark_mycelium_cavern",
}

# Minimal verified fallbacks used only when the generated expansion index is absent.
const FALLBACK_LAIRS_BY_TIER: Dictionary = {
	"T1_outpost": [
		"mlair_t1_goblin_scrap_watchpost",
		"mlair_t1_kobold_timber_mine_frame",
		"mlair_t1_bandit_toll_barricade",
		"mlair_t1_boarfolk_tusk_totem_post",
		"mlair_t1_skeleton_mossy_crypt_marker",
	],
	"T2_camp": [
		"mlair_t2_goblin_hide_tent_and_rack",
		"mlair_t2_orc_hide_longtent",
		"mlair_t2_kobold_trapped_burrow_den",
		"mlair_t2_boarfolk_mud_stockade_gate",
		"mlair_t2_lizardfolk_reed_shrine_hut",
	],
	"T3_stronghold": [
		"mlair_t3_orc_bone_bastion_gate",
		"mlair_t3_troll_mammoth_rib_ice_cairn",
		"mlair_t3_spider_canopy_web_arch",
		"mlair_t3_sunken_bell_ossuary_crypt",
		"mlair_t3_drow_basalt_watch_spire",
	],
}

const FALLBACK_CAMP_TRAPS: Array[String] = [
	"trp_iron_jaw_bear_snare_set",
	"trp_goblin_explosive_pitch_kegs",
	"trp_mistfen_poison_spore_bulb_cluster",
	"trp_kobold_tripwire_rockfall_frame",
	"trp_cinder_magma_vent_geyser_crack",
]

const FALLBACK_CAMP_PROPS: Array[String] = [
	"c11_trp_campfire_trivet_march_pot",
	"c1_furn_roasting_spit_tavern_hearth",
	"c11_trp_portable_whetstone_forge",
	"c1_furn_mithril_clasped_camphor_chest",
	"c11_trp_wounded_rest_field_cot",
	"c11_col_ironthorn_oxhorn_bugle",
]

var _loaded: bool = false
var _rules_loaded: bool = false
var _expansion_loaded: bool = false

var _biome_rules: Dictionary = {}
var _sub_biomes: Dictionary = {}
var _macro_biomes: Dictionary = {}
var _biome_aliases: Dictionary = {}
var _culture_aliases: Dictionary = {}
var _danger_tier_weights: Dictionary = {}
var _time_of_day_profiles: Dictionary = {}
var _belt_to_sub_biomes: Dictionary = {}
var _macro_to_sub_biomes: Dictionary = {}

var _expansion_catalog: Dictionary = {}
var _by_sub_biome: Dictionary = {}
var _by_polity: Dictionary = {}
var _by_domain: Dictionary = {}
var _assets: Dictionary = {}
var _packs: Dictionary = {}

var _structures_by_sub_biome: Dictionary = {}
var _flora_by_sub_biome: Dictionary = {}
var _fauna_by_sub_biome: Dictionary = {}
var _lairs_by_tier: Dictionary = {}
var _nests_by_sub_biome: Dictionary = {}
var _camp_traps: Array[String] = []
var _camp_props: Array[String] = []


## Loads canonical biome rules and, if present on disk, the generated expansion catalog.
func load_defaults(
	biome_rules_path: String = DEFAULT_BIOME_RULES_PATH,
	expansion_catalog_path: String = DEFAULT_EXPANSION_CATALOG_PATH
) -> Dictionary:
	var rules_dict: Dictionary = _read_json_dict(biome_rules_path, true)
	var expansion_dict: Dictionary = {}
	if not expansion_catalog_path.is_empty() and FileAccess.file_exists(expansion_catalog_path):
		expansion_dict = _read_json_dict(expansion_catalog_path, false)
	return load_from_dictionaries(rules_dict, expansion_dict)


## Hydrates all lookup indices directly from Dictionaries for headless/unit determinism.
func load_from_dictionaries(biome_rules: Dictionary, expansion_catalog: Dictionary = {}) -> Dictionary:
	_reset_state()

	_biome_rules = biome_rules.duplicate(false)
	var raw_sub_biomes: Variant = _biome_rules.get("sub_biomes", {})
	if raw_sub_biomes is Dictionary:
		_sub_biomes = raw_sub_biomes as Dictionary
	var raw_macro_biomes: Variant = _biome_rules.get("biomes", {})
	if raw_macro_biomes is Dictionary:
		_macro_biomes = raw_macro_biomes as Dictionary
	var raw_biome_aliases: Variant = _biome_rules.get("biome_aliases", {})
	if raw_biome_aliases is Dictionary:
		_biome_aliases = raw_biome_aliases as Dictionary
	var raw_culture_aliases: Variant = _biome_rules.get("culture_aliases", {})
	if raw_culture_aliases is Dictionary:
		_culture_aliases = raw_culture_aliases as Dictionary
	var raw_danger: Variant = _biome_rules.get("danger_tier_weights", {})
	if raw_danger is Dictionary:
		_danger_tier_weights = raw_danger as Dictionary
	var raw_tod: Variant = _biome_rules.get("time_of_day_profiles", {})
	if raw_tod is Dictionary:
		_time_of_day_profiles = raw_tod as Dictionary

	_index_sub_biomes()
	_rules_loaded = not _sub_biomes.is_empty()

	if not expansion_catalog.is_empty():
		_expansion_catalog = expansion_catalog.duplicate(false)
		var raw_by_sb: Variant = _expansion_catalog.get("by_sub_biome", {})
		if raw_by_sb is Dictionary:
			_by_sub_biome = raw_by_sb as Dictionary
		var raw_by_pol: Variant = _expansion_catalog.get("by_polity", {})
		if raw_by_pol is Dictionary:
			_by_polity = raw_by_pol as Dictionary
		var raw_by_dom: Variant = _expansion_catalog.get("by_domain", {})
		if raw_by_dom is Dictionary:
			_by_domain = raw_by_dom as Dictionary
		var raw_assets: Variant = _expansion_catalog.get("assets", {})
		if raw_assets is Dictionary:
			_assets = raw_assets as Dictionary
		var raw_packs: Variant = _expansion_catalog.get("packs", {})
		if raw_packs is Dictionary:
			_packs = raw_packs as Dictionary
		_index_expansion_assets()
		_expansion_loaded = not _assets.is_empty()

	_loaded = _rules_loaded or _expansion_loaded
	return {
		"ok": _loaded,
		"rules_loaded": _rules_loaded,
		"expansion_loaded": _expansion_loaded,
		"sub_biome_count": _sub_biomes.size(),
		"asset_count": _assets.size(),
		"pack_count": _packs.size(),
	}


func is_loaded() -> bool:
	return _loaded


func has_expansion_catalog() -> bool:
	return _expansion_loaded


func get_sub_biome_ids() -> Array[String]:
	var ids: Array[String] = []
	for key_v: Variant in _sub_biomes.keys():
		ids.append(str(key_v))
	ids.sort()
	return ids


func get_asset_record(asset_id: String) -> Dictionary:
	var rec_v: Variant = _assets.get(asset_id, null)
	if rec_v is Dictionary:
		return rec_v as Dictionary
	return {}


## Resolves canonical sub-biome IDs from exact names, atlas belt IDs, or macro-biome aliases.
func resolve_sub_biome_id(raw_id: String) -> String:
	var key: String = raw_id.strip_edges().to_lower()
	if _sub_biomes.has(key):
		return key
	if _belt_to_sub_biomes.has(key):
		var belt_matches: Array = _belt_to_sub_biomes[key] as Array
		if not belt_matches.is_empty():
			return str(belt_matches[0])
	var macro_key: String = str(_biome_aliases.get(key, key))
	if _macro_to_sub_biomes.has(macro_key):
		var macro_matches: Array = _macro_to_sub_biomes[macro_key] as Array
		if not macro_matches.is_empty():
			return str(macro_matches[0])
	var all_ids: Array[String] = get_sub_biome_ids()
	if not all_ids.is_empty():
		return all_ids[0]
	return key


func resolve_polity_id(raw_polity_id: String) -> String:
	var key: String = raw_polity_id.strip_edges().to_lower()
	if key.is_empty():
		return "universal"
	return str(_culture_aliases.get(key, key))


## 32-bit FNV-1a hash kept strictly within non-negative unsigned 32-bit range.
static func fnv1a_32(text: String, seed_val: int = 0) -> int:
	var h: int = (FNV1A_OFFSET_BASIS_32 ^ (seed_val & U32_MASK)) & U32_MASK
	var bytes: PackedByteArray = text.to_utf8_buffer()
	for i: int in range(bytes.size()):
		h = h ^ int(bytes[i])
		h = (h * FNV1A_PRIME_32) & U32_MASK
	return h


## Deterministic integer seed mixer avoiding 64-bit signed overflow.
static func mix_seed_u32(a: int, b: int, c: int = 0) -> int:
	var s: int = (FNV1A_OFFSET_BASIS_32 ^ (a & U32_MASK)) & U32_MASK
	s = (((s ^ (b & U32_MASK)) & U32_MASK) * FNV1A_PRIME_32) & U32_MASK
	s = (((s ^ (c & U32_MASK)) & U32_MASK) * FNV1A_PRIME_32) & U32_MASK
	s = s ^ (s >> 16)
	s = (s * 668265263) & U32_MASK
	s = s ^ (s >> 13)
	return s & U32_MASK


## Standard 32-bit LCG transition staying strictly within non-negative 32-bit bounds.
static func lcg_next_u32(state: int) -> int:
	return (((state & U32_MASK) * LCG_MULT_32) + LCG_INC_32) & U32_MASK


## Selects up to count distinct indices from [0, pool_size) deterministically.
static func seeded_pick_indices(pool_size: int, count: int, seed_val: int) -> Array[int]:
	var result: Array[int] = []
	if pool_size <= 0 or count <= 0:
		return result
	var target: int = mini(pool_size, count)
	var bag: Array[int] = []
	bag.resize(pool_size)
	for i: int in range(pool_size):
		bag[i] = i
	var state: int = mix_seed_u32(seed_val, pool_size, target)
	for i: int in range(target):
		state = lcg_next_u32(state)
		var remaining: int = pool_size - i
		var swap_idx: int = i + (state % remaining)
		var picked: int = bag[swap_idx]
		bag[swap_idx] = bag[i]
		bag[i] = picked
		result.append(picked)
	return result


## Deterministically samples distinct keys from a positive weight dictionary.
static func seeded_weighted_pick_keys(weights: Dictionary, count: int, seed_val: int) -> Array[String]:
	var picks: Array[String] = []
	if count <= 0 or weights.is_empty():
		return picks
	var keys: Array[String] = []
	var vals: Array[float] = []
	for key_v: Variant in weights.keys():
		var w: float = float(weights[key_v])
		if is_finite(w) and w > 0.0:
			keys.append(str(key_v))
	keys.sort()
	for k: String in keys:
		vals.append(float(weights[k]))
	var target: int = mini(keys.size(), count)
	var state: int = mix_seed_u32(seed_val, keys.size(), target)
	for _step: int in range(target):
		var total: float = 0.0
		for w: float in vals:
			total += w
		if total <= 0.0:
			break
		state = lcg_next_u32(state)
		var roll: float = (float(state) / float(U32_MASK + 1)) * total
		var accum: float = 0.0
		var chosen: int = 0
		for idx: int in range(vals.size()):
			accum += vals[idx]
			if roll <= accum:
				chosen = idx
				break
		picks.append(keys[chosen])
		keys.remove_at(chosen)
		vals.remove_at(chosen)
	return picks


## Resolves multi-dimensional ecological, material, flora, and lighting state
## for a sub-biome sampled at a specific elevation and canopy density.
func resolve_sub_biome_profile(
	sub_biome_id: String,
	elevation_m: float,
	canopy_density: float
) -> Dictionary:
	var canonical_id: String = resolve_sub_biome_id(sub_biome_id)
	var sb: Dictionary = _sub_biomes.get(canonical_id, {}) as Dictionary
	var macro_biome: String = str(sb.get("macro_biome", "emerald_forest"))
	var macro_cfg: Dictionary = _macro_biomes.get(macro_biome, {}) as Dictionary

	var elev_band: Array = sb.get("elevation_band_m", [0.0, 100.0]) as Array
	var elev_lo: float = float(elev_band[0]) if elev_band.size() >= 1 else 0.0
	var elev_hi: float = float(elev_band[1]) if elev_band.size() >= 2 else elev_lo + 100.0
	var elev_span: float = maxf(elev_hi - elev_lo, 1.0)
	var elev_safe: float = elevation_m if is_finite(elevation_m) else elev_lo
	var elev_norm: float = clampf((elev_safe - elev_lo) / elev_span, 0.0, 1.0)

	var canopy_band_arr: Array = sb.get("canopy_density_range", [0.1, 0.6]) as Array
	var can_lo: float = float(canopy_band_arr[0]) if canopy_band_arr.size() >= 1 else 0.1
	var can_hi: float = float(canopy_band_arr[1]) if canopy_band_arr.size() >= 2 else maxf(can_lo + 0.1, 0.6)
	var can_span: float = maxf(can_hi - can_lo, 0.05)
	var can_safe: float = clampf(canopy_density if is_finite(canopy_density) else can_lo, 0.0, 1.0)
	var can_norm: float = clampf((can_safe - can_lo) / can_span, 0.0, 1.0)

	var elevation_tier: String = _classify_elevation_tier(elev_safe, macro_biome)
	var canopy_band: String = _classify_canopy_band(can_safe)
	var ecological_tier: String = _classify_ecological_tier(macro_biome, elevation_tier, canopy_band)

	var raw_ground: Variant = sb.get("ground_material_hint", {})
	var ground_hint: Dictionary = raw_ground as Dictionary if raw_ground is Dictionary else {}
	var turf_duff_blend: float = clampf(
		float(ground_hint.get("turf_duff_blend", 0.3)) + (can_safe - 0.35) * 0.25,
		0.0,
		1.0
	)
	var moss_boost: float = clampf(
		float(ground_hint.get("moss_boost", 0.1)) + maxf(0.0, can_safe - 0.3) * 0.2 - maxf(0.0, elev_norm - 0.7) * 0.2,
		0.0,
		1.0
	)
	var surface_kit: Dictionary = {
		"turf_duff_blend": turf_duff_blend,
		"duff_tint": ground_hint.get("duff_tint", [0.42, 0.38, 0.26]),
		"moss_boost": moss_boost,
		"temperature_class": str(macro_cfg.get("temperature_class", "temperate")),
	}

	var base_species: Dictionary = sb.get("tree_species_weights", {}) as Dictionary
	var species_palette: Dictionary = {}
	for sp_v: Variant in base_species.keys():
		var sp_id: String = str(sp_v)
		var w: float = _adapt_flora_weight(sp_id, float(base_species[sp_v]), macro_biome, elev_safe, elev_norm, can_safe)
		if w > 0.0:
			species_palette[sp_id] = snappedf(w, 0.001)

	var understory_density: float = _compute_understory_density(macro_biome, can_safe, elev_norm)

	var raw_mood: Variant = sb.get("lighting_mood", {})
	var mood_in: Dictionary = raw_mood as Dictionary if raw_mood is Dictionary else {}
	var base_fog: float = float(mood_in.get("fog_density_mult", 1.0))
	var base_dim: float = float(mood_in.get("under_canopy_dim", 0.9))
	var lighting_mood: Dictionary = {
		"fog_density_mult": clampf(base_fog * lerpf(0.92, 1.12, can_norm) * lerpf(1.04, 0.86, elev_norm), 0.5, 2.2),
		"sky_tint": mood_in.get("sky_tint", [0.85, 0.90, 0.96]),
		"sky_tint_weight": float(mood_in.get("sky_tint_weight", 0.12)),
		"ambient_tint": mood_in.get("ambient_tint", [0.55, 0.60, 0.52]),
		"ambient_tint_weight": float(mood_in.get("ambient_tint_weight", 0.14)),
		"under_canopy_dim": clampf(base_dim * lerpf(1.08, 0.82, can_safe), 0.35, 1.0),
		"weather_mood": _derive_weather_mood(macro_biome, elevation_tier, can_safe),
	}

	return {
		"sub_biome_id": canonical_id,
		"macro_biome": macro_biome,
		"belt_ids": sb.get("belt_ids", []),
		"patch_scale_m": float(sb.get("patch_scale_m", 96.0)),
		"elevation_m": elev_safe,
		"elevation_band_m": [elev_lo, elev_hi],
		"elevation_norm": elev_norm,
		"elevation_tier": elevation_tier,
		"canopy_density": can_safe,
		"canopy_density_range": [can_lo, can_hi],
		"canopy_norm": can_norm,
		"canopy_band": canopy_band,
		"ecological_tier": ecological_tier,
		"surface_kit": surface_kit,
		"tree_species_palette": species_palette,
		"understory_density": understory_density,
		"lighting_mood": lighting_mood,
		"danger_tier_band": sb.get("danger_tier_band", [0, 2]),
		"default_culture": str(macro_cfg.get("default_culture", "universal")),
	}


## Selects regional structures scaled by settlement/forest size tier:
## - "pocket": shrines, ruins, waystones, watchposts, campsites
## - "expanse": dwellings, farmsteads, lodges, workshops, mills
## - "heartland": taverns, inns, arcane towers, halls, sanctuaries, enclaves
func select_biome_structures(
	sub_biome_id: String,
	polity_id: String,
	region_area_tier: String,
	seed_val: int,
	count: int = 3
) -> Array:
	var results: Array = []
	if count <= 0:
		return results
	var canonical_sb: String = resolve_sub_biome_id(sub_biome_id)
	var canonical_polity: String = resolve_polity_id(polity_id)
	var area_tier: String = _normalize_area_tier(region_area_tier)
	var sb: Dictionary = _sub_biomes.get(canonical_sb, {}) as Dictionary
	var macro_biome: String = str(sb.get("macro_biome", ""))

	var seen: Dictionary = {}
	var candidates: Array = []

	var exp_ids: Array = _structures_by_sub_biome.get(canonical_sb, []) as Array
	for id_v: Variant in exp_ids:
		var aid: String = str(id_v)
		if seen.has(aid):
			continue
		seen[aid] = true
		var rec: Dictionary = get_asset_record(aid)
		candidates.append(_score_structure_candidate(aid, rec, canonical_sb, macro_biome, canonical_polity, area_tier, seed_val, "expansion_catalog"))

	if _expansion_loaded and _by_polity.has(canonical_polity):
		var pol_ids: Array = _by_polity[canonical_polity] as Array
		for id_v: Variant in pol_ids:
			var aid: String = str(id_v)
			if seen.has(aid):
				continue
			var rec: Dictionary = get_asset_record(aid)
			if not _is_structure_record(rec):
				continue
			seen[aid] = true
			candidates.append(_score_structure_candidate(aid, rec, canonical_sb, macro_biome, canonical_polity, area_tier, seed_val, "expansion_polity"))

	var rule_buildings: Array = sb.get("regional_buildings", []) as Array
	for id_v: Variant in rule_buildings:
		var aid: String = str(id_v)
		if seen.has(aid):
			continue
		seen[aid] = true
		candidates.append(_score_structure_candidate(aid, {}, canonical_sb, macro_biome, canonical_polity, area_tier, seed_val, "biome_rules"))

	if area_tier == AREA_TIER_POCKET:
		var lairs: Array = sb.get("lair_archetypes", []) as Array
		for id_v: Variant in lairs:
			var aid: String = str(id_v)
			if seen.has(aid):
				continue
			seen[aid] = true
			candidates.append(_score_structure_candidate(aid, {}, canonical_sb, macro_biome, canonical_polity, area_tier, seed_val, "biome_rules_lair"))

	candidates.sort_custom(_compare_structure_candidates)

	var limit: int = mini(candidates.size(), count)
	for i: int in range(limit):
		var item: Dictionary = candidates[i]
		results.append({
			"id": str(item["id"]),
			"role": str(item["role"]),
			"area_tier": area_tier,
			"sub_biome_id": canonical_sb,
			"polity_id": canonical_polity,
			"source": str(item["source"]),
			"score": int(item["score"]),
		})
	return results


## Selects multi-dimensional flora (trees, shrubs, fungi, groundcover) adapted
## to elevation and canopy density.
func select_biome_flora(
	sub_biome_id: String,
	elevation_m: float,
	canopy_density: float,
	seed_val: int,
	count: int = 6
) -> Array:
	var results: Array = []
	if count <= 0:
		return results
	var canonical_sb: String = resolve_sub_biome_id(sub_biome_id)
	var profile: Dictionary = resolve_sub_biome_profile(canonical_sb, elevation_m, canopy_density)
	var macro_biome: String = str(profile["macro_biome"])
	var elev_safe: float = float(profile["elevation_m"])
	var elev_norm: float = float(profile["elevation_norm"])
	var can_safe: float = float(profile["canopy_density"])

	var weights: Dictionary = {}
	var sources: Dictionary = {}

	var base_palette: Dictionary = profile["tree_species_palette"] as Dictionary
	for id_v: Variant in base_palette.keys():
		var aid: String = str(id_v)
		weights[aid] = float(base_palette[id_v])
		sources[aid] = "biome_rules"

	var exp_flora: Array = _flora_by_sub_biome.get(canonical_sb, []) as Array
	for id_v: Variant in exp_flora:
		var aid: String = str(id_v)
		if weights.has(aid):
			continue
		var rec: Dictionary = get_asset_record(aid)
		var base_w: float = 0.85
		if _asset_has_any_token(aid, rec, ["fungus", "shroom", "spore", "mycelium"]):
			base_w = 0.9 if can_safe >= 0.52 or macro_biome == "deepwell_subterranean" else 0.45
		elif _asset_has_any_token(aid, rec, ["shrub", "fern", "moss", "understory", "bramble"]):
			base_w = 0.8 if can_safe >= 0.25 else 0.55
		var w: float = _adapt_flora_weight(aid, base_w, macro_biome, elev_safe, elev_norm, can_safe)
		if w > 0.0:
			weights[aid] = w
			sources[aid] = "expansion_catalog"

	var mix: int = mix_seed_u32(seed_val, fnv1a_32(canonical_sb), int(round(elev_safe)) * 31 + int(round(can_safe * 100.0)))
	var picked_ids: Array[String] = seeded_weighted_pick_keys(weights, count, mix)
	for aid: String in picked_ids:
		var rec: Dictionary = get_asset_record(aid)
		results.append({
			"id": aid,
			"flora_layer": _classify_flora_layer(aid, rec),
			"weight": snappedf(float(weights.get(aid, 1.0)), 0.001),
			"elevation_m": elev_safe,
			"canopy_density": can_safe,
			"sub_biome_id": canonical_sb,
			"source": str(sources.get(aid, "biome_rules")),
		})
	return results


## Selects biome fauna, mounts, monsters, and apex guardians:
## - Apex guardians/dragons strictly require danger_tier >= 3.
## - Nocturnal undead/wraiths strictly require is_night == true.
## - Peaceful critters/mounts/livestock dominate low danger tiers (0-1).
func select_biome_fauna_and_monsters(
	sub_biome_id: String,
	danger_tier: int,
	is_night: bool,
	seed_val: int,
	count: int = 4
) -> Array:
	var results: Array = []
	if count <= 0:
		return results
	var canonical_sb: String = resolve_sub_biome_id(sub_biome_id)
	var tier: int = clampi(danger_tier, 0, 5)
	var sb: Dictionary = _sub_biomes.get(canonical_sb, {}) as Dictionary
	var tier_cfg: Dictionary = _danger_tier_weights.get(str(tier), {}) as Dictionary
	var cat_weights: Dictionary = tier_cfg.get("category_weights", {}) as Dictionary

	var seen: Dictionary = {}
	var weights: Dictionary = {}
	var meta: Dictionary = {}

	var pool_ids: Array = []
	var rule_fauna: Array = sb.get("fauna_and_monsters", []) as Array
	for id_v: Variant in rule_fauna:
		var aid: String = str(id_v)
		if not seen.has(aid):
			seen[aid] = true
			pool_ids.append({"id": aid, "source": "biome_rules"})

	var exp_fauna: Array = _fauna_by_sub_biome.get(canonical_sb, []) as Array
	for id_v: Variant in exp_fauna:
		var aid: String = str(id_v)
		if not seen.has(aid):
			seen[aid] = true
			pool_ids.append({"id": aid, "source": "expansion_catalog"})

	for entry_v: Variant in pool_ids:
		var entry: Dictionary = entry_v as Dictionary
		var aid: String = str(entry["id"])
		var rec: Dictionary = get_asset_record(aid)
		var is_apex: bool = _asset_has_any_token(aid, rec, APEX_AND_DRAGON_TOKENS)
		var is_nocturnal: bool = _asset_has_any_token(aid, rec, NOCTURNAL_UNDEAD_TOKENS)
		var is_peaceful: bool = _asset_has_any_token(aid, rec, PEACEFUL_FAUNA_TOKENS) and not is_apex and not is_nocturnal

		if is_apex and tier < 3:
			continue
		if is_nocturnal and not is_night:
			continue

		var w: float = 1.0
		if is_apex:
			w = 1.8 if tier >= 4 else 1.15
		elif is_nocturnal:
			w = 1.55 if is_night else 0.0
		elif is_peaceful:
			var fauna_w: float = float(cat_weights.get("fauna", 0.35)) + float(cat_weights.get("pet", 0.1))
			w = maxf(0.15, fauna_w * 2.2)
			if tier >= 4:
				w *= 0.25
		else:
			var creature_w: float = float(cat_weights.get("creature", 0.5))
			w = maxf(0.2, creature_w * 1.6)
			if tier == 0:
				w *= 0.25

		if not is_night and _asset_has_any_token(aid, rec, ["diurnal", "sunlit", "meadow", "livestock"]):
			w *= 1.15
		if is_night and _asset_has_any_token(aid, rec, ["wolf", "goblin", "spider", "stalker"]):
			w *= 1.25

		if w > 0.0:
			weights[aid] = w
			meta[aid] = {
				"is_apex": is_apex,
				"is_nocturnal": is_nocturnal,
				"is_peaceful": is_peaceful,
				"source": str(entry["source"]),
				"threat_band": _classify_threat_band(is_apex, is_nocturnal, is_peaceful, tier),
			}

	var mix: int = mix_seed_u32(seed_val, fnv1a_32(canonical_sb), tier * 17 + (1 if is_night else 0))
	var picked_ids: Array[String] = seeded_weighted_pick_keys(weights, count, mix)
	for aid: String in picked_ids:
		var info: Dictionary = meta[aid] as Dictionary
		results.append({
			"id": aid,
			"threat_band": str(info["threat_band"]),
			"is_apex": bool(info["is_apex"]),
			"is_nocturnal": bool(info["is_nocturnal"]),
			"is_peaceful": bool(info["is_peaceful"]),
			"weight": snappedf(float(weights.get(aid, 1.0)), 0.001),
			"sub_biome_id": canonical_sb,
			"source": str(info["source"]),
		})
	return results


## Pairs a tiered lair structure, biome nest variant, tactical camp traps, and
## camp life props for a given monster camp archetype and lair tier.
func select_camp_lair_and_props(
	camp_archetype: String,
	lair_tier: String,
	seed_val: int
) -> Dictionary:
	var archetype: String = camp_archetype.strip_edges().to_lower()
	var tier: String = _normalize_lair_tier(lair_tier)
	var race_token: String = str(ARCHETYPE_RACE_MAP.get(archetype, archetype.split("_")[0] if not archetype.is_empty() else "goblin"))
	var sb_hint: String = str(ARCHETYPE_DEFAULT_SUB_BIOME.get(archetype, "birch_sunlit_grove"))
	var canonical_sb: String = resolve_sub_biome_id(sb_hint)
	var mix: int = mix_seed_u32(seed_val, fnv1a_32(archetype), fnv1a_32(tier))

	var source_tag: String = "expansion_catalog" if _expansion_loaded else "rules_and_fallback"

	var lair_pool: Array[String] = _filter_ids_by_tokens(
		_string_array(_lairs_by_tier.get(tier, [])),
		[archetype, race_token]
	)
	if lair_pool.is_empty():
		lair_pool = _string_array(_lairs_by_tier.get(tier, []))
	if lair_pool.is_empty():
		lair_pool = _filter_ids_by_tokens(_string_array(FALLBACK_LAIRS_BY_TIER.get(tier, [])), [race_token])
	if lair_pool.is_empty():
		lair_pool = _string_array(FALLBACK_LAIRS_BY_TIER.get(tier, []))
	var lair_structure: String = ""
	if not lair_pool.is_empty():
		var lpicks: Array[int] = seeded_pick_indices(lair_pool.size(), 1, mix)
		lair_structure = lair_pool[lpicks[0]]

	var nest_pool: Array[String] = _filter_ids_by_tokens(
		_string_array(_nests_by_sub_biome.get(canonical_sb, [])),
		[archetype, race_token, "nest", "den", "eyrie", "burrow", "hollow"]
	)
	if nest_pool.is_empty():
		var sb: Dictionary = _sub_biomes.get(canonical_sb, {}) as Dictionary
		nest_pool = _string_array(sb.get("lair_archetypes", []))
	var biome_nest: String = ""
	if not nest_pool.is_empty():
		var npicks: Array[int] = seeded_pick_indices(nest_pool.size(), 1, lcg_next_u32(mix))
		biome_nest = nest_pool[npicks[0]]

	var trap_count: int = 1 if tier == LAIR_TIER_T1 else (2 if tier == LAIR_TIER_T2 else 3)
	var trap_source: Array[String] = []
	if not _camp_traps.is_empty():
		trap_source.assign(_camp_traps)
	else:
		trap_source.assign(FALLBACK_CAMP_TRAPS)
	var matched_traps: Array[String] = _filter_ids_by_tokens(trap_source, [race_token, canonical_sb.split("_")[0]])
	var traps: Array[String] = _pick_distinct_with_fill(matched_traps, trap_source, trap_count, mix ^ 0x51a7)

	var prop_count: int = 3 if tier == LAIR_TIER_T1 else (4 if tier == LAIR_TIER_T2 else 5)
	var prop_source: Array[String] = []
	if not _camp_props.is_empty():
		prop_source.assign(_camp_props)
	else:
		prop_source.assign(FALLBACK_CAMP_PROPS)
	var matched_props: Array[String] = _filter_ids_by_tokens(prop_source, [race_token, "campfire", "cauldron", "drum", "horn", "spit", "totem", "loot"])
	var camp_life_props: Array[String] = _pick_distinct_with_fill(matched_props, prop_source, prop_count, mix ^ 0x9e37)

	var alarm_scale: float = 0.85 if tier == LAIR_TIER_T1 else (1.2 if tier == LAIR_TIER_T3 else 1.0)
	return {
		"camp_archetype": archetype,
		"lair_tier": tier,
		"race_token": race_token,
		"sub_biome_id": canonical_sb,
		"lair_structure": lair_structure,
		"biome_nest": biome_nest,
		"traps": traps,
		"camp_life_props": camp_life_props,
		"alarm_scale": alarm_scale,
		"source": source_tag,
	}


func _reset_state() -> void:
	_loaded = false
	_rules_loaded = false
	_expansion_loaded = false
	_biome_rules = {}
	_sub_biomes = {}
	_macro_biomes = {}
	_biome_aliases = {}
	_culture_aliases = {}
	_danger_tier_weights = {}
	_time_of_day_profiles = {}
	_belt_to_sub_biomes = {}
	_macro_to_sub_biomes = {}
	_expansion_catalog = {}
	_by_sub_biome = {}
	_by_polity = {}
	_by_domain = {}
	_assets = {}
	_packs = {}
	_structures_by_sub_biome = {}
	_flora_by_sub_biome = {}
	_fauna_by_sub_biome = {}
	_lairs_by_tier = {}
	_nests_by_sub_biome = {}
	_camp_traps = []
	_camp_props = []


func _read_json_dict(res_path: String, warn_missing: bool) -> Dictionary:
	if res_path.is_empty() or not FileAccess.file_exists(res_path):
		if warn_missing:
			push_warning("WorldExpansionCatalogService: missing JSON file %s" % res_path)
		return {}
	var text: String = FileAccess.get_file_as_string(res_path)
	if text.is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(text)
	if parsed is Dictionary:
		return parsed as Dictionary
	push_warning("WorldExpansionCatalogService: invalid JSON dictionary in %s" % res_path)
	return {}


func _index_sub_biomes() -> void:
	var ids: Array[String] = get_sub_biome_ids()
	for sb_id: String in ids:
		var sb: Dictionary = _sub_biomes[sb_id] as Dictionary
		var macro_biome: String = str(sb.get("macro_biome", ""))
		if not macro_biome.is_empty():
			if not _macro_to_sub_biomes.has(macro_biome):
				_macro_to_sub_biomes[macro_biome] = []
			(_macro_to_sub_biomes[macro_biome] as Array).append(sb_id)
		var belts: Array = sb.get("belt_ids", []) as Array
		for b_v: Variant in belts:
			var bid: String = str(b_v).strip_edges().to_lower()
			if bid.is_empty():
				continue
			if not _belt_to_sub_biomes.has(bid):
				_belt_to_sub_biomes[bid] = []
			(_belt_to_sub_biomes[bid] as Array).append(sb_id)


func _index_expansion_assets() -> void:
	var asset_ids: Array[String] = []
	for key_v: Variant in _assets.keys():
		asset_ids.append(str(key_v))
	asset_ids.sort()

	for aid: String in asset_ids:
		var rec_v: Variant = _assets[aid]
		if not (rec_v is Dictionary):
			continue
		var rec: Dictionary = rec_v as Dictionary
		var pack_id: String = str(rec.get("packId", ""))
		var domain: String = str(rec.get("domain", ""))
		var category: String = str(rec.get("category", ""))
		var tier_str: String = _normalize_lair_tier_optional(str(rec.get("tier", "")))
		var sb_list: Array[String] = _resolve_record_sub_biomes(rec)

		if _is_structure_record(rec):
			for sb_id: String in sb_list:
				_append_unique_bucket(_structures_by_sub_biome, sb_id, aid)
		if domain in FLORA_DOMAINS or category == "flora":
			for sb_id: String in sb_list:
				_append_unique_bucket(_flora_by_sub_biome, sb_id, aid)
		if domain in ["fauna", "monsters", "pets"] or category in FAUNA_CATEGORIES:
			for sb_id: String in sb_list:
				_append_unique_bucket(_fauna_by_sub_biome, sb_id, aid)

		if aid.begins_with("mlair_") or pack_id.contains("monster_lairs"):
			var target_tier: String = tier_str if not tier_str.is_empty() else _infer_lair_tier_from_id(aid)
			_append_unique_bucket(_lairs_by_tier, target_tier, aid)
		if aid.begins_with("nest_") or pack_id.contains("monster_nests"):
			for sb_id: String in sb_list:
				_append_unique_bucket(_nests_by_sub_biome, sb_id, aid)
		if aid.begins_with("trp_") or pack_id.contains("traps_and_hazards"):
			_camp_traps.append(aid)
		if aid.begins_with("mprop_") or pack_id.contains("monster_camp_props"):
			_camp_props.append(aid)


func _resolve_record_sub_biomes(rec: Dictionary) -> Array[String]:
	var out: Array[String] = []
	var seen: Dictionary = {}
	var raw_list: Array = rec.get("subBiomes", []) as Array
	for sb_v: Variant in raw_list:
		var token: String = str(sb_v).strip_edges().to_lower()
		if _sub_biomes.has(token) and not seen.has(token):
			seen[token] = true
			out.append(token)
		elif _belt_to_sub_biomes.has(token):
			for mapped_v: Variant in (_belt_to_sub_biomes[token] as Array):
				var mapped: String = str(mapped_v)
				if not seen.has(mapped):
					seen[mapped] = true
					out.append(mapped)
		else:
			var macro_key: String = str(_biome_aliases.get(token, ""))
			if not macro_key.is_empty() and _macro_to_sub_biomes.has(macro_key):
				for mapped_v: Variant in (_macro_to_sub_biomes[macro_key] as Array):
					var mapped: String = str(mapped_v)
					if not seen.has(mapped):
						seen[mapped] = true
						out.append(mapped)
	var primary: String = str(rec.get("primarySubBiome", "")).strip_edges().to_lower()
	if _sub_biomes.has(primary) and not seen.has(primary):
		out.append(primary)
	out.sort()
	return out


func _append_unique_bucket(bucket_map: Dictionary, key: String, asset_id: String) -> void:
	if not bucket_map.has(key):
		bucket_map[key] = []
	var arr: Array = bucket_map[key] as Array
	if asset_id not in arr:
		arr.append(asset_id)


func _is_structure_record(rec: Dictionary) -> bool:
	if rec.is_empty():
		return false
	var cat: String = str(rec.get("category", ""))
	var domain: String = str(rec.get("domain", ""))
	return cat in STRUCTURE_CATEGORIES or domain in STRUCTURE_DOMAINS


func _score_structure_candidate(
	aid: String,
	rec: Dictionary,
	canonical_sb: String,
	macro_biome: String,
	canonical_polity: String,
	area_tier: String,
	seed_val: int,
	source: String
) -> Dictionary:
	var score: int = 0
	var role: String = _classify_structure_role(aid, rec)
	if role == area_tier:
		score += 5
	elif role == AREA_TIER_EXPANSE and area_tier == AREA_TIER_HEARTLAND:
		score += 2
	elif role == AREA_TIER_POCKET and area_tier == AREA_TIER_EXPANSE:
		score += 1

	var sb_list: Array = rec.get("subBiomes", []) as Array
	var primary_sb: String = str(rec.get("primarySubBiome", ""))
	if source == "biome_rules" or primary_sb == canonical_sb or canonical_sb in sb_list:
		score += 3
	elif not macro_biome.is_empty() and macro_biome in sb_list:
		score += 1

	var polities: Array = rec.get("polityIds", []) as Array
	if canonical_polity != "universal" and canonical_polity in polities:
		score += 4

	if source == "expansion_catalog":
		score += 1

	return {
		"id": aid,
		"role": role,
		"source": source,
		"score": score,
		"_hash": fnv1a_32(aid, seed_val),
	}


func _classify_structure_role(aid: String, rec: Dictionary) -> String:
	if _asset_has_any_token(aid, rec, HEARTLAND_STRUCTURE_TOKENS):
		return AREA_TIER_HEARTLAND
	if _asset_has_any_token(aid, rec, POCKET_STRUCTURE_TOKENS):
		return AREA_TIER_POCKET
	if _asset_has_any_token(aid, rec, EXPANSE_STRUCTURE_TOKENS):
		return AREA_TIER_EXPANSE
	return AREA_TIER_EXPANSE


func _adapt_flora_weight(
	aid: String,
	base_weight: float,
	macro_biome: String,
	elevation_m: float,
	elev_norm: float,
	canopy_density: float
) -> float:
	var w: float = maxf(base_weight, 0.0)
	var low: String = aid.to_lower()
	if macro_biome == "deepwell_subterranean":
		if _str_has_any(low, ["fungi", "shroom", "spore", "mycelium", "glow", "algae", "stalagmite", "fluorite", "amethyst", "calcite"]):
			w *= 1.35
	else:
		if elevation_m >= 115.0 or elev_norm >= 0.72:
			if _str_has_any(low, ["snow", "rime", "larch", "spruce", "fir", "krummholz", "pine", "alpine", "lichen", "cushion"]):
				w *= 1.45
			if _str_has_any(low, ["palm", "mangrove", "lotus", "willow", "wheat", "pumpkin", "cherry"]):
				w *= 0.25
		elif elevation_m <= 24.0:
			if _str_has_any(low, ["willow", "mangrove", "reed", "cattail", "palm", "lotus", "buckthorn", "moss"]):
				w *= 1.35

	if canopy_density >= 0.62:
		if _str_has_any(low, ["fungus", "shroom", "spore", "moss", "fern", "deadwood", "beech", "spruce", "oak", "elm", "vine"]):
			w *= 1.3
		if _str_has_any(low, ["sunflower", "wheat", "sagebrush", "cactus", "gorse"]):
			w *= 0.25
	elif canopy_density <= 0.25:
		if _str_has_any(low, ["sagebrush", "juniper", "heather", "gorse", "cactus", "tamarisk", "camelthorn", "wheat", "sunflower", "scrub", "grass"]):
			w *= 1.4
		if _str_has_any(low, ["beech", "vine_draped", "dense"]):
			w *= 0.45

	return w


func _classify_flora_layer(aid: String, rec: Dictionary) -> String:
	var low: String = aid.to_lower()
	var role: String = str(rec.get("role", "")).to_lower()
	if role == "fungus" or _str_has_any(low, ["fungi", "fungus", "shroom", "spore", "mycelium"]):
		return "fungus"
	if role == "shrub" or _str_has_any(low, ["shrub", "sagebrush", "gorse", "heather", "scrub", "thicket", "cactus", "fern", "bramble"]):
		return "understory"
	if role in ["grass", "flower", "crop"] or _str_has_any(low, ["wheat", "sunflower", "pumpkin", "algae", "moss", "reed", "lotus"]):
		return "groundcover"
	return "canopy"


func _compute_understory_density(macro_biome: String, canopy_density: float, elev_norm: float) -> float:
	if macro_biome == "deepwell_subterranean":
		return clampf(0.42 + canopy_density * 0.45, 0.2, 0.92)
	if macro_biome in ["arid_desert", "volcanic_ash"]:
		return clampf(0.08 + canopy_density * 0.22, 0.04, 0.32)
	var bell: float = 1.0 - absf(canopy_density - 0.52) * 1.15
	return clampf(bell * lerpf(1.0, 0.45, elev_norm), 0.1, 0.88)


func _classify_elevation_tier(elevation_m: float, macro_biome: String) -> String:
	if macro_biome == "deepwell_subterranean" or elevation_m < -5.0:
		return "subterranean"
	if elevation_m < 24.0:
		return "basin"
	if elevation_m < 68.0:
		return "lowland"
	if elevation_m < 120.0:
		return "midland"
	if elevation_m < 165.0:
		return "upland"
	return "alpine"


func _classify_canopy_band(canopy_density: float) -> String:
	if canopy_density < 0.14:
		return "open"
	if canopy_density < 0.32:
		return "sparse"
	if canopy_density < 0.58:
		return "woodland"
	if canopy_density < 0.78:
		return "closed"
	return "dense_interior"


func _classify_ecological_tier(macro_biome: String, elevation_tier: String, canopy_band: String) -> String:
	if macro_biome == "deepwell_subterranean":
		return "deepwell_abyss"
	if macro_biome == "coastal_harbor":
		return "coastal_riparian"
	if macro_biome == "volcanic_ash":
		return "cinder_frontier"
	if macro_biome == "arid_desert":
		return "arid_badlands"
	if elevation_tier == "alpine":
		return "alpine_crest"
	if canopy_band in ["closed", "dense_interior"]:
		return "old_growth_canopy"
	if elevation_tier in ["midland", "upland"]:
		return "highland_ecotone"
	if canopy_band == "open":
		return "agrarian_heartland"
	return "temperate_woodland"


func _derive_weather_mood(macro_biome: String, elevation_tier: String, canopy_density: float) -> String:
	if macro_biome == "deepwell_subterranean":
		return "damp_bioluminescent"
	if macro_biome == "volcanic_ash":
		return "ash_haze"
	if macro_biome == "arid_desert":
		return "dry_amber_wind"
	if elevation_tier == "alpine":
		return "crisp_frost_wind"
	if canopy_density >= 0.65:
		return "shaded_mist"
	if macro_biome == "coastal_harbor":
		return "salt_spray_breeze"
	return "clear_temperate"


func _classify_threat_band(is_apex: bool, is_nocturnal: bool, is_peaceful: bool, tier: int) -> String:
	if is_apex:
		return "apex_guardian"
	if is_nocturnal:
		return "nocturnal_stalker"
	if is_peaceful:
		return "peaceful_fauna"
	if tier >= 3:
		return "elite_predator"
	return "wild_monster"


func _normalize_area_tier(raw_tier: String) -> String:
	var key: String = raw_tier.strip_edges().to_lower()
	if key in ["pocket", "small", "grove", "shrine", "micro", "hamlet"]:
		return AREA_TIER_POCKET
	if key in ["heartland", "large", "capital", "district", "city", "enclave", "stronghold"]:
		return AREA_TIER_HEARTLAND
	return AREA_TIER_EXPANSE


func _normalize_lair_tier(raw_tier: String) -> String:
	var opt: String = _normalize_lair_tier_optional(raw_tier)
	return opt if not opt.is_empty() else LAIR_TIER_T2


func _normalize_lair_tier_optional(raw_tier: String) -> String:
	var key: String = raw_tier.strip_edges().to_lower()
	if key in ["t1", "t1_outpost", "outpost", "1"]:
		return LAIR_TIER_T1
	if key in ["t2", "t2_camp", "camp", "2"]:
		return LAIR_TIER_T2
	if key in ["t3", "t3_stronghold", "stronghold", "3"]:
		return LAIR_TIER_T3
	return ""


func _infer_lair_tier_from_id(aid: String) -> String:
	if aid.contains("_t1_"):
		return LAIR_TIER_T1
	if aid.contains("_t3_"):
		return LAIR_TIER_T3
	return LAIR_TIER_T2


func _asset_has_any_token(aid: String, rec: Dictionary, tokens: Array[String]) -> bool:
	var low_id: String = aid.to_lower()
	if _str_has_any(low_id, tokens):
		return true
	if rec.is_empty():
		return false
	var role: String = str(rec.get("role", "")).to_lower()
	if not role.is_empty() and _str_has_any(role, tokens):
		return true
	var pack_id: String = str(rec.get("packId", "")).to_lower()
	if not pack_id.is_empty() and _str_has_any(pack_id, tokens):
		return true
	var cat: String = str(rec.get("category", "")).to_lower()
	if not cat.is_empty() and _str_has_any(cat, tokens):
		return true
	var tags: Array = rec.get("tags", []) as Array
	for tag_v: Variant in tags:
		var tag_s: String = str(tag_v).to_lower()
		if _str_has_any(tag_s, tokens):
			return true
	return false


func _str_has_any(haystack: String, tokens: Array[String]) -> bool:
	for token: String in tokens:
		if not token.is_empty() and haystack.contains(token):
			return true
	return false


static func _compare_structure_candidates(a: Dictionary, b: Dictionary) -> bool:
	var sa: int = int(a["score"])
	var sb_score: int = int(b["score"])
	if sa != sb_score:
		return sa > sb_score
	var ha: int = int(a["_hash"])
	var hb: int = int(b["_hash"])
	if ha != hb:
		return ha < hb
	return str(a["id"]) < str(b["id"])


func _string_array(raw: Variant) -> Array[String]:
	var out: Array[String] = []
	if raw is Array:
		for item_v: Variant in (raw as Array):
			var s: String = str(item_v)
			if not s.is_empty():
				out.append(s)
	return out


func _filter_ids_by_tokens(pool: Array[String], tokens: Array[String]) -> Array[String]:
	var out: Array[String] = []
	for aid: String in pool:
		var low: String = aid.to_lower()
		if _str_has_any(low, tokens):
			out.append(aid)
	return out


func _pick_distinct_with_fill(
	preferred: Array[String],
	fallback: Array[String],
	count: int,
	seed_val: int
) -> Array[String]:
	var out: Array[String] = []
	var seen: Dictionary = {}
	var pref_picks: Array[int] = seeded_pick_indices(preferred.size(), count, seed_val)
	for idx: int in pref_picks:
		var aid: String = preferred[idx]
		if not seen.has(aid):
			seen[aid] = true
			out.append(aid)
	if out.size() < count:
		var rem: Array[String] = []
		for aid: String in fallback:
			if not seen.has(aid):
				rem.append(aid)
		var fill_picks: Array[int] = seeded_pick_indices(rem.size(), count - out.size(), lcg_next_u32(seed_val))
		for idx: int in fill_picks:
			out.append(rem[idx])
	return out

class_name SeedLayoutTemplateLibrary
extends RefCounted

## Single authoritative multi-dimensional settlement and monster lair layout
## template library, deterministic anti-clone variant selector, and world-space
## instantiation spine.
##
## Sources of truth:
##   - res://data/worldgen/settlement_layout_variants.v1.json
##   - res://data/worldgen/monster_lair_templates.v1.json
##   - res://data/world_asset_pool_v1.json

const SETTLEMENT_VARIANTS_PATH: String = "res://data/worldgen/settlement_layout_variants.v1.json"
const MONSTER_LAIR_TEMPLATES_PATH: String = "res://data/worldgen/monster_lair_templates.v1.json"
const WORLD_ASSET_POOL_PATH: String = "res://data/world_asset_pool_v1.json"

const SCALE_TIER_ALIASES: Dictionary = {
	"solo_outpost_shrine": "solo_outpost_shrine",
	"outpost": "solo_outpost_shrine",
	"shrine": "solo_outpost_shrine",
	"camp_lair": "solo_outpost_shrine",
	"post_station": "solo_outpost_shrine",
	"hamlet": "hamlet",
	"village": "village",
	"market_town": "market_town",
	"town": "market_town",
	"fortified_town": "fortified_town",
	"capital_district": "capital_district",
	"capital": "capital_district",
}

const STORY_BAND_MAX_STORIES: Dictionary = {
	"prop_only": 0,
	"1_story": 1,
	"2_story": 2,
	"3_story": 3,
	"monumental": 5,
}

const DEFAULT_BIOME_ALIASES: Dictionary = {
	"coastal_bay": "maritime_coast",
	"freeport_coast": "maritime_coast",
	"coastal_harbor": "maritime_coast",
	"maritime_coast": "maritime_coast",
	"whispering_forest": "temperate_woodland",
	"wildflower_meadow": "temperate_woodland",
	"silverwoods": "temperate_woodland",
	"eastmere_woods": "temperate_woodland",
	"windward_meadows": "temperate_woodland",
	"emerald_forest": "temperate_woodland",
	"alluvial": "temperate_woodland",
	"eastmere_lowlands": "temperate_woodland",
	"temperate_woodland": "temperate_woodland",
	"alpine_snowpeak": "alpine_highland",
	"snow_divide": "alpine_highland",
	"white_horn_range": "alpine_highland",
	"white_horn_foothills": "alpine_highland",
	"highland_alpine": "alpine_highland",
	"alpine_highland": "alpine_highland",
	"basalt_gorge": "volcanic_forge",
	"copper_uplands": "volcanic_forge",
	"volcanic_ash": "volcanic_forge",
	"volcanic_forge": "volcanic_forge",
	"terracotta_canyon": "sunstone_steppe",
	"highland_steppe": "sunstone_steppe",
	"red_mesa": "sunstone_steppe",
	"wind_grassland": "sunstone_steppe",
	"windscar_prairie": "sunstone_steppe",
	"steppe_grassland": "sunstone_steppe",
	"arid_desert": "sunstone_steppe",
	"sunstone_steppe": "sunstone_steppe",
	"marsh_fen": "mistfen_marsh",
	"mist_marsh": "mistfen_marsh",
	"mistfen_marsh": "mistfen_marsh",
	"deepwell": "subterranean_delve",
	"deepwell_subterranean": "subterranean_delve",
	"underdark_mycelium_cavern": "subterranean_delve",
	"subterranean_delve": "subterranean_delve",
}

const DEFAULT_CULTURE_ALIASES: Dictionary = {
	"greyharbor": "maritime_guild",
	"kingdom_greyharbor_south": "maritime_guild",
	"maritime_guild": "maritime_guild",
	"coastal_maritime": "maritime_guild",
	"dawncrest": "sunstone_order",
	"morningstar": "sunstone_order",
	"kingdom_morningstar": "sunstone_order",
	"sunstone_order": "sunstone_order",
	"sunstone_arcade": "sunstone_order",
	"whitebirch": "sylvan_conclave",
	"emerald_bough": "sylvan_conclave",
	"emeraldbough": "sylvan_conclave",
	"concord_emerald_bough": "sylvan_conclave",
	"sylvan_conclave": "sylvan_conclave",
	"sylvan_organic": "sylvan_conclave",
	"ironvein": "volcanic_foundry",
	"copperanvil": "volcanic_foundry",
	"commonwealth_copperanvil": "volcanic_foundry",
	"volcanic_foundry": "volcanic_foundry",
	"volcanic_forge": "volcanic_foundry",
	"frostgate": "alpine_warden",
	"ironthorn": "alpine_warden",
	"marches_ironthorn": "alpine_warden",
	"alpine_warden": "alpine_warden",
	"alpine_slate": "alpine_warden",
	"rural": "frontier_rural",
	"frontier_rural": "frontier_rural",
	"rural_timber_thatch": "frontier_rural",
	"half_timber_town": "frontier_rural",
	"universal": "frontier_rural",
}

static var _loaded: bool = false
static var _asset_pool_loaded: bool = false
static var _settlements_loaded: bool = false
static var _lairs_loaded: bool = false
static var _settlement_dimensions: Dictionary = {}
static var _lair_factions: Array[Dictionary] = []
static var _settlement_by_id: Dictionary = {}
static var _lair_by_id: Dictionary = {}
static var _settlement_list: Array[Dictionary] = []
static var _lair_list: Array[Dictionary] = []
static var _scale_tier_specs: Dictionary = {}
static var _biome_aliases: Dictionary = {}
static var _culture_aliases: Dictionary = {}
static var _asset_pool_by_id: Dictionary = {}


static func _ensure_loaded() -> void:
	_ensure_asset_pool_loaded()
	_ensure_settlements_loaded()
	_ensure_lairs_loaded()
	_loaded = _asset_pool_loaded and _settlements_loaded and _lairs_loaded


static func _ensure_asset_pool_loaded() -> void:
	if _asset_pool_loaded:
		return
	_asset_pool_loaded = true
	_asset_pool_by_id = {}
	_load_asset_pool()


static func _ensure_settlements_loaded() -> void:
	if _settlements_loaded:
		return
	_settlements_loaded = true
	_settlement_dimensions = {}
	_settlement_by_id = {}
	_settlement_list = []
	_scale_tier_specs = {}
	_biome_aliases = {}
	_culture_aliases = {}
	_load_settlement_variants()


static func _ensure_lairs_loaded() -> void:
	if _lairs_loaded:
		return
	_lairs_loaded = true
	_lair_factions = []
	_lair_by_id = {}
	_lair_list = []
	_load_lair_templates()


static func _load_json_dict(res_path: String) -> Dictionary:
	if not FileAccess.file_exists(res_path):
		push_warning("SeedLayoutTemplateLibrary: missing %s" % res_path)
		return {}
	var text: String = FileAccess.get_file_as_string(res_path)
	if text.is_empty():
		push_warning("SeedLayoutTemplateLibrary: empty %s" % res_path)
		return {}
	var parsed: Variant = JSON.parse_string(text)
	if parsed is Dictionary:
		return parsed as Dictionary
	push_warning("SeedLayoutTemplateLibrary: invalid JSON root in %s" % res_path)
	return {}


static func _load_asset_pool() -> void:
	var doc: Dictionary = _load_json_dict(WORLD_ASSET_POOL_PATH)
	var entries_v: Variant = doc.get("entries", [])
	if not (entries_v is Array):
		return
	for row_v: Variant in (entries_v as Array):
		if not (row_v is Dictionary):
			continue
		var row: Dictionary = row_v as Dictionary
		var aid: String = str(row.get("assetId", "")).strip_edges()
		if aid.is_empty():
			continue
		var w_v: Variant = row.get("world", {})
		var w: Dictionary = w_v as Dictionary if (w_v is Dictionary) else {}
		var b_raw: Variant = row.get("boundsM", [1.0, 1.0, 1.0])
		var bounds := Vector3(1.0, 1.0, 1.0)
		if b_raw is Array and (b_raw as Array).size() >= 3:
			var ba: Array = b_raw as Array
			bounds = Vector3(float(ba[0]), float(ba[1]), float(ba[2]))
		_asset_pool_by_id[aid] = {
			"assetId": aid,
			"category": str(row.get("category", "")).strip_edges().to_lower(),
			"previewOnlyMesh": bool(row.get("previewOnlyMesh", false)),
			"boundsM": bounds,
			"storyBand": str(w.get("storyBand", "prop_only")).strip_edges().to_lower(),
			"styleFamily": str(w.get("styleFamily", "")).strip_edges().to_lower(),
			"compoundRole": str(w.get("compoundRole", "")).strip_edges().to_lower(),
			"role": str(w.get("role", "")).strip_edges().to_lower(),
		}


static func _load_settlement_variants() -> void:
	var doc: Dictionary = _load_json_dict(SETTLEMENT_VARIANTS_PATH)
	if doc.is_empty():
		return
	var dims_v: Variant = doc.get("dimensions", {})
	if dims_v is Dictionary:
		var dims: Dictionary = dims_v as Dictionary
		_settlement_dimensions = dims.duplicate(true)
		var tiers_v: Variant = dims.get("scale_tiers", [])
		if tiers_v is Array:
			for t_v: Variant in (tiers_v as Array):
				if t_v is Dictionary:
					var td: Dictionary = t_v as Dictionary
					var key: String = str(td.get("scale_tier", "")).strip_edges().to_lower()
					if not key.is_empty():
						_scale_tier_specs[key] = td
		var ba_v: Variant = dims.get("biome_aliases", {})
		if ba_v is Dictionary:
			for k_v: Variant in (ba_v as Dictionary).keys():
				_biome_aliases[str(k_v).strip_edges().to_lower()] = str((ba_v as Dictionary)[k_v]).strip_edges().to_lower()
		var ca_v: Variant = dims.get("culture_aliases", {})
		if ca_v is Dictionary:
			for k_v: Variant in (ca_v as Dictionary).keys():
				_culture_aliases[str(k_v).strip_edges().to_lower()] = str((ca_v as Dictionary)[k_v]).strip_edges().to_lower()

	var templates_v: Variant = doc.get("templates", [])
	if templates_v is Array:
		for tpl_v: Variant in (templates_v as Array):
			if not (tpl_v is Dictionary):
				continue
			var tpl: Dictionary = tpl_v as Dictionary
			var tid: String = str(tpl.get("template_id", "")).strip_edges()
			if tid.is_empty():
				continue
			_settlement_by_id[tid] = tpl
			_settlement_list.append(tpl)


static func _load_lair_templates() -> void:
	var doc: Dictionary = _load_json_dict(MONSTER_LAIR_TEMPLATES_PATH)
	if doc.is_empty():
		return
	var facs: Variant = doc.get("factions", [])
	if facs is Array:
		for f_v: Variant in (facs as Array):
			if f_v is Dictionary:
				_lair_factions.append((f_v as Dictionary).duplicate(true))
	var templates_v: Variant = doc.get("templates", [])
	if templates_v is Array:
		for tpl_v: Variant in (templates_v as Array):
			if not (tpl_v is Dictionary):
				continue
			var tpl: Dictionary = tpl_v as Dictionary
			var tid: String = str(tpl.get("template_id", "")).strip_edges()
			if tid.is_empty():
				continue
			_lair_by_id[tid] = tpl
			_lair_list.append(tpl)


static func release() -> void:
	_settlement_dimensions.clear()
	_lair_factions.clear()
	_settlement_by_id.clear()
	_lair_by_id.clear()
	_settlement_list.clear()
	_lair_list.clear()
	_scale_tier_specs.clear()
	_biome_aliases.clear()
	_culture_aliases.clear()
	_asset_pool_by_id.clear()
	_asset_pool_loaded = false
	_settlements_loaded = false
	_lairs_loaded = false
	_loaded = false


static func is_loaded() -> bool:
	_ensure_loaded()
	return not _settlement_list.is_empty() and not _lair_list.is_empty()


static func story_band_rank(story_band: String) -> int:
	var key: String = story_band.strip_edges().to_lower()
	return int(STORY_BAND_MAX_STORIES.get(key, 0))


static func normalize_scale_tier(scale_tier: String) -> String:
	var key: String = scale_tier.strip_edges().to_lower()
	if SCALE_TIER_ALIASES.has(key):
		return str(SCALE_TIER_ALIASES[key])
	return key


static func normalize_region_biome(region_biome: String) -> String:
	var key: String = region_biome.strip_edges().to_lower()
	if _biome_aliases.has(key):
		return str(_biome_aliases[key])
	if DEFAULT_BIOME_ALIASES.has(key):
		return str(DEFAULT_BIOME_ALIASES[key])
	return key


static func normalize_faction_culture(faction_culture: String) -> String:
	_ensure_settlements_loaded()
	var key: String = faction_culture.strip_edges().to_lower()
	if _culture_aliases.has(key):
		return str(_culture_aliases[key])
	if DEFAULT_CULTURE_ALIASES.has(key):
		return str(DEFAULT_CULTURE_ALIASES[key])
	return key


static func infer_culture_for_biome(region_biome: String) -> String:
	match normalize_region_biome(region_biome):
		"maritime_coast":
			return "maritime_guild"
		"sunstone_steppe":
			return "sunstone_order"
		"temperate_woodland":
			return "sylvan_conclave"
		"volcanic_forge", "subterranean_delve":
			return "volcanic_foundry"
		"alpine_highland":
			return "alpine_warden"
		_:
			return "frontier_rural"


## Maps semantic (biome, culture, belt/fence hint) to one of 5 distinct,
## non-homogenized regional town topologies:
##   - `alpine_bastion_crossroads` (alpine_snowpeak / highland_larch)
##   - `wetland_boardwalk_spine` (marsh_fen / mistfen_marsh)
##   - `volcanic_foundry_yard` (basalt_gorge / copper_uplands / volcanic_ash / foundry compounds)
##   - `canyon_caravanserai_court` (terracotta_canyon / desert_oasis / red_mesa / steppe)
##   - `temperate_crossroad_green` (wildflower_meadow / whispering_forest / coastal_bay)
static func town_topology_for_biome_culture(
	region_biome: String,
	faction_culture: String = "",
	hint: String = ""
) -> String:
	var raw_b: String = region_biome.strip_edges().to_lower()
	var norm_b: String = normalize_region_biome(raw_b)
	var norm_c: String = normalize_faction_culture(faction_culture) if not faction_culture.strip_edges().is_empty() else ""
	var h: String = hint.strip_edges().to_lower()

	if raw_b in ["alpine_snowpeak", "highland_larch", "alpine_highland", "snow_divide", "white_horn_range"] or norm_b == "alpine_highland":
		return "alpine_bastion_crossroads"
	if raw_b in ["marsh_fen", "mistfen_marsh", "mist_marsh"] or norm_b == "mistfen_marsh":
		return "wetland_boardwalk_spine"
	if raw_b in ["basalt_gorge", "copper_uplands", "volcanic_ash", "volcanic_forge", "subterranean_delve"] or norm_b in ["volcanic_forge", "subterranean_delve"]:
		return "volcanic_foundry_yard"
	if norm_c == "volcanic_foundry" and (h.contains("iron_estate") or h.contains("copper_uplands") or h.contains("volcanic") or h.contains("foundry")):
		return "volcanic_foundry_yard"
	if raw_b in ["terracotta_canyon", "desert_oasis", "red_mesa", "highland_steppe", "sunstone_steppe", "arid_desert"] or norm_b == "sunstone_steppe":
		return "canyon_caravanserai_court"
	return "temperate_crossroad_green"


## Blocks bright white-marble / gold Dawncrest-Morningstar astronomical armillary
## observatories and cathedral rotundas from spawning in volcanic, foundry,
## canyon, alpine, marsh, or frontier regional towns.
static func is_asset_forbidden_for_culture(
	asset_id: String,
	region_biome: String,
	faction_culture: String = ""
) -> bool:
	var aid: String = asset_id.strip_edges().to_lower()
	if aid.is_empty():
		return false
	var norm_c: String = normalize_faction_culture(faction_culture) if not faction_culture.strip_edges().is_empty() else ""
	var norm_b: String = normalize_region_biome(region_biome)
	var is_dawncrest_observatory_or_marble: bool = (
		aid == "mc_imperial_library_observatory"
		or aid == "c3_as_bld_alabaster_zenith_observatory"
		or aid == "c4_as_bld_celestial_sundial_scriptorium"
		or aid == "c3_ms_bld_abbey_meadery_cloister"
		or aid == "c4_cw_bld_grand_brass_orrery_rotunda"
		or aid == "c1_civic_astral_orrery_alchemical_spire"
		or aid == "c3_sk_bld_golden_horn_council_pavilion"
		or aid == "mc_cathedral_rotunda_sanctum"
		or aid == "mc17_twin_belfry_observatory_spire"
		or aid == "c9_cap_dc_sundial_obelisk_fountain"
		or aid.begins_with("c9_cap_dc_")
		or aid.begins_with("c1_civic_morningstar_")
		or (aid.contains("armillary") or aid.contains("orrery"))
	)
	if is_dawncrest_observatory_or_marble:
		if norm_c in ["volcanic_foundry", "alpine_warden", "sylvan_conclave", "frontier_rural", "maritime_guild", "sunstone_order"]:
			return true
		if norm_b in ["volcanic_forge", "alpine_highland", "mistfen_marsh", "subterranean_delve", "sunstone_steppe"]:
			return true
	return false


## Computes the world Y rotation (radians) so a template's `gate_opening_local_xz`
## opens cleanly toward `target_outward_dir_xz` (e.g. from settlement center toward
## the approaching postroad or footpath).
static func compute_gate_aligned_yaw(template: Dictionary, target_outward_dir_xz: Vector2) -> float:
	if not target_outward_dir_xz.is_finite() or target_outward_dir_xz.length_squared() < 1e-6:
		return 0.0
	var local_dir := Vector2(0.0, 1.0)
	var enc_v: Variant = template.get("enclosure", null)
	if enc_v is Dictionary:
		var gate_pt_v: Variant = (enc_v as Dictionary).get("gate_opening_local_xz", null)
		if gate_pt_v is Array and (gate_pt_v as Array).size() >= 2:
			var g_vec := Vector2(float((gate_pt_v as Array)[0]), float((gate_pt_v as Array)[1]))
			if g_vec.length_squared() >= 1e-4:
				local_dir = g_vec.normalized()
	return local_dir.angle() - target_outward_dir_xz.normalized().angle()


static func _hash_str_i64(text: String) -> int:
	var h: int = 2166136261
	var bytes: PackedByteArray = text.to_utf8_buffer()
	for b: int in bytes:
		h = ((h ^ int(b)) * 16777619) & 0x7fffffff
	return h


static func _mix_deterministic(seed_val: int, salt_text: String) -> int:
	var x: int = (seed_val & 0x7fffffff) ^ (_hash_str_i64(salt_text) * 2654435761 & 0x7fffffff)
	x = ((x ^ (x >> 16)) * 2246822519) & 0x7fffffff
	x = ((x ^ (x >> 13)) * 3266489917) & 0x7fffffff
	x = (x ^ (x >> 16)) & 0x7fffffff
	return x


static func _exclude_set(exclude_ids: Array) -> Dictionary:
	var out: Dictionary = {}
	for v: Variant in exclude_ids:
		var s: String = str(v).strip_edges()
		if not s.is_empty():
			out[s] = true
	return out


static func _filter_excludes(candidates: Array[Dictionary], excluded: Dictionary) -> Array[Dictionary]:
	if excluded.is_empty():
		return candidates
	var filtered: Array[Dictionary] = []
	for c: Dictionary in candidates:
		var tid: String = str(c.get("template_id", ""))
		if not excluded.has(tid):
			filtered.append(c)
	if not filtered.is_empty():
		return filtered
	return candidates


static func _sort_by_template_id(items: Array[Dictionary]) -> Array[Dictionary]:
	var sorted: Array[Dictionary] = items.duplicate()
	sorted.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("template_id", "")) < str(b.get("template_id", ""))
	)
	return sorted


static func _array_contains_str(arr_v: Variant, needle: String) -> bool:
	if not (arr_v is Array):
		return false
	for item_v: Variant in (arr_v as Array):
		if str(item_v).strip_edges().to_lower() == needle:
			return true
	return false


## Deterministically selects a settlement layout variant across the 3 orthogonal
## dimensions `(scale_tier, region_biome, faction_culture)`, strictly avoiding
## any ID listed in `exclude_ids` when unexcluded variants exist.
static func select_settlement_variant(
	scale_tier: String,
	region_biome: String,
	faction_culture: String,
	seed: int,
	exclude_ids: Array = []
) -> Dictionary:
	_ensure_settlements_loaded()
	if _settlement_list.is_empty():
		return {}

	var norm_tier: String = normalize_scale_tier(scale_tier)
	var norm_biome: String = normalize_region_biome(region_biome)
	var norm_culture: String = normalize_faction_culture(faction_culture)

	var exact_primary: Array[Dictionary] = []
	var exact_compat: Array[Dictionary] = []
	var tier_biome: Array[Dictionary] = []
	var tier_culture: Array[Dictionary] = []
	var tier_only: Array[Dictionary] = []

	for tpl: Dictionary in _settlement_list:
		var t_tier: String = str(tpl.get("scale_tier", "")).strip_edges().to_lower()
		if not norm_tier.is_empty() and t_tier != norm_tier:
			continue
		tier_only.append(tpl)

		var biome_hit: bool = norm_biome.is_empty() \
			or str(tpl.get("primary_biome", "")).strip_edges().to_lower() == norm_biome \
			or _array_contains_str(tpl.get("region_biomes", []), norm_biome)
		var primary_cult_hit: bool = norm_culture.is_empty() \
			or str(tpl.get("faction_culture", "")).strip_edges().to_lower() == norm_culture
		var compat_cult_hit: bool = primary_cult_hit \
			or _array_contains_str(tpl.get("compatible_cultures", []), norm_culture)

		if biome_hit and primary_cult_hit:
			exact_primary.append(tpl)
		elif biome_hit and compat_cult_hit:
			exact_compat.append(tpl)
		if biome_hit:
			tier_biome.append(tpl)
		if compat_cult_hit:
			tier_culture.append(tpl)

	var excluded: Dictionary = _exclude_set(exclude_ids)
	# When a caller specifies an explicit faction_culture (e.g. volcanic_foundry on
	# terracotta_canyon), preserve cultural identity before falling back to an
	# unrelated culture's biome pool (prevents Dawncrest marble observatories in
	# Ironvein volcanic/copper foundry towns!).
	var pools: Array[Array] = [exact_primary, exact_compat, tier_biome, tier_culture, tier_only, _settlement_list]
	if not norm_culture.is_empty():
		pools = [exact_primary, exact_compat, tier_culture, tier_biome, tier_only, _settlement_list]
	var chosen_pool: Array[Dictionary] = []
	if not excluded.is_empty():
		for p_arr: Array in pools:
			if p_arr.is_empty():
				continue
			var unexcluded: Array[Dictionary] = []
			for c: Dictionary in p_arr:
				if not excluded.has(str(c.get("template_id", ""))):
					unexcluded.append(c)
			if not unexcluded.is_empty():
				chosen_pool = unexcluded
				break
	if chosen_pool.is_empty():
		for p_arr: Array in pools:
			if not p_arr.is_empty():
				chosen_pool = p_arr
				break

	var candidates: Array[Dictionary] = _sort_by_template_id(chosen_pool)
	var mix_key: String = "%s|%s|%s|%d" % [norm_tier, norm_biome, norm_culture, excluded.size()]
	var pick_idx: int = posmod(_mix_deterministic(seed, mix_key), candidates.size())
	return (candidates[pick_idx] as Dictionary).duplicate(true)


## Filters a candidate template pool against `excluded` template IDs.
static func _filter_unexcluded_templates(pool: Array[Dictionary], excluded: Dictionary) -> Array[Dictionary]:
	if excluded.is_empty():
		return pool
	var unexcluded: Array[Dictionary] = []
	for c: Dictionary in pool:
		if not excluded.has(str(c.get("template_id", ""))):
			unexcluded.append(c)
	return unexcluded


## Deterministically selects a hostile monster lair layout variant for
## `(faction_id, biome_id)`, strictly preserving biome purity over cross-biome
## anti-clone fallback.
static func select_lair_variant(
	faction_id: String,
	biome_id: String,
	seed: int,
	exclude_ids: Array = []
) -> Dictionary:
	_ensure_lairs_loaded()
	if _lair_list.is_empty():
		return {}

	var norm_faction: String = faction_id.strip_edges().to_lower()
	var norm_biome: String = normalize_region_biome(biome_id)

	var exact: Array[Dictionary] = []
	var biome_only: Array[Dictionary] = []
	var faction_only: Array[Dictionary] = []

	for tpl: Dictionary in _lair_list:
		var t_fac: String = str(tpl.get("faction_id", "")).strip_edges().to_lower()
		var fac_hit: bool = norm_faction.is_empty() or t_fac == norm_faction
		var bio_hit: bool = norm_biome.is_empty() or _array_contains_str(tpl.get("region_biomes", []), norm_biome)

		if fac_hit and bio_hit:
			exact.append(tpl)
		if bio_hit:
			biome_only.append(tpl)
		if fac_hit:
			faction_only.append(tpl)

	var excluded: Dictionary = _exclude_set(exclude_ids)
	var chosen_lair_pool: Array[Dictionary] = []

	# Strict biome-preserving fallback hierarchy:
	# 1. exact (faction_id + region_biomes), respecting exclude_ids
	# 2. exact (faction_id + region_biomes), ignoring exclude_ids rather than violating biome purity
	# 3. biome_only (matching region_biomes), respecting exclude_ids, then ignoring exclude_ids
	# 4. ONLY if the requested biome has zero templates in the entire library, fall back safely.
	if not exact.is_empty():
		var exact_unexcluded: Array[Dictionary] = _filter_unexcluded_templates(exact, excluded)
		if not exact_unexcluded.is_empty():
			chosen_lair_pool = exact_unexcluded
		else:
			chosen_lair_pool = exact
	elif not biome_only.is_empty():
		var biome_unexcluded: Array[Dictionary] = _filter_unexcluded_templates(biome_only, excluded)
		if not biome_unexcluded.is_empty():
			chosen_lair_pool = biome_unexcluded
		else:
			chosen_lair_pool = biome_only
	else:
		var fallback_pools: Array[Array] = []
		if not norm_faction.is_empty() and not faction_only.is_empty():
			fallback_pools.append(faction_only)
		fallback_pools.append(_lair_list)
		for p_arr: Array in fallback_pools:
			var typed_pool: Array[Dictionary] = []
			for entry_v: Variant in p_arr:
				if entry_v is Dictionary:
					typed_pool.append(entry_v as Dictionary)
			var fb_unexcluded: Array[Dictionary] = _filter_unexcluded_templates(typed_pool, excluded)
			if not fb_unexcluded.is_empty():
				chosen_lair_pool = fb_unexcluded
				break
		if chosen_lair_pool.is_empty():
			if not norm_faction.is_empty() and not faction_only.is_empty():
				chosen_lair_pool = faction_only
			else:
				chosen_lair_pool = _lair_list

	var candidates: Array[Dictionary] = _sort_by_template_id(chosen_lair_pool)
	var mix_key: String = "lair|%s|%s|%d" % [norm_faction, norm_biome, excluded.size()]
	var pick_idx: int = posmod(_mix_deterministic(seed, mix_key), candidates.size())
	return (candidates[pick_idx] as Dictionary).duplicate(true)


static func _sample_ground_y(origin_y: float, world_x: float, world_z: float, ground_sampler: Callable) -> float:
	if not ground_sampler.is_valid():
		return origin_y
	var res: Variant = ground_sampler.call(world_x, world_z)
	if res is float or res is int:
		var fv: float = float(res)
		return fv if is_finite(fv) else origin_y
	if res is Dictionary:
		var d: Dictionary = res as Dictionary
		if d.has("height_m"):
			var hv: float = float(d["height_m"])
			return hv if is_finite(hv) else origin_y
	return origin_y


static func _resolve_verified_slot_asset(slot: Dictionary, max_height_m: float, max_stories: int) -> Dictionary:
	var primary_id: String = str(slot.get("asset_id", "")).strip_edges()
	var scale_f: float = float(slot.get("scale", 1.0))
	var candidates: Array[String] = [primary_id]
	var fb_v: Variant = slot.get("fallback_asset_ids", [])
	if fb_v is Array:
		for f_v: Variant in (fb_v as Array):
			var fid: String = str(f_v).strip_edges()
			if not fid.is_empty() and not candidates.has(fid):
				candidates.append(fid)

	for cid: String in candidates:
		if not _asset_pool_by_id.has(cid):
			continue
		var entry: Dictionary = _asset_pool_by_id[cid] as Dictionary
		var bounds: Vector3 = entry.get("boundsM", Vector3.ONE) as Vector3
		var eff_h: float = bounds.y * scale_f
		var sb: String = str(entry.get("storyBand", "prop_only"))
		var sb_ok: bool = story_band_rank(sb) <= max_stories
		var h_ok: bool = bounds.y <= max_height_m + 0.001 and eff_h <= max_height_m + 0.001
		if h_ok and sb_ok:
			return {
				"asset_id": cid,
				"verified": true,
				"substituted": cid != primary_id,
				"bounds_m": bounds,
				"story_band": sb,
				"height_ok": true,
				"story_ok": true,
			}

	var fallback_entry: Dictionary = _asset_pool_by_id.get(primary_id, {}) as Dictionary
	var fb_bounds: Vector3 = fallback_entry.get("boundsM", Vector3.ZERO) as Vector3
	var fb_sb: String = str(fallback_entry.get("storyBand", ""))
	return {
		"asset_id": primary_id,
		"verified": _asset_pool_by_id.has(primary_id),
		"substituted": false,
		"bounds_m": fb_bounds,
		"story_band": fb_sb,
		"height_ok": _asset_pool_by_id.has(primary_id) and fb_bounds.y <= max_height_m + 0.001,
		"story_ok": _asset_pool_by_id.has(primary_id) and story_band_rank(fb_sb) <= max_stories,
	}


## Transforms a settlement or monster lair template into world-space placement
## records at `(origin, yaw_rad)`, sampling terrain heights via `ground_sampler`,
## verifying every asset against `world_asset_pool_v1.json`, and enforcing
## `storyBand` and `max_height_m` constraints. Returns pure data (zero Nodes).
static func instantiate_layout_spec(
	template_id: String,
	origin: Vector3,
	yaw_rad: float,
	ground_sampler: Callable = Callable(),
	verify_against_pool: bool = true
) -> Dictionary:
	if verify_against_pool:
		_ensure_asset_pool_loaded()
	var tid: String = template_id.strip_edges()
	var domain: String = ""
	var tpl: Dictionary = {}
	if _lair_by_id.has(tid) or tid.begins_with("lair_"):
		_ensure_lairs_loaded()
	if _lair_by_id.has(tid):
		domain = "monster_lair"
		tpl = _lair_by_id[tid] as Dictionary
	else:
		_ensure_settlements_loaded()
		if _settlement_by_id.has(tid):
			domain = "settlement"
			tpl = _settlement_by_id[tid] as Dictionary
		else:
			_ensure_lairs_loaded()
			if _lair_by_id.has(tid):
				domain = "monster_lair"
				tpl = _lair_by_id[tid] as Dictionary
			else:
				return {
					"ok": false,
					"error": "unknown_template_id",
					"template_id": tid,
					"placements": [],
				}

	var max_height_m: float = float(tpl.get("max_height_m", 48.0))
	var max_stories: int = int(tpl.get("max_stories", 5))
	var rot_basis := Basis(Vector3.UP, yaw_rad)

	var placements: Array[Dictionary] = []
	var missing_assets: Array[String] = []
	var height_violations: int = 0
	var story_violations: int = 0

	var slots_v: Variant = tpl.get("slots", [])
	if slots_v is Array:
		for slot_v: Variant in (slots_v as Array):
			if not (slot_v is Dictionary):
				continue
			var slot: Dictionary = slot_v as Dictionary
			var pos_xz: Array = slot.get("local_pos_xz", [0.0, 0.0]) as Array
			var lx: float = float(pos_xz[0]) if pos_xz.size() >= 1 else 0.0
			var lz: float = float(pos_xz[1]) if pos_xz.size() >= 2 else 0.0
			var ly_off: float = float(slot.get("local_y_offset_m", 0.0))
			var local_yaw_rad: float = deg_to_rad(float(slot.get("yaw_deg", 0.0)))
			var scale_f: float = float(slot.get("scale", 1.0))

			var rotated_offset: Vector3 = rot_basis * Vector3(lx, 0.0, lz)
			var wx: float = origin.x + rotated_offset.x
			var wz: float = origin.z + rotated_offset.z
			var wy: float = _sample_ground_y(origin.y, wx, wz, ground_sampler) + ly_off
			var world_yaw_rad: float = yaw_rad + local_yaw_rad
			var world_basis: Basis = Basis(Vector3.UP, world_yaw_rad).scaled(Vector3(scale_f, scale_f, scale_f))
			var world_xform := Transform3D(world_basis, Vector3(wx, wy, wz))

			var resolved: Dictionary = {}
			if verify_against_pool:
				resolved = _resolve_verified_slot_asset(slot, max_height_m, max_stories)
				if not bool(resolved.get("verified", false)):
					missing_assets.append(str(resolved.get("asset_id", "")))
				if not bool(resolved.get("height_ok", false)):
					height_violations += 1
				if not bool(resolved.get("story_ok", false)):
					story_violations += 1
			else:
				var direct_aid: String = str(slot.get("asset_id", "")).strip_edges()
				resolved = {
					"asset_id": direct_aid,
					"verified": not direct_aid.is_empty(),
					"substituted": false,
					"bounds_m": Vector3.ZERO,
					"story_band": str(slot.get("story_band", "")),
					"height_ok": true,
					"story_ok": true,
				}

			placements.append({
				"slot_id": str(slot.get("slot_id", "")),
				"slot_role": str(slot.get("slot_role", "")),
				"asset_id": str(resolved.get("asset_id", "")),
				"asset_verified": bool(resolved.get("verified", false)),
				"substituted": bool(resolved.get("substituted", false)),
				"world_pos": Vector3(wx, wy, wz),
				"ground_y": wy - ly_off,
				"local_y_offset_m": ly_off,
				"yaw_rad": world_yaw_rad,
				"scale": scale_f,
				"transform": world_xform,
				"bounds_m": resolved.get("bounds_m", Vector3.ZERO),
				"story_band": str(resolved.get("story_band", "")),
				"height_ok": bool(resolved.get("height_ok", false)),
				"story_ok": bool(resolved.get("story_ok", false)),
			})

	# Transform settlement enclosure polygon and gate opening into world XZ
	var enclosure_world_xz: Array[Vector2] = []
	var enclosure_kind: String = ""
	var gate_opening_world_xz: Variant = null
	var gate_outward_dir_world_xz: Vector2 = Vector2.ZERO
	var gate_width_m: float = 0.0
	var enc_v: Variant = tpl.get("enclosure", null)
	if enc_v is Dictionary:
		var enc_d: Dictionary = enc_v as Dictionary
		enclosure_kind = str(enc_d.get("kind", "")).strip_edges()
		var poly_v: Variant = enc_d.get("perimeter_polygon_local_xz", [])
		if poly_v is Array:
			for pt_v: Variant in (poly_v as Array):
				if pt_v is Array and (pt_v as Array).size() >= 2:
					var pa: Array = pt_v as Array
					var rp: Vector3 = rot_basis * Vector3(float(pa[0]), 0.0, float(pa[1]))
					enclosure_world_xz.append(Vector2(origin.x + rp.x, origin.z + rp.z))
		var gate_pt_v: Variant = enc_d.get("gate_opening_local_xz", null)
		if gate_pt_v is Array and (gate_pt_v as Array).size() >= 2:
			var ga: Array = gate_pt_v as Array
			var rg: Vector3 = rot_basis * Vector3(float(ga[0]), 0.0, float(ga[1]))
			gate_opening_world_xz = Vector2(origin.x + rg.x, origin.z + rg.z)
			var g_out := Vector2(rg.x, rg.z)
			if g_out.length_squared() >= 1e-4:
				gate_outward_dir_world_xz = g_out.normalized()
		gate_width_m = float(enc_d.get("gate_width_m", 0.0))

	# Transform monster lair patrol anchors into world space
	var patrol_world: Array[Dictionary] = []
	var pa_v: Variant = tpl.get("patrol_anchors", [])
	if pa_v is Array:
		for anchor_v: Variant in (pa_v as Array):
			if not (anchor_v is Dictionary):
				continue
			var anc: Dictionary = anchor_v as Dictionary
			var ap: Array = anc.get("local_pos_xz", [0.0, 0.0]) as Array
			var r_off: Vector3 = rot_basis * Vector3(float(ap[0]), 0.0, float(ap[1]))
			var ax: float = origin.x + r_off.x
			var az: float = origin.z + r_off.z
			var ay: float = _sample_ground_y(origin.y, ax, az, ground_sampler)
			patrol_world.append({
				"anchor_id": str(anc.get("anchor_id", "")),
				"role": str(anc.get("role", "")),
				"world_pos": Vector3(ax, ay, az),
				"look_yaw_rad": yaw_rad + deg_to_rad(float(anc.get("look_yaw_deg", 0.0))),
				"patrol_radius_m": float(anc.get("patrol_radius_m", 4.0)),
			})

	# Transform monster lair loot & clue sockets into world space
	var sockets_world: Array[Dictionary] = []
	var sock_v: Variant = tpl.get("loot_and_clue_sockets", [])
	if sock_v is Array:
		for s_v: Variant in (sock_v as Array):
			if not (s_v is Dictionary):
				continue
			var sd: Dictionary = s_v as Dictionary
			var sp: Array = sd.get("local_pos_xz", [0.0, 0.0]) as Array
			var r_off: Vector3 = rot_basis * Vector3(float(sp[0]), 0.0, float(sp[1]))
			var sx: float = origin.x + r_off.x
			var sz: float = origin.z + r_off.z
			var sy: float = _sample_ground_y(origin.y, sx, sz, ground_sampler)
			var said: String = str(sd.get("asset_id", "")).strip_edges()
			sockets_world.append({
				"socket_id": str(sd.get("socket_id", "")),
				"kind": str(sd.get("kind", "")),
				"asset_id": said,
				"asset_verified": (_asset_pool_by_id.has(said) if verify_against_pool else not said.is_empty()),
				"world_pos": Vector3(sx, sy, sz),
			})

	var slope_limits: Dictionary = {}
	var sl_v: Variant = tpl.get("terrain_slope_limits", null)
	if sl_v is Dictionary:
		slope_limits = (sl_v as Dictionary).duplicate(true)
	var zones_out: Dictionary = {}
	var z_v: Variant = tpl.get("zones", null)
	if z_v is Dictionary:
		zones_out = (z_v as Dictionary).duplicate(true)

	return {
		"ok": missing_assets.is_empty() and height_violations == 0 and story_violations == 0,
		"template_id": tid,
		"domain": domain,
		"scale_tier": str(tpl.get("scale_tier", "")),
		"primary_biome": str(tpl.get("primary_biome", "")),
		"faction_id": str(tpl.get("faction_id", "")),
		"faction_culture": str(tpl.get("faction_culture", "")),
		"layout_archetype": str(tpl.get("layout_archetype", tpl.get("variant_archetype", ""))),
		"plaza_topology": str(tpl.get("plaza_topology", town_topology_for_biome_culture(str(tpl.get("primary_biome", "")), str(tpl.get("faction_culture", ""))))),
		"max_height_m": max_height_m,
		"max_stories": max_stories,
		"origin": origin,
		"yaw_rad": yaw_rad,
		"placements": placements,
		"enclosure_kind": enclosure_kind,
		"enclosure_world_xz": enclosure_world_xz,
		"gate_opening_world_xz": gate_opening_world_xz,
		"gate_outward_dir_world_xz": gate_outward_dir_world_xz,
		"gate_width_m": gate_width_m,
		"patrol_anchors_world": patrol_world,
		"loot_and_clue_sockets_world": sockets_world,
		"terrain_slope_limits": slope_limits,
		"zones": zones_out,
		"missing_asset_ids": missing_assets,
		"height_violations": height_violations,
		"story_violations": story_violations,
	}


static func get_template(template_id: String) -> Dictionary:
	var tid: String = template_id.strip_edges()
	if _lair_by_id.has(tid) or tid.begins_with("lair_"):
		_ensure_lairs_loaded()
		if _lair_by_id.has(tid):
			return (_lair_by_id[tid] as Dictionary).duplicate(true)
	_ensure_settlements_loaded()
	if _settlement_by_id.has(tid):
		return (_settlement_by_id[tid] as Dictionary).duplicate(true)
	_ensure_lairs_loaded()
	if _lair_by_id.has(tid):
		return (_lair_by_id[tid] as Dictionary).duplicate(true)
	return {}


static func list_settlement_variants(
	scale_tier: String = "",
	region_biome: String = "",
	faction_culture: String = ""
) -> Array[Dictionary]:
	_ensure_settlements_loaded()
	var norm_tier: String = normalize_scale_tier(scale_tier) if not scale_tier.is_empty() else ""
	var norm_biome: String = normalize_region_biome(region_biome) if not region_biome.is_empty() else ""
	var norm_culture: String = normalize_faction_culture(faction_culture) if not faction_culture.is_empty() else ""
	var out: Array[Dictionary] = []
	for tpl: Dictionary in _settlement_list:
		if not norm_tier.is_empty() and str(tpl.get("scale_tier", "")).strip_edges().to_lower() != norm_tier:
			continue
		if not norm_biome.is_empty() and not _array_contains_str(tpl.get("region_biomes", []), norm_biome) \
				and str(tpl.get("primary_biome", "")).strip_edges().to_lower() != norm_biome:
			continue
		if not norm_culture.is_empty() and str(tpl.get("faction_culture", "")).strip_edges().to_lower() != norm_culture \
				and not _array_contains_str(tpl.get("compatible_cultures", []), norm_culture):
			continue
		out.append(tpl.duplicate(true))
	return out


static func list_lair_variants(faction_id: String = "", biome_id: String = "") -> Array[Dictionary]:
	_ensure_lairs_loaded()
	var norm_fac: String = faction_id.strip_edges().to_lower()
	var norm_bio: String = normalize_region_biome(biome_id) if not biome_id.is_empty() else ""
	var out: Array[Dictionary] = []
	for tpl: Dictionary in _lair_list:
		if not norm_fac.is_empty() and str(tpl.get("faction_id", "")).strip_edges().to_lower() != norm_fac:
			continue
		if not norm_bio.is_empty() and not _array_contains_str(tpl.get("region_biomes", []), norm_bio):
			continue
		out.append(tpl.duplicate(true))
	return out


static func get_settlement_dimensions() -> Dictionary:
	_ensure_settlements_loaded()
	return _settlement_dimensions.duplicate(true)


static func get_lair_factions() -> Array[Dictionary]:
	_ensure_lairs_loaded()
	var out: Array[Dictionary] = []
	for f_d: Dictionary in _lair_factions:
		out.append(f_d.duplicate(true))
	return out


static func list_all_lair_factions() -> Array[String]:
	_ensure_lairs_loaded()
	var out: Array[String] = []
	for f_d: Dictionary in _lair_factions:
		var fid: String = str(f_d.get("faction_id", "")).strip_edges()
		if not fid.is_empty() and not out.has(fid):
			out.append(fid)
	return out


static func get_scale_tier_max_height(scale_tier: String) -> float:
	_ensure_settlements_loaded()
	var norm_tier: String = normalize_scale_tier(scale_tier)
	if _scale_tier_specs.has(norm_tier):
		var spec: Dictionary = _scale_tier_specs[norm_tier] as Dictionary
		return float(spec.get("max_height_m", 48.0))
	match norm_tier:
		"solo_outpost_shrine", "hamlet":
			return 8.5
		"village":
			return 10.5
		"market_town":
			return 12.5
		"fortified_town":
			return 15.0
		_:
			return 48.0


static func has_catalog_asset(asset_id: String) -> bool:
	_ensure_asset_pool_loaded()
	return _asset_pool_by_id.has(asset_id.strip_edges())


static func get_asset_pool_entry(asset_id: String) -> Dictionary:
	_ensure_asset_pool_loaded()
	var aid: String = asset_id.strip_edges()
	if _asset_pool_by_id.has(aid):
		return (_asset_pool_by_id[aid] as Dictionary).duplicate(true)
	return {}


static func _slot_obb_corners(slot: Dictionary, pool_entry: Dictionary) -> PackedVector2Array:
	var pos_xz: Array = slot.get("local_pos_xz", [0.0, 0.0]) as Array
	var cx: float = float(pos_xz[0]) if pos_xz.size() >= 1 else 0.0
	var cz: float = float(pos_xz[1]) if pos_xz.size() >= 2 else 0.0
	var scale_f: float = float(slot.get("scale", 1.0))
	var bounds: Vector3 = pool_entry.get("boundsM", Vector3.ONE) as Vector3
	var hw: float = bounds.x * scale_f * 0.5
	var hd: float = bounds.z * scale_f * 0.5
	var yaw: float = deg_to_rad(float(slot.get("yaw_deg", 0.0)))
	var c: float = cos(yaw)
	var s: float = sin(yaw)
	var corners := PackedVector2Array()
	for lp: Vector2 in [Vector2(-hw, -hd), Vector2(hw, -hd), Vector2(hw, hd), Vector2(-hw, hd)]:
		corners.append(Vector2(cx + lp.x * c + lp.y * s, cz - lp.x * s + lp.y * c))
	return corners


static func _sat_obb_overlaps(pa: PackedVector2Array, pb: PackedVector2Array) -> bool:
	var polys: Array[PackedVector2Array] = [pa, pb]
	for poly: PackedVector2Array in polys:
		for i: int in range(4):
			var a: Vector2 = poly[i]
			var b: Vector2 = poly[(i + 1) % 4]
			var edge: Vector2 = b - a
			var axis := Vector2(-edge.y, edge.x)
			var len_sq: float = axis.length_squared()
			if len_sq < 1e-10:
				continue
			axis = axis / sqrt(len_sq)
			var a_lo: float = INF
			var a_hi: float = -INF
			for pt: Vector2 in pa:
				var p: float = pt.dot(axis)
				a_lo = minf(a_lo, p)
				a_hi = maxf(a_hi, p)
			var b_lo: float = INF
			var b_hi: float = -INF
			for pt: Vector2 in pb:
				var p: float = pt.dot(axis)
				b_lo = minf(b_lo, p)
				b_hi = maxf(b_hi, p)
			if a_hi <= b_lo + 0.001 or b_hi <= a_lo + 0.001:
				return false
	return true


const BANNED_MONSTER_LAIR_ASSETS: PackedStringArray = [
	"c6_homeland_orc_hide_yurt_lodge",
	"c6_homeland_orc_rib_butcher_shed",
	"c6_homeland_orc_pelt_bazaar_stall",
	"c8_war_field_triage_pavilion",
	"c8_war_refugee_relief_shelter",
	"c1_lab_orcish_subterranean_granary_cabin",
	"c1_lab_aquifer_crystal_survey_shelter",
	"c11_trp_biolume_spore_safe_lodge",
	"c1_rural_shanty_thatch_lean_to_hovel",
	"c1_rural_ruined_watchpost_charred_cottage",
	"c8_str_nightwatch_booth",
	"c10_rdw_caravan_campfire_laager",
	"c10_run_moss_roof_prayer_pavilion",
	"c7_homeb_lizardfolk_stilted_reed_lodge",
	"c7_homeb_lizardfolk_smokefish_bamboo_hut",
	"c7_homeb_lizardfolk_fen_dugout_landing",
	"c10_frm_morningglory_bamboo_fence",
	"c7_town_defense_palisade_t1",
	"c1_furn_roasting_spit_tavern_hearth",
	"c3_ca_furn_riveted_strongbox_vault_counter",
]


## Audits a single template for catalog existence, previewOnlyMesh exclusion,
## scale-height and story-band compliance, civilized-house exclusion in monster
## lairs, and 2D SAT rotated-box non-overlap.
static func check_template_integrity(template_id: String) -> Dictionary:
	_ensure_loaded()
	var tid: String = template_id.strip_edges()
	var tpl: Dictionary = {}
	var is_lair_tpl: bool = false
	if _settlement_by_id.has(tid):
		tpl = _settlement_by_id[tid] as Dictionary
	elif _lair_by_id.has(tid):
		tpl = _lair_by_id[tid] as Dictionary
		is_lair_tpl = true
	else:
		return {"ok": false, "template_id": tid, "error": "unknown_template_id"}

	var max_h: float = float(tpl.get("max_height_m", 48.0))
	var max_s: int = int(tpl.get("max_stories", 5))
	var missing: Array[String] = []
	var preview_hits: Array[String] = []
	var height_violations: Array[String] = []
	var story_violations: Array[String] = []
	var civilized_lair_violations: Array[String] = []
	var overlaps: Array[String] = []

	var slots: Array = tpl.get("slots", []) as Array
	var obbs: Array[PackedVector2Array] = []
	var slot_ids: Array[String] = []

	for slot_v: Variant in slots:
		if not (slot_v is Dictionary):
			continue
		var slot: Dictionary = slot_v as Dictionary
		var sid: String = str(slot.get("slot_id", ""))
		var aid: String = str(slot.get("asset_id", "")).strip_edges()
		var scale_f: float = float(slot.get("scale", 1.0))

		if is_lair_tpl and BANNED_MONSTER_LAIR_ASSETS.has(aid):
			civilized_lair_violations.append("%s:%s" % [sid, aid])

		if not _asset_pool_by_id.has(aid):
			missing.append("%s:%s" % [sid, aid])
			obbs.append(PackedVector2Array())
			slot_ids.append(sid)
		else:
			var entry: Dictionary = _asset_pool_by_id[aid] as Dictionary
			if bool(entry.get("previewOnlyMesh", false)):
				preview_hits.append("%s:%s" % [sid, aid])
			var bounds: Vector3 = entry.get("boundsM", Vector3.ZERO) as Vector3
			if bounds.y > max_h + 0.001 or bounds.y * scale_f > max_h + 0.001:
				height_violations.append("%s:%s(%.2fm>%.2fm)" % [sid, aid, bounds.y, max_h])
			var sb: String = str(entry.get("storyBand", "prop_only"))
			if story_band_rank(sb) > max_s:
				story_violations.append("%s:%s(%s>%d)" % [sid, aid, sb, max_s])
			obbs.append(_slot_obb_corners(slot, entry))
			slot_ids.append(sid)

		var fb_v: Variant = slot.get("fallback_asset_ids", [])
		if fb_v is Array:
			for f_v: Variant in (fb_v as Array):
				var fid: String = str(f_v).strip_edges()
				if is_lair_tpl and BANNED_MONSTER_LAIR_ASSETS.has(fid):
					civilized_lair_violations.append("%s_fb:%s" % [sid, fid])
				if not _asset_pool_by_id.has(fid):
					missing.append("%s_fb:%s" % [sid, fid])
				else:
					var fe: Dictionary = _asset_pool_by_id[fid] as Dictionary
					var fb_b: Vector3 = fe.get("boundsM", Vector3.ZERO) as Vector3
					if fb_b.y > max_h + 0.001:
						height_violations.append("%s_fb:%s(%.2fm>%.2fm)" % [sid, fid, fb_b.y, max_h])

	# Also audit loot_and_clue_sockets if present
	var sock_v: Variant = tpl.get("loot_and_clue_sockets", [])
	if sock_v is Array:
		for s_v: Variant in (sock_v as Array):
			if s_v is Dictionary:
				var sd: Dictionary = s_v as Dictionary
				var said: String = str(sd.get("asset_id", "")).strip_edges()
				if is_lair_tpl and BANNED_MONSTER_LAIR_ASSETS.has(said):
					civilized_lair_violations.append("socket:%s" % said)
				if not _asset_pool_by_id.has(said):
					missing.append("socket:%s" % said)

	for i: int in range(obbs.size()):
		if obbs[i].size() != 4:
			continue
		for j: int in range(i + 1, obbs.size()):
			if obbs[j].size() != 4:
				continue
			if _sat_obb_overlaps(obbs[i], obbs[j]):
				overlaps.append("%s_vs_%s" % [slot_ids[i], slot_ids[j]])

	return {
		"ok": missing.is_empty() and preview_hits.is_empty() and height_violations.is_empty() and story_violations.is_empty() and civilized_lair_violations.is_empty() and overlaps.is_empty(),
		"template_id": tid,
		"slot_count": slot_ids.size(),
		"missing_assets": missing,
		"preview_only_assets": preview_hits,
		"height_violations": height_violations,
		"story_violations": story_violations,
		"civilized_lair_violations": civilized_lair_violations,
		"overlaps": overlaps,
	}


static func audit_all_templates() -> Dictionary:
	_ensure_loaded()
	var total_missing: int = 0
	var total_preview: int = 0
	var total_height: int = 0
	var total_story: int = 0
	var total_overlaps: int = 0
	var failing_templates: Array[String] = []

	for tpl: Dictionary in _settlement_list:
		var tid: String = str(tpl.get("template_id", ""))
		var rep: Dictionary = check_template_integrity(tid)
		total_missing += (rep.get("missing_assets", []) as Array).size()
		total_preview += (rep.get("preview_only_assets", []) as Array).size()
		total_height += (rep.get("height_violations", []) as Array).size()
		total_story += (rep.get("story_violations", []) as Array).size()
		total_overlaps += (rep.get("overlaps", []) as Array).size()
		if not bool(rep.get("ok", false)):
			failing_templates.append(tid)

	for tpl: Dictionary in _lair_list:
		var tid: String = str(tpl.get("template_id", ""))
		var rep: Dictionary = check_template_integrity(tid)
		total_missing += (rep.get("missing_assets", []) as Array).size()
		total_preview += (rep.get("preview_only_assets", []) as Array).size()
		total_height += (rep.get("height_violations", []) as Array).size()
		total_story += (rep.get("story_violations", []) as Array).size()
		total_overlaps += (rep.get("overlaps", []) as Array).size()
		if not bool(rep.get("ok", false)):
			failing_templates.append(tid)

	return {
		"ok": failing_templates.is_empty(),
		"settlement_variant_count": _settlement_list.size(),
		"monster_lair_count": _lair_list.size(),
		"catalog_asset_count": _asset_pool_by_id.size(),
		"missing_asset_count": total_missing,
		"preview_only_count": total_preview,
		"height_violation_count": total_height,
		"story_violation_count": total_story,
		"overlap_count": total_overlaps,
		"failing_templates": failing_templates,
	}

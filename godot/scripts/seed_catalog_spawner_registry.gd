class_name SeedCatalogSpawnerRegistry
extends RefCounted

## Data-Driven Full-Catalog World Spawner Registry (All 16 Asset Categories / 2,801 Assets).
##
## Loads Wave B Seat 1's `res://data/full_catalog_registry.json` when present and
## seamlessly falls back to `res://assets/catalog/catalog_manifest.json`,
## `res://assets/m1_samples/manifest.json`, and built-in 16-category schema fixtures
## so standalone worktrees and live merged builds both resolve all 16 categories with
## zero dead pools.
##
## Guarantees:
## - 100% deterministic FNV-1a 64-bit + SplitMix64 selection (bitwise reproducible and
##   strictly invariant across Low / Medium / High / Ultra quality tiers).
## - Complete coverage across all 16 asset categories:
##   building, complex, furnishing, prop, dish_tableware, relic, flora, biome_wonder,
##   weather_curtain, creature, fauna, pet, garment, weapon_tool, vessel, narrative.
## - Baked-first selection (`prefer_baked = true`) that cleanly selects baked GLBs
##   under partial catalogs and automatically expands to all 2,801 assets once baked.
## - Leak-free district dressing sample mounting ready for 5-line wiring into
##   `seed_world_main.gd` (`WP-070-V`).

const DEFAULT_REGISTRY_PATH: String = "res://data/full_catalog_registry.json"
const DEFAULT_MANIFEST_PATH: String = "res://assets/catalog/catalog_manifest.json"
const DEFAULT_M1_MANIFEST_PATH: String = "res://assets/m1_samples/manifest.json"
const DEFAULT_RULES_PATH: String = "res://data/full_catalog_biome_rules.json"
const AssetIds = preload("res://scripts/seed_asset_id.gd")
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")

const ALL_CATEGORIES: Array[String] = [
	"building",
	"complex",
	"furnishing",
	"prop",
	"dish_tableware",
	"relic",
	"flora",
	"biome_wonder",
	"weather_curtain",
	"creature",
	"fauna",
	"pet",
	"garment",
	"weapon_tool",
	"vessel",
	"narrative",
]

const VALID_QUALITY_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]

const INTERIOR_CATEGORIES: Array[String] = [
	"furnishing",
	"prop",
	"dish_tableware",
	"relic",
]

const NATURE_CATEGORIES: Array[String] = [
	"flora",
	"biome_wonder",
	"weather_curtain",
]

const WILDLIFE_CATEGORIES: Array[String] = [
	"creature",
	"fauna",
	"pet",
]

const GARMENT_CORE_SLOTS: Array[String] = [
	"upper_outfit",
	"lower_outfit",
	"footwear_shoes",
]

const GARMENT_OPTIONAL_SLOTS: Array[String] = [
	"cloak_backpiece",
	"headwear_hat",
	"waist_ornament",
	"face_accessory",
	"hair",
]

const CHANCELLOR_SURCOAT_ID: String = "c3_ms_garment_suncrest_chancellor_surcoat"

# Exact 64-bit FNV-1a and SplitMix64 constants (represented in signed int64 bit pattern).
const FNV_OFFSET_64: int = -3750763034362895579  # 0xcbf29ce484222325
const FNV_PRIME_64: int = 1099511628211          # 0x00000100000001b3
const SM64_GAMMA: int = -7046029254386353131     # 0x9e3779b97f4a7c15
const SM64_MUL1: int = -4658895280553007687      # 0xbf58476d1ce4e5b9
const SM64_MUL2: int = -7723592293110705685      # 0x94d049bb133111eb
const MASK_63: int = 0x7FFFFFFFFFFFFFFF

var _rules: Dictionary = {}
var _rules_path: String = DEFAULT_RULES_PATH
var _rules_loaded: bool = false

var _registry_loaded: bool = false
var _registry_path: String = DEFAULT_REGISTRY_PATH
var _manifest_path: String = DEFAULT_MANIFEST_PATH
var _source_mode: String = "uninitialized"
var _quality_tier: String = "High"
var _world_pool := WorldPool.shared()
var _requires_world_review := false

var _entries_by_id: Dictionary = {}        # id -> normalized internal entry Dictionary
var _selectable_by_category: Dictionary = {}
var _entries_by_category: Dictionary = {}  # category -> Array[Dictionary] (sorted by id)
var _baked_by_category: Dictionary = {}    # category -> Array[Dictionary] (sorted by id)
var _baked_manifest_by_id: Dictionary = {} # id -> {glb_path, meta_path}
var _reviewed_bake_bounds: Dictionary = {}


# =============================================================================
# Deterministic Hashing Utilities (FNV-1a 64-bit + SplitMix64)
# =============================================================================

static func _ushr(v: int, bits: int) -> int:
	if bits <= 0:
		return v
	if bits >= 64:
		return 0
	return ((v >> 1) & MASK_63) >> (bits - 1)


static func _add_u64(a: int, b: int) -> int:
	var lo: int = (a & 0xFFFFFFFF) + (b & 0xFFFFFFFF)
	var hi: int = (_ushr(a, 32) + _ushr(b, 32) + _ushr(lo, 32)) & 0xFFFFFFFF
	return (lo & 0xFFFFFFFF) | (hi << 32)


static func _mul_u64(a: int, b: int) -> int:
	var a0: int = a & 0xFFFF
	var a1: int = _ushr(a, 16) & 0xFFFF
	var a2: int = _ushr(a, 32) & 0xFFFF
	var a3: int = _ushr(a, 48) & 0xFFFF
	var b0: int = b & 0xFFFF
	var b1: int = _ushr(b, 16) & 0xFFFF
	var b2: int = _ushr(b, 32) & 0xFFFF
	var b3: int = _ushr(b, 48) & 0xFFFF
	var c0: int = a0 * b0
	var c1: int = (c0 >> 16) + a0 * b1 + a1 * b0
	var c2: int = (c1 >> 16) + a0 * b2 + a1 * b1 + a2 * b0
	var c3: int = (c2 >> 16) + a0 * b3 + a1 * b2 + a2 * b1 + a3 * b0
	return (c0 & 0xFFFF) | ((c1 & 0xFFFF) << 16) | ((c2 & 0xFFFF) << 32) | ((c3 & 0xFFFF) << 48)


static func fnv1a_64(text: String) -> int:
	var h: int = FNV_OFFSET_64
	var bytes: PackedByteArray = text.to_utf8_buffer()
	for b: int in bytes:
		h = h ^ (b & 0xFF)
		h = _mul_u64(h, FNV_PRIME_64)
	return h


static func splitmix64(state: int) -> int:
	var z: int = _add_u64(state, SM64_GAMMA)
	z = _mul_u64(z ^ _ushr(z, 30), SM64_MUL1)
	z = _mul_u64(z ^ _ushr(z, 27), SM64_MUL2)
	return z ^ _ushr(z, 31)


static func hash_combine(context_key: String, seed_val: int, salt: int = 0) -> int:
	var base_h: int = fnv1a_64(context_key)
	var mixed: int = splitmix64(base_h ^ splitmix64(seed_val))
	if salt != 0:
		mixed = splitmix64(mixed ^ _mul_u64(salt + 1, SM64_GAMMA))
	return mixed & MASK_63


# =============================================================================
# Configuration & Quality Tier (Metadata-Only: Never Alters Selection)
# =============================================================================

func set_quality_tier(tier: String) -> String:
	var clean: String = tier.strip_edges()
	if VALID_QUALITY_TIERS.has(clean):
		_quality_tier = clean
	return _quality_tier


func get_quality_tier() -> String:
	return _quality_tier


func load_rules(rules_path: String = DEFAULT_RULES_PATH) -> Dictionary:
	var target: String = rules_path.strip_edges()
	if target.is_empty():
		target = DEFAULT_RULES_PATH
	_rules_path = target
	var parsed: Variant = _read_json_file(target)
	if parsed is Dictionary:
		_rules = parsed as Dictionary
		_rules_loaded = true
		return {"ok": true, "path": target, "source": "file"}
	_rules = _build_minimal_default_rules()
	_rules_loaded = true
	return {"ok": false, "path": target, "source": "minimal_default"}


func load_registry(
	registry_path: String = DEFAULT_REGISTRY_PATH,
	manifest_path: String = DEFAULT_MANIFEST_PATH
) -> Dictionary:
	if not _rules_loaded:
		load_rules(_rules_path)

	var clean_reg: String = registry_path.strip_edges()
	if clean_reg.is_empty():
		clean_reg = DEFAULT_REGISTRY_PATH
	var clean_man: String = manifest_path.strip_edges()
	if clean_man.is_empty():
		clean_man = DEFAULT_MANIFEST_PATH

	_registry_path = clean_reg
	_manifest_path = clean_man
	_requires_world_review = clean_reg == DEFAULT_REGISTRY_PATH

	_reset_indexes()

	# 1. Load primary full_catalog_registry.json if present (reuse shared SeedAssetHydrator cache for default path).
	var reg_entries: Array = []
	if clean_reg == DEFAULT_REGISTRY_PATH:
		var shared_reg: Dictionary = SeedAssetHydrator.load_full_catalog_registry(clean_reg)
		if bool(shared_reg.get("ok", false)):
			reg_entries = shared_reg.get("entries", []) as Array
	else:
		var reg_parsed: Variant = _read_json_file(clean_reg)
		reg_entries = _extract_entry_list(reg_parsed)
	var reg_base_dir: String = clean_reg.get_base_dir()

	# 2. Index live baked manifests (catalog_manifest.json + m1_samples/manifest.json).
	# Reuse SeedAssetHydrator's shared manifest cache for the default manifest when full registry is active.
	var primary_manifest_entries: Array = []
	if clean_man == DEFAULT_MANIFEST_PATH and not reg_entries.is_empty():
		var shared_man: Dictionary = SeedAssetHydrator.load_catalog_manifest(clean_man)
		if bool(shared_man.get("ok", false)):
			for rec_v: Variant in (shared_man.get("entries", []) as Array):
				if not (rec_v is Dictionary):
					continue
				var rec: Dictionary = rec_v as Dictionary
				if bool(rec.get("skipped", false)):
					continue
				var eid: String = str(rec.get("entry_id", "")).strip_edges()
				if eid.is_empty():
					continue
				var glb_res: String = str(rec.get("glb_path", ""))
				var meta_res: String = str(rec.get("meta_path", ""))
				if (_world_pool.world_mesh_route(eid, rec) == WorldPool.WORLD_MESH
						and _world_pool.world_mesh_path_route(glb_res) == WorldPool.WORLD_MESH
						and not _baked_manifest_by_id.has(eid)):
					_baked_manifest_by_id[eid] = {
						"glb_path": glb_res,
						"meta_path": meta_res,
					}
	else:
		primary_manifest_entries = _ingest_baked_manifest_file(clean_man)
	var m1_manifest_entries: Array = _ingest_baked_manifest_file(DEFAULT_M1_MANIFEST_PATH)

	if not reg_entries.is_empty():
		_source_mode = "full_registry"
		for raw_item: Variant in reg_entries:
			if raw_item is Dictionary:
				var norm: Dictionary = _normalize_registry_entry(raw_item as Dictionary, reg_base_dir, false)
				_insert_entry(norm)
	else:
		# Graceful standalone fallback: combine catalog_manifest + m1_samples + built-in 16-category fixtures.
		var has_cat_man: bool = not primary_manifest_entries.is_empty()
		var has_m1_man: bool = not m1_manifest_entries.is_empty()
		if has_cat_man:
			_source_mode = "manifest_plus_builtin_fixtures"
		elif has_m1_man:
			_source_mode = "m1_samples_plus_builtin_fixtures"
		else:
			_source_mode = "builtin_fixtures"

		var man_dir: String = clean_man.get_base_dir()
		for raw_m: Variant in primary_manifest_entries:
			if raw_m is Dictionary:
				var norm_m: Dictionary = _normalize_registry_entry(raw_m as Dictionary, man_dir, true)
				_insert_entry(norm_m)

		var m1_dir: String = DEFAULT_M1_MANIFEST_PATH.get_base_dir()
		for raw_s: Variant in m1_manifest_entries:
			if raw_s is Dictionary:
				var norm_s: Dictionary = _normalize_registry_entry(raw_s as Dictionary, m1_dir, true)
				_insert_entry(norm_s)

		var fixtures: Array[Dictionary] = _build_builtin_schema_fixtures()
		for fix: Dictionary in fixtures:
			var fid: String = str(fix.get("id", "")).strip_edges()
			if fid.is_empty():
				continue
			if _entries_by_id.has(fid):
				_enrich_existing_entry_from_fixture(_entries_by_id[fid] as Dictionary, fix)
			else:
				var norm_f: Dictionary = _normalize_registry_entry(fix, "res://assets/catalog", false)
				_insert_entry(norm_f)

	_finalize_indexes()
	_baked_manifest_by_id.clear()
	_registry_loaded = true
	return _build_load_summary()


func load_from_entries(
	entries: Array,
	baked_manifest: Dictionary = {},
	rules_path: String = DEFAULT_RULES_PATH
) -> Dictionary:
	load_rules(rules_path)
	_reset_indexes()
	_requires_world_review = false

	for k_raw: Variant in baked_manifest.keys():
		var k: String = str(k_raw).strip_edges()
		if k.is_empty():
			continue
		var v: Variant = baked_manifest[k_raw]
		if v is Dictionary:
			_baked_manifest_by_id[k] = (v as Dictionary).duplicate(true)
		elif bool(v):
			_baked_manifest_by_id[k] = {
				"glb_path": "res://assets/catalog/%s.glb" % k,
				"meta_path": "res://assets/catalog/%s.meta.json" % k,
			}

	_source_mode = "in_memory_entries"
	for raw_item: Variant in entries:
		if raw_item is Dictionary:
			var norm: Dictionary = _normalize_registry_entry(raw_item as Dictionary, "res://assets/catalog", false)
			_insert_entry(norm)

	_finalize_indexes()
	_baked_manifest_by_id.clear()
	_registry_loaded = true
	return _build_load_summary()


func get_entry(entry_id: String) -> Dictionary:
	_ensure_loaded()
	var clean: String = AssetIds.resolve_canonical_asset_id(entry_id.strip_edges())
	if not _entries_by_id.has(clean):
		return {}
	return _export_public_entry(_entries_by_id[clean] as Dictionary)


func get_entries_by_category(category: String, only_baked: bool = false) -> Array[Dictionary]:
	_ensure_loaded()
	var norm_cat: String = _normalize_category(category)
	var src: Array = (_baked_by_category.get(norm_cat, []) as Array) if only_baked else (_entries_by_category.get(norm_cat, []) as Array)
	var out: Array[Dictionary] = []
	for e_raw: Variant in src:
		if e_raw is Dictionary:
			out.append(_export_public_entry(e_raw as Dictionary))
	return out


# =============================================================================
# Public Category Query APIs (Covering ALL 16 Categories)
# =============================================================================

func pick_building_for_lot(
	district: String,
	culture: String,
	footprint_xz: Vector2,
	seed_val: int,
	prefer_baked: bool = true
) -> Dictionary:
	_ensure_loaded()

	var norm_district: String = _normalize_district(district)
	var dist_cfg: Dictionary = _get_district_cfg(norm_district)
	var norm_culture: String = _normalize_culture(culture, str(dist_cfg.get("default_culture", "universal")))
	var cult_cfg: Dictionary = _get_culture_cfg(norm_culture)

	var fx: float = maxf(footprint_xz.x, 1.0)
	var fz: float = maxf(footprint_xz.y, 1.0)
	var lot_area: float = fx * fz
	var lot_max: float = maxf(fx, fz)

	var bld_rule: Dictionary = dist_cfg.get("building", {}) as Dictionary
	var cpx_rule: Dictionary = dist_cfg.get("complex", {}) as Dictionary
	var complex_thresh: float = float(bld_rule.get("complex_threshold_area_m2", 320.0))
	var want_complex: bool = lot_area >= complex_thresh or lot_max >= 20.0

	var bld_tags: Array = _merge_string_arrays(bld_rule.get("preferred_tags", []), cult_cfg.get("preferred_building_tags", []))
	var bld_excl: Array = bld_rule.get("excluded_tags", []) as Array
	var bld_sizes: Array = bld_rule.get("preferred_size_classes", []) as Array
	var cpx_tags: Array = _merge_string_arrays(cpx_rule.get("preferred_tags", []), cult_cfg.get("preferred_building_tags", []))
	var cpx_excl: Array = cpx_rule.get("excluded_tags", []) as Array

	var pool: Array[Dictionary] = []
	for cat_name: String in ["building", "complex"]:
		var cat_list: Array = _selectable_by_category.get(cat_name, []) as Array
		for e_raw: Variant in cat_list:
			if e_raw is Dictionary:
				pool.append(e_raw as Dictionary)

	if pool.is_empty():
		return {}

	var scored: Array[Dictionary] = []
	var any_fit: bool = false
	var any_baked_fit: bool = false

	for e: Dictionary in pool:
		var cat: String = str(e["category"])
		var bnd: Vector3 = e["bounds_v3"] as Vector3
		var fit_info: Dictionary = _evaluate_footprint_fit(bnd, fx, fz)
		var fits: bool = bool(fit_info["fits"])
		if fits:
			any_fit = true
			if bool(e["baked"]):
				any_baked_fit = true

		var score: float = 1.0
		if cat == "complex":
			score += 6.0 if want_complex else 0.5
			score += _score_tag_matches(e, cpx_tags, cpx_excl, 2.5, 4.0)
			score *= float(cpx_rule.get("density_weight", 1.0))
		else:
			score += 4.0 if not want_complex else 2.0
			score += _score_tag_matches(e, bld_tags, bld_excl, 2.5, 4.0)
			if bld_sizes.has(str(e["sizeClass"])):
				score += 2.2
			score *= float(bld_rule.get("density_weight", 1.0))

		score += _score_culture_affinity(e, norm_culture, cult_cfg)

		if fits:
			score += 18.0 + 8.0 * float(fit_info["fill_ratio"])
		else:
			score *= 0.08 * float(fit_info["recommended_scale"])

		scored.append({
			"entry": e,
			"score": maxf(score, 0.05),
			"fits": fits,
			"fit_info": fit_info,
		})

	# Prefer fitting candidates strongly when any fitting candidate exists.
	var effective_scored: Array[Dictionary] = []
	if prefer_baked and any_baked_fit:
		for s: Dictionary in scored:
			if bool(s["fits"]) and bool((s["entry"] as Dictionary)["baked"]):
				effective_scored.append(s)
	elif any_fit and not prefer_baked:
		for s: Dictionary in scored:
			if bool(s["fits"]):
				effective_scored.append(s)

	if effective_scored.is_empty():
		if any_fit:
			for s: Dictionary in scored:
				if bool(s["fits"]):
					effective_scored.append(s)
		else:
			effective_scored = scored

	var ctx_key: String = "lot|%s|%s|%d|%d" % [
		norm_district,
		norm_culture,
		int(round(fx * 10.0)),
		int(round(fz * 10.0)),
	]
	var picked_wrap: Dictionary = _select_one_scored(effective_scored, ctx_key, seed_val, prefer_baked)
	if picked_wrap.is_empty():
		return {}

	var picked_entry: Dictionary = picked_wrap["entry"] as Dictionary
	var fit_res: Dictionary = picked_wrap["fit_info"] as Dictionary
	var out: Dictionary = _export_public_entry(picked_entry)
	out["footprint_fit"] = bool(fit_res["fits"])
	out["rotated_90"] = bool(fit_res["rotated_90"])
	out["recommended_scale"] = float(fit_res["recommended_scale"])
	out["selection_meta"] = {
		"api": "pick_building_for_lot",
		"district": norm_district,
		"culture": norm_culture,
		"lot_footprint_xz": [fx, fz],
		"footprint_fit": bool(fit_res["fits"]),
		"rotated_90": bool(fit_res["rotated_90"]),
		"recommended_scale": float(fit_res["recommended_scale"]),
		"used_baked": bool(picked_entry["baked"]),
		"seed_hash": hash_combine(ctx_key, seed_val, 0),
	}
	return out


func pick_interior_dressing(
	room_kit: String,
	culture: String,
	count: int,
	seed_val: int,
	prefer_baked: bool = true
) -> Array[Dictionary]:
	_ensure_loaded()
	if count <= 0:
		return []

	var norm_kit: String = _normalize_room_kit(room_kit)
	var kit_cfg: Dictionary = _get_room_kit_cfg(norm_kit)
	var norm_culture: String = _normalize_culture(culture, "universal")
	var cult_cfg: Dictionary = _get_culture_cfg(norm_culture)

	var cat_weights: Dictionary = kit_cfg.get("category_weights", {
		"furnishing": 0.35,
		"prop": 0.25,
		"dish_tableware": 0.25,
		"relic": 0.15,
	}) as Dictionary
	var pref_tags: Array = kit_cfg.get("preferred_tags", []) as Array
	var excl_tags: Array = kit_cfg.get("excluded_tags", []) as Array
	var id_tokens: Array = kit_cfg.get("preferred_id_tokens", []) as Array

	var per_cat_scored: Dictionary = {}
	for cat_name: String in INTERIOR_CATEGORIES:
		var cat_list: Array = _selectable_by_category.get(cat_name, []) as Array
		var s_list: Array[Dictionary] = []
		for e_raw: Variant in cat_list:
			if not (e_raw is Dictionary):
				continue
			var e: Dictionary = e_raw as Dictionary
			var score: float = 1.0
			var rk_map: Dictionary = e["room_kits_map"] as Dictionary
			if rk_map.has(norm_kit):
				score += 12.0
			score += _score_tag_matches(e, pref_tags, excl_tags, 2.6, 4.0)
			score += _score_id_tokens(e, id_tokens, 2.2)
			score += _score_culture_affinity(e, norm_culture, cult_cfg)
			if cat_name == "dish_tableware":
				score += _score_tag_matches(e, cult_cfg.get("preferred_dish_tags", []), [], 1.5, 0.0)
			s_list.append({"entry": e, "score": maxf(score, 0.05)})
		per_cat_scored[cat_name] = s_list

	var ctx_key: String = "interior|%s|%s" % [norm_kit, norm_culture]
	var chosen_cats: Array[String] = _allocate_category_slots(INTERIOR_CATEGORIES, cat_weights, count, ctx_key, seed_val, per_cat_scored)

	var used_ids: Dictionary = {}
	var results: Array[Dictionary] = []
	for idx: int in range(chosen_cats.size()):
		var cat_name: String = chosen_cats[idx]
		var s_list: Array = per_cat_scored.get(cat_name, []) as Array
		var picked_wrap: Dictionary = _select_one_scored_excluding(s_list, "%s|%s|%d" % [ctx_key, cat_name, idx], seed_val, idx + 1, prefer_baked, used_ids)
		if picked_wrap.is_empty():
			continue
		var e: Dictionary = picked_wrap["entry"] as Dictionary
		used_ids[str(e["id"])] = true
		var out: Dictionary = _export_public_entry(e)
		out["selection_meta"] = {
			"api": "pick_interior_dressing",
			"room_kit": norm_kit,
			"culture": norm_culture,
			"slot_index": idx,
			"used_baked": bool(e["baked"]),
			"seed_hash": hash_combine("%s|%s|%d" % [ctx_key, cat_name, idx], seed_val, idx + 1),
		}
		results.append(out)

	return results


func pick_biome_nature(
	biome: String,
	elevation_m: float,
	slope_deg: float,
	near_water: bool,
	count: int,
	seed_val: int,
	prefer_baked: bool = true
) -> Array[Dictionary]:
	_ensure_loaded()
	if count <= 0:
		return []
	if _requires_world_review:
		return _pick_world_ecology(biome, elevation_m, slope_deg, near_water, count, seed_val)

	var norm_biome: String = _normalize_biome(biome)
	var b_cfg: Dictionary = _get_biome_cfg(norm_biome)
	var elev_q: int = int(round(elevation_m))
	var slope_q: int = int(round(slope_deg))
	var steep: bool = slope_deg >= 24.0
	var high_alpine: bool = elevation_m >= 95.0
	var low_coastal: bool = elevation_m <= 12.0

	var flora_cfg: Dictionary = b_cfg.get("flora", {}) as Dictionary
	var wonder_cfg: Dictionary = b_cfg.get("biome_wonder", {}) as Dictionary
	var weather_cfg: Dictionary = b_cfg.get("weather_curtain", {}) as Dictionary

	var cat_weights: Dictionary = {
		"flora": float(flora_cfg.get("density_weight", 0.60)) * (0.65 if steep else 1.15),
		"biome_wonder": float(wonder_cfg.get("density_weight", 0.25)) * (1.85 if steep else 1.0),
		"weather_curtain": float(weather_cfg.get("density_weight", 0.15)) * (1.45 if near_water else 1.0),
	}

	var cfg_by_cat: Dictionary = {
		"flora": flora_cfg,
		"biome_wonder": wonder_cfg,
		"weather_curtain": weather_cfg,
	}

	var per_cat_scored: Dictionary = {}
	for cat_name: String in NATURE_CATEGORIES:
		var cat_list: Array = _selectable_by_category.get(cat_name, []) as Array
		var c_cfg: Dictionary = cfg_by_cat[cat_name] as Dictionary
		var pref_tags: Array = c_cfg.get("preferred_tags", []) as Array
		var excl_tags: Array = c_cfg.get("excluded_tags", []) as Array
		var water_tags: Array = c_cfg.get("near_water_tags", []) as Array
		var slope_tags: Array = c_cfg.get("steep_slope_tags", []) as Array

		var s_list: Array[Dictionary] = []
		for e_raw: Variant in cat_list:
			if not (e_raw is Dictionary):
				continue
			var e: Dictionary = e_raw as Dictionary
			var score: float = 1.0
			var b_map: Dictionary = e["biomes_map"] as Dictionary
			if b_map.has(norm_biome):
				score += 10.0
			score += _score_tag_matches(e, pref_tags, excl_tags, 2.8, 4.5)
			if near_water:
				score += _score_tag_matches(e, water_tags, [], 4.5, 0.0)
				if bool(e["hasFluidContainers"]):
					score += 2.0
			if steep:
				score += _score_tag_matches(e, slope_tags, [], 4.2, 0.0)
				var bnd: Vector3 = e["bounds_v3"] as Vector3
				if cat_name == "flora" and maxf(bnd.x, bnd.z) > 6.5:
					score *= 0.45
			if high_alpine:
				score += _score_tag_matches(e, ["alpine", "snow", "pine", "fir", "spruce", "larch", "glacier", "frost", "cliff"], ["tropical", "palm", "coral"], 3.0, 4.0)
			elif low_coastal and near_water:
				score += _score_tag_matches(e, ["coastal", "tidal", "coral", "willow", "reed", "cattail", "spray", "sea_mist"], ["glacier", "blizzard"], 2.5, 3.0)
			s_list.append({"entry": e, "score": maxf(score, 0.05)})
		per_cat_scored[cat_name] = s_list

	var ctx_key: String = "nature|%s|%d|%d|%d" % [norm_biome, elev_q, slope_q, 1 if near_water else 0]
	var chosen_cats: Array[String] = _allocate_category_slots(NATURE_CATEGORIES, cat_weights, count, ctx_key, seed_val, per_cat_scored)

	var used_ids: Dictionary = {}
	var results: Array[Dictionary] = []
	for idx: int in range(chosen_cats.size()):
		var cat_name: String = chosen_cats[idx]
		var s_list: Array = per_cat_scored.get(cat_name, []) as Array
		var picked_wrap: Dictionary = _select_one_scored_excluding(s_list, "%s|%s|%d" % [ctx_key, cat_name, idx], seed_val, idx + 1, prefer_baked, used_ids)
		if picked_wrap.is_empty():
			continue
		var e: Dictionary = picked_wrap["entry"] as Dictionary
		used_ids[str(e["id"])] = true
		var out: Dictionary = _export_public_entry(e)
		out["selection_meta"] = {
			"api": "pick_biome_nature",
			"biome": norm_biome,
			"elevation_m": elevation_m,
			"slope_deg": slope_deg,
			"near_water": near_water,
			"slot_index": idx,
			"used_baked": bool(e["baked"]),
			"seed_hash": hash_combine("%s|%s|%d" % [ctx_key, cat_name, idx], seed_val, idx + 1),
		}
		results.append(out)

	return results


func _pick_world_ecology(biome: String, elevation_m: float, slope_deg: float,
		near_water: bool, count: int, seed_val: int) -> Array[Dictionary]:
	var affinity := _world_pool.canonical_biome(biome)
	var results: Array[Dictionary] = []
	# This legacy consumer places ground clusters. Embedded features need a
	# footing survey; stamps and atmospherics have dedicated consumers.
	for category: String in ["flora", "biome_wonder"]:
		var query := {"category": category, "mode": "ecology_cluster", "zone": "wilderness",
			"surface": "ground", "alignment": "upright", "preferred_biome": affinity}
		var ids := PackedStringArray()
		for row: Dictionary in _world_pool.query_candidates(query):
			var entry: Dictionary = _entries_by_id.get(row.assetId, {})
			if _verified_bake_bounds(entry, row).is_empty():
				continue
			var tags: Dictionary = row.world
			if affinity not in tags.biomes and "universal" not in tags.biomes:
				continue
			var limit: Variant = tags.placement.slopeMaxDeg
			if not is_finite(slope_deg) or slope_deg < 0.0 or (limit != null and slope_deg > float(limit)):
				continue
			ids.append(row.assetId)
		while not ids.is_empty() and results.size() < count:
			query.candidate_ids = ids
			var slot := "legacy_ecology/%s/%s/%d" % [affinity, category, results.size()]
			var picked := _world_pool.select_candidate(query, seed_val, slot)
			if picked.is_empty():
				break
			var entry := _export_public_entry(_entries_by_id[picked.assetId])
			entry.selection_meta = {"api": "pick_biome_nature", "biome": affinity,
				"elevation_m": elevation_m, "slope_deg": slope_deg, "near_water": near_water,
				"slot_index": results.size(), "used_baked": true, "seed_hash": hash_combine(slot, seed_val)}
			results.append(entry)
			ids.remove_at(ids.find(picked.assetId))
	return results


func _verified_bake_bounds(entry: Dictionary, row: Dictionary) -> Dictionary:
	var id: String = row.assetId
	if not _reviewed_bake_bounds.has(id):
		var checked := {}
		if entry.get("baked", false) and entry.get("worldBakeRoute") == WorldPool.WORLD_MESH:
			var metadata: Variant = _read_json_file(str(entry.get("meta_res_path", "")))
			if metadata is Dictionary and _world_pool.bake_rejection(row, metadata).is_empty():
				var minimum: Dictionary = metadata.bounds.get("min", {})
				var maximum: Dictionary = metadata.bounds.get("max", {})
				if minimum.has_all(["x", "y", "z"]) and maximum.has_all(["x", "z"]):
					var corner_x := maxf(absf(minimum.x), absf(maximum.x))
					var corner_z := maxf(absf(minimum.z), absf(maximum.z))
					var radius := Vector2(corner_x, corner_z).length()
					if is_finite(radius) and radius > 0.0 and is_finite(float(minimum.y)):
						checked = {"radius": radius, "min_y": float(minimum.y)}
		_reviewed_bake_bounds[id] = checked
	return _reviewed_bake_bounds[id]


func pick_wildlife_and_monsters(
	biome: String,
	time_of_day: String,
	danger_tier: int,
	count: int,
	seed_val: int,
	prefer_baked: bool = true
) -> Array[Dictionary]:
	_ensure_loaded()
	if count <= 0:
		return []

	var norm_biome: String = _normalize_biome(biome)
	var norm_tod: String = _normalize_time_of_day(time_of_day)
	var tier: int = clampi(danger_tier, 0, 5)

	var b_cfg: Dictionary = _get_biome_cfg(norm_biome)
	var tod_cfg: Dictionary = _get_time_of_day_cfg(norm_tod)
	var tier_cfg: Dictionary = _get_danger_tier_cfg(tier)

	var base_w: Dictionary = tier_cfg.get("category_weights", {"creature": 0.4, "fauna": 0.4, "pet": 0.2}) as Dictionary
	var tod_mults: Dictionary = tod_cfg.get("category_multipliers", {}) as Dictionary
	var cat_weights: Dictionary = {}
	for cat_name: String in WILDLIFE_CATEGORIES:
		var bw: float = float(base_w.get(cat_name, 0.2))
		var tm: float = float(tod_mults.get(cat_name, 1.0))
		var b_sub: Dictionary = b_cfg.get(cat_name, {}) as Dictionary
		var bm: float = float(b_sub.get("density_weight", 1.0))
		cat_weights[cat_name] = maxf(0.0, bw * tm * bm)

	var tier_pref: Array = tier_cfg.get("preferred_tags", []) as Array
	var tier_excl: Array = tier_cfg.get("excluded_tags", []) as Array
	var tod_pref: Array = tod_cfg.get("preferred_tags", []) as Array
	var tod_disc: Array = tod_cfg.get("discouraged_tags", []) as Array

	var per_cat_scored: Dictionary = {}
	for cat_name: String in WILDLIFE_CATEGORIES:
		var cat_list: Array = _selectable_by_category.get(cat_name, []) as Array
		var b_sub: Dictionary = b_cfg.get(cat_name, {}) as Dictionary
		var b_pref: Array = b_sub.get("preferred_tags", []) as Array
		var b_excl: Array = b_sub.get("excluded_tags", []) as Array

		# Exclude playable humanoid NPC race templates from wild monster spawns unless nothing else exists.
		var filtered_list: Array[Dictionary] = []
		var fallback_list: Array[Dictionary] = []
		for e_raw: Variant in cat_list:
			if not (e_raw is Dictionary):
				continue
			var e: Dictionary = e_raw as Dictionary
			if cat_name == "creature" and _is_playable_npc_race_entry(e):
				fallback_list.append(e)
			else:
				filtered_list.append(e)
		if filtered_list.is_empty():
			filtered_list = fallback_list

		var s_list: Array[Dictionary] = []
		for e: Dictionary in filtered_list:
			var score: float = 1.0
			var b_map: Dictionary = e["biomes_map"] as Dictionary
			if b_map.has(norm_biome):
				score += 9.0
			score += _score_tag_matches(e, b_pref, b_excl, 2.8, 4.5)
			score += _score_tag_matches(e, tier_pref, tier_excl, 2.5, 5.0)
			score += _score_tag_matches(e, tod_pref, tod_disc, 2.0, 2.5)
			s_list.append({"entry": e, "score": maxf(score, 0.05)})
		per_cat_scored[cat_name] = s_list

	var ctx_key: String = "wildlife|%s|%s|%d" % [norm_biome, norm_tod, tier]
	var chosen_cats: Array[String] = _allocate_category_slots(WILDLIFE_CATEGORIES, cat_weights, count, ctx_key, seed_val, per_cat_scored)

	var used_ids: Dictionary = {}
	var results: Array[Dictionary] = []
	for idx: int in range(chosen_cats.size()):
		var cat_name: String = chosen_cats[idx]
		var s_list: Array = per_cat_scored.get(cat_name, []) as Array
		var picked_wrap: Dictionary = _select_one_scored_excluding(s_list, "%s|%s|%d" % [ctx_key, cat_name, idx], seed_val, idx + 1, prefer_baked, used_ids)
		if picked_wrap.is_empty():
			continue
		var e: Dictionary = picked_wrap["entry"] as Dictionary
		used_ids[str(e["id"])] = true
		var out: Dictionary = _export_public_entry(e)
		out["selection_meta"] = {
			"api": "pick_wildlife_and_monsters",
			"biome": norm_biome,
			"time_of_day": norm_tod,
			"danger_tier": tier,
			"slot_index": idx,
			"used_baked": bool(e["baked"]),
			"seed_hash": hash_combine("%s|%s|%d" % [ctx_key, cat_name, idx], seed_val, idx + 1),
		}
		results.append(out)

	return results


func pick_npc_loadout(
	race_id: String,
	culture: String,
	role: String,
	seed_val: int,
	prefer_baked: bool = true
) -> Dictionary:
	_ensure_loaded()

	var npc_rules: Dictionary = _rules.get("npc_loadout_rules", {}) as Dictionary
	var races_map: Dictionary = npc_rules.get("races", {}) as Dictionary
	var roles_map: Dictionary = npc_rules.get("roles", {}) as Dictionary

	var clean_race: String = race_id.strip_edges().to_lower()
	if clean_race.is_empty():
		clean_race = "c2_rc_race_morningstar_human"
	var race_cfg: Dictionary = races_map.get(clean_race, {}) as Dictionary
	var inferred_culture: String = str(race_cfg.get("culture", "universal"))
	var norm_culture: String = _normalize_culture(culture, inferred_culture)
	var cult_cfg: Dictionary = _get_culture_cfg(norm_culture)

	var norm_role: String = role.strip_edges().to_lower()
	if norm_role.is_empty() or not roles_map.has(norm_role):
		norm_role = "citizen"
	var role_cfg: Dictionary = roles_map.get(norm_role, {}) as Dictionary

	var restricted_ids: Array = npc_rules.get("chancellor_restricted_ids", [CHANCELLOR_SURCOAT_ID]) as Array
	var allowed_chancellor_roles: Array = npc_rules.get("chancellor_allowed_roles", ["guild_master", "chancellor"]) as Array
	var allow_chancellor_surcoat: bool = allowed_chancellor_roles.has(norm_role)

	var garment_tags: Array = _merge_string_arrays(
		role_cfg.get("garment_tags", []),
		_merge_string_arrays(cult_cfg.get("preferred_garment_tags", []), race_cfg.get("tags", []))
	)
	var weapon_tags: Array = _merge_string_arrays(
		role_cfg.get("weapon_tags", []),
		cult_cfg.get("preferred_weapon_tags", [])
	)
	var offhand_tags: Array = role_cfg.get("offhand_tags", []) as Array

	var req_opt_slots: Array = role_cfg.get("required_optional_slots", []) as Array
	var ctx_key: String = "npc_loadout|%s|%s|%s" % [clean_race, norm_culture, norm_role]

	var all_garments: Array = _selectable_by_category.get("garment", []) as Array
	var garments_by_slot: Dictionary = {}
	var garment_list: Array[Dictionary] = []
	var used_baked_count: int = 0

	# Determine active slots: always core slots + role-required optional slots + deterministic accent slot.
	var slots_to_fill: Array[String] = []
	for cs: String in GARMENT_CORE_SLOTS:
		slots_to_fill.append(cs)
	for rs_v: Variant in req_opt_slots:
		var rs: String = str(rs_v).strip_edges().to_lower()
		if not rs.is_empty() and not slots_to_fill.has(rs):
			slots_to_fill.append(rs)
	# Deterministically include hair slot if hair garments exist, plus up to 1 extra accent slot.
	var opt_idx: int = 0
	for os: String in GARMENT_OPTIONAL_SLOTS:
		opt_idx += 1
		if slots_to_fill.has(os):
			continue
		var roll: int = hash_combine("%s|opt_slot|%s" % [ctx_key, os], seed_val, opt_idx) % 100
		if os == "hair" or roll < 35:
			slots_to_fill.append(os)

	for slot_idx: int in range(slots_to_fill.size()):
		var slot_name: String = slots_to_fill[slot_idx]
		var slot_candidates: Array[Dictionary] = []
		for g_raw: Variant in all_garments:
			if not (g_raw is Dictionary):
				continue
			var g: Dictionary = g_raw as Dictionary
			var gid: String = str(g["id"])
			if not allow_chancellor_surcoat and restricted_ids.has(gid):
				continue
			if not _garment_matches_slot(g, slot_name):
				continue
			var score: float = 1.0
			if str(g["slot"]) == slot_name:
				score += 10.0
			score += _score_tag_matches(g, garment_tags, [], 2.8, 0.0)
			score += _score_culture_affinity(g, norm_culture, cult_cfg)
			slot_candidates.append({"entry": g, "score": maxf(score, 0.05)})

		if slot_candidates.is_empty():
			continue

		var picked_g: Dictionary = _select_one_scored(slot_candidates, "%s|slot|%s" % [ctx_key, slot_name], seed_val + slot_idx * 17, prefer_baked)
		if picked_g.is_empty():
			continue
		var ge: Dictionary = picked_g["entry"] as Dictionary
		var pub_g: Dictionary = _export_public_entry(ge)
		pub_g["assigned_slot"] = slot_name
		garments_by_slot[slot_name] = pub_g
		garment_list.append(pub_g)
		if bool(ge["baked"]):
			used_baked_count += 1

	# Resolve main-hand weapon_tool.
	var all_weapons: Array = _selectable_by_category.get("weapon_tool", []) as Array
	var weapon_scored: Array[Dictionary] = []
	for w_raw: Variant in all_weapons:
		if not (w_raw is Dictionary):
			continue
		var w: Dictionary = w_raw as Dictionary
		var score: float = 1.0
		score += _score_tag_matches(w, weapon_tags, [], 3.0, 0.0)
		score += _score_culture_affinity(w, norm_culture, cult_cfg)
		weapon_scored.append({"entry": w, "score": maxf(score, 0.05)})

	var main_weapon: Dictionary = {}
	var picked_w: Dictionary = _select_one_scored(weapon_scored, "%s|weapon_main" % ctx_key, seed_val + 97, prefer_baked)
	if not picked_w.is_empty():
		var we: Dictionary = picked_w["entry"] as Dictionary
		main_weapon = _export_public_entry(we)
		if bool(we["baked"]):
			used_baked_count += 1

	# Resolve optional offhand_tool when role specifies offhand_tags.
	var offhand_tool: Dictionary = {}
	if not offhand_tags.is_empty():
		var main_id: String = str(main_weapon.get("id", ""))
		var off_scored: Array[Dictionary] = []
		for w_raw: Variant in all_weapons:
			if not (w_raw is Dictionary):
				continue
			var w: Dictionary = w_raw as Dictionary
			if str(w["id"]) == main_id:
				continue
			var match_s: float = _score_tag_matches(w, offhand_tags, [], 4.0, 0.0)
			if match_s > 0.0:
				off_scored.append({"entry": w, "score": 1.0 + match_s + _score_culture_affinity(w, norm_culture, cult_cfg)})
		if not off_scored.is_empty():
			var picked_off: Dictionary = _select_one_scored(off_scored, "%s|weapon_offhand" % ctx_key, seed_val + 131, prefer_baked)
			if not picked_off.is_empty():
				var oe: Dictionary = picked_off["entry"] as Dictionary
				offhand_tool = _export_public_entry(oe)
				if bool(oe["baked"]):
					used_baked_count += 1

	var total_pieces: int = garment_list.size() + (1 if not main_weapon.is_empty() else 0) + (1 if not offhand_tool.is_empty() else 0)
	return {
		"ok": (not garment_list.is_empty()) and (not main_weapon.is_empty()),
		"race_id": clean_race,
		"culture": norm_culture,
		"role": norm_role,
		"garments": garments_by_slot,
		"garment_list": garment_list,
		"weapon_tool": main_weapon,
		"offhand_tool": offhand_tool,
		"used_baked_count": used_baked_count,
		"total_pieces": total_pieces,
		"seed_hash": hash_combine(ctx_key, seed_val, 0),
	}


func pick_harbor_vessels(
	dock_size: String,
	culture: String,
	count: int,
	seed_val: int,
	prefer_baked: bool = true
) -> Array[Dictionary]:
	_ensure_loaded()
	if count <= 0:
		return []

	var norm_dock: String = _normalize_dock_size(dock_size)
	var dock_rules: Dictionary = _rules.get("dock_sizes", {}) as Dictionary
	var d_cfg: Dictionary = dock_rules.get(norm_dock, {}) as Dictionary
	var norm_culture: String = _normalize_culture(culture, "kingdom_greyharbor_south")
	var cult_cfg: Dictionary = _get_culture_cfg(norm_culture)

	var len_range: Array = d_cfg.get("length_range_m", [2.0, 60.0]) as Array
	var min_len: float = float(len_range[0]) if len_range.size() >= 2 else 2.0
	var max_len: float = float(len_range[1]) if len_range.size() >= 2 else 60.0
	var pref_tags: Array = _merge_string_arrays(d_cfg.get("preferred_tags", []), cult_cfg.get("preferred_vessel_tags", []))
	var excl_tags: Array = d_cfg.get("excluded_tags", []) as Array

	var vessel_list: Array = _selectable_by_category.get("vessel", []) as Array
	if vessel_list.is_empty():
		return []

	# Keep watercraft separated from land carriages for harbor dock queries whenever watercraft exist.
	var watercraft_only: bool = norm_dock in ["small", "medium", "large"]
	var filtered: Array[Dictionary] = []
	var fallback_all: Array[Dictionary] = []
	for v_raw: Variant in vessel_list:
		if not (v_raw is Dictionary):
			continue
		var v: Dictionary = v_raw as Dictionary
		fallback_all.append(v)
		if watercraft_only and _is_land_vehicle_entry(v):
			continue
		filtered.append(v)
	if filtered.is_empty():
		filtered = fallback_all

	var scored: Array[Dictionary] = []
	for v: Dictionary in filtered:
		var bnd: Vector3 = v["bounds_v3"] as Vector3
		var vessel_len: float = maxf(bnd.x, bnd.z)
		var score: float = 1.0
		if vessel_len >= min_len and vessel_len <= max_len:
			score += 12.0
		else:
			var dist_out: float = (min_len - vessel_len) if vessel_len < min_len else (vessel_len - max_len)
			score += maxf(0.0, 4.0 - dist_out * 0.25)
		score += _score_tag_matches(v, pref_tags, excl_tags, 3.0, 5.0)
		score += _score_culture_affinity(v, norm_culture, cult_cfg)
		scored.append({"entry": v, "score": maxf(score, 0.05)})

	var ctx_key: String = "vessels|%s|%s" % [norm_dock, norm_culture]
	var used_ids: Dictionary = {}
	var results: Array[Dictionary] = []
	for idx: int in range(count):
		var picked_wrap: Dictionary = _select_one_scored_excluding(scored, "%s|%d" % [ctx_key, idx], seed_val, idx + 1, prefer_baked, used_ids)
		if picked_wrap.is_empty():
			break
		var e: Dictionary = picked_wrap["entry"] as Dictionary
		used_ids[str(e["id"])] = true
		var out: Dictionary = _export_public_entry(e)
		out["selection_meta"] = {
			"api": "pick_harbor_vessels",
			"dock_size": norm_dock,
			"culture": norm_culture,
			"slot_index": idx,
			"used_baked": bool(e["baked"]),
			"seed_hash": hash_combine("%s|%d" % [ctx_key, idx], seed_val, idx + 1),
		}
		results.append(out)

	return results


func pick_narrative_props(
	arc_tag: String,
	biome: String,
	count: int,
	seed_val: int,
	prefer_baked: bool = true
) -> Array[Dictionary]:
	_ensure_loaded()
	if count <= 0:
		return []

	var norm_biome: String = _normalize_biome(biome)
	var b_cfg: Dictionary = _get_biome_cfg(norm_biome)
	var clean_arc: String = arc_tag.strip_edges().to_lower()
	var arcs_map: Dictionary = _rules.get("narrative_arcs", {}) as Dictionary
	var arc_cfg: Dictionary = arcs_map.get(clean_arc, arcs_map.get("any", {})) as Dictionary
	var b_nar_cfg: Dictionary = b_cfg.get("narrative", {}) as Dictionary

	var pref_tags: Array = _merge_string_arrays(arc_cfg.get("preferred_tags", []), b_nar_cfg.get("preferred_tags", []))
	if not clean_arc.is_empty() and not pref_tags.has(clean_arc):
		pref_tags.append(clean_arc)

	var nar_list: Array = _selectable_by_category.get("narrative", []) as Array
	if nar_list.is_empty():
		return []

	var scored: Array[Dictionary] = []
	for n_raw: Variant in nar_list:
		if not (n_raw is Dictionary):
			continue
		var n: Dictionary = n_raw as Dictionary
		var score: float = 1.0
		var b_map: Dictionary = n["biomes_map"] as Dictionary
		if b_map.has(norm_biome):
			score += 8.0
		score += _score_tag_matches(n, pref_tags, [], 3.0, 0.0)
		if not clean_arc.is_empty() and str(n["search_blob"]).contains(clean_arc):
			score += 5.0
		scored.append({"entry": n, "score": maxf(score, 0.05)})

	var ctx_key: String = "narrative|%s|%s" % [clean_arc, norm_biome]
	var used_ids: Dictionary = {}
	var results: Array[Dictionary] = []
	for idx: int in range(count):
		var picked_wrap: Dictionary = _select_one_scored_excluding(scored, "%s|%d" % [ctx_key, idx], seed_val, idx + 1, prefer_baked, used_ids)
		if picked_wrap.is_empty():
			break
		var e: Dictionary = picked_wrap["entry"] as Dictionary
		used_ids[str(e["id"])] = true
		var out: Dictionary = _export_public_entry(e)
		out["selection_meta"] = {
			"api": "pick_narrative_props",
			"arc_tag": clean_arc,
			"biome": norm_biome,
			"slot_index": idx,
			"used_baked": bool(e["baked"]),
			"seed_hash": hash_combine("%s|%d" % [ctx_key, idx], seed_val, idx + 1),
		}
		results.append(out)

	return results


func build_world_coverage_report() -> Dictionary:
	_ensure_loaded()

	var categories_report: Dictionary = {}
	var dead_pools: Array[String] = []
	var covered_count: int = 0
	var total_baked: int = 0
	var garment_slot_counts: Dictionary = {}
	var culture_counts: Dictionary = {}
	var biome_counts: Dictionary = {}

	for cat_name: String in ALL_CATEGORIES:
		var all_arr: Array = _entries_by_category.get(cat_name, []) as Array
		var baked_arr: Array = _baked_by_category.get(cat_name, []) as Array
		var tot: int = all_arr.size()
		var bkd: int = baked_arr.size()
		total_baked += bkd
		var is_dead: bool = (tot == 0)
		if is_dead:
			dead_pools.append(cat_name)
		else:
			covered_count += 1

		var fluid_cnt: int = 0
		var cloth_cnt: int = 0
		for e_raw: Variant in all_arr:
			if not (e_raw is Dictionary):
				continue
			var e: Dictionary = e_raw as Dictionary
			if bool(e["hasFluidContainers"]):
				fluid_cnt += 1
			if bool(e["hasClothParts"]):
				cloth_cnt += 1
			if cat_name == "garment":
				var sl: String = str(e["slot"])
				if not sl.is_empty():
					garment_slot_counts[sl] = int(garment_slot_counts.get(sl, 0)) + 1
			var c_val: String = str(e["culture"])
			if not c_val.is_empty():
				culture_counts[c_val] = int(culture_counts.get(c_val, 0)) + 1
			var b_val: String = str(e["biome"])
			if not b_val.is_empty():
				biome_counts[b_val] = int(biome_counts.get(b_val, 0)) + 1

		categories_report[cat_name] = {
			"total": tot,
			"baked": bkd,
			"unbaked": maxi(0, tot - bkd),
			"baked_ratio": (float(bkd) / float(tot)) if tot > 0 else 0.0,
			"dead_pool": is_dead,
			"has_fluid_containers": fluid_cnt,
			"has_cloth_parts": cloth_cnt,
		}

	var total_assets: int = _entries_by_id.size()
	return {
		"five_stage": _world_pool.coverage_report(),
		"ok": dead_pools.is_empty() and covered_count == ALL_CATEGORIES.size(),
		"source_mode": _source_mode,
		"registry_path": _registry_path,
		"manifest_path": _manifest_path,
		"total_assets": total_assets,
		"total_baked": total_baked,
		"baked_ratio": (float(total_baked) / float(total_assets)) if total_assets > 0 else 0.0,
		"expected_category_count": ALL_CATEGORIES.size(),
		"covered_category_count": covered_count,
		"all_16_categories_covered": covered_count == ALL_CATEGORIES.size(),
		"dead_pools": dead_pools,
		"zero_dead_pools": dead_pools.is_empty(),
		"categories": categories_report,
		"garment_slot_counts": garment_slot_counts,
		"culture_counts": culture_counts,
		"biome_counts": biome_counts,
	}


func mount_district_dressing_sample(
	parent: Node3D,
	hydrator: Object,
	district: String,
	origin: Vector3,
	seed_val: int
) -> Dictionary:
	_ensure_loaded()

	if parent == null or not is_instance_valid(parent):
		return {
			"ok": false,
			"error": "invalid_parent",
			"district": district,
			"mounted_count": 0,
			"root": null,
		}

	var norm_district: String = _normalize_district(district)
	var d_cfg: Dictionary = _get_district_cfg(norm_district)
	var culture: String = str(d_cfg.get("default_culture", "kingdom_morningstar"))
	var biome: String = str(d_cfg.get("biome", "urban_capital"))

	var sample_root := Node3D.new()
	sample_root.name = _sanitize_node_name("CatalogDistrictSample_%s_%d" % [norm_district, abs(seed_val) % 100000])
	sample_root.position = origin
	sample_root.set_meta("district", norm_district)
	sample_root.set_meta("culture", culture)
	sample_root.set_meta("biome", biome)
	sample_root.set_meta("seed", seed_val)
	sample_root.set_meta("quality_tier_at_mount", _quality_tier)
	parent.add_child(sample_root)

	var preview := (
		{"items": _reviewed_district_sample_plan(norm_district, culture, biome, seed_val), "npc_loadout": {}}
		if _requires_world_review else _legacy_district_sample_plan(norm_district, culture, biome, d_cfg, seed_val)
	)
	var mount_plan: Array[Dictionary] = preview.items
	var hydrated_from_counts: Dictionary = {
		"catalog": 0,
		"m1_samples": 0,
		"spike": 0,
		"fallback": 0,
		"anchor": 0,
	}
	var categories_mounted: Dictionary = {}
	var records: Array[Dictionary] = []
	var can_hydrate: bool = (hydrator != null and is_instance_valid(hydrator) and hydrator.has_method("hydrate_asset"))

	for item: Dictionary in mount_plan:
		var entry: Dictionary = item["entry"] as Dictionary
		var eid: String = str(entry.get("id", ""))
		var cat: String = str(entry.get("category", "prop"))
		var lpos: Vector3 = item["local_pos"] as Vector3
		var rot_y: float = float(item["rot_y"])
		var sc: float = clampf(float(item["scale"]), 0.5, 1.5)
		var xform := Transform3D(Basis(Vector3.UP, rot_y).scaled(Vector3.ONE * sc), lpos)
		var node_name: String = _sanitize_node_name("%s_%s" % [str(item["tag"]), eid])

		var mounted_node: Node3D = null
		var source_kind: String = "anchor"

		if can_hydrate:
			var b_arr: Array = entry.get("boundsM", [1.5, 1.5, 1.5]) as Array
			var fb_sz := Vector3(
				float(b_arr[0]) if b_arr.size() >= 3 else 1.5,
				float(b_arr[1]) if b_arr.size() >= 3 else 1.5,
				float(b_arr[2]) if b_arr.size() >= 3 else 1.5
			)
			var h_opts: Dictionary = {
				"node_name": node_name,
				"collision": false,
				"as_creature": cat in ["creature", "fauna", "pet"],
				"fallback_size": fb_sz,
				"forbid_temp_fallback": _requires_world_review,
				"allow_registry_fallback": not _requires_world_review,
			}
			var glb_res: String = str(entry.get("glb_res_path", ""))
			var meta_res: String = str(entry.get("meta_res_path", ""))
			if not glb_res.is_empty() and _path_exists(glb_res):
				h_opts["glb_path"] = glb_res
			if not meta_res.is_empty() and _path_exists(meta_res):
				h_opts["meta_path"] = meta_res

			var hres_v: Variant = hydrator.call("hydrate_asset", eid, sample_root, xform, h_opts)
			if hres_v is Dictionary:
				var hres: Dictionary = hres_v as Dictionary
				mounted_node = hres.get("node", null) as Node3D
				source_kind = str(hres.get("hydrated_from", "fallback"))

		if mounted_node == null:
			if can_hydrate and _requires_world_review:
				continue
			mounted_node = Node3D.new()
			mounted_node.name = node_name
			mounted_node.transform = xform
			sample_root.add_child(mounted_node)
			source_kind = "anchor"

		mounted_node.set_meta("catalog_entry_id", eid)
		mounted_node.set_meta("catalog_category", cat)
		mounted_node.set_meta("catalog_baked", bool(entry.get("baked", false)))
		if source_kind != "anchor":
			_world_pool.record_consumption(eid, "district_sample")

		hydrated_from_counts[source_kind] = int(hydrated_from_counts.get(source_kind, 0)) + 1
		categories_mounted[cat] = int(categories_mounted.get(cat, 0)) + 1
		records.append({
			"entry_id": eid,
			"category": cat,
			"tag": str(item["tag"]),
			"local_pos": lpos,
			"hydrated_from": source_kind,
			"baked": bool(entry.get("baked", false)),
			"zone": item.get("zone", norm_district),
			"footprint_radius_m": item.get("footprint_radius_m", 0.0),
		})

	sample_root.set_meta("mounted_count", records.size())
	sample_root.set_meta("categories_mounted", categories_mounted)

	return {
		"ok": true,
		"district": norm_district,
		"culture": culture,
		"biome": biome,
		"root": sample_root,
		"mounted_count": records.size(),
		"hydrated_from_counts": hydrated_from_counts,
		"categories_mounted": categories_mounted,
		"npc_loadout": preview.npc_loadout,
		"records": records,
	}


func _legacy_district_sample_plan(norm_district: String, culture: String, biome: String,
		d_cfg: Dictionary, seed_val: int) -> Dictionary:
	var room_kit: String = str(d_cfg.get("default_room_kit", "tavern"))
	var dock_size: String = str(d_cfg.get("dock_size", "small"))
	var arc_tag: String = str(d_cfg.get("arc_tag", "guild_commission"))
	var danger_tier: int = int(d_cfg.get("danger_tier", 0))
	var time_of_day: String = str(d_cfg.get("time_of_day", "day"))
	var sample_role: String = str(d_cfg.get("sample_role", "citizen"))
	var elev_m: float = float(d_cfg.get("elevation_m", 24.0))
	var near_water: bool = bool(d_cfg.get("near_water", false))
	var cult_cfg: Dictionary = _get_culture_cfg(culture)
	var race_id: String = str(cult_cfg.get("default_race_id", "c2_rc_race_morningstar_human"))

	var lot_building: Dictionary = pick_building_for_lot(norm_district, culture, Vector2(14.0, 12.0), seed_val + 11, true)
	var interior_items: Array[Dictionary] = pick_interior_dressing(room_kit, culture, 4, seed_val + 23, true)
	var nature_items: Array[Dictionary] = pick_biome_nature(biome, elev_m, 8.0, near_water, 3, seed_val + 37, true)
	var ecology_items: Array[Dictionary] = pick_wildlife_and_monsters(biome, time_of_day, danger_tier, 2, seed_val + 53, true)
	var npc_loadout: Dictionary = pick_npc_loadout(race_id, culture, sample_role, seed_val + 71, true)
	var vessel_items: Array[Dictionary] = pick_harbor_vessels(dock_size, culture, 1, seed_val + 89, true)
	var narrative_items: Array[Dictionary] = pick_narrative_props(arc_tag, biome, 1, seed_val + 101, true)

	var mount_plan: Array[Dictionary] = []
	if not lot_building.is_empty():
		var rot_y: float = (PI * 0.5) if bool(lot_building.get("rotated_90", false)) else 0.0
		mount_plan.append({
			"entry": lot_building,
			"local_pos": Vector3(0.0, 0.0, -9.5),
			"rot_y": rot_y,
			"scale": float(lot_building.get("recommended_scale", 1.0)),
			"tag": "lot_building",
		})

	for i: int in range(interior_items.size()):
		var ang: float = deg_to_rad(-45.0 + float(i) * 30.0)
		mount_plan.append({
			"entry": interior_items[i],
			"local_pos": Vector3(sin(ang) * 4.5, 0.0, cos(ang) * 4.5),
			"rot_y": ang + PI,
			"scale": 1.0,
			"tag": "interior_%d" % i,
		})

	for i: int in range(nature_items.size()):
		var ang: float = deg_to_rad(-115.0 + float(i) * 115.0)
		mount_plan.append({
			"entry": nature_items[i],
			"local_pos": Vector3(sin(ang) * 12.0, 0.0, cos(ang) * 12.0),
			"rot_y": ang,
			"scale": 1.0,
			"tag": "nature_%d" % i,
		})

	for i: int in range(ecology_items.size()):
		var side: float = -1.0 if (i % 2 == 0) else 1.0
		mount_plan.append({
			"entry": ecology_items[i],
			"local_pos": Vector3(side * 7.8, 0.0, 6.2 + float(i) * 2.2),
			"rot_y": -side * 0.6,
			"scale": 1.0,
			"tag": "ecology_%d" % i,
		})

	if not narrative_items.is_empty():
		mount_plan.append({
			"entry": narrative_items[0],
			"local_pos": Vector3(5.8, 0.0, 1.5),
			"rot_y": -0.35,
			"scale": 1.0,
			"tag": "narrative_0",
		})

	if not vessel_items.is_empty() and (norm_district in ["harbor", "hydro_mill", "market"] or near_water):
		mount_plan.append({
			"entry": vessel_items[0],
			"local_pos": Vector3(14.5, 0.0, 12.0),
			"rot_y": 0.4,
			"scale": 1.0,
			"tag": "vessel_0",
		})

	var main_weapon: Dictionary = npc_loadout.get("weapon_tool", {}) as Dictionary
	if not main_weapon.is_empty():
		mount_plan.append({
			"entry": main_weapon,
			"local_pos": Vector3(-5.8, 0.9, 1.5),
			"rot_y": 0.35,
			"scale": 1.0,
			"tag": "loadout_weapon",
		})

	return {"items": mount_plan, "npc_loadout": npc_loadout}


func _reviewed_district_sample_plan(district: String, culture: String, biome: String,
		seed_val: int) -> Array[Dictionary]:
	# The sample shows adjacent outdoor uses on one surveyed flat plane.
	# Each row has its own placement context and baked footing envelope.
	var bands := [
		{"name": "harbor_lot", "count": 1, "query": {"zone": "harbor", "category": "building", "mode": "building_lot"}},
		{"name": "harbor_apron", "count": 2, "query": {"zone": "harbor", "category": "furnishing", "mode": "socket"}},
		{"name": "quay_light", "count": 1, "query": {"zone": "harbor", "category": "prop", "mode": "socket", "role": "lighting"}},
		{"name": "market_stalls", "count": 3, "query": {"zone": "market", "category": "furnishing", "mode": "socket"}},
		{"name": "trade_frontage", "count": 3, "query": {"zone": "trade_route", "category": "prop", "mode": "socket"}},
		{"name": "road_shoulder", "count": 1, "query": {"zone": "rural_road", "category": "biome_wonder",
			"mode": "embedded_landmark", "surface": "road_shoulder", "alignment": "road_tangent"}},
	]
	const AISLE_M := 1.2
	var plan: Array[Dictionary] = []
	var used := {}
	var next_z := -12.0
	for band: Dictionary in bands:
		var query: Dictionary = band.query.duplicate()
		query.merge({"surface": "ground", "alignment": "upright",
			"preferred_culture": culture, "preferred_biome": _world_pool.canonical_biome(biome)})
		var ids := PackedStringArray()
		for row: Dictionary in _world_pool.query_candidates(query):
			var entry: Dictionary = _entries_by_id.get(row.assetId, {})
			if not used.has(row.assetId) and not _verified_bake_bounds(entry, row).is_empty():
				ids.append(row.assetId)
		var row_plan: Array[Dictionary] = []
		var row_radius := 0.0
		var width := 0.0
		for i: int in band.count:
			if ids.is_empty():
				break
			query.candidate_ids = ids
			var slot := "district_sample/%s/%s/%d" % [district, band.name, i]
			var selected := _world_pool.select_candidate(query, seed_val, slot)
			if selected.is_empty():
				break
			var id: String = selected.assetId
			var geometry: Dictionary = _reviewed_bake_bounds[id]
			var spacing: Variant = selected.world.placement.minSpacingM
			var reserved := maxf(geometry.radius, float(spacing) * 0.5 if spacing != null else 0.0)
			row_plan.append({"entry": _export_public_entry(_entries_by_id[id]), "tag": band.name,
				"zone": query.zone, "rot_y": PI * 0.5 if query.alignment == "road_tangent" else 0.0,
				"scale": 1.0, "footprint_radius_m": geometry.radius, "reserved": reserved, "min_y": geometry.min_y})
			row_radius = maxf(row_radius, reserved)
			width += reserved * 2.0 + AISLE_M
			used[id] = true
			ids.remove_at(ids.find(id))
		if row_plan.is_empty():
			continue
		var next_x := -(width - AISLE_M) * 0.5
		for item: Dictionary in row_plan:
			item.local_pos = Vector3(next_x + item.reserved, -item.min_y, next_z + row_radius)
			next_x += item.reserved * 2.0 + AISLE_M
			plan.append(item)
		next_z += row_radius * 2.0 + AISLE_M
	return plan


static func unmount_district_dressing_sample(sample_root: Node3D) -> bool:
	if sample_root == null or not is_instance_valid(sample_root):
		return false
	var p: Node = sample_root.get_parent()
	if p != null and is_instance_valid(p):
		p.remove_child(sample_root)
	sample_root.free()
	return true


# =============================================================================
# Save-Stable Slot Spawning (M2-10)
# =============================================================================
#
# Slot spawning resolves each stable slot key through the world pool's
# 7-factor qualification and pinned rendezvous, mounts the runtime-resolvable
# asset (or the deterministic same-role substitute), records consumption in
# the five-stage coverage ledger, and despawns through the hydrator so spawn
# and despawn cycles leave no orphan nodes or material references behind.

const SLOT_CONSUMER: String = "catalog_spawner"
var _slot_spawns: Dictionary = {}  # slot_key -> Node3D instance id


func get_world_pool() -> SeedWorldAssetPool:
	return _world_pool


## Resolve an ID or retired alias to its canonical catalog entry and route.
func resolve_catalog_entry(id_or_alias: String) -> Dictionary:
	_ensure_loaded()
	var canonical: String = AssetIds.resolve_canonical_asset_id(id_or_alias.strip_edges())
	if canonical.is_empty():
		return {}
	var entry: Dictionary = get_entry(canonical)
	var tags := _world_pool.get_entry(canonical)
	if entry.is_empty() and tags.is_empty():
		return {}
	return {
		"requested_id": id_or_alias,
		"canonical_id": canonical,
		"alias": canonical != id_or_alias.strip_edges(),
		"entry": entry,
		"world_tags": tags,
		"route": _world_pool.effective_route(canonical) if not tags.is_empty() else str(entry.get("worldBakeRoute", "")),
		"runtime_resolvable": _world_pool.is_runtime_resolvable(canonical),
	}


## Resolve one stable slot (pinned first, then rendezvous) without spawning.
func select_slot_asset(query: Dictionary, seed_val: int, slot_key: String, auto_pin: bool = true) -> Dictionary:
	_ensure_loaded()
	var selection := _world_pool.resolve_slot_selection(query, seed_val, slot_key, auto_pin)
	if selection.is_empty():
		return {}
	var realized := str(selection.get("realized_id", ""))
	selection["entry"] = get_entry(realized) if not realized.is_empty() else {}
	return selection


## Spawn the asset for a stable slot under `parent`. Returns the selection
## plus `node`, `hydrated_from` and `entry_id` (the mounted asset).
func spawn_slot_asset(
	parent: Node3D,
	hydrator: Object,
	query: Dictionary,
	seed_val: int,
	slot_key: String,
	xform: Transform3D = Transform3D.IDENTITY,
	opts: Dictionary = {}
) -> Dictionary:
	if parent == null or not is_instance_valid(parent):
		return {"ok": false, "error": "invalid_parent", "slot_key": slot_key, "node": null}
	if hydrator == null or not is_instance_valid(hydrator) or not hydrator.has_method("hydrate_asset"):
		return {"ok": false, "error": "invalid_hydrator", "slot_key": slot_key, "node": null}
	if _slot_spawns.has(slot_key):
		despawn_slot_asset(slot_key, hydrator)
	var selection := select_slot_asset(query, seed_val, slot_key, bool(opts.get("auto_pin", true)))
	if selection.is_empty():
		return {"ok": false, "error": "no_candidate", "slot_key": slot_key, "node": null}
	var entry_id := str(selection.realized_id)
	var h_opts: Dictionary = (opts.get("hydrate_opts", {}) as Dictionary).duplicate(true)
	if entry_id.is_empty():
		# No runtime-resolvable candidate: mount the visible proxy for the
		# intended asset rather than dropping the slot or leaving a void.
		entry_id = str(selection.intended_id)
		h_opts["allow_registry_fallback"] = false
	h_opts["node_name"] = _sanitize_node_name("Slot_%s_%s" % [slot_key, entry_id])
	if not h_opts.has("collision"):
		h_opts["collision"] = false
	var hres_v: Variant = hydrator.call("hydrate_asset", entry_id, parent, xform, h_opts)
	var hres: Dictionary = hres_v if hres_v is Dictionary else {}
	var node: Node3D = hres.get("node", null) as Node3D
	if node == null:
		selection.merge({"ok": false, "error": str(hres.get("error", "hydrate_failed")), "node": null}, true)
		return selection
	node.set_meta("slot_key", slot_key)
	node.set_meta("catalog_entry_id", entry_id)
	node.set_meta("intended_entry_id", str(selection.intended_id))
	node.set_meta("slot_source", str(selection.get("source", "")))
	_slot_spawns[slot_key] = node.get_instance_id()
	var hydrated_from := str(hres.get("hydrated_from", "fallback"))
	var consumed := false
	if hydrated_from != "fallback":
		consumed = _world_pool.record_consumption(entry_id, SLOT_CONSUMER)
	selection.merge({"ok": true, "node": node, "entry_id": entry_id, "consumed": consumed,
		"hydrated_from": hydrated_from}, true)
	return selection


## Despawn a slot by key (or by its node). Uses the hydrator's release path
## when available so meshes and material overrides are dropped.
func despawn_slot_asset(slot_key_or_node: Variant, hydrator: Object = null) -> bool:
	var key := ""
	var node: Node = null
	if slot_key_or_node is String:
		key = slot_key_or_node
		var node_id: int = int(_slot_spawns.get(key, 0))
		if node_id != 0 and is_instance_id_valid(node_id):
			node = instance_from_id(node_id) as Node
	elif is_instance_valid(slot_key_or_node) and slot_key_or_node is Node:
		node = slot_key_or_node
		key = str(node.get_meta("slot_key", ""))
	_slot_spawns.erase(key)
	if node == null or not is_instance_valid(node):
		return false
	if hydrator != null and is_instance_valid(hydrator) and hydrator.has_method("release_hydrated_hierarchy"):
		hydrator.call("release_hydrated_hierarchy", node)
	else:
		if node.get_parent() != null:
			node.get_parent().remove_child(node)
		node.free()
	return true


func despawn_all_slot_assets(hydrator: Object = null) -> int:
	var count := 0
	for key: String in _slot_spawns.keys():
		if despawn_slot_asset(key, hydrator):
			count += 1
	_slot_spawns.clear()
	return count


func spawned_slot_count() -> int:
	return _slot_spawns.size()


func export_slot_pins() -> Array[Dictionary]:
	return _world_pool.export_pinned_slots()


func import_slot_pins(records: Array) -> Dictionary:
	return _world_pool.import_pinned_slots(records)


# =============================================================================
# Internal Indexing, Normalization & Scoring Helpers
# =============================================================================

func _ensure_loaded() -> void:
	if not _registry_loaded:
		load_registry(_registry_path, _manifest_path)


func _reset_indexes() -> void:
	_entries_by_id.clear()
	_entries_by_category.clear()
	_selectable_by_category.clear()
	_baked_by_category.clear()
	_baked_manifest_by_id.clear()
	_reviewed_bake_bounds.clear()
	for cat_name: String in ALL_CATEGORIES:
		_entries_by_category[cat_name] = []
		_baked_by_category[cat_name] = []


func _ingest_baked_manifest_file(manifest_path: String) -> Array:
	var parsed: Variant = _read_json_file(manifest_path)
	var list: Array = _extract_entry_list(parsed)
	if list.is_empty():
		return []
	var base_dir: String = manifest_path.get_base_dir()
	for raw_item: Variant in list:
		if not (raw_item is Dictionary):
			continue
		var item: Dictionary = raw_item as Dictionary
		if bool(item.get("skipped", false)):
			continue
		var eid: String = _first_str(item, ["id", "entryId", "entry_id"])
		if eid.is_empty():
			continue
		var files_d: Dictionary = item.get("files", {}) as Dictionary if (item.get("files", null) is Dictionary) else {}
		var glb_raw: String = _first_str(files_d, ["glb", "glbPath", "glb_path"])
		if glb_raw.is_empty():
			glb_raw = _first_str(item, ["glbRelPath", "glbPath", "glb", "glb_path"])
		var meta_raw: String = _first_str(files_d, ["meta", "metaPath", "meta_path"])
		if meta_raw.is_empty():
			meta_raw = _first_str(item, ["metaRelPath", "metaPath", "meta", "meta_path"])
		var glb_res: String = _join_res_path(base_dir, glb_raw) if not glb_raw.is_empty() else ""
		var meta_res: String = _join_res_path(base_dir, meta_raw) if not meta_raw.is_empty() else ""
		if (_world_pool.world_mesh_route(eid, item) == WorldPool.WORLD_MESH
				and _world_pool.world_mesh_path_route(glb_res) == WorldPool.WORLD_MESH
				and not _baked_manifest_by_id.has(eid)):
			_baked_manifest_by_id[eid] = {
				"glb_path": glb_res,
				"meta_path": meta_res,
			}
	return list


func _normalize_registry_entry(raw: Dictionary, base_dir: String, from_baked_manifest: bool) -> Dictionary:
	var eid: String = _first_str(raw, ["id", "entryId", "entry_id"])
	if eid.is_empty() or eid != AssetIds.resolve_canonical_asset_id(eid):
		return {}

	var pack_id: String = _first_str(raw, ["packId", "pack_id"])
	var raw_cat: String = _first_str(raw, ["category", "kind", "domain"])
	var cat: String = _infer_category(eid, raw_cat, pack_id, raw)

	var cultures_arr: Array[String] = _extract_string_list(raw, ["cultures", "polityIds", "culture", "polityId", "cultureId"])
	var cultures_map: Dictionary = {}
	var primary_culture: String = ""
	for cv: String in cultures_arr:
		var nc: String = _normalize_culture(cv, "")
		if not nc.is_empty() and not cultures_map.has(nc):
			cultures_map[nc] = true
			if primary_culture.is_empty():
				primary_culture = nc
	if primary_culture.is_empty():
		primary_culture = _infer_culture_from_id(eid, pack_id)
	if not primary_culture.is_empty() and not cultures_map.has(primary_culture):
		cultures_map[primary_culture] = true

	var biomes_arr: Array[String] = _extract_string_list(raw, ["biomes", "biome", "biomeId"])
	var biomes_map: Dictionary = {}
	var primary_biome: String = ""
	for bv: String in biomes_arr:
		var nb: String = _normalize_biome(bv)
		if not nb.is_empty() and not biomes_map.has(nb):
			biomes_map[nb] = true
			if primary_biome.is_empty():
				primary_biome = nb

	var tags_list: Array[String] = _extract_string_list(raw, ["tags"])
	var tags_map: Dictionary = {}
	var clean_tags: Array[String] = []
	for t: String in tags_list:
		var tl: String = t.strip_edges().to_lower()
		if not tl.is_empty() and not tags_map.has(tl):
			tags_map[tl] = true
			clean_tags.append(tl)

	var slot_raw: String = _first_str(raw, ["slot", "wearableSlot", "hostSlot", "equipSlot"])
	if slot_raw.is_empty() and raw.get("wearable", null) is Dictionary:
		slot_raw = _first_str(raw["wearable"] as Dictionary, ["slot", "hostSlot"])
	var slot_lower: String = _normalize_slot(slot_raw, eid, clean_tags, cat)

	var room_kits_map: Dictionary = {}
	var primary_room_kit: String = ""
	var rk_raw: Variant = raw.get("roomKit", raw.get("room_kit", raw.get("roomKits", "")))
	if rk_raw is String:
		var rk_s: String = (rk_raw as String).strip_edges()
		if not rk_s.is_empty():
			var nrk: String = _normalize_room_kit(rk_s)
			room_kits_map[nrk] = true
			primary_room_kit = nrk
	elif rk_raw is Array:
		for rv: Variant in (rk_raw as Array):
			var rs: String = str(rv).strip_edges()
			if not rs.is_empty():
				var nrk: String = _normalize_room_kit(rs)
				if not room_kits_map.has(nrk):
					room_kits_map[nrk] = true
					if primary_room_kit.is_empty():
						primary_room_kit = nrk
	elif rk_raw is Dictionary:
		var rkd: Dictionary = rk_raw as Dictionary
		var rks: String = _first_str(rkd, ["kind", "id", "roomKit", "type"])
		if not rks.is_empty():
			var nrk: String = _normalize_room_kit(rks)
			room_kits_map[nrk] = true
			primary_room_kit = nrk

	var voxel_size_m: float = float(raw.get("voxelSizeM", raw.get("voxelSizeMeters", raw.get("voxel_size_m", 0.0625))))
	if voxel_size_m <= 0.0:
		voxel_size_m = 0.0625
	var bounds_v3: Vector3 = _extract_bounds_v3(raw, voxel_size_m, cat)
	var size_class: String = _first_str(raw, ["sizeClass", "size_class"]).to_lower()
	if size_class.is_empty():
		size_class = _infer_size_class(bounds_v3)

	var has_fluid: bool = bool(raw.get("hasFluidContainers", raw.get("has_fluid_containers", false))) or int(raw.get("fluidContainerCount", 0)) > 0
	var has_cloth: bool = bool(raw.get("hasClothParts", raw.get("has_cloth_parts", false))) or tags_map.has("soft_cloth") or tags_map.has("dynamic_cloth")

	var files_d: Dictionary = raw.get("files", {}) as Dictionary if (raw.get("files", null) is Dictionary) else {}
	var glb_rel: String = _first_str(raw, ["glbRelPath", "glb_rel_path", "glbPath", "glb_path"])
	if glb_rel.is_empty():
		glb_rel = _first_str(files_d, ["glb", "glbPath"])
	var meta_rel: String = _first_str(raw, ["metaRelPath", "meta_rel_path", "metaPath", "meta_path"])
	if meta_rel.is_empty():
		meta_rel = _first_str(files_d, ["meta", "metaPath"])

	var glb_res: String = _resolve_catalog_res_path(glb_rel, base_dir)
	var meta_res: String = _resolve_catalog_res_path(meta_rel, base_dir)

	var baked: bool = false
	if _baked_manifest_by_id.has(eid):
		var bm: Dictionary = _baked_manifest_by_id[eid] as Dictionary
		var bm_glb: String = str(bm.get("glb_path", ""))
		var bm_meta: String = str(bm.get("meta_path", ""))
		if not bm_glb.is_empty():
			glb_res = bm_glb
		if not bm_meta.is_empty():
			meta_res = bm_meta
		baked = true
	elif from_baked_manifest:
		baked = true
	elif raw.has("baked"):
		baked = bool(raw["baked"])
	elif raw.has("isBaked"):
		baked = bool(raw["isBaked"])
	elif raw.has("is_baked"):
		baked = bool(raw["is_baked"])
	elif not glb_res.is_empty() and _path_exists(glb_res):
		baked = true

	# The registry owns eligibility. Stale cached showcase GLBs must never override it.
	var route := _world_pool.world_mesh_route(eid, raw)
	if route == WorldPool.WORLD_MESH:
		route = _world_pool.world_mesh_path_route(glb_res)
	if route != WorldPool.WORLD_MESH:
		glb_rel = ""
		meta_rel = ""
		glb_res = ""
		meta_res = ""
		baked = false
	elif _requires_world_review:
		baked = not glb_res.is_empty() and _path_exists(glb_res)

	var blob_parts: PackedStringArray = PackedStringArray([
		eid.to_lower(),
		pack_id.to_lower(),
		primary_culture.to_lower(),
		primary_biome.to_lower(),
		slot_lower,
		primary_room_kit.to_lower(),
		size_class,
	])
	for ct: String in clean_tags:
		blob_parts.append(ct)
	var search_blob: String = " ".join(blob_parts)

	return {
		"id": eid,
		"category": cat,
		"packId": pack_id,
		"culture": primary_culture,
		"cultures_map": cultures_map,
		"biome": primary_biome,
		"biomes_map": biomes_map,
		"tags": clean_tags,
		"tags_map": tags_map,
		"slot": slot_lower,
		"roomKit": primary_room_kit,
		"room_kits_map": room_kits_map,
		"sizeClass": size_class,
		"bounds_v3": bounds_v3,
		"voxelSizeM": voxel_size_m,
		"hasFluidContainers": has_fluid,
		"hasClothParts": has_cloth,
		"glbRelPath": glb_rel,
		"metaRelPath": meta_rel,
		"glb_res_path": glb_res,
		"meta_res_path": meta_res,
		"baked": baked,
		"id_lower": eid.to_lower(),
		"search_blob": search_blob,
		"worldBakeRoute": route,
	}


func _insert_entry(norm: Dictionary) -> void:
	if norm.is_empty():
		return
	var eid: String = str(norm["id"])
	if _entries_by_id.has(eid):
		var prev: Dictionary = _entries_by_id[eid] as Dictionary
		if (norm["worldBakeRoute"] == WorldPool.WORLD_MESH and bool(prev.get("baked", false))
				and not bool(norm.get("baked", false))):
			norm["baked"] = true
			if str(norm.get("glb_res_path", "")).is_empty():
				norm["glb_res_path"] = str(prev.get("glb_res_path", ""))
			if str(norm.get("meta_res_path", "")).is_empty():
				norm["meta_res_path"] = str(prev.get("meta_res_path", ""))
	_entries_by_id[eid] = norm


func _enrich_existing_entry_from_fixture(existing: Dictionary, fix: Dictionary) -> void:
	var f_cat: String = _normalize_category(str(fix.get("category", "")))
	if not f_cat.is_empty() and str(existing.get("category", "")) != f_cat:
		existing["category"] = f_cat
	if str(existing.get("culture", "")).is_empty() and not str(fix.get("culture", "")).is_empty():
		var nc: String = _normalize_culture(str(fix["culture"]), "universal")
		existing["culture"] = nc
		(existing["cultures_map"] as Dictionary)[nc] = true
	if str(existing.get("biome", "")).is_empty() and not str(fix.get("biome", "")).is_empty():
		var nb: String = _normalize_biome(str(fix["biome"]))
		existing["biome"] = nb
		(existing["biomes_map"] as Dictionary)[nb] = true
	if str(existing.get("roomKit", "")).is_empty() and not str(fix.get("roomKit", "")).is_empty():
		var nrk: String = _normalize_room_kit(str(fix["roomKit"]))
		existing["roomKit"] = nrk
		(existing["room_kits_map"] as Dictionary)[nrk] = true
	if str(existing.get("slot", "")).is_empty() and not str(fix.get("slot", "")).is_empty():
		var sl: String = str(fix["slot"]).strip_edges().to_lower()
		existing["slot"] = sl
	var t_map: Dictionary = existing["tags_map"] as Dictionary
	var t_arr: Array = existing["tags"] as Array
	for ft: Variant in (fix.get("tags", []) as Array):
		var tl: String = str(ft).strip_edges().to_lower()
		if not tl.is_empty() and not t_map.has(tl):
			t_map[tl] = true
			t_arr.append(tl)
	existing["search_blob"] = "%s %s" % [str(existing.get("search_blob", "")), " ".join(PackedStringArray(t_arr))]


func _finalize_indexes() -> void:
	for cat_name: String in ALL_CATEGORIES:
		_selectable_by_category[cat_name] = []
		_entries_by_category[cat_name] = []
		_baked_by_category[cat_name] = []

	var sorted_ids: Array = _entries_by_id.keys()
	sorted_ids.sort()
	for id_raw: Variant in sorted_ids:
		var e: Dictionary = _entries_by_id[id_raw] as Dictionary
		var cat: String = str(e["category"])
		if not _entries_by_category.has(cat):
			cat = "prop"
			e["category"] = cat
		(_entries_by_category[cat] as Array).append(e)
		var selectable: bool = e["worldBakeRoute"] not in ["landform_recipe", "unclassified_landform",
			"calibration_only", "quality_blocked", "missing_build"]
		if _requires_world_review:
			selectable = e["worldBakeRoute"] == WorldPool.WORLD_MESH and e["baked"] and _world_pool.is_reviewed(str(id_raw))
		if selectable:
			(_selectable_by_category[cat] as Array).append(e)
		if bool(e["baked"]):
			(_baked_by_category[cat] as Array).append(e)


func _export_public_entry(e: Dictionary) -> Dictionary:
	var bnd: Vector3 = e["bounds_v3"] as Vector3
	return {
		"id": str(e["id"]),
		"category": str(e["category"]),
		"packId": str(e["packId"]),
		"culture": str(e["culture"]),
		"biome": str(e["biome"]),
		"tags": (e["tags"] as Array).duplicate(),
		"slot": str(e["slot"]),
		"roomKit": str(e["roomKit"]),
		"sizeClass": str(e["sizeClass"]),
		"boundsM": [bnd.x, bnd.y, bnd.z],
		"voxelSizeM": float(e["voxelSizeM"]),
		"hasFluidContainers": bool(e["hasFluidContainers"]),
		"hasClothParts": bool(e["hasClothParts"]),
		"worldBakeRoute": str(e["worldBakeRoute"]),
		"glbRelPath": str(e["glbRelPath"]),
		"metaRelPath": str(e["metaRelPath"]),
		"glb_res_path": str(e["glb_res_path"]),
		"meta_res_path": str(e["meta_res_path"]),
		"baked": bool(e["baked"]),
	}


func _build_load_summary() -> Dictionary:
	var counts_by_cat: Dictionary = {}
	var baked_by_cat: Dictionary = {}
	var missing_cats: Array[String] = []
	var total_baked: int = 0
	for cat_name: String in ALL_CATEGORIES:
		var c_tot: int = (_entries_by_category.get(cat_name, []) as Array).size()
		var c_bkd: int = (_baked_by_category.get(cat_name, []) as Array).size()
		counts_by_cat[cat_name] = c_tot
		baked_by_cat[cat_name] = c_bkd
		total_baked += c_bkd
		if c_tot == 0:
			missing_cats.append(cat_name)

	return {
		"ok": missing_cats.is_empty(),
		"source_mode": _source_mode,
		"registry_path": _registry_path,
		"manifest_path": _manifest_path,
		"rules_path": _rules_path,
		"total_count": _entries_by_id.size(),
		"baked_count": total_baked,
		"category_count": ALL_CATEGORIES.size() - missing_cats.size(),
		"missing_categories": missing_cats,
		"counts_by_category": counts_by_cat,
		"baked_by_category": baked_by_cat,
	}


func _select_one_scored(
	scored: Array[Dictionary],
	context_key: String,
	seed_val: int,
	prefer_baked: bool
) -> Dictionary:
	return _select_one_scored_excluding(scored, context_key, seed_val, 0, prefer_baked, {})


func _select_one_scored_excluding(
	scored: Array,
	context_key: String,
	seed_val: int,
	salt: int,
	prefer_baked: bool,
	excluded_ids: Dictionary
) -> Dictionary:
	if scored.is_empty():
		return {}

	var pool_fresh: Array[Dictionary] = []
	var pool_all: Array[Dictionary] = []
	for item_raw: Variant in scored:
		if not (item_raw is Dictionary):
			continue
		var item: Dictionary = item_raw as Dictionary
		var e: Dictionary = item["entry"] as Dictionary
		pool_all.append(item)
		if not excluded_ids.has(str(e["id"])):
			pool_fresh.append(item)

	var active: Array[Dictionary] = []
	if not pool_fresh.is_empty():
		active.assign(pool_fresh)
	else:
		active.assign(pool_all)
	if active.is_empty():
		return {}

	if prefer_baked:
		var baked_only: Array[Dictionary] = []
		for item: Dictionary in active:
			if bool((item["entry"] as Dictionary)["baked"]):
				baked_only.append(item)
		if not baked_only.is_empty():
			active = baked_only

	# Relevance banding: keep strong matches near top score so domain filters stay sharp while preserving variety.
	var max_score: float = 0.0
	for item: Dictionary in active:
		max_score = maxf(max_score, float(item["score"]))

	var banded: Array[Dictionary] = active
	if max_score >= 4.0:
		var floor_score: float = max_score * 0.45
		var top_band: Array[Dictionary] = []
		for item: Dictionary in active:
			if float(item["score"]) >= floor_score:
				top_band.append(item)
		if not top_band.is_empty():
			banded = top_band

	# Fixed-point integer weights for exact cross-platform bitwise determinism.
	var total_w: int = 0
	var weights: PackedInt64Array = PackedInt64Array()
	weights.resize(banded.size())
	for i: int in range(banded.size()):
		var w_int: int = maxi(1, int(round(float(banded[i]["score"]) * 1000.0)))
		weights[i] = w_int
		total_w += w_int

	if total_w <= 0:
		return banded[0]

	var roll: int = hash_combine(context_key, seed_val, salt) % total_w
	var acc: int = 0
	for i: int in range(banded.size()):
		acc += weights[i]
		if roll < acc:
			return banded[i]

	return banded[banded.size() - 1]


func _allocate_category_slots(
	categories: Array[String],
	cat_weights: Dictionary,
	count: int,
	context_key: String,
	seed_val: int,
	per_cat_scored: Dictionary
) -> Array[String]:
	var available: Array[String] = []
	var weights: Array[int] = []
	var total_w: int = 0
	for c: String in categories:
		var s_arr: Array = per_cat_scored.get(c, []) as Array
		if s_arr.is_empty():
			continue
		var w_val: int = maxi(1, int(round(float(cat_weights.get(c, 0.1)) * 1000.0)))
		available.append(c)
		weights.append(w_val)
		total_w += w_val

	if available.is_empty():
		return []

	var out: Array[String] = []
	# When count >= available.size(), guarantee every positively weighted category (weight >= 50) gets at least 1 slot.
	if count >= available.size():
		for i: int in range(available.size()):
			if weights[i] >= 50:
				out.append(available[i])
		if out.size() > count:
			out.resize(count)

	while out.size() < count:
		var slot_idx: int = out.size()
		var roll: int = hash_combine("%s|cat_slot|%d" % [context_key, slot_idx], seed_val, slot_idx + 17) % total_w
		var acc: int = 0
		var picked: String = available[0]
		for i: int in range(available.size()):
			acc += weights[i]
			if roll < acc:
				picked = available[i]
				break
		out.append(picked)

	return out


func _evaluate_footprint_fit(bounds: Vector3, lot_x: float, lot_z: float) -> Dictionary:
	var bx: float = maxf(bounds.x, 0.5)
	var bz: float = maxf(bounds.z, 0.5)
	var tol: float = 1.05
	var fits_direct: bool = (bx <= lot_x * tol and bz <= lot_z * tol)
	var fits_rot: bool = (bz <= lot_x * tol and bx <= lot_z * tol)

	if fits_direct and fits_rot:
		var asp_direct: float = absf((bx / lot_x) - (bz / lot_z))
		var asp_rot: float = absf((bz / lot_x) - (bx / lot_z))
		var use_rot: bool = asp_rot < asp_direct
		var fill: float = clampf((bx * bz) / maxf(lot_x * lot_z, 1.0), 0.05, 1.0)
		return {"fits": true, "rotated_90": use_rot, "recommended_scale": 1.0, "fill_ratio": fill}
	if fits_direct:
		var fill_d: float = clampf((bx * bz) / maxf(lot_x * lot_z, 1.0), 0.05, 1.0)
		return {"fits": true, "rotated_90": false, "recommended_scale": 1.0, "fill_ratio": fill_d}
	if fits_rot:
		var fill_r: float = clampf((bx * bz) / maxf(lot_x * lot_z, 1.0), 0.05, 1.0)
		return {"fits": true, "rotated_90": true, "recommended_scale": 1.0, "fill_ratio": fill_r}

	var scale_direct: float = minf(lot_x / bx, lot_z / bz)
	var scale_rot: float = minf(lot_x / bz, lot_z / bx)
	var best_rot: bool = scale_rot > scale_direct
	var best_scale: float = clampf(maxf(scale_direct, scale_rot), 0.5, 1.0)
	return {"fits": false, "rotated_90": best_rot, "recommended_scale": best_scale, "fill_ratio": best_scale}


func _score_tag_matches(
	e: Dictionary,
	preferred_tags: Array,
	excluded_tags: Array,
	hit_bonus: float,
	excl_penalty: float
) -> float:
	var score: float = 0.0
	var t_map: Dictionary = e["tags_map"] as Dictionary
	var blob: String = str(e["search_blob"])
	for raw_p: Variant in preferred_tags:
		var p: String = str(raw_p).strip_edges().to_lower()
		if p.is_empty():
			continue
		if t_map.has(p):
			score += hit_bonus
		elif blob.contains(p):
			score += hit_bonus * 0.65
	if excl_penalty > 0.0:
		for raw_x: Variant in excluded_tags:
			var x: String = str(raw_x).strip_edges().to_lower()
			if x.is_empty():
				continue
			if t_map.has(x) or blob.contains(x):
				score -= excl_penalty
	return score


func _score_id_tokens(e: Dictionary, tokens: Array, bonus: float) -> float:
	var id_l: String = str(e["id_lower"])
	var score: float = 0.0
	for raw_t: Variant in tokens:
		var tok: String = str(raw_t).strip_edges().to_lower()
		if not tok.is_empty() and id_l.contains(tok):
			score += bonus
	return score


func _score_culture_affinity(e: Dictionary, norm_culture: String, cult_cfg: Dictionary) -> float:
	if norm_culture.is_empty() or norm_culture == "universal":
		return 0.0
	var score: float = 0.0
	var c_map: Dictionary = e["cultures_map"] as Dictionary
	if c_map.has(norm_culture):
		score += 4.5
	var id_tokens: Array = cult_cfg.get("id_tokens", []) as Array
	score += _score_id_tokens(e, id_tokens, 2.5)
	score += _score_tag_matches(e, cult_cfg.get("tags", []), [], 1.8, 0.0)
	return score


func _garment_matches_slot(g: Dictionary, slot_name: String) -> bool:
	var gs: String = str(g["slot"])
	if not gs.is_empty():
		return gs == slot_name
	var blob: String = str(g["search_blob"])
	match slot_name:
		"upper_outfit":
			return blob.contains("upper") or blob.contains("coat") or blob.contains("tunic") or blob.contains("doublet") or blob.contains("surcoat") or blob.contains("vest") or blob.contains("deel") or blob.contains("robe")
		"lower_outfit":
			return blob.contains("lower") or blob.contains("trouser") or blob.contains("breeches") or blob.contains("skirt") or blob.contains("pants") or blob.contains("chaps")
		"footwear_shoes":
			return blob.contains("footwear") or blob.contains("boot") or blob.contains("shoe") or blob.contains("sandal")
		"cloak_backpiece":
			return blob.contains("cloak") or blob.contains("cape") or blob.contains("mantle") or blob.contains("shawl") or blob.contains("scarf")
		"headwear_hat":
			return blob.contains("hat") or blob.contains("helm") or blob.contains("beret") or blob.contains("tricorn") or blob.contains("circlet") or blob.contains("crown") or blob.contains("hood")
		"waist_ornament":
			return blob.contains("waist") or blob.contains("belt") or blob.contains("sash") or blob.contains("pouch")
		"face_accessory":
			return blob.contains("face") or blob.contains("monocle") or blob.contains("goggle") or blob.contains("mask") or blob.contains("veil")
		"hair":
			return blob.contains("hair") or blob.contains("ponytail") or blob.contains("braid") or blob.contains("locks")
	return false


func _is_playable_npc_race_entry(e: Dictionary) -> bool:
	var id_l: String = str(e["id_lower"])
	var t_map: Dictionary = e["tags_map"] as Dictionary
	return id_l.begins_with("c2_rc_race_") or t_map.has("race") or str(e["packId"]).contains("races_classes")


func _is_land_vehicle_entry(e: Dictionary) -> bool:
	var t_map: Dictionary = e["tags_map"] as Dictionary
	var id_l: String = str(e["id_lower"])
	return (
		t_map.has("land_carriage")
		or t_map.has("caravan")
		or id_l.contains("cart")
		or id_l.contains("wagon")
		or id_l.contains("carriage")
		or id_l.contains("gig")
		or id_l.contains("sled")
	)


func _normalize_category(raw: String) -> String:
	var clean: String = raw.strip_edges().to_lower()
	if ALL_CATEGORIES.has(clean):
		return clean
	var aliases: Dictionary = _rules.get("category_aliases", {}) as Dictionary
	if aliases.has(clean):
		return str(aliases[clean])
	return ""


func _infer_category(eid: String, raw_cat: String, pack_id: String, raw: Dictionary) -> String:
	var norm: String = _normalize_category(raw_cat)
	if not norm.is_empty():
		return norm
	var sample_group: String = str(raw.get("sampleGroup", "")).to_lower()
	var id_l: String = eid.to_lower()
	var pk_l: String = pack_id.to_lower()
	if id_l.contains("_garment_") or id_l.contains("_ward_") or pk_l.contains("wardrobe"):
		return "garment"
	if id_l.contains("_wep_") or id_l.contains("_wpn_") or id_l.begins_with("p3w_") or pk_l.contains("weapons_tools"):
		return "weapon_tool"
	if id_l.contains("_vessel_") or id_l.contains("_veh_") or pk_l.contains("maritime"):
		return "vessel"
	if id_l.contains("_weather_") or pk_l.contains("weather_curtains"):
		return "weather_curtain"
	if id_l.contains("_flora_") or id_l.contains("_flr_") or pk_l.contains("flora"):
		return "flora"
	if id_l.contains("_biome_") or id_l.contains("_bio_") or pk_l.contains("biomes") or pk_l.contains("subterranean"):
		return "biome_wonder"
	if id_l.contains("_dish_") or pk_l.contains("culinary"):
		return "dish_tableware"
	if id_l.contains("_relic_") or pk_l.contains("relics"):
		return "relic"
	if id_l.contains("_pet_") or pk_l.contains("pets"):
		return "pet"
	if id_l.contains("_fauna_") or pk_l.contains("fauna"):
		return "fauna"
	if id_l.contains("_furn_") or pk_l.contains("furnishings"):
		return "furnishing"
	if id_l.contains("_enc_") or id_l.contains("_comm_") or pk_l.contains("quests_factions"):
		return "narrative"
	if id_l.contains("_enclave_") or id_l.contains("courtyard") or id_l.contains("citadel") or pk_l.contains("settlement_layouts"):
		return "complex"
	if sample_group.contains("building") or id_l.contains("_blp_") or id_l.contains("_rural_") or pk_l.contains("buildings"):
		return "building"
	if sample_group.contains("creature") or id_l.begins_with("cfam_") or pk_l.contains("monsters"):
		return "creature"
	return "prop"


func _normalize_biome(raw: String) -> String:
	var clean: String = raw.strip_edges().to_lower()
	var aliases: Dictionary = _rules.get("biome_aliases", {}) as Dictionary
	if aliases.has(clean):
		return str(aliases[clean])
	var biomes: Dictionary = _rules.get("biomes", {}) as Dictionary
	if biomes.has(clean):
		return clean
	return "emerald_forest"


func _normalize_district(raw: String) -> String:
	var clean: String = raw.strip_edges().to_lower()
	var aliases: Dictionary = _rules.get("district_aliases", {}) as Dictionary
	if aliases.has(clean):
		return str(aliases[clean])
	var districts: Dictionary = _rules.get("districts", {}) as Dictionary
	if districts.has(clean):
		return clean
	return "hydro_mill"


func _normalize_culture(raw: String, fallback: String = "universal") -> String:
	var clean: String = raw.strip_edges().to_lower()
	if clean.is_empty():
		return fallback
	var aliases: Dictionary = _rules.get("culture_aliases", {}) as Dictionary
	if aliases.has(clean):
		return str(aliases[clean])
	var cultures: Dictionary = _rules.get("cultures", {}) as Dictionary
	if cultures.has(clean):
		return clean
	return fallback if not fallback.is_empty() else "universal"


func _normalize_room_kit(raw: String) -> String:
	var clean: String = raw.strip_edges().to_lower()
	var aliases: Dictionary = _rules.get("room_kit_aliases", {}) as Dictionary
	if aliases.has(clean):
		return str(aliases[clean])
	var kits: Dictionary = _rules.get("room_kits", {}) as Dictionary
	if kits.has(clean):
		return clean
	return "tavern"


func _normalize_time_of_day(raw: String) -> String:
	var clean: String = raw.strip_edges().to_lower()
	if clean in ["dawn", "day", "dusk", "night"]:
		return clean
	if clean in ["morning", "sunrise"]:
		return "dawn"
	if clean in ["noon", "afternoon", "midday"]:
		return "day"
	if clean in ["evening", "sunset", "twilight"]:
		return "dusk"
	if clean in ["midnight", "dark"]:
		return "night"
	return "day"


func _normalize_dock_size(raw: String) -> String:
	var clean: String = raw.strip_edges().to_lower()
	if clean in ["small", "medium", "large", "airship", "inland"]:
		return clean
	if clean in ["skiff", "river", "canal", "tiny", "s"]:
		return "small"
	if clean in ["merchant", "cog", "caravel", "mid", "m"]:
		return "medium"
	if clean in ["grand", "galleon", "flagship", "deepwater", "l", "xl"]:
		return "large"
	if clean in ["sky", "aerial"]:
		return "airship"
	if clean in ["land", "caravan", "road"]:
		return "inland"
	return "medium"


func _normalize_slot(raw_slot: String, eid: String, tags: Array[String], cat: String) -> String:
	var sl: String = raw_slot.strip_edges().to_lower()
	if not sl.is_empty():
		match sl:
			"torso", "chest", "outer_top", "under_top", "upper":
				return "upper_outfit"
			"legs", "outer_bottom", "lower":
				return "lower_outfit"
			"cape", "cloak", "back":
				return "cloak_backpiece"
			"hat", "head", "helmet", "crown":
				return "headwear_hat"
			"belt", "waist":
				return "waist_ornament"
			"face", "eyes", "mask":
				return "face_accessory"
			"feet", "boots", "shoes", "footwear":
				return "footwear_shoes"
		return sl
	if cat != "garment":
		return ""
	for s_cand: String in ["upper_outfit", "lower_outfit", "cloak_backpiece", "headwear_hat", "waist_ornament", "face_accessory", "footwear_shoes", "hair"]:
		if tags.has(s_cand):
			return s_cand
	var id_l: String = eid.to_lower()
	if id_l.contains("_hat_") or id_l.contains("_helm_") or id_l.contains("_circlet"):
		return "headwear_hat"
	if id_l.contains("_face_") or id_l.contains("monocle") or id_l.contains("goggles") or id_l.contains("mask"):
		return "face_accessory"
	if id_l.contains("_cloak_") or id_l.contains("cape") or id_l.contains("mantle"):
		return "cloak_backpiece"
	if id_l.contains("_lower_") or id_l.contains("trouser") or id_l.contains("breeches") or id_l.contains("chaps"):
		return "lower_outfit"
	if id_l.contains("_waist_") or id_l.contains("belt") or id_l.contains("sash"):
		return "waist_ornament"
	if id_l.contains("_shoe") or id_l.contains("_boot") or id_l.contains("footwear"):
		return "footwear_shoes"
	if id_l.contains("_hair_"):
		return "hair"
	return "upper_outfit"


func _infer_culture_from_id(eid: String, pack_id: String) -> String:
	var combined: String = "%s %s" % [eid.to_lower(), pack_id.to_lower()]
	var cultures: Dictionary = _rules.get("cultures", {}) as Dictionary
	for cname_v: Variant in cultures.keys():
		var cname: String = str(cname_v)
		if cname == "universal":
			continue
		var ccfg: Dictionary = cultures[cname_v] as Dictionary
		for tok_v: Variant in (ccfg.get("id_tokens", []) as Array):
			var tok: String = str(tok_v).to_lower()
			if not tok.is_empty() and combined.contains(tok):
				return cname
	return "universal"


func _extract_bounds_v3(raw: Dictionary, voxel_size_m: float, cat: String) -> Vector3:
	var bm: Variant = raw.get("boundsM", raw.get("bounds_m", raw.get("sizeM", null)))
	if bm is Vector3:
		return bm as Vector3
	if bm is Array and (bm as Array).size() >= 3:
		var a: Array = bm as Array
		return Vector3(maxf(0.1, float(a[0])), maxf(0.1, float(a[1])), maxf(0.1, float(a[2])))
	if bm is Dictionary:
		var d: Dictionary = bm as Dictionary
		if d.has("size") and d["size"] is Dictionary:
			var s: Dictionary = d["size"] as Dictionary
			return Vector3(maxf(0.1, float(s.get("x", 1.0))), maxf(0.1, float(s.get("y", 1.0))), maxf(0.1, float(s.get("z", 1.0))))
		if d.has("x") and d.has("y") and d.has("z"):
			return Vector3(maxf(0.1, float(d["x"])), maxf(0.1, float(d["y"])), maxf(0.1, float(d["z"])))
	var gd: Variant = raw.get("gridDimensions", null)
	if gd is Array and (gd as Array).size() >= 3:
		var g: Array = gd as Array
		return Vector3(
			maxf(0.1, float(g[0]) * voxel_size_m),
			maxf(0.1, float(g[1]) * voxel_size_m),
			maxf(0.1, float(g[2]) * voxel_size_m)
		)
	match cat:
		"building":
			return Vector3(10.0, 8.5, 9.0)
		"complex":
			return Vector3(22.0, 14.0, 20.0)
		"vessel":
			return Vector3(5.5, 6.0, 16.0)
		"biome_wonder":
			return Vector3(9.0, 8.0, 9.0)
		"weather_curtain":
			return Vector3(16.0, 12.0, 16.0)
		"flora":
			return Vector3(4.5, 6.0, 4.5)
		"furnishing":
			return Vector3(1.8, 1.4, 1.2)
		"creature":
			return Vector3(1.2, 1.8, 1.6)
		"fauna", "pet":
			return Vector3(0.7, 0.8, 1.1)
		"garment", "weapon_tool", "dish_tableware", "relic":
			return Vector3(0.6, 0.6, 0.6)
	return Vector3(1.2, 1.2, 1.2)


func _infer_size_class(bounds: Vector3) -> String:
	var max_xz: float = maxf(bounds.x, bounds.z)
	if max_xz < 1.2:
		return "tiny"
	if max_xz < 4.5:
		return "small"
	if max_xz < 13.0:
		return "medium"
	if max_xz < 24.0:
		return "large"
	return "monumental"


func _get_biome_cfg(norm_biome: String) -> Dictionary:
	var biomes: Dictionary = _rules.get("biomes", {}) as Dictionary
	if biomes.has(norm_biome):
		return biomes[norm_biome] as Dictionary
	return biomes.get("emerald_forest", {}) as Dictionary


func _get_district_cfg(norm_district: String) -> Dictionary:
	var districts: Dictionary = _rules.get("districts", {}) as Dictionary
	if districts.has(norm_district):
		return districts[norm_district] as Dictionary
	return districts.get("hydro_mill", {}) as Dictionary


func _get_culture_cfg(norm_culture: String) -> Dictionary:
	var cultures: Dictionary = _rules.get("cultures", {}) as Dictionary
	if cultures.has(norm_culture):
		return cultures[norm_culture] as Dictionary
	return cultures.get("universal", {}) as Dictionary


func _get_room_kit_cfg(norm_kit: String) -> Dictionary:
	var kits: Dictionary = _rules.get("room_kits", {}) as Dictionary
	if kits.has(norm_kit):
		return kits[norm_kit] as Dictionary
	return kits.get("tavern", {}) as Dictionary


func _get_time_of_day_cfg(norm_tod: String) -> Dictionary:
	var tods: Dictionary = _rules.get("time_of_day_profiles", {}) as Dictionary
	if tods.has(norm_tod):
		return tods[norm_tod] as Dictionary
	return tods.get("day", {}) as Dictionary


func _get_danger_tier_cfg(tier: int) -> Dictionary:
	var tiers: Dictionary = _rules.get("danger_tier_weights", {}) as Dictionary
	var key: String = str(clampi(tier, 0, 5))
	if tiers.has(key):
		return tiers[key] as Dictionary
	return tiers.get("1", {}) as Dictionary


static func _merge_string_arrays(a_raw: Variant, b_raw: Variant) -> Array:
	var out: Array = []
	var seen: Dictionary = {}
	for src_v: Variant in [a_raw, b_raw]:
		if src_v is Array:
			for x: Variant in (src_v as Array):
				var s: String = str(x).strip_edges().to_lower()
				if not s.is_empty() and not seen.has(s):
					seen[s] = true
					out.append(s)
	return out


static func _extract_string_list(d: Dictionary, keys: Array[String]) -> Array[String]:
	var out: Array[String] = []
	var seen: Dictionary = {}
	for k: String in keys:
		if not d.has(k):
			continue
		var v: Variant = d[k]
		if v is String:
			var s: String = (v as String).strip_edges()
			if not s.is_empty() and not seen.has(s):
				seen[s] = true
				out.append(s)
		elif v is Array:
			for it: Variant in (v as Array):
				var s2: String = str(it).strip_edges()
				if not s2.is_empty() and not seen.has(s2):
					seen[s2] = true
					out.append(s2)
	return out


static func _first_str(d: Dictionary, keys: Array[String], fallback: String = "") -> String:
	for k: String in keys:
		if d.has(k) and d[k] != null:
			var s: String = str(d[k]).strip_edges()
			if not s.is_empty():
				return s
	return fallback


static func _join_res_path(base_dir: String, rel_or_abs: String) -> String:
	if rel_or_abs.begins_with("res://") or rel_or_abs.begins_with("user://") or rel_or_abs.begins_with("/"):
		return rel_or_abs
	if base_dir.is_empty():
		return rel_or_abs
	return base_dir.path_join(rel_or_abs)


static func _resolve_catalog_res_path(rel_path: String, base_dir: String) -> String:
	var clean: String = rel_path.strip_edges()
	if clean.is_empty():
		return ""
	if clean.begins_with("res://") or clean.begins_with("user://") or clean.begins_with("/"):
		return clean
	if clean.begins_with("assets/") or clean.begins_with("data/"):
		return "res://%s" % clean
	if base_dir.ends_with("/data") or base_dir == "res://data":
		return "res://assets/catalog".path_join(clean)
	return _join_res_path(base_dir, clean)


static func _path_exists(res_path: String) -> bool:
	if res_path.is_empty():
		return false
	if FileAccess.file_exists(res_path):
		return true
	var abs_p: String = ProjectSettings.globalize_path(res_path)
	return FileAccess.file_exists(abs_p)


static func _read_json_file(path: String) -> Variant:
	var clean: String = path.strip_edges()
	if clean.is_empty():
		return null
	var target: String = clean
	if not FileAccess.file_exists(target):
		var abs_p: String = ProjectSettings.globalize_path(clean)
		if not FileAccess.file_exists(abs_p):
			return null
		target = abs_p
	var raw_text: String = FileAccess.get_file_as_string(target)
	if raw_text.strip_edges().is_empty():
		return null
	var parsed: Variant = JSON.parse_string(raw_text)
	raw_text = ""
	return parsed


static func _extract_entry_list(parsed: Variant) -> Array:
	if parsed is Array:
		return parsed as Array
	if not (parsed is Dictionary):
		return []
	var d: Dictionary = parsed as Dictionary
	for key: String in ["entries", "assets", "items", "catalog"]:
		if d.has(key):
			var c: Variant = d[key]
			if c is Array:
				return c as Array
			if c is Dictionary:
				var arr: Array = []
				var cmap: Dictionary = c as Dictionary
				var ckeys: Array = cmap.keys()
				ckeys.sort()
				for ck: Variant in ckeys:
					var cv: Variant = cmap[ck]
					if cv is Dictionary:
						var dup: Dictionary = (cv as Dictionary).duplicate(true)
						if not dup.has("id") and not dup.has("entryId"):
							dup["id"] = str(ck)
						arr.append(dup)
				return arr
	return []


static func _sanitize_node_name(raw: String) -> String:
	var out: String = raw.strip_edges()
	for ch: String in [".", ":", "@", "/", "\"", "%", " "]:
		out = out.replace(ch, "_")
	return out if not out.is_empty() else "CatalogNode"


func _build_minimal_default_rules() -> Dictionary:
	return {
		"all_categories": ALL_CATEGORIES.duplicate(),
		"category_aliases": {},
		"biome_aliases": {},
		"district_aliases": {},
		"culture_aliases": {},
		"room_kit_aliases": {},
		"biomes": {},
		"districts": {},
		"cultures": {},
		"room_kits": {},
		"npc_loadout_rules": {
			"core_slots": GARMENT_CORE_SLOTS.duplicate(),
			"optional_slots": GARMENT_OPTIONAL_SLOTS.duplicate(),
			"chancellor_restricted_ids": [CHANCELLOR_SURCOAT_ID],
			"chancellor_allowed_roles": ["guild_master", "chancellor"],
			"roles": {},
			"races": {},
		},
		"dock_sizes": {},
		"narrative_arcs": {},
		"danger_tier_weights": {},
		"time_of_day_profiles": {},
	}


# =============================================================================
# Built-In 16-Category Schema Fixtures (Standalone Fallback Before Seat 1 Merge)
# =============================================================================

func _build_builtin_schema_fixtures() -> Array[Dictionary]:
	return [
		# 1. building (6 entries spanning small/medium/large footprints & districts)
		{
			"id": "c6_homeland_human_postroad_stable",
			"category": "building",
			"packId": "pack_c6_homeland_spawns_villages",
			"culture": "kingdom_morningstar",
			"biome": "emerald_forest",
			"tags": ["building", "homeland", "rural", "stable", "waystation", "leasable"],
			"slot": "",
			"roomKit": "warehouse",
			"sizeClass": "medium",
			"boundsM": [10.875, 6.4375, 7.6875],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": true,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/c6_homeland_human_postroad_stable.glb",
			"metaRelPath": "res://assets/m1_samples/c6_homeland_human_postroad_stable.meta.json",
		},
		{
			"id": "c10_run_vine_broken_belfry",
			"category": "building",
			"packId": "pack_c10_ancient_ruins_and_shrines",
			"culture": "kingdom_morningstar",
			"biome": "emerald_forest",
			"tags": ["building", "ruin", "belfry", "shrine", "tower", "rural"],
			"slot": "",
			"roomKit": "shrine",
			"sizeClass": "medium",
			"boundsM": [10.0, 11.25, 10.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": true,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/c10_run_vine_broken_belfry.glb",
			"metaRelPath": "res://assets/m1_samples/c10_run_vine_broken_belfry.meta.json",
		},
		{
			"id": "c9_blp_windmill_granary_estate",
			"category": "building",
			"packId": "pack_c9_world_event_and_estate_blueprints",
			"culture": "commonwealth_copperanvil",
			"biome": "urban_capital",
			"tags": ["building", "mill", "granary", "hydro", "workshop", "port_hydro_megacity", "c9_estate_blueprint"],
			"slot": "",
			"roomKit": "warehouse",
			"sizeClass": "large",
			"boundsM": [14.0, 16.0, 12.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/c9_blp_windmill_granary_estate.glb",
			"metaRelPath": "res://assets/m1_samples/c9_blp_windmill_granary_estate.meta.json",
		},
		{
			"id": "c1_rural_crossroad_jettied_waystation_inn",
			"category": "building",
			"packId": "pack_c1_buildings_rural_massing",
			"culture": "kingdom_greyharbor_south",
			"biome": "urban_capital",
			"tags": ["building", "tavern", "inn", "market", "leasable", "premises", "urban"],
			"slot": "",
			"roomKit": "tavern",
			"sizeClass": "medium",
			"boundsM": [11.0, 9.5, 9.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_rural_crossroad_jettied_waystation_inn.glb",
			"metaRelPath": "c1_rural_crossroad_jettied_waystation_inn.meta.json",
		},
		{
			"id": "c1_rural_creek_sawmill_lean_to_workshop",
			"category": "building",
			"packId": "pack_c1_buildings_rural_massing",
			"culture": "commonwealth_copperanvil",
			"biome": "urban_capital",
			"tags": ["building", "sawmill", "mill", "hydro", "workshop", "forge", "small"],
			"slot": "",
			"roomKit": "smithy",
			"sizeClass": "small",
			"boundsM": [7.5, 5.5, 6.5],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_rural_creek_sawmill_lean_to_workshop.glb",
			"metaRelPath": "c1_rural_creek_sawmill_lean_to_workshop.meta.json",
		},
		{
			"id": "c6_harbor_customs_wharf_house",
			"category": "building",
			"packId": "pack_c1_buildings_civic_landmarks",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["building", "harbor", "maritime", "wharf", "customs", "buildings_civic", "port_hydro_megacity"],
			"slot": "",
			"roomKit": "dock",
			"sizeClass": "medium",
			"boundsM": [12.0, 10.0, 10.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c6_harbor_customs_wharf_house.glb",
			"metaRelPath": "c6_harbor_customs_wharf_house.meta.json",
		},

		# 2. complex (4 entries)
		{
			"id": "c9_blp_fountain_atrium_courtyard",
			"category": "complex",
			"packId": "pack_c9_world_event_and_estate_blueprints",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["complex", "courtyard", "grand_capital", "buildings_civic", "dry_hydraulic", "c9_estate_blueprint", "port_hydro_megacity"],
			"slot": "",
			"roomKit": "guild_hall",
			"sizeClass": "large",
			"boundsM": [14.0, 12.0, 15.875],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": true,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/c9_blp_fountain_atrium_courtyard.glb",
			"metaRelPath": "res://assets/m1_samples/c9_blp_fountain_atrium_courtyard.meta.json",
		},
		{
			"id": "c6_guild_bounty_board_hall",
			"category": "complex",
			"packId": "pack_c1_buildings_civic_landmarks",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["complex", "guild", "buildings_civic", "grand_capital", "megacity_pilot_landmark"],
			"slot": "",
			"roomKit": "guild_hall",
			"sizeClass": "large",
			"boundsM": [22.0, 15.0, 18.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c6_guild_bounty_board_hall.glb",
			"metaRelPath": "c6_guild_bounty_board_hall.meta.json",
		},
		{
			"id": "c1_lab_enclave_deep_forge_rail_outpost",
			"category": "complex",
			"packId": "pack_c1_labyrinth_structures_enclaves",
			"culture": "commonwealth_copperanvil",
			"biome": "deepwell_subterranean",
			"tags": ["complex", "labyrinth_enclave", "forge", "dry_hydraulic", "subterranean"],
			"slot": "",
			"roomKit": "smithy",
			"sizeClass": "monumental",
			"boundsM": [26.0, 14.0, 22.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": true,
			"hasClothParts": false,
			"glbRelPath": "c1_lab_enclave_deep_forge_rail_outpost.glb",
			"metaRelPath": "c1_lab_enclave_deep_forge_rail_outpost.meta.json",
		},
		{
			"id": "c6_guild_mana_crystal_watchtower",
			"category": "complex",
			"packId": "pack_c1_buildings_civic_landmarks",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["complex", "citadel", "acropolis", "grand_capital", "buildings_civic", "monument"],
			"slot": "",
			"roomKit": "shrine",
			"sizeClass": "large",
			"boundsM": [18.0, 26.0, 18.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c6_guild_mana_crystal_watchtower.glb",
			"metaRelPath": "c6_guild_mana_crystal_watchtower.meta.json",
		},

		# 3. furnishing (6 entries covering all room kits, 4 backed by real m1_samples GLBs!)
		{
			"id": "c1_furn_clockwork_alchemical_workbench",
			"category": "furnishing",
			"packId": "pack_c1_furnishings_interior_fixtures",
			"culture": "neutral_clockwork_relic_expedition",
			"biome": "urban_capital",
			"tags": ["furnishing", "apothecary", "alchemy", "workshop", "clockwork", "guild", "display_shelf"],
			"slot": "",
			"roomKit": "apothecary",
			"sizeClass": "small",
			"boundsM": [2.2, 1.8, 1.1],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/c1_furn_clockwork_alchemical_workbench.glb",
			"metaRelPath": "res://assets/m1_samples/c1_furn_clockwork_alchemical_workbench.meta.json",
		},
		{
			"id": "c1_furn_oak_abacus_shop_counter",
			"category": "furnishing",
			"packId": "pack_c1_furnishings_interior_fixtures",
			"culture": "kingdom_greyharbor_south",
			"biome": "urban_capital",
			"tags": ["furnishing", "counter", "tavern", "bakery", "guild", "dock", "abacus", "shop"],
			"slot": "",
			"roomKit": "tavern",
			"sizeClass": "small",
			"boundsM": [2.4, 1.1, 0.9],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/c1_furn_oak_abacus_shop_counter.glb",
			"metaRelPath": "res://assets/m1_samples/c1_furn_oak_abacus_shop_counter.meta.json",
		},
		{
			"id": "c4_ca_furn_basalt_quenching_oil_trough",
			"category": "furnishing",
			"packId": "pack_c4_culture_copperanvil_deepforge_railworks",
			"culture": "commonwealth_copperanvil",
			"biome": "urban_capital",
			"tags": ["furnishing", "smithy", "forge", "quench", "trough", "workbench_anvil", "copperanvil"],
			"slot": "",
			"roomKit": "smithy",
			"sizeClass": "small",
			"boundsM": [1.8, 1.0, 1.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": true,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/c4_ca_furn_basalt_quenching_oil_trough.glb",
			"metaRelPath": "res://assets/m1_samples/c4_ca_furn_basalt_quenching_oil_trough.meta.json",
		},
		{
			"id": "c5_furn_inn_copper_washbasin_mirror_vanity",
			"category": "furnishing",
			"packId": "pack_c5_furnishings_craft",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["furnishing", "residence", "homestead", "inn", "vanity", "washbasin", "mirror", "decor"],
			"slot": "",
			"roomKit": "residence",
			"sizeClass": "small",
			"boundsM": [1.2, 1.8, 0.7],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": true,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/c5_furn_inn_copper_washbasin_mirror_vanity.glb",
			"metaRelPath": "res://assets/m1_samples/c5_furn_inn_copper_washbasin_mirror_vanity.meta.json",
		},
		{
			"id": "c3_it_furn_ironbound_pine_feast_bench_table",
			"category": "furnishing",
			"packId": "pack_c3_culture_ironthorn",
			"culture": "marches_ironthorn",
			"biome": "urban_capital",
			"tags": ["furnishing", "tavern", "bakery", "feast", "bench", "table", "hearth"],
			"slot": "",
			"roomKit": "tavern",
			"sizeClass": "small",
			"boundsM": [2.6, 0.9, 1.4],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c3_it_furn_ironbound_pine_feast_bench_table.glb",
			"metaRelPath": "c3_it_furn_ironbound_pine_feast_bench_table.meta.json",
		},
		{
			"id": "c5_furn_heraldic_tapestry_polearm_rack",
			"category": "furnishing",
			"packId": "pack_c5_furnishings_craft",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["furnishing", "guild", "shrine", "smithy", "armory", "heraldic", "tapestry", "rack"],
			"slot": "",
			"roomKit": "guild_hall",
			"sizeClass": "small",
			"boundsM": [1.6, 2.3, 0.6],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": true,
			"glbRelPath": "c5_furn_heraldic_tapestry_polearm_rack.glb",
			"metaRelPath": "c5_furn_heraldic_tapestry_polearm_rack.meta.json",
		},

		# 4. prop (5 entries)
		{
			"id": "c10_urb_oak_ale_cask_stack",
			"category": "prop",
			"packId": "pack_c10_urban_streets_lanterns_and_clutter",
			"culture": "universal",
			"biome": "urban_capital",
			"tags": ["prop", "tavern", "warehouse", "dock", "cask", "ale", "barrel", "cargo"],
			"slot": "",
			"roomKit": "warehouse",
			"sizeClass": "small",
			"boundsM": [1.4, 1.3, 1.2],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": true,
			"hasClothParts": false,
			"glbRelPath": "c10_urb_oak_ale_cask_stack.glb",
			"metaRelPath": "c10_urb_oak_ale_cask_stack.meta.json",
		},
		{
			"id": "c10_urb_roped_cargo_crate_pile",
			"category": "prop",
			"packId": "pack_c10_urban_streets_lanterns_and_clutter",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["prop", "warehouse", "dock", "crate", "cargo", "maritime", "portable_item"],
			"slot": "",
			"roomKit": "dock",
			"sizeClass": "small",
			"boundsM": [1.6, 1.4, 1.5],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c10_urb_roped_cargo_crate_pile.glb",
			"metaRelPath": "c10_urb_roped_cargo_crate_pile.meta.json",
		},
		{
			"id": "c9_exh_grand_guild_bounty_board",
			"category": "prop",
			"packId": "pack_c9_exhibition_civic",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["prop", "guild", "bounty", "notice", "signpost", "urban"],
			"slot": "",
			"roomKit": "guild_hall",
			"sizeClass": "small",
			"boundsM": [2.2, 2.4, 0.6],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c9_exh_grand_guild_bounty_board.glb",
			"metaRelPath": "c9_exh_grand_guild_bounty_board.meta.json",
		},
		{
			"id": "c8_war_purifying_brazier_array",
			"category": "prop",
			"packId": "pack_c8_warfare_and_civic",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["prop", "shrine", "smithy", "brazier", "altar", "sacred", "lantern"],
			"slot": "",
			"roomKit": "shrine",
			"sizeClass": "small",
			"boundsM": [1.2, 1.6, 1.2],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c8_war_purifying_brazier_array.glb",
			"metaRelPath": "c8_war_purifying_brazier_array.meta.json",
		},
		{
			"id": "c10_urb_vented_bread_hamper",
			"category": "prop",
			"packId": "pack_c10_urban_streets_lanterns_and_clutter",
			"culture": "universal",
			"biome": "urban_capital",
			"tags": ["prop", "bakery", "residence", "bread", "hamper", "flour", "slow_life"],
			"slot": "",
			"roomKit": "bakery",
			"sizeClass": "tiny",
			"boundsM": [0.9, 0.8, 0.7],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c10_urb_vented_bread_hamper.glb",
			"metaRelPath": "c10_urb_vented_bread_hamper.meta.json",
		},

		# 5. dish_tableware (4 entries)
		{
			"id": "c2_dish_copperpot_mandrake_cream_stew",
			"category": "dish_tableware",
			"packId": "pack_c2_culinary_tableware",
			"culture": "commonwealth_copperanvil",
			"biome": "urban_capital",
			"tags": ["dish_tableware", "culinary", "dish", "tavern", "apothecary", "stew", "mandrake", "copperpot"],
			"slot": "",
			"roomKit": "tavern",
			"sizeClass": "tiny",
			"boundsM": [0.55, 0.42, 0.55],
			"voxelSizeM": 0.03125,
			"hasFluidContainers": true,
			"hasClothParts": false,
			"glbRelPath": "c2_dish_copperpot_mandrake_cream_stew.glb",
			"metaRelPath": "c2_dish_copperpot_mandrake_cream_stew.meta.json",
		},
		{
			"id": "c2_dish_platter_roast_cockatrice_herbed_leg",
			"category": "dish_tableware",
			"packId": "pack_c2_culinary_tableware",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["dish_tableware", "culinary", "dish", "tavern", "bakery", "platter", "roast", "banquet", "feast"],
			"slot": "",
			"roomKit": "tavern",
			"sizeClass": "tiny",
			"boundsM": [0.68, 0.34, 0.48],
			"voxelSizeM": 0.03125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_dish_platter_roast_cockatrice_herbed_leg.glb",
			"metaRelPath": "c2_dish_platter_roast_cockatrice_herbed_leg.meta.json",
		},
		{
			"id": "c2_dish_ing_deshelled_armor_abalone_tray",
			"category": "dish_tableware",
			"packId": "pack_c2_culinary_tableware",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["dish_tableware", "culinary", "dish", "dock", "seafood", "abalone", "fish"],
			"slot": "",
			"roomKit": "dock",
			"sizeClass": "tiny",
			"boundsM": [0.62, 0.28, 0.45],
			"voxelSizeM": 0.03125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_dish_ing_deshelled_armor_abalone_tray.glb",
			"metaRelPath": "c2_dish_ing_deshelled_armor_abalone_tray.meta.json",
		},
		{
			"id": "c2_dish_goblet_chilled_slime_berry_parfait",
			"category": "dish_tableware",
			"packId": "pack_c2_culinary_tableware",
			"culture": "concord_emerald_bough",
			"biome": "emerald_forest",
			"tags": ["dish_tableware", "culinary", "dish", "bakery", "residence", "shrine", "goblet", "berry", "tea"],
			"slot": "",
			"roomKit": "bakery",
			"sizeClass": "tiny",
			"boundsM": [0.35, 0.45, 0.35],
			"voxelSizeM": 0.03125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_dish_goblet_chilled_slime_berry_parfait.glb",
			"metaRelPath": "c2_dish_goblet_chilled_slime_berry_parfait.meta.json",
		},

		# 6. relic (4 entries)
		{
			"id": "c2_relic_d_golden_belfry_sundial_compass",
			"category": "relic",
			"packId": "pack_c2_relics_artifacts",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["relic", "shrine", "guild", "sundial", "compass", "velvet_pedestal", "collectible"],
			"slot": "",
			"roomKit": "shrine",
			"sizeClass": "tiny",
			"boundsM": [0.55, 0.65, 0.55],
			"voxelSizeM": 0.03125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_relic_d_golden_belfry_sundial_compass.glb",
			"metaRelPath": "c2_relic_d_golden_belfry_sundial_compass.meta.json",
		},
		{
			"id": "c2_relic_c_greyharbor_black_pearl_astrolabe",
			"category": "relic",
			"packId": "pack_c2_relics_artifacts",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["relic", "dock", "guild", "astrolabe", "maritime", "trade_masterwork", "collectible"],
			"slot": "",
			"roomKit": "guild_hall",
			"sizeClass": "tiny",
			"boundsM": [0.6, 0.8, 0.6],
			"voxelSizeM": 0.03125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_relic_c_greyharbor_black_pearl_astrolabe.glb",
			"metaRelPath": "c2_relic_c_greyharbor_black_pearl_astrolabe.meta.json",
		},
		{
			"id": "c2_relic_f_calcified_slime_magic_core",
			"category": "relic",
			"packId": "pack_c2_relics_artifacts",
			"culture": "neutral_mistfen_apothecary_coven",
			"biome": "deepwell_subterranean",
			"tags": ["relic", "apothecary", "alchemy", "slime", "core", "monster_part"],
			"slot": "",
			"roomKit": "apothecary",
			"sizeClass": "tiny",
			"boundsM": [0.45, 0.45, 0.45],
			"voxelSizeM": 0.03125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_relic_f_calcified_slime_magic_core.glb",
			"metaRelPath": "c2_relic_f_calcified_slime_magic_core.meta.json",
		},
		{
			"id": "c2_relic_c_living_armor_colony_amber_core",
			"category": "relic",
			"packId": "pack_c2_relics_artifacts",
			"culture": "commonwealth_copperanvil",
			"biome": "volcanic_ash",
			"tags": ["relic", "smithy", "forge", "monster_part", "trade_masterwork", "rare_drop"],
			"slot": "",
			"roomKit": "smithy",
			"sizeClass": "tiny",
			"boundsM": [0.55, 0.55, 0.55],
			"voxelSizeM": 0.03125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_relic_c_living_armor_colony_amber_core.glb",
			"metaRelPath": "c2_relic_c_living_armor_colony_amber_core.meta.json",
		},

		# 7. flora (6 entries across biomes, slopes & water)
		{
			"id": "c1_flora_summer_canopy_white_oak",
			"category": "flora",
			"packId": "pack_c1_flora_instanced_botany",
			"culture": "concord_emerald_bough",
			"biome": "emerald_forest",
			"tags": ["flora", "tree", "oak", "temperate_forest", "urban", "instanced"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "medium",
			"boundsM": [6.5, 9.0, 6.5],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_flora_summer_canopy_white_oak.glb",
			"metaRelPath": "c1_flora_summer_canopy_white_oak.meta.json",
		},
		{
			"id": "c10_bir_waterside_weeping_willow",
			"category": "flora",
			"packId": "pack_c1_flora_instanced_botany",
			"culture": "concord_emerald_bough",
			"biome": "coastal_harbor",
			"tags": ["flora", "tree", "willow", "coastal", "streamside", "wetland", "urban"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "medium",
			"boundsM": [6.0, 8.2, 6.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c10_bir_waterside_weeping_willow.glb",
			"metaRelPath": "c10_bir_waterside_weeping_willow.meta.json",
		},
		{
			"id": "c1_flora_winter_snowladen_larch",
			"category": "flora",
			"packId": "pack_c1_flora_instanced_botany",
			"culture": "marches_ironthorn",
			"biome": "highland_alpine",
			"tags": ["flora", "tree", "larch", "winter", "snow", "alpine_flora", "cliff"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "medium",
			"boundsM": [4.2, 8.8, 4.2],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_flora_winter_snowladen_larch.glb",
			"metaRelPath": "c1_flora_winter_snowladen_larch.meta.json",
		},
		{
			"id": "c10_alp_cliff_welcome_pine",
			"category": "flora",
			"packId": "pack_c1_flora_instanced_botany",
			"culture": "marches_ironthorn",
			"biome": "highland_alpine",
			"tags": ["flora", "tree", "pine", "cliff", "coastal", "alpine_flora", "canyon", "volcanic"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "small",
			"boundsM": [3.8, 5.5, 3.6],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c10_alp_cliff_welcome_pine.glb",
			"metaRelPath": "c10_alp_cliff_welcome_pine.meta.json",
		},
		{
			"id": "c5_flr_streamside_cattail_reed_bed",
			"category": "flora",
			"packId": "pack_c1_flora_instanced_botany",
			"culture": "universal",
			"biome": "coastal_harbor",
			"tags": ["flora", "reed", "cattail", "streamside", "coastal", "oasis", "groundcover"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "small",
			"boundsM": [1.8, 1.6, 1.8],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c5_flr_streamside_cattail_reed_bed.glb",
			"metaRelPath": "c5_flr_streamside_cattail_reed_bed.meta.json",
		},
		{
			"id": "c1_flora_moonlight_orchid_clump",
			"category": "flora",
			"packId": "pack_c10_underdark_fungi_and_crystals",
			"culture": "neutral_mistfen_apothecary_coven",
			"biome": "deepwell_subterranean",
			"tags": ["flora", "orchid", "moonlight", "subterranean", "underdark", "fungi", "glow", "steppe"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [1.1, 0.9, 1.1],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_flora_moonlight_orchid_clump.glb",
			"metaRelPath": "c1_flora_moonlight_orchid_clump.meta.json",
		},

		# 8. biome_wonder (6 entries spanning all biome landforms)
		{
			"id": "c1_biome_greyharbor_tidal_coral_arch",
			"category": "biome_wonder",
			"packId": "pack_c1_biomes_surface_wonders",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["biome_wonder", "maritime", "coastal", "tidal", "coral", "arch", "greyharbor"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "large",
			"boundsM": [14.0, 9.5, 8.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": true,
			"hasClothParts": false,
			"glbRelPath": "c1_biome_greyharbor_tidal_coral_arch.glb",
			"metaRelPath": "c1_biome_greyharbor_tidal_coral_arch.meta.json",
		},
		{
			"id": "c1_biome_emeraldbough_root_arch_glade",
			"category": "biome_wonder",
			"packId": "pack_c1_biomes_surface_wonders",
			"culture": "concord_emerald_bough",
			"biome": "emerald_forest",
			"tags": ["biome_wonder", "emeraldbough", "root_arch", "glade", "moss", "forest", "landmark"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "large",
			"boundsM": [12.0, 10.0, 10.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_biome_emeraldbough_root_arch_glade.glb",
			"metaRelPath": "c1_biome_emeraldbough_root_arch_glade.meta.json",
		},
		{
			"id": "c1_biome_ironthorn_serrated_glacier_spire",
			"category": "biome_wonder",
			"packId": "pack_c1_biomes_surface_wonders",
			"culture": "marches_ironthorn",
			"biome": "highland_alpine",
			"tags": ["biome_wonder", "alpine", "glacier", "spire", "ironthorn", "crag", "outcrop"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "large",
			"boundsM": [10.0, 16.0, 10.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_biome_ironthorn_serrated_glacier_spire.glb",
			"metaRelPath": "c1_biome_ironthorn_serrated_glacier_spire.meta.json",
		},
		{
			"id": "c1_biome_steppe_ochre_yardang_mesa",
			"category": "biome_wonder",
			"packId": "pack_c1_biomes_surface_wonders",
			"culture": "neutral_steppe_nomad_khanate",
			"biome": "arid_desert",
			"tags": ["biome_wonder", "steppe", "desert", "yardang", "mesa", "canyon", "windcarved"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "large",
			"boundsM": [15.0, 11.0, 12.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_biome_steppe_ochre_yardang_mesa.glb",
			"metaRelPath": "c1_biome_steppe_ochre_yardang_mesa.meta.json",
		},
		{
			"id": "c1_biome_copperanvil_basalt_fumarole",
			"category": "biome_wonder",
			"packId": "pack_c1_biomes_surface_wonders",
			"culture": "commonwealth_copperanvil",
			"biome": "volcanic_ash",
			"tags": ["biome_wonder", "volcanic", "basalt", "fumarole", "copperanvil", "geothermal", "pillar"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "medium",
			"boundsM": [8.5, 9.0, 8.5],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": true,
			"hasClothParts": false,
			"glbRelPath": "c1_biome_copperanvil_basalt_fumarole.glb",
			"metaRelPath": "c1_biome_copperanvil_basalt_fumarole.meta.json",
		},
		{
			"id": "c1_sub_crystal_cavern_pillar_arch",
			"category": "biome_wonder",
			"packId": "pack_c1_subterranean_six_strata",
			"culture": "commonwealth_copperanvil",
			"biome": "deepwell_subterranean",
			"tags": ["biome_wonder", "subterranean", "deepwell", "c10_underdark", "crystal", "cavern", "heterogeneous_stratum", "shrine"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "large",
			"boundsM": [11.0, 13.0, 9.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_sub_crystal_cavern_pillar_arch.glb",
			"metaRelPath": "c1_sub_crystal_cavern_pillar_arch.meta.json",
		},

		# 9. weather_curtain (4 entries)
		{
			"id": "c1_weather_coastal_tradewind_spray",
			"category": "weather_curtain",
			"packId": "pack_c1_weather_curtains_volumetric",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["weather_curtain", "coastal", "tradewind", "spray", "sea_mist", "cascade_mist", "c7_water_flow", "volumetric"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "large",
			"boundsM": [16.0, 10.0, 16.0],
			"voxelSizeM": 0.125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_weather_coastal_tradewind_spray.glb",
			"metaRelPath": "c1_weather_coastal_tradewind_spray.meta.json",
		},
		{
			"id": "c1_weather_spring_sakura_breeze",
			"category": "weather_curtain",
			"packId": "pack_c1_weather_curtains_volumetric",
			"culture": "concord_emerald_bough",
			"biome": "emerald_forest",
			"tags": ["weather_curtain", "spring", "sakura", "pollen", "golden_meadow_pollen", "urban", "canonical_12"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "large",
			"boundsM": [16.0, 10.0, 16.0],
			"voxelSizeM": 0.125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_weather_spring_sakura_breeze.glb",
			"metaRelPath": "c1_weather_spring_sakura_breeze.meta.json",
		},
		{
			"id": "c1_weather_alpine_crystalline_snowfall",
			"category": "weather_curtain",
			"packId": "pack_c1_weather_curtains_volumetric",
			"culture": "marches_ironthorn",
			"biome": "highland_alpine",
			"tags": ["weather_curtain", "winter", "snow", "crystalline_snowflakes", "frost", "alpine", "volumetric"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "large",
			"boundsM": [16.0, 12.0, 16.0],
			"voxelSizeM": 0.125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_weather_alpine_crystalline_snowfall.glb",
			"metaRelPath": "c1_weather_alpine_crystalline_snowfall.meta.json",
		},
		{
			"id": "c1_weather_cinder_ash_mist_curtain",
			"category": "weather_curtain",
			"packId": "pack_c1_weather_curtains_volumetric",
			"culture": "commonwealth_copperanvil",
			"biome": "volcanic_ash",
			"tags": ["weather_curtain", "ash", "ember", "sandstorm", "dust", "spore", "subterranean", "volumetric"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "large",
			"boundsM": [16.0, 12.0, 16.0],
			"voxelSizeM": 0.125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c1_weather_cinder_ash_mist_curtain.glb",
			"metaRelPath": "c1_weather_cinder_ash_mist_curtain.meta.json",
		},

		# 10. creature (4 wild monsters + 1 playable race template to test race exclusion!)
		{
			"id": "cfam_goblin_camp_scavenger",
			"category": "creature",
			"packId": "pack_fauna_creature_families_core",
			"culture": "universal",
			"biome": "emerald_forest",
			"tags": ["creature", "monster", "goblin", "scavenger", "fodder", "forest", "night", "subterranean"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "small",
			"boundsM": [0.9, 1.35, 0.9],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/cfam_goblin_camp_scavenger.glb",
			"metaRelPath": "res://assets/m1_samples/cfam_goblin_camp_scavenger.meta.json",
		},
		{
			"id": "cfam_redsand_frilldrake",
			"category": "creature",
			"packId": "pack_c2_monsters_isekai_ecology",
			"culture": "universal",
			"biome": "arid_desert",
			"tags": ["creature", "monster", "redsand", "frilldrake", "drake", "apex", "elite", "endgame", "volcanic"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "medium",
			"boundsM": [3.2, 2.8, 5.4],
			"voxelSizeM": 0.03125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "cfam_redsand_frilldrake.glb",
			"metaRelPath": "cfam_redsand_frilldrake.meta.json",
		},
		{
			"id": "cfam_steam_slag_golem",
			"category": "creature",
			"packId": "pack_c2_monsters_isekai_ecology",
			"culture": "commonwealth_copperanvil",
			"biome": "volcanic_ash",
			"tags": ["creature", "monster", "slag", "golem", "construct", "elite", "subterranean", "deepwell", "alpine"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "medium",
			"boundsM": [2.4, 3.2, 2.2],
			"voxelSizeM": 0.03125,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "cfam_steam_slag_golem.glb",
			"metaRelPath": "cfam_steam_slag_golem.meta.json",
		},
		{
			"id": "cfam_lizardfolk_stalker",
			"category": "creature",
			"packId": "pack_c11_mh_ecosystem_mid_tier_beasts",
			"culture": "universal",
			"biome": "coastal_harbor",
			"tags": ["creature", "monster", "lizardfolk", "stalker", "coastal", "maritime", "c11_mid_tier_beast", "night"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "small",
			"boundsM": [1.2, 1.9, 1.5],
			"voxelSizeM": 0.025,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "cfam_lizardfolk_stalker.glb",
			"metaRelPath": "cfam_lizardfolk_stalker.meta.json",
		},
		{
			"id": "c2_rc_race_morningstar_human",
			"category": "creature",
			"packId": "pack_c2_races_classes_builds",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["creature", "race", "biped", "facial_expression"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "small",
			"boundsM": [0.7, 1.76, 0.5],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_rc_race_morningstar_human.glb",
			"metaRelPath": "c2_rc_race_morningstar_human.meta.json",
		},

		# 11. fauna (4 entries, with real baked m1_samples wolf!)
		{
			"id": "cfam_wolf_grey_pack",
			"category": "fauna",
			"packId": "pack_fauna_creature_families_core",
			"culture": "universal",
			"biome": "emerald_forest",
			"tags": ["fauna", "wolf", "pack", "dusk", "night", "forest_meadow", "alpine", "steppe", "quadruped"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "small",
			"boundsM": [0.432, 0.944, 1.728],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/cfam_wolf_grey_pack.glb",
			"metaRelPath": "res://assets/m1_samples/cfam_wolf_grey_pack.meta.json",
		},
		{
			"id": "c2_fauna_tree_sparrow",
			"category": "fauna",
			"packId": "pack_c2_fauna_natural_wildlife",
			"culture": "universal",
			"biome": "urban_capital",
			"tags": ["fauna", "sparrow", "avian", "bird", "dawn", "day", "plaza_coast_wetland", "forest_meadow", "passive"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.24, 0.22, 0.30],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_fauna_tree_sparrow.glb",
			"metaRelPath": "c2_fauna_tree_sparrow.meta.json",
		},
		{
			"id": "c2_fauna_tidal_sand_crab",
			"category": "fauna",
			"packId": "pack_c2_fauna_natural_wildlife",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["fauna", "crab", "tidal", "aquatic", "coastal", "plaza_coast_wetland", "passive"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.38, 0.22, 0.34],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_fauna_tidal_sand_crab.glb",
			"metaRelPath": "c2_fauna_tidal_sand_crab.meta.json",
		},
		{
			"id": "c2_fauna_meadow_grey_hare",
			"category": "fauna",
			"packId": "pack_c2_fauna_natural_wildlife",
			"culture": "universal",
			"biome": "steppe_grassland",
			"tags": ["fauna", "hare", "herbivore", "forest_meadow", "steppe", "day", "passive"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.32, 0.42, 0.56],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_fauna_meadow_grey_hare.glb",
			"metaRelPath": "c2_fauna_meadow_grey_hare.meta.json",
		},

		# 12. pet (4 entries)
		{
			"id": "c2_pet_border_shepherd_dog",
			"category": "pet",
			"packId": "pack_c2_pets_companions",
			"culture": "universal",
			"biome": "steppe_grassland",
			"tags": ["pet", "dog", "shepherd", "companion", "ranch", "slow_life", "day", "passive"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.42, 0.72, 1.05],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_pet_border_shepherd_dog.glb",
			"metaRelPath": "c2_pet_border_shepherd_dog.meta.json",
		},
		{
			"id": "c2_pet_orange_tabby_hearth_cat",
			"category": "pet",
			"packId": "pack_c2_pets_companions",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["pet", "cat", "hearth_cat", "companion", "slow_life", "urban", "passive"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.28, 0.42, 0.68],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_pet_orange_tabby_hearth_cat.glb",
			"metaRelPath": "c2_pet_orange_tabby_hearth_cat.meta.json",
		},
		{
			"id": "c2_pet_harbor_river_otter",
			"category": "pet",
			"packId": "pack_c2_pets_companions",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["pet", "otter", "harbor", "coastal", "companion", "slow_life", "passive"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.34, 0.40, 0.92],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_pet_harbor_river_otter.glb",
			"metaRelPath": "c2_pet_harbor_river_otter.meta.json",
		},
		{
			"id": "c2_pet_frost_husky_sled_dog",
			"category": "pet",
			"packId": "pack_c2_pets_companions",
			"culture": "marches_ironthorn",
			"biome": "highland_alpine",
			"tags": ["pet", "husky", "frost_husky", "dog", "alpine", "companion", "night_camp_bark_watch"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.46, 0.78, 1.12],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_pet_frost_husky_sled_dog.glb",
			"metaRelPath": "c2_pet_frost_husky_sled_dog.meta.json",
		},

		# 13. garment (10 entries covering ALL 8 canonical slots + chancellor restriction test!)
		{
			"id": "c3_ca_garment_runesmith_leather_apron_coat",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "commonwealth_copperanvil",
			"biome": "urban_capital",
			"tags": ["garment", "wardrobe", "upper_outfit", "runesmith", "apron", "workwear", "copperanvil"],
			"slot": "upper_outfit",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.65, 0.95, 0.45],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": true,
			"glbRelPath": "c3_ca_garment_runesmith_leather_apron_coat.glb",
			"metaRelPath": "c3_ca_garment_runesmith_leather_apron_coat.meta.json",
		},
		{
			"id": "c3_gh_garment_corsair_admiral_sea_coat",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["garment", "wardrobe", "upper_outfit", "corsair", "admiral", "sea_coat", "greyharbor", "soft_cloth"],
			"slot": "upper_outfit",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.68, 1.05, 0.48],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": true,
			"glbRelPath": "c3_gh_garment_corsair_admiral_sea_coat.glb",
			"metaRelPath": "c3_gh_garment_corsair_admiral_sea_coat.meta.json",
		},
		{
			"id": "c2_ward_upper_morningstar_brocade_doublet",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["garment", "wardrobe", "upper_outfit", "brocade", "doublet", "morningstar", "c11_civilian"],
			"slot": "upper_outfit",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.62, 0.85, 0.42],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_ward_upper_morningstar_brocade_doublet.glb",
			"metaRelPath": "c2_ward_upper_morningstar_brocade_doublet.meta.json",
		},
		{
			"id": "c3_ms_garment_suncrest_chancellor_surcoat",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["garment", "wardrobe", "upper_outfit", "chancellor", "surcoat", "morningstar", "soft_cloth"],
			"slot": "upper_outfit",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.68, 1.10, 0.46],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": true,
			"glbRelPath": "c3_ms_garment_suncrest_chancellor_surcoat.glb",
			"metaRelPath": "c3_ms_garment_suncrest_chancellor_surcoat.meta.json",
		},
		{
			"id": "c2_ward_lower_steppe_embroidered_riding_trousers",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "neutral_steppe_nomad_khanate",
			"biome": "steppe_grassland",
			"tags": ["garment", "wardrobe", "lower_outfit", "riding", "steppe", "c11_civilian"],
			"slot": "lower_outfit",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.52, 0.92, 0.36],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_ward_lower_steppe_embroidered_riding_trousers.glb",
			"metaRelPath": "c2_ward_lower_steppe_embroidered_riding_trousers.meta.json",
		},
		{
			"id": "c3_sk_garment_upturned_steppe_riding_boots",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "neutral_steppe_nomad_khanate",
			"biome": "steppe_grassland",
			"tags": ["garment", "wardrobe", "footwear_shoes", "boots", "riding", "workwear"],
			"slot": "footwear_shoes",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.42, 0.38, 0.36],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c3_sk_garment_upturned_steppe_riding_boots.glb",
			"metaRelPath": "c3_sk_garment_upturned_steppe_riding_boots.meta.json",
		},
		{
			"id": "c2_ward_cloak_morningstar_heraldic_halfcape",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["garment", "wardrobe", "cloak_backpiece", "heraldic", "halfcape", "guard", "soft_cloth"],
			"slot": "cloak_backpiece",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.72, 1.15, 0.42],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": true,
			"glbRelPath": "c2_ward_cloak_morningstar_heraldic_halfcape.glb",
			"metaRelPath": "c2_ward_cloak_morningstar_heraldic_halfcape.meta.json",
		},
		{
			"id": "c2_ward_hat_greyharbor_admiral_tricorn",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["garment", "wardrobe", "headwear_hat", "tricorn", "admiral", "greyharbor"],
			"slot": "headwear_hat",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.46, 0.24, 0.46],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_ward_hat_greyharbor_admiral_tricorn.glb",
			"metaRelPath": "c2_ward_hat_greyharbor_admiral_tricorn.meta.json",
		},
		{
			"id": "c2_ward_waist_steppe_jade_falcon_belt",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "neutral_steppe_nomad_khanate",
			"biome": "steppe_grassland",
			"tags": ["garment", "wardrobe", "waist_ornament", "belt", "steppe", "workwear"],
			"slot": "waist_ornament",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.52, 0.18, 0.36],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_ward_waist_steppe_jade_falcon_belt.glb",
			"metaRelPath": "c2_ward_waist_steppe_jade_falcon_belt.meta.json",
		},
		{
			"id": "c2_ward_face_clockwork_brass_monocle",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "neutral_clockwork_relic_expedition",
			"biome": "urban_capital",
			"tags": ["garment", "wardrobe", "face_accessory", "monocle", "brass", "clockwork", "scholar"],
			"slot": "face_accessory",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.22, 0.14, 0.18],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_ward_face_clockwork_brass_monocle.glb",
			"metaRelPath": "c2_ward_face_clockwork_brass_monocle.meta.json",
		},
		{
			"id": "c7_cloth_hair_wavy_flowing_locks",
			"category": "garment",
			"packId": "pack_c2_wardrobe_fashion_dyes",
			"culture": "universal",
			"biome": "urban_capital",
			"tags": ["garment", "wardrobe", "hair", "soft_cloth"],
			"slot": "hair",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.38, 0.46, 0.40],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": true,
			"glbRelPath": "c7_cloth_hair_wavy_flowing_locks.glb",
			"metaRelPath": "c7_cloth_hair_wavy_flowing_locks.meta.json",
		},

		# 14. weapon_tool (5 entries, 2 backed by real m1_samples GLBs!)
		{
			"id": "c2_wep_copperanvil_runic_warhammer",
			"category": "weapon_tool",
			"packId": "pack_c2_weapons_tools_instruments",
			"culture": "commonwealth_copperanvil",
			"biome": "urban_capital",
			"tags": ["weapon_tool", "weapon", "warhammer", "hammer", "smith", "copperanvil", "tool"],
			"slot": "main_hand",
			"roomKit": "smithy",
			"sizeClass": "tiny",
			"boundsM": [0.42, 1.32, 0.24],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/c2_wep_copperanvil_runic_warhammer.glb",
			"metaRelPath": "res://assets/m1_samples/c2_wep_copperanvil_runic_warhammer.meta.json",
		},
		{
			"id": "c9_wpn_dawn_giltridge_longsword",
			"category": "weapon_tool",
			"packId": "pack_c2_weapons_tools_instruments",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["weapon_tool", "weapon", "longsword", "sword", "morningstar", "dawn"],
			"slot": "main_hand",
			"roomKit": "guild_hall",
			"sizeClass": "tiny",
			"boundsM": [0.24, 1.28, 0.14],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "res://assets/m1_samples/c9_wpn_dawn_giltridge_longsword.glb",
			"metaRelPath": "res://assets/m1_samples/c9_wpn_dawn_giltridge_longsword.meta.json",
		},
		{
			"id": "c2_wep_emeraldbough_heartwood_longbow",
			"category": "weapon_tool",
			"packId": "pack_c2_weapons_tools_instruments",
			"culture": "concord_emerald_bough",
			"biome": "emerald_forest",
			"tags": ["weapon_tool", "weapon", "longbow", "bow", "emeraldbough", "heartwood"],
			"slot": "main_hand",
			"roomKit": "",
			"sizeClass": "tiny",
			"boundsM": [0.32, 1.56, 0.18],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_wep_emeraldbough_heartwood_longbow.glb",
			"metaRelPath": "c2_wep_emeraldbough_heartwood_longbow.meta.json",
		},
		{
			"id": "c2_wep_greyharbor_brass_guard_cutlass",
			"category": "weapon_tool",
			"packId": "pack_c2_weapons_tools_instruments",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["weapon_tool", "weapon", "cutlass", "sword", "greyharbor", "maritime"],
			"slot": "main_hand",
			"roomKit": "dock",
			"sizeClass": "tiny",
			"boundsM": [0.22, 0.96, 0.14],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_wep_greyharbor_brass_guard_cutlass.glb",
			"metaRelPath": "c2_wep_greyharbor_brass_guard_cutlass.meta.json",
		},
		{
			"id": "c2_wep_ironthorn_bastion_tower_pavise",
			"category": "weapon_tool",
			"packId": "pack_c2_weapons_tools_instruments",
			"culture": "marches_ironthorn",
			"biome": "highland_alpine",
			"tags": ["weapon_tool", "weapon", "shield", "pavise", "buckler", "ironthorn"],
			"slot": "off_hand",
			"roomKit": "smithy",
			"sizeClass": "tiny",
			"boundsM": [0.68, 1.24, 0.22],
			"voxelSizeM": 0.016,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_wep_ironthorn_bastion_tower_pavise.glb",
			"metaRelPath": "c2_wep_ironthorn_bastion_tower_pavise.meta.json",
		},

		# 15. vessel (5 entries spanning small / medium / large / airship / inland)
		{
			"id": "c2_sea_vessel_river_twin_oar_skiff",
			"category": "vessel",
			"packId": "pack_c11_carriages_ships_and_airships",
			"culture": "universal",
			"biome": "coastal_harbor",
			"tags": ["vessel", "oar_skiff", "skiff", "rivercraft", "small", "maritime"],
			"slot": "",
			"roomKit": "dock",
			"sizeClass": "medium",
			"boundsM": [2.4, 1.5, 7.2],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c2_sea_vessel_river_twin_oar_skiff.glb",
			"metaRelPath": "c2_sea_vessel_river_twin_oar_skiff.meta.json",
		},
		{
			"id": "c2_sea_vessel_greyharbor_lateen_caravel",
			"category": "vessel",
			"packId": "pack_c11_carriages_ships_and_airships",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["vessel", "caravel", "single_mast_lateen", "merchant", "maritime", "greyharbor"],
			"slot": "",
			"roomKit": "dock",
			"sizeClass": "large",
			"boundsM": [6.5, 16.0, 19.5],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": true,
			"glbRelPath": "c2_sea_vessel_greyharbor_lateen_caravel.glb",
			"metaRelPath": "c2_sea_vessel_greyharbor_lateen_caravel.meta.json",
		},
		{
			"id": "c4_gh_vessel_gilded_merchant_brigantine",
			"category": "vessel",
			"packId": "pack_c11_carriages_ships_and_airships",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["vessel", "brigantine", "twin_mast_square_brig", "seafaring", "maritime", "greyharbor"],
			"slot": "",
			"roomKit": "dock",
			"sizeClass": "monumental",
			"boundsM": [8.4, 26.0, 30.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": true,
			"glbRelPath": "c4_gh_vessel_gilded_merchant_brigantine.glb",
			"metaRelPath": "c4_gh_vessel_gilded_merchant_brigantine.meta.json",
		},
		{
			"id": "c11_veh_clockwork_expedition_airship",
			"category": "vessel",
			"packId": "pack_c11_carriages_ships_and_airships",
			"culture": "neutral_clockwork_relic_expedition",
			"biome": "urban_capital",
			"tags": ["vessel", "vehicle", "airship", "skyship", "clockwork"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "monumental",
			"boundsM": [12.0, 18.0, 34.0],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": true,
			"glbRelPath": "c11_veh_clockwork_expedition_airship.glb",
			"metaRelPath": "c11_veh_clockwork_expedition_airship.meta.json",
		},
		{
			"id": "c11_veh_birch_carved_outing_cart",
			"category": "vessel",
			"packId": "pack_c11_carriages_ships_and_airships",
			"culture": "neutral_steppe_nomad_khanate",
			"biome": "steppe_grassland",
			"tags": ["vessel", "vehicle", "land_carriage", "caravan", "cart"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "small",
			"boundsM": [2.2, 2.4, 4.4],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c11_veh_birch_carved_outing_cart.glb",
			"metaRelPath": "c11_veh_birch_carved_outing_cart.meta.json",
		},

		# 16. narrative (4 entries spanning major arcs & biomes)
		{
			"id": "c6_enc_lost_wayfarer",
			"category": "narrative",
			"packId": "pack_c11_living_world_story_props_and_clues",
			"culture": "universal",
			"biome": "emerald_forest",
			"tags": ["narrative", "random_encounter", "people_first_encounter", "wayfarer", "frontier", "biome_clue"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "small",
			"boundsM": [2.2, 1.8, 2.2],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c6_enc_lost_wayfarer.glb",
			"metaRelPath": "c6_enc_lost_wayfarer.meta.json",
		},
		{
			"id": "c6_enc_quack_potion_hawker",
			"category": "narrative",
			"packId": "pack_c11_living_world_story_props_and_clues",
			"culture": "kingdom_greyharbor_south",
			"biome": "coastal_harbor",
			"tags": ["narrative", "people_first_encounter", "hawker", "harbor", "maritime", "trade", "c8_commission", "slow_life_charter"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "small",
			"boundsM": [2.6, 2.2, 1.8],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c6_enc_quack_potion_hawker.glb",
			"metaRelPath": "c6_enc_quack_potion_hawker.meta.json",
		},
		{
			"id": "c8_comm_guild_seal_dispatch_post",
			"category": "narrative",
			"packId": "pack_c11_living_world_story_props_and_clues",
			"culture": "kingdom_morningstar",
			"biome": "urban_capital",
			"tags": ["narrative", "guild_commission", "c8_commission", "guild_crew", "narrative_event", "living_story"],
			"slot": "",
			"roomKit": "guild_hall",
			"sizeClass": "small",
			"boundsM": [1.8, 2.4, 1.4],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c8_comm_guild_seal_dispatch_post.glb",
			"metaRelPath": "c8_comm_guild_seal_dispatch_post.meta.json",
		},
		{
			"id": "c11_deepwell_delver_beacon_cache",
			"category": "narrative",
			"packId": "pack_c11_living_world_story_props_and_clues",
			"culture": "commonwealth_copperanvil",
			"biome": "deepwell_subterranean",
			"tags": ["narrative", "deepwell_livelihood", "labyrinth_structures", "delver", "clue", "expedition", "relic"],
			"slot": "",
			"roomKit": "",
			"sizeClass": "small",
			"boundsM": [1.9, 1.7, 1.9],
			"voxelSizeM": 0.0625,
			"hasFluidContainers": false,
			"hasClothParts": false,
			"glbRelPath": "c11_deepwell_delver_beacon_cache.glb",
			"metaRelPath": "c11_deepwell_delver_beacon_cache.meta.json",
		},
	]

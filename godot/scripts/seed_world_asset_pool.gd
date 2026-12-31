class_name SeedWorldAssetPool
extends RefCounted

## Same-source controlled-tag world asset pool.
##
## Legacy selectors (`query_candidates`, `select_candidate`) delegate to the
## native `SeedWorldAssetIndex` unchanged. The M2-10 slot selector mirrors the
## Rust `world_assets` 7-factor qualification and portable v2 rendezvous
## bit for bit (see `rust/seed_core/src/world_assets/rendezvous.rs`):
##
## 1. semantic role/category fit (roomKit, slot, purpose rules, route guard)
## 2. culture and biome affinity tiers (exact, neutral, compatible fallback)
## 3. bounds envelope, size class and support surface
## 4. interaction and physics ports (dry fluid shells, cloth, tagged ports)
## 5. QA admission (reviewed, unblocked, canonical single-version ID)
## 6. runtime resolvability with deterministic missing-GLB fallback
## 7. save-stable weighted rendezvous with historical slot pinning
##
## A five-stage coverage ledger (`registered -> reviewed -> compiled ->
## runtime_resolvable -> composed_or_consumed`) audits world consumption.

const AssetIds = preload("res://scripts/seed_asset_id.gd")
const SOURCE_PATH := "res://data/world_asset_pool_v1.json"
const REGISTRY_PATH := "res://data/full_catalog_registry.json"
const RULES_PATH := "res://data/full_catalog_biome_rules.json"
const ROLE_CONSTRAINTS_REL := "../data/asset_standards/world_role_constraints.v1.json"
const WORLD_MESH := "world_glb"

const HRW_V2_DOMAIN := "world_asset_slot_v2"
const HRW_MAX_WEIGHT_EXP := 15
const HRW_LOG_FRACTION_BITS := 30
const WARN_SUBSTITUTED := "missing_runtime_asset_substituted"
const WARN_UNRESOLVED := "no_runtime_resolvable_candidate"
const COVERAGE_STAGES: Array[String] = ["registered", "reviewed", "compiled", "runtime_resolvable",
	"composed_or_consumed"]
const NON_PLACEABLE_ROUTES: Array[String] = ["landform_recipe", "unclassified_landform", "calibration_only",
	"quality_blocked", "missing_build", "weather_fx", "water_weather_fx", "story_data", "avatar_expression",
	"polity_ui", "wardrobe_ui", "layout"]
const DATA_ROUTES: Array[String] = ["landform_recipe", "weather_fx", "water_weather_fx", "story_data",
	"avatar_expression", "polity_ui", "wardrobe_ui", "layout"]
const NON_MESH_MODES: Array[String] = ["preview_only", "landform_generator", "atmosphere", "narrative"]
const STATIC_PLACEMENT_MODES: Array[String] = ["socket", "building_lot", "embedded_landmark", "ecology_cluster",
	"terrain_stamp"]
const SIZE_CLASS_RANK := {"tiny": 0, "small": 1, "medium": 2, "large": 3, "huge": 4, "colossal": 5}
const RARITY_EXP := {"unique": 0, "rare": 1, "uncommon": 2, "common": 3}
const INDEX_FIELDS: Array[String] = ["category", "role", "culture", "biome", "roomKit", "sizeClass",
	"worldBakeRoute", "mode", "pack"]
const MAX_TELEMETRY_WARNINGS := 64

# Exact 64-bit FNV-1a and SplitMix64 constants (signed int64 bit patterns).
const FNV_OFFSET_64: int = -3750763034362895579  # 0xcbf29ce484222325
const FNV_PRIME_64: int = 1099511628211          # 0x00000100000001b3
const SM64_GAMMA: int = -7046029254386353131     # 0x9e3779b97f4a7c15
const SM64_MUL1: int = -4658895280553007687      # 0xbf58476d1ce4e5b9
const SM64_MUL2: int = -7723592293110705685      # 0x94d049bb133111eb
const MASK_63: int = 0x7FFFFFFFFFFFFFFF

static var _published_index: RefCounted
static var _published_entries: Dictionary = {}
static var _published_status: Dictionary = {}
static var _published_slot_index: Dictionary = {}
static var _published_consumption: Dictionary = {}
static var _registry_routes: Dictionary = {}
static var _registry_traits: Dictionary = {}
static var _registry_routes_loaded := false
static var _biome_aliases: Dictionary = {}
static var _biome_aliases_loaded := false
static var _purpose_rules: Array = []
static var _purpose_allowlist: Dictionary = {}
static var _purpose_rules_loaded := false
static var _id_hash_cache: Dictionary = {}


static func clear_static_cache() -> void:
	_published_index = null
	_published_entries.clear()
	_published_status.clear()
	_published_slot_index.clear()
	_published_consumption.clear()
	_registry_routes.clear()
	_registry_traits = {}
	_registry_routes_loaded = false
	_biome_aliases.clear()
	_biome_aliases_loaded = false
	_purpose_rules.clear()
	_purpose_allowlist.clear()
	_purpose_rules_loaded = false
	_id_hash_cache.clear()

var _index: RefCounted
var _entries: Dictionary = {}
var _status: Dictionary = {}
var _slot_index: Dictionary = {}
var _traits_override: Dictionary = {}
var _pins: Dictionary = {}
var _catalog_gen: int = 1
var _runtime_resolver: Callable = Callable()
var _runtime_cache: Dictionary = {}
var _consumption: Dictionary = {}
var _warned_missing: Dictionary = {}
var _telemetry: Dictionary = _fresh_telemetry()


## Retain one native index across the world consumers. The wrapper itself has
## no scene ownership, and loading a test document uses a separate index.
static func shared() -> SeedWorldAssetPool:
	var pool: SeedWorldAssetPool = load("res://scripts/seed_world_asset_pool.gd").new()
	if _published_status.is_empty():
		pool.load_document(FileAccess.get_file_as_string(SOURCE_PATH) if FileAccess.file_exists(SOURCE_PATH) else "")
		_published_index = pool._index
		_published_entries = pool._entries
		_published_status = pool._status
	else:
		pool._index = _published_index
		pool._entries = _published_entries
		pool._status = _published_status
	# Same-source consumers share one slot index and one consumption ledger.
	pool._slot_index = _published_slot_index
	pool._consumption = _published_consumption
	return pool


func load_document(document: String) -> Dictionary:
	if document.is_empty():
		return _load_error("world_tags_missing")
	var parsed: Variant = JSON.parse_string(document)
	if not parsed is Dictionary or parsed.get("schemaVersion") != 1 or not parsed.get("entries") is Array:
		return _load_error("invalid_world_tags")
	var entries: Dictionary = {}
	for row: Variant in parsed.entries:
		if not row is Dictionary or not row.get("assetId") is String:
			return _load_error("invalid_world_tags")
		var id: String = row.assetId
		if id.is_empty() or id != AssetIds.resolve_canonical_asset_id(id) or entries.has(id):
			return _load_error("invalid_world_tags")
		entries[id] = row
	if entries.is_empty():
		return _load_error("invalid_world_tags")
	if not ClassDB.class_exists("SeedWorldAssetIndex"):
		# Routing still rejects known prototypes when the native extension is
		# unavailable. The GDScript slot selector stays available; the legacy
		# native selectors remain disabled in that case.
		_set_entries(entries)
		return _load_error("native_world_asset_index_missing")
	var index := ClassDB.instantiate("SeedWorldAssetIndex") as RefCounted
	var receipt: Dictionary = index.call("load_json", document)
	if not receipt.get("ok", false):
		if _status.is_empty():
			_status = receipt
		return receipt.duplicate()
	_index = index
	_set_entries(entries)
	_status = receipt
	return _status.duplicate()


func _set_entries(entries: Dictionary) -> void:
	_entries = entries
	# A new document owns a fresh slot index; never mutate the shared one.
	_slot_index = {}
	_runtime_cache.clear()


func _load_error(code: String) -> Dictionary:
	var result := {"ok": false, "error": code}
	if _status.is_empty():
		_status = result
	return result.duplicate()


func status() -> Dictionary:
	return _status.duplicate()


func get_entry(id: String) -> Dictionary:
	var row: Dictionary = _entries.get(AssetIds.resolve_canonical_asset_id(id), {})
	return row.duplicate(true)


func is_reviewed(id: String) -> bool:
	var row: Dictionary = _entries.get(AssetIds.resolve_canonical_asset_id(id), {})
	return _index != null and row.get("reviewStatus") == "reviewed"


func query_candidates(query: Dictionary) -> Array[Dictionary]:
	if _index == null:
		return []
	return _index.call("query_candidates", query)


func select_candidate(query: Dictionary, world_seed: int, stable_slot_id: String) -> Dictionary:
	if _index == null:
		return {}
	return _index.call("select_candidate", query, world_seed, stable_slot_id)


func canonical_biome(id: String) -> String:
	if not _biome_aliases_loaded:
		_biome_aliases_loaded = true
		if FileAccess.file_exists(RULES_PATH):
			var rules: Variant = JSON.parse_string(FileAccess.get_file_as_string(RULES_PATH))
			if rules is Dictionary:
				_biome_aliases = rules.get("biome_aliases", {})
	return str(_biome_aliases.get(id, ""))


## Mesh routing also applies to old authored references, which may have
## incomplete legacy metadata. Reviewed-tag eligibility applies to selectors.
func world_mesh_route(id: String, source_metadata: Dictionary = {}) -> String:
	_load_registry_routes()
	var canonical := AssetIds.resolve_canonical_asset_id(id)
	var published_route: String = _registry_routes.get(canonical, WORLD_MESH)
	var supplied_route := str(source_metadata.get("worldBakeRoute", WORLD_MESH))
	if published_route == "quality_blocked" or supplied_route == "quality_blocked":
		return "quality_blocked"
	var row: Dictionary = _entries.get(canonical, {})
	for tags: Dictionary in [row, source_metadata]:
		if tags.get("scaleSemantic") == "landform_prototype":
			return "landform_recipe"
		var world: Variant = tags.get("world")
		if world is Dictionary:
			var integration: Variant = world.get("integration")
			if integration is Dictionary and integration.get("mode") == "landform_generator":
				return "landform_recipe"
		if tags.get("previewOnlyMesh", false):
			return "calibration_only"
	if published_route != WORLD_MESH:
		return published_route
	if (supplied_route == WORLD_MESH and source_metadata.get("category") == "biome_wonder"
			and row.is_empty() and source_metadata.get("scaleSemantic") != "world_scale"):
		return "unclassified_landform"
	return supplied_route


func world_mesh_path_route(glb_path: String) -> String:
	if glb_path.is_empty():
		return WORLD_MESH
	var id := glb_path.get_file().get_basename().to_lower()
	if id == "model":
		id = glb_path.get_base_dir().get_file().to_lower()
	return world_mesh_route(id)


## A reviewed fit needs a current bake with semantic material evidence. Bounds
## from the mesh and its catalog descriptor may differ by one source voxel.
func bake_rejection(row: Dictionary, metadata: Dictionary) -> String:
	if metadata.get("entryId") != row.get("assetId"):
		return "missing_or_mismatched_sidecar"
	var route := world_mesh_route(str(row.get("assetId", "")), metadata)
	if route != WORLD_MESH:
		return route
	var measured: Dictionary = metadata.get("bounds", {}).get("size", {})
	var bounds: Array = row.get("boundsM", [])
	var voxel_m := float(metadata.get("voxelSizeMeters", 0.0))
	if bounds.size() != 3 or not measured.has_all(["x", "y", "z"]) or not is_finite(voxel_m) or voxel_m <= 0.0:
		return "missing_measured_bounds"
	var size := Vector3(float(measured.x), float(measured.y), float(measured.z))
	var expected := Vector3(bounds[0], bounds[1], bounds[2])
	var difference := (size - expected).abs()
	if (not size.is_finite() or size.x <= 0.0 or size.y <= 0.0 or size.z <= 0.0
			or not expected.is_finite() or maxf(difference.x, maxf(difference.y, difference.z)) > voxel_m + 0.0001):
		return "stale_bake_bounds"
	var materials: Array = metadata.get("semanticMaterials", [])
	if materials.is_empty():
		return "missing_semantic_materials"
	for material: Dictionary in materials:
		if material.get("unknown", true) or material.get("semanticKey") == "unknown_solid":
			return "unknown_semantic_material"
	return ""


static func _load_registry_routes() -> void:
	if _registry_routes_loaded:
		return
	_registry_routes_loaded = true
	var hydrator_script: Script = ResourceLoader.load("res://scripts/seed_asset_hydrator.gd") as Script
	if hydrator_script == null:
		return
	var registry_v: Variant = hydrator_script.call("load_full_catalog_registry", REGISTRY_PATH)
	if not (registry_v is Dictionary):
		return
	var registry: Dictionary = registry_v as Dictionary
	if not bool(registry.get("ok", false)):
		return
	_registry_traits = registry.get("by_id", {}) as Dictionary
	for row_v: Variant in (registry.get("entries", []) as Array):
		if not (row_v is Dictionary):
			continue
		var row: Dictionary = row_v as Dictionary
		var route: String = str(row.get("worldBakeRoute", WORLD_MESH))
		if route != WORLD_MESH:
			var rid: String = str(row.get("id", ""))
			if not rid.is_empty():
				_registry_routes[rid] = route


# =============================================================================
# Portable v2 rendezvous (bit-exact mirror of rendezvous.rs)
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


static func hrw_fnv1a_64(text: String) -> int:
	var h: int = FNV_OFFSET_64
	for b: int in text.to_utf8_buffer():
		h = _mul_u64(h ^ (b & 0xFF), FNV_PRIME_64)
	return h


static func hrw_splitmix64(state: int) -> int:
	var z: int = _add_u64(state, SM64_GAMMA)
	z = _mul_u64(z ^ _ushr(z, 30), SM64_MUL1)
	z = _mul_u64(z ^ _ushr(z, 27), SM64_MUL2)
	return z ^ _ushr(z, 31)


static func _id_hash(id: String) -> int:
	var cached: Variant = _id_hash_cache.get(id)
	if cached != null:
		return int(cached)
	var h := hrw_fnv1a_64(id)
	_id_hash_cache[id] = h
	return h


static func hrw_slot_hash(world_seed: int, slot_key: String) -> int:
	return hrw_splitmix64(hrw_splitmix64(world_seed ^ _id_hash(HRW_V2_DOMAIN)) ^ hrw_fnv1a_64(slot_key))


static func hrw_draw(slot_hash: int, canonical_id: String) -> int:
	return hrw_splitmix64(slot_hash ^ _id_hash(canonical_id))


## -log2(U) in Q30 with U = ((draw >>> 1) | 1) / 2^63. Every square stays
## below 2^62, so signed 64-bit integers reproduce the Rust result exactly.
static func hrw_neg_log2_q30(draw: int) -> int:
	var value: int = _ushr(draw, 1) | 1
	var zeros := 0
	while (value << zeros) & (1 << 62) == 0:
		zeros += 1
	var mantissa: int = (value << zeros) >> 32
	var fraction := 0
	for _i: int in HRW_LOG_FRACTION_BITS:
		mantissa = (mantissa * mantissa) >> 30
		var digit: int = mantissa >> 31
		mantissa = mantissa >> digit
		fraction = (fraction << 1) | digit
	return ((1 + zeros) << HRW_LOG_FRACTION_BITS) - fraction


static func hrw_cost(slot_hash: int, canonical_id: String, weight_exp: int) -> int:
	var exp := clampi(weight_exp, 0, HRW_MAX_WEIGHT_EXP)
	return hrw_neg_log2_q30(hrw_draw(slot_hash, canonical_id)) << (HRW_MAX_WEIGHT_EXP - exp)


# =============================================================================
# Registry traits, routes and the controlled-tag index
# =============================================================================

## Replace the registry traits used by the slot selector (tests and tools).
## An empty array restores the published registry.
func attach_registry_entries(rows: Array) -> int:
	_traits_override = {}
	for row: Variant in rows:
		if row is Dictionary:
			var id := AssetIds.resolve_canonical_asset_id(str(row.get("id", "")))
			if _entries.has(id):
				_traits_override[id] = row
	_slot_index = {}
	_runtime_cache.clear()
	return _traits_override.size()


func get_traits(id: String) -> Dictionary:
	return _traits_for(AssetIds.resolve_canonical_asset_id(id)).duplicate(true)


func _traits_for(id: String) -> Dictionary:
	if not _traits_override.is_empty():
		return _traits_override.get(id, {})
	_load_registry_routes()
	return _registry_traits.get(id, {})


static func route_admits_mode(route: String, mode: String) -> bool:
	match mode:
		"preview_only":
			return false
		"landform_generator":
			return route == "landform_recipe"
		"atmosphere":
			return route == "weather_fx" or route == "water_weather_fx"
		"narrative":
			return route == "story_data" or route == "wardrobe_ui"
	return route == WORLD_MESH


## Published route with quality, calibration and landform semantics
## overriding stale registry values (mirrors `WorldAssetIndex::effective_route`).
func effective_route(id: String) -> String:
	var canonical := AssetIds.resolve_canonical_asset_id(id)
	var row: Dictionary = _entries.get(canonical, {})
	if row.is_empty():
		return ""
	var published := str(_traits_for(canonical).get("worldBakeRoute", ""))
	if published == "quality_blocked":
		return published
	var mode := _mode_of(row)
	if mode == "preview_only":
		return "calibration_only"
	if row.get("scaleSemantic") == "landform_prototype" or mode == "landform_generator":
		return "landform_recipe"
	if not published.is_empty():
		return published
	return "" if mode in NON_MESH_MODES else WORLD_MESH


static func _mode_of(row: Dictionary) -> String:
	var world: Variant = row.get("world")
	if world is Dictionary and world.get("integration") is Dictionary:
		return str(world.integration.get("mode", ""))
	return ""


func _ensure_slot_index() -> Dictionary:
	if not _slot_index.is_empty():
		return _slot_index
	var index := {"ids": [], "fields": {}}
	for field: String in INDEX_FIELDS:
		index.fields[field] = {}
	var ids: Array = _entries.keys()
	ids.sort()
	index.ids = ids
	for id: String in ids:
		var row: Dictionary = _entries[id]
		var tags: Dictionary = row.get("world", {}) if row.get("world") is Dictionary else {}
		var traits := _traits_for(id)
		_index_add(index, "category", str(row.get("category", "")), id)
		_index_add(index, "role", str(tags.get("role", "")), id)
		_index_add(index, "mode", _mode_of(row), id)
		for culture: Variant in tags.get("cultures", []):
			_index_add(index, "culture", str(culture), id)
		for biome: Variant in tags.get("biomes", []):
			_index_add(index, "biome", str(biome), id)
		_index_add(index, "roomKit", str(traits.get("roomKit", "")), id)
		_index_add(index, "sizeClass", str(traits.get("sizeClass", "")), id)
		_index_add(index, "worldBakeRoute", effective_route(id), id)
		_index_add(index, "pack", str(traits.get("packId", "")), id)
	var violations := {}
	for id: String in ids:
		var rule := _purpose_rule_violation(_entries[id], _traits_for(id))
		if not rule.is_empty():
			violations[id] = rule
	index["violations"] = violations
	# Fill the dictionary in place so shared wrappers see the same index.
	_slot_index.merge(index, true)
	return _slot_index


static func _index_add(index: Dictionary, field: String, value: String, id: String) -> void:
	if value.is_empty() or value == "<null>":
		return
	var bucket: Dictionary = index.fields[field]
	if not bucket.has(value):
		bucket[value] = []
	# Arrays are shared by reference; packed arrays would copy on append.
	(bucket[value] as Array).append(id)


## Indexed lookup by `category`, `role`, `culture`, `biome`, `roomKit`,
## `sizeClass`, `worldBakeRoute`, `mode` or `pack` (canonical ID order).
func index_lookup(field: String, value: String) -> PackedStringArray:
	var bucket: Dictionary = _ensure_slot_index().fields.get(field, {})
	return PackedStringArray(bucket.get(value, []))


func index_summary() -> Dictionary:
	var index := _ensure_slot_index()
	var fields := {}
	for field: String in INDEX_FIELDS:
		var counts := {}
		var bucket: Dictionary = index.fields[field]
		for value: String in bucket:
			counts[value] = (bucket[value] as Array).size()
		fields[field] = counts
	return {"entries": (index.ids as Array).size(), "fields": fields,
		"semantic_violations": (index.violations as Dictionary).size()}


# =============================================================================
# Declarative purpose rules (world_role_constraints.v1.json)
# =============================================================================

static func _load_purpose_rules() -> void:
	if _purpose_rules_loaded:
		return
	_purpose_rules_loaded = true
	var path := ProjectSettings.globalize_path("res://").path_join(ROLE_CONSTRAINTS_REL).simplify_path()
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path)) if FileAccess.file_exists(path) else null
	if parsed is Dictionary:
		_purpose_rules = parsed.get("purposeRules", [])
		_purpose_allowlist = parsed.get("allowlist", {})
		return
	# Exported builds without the repository standards keep the core guards.
	_purpose_rules = [
		{"id": "SEM_WATER_FEATURE_ROLE", "match": {"headTokens": ["fountain", "fount", "well", "wellhead",
			"basin", "trough", "birdbath", "cistern", "water_basin", "water_trough", "water_pump"],
			"excludeTokens": ["inkwell", "stairwell", "deepwell", "farewell", "dwell", "dwelling"],
			"excludeCategories": ["dish_tableware", "garment", "weapon_tool", "creature", "fauna", "pet",
				"narrative", "weather_curtain", "flora"]},
			"constraint": {"forbiddenRoles": ["storage", "seat", "bed", "table", "lighting"]}},
	]


static func _tokenize_ascii(text: String) -> PackedStringArray:
	var out := PackedStringArray()
	var current := ""
	for ch: String in text.to_lower():
		var code := ch.unicode_at(0)
		if (code >= 97 and code <= 122) or (code >= 48 and code <= 57):
			current += ch
		elif not current.is_empty():
			out.append(current)
			current = ""
	if not current.is_empty():
		out.append(current)
	return out


static func _is_trailing_qualifier(token: String) -> bool:
	if token.is_valid_int() and not token.begins_with("-") and not token.begins_with("+"):
		return true
	if token.length() > 1 and token.begins_with("t") and token.substr(1).is_valid_int() and token.substr(1).lstrip("0123456789").is_empty():
		return true
	if token.length() > 1 and token.ends_with("m") and token.left(-1).lstrip("0123456789").is_empty():
		return true
	return token in ["empty", "pair", "set", "row", "stack", "pile"]


static func head_tokens(asset_id: String) -> Dictionary:
	var tokens := _tokenize_ascii(asset_id)
	var out := {}
	if tokens.is_empty():
		return out
	var end := tokens.size() - 1
	while end > 0 and _is_trailing_qualifier(tokens[end]):
		out[tokens[end]] = true
		end -= 1
	out[tokens[end]] = true
	if end >= 1:
		out[tokens[end - 1] + "_" + tokens[end]] = true
	if end != tokens.size() - 1:
		var n := tokens.size()
		out[tokens[n - 1]] = true
		out[tokens[n - 2] + "_" + tokens[n - 1]] = true
	return out


static func _all_tokens(asset_id: String, tags: Array) -> Dictionary:
	var out := {}
	var sources: Array = [asset_id]
	sources.append_array(tags)
	for text: Variant in sources:
		var parts := _tokenize_ascii(str(text))
		for i: int in parts.size():
			out[parts[i]] = true
			if i + 1 < parts.size():
				out[parts[i] + "_" + parts[i + 1]] = true
	for tag: Variant in tags:
		out[str(tag).to_lower()] = true
	return out


static func _purpose_rule_violation(row: Dictionary, traits: Dictionary) -> String:
	_load_purpose_rules()
	var id := str(row.get("assetId", ""))
	var category := str(row.get("category", ""))
	var tags: Dictionary = row.get("world", {}) if row.get("world") is Dictionary else {}
	var role := str(tags.get("role", "")) if tags.get("role") != null else ""
	var mode := _mode_of(row)
	var heads := head_tokens(id)
	var tokens := _all_tokens(id, traits.get("tags", []) if traits.get("tags") is Array else [])
	var allowed: Dictionary = _purpose_allowlist.get(id, {}) if _purpose_allowlist.get(id) is Dictionary else {}
	for rule: Dictionary in _purpose_rules:
		var m: Dictionary = rule.get("match", {})
		var categories: Array = m.get("categories", [])
		if (not categories.is_empty() and category not in categories) or category in m.get("excludeCategories", []):
			continue
		var excluded := false
		for ex: Variant in m.get("excludeTokens", []):
			var exl := str(ex).to_lower()
			if tokens.has(exl) or id.contains(exl):
				excluded = true
				break
		if excluded:
			continue
		var matched := false
		for token: Variant in m.get("headTokens", []):
			if heads.has(str(token).to_lower()):
				matched = true
				break
		if not matched:
			for token: Variant in m.get("idOrNameTokens", []):
				if tokens.has(str(token).to_lower()):
					matched = true
					break
		if not matched:
			continue
		var c: Dictionary = rule.get("constraint", {})
		if role in c.get("forbiddenRoles", []) or category in c.get("forbiddenCategories", []) \
				or mode in c.get("forbiddenModes", []):
			var rule_ids: Array = allowed.get("ruleIds", [])
			if not ("*" in rule_ids or rule.get("id") in rule_ids):
				return str(rule.get("id", "SEM_UNKNOWN"))
	return ""


func semantic_violation(id: String) -> String:
	return str(_ensure_slot_index().violations.get(AssetIds.resolve_canonical_asset_id(id), ""))


# =============================================================================
# 7-factor qualification
# =============================================================================

static func _opt_str(query: Dictionary, key: String) -> String:
	var value: Variant = query.get(key)
	return "" if value == null else str(value)


static func _vec3_or_null(value: Variant) -> Variant:
	if value is Vector3:
		return value
	if value is Array and (value as Array).size() == 3:
		return Vector3(float(value[0]), float(value[1]), float(value[2]))
	return null


static func _affinity_tier(preference: String, values: Array) -> int:
	if preference.is_empty() or preference == "universal" or preference == "not_applicable":
		return 1
	if preference in values:
		return 2
	if "universal" in values or "not_applicable" in values:
		return 1
	return 0


static func _support_accepts(support: String, surface: String, alignment: String) -> bool:
	match support:
		"ground":
			return surface in ["ground", "rock", "road_shoulder"]
		"floor":
			return surface == "floor" or surface == "ground"
		"wall":
			return surface == "wall"
		"table":
			return surface == "table" or surface == "shelf"
		"water_edge":
			return surface == "water" or alignment == "shoreline"
		"ceiling":
			return surface == "ceiling"
	return false


static func _fits(bounds: Vector3, max_v: Vector3, min_v: Variant, preview: bool) -> bool:
	if preview or not max_v.is_finite() or max_v.x <= 0.0 or max_v.y <= 0.0 or max_v.z <= 0.0:
		return false
	if bounds.x > max_v.x or bounds.y > max_v.y or bounds.z > max_v.z:
		return false
	if min_v is Vector3:
		var lo: Vector3 = min_v
		if bounds.x < lo.x or bounds.y < lo.y or bounds.z < lo.z:
			return false
	return true


## `{"ok": true, ...candidate}` or `{"ok": false, "reason": <factor>}`.
## Reasons: admission, semantic, route_guard, affinity, bounds, support,
## ports, traits (mirrors `SlotRejection`).
func qualify_slot_candidate(id: String, query: Dictionary) -> Dictionary:
	var canonical := AssetIds.resolve_canonical_asset_id(id)
	var row: Dictionary = _entries.get(id, {})
	if row.is_empty():
		return {"ok": false, "reason": "unknown"}
	var index := _ensure_slot_index()
	var tags: Dictionary = row.get("world", {}) if row.get("world") is Dictionary else {}
	var mode := _mode_of(row)
	var route := effective_route(id)
	# Factor 5: admission.
	if mode == "preview_only" or canonical != id or row.get("reviewStatus") != "reviewed":
		return {"ok": false, "reason": "admission"}
	var traits := _traits_for(id)
	if bool(query.get("require_traits", false)) and traits.is_empty():
		return {"ok": false, "reason": "traits"}
	# Factor 1: semantic role and category.
	var placement: Dictionary = tags.get("placement", {}) if tags.get("placement") is Dictionary else {}
	var integration: Dictionary = tags.get("integration", {}) if tags.get("integration") is Dictionary else {}
	var zone := _opt_str(query, "zone")
	if row.get("category") != _opt_str(query, "category") or mode != _opt_str(query, "mode"):
		return {"ok": false, "reason": "semantic"}
	for pair: Array in [["role", tags.get("role")], ["surface", placement.get("surface")],
			["alignment", placement.get("alignment")], ["base_profile", integration.get("baseProfile")],
			["room_kit", traits.get("roomKit") if not traits.is_empty() else null],
			["slot", traits.get("slot") if not traits.is_empty() else null]]:
		var wanted := _opt_str(query, pair[0])
		if not wanted.is_empty() and (pair[1] == null or str(pair[1]) != wanted):
			return {"ok": false, "reason": "semantic"}
	if not zone.is_empty():
		var zones: Array = tags.get("zones", [])
		if zone not in zones and "universal" not in zones:
			return {"ok": false, "reason": "semantic"}
	if (index.violations as Dictionary).has(id):
		return {"ok": false, "reason": "semantic"}
	# Factors 1 and 6: route guard.
	if not route_admits_mode(route, mode):
		return {"ok": false, "reason": "route_guard"}
	# Factor 2: culture and biome tiers.
	var culture_tier := _affinity_tier(_opt_str(query, "preferred_culture"), tags.get("cultures", []))
	var biome_tier := _affinity_tier(_opt_str(query, "preferred_biome"), tags.get("biomes", []))
	if (bool(query.get("strict_culture", false)) and culture_tier == 0) \
			or (bool(query.get("strict_biome", false)) and biome_tier == 0) \
			or (culture_tier == 0 and biome_tier == 0):
		return {"ok": false, "reason": "affinity"}
	# Factor 3: bounds, size class and support.
	var b: Array = row.get("boundsM", [0.0, 0.0, 0.0])
	var bounds := Vector3(float(b[0]), float(b[1]), float(b[2])) if b.size() == 3 else Vector3.ZERO
	var preview: bool = row.get("previewOnlyMesh", false)
	var max_b: Variant = _vec3_or_null(query.get("max_bounds_m"))
	if max_b != null and not _fits(bounds, max_b, null, preview):
		return {"ok": false, "reason": "bounds"}
	var env_max: Variant = _vec3_or_null(query.get("envelope_max_m"))
	if env_max != null:
		var env_min: Variant = _vec3_or_null(query.get("envelope_min_m"))
		if not _fits(bounds, env_max, env_min, preview) and not (bool(query.get("allow_yaw_swap", false))
				and _fits(Vector3(bounds.z, bounds.y, bounds.x), env_max, env_min, preview)):
			return {"ok": false, "reason": "bounds"}
	var size_class := str(traits.get("sizeClass", ""))
	var wanted_size := _opt_str(query, "size_class")
	if not wanted_size.is_empty() and size_class != wanted_size:
		return {"ok": false, "reason": "bounds"}
	var support := _opt_str(query, "support")
	var surface := "" if placement.get("surface") == null else str(placement.get("surface"))
	var alignment := "" if placement.get("alignment") == null else str(placement.get("alignment"))
	if not support.is_empty() and not _support_accepts(support, surface, alignment):
		return {"ok": false, "reason": "support"}
	if query.get("slope_deg") != null:
		var slope := float(query.slope_deg)
		var limit: Variant = placement.get("slopeMaxDeg")
		if limit == null or slope < 0.0 or slope > float(limit) or not is_finite(slope):
			return {"ok": false, "reason": "support"}
	if query.get("available_spacing_m") != null:
		var spacing := float(query.available_spacing_m)
		var min_spacing: Variant = placement.get("minSpacingM")
		if not is_finite(spacing) or min_spacing == null or spacing < float(min_spacing):
			return {"ok": false, "reason": "support"}
	# Factor 4: interaction and physics ports.
	var required_tags: Array = Array(query.get("required_tags", []))
	var wants_fluid: Variant = query.get("require_fluid_container")
	var wants_cloth: Variant = query.get("require_cloth")
	if wants_fluid != null or wants_cloth != null or not required_tags.is_empty():
		if traits.is_empty():
			return {"ok": false, "reason": "ports"}
		if (wants_fluid != null and bool(wants_fluid) != bool(traits.get("hasFluidContainers", false))) \
				or (wants_cloth != null and bool(wants_cloth) != bool(traits.get("hasClothParts", false))):
			return {"ok": false, "reason": "ports"}
		var have: Array = traits.get("tags", [])
		for tag: Variant in required_tags:
			if str(tag) not in have:
				return {"ok": false, "reason": "ports"}
	var rarity: Variant = tags.get("rarity")
	var weight_exp: int = int(RARITY_EXP.get(str(rarity) if rarity != null else "common", 3)) + culture_tier + biome_tier
	return {"ok": true, "assetId": id, "category": row.get("category"), "route": route,
		"culture_tier": culture_tier, "biome_tier": biome_tier, "weight_exp": weight_exp,
		"size_class": size_class, "affinity": _affinity_label(culture_tier, biome_tier)}


static func _affinity_label(culture_tier: int, biome_tier: int) -> String:
	if culture_tier == 0:
		return "biome_compatible_fallback"
	if biome_tier == 0:
		return "culture_compatible_fallback"
	if culture_tier == 2 or biome_tier == 2:
		return "exact"
	return "neutral"


## Qualified candidates in canonical ID order. `candidate_ids` (optional
## PackedStringArray) restricts the pool like the native selector.
func query_slot_candidates(query: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var allow: Variant = query.get("candidate_ids")
	var allowed := {}
	if allow != null:
		for id: String in PackedStringArray(allow):
			allowed[id] = true
	for id: String in index_lookup("category", _opt_str(query, "category")):
		if allow != null and not allowed.has(id):
			continue
		var verdict := qualify_slot_candidate(id, query)
		if verdict.ok:
			out.append(verdict)
	return out


func explain_slot_rejections(query: Dictionary) -> Dictionary:
	var out := {}
	for id: String in index_lookup("category", _opt_str(query, "category")):
		var verdict := qualify_slot_candidate(id, query)
		if not verdict.ok:
			out[verdict.reason] = int(out.get(verdict.reason, 0)) + 1
	return out


## Candidates ordered by portable weighted rendezvous for one stable slot.
func rank_slot_candidates(query: Dictionary, world_seed: int, slot_key: String) -> Array[Dictionary]:
	if slot_key.strip_edges().is_empty():
		return []
	var slot_hash := hrw_slot_hash(world_seed, slot_key)
	var ranked: Array[Dictionary] = []
	for candidate: Dictionary in query_slot_candidates(query):
		candidate["cost"] = hrw_cost(slot_hash, candidate.assetId, candidate.weight_exp)
		ranked.append(candidate)
	ranked.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		if a.cost != b.cost:
			return a.cost < b.cost
		return a.assetId < b.assetId)
	return ranked


## Fill one unbound slot without pinning it. `intended_id` is save-stable;
## `realized_id` is the runtime-resolvable asset to mount (same semantic
## role and size class) or empty with an explicit warning.
func select_slot(query: Dictionary, world_seed: int, slot_key: String) -> Dictionary:
	var ranked := rank_slot_candidates(query, world_seed, slot_key)
	if ranked.is_empty():
		return {}
	var first: Dictionary = ranked[0]
	return _realize(first.assetId, int(first.weight_exp), int(first.cost), str(first.size_class), ranked, slot_key)


func _realize(intended: String, weight_exp: int, cost: int, size_class: String, ranked: Array[Dictionary],
		slot_key: String) -> Dictionary:
	var result := {"ok": true, "slot_key": slot_key, "intended_id": intended, "realized_id": "", "asset_id": "",
		"fallback": false, "warning": "", "weight_exp": weight_exp, "cost": cost, "size_class": size_class}
	_telemetry.selections += 1
	if is_runtime_resolvable(intended):
		result.realized_id = intended
		result.asset_id = intended
		return result
	for candidate: Dictionary in ranked:
		var id: String = candidate.assetId
		if id != intended and (size_class.is_empty() or candidate.size_class == size_class) and is_runtime_resolvable(id):
			result.realized_id = id
			result.asset_id = id
			result.fallback = true
			result.warning = WARN_SUBSTITUTED
			_telemetry.substitutions += 1
			_record_warning(WARN_SUBSTITUTED, intended, id, slot_key)
			return result
	result.warning = WARN_UNRESOLVED
	_telemetry.unresolved += 1
	_record_warning(WARN_UNRESOLVED, intended, "", slot_key)
	return result


func _record_warning(code: String, intended: String, realized: String, slot_key: String) -> void:
	var warnings: Array = _telemetry.warnings
	if warnings.size() < MAX_TELEMETRY_WARNINGS:
		warnings.append({"code": code, "intended_id": intended, "realized_id": realized, "slot_key": slot_key})
	if not _warned_missing.has(intended):
		_warned_missing[intended] = true
		push_warning("SeedWorldAssetPool: %s for %s (slot %s) -> %s" % [code, intended, slot_key,
			realized if not realized.is_empty() else "<proxy>"])


## Deterministic substitute for an entry whose world GLB is missing: the
## next highest-HRW runtime-resolvable candidate with the same category,
## consumer, role and size class. An empty query derives it from the entry.
func resolve_missing_asset_fallback(entry_id: String, query: Dictionary = {}, world_seed: int = 0,
		slot_key: String = "") -> Dictionary:
	var id := AssetIds.resolve_canonical_asset_id(entry_id.strip_edges())
	var row: Dictionary = _entries.get(id, {})
	if row.is_empty():
		return {}
	var q := query.duplicate()
	if q.is_empty():
		var tags: Dictionary = row.get("world", {})
		q = {"category": row.get("category"), "mode": _mode_of(row)}
		if tags.get("role") != null:
			q["role"] = tags.role
	var size_class := str(_traits_for(id).get("sizeClass", ""))
	if not size_class.is_empty():
		q["size_class"] = size_class
	var key := slot_key if not slot_key.strip_edges().is_empty() else "missing_asset/" + id
	var ranked := rank_slot_candidates(q, world_seed, key)
	var verdict := qualify_slot_candidate(id, q)
	return _realize(id, int(verdict.get("weight_exp", 0)), 0, size_class, ranked, key)


# =============================================================================
# Runtime resolvability
# =============================================================================

## Override the on-disk check (tests and streaming tools). The callable takes
## a canonical ID and returns a bool.
func set_runtime_resolver(resolver: Callable) -> void:
	_runtime_resolver = resolver
	_runtime_cache.clear()


func invalidate_runtime_cache() -> void:
	_runtime_cache.clear()


func is_runtime_resolvable(id: String) -> bool:
	var canonical := AssetIds.resolve_canonical_asset_id(id)
	if _runtime_cache.has(canonical):
		return _runtime_cache[canonical]
	var ok := false
	if _runtime_resolver.is_valid():
		ok = bool(_runtime_resolver.call(canonical))
	else:
		var route := effective_route(canonical)
		if route in DATA_ROUTES:
			ok = not _traits_for(canonical).is_empty()
		elif route == WORLD_MESH:
			var path := str(_traits_for(canonical).get("glbRelPath", ""))
			ok = not path.is_empty() and (FileAccess.file_exists(path) or ResourceLoader.exists(path))
	_runtime_cache[canonical] = ok
	return ok


# =============================================================================
# Historical save slot pinning
# =============================================================================

func set_catalog_generation(catalog_gen: int) -> void:
	_catalog_gen = maxi(0, catalog_gen)


func get_catalog_generation() -> int:
	return _catalog_gen


## Pin a slot to a canonical ID. Retired aliases are normalized first.
func pin_slot_selection(slot_key: String, asset_id: String, catalog_gen: int = -1) -> Dictionary:
	var canonical := AssetIds.resolve_canonical_asset_id(asset_id.strip_edges())
	if slot_key.strip_edges().is_empty() or canonical.is_empty():
		return {}
	var record := {"slot_key": slot_key, "canonical_id": canonical,
		"catalog_gen": _catalog_gen if catalog_gen < 0 else catalog_gen, "pinned": true}
	_pins[slot_key] = record
	return record.duplicate()


func unpin_slot(slot_key: String) -> bool:
	return _pins.erase(slot_key)


func get_slot_pin(slot_key: String) -> Dictionary:
	return (_pins.get(slot_key, {}) as Dictionary).duplicate()


func clear_pinned_slots() -> void:
	_pins.clear()


func pinned_slot_count() -> int:
	return _pins.size()


## A pinned asset stays valid unless withdrawn from the world entirely.
func admits_pinned(asset_id: String) -> bool:
	var id := AssetIds.resolve_canonical_asset_id(asset_id)
	var row: Dictionary = _entries.get(id, {})
	if row.is_empty() or _mode_of(row) == "preview_only":
		return false
	var route := effective_route(id)
	return route != "quality_blocked" and route != "calibration_only"


## Resolve a slot against the pinned bindings. Pinned slots keep their
## canonical ID across catalog growth; unbound slots draw from the current
## catalog and are pinned under the current generation when `auto_pin`.
func resolve_slot_selection(query: Dictionary, world_seed: int, slot_key: String, auto_pin: bool = true) -> Dictionary:
	if slot_key.strip_edges().is_empty():
		return {}
	var withdrawn := false
	var record: Dictionary = _pins.get(slot_key, {})
	if not record.is_empty() and record.get("pinned", false):
		var pinned_id := str(record.canonical_id)
		var canonical := AssetIds.resolve_canonical_asset_id(pinned_id)
		if admits_pinned(canonical):
			var source := "pinned" if canonical == pinned_id else "pinned_alias"
			record = pin_slot_selection(slot_key, canonical, int(record.catalog_gen))
			var row: Dictionary = _entries[canonical]
			var rarity: Variant = row.get("world", {}).get("rarity")
			var weight_exp := int(RARITY_EXP.get(str(rarity) if rarity != null else "common", 3))
			var cost := hrw_cost(hrw_slot_hash(world_seed, slot_key), canonical, weight_exp)
			var ranked := rank_slot_candidates(query, world_seed, slot_key)
			var result := _realize(canonical, weight_exp, cost, str(_traits_for(canonical).get("sizeClass", "")),
				ranked, slot_key)
			result["source"] = source
			result["catalog_gen"] = int(record.catalog_gen)
			_telemetry.pinned_hits += 1
			return result
		withdrawn = true
	var selection := select_slot(query, world_seed, slot_key)
	if selection.is_empty():
		return {}
	var gen := _catalog_gen
	if auto_pin:
		gen = int(pin_slot_selection(slot_key, selection.intended_id).get("catalog_gen", _catalog_gen))
	selection["source"] = "repinned" if withdrawn else "rendezvous"
	selection["catalog_gen"] = gen
	if withdrawn:
		_telemetry.repins += 1
	else:
		_telemetry.rendezvous_draws += 1
	return selection


## Records sorted by slot key, ready for a save file.
func export_pinned_slots() -> Array[Dictionary]:
	var keys: Array = _pins.keys()
	keys.sort()
	var out: Array[Dictionary] = []
	for key: String in keys:
		out.append((_pins[key] as Dictionary).duplicate())
	return out


## Merge saved records, normalizing retired aliases. A malformed record
## rejects the whole batch so a corrupt save cannot half-apply.
func import_pinned_slots(records: Array) -> Dictionary:
	var staged: Array[Dictionary] = []
	for raw: Variant in records:
		if not raw is Dictionary:
			return {"ok": false, "error": "invalid_slot_record", "imported": 0}
		var key := str(raw.get("slot_key", raw.get("slotKey", "")))
		var id := AssetIds.resolve_canonical_asset_id(str(raw.get("canonical_id", raw.get("canonicalId", ""))).strip_edges())
		if key.strip_edges().is_empty() or id.is_empty():
			return {"ok": false, "error": "invalid_slot_record", "imported": 0}
		staged.append({"slot_key": key, "canonical_id": id,
			"catalog_gen": int(raw.get("catalog_gen", raw.get("catalogGen", _catalog_gen))),
			"pinned": bool(raw.get("pinned", true))})
	for record: Dictionary in staged:
		_pins[record.slot_key] = record
	return {"ok": true, "imported": staged.size()}


static func _fresh_telemetry() -> Dictionary:
	return {"selections": 0, "pinned_hits": 0, "rendezvous_draws": 0, "repins": 0, "substitutions": 0,
		"unresolved": 0, "warnings": []}


func get_slot_telemetry() -> Dictionary:
	var out := _telemetry.duplicate(true)
	out["pinned_slots"] = _pins.size()
	out["catalog_gen"] = _catalog_gen
	return out


func reset_slot_telemetry() -> void:
	_telemetry = _fresh_telemetry()
	_warned_missing.clear()


# =============================================================================
# Five-stage coverage ledger
# =============================================================================

## Record that a consumer composed or mounted an asset. Unknown IDs are
## counted, never silently accepted.
func record_consumption(asset_id: String, consumer: String = "world") -> bool:
	var id := AssetIds.resolve_canonical_asset_id(asset_id.strip_edges())
	if not _entries.has(id):
		_consumption["__unknown__"] = int(_consumption.get("__unknown__", 0)) + 1
		return false
	if not _consumption.has(id):
		_consumption[id] = {}
	(_consumption[id] as Dictionary)[consumer] = int((_consumption[id] as Dictionary).get(consumer, 0)) + 1
	return true


func reset_consumption() -> void:
	_consumption.clear()


func consumption_count(asset_id: String = "") -> int:
	if asset_id.is_empty():
		return _consumption.size() - (1 if _consumption.has("__unknown__") else 0)
	var record: Variant = _consumption.get(AssetIds.resolve_canonical_asset_id(asset_id))
	if not record is Dictionary:
		return 0
	var total := 0
	for consumer: String in record:
		total += int(record[consumer])
	return total


func _coverage_flags(id: String, check_runtime: bool) -> Array[bool]:
	var row: Dictionary = _entries[id]
	var route := effective_route(id)
	var traits := _traits_for(id)
	var reviewed: bool = row.get("reviewStatus") == "reviewed" and route != "quality_blocked"
	var compiled: bool = not traits.is_empty() and ((route == WORLD_MESH and not str(traits.get("glbRelPath", "")).is_empty())
		or route in DATA_ROUTES)
	var resolvable: bool = check_runtime and compiled and is_runtime_resolvable(id)
	var flags: Array[bool] = [true, reviewed, compiled, resolvable, _consumption.has(id)]
	return flags


static func _stage_of(flags: Array[bool]) -> int:
	var stage := 0
	while stage + 1 < flags.size() and flags[stage + 1]:
		stage += 1
	return stage


func coverage_stage(asset_id: String, check_runtime: bool = true) -> String:
	var id := AssetIds.resolve_canonical_asset_id(asset_id)
	if not _entries.has(id):
		return ""
	return COVERAGE_STAGES[_stage_of(_coverage_flags(id, check_runtime))]


## Funnel counts per category and in total. A stage counts an entry only when
## every earlier stage also holds. `anomalies` lists consumed entries that
## skipped an earlier gate.
func coverage_report(check_runtime: bool = true) -> Dictionary:
	var categories := {}
	var totals := {}
	for stage: String in COVERAGE_STAGES:
		totals[stage] = 0
	var anomalies: Array[String] = []
	var ids: Array = _entries.keys()
	ids.sort()
	for id: String in ids:
		var category := str(_entries[id].get("category", ""))
		if not categories.has(category):
			var counts := {}
			for stage: String in COVERAGE_STAGES:
				counts[stage] = 0
			categories[category] = counts
		var flags := _coverage_flags(id, check_runtime)
		var reached := _stage_of(flags)
		for i: int in reached + 1:
			categories[category][COVERAGE_STAGES[i]] += 1
			totals[COVERAGE_STAGES[i]] += 1
		if flags[4] and reached < 4:
			anomalies.append(id)
	return {"ok": true, "stages": COVERAGE_STAGES.duplicate(), "totals": totals, "categories": categories,
		"anomalies": anomalies, "unknown_consumptions": int(_consumption.get("__unknown__", 0)),
		"consumed_entries": consumption_count()}

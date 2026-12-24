class_name SeedWorldAssetPool
extends RefCounted

const AssetIds = preload("res://scripts/seed_asset_id.gd")
const SOURCE_PATH := "res://data/world_asset_pool_v1.json"
const REGISTRY_PATH := "res://data/full_catalog_registry.json"
const RULES_PATH := "res://data/full_catalog_biome_rules.json"
const WORLD_MESH := "world_glb"

static var _published_index: RefCounted
static var _published_entries: Dictionary = {}
static var _published_status: Dictionary = {}
static var _registry_routes: Dictionary = {}
static var _registry_routes_loaded := false
static var _biome_aliases: Dictionary = {}
static var _biome_aliases_loaded := false

var _index: RefCounted
var _entries: Dictionary = {}
var _status: Dictionary = {}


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
		# unavailable. All dynamic selection remains disabled in that case.
		_entries = entries
		return _load_error("native_world_asset_index_missing")
	var index := ClassDB.instantiate("SeedWorldAssetIndex") as RefCounted
	var receipt: Dictionary = index.call("load_json", document)
	if not receipt.get("ok", false):
		if _status.is_empty():
			_status = receipt
		return receipt.duplicate()
	_index = index
	_entries = entries
	_status = receipt
	return _status.duplicate()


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
	if not FileAccess.file_exists(REGISTRY_PATH):
		return
	var registry: Variant = JSON.parse_string(FileAccess.get_file_as_string(REGISTRY_PATH))
	if not registry is Dictionary:
		return
	for row: Dictionary in registry.get("entries", []):
		var route: String = row.get("worldBakeRoute", WORLD_MESH)
		if route != WORLD_MESH:
			_registry_routes[row.id] = route

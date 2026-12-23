extends RefCounted
## Round 5 weapon, tool, and instrument profiles in imported GLB-local meters.

const DATA_PATH := "res://data/armory_v1.json"

static var _profiles: Dictionary = {}
static var _loaded := false


static func _load_profiles() -> void:
	if _loaded:
		return
	_loaded = true
	var document: Variant = JSON.parse_string(FileAccess.get_file_as_string(DATA_PATH))
	if typeof(document) != TYPE_DICTIONARY or int(document.get("schemaVersion", 0)) != 1:
		push_error("SeedArmory: invalid armory data at %s" % DATA_PATH)
		return
	var entries: Variant = document.get("entries")
	if typeof(entries) != TYPE_DICTIONARY:
		push_error("SeedArmory: missing entries in %s" % DATA_PATH)
		return
	_profiles = entries


static func profile(asset_id: String) -> Dictionary:
	_load_profiles()
	var entry: Dictionary = _profiles.get(asset_id, {})
	return entry.duplicate(true)


static func ids() -> Array:
	_load_profiles()
	return _profiles.keys()

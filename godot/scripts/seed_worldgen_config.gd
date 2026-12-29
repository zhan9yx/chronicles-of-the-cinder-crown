class_name SeedWorldgenConfig
extends RefCounted

## Read-only cached loader for canonical `res://data/worldgen_tuning.v1.json`.
## Single Source of Truth (SSOT) for tunable world-gen parameters across all 6 spines
## (ground, water, flora, spans, terraces, lighting_peeper).

const CONFIG_PATH: String = "res://data/worldgen_tuning.v1.json"

static var _cache: Dictionary = {}
static var _loaded: bool = false


static func _ensure_loaded() -> void:
	if _loaded:
		return
	_loaded = true
	_cache = {}
	if not FileAccess.file_exists(CONFIG_PATH):
		push_warning("SeedWorldgenConfig: missing %s" % CONFIG_PATH)
		return
	var text: String = FileAccess.get_file_as_string(CONFIG_PATH)
	if text.is_empty():
		push_warning("SeedWorldgenConfig: empty %s" % CONFIG_PATH)
		return
	var parsed: Variant = JSON.parse_string(text)
	if parsed is Dictionary:
		_cache = (parsed as Dictionary).duplicate(true)
	else:
		push_warning("SeedWorldgenConfig: invalid JSON root in %s" % CONFIG_PATH)


static func get_all() -> Dictionary:
	_ensure_loaded()
	return _cache


static func get_section(section_name: String) -> Dictionary:
	_ensure_loaded()
	var sec: Variant = _cache.get(section_name, null)
	if sec is Dictionary:
		return sec as Dictionary
	return {}


static func get_value(section_name: String, key_path: String, default_value: Variant = null) -> Variant:
	var sec: Dictionary = get_section(section_name)
	if sec.is_empty():
		return default_value
	if sec.has(key_path):
		return sec[key_path]
	var parts: PackedStringArray = key_path.split(".", false)
	var cur: Variant = sec
	for part: String in parts:
		if cur is Dictionary and (cur as Dictionary).has(part):
			cur = (cur as Dictionary)[part]
		else:
			return default_value
	return cur


static func is_loaded() -> bool:
	_ensure_loaded()
	return not _cache.is_empty()


static func release() -> void:
	_cache.clear()
	_loaded = false

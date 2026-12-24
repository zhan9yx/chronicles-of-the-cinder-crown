extends SceneTree

const AssetIds = preload("res://scripts/seed_asset_id.gd")
const Registry = preload("res://scripts/seed_catalog_spawner_registry.gd")
const Hydrator = preload("res://scripts/seed_asset_hydrator.gd")
const Loader = preload("res://scripts/catalog_loader.gd")

const PAIRS := {
	"c10_amb_forest_sika_deer": "c2_fauna_forest_sika_deer",
	"c5_fau_woodland_red_fox": "c4_wildlife_red_fox",
	"c5_fau_thicket_hedgehog": "c2_fauna_thicket_hedgehog",
}

var _failures: int = 0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var registry := Registry.new()
	var hydrator := Hydrator.new()
	var loader := Loader.new()
	_check(AssetIds.resolve_canonical_asset_id("unchanged_unknown_asset") == "unchanged_unknown_asset", "Unknown IDs preserve identity")
	for legacy_id: String in PAIRS:
		var canonical_id: String = PAIRS[legacy_id]
		_check(AssetIds.resolve_canonical_asset_id(legacy_id) == canonical_id, "Resolver: " + legacy_id)
		var row: Dictionary = registry.get_entry(canonical_id)
		_check(not row.is_empty() and registry.get_entry(legacy_id) == row, "World catalog: " + legacy_id)
		row = hydrator.get_registry_entry(canonical_id)
		_check(not row.is_empty() and hydrator.get_registry_entry(legacy_id) == row, "Hydrator: " + legacy_id)
		_check(not hydrator.get_full_catalog_registry()["by_id"].has(legacy_id), "Enumerated catalog excludes: " + legacy_id)
		var key := loader.register_catalog_entry({"id": canonical_id})
		_check(not key.is_empty() and loader.make_asset_key(legacy_id, "default", 0) == key, "Loader key: " + legacy_id)
		_check(loader.register_catalog_entry({"id": legacy_id}).is_empty(), "Loader rejects a retired registration: " + legacy_id)
	loader.free()
	print("Round 6 asset aliases failures: ", _failures)
	quit(0 if _failures == 0 else 1)


func _check(ok: bool, label: String) -> void:
	if not ok:
		_failures += 1
		push_error(label)

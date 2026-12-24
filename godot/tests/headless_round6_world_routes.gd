extends SceneTree

const Registry = preload("res://scripts/seed_catalog_spawner_registry.gd")
const Hydrator = preload("res://scripts/seed_asset_hydrator.gd")
const FOX := "c4_wildlife_red_fox"
var checks := 0
var failures := 0

func _initialize() -> void:
	_run.call_deferred()

func _check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error(label)

func _run() -> void:
	var registry := Registry.new()
	var hydrator := Hydrator.new()
	var fox_path := "res://assets/catalog/" + FOX + ".glb"
	_check(FileAccess.file_exists(fox_path), "The canonical fox needs a local bake")
	_check(hydrator.get_formal_asset_glb_path("c5_fau_woodland_red_fox") == fox_path, "Legacy fox lookup")
	var rows: Array = hydrator.get_full_catalog_registry()["entries"]
	var excluded := {}
	var prototypes := 0
	for entry: Dictionary in rows:
		var id: String = entry.id
		var route: String = entry.worldBakeRoute
		if route == "world_glb":
			_check(entry.glbRelPath == "res://assets/catalog/" + id + ".glb", "Flat path " + id)
			continue
		if route == "landform_recipe":
			prototypes += 1
		if route in ["landform_recipe", "calibration_only", "quality_blocked", "missing_build"]:
			excluded[id] = true
		var row: Dictionary = registry.get_entry(id)
		_check(not row.is_empty() and not row.baked and row.glb_res_path.is_empty(), "Route " + id)
		_check(not hydrator.has_formal_asset(id, {"glb_path": fox_path}), "Explicit override " + id)
	_check(prototypes > 0 and excluded.size() > prototypes, "Exercise recipe and non-mesh routes")
	var picks := registry.pick_biome_nature("highland_alpine", 130, 10, false, 48, 71, false)
	_check(not picks.is_empty(), "Empty nature selection")
	for entry: Dictionary in picks:
		_check(not excluded.has(entry.id), "Excluded nature " + str(entry.id))
	print("Round 6 world routes checks=", checks, " failures=", failures, " entries=", rows.size(), " prototypes=", prototypes)
	quit(0 if failures == 0 else 1)

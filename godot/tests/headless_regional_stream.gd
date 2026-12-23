extends SceneTree

## godot --headless --path godot --script res://tests/headless_regional_stream.gd
## Add -- --fixture for an isolated, flat-ground asset smoke test before building Rust.
const Stream = preload("res://scripts/seed_regional_stream.gd")
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const TEST_SEED := 20261221
var _stream := Stream.new()
var _hydrator := SeedAssetHydrator.new()
var _generator: Node
var _terrain := SeedTerrainStreamer.new()
var _checks := 0
var _errors := 0
var _flood := false
var _fixture := false


func _check(condition: bool, label: String) -> void:
	_checks += 1
	if not condition:
		_errors += 1
		push_error(label)


func _ground(x: float, z: float) -> Dictionary:
	if _flood or _fixture:
		return {"ok": true, "height_m": 20.0, "slope_deg": 0.0, "water_surface_y_m": 22.0 if _flood else 0.0,
			"biome_id": "highland_steppe", "in_capital_bounds": false}
	var sample := _terrain.sample_wilderness_biome_and_ground(Vector3(x, 0, z))
	sample.ok = sample.relief_grounded
	return sample


func _outside(pos: Vector2) -> bool:
	return pos.distance_to(Vector2(0, -520)) > 740.0


func _drain() -> void:
	for i in range(180):
		if _stream.status().pending == 0:
			return
		_stream.pump()
	_check(false, "stream did not drain within the bounded workload")


func _signature(site_id: String) -> Array:
	var result := []
	var group := _stream.get_node_or_null(site_id)
	if group == null:
		return result
	for child: Node3D in group.get_children():
		result.append([child.get_meta("entry_id"), child.transform])
	return result


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	_fixture = "--fixture" in OS.get_cmdline_user_args()
	_check(DisplayServer.get_name() == "headless", "headless renderer required")
	var atlas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/world_atlas_v1.json"))
	if not _fixture:
		_generator = ClassDB.instantiate(&"SeedWorldGenNode")
		if _generator == null or not _generator.has_method("get_world_atlas"):
			_check(false, "rebuild SeedWorldGenNode with atlas support")
			_finish()
			return
		var plan := FileAccess.get_file_as_string("res://data/capital_relief_v05.json")
		var cfg: Dictionary = _generator.call("configure_relief_v5", TEST_SEED, plan, {"worker_threads": 1})
		_check(cfg.ok, "live terrain configuration")
		var chart: Dictionary = _generator.call("get_world_atlas")
		_check(chart.sites.size() == atlas.sites.size(), "Rust and packaged atlas site count")
		atlas = chart
		_terrain.set("_v5_world_gen_node", _generator)
		_terrain.set("_world_seed", TEST_SEED)
		_terrain.set("_relief_v5_active", true)
	_stream.configure(atlas, TEST_SEED, _hydrator, _ground, _outside, [])
	root.add_child(_stream)
	var first: Dictionary = {}
	var signature: Array = []
	var pilot := Vector3(0, 34, -520)
	var roads := Plan.road_sections(atlas)
	for site: Dictionary in atlas.sites:
		if site.id == Stream.PILOT:
			continue
		var center := Vector3(site.x, site.elevation_m, site.z)
		_stream.update_viewer(center, "Low")
		var before := _stream.status()
		_check(before.active_assets == 0, "queue before decode, unload previous site first")
		_stream.pump()
		_check(before.pending - _stream.status().pending <= Stream.MAX_JOBS, "frame work cap")
		_drain()
		var report := _stream.status()
		print(site.id, " ", report)
		_check(report.site_ids == [site.id], "exact site on arrival")
		_check(report.active_buildings == (32 if site.kind == "capital" else 9), "all surveyed buildings " + site.id)
		_check(report.rejected == 0, "no unresolved intersections in the unedited chart " + site.id)
		_check(report.groups <= 32 and report.active_assets < 100, "bounded projection")
		_check(report.road_sections > 0, "street through settlement " + site.id)
		_check(report.missing.is_empty(), "strict GLBs only")
		var farm := 0
		var holder := _stream.get_node_or_null(site.id)
		if holder == null:
			continue
		for child: Node3D in holder.get_children():
			var role: String = child.get_meta("regional_role")
			if role == "farm":
				farm += 1
			_check(child.get_meta("hydrated_from") != "fallback" and not child.get_meta("fallback_resolved", false), "exact catalog asset")
			if role in Stream.BUILDINGS:
				_check(child.has_node("HydratedCollision"), "building collision")
				_check(not _stream._near_road(Vector2(child.position.x, child.position.z), 0.0), "road access")
				if not _fixture:
					_check(absf(child.position.y - center.y) < 1.0, "settled pad height")
		_check(farm > 0, "farm on " + site.id)
		if site.kind == "town" and first.is_empty():
			first = site
			signature = _signature(site.id)
			_stream.update_viewer(center, "Ultra")
			_check(_signature(site.id) == signature, "tier cannot move assets")
			var a := Plan.settlement(site, roads, TEST_SEED)
			var b := Plan.settlement(site, roads, TEST_SEED + 1)
			_check(a != b, "seed-specific garden")
			for i in a.size():
				if a[i].role in Stream.BUILDINGS:
					_check(a[i] == b[i], "fixed anchor geometry")
	_stream.update_viewer(pilot, "Low")
	_check(_stream.get_child_count() == 0 and _stream.status().pending == 0, "no stale root or pending jobs")
	if not first.is_empty():
		var pos := Vector3(first.x, first.elevation_m, first.z)
		_stream.update_viewer(pos, "Ultra")
		_drain()
		_check(_signature(first.id) == signature and not signature.is_empty(), "reentry parity")
		var previous := _stream.get_node(first.id).get_child(0).get_instance_id()
		_stream.update_viewer(pos, "Ultra", 1)
		_drain()
		_check(_stream.get_node(first.id).get_child(0).get_instance_id() == previous, "unaffected body survives edit")
		_flood = true
		_stream.update_viewer(pos, "Low", 2)
		_drain()
		_check(_stream.status().active_assets == 0 and _stream.status().road_sections == 0, "no flooded lots or paving")
		_flood = false
	for river: Dictionary in atlas.rivers:
		var point: Array = river.points[2]
		_flood = _fixture
		_stream.update_viewer(Vector3(point[0], river.elevations_m[2], point[1]), "Medium")
		_drain()
		_check(_stream.status().river_sections > 0, "wet channel " + river.id)
		for group: Node3D in _stream.get_children():
			var reach := group.get_node_or_null("RiverReach") as MeshInstance3D
			if reach == null:
				continue
			_check(reach.mesh.get_surface_count() == 1 and reach.get_meta("route") == river.id, "surveyed river mesh")
			var data := reach.mesh.surface_get_arrays(0)
			var attributes: PackedVector2Array = data[Mesh.ARRAY_TEX_UV2]
			var minimum := INF
			var maximum := 0.0
			for index: int in data[Mesh.ARRAY_INDEX]:
				minimum = minf(minimum, attributes[index].x)
				maximum = maxf(maximum, attributes[index].x)
			_check(minimum > 0.0 and (_fixture or maximum - minimum > 0.1), "wet faces with a bank depth profile")
		_stream.update_viewer(pilot, "Medium")
		_check(_stream.status().river_sections == 0, "release offscreen river")
		_flood = false
	var found := false
	for i in range(24):
		var cell := Vector2i(33 + i, -52)
		var lots := Plan.wild_cluster(cell, TEST_SEED, "highland_steppe")
		if lots.is_empty():
			continue
		_check(lots != Plan.wild_cluster(cell, TEST_SEED + 1, "highland_steppe"), "seeded encounter variation")
		_check(lots != Plan.wild_cluster(cell, TEST_SEED, "alpine_snowpeak"), "belt-specific encounters")
		_stream.update_viewer(Vector3((cell.x + 0.5) * 64.0, 0.0, (cell.y + 0.5) * 64.0), "Medium")
		_drain()
		if _stream.status().wild_scenes > 0:
			found = true
			break
	_check(found, "actual streamed micro-landscape")
	_finish()


func _finish() -> void:
	_stream.free()
	_terrain.free()
	if is_instance_valid(_generator):
		_generator.free()
	_hydrator.clear_cache()
	print("REGIONAL_STREAM checks=", _checks, " errors=", _errors, " fixture=", _fixture)
	quit(1 if _errors else 0)

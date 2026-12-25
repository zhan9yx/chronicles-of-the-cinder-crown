extends SceneTree
## Round 6 live world evidence. Run via scripts/engineering/render-r6-world.mjs
## or godot --headless --path godot --script res://tests/headless_export_r6_world.gd
## Reuse the production camera, terrain, Horizon, district and ArrayMesh exporter.
## No synthetic geometry, renderer, asset selection override or admission fixture.

const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const SHOTS := ["city_fill", "road_5cm", "post_road", "macro_near", "macro_far"]
const SEED := 20261221
const TIER := "High"
const SEARCH_EDGE := "re_spine_l05_to_market"
# Same surveyed cobble point as headless_r6_surface_patch.gd. Interpolating
# the two source endpoints bypasses the bends in the solved spine.
const ROAD_PROBE := Vector3(-169.25, 12.0, -351.25)
const STREET_DECK := 1 << 9
const COBBLE := 111
# RoadGrade::Commercial in seed_core/src/relief/road_detail.rs. The current
# full-world solution is distinct from the seed-314159 ceremonial unit fixture.
const COMMERCIAL_MASK := 1 << 1
const POST_MASK := 1 << 3
var _world: Node3D
var _gen: Node
var _landform: Dictionary
var _road_contact: Dictionary


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		printerr("Use godot --headless only")
		quit(1)
		return
	var out := ProjectSettings.globalize_path("res://../scratch/r6-world")
	var ids := PackedStringArray(SHOTS)
	var args := OS.get_cmdline_user_args()
	for i in range(0, args.size(), 2):
		if i + 1 >= args.size() or not args[i] in ["--out-dir", "--shots"]:
			printerr("Expected --out-dir DIR or --shots ID,ID")
			quit(1)
			return
		if args[i] == "--out-dir":
			out = args[i + 1]
		else:
			ids = args[i + 1].split(",")
	if ids.is_empty() or not out.is_absolute_path():
		printerr("Expected a nonempty shot list and absolute output directory")
		quit(1)
		return
	for id: String in ids:
		if id not in SHOTS or ids.count(id) != 1:
			printerr("Unexpected or duplicate shot ", id)
			quit(1)
			return
	var scene := load("res://scenes/seed_world_main.tscn") as PackedScene
	if scene == null or not ClassDB.class_exists(&"SeedWorldGenNode"):
		printerr("Missing live world or Rust extension")
		quit(1)
		return
	root.size = Vector2i(1920, 1080)
	_world = scene.instantiate() as Node3D
	_world.call("configure_launch", {"quality_tier": TIER, "world_seed": SEED,
		"load_save": false, "generator_version": 5, "selected_character_id": "race_morningstar_human"})
	root.add_child(_world)
	_world.set_process(false)
	_world.set_physics_process(false)
	_world.get_node("Player").set_physics_process(false)
	_world.call("set_camera_perspective_v2", true)
	_world.get_node("SeedHud").call("set_clean_hud_hidden", true)
	_gen = _world.call("get_world_gen_node")
	# Use the same live daylight controls as headless_round4_capture.gd.
	var phase := 10.5 / 24.0
	_world.set("_world_minutes", phase * 1440.0)
	_world.set("_v7_style_override_active", false)
	_world.get_node("AtmosphereController").call("set_time_of_day", phase)
	var weather: Node = _world.get("_atmosphere_v2")
	if weather != null:
		weather.call("set_day_phase", phase)
	_world.call("_update_night_glow", phase)
	_world.call("_sync_v5_aerial_atmosphere", true)
	await process_frame
	await process_frame
	var ok := true
	for id: String in ids:
		if not _capture(id, out.path_join(id)):
			ok = false
		await process_frame
	_world.call("cleanup")
	_world.free()
	await process_frame
	await process_frame
	quit(0 if ok else 1)


func _capture(id: String, out: String) -> bool:
	var spec: Dictionary
	match id:
		"city_fill":
			spec = _city_view()
		"road_5cm":
			spec = _road_view()
		"post_road":
			spec = _post_view()
		"macro_near", "macro_far":
			spec = _macro_view(id == "macro_far")
	if not spec.get("ok", false):
		printerr("R6_CAPTURE_FAILED ", id, " ", spec)
		return false
	spec.id = id
	print("R6_CAPTURE_START ", id, " eye=", spec.pos, " target=", spec.look_at)
	var options := {
		"camera_spec_override": spec, "viewport_size": Vector2(1920, 1080), "skip_hud": true,
		"after_camera_settle": _read_stage.bind(spec),
		"require_horizon_rings": true,
		"expected_horizon_rings": 3,
		"require_exported_horizon_meshes": id in ["macro_near", "macro_far"],
	}
	var result: Dictionary = Exporter.export_camera_snapshot(_world, id, TIER, SEED, out, options)
	# A cold cross-atlas move can exhaust a single streaming window. Keep
	# the original pose and require a fresh, fully settled export in that case.
	var first_proof: Dictionary = result.get("capture_provenance", {}) as Dictionary
	var first_settle: Dictionary = first_proof.get("stream_settle", {}) as Dictionary
	if not first_settle.is_empty() and not bool(first_settle.get("settled", true)):
		print("R6_CAPTURE_RETRY ", id, " first_pass=", first_settle)
		result.clear()
		result = Exporter.export_camera_snapshot(_world, id, TIER, SEED, out, options)
	if not result.get("ok", false):
		printerr("R6_CAPTURE_REJECTED ", id, " error=", result.get("error", ""), " validation=", result.get("capture_validation", {}))
		printerr("R6_CAPTURE_FAILED ", id, " ", result.get("error", "capture_failed"))
		return false
	var validation: Dictionary = result.get("capture_validation", {}) as Dictionary
	if not bool(validation.get("ok", false)):
		printerr("R6_CAPTURE_REJECTED ", id, " validation=", validation)
		return false
	var proof: Dictionary = result.capture_provenance
	if not bool(proof.get("ok", false)) or not proof.stream_settle.settled or proof.focus_drift_m != 0:
		printerr("R6_CAPTURE_UNSETTLED ", id, " ", proof.stream_settle, " drift=", proof.focus_drift_m)
		return false
	if int(proof.stream_settle.get("horizon_rings", 0)) < 3 or int(proof.stream_settle.get("horizon_tris", 0)) <= 0:
		printerr("R6_CAPTURE_REJECTED ", id, " empty_horizon rings=", proof.stream_settle.get("horizon_rings", 0), " tris=", proof.stream_settle.get("horizon_tris", 0))
		return false
	var v2_stats: Dictionary = proof.get("v2_surface_channel_stats", {}) as Dictionary
	if int(v2_stats.get("v2_surface_count", 0)) > 0 and float(v2_stats.get("completeness_rate", 0.0)) < 1.0:
		printerr("R6_CAPTURE_REJECTED ", id, " incomplete_v2_channels=", v2_stats)
		return false
	if id in ["road_5cm", "post_road"] and int(v2_stats.get("complete_v2_surface_count", 0)) <= 0:
		printerr("R6_CAPTURE_REJECTED ", id, " missing_v2_road_channels=", v2_stats)
		return false
	print("R6_CAPTURE_OK ", id, " geometry=", result.geometry_digest, " horizon_rings=", proof.stream_settle.get("horizon_rings", 0), " v2_surfaces=", v2_stats.get("complete_v2_surface_count", 0), "/", v2_stats.get("v2_surface_count", 0))
	return true


static func _view(eye: Vector3, look: Vector3, fov: float) -> Dictionary:
	return {"ok": true, "pos": eye, "look_at": look, "stream_focus_pos": eye,
		"fov_deg": fov, "far_m": 4500.0, "expected_tier": TIER}


func _city_stats() -> Dictionary:
	var stream: Node = _world.get("_world_stream")
	var dresser: Node = stream.call("get_city_dresser")
	return dresser.call("get_stats").get("round6_city", {})


func _city_view() -> Dictionary:
	var stats := _city_stats()
	var selected := {}
	var best := -1
	for slot: Dictionary in stats.get("slots", []):
		if slot.district != "market_plaza":
			continue
		var count := 0
		for other: Dictionary in stats.slots:
			if slot.pos.distance_to(other.pos) < 11.0:
				count += 1
		if count > best:
			selected = slot
			best = count
	if selected.is_empty():
		return {"ok": false, "reason": "no_live_market_slots", "stats": stats}
	var anchor: Vector3 = selected.pos
	return _view(anchor + Vector3(-5.5, 5.0, 8.0), anchor + Vector3.UP * 0.9, 52.0)


func _road_view() -> Dictionary:
	var plan: Dictionary = preload("res://data/capital_relief_v05.json").data
	for edge: Dictionary in plan.roadGraph.edges:
		if edge.id != SEARCH_EDGE:
			continue
		# Actual graded supports can shift with the seed and active site solution.
		# Search within the road width and avoid the alluvial shoulder.
		var radius := ceili(float(edge.widthM) * 0.5)
		for r in range(radius + 1):
			for dx in range(-r, r + 1):
				for dz in range(-r, r + 1):
					if maxi(absi(dx), absi(dz)) != r:
						continue
					var at := ROAD_PROBE + Vector3(dx, 0, dz)
					var ground: Dictionary = _world.call("sample_relief_support_v5", at.x, at.y + 6.0, at.z, 24.0, 0.1)
					if not ground.get("found", false) or ground.material_id != COBBLE or not (int(ground.flags) & STREET_DECK):
						continue
					at.y = ground.y_m
					_road_contact = {"material_id": ground.material_id, "flags": ground.flags,
						"owner_id": ground.owner_id, "y_m": ground.y_m}
					# Both the camera and contact must be in the native near tile.
					var offset := Vector3(0.7, 0.78, 1.55)
					if fposmod(at.x, 8.0) + offset.x >= 8.0:
						offset.x = -offset.x
					if fposmod(at.z, 8.0) + offset.z >= 8.0:
						offset.z = -offset.z
					return _view(at + offset, at, 49.0)
		return {"ok": false, "reason": "no_cobble_street_deck_on_live_spine"}
	return {"ok": false, "reason": "road_graph_missing_edge"}


func _post_view() -> Dictionary:
	# Inspect a wheel track on the actual west trade route outside the capital.
	# Keep the camera and the track inside the same full-detail 8 m patch.
	for route: Dictionary in preload("res://data/world_atlas_v1.json").data.roads:
		if route.id != "west_trade":
			continue
		var a := Vector2(route.points[2][0], route.points[2][1])
		var b := Vector2(route.points[3][0], route.points[3][1])
		var axis := a.direction_to(b)
		for step in range(40, 120):
			var point := b - axis * step + axis.orthogonal() * (float(route.width_m) * 0.18)
			var local := point.posmod(8.0)
			if local.x < 2.0 or local.x > 6.0 or local.y < 2.0 or local.y > 6.0:
				continue
			var atlas: Dictionary = _gen.call("sample_world_atlas", SEED, point.x, point.y)
			if atlas.road_id != route.id or atlas.road_weight < 0.75:
				continue
			var support: Dictionary = _world.call("sample_relief_support_v5", point.x, atlas.height_m + 12.0, point.y, 24.0, 0.1)
			if not support.get("found", false):
				continue
			var at := Vector3(point.x, support.y_m, point.y)
			_road_contact = {"road_id": route.id, "road_weight": atlas.road_weight,
				"material_id": support.material_id, "flags": support.flags, "y_m": support.y_m}
			return _view(at - Vector3(axis.x, 0.0, axis.y) * 1.65 + Vector3.UP * 1.1, at, 60.0)
	return {"ok": false, "reason": "no_live_post_road_support"}


func _choose_landform() -> Dictionary:
	if not is_instance_valid(_gen) or not _gen.has_method("get_landforms_r6"):
		return {}
	var b: Array = preload("res://data/world_atlas_v1.json").data.bounds
	var live: Dictionary = _gen.call("get_landforms_r6", Rect2(b[0], b[1], b[2] - b[0], b[3] - b[1]))
	# Choose a real volcanic rim. Its midpoint may fall inside a low caldera.
	# Resolve the same target once for both streaming distances.
	var selected := {}
	var high := 0.0
	for row: Dictionary in live.get("instances", []):
		if row.generator != "volcanic":
			continue
		var center: Vector2 = row.center_xz
		for x in range(-3, 4):
			for z in range(-3, 4):
				var coord := center + Vector2(x, z) * float(row.diameter_m) * 0.055
				var probe: Dictionary = _gen.call("sample_relief_terrain_r6", coord.x, coord.y)
				if not probe.get("present", false) or probe.instance_id != row.id:
					continue
				if probe.height_delta_m > high and probe.height_m > 0.0:
					high = probe.height_delta_m
					selected = {"instance": {"id": row.id, "generator": row.generator,
						"center_xz": [center.x, center.y], "diameter_m": row.diameter_m},
						"target": Vector3(coord.x, probe.height_m, coord.y)}
	return selected


func _macro_view(far_view: bool) -> Dictionary:
	if _landform.is_empty():
		_landform = _choose_landform()
	if _landform.is_empty():
		return {"ok": false, "reason": "no_active_volcanic_relief"}
	var target: Vector3 = _landform.target
	var distance := maxf(700.0, float(_landform.instance.diameter_m) * 0.9) if far_view else 106.0
	var direction := Vector3(0.6, 0, 0.8)
	var eye := target + direction * distance + Vector3.UP * distance * (0.26 if far_view else 0.64)
	return _view(eye, target, 43.0 if far_view else 59.0)


func _read_stage(spec: Dictionary) -> Dictionary:
	var evidence := {"ok": true, "shot": spec.id}
	var look: Vector3 = spec.look_at
	_world.call("update_fixture_viewer", spec.pos)
	match spec.id:
		"city_fill":
			var stats := _city_stats()
			evidence.placed = stats.placed
			evidence.by_district = stats.by_district
			evidence.slots = []
			for slot: Dictionary in stats.slots:
				var row := slot.duplicate()
				row.pos = [slot.pos.x, slot.pos.y, slot.pos.z]
				evidence.slots.append(row)
			evidence.ok = stats.placed > 0
		"road_5cm", "post_road":
			evidence.merge(_road_stage(spec.pos, look, spec.id == "post_road"), true)
		"macro_near", "macro_far":
			var probe: Dictionary = _gen.call("sample_landform_r6", look.x, look.z)
			evidence.ok = probe.get("present", false) and probe.instance_id == _landform.instance.id
			if probe.get("watershed_xz") is Vector2:
				probe.watershed_xz = [probe.watershed_xz.x, probe.watershed_xz.y]
			evidence.instance = _landform.instance
			evidence.sample = probe
	return evidence


func _road_stage(eye: Vector3, look: Vector3, post: bool) -> Dictionary:
	var streamer := _world.find_child("SeedSurfacePatchStreamer", true, false)
	if streamer == null:
		return {"ok": false, "reason": "missing_live_surface_streamer"}
	var deadline := Time.get_ticks_msec() + 15000
	var tile: Dictionary
	while Time.get_ticks_msec() < deadline:
		streamer.call("update_focus", eye, TIER)
		tile = streamer.call("get_patch_at", look)
		# The first completed packet only covers the center 8 m square.
		# Capture the road after the neighboring LOD packets have settled.
		if tile.get("ok", false) and not streamer.call("get_stats").get("pending", true):
			break
		OS.delay_msec(5)
	var stats: Dictionary = streamer.call("get_stats")
	if stats.pending or stats.resident < 2 or stats.mesh_triangles > 56000:
		return {"ok": false, "reason": "unsettled_road_window", "stats": stats}
	# A solved street here may be commercial rather than ceremonial. Record
	# the actual road grade mask and owner, never infer them from the search edge.
	if not tile.get("ok", false) or tile.get("road_cells", 0) <= 0 \
			or tile.get("paved_cells", 0) <= 0 or tile.get("road_grade_mask", 0) != (POST_MASK if post else COMMERCIAL_MASK) \
			or tile.get("stride", 0) != 1 or tile.get("pitch_mm", 0) != 50:
		tile.erase("root")
		return {"ok": false, "reason": "missing_road_patch", "stats": stats,
			"contact": _road_contact, "packet": tile}
	var paths := []
	for mesh: MeshInstance3D in tile.root.find_children("SurfaceRelief", "MeshInstance3D", true, false):
		if mesh.is_visible_in_tree() and mesh.mesh is ArrayMesh:
			paths.append(str(_world.name) + "/" + str(_world.get_path_to(mesh)))
	return {"ok": not paths.is_empty(), "search_edge": _road_contact.get("road_id", SEARCH_EDGE), "mesh_paths": paths, "stats": stats,
		"contact": _road_contact, "grade": "post" if post else "commercial", "tile": [tile.tile.x, tile.tile.y],
		"pitch_mm": tile.pitch_mm, "stride": tile.stride,
		"road_cells": tile.road_cells, "triangles": tile.triangles,
		"road_grade_mask": tile.road_grade_mask, "paved_cells": tile.paved_cells}

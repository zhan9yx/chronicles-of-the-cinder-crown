extends SceneTree

## godot --headless --path godot --script res://tests/headless_grade_alignment.gd
## Exercise a warm legacy cache, then solve and install a real site on the same worker pool.
const SEED := 20261221
const TILE := Vector2i(-6, -19)
const BASE := Vector3(-192.0, 0.0, -608.0)
const RELIEF := "res://data/capital_relief_v05.json"
const COMPOSITION := "res://data/capital_composition_v06.json"
var _errors: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, message: String) -> void:
	if not ok:
		_errors.append(message)
		printerr("FAIL grade_alignment ", message)


func _run() -> void:
	var wg := ClassDB.instantiate(&"SeedWorldGenNode") as Node
	if not is_instance_valid(wg):
		printerr("Missing SeedWorldGenNode")
		quit(1)
		return
	root.add_child(wg)
	var streamer := SeedTerrainStreamer.new()
	root.add_child(streamer)
	var cfg := streamer.configure_relief_v5(wg, {}, null, null, null, {
		"plan_json": FileAccess.get_file_as_string(RELIEF), "seed": SEED, "worker_threads": 1,
	})
	_check(cfg.get("ok", false), "configure real relief")
	var old: Dictionary = wg.call("build_relief_tile_sync", TILE.x, TILE.y, 1)
	var request := [{"tile_x": TILE.x, "tile_z": TILE.y, "lod": 1}]
	_check(wg.call("request_relief_tiles", request) == 1, "queue pre-solve job")
	var solved: Dictionary = wg.call("solve_capital_site_v7", FileAccess.get_file_as_string(COMPOSITION), {"seed": SEED})
	_check(solved.get("ok", false), "solve site %s" % solved.get("error", ""))
	_check(wg.call("request_relief_tiles", request) == 1, "queue graded job")
	var packets: Array = []
	var deadline := Time.get_ticks_msec() + 15000
	while packets.is_empty() and Time.get_ticks_msec() < deadline:
		packets = wg.call("poll_relief_tiles", 8)
		if packets.is_empty():
			await process_frame
	_check(packets.size() == 1, "worker must discard the superseded site")
	if not packets.is_empty():
		var packet: Dictionary = packets[0]
		_check(packet.get("digest") != old.get("digest"), "pre-solve cache survived site install")
		var sync: Dictionary = wg.call("build_relief_tile_sync", TILE.x, TILE.y, 1)
		_check(packet.get("digest") == sync.get("digest"), "async and spawn packets differ")
		var fine: Dictionary = wg.call("request_surface_tile_v7", TILE.x, TILE.y, {
			"lod": 1, "neighbor_lods": [1, 1, 1, 1], "refine": false,
		})
		_check(fine.get("ok", false) and fine.get("collider_tris") == packet.get("collider_tris"), "v7 collider drift")
		await _check_packet(wg, streamer, packet, 1)
		var coarse: Dictionary = wg.call("build_relief_tile_sync", TILE.x, TILE.y, 2)
		await _check_packet(wg, streamer, coarse, 2)
	for probe: Vector2 in [Vector2(16.8, 15.0), Vector2(24.5, 22.5)]:
		var hit := streamer.sample_support_v5(Vector3(-324.0, probe.x, -389.0), 4.0, 2.0)
		_check(absf(hit.get("y_m", -999.0) - probe.y) < 0.55, "arch floor or roof lost")
	var mill := streamer.sample_support_v5(Vector3(-312.0, 36.0, -520.0), 8.0, 1.5)
	_check(absf(mill.get("y_m", -999.0) - 34.0) < 0.01, "locked mill support changed")
	streamer.free()
	wg.free()
	print("grade_alignment failures=", _errors.size())
	quit(0 if _errors.is_empty() else 1)


func _check_packet(wg: Node, streamer: SeedTerrainStreamer, packet: Dictionary, lod: int) -> void:
	var install := streamer.install_tile_packet_compat(packet)
	_check(install.get("ok", false), "install LOD %d" % lod)
	if not install.get("ok", false):
		return
	await physics_frame
	await physics_frame
	var mi := streamer.get_node("ProceduralTerrainChunks/TerrainChunk_-6_-19/VoxelSurfaceMesh") as MeshInstance3D
	var faces := mi.mesh.get_faces()
	var step_m := 0.5 * float(1 << lod)
	var probes := []
	for z: int in [3, 11, 17, 23, 29]:
		for x: int in [1, 7, 15, 21, 27]:
			var wx := BASE.x + (floorf(x / step_m) + 0.5) * step_m
			var wz := BASE.z + (floorf(z / step_m) + 0.5) * step_m
			probes.append({"x": wx, "z": wz, "start_y": 240.0, "max_drop_m": 300.0})
	var survey: Dictionary = wg.call("query_bearing_v7", probes)
	_check(survey.get("all_verified", false), "all probes must have authoritative bearing")
	var results: Array = survey.get("results", [])
	_check(results.size() == probes.size(), "missing bearing probes")
	for i: int in range(results.size()):
		var start := Vector3(probes[i].x, 240.0, probes[i].z)
		var end := start + 300.0 * Vector3.DOWN
		var expected := float(results[i].get("y_m", -999.0))
		var visual := -INF
		for j: int in range(0, faces.size(), 3):
			var point: Variant = Geometry3D.segment_intersects_triangle(start - BASE, end - BASE, faces[j], faces[j + 1], faces[j + 2])
			if point is Vector3:
				visual = maxf(visual, point.y)
		var ray := PhysicsRayQueryParameters3D.create(start, end, 1)
		var hit := root.world_3d.direct_space_state.intersect_ray(ray)
		var actual: Vector3 = hit.get("position", Vector3.INF)
		var habitat := streamer._v5_habitat_support_callback(start.x, -5.0, start.z)
		var label := "lod=%d xz=(%.2f, %.2f) grade=%.4f" % [lod, start.x, start.z, expected]
		_check(absf(visual - expected) < 0.001, "mesh %.4f %s" % [visual, label])
		_check(absf(actual.y - expected) < 0.01, "Jolt %.4f %s" % [actual.y, label])
		_check(absf(habitat.get("y_m", -999.0) - expected) < 0.001, "habitat %s" % label)
		if lod == 1:
			var support := streamer.sample_support_v5(start, 300.0, 1.5)
			_check(absf(support.get("y_m", -999.0) - expected) < 0.001, "walkable support %s" % label)

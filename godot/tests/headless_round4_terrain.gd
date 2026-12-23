extends SceneTree

const COVERAGE_SCRIPT = preload("res://scripts/seed_terrain_coverage.gd")
const HEIGHTMAP_SCRIPT = preload("res://scripts/seed_terrain_heightmap.gd")
const HABITAT_SCRIPT = preload("res://scripts/seed_habitat_renderer.gd")
const STREAMER_SCRIPT = preload("res://scripts/seed_terrain_streamer.gd")

var _checks: int = 0
var _failures: int = 0


class TestWorldGen extends Node:
	var _requests: Array[Dictionary] = []
	var sync_builds: int = 0

	func configure_relief_v5(_seed: int, _plan_json: String, _options: Dictionary) -> Dictionary:
		_requests.clear()
		return {"ok": true}

	func get_relief_revision_v5() -> Dictionary:
		return {"terrain_edit_revision": 0}

	func get_relief_city_solution_v5() -> Dictionary:
		return {"ok": true, "sea_caves": [{"bounds_xz": [65.0, 1.0, 66.0, 3.0]}]}

	func build_relief_tile_sync(tx: int, tz: int, lod: int) -> Dictionary:
		sync_builds += 1
		return make_tile(tx, tz, lod)

	func request_relief_tiles(requests: Array) -> int:
		_requests.append_array(requests)
		return requests.size()

	func poll_relief_tiles(limit: int) -> Array:
		var ready: Array = []
		for i: int in range(mini(limit, _requests.size())):
			var request: Dictionary = _requests.pop_front()
			ready.append(make_tile(request["tile_x"], request["tile_z"], request["lod"]))
		return ready

	static func grid_faces(cells: int, height_m: float, incline: bool = false) -> PackedVector3Array:
		var data := PackedVector3Array()
		var step: float = 32.0 / cells
		for j: int in range(cells):
			for i: int in range(cells):
				var x: float = i * step
				var z: float = j * step
				var rise: Vector2 = Vector2(0.125, 0.0625) * step if incline else Vector2.ZERO
				var a := Vector3(x, height_m + i * rise.x + j * rise.y, z)
				var b: Vector3 = a + Vector3(step, rise.x, 0.0)
				var c: Vector3 = a + Vector3(step, rise.x + rise.y, step)
				var d: Vector3 = a + Vector3(0.0, rise.y, step)
				data.append_array(PackedVector3Array([a, b, c, a, c, d]))
		return data

	static func make_tile(tx: int, tz: int, lod: int, cells: int = 1, height_m: float = 10.0) -> Dictionary:
		return {
			"ok": true,
			"tile_x": tx,
			"tile_z": tz,
			"lod": lod,
			"revision": {"terrain_edit_revision": 0},
			"digest": "%d,%d:%d:%d:%f" % [tx, tz, lod, cells, height_m],
			"positions": PackedVector3Array([Vector3(0, height_m, 0), Vector3(32, height_m, 0), Vector3(32, height_m, 32), Vector3(0, height_m, 32)]),
			"normals": PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP]),
			"uvs": PackedVector2Array([Vector2.ZERO, Vector2.RIGHT, Vector2.ONE, Vector2.DOWN]),
			"colors": PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE]),
			"indices": PackedInt32Array([0, 1, 2, 0, 2, 3]),
			"collider_tris": grid_faces(cells, height_m),
		}


class HorizonObserver extends Node3D:
	var resident: Dictionary = {}
	var enabled: bool = false
	var async_builds: int = 0
	var sync_builds: int = 0

	func configure_relief_v5(_plan: Dictionary, _gen: Node, _options: Dictionary) -> Dictionary:
		return {"ok": true}

	func enable_near_tile_residency() -> void:
		enabled = true

	func clear_near_tile_residency() -> void:
		resident.clear()

	func set_near_tile_resident(tile: Vector2i, installed: bool) -> void:
		if installed:
			resident[tile] = true
		else:
			resident.erase(tile)

	func rebuild_relief_rings_atomic(at: Vector3, radius_m: float) -> Dictionary:
		sync_builds += 1
		return {"ok": true, "camera_pos": at, "ring0_outer_m": radius_m}

	func pump_relief_rings(at: Vector3, radius_m: float) -> Dictionary:
		async_builds += 1
		return {"ok": true, "camera_pos": at, "ring0_outer_m": radius_m}

	func get_ring_stats() -> Dictionary:
		return {"ring_count": 4}


func _initialize() -> void:
	_run.call_deferred()


func _check(condition: bool, label: String) -> void:
	_checks += 1
	if not condition:
		_failures += 1
		printerr("Round 4 terrain: " + label)


func _sample_vertical(x: float, z: float) -> Dictionary:
	var query := PhysicsRayQueryParameters3D.create(Vector3(x, 80.0, z), Vector3(x, -40.0, z))
	return root.world_3d.direct_space_state.intersect_ray(query)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "test requires headless DisplayServer")
	_check(str(ProjectSettings.get_setting("physics/3d/physics_engine")) == "Jolt Physics", "test requires Jolt")
	_check_coverage()
	_check_heightmap_validator()
	await _check_streamer()
	await _check_live_wilderness()
	print("ROUND4_TERRAIN checks=%d failures=%d" % [_checks, _failures])
	quit(0 if _failures == 0 else 1)


func _check_coverage() -> void:
	var coverage = COVERAGE_SCRIPT.new()
	var triangle := PackedVector2Array([Vector2(-36, -2), Vector2(-28, -2), Vector2(-36, 6)])
	var city: Array = [{"polygon": triangle}, {"min_x": -5.0, "max_x": -1.0, "min_z": 24.0, "max_z": 28.0}]
	_check(not coverage.replace_source("city", city).is_empty(), "city polygons and skirts index their cells")
	_check(coverage.replace_source("city", city).is_empty(), "replaying the same source avoids restreaming foliage")
	_check(coverage.is_excluded(Vector3(-35, 68, 0)), "exact polygon excludes plants at every elevation")
	_check(not coverage.is_excluded(Vector3(-29, 68, 5)), "polygon AABB outside the actual footprint remains plantable")
	_check(coverage.is_excluded(Vector3(-5.4, 0, 26), 0.5), "clearance expands across footprint boundaries")
	coverage.replace_source("region", [{"a": Vector2(-31.5, -20), "b": Vector2(-31.5, 20), "radius_m": 1.0}])
	_check(coverage.is_excluded(Vector3(-32.55, -5, -1), 0.1), "road clearance crosses the negative tile boundary")
	_check(not coverage.is_excluded(Vector3(-33, -5, -10), 0.1), "road verge remains plantable")
	coverage.replace_source("city", [])
	_check(not coverage.is_excluded(Vector3(-35, 0, 0)) and coverage.is_excluded(Vector3(-31.5, 0, 1)), "clearing one source preserves other masks")


func _check_heightmap_validator() -> void:
	var faces: PackedVector3Array = TestWorldGen.grid_faces(3, 8.0, true)
	var grid = HEIGHTMAP_SCRIPT.begin(faces, 32.0)
	grid.advance(3)
	_check(not grid.failed and not grid.is_complete(), "validation proceeds in bounded steps")
	grid.advance(100)
	_check(grid.is_complete(), "a full uniformly spaced sloping surface validates")
	faces[0].y -= 2.0
	var multi = HEIGHTMAP_SCRIPT.begin(faces, 32.0)
	multi.advance(100)
	_check(multi.failed, "two elevations at one grid point stay concave")
	faces = TestWorldGen.grid_faces(3, 8.0)
	faces[0].x += 0.1
	var irregular = HEIGHTMAP_SCRIPT.begin(faces, 32.0)
	irregular.advance(100)
	_check(irregular.failed, "off-grid geometry stays concave")
	faces = TestWorldGen.grid_faces(1, 8.0)
	faces[1].y += 3.0
	var folded = HEIGHTMAP_SCRIPT.begin(faces, 32.0)
	folded.advance(100)
	_check(folded.failed, "a noncoplanar cell with a diagonal-dependent surface stays concave")


func _check_streamer() -> void:
	var stage := Node3D.new()
	root.add_child(stage)
	var gen := TestWorldGen.new()
	var horizon := HorizonObserver.new()
	var streamer: Node3D = STREAMER_SCRIPT.new()
	var habitat: Node3D = HABITAT_SCRIPT.new()
	stage.add_child(gen)
	stage.add_child(horizon)
	stage.add_child(streamer)
	stage.add_child(habitat)
	var active_worker_limit: int = 8
	var configured: Dictionary = streamer.configure_relief_v5(gen, {"test": true}, horizon, null, null, {
		"max_habitat_tiles_per_frame": 0,
		"max_inflight": active_worker_limit,
	})
	_check(bool(configured.get("ok", false)) and horizon.enabled, "streamer enables actual near tile occupancy on the horizon")

	var focus := Vector3(8, 12, 8)
	streamer.request_visual_focus(Transform3D(Basis.IDENTITY, focus), 70.0, Vector2i(1280, 720))
	var first: Dictionary = streamer.pump_visual_work(2.0)
	_check(bool(first.get("ok", false)) and gen.sync_builds == 1, "interactive focus only synchronously builds the underfoot tile")
	_check(horizon.resident.has(Vector2i.ZERO) and horizon.resident.size() == 1, "unbuilt neighbors leave far-terrain coverage in place")
	_check(streamer.get_chunk_node(0, 0).get_node("TerrainJoltBody/TerrainHeightMapShape").shape is HeightMapShape3D, "validated terrain installs a Jolt heightmap")
	await physics_frame
	await physics_frame
	var hit: Dictionary = _sample_vertical(16.0, 16.0)
	_check(is_equal_approx(_hit_y(hit), 10.0), "Jolt heightmap yields a live world-space ground hit")

	var cave: Dictionary = streamer.install_tile_packet_compat(TestWorldGen.make_tile(2, 0, 1))
	_check(bool(cave.get("ok", false)) and streamer.get_chunk_node(2, 0).get_node("TerrainJoltBody/TerrainConcaveShape").shape is ConcavePolygonShape3D, "authored cave envelope retains the concave path even for a grid packet")
	var staged: Dictionary = streamer.install_tile_packet_compat(TestWorldGen.make_tile(0, 0, 0, 32, 11.0), true)
	_check(bool(staged.get("staged", false)) and horizon.resident.has(Vector2i.ZERO), "staged replacement preserves existing visual coverage")
	await physics_frame
	_check(is_equal_approx(_hit_y(_sample_vertical(16.0, 16.0)), 10.0), "old collision stays live until the new heightmap is fully built")
	for i: int in range(120):
		streamer.pump_v6_staging_budget(focus, 2.0)
		if not streamer.is_tile_staging(0, 0):
			break
	await physics_frame
	await physics_frame
	_check(not streamer.is_tile_staging(0, 0) and is_equal_approx(_hit_y(_sample_vertical(16.0, 16.0)), 11.0), "staged heightmap becomes resident and immediately supports physics")
	var slope_tile: Dictionary = TestWorldGen.make_tile(0, 0, 0, 3, 10.0)
	slope_tile["collider_tris"] = TestWorldGen.grid_faces(3, 10.0, true)
	_check(bool(streamer.install_tile_packet_compat(slope_tile).get("ok", false)), "live Jolt accepts non-unit spacing on validated sloping grids")
	await physics_frame
	await physics_frame
	_check(absf(_hit_y(_sample_vertical(20.0, 4.0)) - 12.75) <= 0.002, "heightmap retains asymmetric XZ slopes, origin and Y scale")
	streamer.install_tile_packet_compat(TestWorldGen.make_tile(0, 0, 1))

	habitat.set_vegetation_exclusion_query(Callable(streamer, "is_vegetation_excluded"))
	streamer.set_vegetation_exclusions("city", [{"min_x": 0.0, "min_z": 0.0, "max_x": 10.0, "max_z": 9.0}])
	var habitat_packet: Dictionary = {
		"ok": true, "tile_x": 0, "tile_z": 0, "revision": 1,
		"positions": PackedVector3Array([Vector3(2, 11, 2), Vector3(17, 11, 2)]),
		"instance_ids": PackedInt64Array([1, 2]), "layers": PackedInt32Array([3, 3]),
		"species_ids": PackedStringArray(["grass", "grass"]),
	}
	habitat.apply_habitat_tile(habitat_packet, 1)
	_check(habitat.get_authoritative_instance_ids() == PackedInt64Array([2]), "the live habitat renderer only lands vegetation outside the paved footprint")

	var peak_active_work: int = 0
	for i: int in range(600):
		streamer.pump_visual_work(2.0)
		var queue: Dictionary = streamer.get_relief_streaming_stats()
		var active_work: int = int(queue["inflight_tiles"]) + int(queue["ready_to_commit"]) + int(queue["staging_tiles"])
		peak_active_work = maxi(peak_active_work, active_work)
		if not streamer.has_pending_visual_work():
			break
	var stats: Dictionary = streamer.get_relief_streaming_stats()
	_check(int(stats.get("loaded_tiles", 0)) == 317 and horizon.resident.has(Vector2i(10, 0)), "High fills all 317 tiles of the expanded 320-meter disk")
	_check(peak_active_work > 0 and peak_active_work <= active_worker_limit, "fast workers keep combined running, ready and staging work within the configured cap")
	_check(horizon.resident.size() == streamer.get_chunk_count() and horizon.async_builds > 0 and horizon.sync_builds == 0, "coverage tracks actual residents via the budgeted horizon path")
	await physics_frame
	await physics_frame
	_check(is_equal_approx(_hit_y(_sample_vertical(31.999, 2.0)), 10.0) and is_equal_approx(_hit_y(_sample_vertical(32.001, 2.0)), 10.0), "neighboring mounted Jolt grids provide continuous support at their common boundary")

	var shifted_focus := Vector3(968, 12, 8)
	var sync_builds_before_travel: int = gen.sync_builds
	_check(streamer.prepare_terrain_destination(shifted_focus) and not streamer.is_terrain_collision_ready(shifted_focus), "cold travel queues a destination without relocating focus")
	for i: int in range(60):
		streamer.pump_visual_work(2.0)
		if streamer.is_terrain_collision_ready(shifted_focus):
			break
	_check(streamer.is_terrain_collision_ready(shifted_focus) and horizon.resident.has(Vector2i.ZERO), "prefetch activates exact destination collision while keeping the current tile live")
	streamer.request_visual_focus(Transform3D(Basis.IDENTITY, shifted_focus), 70.0, Vector2i(1280, 720))
	for i: int in range(600):
		streamer.pump_visual_work(2.0)
		if not streamer.has_pending_visual_work():
			break
	_check(not horizon.resident.has(Vector2i.ZERO) and horizon.resident.has(Vector2i(30, 0)), "evicting old terrain restores horizon coverage and publishes the new focus")
	_check(gen.sync_builds == sync_builds_before_travel, "arriving at a prefetched destination avoids a synchronous Rust mesh build")
	_check(int(streamer.get_relief_streaming_stats().get("underfoot_missing_count", -1)) == 0, "streamed focus never reports missing underfoot collision")
	var abandoned_destination := shifted_focus + Vector3(960.0, 0.0, 0.0)
	var latest_destination := shifted_focus + Vector3(0.0, 0.0, 960.0)
	streamer.prepare_terrain_destination(abandoned_destination)
	streamer.pump_visual_work(2.0)
	_check(int(streamer.get_relief_streaming_stats()["inflight_tiles"]) > 0, "the worker dispatched the first destination before the next selection")
	streamer.prepare_terrain_destination(latest_destination)
	for i: int in range(60):
		streamer.pump_visual_work(2.0)
		if streamer.is_terrain_collision_ready(latest_destination):
			break
	_check(streamer.is_terrain_collision_ready(latest_destination) and not horizon.resident.has(Vector2i(60, 0)), "superseded out-of-range worker packets skip installation and the pinned destination still commits")
	streamer.clear_terrain()
	_check(horizon.resident.is_empty() and not streamer.is_vegetation_excluded(Vector3(2, 11, 2)), "teardown clears coverage and source reservations")
	stage.free()


func _hit_y(hit: Dictionary) -> float:
	return (hit.get("position", Vector3.INF) as Vector3).y


func _check_live_wilderness() -> void:
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "production Rust terrain generator is loaded")
	if not ClassDB.class_exists(&"SeedWorldGenNode"):
		return
	var stage := Node3D.new()
	root.add_child(stage)
	var wg: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
	var streamer: Node3D = STREAMER_SCRIPT.new()
	stage.add_child(wg)
	stage.add_child(streamer)
	var setup: Dictionary = streamer.configure_relief_v5(wg, {}, null, null, null, {
		"seed": 314159, "quality_tier": "High", "lod3_radius": 3,
		"max_habitat_tiles_per_frame": 0,
	})
	_check(bool(setup.get("ok", false)), "production terrain configures with the shipped capital relief plan")
	var focus := Vector3(-1659.75, 32.0, -590.25)
	streamer.request_visual_focus(Transform3D(Basis.IDENTITY, focus), 70.0, Vector2i(1280, 720))
	var first: Dictionary = streamer.pump_visual_work(2.0)
	var peak_stream_ms: float = 0.0
	for i: int in range(450):
		var sample: Dictionary = streamer.pump_visual_work(2.0)
		peak_stream_ms = maxf(peak_stream_ms, float(sample.get("elapsed_ms", 0.0)))
		if not streamer.has_pending_visual_work():
			break
		await process_frame
	await physics_frame
	await physics_frame
	var support: Dictionary = streamer.sample_support_v5(Vector3(focus.x, 70.0, focus.z), 100.0, 1.0)
	var hit_y: float = _hit_y(_sample_vertical(focus.x, focus.z))
	var stats: Dictionary = streamer.get_relief_streaming_stats()
	_check(bool(support.get("found", false)) and absf(hit_y - float(support.get("y_m", 0.0))) <= 1.05, "Caravan Crossing's real Rust terrain affords matching Jolt support")
	_check(int(stats.get("loaded_tiles", 0)) == 29 and int(stats.get("underfoot_missing_count", 1)) == 0, "the real wilderness disc loads all worker tiles and keeps underfoot collision")
	print("Round 4 Caravan Crossing tiles=%d cold_collision_ms=%.2f subsequent_peak_ms=%.2f colliders=%s" % [int(stats.get("loaded_tiles", 0)), float(first.get("elapsed_ms", 0.0)), peak_stream_ms, str(stats.get("collider_counts", {}))])
	var walks_sync_builds: int = int(stats.get("sync_builds", 0))
	for distance_m: int in [13, 33, 51, 66]:
		var step: Vector3 = focus + Vector3(distance_m, 0.0, 0.0)
		streamer.request_visual_focus(Transform3D(Basis.IDENTITY, step), 70.0, Vector2i(1280, 720))
		streamer.pump_visual_work(2.0)
		await process_frame
	var walked: Dictionary = streamer.get_relief_streaming_stats()
	_check(int(walked.get("sync_builds", 0)) == walks_sync_builds and int(walked.get("underfoot_missing_count", 1)) == 0, "walking across two actual wilderness tile edges triggers zero synchronous mesh builds")
	var cold_destination := Vector3(-1900.25, 32.0, -590.25)
	_check(streamer.prepare_terrain_destination(cold_destination), "live Rust queues a new cold destination")
	for i: int in range(450):
		streamer.pump_visual_work(2.0)
		if streamer.is_terrain_collision_ready(cold_destination):
			break
		await process_frame
	_check(streamer.is_terrain_collision_ready(cold_destination), "live prefetch reaches Jolt readiness without blocking on generation")
	streamer.request_visual_focus(Transform3D(Basis.IDENTITY, cold_destination), 70.0, Vector2i(1280, 720))
	streamer.pump_visual_work(2.0)
	_check(int(streamer.get_relief_streaming_stats().get("sync_builds", 0)) == walks_sync_builds, "moving to the prefetched real terrain needs no blocking collision generation")
	stage.free()

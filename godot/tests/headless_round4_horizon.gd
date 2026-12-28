extends SceneTree

const TOWN := Vector3(-1660.0, 44.0, -590.0)
var failed := false


func check(ok: bool, message: String) -> void:
	if not ok:
		failed = true
		printerr("FAIL ", message)


func _initialize() -> void:
	run.call_deferred()


func check_geometry(h: Horizon) -> void:
	# Test the actual triangle buffers on both sides of the snapped shells.
	# Probe to the west, away from the intentionally empty capital footprint.
	var probes: Array[Vector2] = []
	for d: float in [1.0, 95.0, 192.0, 321.0, 384.0, 601.0, 639.0, 652.0, 1490.0, 1593.0, 1610.0, 1637.0, 1680.0, 4200.0]:
		probes.append(Vector2(TOWN.x - d - 0.31, TOWN.z + 0.27))
	var distinct_peaks := 0
	var smooth_slopes := 0
	var quadrants := {}
	var visible_crowns := 0
	for ring: Node3D in h.get_horizon_root().get_children():
		var terrain: MeshInstance3D = ring.get_node("TerrainSkirtMesh")
		check(terrain.get_meta("near_tile_size_m") == 32.0 and terrain.get_meta("near_tile_origin") == [0, 0], "snapshot world tile coordinates")
		check(terrain.get_meta("near_resident_tiles") == [[-51, -19]], "snapshot tile after eviction")
		var arrays := terrain.mesh.surface_get_arrays(0)
		var v: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
		var n: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL]
		var idx: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]
		var sector_peaks := {}
		for k: int in range(0, idx.size(), 3):
			var a := v[idx[k]] + ring.position
			var b := v[idx[k + 1]] + ring.position
			var c := v[idx[k + 2]] + ring.position
			if a.y > 280.0:
				sector_peaks[floori(atan2(a.z - TOWN.z, a.x - TOWN.x) * 30.0)] = true
			if a.y > 12.0 and n[idx[k]].dot(n[idx[k + 1]]) < 0.999:
				smooth_slopes += 1
			if probes.is_empty() or minf(a.z, minf(b.z, c.z)) > probes[0].y or maxf(a.z, maxf(b.z, c.z)) < probes[0].y:
				continue
			var pa := Vector2(a.x, a.z)
			var pb := Vector2(b.x, b.z)
			var pc := Vector2(c.x, c.z)
			if absf((pb - pa).cross(pc - pa)) < 0.01:
				continue
			for j: int in range(probes.size() - 1, -1, -1):
				if Geometry2D.point_is_inside_triangle(probes[j], pa, pb, pc):
					probes.remove_at(j)
		distinct_peaks += sector_peaks.size()
		var forest: MultiMeshInstance3D = ring.get_node_or_null("ForestBeltCanopyClusters")
		if forest == null:
			continue
		var mm := forest.multimesh
		# Dummy RenderingServer does not preserve per-instance transform reads.
		# Inspect the source array handed to set_instance_transform instead.
		var transforms: Array[Transform3D] = h._rings[ring.get_meta("horizon_ring_index")].forest_instances.transforms
		check(mm.instance_count == transforms.size(), "MultiMesh instance count matches uploaded canopy")
		check(forest.get_meta("instance_transforms") == transforms and forest.get_meta("instance_colors").size() == transforms.size(), "headless canopy capture sidecars")
		for transform: Transform3D in transforms:
			var point := transform.origin + ring.position
			var offset := Vector2(point.x - TOWN.x, point.z - TOWN.z)
			quadrants[offset.sign()] = true
			check(not h._canopy_excluded(Vector2(point.x, point.z)), "forest avoids sites and roads")
			visible_crowns += 1
	check(probes.is_empty(), "uncovered mesh probes " + str(probes))
	check(smooth_slopes > 10000 and distinct_peaks > 10, "continuous normals and broad alpine profile")
	check(visible_crowns > 30 and quadrants.size() >= 3, "forest surrounds town")
	h.set_vegetation_exclusion_query(func(_p: Vector3, _margin: float) -> bool: return true)
	h.invalidate_vegetation_coverage()
	h._process(0.0)
	for ring: Node3D in h.get_horizon_root().get_children():
		var forest: MultiMeshInstance3D = ring.get_node_or_null("ForestBeltCanopyClusters")
		if forest != null:
			check(forest.multimesh.visible_instance_count == 0, "runtime vegetation exclusions")
			check(forest.get_meta("instance_transforms").is_empty(), "excluded crowns removed from capture")
	h.clear_near_tile_residency()
	for ring: Node3D in h.get_horizon_root().get_children():
		check(ring.get_node("TerrainSkirtMesh").get_meta("near_resident_tiles").is_empty(), "snapshot follows live tile reset")


func check_focus_relocation(gen: Node) -> void:
	# Exercise the public main-loop entry points with an isolated real streamer.
	# No desktop scene, HUD, props or player setup is required for this path.
	var main := SeedWorldMain.new()
	var streamer := SeedTerrainStreamer.new()
	var h := Horizon.new()
	root.add_child(streamer)
	root.add_child(h)
	main._terrain_streamer = streamer
	main._v5_relief_active = true
	var setup := streamer.configure_relief_v5(gen, {}, h, null, null, {
		"seed": 202604, "quality_tier": "High", "budgeted_horizon": true,
	})
	check(setup.get("ok", false), "High focus path configures")
	var focus := TOWN
	for pass_index: int in 2:
		var t0 := Time.get_ticks_msec()
		var frames := 0
		var peak_steady_ms := 0.0
		var costs := PackedFloat32Array()
		var peak_work := {}
		var watchdog_ms := 30000
		var focus_xform := Transform3D(Basis.IDENTITY, focus)
		while Time.get_ticks_msec() - t0 < watchdog_ms:
			main.request_visual_focus(focus_xform, 70.0, Vector2i(1280, 720))
			var result := main.pump_visual_work(2.0)
			frames += 1
			if frames > 1:
				var cost := float(result.get("elapsed_ms", 0.0))
				costs.append(cost)
				if cost > peak_steady_ms:
					peak_steady_ms = cost
					peak_work = {"frame": frames, "horizon_swapped": result.get("horizon_rebuilt"),
						"base_commits": result.get("base_committed"), "staged": result.get("staging_finalized")}
			if pass_index == 1 and h.has_pending_ring_job():
				check(h.get_horizon_root().get_child_count() == 3, "old rings remain until swap")
			if not main.has_pending_visual_work():
				break
			await process_frame
		var stats := h.get_ring_stats()
		costs.sort()
		print("High focus=", focus, " tiles=", stats.near_tiles, " swaps=", stats.swap_count,
			" pumps=", frames, " p95_after_first_ms=", costs[floori(0.95 * costs.size())] if not costs.is_empty() else -1,
			" peak_after_first_ms=", peak_steady_ms, " peak_work=", peak_work, " elapsed_ms=", Time.get_ticks_msec() - t0)
		check(not main.has_pending_visual_work(), "repeated focus settles")
		check(stats.swap_count == pass_index + 1 and stats.rust_rings_used.size() == 3, "exactly one native swap per relocation")
		check(h._last_camera_pos.distance_to(focus) < 0.01, "published camera matches requested focus")
		check(stats.near_tiles >= 317 and h._near_tiles.has(streamer.world_to_chunk(focus)), "High native tile cover")
		if pass_index == 1:
			check(not h._near_tiles.has(streamer.world_to_chunk(TOWN)), "old town evicted")
		focus += Vector3(-748.0, 0.0, -270.0)
	main._terrain_streamer = null
	streamer.clear_terrain()
	if streamer.get_parent() != null:
		streamer.get_parent().remove_child(streamer)
	streamer.free()
	h.detach_from_world()
	if h.get_parent() != null:
		h.get_parent().remove_child(h)
	h.free()
	main.cleanup()
	main.free()


func run() -> void:
	var h := Horizon.new()
	root.add_child(h)
	var raw := FileAccess.get_file_as_string("res://data/capital_relief_v05.json")
	var gen := ClassDB.instantiate(&"SeedWorldGenNode") as Node
	root.add_child(gen)
	var gen_config: Dictionary = gen.call("configure_relief_v5", 202604, raw, {"worker_threads": 1})
	check(gen_config.get("ok", false), "native field")
	var config := h.configure_relief_v5(JSON.parse_string(raw), gen, {"plan_json": raw})
	check(config.ok and config.rust_horizon_available, "native shader and Rust generator")
	h.enable_near_tile_residency()
	for dir: Vector3 in [Vector3(1, 2, 3), Vector3(-3, 0.2, -4)]:
		var synced := h.sync_from_lighting_frame({"sun": {"direction": dir}}, false)
		check(not synced.horizon_aerial_fog_enabled, "native fog ownership")
		h.sync_atmosphere(1.0, Vector3.UP, Color.WHITE, Color.WHITE)
		check(h.get_effective_sun_direction().is_equal_approx(dir.normalized()), "frame direction")
		for mat: ShaderMaterial in [h.get_aerial_material(), h.get_forest_belt_material()]:
			var code: String = mat.shader.code
			check(mat.shader.get_shader_uniform_list().size() > 0 or mat == h.get_forest_belt_material(), "compiled shader")
			check(mat.get_shader_parameter("aerial_sun_dir") == null, "no local sun override")
			check(not code.contains("fog_disabled") and not code.contains("seed_eval_aerial_fog_output"), "native environment fog not disabled or double-baked")
			if mat == h.get_aerial_material():
				var aerial_strength: Variant = mat.get_shader_parameter("weather_aerial_strength")
				check(aerial_strength != null and float(aerial_strength) <= 0.001, "default clear frame keeps weather_aerial_strength disabled for single-pass native fog")
				if code.contains("FOG ="):
					check(code.contains("if (weather_aerial_strength > 0.001)"), "aerial FOG write strictly gated behind weather_aerial_strength")
			else:
				check(not code.contains("FOG ="), "forest belt stays native environment fog only")

	var near_tile := Vector2i(floori(TOWN.x / 32.0), floori(TOWN.z / 32.0))
	h.set_near_tile_resident(near_tile, true)
	h.set_near_tile_resident(near_tile + Vector2i.RIGHT, true)
	h.flush_near_tile_residency()
	h.flush_near_tile_residency()
	check(h.get_ring_stats().near_upload_count == 1, "one upload per changed batch")
	var cell := near_tile - h._near_origin
	check(h._near_pixels.get_pixelv(cell).r == 1.0, "negative world tile masked")
	h.set_near_tile_resident(near_tile, false)
	h.flush_near_tile_residency()
	check(h._near_pixels.get_pixelv(cell).r == 0.0 and h._near_pixels.get_pixelv(cell + Vector2i.RIGHT).r == 1.0, "eviction restores only its own tile")

	var started := Time.get_ticks_msec()
	var res := h.pump_relief_rings(TOWN, 384.0)
	check(res.get("pending", false), "deferred first build")
	var max_pump_usec := 0
	while res.get("pending", false) and Time.get_ticks_msec() - started < 90000:
		await process_frame
		var tick := Time.get_ticks_usec()
		res = h.pump_relief_rings(TOWN, 384.0)
		max_pump_usec = maxi(max_pump_usec, Time.get_ticks_usec() - tick)
		check(h.get_horizon_root().get_child_count() in [0, 3], "all rings published together")
	var stats := h.get_ring_stats()
	print("Round4 horizon tris=", stats.total_triangles, " crowns=", stats.forest_belt.total_cluster_instances,
		" peak_pump_us=", max_pump_usec, " elapsed_ms=", Time.get_ticks_msec() - started)
	check(res.get("ok", false) and not h.has_pending_ring_job(), "completed background build")
	check(stats.rust_rings_used.size() == 3 and stats.total_triangles <= 120000, "native rings within budget")
	check(stats.forest_belt.total_cluster_instances > 0, "woodland silhouettes")
	check(h.verify_ring_coverage(TOWN, [1, 100, 192, 320, 384, 500, 635, 650, 1200, 1590, 1610, 3000, 4200]).ok, "near and far coverage")
	check_geometry(h)
	var second := TOWN + Vector3(144.0, 0, 0)
	h.pump_relief_rings(second, 384.0)
	for i: int in 120:
		await process_frame
		h.pump_relief_rings(second, 384.0)
		if h._native_generation > 0:
			break
	var generation := h._native_generation
	check(generation > 0, "second native request started")
	check(gen.call("request_relief_horizon", 1, TOWN, {}) == 0, "one native computation at a time")
	check(h.get_horizon_root().get_child_count() == 3, "previous world remains visible")
	h.detach_from_world()
	check(not h.has_pending_ring_job(), "teardown wakes GDScript packet waiter")
	var stale: Dictionary = gen.call("poll_relief_horizon", generation)
	check(not stale.get("ok", false) and not stale.get("pending", false), "cancelled generation cannot publish")
	if h.get_parent() != null:
		h.get_parent().remove_child(h)
	h.free()
	await check_focus_relocation(gen)
	if gen.get_parent() != null:
		gen.get_parent().remove_child(gen)
	gen.free()
	await process_frame
	await process_frame
	var orphan_count: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	check(orphan_count == 0, "zero orphan node leaks (got %d)" % orphan_count)
	if not failed:
		print("PASS headless_round4_horizon")
	quit(1 if failed else 0)

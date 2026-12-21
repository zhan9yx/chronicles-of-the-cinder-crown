extends SceneTree

## Headless Acceptance Test for WP-V02-A:
## Multi-Noise Spline Terrain Engine + Seamless City Grading + 4-Ring Continuous Far Horizon.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v02_terrain_horizon.gd
##
## Verifies:
## 1. Unified 5-channel Multi-Noise Spline determinism, seed divergence, Rust/GDScript parity,
##    and full 8-biome coverage (`coastal_bay`, `wildflower_meadow`, `whispering_forest`,
##    `terracotta_canyon`, `highland_steppe`, `basalt_gorge`, `alpine_snowpeak`, `marsh_fen`).
## 2. Finer 1.0m near chunks transitioning cleanly to 2.0m mid chunks, 3D stratified cliff
##    overhangs, contiguous Ring 0 streaming (zero floating disconnected chunks), real Jolt
##    raycast parity, and live crater edit + JSON persistence.
## 3. Wired `city_grading` + `terrain_blend` smooth capital-to-wilds grading:
##    0 deck poke-through AND `max_step_jump <= 1.5m` along graded aprons around all 6 tiers.
## 4. 4-Ring Continuous Far Horizon (`horizon.gd`):
##    - `attach_to_world(world_root, seed_value, capital_rects)` standalone & auto-mounted via streamer
##    - Seamless height continuity across all 4 ring boundaries (256m / 640m / 1600m)
##    - Zero void cutoff at 500m, 1200m, 2500m, and 4000m across all 8 compass bearings
##    - Continuous bay/sea horizon water sheet & zero horizon physics activation
## 5. Complete teardown with 0 orphan nodes and 0 active Jolt physics leaks.

const SEED_ALPHA: int = 202604
const SEED_BETA: int = 777888

const POS_HYDRO_MILL: Vector3 = Vector3(-312.0, 34.0, -520.0)
const POS_HARBOR_QUAY: Vector3 = Vector3(-210.0, 2.0, -184.0)
const POS_CITADEL_CROWN: Vector3 = Vector3(344.0, 136.0, -1072.0)
const POS_WILDS_CAMP: Vector3 = Vector3(-740.0, 34.0, -620.0)
const POS_OUTER_FRONTIER: Vector3 = Vector3(-920.0, 0.0, -920.0)

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _streamer: SeedTerrainStreamer = null
var _max_apron_jump_m: float = 0.0
var _max_ring_seam_err_m: float = 0.0
var _avg_chunk_ms: float = 0.0
var _horizon_total_tris: int = 0
var _horizon_water_tris: int = 0
var _overhang_total: int = 0


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_multi_noise_and_8_biomes()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_capital_grading_and_smooth_aprons()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_four_ring_horizon_continuity_and_zero_void()
			_phase = 3
			_wait_frames = 2
		3:
			_phase_3_lod_physics_overhangs_and_teardown()
			_phase = 4
			_finish()
	return false


func _finish() -> void:
	if _failures.is_empty():
		print(
			"PASS headless_v02_terrain_horizon checks=%d max_apron_jump=%.3fm max_ring_seam=%.4fm avg_chunk_ms=%.3f horizon_tris=%d water_tris=%d overhangs=%d"
			% [
				_checks,
				_max_apron_jump_m,
				_max_ring_seam_err_m,
				_avg_chunk_ms,
				_horizon_total_tris,
				_horizon_water_tris,
				_overhang_total,
			]
		)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_v02_terrain_horizon: " + f)
		quit(1)


func _raycast_ground(world_xz: Vector2) -> Dictionary:
	var space: PhysicsDirectSpaceState3D = root.world_3d.direct_space_state
	var from_pt: Vector3 = Vector3(world_xz.x, 340.0, world_xz.y)
	var to_pt: Vector3 = Vector3(world_xz.x, -80.0, world_xz.y)
	var query: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(from_pt, to_pt)
	query.collide_with_bodies = true
	query.collide_with_areas = false
	return space.intersect_ray(query)


func _verify_zero_capital_poke_through(streamer: SeedTerrainStreamer, masks: Array[Dictionary]) -> Dictionary:
	var checked: int = 0
	var pokes: int = 0
	var max_excess: float = 0.0
	var chunks_root: Node = streamer.get_node_or_null("ProceduralTerrainChunks")
	if chunks_root == null:
		return {"checked": 0, "pokes": 0, "max_excess": 0.0}

	for child: Node in chunks_root.get_children():
		if not (child is Node3D):
			continue
		var cnode: Node3D = child as Node3D
		var origin: Vector3 = cnode.position
		var mi: MeshInstance3D = cnode.get_node_or_null("VoxelSurfaceMesh") as MeshInstance3D
		if mi == null or mi.mesh == null or mi.mesh.get_surface_count() == 0:
			continue
		var arrays: Array = mi.mesh.surface_get_arrays(0)
		var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array
		for i: int in range(verts.size()):
			var v: Vector3 = origin + verts[i]
			checked += 1
			for m: Dictionary in masks:
				if (
					v.x >= float(m["min_x"]) + 0.01
					and v.x <= float(m["max_x"]) - 0.01
					and v.z >= float(m["min_z"]) + 0.01
					and v.z <= float(m["max_z"]) - 0.01
				):
					var mask_y: float = float(m["y"])
					if v.y > mask_y + 0.001:
						pokes += 1
						max_excess = maxf(max_excess, v.y - mask_y)
	return {"checked": checked, "pokes": pokes, "max_excess": max_excess}


func _phase_0_multi_noise_and_8_biomes() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "GDExtension SeedWorldGenNode class is loaded")

	_streamer = SeedTerrainStreamer.new()
	_streamer.name = "SeedTerrainStreamer"
	root.add_child(_streamer)

	var init_res: Dictionary = _streamer.init_terrain(SEED_ALPHA, [], "High")
	_check(bool(init_res.get("ok", false)), "SeedTerrainStreamer.init_terrain succeeded")
	_check(bool(init_res.get("rust_world_gen_active", false)), "Rust SeedWorldGenNode unified path active")
	_check(bool(init_res.get("horizon_attached", false)), "4-ring continuous Horizon auto-mounted during init_terrain")
	_check(int(init_res.get("horizon_ring_count", 0)) == 3, "Horizon mounted all 3 far LOD rings (Ring 1..3 + Ring 0 = 4 rings)")
	_check(int(init_res.get("chunk_count", 0)) >= 25, "Contiguous initial Ring 0 chunk disk populated (got %d)" % int(init_res.get("chunk_count", 0)))

	# Verify exact Rust vs GDScript fallback multi-noise parity
	var parity_pts: Array[Vector2] = [
		Vector2(-740.0, -620.0),
		Vector2(-920.0, -920.0),
		Vector2(350.0, -1650.0),
		Vector2(-920.0, -190.0),
		Vector2(1420.0, -1840.0),
		Vector2(0.0, 480.0),
	]
	var max_parity_err: float = 0.0
	var parity_biomes_ok: bool = true
	for pt: Vector2 in parity_pts:
		var rust_pt: Dictionary = _streamer._world_gen_node.call("sample_terrain_point", SEED_ALPHA, pt.x, pt.y) as Dictionary
		var fb_pt: Dictionary = _streamer._evaluate_procedural_terrain_fallback(pt.x, pt.y)
		max_parity_err = maxf(max_parity_err, absf(float(rust_pt["height_m"]) - float(fb_pt["height_m"])))
		if int(rust_pt["biome_id"]) != int(fb_pt["biome_code"]):
			parity_biomes_ok = false
	_check(max_parity_err < 0.02 and parity_biomes_ok, "Rust & GDScript 5-channel multi-noise math match (max_err=%.5f)" % max_parity_err)

	# Verify all 8 biomes + 5 multi-noise channels + alpine snowpeaks + seed divergence
	var found_biomes: Dictionary = {}
	var min_c: float = INF
	var max_c: float = -INF
	var min_e: float = INF
	var max_e: float = -INF
	var min_pv: float = INF
	var max_pv: float = -INF
	var blended_samples: int = 0
	var seed_diff_count: int = 0

	for gx: int in range(-3600, 3601, 240):
		for gz: int in range(-3600, 1601, 240):
			var p_alpha: Dictionary = _streamer._world_gen_node.call("sample_terrain_point", SEED_ALPHA, float(gx), float(gz)) as Dictionary
			var p_beta: Dictionary = _streamer._world_gen_node.call("sample_terrain_point", SEED_BETA, float(gx), float(gz)) as Dictionary
			var bid: String = str(p_alpha.get("biome_name", ""))
			var bcn: String = str(p_alpha.get("biome_name_cn", ""))
			if not bid.is_empty() and not bcn.is_empty():
				found_biomes[bid] = bcn
			min_c = minf(min_c, float(p_alpha.get("continentalness", 0.0)))
			max_c = maxf(max_c, float(p_alpha.get("continentalness", 0.0)))
			min_e = minf(min_e, float(p_alpha.get("erosion", 0.0)))
			max_e = maxf(max_e, float(p_alpha.get("erosion", 0.0)))
			min_pv = minf(min_pv, float(p_alpha.get("peaks_and_valleys", 0.0)))
			max_pv = maxf(max_pv, float(p_alpha.get("peaks_and_valleys", 0.0)))
			var sw: float = float(p_alpha.get("secondary_weight", 0.0))
			if sw > 0.05 and sw <= 0.5001:
				blended_samples += 1
			if absf(float(p_alpha["height_m"]) - float(p_beta["height_m"])) > 1.0:
				seed_diff_count += 1

	var required_biomes: Array[String] = [
		"coastal_bay",
		"wildflower_meadow",
		"whispering_forest",
		"terracotta_canyon",
		"highland_steppe",
		"basalt_gorge",
		"alpine_snowpeak",
		"marsh_fen",
	]
	for req: String in required_biomes:
		_check(found_biomes.has(req), "World generates required multi-noise biome '%s' (found=%s)" % [req, str(found_biomes.keys())])

	_check(min_c < -0.35 and max_c > 0.65, "Continentalness channel spans ocean to alpine (%.2f .. %.2f)" % [min_c, max_c])
	_check(min_e < -0.45 and max_e > 0.45, "Erosion channel spans crags to flat basins (%.2f .. %.2f)" % [min_e, max_e])
	_check(min_pv < -0.60 and max_pv > 0.60, "Peaks & Valleys channel spans gorges to peaks (%.2f .. %.2f)" % [min_pv, max_pv])
	_check(blended_samples >= 50, "Smooth multi-biome transitions active across biome boundaries (blended=%d)" % blended_samples)
	_check(seed_diff_count >= 400, "Different world seeds diverge significantly (diff=%d)" % seed_diff_count)


func _phase_1_capital_grading_and_smooth_aprons() -> void:
	var masks: Array[Dictionary] = _streamer.get_capital_masks()
	_check(masks.size() >= 20, "Capital masks loaded from capital_site_plan.json (got %d)" % masks.size())

	# Stream across hydro_mill, harbor_quay, and citadel_crown: verify 0 deck poke-through
	# and verify ZERO floating disconnected chunks (every chunk is inside contiguous disk!)
	for pos: Vector3 in [POS_HYDRO_MILL, POS_HARBOR_QUAY, POS_CITADEL_CROWN]:
		var u_res: Dictionary = _streamer.update_around(pos, "High")
		_check(bool(u_res.get("ok", false)), "update_around %s succeeded" % str(pos))
		_check(int(u_res.get("near_1m_chunk_count", 0)) >= 9, "Near 1.0m LOD0 chunks active around %s (got %d)" % [str(pos), int(u_res.get("near_1m_chunk_count", 0))])
		_check(int(u_res.get("mid_2m_chunk_count", 0)) >= 40, "Mid 2.0m LOD1 chunks active around %s (got %d)" % [str(pos), int(u_res.get("mid_2m_chunk_count", 0))])

		var poke: Dictionary = _verify_zero_capital_poke_through(_streamer, masks)
		_check(int(poke["checked"]) > 10000 and int(poke["pokes"]) == 0, "Zero deck poke-through at %s (checked=%d pokes=%d max=%.3f)" % [str(pos), int(poke["checked"]), int(poke["pokes"]), float(poke["max_excess"])])

		# Assert strict contiguity of streamed Ring 0 chunks (no floating disconnected islands)
		var center_c: Vector2i = _streamer.world_to_chunk(pos)
		var max_allowed_r_sq: int = 9 * 9 + 1
		var floating_chunks: int = 0
		for key_v: Variant in _streamer._chunks.keys():
			var rec: Dictionary = _streamer._chunks[str(key_v)] as Dictionary
			var dcx: int = int(rec["cx"]) - center_c.x
			var dcz: int = int(rec["cz"]) - center_c.y
			if dcx * dcx + dcz * dcz > max_allowed_r_sq:
				floating_chunks += 1
		_check(floating_chunks == 0, "Zero floating disconnected Ring 0 chunks around %s (got %d)" % [str(pos), floating_chunks])

	# Verify smooth capital-to-wilds grading: max_step_jump <= 1.5m along graded aprons
	var apron_transects: Array[Dictionary] = [
		{"name": "west_forge_to_wilds", "a": Vector2(-704.0, -680.0), "b": Vector2(-920.0, -680.0)},
		{"name": "hydro_mill_to_wilds", "a": Vector2(-434.0, -520.0), "b": Vector2(-720.0, -520.0)},
		{"name": "east_market_to_coast", "a": Vector2(784.0, -400.0), "b": Vector2(1040.0, -400.0)},
		{"name": "east_guild_to_hills", "a": Vector2(784.0, -650.0), "b": Vector2(1040.0, -650.0)},
		{"name": "acropolis_to_alpine", "a": Vector2(350.0, -1364.0), "b": Vector2(350.0, -1524.0)},
		{"name": "east_keep_to_ridge", "a": Vector2(664.0, -1180.0), "b": Vector2(920.0, -1180.0)},
		{"name": "harbor_to_open_bay", "a": Vector2(0.0, 64.0), "b": Vector2(0.0, 340.0)},
	]
	var saw_urban_blend: bool = false
	var saw_road_blend: bool = false
	for tr: Dictionary in apron_transects:
		var pa: Vector2 = tr["a"] as Vector2
		var pb: Vector2 = tr["b"] as Vector2
		var steps: int = maxi(1, int(round(pa.distance_to(pb))))
		var prev_h: float = NAN
		var max_jump: float = 0.0
		for i: int in range(steps + 1):
			var alpha: float = float(i) / float(steps)
			var p: Vector2 = pa.lerp(pb, alpha)
			var info: Dictionary = _streamer._world_gen_node.call("sample_graded_point", SEED_ALPHA, p.x, p.y, 1.0, []) as Dictionary
			var h: float = float(info["height_m"])
			if float(info.get("terrace_blend", 0.0)) > 0.15:
				saw_urban_blend = true
			if not is_nan(prev_h):
				max_jump = maxf(max_jump, absf(h - prev_h))
			prev_h = h
		_max_apron_jump_m = maxf(_max_apron_jump_m, max_jump)
		_check(max_jump <= 1.5, "Graded apron '%s' max_step_jump=%.3fm <= 1.5m" % [str(tr["name"]), max_jump])

	# Verify road-grade blending activates along ceremonial spine ramp corridor
	var ramp_probe: Dictionary = _streamer._world_gen_node.call("sample_graded_point", SEED_ALPHA, 124.0, -576.0, 1.0, []) as Dictionary
	if float(ramp_probe.get("road_blend", 0.0)) > 0.10:
		saw_road_blend = true
	_check(saw_urban_blend, "terrain_blend ashlar/masonry feathering active along capital aprons")
	_check(saw_road_blend, "city_grading spine ramp road_blend active along ceremonial spine")


func _phase_2_four_ring_horizon_continuity_and_zero_void() -> void:
	var horizon: Horizon = _streamer.get_horizon()
	_check(horizon != null and horizon.is_attached(), "SeedTerrainStreamer holds active attached 4-ring Horizon")

	# Test across multiple camera positions: hydro_mill, citadel_crown (+136m), harbor_quay, outer_frontier
	for cam_pos: Vector3 in [POS_CITADEL_CROWN, POS_HARBOR_QUAY, POS_OUTER_FRONTIER]:
		_streamer.update_around(cam_pos, "High")

		# 1. Verify ZERO void cutoff at 500m, 1200m, 2500m, and 4000m across all 8 compass bearings
		var cov: Dictionary = horizon.verify_ring_coverage(cam_pos, [500.0, 1200.0, 2500.0, 4000.0])
		_check(
			bool(cov.get("ok", false)) and int(cov.get("void_gap_count", 1)) == 0,
			"Zero void cutoff at 500/1200/2500/4000m around %s (covered=%d/%d gaps=%d)"
			% [str(cam_pos), int(cov.get("covered_probes", 0)), int(cov.get("total_probes", 0)), int(cov.get("void_gap_count", 0))]
		)
		_check(not bool(cov.get("physics_activated", true)), "Horizon coverage check activates 0 physics bodies")

		# 2. Verify seamless height continuity across all 4 ring boundaries (256m, 640m, 1600m)
		for boundary_r: float in [256.0, 640.0, 1600.0]:
			for dir_i: int in range(8):
				var ang: float = float(dir_i) * (TAU / 8.0)
				# Align probe to voxel column center so streamer & horizon evaluate exact same (x, z)
				var raw_x: float = cam_pos.x + cos(ang) * boundary_r
				var raw_z: float = cam_pos.z + sin(ang) * boundary_r
				var ex: float = (floor(raw_x / 2.0) + 0.5) * 2.0
				var ez: float = (floor(raw_z / 2.0) + 0.5) * 2.0
				var p_exact: Vector3 = Vector3(ex, 0.0, ez)
				var p_in: Vector3 = Vector3(ex - cos(ang) * 2.0, 0.0, ez - sin(ang) * 2.0)
				var s_stream: Dictionary = _streamer.sample_biome_and_height(p_exact)
				var s_hor_exact: Dictionary = horizon.sample_horizon_height(p_exact.x, p_exact.z)
				var s_hor_in: Dictionary = horizon.sample_horizon_height(p_in.x, p_in.z)

				# Exact same underlying continuous heightfield between Ring 0 streamer & Horizon
				var continuous_err: float = absf(
					float(s_stream.get("continuous_graded_height_m", s_stream["height_m"]))
					- float(s_hor_exact["height_m"])
				)
				# Quantized stepped voxel surface vs continuous horizon surface within 0.5m quantization bound
				var quantized_err: float = absf(float(s_stream["height_m"]) - float(s_hor_exact["height_m"]))
				# Smooth spatial continuity across the ring boundary
				var boundary_delta: float = absf(float(s_hor_exact["height_m"]) - float(s_hor_in["height_m"]))
				_max_ring_seam_err_m = maxf(_max_ring_seam_err_m, continuous_err)
				_check(
					continuous_err <= 0.01 and quantized_err <= 0.55 and boundary_delta <= 4.5,
					"Seamless ring boundary @%.0fm dir=%d (cont_err=%.4f quant_err=%.3f delta=%.3f)"
					% [boundary_r, dir_i, continuous_err, quantized_err, boundary_delta]
				)

	var h_stats: Dictionary = horizon.get_ring_stats()
	_horizon_total_tris = int(h_stats.get("total_triangles", 0))
	_horizon_water_tris = int(h_stats.get("water_triangles", 0))
	_check(bool(h_stats.get("rust_active", false)), "Horizon rings built via unified Rust SeedWorldGenNode")
	_check(_horizon_total_tris >= 50000, "4-ring continuous horizon generated rich distant terrain mesh (tris=%d)" % _horizon_total_tris)
	_check(_horizon_water_tris >= 500, "Continuous bay & ocean horizon water mesh extends to sea horizon (water_tris=%d)" % _horizon_water_tris)
	_check(not bool(h_stats.get("physics_activated", true)), "Horizon reports physics_activated == false")

	# 3. Also verify standalone Horizon.attach_to_world(world_root, seed_value, capital_rects) API
	var standalone_root: Node3D = Node3D.new()
	standalone_root.name = "StandaloneHorizonTestRoot"
	root.add_child(standalone_root)
	var standalone_horizon: Horizon = Horizon.new()
	standalone_root.add_child(standalone_horizon)
	var attach_res: Dictionary = standalone_horizon.attach_to_world(standalone_root, SEED_ALPHA, _streamer.get_capital_masks())
	_check(bool(attach_res.get("ok", false)) and int(attach_res.get("ring_count", 0)) == 3, "Standalone Horizon.attach_to_world succeeded with 3 far rings")
	var st_cov: Dictionary = standalone_horizon.verify_ring_coverage(Vector3(-312.0, 34.0, -520.0), [500.0, 1200.0, 2500.0])
	_check(bool(st_cov.get("ok", false)) and int(st_cov.get("void_gap_count", 1)) == 0, "Standalone Horizon covers 500m/1200m/2500m with 0 void gaps")
	standalone_horizon.detach_from_world()
	root.remove_child(standalone_root)
	standalone_root.free()

	# Move streamer to wilds_camp so Jolt bodies register before Phase 3 raycasts
	_streamer.update_around(POS_WILDS_CAMP, "Medium")


func _phase_3_lod_physics_overhangs_and_teardown() -> void:
	# 1. Verify real Jolt Physics ground raycasts match 1.0m near-ring stepped voxel terrain
	var probes: Array[Vector2] = [
		Vector2(POS_WILDS_CAMP.x + 0.5, POS_WILDS_CAMP.z + 0.5),
		Vector2(POS_WILDS_CAMP.x - 23.5, POS_WILDS_CAMP.z - 17.5),
		Vector2(POS_WILDS_CAMP.x + 19.5, POS_WILDS_CAMP.z + 29.5),
	]
	for p: Vector2 in probes:
		var expected_h: float = float(_streamer.sample_biome_and_height(Vector3(p.x, 0.0, p.y))["height_m"])
		var hit: Dictionary = _raycast_ground(p)
		_check(not hit.is_empty(), "Jolt raycast hit 1.0m near terrain at %s" % str(p))
		if not hit.is_empty():
			var hit_y: float = (hit["position"] as Vector3).y
			_check(absf(hit_y - expected_h) <= 0.15, "1.0m near Jolt hit y=%.2f matches sampled %.2f" % [hit_y, expected_h])

	# 2. Verify live crater edit + JSON save/restore round-trip on 1.0m chunk
	var before_h: float = float(_streamer.sample_biome_and_height(POS_WILDS_CAMP)["height_m"])
	var edit_res: Dictionary = _streamer.apply_terrain_edit(POS_WILDS_CAMP, 7.0, -4.5)
	var after_h: float = float(_streamer.sample_biome_and_height(POS_WILDS_CAMP)["height_m"])
	_check(bool(edit_res.get("ok", false)) and after_h <= before_h - 3.0, "Live crater edit carved 1.0m terrain (before=%.2f after=%.2f)" % [before_h, after_h])
	var saved_json: String = _streamer.serialize_edits_json()
	_check(not saved_json.is_empty(), "serialize_edits_json non-empty")

	# 3. Verify 3D stratified overhang carving activates in steep gorge / alpine cliffs
	_streamer.update_around(Vector3(-420.0, 50.0, -820.0), "High")
	var st: Dictionary = _streamer.get_stats()
	_overhang_total = int(st.get("overhang_count", 0))
	_avg_chunk_ms = float(st.get("avg_chunk_build_ms", 99.0))
	_check(_overhang_total >= 1, "3D stratified cliff overhang geometry emitted on steep gorge cliffs (overhangs=%d)" % _overhang_total)
	_check(_avg_chunk_ms < 6.0, "Godot end-to-end chunk build average stays fast (got %.3f ms/chunk)" % _avg_chunk_ms)

	# Verify F9 restore round-trip
	_streamer.init_terrain(SEED_ALPHA, [], "Low")
	_streamer.update_around(POS_WILDS_CAMP, "Low")
	var restored_ok: bool = _streamer.restore_edits_json(saved_json)
	var restored_h: float = float(_streamer.sample_biome_and_height(POS_WILDS_CAMP)["height_m"])
	_check(restored_ok and is_equal_approx(restored_h, after_h), "F9 restore_edits_json restored exact crater height (%.2f vs %.2f)" % [restored_h, after_h])

	# 4. Full clear_terrain + teardown -> verify 0 orphan nodes and 0 active Jolt physics leaks
	_streamer.clear_terrain()
	_check(_streamer.get_chunk_count() == 0, "clear_terrain unloaded all chunks")
	_check(_streamer.get_horizon() == null, "clear_terrain detached and freed 4-ring Horizon")
	root.remove_child(_streamer)
	_streamer.free()
	_streamer = null

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	_check(final_orphans == _baseline_orphans, "0 orphan node leaks after full terrain + 4-ring horizon teardown (got %d vs %d)" % [final_orphans, _baseline_orphans])
	_check(final_phys == 0, "0 active Jolt physics bodies remaining after teardown (got %d)" % final_phys)

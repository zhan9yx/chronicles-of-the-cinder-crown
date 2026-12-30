extends SceneTree

## Headless Acceptance & Stress Suite for ORCH-GAMMA-4 (RTX 4060 1080p60+):
##   1. SeedDistrictStreamerV2: frame-budgeted commit pacing (High <= 2.5 ms steady-state,
##      warmup boost on teleport), camera-facing priority ordering, rapid sprint sweep,
##      2,000m teleport, 360-deg camera spin, thrash_count == 0, ready_to_commit == 0.
##   2. SeedAssetReader & SeedAssetHydrator: immutable res:// IO stat & .import caching
##      (zero user:// staleness), shared vertex-color StandardMaterial3D dedup, VRAM LRU
##      hysteresis band under pressure (zero frame-by-frame thrashing), pin protection,
##      camera-facing async hydration prioritization, and static memory <= 3367 MB.
##   3. SeedSurfacePatchStreamer: stationary O(1) fast-path overhead, batched eviction
##      with zero redundant terrain re-clipping, 2,000m overland travel eviction, lazy
##      owner-mask histogram accuracy, and clean _exit_tree() teardown.
##   4. Strict zero leaks across repeated cycles: orphan_delta == 0, rid_delta == 0.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_gamma4_rtx4060_streaming_perf.gd

const DistrictStreamerScript = preload("res://scripts/seed_district_streamer_v2.gd")
const HydratorScript = preload("res://scripts/seed_asset_hydrator.gd")
const ReaderScript = preload("res://scripts/seed_asset_reader.gd")
const SurfacePatchScript = preload("res://scripts/seed_surface_patch_streamer.gd")
const TerrainStreamerScript = preload("res://scripts/seed_terrain_streamer.gd")

const MAX_STATIC_MEMORY_MB: float = 3367.0
const M1_ASSETS: Array[String] = [
	"c9_wpn_dawn_giltridge_longsword",
	"c2_wep_copperanvil_runic_warhammer",
	"c1_furn_oak_abacus_shop_counter",
	"c4_ca_furn_basalt_quenching_oil_trough",
]

var _checks: int = 0
var _failures: Array[String] = []


class MockWorldStream extends Node3D:
	var _active_quality_tier: String = "High"
	var _terraces_cache: Array = []
	var _districts_map: Dictionary = {}
	var _kinetic_parts: Array = []
	var _bound_streamer: Node = null

	func bind_district_streamer(streamer: Node) -> void:
		_bound_streamer = streamer

	func unbind_district_streamer(streamer: Node) -> void:
		if _bound_streamer == streamer:
			_bound_streamer = null

	func get_district_spawn(_id: String) -> Vector3:
		return Vector3(-324.0, 34.0, -468.0)


class MockPatchTerrain extends Node3D:
	const CHUNK_SIZE_M: float = 32.0
	var _chunks: Dictionary = {}
	var _mat: Material = null

	func _init() -> void:
		var sm := StandardMaterial3D.new()
		sm.roughness = 0.85
		_mat = sm

	func add_chunk(cx: int, cz: int, mesh: ArrayMesh) -> MeshInstance3D:
		var chunk_node := Node3D.new()
		chunk_node.name = "TerrainChunk_%d_%d" % [cx, cz]
		chunk_node.position = Vector3(float(cx) * CHUNK_SIZE_M, 0.0, float(cz) * CHUNK_SIZE_M)
		var mi := MeshInstance3D.new()
		mi.name = "VoxelSurfaceMesh"
		mi.mesh = mesh
		chunk_node.add_child(mi)
		add_child(chunk_node)
		_chunks[Vector2i(cx, cz)] = chunk_node
		return mi

	func get_chunk_node(cx: int, cz: int) -> Node3D:
		return _chunks.get(Vector2i(cx, cz), null) as Node3D

	func get_surface_patch_receiver(world_pos: Vector3, _expected_rev: int) -> Material:
		var cx: int = floori(world_pos.x / CHUNK_SIZE_M)
		var cz: int = floori(world_pos.z / CHUNK_SIZE_M)
		if not _chunks.has(Vector2i(cx, cz)):
			return null
		return _mat


class MockNativePatchWorker extends Node:
	var epoch: int = 1
	var terrain_rev: int = 0
	var pending_tile: Vector2i = Vector2i.ZERO
	var has_job: bool = false
	var request_count: int = 0
	var ground_y: float = 12.0

	func configure(_world_gen: Node) -> bool:
		return true

	func source_epoch() -> int:
		return epoch

	func source_terrain_revision() -> int:
		return terrain_rev

	func request_tile(tile: Vector2i, _stride: int, _tris: int, _grass: int, _gravel: int, _decal: bool) -> bool:
		if has_job:
			return false
		pending_tile = tile
		has_job = true
		request_count += 1
		return true

	func poll_tile() -> Dictionary:
		if not has_job:
			return {}
		has_job = false
		return _build_synthetic_packet(pending_tile, ground_y)

	static func _build_synthetic_packet(tile: Vector2i, y: float) -> Dictionary:
		var positions := PackedVector3Array([
			Vector3(0.0, y, 0.0), Vector3(8.0, y, 0.0), Vector3(8.0, y, 8.0), Vector3(0.0, y, 8.0),
		])
		var normals := PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP])
		var colors := PackedColorArray([Color(0.6, 0.57, 0.52, 0.1), Color(0.6, 0.57, 0.52, 0.1), Color(0.6, 0.57, 0.52, 0.1), Color(0.6, 0.57, 0.52, 0.1)])
		var c0 := PackedFloat32Array([0.8, 0.0, 0.2, 0.0, 0.8, 0.0, 0.2, 0.0, 0.8, 0.0, 0.2, 0.0, 0.8, 0.0, 0.2, 0.0])
		var c1 := PackedFloat32Array([0.0, 0.1, 0.2, 0.7, 0.0, 0.1, 0.2, 0.7, 0.0, 0.1, 0.2, 0.7, 0.0, 0.1, 0.2, 0.7])
		var c2 := PackedFloat32Array([0.0, 0.0, 1.0, 1.0, 8.0, 0.0, 1.0, 1.0, 8.0, 8.0, 1.0, 1.0, 0.0, 8.0, 1.0, 1.0])
		var uv2 := PackedVector2Array([Vector2(7.0, 10.0), Vector2(7.0, 10.0), Vector2(7.0, 10.0), Vector2(7.0, 10.0)])
		var idx := PackedInt32Array([0, 1, 2, 0, 2, 3])
		var zc := PackedInt32Array()
		zc.resize(15)
		zc.fill(0)
		zc[1] = 25600
		return {
			"ok": true,
			"tile": tile,
			"material_layout_version": 2,
			"pitch_mm": 50,
			"stride": 1,
			"positions": positions,
			"normals": normals,
			"colors": colors,
			"custom0": c0,
			"custom1": c1,
			"custom2": c2,
			"uv2": uv2,
			"indices": idx,
			"zone_counts": zc,
			"min_height_m": y,
			"max_height_m": y,
			"height_span_m": 0.0,
			"grass_instances": 0,
			"gravel_instances": 0,
			"worker_usec": 120,
		}


func _initialize() -> void:
	call_deferred("_run_all")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_gamma4_rtx4060_streaming_perf: " + msg)


func _make_unit_prism_mesh(size: Vector3) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var h: Vector3 = size * 0.5
	var v0 := Vector3(-h.x, 0.0, -h.z)
	var v1 := Vector3(h.x, 0.0, -h.z)
	var v2 := Vector3(h.x, 0.0, h.z)
	var v3 := Vector3(-h.x, 0.0, h.z)
	var top := Vector3(0.0, size.y, 0.0)
	for tri: Array in [[v0, v1, top], [v1, v2, top], [v2, v3, top], [v3, v0, top]]:
		var a: Vector3 = tri[0] as Vector3
		var b: Vector3 = tri[1] as Vector3
		var c: Vector3 = tri[2] as Vector3
		var n: Vector3 = (c - a).cross(b - a).normalized()
		st.set_normal(n)
		st.set_color(Color(0.7, 0.68, 0.64, 1.0))
		st.add_vertex(a)
		st.set_normal(n)
		st.set_color(Color(0.7, 0.68, 0.64, 1.0))
		st.add_vertex(b)
		st.set_normal(n)
		st.set_color(Color(0.7, 0.68, 0.64, 1.0))
		st.add_vertex(c)
	return st.commit()


func _make_lod_building_node(bname: String, pos: Vector3, mesh: ArrayMesh, zone_id: String, landmark_id: String = "") -> Node3D:
	var root_n := Node3D.new()
	root_n.name = bname
	root_n.position = pos
	root_n.set_meta("district_zone", zone_id)
	if not landmark_id.is_empty():
		root_n.set_meta("landmark_id", landmark_id)
		root_n.set_meta("hlod_monumental", true)
	for lod_i: int in [0, 1, 2]:
		var ln := Node3D.new()
		ln.name = "LOD%d" % lod_i
		var mi := MeshInstance3D.new()
		mi.name = "Mesh_LOD%d" % lod_i
		mi.mesh = mesh
		ln.add_child(mi)
		root_n.add_child(ln)
	var body := StaticBody3D.new()
	body.name = "Body"
	var cs := CollisionShape3D.new()
	var shp := BoxShape3D.new()
	shp.size = Vector3(6.0, 6.0, 6.0)
	cs.shape = shp
	body.add_child(cs)
	root_n.add_child(body)
	return root_n


func _make_prop_node(pname: String, pos: Vector3, mesh: ArrayMesh, zone_id: String, is_border: bool = false) -> Node3D:
	var pn := Node3D.new()
	pn.name = pname
	pn.position = pos
	pn.set_meta("district_zone", zone_id)
	if is_border:
		pn.set_meta("is_border_transition", true)
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	pn.add_child(mi)
	var body := StaticBody3D.new()
	var cs := CollisionShape3D.new()
	var shp := BoxShape3D.new()
	shp.size = Vector3(1.0, 1.5, 1.0)
	cs.shape = shp
	body.add_child(cs)
	pn.add_child(body)
	return pn


func _make_base_chunk_mesh(ground_y: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for iz: int in range(32):
		for ix: int in range(32):
			var x0: float = float(ix)
			var z0: float = float(iz)
			var p00 := Vector3(x0, ground_y, z0)
			var p10 := Vector3(x0 + 1.0, ground_y, z0)
			var p11 := Vector3(x0 + 1.0, ground_y, z0 + 1.0)
			var p01 := Vector3(x0, ground_y, z0 + 1.0)
			for p: Vector3 in [p00, p10, p11, p00, p11, p01]:
				st.set_normal(Vector3.UP)
				st.set_color(Color(0.28, 0.42, 0.24, 1.0))
				st.add_vertex(p)
	return st.commit()


func _count_lod_multi_vis(node: Node) -> int:
	var count: int = 0
	var lod0: Node3D = node.get_node_or_null("LOD0") as Node3D
	var lod1: Node3D = node.get_node_or_null("LOD1") as Node3D
	var lod2: Node3D = node.get_node_or_null("LOD2") as Node3D
	if lod0 != null and lod1 != null and lod2 != null:
		var vis_n: int = (1 if lod0.visible else 0) + (1 if lod1.visible else 0) + (1 if lod2.visible else 0)
		if vis_n > 1:
			count += 1
	for ch: Node in node.get_children():
		count += _count_lod_multi_vis(ch)
	return count


func _cleanup_abs_dir(abs_dir: String) -> void:
	if abs_dir.is_empty() or not DirAccess.dir_exists_absolute(abs_dir):
		return
	var da := DirAccess.open(abs_dir)
	if da != null:
		da.include_hidden = true
		da.list_dir_begin()
		var item: String = da.get_next()
		while not item.is_empty():
			if item != "." and item != "..":
				var full: String = abs_dir.path_join(item)
				if da.current_is_dir():
					_cleanup_abs_dir(full)
				else:
					DirAccess.remove_absolute(full)
			item = da.get_next()
		da.list_dir_end()
	DirAccess.remove_absolute(abs_dir)


func _run_all() -> void:
	_check(DisplayServer.get_name().to_lower() == "headless", "Must execute strictly headless")

	HydratorScript.clear_static_cache()
	SurfacePatchScript.clear_static_cache()
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_1_district_streamer_budget_priority_sprint_teleport_spin()
	await _test_2_reader_io_cache_and_hydrator_lru_hysteresis_and_budget()
	await _test_3_surface_patch_fast_path_batched_eviction_and_overland_travel()

	HydratorScript.clear_static_cache()
	SurfacePatchScript.clear_static_cache()
	await process_frame
	await process_frame
	await process_frame

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - baseline_orphans
	var peak_static_mb: float = float(OS.get_static_memory_peak_usage()) / float(1024 * 1024)

	_check(orphan_delta == 0, "Zero orphan node leaks after full gamma4 suite (delta=%d baseline=%d final=%d)" % [orphan_delta, baseline_orphans, final_orphans])
	_check(peak_static_mb <= MAX_STATIC_MEMORY_MB, "Peak static memory %.1f MB <= %.1f MB budget" % [peak_static_mb, MAX_STATIC_MEMORY_MB])

	if _failures.is_empty():
		print("PASS headless_gamma4_rtx4060_streaming_perf: checks=%d failures=0 orphan_delta=%d peak_static_mb=%.1f" % [
			_checks, orphan_delta, peak_static_mb
		])
		quit(0)
	else:
		printerr("FAIL headless_gamma4_rtx4060_streaming_perf: checks=%d failures=%d" % [_checks, _failures.size()])
		quit(1)


# ============================================================================
# 1. SeedDistrictStreamerV2: Budget Pacing, Camera Priority, Sprint, Teleport, Spin
# ============================================================================

func _test_1_district_streamer_budget_priority_sprint_teleport_spin() -> void:
	var stage := Node3D.new()
	stage.name = "Gamma4DistrictStage"
	root.add_child(stage)

	var ws := MockWorldStream.new()
	ws.name = "MockWorldStream"
	stage.add_child(ws)

	var lm_root := Node3D.new()
	lm_root.name = "HeroLandmarks"
	ws.add_child(lm_root)
	var bld_root := Node3D.new()
	bld_root.name = "DistrictBuildingsV1"
	ws.add_child(bld_root)
	var prop_root := Node3D.new()
	prop_root.name = "FluidAndAtomicProps"
	ws.add_child(prop_root)

	var bld_mesh: ArrayMesh = _make_unit_prism_mesh(Vector3(8.0, 10.0, 8.0))
	var prop_mesh: ArrayMesh = _make_unit_prism_mesh(Vector3(1.2, 1.8, 1.2))

	# Citadel skyline landmarks L17..L20 (Zone F)
	var citadel_nodes: Array[Node3D] = []
	for li: int in range(4):
		var lid: String = "L%d" % (17 + li)
		var lnode: Node3D = _make_lod_building_node(lid + "_CitadelSpire", Vector3(240.0 + float(li) * 45.0, 150.0, -1120.0), bld_mesh, "Zone F", lid)
		lm_root.add_child(lnode)
		citadel_nodes.append(lnode)

	# 70 non-monumental buildings spread across Zones A, B, C, D, W
	var zone_centers: Array[Array] = [
		["Zone A", Vector3(-160.0, 2.0, -180.0)],
		["Zone B", Vector3(68.0, 12.0, -440.0)],
		["Zone C", Vector3(-324.0, 34.0, -468.0)],
		["Zone D", Vector3(120.0, 44.0, -660.0)],
		["Zone W", Vector3(-780.0, 36.0, -640.0)],
	]
	for zi: int in range(zone_centers.size()):
		var zid: String = str(zone_centers[zi][0])
		var ctr: Vector3 = zone_centers[zi][1] as Vector3
		for bi: int in range(14):
			var ang: float = float(bi) * (TAU / 14.0)
			var rad: float = 45.0 + float(bi % 3) * 35.0
			var bpos: Vector3 = ctr + Vector3(cos(ang) * rad, 0.0, sin(ang) * rad)
			bld_root.add_child(_make_lod_building_node("Bld_%s_%d" % [zid.replace(" ", ""), bi], bpos, bld_mesh, zid))

	# Symmetric front (+X) vs back (-X) props around Zone B (68, 12, -440) for camera-facing priority proof
	var zone_b_ctr := Vector3(68.0, 12.0, -440.0)
	for i: int in range(30):
		var d: float = 30.0 + float(i) * 4.0
		prop_root.add_child(_make_prop_node("FrontProp_%d" % i, zone_b_ctr + Vector3(d, 0.0, float((i % 3) - 1) * 4.0), prop_mesh, "Zone B"))
		prop_root.add_child(_make_prop_node("BackProp_%d" % i, zone_b_ctr + Vector3(-d, 0.0, float((i % 3) - 1) * 4.0), prop_mesh, "Zone B"))

	# Additional 240 props across all 5 zones to stress budget slicing
	for pi: int in range(240):
		var zinfo: Array = zone_centers[pi % zone_centers.size()]
		var zid: String = str(zinfo[0])
		var ctr: Vector3 = zinfo[1] as Vector3
		var ang: float = float(pi) * 0.41
		var rad: float = 20.0 + float(pi % 12) * 12.0
		prop_root.add_child(_make_prop_node("Prop_%d" % pi, ctr + Vector3(cos(ang) * rad, 0.0, sin(ang) * rad), prop_mesh, zid, (pi % 5 == 0)))

	var streamer: SeedDistrictStreamerV2 = DistrictStreamerScript.new()
	var att: Dictionary = streamer.attach_to_world(stage, ws, null, "High")
	_check(bool(att.get("ok", false)), "SeedDistrictStreamerV2 attached to dense synthetic world")
	_check(is_equal_approx(streamer.get_commit_budget_ms(), 2.5), "High tier steady-state commit budget defaults to 2.5 ms (got %.2f)" % streamer.get_commit_budget_ms())

	# Verify quality-tier commit budgets
	streamer.set_quality_tier("Low")
	_check(is_equal_approx(streamer.get_commit_budget_ms(), 1.5), "Low tier commit budget == 1.5 ms")
	streamer.set_quality_tier("Medium")
	_check(is_equal_approx(streamer.get_commit_budget_ms(), 2.0), "Medium tier commit budget == 2.0 ms")
	streamer.set_quality_tier("Ultra")
	_check(is_equal_approx(streamer.get_commit_budget_ms(), 3.5), "Ultra tier commit budget == 3.5 ms")
	streamer.set_quality_tier("High")
	_check(is_equal_approx(streamer.get_commit_budget_ms(), 2.5), "High tier commit budget restored to 2.5 ms")

	# 1a. Teleport 2,000m away (cold void) then teleport into Zone B facing +X -> verify warmup + camera-facing priority!
	var far_void := Vector3(2000.0, 34.0, 1500.0)
	streamer.update_streaming(far_void, "High", 0.016, true, true)
	_check(streamer.get_ready_to_commit_count() == 0, "Forced teleport flush leaves ready_to_commit == 0")

	# Tight 0.10ms frame slice to force multi-frame budgeting & inspect exact commit priority order
	streamer.set_commit_budget_ms(0.10)
	var m_tp: Dictionary = streamer.update_streaming(zone_b_ctr, "High", 0.016, true, false, Vector3(1.0, 0.0, 0.0))
	_check(bool(m_tp.get("camera_facing_prioritized", false)), "Camera-facing prioritization active with explicit forward vector")
	_check(bool(m_tp.get("warmup_active", false)), "2,000m teleport engages warmup boost cleanly")
	var first_order: Array[Dictionary] = streamer.get_last_commit_order()
	_check(not first_order.is_empty(), "Teleport frame committed highest-priority slice immediately")
	if first_order.size() >= 2:
		var saw_facing_first: bool = bool(first_order[0].get("facing", false)) and int(first_order[0].get("band", 9)) == 0
		_check(saw_facing_first, "First committed item after teleport is near camera-facing (band=%d facing=%s)" % [
			int(first_order[0].get("band", -1)), str(first_order[0].get("facing", false))
		])
		var mono_ok: bool = true
		for oi: int in range(1, first_order.size()):
			if int(first_order[oi]["band"]) < int(first_order[oi - 1]["band"]):
				mono_ok = false
				break
		_check(mono_ok, "Commit slice strictly obeys priority band ordering (camera-facing near before behind-camera/distant)")

	# Drain remaining ready_to_commit queue while stationary (verifies zero deadlock even at 0.10ms budget!)
	var drain_frames: int = 0
	while streamer.get_ready_to_commit_count() > 0 and drain_frames < 120:
		streamer.update_streaming(zone_b_ctr, "High", 0.016, false, false, Vector3(1.0, 0.0, 0.0))
		drain_frames += 1
	_check(streamer.get_ready_to_commit_count() == 0, "Tight 0.10ms slice drained ready_to_commit cleanly to 0 in %d frames (rem=%d)" % [drain_frames, streamer.get_ready_to_commit_count()])

	# Restore High tier steady-state 2.5 ms budget
	streamer.set_commit_budget_ms(0.0)
	_check(is_equal_approx(streamer.get_commit_budget_ms(), 2.5), "Resetting override restores 2.5 ms High tier budget")

	# Idle stationary fast-path check
	var idle_t0: int = Time.get_ticks_usec()
	for _idle_i: int in range(30):
		streamer.update_streaming(zone_b_ctr, "High", 0.016, false, false, Vector3(1.0, 0.0, 0.0))
	var idle_avg_ms: float = float(Time.get_ticks_usec() - idle_t0) / 30000.0
	_check(idle_avg_ms < 0.15, "Stationary district streamer early-out avg %.4f ms < 0.15 ms" % idle_avg_ms)

	# 1b. Rapid Sprint Sweep (60 frames across Zones C -> B -> A -> W) + 360-degree Camera Spin
	var sprint_waypoints: Array[Vector3] = [
		Vector3(-324.0, 34.0, -468.0),
		Vector3(68.0, 12.0, -440.0),
		Vector3(-160.0, 2.0, -180.0),
		Vector3(-780.0, 36.0, -640.0),
		Vector3(-324.0, 34.0, -468.0),
	]
	var sprint_frame_times: Array[float] = []
	var skyline_holes: int = 0
	var multi_vis_max: int = 0
	for seg: int in range(sprint_waypoints.size() - 1):
		var p_a: Vector3 = sprint_waypoints[seg]
		var p_b: Vector3 = sprint_waypoints[seg + 1]
		for step_i: int in range(15):
			var pos: Vector3 = p_a.lerp(p_b, float(step_i) / 15.0)
			var spin_ang: float = float(seg * 15 + step_i) * (TAU / 15.0)
			var cam_fwd := Vector3(cos(spin_ang), 0.0, sin(spin_ang))
			var ft0: int = Time.get_ticks_usec()
			streamer.update_streaming(pos, "High", 0.016, false, false, cam_fwd)
			sprint_frame_times.append(float(Time.get_ticks_usec() - ft0) / 1000.0)
			for cn: Node3D in citadel_nodes:
				if not cn.visible:
					skyline_holes += 1
			var mv: int = _count_lod_multi_vis(ws)
			if mv > multi_vis_max:
				multi_vis_max = mv

	# Settle any deferred commits at sprint end
	for _s: int in range(20):
		if streamer.get_ready_to_commit_count() == 0:
			break
		streamer.update_streaming(sprint_waypoints[sprint_waypoints.size() - 1], "High", 0.016, false)

	sprint_frame_times.sort()
	var p95_idx: int = mini(sprint_frame_times.size() - 1, int(float(sprint_frame_times.size()) * 0.95))
	var sprint_p95_ms: float = sprint_frame_times[p95_idx] if not sprint_frame_times.is_empty() else 0.0
	var m_end: Dictionary = streamer.get_metrics()

	_check(int(m_end.get("thrash_count", -1)) == 0, "Sprint sweep + 360-deg camera spin maintained thrash_count == 0 (got %d)" % int(m_end.get("thrash_count", -1)))
	_check(skyline_holes == 0, "Zero Citadel L17..L20 skyline holes during rapid sprint + spin (got %d)" % skyline_holes)
	_check(multi_vis_max == 0, "Zero multi-LOD double-vis during rapid sprint + spin (got %d)" % multi_vis_max)
	_check(streamer.get_ready_to_commit_count() == 0, "Post-sprint ready_to_commit drained cleanly to 0")
	_check(sprint_p95_ms <= 3.0, "Rapid sprint + spin update_streaming P95 %.3f ms <= 3.0 ms" % sprint_p95_ms)

	streamer.detach_and_clear()
	root.remove_child(stage)
	stage.free()


# ============================================================================
# 2. SeedAssetReader IO Cache, Material Dedup, LRU Hysteresis & Hydration Budget
# ============================================================================

func _test_2_reader_io_cache_and_hydrator_lru_hysteresis_and_budget() -> void:
	HydratorScript.clear_static_cache()
	var reader: SeedAssetReader = ReaderScript.new()

	# 2a. Immutable res:// stat & .import cache hits 100% on second pass
	var probe_existing: String = "res://assets/m1_samples/%s.glb" % M1_ASSETS[0]
	var probe_missing: String = "res://assets/m1_samples/__nonexistent_gamma4_probe__.glb"
	var probe_albedo: String = "res://assets/catalog/__nonexistent_gamma4_lod0_atlas_opaque_0_albedo_ao.png"

	var ex1: bool = ReaderScript.cached_file_exists(probe_existing)
	var ex_miss1: bool = ReaderScript.cached_file_exists(probe_missing)
	var imp1: Dictionary = reader.inspect_png_import_vram_status(probe_albedo)
	var io_after_1: Dictionary = ReaderScript.get_io_cache_stats()

	var ex2: bool = ReaderScript.cached_file_exists(probe_existing)
	var ex_miss2: bool = ReaderScript.cached_file_exists(probe_missing)
	var imp2: Dictionary = reader.inspect_png_import_vram_status(probe_albedo)
	var io_after_2: Dictionary = ReaderScript.get_io_cache_stats()

	_check(ex1 and ex2 and not ex_miss1 and not ex_miss2, "cached_file_exists returns accurate true/false for res:// paths")
	_check(int(io_after_2["stat_cache_misses"]) == int(io_after_1["stat_cache_misses"]), "Second res:// file_exists pass incurs 0 new OS stat misses")
	_check(int(io_after_2["stat_cache_hits"]) >= int(io_after_1["stat_cache_hits"]) + 2, "Second res:// file_exists pass serves directly from cache")
	_check(int(io_after_2["import_cache_misses"]) == int(io_after_1["import_cache_misses"]), "Second res:// inspect_png_import_vram_status pass incurs 0 disk re-parses")
	_check(int(io_after_2["import_cache_hits"]) == int(io_after_1["import_cache_hits"]) + 1, "Second res:// inspect_png_import_vram_status pass hits static cache")
	_check(str(imp1.get("path", "")) == str(imp2.get("path", "")), "Cached .import status preserves exact path metadata")

	# Verify user:// mutable paths are NEVER cached
	var tmp_dir_user: String = "user://gamma4_io_test_%d" % OS.get_process_id()
	var tmp_dir_abs: String = ProjectSettings.globalize_path(tmp_dir_user)
	DirAccess.make_dir_recursive_absolute(tmp_dir_abs)
	var tmp_file_user: String = tmp_dir_user.path_join("mutable.txt")
	_check(not ReaderScript.cached_file_exists(tmp_file_user), "Non-existent user:// file reports false")
	var wf := FileAccess.open(ProjectSettings.globalize_path(tmp_file_user), FileAccess.WRITE)
	if wf != null:
		wf.store_string("live")
		wf.close()
	_check(ReaderScript.cached_file_exists(tmp_file_user), "Newly created user:// file immediately reports true (never stale-cached)")
	_cleanup_abs_dir(tmp_dir_abs)

	# 2b. Shared vertex-color fallback StandardMaterial3D dedup
	var hyd: SeedAssetHydrator = HydratorScript.new()
	var vc_mesh: ArrayMesh = _make_unit_prism_mesh(Vector3(1.0, 1.0, 1.0))
	var dummy_eyes: Array[ShaderMaterial] = []
	var dummy_sum: Dictionary = {"flat_fallback_surfaces": 0, "opaque_surfaces": 0}
	var m_vc_a: Material = hyd._normalize_single_material(null, vc_mesh, 0, "surf_a", false, false, "", "vc_a", {}, {}, dummy_eyes, dummy_sum)
	var m_vc_b: Material = hyd._normalize_single_material(null, vc_mesh, 0, "surf_b", false, false, "", "vc_b", {}, {}, dummy_eyes, dummy_sum)
	_check(m_vc_a is StandardMaterial3D and m_vc_a == m_vc_b, "Vertex-color fallback reuses one shared StandardMaterial3D (zero duplicate allocation)")
	hyd.clear_cache()

	# 2c. VRAM LRU Hysteresis Band under pressure (zero frame-by-frame thrashing!)
	var stage := Node3D.new()
	stage.name = "Gamma4HydratorStage"
	root.add_child(stage)

	var hyd_hyst: SeedAssetHydrator = HydratorScript.new()
	hyd_hyst.set_lru_capacity(16)
	hyd_hyst.set_lru_vram_budget_mb(512.0)

	# Measure exact VRAM bytes of our 4 real m1_samples assets
	var glb_paths: Array[String] = []
	var vram_sizes: Array[int] = []
	for i: int in range(M1_ASSETS.size()):
		var aid: String = M1_ASSETS[i]
		var gp: String = "res://assets/m1_samples/%s.glb" % aid
		var res: Dictionary = hyd_hyst.hydrate_asset(aid, stage, Transform3D(Basis.IDENTITY, Vector3(float(i) * 3.0, 0.0, 0.0)), {"glb_path": gp, "collision": false})
		_check(bool(res.get("ok", false)), "Real m1_sample %s hydrated cleanly" % aid)
		glb_paths.append(gp)
		vram_sizes.append(hyd_hyst.get_lru_entry_vram_bytes(gp))

	var total_3: int = vram_sizes[0] + vram_sizes[1] + vram_sizes[2]
	var total_4: int = total_3 + vram_sizes[3]
	_check(total_4 > total_3 and vram_sizes[0] > 0, "All 4 real GLBs report positive estimated VRAM bytes")

	# Reset cache and configure tight hysteresis band: high-water just below total_4, low-water at 60% of high-water!
	root.remove_child(stage)
	hyd_hyst.release_hydrated_hierarchy(stage)
	hyd_hyst.clear_cache()
	HydratorScript.clear_static_cache()

	stage = Node3D.new()
	stage.name = "Gamma4HysteresisStage"
	root.add_child(stage)

	var high_water: int = maxi(total_3 + 1024, total_4 - 1024)
	if high_water >= total_4:
		high_water = total_4 - 1
	hyd_hyst.set_lru_capacity(16)
	hyd_hyst.set_lru_vram_hysteresis_ratio(0.60)
	hyd_hyst.set_lru_vram_budget_bytes(high_water)
	var low_water: int = hyd_hyst.get_lru_vram_low_water_bytes()
	_check(low_water < high_water, "LRU VRAM hysteresis low-water (%d) strictly below high-water (%d)" % [low_water, high_water])

	# Load first 3 assets -> fits under high_water with 0 evictions
	for i: int in range(3):
		hyd_hyst.hydrate_asset(M1_ASSETS[i], stage, Transform3D(Basis.IDENTITY, Vector3(float(i) * 3.0, 0.0, 0.0)), {"glb_path": glb_paths[i], "collision": false})
	var tel_pre: Dictionary = hyd_hyst.get_hydrator_telemetry()
	_check(int(tel_pre["byte_evictions"]) == 0 and int(tel_pre["lru_hysteresis_sweeps"]) == 0, "Zero evictions while below high-water threshold")

	# Pin asset 2 so it survives the hysteresis sweep, then load asset 3 to breach high-water!
	hyd_hyst.pin_lru_entry(glb_paths[2])
	hyd_hyst.hydrate_asset(M1_ASSETS[3], stage, Transform3D(Basis.IDENTITY, Vector3(12.0, 0.0, 0.0)), {"glb_path": glb_paths[3], "collision": false})
	var tel_post_sweep: Dictionary = hyd_hyst.get_hydrator_telemetry()
	_check(int(tel_post_sweep["lru_hysteresis_sweeps"]) == 1, "Breaching high-water triggered exactly 1 hysteresis sweep (got %d)" % int(tel_post_sweep["lru_hysteresis_sweeps"]))
	_check(int(tel_post_sweep["byte_evictions"]) >= 1, "Hysteresis sweep evicted stale unpinned entries (%d evicted)" % int(tel_post_sweep["byte_evictions"]))
	_check(hyd_hyst.get_lru_estimated_vram_bytes() <= high_water, "Post-sweep VRAM (%d) bounded <= high-water (%d)" % [hyd_hyst.get_lru_estimated_vram_bytes(), high_water])
	_check(hyd_hyst._lru_scene_cache.has(glb_paths[2]), "Pinned entry survived hysteresis sweep untouched")

	# Verify hysteresis headroom: loading an evicted small asset back inside [low_water, high_water] triggers 0 additional sweeps!
	var sweeps_before_reinsert: int = int(tel_post_sweep["lru_hysteresis_sweeps"])
	var evicts_before_reinsert: int = int(tel_post_sweep["byte_evictions"])
	if hyd_hyst.get_lru_estimated_vram_bytes() + vram_sizes[0] <= high_water and not hyd_hyst._lru_scene_cache.has(glb_paths[0]):
		hyd_hyst.hydrate_asset(M1_ASSETS[0], stage, Transform3D(Basis.IDENTITY, Vector3(16.0, 0.0, 0.0)), {"glb_path": glb_paths[0], "collision": false})
		var tel_no_thrash: Dictionary = hyd_hyst.get_hydrator_telemetry()
		_check(int(tel_no_thrash["lru_hysteresis_sweeps"]) == sweeps_before_reinsert and int(tel_no_thrash["byte_evictions"]) == evicts_before_reinsert,
			"Re-inserting inside hysteresis headroom band incurs 0 extra evictions (anti-thrash proven)")
	hyd_hyst.unpin_lru_entry(glb_paths[2])

	# 2d. Async Hydration Queue: Tier Budgets, Warmup Boost, & Camera-Facing Reprioritization
	hyd_hyst.set_quality_tier("High")
	var h_tel_cfg: Dictionary = hyd_hyst.get_hydration_telemetry().get("config", {}) as Dictionary
	_check(is_equal_approx(float(h_tel_cfg.get("frame_budget_ms", 0.0)), 2.5), "High tier async hydration frame_budget_ms defaults to 2.5 ms")

	# Pre-cache asset 0 so instancing is ultra-fast, then enqueue back (-X) first and front (+X) second at equal distance!
	hyd_hyst.hydrate_asset(M1_ASSETS[0], stage, Transform3D.IDENTITY, {"glb_path": glb_paths[0], "collision": false})
	var t_back: int = hyd_hyst.enqueue_hydration(M1_ASSETS[0], stage, Transform3D(Basis.IDENTITY, Vector3(-50.0, 0.0, 0.0)), {"glb_path": glb_paths[0], "collision": false}, 50.0)
	var t_front: int = hyd_hyst.enqueue_hydration(M1_ASSETS[0], stage, Transform3D(Basis.IDENTITY, Vector3(50.0, 0.0, 0.0)), {"glb_path": glb_paths[0], "collision": false}, 50.0)
	hyd_hyst.reprioritize_hydration_queue(Vector3.ZERO, Vector3(1.0, 0.0, 0.0))

	# Pump 1 item via tight budget (0.0ms -> processes strictly 1 highest-priority item!)
	var p_one: Dictionary = hyd_hyst.pump_hydration_budget(0.0)
	var done_one: Array = p_one.get("completed", []) as Array
	_check(done_one.size() == 1 and int(done_one[0]) == t_front, "Camera-facing prop (+X, ticket=%d) hydrated BEFORE behind-camera prop (-X, ticket=%d) at equal distance (got %s)" % [t_front, t_back, str(done_one)])

	# Warmup boost check + drain remaining queue
	hyd_hyst.begin_hydration_warmup(2, 2.0)
	var p_warm: Dictionary = hyd_hyst.pump_hydration_budget()
	_check(bool(p_warm.get("warmup_active", false)) and is_equal_approx(float(p_warm.get("effective_budget_ms", 0.0)), 5.0),
		"Warmup boost doubles steady-state 2.5 ms budget to 5.0 ms during boot/teleport")
	_check(hyd_hyst.pending_hydration_count() == 0, "Async hydration queue drained cleanly to 0")

	root.remove_child(stage)
	hyd_hyst.release_hydrated_hierarchy(stage)
	hyd_hyst.clear_cache()
	HydratorScript.clear_static_cache()

	# 2e. 2-Cycle Zero RID & Zero Orphan Leak Proof (with hysteresis eviction + static cache clear)
	await _run_hydrator_leak_cycle()
	await process_frame
	await process_frame
	var res_c1: int = int(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT))
	var render_c1: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var orph_c1: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	await _run_hydrator_leak_cycle()
	await process_frame
	await process_frame
	var res_c2: int = int(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT))
	var render_c2: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var orph_c2: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_check(res_c2 - res_c1 == 0, "Cycle-to-cycle resource RID delta == 0 (c1=%d c2=%d)" % [res_c1, res_c2])
	_check(render_c2 - render_c1 == 0, "Cycle-to-cycle render object delta == 0 (c1=%d c2=%d)" % [render_c1, render_c2])
	_check(orph_c2 - orph_c1 == 0, "Cycle-to-cycle orphan node delta == 0 (c1=%d c2=%d)" % [orph_c1, orph_c2])


func _run_hydrator_leak_cycle() -> void:
	var stg := Node3D.new()
	root.add_child(stg)
	var hyd: SeedAssetHydrator = HydratorScript.new()
	hyd.set_lru_capacity(2)
	hyd.set_lru_vram_hysteresis_ratio(0.80)
	for i: int in range(M1_ASSETS.size()):
		var aid: String = M1_ASSETS[i]
		hyd.hydrate_asset(aid, stg, Transform3D(Basis.IDENTITY, Vector3(float(i) * 3.0, 0.0, 0.0)), {"glb_path": "res://assets/m1_samples/%s.glb" % aid, "collision": false})
	root.remove_child(stg)
	hyd.release_hydrated_hierarchy(stg)
	hyd.clear_cache()
	HydratorScript.clear_static_cache()


# ============================================================================
# 3. SeedSurfacePatchStreamer: Fast-Path, Batched Eviction, Overland Travel, Teardown
# ============================================================================

func _test_3_surface_patch_fast_path_batched_eviction_and_overland_travel() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var stage := Node3D.new()
	stage.name = "Gamma4SurfacePatchStage"
	root.add_child(stage)

	var terrain := MockPatchTerrain.new()
	stage.add_child(terrain)
	var orig_mesh_00: ArrayMesh = _make_base_chunk_mesh(12.0)
	var mi_00: MeshInstance3D = terrain.add_chunk(0, 0, orig_mesh_00)
	var orig_mesh_far: ArrayMesh = _make_base_chunk_mesh(12.0)
	terrain.add_chunk(62, 0, orig_mesh_far) # ~2,000m east

	var patches: Node3D = SurfacePatchScript.new() as Node3D
	patches.name = "SeedSurfacePatchStreamer"
	stage.add_child(patches)
	var mock_worker := MockNativePatchWorker.new()
	patches.add_child(mock_worker)
	patches.set("_native", mock_worker)
	patches.call("set_terrain_streamer", terrain)

	# Stream all 9 High-tier tiles around (12, 12, 12) inside chunk (0, 0)
	var origin_focus := Vector3(12.0, 12.0, 12.0)
	for _tick: int in range(30):
		patches.call("update_focus", origin_focus, "High", Vector3(1.0, 0.0, 0.0))
		var st_loop: Dictionary = patches.call("get_stats") as Dictionary
		if bool(st_loop.get("window_converged", false)):
			break

	var st_conv: Dictionary = patches.call("get_stats") as Dictionary
	_check(bool(st_conv.get("window_converged", false)), "SurfacePatchStreamer converged full 9-tile High window")
	_check(int(st_conv.get("resident", 0)) == 9, "All 9 High-tier tiles resident in chunk (0,0) (got %d)" % int(st_conv.get("resident", 0)))
	var own_conv: Dictionary = st_conv.get("ownership", {}) as Dictionary
	_check(int(own_conv.get("clipped_terrain_chunks", 0)) == 1, "Base chunk (0,0) cleanly clipped by resident patches")
	_check(int(own_conv.get("clipped_mask_cells", 0)) == 9 * 25600, "Lazy owner-mask histogram reports exact 9 * 25600 clipped cells (got %d)" % int(own_conv.get("clipped_mask_cells", 0)))

	# 3a. Stationary O(1) fast-path overhead check (60 ticks without crossing a patch threshold)
	var skips_before: int = int(st_conv.get("fast_path_skips", 0))
	var reqs_before: int = mock_worker.request_count
	var fp_t0: int = Time.get_ticks_usec()
	for _fp: int in range(60):
		patches.call("update_focus", origin_focus + Vector3(0.2, 0.0, -0.1), "High", Vector3(1.0, 0.0, 0.0))
	var fp_avg_ms: float = float(Time.get_ticks_usec() - fp_t0) / 60000.0
	var st_fp: Dictionary = patches.call("get_stats") as Dictionary
	_check(int(st_fp.get("fast_path_skips", 0)) >= skips_before + 60, "60 stationary ticks hit O(1) fast-path (skips=%d)" % int(st_fp.get("fast_path_skips", 0)))
	_check(mock_worker.request_count == reqs_before, "Zero redundant worker requests while stationary")
	_check(fp_avg_ms < 0.10, "Stationary SurfacePatchStreamer tick avg %.4f ms < 0.10 ms" % fp_avg_ms)

	# 3b. 2,000m teleport & batched eviction: ZERO redundant intermediate clip_base_slab_mesh() rebuilds!
	var clip_rebuilds_before_tp: int = int(st_fp.get("clip_rebuilds", 0))
	var far_focus := Vector3(1996.0, 12.0, 12.0) # chunk (62, 0) ~2,000m east
	patches.call("update_focus", far_focus, "High", Vector3(1.0, 0.0, 0.0))
	var st_tp: Dictionary = patches.call("get_stats") as Dictionary
	_check(int(st_tp.get("evicted_patches", 0)) == 9, "2,000m teleport evicted all 9 stale origin patches immediately (evicted=%d)" % int(st_tp.get("evicted_patches", 0)))
	_check(int(st_tp.get("clip_rebuilds", 0)) == clip_rebuilds_before_tp, "Batched 9-patch eviction triggered 0 redundant intermediate base-slab clip rebuilds!")
	_check(mi_00.mesh == orig_mesh_00, "Origin base chunk (0,0) restored to exact original ArrayMesh after eviction")

	# Converge at far destination, then verify _exit_tree() teardown restores everything with 0 orphans!
	for _tick2: int in range(20):
		patches.call("update_focus", far_focus, "High", Vector3(1.0, 0.0, 0.0))
		if bool((patches.call("get_stats") as Dictionary).get("window_converged", false)):
			break
	_check(int((patches.call("get_stats") as Dictionary).get("resident", 0)) == 9, "Far 2,000m destination converged cleanly to 9 resident tiles")

	# 3c. Exact 160x160 (0.05m) owner-mask equivalence: odd-indexed edge triangle,
	#     single-cell overwrite alignment, zero boundary over-clip, and non-1 explicit byte (255).
	_test_3c_owner_mask_exact_160_equivalence()

	root.remove_child(stage)
	stage.free()
	await process_frame
	await process_frame

	var post_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(post_orphans - baseline_orphans == 0, "SeedSurfacePatchStreamer _exit_tree() teardown leaked 0 orphan nodes (delta=%d)" % (post_orphans - baseline_orphans))


func _test_3c_owner_mask_exact_160_equivalence() -> void:
	# Build a packet with 3 triangles:
	#   tri 0 (even): single 50mm cell (0, 0) at y=10.0, natural (zone=0, grade=255)
	#   tri 1 (ODD!): single 50mm edge-boundary corner cell (159, 0) at [7.95..8.00, 0..0.05], y=14.25, plaza (zone=8, grade=0)
	#   tri 2 (even): overwrites single 50mm cell (0, 0) with y=11.5, carriageway (zone=1, grade=0) + forbidden meadow kit=0!
	var positions := PackedVector3Array([
		Vector3(0.0, 10.0, 0.0), Vector3(0.05, 10.0, 0.0), Vector3(0.025, 10.0, 0.05),
		Vector3(7.95, 14.25, 0.0), Vector3(8.00, 14.25, 0.0), Vector3(7.975, 14.25, 0.05),
		Vector3(0.0, 11.5, 0.0), Vector3(0.05, 11.5, 0.0), Vector3(0.025, 11.5, 0.05),
	])
	var normals := PackedVector3Array([
		Vector3.UP, Vector3.UP, Vector3.UP,
		Vector3.UP, Vector3.UP, Vector3.UP,
		Vector3.UP, Vector3.UP, Vector3.UP,
	])
	var custom2 := PackedFloat32Array([
		0.0, 0.0, 0.0, 255.0,  0.05, 0.0, 0.0, 255.0,  0.025, 0.05, 0.0, 255.0,
		7.95, 0.0, 8.0, 0.0,   8.00, 0.0, 8.0, 0.0,    7.975, 0.05, 8.0, 0.0,
		0.0, 0.0, 1.0, 0.0,    0.05, 0.0, 1.0, 0.0,    0.025, 0.05, 1.0, 0.0,
	])
	var uv2 := PackedVector2Array([
		Vector2(0.0, 0.0), Vector2(0.0, 0.0), Vector2(0.0, 0.0),
		Vector2(15.0, 15.0), Vector2(15.0, 15.0), Vector2(15.0, 15.0),
		Vector2(0.0, 0.0), Vector2(0.0, 0.0), Vector2(0.0, 0.0),
	])
	var indices := PackedInt32Array([0, 1, 2, 3, 4, 5, 6, 7, 8])
	var pkt := {
		"positions": positions,
		"normals": normals,
		"indices": indices,
		"custom2": custom2,
		"uv2": uv2,
	}

	var om_lazy: Dictionary = SurfacePatchScript.build_owner_mask_from_packet(pkt, Vector2i(0, 0), false)
	var om_eager: Dictionary = SurfacePatchScript.build_owner_mask_from_packet(pkt, Vector2i(0, 0), true)

	_check(int(om_lazy["side"]) == 160 and is_equal_approx(float(om_lazy["pitch_m"]), 0.05),
		"Lazy owner mask preserves exact 160x160 (0.05m) grid resolution (side=%d pitch=%.3f)" % [int(om_lazy["side"]), float(om_lazy["pitch_m"])])
	_check(bool(om_lazy["has_clip"]), "Lazy owner mask sets has_clip=true on rasterized triangles")

	SurfacePatchScript._ensure_owner_mask_histogram(om_lazy)
	var cm_lazy: PackedByteArray = om_lazy["clip_mask"] as PackedByteArray
	var cm_eager: PackedByteArray = om_eager["clip_mask"] as PackedByteArray
	var ok_lazy: PackedByteArray = om_lazy["owner_kinds"] as PackedByteArray
	var ht_lazy: PackedFloat32Array = om_lazy["heights_m"] as PackedFloat32Array

	_check(cm_lazy == cm_eager and int(om_lazy["clipped_cells"]) == 2 and int(om_eager["clipped_cells"]) == 2,
		"Exact 0.05m clip mask hits ONLY the 2 covered 50mm cells (zero 0.20m boundary over-clip; got %d)" % int(om_lazy["clipped_cells"]))
	_check(cm_lazy[0] == 1 and cm_lazy[1] == 0 and cm_lazy[160] == 0,
		"Cell (0,0) clipped while adjacent 50mm neighbors (1,0) and (0,1) remain unclipped")
	_check(cm_lazy[159] == 1 and cm_lazy[158] == 0 and is_equal_approx(ht_lazy[159], 14.25) and ok_lazy[159] == SurfacePatchScript.OWNER_KIND_CIVIC_PLAZA,
		"Odd-indexed edge triangle (tri 1) at (159,0) is NEVER skipped and writes exact height & owner_kind")
	_check(is_equal_approx(ht_lazy[0], 11.5) and ok_lazy[0] == SurfacePatchScript.OWNER_KIND_URBAN_ROAD_CORRIDOR,
		"Single-cell fast path overwrites heights_m and owner_kinds identically to multi-cell loop")
	_check(int(om_lazy["unintended_base_exposure_cells"]) == 1 and int(om_eager["unintended_base_exposure_cells"]) == 1,
		"Single-cell overwrite records exact unintended_base_exposure_cells == 1")
	_check(om_lazy["owner_kind_counts"] == om_eager["owner_kind_counts"],
		"Lazy histogram owner_kind_counts matches eager computation bit-for-bit")

	# Explicit base_slab_clip_mask with non-1 truthy bytes (255 and 2, zero 1 bytes!)
	var exp_mask := PackedByteArray()
	exp_mask.resize(160 * 160)
	exp_mask.fill(0)
	exp_mask[42] = 255
	exp_mask[1024] = 2
	var exp_kinds := PackedByteArray()
	exp_kinds.resize(160 * 160)
	exp_kinds.fill(SurfacePatchScript.OWNER_KIND_URBAN_ROAD_CORRIDOR)
	var exp_om: Dictionary = SurfacePatchScript.build_owner_mask_from_packet({
		"base_slab_clip_mask": exp_mask,
		"owner_kinds": exp_kinds,
	}, Vector2i(0, 0), false)
	_check(bool(exp_om["has_clip"]), "Explicit base_slab_clip_mask with bytes 255/2 (no byte 1) sets has_clip=true")
	SurfacePatchScript._ensure_owner_mask_histogram(exp_om)
	_check(int(exp_om["clipped_cells"]) == 2, "Explicit non-1 truthy bytes counted accurately in clipped_cells == 2")

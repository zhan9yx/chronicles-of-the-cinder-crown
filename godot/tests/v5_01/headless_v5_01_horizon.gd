extends SceneTree

## Headless Acceptance Test for V5-01:
## Horizon Ring Atomic Commit, Per-Ring Telemetry, Outer-First Budget Degradation,
## and `macro_near` Missing-Ring Fix.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/v5_01/headless_v5_01_horizon.gd

const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"
const HorizonCoordinatorScript = preload("res://scripts/terrain_services/horizon_coordinator.gd")

const SEED_VAL: int = 20261221
const MAX_HORIZON_TRIS: int = 120000
const MAX_SEAM_DELTA_M: float = 0.0001  # 0.1 mm
const MACRO_NEAR_EYE: Vector3 = Vector3(-8756.451, 724.7163, -7713.682)
const MACRO_NEAR_TARGET: Vector3 = Vector3(-8820.051, 656.8763, -7798.481)

var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_render_objects: int = 0

var _stage: Node3D = null
var _wg: Node = null
var _horizon: Horizon = null
var _coordinator: HorizonCoordinator = null
var _volcano_center: Vector2 = Vector2(-8941.288, -7859.1)
var _volcano_diam: float = 1102.1535


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v5_01_horizon: ", msg)


func _read_json(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	return parsed as Dictionary if parsed is Dictionary else {}


func _verify_ring_telemetry_ok(telem_map: Dictionary, expected_gen: int, expected_eye: Vector3, label: String) -> void:
	for ridx: int in [1, 2, 3]:
		var rkey: String = "ring_%d" % ridx
		_check(telem_map.has(rkey), "%s telemetry includes %s" % [label, rkey])
		var rt: Dictionary = telem_map.get(rkey, {}) as Dictionary
		_check(int(rt.get("requested_budget", 0)) > 0, "%s %s requested_budget > 0 (got %d)" % [label, rkey, int(rt.get("requested_budget", 0))])
		_check(int(rt.get("returned_triangles", 0)) > 0, "%s %s returned_triangles > 0 (got %d)" % [label, rkey, int(rt.get("returned_triangles", 0))])
		_check(str(rt.get("failure_reason", "x")).is_empty(), "%s %s failure_reason empty (got '%s')" % [label, rkey, str(rt.get("failure_reason", ""))])
		_check(int(rt.get("generation", -1)) == expected_gen, "%s %s generation matches %d (got %d)" % [label, rkey, expected_gen, int(rt.get("generation", -1))])
		var anc: Array = rt.get("anchor", []) as Array
		_check(
			anc.size() == 3 and Vector3(float(anc[0]), float(anc[1]), float(anc[2])).distance_to(expected_eye) < 0.01,
			"%s %s anchor matches requested camera" % [label, rkey]
		)


func _run() -> void:
	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"
	_check(is_headless, "Must execute strictly headless (display=%s)" % DisplayServer.get_name())
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Live Rust SeedWorldGenNode must be loaded")

	await process_frame
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_render_objects = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	# 1. Stage setup matching live r6-world production configuration (`landforms_r6=true`,
	#    `near_residency_enabled=true`, native atmosphere, HorizonCoordinator bound).
	_stage = Node3D.new()
	_stage.name = "V501HorizonStage"
	root.add_child(_stage)

	var plan_raw: String = FileAccess.get_file_as_string(RELIEF_PLAN_PATH) if FileAccess.file_exists(RELIEF_PLAN_PATH) else ""
	var plan: Dictionary = _read_json(RELIEF_PLAN_PATH)
	_check(not plan.is_empty(), "Loaded capital_relief_v05.json")

	_wg = ClassDB.instantiate(&"SeedWorldGenNode") as Node
	_wg.name = "V501SeedWorldGenNode"
	_stage.add_child(_wg)
	var wg_cfg: Dictionary = _wg.call("configure_relief_v5", SEED_VAL, plan_raw, {"worker_threads": 2, "landforms_r6": true}) as Dictionary
	_check(bool(wg_cfg.get("ok", false)), "SeedWorldGenNode configured with seed=%d landforms_r6=true" % SEED_VAL)

	# Resolve live volcanic landform center & diameter matching headless_export_r6_world.gd.
	var atlas: Dictionary = _read_json(WORLD_ATLAS_PATH)
	var bounds: Array = atlas.get("bounds", [-10000.0, -10000.0, 10000.0, 10000.0]) as Array
	var live_lf: Dictionary = _wg.call("get_landforms_r6", Rect2(float(bounds[0]), float(bounds[1]), float(bounds[2]) - float(bounds[0]), float(bounds[3]) - float(bounds[1]))) as Dictionary
	var best_h: float = 0.0
	for row_v: Variant in live_lf.get("instances", []):
		if not (row_v is Dictionary):
			continue
		var row: Dictionary = row_v as Dictionary
		if str(row.get("generator", "")) != "volcanic":
			continue
		var ctr: Vector2 = row.get("center_xz", Vector2.ZERO) as Vector2
		var diam: float = float(row.get("diameter_m", 0.0))
		for gx: int in range(-3, 4):
			for gz: int in range(-3, 4):
				var coord: Vector2 = ctr + Vector2(gx, gz) * diam * 0.055
				var pr: Dictionary = _wg.call("sample_relief_terrain_r6", coord.x, coord.y) as Dictionary
				if bool(pr.get("present", false)) and str(pr.get("instance_id", "")) == str(row.get("id", "")):
					if float(pr.get("height_delta_m", 0.0)) > best_h and float(pr.get("height_m", 0.0)) > 0.0:
						best_h = float(pr.get("height_delta_m", 0.0))
						_volcano_center = ctr
						_volcano_diam = diam

	_horizon = Horizon.new()
	_horizon.name = "V501Horizon"
	_stage.add_child(_horizon)

	var cfg_res: Dictionary = _horizon.configure_relief_v5(plan, _wg, {
		"atmosphere_mode": "native",
		"world_root": _stage,
		"seed": SEED_VAL,
		"ring0_outer_m": 320.0,
		"fov_y_deg": 72.0,
		"screen_height_px": 1080.0,
		"error_threshold_px": 1.85,
		"max_total_triangles": MAX_HORIZON_TRIS,
	})
	_check(bool(cfg_res.get("ok", false)), "Horizon.configure_relief_v5 succeeded")
	_check(bool(cfg_res.get("landforms_r6", false)), "Horizon detected landforms_r6=true")
	_horizon.enable_near_tile_residency()

	_coordinator = HorizonCoordinatorScript.new()
	_check(not _coordinator.is_ready(), "Unbound HorizonCoordinator must NEVER report ready=true")
	_check(_coordinator.bind_horizon(_horizon) == OK, "HorizonCoordinator bound to Horizon")

	# 2. Empty initial state must NEVER report ready=true!
	var empty_stats: Dictionary = _horizon.get_ring_stats()
	_check(int(empty_stats.get("ring_count", -1)) == 0, "Fresh Horizon starts with 0 rings")
	_check(not bool(empty_stats.get("ready", true)), "Empty ring set must NEVER report ready=true in get_ring_stats")
	_check(not str(empty_stats.get("failure_reason", "")).is_empty(), "Empty ring set reports non-empty failure_reason")
	_check(not _horizon.is_geometry_ready(), "Empty ring set must NEVER pass is_geometry_ready()")
	_check(not _coordinator.is_ready(), "Coordinator with empty bound Horizon must NEVER report ready=true")

	# 3. Verify macro_near (at both fov=59 and fov=72), macro_far (fov=43), and 8 volcano azimuths!
	var dist_far: float = maxf(700.0, _volcano_diam * 0.9)
	var macro_far_eye: Vector3 = MACRO_NEAR_TARGET + Vector3(0.6, 0.0, 0.8) * dist_far + Vector3.UP * dist_far * 0.26

	var viewpoints: Array[Dictionary] = [
		{"id": "macro_near_fov59", "eye": MACRO_NEAR_EYE, "fov": 59.0},
		{"id": "macro_near_fov72", "eye": MACRO_NEAR_EYE, "fov": 72.0},
		{"id": "macro_far_fov43", "eye": macro_far_eye, "fov": 43.0},
	]
	for i: int in range(8):
		var ang: float = float(i) * (TAU / 8.0)
		var dist: float = 180.0 if (i % 2 == 0) else 620.0
		var wx: float = _volcano_center.x + cos(ang) * dist
		var wz: float = _volcano_center.y + sin(ang) * dist
		var sp: Dictionary = _wg.call("sample_relief_terrain_r6", wx, wz) as Dictionary
		var ey: float = maxf(float(sp.get("height_m", 400.0)) + 90.0, 220.0)
		viewpoints.append({
			"id": "volcano_az_%03d_d%d" % [i * 45, int(dist)],
			"eye": Vector3(wx, ey, wz),
			"fov": 59.0 if (i % 2 == 0) else 68.0,
		})

	for vp: Dictionary in viewpoints:
		var vid: String = str(vp["id"])
		var eye: Vector3 = vp["eye"] as Vector3
		_horizon._v5_fov_y_deg = float(vp["fov"])

		var res: Dictionary = _coordinator.rebuild_atomic(eye, 320.0)
		var total_tris: int = int(res.get("total_triangles", 0))
		var ring_count: int = int(res.get("ring_count", 0))
		var gen_id: int = int(res.get("generation", 0))
		_check(bool(res.get("ok", false)) and bool(res.get("ready", false)),
			"%s atomic rebuild ok & ready (err='%s', rings=%d, tris=%d)" % [vid, str(res.get("failure_reason", "")), ring_count, total_tris])
		_check(ring_count == 3, "%s produced exactly 3 rings (got %d)" % [vid, ring_count])
		_check(total_tris >= 1 and total_tris <= MAX_HORIZON_TRIS,
			"%s total triangles %d within 1..%d" % [vid, total_tris, MAX_HORIZON_TRIS])
		_check(str(res.get("failure_reason", "x")).is_empty(), "%s failure_reason empty" % vid)
		_check(bool(res.get("anchor_matches_requested", false)), "%s anchor_matches_requested=true" % vid)
		_check(not bool(res.get("physics_activated", true)), "%s activates 0 physics bodies" % vid)
		_check(_horizon.get_horizon_root().get_child_count() == 3, "%s scene tree mounts 3 ring nodes" % vid)
		_check(_horizon.is_geometry_ready(eye), "%s Horizon.is_geometry_ready(eye) == true" % vid)
		_check(_coordinator.is_ready(eye), "%s HorizonCoordinator.is_ready(eye) == true" % vid)

		var telem: Dictionary = res.get("ring_telemetry", {}) as Dictionary
		_verify_ring_telemetry_ok(telem, gen_id, eye, vid)

		var cont: Dictionary = _horizon.verify_horizon_continuity(eye)
		var seam_mm: float = float(cont.get("max_seam_delta_mm", 999.0))
		var seam_checked: int = int(cont.get("seam_vertices_checked", 0))
		_check(bool(cont.get("ok", false)),
			"%s continuity ok (seams=%d, gaps=%d, seam_delta=%.4fmm, checked=%d)" % [
				vid,
				int(cont.get("cross_ring_seam_errors", -1)),
				int(cont.get("void_gap_count", -1)),
				seam_mm,
				seam_checked,
			])
		_check(seam_checked > 0 and float(cont.get("max_seam_delta_m", 1.0)) <= MAX_SEAM_DELTA_M,
			"%s inter-ring seam delta <= 0.1 mm (got %.5f mm across %d seam verts)" % [vid, seam_mm, seam_checked])

		print("V5_01_VIEWPOINT %s rings=%d tris=%d passes=%d seam_mm=%.5f checked=%d" % [
			vid, ring_count, total_tris, int(_horizon._v5_last_budget_passes), seam_mm, seam_checked
		])

	# 4. Stale-anchor guard: commit at macro_far, then verify rings NEVER pass as ready for macro_near!
	_horizon._v5_fov_y_deg = 72.0
	var far_res: Dictionary = _coordinator.rebuild_atomic(macro_far_eye, 320.0)
	_check(bool(far_res.get("ok", false)) and bool(far_res.get("ready", false)), "Baseline macro_far build succeeded before stale-anchor & rollback checks")
	var far_gen: int = int(far_res.get("committed_generation", 0))
	var far_tris: int = int(far_res.get("total_triangles", 0))
	var prev_node_ids: Array[int] = []
	for ch: Node in _horizon.get_horizon_root().get_children():
		prev_node_ids.append(ch.get_instance_id())
	_check(prev_node_ids.size() == 3, "Recorded 3 live ring node instance IDs at macro_far")

	_check(not _horizon.is_geometry_ready(MACRO_NEAR_EYE), "Stale macro_far rings must NEVER pass is_geometry_ready(macro_near)")
	var stale_rd: Dictionary = _horizon.get_horizon_readiness(MACRO_NEAR_EYE)
	_check(not bool(stale_rd.get("ready", true)), "Stale anchor readiness reports ready=false")
	_check(not bool(stale_rd.get("anchor_matches_requested", true)), "Stale anchor reports anchor_matches_requested=false")
	_check(str(stale_rd.get("failure_reason", "")) == "stale_anchor_mismatch",
		"Stale anchor reports failure_reason='stale_anchor_mismatch' (got '%s')" % str(stale_rd.get("failure_reason", "")))
	_check(not _coordinator.is_ready(MACRO_NEAR_EYE), "Coordinator rejects stale macro_far rings for macro_near")

	# 5. Injected Ring 3 failure on sync rebuild: must retain previous valid rings, mark ready=false,
	#    record per-ring telemetry, and NEVER report empty success or overwrite committed_anchor!
	_horizon.set_test_failure_injection(3, "injected_ring3_failure", true)
	var inj_res: Dictionary = _coordinator.rebuild_atomic(MACRO_NEAR_EYE, 320.0)
	_check(not bool(inj_res.get("ok", true)), "Injected Ring 3 failure returns ok=false")
	_check(not bool(inj_res.get("ready", true)), "Injected Ring 3 failure returns ready=false")
	_check(str(inj_res.get("failure_reason", "")) == "injected_ring3_failure",
		"Injected failure propagates exact failure_reason (got '%s')" % str(inj_res.get("failure_reason", "")))
	_check(int(inj_res.get("ring_count", -1)) == 0 and int(inj_res.get("total_triangles", -1)) == 0,
		"Failed attempt reports 0 new rings / 0 new tris (never empty success)")
	_check(bool(inj_res.get("retained_previous_rings", false)), "Failed attempt retains previous valid 3-ring set")
	_check(not bool(inj_res.get("anchor_matches_requested", true)), "Failed attempt sets anchor_matches_requested=false")
	_check(int(inj_res.get("committed_generation", -1)) == far_gen, "committed_generation unchanged after failed commit")

	var retained_ids: Array[int] = []
	for ch2: Node in _horizon.get_horizon_root().get_children():
		retained_ids.append(ch2.get_instance_id())
	_check(retained_ids == prev_node_ids, "Exact previous 3 ring nodes retained in scene tree untouched after failure")
	var post_fail_stats: Dictionary = _horizon.get_ring_stats()
	_check(not bool(post_fail_stats.get("ready", true)), "get_ring_stats().ready == false after failed rebuild")
	_check(str(post_fail_stats.get("failure_reason", "")) == "injected_ring3_failure", "get_ring_stats() exposes failure_reason")
	_check(int(post_fail_stats.get("total_triangles", 0)) == far_tris, "Retained rings keep exact previous triangle count")
	_check(not _horizon.is_geometry_ready(), "is_geometry_ready() == false after failed rebuild")
	_check(not _horizon.is_geometry_ready(MACRO_NEAR_EYE), "is_geometry_ready(macro_near) == false after failed rebuild")
	_check(not _coordinator.is_ready(), "HorizonCoordinator.is_ready() == false after failed rebuild")

	var inj_telem: Dictionary = inj_res.get("ring_telemetry", {}) as Dictionary
	var rt3: Dictionary = inj_telem.get("ring_3", {}) as Dictionary
	_check(str(rt3.get("failure_reason", "")) == "injected_ring3_failure", "Per-ring telemetry records ring_3 failure_reason")
	_check(int(rt3.get("returned_triangles", -1)) == 0, "Per-ring telemetry records ring_3 returned_triangles=0")
	_check(int(rt3.get("requested_budget", 0)) > 0, "Per-ring telemetry records ring_3 requested_budget > 0")
	_check(int(rt3.get("generation", 0)) > far_gen, "Per-ring telemetry records incremented attempt generation")

	# 6. Non-finite camera position must fail cleanly without corrupting retained rings.
	var nan_res: Dictionary = _coordinator.rebuild_atomic(Vector3(NAN, 100.0, 0.0), 320.0)
	_check(not bool(nan_res.get("ok", true)) and not bool(nan_res.get("ready", true)), "Non-finite anchor rejected")
	_check(str(nan_res.get("failure_reason", "")) == "non_finite_camera_pos", "Non-finite anchor reason recorded")
	_check(_horizon.get_horizon_root().get_child_count() == 3, "Previous 3 rings still retained after non-finite anchor")

	# 7. Injected Ring 2 failure on async `pump_relief_rings` path: retains previous rings & marks ready=false!
	_horizon.set_test_failure_injection(2, "injected_async_ring2_failure", true)
	var async_res: Dictionary = _horizon.pump_relief_rings(MACRO_NEAR_EYE, 320.0)
	var deadline_ms: int = Time.get_ticks_msec() + 30000
	while bool(async_res.get("pending", false)) and Time.get_ticks_msec() < deadline_ms:
		await process_frame
		async_res = _horizon.pump_relief_rings(MACRO_NEAR_EYE, 320.0)
	_check(not bool(async_res.get("pending", true)), "Async injected failure settled cleanly")
	_check(not bool(async_res.get("ok", true)) and not bool(async_res.get("ready", true)), "Async injected failure returns ok=false, ready=false")
	_check(str(async_res.get("failure_reason", "")) == "injected_async_ring2_failure",
		"Async injected failure reports exact reason (got '%s')" % str(async_res.get("failure_reason", "")))
	_check(not _horizon.has_pending_ring_job(), "No leaked pending async ring job after failure")
	_check(_horizon.get_horizon_root().get_child_count() == 3, "Previous 3 rings still retained after async failure")

	# 8. Recovery commit at macro_near succeeds atomically and restores ready=true!
	var rec_res: Dictionary = _coordinator.rebuild_atomic(MACRO_NEAR_EYE, 320.0)
	_check(bool(rec_res.get("ok", false)) and bool(rec_res.get("ready", false)),
		"Recovery rebuild at macro_near succeeded (err='%s')" % str(rec_res.get("failure_reason", "")))
	_check(int(rec_res.get("ring_count", 0)) == 3, "Recovery produced 3 valid rings")
	_check(int(rec_res.get("total_triangles", 0)) >= 1 and int(rec_res.get("total_triangles", 0)) <= MAX_HORIZON_TRIS,
		"Recovery triangles within 1..120000")
	_check(_horizon.is_geometry_ready(MACRO_NEAR_EYE), "Horizon ready for macro_near after recovery")
	_check(_coordinator.is_ready(MACRO_NEAR_EYE), "HorizonCoordinator ready for macro_near after recovery")
	_check(not _horizon.is_geometry_ready(macro_far_eye), "Old macro_far anchor no longer passes as current after macro_near commit")

	# 9. Teardown & strict zero orphan-node / zero RID leak check.
	_coordinator.shutdown()
	_coordinator = null
	_horizon.detach_from_world()
	_horizon.free()
	_horizon = null
	_wg.free()
	_wg = null
	_stage.free()
	_stage = null

	await process_frame
	await process_frame

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - _baseline_orphans
	var final_render_objects: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var render_delta: int = final_render_objects - _baseline_render_objects
	_check(orphan_delta == 0, "Zero orphan node leaks after teardown (delta=%d)" % orphan_delta)
	_check(render_delta == 0, "Zero RenderingServer object/RID leaks after teardown (delta=%d)" % render_delta)

	if _failures.is_empty():
		print("PASS headless_v5_01_horizon: %d/%d checks passed (0 orphan leaks, 0 RID leaks)" % [_checks, _checks])
		quit(0)
	else:
		printerr("FAIL headless_v5_01_horizon: %d/%d checks failed" % [_failures.size(), _checks])
		quit(1)

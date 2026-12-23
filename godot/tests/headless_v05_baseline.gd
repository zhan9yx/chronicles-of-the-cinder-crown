extends SceneTree

## Headless v0.4 Quantitative Geometry Baseline & Camera Probe Harness (WP-050-C).
##
## Boots the real v0.4 production world (`res://scenes/seed_world_main.tscn`),
## runs `SeedReliefProbe.capture_geometry_metrics(root, cameras)` over real
## scene-tree triangles (MeshInstance3D, recovered MultiMeshInstance3D,
## CollisionShape3D), prints the verifiable Markdown + JSON baseline, saves
## `user://v04_relief_baseline.json`, and verifies clean zero-leak teardown.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v05_baseline.gd

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const PROBES_JSON_PATH: String = "res://data/relief_camera_probes.json"
const BASELINE_OUT_PATH: String = "user://v04_relief_baseline.json"
const HORIZON_TIMEOUT_MS: int = 60000
const REQUIRED_CAMERA_IDS: Array[String] = ["H1", "H2", "H3", "V1", "V2", "V3", "V4", "V5", "V6", "V7"]
const MANDATORY_LANDMARKS: Array[String] = ["L18", "L20", "L17", "L19", "L08"]

var _phase: int = 0
var _phys_frames: int = 0
var _horizon_deadline_ms: int = 0
var _teardown_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _orphan_baseline: int = 0
var _root_children_baseline: int = 0
var _world: SeedWorldMain = null
var _metrics: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v05_baseline: " + msg)


func _physics_process(_delta: float) -> bool:
	match _phase:
		0:
			_phase_boot_world()
			_horizon_deadline_ms = Time.get_ticks_msec() + HORIZON_TIMEOUT_MS
			_phase = 1
		1:
			_phys_frames += 1
			if _phys_frames < 15:
				return false
			# Budgeted generation may still be building the initial ring set.
			# Keep the real camera focus and let the normal streamer publish it.
			var hz: Horizon = _world.get_v5_horizon() if is_instance_valid(_world) else null
			if not is_instance_valid(hz):
				_check(false, "Missing live Horizon controller")
			elif hz.is_geometry_ready():
				_phase_run_probe_and_verify()
			elif Time.get_ticks_msec() >= _horizon_deadline_ms:
				_check(false, "Horizon geometry timeout after %d ms, pending=%s stats=%s" % [HORIZON_TIMEOUT_MS, hz.has_pending_ring_job(), hz.get_ring_stats()])
			else:
				_world.pump_visual_work(4.0)
				return false
			_phase_teardown()
			_phase = 2
			_teardown_frames = 0
		2:
			_teardown_frames += 1
			if _teardown_frames >= 3:
				_phase_verify_zero_leaks_and_quit()
				_phase = 3
	return false


func _phase_boot_world() -> void:
	_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_root_children_baseline = root.get_child_count()

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Failed to load " + WORLD_SCENE_PATH)
	if packed == null:
		return

	_world = packed.instantiate() as SeedWorldMain
	_check(_world != null, "Failed to instantiate SeedWorldMain")
	if _world == null:
		return

	_world.configure_launch({
		"quality_tier": "High",
		"world_seed": 20261221,
		"selected_character_id": "race_morningstar_human",
	})
	root.add_child(_world)


func _phase_run_probe_and_verify() -> void:
	_check(_world != null and is_instance_valid(_world), "SeedWorldMain not mounted")
	if _world == null or not is_instance_valid(_world):
		return

	# 1. Load and validate authoritative camera probe registry
	var registry: Dictionary = SeedReliefProbe.load_camera_probes(PROBES_JSON_PATH)
	_check(bool(registry.get("ok", false)), "Failed to load camera probes from " + PROBES_JSON_PATH)
	var cameras: Array = registry.get("cameras", []) as Array
	_check(cameras.size() >= 10, "Expected >= 10 camera probes (H1-H3, V1-V7), got %d" % cameras.size())

	var seen_cam_ids: Dictionary = {}
	for c_raw: Variant in cameras:
		if c_raw is Dictionary:
			var c: Dictionary = c_raw as Dictionary
			var cid: String = str(c.get("id", ""))
			seen_cam_ids[cid] = true
			_check(c.has("pos") and c.has("look_at") and c.has("fov_deg") and c.has("far_m") and c.has("target_landmarks") and c.has("purpose"), "Camera entry %s missing required fields" % cid)
	for req_id: String in REQUIRED_CAMERA_IDS:
		_check(seen_cam_ids.has(req_id), "Required camera probe missing: " + req_id)

	# 2. Run real-mesh geometry & camera baseline probe
	var opts: Dictionary = {
		"pilot_region_xz": registry.get("pilot_region_xz", SeedReliefProbe.DEFAULT_PILOT_BOUNDS_XZ),
		"south_bluff_region_xz": registry.get("south_bluff_region_xz", SeedReliefProbe.DEFAULT_SOUTH_BLUFF_BOUNDS_XZ),
		"protected_flat_exclusions": registry.get("protected_flat_exclusions", []),
		"grid_step_m": 2.0,
		"flat_tolerance_m": 0.15,
		"skyline_azimuth_bins": 48,
		"depth_raster_cols": 32,
		"depth_raster_rows": 16,
		"exclude_protected_flat_zones": true,
	}
	_metrics = SeedReliefProbe.capture_geometry_metrics(_world, cameras, opts)
	_check(bool(_metrics.get("ok", false)), "SeedReliefProbe.capture_geometry_metrics returned ok=false")

	# 3. Verify real non-zero scene triangle counts across core geometry classes
	var sg: Dictionary = _metrics.get("scene_geometry", {}) as Dictionary
	var tris_cat: Dictionary = sg.get("triangles_by_category", {}) as Dictionary
	var total_tris: int = int(sg.get("total_triangles", 0))
	_check(total_tris > 10000, "Expected >10,000 real triangles in live v0.4 scene (got %d)" % total_tris)
	_check(int(tris_cat.get("terrain", 0)) > 0, "Expected non-zero real terrain triangles")
	_check(int(tris_cat.get("horizon", 0)) > 0, "Expected non-zero real horizon triangles")
	_check(int(tris_cat.get("city_slab", 0)) > 0, "Expected non-zero real city_slab triangles")
	_check(int(tris_cat.get("landmark", 0)) > 0, "Expected non-zero real landmark triangles")
	_check(int(tris_cat.get("building", 0)) > 0, "Expected non-zero real building triangles")
	_check(int(sg.get("total_colliders", 0)) > 0, "Expected non-zero real CollisionShape3D colliders")

	# 4. Verify live Camera3D detection
	var live_cam: Dictionary = _metrics.get("live_camera", {}) as Dictionary
	_check(bool(live_cam.get("found", false)), "Live Camera3D not found in SeedWorldMain")
	_check(float(live_cam.get("fov_deg", 0.0)) > 30.0, "Live Camera3D FOV invalid")
	_check(float(live_cam.get("far_m", 0.0)) >= 400.0, "Live Camera3D far_m invalid")

	# 5. Verify pilot elevation, contiguous flat plane & slope distribution
	var pe: Dictionary = _metrics.get("pilot_elevation", {}) as Dictionary
	_check(int(pe.get("sample_count", 0)) > 1000, "Expected >1000 walkable pilot samples (got %d)" % int(pe.get("sample_count", 0)))
	_check(float(pe.get("min_y", 0.0)) <= float(pe.get("p10_y", 0.0)) and float(pe.get("p10_y", 0.0)) <= float(pe.get("p50_y", 0.0)), "Pilot elevation quantiles out of order")
	_check(float(pe.get("p50_y", 0.0)) <= float(pe.get("p90_y", 0.0)) and float(pe.get("p90_y", 0.0)) <= float(pe.get("max_y", 0.0)), "Pilot elevation upper quantiles out of order")

	var fp: Dictionary = _metrics.get("contiguous_flat_plane", {}) as Dictionary
	_check(float(fp.get("largest_raw_m2", 0.0)) > 1000.0, "Expected non-trivial v0.4 flat terrace area in pilot region (got %.1f m2)" % float(fp.get("largest_raw_m2", 0.0)))
	_check(float(fp.get("largest_open_nonprotected_m2", 0.0)) > 0.0, "Expected positive non-protected flat area measurement")

	var sd: Dictionary = _metrics.get("slope_distribution", {}) as Dictionary
	var slope_sum: float = float(sd.get("pct_flat_lt_10deg", 0.0)) + float(sd.get("pct_moderate_10_45deg", 0.0)) + float(sd.get("pct_cliff_ge_45deg", 0.0))
	_check(slope_sum >= 99.0 and slope_sum <= 101.0, "Pilot slope percentages must sum to ~100%% (got %.2f%%)" % slope_sum)

	# 6. Verify real building grounding gap probe
	var bg: Dictionary = _metrics.get("building_grounding", {}) as Dictionary
	var bg_pilot: Dictionary = bg.get("pilot", {}) as Dictionary
	var bg_all: Dictionary = bg.get("all_visible", {}) as Dictionary
	_check(int(bg_pilot.get("building_count", 0)) > 0, "Expected >=1 measured pilot building")
	_check(int(bg_all.get("building_count", 0)) >= int(bg_pilot.get("building_count", 0)), "All visible building count must be >= pilot building count")

	# 7. Verify all 10 camera raycast probes & mandatory landmarks
	var cam_reports: Array = _metrics.get("cameras", []) as Array
	_check(cam_reports.size() == cameras.size(), "Camera report count mismatch (%d vs %d)" % [cam_reports.size(), cameras.size()])
	for crep_raw: Variant in cam_reports:
		var crep: Dictionary = crep_raw as Dictionary
		var cid: String = str(crep.get("id", ""))
		var bins: Array = crep.get("skyline_azimuth_bins", []) as Array
		_check(bins.size() == 48, "Camera %s expected 48 skyline azimuth bins (got %d)" % [cid, bins.size()])
		_check(float(crep.get("horizon_peak_elev_deg", -99.0)) > -20.0, "Camera %s failed to intersect any real horizon/terrain triangles" % cid)
		var lms: Dictionary = crep.get("landmarks", {}) as Dictionary
		for mlid: String in MANDATORY_LANDMARKS:
			_check(lms.has(mlid), "Camera %s missing mandatory landmark occlusion report for %s" % [cid, mlid])

	# 8. Save machine-readable JSON to user://v04_relief_baseline.json and verify round-trip
	var json_str: String = JSON.stringify(_metrics, "  ")
	var f: FileAccess = FileAccess.open(BASELINE_OUT_PATH, FileAccess.WRITE)
	_check(f != null, "Failed to open %s for writing" % BASELINE_OUT_PATH)
	if f != null:
		f.store_string(json_str)
		f.close()
	_check(FileAccess.file_exists(BASELINE_OUT_PATH), "Baseline JSON missing on disk: " + BASELINE_OUT_PATH)
	if FileAccess.file_exists(BASELINE_OUT_PATH):
		var reparsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(BASELINE_OUT_PATH))
		_check(reparsed is Dictionary and bool((reparsed as Dictionary).get("ok", false)), "Saved baseline JSON failed round-trip parse")

	# 9. Print human-readable Markdown summary and full verifiable JSON to stdout
	var md: String = SeedReliefProbe.format_markdown_summary(_metrics)
	_check(not md.is_empty(), "format_markdown_summary returned empty string")
	print(md)
	print("V04_RELIEF_BASELINE_OUT_PATH ", ProjectSettings.globalize_path(BASELINE_OUT_PATH))
	print("V04_RELIEF_BASELINE_JSON_BEGIN")
	print(JSON.stringify(_metrics))
	print("V04_RELIEF_BASELINE_JSON_END")


func _phase_teardown() -> void:
	if _world != null and is_instance_valid(_world):
		_world.cleanup()
		if _world.get_parent() != null:
			_world.get_parent().remove_child(_world)
		_world.free()
	_world = null
	_metrics.clear()


func _phase_verify_zero_leaks_and_quit() -> void:
	var root_children_after: int = root.get_child_count()
	_check(root_children_after == _root_children_baseline, "Root child leak detected: before=%d after=%d" % [_root_children_baseline, root_children_after])

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _orphan_baseline
	_check(orphan_delta == 0, "Orphan node leak detected: delta=%d (before=%d after=%d)" % [orphan_delta, _orphan_baseline, orphans_after])

	if _failures.is_empty():
		print("PASS headless_v05_baseline checks=%d orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v05_baseline failures=%d checks=%d" % [_failures.size(), _checks])
		quit(1)

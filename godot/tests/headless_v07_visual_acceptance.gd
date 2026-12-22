extends SceneTree

## WP-070-V Honest Live v0.7.0 Visual & Geometry Acceptance Suite.
##
## Strictly executes under `godot --headless --path godot --script res://tests/headless_v07_visual_acceptance.gd`.
## Boots the FULL live integrated `SeedWorldMain` (`seed_world_main.tscn`) under ONE immutable
## `SiteRevision`, settles each locked benchmark camera (`H1`, `H2`, `H3`, `Market`) using the
## EXACT same `request_visual_focus` / `pump_visual_work` / `get_visual_readiness` wait path as
## live gameplay and `SeedNativeVisualCapture`, and verifies:
## - Locked original H1, H2, H3, Market coordinates & FOV verbatim across probes & tour JSON
## - `SeedVisualCompositionProbe` + `SeedGeometryWitness` dual-witness verification
## - Preserved H3 visual thresholds (roof >= 15%, building+citadel >= 30%, blank wall <= 8%,
##   depth layers >= 4, Citadel height [18%, 30%], L18/L20 crown visibility >= 75%)
## - Horizon P95 silhouette error <= 2.0 px vs 0.65 px Rust reference (H2 & H3)
## - `SeedHydroStructureAudit` H1 checks & `0` simplified primitive foreground proxies within 45 m
## - `0` road-boulder intrusions, `max_citadel_axis_ratio <= 1.001`, legacy flat harbor planes
##   retired, `0` double fog, and strictly honest `native_visual_pending: true` +
##   `native_gpu_performance_pending: true` under headless Dummy (zero fake visual sign-off!).

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const PROBES_JSON_PATH: String = "res://data/relief_camera_probes.json"
const TOUR_JSON_PATH: String = "res://data/visual_tour_v07.json"
const TEST_WORLD_SEED: int = 20261221
const TARGET_CAMERAS: Array[String] = ["H1", "H2", "H3", "Market"]

const THRESHOLD_H3_ROOF_AREA_PCT: float = 15.0
const THRESHOLD_H3_BUILDING_CITADEL_PCT: float = 30.0
const THRESHOLD_H3_MAX_BLANK_WALL_PCT: float = 8.0
const THRESHOLD_H3_MIN_DEPTH_LAYERS: int = 4
const THRESHOLD_H3_CITADEL_HEIGHT_MIN_PCT: float = 18.0
const THRESHOLD_H3_CITADEL_HEIGHT_MAX_PCT: float = 30.0
const THRESHOLD_H3_L18_L20_VIS_PCT: float = 75.0
const THRESHOLD_HORIZON_P95_PX: float = 2.0

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _world: SeedWorldMain = null
var _cameras_by_id: Dictionary = {}
var _cam_idx: int = 0
var _cam_focus_requested: bool = false
var _settle_ticks: int = 0
var _per_camera_metrics: Dictionary = {}
var _horizon_p95_by_cam: Dictionary = {}
var _foreground_proxy_details: Array[String] = []
var _hydro_h1_report: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v07_visual_acceptance: " + msg)


func _percentile(values: Array[float], p: float) -> float:
	if values.is_empty():
		return 0.0
	var s: Array[float] = values.duplicate()
	s.sort()
	var idx: int = clampi(int(ceil(float(s.size()) * p)) - 1, 0, s.size() - 1)
	return s[idx]


func _vec3_arr_close(a: Array, b: Array, eps: float = 0.001) -> bool:
	if a.size() < 3 or b.size() < 3:
		return false
	return absf(float(a[0]) - float(b[0])) <= eps \
		and absf(float(a[1]) - float(b[1])) <= eps \
		and absf(float(a[2]) - float(b[2])) <= eps


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_boot_live_world()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_settle_and_measure_camera()
		2:
			_phase_2_evaluate_thresholds_and_print_summary()
			_phase = 3
			_wait_frames = 2
		3:
			_phase_3_teardown_and_finish()
			_phase = 4
	return false


func _phase_0_boot_live_world() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Must execute strictly --headless (display=%s)" % DisplayServer.get_name()
	)
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Compiled Rust SeedWorldGenNode present")
	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "Compiled Rust SeedMicroLandscapeNode present")
	_check(ClassDB.class_exists(&"SeedRuntimeNode"), "Compiled Rust SeedRuntimeNode present")

	var registry: Dictionary = SeedReliefProbe.load_camera_probes(PROBES_JSON_PATH)
	_check(bool(registry.get("ok", false)), "Loaded camera probes from " + PROBES_JSON_PATH)
	for c_raw: Variant in (registry.get("cameras", []) as Array):
		if c_raw is Dictionary:
			var cd: Dictionary = c_raw as Dictionary
			_cameras_by_id[str(cd.get("id", ""))] = cd

	# Verify locked H1/H2/H3/Market parity verbatim against visual_tour_v07.json & SeedCityCompositionRuntime
	var tour_raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(TOUR_JSON_PATH)) if FileAccess.file_exists(TOUR_JSON_PATH) else null
	var tour_cams: Dictionary = {}
	if tour_raw is Dictionary:
		for tc_v: Variant in ((tour_raw as Dictionary).get("cameras", []) as Array):
			if tc_v is Dictionary:
				var tcd: Dictionary = tc_v as Dictionary
				tour_cams[str(tcd.get("id", ""))] = tcd

	for cid: String in TARGET_CAMERAS:
		_check(_cameras_by_id.has(cid), "Locked camera probe present in probes JSON: %s" % cid)
		_check(tour_cams.has(cid), "Locked camera present in visual_tour_v07.json: %s" % cid)
		if _cameras_by_id.has(cid) and tour_cams.has(cid) and SeedCityCompositionRuntime.LOCKED_HERO_CAMERAS.has(cid):
			var ref_c: Dictionary = SeedCityCompositionRuntime.LOCKED_HERO_CAMERAS[cid] as Dictionary
			var pr_c: Dictionary = _cameras_by_id[cid] as Dictionary
			var tr_c: Dictionary = tour_cams[cid] as Dictionary
			_check(
				_vec3_arr_close(pr_c.get("pos", []) as Array, ref_c["pos"] as Array)
				and _vec3_arr_close(pr_c.get("look_at", []) as Array, ref_c["look_at"] as Array)
				and absf(float(pr_c.get("fov_deg", 0.0)) - float(ref_c["fov_deg"])) <= 0.001,
				"Camera '%s' in relief_camera_probes.json matches locked verbatim coordinates" % cid
			)
			_check(
				_vec3_arr_close(tr_c.get("pos", []) as Array, ref_c["pos"] as Array)
				and _vec3_arr_close(tr_c.get("look_at", []) as Array, ref_c["look_at"] as Array)
				and absf(float(tr_c.get("fov_deg", 0.0)) - float(ref_c["fov_deg"])) <= 0.001,
				"Camera '%s' in visual_tour_v07.json matches locked verbatim coordinates" % cid
			)

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded live scene " + WORLD_SCENE_PATH)
	if packed == null:
		_phase = 3
		return

	_world = packed.instantiate() as SeedWorldMain
	_check(_world != null, "Instantiated SeedWorldMain")
	if _world == null:
		_phase = 3
		return

	_world.configure_launch({
		"generator_version": 5,
		"quality_tier": "High",
		"world_seed": TEST_WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"visual_style_preset": "B",
	})
	root.add_child(_world)


func _phase_1_settle_and_measure_camera() -> void:
	if _world == null or not is_instance_valid(_world):
		_phase = 2
		return

	if _cam_idx == 0 and not _cam_focus_requested and _settle_ticks == 0:
		_world.set_process(false)
		_world.set_physics_process(false)

	if _cam_idx >= TARGET_CAMERAS.size():
		_phase = 2
		_wait_frames = 1
		return

	var cid: String = TARGET_CAMERAS[_cam_idx]
	var cam_dict: Dictionary = _cameras_by_id.get(cid, {}) as Dictionary
	if cam_dict.is_empty():
		_cam_idx += 1
		_cam_focus_requested = false
		_settle_ticks = 0
		return

	var pos_a: Array = cam_dict.get("pos", [0.0, 0.0, 0.0]) as Array
	var look_a: Array = cam_dict.get("look_at", [0.0, 0.0, -10.0]) as Array
	var cam_pos := Vector3(float(pos_a[0]), float(pos_a[1]), float(pos_a[2]))
	var cam_look := Vector3(float(look_a[0]), float(look_a[1]), float(look_a[2]))
	var fov_deg: float = float(cam_dict.get("fov_deg", 72.0))

	# Use the EXACT unified streaming & refinement wait path shared by live play & SeedNativeVisualCapture
	if not _cam_focus_requested:
		var cam_xf := Transform3D(Basis.IDENTITY, cam_pos).looking_at(cam_look, Vector3.UP)
		_world.request_visual_focus(cam_xf, fov_deg, Vector2i(1280, 720))
		_cam_focus_requested = true
		_settle_ticks = 0

	var pump_res: Dictionary = _world.pump_visual_work(4.0)
	_settle_ticks += 1
	var rd: Dictionary = _world.get_visual_readiness()
	var ready_now: bool = bool(rd.get("ready", false)) and (not _world.has_pending_visual_work())
	if not ready_now and _settle_ticks < 600:
		if int(pump_res.get("base_committed", 0)) == 0 and int(pump_res.get("staging_finalized", 0)) == 0:
			OS.delay_msec(15)
		return

	var col_h: Dictionary = rd.get("collision_handoff", {}) as Dictionary if (rd.get("collision_handoff", null) is Dictionary) else {}
	var missing_col: int = int(col_h.get("missing_collider_tiles", -1))
	_check(ready_now, "[%s] Unified streaming & refinement readiness converged (ticks=%d)" % [cid, _settle_ticks])
	_check(missing_col == 0, "[%s] 0 missing collision tiles at settled camera (got %d)" % [cid, missing_col])

	# Recenter Horizon rings around THIS camera cleanly
	var hz: Horizon = _world.get_v5_horizon()
	if hz != null and is_instance_valid(hz):
		hz._v5_fov_y_deg = fov_deg
		hz.rebuild_relief_rings_atomic(cam_pos, 256.0)

	# 1. Honest SeedVisualCompositionProbe measurement at 160x90
	var comp: Dictionary = SeedVisualCompositionProbe.measure_composition(_world, cam_dict, {
		"width": 160,
		"height": 90,
	})
	_check(bool(comp.get("ok", false)), "[%s] SeedVisualCompositionProbe.measure_composition succeeded" % cid)
	var cls_pcts: Dictionary = comp.get("visible_pct_by_semantic_class", {}) as Dictionary
	var sum_pct: float = 0.0
	for k: String in SeedVisualCompositionProbe.SEMANTIC_CLASS_NAMES:
		sum_pct += float(cls_pcts.get(k, 0.0))
	_check(sum_pct >= 99.5 and sum_pct <= 100.5, "[%s] Composition semantic classes sum to ~100%% (got %.2f%%)" % [cid, sum_pct])

	# 2. Honest SeedGeometryWitness measurement at 96x54 (pixel-level witness provenance)
	var witness: Dictionary = SeedGeometryWitness.measure_visible_geometry(_world, cam_dict, {
		"width": 96,
		"height": 54,
	})
	_check(
		bool(witness.get("ok", false)) and str(witness.get("schema", "")) == "seed_geometry_witness_v1",
		"[%s] SeedGeometryWitness.measure_visible_geometry succeeded" % cid
	)
	var w_cls: Dictionary = witness.get("visible_pct_by_semantic_class", {}) as Dictionary
	var w_sum: float = 0.0
	for k2: String in SeedVisualCompositionProbe.SEMANTIC_CLASS_NAMES:
		w_sum += float(w_cls.get(k2, 0.0))
	_check(w_sum >= 99.5 and w_sum <= 100.5, "[%s] GeometryWitness semantic classes sum to ~100%% (got %.2f%%)" % [cid, w_sum])

	# 3. H1 Hydro-Mill structural audit
	if cid == "H1":
		_hydro_h1_report = SeedHydroStructureAudit.audit_h1_scene(_world, cam_dict)
		_check(
			int(_hydro_h1_report.get("duplicate_whole_gate_count", -1)) == 0,
			"[H1] SeedHydroStructureAudit duplicate_whole_gate_count == 0 (got %d)" % int(_hydro_h1_report.get("duplicate_whole_gate_count", -1))
		)

	# 4. Measure real Horizon P95 silhouette error vs 0.65 px Rust reference for H2 & H3
	var hz_p95_px: float = -1.0
	if cid in ["H2", "H3"] and hz != null and is_instance_valid(hz):
		hz_p95_px = _measure_horizon_p95_px(hz, cam_dict)
		_horizon_p95_by_cam[cid] = hz_p95_px

	# 5. Check for simplified primitive foreground proxies within 45 m of camera
	var cam_proxies: Array[String] = _find_simplified_foreground_proxies(_world, cam_pos, 45.0)
	for pr: String in cam_proxies:
		var tagged: String = "%s:%s" % [cid, pr]
		if not _foreground_proxy_details.has(tagged):
			_foreground_proxy_details.append(tagged)

	_per_camera_metrics[cid] = {
		"settle_ticks": _settle_ticks,
		"roof_area_pct": snappedf(float(comp.get("roof_area_pct", 0.0)), 0.01),
		"full_frame_roof_area_pct": snappedf(float(comp.get("full_frame_roof_area_pct", 0.0)), 0.01),
		"building_and_citadel_pct": snappedf(float(comp.get("building_and_citadel_pct", 0.0)), 0.01),
		"max_contiguous_blank_wall_pct": snappedf(float(comp.get("max_contiguous_blank_wall_pct", 0.0)), 0.01),
		"total_blank_wall_pct": snappedf(float(comp.get("total_blank_wall_pct", 0.0)), 0.01),
		"bare_paving_pct": snappedf(float(comp.get("bare_paving_pct", 0.0)), 0.01),
		"true_building_roof_depth_layers": int(comp.get("true_building_roof_depth_layers", 0)),
		"true_building_depth_bands_m": comp.get("true_building_depth_bands_m", []),
		"citadel_screen_height_pct": snappedf(float(comp.get("citadel_screen_height_pct", 0.0)), 0.01),
		"l18_l20_crown_visibility_pct": snappedf(float(comp.get("l18_l20_crown_visibility_pct", 0.0)), 0.01),
		"horizon_p95_px": snappedf(hz_p95_px, 0.001) if hz_p95_px >= 0.0 else null,
		"geometry_witness": {
			"roof_area_pct": snappedf(float(witness.get("roof_area_pct", 0.0)), 0.01),
			"building_and_citadel_pct": snappedf(float(witness.get("building_and_citadel_pct", 0.0)), 0.01),
			"citadel_screen_height_pct": snappedf(float(witness.get("citadel_screen_height_pct", 0.0)), 0.01),
			"true_building_roof_depth_layers": int(witness.get("true_building_roof_depth_layers", 0)),
			"max_contiguous_blank_wall_pct": snappedf(float(witness.get("max_contiguous_blank_wall_pct", 0.0)), 0.01),
			"visible_buildings_count": int((witness.get("scene_stats", {}) as Dictionary).get("visible_buildings_count", 0)),
			"multimesh_roof_pixels_recovered": int((witness.get("scene_stats", {}) as Dictionary).get("multimesh_roof_pixels_recovered", 0)),
		},
	}

	_cam_idx += 1
	_cam_focus_requested = false
	_settle_ticks = 0


func _measure_horizon_p95_px(hz: Horizon, cam_dict: Dictionary) -> float:
	var pos_a: Array = cam_dict.get("pos", [0.0, 0.0, 0.0]) as Array
	var cam_pos := Vector3(float(pos_a[0]), float(pos_a[1]), float(pos_a[2]))
	var fov_y: float = float(cam_dict.get("fov_deg", 72.0))
	var proj_factor: float = 1080.0 / (2.0 * tan(deg_to_rad(fov_y * 0.5)))

	var sky_cfg: Dictionary = cam_dict.duplicate(true)
	sky_cfg["azimuth_bins"] = 144

	var hz_root: Node3D = hz.get_horizon_root()
	if hz_root == null or not is_instance_valid(hz_root):
		return 999.0
	var live_sky: Dictionary = SeedReliefSkyline.analyze_skyline(hz_root, sky_cfg)

	var ref_stage := Node3D.new()
	ref_stage.name = "V07VisualAcceptanceHorizonRef"
	root.add_child(ref_stage)
	var prev_fov: float = hz._v5_fov_y_deg
	var saved_opts: Dictionary = hz._v5_last_rust_options_by_ring.duplicate(true)
	hz._v5_fov_y_deg = fov_y
	for spec: Dictionary in Horizon.V5_RING_SPECS:
		var ridx: int = int(spec["ring_index"])
		var eff_inner: float = 256.0 if ridx == 1 else float(spec["inner_m"])
		var res: Dictionary = hz._try_build_rust_relief_horizon(spec, cam_pos, eff_inner, 0.65)
		var verts: PackedVector3Array = res.get("positions", PackedVector3Array()) as PackedVector3Array
		var idx: PackedInt32Array = res.get("indices", PackedInt32Array()) as PackedInt32Array
		if verts.is_empty() or idx.is_empty():
			continue
		var mi := MeshInstance3D.new()
		mi.name = "HorizonRing%d_Ref" % ridx
		mi.set_meta("relief_category", "horizon")
		mi.set_meta("horizon_ring_index", ridx)
		var arr: Array = []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = verts
		arr[Mesh.ARRAY_NORMAL] = res.get("normals", PackedVector3Array())
		arr[Mesh.ARRAY_INDEX] = idx
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		mi.mesh = am
		ref_stage.add_child(mi)
	hz._v5_fov_y_deg = prev_fov
	hz._v5_last_rust_options_by_ring = saved_opts

	var ref_sky: Dictionary = SeedReliefSkyline.analyze_skyline(ref_stage, sky_cfg)
	ref_stage.get_parent().remove_child(ref_stage)
	ref_stage.free()

	var ref_bins: Array = ref_sky.get("bins", []) as Array
	var live_bins: Array = live_sky.get("bins", []) as Array
	var errs: Array[float] = []
	var n: int = mini(ref_bins.size(), live_bins.size())
	for bi: int in range(n):
		var er: float = float((ref_bins[bi] as Dictionary).get("horizon_elev_deg", -90.0))
		var et: float = float((live_bins[bi] as Dictionary).get("horizon_elev_deg", -90.0))
		if er > -45.0 and et > -45.0:
			errs.append(deg_to_rad(absf(er - et)) * proj_factor)
	return _percentile(errs, 0.95)


func _find_simplified_foreground_proxies(world_root: Node, cam_pos: Vector3, radius_m: float) -> Array[String]:
	var found: Array[String] = []
	var stack: Array[Node] = [world_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.visible and mi.is_visible_in_tree() and mi.mesh != null:
				var is_prim_proxy: bool = (
					mi.mesh is BoxMesh
					or mi.mesh is CylinderMesh
					or mi.mesh is PrismMesh
					or mi.mesh is CapsuleMesh
				)
				if is_prim_proxy:
					var d_m: float = mi.global_position.distance_to(cam_pos)
					if d_m <= radius_m:
						var p_str: String = str(mi.get_path())
						var lower_p: String = p_str.to_lower()
						if (
							not lower_p.contains("player")
							and not lower_p.contains("instantcombatfx")
							and not lower_p.contains("interactfocusring")
							and not lower_p.contains("vfxpool")
							and not lower_p.contains("debug")
						):
							found.append("%s(%s@%.1fm)" % [str(mi.name), mi.mesh.get_class(), d_m])
		for ch: Node in cur.get_children():
			stack.append(ch)
	return found


func _phase_2_evaluate_thresholds_and_print_summary() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	var v6_st: Dictionary = _world.get_v6_composition_status()
	var rel: Dictionary = _world.get_v07_release_status()
	var road_boulders: int = int(v6_st.get("road_boulder_intrusions", -1))
	var h3: Dictionary = _per_camera_metrics.get("H3", {}) as Dictionary
	var h2_p95: float = float(_horizon_p95_by_cam.get("H2", 999.0))
	var h3_p95: float = float(_horizon_p95_by_cam.get("H3", 999.0))
	var worst_hz_p95: float = maxf(h2_p95, h3_p95)

	var h3_roof: float = float(h3.get("roof_area_pct", 0.0))
	var h3_bldg_cit: float = float(h3.get("building_and_citadel_pct", 0.0))
	var h3_blank_wall: float = float(h3.get("max_contiguous_blank_wall_pct", 100.0))
	var h3_layers: int = int(h3.get("true_building_roof_depth_layers", 0))
	var h3_cit_h: float = float(h3.get("citadel_screen_height_pct", 0.0))
	var h3_crown_vis: float = float(h3.get("l18_l20_crown_visibility_pct", 0.0))

	# Locked original H3 visual composition thresholds (NEVER relaxed!)
	var geom_failures: Array[Dictionary] = []
	if h3_roof < THRESHOLD_H3_ROOF_AREA_PCT:
		geom_failures.append({"id": "h3_roof_area_pct", "camera_id": "H3", "measured": h3_roof, "threshold": ">= %.1f" % THRESHOLD_H3_ROOF_AREA_PCT})
	if h3_bldg_cit < THRESHOLD_H3_BUILDING_CITADEL_PCT:
		geom_failures.append({"id": "h3_building_and_citadel_pct", "camera_id": "H3", "measured": h3_bldg_cit, "threshold": ">= %.1f" % THRESHOLD_H3_BUILDING_CITADEL_PCT})
	if h3_blank_wall > THRESHOLD_H3_MAX_BLANK_WALL_PCT:
		geom_failures.append({"id": "h3_max_contiguous_blank_wall_pct", "camera_id": "H3", "measured": h3_blank_wall, "threshold": "<= %.1f" % THRESHOLD_H3_MAX_BLANK_WALL_PCT})
	if h3_layers < THRESHOLD_H3_MIN_DEPTH_LAYERS:
		geom_failures.append({"id": "h3_true_building_roof_depth_layers", "camera_id": "H3", "measured": h3_layers, "threshold": ">= %d" % THRESHOLD_H3_MIN_DEPTH_LAYERS})
	if h3_cit_h < THRESHOLD_H3_CITADEL_HEIGHT_MIN_PCT or h3_cit_h > THRESHOLD_H3_CITADEL_HEIGHT_MAX_PCT:
		geom_failures.append({"id": "h3_citadel_screen_height_pct", "camera_id": "H3", "measured": h3_cit_h, "threshold": "[%.1f, %.1f]" % [THRESHOLD_H3_CITADEL_HEIGHT_MIN_PCT, THRESHOLD_H3_CITADEL_HEIGHT_MAX_PCT]})
	if h3_crown_vis < THRESHOLD_H3_L18_L20_VIS_PCT:
		geom_failures.append({"id": "h3_l18_l20_crown_visibility_pct", "camera_id": "H3", "measured": h3_crown_vis, "threshold": ">= %.1f" % THRESHOLD_H3_L18_L20_VIS_PCT})
	if worst_hz_p95 > THRESHOLD_HORIZON_P95_PX:
		geom_failures.append({"id": "horizon_p95_px", "camera_id": "H2/H3", "measured": snappedf(worst_hz_p95, 0.001), "threshold": "<= %.1f" % THRESHOLD_HORIZON_P95_PX})

	_check(h3_roof >= THRESHOLD_H3_ROOF_AREA_PCT, "H3 roof_area_pct >= %.1f%% (got %.2f%%)" % [THRESHOLD_H3_ROOF_AREA_PCT, h3_roof])
	_check(h3_bldg_cit >= THRESHOLD_H3_BUILDING_CITADEL_PCT, "H3 building_and_citadel_pct >= %.1f%% (got %.2f%%)" % [THRESHOLD_H3_BUILDING_CITADEL_PCT, h3_bldg_cit])
	_check(h3_blank_wall <= THRESHOLD_H3_MAX_BLANK_WALL_PCT, "H3 max_contiguous_blank_wall_pct <= %.1f%% (got %.2f%%)" % [THRESHOLD_H3_MAX_BLANK_WALL_PCT, h3_blank_wall])
	_check(h3_layers >= THRESHOLD_H3_MIN_DEPTH_LAYERS, "H3 true_building_roof_depth_layers >= %d (got %d)" % [THRESHOLD_H3_MIN_DEPTH_LAYERS, h3_layers])
	_check(
		h3_cit_h >= THRESHOLD_H3_CITADEL_HEIGHT_MIN_PCT and h3_cit_h <= THRESHOLD_H3_CITADEL_HEIGHT_MAX_PCT,
		"H3 citadel_screen_height_pct in [%.1f%%, %.1f%%] (got %.2f%%)" % [THRESHOLD_H3_CITADEL_HEIGHT_MIN_PCT, THRESHOLD_H3_CITADEL_HEIGHT_MAX_PCT, h3_cit_h]
	)
	_check(h3_crown_vis >= THRESHOLD_H3_L18_L20_VIS_PCT, "H3 l18_l20_crown_visibility_pct >= %.1f%% (got %.2f%%)" % [THRESHOLD_H3_L18_L20_VIS_PCT, h3_crown_vis])
	_check(road_boulders == 0, "road_boulder_intrusions == 0 (got %d)" % road_boulders)
	_check(_foreground_proxy_details.is_empty(), "simplified_foreground_proxies == 0 (got %d: %s)" % [_foreground_proxy_details.size(), str(_foreground_proxy_details)])
	_check(worst_hz_p95 <= THRESHOLD_HORIZON_P95_PX, "Horizon P95 silhouette error <= %.1f px (H2=%.3f px, H3=%.3f px)" % [THRESHOLD_HORIZON_P95_PX, h2_p95, h3_p95])

	# v0.7 Structural, Shoreline & Single-Pass Aerial Closure Gates
	var cit_audit: Dictionary = rel.get("citadel_scale_audit", {}) as Dictionary
	_check(float(cit_audit.get("max_axis_ratio", 99.0)) <= 1.001, "Citadel uniform scale max_axis_ratio <= 1.001 (got %.4f)" % float(cit_audit.get("max_axis_ratio", 99.0)))
	_check(bool(rel.get("legacy_harbor_planes_retired", false)), "Legacy fixed flat harbor planes retired from primary visual path")
	var aer: Dictionary = rel.get("aerial_sync", {}) as Dictionary
	_check(int(aer.get("double_fog_count", -1)) == 0 and int(aer.get("active_fog_passes", -1)) == 1, "Single-source aerial sync active with 0 double fog")

	# Strict Release Honesty Checks (NEVER spoof native GPU verification from headless!)
	_check(not bool(rel.get("native_visual_verified", true)), "Honest headless acceptance keeps native_visual_verified == false")
	_check(bool(rel.get("native_visual_pending", false)), "Honest headless acceptance emits native_visual_pending == true")
	_check(not bool(rel.get("high_60fps_verified", true)), "Honest headless acceptance keeps high_60fps_verified == false")
	_check(bool(rel.get("native_gpu_performance_pending", false)), "Honest headless acceptance emits native_gpu_performance_pending == true")
	_check(str(rel.get("proof_backend", "")) == "dummy_headless", "Headless acceptance reports proof_backend == 'dummy_headless'")

	var summary: Dictionary = {
		"schema_version": "seed_v07_visual_acceptance_summary_v1",
		"world_seed": TEST_WORLD_SEED,
		"site_revision": int(rel.get("site_revision", -1)),
		"style_preset": str(rel.get("style_preset", "B")),
		"proof_backend": str(rel.get("proof_backend", "dummy_headless")),
		"native_godot_forward_plus": false,
		"native_visual_verified": false,
		"native_visual_pending": true,
		"high_60fps_verified": false,
		"native_gpu_performance_pending": true,
		"geometry_verified": _failures.is_empty(),
		"geometry_failures": geom_failures,
		"v7_site_summary": rel.get("v7_site_summary", {}),
		"cameras": _per_camera_metrics,
		"road_boulder_intrusions": road_boulders,
		"simplified_foreground_proxies": _foreground_proxy_details.size(),
		"horizon_p95_px": {"H2": snappedf(h2_p95, 0.001), "H3": snappedf(h3_p95, 0.001), "worst": snappedf(worst_hz_p95, 0.001)},
		"citadel_max_axis_ratio": float(cit_audit.get("max_axis_ratio", 0.0)),
		"legacy_harbor_planes_retired": bool(rel.get("legacy_harbor_planes_retired", false)),
		"retired_legacy_count": int(rel.get("retired_legacy_count", 0)),
		"double_fog_count": int(aer.get("double_fog_count", 0)),
		"hydro_h1_duplicate_whole_gate_count": int(_hydro_h1_report.get("duplicate_whole_gate_count", 0)),
	}
	print("V07_VISUAL_ACCEPTANCE_SUMMARY " + JSON.stringify(summary))


func _phase_3_teardown_and_finish() -> void:
	if _world != null and is_instance_valid(_world):
		_world.cleanup()
		if _world.get_parent() != null:
			_world.get_parent().remove_child(_world)
		_world.free()
	_world = null

	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = after_orphans - _baseline_orphans
	_check(orphan_delta == 0, "0 orphan node leaks on teardown (delta=%d, baseline=%d, after=%d)" % [orphan_delta, _baseline_orphans, after_orphans])

	if _failures.is_empty():
		print("PASS: headless_v07_visual_acceptance (%d/%d checks passed, orphan_delta=%d, native_visual_pending=true)" % [
			_checks, _checks, orphan_delta
		])
		quit(0)
	else:
		printerr("FAIL: headless_v07_visual_acceptance (%d/%d checks passed, %d failed)" % [
			_checks - _failures.size(), _checks, _failures.size()
		])
		quit(1)

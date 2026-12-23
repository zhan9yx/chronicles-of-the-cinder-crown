extends SceneTree

## WP-060-T Honest Live Visual Acceptance Suite (Astra Section 10.1-10.3).
##
## Strictly executes under `godot --headless --path godot --script res://tests/headless_v06_visual_acceptance.gd`.
## Boots the FULL live integrated `SeedWorldMain` (`seed_world_main.tscn`), settles independent
## per-camera near-field terrain + habitat + Horizon around H1, H2, H3, and Market, and runs
## `SeedVisualCompositionProbe.measure_composition(...)` honestly (zero fudged or inflated numbers!).
##
## Enforces Astra Section 10.1-10.3 hard visual composition thresholds:
## - H3 effective roof area >= 15.0%
## - H3 visible building + citadel area >= 30.0%
## - H3 max continuous blank retaining wall <= 8.0%
## - H3 true building / roof depth layers >= 4
## - H3 Citadel crown screen height in [18.0%, 30.0%]
## - H3 L18 / L20 crown visibility >= 75.0%
## - Road-boulder intrusions == 0
## - Simplified foreground proxies == 0
## - Horizon P95 silhouette error <= 2.0 px vs 0.65 px Rust reference

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const PROBES_JSON_PATH: String = "res://data/relief_camera_probes.json"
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
var _settle_ticks: int = 0
var _focus_start_ms: int = 0
var _per_camera_metrics: Dictionary = {}
var _horizon_p95_by_cam: Dictionary = {}
var _foreground_proxy_details: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v06_visual_acceptance: " + msg)


func _percentile(values: Array[float], p: float) -> float:
	if values.is_empty():
		return 0.0
	var s: Array[float] = values.duplicate()
	s.sort()
	var idx: int = clampi(int(ceil(float(s.size()) * p)) - 1, 0, s.size() - 1)
	return s[idx]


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
	for cid: String in TARGET_CAMERAS:
		_check(_cameras_by_id.has(cid), "Camera probe present: %s" % cid)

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
	})
	root.add_child(_world)


func _phase_1_settle_and_measure_camera() -> void:
	if _world == null or not is_instance_valid(_world):
		_phase = 2
		return

	# Pause background runtime stepping on first camera tick for deterministic static capture
	if _cam_idx == 0 and _settle_ticks == 0:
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
		_settle_ticks = 0
		return

	var pos_a: Array = cam_dict.get("pos", [0.0, 0.0, 0.0]) as Array
	var cam_pos := Vector3(float(pos_a[0]), float(pos_a[1]), float(pos_a[2]))

	# Base tiles alone leave the old camera's building LOD, skirts and
	# collision handoff in the scene. Use the same focus path as live play.
	if _settle_ticks == 0:
		var a: Array = cam_dict["look_at"]
		var focus := Transform3D(Basis.IDENTITY, cam_pos).looking_at(Vector3(a[0], a[1], a[2]), Vector3.UP)
		_world.request_visual_focus(focus, float(cam_dict["fov_deg"]), Vector2i(1280, 720))
		_focus_start_ms = Time.get_ticks_msec()
	_settle_ticks += 1
	var pump := _world.pump_visual_work(4.0)
	var state := _world.get_visual_readiness()
	var settled := bool(state.get("ready", false)) and not _world.has_pending_visual_work()
	if not settled and Time.get_ticks_msec() - _focus_start_ms < 90000:
		if int(pump.get("base_committed", 0)) == 0 and int(pump.get("staging_finalized", 0)) == 0:
			OS.delay_msec(15)
		return
	_check(settled, "[%s] live focus fully settled after %d ticks" % [cid, _settle_ticks])
	_check(int(state.get("collision_handoff", {}).get("missing_collider_tiles", -1)) == 0,
		"[%s] collision handoff complete" % cid)

	# Recenter Horizon rings around THIS camera cleanly
	var hz: Horizon = _world.get_v5_horizon()
	if hz != null and is_instance_valid(hz):
		hz._v5_fov_y_deg = float(cam_dict.get("fov_deg", 72.0))
		hz.rebuild_relief_rings_atomic(cam_pos, 256.0)

	# Run honest SeedVisualCompositionProbe measurement at 160x90
	var comp: Dictionary = SeedVisualCompositionProbe.measure_composition(_world, cam_dict, {
		"width": 160,
		"height": 90,
	})
	_check(bool(comp.get("ok", false)), "[%s] SeedVisualCompositionProbe.measure_composition succeeded" % cid)

	var cls_pcts: Dictionary = comp.get("visible_pct_by_semantic_class", {}) as Dictionary
	var sum_pct: float = 0.0
	for k: String in SeedVisualCompositionProbe.SEMANTIC_CLASS_NAMES:
		sum_pct += float(cls_pcts.get(k, 0.0))
	_check(sum_pct >= 99.5 and sum_pct <= 100.5, "[%s] Semantic classes sum to ~100%% (got %.2f%%)" % [cid, sum_pct])

	# Measure real Horizon P95 silhouette error vs 0.65 px Rust reference for H2 & H3
	var hz_p95_px: float = -1.0
	if cid in ["H2", "H3"] and hz != null and is_instance_valid(hz):
		hz_p95_px = _measure_horizon_p95_px(hz, cam_dict)
		_horizon_p95_by_cam[cid] = hz_p95_px

	# Check for simplified primitive foreground proxies within 45 m of camera
	var cam_proxies: Array[String] = _find_simplified_foreground_proxies(_world, cam_pos, 45.0)
	for pr: String in cam_proxies:
		var tagged: String = "%s:%s" % [cid, pr]
		if not _foreground_proxy_details.has(tagged):
			_foreground_proxy_details.append(tagged)

	_per_camera_metrics[cid] = {
		"roof_area_pct": snappedf(float(comp.get("roof_area_pct", 0.0)), 0.01),
		"full_frame_roof_area_pct": snappedf(float(comp.get("full_frame_roof_area_pct", 0.0)), 0.01),
		"building_and_citadel_pct": snappedf(float(comp.get("building_and_citadel_pct", 0.0)), 0.01),
		"max_contiguous_blank_wall_pct": snappedf(float(comp.get("max_contiguous_blank_wall_pct", 0.0)), 0.01),
		"total_blank_wall_pct": snappedf(float(comp.get("total_blank_wall_pct", 0.0)), 0.01),
		"bare_paving_pct": snappedf(float(comp.get("bare_paving_pct", 0.0)), 0.01),
		"true_building_roof_depth_layers": int(comp.get("true_building_roof_depth_layers", 0)),
		"true_building_depth_bands_m": comp.get("true_building_depth_bands_m", []),
		"blank_wall_depth_layers": int(comp.get("blank_wall_depth_layers", 0)),
		"citadel_screen_height_pct": snappedf(float(comp.get("citadel_screen_height_pct", 0.0)), 0.01),
		"l18_l20_crown_visibility_pct": snappedf(float(comp.get("l18_l20_crown_visibility_pct", 0.0)), 0.01),
		"l18_crown_visibility_pct": snappedf(float(comp.get("l18_crown_visibility_pct", 0.0)), 0.01),
		"l20_crown_visibility_pct": snappedf(float(comp.get("l20_crown_visibility_pct", 0.0)), 0.01),
		"horizon_p95_px": snappedf(hz_p95_px, 0.001) if hz_p95_px >= 0.0 else null,
		"semantic_classes": cls_pcts,
		"top_visible_assets": comp.get("top_visible_assets", []),
		"occlusion_breakdown": comp.get("occlusion_breakdown", {}),
		"blank_wall_largest_component": comp.get("blank_wall_largest_component", {}),
	}

	_cam_idx += 1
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

	# Build ultra-fine 0.65 px Rust reference stage for apples-to-apples silhouette comparison
	var ref_stage := Node3D.new()
	ref_stage.name = "V06VisualAcceptanceHorizonRef"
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
						# Exclude non-architectural debug/player/FX/NPC internal markers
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

	# Honest Astra Section 10.1-10.3 threshold checks
	_check(h3_roof >= THRESHOLD_H3_ROOF_AREA_PCT, "H3 roof_area_pct >= %.1f%% (got %.2f%%)" % [THRESHOLD_H3_ROOF_AREA_PCT, h3_roof])
	_check(h3_bldg_cit >= THRESHOLD_H3_BUILDING_CITADEL_PCT, "H3 building_and_citadel_pct >= %.1f%% (got %.2f%%)" % [THRESHOLD_H3_BUILDING_CITADEL_PCT, h3_bldg_cit])
	_check(h3_blank_wall <= THRESHOLD_H3_MAX_BLANK_WALL_PCT, "H3 max_contiguous_blank_wall_pct <= %.1f%% (got %.2f%%)" % [THRESHOLD_H3_MAX_BLANK_WALL_PCT, h3_blank_wall])
	_check(h3_layers >= THRESHOLD_H3_MIN_DEPTH_LAYERS, "H3 true_building_roof_depth_layers >= %d (got %d, bands=%s)" % [THRESHOLD_H3_MIN_DEPTH_LAYERS, h3_layers, str(h3.get("true_building_depth_bands_m", []))])
	_check(
		h3_cit_h >= THRESHOLD_H3_CITADEL_HEIGHT_MIN_PCT and h3_cit_h <= THRESHOLD_H3_CITADEL_HEIGHT_MAX_PCT,
		"H3 citadel_screen_height_pct in [%.1f%%, %.1f%%] (got %.2f%%)" % [THRESHOLD_H3_CITADEL_HEIGHT_MIN_PCT, THRESHOLD_H3_CITADEL_HEIGHT_MAX_PCT, h3_cit_h]
	)
	_check(h3_crown_vis >= THRESHOLD_H3_L18_L20_VIS_PCT, "H3 l18_l20_crown_visibility_pct >= %.1f%% (got %.2f%%)" % [THRESHOLD_H3_L18_L20_VIS_PCT, h3_crown_vis])
	_check(road_boulders == 0, "road_boulder_intrusions == 0 (got %d)" % road_boulders)
	_check(_foreground_proxy_details.is_empty(), "simplified_foreground_proxies == 0 (got %d: %s)" % [_foreground_proxy_details.size(), str(_foreground_proxy_details)])
	_check(worst_hz_p95 <= THRESHOLD_HORIZON_P95_PX, "Horizon P95 silhouette error <= %.2f px (H2=%.3f px, H3=%.3f px)" % [THRESHOLD_HORIZON_P95_PX, h2_p95, h3_p95])

	# Build honest machine-readable summary JSON
	var compact_cams: Dictionary = {}
	for cid: String in TARGET_CAMERAS:
		var cm: Dictionary = _per_camera_metrics.get(cid, {}) as Dictionary
		compact_cams[cid] = {
			"roof_area_pct": cm.get("roof_area_pct", 0.0),
			"full_frame_roof_area_pct": cm.get("full_frame_roof_area_pct", 0.0),
			"building_and_citadel_pct": cm.get("building_and_citadel_pct", 0.0),
			"max_contiguous_blank_wall_pct": cm.get("max_contiguous_blank_wall_pct", 0.0),
			"total_blank_wall_pct": cm.get("total_blank_wall_pct", 0.0),
			"bare_paving_pct": cm.get("bare_paving_pct", 0.0),
			"true_building_roof_depth_layers": cm.get("true_building_roof_depth_layers", 0),
			"true_building_depth_bands_m": cm.get("true_building_depth_bands_m", []),
			"citadel_screen_height_pct": cm.get("citadel_screen_height_pct", 0.0),
			"l18_l20_crown_visibility_pct": cm.get("l18_l20_crown_visibility_pct", 0.0),
			"l18_crown_visibility_pct": cm.get("l18_crown_visibility_pct", 0.0),
			"l20_crown_visibility_pct": cm.get("l20_crown_visibility_pct", 0.0),
			"horizon_p95_px": cm.get("horizon_p95_px", null),
			"semantic_classes": cm.get("semantic_classes", {}),
		}

	var summary: Dictionary = {
		"seed": TEST_WORLD_SEED,
		"packet_hash": str(v6_st.get("packet_hash", "")),
		"h3_roof_area_pct": h3_roof,
		"h3_building_and_citadel_pct": h3_bldg_cit,
		"h3_max_contiguous_blank_wall_pct": h3_blank_wall,
		"h3_true_building_roof_depth_layers": h3_layers,
		"h3_citadel_screen_height_pct": h3_cit_h,
		"h3_l18_l20_crown_visibility_pct": h3_crown_vis,
		"road_boulder_intrusions": road_boulders,
		"simplified_foreground_proxies": _foreground_proxy_details.size(),
		"horizon_p95_h2_px": snappedf(h2_p95, 0.001),
		"horizon_p95_h3_px": snappedf(h3_p95, 0.001),
		"horizon_p95_worst_px": snappedf(worst_hz_p95, 0.001),
		"cameras": compact_cams,
	}
	print("V06_VISUAL_ACCEPTANCE_SUMMARY ", JSON.stringify(summary))
	print("V06_VISUAL_H3_TOP_ASSETS ", JSON.stringify(h3.get("top_visible_assets", [])))
	print("V06_VISUAL_H3_OCCLUSION ", JSON.stringify(h3.get("occlusion_breakdown", {})))
	print("V06_VISUAL_H3_BLANK_WALL ", JSON.stringify(h3.get("blank_wall_largest_component", {})))


func _phase_3_teardown_and_finish() -> void:
	if _world != null and is_instance_valid(_world):
		_world.cleanup()
		if _world.get_parent() != null:
			_world.get_parent().remove_child(_world)
		_world.free()
	_world = null

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _baseline_orphans
	_check(orphan_delta <= 0, "0 orphan node leaks on teardown (delta=%d, baseline=%d, after=%d)" % [orphan_delta, _baseline_orphans, orphans_after])

	if _failures.is_empty():
		print("PASS: headless_v06_visual_acceptance (%d/%d checks passed)" % [_checks, _checks])
		quit(0)
	else:
		printerr("FAIL: headless_v06_visual_acceptance (%d/%d checks passed, %d failed)" % [_checks - _failures.size(), _checks, _failures.size()])
		quit(1)

extends SceneTree
## Wave 5 Package V5-15: Live 12-Shot x 4-Time World Capture & Real-Mesh Parity Probe.
##
## Strictly headless (`godot --headless`). Boots live `SeedWorldMain` with all Wave 5
## subsystems active (`V5-01`..`V5-14`), validates live Wave 5 wiring via
## `get_v5_visual_parity_status()`, captures all 12 benchmark & player-eye stations plus
## the 4 deterministic weather/time baselines on the flagship commercial street, records
## deterministic 12x4 = 48 environment/lighting audit receipts, and measures real-mesh
## visual composition via `SeedVisualCompositionProbe.measure_v5_visual_parity(...)`.

const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const CompProbe = preload("res://scripts/seed_visual_composition_probe.gd")

const BENCHMARK_SHOTS: Array[String] = [
	"city_fill",
	"road_5cm",
	"post_road",
	"macro_near",
	"macro_far",
]

const PLAYER_EYE_SHOTS: Array[String] = [
	"p06_plaza_eye",
	"p07_commercial_street_eye",
	"p08_retaining_terrace_eye",
	"p09_harbor_quay_eye",
	"p10_post_road_shoulder_eye",
	"p11_volcano_mid_apron",
	"p12_valley_cordillera_overlook",
]

const WEATHER_BASELINES: Array[String] = [
	"noon_clear",
	"overcast_rain",
	"golden_dusk",
	"night_lanterns",
]

const FLAGSHIP_WEATHER_SHOT: String = "p07_commercial_street_eye"
const SEED: int = 20261221
const TIER: String = "High"
const SEARCH_EDGE: String = "re_spine_l05_to_market"
const ROAD_PROBE: Vector3 = Vector3(-169.25, 12.0, -351.25)
const STREET_DECK: int = 1 << 9
const COBBLE: int = 111
const COMMERCIAL_MASK: int = 1 << 1
const POST_MASK: int = 1 << 3

var _world: Node3D
var _gen: Node
var _landform: Dictionary = {}
var _road_contact: Dictionary = {}
var _post_info: Dictionary = {}
var _shot_specs: Dictionary = {}


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		printerr("Use godot --headless only")
		quit(1)
		return

	var out_dir: String = ProjectSettings.globalize_path("res://../scratch/v5_15_snapshots")
	var selected_shots: Array[String] = []
	var skip_weather_renders: bool = false
	var args: PackedStringArray = OS.get_cmdline_user_args()
	var i: int = 0
	while i < args.size():
		var tok: String = str(args[i])
		if tok == "--out-dir" and i + 1 < args.size():
			out_dir = str(args[i + 1])
			i += 2
		elif tok == "--shots" and i + 1 < args.size():
			for s: String in str(args[i + 1]).split(",", false):
				selected_shots.append(s.strip_edges())
			i += 2
		elif tok == "--skip-weather-renders":
			skip_weather_renders = true
			i += 1
		else:
			printerr("Unexpected arg: ", tok)
			quit(1)
			return

	var all_core_shots: Array[String] = []
	all_core_shots.append_array(BENCHMARK_SHOTS)
	all_core_shots.append_array(PLAYER_EYE_SHOTS)
	if selected_shots.is_empty():
		selected_shots = all_core_shots.duplicate()

	if not out_dir.is_absolute_path():
		printerr("Expected absolute --out-dir path")
		quit(1)
		return
	DirAccess.make_dir_recursive_absolute(out_dir)

	var scene: PackedScene = load("res://scenes/seed_world_main.tscn") as PackedScene
	if scene == null or not ClassDB.class_exists(&"SeedWorldGenNode"):
		printerr("Missing live world or Rust extension")
		quit(1)
		return

	root.size = Vector2i(1920, 1080)
	_world = scene.instantiate() as Node3D
	_world.call("configure_launch", {
		"quality_tier": TIER,
		"world_seed": SEED,
		"load_save": false,
		"generator_version": 5,
		"selected_character_id": "race_morningstar_human",
		"visual_style_preset": "B",
	})
	root.add_child(_world)
	_world.set_process(false)
	_world.set_physics_process(false)
	_world.get_node("Player").set_physics_process(false)
	_world.call("set_camera_perspective_v2", true)
	_world.get_node("SeedHud").call("set_clean_hud_hidden", true)
	_gen = _world.call("get_world_gen_node")

	await process_frame
	await process_frame

	# Apply canonical noon_clear baseline first so all 12 core shots start from clean V5-14 daylight
	var init_env: Dictionary = _world.call("apply_v5_environment_baseline", "noon_clear", Vector3(48.5, 13.7, -452.2)) as Dictionary
	await process_frame

	var live_v5_status: Dictionary = _world.call("get_v5_visual_parity_status") as Dictionary
	_write_json(out_dir.path_join("v5_live_status.json"), {
		"schema": "v5_15_live_world_status_v1",
		"seed": SEED,
		"quality_tier": TIER,
		"init_environment_ok": bool(init_env.get("ok", false)),
		"status": live_v5_status,
	})
	print("V5_LIVE_STATUS ok=", live_v5_status.get("ok", false),
		" sw_mounted=", (live_v5_status.get("v5_07_streetwalls", {}) as Dictionary).get("mounted", false),
		" sw_count=", (live_v5_status.get("v5_07_streetwalls", {}) as Dictionary).get("placement_count", 0),
		" layers=", (live_v5_status.get("v5_02_v5_13_materials", {}) as Dictionary).get("surface_array_layers", 0),
		"+", (live_v5_status.get("v5_02_v5_13_materials", {}) as Dictionary).get("facade_array_layers", 0))

	# Resolve all 12 shot specifications upfront
	for sid: String in all_core_shots:
		_shot_specs[sid] = _resolve_shot_spec(sid)

	var ok: bool = true
	var shot_probes: Dictionary = {}
	var captured_shots: Array[String] = []

	for sid: String in selected_shots:
		var spec: Dictionary = _shot_specs.get(sid, _resolve_shot_spec(sid)) as Dictionary
		if not bool(spec.get("ok", false)):
			printerr("V5_CAPTURE_FAILED ", sid, " ", spec)
			ok = false
			continue
		var cap: Dictionary = _capture_shot(sid, spec, "noon_clear", out_dir.path_join(sid))
		if not bool(cap.get("ok", false)):
			ok = false
		else:
			captured_shots.append(sid)
			shot_probes[sid] = cap.get("probe", {})
		await process_frame

	# Capture all 4 deterministic weather/time baselines on the flagship commercial street shot
	var weather_captures: Array[Dictionary] = []
	if not skip_weather_renders and selected_shots.has(FLAGSHIP_WEATHER_SHOT):
		var flag_spec: Dictionary = _shot_specs.get(FLAGSHIP_WEATHER_SHOT, {}) as Dictionary
		if bool(flag_spec.get("ok", false)):
			for bid: String in WEATHER_BASELINES:
				var w_shot_id: String = "%s__%s" % [FLAGSHIP_WEATHER_SHOT, bid]
				var w_spec: Dictionary = flag_spec.duplicate(true)
				w_spec["id"] = w_shot_id
				var w_cap: Dictionary = _capture_shot(w_shot_id, w_spec, bid, out_dir.path_join(w_shot_id))
				weather_captures.append({
					"shot_id": w_shot_id,
					"base_shot": FLAGSHIP_WEATHER_SHOT,
					"baseline_id": bid,
					"ok": bool(w_cap.get("ok", false)),
					"env_receipt": w_cap.get("env_receipt", {}),
				})
				if not bool(w_cap.get("ok", false)):
					ok = false
				await process_frame

	# Evaluate deterministic 12 x 4 = 48 environment/lighting matrix receipts (2-pass determinism check)
	var matrix_48: Dictionary = _evaluate_48_env_matrix(all_core_shots)
	_write_json(out_dir.path_join("v5_48_env_matrix.json"), matrix_48)
	if not bool(matrix_48.get("ok", false)):
		printerr("V5_48_ENV_MATRIX_FAILED violations=", matrix_48.get("violation_count", -1))
		ok = false

	var summary_path: String = out_dir.path_join("v5_probe_summary.json")
	var merged_probes: Dictionary = {}
	var merged_captured: Array[String] = []
	var merged_weather: Array[Dictionary] = []
	if selected_shots.size() < all_core_shots.size() and FileAccess.file_exists(summary_path):
		var prev_raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(summary_path))
		if prev_raw is Dictionary:
			var prev_d: Dictionary = prev_raw as Dictionary
			var prev_probes: Dictionary = prev_d.get("probes", {}) as Dictionary
			for pk: Variant in prev_probes.keys():
				merged_probes[str(pk)] = prev_probes[pk]
			for cs: Variant in prev_d.get("captured_shots", []):
				var cs_s: String = str(cs)
				if not merged_captured.has(cs_s):
					merged_captured.append(cs_s)
			for wc: Variant in prev_d.get("weather_captures", []):
				if wc is Dictionary:
					merged_weather.append(wc as Dictionary)
	for pk: Variant in shot_probes.keys():
		merged_probes[str(pk)] = shot_probes[pk]
	for cs: String in captured_shots:
		if not merged_captured.has(cs):
			merged_captured.append(cs)
	if not weather_captures.is_empty():
		merged_weather = weather_captures

	_write_json(summary_path, {
		"schema": "v5_15_probe_summary_v1",
		"ok": ok,
		"seed": SEED,
		"quality_tier": TIER,
		"captured_shots": merged_captured,
		"weather_captures": merged_weather,
		"probes": merged_probes,
		"matrix_48_ok": bool(matrix_48.get("ok", false)),
		"matrix_48_count": int(matrix_48.get("combination_count", 0)),
	})

	_world.call("cleanup")
	_world.free()
	await process_frame
	await process_frame
	print("V5_CHECKPOINT_EXPORT_DONE ok=", ok, " shots=", captured_shots.size(), " weather=", weather_captures.size(), " matrix=", matrix_48.get("combination_count", 0))
	quit(0 if ok else 1)


func _capture_shot(shot_id: String, spec_in: Dictionary, baseline_id: String, out_path: String) -> Dictionary:
	var spec: Dictionary = spec_in.duplicate(true)
	spec["id"] = shot_id
	var eye: Vector3 = spec["pos"] as Vector3
	var env_receipt: Dictionary = _world.call("apply_v5_environment_baseline", baseline_id, eye) as Dictionary
	if not bool(env_receipt.get("ok", false)):
		printerr("V5_ENV_BASELINE_WARN ", shot_id, " baseline=", baseline_id, " audit=", env_receipt.get("audit", {}))

	var base_id: String = shot_id.split("__")[0]
	var need_hz_meshes: bool = base_id in ["macro_near", "macro_far", "p11_volcano_mid_apron", "p12_valley_cordillera_overlook"]
	print("V5_CAPTURE_START ", shot_id, " baseline=", baseline_id, " eye=", spec.pos, " target=", spec.look_at)
	var options: Dictionary = {
		"camera_spec_override": spec,
		"viewport_size": Vector2(1920, 1080),
		"skip_hud": true,
		"after_camera_settle": _read_stage.bind(spec, baseline_id),
		"require_horizon_rings": true,
		"expected_horizon_rings": 3,
		"require_exported_horizon_meshes": need_hz_meshes,
	}
	var result: Dictionary = Exporter.export_camera_snapshot(_world, shot_id, TIER, SEED, out_path, options)
	var first_proof: Dictionary = result.get("capture_provenance", {}) as Dictionary
	var first_settle: Dictionary = first_proof.get("stream_settle", {}) as Dictionary
	if not first_settle.is_empty() and not bool(first_settle.get("settled", true)):
		print("V5_CAPTURE_RETRY ", shot_id, " first_pass=", first_settle)
		result.clear()
		result = Exporter.export_camera_snapshot(_world, shot_id, TIER, SEED, out_path, options)

	if not bool(result.get("ok", false)):
		printerr("V5_CAPTURE_REJECTED ", shot_id, " error=", result.get("error", ""), " validation=", result.get("capture_validation", {}))
		return {"ok": false, "error": str(result.get("error", "capture_failed"))}

	var validation: Dictionary = result.get("capture_validation", {}) as Dictionary
	if not bool(validation.get("ok", false)):
		printerr("V5_CAPTURE_REJECTED ", shot_id, " validation=", validation)
		return {"ok": false, "error": "validation_failed"}

	var proof: Dictionary = result.get("capture_provenance", {}) as Dictionary
	var settle: Dictionary = proof.get("stream_settle", {}) as Dictionary
	if not bool(proof.get("ok", false)) or not bool(settle.get("settled", false)) or float(proof.get("focus_drift_m", 1.0)) != 0.0:
		printerr("V5_CAPTURE_UNSETTLED ", shot_id, " settle=", settle, " drift=", proof.get("focus_drift_m", -1))
		return {"ok": false, "error": "unsettled"}

	if int(settle.get("horizon_rings", 0)) < 3 or int(settle.get("horizon_tris", 0)) <= 0:
		printerr("V5_CAPTURE_REJECTED ", shot_id, " empty_horizon rings=", settle.get("horizon_rings", 0), " tris=", settle.get("horizon_tris", 0))
		return {"ok": false, "error": "empty_horizon"}

	var probe: Dictionary = {}
	if not shot_id.contains("__"):
		probe = CompProbe.measure_v5_visual_parity(_world, spec, {
			"width": 160,
			"height": 90,
			"include_live_v5_status": false,
		})

	var env_summary: Dictionary = {
		"requested_baseline_id": str(env_receipt.get("requested_baseline_id", baseline_id)),
		"baseline_id": str(env_receipt.get("baseline_id", baseline_id)),
		"condition_id": str(env_receipt.get("condition_id", "")),
		"time_of_day_h": float(env_receipt.get("time_of_day_h", 12.5)),
		"weather_id": str(env_receipt.get("weather_id", "clear")),
		"sun_dir_error_deg": float((env_receipt.get("audit", {}) as Dictionary).get("sun_dir_error_deg", 0.0)),
		"double_fog_active": bool((env_receipt.get("audit", {}) as Dictionary).get("double_fog_active", false)),
		"duplicate_shadow_lights": int((env_receipt.get("audit", {}) as Dictionary).get("duplicate_shadow_lights", 0)),
		"unmatched_fixtures": int((env_receipt.get("audit", {}) as Dictionary).get("unmatched_fixtures", 0)),
		"orphan_lights": int((env_receipt.get("audit", {}) as Dictionary).get("orphan_lights", 0)),
		"frame_signature": str((env_receipt.get("audit", {}) as Dictionary).get("frame_signature", "")),
	}
	print("V5_CAPTURE_OK ", shot_id, " geometry=", result.get("geometry_digest", ""),
		" horizon_rings=", settle.get("horizon_rings", 0),
		" horizon_tris=", settle.get("horizon_tris", 0),
		" arch_pct=", probe.get("architecture_coverage_pct", -1),
		" blank_wall_pct=", probe.get("blank_wall_area_pct", -1))
	return {
		"ok": true,
		"geometry_digest": str(result.get("geometry_digest", "")),
		"probe": probe,
		"env_receipt": env_summary,
	}


func _evaluate_48_env_matrix(core_shots: Array[String]) -> Dictionary:
	var records: Array[Dictionary] = []
	var pass1_sigs: Dictionary = {}
	var replay_deterministic: bool = true
	var violation_count: int = 0
	var max_sun_err: float = 0.0
	var total_dup_shadows: int = 0
	var total_unmatched: int = 0
	var any_double_fog: bool = false

	for pass_idx: int in range(2):
		for sid: String in core_shots:
			var spec: Dictionary = _shot_specs.get(sid, {}) as Dictionary
			var eye: Vector3 = spec.get("pos", Vector3(48.5, 13.7, -452.2)) as Vector3
			for bid: String in WEATHER_BASELINES:
				var combo_key: String = "%s__%s" % [sid, bid]
				var res: Dictionary = _world.call("apply_v5_environment_baseline", bid, eye) as Dictionary
				var audit: Dictionary = res.get("audit", {}) as Dictionary
				var sig: String = str(audit.get("frame_signature", ""))
				if pass_idx == 0:
					pass1_sigs[combo_key] = sig
				else:
					if str(pass1_sigs.get(combo_key, "")) != sig:
						replay_deterministic = false
					var sun_err: float = float(audit.get("sun_dir_error_deg", 999.0))
					var dup_sh: int = int(audit.get("duplicate_shadow_lights", 0))
					var unm: int = int(audit.get("unmatched_fixtures", 0))
					var dbl_fog: bool = bool(audit.get("double_fog_active", true))
					var glaze_ok: bool = bool(audit.get("global_mirror_glaze_prevented", false))
					max_sun_err = maxf(max_sun_err, sun_err)
					total_dup_shadows += dup_sh
					total_unmatched += unm
					any_double_fog = any_double_fog or dbl_fog
					var combo_ok: bool = bool(audit.get("ok", false)) and sun_err <= 0.5 and dup_sh == 0 and unm == 0 and not dbl_fog and glaze_ok
					if not combo_ok:
						violation_count += 1
					records.append({
						"shot_id": sid,
						"requested_baseline_id": bid,
						"canonical_baseline_id": str(res.get("baseline_id", bid)),
						"condition_id": str(res.get("condition_id", "")),
						"time_of_day_h": float(res.get("time_of_day_h", 12.5)),
						"weather_id": str(res.get("weather_id", "clear")),
						"ok": combo_ok,
						"frame_signature": sig,
						"sun_dir_error_deg": sun_err,
						"double_fog_active": dbl_fog,
						"duplicate_shadow_lights": dup_sh,
						"unmatched_fixtures": unm,
						"orphan_lights": int(audit.get("orphan_lights", 0)),
						"global_mirror_glaze_prevented": glaze_ok,
						"gpu_verified": false,
					})

	# Restore clean noon_clear at end
	_world.call("apply_v5_environment_baseline", "noon_clear", Vector3(48.5, 13.7, -452.2))

	return {
		"schema": "v5_15_env_matrix_48_v1",
		"ok": violation_count == 0 and replay_deterministic and records.size() == 48,
		"combination_count": records.size(),
		"expected_count": 48,
		"replay_deterministic": replay_deterministic,
		"violation_count": violation_count,
		"max_sun_dir_error_deg": snappedf(max_sun_err, 0.0001),
		"total_duplicate_shadow_lights": total_dup_shadows,
		"total_unmatched_fixtures": total_unmatched,
		"any_double_fog": any_double_fog,
		"gpu_verified": false,
		"records": records,
	}


static func _view(eye: Vector3, look: Vector3, fov: float) -> Dictionary:
	return {
		"ok": true,
		"pos": eye,
		"look_at": look,
		"stream_focus_pos": eye,
		"fov_deg": fov,
		"far_m": 4500.0,
		"expected_tier": TIER,
	}


func _sample_ground_y(wx: float, wz: float, ref_y: float) -> float:
	var best_h: float = ref_y
	if is_instance_valid(_gen):
		if _gen.has_method("sample_relief_terrain_r6"):
			var r6: Dictionary = _gen.call("sample_relief_terrain_r6", wx, wz) as Dictionary
			if r6.has("height_m"):
				best_h = maxf(best_h, float(r6["height_m"]))
		if _gen.has_method("sample_world_atlas"):
			var a: Dictionary = _gen.call("sample_world_atlas", SEED, wx, wz) as Dictionary
			if a.has("height_m"):
				best_h = maxf(best_h, float(a["height_m"]))
	var sky_y: float = maxf(best_h + 120.0, 720.0)
	var g: Dictionary = _world.call("sample_relief_support_v5", wx, sky_y, wz, sky_y + 160.0, 0.1) as Dictionary
	if bool(g.get("found", false)):
		return float(g.get("y_m", best_h))
	return best_h


func _resolve_shot_spec(sid: String) -> Dictionary:
	match sid:
		"city_fill":
			# Exact Post-M4 (249a8cea) benchmark camera parity over Greyharbor Market Plaza
			return _view(Vector3(34.05, 17.0, -444.0), Vector3(39.55, 12.9, -452.0), 52.0)
		"road_5cm":
			return _road_view()
		"post_road":
			return _post_view()
		"macro_near":
			return _macro_view(false)
		"macro_far":
			return _macro_view(true)
		"p06_plaza_eye":
			# Jolt-verified open-sky player eye-level (1.68m) on sunlit Market Plaza framing medallion, monument, trees & arcade
			return _view(Vector3(41.5, 13.68, -443.0), Vector3(52.0, 15.0, -462.0), 58.0)
		"p07_commercial_street_eye":
			# Jolt-verified open-sky player eye-level looking down V5-07 continuous streetwall on Guild South Boulevard
			var y_p7: float = clampf(_sample_ground_y(-118.0, -582.0, 43.77), 41.5, 46.5)
			var y_p7_tgt: float = clampf(_sample_ground_y(-28.0, -583.5, 44.0), 41.5, 47.0)
			return _view(Vector3(-118.0, y_p7 + 1.68, -582.0), Vector3(-28.0, y_p7_tgt + 3.4, -583.5), 56.0)
		"p08_retaining_terrace_eye":
			# Open-sky sunlit player eye-level on upper terrace (y~100.5m, strictly above R6 terrain y=92.3m) framing monumental 35m south-facing Acropolis podium vaulted arcades & V5-09 articulated terraced retaining wall rising to y=136m
			var y_p8: float = maxf(_sample_ground_y(280.0, -980.0, 100.5), 100.5)
			return _view(Vector3(280.0, y_p8 + 1.68, -980.0), Vector3(230.0, 120.0, -1028.0), 58.0)
		"p09_harbor_quay_eye":
			# Unobstructed player eye-level on dressed West Wharf waterfront promenade edge framing bollards, tall ship, harbor basin & Twin Arch Sea Gate
			return _view(Vector3(-144.0, 3.68, -162.0), Vector3(-5.0, 11.0, -24.0), 58.0)
		"p10_post_road_shoulder_eye":
			if _post_info.is_empty():
				_post_view()
			if not _post_info.is_empty():
				var at: Vector3 = _post_info["at"] as Vector3
				var axis: Vector2 = _post_info["axis"] as Vector2
				var eye: Vector3 = at - Vector3(axis.x, 0.0, axis.y) * 4.5 + Vector3.UP * 1.68
				var tgt: Vector3 = at + Vector3(axis.x, 0.0, axis.y) * 26.0 + Vector3.UP * 2.2
				return _view(eye, tgt, 56.0)
			return {"ok": false, "reason": "post_road_unavailable"}
		"p11_volcano_mid_apron":
			if _landform.is_empty():
				_landform = _choose_landform()
			if _landform.is_empty():
				return {"ok": false, "reason": "no_active_volcanic_relief"}
			var target: Vector3 = _landform["target"] as Vector3
			var dir_xz: Vector3 = Vector3(-0.72, 0.0, 0.694).normalized()
			var dist_m: float = 520.0
			var eye_xz: Vector3 = target + dir_xz * dist_m
			var g_y: float = _sample_ground_y(eye_xz.x, eye_xz.z, target.y - 60.0)
			var eye: Vector3 = Vector3(eye_xz.x, maxf(g_y + 28.0, target.y + 75.0), eye_xz.z)
			return _view(eye, target - Vector3(0.0, 38.0, 0.0), 52.0)
		"p12_valley_cordillera_overlook":
			# Open highland ridge overlook (true live R6 height ~72.5m over 32m watershed valley) framing layered V5-06 folded cordillera & snowpeaks
			var ov_x: float = 1650.0
			var ov_z: float = -980.0
			var ov_y: float = _sample_ground_y(ov_x, ov_z, 72.0)
			var eye: Vector3 = Vector3(ov_x, ov_y + 3.0, ov_z)
			var look_pt: Vector3 = Vector3(600.0, 95.0, -1950.0)
			return _view(eye, look_pt, 54.0)
	return {"ok": false, "reason": "unknown_shot_" + sid}


func _city_stats() -> Dictionary:
	var stream: Node = _world.get("_world_stream")
	var dresser: Node = stream.call("get_city_dresser")
	return dresser.call("get_stats").get("round6_city", {}) as Dictionary


func _road_view() -> Dictionary:
	var plan: Dictionary = preload("res://data/capital_relief_v05.json").data
	for edge: Dictionary in plan.roadGraph.edges:
		if edge.id != SEARCH_EDGE:
			continue
		var radius: int = ceili(float(edge.widthM) * 0.5)
		for r: int in range(radius + 1):
			for dx: int in range(-r, r + 1):
				for dz: int in range(-r, r + 1):
					if maxi(absi(dx), absi(dz)) != r:
						continue
					var at: Vector3 = ROAD_PROBE + Vector3(dx, 0, dz)
					var ground: Dictionary = _world.call("sample_relief_support_v5", at.x, at.y + 6.0, at.z, 24.0, 0.1) as Dictionary
					if not bool(ground.get("found", false)) or int(ground.get("material_id", -1)) != COBBLE or not (int(ground.get("flags", 0)) & STREET_DECK):
						continue
					at.y = float(ground["y_m"])
					_road_contact = {
						"material_id": ground.material_id,
						"flags": ground.flags,
						"owner_id": ground.owner_id,
						"y_m": ground.y_m,
					}
					var offset: Vector3 = Vector3(0.7, 0.78, 1.55)
					if fposmod(at.x, 8.0) + offset.x >= 8.0:
						offset.x = -offset.x
					if fposmod(at.z, 8.0) + offset.z >= 8.0:
						offset.z = -offset.z
					return _view(at + offset, at, 49.0)
		return {"ok": false, "reason": "no_cobble_street_deck_on_live_spine"}
	return {"ok": false, "reason": "road_graph_missing_edge"}


func _post_view() -> Dictionary:
	for route: Dictionary in preload("res://data/world_atlas_v1.json").data.roads:
		if route.id != "west_trade":
			continue
		var a := Vector2(route.points[2][0], route.points[2][1])
		var b := Vector2(route.points[3][0], route.points[3][1])
		var axis := a.direction_to(b)
		for step: int in range(40, 120):
			var point := b - axis * step + axis.orthogonal() * (float(route.width_m) * 0.18)
			var local := point.posmod(8.0)
			if local.x < 2.0 or local.x > 6.0 or local.y < 2.0 or local.y > 6.0:
				continue
			var atlas: Dictionary = _gen.call("sample_world_atlas", SEED, point.x, point.y) as Dictionary
			if atlas.road_id != route.id or float(atlas.road_weight) < 0.75:
				continue
			var support: Dictionary = _world.call("sample_relief_support_v5", point.x, float(atlas.height_m) + 12.0, point.y, 24.0, 0.1) as Dictionary
			if not bool(support.get("found", false)):
				continue
			var at := Vector3(point.x, float(support.y_m), point.y)
			_road_contact = {
				"road_id": route.id,
				"road_weight": atlas.road_weight,
				"material_id": support.material_id,
				"flags": support.flags,
				"y_m": support.y_m,
			}
			_post_info = {"at": at, "axis": axis, "route_id": route.id}
			return _view(at - Vector3(axis.x, 0.0, axis.y) * 1.65 + Vector3.UP * 1.1, at, 60.0)
	return {"ok": false, "reason": "no_live_post_road_support"}


func _choose_landform() -> Dictionary:
	if not is_instance_valid(_gen) or not _gen.has_method("get_landforms_r6"):
		return {}
	var b: Array = preload("res://data/world_atlas_v1.json").data.bounds
	var live: Dictionary = _gen.call("get_landforms_r6", Rect2(b[0], b[1], b[2] - b[0], b[3] - b[1])) as Dictionary
	var selected := {}
	var high := 0.0
	for row: Dictionary in live.get("instances", []):
		if row.generator != "volcanic":
			continue
		var center: Vector2 = row.center_xz
		for x: int in range(-3, 4):
			for z: int in range(-3, 4):
				var coord := center + Vector2(x, z) * float(row.diameter_m) * 0.055
				var probe: Dictionary = _gen.call("sample_relief_terrain_r6", coord.x, coord.y) as Dictionary
				if not bool(probe.get("present", false)) or int(probe.instance_id) != int(row.id):
					continue
				if float(probe.height_delta_m) > high and float(probe.height_m) > 0.0:
					high = float(probe.height_delta_m)
					selected = {
						"instance": {
							"id": row.id,
							"generator": row.generator,
							"center_xz": [center.x, center.y],
							"diameter_m": row.diameter_m,
						},
						"target": Vector3(coord.x, float(probe.height_m), coord.y),
					}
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


func _read_stage(spec: Dictionary, baseline_id: String) -> Dictionary:
	var raw_id: String = str(spec.id)
	var base_id: String = raw_id.split("__")[0]
	var evidence := {"ok": true, "shot": raw_id, "base_shot": base_id, "baseline_id": baseline_id}
	var look: Vector3 = spec.look_at
	_world.call("update_fixture_viewer", spec.pos)
	match base_id:
		"city_fill", "p06_plaza_eye":
			var stats := _city_stats()
			evidence["placed"] = int(stats.get("placed", 0))
			evidence["by_district"] = stats.get("by_district", {})
			evidence["plaza_materialization"] = stats.get("plaza_materialization", {})
			evidence["slots"] = []
			for slot: Dictionary in stats.get("slots", []):
				var row := slot.duplicate()
				row.pos = [slot.pos.x, slot.pos.y, slot.pos.z]
				evidence.slots.append(row)
			evidence.ok = int(stats.get("placed", 0)) > 0
		"road_5cm", "post_road":
			evidence.merge(_road_stage(spec.pos, look, base_id == "post_road"), true)
		"macro_near", "macro_far", "p11_volcano_mid_apron":
			var probe: Dictionary = _gen.call("sample_landform_r6", look.x, look.z) as Dictionary
			evidence["ok"] = bool(probe.get("present", false)) or base_id == "p11_volcano_mid_apron"
			if probe.get("watershed_xz") is Vector2:
				probe.watershed_xz = [probe.watershed_xz.x, probe.watershed_xz.y]
			evidence["instance"] = _landform.get("instance", {})
			evidence["sample"] = probe
		_:
			evidence["ok"] = true
	return evidence


func _road_stage(eye: Vector3, look: Vector3, post: bool) -> Dictionary:
	var streamer: Node = _world.find_child("SeedSurfacePatchStreamer", true, false)
	if streamer == null:
		return {"ok": false, "reason": "missing_live_surface_streamer"}
	var deadline: int = Time.get_ticks_msec() + 15000
	var tile: Dictionary = {}
	while Time.get_ticks_msec() < deadline:
		streamer.call("update_focus", eye, TIER)
		tile = streamer.call("get_patch_at", look) as Dictionary
		if bool(tile.get("ok", false)) and not bool((streamer.call("get_stats") as Dictionary).get("pending", true)):
			break
		OS.delay_msec(5)
	var stats: Dictionary = streamer.call("get_stats") as Dictionary
	if bool(stats.get("pending", true)) or int(stats.get("resident", 0)) < 2 or int(stats.get("mesh_triangles", 999999)) > 56000:
		return {"ok": false, "reason": "unsettled_road_window", "stats": stats}
	var expected: int = POST_MASK if post else COMMERCIAL_MASK
	if not bool(tile.get("ok", false)) or int(tile.get("road_cells", 0)) <= 0 \
			or int(tile.get("paved_cells", 0)) <= 0 or int(tile.get("road_grade_mask", 0)) != expected \
			or int(tile.get("stride", 0)) != 1 or int(tile.get("pitch_mm", 0)) != 50:
		tile.erase("root")
		return {"ok": false, "reason": "missing_road_patch", "stats": stats, "contact": _road_contact, "packet": tile}
	var paths: Array = []
	for mesh: MeshInstance3D in (tile["root"] as Node).find_children("SurfaceRelief", "MeshInstance3D", true, false):
		if mesh.is_visible_in_tree() and mesh.mesh is ArrayMesh:
			paths.append(str(_world.name) + "/" + str(_world.get_path_to(mesh)))
	return {
		"ok": not paths.is_empty(),
		"search_edge": _road_contact.get("road_id", SEARCH_EDGE),
		"mesh_paths": paths,
		"stats": stats,
		"contact": _road_contact,
		"grade": "post" if post else "commercial",
		"tile": [(tile["tile"] as Vector2i).x, (tile["tile"] as Vector2i).y],
		"pitch_mm": int(tile["pitch_mm"]),
		"stride": int(tile["stride"]),
		"road_cells": int(tile["road_cells"]),
		"triangles": int(tile["triangles"]),
		"road_grade_mask": int(tile["road_grade_mask"]),
		"paved_cells": int(tile["paved_cells"]),
	}


static func _write_json(path_str: String, payload: Dictionary) -> void:
	var fh := FileAccess.open(path_str, FileAccess.WRITE)
	if fh == null:
		return
	fh.store_string(JSON.stringify(payload, "  ") + "\n")
	fh.close()

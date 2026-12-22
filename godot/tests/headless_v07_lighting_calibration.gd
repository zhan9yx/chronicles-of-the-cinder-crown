extends SceneTree

## WP-070-M Headless Verification Suite (`headless_v07_lighting_calibration.gd`).
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_v07_lighting_calibration.gd
##
## NOTE: Under headless / Dummy backend, this suite validates parameter resolution,
## live DirectionalLight3D / WorldEnvironment state readback, single-writer integrity,
## calibration data definitions, and zero-residual switching ONLY (`parameter_state_only`).
## Final visual sign-off strictly requires native Forward+ GPU captures.

const PERF_V2_SCRIPT: Script = preload("res://scripts/seed_perf_telemetry_v2.gd")

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] ", msg)


func _srgb_to_linear_channel(c: float) -> float:
	if c <= 0.04045:
		return c / 12.92
	return pow((c + 0.055) / 1.055, 2.4)


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_children_before: int = root.get_child_count()

	_run_calibration_json_and_reference_materials_checks()
	_run_preset_resolution_and_zero_residual_switch_checks()
	_run_high_ultra_shadow_and_ablation_readback_checks()
	_run_single_writer_tonemap_exposure_enforcement_checks()
	_run_telemetry_integration_and_headless_honesty_checks()

	SeedLightingFrame.reset_diagnostics()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	var root_delta: int = root.get_child_count() - root_children_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_v07_lighting_calibration checks=%d orphan_delta=%d signoff_scope=parameter_state_only" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v07_lighting_calibration passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)
	return false


func _make_test_rig(world_name: String) -> Dictionary:
	var world := Node3D.new()
	world.name = world_name
	root.add_child(world)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	world.add_child(sun)

	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	world_env.environment = Environment.new()
	world.add_child(world_env)

	var cam := Camera3D.new()
	cam.name = "MainCamera"
	cam.position = Vector3(-324.0, 35.62, -468.0)
	cam.current = true
	world.add_child(cam)

	return {
		"world": world,
		"sun": sun,
		"world_env": world_env,
		"camera": cam,
	}


func _teardown_test_rig(rig: Dictionary) -> void:
	var world: Node3D = rig["world"] as Node3D
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment
	SeedLightingFrame.clear_target_state(world_env, sun)
	world_env.environment = null
	root.remove_child(world)
	world.free()


func _snapshot_live_node_state(sun: DirectionalLight3D, world_env: WorldEnvironment) -> Dictionary:
	var env: Environment = world_env.environment
	var sky_top := Color.BLACK
	var sky_hor := Color.BLACK
	var gnd_bot := Color.BLACK
	var gnd_hor := Color.BLACK
	var sky_mult: float = 0.0
	if env.sky != null and env.sky.sky_material is ProceduralSkyMaterial:
		var psm: ProceduralSkyMaterial = env.sky.sky_material as ProceduralSkyMaterial
		sky_top = psm.sky_top_color
		sky_hor = psm.sky_horizon_color
		gnd_bot = psm.ground_bottom_color
		gnd_hor = psm.ground_horizon_color
		sky_mult = psm.sky_energy_multiplier

	return {
		"sun_rot": [snappedf(sun.rotation_degrees.x, 0.0001), snappedf(sun.rotation_degrees.y, 0.0001), snappedf(sun.rotation_degrees.z, 0.0001)],
		"sun_color": [snappedf(sun.light_color.r, 0.0001), snappedf(sun.light_color.g, 0.0001), snappedf(sun.light_color.b, 0.0001)],
		"sun_energy": snappedf(sun.light_energy, 0.0001),
		"sun_angular": snappedf(sun.light_angular_distance, 0.0001),
		"sun_vf_energy": snappedf(sun.light_volumetric_fog_energy, 0.0001),
		"shadow_enabled": sun.shadow_enabled,
		"shadow_mode": sun.directional_shadow_mode,
		"shadow_max_dist": snappedf(sun.directional_shadow_max_distance, 0.01),
		"shadow_splits": [
			snappedf(sun.directional_shadow_split_1, 0.00001),
			snappedf(sun.directional_shadow_split_2, 0.00001),
			snappedf(sun.directional_shadow_split_3, 0.00001),
		],
		"shadow_blend": sun.directional_shadow_blend_splits,
		"shadow_fade": snappedf(sun.directional_shadow_fade_start, 0.001),
		"shadow_bias": snappedf(sun.shadow_bias, 0.0001),
		"shadow_normal_bias": snappedf(sun.shadow_normal_bias, 0.001),
		"shadow_blur": snappedf(sun.shadow_blur, 0.001),
		"shadow_pancake": snappedf(sun.directional_shadow_pancake_size, 0.01),
		"ambient_color": [snappedf(env.ambient_light_color.r, 0.0001), snappedf(env.ambient_light_color.g, 0.0001), snappedf(env.ambient_light_color.b, 0.0001)],
		"ambient_energy": snappedf(env.ambient_light_energy, 0.0001),
		"ambient_sky_contrib": snappedf(env.ambient_light_sky_contribution, 0.0001),
		"sky_top": [snappedf(sky_top.r, 0.0001), snappedf(sky_top.g, 0.0001), snappedf(sky_top.b, 0.0001)],
		"sky_hor": [snappedf(sky_hor.r, 0.0001), snappedf(sky_hor.g, 0.0001), snappedf(sky_hor.b, 0.0001)],
		"gnd_bot": [snappedf(gnd_bot.r, 0.0001), snappedf(gnd_bot.g, 0.0001), snappedf(gnd_bot.b, 0.0001)],
		"gnd_hor": [snappedf(gnd_hor.r, 0.0001), snappedf(gnd_hor.g, 0.0001), snappedf(gnd_hor.b, 0.0001)],
		"sky_mult": snappedf(sky_mult, 0.001),
		"tonemap_mode": env.tonemap_mode,
		"tonemap_exposure": snappedf(env.tonemap_exposure, 0.0001),
		"tonemap_white": snappedf(env.tonemap_white, 0.001),
		"adj_enabled": env.adjustment_enabled,
		"adj_brightness": snappedf(env.adjustment_brightness, 0.001),
		"adj_contrast": snappedf(env.adjustment_contrast, 0.001),
		"adj_saturation": snappedf(env.adjustment_saturation, 0.001),
		"fog_enabled": env.fog_enabled,
		"vf_enabled": env.volumetric_fog_enabled,
		"vf_density": snappedf(env.volumetric_fog_density, 0.00001),
		"vf_length": snappedf(env.volumetric_fog_length, 0.01),
		"vf_spread": snappedf(env.volumetric_fog_detail_spread, 0.001),
		"vf_anisotropy": snappedf(env.volumetric_fog_anisotropy, 0.001),
		"vf_albedo": [snappedf(env.volumetric_fog_albedo.r, 0.0001), snappedf(env.volumetric_fog_albedo.g, 0.0001), snappedf(env.volumetric_fog_albedo.b, 0.0001)],
		"glow_enabled": env.glow_enabled,
		"glow_bloom": snappedf(env.glow_bloom, 0.001),
		"glow_intensity": snappedf(env.glow_intensity, 0.001),
		"glow_hdr_threshold": snappedf(env.glow_hdr_threshold, 0.001),
		"ssao_enabled": env.ssao_enabled,
		"ssao_radius": snappedf(env.ssao_radius, 0.001),
		"ssao_intensity": snappedf(env.ssao_intensity, 0.001),
		"ssao_light_affect": snappedf(env.ssao_light_affect, 0.001),
		"ssao_ao_channel_affect": snappedf(env.ssao_ao_channel_affect, 0.001),
		"ssil_enabled": env.ssil_enabled,
		"ssil_radius": snappedf(env.ssil_radius, 0.001),
		"ssil_intensity": snappedf(env.ssil_intensity, 0.001),
		"sdfgi_enabled": env.sdfgi_enabled,
		"sdfgi_cascades": env.sdfgi_cascades,
		"sdfgi_energy": snappedf(env.sdfgi_energy, 0.001),
		"ssr_enabled": env.ssr_enabled,
	}


# ------------------------------------------------------------------------------
# 1. Calibration JSON, 18% Grey Card, Reference Materials & Target Windows
# ------------------------------------------------------------------------------

func _run_calibration_json_and_reference_materials_checks() -> void:
	var cfg: Dictionary = SeedLightingFrame.load_calibration_config(SeedLightingFrame.CALIBRATION_CONFIG_PATH, true)
	_expect(bool(cfg.get("ok", false)), "lighting_calibration_v07.json loaded and parsed cleanly")
	_expect(str(cfg.get("schema_version", "")) == SeedLightingFrame.CALIBRATION_SCHEMA_VERSION, "lighting_calibration_v07.json schema_version matches")
	_expect(str(cfg.get("authoritative_writer", "")) == SeedLightingFrame.WRITER_ID, "Calibration config designates SeedLightingFrame as sole writer")

	var signoff_pol: Dictionary = cfg.get("visual_signoff_policy", {}) as Dictionary
	_expect(str(signoff_pol.get("headless_signoff_scope", "")) == "parameter_state_only", "Config headless_signoff_scope == parameter_state_only")
	_expect(not bool(signoff_pol.get("headless_visual_signoff_allowed", true)), "Config forbids headless visual sign-off")
	_expect(bool(signoff_pol.get("native_forward_plus_required_for_visual_signoff", false)), "Config requires native Forward+ for visual sign-off")

	# Verify all 3 presets present with identical full key schema
	var presets: Dictionary = cfg.get("presets", {}) as Dictionary
	var req_presets: Array[String] = ["A_crisp_daylight", "B_warm_sun_cool_sky", "C_soft_overcast_wet_stone"]
	var ref_keys: Array = []
	for pid: String in req_presets:
		_expect(presets.has(pid) and presets[pid] is Dictionary, "Calibration config defines preset %s" % pid)
		if presets.has(pid) and presets[pid] is Dictionary:
			var pkeys: Array = (presets[pid] as Dictionary).keys()
			pkeys.sort()
			if ref_keys.is_empty():
				ref_keys = pkeys
			else:
				_expect(pkeys == ref_keys, "Preset %s shares identical full key schema for zero-residual switching" % pid)

	# Verify all 4 ablation profiles present
	var ablations: Dictionary = cfg.get("ablation_profiles", {}) as Dictionary
	for ab_id: String in ["sun_sky_base", "plus_shadows", "plus_ssao_ao", "plus_ssil_sdfgi_volfog"]:
		_expect(ablations.has(ab_id), "Calibration config defines ablation profile %s" % ab_id)

	# Verify 240/420/600m shadow distance experiments with 0-80m cascade focus
	var sh_cal: Dictionary = cfg.get("shadow_calibration", {}) as Dictionary
	var dist_exps: Dictionary = sh_cal.get("distance_experiments", {}) as Dictionary
	for exp_id: String in ["240m", "420m", "600m"]:
		_expect(dist_exps.has(exp_id), "Shadow calibration defines %s experiment" % exp_id)
		if dist_exps.has(exp_id):
			var ed: Dictionary = dist_exps[exp_id] as Dictionary
			_expect(int(ed.get("cascades", 0)) == 4, "Shadow experiment %s uses 4 cascades" % exp_id)
			var c_dists: Array = ed.get("cascade_distances_m", []) as Array
			_expect(c_dists.size() == 4, "Shadow experiment %s lists 4 cascade distances" % exp_id)
			if c_dists.size() == 4:
				_expect(absf(float(c_dists[1]) - 80.0) <= 0.5, "Shadow experiment %s focuses cascades 0+1 on 0-80m (c1=%.1fm)" % [exp_id, float(c_dists[1])])

	# Verify 18% mid-grey card + 4 standard material references
	var ref_mats: Dictionary = SeedLightingFrame.get_reference_materials(cfg)
	for mid: String in ["mid_grey_18_card", "pale_limestone", "dark_basalt", "timber", "grass_blade"]:
		_expect(ref_mats.has(mid) and ref_mats[mid] is Dictionary, "Reference materials include %s" % mid)
		if ref_mats.has(mid) and ref_mats[mid] is Dictionary:
			var md: Dictionary = ref_mats[mid] as Dictionary
			var srgb: Array = md.get("albedo_srgb", []) as Array
			var lin: Array = md.get("albedo_linear", []) as Array
			_expect(srgb.size() == 3 and lin.size() == 3, "Material %s defines 3-channel sRGB and linear albedos" % mid)
			if srgb.size() == 3 and lin.size() == 3:
				for ci: int in range(3):
					var cs: float = float(srgb[ci])
					var cl: float = float(lin[ci])
					_expect(cs >= 0.0 and cs <= 1.0 and cl >= 0.0 and cl <= 1.0, "Material %s channel %d within [0,1]" % [mid, ci])
					var conv_l: float = _srgb_to_linear_channel(cs)
					_expect(absf(conv_l - cl) <= 0.005, "Material %s channel %d sRGB->linear matches (conv=%.4f vs json=%.4f)" % [mid, ci, conv_l, cl])
			var rough: float = float(md.get("roughness", -1.0))
			_expect(rough >= 0.0 and rough <= 1.0, "Material %s roughness in [0,1] (got %.3f)" % [mid, rough])
			_expect(absf(float(md.get("metallic", -1.0))) <= 0.001, "Dielectric reference material %s metallic == 0.0" % mid)

	var grey: Dictionary = ref_mats.get("mid_grey_18_card", {}) as Dictionary
	_expect(absf(float(grey.get("linear_reflectance", 0.0)) - 0.18) <= 0.0005, "18%% grey card linear_reflectance == 0.18")
	_expect(float(grey.get("roughness", 0.0)) >= 0.90, "18%% grey card is diffuse (roughness >= 0.90)")

	var cal_scene: Dictionary = cfg.get("calibration_scene", {}) as Dictionary
	var baffle: Dictionary = cal_scene.get("shadow_caster_baffle", {}) as Dictionary
	_expect(bool(baffle.get("open_sky_hemisphere", false)), "Calibration scene shadow gantry preserves open sky hemisphere")

	# Verify provisional target windows
	var wins: Dictionary = SeedLightingFrame.get_target_calibration_windows(cfg)
	var ratio_w: Dictionary = wins.get("lit_to_shadow_linear_luma_ratio", {}) as Dictionary
	_expect(absf(float(ratio_w.get("min", 0.0)) - 3.0) <= 0.001 and absf(float(ratio_w.get("max", 0.0)) - 8.0) <= 0.001, "Target lit/shadow linear luma ratio window == [3.0, 8.0]")
	_expect(float(wins.get("crushed_black_pixel_ratio_max", 1.0)) <= 0.01, "Target crushed-black max <= 1%%")
	_expect(float(wins.get("blown_out_pixel_ratio_max", 1.0)) <= 0.005, "Target blown-out max <= 0.5%%")
	_expect(float(wins.get("sun_cross_module_drift_deg_max", 1.0)) <= 0.1, "Target sun cross-module drift max <= 0.1 deg")
	_expect(bool(wins.get("provisional_starting_window", false)), "Target windows honestly marked provisional_starting_window == true")


# ------------------------------------------------------------------------------
# 2. All 3 Presets Resolution + A -> B -> C -> A Zero-Residual Switching
# ------------------------------------------------------------------------------

func _run_preset_resolution_and_zero_residual_switch_checks() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_test_rig("V07PresetZeroResidualWorld")
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment
	var world: Node3D = rig["world"] as Node3D

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, world_env, world, root)

	# Verify each of A, B, C resolves cleanly and stays within 18% grey provisional window
	var frames_by_preset: Dictionary = {}
	for pid: String in ["A_crisp_daylight", "B_warm_sun_cool_sky", "C_soft_overcast_wet_stone"]:
		var f: Dictionary = SeedLightingFrame.resolve_calibrated_frame(-1.0, {}, "High", {"preset_id": pid})
		frames_by_preset[pid] = f
		_expect(str(f.get("preset_id", "")) == pid, "resolve_calibrated_frame sets preset_id == %s" % pid)
		_expect(str((f.get("calibration", {}) as Dictionary).get("preset_id", "")) == pid, "Calibration block reports preset_id == %s" % pid)
		_expect(str(f.get("writer", "")) == SeedLightingFrame.WRITER_ID, "Frame writer == SeedLightingFrame for %s" % pid)
		var grey_eval: Dictionary = SeedLightingFrame.evaluate_grey_card_response(f)
		_expect(bool(grey_eval.get("within_provisional_window", false)), "Preset %s analytical 18%% grey card ratio within [3, 8] (horiz=%.2f, normal=%.2f)" % [
			pid,
			float(grey_eval.get("horizontal_lit_to_shadow_ratio", 0.0)),
			float(grey_eval.get("sun_facing_lit_to_shadow_ratio", 0.0)),
		])

	# Verify A, B, C are genuinely distinct presets
	var fa: Dictionary = frames_by_preset["A_crisp_daylight"] as Dictionary
	var fb: Dictionary = frames_by_preset["B_warm_sun_cool_sky"] as Dictionary
	var fc: Dictionary = frames_by_preset["C_soft_overcast_wet_stone"] as Dictionary
	_expect(str(fa["frame_signature"]) != str(fb["frame_signature"]), "Preset A and B have distinct signatures")
	_expect(str(fb["frame_signature"]) != str(fc["frame_signature"]), "Preset B and C have distinct signatures")
	_expect(str(fa["frame_signature"]) != str(fc["frame_signature"]), "Preset A and C have distinct signatures")
	_expect(float((fa["sun"] as Dictionary)["elevation_deg"]) > float((fb["sun"] as Dictionary)["elevation_deg"]) + 10.0, "Preset A crisp daylight sun elevation exceeds Preset B angled warm sun")
	_expect(((fb["sun"] as Dictionary)["color"] as Color).b < ((fa["sun"] as Dictionary)["color"] as Color).b - 0.15, "Preset B sun is distinctly warmer than Preset A")
	_expect(float(((fc["calibration"] as Dictionary)["surface_calibration"] as Dictionary)["wetness_bias"]) >= 0.5, "Preset C sets wet stone wetness_bias >= 0.5")
	_expect(float(((fa["calibration"] as Dictionary)["surface_calibration"] as Dictionary)["wetness_bias"]) == 0.0, "Preset A has zero wetness_bias")

	# Apply A -> B -> C -> A sequence and verify ZERO residual parameters
	var res_a1: Dictionary = lf.apply_calibrated_frame(-1.0, {}, "High", {"preset_id": "A_crisp_daylight"})
	_expect(bool(res_a1.get("ok", false)), "Apply preset A (1st pass) succeeded")
	var state_a1: Dictionary = lf.capture_effective_lighting_state()
	var nodes_a1: Dictionary = _snapshot_live_node_state(sun, world_env)

	var res_b: Dictionary = lf.apply_calibrated_frame(-1.0, {}, "High", {"preset_id": "B_warm_sun_cool_sky"})
	_expect(bool(res_b.get("ok", false)), "Apply preset B succeeded")
	var state_b: Dictionary = lf.capture_effective_lighting_state()
	var nodes_b: Dictionary = _snapshot_live_node_state(sun, world_env)
	_expect(JSON.stringify(nodes_b) != JSON.stringify(nodes_a1), "Switching A -> B mutates live scene lighting nodes")
	_expect(str(state_b.get("calibration_preset_id", "")) == "B_warm_sun_cool_sky", "Readback confirms active preset B")

	var res_c: Dictionary = lf.apply_calibrated_frame(-1.0, {}, "High", {"preset_id": "C_soft_overcast_wet_stone"})
	_expect(bool(res_c.get("ok", false)), "Apply preset C succeeded")
	var state_c: Dictionary = lf.capture_effective_lighting_state()
	var nodes_c: Dictionary = _snapshot_live_node_state(sun, world_env)
	_expect(JSON.stringify(nodes_c) != JSON.stringify(nodes_b), "Switching B -> C mutates live scene lighting nodes")
	_expect(str(state_c.get("calibration_preset_id", "")) == "C_soft_overcast_wet_stone", "Readback confirms active preset C")
	_expect(absf(float((state_c["tonemap"] as Dictionary)["white"]) - 5.5) < 0.01, "Preset C applies tonemap_white == 5.5")
	_expect(float((state_c["surface_calibration"] as Dictionary)["wetness_bias"]) >= 0.5, "Preset C readback reflects wet stone bias")

	var res_a2: Dictionary = lf.apply_calibrated_frame(-1.0, {}, "High", {"preset_id": "A_crisp_daylight"})
	_expect(bool(res_a2.get("ok", false)), "Apply preset A (return pass) succeeded")
	var state_a2: Dictionary = lf.capture_effective_lighting_state()
	var nodes_a2: Dictionary = _snapshot_live_node_state(sun, world_env)

	_expect(JSON.stringify(nodes_a2) == JSON.stringify(nodes_a1), "A -> B -> C -> A leaves ZERO residual parameters on live DirectionalLight3D / Environment / SkyMaterial")
	_expect(JSON.stringify(state_a2) == JSON.stringify(state_a1), "A -> B -> C -> A leaves ZERO residual parameters in capture_effective_lighting_state()")
	_expect(float((state_a2["sun"] as Dictionary)["cross_module_sun_drift_deg"]) < 0.1, "Sun cross-module drift < 0.1 deg after A -> B -> C -> A (got %.5f)" % float((state_a2["sun"] as Dictionary)["cross_module_sun_drift_deg"]))

	lf.unbind_targets()
	_teardown_test_rig(rig)


# ------------------------------------------------------------------------------
# 3. High & Ultra Shadow Readback, 240/420/600m Experiments, & 4 Ablations
# ------------------------------------------------------------------------------

func _run_high_ultra_shadow_and_ablation_readback_checks() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_test_rig("V07ShadowAblationWorld")
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment
	var world: Node3D = rig["world"] as Node3D

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, world_env, world, root)

	# A. High tier effective shadow & indirect readback
	lf.apply_calibrated_frame(-1.0, {}, "High", {"preset_id": "B_warm_sun_cool_sky"})
	var st_high: Dictionary = lf.capture_effective_lighting_state()
	var sh_high: Dictionary = st_high["shadow"] as Dictionary
	var ind_high: Dictionary = st_high["indirect"] as Dictionary
	_expect(str(st_high.get("quality_tier", "")) == "High", "High tier readback reports High")
	_expect(bool(sh_high.get("enabled", false)), "High tier shadows enabled")
	_expect(int(sh_high.get("cascades", 0)) == 4, "High tier uses 4 shadow cascades")
	_expect(absf(float(sh_high.get("max_distance_m", 0.0)) - 420.0) < 0.1, "High tier calibrated default shadow max_distance == 420m (got %.1f)" % float(sh_high.get("max_distance_m", 0.0)))
	_expect(int(sh_high.get("directional_atlas_size", 0)) == 4096, "High tier directional atlas == 4096")
	_expect(int(sh_high.get("positional_atlas_size", 0)) == 2048, "High tier positional atlas == 2048")
	_expect(int(sh_high.get("near_detail_cascades", 0)) == 2, "High tier dedicates 2 cascades to 0-80m near detail")
	_expect(bool(sh_high.get("contact_shadows_enabled", false)), "High tier enables contact shadows")
	_expect(bool((ind_high["ssao"] as Dictionary)["enabled"]), "High tier enables SSAO")
	_expect(float((ind_high["ssao"] as Dictionary)["light_affect"]) <= 0.08, "High tier reduces SSAO direct-light bleed <= 0.08 (got %.3f)" % float((ind_high["ssao"] as Dictionary)["light_affect"]))
	_expect(bool((ind_high["ssil"] as Dictionary)["enabled"]), "High tier enables SSIL")
	_expect(not bool((ind_high["sdfgi"] as Dictionary)["enabled"]), "High tier keeps SDFGI disabled by default (optional candidate)")

	# Optional SDFGI experiment on High, then clean reset back to default High
	lf.apply_calibrated_frame(-1.0, {}, "High", {"preset_id": "B_warm_sun_cool_sky", "sdfgi_enabled": true})
	var st_high_sdfgi: Dictionary = lf.capture_effective_lighting_state()
	_expect(bool(((st_high_sdfgi["indirect"] as Dictionary)["sdfgi"] as Dictionary)["enabled"]), "High tier optional SDFGI experiment enables SDFGI cleanly")
	lf.apply_calibrated_frame(-1.0, {}, "High", {"preset_id": "B_warm_sun_cool_sky"})
	var st_high_reset: Dictionary = lf.capture_effective_lighting_state()
	_expect(not bool(((st_high_reset["indirect"] as Dictionary)["sdfgi"] as Dictionary)["enabled"]), "Omitting sdfgi_enabled resets High SDFGI back to false (0 residual)")

	# B. Testable 240m / 420m / 600m shadow distance experiments on High (0-80m detail locked)
	for exp_dist: float in [240.0, 420.0, 600.0]:
		var exp_id: String = "%dm" % int(exp_dist)
		lf.apply_calibrated_frame(-1.0, {}, "High", {"preset_id": "A_crisp_daylight", "shadow_experiment_id": exp_id})
		var st_exp: Dictionary = lf.capture_effective_lighting_state()
		var sh_exp: Dictionary = st_exp["shadow"] as Dictionary
		var cdists: Array = sh_exp.get("cascade_distances_m", []) as Array
		_expect(absf(float(sh_exp.get("max_distance_m", 0.0)) - exp_dist) < 0.1, "Shadow experiment %s live readback == %.0fm (got %.1f)" % [exp_id, exp_dist, float(sh_exp.get("max_distance_m", 0.0))])
		_expect(int(sh_exp.get("cascades", 0)) == 4, "Shadow experiment %s maintains 4 cascades" % exp_id)
		_expect(cdists.size() == 4 and absf(float(cdists[1]) - 80.0) <= 0.5, "Shadow experiment %s locks cascade 1 end at 80m (got %s)" % [exp_id, str(cdists)])
		_expect(str(sh_exp.get("distance_experiment_id", "")) == exp_id, "Shadow experiment readback reports id == %s" % exp_id)

	# C. Ultra tier effective shadow & indirect readback
	lf.apply_calibrated_frame(-1.0, {}, "Ultra", {"preset_id": "B_warm_sun_cool_sky"})
	var st_ultra: Dictionary = lf.capture_effective_lighting_state()
	var sh_ultra: Dictionary = st_ultra["shadow"] as Dictionary
	var ind_ultra: Dictionary = st_ultra["indirect"] as Dictionary
	_expect(str(st_ultra.get("quality_tier", "")) == "Ultra", "Ultra tier readback reports Ultra")
	_expect(int(sh_ultra.get("cascades", 0)) == 4, "Ultra tier uses 4 shadow cascades")
	_expect(absf(float(sh_ultra.get("max_distance_m", 0.0)) - 600.0) < 0.1, "Ultra tier calibrated default shadow max_distance == 600m (got %.1f)" % float(sh_ultra.get("max_distance_m", 0.0)))
	_expect(int(sh_ultra.get("directional_atlas_size", 0)) == 4096, "Ultra tier directional atlas == 4096")
	_expect(int(sh_ultra.get("positional_atlas_size", 0)) == 4096, "Ultra tier positional atlas == 4096")
	_expect(int(sh_ultra.get("soft_shadow_quality", 0)) == 4, "Ultra tier soft shadow quality == 4")
	_expect(bool((ind_ultra["ssil"] as Dictionary)["enabled"]), "Ultra tier enables SSIL")
	_expect(bool((ind_ultra["sdfgi"] as Dictionary)["enabled"]), "Ultra tier enables SDFGI by default")
	_expect(float((ind_ultra["ssao"] as Dictionary)["light_affect"]) <= 0.08, "Ultra tier keeps reduced SSAO direct-light bleed <= 0.08")

	# D. 4-Stage Ablation isolation & zero residual round-trip on Ultra
	lf.apply_calibrated_frame(-1.0, {}, "Ultra", {"preset_id": "A_crisp_daylight", "ablation_profile": "sun_sky_base"})
	var ab1: Dictionary = lf.capture_effective_lighting_state()
	_expect(not bool((ab1["shadow"] as Dictionary)["enabled"]), "Ablation sun_sky_base disables shadows")
	_expect(not bool(((ab1["indirect"] as Dictionary)["ssao"] as Dictionary)["enabled"]), "Ablation sun_sky_base disables SSAO")
	_expect(not bool((ab1["indirect"] as Dictionary)["material_ao_enabled"]), "Ablation sun_sky_base disables material AO")
	_expect(not bool(((ab1["indirect"] as Dictionary)["ssil"] as Dictionary)["enabled"]), "Ablation sun_sky_base disables SSIL")
	_expect(not bool(((ab1["indirect"] as Dictionary)["sdfgi"] as Dictionary)["enabled"]), "Ablation sun_sky_base disables SDFGI")
	_expect(not bool((ab1["atmosphere"] as Dictionary)["volumetric_fog_enabled"]), "Ablation sun_sky_base disables volumetric fog")
	_expect(not bool((ab1["atmosphere"] as Dictionary)["legacy_fog_enabled"]), "Ablation sun_sky_base keeps legacy fog OFF")
	_expect(not bool((ab1["atmosphere"] as Dictionary)["aerial_scatter_active"]), "Ablation sun_sky_base disables aerial scatter")
	_expect(bool((ab1["atmosphere"] as Dictionary)["sky_active"]), "Ablation sun_sky_base keeps sky active")

	lf.apply_calibrated_frame(-1.0, {}, "Ultra", {"preset_id": "A_crisp_daylight", "ablation_profile": "plus_shadows"})
	var ab2: Dictionary = lf.capture_effective_lighting_state()
	_expect(bool((ab2["shadow"] as Dictionary)["enabled"]), "Ablation plus_shadows enables directional shadows")
	_expect(bool((ab2["shadow"] as Dictionary)["contact_shadows_enabled"]), "Ablation plus_shadows enables contact shadows")
	_expect(not bool(((ab2["indirect"] as Dictionary)["ssao"] as Dictionary)["enabled"]), "Ablation plus_shadows keeps SSAO off")
	_expect(not bool((ab2["atmosphere"] as Dictionary)["volumetric_fog_enabled"]), "Ablation plus_shadows keeps volumetric fog off")

	lf.apply_calibrated_frame(-1.0, {}, "Ultra", {"preset_id": "A_crisp_daylight", "ablation_profile": "plus_ssao_ao"})
	var ab3: Dictionary = lf.capture_effective_lighting_state()
	_expect(bool((ab3["shadow"] as Dictionary)["enabled"]), "Ablation plus_ssao_ao keeps shadows on")
	_expect(bool(((ab3["indirect"] as Dictionary)["ssao"] as Dictionary)["enabled"]), "Ablation plus_ssao_ao enables SSAO")
	_expect(bool((ab3["indirect"] as Dictionary)["material_ao_enabled"]), "Ablation plus_ssao_ao enables material AO")
	_expect(not bool(((ab3["indirect"] as Dictionary)["ssil"] as Dictionary)["enabled"]), "Ablation plus_ssao_ao keeps SSIL off")
	_expect(not bool(((ab3["indirect"] as Dictionary)["sdfgi"] as Dictionary)["enabled"]), "Ablation plus_ssao_ao keeps SDFGI off")
	_expect(not bool((ab3["atmosphere"] as Dictionary)["volumetric_fog_enabled"]), "Ablation plus_ssao_ao keeps volumetric fog off")

	lf.apply_calibrated_frame(-1.0, {}, "Ultra", {"preset_id": "A_crisp_daylight", "ablation_profile": "plus_ssil_sdfgi_volfog"})
	var ab4: Dictionary = lf.capture_effective_lighting_state()
	_expect(bool((ab4["shadow"] as Dictionary)["enabled"]), "Ablation plus_ssil_sdfgi_volfog keeps shadows on")
	_expect(bool(((ab4["indirect"] as Dictionary)["ssao"] as Dictionary)["enabled"]), "Ablation plus_ssil_sdfgi_volfog keeps SSAO on")
	_expect(bool(((ab4["indirect"] as Dictionary)["ssil"] as Dictionary)["enabled"]), "Ablation plus_ssil_sdfgi_volfog enables SSIL")
	_expect(bool(((ab4["indirect"] as Dictionary)["sdfgi"] as Dictionary)["enabled"]), "Ablation plus_ssil_sdfgi_volfog enables SDFGI on Ultra")
	_expect(bool((ab4["atmosphere"] as Dictionary)["volumetric_fog_enabled"]), "Ablation plus_ssil_sdfgi_volfog enables volumetric fog")
	_expect(bool((ab4["atmosphere"] as Dictionary)["aerial_scatter_active"]), "Ablation plus_ssil_sdfgi_volfog enables aerial scatter")
	_expect(bool((ab4["atmosphere"] as Dictionary)["double_fog_prevented"]), "Ablation plus_ssil_sdfgi_volfog prevents double fog")

	# Return to stage 1 and confirm exact match with initial stage 1
	lf.apply_calibrated_frame(-1.0, {}, "Ultra", {"preset_id": "A_crisp_daylight", "ablation_profile": "sun_sky_base"})
	var ab1_again: Dictionary = lf.capture_effective_lighting_state()
	_expect(JSON.stringify(ab1_again) == JSON.stringify(ab1), "Ablation round-trip stage 1 -> 4 -> 1 leaves ZERO residual state")

	lf.unbind_targets()
	_teardown_test_rig(rig)


# ------------------------------------------------------------------------------
# 4. Single-Writer Enforcement for Tonemap & Exposure
# ------------------------------------------------------------------------------

func _run_single_writer_tonemap_exposure_enforcement_checks() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_test_rig("V07SingleWriterWorld")
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment
	var world: Node3D = rig["world"] as Node3D

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, world_env, world, root)
	lf.apply_calibrated_frame(-1.0, {}, "High", {"preset_id": "B_warm_sun_cool_sky"})

	var clean_st: Dictionary = lf.capture_effective_lighting_state()
	var clean_sw: Dictionary = clean_st["single_writer"] as Dictionary
	var clean_tm: Dictionary = clean_st["tonemap"] as Dictionary
	_expect(bool(clean_sw.get("ok", false)), "Single-writer audit clean immediately after authoritative apply")
	_expect(str(clean_sw.get("authoritative_writer", "")) == SeedLightingFrame.WRITER_ID, "Authoritative writer == SeedLightingFrame")
	_expect(str(clean_tm.get("authoritative_writer", "")) == SeedLightingFrame.WRITER_ID, "Tonemap authoritative writer == SeedLightingFrame")
	_expect(bool(clean_tm.get("single_writer_intact", false)), "Tonemap/exposure single_writer_intact == true")

	var expected_tm_mode: int = world_env.environment.tonemap_mode
	var expected_exposure: float = world_env.environment.tonemap_exposure
	var expected_white: float = world_env.environment.tonemap_white
	var expected_sun_energy: float = sun.light_energy

	# Simulate unauthorized second writer overwriting tonemap, exposure, and sun energy
	world_env.environment.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	world_env.environment.tonemap_exposure = 2.35
	world_env.environment.tonemap_white = 11.5
	sun.light_energy = 7.75

	var tampered_st: Dictionary = lf.capture_effective_lighting_state()
	var tampered_sw: Dictionary = tampered_st["single_writer"] as Dictionary
	var tampered_tm: Dictionary = tampered_st["tonemap"] as Dictionary
	var mut_fields: Array = tampered_sw.get("external_mutation_fields", []) as Array
	_expect(not bool(tampered_sw.get("ok", true)), "Single-writer audit detects unauthorized external overwrite")
	_expect(not bool(tampered_sw.get("tonemap_single_writer_ok", true)), "Detects external tonemap overwrite")
	_expect(not bool(tampered_sw.get("exposure_single_writer_ok", true)), "Detects external exposure overwrite")
	_expect(not bool(tampered_sw.get("sun_single_writer_ok", true)), "Detects external sun energy overwrite")
	_expect(not bool(tampered_tm.get("single_writer_intact", true)), "tonemap.single_writer_intact flips false on external tamper")
	_expect(mut_fields.has("environment.tonemap_mode"), "Reports mutated field environment.tonemap_mode")
	_expect(mut_fields.has("environment.tonemap_exposure"), "Reports mutated field environment.tonemap_exposure")

	# Enforce single-writer authority and verify full restoration
	var enforce_res: Dictionary = lf.enforce_single_writer_targets()
	_expect(bool(enforce_res.get("ok", false)) and bool(enforce_res.get("restored", false)), "enforce_single_writer_targets() restores authoritative frame")
	_expect(int(enforce_res.get("external_tamper_count", 0)) == 1, "External tamper count incremented to 1")
	_expect(world_env.environment.tonemap_mode == expected_tm_mode, "Restored authoritative tonemap_mode")
	_expect(absf(world_env.environment.tonemap_exposure - expected_exposure) < 0.0005, "Restored authoritative tonemap_exposure")
	_expect(absf(world_env.environment.tonemap_white - expected_white) < 0.005, "Restored authoritative tonemap_white")
	_expect(absf(sun.light_energy - expected_sun_energy) < 0.001, "Restored authoritative sun light_energy")

	var restored_st: Dictionary = lf.capture_effective_lighting_state()
	_expect(bool((restored_st["single_writer"] as Dictionary)["ok"]), "Single-writer audit clean again after enforcement")
	_expect(bool((restored_st["tonemap"] as Dictionary)["single_writer_intact"]), "tonemap.single_writer_intact == true after enforcement")

	lf.unbind_targets()
	_teardown_test_rig(rig)


# ------------------------------------------------------------------------------
# 5. SeedPerfTelemetryV2 Integration & Headless Visual Sign-Off Honesty
# ------------------------------------------------------------------------------

func _run_telemetry_integration_and_headless_honesty_checks() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_test_rig("V07TelemetryLightingWorld")
	var world: Node3D = rig["world"] as Node3D

	var telemetry: Node = PERF_V2_SCRIPT.new() as Node
	telemetry.name = "SeedPerfTelemetryV2"
	var attach_res: Dictionary = telemetry.call("attach_to_world", world, null, null, null, null, "High") as Dictionary
	_expect(bool(attach_res.get("ok", false)), "SeedPerfTelemetryV2 attached cleanly")
	_expect(attach_res.has("lighting_state") and attach_res["lighting_state"] is Dictionary, "attach_to_world returns initial lighting_state")

	for _i: int in range(8):
		telemetry.call("record_frame_sample", 0.0115)

	# Switch A -> B -> C -> A via SeedPerfTelemetryV2 and inspect telemetry JSON
	var r_a1: Dictionary = telemetry.call("apply_lighting_calibration", {"preset_id": "A_crisp_daylight", "shadow_experiment_id": "420m"}) as Dictionary
	_expect(bool(r_a1.get("ok", false)), "Telemetry apply_lighting_calibration A succeeded")
	var snap_a1_export: Dictionary = telemetry.call("export_telemetry_json", "", {"pretty": false}) as Dictionary
	_expect(bool(snap_a1_export.get("ok", false)), "Telemetry JSON export succeeded for preset A")
	var snap_a1_live: Dictionary = snap_a1_export.get("snapshot", {}) as Dictionary
	var parsed_a1_v: Variant = JSON.parse_string(str(snap_a1_export.get("json", "")))
	_expect(parsed_a1_v is Dictionary, "Telemetry JSON round-trip parsed cleanly for preset A")
	var snap_a1: Dictionary = parsed_a1_v as Dictionary

	_expect(str(snap_a1.get("lighting_preset_id", "")) == "A_crisp_daylight", "Telemetry records lighting_preset_id == A_crisp_daylight")
	_expect(str(snap_a1.get("lighting_calibration_preset_id", "")) == "A_crisp_daylight", "Telemetry records lighting_calibration_preset_id == A_crisp_daylight")
	_expect(str(snap_a1.get("lighting_ablation_profile_id", "")) == "plus_ssil_sdfgi_volfog", "Telemetry records default ablation profile")
	_expect(str(snap_a1.get("lighting_shadow_experiment_id", "")) == "420m", "Telemetry records shadow experiment 420m")
	_expect(str(snap_a1.get("lighting_authoritative_writer", "")) == SeedLightingFrame.WRITER_ID, "Telemetry records authoritative lighting writer")
	_expect(bool(snap_a1.get("lighting_single_writer_ok", false)), "Telemetry confirms single-writer integrity")

	# Switch B (with ablation stage 2 & 240m shadow experiment), then C (with Ultra tier), then back to High + A (420m)
	telemetry.call("apply_lighting_calibration", {"preset_id": "B_warm_sun_cool_sky", "ablation_profile": "plus_shadows", "shadow_experiment_id": "240m"})
	var snap_b: Dictionary = telemetry.call("sample_telemetry") as Dictionary
	_expect(str(snap_b.get("lighting_preset_id", "")) == "B_warm_sun_cool_sky", "Telemetry switched to preset B")
	_expect(str(snap_b.get("lighting_ablation_profile_id", "")) == "plus_shadows", "Telemetry recorded ablation plus_shadows")
	_expect(absf(float((snap_b["lighting_shadow_summary"] as Dictionary)["max_distance_m"]) - 240.0) < 0.1, "Telemetry shadow summary reflects 240m experiment")
	_expect(not bool((snap_b["lighting_indirect_summary"] as Dictionary)["ssao_enabled"]), "Telemetry indirect summary reflects SSAO disabled in plus_shadows")

	telemetry.call("apply_quality_tier", "Ultra", false)
	telemetry.call("apply_lighting_calibration", {"preset_id": "C_soft_overcast_wet_stone", "ablation_profile": "plus_ssil_sdfgi_volfog", "shadow_experiment_id": "600m"})
	var snap_c: Dictionary = telemetry.call("sample_telemetry") as Dictionary
	_expect(str(snap_c.get("quality_tier", "")) == "Ultra", "Telemetry switched to Ultra tier")
	_expect(str(snap_c.get("lighting_preset_id", "")) == "C_soft_overcast_wet_stone", "Telemetry switched to preset C")
	_expect(bool((snap_c["lighting_indirect_summary"] as Dictionary)["sdfgi_enabled"]), "Telemetry indirect summary reflects SDFGI enabled on Ultra")

	telemetry.call("apply_quality_tier", "High", false)
	telemetry.call("apply_lighting_calibration", {"preset_id": "A_crisp_daylight", "shadow_experiment_id": "420m"})
	var snap_a2: Dictionary = telemetry.call("sample_telemetry") as Dictionary

	# Verify exact zero-residual lighting_state between first A and returned A
	var a1_ls_json: String = JSON.stringify(snap_a1_live["lighting_state"])
	var a2_ls_json: String = JSON.stringify(snap_a2["lighting_state"])
	_expect(a2_ls_json == a1_ls_json, "Telemetry A -> B -> C -> A leaves ZERO residual lighting_state\nA1=%s\nA2=%s" % [a1_ls_json, a2_ls_json])
	_expect(int(snap_a2.get("lighting_preset_switch_count", 0)) >= 3, "Telemetry tracked preset switch count >= 3 (got %d)" % int(snap_a2.get("lighting_preset_switch_count", 0)))

	# Headless visual sign-off honesty check (NEVER falsely claim native Forward+ visual verification!)
	var ls: Dictionary = snap_a2["lighting_state"] as Dictionary
	var rend: Dictionary = ls["rendering"] as Dictionary
	var verif: Dictionary = ls["verification"] as Dictionary
	_expect(bool(rend.get("is_headless", false)), "Headless run honestly reports rendering.is_headless == true")
	_expect(not bool(rend.get("native_forward_plus_active", true)), "Headless run honestly reports native_forward_plus_active == false")
	_expect(str(rend.get("backend_class", "")) == "dummy_headless", "Headless run reports backend_class == dummy_headless (got '%s')" % str(rend.get("backend_class", "")))
	_expect(str(verif.get("signoff_scope", "")) == "parameter_state_only", "Headless run honestly marks verification.signoff_scope == parameter_state_only")
	_expect(not bool(verif.get("headless_visual_signoff_allowed", true)), "Headless run marks headless_visual_signoff_allowed == false")
	_expect(not bool(verif.get("native_visual_verification_complete", true)), "Headless run marks native_visual_verification_complete == false")
	_expect(str(snap_a2.get("visual_signoff_scope", "")) == "parameter_state_only", "Telemetry snapshot marks visual_signoff_scope == parameter_state_only")

	# Clean clear_lighting_calibration + teardown
	var clr_res: Dictionary = telemetry.call("clear_lighting_calibration") as Dictionary
	_expect(bool(clr_res.get("ok", false)) and bool(clr_res.get("calibration_cleared", false)), "clear_lighting_calibration succeeded cleanly")
	var post_clr_ls: Dictionary = clr_res.get("effective_lighting_state", {}) as Dictionary
	_expect(str(post_clr_ls.get("calibration_preset_id", "stale")) == "", "clear_lighting_calibration leaves zero calibration_preset_id residual")

	telemetry.call("detach_and_cleanup")
	_teardown_test_rig(rig)

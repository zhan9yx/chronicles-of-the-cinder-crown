extends SceneTree

## M1-02 Headless Verification Suite (`headless_m1_lighting_profile.gd`).
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_m1_lighting_profile.gd
##
## Verifies:
## 1. 100% readback parity across all 4 tiers (Low / Medium / High / Ultra) between
##    SeedQualityProfile, SeedVisualBudget, SeedPerfTelemetryV2, and SeedLightingFrame
##    (including live DirectionalLight3D, WorldEnvironment, and Viewport readback).
## 2. High tier RTX 4060 1080p60 target contract (AgX tonemapper, 2048 2-split 135m
##    shadows, 0.55m micro-voxel SSAO, SSIL off on High / high on Ultra, SSR max_steps=28
##    on High / 48 on Ultra, SDFGI off + candidate_4cascade 0.25m safe-skip on headless/compat)
##    plus Ultra showcase contract (4096 4-split 320m shadows, 0.60m SSAO, SSIL on).
## 3. Mutually exclusive temporal AA contract (native -> TAA + screen_space_aa DISABLED;
##    scaled -> FSR2 + use_taa false + screen_space_aa DISABLED; NEVER double temporal AA).
## 4. All 6 independent all-conditions lighting presets (`dawn_clear`, `noon_clear`,
##    `overcast`, `rain`, `dusk`, `night`) via canonical 5-arg `resolve_lighting_frame`,
##    plus BiomeAtmosphere and InteriorExposure modulation.
## 5. Strict 0 orphan-node leak teardown and single-writer integrity.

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


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_children_before: int = root.get_child_count()

	_test_1_four_tier_readback_parity()
	_test_2_high_tier_contract_and_sdfgi_ablation()
	_test_3_mutually_exclusive_temporal_aa_contract()
	_test_4_six_all_conditions_presets_and_modifiers()
	_test_5_telemetry_monotonicity_and_single_writer_parity()

	SeedLightingFrame.reset_diagnostics()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	var root_delta: int = root.get_child_count() - root_children_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_m1_lighting_profile checks=%d orphan_delta=%d" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_m1_lighting_profile passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)
	return false


func _make_rig(rig_name: String) -> Dictionary:
	var world := Node3D.new()
	world.name = rig_name
	root.add_child(world)

	var vp := SubViewport.new()
	vp.name = "TestViewport"
	vp.size = Vector2i(1920, 1080)
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	world.add_child(vp)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	vp.add_child(sun)

	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	world_env.environment = Environment.new()
	vp.add_child(world_env)

	var cam := Camera3D.new()
	cam.name = "MainCamera"
	cam.current = true
	vp.add_child(cam)

	return {
		"world": world,
		"viewport": vp,
		"sun": sun,
		"world_env": world_env,
		"camera": cam,
	}


func _teardown_rig(rig: Dictionary) -> void:
	var world: Node3D = rig["world"] as Node3D
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment
	SeedLightingFrame.clear_target_state(world_env, sun)
	world_env.environment = null
	root.remove_child(world)
	world.free()


func _values_match(a: Variant, b: Variant) -> bool:
	if (a is float or a is int) and (b is float or b is int):
		return absf(float(a) - float(b)) <= 0.001
	return a == b


# ============================================================================
# 1. Four-Tier Readback Parity Across All Four Authorities
# ============================================================================

func _test_1_four_tier_readback_parity() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_rig("M1ParityWorld")
	var vp: SubViewport = rig["viewport"] as SubViewport
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, world_env, vp, vp)

	for tier_idx: int in range(SeedQualityProfile.QUALITY_TIERS.size()):
		var tier: String = SeedQualityProfile.QUALITY_TIERS[tier_idx]
		var qp: Dictionary = SeedQualityProfile.get_profile(tier)
		var vb: Dictionary = SeedVisualBudget.get_tier_visual_policy(tier)
		var pt: Dictionary = SeedPerfTelemetryV2.get_tier_profile(tier)
		var lfp: Dictionary = SeedLightingFrame.get_tier_lighting_profile(tier)

		# Static table 100% parity across all 4 classes for every shared key
		for key: String in SeedQualityProfile.PARITY_SHARED_KEYS:
			_expect(_values_match(qp.get(key), vb.get(key)), "Tier %s parity SeedQualityProfile vs SeedVisualBudget key '%s' (%s vs %s)" % [tier, key, str(qp.get(key)), str(vb.get(key))])
			_expect(_values_match(qp.get(key), pt.get(key)), "Tier %s parity SeedQualityProfile vs SeedPerfTelemetryV2 key '%s' (%s vs %s)" % [tier, key, str(qp.get(key)), str(pt.get(key))])
			_expect(_values_match(qp.get(key), lfp.get(key)), "Tier %s parity SeedQualityProfile vs SeedLightingFrame key '%s' (%s vs %s)" % [tier, key, str(qp.get(key)), str(lfp.get(key))])

		# Live apply & readback parity using dawn_clear (ssao_condition_scale == 1.0)
		SeedLightingFrame.begin_tick(100 + tier_idx)
		var frame: Dictionary = SeedLightingFrame.resolve_lighting_frame(
			tier,
			{"condition_id": "dawn_clear"},
			{"weather_id": "clear"},
			{},
			{}
		)
		var apply_res: Dictionary = lf.apply_frame(frame, true)
		_expect(bool(apply_res.get("ok", false)), "Tier %s live apply succeeded" % tier)
		_expect(str(apply_res.get("last_writer", "")) == SeedLightingFrame.WRITER_ID, "Tier %s sole writer == SeedLightingFrame" % tier)

		var live: Dictionary = lf.capture_effective_lighting_state()
		var sh: Dictionary = live["shadow"] as Dictionary
		var ind: Dictionary = live["indirect"] as Dictionary
		var ssao: Dictionary = ind["ssao"] as Dictionary
		var ssil: Dictionary = ind["ssil"] as Dictionary
		var sdfgi: Dictionary = ind["sdfgi"] as Dictionary
		var ssr: Dictionary = ind["ssr"] as Dictionary
		var atmo: Dictionary = live["atmosphere"] as Dictionary
		var lvp: Dictionary = live["viewport"] as Dictionary

		_expect(str(live.get("quality_tier", "")) == tier, "Live readback quality_tier == %s" % tier)
		_expect(int(sh["directional_atlas_size"]) == int(qp["directional_shadow_size"]), "Tier %s live directional_atlas_size == %d" % [tier, int(qp["directional_shadow_size"])])
		_expect(int(sh["positional_atlas_size"]) == int(qp["positional_shadow_atlas_size"]), "Tier %s live positional_atlas_size == %d" % [tier, int(qp["positional_shadow_atlas_size"])])
		_expect(absf(float(sh["max_distance_m"]) - float(qp["directional_shadow_max_distance_m"])) < 0.05, "Tier %s live shadow max_distance == %.1f" % [tier, float(qp["directional_shadow_max_distance_m"])])
		_expect(int(sh["cascades"]) == int(qp["directional_shadow_splits"]), "Tier %s live shadow cascades == %d" % [tier, int(qp["directional_shadow_splits"])])
		_expect(int(sh["soft_shadow_quality"]) == int(qp["shadow_soft_quality"]), "Tier %s live shadow soft_quality == %d" % [tier, int(qp["shadow_soft_quality"])])

		_expect(bool(ssao["enabled"]) == bool(qp["ssao_enabled"]), "Tier %s live ssao_enabled == %s" % [tier, str(qp["ssao_enabled"])])
		_expect(absf(float(ssao["radius"]) - float(qp["ssao_radius"])) < 0.005, "Tier %s live ssao_radius == %.3f" % [tier, float(qp["ssao_radius"])])
		_expect(absf(float(ssao["intensity"]) - float(qp["ssao_intensity"])) < 0.005, "Tier %s live ssao_intensity == %.3f" % [tier, float(qp["ssao_intensity"])])

		_expect(bool(ssil["enabled"]) == bool(qp["ssil_enabled"]), "Tier %s live ssil_enabled == %s" % [tier, str(qp["ssil_enabled"])])
		_expect(str(ssil["mode"]) == str(qp["ssil_mode"]), "Tier %s live ssil_mode == %s" % [tier, str(qp["ssil_mode"])])

		_expect(bool(sdfgi["enabled"]) == bool(qp["sdfgi_enabled"]), "Tier %s live sdfgi_enabled == %s" % [tier, str(qp["sdfgi_enabled"])])
		_expect(str(sdfgi["mode"]) == str(qp["sdfgi_mode"]), "Tier %s live sdfgi_mode == %s" % [tier, str(qp["sdfgi_mode"])])
		_expect(int(sdfgi["cascades"]) == int(qp["sdfgi_cascades"]), "Tier %s live sdfgi_cascades == %d" % [tier, int(qp["sdfgi_cascades"])])
		_expect(absf(float(sdfgi["min_cell_size"]) - float(qp["sdfgi_min_cell_size"])) < 0.005, "Tier %s live sdfgi_min_cell_size == %.3f" % [tier, float(qp["sdfgi_min_cell_size"])])
		_expect(bool(sdfgi["use_occlusion"]) == bool(qp["sdfgi_use_occlusion"]), "Tier %s live sdfgi_use_occlusion == %s" % [tier, str(qp["sdfgi_use_occlusion"])])
		# Headless safety: live Godot Environment.sdfgi_enabled stays false under Dummy headless backend
		_expect(not world_env.environment.sdfgi_enabled, "Tier %s safely skips Environment.sdfgi_enabled on headless backend" % tier)

		_expect(bool(ssr["enabled"]) == bool(qp["ssr_enabled"]), "Tier %s live ssr_enabled == %s" % [tier, str(qp["ssr_enabled"])])
		_expect(int(ssr["max_steps"]) == int(qp["ssr_max_steps"]), "Tier %s live ssr_max_steps == %d" % [tier, int(qp["ssr_max_steps"])])

		_expect(bool(atmo["volumetric_fog_enabled"]) == bool(qp["volumetric_fog_enabled"]), "Tier %s live volumetric_fog_enabled == %s" % [tier, str(qp["volumetric_fog_enabled"])])
		_expect(absf(float(atmo["volumetric_fog_length_m"]) - float(qp["volumetric_fog_length_m"])) < 0.05, "Tier %s live volumetric_fog_length_m == %.1f" % [tier, float(qp["volumetric_fog_length_m"])])

		_expect(bool(lvp["use_taa"]) == bool(qp["use_taa"]), "Tier %s live viewport use_taa == %s" % [tier, str(qp["use_taa"])])
		_expect(int(lvp["screen_space_aa"]) == int(qp["screen_space_aa"]), "Tier %s live viewport screen_space_aa == %d" % [tier, int(qp["screen_space_aa"])])
		_expect(int(lvp["msaa_3d"]) == int(qp["msaa_3d"]), "Tier %s live viewport msaa_3d == %d" % [tier, int(qp["msaa_3d"])])
		_expect(not bool(lvp["double_temporal_aa"]), "Tier %s live viewport double_temporal_aa == false" % tier)

	lf.unbind_targets()
	_teardown_rig(rig)


# ============================================================================
# 2. High Tier RTX 4060 1080p60 Contract & SDFGI Candidate Ablation Toggle
# ============================================================================

func _test_2_high_tier_contract_and_sdfgi_ablation() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_rig("M1HighContractWorld")
	var vp: SubViewport = rig["viewport"] as SubViewport
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment

	var high_p: Dictionary = SeedQualityProfile.get_profile("High")
	var ultra_p: Dictionary = SeedQualityProfile.get_profile("Ultra")

	# Tonemapper: AgX (fallback Filmic if engine enum differs)
	var pref_tm: int = SeedQualityProfile.get_preferred_tonemap_mode()
	if ClassDB.class_has_integer_constant(&"Environment", &"TONE_MAPPER_AGX"):
		_expect(pref_tm == ClassDB.class_get_integer_constant(&"Environment", &"TONE_MAPPER_AGX"), "Godot 4.7 selects Environment.TONE_MAPPER_AGX")
		_expect(str(high_p["tonemap_mode_name"]) == "AGX", "High profile tonemap_mode_name == AGX")
	else:
		_expect(pref_tm == Environment.TONE_MAPPER_FILMIC, "Fallback selects Environment.TONE_MAPPER_FILMIC")

	# Directional shadow: High RTX 4060 1080p60 (2048, 2 splits, 135m); Ultra full showcase (4096, 4 splits, 320m)
	_expect(int(high_p["directional_shadow_size"]) == 2048, "High directional_shadow_size == 2048")
	_expect(int(high_p["directional_shadow_splits"]) == 2, "High directional_shadow_splits == 2")
	var high_sh_dist: float = float(high_p["directional_shadow_max_distance_m"])
	_expect(absf(high_sh_dist - 135.0) < 0.01 and high_sh_dist >= 120.0 and high_sh_dist <= 160.0, "High shadow max_distance == 135.0m in [120, 160]m")
	_expect(int(ultra_p["directional_shadow_size"]) == 4096, "Ultra directional_shadow_size == 4096")
	_expect(int(ultra_p["directional_shadow_splits"]) == 4, "Ultra directional_shadow_splits == 4")
	_expect(absf(float(ultra_p["directional_shadow_max_distance_m"]) - 320.0) < 0.01, "Ultra shadow max_distance == 320.0m")

	# SSAO: tight micro-voxel contact radius (High 0.55m for RTX 4060 1080p60; Ultra 0.60m from lighting_peeper SSOT)
	_expect(bool(high_p["ssao_enabled"]), "High SSAO enabled")
	var ssao_r: float = float(high_p["ssao_radius"])
	_expect(absf(ssao_r - 0.55) < 0.005 and ssao_r >= 0.5 and ssao_r <= 0.9, "High SSAO radius == 0.55m in [0.5, 0.9]m (got %.3f)" % ssao_r)
	var ultra_ssao_r: float = float(ultra_p["ssao_radius"])
	var expected_ultra_ssao_r: float = float(SeedWorldgenConfig.get_value("lighting_peeper", "ssao_radius_outdoor", 0.60))
	_expect(absf(ultra_ssao_r - expected_ultra_ssao_r) < 0.005 and ultra_ssao_r >= 0.5 and ultra_ssao_r <= 0.9, "Ultra SSAO radius == %.2fm in [0.5, 0.9]m (got %.3f)" % [expected_ultra_ssao_r, ultra_ssao_r])

	# SSIL: off on High for RTX 4060 1080p60 budget; enabled on Ultra showcase tier
	_expect(not bool(high_p["ssil_enabled"]) and str(high_p["ssil_mode"]) == "off", "High disables SSIL for RTX 4060 1080p60 budget")
	_expect(bool(ultra_p["ssil_enabled"]) and str(ultra_p["ssil_mode"]) == "high", "Ultra enables SSIL at high quality")

	# SSR: enabled (High max_steps = 28 for RTX 4060 1080p60; Ultra max_steps = 48)
	_expect(bool(high_p["ssr_enabled"]) and int(high_p["ssr_max_steps"]) == 28, "High SSR enabled with max_steps == 28")
	_expect(bool(ultra_p["ssr_enabled"]) and int(ultra_p["ssr_max_steps"]) == 48, "Ultra SSR enabled with max_steps == 48")

	# SDFGI: off by default, candidate_4cascade config exposes 4 cascades, 0.25m, occlusion enabled
	_expect(str(high_p["sdfgi_mode"]) == "off" and not bool(high_p["sdfgi_enabled"]), "High SDFGI defaults to off")
	var cand: Dictionary = SeedQualityProfile.get_sdfgi_candidate_config("High")
	_expect(bool(cand["sdfgi_enabled"]), "High SDFGI candidate has sdfgi_enabled == true")
	_expect(str(cand["sdfgi_mode"]) == "candidate_4cascade", "High SDFGI candidate mode == candidate_4cascade")
	_expect(int(cand["sdfgi_cascades"]) == 4, "High SDFGI candidate uses 4 cascades")
	_expect(absf(float(cand["sdfgi_min_cell_size"]) - 0.25) < 0.001, "High SDFGI candidate min_cell_size == 0.25m")
	_expect(bool(cand["sdfgi_use_occlusion"]), "High SDFGI candidate enables occlusion")

	# Ablation toggle: off -> candidate_4cascade -> off without crash on headless backend
	var high_cand_profile: Dictionary = SeedQualityProfile.get_profile("High", {"sdfgi_mode": "candidate_4cascade"})
	_expect(bool(high_cand_profile["sdfgi_enabled"]) and str(high_cand_profile["sdfgi_mode"]) == "candidate_4cascade", "SeedQualityProfile toggles High SDFGI candidate cleanly")
	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, world_env, vp, vp)

	SeedLightingFrame.begin_tick(210)
	var f_cand: Dictionary = SeedLightingFrame.resolve_lighting_frame(high_cand_profile, {"condition_id": "noon_clear"}, {"weather_id": "clear"}, {}, {})
	var res_cand: Dictionary = lf.apply_frame(f_cand, true)
	_expect(bool(res_cand.get("ok", false)), "Applying High SDFGI candidate_4cascade succeeds cleanly in headless without crash")
	var st_cand: Dictionary = lf.capture_effective_lighting_state()
	var sdfgi_rb: Dictionary = (st_cand["indirect"] as Dictionary)["sdfgi"] as Dictionary
	_expect(bool(sdfgi_rb["enabled"]), "High SDFGI candidate configured enabled == true")
	_expect(str(sdfgi_rb["mode"]) == "candidate_4cascade", "High SDFGI candidate readback mode == candidate_4cascade")
	_expect(int(sdfgi_rb["cascades"]) == 4 and absf(float(sdfgi_rb["min_cell_size"]) - 0.25) < 0.001, "High SDFGI candidate live readback 4 cascades @ 0.25m")
	_expect(bool(sdfgi_rb["use_occlusion"]), "High SDFGI candidate live readback occlusion == true")
	_expect(bool(sdfgi_rb["skipped_on_renderer"]) and not bool(sdfgi_rb["hardware_active"]) and not world_env.environment.sdfgi_enabled, "Headless safely skips hardware SDFGI without crash")

	SeedLightingFrame.begin_tick(211)
	var f_off: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"condition_id": "noon_clear"}, {"weather_id": "clear"}, {}, {})
	lf.apply_frame(f_off, true)
	var st_off: Dictionary = lf.capture_effective_lighting_state()
	var sdfgi_off: Dictionary = (st_off["indirect"] as Dictionary)["sdfgi"] as Dictionary
	_expect(not bool(sdfgi_off["enabled"]) and str(sdfgi_off["mode"]) == "off", "Toggling SDFGI back to off leaves zero residual")

	lf.unbind_targets()
	_teardown_rig(rig)


# ============================================================================
# 3. Mutually Exclusive Temporal AA Contract (Native TAA vs Scaled FSR2)
# ============================================================================

func _test_3_mutually_exclusive_temporal_aa_contract() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_rig("M1AntiAliasingWorld")
	var vp: SubViewport = rig["viewport"] as SubViewport
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, world_env, vp, vp)

	# Sweep all 4 tiers across native & scaled factors -> NEVER double temporal AA!
	for tier: String in SeedQualityProfile.QUALITY_TIERS:
		for scale_f: float in [1.0, 0.99, 0.85, 0.75, 0.67, 0.50]:
			var aa: Dictionary = SeedQualityProfile.resolve_aa_contract(tier, scale_f)
			_expect(not bool(aa["double_temporal_aa"]), "Tier %s scale=%.2f has zero double temporal AA" % [tier, scale_f])
			_expect(not (bool(aa["use_taa"]) and bool(aa["fsr2_enabled"])), "Tier %s scale=%.2f mutually excludes use_taa and fsr2" % [tier, scale_f])
			if bool(aa["use_taa"]):
				_expect(int(aa["screen_space_aa"]) == int(Viewport.SCREEN_SPACE_AA_DISABLED), "Tier %s scale=%.2f TAA disables screen_space_aa" % [tier, scale_f])
			if bool(aa["fsr2_enabled"]):
				_expect(not bool(aa["use_taa"]) and int(aa["screen_space_aa"]) == int(Viewport.SCREEN_SPACE_AA_DISABLED) and int(aa["msaa_3d"]) == int(Viewport.MSAA_DISABLED), "Tier %s scale=%.2f FSR2 disables TAA, SSAA, and MSAA" % [tier, scale_f])

	# Live Viewport verification on High: native (1.0) -> TAA, scaled (0.75) -> FSR2
	SeedLightingFrame.begin_tick(301)
	var f_native: Dictionary = SeedLightingFrame.resolve_lighting_frame(
		SeedQualityProfile.get_profile("High", {"scaling_3d_scale": 1.0}),
		{"condition_id": "noon_clear"},
		{"weather_id": "clear"},
		{},
		{}
	)
	lf.apply_frame(f_native, true)
	_expect(vp.use_taa, "Live High native viewport enables use_taa == true")
	_expect(vp.screen_space_aa == Viewport.SCREEN_SPACE_AA_DISABLED, "Live High native viewport sets screen_space_aa == DISABLED")
	_expect(vp.scaling_3d_mode == Viewport.SCALING_3D_MODE_BILINEAR, "Live High native viewport uses BILINEAR (no FSR2)")
	_expect(absf(vp.scaling_3d_scale - 1.0) < 0.001, "Live High native viewport scaling_3d_scale == 1.0")

	SeedLightingFrame.begin_tick(302)
	var f_scaled: Dictionary = SeedLightingFrame.resolve_lighting_frame(
		SeedQualityProfile.get_profile("High", {"scaling_3d_scale": 0.75}),
		{"condition_id": "noon_clear"},
		{"weather_id": "clear"},
		{},
		{}
	)
	lf.apply_frame(f_scaled, true)
	_expect(not vp.use_taa, "Live High scaled viewport disables use_taa == false (zero double temporal AA)")
	_expect(vp.screen_space_aa == Viewport.SCREEN_SPACE_AA_DISABLED, "Live High scaled viewport sets screen_space_aa == DISABLED")
	_expect(int(vp.scaling_3d_mode) == SeedQualityProfile.get_fsr2_scaling_mode(), "Live High scaled viewport enables FSR2 scaling mode")
	_expect(absf(vp.scaling_3d_scale - 0.75) < 0.001, "Live High scaled viewport scaling_3d_scale == 0.75")
	var st_scaled: Dictionary = lf.capture_effective_lighting_state()
	var rb_vp: Dictionary = st_scaled["viewport"] as Dictionary
	_expect(bool(rb_vp["fsr2_enabled"]) and not bool(rb_vp["use_taa"]) and not bool(rb_vp["double_temporal_aa"]), "Live readback confirms FSR2 active with zero double temporal AA")

	lf.unbind_targets()
	_teardown_rig(rig)


# ============================================================================
# 4. Six Independent All-Conditions Lighting Presets & Modifiers
# ============================================================================

func _test_4_six_all_conditions_presets_and_modifiers() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_rig("M1AllConditionsWorld")
	var vp: SubViewport = rig["viewport"] as SubViewport
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, world_env, vp, vp)

	var cond_names: Array[String] = SeedLightingFrame.get_condition_preset_names()
	_expect(cond_names.size() == 6, "SeedLightingFrame exposes exactly 6 all-conditions presets (got %d)" % cond_names.size())
	var req_conds: Array[String] = ["dawn_clear", "noon_clear", "overcast", "rain", "dusk", "night"]
	for c: String in req_conds:
		_expect(cond_names.has(c), "All-conditions preset list includes '%s'" % c)

	var condition_weather_map: Dictionary = {
		"dawn_clear": {"weather_id": "clear", "cloud_cover": 0.14},
		"noon_clear": {"weather_id": "clear", "cloud_cover": 0.12},
		"overcast": {"weather_id": "overcast", "cloud_cover": 0.80},
		"rain": {"weather_id": "rain", "cloud_cover": 0.90, "wetness": 0.85, "rain_intensity": 0.80},
		"dusk": {"weather_id": "clear", "cloud_cover": 0.18},
		"night": {"weather_id": "clear", "cloud_cover": 0.15},
	}

	var frames: Dictionary = {}
	var signatures: Dictionary = {}
	for i: int in range(req_conds.size()):
		var cid: String = req_conds[i]
		SeedLightingFrame.begin_tick(400 + i)
		var f: Dictionary = SeedLightingFrame.resolve_lighting_frame(
			"High",
			{"condition_id": cid},
			condition_weather_map[cid] as Dictionary,
			{"biome_id": "temperate_coastal"},
			{"is_indoors": false}
		)
		frames[cid] = f
		var sig: String = str(f.get("frame_signature", ""))
		_expect(not sig.is_empty(), "Condition '%s' produces non-empty frame_signature" % cid)
		_expect(not signatures.has(sig), "Condition '%s' produces unique lighting frame signature" % cid)
		signatures[sig] = cid
		_expect(str(f.get("condition_id", "")) == cid, "Condition '%s' reports matching condition_id" % cid)

		var apply_r: Dictionary = lf.apply_frame(f, true)
		_expect(bool(apply_r.get("ok", false)), "Condition '%s' applied cleanly to live nodes" % cid)
		_expect(not world_env.environment.fog_enabled, "Condition '%s' keeps legacy distance fog OFF (0 double fog)" % cid)

		# Valid monotonic bounds check (no NaN/Inf/negative values)
		var sun_e: float = float((f["sun"] as Dictionary)["energy"])
		var amb_e: float = float((f["ambient"] as Dictionary)["energy"])
		var exp_v: float = float((f["tonemap"] as Dictionary)["exposure"])
		var vf_d: float = float((f["fog"] as Dictionary)["volumetric_fog_density"])
		_expect(sun_e > 0.0 and not is_nan(sun_e) and not is_inf(sun_e), "Condition '%s' sun_energy valid (%.3f)" % [cid, sun_e])
		_expect(amb_e > 0.0 and not is_nan(amb_e) and not is_inf(amb_e), "Condition '%s' ambient_energy valid (%.3f)" % [cid, amb_e])
		_expect(exp_v >= 0.90 and exp_v <= 1.08, "Condition '%s' exposure bounded (%.3f)" % [cid, exp_v])
		_expect(vf_d >= 0.0015 and vf_d <= 0.0085, "Condition '%s' volumetric_fog_density bounded (%.5f)" % [cid, vf_d])

	# Specific quality assertions for noon_clear (must shine standalone!)
	var f_noon: Dictionary = frames["noon_clear"] as Dictionary
	var noon_sun: Dictionary = f_noon["sun"] as Dictionary
	var noon_amb: Dictionary = f_noon["ambient"] as Dictionary
	var noon_tm: Dictionary = f_noon["tonemap"] as Dictionary
	var noon_fog: Dictionary = f_noon["fog"] as Dictionary
	var noon_sun_col: Color = noon_sun["color"] as Color
	var noon_amb_col: Color = noon_amb["color"] as Color
	var noon_ratio: float = float((f_noon["metrics"] as Dictionary)["sun_to_ambient_ratio"])
	_expect(float(noon_sun["elevation_deg"]) >= 45.0, "noon_clear has high midday sun elevation (%.1f deg)" % float(noon_sun["elevation_deg"]))
	_expect(noon_sun_col.r > noon_sun_col.b + 0.08, "noon_clear sun is warm (r=%.3f > b=%.3f)" % [noon_sun_col.r, noon_sun_col.b])
	_expect(noon_amb_col.b > noon_amb_col.r + 0.45, "noon_clear sky fill is crisp cool cerulean (b=%.3f > r=%.3f)" % [noon_amb_col.b, noon_amb_col.r])
	_expect(noon_ratio >= 4.5, "noon_clear maintains rich sun-to-sky contrast >= 4.5 (got %.2f)" % noon_ratio)
	_expect(float(noon_tm["exposure"]) >= 0.95 and float(noon_tm["exposure"]) <= 1.02, "noon_clear exposure in [0.95, 1.02] (got %.3f)" % float(noon_tm["exposure"]))
	var noon_vf: float = float(noon_fog["volumetric_fog_density"])
	_expect(noon_vf >= 0.0018 and noon_vf <= 0.0025, "noon_clear ultra-crisp volumetric fog density in [0.0018, 0.0025] (got %.5f)" % noon_vf)

	# Specific quality assertions for overcast (diffuse sky + strong structural AO)
	var f_over: Dictionary = frames["overcast"] as Dictionary
	var over_ratio: float = float((f_over["metrics"] as Dictionary)["sun_to_ambient_ratio"])
	var over_fx: Dictionary = f_over["post_fx"] as Dictionary
	var over_vf: float = float((f_over["fog"] as Dictionary)["volumetric_fog_density"])
	_expect(float((f_over["ambient"] as Dictionary)["energy"]) > float(noon_amb["energy"]), "overcast ambient_energy exceeds noon_clear (diffuse sky dominant)")
	_expect(over_ratio < 3.0, "overcast is diffuse-dominant (sun/ambient < 3.0, got %.2f)" % over_ratio)
	_expect(float(over_fx["ssao_intensity"]) > float(over_fx["ssao_base_intensity"]), "overcast boosts structural micro-contact SSAO intensity (%.3f > %.3f)" % [float(over_fx["ssao_intensity"]), float(over_fx["ssao_base_intensity"])])
	_expect(over_vf > noon_vf, "overcast fog density exceeds clear noon (%.5f > %.5f)" % [over_vf, noon_vf])

	# Specific quality assertions for rain (denser mist + wet stone + SSR active)
	var f_rain: Dictionary = frames["rain"] as Dictionary
	var rain_vf: float = float((f_rain["fog"] as Dictionary)["volumetric_fog_density"])
	var rain_surf: Dictionary = (f_rain["calibration"] as Dictionary)["surface_calibration"] as Dictionary
	_expect(rain_vf > over_vf, "rain volumetric fog scales above overcast (%.5f > %.5f)" % [rain_vf, over_vf])
	_expect(float(rain_surf["wetness_bias"]) >= 0.75, "rain enables high surface wetness_bias (%.2f)" % float(rain_surf["wetness_bias"]))
	_expect(float(rain_surf["material_roughness_bias"]) < -0.15, "rain lowers surface roughness for wet sheen")
	_expect(bool((f_rain["post_fx"] as Dictionary)["ssr_enabled"]), "rain keeps SSR enabled on High")

	# Specific quality assertions for dawn_clear & dusk
	var f_dawn: Dictionary = frames["dawn_clear"] as Dictionary
	var f_dusk: Dictionary = frames["dusk"] as Dictionary
	_expect(float((f_dawn["sun"] as Dictionary)["elevation_deg"]) < 25.0 and float((f_dawn["sun"] as Dictionary)["elevation_deg"]) > 10.0, "dawn_clear has low raking morning sun angle")
	_expect(float((f_dusk["sun"] as Dictionary)["elevation_deg"]) < 20.0 and float((f_dusk["sun"] as Dictionary)["elevation_deg"]) > 8.0, "dusk has low warm evening sun angle")
	_expect(absf(float((f_dawn["sun"] as Dictionary)["azimuth_deg"]) - float((f_dusk["sun"] as Dictionary)["azimuth_deg"])) > 90.0, "dawn_clear and dusk have distinct solar azimuths")

	# Specific quality assertions for night (NEVER brightened into fake daylight!)
	var f_night: Dictionary = frames["night"] as Dictionary
	_expect(bool((f_night["metrics"] as Dictionary)["is_night"]), "night marks is_night == true")
	_expect(float((f_night["sun"] as Dictionary)["energy"]) <= 0.35, "night moonlight energy stays genuinely low <= 0.35 (got %.3f)" % float((f_night["sun"] as Dictionary)["energy"]))
	_expect(float((f_night["ambient"] as Dictionary)["energy"]) <= 0.20, "night ambient_energy stays genuinely nocturnal <= 0.20 (got %.3f)" % float((f_night["ambient"] as Dictionary)["energy"]))
	_expect(float((f_night["tonemap"] as Dictionary)["exposure"]) <= 1.02, "night never cranks exposure to fake daylight (got %.3f)" % float((f_night["tonemap"] as Dictionary)["exposure"]))
	_expect(float((f_night["metrics"] as Dictionary)["lantern_lift_multiplier"]) >= 1.5, "night lifts local lantern/torch illumination (got %.2f)" % float((f_night["metrics"] as Dictionary)["lantern_lift_multiplier"]))

	# BiomeAtmosphere & InteriorExposure deterministic modulation checks
	var f_alpine: Dictionary = SeedLightingFrame.resolve_lighting_frame(
		"High",
		{"condition_id": "noon_clear"},
		{"weather_id": "clear"},
		{"biome_id": "alpine_snow", "altitude_m": 1800.0, "fog_density_mult": 0.78},
		{"is_indoors": false}
	)
	var f_valley_mist: Dictionary = SeedLightingFrame.resolve_lighting_frame(
		"High",
		{"condition_id": "overcast"},
		{"weather_id": "valley_mist", "fog_bias": 0.4},
		{"biome_id": "river_valley", "fog_density_mult": 1.25},
		{"is_indoors": false}
	)
	var f_interior: Dictionary = SeedLightingFrame.resolve_lighting_frame(
		"High",
		{"condition_id": "rain"},
		{"weather_id": "rain", "wetness": 0.85},
		{"biome_id": "temperate_coastal"},
		{"is_indoors": true, "enclosure_01": 0.90, "exposure_offset": 0.06}
	)
	_expect(float((f_valley_mist["fog"] as Dictionary)["volumetric_fog_density"]) > float((f_alpine["fog"] as Dictionary)["volumetric_fog_density"]) * 2.0, "BiomeAtmosphere + valley_mist scales fog cleanly above crisp alpine snow")
	_expect(float((f_interior["fog"] as Dictionary)["volumetric_fog_density"]) < float((f_rain["fog"] as Dictionary)["volumetric_fog_density"]) * 0.6, "InteriorExposure damps outdoor rain fog indoors")
	_expect(float((f_interior["ambient"] as Dictionary)["energy"]) < float((f_rain["ambient"] as Dictionary)["energy"]), "InteriorExposure attenuates exterior sky ambient indoors")
	_expect(bool((f_interior["interior_exposure"] as Dictionary)["voxel_gi_preferred"]), "Enclosed High interior flags VoxelGI indoor candidate")

	lf.unbind_targets()
	_teardown_rig(rig)


# ============================================================================
# 5. Telemetry Monotonicity, Live Parity & Single-Writer Integrity
# ============================================================================

func _test_5_telemetry_monotonicity_and_single_writer_parity() -> void:
	SeedLightingFrame.reset_diagnostics()
	var mono: Dictionary = SeedPerfTelemetryV2.verify_tier_budget_monotonicity()
	_expect(bool(mono.get("ok", false)), "SeedPerfTelemetryV2 monotonicity & zero-double-AA check passed: %s" % str(mono.get("violations", [])))

	var rig: Dictionary = _make_rig("M1TelemetryParityWorld")
	var vp: SubViewport = rig["viewport"] as SubViewport
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment

	var telemetry: Node = PERF_V2_SCRIPT.new() as Node
	telemetry.name = "SeedPerfTelemetryV2"
	var attach_res: Dictionary = telemetry.call("attach_to_world", vp, null, null, null, null, "Low") as Dictionary
	_expect(bool(attach_res.get("ok", false)), "SeedPerfTelemetryV2 attached cleanly")

	for tier_i: int in range(SeedQualityProfile.QUALITY_TIERS.size()):
		var tier: String = SeedQualityProfile.QUALITY_TIERS[tier_i]
		SeedLightingFrame.begin_tick(600 + tier_i)
		var apply_r: Dictionary = telemetry.call("apply_quality_tier", tier, false) as Dictionary
		_expect(bool(apply_r.get("ok", false)), "Telemetry apply_quality_tier(%s) succeeded" % tier)
		var snap: Dictionary = telemetry.call("sample_telemetry") as Dictionary
		var qp: Dictionary = SeedQualityProfile.get_profile(tier)
		var sh_sum: Dictionary = snap["lighting_shadow_summary"] as Dictionary
		var ind_sum: Dictionary = snap["lighting_indirect_summary"] as Dictionary

		_expect(str(snap.get("lighting_authoritative_writer", "")) == SeedLightingFrame.WRITER_ID, "Tier %s telemetry lighting_authoritative_writer == SeedLightingFrame" % tier)
		_expect(bool(snap.get("lighting_single_writer_ok", false)), "Tier %s telemetry lighting_single_writer_ok == true" % tier)
		_expect(int(sh_sum["directional_atlas_size"]) == int(qp["directional_shadow_size"]), "Tier %s telemetry directional_atlas_size parity" % tier)
		_expect(absf(float(sh_sum["max_distance_m"]) - float(qp["directional_shadow_max_distance_m"])) < 0.05, "Tier %s telemetry shadow max_distance parity" % tier)
		_expect(int(sh_sum["cascades"]) == int(qp["directional_shadow_splits"]), "Tier %s telemetry shadow cascades parity" % tier)
		_expect(bool(ind_sum["ssao_enabled"]) == bool(qp["ssao_enabled"]), "Tier %s telemetry ssao_enabled parity" % tier)
		_expect(absf(float(ind_sum["ssao_radius"]) - float(qp["ssao_radius"])) < 0.005, "Tier %s telemetry ssao_radius parity" % tier)
		_expect(bool(ind_sum["ssil_enabled"]) == bool(qp["ssil_enabled"]), "Tier %s telemetry ssil_enabled parity" % tier)
		_expect(bool(ind_sum["sdfgi_enabled"]) == bool(qp["sdfgi_enabled"]), "Tier %s telemetry sdfgi_enabled parity" % tier)
		_expect(bool(ind_sum["ssr_enabled"]) == bool(qp["ssr_enabled"]), "Tier %s telemetry ssr_enabled parity" % tier)
		_expect(int(ind_sum["ssr_max_steps"]) == int(qp["ssr_max_steps"]), "Tier %s telemetry ssr_max_steps parity" % tier)
		_expect(bool(snap["viewport_use_taa"]) == bool(qp["use_taa"]), "Tier %s telemetry viewport_use_taa parity" % tier)
		_expect(not bool(snap["viewport_double_temporal_aa"]), "Tier %s telemetry viewport_double_temporal_aa == false" % tier)

	var diag: Dictionary = SeedLightingFrame.get_diagnostics(world_env, sun)
	_expect(int(diag.get("conflicting_overwrite_count", -1)) == 0, "Zero conflicting overwrites across 4-tier telemetry sweep")
	_expect(int(diag.get("tier_clobber_count", -1)) == 0, "Zero tier clobbers across 4-tier telemetry sweep")

	telemetry.call("detach_and_cleanup")
	_teardown_rig(rig)

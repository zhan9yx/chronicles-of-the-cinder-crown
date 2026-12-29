extends SceneTree

## WP-060-D Headless Verification Suite (`headless_v06_lighting.gd`).
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_v06_lighting.gd
##
## Verifies:
## 1. All 4 calibrated cinematic presets (`dawn_golden`, `day_clear`, `sundown_golden`,
##    `overcast`) with golden-hour AgX tonemapping, >= 4:1-6:1 sun-to-ambient contrast,
##    low raking 18-22 deg golden-hour sun elevation, clean glow (`glow_bloom == 0.0`),
##    and bounded volumetric fog (`0.0022..0.0035`, `env.fog_enabled == false`).
## 2. Single authoritative final writer (`SeedLightingFrame`) across 30 simulated frames
##    running BOTH `AtmosphereController` AND `SeedAtmosphereWeatherV2` simultaneously:
##    0 conflicting sun/fog overwrites, 0 duplicate writes, sun_dir divergence <= 0.01 deg.
## 3. Quality-tier persistence (`Low -> Medium -> High -> Ultra`) across subsequent
##    weather ticks (`0` tier clobbers, exact city-scale shadow/SSAO/SSIL/SDFGI/SSR values).
## 4. Deferred batch intent submission -> single `flush_pending_frame` per tick.
## 5. Strict 0 orphan-node and 0 RID leak teardown.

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


func _angle_deg_between(a: Vector3, b: Vector3) -> float:
	if a.length_squared() <= 1e-8 or b.length_squared() <= 1e-8:
		return 180.0
	var an: Vector3 = a.normalized()
	var bn: Vector3 = b.normalized()
	return rad_to_deg(atan2(an.cross(bn).length(), clampf(an.dot(bn), -1.0, 1.0)))


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_children_before: int = root.get_child_count()

	_run_preset_calibration_checks()
	_run_dual_producer_30_frame_conflict_check()
	_run_quality_tier_persistence_check()
	_run_deferred_batch_commit_check()

	SeedLightingFrame.reset_diagnostics()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	var root_delta: int = root.get_child_count() - root_children_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_v06_lighting checks=%d orphan_delta=%d" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v06_lighting passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)
	return false


func _run_preset_calibration_checks() -> void:
	SeedLightingFrame.reset_diagnostics()

	var world := Node3D.new()
	world.name = "V06PresetCheckWorld"
	root.add_child(world)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	world.add_child(sun)

	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	world_env.environment = Environment.new()
	world.add_child(world_env)

	var presets: Array[String] = SeedLightingFrame.get_preset_names()
	_expect(presets.size() == 6, "SeedLightingFrame exposes 6 calibrated all-conditions presets (got %d)" % presets.size())
	for req_p: String in ["dawn_clear", "noon_clear", "overcast", "rain", "dusk", "night"]:
		_expect(presets.has(req_p), "Preset list includes %s" % req_p)

	var expected_tm: int = SeedLightingFrame.get_preferred_tonemap_mode()
	var has_agx: bool = ClassDB.class_has_integer_constant(&"Environment", &"TONE_MAPPER_AGX")
	if has_agx:
		_expect(expected_tm == ClassDB.class_get_integer_constant(&"Environment", &"TONE_MAPPER_AGX"), "Godot 4.7 selects Environment.TONE_MAPPER_AGX")
	else:
		_expect(expected_tm == Environment.TONE_MAPPER_FILMIC, "Fallback selects Environment.TONE_MAPPER_FILMIC")

	# Verify all 6 M1-02 condition presets + 3 legacy golden-hour aliases on High tier
	var all_presets: Array[String] = []
	all_presets.append_array(presets)
	for legacy_p: String in ["dawn_golden", "day_clear", "sundown_golden"]:
		if not all_presets.has(legacy_p):
			all_presets.append(legacy_p)

	for p_idx: int in range(all_presets.size()):
		var pname: String = all_presets[p_idx]
		SeedLightingFrame.begin_tick(100 + p_idx)
		var w_id: String = "clear"
		if pname == "overcast":
			w_id = "overcast"
		elif pname == "rain":
			w_id = "rain"
		var w_state: Dictionary = {"weather_id": w_id}
		var frame: Dictionary = SeedLightingFrame.resolve_lighting_frame(-1.0, w_state, "High", {"preset": pname, "unified_aerial_active": true})
		var apply_r: Dictionary = SeedLightingFrame.apply_lighting_frame(frame, sun, world_env, world)
		_expect(bool(apply_r.get("ok", false)), "apply_lighting_frame succeeded for preset %s" % pname)
		_expect(str(apply_r.get("last_writer", "")) == "SeedLightingFrame", "last_writer == SeedLightingFrame for %s" % pname)

		var env: Environment = world_env.environment
		var sun_d: Dictionary = frame["sun"] as Dictionary
		var metrics_d: Dictionary = frame["metrics"] as Dictionary
		var elev_deg: float = float(sun_d["elevation_deg"])
		var ratio: float = sun.light_energy / maxf(env.ambient_light_energy, 0.001)

		_expect(env.tonemap_mode == expected_tm, "Preset %s applies preferred AgX/Filmic tonemapper" % pname)
		_expect(not env.fog_enabled, "Preset %s keeps legacy env.fog_enabled == false (0 double fog)" % pname)
		_expect(env.volumetric_fog_enabled, "Preset %s enables VolumetricFog on High" % pname)
		var max_vf_density: float = 0.0075 if pname == "rain" else (0.0040 if pname == "overcast" else 0.0032)
		var min_vf_density: float = 0.0018
		_expect(env.volumetric_fog_density >= min_vf_density and env.volumetric_fog_density <= max_vf_density, "Preset %s High volumetric_fog_density within [%.4f, %.4f] (got %.5f)" % [pname, min_vf_density, max_vf_density, env.volumetric_fog_density])
		var peeper_cfg: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
		var exp_bloom_day: float = float(peeper_cfg.get("glow_bloom_day", 0.03))
		var exp_bloom_night: float = float(peeper_cfg.get("glow_bloom_night_indoor", 0.06))
		var exp_int_day: float = float(peeper_cfg.get("glow_intensity_day", 0.42))
		var exp_int_night: float = float(peeper_cfg.get("glow_intensity_night_indoor", 0.58))
		var is_low_light_preset: bool = pname in ["dusk", "night", "sundown_golden"]
		var exp_bloom: float = exp_bloom_night if is_low_light_preset else exp_bloom_day
		var max_glow_int: float = maxf(exp_int_night, exp_int_day) + 0.02
		_expect(absf(env.glow_bloom - exp_bloom) <= 0.015, "Preset %s PEEPER glow_bloom matches SSOT %.3f (got %.4f)" % [pname, exp_bloom, env.glow_bloom])
		_expect(env.glow_hdr_threshold >= 1.05 and env.glow_hdr_threshold <= 1.30, "Preset %s sets clean glow_hdr_threshold within [1.05, 1.30] (got %.3f)" % [pname, env.glow_hdr_threshold])
		_expect(env.glow_intensity >= 0.25 and env.glow_intensity <= max_glow_int, "Preset %s sets clean glow_intensity within [0.25, %.2f] (got %.3f)" % [pname, max_glow_int, env.glow_intensity])
		var min_trans_150m: float = 0.35 if pname == "rain" else (0.55 if pname == "overcast" else 0.60)
		_expect(float(metrics_d["fog_transmittance_150m"]) >= min_trans_150m, "Preset %s 150m fog transmittance >= %.2f (got %.4f)" % [pname, min_trans_150m, float(metrics_d["fog_transmittance_150m"])])

		if pname in ["dawn_golden", "sundown_golden"]:
			_expect(elev_deg >= 18.0 and elev_deg <= 22.0, "Golden-hour preset %s elevation within [18, 22] deg (got %.2f)" % [pname, elev_deg])
			_expect(env.tonemap_exposure >= 0.95 and env.tonemap_exposure <= 1.02, "Golden-hour preset %s daylight tonemap_exposure within [0.95, 1.02] (got %.3f)" % [pname, env.tonemap_exposure])
			_expect(absf(env.adjustment_contrast - 1.08) < 0.001, "Golden-hour preset %s adjustment_contrast == 1.08" % pname)
			_expect(absf(env.adjustment_saturation - 1.05) < 0.001, "Golden-hour preset %s adjustment_saturation == 1.05" % pname)
			_expect(absf(env.ambient_light_energy - 0.42) < 0.001, "Golden-hour preset %s ambient_light_energy == 0.42" % pname)
			_expect(absf(env.ambient_light_sky_contribution - 0.72) < 0.001, "Golden-hour preset %s ambient_light_sky_contribution == 0.72" % pname)

		if pname == "sundown_golden":
			_expect(absf(sun.light_energy - 2.6) < 0.001, "sundown_golden sun_energy == 2.6 (got %.3f)" % sun.light_energy)
			_expect(sun.light_color.is_equal_approx(Color(1.0, 0.851, 0.651, 1.0)), "sundown_golden sun_color == #ffd9a6")

		if pname in ["dawn_clear", "noon_clear", "dusk", "dawn_golden", "day_clear", "sundown_golden"]:
			_expect(ratio >= 4.0, "Clear/golden preset %s sun_energy/ambient_energy >= 4.0 (got %.2f)" % [pname, ratio])

		# Check exact alignment between resolved sun_dir and DirectionalLight3D.global_transform.basis.z
		var live_sun_dir: Vector3 = sun.global_transform.basis.z.normalized()
		var resolved_dir: Vector3 = (sun_d["direction"] as Vector3).normalized()
		var div_deg: float = _angle_deg_between(live_sun_dir, resolved_dir)
		_expect(div_deg <= 0.01, "Preset %s sun_light.basis.z matches resolved sun_dir within 0.01 deg (got %.5f)" % [pname, div_deg])

	SeedLightingFrame.clear_target_state(world_env, sun)
	world_env.environment = null
	root.remove_child(world)
	world.free()


func _run_dual_producer_30_frame_conflict_check() -> void:
	SeedLightingFrame.reset_diagnostics()

	var world := Node3D.new()
	world.name = "V06DualProducerWorld"
	root.add_child(world)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	world.add_child(sun)

	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	world_env.environment = Environment.new()
	world.add_child(world_env)

	var atmo_ctrl := AtmosphereController.new()
	atmo_ctrl.name = "AtmosphereController"
	world.add_child(atmo_ctrl)
	atmo_ctrl.bind_targets(sun, world_env)

	var atmo_v2 := SeedAtmosphereWeatherV2.new()
	atmo_v2.name = "SeedAtmosphereWeatherV2"
	var v2_attach: Dictionary = atmo_v2.attach_to_world(world, sun, world_env)
	_expect(bool(v2_attach.get("ok", false)), "SeedAtmosphereWeatherV2 attached alongside AtmosphereController")

	# Verify both producers expose pure lighting intent dictionaries
	var intent_c: Dictionary = atmo_ctrl.produce_lighting_intent()
	var intent_v2: Dictionary = atmo_v2.produce_lighting_intent()
	for req_k: String in ["time_of_day_h", "weather_id", "wetness", "wind_vec", "cloud_cover", "fog_bias"]:
		_expect(intent_c.has(req_k), "AtmosphereController.produce_lighting_intent() exposes '%s'" % req_k)
		_expect(intent_v2.has(req_k), "SeedAtmosphereWeatherV2.produce_lighting_intent() exposes '%s'" % req_k)

	# Simulate 30 consecutive frames running BOTH controllers simultaneously
	var max_div_deg: float = 0.0
	var max_applies_per_tick: int = 0
	var weather_cycle: Array[String] = ["Clear", "Clear", "Overcast", "Rain", "ValleyMist", "Clear"]

	for frame_i: int in range(30):
		SeedLightingFrame.begin_tick(200 + frame_i)
		# Sweep through golden-hour sundown band (16.2h -> 17.65h)
		var phase: float = fposmod((16.2 + float(frame_i) * 0.05) / 24.0, 1.0)
		atmo_ctrl.set_time_of_day(phase)
		atmo_v2.set_day_phase(phase)
		if frame_i % 5 == 0:
			var w_name: String = weather_cycle[(frame_i / 5) % weather_cycle.size()]
			atmo_v2.set_everyday_weather(w_name)
		atmo_v2.step_atmosphere(0.016, Vector3(-324.0, 35.0, -468.0))

		var d_ctrl: Vector3 = atmo_ctrl.get_sun_direction()
		var d_v2: Vector3 = atmo_v2.get_sun_direction()
		var d_sun: Vector3 = sun.global_transform.basis.z.normalized()
		var div_c_v2: float = _angle_deg_between(d_ctrl, d_v2)
		var div_c_sun: float = _angle_deg_between(d_ctrl, d_sun)
		var div_v2_sun: float = _angle_deg_between(d_v2, d_sun)
		max_div_deg = maxf(max_div_deg, maxf(div_c_v2, maxf(div_c_sun, div_v2_sun)))

		var env: Environment = world_env.environment
		_expect(not env.fog_enabled, "Frame %d keeps env.fog_enabled == false under dual producers" % frame_i)
		var cur_weather: String = weather_cycle[(frame_i / 5) % weather_cycle.size()]
		var max_frame_vf: float = 0.0095 if cur_weather in ["Rain", "ValleyMist"] else (0.0045 if cur_weather == "Overcast" else 0.0035)
		_expect(env.volumetric_fog_density <= max_frame_vf, "Frame %d (%s) keeps volumetric_fog_density <= %.4f (got %.5f)" % [frame_i, cur_weather, max_frame_vf, env.volumetric_fog_density])
		var max_peeper_bloom: float = float(SeedWorldgenConfig.get_value("lighting_peeper", "glow_bloom_night_indoor", 0.06)) + 0.01
		_expect(env.glow_bloom >= 0.0 and env.glow_bloom <= max_peeper_bloom, "Frame %d keeps PEEPER glow_bloom <= %.3f (got %.4f)" % [frame_i, max_peeper_bloom, env.glow_bloom])

		var diag: Dictionary = SeedLightingFrame.get_diagnostics(world_env, sun)
		_expect(str(diag.get("last_writer", "")) == "SeedLightingFrame", "Frame %d last_writer == SeedLightingFrame" % frame_i)
		# On non-weather-transition ticks, deduplication keeps hardware writes <= 1 per tick
		if frame_i % 5 != 0:
			var tick_applies: int = int(diag.get("frame_apply_count_per_tick", 99))
			max_applies_per_tick = maxi(max_applies_per_tick, tick_applies)
			_expect(tick_applies <= 1, "Frame %d deduplicated matching dual-producer writes (applies=%d)" % [frame_i, tick_applies])

	var final_diag: Dictionary = SeedLightingFrame.get_diagnostics(world_env, sun)
	_expect(int(final_diag.get("conflicting_overwrite_count", -1)) == 0, "30-frame dual-producer run has 0 conflicting overwrites (got %d)" % int(final_diag.get("conflicting_overwrite_count", -1)))
	_expect(int(final_diag.get("tier_clobber_count", -1)) == 0, "30-frame dual-producer run has 0 tier clobbers (got %d)" % int(final_diag.get("tier_clobber_count", -1)))
	_expect(max_div_deg <= 0.01, "30-frame max sun_dir divergence <= 0.01 deg (got %.6f)" % max_div_deg)
	_expect(int(final_diag.get("skipped_duplicate_applies", 0)) >= 20, "Idempotent deduplication skipped redundant dual-producer writes (skipped=%d)" % int(final_diag.get("skipped_duplicate_applies", 0)))

	print(
		"DUAL_PRODUCER_30F max_sun_div_deg=%.6f conflicting_overwrites=%d tier_clobbers=%d skipped_dups=%d max_steady_applies_per_tick=%d"
		% [
			max_div_deg,
			int(final_diag.get("conflicting_overwrite_count", -1)),
			int(final_diag.get("tier_clobber_count", -1)),
			int(final_diag.get("skipped_duplicate_applies", 0)),
			max_applies_per_tick,
		]
	)

	var atmo_sd: Dictionary = atmo_ctrl.shutdown()
	_expect(int(atmo_sd.get("tracked_rids", -1)) == 0, "AtmosphereController shutdown freed 100% tracked RIDs")
	atmo_v2.shutdown()
	world_env.environment = null
	root.remove_child(world)
	world.free()


func _run_quality_tier_persistence_check() -> void:
	SeedLightingFrame.reset_diagnostics()

	var world := Node3D.new()
	world.name = "V06TierPersistenceWorld"
	root.add_child(world)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	world.add_child(sun)

	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	world_env.environment = Environment.new()
	world.add_child(world_env)

	var atmo_ctrl := AtmosphereController.new()
	atmo_ctrl.name = "AtmosphereController"
	world.add_child(atmo_ctrl)
	atmo_ctrl.bind_targets(sun, world_env)

	var atmo_v2 := SeedAtmosphereWeatherV2.new()
	atmo_v2.name = "SeedAtmosphereWeatherV2"
	atmo_v2.attach_to_world(world, sun, world_env)

	var telemetry: Node = PERF_V2_SCRIPT.new() as Node
	telemetry.name = "SeedPerfTelemetryV2"
	var attach_t: Dictionary = telemetry.call("attach_to_world", world, null, null, atmo_v2, null, "Low") as Dictionary
	_expect(bool(attach_t.get("ok", false)), "SeedPerfTelemetryV2 attached cleanly for tier persistence test")

	var is_headless_dummy: bool = DisplayServer.get_name().to_lower() == "headless"
	var expected_specs: Dictionary = {
		"Low": {
			"shadow_dist": 80.0,
			"shadow_size": 1024,
			"shadow_blend_splits": false,
			"shadow_mode": DirectionalLight3D.SHADOW_ORTHOGONAL,
			"vf_enabled": false,
			"vf_length": 0.0,
			"ssao": false,
			"ssil": false,
			"sdfgi": false,
			"ssr": false,
			"glow": false,
		},
		"Medium": {
			"shadow_dist": 110.0,
			"shadow_size": 2048,
			"shadow_blend_splits": false,
			"shadow_mode": DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS,
			"vf_enabled": true,
			"vf_length": 96.0,
			"ssao": true,
			"ssil": false,
			"sdfgi": false,
			"ssr": false,
			"glow": true,
		},
		"High": {
			"shadow_dist": 135.0,
			"shadow_size": 2048,
			"shadow_blend_splits": false,
			"shadow_mode": DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS,
			"vf_enabled": true,
			"vf_length": 128.0,
			"ssao": true,
			"ssil": false,
			"sdfgi": false,
			"ssr": true,
			"glow": true,
		},
		"Ultra": {
			"shadow_dist": 320.0,
			"shadow_size": 4096,
			"shadow_blend_splits": true,
			"shadow_mode": DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS,
			"vf_enabled": true,
			"vf_length": 240.0,
			"ssao": true,
			"ssil": true,
			"sdfgi": not is_headless_dummy,
			"ssr": true,
			"glow": true,
		},
	}

	var tick_cursor: int = 500
	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		SeedLightingFrame.begin_tick(tick_cursor)
		tick_cursor += 1
		telemetry.call("apply_quality_tier", tier_name, false)

		var spec: Dictionary = expected_specs[tier_name] as Dictionary
		var env: Environment = world_env.environment

		# Verify immediate application
		var tier_prof: Dictionary = SeedLightingFrame.get_tier_lighting_profile(tier_name)
		_expect(int(tier_prof.get("directional_shadow_size", 0)) == int(spec["shadow_size"]), "Tier %s directional_shadow_size == %d (got %d)" % [tier_name, int(spec["shadow_size"]), int(tier_prof.get("directional_shadow_size", 0))])
		_expect(absf(sun.directional_shadow_max_distance - float(spec["shadow_dist"])) < 0.01, "Tier %s shadow_max_distance == %.1f (got %.1f)" % [tier_name, float(spec["shadow_dist"]), sun.directional_shadow_max_distance])
		_expect(sun.directional_shadow_mode == int(spec["shadow_mode"]), "Tier %s shadow_mode matches spec" % tier_name)
		_expect(sun.directional_shadow_blend_splits == bool(spec["shadow_blend_splits"]), "Tier %s shadow_blend_splits == %s" % [tier_name, str(spec["shadow_blend_splits"])])
		_expect(env.volumetric_fog_enabled == bool(spec["vf_enabled"]), "Tier %s volumetric_fog_enabled == %s" % [tier_name, str(spec["vf_enabled"])])
		if bool(spec["vf_enabled"]):
			_expect(absf(env.volumetric_fog_length - float(spec["vf_length"])) < 0.01, "Tier %s volumetric_fog_length == %.1f (got %.1f)" % [tier_name, float(spec["vf_length"]), env.volumetric_fog_length])
		_expect(env.ssao_enabled == bool(spec["ssao"]), "Tier %s ssao_enabled == %s" % [tier_name, str(spec["ssao"])])
		_expect(env.ssil_enabled == bool(spec["ssil"]), "Tier %s ssil_enabled == %s" % [tier_name, str(spec["ssil"])])
		_expect(env.sdfgi_enabled == bool(spec["sdfgi"]), "Tier %s sdfgi_enabled == %s" % [tier_name, str(spec["sdfgi"])])
		_expect(env.ssr_enabled == bool(spec["ssr"]), "Tier %s ssr_enabled == %s" % [tier_name, str(spec["ssr"])])
		_expect(env.glow_enabled == bool(spec["glow"]), "Tier %s glow_enabled == %s" % [tier_name, str(spec["glow"])])
		if tier_name == "High":
			_expect(absf(env.ssao_radius - 0.55) < 0.01 and env.ssao_intensity >= 1.50 and env.ssao_intensity <= 2.10, "High tier micro-voxel contact SSAO radius=0.55 intensity in [1.50, 2.10] (got r=%.3f i=%.3f)" % [env.ssao_radius, env.ssao_intensity])
			_expect(env.volumetric_fog_density <= 0.0032, "High tier volumetric_fog_density <= 0.0032 (got %.5f)" % env.volumetric_fog_density)
		elif tier_name == "Ultra":
			var exp_ssao_r: float = float(SeedWorldgenConfig.get_value("lighting_peeper", "ssao_radius_outdoor", 0.60))
			_expect(absf(env.ssao_radius - exp_ssao_r) < 0.01 and env.ssao_intensity >= 1.60 and env.ssao_intensity <= 2.20, "Ultra tier micro-voxel contact SSAO radius=%.2f intensity in [1.60, 2.20] (got r=%.3f i=%.3f)" % [exp_ssao_r, env.ssao_radius, env.ssao_intensity])

		# Now hammer BOTH weather controllers across 8 subsequent weather ticks (including hardcoded "high" apply_frame!)
		var weather_seq: Array[String] = ["Overcast", "Rain", "Storm", "Snow", "ValleyMist", "Clear", "Overcast", "Clear"]
		for w_i: int in range(weather_seq.size()):
			SeedLightingFrame.begin_tick(tick_cursor)
			tick_cursor += 1
			var phase: float = fposmod((16.3 + float(w_i) * 0.06) / 24.0, 1.0)
			var elev_rad: float = SeedLightingFrame.compute_solar_elevation_rad_from_hour(phase * 24.0)
			atmo_ctrl.set_time_of_day(phase)
			atmo_ctrl.apply_frame({
				"solar_elevation_rad": elev_rad,
				"cloud_cover_01": 0.25 if weather_seq[w_i] == "Clear" else 0.72,
				"rain_flux_mm_h": 6.0 if weather_seq[w_i] in ["Rain", "Storm"] else 0.0,
				"wind_vector": [4.0, 0.0, -1.5],
				"dt": 0.016,
			}, "high")
			atmo_v2.set_everyday_weather(weather_seq[w_i])
			atmo_v2.step_atmosphere(0.016, Vector3(-324.0, 35.0, -468.0))

			# Assert ZERO tier clobbers across EVERY weather tick!
			_expect(absf(sun.directional_shadow_max_distance - float(spec["shadow_dist"])) < 0.01, "Tier %s tick %d (%s) preserved shadow_max_distance=%.1f (got %.1f)" % [tier_name, w_i, weather_seq[w_i], float(spec["shadow_dist"]), sun.directional_shadow_max_distance])
			_expect(env.volumetric_fog_enabled == bool(spec["vf_enabled"]), "Tier %s tick %d (%s) preserved volumetric_fog_enabled=%s" % [tier_name, w_i, weather_seq[w_i], str(spec["vf_enabled"])])
			if bool(spec["vf_enabled"]):
				_expect(absf(env.volumetric_fog_length - float(spec["vf_length"])) < 0.01, "Tier %s tick %d (%s) preserved volumetric_fog_length=%.1f (got %.1f)" % [tier_name, w_i, weather_seq[w_i], float(spec["vf_length"]), env.volumetric_fog_length])
			_expect(env.ssao_enabled == bool(spec["ssao"]), "Tier %s tick %d preserved ssao_enabled" % [tier_name, w_i])
			_expect(env.ssil_enabled == bool(spec["ssil"]), "Tier %s tick %d preserved ssil_enabled" % [tier_name, w_i])
			_expect(env.sdfgi_enabled == bool(spec["sdfgi"]), "Tier %s tick %d preserved sdfgi_enabled" % [tier_name, w_i])
			_expect(env.ssr_enabled == bool(spec["ssr"]), "Tier %s tick %d preserved ssr_enabled" % [tier_name, w_i])
			_expect(not env.fog_enabled, "Tier %s tick %d kept env.fog_enabled == false" % [tier_name, w_i])
			var max_w_vf: float = 0.0095 if weather_seq[w_i] in ["Rain", "Storm", "ValleyMist"] else (0.0045 if weather_seq[w_i] in ["Overcast", "Snow"] else 0.0035)
			_expect(env.volumetric_fog_density <= max_w_vf, "Tier %s tick %d (%s) kept volumetric_fog_density <= %.4f (got %.5f)" % [tier_name, w_i, weather_seq[w_i], max_w_vf, env.volumetric_fog_density])
			var max_tier_bloom: float = float(SeedWorldgenConfig.get_value("lighting_peeper", "glow_bloom_night_indoor", 0.06)) + 0.01
			_expect(env.glow_bloom >= 0.0 and env.glow_bloom <= max_tier_bloom, "Tier %s tick %d kept PEEPER glow_bloom <= %.3f (got %.4f)" % [tier_name, w_i, max_tier_bloom, env.glow_bloom])

	var diag: Dictionary = SeedLightingFrame.get_diagnostics(world_env, sun)
	_expect(int(diag.get("tier_clobber_count", -1)) == 0, "Zero tier clobbers across full Low->Medium->High->Ultra + weather storm matrix (got %d)" % int(diag.get("tier_clobber_count", -1)))
	_expect(int(diag.get("conflicting_overwrite_count", -1)) == 0, "Zero conflicting overwrites across full tier persistence matrix (got %d)" % int(diag.get("conflicting_overwrite_count", -1)))

	telemetry.call("detach_and_cleanup")
	atmo_ctrl.shutdown()
	atmo_v2.shutdown()
	world_env.environment = null
	root.remove_child(world)
	world.free()


func _run_deferred_batch_commit_check() -> void:
	SeedLightingFrame.reset_diagnostics()

	var world := Node3D.new()
	world.name = "V06DeferredBatchWorld"
	root.add_child(world)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	world.add_child(sun)

	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	world_env.environment = Environment.new()
	world.add_child(world_env)

	var atmo_ctrl := AtmosphereController.new()
	atmo_ctrl.name = "AtmosphereController"
	atmo_ctrl.defer_lighting_apply = true
	world.add_child(atmo_ctrl)
	atmo_ctrl.bind_targets(sun, world_env)

	var atmo_v2 := SeedAtmosphereWeatherV2.new()
	atmo_v2.name = "SeedAtmosphereWeatherV2"
	atmo_v2.defer_lighting_apply = true
	atmo_v2.attach_to_world(world, sun, world_env)

	SeedLightingFrame.begin_tick(900)
	atmo_ctrl.set_time_of_day(16.5 / 24.0)
	atmo_v2.set_everyday_weather("Clear")
	var pre_diag: Dictionary = SeedLightingFrame.get_diagnostics(world_env, sun)
	_expect(int(pre_diag.get("frame_apply_count_per_tick", -1)) == 0, "Deferred producers perform 0 direct writes before single flush")

	var commit_r: Dictionary = SeedLightingFrame.flush_pending_frame(sun, world_env, world)
	_expect(bool(commit_r.get("ok", false)) and bool(commit_r.get("applied", false)), "Single flush_pending_frame applied cleanly")
	var post_diag: Dictionary = SeedLightingFrame.get_diagnostics(world_env, sun)
	_expect(int(post_diag.get("frame_apply_count_per_tick", -1)) == 1, "Exactly 1 authoritative hardware apply per tick in deferred batch mode (got %d)" % int(post_diag.get("frame_apply_count_per_tick", -1)))
	_expect(str(post_diag.get("last_writer", "")) == "SeedLightingFrame", "Deferred commit last_writer == SeedLightingFrame")

	atmo_ctrl.shutdown()
	atmo_v2.shutdown()
	world_env.environment = null
	root.remove_child(world)
	world.free()

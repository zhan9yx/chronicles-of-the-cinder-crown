extends SceneTree

## Headless SceneTree acceptance harness for Seat 213A (M2 Wave 213).
## Verifies:
##   1. Day/night cycle & M1 public method backward compatibility.
##   2. Calm wind zero advection drift & vertical thermal plume rise.
##   3. Rainstorm + secondary rainbow angle/rain/outdoor conditions.
##   4. Indoor window shelter masking (zero indoor rain/snow/rainbow, sealed vs open window draft).
##   5. Heat source ignition, buoyant rise, doorway exchange open/closed, and clean extinguish.
##   6. Pause zero double-integration on both AtmosphereController and WeatherVolumeController.
##   7. Teleport, door open/close, and quality-tier switch history invalidation.
##   8. Low/Medium/High/Ultra tier strict invariance on weather rules while scaling render budget.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS wp_213a %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL wp_213a %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _make_weather_frame(overrides: Dictionary = {}) -> Dictionary:
	var base: Dictionary = {
		"region_id": "cinder_highlands",
		"tick": 12000,
		"wind_vector": [4.0, 0.0, 1.5],
		"wind_speed_mps": 4.272,
		"solar_elevation_rad": 0.42,
		"solar_intensity_01": 0.65,
		"cloud_cover_01": 0.35,
		"rain_flux_mm_h": 0.0,
		"snow_flux_mm_h": 0.0,
		"temperature_c": 14.0,
		"roof_shelter_01": 0.0,
		"is_indoors": false,
		"snow_accumulation_m": 0.0,
		"meltwater_flux_mg_s": 0,
		"dt": 0.5,
		"paused": false,
	}
	for k: Variant in overrides.keys():
		base[k] = overrides[k]
	return base


func _run_all_cases() -> bool:
	var root_children_before: int = root.get_child_count()

	var sun := DirectionalLight3D.new()
	sun.name = "TestSun213A"
	var world_env := WorldEnvironment.new()
	world_env.name = "TestWorldEnv213A"
	var atmo := AtmosphereController.new()
	atmo.name = "TestAtmosphere213A"
	var vol := WeatherVolumeController.new()
	vol.name = "TestWeatherVolume213A"

	root.add_child(sun)
	root.add_child(world_env)
	root.add_child(atmo)
	root.add_child(vol)
	atmo.bind_targets(sun, world_env)

	var ok: bool = true
	if ok:
		ok = _case_day_night_cycle(atmo, sun)
	if ok:
		ok = _case_calm_wind(atmo, vol)
	if ok:
		ok = _case_rainstorm_and_rainbow(atmo)
	if ok:
		ok = _case_indoor_window_shelter(atmo, vol)
	if ok:
		ok = _case_heat_source_doorway_and_extinguish(vol)
	if ok:
		ok = _case_pause_zero_double_integration(atmo, vol)
	if ok:
		ok = _case_history_invalidation(atmo)
	if ok:
		ok = _case_quality_tier_invariance(atmo, vol)

	var atmo_shutdown: Dictionary = atmo.shutdown()
	var vol_shutdown: Dictionary = vol.shutdown()

	for n: Node in [vol, atmo, world_env, sun]:
		if n != null and is_instance_valid(n):
			if n.get_parent() != null:
				n.get_parent().remove_child(n)
			n.free()

	if ok and int(atmo_shutdown.get("tracked_rids", -1)) != 0:
		ok = _fail("atmo_rid_leak_after_shutdown")
	if ok and int(vol_shutdown.get("tracked_rids", -1)) != 0:
		ok = _fail("vol_rid_leak_after_shutdown")
	if ok and root.get_child_count() != root_children_before:
		ok = _fail("root_node_leak_after_teardown")

	return ok


func _case_day_night_cycle(atmo: AtmosphereController, sun: DirectionalLight3D) -> bool:
	# Verify M1 public methods still function cleanly
	atmo.set_time_of_day(0.50)
	atmo.set_weather(AtmosphereController.WeatherMode.CLEAR)
	var noon_dir: Vector3 = atmo.get_sun_direction()
	var noon_energy: float = sun.light_energy

	var noon_res: Dictionary = atmo.apply_frame(_make_weather_frame({
		"solar_elevation_rad": 1.15,
		"solar_intensity_01": 0.92,
		"cloud_cover_01": 0.10,
	}), "high")
	if bool(noon_res.get("is_night", true)):
		return _fail("noon_marked_as_night")
	if noon_dir.y <= 0.5 or noon_energy <= 0.6:
		return _fail("noon_sun_direction_or_energy_invalid")

	var night_res: Dictionary = atmo.apply_frame(_make_weather_frame({
		"solar_elevation_rad": -0.45,
		"solar_intensity_01": 0.0,
		"cloud_cover_01": 0.15,
	}), "high")
	if not bool(night_res.get("is_night", false)):
		return _fail("midnight_not_marked_as_night")
	if sun.light_energy >= noon_energy:
		return _fail("night_energy_not_lower_than_noon")

	_cases_passed += 1
	return true


func _case_calm_wind(atmo: AtmosphereController, vol: WeatherVolumeController) -> bool:
	var before_offset: Vector2 = atmo.get_atmosphere_state().get("advection_offset", Vector2.ZERO) as Vector2
	var calm_frame: Dictionary = _make_weather_frame({
		"wind_vector": [0.0, 0.0, 0.0],
		"wind_speed_mps": 0.0,
		"dt": 1.0,
	})
	var res: Dictionary = atmo.apply_frame(calm_frame, "high")
	var after_offset: Vector2 = res.get("advection_offset", Vector2.ZERO) as Vector2
	if after_offset.distance_to(before_offset) > 1e-6:
		return _fail("calm_wind_caused_cloud_advection")

	vol.register_thermal_plume("calm_hearth", Vector3(0.0, 0.0, 0.0), 180.0, true, 1.0, false)
	vol.step_volumes(1.0, calm_frame, "high", false)
	var p_state: Dictionary = vol.get_plume_state("calm_hearth")
	var drift: Vector3 = p_state.get("drift_offset", Vector3.ONE) as Vector3
	if drift.length() > 1e-6:
		return _fail("calm_wind_drifted_plume_horizontally")
	if float(p_state.get("plume_height_m", 0.0)) <= 0.1:
		return _fail("calm_wind_plume_failed_to_rise")
	vol.remove_thermal_plume("calm_hearth")

	_cases_passed += 1
	return true


func _case_rainstorm_and_rainbow(atmo: AtmosphereController) -> bool:
	# Valid rainbow window: outdoors + active rain + sun elevation ~22 deg (0.38 rad)
	var rainbow_res: Dictionary = atmo.apply_frame(_make_weather_frame({
		"solar_elevation_rad": 0.38,
		"solar_intensity_01": 0.55,
		"cloud_cover_01": 0.52,
		"rain_flux_mm_h": 7.5,
		"is_indoors": false,
		"roof_shelter_01": 0.0,
	}), "high")
	if float(rainbow_res.get("secondary_rainbow_01", 0.0)) <= 0.1:
		return _fail("secondary_rainbow_missing_in_valid_window")

	# Night rain -> no rainbow
	var night_rain_res: Dictionary = atmo.apply_frame(_make_weather_frame({
		"solar_elevation_rad": -0.25,
		"solar_intensity_01": 0.0,
		"rain_flux_mm_h": 9.0,
	}), "high")
	if float(night_rain_res.get("secondary_rainbow_01", 1.0)) != 0.0:
		return _fail("rainbow_appeared_at_night")

	# Dry sunny sky -> no rainbow
	var dry_res: Dictionary = atmo.apply_frame(_make_weather_frame({
		"solar_elevation_rad": 0.38,
		"solar_intensity_01": 0.85,
		"rain_flux_mm_h": 0.0,
	}), "high")
	if float(dry_res.get("secondary_rainbow_01", 1.0)) != 0.0:
		return _fail("rainbow_appeared_without_rain")

	_cases_passed += 1
	return true


func _case_indoor_window_shelter(atmo: AtmosphereController, vol: WeatherVolumeController) -> bool:
	var indoor_frame: Dictionary = _make_weather_frame({
		"solar_elevation_rad": 0.38,
		"solar_intensity_01": 0.60,
		"rain_flux_mm_h": 12.0,
		"snow_flux_mm_h": 3.0,
		"wind_vector": [8.0, 0.0, 0.0],
		"wind_speed_mps": 8.0,
		"roof_shelter_01": 1.0,
		"is_indoors": true,
		"window_open_01": 0.0,
	})
	var atmo_res: Dictionary = atmo.apply_frame(indoor_frame, "high")
	if float(atmo_res.get("rain_flux_mm_h", 1.0)) != 0.0 or float(atmo_res.get("snow_flux_mm_h", 1.0)) != 0.0:
		return _fail("indoor_shelter_failed_to_zero_precip")
	if float(atmo_res.get("secondary_rainbow_01", 1.0)) != 0.0:
		return _fail("indoor_shelter_allowed_rainbow")

	vol.configure_valley_mist(Vector3.ZERO, Vector3(32.0, 10.0, 32.0), 0.12, 0.35)
	var sealed_res: Dictionary = vol.step_volumes(0.5, indoor_frame, "high", false)
	var sealed_mask: Dictionary = sealed_res.get("shelter_mask", {}) as Dictionary
	if float(sealed_mask.get("exterior_mist_mask_01", 1.0)) != 0.0:
		return _fail("sealed_indoor_did_not_mask_exterior_mist")
	if float(sealed_mask.get("precipitation_mask_01", 1.0)) != 0.0:
		return _fail("sealed_indoor_did_not_mask_precip")

	# Opening window allows bounded localized draft while precipitation stays strictly masked
	var open_window_frame: Dictionary = indoor_frame.duplicate(true)
	open_window_frame["window_open_01"] = 1.0
	var draft_res: Dictionary = vol.step_volumes(0.5, open_window_frame, "high", false)
	var draft_mask: Dictionary = draft_res.get("shelter_mask", {}) as Dictionary
	if float(draft_mask.get("window_draft_01", 0.0)) <= 0.0 or float(draft_mask.get("window_draft_01", 1.0)) > 0.2:
		return _fail("open_window_draft_out_of_range")
	if float(draft_mask.get("precipitation_mask_01", 1.0)) != 0.0:
		return _fail("open_window_leaked_direct_precipitation")

	_cases_passed += 1
	return true


func _case_heat_source_doorway_and_extinguish(vol: WeatherVolumeController) -> bool:
	var outdoor_wind: Dictionary = _make_weather_frame({
		"temperature_c": 10.0,
		"wind_vector": [3.0, 0.0, 0.0],
		"wind_speed_mps": 3.0,
		"roof_shelter_01": 0.0,
		"is_indoors": false,
	})
	vol.register_thermal_plume("forge_hearth", Vector3(2.0, 0.0, 0.0), 260.0, true, 1.4, true)
	vol.register_doorway_portal("forge_door", Vector3(5.0, 0.0, 0.0), Vector3(1.0, 0.0, 0.0), Vector2(1.5, 2.2), false)

	# Closed door: plume rises by buoyancy delta_T > 0, doorway exchange strictly 0.0
	vol.step_volumes(0.5, outdoor_wind, "high", false)
	vol.step_volumes(0.5, outdoor_wind, "high", false)
	var ignited: Dictionary = vol.get_plume_state("forge_hearth")
	var closed_door: Dictionary = vol.get_doorway_state("forge_door")
	if float(ignited.get("delta_T", 0.0)) <= 100.0 or float(ignited.get("rise_mps", 0.0)) <= 0.5:
		return _fail("heat_source_buoyancy_not_rising")
	if float(ignited.get("smoke_density_01", 0.0)) <= 0.2:
		return _fail("heat_source_smoke_density_too_low")
	if float(closed_door.get("exchange_flux_01", 1.0)) != 0.0:
		return _fail("closed_doorway_leaked_exchange_flux")

	# Open door: exchange_flux_01 > 0 and smoke vents through doorway
	vol.set_door_open("forge_door", true)
	vol.step_volumes(0.5, outdoor_wind, "high", false)
	var open_door: Dictionary = vol.get_doorway_state("forge_door")
	if float(open_door.get("exchange_flux_01", 0.0)) <= 0.05:
		return _fail("open_doorway_missing_exchange_flux")
	if float(open_door.get("vented_smoke_01", 0.0)) <= 0.05:
		return _fail("open_doorway_missing_smoke_venting")

	# Extinguish heat source: smoke dies out cleanly to 0.0
	vol.set_heat_source_active("forge_hearth", false)
	for _i: int in range(16):
		vol.step_volumes(0.5, outdoor_wind, "high", false)
	var extinguished: Dictionary = vol.get_plume_state("forge_hearth")
	if float(extinguished.get("smoke_density_01", 1.0)) != 0.0:
		return _fail("extinguished_plume_did_not_die_out")
	if bool(extinguished.get("active_visible", true)):
		return _fail("extinguished_plume_still_visible")

	vol.remove_thermal_plume("forge_hearth")
	_cases_passed += 1
	return true


func _case_pause_zero_double_integration(atmo: AtmosphereController, vol: WeatherVolumeController) -> bool:
	var active_frame: Dictionary = _make_weather_frame({
		"wind_vector": [6.0, 0.0, 2.0],
		"wind_speed_mps": 6.32,
		"dt": 0.5,
		"paused": false,
	})
	vol.register_thermal_plume("pause_brazier", Vector3.ZERO, 200.0, true, 1.2, false)
	var pre_atmo: Dictionary = atmo.apply_frame(active_frame, "high")
	var pre_vol: Dictionary = vol.step_volumes(0.5, active_frame, "high", false)
	var pre_plume: Dictionary = vol.get_plume_state("pause_brazier")

	# Run paused frames and dt == 0 frames; verify zero integration
	atmo.set_paused(true)
	vol.set_paused(true)
	var paused_frame: Dictionary = active_frame.duplicate(true)
	paused_frame["paused"] = true
	for _k: int in range(5):
		var p_atmo: Dictionary = atmo.apply_frame(paused_frame, "high")
		var p_vol: Dictionary = vol.step_volumes(0.5, paused_frame, "high", true)
		if (p_atmo["advection_offset"] as Vector2) != (pre_atmo["advection_offset"] as Vector2):
			return _fail("pause_integrated_cloud_advection")
		if float(p_atmo["cloud_phase_sec"]) != float(pre_atmo["cloud_phase_sec"]):
			return _fail("pause_integrated_cloud_phase")
		if float(p_vol["advection_time"]) != float(pre_vol["advection_time"]):
			return _fail("pause_integrated_volume_advection")
		var cur_plume: Dictionary = vol.get_plume_state("pause_brazier")
		if float(cur_plume["plume_height_m"]) != float(pre_plume["plume_height_m"]):
			return _fail("pause_integrated_plume_height")
		if float(cur_plume["smoke_density_01"]) != float(pre_plume["smoke_density_01"]):
			return _fail("pause_integrated_plume_density")

	# Also verify dt <= 0.0 unpaused performs zero integration
	atmo.set_paused(false)
	vol.set_paused(false)
	var zero_dt_frame: Dictionary = active_frame.duplicate(true)
	zero_dt_frame["dt"] = 0.0
	var z_atmo: Dictionary = atmo.apply_frame(zero_dt_frame, "high")
	var z_vol: Dictionary = vol.step_volumes(0.0, zero_dt_frame, "high", false)
	if (z_atmo["advection_offset"] as Vector2) != (pre_atmo["advection_offset"] as Vector2):
		return _fail("zero_dt_integrated_cloud_advection")
	if float(z_vol["advection_time"]) != float(pre_vol["advection_time"]):
		return _fail("zero_dt_integrated_volume_advection")

	vol.remove_thermal_plume("pause_brazier")
	_cases_passed += 1
	return true


func _case_history_invalidation(atmo: AtmosphereController) -> bool:
	var steady_frame: Dictionary = _make_weather_frame({"dt": 0.1, "teleported": false, "door_changed": false})
	var r0: Dictionary = atmo.apply_frame(steady_frame, "high")
	var e0: int = int(r0["history_epoch"])

	# 1. Teleport triggers immediate invalidation
	var tp_frame: Dictionary = steady_frame.duplicate(true)
	tp_frame["teleported"] = true
	var r_tp: Dictionary = atmo.apply_frame(tp_frame, "high")
	if int(r_tp["history_epoch"]) != e0 + 1 or not bool(r_tp["temporal_reprojection_reset"]):
		return _fail("teleport_did_not_invalidate_history")

	# Steady frame clears reset flag while preserving epoch
	var r_steady1: Dictionary = atmo.apply_frame(steady_frame, "high")
	if int(r_steady1["history_epoch"]) != e0 + 1 or bool(r_steady1["temporal_reprojection_reset"]):
		return _fail("steady_frame_did_not_clear_reset_flag")

	# 2. Door open/close toggle triggers immediate invalidation
	var door_open_frame: Dictionary = steady_frame.duplicate(true)
	door_open_frame["door_open"] = true
	atmo.apply_frame(door_open_frame, "high")
	var e_before_door: int = atmo.get_history_epoch()
	var door_close_frame: Dictionary = steady_frame.duplicate(true)
	door_close_frame["door_open"] = false
	var r_door: Dictionary = atmo.apply_frame(door_close_frame, "high")
	if int(r_door["history_epoch"]) != e_before_door + 1 or not bool(r_door["temporal_reprojection_reset"]):
		return _fail("door_toggle_did_not_invalidate_history")

	# 3. Quality tier switch triggers immediate invalidation
	var e_before_tier: int = atmo.get_history_epoch()
	var r_tier: Dictionary = atmo.apply_frame(steady_frame, "low")
	if int(r_tier["history_epoch"]) != e_before_tier + 1 or not bool(r_tier["temporal_reprojection_reset"]):
		return _fail("tier_switch_did_not_invalidate_history")

	_cases_passed += 1
	return true


func _case_quality_tier_invariance(atmo: AtmosphereController, vol: WeatherVolumeController) -> bool:
	var probe_frame: Dictionary = _make_weather_frame({
		"temperature_c": 11.5,
		"wind_vector": [-5.25, 0.0, 2.75],
		"wind_speed_mps": 5.926,
		"solar_elevation_rad": 0.36,
		"solar_intensity_01": 0.58,
		"cloud_cover_01": 0.62,
		"rain_flux_mm_h": 6.4,
		"snow_flux_mm_h": 0.0,
		"roof_shelter_01": 0.0,
		"is_indoors": false,
		"dt": 0.0,
	})
	var expected_steps: Dictionary = {"low": 4, "medium": 8, "high": 16, "ultra": 24}
	var baseline_rules: Dictionary = {}

	for tier_name: String in ["low", "medium", "high", "ultra"]:
		var res: Dictionary = atmo.apply_frame(probe_frame, tier_name)
		var rules: Dictionary = res.get("weather_rules", {}) as Dictionary
		if baseline_rules.is_empty():
			baseline_rules = rules.duplicate(true)
		else:
			for key: Variant in baseline_rules.keys():
				if rules.get(key) != baseline_rules.get(key):
					return _fail("tier_%s_mutated_weather_rule_%s" % [tier_name, str(key)])

		if int(res.get("cloud_steps", 0)) != int(expected_steps[tier_name]):
			return _fail("tier_%s_wrong_cloud_steps_%d" % [tier_name, int(res.get("cloud_steps", 0))])
		if tier_name == "low" and bool(res.get("secondary_god_rays_enabled", true)):
			return _fail("low_tier_should_disable_secondary_god_rays")
		if tier_name != "low" and not bool(res.get("secondary_god_rays_enabled", false)):
			return _fail("tier_%s_should_enable_secondary_god_rays" % tier_name)

		var vol_res: Dictionary = vol.step_volumes(0.0, probe_frame, tier_name, false)
		if String(vol_res.get("quality_tier", "")) != tier_name:
			return _fail("vol_tier_mismatch_%s" % tier_name)

	_cases_passed += 1
	return true

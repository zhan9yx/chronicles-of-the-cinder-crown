extends SceneTree

## ORCH-ETA-1 Stylized Luminous Daylight & Readable Shadows Regression Gate.
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_eta1_stylized_botw_lighting.gd
##
## Verifies:
##   1. Spine hygiene: ZERO `global_shader_parameter_get(`, ZERO `ParticleProcessMaterial`,
##      single-writer `SeedLightingFrame` sovereignty, ZERO double fog.
##   2. Luminous BotW x Teardown stylized daylight (`noon_clear`, `dawn_clear`, `overcast`):
##      - Raised sky-hemisphere ambient bounce (`ambient_energy`, `ambient_sky_contribution`,
##        `sky_energy_multiplier`, lifted ground-bounce horizon/bottom colors) so north-facing
##        walls, doorways, under-eave alcoves, and forest floors stay 100% readable in daylight.
##      - Airy cerulean/periwinkle shadow fill tint (never muddy charcoal).
##      - Sun-to-ambient bounce ratio in stylized sweet spot `[4.5, 5.2]` for clear daylight
##        and vertical-wall lit-to-shadow contrast in `[4.5, 9.5]`.
##      - Zero noon HDR blowout (AgX tonemap exposure/white headroom + gentle contrast <= 1.04).
##      - Crisp native `PhysicalSkyMaterial` azure clarity (`turbidity <= 3.6`, no clear-day smog).
##   3. Distinct atmospheric contrast across all 6 states (`dawn_clear`, `noon_clear`, `overcast`,
##      `rain`, `dusk`, `night`) and all 5 regional biomes + dense forest floor readability.
##   4. C1-smooth 24-hour clock sweep (96 steps + wraparound) and multi-weather transition
##      continuity through `SeedAtmosphereWeatherV2` + `AtmosphereController`.
##   5. Strict `orphan_delta == 0` and `root_delta == 0`.

const SPINE_SCRIPTS: Array[String] = [
	"res://scripts/seed_lighting_frame.gd",
	"res://scripts/seed_atmosphere_weather_v2.gd",
	"res://scripts/atmosphere_controller.gd",
]

var _passed: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		var full: String = msg if detail.is_empty() else "%s (%s)" % [msg, detail]
		_failures.append(full)
		printerr("FAIL [eta1_stylized_lighting]: " + full)


func _luma(c: Color) -> float:
	return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b


func _strip_gd_comments(src: String) -> String:
	var out: PackedStringArray = PackedStringArray()
	for line: String in src.split("\n"):
		var t: String = line.strip_edges()
		if t.begins_with("#"):
			continue
		out.append(line)
	return "\n".join(out)


func _count_particle_process_materials(node: Node) -> int:
	var found: int = 0
	if node is GPUParticles3D:
		if (node as GPUParticles3D).process_material is ParticleProcessMaterial:
			found += 1
	for ch: Node in node.get_children():
		found += _count_particle_process_materials(ch)
	return found


func _phase_1_spine_hygiene() -> void:
	_check(
		SeedLightingFrame.STYLIZED_LIGHTING_PROFILE_ID == "botw_teardown_luminous_v1",
		"SeedLightingFrame publishes stylized luminous daylight profile ID"
	)
	for spath: String in SPINE_SCRIPTS:
		var raw: String = FileAccess.get_file_as_string(spath)
		var clean: String = _strip_gd_comments(raw)
		_check(not clean.contains("global_shader_parameter_get("), "ZERO global_shader_parameter_get( in %s" % spath.get_file())
		_check(not clean.contains("ParticleProcessMaterial"), "ZERO ParticleProcessMaterial in %s" % spath.get_file())
		_check(not clean.contains("FOG ="), "ZERO FOG = writes in %s" % spath.get_file())


func _phase_2_luminous_daylight_and_six_states() -> void:
	SeedLightingFrame.reset_diagnostics()
	var world := Node3D.new()
	world.name = "Eta1SixStateWorld"
	root.add_child(world)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	world.add_child(sun)

	var wenv := WorldEnvironment.new()
	wenv.name = "WorldEnvironment"
	wenv.environment = Environment.new()
	world.add_child(wenv)
	SeedLightingFrame.enable_native_atmosphere(wenv)

	# 1. Clear Noon (12:30): luminous BotW x Teardown daylight, readable shaded walls & eaves, zero blowout
	SeedLightingFrame.begin_tick(101)
	var f_noon: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 12.5}, {"weather_id": "clear", "cloud_cover": 0.38})
	var r_noon: Dictionary = SeedLightingFrame.apply_lighting_frame(f_noon, sun, wenv, world)
	_check(bool(r_noon.get("ok", false)), "noon_clear applied cleanly")
	var noon_sun: Dictionary = f_noon["sun"] as Dictionary
	var noon_amb: Dictionary = f_noon["ambient"] as Dictionary
	var noon_sky: Dictionary = f_noon["sky"] as Dictionary
	var noon_tm: Dictionary = f_noon["tonemap"] as Dictionary
	var noon_read: Dictionary = SeedLightingFrame.evaluate_stylized_shadow_readability(f_noon)
	var noon_amb_c: Color = noon_amb["color"] as Color
	var noon_top_c: Color = noon_sky["top_color"] as Color
	var noon_hor_c: Color = noon_sky["horizon_color"] as Color
	var noon_gbot_c: Color = noon_sky["ground_bottom_color"] as Color
	var noon_ghor_c: Color = noon_sky["ground_horizon_color"] as Color

	_check(float(noon_amb["energy"]) >= 0.62, "noon_clear lifts ambient_energy >= 0.62 for readable daylight shadows", "got=%.3f" % float(noon_amb["energy"]))
	_check(float(noon_amb["sky_contribution"]) >= 0.88, "noon_clear lifts ambient_sky_contribution >= 0.88", "got=%.3f" % float(noon_amb["sky_contribution"]))
	_check(float(noon_sky["energy_multiplier"]) >= 1.20, "noon_clear lifts sky_energy_multiplier >= 1.20", "got=%.3f" % float(noon_sky["energy_multiplier"]))
	_check(noon_amb_c.b > noon_amb_c.r + 0.55 and float(noon_read["ambient_color_linear_luma"]) >= 0.34, "noon_clear shadow fill is airy cerulean-periwinkle (never muddy grey)", "col=%s luma=%.4f" % [str(noon_amb_c), float(noon_read["ambient_color_linear_luma"])])
	_check(noon_top_c.b >= 0.90 and _luma(noon_hor_c) >= 0.82, "noon_clear sky dome has luminous azure zenith & bright horizon", "top=%s hor=%s" % [str(noon_top_c), str(noon_hor_c)])
	_check(_luma(noon_gbot_c) >= 0.30 and _luma(noon_ghor_c) >= 0.64, "noon_clear ground bounce is bright sunlit earth/stone (illuminates eaves & walls)", "gbot=%.3f ghor=%.3f" % [_luma(noon_gbot_c), _luma(noon_ghor_c)])
	_check(float(noon_read["shadow_vertical_wall_irradiance"]) >= 0.28, "noon_clear shaded vertical wall irradiance >= 0.28", "got=%.4f" % float(noon_read["shadow_vertical_wall_irradiance"]))
	_check(float(noon_read["shadow_under_eave_irradiance"]) >= 0.14, "noon_clear under-eave alcove irradiance >= 0.14", "got=%.4f" % float(noon_read["shadow_under_eave_irradiance"]))
	_check(float(noon_read["sun_to_ambient_ratio"]) >= 4.5 and float(noon_read["sun_to_ambient_ratio"]) <= 5.2, "noon_clear sun-to-ambient ratio in BotW/Teardown sweet spot [4.5, 5.2]", "ratio=%.3f" % float(noon_read["sun_to_ambient_ratio"]))
	_check(float(noon_read["vertical_wall_lit_to_shadow_ratio"]) >= 4.5 and float(noon_read["vertical_wall_lit_to_shadow_ratio"]) <= 9.5, "noon_clear vertical wall lit/shadow ratio in readable [4.5, 9.5] band", "ratio=%.3f" % float(noon_read["vertical_wall_lit_to_shadow_ratio"]))
	_check(float(noon_tm["exposure"]) <= 1.02 and float(noon_tm["white"]) >= 6.2 and float(noon_read["tonemap_white_headroom"]) >= 4.0, "noon_clear prevents sunlit stone/snow blowout", "exp=%.3f white=%.2f headroom=%.2f" % [float(noon_tm["exposure"]), float(noon_tm["white"]), float(noon_read["tonemap_white_headroom"])])
	_check(float(noon_tm["contrast"]) <= 1.04 and float(noon_tm["saturation"]) >= 1.07, "noon_clear keeps gentle non-crushing contrast and fresh painterly saturation", "c=%.3f s=%.3f" % [float(noon_tm["contrast"]), float(noon_tm["saturation"])])

	# Verify native PhysicalSkyMaterial clarity in clear daylight (no grey smog)
	var psm: PhysicalSkyMaterial = wenv.environment.sky.sky_material as PhysicalSkyMaterial
	_check(psm != null and psm.turbidity <= 3.6, "Native PhysicalSkyMaterial keeps clear daylight turbidity <= 3.6 (crisp azure)", "turb=%.3f" % (psm.turbidity if psm != null else -1.0))
	_check(wenv.environment.fog_light_energy >= 0.96, "Native clear daylight aerial haze stays luminous (>= 0.96)", "got=%.3f" % wenv.environment.fog_light_energy)

	# 2. Dawn (07:00): rose-apricot warmth + lavender-blue shadow fill, readable facades
	SeedLightingFrame.begin_tick(102)
	var f_dawn: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 7.0}, {"weather_id": "clear", "cloud_cover": 0.30})
	var dawn_amb: Dictionary = f_dawn["ambient"] as Dictionary
	var dawn_read: Dictionary = SeedLightingFrame.evaluate_stylized_shadow_readability(f_dawn)
	_check(float(dawn_amb["energy"]) >= 0.56, "dawn_clear ambient_energy >= 0.56 (zero dark mud)", "got=%.3f" % float(dawn_amb["energy"]))
	_check(float(dawn_read["shadow_vertical_wall_irradiance"]) >= 0.24, "dawn_clear vertical wall shadow irradiance >= 0.24", "got=%.4f" % float(dawn_read["shadow_vertical_wall_irradiance"]))
	_check(float((f_dawn["tonemap"] as Dictionary)["contrast"]) <= 1.04, "dawn_clear keeps non-crushing contrast <= 1.04")

	# 3. Overcast (13:30): luminous silver-sky diffuse wrap (brighter ambient than noon, never gloomy soup)
	SeedLightingFrame.begin_tick(103)
	var f_over: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 13.5}, {"weather_id": "overcast", "cloud_cover": 0.78})
	var over_amb: Dictionary = f_over["ambient"] as Dictionary
	var over_read: Dictionary = SeedLightingFrame.evaluate_stylized_shadow_readability(f_over)
	_check(float(over_amb["energy"]) >= 0.76 and float(over_amb["energy"]) > float(noon_amb["energy"]), "overcast delivers luminous diffuse wrap (> noon ambient)", "over=%.3f noon=%.3f" % [float(over_amb["energy"]), float(noon_amb["energy"])])
	_check(float((f_over["sky"] as Dictionary)["energy_multiplier"]) >= 1.15, "overcast sky_energy_multiplier >= 1.15")
	_check(float(over_read["shadow_vertical_wall_irradiance"]) >= 0.40, "overcast shaded architecture stays brightly readable (>= 0.40)", "got=%.4f" % float(over_read["shadow_vertical_wall_irradiance"]))

	# 4. Rain (14:30): moody slate sky + wet cobble specular + warm refuge lanterns, readable silhouettes
	SeedLightingFrame.begin_tick(104)
	var f_rain: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 14.5}, {"weather_id": "rain", "cloud_cover": 0.88, "wetness": 0.86, "rain_intensity": 0.82})
	var rain_amb: Dictionary = f_rain["ambient"] as Dictionary
	var rain_read: Dictionary = SeedLightingFrame.evaluate_stylized_shadow_readability(f_rain)
	_check(float(rain_amb["energy"]) >= 0.58, "rain keeps silhouettes & facades readable (ambient >= 0.58)", "got=%.3f" % float(rain_amb["energy"]))
	_check(float(rain_read["shadow_vertical_wall_irradiance"]) >= 0.20, "rain vertical wall shadow irradiance >= 0.20", "got=%.4f" % float(rain_read["shadow_vertical_wall_irradiance"]))
	_check(float((f_rain["metrics"] as Dictionary)["lantern_lift_multiplier"]) >= 0.90, "rain lifts warm refuge lanterns")

	# 5. Golden Dusk (17:50): dramatic amber raking sun + glowing windows + readable twilight indigo fill
	SeedLightingFrame.begin_tick(105)
	var f_dusk: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 17.85}, {"weather_id": "clear", "cloud_cover": 0.34})
	var dusk_amb: Dictionary = f_dusk["ambient"] as Dictionary
	var dusk_read: Dictionary = SeedLightingFrame.evaluate_stylized_shadow_readability(f_dusk)
	_check(float(dusk_amb["energy"]) >= 0.44, "dusk keeps twilight shadows readable (ambient >= 0.44)", "got=%.3f" % float(dusk_amb["energy"]))
	_check(float(dusk_read["shadow_vertical_wall_irradiance"]) >= 0.12, "dusk vertical wall shadow irradiance >= 0.12 (never crushed black)", "got=%.4f" % float(dusk_read["shadow_vertical_wall_irradiance"]))
	_check(float((f_dusk["emissive"] as Dictionary)["window_emissive_boost"]) >= 0.80, "dusk illuminates warm building windows")

	# 6. Starlit Night (22:30): atmospheric cool-indigo moonlit clarity + inviting practical lanterns
	SeedLightingFrame.begin_tick(106)
	var f_night: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 22.5}, {"weather_id": "clear", "cloud_cover": 0.24})
	var night_sun: Dictionary = f_night["sun"] as Dictionary
	var night_amb: Dictionary = f_night["ambient"] as Dictionary
	var night_sky: Dictionary = f_night["sky"] as Dictionary
	var night_read: Dictionary = SeedLightingFrame.evaluate_stylized_shadow_readability(f_night)
	_check(bool((f_night["metrics"] as Dictionary)["is_night"]), "night marks is_night == true")
	_check(float(night_sun["energy"]) >= 0.28 and float(night_sun["energy"]) <= 0.35, "night moonlight energy in crisp nocturnal [0.28, 0.35] band", "got=%.3f" % float(night_sun["energy"]))
	_check(float(night_amb["energy"]) >= 0.18 and float(night_amb["energy"]) <= 0.20, "night ambient_energy stays genuinely nocturnal [0.18, 0.20]", "got=%.3f" % float(night_amb["energy"]))
	_check(float(night_read["ambient_color_linear_luma"]) >= 0.08, "night indigo shadow fill keeps nocturnal navigation readable", "luma=%.4f" % float(night_read["ambient_color_linear_luma"]))
	_check(_luma(night_sky["ground_bottom_color"] as Color) >= 0.09, "night ground bounce prevents pitch-black blind alleys", "gbot=%.3f" % _luma(night_sky["ground_bottom_color"] as Color))
	_check(float((f_night["metrics"] as Dictionary)["lantern_lift_multiplier"]) >= 2.3, "night strongly lifts warm practical lanterns")
	_check(float((f_night["emissive"] as Dictionary)["window_emissive_boost"]) >= 1.12, "night strongly lifts warm windows")

	# Confirm clear daylight > dusk > night vertical wall shadow readability ordering
	_check(
		float(noon_read["shadow_vertical_wall_irradiance"]) > float(dusk_read["shadow_vertical_wall_irradiance"])
		and float(dusk_read["shadow_vertical_wall_irradiance"]) > float(night_read["shadow_vertical_wall_irradiance"]),
		"Readable shadow irradiance preserves clear daylight > dusk > night hierarchy"
	)

	SeedLightingFrame.clear_target_state(wenv, sun)
	wenv.environment = null
	root.remove_child(world)
	world.free()
	SeedLightingFrame.reset_diagnostics()


func _phase_3_five_biomes_and_dense_forest_readability() -> void:
	var biomes: Dictionary = {
		"coastal": {"biome_id": "coastal_bay", "sub_biome_id": "coastal_saltmarsh_harbor", "elevation_m": 4.0},
		"terraced": {"biome_id": "alluvial", "sub_biome_id": "dawncrest_alluvial_farmland", "elevation_m": 28.0},
		"sylvan": {"biome_id": "silverwoods", "sub_biome_id": "birch_sunlit_grove", "elevation_m": 42.0},
		"ember_canyon": {"biome_id": "red_mesa", "sub_biome_id": "amber_canyon_badlands", "elevation_m": 85.0},
		"alpine": {"biome_id": "alpine_snowpeak", "sub_biome_id": "alpine_frost_ridge", "elevation_m": 220.0},
	}

	var sigs: Dictionary = {}
	for bkey: String in biomes.keys():
		var bctx: Dictionary = biomes[bkey] as Dictionary
		var f: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 12.5}, {"weather_id": "clear", "cloud_cover": 0.36}, bctx, {})
		var read: Dictionary = SeedLightingFrame.evaluate_stylized_shadow_readability(f)
		_check(float(read["shadow_vertical_wall_irradiance"]) >= 0.25, "Biome '%s' daytime shaded facade irradiance >= 0.25" % bkey, "got=%.4f" % float(read["shadow_vertical_wall_irradiance"]))
		_check(float(read["shadow_under_eave_irradiance"]) >= 0.13, "Biome '%s' daytime under-eave irradiance >= 0.13" % bkey, "got=%.4f" % float(read["shadow_under_eave_irradiance"]))
		sigs[str(f["frame_signature"])] = bkey
	_check(sigs.size() == 5, "All 5 regional biomes preserve distinct atmospheric signatures", "unique=%d" % sigs.size())

	# Dense forest floor under heavy canopy must stay dappled & readable in daylight (not crushed dark!)
	var f_forest: Dictionary = SeedLightingFrame.resolve_lighting_frame(
		"High",
		{"time_of_day_h": 12.5},
		{"weather_id": "clear", "cloud_cover": 0.36},
		{"biome_id": "whispering_forest", "sub_biome_id": "ancient_dense_pinewood", "canopy_band": "ForestInterior", "canopy_density": 0.85},
		{}
	)
	var forest_mood: Dictionary = SeedLightingFrame.resolve_sub_biome_lighting_mood(
		{"biome_id": "whispering_forest", "sub_biome_id": "ancient_dense_pinewood", "canopy_band": "ForestInterior", "canopy_density": 0.85}
	)
	var forest_read: Dictionary = SeedLightingFrame.evaluate_stylized_shadow_readability(f_forest)
	_check(float(forest_mood["under_canopy_dim"]) >= 0.75, "Dense pinewood keeps dappled under_canopy_dim >= 0.75", "got=%.3f" % float(forest_mood["under_canopy_dim"]))
	_check(float((f_forest["ambient"] as Dictionary)["energy"]) >= 0.56, "Dense forest floor keeps readable ambient_energy >= 0.56", "got=%.3f" % float((f_forest["ambient"] as Dictionary)["energy"]))
	_check(float(forest_read["shadow_vertical_wall_irradiance"]) >= 0.25, "Dense forest shaded trunks/floors irradiance >= 0.25", "got=%.4f" % float(forest_read["shadow_vertical_wall_irradiance"]))


func _phase_4_continuity_and_dual_controller_parity() -> void:
	SeedLightingFrame.reset_diagnostics()
	var world := Node3D.new()
	world.name = "Eta1ContinuityWorld"
	root.add_child(world)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	world.add_child(sun)

	var wenv := WorldEnvironment.new()
	wenv.name = "WorldEnvironment"
	wenv.environment = Environment.new()
	world.add_child(wenv)
	SeedLightingFrame.enable_native_atmosphere(wenv)

	# Full 24-hour 96-step sweep including wraparound
	var steps: int = 96
	var se_arr: Array[float] = []
	var ae_arr: Array[float] = []
	var hl_arr: Array[float] = []
	var nf_arr: Array[float] = []
	for i: int in range(steps):
		var h: float = float(i) * 0.25
		SeedLightingFrame.begin_tick(300 + i)
		var f: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": h}, {"weather_id": "clear", "cloud_cover": 0.36})
		SeedLightingFrame.apply_lighting_frame(f, sun, wenv, world)
		se_arr.append(float((f["sun"] as Dictionary)["energy"]))
		ae_arr.append(float((f["ambient"] as Dictionary)["energy"]))
		hl_arr.append(_luma((f["sky"] as Dictionary)["horizon_color"] as Color))
		nf_arr.append(wenv.environment.fog_density)

	var max_ds: float = 0.0
	var max_da: float = 0.0
	var max_dh: float = 0.0
	var max_dn: float = 0.0
	for i: int in range(steps):
		var j: int = (i + 1) % steps
		max_ds = maxf(max_ds, absf(se_arr[j] - se_arr[i]))
		max_da = maxf(max_da, absf(ae_arr[j] - ae_arr[i]))
		max_dh = maxf(max_dh, absf(hl_arr[j] - hl_arr[i]))
		max_dn = maxf(max_dn, absf(nf_arr[j] - nf_arr[i]))
	_check(max_ds <= 0.72, "24h 15m sun_energy C1-smooth (<= 0.72)", "max=%.3f" % max_ds)
	_check(max_da <= 0.08, "24h 15m ambient_energy C1-smooth (<= 0.08)", "max=%.4f" % max_da)
	_check(max_dh <= 0.16, "24h 15m horizon luminance C1-smooth (<= 0.16)", "max=%.4f" % max_dh)
	_check(max_dn <= 0.00005, "24h 15m native fog_density C1-smooth (<= 0.00005)", "max=%.6f" % max_dn)

	# Smooth multi-weather transition + dual-controller rain_darkening parity
	var weather := SeedAtmosphereWeatherV2.new()
	weather.name = "SeedAtmosphereWeatherV2"
	SeedLightingFrame.begin_tick(500)
	weather.attach_to_world(world, sun, wenv)
	SeedLightingFrame.begin_tick(501)
	weather.apply_condition("noon_clear", true)

	var tick: int = 502
	var prev_se: float = float((weather.get_last_lighting_frame()["sun"] as Dictionary)["energy"])
	var prev_ae: float = float((weather.get_last_lighting_frame()["ambient"] as Dictionary)["energy"])
	var max_w_ds: float = 0.0
	var max_w_da: float = 0.0
	for target_w: String in ["overcast", "rain", "storm", "clear", "snow", "clear"]:
		weather.transition_weather_to(target_w, 4.0)
		for _s: int in range(20):
			tick += 1
			SeedLightingFrame.begin_tick(tick)
			weather.step_atmosphere(0.2)
			var f_w: Dictionary = weather.get_last_lighting_frame()
			var se_w: float = float((f_w["sun"] as Dictionary)["energy"])
			var ae_w: float = float((f_w["ambient"] as Dictionary)["energy"])
			max_w_ds = maxf(max_w_ds, absf(se_w - prev_se))
			max_w_da = maxf(max_w_da, absf(ae_w - prev_ae))
			prev_se = se_w
			prev_ae = ae_w
	_check(max_w_ds <= 0.42, "Weather transition sun_energy smooth (<= 0.42)", "max=%.3f" % max_w_ds)
	_check(max_w_da <= 0.08, "Weather transition ambient_energy smooth (<= 0.08)", "max=%.4f" % max_w_da)
	_check(_count_particle_process_materials(world) == 0, "Zero ParticleProcessMaterial instances in weather world")

	# Verify AtmosphereController + SeedAtmosphereWeatherV2 sky export parity on overcast
	var ctrl := AtmosphereController.new()
	ctrl.name = "AtmosphereController"
	world.add_child(ctrl)
	tick += 1
	SeedLightingFrame.begin_tick(tick)
	ctrl.bind_targets(sun, wenv)
	tick += 1
	SeedLightingFrame.begin_tick(tick)
	ctrl.set_weather("overcast")
	tick += 1
	SeedLightingFrame.begin_tick(tick)
	weather.set_everyday_weather("overcast")
	var ctrl_rd: float = float(ctrl.get_sky_cloud_export_state()["rain_darkening"])
	var w2_rd: float = float(weather.get_sky_cloud_export_state()["rain_darkening"])
	_check(absf(ctrl_rd - w2_rd) <= 0.005, "AtmosphereController and SeedAtmosphereWeatherV2 match overcast rain_darkening", "ctrl=%.3f w2=%.3f" % [ctrl_rd, w2_rd])

	var diag: Dictionary = SeedLightingFrame.get_diagnostics(wenv, sun)
	_check(str(diag.get("last_writer", "")) == SeedLightingFrame.WRITER_ID, "Single-writer SSOT preserved")
	_check(int(diag.get("conflicting_overwrite_count", -1)) == 0, "Zero conflicting overwrites")
	_check(int(diag.get("tier_clobber_count", -1)) == 0, "Zero tier clobbers")
	var eff_sync: Dictionary = SeedLightingFrame.sync_effective_atmosphere(wenv, sun)
	_check(int(eff_sync.get("double_fog_count", 1)) == 0, "Zero double fog")

	ctrl.shutdown()
	world.remove_child(ctrl)
	ctrl.free()
	weather.shutdown()
	SeedLightingFrame.clear_target_state(wenv, sun)
	wenv.environment = null
	root.remove_child(world)
	world.free()
	SeedLightingFrame.reset_diagnostics()


func _run() -> void:
	_check(DisplayServer.get_name().to_lower() == "headless", "Running strictly headless", DisplayServer.get_name())
	await process_frame
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_before: int = root.get_child_count()

	_phase_1_spine_hygiene()
	_phase_2_luminous_daylight_and_six_states()
	_phase_3_five_biomes_and_dense_forest_readability()
	_phase_4_continuity_and_dual_controller_parity()

	await process_frame
	await process_frame
	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - orphans_before
	var root_delta: int = root.get_child_count() - root_before
	_check(orphan_delta == 0, "Zero orphan node leaks", "orphan_delta=%d" % orphan_delta)
	_check(root_delta == 0, "Zero SceneTree root child leaks", "root_delta=%d" % root_delta)

	if _failures.is_empty():
		print("PASS headless_eta1_stylized_botw_lighting checks=%d orphan_delta=%d" % [_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_eta1_stylized_botw_lighting passed=%d failed=%d orphan_delta=%d" % [_passed, _failures.size(), orphan_delta])
		quit(1)

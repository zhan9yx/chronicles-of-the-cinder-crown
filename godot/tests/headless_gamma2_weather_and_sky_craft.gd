extends SceneTree

## ORCH-GAMMA-2 Sky, Volumetric Cloud Craft, Weather Transitions & Atmospheric Depth Gate.
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_gamma2_weather_and_sky_craft.gd
##
## Verifies:
##   1. Shader & script hygiene:
##      - ZERO `FOG =` writes in `seed_clouds.gdshader` (`fog_disabled` intact).
##      - ZERO unsafe `pow(<=0, y)` patterns in `seed_clouds.gdshader`.
##      - ZERO `global_shader_parameter_get(` calls across atmosphere/lighting spine scripts.
##      - ZERO `ParticleProcessMaterial` nodes created.
##      - Multi-octave domain-rotated cumulus erosion, silver-lining HG phase, golden-hour
##        underbelly glow, and curl-warped wispy cirrus active with all uniforms preserved.
##   2. Continuous 24-hour clock sweep (96 steps, 0.25h increments) in BOTH resolved and
##      native-atmosphere modes: zero abrupt luminance/sun/ambient/fog/horizon jumps across
##      all hour boundaries (5.2h, 6.0h, 8.2h, 9.25h, 15.5h, 17.5h, 18.5h, 19.5h, 20.5h, 24h wrap),
##      zero noon HDR blowout, rich shadow contrast, and crisp dusk/night/rain emissive lift.
##   3. All 6 weather/lighting states + alpine snow + silky multi-parameter weather transitions
##      (`clear -> overcast -> rain -> storm -> clear`, `clear -> snow -> clear`, and continuous
##      `cloud_cover` / `rain_intensity` sweeps) with smooth `SeedSunshineCloudsBridge` optics,
##      zero binary snaps, zero double fog, and intact RTX 4060 High-tier budgets.
##   4. All 5 regional biome climates (coastal sea-mist, golden terraced warmth, sylvan dawn haze,
##      ember canyon smog, crisp alpine blue-white air) in both volumetric & native fog modes.
##   5. Strict `orphan_delta == 0` and `root_delta == 0`.

const CLOUD_SHADER_PATH: String = "res://shaders/seed_clouds.gdshader"
const SPINE_SCRIPTS: Array[String] = [
	"res://scripts/seed_atmosphere_weather_v2.gd",
	"res://scripts/seed_sunshine_clouds_bridge.gd",
	"res://scripts/atmosphere_controller.gd",
	"res://scripts/seed_lighting_frame.gd",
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
		printerr("FAIL [gamma2_weather_sky]: " + full)


func _luma(c: Color) -> float:
	return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b


func _color_dist(a: Color, b: Color) -> float:
	return Vector3(a.r - b.r, a.g - b.g, a.b - b.b).length()


func _strip_c_comments(src: String) -> String:
	var block_re := RegEx.create_from_string("/\\*[\\s\\S]*?\\*/")
	var no_block: String = block_re.sub(src, "", true)
	var line_re := RegEx.create_from_string("//[^\\n]*")
	return line_re.sub(no_block, "", true)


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


func _phase_1_shader_and_script_hygiene() -> void:
	_check(FileAccess.file_exists(CLOUD_SHADER_PATH), "seed_clouds.gdshader exists")
	var raw_sh: String = FileAccess.get_file_as_string(CLOUD_SHADER_PATH)
	var clean_sh: String = _strip_c_comments(raw_sh)

	var fog_write_re := RegEx.create_from_string("\\bFOG\\s*=")
	_check(fog_write_re.search(clean_sh) == null, "seed_clouds.gdshader has ZERO FOG = writes")
	_check(clean_sh.contains("fog_disabled"), "seed_clouds.gdshader keeps fog_disabled render_mode")

	# Guard against unsafe pow(<=0, y) patterns
	var unsafe_pow_zero := RegEx.create_from_string("pow\\(\\s*max\\([^,]+,\\s*0(\\.0+)?\\s*\\)")
	var unsafe_pow_clamp := RegEx.create_from_string("pow\\(\\s*clamp\\([^,]+,\\s*0(\\.0+)?")
	var unsafe_pow_dot := RegEx.create_from_string("pow\\(\\s*dot\\(")
	_check(unsafe_pow_zero.search(clean_sh) == null, "seed_clouds.gdshader has ZERO pow(max(..., 0.0), y) UB")
	_check(unsafe_pow_clamp.search(clean_sh) == null, "seed_clouds.gdshader has ZERO pow(clamp(..., 0.0, ...), y) UB")
	_check(unsafe_pow_dot.search(clean_sh) == null, "seed_clouds.gdshader has ZERO pow(dot(...), y) UB")

	# Verify upgraded layered cloud craft features
	_check(clean_sh.contains("CLOUD_OCTAVE_ROT") and clean_sh.contains("CLOUD_DETAIL_ROT"), "seed_clouds.gdshader uses rotated multi-octave/detail noise (eliminates boxy grid puffs)")
	_check(clean_sh.contains("macro_bank") and clean_sh.contains("n_sculpted"), "seed_clouds.gdshader includes macro cloud-bank envelope and billowy silhouette erosion")
	_check(clean_sh.contains("silver_hg") and clean_sh.contains("silver_rim"), "seed_clouds.gdshader includes clamped Henyey-Greenstein silver-lining scattering")
	_check(clean_sh.contains("golden_w") and clean_sh.contains("underbelly_col"), "seed_clouds.gdshader includes golden-hour underbelly tinting")
	_check(clean_sh.contains("cirrus_warp") and clean_sh.contains("stratus_floor"), "seed_clouds.gdshader includes curl-warped wispy cirrus & overcast/storm stratus thickening")

	var compiled: Shader = ResourceLoader.load(CLOUD_SHADER_PATH) as Shader
	_check(compiled != null, "seed_clouds.gdshader compiles cleanly in Godot 4.7")
	if compiled != null:
		var ulist: Array = compiled.get_shader_uniform_list()
		_check(ulist.size() >= 30, "seed_clouds.gdshader exposes full uniform surface", "count=%d" % ulist.size())

	# Strictly ZERO global_shader_parameter_get( and ZERO ParticleProcessMaterial in our spine scripts
	for spath: String in SPINE_SCRIPTS:
		var clean_gd: String = _strip_gd_comments(FileAccess.get_file_as_string(spath))
		_check(not clean_gd.contains("global_shader_parameter_get("), "ZERO global_shader_parameter_get( in %s" % spath.get_file())
		_check(not clean_gd.contains("ParticleProcessMaterial"), "ZERO ParticleProcessMaterial in %s" % spath.get_file())


func _phase_2_continuous_24h_sweep() -> void:
	SeedLightingFrame.reset_diagnostics()
	var world := Node3D.new()
	world.name = "Gamma2ClockSweepWorld"
	root.add_child(world)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	world.add_child(sun)

	var wenv := WorldEnvironment.new()
	wenv.name = "WorldEnvironment"
	wenv.environment = Environment.new()
	world.add_child(wenv)
	SeedLightingFrame.enable_native_atmosphere(wenv)

	var steps_24h: int = 96 # 0.25h (15-minute) steps across full 24h cycle
	var sun_e_series: Array[float] = []
	var amb_e_series: Array[float] = []
	var hor_luma_series: Array[float] = []
	var top_luma_series: Array[float] = []
	var vf_dens_series: Array[float] = []
	var native_fog_series: Array[float] = []
	var exp_series: Array[float] = []
	var glow_int_series: Array[float] = []

	for i: int in range(steps_24h):
		var h: float = float(i) * 0.25
		SeedLightingFrame.begin_tick(200 + i)
		var frame: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": h}, {"weather_id": "clear", "cloud_cover": 0.36})
		var apply_r: Dictionary = SeedLightingFrame.apply_lighting_frame(frame, sun, wenv, world)
		_check(bool(apply_r.get("ok", false)), "24h apply ok at %.2fh" % h)

		var sun_d: Dictionary = frame["sun"] as Dictionary
		var amb_d: Dictionary = frame["ambient"] as Dictionary
		var sky_d: Dictionary = frame["sky"] as Dictionary
		var tm_d: Dictionary = frame["tonemap"] as Dictionary
		var fog_d: Dictionary = frame["fog"] as Dictionary
		var glow_d: Dictionary = frame["glow"] as Dictionary
		var env: Environment = wenv.environment

		var se: float = float(sun_d["energy"])
		var ae: float = float(amb_d["energy"])
		var hl: float = _luma(sky_d["horizon_color"] as Color)
		var tl: float = _luma(sky_d["top_color"] as Color)
		var vfd: float = float(fog_d["volumetric_fog_density"])
		var nfd: float = env.fog_density
		var ex: float = float(tm_d["exposure"])
		var gi: float = float(glow_d["intensity"])

		_check(
			is_finite(se) and is_finite(ae) and is_finite(hl) and is_finite(vfd) and is_finite(nfd) and is_finite(ex)
			and se > 0.0 and ae > 0.0 and nfd > 0.0,
			"24h %.2fh outputs finite & positive" % h
		)
		sun_e_series.append(se)
		amb_e_series.append(ae)
		hor_luma_series.append(hl)
		top_luma_series.append(tl)
		vf_dens_series.append(vfd)
		native_fog_series.append(nfd)
		exp_series.append(ex)
		glow_int_series.append(gi)

	# Check continuity across ALL 96 steps INCLUDING 23.75h -> 0.0h wraparound!
	var max_sun_step: float = 0.0
	var max_amb_step: float = 0.0
	var max_hor_step: float = 0.0
	var max_top_step: float = 0.0
	var max_vf_step: float = 0.0
	var max_nf_step: float = 0.0
	var max_exp_step: float = 0.0
	var max_glow_step: float = 0.0
	var worst_sun_h: float = 0.0
	var worst_hor_h: float = 0.0
	var worst_nf_h: float = 0.0

	for i: int in range(steps_24h):
		var j: int = (i + 1) % steps_24h
		var ds: float = absf(sun_e_series[j] - sun_e_series[i])
		var da: float = absf(amb_e_series[j] - amb_e_series[i])
		var dh: float = absf(hor_luma_series[j] - hor_luma_series[i])
		var dt: float = absf(top_luma_series[j] - top_luma_series[i])
		var dv: float = absf(vf_dens_series[j] - vf_dens_series[i])
		var dn: float = absf(native_fog_series[j] - native_fog_series[i])
		var de: float = absf(exp_series[j] - exp_series[i])
		var dg: float = absf(glow_int_series[j] - glow_int_series[i])
		if ds > max_sun_step:
			max_sun_step = ds
			worst_sun_h = float(j) * 0.25
		max_amb_step = maxf(max_amb_step, da)
		if dh > max_hor_step:
			max_hor_step = dh
			worst_hor_h = float(j) * 0.25
		max_top_step = maxf(max_top_step, dt)
		max_vf_step = maxf(max_vf_step, dv)
		if dn > max_nf_step:
			max_nf_step = dn
			worst_nf_h = float(j) * 0.25
		max_exp_step = maxf(max_exp_step, de)
		max_glow_step = maxf(max_glow_step, dg)

	_check(max_sun_step <= 0.72, "24h 15m sun_energy smooth (max <= 0.72)", "max=%.3f at %.2fh" % [max_sun_step, worst_sun_h])
	_check(max_amb_step <= 0.08, "24h 15m ambient_energy smooth (max <= 0.08)", "max=%.4f" % max_amb_step)
	_check(max_hor_step <= 0.16, "24h 15m sky horizon luminance smooth (max <= 0.16)", "max=%.4f at %.2fh" % [max_hor_step, worst_hor_h])
	_check(max_top_step <= 0.12, "24h 15m sky zenith luminance smooth (max <= 0.12)", "max=%.4f" % max_top_step)
	_check(max_vf_step <= 0.0005, "24h 15m volumetric_fog_density smooth (max <= 0.0005)", "max=%.6f" % max_vf_step)
	_check(max_nf_step <= 0.00005, "24h 15m native fog_density smooth (max <= 0.00005)", "max=%.6f at %.2fh" % [max_nf_step, worst_nf_h])
	_check(max_exp_step <= 0.015, "24h 15m tonemap_exposure smooth (max <= 0.015)", "max=%.4f" % max_exp_step)
	_check(max_glow_step <= 0.06, "24h 15m glow_intensity smooth (max <= 0.06)", "max=%.4f" % max_glow_step)

	# Explicitly verify critical hour boundaries (6.0h, 8.2h, 9.25h, 15.5h, 17.5h, 18.5h, 19.5h, 20.5h) have ZERO step jumps across +/- 0.05h
	for b_h: float in [6.0, 8.2, 9.25, 15.5, 17.5, 18.5, 19.5, 20.5]:
		var f_lo: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": b_h - 0.05}, {"weather_id": "clear", "cloud_cover": 0.36})
		var f_hi: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": b_h + 0.05}, {"weather_id": "clear", "cloud_cover": 0.36})
		var d_se: float = absf(float((f_hi["sun"] as Dictionary)["energy"]) - float((f_lo["sun"] as Dictionary)["energy"]))
		var d_hl: float = absf(_luma((f_hi["sky"] as Dictionary)["horizon_color"] as Color) - _luma((f_lo["sky"] as Dictionary)["horizon_color"] as Color))
		var d_vf: float = absf(float((f_hi["fog"] as Dictionary)["volumetric_fog_density"]) - float((f_lo["fog"] as Dictionary)["volumetric_fog_density"]))
		var d_em: float = absf(float((f_hi["emissive"] as Dictionary)["window_emissive_boost"]) - float((f_lo["emissive"] as Dictionary)["window_emissive_boost"]))
		_check(d_se <= 0.25 and d_hl <= 0.07 and d_vf <= 0.0002 and d_em <= 0.12, "Hour boundary %.2fh +/- 3m has zero step jump" % b_h, "d_se=%.3f d_hl=%.4f d_vf=%.6f d_em=%.3f" % [d_se, d_hl, d_vf, d_em])

	# Verify overcast/rain clock boundaries at 17.25h (glow_dark_t) and 19.50h (twilight endpoint) have ZERO step jump
	for inc_w: String in ["overcast", "rain"]:
		var inc_state: Dictionary = {"weather_id": inc_w, "cloud_cover": 0.85 if inc_w == "rain" else 0.72, "rain_intensity": 0.75 if inc_w == "rain" else 0.0}
		var f_17_lo: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 17.20}, inc_state)
		var f_17_hi: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 17.30}, inc_state)
		var d_glow_17: float = absf(float((f_17_hi["glow"] as Dictionary)["intensity"]) - float((f_17_lo["glow"] as Dictionary)["intensity"]))
		_check(d_glow_17 <= 0.02, "%s 17.25h glow_intensity boundary smooth (<= 0.02)" % inc_w, "d_glow=%.4f" % d_glow_17)
		var f_19_lo: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 19.45}, inc_state)
		var f_19_hi: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 19.55}, inc_state)
		var d_se_19: float = absf(float((f_19_hi["sun"] as Dictionary)["energy"]) - float((f_19_lo["sun"] as Dictionary)["energy"]))
		var d_em_19: float = absf(float((f_19_hi["emissive"] as Dictionary)["window_emissive_boost"]) - float((f_19_lo["emissive"] as Dictionary)["window_emissive_boost"]))
		_check(d_se_19 <= 0.12 and d_em_19 <= 0.12, "%s 19.50h twilight boundary smooth" % inc_w, "d_se=%.3f d_em=%.3f" % [d_se_19, d_em_19])

	# Verify noon anti-blowout + rich shadows + night/dusk emissive contrast
	var f_noon: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 12.5}, {"weather_id": "clear", "cloud_cover": 0.38})
	_check(float((f_noon["tonemap"] as Dictionary)["exposure"]) <= 1.02 and float((f_noon["sun"] as Dictionary)["energy"]) <= 3.15, "Noon has zero HDR blowout")
	var f_night: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 22.5}, {"weather_id": "clear", "cloud_cover": 0.24})
	_check(float((f_night["metrics"] as Dictionary)["lantern_lift_multiplier"]) >= 2.0, "Night strongly lifts lanterns")
	_check(float((f_night["emissive"] as Dictionary)["window_emissive_boost"]) >= 1.0, "Night strongly lifts warm window emissives")

	SeedLightingFrame.clear_target_state(wenv, sun)
	wenv.environment = null
	root.remove_child(world)
	world.free()
	SeedLightingFrame.reset_diagnostics()


func _phase_3_weather_transitions_and_clouds() -> void:
	SeedLightingFrame.reset_diagnostics()
	var world := Node3D.new()
	world.name = "Gamma2WeatherTransitionWorld"
	root.add_child(world)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	world.add_child(sun)

	var wenv := WorldEnvironment.new()
	wenv.name = "WorldEnvironment"
	wenv.environment = Environment.new()
	world.add_child(wenv)
	SeedLightingFrame.enable_native_atmosphere(wenv)

	var weather := SeedAtmosphereWeatherV2.new()
	weather.name = "SeedAtmosphereWeatherV2"
	SeedLightingFrame.begin_tick(498)
	weather.attach_to_world(world, sun, wenv)
	SeedLightingFrame.begin_tick(499)
	weather.apply_condition("noon_clear", true)

	# Verify baked cloud_density_map is 256x256 with smooth Simplex variation
	var sky_dome: MeshInstance3D = weather.get_sky_dome_node()
	_check(sky_dome != null and sky_dome.material_override is ShaderMaterial, "Live sky dome material present")
	if sky_dome != null and sky_dome.material_override is ShaderMaterial:
		var smat: ShaderMaterial = sky_dome.material_override as ShaderMaterial
		var tex: Texture2D = smat.get_shader_parameter("cloud_density_map") as Texture2D
		_check(tex != null and tex.get_width() == 256 and tex.get_height() == 256, "cloud_density_map stays 256x256")
		if tex != null:
			var img: Image = tex.get_image()
			if img != null:
				var min_v: float = 1.0
				var max_v: float = 0.0
				for sy: int in range(0, 256, 16):
					for sx: int in range(0, 256, 16):
						var v: float = img.get_pixel(sx, sy).r
						min_v = minf(min_v, v)
						max_v = maxf(max_v, v)
				_check(max_v - min_v > 0.30, "cloud_density_map has rich organic dynamic range", "min=%.3f max=%.3f" % [min_v, max_v])

	# Verify RTX 4060 SunshineClouds2 budgets and zero double fog
	var high_cfg: Dictionary = SeedSunshineCloudsBridge.get_tier_preset("High")
	_check(int(high_cfg["resolution_scale"]) >= 2 and float(high_cfg["max_step_count"]) <= 96.0 and float(high_cfg["max_lighting_steps"]) <= 12.0, "High SunshineClouds2 preset obeys RTX 4060 budget")
	var bridge: SeedSunshineCloudsBridge = weather.get_sunshine_clouds_bridge()
	_check(bridge != null, "SunshineCloudsBridge wired on SeedAtmosphereWeatherV2")

	# Exercise silky multi-parameter weather chain: clear -> overcast -> rain -> storm -> rain -> clear -> snow -> clear
	# Track prev_* CONTINUOUSLY across every transition boundary (never reset inside loop!) so Frame-1 snaps are caught!
	var chain: Array[String] = ["overcast", "rain", "storm", "rain", "clear", "snow", "clear"]
	var tick: int = 500
	var max_tr_sun_step: float = 0.0
	var max_tr_hor_step: float = 0.0
	var max_tr_nf_step: float = 0.0
	var max_tr_cc_step: float = 0.0
	var max_tr_bridge_amb_step: float = 0.0

	var init_f: Dictionary = weather.get_last_lighting_frame()
	var prev_se: float = float((init_f["sun"] as Dictionary)["energy"])
	var prev_hl: float = _luma((init_f["sky"] as Dictionary)["horizon_color"] as Color)
	var prev_nf: float = wenv.environment.fog_density
	var prev_cc: float = float(weather.get_sky_cloud_export_state()["cloud_cover"])
	var prev_bamb: Color = bridge.get_last_sync_state().get("cloud_ambient_color", Color.WHITE) as Color
	var min_storm_to_rain_puddle: float = 1.0
	var prev_w_label: String = "clear"

	for target_w: String in chain:
		var tr_start: Dictionary = weather.transition_weather_to(target_w, 4.0)
		_check(bool(tr_start.get("active", false)), "Started smooth transition to '%s'" % target_w)
		var is_storm_to_rain: bool = (prev_w_label == "storm" and target_w == "rain")
		var puddle_before_storm_to_rain: float = float(weather.get_weather_state().get("puddle_fill_01", 0.0))
		for sub: int in range(20):
			tick += 1
			SeedLightingFrame.begin_tick(tick)
			weather.step_atmosphere(0.2)
			var f: Dictionary = weather.get_last_lighting_frame()
			var se: float = float((f["sun"] as Dictionary)["energy"])
			var hl: float = _luma((f["sky"] as Dictionary)["horizon_color"] as Color)
			var nf: float = wenv.environment.fog_density
			var sc: Dictionary = weather.get_sky_cloud_export_state()
			var cc: float = float(sc["cloud_cover"])
			var bsync: Dictionary = bridge.get_last_sync_state()
			var bamb: Color = bsync.get("cloud_ambient_color", Color.WHITE) as Color
			_check(float(bsync.get("atmospheric_density", 1.0)) == 0.0 and float(bsync.get("fog_effect_ground", 1.0)) == 0.0 and float(bsync.get("use_environment_fog", 1.0)) == 0.0, "Zero double fog during transition to %s" % target_w)
			max_tr_sun_step = maxf(max_tr_sun_step, absf(se - prev_se))
			max_tr_hor_step = maxf(max_tr_hor_step, absf(hl - prev_hl))
			max_tr_nf_step = maxf(max_tr_nf_step, absf(nf - prev_nf))
			max_tr_cc_step = maxf(max_tr_cc_step, absf(cc - prev_cc))
			max_tr_bridge_amb_step = maxf(max_tr_bridge_amb_step, _color_dist(bamb, prev_bamb))
			if is_storm_to_rain:
				var pf_now: float = float(weather.get_weather_state().get("puddle_fill_01", 0.0))
				min_storm_to_rain_puddle = minf(min_storm_to_rain_puddle, pf_now)
			prev_se = se
			prev_hl = hl
			prev_nf = nf
			prev_cc = cc
			prev_bamb = bamb
		if is_storm_to_rain:
			_check(min_storm_to_rain_puddle >= minf(puddle_before_storm_to_rain, 0.72) - 0.02, "storm -> rain puddles never dip toward zero", "before=%.3f min=%.3f" % [puddle_before_storm_to_rain, min_storm_to_rain_puddle])
		var tr_end: Dictionary = weather.get_weather_transition_state()
		_check(not bool(tr_end.get("active", true)), "Transition to '%s' settled cleanly" % target_w)
		_check(weather.get_active_weather_id() == target_w, "Active weather reached '%s'" % target_w, "got=%s" % weather.get_active_weather_id())
		prev_w_label = target_w

	_check(max_tr_sun_step <= 0.42, "Weather transitions keep sun_energy smooth across Frame-1 boundaries (max <= 0.42)", "max=%.3f" % max_tr_sun_step)
	_check(max_tr_hor_step <= 0.09, "Weather transitions keep sky horizon luma smooth across Frame-1 boundaries (max <= 0.09)", "max=%.4f" % max_tr_hor_step)
	_check(max_tr_nf_step <= 0.00012, "Weather transitions keep native fog_density smooth across Frame-1 boundaries (max <= 0.00012)", "max=%.6f" % max_tr_nf_step)
	_check(max_tr_cc_step <= 0.10, "Weather transitions keep cloud_cover smooth across Frame-1 boundaries (max <= 0.10)", "max=%.4f" % max_tr_cc_step)
	_check(max_tr_bridge_amb_step <= 0.14, "SunshineCloudsBridge ambient color has ZERO binary overcast snap (max <= 0.14)", "max=%.4f" % max_tr_bridge_amb_step)

	# Mid-transition retargeting continuity test:
	# 1) clear -> storm (halfway) -> reverse back to clear (zero snapback on retarget frame!)
	# 2) clear -> storm (halfway) -> retarget to overcast (zero snapback on retarget frame!)
	for retarget_target: String in ["clear", "overcast"]:
		tick += 1
		SeedLightingFrame.begin_tick(tick)
		weather.set_everyday_weather("clear")
		weather.transition_weather_to("storm", 4.0)
		for half_i: int in range(10):
			tick += 1
			SeedLightingFrame.begin_tick(tick)
			weather.step_atmosphere(0.2)
		var pre_f: Dictionary = weather.get_last_lighting_frame()
		var pre_se: float = float((pre_f["sun"] as Dictionary)["energy"])
		var pre_nf: float = wenv.environment.fog_density
		var pre_sc: Dictionary = weather.get_sky_cloud_export_state()
		var pre_cc: float = float(pre_sc["cloud_cover"])
		var pre_rd: float = float(pre_sc["rain_darkening"])
		var pre_ws: float = float(weather.get_weather_state().get("wind_speed_mps", 0.0))

		var rt_state: Dictionary = weather.transition_weather_to(retarget_target, 4.0)
		_check(bool(rt_state.get("active", false)), "Mid-flight retarget clear->storm->%s activated" % retarget_target)
		var max_rt_se: float = 0.0
		var max_rt_nf: float = 0.0
		var max_rt_cc: float = 0.0
		var max_rt_rd: float = 0.0
		var max_rt_ws: float = 0.0
		var r_prev_se: float = pre_se
		var r_prev_nf: float = pre_nf
		var r_prev_cc: float = pre_cc
		var r_prev_rd: float = pre_rd
		var r_prev_ws: float = pre_ws
		for rt_sub: int in range(20):
			tick += 1
			SeedLightingFrame.begin_tick(tick)
			weather.step_atmosphere(0.2)
			var rf: Dictionary = weather.get_last_lighting_frame()
			var rse: float = float((rf["sun"] as Dictionary)["energy"])
			var rnf: float = wenv.environment.fog_density
			var rsc: Dictionary = weather.get_sky_cloud_export_state()
			var rcc: float = float(rsc["cloud_cover"])
			var rrd: float = float(rsc["rain_darkening"])
			var rws: float = float(weather.get_weather_state().get("wind_speed_mps", 0.0))
			max_rt_se = maxf(max_rt_se, absf(rse - r_prev_se))
			max_rt_nf = maxf(max_rt_nf, absf(rnf - r_prev_nf))
			max_rt_cc = maxf(max_rt_cc, absf(rcc - r_prev_cc))
			max_rt_rd = maxf(max_rt_rd, absf(rrd - r_prev_rd))
			max_rt_ws = maxf(max_rt_ws, absf(rws - r_prev_ws))
			r_prev_se = rse
			r_prev_nf = rnf
			r_prev_cc = rcc
			r_prev_rd = rrd
			r_prev_ws = rws
		_check(max_rt_se <= 0.35 and max_rt_nf <= 0.00010 and max_rt_cc <= 0.08 and max_rt_rd <= 0.12 and max_rt_ws <= 1.8, "Mid-flight retarget clear->storm->%s has ZERO snapback" % retarget_target, "se=%.3f nf=%.6f cc=%.4f rd=%.4f ws=%.2f" % [max_rt_se, max_rt_nf, max_rt_cc, max_rt_rd, max_rt_ws])
		_check(weather.get_active_weather_id() == retarget_target, "Mid-flight retarget settled on '%s'" % retarget_target, "got=%s" % weather.get_active_weather_id())

	# Continuous cloud_cover sweep across 0.62 threshold & rain_intensity sweep across 0.04/0.25/0.45 thresholds (including native fog_density!)
	var max_cc_auto_jump: float = 0.0
	var max_cc_nf_jump: float = 0.0
	var prev_cc_se: float = -1.0
	var prev_cc_nf: float = -1.0
	for ci: int in range(26):
		tick += 1
		SeedLightingFrame.begin_tick(tick)
		var cc_v: float = 0.34 + float(ci) * 0.02
		var fc: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 13.0}, {"weather_id": "clear", "cloud_cover": cc_v})
		SeedLightingFrame.apply_lighting_frame(fc, sun, wenv, world)
		var se_c: float = float((fc["sun"] as Dictionary)["energy"])
		var nf_c: float = wenv.environment.fog_density
		if prev_cc_se >= 0.0:
			max_cc_auto_jump = maxf(max_cc_auto_jump, absf(se_c - prev_cc_se))
			max_cc_nf_jump = maxf(max_cc_nf_jump, absf(nf_c - prev_cc_nf))
		prev_cc_se = se_c
		prev_cc_nf = nf_c
	_check(max_cc_auto_jump <= 0.35 and max_cc_nf_jump <= 0.00005, "Continuous cloud_cover sweep across 0.62 has zero sun/fog snap", "se=%.3f nf=%.6f" % [max_cc_auto_jump, max_cc_nf_jump])

	var max_rn_auto_jump: float = 0.0
	var max_rn_nf_jump: float = 0.0
	var prev_rn_se: float = -1.0
	var prev_rn_nf: float = -1.0
	for ri: int in range(21):
		tick += 1
		SeedLightingFrame.begin_tick(tick)
		var rn_v: float = float(ri) * 0.04
		var fr: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 13.5}, {"weather_id": "overcast", "cloud_cover": 0.78, "rain_intensity": rn_v})
		SeedLightingFrame.apply_lighting_frame(fr, sun, wenv, world)
		var se_r: float = float((fr["sun"] as Dictionary)["energy"])
		var nf_r: float = wenv.environment.fog_density
		if prev_rn_se >= 0.0:
			max_rn_auto_jump = maxf(max_rn_auto_jump, absf(se_r - prev_rn_se))
			max_rn_nf_jump = maxf(max_rn_nf_jump, absf(nf_r - prev_rn_nf))
		prev_rn_se = se_r
		prev_rn_nf = nf_r
	_check(max_rn_auto_jump <= 0.12 and max_rn_nf_jump <= 0.00005, "Continuous rain_intensity sweep across 0.04/0.25/0.45 has zero sun/fog snap", "se=%.3f nf=%.6f" % [max_rn_auto_jump, max_rn_nf_jump])

	# Verify golden-hour bridge optics lift anisotropy & golden_hour_blend cleanly
	tick += 1
	SeedLightingFrame.begin_tick(tick)
	weather.apply_condition("dusk", true)
	weather.step_atmosphere(0.05)
	var dusk_bsync: Dictionary = bridge.get_last_sync_state()
	_check(float(dusk_bsync.get("golden_hour_blend", 0.0)) > 0.35, "SunshineCloudsBridge activates golden-hour underbelly & silver-lining blend at dusk", "got=%.3f" % float(dusk_bsync.get("golden_hour_blend", 0.0)))
	_check(float(dusk_bsync.get("clouds_anisotropy", 0.0)) >= 0.55, "SunshineCloudsBridge boosts forward silver-lining anisotropy at dusk", "got=%.3f" % float(dusk_bsync.get("clouds_anisotropy", 0.0)))

	# Zero ParticleProcessMaterial & single-writer diagnostics
	_check(_count_particle_process_materials(world) == 0, "Zero ParticleProcessMaterial instances in weather world")
	var diag: Dictionary = SeedLightingFrame.get_diagnostics(wenv, sun)
	_check(str(diag.get("last_writer", "")) == SeedLightingFrame.WRITER_ID, "Single-writer SSOT intact")
	_check(int(diag.get("conflicting_overwrite_count", -1)) == 0, "Zero conflicting lighting overwrites")
	_check(int(diag.get("tier_clobber_count", -1)) == 0, "Zero quality-tier clobbers")

	weather.shutdown()
	SeedLightingFrame.clear_target_state(wenv, sun)
	wenv.environment = null
	root.remove_child(world)
	world.free()
	SeedLightingFrame.reset_diagnostics()


func _phase_4_five_biome_climates_and_alpine_vs_coastal() -> void:
	SeedLightingFrame.reset_diagnostics()
	var world := Node3D.new()
	world.name = "Gamma2BiomeClimateWorld"
	root.add_child(world)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	world.add_child(sun)

	var wenv := WorldEnvironment.new()
	wenv.name = "WorldEnvironment"
	wenv.environment = Environment.new()
	world.add_child(wenv)
	SeedLightingFrame.enable_native_atmosphere(wenv)

	var biomes: Dictionary = {
		"coastal": {"biome_id": "coastal_bay", "sub_biome_id": "coastal_saltmarsh_harbor", "elevation_m": 4.0},
		"terraced": {"biome_id": "alluvial", "sub_biome_id": "dawncrest_alluvial_farmland", "elevation_m": 28.0},
		"sylvan": {"biome_id": "silverwoods", "sub_biome_id": "birch_sunlit_grove", "elevation_m": 42.0},
		"ember_canyon": {"biome_id": "red_mesa", "sub_biome_id": "amber_canyon_badlands", "elevation_m": 85.0},
		"alpine": {"biome_id": "alpine_snowpeak", "sub_biome_id": "alpine_frost_ridge", "elevation_m": 220.0},
	}

	var native_fog_by_biome: Dictionary = {}
	var hor_by_biome: Dictionary = {}
	var amb_by_biome: Dictionary = {}
	var tick: int = 900

	for bkey: String in biomes.keys():
		tick += 1
		SeedLightingFrame.begin_tick(tick)
		var bctx: Dictionary = biomes[bkey] as Dictionary
		var f: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 12.5}, {"weather_id": "clear", "cloud_cover": 0.36}, bctx, {})
		SeedLightingFrame.apply_lighting_frame(f, sun, wenv, world)
		native_fog_by_biome[bkey] = wenv.environment.fog_density
		hor_by_biome[bkey] = (f["sky"] as Dictionary)["horizon_color"] as Color
		amb_by_biome[bkey] = (f["ambient"] as Dictionary)["color"] as Color

		# Also verify biome-only lookup (without sub_biome_id) still resolves its climate mood cleanly
		var mood_only: Dictionary = SeedLightingFrame.resolve_sub_biome_lighting_mood({"biome_id": bctx["biome_id"], "elevation_m": bctx["elevation_m"]})
		_check(bool(mood_only.get("has_mood", false)), "Biome '%s' resolves climate mood directly from biome_id" % bkey)

	# Assert distinct atmospheric depth & chromatic identities across all 5 biome climates
	_check(float(native_fog_by_biome["alpine"]) < float(native_fog_by_biome["terraced"]), "Alpine crisp air has lower native fog density than terraced farmland", "alpine=%.6f terraced=%.6f" % [float(native_fog_by_biome["alpine"]), float(native_fog_by_biome["terraced"])])
	_check(float(native_fog_by_biome["coastal"]) > float(native_fog_by_biome["terraced"]) * 1.15, "Coastal sea-mist has denser native fog than terraced farmland", "coastal=%.6f terraced=%.6f" % [float(native_fog_by_biome["coastal"]), float(native_fog_by_biome["terraced"])])
	_check(float(native_fog_by_biome["ember_canyon"]) > float(native_fog_by_biome["alpine"]) * 1.5, "Ember canyon haze is visibly denser than crisp alpine air", "ember=%.6f alpine=%.6f" % [float(native_fog_by_biome["ember_canyon"]), float(native_fog_by_biome["alpine"])])

	var ember_hor: Color = hor_by_biome["ember_canyon"] as Color
	var alpine_hor: Color = hor_by_biome["alpine"] as Color
	var terraced_hor: Color = hor_by_biome["terraced"] as Color
	var sylvan_amb: Color = amb_by_biome["sylvan"] as Color
	_check(ember_hor.r > alpine_hor.r + 0.04, "Ember canyon horizon is warmer than crisp alpine horizon", "ember=%s alpine=%s" % [str(ember_hor), str(alpine_hor)])
	_check(terraced_hor.r > alpine_hor.r + 0.02, "Terraced farmland horizon carries golden warmth over alpine", "terraced=%s alpine=%s" % [str(terraced_hor), str(alpine_hor)])
	_check(sylvan_amb.g > (amb_by_biome["ember_canyon"] as Color).g, "Sylvan grove ambient carries mossy-emerald coolness")

	# Alpine Snow vs Coastal Sea-Fog differentiation
	var f_alpine_snow: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 13.5}, {"weather_id": "snow", "cloud_cover": 0.78}, biomes["alpine"] as Dictionary, {})
	var f_coastal_mist: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 13.5}, {"weather_id": "valley_mist", "cloud_cover": 0.56}, biomes["coastal"] as Dictionary, {})
	var snow_hor: Color = (f_alpine_snow["sky"] as Dictionary)["horizon_color"] as Color
	var mist_vf: float = float((f_coastal_mist["fog"] as Dictionary)["volumetric_fog_density"])
	var snow_vf: float = float((f_alpine_snow["fog"] as Dictionary)["volumetric_fog_density"])
	_check(_luma(snow_hor) >= 0.78 and snow_hor.b >= snow_hor.r, "Alpine snow produces crisp bright blue-white air", "hor=%s luma=%.3f" % [str(snow_hor), _luma(snow_hor)])
	_check(mist_vf > snow_vf * 1.4, "Coastal sea-mist has denser fog than crisp alpine snow", "mist=%.5f snow=%.5f" % [mist_vf, snow_vf])

	# Verify AtmosphereController forwards biome_atmo cleanly into produce_lighting_intent
	var ctrl := AtmosphereController.new()
	world.add_child(ctrl)
	ctrl.set_biome_context(biomes["alpine"] as Dictionary)
	var ctrl_intent: Dictionary = ctrl.produce_lighting_intent()
	_check(ctrl_intent.has("biome_atmo") and str((ctrl_intent["biome_atmo"] as Dictionary).get("biome_id", "")) == "alpine_snowpeak", "AtmosphereController forwards biome_atmo in produce_lighting_intent()")
	ctrl.shutdown()
	world.remove_child(ctrl)
	ctrl.free()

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

	_phase_1_shader_and_script_hygiene()
	_phase_2_continuous_24h_sweep()
	_phase_3_weather_transitions_and_clouds()
	_phase_4_five_biome_climates_and_alpine_vs_coastal()

	await process_frame
	await process_frame
	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - orphans_before
	var root_delta: int = root.get_child_count() - root_before
	_check(orphan_delta == 0, "Zero orphan node leaks", "orphan_delta=%d" % orphan_delta)
	_check(root_delta == 0, "Zero SceneTree root leaks", "root_delta=%d" % root_delta)

	if _failures.is_empty():
		print("PASS headless_gamma2_weather_and_sky_craft checks=%d orphan_delta=%d" % [_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_gamma2_weather_and_sky_craft passed=%d failed=%d orphan_delta=%d" % [_passed, _failures.size(), orphan_delta])
		quit(1)

extends SceneTree

## ORCH-ALPHA-3 Automated PBR Micro-Voxel Contrast & 6-State Atmospheric Lighting Gate.
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_alpha3_lighting_atmosphere_pbr.gd
##
## Verifies:
##   (a) voxel_atlas.gdshader: ZERO `FOG =` writes, ZERO `ALPHA =` writes in opaque pass,
##       balanced syntax, all compatibility uniforms preserved, <=65m micro-detail budget gate,
##       ao4 cavity AO darkening (strictly single-pass AO, never in ALBEDO), grazing corner
##       catchlight, physically grounded PBR roughness class separation (stone/mortar/thatch >=0.78,
##       wood/plaster 0.48..0.68, ceramic/slate roof 0.26..0.44, metals 0.18..0.38), +-5% world-space
##       patina variation, and bounded dusk/night warm window emissive lift.
##   (b) ALL 6 atmospheres (`dawn_clear`, `noon_clear`, `overcast`, `rain`, `dusk`, `night`) produce
##       distinct, non-crushed, non-overexposed sun/ambient/sky/wetness/fog envelopes with smooth
##       hour-to-hour continuity, synced `wetness_global` + `rain_intensity_01` + `daylight_factor`,
##       and preserved RTX 4060 1080p60 High-tier budgets.
##   (c) ZERO unguarded runtime `global_shader_parameter_get(` calls across `res://scripts/`.
##   (d) Strict `orphan_delta == 0` and zero SceneTree root leaks.

const VOXEL_SHADER_PATH: String = "res://shaders/voxel_atlas.gdshader"
const LIGHTING_FRAME_PATH: String = "res://scripts/seed_lighting_frame.gd"
const ATMOSPHERE_V2_PATH: String = "res://scripts/seed_atmosphere_weather_v2.gd"

const REQUIRED_VOXEL_UNIFORMS: Array[String] = [
	"albedo_ao_tex",
	"mat_rg8_ba_tex",
	"ao4_tex",
	"coverage_emissive_tex",
	"mat_id_tex",
	"use_mat_rg8_ba_tex",
	"use_ao4_tex",
	"use_coverage_emissive_tex",
	"use_mat_id_tex",
	"use_vertex_ao4",
	"is_translucent",
	"enable_eye_cornea",
	"alpha_scissor_threshold",
	"ao_strength",
	"emissive_strength",
	"wetness_factor",
	"snow_cover_01",
	"char_01",
	"heat_glow_01",
	"frost_01",
	"slime_01",
	"durability_wear_01",
	"exposure_factor",
	"quality_tier",
	"default_roughness",
	"default_metallic",
	"albedo_tint",
	"albedo_mip_max_lod",
	"wood_gloss_preserve_below",
	"aerial_fog_enabled",
	"aerial_beta0",
	"aerial_scale_height_m",
	"aerial_near_start_m",
	"aerial_sun_dir",
	"aerial_air_color",
	"aerial_sun_inscatter_color",
	"night_sky_color",
	"daylight_factor",
	"regional_style_preset",
	"regional_harmony_strength",
	"regional_macro_breakup_strength",
	"seed_vr_enabled",
	"seed_vr_voxel_size_m",
	"seed_vr_bevel_strength",
	"seed_vr_ao_crevice_strength",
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
		printerr("FAIL [alpha3_lighting_pbr]: " + full)


func _strip_c_comments(src: String) -> String:
	var block_re := RegEx.create_from_string("/\\*[\\s\\S]*?\\*/")
	var no_block: String = block_re.sub(src, "", true)
	var line_re := RegEx.create_from_string("//[^\\n]*")
	return line_re.sub(no_block, "", true)


func _collect_files_recursive(dir_path: String, exts: Array[String], out: Array[String]) -> void:
	var dir := DirAccess.open(dir_path)
	if dir == null:
		return
	dir.list_dir_begin()
	var fname: String = dir.get_next()
	while not fname.is_empty():
		if not fname.begins_with("."):
			var full_path: String = dir_path.path_join(fname)
			if dir.current_is_dir():
				_collect_files_recursive(full_path, exts, out)
			else:
				for ext: String in exts:
					if fname.ends_with(ext):
						out.append(full_path)
						break
		fname = dir.get_next()
	dir.list_dir_end()


func _has_balanced_delimiters(code: String) -> bool:
	var braces: int = 0
	var parens: int = 0
	var brackets: int = 0
	for i: int in range(code.length()):
		var ch: String = code.substr(i, 1)
		match ch:
			"{":
				braces += 1
			"}":
				braces -= 1
				if braces < 0:
					return false
			"(":
				parens += 1
			")":
				parens -= 1
				if parens < 0:
					return false
			"[":
				brackets += 1
			"]":
				brackets -= 1
				if brackets < 0:
					return false
	return braces == 0 and parens == 0 and brackets == 0


func _luma(c: Color) -> float:
	return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b


func _phase_a_voxel_atlas_pbr_contract() -> void:
	_check(FileAccess.file_exists(VOXEL_SHADER_PATH), "voxel_atlas.gdshader exists")
	var raw: String = FileAccess.get_file_as_string(VOXEL_SHADER_PATH)
	var clean: String = _strip_c_comments(raw)

	var fog_write_re := RegEx.create_from_string("\\bFOG\\s*=")
	_check(fog_write_re.search(clean) == null, "voxel_atlas.gdshader has ZERO FOG = writes (P0-1 Vulkan fix preserved)")
	_check(not clean.contains("ALPHA =") and not clean.contains("ALPHA="), "opaque voxel_atlas.gdshader has ZERO ALPHA writes")
	_check(_has_balanced_delimiters(clean), "voxel_atlas.gdshader has balanced {}, (), and [] delimiters")
	_check(clean.contains("mat_rg8_ba_tex : filter_nearest, repeat_disable;"), "mat_rg8_ba_tex stays strictly filter_nearest")
	_check(clean.contains("ao4_tex : filter_nearest, repeat_disable;"), "ao4_tex stays strictly filter_nearest")
	_check(clean.contains("albedo_ao_tex : source_color, filter_nearest_mipmap_anisotropic, repeat_disable;"), "albedo_ao_tex keeps mipmap + anisotropic filter")
	_check(clean.contains("ALBEDO = base_albedo;") and not clean.contains("base_albedo * baked_ao"), "voxel_atlas.gdshader keeps single-pass AO out of ALBEDO")
	_check(clean.contains("EMISSION = base_albedo * emission_mask * emissive_strength + extra_emission;"), "voxel_atlas.gdshader preserves canonical EMISSION contract")
	_check(raw.contains("// VOXEL_PASS_MODE_HOOK"), "voxel_atlas.gdshader preserves VOXEL_PASS_MODE_HOOK")

	# Micro-voxel PBR craft checks
	_check(clean.contains("smoothstep(42.0, 65.0, cam_dist)"), "Micro-voxel close/mid detail fades cleanly by 65m for RTX 4060 budget")
	_check(clean.contains("ao4_span") and clean.contains("cavity_ao_cut"), "Micro-voxel cavity AO darkening wired from ao4/surface_ao into single-pass AO")
	_check(clean.contains("corner_grazing") and clean.contains("is_hard_edge_mat"), "Grazing micro-bevel corner catchlight wired on hard stone/timber/tile/metal edges")
	_check(clean.contains("class_r_min = 0.78;") and clean.contains("class_r_min = 0.80;"), "Matte stone/mortar/brick/thatch roughness enforces >= 0.78 separation")
	_check(clean.contains("class_r_min = 0.56;") and clean.contains("class_r_min = 0.48;"), "Satin plaster (0.56..0.68) and aged wood (0.48..0.66) roughness separation active")
	_check(clean.contains("class_r_min = 0.28;") and clean.contains("class_r_min = 0.26;"), "Roof tile (0.28..0.44) and glazed ceramic (0.26..0.38) roughness separation active")
	_check(clean.contains("class_r_min = 0.22;") and clean.contains("class_r_min = 0.18;"), "Brushed/forged metals (0.18..0.38) roughness separation active")
	_check(clean.contains("patina_signed * 0.05") and clean.contains("patina_mul"), "World-space +-5% micro-weathering patina tint & roughness breakup active")
	_check(clean.contains("dusk_night_t") and clean.contains("dusk_night_lift"), "Bounded warm emissive window/lantern lift active at dusk/night")

	# Compile opaque, cutout, and translucent passes and verify all compatibility uniforms
	var sh: Shader = ResourceLoader.load(VOXEL_SHADER_PATH) as Shader
	_check(sh != null, "voxel_atlas.gdshader compiles cleanly in Godot 4.7")
	if sh != null:
		var umap: Dictionary = {}
		for u_v: Variant in sh.get_shader_uniform_list():
			if u_v is Dictionary and (u_v as Dictionary).has("name"):
				umap[str((u_v as Dictionary)["name"])] = true
		for req_u: String in REQUIRED_VOXEL_UNIFORMS:
			_check(umap.has(req_u), "voxel_atlas.gdshader preserves uniform '%s'" % req_u)

		var hydrator := SeedAssetHydrator.new()
		var sh_cut: Shader = hydrator.get_voxel_shader_for_pass("cutout")
		var sh_trn: Shader = hydrator.get_voxel_shader_for_pass("translucent")
		_check(sh_cut != null and sh_cut.get_shader_uniform_list().size() >= REQUIRED_VOXEL_UNIFORMS.size(), "voxel_atlas cutout variant compiles cleanly")
		_check(sh_trn != null and sh_trn.get_shader_uniform_list().size() >= REQUIRED_VOXEL_UNIFORMS.size(), "voxel_atlas translucent variant compiles cleanly")
		hydrator.clear_cache()


func _phase_b_six_atmospheres_and_continuity() -> void:
	SeedLightingFrame.reset_diagnostics()

	var world := Node3D.new()
	world.name = "Alpha3SixAtmosphereWorld"
	root.add_child(world)

	var vp := SubViewport.new()
	vp.name = "Alpha3Viewport"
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
	SeedLightingFrame.enable_native_atmosphere(world_env)

	var weather := SeedAtmosphereWeatherV2.new()
	weather.name = "SeedAtmosphereWeatherV2"
	var attach_r: Dictionary = weather.attach_to_world(world, sun, world_env)
	_check(bool(attach_r.get("ok", false)), "SeedAtmosphereWeatherV2 attached cleanly")

	# Register a probe surface material exposing wetness_global, wetness_factor, rain_intensity_01, daylight_factor
	var probe_sh := Shader.new()
	probe_sh.code = """shader_type spatial;
uniform float wetness_global = 0.0;
uniform float wetness_factor = 0.0;
uniform float rain_intensity_01 = 0.0;
uniform float daylight_factor = 1.0;
void fragment() {
	ALBEDO = vec3(0.5);
	ROUGHNESS = mix(0.80, 0.22, wetness_global);
}
"""
	var probe_mat := ShaderMaterial.new()
	probe_mat.shader = probe_sh
	weather.register_surface_material(probe_mat)

	var cond_ids: Array[String] = ["dawn_clear", "noon_clear", "overcast", "rain", "dusk", "night"]
	var frames_by_cond: Dictionary = {}
	var telem_by_cond: Dictionary = {}
	var signatures: Dictionary = {}

	for i: int in range(cond_ids.size()):
		var cid: String = cond_ids[i]
		SeedLightingFrame.begin_tick(100 + i)
		var telem: Dictionary = weather.apply_condition(cid, true)
		var frame: Dictionary = weather.get_last_lighting_frame()
		frames_by_cond[cid] = frame
		telem_by_cond[cid] = telem

		var sig: String = str(frame.get("frame_signature", ""))
		_check(not sig.is_empty() and not signatures.has(sig), "Atmosphere '%s' produces unique lighting signature" % cid)
		signatures[sig] = cid

		# Verify RTX 4060 1080p60 High-tier invariants remain intact across all 6 atmospheres
		var env: Environment = world_env.environment
		_check(absf(sun.directional_shadow_max_distance - 135.0) < 0.05, "High tier shadow distance stays 135m in %s" % cid)
		_check(sun.directional_shadow_mode == DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS, "High tier keeps 2 shadow splits in %s" % cid)
		_check(env.ssao_enabled and absf(env.ssao_radius - 0.55) < 0.005, "High tier keeps ssao_radius=0.55 in %s" % cid)
		_check(not env.ssil_enabled, "High tier keeps SSIL off in %s" % cid)
		_check(env.ssr_enabled and env.ssr_max_steps == 28, "High tier keeps SSR=28 in %s" % cid)
		_check(env.volumetric_fog_enabled and absf(env.volumetric_fog_length - 128.0) < 0.1, "High tier keeps vf_length=128m in %s" % cid)

		# Verify surface uniform sync (wetness_global, wetness_factor, rain_intensity_01, daylight_factor)
		var mat_wet_g: float = float(probe_mat.get_shader_parameter("wetness_global"))
		var mat_wet_f: float = float(probe_mat.get_shader_parameter("wetness_factor"))
		var mat_rain: float = float(probe_mat.get_shader_parameter("rain_intensity_01"))
		var mat_day: float = float(probe_mat.get_shader_parameter("daylight_factor"))
		_check(absf(mat_wet_g - float(telem["wetness_01"])) < 0.005 and absf(mat_wet_f - float(telem["wetness_01"])) < 0.005, "Surface wetness_global & wetness_factor synced in %s" % cid)
		_check(absf(mat_rain - float(telem["rain_intensity_01"])) < 0.005, "Surface rain_intensity_01 synced in %s" % cid)
		_check(absf(mat_day - float(telem["daylight_factor"])) < 0.005, "Surface daylight_factor synced in %s" % cid)

	# 1. Dawn (06:30..07:30): cool-blue shadows + peach-gold low sun + subtle morning mist
	var f_dawn: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 7.0}, {"weather_id": "clear", "cloud_cover": 0.30})
	var dawn_sun_c: Color = (f_dawn["sun"] as Dictionary)["color"] as Color
	var dawn_amb_c: Color = (f_dawn["ambient"] as Dictionary)["color"] as Color
	var dawn_hor_c: Color = (f_dawn["sky"] as Dictionary)["horizon_color"] as Color
	var dawn_vf: float = float((f_dawn["fog"] as Dictionary)["volumetric_fog_density"])
	_check(dawn_sun_c.r > dawn_sun_c.b + 0.25, "Dawn sun is soft peach-gold (r > b + 0.25)", "r=%.3f b=%.3f" % [dawn_sun_c.r, dawn_sun_c.b])
	_check(dawn_amb_c.b > dawn_amb_c.r + 0.45, "Dawn shadows have crisp cool-blue fill", "r=%.3f b=%.3f" % [dawn_amb_c.r, dawn_amb_c.b])
	_check(dawn_hor_c.r > dawn_hor_c.b + 0.25, "Dawn horizon carries warm peach glow")

	# 2. Clear Noon (11:30..14:00): crisp architectural daylight + sky-blue shadow fill, never blown-out
	var f_noon: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 12.5}, {"weather_id": "clear", "cloud_cover": 0.38})
	var noon_sun: Dictionary = f_noon["sun"] as Dictionary
	var noon_amb: Dictionary = f_noon["ambient"] as Dictionary
	var noon_amb_c: Color = noon_amb["color"] as Color
	var noon_tm: Dictionary = f_noon["tonemap"] as Dictionary
	var noon_vf: float = float((f_noon["fog"] as Dictionary)["volumetric_fog_density"])
	_check(float(noon_sun["energy"]) >= 2.84 and float(noon_sun["energy"]) <= 3.15, "Clear noon sun_energy crisp & bounded", "got=%.3f" % float(noon_sun["energy"]))
	_check(noon_amb_c.b > noon_amb_c.r + 0.55, "Clear noon shadow fill is rich sky-blue (never grey)", "r=%.3f b=%.3f" % [noon_amb_c.r, noon_amb_c.b])
	_check(float(noon_tm["exposure"]) >= 0.95 and float(noon_tm["exposure"]) <= 1.02, "Clear noon exposure prevents blown-out white", "got=%.3f" % float(noon_tm["exposure"]))
	_check(dawn_vf > noon_vf, "Dawn carries subtle morning valley mist denser than crisp noon", "dawn=%.5f noon=%.5f" % [dawn_vf, noon_vf])

	# 3. Overcast (13:30 overcast): luminous cool silver-slate diffuse skylight (NEVER dark burnt brown!)
	var f_over: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 13.5}, {"weather_id": "overcast", "cloud_cover": 0.78})
	var over_amb: Dictionary = f_over["ambient"] as Dictionary
	var over_sky: Dictionary = f_over["sky"] as Dictionary
	var over_hor: Color = over_sky["horizon_color"] as Color
	var over_amb_c: Color = over_amb["color"] as Color
	var over_ratio: float = float((f_over["metrics"] as Dictionary)["sun_to_ambient_ratio"])
	_check(float(over_amb["energy"]) >= 0.62, "Overcast ambient_energy is luminous (>= 0.62, never dark crushed)", "got=%.3f" % float(over_amb["energy"]))
	_check(float(over_sky["energy_multiplier"]) >= 1.00, "Overcast sky_energy_multiplier is luminous (>= 1.00)", "got=%.3f" % float(over_sky["energy_multiplier"]))
	_check(over_hor.b > over_hor.r and _luma(over_hor) >= 0.70, "Overcast horizon is luminous cool silver-slate (never burnt brown)", "hor=%s luma=%.3f" % [str(over_hor), _luma(over_hor)])
	_check(over_amb_c.b > over_amb_c.r + 0.15, "Overcast ambient fill stays cool silver-slate", "amb=%s" % str(over_amb_c))
	_check(over_ratio < 2.5 and over_ratio > 1.0, "Overcast is diffuse-dominant with crisp soft modeling", "ratio=%.2f" % over_ratio)

	# 4. Golden Dusk (17:30..18:30): rich warm amber sun + cool violet-indigo shadow contrast + readable foreground
	for dusk_h: float in [17.5, 17.85, 18.25]:
		var f_dusk: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": dusk_h}, {"weather_id": "clear", "cloud_cover": 0.34})
		var d_sun: Dictionary = f_dusk["sun"] as Dictionary
		var d_amb: Dictionary = f_dusk["ambient"] as Dictionary
		var d_sky: Dictionary = f_dusk["sky"] as Dictionary
		var d_sun_c: Color = d_sun["color"] as Color
		var d_amb_c: Color = d_amb["color"] as Color
		var d_em: Dictionary = f_dusk["emissive"] as Dictionary
		_check(float(d_sun["energy"]) >= 1.65, "Dusk %.2fh sun_energy >= 1.65" % dusk_h, "got=%.3f" % float(d_sun["energy"]))
		_check(float(d_amb["energy"]) >= 0.30, "Dusk %.2fh ambient_energy >= 0.30" % dusk_h, "got=%.3f" % float(d_amb["energy"]))
		_check(float(d_sky["energy_multiplier"]) >= 0.72, "Dusk %.2fh sky_energy_multiplier >= 0.72" % dusk_h, "got=%.3f" % float(d_sky["energy_multiplier"]))
		_check(d_sun_c.r > d_sun_c.b + 0.40, "Dusk %.2fh sun is rich warm amber" % dusk_h, "col=%s" % str(d_sun_c))
		_check(d_amb_c.b > d_amb_c.r + 0.40, "Dusk %.2fh shadows have cool violet-indigo contrast" % dusk_h, "col=%s" % str(d_amb_c))
		_check(float(d_em.get("window_emissive_boost", 0.0)) >= 0.75, "Dusk %.2fh lifts warm window glow" % dusk_h)

	# 5. Rain / Storm: moody slate-blue sky, deepened wet specular contrast, readable silhouettes
	var f_rain: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": 14.5}, {"weather_id": "rain", "cloud_cover": 0.88, "wetness": 0.86, "rain_intensity": 0.82})
	var r_amb: Dictionary = f_rain["ambient"] as Dictionary
	var r_sky: Dictionary = f_rain["sky"] as Dictionary
	var r_hor: Color = r_sky["horizon_color"] as Color
	var r_surf: Dictionary = (f_rain["calibration"] as Dictionary)["surface_calibration"] as Dictionary
	_check(r_hor.b > r_hor.r and _luma(r_hor) >= 0.50, "Rain horizon stays readable moody slate-blue (no pitch-black crush)", "hor=%s luma=%.3f" % [str(r_hor), _luma(r_hor)])
	_check(float(r_amb["energy"]) >= 0.44, "Rain ambient keeps silhouettes readable (>= 0.44)", "got=%.3f" % float(r_amb["energy"]))
	_check(float(r_surf["wetness_bias"]) >= 0.80 and float(r_surf["material_specular_scale"]) >= 1.30, "Rain deepens wet specular contrast")
	_check(float((telem_by_cond["rain"] as Dictionary)["wetness_01"]) >= 0.80 and float((telem_by_cond["rain"] as Dictionary)["rain_intensity_01"]) >= 0.75, "SeedAtmosphereWeatherV2 syncs rain wetness & rain_intensity_01")

	# 6. Moonlit Night (22:00..03:00): distinct cool silver-indigo moonlight, readable silhouettes, genuinely nocturnal
	for night_h: float in [22.0, 23.5, 1.5, 3.0]:
		var f_night: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": night_h}, {"weather_id": "clear", "cloud_cover": 0.24})
		var n_sun: Dictionary = f_night["sun"] as Dictionary
		var n_amb: Dictionary = f_night["ambient"] as Dictionary
		var n_sky: Dictionary = f_night["sky"] as Dictionary
		var n_met: Dictionary = f_night["metrics"] as Dictionary
		var n_sun_c: Color = n_sun["color"] as Color
		var n_hor: Color = n_sky["horizon_color"] as Color
		_check(bool(n_met["is_night"]), "Night %.1fh marks is_night == true" % night_h)
		_check(float(n_sun["energy"]) >= 0.20 and float(n_sun["energy"]) <= 0.35, "Night %.1fh moonlight energy in [0.20, 0.35]" % night_h, "got=%.3f" % float(n_sun["energy"]))
		_check(float(n_amb["energy"]) >= 0.14 and float(n_amb["energy"]) <= 0.20, "Night %.1fh ambient energy in [0.14, 0.20]" % night_h, "got=%.3f" % float(n_amb["energy"]))
		_check(n_sun_c.b > n_sun_c.r + 0.30, "Night %.1fh moonlight is cool silver-indigo" % night_h, "col=%s" % str(n_sun_c))
		_check(n_hor.b >= 0.18 and n_hor.b <= 0.36, "Night %.1fh horizon outlines building silhouettes without daylight brightness" % night_h, "hor=%s" % str(n_hor))
		_check(float(n_met["lantern_lift_multiplier"]) >= 2.0, "Night %.1fh strongly lifts warm streetlamps/windows" % night_h)

	# Smooth hour-to-hour continuity check across the full 24h cycle (0.5h increments, clear sky)
	var prev_sun_e: float = -1.0
	var prev_amb_e: float = -1.0
	var prev_hor_luma: float = -1.0
	var max_day_sun_step: float = 0.0
	var max_day_amb_step: float = 0.0
	var max_day_hor_step: float = 0.0
	for step_i: int in range(48):
		var h: float = float(step_i) * 0.5
		var f: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {"time_of_day_h": h}, {"weather_id": "clear", "cloud_cover": 0.34})
		var se: float = float((f["sun"] as Dictionary)["energy"])
		var ae: float = float((f["ambient"] as Dictionary)["energy"])
		var exp_v: float = float((f["tonemap"] as Dictionary)["exposure"])
		var hl: float = _luma((f["sky"] as Dictionary)["horizon_color"] as Color)
		_check(is_finite(se) and is_finite(ae) and is_finite(exp_v) and se > 0.0 and ae > 0.0, "Hour %.1fh lighting values finite & positive" % h)
		if prev_sun_e >= 0.0 and h >= 7.5 and h <= 18.5:
			max_day_sun_step = maxf(max_day_sun_step, absf(se - prev_sun_e))
			max_day_amb_step = maxf(max_day_amb_step, absf(ae - prev_amb_e))
			max_day_hor_step = maxf(max_day_hor_step, absf(hl - prev_hor_luma))
		prev_sun_e = se
		prev_amb_e = ae
		prev_hor_luma = hl

	_check(max_day_sun_step <= 0.45, "Smooth daytime sun_energy continuity (07:00..18:30 max 30m step <= 0.45)", "max_step=%.3f" % max_day_sun_step)
	_check(max_day_amb_step <= 0.06, "Smooth daytime ambient_energy continuity (07:00..18:30 max 30m step <= 0.06)", "max_step=%.4f" % max_day_amb_step)
	_check(max_day_hor_step <= 0.14, "Smooth daytime sky horizon luminance continuity (max 30m step <= 0.14)", "max_step=%.4f" % max_day_hor_step)

	# Verify Ultra tier keeps SSIL on while High keeps SSIL off
	var high_p: Dictionary = SeedQualityProfile.get_profile("High")
	var ultra_p: Dictionary = SeedQualityProfile.get_profile("Ultra")
	_check(not bool(high_p["ssil_enabled"]) and bool(ultra_p["ssil_enabled"]), "SSIL=off on High / on on Ultra preserved")
	_check(int(high_p["fixture_shadow_lights_max"]) == 2, "High tier fixture shadow_cap == 2 preserved")

	weather.shutdown()
	SeedLightingFrame.clear_target_state(world_env, sun)
	world_env.environment = null
	root.remove_child(world)
	world.free()
	SeedLightingFrame.reset_diagnostics()


func _phase_c_zero_runtime_global_param_get() -> void:
	var script_files: Array[String] = []
	_collect_files_recursive("res://scripts", [".gd"], script_files)
	script_files.sort()
	var offenders: Array[String] = []
	for path: String in script_files:
		var lines: PackedStringArray = FileAccess.get_file_as_string(path).split("\n")
		for idx: int in range(lines.size()):
			var raw: String = lines[idx]
			var trimmed: String = raw.strip_edges()
			if trimmed.begins_with("#") or not trimmed.contains("global_shader_parameter_get("):
				continue
			var guarded: bool = trimmed.contains("Engine.is_editor_hint()")
			if not guarded:
				var call_indent: int = raw.length() - raw.lstrip("\t ").length()
				for back: int in range(idx - 1, maxi(-1, idx - 8), -1):
					var prev: String = lines[back]
					var prev_trim: String = prev.strip_edges()
					if prev_trim.is_empty() or prev_trim.begins_with("#"):
						continue
					var prev_indent: int = prev.length() - prev.lstrip("\t ").length()
					if prev_indent < call_indent:
						if prev_trim.begins_with("if ") and prev_trim.contains("Engine.is_editor_hint()"):
							guarded = true
						break
			if not guarded:
				offenders.append("%s:%d" % [path, idx + 1])
	_check(offenders.is_empty(), "ZERO unguarded runtime global_shader_parameter_get( calls across res://scripts/", "offenders=%s" % str(offenders))


func _run() -> void:
	_check(DisplayServer.get_name().to_lower() == "headless", "Running strictly headless", DisplayServer.get_name())
	await process_frame
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_before: int = root.get_child_count()

	_phase_a_voxel_atlas_pbr_contract()
	_phase_b_six_atmospheres_and_continuity()
	_phase_c_zero_runtime_global_param_get()

	await process_frame
	await process_frame
	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - orphans_before
	var root_delta: int = root.get_child_count() - root_before
	_check(orphan_delta == 0, "Zero orphan node leaks", "orphan_delta=%d" % orphan_delta)
	_check(root_delta == 0, "Zero SceneTree root child leaks", "root_delta=%d" % root_delta)

	if _failures.is_empty():
		print("PASS headless_alpha3_lighting_atmosphere_pbr checks=%d orphan_delta=%d" % [_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_alpha3_lighting_atmosphere_pbr passed=%d failed=%d orphan_delta=%d" % [_passed, _failures.size(), orphan_delta])
		quit(1)

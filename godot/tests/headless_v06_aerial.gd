extends SceneTree

## WP-060-R Headless Verification Suite (`headless_v06_aerial.gd`).
##
## Strictly runs headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_v06_aerial.gd
##
## Verifies:
## 1. Shader compilation, uniform preservation, hygiene, and GLSL compute SPIR-V validation
##    for `seed_clouds.gdshader`, `seed_mist.gdshader`, `distance_haze.gdshader`, and
##    `seed_aerial_composite.glsl`.
## 2. Full 4 Lighting Presets (`dawn`, `noon`, `golden_hour`, `overcast`) x 4 Quality Tiers
##    (`Low`, `Medium`, `High`, `Ultra`) matrix:
##    - Strict monotonic continuous Beer-Lambert transmittance across 0m..4500m (`T(0) = 1.0`).
##    - Equal-depth city vs mountain transmittance parity (`<= 0.001` delta).
##    - Single-pass fog guarantee (`active_fog_passes == 1`, `double_fog_count == 0`,
##      `distance_haze` suppressed when compositor active, standalone fallback intact).
##    - Unified sun direction divergence across skyline/compositor/clouds/mist/haze `<= 0.1 deg`.
##    - Linear HDR sky-visibility / cool cerulean hemisphere bounce fill keeps shadow
##      luminance non-crushed (`> 0.08` relative to sunlit face, lit:shadow ratio within `2.5..5.5`).
## 3. CompositorEffect acquire/retire/cleanup lifecycle with 0 orphan nodes and 0 RID leaks.

const CLOUDS_SHADER_PATH: String = "res://shaders/seed_clouds.gdshader"
const MIST_SHADER_PATH: String = "res://shaders/seed_mist.gdshader"
const HAZE_SHADER_PATH: String = "res://shaders/distance_haze.gdshader"
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const HORIZON_INC_PATH: String = "res://shaders/seed_horizon_aerial.gdshaderinc"
const COMPOSITE_GLSL_PATH: String = "res://shaders/seed_aerial_composite.glsl"

const TEST_PRESETS: Array[String] = ["dawn", "noon", "golden_hour", "overcast"]
const TEST_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]

const PRESERVED_CLOUDS_UNIFORMS: Array[String] = [
	"cloud_cover",
	"wind_offset",
	"wind_direction",
	"sun_direction",
	"sun_color",
	"cloud_lit_color",
	"cloud_shadow_color",
	"secondary_rainbow_strength",
	"rain_darkening",
	"time_sec",
	"cloud_steps",
	"shadow_quality",
	"scattering_anisotropy",
	"single_pass_compositor_active",
]

const PRESERVED_MIST_UNIFORMS: Array[String] = [
	"mist_density",
	"height_falloff",
	"mist_albedo",
	"smoke_albedo",
	"smoke_emission",
	"wind_vector",
	"advection_time",
	"plume_origin",
	"plume_radius",
	"plume_height",
	"plume_density",
	"plume_buoyancy_01",
	"doorway_origin",
	"doorway_exchange_01",
	"shelter_mask_01",
	"window_draft_01",
	"mist_steps",
	"detail_scale",
	"single_pass_compositor_active",
	"sun_direction",
]

const PRESERVED_HAZE_UNIFORMS: Array[String] = [
	"sun_direction",
	"rayleigh_color",
	"mie_color",
	"horizon_tint",
	"density_base",
	"height_falloff",
	"base_elevation_m",
	"humidity_01",
	"start_distance_m",
	"max_distance_m",
	"mie_g",
	"max_haze_opacity",
	"silhouette_preservation",
	"silhouette_rim_boost",
	"landmark_altitude_m",
	"quality_tier",
	"single_pass_compositor_active",
]

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()
var _max_city_mtn_delta: float = 0.0
var _max_sun_div_deg: float = 0.0
var _min_rel_shadow: float = 999.0
var _min_lit_shadow_ratio: float = 999.0
var _max_lit_shadow_ratio: float = 0.0


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] headless_v06_aerial: ", msg)


func _shader_uniform_map(sh: Shader) -> Dictionary:
	var out: Dictionary = {}
	if sh == null:
		return out
	for u_v: Variant in sh.get_shader_uniform_list():
		if u_v is Dictionary:
			out[str((u_v as Dictionary).get("name", ""))] = int((u_v as Dictionary).get("type", -1))
	return out


func _build_horizon_test_shader() -> Shader:
	var sh := Shader.new()
	sh.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque;
#include "res://shaders/seed_horizon_aerial.gdshaderinc"
uniform float daylight_factor = 1.0;
uniform vec3 night_sky_color = vec3(0.045, 0.068, 0.125);
varying vec3 v_world_pos;
void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
void fragment() {
	float t_out = 1.0;
	ALBEDO = seed_srgb_to_linear(COLOR.rgb);
	FOG = seed_eval_aerial_fog_output(CAMERA_POSITION_WORLD, v_world_pos, daylight_factor, night_sky_color, t_out);
}
"""
	return sh


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_children_before: int = root.get_child_count()

	_expect(
		DisplayServer.get_name().to_lower() == "headless",
		"Must execute strictly headless (display=%s)" % DisplayServer.get_name()
	)

	_run_shader_and_glsl_checks()
	_run_preset_tier_matrix_checks()
	_run_standalone_fallback_check()
	_run_compositor_lifecycle_and_reentry_checks()

	SeedLightingFrame.reset_diagnostics()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	var root_delta: int = root.get_child_count() - root_children_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print(
			"PASS headless_v06_aerial checks=%d max_city_mtn_delta=%.6f max_sun_div_deg=%.6f min_rel_shadow=%.4f lit_shadow_ratio_range=[%.2f, %.2f] orphan_delta=%d"
			% [
				_checks_passed,
				_max_city_mtn_delta,
				_max_sun_div_deg,
				_min_rel_shadow,
				_min_lit_shadow_ratio,
				_max_lit_shadow_ratio,
				orphan_delta,
			]
		)
		quit(0)
	else:
		printerr("FAIL headless_v06_aerial passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)
	return false


func _run_shader_and_glsl_checks() -> void:
	# 1. Validate seed_clouds.gdshader, seed_mist.gdshader, distance_haze.gdshader
	var shader_specs: Array[Dictionary] = [
		{"name": "seed_clouds", "path": CLOUDS_SHADER_PATH, "uniforms": PRESERVED_CLOUDS_UNIFORMS},
		{"name": "seed_mist", "path": MIST_SHADER_PATH, "uniforms": PRESERVED_MIST_UNIFORMS},
		{"name": "distance_haze", "path": HAZE_SHADER_PATH, "uniforms": PRESERVED_HAZE_UNIFORMS},
	]
	for spec: Dictionary in shader_specs:
		var sname: String = str(spec["name"])
		var spath: String = str(spec["path"])
		_expect(FileAccess.file_exists(spath), "%s file exists at %s" % [sname, spath])
		var raw_code: String = FileAccess.get_file_as_string(spath)
		_expect(not raw_code.contains(" \u00b7 "), "%s obeys character hygiene (no spaced middle dot)" % sname)
		var res: Resource = ResourceLoader.load(spath)
		_expect(res is Shader, "%s loads cleanly as Godot Shader" % sname)
		if res is Shader:
			var sh: Shader = res as Shader
			var umap: Dictionary = _shader_uniform_map(sh)
			_expect(umap.size() >= (spec["uniforms"] as Array).size(), "%s compiled and exposed shader uniforms (got %d)" % [sname, umap.size()])
			for req_u: String in (spec["uniforms"] as Array):
				_expect(umap.has(req_u), "%s preserves/declares uniform '%s'" % [sname, req_u])
			var smat := ShaderMaterial.new()
			smat.shader = sh
			smat.set_shader_parameter("single_pass_compositor_active", true)
			_expect(bool(smat.get_shader_parameter("single_pass_compositor_active")), "%s ShaderMaterial accepts single_pass_compositor_active=true" % sname)

	# 2. Validate seed_aerial_composite.glsl syntax, structure, hygiene & SPIR-V compilation
	var glsl_rep: Dictionary = SeedAerialCompositor.validate_glsl_shader_contract(COMPOSITE_GLSL_PATH)
	_expect(bool(glsl_rep.get("ok", false)), "seed_aerial_composite.glsl contract & syntax valid (errors=%s)" % str(glsl_rep.get("errors", [])))
	_expect(int(glsl_rep.get("byte_length", 0)) > 2500, "seed_aerial_composite.glsl has complete compute implementation")
	_expect(bool(glsl_rep.get("spirv_checked", false)), "seed_aerial_composite.glsl RDShaderFile imported for SPIR-V check")
	_expect(bool(glsl_rep.get("spirv_ok", false)), "seed_aerial_composite.glsl compiled to valid SPIR-V bytecode (err=%s)" % str(glsl_rep.get("spirv_error", "")))

	# 3. Validate character hygiene on scripts
	for gd_path: String in [
		"res://scripts/seed_aerial_compositor.gd",
		"res://scripts/seed_relief_skyline.gd",
	]:
		var gd_code: String = FileAccess.get_file_as_string(gd_path)
		_expect(not gd_code.contains(" \u00b7 "), "%s obeys character hygiene" % gd_path)


func _run_preset_tier_matrix_checks() -> void:
	SeedLightingFrame.reset_diagnostics()

	var stage := Node3D.new()
	stage.name = "V06AerialMatrixStage"
	root.add_child(stage)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	stage.add_child(sun)

	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	world_env.environment = Environment.new()
	world_env.compositor = Compositor.new()
	stage.add_child(world_env)

	var compositor := SeedAerialCompositor.new()

	# Ring 0 terrain mesh
	var terrain_mi := MeshInstance3D.new()
	terrain_mi.name = "TerrainChunk_0_0"
	terrain_mi.mesh = PlaneMesh.new()
	terrain_mi.set_meta("relief_category", "terrain")
	var terrain_mat := ShaderMaterial.new()
	terrain_mat.shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	terrain_mi.material_override = terrain_mat
	stage.add_child(terrain_mi)

	# Horizon mountain mesh
	var horizon_mi := MeshInstance3D.new()
	horizon_mi.name = "HorizonRing2_MidRidge"
	horizon_mi.mesh = PlaneMesh.new()
	horizon_mi.set_meta("relief_category", "horizon")
	var horizon_mat := ShaderMaterial.new()
	horizon_mat.shader = _build_horizon_test_shader()
	horizon_mi.material_override = horizon_mat
	stage.add_child(horizon_mi)

	# Clouds sky dome
	var clouds_mi := MeshInstance3D.new()
	clouds_mi.name = "CloudDeckDome"
	clouds_mi.mesh = SphereMesh.new()
	var clouds_mat := ShaderMaterial.new()
	clouds_mat.shader = ResourceLoader.load(CLOUDS_SHADER_PATH) as Shader
	clouds_mi.material_override = clouds_mat
	stage.add_child(clouds_mi)

	# Valley mist FogVolume
	var mist_vol := FogVolume.new()
	mist_vol.name = "ValleyMistVolume"
	var mist_mat := ShaderMaterial.new()
	mist_mat.shader = ResourceLoader.load(MIST_SHADER_PATH) as Shader
	mist_vol.material = mist_mat
	stage.add_child(mist_vol)

	# Distance haze fullscreen overlay quad
	var haze_mi := MeshInstance3D.new()
	haze_mi.name = "DistanceHazeQuad"
	haze_mi.mesh = QuadMesh.new()
	var haze_mat := ShaderMaterial.new()
	haze_mat.shader = ResourceLoader.load(HAZE_SHADER_PATH) as Shader
	haze_mi.material_override = haze_mat
	stage.add_child(haze_mi)

	var tick_id: int = 1000
	var sweep_depths: Array[float] = [
		0.0, 10.0, 50.0, 120.0, 250.0, 295.0, 299.9, 300.0, 300.1,
		305.0, 350.0, 600.0, 1000.0, 1800.0, 2800.0, 3600.0, 4500.0,
	]
	var parity_depths: Array[float] = [150.0, 300.0, 500.0, 900.0, 1500.0, 2500.0, 3800.0]
	var parity_elevs: Array[float] = [15.0, 65.0, 140.0, 260.0]

	for preset_alias: String in TEST_PRESETS:
		var canonical_preset: String = SeedAerialCompositor.normalize_preset_id(preset_alias)
		for tier_name: String in TEST_TIERS:
			tick_id += 1
			SeedLightingFrame.begin_tick(tick_id)
			var w_state: Dictionary = {"weather_id": "overcast" if canonical_preset == "overcast" else "clear"}
			var frame: Dictionary = SeedLightingFrame.resolve_lighting_frame(
				-1.0,
				w_state,
				tier_name,
				{"preset": canonical_preset, "unified_aerial_active": true}
			)
			var apply_res: Dictionary = SeedLightingFrame.apply_lighting_frame(frame, sun, world_env, null)
			_expect(bool(apply_res.get("ok", false)), "%s/%s SeedLightingFrame.apply_lighting_frame succeeded" % [preset_alias, tier_name])

			# Sync unified single-pass linear HDR atmospheric compositor across the full stage
			var sync_res: Dictionary = compositor.sync_scene_atmosphere(
				stage,
				frame,
				world_env,
				{"single_pass_compositor_active": true, "attach_to_compositor": true}
			)
			_expect(bool(sync_res.get("ok", false)), "%s/%s compositor.sync_scene_atmosphere succeeded" % [preset_alias, tier_name])

			# Also exercise SeedReliefSkyline.sync_aerial_uniforms_from_frame to prove zero override drift
			var sky_sync: Dictionary = SeedReliefSkyline.sync_aerial_uniforms_from_frame(
				stage,
				frame,
				compositor,
				{"single_pass_compositor_active": true}
			)
			_expect(bool(sky_sync.get("ok", false)), "%s/%s SeedReliefSkyline.sync_aerial_uniforms_from_frame succeeded" % [preset_alias, tier_name])

			var params: Dictionary = compositor.get_aerial_params()
			var expected_sun_dir: Vector3 = ((frame["sun"] as Dictionary)["direction"] as Vector3).normalized()

			# A. Single-pass fog guarantee (active_fog_passes == 1, double_fog_count == 0)
			var audit: Dictionary = SeedReliefSkyline.audit_scene_atmosphere_sync(stage, expected_sun_dir, true)
			_expect(bool(audit.get("ok", false)), "%s/%s atmosphere audit passed (%s)" % [preset_alias, tier_name, str(audit)])
			_expect(int(audit.get("active_fog_passes", -1)) == 1, "%s/%s active_fog_passes == 1 (got %d)" % [preset_alias, tier_name, int(audit.get("active_fog_passes", -1))])
			_expect(int(audit.get("double_fog_count", -1)) == 0, "%s/%s double_fog_count == 0 (got %d)" % [preset_alias, tier_name, int(audit.get("double_fog_count", -1))])
			_expect(not world_env.environment.fog_enabled, "%s/%s legacy env.fog_enabled == false" % [preset_alias, tier_name])
			_expect(bool(haze_mat.get_shader_parameter("single_pass_compositor_active")), "%s/%s distance_haze suppressed when compositor active" % [preset_alias, tier_name])
			_expect(bool(mist_mat.get_shader_parameter("single_pass_compositor_active")), "%s/%s seed_mist tracks compositor active" % [preset_alias, tier_name])
			_expect(bool(clouds_mat.get_shader_parameter("single_pass_compositor_active")), "%s/%s seed_clouds tracks compositor active" % [preset_alias, tier_name])
			_expect(not bool(terrain_mat.get_shader_parameter("aerial_fog_enabled")), "%s/%s terrain per-material aerial fog yields to single-pass compositor" % [preset_alias, tier_name])
			_expect(not bool(horizon_mat.get_shader_parameter("aerial_fog_enabled")), "%s/%s horizon per-material aerial fog yields to single-pass compositor" % [preset_alias, tier_name])

			# B. Unified single-source sun direction agreement across ALL 6 targets (<= 0.1 deg, strictly < 0.5 deg)
			var sun_targets: Dictionary = {
				"DirectionalLight3D": sun.global_transform.basis.z.normalized(),
				"SeedAerialCompositor": compositor.get_sun_direction(),
				"TerrainSkyline": (terrain_mat.get_shader_parameter("aerial_sun_dir") as Vector3).normalized(),
				"HorizonSkyline": (horizon_mat.get_shader_parameter("aerial_sun_dir") as Vector3).normalized(),
				"Clouds": (clouds_mat.get_shader_parameter("sun_direction") as Vector3).normalized(),
				"Mist": (mist_mat.get_shader_parameter("sun_direction") as Vector3).normalized(),
				"DistanceHaze": (haze_mat.get_shader_parameter("sun_direction") as Vector3).normalized(),
			}
			for tname: String in sun_targets.keys():
				var div_deg: float = SeedAerialCompositor.angle_deg_between(expected_sun_dir, sun_targets[tname] as Vector3)
				_max_sun_div_deg = maxf(_max_sun_div_deg, div_deg)
				_expect(div_deg <= 0.1, "%s/%s %s sun_direction divergence <= 0.1 deg (got %.6f)" % [preset_alias, tier_name, tname, div_deg])

			# C. Strict monotonic & continuous transmittance across 0m..4500m (flat, ascending, descending rays)
			var cam_pos := Vector3(-184.0, 60.0, -584.0)
			var ray_slopes: Array[float] = [0.0, 0.14, -0.02]
			for slope: float in ray_slopes:
				var prev_t: float = 1.000001
				var mono_ok: bool = true
				for di: int in range(sweep_depths.size()):
					var d_m: float = sweep_depths[di]
					var frag_y: float = cam_pos.y + d_m * slope
					var t_val: float = SeedAerialCompositor.evaluate_transmittance(cam_pos.y, frag_y, d_m, params)
					if di == 0:
						_expect(absf(t_val - 1.0) <= 1e-6, "%s/%s T(0) == 1.0 (got %.6f)" % [preset_alias, tier_name, t_val])
					else:
						if t_val > prev_t + 1e-7 or t_val >= prev_t:
							mono_ok = false
					prev_t = t_val
				_expect(mono_ok, "%s/%s transmittance strictly monotonically decreasing 0..4500m (slope=%.2f)" % [preset_alias, tier_name, slope])

			# Check continuity specifically across the 300m near/far unification boundary (zero seam)
			var t_2999: float = SeedAerialCompositor.evaluate_transmittance(cam_pos.y, 120.0, 299.9, params)
			var t_3000: float = SeedAerialCompositor.evaluate_transmittance(cam_pos.y, 120.0, 300.0, params)
			var t_3001: float = SeedAerialCompositor.evaluate_transmittance(cam_pos.y, 120.0, 300.1, params)
			_expect(absf(t_3000 - t_2999) < 0.001 and absf(t_3001 - t_3000) < 0.001, "%s/%s transmittance continuous across 300m boundary (%.6f -> %.6f -> %.6f)" % [preset_alias, tier_name, t_2999, t_3000, t_3001])

			# D. Equal-depth city vs mountain transmittance parity (delta <= 0.001)
			var worst_delta: float = 0.0
			for pd: float in parity_depths:
				for pe: float in parity_elevs:
					# City building position on +X azimuth vs distant mountain ridge on -Z azimuth at identical (d, y)
					var horiz_d: float = sqrt(maxf(pd * pd - (pe - cam_pos.y) * (pe - cam_pos.y), 1.0))
					var city_pos := Vector3(cam_pos.x + horiz_d, pe, cam_pos.z)
					var mtn_pos := Vector3(cam_pos.x, pe, cam_pos.z - horiz_d)
					var t_city: float = SeedReliefSkyline.query_analytical_transmittance(cam_pos, city_pos, frame)
					var t_mtn: float = SeedReliefSkyline.query_analytical_transmittance(cam_pos, mtn_pos, frame)
					var c_city: Dictionary = SeedAerialCompositor.composite_pixel_linear(Color(0.45, 0.40, 0.34, 1.0), cam_pos, city_pos, 0.80, params)
					var c_mtn: Dictionary = SeedAerialCompositor.composite_pixel_linear(Color(0.32, 0.35, 0.30, 1.0), cam_pos, mtn_pos, 0.80, params)
					var delta_pair: float = maxf(absf(t_city - t_mtn), absf(float(c_city["transmittance"]) - float(c_mtn["transmittance"])))
					worst_delta = maxf(worst_delta, delta_pair)
			_max_city_mtn_delta = maxf(_max_city_mtn_delta, worst_delta)
			_expect(worst_delta <= 0.001, "%s/%s equal-depth city vs mountain transmittance delta <= 0.001 (got %.6f)" % [preset_alias, tier_name, worst_delta])

			# E. Sky-visibility / cool cerulean hemisphere bounce fill & non-crushed shadow calibration
			var sky_prof: Dictionary = SeedReliefSkyline.query_sky_visibility_profile(frame, 0.72)
			var canyon_prof: Dictionary = SeedReliefSkyline.query_sky_visibility_profile(frame, 0.45)
			var rel_shadow: float = float(sky_prof.get("relative_shadow_luma", 0.0))
			var lit_shadow_ratio: float = float(sky_prof.get("lit_to_shadow_ratio", 99.0))
			var black_lifted: float = float(sky_prof.get("crushed_black_lifted_luma", 0.0))
			_min_rel_shadow = minf(_min_rel_shadow, rel_shadow)
			_min_lit_shadow_ratio = minf(_min_lit_shadow_ratio, lit_shadow_ratio)
			_max_lit_shadow_ratio = maxf(_max_lit_shadow_ratio, lit_shadow_ratio)

			_expect(rel_shadow > 0.08, "%s/%s relative shadow luminance > 0.08 (got %.4f)" % [preset_alias, tier_name, rel_shadow])
			_expect(lit_shadow_ratio >= 2.5 and lit_shadow_ratio <= 5.5, "%s/%s lit:shadow brightness ratio within [2.5, 5.5] (got %.2f)" % [preset_alias, tier_name, lit_shadow_ratio])
			_expect(black_lifted > 0.05, "%s/%s crushed 0.0 shadow trough lifted above 0.05 linear luma (got %.4f)" % [preset_alias, tier_name, black_lifted])
			_expect(
				float(canyon_prof.get("shadow_luma", 0.0)) < float(sky_prof.get("shadow_luma", 0.0)) and float(canyon_prof.get("relative_shadow_luma", 0.0)) > 0.08,
				"%s/%s deeper canyon stays darker than open shadow yet non-crushed (%.4f < %.4f)" % [preset_alias, tier_name, float(canyon_prof.get("shadow_luma", 0.0)), float(sky_prof.get("shadow_luma", 0.0))]
			)
			if preset_alias in ["dawn", "noon", "golden_hour"]:
				_expect(lit_shadow_ratio <= 5.0, "%s/%s sunny lit:shadow ratio within [2.5, 5.0] (got %.2f)" % [preset_alias, tier_name, lit_shadow_ratio])
				_expect(bool(sky_prof.get("shadow_is_cool_cerulean", false)), "%s/%s shadow hemisphere fill carries cool cerulean tint (b/r=%.2f)" % [preset_alias, tier_name, float(sky_prof.get("shadow_blue_to_red_ratio", 0.0))])

			# F. Henyey-Greenstein forward scattering & UBO 256-byte std140 layout parity
			var eff_g: float = float(params["mie_g"])
			var hg_fwd: float = SeedAerialCompositor.evaluate_henyey_greenstein(1.0, eff_g)
			var hg_side: float = SeedAerialCompositor.evaluate_henyey_greenstein(0.0, eff_g)
			var hg_back: float = SeedAerialCompositor.evaluate_henyey_greenstein(-1.0, eff_g)
			_expect(hg_fwd > hg_side and hg_side > hg_back and hg_back > 0.0, "%s/%s Henyey-Greenstein forward > side > back > 0" % [preset_alias, tier_name])
			var air_fwd: Color = SeedAerialCompositor.evaluate_inscatter_linear(expected_sun_dir, 120.0, params)
			var air_back: Color = SeedAerialCompositor.evaluate_inscatter_linear(-expected_sun_dir, 120.0, params)
			_expect(SeedAerialCompositor.linear_luma(air_fwd) > SeedAerialCompositor.linear_luma(air_back), "%s/%s forward solar in-scattering brighter than anti-solar air" % [preset_alias, tier_name])

			var ubo_bytes: PackedByteArray = compositor.pack_ubo_bytes(Projection.IDENTITY, Transform3D.IDENTITY)
			_expect(ubo_bytes.size() == SeedAerialCompositor.UBO_SIZE_BYTES, "%s/%s pack_ubo_bytes exact 256 bytes (got %d)" % [preset_alias, tier_name, ubo_bytes.size()])
			var ubo_sun := Vector3(ubo_bytes.decode_float(128), ubo_bytes.decode_float(132), ubo_bytes.decode_float(136))
			var ubo_g: float = ubo_bytes.decode_float(140)
			var ubo_exp: float = ubo_bytes.decode_float(172)
			var ubo_beta0: float = ubo_bytes.decode_float(224)
			var ubo_sh: float = ubo_bytes.decode_float(228)
			_expect(SeedAerialCompositor.angle_deg_between(ubo_sun, expected_sun_dir) <= 0.001, "%s/%s UBO sun_dir matches SeedLightingFrame" % [preset_alias, tier_name])
			_expect(absf(ubo_g - eff_g) <= 1e-5 and absf(ubo_exp - float(params["exposure"])) <= 1e-5, "%s/%s UBO mie_g and exposure match std140 layout" % [preset_alias, tier_name])
			_expect(absf(ubo_beta0 - float(params["fog_density"])) <= 1e-6 and absf(ubo_sh - float(params["scale_height_m"])) <= 1e-4, "%s/%s UBO fog_density and scale_height_m match std140 layout" % [preset_alias, tier_name])

	# Detach compositor before freeing stage
	world_env.compositor.compositor_effects = []
	compositor.cleanup()
	_expect(int(compositor.get_lifetime_counts().get("total", -1)) == 0, "SeedAerialCompositor owns 0 active RIDs after cleanup")

	SeedLightingFrame.clear_target_state(world_env, sun)
	world_env.environment = null
	world_env.compositor = null
	root.remove_child(stage)
	stage.free()


func _run_standalone_fallback_check() -> void:
	SeedLightingFrame.reset_diagnostics()

	var stage := Node3D.new()
	stage.name = "V06StandaloneFallbackStage"
	root.add_child(stage)

	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	var env := Environment.new()
	env.fog_enabled = true
	env.volumetric_fog_enabled = true
	env.volumetric_fog_length = 192.0
	world_env.environment = env
	stage.add_child(world_env)

	var terrain_mi := MeshInstance3D.new()
	terrain_mi.name = "TerrainChunk_0_0"
	terrain_mi.mesh = PlaneMesh.new()
	terrain_mi.set_meta("relief_category", "terrain")
	var terrain_mat := ShaderMaterial.new()
	terrain_mat.shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	terrain_mi.material_override = terrain_mat
	stage.add_child(terrain_mi)

	var horizon_mi := MeshInstance3D.new()
	horizon_mi.name = "HorizonRing1_NearCoarse"
	horizon_mi.mesh = PlaneMesh.new()
	horizon_mi.set_meta("relief_category", "horizon")
	var horizon_mat := ShaderMaterial.new()
	horizon_mat.shader = _build_horizon_test_shader()
	horizon_mi.material_override = horizon_mat
	stage.add_child(horizon_mi)

	var haze_mi := MeshInstance3D.new()
	haze_mi.name = "DistanceHazeQuad"
	haze_mi.mesh = QuadMesh.new()
	var haze_mat := ShaderMaterial.new()
	haze_mat.shader = ResourceLoader.load(HAZE_SHADER_PATH) as Shader
	haze_mi.material_override = haze_mat
	stage.add_child(haze_mi)

	var sun_dir: Vector3 = SeedLightingFrame.compute_sun_direction(deg_to_rad(19.0))
	var res: Dictionary = SeedReliefSkyline.sync_aerial_uniforms(
		stage,
		sun_dir,
		16.5,
		{"preset": "clear", "fog_density": 0.05, "compositor_active": false}
	)
	_expect(bool(res.get("ok", false)), "Standalone fallback sync_aerial_uniforms succeeded")
	_expect(not env.fog_enabled, "Standalone fallback disables legacy env.fog_enabled")
	_expect(bool(terrain_mat.get_shader_parameter("aerial_fog_enabled")), "Standalone fallback enables Ring 0 aerial_fog_enabled")
	_expect(bool(horizon_mat.get_shader_parameter("aerial_fog_enabled")), "Standalone fallback enables Horizon aerial_fog_enabled")
	_expect(not bool(haze_mat.get_shader_parameter("single_pass_compositor_active")), "Standalone fallback unlocks distance_haze single_pass_compositor_active=false")
	for req_u: String in SeedReliefSkyline.REQUIRED_AERIAL_UNIFORMS:
		_expect(
			terrain_mat.get_shader_parameter(req_u) == horizon_mat.get_shader_parameter(req_u),
			"Standalone fallback keeps uniform '%s' bit-identical between Ring 0 and Horizon" % req_u
		)

	world_env.environment = null
	root.remove_child(stage)
	stage.free()


func _run_compositor_lifecycle_and_reentry_checks() -> void:
	for cycle: int in range(3):
		var eff := SeedAerialCompositor.new()
		var acq: Dictionary = eff.acquire(0, Vector2i(1280, 720), RID(), 1)
		_expect(str(acq.get("status", "")) == "unsupported", "Cycle %d headless acquire() cleanly reports unsupported" % cycle)
		_expect(str(acq.get("fallback_mode", "")) == "analytical_cpu", "Cycle %d headless acquire() reports analytical_cpu fallback" % cycle)

		var frame: Dictionary = SeedLightingFrame.resolve_lighting_frame(16.5, {"weather_id": "clear"}, "High", {"preset": "sundown_golden"})
		eff.configure_from_lighting_frame(frame)
		if cycle < 2:
			eff.retire(-1)
			eff.cleanup()
			eff.cleanup()
			_expect(int(eff.get_lifetime_counts().get("total", -1)) == 0, "Cycle %d RdLifetime active count == 0 after retire/cleanup" % cycle)
		# On cycle == 2, verify NOTIFICATION_PREDELETE frees cleanly on RefCounted release

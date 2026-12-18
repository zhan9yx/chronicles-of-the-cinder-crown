extends SceneTree

## Live RenderingDevice verification harness for Seat 210A (M2 Wave 210).
## Supports `-- --case 210a`.
## Compiles and dispatches all 3 SSFR compute shaders:
## - res://shaders/fluid_depth_splat.glsl
## - res://shaders/fluid_bilateral_blur.glsl
## - res://shaders/fluid_composite.glsl
## Verifies:
## 1. Empty fluid domain (0 particles / 0 depth) -> composite output == exact scene color (zero fake curtain).
## 2. Foreground occluder depth rejection -> zero foreground leak in splat and composite refraction.
## 3. Monotonic Beer-Lambert absorption with increasing fluid thickness (GPU readback + analytical check).
## 4. Quality-tier UBO/PC packing (16B alignment), simulation independence, camera cross-surface
##    medium hysteresis deadband, and immediate ghost-free reset on camera cut.
## 5. Zero RID leaks via RdLifetime, clean quit(0).

const WIDTH: int = 32
const HEIGHT: int = 32
const PARTICLE_STRIDE_BYTES: int = 112
const FLAG_EXTENDED_BUFFERS: int = 1 << 1

const SHADER_PATHS: Dictionary = {
	"splat": "res://shaders/fluid_depth_splat.glsl",
	"blur": "res://shaders/fluid_bilateral_blur.glsl",
	"composite": "res://shaders/fluid_composite.glsl",
}

var _has_started: bool = false
var _case_name: String = "210a"


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_210a()
	quit(0 if ok else 1)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "210a"


func _make_uniform(u_type: RenderingDevice.UniformType, binding: int, ids: Array) -> RDUniform:
	var u := RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	for item: Variant in ids:
		u.add_id(item as RID)
	return u


func _compile_shader(rd: RenderingDevice, lifetime: RdLifetime, gen: int, path: String) -> RID:
	var res: Resource = load(path)
	if res == null or not (res is RDShaderFile):
		printerr("FAIL live_210a load_shader_failed path=" + path)
		return RID()
	var spirv: RDShaderSPIRV = (res as RDShaderFile).get_spirv()
	if spirv == null or not spirv.compile_error_compute.is_empty():
		var err_msg: String = spirv.compile_error_compute if spirv != null else "null_spirv"
		printerr("FAIL live_210a compile_shader_failed path=" + path + " error=" + err_msg)
		return RID()
	var shader_rid: RID = rd.shader_create_from_spirv(spirv)
	if not shader_rid.is_valid():
		printerr("FAIL live_210a shader_create_from_spirv_failed path=" + path)
		return RID()
	lifetime.track_rid(RdLifetime.CATEGORY_SHADER, shader_rid, gen)
	return shader_rid


func _pack_r32f_constant(val: float) -> PackedByteArray:
	var data := PackedFloat32Array()
	data.resize(WIDTH * HEIGHT)
	data.fill(val)
	return data.to_byte_array()


func _pack_rgba32f_constant(col: Color) -> PackedByteArray:
	var data := PackedFloat32Array()
	data.resize(WIDTH * HEIGHT * 4)
	for i: int in range(WIDTH * HEIGHT):
		var o: int = i * 4
		data[o + 0] = col.r
		data[o + 1] = col.g
		data[o + 2] = col.b
		data[o + 3] = col.a
	return data.to_byte_array()


func _pack_rg16f_constant(r_val: float, g_val: float) -> PackedByteArray:
	var data := PackedByteArray()
	data.resize(WIDTH * HEIGHT * 4)
	for i: int in range(WIDTH * HEIGHT):
		var o: int = i * 4
		data.encode_half(o + 0, r_val)
		data.encode_half(o + 2, g_val)
	return data


func _read_rgba16f_pixel(bytes: PackedByteArray, px: int, py: int) -> Color:
	var o: int = (py * WIDTH + px) * 8
	return Color(
		bytes.decode_half(o + 0),
		bytes.decode_half(o + 2),
		bytes.decode_half(o + 4),
		bytes.decode_half(o + 6)
	)


func _encode_particle_112b(
	buf: PackedByteArray,
	idx: int,
	pos: Vector3,
	mass_kg: float,
	vel: Vector3,
	foam: float
) -> void:
	var off: int = idx * PARTICLE_STRIDE_BYTES
	buf.encode_float(off + 0, pos.x)
	buf.encode_float(off + 4, pos.y)
	buf.encode_float(off + 8, pos.z)
	buf.encode_float(off + 12, mass_kg)
	buf.encode_float(off + 16, vel.x)
	buf.encode_float(off + 20, vel.y)
	buf.encode_float(off + 24, vel.z)
	buf.encode_float(off + 28, foam)
	# c1.w = J = 1.0
	buf.encode_float(off + 60, 1.0)
	# thermo.x = 1000.0 kg/m^3
	buf.encode_float(off + 80, 1000.0)
	# ids_and_flags.y = PFLAG_ACTIVE (1)
	buf.encode_u32(off + 100, 1)


func _project_revz(proj: Projection, linear_dist: float) -> float:
	var clip: Vector4 = proj * Vector4(0.0, 0.0, -linear_dist, 1.0)
	return clampf(clip.z / clip.w, 0.0, 1.0)


func _verify_water_optics_controller(optics: WaterOptics, telemetry: Dictionary) -> bool:
	# 1. Verify quality tiers & 16B UBO/PC alignment
	var expected_radii: Dictionary = {
		"off": 0,
		"low": 2,
		"medium": 4,
		"high": 6,
		"ultra": 8,
	}
	var sim_water_mass_kg: float = 1250.0
	for tier_name: String in expected_radii.keys():
		var preset: Dictionary = optics.set_quality_tier(tier_name)
		if int(preset.get("filter_radius", -1)) != int(expected_radii[tier_name]):
			printerr("FAIL live_210a tier_radius_mismatch tier=" + tier_name)
			return false
		var blur_pc: PackedByteArray = optics.pack_blur_push_constants(1, 0, WIDTH, HEIGHT)
		if blur_pc.size() != WaterOptics.BLUR_PC_BYTES or (blur_pc.size() % 16) != 0:
			printerr("FAIL live_210a blur_pc_alignment_error")
			return false
		if int(round(blur_pc.decode_float(16))) != int(expected_radii[tier_name]):
			printerr("FAIL live_210a blur_pc_radius_mismatch tier=" + tier_name)
			return false

	# Verify optics_enabled = false does not mutate simulation mass or physics
	optics.set_optics_enabled(false)
	if optics.is_optics_enabled() or optics.get_physics_mutation_count() != 0 or sim_water_mass_kg != 1250.0:
		printerr("FAIL live_210a optics_toggle_physics_mutation")
		return false

	optics.set_quality_tier(WaterOptics.TIER_MEDIUM)
	var proj: Projection = WaterOptics.make_reverse_z_perspective(60.0, 1.0, 0.1, 100.0)
	var ubo_bytes: PackedByteArray = optics.pack_camera_ubo(Transform3D.IDENTITY, proj)
	var splat_pc: PackedByteArray = optics.pack_splat_push_constants(1, WIDTH, HEIGHT, 0, 0.1)
	var comp_pc: PackedByteArray = optics.pack_composite_push_constants(WIDTH, HEIGHT, 0.5, false)
	if (
		ubo_bytes.size() != WaterOptics.CAMERA_UBO_BYTES or (ubo_bytes.size() % 16) != 0 or
		splat_pc.size() != WaterOptics.SPLAT_PC_BYTES or (splat_pc.size() % 16) != 0 or
		comp_pc.size() != WaterOptics.COMPOSITE_PC_BYTES or (comp_pc.size() % 16) != 0
	):
		printerr("FAIL live_210a ubo_or_pc_alignment_error")
		return false

	# 2. Verify camera cross-surface medium hysteresis + ghost-free camera-cut reset
	optics.set_hysteresis_deadband(0.05, 0.05, 10.0)
	var st0: Dictionary = optics.update_camera_medium(Vector3(0.0, 2.0, 0.0), 1.0, true, false, 0.016)
	if bool(st0["submerged"]) or float(st0["camera_submerged_blend"]) != 0.0:
		printerr("FAIL live_210a camera_above_surface_should_be_air")
		return false

	# Small dip within deadband (-0.02 m) must NOT flip to submerged
	var st1: Dictionary = optics.update_camera_medium(Vector3(0.0, 0.98, 0.0), 1.0, true, false, 0.016)
	if bool(st1["submerged"]):
		printerr("FAIL live_210a camera_hysteresis_deadband_violated_enter")
		return false

	# Deep dip below -0.05 m enters submerged smoothly
	var st2: Dictionary = optics.update_camera_medium(Vector3(0.0, 0.85, 0.0), 1.0, true, false, 0.05)
	if not bool(st2["submerged"]) or float(st2["camera_submerged_blend"]) <= 0.0:
		printerr("FAIL live_210a camera_failed_to_enter_submerged")
		return false

	# Small bob above surface within exit deadband (+0.02 m) stays submerged
	var st3: Dictionary = optics.update_camera_medium(Vector3(0.0, 1.02, 0.0), 1.0, true, false, 0.016)
	if not bool(st3["submerged"]):
		printerr("FAIL live_210a camera_hysteresis_deadband_violated_exit")
		return false

	# Camera cut to dry air -> immediate ghost-free reset to 0.0
	var st_cut: Dictionary = optics.update_camera_medium(Vector3(10.0, 5.0, 0.0), 1.0, false, true, 0.016)
	if (
		bool(st_cut["submerged"]) or
		float(st_cut["camera_submerged_blend"]) != 0.0 or
		not bool(st_cut["history_reset"]) or
		int(st_cut["history_reset_count"]) < 1
	):
		printerr("FAIL live_210a camera_cut_ghost_reset_failed")
		return false

	# 3. Verify analytical Fresnel (F0=0.02) and monotonic Beer-Lambert helper
	var f_normal: float = WaterOptics.compute_schlick_fresnel(1.0)
	var f_grazing: float = WaterOptics.compute_schlick_fresnel(0.0)
	if absf(f_normal - 0.02) > 1e-5 or absf(f_grazing - 1.0) > 1e-5:
		printerr("FAIL live_210a fresnel_bounds_invalid")
		return false

	var mono_ok: bool = WaterOptics.validate_beer_lambert_monotonic(
		PackedFloat32Array([0.05, 0.25, 0.75, 2.0]),
		WaterOptics.DEFAULT_ABSORPTION
	)
	if not mono_ok:
		printerr("FAIL live_210a analytical_beer_lambert_not_monotonic")
		return false

	telemetry["ubo_bytes"] = ubo_bytes.size()
	telemetry["hysteresis_verified"] = true
	telemetry["camera_cut_reset_count"] = int(st_cut["history_reset_count"])
	telemetry["physics_mutation_count"] = optics.get_physics_mutation_count()
	return true


func _run_live_210a() -> bool:
	var telemetry: Dictionary = {
		"case": _case_name,
		"width": WIDTH,
		"height": HEIGHT,
	}

	var optics := WaterOptics.new()
	if not _verify_water_optics_controller(optics, telemetry):
		return false

	var rd: RenderingDevice = RenderingServer.create_local_rendering_device()
	if rd == null:
		printerr("FAIL live_210a create_local_rendering_device_returned_null")
		return false

	var lifetime := RdLifetime.new()
	var gen: int = lifetime.acquire_epoch()
	var ok: bool = _execute_gpu_checks(rd, lifetime, gen, optics, telemetry)

	var retire_rep: Dictionary = lifetime.retire_all(rd)
	var final_counts: Dictionary = lifetime.get_active_counts()
	rd.free()

	telemetry["freed_total"] = int(retire_rep.get("freed_total", 0))
	telemetry["final_active_counts"] = final_counts

	if int(final_counts.get("total", -1)) != 0:
		printerr("FAIL live_210a rid_leak_detected counts=" + JSON.stringify(final_counts))
		return false

	if not ok:
		return false

	print("LIVE_210A_TELEMETRY " + JSON.stringify(telemetry))
	print("PASS live_210a case=" + _case_name)
	return true


func _execute_gpu_checks(
	rd: RenderingDevice,
	lifetime: RdLifetime,
	gen: int,
	optics: WaterOptics,
	telemetry: Dictionary
) -> bool:
	# Compile all 3 SSFR compute shaders
	var splat_shader: RID = _compile_shader(rd, lifetime, gen, SHADER_PATHS["splat"])
	var blur_shader: RID = _compile_shader(rd, lifetime, gen, SHADER_PATHS["blur"])
	var comp_shader: RID = _compile_shader(rd, lifetime, gen, SHADER_PATHS["composite"])
	if not splat_shader.is_valid() or not blur_shader.is_valid() or not comp_shader.is_valid():
		return false

	var splat_pipe: RID = rd.compute_pipeline_create(splat_shader)
	var blur_pipe: RID = rd.compute_pipeline_create(blur_shader)
	var comp_pipe: RID = rd.compute_pipeline_create(comp_shader)
	lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, splat_pipe, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, blur_pipe, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, comp_pipe, gen)

	var sampler_state := RDSamplerState.new()
	sampler_state.min_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
	sampler_state.mag_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
	sampler_state.repeat_u = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	sampler_state.repeat_v = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	var nearest_sampler: RID = rd.sampler_create(sampler_state)
	lifetime.track_rid(RdLifetime.CATEGORY_SAMPLER, nearest_sampler, gen)

	# Reverse-Z camera looking down -Z from origin
	var proj: Projection = WaterOptics.make_reverse_z_perspective(60.0, 1.0, 0.1, 100.0)
	optics.set_quality_tier(WaterOptics.TIER_LOW)
	optics.set_absorption_coefficients(Vector3(0.60, 0.25, 0.10))
	optics.set_refraction_strength(0.08)
	var cam_ubo_bytes: PackedByteArray = optics.pack_camera_ubo(
		Transform3D.IDENTITY,
		proj,
		Vector3(0.0, 1.0, 0.0),
		0.0, # sun_int = 0.0 for deterministic background + Beer-Lambert verification
		Color(0.0, 0.0, 0.0, 1.0),
		0.0
	)
	var cam_ubo: RID = rd.uniform_buffer_create(cam_ubo_bytes.size(), cam_ubo_bytes)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, cam_ubo, gen)

	var total_pixels: int = WIDTH * HEIGHT
	var ext_ssbo_bytes: int = total_pixels * 4 * 2 # 2x for extended front/back depth & foam/velocity
	var atomic_depth_buf: RID = rd.storage_buffer_create(ext_ssbo_bytes)
	var atomic_thick_buf: RID = rd.storage_buffer_create(total_pixels * 4)
	var atomic_foam_buf: RID = rd.storage_buffer_create(ext_ssbo_bytes)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, atomic_depth_buf, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, atomic_thick_buf, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, atomic_foam_buf, gen)

	# 4-particle 112B buffer
	var p_buf_bytes := PackedByteArray()
	p_buf_bytes.resize(4 * PARTICLE_STRIDE_BYTES)
	var particle_buf: RID = rd.storage_buffer_create(p_buf_bytes.size(), p_buf_bytes)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, particle_buf, gen)

	# Textures
	var depth_fmt := RDTextureFormat.new()
	depth_fmt.width = WIDTH
	depth_fmt.height = HEIGHT
	depth_fmt.format = RenderingDevice.DATA_FORMAT_R32_SFLOAT
	depth_fmt.usage_bits = (
		RenderingDevice.TEXTURE_USAGE_STORAGE_BIT |
		RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT |
		RenderingDevice.TEXTURE_USAGE_CAN_UPDATE_BIT |
		RenderingDevice.TEXTURE_USAGE_CAN_COPY_FROM_BIT
	)
	var scene_depth_tex: RID = rd.texture_create(depth_fmt, RDTextureView.new())
	var fluid_depth_a: RID = rd.texture_create(depth_fmt, RDTextureView.new())
	var fluid_depth_b: RID = rd.texture_create(depth_fmt, RDTextureView.new())
	lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, scene_depth_tex, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, fluid_depth_a, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, fluid_depth_b, gen)

	var tf_fmt := RDTextureFormat.new()
	tf_fmt.width = WIDTH
	tf_fmt.height = HEIGHT
	tf_fmt.format = RenderingDevice.DATA_FORMAT_R16G16_SFLOAT
	tf_fmt.usage_bits = (
		RenderingDevice.TEXTURE_USAGE_STORAGE_BIT |
		RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT |
		RenderingDevice.TEXTURE_USAGE_CAN_UPDATE_BIT |
		RenderingDevice.TEXTURE_USAGE_CAN_COPY_FROM_BIT
	)
	var thick_foam_tex: RID = rd.texture_create(tf_fmt, RDTextureView.new())
	lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, thick_foam_tex, gen)

	var scene_color_fmt := RDTextureFormat.new()
	scene_color_fmt.width = WIDTH
	scene_color_fmt.height = HEIGHT
	scene_color_fmt.format = RenderingDevice.DATA_FORMAT_R32G32B32A32_SFLOAT
	scene_color_fmt.usage_bits = (
		RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT |
		RenderingDevice.TEXTURE_USAGE_CAN_UPDATE_BIT
	)
	var scene_color_tex: RID = rd.texture_create(scene_color_fmt, RDTextureView.new())
	lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, scene_color_tex, gen)

	var out_color_fmt := RDTextureFormat.new()
	out_color_fmt.width = WIDTH
	out_color_fmt.height = HEIGHT
	out_color_fmt.format = RenderingDevice.DATA_FORMAT_R16G16B16A16_SFLOAT
	out_color_fmt.usage_bits = (
		RenderingDevice.TEXTURE_USAGE_STORAGE_BIT |
		RenderingDevice.TEXTURE_USAGE_CAN_COPY_FROM_BIT
	)
	var out_color_tex: RID = rd.texture_create(out_color_fmt, RDTextureView.new())
	lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, out_color_tex, gen)

	# Uniform sets matching FluidCompositorEffect bindings
	var splat_set: RID = rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, [cam_ubo]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, [particle_buf]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, [atomic_depth_buf]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, [atomic_thick_buf]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, [atomic_foam_buf]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 5, [nearest_sampler, scene_depth_tex]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 6, [fluid_depth_a]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 7, [thick_foam_tex]),
	], splat_shader, 0)
	var blur_h_set: RID = rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 0, [fluid_depth_a]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [fluid_depth_b]),
	], blur_shader, 0)
	var blur_v_set: RID = rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 0, [fluid_depth_b]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [fluid_depth_a]),
	], blur_shader, 0)
	var comp_set: RID = rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, [cam_ubo]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [fluid_depth_a]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 2, [thick_foam_tex]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 3, [nearest_sampler, scene_color_tex]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 4, [nearest_sampler, scene_depth_tex]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 5, [out_color_tex]),
	], comp_shader, 0)
	lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, splat_set, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, blur_h_set, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, blur_v_set, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, comp_set, gen)

	var pixel_groups: int = maxi((total_pixels + 63) / 64, 1)
	var tile_x: int = maxi((WIDTH + 7) / 8, 1)
	var tile_y: int = maxi((HEIGHT + 7) / 8, 1)

	# -------------------------------------------------------------------------
	# TEST 1: Empty fluid domain (0 particles) -> exact scene color untouched (zero fake curtain)
	# -------------------------------------------------------------------------
	var expected_bg := Color(0.75, 0.35, 0.20, 1.0)
	var far_revz: float = _project_revz(proj, 50.0)
	rd.texture_update(scene_color_tex, 0, _pack_rgba32f_constant(expected_bg))
	rd.texture_update(scene_depth_tex, 0, _pack_r32f_constant(far_revz))

	var cl: int = rd.compute_list_begin()
	rd.compute_list_bind_compute_pipeline(cl, splat_pipe)
	rd.compute_list_bind_uniform_set(cl, splat_set, 0)
	var pc_clear0: PackedByteArray = optics.pack_splat_push_constants(0, WIDTH, HEIGHT, 0, 0.35, 0.15, 0.55, FLAG_EXTENDED_BUFFERS)
	var pc_res0: PackedByteArray = optics.pack_splat_push_constants(2, WIDTH, HEIGHT, 0, 0.35, 0.15, 0.55, FLAG_EXTENDED_BUFFERS)
	rd.compute_list_set_push_constant(cl, pc_clear0, pc_clear0.size())
	rd.compute_list_dispatch(cl, pixel_groups, 1, 1)
	rd.compute_list_add_barrier(cl)
	rd.compute_list_set_push_constant(cl, pc_res0, pc_res0.size())
	rd.compute_list_dispatch(cl, pixel_groups, 1, 1)
	rd.compute_list_add_barrier(cl)

	rd.compute_list_bind_compute_pipeline(cl, comp_pipe)
	rd.compute_list_bind_uniform_set(cl, comp_set, 0)
	var pc_comp0: PackedByteArray = optics.pack_composite_push_constants(WIDTH, HEIGHT, 0.0, false)
	rd.compute_list_set_push_constant(cl, pc_comp0, pc_comp0.size())
	rd.compute_list_dispatch(cl, tile_x, tile_y, 1)
	rd.compute_list_end()
	rd.submit()
	rd.sync()

	var empty_out: PackedByteArray = rd.texture_get_data(out_color_tex, 0)
	var c_empty: Color = _read_rgba16f_pixel(empty_out, WIDTH / 2, HEIGHT / 2)
	if (
		absf(c_empty.r - expected_bg.r) > 0.005 or
		absf(c_empty.g - expected_bg.g) > 0.005 or
		absf(c_empty.b - expected_bg.b) > 0.005
	):
		printerr("FAIL live_210a empty_domain_fake_curtain got=" + str(c_empty) + " expected=" + str(expected_bg))
		return false
	telemetry["empty_domain_exact_match"] = true

	# -------------------------------------------------------------------------
	# TEST 2: Foreground occluder depth rejection (splat + refraction zero leak)
	# Left half of screen has foreground occluder at z=-2.0 (bright magenta),
	# right half has background at z=-50.0 (cyan). Fluid particles sit at z=-5.0.
	# -------------------------------------------------------------------------
	var fg_col := Color(1.0, 0.0, 1.0, 1.0)
	var bg_col := Color(0.10, 0.80, 0.90, 1.0)
	var fg_revz: float = _project_revz(proj, 2.0)

	var split_color := PackedFloat32Array()
	split_color.resize(total_pixels * 4)
	var split_depth := PackedFloat32Array()
	split_depth.resize(total_pixels)
	for py: int in range(HEIGHT):
		for px: int in range(WIDTH):
			var idx: int = py * WIDTH + px
			var is_fg: bool = px < (WIDTH / 2)
			var col: Color = fg_col if is_fg else bg_col
			split_color[idx * 4 + 0] = col.r
			split_color[idx * 4 + 1] = col.g
			split_color[idx * 4 + 2] = col.b
			split_color[idx * 4 + 3] = 1.0
			split_depth[idx] = fg_revz if is_fg else far_revz

	rd.texture_update(scene_color_tex, 0, split_color.to_byte_array())
	rd.texture_update(scene_depth_tex, 0, split_depth.to_byte_array())

	# Splat 2 overlapping fluid layers at z=-5.0 and z=-5.6 spanning center seam
	var p_bytes := PackedByteArray()
	p_bytes.resize(4 * PARTICLE_STRIDE_BYTES)
	_encode_particle_112b(p_bytes, 0, Vector3(0.0, 0.0, -5.0), 1.0, Vector3(0.5, 0.0, 0.0), 0.0)
	_encode_particle_112b(p_bytes, 1, Vector3(0.15, 0.0, -5.6), 1.0, Vector3(0.5, 0.0, 0.0), 0.0)
	_encode_particle_112b(p_bytes, 2, Vector3(-0.35, 0.0, -5.0), 1.0, Vector3(0.0, 0.0, 0.0), 0.0)
	_encode_particle_112b(p_bytes, 3, Vector3(0.45, 0.0, -5.0), 1.0, Vector3(0.0, 0.0, 0.0), 0.0)
	rd.buffer_update(particle_buf, 0, p_bytes.size(), p_bytes)

	var pc_clear2: PackedByteArray = optics.pack_splat_push_constants(0, WIDTH, HEIGHT, 4, 0.9, 0.15, 0.55, FLAG_EXTENDED_BUFFERS)
	var pc_splat2: PackedByteArray = optics.pack_splat_push_constants(1, WIDTH, HEIGHT, 4, 0.9, 0.15, 0.55, FLAG_EXTENDED_BUFFERS)
	var pc_res2: PackedByteArray = optics.pack_splat_push_constants(2, WIDTH, HEIGHT, 4, 0.9, 0.15, 0.55, FLAG_EXTENDED_BUFFERS)
	var pc_blur_h: PackedByteArray = optics.pack_blur_push_constants(1, 0, WIDTH, HEIGHT, 0.0)
	var pc_blur_v: PackedByteArray = optics.pack_blur_push_constants(0, 1, WIDTH, HEIGHT, 0.0)
	var pc_comp2: PackedByteArray = optics.pack_composite_push_constants(WIDTH, HEIGHT, 0.0, false)

	cl = rd.compute_list_begin()
	rd.compute_list_bind_compute_pipeline(cl, splat_pipe)
	rd.compute_list_bind_uniform_set(cl, splat_set, 0)
	rd.compute_list_set_push_constant(cl, pc_clear2, pc_clear2.size())
	rd.compute_list_dispatch(cl, pixel_groups, 1, 1)
	rd.compute_list_add_barrier(cl)
	rd.compute_list_set_push_constant(cl, pc_splat2, pc_splat2.size())
	rd.compute_list_dispatch(cl, 1, 1, 1)
	rd.compute_list_add_barrier(cl)
	rd.compute_list_set_push_constant(cl, pc_res2, pc_res2.size())
	rd.compute_list_dispatch(cl, pixel_groups, 1, 1)
	rd.compute_list_add_barrier(cl)

	rd.compute_list_bind_compute_pipeline(cl, blur_pipe)
	rd.compute_list_bind_uniform_set(cl, blur_h_set, 0)
	rd.compute_list_set_push_constant(cl, pc_blur_h, pc_blur_h.size())
	rd.compute_list_dispatch(cl, tile_x, tile_y, 1)
	rd.compute_list_add_barrier(cl)
	rd.compute_list_bind_uniform_set(cl, blur_v_set, 0)
	rd.compute_list_set_push_constant(cl, pc_blur_v, pc_blur_v.size())
	rd.compute_list_dispatch(cl, tile_x, tile_y, 1)
	rd.compute_list_add_barrier(cl)

	rd.compute_list_bind_compute_pipeline(cl, comp_pipe)
	rd.compute_list_bind_uniform_set(cl, comp_set, 0)
	rd.compute_list_set_push_constant(cl, pc_comp2, pc_comp2.size())
	rd.compute_list_dispatch(cl, tile_x, tile_y, 1)
	rd.compute_list_end()
	rd.submit()
	rd.sync()

	var occl_out: PackedByteArray = rd.texture_get_data(out_color_tex, 0)
	# Foreground pixel (x = 12, y = 16) MUST remain exact magenta (zero fluid overwrite)
	var c_fg: Color = _read_rgba16f_pixel(occl_out, 12, 16)
	if absf(c_fg.r - fg_col.r) > 0.01 or absf(c_fg.g - fg_col.g) > 0.01 or absf(c_fg.b - fg_col.b) > 0.01:
		printerr("FAIL live_210a foreground_occluder_overwritten got=" + str(c_fg))
		return false
	# Fluid pixel right beside foreground seam (x = 16, y = 16) MUST NOT leak magenta (r <= 0.15)
	var c_seam: Color = _read_rgba16f_pixel(occl_out, 16, 16)
	if c_seam.r > 0.15:
		printerr("FAIL live_210a foreground_refraction_leak got=" + str(c_seam))
		return false
	telemetry["foreground_occlusion_zero_leak"] = true

	# -------------------------------------------------------------------------
	# TEST 3: Monotonic Beer-Lambert absorption with increasing thickness on GPU
	# -------------------------------------------------------------------------
	var white_bg := Color(0.90, 0.90, 0.90, 1.0)
	rd.texture_update(scene_color_tex, 0, _pack_rgba32f_constant(white_bg))
	rd.texture_update(scene_depth_tex, 0, _pack_r32f_constant(far_revz))
	rd.texture_update(fluid_depth_a, 0, _pack_r32f_constant(5.0))

	var thicknesses: Array[float] = [0.1, 0.6, 2.0]
	var red_samples: Array[float] = []
	for t_val: float in thicknesses:
		rd.texture_update(thick_foam_tex, 0, _pack_rg16f_constant(t_val, 0.0))
		cl = rd.compute_list_begin()
		rd.compute_list_bind_compute_pipeline(cl, comp_pipe)
		rd.compute_list_bind_uniform_set(cl, comp_set, 0)
		rd.compute_list_set_push_constant(cl, pc_comp2, pc_comp2.size())
		rd.compute_list_dispatch(cl, tile_x, tile_y, 1)
		rd.compute_list_end()
		rd.submit()
		rd.sync()
		var out_bytes: PackedByteArray = rd.texture_get_data(out_color_tex, 0)
		var c_mid: Color = _read_rgba16f_pixel(out_bytes, WIDTH / 2, HEIGHT / 2)
		red_samples.append(c_mid.r)

	if not (red_samples[0] > red_samples[1] and red_samples[1] > red_samples[2] and red_samples[2] > 0.0):
		printerr("FAIL live_210a beer_lambert_not_monotonic samples=" + str(red_samples))
		return false
	telemetry["beer_lambert_red_samples"] = red_samples
	telemetry["beer_lambert_monotonic"] = true
	return true

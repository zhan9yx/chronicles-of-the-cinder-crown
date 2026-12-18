extends SceneTree

## Live RenderingDevice acceptance test for Seat 210B (M2 Wave 210).
## - Compiles godot/shaders/water_caustics.glsl via RDShaderFile / shader_create_from_spirv.
## - Dispatches sunlit-wet vs dry, night, and roof-occluded cases on live RenderingDevice:
##   verifies exact 0.0 output in all 3 negative cases and positive energy-bounded output
##   in the sunlit wet case.
## - Validates godot/shaders/river_surface.gdshader source load and required uniforms.
## - Releases all RIDs via RdLifetime with 0 leaks and exits 0.

const GRID_W: int = 8
const GRID_H: int = 8
const PIXEL_COUNT: int = GRID_W * GRID_H
const VEC4_BYTES: int = 16

var _has_started: bool = false
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true

	var ok: bool = _run_live_210b()
	if ok:
		print("PASS live_210b")
		quit(0)
	else:
		printerr("FAIL live_210b reason=%s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _compile_compute_shader(rd: RenderingDevice, path: String) -> RID:
	var spirv: RDShaderSPIRV = null
	if ResourceLoader.exists(path):
		var res: Resource = load(path)
		if res is RDShaderFile:
			spirv = (res as RDShaderFile).get_spirv()

	if spirv == null:
		var abs_path: String = ProjectSettings.globalize_path(path)
		if FileAccess.file_exists(abs_path):
			var raw_src: String = FileAccess.get_file_as_string(abs_path)
			var cleaned: String = raw_src
			if cleaned.begins_with("#[compute]"):
				var nl: int = cleaned.find("\n")
				cleaned = cleaned.substr(nl + 1) if nl >= 0 else ""
			var shader_src := RDShaderSource.new()
			shader_src.source_compute = cleaned
			spirv = rd.shader_compile_spirv_from_source(shader_src)

	if spirv == null or not spirv.compile_error_compute.is_empty():
		var err_str: String = spirv.compile_error_compute if spirv != null else "null_spirv"
		_fail("water_caustics_compile_error:" + err_str)
		return RID()
	return rd.shader_create_from_spirv(spirv)


func _make_uniform(u_type: RenderingDevice.UniformType, binding: int, rid: RID) -> RDUniform:
	var u := RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	u.add_id(rid)
	return u


func _pack_surface_samples() -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(PIXEL_COUNT * VEC4_BYTES)
	buf.fill(0)
	var center_x: float = float(GRID_W - 1) * 0.5
	var center_y: float = float(GRID_H - 1) * 0.5
	for y: int in range(GRID_H):
		for x: int in range(GRID_W):
			var dx: float = (float(x) - center_x) * 0.08
			var dy: float = (float(y) - center_y) * 0.08
			var n := Vector3(dx, 1.0, dy).normalized()
			var off: int = (y * GRID_W + x) * VEC4_BYTES
			buf.encode_float(off + 0, n.x)
			buf.encode_float(off + 4, n.y)
			buf.encode_float(off + 8, n.z)
			buf.encode_float(off + 12, 1.0)
	return buf


func _pack_receiver_samples(water_depth: float, wet_mask: float, occlusion: float) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(PIXEL_COUNT * VEC4_BYTES)
	buf.fill(0)
	for i: int in range(PIXEL_COUNT):
		var off: int = i * VEC4_BYTES
		buf.encode_float(off + 0, water_depth)
		buf.encode_float(off + 4, wet_mask)
		buf.encode_float(off + 8, occlusion)
		buf.encode_float(off + 12, 0.5)
	return buf


func _dispatch_and_readback(
	rd: RenderingDevice,
	pipeline_rid: RID,
	uset_rid: RID,
	ubo_rid: RID,
	recv_rid: RID,
	out_rid: RID,
	ubo_bytes: PackedByteArray,
	recv_bytes: PackedByteArray
) -> PackedByteArray:
	var zero_out := PackedByteArray()
	zero_out.resize(PIXEL_COUNT * VEC4_BYTES)
	zero_out.fill(0)

	rd.buffer_update(ubo_rid, 0, ubo_bytes.size(), ubo_bytes)
	rd.buffer_update(recv_rid, 0, recv_bytes.size(), recv_bytes)
	rd.buffer_update(out_rid, 0, zero_out.size(), zero_out)

	var cl: int = rd.compute_list_begin()
	rd.compute_list_bind_compute_pipeline(cl, pipeline_rid)
	rd.compute_list_bind_uniform_set(cl, uset_rid, 0)
	rd.compute_list_dispatch(cl, 1, 1, 1)
	rd.compute_list_end()
	rd.submit()
	rd.sync()
	return rd.buffer_get_data(out_rid)


func _verify_all_zero_output(out_bytes: PackedByteArray, label: String) -> bool:
	if out_bytes.size() != PIXEL_COUNT * VEC4_BYTES:
		return _fail(label + "_readback_size_mismatch")
	for i: int in range(PIXEL_COUNT):
		var off: int = i * VEC4_BYTES
		var r: float = out_bytes.decode_float(off + 0)
		var g: float = out_bytes.decode_float(off + 4)
		var b: float = out_bytes.decode_float(off + 8)
		var a: float = out_bytes.decode_float(off + 12)
		if r != 0.0 or g != 0.0 or b != 0.0 or a != 0.0:
			return _fail("%s_non_zero_at_px_%d:(%f,%f,%f,%f)" % [label, i, r, g, b, a])
	return true


func _validate_river_surface_shader() -> bool:
	var path: String = "res://shaders/river_surface.gdshader"
	var abs_path: String = ProjectSettings.globalize_path(path)
	if not FileAccess.file_exists(abs_path):
		return _fail("river_surface_shader_missing")

	var src: String = FileAccess.get_file_as_string(abs_path)
	var required_tokens: Array[String] = [
		"shader_type spatial;",
		"swe_height_tex",
		"swe_vel_tex",
		"seam_blend_width",
		"splash_source",
		"boat_pos_speed",
		"bank_reflection_strength",
		"water_ior",
		"volumetric_scatter_color",
		"meniscus_height_m",
	]
	for tok: String in required_tokens:
		if not src.contains(tok):
			return _fail("river_surface_missing_token_" + tok)

	var sh := Shader.new()
	sh.code = src
	if sh.code.is_empty():
		return _fail("river_surface_shader_code_empty")
	return true


func _run_live_210b() -> bool:
	if not _validate_river_surface_shader():
		return false

	var local_rd: RenderingDevice = RenderingServer.create_local_rendering_device()
	var owns_local_rd: bool = (local_rd != null)
	var rd: RenderingDevice = local_rd if owns_local_rd else RenderingServer.get_rendering_device()
	if rd == null:
		return _fail("rendering_device_unavailable")

	var lifetime := RdLifetime.new()
	var gen: int = lifetime.acquire_epoch()

	var shader_rid: RID = _compile_compute_shader(rd, "res://shaders/water_caustics.glsl")
	if not shader_rid.is_valid():
		if owns_local_rd:
			rd.free()
		return false
	lifetime.track_rid(RdLifetime.CATEGORY_SHADER, shader_rid, gen)

	var pipeline_rid: RID = rd.compute_pipeline_create(shader_rid)
	if not pipeline_rid.is_valid():
		lifetime.retire_all(rd)
		if owns_local_rd:
			rd.free()
		return _fail("compute_pipeline_create_failed")
	lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, pipeline_rid, gen)

	var wl := WaterLighting.new()
	wl.set_optics_tier("high")

	var init_ubo: PackedByteArray = wl.pack_caustics_ubo(GRID_W, GRID_H, {
		"direction": Vector3(0.2, 0.9, 0.15).normalized(),
		"intensity": 1.0,
		"color": Color(1.0, 0.98, 0.95),
	})
	var surf_bytes: PackedByteArray = _pack_surface_samples()
	var recv_bytes: PackedByteArray = _pack_receiver_samples(1.2, 1.0, 1.0)
	var out_init := PackedByteArray()
	out_init.resize(PIXEL_COUNT * VEC4_BYTES)
	out_init.fill(0)

	var ubo_rid: RID = rd.uniform_buffer_create(init_ubo.size(), init_ubo)
	var surf_rid: RID = rd.storage_buffer_create(surf_bytes.size(), surf_bytes)
	var recv_rid: RID = rd.storage_buffer_create(recv_bytes.size(), recv_bytes)
	var out_rid: RID = rd.storage_buffer_create(out_init.size(), out_init)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, ubo_rid, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, surf_rid, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, recv_rid, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, out_rid, gen)

	var uset_rid: RID = rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, ubo_rid),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, surf_rid),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, recv_rid),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, out_rid),
	], shader_rid, 0)
	if not uset_rid.is_valid():
		lifetime.retire_all(rd)
		if owns_local_rd:
			rd.free()
		return _fail("uniform_set_create_failed")
	lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, uset_rid, gen)

	var ok: bool = true

	# Case 1: Sunlit unoccluded wet riverbed -> positive, energy-bounded output
	var sunlit_out: PackedByteArray = _dispatch_and_readback(
		rd, pipeline_rid, uset_rid, ubo_rid, recv_rid, out_rid, init_ubo, recv_bytes
	)
	var max_gain: float = float(wl.get_tier_config("high")["max_caustic_gain"])
	var positive_pixels: int = 0
	for i: int in range(PIXEL_COUNT):
		var off: int = i * VEC4_BYTES
		var lum: float = sunlit_out.decode_float(off + 12)
		if is_nan(lum) or is_inf(lum) or lum < 0.0 or lum > max_gain + 0.01:
			ok = _fail("sunlit_wet_out_of_energy_bounds_px_%d:%f" % [i, lum])
			break
		if lum > 0.0:
			positive_pixels += 1
	if ok and positive_pixels != PIXEL_COUNT:
		ok = _fail("sunlit_wet_expected_all_positive_pixels_got_%d" % positive_pixels)

	# Case 2: Dry / non-water receiver -> exact 0.0
	if ok:
		var dry_recv: PackedByteArray = _pack_receiver_samples(0.0, 0.0, 1.0)
		var dry_out: PackedByteArray = _dispatch_and_readback(
			rd, pipeline_rid, uset_rid, ubo_rid, recv_rid, out_rid, init_ubo, dry_recv
		)
		ok = _verify_all_zero_output(dry_out, "dry_receiver")

	# Case 3: Nighttime (sun below horizon) -> exact 0.0
	if ok:
		var night_ubo: PackedByteArray = wl.pack_caustics_ubo(GRID_W, GRID_H, {
			"direction": Vector3(0.2, -0.35, 0.1).normalized(),
			"intensity": 1.0,
			"color": Color.WHITE,
		})
		var night_out: PackedByteArray = _dispatch_and_readback(
			rd, pipeline_rid, uset_rid, ubo_rid, recv_rid, out_rid, night_ubo, recv_bytes
		)
		ok = _verify_all_zero_output(night_out, "night_sun_below_horizon")

	# Case 4: Roof / bridge occlusion (occlusion == 0.0) -> exact 0.0
	if ok:
		var occ_recv: PackedByteArray = _pack_receiver_samples(1.2, 1.0, 0.0)
		var occ_out: PackedByteArray = _dispatch_and_readback(
			rd, pipeline_rid, uset_rid, ubo_rid, recv_rid, out_rid, init_ubo, occ_recv
		)
		ok = _verify_all_zero_output(occ_out, "roof_occluded")

	# Release all RIDs in dependency-reverse order via RdLifetime and verify 0 leaks
	lifetime.retire_all(rd)
	var counts: Dictionary = lifetime.get_active_counts()
	if owns_local_rd:
		rd.free()

	if int(counts.get("total", -1)) != 0:
		return _fail("rd_lifetime_leak_detected_total_%d" % int(counts.get("total", -1)))

	return ok

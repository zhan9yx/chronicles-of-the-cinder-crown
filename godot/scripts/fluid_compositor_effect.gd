@tool
class_name FluidCompositorEffect
extends CompositorEffect

@export var particle_radius: float = 0.095
@export var bilateral_radius: float = 5.0
@export var bilateral_spatial_sigma: float = 2.6
@export var bilateral_range_threshold: float = 0.12
@export var foam_strength: float = 0.55
@export var refraction_strength: float = 0.032
@export var absorption_coefficients: Vector3 = Vector3(0.42, 0.14, 0.06)
@export var sun_direction: Vector3 = Vector3(0.45, 0.82, 0.35)
@export var sun_intensity: float = 1.15
@export var fog_color: Color = Color(0.74, 0.82, 0.88, 1.0)
@export var fog_density: float = 0.014
@export var fog_enabled: bool = true

var _rd: RenderingDevice = null
var _shaders_ready: bool = false
var _particle_buffer_rid: RID = RID()
var _particle_count: int = 0

var _splat_shader: RID = RID()
var _splat_pipeline: RID = RID()
var _blur_shader: RID = RID()
var _blur_pipeline: RID = RID()
var _composite_shader: RID = RID()
var _composite_pipeline: RID = RID()

var _linear_sampler: RID = RID()
var _nearest_sampler: RID = RID()
var _camera_ubo: RID = RID()

var _cached_size: Vector2i = Vector2i.ZERO
var _atomic_depth_buf: RID = RID()
var _atomic_thick_buf: RID = RID()
var _atomic_foam_buf: RID = RID()
var _depth_tex_a: RID = RID()
var _depth_tex_b: RID = RID()
var _thick_foam_tex: RID = RID()
var _color_copy_tex: RID = RID()


func _init() -> void:
	effect_callback_type = EFFECT_CALLBACK_TYPE_POST_OPAQUE
	access_resolved_color = true
	access_resolved_depth = true
	RenderingServer.call_on_render_thread(_initialize_render_resources)


func set_particle_buffer(buffer_rid: RID, count: int) -> void:
	_particle_buffer_rid = buffer_rid
	_particle_count = count


func set_fog_enabled(enabled_state: bool) -> void:
	fog_enabled = enabled_state


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE and _rd != null:
		_cleanup_render_resources()


func _initialize_render_resources() -> void:
	if _shaders_ready:
		return
	_rd = RenderingServer.get_rendering_device()
	if _rd == null:
		return

	_splat_shader = _compile_compute_shader("res://shaders/fluid_depth_splat.glsl")
	_blur_shader = _compile_compute_shader("res://shaders/fluid_bilateral_blur.glsl")
	_composite_shader = _compile_compute_shader("res://shaders/fluid_composite.glsl")

	if not _splat_shader.is_valid() or not _blur_shader.is_valid() or not _composite_shader.is_valid():
		push_error("FluidCompositorEffect: Failed to compile one or more SSFR compute shaders.")
		return

	_splat_pipeline = _rd.compute_pipeline_create(_splat_shader)
	_blur_pipeline = _rd.compute_pipeline_create(_blur_shader)
	_composite_pipeline = _rd.compute_pipeline_create(_composite_shader)

	var linear_state := RDSamplerState.new()
	linear_state.min_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	linear_state.mag_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	linear_state.repeat_u = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	linear_state.repeat_v = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	_linear_sampler = _rd.sampler_create(linear_state)

	var nearest_state := RDSamplerState.new()
	nearest_state.min_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
	nearest_state.mag_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
	nearest_state.repeat_u = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	nearest_state.repeat_v = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	_nearest_sampler = _rd.sampler_create(nearest_state)

	# CameraUBO: 4 mat4 (256 bytes) + 3 vec4 (48 bytes) = 304 bytes
	var init_ubo := PackedByteArray()
	init_ubo.resize(304)
	_camera_ubo = _rd.uniform_buffer_create(304, init_ubo)

	_shaders_ready = true


func _compile_compute_shader(path: String) -> RID:
	var shader_file: Resource = load(path)
	if shader_file == null or not (shader_file is RDShaderFile):
		push_error("FluidCompositorEffect: Missing or invalid RDShaderFile at " + path)
		return RID()
	var spirv: RDShaderSPIRV = (shader_file as RDShaderFile).get_spirv()
	if spirv == null:
		return RID()
	var err_msg: String = spirv.compile_error_compute
	if not err_msg.is_empty():
		push_error("FluidCompositorEffect: Shader compile error in " + path + ": " + err_msg)
		return RID()
	return _rd.shader_create_from_spirv(spirv)


func _ensure_screen_resources(size: Vector2i) -> void:
	if size == _cached_size and _depth_tex_a.is_valid():
		return
	_free_screen_resources()
	_cached_size = size

	var pixel_count: int = max(size.x * size.y, 1)
	var ssbo_bytes: int = pixel_count * 4
	_atomic_depth_buf = _rd.storage_buffer_create(ssbo_bytes)
	_atomic_thick_buf = _rd.storage_buffer_create(ssbo_bytes)
	_atomic_foam_buf = _rd.storage_buffer_create(ssbo_bytes)

	var depth_fmt := RDTextureFormat.new()
	depth_fmt.width = size.x
	depth_fmt.height = size.y
	depth_fmt.format = RenderingDevice.DATA_FORMAT_R32_SFLOAT
	depth_fmt.usage_bits = RenderingDevice.TEXTURE_USAGE_STORAGE_BIT | RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT
	_depth_tex_a = _rd.texture_create(depth_fmt, RDTextureView.new())
	_depth_tex_b = _rd.texture_create(depth_fmt, RDTextureView.new())

	var tf_fmt := RDTextureFormat.new()
	tf_fmt.width = size.x
	tf_fmt.height = size.y
	tf_fmt.format = RenderingDevice.DATA_FORMAT_R16G16_SFLOAT
	tf_fmt.usage_bits = RenderingDevice.TEXTURE_USAGE_STORAGE_BIT | RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT
	_thick_foam_tex = _rd.texture_create(tf_fmt, RDTextureView.new())

	var color_fmt := RDTextureFormat.new()
	color_fmt.width = size.x
	color_fmt.height = size.y
	color_fmt.format = RenderingDevice.DATA_FORMAT_R16G16B16A16_SFLOAT
	color_fmt.usage_bits = (
		RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT |
		RenderingDevice.TEXTURE_USAGE_CAN_COPY_TO_BIT |
		RenderingDevice.TEXTURE_USAGE_STORAGE_BIT
	)
	_color_copy_tex = _rd.texture_create(color_fmt, RDTextureView.new())


func _free_screen_resources() -> void:
	if _rd == null:
		return
	for rid in [_atomic_depth_buf, _atomic_thick_buf, _atomic_foam_buf, _depth_tex_a, _depth_tex_b, _thick_foam_tex, _color_copy_tex]:
		if rid.is_valid():
			_rd.free_rid(rid)
	_atomic_depth_buf = RID()
	_atomic_thick_buf = RID()
	_atomic_foam_buf = RID()
	_depth_tex_a = RID()
	_depth_tex_b = RID()
	_thick_foam_tex = RID()
	_color_copy_tex = RID()
	_cached_size = Vector2i.ZERO


func _cleanup_render_resources() -> void:
	if _rd == null:
		return
	_free_screen_resources()
	for rid in [
		_splat_pipeline, _blur_pipeline, _composite_pipeline,
		_splat_shader, _blur_shader, _composite_shader,
		_linear_sampler, _nearest_sampler, _camera_ubo
	]:
		if rid.is_valid():
			_rd.free_rid(rid)
	_splat_pipeline = RID()
	_blur_pipeline = RID()
	_composite_pipeline = RID()
	_splat_shader = RID()
	_blur_shader = RID()
	_composite_shader = RID()
	_linear_sampler = RID()
	_nearest_sampler = RID()
	_camera_ubo = RID()
	_shaders_ready = false


func _pack_projection(p: Projection) -> PackedFloat32Array:
	var out := PackedFloat32Array()
	out.resize(16)
	var cols: Array[Vector4] = [p.x, p.y, p.z, p.w]
	for c in range(4):
		out[c * 4 + 0] = cols[c].x
		out[c * 4 + 1] = cols[c].y
		out[c * 4 + 2] = cols[c].z
		out[c * 4 + 3] = cols[c].w
	return out


func _pack_transform3d(t: Transform3D) -> PackedFloat32Array:
	var p := Projection(t)
	return _pack_projection(p)


func _update_camera_ubo(render_scene_data: RenderSceneDataRD, view_index: int) -> void:
	var cam_transform: Transform3D = render_scene_data.get_cam_transform()
	var view_mat: Transform3D = cam_transform.affine_inverse()
	var proj_mat: Projection = render_scene_data.get_view_projection(view_index)
	var inv_proj_mat: Projection = proj_mat.inverse()

	var floats := PackedFloat32Array()
	floats.append_array(_pack_transform3d(view_mat))
	floats.append_array(_pack_projection(proj_mat))
	floats.append_array(_pack_projection(inv_proj_mat))
	floats.append_array(_pack_transform3d(cam_transform))

	var sun_n: Vector3 = sun_direction.normalized()
	floats.append_array(PackedFloat32Array([
		sun_n.x, sun_n.y, sun_n.z, sun_intensity,
		fog_color.r, fog_color.g, fog_color.b, fog_density,
		absorption_coefficients.x, absorption_coefficients.y, absorption_coefficients.z, refraction_strength
	]))

	var bytes: PackedByteArray = floats.to_byte_array()
	_rd.buffer_update(_camera_ubo, 0, bytes.size(), bytes)


func _make_uniform(u_type: RenderingDevice.UniformType, binding: int, ids: Array) -> RDUniform:
	var u := RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	for item in ids:
		u.add_id(item)
	return u


func _render_callback(p_effect_callback_type: int, p_render_data: RenderData) -> void:
	if p_effect_callback_type != EFFECT_CALLBACK_TYPE_POST_OPAQUE:
		return
	if not _shaders_ready:
		_initialize_render_resources()
	if not _shaders_ready or _rd == null:
		return
	if not _particle_buffer_rid.is_valid() or _particle_count <= 0:
		return

	var render_scene_buffers: RenderSceneBuffersRD = p_render_data.get_render_scene_buffers() as RenderSceneBuffersRD
	var render_scene_data: RenderSceneDataRD = p_render_data.get_render_scene_data() as RenderSceneDataRD
	if render_scene_buffers == null or render_scene_data == null:
		return

	var size: Vector2i = render_scene_buffers.get_internal_size()
	if size.x <= 0 or size.y <= 0:
		return

	_ensure_screen_resources(size)

	var view_count: int = render_scene_buffers.get_view_count()
	var total_pixels: int = size.x * size.y
	var pixel_groups: int = int(ceil(float(total_pixels) / 64.0))
	var particle_groups: int = int(ceil(float(_particle_count) / 64.0))
	var tile_x: int = int(ceil(float(size.x) / 8.0))
	var tile_y: int = int(ceil(float(size.y) / 8.0))

	for view in range(view_count):
		var color_image: RID = render_scene_buffers.get_color_layer(view)
		var depth_image: RID = render_scene_buffers.get_depth_layer(view)
		if not color_image.is_valid() or not depth_image.is_valid():
			continue

		_update_camera_ubo(render_scene_data, view)

		# Copy opaque color buffer for race-free refraction reads in composite pass
		_rd.texture_copy(
			color_image,
			_color_copy_tex,
			Vector3.ZERO,
			Vector3.ZERO,
			Vector3(size.x, size.y, 1),
			0, 0, 0, 0
		)

		# Pass 1: Splat (mode 0 clear -> mode 1 splat -> mode 2 resolve)
		var splat_uniforms: Array[RDUniform] = [
			_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, [_camera_ubo]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, [_particle_buffer_rid]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, [_atomic_depth_buf]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, [_atomic_thick_buf]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, [_atomic_foam_buf]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 5, [_nearest_sampler, depth_image]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 6, [_depth_tex_a]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 7, [_thick_foam_tex])
		]
		var splat_set: RID = UniformSetCacheRD.get_cache(_splat_shader, 0, splat_uniforms)

		var pc_clear := PackedByteArray()
		pc_clear.resize(32)
		pc_clear.encode_u32(0, 0)
		pc_clear.encode_u32(4, size.x)
		pc_clear.encode_u32(8, size.y)
		pc_clear.encode_u32(12, _particle_count)
		pc_clear.encode_float(16, particle_radius)

		var pc_splat := pc_clear.duplicate()
		pc_splat.encode_u32(0, 1)

		var pc_resolve := pc_clear.duplicate()
		pc_resolve.encode_u32(0, 2)

		var cl: int = _rd.compute_list_begin()
		_rd.compute_list_bind_compute_pipeline(cl, _splat_pipeline)
		_rd.compute_list_bind_uniform_set(cl, splat_set, 0)
		_rd.compute_list_set_push_constant(cl, pc_clear, pc_clear.size())
		_rd.compute_list_dispatch(cl, pixel_groups, 1, 1)
		_rd.compute_list_add_barrier(cl)

		_rd.compute_list_set_push_constant(cl, pc_splat, pc_splat.size())
		_rd.compute_list_dispatch(cl, particle_groups, 1, 1)
		_rd.compute_list_add_barrier(cl)

		_rd.compute_list_set_push_constant(cl, pc_resolve, pc_resolve.size())
		_rd.compute_list_dispatch(cl, pixel_groups, 1, 1)
		_rd.compute_list_end()

		# Pass 2: Separable Narrow-Range Bilateral Depth Filter (Horizontal A->B, Vertical B->A)
		var blur_h_uniforms: Array[RDUniform] = [
			_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 0, [_depth_tex_a]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [_depth_tex_b])
		]
		var blur_v_uniforms: Array[RDUniform] = [
			_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 0, [_depth_tex_b]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [_depth_tex_a])
		]
		var blur_h_set: RID = UniformSetCacheRD.get_cache(_blur_shader, 0, blur_h_uniforms)
		var blur_v_set: RID = UniformSetCacheRD.get_cache(_blur_shader, 0, blur_v_uniforms)

		var pc_blur_h := PackedByteArray()
		pc_blur_h.resize(32)
		pc_blur_h.encode_s32(0, 1)
		pc_blur_h.encode_s32(4, 0)
		pc_blur_h.encode_s32(8, size.x)
		pc_blur_h.encode_s32(12, size.y)
		pc_blur_h.encode_float(16, bilateral_radius)
		pc_blur_h.encode_float(20, bilateral_spatial_sigma)
		pc_blur_h.encode_float(24, bilateral_range_threshold)

		var pc_blur_v := pc_blur_h.duplicate()
		pc_blur_v.encode_s32(0, 0)
		pc_blur_v.encode_s32(4, 1)

		var cl_blur: int = _rd.compute_list_begin()
		_rd.compute_list_bind_compute_pipeline(cl_blur, _blur_pipeline)
		_rd.compute_list_bind_uniform_set(cl_blur, blur_h_set, 0)
		_rd.compute_list_set_push_constant(cl_blur, pc_blur_h, pc_blur_h.size())
		_rd.compute_list_dispatch(cl_blur, tile_x, tile_y, 1)
		_rd.compute_list_add_barrier(cl_blur)

		_rd.compute_list_bind_uniform_set(cl_blur, blur_v_set, 0)
		_rd.compute_list_set_push_constant(cl_blur, pc_blur_v, pc_blur_v.size())
		_rd.compute_list_dispatch(cl_blur, tile_x, tile_y, 1)
		_rd.compute_list_end()

		# Pass 3: SSFR Composite (normal reconstruction, Beer-Lambert, Fresnel, refraction, foam, fog)
		var comp_uniforms: Array[RDUniform] = [
			_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, [_camera_ubo]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [_depth_tex_a]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 2, [_thick_foam_tex]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 3, [_linear_sampler, _color_copy_tex]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 4, [_nearest_sampler, depth_image]),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 5, [color_image])
		]
		var comp_set: RID = UniformSetCacheRD.get_cache(_composite_shader, 0, comp_uniforms)

		var pc_comp := PackedByteArray()
		pc_comp.resize(16)
		pc_comp.encode_s32(0, size.x)
		pc_comp.encode_s32(4, size.y)
		pc_comp.encode_float(8, foam_strength)
		pc_comp.encode_float(12, 1.0 if fog_enabled else 0.0)

		var cl_comp: int = _rd.compute_list_begin()
		_rd.compute_list_bind_compute_pipeline(cl_comp, _composite_pipeline)
		_rd.compute_list_bind_uniform_set(cl_comp, comp_set, 0)
		_rd.compute_list_set_push_constant(cl_comp, pc_comp, pc_comp.size())
		_rd.compute_list_dispatch(cl_comp, tile_x, tile_y, 1)
		_rd.compute_list_end()

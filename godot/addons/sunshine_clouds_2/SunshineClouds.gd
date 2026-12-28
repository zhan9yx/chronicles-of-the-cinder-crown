@tool
extends CompositorEffect
class_name SunshineCloudsGD

## MIT-licensed 3D compute-raymarched volumetric cloud CompositorEffect vendored from
## Bonkahe/SunshineClouds2 (commit a73a80b08f) and hardened for Chronicles of the Cinder Crown:
## - Strictly gated OFF in headless mode (zero RID allocations, zero printerr noise).
## - Zero double fog defaults (atmospheric_density = 0.0, fog_effect_ground = 0.0).
## - Reverse-dependency RdLifetime + raster resource cleanup (zero uniform_set / RID leaks).
## - Static NOTIFICATION_PREDELETE retirement (no self capture on render thread).
## - Coexists cleanly with FluidCompositorEffect (PRE_TRANSPARENT vs POST_OPAQUE).

const ADDON_ROOT: String = "res://addons/sunshine_clouds_2/"
const CAMERA_UBO_BYTES: int = 544

const REQUIRED_GLSL_SHADERS: Array[String] = [
	"res://addons/sunshine_clouds_2/SunshineCloudsPreCompute.glsl",
	"res://addons/sunshine_clouds_2/SunshineCloudsCompute.glsl",
	"res://addons/sunshine_clouds_2/SunshineCloudsPostCompute.glsl",
	"res://addons/sunshine_clouds_2/SunshineCloudsPostCompute.msaa.glsl",
	"res://addons/sunshine_clouds_2/SunshineCloudsDisplay.glsl",
	"res://addons/sunshine_clouds_2/SunshineCloudsDisplay.msaa.glsl",
]

@export_tool_button("Refresh Compute", "Clear") var refresh_action = refresh_compute

@export_group("Basic Settings")
@export_range(0, 1) var clouds_coverage: float = 0.62
@export_range(0, 20) var clouds_density: float = 0.14
@export_range(0, 2) var atmospheric_density: float = 0.0
@export_range(0, 10) var lighting_density: float = 0.98
@export_range(0, 1) var fog_effect_ground: float = 0.0
@export_range(0, 1) var use_environment_fog: float = 0.0

@export_subgroup("Colors")
@export_range(0, 1) var clouds_anisotropy: float = 0.24
@export_range(0, 1) var clouds_powder: float = 0.52
@export var cloud_ambient_color: Color = Color(0.761, 0.784, 0.824, 1.0)
@export var cloud_ambient_tint: Color = Color(0.28, 0.34, 0.42, 1.0)
@export var atmosphere_color: Color = Color(1.0, 1.0, 1.0, 1.0)
@export var sampled_environment_fog_color: Color = Color(0.518, 0.553, 0.608, 1.0)
@export var ambient_occlusion_color: Color = Color(0.42, 0.46, 0.54, 1.0)

@export_subgroup("Structure")
@export_range(0, 1) var accumulation_decay: float = 0.72
@export_range(100, 1000000) var extra_large_noise_scale: float = 320000.0
@export_range(100, 500000) var large_noise_scale: float = 120000.0
@export_range(100, 100000) var medium_noise_scale: float = 20000.0
@export_range(100, 10000) var small_noise_scale: float = 8500.0
@export_range(0, 2) var clouds_sharpness: float = 0.78
@export_range(0, 3) var clouds_detail_power: float = 1.08
@export_range(0, 50000) var curl_noise_strength: float = 4200.0
@export_range(0, 2) var lighting_sharpness: float = 0.40
@export_range(0, 1) var wind_swept_range: float = 0.54
@export_range(0, 5000) var wind_swept_strength: float = 0.0

@export var cloud_floor: float = 1200.0
@export var cloud_ceiling: float = 9500.0

@export_subgroup("Performance")
@export var max_step_count: float = 180.0
@export var max_lighting_steps: float = 20.0
@export_enum("Native", "Half", "Quarter", "Eighth") var resolution_scale: int = 2:
	get:
		return resolution_scale
	set(value):
		resolution_scale = clampi(value, 0, 3)
		last_size = Vector2i.ZERO
		lights_updated = true
@export_range(0, 2) var lod_bias: float = 1.0
@export var skip_small_viewports: bool = true
@export var min_viewport_width: int = 512
@export var min_viewport_height: int = 256

@export_subgroup("Noise Textures")
@export var dither_noise: Texture3D
@export var height_gradient: Texture2D
@export var extra_large_noise_patterns: Texture2D
@export var large_scale_noise: Texture3D
@export var medium_scale_noise: Texture3D
@export var small_scale_noise: Texture3D
@export var curl_noise: Texture3D

@export_group("Advanced Settings")
@export_subgroup("Visuals")
@export_range(0, 1000) var dither_speed: float = 15.111
@export_range(0, 20) var blur_power: float = 2.0
@export_range(0, 6) var blur_quality: float = 1.0

@export_subgroup("Reflections")
@export var reflections_globalshaderparam: String = ""

@export_subgroup("Performance")
@export var min_step_distance: float = 280.0
@export var max_step_distance: float = 460.0
@export var lighting_travel_distance: float = 7500.0

@export_subgroup("Mask")
@export var extra_large_used_as_mask: bool = false
@export var mask_width_km: float = 32.0

@export_group("Compute Shaders")
@export var pre_pass_compute_shader: RDShaderFile
@export var compute_shader: RDShaderFile
@export var post_pass_compute_shader: RDShaderFile

@export_group("Internal Use")
@export var origin_offset: Vector3 = Vector3.ZERO
@export_subgroup("Positions")
@export var wind_direction: Vector3 = Vector3(1.0, 0.0, 0.0)
var extra_large_scale_clouds_position: Vector3 = Vector3.ZERO
var large_scale_clouds_position: Vector3 = Vector3.ZERO
var medium_scale_clouds_position: Vector3 = Vector3.ZERO
var detail_clouds_position: Vector3 = Vector3.ZERO
var current_time: float = 0.0

@export_subgroup("Lights")
@export var directional_lights_data: Array[Vector4] = []
@export var point_lights_data: Array[Vector4] = []
@export var point_effector_data: Array[Vector4] = []

var positionQueries: Array[Vector3] = []
var positionQueryCallables: Array[Callable] = []
var positionQuerying: bool = false
var positionResetting: bool = false
var lights_updated: bool = false
var maskDrawnRid: RID = RID()

var rd: RenderingDevice = null
var _lifetime: RdLifetime = RdLifetime.new()
var _static_generation: int = 0
var _screen_generation: int = 0
var _headless_disabled: bool = false
var _is_cleaned_up: bool = false

var shader: RID = RID()
var pipeline: RID = RID()
var prepass_shader: RID = RID()
var prepass_pipeline: RID = RID()
var postpass_shader: RID = RID()
var postpass_pipeline: RID = RID()

var display_shader: RID = RID()
var display_pipeline: RID = RID()
var display_vertex_format: int = 0
var display_vertex_buffer: RID = RID()
var display_vertex_array: RID = RID()
var framebuffer_format: int = -1

var nearest_sampler: RID = RID()
var linear_sampler: RID = RID()
var linear_sampler_no_repeat: RID = RID()

var general_data_buffer: RID = RID()
var light_data_buffer: RID = RID()
var camera_override_buffer: RID = RID()
var _prev_cam_transform: Transform3D = Transform3D.IDENTITY
var _prev_view_proj: Projection = Projection.IDENTITY
var _has_prev_camera: bool = false
var point_sample_data_buffer: RID = RID()
var accumulation_textures: Array[RID] = []
var resized_depth: RID = RID()
var last_size: Vector2i = Vector2i.ZERO
var color_images: Array[RID] = []
var blit_screen_images: Array[RID] = []
var buffers: RenderSceneBuffersRD = null

var uniform_sets: Array[RID] = []
var general_data: PackedByteArray = PackedByteArray()
var light_data: PackedByteArray = PackedByteArray()

var accumulation_is_a: bool = false
var ignore_accumilation: bool = false
var first_run: bool = true
var filter_index: int = 0

var last_render_target: RID = RID()
var last_msaa_mode: int = RenderingServer.ViewportMSAA.VIEWPORT_MSAA_DISABLED
var msaa_mode: int = RenderingServer.ViewportMSAA.VIEWPORT_MSAA_DISABLED


static func is_headless_environment() -> bool:
	if OS.has_feature("headless"):
		return true
	var ds_name: String = DisplayServer.get_name().strip_edges().to_lower()
	if ds_name == "headless" or ds_name == "dummy" or ds_name.is_empty():
		return true
	return RenderingServer.get_rendering_device() == null


## Validates all vendored GLSL compute/raster shaders by compiling their SPIR-V on CPU.
## Safe to execute in --headless tests without allocating any RenderingDevice RIDs.
static func validate_glsl_shaders() -> Dictionary:
	var compiled: Array[String] = []
	var errors: Array[String] = []
	for path: String in REQUIRED_GLSL_SHADERS:
		if not ResourceLoader.exists(path):
			errors.append("missing:" + path)
			continue
		var res: Resource = ResourceLoader.load(path)
		if not (res is RDShaderFile):
			errors.append("not_rd_shader_file:" + path)
			continue
		var shader_file: RDShaderFile = res as RDShaderFile
		var spirv: RDShaderSPIRV = shader_file.get_spirv()
		if spirv == null:
			errors.append("null_spirv:" + path)
			continue
		var err_c: String = spirv.compile_error_compute
		var err_v: String = spirv.compile_error_vertex
		var err_f: String = spirv.compile_error_fragment
		if not err_c.is_empty() or not err_v.is_empty() or not err_f.is_empty():
			errors.append("%s: compute=[%s] vertex=[%s] fragment=[%s]" % [path, err_c, err_v, err_f])
			continue
		compiled.append(path)
	return {
		"ok": errors.is_empty() and compiled.size() == REQUIRED_GLSL_SHADERS.size(),
		"checked": REQUIRED_GLSL_SHADERS.size(),
		"compiled": compiled.size(),
		"compiled_paths": compiled,
		"errors": errors,
	}


static func _free_raster_and_lifetime_static(
	rd_ref: RenderingDevice,
	display_pipe: RID,
	display_va: RID,
	display_vb: RID,
	ordered_entries: Array
) -> void:
	if rd_ref == null:
		return
	if display_pipe.is_valid() and rd_ref.render_pipeline_is_valid(display_pipe):
		rd_ref.free_rid(display_pipe)
	if display_va.is_valid():
		rd_ref.free_rid(display_va)
	if display_vb.is_valid():
		rd_ref.free_rid(display_vb)
	if not ordered_entries.is_empty():
		RdLifetime._free_ordered_entries_static(rd_ref, ordered_entries)


func _init() -> void:
	effect_callback_type = CompositorEffect.EFFECT_CALLBACK_TYPE_PRE_TRANSPARENT
	access_resolved_depth = true
	access_resolved_color = true
	needs_motion_vectors = true
	if is_headless_environment():
		enabled = false
		_headless_disabled = true
		return
	RenderingServer.call_on_render_thread(initialize_compute)


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		if _is_cleaned_up:
			return
		_is_cleaned_up = true
		enabled = false
		var rd_ref: RenderingDevice = rd
		var pipe_rid: RID = display_pipeline
		var va_rid: RID = display_vertex_array
		var vb_rid: RID = display_vertex_buffer
		pipeline = RID()
		shader = RID()
		prepass_pipeline = RID()
		prepass_shader = RID()
		postpass_pipeline = RID()
		postpass_shader = RID()
		display_pipeline = RID()
		display_shader = RID()
		display_vertex_array = RID()
		display_vertex_buffer = RID()
		display_vertex_format = 0
		framebuffer_format = -1
		nearest_sampler = RID()
		linear_sampler = RID()
		linear_sampler_no_repeat = RID()
		general_data_buffer = RID()
		light_data_buffer = RID()
		camera_override_buffer = RID()
		point_sample_data_buffer = RID()
		resized_depth = RID()
		accumulation_textures.clear()
		blit_screen_images.clear()
		color_images.clear()
		uniform_sets.clear()
		positionQueries.clear()
		positionQueryCallables.clear()
		positionQuerying = false
		positionResetting = false
		_static_generation = 0
		_screen_generation = 0
		_has_prev_camera = false
		last_size = Vector2i.ZERO
		last_render_target = RID()
		rd = null
		var remaining: Array = _lifetime.extract_all_ordered_entries() if _lifetime != null else []
		if _lifetime != null:
			_lifetime.clear_borrowed_rids()
		if rd_ref != null and (pipe_rid.is_valid() or va_rid.is_valid() or vb_rid.is_valid() or not remaining.is_empty()):
			RenderingServer.call_on_render_thread(
				_free_raster_and_lifetime_static.bind(rd_ref, pipe_rid, va_rid, vb_rid, remaining)
			)


func is_headless_disabled() -> bool:
	return _headless_disabled


func is_cleaned_up() -> bool:
	return _is_cleaned_up


func get_tracked_rid_count() -> int:
	var total: int = int(_lifetime.get_active_counts().get("total", 0)) if _lifetime != null else 0
	if display_pipeline.is_valid():
		total += 1
	if display_vertex_array.is_valid():
		total += 1
	if display_vertex_buffer.is_valid():
		total += 1
	return total


func refresh_compute() -> void:
	maskDrawnRid = RID()
	last_size = Vector2i.ZERO


func update_mask(new_mask: RID) -> void:
	maskDrawnRid = new_mask
	last_size = Vector2i.ZERO


func add_sample(callable: Callable, position: Vector3) -> void:
	if _is_cleaned_up or _headless_disabled:
		return
	positionQueries.append(position)
	positionQueryCallables.append(callable)


## Idempotent full resource cleanup. Safe to call multiple times in headless or live GPU mode.
func cleanup() -> Dictionary:
	var already_done: bool = _is_cleaned_up
	_is_cleaned_up = true
	enabled = false
	var freed_count: int = _release_all_resources(true)
	return {
		"cleaned_up": true,
		"already_cleaned_up": already_done,
		"freed_rids": freed_count,
		"tracked_rids": get_tracked_rid_count(),
	}


func clear_compute() -> void:
	_release_all_resources(false)


func _release_all_resources(defer_to_render_thread: bool) -> int:
	var rd_ref: RenderingDevice = rd
	var pipe_rid: RID = display_pipeline
	var va_rid: RID = display_vertex_array
	var vb_rid: RID = display_vertex_buffer
	var raster_count: int = int(pipe_rid.is_valid()) + int(va_rid.is_valid()) + int(vb_rid.is_valid())
	_reset_local_handles()
	var remaining: Array = _lifetime.extract_all_ordered_entries() if _lifetime != null else []
	if _lifetime != null:
		_lifetime.clear_borrowed_rids()
	var total_rids: int = raster_count + remaining.size()
	if rd_ref != null and total_rids > 0:
		if defer_to_render_thread:
			RenderingServer.call_on_render_thread(
				_free_raster_and_lifetime_static.bind(rd_ref, pipe_rid, va_rid, vb_rid, remaining)
			)
		else:
			_free_raster_and_lifetime_static(rd_ref, pipe_rid, va_rid, vb_rid, remaining)
	if defer_to_render_thread:
		rd = null
	return total_rids


func _reset_local_handles() -> void:
	pipeline = RID()
	shader = RID()
	prepass_pipeline = RID()
	prepass_shader = RID()
	postpass_pipeline = RID()
	postpass_shader = RID()
	display_pipeline = RID()
	display_shader = RID()
	display_vertex_array = RID()
	display_vertex_buffer = RID()
	display_vertex_format = 0
	framebuffer_format = -1
	nearest_sampler = RID()
	linear_sampler = RID()
	linear_sampler_no_repeat = RID()
	general_data_buffer = RID()
	light_data_buffer = RID()
	camera_override_buffer = RID()
	point_sample_data_buffer = RID()
	resized_depth = RID()
	accumulation_textures.clear()
	blit_screen_images.clear()
	color_images.clear()
	uniform_sets.clear()
	positionQueries.clear()
	positionQueryCallables.clear()
	positionQuerying = false
	positionResetting = false
	_static_generation = 0
	_screen_generation = 0
	_has_prev_camera = false
	last_size = Vector2i.ZERO
	last_render_target = RID()


func _ensure_fallback_texture3d(kind: String) -> ImageTexture3D:
	var dim: int = 16
	var slices: Array[Image] = []
	for z: int in range(dim):
		var img: Image = Image.create(dim, dim, false, Image.FORMAT_RGBA8)
		for y: int in range(dim):
			for x: int in range(dim):
				if kind == "dither":
					var h: float = fposmod(sin(float(x * 127 + y * 311 + z * 74) * 0.137) * 43758.5453, 1.0)
					img.set_pixel(x, y, Color(h, h, h, 1.0))
				else:
					var fx: float = 0.5 + 0.45 * sin(float(x) * TAU / float(dim) + float(z) * 0.39)
					var fy: float = 0.5 + 0.45 * cos(float(y) * TAU / float(dim) + float(x) * 0.39)
					var fz: float = 0.5 + 0.45 * sin(float(z) * TAU / float(dim) - float(y) * 0.39)
					img.set_pixel(x, y, Color(fx, fy, fz, 1.0))
		slices.append(img)
	var tex3d: ImageTexture3D = ImageTexture3D.new()
	tex3d.create(Image.FORMAT_RGBA8, dim, dim, dim, false, slices)
	return tex3d


func _load_texture3d_or_fallback(path: String, fallback_kind: String) -> Texture3D:
	if ResourceLoader.exists(path):
		var res: Resource = ResourceLoader.load(path)
		if res is Texture3D:
			return res as Texture3D
	return _ensure_fallback_texture3d(fallback_kind)


func _ensure_noise_textures() -> void:
	if dither_noise == null:
		dither_noise = _load_texture3d_or_fallback(ADDON_ROOT + "NoiseTextures/bluenoise_Dither.png", "dither")
	if height_gradient == null and ResourceLoader.exists(ADDON_ROOT + "NoiseTextures/HeightGradient.tres"):
		var hg: Resource = ResourceLoader.load(ADDON_ROOT + "NoiseTextures/HeightGradient.tres")
		if hg is Texture2D:
			height_gradient = hg as Texture2D
	if extra_large_noise_patterns == null and ResourceLoader.exists(ADDON_ROOT + "NoiseTextures/ExtraLargeScaleNoise.tres"):
		var xl: Resource = ResourceLoader.load(ADDON_ROOT + "NoiseTextures/ExtraLargeScaleNoise.tres")
		if xl is Texture2D:
			extra_large_noise_patterns = xl as Texture2D
	if large_scale_noise == null:
		large_scale_noise = _load_texture3d_or_fallback(ADDON_ROOT + "NoiseTextures/LargeScaleNoise.tres", "noise")
	if medium_scale_noise == null:
		medium_scale_noise = _load_texture3d_or_fallback(ADDON_ROOT + "NoiseTextures/MediumScaleNoise.tres", "noise")
	if small_scale_noise == null:
		small_scale_noise = _load_texture3d_or_fallback(ADDON_ROOT + "NoiseTextures/SmallScaleNoise.tres", "noise")
	if curl_noise == null:
		curl_noise = _load_texture3d_or_fallback(ADDON_ROOT + "NoiseTextures/curl_noise_varied.png", "curl")


func initialize_compute() -> void:
	if _is_cleaned_up or is_headless_environment():
		enabled = false
		_headless_disabled = true
		return

	first_run = true
	if rd == null:
		rd = RenderingServer.get_rendering_device()
		if rd == null:
			enabled = false
			_headless_disabled = true
			return

	clear_compute()
	_static_generation = _lifetime.acquire_epoch()

	var sampler_state: RDSamplerState = RDSamplerState.new()
	sampler_state.min_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
	sampler_state.mag_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
	sampler_state.repeat_u = RenderingDevice.SAMPLER_REPEAT_MODE_REPEAT
	sampler_state.repeat_v = RenderingDevice.SAMPLER_REPEAT_MODE_REPEAT
	sampler_state.repeat_w = RenderingDevice.SAMPLER_REPEAT_MODE_REPEAT
	nearest_sampler = rd.sampler_create(sampler_state)
	_lifetime.track_rid(RdLifetime.CATEGORY_SAMPLER, nearest_sampler, _static_generation)

	var linear_sampler_state: RDSamplerState = RDSamplerState.new()
	linear_sampler_state.min_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	linear_sampler_state.mag_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	linear_sampler_state.repeat_u = RenderingDevice.SAMPLER_REPEAT_MODE_REPEAT
	linear_sampler_state.repeat_v = RenderingDevice.SAMPLER_REPEAT_MODE_REPEAT
	linear_sampler_state.repeat_w = RenderingDevice.SAMPLER_REPEAT_MODE_REPEAT
	linear_sampler = rd.sampler_create(linear_sampler_state)
	_lifetime.track_rid(RdLifetime.CATEGORY_SAMPLER, linear_sampler, _static_generation)

	var linear_sampler_state_no_repeat: RDSamplerState = RDSamplerState.new()
	linear_sampler_state_no_repeat.min_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	linear_sampler_state_no_repeat.mag_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	linear_sampler_state_no_repeat.repeat_u = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	linear_sampler_state_no_repeat.repeat_v = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	linear_sampler_state_no_repeat.repeat_w = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	linear_sampler_no_repeat = rd.sampler_create(linear_sampler_state_no_repeat)
	_lifetime.track_rid(RdLifetime.CATEGORY_SAMPLER, linear_sampler_no_repeat, _static_generation)

	_ensure_noise_textures()

	if compute_shader == null:
		compute_shader = ResourceLoader.load(ADDON_ROOT + "SunshineCloudsCompute.glsl") as RDShaderFile
	if pre_pass_compute_shader == null:
		pre_pass_compute_shader = ResourceLoader.load(ADDON_ROOT + "SunshineCloudsPreCompute.glsl") as RDShaderFile
	var display_shader_file: RDShaderFile = null
	if msaa_mode == RenderingServer.ViewportMSAA.VIEWPORT_MSAA_DISABLED:
		post_pass_compute_shader = ResourceLoader.load(ADDON_ROOT + "SunshineCloudsPostCompute.glsl") as RDShaderFile
		display_shader_file = ResourceLoader.load(ADDON_ROOT + "SunshineCloudsDisplay.glsl") as RDShaderFile
	else:
		post_pass_compute_shader = ResourceLoader.load(ADDON_ROOT + "SunshineCloudsPostCompute.msaa.glsl") as RDShaderFile
		display_shader_file = ResourceLoader.load(ADDON_ROOT + "SunshineCloudsDisplay.msaa.glsl") as RDShaderFile

	if compute_shader == null or pre_pass_compute_shader == null or post_pass_compute_shader == null or display_shader_file == null:
		enabled = false
		push_error("SunshineCloudsGD: Missing required GLSL shader resources under " + ADDON_ROOT)
		clear_compute()
		return

	prepass_shader = rd.shader_create_from_spirv(pre_pass_compute_shader.get_spirv())
	if prepass_shader.is_valid():
		_lifetime.track_rid(RdLifetime.CATEGORY_SHADER, prepass_shader, _static_generation)
		prepass_pipeline = rd.compute_pipeline_create(prepass_shader)
		_lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, prepass_pipeline, _static_generation)
	else:
		enabled = false
		push_error("SunshineCloudsGD: Prepass shader failed to compile.")
		clear_compute()
		return

	shader = rd.shader_create_from_spirv(compute_shader.get_spirv())
	if shader.is_valid():
		_lifetime.track_rid(RdLifetime.CATEGORY_SHADER, shader, _static_generation)
		pipeline = rd.compute_pipeline_create(shader)
		_lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, pipeline, _static_generation)
	else:
		enabled = false
		push_error("SunshineCloudsGD: Cloud compute shader failed to compile.")
		clear_compute()
		return

	postpass_shader = rd.shader_create_from_spirv(post_pass_compute_shader.get_spirv())
	if postpass_shader.is_valid():
		_lifetime.track_rid(RdLifetime.CATEGORY_SHADER, postpass_shader, _static_generation)
		postpass_pipeline = rd.compute_pipeline_create(postpass_shader)
		_lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, postpass_pipeline, _static_generation)
	else:
		enabled = false
		push_error("SunshineCloudsGD: Postpass shader failed to compile.")
		clear_compute()
		return

	display_shader = rd.shader_create_from_spirv(display_shader_file.get_spirv())
	if display_shader.is_valid():
		_lifetime.track_rid(RdLifetime.CATEGORY_SHADER, display_shader, _static_generation)
	else:
		enabled = false
		push_error("SunshineCloudsGD: Display shader failed to compile.")
		clear_compute()
		return

	var display_vertex_attributes: Array[RDVertexAttribute] = [RDVertexAttribute.new()]
	display_vertex_attributes[0].format = RenderingDevice.DataFormat.DATA_FORMAT_R32G32_SFLOAT
	display_vertex_attributes[0].frequency = RenderingDevice.VERTEX_FREQUENCY_VERTEX
	display_vertex_attributes[0].location = 0
	display_vertex_attributes[0].offset = 0
	display_vertex_attributes[0].stride = 8
	display_vertex_format = rd.vertex_format_create(display_vertex_attributes)

	var display_vertex_data: PackedByteArray = PackedFloat32Array([
		-1.0, -1.0,
		 1.0, -1.0,
		-1.0,  1.0,
		-1.0,  1.0,
		 1.0, -1.0,
		 1.0,  1.0,
	]).to_byte_array()
	display_vertex_buffer = rd.vertex_buffer_create(display_vertex_data.size(), display_vertex_data)
	display_vertex_array = rd.vertex_array_create(6, display_vertex_format, [display_vertex_buffer])
	last_msaa_mode = msaa_mode


func initialize_raster_pipelines(color_texture: RID, depth_texture: RID) -> void:
	if rd == null or not display_shader.is_valid():
		return
	if display_pipeline.is_valid() and rd.render_pipeline_is_valid(display_pipeline):
		rd.free_rid(display_pipeline)
	display_pipeline = RID()

	var color_fmt: RDTextureFormat = rd.texture_get_format(color_texture)
	var depth_fmt: RDTextureFormat = rd.texture_get_format(depth_texture)
	var framebuffer_attachmentformats: Array[RDAttachmentFormat] = [RDAttachmentFormat.new(), RDAttachmentFormat.new()]
	framebuffer_attachmentformats[0].format = color_fmt.format
	framebuffer_attachmentformats[0].samples = color_fmt.samples
	framebuffer_attachmentformats[0].usage_flags = color_fmt.usage_bits
	framebuffer_attachmentformats[1].format = depth_fmt.format
	framebuffer_attachmentformats[1].samples = depth_fmt.samples
	framebuffer_attachmentformats[1].usage_flags = depth_fmt.usage_bits
	framebuffer_format = rd.framebuffer_format_create(framebuffer_attachmentformats)

	var pipeline_rasterization_state: RDPipelineRasterizationState = RDPipelineRasterizationState.new()
	var pipeline_multisample_state: RDPipelineMultisampleState = RDPipelineMultisampleState.new()
	match msaa_mode:
		RenderingServer.ViewportMSAA.VIEWPORT_MSAA_2X:
			pipeline_multisample_state.sample_count = RenderingDevice.TextureSamples.TEXTURE_SAMPLES_2
		RenderingServer.ViewportMSAA.VIEWPORT_MSAA_4X:
			pipeline_multisample_state.sample_count = RenderingDevice.TextureSamples.TEXTURE_SAMPLES_4
		RenderingServer.ViewportMSAA.VIEWPORT_MSAA_8X:
			pipeline_multisample_state.sample_count = RenderingDevice.TextureSamples.TEXTURE_SAMPLES_8
		_:
			pipeline_multisample_state.sample_count = RenderingDevice.TextureSamples.TEXTURE_SAMPLES_1

	var pipeline_depthstencil_state: RDPipelineDepthStencilState = RDPipelineDepthStencilState.new()
	var pipeline_colorblend_state: RDPipelineColorBlendState = RDPipelineColorBlendState.new()
	var pipeline_colorblend_state_attachment: RDPipelineColorBlendStateAttachment = RDPipelineColorBlendStateAttachment.new()
	pipeline_colorblend_state.attachments.append(pipeline_colorblend_state_attachment)

	display_pipeline = rd.render_pipeline_create(
		display_shader,
		framebuffer_format,
		display_vertex_format,
		RenderingDevice.RenderPrimitive.RENDER_PRIMITIVE_TRIANGLES,
		pipeline_rasterization_state,
		pipeline_multisample_state,
		pipeline_depthstencil_state,
		pipeline_colorblend_state
	)


func _render_callback(p_effect_callback_type: int, render_data: RenderData) -> void:
	if _is_cleaned_up or _headless_disabled or not enabled or is_headless_environment():
		return
	if p_effect_callback_type != CompositorEffect.EFFECT_CALLBACK_TYPE_PRE_TRANSPARENT:
		return
	if rd == null:
		initialize_compute()
	if rd == null or not pipeline.is_valid():
		return
	if height_gradient == null or extra_large_noise_patterns == null or large_scale_noise == null or medium_scale_noise == null or small_scale_noise == null or dither_noise == null or curl_noise == null:
		return

	buffers = render_data.get_render_scene_buffers() as RenderSceneBuffersRD
	if buffers == null:
		return

	var size: Vector2i = buffers.get_internal_size()
	if size.x <= 0 or size.y <= 0:
		return
	if skip_small_viewports and (size.x < min_viewport_width or size.y < min_viewport_height):
		return

	msaa_mode = buffers.get_msaa_3d()
	var is_msaa_on: bool = msaa_mode != RenderingServer.ViewportMSAA.VIEWPORT_MSAA_DISABLED
	var resscale: int = maxi(1, int(pow(2.0, float(resolution_scale))))
	var new_size: Vector2i = Vector2i(maxi(1, size.x / resscale), maxi(1, size.y / resscale))
	var view_count: int = buffers.get_view_count()
	var renderscene_data: RenderSceneData = render_data.get_render_scene_data()
	if renderscene_data == null or view_count <= 0:
		return

	var need_rebuild: bool = (
		size != last_size
		or uniform_sets.size() != view_count * 4
		or color_images.is_empty()
		or color_images[0] != buffers.get_color_layer(0, false)
		or blit_screen_images.is_empty()
		or msaa_mode != last_msaa_mode
		or not display_pipeline.is_valid()
	)
	if need_rebuild:
		initialize_compute()
		if not pipeline.is_valid() or rd == null:
			return
		initialize_raster_pipelines(buffers.get_color_layer(0, is_msaa_on), buffers.get_depth_layer(0, is_msaa_on))
		if not display_pipeline.is_valid():
			return

		_screen_generation = _lifetime.acquire_epoch()
		accumulation_textures.clear()
		uniform_sets.clear()
		color_images.clear()
		blit_screen_images.clear()

		general_data_buffer = rd.uniform_buffer_create(256)
		_lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, general_data_buffer, _screen_generation)

		light_data_buffer = rd.uniform_buffer_create(6272)
		_lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, light_data_buffer, _screen_generation)

		var sample_data: PackedByteArray = PackedByteArray()
		sample_data.resize(512)
		point_sample_data_buffer = rd.storage_buffer_create(512, sample_data)
		_lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, point_sample_data_buffer, _screen_generation)

		camera_override_buffer = rd.uniform_buffer_create(CAMERA_UBO_BYTES)
		_lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, camera_override_buffer, _screen_generation)

		for view: int in range(view_count):
			var resolved_color: RID = buffers.get_color_layer(view, false)
			var resolved_depth: RID = buffers.get_depth_layer(view, false)
			var msaa_color: RID = buffers.get_color_layer(view, is_msaa_on)
			var msaa_depth: RID = buffers.get_depth_layer(view, is_msaa_on)
			_lifetime.register_borrowed_rid(resolved_color)
			_lifetime.register_borrowed_rid(resolved_depth)
			_lifetime.register_borrowed_rid(msaa_color)
			_lifetime.register_borrowed_rid(msaa_depth)
			color_images.append(resolved_color)

			var blank_image_data: PackedByteArray = PackedByteArray()
			blank_image_data.resize(new_size.x * new_size.y * 16)

			var blit_screen_format: RDTextureFormat = rd.texture_get_format(msaa_color)
			blit_screen_format.usage_bits |= RenderingDevice.TEXTURE_USAGE_STORAGE_BIT | RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT
			var blit_tex: RID = rd.texture_create(blit_screen_format, RDTextureView.new())
			_lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, blit_tex, _screen_generation)
			blit_screen_images.append(blit_tex)

			var base_colorformat: RDTextureFormat = rd.texture_get_format(resolved_color)
			base_colorformat.format = RenderingDevice.DATA_FORMAT_R32G32B32A32_SFLOAT
			base_colorformat.width = new_size.x
			base_colorformat.height = new_size.y
			base_colorformat.usage_bits = RenderingDevice.TEXTURE_USAGE_STORAGE_BIT | RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT

			for _acc_i: int in range(7):
				var acc_tex: RID = rd.texture_create(base_colorformat, RDTextureView.new(), [blank_image_data])
				_lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, acc_tex, _screen_generation)
				accumulation_textures.append(acc_tex)

			var depthformat: RDTextureFormat = rd.texture_get_format(resolved_depth)
			depthformat.width = new_size.x
			depthformat.height = new_size.y
			depthformat.format = RenderingDevice.DATA_FORMAT_R32_SFLOAT
			depthformat.usage_bits = RenderingDevice.TEXTURE_USAGE_STORAGE_BIT | RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT
			var view_resized_depth: RID = rd.texture_create(depthformat, RDTextureView.new(), [])
			_lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, view_resized_depth, _screen_generation)
			resized_depth = view_resized_depth

			# Prepass uniform set
			var prepass_uniforms_array: Array[RDUniform] = [
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 0, [nearest_sampler, resolved_depth]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [view_resized_depth]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 2, [general_data_buffer]),
			]
			var pre_set: RID = rd.uniform_set_create(prepass_uniforms_array, prepass_shader, 0)
			_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, pre_set, _screen_generation)
			uniform_sets.append(pre_set)

			# Main cloud compute uniform set
			var xl_tex_rid: RID = maskDrawnRid if (extra_large_used_as_mask and maskDrawnRid.is_valid()) else RenderingServer.texture_get_rd_texture(extra_large_noise_patterns.get_rid())
			var uniforms_array: Array[RDUniform] = [
				_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 0, [accumulation_textures[view * 7]]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [accumulation_textures[view * 7 + 1]]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 2, [accumulation_textures[view * 7 + 2]]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 3, [accumulation_textures[view * 7 + 3]]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 4, [accumulation_textures[view * 7 + 4]]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 5, [accumulation_textures[view * 7 + 5]]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 6, [nearest_sampler, view_resized_depth]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 7, [linear_sampler, xl_tex_rid]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 8, [linear_sampler, RenderingServer.texture_get_rd_texture(large_scale_noise.get_rid())]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 9, [linear_sampler, RenderingServer.texture_get_rd_texture(medium_scale_noise.get_rid())]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 10, [linear_sampler, RenderingServer.texture_get_rd_texture(small_scale_noise.get_rid())]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 11, [linear_sampler, RenderingServer.texture_get_rd_texture(curl_noise.get_rid())]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 12, [nearest_sampler, RenderingServer.texture_get_rd_texture(dither_noise.get_rid())]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 13, [linear_sampler_no_repeat, RenderingServer.texture_get_rd_texture(height_gradient.get_rid())]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 14, [general_data_buffer]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 15, [light_data_buffer]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 16, [point_sample_data_buffer]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 17, [camera_override_buffer]),
			]
			var main_set: RID = rd.uniform_set_create(uniforms_array, shader, 0)
			_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, main_set, _screen_generation)
			uniform_sets.append(main_set)

			# Postpass uniform set
			if not reflections_globalshaderparam.is_empty():
				var refl_tex: Texture2DRD = Texture2DRD.new()
				refl_tex.texture_rd_rid = accumulation_textures[view * 7 + 6]
				RenderingServer.global_shader_parameter_set(reflections_globalshaderparam, refl_tex)

			var postpass_uniforms_array: Array[RDUniform] = [
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 0, [linear_sampler_no_repeat, accumulation_textures[view * 7]]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 1, [linear_sampler_no_repeat, accumulation_textures[view * 7 + 1]]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 2, [accumulation_textures[view * 7 + 6]]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 3, [nearest_sampler, msaa_color]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 4, [blit_screen_images[view]]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 5, [nearest_sampler, msaa_depth]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 6, [general_data_buffer]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 7, [light_data_buffer]),
				_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 8, [camera_override_buffer]),
			]
			var post_set: RID = rd.uniform_set_create(postpass_uniforms_array, postpass_shader, 0)
			_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, post_set, _screen_generation)
			uniform_sets.append(post_set)

			# Display raster uniform set
			var display_uniforms_array: Array[RDUniform] = [
				_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 0, [nearest_sampler, blit_screen_images[view]]),
			]
			var disp_set: RID = rd.uniform_set_create(display_uniforms_array, display_shader, 0)
			_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, disp_set, _screen_generation)
			uniform_sets.append(disp_set)

		lights_updated = true

	var framebuffer: RID = FramebufferCacheRD.get_cache_multipass(
		[buffers.get_color_layer(0, is_msaa_on), buffers.get_depth_layer(0, is_msaa_on)],
		[],
		view_count
	)
	if not framebuffer.is_valid():
		return
	if framebuffer_format != rd.framebuffer_get_format(framebuffer):
		initialize_raster_pipelines(buffers.get_color_layer(0, is_msaa_on), buffers.get_depth_layer(0, is_msaa_on))
		if not display_pipeline.is_valid() or framebuffer_format != rd.framebuffer_get_format(framebuffer):
			return

	var camera_tr: Transform3D = renderscene_data.get_cam_transform()
	var view_proj: Projection = renderscene_data.get_cam_projection()
	var rendertarget: RID = buffers.get_render_target()
	if rendertarget != last_render_target:
		last_render_target = rendertarget
		ignore_accumilation = true
	else:
		ignore_accumilation = false

	last_size = size
	update_matrices(camera_tr, view_proj, new_size)
	if lights_updated or directional_lights_data.is_empty():
		update_lights()

	if not positionQuerying and not positionResetting and not positionQueries.is_empty():
		encode_sample_points()

	var prepass_x_groups: int = maxi(1, (size.x + 7) / 8)
	var prepass_y_groups: int = maxi(1, (size.y + 7) / 8)
	var x_groups: int = maxi(1, (new_size.x + 7) / 8)
	var y_groups: int = maxi(1, (new_size.y + 7) / 8)

	for view: int in range(view_count):
		var prepass_list: int = rd.compute_list_begin()
		rd.compute_list_bind_compute_pipeline(prepass_list, prepass_pipeline)
		rd.compute_list_bind_uniform_set(prepass_list, uniform_sets[view * 4], 0)
		rd.compute_list_dispatch(prepass_list, x_groups, y_groups, 1)
		rd.compute_list_end()

		var compute_list: int = rd.compute_list_begin()
		rd.compute_list_bind_compute_pipeline(compute_list, pipeline)
		rd.compute_list_bind_uniform_set(compute_list, uniform_sets[view * 4 + 1], 0)
		rd.compute_list_dispatch(compute_list, x_groups, y_groups, 1)
		rd.compute_list_end()

		var postpass_list: int = rd.compute_list_begin()
		rd.compute_list_bind_compute_pipeline(postpass_list, postpass_pipeline)
		rd.compute_list_bind_uniform_set(postpass_list, uniform_sets[view * 4 + 2], 0)
		rd.compute_list_dispatch(postpass_list, prepass_x_groups, prepass_y_groups, 1)
		rd.compute_list_end()

		var display_list: int = rd.draw_list_begin(framebuffer, RenderingDevice.DRAW_DEFAULT_ALL)
		rd.draw_list_bind_render_pipeline(display_list, display_pipeline)
		rd.draw_list_bind_uniform_set(display_list, uniform_sets[view * 4 + 3], 0)
		rd.draw_list_bind_vertex_array(display_list, display_vertex_array)
		rd.draw_list_draw(display_list, false, 1)
		rd.draw_list_end()

	if not positionResetting and positionQuerying:
		positionResetting = true
		rd.buffer_get_data_async(point_sample_data_buffer, retrieve_position_queries.bind())


func _make_uniform(u_type: RenderingDevice.UniformType, binding: int, ids: Array) -> RDUniform:
	var u: RDUniform = RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	for item: Variant in ids:
		u.add_id(item as RID)
	return u


func retrieve_position_queries(data: PackedByteArray) -> void:
	var idx: int = 0
	while idx + 16 <= data.size() and idx < 512 and not positionQueryCallables.is_empty():
		var pos: Vector3 = Vector3(
			data.decode_float(idx),
			data.decode_float(idx + 4),
			data.decode_float(idx + 8)
		)
		var density: float = data.decode_float(idx + 12)
		idx += 16
		var cb: Callable = positionQueryCallables[0]
		positionQueryCallables.remove_at(0)
		if cb.is_valid():
			cb.call(pos, density)
	positionQuerying = false
	positionResetting = false


func update_matrices(camera_tr: Transform3D, view_proj: Projection, new_size: Vector2i) -> void:
	if rd == null or not general_data_buffer.is_valid():
		return
	if general_data.size() != 256:
		general_data.resize(256)

	var idx: int = 0
	filter_index = (filter_index + 1) % 17
	accumulation_is_a = not accumulation_is_a
	first_run = false

	var width: float = mask_width_km * 1000.0
	if extra_large_used_as_mask:
		general_data.encode_float(idx, origin_offset.x - width * 0.5); idx += 4
		general_data.encode_float(idx, origin_offset.y - width * 0.5); idx += 4
		general_data.encode_float(idx, origin_offset.z - width * 0.5); idx += 4
		general_data.encode_float(idx, width); idx += 4
	else:
		general_data.encode_float(idx, extra_large_scale_clouds_position.x); idx += 4
		general_data.encode_float(idx, extra_large_scale_clouds_position.y); idx += 4
		general_data.encode_float(idx, extra_large_scale_clouds_position.z); idx += 4
		general_data.encode_float(idx, extra_large_noise_scale); idx += 4

	general_data.encode_float(idx, large_scale_clouds_position.x); idx += 4
	general_data.encode_float(idx, large_scale_clouds_position.y); idx += 4
	general_data.encode_float(idx, large_scale_clouds_position.z); idx += 4
	general_data.encode_float(idx, lighting_sharpness); idx += 4

	general_data.encode_float(idx, medium_scale_clouds_position.x); idx += 4
	general_data.encode_float(idx, medium_scale_clouds_position.y); idx += 4
	general_data.encode_float(idx, medium_scale_clouds_position.z); idx += 4
	general_data.encode_float(idx, lighting_travel_distance); idx += 4

	general_data.encode_float(idx, detail_clouds_position.x); idx += 4
	general_data.encode_float(idx, detail_clouds_position.y); idx += 4
	general_data.encode_float(idx, detail_clouds_position.z); idx += 4
	general_data.encode_float(idx, atmospheric_density); idx += 4

	general_data.encode_float(idx, cloud_ambient_color.r * cloud_ambient_tint.r); idx += 4
	general_data.encode_float(idx, cloud_ambient_color.g * cloud_ambient_tint.g); idx += 4
	general_data.encode_float(idx, cloud_ambient_color.b * cloud_ambient_tint.b); idx += 4
	general_data.encode_float(idx, cloud_ambient_color.a * cloud_ambient_tint.a); idx += 4

	general_data.encode_float(idx, ambient_occlusion_color.r); idx += 4
	general_data.encode_float(idx, ambient_occlusion_color.g); idx += 4
	general_data.encode_float(idx, ambient_occlusion_color.b); idx += 4
	general_data.encode_float(idx, ambient_occlusion_color.a); idx += 4

	general_data.encode_float(idx, lerpf(atmosphere_color.r, sampled_environment_fog_color.r, use_environment_fog)); idx += 4
	general_data.encode_float(idx, lerpf(atmosphere_color.g, sampled_environment_fog_color.g, use_environment_fog)); idx += 4
	general_data.encode_float(idx, lerpf(atmosphere_color.b, sampled_environment_fog_color.b, use_environment_fog)); idx += 4
	general_data.encode_float(idx, lerpf(atmosphere_color.a, sampled_environment_fog_color.a, use_environment_fog)); idx += 4

	general_data.encode_float(idx, small_noise_scale); idx += 4
	general_data.encode_float(idx, min_step_distance); idx += 4
	general_data.encode_float(idx, max_step_distance); idx += 4
	general_data.encode_float(idx, lod_bias); idx += 4

	general_data.encode_float(idx, clouds_sharpness); idx += 4
	general_data.encode_float(idx, float(directional_lights_data.size()) * 0.5); idx += 4
	general_data.encode_float(idx, clouds_powder); idx += 4
	general_data.encode_float(idx, clouds_anisotropy); idx += 4

	general_data.encode_float(idx, cloud_floor); idx += 4
	general_data.encode_float(idx, cloud_ceiling); idx += 4
	general_data.encode_float(idx, float(max_step_count)); idx += 4
	general_data.encode_float(idx, float(max_lighting_steps)); idx += 4

	general_data.encode_float(idx, use_environment_fog); idx += 4
	general_data.encode_float(idx, float(blur_power)); idx += 4
	general_data.encode_float(idx, float(blur_quality)); idx += 4
	general_data.encode_float(idx, float(curl_noise_strength)); idx += 4

	general_data.encode_float(idx, wind_direction.x); idx += 4
	general_data.encode_float(idx, wind_direction.z); idx += 4
	general_data.encode_float(idx, fog_effect_ground); idx += 4
	general_data.encode_float(idx, float(positionQueries.size())); idx += 4

	general_data.encode_float(idx, float(point_lights_data.size()) * 0.5); idx += 4
	general_data.encode_float(idx, float(point_effector_data.size()) * 0.5); idx += 4
	general_data.encode_float(idx, wind_swept_range); idx += 4
	general_data.encode_float(idx, wind_swept_strength); idx += 4

	general_data.encode_float(idx, float(new_size.x)); idx += 4
	general_data.encode_float(idx, float(new_size.y)); idx += 4
	general_data.encode_float(idx, large_noise_scale); idx += 4
	general_data.encode_float(idx, medium_noise_scale); idx += 4

	general_data.encode_float(idx, current_time); idx += 4
	general_data.encode_float(idx, clouds_coverage); idx += 4
	general_data.encode_float(idx, clouds_density); idx += 4
	general_data.encode_float(idx, clouds_detail_power); idx += 4

	general_data.encode_float(idx, lighting_density); idx += 4
	general_data.encode_float(idx, accumulation_decay if not ignore_accumilation else 0.0); idx += 4
	general_data.encode_float(idx, 1.0 if accumulation_is_a else 0.0); idx += 4
	general_data.encode_float(idx, float(maxi(1, int(pow(2.0, float(resolution_scale)))))); idx += 4

	rd.buffer_update(general_data_buffer, 0, general_data.size(), general_data)
	update_camera_data(camera_tr, view_proj)


func update_camera_data(camera_tr: Transform3D, view_proj: Projection) -> void:
	if rd == null or not camera_override_buffer.is_valid():
		return
	if not _has_prev_camera:
		_prev_cam_transform = camera_tr
		_prev_view_proj = view_proj
		_has_prev_camera = true

	var bytes: PackedByteArray = PackedByteArray()
	bytes.resize(CAMERA_UBO_BYTES)
	_encode_camera_data(bytes, 0, camera_tr, view_proj)
	_encode_camera_data(bytes, 272, _prev_cam_transform, _prev_view_proj)
	rd.buffer_update(camera_override_buffer, 0, CAMERA_UBO_BYTES, bytes)

	_prev_cam_transform = camera_tr
	_prev_view_proj = view_proj


func _encode_camera_data(bytes: PackedByteArray, o: int, cam_tr: Transform3D, proj: Projection) -> void:
	_encode_projection_mat4(bytes, o + 0, proj.inverse())
	_encode_transform_mat4(bytes, o + 64, cam_tr)
	_encode_transform_mat4(bytes, o + 128, cam_tr.affine_inverse())
	_encode_projection_mat4(bytes, o + 192, proj)
	bytes.encode_float(o + 256, proj.get_z_far())
	bytes.encode_float(o + 260, proj.get_z_near())
	bytes.encode_float(o + 264, 0.0)
	bytes.encode_float(o + 268, 0.0)


func _encode_transform_mat4(bytes: PackedByteArray, o: int, t: Transform3D) -> void:
	var b: Basis = t.basis
	var p: Vector3 = t.origin
	bytes.encode_float(o + 0, b.x.x); bytes.encode_float(o + 4, b.x.y); bytes.encode_float(o + 8, b.x.z); bytes.encode_float(o + 12, 0.0)
	bytes.encode_float(o + 16, b.y.x); bytes.encode_float(o + 20, b.y.y); bytes.encode_float(o + 24, b.y.z); bytes.encode_float(o + 28, 0.0)
	bytes.encode_float(o + 32, b.z.x); bytes.encode_float(o + 36, b.z.y); bytes.encode_float(o + 40, b.z.z); bytes.encode_float(o + 44, 0.0)
	bytes.encode_float(o + 48, p.x);   bytes.encode_float(o + 52, p.y);   bytes.encode_float(o + 56, p.z);   bytes.encode_float(o + 60, 1.0)


func _encode_projection_mat4(bytes: PackedByteArray, o: int, m: Projection) -> void:
	bytes.encode_float(o + 0, m.x.x);  bytes.encode_float(o + 4, m.x.y);  bytes.encode_float(o + 8, m.x.z);  bytes.encode_float(o + 12, m.x.w)
	bytes.encode_float(o + 16, m.y.x); bytes.encode_float(o + 20, m.y.y); bytes.encode_float(o + 24, m.y.z); bytes.encode_float(o + 28, m.y.w)
	bytes.encode_float(o + 32, m.z.x); bytes.encode_float(o + 36, m.z.y); bytes.encode_float(o + 40, m.z.z); bytes.encode_float(o + 44, m.z.w)
	bytes.encode_float(o + 48, m.w.x); bytes.encode_float(o + 52, m.w.y); bytes.encode_float(o + 56, m.w.z); bytes.encode_float(o + 60, m.w.w)


func update_lights() -> void:
	if rd == null or not light_data_buffer.is_valid():
		return
	lights_updated = false
	if light_data.size() != 6272:
		light_data.resize(6272)

	if directional_lights_data.is_empty():
		directional_lights_data.append(Vector4(0.5, 1.0, 0.5, 16.0))
		directional_lights_data.append(Vector4(1.0, 1.0, 1.0, 1.0))

	var idx: int = 0
	for i: int in range(mini(directional_lights_data.size(), 8)):
		light_data.encode_float(idx, directional_lights_data[i].x); idx += 4
		light_data.encode_float(idx, directional_lights_data[i].y); idx += 4
		light_data.encode_float(idx, directional_lights_data[i].z); idx += 4
		light_data.encode_float(idx, directional_lights_data[i].w); idx += 4

	idx = 128
	for i: int in range(mini(point_lights_data.size(), 256)):
		light_data.encode_float(idx, point_lights_data[i].x); idx += 4
		light_data.encode_float(idx, point_lights_data[i].y); idx += 4
		light_data.encode_float(idx, point_lights_data[i].z); idx += 4
		light_data.encode_float(idx, point_lights_data[i].w); idx += 4

	idx = 4224
	for i: int in range(mini(point_effector_data.size(), 128)):
		light_data.encode_float(idx, point_effector_data[i].x); idx += 4
		light_data.encode_float(idx, point_effector_data[i].y); idx += 4
		light_data.encode_float(idx, point_effector_data[i].z); idx += 4
		light_data.encode_float(idx, point_effector_data[i].w); idx += 4

	rd.buffer_update(light_data_buffer, 0, light_data.size(), light_data)


func encode_sample_points() -> void:
	if rd == null or not point_sample_data_buffer.is_valid():
		return
	positionQuerying = true
	var sample_points_data_floats: PackedByteArray = PackedByteArray()
	sample_points_data_floats.resize(512)

	var idx: int = 0
	while idx < 512 and not positionQueries.is_empty():
		var q: Vector3 = positionQueries[0]
		sample_points_data_floats.encode_float(idx, q.x); idx += 4
		sample_points_data_floats.encode_float(idx, q.y); idx += 4
		sample_points_data_floats.encode_float(idx, q.z); idx += 4
		sample_points_data_floats.encode_float(idx, 0.0); idx += 4
		positionQueries.remove_at(0)

	rd.buffer_update(point_sample_data_buffer, 0, sample_points_data_floats.size(), sample_points_data_floats)

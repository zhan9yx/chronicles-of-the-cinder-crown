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
@export var skip_small_viewports: bool = true
@export var min_viewport_width: int = 640

const MAX_CACHED_SIZES: int = 3

var _rd: RenderingDevice = null
var _direct_rd_mode: bool = false
var _lifetime: RdLifetime = RdLifetime.new()
var _shaders_ready: bool = false
var _is_cleaned_up: bool = false
var _dispatch_suspended: bool = false
var _inflight_readbacks: int = 0

var _static_generation: int = 0
var _screen_generation: int = 0

var _particle_buffer_rid: RID = RID()
var _particle_count: int = 0
var _active_particle_count: int = 0
var _dispatch_particle_limit: int = 0

var _color_copy_shader: RID = RID()
var _color_copy_pipeline: RID = RID()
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
var _color_ping_tex: RID = RID()
var _color_pong_tex: RID = RID()

# Bounded per-viewport-size LRU cache (prevents VRAM destroy/realloc thrash across viewports)
var _size_caches: Dictionary = {}
var _cache_lru_tick: int = 0
var _screen_alloc_count: int = 0
var _screen_cache_hits: int = 0
var _screen_cache_evictions: int = 0
var _view_set_alloc_count: int = 0
var _view_set_cache_hits: int = 0
var _dispatched_frames: int = 0
var _skipped_idle_callbacks: int = 0
var _skipped_small_viewport_callbacks: int = 0

var _view_uniform_sets: Dictionary = {}
var _last_capability_info: Dictionary = {
	"status": "uninitialized",
	"reason": "",
	"path": "none",
	"format": -1,
	"samples": -1,
	"usage_bits": 0,
	"has_sampling": false,
	"has_storage": false,
	"is_single_sample": false,
	"can_write_back_storage": false,
	"width": 0,
	"height": 0,
	"view": -1,
	"epoch": 0,
}

## External stage configuration (allows ticket 210 optical takeover without modifying internals)
var _stage_config: Dictionary = {
	"enable_color_copy": true,
	"enable_splat": true,
	"enable_blur": true,
	"enable_composite": true,
	"color_copy_mode": 0,
	"optical_hook_enabled": false,
	"optical_params": {},
}


func _init() -> void:
	effect_callback_type = EFFECT_CALLBACK_TYPE_POST_OPAQUE
	access_resolved_color = true
	access_resolved_depth = true
	RenderingServer.call_on_render_thread(_initialize_render_resources)


func set_particle_buffer(buffer_rid: RID, count: int, dispatch_limit: int = -1) -> void:
	if _is_cleaned_up:
		return
	if buffer_rid.is_valid():
		_lifetime.register_borrowed_rid(buffer_rid)
	_particle_buffer_rid = buffer_rid
	var active_cnt: int = maxi(count, 0)
	_active_particle_count = active_cnt
	_particle_count = active_cnt
	if active_cnt <= 0:
		_dispatch_particle_limit = 0
	elif dispatch_limit > 0:
		_dispatch_particle_limit = maxi(dispatch_limit, active_cnt)
	else:
		_dispatch_particle_limit = active_cnt


func set_active_particle_count(active_count: int, dispatch_limit: int = -1) -> void:
	if _is_cleaned_up:
		return
	var active_cnt: int = maxi(active_count, 0)
	_active_particle_count = active_cnt
	_particle_count = active_cnt
	if active_cnt <= 0:
		_dispatch_particle_limit = 0
	elif dispatch_limit > 0:
		_dispatch_particle_limit = maxi(dispatch_limit, active_cnt)
	else:
		_dispatch_particle_limit = active_cnt


func get_active_particle_count() -> int:
	return _active_particle_count


func get_dispatch_particle_limit() -> int:
	return _dispatch_particle_limit


func will_early_out_idle() -> bool:
	return _is_cleaned_up or _dispatch_suspended or not _particle_buffer_rid.is_valid() or _active_particle_count <= 0 or _dispatch_particle_limit <= 0


func get_cache_stats() -> Dictionary:
	return {
		"cached_size_count": _size_caches.size(),
		"max_cached_sizes": MAX_CACHED_SIZES,
		"cached_sizes": _size_caches.keys(),
		"screen_alloc_count": _screen_alloc_count,
		"screen_cache_hits": _screen_cache_hits,
		"screen_cache_evictions": _screen_cache_evictions,
		"view_set_alloc_count": _view_set_alloc_count,
		"view_set_cache_hits": _view_set_cache_hits,
		"dispatched_frames": _dispatched_frames,
		"skipped_idle_callbacks": _skipped_idle_callbacks,
		"skipped_small_viewport_callbacks": _skipped_small_viewport_callbacks,
		"active_particle_count": _active_particle_count,
		"dispatch_particle_limit": _dispatch_particle_limit,
	}


func attach_rendering_device(rd: RenderingDevice, direct_mode: bool = true) -> bool:
	if _is_cleaned_up or rd == null:
		return false
	_rd = rd
	_direct_rd_mode = direct_mode
	return true


func set_fog_enabled(enabled_state: bool) -> void:
	fog_enabled = enabled_state


func set_stage_config(config: Dictionary) -> void:
	for key: Variant in config.keys():
		_stage_config[key] = config[key]


func get_stage_config() -> Dictionary:
	return _stage_config.duplicate(true)


func get_lifetime() -> RdLifetime:
	return _lifetime


func get_lifetime_counts() -> Dictionary:
	return _lifetime.get_active_counts()


func get_last_capability_info() -> Dictionary:
	return _last_capability_info.duplicate(true)


func get_static_generation() -> int:
	return _static_generation


func get_screen_generation() -> int:
	return _screen_generation


func begin_readback() -> void:
	_inflight_readbacks += 1


func end_readback() -> void:
	if _inflight_readbacks > 0:
		_inflight_readbacks -= 1


func get_inflight_readbacks() -> int:
	return _inflight_readbacks


func set_dispatch_suspended(suspended: bool) -> void:
	_dispatch_suspended = suspended


func acquire(view: int, size: Vector2i, color_tex: RID, epoch: int) -> Dictionary:
	var result: Dictionary = {
		"status": "unsupported",
		"reason": "",
		"path": "none",
		"view": view,
		"width": size.x,
		"height": size.y,
		"epoch": epoch,
		"format": -1,
		"samples": -1,
		"usage_bits": 0,
		"has_sampling": false,
		"has_storage": false,
		"is_single_sample": false,
		"can_write_back_storage": false,
		"ping_tex": RID(),
		"pong_tex": RID(),
	}

	if _is_cleaned_up or _dispatch_suspended:
		result["reason"] = "effect_retired_or_suspended"
		_last_capability_info = result.duplicate(true)
		return result

	if size.x <= 0 or size.y <= 0:
		result["reason"] = "invalid_viewport_size"
		_last_capability_info = result.duplicate(true)
		return result

	if _rd == null:
		result["reason"] = "rendering_device_unavailable"
		_last_capability_info = result.duplicate(true)
		return result

	if not color_tex.is_valid():
		result["reason"] = "invalid_color_texture_rid"
		_last_capability_info = result.duplicate(true)
		return result

	_lifetime.register_borrowed_rid(color_tex)

	var tex_fmt: RDTextureFormat = _rd.texture_get_format(color_tex)
	if tex_fmt == null:
		result["reason"] = "texture_get_format_returned_null"
		_last_capability_info = result.duplicate(true)
		return result

	var actual_format: int = int(tex_fmt.format)
	var actual_samples: int = int(tex_fmt.samples)
	var actual_usage: int = int(tex_fmt.usage_bits)
	var has_sampling: bool = (actual_usage & RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT) != 0
	var has_storage: bool = (actual_usage & RenderingDevice.TEXTURE_USAGE_STORAGE_BIT) != 0
	var is_single_sample: bool = (actual_samples == RenderingDevice.TEXTURE_SAMPLES_1)

	result["format"] = actual_format
	result["samples"] = actual_samples
	result["usage_bits"] = actual_usage
	result["has_sampling"] = has_sampling
	result["has_storage"] = has_storage
	result["is_single_sample"] = is_single_sample
	result["width"] = int(tex_fmt.width) if int(tex_fmt.width) > 0 else size.x
	result["height"] = int(tex_fmt.height) if int(tex_fmt.height) > 0 else size.y

	var can_sample_resolved: bool = has_sampling and (is_single_sample or access_resolved_color)
	if not can_sample_resolved:
		if not has_sampling and not has_storage:
			result["reason"] = "color_layer_lacks_sampling_and_storage_bits"
		elif not has_sampling:
			result["reason"] = "color_layer_lacks_sampling_bit_for_copy_pass"
		else:
			result["reason"] = "color_layer_multisampled_without_resolved_view"
		_last_capability_info = result.duplicate(true)
		return result

	var target_epoch: int = epoch if epoch > 0 else _lifetime.acquire_epoch()
	_ensure_screen_resources(size, target_epoch)
	if not _color_ping_tex.is_valid() or not _color_pong_tex.is_valid():
		result["reason"] = "failed_to_allocate_owned_ping_pong_textures"
		_last_capability_info = result.duplicate(true)
		return result

	result["status"] = "ok"
	result["reason"] = ""
	result["path"] = "sampling_copy_to_owned"
	result["epoch"] = _screen_generation
	result["can_write_back_storage"] = has_storage and is_single_sample
	result["ping_tex"] = _color_ping_tex
	result["pong_tex"] = _color_pong_tex
	_last_capability_info = result.duplicate(true)
	return result


func retire(generation: int = -1) -> Dictionary:
	var retiring_all: bool = (generation < 0)
	var retiring_static: bool = retiring_all or (generation == _static_generation and _static_generation > 0)
	var matched_size_keys: Array[Vector2i] = []
	if retiring_all:
		for sk: Variant in _size_caches.keys():
			matched_size_keys.append(sk as Vector2i)
	elif generation > 0:
		for sk: Variant in _size_caches.keys():
			var s_entry: Dictionary = _size_caches[sk] as Dictionary
			if int(s_entry.get("generation", -1)) == generation:
				matched_size_keys.append(sk as Vector2i)
	var retiring_screen: bool = retiring_all or not matched_size_keys.is_empty() or (generation == _screen_generation and _screen_generation > 0)

	# 1. Stop dispatching new work for the retired scope
	if retiring_all or retiring_static:
		_dispatch_suspended = true
		_shaders_ready = false

	# 2. Unbind active references
	if retiring_all or retiring_static:
		_particle_buffer_rid = RID()
		_particle_count = 0
		_active_particle_count = 0
		_dispatch_particle_limit = 0

	var view_reports: Array[Dictionary] = []
	if retiring_all:
		var view_keys: Array = _view_uniform_sets.keys()
		for vk: Variant in view_keys:
			var entry: Dictionary = _view_uniform_sets[vk] as Dictionary
			var v_gen: int = int(entry.get("generation", -1))
			if v_gen > 0:
				if _rd != null:
					view_reports.append(_lifetime.retire(_rd, v_gen) if _direct_rd_mode else _lifetime.retire_on_render_thread(_rd, v_gen))
				else:
					view_reports.append(_lifetime.retire(null, v_gen))
		_view_uniform_sets.clear()
	elif retiring_screen and not matched_size_keys.is_empty():
		var erase_vkeys: Array = []
		for vk: Variant in _view_uniform_sets.keys():
			var entry: Dictionary = _view_uniform_sets[vk] as Dictionary
			var v_size: Vector2i = entry.get("size", Vector2i.ZERO) as Vector2i
			if matched_size_keys.has(v_size) or int(entry.get("generation", -1)) == generation:
				var v_gen: int = int(entry.get("generation", -1))
				if v_gen > 0:
					if _rd != null:
						view_reports.append(_lifetime.retire(_rd, v_gen) if _direct_rd_mode else _lifetime.retire_on_render_thread(_rd, v_gen))
					else:
						view_reports.append(_lifetime.retire(null, v_gen))
				erase_vkeys.append(vk)
		for ek: Variant in erase_vkeys:
			_view_uniform_sets.erase(ek)
	else:
		var erase_keys: Array = []
		for vk: Variant in _view_uniform_sets.keys():
			var entry: Dictionary = _view_uniform_sets[vk] as Dictionary
			if int(entry.get("generation", -1)) == generation:
				erase_keys.append(vk)
		for ek: Variant in erase_keys:
			_view_uniform_sets.erase(ek)

	# 3. Wait for any in-flight readbacks to finish before freeing GPU resources
	_wait_inflight_readbacks()

	# 4. Clear local handles & size cache entries for retired generations
	if retiring_all:
		_size_caches.clear()
		_clear_screen_handles()
		_screen_generation = 0
	elif retiring_screen:
		for sk: Vector2i in matched_size_keys:
			_size_caches.erase(sk)
		if _size_caches.is_empty():
			_clear_screen_handles()
			_screen_generation = 0
		elif not _size_caches.has(_cached_size):
			_activate_most_recent_size_cache()

	if retiring_static:
		_clear_static_handles()
		_static_generation = 0

	# 5. Release owned RIDs on render thread (or directly when using a local RD) in dependency-reverse order
	var rd_ref: RenderingDevice = _rd
	var report: Dictionary = {}
	if rd_ref != null:
		report = _lifetime.retire(rd_ref, generation) if _direct_rd_mode else _lifetime.retire_on_render_thread(rd_ref, generation)
	else:
		report = _lifetime.retire(null, generation)

	if retiring_all:
		_lifetime.clear_borrowed_rids()

	report["view_retire_reports"] = view_reports.size()
	report["inflight_readbacks_remaining"] = _inflight_readbacks
	return report


func cleanup() -> void:
	if _is_cleaned_up:
		return
	_is_cleaned_up = true
	_dispatch_suspended = true
	retire(-1)
	_rd = null


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		if _is_cleaned_up:
			return
		_is_cleaned_up = true
		_dispatch_suspended = true
		_shaders_ready = false
		_particle_buffer_rid = RID()
		_particle_count = 0
		_active_particle_count = 0
		_dispatch_particle_limit = 0
		_size_caches.clear()
		_view_uniform_sets.clear()
		_atomic_depth_buf = RID()
		_atomic_thick_buf = RID()
		_atomic_foam_buf = RID()
		_depth_tex_a = RID()
		_depth_tex_b = RID()
		_thick_foam_tex = RID()
		_color_ping_tex = RID()
		_color_pong_tex = RID()
		_cached_size = Vector2i.ZERO
		_color_copy_pipeline = RID()
		_splat_pipeline = RID()
		_blur_pipeline = RID()
		_composite_pipeline = RID()
		_linear_sampler = RID()
		_nearest_sampler = RID()
		_camera_ubo = RID()
		_color_copy_shader = RID()
		_splat_shader = RID()
		_blur_shader = RID()
		_composite_shader = RID()
		var rd_ref: RenderingDevice = _rd
		_rd = null
		if _lifetime != null:
			var remaining: Array = _lifetime.extract_all_ordered_entries()
			if rd_ref != null and not remaining.is_empty():
				RdLifetime._free_ordered_entries_static(rd_ref, remaining)


func _wait_inflight_readbacks() -> void:
	var guard: int = 0
	while _inflight_readbacks > 0 and guard < 64:
		guard += 1
		if _rd != null:
			_rd.barrier(RenderingDevice.BARRIER_MASK_ALL_BARRIERS)
		OS.delay_usec(100)
	if _inflight_readbacks > 0:
		_inflight_readbacks = 0


func _clear_screen_handles() -> void:
	_atomic_depth_buf = RID()
	_atomic_thick_buf = RID()
	_atomic_foam_buf = RID()
	_depth_tex_a = RID()
	_depth_tex_b = RID()
	_thick_foam_tex = RID()
	_color_ping_tex = RID()
	_color_pong_tex = RID()
	_cached_size = Vector2i.ZERO


func _clear_static_handles() -> void:
	_color_copy_pipeline = RID()
	_splat_pipeline = RID()
	_blur_pipeline = RID()
	_composite_pipeline = RID()
	_linear_sampler = RID()
	_nearest_sampler = RID()
	_camera_ubo = RID()
	_color_copy_shader = RID()
	_splat_shader = RID()
	_blur_shader = RID()
	_composite_shader = RID()


func _initialize_render_resources() -> void:
	if _is_cleaned_up or _dispatch_suspended or _shaders_ready:
		return
	_rd = RenderingServer.get_rendering_device()
	if _rd == null:
		return

	_static_generation = _lifetime.acquire_epoch()

	_color_copy_shader = _compile_compute_shader("res://shaders/fluid_color_copy.glsl")
	_splat_shader = _compile_compute_shader("res://shaders/fluid_depth_splat.glsl")
	_blur_shader = _compile_compute_shader("res://shaders/fluid_bilateral_blur.glsl")
	_composite_shader = _compile_compute_shader("res://shaders/fluid_composite.glsl")

	if _color_copy_shader.is_valid():
		_lifetime.track_rid(RdLifetime.CATEGORY_SHADER, _color_copy_shader, _static_generation)
	if _splat_shader.is_valid():
		_lifetime.track_rid(RdLifetime.CATEGORY_SHADER, _splat_shader, _static_generation)
	if _blur_shader.is_valid():
		_lifetime.track_rid(RdLifetime.CATEGORY_SHADER, _blur_shader, _static_generation)
	if _composite_shader.is_valid():
		_lifetime.track_rid(RdLifetime.CATEGORY_SHADER, _composite_shader, _static_generation)

	if (
		not _color_copy_shader.is_valid() or
		not _splat_shader.is_valid() or
		not _blur_shader.is_valid() or
		not _composite_shader.is_valid()
	):
		push_error("FluidCompositorEffect: Failed to compile one or more SSFR compute shaders.")
		_lifetime.retire(_rd, _static_generation)
		_clear_static_handles()
		_static_generation = 0
		return

	_color_copy_pipeline = _rd.compute_pipeline_create(_color_copy_shader)
	_splat_pipeline = _rd.compute_pipeline_create(_splat_shader)
	_blur_pipeline = _rd.compute_pipeline_create(_blur_shader)
	_composite_pipeline = _rd.compute_pipeline_create(_composite_shader)

	_lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, _color_copy_pipeline, _static_generation)
	_lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, _splat_pipeline, _static_generation)
	_lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, _blur_pipeline, _static_generation)
	_lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, _composite_pipeline, _static_generation)

	var linear_state: RDSamplerState = RDSamplerState.new()
	linear_state.min_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	linear_state.mag_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	linear_state.repeat_u = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	linear_state.repeat_v = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	_linear_sampler = _rd.sampler_create(linear_state)
	_lifetime.track_rid(RdLifetime.CATEGORY_SAMPLER, _linear_sampler, _static_generation)

	var nearest_state: RDSamplerState = RDSamplerState.new()
	nearest_state.min_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
	nearest_state.mag_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
	nearest_state.repeat_u = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	nearest_state.repeat_v = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	_nearest_sampler = _rd.sampler_create(nearest_state)
	_lifetime.track_rid(RdLifetime.CATEGORY_SAMPLER, _nearest_sampler, _static_generation)

	# CameraUBO: 4 mat4 (256 bytes) + 3 vec4 (48 bytes) = 304 bytes
	var init_ubo: PackedByteArray = PackedByteArray()
	init_ubo.resize(304)
	_camera_ubo = _rd.uniform_buffer_create(304, init_ubo)
	_lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, _camera_ubo, _static_generation)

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


func _is_generation_in_size_cache(gen: int) -> bool:
	for sk: Variant in _size_caches.keys():
		var entry: Dictionary = _size_caches[sk] as Dictionary
		if int(entry.get("generation", -1)) == gen:
			return true
	return false


func _activate_size_cache_entry(entry: Dictionary) -> void:
	_cached_size = entry["size"] as Vector2i
	_screen_generation = int(entry["generation"])
	_atomic_depth_buf = entry["atomic_depth_buf"] as RID
	_atomic_thick_buf = entry["atomic_thick_buf"] as RID
	_atomic_foam_buf = entry["atomic_foam_buf"] as RID
	_depth_tex_a = entry["depth_tex_a"] as RID
	_depth_tex_b = entry["depth_tex_b"] as RID
	_thick_foam_tex = entry["thick_foam_tex"] as RID
	_color_ping_tex = entry["color_ping_tex"] as RID
	_color_pong_tex = entry["color_pong_tex"] as RID


func _activate_most_recent_size_cache() -> void:
	var best_tick: int = -1
	var best_entry: Dictionary = {}
	for sk: Variant in _size_caches.keys():
		var entry: Dictionary = _size_caches[sk] as Dictionary
		var t: int = int(entry.get("last_used_tick", 0))
		if t > best_tick:
			best_tick = t
			best_entry = entry
	if best_entry.is_empty():
		_clear_screen_handles()
		_screen_generation = 0
	else:
		_activate_size_cache_entry(best_entry)


func _evict_size_cache_key(evict_size: Vector2i) -> void:
	if not _size_caches.has(evict_size):
		return
	var evict_entry: Dictionary = _size_caches[evict_size] as Dictionary
	var erase_vkeys: Array = []
	for vk: Variant in _view_uniform_sets.keys():
		var v_entry: Dictionary = _view_uniform_sets[vk] as Dictionary
		if (v_entry.get("size", Vector2i.ZERO) as Vector2i) == evict_size:
			var v_gen: int = int(v_entry.get("generation", -1))
			if v_gen > 0:
				_lifetime.retire(_rd, v_gen)
			erase_vkeys.append(vk)
	for ek: Variant in erase_vkeys:
		_view_uniform_sets.erase(ek)

	var evict_gen: int = int(evict_entry.get("generation", -1))
	if evict_gen > 0:
		_lifetime.retire(_rd, evict_gen)
	_size_caches.erase(evict_size)
	_screen_cache_evictions += 1


func _allocate_screen_entry_rids(size: Vector2i) -> Dictionary:
	var pixel_count: int = maxi(size.x * size.y, 1)
	var ssbo_bytes: int = pixel_count * 4
	var atomic_depth_buf: RID = _rd.storage_buffer_create(ssbo_bytes)
	var atomic_thick_buf: RID = _rd.storage_buffer_create(ssbo_bytes)
	var atomic_foam_buf: RID = _rd.storage_buffer_create(ssbo_bytes)

	var depth_fmt: RDTextureFormat = RDTextureFormat.new()
	depth_fmt.width = size.x
	depth_fmt.height = size.y
	depth_fmt.format = RenderingDevice.DATA_FORMAT_R32_SFLOAT
	depth_fmt.usage_bits = RenderingDevice.TEXTURE_USAGE_STORAGE_BIT | RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT
	var depth_tex_a: RID = _rd.texture_create(depth_fmt, RDTextureView.new())
	var depth_tex_b: RID = _rd.texture_create(depth_fmt, RDTextureView.new())

	var tf_fmt: RDTextureFormat = RDTextureFormat.new()
	tf_fmt.width = size.x
	tf_fmt.height = size.y
	tf_fmt.format = RenderingDevice.DATA_FORMAT_R16G16_SFLOAT
	tf_fmt.usage_bits = RenderingDevice.TEXTURE_USAGE_STORAGE_BIT | RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT
	var thick_foam_tex: RID = _rd.texture_create(tf_fmt, RDTextureView.new())

	var color_fmt: RDTextureFormat = RDTextureFormat.new()
	color_fmt.width = size.x
	color_fmt.height = size.y
	color_fmt.format = RenderingDevice.DATA_FORMAT_R16G16B16A16_SFLOAT
	color_fmt.usage_bits = (
		RenderingDevice.TEXTURE_USAGE_STORAGE_BIT |
		RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT
	)
	var color_ping_tex: RID = _rd.texture_create(color_fmt, RDTextureView.new())
	var color_pong_tex: RID = _rd.texture_create(color_fmt, RDTextureView.new())

	return {
		"atomic_depth_buf": atomic_depth_buf,
		"atomic_thick_buf": atomic_thick_buf,
		"atomic_foam_buf": atomic_foam_buf,
		"depth_tex_a": depth_tex_a,
		"depth_tex_b": depth_tex_b,
		"thick_foam_tex": thick_foam_tex,
		"color_ping_tex": color_ping_tex,
		"color_pong_tex": color_pong_tex,
	}


func _create_view_uniform_sets(color_image: RID, depth_image: RID, comp_out_tex: RID) -> Dictionary:
	# Pass 0 copy: reads borrowed color_image via sampler2D, writes owned _color_ping_tex via image2D
	var copy_uniforms: Array[RDUniform] = [
		_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 0, [_nearest_sampler, color_image]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [_color_ping_tex])
	]
	var copy_set: RID = _rd.uniform_set_create(copy_uniforms, _color_copy_shader, 0)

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
	var splat_set: RID = _rd.uniform_set_create(splat_uniforms, _splat_shader, 0)

	var blur_h_uniforms: Array[RDUniform] = [
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 0, [_depth_tex_a]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [_depth_tex_b])
	]
	var blur_v_uniforms: Array[RDUniform] = [
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 0, [_depth_tex_b]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [_depth_tex_a])
	]
	var blur_h_set: RID = _rd.uniform_set_create(blur_h_uniforms, _blur_shader, 0)
	var blur_v_set: RID = _rd.uniform_set_create(blur_v_uniforms, _blur_shader, 0)

	# Pass 3 composite: reads owned _color_ping_tex (sampler2D), writes comp_out_tex (never same texture!)
	var comp_uniforms: Array[RDUniform] = [
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, [_camera_ubo]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 1, [_depth_tex_a]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 2, [_thick_foam_tex]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 3, [_linear_sampler, _color_ping_tex]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 4, [_nearest_sampler, depth_image]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 5, [comp_out_tex])
	]
	var comp_set: RID = _rd.uniform_set_create(comp_uniforms, _composite_shader, 0)

	return {
		"copy": copy_set,
		"splat": splat_set,
		"blur_h": blur_h_set,
		"blur_v": blur_v_set,
		"comp": comp_set,
	}


func _ensure_screen_resources(size: Vector2i, epoch: int) -> void:
	if _size_caches.has(size):
		var cached: Dictionary = _size_caches[size] as Dictionary
		var d_a: RID = cached.get("depth_tex_a", RID()) as RID
		var c_ping: RID = cached.get("color_ping_tex", RID()) as RID
		var c_pong: RID = cached.get("color_pong_tex", RID()) as RID
		if d_a.is_valid() and c_ping.is_valid() and c_pong.is_valid():
			_cache_lru_tick += 1
			cached["last_used_tick"] = _cache_lru_tick
			_activate_size_cache_entry(cached)
			_screen_cache_hits += 1
			return
		_evict_size_cache_key(size)

	# Evict least-recently-used viewport size ONLY when cache exceeds MAX_CACHED_SIZES
	while _size_caches.size() >= MAX_CACHED_SIZES:
		var lru_size: Vector2i = Vector2i.ZERO
		var lru_tick: int = 1 << 62
		for sk: Variant in _size_caches.keys():
			var s_entry: Dictionary = _size_caches[sk] as Dictionary
			var t: int = int(s_entry.get("last_used_tick", 0))
			if t < lru_tick:
				lru_tick = t
				lru_size = sk as Vector2i
		if lru_size == Vector2i.ZERO:
			break
		_evict_size_cache_key(lru_size)

	var entry_gen: int = epoch
	if entry_gen <= 0 or _is_generation_in_size_cache(entry_gen):
		entry_gen = _lifetime.acquire_epoch()

	var rids: Dictionary = _allocate_screen_entry_rids(size)
	var atomic_depth_buf: RID = rids["atomic_depth_buf"] as RID
	var atomic_thick_buf: RID = rids["atomic_thick_buf"] as RID
	var atomic_foam_buf: RID = rids["atomic_foam_buf"] as RID
	var depth_tex_a: RID = rids["depth_tex_a"] as RID
	var depth_tex_b: RID = rids["depth_tex_b"] as RID
	var thick_foam_tex: RID = rids["thick_foam_tex"] as RID
	var color_ping_tex: RID = rids["color_ping_tex"] as RID
	var color_pong_tex: RID = rids["color_pong_tex"] as RID

	_lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, atomic_depth_buf, entry_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, atomic_thick_buf, entry_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, atomic_foam_buf, entry_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, depth_tex_a, entry_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, depth_tex_b, entry_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, thick_foam_tex, entry_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, color_ping_tex, entry_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, color_pong_tex, entry_gen)

	_cache_lru_tick += 1
	var new_entry: Dictionary = {
		"size": size,
		"generation": entry_gen,
		"last_used_tick": _cache_lru_tick,
		"atomic_depth_buf": atomic_depth_buf,
		"atomic_thick_buf": atomic_thick_buf,
		"atomic_foam_buf": atomic_foam_buf,
		"depth_tex_a": depth_tex_a,
		"depth_tex_b": depth_tex_b,
		"thick_foam_tex": thick_foam_tex,
		"color_ping_tex": color_ping_tex,
		"color_pong_tex": color_pong_tex,
	}
	_size_caches[size] = new_entry
	_screen_alloc_count += 1
	_activate_size_cache_entry(new_entry)


func _get_or_create_view_sets(
	view: int,
	color_image: RID,
	depth_image: RID,
	size: Vector2i,
	can_write_back_storage: bool
) -> Dictionary:
	var comp_out_tex: RID = color_image if can_write_back_storage else _color_pong_tex
	var view_key: String = "%d:%dx%d" % [view, size.x, size.y]

	if _view_uniform_sets.has(view_key):
		var existing: Dictionary = _view_uniform_sets[view_key] as Dictionary
		if (
			existing.get("color", RID()) == color_image and
			existing.get("depth", RID()) == depth_image and
			existing.get("particle", RID()) == _particle_buffer_rid and
			existing.get("size", Vector2i.ZERO) == size and
			existing.get("comp_out", RID()) == comp_out_tex and
			existing.get("ping", RID()) == _color_ping_tex
		):
			_view_set_cache_hits += 1
			return existing
		var old_gen: int = int(existing.get("generation", -1))
		if old_gen > 0:
			_lifetime.retire(_rd, old_gen)
		_view_uniform_sets.erase(view_key)

	var view_gen: int = _lifetime.acquire_epoch()
	var sets: Dictionary = _create_view_uniform_sets(color_image, depth_image, comp_out_tex)
	var copy_set: RID = sets["copy"] as RID
	var splat_set: RID = sets["splat"] as RID
	var blur_h_set: RID = sets["blur_h"] as RID
	var blur_v_set: RID = sets["blur_v"] as RID
	var comp_set: RID = sets["comp"] as RID
	_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, copy_set, view_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, splat_set, view_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, blur_h_set, view_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, blur_v_set, view_gen)
	_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, comp_set, view_gen)

	var new_entry: Dictionary = {
		"generation": view_gen,
		"color": color_image,
		"depth": depth_image,
		"particle": _particle_buffer_rid,
		"size": size,
		"comp_out": comp_out_tex,
		"ping": _color_ping_tex,
		"copy": copy_set,
		"splat": splat_set,
		"blur_h": blur_h_set,
		"blur_v": blur_v_set,
		"comp": comp_set
	}
	_view_uniform_sets[view_key] = new_entry
	_view_set_alloc_count += 1
	return new_entry


func _pack_projection(p: Projection) -> PackedFloat32Array:
	var out: PackedFloat32Array = PackedFloat32Array()
	out.resize(16)
	var cols: Array[Vector4] = [p.x, p.y, p.z, p.w]
	for c: int in range(4):
		out[c * 4 + 0] = cols[c].x
		out[c * 4 + 1] = cols[c].y
		out[c * 4 + 2] = cols[c].z
		out[c * 4 + 3] = cols[c].w
	return out


func _pack_transform3d(t: Transform3D) -> PackedFloat32Array:
	var p: Projection = Projection(t)
	return _pack_projection(p)


func _update_camera_ubo(render_scene_data: RenderSceneDataRD, view_index: int) -> void:
	var cam_transform: Transform3D = render_scene_data.get_cam_transform()
	var view_mat: Transform3D = cam_transform.affine_inverse()
	var proj_mat: Projection = render_scene_data.get_view_projection(view_index)
	var inv_proj_mat: Projection = proj_mat.inverse()

	var floats: PackedFloat32Array = PackedFloat32Array()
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
	var u: RDUniform = RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	for item: Variant in ids:
		u.add_id(item as RID)
	return u


func _render_callback(p_effect_callback_type: int, p_render_data: RenderData) -> void:
	if _is_cleaned_up or _dispatch_suspended:
		return
	if p_effect_callback_type != EFFECT_CALLBACK_TYPE_POST_OPAQUE:
		return
	# Fast early-out: 0 compute dispatches, 0 barriers, 0 texture copies when no live fluid particles exist
	if not _particle_buffer_rid.is_valid() or _active_particle_count <= 0 or _dispatch_particle_limit <= 0:
		_skipped_idle_callbacks += 1
		return
	if not _shaders_ready:
		_initialize_render_resources()
	if _is_cleaned_up or _dispatch_suspended or not _shaders_ready or _rd == null:
		return

	var render_scene_buffers: RenderSceneBuffersRD = p_render_data.get_render_scene_buffers() as RenderSceneBuffersRD
	var render_scene_data: RenderSceneDataRD = p_render_data.get_render_scene_data() as RenderSceneDataRD
	if render_scene_buffers == null or render_scene_data == null:
		return

	var size: Vector2i = render_scene_buffers.get_internal_size()
	if size.x <= 0 or size.y <= 0:
		return
	if skip_small_viewports and (size.x < min_viewport_width or size.y < mini(min_viewport_width / 2, 320)):
		_skipped_small_viewport_callbacks += 1
		return

	var view_count: int = render_scene_buffers.get_view_count()
	var total_pixels: int = size.x * size.y
	var pixel_groups: int = int(ceil(float(total_pixels) / 64.0))
	var dispatch_count: int = _dispatch_particle_limit
	var particle_groups: int = int(ceil(float(dispatch_count) / 64.0))
	var tile_x: int = int(ceil(float(size.x) / 8.0))
	var tile_y: int = int(ceil(float(size.y) / 8.0))

	var enable_copy: bool = bool(_stage_config.get("enable_color_copy", true))
	var enable_splat: bool = bool(_stage_config.get("enable_splat", true))
	var enable_blur: bool = bool(_stage_config.get("enable_blur", true))
	var enable_comp: bool = bool(_stage_config.get("enable_composite", true))
	var copy_mode: int = int(_stage_config.get("color_copy_mode", 0))
	var did_dispatch: bool = false

	for view: int in range(view_count):
		var color_image: RID = render_scene_buffers.get_color_layer(view)
		var depth_image: RID = render_scene_buffers.get_depth_layer(view)
		if not color_image.is_valid() or not depth_image.is_valid():
			continue

		_lifetime.register_borrowed_rid(color_image)
		_lifetime.register_borrowed_rid(depth_image)

		var acq: Dictionary = acquire(view, size, color_image, 0)
		if str(acq.get("status", "unsupported")) != "ok":
			# Unsupported color layer capability: skip pass cleanly without error/crash
			continue

		var can_write_back_storage: bool = bool(acq.get("can_write_back_storage", false))
		_update_camera_ubo(render_scene_data, view)
		var view_sets: Dictionary = _get_or_create_view_sets(
			view, color_image, depth_image, size, can_write_back_storage
		)
		did_dispatch = true

		# Pass 0: Compute-based sampler2D color copy to owned ping texture
		if enable_copy:
			var pc_copy: PackedByteArray = PackedByteArray()
			pc_copy.resize(16)
			pc_copy.encode_s32(0, size.x)
			pc_copy.encode_s32(4, size.y)
			pc_copy.encode_s32(8, copy_mode)
			pc_copy.encode_s32(12, 0)

			var cl_copy: int = _rd.compute_list_begin()
			_rd.compute_list_bind_compute_pipeline(cl_copy, _color_copy_pipeline)
			_rd.compute_list_bind_uniform_set(cl_copy, view_sets["copy"] as RID, 0)
			_rd.compute_list_set_push_constant(cl_copy, pc_copy, pc_copy.size())
			_rd.compute_list_dispatch(cl_copy, tile_x, tile_y, 1)
			_rd.compute_list_end()

		# Pass 1: Splat (mode 0 clear -> mode 1 splat -> mode 2 resolve)
		if enable_splat:
			var pc_clear: PackedByteArray = PackedByteArray()
			pc_clear.resize(32)
			pc_clear.encode_u32(0, 0)
			pc_clear.encode_u32(4, size.x)
			pc_clear.encode_u32(8, size.y)
			pc_clear.encode_u32(12, dispatch_count)
			pc_clear.encode_float(16, particle_radius)

			var pc_splat: PackedByteArray = pc_clear.duplicate()
			pc_splat.encode_u32(0, 1)

			var pc_resolve: PackedByteArray = pc_clear.duplicate()
			pc_resolve.encode_u32(0, 2)

			var cl: int = _rd.compute_list_begin()
			_rd.compute_list_bind_compute_pipeline(cl, _splat_pipeline)
			_rd.compute_list_bind_uniform_set(cl, view_sets["splat"] as RID, 0)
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
		if enable_blur:
			var pc_blur_h: PackedByteArray = PackedByteArray()
			pc_blur_h.resize(32)
			pc_blur_h.encode_s32(0, 1)
			pc_blur_h.encode_s32(4, 0)
			pc_blur_h.encode_s32(8, size.x)
			pc_blur_h.encode_s32(12, size.y)
			pc_blur_h.encode_float(16, bilateral_radius)
			pc_blur_h.encode_float(20, bilateral_spatial_sigma)
			pc_blur_h.encode_float(24, bilateral_range_threshold)

			var pc_blur_v: PackedByteArray = pc_blur_h.duplicate()
			pc_blur_v.encode_s32(0, 0)
			pc_blur_v.encode_s32(4, 1)

			var cl_blur: int = _rd.compute_list_begin()
			_rd.compute_list_bind_compute_pipeline(cl_blur, _blur_pipeline)
			_rd.compute_list_bind_uniform_set(cl_blur, view_sets["blur_h"] as RID, 0)
			_rd.compute_list_set_push_constant(cl_blur, pc_blur_h, pc_blur_h.size())
			_rd.compute_list_dispatch(cl_blur, tile_x, tile_y, 1)
			_rd.compute_list_add_barrier(cl_blur)

			_rd.compute_list_bind_uniform_set(cl_blur, view_sets["blur_v"] as RID, 0)
			_rd.compute_list_set_push_constant(cl_blur, pc_blur_v, pc_blur_v.size())
			_rd.compute_list_dispatch(cl_blur, tile_x, tile_y, 1)
			_rd.compute_list_end()

		# Pass 3: SSFR Composite (reads owned ping texture, writes separate output texture)
		if enable_comp:
			var pc_comp: PackedByteArray = PackedByteArray()
			pc_comp.resize(16)
			pc_comp.encode_s32(0, size.x)
			pc_comp.encode_s32(4, size.y)
			pc_comp.encode_float(8, foam_strength)
			pc_comp.encode_float(12, 1.0 if fog_enabled else 0.0)

			var cl_comp: int = _rd.compute_list_begin()
			_rd.compute_list_bind_compute_pipeline(cl_comp, _composite_pipeline)
			_rd.compute_list_bind_uniform_set(cl_comp, view_sets["comp"] as RID, 0)
			_rd.compute_list_set_push_constant(cl_comp, pc_comp, pc_comp.size())
			_rd.compute_list_dispatch(cl_comp, tile_x, tile_y, 1)
			_rd.compute_list_end()

	if did_dispatch:
		_dispatched_frames += 1

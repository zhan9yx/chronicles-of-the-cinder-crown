@tool
@icon("res://addons/sunshine_clouds_2/CloudsDriverIcon.svg")
extends Node
class_name SunshineCloudsDriverGD

## Optional scene-tree driver for standalone SunshineCloudsGD usage.
## Note: In Chronicles of the Cinder Crown runtime worlds, SeedSunshineCloudsBridge
## drives SunshineCloudsGD directly from SeedLightingFrame (single-writer SSOT).

@export var update_continuously: bool = false:
	get:
		return update_continuously
	set(value):
		update_continuously = value
		retrieve_texture_data()

@export_tool_button("Generate Clouds Resource", "Add") var generate_action = build_new_clouds

@export_group("Compositor Resource")
@export var clouds_resource: SunshineCloudsGD:
	get:
		return clouds_resource
	set(value):
		clouds_res_removed()
		clouds_resource = value
		clouds_res_added()
@export_group("Optional World Environment")
@export var ambience_sample_environment: Environment
@export_group("Light Controls")
@export var tracked_directional_lights: Array[DirectionalLight3D] = []:
	get:
		return tracked_directional_lights
	set(value):
		tracked_directional_lights = value
		retrieve_texture_data()

@export var tracked_directional_light_shadow_steps: Array[int] = []:
	get:
		return tracked_directional_light_shadow_steps
	set(value):
		tracked_directional_light_shadow_steps = value
		retrieve_texture_data()

@export var tracked_point_lights: Array[OmniLight3D] = []:
	get:
		return tracked_point_lights
	set(value):
		tracked_point_lights = value
		retrieve_texture_data()

@export var tracked_point_effectors: Array[SunshineCloudsEffector] = []:
	get:
		return tracked_point_effectors
	set(value):
		tracked_point_effectors = value
		retrieve_texture_data()

@export var directional_light_power_multiplier: float = 1.0
@export var point_light_power_multiplier: float = 1.0
@export_group("Wind Controls")
@export var origin_offset: Vector3 = Vector3.ZERO
@export var wind_direction: Vector3 = Vector3(1.0, 0.0, 1.0)
@export var extra_large_structures_wind_speed: float = 140.0
@export var large_structures_wind_speed: float = 100.0
@export var medium_structures_wind_speed: float = 40.0
@export var small_structures_wind_speed: float = 12.0
@export_group("Internal Use")
var extra_large_clouds_pos: Vector3 = Vector3.ZERO
var large_clouds_pos: Vector3 = Vector3.ZERO
var medium_clouds_pos: Vector3 = Vector3.ZERO
var small_clouds_pos: Vector3 = Vector3.ZERO

var _extralarge_clouds_domain: float = 0.0
var _large_clouds_domain: float = 0.0
var _medium_clouds_domain: float = 0.0
var _small_clouds_domain: float = 0.0
var _updating_settings: bool = false

var _dir_data_cache: Array[Vector4] = []
var _point_data_cache: Array[Vector4] = []
var _effector_data_cache: Array[Vector4] = []


static func _apply_lights_data_static(
	effect_ref: SunshineCloudsGD,
	dir_data: Array[Vector4],
	point_data: Array[Vector4],
	effector_data: Array[Vector4]
) -> void:
	if effect_ref == null or effect_ref.is_cleaned_up():
		return
	effect_ref.directional_lights_data = dir_data
	effect_ref.point_lights_data = point_data
	effect_ref.point_effector_data = effector_data
	effect_ref.lights_updated = true


func _ready() -> void:
	if SunshineCloudsGD.is_headless_environment():
		update_continuously = false
		return
	if update_continuously:
		if clouds_resource == null:
			update_continuously = false
			return
		call_deferred("retrieve_texture_data")


func _process(delta: float) -> void:
	if SunshineCloudsGD.is_headless_environment():
		return
	if clouds_resource != null and not clouds_resource.is_cleaned_up():
		clouds_resource.current_time = wrapf(
			clouds_resource.current_time + delta * clouds_resource.dither_speed,
			0.0,
			maxf(clouds_resource.dither_speed * 64.0, 1.0)
		)
		if update_continuously:
			_updating_settings = false
			extra_large_clouds_pos = wrap_vector(extra_large_clouds_pos + wind_direction * extra_large_structures_wind_speed * delta, _extralarge_clouds_domain)
			large_clouds_pos = wrap_vector(large_clouds_pos + wind_direction * large_structures_wind_speed * delta, _large_clouds_domain)
			medium_clouds_pos = wrap_vector(medium_clouds_pos + wind_direction * medium_structures_wind_speed * delta, _medium_clouds_domain)
			small_clouds_pos = wrap_vector(small_clouds_pos + ((wind_direction * small_structures_wind_speed) + (Vector3.UP * absf(small_structures_wind_speed))) * delta, _small_clouds_domain)

			clouds_resource.origin_offset = origin_offset
			clouds_resource.extra_large_scale_clouds_position = origin_offset + extra_large_clouds_pos
			clouds_resource.large_scale_clouds_position = origin_offset + large_clouds_pos
			clouds_resource.medium_scale_clouds_position = origin_offset + medium_clouds_pos
			clouds_resource.detail_clouds_position = origin_offset + small_clouds_pos
			clouds_resource.wind_direction = wind_direction

			if clouds_resource.use_environment_fog > 0.0 and ambience_sample_environment != null:
				clouds_resource.sampled_environment_fog_color = ambience_sample_environment.fog_light_color

			if (
				tracked_directional_lights.size() * 2 != _dir_data_cache.size()
				or tracked_point_lights.size() * 2 != _point_data_cache.size()
				or tracked_directional_lights.size() != tracked_directional_light_shadow_steps.size()
			):
				retrieve_texture_data()
				return

			for i: int in range(tracked_directional_lights.size()):
				if tracked_directional_lights[i] == null:
					continue
				if direction_light_data_changed(tracked_directional_lights[i], tracked_directional_light_shadow_steps[i], _dir_data_cache[i * 2], _dir_data_cache[i * 2 + 1]):
					retrieve_texture_data()
					return

			for i: int in range(tracked_point_lights.size()):
				if tracked_point_lights[i] == null:
					continue
				if point_light_data_changed(tracked_point_lights[i], _point_data_cache[i * 2], _point_data_cache[i * 2 + 1]):
					retrieve_texture_data()
					return

			for i: int in range(tracked_point_effectors.size()):
				if tracked_point_effectors[i] == null:
					continue
				if point_effector_data_changed(tracked_point_effectors[i], _effector_data_cache[i * 2], _effector_data_cache[i * 2 + 1]):
					retrieve_texture_data()
					return
	else:
		update_continuously = false


func build_new_clouds() -> void:
	if SunshineCloudsGD.is_headless_environment() or not is_inside_tree():
		return
	var env: WorldEnvironment = recursively_find_env(get_tree().root)
	if env != null:
		if ambience_sample_environment == null:
			ambience_sample_environment = env.environment
		clouds_resource = SunshineCloudsGD.new()
		update_continuously = true


func clouds_res_removed() -> void:
	if clouds_resource != null and is_inside_tree():
		var env: WorldEnvironment = recursively_find_env(get_tree().root)
		if env != null and env.compositor != null:
			var effects: Array[CompositorEffect] = env.compositor.compositor_effects.duplicate()
			effects.erase(clouds_resource)
			env.compositor.compositor_effects = effects


func clouds_res_added() -> void:
	if SunshineCloudsGD.is_headless_environment():
		return
	if clouds_resource != null and is_inside_tree():
		var env: WorldEnvironment = recursively_find_env(get_tree().root)
		if env != null:
			if env.compositor == null:
				env.compositor = Compositor.new()
			var effects: Array[CompositorEffect] = env.compositor.compositor_effects.duplicate()
			if not effects.has(clouds_resource):
				effects.append(clouds_resource)
				env.compositor.compositor_effects = effects


func recursively_find_env(this_node: Node) -> WorldEnvironment:
	for child: Node in this_node.get_children():
		if child is WorldEnvironment:
			return child as WorldEnvironment
		var result: WorldEnvironment = recursively_find_env(child)
		if result != null:
			return result
	return null


func retrieve_texture_data() -> void:
	if _updating_settings or not is_inside_tree() or SunshineCloudsGD.is_headless_environment():
		return
	_updating_settings = true
	if clouds_resource != null and not clouds_resource.is_cleaned_up():
		_extralarge_clouds_domain = clouds_resource.extra_large_noise_scale * 0.5
		_large_clouds_domain = clouds_resource.large_noise_scale * 0.5
		_medium_clouds_domain = clouds_resource.medium_noise_scale * 0.5
		_small_clouds_domain = clouds_resource.small_noise_scale * 0.5

		var new_dir_data: Array[Vector4] = []
		var new_point_data: Array[Vector4] = []
		var new_effector_data: Array[Vector4] = []

		while tracked_directional_light_shadow_steps.size() < tracked_directional_lights.size():
			tracked_directional_light_shadow_steps.append(12)

		for i: int in range(tracked_directional_lights.size()):
			var light: DirectionalLight3D = tracked_directional_lights[i]
			if light != null and is_instance_valid(light):
				var look_dir: Vector3 = light.global_transform.basis.z.normalized()
				new_dir_data.append(Vector4(look_dir.x, look_dir.y, look_dir.z, float(tracked_directional_light_shadow_steps[i])))
				new_dir_data.append(Vector4(light.light_color.r, light.light_color.g, light.light_color.b, roundf(light.light_color.a * light.light_energy * directional_light_power_multiplier * 10.0) / 10.0))

		for i: int in range(tracked_point_lights.size()):
			var light: OmniLight3D = tracked_point_lights[i]
			if light != null and is_instance_valid(light):
				var light_pos: Vector3 = light.global_position
				new_point_data.append(Vector4(light_pos.x, light_pos.y, light_pos.z, light.omni_range))
				new_point_data.append(Vector4(light.light_color.r, light.light_color.g, light.light_color.b, roundf(light.light_color.a * light.light_energy * point_light_power_multiplier * 10.0) / 10.0))

		for i: int in range(tracked_point_effectors.size()):
			var node: SunshineCloudsEffector = tracked_point_effectors[i]
			if node != null and is_instance_valid(node):
				var node_pos: Vector3 = node.global_position
				new_effector_data.append(Vector4(node_pos.x, node_pos.y, node_pos.z, node.Radius))
				new_effector_data.append(Vector4(node.Power, 0.0, 0.0, 0.0))

		_dir_data_cache = new_dir_data.duplicate()
		_point_data_cache = new_point_data.duplicate()
		_effector_data_cache = new_effector_data.duplicate()

		RenderingServer.call_on_render_thread(
			_apply_lights_data_static.bind(clouds_resource, new_dir_data, new_point_data, new_effector_data)
		)
	_updating_settings = false


func wrap_vector(target: Vector3, domain_size: float) -> Vector3:
	if domain_size <= 0.0:
		return target
	if target.x > domain_size:
		target.x -= domain_size * 2.0
	elif target.x < -domain_size:
		target.x += domain_size * 2.0
	if target.y > domain_size:
		target.y -= domain_size * 2.0
	elif target.y < -domain_size:
		target.y += domain_size * 2.0
	if target.z > domain_size:
		target.z -= domain_size * 2.0
	elif target.z < -domain_size:
		target.z += domain_size * 2.0
	return target


func direction_light_data_changed(light: DirectionalLight3D, shadow_count: int, dir_data: Vector4, color_data: Vector4) -> bool:
	return (
		light.global_transform.basis.z.x != dir_data.x
		or light.global_transform.basis.z.y != dir_data.y
		or light.global_transform.basis.z.z != dir_data.z
		or float(shadow_count) != dir_data.w
		or light.light_color.r != color_data.x
		or light.light_color.g != color_data.y
		or light.light_color.b != color_data.z
		or roundf(light.light_color.a * light.light_energy * directional_light_power_multiplier * 10.0) / 10.0 != roundf(color_data.w * 10.0) / 10.0
	)


func point_light_data_changed(light: OmniLight3D, dir_data: Vector4, color_data: Vector4) -> bool:
	return (
		light.global_position.x != dir_data.x
		or light.global_position.y != dir_data.y
		or light.global_position.z != dir_data.z
		or light.omni_range != dir_data.w
		or light.light_color.r != color_data.x
		or light.light_color.g != color_data.y
		or light.light_color.b != color_data.z
		or roundf(light.light_color.a * light.light_energy * point_light_power_multiplier * 10.0) / 10.0 != roundf(color_data.w * 10.0) / 10.0
	)


func point_effector_data_changed(node: SunshineCloudsEffector, dir_data: Vector4, color_data: Vector4) -> bool:
	return (
		node.global_position.x != dir_data.x
		or node.global_position.y != dir_data.y
		or node.global_position.z != dir_data.z
		or node.Radius != dir_data.w
		or node.Power != color_data.x
	)

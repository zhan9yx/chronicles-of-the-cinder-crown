class_name WorldPresentationService
extends "res://scripts/world_services/world_service_base.gd"

## Service 10/11: Pure Godot presentation layer (lighting/style presets, weather
## visual state, atmosphere/compositor/audio presentation, camera mode, HUD sync).
##
## Presentation updates execute in `present(delta: float)` and must never mutate
## authoritative simulation state owned by Rust or peer simulation services.
##
## Migrates from seed_world_main.gd:
## - _init_atmosphere_and_vfx, _setup_compositor_effect, _publish_environment_frame,
##   _init_track_b6_audio_director, _update_hud_live, apply_visual_style_preset.

const VALID_STYLE_PRESETS: Array[String] = ["A", "B", "C"]

var _style_preset: String = "B"
var _weather_mode_id: String = "clear"
var _camera_first_person: bool = false
var _hud_visible: bool = true
var _presentation_root: Node3D = null
var _presented_frame_count: int = 0
var _accumulated_present_time_s: float = 0.0


func get_service_id() -> StringName:
	return &"world_presentation"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"presentation.style_preset",
		"presentation.weather_mode_id",
		"presentation.camera_first_person",
		"presentation.hud_visible",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray([
		"world_clock",
		"world_streaming",
		"world_character",
		"world_interaction",
	])


func set_style_preset(preset_code: String) -> String:
	var clean: String = preset_code.strip_edges().to_upper()
	if not VALID_STYLE_PRESETS.has(clean):
		clean = "B"
	_style_preset = clean
	return _style_preset


func get_style_preset() -> String:
	return _style_preset


func set_weather_mode(weather_id: String) -> void:
	var clean: String = weather_id.strip_edges().to_lower()
	if not clean.is_empty():
		_weather_mode_id = clean


func get_weather_mode() -> String:
	return _weather_mode_id


func set_camera_first_person(is_fp: bool) -> void:
	_camera_first_person = is_fp


func is_camera_first_person() -> bool:
	return _camera_first_person


func set_hud_visible(visible: bool) -> void:
	_hud_visible = visible


func get_presented_frame_count() -> int:
	return _presented_frame_count


func _on_configure(context: WorldContext) -> Error:
	_style_preset = set_style_preset(str(context.launch_config.get("visual_style_preset", "B")))
	_weather_mode_id = "clear"
	_camera_first_person = false
	_hud_visible = true
	_presented_frame_count = 0
	_accumulated_present_time_s = 0.0
	if context.world_root != null and is_instance_valid(context.world_root):
		_presentation_root = Node3D.new()
		_presentation_root.name = "WorldPresentationRoot"
		attach_owned_node(_presentation_root, context.world_root)
	return OK


func _on_present(delta: float) -> void:
	_presented_frame_count += 1
	_accumulated_present_time_s += delta


func _on_capture_state() -> Dictionary:
	return {
		"style_preset": _style_preset,
		"weather_mode_id": _weather_mode_id,
		"camera_first_person": _camera_first_person,
		"hud_visible": _hud_visible,
	}


func _on_restore_state(data: Dictionary) -> Error:
	var preset: String = str(data.get("style_preset", "B")).to_upper()
	if not VALID_STYLE_PRESETS.has(preset):
		return ERR_INVALID_DATA
	_style_preset = preset
	_weather_mode_id = str(data.get("weather_mode_id", "clear"))
	_camera_first_person = bool(data.get("camera_first_person", false))
	_hud_visible = bool(data.get("hud_visible", true))
	return OK


func _on_shutdown() -> void:
	_presentation_root = null

class_name WorldPresentationService
extends "res://scripts/world_services/world_service_base.gd"

## Service 10/11: Pure Godot presentation layer — lighting/style presets,
## weather visual state, atmosphere/compositor/audio/water presentation, vessel
## wind rig & helm, camera/conversation framing, input & HUD signal wiring, and
## direct v0.7 native visual tour lifecycle.
##
## Presentation updates execute in `present(delta: float)` and never duplicate
## authoritative simulation state owned by Rust or peer simulation services.

const FieldLoadout = preload("res://scripts/seed_field_loadout.gd")
const ConversationCamera = preload("res://scripts/seed_conversation_camera.gd")
const FixtureLighting = preload("res://scripts/seed_fixture_lighting.gd")
const LocalGeometry = preload("res://scripts/seed_local_geometry.gd")
const V5EnvironmentDiagnosticsScript = preload("res://scripts/v5_environment_diagnostics.gd")
const PassBudgetModelScript = preload("res://scripts/performance/pass_budget_model.gd")
const PerfTelemetryCollectorScript = preload("res://scripts/performance/perf_telemetry_collector.gd")

const VALID_STYLE_PRESETS: Array[String] = ["A", "B", "C"]
const V07_DEFAULT_STYLE_PRESET: String = "B"
const V07_STYLE_PRESET_ORDER: Array[String] = ["A", "B", "C"]
const TRACK_B6_AUDIO_DIRECTOR_PATH: String = "res://scripts/seed_audio_director.gd"
const V02_ATMOSPHERE_V2_PATH: String = "res://scripts/seed_atmosphere_weather_v2.gd"
const V02_VESSEL_WIND_RIG_PATH: String = "res://scripts/seed_vessel_wind_rig.gd"
const V07_VISUAL_TOUR_CONFIG_PATH: String = "res://data/visual_tour_v07.json"
const BIOME_RULES_PATH: String = "res://data/full_catalog_biome_rules.json"
const WildernessCompositionScript = preload("res://scripts/seed_wilderness_composition.gd")
const HUD_LIVE_THROTTLE_INTERVAL_USEC: int = 125000 # 8 Hz throttle when unchanged
const HUD_TELEMETRY_INTERVAL_USEC: int = 200000 # 5 Hz telemetry string refresh
const PERF_OVERLAY_REFRESH_INTERVAL_USEC: int = 250000 # 4 Hz opt-in overlay refresh
const PERF_RING_CAPACITY: int = 120

# M1-11 canonical state keys (single-owner: _style_preset IS _v7_style_preset_code)
var _style_preset: String = V07_DEFAULT_STYLE_PRESET
var _weather_mode_id: String = "clear"
var _camera_first_person: bool = false
var _hud_visible: bool = true
var _presentation_root: Node3D = null
var _presented_frame_count: int = 0
var _accumulated_present_time_s: float = 0.0

# Single-owner atmosphere, water, audio, lighting, vessel, camera & UI state
var _compositor_effect: FluidCompositorEffect = null
var _atmosphere_v2: Node3D = null
var _using_v02_atmosphere: bool = false
var _audio_director: Node = null
var _using_track_b6_audio: bool = false
var _vessel_wind_rig: Node3D = null
var _using_v02_vessel: bool = false
var _vessel_helm_ctrl: Node3D = null
var _using_v04_vessel_helm: bool = false
var _harbor_water_root: Node3D = null
var _harbor_water_mat: ShaderMaterial = null
var _waterfall_volume_mesh: MeshInstance3D = null
var _waterfall_volume_mat: ShaderMaterial = null
var _fixture_lighting: FixtureLighting = null
var _fixture_solar_deg: float = 90.0
var _conversation_camera: ConversationCamera = null

var _weather_index: int = 0
var _anomalous_weather_cycle_idx: int = 0
var _v5_aerial_sync_report: Dictionary = {}
var _v5_aerial_last_synced_signature: String = ""
var _v5_aerial_cache_dirty: bool = true
var _v5_water_last_synced_tier: String = ""
var _last_atmo_sun_elev_deg: float = -999.0
var _last_atmo_preset_id: String = ""
var _last_atmo_weather_index: int = -1
var _last_atmo_quality_tier: String = ""
var _sky_biome_cell: Vector2i = Vector2i.MAX
var _sky_biome_alpine: bool = false
var _sky_biome_context: Dictionary = {}
var _sub_biome_rules_cache: Dictionary = {}
var _biome_aliases_cache: Dictionary = {}
var _sub_biome_rules_loaded: bool = false

var _v7_style_override_active: bool = false
var _v7_active_ablation_id: String = "plus_ssil_sdfgi_volfog"
var _v7_lighting_controller: SeedLightingFrame = null
var _v7_ground_material_binding: SeedGroundMaterialBinding = null
var _v7_last_ground_bind_report: Dictionary = {}
var _v7_native_capture: SeedNativeVisualCapture = null
var _v7_visual_tour_active: bool = false
var _v7_visual_tour_external_poll: bool = false
var _v7_visual_tour_quit_on_done: bool = false
var _v7_last_tour_receipt: Dictionary = {}
var _v7_cli_tour_config: Dictionary = {}
var _v5_active_baseline_id: String = "noon_clear"
var _v5_last_environment_frame: Dictionary = {}
var _v5_last_environment_audit: Dictionary = {}
var _v5_streetwall_fixtures_registered: int = 0

var _cursor_locked: bool = false
var _footstep_accum: float = 0.0

# Dirty-check & throttle state for update_hud_live()
var _hud_live_last_usec: int = 0
var _hud_telemetry_last_usec: int = 0
var _hud_last_day: int = -1
var _hud_last_hour: int = -1
var _hud_last_min: int = -1
var _hud_last_district_id: String = ""
var _hud_last_weather_idx: int = -1
var _hud_last_turn_based: bool = false
var _hud_header_initialized: bool = false
var _hud_vitals_initialized: bool = false
var _hud_last_hp_q: int = -1
var _hud_last_max_hp_q: int = -1
var _hud_last_stamina_q: int = -1
var _hud_last_max_stamina_q: int = -1
var _hud_last_mana_q: int = -1
var _hud_last_max_mana_q: int = -1
var _hud_last_telemetry_key: Array = []
var _hud_live_updates_executed: int = 0
var _hud_live_updates_skipped: int = 0

# Live M4-02 rolling frame telemetry state (strict CPU / GPU separation)
var _perf_device_profile: Dictionary = {}
var _perf_cpu_ring: PackedFloat32Array = PackedFloat32Array()
var _perf_gpu_ring: PackedFloat32Array = PackedFloat32Array()
var _perf_frames_recorded: int = 0
var _perf_spikes_33ms: int = 0
var _perf_spikes_50ms: int = 0
var _perf_overlay_last_refresh_usec: int = 0
var _perf_last_live_receipt: Dictionary = {}

# Zero-GC reused Living Ecosystem 9-guild stimuli scratch state (WP-ECOLOGY-LIVE)
var _guild_treasure_nodes_scratch: Array = []
var _guild_chase_targets_scratch: Array = []
var _guild_perch_nodes_scratch: Array = []
var _guild_stimuli_scratch: Dictionary = {
	"day_phase01": 0.5,
	"hour": 12.0,
	"weather": "clear",
	"is_raining": false,
	"player_pos": Vector3.ZERO,
	"player_velocity": Vector3.ZERO,
	"player_speed": 0.0,
	"player_splashing": false,
	"threat_pos": null,
	"threat_level01": 0.0,
	"nearby_fire_pos": null,
	"nearby_water_pos": null,
	"insect_prey_pos": null,
	"treasure_nodes": [],
	"moving_chase_targets": [],
	"flower_or_perch_nodes": [],
}
var _guild_last_viewer_pos: Vector3 = Vector3.ZERO
var _guild_has_last_viewer_pos: bool = false
var _ecology_terrain_bound_id: int = 0
var _ecology_terrain_streamer_bound_id: int = 0
var _ecology_world_stream_bound_id: int = 0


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


# ------------------------------------------------------------------------------
# M1-11 Service Contract API
# ------------------------------------------------------------------------------

func set_style_preset(preset_code: String) -> String:
	var clean: String = preset_code.strip_edges().to_upper()
	if not VALID_STYLE_PRESETS.has(clean):
		clean = V07_DEFAULT_STYLE_PRESET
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


# ------------------------------------------------------------------------------
# Atmosphere, Compositor, Water, Audio & Vessel Presentation
# ------------------------------------------------------------------------------

func init_atmosphere_and_vfx() -> void:
	var w: Variant = _world()
	if w == null:
		return
	SeedLightingFrame.enable_native_atmosphere(w.world_env)
	if w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime):
		w._city_composition_runtime.configure_lighting_and_atmosphere(
			w,
			w.sun_light,
			w.world_env,
			fposmod(float(w._world_minutes) / 60.0, 24.0),
			build_current_weather_state(),
			str(w._quality_tier),
			{"update_tier": true, "telemetry_authority": true}
		)
	if _v7_lighting_controller == null:
		_v7_lighting_controller = SeedLightingFrame.new()
	_v7_lighting_controller.bind_targets(w.sun_light, w.world_env, w, w.get_viewport())

	if w.atmo_ctrl != null:
		w.atmo_ctrl.sun_azimuth_degrees = SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG
		w.atmo_ctrl.bind_targets(w.sun_light, w.world_env)
		w.atmo_ctrl.set_time_of_day(float(w._world_minutes) / (24.0 * 60.0))
		w.atmo_ctrl.set_weather(str(w.WEATHER_MODES[_weather_index]["id"]))
		_weather_mode_id = str(w.WEATHER_MODES[_weather_index]["id"])
		record_atmo_quantized_state(float(w._world_minutes) / (24.0 * 60.0))

	if w.weather_vol != null:
		var mill_center: Vector3 = w.hydro_anchor.global_position if w.hydro_anchor != null else Vector3(-4.0, 0.0, -2.0)
		var guild_pos: Vector3 = w.call("_get_district_pos", "guild_terrace", Vector3(-34.0, 11.2, -88.0)) as Vector3
		var wilds_pos: Vector3 = w.call("_get_district_pos", "wilds_camp", Vector3(64.0, 2.4, -22.0)) as Vector3
		w.weather_vol.configure_valley_mist(mill_center + Vector3(0.0, 2.2, 0.0), Vector3(36.0, 10.0, 36.0), 0.06, 0.38)
		w.weather_vol.register_thermal_plume("guild_forge", guild_pos + Vector3(-4.0, 0.2, -4.0), 260.0, true, 1.6, false)
		w.weather_vol.register_thermal_plume("wilds_campfire", wilds_pos + Vector3(2.0, 0.2, -4.0), 210.0, true, 1.2, false)

	if w.vfx_pool != null:
		w.vfx_pool.prewarm_kind("mist_spray", 2)
		w.vfx_pool.prewarm_kind("splash", 2)
		w.vfx_pool.prewarm_kind("flame", 2)
		w.vfx_pool.prewarm_kind("ice_shards", 2)
		w.vfx_pool.prewarm_kind("hit_spark", 2)

	init_v02_water_weather_and_vessel()
	if bool(w._v5_relief_active):
		sync_v5_aerial_atmosphere()


func setup_compositor_effect() -> void:
	var w: Variant = _world()
	if w == null or w.world_env == null or bool(w._is_headless):
		return
	var comp: Compositor = w.world_env.compositor
	if comp == null:
		comp = Compositor.new()
	_compositor_effect = FluidCompositorEffect.new()
	if w.sun_light != null:
		_compositor_effect.sun_direction = w.sun_light.global_transform.basis.z.normalized()
	_compositor_effect.set_fog_enabled(true)
	var effects: Array[CompositorEffect] = []
	for existing_eff: CompositorEffect in comp.compositor_effects:
		if existing_eff != null and existing_eff != _compositor_effect:
			effects.append(existing_eff)
	effects.append(_compositor_effect)
	comp.compositor_effects = effects
	w.world_env.compositor = comp


func teardown_compositor_effect() -> void:
	var w: Variant = _world()
	if w != null and w.world_env != null and is_instance_valid(w.world_env) and w.world_env.compositor != null:
		var kept: Array[CompositorEffect] = []
		for existing_eff: CompositorEffect in w.world_env.compositor.compositor_effects:
			if existing_eff != null and existing_eff != _compositor_effect:
				kept.append(existing_eff)
		w.world_env.compositor.compositor_effects = kept
		if kept.is_empty():
			w.world_env.compositor = null

	if w != null and w.mpm_controller != null and is_instance_valid(w.mpm_controller):
		w.mpm_controller.bind_scene_actors(w.waterwheel_rig, w.bucket_controller, null, w._dynamic_crates)

	if _compositor_effect != null:
		var screen_gen: int = _compositor_effect.get_screen_generation()
		if screen_gen > 0:
			_compositor_effect.retire(screen_gen)
		var static_gen: int = _compositor_effect.get_static_generation()
		if static_gen > 0:
			_compositor_effect.retire(static_gen)
		_compositor_effect.cleanup()
		_compositor_effect = null


func build_current_weather_state() -> Dictionary:
	var w: Variant = _world()
	var w_mode: Dictionary = w.WEATHER_MODES[clampi(_weather_index, 0, w.WEATHER_MODES.size() - 1)] if w != null else {"id": _weather_mode_id, "rain_rate": 0.0}
	var w_id: String = str(w_mode.get("id", "clear"))
	var near_start_m: float = 180.0
	if w != null and w.world_env != null and is_instance_valid(w.world_env) and w.world_env.environment != null:
		if w.world_env.environment.volumetric_fog_enabled and w.world_env.environment.volumetric_fog_length > 0.0:
			near_start_m = clampf(w.world_env.environment.volumetric_fog_length, 96.0, 320.0)
	return {
		"weather_id": w_id,
		"preset": "storm" if w_id == "ash_storm" else w_id,
		"rain_intensity": clampf(float(w_mode.get("rain_rate", 0.0)) * 40.0, 0.0, 1.0),
		"fog_density": 0.35 if w_id == "ash_storm" else (0.20 if w_id == "rain" else 0.05),
		"aerial_near_start_m": near_start_m,
	}


func record_atmo_quantized_state(day_phase: float) -> void:
	var w: Variant = _world()
	var tod_h: float = fposmod(day_phase * 24.0, 24.0)
	_last_atmo_sun_elev_deg = rad_to_deg(SeedLightingFrame.compute_solar_elevation_rad_from_hour(tod_h))
	_last_atmo_preset_id = SeedLightingFrame.resolve_preset_id(tod_h, build_current_weather_state())
	_last_atmo_weather_index = _weather_index
	_last_atmo_quality_tier = str(w._quality_tier) if w != null else "High"


func sync_v5_aerial_atmosphere(_force: bool = false) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	var frame: Dictionary = SeedLightingFrame.get_last_applied_frame(w.world_env, w.sun_light)
	return publish_environment_frame(frame)


func sync_v5_aerial_atmosphere_runtime_fast() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var report: Dictionary = SeedLightingFrame.sync_effective_atmosphere(w.world_env, w.sun_light)
	var frame: Dictionary = SeedLightingFrame.get_last_applied_frame(w.world_env, w.sun_light)
	var signature: String = str(frame.get("effective_signature", frame.get("frame_signature", "")))
	if not _v5_aerial_cache_dirty and signature == _v5_aerial_last_synced_signature \
			and report.get("sun_direction") == _v5_aerial_sync_report.get("sun_direction") \
			and report.get("active_fog_passes") == _v5_aerial_sync_report.get("active_fog_passes"):
		return
	publish_environment_frame(frame, report)


func publish_environment_frame(frame: Dictionary, report: Dictionary = {}) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	if report.is_empty():
		report = SeedLightingFrame.sync_effective_atmosphere(w.world_env, w.sun_light)
	var sun: Dictionary = frame.get("sun", {})
	_fixture_solar_deg = rad_to_deg(float(sun.get("solar_elevation_rad",
		SeedLightingFrame.compute_solar_elevation_rad_from_hour(float(w._world_minutes) / 60.0))))
	if is_instance_valid(w._v5_horizon):
		w._v5_horizon.sync_from_lighting_frame(frame, false)
	report["preset_id"] = frame.get("preset_id", SeedLightingFrame.DEFAULT_PRESET_ID)
	report["quality_tier"] = str(w._quality_tier)
	if is_instance_valid(w._city_composition_runtime):
		w._city_composition_runtime.set("_active_lighting_frame", frame)
		w._city_composition_runtime.set("_last_aerial_sync_report", report)
		var water: Variant = w._city_composition_runtime.get_water_domain_renderer()
		if is_instance_valid(water):
			var water_frame: Dictionary = frame.duplicate(false)
			if _v5_water_last_synced_tier == str(w._quality_tier):
				water_frame.erase("quality_tier")
			water.sync_lighting_frame(water_frame)
			_v5_water_last_synced_tier = str(w._quality_tier)
	_v5_aerial_sync_report = report
	_v5_aerial_last_synced_signature = str(frame.get("effective_signature", frame.get("frame_signature", "")))
	_v5_aerial_cache_dirty = false
	var viewer_pos: Vector3 = _resolve_active_viewer_pos(w)
	if viewer_pos != Vector3.ZERO or is_instance_valid(w.player):
		update_fixture_viewer(viewer_pos)
	return report


func _resolve_active_viewer_pos(w: Node) -> Vector3:
	if w != null and is_instance_valid(w):
		var vp: Viewport = w.get_viewport() if w.is_inside_tree() else null
		if vp != null and is_instance_valid(vp):
			var cam: Camera3D = vp.get_camera_3d()
			if cam != null and is_instance_valid(cam) and cam.global_position.is_finite():
				return cam.global_position
		if w.player != null and is_instance_valid(w.player):
			return w.player.global_position
	return Vector3.ZERO


func update_fixture_viewer(viewer: Vector3) -> void:
	var w: Variant = _world()
	if is_instance_valid(_fixture_lighting) and w != null:
		var w_ctx: Dictionary = {}
		if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2) and _atmosphere_v2.has_method("get_weather_telemetry"):
			var wt_v: Variant = _atmosphere_v2.call("get_weather_telemetry")
			if wt_v is Dictionary and not (wt_v as Dictionary).is_empty():
				w_ctx = (wt_v as Dictionary).duplicate(false)
				var exp_cond: Variant = _atmosphere_v2.get("_explicit_condition_id")
				if not (exp_cond is String and not (exp_cond as String).is_empty()):
					w_ctx.erase("condition_id")
		_fixture_lighting.update_viewer(viewer, str(w._quality_tier), _fixture_solar_deg, w_ctx)


func get_fixture_lighting_status() -> Dictionary:
	return _fixture_lighting.get_stats() if is_instance_valid(_fixture_lighting) else {}


func init_track_b6_audio_director() -> void:
	var w: Variant = _world()
	if w == null or not ResourceLoader.exists(TRACK_B6_AUDIO_DIRECTOR_PATH):
		return
	var a_res: Resource = ResourceLoader.load(TRACK_B6_AUDIO_DIRECTOR_PATH)
	if not (a_res is Script) or not (a_res as Script).can_instantiate():
		return
	var a_inst: Variant = (a_res as Script).new()
	if not (a_inst is Node):
		return
	_audio_director = a_inst as Node
	_audio_director.name = "SeedAudioDirector"
	w.add_child(_audio_director)
	if _audio_director.has_method("initialize"):
		var stats: Dictionary = _audio_director.call("get_audio_stats") as Dictionary if _audio_director.has_method("get_audio_stats") else {}
		if not bool(stats.get("initialized", false)):
			_audio_director.call("initialize")
	_using_track_b6_audio = true


func make_fluid_field_texture(fill_color: Color) -> ImageTexture:
	var img: Image = Image.create(8, 8, false, Image.FORMAT_RGBAF)
	img.fill(fill_color)
	return ImageTexture.create_from_image(img)


func ensure_harbor_water_material() -> ShaderMaterial:
	var w: Variant = _world()
	if _harbor_water_mat != null and is_instance_valid(_harbor_water_mat):
		return _harbor_water_mat
	_harbor_water_mat = SeedWaterDomainRenderer.water_material(&"harbor")
	if _harbor_water_mat != null:
		if w == null or w._city_composition_runtime == null or not is_instance_valid(w._city_composition_runtime):
			_harbor_water_mat.set_shader_parameter("physical_height_tex", make_fluid_field_texture(Color(0.0, 4.5, 0.0, 0.0)))
			_harbor_water_mat.set_shader_parameter("physical_velocity_tex", make_fluid_field_texture(Color(0.4, -0.8, 0.0, 0.0)))
			_harbor_water_mat.set_shader_parameter("waterwheel_wake", Vector4(-318.0, -482.0, 2.4, 1.5))
	return _harbor_water_mat


func init_v02_water_weather_and_vessel() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var water_mats: Array = []
	var waterfall_mats: Array = []
	var stream_parent: Node3D = w.world_stream_root if w.world_stream_root != null else w

	var harbor_mat: ShaderMaterial = ensure_harbor_water_material()
	if harbor_mat != null:
		if _harbor_water_root == null:
			# WP-A2: Legacy mirror PlaneMesh spawns (HarborChannelWater & OuterSeaHorizonWater)
			# are permanently retired; keep lightweight HarborWaterReflectionHost only.
			_harbor_water_root = Node3D.new()
			_harbor_water_root.name = "HarborWaterReflectionHost"
			_harbor_water_root.set_meta("site_revision_v7", int(w._v7_site_revision_id))
			_harbor_water_root.set_meta("legacy_harbor_planes_retired", true)
			stream_parent.add_child(_harbor_water_root)
		water_mats.append(harbor_mat)

	if _waterfall_volume_mesh == null and w.hydro_anchor != null:
		_waterfall_volume_mat = SeedWaterDomainRenderer.waterfall_material("waterfall_cascade")
		if _waterfall_volume_mat != null and _waterfall_volume_mat.shader != null:
			_waterfall_volume_mat.set_shader_parameter("curtain_thickness_m", 0.88)
			_waterfall_volume_mat.set_shader_parameter("fall_speed_mps", 9.6)
			_waterfall_volume_mat.set_shader_parameter("aeration_core_strength", 0.94)
			_waterfall_volume_mat.set_shader_parameter("plunge_mist_height_01", 0.30)

			_waterfall_volume_mesh = MeshInstance3D.new()
			_waterfall_volume_mesh.name = "HydroWaterfallVolume"
			_waterfall_volume_mesh.mesh = LocalGeometry.waterfall(1.18, 6.05, 0.90)
			_waterfall_volume_mesh.position = Vector3(-1.05, 3.15, 0.0)
			_waterfall_volume_mesh.material_override = _waterfall_volume_mat
			_waterfall_volume_mesh.visible = bool(w._sluice_open)
			_waterfall_volume_mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			w.hydro_anchor.add_child(_waterfall_volume_mesh)
			waterfall_mats.append(_waterfall_volume_mat)

	if w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime):
		w._city_composition_runtime.bind_water_domain(
			_harbor_water_mat,
			_waterfall_volume_mat,
			_waterfall_volume_mesh,
			w.waterfall_fog,
			_harbor_water_root,
			str(w._quality_tier),
			w._city_composition_runtime.get_active_lighting_frame(),
			bool(w._sluice_open)
		)

	if _atmosphere_v2 == null and ResourceLoader.exists(V02_ATMOSPHERE_V2_PATH):
		var av2_res: Resource = ResourceLoader.load(V02_ATMOSPHERE_V2_PATH)
		if av2_res is Script and (av2_res as Script).can_instantiate():
			var av2_inst: Variant = (av2_res as Script).new()
			if av2_inst is Node3D:
				_atmosphere_v2 = av2_inst as Node3D
				_atmosphere_v2.name = "SeedAtmosphereWeatherV2"
				_atmosphere_v2.set("sun_azimuth_degrees", SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG)
				if _atmosphere_v2.has_method("attach_to_world"):
					_atmosphere_v2.call("attach_to_world", w, w.sun_light, w.world_env, [], water_mats, waterfall_mats)
					if _atmosphere_v2.has_method("set_day_phase"):
						_atmosphere_v2.call("set_day_phase", float(w._world_minutes) / (24.0 * 60.0))
					if _atmosphere_v2.has_method("set_everyday_weather"):
						_atmosphere_v2.call("set_everyday_weather", map_weather_id_to_v2(str(w.WEATHER_MODES[_weather_index]["id"])))
					_using_v02_atmosphere = true

	if _vessel_wind_rig == null and ResourceLoader.exists(V02_VESSEL_WIND_RIG_PATH):
		var vr_res: Resource = ResourceLoader.load(V02_VESSEL_WIND_RIG_PATH)
		if vr_res is Script and (vr_res as Script).can_instantiate():
			var vr_inst: Variant = (vr_res as Script).new()
			if vr_inst is Node3D:
				_vessel_wind_rig = vr_inst as Node3D
				_vessel_wind_rig.name = "HarborBrigantineRig"
				if _vessel_wind_rig.has_method("attach_to_world"):
					var ship_spawn := Vector3(-133.5, 0.0, -184.0)
					var attach_res: Variant = _vessel_wind_rig.call(
						"attach_to_world",
						stream_parent,
						"Brigantine",
						ship_spawn,
						0.0,
						_atmosphere_v2,
						_harbor_water_mat
					)
					if attach_res is Dictionary and bool((attach_res as Dictionary).get("ok", false)):
						if _vessel_wind_rig.has_method("set_initial_state"):
							_vessel_wind_rig.call("set_initial_state", ship_spawn, Vector3.ZERO, 0.0)
						if _vessel_wind_rig.has_method("set_controls"):
							_vessel_wind_rig.call("set_controls", PI * 0.5, 1.0, 0.0, false, 0.0)
						if _vessel_wind_rig.has_method("step_vessel"):
							for _s: int in range(6):
								_vessel_wind_rig.call("step_vessel", 0.05)
						_using_v02_vessel = true


func map_weather_id_to_v2(weather_id: String) -> String:
	match weather_id.strip_edges().to_lower():
		"overcast":
			return "Overcast"
		"rain":
			return "Rain"
		"ash_storm", "storm":
			return "Storm"
		"snow":
			return "Snow"
		"valley_mist":
			return "ValleyMist"
		_:
			return "Clear"


func toggle_water_render_style() -> int:
	var w: Variant = _world()
	if _atmosphere_v2 == null or not is_instance_valid(_atmosphere_v2) or not _atmosphere_v2.has_method("set_water_render_style"):
		return 0
	var cur: int = int(_atmosphere_v2.call("get_water_render_style"))
	var next_style: int = 1 if cur == 0 else 0
	var applied: int = int(_atmosphere_v2.call("set_water_render_style", next_style))
	if w != null and w.hud != null:
		var label: String = "Opt 1 阶梯体素风格水体" if applied == 1 else "Opt 2 光学焦散深度水体"
		w.hud.show_toast("水体渲染模式 [F6]: %s (底层物理严格不变)" % label, 2.0)
	return applied


func trigger_anomalous_weather_event(mode_name: String, event_id: String = "evt_manual_anomaly", duration_s: float = 120.0) -> Dictionary:
	var w: Variant = _world()
	if _atmosphere_v2 == null or not is_instance_valid(_atmosphere_v2):
		return {"accepted": false, "reason": "atmosphere_v2_unavailable"}
	var clean_mode: String = mode_name.strip_edges()
	var res: Dictionary
	if clean_mode.is_empty() or clean_mode.to_lower() == "none":
		res = _atmosphere_v2.call("clear_anomalous_event") as Dictionary
		if w != null and w.hud != null:
			w.hud.show_toast("异常天象已消散, 恢复日常 Opt 2 体积大气", 2.0)
		return {"accepted": true, "active_mode": "None", "state": res}
	res = _atmosphere_v2.call("trigger_anomalous_event", clean_mode, event_id, duration_s) as Dictionary
	if bool(res.get("accepted", false)) and w != null and w.hud != null:
		w.hud.show_toast("稀有异常天象触发 [Opt 3]: %s" % str(res.get("active_mode", clean_mode)), 2.4)
	return res


func cycle_anomalous_weather_event() -> Dictionary:
	var modes: Array[String] = ["ArcaneDusk", "BloodMoon", "AshTempest", "None"]
	var target: String = modes[_anomalous_weather_cycle_idx % modes.size()]
	_anomalous_weather_cycle_idx = (_anomalous_weather_cycle_idx + 1) % modes.size()
	return trigger_anomalous_weather_event(target, "evt_world_%s" % target.to_lower(), 120.0)


func play_sfx(cue_id: String, world_pos: Vector3 = Vector3.ZERO, pitch_jitter: float = 0.08) -> void:
	if _audio_director == null or not is_instance_valid(_audio_director) or not _audio_director.has_method("play_sfx"):
		return
	var w: Variant = _world()
	var pos: Vector3 = world_pos
	if pos.length_squared() <= 1e-8 and w != null and w.player != null and is_instance_valid(w.player):
		pos = w.player.global_position
	_audio_director.call("play_sfx", cue_id, pos, pitch_jitter)


# ------------------------------------------------------------------------------
# Player & HUD Signal Wiring + Input Dispatch
# ------------------------------------------------------------------------------

func wire_player_and_hud() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if w.player != null:
		if not w.player.combat_mode_toggled.is_connected(w._on_combat_mode_toggled):
			w.player.combat_mode_toggled.connect(w._on_combat_mode_toggled)
		if not w.player.camera_distance_changed.is_connected(w._on_camera_distance_changed):
			w.player.camera_distance_changed.connect(w._on_camera_distance_changed)
		if not w.player.player_status_changed.is_connected(w._on_player_status_changed):
			w.player.player_status_changed.connect(w._on_player_status_changed)
		if not w.player.buffered_attack_executed.is_connected(w._on_buffered_attack_executed):
			w.player.buffered_attack_executed.connect(w._on_buffered_attack_executed)
		if not w.player.buffered_interact_executed.is_connected(w._on_buffered_interact_executed):
			w.player.buffered_interact_executed.connect(w._on_buffered_interact_executed)
		if not w.player.dodge_cancelled_attack.is_connected(w._on_dodge_cancelled_attack):
			w.player.dodge_cancelled_attack.connect(w._on_dodge_cancelled_attack)
		if not w.player.locomotion_state_changed.is_connected(w._on_player_locomotion_state_changed):
			w.player.locomotion_state_changed.connect(w._on_player_locomotion_state_changed)
		if w.player.has_signal("perspective_changed") and not w.player.perspective_changed.is_connected(w._on_player_perspective_changed):
			w.player.perspective_changed.connect(w._on_player_perspective_changed)
		if w.player.has_signal("skill_cast_requested") and not w.player.skill_cast_requested.is_connected(on_player_skill_cast_requested):
			w.player.skill_cast_requested.connect(on_player_skill_cast_requested)

		w._interaction_ray = w.player.interaction_ray
		if w._interaction_ray != null:
			if not w._interaction_ray.target_changed.is_connected(w._on_interaction_target_changed):
				w._interaction_ray.target_changed.connect(w._on_interaction_target_changed)
			if not w._interaction_ray.interacted.is_connected(w._on_interacted):
				w._interaction_ray.interacted.connect(w._on_interacted)

	var combat_svc: Variant = _peer(&"world_combat")
	if combat_svc != null and combat_svc.has_method("sync_effect_routes_quality_tier"):
		combat_svc.call("sync_effect_routes_quality_tier", str(w._quality_tier))

	if w.hud != null:
		if w.player != null and w.hud.has_method("bind_player_controller"):
			w.hud.bind_player_controller(w.player)
		w.hud.configure_districts(w._districts)
		w.hud.configure_world_atlas(w.call("wilderness_atlas"))
		w.hud.enable_encounter_panels()
		if not w.hud.field_book_action_requested.is_connected(w._on_field_book_action):
			w.hud.field_book_action_requested.connect(w._on_field_book_action)
		w.hud.configure_playable_races(w.PLAYABLE_RACES, str(w._selected_character_id))
		w.hud.configure_world_actions(9, w.hud.end_turn_requested.has_connections())
		if w.hud.has_signal("hotbar_slot_selected") and not w.hud.hotbar_slot_selected.is_connected(w.select_hotbar_slot):
			w.hud.hotbar_slot_selected.connect(w.select_hotbar_slot)
		if not w.hud.modal_visibility_changed.is_connected(w._on_hud_modal_changed):
			w.hud.modal_visibility_changed.connect(w._on_hud_modal_changed)
		if not w.hud.district_fast_travel_requested.is_connected(w._on_hud_fast_travel):
			w.hud.district_fast_travel_requested.connect(w._on_hud_fast_travel)
		if not w.hud.craft_recipe_requested.is_connected(w._on_hud_craft_requested):
			w.hud.craft_recipe_requested.connect(w._on_hud_craft_requested)
		if not w.hud.weather_cycle_requested.is_connected(w._on_weather_cycle):
			w.hud.weather_cycle_requested.connect(w._on_weather_cycle)
		if not w.hud.day_night_jump_requested.is_connected(w._on_day_night_jump):
			w.hud.day_night_jump_requested.connect(w._on_day_night_jump)
		if not w.hud.quality_cycle_requested.is_connected(w._on_hud_quality_cycle):
			w.hud.quality_cycle_requested.connect(w._on_hud_quality_cycle)
		if not w.hud.quick_save_requested.is_connected(w._on_hud_quick_save):
			w.hud.quick_save_requested.connect(w._on_hud_quick_save)
		if not w.hud.quick_load_requested.is_connected(w._on_hud_quick_load):
			w.hud.quick_load_requested.connect(w._on_hud_quick_load)
		if not w.hud.return_to_menu_requested.is_connected(w._on_hud_return_to_menu):
			w.hud.return_to_menu_requested.connect(w._on_hud_return_to_menu)
		if not w.hud.race_selected.is_connected(w._on_hud_race_selected):
			w.hud.race_selected.connect(w._on_hud_race_selected)
		if w.hud.has_signal("character_customizer_confirmed") and not w.hud.character_customizer_confirmed.is_connected(w._on_hud_character_customizer_confirmed):
			w.hud.character_customizer_confirmed.connect(w._on_hud_character_customizer_confirmed)
		if w.hud.has_signal("character_customizer_closed") and not w.hud.character_customizer_closed.is_connected(w._on_hud_character_customizer_closed):
			w.hud.character_customizer_closed.connect(w._on_hud_character_customizer_closed)
		if not w.hud.dialogue_choice_selected.is_connected(w._on_hud_dialogue_choice):
			w.hud.dialogue_choice_selected.connect(w._on_hud_dialogue_choice)

		var world_tag: String = "Track A3 实尺度流式" if bool(w._using_track_a3_world) else ("实景GLB回退(%d件)" % int(w._loaded_glb_count))
		var race_name: String = str((w.call("_get_race_spec", str(w._selected_character_id)) as Dictionary)["name_zh"])
		w.hud.push_log("仿真: %s | 种子 %d | %s (%d服饰) | %s" % [str(w._runtime_backend_name), int(w._world_seed), race_name, int(w._hero_wearable_count), world_tag])


func disconnect_signals() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if w.player != null and is_instance_valid(w.player):
		if w.player.combat_mode_toggled.is_connected(w._on_combat_mode_toggled):
			w.player.combat_mode_toggled.disconnect(w._on_combat_mode_toggled)
		if w.player.camera_distance_changed.is_connected(w._on_camera_distance_changed):
			w.player.camera_distance_changed.disconnect(w._on_camera_distance_changed)
		if w.player.player_status_changed.is_connected(w._on_player_status_changed):
			w.player.player_status_changed.disconnect(w._on_player_status_changed)
		if w.player.buffered_attack_executed.is_connected(w._on_buffered_attack_executed):
			w.player.buffered_attack_executed.disconnect(w._on_buffered_attack_executed)
		if w.player.buffered_interact_executed.is_connected(w._on_buffered_interact_executed):
			w.player.buffered_interact_executed.disconnect(w._on_buffered_interact_executed)
		if w.player.dodge_cancelled_attack.is_connected(w._on_dodge_cancelled_attack):
			w.player.dodge_cancelled_attack.disconnect(w._on_dodge_cancelled_attack)
		if w.player.locomotion_state_changed.is_connected(w._on_player_locomotion_state_changed):
			w.player.locomotion_state_changed.disconnect(w._on_player_locomotion_state_changed)
		if w.player.has_signal("perspective_changed") and w.player.perspective_changed.is_connected(w._on_player_perspective_changed):
			w.player.perspective_changed.disconnect(w._on_player_perspective_changed)
		if w.player.has_signal("skill_cast_requested") and w.player.skill_cast_requested.is_connected(on_player_skill_cast_requested):
			w.player.skill_cast_requested.disconnect(on_player_skill_cast_requested)

	if w._interaction_ray != null and is_instance_valid(w._interaction_ray):
		if w._interaction_ray.target_changed.is_connected(w._on_interaction_target_changed):
			w._interaction_ray.target_changed.disconnect(w._on_interaction_target_changed)
		if w._interaction_ray.interacted.is_connected(w._on_interacted):
			w._interaction_ray.interacted.disconnect(w._on_interacted)

	if w.hud != null and is_instance_valid(w.hud):
		if w.hud.has_signal("hotbar_slot_selected") and w.hud.hotbar_slot_selected.is_connected(w.select_hotbar_slot):
			w.hud.hotbar_slot_selected.disconnect(w.select_hotbar_slot)
		if w.hud.modal_visibility_changed.is_connected(w._on_hud_modal_changed):
			w.hud.modal_visibility_changed.disconnect(w._on_hud_modal_changed)
		if w.hud.district_fast_travel_requested.is_connected(w._on_hud_fast_travel):
			w.hud.district_fast_travel_requested.disconnect(w._on_hud_fast_travel)
		if w.hud.craft_recipe_requested.is_connected(w._on_hud_craft_requested):
			w.hud.craft_recipe_requested.disconnect(w._on_hud_craft_requested)
		if w.hud.weather_cycle_requested.is_connected(w._on_weather_cycle):
			w.hud.weather_cycle_requested.disconnect(w._on_weather_cycle)
		if w.hud.day_night_jump_requested.is_connected(w._on_day_night_jump):
			w.hud.day_night_jump_requested.disconnect(w._on_day_night_jump)
		if w.hud.quality_cycle_requested.is_connected(w._on_hud_quality_cycle):
			w.hud.quality_cycle_requested.disconnect(w._on_hud_quality_cycle)
		if w.hud.quick_save_requested.is_connected(w._on_hud_quick_save):
			w.hud.quick_save_requested.disconnect(w._on_hud_quick_save)
		if w.hud.quick_load_requested.is_connected(w._on_hud_quick_load):
			w.hud.quick_load_requested.disconnect(w._on_hud_quick_load)
		if w.hud.return_to_menu_requested.is_connected(w._on_hud_return_to_menu):
			w.hud.return_to_menu_requested.disconnect(w._on_hud_return_to_menu)
		if w.hud.race_selected.is_connected(w._on_hud_race_selected):
			w.hud.race_selected.disconnect(w._on_hud_race_selected)
		if w.hud.has_signal("character_customizer_confirmed") and w.hud.character_customizer_confirmed.is_connected(w._on_hud_character_customizer_confirmed):
			w.hud.character_customizer_confirmed.disconnect(w._on_hud_character_customizer_confirmed)
		if w.hud.has_signal("character_customizer_closed") and w.hud.character_customizer_closed.is_connected(w._on_hud_character_customizer_closed):
			w.hud.character_customizer_closed.disconnect(w._on_hud_character_customizer_closed)
		if w.hud.dialogue_choice_selected.is_connected(w._on_hud_dialogue_choice):
			w.hud.dialogue_choice_selected.disconnect(w._on_hud_dialogue_choice)
		if w.hud.field_book_action_requested.is_connected(w._on_field_book_action):
			w.hud.field_book_action_requested.disconnect(w._on_field_book_action)


func handle_input(event: InputEvent) -> void:
	var w: Variant = _world()
	if w == null or bool(w._cleaned_up) or not bool(w._player_input_enabled):
		return
	if is_instance_valid(w.hud) and w.hud.is_character_customizer_open():
		if event is InputEventKey and event.pressed and event.keycode == KEY_ESCAPE:
			w.call("close_character_customizer", true)
			w.get_viewport().set_input_as_handled()
		return
	if is_instance_valid(w._hunt) and w._hunt.workshop.is_open():
		var editing: bool = w.get_viewport().gui_get_focus_owner() is LineEdit
		if event is InputEventKey and event.pressed and not event.echo and (event.physical_keycode == KEY_ESCAPE or (event.physical_keycode == KEY_B and not editing)):
			w._hunt.toggle()
			w.get_viewport().set_input_as_handled()
		return

	if event is InputEventMouseMotion and _cursor_locked and w.player != null and not w.player.is_ui_focused():
		var mm: InputEventMouseMotion = event as InputEventMouseMotion
		var yaw_deg: float = rad_to_deg(w.player._yaw_rad - mm.relative.x * w.player.mouse_sensitivity)
		var pitch_deg: float = rad_to_deg(clampf(
			w.player._pitch_rad - mm.relative.y * w.player.mouse_sensitivity,
			deg_to_rad(w.player.min_pitch_deg),
			deg_to_rad(w.player.max_pitch_deg)
		))
		var arm_len: float = w.player.spring_arm.spring_length if w.player.spring_arm != null else 0.0
		w.player.set_camera_orbit(yaw_deg, pitch_deg, arm_len)
		w.get_viewport().set_input_as_handled()
		return

	if event is InputEventMouseButton:
		var mb: InputEventMouseButton = event as InputEventMouseButton
		if not mb.pressed and mb.button_index in [MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT]:
			if w.hud != null and (w.hud.is_panel_open() or w.hud.is_npc_dialogue_open()):
				return
			if is_instance_valid(w._hunt) and w._hunt.active():
				w._hunt.action("primary_release" if mb.button_index == MOUSE_BUTTON_LEFT else "alternate_release")
				if _cursor_locked:
					w.get_viewport().set_input_as_handled()
				return
			var combat_rel: Variant = _peer(&"world_combat")
			if combat_rel != null:
				if mb.button_index == MOUSE_BUTTON_LEFT and combat_rel.has_method("trigger_primary_release"):
					var rel_res: Dictionary = combat_rel.call("trigger_primary_release") as Dictionary
					if bool(rel_res.get("ok", false)) and _cursor_locked:
						w.get_viewport().set_input_as_handled()
				elif mb.button_index == MOUSE_BUTTON_RIGHT and combat_rel.has_method("trigger_alternate_release"):
					combat_rel.call("trigger_alternate_release")
			return
		if mb.pressed and (w.hud == null or (not w.hud.is_panel_open() and not w.hud.is_npc_dialogue_open())):
			if not _cursor_locked and Input.mouse_mode != Input.MOUSE_MODE_CAPTURED and w.hud != null and w.hud.is_world_hud_pointer_control(mb.position):
				return
			if mb.button_index == MOUSE_BUTTON_LEFT:
				w.call("trigger_primary_action")
				w.get_viewport().set_input_as_handled()
				return
			elif mb.button_index == MOUSE_BUTTON_MIDDLE:
				w.call("toggle_combat_lock_on")
				w.get_viewport().set_input_as_handled()
				return
			elif mb.button_index == MOUSE_BUTTON_RIGHT and _cursor_locked:
				w.call("trigger_alternate_action")
				w.get_viewport().set_input_as_handled()
				return

	if event is InputEventKey:
		var kev: InputEventKey = event as InputEventKey
		if not kev.pressed or kev.echo:
			return
		var handled: bool = handle_key_shortcut(kev.physical_keycode)
		if handled:
			w.get_viewport().set_input_as_handled()


func handle_key_shortcut(keycode: Key) -> bool:
	var w: Variant = _world()
	if w == null:
		return false
	if w.hud != null and w.hud.handle_event_log_key(keycode):
		return true
	if w.hud != null and w.hud.is_npc_dialogue_open():
		match keycode:
			KEY_ESCAPE:
				w.hud.close_npc_dialogue()
				return true
			KEY_1:
				return w.hud.trigger_dialogue_choice_index(1)
			KEY_2:
				return w.hud.trigger_dialogue_choice_index(2)
			KEY_3:
				return w.hud.trigger_dialogue_choice_index(3)
			KEY_4:
				return w.hud.trigger_dialogue_choice_index(4)
			KEY_E:
				return w.hud.trigger_dialogue_choice_index(1)
		if keycode != KEY_F5 and keycode != KEY_F9:
			return false

	match keycode:
		KEY_B:
			if w.hud != null and w.hud.is_panel_open():
				w.hud.close_panels()
			if is_instance_valid(w._hunt):
				w._hunt.toggle()
			return true
		KEY_F1:
			if w.hud != null:
				w.hud.toggle_panel("help")
			return true
		KEY_F2:
			w.call("cycle_quality_tier")
			return true
		KEY_F3:
			toggle_perf_debug_overlay()
			if w.hud != null and w.hud.has_method("handle_hotkey"):
				w.hud.handle_hotkey(KEY_F3)
			return true
		KEY_F4:
			w.call("open_magic_mirror")
			return true
		KEY_F5:
			w.call("quick_save")
			return true
		KEY_F6:
			toggle_water_render_style()
			return true
		KEY_F7:
			w.call("cycle_playable_race")
			return true
		KEY_F8:
			w.call("cycle_district")
			return true
		KEY_F9:
			var restored: Dictionary = w.call("quick_load") as Dictionary
			if not bool(restored.get("ok", false)):
				push_warning("F9 failed: %s" % str(restored))
			return true
		KEY_F10:
			cycle_anomalous_weather_event()
			return true
		KEY_J:
			if w.hud != null:
				refresh_hud_panels()
				w.hud.toggle_panel("journal")
			return true
		KEY_I:
			if w.hud != null:
				refresh_hud_panels()
				w.hud.toggle_panel("inventory")
			return true
		KEY_C:
			if w.hud != null:
				refresh_hud_panels()
				w.hud.toggle_panel("character")
			return true
		KEY_K:
			if w.hud != null:
				refresh_hud_panels()
				w.hud.toggle_panel("workshop")
			return true
		KEY_M:
			if w.hud != null:
				w.hud.set_active_race_highlight(str(w._selected_character_id))
				w.hud.toggle_panel("map")
			return true
		KEY_ESCAPE:
			if w.hud != null and w.hud.is_panel_open():
				w.hud.close_panels()
			elif _cursor_locked:
				set_cursor_locked(false)
			elif w.hud != null:
				w.hud.open_panel("map")
			return true
		KEY_TAB:
			if w.hud == null or not w.hud.is_panel_open():
				set_cursor_locked(not _cursor_locked)
			return true

	if w.hud != null and w.hud.is_panel_open():
		return false

	if _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl) and _vessel_helm_ctrl.has_method("is_at_helm") and bool(_vessel_helm_ctrl.call("is_at_helm")):
		match keycode:
			KEY_E:
				_vessel_helm_ctrl.call("disembark")
				return true
			KEY_F:
				_vessel_helm_ctrl.call("release_helm", false)
				return true
			KEY_T:
				var cur_auto: bool = bool(_vessel_helm_ctrl.call("is_auto_trim_enabled"))
				_vessel_helm_ctrl.call("set_auto_trim_enabled", not cur_auto)
				if w.hud != null:
					w.hud.show_toast("自动顺风调帆: %s" % ("开启" if not cur_auto else "手动微调"), 1.6)
				return true
			KEY_Q, KEY_R:
				return false

	match keycode:
		KEY_1:
			w.call("select_hotbar_slot", 1)
			return true
		KEY_2:
			w.call("select_hotbar_slot", 2)
			return true
		KEY_3:
			w.call("select_hotbar_slot", 3)
			return true
		KEY_4:
			w.call("select_hotbar_slot", 4)
			return true
		KEY_5:
			w.call("select_hotbar_slot", 5)
			return true
		KEY_6:
			w.call("select_hotbar_slot", 6)
			return true
		KEY_7:
			w.call("select_hotbar_slot", 7)
			return true
		KEY_8:
			w.call("select_hotbar_slot", 8)
			return true
		KEY_9:
			w.call("select_hotbar_slot", 9)
			return true
		KEY_T:
			if w.player != null:
				w.player.toggle_combat_mode()
			return true
		KEY_CTRL:
			if w.player != null:
				w.player.trigger_roll(w.call("_get_player_forward") as Vector3)
			return true
		KEY_G:
			w.call("set_sluice_open", not bool(w._sluice_open))
			return true
		KEY_Q:
			if int(w._active_hotbar_slot) == 2:
				w.call("trigger_primary_action")
			else:
				w.call("toggle_combat_lock_on")
			return true
		KEY_R:
			if is_instance_valid(w._hunt) and w._hunt.is_crossbow():
				w._hunt.action("reload")
			elif int(w._active_hotbar_slot) == 2:
				w.call("trigger_alternate_action")
			elif int(w._active_hotbar_slot) in [3, 4]:
				var combat_sc: Variant = _peer(&"world_combat")
				if combat_sc != null and combat_sc.has_method("cycle_spell_school"):
					combat_sc.call("cycle_spell_school", 1)
			else:
				w.call("toggle_combat_lock_on")
			return true
		KEY_E:
			w.call("_handle_interact_key")
			return true
	return false


func set_cursor_locked(locked: bool) -> void:
	var w: Variant = _world()
	if not locked and _cursor_locked and w != null and is_instance_valid(w._hunt) and w._hunt.active():
		w._hunt.action("cancel")
	_cursor_locked = locked
	if w != null and not bool(w._is_headless):
		Input.set_mouse_mode(Input.MOUSE_MODE_CAPTURED if _cursor_locked else Input.MOUSE_MODE_VISIBLE)
	if w != null and w.hud != null:
		w.hud.show_toast("视角鼠标已锁定 (按 Tab 或 Esc 释放)" if _cursor_locked else "鼠标指针已释放 (按 Tab 锁定)", 1.6)


# ------------------------------------------------------------------------------
# Frame-Step Presentation Helpers
# ------------------------------------------------------------------------------

func _ensure_sub_biome_rules_loaded() -> void:
	if _sub_biome_rules_loaded:
		return
	_sub_biome_rules_loaded = true
	if not FileAccess.file_exists(BIOME_RULES_PATH):
		return
	var raw_text: String = FileAccess.get_file_as_string(BIOME_RULES_PATH)
	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		return
	var doc: Dictionary = parsed as Dictionary
	var aliases_v: Variant = doc.get("biome_aliases", {})
	if aliases_v is Dictionary:
		_biome_aliases_cache = (aliases_v as Dictionary).duplicate(true)
	var sub_v: Variant = doc.get("sub_biomes", {})
	if sub_v is Dictionary:
		_sub_biome_rules_cache = (sub_v as Dictionary).duplicate(true)


func _resolve_sub_biome_for_atmosphere(belt_id: String, biome_id: String, elev_m: float, canopy_density: float) -> String:
	_ensure_sub_biome_rules_loaded()
	if _sub_biome_rules_cache.is_empty():
		return ""
	var norm_biome: String = biome_id.strip_edges().to_lower()
	var macro_biome: String = str(_biome_aliases_cache.get(norm_biome, norm_biome))
	var norm_belt: String = belt_id.strip_edges().to_lower()
	var best_id: String = ""
	var best_score: float = -1000.0
	for sb_key: Variant in _sub_biome_rules_cache.keys():
		var sb_id: String = str(sb_key)
		var sb: Dictionary = _sub_biome_rules_cache[sb_key] as Dictionary
		var score: float = 0.0
		var belts: Array = sb.get("belt_ids", []) as Array
		if not norm_belt.is_empty() and norm_belt in belts:
			score += 10.0
		if str(sb.get("macro_biome", "")) == macro_biome:
			score += 4.0
		elif norm_belt.is_empty() or not (norm_belt in belts):
			continue
		var elev_band: Array = sb.get("elevation_band_m", []) as Array
		if elev_band.size() >= 2:
			var lo_e: float = float(elev_band[0])
			var hi_e: float = float(elev_band[1])
			if elev_m >= lo_e and elev_m <= hi_e:
				score += 2.0
			else:
				var dist_e: float = minf(absf(elev_m - lo_e), absf(elev_m - hi_e))
				score -= minf(dist_e / 80.0, 2.5)
		var c_band: Array = sb.get("canopy_density_range", []) as Array
		if c_band.size() >= 2:
			var lo_c: float = float(c_band[0])
			var hi_c: float = float(c_band[1])
			if canopy_density >= lo_c and canopy_density <= hi_c:
				score += 1.5
			else:
				var dist_c: float = minf(absf(canopy_density - lo_c), absf(canopy_density - hi_c))
				score -= dist_c * 2.0
		if score > best_score:
			best_score = score
			best_id = sb_id
	return best_id


func sample_biome_atmosphere_context(pos: Vector3) -> Dictionary:
	var w: Variant = _world()
	if w == null or not pos.is_finite() or not is_instance_valid(w._terrain_streamer):
		return {}
	var cell := Vector2i(floori(pos.x / 16.0), floori(pos.z / 16.0))
	if cell == _sky_biome_cell and not _sky_biome_context.is_empty():
		return _sky_biome_context
	var sx: float = (cell.x + 0.5) * 16.0
	var sz: float = (cell.y + 0.5) * 16.0
	var sample: Dictionary = w.call("_sample_wilderness_point", sx, sz, true) as Dictionary
	if bool(sample.get("pending", false)):
		return _sky_biome_context
	_sky_biome_cell = cell
	var in_cap: bool = bool(sample.get("in_capital_bounds", true))
	var ok_s: bool = bool(sample.get("ok", false))
	var biome_id: String = str(sample.get("biome_id", "")).strip_edges().to_lower()
	var elev_m: float = float(sample.get("height_m", pos.y))
	if not is_finite(elev_m):
		elev_m = pos.y if is_finite(pos.y) else 0.0
	var belt_id: String = str(sample.get("belt_id", "")).strip_edges().to_lower()
	if belt_id.is_empty() and not in_cap and w.has_method("wilderness_atlas"):
		var atlas_v: Variant = w.call("wilderness_atlas")
		if atlas_v is Dictionary and not (atlas_v as Dictionary).is_empty():
			var belt_info: Dictionary = WildernessCompositionScript.resolve_biome_belt(Vector2(sx, sz), atlas_v as Dictionary, biome_id)
			belt_id = str(belt_info.get("belt_id", "")).strip_edges().to_lower()
			if biome_id.is_empty():
				biome_id = str(belt_info.get("biome_id", "")).strip_edges().to_lower()
	var canopy_density: float = 0.0
	var canopy_band: String = "Open"
	if sample.has("canopy_density"):
		canopy_density = clampf(float(sample.get("canopy_density", 0.0)), 0.0, 1.0)
	elif ok_s and not in_cap:
		var wseed: int = int(w._world_seed) if w.get("_world_seed") != null else 0
		var grove: float = WildernessCompositionScript.eco_value_noise(wseed, sx / 96.0, sz / 96.0, 21)
		var b_code: int = WildernessCompositionScript.eco_biome_code(biome_id)
		var potential: float = float(WildernessCompositionScript.ECO_CANOPY_POTENTIAL[b_code]) if b_code >= 0 and b_code < WildernessCompositionScript.ECO_CANOPY_POTENTIAL.size() else 0.22
		var raw_d: float = potential * (0.35 + 1.15 * grove)
		if raw_d >= 0.62:
			canopy_density = 0.78
		elif raw_d >= 0.30:
			canopy_density = 0.36
		else:
			canopy_density = clampf(raw_d * 0.45, 0.0, 0.22)
	if sample.has("canopy_band") and not str(sample.get("canopy_band", "")).is_empty():
		canopy_band = str(sample.get("canopy_band", "Open"))
	elif canopy_density >= 0.60:
		canopy_band = "ForestInterior"
	elif canopy_density >= 0.30:
		canopy_band = "WoodlandEdge"
	else:
		canopy_band = "Open"

	var sub_biome_id: String = ""
	if ok_s and not in_cap:
		sub_biome_id = _resolve_sub_biome_for_atmosphere(belt_id, biome_id, elev_m, canopy_density)

	_sky_biome_alpine = ok_s and not in_cap and (biome_id == "alpine_snowpeak" or sub_biome_id == "alpine_frost_ridge")
	var ctx: Dictionary = {
		"biome_id": "temperate_coastal" if in_cap else (biome_id if not biome_id.is_empty() else "temperate_coastal"),
		"belt_id": "" if in_cap else belt_id,
		"sub_biome_id": sub_biome_id,
		"elevation_m": elev_m,
		"canopy_band": "Open" if in_cap else canopy_band,
		"canopy_density": 0.0 if in_cap else canopy_density,
	}
	if not sub_biome_id.is_empty() and _sub_biome_rules_cache.has(sub_biome_id):
		var sb_def: Dictionary = _sub_biome_rules_cache[sub_biome_id] as Dictionary
		var mood_v: Variant = sb_def.get("lighting_mood", {})
		if mood_v is Dictionary:
			var mood: Dictionary = mood_v as Dictionary
			if mood.has("fog_density_mult"):
				ctx["fog_density_mult"] = float(mood["fog_density_mult"])
			if mood.has("sky_tint"):
				ctx["sky_tint"] = mood["sky_tint"]
			if mood.has("sky_tint_weight"):
				ctx["sky_tint_weight"] = float(mood["sky_tint_weight"])
			if mood.has("ambient_tint"):
				ctx["ambient_tint"] = mood["ambient_tint"]
			if mood.has("ambient_tint_weight"):
				ctx["ambient_tint_weight"] = float(mood["ambient_tint_weight"])
			if mood.has("under_canopy_dim"):
				ctx["under_canopy_dim"] = float(mood["under_canopy_dim"])
	_sky_biome_context = ctx
	return _sky_biome_context


func is_alpine_sky_position(pos: Vector3) -> bool:
	sample_biome_atmosphere_context(pos)
	return _sky_biome_alpine


func step_v02_subsystems(delta: float, day_phase: float) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
	var w_id: String = str(w.WEATHER_MODES[_weather_index]["id"])

	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
		var indoors: bool = is_indoors()
		var biome_ctx: Dictionary = sample_biome_atmosphere_context(p_pos)
		if _atmosphere_v2.has_method("set_biome_context") and not biome_ctx.is_empty():
			var pass_ctx: Dictionary = biome_ctx
			if indoors:
				pass_ctx = biome_ctx.duplicate(false)
				pass_ctx["canopy_density"] = 0.0
				pass_ctx["canopy_band"] = "Open"
				pass_ctx["under_canopy_dim"] = 1.0
			_atmosphere_v2.call("set_biome_context", pass_ctx)
		if _atmosphere_v2.has_method("step_atmosphere"):
			var alpine: bool = not indoors and w_id == "clear" and _sky_biome_alpine
			_atmosphere_v2.call("step_atmosphere", delta, p_pos, indoors, alpine)

	if w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime):
		var refl_cam: Camera3D = null
		var vp_refl: Viewport = w.get_viewport() if w.is_inside_tree() else null
		if vp_refl != null and is_instance_valid(vp_refl):
			refl_cam = vp_refl.get_camera_3d()
		if (refl_cam == null or not is_instance_valid(refl_cam)) and w.player != null:
			refl_cam = w.player.camera
		if refl_cam != null and is_instance_valid(refl_cam):
			w._city_composition_runtime.sync_water_reflection_camera(refl_cam, 0.0)

	if bool(w._v5_relief_active):
		sync_v5_aerial_atmosphere_runtime_fast()

	if _waterfall_volume_mesh != null and is_instance_valid(_waterfall_volume_mesh):
		_waterfall_volume_mesh.visible = bool(w._sluice_open)

	if not _using_v04_vessel_helm and _vessel_wind_rig != null and is_instance_valid(_vessel_wind_rig) and _vessel_wind_rig.has_method("step_vessel"):
		var v_metrics: Variant = _vessel_wind_rig.call("step_vessel", delta)
		if v_metrics is Dictionary:
			var vpos: Vector3 = (v_metrics as Dictionary).get("position_m", Vector3(-133.5, 0.0, -184.0)) as Vector3
			if vpos.x < -118.0 or vpos.x > 118.0 or vpos.z < -252.0 or vpos.z > -82.0:
				var clamped := Vector3(clampf(vpos.x, -110.0, 110.0), 0.0, clampf(vpos.z, -240.0, -92.0))
				var turn_hdg: float = float((v_metrics as Dictionary).get("heading_rad", 0.0)) + PI * 0.85
				if _vessel_wind_rig.has_method("set_initial_state"):
					_vessel_wind_rig.call("set_initial_state", clamped, Vector3.ZERO, turn_hdg)

	if w._subsystem_hub != null and is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("step_all"):
		w._subsystem_hub.call("step_all", delta, day_phase * 24.0, w_id, false)


func update_night_glow(day_phase: float) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var night_factor: float = 0.0
	if day_phase < 0.25 or day_phase > 0.75:
		night_factor = 1.0
	elif day_phase < 0.32:
		night_factor = 1.0 - (day_phase - 0.25) / 0.07
	elif day_phase > 0.68:
		night_factor = (day_phase - 0.68) / 0.07

	var viewer_pos: Vector3 = _resolve_active_viewer_pos(w)
	if viewer_pos != Vector3.ZERO or is_instance_valid(w.player):
		update_fixture_viewer(viewer_pos)
	for emat: StandardMaterial3D in w._night_eye_materials:
		if emat != null:
			emat.emission_energy_multiplier = lerpf(0.20, 2.2, night_factor)


func step_ambient_vfx(delta: float) -> void:
	var w: Variant = _world()
	if w == null or w.vfx_pool == null or bool(w._is_headless):
		return

	if bool(w._sluice_open) and w.hydro_anchor != null:
		w._spray_vfx_timer = float(w._spray_vfx_timer) + delta
		if float(w._spray_vfx_timer) >= 0.45:
			w._spray_vfx_timer = 0.0
			var splash_pos: Vector3 = w.hydro_anchor.global_position + Vector3(-0.65, 0.55, 0.0)
			w.vfx_pool.spawn_routed_effect("mist_spray", splash_pos, Vector3.UP, Vector3(0.5, 1.4, 0.0), 0.9, 30, -1)

	var w_id: String = str(w.WEATHER_MODES[_weather_index]["id"])
	if (w_id == "rain" or w_id == "ash_storm") and w.player != null:
		w._weather_vfx_timer = float(w._weather_vfx_timer) + delta
		if float(w._weather_vfx_timer) >= 0.55:
			w._weather_vfx_timer = 0.0
			var sky_pos: Vector3 = w.player.global_position + Vector3(0.0, 9.0, 0.0)
			w.vfx_pool.spawn_routed_effect("rain_snow", sky_pos, Vector3.DOWN, Vector3(0.8, -6.0, 0.0), 1.0, 20, -1)


func populate_guild_stimuli(
	sim_state: Dictionary,
	delta: float,
	viewer_pos: Vector3,
	viewer_vel: Vector3 = Vector3.ZERO,
	eco_node: Node = null
) -> Dictionary:
	var hour_f: float = fposmod(float(sim_state.get("hour", 12.0)), 24.0)
	var weather_id: String = str(sim_state.get("weather", _weather_mode_id)).strip_edges().to_lower()
	if weather_id.is_empty():
		weather_id = "clear"
	var eff_vel: Vector3 = viewer_vel
	if eff_vel.length_squared() <= 1e-6 and _guild_has_last_viewer_pos and delta > 1e-4:
		eff_vel = (viewer_pos - _guild_last_viewer_pos) / delta
	_guild_last_viewer_pos = viewer_pos
	_guild_has_last_viewer_pos = true

	var viewer_speed: float = Vector2(eff_vel.x, eff_vel.z).length()
	var is_raining: bool = weather_id in ["rain", "storm", "heavy_rain", "ash_storm"]
	var splashing: bool = viewer_speed > 1.6 and viewer_pos.y <= 0.65

	_guild_treasure_nodes_scratch.clear()
	_guild_chase_targets_scratch.clear()
	_guild_perch_nodes_scratch.clear()

	var nearest_threat_pos: Variant = null
	var nearest_threat_dist_sq: float = 36.0 * 36.0
	var threat_level: float = 0.0
	var nearest_prey_pos: Variant = null
	var nearest_prey_dist_sq: float = 24.0 * 24.0

	if eco_node != null and is_instance_valid(eco_node) and eco_node.has_method("get_creatures"):
		var creatures_raw: Variant = eco_node.call("get_creatures")
		if creatures_raw is Array:
			for c_v: Variant in (creatures_raw as Array):
				if not (c_v is Dictionary):
					continue
				var c: Dictionary = c_v as Dictionary
				if not bool(c.get("alive", true)):
					continue
				var c_node: Node3D = c.get("node", null) as Node3D
				if c_node == null or not is_instance_valid(c_node):
					continue
				var c_pos: Vector3 = c_node.position
				var d_sq: float = (c_pos - viewer_pos).length_squared()
				var disp: String = str(c.get("disposition", "passive"))
				if disp == "hostile" and d_sq < nearest_threat_dist_sq:
					nearest_threat_dist_sq = d_sq
					nearest_threat_pos = c_pos
					var d_m: float = sqrt(d_sq)
					var proximity01: float = clampf(1.0 - (d_m / 36.0), 0.1, 1.0)
					var alert_bonus: float = 0.25 if (bool(c.get("in_combat", false)) or bool(c.get("hostile_glow", false))) else 0.0
					threat_level = clampf(proximity01 + alert_bonus, 0.0, 1.0)
				var g_id: String = str(c.get("ecology_guild", ""))
				if (g_id == "insect_forage_swarm" or g_id == "avian_flock_perch") and d_sq < nearest_prey_dist_sq:
					nearest_prey_dist_sq = d_sq
					nearest_prey_pos = c_pos
					if _guild_chase_targets_scratch.size() < 4:
						_guild_chase_targets_scratch.append(c_pos)

	var nearby_water_pos: Variant = null
	var nearby_fire_pos: Variant = null
	var w: Variant = _world()
	if w != null:
		if w.hydro_anchor != null and is_instance_valid(w.hydro_anchor):
			var hp: Vector3 = w.hydro_anchor.global_position
			if hp.distance_squared_to(viewer_pos) <= 56.0 * 56.0:
				nearby_water_pos = hp
		elif viewer_pos.y <= 3.0:
			nearby_water_pos = Vector3(viewer_pos.x, 0.0, viewer_pos.z)
		if w.has_method("_get_district_pos"):
			var wilds_p: Vector3 = w.call("_get_district_pos", "wilds_camp", Vector3(64.0, 2.4, -22.0)) as Vector3
			if wilds_p.distance_squared_to(viewer_pos) <= 48.0 * 48.0:
				nearby_fire_pos = wilds_p + Vector3(2.0, 0.2, -4.0)

	_guild_stimuli_scratch["day_phase01"] = clampf(hour_f / 24.0, 0.0, 1.0)
	_guild_stimuli_scratch["hour"] = hour_f
	_guild_stimuli_scratch["weather"] = weather_id
	_guild_stimuli_scratch["is_raining"] = is_raining
	_guild_stimuli_scratch["player_pos"] = viewer_pos
	_guild_stimuli_scratch["player_velocity"] = eff_vel
	_guild_stimuli_scratch["player_speed"] = viewer_speed
	_guild_stimuli_scratch["player_splashing"] = splashing
	_guild_stimuli_scratch["threat_pos"] = nearest_threat_pos
	_guild_stimuli_scratch["threat_level01"] = threat_level
	_guild_stimuli_scratch["nearby_fire_pos"] = nearby_fire_pos
	_guild_stimuli_scratch["nearby_water_pos"] = nearby_water_pos
	_guild_stimuli_scratch["insect_prey_pos"] = nearest_prey_pos
	_guild_stimuli_scratch["treasure_nodes"] = _guild_treasure_nodes_scratch
	_guild_stimuli_scratch["moving_chase_targets"] = _guild_chase_targets_scratch
	_guild_stimuli_scratch["flower_or_perch_nodes"] = _guild_perch_nodes_scratch

	sim_state["guild_stimuli"] = _guild_stimuli_scratch
	return _guild_stimuli_scratch


func step_track_a3_and_fallback_creatures(delta: float) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var cam_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
	if w.player != null and w.player.camera != null:
		cam_pos = w.player.camera.global_position

	if w._world_stream != null and is_instance_valid(w._world_stream):
		if w._world_stream.has_method("update_streaming"):
			w._world_stream.call("update_streaming", cam_pos, str(w._quality_tier), delta)
		elif w._world_stream.has_method("update_around"):
			w._world_stream.call("update_around", cam_pos, str(w._quality_tier), delta)

	if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and not _v7_visual_tour_active:
		var in_dung: bool = (w._dungeon_delve != null and is_instance_valid(w._dungeon_delve) and w._dungeon_delve.has_method("is_in_dungeon") and bool(w._dungeon_delve.call("is_in_dungeon")))
		if not in_dung:
			var p_pos_t: Vector3 = w.player.global_position if w.player != null else cam_pos
			var moved_far: bool = p_pos_t.distance_to(w._last_terrain_stream_pos as Vector3) >= 8.0 or str(w._quality_tier) != str(w._last_terrain_tier)
			if bool(w._v5_relief_active) and w._terrain_streamer.has_method("pump_visual_work"):
				if str(w._quality_tier) != str(w._last_terrain_tier) and w._terrain_streamer.has_method("set_relief_quality_tier"):
					w._terrain_streamer.call("set_relief_quality_tier", str(w._quality_tier))
				w.call("_sync_live_visual_focus_from_player", moved_far)
				if moved_far or bool(w.call("has_pending_visual_work")):
					w.call("pump_visual_work", 2.5)
					w._last_terrain_stream_pos = p_pos_t
					w._last_terrain_tier = str(w._quality_tier)
			elif bool(w._v5_relief_active) and w._terrain_streamer.has_method("stream_relief_around"):
				if str(w._quality_tier) != str(w._last_terrain_tier) and w._terrain_streamer.has_method("set_relief_quality_tier"):
					w._terrain_streamer.call("set_relief_quality_tier", str(w._quality_tier))
				var need_async_pump: bool = false
				if not moved_far and w._terrain_streamer.has_method("get_relief_streaming_stats"):
					var rst: Dictionary = w._terrain_streamer.call("get_relief_streaming_stats") as Dictionary
					need_async_pump = int(rst.get("pending_tiles", 0)) > 0 or int(rst.get("staging_tiles", 0)) > 0 or int(rst.get("ready_to_commit", 0)) > 0
				if moved_far or need_async_pump:
					if bool(w._v6_refined_streaming_active) and w._terrain_streamer.has_method("stream_relief_v6_around"):
						w._terrain_streamer.call("stream_relief_v6_around", p_pos_t, 1 if moved_far else 0, 2.0)
					else:
						w._terrain_streamer.call("stream_relief_around", p_pos_t, 1 if moved_far else 0, 2.0)
					w._last_terrain_stream_pos = p_pos_t
					w._last_terrain_tier = str(w._quality_tier)
			elif moved_far:
				if w._terrain_streamer.has_method("update_around"):
					w._terrain_streamer.call("update_around", p_pos_t, str(w._quality_tier))
					w._last_terrain_stream_pos = p_pos_t
					w._last_terrain_tier = str(w._quality_tier)
				elif w._terrain_streamer.has_method("update_streaming"):
					w._terrain_streamer.call("update_streaming", p_pos_t, str(w._quality_tier), delta)
					w._last_terrain_stream_pos = p_pos_t
					w._last_terrain_tier = str(w._quality_tier)

	w._last_sim_state = w.call("_query_runtime_state") as Dictionary
	w._last_sim_state["hour"] = float(w._world_minutes) / 60.0
	w._last_sim_state["day"] = int(w._world_day)
	w._last_sim_state["weather"] = str(w.WEATHER_MODES[_weather_index]["id"])
	w._last_sim_state["quality_tier"] = str(w._quality_tier)
	if w._npc_ecology != null and is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("step_visuals"):
		var eco_id: int = w._npc_ecology.get_instance_id()
		var ts_id: int = w._terrain_streamer.get_instance_id() if (w._terrain_streamer != null and is_instance_valid(w._terrain_streamer)) else 0
		var ws_id: int = w._world_stream.get_instance_id() if (w._world_stream != null and is_instance_valid(w._world_stream)) else 0
		if (eco_id != _ecology_terrain_bound_id or (ts_id != 0 and ts_id != _ecology_terrain_streamer_bound_id) or (ws_id != 0 and ws_id != _ecology_world_stream_bound_id)) and w._npc_ecology.has_method("bind_terrain_sources"):
			w._npc_ecology.call("bind_terrain_sources", w._terrain_streamer, w._world_stream)
			_ecology_terrain_bound_id = eco_id
			_ecology_terrain_streamer_bound_id = ts_id
			_ecology_world_stream_bound_id = ws_id
		var p_pos_eco: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
		var viewer_pos_eco: Vector3 = _resolve_active_viewer_pos(w)
		var p_vel_eco: Vector3 = w.player.velocity if (w.player != null and "velocity" in w.player) else Vector3.ZERO
		populate_guild_stimuli(w._last_sim_state, delta, p_pos_eco, p_vel_eco, w._npc_ecology)
		if bool(w._using_v04_combat_ecology) and w._combat_ecology_loop != null and is_instance_valid(w._combat_ecology_loop) and w._combat_ecology_loop.has_method("step_ecology_and_combat"):
			w._combat_ecology_loop.call("step_ecology_and_combat", delta, {
				"player_pos": p_pos_eco,
				"player_forward": w.call("_get_player_forward") as Vector3,
				"weather": str(w.WEATHER_MODES[_weather_index]["id"]),
				"hour": float(w._world_minutes) / 60.0,
				"skip_npc_visuals": true,
			})
		if w._npc_ecology is SeedNpcEcologyRuntime:
			(w._npc_ecology as SeedNpcEcologyRuntime).step_visuals(delta, w._last_sim_state, viewer_pos_eco)
		else:
			w._npc_ecology.call("step_visuals", delta, w._last_sim_state, viewer_pos_eco)
		return

	var t_sec: float = float(Time.get_ticks_msec()) * 0.001
	for c: Dictionary in w._fallback_creatures:
		var node: Node3D = c.get("node", null) as Node3D
		if node == null or not is_instance_valid(node):
			continue
		var base_p: Vector3 = c["base_pos"] as Vector3
		var ph: float = float(c["phase"])
		var chill_scale: float = 0.35 if str(c.get("status", "")) == "chilled" else 1.0
		node.position = base_p + Vector3(sin(t_sec * 0.7 * chill_scale + ph) * 0.65, 0.0, cos(t_sec * 0.5 * chill_scale + ph) * 0.65)


func get_active_wind_vector(weather_id: String) -> Vector3:
	match weather_id:
		"ash_storm":
			return Vector3(6.2, 0.0, -3.4)
		"rain":
			return Vector3(3.4, 0.0, -1.8)
		"overcast":
			return Vector3(2.1, 0.0, -1.2)
		_:
			return Vector3(1.1, 0.0, -0.7)


func is_indoors() -> bool:
	var w: Variant = _world()
	if w == null:
		return false
	return is_in_dungeon() or (is_instance_valid(w._native_visibility) and w._native_visibility.is_indoors())


func is_in_dungeon() -> bool:
	var w: Variant = _world()
	if w == null:
		return false
	return is_instance_valid(w._dungeon_delve) and w._dungeon_delve.has_method("is_in_dungeon") and bool(w._dungeon_delve.call("is_in_dungeon"))


func step_audio_and_footsteps(delta: float) -> void:
	var w: Variant = _world()
	if w == null or _audio_director == null or not is_instance_valid(_audio_director):
		return
	var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
	var w_id: String = str(w.WEATHER_MODES[_weather_index]["id"])
	var hour_f: float = float(w._world_minutes) / 60.0
	var hydro_p: Vector3 = w.hydro_anchor.global_position if w.hydro_anchor != null else Vector3(-318.0, 34.0, -482.0)
	var wheel_w: float = w.waterwheel_rig.get_angular_velocity_rad_s() if w.waterwheel_rig != null else 0.0
	var indoors: bool = is_indoors()

	if _audio_director.has_method("set_listener_orientation") and w.player != null:
		var fwd: Vector3 = w.call("_get_player_forward") as Vector3
		var right_v: Vector3 = fwd.cross(Vector3.UP).normalized()
		if right_v.length_squared() < 0.01:
			right_v = Vector3.RIGHT
		_audio_director.call("set_listener_orientation", fwd, right_v)

	if _audio_director.has_method("update_ambience"):
		_audio_director.call("update_ambience", p_pos, w_id, hour_f, hydro_p, wheel_w, indoors)

	if w.player != null:
		var loc_st: int = w.player.get_locomotion_state()
		var horiz_spd: float = Vector2(w.player.velocity.x, w.player.velocity.z).length()
		if (loc_st == PlayerController.LocomotionState.GROUNDED or loc_st == PlayerController.LocomotionState.SLOPE) and horiz_spd > 0.65:
			var interval: float = 0.28 if horiz_spd > 6.5 else 0.42
			_footstep_accum += delta
			if _footstep_accum >= interval:
				_footstep_accum = 0.0
				var step_cue: String = "footstep_stone"
				if w._active_buffs.has("wet") or p_pos.distance_to(hydro_p) < 5.0:
					step_cue = "footstep_water"
				elif str(w._active_district_id) == "wilds_camp":
					step_cue = "footstep_grass"
				play_sfx(step_cue, p_pos, 0.10)
		else:
			_footstep_accum = 0.0


# ------------------------------------------------------------------------------
# HUD Synchronization, Field Book & Speaker Framing
# ------------------------------------------------------------------------------

func update_hud_live(force: bool = false) -> void:
	var w: Variant = _world()
	if w == null or w.hud == null:
		return
	var now_usec: int = Time.get_ticks_usec()
	var day_val: int = int(w._world_day)
	var hour_val: int = int(float(w._world_minutes) / 60.0) % 24
	var min_val: int = int(w._world_minutes) % 60
	var district_id: String = str(w._active_district_id)
	var turn_based: bool = w.player.is_turn_based_mode() if w.player != null else false

	var header_dirty: bool = (
		force
		or not _hud_header_initialized
		or day_val != _hud_last_day
		or hour_val != _hud_last_hour
		or min_val != _hud_last_min
		or district_id != _hud_last_district_id
		or _weather_index != _hud_last_weather_idx
		or turn_based != _hud_last_turn_based
	)

	var hp_changed: bool = false
	var vitals_dirty: bool = false
	var hp_val: float = 0.0
	var max_hp_val: float = 0.0
	var stam_val: float = 0.0
	var max_stam_val: float = 0.0
	var mana_val: float = float(w._mana)
	var max_mana_val: float = float(w._max_mana)
	var hp_q: int = _hud_last_hp_q
	var max_hp_q: int = _hud_last_max_hp_q
	var stam_q: int = _hud_last_stamina_q
	var max_stam_q: int = _hud_last_max_stamina_q
	var mana_q: int = roundi(mana_val * 10.0)
	var max_mana_q: int = roundi(max_mana_val * 10.0)
	if w.player != null:
		var v: Dictionary = w.player.get_vitals()
		hp_val = float(v["hp"])
		max_hp_val = float(v["max_hp"])
		stam_val = float(v["stamina"])
		max_stam_val = float(v["max_stamina"])
		hp_q = roundi(hp_val * 10.0)
		max_hp_q = roundi(max_hp_val * 10.0)
		stam_q = roundi(stam_val * 10.0)
		max_stam_q = roundi(max_stam_val * 10.0)
		hp_changed = (hp_q != _hud_last_hp_q or max_hp_q != _hud_last_max_hp_q)
		vitals_dirty = (
			force
			or not _hud_vitals_initialized
			or hp_changed
			or stam_q != _hud_last_stamina_q
			or max_stam_q != _hud_last_max_stamina_q
			or mana_q != _hud_last_mana_q
			or max_mana_q != _hud_last_max_mana_q
		)

	var throttle_elapsed: bool = force or _hud_live_last_usec == 0 or (now_usec - _hud_live_last_usec) >= HUD_LIVE_THROTTLE_INTERVAL_USEC
	var telemetry_due: bool = force or _hud_telemetry_last_usec == 0 or (now_usec - _hud_telemetry_last_usec) >= HUD_TELEMETRY_INTERVAL_USEC
	var should_push_vitals: bool = vitals_dirty and (force or not _hud_vitals_initialized or hp_changed or throttle_elapsed)
	if not header_dirty and not should_push_vitals and not telemetry_due:
		_hud_live_updates_skipped += 1
		return

	if header_dirty:
		var clock_str: String = "第%d日 %02d:%02d" % [day_val, hour_val, min_val]
		var weather_str: String = str(w.WEATHER_MODES[_weather_index]["label"])
		w.hud.update_header(str(w.call("_get_district_label", district_id)), clock_str, weather_str, turn_based)
		_hud_last_day = day_val
		_hud_last_hour = hour_val
		_hud_last_min = min_val
		_hud_last_district_id = district_id
		_hud_last_weather_idx = _weather_index
		_hud_last_turn_based = turn_based
		_hud_header_initialized = true

	if should_push_vitals and w.player != null:
		w.hud.update_vitals(hp_val, max_hp_val, stam_val, max_stam_val, mana_val, max_mana_val)
		_hud_last_hp_q = hp_q
		_hud_last_max_hp_q = max_hp_q
		_hud_last_stamina_q = stam_q
		_hud_last_max_stamina_q = max_stam_q
		_hud_last_mana_q = mana_q
		_hud_last_max_mana_q = max_mana_q
		_hud_vitals_initialized = true

	if telemetry_due:
		_hud_telemetry_last_usec = now_usec
		var fps_val: float = Engine.get_frames_per_second()
		var fps_q: int = roundi(fps_val)
		var tier_str: String = str(w._quality_tier)
		var backend_str: String = str(w._runtime_backend_name)
		var tick_now: int = int(w.call("get_sim_tick"))
		var rev_now: int = int(w._last_sim_state.get("rev", int(w._cmd_seq)))
		var cmd_seq: int = int(w._cmd_seq)
		var err_cnt: int = int(w._rejected_cmd_count)
		var wheel_rpm: float = float(w._last_rust_mill_state.get("wheel_rpm", 0.0))
		var wheel_w: float = float(w._last_rust_mill_state.get("mechanical_power_w", 0.0))
		var bucket_l: float = float(w._last_rust_mill_state.get("bucket_liters", 0.0))
		var trough_l: float = float(w._last_rust_mill_state.get("trough_liters", 0.0))
		var flour_sacks: int = int(w._last_rust_mill_state.get("flour_sacks", int(w._inventory.get("flour_sacks", 0))))
		var sluice_open: bool = bool(w._sluice_open)
		var telem_key: Array = [
			fps_q, tier_str, backend_str, tick_now, rev_now, cmd_seq, err_cnt,
			roundi(wheel_rpm * 10.0), roundi(wheel_w), roundi(bucket_l * 10.0),
			roundi(trough_l * 10.0), flour_sacks, sluice_open,
		]
		if force or telem_key != _hud_last_telemetry_key:
			_hud_last_telemetry_key = telem_key
			var rt_str: String = "%s | Tick %d | Rev %d | Cmd %d (Err %d)" % [backend_str, tick_now, rev_now, cmd_seq, err_cnt]
			var sluice_txt: String = "开" if sluice_open else "关"
			var hydro_str: String = "水磨坊(闸:%s): %.1f RPM %.0fW | 面粉 %d 袋 | 桶 %.1fL | 槽 %.1fL" % [sluice_txt, wheel_rpm, wheel_w, flour_sacks, bucket_l, trough_l]
			w.hud.update_telemetry(fps_val, tier_str, rt_str, hydro_str, bucket_l)

	_hud_live_last_usec = now_usec
	_hud_live_updates_executed += 1


func get_hud_throttle_stats() -> Dictionary:
	return {
		"updates_executed": _hud_live_updates_executed,
		"updates_skipped": _hud_live_updates_skipped,
		"throttle_interval_ms": float(HUD_LIVE_THROTTLE_INTERVAL_USEC) / 1000.0,
		"telemetry_interval_ms": float(HUD_TELEMETRY_INTERVAL_USEC) / 1000.0,
	}


func refresh_hud_panels() -> void:
	var w: Variant = _world()
	if w == null or w.hud == null:
		return
	var explain: Array[String] = w.call("_fetch_explain_lines", 6) as Array[String]
	w.hud.update_journal(w._quests, explain)
	w.hud.update_inventory(w._inventory, int(w._weapon_bonus_pct))
	refresh_field_book()

	if w._dungeon_delve != null and is_instance_valid(w._dungeon_delve) and w._dungeon_delve.has_method("get_macro_world_summary"):
		var ms: Variant = w._dungeon_delve.call("get_macro_world_summary")
		if ms is Dictionary:
			w._last_macro_summary = ms as Dictionary

	if w._society_director != null and is_instance_valid(w._society_director):
		if w._society_director.has_method("get_all_factions"):
			var facs: Variant = w._society_director.call("get_all_factions")
			if facs is Dictionary:
				w._last_society_factions = facs as Dictionary
		if w._society_director.has_method("get_active_rumors"):
			var rums: Variant = w._society_director.call("get_active_rumors", float(w._world_minutes) / 60.0, str(w.WEATHER_MODES[_weather_index]["id"]))
			if rums is Array:
				w._last_society_rumors = rums as Array

	if w.hud.has_method("update_macro_and_society_journal"):
		w.hud.update_macro_and_society_journal(w._last_macro_summary, w._last_society_factions, w._last_society_rumors)

	if w._station_economy != null and is_instance_valid(w._station_economy) and w.hud.has_method("update_station_panel"):
		var est: Dictionary = w._station_economy.call("get_estate_status") as Dictionary if w._station_economy.has_method("get_estate_status") else {}
		if not str(w._active_station_type).is_empty() and w._station_economy.has_method("open_station"):
			var st_ref: Variant = w._station_economy.call("open_station", str(w._active_station_type), w._inventory, int(w._inventory.get("copper", 0)), {"day": int(w._world_day), "weather": str(w.WEATHER_MODES[_weather_index]["id"])})
			if st_ref is Dictionary and bool((st_ref as Dictionary).get("ok", false)):
				w._last_station_payload = st_ref as Dictionary
		w.hud.update_station_panel(w._last_station_payload, est)
		if w.hud.is_station_workshop_open():
			w.hud.update_station_workshop(w._last_station_payload)


func refresh_field_book() -> void:
	var w: Variant = _world()
	if w == null or w.hud == null:
		return
	var rpg: Node = null
	if is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("get_rpg_progression"):
		rpg = w._subsystem_hub.call("get_rpg_progression") as Node
	w.hud.update_field_book_profile(FieldLoadout.profile(
		w._inventory, w.call("_get_race_spec", str(w._selected_character_id)) as Dictionary, w._wardrobe_1p_sync, rpg, w.call("get_active_combat_weapon_state") as Dictionary))


func on_field_book_action(action: Dictionary) -> void:
	var w: Variant = _world()
	if w == null or w.hud == null or w.hud.get_active_panel() not in ["inventory", "character"]:
		return
	var done: bool = false
	match str(action.get("kind", "")):
		"hold":
			var slot: int = int(action.get("slot", -1))
			if FieldLoadout.TOOLS.has(slot):
				w.call("select_hotbar_slot", slot)
				w.hud.close_panels()
				return
		"use":
			if action.get("item_id") == "hearth_bread":
				done = eat_travel_ration()
		"equip", "unequip":
			done = FieldLoadout.transfer(action, w._inventory, w._wardrobe_1p_sync)
			if done:
				refresh_hud_panels()
	w.hud.show_field_book_action_status("已更新行囊" if done else "请检查库存及装备栏，先卸下同部位的衣物")


func eat_travel_ration() -> bool:
	var w: Variant = _world()
	if w == null or int(w._inventory.get("hearth_bread", 0)) <= 0:
		return false
	w._inventory["hearth_bread"] = int(w._inventory["hearth_bread"]) - 1
	if w.player != null:
		w.player.restore_vitals(35.0, 35.0)
	w.call("apply_player_buff", "well_fed", "Well-Fed", 120.0, Color(0.42, 0.86, 0.44, 1.0))
	play_sfx("ui_click", w.player.get_muzzle_origin() if w.player != null else w.global_position)
	refresh_hud_panels()
	return true


func frame_speaker(npc_id: String, position_hint: Vector3 = Vector3.INF) -> void:
	var w: Variant = _world()
	if w == null or not is_instance_valid(w.player):
		return
	var actor: Node3D = null
	if is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("get_npc_by_id"):
		var npc: Dictionary = w._npc_ecology.call("get_npc_by_id", npc_id) as Dictionary
		actor = npc.get("node") as Node3D
	if not is_instance_valid(actor) and not position_hint.is_finite():
		return
	if not is_instance_valid(_conversation_camera):
		_conversation_camera = ConversationCamera.new()
		_conversation_camera.name = "SpeakerView"
		w.add_child(_conversation_camera)
	_conversation_camera.begin(w.player, actor, position_hint)


# ------------------------------------------------------------------------------
# v0.7 Lighting Calibration, Ground Material Binding & Native Visual Tour
# ------------------------------------------------------------------------------

func normalize_v7_style_preset_code(raw_key: String) -> String:
	var clean: String = raw_key.strip_edges()
	if clean.is_empty():
		return V07_DEFAULT_STYLE_PRESET
	var up: String = clean.to_upper()
	if up == "A" or up.begins_with("A_") or up == "STYLE_A":
		return "A"
	if up == "B" or up.begins_with("B_") or up == "STYLE_B":
		return "B"
	if up == "C" or up.begins_with("C_") or up == "STYLE_C":
		return "C"
	return SeedCityCompositionRuntime.normalize_style_preset_code(clean)


func collect_v7_ground_shader_materials() -> Dictionary:
	var w: Variant = _world()
	var terrain_mats: Array[ShaderMaterial] = []
	var cobble_mats: Array[ShaderMaterial] = []
	if w == null:
		return {"terrain_materials": terrain_mats, "cobble_materials": cobble_mats}
	var seen: Dictionary = {}

	var consider_mat := func(raw_m: Variant) -> void:
		if not (raw_m is ShaderMaterial):
			return
		var sm: ShaderMaterial = raw_m as ShaderMaterial
		if sm == null or not is_instance_valid(sm) or sm.shader == null or not is_instance_valid(sm.shader):
			return
		var iid: int = sm.get_instance_id()
		if seen.has(iid):
			return
		var spath: String = str(sm.shader.resource_path).to_lower()
		var is_terrain: bool = spath.ends_with("seed_terrain_triplanar_pbr.gdshader")
		var is_cobble: bool = spath.ends_with("capital_cobble_relief.gdshader")
		if not is_terrain and not is_cobble:
			var scode: String = sm.shader.code
			if scode.find("v07_ground_style_preset") < 0:
				return
			is_cobble = scode.find("mortar_depth") >= 0
			is_terrain = not is_cobble
		seen[iid] = true
		if is_terrain:
			terrain_mats.append(sm)
		elif is_cobble:
			cobble_mats.append(sm)

	if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("get_terrain_material"):
		consider_mat.call(w._terrain_streamer.call("get_terrain_material"))
	if w._micro_landscape != null and is_instance_valid(w._micro_landscape) and w._micro_landscape.has_method("get_terrain_material"):
		consider_mat.call(w._micro_landscape.call("get_terrain_material"))
	if w._v5_horizon != null and is_instance_valid(w._v5_horizon) and w._v5_horizon.has_method("get_terrain_material"):
		consider_mat.call(w._v5_horizon.call("get_terrain_material"))
	if w._world_stream != null and is_instance_valid(w._world_stream) and w._world_stream.has_method("get_terrace_shader_material"):
		consider_mat.call(w._world_stream.call("get_terrace_shader_material"))

	var scan_roots: Array[Node] = []
	if w.world_stream_root != null and is_instance_valid(w.world_stream_root):
		scan_roots.append(w.world_stream_root)
	if w.hydro_anchor != null and is_instance_valid(w.hydro_anchor):
		scan_roots.append(w.hydro_anchor)
	var stack: Array[Node] = []
	for sr: Node in scan_roots:
		stack.append(sr)
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			consider_mat.call(mi.material_override)
			if mi.mesh != null:
				for s_idx: int in range(mi.mesh.get_surface_count()):
					consider_mat.call(mi.get_surface_override_material(s_idx))
					consider_mat.call(mi.mesh.surface_get_material(s_idx))
		for ch: Node in cur.get_children():
			stack.append(ch)

	return {
		"terrain_materials": terrain_mats,
		"cobble_materials": cobble_mats,
	}


func bind_v7_ground_materials_in_scene(style_code: String) -> Dictionary:
	var norm_code: String = normalize_v7_style_preset_code(style_code)
	var style_binding: Dictionary = SeedCityCompositionRuntime.get_style_preset_binding(norm_code)
	var g_preset: String = str(style_binding.get("ground_preset", SeedGroundMaterialBinding.PRESET_B_ID))
	var packet: Dictionary = SeedGroundMaterialBinding.build_default_packet(g_preset)
	if _v7_ground_material_binding == null:
		_v7_ground_material_binding = SeedGroundMaterialBinding.new()

	var found: Dictionary = collect_v7_ground_shader_materials()
	var terrain_mats: Array = found["terrain_materials"] as Array
	var cobble_mats: Array = found["cobble_materials"] as Array

	var bound_terrain: int = 0
	var bound_cobble: int = 0
	var all_ok: bool = true
	var surface_array_verdict: String = ""
	var surface_array_layers: int = 0
	var facade_array_verdict: String = ""
	var facade_array_layers: int = 0
	var isolated_arrays: bool = false

	if not terrain_mats.is_empty() and not cobble_mats.is_empty():
		var pair_res: Dictionary = _v7_ground_material_binding.bind_world_surface_and_facade_pair(
			terrain_mats[0] as ShaderMaterial,
			cobble_mats[0] as ShaderMaterial,
			packet
		)
		if bool(pair_res.get("ok", false)):
			bound_terrain += 1
			bound_cobble += 1
			surface_array_verdict = str(pair_res.get("surface_array_verdict", ""))
			surface_array_layers = int(pair_res.get("surface_array_layers", 0))
			facade_array_verdict = str(pair_res.get("facade_array_verdict", ""))
			facade_array_layers = int(pair_res.get("facade_array_layers", 0))
			isolated_arrays = bool(pair_res.get("isolated_arrays", false))
		else:
			all_ok = false
		for ti: int in range(1, terrain_mats.size()):
			var tm: ShaderMaterial = terrain_mats[ti] as ShaderMaterial
			if _v7_ground_material_binding.bind_ground_cover(tm, packet) == OK:
				var sa_t: Dictionary = _v7_ground_material_binding.bind_strict_surface_array(tm, true, 2)
				var fa_t: Dictionary = _v7_ground_material_binding.bind_facade_cliff_strata(tm)
				if bool(sa_t.get("ok", false)) and bool(fa_t.get("ok", false)):
					bound_terrain += 1
				else:
					all_ok = false
			else:
				all_ok = false
		for ci: int in range(1, cobble_mats.size()):
			var cm: ShaderMaterial = cobble_mats[ci] as ShaderMaterial
			if _v7_ground_material_binding.bind_ground_cover(cm, packet) == OK:
				var sa_c: Dictionary = _v7_ground_material_binding.bind_strict_surface_array(cm, true, 2)
				var fa_c: Dictionary = _v7_ground_material_binding.bind_retaining_wall_facade(cm)
				if bool(sa_c.get("ok", false)) and bool(fa_c.get("ok", false)):
					bound_cobble += 1
				else:
					all_ok = false
			else:
				all_ok = false
	else:
		for tm_v: Variant in terrain_mats:
			var tm_s: ShaderMaterial = tm_v as ShaderMaterial
			if _v7_ground_material_binding.bind_ground_cover(tm_s, packet) == OK:
				var sa_ts: Dictionary = _v7_ground_material_binding.bind_strict_surface_array(tm_s, true, 2)
				var fa_ts: Dictionary = _v7_ground_material_binding.bind_facade_cliff_strata(tm_s)
				if bool(sa_ts.get("ok", false)) and bool(fa_ts.get("ok", false)):
					bound_terrain += 1
					surface_array_verdict = str(sa_ts.get("verdict", surface_array_verdict))
					surface_array_layers = int(sa_ts.get("layer_count", surface_array_layers))
					facade_array_verdict = str(fa_ts.get("verdict", facade_array_verdict))
					facade_array_layers = int(fa_ts.get("layer_count", facade_array_layers))
					isolated_arrays = bool(fa_ts.get("isolated_array", isolated_arrays))
				else:
					all_ok = false
			else:
				all_ok = false
		for cm_v: Variant in cobble_mats:
			var cm_s: ShaderMaterial = cm_v as ShaderMaterial
			if _v7_ground_material_binding.bind_ground_cover(cm_s, packet) == OK:
				var sa_cs: Dictionary = _v7_ground_material_binding.bind_strict_surface_array(cm_s, true, 2)
				var fa_cs: Dictionary = _v7_ground_material_binding.bind_retaining_wall_facade(cm_s)
				if bool(sa_cs.get("ok", false)) and bool(fa_cs.get("ok", false)):
					bound_cobble += 1
					surface_array_verdict = str(sa_cs.get("verdict", surface_array_verdict))
					surface_array_layers = int(sa_cs.get("layer_count", surface_array_layers))
					facade_array_verdict = str(fa_cs.get("verdict", facade_array_verdict))
					facade_array_layers = int(fa_cs.get("layer_count", facade_array_layers))
					isolated_arrays = bool(fa_cs.get("isolated_array", isolated_arrays))
				else:
					all_ok = false
			else:
				all_ok = false

	var parity: Dictionary = {"ok": true, "parity_ok": true, "checked": false}
	if not terrain_mats.is_empty() and not cobble_mats.is_empty():
		parity = SeedGroundMaterialBinding.check_stone_scale_parity(
			terrain_mats[0] as ShaderMaterial,
			cobble_mats[0] as ShaderMaterial
		)
		var parity_ok: bool = bool(parity.get("parity_ok", parity.get("ok", false)))
		parity["ok"] = parity_ok
		parity["checked"] = true
		if not parity_ok:
			all_ok = false

	var terrain_snap: Dictionary = {}
	if not terrain_mats.is_empty():
		terrain_snap = SeedGroundMaterialBinding.snapshot_material_uniforms(terrain_mats[0] as ShaderMaterial)
	var cobble_snap: Dictionary = {}
	if not cobble_mats.is_empty():
		cobble_snap = SeedGroundMaterialBinding.snapshot_material_uniforms(cobble_mats[0] as ShaderMaterial)

	_v7_last_ground_bind_report = {
		"ok": all_ok and (bound_terrain + bound_cobble) > 0,
		"style_preset": norm_code,
		"ground_preset": g_preset,
		"bound_terrain_count": bound_terrain,
		"bound_cobble_count": bound_cobble,
		"total_bound_count": bound_terrain + bound_cobble,
		"surface_array_verdict": surface_array_verdict,
		"surface_array_layers": surface_array_layers,
		"facade_array_verdict": facade_array_verdict,
		"facade_array_layers": facade_array_layers,
		"isolated_arrays": isolated_arrays,
		"stone_scale_parity": parity,
		"terrain_uniforms": terrain_snap,
		"cobble_uniforms": cobble_snap,
	}
	return _v7_last_ground_bind_report.duplicate(true)


func apply_v5_environment_baseline(
	baseline_id: String,
	viewer_pos: Vector3 = Vector3.INF,
	overrides: Dictionary = {}
) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var norm_id: String = SeedLightingFrame.normalize_v5_baseline_id(baseline_id)
	var tier_s: String = str(overrides.get("quality_tier", str(w._quality_tier)))
	var frame: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame(norm_id, tier_s, overrides)
	if _v7_lighting_controller == null:
		_v7_lighting_controller = SeedLightingFrame.new()
	_v7_lighting_controller.bind_targets(w.sun_light, w.world_env, w, w.get_viewport())

	var apply_res: Dictionary = _v7_lighting_controller.apply_frame(frame, true)
	var effective_frame: Dictionary = apply_res.get("frame", frame) as Dictionary
	if effective_frame.is_empty():
		effective_frame = frame

	var intent_d: Dictionary = effective_frame.get("intent", {}) as Dictionary
	var sun_d: Dictionary = effective_frame.get("sun", {}) as Dictionary
	var fog_d: Dictionary = effective_frame.get("fog", {}) as Dictionary
	var tod_h: float = float(intent_d.get("time_of_day_h", 12.5))
	var cond_id: String = str(effective_frame.get("condition_id", norm_id))
	var w_id: String = str(intent_d.get("weather_id", "clear"))
	var day_phase: float = fposmod(tod_h / 24.0, 1.0)

	_v5_active_baseline_id = norm_id
	_v5_last_environment_frame = effective_frame.duplicate(true)
	_weather_mode_id = w_id
	w._world_minutes = tod_h * 60.0

	if sun_d.has("azimuth_deg"):
		var az_deg: float = float(sun_d["azimuth_deg"])
		if w.atmo_ctrl != null and is_instance_valid(w.atmo_ctrl):
			w.atmo_ctrl.sun_azimuth_degrees = az_deg
		if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
			_atmosphere_v2.set("sun_azimuth_degrees", az_deg)

	var aerial_rep: Dictionary = publish_environment_frame(effective_frame)
	record_atmo_quantized_state(day_phase)
	_sync_anchored_world_fixture_lights(w)

	var eff_viewer: Vector3 = viewer_pos
	if not eff_viewer.is_finite():
		var active_vp: Vector3 = _resolve_active_viewer_pos(w)
		if active_vp != Vector3.ZERO or (w.player != null and is_instance_valid(w.player)):
			eff_viewer = active_vp
		else:
			eff_viewer = Vector3(48.5, 13.7, -452.2)

	var fix_diag: Dictionary = {}
	if _fixture_lighting != null and is_instance_valid(_fixture_lighting):
		var solar_deg: float = rad_to_deg(float(sun_d.get("solar_elevation_rad", deg_to_rad(float(sun_d.get("elevation_deg", 45.0))))))
		_fixture_solar_deg = solar_deg
		var w_ctx: Dictionary = {
			"condition_id": cond_id,
			"weather_id": w_id,
			"rain_intensity_01": float(intent_d.get("rain_intensity", 0.0)),
			"wetness_01": float(intent_d.get("wetness", 0.0)),
			"sky_overcast_01": float(intent_d.get("cloud_cover", 0.14)),
			"fog_density": float(fog_d.get("volumetric_fog_density", fog_d.get("fog_density", 0.002))),
		}
		_fixture_lighting.apply_condition(cond_id, eff_viewer, tier_s)
		_fixture_lighting.update_viewer(eff_viewer, tier_s, solar_deg, w_ctx)
		if _fixture_lighting.has_method("get_diagnostics"):
			fix_diag = _fixture_lighting.call("get_diagnostics") as Dictionary

	var audit: Dictionary = audit_v5_environment({
		"frame": effective_frame,
		"quality_tier": tier_s,
	})
	return {
		"ok": bool(apply_res.get("ok", false)) and bool(audit.get("ok", false)),
		"requested_baseline_id": baseline_id,
		"baseline_id": norm_id,
		"condition_id": cond_id,
		"time_of_day_h": tod_h,
		"weather_id": w_id,
		"quality_tier": tier_s,
		"frame": effective_frame,
		"lighting_apply": apply_res,
		"aerial_sync": aerial_rep,
		"fixture_diagnostics": fix_diag,
		"audit": audit,
	}


func audit_v5_environment(options: Dictionary = {}) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	_sync_anchored_world_fixture_lights(w)
	var frame: Dictionary = options.get("frame", _v5_last_environment_frame) as Dictionary
	var tier_s: String = str(options.get("quality_tier", str(w._quality_tier)))
	if frame.is_empty():
		frame = SeedLightingFrame.resolve_v5_baseline_frame(_v5_active_baseline_id, tier_s)
	var audit_opts: Dictionary = {
		"frame": frame,
		"quality_tier": tier_s,
		"scene_root": w,
	}
	var res: Dictionary = V5EnvironmentDiagnosticsScript.audit_environment_state(
		w.sun_light,
		w.world_env,
		_fixture_lighting,
		audit_opts
	)
	_v5_last_environment_audit = res.duplicate(true)
	return res


func register_v5_streetwall_fixture_lights() -> Dictionary:
	var w: Variant = _world()
	if w == null or _fixture_lighting == null or not is_instance_valid(_fixture_lighting):
		return {"ok": false, "registered": 0, "reason": "fixture_lighting_unavailable"}
	if w._city_composition_runtime == null or not is_instance_valid(w._city_composition_runtime):
		return {"ok": false, "registered": 0, "reason": "composition_runtime_unavailable"}
	var host: Node3D = w._city_composition_runtime.call("get_v5_frontage_host") as Node3D
	if host == null or not is_instance_valid(host) or not host.is_inside_tree():
		return {"ok": false, "registered": 0, "reason": "v5_frontage_host_not_mounted"}
	var sol: Dictionary = w._city_composition_runtime.call("get_v5_frontage_solution") as Dictionary
	var placements: Array = sol.get("placements", []) as Array
	var added_total: int = 0
	var inv_host: Transform3D = host.global_transform.affine_inverse()
	for idx: int in range(placements.size()):
		if not (placements[idx] is Dictionary):
			continue
		var pl: Dictionary = placements[idx] as Dictionary
		var aid: String = str(pl.get("asset_id", "v5_streetwall_building"))
		var pid: String = str(pl.get("placement_id", "v5_sw_%04d" % idx))
		var entrances_in: Array[Dictionary] = []
		var raw_fix: Variant = pl.get("fixture_sockets_world", [])
		if raw_fix is Array:
			for fi: int in range((raw_fix as Array).size()):
				var f_v: Variant = (raw_fix as Array)[fi]
				if not (f_v is Dictionary):
					continue
				var fd: Dictionary = f_v as Dictionary
				var kind_s: String = str(fd.get("kind", "")).strip_edges().to_lower()
				if not (kind_s.contains("lantern") or kind_s.contains("brazier") or kind_s.contains("lamp") or kind_s.contains("sconce")):
					continue
				var pos_v: Variant = fd.get("world_pos", fd.get("at", null))
				var wp: Vector3 = Vector3.INF
				if pos_v is Vector3:
					wp = pos_v as Vector3
				elif pos_v is Array and (pos_v as Array).size() >= 3:
					wp = Vector3(float(pos_v[0]), float(pos_v[1]), float(pos_v[2]))
				if not wp.is_finite():
					continue
				var lp: Vector3 = inv_host * wp
				entrances_in.append({
					"id": str(fd.get("id", "sw_fix_%02d" % fi)),
					"position": lp,
					"kind": "entrance_lantern" if kind_s.contains("lantern") else "brazier",
					"hierarchy_role": "shopfront_window" if not kind_s.contains("brazier") else "corner_fill",
				})
		var out_xz := Vector2.ZERO
		var sn_v: Variant = pl.get("street_normal_xz", null)
		if sn_v is Array and (sn_v as Array).size() >= 2:
			out_xz = Vector2(float((sn_v as Array)[0]), float((sn_v as Array)[1]))
			if out_xz.length_squared() > 1e-4:
				out_xz = out_xz.normalized()
		var out_vec := Vector3(out_xz.x, 0.0, out_xz.y)
		var role_pl: String = str(pl.get("role", "")).strip_edges().to_lower()
		if entrances_in.is_empty():
			var raw_ent: Variant = pl.get("entrance_world_xyz", pl.get("entrance_world_positions", []))
			if raw_ent is Array and not (raw_ent as Array).is_empty():
				var ep_v: Variant = (raw_ent as Array)[0]
				var ewp: Vector3 = Vector3.INF
				if ep_v is Vector3:
					ewp = ep_v as Vector3
				elif ep_v is Array and (ep_v as Array).size() >= 3:
					ewp = Vector3(float(ep_v[0]), float(ep_v[1]), float(ep_v[2]))
				if ewp.is_finite():
					var lantern_wp: Vector3 = ewp + out_vec * 0.95 + Vector3(0.0, 2.85, 0.0)
					var elp: Vector3 = inv_host * lantern_wp
					var use_primary: bool = (idx % 2 == 0)
					entrances_in.append({
						"id": "sw_ent_spill_00",
						"position": elp,
						"kind": "street_lamp" if use_primary else "shopfront_window",
						"hierarchy_role": "primary_street" if use_primary else "shopfront_window",
						"color": Color(1.0, 0.62, 0.22, 1.0) if use_primary else Color(1.0, 0.69, 0.28, 1.0),
						"energy": 2.05 if use_primary else 1.45,
						"radius": 11.5 if use_primary else 8.5,
					})
		if entrances_in.is_empty() and role_pl != "alley_bridge_arch" and out_xz.length_squared() > 0.25:
			var cxz_v: Variant = pl.get("center_xz", null)
			if cxz_v is Array and (cxz_v as Array).size() >= 2:
				var cx: float = float((cxz_v as Array)[0])
				var cz: float = float((cxz_v as Array)[1])
				var fy: float = float(pl.get("floor_y_m", 0.0))
				var dm: float = float(pl.get("depth_m", 8.0))
				var facade_wp := Vector3(cx, fy, cz) + out_vec * (dm * 0.5 + 0.95) + Vector3(0.0, 2.9, 0.0)
				var use_primary_fb: bool = (idx % 2 == 0)
				entrances_in.append({
					"id": "sw_facade_lantern_00",
					"position": inv_host * facade_wp,
					"kind": "street_lamp" if use_primary_fb else "shopfront_window",
					"hierarchy_role": "primary_street" if use_primary_fb else "shopfront_window",
					"color": Color(1.0, 0.62, 0.22, 1.0) if use_primary_fb else Color(1.0, 0.69, 0.28, 1.0),
					"energy": 2.05 if use_primary_fb else 1.45,
					"radius": 11.5 if use_primary_fb else 8.5,
				})
		if not entrances_in.is_empty():
			added_total += _fixture_lighting.register_building_entrance_lights(
				host,
				aid,
				pid,
				Transform3D.IDENTITY,
				entrances_in,
				str(pl.get("district_id", "city"))
			)
	_v5_streetwall_fixtures_registered = added_total
	return {"ok": true, "registered": added_total, "placements_scanned": placements.size()}


func _sync_anchored_world_fixture_lights(w: Node) -> void:
	if w == null or not is_instance_valid(w):
		return
	var stack: Array[Node] = [w]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == _fixture_lighting:
			continue
		if cur is OmniLight3D or cur is SpotLight3D:
			var l3d: Light3D = cur as Light3D
			var nname: String = str(l3d.name)
			if nname == "SeedWarmLanternLiftFill":
				# Under V5-14 single-writer lighting, SeedFixtureLighting owns local fixture illumination.
				l3d.light_energy = 0.0
				l3d.visible = false
				continue
			var existing_key: String = str(l3d.get_meta("fixture_socket_key", "")).strip_edges()
			if existing_key.is_empty():
				var parent_name: String = str(l3d.get_parent().name) if l3d.get_parent() != null else ""
				var is_anchored_prop_light: bool = (
					nname in ["HearthGlow", "PortalBeaconLight", "ShrineLanternLight", "CampfireLight"]
					or parent_name.begins_with("Station_")
					or parent_name.begins_with("Interact_")
					or parent_name.begins_with("Brazier_")
					or parent_name == "DeepwellEntrancePortal"
				)
				if is_anchored_prop_light:
					l3d.set_meta("fixture_socket_key", "anchored_world_fixture:%s" % String(l3d.get_path()))
		for ch: Node in cur.get_children():
			stack.append(ch)


func apply_v7_calibrated_lighting_state(style_code: String, ablation_id: String = "plus_ssil_sdfgi_volfog") -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false}
	var norm_code: String = normalize_v7_style_preset_code(style_code)
	var style_binding: Dictionary = SeedCityCompositionRuntime.get_style_preset_binding(norm_code)
	var lighting_preset: String = str(style_binding.get("lighting_preset", "B_warm_sun_cool_sky"))
	var norm_ablation: String = SeedLightingFrame.normalize_ablation_profile_id(ablation_id)

	var preset_hour: float = float(style_binding.get("default_hour", SeedLightingFrame.DEFAULT_HERO_TIME_OF_DAY_H))
	var preset_weather_id: String = str(style_binding.get("default_weather_id", "clear"))
	var weather_d: Dictionary = build_current_weather_state()
	weather_d["weather_id"] = preset_weather_id
	weather_d["preset"] = preset_weather_id

	var cal_req: Dictionary = {
		"preset_id": lighting_preset,
		"ablation_profile_id": norm_ablation,
		"unified_aerial_active": true,
	}
	var cal_frame: Dictionary = SeedLightingFrame.resolve_calibrated_frame(
		preset_hour,
		weather_d,
		str(w._quality_tier),
		cal_req
	)
	if _v7_lighting_controller == null:
		_v7_lighting_controller = SeedLightingFrame.new()
	_v7_lighting_controller.bind_targets(w.sun_light, w.world_env, w, w.get_viewport())

	var apply_res: Dictionary = {}
	if bool(w._using_v04_perf_telemetry) and w._perf_telemetry_v2 != null and is_instance_valid(w._perf_telemetry_v2) and w._perf_telemetry_v2.has_method("apply_lighting_calibration"):
		var pt_cal: Variant = w._perf_telemetry_v2.call("apply_lighting_calibration", cal_req, preset_hour, weather_d, false)
		if pt_cal is Dictionary:
			apply_res = (pt_cal as Dictionary).get("lighting_apply", pt_cal) as Dictionary
	if apply_res.is_empty():
		apply_res = _v7_lighting_controller.apply_frame(cal_frame, true)
	var effective_frame: Dictionary = apply_res.get("frame", cal_frame) as Dictionary
	if effective_frame.is_empty():
		effective_frame = cal_frame

	w._world_minutes = preset_hour * 60.0
	var sun_d: Dictionary = effective_frame.get("sun", {}) as Dictionary
	if sun_d.has("azimuth_deg"):
		var az_deg: float = float(sun_d["azimuth_deg"])
		if w.atmo_ctrl != null and is_instance_valid(w.atmo_ctrl):
			w.atmo_ctrl.sun_azimuth_degrees = az_deg
		if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
			_atmosphere_v2.set("sun_azimuth_degrees", az_deg)

	if is_instance_valid(w._city_composition_runtime):
		w._city_composition_runtime.set("_active_style_preset", norm_code)
	var aerial_rep: Dictionary = publish_environment_frame(effective_frame)
	record_atmo_quantized_state(float(w._world_minutes) / (24.0 * 60.0))

	var grey_card: Dictionary = SeedLightingFrame.evaluate_grey_card_response(effective_frame)
	var eff_state: Dictionary = _v7_lighting_controller.capture_effective_lighting_state()
	return {
		"ok": bool(apply_res.get("ok", false)),
		"lighting_preset": lighting_preset,
		"ablation_profile_id": norm_ablation,
		"lighting_apply": apply_res,
		"frame": effective_frame,
		"grey_card_response": grey_card,
		"aerial_sync": aerial_rep,
		"effective_lighting_state": eff_state,
	}


func apply_visual_style_preset(preset_key: String) -> Dictionary:
	var w: Variant = _world()
	var norm_code: String = normalize_v7_style_preset_code(preset_key)
	var style_binding: Dictionary = SeedCityCompositionRuntime.get_style_preset_binding(norm_code)
	_style_preset = norm_code
	_v7_style_override_active = true

	var light_res: Dictionary = apply_v7_calibrated_lighting_state(norm_code, _v7_active_ablation_id)
	var ground_res: Dictionary = bind_v7_ground_materials_in_scene(norm_code)

	var receipt: Dictionary = {
		"ok": bool(light_res.get("ok", false)) and bool(ground_res.get("ok", false)),
		"preset_code": norm_code,
		"style_id": str(style_binding.get("style_id", "")),
		"lighting_preset": str(style_binding.get("lighting_preset", "")),
		"ground_preset": str(style_binding.get("ground_preset", "")),
		"palette_preset": str(style_binding.get("palette_preset", "")),
		"ablation_profile_id": _v7_active_ablation_id,
		"quality_tier": str(w._quality_tier) if w != null else "High",
		"lighting_apply": light_res.get("lighting_apply", {}),
		"grey_card_response": light_res.get("grey_card_response", {}),
		"aerial_sync": light_res.get("aerial_sync", {}),
		"effective_lighting_state": light_res.get("effective_lighting_state", {}),
		"ground_bind": ground_res,
		"ground_bind_ok": bool(ground_res.get("ok", false)),
		"ground_bind_count": int(ground_res.get("total_bound_count", 0)),
		"stone_scale_parity": ground_res.get("stone_scale_parity", {}),
	}
	if w != null:
		w.visual_style_preset_changed.emit(norm_code, receipt)
		if w.hud != null and is_instance_valid(w.hud) and w.hud.has_method("show_toast"):
			w.hud.show_toast("视觉风格预设 [%s]: %s" % [norm_code, str(style_binding.get("style_id", norm_code))], 2.0)
	return receipt


func cycle_visual_style_preset() -> Dictionary:
	var idx: int = V07_STYLE_PRESET_ORDER.find(_style_preset)
	if idx < 0:
		idx = 1
	var next_code: String = V07_STYLE_PRESET_ORDER[(idx + 1) % V07_STYLE_PRESET_ORDER.size()]
	return apply_visual_style_preset(next_code)


func apply_lighting_ablation(ablation_id: String) -> Dictionary:
	var norm_ab: String = SeedLightingFrame.normalize_ablation_profile_id(ablation_id)
	_v7_active_ablation_id = norm_ab
	_v7_style_override_active = true
	return apply_v7_calibrated_lighting_state(_style_preset, norm_ab)


func capture_effective_lighting_state() -> Dictionary:
	var w: Variant = _world()
	if _v7_lighting_controller != null:
		return _v7_lighting_controller.capture_effective_lighting_state()
	if w == null:
		return {}
	return SeedLightingFrame.capture_effective_lighting_state_for_targets(w.sun_light, w.world_env, w, w.get_viewport())


func has_legacy_harbor_plane_nodes() -> bool:
	var w: Variant = _world()
	if w == null:
		return false
	var stack: Array[Node] = [w]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		var nname: String = str(cur.name)
		if nname == "HarborChannelWater" or nname == "OuterSeaHorizonWater":
			return true
		for ch: Node in cur.get_children():
			stack.append(ch)
	return false


func parse_direct_v7_visual_tour_cli_args() -> Dictionary:
	if not _v7_cli_tour_config.is_empty():
		return _v7_cli_tour_config.duplicate(true)
	var args: PackedStringArray = OS.get_cmdline_user_args()
	if args.is_empty():
		args = OS.get_cmdline_args()
	var tour: String = ""
	var out_dir: String = ""
	var quit_on_done: bool = false
	var cam_ids: Array[String] = []
	for i: int in range(args.size()):
		var tok: String = str(args[i]).strip_edges()
		if tok == "--visual-tour" and i + 1 < args.size():
			tour = str(args[i + 1]).strip_edges()
		elif tok.begins_with("--visual-tour="):
			tour = tok.substr("--visual-tour=".length()).strip_edges()
		elif tok == "--visual-tour-out" and i + 1 < args.size():
			out_dir = str(args[i + 1]).strip_edges()
		elif tok.begins_with("--visual-tour-out="):
			out_dir = tok.substr("--visual-tour-out=".length()).strip_edges()
		elif tok == "--visual-tour-quit":
			quit_on_done = true
		elif tok.begins_with("--visual-tour-quit="):
			var qv: String = tok.substr("--visual-tour-quit=".length()).strip_edges().to_lower()
			quit_on_done = (qv == "1" or qv == "true" or qv == "yes")
		elif tok == "--visual-tour-cameras" and i + 1 < args.size():
			for part: String in str(args[i + 1]).split(",", false):
				var cp: String = part.strip_edges()
				if not cp.is_empty():
					cam_ids.append(cp)
		elif tok.begins_with("--visual-tour-cameras="):
			for part: String in tok.substr("--visual-tour-cameras=".length()).split(",", false):
				var cp: String = part.strip_edges()
				if not cp.is_empty():
					cam_ids.append(cp)
	if tour.is_empty():
		return {}
	return {
		"visual_tour": tour,
		"output_dir": out_dir,
		"quit_on_complete": quit_on_done,
		"camera_ids": cam_ids,
	}


func maybe_autostart_direct_visual_tour_v7() -> void:
	var w: Variant = _world()
	if w == null or bool(w._launch_config.get("managed_by_desktop_main", false)):
		return
	var anc: Node = w.get_parent()
	while anc != null:
		if anc.has_method("start_visual_tour") or str(anc.name) == "DesktopMain":
			return
		anc = anc.get_parent()
	var cli: Dictionary = parse_direct_v7_visual_tour_cli_args()
	if cli.is_empty():
		return
	var tour_arg: String = str(cli.get("visual_tour", "")).strip_edges()
	if tour_arg.is_empty():
		return
	var cfg_path: String = V07_VISUAL_TOUR_CONFIG_PATH
	if tour_arg.to_lower() != "v07" and tour_arg.to_lower() != "default" and tour_arg.to_lower() != "true":
		cfg_path = tour_arg
	w.call_deferred("start_visual_tour_v7", {
		"tour_config_path": cfg_path,
		"output_dir": str(cli.get("output_dir", "")),
		"quit_on_complete": bool(cli.get("quit_on_complete", false)),
		"camera_ids": cli.get("camera_ids", []),
		"quality_tier": str(w._quality_tier),
	})


func start_visual_tour_v7(options: Dictionary = {}) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "status": "refused", "error": "world_unavailable"}
	cancel_visual_tour_v7()
	_v7_native_capture = SeedNativeVisualCapture.new()
	_v7_visual_tour_external_poll = bool(options.get("external_poll", false))
	_v7_visual_tour_quit_on_done = bool(options.get("quit_on_complete", false))

	var cap_opts: Dictionary = options.duplicate(true)
	if not cap_opts.has("tour_config_path") or str(cap_opts["tour_config_path"]).strip_edges().is_empty():
		cap_opts["tour_config_path"] = V07_VISUAL_TOUR_CONFIG_PATH
	if not cap_opts.has("quality_tier") or str(cap_opts["quality_tier"]).strip_edges().is_empty():
		cap_opts["quality_tier"] = str(w._quality_tier)

	var err: Error = _v7_native_capture.begin_capture(w, cap_opts)
	var rec: Dictionary = _v7_native_capture.build_receipt()
	_v7_last_tour_receipt = rec.duplicate(true)
	if err != OK:
		_v7_visual_tour_active = false
		_v7_native_capture = null
		if _v7_visual_tour_quit_on_done and w.get_tree() != null:
			w.call_deferred("_quit_after_v7_visual_tour", 1)
		return {
			"ok": false,
			"error_code": int(err),
			"error": str(rec.get("last_error", "visual_tour_unavailable")),
			"status": str(rec.get("status", "refused")),
			"proof_backend": str(rec.get("proof_backend", "dummy_headless")),
			"native_godot_forward_plus": bool(rec.get("native_godot_forward_plus", false)),
			"receipt": rec,
		}
	_v7_visual_tour_active = true
	return {
		"ok": true,
		"error_code": int(OK),
		"status": "capturing",
		"state": _v7_native_capture.get_state_name(),
		"proof_backend": str(rec.get("proof_backend", "unknown")),
		"native_godot_forward_plus": bool(rec.get("native_godot_forward_plus", false)),
		"receipt": rec,
	}


func poll_visual_tour_v7() -> Dictionary:
	var w: Variant = _world()
	if _v7_native_capture == null or not _v7_native_capture.is_active():
		_v7_visual_tour_active = false
		return {
			"done": true,
			"active": false,
			"status": str(_v7_last_tour_receipt.get("status", "idle")),
			"receipt": _v7_last_tour_receipt.duplicate(true),
		}
	var step: Dictionary = _v7_native_capture.poll_capture()
	if bool(step.get("done", false)):
		var rec: Dictionary = _v7_native_capture.build_receipt()
		_v7_last_tour_receipt = rec.duplicate(true)
		_v7_visual_tour_active = false
		_v7_native_capture = null
		if _v7_style_override_active and w != null and not bool(w._cleaned_up):
			apply_v7_calibrated_lighting_state(_style_preset, _v7_active_ablation_id)
		var should_quit: bool = _v7_visual_tour_quit_on_done
		_v7_visual_tour_quit_on_done = false
		if should_quit and w != null and w.get_tree() != null:
			var exit_code: int = 0 if str(rec.get("status", "")) == "completed" else 1
			w.call_deferred("_quit_after_v7_visual_tour", exit_code)
	return step


func cancel_visual_tour_v7() -> void:
	if _v7_native_capture != null:
		_v7_native_capture.cancel_capture()
		_v7_last_tour_receipt = _v7_native_capture.build_receipt()
	_v7_native_capture = null
	_v7_visual_tour_active = false
	_v7_visual_tour_external_poll = false
	_v7_visual_tour_quit_on_done = false


func get_visual_tour_v7_status() -> Dictionary:
	var rec: Dictionary = _v7_native_capture.build_receipt() if _v7_native_capture != null else _v7_last_tour_receipt
	return {
		"active": _v7_visual_tour_active and _v7_native_capture != null and _v7_native_capture.is_active(),
		"state": _v7_native_capture.get_state_name() if _v7_native_capture != null else "IDLE",
		"status": str(rec.get("status", "idle")),
		"captures_completed": int(rec.get("captures_completed", 0)),
		"captures_expected": int(rec.get("captures_expected", 0)),
		"proof_backend": str(rec.get("proof_backend", "dummy_headless")),
		"native_godot_forward_plus": bool(rec.get("native_godot_forward_plus", false)),
		"is_mock_test": bool(rec.get("is_mock_test", false)),
	}


func get_visual_tour_v7_receipt() -> Dictionary:
	if _v7_native_capture != null:
		return _v7_native_capture.build_receipt()
	return _v7_last_tour_receipt.duplicate(true)


# ------------------------------------------------------------------------------
# Viewport, Player & HUD Signal Handlers
# ------------------------------------------------------------------------------

func on_viewport_size_changed() -> void:
	if _compositor_effect != null:
		var screen_gen: int = _compositor_effect.get_screen_generation()
		if screen_gen > 0:
			_compositor_effect.retire(screen_gen)


func on_interaction_target_changed(label: String, meta: Dictionary) -> void:
	var w: Variant = _world()
	if w == null:
		return
	if w.hud != null:
		w.hud.update_interaction_prompt(label, meta)
	if w._focus_highlight_ring != null:
		var has_target: bool = not label.strip_edges().is_empty()
		w._focus_ring_visible = has_target
		w._focus_highlight_ring.visible = has_target
		if has_target:
			var wpos: Vector3 = meta.get("world_position", Vector3.ZERO) as Vector3
			w._focus_target_pos = wpos
			w._focus_highlight_ring.global_position = wpos


func on_dodge_cancelled_attack() -> void:
	var w: Variant = _world()
	var combat_svc: Variant = _peer(&"world_combat")
	if combat_svc != null and combat_svc.has_method("on_dodge_cancelled_attack"):
		combat_svc.call("on_dodge_cancelled_attack")
	else:
		play_sfx("dodge_roll")
	if w != null and w.hud != null and w.player != null:
		w.hud.spawn_world_popup(w.player.global_position + Vector3(0.0, 1.8, 0.0), "DODGE CANCEL!", Color(0.72, 0.96, 1.0, 1.0), 1.0, w.player.camera)


func on_player_skill_cast_requested(slot_index: int, skill_name: String) -> void:
	var combat_svc: Variant = _peer(&"world_combat")
	if combat_svc != null and combat_svc.has_method("on_player_skill_cast"):
		combat_svc.call("on_player_skill_cast", slot_index, skill_name)


func on_player_locomotion_state_changed(prev_state: int, next_state: int) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
	if next_state == PlayerController.LocomotionState.ROLLING:
		play_sfx("dodge_roll", p_pos)
	elif next_state == PlayerController.LocomotionState.AIRBORNE and prev_state != PlayerController.LocomotionState.AIRBORNE:
		if w.player != null and w.player.velocity.y > 1.0:
			play_sfx("jump", p_pos)
	elif prev_state == PlayerController.LocomotionState.AIRBORNE and (next_state == PlayerController.LocomotionState.GROUNDED or next_state == PlayerController.LocomotionState.SLOPE):
		play_sfx("land", p_pos)


func on_combat_mode_toggled(is_turn_based: bool) -> void:
	var w: Variant = _world()
	if w == null:
		return
	w.call("submit_runtime_command", "combat_switch_mode", {
		"mode": "turn_based" if is_turn_based else "realtime",
	})
	var combat_svc: Variant = _peer(&"world_combat")
	if combat_svc != null and combat_svc.has_method("set_turn_based_mode"):
		var focus_pt: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
		combat_svc.call("set_turn_based_mode", is_turn_based, focus_pt)
	if w.hud != null:
		w.hud.show_toast("已切换为 %s" % ("回合战术模式" if is_turn_based else "实时动作模式"), 1.8)


func on_camera_distance_changed(preset_name: String, arm_length: float) -> void:
	var w: Variant = _world()
	_camera_first_person = arm_length <= 0.05
	if w != null and w.hud != null:
		w.hud.show_toast("镜头切换: %s (%.1fm)" % [preset_name, arm_length], 1.2)


func on_player_status_changed(hp: float, max_hp: float, stamina: float, max_stamina: float) -> void:
	var w: Variant = _world()
	if w != null and w.hud != null:
		w.hud.update_vitals(hp, max_hp, stamina, max_stamina, float(w._mana), float(w._max_mana))


func on_hud_modal_changed(is_open: bool, panel_name: String) -> void:
	var w: Variant = _world()
	if w == null:
		return
	if is_open and is_instance_valid(w._hunt) and w._hunt.active():
		w._hunt.action("cancel")
	if not is_open and panel_name == "dialogue" and is_instance_valid(_conversation_camera):
		_conversation_camera.end()
	if is_open and panel_name in ["inventory", "character"]:
		refresh_field_book()
	play_sfx("ui_click")
	if w.player != null:
		w.player.set_ui_focused(is_open)
	if is_open and _cursor_locked:
		set_cursor_locked(false)


func on_hud_race_selected(race_id: String) -> void:
	var w: Variant = _world()
	if w == null or bool(w._applying_customizer_receipt):
		return
	if w.hud != null and w.hud.has_method("is_character_customizer_open") and bool(w.hud.call("is_character_customizer_open")):
		return
	w.call("switch_playable_race", race_id)


func on_hud_craft_requested(recipe_id: String) -> void:
	var w: Variant = _world()
	if w == null:
		return
	if w.hud != null and w.hud.is_station_workshop_open():
		for recipe: Dictionary in w._last_station_payload.get("recipes", []):
			if recipe.get("recipe_id") == recipe_id and w._last_station_payload.get("station_type") == str(w._active_station_type):
				w.hud.show_station_craft_result(w.call("execute_station_recipe", recipe_id) as Dictionary)
				return
		w.hud.show_station_craft_result({"ok": false, "reason": "recipe_not_at_station"})
		return
	var cam: Camera3D = w.player.camera if w.player != null else null
	var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
	if recipe_id != "hearth_bread" and recipe_id != "quenched_blade" and recipe_id != "ember_lantern":
		if w._station_economy != null and is_instance_valid(w._station_economy) and w._station_economy.has_method("execute_recipe"):
			w.call("execute_station_recipe", recipe_id)
			return
	match recipe_id:
		"hearth_bread":
			if int(w._inventory.get("flour_sacks", 0)) >= 1 and int(w._inventory.get("water_vials", 0)) >= 1:
				w._inventory["flour_sacks"] = int(w._inventory["flour_sacks"]) - 1
				w._inventory["water_vials"] = int(w._inventory["water_vials"]) - 1
				w._inventory["hearth_bread"] = int(w._inventory.get("hearth_bread", 0)) + 1
				if w.player != null:
					w.player.restore_vitals(35.0, 35.0)
				w.call("apply_player_buff", "well_fed", "Well-Fed", 120.0, Color(0.42, 0.86, 0.44, 1.0))
				play_sfx("craft_anvil", p_pos)
				w.call("submit_runtime_command", "craft_item", {
					"output_item": "hearth_bread",
					"output_qty": 1,
					"required_power_j": 0,
				})
				if w.hud != null:
					w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+1 Hearth Bread | Well-Fed!", Color(0.56, 0.96, 0.52, 1.0), 1.1, cam)
					w.hud.show_toast("烘烤麦饼成功: 生命与精力 +35, 获得 Well-Fed 增益!")
					w.hud.push_log("烘烤麦饼成功: 生命与精力 +35, 获得 Well-Fed 增益!", "action")
			else:
				play_sfx("ui_error", p_pos)
				if w.hud != null:
					w.hud.show_toast("材料不足: 需要精磨面粉 x1 + 净水瓶 x1")
		"quenched_blade":
			if int(w._inventory.get("iron_ingots", 0)) >= 1 and int(w._inventory.get("water_vials", 0)) >= 1:
				w._inventory["iron_ingots"] = int(w._inventory["iron_ingots"]) - 1
				w._inventory["water_vials"] = int(w._inventory["water_vials"]) - 1
				w._weapon_bonus_pct = int(w._weapon_bonus_pct) + 20
				w.call("apply_player_buff", "blade_quenched", "Blade Quenched +%d%%" % int(w._weapon_bonus_pct), -1.0, Color(0.96, 0.78, 0.28, 1.0))
				play_sfx("craft_anvil", p_pos)
				w.call("submit_runtime_command", "craft_item", {
					"output_item": "quenched_blade",
					"output_qty": 1,
					"required_power_j": 0,
				})
				if w.hud != null:
					w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "Blade Quenched +%d%%!" % int(w._weapon_bonus_pct), Color(1.0, 0.86, 0.34, 1.0), 1.15, cam)
					w.hud.show_toast("淬火锻刃成功: 晨曦长剑威力 +%d%%!" % int(w._weapon_bonus_pct))
					w.hud.push_log("淬火锻刃成功: 晨曦长剑威力 +%d%%!" % int(w._weapon_bonus_pct), "action")
			else:
				play_sfx("ui_error", p_pos)
				if w.hud != null:
					w.hud.show_toast("材料不足: 需要铁锭 x1 + 净水瓶 x1")
		"ember_lantern":
			if int(w._inventory.get("ember_shards", 0)) >= 1 and int(w._inventory.get("iron_ingots", 0)) >= 1:
				w._inventory["ember_shards"] = int(w._inventory["ember_shards"]) - 1
				w._inventory["iron_ingots"] = int(w._inventory["iron_ingots"]) - 1
				w._inventory["copper"] = int(w._inventory.get("copper", 0)) + 30
				play_sfx("coin_clink", p_pos)
				w.call("submit_runtime_command", "craft_item", {
					"output_item": "ember_lantern",
					"output_qty": 1,
					"required_power_j": 0,
				})
				if w.hud != null:
					w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+30g", Color(1.0, 0.88, 0.34, 1.0), 1.15, cam)
					w.hud.show_toast("制成烬火提灯并售出: 获得 +30 铜币!")
					w.hud.push_log("制成烬火提灯并售出: 获得 +30 铜币!", "action")
			else:
				play_sfx("ui_error", p_pos)
				if w.hud != null:
					w.hud.show_toast("材料不足: 需要余烬结晶 x1 + 铁锭 x1")
	refresh_hud_panels()


func on_weather_cycle() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if _v7_style_override_active:
		_v7_style_override_active = false
		if w.atmo_ctrl != null and is_instance_valid(w.atmo_ctrl):
			w.atmo_ctrl.sun_azimuth_degrees = SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG
		if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
			_atmosphere_v2.set("sun_azimuth_degrees", SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG)
		if w._perf_telemetry_v2 != null and is_instance_valid(w._perf_telemetry_v2) and w._perf_telemetry_v2.has_method("clear_lighting_calibration"):
			w._perf_telemetry_v2.call("clear_lighting_calibration")
	_weather_index = (_weather_index + 1) % w.WEATHER_MODES.size()
	var wm: Dictionary = w.WEATHER_MODES[_weather_index]
	var w_id: String = str(wm["id"])
	_weather_mode_id = w_id
	if w.atmo_ctrl != null:
		w.atmo_ctrl.set_weather(w_id)
	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2) and _atmosphere_v2.has_method("set_everyday_weather"):
		_atmosphere_v2.call("set_everyday_weather", map_weather_id_to_v2(w_id))
	if w.fluid_interaction != null and w.hydro_anchor != null:
		var ap: Vector3 = w.hydro_anchor.global_position
		w.fluid_interaction.set_stream_environment(
			ap + Vector3(-1.3, 0.0, -0.8),
			ap + Vector3(0.3, 6.2, 0.8),
			ap.y + 6.0,
			Vector3(0.4, -3.6, 0.0),
			float(wm["rain_rate"]),
			"water"
		)
	if bool(w._v5_relief_active):
		sync_v5_aerial_atmosphere()
	record_atmo_quantized_state(float(w._world_minutes) / (24.0 * 60.0))
	w.call("submit_runtime_command", "set_weather", {"weather": w_id})
	var soc: Variant = _peer(&"world_society")
	if soc != null and soc.has_method("notify_weather_changed"):
		soc.call("notify_weather_changed", w_id)
	if w.hud != null:
		w.hud.show_toast("天气已切换为: %s" % str(wm["label"]), 1.8)
		w.hud.push_log("天气已切换为" + str(wm["label"]))


func on_day_night_jump() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if _v7_style_override_active:
		_v7_style_override_active = false
		if w.atmo_ctrl != null and is_instance_valid(w.atmo_ctrl):
			w.atmo_ctrl.sun_azimuth_degrees = SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG
		if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2):
			_atmosphere_v2.set("sun_azimuth_degrees", SeedCityCompositionRuntime.CAPITAL_HERO_SUN_AZIMUTH_DEG)
		if w._perf_telemetry_v2 != null and is_instance_valid(w._perf_telemetry_v2) and w._perf_telemetry_v2.has_method("clear_lighting_calibration"):
			w._perf_telemetry_v2.call("clear_lighting_calibration")
	var hour_val: int = int(float(w._world_minutes) / 60.0) % 24
	if hour_val >= 6 and hour_val < 18:
		w._world_minutes = 21.5 * 60.0
	else:
		w._world_minutes = 9.5 * 60.0
	if w.atmo_ctrl != null:
		w.atmo_ctrl.set_time_of_day(float(w._world_minutes) / (24.0 * 60.0))
	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2) and _atmosphere_v2.has_method("set_day_phase"):
		_atmosphere_v2.call("set_day_phase", float(w._world_minutes) / (24.0 * 60.0))
	if bool(w._v5_relief_active):
		sync_v5_aerial_atmosphere()
	record_atmo_quantized_state(float(w._world_minutes) / (24.0 * 60.0))
	if w.hud != null:
		var label: String = "静谧夜晚 (生物微光眼瞳与城灯亮起)" if int(float(w._world_minutes) / 60.0) >= 18 else "晨光晴昼"
		w.hud.show_toast("昼夜切换: " + label, 2.2)
		w.hud.push_log("昼夜切换为" + label)


func cleanup_presentation_runtime() -> void:
	var w: Variant = _world()
	if w != null and not bool(w._is_headless) and _cursor_locked:
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
		_cursor_locked = false
	if is_instance_valid(_conversation_camera):
		_conversation_camera.end()
		_conversation_camera.queue_free()
		_conversation_camera = null
	teardown_compositor_effect()
	if _vessel_helm_ctrl != null and is_instance_valid(_vessel_helm_ctrl):
		if _vessel_helm_ctrl.has_method("shutdown"):
			_vessel_helm_ctrl.call("shutdown")
	_vessel_helm_ctrl = null
	_using_v04_vessel_helm = false
	cancel_visual_tour_v7()
	_v7_native_capture = null
	_v7_last_tour_receipt.clear()
	_v7_cli_tour_config.clear()
	if _v7_lighting_controller != null:
		_v7_lighting_controller.unbind_targets()
	_v7_lighting_controller = null
	_v7_ground_material_binding = null
	_v7_last_ground_bind_report.clear()
	_v5_active_baseline_id = "noon_clear"
	_v5_last_environment_frame.clear()
	_v5_last_environment_audit.clear()
	_v5_streetwall_fixtures_registered = 0
	_v7_style_override_active = false
	if _audio_director != null and is_instance_valid(_audio_director) and _audio_director.has_method("clear_audio"):
		_audio_director.call("clear_audio")
	_audio_director = null
	_using_track_b6_audio = false
	if _vessel_wind_rig != null and is_instance_valid(_vessel_wind_rig) and _vessel_wind_rig.has_method("shutdown"):
		_vessel_wind_rig.call("shutdown")
	_vessel_wind_rig = null
	_using_v02_vessel = false
	if _atmosphere_v2 != null and is_instance_valid(_atmosphere_v2) and _atmosphere_v2.has_method("shutdown"):
		_atmosphere_v2.call("shutdown")
	_atmosphere_v2 = null
	_using_v02_atmosphere = false
	if _harbor_water_root != null and is_instance_valid(_harbor_water_root):
		for wchild: Node in _harbor_water_root.get_children():
			if wchild is MeshInstance3D:
				(wchild as MeshInstance3D).material_override = null
				(wchild as MeshInstance3D).mesh = null
		if _harbor_water_root.get_parent() != null:
			_harbor_water_root.get_parent().remove_child(_harbor_water_root)
		_harbor_water_root.free()
	_harbor_water_root = null
	if _harbor_water_mat != null:
		_harbor_water_mat.shader = null
	_harbor_water_mat = null
	if _waterfall_volume_mesh != null and is_instance_valid(_waterfall_volume_mesh):
		_waterfall_volume_mesh.material_override = null
		_waterfall_volume_mesh.mesh = null
		if _waterfall_volume_mesh.get_parent() != null:
			_waterfall_volume_mesh.get_parent().remove_child(_waterfall_volume_mesh)
		_waterfall_volume_mesh.free()
	_waterfall_volume_mesh = null
	if _waterfall_volume_mat != null:
		_waterfall_volume_mat.shader = null
	_waterfall_volume_mat = null
	_v5_aerial_sync_report.clear()
	_v5_aerial_last_synced_signature = ""
	_v5_aerial_cache_dirty = true
	_v5_water_last_synced_tier = ""
	_last_atmo_sun_elev_deg = -999.0
	_last_atmo_preset_id = ""
	_last_atmo_weather_index = -1
	_last_atmo_quality_tier = ""
	_sky_biome_cell = Vector2i.MAX
	_sky_biome_alpine = false
	_sky_biome_context.clear()
	_fixture_lighting = null
	if _perf_debug_overlay != null and is_instance_valid(_perf_debug_overlay):
		if _perf_debug_overlay.has_method("cleanup"):
			_perf_debug_overlay.call("cleanup")
		if _perf_debug_overlay.get_parent() != null:
			_perf_debug_overlay.get_parent().remove_child(_perf_debug_overlay)
		_perf_debug_overlay.free()
	_perf_debug_overlay = null
	_perf_debug_overlay_enabled = false
	_reset_hud_and_perf_runtime_caches()


var _perf_debug_overlay: Node = null
var _perf_debug_overlay_enabled: bool = false


func _reset_hud_and_perf_runtime_caches() -> void:
	_hud_live_last_usec = 0
	_hud_telemetry_last_usec = 0
	_hud_last_day = -1
	_hud_last_hour = -1
	_hud_last_min = -1
	_hud_last_district_id = ""
	_hud_last_weather_idx = -1
	_hud_last_turn_based = false
	_hud_header_initialized = false
	_hud_vitals_initialized = false
	_hud_last_hp_q = -1
	_hud_last_max_hp_q = -1
	_hud_last_stamina_q = -1
	_hud_last_max_stamina_q = -1
	_hud_last_mana_q = -1
	_hud_last_max_mana_q = -1
	_hud_last_telemetry_key.clear()
	_hud_live_updates_executed = 0
	_hud_live_updates_skipped = 0
	_perf_device_profile.clear()
	_perf_cpu_ring = PackedFloat32Array()
	_perf_gpu_ring = PackedFloat32Array()
	_perf_frames_recorded = 0
	_perf_spikes_33ms = 0
	_perf_spikes_50ms = 0
	_perf_overlay_last_refresh_usec = 0
	_perf_last_live_receipt.clear()


func _apply_perf_overlay_visibility(enabled: bool) -> void:
	if _perf_debug_overlay == null or not is_instance_valid(_perf_debug_overlay):
		return
	if _perf_debug_overlay.has_method("set_dev_overlay_enabled"):
		_perf_debug_overlay.call("set_dev_overlay_enabled", enabled)
	elif _perf_debug_overlay.has_method("set_opt_in_enabled"):
		_perf_debug_overlay.call("set_opt_in_enabled", enabled)
	elif _perf_debug_overlay is CanvasLayer:
		(_perf_debug_overlay as CanvasLayer).visible = enabled
	elif _perf_debug_overlay is CanvasItem:
		(_perf_debug_overlay as CanvasItem).visible = enabled


func set_perf_debug_overlay_enabled(enabled: bool) -> bool:
	_perf_debug_overlay_enabled = enabled
	if not enabled:
		_apply_perf_overlay_visibility(false)
		return false
	if _perf_debug_overlay == null or not is_instance_valid(_perf_debug_overlay):
		var ov_script: Script = load("res://scripts/performance/perf_debug_overlay.gd") as Script
		if ov_script == null:
			_perf_debug_overlay_enabled = false
			return false
		var inst: Node = ov_script.new() as Node
		if inst == null:
			_perf_debug_overlay_enabled = false
			return false
		inst.name = "M4PerfDebugOverlay"
		_perf_debug_overlay = inst
		if _presentation_root != null and is_instance_valid(_presentation_root):
			attach_owned_node(_perf_debug_overlay, _presentation_root)
		elif _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
			attach_owned_node(_perf_debug_overlay, _context.world_root)
	_apply_perf_overlay_visibility(true)
	if not _perf_last_live_receipt.is_empty():
		update_perf_debug_overlay(_perf_last_live_receipt)
	else:
		update_perf_debug_overlay(build_live_perf_receipt())
	return true


func toggle_perf_debug_overlay() -> bool:
	return set_perf_debug_overlay_enabled(not _perf_debug_overlay_enabled)


func is_perf_debug_overlay_enabled() -> bool:
	return _perf_debug_overlay_enabled


func update_perf_debug_overlay(receipt: Dictionary) -> void:
	if not _perf_debug_overlay_enabled or _perf_debug_overlay == null or not is_instance_valid(_perf_debug_overlay):
		return
	if _perf_debug_overlay.has_method("update_from_receipt"):
		_perf_debug_overlay.call("update_from_receipt", receipt)


func record_perf_frame(cpu_frame_ms: float, gpu_frame_ms: Variant = "unknown", breakdown: Dictionary = {}) -> Dictionary:
	var pipelined: Dictionary = PassBudgetModelScript.compute_pipelined_frame_ms(cpu_frame_ms, gpu_frame_ms)
	var safe_cpu: float = float(pipelined["cpu_ms"])
	var eff_ms: float = float(pipelined["effective_frame_ms"])
	var gpu_known: bool = bool(pipelined["gpu_known"])
	var safe_gpu: float = float(pipelined["gpu_ms"]) if gpu_known else -1.0

	_perf_frames_recorded += 1
	if eff_ms > 33.0:
		_perf_spikes_33ms += 1
	if eff_ms > 50.0:
		_perf_spikes_50ms += 1
	if _perf_cpu_ring.size() >= PERF_RING_CAPACITY:
		_perf_cpu_ring.remove_at(0)
	_perf_cpu_ring.append(safe_cpu)
	if gpu_known:
		if _perf_gpu_ring.size() >= PERF_RING_CAPACITY:
			_perf_gpu_ring.remove_at(0)
		_perf_gpu_ring.append(safe_gpu)

	# Feed live frame load to M4-02 SeedStreamingGovernor + refinement scheduler
	var streaming: Variant = _peer(&"world_streaming")
	if streaming != null:
		if streaming.has_method("report_frame_load_to_refinement"):
			streaming.call("report_frame_load_to_refinement", safe_cpu, safe_gpu)
		elif streaming.has_method("observe_governor_frame_load"):
			streaming.call("observe_governor_frame_load", safe_cpu, gpu_frame_ms)

	# Forward frame sample to peer WorldDiagnostics / active M4PerfCapture safely
	var diag: Variant = _peer(&"world_diagnostics")
	if diag != null:
		var pc_v: Variant = diag.get("_perf_capture")
		if pc_v is Node and is_instance_valid(pc_v) and (pc_v as Node).has_method("record_frame"):
			(pc_v as Node).call("record_frame", {
				"cpu_frame_ms": safe_cpu,
				"process_ms": safe_cpu,
				"gpu_frame_ms": safe_gpu if gpu_known else "unknown",
				"subsystems_ms": breakdown,
			})
		elif diag.has_method("record_perf_frame"):
			diag.call("record_perf_frame", safe_cpu, gpu_frame_ms, breakdown)

	if _perf_debug_overlay_enabled:
		var now_usec: int = Time.get_ticks_usec()
		if _perf_overlay_last_refresh_usec == 0 or (now_usec - _perf_overlay_last_refresh_usec) >= PERF_OVERLAY_REFRESH_INTERVAL_USEC:
			_perf_overlay_last_refresh_usec = now_usec
			_perf_last_live_receipt = build_live_perf_receipt()
			update_perf_debug_overlay(_perf_last_live_receipt)

	return {
		"frame_count": _perf_frames_recorded,
		"cpu_frame_ms": safe_cpu,
		"gpu_frame_ms": safe_gpu if gpu_known else "unknown",
		"effective_frame_ms": eff_ms,
		"spikes_33ms": _perf_spikes_33ms,
		"spikes_50ms": _perf_spikes_50ms,
	}


func build_live_perf_receipt() -> Dictionary:
	var w: Variant = _world()
	var tier: String = str(w._quality_tier) if w != null else (_context.quality_tier if _context != null else "High")
	var cpu_arr: Array = []
	for v: float in _perf_cpu_ring:
		cpu_arr.append(v)
	var gpu_arr: Array = []
	for gv: float in _perf_gpu_ring:
		gpu_arr.append(gv)
	var cpu_sum: Dictionary = PassBudgetModelScript.summarize_series(cpu_arr)
	var gpu_sum: Dictionary = PassBudgetModelScript.summarize_series(gpu_arr) if not gpu_arr.is_empty() else {"p95": null}
	var tb: Dictionary = PassBudgetModelScript.get_tier_budget(tier)
	var cpu_p95_ok: bool = cpu_sum.get("p95", null) == null or float(cpu_sum["p95"]) <= float(tb["frame_p95_target_ms"])
	var gpu_p95_ok: bool = gpu_sum.get("p95", null) == null or float(gpu_sum["p95"]) <= float(tb["frame_p95_target_ms"])
	var verdict: String = "pass" if (cpu_p95_ok and gpu_p95_ok and _perf_spikes_50ms == 0) else "degraded"
	return {
		"quality_tier": tier,
		"frames_recorded": _perf_frames_recorded,
		"cpu": {"frame_ms": cpu_sum},
		"gpu": {"frame_ms": gpu_sum},
		"spikes": {
			"count_over_33ms": _perf_spikes_33ms,
			"count_over_50ms": _perf_spikes_50ms,
		},
		"pass_verdict": verdict,
	}


# ------------------------------------------------------------------------------
# Unified Service Lifecycle
# ------------------------------------------------------------------------------

func _on_configure(context: WorldContext) -> Error:
	_reset_hud_and_perf_runtime_caches()
	_style_preset = set_style_preset(str(context.launch_config.get("visual_style_preset", _style_preset)))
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
	var cpu_ms: float = float(Performance.get_monitor(Performance.TIME_PROCESS)) * 1000.0
	if not is_finite(cpu_ms) or cpu_ms <= 0.0:
		cpu_ms = clampf(delta * 1000.0, 0.0, 250.0)
	if _perf_device_profile.is_empty():
		_perf_device_profile = PerfTelemetryCollectorScript.collect_device_profile()
	var vp: Viewport = null
	var w: Variant = _world()
	if w != null and w.has_method("get_viewport"):
		vp = w.get_viewport() as Viewport
	var gpu_ms: Variant = PerfTelemetryCollectorScript.probe_native_gpu_frame_ms(vp, _perf_device_profile)
	record_perf_frame(cpu_ms, gpu_ms, {})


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
	cleanup_presentation_runtime()
	_presentation_root = null

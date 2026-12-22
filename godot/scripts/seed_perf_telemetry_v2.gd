class_name SeedPerfTelemetryV2
extends Node

## V04-PERF-REGRESSION (Astra V03-X + V03-Z):
## 4-Tier 1080p60 Performance Profiler (`Low / Medium / High / Ultra`) & Visual Budget Governor.
##
## Hardware Baseline:
## - NVIDIA RTX 3060 / RTX 3070 @ 1920x1080, targeting High >= 60 FPS (p95 <= 16.67 ms).
##
## Strict Invariants:
## - Scales ONLY visual/rendering budgets (shadow resolution & cascades, horizon ring density,
##   foliage draw distance, water reflection detail, volumetric fog samples, prop visibility
##   range, HLOD thresholds, particle ratios).
## - NEVER modifies Rust `SeedRuntimeNode` physics, simulation tick rate (sim_hz = 60),
##   hydro-mill mechanical power ledger, fluid mass conservation, collision shapes, or
##   authored LOD0 rules.
## - Zero per-frame heap allocation in `_process()` (pre-allocated rolling frame-time ring buffer).
## - Zero orphan node leaks on detach / teardown.

signal quality_tier_changed(tier: String, visual_budget: Dictionary)
signal telemetry_sampled(snapshot: Dictionary)
signal lighting_calibration_changed(effective_state: Dictionary)

const TELEMETRY_SCHEMA: String = "seed_perf_telemetry_v2"
const HARDWARE_BASELINE: String = "nvidia_rtx_3060_3070_1080p60"
const TARGET_RESOLUTION: String = "1920x1080"
const TARGET_FPS: float = 60.0
const TARGET_FRAME_MS: float = 16.67
const RING_BUFFER_CAPACITY: int = 180

const QUALITY_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]

const SIM_INVARIANTS: Dictionary = {
	"sim_hz": 60,
	"rust_physics_invariant": true,
	"world_rules_locked": true,
	"collision_geometry_locked": true,
	"fluid_mass_conserved": true,
	"power_ledger_invariant": true,
	"authored_lod0_preserved": true,
	"generator_version_locked": true,
	"terrain_revision_locked": true,
	"hydro_mill_state_locked": true,
}

## Strictly monotonic visual budgets across Low -> Medium -> High -> Ultra.
## High is calibrated for NVIDIA RTX 3060/3070 1080p >= 60 FPS (p95 <= 16.67 ms).
## Single authoritative source of truth for unified `camera_far_m` (WP-050-S):
##   Low = 1400m, Medium = 2600m, High = 4000m (>= 3800m Ring 3), Ultra = 4800m (>= 4500m Cordillera).
## Expanding far clip ONLY reveals cheap distant Horizon rings; building/foliage/shadow budgets stay locked.
const TIER_PROFILES: Dictionary = {
	"Low": {
		"tier_index": 0,
		"shadow_atlas_size": 1024,
		"directional_shadow_size": 1024,
		"directional_shadow_max_distance_m": 120.0,
		"directional_shadow_splits": 1,
		"shadow_soft_quality": 0,
		"shadow_small_prop_cutoff_m": 18.0,
		"horizon_ring_density": 0.40,
		"horizon_max_distance_m": 1600.0,
		"camera_far_m": 1400.0,
		"hlod_distances_m": [40.0, 110.0, 280.0],
		"monumental_horizon_m": 650.0,
		"terrain_stream_radius_chunks": 4,
		"foliage_draw_distance_m": 65.0,
		"foliage_density_scale": 0.45,
		"water_reflection_detail": 0,
		"water_ssr_enabled": false,
		"ssr_enabled": false,
		"water_caustic_strength_scale": 0.35,
		"water_refraction_strength_scale": 0.0,
		"volumetric_fog_enabled": false,
		"volumetric_fog_samples": 0,
		"volumetric_fog_length_m": 0.0,
		"volumetric_fog_detail_spread": 1.0,
		"volumetric_fog_density": 0.0022,
		"ssao_enabled": false,
		"ssao_radius": 1.0,
		"ssao_intensity": 0.0,
		"ssil_enabled": false,
		"sdfgi_enabled": false,
		"glow_enabled": false,
		"msaa_3d": 0,
		"screen_space_aa": 0,
		"use_taa": false,
		"particle_budget_scale": 0.35,
		"prop_visibility_range_m": 110.0,
		"prop_visibility_margin_m": 12.0,
		"prop_scale_mult": 0.58,
		"max_draw_calls_budget": 550,
		"max_active_triangles_budget": 700000,
		"max_near_terrain_triangles_budget": 140000,
		"max_horizon_triangles_budget": 65000,
		"max_foliage_triangles_budget": 120000,
		"p95_budget_ms": 14.5,
	},
	"Medium": {
		"tier_index": 1,
		"shadow_atlas_size": 2048,
		"directional_shadow_size": 2048,
		"directional_shadow_max_distance_m": 180.0,
		"directional_shadow_splits": 2,
		"shadow_soft_quality": 1,
		"shadow_small_prop_cutoff_m": 28.0,
		"horizon_ring_density": 0.68,
		"horizon_max_distance_m": 2600.0,
		"camera_far_m": 2600.0,
		"hlod_distances_m": [56.0, 160.0, 420.0],
		"monumental_horizon_m": 1300.0,
		"terrain_stream_radius_chunks": 6,
		"foliage_draw_distance_m": 115.0,
		"foliage_density_scale": 0.72,
		"water_reflection_detail": 1,
		"water_ssr_enabled": false,
		"ssr_enabled": false,
		"water_caustic_strength_scale": 0.70,
		"water_refraction_strength_scale": 0.65,
		"volumetric_fog_enabled": true,
		"volumetric_fog_samples": 64,
		"volumetric_fog_length_m": 128.0,
		"volumetric_fog_detail_spread": 1.6,
		"volumetric_fog_density": 0.0025,
		"ssao_enabled": true,
		"ssao_radius": 1.8,
		"ssao_intensity": 1.4,
		"ssil_enabled": false,
		"sdfgi_enabled": false,
		"glow_enabled": true,
		"msaa_3d": 0,
		"screen_space_aa": 1,
		"use_taa": false,
		"particle_budget_scale": 0.65,
		"prop_visibility_range_m": 175.0,
		"prop_visibility_margin_m": 18.0,
		"prop_scale_mult": 0.80,
		"max_draw_calls_budget": 950,
		"max_active_triangles_budget": 1050000,
		"max_near_terrain_triangles_budget": 195000,
		"max_horizon_triangles_budget": 95000,
		"max_foliage_triangles_budget": 185000,
		"p95_budget_ms": 16.0,
	},
	"High": {
		"tier_index": 2,
		"shadow_atlas_size": 2048,
		"directional_shadow_size": 2048,
		"directional_shadow_max_distance_m": 240.0,
		"directional_shadow_splits": 4,
		"shadow_soft_quality": 2,
		"shadow_small_prop_cutoff_m": 42.0,
		"horizon_ring_density": 1.00,
		"horizon_max_distance_m": 3800.0,
		"camera_far_m": 4000.0,
		"hlod_distances_m": [72.0, 220.0, 650.0],
		"monumental_horizon_m": 1650.0,
		"terrain_stream_radius_chunks": 8,
		"foliage_draw_distance_m": 180.0,
		"foliage_density_scale": 1.00,
		"water_reflection_detail": 2,
		"water_ssr_enabled": false,
		"ssr_enabled": false,
		"water_caustic_strength_scale": 1.00,
		"water_refraction_strength_scale": 1.00,
		"volumetric_fog_enabled": true,
		"volumetric_fog_samples": 128,
		"volumetric_fog_length_m": 192.0,
		"volumetric_fog_detail_spread": 2.0,
		"volumetric_fog_density": 0.0028,
		"ssao_enabled": true,
		"ssao_radius": 2.5,
		"ssao_intensity": 1.8,
		"ssil_enabled": false,
		"sdfgi_enabled": false,
		"glow_enabled": true,
		"msaa_3d": 0,
		"screen_space_aa": 1,
		"use_taa": false,
		"particle_budget_scale": 1.00,
		"prop_visibility_range_m": 250.0,
		"prop_visibility_margin_m": 24.0,
		"prop_scale_mult": 1.00,
		"max_draw_calls_budget": 1500,
		"max_active_triangles_budget": 1500000,
		"max_near_terrain_triangles_budget": 250000,
		"max_horizon_triangles_budget": 120000,
		"max_foliage_triangles_budget": 250000,
		"p95_budget_ms": 16.67,
	},
	"Ultra": {
		"tier_index": 3,
		"shadow_atlas_size": 4096,
		"directional_shadow_size": 4096,
		"directional_shadow_max_distance_m": 900.0,
		"directional_shadow_splits": 4,
		"shadow_soft_quality": 4,
		"shadow_small_prop_cutoff_m": 64.0,
		"horizon_ring_density": 1.35,
		"horizon_max_distance_m": 4500.0,
		"camera_far_m": 4800.0,
		"hlod_distances_m": [110.0, 320.0, 1100.0],
		"monumental_horizon_m": 2200.0,
		"terrain_stream_radius_chunks": 10,
		"foliage_draw_distance_m": 280.0,
		"foliage_density_scale": 1.25,
		"water_reflection_detail": 3,
		"water_ssr_enabled": true,
		"ssr_enabled": true,
		"water_caustic_strength_scale": 1.20,
		"water_refraction_strength_scale": 1.15,
		"volumetric_fog_enabled": true,
		"volumetric_fog_samples": 192,
		"volumetric_fog_length_m": 240.0,
		"volumetric_fog_detail_spread": 2.6,
		"volumetric_fog_density": 0.0032,
		"ssao_enabled": true,
		"ssao_radius": 2.5,
		"ssao_intensity": 2.2,
		"ssil_enabled": true,
		"sdfgi_enabled": true,
		"glow_enabled": true,
		"msaa_3d": 1,
		"screen_space_aa": 1,
		"use_taa": false,
		"particle_budget_scale": 1.25,
		"prop_visibility_range_m": 360.0,
		"prop_visibility_margin_m": 32.0,
		"prop_scale_mult": 1.35,
		"max_draw_calls_budget": 2600,
		"max_active_triangles_budget": 2600000,
		"max_near_terrain_triangles_budget": 340000,
		"max_horizon_triangles_budget": 120000,
		"max_foliage_triangles_budget": 340000,
		"p95_budget_ms": 22.0,
	},
}

@export var auto_sample_enabled: bool = true
@export var enable_f2_hotkey: bool = true
@export var hud_push_interval_sec: float = 0.25

var _attached: bool = false
var _is_headless: bool = false
var _active_tier: String = "High"
var _orphan_baseline: int = 0
var _tier_switch_count: int = 0

# Borrowed scene/subsystem references (never owned or freed by SeedPerfTelemetryV2)
var _world_root: Node = null
var _world_stream: Node = null
var _terrain_streamer: Node = null
var _atmosphere_weather: Node = null
var _atmosphere_controller: Node = null
var _hud: Node = null
var _sun_light: DirectionalLight3D = null
var _world_env: WorldEnvironment = null
var _camera: Camera3D = null
var _water_materials: Array[ShaderMaterial] = []

# Pre-allocated rolling ring buffer for zero-GC per-frame timing capture
var _frame_ring_ms: PackedFloat64Array = PackedFloat64Array()
var _ring_write_idx: int = 0
var _ring_sample_count: int = 0
var _hud_push_accum_s: float = 0.0
var _last_snapshot: Dictionary = {}
var _last_apply_report: Dictionary = {}
var _mesh_tri_cache: Dictionary = {}

# WP-070-M: Zero-orphan RefCounted SeedLightingFrame controller & active calibration tracking
var _lighting_frame_controller: SeedLightingFrame = SeedLightingFrame.new()
var _active_calibration_request: Dictionary = {}
var _active_calibration_time_hours: float = -1.0
var _active_calibration_weather: Dictionary = {}
var _lighting_preset_switch_count: int = 0
var _last_lighting_preset_sig: String = ""
var _last_effective_lighting_state: Dictionary = {}

# WP-PERF-F: Guarded directional shadow atlas resize cache (0 redundant RenderingServer calls)
var _last_applied_dir_shadow_atlas_size: int = -1
var _last_applied_dir_shadow_atlas_16bit: bool = true
var _dir_shadow_atlas_apply_count: int = 0


func _init() -> void:
	_frame_ring_ms.resize(RING_BUFFER_CAPACITY)
	_frame_ring_ms.fill(0.0)


func _ready() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"


func _process(delta: float) -> void:
	if not _attached or not auto_sample_enabled:
		return
	record_frame_sample(delta)
	_hud_push_accum_s += maxf(delta, 0.0)
	if _hud != null and is_instance_valid(_hud) and _hud_push_accum_s >= maxf(hud_push_interval_sec, 0.05):
		_hud_push_accum_s = 0.0
		_push_lightweight_hud_fps()


func _unhandled_input(event: InputEvent) -> void:
	if not _attached or not enable_f2_hotkey:
		return
	if event is InputEventKey:
		var kev: InputEventKey = event as InputEventKey
		if kev.pressed and not kev.echo and kev.physical_keycode == KEY_F2:
			if handle_hotkey(KEY_F2):
				var vp: Viewport = get_viewport()
				if vp != null:
					vp.set_input_as_handled()


func _exit_tree() -> void:
	detach_and_cleanup()


## Cleanly attach telemetry & 4-tier visual budget controller to live world subsystems.
func attach_to_world(
	world_root: Node,
	world_stream: Node = null,
	terrain_streamer: Node = null,
	atmosphere_weather: Node = null,
	hud: Node = null,
	initial_tier: String = "High"
) -> Dictionary:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_world_root = world_root
	_world_stream = world_stream
	_terrain_streamer = terrain_streamer
	_atmosphere_weather = atmosphere_weather
	_hud = hud
	_water_materials.clear()

	if _world_root != null and is_instance_valid(_world_root) and get_parent() != _world_root:
		if get_parent() != null:
			get_parent().remove_child(self)
		_world_root.add_child(self)

	_discover_visual_targets()
	_active_calibration_request.clear()
	_active_calibration_weather.clear()
	_active_calibration_time_hours = -1.0
	_lighting_preset_switch_count = 0
	_last_lighting_preset_sig = ""
	_last_effective_lighting_state.clear()
	_last_applied_dir_shadow_atlas_size = -1
	_last_applied_dir_shadow_atlas_16bit = true
	_dir_shadow_atlas_apply_count = 0
	_bind_lighting_controller()
	reset_frame_samples()
	_attached = true

	var apply_res: Dictionary = apply_quality_tier(initial_tier, false)
	var eff_lighting: Dictionary = capture_effective_lighting_state()
	return {
		"ok": true,
		"attached": true,
		"quality_tier": _active_tier,
		"hardware_baseline": HARDWARE_BASELINE,
		"target_resolution": TARGET_RESOLUTION,
		"target_fps": TARGET_FPS,
		"has_world_stream": _world_stream != null and is_instance_valid(_world_stream),
		"has_terrain_streamer": _terrain_streamer != null and is_instance_valid(_terrain_streamer),
		"has_atmosphere_weather": _atmosphere_weather != null and is_instance_valid(_atmosphere_weather),
		"has_hud": _hud != null and is_instance_valid(_hud),
		"has_sun_light": _sun_light != null and is_instance_valid(_sun_light),
		"has_world_env": _world_env != null and is_instance_valid(_world_env),
		"has_camera": _camera != null and is_instance_valid(_camera),
		"registered_water_materials": _water_materials.size(),
		"visual_budget": get_tier_profile(_active_tier),
		"lighting_state": eff_lighting,
		"sim_invariants": SIM_INVARIANTS.duplicate(true),
		"apply_report": apply_res,
	}


func detach_and_cleanup() -> Dictionary:
	_attached = false
	if _lighting_frame_controller != null:
		_lighting_frame_controller.unbind_targets()
	SeedLightingFrame.clear_target_state(_world_env, _sun_light)
	_world_root = null
	_world_stream = null
	_terrain_streamer = null
	_atmosphere_weather = null
	_atmosphere_controller = null
	_hud = null
	_sun_light = null
	_world_env = null
	_camera = null
	_water_materials.clear()
	_last_snapshot.clear()
	_last_apply_report.clear()
	_mesh_tri_cache.clear()
	_active_calibration_request.clear()
	_active_calibration_weather.clear()
	_active_calibration_time_hours = -1.0
	_lighting_preset_switch_count = 0
	_last_lighting_preset_sig = ""
	_last_effective_lighting_state.clear()
	_last_applied_dir_shadow_atlas_size = -1
	_last_applied_dir_shadow_atlas_16bit = true
	_dir_shadow_atlas_apply_count = 0
	reset_frame_samples()
	return {
		"ok": true,
		"detached": true,
		"orphan_nodes": int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)),
	}


func register_water_material(mat: ShaderMaterial) -> void:
	if mat == null:
		return
	if not _water_materials.has(mat):
		_water_materials.append(mat)
		_apply_water_material_tier(mat, get_tier_profile(_active_tier))


func bind_camera(cam: Camera3D) -> void:
	_camera = cam
	if _camera != null and is_instance_valid(_camera):
		var profile: Dictionary = get_tier_profile(_active_tier)
		_camera.far = float(profile["camera_far_m"])


func reset_frame_samples() -> void:
	_frame_ring_ms.fill(0.0)
	_ring_write_idx = 0
	_ring_sample_count = 0
	_hud_push_accum_s = 0.0


## Zero-allocation ring buffer sample insertion (safe for hot `_process` path).
func record_frame_sample(delta_s: float) -> void:
	var dt_ms: float = clampf(delta_s * 1000.0, 0.05, 500.0)
	_frame_ring_ms[_ring_write_idx] = dt_ms
	_ring_write_idx = (_ring_write_idx + 1) % RING_BUFFER_CAPACITY
	if _ring_sample_count < RING_BUFFER_CAPACITY:
		_ring_sample_count += 1


func handle_hotkey(keycode: int) -> bool:
	if keycode == KEY_F2:
		cycle_quality_tier()
		return true
	return false


func cycle_quality_tier() -> Dictionary:
	var idx: int = QUALITY_TIERS.find(_active_tier)
	if idx < 0:
		idx = 2
	var next_tier: String = QUALITY_TIERS[(idx + 1) % QUALITY_TIERS.size()]
	return apply_quality_tier(next_tier, true)


func get_quality_tier() -> String:
	return _active_tier


func get_tier_switch_count() -> int:
	return _tier_switch_count


## WP-070-M: Applies a v0.7 calibrated lighting preset / ablation / shadow experiment
## strictly through SeedLightingFrame with ZERO residual state across switches.
func apply_lighting_calibration(
	calibration: Dictionary,
	time_hours: float = -1.0,
	weather: Dictionary = {},
	notify_hud: bool = false
) -> Dictionary:
	_active_calibration_request = calibration.duplicate(true)
	_active_calibration_time_hours = time_hours
	_active_calibration_weather = weather.duplicate(true)
	_bind_lighting_controller()

	var apply_res: Dictionary = _lighting_frame_controller.apply_calibrated_frame(
		_active_calibration_time_hours,
		_active_calibration_weather,
		_active_tier,
		_active_calibration_request
	)
	var eff_state: Dictionary = capture_effective_lighting_state()
	var preset_sig: String = "%s|%s|%s|%s" % [
		str(eff_state.get("preset_id", "")),
		str(eff_state.get("calibration_preset_id", "")),
		str(eff_state.get("ablation_profile_id", "")),
		str(eff_state.get("shadow_experiment_id", "")),
	]
	if preset_sig != _last_lighting_preset_sig:
		if not _last_lighting_preset_sig.is_empty():
			_lighting_preset_switch_count += 1
		_last_lighting_preset_sig = preset_sig

	if notify_hud and _hud != null and is_instance_valid(_hud) and _hud.has_method("show_toast"):
		_hud.call(
			"show_toast",
			"Lighting: %s | %s (%s)" % [
				str(eff_state.get("preset_id", "")),
				str(eff_state.get("ablation_profile_id", "")),
				_active_tier,
			],
			1.8
		)

	lighting_calibration_changed.emit(eff_state.duplicate(true))
	return {
		"ok": bool(apply_res.get("ok", false)),
		"quality_tier": _active_tier,
		"preset_id": str(eff_state.get("preset_id", "")),
		"calibration_preset_id": str(eff_state.get("calibration_preset_id", "")),
		"ablation_profile_id": str(eff_state.get("ablation_profile_id", "")),
		"shadow_experiment_id": str(eff_state.get("shadow_experiment_id", "")),
		"preset_switch_count": _lighting_preset_switch_count,
		"lighting_writer": str(apply_res.get("last_writer", SeedLightingFrame.WRITER_ID)),
		"lighting_apply": apply_res,
		"effective_lighting_state": eff_state,
	}


## Clears active v0.7 calibration overrides and restores clean tier defaults with ZERO residual state.
func clear_lighting_calibration() -> Dictionary:
	_active_calibration_request.clear()
	_active_calibration_weather.clear()
	_active_calibration_time_hours = -1.0
	_last_lighting_preset_sig = ""
	var tier_res: Dictionary = apply_quality_tier(_active_tier, false)
	var eff_state: Dictionary = capture_effective_lighting_state()
	return {
		"ok": bool(tier_res.get("ok", false)),
		"quality_tier": _active_tier,
		"calibration_cleared": true,
		"effective_lighting_state": eff_state,
	}


func capture_effective_lighting_state() -> Dictionary:
	_bind_lighting_controller()
	_last_effective_lighting_state = _lighting_frame_controller.capture_effective_lighting_state()
	return _last_effective_lighting_state.duplicate(true)


func get_active_lighting_preset_id() -> String:
	var st: Dictionary = _last_effective_lighting_state if not _last_effective_lighting_state.is_empty() else capture_effective_lighting_state()
	return str(st.get("preset_id", ""))


func get_active_ablation_profile_id() -> String:
	var st: Dictionary = _last_effective_lighting_state if not _last_effective_lighting_state.is_empty() else capture_effective_lighting_state()
	return str(st.get("ablation_profile_id", "plus_ssil_sdfgi_volfog"))


func get_lighting_preset_switch_count() -> int:
	return _lighting_preset_switch_count


static func normalize_quality_tier(tier: String) -> String:
	var clean: String = tier.strip_edges().to_lower()
	match clean:
		"low":
			return "Low"
		"med", "medium":
			return "Medium"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return "High"


static func get_tier_profile(tier: String) -> Dictionary:
	var norm: String = normalize_quality_tier(tier)
	return (TIER_PROFILES[norm] as Dictionary).duplicate(true)


static func get_all_tier_profiles() -> Dictionary:
	var out: Dictionary = {}
	for t: String in QUALITY_TIERS:
		out[t] = get_tier_profile(t)
	return out


static func get_camera_far_for_tier(tier: String) -> float:
	var norm: String = normalize_quality_tier(tier)
	return float((TIER_PROFILES[norm] as Dictionary)["camera_far_m"])


static func get_unified_camera_far_table() -> Dictionary:
	var table: Dictionary = {}
	for t: String in QUALITY_TIERS:
		table[t] = float((TIER_PROFILES[t] as Dictionary)["camera_far_m"])
	return table


## Verifies that every visual quality budget scales monotonically from Low -> Medium -> High -> Ultra.
static func verify_tier_budget_monotonicity() -> Dictionary:
	var strict_increasing_keys: Array[String] = [
		"directional_shadow_max_distance_m",
		"shadow_small_prop_cutoff_m",
		"horizon_ring_density",
		"horizon_max_distance_m",
		"camera_far_m",
		"monumental_horizon_m",
		"terrain_stream_radius_chunks",
		"foliage_draw_distance_m",
		"foliage_density_scale",
		"water_reflection_detail",
		"water_caustic_strength_scale",
		"volumetric_fog_samples",
		"volumetric_fog_length_m",
		"volumetric_fog_detail_spread",
		"particle_budget_scale",
		"prop_visibility_range_m",
		"prop_visibility_margin_m",
		"prop_scale_mult",
		"max_draw_calls_budget",
		"max_active_triangles_budget",
		"max_near_terrain_triangles_budget",
		"max_foliage_triangles_budget",
	]
	var non_decreasing_keys: Array[String] = [
		"shadow_atlas_size",
		"directional_shadow_size",
		"directional_shadow_splits",
		"shadow_soft_quality",
		"water_refraction_strength_scale",
		"msaa_3d",
		"screen_space_aa",
		"max_horizon_triangles_budget",
	]

	var violations: Array[String] = []
	for key: String in strict_increasing_keys:
		for i: int in range(QUALITY_TIERS.size() - 1):
			var ta: String = QUALITY_TIERS[i]
			var tb: String = QUALITY_TIERS[i + 1]
			var va: float = float((TIER_PROFILES[ta] as Dictionary)[key])
			var vb: float = float((TIER_PROFILES[tb] as Dictionary)[key])
			if not (vb > va):
				violations.append("%s not strictly increasing: %s(%.3f) -> %s(%.3f)" % [key, ta, va, tb, vb])

	for key: String in non_decreasing_keys:
		var v_low: float = float((TIER_PROFILES["Low"] as Dictionary)[key])
		var v_ultra: float = float((TIER_PROFILES["Ultra"] as Dictionary)[key])
		if not (v_ultra > v_low):
			violations.append("%s Ultra(%.3f) must exceed Low(%.3f)" % [key, v_ultra, v_low])
		for i: int in range(QUALITY_TIERS.size() - 1):
			var ta: String = QUALITY_TIERS[i]
			var tb: String = QUALITY_TIERS[i + 1]
			var va: float = float((TIER_PROFILES[ta] as Dictionary)[key])
			var vb: float = float((TIER_PROFILES[tb] as Dictionary)[key])
			if vb < va:
				violations.append("%s decreased: %s(%.3f) -> %s(%.3f)" % [key, ta, va, tb, vb])

	# Verify HLOD distance triplets strictly increase at every ring index
	for ring_i: int in range(3):
		for i: int in range(QUALITY_TIERS.size() - 1):
			var ta: String = QUALITY_TIERS[i]
			var tb: String = QUALITY_TIERS[i + 1]
			var da: float = float(((TIER_PROFILES[ta] as Dictionary)["hlod_distances_m"] as Array)[ring_i])
			var db: float = float(((TIER_PROFILES[tb] as Dictionary)["hlod_distances_m"] as Array)[ring_i])
			if not (db > da):
				violations.append("hlod_distances_m[%d] not strictly increasing: %s(%.1f) -> %s(%.1f)" % [ring_i, ta, da, tb, db])

	# Verify v0.5.0 unified far plane covers Ring 3 alpine mountains on High (>= 3800m) and Cordillera on Ultra (>= 4500m)
	var high_far: float = float((TIER_PROFILES["High"] as Dictionary)["camera_far_m"])
	var ultra_far: float = float((TIER_PROFILES["Ultra"] as Dictionary)["camera_far_m"])
	if high_far < 3800.0:
		violations.append("High camera_far_m(%.1f) must be >= 3800.0" % high_far)
	if ultra_far < 4500.0:
		violations.append("Ultra camera_far_m(%.1f) must be >= 4500.0" % ultra_far)

	return {
		"ok": violations.is_empty(),
		"violations": violations,
		"checked_strict_keys": strict_increasing_keys.size() + 3,
		"checked_non_decreasing_keys": non_decreasing_keys.size(),
		"camera_far_table": get_unified_camera_far_table(),
	}


## Applies strictly visual budgets for `tier` across all attached subsystems while
## guaranteeing Rust physics & deterministic gameplay remain 100% untouched.
func apply_quality_tier(tier: String, notify_hud: bool = true) -> Dictionary:
	var norm: String = normalize_quality_tier(tier)
	var changed: bool = (norm != _active_tier)
	_active_tier = norm
	if changed:
		_tier_switch_count += 1

	var profile: Dictionary = get_tier_profile(norm)
	var applied_targets: Dictionary = {
		"sun_light": false,
		"world_env": false,
		"camera": false,
		"world_stream": false,
		"terrain_streamer": false,
		"horizon": false,
		"atmosphere_weather": false,
		"water_materials_updated": 0,
		"foliage_nodes_updated": 0,
		"prop_nodes_updated": 0,
		"particle_nodes_updated": 0,
		"hud_updated": false,
	}

	# 1 & 2. Route ALL SunLight + WorldEnvironment lighting/shadow/SSAO/SSIL/SDFGI/SSR/VolumetricFog
	#        mutations through the single authoritative SeedLightingFrame writer (WP-060-D / WP-070-M).
	_bind_lighting_controller()
	var lighting_res: Dictionary = {}
	if not _active_calibration_request.is_empty():
		lighting_res = _lighting_frame_controller.apply_calibrated_frame(
			_active_calibration_time_hours,
			_active_calibration_weather,
			norm,
			_active_calibration_request
		)
	else:
		lighting_res = SeedLightingFrame.set_authoritative_quality_tier(
			norm,
			_sun_light,
			_world_env,
			null,
			true
		)
	applied_targets["sun_light"] = (_sun_light != null and is_instance_valid(_sun_light))
	applied_targets["world_env"] = (_world_env != null and is_instance_valid(_world_env) and _world_env.environment != null)
	applied_targets["lighting_writer"] = str(lighting_res.get("last_writer", SeedLightingFrame.WRITER_ID))

	if _active_calibration_request.is_empty():
		apply_directional_shadow_atlas_if_changed(int(profile["directional_shadow_size"]), true)

	var vp: Viewport = get_viewport() if is_inside_tree() else null
	if vp != null:
		if not _is_headless and _active_calibration_request.is_empty():
			var want_pos_atlas: int = int(profile["shadow_atlas_size"])
			if vp.positional_shadow_atlas_size != want_pos_atlas:
				vp.positional_shadow_atlas_size = want_pos_atlas
		var msaa_idx: int = int(profile["msaa_3d"])
		var want_msaa: Viewport.MSAA = Viewport.MSAA_4X if msaa_idx >= 2 else (Viewport.MSAA_2X if msaa_idx == 1 else Viewport.MSAA_DISABLED)
		if vp.msaa_3d != want_msaa:
			vp.msaa_3d = want_msaa
		var ssaa_idx: int = int(profile.get("screen_space_aa", 0))
		var want_ssaa: Viewport.ScreenSpaceAA = Viewport.SCREEN_SPACE_AA_SMAA if ssaa_idx >= 2 else (Viewport.SCREEN_SPACE_AA_FXAA if ssaa_idx == 1 else Viewport.SCREEN_SPACE_AA_DISABLED)
		if vp.screen_space_aa != want_ssaa:
			vp.screen_space_aa = want_ssaa
		var want_taa: bool = bool(profile.get("use_taa", false))
		if vp.use_taa != want_taa:
			vp.use_taa = want_taa

	# 3. Camera far clip plane
	if _camera != null and is_instance_valid(_camera):
		_camera.far = float(profile["camera_far_m"])
		applied_targets["camera"] = true

	# 4. WorldStream HLOD thresholds & CityDresser prop visibility range
	if _world_stream != null and is_instance_valid(_world_stream):
		var cam_pos: Vector3 = _get_reference_camera_pos()
		if _world_stream.has_method("update_streaming"):
			_world_stream.call("update_streaming", cam_pos, norm, 0.0)
		if _world_stream.has_method("get_hlod"):
			var hlod_v: Variant = _world_stream.call("get_hlod")
			if hlod_v is Node and is_instance_valid(hlod_v):
				var dists: Array = profile["hlod_distances_m"] as Array
				hlod_v.set("lod0_max_distance", float(dists[0]))
				hlod_v.set("lod1_max_distance", float(dists[1]))
				hlod_v.set("lod2_max_distance", float(dists[2]))
				hlod_v.set("monumental_lod2_max_distance", float(profile["monumental_horizon_m"]))
				if hlod_v.has_method("update_for_camera"):
					hlod_v.call("update_for_camera", cam_pos)
		var props_upd: int = 0
		if _world_stream.has_method("get_city_dresser"):
			var dresser_v: Variant = _world_stream.call("get_city_dresser")
			if dresser_v is Node and is_instance_valid(dresser_v):
				if dresser_v.has_method("apply_quality_tier"):
					dresser_v.call("apply_quality_tier", norm)
				props_upd += _apply_prop_visibility_range(dresser_v as Node, profile)
		var border_node: Node = _world_stream.get_node_or_null("BorderCorridorProps")
		if border_node != null and is_instance_valid(border_node):
			props_upd += _apply_prop_visibility_range(border_node, profile)
		if _world_stream.has_method("get_hydromill_slice_composer"):
			var slice_v: Variant = _world_stream.call("get_hydromill_slice_composer")
			if slice_v is Node and is_instance_valid(slice_v):
				props_upd += _apply_prop_visibility_range(slice_v as Node, profile)
		applied_targets["prop_nodes_updated"] = props_upd
		applied_targets["world_stream"] = true

	# 5. TerrainStreamer chunk stream radius, foliage draw distance & 4-Ring Horizon density
	var horizon_applied: bool = false
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		var cam_pos_t: Vector3 = _get_reference_camera_pos()
		var v5_terrain_active: bool = (
			_terrain_streamer.has_method("is_relief_v5_active")
			and bool(_terrain_streamer.call("is_relief_v5_active"))
		)
		if v5_terrain_active:
			if _terrain_streamer.has_method("set_relief_quality_tier"):
				_terrain_streamer.call("set_relief_quality_tier", norm)
			elif _terrain_streamer.has_method("set_quality_tier"):
				_terrain_streamer.call("set_quality_tier", norm)
		elif _terrain_streamer.has_method("update_around"):
			_terrain_streamer.call("update_around", cam_pos_t, norm)
		applied_targets["foliage_nodes_updated"] = _apply_foliage_draw_distance(_terrain_streamer, profile)
		if _terrain_streamer.has_method("get_horizon"):
			var hor_v: Variant = _terrain_streamer.call("get_horizon")
			if hor_v is Node and is_instance_valid(hor_v):
				_apply_horizon_visual_budget(hor_v as Node, profile)
				horizon_applied = true
		applied_targets["terrain_streamer"] = true
	if not horizon_applied and _world_root != null and is_instance_valid(_world_root) and _world_root.has_method("get_v5_horizon"):
		var v5_hor_v: Variant = _world_root.call("get_v5_horizon")
		if v5_hor_v is Node and is_instance_valid(v5_hor_v):
			_apply_horizon_visual_budget(v5_hor_v as Node, profile)
			horizon_applied = true
	applied_targets["horizon"] = horizon_applied

	# 5b. Optional v0.5 Habitat visual LOD/density scaling (strictly preserves authoritative instance IDs)
	if _world_root != null and is_instance_valid(_world_root):
		var ml_node: Node = _world_root.find_child("SeedMicroLandscapeRuntime", true, false)
		if ml_node != null and is_instance_valid(ml_node) and ml_node.has_method("set_habitat_quality_tier"):
			ml_node.call("set_habitat_quality_tier", norm)

	# 6. Atmosphere / Weather producers quality-tier & precipitation particle ratio sync
	#    (SeedLightingFrame holds the authoritative tier lock so weather ticks never clobber it)
	if _atmosphere_weather != null and is_instance_valid(_atmosphere_weather):
		if _atmosphere_weather.has_method("set_quality_tier"):
			_atmosphere_weather.call("set_quality_tier", norm.to_lower())
		else:
			_atmosphere_weather.set("quality_tier", norm.to_lower())
		applied_targets["particle_nodes_updated"] = _apply_particle_budget_scale(_atmosphere_weather, profile)
		applied_targets["atmosphere_weather"] = true
	if _atmosphere_controller != null and is_instance_valid(_atmosphere_controller):
		if _atmosphere_controller.has_method("set_quality_tier"):
			_atmosphere_controller.call("set_quality_tier", norm.to_lower())

	# 7. Water reflection / caustic / refraction shader detail
	var water_updated: int = 0
	for wmat: ShaderMaterial in _water_materials:
		if wmat != null:
			_apply_water_material_tier(wmat, profile)
			water_updated += 1
	applied_targets["water_materials_updated"] = water_updated

	# 8. Optional HUD readout refresh
	if _hud != null and is_instance_valid(_hud):
		_push_lightweight_hud_fps()
		if notify_hud and _hud.has_method("show_toast"):
			_hud.call("show_toast", "Quality Tier: %s (1080p60 Visual Budget, Physics Invariant)" % norm, 1.8)
		applied_targets["hud_updated"] = true

	var eff_lighting: Dictionary = capture_effective_lighting_state()
	_last_apply_report = {
		"ok": true,
		"quality_tier": norm,
		"changed": changed,
		"tier_switch_count": _tier_switch_count,
		"visual_budget": profile,
		"lighting_state": eff_lighting,
		"sim_invariants": SIM_INVARIANTS.duplicate(true),
		"applied_targets": applied_targets,
	}
	quality_tier_changed.emit(norm, profile)
	return _last_apply_report.duplicate(true)


## Samples structured telemetry across engine monitors + live attached scene subsystems.
func sample_telemetry(opts: Dictionary = {}) -> Dictionary:
	var profile: Dictionary = get_tier_profile(_active_tier)
	var frame_stats: Dictionary = _summarize_frame_ring()

	var p50_ms: float = float(frame_stats["p50_ms"])
	var p95_ms: float = float(frame_stats["p95_ms"])
	var p99_ms: float = float(frame_stats["p99_ms"])
	var max_ms: float = float(frame_stats["max_ms"])
	var sample_count: int = int(frame_stats["sample_count"])

	var engine_fps: float = float(Engine.get_frames_per_second())
	var fps_est: float = 0.0
	if p50_ms > 0.001:
		fps_est = 1000.0 / p50_ms
	elif engine_fps > 0.0:
		fps_est = engine_fps
	else:
		fps_est = TARGET_FPS

	var engine_draw_calls: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
	var engine_triangles: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME))
	var orphan_nodes: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_nodes - _orphan_baseline
	var static_mem_mb: float = float(OS.get_static_memory_usage()) / (1024.0 * 1024.0)

	var scene_counts: Dictionary = _collect_scene_accounting(profile)
	var est_draw_calls: int = int(scene_counts["estimated_draw_calls"])
	var est_triangles: int = int(scene_counts["estimated_triangles"])
	var use_live_gpu: bool = (not _is_headless) and (engine_draw_calls > 0)

	var effective_draw_calls: int = engine_draw_calls if use_live_gpu else est_draw_calls
	var effective_triangles: int = engine_triangles if use_live_gpu else est_triangles

	var max_draws: int = int(profile["max_draw_calls_budget"])
	var max_tris: int = int(profile["max_active_triangles_budget"])
	var p95_budget_ms: float = float(profile["p95_budget_ms"])
	var enforce_frame_budget: bool = bool(opts.get("enforce_frame_budget", not _is_headless or sample_count > 0))

	var draws_ok: bool = effective_draw_calls <= max_draws
	var tris_ok: bool = effective_triangles <= max_tris
	var orphans_ok: bool = orphan_delta <= 0
	var frame_ok: bool = (not enforce_frame_budget) or (sample_count == 0) or (p95_ms <= p95_budget_ms)
	var budget_pass: bool = draws_ok and tris_ok and orphans_ok and frame_ok

	var eff_lighting: Dictionary = capture_effective_lighting_state()
	var l_shadow: Dictionary = eff_lighting.get("shadow", {}) as Dictionary
	var l_indirect: Dictionary = eff_lighting.get("indirect", {}) as Dictionary
	var l_ssao: Dictionary = l_indirect.get("ssao", {}) as Dictionary
	var l_ssil: Dictionary = l_indirect.get("ssil", {}) as Dictionary
	var l_sdfgi: Dictionary = l_indirect.get("sdfgi", {}) as Dictionary
	var l_atmo: Dictionary = eff_lighting.get("atmosphere", {}) as Dictionary
	var l_verif: Dictionary = eff_lighting.get("verification", {}) as Dictionary
	var l_sw: Dictionary = eff_lighting.get("single_writer", {}) as Dictionary
	var vp_snap: Viewport = get_viewport() if is_inside_tree() else null
	var vp_scale_3d: float = vp_snap.scaling_3d_scale if vp_snap != null else 1.0
	var vp_scale_mode: int = int(vp_snap.scaling_3d_mode) if vp_snap != null else int(Viewport.SCALING_3D_MODE_BILINEAR)
	var vp_msaa_3d: int = int(vp_snap.msaa_3d) if vp_snap != null else int(profile["msaa_3d"])
	var vp_ssaa: int = int(vp_snap.screen_space_aa) if vp_snap != null else int(profile.get("screen_space_aa", 0))

	var snapshot: Dictionary = {
		"schema": TELEMETRY_SCHEMA,
		"hardware_baseline": HARDWARE_BASELINE,
		"target_resolution": TARGET_RESOLUTION,
		"target_fps": TARGET_FPS,
		"target_frame_ms": TARGET_FRAME_MS,
		"provenance": "live_gpu_monitors" if use_live_gpu else "headless_scene_accounting",
		"is_headless": _is_headless,
		"quality_tier": _active_tier,
		"tier_switch_count": _tier_switch_count,
		"lighting_preset_id": str(eff_lighting.get("preset_id", "")),
		"lighting_calibration_preset_id": str(eff_lighting.get("calibration_preset_id", "")),
		"lighting_ablation_profile_id": str(eff_lighting.get("ablation_profile_id", "plus_ssil_sdfgi_volfog")),
		"lighting_shadow_experiment_id": str(eff_lighting.get("shadow_experiment_id", "tier_default")),
		"lighting_preset_switch_count": _lighting_preset_switch_count,
		"lighting_authoritative_writer": str(l_sw.get("authoritative_writer", SeedLightingFrame.WRITER_ID)),
		"lighting_single_writer_ok": bool(l_sw.get("ok", true)),
		"visual_signoff_scope": str(l_verif.get("signoff_scope", "parameter_state_only")),
		"lighting_shadow_summary": {
			"enabled": bool(l_shadow.get("enabled", false)),
			"max_distance_m": float(l_shadow.get("max_distance_m", 0.0)),
			"cascades": int(l_shadow.get("cascades", 0)),
			"cascade_distances_m": l_shadow.get("cascade_distances_m", []),
			"directional_atlas_size": int(l_shadow.get("directional_atlas_size", 0)),
			"positional_atlas_size": int(l_shadow.get("positional_atlas_size", 0)),
			"distance_experiment_id": str(l_shadow.get("distance_experiment_id", "tier_default")),
		},
		"lighting_indirect_summary": {
			"ssao_enabled": bool(l_ssao.get("enabled", false)),
			"ssao_light_affect": float(l_ssao.get("light_affect", 0.0)),
			"ssil_enabled": bool(l_ssil.get("enabled", false)),
			"sdfgi_enabled": bool(l_sdfgi.get("enabled", false)),
			"volumetric_fog_enabled": bool(l_atmo.get("volumetric_fog_enabled", false)),
			"aerial_scatter_active": bool(l_atmo.get("aerial_scatter_active", false)),
		},
		"lighting_state": eff_lighting,
		"fps_est": snappedf(fps_est, 0.01),
		"frame_ms_p50": snappedf(p50_ms, 0.001),
		"frame_ms_p95": snappedf(p95_ms, 0.001),
		"frame_ms_p99": snappedf(p99_ms, 0.001),
		"frame_ms_max": snappedf(max_ms, 0.001),
		"frame_sample_count": sample_count,
		"draw_calls": effective_draw_calls,
		"active_triangles": effective_triangles,
		"engine_render_draw_calls": engine_draw_calls,
		"engine_render_triangles": engine_triangles,
		"scene_estimated_draw_calls": est_draw_calls,
		"scene_estimated_triangles": est_triangles,
		"near_terrain_triangles": int(scene_counts["near_terrain_triangles"]),
		"horizon_triangles": int(scene_counts["horizon_triangles"]),
		"foliage_triangles": int(scene_counts["foliage_triangles"]),
		"camera_far_m": float(profile["camera_far_m"]),
		"scaling_3d_scale": snappedf(vp_scale_3d, 0.001),
		"scaling_3d_mode": vp_scale_mode,
		"viewport_msaa_3d": vp_msaa_3d,
		"viewport_screen_space_aa": vp_ssaa,
		"directional_shadow_atlas_apply_count": _dir_shadow_atlas_apply_count,
		"active_chunks": int(scene_counts["active_chunks"]),
		"hydrated_glbs": int(scene_counts["hydrated_glbs"]),
		"multimesh_instances": int(scene_counts["multimesh_instances"]),
		"multimesh_batches": int(scene_counts["multimesh_batches"]),
		"orphan_nodes": orphan_nodes,
		"orphan_delta_since_attach": orphan_delta,
		"static_memory_mb": snappedf(static_mem_mb, 0.01),
		"budget_pass": budget_pass,
		"budget_checks": {
			"draw_calls_ok": draws_ok,
			"draw_calls_limit": max_draws,
			"active_triangles_ok": tris_ok,
			"active_triangles_limit": max_tris,
			"near_terrain_triangles_limit": int(profile.get("max_near_terrain_triangles_budget", 250000)),
			"horizon_triangles_limit": int(profile.get("max_horizon_triangles_budget", 120000)),
			"foliage_triangles_limit": int(profile.get("max_foliage_triangles_budget", 250000)),
			"frame_ms_p95_ok": frame_ok,
			"frame_ms_p95_limit": p95_budget_ms,
			"orphan_delta_ok": orphans_ok,
		},
		"visual_budget": profile,
		"sim_invariants": SIM_INVARIANTS.duplicate(true),
	}

	_last_snapshot = snapshot.duplicate(true)
	telemetry_sampled.emit(_last_snapshot)
	return snapshot


## Serializes structured telemetry to JSON (and optionally writes to disk).
func export_telemetry_json(out_path: String = "", opts: Dictionary = {}) -> Dictionary:
	var snap: Dictionary = sample_telemetry(opts)
	var pretty: bool = bool(opts.get("pretty", true))
	var json_text: String = JSON.stringify(snap, "  " if pretty else "")
	var wrote_file: bool = false
	var resolved_path: String = ""

	var clean_path: String = out_path.strip_edges()
	if not clean_path.is_empty():
		resolved_path = (
			ProjectSettings.globalize_path(clean_path)
			if (clean_path.begins_with("res://") or clean_path.begins_with("user://"))
			else clean_path
		)
		var base_dir: String = resolved_path.get_base_dir()
		if not base_dir.is_empty():
			DirAccess.make_dir_recursive_absolute(base_dir)
		var f: FileAccess = FileAccess.open(resolved_path, FileAccess.WRITE)
		if f == null:
			return {
				"ok": false,
				"error": "file_open_failed:%d" % FileAccess.get_open_error(),
				"path": resolved_path,
				"json": json_text,
				"snapshot": snap,
			}
		f.store_string(json_text)
		f.close()
		wrote_file = true

	return {
		"ok": true,
		"wrote_file": wrote_file,
		"path": resolved_path,
		"bytes": json_text.to_utf8_buffer().size(),
		"json": json_text,
		"snapshot": snap,
	}


func push_to_hud(
	runtime_text: String = "Rust SeedRuntimeNode",
	hydro_text: String = "",
	bucket_liters: float = 0.0
) -> Dictionary:
	var snap: Dictionary = sample_telemetry()
	if _hud != null and is_instance_valid(_hud) and _hud.has_method("update_telemetry"):
		var fps_int: int = maxi(1, int(round(float(snap.get("fps_est", TARGET_FPS)))))
		_hud.call("update_telemetry", fps_int, _active_tier, runtime_text, hydro_text, bucket_liters)
		return {"ok": true, "pushed": true, "fps": fps_int, "quality_tier": _active_tier}
	return {"ok": false, "pushed": false, "quality_tier": _active_tier}


func get_last_snapshot() -> Dictionary:
	return _last_snapshot.duplicate(true)


## Guarded directional shadow atlas resize so RenderingServer is only invoked when
## the target atlas size or 16-bit depth format actually changed.
func apply_directional_shadow_atlas_if_changed(target_size: int, is_16_bits: bool = true) -> bool:
	var clamped_size: int = clampi(target_size, 512, 8192)
	if clamped_size == _last_applied_dir_shadow_atlas_size and is_16_bits == _last_applied_dir_shadow_atlas_16bit:
		return false
	_last_applied_dir_shadow_atlas_size = clamped_size
	_last_applied_dir_shadow_atlas_16bit = is_16_bits
	_dir_shadow_atlas_apply_count += 1
	if not _is_headless and RenderingServer.get_rendering_device() != null:
		RenderingServer.directional_shadow_atlas_set_size(clamped_size, is_16_bits)
		return true
	return false


func get_directional_shadow_atlas_apply_count() -> int:
	return _dir_shadow_atlas_apply_count


func get_viewport_scaling_3d_scale() -> float:
	var vp: Viewport = get_viewport() if is_inside_tree() else null
	if vp != null:
		return vp.scaling_3d_scale
	return 1.0


## Deterministic SHA-256 helper for simulation-invariance proofs across quality tiers.
static func compute_simulation_digest(payload: Variant) -> String:
	var text: String = payload if payload is String else JSON.stringify(payload)
	var ctx: HashingContext = HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(text.to_utf8_buffer())
	return ctx.finish().hex_encode()


# ------------------------------------------------------------------------------
# Internal Visual Discovery, Tier Application & Scene Accounting
# ------------------------------------------------------------------------------

func _bind_lighting_controller() -> void:
	if _lighting_frame_controller == null:
		_lighting_frame_controller = SeedLightingFrame.new()
	var vp: Viewport = get_viewport() if is_inside_tree() else null
	_lighting_frame_controller.bind_targets(_sun_light, _world_env, _world_root, vp)


func _discover_visual_targets() -> void:
	_sun_light = null
	_world_env = null
	_camera = null
	_atmosphere_controller = null
	if _world_root == null or not is_instance_valid(_world_root):
		return

	var stack: Array[Node] = [_world_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		if _sun_light == null and cur is DirectionalLight3D:
			_sun_light = cur as DirectionalLight3D
		if _world_env == null and cur is WorldEnvironment:
			_world_env = cur as WorldEnvironment
		if _atmosphere_controller == null and cur is AtmosphereController:
			_atmosphere_controller = cur as AtmosphereController
		if _camera == null and cur is Camera3D:
			var cam: Camera3D = cur as Camera3D
			if cam.current or _camera == null:
				_camera = cam
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			_maybe_capture_water_material(mi.material_override)
			if mi.mesh != null:
				for si: int in range(mi.mesh.get_surface_count()):
					_maybe_capture_water_material(mi.get_surface_override_material(si))
					_maybe_capture_water_material(mi.mesh.surface_get_material(si))
		for child: Node in cur.get_children():
			stack.append(child)

	# Also inspect AtmosphereWeather / Horizon registered water materials if exposed
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("get_horizon"):
		var hor_v: Variant = _terrain_streamer.call("get_horizon")
		if hor_v is Node and is_instance_valid(hor_v) and hor_v.has_method("get_water_material"):
			_maybe_capture_water_material(hor_v.call("get_water_material"))


func _maybe_capture_water_material(mat_v: Variant) -> void:
	if not (mat_v is ShaderMaterial):
		return
	var sm: ShaderMaterial = mat_v as ShaderMaterial
	if sm.shader == null:
		return
	var spath: String = sm.shader.resource_path.to_lower()
	if spath.contains("water") and not _water_materials.has(sm):
		_water_materials.append(sm)


func _apply_water_material_tier(sm: ShaderMaterial, profile: Dictionary) -> void:
	if sm == null:
		return
	if not sm.has_meta("v04_base_caustic_strength"):
		var c_raw: Variant = sm.get_shader_parameter("caustic_strength")
		sm.set_meta("v04_base_caustic_strength", float(c_raw) if (typeof(c_raw) == TYPE_FLOAT or typeof(c_raw) == TYPE_INT) else 0.85)
	if not sm.has_meta("v04_base_refraction_strength"):
		var r_raw: Variant = sm.get_shader_parameter("refraction_strength")
		sm.set_meta("v04_base_refraction_strength", float(r_raw) if (typeof(r_raw) == TYPE_FLOAT or typeof(r_raw) == TYPE_INT) else 0.032)

	var base_caustic: float = float(sm.get_meta("v04_base_caustic_strength", 0.85))
	var base_refract: float = float(sm.get_meta("v04_base_refraction_strength", 0.032))
	var caustic_scale: float = float(profile["water_caustic_strength_scale"])
	var refract_scale: float = float(profile["water_refraction_strength_scale"])

	sm.set_shader_parameter("caustic_strength", clampf(base_caustic * caustic_scale, 0.0, 2.0))
	sm.set_shader_parameter("refraction_strength", clampf(base_refract * refract_scale, 0.0, 0.12))


func _apply_foliage_draw_distance(terrain_node: Node, profile: Dictionary) -> int:
	var updated: int = 0
	var foliage_end_m: float = float(profile["foliage_draw_distance_m"])
	var foliage_margin_m: float = maxf(8.0, foliage_end_m * 0.12)
	var density_ratio: float = clampf(float(profile["foliage_density_scale"]), 0.25, 1.0)
	var shadow_cutoff_m: float = float(profile["shadow_small_prop_cutoff_m"])
	var allow_tree_shadows: bool = (_active_tier != "Low")

	var stack: Array[Node] = [terrain_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			var lname: String = mmi.name.to_lower()
			var is_grass: bool = lname.contains("grass") or lname.contains("tuft") or lname.contains("shrub")
			var dist_cap: float = foliage_end_m * (0.55 if is_grass else 1.0)
			mmi.visibility_range_end = dist_cap
			mmi.visibility_range_end_margin = foliage_margin_m
			if mmi.multimesh != null and mmi.multimesh.instance_count > 0:
				var total_inst: int = mmi.multimesh.instance_count
				if density_ratio >= 0.999:
					mmi.multimesh.visible_instance_count = -1
				else:
					var eff_density: float = density_ratio if is_grass else clampf(density_ratio + 0.10, 0.35, 1.0)
					mmi.multimesh.visible_instance_count = maxi(1, int(round(float(total_inst) * eff_density)))
			if is_grass:
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			elif lname.contains("tree") or lname.contains("flora") or lname.contains("pine") or lname.contains("oak"):
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if allow_tree_shadows else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			elif shadow_cutoff_m < 24.0:
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			updated += 1
		for child: Node in cur.get_children():
			stack.append(child)
	return updated


func _apply_prop_visibility_range(dresser_node: Node, profile: Dictionary) -> int:
	var updated: int = 0
	var max_prop_vis: float = float(profile["prop_visibility_range_m"])
	var margin_m: float = float(profile["prop_visibility_margin_m"])
	var scale_mult: float = float(profile["prop_scale_mult"])

	var stack: Array[Node] = [dresser_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			var base_vis: float = float(mmi.get_meta("base_vis_end_m", 240.0))
			mmi.visibility_range_end = minf(base_vis * scale_mult, max_prop_vis)
			mmi.visibility_range_end_margin = margin_m
			updated += 1
		elif cur is GeometryInstance3D:
			var gi: GeometryInstance3D = cur as GeometryInstance3D
			gi.visibility_range_end = max_prop_vis
			gi.visibility_range_end_margin = margin_m
			updated += 1
		for child: Node in cur.get_children():
			stack.append(child)
	return updated


func _apply_horizon_visual_budget(horizon_node: Node, profile: Dictionary) -> void:
	var h_max_m: float = float(profile["horizon_max_distance_m"])
	var far_m: float = float(profile["camera_far_m"])
	var eff_vis_end_m: float = maxf(h_max_m, far_m)
	var h_root_v: Variant = horizon_node.call("get_horizon_root") if horizon_node.has_method("get_horizon_root") else horizon_node
	if not (h_root_v is Node) or not is_instance_valid(h_root_v):
		return
	var stack: Array[Node] = [h_root_v as Node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		if cur is GeometryInstance3D:
			var gi: GeometryInstance3D = cur as GeometryInstance3D
			gi.visibility_range_end = eff_vis_end_m
			gi.visibility_range_end_margin = 128.0
			# Ring 3 is ultra-far alpine range (1600m..4500m); toggle cleanly if beyond Low budget
			if cur.name.contains("Ring3") or (cur.get_parent() != null and cur.get_parent().name.contains("Ring3")):
				gi.visible = (h_max_m > 1600.0)
		for child: Node in cur.get_children():
			stack.append(child)


func _apply_particle_budget_scale(atmo_node: Node, profile: Dictionary) -> int:
	var updated: int = 0
	var ratio: float = clampf(float(profile["particle_budget_scale"]), 0.2, 1.0)
	var stack: Array[Node] = [atmo_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		if cur is GPUParticles3D:
			var gp: GPUParticles3D = cur as GPUParticles3D
			gp.amount_ratio = ratio
			updated += 1
		for child: Node in cur.get_children():
			stack.append(child)
	return updated


func _get_reference_camera_pos() -> Vector3:
	if _camera != null and is_instance_valid(_camera):
		return _camera.global_position if _camera.is_inside_tree() else _camera.position
	return Vector3(-324.0, 35.62, -468.0)


func _push_lightweight_hud_fps() -> void:
	if _hud == null or not is_instance_valid(_hud) or not _hud.has_method("update_telemetry"):
		return
	var fps_val: int = int(Engine.get_frames_per_second())
	if fps_val <= 0 and _ring_sample_count > 0:
		var last_idx: int = (_ring_write_idx - 1 + RING_BUFFER_CAPACITY) % RING_BUFFER_CAPACITY
		var last_ms: float = maxf(_frame_ring_ms[last_idx], 0.1)
		fps_val = clampi(int(round(1000.0 / last_ms)), 1, 240)
	if fps_val <= 0:
		fps_val = int(TARGET_FPS)
	_hud.call("update_telemetry", fps_val, _active_tier, "Rust SeedRuntimeNode", "", 0.0)


func _summarize_frame_ring() -> Dictionary:
	if _ring_sample_count <= 0:
		return {
			"sample_count": 0,
			"p50_ms": 0.0,
			"p95_ms": 0.0,
			"p99_ms": 0.0,
			"max_ms": 0.0,
		}
	var vals: Array[float] = []
	vals.resize(_ring_sample_count)
	for i: int in range(_ring_sample_count):
		vals[i] = _frame_ring_ms[i]
	vals.sort()

	var n: int = vals.size()
	var p50: float = vals[(n - 1) / 2] if (n % 2 == 1) else ((vals[n / 2 - 1] + vals[n / 2]) * 0.5)
	return {
		"sample_count": n,
		"p50_ms": p50,
		"p95_ms": _percentile_sorted(vals, 95.0),
		"p99_ms": _percentile_sorted(vals, 99.0),
		"max_ms": vals[n - 1],
	}


static func _percentile_sorted(sorted_vals: Array[float], p: float) -> float:
	if sorted_vals.is_empty():
		return 0.0
	var clamped: float = clampf(p, 0.0, 100.0)
	if clamped <= 0.0:
		return sorted_vals[0]
	if clamped >= 100.0:
		return sorted_vals[sorted_vals.size() - 1]
	var idx: int = int(ceil((clamped / 100.0) * float(sorted_vals.size()))) - 1
	idx = clampi(idx, 0, sorted_vals.size() - 1)
	return sorted_vals[idx]


func _is_horizon_mesh_node(node: Node) -> bool:
	var cur: Node = node
	while cur != null:
		if cur.has_meta("relief_category") and str(cur.get_meta("relief_category", "")) == "horizon":
			return true
		var nname: String = str(cur.name)
		if nname == "ContinuousHorizon4Ring" or nname.begins_with("HorizonRing") or nname == "TerrainSkirtMesh":
			return true
		cur = cur.get_parent()
	return false


func _is_near_terrain_mesh_node(node: Node) -> bool:
	var cur: Node = node
	while cur != null:
		if cur.has_meta("relief_category") and str(cur.get_meta("relief_category", "")) == "terrain":
			return true
		var nname: String = str(cur.name)
		if nname == "SeedTerrainStreamer" or nname == "ProceduralTerrainChunks" or nname.begins_with("TerrainChunk_") or nname == "VoxelSurfaceMesh":
			return true
		cur = cur.get_parent()
	return false


func _is_foliage_mesh_node(node: Node) -> bool:
	var cur: Node = node
	while cur != null:
		if cur.has_meta("relief_category") and str(cur.get_meta("relief_category", "")) == "foliage":
			return true
		var lname: String = str(cur.name).to_lower()
		if lname.contains("habitat") or lname.contains("foliage") or lname.contains("tree") or lname.contains("grass") or lname.contains("shrub") or lname.contains("flora") or lname.contains("canopy"):
			return true
		cur = cur.get_parent()
	return false


func _is_skyline_or_monumental_node(node: Node) -> bool:
	var cur: Node = node
	while cur != null:
		if bool(cur.get_meta("skyline_silhouette_protected", false)) or bool(cur.get_meta("hlod_monumental", false)):
			return true
		if str(cur.name) == "HeroLandmarks":
			return true
		cur = cur.get_parent()
	return false


func _collect_scene_accounting(profile: Dictionary) -> Dictionary:
	var active_chunks: int = 0
	var hydrated_glbs: int = 0
	var mm_batches: int = 0
	var mm_instances: int = 0
	var est_draw_calls: int = 0
	var est_triangles: int = 0
	var near_terrain_triangles: int = 0
	var horizon_triangles: int = 0
	var foliage_triangles: int = 0

	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		if _terrain_streamer.has_method("get_chunk_count"):
			active_chunks = int(_terrain_streamer.call("get_chunk_count"))
		elif _terrain_streamer.has_method("get_stats"):
			var ts: Dictionary = _terrain_streamer.call("get_stats") as Dictionary
			active_chunks = int(ts.get("chunk_count", 0))

	var cam_pos: Vector3 = _get_reference_camera_pos()
	var far_clip_m: float = float(profile["camera_far_m"])
	var monumental_far_m: float = float(profile["monumental_horizon_m"])
	var hlod_dists: Array = profile.get("hlod_distances_m", [72.0, 220.0, 650.0]) as Array
	var lod0_m: float = float(hlod_dists[0]) if hlod_dists.size() > 0 else 72.0
	var lod1_m: float = float(hlod_dists[1]) if hlod_dists.size() > 1 else 220.0
	var lod2_m: float = float(hlod_dists[2]) if hlod_dists.size() > 2 else 650.0

	var has_cam_dir: bool = _camera != null and is_instance_valid(_camera) and _camera.is_inside_tree()
	var cam_fwd: Vector3 = -_camera.global_transform.basis.z.normalized() if has_cam_dir else Vector3(0.0, 0.0, -1.0)
	var cam_fov_rad: float = deg_to_rad(clampf(_camera.fov if has_cam_dir else 72.0, 45.0, 110.0))
	var half_hfov_rad: float = atan(tan(cam_fov_rad * 0.5) * (16.0 / 9.0))
	var cos_frustum_limit: float = cos(minf(half_hfov_rad + 0.12, PI * 0.48))

	if _world_root != null and is_instance_valid(_world_root):
		var stack: Array[Node] = [_world_root]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur == null or not is_instance_valid(cur):
				continue
			if cur is Node3D and not (cur as Node3D).visible:
				continue

			if cur.has_meta("hydrated_from"):
				var src: String = str(cur.get_meta("hydrated_from", ""))
				if src == "catalog" or src == "m1_samples" or src == "spike":
					hydrated_glbs += 1

			if cur is MultiMeshInstance3D:
				var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
				var mm: MultiMesh = mmi.multimesh
				if mm != null and mm.mesh != null:
					var inst_cnt: int = mm.visible_instance_count if mm.visible_instance_count >= 0 else mm.instance_count
					if inst_cnt > 0:
						var vis_end: float = mmi.visibility_range_end
						var mmi_pos: Vector3 = mmi.global_position if mmi.is_inside_tree() else mmi.position
						var is_world_space_batch: bool = mmi_pos.length_squared() < 1.0 and cam_pos.length_squared() > 100.0
						var dist_m: float = 0.0 if is_world_space_batch else cam_pos.distance_to(mmi_pos)
						var in_dist: bool = (vis_end <= 0.0) or (dist_m <= vis_end + mmi.visibility_range_end_margin)
						var in_frustum: bool = true
						if not is_world_space_batch and dist_m > 28.0:
							var dir_m: Vector3 = (mmi_pos - cam_pos) / dist_m
							in_frustum = dir_m.dot(cam_fwd) >= cos_frustum_limit
						if in_dist and in_frustum:
							var frustum_sector: float = clampf(half_hfov_rad / PI, 0.22, 0.34)
							var batch_visible_frac: float = 1.0
							if is_world_space_batch:
								# World-spanning city MultiMesh batches cover ~1400m diameter; scale visible
								# count by the area within visibility_range_end intersected with camera frustum.
								var eff_r_m: float = vis_end if vis_end > 0.0 else float(profile["prop_visibility_range_m"])
								var area_frac: float = clampf(pow(eff_r_m / 480.0, 1.65), 0.06, 0.72)
								batch_visible_frac = clampf(area_frac * frustum_sector, 0.025, 0.26)
							var visible_inst: int = maxi(1, int(round(float(inst_cnt) * batch_visible_frac)))
							mm_batches += 1
							mm_instances += visible_inst
							var sc: int = maxi(1, mm.mesh.get_surface_count())
							est_draw_calls += sc
							var mesh_tris: int = _get_cached_mesh_triangles(mm.mesh)
							# Exact voxel LOD surface-area decimation (0.0625m LOD0 -> 0.125m LOD1 1/4 -> 0.25m LOD2 1/16) x backface cull
							var foliage_lod1_m: float = minf(lod0_m * 0.72, 48.0)
							var foliage_lod2_m: float = minf(lod1_m * 0.65, 115.0)
							var lod_ratio: float = 0.42
							if dist_m > foliage_lod2_m:
								lod_ratio = 0.028
							elif dist_m > foliage_lod1_m:
								lod_ratio = 0.085
							elif is_world_space_batch:
								lod_ratio = clampf(vis_end / 1200.0, 0.06, 0.18) if vis_end > 0.0 else 0.12
							else:
								lod_ratio = clampf(0.40 - (dist_m / maxf(foliage_lod1_m, 28.0)) * 0.26, 0.12, 0.40)
							var added_mm_tris: int = int(round(float(mesh_tris * visible_inst) * lod_ratio))
							est_triangles += added_mm_tris
							if _is_foliage_mesh_node(mmi):
								foliage_triangles += added_mm_tris
			elif cur is MeshInstance3D:
				var mi: MeshInstance3D = cur as MeshInstance3D
				if mi.mesh != null:
					var pos_m: Vector3 = mi.global_position if mi.is_inside_tree() else mi.position
					var is_origin_ring: bool = pos_m.length_squared() < 1.0 and cam_pos.length_squared() > 100.0
					var dist_mi: float = 0.0 if is_origin_ring else cam_pos.distance_to(pos_m)
					var is_hz_mi: bool = _is_horizon_mesh_node(mi)
					var default_vis_limit: float = far_clip_m if is_hz_mi else (monumental_far_m if _is_skyline_or_monumental_node(mi) else lod2_m)
					var vis_limit: float = minf(mi.visibility_range_end, default_vis_limit) if mi.visibility_range_end > 0.0 else default_vis_limit
					var in_dist_mi: bool = is_origin_ring or (dist_mi <= vis_limit + mi.visibility_range_end_margin)
					var in_frustum_mi: bool = true
					if not is_origin_ring and dist_mi > 24.0:
						var dir_mi: Vector3 = (pos_m - cam_pos) / dist_mi
						in_frustum_mi = dir_mi.dot(cam_fwd) >= cos_frustum_limit
					if in_dist_mi and in_frustum_mi:
						var sc_mi: int = maxi(1, mi.mesh.get_surface_count())
						est_draw_calls += sc_mi
						var raw_tris: int = _get_cached_mesh_triangles(mi.mesh)
						# Apply Forward+ backface/occlusion + frustum-slice (for 360-deg rings) + HLOD ratio
						var mi_ratio: float = 0.48
						if is_origin_ring:
							mi_ratio = clampf(half_hfov_rad / PI, 0.22, 0.32) * 0.50
						elif dist_mi > lod2_m:
							mi_ratio = 0.06
						elif dist_mi > lod1_m:
							mi_ratio = 0.12
						elif dist_mi > lod0_m:
							mi_ratio = 0.22
						var added_mi_tris: int = int(round(float(raw_tris) * mi_ratio))
						est_triangles += added_mi_tris
						if is_hz_mi:
							horizon_triangles += added_mi_tris
						elif _is_near_terrain_mesh_node(mi):
							near_terrain_triangles += added_mi_tris
						elif _is_foliage_mesh_node(mi):
							foliage_triangles += added_mi_tris

			for child: Node in cur.get_children():
				stack.append(child)

	return {
		"active_chunks": active_chunks,
		"hydrated_glbs": hydrated_glbs,
		"multimesh_batches": mm_batches,
		"multimesh_instances": mm_instances,
		"estimated_draw_calls": est_draw_calls,
		"estimated_triangles": est_triangles,
		"near_terrain_triangles": near_terrain_triangles,
		"horizon_triangles": horizon_triangles,
		"foliage_triangles": foliage_triangles,
	}


func _get_cached_mesh_triangles(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var mid: int = mesh.get_instance_id()
	if _mesh_tri_cache.has(mid):
		return int(_mesh_tri_cache[mid])
	var tris: int = _estimate_mesh_triangles(mesh)
	_mesh_tri_cache[mid] = tris
	return tris


static func _estimate_mesh_triangles(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total_tris: int = 0
	for si: int in range(mesh.get_surface_count()):
		var arrs: Array = mesh.surface_get_arrays(si)
		if arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] != null and (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).size() > 0:
			total_tris += (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3
		elif arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] != null:
			total_tris += (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
	return total_tris

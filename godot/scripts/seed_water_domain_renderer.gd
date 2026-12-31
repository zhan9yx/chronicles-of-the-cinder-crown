class_name SeedWaterDomainRenderer
extends RefCounted

## WP-060-Q: Harbor Bathymetry, Shoreline Foam, Tiered Reflections & Waterfall Domain Renderer.
##
## Replaces flat constant 8x8 harbor water fields with authoritative non-constant
## bathymetry (seabed elevation vs water surface height), directed river/harbor
## velocity fields, shoreline signed-distance & pier contact foam masks,
## deterministic vessel/pier/waterwheel wake impulses, sluice-gated volumetric
## waterfall & plunge-pool contact mist conservation, tiered scene reflections
## (`Low/Medium/High/Ultra`), and unified `SeedLightingFrame` linear HDR sync.
##
## Hard engineering guarantees:
## - Rejects flat constant-depth harbor fields unless explicitly flagged for debug.
## - Sluice-gate physical conservation: when sluice/waterfall discharge is closed
##   (`discharge_rate <= 0.0001`), waterfall volume & plunge-pool contact mist drop
##   cleanly to exact `0.0` (zero fake always-on waterfall curtains when dry).
## - Strictly read-only with respect to authoritative Rust `FluidLedger` / SWE /
##   MLS-MPM physics state (`physics_mutation_count == 0`).
## - Pure `RefCounted` lifecycle with explicit `detach_reflection_rig()` / `shutdown()`
##   freeing all optional planar viewport/probe nodes synchronously (0 orphan nodes,
##   0 RID leaks).

const SCHEMA_VERSION: String = "seed_water_domain_renderer_v1"

const WATER_SURFACE_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const WATER_SURFACE_FAST_SHADER_PATH: String = "res://shaders/seed_water_surface_fast.gdshader"
const RIVER_SURFACE_SHADER_PATH: String = "res://shaders/river_surface.gdshader"
const WATERFALL_VOLUME_SHADER_PATH: String = "res://shaders/seed_waterfall_volume.gdshader"

const DEFAULT_COMPOSITION_PATH: String = "res://data/capital_composition_v06.json"
const DEFAULT_WATERFRONT_PATH: String = "res://data/capital_waterfront_v06.json"
const LOCAL_STAMPS_V1_PATH: String = "res://data/local_stamps_v1.json"
const LOCAL_STAMPS_META_V1_PATH: String = "res://data/local_stamps_meta.v1.json"

## Wilderness water domain archetypes extending continuous water shaders beyond Freeport's pilot basin.
const WILDERNESS_WATER_ARCHETYPES: Array[String] = [
	"alpine_hot_spring",
	"desert_oasis_pond",
	"karst_echo_basin",
	"marsh_fen_pool",
	"brook_crossing",
	"temperate_river",
	"waterfall_cascade",
]

## Optical, Fresnel, flow-normal, foam, and shallow-deep Beer-Lambert profiles per wilderness archetype.
const WILDERNESS_WATER_PROFILES: Dictionary = {
	"alpine_hot_spring": {
		"archetype_id": "alpine_hot_spring",
		"shader_role": "water",
		"shader_path": WATER_SURFACE_SHADER_PATH,
		"default_radius_xz": Vector2(3.3, 3.1),
		"depth_min_m": 0.18,
		"depth_max_m": 2.20,
		"water_ior": 1.336,
		"absorption_coeff": Vector3(0.38, 0.14, 0.10),
		"max_absorption_depth_m": 3.2,
		"shallow_tint": Color(0.24, 0.72, 0.68, 1.0),
		"mid_teal_tint": Color(0.09, 0.38, 0.40, 1.0),
		"deep_tint": Color(0.03, 0.14, 0.20, 1.0),
		"foam_color": Color(0.92, 0.96, 0.94, 1.0),
		"caustic_strength": 0.72,
		"shore_foam_distance_m": 1.15,
		"pier_foam_strength": 0.85,
		"wave_amplitude_m": 0.026,
		"flow_speed_mps": 0.28,
		"flow_normal_strength": 0.22,
		"flow_phase_speed": 0.48,
		"night_fresnel_cap": 0.22,
		"plunge_pool_enabled": false,
		"steam_active": true,
	},
	"desert_oasis_pond": {
		"archetype_id": "desert_oasis_pond",
		"shader_role": "water",
		"shader_path": WATER_SURFACE_SHADER_PATH,
		"default_radius_xz": Vector2(2.9, 2.6),
		"depth_min_m": 0.15,
		"depth_max_m": 2.40,
		"water_ior": 1.333,
		"absorption_coeff": Vector3(0.42, 0.13, 0.06),
		"max_absorption_depth_m": 3.6,
		"shallow_tint": Color(0.18, 0.66, 0.64, 1.0),
		"mid_teal_tint": Color(0.05, 0.34, 0.42, 1.0),
		"deep_tint": Color(0.02, 0.13, 0.24, 1.0),
		"foam_color": Color(0.90, 0.96, 0.98, 1.0),
		"caustic_strength": 1.12,
		"shore_foam_distance_m": 0.85,
		"pier_foam_strength": 0.60,
		"wave_amplitude_m": 0.022,
		"flow_speed_mps": 0.18,
		"flow_normal_strength": 0.18,
		"flow_phase_speed": 0.36,
		"night_fresnel_cap": 0.22,
		"plunge_pool_enabled": false,
		"steam_active": false,
	},
	"karst_echo_basin": {
		"archetype_id": "karst_echo_basin",
		"shader_role": "water",
		"shader_path": WATER_SURFACE_SHADER_PATH,
		"default_radius_xz": Vector2(3.1, 3.0),
		"depth_min_m": 0.22,
		"depth_max_m": 3.80,
		"water_ior": 1.333,
		"absorption_coeff": Vector3(0.52, 0.18, 0.08),
		"max_absorption_depth_m": 5.0,
		"shallow_tint": Color(0.10, 0.48, 0.54, 1.0),
		"mid_teal_tint": Color(0.035, 0.20, 0.29, 1.0),
		"deep_tint": Color(0.012, 0.065, 0.13, 1.0),
		"foam_color": Color(0.84, 0.92, 0.96, 1.0),
		"caustic_strength": 0.58,
		"shore_foam_distance_m": 0.72,
		"pier_foam_strength": 0.70,
		"wave_amplitude_m": 0.016,
		"flow_speed_mps": 0.14,
		"flow_normal_strength": 0.14,
		"flow_phase_speed": 0.28,
		"night_fresnel_cap": 0.20,
		"plunge_pool_enabled": false,
		"steam_active": false,
	},
	"marsh_fen_pool": {
		"archetype_id": "marsh_fen_pool",
		"shader_role": "water",
		"shader_path": WATER_SURFACE_SHADER_PATH,
		"default_radius_xz": Vector2(2.7, 2.7),
		"depth_min_m": 0.12,
		"depth_max_m": 1.80,
		"water_ior": 1.335,
		"absorption_coeff": Vector3(0.62, 0.28, 0.18),
		"max_absorption_depth_m": 2.6,
		"shallow_tint": Color(0.16, 0.42, 0.36, 1.0),
		"mid_teal_tint": Color(0.06, 0.21, 0.22, 1.0),
		"deep_tint": Color(0.025, 0.09, 0.10, 1.0),
		"foam_color": Color(0.84, 0.90, 0.86, 1.0),
		"caustic_strength": 0.42,
		"shore_foam_distance_m": 1.05,
		"pier_foam_strength": 0.65,
		"wave_amplitude_m": 0.020,
		"flow_speed_mps": 0.16,
		"flow_normal_strength": 0.18,
		"flow_phase_speed": 0.32,
		"night_fresnel_cap": 0.20,
		"plunge_pool_enabled": false,
		"steam_active": false,
	},
	"brook_crossing": {
		"archetype_id": "brook_crossing",
		"shader_role": "river",
		"shader_path": RIVER_SURFACE_SHADER_PATH,
		"default_radius_xz": Vector2(2.84, 2.08),
		"depth_min_m": 0.10,
		"depth_max_m": 1.35,
		"water_ior": 1.333,
		"absorption_coeff": Vector3(0.46, 0.15, 0.07),
		"max_absorption_depth_m": 3.4,
		"shallow_tint": Color(0.17, 0.58, 0.56, 1.0),
		"mid_teal_tint": Color(0.06, 0.31, 0.37, 1.0),
		"deep_tint": Color(0.025, 0.14, 0.21, 1.0),
		"foam_color": Color(0.90, 0.96, 0.99, 1.0),
		"caustic_strength": 0.88,
		"shore_foam_distance_m": 1.10,
		"pier_foam_strength": 0.92,
		"wave_amplitude_m": 0.036,
		"flow_speed_mps": 1.35,
		"flow_normal_strength": 0.34,
		"flow_phase_speed": 0.82,
		"weir_cascade_threshold_mps": 1.25,
		"weir_aeration_strength": 1.15,
		"night_fresnel_cap": 0.22,
		"plunge_pool_enabled": false,
		"steam_active": false,
	},
	"temperate_river": {
		"archetype_id": "temperate_river",
		"shader_role": "river",
		"shader_path": RIVER_SURFACE_SHADER_PATH,
		"default_radius_xz": Vector2(12.0, 40.0),
		"depth_min_m": 0.05,
		"depth_max_m": 2.80,
		"water_ior": 1.333,
		"absorption_coeff": Vector3(0.46, 0.16, 0.08),
		"max_absorption_depth_m": 4.8,
		"shallow_tint": Color(0.18, 0.54, 0.49, 1.0),
		"mid_teal_tint": Color(0.06, 0.30, 0.35, 1.0),
		"deep_tint": Color(0.025, 0.13, 0.21, 1.0),
		"foam_color": Color(0.91, 0.96, 0.99, 1.0),
		"caustic_strength": 0.85,
		"shore_foam_distance_m": 1.65,
		"pier_foam_strength": 1.10,
		"wave_amplitude_m": 0.040,
		"flow_speed_mps": 1.15,
		"flow_normal_strength": 0.38,
		"flow_phase_speed": 0.72,
		"weir_cascade_threshold_mps": 1.55,
		"weir_aeration_strength": 1.05,
		"refraction_strength": 0.032,
		"shallow_refraction_boost": 0.38,
		"shore_edge_alpha_min": 0.24,
		"night_fresnel_cap": 0.22,
		"plunge_pool_enabled": false,
		"steam_active": false,
	},
	"waterfall_cascade": {
		"archetype_id": "waterfall_cascade",
		"shader_role": "waterfall",
		"shader_path": WATERFALL_VOLUME_SHADER_PATH,
		"default_radius_xz": Vector2(2.1, 2.05),
		"depth_min_m": 0.24,
		"depth_max_m": 2.90,
		"water_ior": 1.333,
		"absorption_coeff": Vector3(0.42, 0.14, 0.07),
		"max_absorption_depth_m": 4.2,
		"shallow_tint": Color(0.16, 0.56, 0.64, 1.0),
		"mid_teal_tint": Color(0.06, 0.30, 0.42, 1.0),
		"deep_tint": Color(0.025, 0.13, 0.24, 1.0),
		"foam_color": Color(0.92, 0.97, 1.0, 1.0),
		"core_water_color": Color(0.14, 0.50, 0.64, 1.0),
		"deep_vein_color": Color(0.05, 0.22, 0.38, 1.0),
		"aerated_foam_color": Color(0.92, 0.97, 1.0, 1.0),
		"mist_collar_color": Color(0.86, 0.94, 0.99, 1.0),
		"caustic_strength": 0.92,
		"shore_foam_distance_m": 1.45,
		"pier_foam_strength": 1.15,
		"wave_amplitude_m": 0.045,
		"flow_speed_mps": 2.40,
		"fall_speed_mps": 8.4,
		"drop_height_m": 6.0,
		"curtain_thickness_m": 0.82,
		"aeration_core_strength": 1.05,
		"plunge_mist_height_01": 0.32,
		"flow_normal_strength": 0.40,
		"flow_phase_speed": 1.15,
		"night_fresnel_cap": 0.22,
		"plunge_pool_enabled": true,
		"steam_active": false,
	},
}

## Exact mapping from all 14 water-bearing stamps in `godot/data/local_stamps_v1.json`
## to continuous wilderness water archetypes (paired with the 10 dry stamps below = 24/24).
const WILDERNESS_STAMP_WATER_MAP: Dictionary = {
	"c10_alp_hotspring_steam_pool": "alpine_hot_spring",
	"c10_alp_sulfur_warm_mud_spring": "alpine_hot_spring",
	"c8_lnd_moss_hotspring_pool": "alpine_hot_spring",
	"c10_dsv_bubbling_ash_mud_pot": "alpine_hot_spring",
	"c10_dsv_oasis_clear_stone_fount": "desert_oasis_pond",
	"c10_dsv_oasis_reed_water_pond": "desert_oasis_pond",
	"c10_udk_karst_echo_lotus_basin": "karst_echo_basin",
	"c10_udk_ruin_eddy_cobble_shoal": "karst_echo_basin",
	"c10_udk_ruin_mirror_still_pool": "karst_echo_basin",
	"c10_udk_ruin_vent_cold_fount": "karst_echo_basin",
	"c8_lnd_reed_stranded_shoal": "marsh_fen_pool",
	"c10_cst_whitesand_conch_bank": "marsh_fen_pool",
	"c5_bio_brook_stepping_stones_driftwood": "brook_crossing",
	"c9_clu_upflow_frost_fount": "waterfall_cascade",
}

const LOCAL_STAMPS_NON_WATER_IDS: Array[String] = [
	"c5_bio_rutted_cobble_verge_milestone",
	"c5_bio_mossy_flagstone_terrace_steps",
	"c5_bio_dry_stone_lichen_field_wall",
	"c10_dsv_sulfur_crystal_fumarole",
	"c10_run_broken_checker_pavement",
	"c10_run_cracked_mosaic_court",
	"c11_mhb_trk_sickle_scorpion_funnelpit",
	"c7_dw_rusted_armor_war_causeway",
	"c8_lnd_sulfur_fumarole_vent",
	"c9_clu_vitrified_lightning_pit",
]

const HARBOR_COASTAL_PROFILE: Dictionary = {
	"archetype_id": "harbor_coastal",
	"shader_role": "water",
	"shader_path": WATER_SURFACE_SHADER_PATH,
	"water_ior": 1.333,
	"absorption_coeff": Vector3(0.46, 0.15, 0.07),
	"max_absorption_depth_m": 6.5,
	"shallow_tint": Color(0.15, 0.58, 0.60, 1.0),
	"mid_teal_tint": Color(0.055, 0.29, 0.37, 1.0),
	"deep_tint": Color(0.02, 0.11, 0.20, 1.0),
	"foam_color": Color(0.91, 0.96, 0.99, 1.0),
	"caustic_strength": 0.88,
	"shore_foam_distance_m": 2.4,
	"pier_foam_strength": 1.05,
	"wave_amplitude_m": 0.052,
	"refraction_strength": 0.032,
	"shallow_refraction_boost": 0.36,
	"shore_edge_alpha_min": 0.24,
	"night_fresnel_cap": 0.22,
}

const SLUICE_DRY_EPSILON: float = 0.0001
const MIN_NON_CONSTANT_DEPTH_RANGE_M: float = 0.5
const MIN_NON_CONSTANT_DEPTH_STDDEV_M: float = 0.10

# WP-PERF-C Ultra-only planar reflection budgets & isolation bounds
const PLANAR_REFLECTION_MAX_FAR_M: float = 350.0
const PLANAR_REFLECTION_MAX_CAM_DIST_M: float = 160.0
const PLANAR_REFLECTION_UPDATE_STRIDE: int = 2
## Restrict planar reflection camera away from upper clutter/foliage/particle layers (bits 2..19).
const PLANAR_REFLECTION_CULL_MASK: int = 0x00003

const QUALITY_TIERS: Array[String] = [
	"Low",
	"Medium",
	"High",
	"Ultra",
]

## Tiered reflection & optical budgets aligned with `SeedLightingFrame.TIER_LIGHTING_PROFILES`.
const REFLECTION_TIER_CONFIGS: Dictionary = {
	"Low": {
		"quality_tier": "Low",
		"tier_id": 0,
		"optics_tier_id": 1,
		"uses_fast_water_shader": true,
		"planar_reflection_enabled": false,
		"planar_resolution": 0,
		"ssr_enabled": false,
		"reflection_probe_enabled": false,
		"silhouette_band_enabled": true,
		"reflection_strength": 0.72,
		"reflection_distortion": 0.024,
		"city_silhouette_strength": 0.68,
		"reflection_mode": "graded_sky_city_silhouette",
	},
	"Medium": {
		"quality_tier": "Medium",
		"tier_id": 1,
		"optics_tier_id": 2,
		"uses_fast_water_shader": true,
		"planar_reflection_enabled": false,
		"planar_resolution": 0,
		"ssr_enabled": false,
		"reflection_probe_enabled": true,
		"silhouette_band_enabled": true,
		"reflection_strength": 0.86,
		"reflection_distortion": 0.032,
		"city_silhouette_strength": 0.76,
		"reflection_mode": "sky_city_silhouette_probe",
	},
	"High": {
		"quality_tier": "High",
		"tier_id": 2,
		"optics_tier_id": 3,
		"uses_fast_water_shader": false,
		"planar_reflection_enabled": false,
		"planar_resolution": 0,
		"ssr_enabled": false,
		"reflection_probe_enabled": true,
		"silhouette_band_enabled": true,
		"reflection_strength": 0.96,
		"reflection_distortion": 0.036,
		"city_silhouette_strength": 0.78,
		"reflection_mode": "sky_city_silhouette_probe",
	},
	"Ultra": {
		"quality_tier": "Ultra",
		"tier_id": 3,
		"optics_tier_id": 4,
		"uses_fast_water_shader": false,
		"planar_reflection_enabled": true,
		"planar_resolution": 1024,
		"ssr_enabled": true,
		"reflection_probe_enabled": true,
		"silhouette_band_enabled": true,
		"reflection_strength": 1.08,
		"reflection_distortion": 0.042,
		"city_silhouette_strength": 0.72,
		"reflection_mode": "planar_viewport_hi_res_plus_ssr",
	},
}

# Domain metadata & authoritative CPU sampling cache (for deterministic headless queries)
var _domain_id: String = "wf_grand_harbor_bay"
var _bounds_xz: Array[float] = [-460.0, -324.0, 460.0, 40.0]
var _cell_size_m: float = 8.0
var _grid_width: int = 0
var _grid_height: int = 0
var _water_datum_y_m: float = 0.0
var _max_absorption_depth_m: float = 6.5
var _shore_foam_width_m: float = 2.4
var _caustics_strength: float = 0.68
var _wake_damping: float = 0.88

var _depth_grid: PackedFloat32Array = PackedFloat32Array()
var _seabed_grid: PackedFloat32Array = PackedFloat32Array()
var _vx_grid: PackedFloat32Array = PackedFloat32Array()
var _vz_grid: PackedFloat32Array = PackedFloat32Array()
var _shore_dist_grid: PackedFloat32Array = PackedFloat32Array()
var _wet_mask_grid: PackedFloat32Array = PackedFloat32Array()
var _shore_foam_grid: PackedFloat32Array = PackedFloat32Array()
var _pier_foam_grid: PackedFloat32Array = PackedFloat32Array()
var _inflow_foam_grid: PackedFloat32Array = PackedFloat32Array()
var _shadow_ao_grid: PackedFloat32Array = PackedFloat32Array()
var _wetness_grid: PackedFloat32Array = PackedFloat32Array()
var _bathymetry_stats: Dictionary = {}

# WP-070-R continuous coastline & adaptive contour-clipped water sections state
var _shoreline_mesh: SeedShorelineMesh = null
var _outer_sea_bounds_xz: Array[float] = []
var _near_shore_refinement_band_m: float = 28.0
var _far_sea_cell_size_m: float = 24.0
var _wetness_band_width_m: float = 3.5
var _wetness_rise_m: float = 1.25
var _min_water_depth_m: float = 0.02
var _seed_portals_cache: Array = []
var _seawall_breakwaters_cache: Array = []
var _quays_cache: Array = []
var _stone_piers_cache: Array = []
var _protected_volumes_cache: Array = []
var _last_render_sections_report: Dictionary = {}

# Bound GPU ImageTextures (RGBAF)
var _bathymetry_depth_tex: ImageTexture = null
var _physical_height_tex: ImageTexture = null
var _physical_velocity_tex: ImageTexture = null
var _shoreline_foam_tex: ImageTexture = null

# Registered downstream ShaderMaterials & optional scene waterfall nodes
var _water_materials: Array[ShaderMaterial] = []
var _river_materials: Array[ShaderMaterial] = []
var _waterfall_materials: Array[ShaderMaterial] = []
var _waterfall_mesh_nodes: Array[Node3D] = []
var _waterfall_mist_nodes: Array[Node3D] = []

# Tiered reflection rig state (optionally attached under a caller Node3D)
var _quality_tier: String = "High"
var _reflection_parent: Node3D = null
var _reflection_rig_root: Node3D = null
var _planar_viewport: SubViewport = null
var _planar_camera: Camera3D = null
var _reflection_world_env: WorldEnvironment = null
var _planar_compositor: Compositor = null
var _planar_sync_frame: int = 0
var _planar_viewport_updates: int = 0
var _planar_last_was_active: bool = false
var _reflection_probe: ReflectionProbe = null
var _external_reflection_tex: Texture2D = null

# Sluice-gate physical conservation state (0.0 when dry -> 0 fake waterfall curtains)
var _sluice_open: bool = false
var _sluice_open_fraction: float = 0.0
var _target_discharge_rate: float = 0.0
var _waterfall_discharge_rate: float = 0.0
var _contact_mist_intensity: float = 0.0
var _splash_spray_intensity: float = 0.0
var _waterfall_active: bool = false
var _sluice_decay_rate_hz: float = 6.5

# Deterministic wake state
var _sim_time_s: float = 0.0
var _vessel_wake: Vector4 = Vector4.ZERO
var _secondary_wake: Vector4 = Vector4.ZERO
var _waterwheel_wake: Vector4 = Vector4.ZERO
var _pier_ripple_source: Vector4 = Vector4.ZERO
var _splash_impulse: Vector4 = Vector4.ZERO
var _bucket_scoop_impulse: Vector4 = Vector4.ZERO
var _spell_ripple: Vector4 = Vector4.ZERO
var _active_wake_records: Array[Dictionary] = []
var _channel_slope_gradient: Vector2 = Vector2.ZERO

# Synchronized SeedLightingFrame state
var _lighting_sync: Dictionary = {
	"synced": false,
	"preset_id": "sundown_golden",
	"sun_direction": Vector3(0.35, 0.80, 0.48).normalized(),
	"sun_color": Color(1.0, 0.851, 0.651, 1.0),
	"sun_energy": 2.6,
	"ambient_color": Color(0.36, 0.56, 0.84, 1.0),
	"ambient_energy": 0.42,
	"sky_top_color": Color(0.13, 0.30, 0.62, 1.0),
	"sky_horizon_color": Color(0.95, 0.69, 0.45, 1.0),
	"sky_night_color": Color(0.035, 0.055, 0.105, 1.0),
	"native_atmosphere": false,
	"city_silhouette_color": Color(0.20, 0.17, 0.16, 1.0),
	"tonemap_exposure": 1.05,
	"daylight_factor": 1.0,
	"is_night": false,
	"wind_dir_xz": Vector2(0.85, 0.52).normalized(),
	"wind_speed_mps": 4.0,
	"weather_overcast_01": 0.0,
	"rain_ripple_intensity": 0.0,
	"caustic_max_distance_m": WaterLighting.CAUSTIC_DETAIL_MAX_M,
	"aerial_fog_enabled": false,
}

# WeakRef-backed live mounted water/river material registry (zero strong references -> 0 leaks).
# Keeps every capital/ocean/lake/canal/river material created by `water_material()` / `mount_body()`
# synchronized with `SeedLightingFrame` time/weather states and wave time.
static var _mounted_water_material_refs: Array[WeakRef] = []
static var _mounted_river_material_refs: Array[WeakRef] = []
static var _last_global_lighting_sync: Dictionary = {}
static var _local_stamp_bounds_cache: Dictionary = {}


static func clear_static_cache() -> void:
	_local_stamp_bounds_cache.clear()

# Read-only simulation guarantee & deterministic digest tracking
# Live gameplay water uses the same shader as the existing river. Each patch
# owns its references under a single scene child and is rebuilt from snapshots.
var _live_source: Node
var _live_root: Node3D
var _live_patches: Dictionary = {}
var _live_fog: Dictionary = {}
var _live_sites: Array = []
var _live_plumes: Array = []
var _live_cursor: int = 0
var _live_cause: int = 0
var _live_time: float = 0.0

signal fluid_chemistry_event(event: Dictionary)

var _physics_mutation_count: int = 0
var _bind_count: int = 0
var _last_binding_digest: String = ""

# Wilderness water continuity pools (zero per-tile shader recompilation)
var _wilderness_shader_cache: Dictionary = {}
var _wilderness_material_pool: Dictionary = {}
var _wilderness_domains: Dictionary = {}
var _wilderness_pool_hits: int = 0
var _wilderness_pool_misses: int = 0
var _wilderness_shader_loads: int = 0


# ------------------------------------------------------------------------------
# Static Helpers & Tier Queries
# ------------------------------------------------------------------------------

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


static func get_reflection_tier_config(tier: String) -> Dictionary:
	var norm: String = normalize_quality_tier(tier)
	return (REFLECTION_TIER_CONFIGS[norm] as Dictionary).duplicate(true)


static func get_quality_tier_names() -> Array[String]:
	return QUALITY_TIERS.duplicate()


## WP-PERF-1: Low and Medium tiers route to the lean no-screen-copy water shader
## (`seed_water_surface_fast.gdshader`), avoiding full-res Forward+ screen & depth copies.
## High and Ultra retain full screen-space refraction (`seed_water_surface.gdshader` /
## `river_surface.gdshader`) unless explicitly flagged `fast_sheet = true` (distant horizon sheets).
static func uses_fast_water_shader_for_tier(tier: String) -> bool:
	var norm: String = normalize_quality_tier(tier)
	return norm == "Low" or norm == "Medium"


static func resolve_water_shader_path(
	kind_or_role: String,
	quality_tier: String = "High",
	fast_sheet: bool = false
) -> String:
	var clean: String = kind_or_role.strip_edges().to_lower()
	if clean == "waterfall" or clean == "waterfall_cascade":
		return WATERFALL_VOLUME_SHADER_PATH
	if fast_sheet or uses_fast_water_shader_for_tier(quality_tier):
		return WATER_SURFACE_FAST_SHADER_PATH
	if clean in ["river", "canal", "temperate_river", "alpine_river", "stream", "brook", "brook_crossing", "channel", "millrace", "aqueduct"]:
		return RIVER_SURFACE_SHADER_PATH
	return WATER_SURFACE_SHADER_PATH


## Load `capital_composition_v06.json` (`waterfronts[0]`) and `capital_waterfront_v06.json`
## (`shoreline`) and assemble ready-to-bind inputs for `bind_water_domain(...)`.
static func build_capital_waterfront_domain_inputs(
	composition_path: String = DEFAULT_COMPOSITION_PATH,
	waterfront_path: String = DEFAULT_WATERFRONT_PATH
) -> Dictionary:
	var comp_dict: Dictionary = _load_json_dict(composition_path)
	var wf_plan_dict: Dictionary = _load_json_dict(waterfront_path)
	if comp_dict.is_empty() or wf_plan_dict.is_empty():
		return {
			"ok": false,
			"error": "missing_waterfront_json_data",
			"composition_loaded": not comp_dict.is_empty(),
			"waterfront_loaded": not wf_plan_dict.is_empty(),
		}

	var wf_id: String = str(wf_plan_dict.get("waterfrontId", "wf_grand_harbor_bay"))
	var waterfronts_raw: Variant = comp_dict.get("waterfronts", [])
	var matched_wf: Dictionary = {}
	if waterfronts_raw is Array:
		for item: Variant in (waterfronts_raw as Array):
			if item is Dictionary and str((item as Dictionary).get("id", "")) == wf_id:
				matched_wf = item as Dictionary
				break
		if matched_wf.is_empty() and (waterfronts_raw as Array).size() > 0 and (waterfronts_raw as Array)[0] is Dictionary:
			matched_wf = (waterfronts_raw as Array)[0] as Dictionary

	var shoreline_raw: Dictionary = wf_plan_dict.get("shoreline", {}) as Dictionary
	var refl_foam: Dictionary = matched_wf.get("reflectionFoam", {}) as Dictionary
	var v07_cont: Dictionary = wf_plan_dict.get("v07Continuity", {}) as Dictionary

	var merged_prot_vols: Array = []
	var seen_pv: Dictionary = {}
	for src_pv: Variant in [comp_dict.get("protectedVolumes", []), shoreline_raw.get("protectedVolumes", [])]:
		if src_pv is Array:
			for pv: Variant in (src_pv as Array):
				if pv is Dictionary:
					var pvid: String = str((pv as Dictionary).get("id", ""))
					if not pvid.is_empty() and seen_pv.has(pvid):
						continue
					if not pvid.is_empty():
						seen_pv[pvid] = true
					merged_prot_vols.append(pv)

	var shoreline_data: Dictionary = {
		"domain_id": str(matched_wf.get("id", wf_id)),
		"polyline_xz": shoreline_raw.get("polylineXZ", matched_wf.get("shorelinePolylineXZ", [])),
		"harbor_bounds_xz": shoreline_raw.get("harborBoundsXZ", [-460.0, -324.0, 460.0, 40.0]),
		"bathymetry_cell_size_m": float(shoreline_raw.get("bathymetryCellSizeM", 8.0)),
		"sea_gate_channel_center_x_m": float(shoreline_raw.get("seaGateChannelCenterXM", 0.0)),
		"main_channel_half_width_m": float(shoreline_raw.get("mainChannelHalfWidthM", 124.0)),
		"main_channel_depth_m": float(shoreline_raw.get("mainChannelDepthM", 6.0)),
		"depth_profile": matched_wf.get("depthProfile", []),
		"quays": matched_wf.get("quays", []),
		"bridges": matched_wf.get("bridges", []),
		"stone_piers": shoreline_raw.get("stonePiers", []),
		"shallow_beaches": shoreline_raw.get("shallowBeaches", []),
		"boat_launch_steps": shoreline_raw.get("boatLaunchSteps", []),
		"river_inflows": shoreline_raw.get("riverInflows", []),
		"hydraulic_ports": shoreline_raw.get("hydraulicPorts", []),
		"protected_volumes": merged_prot_vols,
		"reflection_foam": refl_foam.duplicate(true),
	}
	if not v07_cont.is_empty():
		shoreline_data["v07_continuity"] = v07_cont.duplicate(true)
		if v07_cont.has("outerSeaExtentXZ"):
			shoreline_data["outer_sea_bounds_xz"] = v07_cont["outerSeaExtentXZ"]
		if v07_cont.has("seedPortals"):
			shoreline_data["seed_portals"] = v07_cont["seedPortals"]
		if v07_cont.has("seawallBreakwaters"):
			shoreline_data["seawall_breakwaters"] = v07_cont["seawallBreakwaters"]
		shoreline_data["near_shore_refinement_band_m"] = float(v07_cont.get("nearShoreRefinementBandM", 28.0))
		shoreline_data["far_sea_cell_size_m"] = float(v07_cont.get("farSeaCellSizeM", 24.0))
		shoreline_data["wetness_band_width_m"] = float(v07_cont.get("wetnessBandWidthM", 3.5))
		shoreline_data["wetness_rise_m"] = float(v07_cont.get("wetnessRiseM", 1.25))
		shoreline_data["min_water_depth_m"] = float(v07_cont.get("minWaterDepthM", 0.02))

	var depth_data: Dictionary = {
		"source": "capital_waterfront_v06",
		"domain_id": shoreline_data["domain_id"],
		"bounds_xz": shoreline_data["harbor_bounds_xz"],
		"cell_size_m": float(shoreline_data["bathymetry_cell_size_m"]),
		"water_datum_y_m": float(refl_foam.get("waterDatumYM", 0.0)),
		"depth_profile": matched_wf.get("depthProfile", []),
	}

	var velocity_data: Dictionary = {
		"source": "capital_waterfront_v06",
		"river_inflows": shoreline_raw.get("riverInflows", []),
		"sea_gate_channel_center_x_m": float(shoreline_data["sea_gate_channel_center_x_m"]),
		"channel_slope_gradient": Vector2(0.0, 0.035),
	}

	var wakes_data: Dictionary = {
		"sluice_open": false,
		"discharge_rate": 0.0,
		"wake_damping": float(refl_foam.get("wakeDamping", 0.88)),
		"wakes": [],
	}

	return {
		"ok": true,
		"domain_id": shoreline_data["domain_id"],
		"depth_data": depth_data,
		"velocity_data": velocity_data,
		"shoreline_data": shoreline_data,
		"wakes_data": wakes_data,
	}


# ------------------------------------------------------------------------------
# Material & Scene Target Registration
# ------------------------------------------------------------------------------

func register_water_material(mat: ShaderMaterial) -> void:
	if mat != null:
		if not mat.has_meta("water_full_shader_path"):
			var cur_path: String = mat.shader.resource_path if mat.shader != null else ""
			var full_path: String = WATER_SURFACE_SHADER_PATH if (cur_path.is_empty() or cur_path == WATER_SURFACE_FAST_SHADER_PATH) else cur_path
			mat.set_meta("water_full_shader_path", full_path)
		if not _water_materials.has(mat):
			_water_materials.append(mat)
		_sync_single_material_shader_for_tier(mat, WATER_SURFACE_SHADER_PATH)


func register_river_material(mat: ShaderMaterial) -> void:
	if mat != null:
		if not mat.has_meta("water_full_shader_path"):
			var cur_path: String = mat.shader.resource_path if mat.shader != null else ""
			var full_path: String = RIVER_SURFACE_SHADER_PATH if (cur_path.is_empty() or cur_path == WATER_SURFACE_FAST_SHADER_PATH) else cur_path
			mat.set_meta("water_full_shader_path", full_path)
		if not _river_materials.has(mat):
			_river_materials.append(mat)
		_sync_single_material_shader_for_tier(mat, RIVER_SURFACE_SHADER_PATH)


func register_waterfall_material(
	mat: ShaderMaterial,
	mesh_node: Node3D = null,
	mist_node: Node3D = null
) -> void:
	if mat != null and not _waterfall_materials.has(mat):
		_waterfall_materials.append(mat)
	if mesh_node != null and is_instance_valid(mesh_node) and not _waterfall_mesh_nodes.has(mesh_node):
		_waterfall_mesh_nodes.append(mesh_node)
		# Travel time must follow the installed drop, including a scaled mill slice.
		if mat != null and mesh_node is MeshInstance3D:
			var fall_mesh := mesh_node as MeshInstance3D
			if fall_mesh.mesh != null:
				var basis_y := fall_mesh.global_basis.y if fall_mesh.is_inside_tree() else fall_mesh.basis.y
				var drop_m := fall_mesh.mesh.get_aabb().size.y * basis_y.length()
				if is_finite(drop_m) and drop_m > 0.0:
					mat.set_shader_parameter("drop_height_m", drop_m)
	if mist_node != null and is_instance_valid(mist_node) and not _waterfall_mist_nodes.has(mist_node):
		_waterfall_mist_nodes.append(mist_node)


func clear_registered_materials() -> void:
	_water_materials.clear()
	_river_materials.clear()
	_waterfall_materials.clear()
	_waterfall_mesh_nodes.clear()
	_waterfall_mist_nodes.clear()


# ------------------------------------------------------------------------------
# Primary Public Contract: `bind_water_domain(depth, velocity, shoreline, wakes)`
# ------------------------------------------------------------------------------

func bind_water_domain(
	depth_data: Variant,
	velocity_data: Variant,
	shoreline_data: Variant,
	wakes_data: Dictionary = {}
) -> Dictionary:
	var depth_dict: Dictionary = depth_data as Dictionary if depth_data is Dictionary else {}
	var vel_dict: Dictionary = velocity_data as Dictionary if velocity_data is Dictionary else {}
	var shore_dict: Dictionary = shoreline_data as Dictionary if shoreline_data is Dictionary else {}
	var wake_dict: Dictionary = wakes_data if wakes_data != null else {}

	# Register any materials supplied inline for one-shot binding convenience
	_register_inline_materials(shore_dict)
	_register_inline_materials(wake_dict)

	var refl_foam: Dictionary = shore_dict.get("reflection_foam", shore_dict.get("reflectionFoam", {})) as Dictionary
	_domain_id = str(shore_dict.get("domain_id", depth_dict.get("domain_id", _domain_id)))
	_water_datum_y_m = float(depth_dict.get("water_datum_y_m", refl_foam.get("waterDatumYM", refl_foam.get("water_datum_y_m", _water_datum_y_m))))
	_max_absorption_depth_m = maxf(float(refl_foam.get("maxAbsorptionDepthM", refl_foam.get("max_absorption_depth_m", depth_dict.get("max_absorption_depth_m", _max_absorption_depth_m)))), 1.0)
	_shore_foam_width_m = maxf(float(refl_foam.get("shoreFoamWidthM", refl_foam.get("shore_foam_width_m", shore_dict.get("shore_foam_width_m", _shore_foam_width_m)))), 0.35)
	_caustics_strength = clampf(float(refl_foam.get("causticsStrength", refl_foam.get("caustics_strength", _caustics_strength))), 0.0, 2.0)
	_wake_damping = clampf(float(wake_dict.get("wake_damping", refl_foam.get("wakeDamping", refl_foam.get("wake_damping", _wake_damping)))), 0.05, 0.999)

	# Cache v0.7 continuous shoreline / structure / protected-fluid metadata for `build_render_sections`
	_cache_v07_shoreline_metadata(shore_dict)

	# 1. Resolve bathymetry, velocity, shoreline SDF & foam grids
	var grid_res: Dictionary = _resolve_domain_grids(depth_data, velocity_data, shore_dict)
	if not bool(grid_res.get("ok", false)):
		return {
			"ok": false,
			"error": str(grid_res.get("error", "bathymetry_resolution_failed")),
			"domain_id": _domain_id,
			"bathymetry_stats": grid_res.get("stats", {}),
			"physics_mutation_count": _physics_mutation_count,
		}

	var allow_flat_debug: bool = bool(depth_dict.get("allow_flat_debug", shore_dict.get("allow_flat_debug", false)))
	var stats: Dictionary = _compute_bathymetry_stats()
	_bathymetry_stats = stats
	if not bool(stats.get("is_non_constant", false)) and not allow_flat_debug:
		return {
			"ok": false,
			"error": "constant_depth_rejected",
			"reason": "Harbor/river bathymetry MUST be non-constant (true seabed vs water datum, never a flat constant plane).",
			"domain_id": _domain_id,
			"bathymetry_stats": stats,
			"physics_mutation_count": _physics_mutation_count,
		}

	# 2. Pack RGBAF textures for GPU water & river shaders
	_rebuild_domain_textures()

	# 3. Configure reflection quality tier
	if wake_dict.has("quality_tier"):
		set_quality_tier(str(wake_dict["quality_tier"]))
	elif shore_dict.has("quality_tier"):
		set_quality_tier(str(shore_dict["quality_tier"]))

	# 4. Sync SeedLightingFrame if provided in shoreline_data or wakes_data
	if wake_dict.has("lighting_frame") and wake_dict["lighting_frame"] is Dictionary:
		sync_lighting_frame(wake_dict["lighting_frame"] as Dictionary)
	elif shore_dict.has("lighting_frame") and shore_dict["lighting_frame"] is Dictionary:
		sync_lighting_frame(shore_dict["lighting_frame"] as Dictionary)

	# 5. Update river channel slope gradient if supplied
	if vel_dict.has("channel_slope_gradient"):
		_channel_slope_gradient = _to_vec2(vel_dict["channel_slope_gradient"], Vector2.ZERO)

	# 6. Apply deterministic wakes & sluice-gate waterfall conservation state
	var wake_res: Dictionary = update_wakes(wake_dict)
	var sluice_input: Dictionary = {}
	if wake_dict.has("sluice_state") and wake_dict["sluice_state"] is Dictionary:
		sluice_input = wake_dict["sluice_state"] as Dictionary
	elif shore_dict.has("sluice_state") and shore_dict["sluice_state"] is Dictionary:
		sluice_input = shore_dict["sluice_state"] as Dictionary
	else:
		for k: String in ["sluice_open", "sluice_open_fraction", "open_fraction", "discharge_rate", "discharge_rate_m3s", "flow_rate", "contact_mist_gain", "splash_spray_gain"]:
			if wake_dict.has(k):
				sluice_input[k] = wake_dict[k]
			elif shore_dict.has(k):
				sluice_input[k] = shore_dict[k]

	var sluice_delta: float = float(wake_dict.get("delta_s", -1.0))
	var sluice_res: Dictionary = update_sluice_waterfall_state(sluice_input, sluice_delta)

	# 7. Push all bound domain uniforms to registered water, river & waterfall materials
	_push_all_material_uniforms()

	_bind_count += 1
	_last_binding_digest = _compute_binding_digest()

	return {
		"ok": true,
		"schema": SCHEMA_VERSION,
		"domain_id": _domain_id,
		"bounds_xz": _bounds_xz.duplicate(),
		"domain_origin_xz": Vector2(_bounds_xz[0], _bounds_xz[1]),
		"domain_size_xz": Vector2(_bounds_xz[2] - _bounds_xz[0], _bounds_xz[3] - _bounds_xz[1]),
		"grid_width": _grid_width,
		"grid_height": _grid_height,
		"cell_size_m": _cell_size_m,
		"water_datum_y_m": _water_datum_y_m,
		"bathymetry_stats": _bathymetry_stats.duplicate(true),
		"quality_tier": _quality_tier,
		"reflection_config": get_reflection_tier_config(_quality_tier),
		"sluice_state": sluice_res,
		"wake_state": wake_res,
		"textures": {
			"bathymetry_depth_tex": _bathymetry_depth_tex,
			"physical_height_tex": _physical_height_tex,
			"physical_velocity_tex": _physical_velocity_tex,
			"shoreline_foam_tex": _shoreline_foam_tex,
		},
		"bound_materials": {
			"water": _water_materials.size(),
			"river": _river_materials.size(),
			"waterfall": _waterfall_materials.size(),
		},
		"physics_mutation_count": _physics_mutation_count,
		"binding_digest": _last_binding_digest,
	}


# ------------------------------------------------------------------------------
# WP-070-R Continuous Shoreline Adaptive Render Sections (`build_render_sections`)
# ------------------------------------------------------------------------------

## Export the currently bound authoritative bathymetry, connectivity, shoreline SDF,
## wetness band, coastal structures, and protected physical fluid volumes as a
## unified dictionary consumable by `SeedShorelineMesh.build_render_sections(...)`.
func export_water_domain_dict() -> Dictionary:
	var out: Dictionary = {
		"domain_id": _domain_id,
		"bounds_xz": _bounds_xz.duplicate(),
		"width": _grid_width,
		"height": _grid_height,
		"cell_size_m": _cell_size_m,
		"water_datum_y_m": _water_datum_y_m,
		"min_water_depth_m": _min_water_depth_m,
		"shore_foam_width_m": _shore_foam_width_m,
		"wetness_band_width_m": _wetness_band_width_m,
		"wetness_rise_m": _wetness_rise_m,
		"near_shore_refinement_band_m": _near_shore_refinement_band_m,
		"far_sea_cell_size_m": _far_sea_cell_size_m,
		"seabed_y_m": _seabed_grid,
		"water_depth_m": _depth_grid,
		"signed_shore_distance_m": _shore_dist_grid,
		"wet_mask": _wet_mask_grid,
		"shore_foam_01": _shore_foam_grid,
		"pier_foam_01": _pier_foam_grid,
		"wetness_01": _wetness_grid,
		"velocity_x_mps": _vx_grid,
		"velocity_z_mps": _vz_grid,
		"seed_portals": _seed_portals_cache,
		"seawall_breakwaters": _seawall_breakwaters_cache,
		"quays": _quays_cache,
		"stone_piers": _stone_piers_cache,
		"protected_fluid_volumes": _protected_volumes_cache,
		"binding_digest": _last_binding_digest,
	}
	if _outer_sea_bounds_xz.size() >= 4:
		out["outer_sea_bounds_xz"] = _outer_sea_bounds_xz.duplicate()
	return out


## Canonical WP-070-R entry point: generates contour-clipped, near-shore high-density
## triangulated + far-adaptive water surface sections from ONE authoritative `domain`
## source (falling back to the currently bound domain when `domain` is empty).
## Zero dry-land water vertices, zero rectangular hard-cut seams, strictly read-only
## with respect to Rust fluid / waterwheel / bucket physics (`physics_mutation_count == 0`).
func build_render_sections(
	domain: Dictionary = {},
	view: Dictionary = {}
) -> Array[Dictionary]:
	if _shoreline_mesh == null:
		_shoreline_mesh = SeedShorelineMesh.new()

	var eff_domain: Dictionary = domain
	if eff_domain.is_empty():
		eff_domain = export_water_domain_dict()

	var eff_view: Dictionary = view.duplicate(true)
	if not eff_view.has("quality_tier"):
		eff_view["quality_tier"] = _quality_tier

	var sections: Array[Dictionary] = _shoreline_mesh.build_render_sections(eff_domain, eff_view)
	_last_render_sections_report = _shoreline_mesh.get_last_build_report()
	return sections


func get_last_render_sections_report() -> Dictionary:
	return _last_render_sections_report.duplicate(true)


## Attach generated contour-clipped water sections to `parent_node` and automatically
## enable `use_vertex_shoreline_data = true` on registered water & river materials.
func attach_water_sections(
	parent_node: Node3D,
	sections: Array[Dictionary],
	water_material: ShaderMaterial = null,
	canal_material: ShaderMaterial = null
) -> Array[MeshInstance3D]:
	if _shoreline_mesh == null:
		_shoreline_mesh = SeedShorelineMesh.new()
	var wmat: ShaderMaterial = water_material
	if wmat == null and not _water_materials.is_empty():
		wmat = _water_materials[0]
	var rmat: ShaderMaterial = canal_material
	if rmat == null and not _river_materials.is_empty():
		rmat = _river_materials[0]
	for mat: ShaderMaterial in _water_materials:
		if mat != null:
			mat.set_shader_parameter("use_vertex_shoreline_data", true)
	for rm: ShaderMaterial in _river_materials:
		if rm != null:
			rm.set_shader_parameter("use_vertex_shoreline_data", true)
	return _shoreline_mesh.attach_sections(parent_node, sections, wmat, rmat)


func detach_water_sections() -> void:
	if _shoreline_mesh != null:
		_shoreline_mesh.detach_sections()


# ------------------------------------------------------------------------------
# Sluice-Gate Physical Conservation & Waterfall Contact Mist
# ------------------------------------------------------------------------------

## Enforces strict sluice-gate physical conservation:
## When `sluice_open == false` OR `open_fraction <= 0.0` OR `discharge_rate <= 0.0001`,
## waterfall discharge and plunge-pool contact mist/spray emission drop cleanly to exact
## `0.0` (or snap immediately when `delta_s <= 0.0`), leaving zero fake always-on waterfall
## curtains and mutating zero authoritative Rust fluid physics state.
func update_sluice_waterfall_state(sluice_state: Dictionary, delta_s: float = -1.0) -> Dictionary:
	var has_open_flag: bool = sluice_state.has("sluice_open")
	var has_frac: bool = sluice_state.has("open_fraction") or sluice_state.has("sluice_open_fraction")
	var has_discharge: bool = sluice_state.has("discharge_rate") or sluice_state.has("discharge_rate_m3s") or sluice_state.has("flow_rate")

	var input_frac: float = float(sluice_state.get("open_fraction", sluice_state.get("sluice_open_fraction", 1.0 if _sluice_open else 0.0)))

	var raw_discharge: float = _target_discharge_rate
	if has_discharge:
		raw_discharge = float(sluice_state.get("discharge_rate", sluice_state.get("discharge_rate_m3s", sluice_state.get("flow_rate", 0.0))))
	elif has_frac:
		raw_discharge = clampf(input_frac, 0.0, 1.0)
	elif has_open_flag:
		raw_discharge = 1.0 if bool(sluice_state["sluice_open"]) else 0.0

	var gate_open: bool = _sluice_open
	if has_open_flag:
		gate_open = bool(sluice_state["sluice_open"])
	elif has_frac:
		gate_open = input_frac > SLUICE_DRY_EPSILON
	elif has_discharge:
		gate_open = raw_discharge > SLUICE_DRY_EPSILON

	var open_frac: float = clampf(
		input_frac if has_frac else (1.0 if gate_open else 0.0),
		0.0,
		1.0
	)
	if not gate_open or open_frac <= SLUICE_DRY_EPSILON:
		gate_open = false
		open_frac = 0.0
		raw_discharge = 0.0

	_sluice_open = gate_open
	_sluice_open_fraction = open_frac
	_target_discharge_rate = clampf(raw_discharge, 0.0, 2.0)
	if _target_discharge_rate <= SLUICE_DRY_EPSILON:
		_target_discharge_rate = 0.0

	var mist_gain: float = clampf(float(sluice_state.get("contact_mist_gain", 1.0)), 0.0, 2.0)
	var spray_gain: float = clampf(float(sluice_state.get("splash_spray_gain", 0.85)), 0.0, 2.0)

	if delta_s <= 0.0 or bool(sluice_state.get("immediate", false)):
		_waterfall_discharge_rate = _target_discharge_rate
	else:
		var blend: float = 1.0 - exp(-_sluice_decay_rate_hz * maxf(delta_s, 0.0))
		_waterfall_discharge_rate = lerpf(_waterfall_discharge_rate, _target_discharge_rate, blend)

	# Hard-zero conservation floor: never leave phantom residual waterfall glow or mist when closed
	if _waterfall_discharge_rate <= SLUICE_DRY_EPSILON:
		_waterfall_discharge_rate = 0.0
		_contact_mist_intensity = 0.0
		_splash_spray_intensity = 0.0
		_waterfall_active = false
	else:
		var norm_flow: float = clampf(_waterfall_discharge_rate, 0.0, 1.5)
		_contact_mist_intensity = clampf(sqrt(norm_flow) * mist_gain, 0.0, 2.0)
		_splash_spray_intensity = clampf(norm_flow * spray_gain, 0.0, 2.0)
		_waterfall_active = true

	_push_waterfall_uniforms_and_visibility()
	_last_binding_digest = _compute_binding_digest()

	return get_sluice_state()


func get_sluice_state() -> Dictionary:
	return {
		"sluice_open": _sluice_open,
		"open_fraction": _sluice_open_fraction,
		"sluice_open_fraction": _sluice_open_fraction,
		"target_discharge_rate": _target_discharge_rate,
		"discharge_rate": _waterfall_discharge_rate,
		"waterfall_emission": _waterfall_discharge_rate if _waterfall_active else 0.0,
		"contact_mist_intensity": _contact_mist_intensity,
		"mist_emission": _contact_mist_intensity if _waterfall_active else 0.0,
		"splash_spray_intensity": _splash_spray_intensity,
		"spray_emission": _splash_spray_intensity if _waterfall_active else 0.0,
		"waterfall_active": _waterfall_active,
	}


# ------------------------------------------------------------------------------
# Deterministic Wakes & Impulses
# ------------------------------------------------------------------------------

func update_wakes(wakes_data: Dictionary) -> Dictionary:
	if wakes_data.has("sim_time"):
		_sim_time_s = float(wakes_data["sim_time"])
	elif wakes_data.has("delta_s"):
		_sim_time_s += maxf(float(wakes_data["delta_s"]), 0.0)

	if wakes_data.has("vessel_wake"):
		_vessel_wake = _parse_wake_vec4(wakes_data["vessel_wake"])
	if wakes_data.has("secondary_wake"):
		_secondary_wake = _parse_wake_vec4(wakes_data["secondary_wake"])
	if wakes_data.has("waterwheel_wake"):
		_waterwheel_wake = _parse_vec4(wakes_data["waterwheel_wake"], _waterwheel_wake)
	if wakes_data.has("pier_ripple_source"):
		_pier_ripple_source = _parse_vec4(wakes_data["pier_ripple_source"], _pier_ripple_source)
	if wakes_data.has("splash_impulse"):
		_splash_impulse = _parse_vec4(wakes_data["splash_impulse"], _splash_impulse)
	if wakes_data.has("bucket_scoop_impulse"):
		_bucket_scoop_impulse = _parse_vec4(wakes_data["bucket_scoop_impulse"], _bucket_scoop_impulse)
	if wakes_data.has("spell_ripple"):
		_spell_ripple = _parse_vec4(wakes_data["spell_ripple"], _spell_ripple)

	# Deterministic wake array sorting (by id then descending speed) so output is 100% order-invariant
	if wakes_data.has("wakes") and wakes_data["wakes"] is Array:
		var raw_arr: Array = wakes_data["wakes"] as Array
		var normalized: Array[Dictionary] = []
		for i: int in range(raw_arr.size()):
			var entry: Variant = raw_arr[i]
			if not (entry is Dictionary):
				continue
			var d: Dictionary = entry as Dictionary
			var wid: String = str(d.get("id", "wake_%03d" % i))
			var kind: String = str(d.get("kind", "vessel")).strip_edges().to_lower()
			var pos: Vector2 = _to_vec2(d.get("position_xz", d.get("pos_xz", Vector2.ZERO)), Vector2.ZERO)
			var hdg: float = float(d.get("heading_rad", deg_to_rad(float(d.get("heading_deg", 0.0)))))
			var spd: float = maxf(float(d.get("speed_mps", d.get("amplitude", 0.0))), 0.0)
			var rad: float = maxf(float(d.get("radius_m", 4.0)), 0.5)
			normalized.append({
				"id": wid,
				"kind": kind,
				"position_xz": pos,
				"heading_rad": hdg,
				"speed_mps": spd,
				"radius_m": rad,
			})

		normalized.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
			var sa: float = float(a["speed_mps"])
			var sb: float = float(b["speed_mps"])
			if absf(sa - sb) > 1e-5:
				return sa > sb
			return str(a["id"]) < str(b["id"])
		)
		_active_wake_records = normalized

		var vessel_wakes: Array[Dictionary] = []
		var pier_wakes: Array[Dictionary] = []
		for rec: Dictionary in normalized:
			if str(rec["kind"]) == "pier" or str(rec["kind"]) == "eddy":
				pier_wakes.append(rec)
			else:
				vessel_wakes.append(rec)

		if not wakes_data.has("vessel_wake"):
			if vessel_wakes.size() >= 1:
				var p0: Vector2 = vessel_wakes[0]["position_xz"] as Vector2
				_vessel_wake = Vector4(p0.x, p0.y, float(vessel_wakes[0]["heading_rad"]), float(vessel_wakes[0]["speed_mps"]))
			else:
				_vessel_wake = Vector4.ZERO
		if not wakes_data.has("secondary_wake"):
			if vessel_wakes.size() >= 2:
				var p1: Vector2 = vessel_wakes[1]["position_xz"] as Vector2
				_secondary_wake = Vector4(p1.x, p1.y, float(vessel_wakes[1]["heading_rad"]), float(vessel_wakes[1]["speed_mps"]))
			else:
				_secondary_wake = Vector4.ZERO
		if not wakes_data.has("pier_ripple_source"):
			if pier_wakes.size() >= 1:
				var pp: Vector2 = pier_wakes[0]["position_xz"] as Vector2
				_pier_ripple_source = Vector4(pp.x, pp.y, float(pier_wakes[0]["speed_mps"]), float(pier_wakes[0]["radius_m"]))
			else:
				_pier_ripple_source = Vector4.ZERO

	# Optional exponential wake decay step when advancing dt without overwriting active speed
	if bool(wakes_data.get("apply_decay", false)) and float(wakes_data.get("delta_s", 0.0)) > 0.0:
		var decay_factor: float = pow(_wake_damping, maxf(float(wakes_data["delta_s"]), 0.0) * 6.0)
		_vessel_wake.w *= decay_factor
		_secondary_wake.w *= decay_factor
		_pier_ripple_source.z *= decay_factor
		if _vessel_wake.w < 0.01:
			_vessel_wake.w = 0.0
		if _secondary_wake.w < 0.01:
			_secondary_wake.w = 0.0
		if _pier_ripple_source.z < 0.005:
			_pier_ripple_source.z = 0.0

	_push_wake_uniforms()
	if is_instance_valid(_live_root):
		refresh_fluid_exchange_view(float(wakes_data.get("delta_s", 0.0)))
	_last_binding_digest = _compute_binding_digest()
	return get_wake_state()


func get_wake_state() -> Dictionary:
	return {
		"sim_time": _sim_time_s,
		"vessel_wake": _vessel_wake,
		"secondary_wake": _secondary_wake,
		"waterwheel_wake": _waterwheel_wake,
		"pier_ripple_source": _pier_ripple_source,
		"splash_impulse": _splash_impulse,
		"bucket_scoop_impulse": _bucket_scoop_impulse,
		"spell_ripple": _spell_ripple,
		"active_wake_count": _active_wake_records.size(),
		"wake_damping": _wake_damping,
	}


# ------------------------------------------------------------------------------
# Tiered Reflection Hooks (`Low / Medium / High / Ultra`)
# ------------------------------------------------------------------------------

func set_quality_tier(tier: String) -> Dictionary:
	var next_tier: String = normalize_quality_tier(tier)
	if next_tier != _quality_tier:
		_quality_tier = next_tier
		if is_instance_valid(_reflection_parent):
			_rebuild_reflection_rig_for_tier()
	var shaders_changed: bool = _sync_material_shaders_for_tier()
	if shaders_changed:
		if _bathymetry_depth_tex != null:
			_push_all_material_uniforms()
		else:
			_push_reflection_uniforms()
			_push_lighting_uniforms()
			_push_wake_uniforms()
	else:
		_push_reflection_uniforms()
	_last_binding_digest = _compute_binding_digest()
	return get_reflection_tier_config(_quality_tier)


func _sync_single_material_shader_for_tier(mat: ShaderMaterial, default_full_path: String) -> bool:
	if mat == null:
		return false
	var full_path: String = str(mat.get_meta("water_full_shader_path", default_full_path))
	if full_path.is_empty() or full_path == WATER_SURFACE_FAST_SHADER_PATH:
		full_path = default_full_path
	var want_fast: bool = bool(mat.get_meta("water_fast_sheet", false)) or uses_fast_water_shader_for_tier(_quality_tier)
	var target_path: String = WATER_SURFACE_FAST_SHADER_PATH if want_fast else full_path
	var cur_path: String = mat.shader.resource_path if mat.shader != null else ""
	if cur_path == target_path:
		return false
	var target_shader: Shader = ResourceLoader.load(target_path) as Shader
	if target_shader != null:
		mat.shader = target_shader
		return true
	return false


func _sync_material_shaders_for_tier() -> bool:
	var changed: bool = false
	for mat: ShaderMaterial in _water_materials:
		if _sync_single_material_shader_for_tier(mat, WATER_SURFACE_SHADER_PATH):
			changed = true
	for rmat: ShaderMaterial in _river_materials:
		if _sync_single_material_shader_for_tier(rmat, RIVER_SURFACE_SHADER_PATH):
			changed = true
	return changed


func get_quality_tier() -> String:
	return _quality_tier


func set_external_reflection_texture(tex: Texture2D) -> void:
	_external_reflection_tex = tex
	_push_reflection_uniforms()


## Binds the main World's environment directly to the planar camera.
func bind_reflection_environment(world_env: WorldEnvironment) -> void:
	_reflection_world_env = world_env
	if is_instance_valid(_planar_camera):
		_planar_camera.environment = world_env.environment if is_instance_valid(world_env) else null


## Optional live planar reflection SubViewport / ReflectionProbe rig mounted under `parent_node`.
## On `Ultra`, a half-rate mirrored Camera3D shares the main Environment and uses
## an empty Compositor, a restricted cull mask, and a capped render distance.
## On `Medium` and `High`, mounts only a lightweight UPDATE_ONCE ReflectionProbe + sky/city silhouette Fresnel.
## On `Low`, detaches all viewport/probe nodes and uses graded sky + city silhouette Fresnel.
func attach_reflection_rig(parent_node: Node3D, tier: String = "") -> Dictionary:
	if not tier.is_empty():
		_quality_tier = normalize_quality_tier(tier)
	if parent_node == null or not is_instance_valid(parent_node):
		return {"ok": false, "error": "invalid_reflection_parent"}

	_reflection_parent = parent_node
	_rebuild_reflection_rig_for_tier()
	var shaders_changed: bool = _sync_material_shaders_for_tier()
	if shaders_changed and _bathymetry_depth_tex != null:
		_push_all_material_uniforms()
	else:
		_push_reflection_uniforms()
		if shaders_changed:
			_push_lighting_uniforms()
			_push_wake_uniforms()
	return get_reflection_rig_status()


func sync_planar_reflection_camera(main_camera: Camera3D, water_plane_y: float = NAN) -> Dictionary:
	if _planar_camera == null or not is_instance_valid(_planar_camera):
		return {"ok": false, "active": false, "reason": "planar_camera_inactive"}
	if main_camera == null or not is_instance_valid(main_camera):
		return {"ok": false, "active": false, "reason": "invalid_main_camera"}

	var environment: Environment = main_camera.environment
	if is_instance_valid(_reflection_world_env):
		environment = _reflection_world_env.environment
	elif environment == null and main_camera.is_inside_tree():
		environment = main_camera.get_world_3d().environment
	if _planar_camera.environment != environment:
		_planar_camera.environment = environment

	var plane_y: float = _water_datum_y_m if is_nan(water_plane_y) else water_plane_y
	var src_xf: Transform3D = main_camera.global_transform
	var src_pos: Vector3 = src_xf.origin
	var mirrored_pos := Vector3(src_pos.x, 2.0 * plane_y - src_pos.y, src_pos.z)

	var fwd: Vector3 = -src_xf.basis.z
	var up: Vector3 = src_xf.basis.y
	var mirrored_fwd := Vector3(fwd.x, -fwd.y, fwd.z).normalized()
	var mirrored_up := Vector3(up.x, -up.y, up.z).normalized()
	var mirrored_right: Vector3 = mirrored_fwd.cross(mirrored_up)
	if mirrored_right.length_squared() <= 1e-6:
		mirrored_right = Vector3.RIGHT
	else:
		mirrored_right = mirrored_right.normalized()
	# Re-orthogonalize right-handed camera basis so Godot rendering stays properly oriented
	var ortho_up: Vector3 = mirrored_right.cross(mirrored_fwd).normalized()
	var mirrored_basis := Basis(mirrored_right, ortho_up, -mirrored_fwd)

	_planar_camera.global_transform = Transform3D(mirrored_basis, mirrored_pos)
	_planar_camera.fov = main_camera.fov
	_planar_camera.near = main_camera.near
	_planar_camera.far = minf(main_camera.far, PLANAR_REFLECTION_MAX_FAR_M)

	# Proximity, view-direction, and half-rate throttling for Ultra planar SubViewport
	var clamped_x: float = clampf(src_pos.x, _bounds_xz[0], _bounds_xz[2])
	var clamped_z: float = clampf(src_pos.z, _bounds_xz[1], _bounds_xz[3])
	var nearest_water_pt := Vector3(clamped_x, plane_y, clamped_z)
	var dist_to_water: float = src_pos.distance_to(nearest_water_pt)
	var inside_water_xz: bool = (
		src_pos.x >= _bounds_xz[0] and src_pos.x <= _bounds_xz[2]
		and src_pos.z >= _bounds_xz[1] and src_pos.z <= _bounds_xz[3]
	)
	var looking_toward_water: bool = false
	if inside_water_xz:
		looking_toward_water = (fwd.y <= 0.35)
	else:
		var to_nearest: Vector3 = nearest_water_pt - src_pos
		var dir_nearest: Vector3 = to_nearest.normalized() if to_nearest.length_squared() > 1e-6 else Vector3(0.0, -1.0, 0.0)
		var harbor_center := Vector3(
			0.5 * (_bounds_xz[0] + _bounds_xz[2]),
			plane_y,
			0.5 * (_bounds_xz[1] + _bounds_xz[3])
		)
		var to_center: Vector3 = harbor_center - src_pos
		var dir_center: Vector3 = to_center.normalized() if to_center.length_squared() > 1e-6 else dir_nearest
		looking_toward_water = (fwd.y <= 0.35) and (fwd.dot(dir_nearest) > -0.15 or fwd.dot(dir_center) > 0.15)

	var within_range_and_view: bool = (dist_to_water <= PLANAR_REFLECTION_MAX_CAM_DIST_M) and looking_toward_water
	_planar_sync_frame += 1
	var update_stride: int = _get_planar_reflection_stride()
	var viewport_updated: bool = false
	if _planar_viewport != null and is_instance_valid(_planar_viewport):
		if DisplayServer.get_name() == "headless":
			_planar_viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
		elif within_range_and_view:
			var wake_from_idle: bool = not _planar_last_was_active
			if wake_from_idle or (_planar_sync_frame % update_stride) == 0:
				_planar_viewport.render_target_update_mode = SubViewport.UPDATE_ONCE
				_planar_viewport_updates += 1
				viewport_updated = true
			else:
				_planar_viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
		else:
			_planar_viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
	_planar_last_was_active = within_range_and_view

	return {
		"ok": true,
		"active": true,
		"water_plane_y": plane_y,
		"mirrored_position": mirrored_pos,
		"mirrored_forward": mirrored_fwd,
		"far_capped_m": _planar_camera.far,
		"dist_to_water_m": dist_to_water,
		"looking_toward_water": looking_toward_water,
		"within_range_and_view": within_range_and_view,
		"viewport_updated": viewport_updated,
		"planar_viewport_updates": _planar_viewport_updates,
	}


func detach_reflection_rig() -> void:
	if _planar_camera != null and is_instance_valid(_planar_camera):
		_planar_camera.environment = null
		_planar_camera.compositor = null
	if _reflection_rig_root != null and is_instance_valid(_reflection_rig_root):
		if _reflection_rig_root.get_parent() != null:
			_reflection_rig_root.get_parent().remove_child(_reflection_rig_root)
		_reflection_rig_root.free()
	_reflection_rig_root = null
	_planar_viewport = null
	_planar_camera = null
	_planar_compositor = null
	_planar_sync_frame = 0
	_planar_last_was_active = false
	_reflection_probe = null
	_reflection_parent = null
	_push_reflection_uniforms()


func get_reflection_rig_status() -> Dictionary:
	var cfg: Dictionary = get_reflection_tier_config(_quality_tier)
	var has_vp: bool = _planar_viewport != null and is_instance_valid(_planar_viewport)
	var has_cam: bool = _planar_camera != null and is_instance_valid(_planar_camera)
	var has_probe: bool = _reflection_probe != null and is_instance_valid(_reflection_probe)
	var active_tex: Texture2D = _get_active_reflection_texture()
	var has_empty_comp: bool = (
		has_cam
		and _planar_camera.compositor != null
		and _planar_camera.compositor.compositor_effects.is_empty()
	)
	return {
		"ok": true,
		"quality_tier": _quality_tier,
		"uses_fast_water_shader": uses_fast_water_shader_for_tier(_quality_tier),
		"reflection_mode": str(cfg["reflection_mode"]),
		"planar_reflection_enabled": bool(cfg["planar_reflection_enabled"]),
		"planar_resolution": int(cfg["planar_resolution"]),
		"planar_viewport_size": _planar_viewport.size.x if has_vp else 0,
		"planar_update_stride": _get_planar_reflection_stride(),
		"ssr_enabled": bool(cfg["ssr_enabled"]),
		"has_planar_viewport": has_vp,
		"has_planar_camera": has_cam,
		"has_reflection_probe": has_probe,
		"has_reflection_texture": active_tex != null,
		"has_isolated_environment": false,
		"uses_shared_environment": has_cam and _planar_camera.environment != null,
		"has_empty_compositor": has_empty_comp,
		"planar_far_m": _planar_camera.far if has_cam else 0.0,
		"planar_cull_mask": _planar_camera.cull_mask if has_cam else 0,
		"planar_positional_shadow_atlas_size": _planar_viewport.positional_shadow_atlas_size if has_vp else 0,
		"planar_update_mode": int(_planar_viewport.render_target_update_mode) if has_vp else int(SubViewport.UPDATE_DISABLED),
		"planar_viewport_updates": _planar_viewport_updates,
	}


# ------------------------------------------------------------------------------
# Unified `SeedLightingFrame` Synchronization
# ------------------------------------------------------------------------------

## Synchronizes water, river, and waterfall shaders with `SeedLightingFrame` linear HDR
## sun direction, sky gradient, exposure, and night-safe Fresnel / glint caps.
func sync_lighting_frame(frame: Dictionary) -> Dictionary:
	if frame.is_empty():
		return {"ok": false, "reason": "empty_lighting_frame"}

	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var sky_d: Dictionary = frame.get("sky", {}) as Dictionary
	var tm_d: Dictionary = frame.get("tonemap", {}) as Dictionary
	var metrics_d: Dictionary = frame.get("metrics", {}) as Dictionary
	var intent_d: Dictionary = frame.get("intent", {}) as Dictionary
	var fog_d: Dictionary = frame.get("fog", {}) as Dictionary
	var native_atmosphere: bool = str(frame.get("atmosphere_backend", "")) == "native"

	var sun_dir: Vector3 = _to_vec3(sun_d.get("direction", _lighting_sync["sun_direction"]), Vector3(0.35, 0.80, 0.48)).normalized()
	var sun_col: Color = sun_d.get("color", _lighting_sync["sun_color"]) as Color
	var sun_en: float = maxf(float(sun_d.get("energy", _lighting_sync["sun_energy"])), 0.0)
	var amb_col: Color = amb_d.get("color", _lighting_sync["ambient_color"]) as Color
	var amb_en: float = maxf(float(amb_d.get("energy", _lighting_sync["ambient_energy"])), 0.0)
	var sky_top: Color = sky_d.get("top_color", _lighting_sync["sky_top_color"]) as Color
	var sky_hor: Color = sky_d.get("horizon_color", _lighting_sync["sky_horizon_color"]) as Color
	var exposure: float = clampf(float(tm_d.get("exposure", _lighting_sync["tonemap_exposure"])), 0.2, 3.0)
	var day_fac: float = clampf(float(metrics_d.get("daylight_factor", _lighting_sync["daylight_factor"])), 0.0, 1.0)
	var is_night: bool = bool(metrics_d.get("is_night", day_fac < 0.08))
	var wind_v3: Vector3 = _to_vec3(intent_d.get("wind_vec", Vector3(3.2, 0.0, -1.2)), Vector3(3.2, 0.0, -1.2))
	var wind_xz := Vector2(wind_v3.x, wind_v3.z)
	var wind_spd: float = clampf(wind_xz.length(), 0.2, 30.0)
	var wind_dir: Vector2 = wind_xz.normalized() if wind_xz.length_squared() > 1e-6 else Vector2(1.0, 0.0)

	# Derive unified weather overcast & rain ripple modulation across all 6 time/weather states
	var weather_id: String = str(intent_d.get("weather_id", frame.get("weather_id", ""))).strip_edges().to_lower()
	var preset_id_norm: String = str(frame.get("preset_id", "sundown_golden")).strip_edges().to_lower()
	var cloud_cover: float = clampf(float(intent_d.get("cloud_cover", (frame.get("clouds", {}) as Dictionary).get("cloud_cover", 0.25))), 0.0, 1.0)
	var rain_01: float = clampf(float(intent_d.get("rain_intensity", 0.0)), 0.0, 1.0)
	if weather_id == "rain" or preset_id_norm == "rain" or preset_id_norm == "overcast_rain":
		rain_01 = maxf(rain_01, 0.72)
	elif weather_id == "storm":
		rain_01 = maxf(rain_01, 0.92)
	var overcast_01: float = clampf((cloud_cover - 0.38) / 0.52, 0.0, 1.0)
	if weather_id == "overcast" or preset_id_norm == "overcast":
		overcast_01 = maxf(overcast_01, 0.76)
	elif weather_id == "rain" or weather_id == "storm" or preset_id_norm == "rain" or preset_id_norm == "overcast_rain":
		overcast_01 = maxf(overcast_01, 0.86)
	if is_night:
		overcast_01 = clampf(overcast_01 * 0.65, 0.0, 1.0)

	# Derive city silhouette reflection tone from warm limestone + golden-hour sun & cool sky ambient
	var warm_stone := Color(0.27, 0.22, 0.19, 1.0)
	var sil_col: Color = warm_stone.lerp(sun_col * 0.34 + amb_col * 0.18, 0.45)
	if is_night:
		sil_col = Color(0.03, 0.04, 0.07, 1.0)

	_lighting_sync = {
		"synced": true,
		"preset_id": str(frame.get("preset_id", "sundown_golden")),
		"sun_direction": sun_dir,
		"sun_color": sun_col,
		"sun_energy": sun_en,
		"ambient_color": amb_col,
		"ambient_energy": amb_en,
		"sky_top_color": sky_top,
		"sky_horizon_color": sky_hor,
		"sky_night_color": Color(0.035, 0.055, 0.105, 1.0),
		"city_silhouette_color": sil_col,
		"tonemap_exposure": exposure,
		"daylight_factor": day_fac,
		"is_night": is_night,
		"wind_dir_xz": wind_dir,
		"wind_speed_mps": wind_spd,
		"weather_overcast_01": overcast_01,
		"rain_ripple_intensity": rain_01,
		"caustic_max_distance_m": WaterLighting.CAUSTIC_DETAIL_MAX_M,
		"native_atmosphere": native_atmosphere,
		"aerial_fog_enabled": not native_atmosphere and bool(frame.get("unified_aerial_active", false)),
		"aerial_near_start_m": clampf(float(fog_d.get("volumetric_fog_length_m", 192.0)), 96.0, 320.0),
	}

	if frame.has("quality_tier"):
		var next_tier: String = normalize_quality_tier(str(frame["quality_tier"]))
		if next_tier != _quality_tier:
			_quality_tier = next_tier
			if is_instance_valid(_reflection_parent):
				_rebuild_reflection_rig_for_tier()

	var shaders_changed: bool = _sync_material_shaders_for_tier()
	if shaders_changed and _bathymetry_depth_tex != null:
		_push_all_material_uniforms()
	else:
		_push_lighting_uniforms()
		_push_reflection_uniforms()
		if shaders_changed:
			_push_wake_uniforms()
	_last_global_lighting_sync = _lighting_sync.duplicate(true)
	sync_mounted_water_materials_lighting(_lighting_sync)
	_last_binding_digest = _compute_binding_digest()

	return {
		"ok": true,
		"preset_id": str(_lighting_sync["preset_id"]),
		"sun_direction": sun_dir,
		"daylight_factor": day_fac,
		"is_night": is_night,
		"weather_overcast_01": overcast_01,
		"rain_ripple_intensity": rain_01,
		"tonemap_exposure": exposure,
		"quality_tier": _quality_tier,
	}


# ------------------------------------------------------------------------------
# Authoritative CPU Sampling & Diagnostics (Zero Physics Mutation)
# ------------------------------------------------------------------------------

## Bilinearly sample bound bathymetry, velocity, shoreline distance & foam at world `(x_m, z_m)`.
func sample_domain_at_world(x_m: float, z_m: float) -> Dictionary:
	if _grid_width <= 0 or _grid_height <= 0 or _depth_grid.is_empty():
		return {"ok": false, "in_bounds": false}

	var min_x: float = _bounds_xz[0]
	var min_z: float = _bounds_xz[1]
	var max_x: float = _bounds_xz[2]
	var max_z: float = _bounds_xz[3]
	var in_bounds: bool = (x_m >= min_x and x_m <= max_x and z_m >= min_z and z_m <= max_z)

	var fx: float = clampf((x_m - min_x) / maxf(_cell_size_m, 0.001) - 0.5, 0.0, float(_grid_width - 1))
	var fz: float = clampf((z_m - min_z) / maxf(_cell_size_m, 0.001) - 0.5, 0.0, float(_grid_height - 1))

	var x0: int = int(floor(fx))
	var z0: int = int(floor(fz))
	var x1: int = mini(x0 + 1, _grid_width - 1)
	var z1: int = mini(z0 + 1, _grid_height - 1)
	var tx: float = fx - float(x0)
	var tz: float = fz - float(z0)

	var i00: int = z0 * _grid_width + x0
	var i10: int = z0 * _grid_width + x1
	var i01: int = z1 * _grid_width + x0
	var i11: int = z1 * _grid_width + x1

	var depth_m: float = _bilerp(_depth_grid, i00, i10, i01, i11, tx, tz)
	var seabed_y: float = _bilerp(_seabed_grid, i00, i10, i01, i11, tx, tz)
	var vx: float = _bilerp(_vx_grid, i00, i10, i01, i11, tx, tz)
	var vz: float = _bilerp(_vz_grid, i00, i10, i01, i11, tx, tz)
	var shore_dist: float = _bilerp(_shore_dist_grid, i00, i10, i01, i11, tx, tz)
	var wet_mask: float = _bilerp(_wet_mask_grid, i00, i10, i01, i11, tx, tz)
	var shore_foam: float = _bilerp(_shore_foam_grid, i00, i10, i01, i11, tx, tz)
	var pier_foam: float = _bilerp(_pier_foam_grid, i00, i10, i01, i11, tx, tz)
	var inflow_foam: float = _bilerp(_inflow_foam_grid, i00, i10, i01, i11, tx, tz)
	var shadow_ao: float = _bilerp(_shadow_ao_grid, i00, i10, i01, i11, tx, tz)

	# Combine authored shoreline foam mask with continuous SDF proximity (matching GPU shader)
	var sdf_foam: float = 0.0
	if wet_mask > 0.05 and shore_dist >= 0.0:
		sdf_foam = 1.0 - _smoothstep(0.0, maxf(_shore_foam_width_m, 0.25), shore_dist)
	var combined_shore_foam: float = clampf(maxf(shore_foam, sdf_foam), 0.0, 1.0)

	return {
		"ok": true,
		"in_bounds": in_bounds,
		"water_depth_m": maxf(depth_m, 0.0),
		"seabed_y_m": seabed_y,
		"water_surface_y_m": _water_datum_y_m,
		"velocity_xz_mps": Vector2(vx, vz),
		"flow_speed_mps": Vector2(vx, vz).length(),
		"shore_distance_m": shore_dist,
		"wet_mask": clampf(wet_mask, 0.0, 1.0),
		"shore_foam_01": combined_shore_foam,
		"pier_foam_01": clampf(pier_foam, 0.0, 1.0),
		"inflow_foam_01": clampf(inflow_foam, 0.0, 1.0),
		"shadow_ao_01": clampf(shadow_ao, 0.0, 1.0),
	}


func get_diagnostics() -> Dictionary:
	return {
		"schema": SCHEMA_VERSION,
		"domain_id": _domain_id,
		"bind_count": _bind_count,
		"bounds_xz": _bounds_xz.duplicate(),
		"grid_width": _grid_width,
		"grid_height": _grid_height,
		"cell_size_m": _cell_size_m,
		"water_datum_y_m": _water_datum_y_m,
		"bathymetry_stats": _bathymetry_stats.duplicate(true),
		"quality_tier": _quality_tier,
		"reflection_rig": get_reflection_rig_status(),
		"sluice_state": get_sluice_state(),
		"wake_state": get_wake_state(),
		"lighting_sync": {
			"synced": bool(_lighting_sync.get("synced", false)),
			"preset_id": str(_lighting_sync.get("preset_id", "")),
			"sun_direction": _lighting_sync.get("sun_direction", Vector3.UP),
			"daylight_factor": float(_lighting_sync.get("daylight_factor", 1.0)),
			"is_night": bool(_lighting_sync.get("is_night", false)),
			"tonemap_exposure": float(_lighting_sync.get("tonemap_exposure", 1.05)),
		},
		"bound_materials": {
			"water": _water_materials.size(),
			"river": _river_materials.size(),
			"waterfall": _waterfall_materials.size(),
		},
		"textures_ready": (
			_bathymetry_depth_tex != null
			and _physical_height_tex != null
			and _physical_velocity_tex != null
			and _shoreline_foam_tex != null
		),
		"wilderness_water": get_wilderness_pool_stats(),
		"physics_mutation_count": _physics_mutation_count,
		"binding_digest": _last_binding_digest,
	}


## Deterministic JSON-safe snapshot metadata for `SeedSceneSnapshotExporter` / headless visual proof.
func export_snapshot_metadata() -> Dictionary:
	var sun_d: Vector3 = _lighting_sync.get("sun_direction", Vector3(0.35, 0.80, 0.48)) as Vector3
	return {
		"schema": SCHEMA_VERSION,
		"domain_id": _domain_id,
		"bounds_xz": _bounds_xz.duplicate(),
		"grid_size": [_grid_width, _grid_height],
		"cell_size_m": _cell_size_m,
		"water_datum_y_m": _water_datum_y_m,
		"max_absorption_depth_m": _max_absorption_depth_m,
		"shore_foam_width_m": _shore_foam_width_m,
		"bathymetry_stats": _bathymetry_stats.duplicate(true),
		"quality_tier": _quality_tier,
		"reflection_mode": str(get_reflection_tier_config(_quality_tier)["reflection_mode"]),
		"sluice_open": _sluice_open,
		"waterfall_discharge_rate": _waterfall_discharge_rate,
		"waterfall_contact_mist_intensity": _contact_mist_intensity,
		"waterfall_active": _waterfall_active,
		"sun_direction": [snappedf(sun_d.x, 0.0001), snappedf(sun_d.y, 0.0001), snappedf(sun_d.z, 0.0001)],
		"daylight_factor": snappedf(float(_lighting_sync.get("daylight_factor", 1.0)), 0.0001),
		"wilderness_water": get_wilderness_pool_stats(),
		"physics_mutation_count": _physics_mutation_count,
		"binding_digest": _last_binding_digest,
	}


func get_textures() -> Dictionary:
	return {
		"bathymetry_depth_tex": _bathymetry_depth_tex,
		"physical_height_tex": _physical_height_tex,
		"physical_velocity_tex": _physical_velocity_tex,
		"shoreline_foam_tex": _shoreline_foam_tex,
		"reflection_tex": _get_active_reflection_texture(),
	}


func get_physics_mutation_count() -> int:
	return _physics_mutation_count


## Clean synchronous teardown freeing any attached reflection SubViewport/Camera/Probe
## and clearing GPU texture/material references (0 orphan nodes, 0 RID leaks).
func shutdown() -> void:
	clear_wilderness_water_domains()
	detach_fluid_exchange_view()
	_reflection_world_env = null
	detach_water_sections()
	_shoreline_mesh = null
	detach_reflection_rig()
	for mat: ShaderMaterial in _water_materials:
		if mat != null:
			mat.set_shader_parameter("reflection_tex", null)
			mat.set_shader_parameter("has_planar_reflection_tex", false)
	for rmat: ShaderMaterial in _river_materials:
		if rmat != null:
			rmat.set_shader_parameter("reflection_tex", null)
			rmat.set_shader_parameter("has_planar_reflection_tex", false)
	clear_registered_materials()
	_wilderness_material_pool.clear()
	_wilderness_shader_cache.clear()
	_wilderness_pool_hits = 0
	_wilderness_pool_misses = 0
	_wilderness_shader_loads = 0
	_external_reflection_tex = null
	_bathymetry_depth_tex = null
	_physical_height_tex = null
	_physical_velocity_tex = null
	_shoreline_foam_tex = null
	_depth_grid.clear()
	_seabed_grid.clear()
	_vx_grid.clear()
	_vz_grid.clear()
	_shore_dist_grid.clear()
	_wet_mask_grid.clear()
	_shore_foam_grid.clear()
	_pier_foam_grid.clear()
	_inflow_foam_grid.clear()
	_shadow_ao_grid.clear()
	_wetness_grid.clear()
	_active_wake_records.clear()
	_outer_sea_bounds_xz.clear()
	_seed_portals_cache.clear()
	_seawall_breakwaters_cache.clear()
	_quays_cache.clear()
	_stone_piers_cache.clear()
	_protected_volumes_cache.clear()
	_last_render_sections_report.clear()


# ------------------------------------------------------------------------------
# Internal Domain Grid Synthesis & Parsing
# ------------------------------------------------------------------------------

func _resolve_domain_grids(depth_data: Variant, velocity_data: Variant, shore_dict: Dictionary) -> Dictionary:
	# Case A: Image / ImageTexture inputs
	if depth_data is Image or depth_data is Texture2D:
		return _resolve_from_image_inputs(depth_data, velocity_data, shore_dict)

	var depth_dict: Dictionary = depth_data as Dictionary if depth_data is Dictionary else {}
	var vel_dict: Dictionary = velocity_data as Dictionary if velocity_data is Dictionary else {}

	# Case B: Explicit 2D arrays (from Rust `HarborBathymetryGrid` / custom caller arrays)
	var has_explicit_arrays: bool = (
		depth_dict.has("water_depth_m")
		or depth_dict.has("seabed_y_m")
		or depth_dict.has("depths")
		or depth_data is PackedFloat32Array
		or depth_data is Array
	)
	if has_explicit_arrays:
		return _resolve_from_explicit_arrays(depth_data, vel_dict, shore_dict)

	# Case C: Authored WaterfrontDomainSpec + ShorelineSpec (synthesizes exact Rust WP-060-M grid)
	return _synthesize_harbor_bathymetry_grid(depth_dict, vel_dict, shore_dict)


func _resolve_from_image_inputs(depth_data: Variant, velocity_data: Variant, shore_dict: Dictionary) -> Dictionary:
	var d_img: Image = depth_data as Image if depth_data is Image else (depth_data as Texture2D).get_image()
	if d_img == null or d_img.get_width() <= 0 or d_img.get_height() <= 0:
		return {"ok": false, "error": "invalid_depth_image"}

	var w: int = d_img.get_width()
	var h: int = d_img.get_height()
	var bounds: Array[float] = _extract_bounds_xz({}, shore_dict)
	_bounds_xz = bounds
	_grid_width = w
	_grid_height = h
	_cell_size_m = maxf((bounds[2] - bounds[0]) / float(w), 0.1)

	var v_img: Image = null
	if velocity_data is Image:
		v_img = velocity_data as Image
	elif velocity_data is Texture2D:
		v_img = (velocity_data as Texture2D).get_image()

	var total: int = w * h
	_allocate_grids(total)
	for iz: int in range(h):
		for ix: int in range(w):
			var idx: int = iz * w + ix
			var px: Color = d_img.get_pixel(ix, iz)
			var depth_m: float = maxf(px.r, 0.0)
			_depth_grid[idx] = depth_m
			_seabed_grid[idx] = px.g if absf(px.g) > 1e-6 else (_water_datum_y_m - depth_m)
			_shore_dist_grid[idx] = px.b
			_wet_mask_grid[idx] = clampf(px.a, 0.0, 1.0) if px.a > 0.0 else (1.0 if depth_m > 0.0 else 0.0)
			if v_img != null and ix < v_img.get_width() and iz < v_img.get_height():
				var vpx: Color = v_img.get_pixel(ix, iz)
				_vx_grid[idx] = vpx.r
				_vz_grid[idx] = vpx.g
			var edge_f: float = 1.0 - _smoothstep(0.0, _shore_foam_width_m * 1.6, maxf(_shore_dist_grid[idx], 0.0))
			_shore_foam_grid[idx] = clampf(edge_f, 0.0, 1.0) if _wet_mask_grid[idx] > 0.1 else 0.0
	return {"ok": true}


func _resolve_from_explicit_arrays(depth_data: Variant, vel_dict: Dictionary, shore_dict: Dictionary) -> Dictionary:
	var depth_dict: Dictionary = depth_data as Dictionary if depth_data is Dictionary else {}
	var raw_depth: PackedFloat32Array = PackedFloat32Array()
	var raw_seabed: PackedFloat32Array = PackedFloat32Array()

	if depth_data is PackedFloat32Array:
		raw_depth = depth_data as PackedFloat32Array
	elif depth_data is Array:
		raw_depth = _to_float32_array(depth_data)
	else:
		if depth_dict.has("water_depth_m"):
			raw_depth = _to_float32_array(depth_dict["water_depth_m"])
		elif depth_dict.has("depths"):
			raw_depth = _to_float32_array(depth_dict["depths"])
		if depth_dict.has("seabed_y_m"):
			raw_seabed = _to_float32_array(depth_dict["seabed_y_m"])

	var total_in: int = maxi(raw_depth.size(), raw_seabed.size())
	if total_in < 4:
		return {"ok": false, "error": "insufficient_bathymetry_samples"}

	var w: int = int(depth_dict.get("width", shore_dict.get("width", 0)))
	var h: int = int(depth_dict.get("height", shore_dict.get("height", 0)))
	if w <= 0 or h <= 0 or w * h != total_in:
		var sq: int = int(round(sqrt(float(total_in))))
		if sq * sq == total_in:
			w = sq
			h = sq
		else:
			return {"ok": false, "error": "bathymetry_dimension_mismatch"}

	var bounds: Array[float] = _extract_bounds_xz(depth_dict, shore_dict)
	_bounds_xz = bounds
	_grid_width = w
	_grid_height = h
	_cell_size_m = float(depth_dict.get("cell_size_m", (bounds[2] - bounds[0]) / float(w)))

	var raw_vx: PackedFloat32Array = _to_float32_array(vel_dict.get("velocity_x_mps", vel_dict.get("vx", [])))
	var raw_vz: PackedFloat32Array = _to_float32_array(vel_dict.get("velocity_z_mps", vel_dict.get("vz", [])))
	var raw_sdist: PackedFloat32Array = _to_float32_array(shore_dict.get("shore_distance_m", depth_dict.get("shore_distance_m", [])))
	var raw_sfoam: PackedFloat32Array = _to_float32_array(shore_dict.get("foam_01", depth_dict.get("foam_01", [])))
	var raw_pfoam: PackedFloat32Array = _to_float32_array(shore_dict.get("pier_foam_01", []))
	var raw_ifoam: PackedFloat32Array = _to_float32_array(shore_dict.get("inflow_foam_01", []))
	var raw_ao: PackedFloat32Array = _to_float32_array(shore_dict.get("shadow_occlusion_01", []))
	var raw_wet: PackedFloat32Array = _to_float32_array(shore_dict.get("wet_mask", depth_dict.get("wet_mask", [])))

	_allocate_grids(total_in)
	for idx: int in range(total_in):
		var d_val: float = 0.0
		var b_val: float = 0.0
		if raw_depth.size() == total_in and raw_seabed.size() == total_in:
			d_val = maxf(raw_depth[idx], 0.0)
			b_val = raw_seabed[idx]
		elif raw_seabed.size() == total_in:
			b_val = raw_seabed[idx]
			d_val = maxf(_water_datum_y_m - b_val, 0.0)
		else:
			d_val = maxf(raw_depth[idx], 0.0)
			b_val = _water_datum_y_m - d_val

		var wet: float = raw_wet[idx] if raw_wet.size() == total_in else (1.0 if d_val > 1e-4 else 0.0)
		if wet <= 0.01:
			d_val = 0.0

		var sdist: float = raw_sdist[idx] if raw_sdist.size() == total_in else (d_val * 2.5 if wet > 0.1 else -1.0)
		var vx: float = raw_vx[idx] if raw_vx.size() == total_in else 0.0
		var vz: float = raw_vz[idx] if raw_vz.size() == total_in else 0.0

		var sf: float = 0.0
		if raw_sfoam.size() == total_in:
			sf = clampf(raw_sfoam[idx], 0.0, 1.0)
		elif wet > 0.1:
			var edge_f: float = pow(clampf(1.0 - maxf(sdist, 0.0) / (_shore_foam_width_m * 2.2), 0.0, 1.0), 1.6)
			var shallow_f: float = (1.0 - clampf(d_val / 1.1, 0.0, 1.0)) * 0.55
			sf = clampf(edge_f + shallow_f, 0.0, 1.0)

		_depth_grid[idx] = d_val
		_seabed_grid[idx] = b_val
		_vx_grid[idx] = vx
		_vz_grid[idx] = vz
		_shore_dist_grid[idx] = sdist
		_wet_mask_grid[idx] = clampf(wet, 0.0, 1.0)
		_shore_foam_grid[idx] = sf
		_pier_foam_grid[idx] = clampf(raw_pfoam[idx], 0.0, 1.0) if raw_pfoam.size() == total_in else 0.0
		_inflow_foam_grid[idx] = clampf(raw_ifoam[idx], 0.0, 1.0) if raw_ifoam.size() == total_in else clampf((Vector2(vx, vz).length() - 0.55) * 0.65, 0.0, 1.0)
		_shadow_ao_grid[idx] = clampf(raw_ao[idx], 0.0, 1.0) if raw_ao.size() == total_in else 0.0

	return {"ok": true}


## Synthesizes the authoritative non-constant 2D Capital harbor bathymetry, velocity,
## shoreline signed distance, pier contact foam & overhang occlusion grid matching
## `rust/seed_core/src/relief/waterfront.rs::build_bathymetry_grid`.
func _synthesize_harbor_bathymetry_grid(
	depth_dict: Dictionary,
	vel_dict: Dictionary,
	shore_dict: Dictionary
) -> Dictionary:
	var bounds: Array[float] = _extract_bounds_xz(depth_dict, shore_dict)
	var cs: float = clampf(float(depth_dict.get("cell_size_m", shore_dict.get("bathymetry_cell_size_m", 8.0))), 1.0, 32.0)
	var w: int = maxi(int(ceil((bounds[2] - bounds[0]) / cs)), 4)
	var h: int = maxi(int(ceil((bounds[3] - bounds[1]) / cs)), 4)

	_bounds_xz = bounds
	_cell_size_m = cs
	_grid_width = w
	_grid_height = h
	_allocate_grids(w * h)

	var polyline: Array[Vector2] = _parse_point_list_xz(shore_dict.get("polyline_xz", shore_dict.get("shorelinePolylineXZ", [])))
	if polyline.size() < 2:
		polyline = [
			Vector2(bounds[0], bounds[1] + 56.0),
			Vector2(bounds[2], bounds[1] + 56.0),
		]
	var sorted_poly: Array[Vector2] = polyline.duplicate()
	sorted_poly.sort_custom(func(a: Vector2, b: Vector2) -> bool: return a.x < b.x)

	var depth_profile: Array[Dictionary] = _parse_depth_profile(depth_dict.get("depth_profile", shore_dict.get("depth_profile", [])))
	var quays: Array[Dictionary] = _parse_poly_features(shore_dict.get("quays", []), "berthDepthM", "berth_depth_m", 4.5)
	var piers: Array[Dictionary] = _parse_poly_features(shore_dict.get("stone_piers", shore_dict.get("stonePiers", [])), "targetBerthDepthM", "target_berth_depth_m", 4.8)
	var beaches: Array[Dictionary] = _parse_beach_features(shore_dict.get("shallow_beaches", shore_dict.get("shallowBeaches", [])))
	var bridges: Array[Dictionary] = _parse_bridge_features(shore_dict.get("bridges", []))
	var steps: Array[Dictionary] = _parse_launch_steps(shore_dict.get("boat_launch_steps", shore_dict.get("boatLaunchSteps", [])))
	var inflows: Array[Dictionary] = _parse_inflows(vel_dict.get("river_inflows", shore_dict.get("river_inflows", shore_dict.get("riverInflows", []))))

	var sea_gate_x: float = float(vel_dict.get("sea_gate_channel_center_x_m", shore_dict.get("sea_gate_channel_center_x_m", 0.0)))
	var chan_half_w: float = maxf(float(shore_dict.get("main_channel_half_width_m", 124.0)), 8.0)
	var chan_depth: float = maxf(float(shore_dict.get("main_channel_depth_m", 6.0)), 1.0)
	var datum: float = _water_datum_y_m
	var foam_w: float = maxf(_shore_foam_width_m, 0.5)

	for iz: int in range(h):
		var wz: float = bounds[1] + (float(iz) + 0.5) * cs
		for ix: int in range(w):
			var wx: float = bounds[0] + (float(ix) + 0.5) * cs
			var idx: int = iz * w + ix
			var pt := Vector2(wx, wz)

			var coast_z: float = _sample_shoreline_z_at_x(sorted_poly, wx)
			var dist_to_shore_poly: float = _point_to_polyline_dist(pt, polyline)

			# Solid quay masonry check
			var inside_quay_deck: float = NAN
			for q: Dictionary in quays:
				if _point_in_polygon(pt, q["polygon"] as Array[Vector2]):
					inside_quay_deck = float(q["deck_y_m"])
					break
			if not is_nan(inside_quay_deck):
				_seabed_grid[idx] = inside_quay_deck
				_depth_grid[idx] = 0.0
				_shore_dist_grid[idx] = 0.0
				_wet_mask_grid[idx] = 0.0
				_shore_foam_grid[idx] = 0.0
				_pier_foam_grid[idx] = 0.65
				_shadow_ao_grid[idx] = 0.45
				continue

			# Allow bridge canal notch north of coastal polyline
			var in_bridge_canal: bool = false
			var under_bridge_shadow: float = 0.0
			for br: Dictionary in bridges:
				var min_bx: float = float(br["min_x"]) - 6.0
				var max_bx: float = float(br["max_x"]) + 6.0
				var br_z: float = float(br["mid_z"])
				if wx >= min_bx and wx <= max_bx and wz >= br_z - 14.0 and wz <= coast_z + 8.0:
					in_bridge_canal = true
				var half_w: float = float(br["width_m"]) * 0.5 + 3.0
				if wx >= float(br["min_x"]) and wx <= float(br["max_x"]) and absf(wz - br_z) <= half_w:
					under_bridge_shadow = maxf(under_bridge_shadow, 0.72)

			# Dry land north of shoreline polyline (-Z is North in Godot)
			if wz < coast_z and not in_bridge_canal:
				var inland_dist: float = coast_z - wz
				_seabed_grid[idx] = minf(datum + 0.35 + inland_dist * 0.22, 18.0)
				_depth_grid[idx] = 0.0
				_shore_dist_grid[idx] = -inland_dist
				_wet_mask_grid[idx] = 0.0
				# Keep subtle transition foam on immediately adjacent shoreline cell for crisp bilinear sampling
				_shore_foam_grid[idx] = clampf(1.0 - inland_dist / (cs * 1.25), 0.0, 0.75)
				_pier_foam_grid[idx] = 0.0
				_shadow_ao_grid[idx] = 0.0
				continue

			# Open harbor water cell
			var dist_to_quay: float = INF
			for q: Dictionary in quays:
				dist_to_quay = minf(dist_to_quay, _point_to_polygon_boundary_dist(pt, q["polygon"] as Array[Vector2]))

			var dist_to_pier: float = INF
			var inside_pier: bool = false
			for p: Dictionary in piers:
				var p_poly: Array[Vector2] = p["polygon"] as Array[Vector2]
				if _point_in_polygon(pt, p_poly):
					inside_pier = true
					dist_to_pier = 0.0
				else:
					dist_to_pier = minf(dist_to_pier, _point_to_polygon_boundary_dist(pt, p_poly))

			var nearest_solid_dist: float = minf(dist_to_shore_poly, minf(dist_to_quay, dist_to_pier))
			var offshore_dist: float = minf(dist_to_shore_poly, 20.0) if (in_bridge_canal and wz < coast_z) else minf(maxf(wz - coast_z, 0.0), dist_to_shore_poly * 1.25 + 4.0)

			# 1. Base seabed & flow speed from authored depthProfile
			var prof_pair: Vector2 = _interpolate_depth_profile(depth_profile, offshore_dist)
			var bed_y: float = prof_pair.x
			var base_speed: float = prof_pair.y

			# 2. Main shipping channel thalweg deepening toward Sea Gate L01
			var dx_chan: float = absf(wx - sea_gate_x)
			var chan_fac: float = clampf(1.0 - pow(dx_chan / chan_half_w, 2.0), 0.0, 1.0)
			var channel_t: float = _smoothstep(0.0, 1.0, chan_fac) * _smoothstep(0.0, 1.0, clampf((offshore_dist - 10.0) / 36.0, 0.0, 1.0))
			var target_chan_bed: float = datum - chan_depth
			bed_y = bed_y + (target_chan_bed - bed_y) * (channel_t * 0.72)

			# 3. Quay berth pockets (shallow stone apron right at wall, dredged berth 8..28 m out)
			for q: Dictionary in quays:
				var d_q: float = _point_to_polygon_boundary_dist(pt, q["polygon"] as Array[Vector2])
				if d_q <= 32.0:
					var berth_d: float = float(q["berth_depth_m"])
					var berth_bed: float = datum - berth_d
					if d_q < 4.5:
						var apron_bed: float = datum - clampf(berth_d * 0.52, 1.2, 2.8)
						var w_a: float = _smoothstep(0.0, 1.0, 1.0 - d_q / 4.5)
						bed_y = lerpf(bed_y, apron_bed, w_a)
					else:
						var w_b: float = _smoothstep(0.0, 1.0, 1.0 - clampf(absf(d_q - 14.0) / 18.0, 0.0, 1.0))
						bed_y = minf(bed_y, lerpf(bed_y, berth_bed, w_b * 0.75))

			# 4. Stone pier mooring berth pockets
			for p: Dictionary in piers:
				var d_p: float = _point_to_polygon_boundary_dist(pt, p["polygon"] as Array[Vector2])
				if d_p <= 24.0:
					var p_berth_bed: float = datum - float(p["berth_depth_m"])
					var w_p: float = _smoothstep(0.0, 1.0, 1.0 - clampf(d_p / 24.0, 0.0, 1.0))
					bed_y = minf(bed_y, lerpf(bed_y, p_berth_bed, w_p * 0.85))

			# 5. Harbor bridge navigable canal scour beneath L05
			if in_bridge_canal:
				bed_y = minf(bed_y, datum - 3.6)

			# 6. Shallow beaches / cobble coves
			for beach: Dictionary in beaches:
				var b_poly: Array[Vector2] = beach["polygon"] as Array[Vector2]
				var b_bed: float = float(beach["target_seabed_y_m"])
				var b_trans: float = float(beach["transition_width_m"])
				if _point_in_polygon(pt, b_poly):
					bed_y = maxf(bed_y, b_bed)
				else:
					var d_b: float = _point_to_polygon_boundary_dist(pt, b_poly)
					if d_b < b_trans:
						var w_s: float = _smoothstep(0.0, 1.0, 1.0 - d_b / b_trans)
						bed_y = lerpf(bed_y, b_bed, w_s * 0.65)

			# 7. River / canal inflow scour & directed discharge vectors
			var vx: float = 0.0
			var vz: float = base_speed * (0.45 + 0.55 * channel_t)
			var inflow_aeration: float = 0.0
			for inf: Dictionary in inflows:
				var ipos: Vector2 = inf["position_xz"] as Vector2
				var idir: Vector2 = inf["flow_dir_xz"] as Vector2
				var cw: float = float(inf["channel_width_m"])
				var fspd: float = float(inf["flow_speed_mps"])
				var scour_d: float = float(inf["scour_depth_m"])
				var dist_inf: float = pt.distance_to(ipos)
				var reach: float = maxf(cw * 4.5, 36.0)
				if dist_inf < reach:
					var dec: float = _smoothstep(0.0, 1.0, 1.0 - dist_inf / reach)
					vx += idir.x * fspd * dec
					vz += idir.y * fspd * dec
					var scour_bed: float = datum - scour_d
					bed_y = minf(bed_y, lerpf(bed_y, scour_bed, dec * 0.6))
					inflow_aeration = maxf(inflow_aeration, dec * clampf(fspd * 0.95, 0.0, 1.0))

			# 8. Boat-launch slipway wading apron
			for st: Dictionary in steps:
				var toe_xz: Vector2 = st["to_xz"] as Vector2
				var d_toe: float = pt.distance_to(toe_xz)
				if d_toe <= 16.0:
					var launch_bed: float = clampf(float(st["submerged_toe_y_m"]), datum - 1.8, datum - 0.35)
					var w_l: float = _smoothstep(0.0, 1.0, 1.0 - d_toe / 16.0)
					bed_y = lerpf(bed_y, launch_bed, w_l * 0.92)

			# Deterministic seabed undulation damped near shoreline so beach waterline stays truly shallow
			var bedform: float = sin(wx * 0.045) * cos(wz * 0.038) * 0.14 * _smoothstep(0.0, 12.0, offshore_dist)
			bed_y = minf(bed_y + bedform, datum - 0.15)

			# Gentle sea-gate funneling & near-wall boundary layer damping
			var wall_damp: float = _smoothstep(0.0, 1.0, clampf(nearest_solid_dist / 10.0, 0.15, 1.0))
			var to_gate := Vector2(sea_gate_x - wx, -8.0 - wz)
			var gate_dist: float = maxf(to_gate.length(), 1.0)
			if wz > -120.0 and gate_dist < 160.0:
				var funnel: float = _smoothstep(0.0, 1.0, 1.0 - gate_dist / 160.0) * 0.28
				vx += (to_gate.x / gate_dist) * funnel
				vz += (to_gate.y / gate_dist) * funnel
			vx *= wall_damp
			vz *= wall_damp

			var depth_m: float = maxf(datum - bed_y, 0.15)

			# Shoreline foam (active near shoreline dist < 1.5m..3.5*foam_w and shallow shoals)
			var shore_edge_f: float = pow(1.0 - clampf(dist_to_shore_poly / (foam_w * 3.5), 0.0, 1.0), 1.8)
			var shallow_f: float = (1.0 - clampf(depth_m / 1.35, 0.0, 1.0)) * 0.58
			var shore_foam: float = clampf(shore_edge_f + shallow_f, 0.0, 1.0)

			# Pier & quay wall contact foam
			var pier_edge_f: float = 1.0 if inside_pier else pow(1.0 - clampf(dist_to_pier / (foam_w * 3.0), 0.0, 1.0), 1.6)
			var quay_edge_f: float = pow(1.0 - clampf(dist_to_quay / (foam_w * 2.8), 0.0, 1.0), 1.8)
			var pier_foam: float = clampf(maxf(pier_edge_f, quay_edge_f * 0.85), 0.0, 1.0)

			# Quay / pier / bridge overhang shadow AO
			var pier_ao: float = 0.65 if inside_pier else (1.0 - clampf(dist_to_pier / 5.5, 0.0, 1.0)) * 0.48
			var quay_ao: float = (1.0 - clampf(dist_to_quay / 5.0, 0.0, 1.0)) * 0.42
			var shadow_ao: float = clampf(maxf(under_bridge_shadow, maxf(pier_ao, quay_ao)), 0.0, 0.85)

			_seabed_grid[idx] = bed_y
			_depth_grid[idx] = depth_m
			_vx_grid[idx] = vx
			_vz_grid[idx] = vz
			_shore_dist_grid[idx] = nearest_solid_dist
			_wet_mask_grid[idx] = 1.0
			_shore_foam_grid[idx] = shore_foam
			_pier_foam_grid[idx] = pier_foam
			_inflow_foam_grid[idx] = clampf(inflow_aeration, 0.0, 1.0)
			_shadow_ao_grid[idx] = shadow_ao

	return {"ok": true}


func _compute_bathymetry_stats() -> Dictionary:
	var total: int = _depth_grid.size()
	var wet_count: int = 0
	var dry_count: int = 0
	var min_d: float = INF
	var max_d: float = 0.0
	var sum_d: float = 0.0
	var sum_d2: float = 0.0
	var shallow_min: float = INF
	var shallow_sum: float = 0.0
	var shallow_cnt: int = 0
	var deep_max: float = 0.0
	var deep_sum: float = 0.0
	var deep_cnt: int = 0
	var max_flow: float = 0.0
	var active_foam_near_shore_cnt: int = 0
	var near_shore_cnt: int = 0

	for idx: int in range(total):
		if _wet_mask_grid[idx] <= 0.1:
			dry_count += 1
			continue
		var d: float = _depth_grid[idx]
		var sdist: float = _shore_dist_grid[idx]
		var spd: float = Vector2(_vx_grid[idx], _vz_grid[idx]).length()
		wet_count += 1
		min_d = minf(min_d, d)
		max_d = maxf(max_d, d)
		sum_d += d
		sum_d2 += d * d
		max_flow = maxf(max_flow, spd)
		if sdist >= 0.0 and sdist <= 12.0:
			shallow_min = minf(shallow_min, d)
			shallow_sum += d
			shallow_cnt += 1
		if sdist <= 2.5 and sdist >= 0.0:
			near_shore_cnt += 1
			if _shore_foam_grid[idx] >= 0.25 or _pier_foam_grid[idx] >= 0.25:
				active_foam_near_shore_cnt += 1
		if sdist > 32.0:
			deep_max = maxf(deep_max, d)
			deep_sum += d
			deep_cnt += 1

	if wet_count == 0:
		return {
			"wet_cell_count": 0,
			"dry_cell_count": dry_count,
			"min_depth_m": 0.0,
			"max_depth_m": 0.0,
			"depth_range_m": 0.0,
			"mean_depth_m": 0.0,
			"depth_stddev_m": 0.0,
			"shoreline_shallow_depth_m": 0.0,
			"harbor_deep_depth_m": 0.0,
			"max_flow_speed_mps": 0.0,
			"is_non_constant": false,
		}

	var mean_d: float = sum_d / float(wet_count)
	var variance: float = maxf(sum_d2 / float(wet_count) - mean_d * mean_d, 0.0)
	var stddev: float = sqrt(variance)
	var depth_range: float = max_d - min_d
	var shallow_eff: float = shallow_min if shallow_cnt > 0 else min_d
	var deep_eff: float = deep_max if deep_cnt > 0 else max_d
	var non_const: bool = (depth_range >= MIN_NON_CONSTANT_DEPTH_RANGE_M) and (stddev >= MIN_NON_CONSTANT_DEPTH_STDDEV_M)

	return {
		"wet_cell_count": wet_count,
		"dry_cell_count": dry_count,
		"min_depth_m": snappedf(min_d, 0.001),
		"max_depth_m": snappedf(max_d, 0.001),
		"depth_range_m": snappedf(depth_range, 0.001),
		"mean_depth_m": snappedf(mean_d, 0.001),
		"depth_stddev_m": snappedf(stddev, 0.001),
		"shoreline_shallow_depth_m": snappedf(shallow_eff, 0.001),
		"shoreline_shallow_mean_m": snappedf(shallow_sum / float(shallow_cnt), 0.001) if shallow_cnt > 0 else snappedf(min_d, 0.001),
		"harbor_deep_depth_m": snappedf(deep_eff, 0.001),
		"harbor_deep_mean_m": snappedf(deep_sum / float(deep_cnt), 0.001) if deep_cnt > 0 else snappedf(max_d, 0.001),
		"max_flow_speed_mps": snappedf(max_flow, 0.001),
		"near_shore_cells": near_shore_cnt,
		"near_shore_foam_cells": active_foam_near_shore_cnt,
		"is_non_constant": non_const,
	}


func _rebuild_domain_textures() -> void:
	if _grid_width <= 0 or _grid_height <= 0:
		return

	# Synchronize unified capillary/wave-runup wetness band from the same shoreline SDF + seabed grid
	var total: int = _grid_width * _grid_height
	if _wetness_grid.size() != total:
		_wetness_grid.resize(total)
	for i: int in range(total):
		if _wet_mask_grid[i] > 0.1:
			_wetness_grid[i] = 1.0
		else:
			var inland_d: float = maxf(-_shore_dist_grid[i], 0.0)
			var h_above: float = maxf(_seabed_grid[i] - _water_datum_y_m, 0.0)
			var wh: float = 1.0 - _smoothstep(0.0, _wetness_band_width_m, inland_d)
			var wv: float = 1.0 - _smoothstep(0.0, _wetness_rise_m, h_above)
			_wetness_grid[i] = clampf(wh * wv, 0.0, 1.0)

	var bathy_img: Image = Image.create(_grid_width, _grid_height, false, Image.FORMAT_RGBAF)
	var height_img: Image = Image.create(_grid_width, _grid_height, false, Image.FORMAT_RGBAF)
	var vel_img: Image = Image.create(_grid_width, _grid_height, false, Image.FORMAT_RGBAF)
	var foam_img: Image = Image.create(_grid_width, _grid_height, false, Image.FORMAT_RGBAF)

	for iz: int in range(_grid_height):
		for ix: int in range(_grid_width):
			var idx: int = iz * _grid_width + ix
			var d_m: float = _depth_grid[idx]
			var bed_y: float = _seabed_grid[idx]
			var sdist: float = _shore_dist_grid[idx]
			var wet: float = _wet_mask_grid[idx]
			var vx: float = _vx_grid[idx]
			var vz: float = _vz_grid[idx]
			var sf: float = _shore_foam_grid[idx]
			var pf: float = _pier_foam_grid[idx]
			var inf_f: float = _inflow_foam_grid[idx]
			var ao: float = _shadow_ao_grid[idx]

			# Estimate local vorticity/shear from neighbor velocity differences
			var ix_n: int = mini(ix + 1, _grid_width - 1)
			var iz_n: int = mini(iz + 1, _grid_height - 1)
			var dvz_dx: float = (_vz_grid[iz * _grid_width + ix_n] - vz) / maxf(_cell_size_m, 0.1)
			var dvx_dz: float = (_vx_grid[iz_n * _grid_width + ix] - vx) / maxf(_cell_size_m, 0.1)
			var vort: float = clampf(dvz_dx - dvx_dz, -2.0, 2.0)

			bathy_img.set_pixel(ix, iz, Color(d_m, bed_y, sdist, wet))
			# This grid describes the bed and horizontal current. Contact masks belong
			# only to foam_img. They are neither impacts nor vertical splash velocity.
			height_img.set_pixel(ix, iz, Color(0.0, maxf(d_m, 0.05) if wet > 0.1 else 0.0, 0.0, 0.0))
			vel_img.set_pixel(ix, iz, Color(vx, vz, 0.0, vort))
			foam_img.set_pixel(ix, iz, Color(sf, pf, inf_f, ao))

	_bathymetry_depth_tex = ImageTexture.create_from_image(bathy_img)
	_physical_height_tex = ImageTexture.create_from_image(height_img)
	_physical_velocity_tex = ImageTexture.create_from_image(vel_img)
	_shoreline_foam_tex = ImageTexture.create_from_image(foam_img)


# ------------------------------------------------------------------------------
# Internal Reflection Rig & Uniform Pushers
# ------------------------------------------------------------------------------

func _rebuild_reflection_rig_for_tier() -> void:
	if _planar_camera != null and is_instance_valid(_planar_camera):
		_planar_camera.environment = null
		_planar_camera.compositor = null
	if _reflection_rig_root != null and is_instance_valid(_reflection_rig_root):
		if _reflection_rig_root.get_parent() != null:
			_reflection_rig_root.get_parent().remove_child(_reflection_rig_root)
		_reflection_rig_root.free()
	_reflection_rig_root = null
	_planar_viewport = null
	_planar_camera = null
	_planar_compositor = null
	_planar_sync_frame = 0
	_planar_last_was_active = false
	_reflection_probe = null

	if _reflection_parent == null or not is_instance_valid(_reflection_parent):
		return

	var cfg: Dictionary = get_reflection_tier_config(_quality_tier)
	var want_planar: bool = bool(cfg["planar_reflection_enabled"])
	var want_probe: bool = bool(cfg["reflection_probe_enabled"])
	if not want_planar and not want_probe:
		return

	_reflection_rig_root = Node3D.new()
	_reflection_rig_root.name = "SeedWaterReflectionRig"
	_reflection_parent.add_child(_reflection_rig_root)

	if want_planar:
		var max_vp_size: int = _get_planar_reflection_max_size()
		var res: int = clampi(int(cfg["planar_resolution"]), 128, max_vp_size)
		_planar_viewport = SubViewport.new()
		_planar_viewport.name = "PlanarReflectionViewport"
		_planar_viewport.size = Vector2i(res, res)
		_planar_viewport.transparent_bg = false
		_planar_viewport.positional_shadow_atlas_size = 0
		_planar_viewport.msaa_3d = Viewport.MSAA_DISABLED
		_planar_viewport.screen_space_aa = Viewport.SCREEN_SPACE_AA_DISABLED
		_planar_viewport.use_taa = false
		_planar_viewport.mesh_lod_threshold = 4.0
		# NEVER UPDATE_ALWAYS: scheduled via UPDATE_ONCE at half-rate when near harbor water
		_planar_viewport.render_target_update_mode = (
			SubViewport.UPDATE_DISABLED
			if DisplayServer.get_name() == "headless"
			else SubViewport.UPDATE_ONCE
		)
		_reflection_rig_root.add_child(_planar_viewport)

		# Keep shared sky lighting while skipping recursive fluid post-processing.
		_planar_compositor = Compositor.new()
		var empty_effects: Array[CompositorEffect] = []
		_planar_compositor.compositor_effects = empty_effects

		_planar_camera = Camera3D.new()
		_planar_camera.name = "PlanarReflectionCamera"
		_planar_camera.current = true
		_planar_camera.far = PLANAR_REFLECTION_MAX_FAR_M
		_planar_camera.cull_mask = PLANAR_REFLECTION_CULL_MASK
		if is_instance_valid(_reflection_world_env):
			_planar_camera.environment = _reflection_world_env.environment
		_planar_camera.compositor = _planar_compositor
		_planar_viewport.add_child(_planar_camera)

	if want_probe:
		var dom_cx: float = 0.5 * (_bounds_xz[0] + _bounds_xz[2])
		var dom_cz: float = 0.5 * (_bounds_xz[1] + _bounds_xz[3])
		var dom_sx: float = maxf(_bounds_xz[2] - _bounds_xz[0], 64.0)
		var dom_sz: float = maxf(_bounds_xz[3] - _bounds_xz[1], 64.0)
		_reflection_probe = ReflectionProbe.new()
		_reflection_probe.name = "HarborReflectionProbe"
		_reflection_probe.position = Vector3(dom_cx, _water_datum_y_m + 18.0, dom_cz)
		_reflection_probe.size = Vector3(dom_sx, 96.0, dom_sz)
		_reflection_probe.update_mode = ReflectionProbe.UPDATE_ONCE
		_reflection_probe.box_projection = true
		_reflection_rig_root.add_child(_reflection_probe)


func _get_active_reflection_texture() -> Texture2D:
	var cfg: Dictionary = get_reflection_tier_config(_quality_tier)
	if not bool(cfg["planar_reflection_enabled"]):
		return null
	if _external_reflection_tex != null:
		return _external_reflection_tex
	if _planar_viewport != null and is_instance_valid(_planar_viewport):
		return _planar_viewport.get_texture()
	return null


func _push_all_material_uniforms() -> void:
	var dom_origin := Vector2(_bounds_xz[0], _bounds_xz[1])
	var dom_size := Vector2(maxf(_bounds_xz[2] - _bounds_xz[0], 1.0), maxf(_bounds_xz[3] - _bounds_xz[1], 1.0))

	for mat: ShaderMaterial in _water_materials:
		if mat == null or mat.has_meta("wilderness_water_archetype"):
			continue
		mat.set_shader_parameter("use_bathymetry_domain", _bathymetry_depth_tex != null)
		mat.set_shader_parameter("bathymetry_depth_tex", _bathymetry_depth_tex)
		mat.set_shader_parameter("shoreline_foam_tex", _shoreline_foam_tex)
		mat.set_shader_parameter("physical_height_tex", _physical_height_tex)
		mat.set_shader_parameter("physical_velocity_tex", _physical_velocity_tex)
		mat.set_shader_parameter("domain_origin_xz", dom_origin)
		mat.set_shader_parameter("domain_size_xz", dom_size)
		mat.set_shader_parameter("water_datum_y_m", _water_datum_y_m)
		mat.set_shader_parameter("max_absorption_depth_m", _max_absorption_depth_m)
		mat.set_shader_parameter("shore_foam_distance_m", _shore_foam_width_m)
		mat.set_shader_parameter("caustic_strength", _caustics_strength)

	for rmat: ShaderMaterial in _river_materials:
		if rmat == null or rmat.has_meta("wilderness_water_archetype"):
			continue
		rmat.set_shader_parameter("use_bathymetry_domain", _bathymetry_depth_tex != null)
		rmat.set_shader_parameter("bathymetry_depth_tex", _bathymetry_depth_tex)
		rmat.set_shader_parameter("shoreline_foam_tex", _shoreline_foam_tex)
		rmat.set_shader_parameter("swe_height_tex", _physical_height_tex)
		rmat.set_shader_parameter("swe_vel_tex", _physical_velocity_tex)
		rmat.set_shader_parameter("domain_origin_xz", dom_origin)
		rmat.set_shader_parameter("domain_size_xz", dom_size)
		rmat.set_shader_parameter("bank_bounds_xz", Vector4(_bounds_xz[0], _bounds_xz[1], _bounds_xz[2], _bounds_xz[3]))
		rmat.set_shader_parameter("max_absorption_depth_m", _max_absorption_depth_m)
		rmat.set_shader_parameter("bank_foam_width_m", minf(_shore_foam_width_m, 4.0))
		rmat.set_shader_parameter("channel_slope_gradient", _channel_slope_gradient)

	_push_reflection_uniforms()
	_push_lighting_uniforms()
	_push_wake_uniforms()
	_push_waterfall_uniforms_and_visibility()


func _push_reflection_uniforms() -> void:
	var cfg: Dictionary = get_reflection_tier_config(_quality_tier)
	var refl_tex: Texture2D = _get_active_reflection_texture()
	var has_planar: bool = bool(cfg["planar_reflection_enabled"]) and (refl_tex != null)
	var tier_id: int = int(cfg["tier_id"])
	var optics_id: int = int(cfg["optics_tier_id"])
	var r_str: float = float(cfg["reflection_strength"])
	var r_dist: float = float(cfg["reflection_distortion"])
	var sil_str: float = float(cfg["city_silhouette_strength"])

	for mat: ShaderMaterial in _water_materials:
		if mat == null:
			continue
		mat.set_shader_parameter("reflection_tier", tier_id)
		mat.set_shader_parameter("has_planar_reflection_tex", has_planar)
		mat.set_shader_parameter("reflection_tex", refl_tex)
		mat.set_shader_parameter("reflection_strength", r_str)
		mat.set_shader_parameter("reflection_distortion", r_dist)
		mat.set_shader_parameter("city_silhouette_strength", sil_str)

	for rmat: ShaderMaterial in _river_materials:
		if rmat == null:
			continue
		rmat.set_shader_parameter("optics_tier", optics_id)
		rmat.set_shader_parameter("reflection_tier", tier_id)
		rmat.set_shader_parameter("has_planar_reflection_tex", has_planar)
		rmat.set_shader_parameter("reflection_tex", refl_tex)
		rmat.set_shader_parameter("reflection_strength", r_str)
		rmat.set_shader_parameter("reflection_distortion", r_dist)

	for wfmat: ShaderMaterial in _waterfall_materials:
		if wfmat != null:
			wfmat.set_shader_parameter("optics_tier", optics_id)


static func _apply_lighting_sync_to_material(
	mat: ShaderMaterial,
	sync: Dictionary,
	is_river: bool
) -> void:
	if mat == null or sync.is_empty():
		return
	var sun_col: Color = sync.get("sun_color", Color(1.0, 0.96, 0.88, 1.0)) as Color
	var sun_en: float = float(sync.get("sun_energy", 2.6))
	var amb_col: Color = sync.get("ambient_color", Color(0.36, 0.56, 0.84, 1.0)) as Color
	var amb_en: float = float(sync.get("ambient_energy", 0.42))
	var sky_top: Color = sync.get("sky_top_color", Color(0.13, 0.30, 0.62, 1.0)) as Color
	var sky_hor: Color = sync.get("sky_horizon_color", Color(0.95, 0.69, 0.45, 1.0)) as Color
	var sky_night: Color = sync.get("sky_night_color", Color(0.035, 0.055, 0.105, 1.0)) as Color
	var sil_col: Color = sync.get("city_silhouette_color", Color(0.20, 0.17, 0.16, 1.0)) as Color
	var exposure: float = float(sync.get("tonemap_exposure", 1.05))
	var day_fac: float = float(sync.get("daylight_factor", 1.0))
	var is_night: bool = bool(sync.get("is_night", false))
	var wind_dir: Vector2 = sync.get("wind_dir_xz", Vector2(0.85, 0.52).normalized()) as Vector2
	var wind_spd: float = float(sync.get("wind_speed_mps", 4.0))
	var overcast_01: float = clampf(float(sync.get("weather_overcast_01", 0.0)), 0.0, 1.0)
	var rain_01: float = clampf(float(sync.get("rain_ripple_intensity", 0.0)), 0.0, 1.0)
	var caustic_max_d: float = clampf(float(sync.get("caustic_max_distance_m", WaterLighting.CAUSTIC_DETAIL_MAX_M)), WaterLighting.CAUSTIC_DETAIL_NEAR_M + 2.0, WaterLighting.CAUSTIC_DETAIL_MAX_M)
	var glint_cap: float = 0.0 if is_night else lerpf(1.15, 0.24, overcast_01)
	var legacy_sun_readback: bool = not bool(sync.get("native_atmosphere", false))
	var sun_dir: Vector3 = sync.get("sun_direction", Vector3(0.35, 0.80, 0.48).normalized()) as Vector3
	var aerial_on: bool = bool(sync.get("aerial_fog_enabled", false))
	var aerial_start: float = float(sync.get("aerial_near_start_m", 192.0))
	# Keep sky reflection crisp & luminous even under overcast/rain (avoid flat grey washout)
	var base_sky_refl: Color = sky_top.lerp(sky_hor, lerpf(0.45, 0.34, overcast_01))
	var sky_refl_day: Color = base_sky_refl.lerp(amb_col, overcast_01 * 0.22)

	if legacy_sun_readback:
		mat.set_shader_parameter("sun_direction", sun_dir)
		mat.set_shader_parameter("aerial_sun_dir", sun_dir)
	mat.set_shader_parameter("daylight_factor", day_fac)
	mat.set_shader_parameter("sun_color", sun_col)
	mat.set_shader_parameter("sun_energy", sun_en)
	mat.set_shader_parameter("lighting_exposure", exposure)
	mat.set_shader_parameter("sun_glint_cap", glint_cap)
	mat.set_shader_parameter("sky_zenith_reflect", sky_top)
	mat.set_shader_parameter("sky_horizon_reflect", sky_hor)
	if is_river:
		mat.set_shader_parameter("sky_reflect_tint", sky_refl_day)
	else:
		mat.set_shader_parameter("ambient_energy", amb_en)
		mat.set_shader_parameter("sky_day_reflect", sky_refl_day)
	mat.set_shader_parameter("sky_night_reflect", sky_night)
	mat.set_shader_parameter("city_silhouette_color", sil_col)
	mat.set_shader_parameter("wind_dir_xz", wind_dir)
	mat.set_shader_parameter("wind_speed_mps", wind_spd)
	mat.set_shader_parameter("weather_overcast_01", overcast_01)
	mat.set_shader_parameter("rain_ripple_intensity", rain_01)
	mat.set_shader_parameter("caustic_max_distance_m", caustic_max_d)
	mat.set_shader_parameter("aerial_fog_enabled", aerial_on)
	mat.set_shader_parameter("aerial_near_start_m", aerial_start)


static func _track_mounted_material(mat: ShaderMaterial, is_river: bool) -> void:
	if mat == null:
		return
	var target_arr: Array[WeakRef] = []
	if is_river:
		target_arr.assign(_mounted_river_material_refs)
	else:
		target_arr.assign(_mounted_water_material_refs)
	var live: Array[WeakRef] = []
	var found: bool = false
	for wr: WeakRef in target_arr:
		var obj: Variant = wr.get_ref()
		if obj != null and obj is ShaderMaterial:
			live.append(wr)
			if obj == mat:
				found = true
	if not found:
		live.append(weakref(mat))
	if is_river:
		_mounted_river_material_refs = live
	else:
		_mounted_water_material_refs = live
	if not _last_global_lighting_sync.is_empty():
		_apply_lighting_sync_to_material(mat, _last_global_lighting_sync, is_river)


static func sync_mounted_water_materials_lighting(sync: Dictionary) -> int:
	if sync.is_empty():
		return 0
	var updated: int = 0
	var live_w: Array[WeakRef] = []
	for wr: WeakRef in _mounted_water_material_refs:
		var obj: Variant = wr.get_ref()
		if obj != null and obj is ShaderMaterial:
			live_w.append(wr)
			_apply_lighting_sync_to_material(obj as ShaderMaterial, sync, false)
			updated += 1
	_mounted_water_material_refs = live_w

	var live_r: Array[WeakRef] = []
	for wr: WeakRef in _mounted_river_material_refs:
		var obj: Variant = wr.get_ref()
		if obj != null and obj is ShaderMaterial:
			live_r.append(wr)
			_apply_lighting_sync_to_material(obj as ShaderMaterial, sync, true)
			updated += 1
	_mounted_river_material_refs = live_r
	return updated


static func sync_mounted_water_materials_time(sim_time_s: float) -> int:
	var updated: int = 0
	var live_w: Array[WeakRef] = []
	for wr: WeakRef in _mounted_water_material_refs:
		var obj: Variant = wr.get_ref()
		if obj != null and obj is ShaderMaterial:
			live_w.append(wr)
			(obj as ShaderMaterial).set_shader_parameter("sim_time", sim_time_s)
			updated += 1
	_mounted_water_material_refs = live_w

	var live_r: Array[WeakRef] = []
	for wr: WeakRef in _mounted_river_material_refs:
		var obj: Variant = wr.get_ref()
		if obj != null and obj is ShaderMaterial:
			live_r.append(wr)
			(obj as ShaderMaterial).set_shader_parameter("wave_time", sim_time_s)
			updated += 1
	_mounted_river_material_refs = live_r
	return updated


static func clear_mounted_material_registry() -> void:
	_mounted_water_material_refs.clear()
	_mounted_river_material_refs.clear()
	_last_global_lighting_sync.clear()


static func get_mounted_material_registry_counts() -> Dictionary:
	var w_live: int = 0
	for wr: WeakRef in _mounted_water_material_refs:
		if wr.get_ref() is ShaderMaterial:
			w_live += 1
	var r_live: int = 0
	for wr: WeakRef in _mounted_river_material_refs:
		if wr.get_ref() is ShaderMaterial:
			r_live += 1
	return {
		"water_materials": w_live,
		"river_materials": r_live,
		"has_global_lighting_sync": not _last_global_lighting_sync.is_empty(),
	}


func _push_lighting_uniforms() -> void:
	var sun_col: Color = _lighting_sync["sun_color"] as Color
	var sun_en: float = float(_lighting_sync["sun_energy"])
	var amb_col: Color = _lighting_sync["ambient_color"] as Color
	var amb_en: float = float(_lighting_sync["ambient_energy"])
	var sky_night: Color = _lighting_sync["sky_night_color"] as Color
	var exposure: float = float(_lighting_sync["tonemap_exposure"])
	var day_fac: float = float(_lighting_sync["daylight_factor"])
	var legacy_sun_readback: bool = not bool(_lighting_sync.get("native_atmosphere", false))
	var sun_dir: Vector3 = _lighting_sync["sun_direction"] as Vector3
	var aerial_on: bool = bool(_lighting_sync.get("aerial_fog_enabled", false))
	var aerial_start: float = float(_lighting_sync.get("aerial_near_start_m", 192.0))

	for mat: ShaderMaterial in _water_materials:
		if mat == null:
			continue
		_apply_lighting_sync_to_material(mat, _lighting_sync, false)

	for rmat: ShaderMaterial in _river_materials:
		if rmat == null:
			continue
		_apply_lighting_sync_to_material(rmat, _lighting_sync, true)

	for wfmat: ShaderMaterial in _waterfall_materials:
		if wfmat == null:
			continue
		if legacy_sun_readback:
			wfmat.set_shader_parameter("sun_direction", sun_dir)
			wfmat.set_shader_parameter("aerial_sun_dir", sun_dir)
		wfmat.set_shader_parameter("daylight_factor", day_fac)
		wfmat.set_shader_parameter("sun_color", sun_col)
		wfmat.set_shader_parameter("sun_energy", sun_en)
		wfmat.set_shader_parameter("sky_ambient_color", amb_col)
		wfmat.set_shader_parameter("ambient_energy", amb_en)
		wfmat.set_shader_parameter("lighting_exposure", exposure)
		wfmat.set_shader_parameter("sky_night_reflect", sky_night)
		wfmat.set_shader_parameter("aerial_fog_enabled", aerial_on)
		wfmat.set_shader_parameter("aerial_near_start_m", aerial_start)


func _push_wake_uniforms() -> void:
	for mat: ShaderMaterial in _water_materials:
		if mat == null:
			continue
		mat.set_shader_parameter("sim_time", _sim_time_s)
		mat.set_shader_parameter("vessel_wake", _vessel_wake)
		mat.set_shader_parameter("secondary_wake", _secondary_wake)
		mat.set_shader_parameter("waterwheel_wake", _waterwheel_wake)
		mat.set_shader_parameter("pier_ripple_source", _pier_ripple_source)
		mat.set_shader_parameter("splash_impulse", _splash_impulse)
		mat.set_shader_parameter("bucket_scoop_impulse", _bucket_scoop_impulse)
		mat.set_shader_parameter("spell_ripple", _spell_ripple)

	for rmat: ShaderMaterial in _river_materials:
		if rmat == null:
			continue
		rmat.set_shader_parameter("wave_time", _sim_time_s)
		rmat.set_shader_parameter("boat_pos_speed", _vessel_wake)
		rmat.set_shader_parameter("splash_source", _splash_impulse)
		rmat.set_shader_parameter("pier_ripple_source", _pier_ripple_source)

	sync_mounted_water_materials_time(_sim_time_s)

	# The atmosphere also advances this clock. Changing the gate alone must
	# never rewind the falling streaks to the last domain bind time.
	for wfmat: ShaderMaterial in _waterfall_materials:
		if wfmat != null:
			wfmat.set_shader_parameter("sim_time", _sim_time_s)


func _push_waterfall_uniforms_and_visibility() -> void:
	for wfmat: ShaderMaterial in _waterfall_materials:
		if wfmat == null or wfmat.has_meta("wilderness_water_archetype"):
			continue
		wfmat.set_shader_parameter("discharge_rate", _waterfall_discharge_rate)
		wfmat.set_shader_parameter("contact_mist_intensity", _contact_mist_intensity)
		wfmat.set_shader_parameter("splash_spray_intensity", _splash_spray_intensity)

	for mesh_n: Node3D in _waterfall_mesh_nodes:
		if mesh_n != null and is_instance_valid(mesh_n):
			mesh_n.visible = _waterfall_active
	var mist_on: bool = _waterfall_active and (_contact_mist_intensity > SLUICE_DRY_EPSILON)
	var mist_ratio: float = clampf(_contact_mist_intensity, 0.0, 1.0) if mist_on else 0.0
	for mist_n: Node3D in _waterfall_mist_nodes:
		if mist_n != null and is_instance_valid(mist_n):
			mist_n.visible = mist_on
			if mist_n is GPUParticles3D:
				var gp: GPUParticles3D = mist_n as GPUParticles3D
				gp.emitting = mist_on
				gp.amount_ratio = mist_ratio
			elif mist_n is CPUParticles3D:
				var cp: CPUParticles3D = mist_n as CPUParticles3D
				cp.emitting = mist_on
				cp.amount_ratio = mist_ratio


# ------------------------------------------------------------------------------
# Geometry, Parsing & Deterministic Digest Helpers
# ------------------------------------------------------------------------------

func _allocate_grids(total: int) -> void:
	_depth_grid.resize(total)
	_depth_grid.fill(0.0)
	_seabed_grid.resize(total)
	_seabed_grid.fill(0.0)
	_vx_grid.resize(total)
	_vx_grid.fill(0.0)
	_vz_grid.resize(total)
	_vz_grid.fill(0.0)
	_shore_dist_grid.resize(total)
	_shore_dist_grid.fill(0.0)
	_wet_mask_grid.resize(total)
	_wet_mask_grid.fill(0.0)
	_shore_foam_grid.resize(total)
	_shore_foam_grid.fill(0.0)
	_pier_foam_grid.resize(total)
	_pier_foam_grid.fill(0.0)
	_inflow_foam_grid.resize(total)
	_inflow_foam_grid.fill(0.0)
	_shadow_ao_grid.resize(total)
	_shadow_ao_grid.fill(0.0)
	_wetness_grid.resize(total)
	_wetness_grid.fill(0.0)


func _cache_v07_shoreline_metadata(shore_dict: Dictionary) -> void:
	_outer_sea_bounds_xz.clear()
	if shore_dict.has("outer_sea_bounds_xz") and shore_dict["outer_sea_bounds_xz"] is Array:
		var ob: Array = shore_dict["outer_sea_bounds_xz"] as Array
		if ob.size() >= 4:
			_outer_sea_bounds_xz = [float(ob[0]), float(ob[1]), float(ob[2]), float(ob[3])]
	_near_shore_refinement_band_m = maxf(float(shore_dict.get("near_shore_refinement_band_m", _near_shore_refinement_band_m)), 2.0)
	_far_sea_cell_size_m = maxf(float(shore_dict.get("far_sea_cell_size_m", _far_sea_cell_size_m)), 4.0)
	_wetness_band_width_m = maxf(float(shore_dict.get("wetness_band_width_m", _wetness_band_width_m)), 0.1)
	_wetness_rise_m = maxf(float(shore_dict.get("wetness_rise_m", _wetness_rise_m)), 0.05)
	_min_water_depth_m = maxf(float(shore_dict.get("min_water_depth_m", _min_water_depth_m)), 0.005)
	_seed_portals_cache = (shore_dict.get("seed_portals", []) as Array).duplicate(true) if shore_dict.get("seed_portals", []) is Array else []
	_seawall_breakwaters_cache = (shore_dict.get("seawall_breakwaters", []) as Array).duplicate(true) if shore_dict.get("seawall_breakwaters", []) is Array else []
	_quays_cache = (shore_dict.get("quays", []) as Array).duplicate(true) if shore_dict.get("quays", []) is Array else []
	_stone_piers_cache = (shore_dict.get("stone_piers", shore_dict.get("stonePiers", [])) as Array).duplicate(true) if shore_dict.get("stone_piers", shore_dict.get("stonePiers", [])) is Array else []
	_protected_volumes_cache = (shore_dict.get("protected_volumes", shore_dict.get("protected_fluid_volumes", [])) as Array).duplicate(true) if shore_dict.get("protected_volumes", shore_dict.get("protected_fluid_volumes", [])) is Array else []


func _register_inline_materials(d: Dictionary) -> void:
	if d.has("water_materials") and d["water_materials"] is Array:
		for m: Variant in (d["water_materials"] as Array):
			if m is ShaderMaterial:
				register_water_material(m as ShaderMaterial)
	if d.has("river_materials") and d["river_materials"] is Array:
		for m: Variant in (d["river_materials"] as Array):
			if m is ShaderMaterial:
				register_river_material(m as ShaderMaterial)
	if d.has("waterfall_materials") and d["waterfall_materials"] is Array:
		for m: Variant in (d["waterfall_materials"] as Array):
			if m is ShaderMaterial:
				register_waterfall_material(m as ShaderMaterial)


func _compute_binding_digest() -> String:
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	var header: String = "%s|%s|%d|%d|%.3f|%.3f|%.3f|%.3f|%.3f|%s|%.4f|%.4f|%.4f|%.4f|%.4f|%.4f" % [
		SCHEMA_VERSION,
		_domain_id,
		_grid_width,
		_grid_height,
		_bounds_xz[0],
		_bounds_xz[1],
		_bounds_xz[2],
		_bounds_xz[3],
		_water_datum_y_m,
		_quality_tier,
		_waterfall_discharge_rate,
		_contact_mist_intensity,
		_vessel_wake.x,
		_vessel_wake.y,
		_vessel_wake.z,
		_vessel_wake.w,
	]
	ctx.update(header.to_utf8_buffer())
	if not _depth_grid.is_empty():
		var stride: int = maxi(_depth_grid.size() / 256, 1)
		var sample_buf := PackedByteArray()
		var idx: int = 0
		while idx < _depth_grid.size():
			var chunk := PackedByteArray()
			chunk.resize(16)
			chunk.encode_s32(0, int(round(_depth_grid[idx] * 1000.0)))
			chunk.encode_s32(4, int(round(_vx_grid[idx] * 1000.0)))
			chunk.encode_s32(8, int(round(_vz_grid[idx] * 1000.0)))
			chunk.encode_s32(12, int(round(_shore_foam_grid[idx] * 1000.0)))
			sample_buf.append_array(chunk)
			idx += stride
		ctx.update(sample_buf)
	return ctx.finish().hex_encode()


static func _load_json_dict(path: String) -> Dictionary:
	var eff_path: String = path
	if not FileAccess.file_exists(eff_path):
		eff_path = ProjectSettings.globalize_path(path)
	if not FileAccess.file_exists(eff_path):
		return {}
	var raw: String = FileAccess.get_file_as_string(eff_path)
	if raw.is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(raw)
	return parsed as Dictionary if parsed is Dictionary else {}


static func _extract_bounds_xz(depth_dict: Dictionary, shore_dict: Dictionary) -> Array[float]:
	for src: Dictionary in [depth_dict, shore_dict]:
		for key: String in ["bounds_xz", "harbor_bounds_xz", "harborBoundsXZ"]:
			if src.has(key) and src[key] is Array and (src[key] as Array).size() >= 4:
				var arr: Array = src[key] as Array
				var b0: float = float(arr[0])
				var b1: float = float(arr[1])
				var b2: float = float(arr[2])
				var b3: float = float(arr[3])
				if b2 > b0 and b3 > b1:
					return [b0, b1, b2, b3]
		if src.has("domain_origin_xz") and src.has("domain_size_xz"):
			var org: Vector2 = _to_vec2(src["domain_origin_xz"], Vector2(-64.0, -64.0))
			var sz: Vector2 = _to_vec2(src["domain_size_xz"], Vector2(128.0, 128.0))
			if sz.x > 0.0 and sz.y > 0.0:
				return [org.x, org.y, org.x + sz.x, org.y + sz.y]
	return [-460.0, -324.0, 460.0, 40.0]


static func _to_float32_array(v: Variant) -> PackedFloat32Array:
	if v is PackedFloat32Array:
		return v as PackedFloat32Array
	var out := PackedFloat32Array()
	if v is Array:
		var arr: Array = v as Array
		out.resize(arr.size())
		for i: int in range(arr.size()):
			out[i] = float(arr[i])
	return out


static func _to_vec2(v: Variant, fallback: Vector2) -> Vector2:
	if v is Vector2:
		return v as Vector2
	if v is Array and (v as Array).size() >= 2:
		var a: Array = v as Array
		return Vector2(float(a[0]), float(a[1]))
	if v is Dictionary:
		var d: Dictionary = v as Dictionary
		return Vector2(float(d.get("x", fallback.x)), float(d.get("z", d.get("y", fallback.y))))
	return fallback


static func _to_vec3(v: Variant, fallback: Vector3) -> Vector3:
	if v is Vector3:
		return v as Vector3
	if v is Array and (v as Array).size() >= 3:
		var a: Array = v as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return fallback


static func _parse_vec4(v: Variant, fallback: Vector4) -> Vector4:
	if v is Vector4:
		return v as Vector4
	if v is Array and (v as Array).size() >= 4:
		var a: Array = v as Array
		return Vector4(float(a[0]), float(a[1]), float(a[2]), float(a[3]))
	if v is Dictionary:
		var d: Dictionary = v as Dictionary
		var p: Vector2 = _to_vec2(d.get("position_xz", Vector2(float(d.get("x", 0.0)), float(d.get("z", 0.0)))), Vector2.ZERO)
		return Vector4(p.x, p.y, float(d.get("amplitude", d.get("z", 0.0))), float(d.get("age_s", d.get("radius_m", d.get("w", 0.0)))))
	return fallback


static func _parse_wake_vec4(v: Variant) -> Vector4:
	if v is Vector4:
		return v as Vector4
	if v is Array and (v as Array).size() >= 4:
		var a: Array = v as Array
		return Vector4(float(a[0]), float(a[1]), float(a[2]), float(a[3]))
	if v is Dictionary:
		var d: Dictionary = v as Dictionary
		var p: Vector2 = _to_vec2(d.get("position_xz", d.get("pos_xz", Vector2.ZERO)), Vector2.ZERO)
		var hdg: float = float(d.get("heading_rad", deg_to_rad(float(d.get("heading_deg", 0.0)))))
		var spd: float = maxf(float(d.get("speed_mps", d.get("w", 0.0))), 0.0)
		return Vector4(p.x, p.y, hdg, spd)
	return Vector4.ZERO


static func _parse_point_list_xz(raw: Variant) -> Array[Vector2]:
	var out: Array[Vector2] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if item is Vector2:
			out.append(item as Vector2)
		elif item is Array and (item as Array).size() >= 2:
			var a: Array = item as Array
			out.append(Vector2(float(a[0]), float(a[1])))
	return out


static func _parse_depth_profile(raw: Variant) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if raw is Array:
		for item: Variant in (raw as Array):
			if item is Dictionary:
				var d: Dictionary = item as Dictionary
				out.append({
					"dist": float(d.get("distanceFromShoreM", d.get("distance_from_shore_m", 0.0))),
					"seabed_y": float(d.get("seabedYM", d.get("seabed_y_m", -0.25))),
					"flow_speed": float(d.get("flowSpeedMps", d.get("flow_speed_mps", 0.15))),
				})
	if out.size() < 2:
		out = [
			{"dist": 0.0, "seabed_y": -0.25, "flow_speed": 0.12},
			{"dist": 12.0, "seabed_y": -1.8, "flow_speed": 0.22},
			{"dist": 48.0, "seabed_y": -4.2, "flow_speed": 0.35},
			{"dist": 140.0, "seabed_y": -6.0, "flow_speed": 0.42},
		]
	out.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return float(a["dist"]) < float(b["dist"]))
	return out


static func _parse_poly_features(raw: Variant, camel_k: String, snake_k: String, default_depth: float) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var poly: Array[Vector2] = _parse_point_list_xz(d.get("polygonXZ", d.get("polygon_xz", [])))
		if poly.size() >= 3:
			out.append({
				"id": str(d.get("id", "")),
				"polygon": poly,
				"deck_y_m": float(d.get("deckYM", d.get("deck_y_m", 2.0))),
				"berth_depth_m": float(d.get(camel_k, d.get(snake_k, default_depth))),
			})
	return out


static func _parse_beach_features(raw: Variant) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var poly: Array[Vector2] = _parse_point_list_xz(d.get("polygonXZ", d.get("polygon_xz", [])))
		if poly.size() >= 3:
			out.append({
				"polygon": poly,
				"target_seabed_y_m": float(d.get("targetSeabedYM", d.get("target_seabed_y_m", -0.55))),
				"transition_width_m": maxf(float(d.get("transitionWidthM", d.get("transition_width_m", 16.0))), 1.0),
			})
	return out


static func _parse_bridge_features(raw: Variant) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var f3: Vector3 = _to_vec3(d.get("fromXYZ", d.get("from_xyz", Vector3.ZERO)), Vector3.ZERO)
		var t3: Vector3 = _to_vec3(d.get("toXYZ", d.get("to_xyz", Vector3.ZERO)), Vector3.ZERO)
		out.append({
			"min_x": minf(f3.x, t3.x),
			"max_x": maxf(f3.x, t3.x),
			"mid_z": 0.5 * (f3.z + t3.z),
			"width_m": float(d.get("widthM", d.get("width_m", 12.0))),
		})
	return out


static func _parse_launch_steps(raw: Variant) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var t3: Vector3 = _to_vec3(d.get("toXYZ", d.get("to_xyz", Vector3.ZERO)), Vector3.ZERO)
		out.append({
			"to_xz": Vector2(t3.x, t3.z),
			"submerged_toe_y_m": float(d.get("submergedToeYM", d.get("submerged_toe_y_m", -0.75))),
		})
	return out


static func _parse_inflows(raw: Variant) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var pos: Vector2 = _to_vec2(d.get("positionXZ", d.get("position_xz", Vector2.ZERO)), Vector2.ZERO)
		var fdir: Vector2 = _to_vec2(d.get("flowDirectionXZ", d.get("flow_direction_xz", Vector2(0.0, 1.0))), Vector2(0.0, 1.0))
		if fdir.length_squared() > 1e-6:
			fdir = fdir.normalized()
		else:
			fdir = Vector2(0.0, 1.0)
		out.append({
			"position_xz": pos,
			"flow_dir_xz": fdir,
			"channel_width_m": maxf(float(d.get("channelWidthM", d.get("channel_width_m", 16.0))), 2.0),
			"flow_speed_mps": maxf(float(d.get("flowSpeedMps", d.get("flow_speed_mps", 0.5))), 0.0),
			"scour_depth_m": maxf(float(d.get("scourDepthM", d.get("scour_depth_m", 2.5))), 0.5),
		})
	return out


static func _interpolate_depth_profile(profile: Array[Dictionary], offshore_dist: float) -> Vector2:
	var d: float = maxf(offshore_dist, 0.0)
	if d <= float(profile[0]["dist"]):
		return Vector2(float(profile[0]["seabed_y"]), float(profile[0]["flow_speed"]))
	for i: int in range(profile.size() - 1):
		var a: Dictionary = profile[i]
		var b: Dictionary = profile[i + 1]
		var da: float = float(a["dist"])
		var db: float = float(b["dist"])
		if d <= db:
			var t: float = _smoothstep(0.0, 1.0, clampf((d - da) / maxf(db - da, 1e-5), 0.0, 1.0))
			return Vector2(
				lerpf(float(a["seabed_y"]), float(b["seabed_y"]), t),
				lerpf(float(a["flow_speed"]), float(b["flow_speed"]), t)
			)
	var last: Dictionary = profile[profile.size() - 1]
	return Vector2(float(last["seabed_y"]), float(last["flow_speed"]))


static func _sample_shoreline_z_at_x(sorted_poly: Array[Vector2], x: float) -> float:
	if sorted_poly.is_empty():
		return -280.0
	if x <= sorted_poly[0].x:
		return sorted_poly[0].y
	for i: int in range(sorted_poly.size() - 1):
		var a: Vector2 = sorted_poly[i]
		var b: Vector2 = sorted_poly[i + 1]
		if x <= b.x:
			var dx: float = b.x - a.x
			if absf(dx) <= 1e-6:
				return a.y
			var t: float = clampf((x - a.x) / dx, 0.0, 1.0)
			return lerpf(a.y, b.y, t)
	return sorted_poly[sorted_poly.size() - 1].y


static func _point_to_segment_dist(p: Vector2, a: Vector2, b: Vector2) -> float:
	var ab: Vector2 = b - a
	var len_sq: float = ab.length_squared()
	if len_sq <= 1e-8:
		return p.distance_to(a)
	var t: float = clampf((p - a).dot(ab) / len_sq, 0.0, 1.0)
	return p.distance_to(a + ab * t)


static func _point_to_polyline_dist(p: Vector2, poly: Array[Vector2]) -> float:
	var best: float = INF
	for i: int in range(poly.size() - 1):
		best = minf(best, _point_to_segment_dist(p, poly[i], poly[i + 1]))
	return best


static func _point_to_polygon_boundary_dist(p: Vector2, poly: Array[Vector2]) -> float:
	var n: int = poly.size()
	if n < 2:
		return INF
	var best: float = INF
	for i: int in range(n):
		best = minf(best, _point_to_segment_dist(p, poly[i], poly[(i + 1) % n]))
	return best


static func _point_in_polygon(p: Vector2, poly: Array[Vector2]) -> bool:
	var n: int = poly.size()
	if n < 3:
		return false
	var inside: bool = false
	var j: int = n - 1
	for i: int in range(n):
		var pi: Vector2 = poly[i]
		var pj: Vector2 = poly[j]
		if ((pi.y > p.y) != (pj.y > p.y)):
			var x_cross: float = (pj.x - pi.x) * (p.y - pi.y) / (pj.y - pi.y) + pi.x
			if p.x < x_cross:
				inside = not inside
		j = i
	return inside


static func _bilerp(arr: PackedFloat32Array, i00: int, i10: int, i01: int, i11: int, tx: float, tz: float) -> float:
	var a: float = arr[i00] + (arr[i10] - arr[i00]) * tx
	var b: float = arr[i01] + (arr[i11] - arr[i01]) * tx
	return a + (b - a) * tz


static func _smoothstep(edge0: float, edge1: float, x: float) -> float:
	if edge1 <= edge0:
		return 1.0 if x >= edge1 else 0.0
	var t: float = clampf((x - edge0) / (edge1 - edge0), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


## Bind the registered SeedFluidExchangeNode and read its first committed frame.
## The source remains authoritative. This renderer never calls a mutation method.
func attach_fluid_exchange_view(parent: Node3D, source: Node) -> bool:
	if not is_instance_valid(parent) or not is_instance_valid(source):
		return false
	if not source.has_method("get_fluid_frame_json"):
		return false
	detach_fluid_exchange_view()
	_live_root = Node3D.new()
	_live_root.name = "LiveFluidExchange"
	parent.add_child(_live_root)
	_live_root.top_level = true
	_live_root.transform = Transform3D.IDENTITY
	_live_source = source
	if not _refresh_live_frame(0.0, false):
		detach_fluid_exchange_view()
		return false
	return true


func detach_fluid_exchange_view() -> void:
	if is_instance_valid(_live_root):
		_live_root.free()
	_live_root = null
	_live_source = null
	_live_patches.clear()
	_live_fog.clear()
	_live_sites.clear()
	_live_plumes.clear()
	_live_cursor = 0
	_live_cause = 0
	_live_time = 0.0


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		if is_instance_valid(_live_root):
			_live_root.free()


func refresh_fluid_exchange_view(delta_s: float = 0.0) -> bool:
	return _refresh_live_frame(delta_s, true)


func _refresh_live_frame(delta_s: float, dispatch_events: bool) -> bool:
	if not is_instance_valid(_live_source):
		detach_fluid_exchange_view()
		return false
	if not is_instance_valid(_live_root) or not is_finite(delta_s):
		return false
	var response: Variant = JSON.parse_string(_live_source.call("get_fluid_frame_json", _live_cursor))
	if not (response is Dictionary) or not response.get("ok", false):
		return false
	var frame: Dictionary = response["value"]
	if int(frame["causalId"]) < _live_cause:
		return false
	_live_time += maxf(delta_s, 0.0)
	_live_cause = int(frame["causalId"])
	_live_cursor = int(frame["cursor"])
	_live_sites = frame["sites"]
	var events: Array = frame["events"] if dispatch_events else []
	for event: Dictionary in events:
		var effect: Dictionary = event["effect"]
		if effect["kind"] == "surfaceWater":
			var reaction: Dictionary = effect["reaction"]
			if int(reaction["steamMg"]) > 0:
				_queue_steam(event, effect)
	# Publish after applying the entire frame so event handlers can query the updated view.
	_apply_live_view()
	for event: Dictionary in events:
		fluid_chemistry_event.emit(event)
	return true


## Keep this visual snapshot together with the opaque native snapshot.
## Fog evolution uses the restored clock and event start times.
func export_fluid_view_snapshot() -> Dictionary:
	return {
		"schema": 1,
		"cursor": _live_cursor,
		"causal_id": _live_cause,
		"time_s": _live_time,
		"sites": _live_sites.duplicate(true),
		"plumes": _live_plumes.duplicate(true),
	}


func restore_fluid_view_snapshot(snapshot: Dictionary) -> bool:
	if not is_instance_valid(_live_root) or not is_instance_valid(_live_source):
		return false
	if snapshot.get("schema") != 1 or not (snapshot.get("sites") is Array) or not (snapshot.get("plumes") is Array):
		return false
	var cursor := int(snapshot.get("cursor", -1))
	var time_s := float(snapshot.get("time_s", -1.0))
	if cursor < 0 or not is_finite(time_s) or time_s < 0.0:
		return false
	var response: Variant = JSON.parse_string(_live_source.call("get_fluid_frame_json", cursor))
	if not (response is Dictionary) or not response.get("ok", false):
		return false
	var frame: Dictionary = response["value"]
	if int(frame["cursor"]) != cursor or int(frame["causalId"]) != int(snapshot.get("causal_id", -1)):
		return false
	if frame["sites"] != snapshot["sites"]:
		return false
	for plume: Variant in snapshot["plumes"]:
		if not (plume is Dictionary) or not (plume.get("position") is Array):
			return false
		if plume["position"].size() != 3 or not plume.has("event") or not plume.has("mass_mg") or not plume.has("start_s"):
			return false
	_live_cursor = cursor
	_live_cause = int(frame["causalId"])
	_live_time = time_s
	_live_sites = frame["sites"]
	_live_plumes = snapshot["plumes"].duplicate(true)
	_apply_live_view()
	return true


func _queue_steam(event: Dictionary, effect: Dictionary) -> void:
	var origin: Array = effect["position"].duplicate()
	for site: Dictionary in _live_sites:
		if site["id"] == effect["site"]:
			origin[1] = site["surfaceYM"]
			break
	_live_plumes.append({
		"event": int(event["cursor"]),
		"position": origin,
		"mass_mg": int(effect["reaction"]["steamMg"]),
		"start_s": _live_time,
	})


func _apply_live_view() -> void:
	var active_sites: Dictionary = {}
	for site: Dictionary in _live_sites:
		var id: String = site["id"]
		if float(site["liquidMg"]) <= 0.0:
			continue
		active_sites[id] = true
		var patch: MeshInstance3D = _live_patches.get(id)
		if not is_instance_valid(patch):
			patch = _create_live_patch(site)
			_live_patches[id] = patch
		_update_live_patch(patch, site)

	for id: String in _live_patches.keys():
		if not active_sites.has(id):
			var patch: MeshInstance3D = _live_patches[id]
			if is_instance_valid(patch):
				patch.free()
			_live_patches.erase(id)

	var active_events: Dictionary = {}
	var plumes: Array = []
	for record: Dictionary in _live_plumes:
		var age: float = _live_time - float(record["start_s"])
		if age >= 2.0:
			continue
		var key: int = int(record["event"])
		plumes.append(record)
		active_events[key] = true
		var plume: FogVolume = _live_fog.get(key)
		if not is_instance_valid(plume):
			plume = FogVolume.new()
			plume.shape = RenderingServer.FOG_VOLUME_SHAPE_ELLIPSOID
			plume.material = FogMaterial.new()
			_live_root.add_child(plume)
			_live_fog[key] = plume
		var strength := clampf(sqrt(float(record["mass_mg"]) / 50000.0), 0.05, 3.0)
		var radius := strength * (0.25 + 0.45 * age)
		plume.size = Vector3(radius, radius * 1.8, radius)
		plume.position = _live_vector(record["position"]) + Vector3.UP * (radius * 0.5 + age * 0.4)
		var fog: FogMaterial = plume.material as FogMaterial
		fog.density = strength * (1.0 - age / 2.0)
		fog.albedo = Color(0.8, 0.85, 0.87)
	_live_plumes = plumes
	for key: int in _live_fog.keys():
		if not active_events.has(key):
			var plume: FogVolume = _live_fog[key]
			if is_instance_valid(plume):
				plume.free()
			_live_fog.erase(key)


func _create_live_patch(site: Dictionary) -> MeshInstance3D:
	var geometry := PlaneMesh.new()
	var extent: Array = site["sizeXz"]
	geometry.size = Vector2(float(extent[0]), float(extent[1]))
	geometry.subdivide_width = 3
	geometry.subdivide_depth = 3
	var patch := MeshInstance3D.new()
	patch.mesh = geometry
	patch.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	patch.set_meta("fluid_site", site["id"])
	var material := ShaderMaterial.new()
	material.shader = load(RIVER_SURFACE_SHADER_PATH) as Shader
	material.set_shader_parameter("mpm_seam_edge_x", -1.0e8)
	material.set_shader_parameter("use_bathymetry_domain", true)
	material.set_shader_parameter("domain_size_xz", geometry.size)
	patch.material_override = material
	_live_root.add_child(patch)
	return patch


func _update_live_patch(patch: MeshInstance3D, site: Dictionary) -> void:
	var material: ShaderMaterial = patch.material_override as ShaderMaterial
	material.set_shader_parameter("wave_time", _live_time)
	if patch.get_meta("site_sample", {}) == site:
		return
	patch.set_meta("site_sample", site)
	var origin := _live_vector(site["position"])
	var depth: float = site["depthM"]
	patch.position = Vector3(origin.x, float(site["surfaceYM"]), origin.z)
	var extent: Array = site["sizeXz"]
	var size := Vector2(float(extent[0]), float(extent[1]))
	material.set_shader_parameter("domain_origin_xz", Vector2(origin.x, origin.z) - size * 0.5)
	material.set_shader_parameter("ripple_amplitude", minf(depth * 0.12, 0.025))
	var velocity: Dictionary = site["velocity"]
	var speed := Vector2(float(velocity["x"]), float(velocity["z"]))
	var wetness: float = site["wetness"]
	var foam: float = site["foam"]
	_write_live_texel(material, "swe_height_tex", Color(0.0, depth, 0.0, 0.0))
	_write_live_texel(material, "swe_vel_tex", Color(speed.x, speed.y, 0.0, 0.0))
	_write_live_texel(material, "bathymetry_depth_tex", Color(depth, origin.y, 0.0, wetness))
	_write_live_texel(material, "shoreline_foam_tex", Color(0.0, 0.0, foam, 0.0))
	material.set_shader_parameter("shallow_tint", Color(0.16, 0.56, 0.58).darkened(wetness * 0.2))


func _write_live_texel(material: ShaderMaterial, parameter: StringName, value: Color) -> void:
	var image := Image.create(1, 1, false, Image.FORMAT_RGBAF)
	image.set_pixel(0, 0, value)
	var texture: ImageTexture = material.get_shader_parameter(parameter) as ImageTexture
	if texture == null:
		material.set_shader_parameter(parameter, ImageTexture.create_from_image(image))
	else:
		texture.update(image)


static func _live_vector(values: Array) -> Vector3:
	return Vector3(float(values[0]), float(values[1]), float(values[2]))


# ------------------------------------------------------------------------------
# Wilderness Water Continuity (Pooled Multi-Archetype Shaders, Zero Recompile)
# ------------------------------------------------------------------------------

static func get_wilderness_water_archetypes() -> Array[String]:
	return WILDERNESS_WATER_ARCHETYPES.duplicate()


static func classify_stamp_water_archetype(stamp_id: String) -> String:
	var key: String = stamp_id.strip_edges()
	if WILDERNESS_STAMP_WATER_MAP.has(key):
		return str(WILDERNESS_STAMP_WATER_MAP[key])
	return ""


static func resolve_wilderness_water_archetype(archetype_or_stamp_id: String) -> String:
	var clean: String = archetype_or_stamp_id.strip_edges()
	if WILDERNESS_WATER_PROFILES.has(clean):
		return clean
	if WILDERNESS_STAMP_WATER_MAP.has(clean):
		return str(WILDERNESS_STAMP_WATER_MAP[clean])
	var low: String = clean.to_lower()
	if WILDERNESS_WATER_PROFILES.has(low):
		return low
	if low.contains("hotspring") or low.contains("hot_spring") or low.contains("mud_spring") or low.contains("mud_pot"):
		return "alpine_hot_spring"
	if low.contains("oasis"):
		return "desert_oasis_pond"
	if low.contains("karst") or low.contains("mirror_still") or low.contains("eddy_cobble") or low.contains("vent_cold"):
		return "karst_echo_basin"
	if low.contains("marsh") or low.contains("fen") or low.contains("reed") or low.contains("conch") or low.contains("shoal"):
		return "marsh_fen_pool"
	if low.contains("temperate_river") or low.contains("river"):
		return "temperate_river"
	if low.contains("brook") or low.contains("stream") or low.contains("creek") or low.contains("crossing"):
		return "brook_crossing"
	if low.contains("waterfall") or low.contains("cascade") or low.contains("fount") or low.contains("upflow"):
		return "waterfall_cascade"
	return "alpine_hot_spring"


static func get_wilderness_water_profile(archetype_or_stamp_id: String) -> Dictionary:
	var arch: String = resolve_wilderness_water_archetype(archetype_or_stamp_id)
	return (WILDERNESS_WATER_PROFILES[arch] as Dictionary).duplicate(true)


## Reads cached lightweight `godot/data/local_stamps_meta.v1.json` (with fallback to
## `local_stamps_v1.json`) bounds for a given stamp ID if present.
static func _lookup_local_stamp_bounds_xz(stamp_id: String, stamps_path: String = LOCAL_STAMPS_V1_PATH) -> Vector2:
	if stamp_id.is_empty():
		return Vector2.ZERO
	var effective_path: String = stamps_path
	if stamps_path == LOCAL_STAMPS_V1_PATH and FileAccess.file_exists(LOCAL_STAMPS_META_V1_PATH):
		effective_path = LOCAL_STAMPS_META_V1_PATH
	if not _local_stamp_bounds_cache.has(effective_path):
		var table: Dictionary = {}
		if FileAccess.file_exists(effective_path):
			var doc: Dictionary = _load_json_dict(effective_path)
			for bucket_k: String in ["wildernessEntries", "entries"]:
				var bucket: Variant = doc.get(bucket_k, {})
				if not (bucket is Dictionary):
					continue
				for k: Variant in (bucket as Dictionary).keys():
					var rec_v: Variant = (bucket as Dictionary)[k]
					if not (rec_v is Dictionary):
						continue
					var meta: Dictionary = (rec_v as Dictionary).get("metadata", {}) as Dictionary
					var bounds_raw: Variant = meta.get("boundsM", [])
					if bounds_raw is Array and (bounds_raw as Array).size() >= 3:
						var ba: Array = bounds_raw as Array
						table[str(k)] = Vector2(maxf(float(ba[0]) * 0.5, 0.8), maxf(float(ba[2]) * 0.5, 0.8))
		_local_stamp_bounds_cache[effective_path] = table
	var cached_table: Dictionary = _local_stamp_bounds_cache.get(effective_path, {}) as Dictionary
	var hit: Variant = cached_table.get(stamp_id, Vector2.ZERO)
	return hit as Vector2 if hit is Vector2 else Vector2.ZERO


## Builds strictly non-constant bathymetry, velocity, shoreline SDF & foam inputs
## for any wilderness water domain archetype or local stamp ID.
static func build_wilderness_water_domain_inputs(
	archetype_or_stamp_id: String,
	world_center: Vector3,
	options: Dictionary = {}
) -> Dictionary:
	var arch: String = resolve_wilderness_water_archetype(archetype_or_stamp_id)
	var prof: Dictionary = WILDERNESS_WATER_PROFILES[arch] as Dictionary
	var radius_xz: Vector2 = options.get("radius_xz", Vector2.ZERO) as Vector2
	if radius_xz.x <= 0.1 or radius_xz.y <= 0.1:
		var stamp_rad: Vector2 = _lookup_local_stamp_bounds_xz(archetype_or_stamp_id, str(options.get("stamps_path", LOCAL_STAMPS_V1_PATH)))
		radius_xz = stamp_rad if (stamp_rad.x > 0.1 and stamp_rad.y > 0.1) else (prof["default_radius_xz"] as Vector2)

	var grid_n: int = clampi(int(options.get("grid_resolution", 16)), 8, 64)
	var pad_x: float = radius_xz.x * 1.15
	var pad_z: float = radius_xz.y * 1.15
	var bounds: Array[float] = [
		world_center.x - pad_x,
		world_center.z - pad_z,
		world_center.x + pad_x,
		world_center.z + pad_z,
	]
	var depth_min: float = float(prof["depth_min_m"])
	var depth_max: float = float(prof["depth_max_m"])
	var flow_spd: float = float(prof["flow_speed_mps"])
	var foam_w: float = float(prof["shore_foam_distance_m"])
	var flow_dir: Vector2 = (options.get("flow_dir_xz", Vector2(0.0, 1.0)) as Vector2)
	if flow_dir.length_squared() < 1e-6:
		flow_dir = Vector2(0.0, 1.0)
	else:
		flow_dir = flow_dir.normalized()

	var total: int = grid_n * grid_n
	var depths := PackedFloat32Array()
	var seabed := PackedFloat32Array()
	var vx_arr := PackedFloat32Array()
	var vz_arr := PackedFloat32Array()
	var sdist := PackedFloat32Array()
	var sfoam := PackedFloat32Array()
	var wet := PackedFloat32Array()
	depths.resize(total)
	seabed.resize(total)
	vx_arr.resize(total)
	vz_arr.resize(total)
	sdist.resize(total)
	sfoam.resize(total)
	wet.resize(total)

	var is_channel: bool = (arch == "brook_crossing")
	for iz: int in range(grid_n):
		var nz: float = ((float(iz) + 0.5) / float(grid_n)) * 2.0 - 1.0
		for ix: int in range(grid_n):
			var nx: float = ((float(ix) + 0.5) / float(grid_n)) * 2.0 - 1.0
			var idx: int = iz * grid_n + ix
			var rim_norm: float = absf(nx) if is_channel else sqrt(nx * nx + nz * nz)
			var inside: bool = rim_norm <= 0.96
			if not inside:
				depths[idx] = 0.0
				seabed[idx] = world_center.y + 0.25
				vx_arr[idx] = 0.0
				vz_arr[idx] = 0.0
				sdist[idx] = -(rim_norm - 0.96) * maxf(radius_xz.x, radius_xz.y)
				sfoam[idx] = 0.0
				wet[idx] = 0.0
				continue

			var center_t: float = clampf(1.0 - rim_norm / 0.96, 0.0, 1.0)
			var basin_curve: float = pow(center_t, 0.78)
			var organic_ripple: float = 0.08 * sin(nx * 4.2 + nz * 3.1) * center_t
			var d_m: float = clampf(lerpf(depth_min, depth_max, basin_curve) + organic_ripple, depth_min, depth_max + 0.15)
			var shore_m: float = center_t * minf(radius_xz.x, radius_xz.y)
			var edge_foam: float = pow(clampf(1.0 - shore_m / maxf(foam_w, 0.35), 0.0, 1.0), 1.55)
			var cur_dir: Vector2 = flow_dir
			if not is_channel:
				var radial := Vector2(nx, nz)
				cur_dir = Vector2(-radial.y, radial.x).normalized() if radial.length_squared() > 1e-4 else flow_dir
			depths[idx] = d_m
			seabed[idx] = world_center.y - d_m
			vx_arr[idx] = cur_dir.x * flow_spd * (0.35 + 0.65 * center_t)
			vz_arr[idx] = cur_dir.y * flow_spd * (0.35 + 0.65 * center_t)
			sdist[idx] = shore_m
			sfoam[idx] = clampf(edge_foam, 0.0, 1.0)
			wet[idx] = 1.0

	return {
		"ok": true,
		"archetype_id": arch,
		"stamp_id": archetype_or_stamp_id if WILDERNESS_STAMP_WATER_MAP.has(archetype_or_stamp_id) else "",
		"domain_id": str(options.get("domain_id", "wild_%s" % arch)),
		"water_datum_y_m": world_center.y,
		"radius_xz": radius_xz,
		"depth_data": {
			"width": grid_n,
			"height": grid_n,
			"bounds_xz": bounds,
			"water_depth_m": depths,
			"seabed_y_m": seabed,
			"water_datum_y_m": world_center.y,
			"max_absorption_depth_m": float(prof["max_absorption_depth_m"]),
			"caustics_strength": float(prof["caustic_strength"]),
		},
		"velocity_data": {
			"velocity_x_mps": vx_arr,
			"velocity_z_mps": vz_arr,
		},
		"shoreline_data": {
			"bounds_xz": bounds,
			"shore_distance_m": sdist,
			"foam_01": sfoam,
			"wet_mask": wet,
			"foam_width_m": foam_w,
		},
		"wakes_data": {
			"sim_time": float(options.get("sim_time", 0.0)),
			"wakes": [],
		},
	}


## Generates a subdivided wilderness basin, brook ribbon, or volumetric waterfall curtain
## `ArrayMesh` encoding non-constant bathymetry (`UV2.x`), shoreline SDF (`UV2.y`), and
## foam/wetness/feathering (`COLOR`) so any tile shares a pooled `ShaderMaterial` cleanly.
static func build_wilderness_water_mesh(
	archetype_or_stamp_id: String,
	radius_xz: Vector2 = Vector2.ZERO,
	water_y_m: float = 0.0,
	options: Dictionary = {}
) -> ArrayMesh:
	var arch: String = resolve_wilderness_water_archetype(archetype_or_stamp_id)
	var prof: Dictionary = WILDERNESS_WATER_PROFILES[arch] as Dictionary
	var eff_rad: Vector2 = radius_xz if (radius_xz.x > 0.1 and radius_xz.y > 0.1) else (prof["default_radius_xz"] as Vector2)
	var depth_min: float = float(prof["depth_min_m"])
	var depth_max: float = float(prof["depth_max_m"])
	var foam_w: float = maxf(float(prof["shore_foam_distance_m"]), 0.35)
	var mesh_kind: String = str(options.get("mesh_kind", str(prof["shader_role"])))

	var pos := PackedVector3Array()
	var nrm := PackedVector3Array()
	var uv := PackedVector2Array()
	var uv2 := PackedVector2Array()
	var col := PackedColorArray()
	var idx := PackedInt32Array()

	if mesh_kind == "waterfall":
		# Thick volumetric 3D cascade curtain driven by `seed_waterfall_volume.gdshader`
		var drop_h: float = maxf(float(options.get("drop_height_m", prof.get("drop_height_m", 6.0))), 1.5)
		var width_m: float = maxf(eff_rad.x * 1.15, 1.4)
		var thick_m: float = clampf(float(prof.get("curtain_thickness_m", 0.82)), 0.5, 1.2)
		var segs_x: int = 8
		var segs_y: int = 12
		for side: int in [-1, 1]:
			var base_v: int = pos.size()
			var nz_sign: float = float(side)
			for iy: int in range(segs_y + 1):
				var ty: float = float(iy) / float(segs_y)
				var y_v: float = water_y_m + (1.0 - ty) * drop_h
				var z_curve: float = sin(ty * PI * 0.65) * 0.45 + nz_sign * thick_m * 0.5
				for ix: int in range(segs_x + 1):
					var tx: float = float(ix) / float(segs_x)
					var x_v: float = (tx - 0.5) * width_m
					pos.append(Vector3(x_v, y_v, z_curve))
					nrm.append(Vector3(0.0, 0.18 * (1.0 - ty), nz_sign).normalized())
					uv.append(Vector2(tx, ty))
					uv2.append(Vector2(lerpf(depth_min, depth_max, ty), (1.0 - ty) * drop_h))
					col.append(Color(1.0 - ty * 0.25, ty, 1.0, 1.0))
			for iy: int in range(segs_y):
				for ix: int in range(segs_x):
					var i00: int = base_v + iy * (segs_x + 1) + ix
					var i10: int = i00 + 1
					var i01: int = i00 + (segs_x + 1)
					var i11: int = i01 + 1
					if side > 0:
						idx.append_array([i00, i10, i11, i00, i11, i01])
					else:
						idx.append_array([i00, i11, i10, i00, i01, i11])
	elif mesh_kind == "river":
		# Subdivided brook crossing strip with shallow riffle banks and deeper thalweg center
		var nx_segs: int = 10
		var nz_segs: int = 12
		for iz: int in range(nz_segs + 1):
			var tz: float = float(iz) / float(nz_segs)
			var z_v: float = lerpf(-eff_rad.y, eff_rad.y, tz)
			var meander_x: float = sin(tz * PI) * eff_rad.x * 0.12
			for ix: int in range(nx_segs + 1):
				var tx: float = float(ix) / float(nx_segs)
				var u_lat: float = tx * 2.0 - 1.0
				var x_v: float = meander_x + u_lat * eff_rad.x
				var bank_t: float = clampf(1.0 - absf(u_lat), 0.0, 1.0)
				var d_m: float = lerpf(depth_min, depth_max, pow(bank_t, 0.85))
				var shore_dist: float = bank_t * eff_rad.x
				var bank_foam: float = pow(clampf(1.0 - shore_dist / foam_w, 0.0, 1.0), 1.45)
				var stone_contact: float = 0.65 * exp(-pow((tz - 0.5) * 4.5, 2.0)) * (0.45 + 0.55 * bank_t)
				var edge_fade: float = clampf(0.30 + 0.70 * smoothstep(0.0, 0.22, bank_t), 0.24, 1.0)
				pos.append(Vector3(x_v, water_y_m, z_v))
				nrm.append(Vector3.UP)
				uv.append(Vector2(tx, tz))
				uv2.append(Vector2(d_m, shore_dist))
				col.append(Color(bank_foam, clampf(stone_contact, 0.0, 1.0), 1.0 - bank_t * 0.4, edge_fade))
		for iz: int in range(nz_segs):
			for ix: int in range(nx_segs):
				var i00: int = iz * (nx_segs + 1) + ix
				var i10: int = i00 + 1
				var i01: int = i00 + (nx_segs + 1)
				var i11: int = i01 + 1
				idx.append_array([i00, i10, i11, i00, i11, i01])
	else:
		# Subdivided concentric wilderness basin (alpine hot spring, oasis pond, karst basin, marsh fen, plunge pool)
		var rings: int = clampi(int(options.get("radial_rings", 6)), 3, 12)
		var segs: int = clampi(int(options.get("angular_segments", 24)), 12, 48)
		var min_r: float = minf(eff_rad.x, eff_rad.y)
		# Center vertex
		pos.append(Vector3(0.0, water_y_m, 0.0))
		nrm.append(Vector3.UP)
		uv.append(Vector2(0.5, 0.5))
		uv2.append(Vector2(depth_max, min_r))
		col.append(Color(0.0, 0.0, 0.4, 1.0))

		for ir: int in range(1, rings + 1):
			var rt: float = float(ir) / float(rings)
			var center_t: float = 1.0 - rt
			var d_m: float = lerpf(depth_min, depth_max, pow(center_t, 0.78))
			var shore_dist: float = center_t * min_r
			var shore_foam: float = pow(clampf(1.0 - shore_dist / foam_w, 0.0, 1.0), 1.55)
			var edge_fade: float = clampf(0.28 + 0.72 * smoothstep(0.0, 0.26, center_t), 0.24, 1.0)
			for ia: int in range(segs):
				var ang: float = float(ia) * TAU / float(segs)
				var rim_mod: float = 1.0 + 0.06 * sin(ang * 3.0 + 0.7) * rt
				var vx: float = cos(ang) * eff_rad.x * rt * rim_mod
				var vz: float = sin(ang) * eff_rad.y * rt * rim_mod
				pos.append(Vector3(vx, water_y_m, vz))
				nrm.append(Vector3.UP)
				uv.append(Vector2(0.5 + cos(ang) * 0.5 * rt, 0.5 + sin(ang) * 0.5 * rt))
				uv2.append(Vector2(d_m, shore_dist))
				col.append(Color(shore_foam, shore_foam * 0.45, 0.55 + 0.45 * rt, edge_fade))

		for ia: int in range(segs):
			var next_a: int = (ia + 1) % segs
			idx.append_array([0, 1 + next_a, 1 + ia])
		for ir: int in range(1, rings):
			var ring_a: int = 1 + (ir - 1) * segs
			var ring_b: int = 1 + ir * segs
			for ia: int in range(segs):
				var next_a: int = (ia + 1) % segs
				var a0: int = ring_a + ia
				var a1: int = ring_a + next_a
				var b0: int = ring_b + ia
				var b1: int = ring_b + next_a
				idx.append_array([a0, a1, b1, a0, b1, b0])

	var mesh := ArrayMesh.new()
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = pos
	arrays[Mesh.ARRAY_NORMAL] = nrm
	arrays[Mesh.ARRAY_TEX_UV] = uv
	arrays[Mesh.ARRAY_TEX_UV2] = uv2
	arrays[Mesh.ARRAY_COLOR] = col
	arrays[Mesh.ARRAY_INDEX] = idx
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _get_or_load_wilderness_shader(shader_path: String) -> Shader:
	if _wilderness_shader_cache.has(shader_path):
		return _wilderness_shader_cache[shader_path] as Shader
	var sh: Shader = ResourceLoader.load(shader_path) as Shader
	if sh != null:
		_wilderness_shader_cache[shader_path] = sh
		_wilderness_shader_loads += 1
	return sh


## Returns a shared pooled `ShaderMaterial` for the requested wilderness water archetype
## or local stamp ID, guaranteeing zero per-tile shader recompilation across the continent.
func get_pooled_wilderness_material(
	archetype_or_stamp_id: String,
	shader_role_override: String = ""
) -> ShaderMaterial:
	var arch: String = resolve_wilderness_water_archetype(archetype_or_stamp_id)
	var prof: Dictionary = WILDERNESS_WATER_PROFILES[arch] as Dictionary
	var role: String = shader_role_override.strip_edges().to_lower()
	if role.is_empty():
		role = str(prof["shader_role"])
	var pool_key: String = "%s::%s" % [arch, role]
	if _wilderness_material_pool.has(pool_key):
		_wilderness_pool_hits += 1
		return _wilderness_material_pool[pool_key] as ShaderMaterial

	_wilderness_pool_misses += 1
	var full_shader_path: String = WATER_SURFACE_SHADER_PATH
	if role == "river":
		full_shader_path = RIVER_SURFACE_SHADER_PATH
	elif role == "waterfall":
		full_shader_path = WATERFALL_VOLUME_SHADER_PATH
	var shader_path: String = full_shader_path
	if role != "waterfall" and uses_fast_water_shader_for_tier(_quality_tier):
		shader_path = WATER_SURFACE_FAST_SHADER_PATH

	var mat := ShaderMaterial.new()
	mat.shader = _get_or_load_wilderness_shader(shader_path)
	if role != "waterfall":
		mat.set_meta("water_full_shader_path", full_shader_path)
	mat.set_meta("wilderness_water_archetype", arch)
	mat.set_meta("wilderness_shader_role", role)
	mat.set_meta("wilderness_pool_key", pool_key)
	mat.set_meta("is_water_surface", true)

	if role == "waterfall":
		mat.set_shader_parameter("curtain_thickness_m", float(prof.get("curtain_thickness_m", 0.82)))
		mat.set_shader_parameter("fall_speed_mps", float(prof.get("fall_speed_mps", 8.4)))
		mat.set_shader_parameter("drop_height_m", float(prof.get("drop_height_m", 6.0)))
		mat.set_shader_parameter("aeration_core_strength", float(prof.get("aeration_core_strength", 1.05)))
		mat.set_shader_parameter("plunge_mist_height_01", float(prof.get("plunge_mist_height_01", 0.32)))
		mat.set_shader_parameter("core_water_color", prof.get("core_water_color", Color(0.14, 0.50, 0.64, 1.0)))
		mat.set_shader_parameter("deep_vein_color", prof.get("deep_vein_color", Color(0.05, 0.22, 0.38, 1.0)))
		mat.set_shader_parameter("aerated_foam_color", prof.get("aerated_foam_color", Color(0.92, 0.97, 1.0, 1.0)))
		mat.set_shader_parameter("mist_collar_color", prof.get("mist_collar_color", Color(0.86, 0.94, 0.99, 1.0)))
		mat.set_shader_parameter("discharge_rate", 1.0)
		mat.set_shader_parameter("contact_mist_intensity", 0.88)
		mat.set_shader_parameter("splash_spray_intensity", 0.82)
		register_waterfall_material(mat)
	elif role == "river":
		mat.set_shader_parameter("use_bathymetry_domain", false)
		mat.set_shader_parameter("use_vertex_shoreline_data", true)
		mat.set_shader_parameter("water_ior", float(prof["water_ior"]))
		mat.set_shader_parameter("absorption_coeff", prof["absorption_coeff"])
		mat.set_shader_parameter("max_absorption_depth_m", float(prof["max_absorption_depth_m"]))
		mat.set_shader_parameter("shallow_tint", prof["shallow_tint"])
		mat.set_shader_parameter("mid_teal_tint", prof["mid_teal_tint"])
		mat.set_shader_parameter("deep_tint", prof["deep_tint"])
		mat.set_shader_parameter("foam_color", prof["foam_color"])
		mat.set_shader_parameter("ripple_amplitude", float(prof["wave_amplitude_m"]))
		mat.set_shader_parameter("flow_normal_strength", float(prof["flow_normal_strength"]))
		mat.set_shader_parameter("flow_phase_speed", float(prof["flow_phase_speed"]))
		mat.set_shader_parameter("bank_foam_width_m", float(prof["shore_foam_distance_m"]))
		mat.set_shader_parameter("weir_cascade_threshold_mps", float(prof.get("weir_cascade_threshold_mps", 1.25)))
		mat.set_shader_parameter("weir_aeration_strength", float(prof.get("weir_aeration_strength", 1.15)))
		mat.set_shader_parameter("night_fresnel_cap", float(prof["night_fresnel_cap"]))
		mat.set_shader_parameter("mpm_seam_edge_x", -1.0e8)
		register_river_material(mat)
	else:
		mat.set_shader_parameter("use_bathymetry_domain", false)
		mat.set_shader_parameter("use_vertex_shoreline_data", true)
		mat.set_shader_parameter("water_ior", float(prof["water_ior"]))
		mat.set_shader_parameter("absorption_coeff", prof["absorption_coeff"])
		mat.set_shader_parameter("max_absorption_depth_m", float(prof["max_absorption_depth_m"]))
		mat.set_shader_parameter("shallow_tint", prof["shallow_tint"])
		mat.set_shader_parameter("mid_teal_tint", prof["mid_teal_tint"])
		mat.set_shader_parameter("deep_tint", prof["deep_tint"])
		mat.set_shader_parameter("foam_color", prof["foam_color"])
		mat.set_shader_parameter("caustic_strength", float(prof["caustic_strength"]))
		mat.set_shader_parameter("shore_foam_distance_m", float(prof["shore_foam_distance_m"]))
		mat.set_shader_parameter("pier_foam_strength", float(prof["pier_foam_strength"]))
		mat.set_shader_parameter("wave_amplitude_m", float(prof["wave_amplitude_m"]))
		mat.set_shader_parameter("night_fresnel_cap", float(prof["night_fresnel_cap"]))
		register_water_material(mat)

	_wilderness_material_pool[pool_key] = mat
	_push_reflection_uniforms()
	_push_lighting_uniforms()
	return mat


## Binds a continuous wilderness water domain (alpine hot spring, desert oasis pond,
## karst echo basin, marsh fen pool, brook crossing, or waterfall cascade) sharing
## pooled ShaderMaterials with zero per-tile shader recompilation.
func bind_wilderness_water_domain(
	domain_id: String,
	archetype_or_stamp_id: String,
	world_center: Vector3,
	options: Dictionary = {}
) -> Dictionary:
	var clean_id: String = domain_id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "error": "empty_wilderness_domain_id"}

	if _wilderness_domains.has(clean_id):
		unbind_wilderness_water_domain(clean_id)

	var arch: String = resolve_wilderness_water_archetype(archetype_or_stamp_id)
	var prof: Dictionary = WILDERNESS_WATER_PROFILES[arch] as Dictionary
	var primary_role: String = str(prof["shader_role"])
	var primary_mat: ShaderMaterial = get_pooled_wilderness_material(arch, primary_role)
	var plunge_mat: ShaderMaterial = null
	if bool(prof.get("plunge_pool_enabled", false)):
		plunge_mat = get_pooled_wilderness_material(arch, "water")

	var radius_xz: Vector2 = options.get("radius_xz", Vector2.ZERO) as Vector2
	if radius_xz.x <= 0.1 or radius_xz.y <= 0.1:
		var stamp_rad: Vector2 = _lookup_local_stamp_bounds_xz(archetype_or_stamp_id, str(options.get("stamps_path", LOCAL_STAMPS_V1_PATH)))
		radius_xz = stamp_rad if (stamp_rad.x > 0.1 and stamp_rad.y > 0.1) else (prof["default_radius_xz"] as Vector2)

	var mounted_nodes: Array[Node3D] = []
	var parent_node: Node3D = options.get("parent_node", null) as Node3D
	if parent_node != null and is_instance_valid(parent_node):
		var main_mesh: ArrayMesh = build_wilderness_water_mesh(arch, radius_xz, 0.0, options)
		var mi := MeshInstance3D.new()
		mi.name = "WildWater_%s" % clean_id.validate_node_name()
		mi.mesh = main_mesh
		mi.material_override = primary_mat
		mi.position = world_center
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.set_meta("wilderness_domain_id", clean_id)
		mi.set_meta("wilderness_water_archetype", arch)
		mi.set_meta("stamp_id", archetype_or_stamp_id if WILDERNESS_STAMP_WATER_MAP.has(archetype_or_stamp_id) else "")
		mi.set_meta("pooled_material_key", str(primary_mat.get_meta("wilderness_pool_key", "")))
		parent_node.add_child(mi)
		mounted_nodes.append(mi)

		if plunge_mat != null:
			var pool_mesh: ArrayMesh = build_wilderness_water_mesh(arch, radius_xz * 1.15, 0.0, {"mesh_kind": "water"})
			var pmi := MeshInstance3D.new()
			pmi.name = "WildWaterPlunge_%s" % clean_id.validate_node_name()
			pmi.mesh = pool_mesh
			pmi.material_override = plunge_mat
			pmi.position = world_center
			pmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			pmi.set_meta("wilderness_domain_id", clean_id)
			pmi.set_meta("wilderness_water_archetype", arch)
			pmi.set_meta("pooled_material_key", str(plunge_mat.get_meta("wilderness_pool_key", "")))
			parent_node.add_child(pmi)
			mounted_nodes.append(pmi)

	var rec: Dictionary = {
		"domain_id": clean_id,
		"archetype_id": arch,
		"stamp_id": archetype_or_stamp_id if WILDERNESS_STAMP_WATER_MAP.has(archetype_or_stamp_id) else "",
		"world_center": world_center,
		"radius_xz": radius_xz,
		"shader_role": primary_role,
		"material": primary_mat,
		"plunge_material": plunge_mat,
		"depth_range_m": float(prof["depth_max_m"]) - float(prof["depth_min_m"]),
		"mounted_nodes": mounted_nodes,
	}
	_wilderness_domains[clean_id] = rec
	return {
		"ok": true,
		"domain_id": clean_id,
		"archetype_id": arch,
		"stamp_id": str(rec["stamp_id"]),
		"shader_role": primary_role,
		"pooled_material_key": str(primary_mat.get_meta("wilderness_pool_key", "")),
		"plunge_pool_key": str(plunge_mat.get_meta("wilderness_pool_key", "")) if plunge_mat != null else "",
		"mounted_node_count": mounted_nodes.size(),
		"depth_range_m": float(rec["depth_range_m"]),
		"pool_stats": get_wilderness_pool_stats(),
		"physics_mutation_count": _physics_mutation_count,
	}


func unbind_wilderness_water_domain(domain_id: String) -> bool:
	if not _wilderness_domains.has(domain_id):
		return false
	var rec: Dictionary = _wilderness_domains[domain_id] as Dictionary
	for node_v: Variant in (rec.get("mounted_nodes", []) as Array):
		if node_v is Node3D and is_instance_valid(node_v):
			var n3: Node3D = node_v as Node3D
			if n3.get_parent() != null:
				n3.get_parent().remove_child(n3)
			n3.free()
	_wilderness_domains.erase(domain_id)
	return true


func clear_wilderness_water_domains() -> void:
	var keys: Array = _wilderness_domains.keys()
	for k_v: Variant in keys:
		unbind_wilderness_water_domain(str(k_v))
	_wilderness_domains.clear()


func get_wilderness_pool_stats() -> Dictionary:
	return {
		"archetype_count": WILDERNESS_WATER_ARCHETYPES.size(),
		"stamp_water_mappings": WILDERNESS_STAMP_WATER_MAP.size(),
		"stamp_non_water_count": LOCAL_STAMPS_NON_WATER_IDS.size(),
		"pooled_materials": _wilderness_material_pool.size(),
		"cached_shaders": _wilderness_shader_cache.size(),
		"shader_loads": _wilderness_shader_loads,
		"pool_hits": _wilderness_pool_hits,
		"pool_misses": _wilderness_pool_misses,
		"active_wilderness_domains": _wilderness_domains.size(),
		"zero_per_tile_recompilation": _wilderness_shader_loads <= 3 and _wilderness_material_pool.size() <= WILDERNESS_WATER_ARCHETYPES.size() + 1,
	}


# ------------------------------------------------------------------------------
# Track #10: Reusable River Corridor Domain & Calibrated Surface Material Factories
# ------------------------------------------------------------------------------

## Builds a complete authoritative non-constant bathymetry, signed shore distance,
## flow velocity, shore foam, pier contact foam & wake, and capillary wetness domain
## for ANY river/valley crossing, directly consumable by `bind_water_domain(...)`,
## `SeedShorelineMesh.build_render_sections(...)`, and
## `SeedShorelineMesh.build_shoreline_transition_skirt(...)`.
static func build_river_corridor_domain(river_spec: Dictionary) -> Dictionary:
	var domain_id: String = str(river_spec.get("domain_id", "river_corridor")).strip_edges()
	if domain_id.is_empty():
		domain_id = "river_corridor"

	var center_xz: Vector2 = _to_vec2(river_spec.get("center_xz", Vector2.ZERO), Vector2.ZERO)
	var axis_raw: Vector2 = _to_vec2(river_spec.get("axis_dir_xz", Vector2(0.0, 1.0)), Vector2(0.0, 1.0))
	var axis_dir: Vector2 = axis_raw.normalized() if axis_raw.length_squared() > 1e-6 else Vector2(0.0, 1.0)
	var perp_dir := Vector2(-axis_dir.y, axis_dir.x)

	var length_m: float = maxf(float(river_spec.get("length_m", 80.0)), 8.0)
	var half_width_m: float = maxf(float(river_spec.get("half_width_m", 12.0)), 2.0)
	var water_datum_y_m: float = float(river_spec.get("water_datum_y_m", 0.0))
	var max_depth_m: float = maxf(float(river_spec.get("max_depth_m", 2.8)), 0.85)
	var min_edge_depth_m: float = clampf(float(river_spec.get("min_edge_depth_m", 0.05)), 0.02, max_depth_m * 0.35)
	var flow_speed_mps: float = maxf(float(river_spec.get("flow_speed_mps", 1.15)), 0.05)
	var cell_size_m: float = clampf(float(river_spec.get("cell_size_m", 1.5)), 0.5, 8.0)
	var meander_amp_m: float = clampf(float(river_spec.get("meander_amp_m", minf(half_width_m * 0.22, 3.2))), 0.0, half_width_m * 0.65)
	var bank_margin_m: float = maxf(float(river_spec.get("bank_margin_m", maxf(half_width_m * 0.55, 4.5))), cell_size_m * 2.0)
	var shore_foam_w: float = maxf(float(river_spec.get("shore_foam_width_m", 1.65)), 0.35)
	var wet_band_w: float = maxf(float(river_spec.get("wetness_band_width_m", 2.6)), 0.5)
	var wet_rise_m: float = maxf(float(river_spec.get("wetness_rise_m", 0.38)), 0.15)
	var default_pier_r: float = maxf(float(river_spec.get("pier_radius_m", 1.35)), 0.4)

	var has_bed_sampler: bool = river_spec.has("bed_sampler") and river_spec["bed_sampler"] is Callable and (river_spec["bed_sampler"] as Callable).is_valid()
	var bed_sampler: Callable = river_spec.get("bed_sampler", Callable()) as Callable if has_bed_sampler else Callable()

	# Normalize bridge pier positions
	var piers: Array[Dictionary] = []
	var piers_raw: Variant = river_spec.get("pier_positions_xz", [])
	if piers_raw is Array:
		for item: Variant in (piers_raw as Array):
			if item is Vector2:
				piers.append({"pos": item as Vector2, "radius_m": default_pier_r})
			elif item is Array and (item as Array).size() >= 2:
				var a: Array = item as Array
				piers.append({"pos": Vector2(float(a[0]), float(a[1])), "radius_m": default_pier_r})
			elif item is Dictionary:
				var d: Dictionary = item as Dictionary
				var ppos: Vector2 = _to_vec2(d.get("position_xz", d.get("pos_xz", Vector2.ZERO)), Vector2.ZERO)
				var prad: float = maxf(float(d.get("radius_m", default_pier_r)), 0.4)
				piers.append({"pos": ppos, "radius_m": prad})

	# Compute axis-aligned world bounds covering the rotated river corridor + meander + bank margins
	var half_len: float = length_m * 0.5
	var total_half_w: float = half_width_m + meander_amp_m + bank_margin_m
	var corners: Array[Vector2] = [
		center_xz - axis_dir * half_len - perp_dir * total_half_w,
		center_xz + axis_dir * half_len - perp_dir * total_half_w,
		center_xz + axis_dir * half_len + perp_dir * total_half_w,
		center_xz - axis_dir * half_len + perp_dir * total_half_w,
	]
	var min_x: float = INF
	var min_z: float = INF
	var max_x: float = -INF
	var max_z: float = -INF
	for c: Vector2 in corners:
		min_x = minf(min_x, c.x)
		min_z = minf(min_z, c.y)
		max_x = maxf(max_x, c.x)
		max_z = maxf(max_z, c.y)

	var grid_w: int = clampi(int(ceil((max_x - min_x) / cell_size_m)), 8, 256)
	var grid_h: int = clampi(int(ceil((max_z - min_z) / cell_size_m)), 8, 256)
	var bounds: Array[float] = [
		min_x,
		min_z,
		min_x + float(grid_w) * cell_size_m,
		min_z + float(grid_h) * cell_size_m,
	]

	var total: int = grid_w * grid_h
	var depth_arr := PackedFloat32Array()
	var seabed_arr := PackedFloat32Array()
	var sdf_arr := PackedFloat32Array()
	var wet_arr := PackedFloat32Array()
	var vx_arr := PackedFloat32Array()
	var vz_arr := PackedFloat32Array()
	var sfoam_arr := PackedFloat32Array()
	var pfoam_arr := PackedFloat32Array()
	var ifoam_arr := PackedFloat32Array()
	var ao_arr := PackedFloat32Array()
	var wetness_arr := PackedFloat32Array()
	depth_arr.resize(total)
	seabed_arr.resize(total)
	sdf_arr.resize(total)
	wet_arr.resize(total)
	vx_arr.resize(total)
	vz_arr.resize(total)
	sfoam_arr.resize(total)
	pfoam_arr.resize(total)
	ifoam_arr.resize(total)
	ao_arr.resize(total)
	wetness_arr.resize(total)

	var respect_terrain_banks: bool = bool(river_spec.get("respect_terrain_banks", has_bed_sampler))
	var terrain_bed_arr := PackedFloat32Array()
	terrain_bed_arr.resize(total)
	var is_wet_arr := PackedByteArray()
	is_wet_arr.resize(total)

	for iz: int in range(grid_h):
		var wz: float = bounds[1] + (float(iz) + 0.5) * cell_size_m
		for ix: int in range(grid_w):
			var wx: float = bounds[0] + (float(ix) + 0.5) * cell_size_m
			var idx: int = iz * grid_w + ix
			var rel: Vector2 = Vector2(wx, wz) - center_xz
			var along: float = rel.dot(axis_dir)
			var across: float = rel.dot(perp_dir)

			# Organic bank meander + gentle width breathing along corridor
			var meander_off: float = (sin(along * 0.055) * 0.68 + sin(along * 0.135 + 1.1) * 0.32) * meander_amp_m
			var local_hw: float = half_width_m * (1.0 + 0.09 * sin(along * 0.08 + 0.4) + 0.04 * cos(along * 0.19 - 0.7))
			var bank_nudge: float = 0.32 * sin(along * 0.24 + (1.4 if across >= meander_off else -0.9))
			var lat_from_center: float = absf(across - meander_off)
			var shore_sd_lat: float = (local_hw + bank_nudge) - lat_from_center
			var end_sd: float = half_len - absf(along)
			var signed_sd: float = minf(shore_sd_lat, end_sd)

			var samp_y: float = INF
			if has_bed_sampler:
				var sy_v: float = float(bed_sampler.call(wx, wz))
				if is_finite(sy_v):
					samp_y = sy_v
			terrain_bed_arr[idx] = samp_y

			var cell_wet: bool = signed_sd > 0.0
			if cell_wet and respect_terrain_banks and is_finite(samp_y):
				# Clip water strictly to actual submerged terrain banks (zero tunneling inside dry hillsides!)
				cell_wet = (samp_y <= water_datum_y_m + 0.04)
			is_wet_arr[idx] = 1 if cell_wet else 0
			sdf_arr[idx] = signed_sd

	# When terrain banks clip the channel, recompute true signed lateral shore distance to real wet/dry bank contour
	if has_bed_sampler and respect_terrain_banks:
		var dist_to_dry := PackedFloat32Array()
		var dist_to_wet := PackedFloat32Array()
		dist_to_dry.resize(total)
		dist_to_wet.resize(total)
		var big_d: float = maxf(half_width_m, half_len) * 2.0 + 32.0
		for idx: int in range(total):
			if is_wet_arr[idx] != 0:
				dist_to_dry[idx] = big_d
				dist_to_wet[idx] = 0.0
			else:
				dist_to_dry[idx] = 0.0
				dist_to_wet[idx] = big_d
		# Exclude open upstream/downstream end boundary cells from acting as fake dry shore walls
		var diag_d: float = cell_size_m * 1.41421356
		for iz: int in range(grid_h):
			for ix: int in range(grid_w):
				var idx: int = iz * grid_w + ix
				var dd: float = dist_to_dry[idx]
				var dw: float = dist_to_wet[idx]
				if ix > 0:
					dd = minf(dd, dist_to_dry[idx - 1] + cell_size_m)
					dw = minf(dw, dist_to_wet[idx - 1] + cell_size_m)
				if iz > 0:
					dd = minf(dd, dist_to_dry[idx - grid_w] + cell_size_m)
					dw = minf(dw, dist_to_wet[idx - grid_w] + cell_size_m)
					if ix > 0:
						dd = minf(dd, dist_to_dry[idx - grid_w - 1] + diag_d)
						dw = minf(dw, dist_to_wet[idx - grid_w - 1] + diag_d)
					if ix + 1 < grid_w:
						dd = minf(dd, dist_to_dry[idx - grid_w + 1] + diag_d)
						dw = minf(dw, dist_to_wet[idx - grid_w + 1] + diag_d)
				dist_to_dry[idx] = dd
				dist_to_wet[idx] = dw
		for iz_r: int in range(grid_h - 1, -1, -1):
			for ix_r: int in range(grid_w - 1, -1, -1):
				var idx: int = iz_r * grid_w + ix_r
				var dd: float = dist_to_dry[idx]
				var dw: float = dist_to_wet[idx]
				if ix_r + 1 < grid_w:
					dd = minf(dd, dist_to_dry[idx + 1] + cell_size_m)
					dw = minf(dw, dist_to_wet[idx + 1] + cell_size_m)
				if iz_r + 1 < grid_h:
					dd = minf(dd, dist_to_dry[idx + grid_w] + cell_size_m)
					dw = minf(dw, dist_to_wet[idx + grid_w] + cell_size_m)
					if ix_r > 0:
						dd = minf(dd, dist_to_dry[idx + grid_w - 1] + diag_d)
						dw = minf(dw, dist_to_wet[idx + grid_w - 1] + diag_d)
					if ix_r + 1 < grid_w:
						dd = minf(dd, dist_to_dry[idx + grid_w + 1] + diag_d)
						dw = minf(dw, dist_to_wet[idx + grid_w + 1] + diag_d)
				dist_to_dry[idx] = dd
				dist_to_wet[idx] = dw
		for idx: int in range(total):
			if is_wet_arr[idx] != 0:
				sdf_arr[idx] = maxf(dist_to_dry[idx] - cell_size_m * 0.45, 0.05)
			else:
				sdf_arr[idx] = -maxf(dist_to_wet[idx] - cell_size_m * 0.45, 0.05)

	for iz: int in range(grid_h):
		var wz: float = bounds[1] + (float(iz) + 0.5) * cell_size_m
		for ix: int in range(grid_w):
			var wx: float = bounds[0] + (float(ix) + 0.5) * cell_size_m
			var idx: int = iz * grid_w + ix
			var rel: Vector2 = Vector2(wx, wz) - center_xz
			var along: float = rel.dot(axis_dir)
			var across: float = rel.dot(perp_dir)

			var meander_off: float = (sin(along * 0.055) * 0.68 + sin(along * 0.135 + 1.1) * 0.32) * meander_amp_m
			var local_hw: float = half_width_m * (1.0 + 0.09 * sin(along * 0.08 + 0.4) + 0.04 * cos(along * 0.19 - 0.7))
			var signed_sd: float = sdf_arr[idx]
			var samp_y: float = terrain_bed_arr[idx]

			if is_wet_arr[idx] != 0:
				var edge_t: float = clampf(signed_sd / maxf(local_hw * 0.75, 0.5), 0.0, 1.0)
				# Natural river cross-section: shallow pebbled shelf -> deep thalweg
				var bed_undul: float = 0.08 * sin(along * 0.21 + across * 0.33) * edge_t
				var carved_depth: float = clampf(
					lerpf(min_edge_depth_m, max_depth_m, pow(edge_t, 0.78)) + bed_undul,
					min_edge_depth_m,
					max_depth_m + 0.25
				)
				var bed_y: float = water_datum_y_m - carved_depth
				if has_bed_sampler and is_finite(samp_y):
					if respect_terrain_banks:
						bed_y = minf(samp_y, water_datum_y_m - min_edge_depth_m)
						carved_depth = maxf(water_datum_y_m - bed_y, min_edge_depth_m)
					else:
						bed_y = minf(samp_y, bed_y)
						carved_depth = maxf(water_datum_y_m - bed_y, min_edge_depth_m)

				# Directed river velocity: fastest in thalweg, calmer near pebbled banks
				var vel_profile: float = 0.38 + 0.62 * pow(edge_t, 0.55)
				var vel: Vector2 = axis_dir * (flow_speed_mps * vel_profile)

				# Bridge pier wake & contact foam rings + downstream eddy trail
				var pier_f: float = 0.0
				var pier_ao: float = 0.0
				for pier: Dictionary in piers:
					var ppos: Vector2 = pier["pos"] as Vector2
					var prad: float = float(pier["radius_m"])
					var pr_rel: Vector2 = Vector2(wx, wz) - ppos
					var p_along: float = pr_rel.dot(axis_dir)
					var p_across: float = pr_rel.dot(perp_dir)
					var radial_d: float = pr_rel.length()
					# Upstream stagnation ring + collar foam around pier masonry
					var collar_d: float = maxf(radial_d - prad, 0.0)
					var collar_f: float = exp(-collar_d * 0.95)
					# Downstream V-wake & turbulent eddy tail behind pier
					var wake_f: float = 0.0
					if p_along > 0.0 and p_along < prad * 8.5:
						var wake_hw: float = prad * (1.05 + p_along * 0.16)
						var lat_w: float = exp(-pow(absf(p_across) / maxf(wake_hw, 0.5), 2.0))
						var tail_w: float = exp(-p_along / maxf(prad * 3.8, 1.5))
						wake_f = lat_w * tail_w * 0.88
					pier_f = maxf(pier_f, clampf(maxf(collar_f, wake_f), 0.0, 1.0))
					pier_ao = maxf(pier_ao, clampf(exp(-collar_d * 0.72) * 0.68, 0.0, 0.75))
					# Subtle local streamline deflection around pier
					if radial_d < prad * 2.4 and radial_d > 1e-4:
						var side_sign: float = 1.0 if p_across >= 0.0 else -1.0
						var deflect_w: float = 1.0 - radial_d / (prad * 2.4)
						vel += perp_dir * (side_sign * flow_speed_mps * 0.35 * deflect_w)

				var bank_prox_f: float = pow(clampf(1.0 - signed_sd / shore_foam_w, 0.0, 1.0), 1.45)
				var shallow_f: float = (1.0 - clampf(carved_depth / 0.45, 0.0, 1.0)) * 0.55

				depth_arr[idx] = carved_depth
				seabed_arr[idx] = bed_y
				sdf_arr[idx] = signed_sd
				wet_arr[idx] = 1.0
				vx_arr[idx] = vel.x
				vz_arr[idx] = vel.y
				sfoam_arr[idx] = clampf(maxf(bank_prox_f, shallow_f), 0.0, 1.0)
				pfoam_arr[idx] = pier_f
				ifoam_arr[idx] = clampf(pier_f * 0.55 + clampf((flow_speed_mps - 1.0) * 0.25, 0.0, 0.45), 0.0, 1.0)
				ao_arr[idx] = pier_ao
				wetness_arr[idx] = 1.0
			else:
				var inland_d: float = -signed_sd
				# Gentle, natural asymmetric riverbank slope (~8-12 deg inner gravel bar, ~14-18 deg outer cut-bank)
				var bank_slope_tan: float = 0.16 if (across - meander_off) < 0.0 else 0.25
				var bank_h: float = 0.06 + inland_d * bank_slope_tan
				var bank_y: float = water_datum_y_m + bank_h
				if has_bed_sampler and is_finite(samp_y):
					bank_y = maxf(samp_y, water_datum_y_m + 0.06)
				var wh: float = 1.0 - _smoothstep(0.0, wet_band_w, inland_d)
				var wv: float = 1.0 - _smoothstep(0.0, wet_rise_m, maxf(bank_y - water_datum_y_m, 0.0))

				depth_arr[idx] = 0.0
				seabed_arr[idx] = bank_y
				sdf_arr[idx] = signed_sd
				wet_arr[idx] = 0.0
				vx_arr[idx] = 0.0
				vz_arr[idx] = 0.0
				sfoam_arr[idx] = 0.0
				pfoam_arr[idx] = 0.0
				ifoam_arr[idx] = 0.0
				ao_arr[idx] = 0.0
				wetness_arr[idx] = clampf(wh * wv, 0.0, 1.0)

	# Authoritative upstream & downstream seed portals on river centerline for zero-leak hydro-connectivity
	var up_off: float = (sin(-half_len * 0.72 * 0.055) * 0.68 + sin(-half_len * 0.72 * 0.135 + 1.1) * 0.32) * meander_amp_m
	var dn_off: float = (sin(half_len * 0.72 * 0.055) * 0.68 + sin(half_len * 0.72 * 0.135 + 1.1) * 0.32) * meander_amp_m
	var up_portal_pos: Vector2 = center_xz - axis_dir * (half_len * 0.72) + perp_dir * up_off
	var dn_portal_pos: Vector2 = center_xz + axis_dir * (half_len * 0.72) + perp_dir * dn_off
	var seed_portals: Array[Dictionary] = [
		{
			"id": "%s_portal_upstream" % domain_id,
			"kind": "river_inflow",
			"position_xz": [up_portal_pos.x, up_portal_pos.y],
			"water_surface_y_m": water_datum_y_m,
			"seed_radius_m": maxf(half_width_m * 0.65, cell_size_m * 2.0),
			"sluice_controlled": false,
			"sluice_open_fraction": 1.0,
		},
		{
			"id": "%s_portal_downstream" % domain_id,
			"kind": "river_outflow",
			"position_xz": [dn_portal_pos.x, dn_portal_pos.y],
			"water_surface_y_m": water_datum_y_m,
			"seed_radius_m": maxf(half_width_m * 0.65, cell_size_m * 2.0),
			"sluice_controlled": false,
			"sluice_open_fraction": 1.0,
		},
	]

	var pier_wakes: Array[Dictionary] = []
	for pi: int in range(piers.size()):
		var p_rec: Dictionary = piers[pi]
		var p_pos: Vector2 = p_rec["pos"] as Vector2
		pier_wakes.append({
			"id": "%s_pier_%02d" % [domain_id, pi],
			"kind": "pier",
			"position_xz": [p_pos.x, p_pos.y],
			"speed_mps": clampf(flow_speed_mps * 0.65, 0.35, 1.4),
			"radius_m": maxf(float(p_rec["radius_m"]) * 2.4, 2.2),
		})

	var depth_data: Dictionary = {
		"source": "river_corridor_domain",
		"domain_id": domain_id,
		"width": grid_w,
		"height": grid_h,
		"bounds_xz": bounds,
		"cell_size_m": cell_size_m,
		"water_datum_y_m": water_datum_y_m,
		"water_depth_m": depth_arr,
		"seabed_y_m": seabed_arr,
		"max_absorption_depth_m": maxf(max_depth_m * 1.65, 3.8),
	}
	var velocity_data: Dictionary = {
		"velocity_x_mps": vx_arr,
		"velocity_z_mps": vz_arr,
		"channel_slope_gradient": axis_dir * 0.018,
	}
	var shoreline_data: Dictionary = {
		"domain_id": domain_id,
		"bounds_xz": bounds,
		"shore_distance_m": sdf_arr,
		"wet_mask": wet_arr,
		"shore_foam_01": sfoam_arr,
		"pier_foam_01": pfoam_arr,
		"inflow_foam_01": ifoam_arr,
		"shadow_ao_01": ao_arr,
		"wetness_01": wetness_arr,
		"shore_foam_width_m": shore_foam_w,
		"wetness_band_width_m": wet_band_w,
		"wetness_rise_m": wet_rise_m,
		"near_shore_refinement_band_m": maxf(half_width_m * 0.85, cell_size_m * 4.0),
		"seed_portals": seed_portals,
		"pier_positions_xz": piers_raw if piers_raw is Array else [],
		"protected_fluid_volumes": river_spec.get("protected_fluid_volumes", river_spec.get("protected_volumes", [])),
	}
	var wakes_data: Dictionary = {
		"sim_time": float(river_spec.get("sim_time", 0.0)),
		"wakes": pier_wakes,
		"sluice_open": false,
		"discharge_rate": 0.0,
	}

	var up_end_pt: Vector2 = center_xz - axis_dir * half_len
	var dn_end_pt: Vector2 = center_xz + axis_dir * half_len
	var open_end_planes: Array[Dictionary] = [
		{"point_xz": [up_end_pt.x, up_end_pt.y], "outward_xz": [-axis_dir.x, -axis_dir.y]},
		{"point_xz": [dn_end_pt.x, dn_end_pt.y], "outward_xz": [axis_dir.x, axis_dir.y]},
	]

	var out: Dictionary = {
		"ok": true,
		"domain_id": domain_id,
		"archetype_id": "temperate_river",
		"bounds_xz": bounds,
		"width": grid_w,
		"height": grid_h,
		"cell_size_m": cell_size_m,
		"water_datum_y_m": water_datum_y_m,
		"min_water_depth_m": 0.02,
		"shore_foam_width_m": shore_foam_w,
		"wetness_band_width_m": wet_band_w,
		"wetness_rise_m": wet_rise_m,
		"near_shore_refinement_band_m": maxf(half_width_m * 0.85, cell_size_m * 4.0),
		"seabed_y_m": seabed_arr,
		"water_depth_m": depth_arr,
		"signed_shore_distance_m": sdf_arr,
		"wet_mask": wet_arr,
		"shore_foam_01": sfoam_arr,
		"pier_foam_01": pfoam_arr,
		"inflow_foam_01": ifoam_arr,
		"shadow_ao_01": ao_arr,
		"wetness_01": wetness_arr,
		"velocity_x_mps": vx_arr,
		"velocity_z_mps": vz_arr,
		"seed_portals": seed_portals,
		"open_end_planes": open_end_planes,
		"pier_positions_xz": piers_raw if piers_raw is Array else [],
		"protected_fluid_volumes": river_spec.get("protected_fluid_volumes", river_spec.get("protected_volumes", [])),
		"structures": river_spec.get("structures", []),
		"depth_data": depth_data,
		"velocity_data": velocity_data,
		"shoreline_data": shoreline_data,
		"wakes_data": wakes_data,
	}
	return out


## Creates a calibrated `ShaderMaterial` wired to `river_surface.gdshader` with
## `use_vertex_shoreline_data = true` and profile-tuned Beer-Lambert optics,
## multi-octave flow ripples, shallow bed translucency, and shore/pier foam.
## Reads canonical parameters from `SeedWorldgenConfig.get_section("water")` when present.
static func create_river_surface_material(
	profile_id: String = "temperate_river",
	quality_tier: String = "High",
	fast_sheet: bool = false
) -> ShaderMaterial:
	var key: String = profile_id.strip_edges().to_lower()
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	var cfg_prof: Dictionary = _resolve_config_water_profile(key, "temperate_river")
	var prof: Dictionary = {}
	if not cfg_prof.is_empty():
		prof = cfg_prof
	elif WILDERNESS_WATER_PROFILES.has(key):
		prof = WILDERNESS_WATER_PROFILES[key] as Dictionary
	else:
		var resolved: String = resolve_wilderness_water_archetype(profile_id)
		prof = WILDERNESS_WATER_PROFILES.get(resolved, WILDERNESS_WATER_PROFILES.get("temperate_river", {})) as Dictionary

	var alpha0: float = float(prof.get("base_roughness", wcfg.get("base_roughness_alpha0", 0.05)))
	var night_cap: float = float(prof.get("night_fresnel_cap", wcfg.get("night_fresnel_cap", 0.22)))
	var shader_path: String = resolve_water_shader_path("river", quality_tier, fast_sheet)

	var mat := ShaderMaterial.new()
	mat.shader = ResourceLoader.load(shader_path) as Shader
	mat.set_meta("water_full_shader_path", RIVER_SURFACE_SHADER_PATH)
	mat.set_meta("water_fast_sheet", fast_sheet)
	mat.set_meta("water_profile_id", str(prof.get("archetype_id", key if not key.is_empty() else "temperate_river")))
	mat.set_meta("is_water_surface", true)

	mat.set_shader_parameter("use_vertex_shoreline_data", true)
	mat.set_shader_parameter("optics_tier", 3)
	mat.set_shader_parameter("mpm_seam_edge_x", -1.0e8)
	mat.set_shader_parameter("water_ior", float(prof.get("water_ior", 1.333)))
	mat.set_shader_parameter("absorption_coeff", _cfg_vec3(prof.get("absorption_coeff"), Vector3(0.44, 0.17, 0.09)))
	mat.set_shader_parameter("max_absorption_depth_m", float(prof.get("max_absorption_depth_m", 4.5)))
	mat.set_shader_parameter("shallow_tint", _cfg_color(prof.get("shallow_tint"), Color(0.18, 0.56, 0.52, 1.0)))
	mat.set_shader_parameter("mid_teal_tint", _cfg_color(prof.get("mid_teal_tint"), Color(0.06, 0.31, 0.35, 1.0)))
	mat.set_shader_parameter("deep_tint", _cfg_color(prof.get("deep_tint"), Color(0.025, 0.13, 0.19, 1.0)))
	mat.set_shader_parameter("foam_color", _cfg_color(prof.get("foam_color"), Color(0.90, 0.95, 0.97, 1.0)))
	mat.set_shader_parameter("ripple_amplitude", float(prof.get("wave_amplitude_m", 0.034)))
	mat.set_shader_parameter("flow_normal_strength", float(prof.get("flow_normal_strength", 0.38)))
	mat.set_shader_parameter("flow_phase_speed", float(prof.get("flow_phase_speed", 0.72)))
	mat.set_shader_parameter("bank_foam_width_m", float(prof.get("shore_foam_distance_m", 1.4)))
	mat.set_shader_parameter("pier_foam_strength", float(prof.get("pier_foam_strength", 0.88)))
	mat.set_shader_parameter("caustic_strength", float(prof.get("caustic_strength", 0.92)))
	mat.set_shader_parameter("refraction_strength", float(prof.get("refraction_strength", 0.032)))
	mat.set_shader_parameter("shallow_refraction_boost", float(prof.get("shallow_refraction_boost", 0.38)))
	mat.set_shader_parameter("shore_edge_alpha_min", float(prof.get("shore_edge_alpha_min", 0.24)))
	mat.set_shader_parameter("weir_cascade_threshold_mps", float(prof.get("weir_cascade_threshold_mps", 1.55)))
	mat.set_shader_parameter("weir_aeration_strength", float(prof.get("weir_aeration_strength", 1.05)))
	mat.set_shader_parameter("night_fresnel_cap", night_cap)
	mat.set_shader_parameter("base_roughness_alpha0", alpha0)
	mat.set_shader_parameter("subsurface_scatter_strength", float(prof.get("subsurface_scatter_strength", 0.52)))
	mat.set_shader_parameter("caustic_max_distance_m", WaterLighting.CAUSTIC_DETAIL_MAX_M)
	mat.set_shader_parameter("weather_overcast_01", 0.0)
	mat.set_shader_parameter("rain_ripple_intensity", 0.0)
	_track_mounted_material(mat, true)
	return mat


## Creates a calibrated `ShaderMaterial` wired to `seed_water_surface.gdshader` with
## `use_vertex_shoreline_data = true` and profile-tuned harbor/sea/basin/trough optics.
## Reads canonical parameters from `SeedWorldgenConfig.get_section("water")` when present.
static func create_water_surface_material(
	profile_id: String = "harbor_coastal",
	quality_tier: String = "High",
	fast_sheet: bool = false
) -> ShaderMaterial:
	var key: String = profile_id.strip_edges().to_lower()
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	var cfg_prof: Dictionary = _resolve_config_water_profile(key, "harbor_sea")
	var prof: Dictionary = {}
	if not cfg_prof.is_empty():
		prof = cfg_prof
	elif key != "harbor_coastal" and not key.is_empty():
		if WILDERNESS_WATER_PROFILES.has(key):
			prof = WILDERNESS_WATER_PROFILES[key] as Dictionary
		else:
			var resolved: String = resolve_wilderness_water_archetype(profile_id)
			prof = WILDERNESS_WATER_PROFILES.get(resolved, HARBOR_COASTAL_PROFILE) as Dictionary
	else:
		prof = HARBOR_COASTAL_PROFILE

	var alpha0: float = float(prof.get("base_roughness", wcfg.get("base_roughness_alpha0", 0.045)))
	var night_cap: float = float(prof.get("night_fresnel_cap", wcfg.get("night_fresnel_cap", 0.22)))
	var shader_path: String = resolve_water_shader_path("water", quality_tier, fast_sheet)

	var mat := ShaderMaterial.new()
	mat.shader = ResourceLoader.load(shader_path) as Shader
	mat.set_meta("water_full_shader_path", WATER_SURFACE_SHADER_PATH)
	mat.set_meta("water_fast_sheet", fast_sheet)
	mat.set_meta("water_profile_id", str(prof.get("archetype_id", key if not key.is_empty() else "harbor_sea")))
	mat.set_meta("is_water_surface", true)

	mat.set_shader_parameter("render_style", 0)
	mat.set_shader_parameter("use_vertex_shoreline_data", true)
	mat.set_shader_parameter("water_ior", float(prof.get("water_ior", 1.333)))
	mat.set_shader_parameter("absorption_coeff", _cfg_vec3(prof.get("absorption_coeff"), Vector3(0.46, 0.15, 0.07)))
	mat.set_shader_parameter("max_absorption_depth_m", float(prof.get("max_absorption_depth_m", 6.5)))
	mat.set_shader_parameter("shallow_tint", _cfg_color(prof.get("shallow_tint"), Color(0.15, 0.58, 0.60, 1.0)))
	mat.set_shader_parameter("mid_teal_tint", _cfg_color(prof.get("mid_teal_tint"), Color(0.055, 0.29, 0.37, 1.0)))
	mat.set_shader_parameter("deep_tint", _cfg_color(prof.get("deep_tint"), Color(0.02, 0.11, 0.20, 1.0)))
	mat.set_shader_parameter("foam_color", _cfg_color(prof.get("foam_color"), Color(0.91, 0.96, 0.99, 1.0)))
	mat.set_shader_parameter("caustic_strength", float(prof.get("caustic_strength", 0.88)))
	mat.set_shader_parameter("shore_foam_distance_m", float(prof.get("shore_foam_distance_m", 2.4)))
	mat.set_shader_parameter("pier_foam_strength", float(prof.get("pier_foam_strength", 1.05)))
	mat.set_shader_parameter("wave_amplitude_m", float(prof.get("wave_amplitude_m", 0.052)))
	mat.set_shader_parameter("refraction_strength", float(prof.get("refraction_strength", 0.032)))
	mat.set_shader_parameter("shallow_refraction_boost", float(prof.get("shallow_refraction_boost", 0.36)))
	mat.set_shader_parameter("shore_edge_alpha_min", float(prof.get("shore_edge_alpha_min", 0.24)))
	mat.set_shader_parameter("night_fresnel_cap", night_cap)
	mat.set_shader_parameter("base_roughness_alpha0", alpha0)
	mat.set_shader_parameter("shore_meniscus_strength", float(prof.get("shore_meniscus_strength", 0.78)))
	mat.set_shader_parameter("subsurface_scatter_strength", float(prof.get("subsurface_scatter_strength", 0.58)))
	mat.set_shader_parameter("caustic_max_distance_m", WaterLighting.CAUSTIC_DETAIL_MAX_M)
	mat.set_shader_parameter("weather_overcast_01", 0.0)
	mat.set_shader_parameter("rain_ripple_intensity", 0.0)
	_track_mounted_material(mat, false)
	return mat


## Authoritative factory for volumetric waterfall curtains (`seed_waterfall_volume.gdshader`),
## keeping water shader path references strictly owned by `SeedWaterDomainRenderer` (Rule S2).
static func waterfall_material(profile_id: String = "waterfall_cascade") -> ShaderMaterial:
	var prof: Dictionary = WILDERNESS_WATER_PROFILES.get(profile_id, WILDERNESS_WATER_PROFILES["waterfall_cascade"]) as Dictionary
	var mat := ShaderMaterial.new()
	mat.shader = ResourceLoader.load(WATERFALL_VOLUME_SHADER_PATH) as Shader
	mat.set_meta("water_profile_id", profile_id)
	mat.set_meta("is_water_surface", true)
	mat.set_shader_parameter("curtain_thickness_m", float(prof.get("curtain_thickness_m", 0.82)))
	mat.set_shader_parameter("fall_speed_mps", float(prof.get("fall_speed_mps", 8.4)))
	mat.set_shader_parameter("drop_height_m", float(prof.get("drop_height_m", 6.0)))
	mat.set_shader_parameter("aeration_core_strength", float(prof.get("aeration_core_strength", 1.05)))
	mat.set_shader_parameter("plunge_mist_height_01", float(prof.get("plunge_mist_height_01", 0.32)))
	return mat


static var _pending_body_tasks: Array[int] = []
static var _pending_body_jobs: Array[Dictionary] = []


static func _get_planar_reflection_max_size() -> int:
	var guardrails: Dictionary = SeedWorldgenConfig.get_section("perf_guardrails")
	return maxi(int(guardrails.get("ultra_planar_reflection_size", 512)), 128)


static func _get_planar_reflection_stride() -> int:
	var guardrails: Dictionary = SeedWorldgenConfig.get_section("perf_guardrails")
	return maxi(int(guardrails.get("ultra_planar_reflection_stride", PLANAR_REFLECTION_UPDATE_STRIDE)), 1)


static func _cfg_vec3(v: Variant, fallback: Vector3) -> Vector3:
	if v is Vector3:
		return v as Vector3
	if v is Array and (v as Array).size() >= 3:
		var a: Array = v as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return fallback


static func _cfg_color(v: Variant, fallback: Color) -> Color:
	if v is Color:
		return v as Color
	if v is Array:
		var a: Array = v as Array
		if a.size() >= 4:
			return Color(float(a[0]), float(a[1]), float(a[2]), float(a[3]))
		if a.size() >= 3:
			return Color(float(a[0]), float(a[1]), float(a[2]), 1.0)
	return fallback


static func _map_kind_to_config_profile_key(kind_lower: String) -> String:
	match kind_lower:
		"harbor", "harbor_sea", "harbor_coastal", "sea", "ocean", "bay", "coast", "":
			return "harbor_sea"
		"basin", "lake", "pond", "pool":
			return "basin"
		"trough", "mill_trough", "quench_trough", "fountain":
			return "trough"
		"river", "temperate_river", "stream", "brook":
			return "temperate_river"
		"alpine_river", "mountain_river":
			return "alpine_river"
		"canal", "channel", "millrace", "aqueduct":
			return "canal"
		_:
			return kind_lower


static func _resolve_config_water_profile(kind_lower: String, default_key: String) -> Dictionary:
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	var profiles: Dictionary = wcfg.get("profiles", {}) as Dictionary
	if profiles.is_empty():
		return {}
	var mapped: String = _map_kind_to_config_profile_key(kind_lower)
	if profiles.has(mapped) and profiles[mapped] is Dictionary:
		var d: Dictionary = (profiles[mapped] as Dictionary).duplicate(true)
		d["archetype_id"] = mapped
		return d
	if not default_key.is_empty() and profiles.has(default_key) and profiles[default_key] is Dictionary:
		var dd: Dictionary = (profiles[default_key] as Dictionary).duplicate(true)
		dd["archetype_id"] = default_key
		return dd
	return {}


## WP-A2 + WP-PERF-1 Single-Spine Water Material Factory:
##   High/Ultra (default):
##     harbor|sea|basin|trough -> res://shaders/seed_water_surface.gdshader
##     river|canal             -> res://shaders/river_surface.gdshader
##   Low/Medium or `fast_sheet = true` (distant horizon sheets):
##     all surface kinds       -> res://shaders/seed_water_surface_fast.gdshader (no screen/depth copies)
## Parameterized strictly from `SeedWorldgenConfig.get_section("water")` profiles.
static func water_material(
	kind: StringName,
	quality_tier: String = "High",
	fast_sheet: bool = false
) -> ShaderMaterial:
	var k: String = String(kind).strip_edges().to_lower()
	var mapped: String = _map_kind_to_config_profile_key(k)
	var cfg_prof: Dictionary = _resolve_config_water_profile(mapped, "")
	var role: String = str(cfg_prof.get("shader_role", ""))
	if role == "river" or mapped in ["temperate_river", "alpine_river", "canal"] or k in ["river", "canal", "stream", "brook"]:
		var rmat: ShaderMaterial = create_river_surface_material(mapped, quality_tier, fast_sheet)
		rmat.set_meta("water_kind", k if not k.is_empty() else "river")
		return rmat
	var wmat: ShaderMaterial = create_water_surface_material(mapped if not mapped.is_empty() else "harbor_sea", quality_tier, fast_sheet)
	wmat.set_meta("water_kind", k if not k.is_empty() else "harbor")
	return wmat


## WP-A2 Single-Spine Water Body Mounter:
## Builds at most `max_surfaces_per_body` (2) surfaces per body:
##   1. `OpenSheet` (~`open_sheet_cell_m` from config) — mounted IMMEDIATELY on main thread.
##   2. `ShorelineBand` (~`shoreline_band_cell_m` / `shoreline_band_width_m` from config) —
##      built asynchronously on `WorkerThreadPool` and uploaded safely on the main thread
##      (with freed-parent guard).
## BOTH surfaces carry exact `UV2` (`bed_depth_m`, `signed_shore_distance_m`) and `COLOR`
## (`shore_foam`, `pier_foam`, `wetness`, `edge_fade`) matching `SeedShorelineMesh`.
static func mount_body(parent: Node3D, body: Dictionary) -> Node3D:
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	var band_width_m: float = maxf(float(wcfg.get("shoreline_band_width_m", 12.0)), 0.5)
	var band_cell_m: float = maxf(float(wcfg.get("shoreline_band_cell_m", 2.0)), 0.25)
	var open_cell_m: float = maxf(float(wcfg.get("open_sheet_cell_m", 24.0)), band_cell_m)
	var max_surfaces: int = maxi(int(wcfg.get("max_surfaces_per_body", 2)), 1)

	var body_id: String = str(body.get("id", "water_body")).strip_edges()
	if body_id.is_empty():
		body_id = "water_body"
	var kind_sn: StringName = StringName(str(body.get("kind", "harbor")).strip_edges().to_lower())
	var kind_str: String = String(kind_sn)
	var surface_y: float = float(body.get("surface_y", body.get("water_datum_y_m", 0.0)))
	var flow_dir: Vector2 = _to_vec2(body.get("flow_dir", Vector2(0.0, 1.0)), Vector2(0.0, 1.0))
	if flow_dir.length_squared() > 1e-6:
		flow_dir = flow_dir.normalized()
	else:
		flow_dir = Vector2(0.0, 1.0)
	var flow_mps: float = maxf(float(body.get("flow_mps", 0.0)), 0.0)
	var shore_style: String = str(body.get("shore_style", "natural")).strip_edges().to_lower()
	var synchronous: bool = bool(body.get("synchronous", false))
	var custom_surface_name: String = str(body.get("surface_node_name", "")).strip_edges()

	var node := Node3D.new()
	node.name = body_id.validate_node_name()
	node.set_meta("water_body_id", body_id)
	node.set_meta("water_kind", kind_str)
	node.set_meta("water_surface_y", surface_y)
	node.set_meta("water_shore_style", shore_style)
	node.set_meta("water_max_surfaces", max_surfaces)
	node.set_meta("is_water_spine_body", true)

	var parent_id: int = 0
	if parent != null and is_instance_valid(parent):
		parent.add_child(node)
		parent_id = parent.get_instance_id()

	var poly: PackedVector2Array = _parse_body_polygon_xz(body)
	if poly.size() < 3:
		node.set_meta("water_surface_count", 0)
		return node

	var mat: ShaderMaterial = body.get("material", null) as ShaderMaterial
	var body_quality_tier: String = str(body.get("quality_tier", "High"))
	var fast_sheet: bool = bool(body.get("fast_sheet", false))
	if mat == null:
		mat = water_material(kind_sn, body_quality_tier, fast_sheet)
	elif fast_sheet:
		if not mat.has_meta("water_full_shader_path") and mat.shader != null and mat.shader.resource_path != WATER_SURFACE_FAST_SHADER_PATH:
			mat.set_meta("water_full_shader_path", mat.shader.resource_path)
		mat.set_meta("water_fast_sheet", true)
		var fast_sh: Shader = ResourceLoader.load(WATER_SURFACE_FAST_SHADER_PATH) as Shader
		if fast_sh != null:
			mat.shader = fast_sh
	mat.set_shader_parameter("use_vertex_shoreline_data", true)

	# Compute polygon AABB
	var min_x: float = INF
	var min_z: float = INF
	var max_x: float = -INF
	var max_z: float = -INF
	for p: Vector2 in poly:
		min_x = minf(min_x, p.x)
		min_z = minf(min_z, p.y)
		max_x = maxf(max_x, p.x)
		max_z = maxf(max_z, p.y)

	var span_x: float = maxf(max_x - min_x, 0.25)
	var span_z: float = maxf(max_z - min_z, 0.25)
	var min_span: float = minf(span_x, span_z)
	var origin_v3 := Vector3(0.5 * (min_x + max_x), surface_y, 0.5 * (min_z + max_z))
	node.position = origin_v3

	# Bind body domain bounds onto material (river/canal, fast & coastal shaders read domain_origin/size)
	mat.set_shader_parameter("domain_origin_xz", Vector2(min_x, min_z))
	mat.set_shader_parameter("domain_size_xz", Vector2(span_x, span_z))
	var bound_shader_path: String = mat.shader.resource_path if mat.shader != null else ""
	if bound_shader_path == RIVER_SURFACE_SHADER_PATH or bound_shader_path == WATER_SURFACE_FAST_SHADER_PATH:
		mat.set_shader_parameter("bank_bounds_xz", Vector4(min_x, min_z, max_x, max_z))
		if flow_mps > 0.01:
			mat.set_shader_parameter("channel_slope_gradient", flow_dir * minf(flow_mps * 0.02, 0.08))
	if bound_shader_path != RIVER_SURFACE_SHADER_PATH:
		mat.set_shader_parameter("water_datum_y_m", surface_y)
	node.set_meta("water_material", mat)

	var cfg_prof: Dictionary = _resolve_config_water_profile(kind_str, "harbor_sea")
	var shore_foam_w: float = maxf(float(cfg_prof.get("shore_foam_distance_m", 1.6)), 0.35)
	var default_max_depth: float = maxf(float(cfg_prof.get("max_absorption_depth_m", 4.5)) * 0.72, 0.65)
	var min_depth_m: float = 0.02
	var shore_tokens: PackedStringArray = shore_style.replace("-", "_").split("_", false)
	var masonry_shore: bool = (
		shore_style.contains("quay")
		or shore_style.contains("masonry")
		or shore_style.contains("seawall")
		or shore_style.contains("pier")
		or shore_style.contains("stone")
		or shore_style.contains("canal")
		or shore_style.contains("dock")
		or shore_tokens.has("rim")
	)
	if bound_shader_path != RIVER_SURFACE_SHADER_PATH:
		mat.set_shader_parameter("shore_meniscus_strength", 0.84 if masonry_shore else 0.72)

	# Determine adaptive fine band cell & coarse open-sheet cell aligned by integer subdivision
	var eff_band_cell: float = minf(band_cell_m, maxf(min_span / 6.0, 0.25))
	var eff_band_w: float = minf(band_width_m, min_span * 0.45)
	var subdiv: int = clampi(int(round(open_cell_m / eff_band_cell)), 1, 12)
	var eff_open_cell: float = eff_band_cell * float(subdiv)
	if min_span < band_width_m * 2.2:
		# Narrow or compact body (canal/river/basin/trough): keep coarse grid tight so band hugs polygon
		subdiv = clampi(int(ceil(minf(span_x, span_z) / eff_band_cell)), 2, 6)
		eff_open_cell = eff_band_cell * float(subdiv)

	var pad: float = eff_band_cell
	var gx0: float = min_x - pad
	var gz0: float = min_z - pad
	var cw: int = clampi(int(ceil((span_x + pad * 2.0) / eff_open_cell)), 1, 256)
	var ch: int = clampi(int(ceil((span_z + pad * 2.0) / eff_open_cell)), 1, 256)
	var gw: int = cw + 1
	var gh: int = ch + 1

	# Compute exact signed distance to polygon at all coarse corners on main thread (very fast)
	var coarse_sdf := PackedFloat32Array()
	coarse_sdf.resize(gw * gh)
	for iz: int in range(gh):
		var wz: float = gz0 + float(iz) * eff_open_cell
		for ix: int in range(gw):
			var wx: float = gx0 + float(ix) * eff_open_cell
			coarse_sdf[iz * gw + ix] = _signed_dist_to_packed_polygon(Vector2(wx, wz), poly)

	# Partition coarse cells into disjoint OpenSheet vs ShorelineBand sets
	var open_cells := PackedInt32Array()
	var band_cells := PackedInt32Array()
	var allow_split: bool = (max_surfaces >= 2) and (min_span >= band_width_m * 2.2)

	for iz: int in range(ch):
		var cz0: float = gz0 + float(iz) * eff_open_cell
		var cz1: float = cz0 + eff_open_cell
		for ix: int in range(cw):
			var cx0: float = gx0 + float(ix) * eff_open_cell
			var cx1: float = cx0 + eff_open_cell
			var s00: float = coarse_sdf[iz * gw + ix]
			var s10: float = coarse_sdf[iz * gw + (ix + 1)]
			var s11: float = coarse_sdf[(iz + 1) * gw + (ix + 1)]
			var s01: float = coarse_sdf[(iz + 1) * gw + ix]
			var min_s: float = minf(minf(s00, s10), minf(s11, s01))
			var max_s: float = maxf(maxf(s00, s10), maxf(s11, s01))

			var cell_overlaps_poly: bool = (max_s >= 0.0) or _cell_overlaps_polygon_edges(cx0, cz0, cx1, cz1, poly)
			if not cell_overlaps_poly:
				continue

			var is_open: bool = allow_split and (min_s >= band_width_m) and not _cell_overlaps_polygon_edges(
				cx0 - band_width_m, cz0 - band_width_m, cx1 + band_width_m, cz1 + band_width_m, poly
			)
			if is_open:
				open_cells.append(ix)
				open_cells.append(iz)
			else:
				band_cells.append(ix)
				band_cells.append(iz)

	# Pre-sample optional bed_sampler on main thread into a pure PackedFloat32Array so worker threads
	# NEVER touch GDScript Callables or Nodes (100% Godot 4 WorkerThreadPool safe!).
	var bed_sampler: Callable = body.get("bed_sampler", Callable()) as Callable if (body.get("bed_sampler", null) is Callable) else Callable()
	var has_bed_sampler: bool = bed_sampler.is_valid()
	var bed_w: int = 0
	var bed_h: int = 0
	var bed_step_x: float = 1.0
	var bed_step_z: float = 1.0
	var bed_grid := PackedFloat32Array()
	if has_bed_sampler:
		var bed_target_step: float = maxf(eff_band_cell, maxf(span_x, span_z) / 64.0)
		bed_w = clampi(int(ceil(span_x / bed_target_step)) + 1, 2, 65)
		bed_h = clampi(int(ceil(span_z / bed_target_step)) + 1, 2, 65)
		bed_step_x = span_x / float(bed_w - 1)
		bed_step_z = span_z / float(bed_h - 1)
		bed_grid.resize(bed_w * bed_h)
		var arg_cnt: int = bed_sampler.get_argument_count()
		for bz: int in range(bed_h):
			var wz: float = min_z + float(bz) * bed_step_z
			for bx: int in range(bed_w):
				var wx: float = min_x + float(bx) * bed_step_x
				var raw_y: Variant = bed_sampler.call(Vector2(wx, wz)) if arg_cnt == 1 else bed_sampler.call(wx, wz)
				var by: float = float(raw_y) if (raw_y is float or raw_y is int) else (surface_y - default_max_depth)
				bed_grid[bz * bed_w + bx] = by if is_finite(by) else (surface_y - default_max_depth)

	var surface_count: int = 0

	# 1. Mount OpenSheet IMMEDIATELY on main thread (when open interior cells exist)
	if not open_cells.is_empty():
		var open_arrays: Array = _build_open_sheet_arrays(
			open_cells, gx0, gz0, eff_open_cell, gw, coarse_sdf,
			min_x, min_z, span_x, span_z, origin_v3, surface_y,
			bed_grid, bed_w, bed_h, bed_step_x, bed_step_z,
			shore_foam_w, min_depth_m, default_max_depth, masonry_shore
		)
		if not open_arrays.is_empty():
			var open_mi: MeshInstance3D = _upload_water_body_surface(
				node,
				custom_surface_name if (not custom_surface_name.is_empty() and band_cells.is_empty()) else "OpenSheet",
				open_arrays,
				mat,
				"open_sheet"
			)
			if open_mi != null:
				surface_count += 1

	# 2. Build ShorelineBand asynchronously on WorkerThreadPool (or synchronously if explicitly requested)
	if not band_cells.is_empty():
		var band_name: String = custom_surface_name if not custom_surface_name.is_empty() else "ShorelineBand"
		var payload: Dictionary = {
			"polygon": poly,
			"band_cells": band_cells,
			"gx0": gx0,
			"gz0": gz0,
			"open_cell_m": eff_open_cell,
			"subdiv": subdiv,
			"min_x": min_x,
			"min_z": min_z,
			"span_x": span_x,
			"span_z": span_z,
			"origin_v3": origin_v3,
			"surface_y": surface_y,
			"bed_grid": bed_grid,
			"bed_w": bed_w,
			"bed_h": bed_h,
			"bed_step_x": bed_step_x,
			"bed_step_z": bed_step_z,
			"shore_foam_w": shore_foam_w,
			"min_depth_m": min_depth_m,
			"default_max_depth": default_max_depth,
			"masonry_shore": masonry_shore,
			"arrays": [],
			"done": false,
		}
		if synchronous:
			_run_shoreline_band_worker(payload)
			var arrs: Array = payload.get("arrays", []) as Array
			if not arrs.is_empty():
				var band_mi: MeshInstance3D = _upload_water_body_surface(node, band_name, arrs, mat, "shoreline_band")
				if band_mi != null:
					surface_count += 1
		else:
			var task_id: int = WorkerThreadPool.add_task(
				_run_shoreline_band_worker_and_notify.bind(payload),
				false,
				"WaterShorelineBand:%s" % body_id
			)
			_pending_body_jobs.append({
				"task_id": task_id,
				"body_root_id": node.get_instance_id(),
				"parent_id": parent_id,
				"surface_name": band_name,
				"material": mat,
				"payload": payload,
			})

	node.set_meta("water_surface_count", surface_count)
	return node


## Non-blocking main-thread upload of any completed WorkerThreadPool shoreline band tasks.
static func poll_pending() -> int:
	if _pending_body_jobs.is_empty():
		return 0
	var remaining: Array[Dictionary] = []
	var uploaded_count: int = 0
	for job: Dictionary in _pending_body_jobs:
		var tid: int = int(job.get("task_id", -1))
		if tid >= 0 and not WorkerThreadPool.is_task_completed(tid):
			remaining.append(job)
			continue
		if tid >= 0:
			WorkerThreadPool.wait_for_task_completion(tid)
		if _finalize_body_job_on_main_thread(job):
			uploaded_count += 1
	_pending_body_jobs = remaining
	return uploaded_count


## WP-A2 Contract: joins all pending WorkerThreadPool shoreline mesh tasks and uploads
## completed meshes safely on the main thread (discarding any whose parent/body was freed).
## Called from `WorldBootstrap.flush_pending_boot_work()` and teardown -> 0 orphan leaks.
static func drain_pending() -> void:
	var jobs: Array[Dictionary] = _pending_body_jobs.duplicate()
	_pending_body_jobs.clear()
	for job: Dictionary in jobs:
		var tid: int = int(job.get("task_id", -1))
		if tid >= 0:
			WorkerThreadPool.wait_for_task_completion(tid)
		_finalize_body_job_on_main_thread(job)
	for task_id: int in _pending_body_tasks:
		if task_id >= 0:
			WorkerThreadPool.wait_for_task_completion(task_id)
	_pending_body_tasks.clear()


static func get_pending_job_count() -> int:
	return _pending_body_jobs.size() + _pending_body_tasks.size()


static func _finalize_body_job_on_main_thread(job: Dictionary) -> bool:
	var root_id: int = int(job.get("body_root_id", 0))
	if root_id == 0:
		return false
	var root_obj: Object = instance_from_id(root_id)
	if root_obj == null or not is_instance_valid(root_obj) or not (root_obj is Node3D):
		return false
	var parent_id: int = int(job.get("parent_id", 0))
	if parent_id != 0:
		var par_obj: Object = instance_from_id(parent_id)
		if par_obj == null or not is_instance_valid(par_obj):
			return false
	var body_node: Node3D = root_obj as Node3D
	var payload: Dictionary = job.get("payload", {}) as Dictionary
	var arrs: Array = payload.get("arrays", []) as Array
	if arrs.is_empty():
		return false
	var mat: ShaderMaterial = job.get("material", null) as ShaderMaterial
	var surf_name: String = str(job.get("surface_name", "ShorelineBand"))
	var mi: MeshInstance3D = _upload_water_body_surface(body_node, surf_name, arrs, mat, "shoreline_band")
	if mi != null:
		body_node.set_meta("water_surface_count", int(body_node.get_meta("water_surface_count", 0)) + 1)
		return true
	return false


static func _upload_water_body_surface(
	body_node: Node3D,
	surface_name: String,
	arrays: Array,
	mat: ShaderMaterial,
	role: String
) -> MeshInstance3D:
	if body_node == null or not is_instance_valid(body_node) or arrays.is_empty():
		return null
	var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array
	var indices: PackedInt32Array = arrays[Mesh.ARRAY_INDEX] as PackedInt32Array
	if verts.is_empty() or indices.is_empty():
		return null
	var amesh := ArrayMesh.new()
	amesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	if mat != null:
		amesh.surface_set_material(0, mat)
	var mi := MeshInstance3D.new()
	mi.name = surface_name
	mi.mesh = amesh
	if mat != null:
		mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.set_meta("water_surface_role", role)
	mi.set_meta("uses_vertex_shore_attributes", true)
	body_node.add_child(mi)
	return mi


static func _run_shoreline_band_worker_and_notify(payload: Dictionary) -> void:
	_run_shoreline_band_worker(payload)
	SeedWaterDomainRenderer.poll_pending.call_deferred()


static func _run_shoreline_band_worker(payload: Dictionary) -> void:
	var poly: PackedVector2Array = payload["polygon"] as PackedVector2Array
	var band_cells: PackedInt32Array = payload["band_cells"] as PackedInt32Array
	var gx0: float = float(payload["gx0"])
	var gz0: float = float(payload["gz0"])
	var open_cell_m: float = float(payload["open_cell_m"])
	var subdiv: int = maxi(int(payload["subdiv"]), 1)
	var min_x: float = float(payload["min_x"])
	var min_z: float = float(payload["min_z"])
	var span_x: float = float(payload["span_x"])
	var span_z: float = float(payload["span_z"])
	var origin_v3: Vector3 = payload["origin_v3"] as Vector3
	var surface_y: float = float(payload["surface_y"])
	var bed_grid: PackedFloat32Array = payload["bed_grid"] as PackedFloat32Array
	var bed_w: int = int(payload["bed_w"])
	var bed_h: int = int(payload["bed_h"])
	var bed_step_x: float = float(payload["bed_step_x"])
	var bed_step_z: float = float(payload["bed_step_z"])
	var shore_foam_w: float = float(payload["shore_foam_w"])
	var min_depth_m: float = float(payload["min_depth_m"])
	var default_max_depth: float = float(payload["default_max_depth"])
	var masonry_shore: bool = bool(payload["masonry_shore"])

	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var uv2s := PackedVector2Array()
	var colors := PackedColorArray()
	var indices := PackedInt32Array()

	var sub_step: float = open_cell_m / float(subdiv)
	var pair_count: int = band_cells.size() / 2
	for ci: int in range(pair_count):
		var cix: int = band_cells[ci * 2]
		var ciz: int = band_cells[ci * 2 + 1]
		var bx0: float = gx0 + float(cix) * open_cell_m
		var bz0: float = gz0 + float(ciz) * open_cell_m

		# Precompute sub-grid corner SDF & depth for this coarse band cell
		var sw: int = subdiv + 1
		var s_sdf := PackedFloat32Array()
		var s_dep := PackedFloat32Array()
		s_sdf.resize(sw * sw)
		s_dep.resize(sw * sw)
		for sz: int in range(sw):
			var wz: float = bz0 + float(sz) * sub_step
			for sx: int in range(sw):
				var wx: float = bx0 + float(sx) * sub_step
				var si: int = sz * sw + sx
				var sd: float = _signed_dist_to_packed_polygon(Vector2(wx, wz), poly)
				s_sdf[si] = sd
				s_dep[si] = _eval_body_depth(
					wx, wz, maxf(sd, 0.0), min_x, min_z, span_x, span_z,
					surface_y, bed_grid, bed_w, bed_h, bed_step_x, bed_step_z,
					min_depth_m, default_max_depth
				)

		for sz: int in range(subdiv):
			var pz0: float = bz0 + float(sz) * sub_step
			var pz1: float = pz0 + sub_step
			for sx: int in range(subdiv):
				var px0: float = bx0 + float(sx) * sub_step
				var px1: float = px0 + sub_step
				var k0: int = sz * sw + sx
				var k1: int = sz * sw + (sx + 1)
				var k2: int = (sz + 1) * sw + (sx + 1)
				var k3: int = (sz + 1) * sw + sx

				var pts: Array[Vector2] = [
					Vector2(px0, pz0),
					Vector2(px1, pz0),
					Vector2(px1, pz1),
					Vector2(px0, pz1),
				]
				var sdfs: Array[float] = [s_sdf[k0], s_sdf[k1], s_sdf[k2], s_sdf[k3]]
				var deps: Array[float] = [s_dep[k0], s_dep[k1], s_dep[k2], s_dep[k3]]

				var mask: int = 0
				for k: int in range(4):
					if sdfs[k] >= 0.0:
						mask |= (1 << k)
				if mask == 0:
					continue

				if mask == 15:
					var vi: Array[int] = []
					for k: int in range(4):
						vi.append(_append_body_vertex(
							verts, normals, uvs, uv2s, colors,
							pts[k].x, pts[k].y, origin_v3, min_x, min_z, span_x, span_z,
							deps[k], sdfs[k], shore_foam_w, masonry_shore
						))
					_append_body_tri(verts, indices, vi[0], vi[1], vi[2])
					_append_body_tri(verts, indices, vi[0], vi[2], vi[3])
					continue

				# Marching-squares polygon clip strictly to `sdf >= 0.0`
				var poly_idx: Array[int] = []
				for k: int in range(4):
					var nk: int = (k + 1) % 4
					var w_cur: bool = sdfs[k] >= 0.0
					var w_nxt: bool = sdfs[nk] >= 0.0
					if w_cur:
						poly_idx.append(_append_body_vertex(
							verts, normals, uvs, uv2s, colors,
							pts[k].x, pts[k].y, origin_v3, min_x, min_z, span_x, span_z,
							deps[k], sdfs[k], shore_foam_w, masonry_shore
						))
					if w_cur != w_nxt:
						var denom: float = sdfs[k] - sdfs[nk]
						var t: float = clampf(sdfs[k] / denom, 0.0, 1.0) if absf(denom) > 1e-6 else 0.5
						var cp: Vector2 = pts[k].lerp(pts[nk], t)
						var cd: float = maxf(lerpf(deps[k], deps[nk], t), min_depth_m)
						poly_idx.append(_append_body_vertex(
							verts, normals, uvs, uv2s, colors,
							cp.x, cp.y, origin_v3, min_x, min_z, span_x, span_z,
							cd, 0.0, shore_foam_w, masonry_shore
						))
				if poly_idx.size() >= 3:
					for ti: int in range(1, poly_idx.size() - 1):
						_append_body_tri(verts, indices, poly_idx[0], poly_idx[ti], poly_idx[ti + 1])

	if not indices.is_empty():
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = verts
		arrays[Mesh.ARRAY_NORMAL] = normals
		arrays[Mesh.ARRAY_TEX_UV] = uvs
		arrays[Mesh.ARRAY_TEX_UV2] = uv2s
		arrays[Mesh.ARRAY_COLOR] = colors
		arrays[Mesh.ARRAY_INDEX] = indices
		payload["arrays"] = arrays
	payload["done"] = true


static func _build_open_sheet_arrays(
	open_cells: PackedInt32Array,
	gx0: float,
	gz0: float,
	open_cell_m: float,
	gw: int,
	coarse_sdf: PackedFloat32Array,
	min_x: float,
	min_z: float,
	span_x: float,
	span_z: float,
	origin_v3: Vector3,
	surface_y: float,
	bed_grid: PackedFloat32Array,
	bed_w: int,
	bed_h: int,
	bed_step_x: float,
	bed_step_z: float,
	shore_foam_w: float,
	min_depth_m: float,
	default_max_depth: float,
	masonry_shore: bool
) -> Array:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var uv2s := PackedVector2Array()
	var colors := PackedColorArray()
	var indices := PackedInt32Array()

	var pair_count: int = open_cells.size() / 2
	for ci: int in range(pair_count):
		var ix: int = open_cells[ci * 2]
		var iz: int = open_cells[ci * 2 + 1]
		var x0: float = gx0 + float(ix) * open_cell_m
		var z0: float = gz0 + float(iz) * open_cell_m
		var x1: float = x0 + open_cell_m
		var z1: float = z0 + open_cell_m

		var pts: Array[Vector2] = [
			Vector2(x0, z0),
			Vector2(x1, z0),
			Vector2(x1, z1),
			Vector2(x0, z1),
		]
		var sdfs: Array[float] = [
			maxf(coarse_sdf[iz * gw + ix], 0.0),
			maxf(coarse_sdf[iz * gw + (ix + 1)], 0.0),
			maxf(coarse_sdf[(iz + 1) * gw + (ix + 1)], 0.0),
			maxf(coarse_sdf[(iz + 1) * gw + ix], 0.0),
		]
		var vi: Array[int] = []
		for k: int in range(4):
			var d_m: float = _eval_body_depth(
				pts[k].x, pts[k].y, sdfs[k], min_x, min_z, span_x, span_z,
				surface_y, bed_grid, bed_w, bed_h, bed_step_x, bed_step_z,
				min_depth_m, default_max_depth
			)
			vi.append(_append_body_vertex(
				verts, normals, uvs, uv2s, colors,
				pts[k].x, pts[k].y, origin_v3, min_x, min_z, span_x, span_z,
				d_m, sdfs[k], shore_foam_w, masonry_shore
			))
		_append_body_tri(verts, indices, vi[0], vi[1], vi[2])
		_append_body_tri(verts, indices, vi[0], vi[2], vi[3])

	if indices.is_empty():
		return []
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_TEX_UV2] = uv2s
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_INDEX] = indices
	return arrays


static func _append_body_vertex(
	verts: PackedVector3Array,
	normals: PackedVector3Array,
	uvs: PackedVector2Array,
	uv2s: PackedVector2Array,
	colors: PackedColorArray,
	wx: float,
	wz: float,
	origin_v3: Vector3,
	min_x: float,
	min_z: float,
	span_x: float,
	span_z: float,
	depth_m: float,
	sdf_m: float,
	shore_foam_w: float,
	masonry_shore: bool
) -> int:
	var idx: int = verts.size()
	verts.append(Vector3(wx - origin_v3.x, 0.0, wz - origin_v3.z))
	normals.append(Vector3.UP)
	uvs.append(Vector2(clampf((wx - min_x) / span_x, 0.0, 1.0), clampf((wz - min_z) / span_z, 0.0, 1.0)))
	var safe_d: float = maxf(depth_m, 0.02)
	var safe_s: float = maxf(sdf_m, 0.0)
	uv2s.append(Vector2(safe_d, safe_s))
	var shore_foam: float = pow(clampf(1.0 - safe_s / maxf(shore_foam_w, 0.35), 0.0, 1.0), 1.45)
	var pier_foam: float = (shore_foam * 0.85) if masonry_shore else (shore_foam * 0.25)
	var edge_fade: float = clampf(safe_s / 1.5, 0.0, 1.0)
	colors.append(Color(clampf(shore_foam, 0.0, 1.0), clampf(pier_foam, 0.0, 1.0), 1.0, edge_fade))
	return idx


static func _append_body_tri(verts: PackedVector3Array, indices: PackedInt32Array, i0: int, i1: int, i2: int) -> void:
	var a: Vector3 = verts[i0]
	var b: Vector3 = verts[i1]
	var c: Vector3 = verts[i2]
	var cross_y: float = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)
	if absf(cross_y) <= 1e-8:
		return
	if cross_y > 0.0:
		indices.append(i0)
		indices.append(i1)
		indices.append(i2)
	else:
		indices.append(i0)
		indices.append(i2)
		indices.append(i1)


static func _eval_body_depth(
	wx: float,
	wz: float,
	sdf_m: float,
	min_x: float,
	min_z: float,
	span_x: float,
	span_z: float,
	surface_y: float,
	bed_grid: PackedFloat32Array,
	bed_w: int,
	bed_h: int,
	bed_step_x: float,
	bed_step_z: float,
	min_depth_m: float,
	default_max_depth: float
) -> float:
	if not bed_grid.is_empty() and bed_w >= 2 and bed_h >= 2:
		var fx: float = clampf((wx - min_x) / maxf(bed_step_x, 1e-4), 0.0, float(bed_w - 1))
		var fz: float = clampf((wz - min_z) / maxf(bed_step_z, 1e-4), 0.0, float(bed_h - 1))
		var x0: int = int(floor(fx))
		var z0: int = int(floor(fz))
		var x1: int = mini(x0 + 1, bed_w - 1)
		var z1: int = mini(z0 + 1, bed_h - 1)
		var tx: float = fx - float(x0)
		var tz: float = fz - float(z0)
		var bed_y: float = _bilerp(bed_grid, z0 * bed_w + x0, z0 * bed_w + x1, z1 * bed_w + x0, z1 * bed_w + x1, tx, tz)
		return maxf(surface_y - bed_y, min_depth_m)
	var ref_r: float = maxf(minf(span_x, span_z) * 0.45, 1.0)
	var t: float = clampf(sdf_m / ref_r, 0.0, 1.0)
	return maxf(lerpf(minf(0.14, default_max_depth * 0.35), default_max_depth, pow(t, 0.78)), min_depth_m)


static func _parse_body_polygon_xz(body: Dictionary) -> PackedVector2Array:
	var out := PackedVector2Array()
	var raw: Variant = body.get("polygon", body.get("polygon_xz", PackedVector2Array()))
	if raw is PackedVector2Array:
		return raw as PackedVector2Array
	if raw is Array:
		for item: Variant in (raw as Array):
			if item is Vector2:
				out.append(item as Vector2)
			elif item is Array and (item as Array).size() >= 2:
				var a: Array = item as Array
				out.append(Vector2(float(a[0]), float(a[1])))
		if out.size() >= 3:
			return out
	if body.has("bounds_xz") and body["bounds_xz"] is Array and (body["bounds_xz"] as Array).size() >= 4:
		var b: Array = body["bounds_xz"] as Array
		out.append(Vector2(float(b[0]), float(b[1])))
		out.append(Vector2(float(b[2]), float(b[1])))
		out.append(Vector2(float(b[2]), float(b[3])))
		out.append(Vector2(float(b[0]), float(b[3])))
	return out


static func _signed_dist_to_packed_polygon(p: Vector2, poly: PackedVector2Array) -> float:
	var n: int = poly.size()
	if n < 3:
		return -1.0
	var inside: bool = false
	var min_d: float = INF
	var j: int = n - 1
	for i: int in range(n):
		var pi: Vector2 = poly[i]
		var pj: Vector2 = poly[j]
		if (pi.y > p.y) != (pj.y > p.y):
			var x_cross: float = (pj.x - pi.x) * (p.y - pi.y) / (pj.y - pi.y) + pi.x
			if p.x < x_cross:
				inside = not inside
		var ab: Vector2 = pi - pj
		var lsq: float = ab.length_squared()
		var seg_d: float = p.distance_to(pj) if lsq <= 1e-8 else p.distance_to(pj + ab * clampf((p - pj).dot(ab) / lsq, 0.0, 1.0))
		if seg_d < min_d:
			min_d = seg_d
		j = i
	return min_d if inside else -min_d


static func _cell_overlaps_polygon_edges(x0: float, z0: float, x1: float, z1: float, poly: PackedVector2Array) -> bool:
	var n: int = poly.size()
	for i: int in range(n):
		var a: Vector2 = poly[i]
		var b: Vector2 = poly[(i + 1) % n]
		if maxf(a.x, b.x) < x0 or minf(a.x, b.x) > x1 or maxf(a.y, b.y) < z0 or minf(a.y, b.y) > z1:
			continue
		return true
	return false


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
const RIVER_SURFACE_SHADER_PATH: String = "res://shaders/river_surface.gdshader"
const WATERFALL_VOLUME_SHADER_PATH: String = "res://shaders/seed_waterfall_volume.gdshader"

const DEFAULT_COMPOSITION_PATH: String = "res://data/capital_composition_v06.json"
const DEFAULT_WATERFRONT_PATH: String = "res://data/capital_waterfront_v06.json"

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
	"aerial_fog_enabled": false,
}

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
	if mat != null and not _water_materials.has(mat):
		_water_materials.append(mat)


func register_river_material(mat: ShaderMaterial) -> void:
	if mat != null and not _river_materials.has(mat):
		_river_materials.append(mat)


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
	_push_reflection_uniforms()
	_last_binding_digest = _compute_binding_digest()
	return get_reflection_tier_config(_quality_tier)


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
	_push_reflection_uniforms()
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
	var viewport_updated: bool = false
	if _planar_viewport != null and is_instance_valid(_planar_viewport):
		if DisplayServer.get_name() == "headless":
			_planar_viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
		elif within_range_and_view:
			var wake_from_idle: bool = not _planar_last_was_active
			if wake_from_idle or (_planar_sync_frame % PLANAR_REFLECTION_UPDATE_STRIDE) == 0:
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
		"reflection_mode": str(cfg["reflection_mode"]),
		"planar_reflection_enabled": bool(cfg["planar_reflection_enabled"]),
		"planar_resolution": int(cfg["planar_resolution"]),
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

	_push_lighting_uniforms()
	_push_reflection_uniforms()
	_last_binding_digest = _compute_binding_digest()

	return {
		"ok": true,
		"preset_id": str(_lighting_sync["preset_id"]),
		"sun_direction": sun_dir,
		"daylight_factor": day_fac,
		"is_night": is_night,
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
		var res: int = maxi(int(cfg["planar_resolution"]), 128)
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
		if mat == null:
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
		if rmat == null:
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


func _push_lighting_uniforms() -> void:
	var sun_col: Color = _lighting_sync["sun_color"] as Color
	var sun_en: float = float(_lighting_sync["sun_energy"])
	var amb_col: Color = _lighting_sync["ambient_color"] as Color
	var amb_en: float = float(_lighting_sync["ambient_energy"])
	var sky_top: Color = _lighting_sync["sky_top_color"] as Color
	var sky_hor: Color = _lighting_sync["sky_horizon_color"] as Color
	var sky_night: Color = _lighting_sync["sky_night_color"] as Color
	var sil_col: Color = _lighting_sync["city_silhouette_color"] as Color
	var exposure: float = float(_lighting_sync["tonemap_exposure"])
	var day_fac: float = float(_lighting_sync["daylight_factor"])
	var is_night: bool = bool(_lighting_sync["is_night"])
	var wind_dir: Vector2 = _lighting_sync["wind_dir_xz"] as Vector2
	var wind_spd: float = float(_lighting_sync["wind_speed_mps"])
	var glint_cap: float = 0.0 if is_night else 1.15
	var legacy_sun_readback: bool = not bool(_lighting_sync.get("native_atmosphere", false))
	var sun_dir: Vector3 = _lighting_sync["sun_direction"] as Vector3
	var aerial_on: bool = bool(_lighting_sync.get("aerial_fog_enabled", false))
	var aerial_start: float = float(_lighting_sync.get("aerial_near_start_m", 192.0))

	for mat: ShaderMaterial in _water_materials:
		if mat == null:
			continue
		if legacy_sun_readback:
			mat.set_shader_parameter("sun_direction", sun_dir)
			mat.set_shader_parameter("aerial_sun_dir", sun_dir)
		mat.set_shader_parameter("daylight_factor", day_fac)
		mat.set_shader_parameter("sun_color", sun_col)
		mat.set_shader_parameter("sun_energy", sun_en)
		mat.set_shader_parameter("ambient_energy", amb_en)
		mat.set_shader_parameter("lighting_exposure", exposure)
		mat.set_shader_parameter("sun_glint_cap", glint_cap)
		mat.set_shader_parameter("sky_zenith_reflect", sky_top)
		mat.set_shader_parameter("sky_horizon_reflect", sky_hor)
		mat.set_shader_parameter("sky_day_reflect", sky_top.lerp(sky_hor, 0.45))
		mat.set_shader_parameter("sky_night_reflect", sky_night)
		mat.set_shader_parameter("city_silhouette_color", sil_col)
		mat.set_shader_parameter("wind_dir_xz", wind_dir)
		mat.set_shader_parameter("wind_speed_mps", wind_spd)
		mat.set_shader_parameter("aerial_fog_enabled", aerial_on)
		mat.set_shader_parameter("aerial_near_start_m", aerial_start)

	for rmat: ShaderMaterial in _river_materials:
		if rmat == null:
			continue
		if legacy_sun_readback:
			rmat.set_shader_parameter("sun_direction", sun_dir)
			rmat.set_shader_parameter("aerial_sun_dir", sun_dir)
		rmat.set_shader_parameter("daylight_factor", day_fac)
		rmat.set_shader_parameter("sun_color", sun_col)
		rmat.set_shader_parameter("sun_energy", sun_en)
		rmat.set_shader_parameter("lighting_exposure", exposure)
		rmat.set_shader_parameter("sun_glint_cap", glint_cap)
		rmat.set_shader_parameter("sky_zenith_reflect", sky_top)
		rmat.set_shader_parameter("sky_horizon_reflect", sky_hor)
		rmat.set_shader_parameter("sky_reflect_tint", sky_top.lerp(sky_hor, 0.45))
		rmat.set_shader_parameter("sky_night_reflect", sky_night)
		rmat.set_shader_parameter("city_silhouette_color", sil_col)
		rmat.set_shader_parameter("aerial_fog_enabled", aerial_on)
		rmat.set_shader_parameter("aerial_near_start_m", aerial_start)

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

	# The atmosphere also advances this clock. Changing the gate alone must
	# never rewind the falling streaks to the last domain bind time.
	for wfmat: ShaderMaterial in _waterfall_materials:
		if wfmat != null:
			wfmat.set_shader_parameter("sim_time", _sim_time_s)


func _push_waterfall_uniforms_and_visibility() -> void:
	for wfmat: ShaderMaterial in _waterfall_materials:
		if wfmat == null:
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

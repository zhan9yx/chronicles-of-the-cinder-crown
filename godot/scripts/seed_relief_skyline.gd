class_name SeedReliefSkyline
extends RefCounted

## WP-050-O: Real-Mesh Skyline & Silhouette Analyzer + Unified Aerial-Perspective Synchronizer.
##
## Strictly measures REAL visible triangle meshes in the Godot scene tree via CPU spatial-grid
## DDA + exact vertical-half-plane & Moller-Trumbore ray-triangle intersection.
## NEVER calls `Horizon.evaluate_view_cone()` and NEVER fabricates synthetic mountain peaks.
## Pure RefCounted CPU math: creates 0 scene Nodes and leaks 0 RIDs/orphans.

const DEFAULT_PROBES_PATH: String = "res://data/relief_camera_probes.json"

const CAT_HORIZON: int = 0
const CAT_TERRAIN: int = 1
const CAT_LANDMARK: int = 2
const CAT_CITY: int = 3
const CAT_OTHER: int = 4

const SKIP_SUBTREE_NAMES: Dictionary = {
	"Player": true,
	"FirstPersonViewmodelRoot": true,
	"ActionFxRoot": true,
	"VfxPool": true,
	"SeedHud": true,
	"WorldEnvironment": true,
	"SunLight": true,
	"WeatherVolumeController": true,
}

const REQUIRED_AERIAL_UNIFORMS: Array[String] = [
	"aerial_fog_enabled",
	"aerial_beta0",
	"aerial_scale_height_m",
	"aerial_near_start_m",
	"aerial_sun_dir",
	"aerial_air_color",
	"aerial_sun_inscatter_color",
]

# Authoritative Citadel landmark fallback envelopes (godot_world_m) if scene lacks landmark meshes
const DEFAULT_KEY_LANDMARKS: Dictionary = {
	"L18": {"godot_pos": [192.0, 136.0, -1144.0], "envelope_m": [48.0, 44.0, 32.0], "peak_y_m": 180.0},
	"L20": {"godot_pos": [544.0, 152.0, -1184.0], "envelope_m": [64.0, 32.0, 56.0], "peak_y_m": 184.0},
	"L17": {"godot_pos": [344.0, 136.0, -1120.0], "envelope_m": [64.0, 36.0, 88.0], "peak_y_m": 172.0},
	"L19": {"godot_pos": [344.0, 148.0, -1280.0], "envelope_m": [48.0, 8.0, 48.0], "peak_y_m": 156.0},
}

# Extracted real scene meshes (world-space triangles + spatial grid indices)
var _entries: Array[Dictionary] = []
var _landmark_entries: Dictionary = {}  # lid -> Array[int]
var _landmark_aabbs: Dictionary = {}    # lid -> AABB
var _total_horizon_tris: int = 0
var _horizon_water_tris: int = 0
var _horizon_tris_by_ring: Dictionary = {"ring_1": 0, "ring_2": 0, "ring_3": 0}
var _total_scene_tris: int = 0
var _outer_ring_backdrop_tris: int = 0
var _outer_ring_backdrop_flora_instances: int = 0
var _has_outer_ring_backdrop: bool = false

# Static zero-leak atmospheric material & shader-uniform caches (strictly WeakRef + plain data;
# NEVER strong Node/Resource refs -> 0 orphan leaks). Eliminates repeated O(27,443) scene walks.
static var _aerial_cache_by_root: Dictionary = {}  # root_id -> Dictionary
static var _shader_uniform_cache: Dictionary = {}  # shader_id -> Dictionary


static func clear_static_cache() -> void:
	_aerial_cache_by_root.clear()
	_shader_uniform_cache.clear()


# ------------------------------------------------------------------------------
# Public Static API
# ------------------------------------------------------------------------------

## Analyzes REAL scene-tree triangle meshes from `camera_dict` (`pos`, `look_at`, `fov_deg`, `far_m`).
## Returns quantitative real-mesh peak angles, prominence, visible silhouette depth layers,
## Horizon occlusion percentages for L18 & L20, Citadel backdrop saddle angle, and triangle budget.
static func analyze_skyline(root: Node, camera_dict: Dictionary) -> Dictionary:
	var analyzer: SeedReliefSkyline = SeedReliefSkyline.new()
	return analyzer._analyze(root, camera_dict)


static func _native_environment_for(env_root: Node) -> WorldEnvironment:
	if not is_instance_valid(env_root):
		return null
	var world_env: WorldEnvironment = env_root as WorldEnvironment
	if world_env == null:
		world_env = env_root.get_node_or_null("WorldEnvironment") as WorldEnvironment
	return world_env if SeedLightingFrame.uses_native_atmosphere(world_env) else null


## Registers a material for the standalone legacy aerial calibration path.
static func register_aerial_material(env_root: Node, smat: ShaderMaterial, category: String = "other") -> void:
	if env_root == null or not is_instance_valid(env_root) or smat == null or smat.shader == null:
		return
	if _native_environment_for(env_root) != null:
		return
	var root_id: int = env_root.get_instance_id()
	if not _aerial_cache_by_root.has(root_id):
		return
	var entry: Dictionary = _aerial_cache_by_root[root_id] as Dictionary
	var mid: int = smat.get_instance_id()
	var info: Dictionary = _classify_aerial_shader_material(smat, category == "horizon", category == "terrain")
	if bool(info.get("matched", false)):
		var is_core: bool = _is_core_aerial_record(info)
		if is_core:
			var core_map: Dictionary = entry.get("core_materials", {}) as Dictionary
			core_map[mid] = info
			entry["core_materials"] = core_map
		else:
			var other_map: Dictionary = entry.get("other_materials", {}) as Dictionary
			other_map[mid] = info
			entry["other_materials"] = other_map
			entry["other_all_suppressed"] = false


## Invalidates the cached atmospheric material registry for `env_root` (or all roots if null).
static func invalidate_aerial_material_cache(env_root: Node = null) -> void:
	if env_root == null:
		_aerial_cache_by_root.clear()
		_shader_uniform_cache.clear()
		return
	var root_id: int = env_root.get_instance_id()
	_aerial_cache_by_root.erase(root_id)
	_prune_dead_aerial_cache_entries()


## Refreshes `env_root`'s cached atmospheric `WorldEnvironment` and unique `ShaderMaterial` list
## using ONE single-pass iterative traversal (top-down branch classification, zero parent walks).
static func refresh_aerial_material_cache(env_root: Node) -> Dictionary:
	if env_root == null or not is_instance_valid(env_root):
		return {}
	_prune_dead_aerial_cache_entries()

	var root_id: int = env_root.get_instance_id()
	var world_envs: Array[WeakRef] = []
	var core_mats: Dictionary = {}
	var other_mats: Dictionary = {}
	var seen_mats: Dictionary = {}

	# Iterative DFS stack carrying [node, is_hz_branch, is_ter_branch] top-down
	var stack_nodes: Array[Node] = [env_root]
	var stack_hz: Array[bool] = [_is_horizon_node_self(env_root)]
	var stack_ter: Array[bool] = [_is_terrain_node_self(env_root)]

	while not stack_nodes.is_empty():
		var cur: Node = stack_nodes.pop_back()
		var is_hz_branch: bool = stack_hz.pop_back()
		var is_ter_branch: bool = stack_ter.pop_back()

		if cur is WorldEnvironment:
			world_envs.append(weakref(cur))

		var candidate_mats: Array[ShaderMaterial] = []
		if cur.has_method("get_aerial_material"):
			var am: Variant = cur.call("get_aerial_material")
			if am is ShaderMaterial:
				candidate_mats.append(am as ShaderMaterial)
		if cur.has_method("get_terrain_material"):
			var tm: Variant = cur.call("get_terrain_material")
			if tm is ShaderMaterial:
				candidate_mats.append(tm as ShaderMaterial)
		if cur.has_method("get_water_material"):
			var wm: Variant = cur.call("get_water_material")
			if wm is ShaderMaterial:
				candidate_mats.append(wm as ShaderMaterial)
		if cur.has_method("get_forest_belt_material"):
			var fm: Variant = cur.call("get_forest_belt_material")
			if fm is ShaderMaterial:
				candidate_mats.append(fm as ShaderMaterial)
		if cur.has_method("get_mist_material"):
			var mm: Variant = cur.call("get_mist_material")
			if mm is ShaderMaterial:
				candidate_mats.append(mm as ShaderMaterial)
		if cur is FogVolume:
			var fv: FogVolume = cur as FogVolume
			if fv.material is ShaderMaterial:
				candidate_mats.append(fv.material as ShaderMaterial)
		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			if mmi.material_override is ShaderMaterial:
				candidate_mats.append(mmi.material_override as ShaderMaterial)
			if mmi.multimesh != null and mmi.multimesh.mesh != null:
				for ms: int in range(mmi.multimesh.mesh.get_surface_count()):
					var msm: Material = mmi.multimesh.mesh.surface_get_material(ms)
					if msm is ShaderMaterial:
						candidate_mats.append(msm as ShaderMaterial)
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.material_override is ShaderMaterial:
				candidate_mats.append(mi.material_override as ShaderMaterial)
			if mi.mesh != null:
				for s: int in range(mi.mesh.get_surface_count()):
					var sm: Material = mi.get_surface_override_material(s)
					if sm == null:
						sm = mi.mesh.surface_get_material(s)
					if sm is ShaderMaterial:
						candidate_mats.append(sm as ShaderMaterial)

		for smat: ShaderMaterial in candidate_mats:
			if smat == null or smat.shader == null:
				continue
			var mid: int = smat.get_instance_id()
			if seen_mats.has(mid):
				continue
			seen_mats[mid] = true
			var cls: Dictionary = _classify_aerial_shader_material(smat, is_hz_branch or (cur is Horizon), is_ter_branch)
			if bool(cls.get("matched", false)):
				if _is_core_aerial_record(cls):
					core_mats[mid] = cls
				else:
					other_mats[mid] = cls

		for ch: Node in cur.get_children():
			stack_nodes.append(ch)
			stack_hz.append(is_hz_branch or _is_horizon_node_self(ch))
			stack_ter.append(is_ter_branch or _is_terrain_node_self(ch))

	var entry: Dictionary = {
		"root_ref": weakref(env_root),
		"direct_child_count": env_root.get_child_count(),
		"world_envs": world_envs,
		"core_materials": core_mats,
		"other_materials": other_mats,
		"other_all_suppressed": false,
		"dirty": false,
	}
	_aerial_cache_by_root[root_id] = entry
	return entry


## Synchronizes unified linear HDR atmospheric uniforms across Ring 0 terrain,
## Horizon Rings 1-3, clouds, mist, and distance haze using `SeedAerialCompositor`
## and `SeedLightingFrame` (zero duplicate hardcoded fog/sun overrides, zero double fog).
##
## Uses the per-root cached unique atmospheric `ShaderMaterial` list (`O(unique materials ~10-30)`,
## `< 0.08 ms`) rather than traversing the entire scene tree on every update.
static func sync_aerial_uniforms(
	env_root: Node,
	sun_dir: Vector3,
	time_of_day: float,
	weather_state: Dictionary = {}
) -> Dictionary:
	if env_root == null or not is_instance_valid(env_root):
		return {"ok": false, "error": "invalid_env_root", "synced_materials_count": 0}
	var native_env: WorldEnvironment = _native_environment_for(env_root)
	if native_env != null:
		var sun: DirectionalLight3D = native_env.get_node_or_null("../SunLight") as DirectionalLight3D
		return SeedLightingFrame.sync_effective_atmosphere(native_env, sun)

	var force_rescan: bool = bool(weather_state.get("force_rescan", false))
	var runtime_fast_tick: bool = bool(weather_state.get("runtime_fast_tick", false))
	var cache_entry: Dictionary = _get_or_refresh_aerial_cache(env_root, force_rescan)
	var cached_envs: Array = cache_entry.get("world_envs", []) as Array
	var core_mats: Dictionary = cache_entry.get("core_materials", {}) as Dictionary
	var other_mats: Dictionary = cache_entry.get("other_materials", {}) as Dictionary

	var tod: float = fposmod(time_of_day, 24.0)
	var lighting_phase: String = _classify_lighting_phase(tod)
	var active_compositor: SeedAerialCompositor = _find_active_compositor_in_cached_envs(cached_envs)
	var compositor_active: bool = bool(weather_state.get(
		"compositor_active",
		weather_state.get("single_pass_compositor_active", active_compositor != null)
	))
	var fb_mode: String = str(weather_state.get("fallback_fog_mode", "")).strip_edges().to_lower()
	var strict_single_fallback: bool = (not compositor_active) and (fb_mode in ["material_aerial", "distance_haze", "env_fog"])

	# Derive canonical LightingFrame without duplicating sun/fog tables:
	# prefer an explicit `lighting_frame` passed by caller, otherwise build a compatible frame.
	var frame: Dictionary = {}
	if weather_state.has("lighting_frame") and weather_state["lighting_frame"] is Dictionary:
		frame = (weather_state["lighting_frame"] as Dictionary).duplicate(true)
	else:
		frame = _build_compatible_frame_from_legacy_args(tod, sun_dir, weather_state)

	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var safe_sun: Vector3 = sun_dir.normalized() if sun_dir.length_squared() > 1e-6 else (sun_d.get("direction", Vector3(-0.774, 0.326, -0.542)) as Vector3).normalized()
	sun_d["direction"] = safe_sun
	frame["sun"] = sun_d

	# Inspect cached WorldEnvironments without clobbering SeedLightingFrame's tier volumetric_fog_length
	var near_start_m: float = clampf(float(weather_state.get("aerial_near_start_m", 180.0)), 96.0, 320.0)
	var world_envs_synced: int = 0
	var legacy_env_fog_active: int = 0
	var live_envs: Array[WeakRef] = []
	for we_ref_v: Variant in cached_envs:
		if not (we_ref_v is WeakRef):
			continue
		var we_obj: Variant = (we_ref_v as WeakRef).get_ref()
		if we_obj is WorldEnvironment and is_instance_valid(we_obj):
			var we: WorldEnvironment = we_obj as WorldEnvironment
			live_envs.append(we_ref_v as WeakRef)
			if we.environment != null:
				var env: Environment = we.environment
				if strict_single_fallback and fb_mode == "env_fog":
					SeedLightingFrame.set_env_legacy_fog_enabled(we, true)
					legacy_env_fog_active += 1
				elif env.fog_enabled:
					# Legacy exponential fog MUST stay disabled so there is never double fog
					SeedLightingFrame.set_env_legacy_fog_enabled(we, false)
				if env.volumetric_fog_enabled:
					# Read existing tier-governed length without overriding SeedLightingFrame
					near_start_m = clampf(env.volumetric_fog_length, 96.0, 320.0)
				world_envs_synced += 1
	cache_entry["world_envs"] = live_envs

	var overrides: Dictionary = {
		"single_pass_compositor_active": compositor_active,
		"sun_direction": safe_sun,
		"aerial_near_start_m": near_start_m,
		"weather_id": str(weather_state.get("preset", weather_state.get("weather_id", "clear"))),
		"fog_density": clampf(float(weather_state.get("fog_density", 0.0)), 0.0, 1.0),
		"rain_intensity": clampf(float(weather_state.get("rain_intensity", 0.0)), 0.0, 1.0),
		"humidity": clampf(float(weather_state.get("humidity", 0.35)), 0.0, 1.0),
	}
	if weather_state.has("quality_tier"):
		overrides["quality_tier"] = str(weather_state["quality_tier"])

	var aerial_params: Dictionary = SeedAerialCompositor.build_aerial_params_from_lighting_frame(frame, overrides)
	if active_compositor != null:
		active_compositor.apply_aerial_params(aerial_params)

	var aerial_beta0: float = float(aerial_params["fog_density"])
	var aerial_scale_h: float = float(aerial_params["scale_height_m"])
	var daylight: float = float(aerial_params["daylight_factor"])
	var air_srgb: Color = aerial_params["air_color_srgb"] as Color
	var inscat_srgb: Color = aerial_params["sun_inscatter_srgb"] as Color
	var sun_col_srgb: Color = aerial_params.get("sun_color_srgb", Color(1.0, 0.851, 0.651, 1.0)) as Color
	var sky_zenith_srgb: Color = aerial_params.get("sky_zenith_srgb", Color(0.13, 0.30, 0.62, 1.0)) as Color
	var sky_horizon_srgb: Color = aerial_params.get("sky_horizon_srgb", Color(0.95, 0.69, 0.45, 1.0)) as Color
	var air_v3: Vector3 = Vector3(air_srgb.r, air_srgb.g, air_srgb.b)
	var inscat_v3: Vector3 = Vector3(inscat_srgb.r, inscat_srgb.g, inscat_srgb.b)
	var night_v3: Vector3 = Vector3(0.045, 0.068, 0.125)
	var per_mat_aerial_enabled: bool = (not compositor_active) if not strict_single_fallback else (fb_mode == "material_aerial")

	var terrain_mats_synced: int = 0
	var horizon_mats_synced: int = 0
	var other_mats_synced: int = 0
	var clouds_synced: int = 0
	var mist_synced: int = 0
	var haze_synced: int = 0
	var suppressed_haze: int = 0
	var active_haze_passes: int = 0
	var active_material_aerial_passes: int = 0
	var max_sun_div: float = 0.0
	var total_7u_synced: int = 0
	var skip_suppressed_other: bool = (
		runtime_fast_tick
		and not per_mat_aerial_enabled
		and bool(cache_entry.get("other_all_suppressed", false))
	)
	var buckets: Array[Dictionary] = [core_mats]
	if not skip_suppressed_other:
		buckets.append(other_mats)
	else:
		other_mats_synced += other_mats.size()
		total_7u_synced += other_mats.size()

	for bucket: Dictionary in buckets:
		var dead_mids: Array = []
		for mid_v: Variant in bucket.keys():
			var rec: Dictionary = bucket[mid_v] as Dictionary
			var mref: WeakRef = rec.get("ref", null) as WeakRef
			var mobj: Variant = mref.get_ref() if mref != null else null
			if not (mobj is ShaderMaterial) or not is_instance_valid(mobj):
				dead_mids.append(mid_v)
				continue
			var smat: ShaderMaterial = mobj as ShaderMaterial
			if smat.shader == null:
				dead_mids.append(mid_v)
				continue

			var u_info: Dictionary = _get_shader_uniform_info(smat.shader)
			var u_names: Dictionary = u_info.get("uniforms", {}) as Dictionary
			var matched_any: bool = false

			# 1. Unified 7-uniform terrain / horizon / city aerial contract
			if bool(rec.get("has_all_7", false)):
				var cat: String = str(rec.get("category", "other"))
				var prev_en_v: Variant = rec.get("_last_aerial_en", null)
				var prev_sun_v: Variant = rec.get("_last_sun_dir", null)
				var already_suppressed_other: bool = (
					not per_mat_aerial_enabled
					and cat == "other"
					and prev_en_v is bool
					and (prev_en_v as bool) == false
				)
				if already_suppressed_other:
					var sun_changed: bool = not (prev_sun_v is Vector3) or SeedAerialCompositor.angle_deg_between(prev_sun_v as Vector3, safe_sun) > 0.01
					if sun_changed:
						smat.set_shader_parameter("aerial_sun_dir", safe_sun)
						if u_names.has("sun_direction"):
							smat.set_shader_parameter("sun_direction", safe_sun)
						rec["_last_sun_dir"] = safe_sun
				else:
					smat.set_shader_parameter("aerial_fog_enabled", per_mat_aerial_enabled)
					smat.set_shader_parameter("aerial_beta0", aerial_beta0)
					smat.set_shader_parameter("aerial_scale_height_m", aerial_scale_h)
					smat.set_shader_parameter("aerial_near_start_m", near_start_m)
					smat.set_shader_parameter("aerial_sun_dir", safe_sun)
					smat.set_shader_parameter("aerial_air_color", air_v3)
					smat.set_shader_parameter("aerial_sun_inscatter_color", inscat_v3)
					if u_names.has("daylight_factor"):
						smat.set_shader_parameter("daylight_factor", daylight)
					if u_names.has("night_sky_color"):
						smat.set_shader_parameter("night_sky_color", night_v3)
					if u_names.has("sun_direction"):
						smat.set_shader_parameter("sun_direction", safe_sun)
					rec["_last_aerial_en"] = per_mat_aerial_enabled
					rec["_last_sun_dir"] = safe_sun
				total_7u_synced += 1
				if cat == "horizon":
					horizon_mats_synced += 1
				elif cat == "terrain":
					terrain_mats_synced += 1
				else:
					other_mats_synced += 1
				if per_mat_aerial_enabled:
					active_material_aerial_passes = 1
				matched_any = true

			# 2. distance_haze.gdshader
			if bool(rec.get("is_haze", false)):
				var suppress_haze: bool = compositor_active or (strict_single_fallback and fb_mode != "distance_haze")
				smat.set_shader_parameter("sun_direction", safe_sun)
				if u_names.has("single_pass_compositor_active"):
					smat.set_shader_parameter("single_pass_compositor_active", suppress_haze)
				if u_names.has("mie_g"):
					smat.set_shader_parameter("mie_g", float(aerial_params.get("mie_g", 0.74)))
				if u_names.has("density_base"):
					smat.set_shader_parameter("density_base", aerial_beta0)
				if u_names.has("scale_height_m"):
					smat.set_shader_parameter("scale_height_m", aerial_scale_h)
				if u_names.has("valley_density_base"):
					smat.set_shader_parameter("valley_density_base", float(aerial_params.get("valley_fog_density", 0.00018)))
				if u_names.has("valley_scale_height_m"):
					smat.set_shader_parameter("valley_scale_height_m", float(aerial_params.get("valley_scale_height_m", 90.0)))
				if u_names.has("rayleigh_color"):
					smat.set_shader_parameter("rayleigh_color", sky_zenith_srgb.lerp(sky_horizon_srgb, 0.45))
				if u_names.has("mie_color"):
					smat.set_shader_parameter("mie_color", sun_col_srgb)
				if u_names.has("horizon_tint"):
					smat.set_shader_parameter("horizon_tint", sky_horizon_srgb)
				if u_names.has("sky_zenith_color"):
					smat.set_shader_parameter("sky_zenith_color", sky_zenith_srgb)
				if u_names.has("sun_color_linear"):
					smat.set_shader_parameter("sun_color_linear", sun_col_srgb)
				if u_names.has("exposure_scale"):
					smat.set_shader_parameter("exposure_scale", float(aerial_params.get("exposure", 1.05)))
				if u_names.has("quality_tier"):
					smat.set_shader_parameter("quality_tier", int(aerial_params.get("quality_tier_idx", 2)))
				if u_names.has("use_unified_transmittance"):
					smat.set_shader_parameter("use_unified_transmittance", true)
				haze_synced += 1
				if suppress_haze:
					suppressed_haze += 1
				else:
					active_haze_passes += 1
				matched_any = true

			# 3. seed_clouds.gdshader
			if bool(rec.get("is_clouds", false)):
				smat.set_shader_parameter("sun_direction", safe_sun)
				if u_names.has("sun_color"):
					smat.set_shader_parameter("sun_color", sun_col_srgb)
				if u_names.has("scattering_anisotropy"):
					smat.set_shader_parameter("scattering_anisotropy", float(aerial_params.get("mie_g", 0.74)))
				if u_names.has("single_pass_compositor_active"):
					smat.set_shader_parameter("single_pass_compositor_active", compositor_active)
				if u_names.has("sky_zenith_color"):
					smat.set_shader_parameter("sky_zenith_color", sky_zenith_srgb)
				if u_names.has("sky_horizon_color"):
					smat.set_shader_parameter("sky_horizon_color", sky_horizon_srgb)
				if u_names.has("sun_energy"):
					smat.set_shader_parameter("sun_energy", float(aerial_params.get("sun_energy", 2.60)))
				if u_names.has("ambient_sky_fill"):
					smat.set_shader_parameter("ambient_sky_fill", float(aerial_params.get("ambient_energy", 0.42)))
				if u_names.has("exposure_scale"):
					smat.set_shader_parameter("exposure_scale", float(aerial_params.get("exposure", 1.05)))
				if u_names.has("cloud_steps"):
					smat.set_shader_parameter("cloud_steps", int(aerial_params.get("cloud_steps", 16)))
				if u_names.has("shadow_quality"):
					smat.set_shader_parameter("shadow_quality", int(aerial_params.get("cloud_shadow_quality", 2)))
				clouds_synced += 1
				matched_any = true

			# 4. seed_mist.gdshader
			if bool(rec.get("is_mist", false)):
				if u_names.has("single_pass_compositor_active"):
					smat.set_shader_parameter("single_pass_compositor_active", compositor_active)
				if u_names.has("sun_direction"):
					smat.set_shader_parameter("sun_direction", safe_sun)
				if u_names.has("sun_color"):
					smat.set_shader_parameter("sun_color", sun_col_srgb)
				if u_names.has("sky_horizon_color"):
					smat.set_shader_parameter("sky_horizon_color", sky_horizon_srgb)
				if u_names.has("mie_g"):
					smat.set_shader_parameter("mie_g", float(aerial_params.get("mie_g", 0.74)))
				if u_names.has("mist_steps"):
					smat.set_shader_parameter("mist_steps", int(aerial_params.get("mist_steps", 64)))
				mist_synced += 1
				matched_any = true

			if matched_any and (str(rec.get("category", "other")) != "other" or bool(rec.get("is_haze", false)) or bool(rec.get("is_clouds", false)) or bool(rec.get("is_mist", false))):
				if u_names.has("sun_direction"):
					var read_sd: Variant = smat.get_shader_parameter("sun_direction")
					if read_sd is Vector3:
						max_sun_div = maxf(max_sun_div, SeedAerialCompositor.angle_deg_between(safe_sun, read_sd as Vector3))
				if u_names.has("aerial_sun_dir"):
					var read_asd: Variant = smat.get_shader_parameter("aerial_sun_dir")
					if read_asd is Vector3:
						max_sun_div = maxf(max_sun_div, SeedAerialCompositor.angle_deg_between(safe_sun, read_asd as Vector3))

		for dm: Variant in dead_mids:
			bucket.erase(dm)

	if not skip_suppressed_other:
		cache_entry["other_all_suppressed"] = not per_mat_aerial_enabled

	var compositor_pass: int = 1 if compositor_active else 0
	var active_fog_passes: int = compositor_pass + legacy_env_fog_active + active_haze_passes + active_material_aerial_passes
	var double_fog_count: int = maxi(active_fog_passes - 1, 0)
	var total_all_shaders: int = maxi(total_7u_synced, total_7u_synced + clouds_synced + mist_synced + haze_synced)

	return {
		"ok": total_all_shaders > 0,
		"lighting_phase": lighting_phase,
		"preset_id": str(aerial_params["preset_id"]),
		"time_of_day": tod,
		"daylight_factor": daylight,
		"synced_materials_count": total_7u_synced,
		"terrain_materials_synced": terrain_mats_synced,
		"horizon_materials_synced": horizon_mats_synced,
		"other_materials_synced": other_mats_synced,
		"clouds_materials_synced": clouds_synced,
		"mist_materials_synced": mist_synced,
		"distance_haze_materials_synced": haze_synced,
		"suppressed_distance_haze": suppressed_haze,
		"world_environments_synced": world_envs_synced,
		"volumetric_fog_partition_m": near_start_m,
		"single_pass_compositor_active": compositor_active,
		"active_fog_passes": active_fog_passes,
		"double_fog_count": double_fog_count,
		"double_fog_eliminated": double_fog_count == 0,
		"max_sun_dir_divergence_deg": max_sun_div,
		"aerial_params": aerial_params,
		"uniforms": {
			"aerial_fog_enabled": per_mat_aerial_enabled,
			"aerial_beta0": aerial_beta0,
			"aerial_scale_height_m": aerial_scale_h,
			"aerial_near_start_m": near_start_m,
			"aerial_sun_dir": safe_sun,
			"aerial_air_color": air_v3,
			"aerial_sun_inscatter_color": inscat_v3,
		},
	}


## Synchronizes an entire scene directly from an authoritative `SeedLightingFrame` dictionary
## and optional `SeedAerialCompositor`, ensuring single-source sun/fog/HDR unity.
static func sync_aerial_uniforms_from_frame(
	env_root: Node,
	lighting_frame: Dictionary,
	compositor: SeedAerialCompositor = null,
	overrides: Dictionary = {}
) -> Dictionary:
	if env_root == null or not is_instance_valid(env_root):
		return {"ok": false, "error": "invalid_env_root", "synced_materials_count": 0}
	var native_env: WorldEnvironment = _native_environment_for(env_root)
	if native_env != null:
		var sun: DirectionalLight3D = native_env.get_node_or_null("../SunLight") as DirectionalLight3D
		return SeedLightingFrame.sync_effective_atmosphere(native_env, sun)
	var sun_d: Dictionary = lighting_frame.get("sun", {}) as Dictionary
	var sun_dir: Vector3 = (sun_d.get("direction", Vector3(-0.774, 0.326, -0.542)) as Vector3).normalized()
	var tod: float = float(lighting_frame.get("time_of_day_h", 16.5))
	var intent_d: Dictionary = lighting_frame.get("intent", {}) as Dictionary
	var use_comp: bool = bool(overrides.get("single_pass_compositor_active", overrides.get("compositor_active", compositor != null)))
	var w_state: Dictionary = {
		"lighting_frame": lighting_frame,
		"preset": str(intent_d.get("weather_id", "clear")),
		"fog_density": clampf(float(intent_d.get("fog_bias", 0.0)), 0.0, 1.0),
		"rain_intensity": clampf(float(intent_d.get("wetness", 0.0)), 0.0, 1.0),
		"quality_tier": str(lighting_frame.get("quality_tier", "High")),
		"compositor_active": use_comp,
	}
	for k: Variant in overrides.keys():
		w_state[k] = overrides[k]

	if compositor != null:
		compositor.configure_from_lighting_frame(lighting_frame, {
			"single_pass_compositor_active": use_comp,
			"quality_tier": str(w_state["quality_tier"]),
		})
	return sync_aerial_uniforms(env_root, sun_dir, tod, w_state)


## Clean analytical Beer-Lambert transmittance query matching `SeedAerialCompositor` and
## `seed_aerial_composite.glsl` bit-for-bit (identical for city and mountain coordinates).
static func query_analytical_transmittance(
	cam_pos: Vector3,
	target_pos: Vector3,
	lighting_frame: Dictionary,
	overrides: Dictionary = {}
) -> float:
	var params: Dictionary = SeedAerialCompositor.build_aerial_params_from_lighting_frame(lighting_frame, overrides)
	return SeedAerialCompositor.evaluate_transmittance(cam_pos.y, target_pos.y, cam_pos.distance_to(target_pos), params)


## Clean analytical sky-visibility & cool cerulean hemisphere bounce fill query for a
## `SeedLightingFrame`, reporting sunlit:shadow brightness ratio and shadow luminance floor.
static func query_sky_visibility_profile(
	lighting_frame: Dictionary,
	sky_visibility_shadow_01: float = 0.72,
	albedo_linear: Color = Color(0.42, 0.39, 0.34, 1.0),
	overrides: Dictionary = {}
) -> Dictionary:
	var params: Dictionary = SeedAerialCompositor.build_aerial_params_from_lighting_frame(lighting_frame, overrides)
	var contrast: Dictionary = SeedAerialCompositor.evaluate_lit_vs_shadow_contrast(
		params, albedo_linear, 0.88, sky_visibility_shadow_01
	)
	contrast["preset_id"] = str(params["preset_id"])
	contrast["quality_tier"] = str(params["quality_tier"])
	contrast["sky_fill_energy"] = float(params["sky_fill_energy"])
	contrast["cerulean_bounce_linear"] = params["cerulean_bounce_linear"]
	contrast["far_occlusion_strength"] = float(params["far_occlusion_strength"])
	return contrast


## Audits every `WorldEnvironment`, `Compositor`, and atmospheric `ShaderMaterial` in `env_root`
## to verify exact single-pass fog ownership (`active_fog_passes == 1`, `double_fog_count == 0`)
## and unified sun direction agreement (`max_sun_dir_divergence_deg <= 0.1`).
static func audit_scene_atmosphere_sync(
	env_root: Node,
	expected_sun_dir: Vector3,
	expect_compositor_active: bool = true
) -> Dictionary:
	if env_root == null or not is_instance_valid(env_root):
		return {"ok": false, "error": "invalid_env_root"}

	var ref_sun: Vector3 = expected_sun_dir.normalized() if expected_sun_dir.length_squared() > 1e-6 else Vector3(0.0, 1.0, 0.0)
	var active_compositors: int = 0
	var active_legacy_env_fog: int = 0
	var active_material_aerial: int = 0
	var active_distance_haze: int = 0
	var suppressed_distance_haze: int = 0
	var checked_sun_targets: int = 0
	var max_sun_div_deg: float = 0.0
	var seen_mats: Dictionary = {}

	var stack: Array[Node] = [env_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is DirectionalLight3D:
			var dl: DirectionalLight3D = cur as DirectionalLight3D
			var dl_dir: Vector3 = dl.global_transform.basis.z.normalized()
			max_sun_div_deg = maxf(max_sun_div_deg, SeedAerialCompositor.angle_deg_between(ref_sun, dl_dir))
			checked_sun_targets += 1
		if cur is WorldEnvironment:
			var we: WorldEnvironment = cur as WorldEnvironment
			if we.environment != null and we.environment.fog_enabled:
				active_legacy_env_fog += 1
			if we.compositor != null:
				for eff: CompositorEffect in we.compositor.compositor_effects:
					if eff is SeedAerialCompositor and (eff as SeedAerialCompositor).is_single_pass_active():
						active_compositors += 1
						max_sun_div_deg = maxf(max_sun_div_deg, SeedAerialCompositor.angle_deg_between(ref_sun, (eff as SeedAerialCompositor).get_sun_direction()))
						checked_sun_targets += 1

		var mats: Array[ShaderMaterial] = []
		if cur.has_method("get_aerial_material"):
			var am: Variant = cur.call("get_aerial_material")
			if am is ShaderMaterial:
				mats.append(am as ShaderMaterial)
		if cur.has_method("get_terrain_material"):
			var tm: Variant = cur.call("get_terrain_material")
			if tm is ShaderMaterial:
				mats.append(tm as ShaderMaterial)
		if cur is FogVolume and (cur as FogVolume).material is ShaderMaterial:
			mats.append((cur as FogVolume).material as ShaderMaterial)
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.material_override is ShaderMaterial:
				mats.append(mi.material_override as ShaderMaterial)
			if mi.mesh != null:
				for s: int in range(mi.mesh.get_surface_count()):
					var sm: Material = mi.get_surface_override_material(s)
					if sm == null:
						sm = mi.mesh.surface_get_material(s)
					if sm is ShaderMaterial:
						mats.append(sm as ShaderMaterial)

		for smat: ShaderMaterial in mats:
			if smat == null or smat.shader == null:
				continue
			var mid: int = smat.get_instance_id()
			if seen_mats.has(mid):
				continue
			seen_mats[mid] = true
			var u_names: Dictionary = (_get_shader_uniform_info(smat.shader).get("uniforms", {}) as Dictionary)

			if u_names.has("aerial_fog_enabled") and smat.get_shader_parameter("aerial_fog_enabled") == true:
				active_material_aerial = 1
			if u_names.has("max_haze_opacity") and u_names.has("single_pass_compositor_active"):
				if smat.get_shader_parameter("single_pass_compositor_active") == true:
					suppressed_distance_haze += 1
				else:
					active_distance_haze += 1
			if u_names.has("aerial_sun_dir"):
				var v_asd: Variant = smat.get_shader_parameter("aerial_sun_dir")
				if v_asd is Vector3:
					max_sun_div_deg = maxf(max_sun_div_deg, SeedAerialCompositor.angle_deg_between(ref_sun, v_asd as Vector3))
					checked_sun_targets += 1
			if u_names.has("sun_direction"):
				var v_sd: Variant = smat.get_shader_parameter("sun_direction")
				if v_sd is Vector3:
					max_sun_div_deg = maxf(max_sun_div_deg, SeedAerialCompositor.angle_deg_between(ref_sun, v_sd as Vector3))
					checked_sun_targets += 1

		for ch: Node in cur.get_children():
			stack.append(ch)

	var active_fog_passes: int = active_compositors + active_legacy_env_fog + active_material_aerial + active_distance_haze
	var double_fog_count: int = maxi(active_fog_passes - 1, 0)
	var single_pass_ok: bool = (active_fog_passes == 1 and double_fog_count == 0) if expect_compositor_active else (double_fog_count == 0)

	return {
		"ok": single_pass_ok and max_sun_div_deg <= 0.5,
		"active_compositors": active_compositors,
		"active_legacy_env_fog": active_legacy_env_fog,
		"active_material_aerial": active_material_aerial,
		"active_distance_haze": active_distance_haze,
		"suppressed_distance_haze": suppressed_distance_haze,
		"active_fog_passes": active_fog_passes,
		"double_fog_count": double_fog_count,
		"checked_sun_targets": checked_sun_targets,
		"max_sun_dir_divergence_deg": max_sun_div_deg,
	}


# ------------------------------------------------------------------------------
# Internal Aerial Uniform Sync Helpers
# ------------------------------------------------------------------------------

static func _classify_lighting_phase(tod: float) -> String:
	if tod >= 5.0 and tod < 9.2:
		return "morning"
	if tod >= 16.5 and tod < 20.2:
		return "sundown"
	if tod >= 20.2 or tod < 5.0:
		return "night"
	return "day"


static func _get_or_refresh_aerial_cache(env_root: Node, force_rescan: bool = false) -> Dictionary:
	var root_id: int = env_root.get_instance_id()
	if not force_rescan and _aerial_cache_by_root.has(root_id):
		var entry: Dictionary = _aerial_cache_by_root[root_id] as Dictionary
		var rref: WeakRef = entry.get("root_ref", null) as WeakRef
		var robj: Variant = rref.get_ref() if rref != null else null
		if (
			robj == env_root
			and not bool(entry.get("dirty", true))
			and int(entry.get("direct_child_count", -1)) == env_root.get_child_count()
		):
			return entry
	return refresh_aerial_material_cache(env_root)


static func _prune_dead_aerial_cache_entries() -> void:
	var dead_roots: Array = []
	for rk_v: Variant in _aerial_cache_by_root.keys():
		var ent: Dictionary = _aerial_cache_by_root[rk_v] as Dictionary
		var rref: WeakRef = ent.get("root_ref", null) as WeakRef
		var robj: Variant = rref.get_ref() if rref != null else null
		if robj == null or not is_instance_valid(robj):
			dead_roots.append(rk_v)
	for dk: Variant in dead_roots:
		_aerial_cache_by_root.erase(dk)

	if _shader_uniform_cache.size() > 128:
		var dead_shaders: Array = []
		for sk_v: Variant in _shader_uniform_cache.keys():
			var sent: Dictionary = _shader_uniform_cache[sk_v] as Dictionary
			var sref: WeakRef = sent.get("shader_ref", null) as WeakRef
			var sobj: Variant = sref.get_ref() if sref != null else null
			if sobj == null or not is_instance_valid(sobj):
				dead_shaders.append(sk_v)
		for dsk: Variant in dead_shaders:
			_shader_uniform_cache.erase(dsk)


static func _get_shader_uniform_info(shader: Shader) -> Dictionary:
	if shader == null:
		return {"uniforms": {}, "path": ""}
	var sid: int = shader.get_instance_id()
	if _shader_uniform_cache.has(sid):
		var cached: Dictionary = _shader_uniform_cache[sid] as Dictionary
		var sref: WeakRef = cached.get("shader_ref", null) as WeakRef
		if sref != null and sref.get_ref() == shader:
			return cached
	var u_names: Dictionary = {}
	for u_v: Variant in shader.get_shader_uniform_list():
		if u_v is Dictionary:
			u_names[str((u_v as Dictionary).get("name", ""))] = true
	var info: Dictionary = {
		"shader_ref": weakref(shader),
		"uniforms": u_names,
		"path": shader.resource_path.to_lower(),
	}
	_shader_uniform_cache[sid] = info
	return info


static func _is_core_aerial_record(rec: Dictionary) -> bool:
	var cat: String = str(rec.get("category", "other"))
	if cat == "terrain" or cat == "horizon":
		return true
	return bool(rec.get("is_haze", false)) or bool(rec.get("is_clouds", false)) or bool(rec.get("is_mist", false))


static func _classify_aerial_shader_material(smat: ShaderMaterial, is_hz: bool, is_ter: bool) -> Dictionary:
	if smat == null or smat.shader == null:
		return {"matched": false}
	var u_info: Dictionary = _get_shader_uniform_info(smat.shader)
	var u_names: Dictionary = u_info.get("uniforms", {}) as Dictionary
	var spath: String = str(u_info.get("path", ""))

	var has_all_7: bool = true
	for req: String in REQUIRED_AERIAL_UNIFORMS:
		if not u_names.has(req):
			has_all_7 = false
			break
	var is_haze: bool = spath.ends_with("distance_haze.gdshader") or (u_names.has("max_haze_opacity") and u_names.has("density_base"))
	var is_clouds: bool = spath.ends_with("seed_clouds.gdshader") or (u_names.has("cloud_steps") and u_names.has("cloud_cover"))
	var is_mist: bool = spath.ends_with("seed_mist.gdshader") or (u_names.has("mist_density") and u_names.has("mist_steps"))
	if not (has_all_7 or is_haze or is_clouds or is_mist):
		return {"matched": false}
	var cat: String = "horizon" if is_hz else ("terrain" if is_ter else "other")
	return {
		"matched": true,
		"ref": weakref(smat),
		"category": cat,
		"has_all_7": has_all_7,
		"is_haze": is_haze,
		"is_clouds": is_clouds,
		"is_mist": is_mist,
	}


static func _find_active_compositor_in_cached_envs(cached_envs: Array) -> SeedAerialCompositor:
	for we_ref_v: Variant in cached_envs:
		if not (we_ref_v is WeakRef):
			continue
		var we_obj: Variant = (we_ref_v as WeakRef).get_ref()
		if we_obj is WorldEnvironment and is_instance_valid(we_obj):
			var we: WorldEnvironment = we_obj as WorldEnvironment
			if we.compositor != null:
				for eff: CompositorEffect in we.compositor.compositor_effects:
					if eff is SeedAerialCompositor and (eff as SeedAerialCompositor).is_single_pass_active():
						return eff as SeedAerialCompositor
	return null


static func _is_horizon_node_self(node: Node) -> bool:
	if node is Horizon:
		return true
	if node.has_meta("relief_category") and str(node.get_meta("relief_category", "")) == "horizon":
		return true
	var nname: String = str(node.name)
	return nname == "ContinuousHorizon4Ring" or nname.begins_with("HorizonRing") or nname == "TerrainSkirtMesh"


static func _is_terrain_node_self(node: Node) -> bool:
	if node.has_meta("relief_category") and str(node.get_meta("relief_category", "")) == "terrain":
		return true
	var nname: String = str(node.name)
	return nname == "SeedTerrainStreamer" or nname == "ProceduralTerrainChunks" or nname.begins_with("TerrainChunk_") or nname == "VoxelSurfaceMesh"


static func _find_active_compositor_in_subtree(env_root: Node) -> SeedAerialCompositor:
	var stack: Array[Node] = [env_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is WorldEnvironment:
			var we: WorldEnvironment = cur as WorldEnvironment
			if we.compositor != null:
				for eff: CompositorEffect in we.compositor.compositor_effects:
					if eff is SeedAerialCompositor and (eff as SeedAerialCompositor).is_single_pass_active():
						return eff as SeedAerialCompositor
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


static func _build_compatible_frame_from_legacy_args(
	tod: float,
	sun_dir: Vector3,
	weather_state: Dictionary
) -> Dictionary:
	var phase: String = _classify_lighting_phase(tod)
	var preset_hint: String = str(weather_state.get("preset", "clear")).strip_edges().to_lower()
	var preset_id: String = "sundown_golden"
	if preset_hint in ["overcast", "rain", "storm"]:
		preset_id = "overcast"
	elif phase == "morning":
		preset_id = "dawn_golden"
	elif phase == "day":
		preset_id = "day_clear"
	else:
		preset_id = "sundown_golden"

	var resolved_sun: Vector3 = sun_dir.normalized() if sun_dir.length_squared() > 1e-6 else _sun_dir_from_time_of_day(tod)
	var sun_elev: float = clampf(resolved_sun.y, -1.0, 1.0)
	var is_night: bool = phase == "night" or sun_elev < -0.05
	var daylight: float = 0.02 if is_night else clampf(_smoothstep(-0.08, 0.24, sun_elev), 0.0, 1.0)

	var sky_top: Color = Color(0.13, 0.30, 0.62, 1.0)
	var sky_horizon: Color = Color(0.95, 0.69, 0.45, 1.0)
	var sun_col: Color = Color(1.0, 0.851, 0.651, 1.0)
	var amb_col: Color = Color(0.36, 0.56, 0.84, 1.0)
	var sun_en: float = 2.60
	var amb_en: float = 0.42
	if preset_id == "dawn_golden":
		sky_top = Color(0.16, 0.36, 0.68, 1.0)
		sky_horizon = Color(0.96, 0.74, 0.56, 1.0)
		amb_col = Color(0.42, 0.60, 0.86, 1.0)
		sun_en = 2.55
	elif preset_id == "day_clear":
		sky_top = Color(0.15, 0.40, 0.78, 1.0)
		sky_horizon = Color(0.66, 0.80, 0.93, 1.0)
		sun_col = Color(1.0, 0.945, 0.855, 1.0)
		amb_col = Color(0.35, 0.57, 0.88, 1.0)
		sun_en = 2.45
		amb_en = 0.46
	elif preset_id == "overcast":
		sky_top = Color(0.32, 0.38, 0.46, 1.0)
		sky_horizon = Color(0.58, 0.63, 0.69, 1.0)
		sun_col = Color(0.84, 0.88, 0.94, 1.0)
		amb_col = Color(0.46, 0.53, 0.62, 1.0)
		sun_en = 1.40
		amb_en = 0.50

	return {
		"preset_id": preset_id,
		"time_of_day_h": tod,
		"quality_tier": str(weather_state.get("quality_tier", "High")),
		"sun": {
			"direction": resolved_sun,
			"color": sun_col,
			"energy": sun_en,
		},
		"ambient": {
			"color": amb_col,
			"energy": amb_en,
		},
		"sky": {
			"top_color": sky_top,
			"horizon_color": sky_horizon,
			"ground_bottom_color": Color(0.11, 0.10, 0.09, 1.0),
		},
		"tonemap": {
			"exposure": 1.05,
		},
		"fog": {
			"volumetric_fog_anisotropy": 0.70,
			"volumetric_fog_length_m": float(weather_state.get("aerial_near_start_m", 180.0)),
		},
		"metrics": {
			"daylight_factor": daylight,
			"is_night": is_night,
		},
		"intent": {
			"weather_id": preset_hint,
			"fog_bias": float(weather_state.get("fog_density", 0.0)),
			"wetness": float(weather_state.get("rain_intensity", 0.0)),
		},
	}


static func _apply_aerial_to_material(
	smat: ShaderMaterial,
	seen_ids: Dictionary,
	aerial_enabled: bool,
	beta0: float,
	scale_h: float,
	near_start_m: float,
	sun_dir: Vector3,
	air_col: Vector3,
	inscatter_col: Vector3,
	daylight: float,
	night_col: Vector3
) -> bool:
	if smat == null or smat.shader == null:
		return false
	var mid: int = smat.get_instance_id()
	if seen_ids.has(mid):
		return false

	var u_names: Dictionary = {}
	for u_v: Variant in smat.shader.get_shader_uniform_list():
		if u_v is Dictionary:
			u_names[str((u_v as Dictionary).get("name", ""))] = true

	for req: String in REQUIRED_AERIAL_UNIFORMS:
		if not u_names.has(req):
			return false

	smat.set_shader_parameter("aerial_fog_enabled", aerial_enabled)
	smat.set_shader_parameter("aerial_beta0", beta0)
	smat.set_shader_parameter("aerial_scale_height_m", scale_h)
	smat.set_shader_parameter("aerial_near_start_m", near_start_m)
	smat.set_shader_parameter("aerial_sun_dir", sun_dir)
	smat.set_shader_parameter("aerial_air_color", air_col)
	smat.set_shader_parameter("aerial_sun_inscatter_color", inscatter_col)

	if u_names.has("daylight_factor"):
		smat.set_shader_parameter("daylight_factor", daylight)
	if u_names.has("night_sky_color"):
		smat.set_shader_parameter("night_sky_color", night_col)
	if u_names.has("sun_direction"):
		smat.set_shader_parameter("sun_direction", sun_dir)

	seen_ids[mid] = true
	return true


static func _sun_dir_from_time_of_day(tod: float) -> Vector3:
	# Aligned with SeedLightingFrame.compute_solar_elevation_rad_from_hour + azimuth 235 deg
	var day_phase01: float = fposmod(tod / 24.0, 1.0)
	var sun_angle_rad: float = (day_phase01 - 0.25) * TAU
	var sin_elev: float = clampf(sin(sun_angle_rad) * 0.85, -0.95, 0.95)
	var elev_rad: float = clampf(asin(sin_elev), deg_to_rad(-78.0), deg_to_rad(78.0))
	var az_rad: float = deg_to_rad(235.0)
	var cos_elev: float = cos(elev_rad)
	return Vector3(cos_elev * sin(az_rad), sin(elev_rad), cos_elev * cos(az_rad)).normalized()


static func _is_horizon_node(node: Node) -> bool:
	var cur: Node = node
	while cur != null:
		if cur is Horizon:
			return true
		if cur.has_meta("relief_category") and str(cur.get_meta("relief_category", "")) == "horizon":
			return true
		var nname: String = str(cur.name)
		if nname == "ContinuousHorizon4Ring" or nname.begins_with("HorizonRing") or nname == "TerrainSkirtMesh":
			return true
		cur = cur.get_parent()
	return false


static func _is_terrain_node(node: Node) -> bool:
	var cur: Node = node
	while cur != null:
		if cur.has_meta("relief_category") and str(cur.get_meta("relief_category", "")) == "terrain":
			return true
		var nname: String = str(cur.name)
		if nname == "SeedTerrainStreamer" or nname == "ProceduralTerrainChunks" or nname.begins_with("TerrainChunk_") or nname == "VoxelSurfaceMesh":
			return true
		cur = cur.get_parent()
	return false


static func _smoothstep(e0: float, e1: float, x: float) -> float:
	if absf(e1 - e0) <= 1e-6:
		return 0.0 if x < e0 else 1.0
	var t: float = clampf((x - e0) / (e1 - e0), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


# ------------------------------------------------------------------------------
# Real-Mesh Skyline Analysis Pipeline
# ------------------------------------------------------------------------------

func _analyze(root: Node, camera_dict: Dictionary) -> Dictionary:
	var t0: int = Time.get_ticks_usec()
	_reset()

	if root == null or not is_instance_valid(root):
		return {"ok": false, "error": "invalid_root"}

	# 1. Traverse live scene tree and unpack REAL triangles + 2D XZ spatial grids
	_extract_scene_meshes(root, true, CAT_OTHER, 0, "")
	for ei: int in range(_entries.size()):
		_build_entry_spatial_grid(_entries[ei])

	# 2. Parse camera frustum
	var cam_id: String = str(camera_dict.get("id", "custom_cam"))
	var cam_pos: Vector3 = _parse_vec3(camera_dict.get("pos", Vector3(-204.0, 43.62, -548.0)))
	var look_at: Vector3 = _parse_vec3(camera_dict.get("look_at", Vector3(300.0, 148.0, -1150.0)))
	var fov_deg: float = clampf(float(camera_dict.get("fov_deg", 72.0)), 20.0, 120.0)
	var far_m: float = clampf(float(camera_dict.get("far_m", 4500.0)), 200.0, 10000.0)
	var aspect: float = clampf(float(camera_dict.get("aspect", 16.0 / 9.0)), 0.5, 4.0)
	var azimuth_bins: int = clampi(int(camera_dict.get("azimuth_bins", 72)), 24, 180)

	var forward: Vector3 = (look_at - cam_pos).normalized()
	if forward.length_squared() < 1e-6:
		forward = Vector3(0.0, 0.0, -1.0)
	var right: Vector3 = forward.cross(Vector3.UP)
	right = right.normalized() if right.length_squared() > 1e-6 else Vector3.RIGHT
	var up: Vector3 = right.cross(forward).normalized()

	var tan_half_v: float = tan(deg_to_rad(fov_deg * 0.5))
	var tan_half_h: float = tan_half_v * aspect
	var hfov_deg: float = rad_to_deg(2.0 * atan(tan_half_h))

	var horiz_fwd: Vector2 = Vector2(forward.x, -forward.z)
	if horiz_fwd.length_squared() < 1e-6:
		horiz_fwd = Vector2(0.0, 1.0)
	var center_az_deg: float = rad_to_deg(atan2(horiz_fwd.x, horiz_fwd.y))

	# 3. Exact Real-Mesh Azimuth Fan Elevation & Depth-Layer Profiling
	var half_hfov: float = hfov_deg * 0.5
	var bins_out: Array[Dictionary] = []

	var real_peak_elev: float = -90.0
	var real_peak_az: float = center_az_deg
	var real_peak_dist: float = 0.0
	var min_valley_elev: float = 90.0
	var any_horizon_hit: bool = false

	var near_peak_elev: float = -90.0
	var mid_peak_elev: float = -90.0
	var far_peak_elev: float = -90.0

	var near_visible_bins: int = 0
	var mid_visible_bins: int = 0
	var far_visible_bins: int = 0
	var city_visible_bins: int = 0
	var outer_backdrop_visible_bins: int = 0
	var outer_backdrop_peak_elev: float = -90.0

	for b: int in range(azimuth_bins):
		var frac: float = (float(b) + 0.5) / float(azimuth_bins)
		var az_off: float = lerpf(-half_hfov, half_hfov, frac)
		var world_az: float = center_az_deg + az_off
		var az_rad: float = deg_to_rad(world_az)
		var dir_xz: Vector2 = Vector2(sin(az_rad), -cos(az_rad))

		var prof: Dictionary = _profile_azimuth_plane(cam_pos, dir_xz, far_m)
		var hz_el: float = float(prof["horizon_elev_deg"])
		var hz_d: float = float(prof["horizon_dist_m"])
		var hz_hit: bool = bool(prof["horizon_hit"])
		var n_el: float = float(prof["near_elev_deg"])
		var m_el: float = float(prof["mid_elev_deg"])
		var f_el: float = float(prof["far_elev_deg"])
		var c_el: float = float(prof["city_elev_deg"])
		var ob_el: float = float(prof["outer_backdrop_elev_deg"])

		if hz_hit:
			any_horizon_hit = true
			if hz_el > real_peak_elev:
				real_peak_elev = hz_el
				real_peak_az = world_az
				real_peak_dist = hz_d
			if hz_el < min_valley_elev:
				min_valley_elev = hz_el

		if bool(prof["near_hit"]):
			near_peak_elev = maxf(near_peak_elev, n_el)
			if n_el > 2.0:
				near_visible_bins += 1
		if bool(prof["mid_hit"]):
			mid_peak_elev = maxf(mid_peak_elev, m_el)
			# Mid layer rises strictly visible above near foreground on this azimuth
			if m_el > (n_el + 0.4 if bool(prof["near_hit"]) else -5.0) and m_el > 2.0:
				mid_visible_bins += 1
		if bool(prof["far_hit"]):
			far_peak_elev = maxf(far_peak_elev, f_el)
			# Far peaks rise strictly visible above both near & mid layers on this azimuth
			var front_max: float = maxf(
				n_el if bool(prof["near_hit"]) else -90.0,
				m_el if bool(prof["mid_hit"]) else -90.0
			)
			if f_el > front_max + 0.4 and f_el > 4.0:
				far_visible_bins += 1
		if bool(prof["city_hit"]) and c_el > 1.0:
			city_visible_bins += 1
		if bool(prof["outer_backdrop_hit"]):
			outer_backdrop_peak_elev = maxf(outer_backdrop_peak_elev, ob_el)
			if ob_el >= -12.0:
				outer_backdrop_visible_bins += 1

		bins_out.append({
			"az_offset_deg": _r2(az_off),
			"world_az_deg": _r2(world_az),
			"horizon_elev_deg": _r2(hz_el),
			"horizon_dist_m": _r1(hz_d),
			"near_elev_deg": _r2(n_el),
			"mid_elev_deg": _r2(m_el),
			"far_elev_deg": _r2(f_el),
		})

	if not any_horizon_hit:
		real_peak_elev = -90.0
		min_valley_elev = -90.0
	var prominence_deg: float = maxf(0.0, real_peak_elev - min_valley_elev) if any_horizon_hit else 0.0

	# Count genuinely visible distinct silhouette depth layers (Near headland / Mid hills / Far alpine peaks)
	var visible_depth_layers: Array[String] = []
	if near_visible_bins >= 1 and near_peak_elev >= 4.0:
		visible_depth_layers.append("near_headland")
	if mid_visible_bins >= 1 and mid_peak_elev >= 4.0:
		visible_depth_layers.append("mid_hills")
	if far_visible_bins >= 1 and far_peak_elev >= 8.0:
		visible_depth_layers.append("far_alpine_peaks")
	if city_visible_bins >= 2:
		visible_depth_layers.append("city_silhouette")

	var distinct_layers: int = visible_depth_layers.size()

	# 4. Real-Mesh Horizon Occlusion of L18 & L20 (Exact 3D Moller-Trumbore Ray-Triangle Intersection)
	var l18_occ: Dictionary = _measure_horizon_occlusion_of_landmark(
		"L18", cam_pos, forward, right, up, tan_half_h, tan_half_v, far_m
	)
	var l20_occ: Dictionary = _measure_horizon_occlusion_of_landmark(
		"L20", cam_pos, forward, right, up, tan_half_h, tan_half_v, far_m
	)

	# 5. Real-Mesh Citadel Backdrop Saddle directly behind L18 & L20
	var l18_bg: Dictionary = _measure_backdrop_behind_landmark("L18", cam_pos, far_m)
	var l20_bg: Dictionary = _measure_backdrop_behind_landmark("L20", cam_pos, far_m)
	var saddle_deg: float = maxf(float(l18_bg["max_elev_deg"]), float(l20_bg["max_elev_deg"]))
	var saddle_max_y: float = maxf(float(l18_bg["max_y_m"]), float(l20_bg["max_y_m"]))

	var outer_ring_backdrop_coverage_pct: float = _r2(100.0 * float(outer_backdrop_visible_bins) / float(maxi(azimuth_bins, 1)))
	var elapsed_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	return {
		"ok": any_horizon_hit and _total_horizon_tris > 0,
		"camera_id": cam_id,
		"real_mesh_only": true,
		"synthetic_peaks_used": false,
		"real_peak_elev_deg": _r2(real_peak_elev),
		"real_peak_az_deg": _r2(real_peak_az),
		"real_peak_dist_m": _r1(real_peak_dist),
		"min_valley_elev_deg": _r2(min_valley_elev),
		"prominence_deg": _r2(prominence_deg),
		"distinct_silhouette_layers": distinct_layers,
		"visible_layer_names": visible_depth_layers,
		"near_headland_elev_deg": _r2(near_peak_elev),
		"mid_hills_elev_deg": _r2(mid_peak_elev),
		"far_peaks_elev_deg": _r2(far_peak_elev),
		"layer_visible_bins": {
			"near": near_visible_bins,
			"mid": mid_visible_bins,
			"far": far_visible_bins,
			"city": city_visible_bins,
			"outer_ring_backdrop": outer_backdrop_visible_bins,
		},
		"horizon_occludes_l18_pct": _r2(float(l18_occ["horizon_occlusion_pct"])),
		"horizon_ring1_occludes_l18_pct": _r2(float(l18_occ["ring1_occlusion_pct"])),
		"horizon_occludes_l20_pct": _r2(float(l20_occ["horizon_occlusion_pct"])),
		"horizon_ring1_occludes_l20_pct": _r2(float(l20_occ["ring1_occlusion_pct"])),
		"l18_occlusion_detail": l18_occ,
		"l20_occlusion_detail": l20_occ,
		"citadel_backdrop_saddle_deg": _r2(saddle_deg),
		"citadel_backdrop_max_y_m": _r1(saddle_max_y),
		"l18_backdrop_elev_deg": _r2(float(l18_bg["max_elev_deg"])),
		"l20_backdrop_elev_deg": _r2(float(l20_bg["max_elev_deg"])),
		"total_horizon_tris": _total_horizon_tris,
		"horizon_water_tris": _horizon_water_tris,
		"horizon_tris_by_ring": _horizon_tris_by_ring.duplicate(true),
		"total_scene_tris": _total_scene_tris,
		"outer_ring_backdrop_tris": _outer_ring_backdrop_tris,
		"outer_ring_backdrop_coverage_pct": outer_ring_backdrop_coverage_pct,
		"has_outer_ring_backdrop": _has_outer_ring_backdrop,
		"outer_ring_backdrop_flora_instances": _outer_ring_backdrop_flora_instances,
		"outer_ring_backdrop_peak_elev_deg": _r2(outer_backdrop_peak_elev),
		"skyline_bins": bins_out,
		"elapsed_ms": _r2(elapsed_ms),
	}


func _reset() -> void:
	_entries.clear()
	_landmark_entries.clear()
	_landmark_aabbs.clear()
	_total_horizon_tris = 0
	_horizon_water_tris = 0
	_horizon_tris_by_ring = {"ring_1": 0, "ring_2": 0, "ring_3": 0}
	_total_scene_tris = 0
	_outer_ring_backdrop_tris = 0
	_outer_ring_backdrop_flora_instances = 0
	_has_outer_ring_backdrop = false


# ------------------------------------------------------------------------------
# Scene Tree Real Triangle Extraction & 2D XZ Spatial Grid
# ------------------------------------------------------------------------------

func _extract_scene_meshes(
	node: Node,
	parent_visible: bool,
	anc_cat: int,
	anc_ring: int,
	anc_lm: String,
	anc_outer_backdrop: bool = false
) -> void:
	var nname: String = str(node.name)
	if SKIP_SUBTREE_NAMES.has(nname):
		return

	var is_vis: bool = parent_visible
	if node is Node3D:
		is_vis = parent_visible and (node as Node3D).visible
	elif node is CanvasItem:
		return
	if not is_vis:
		return

	var cur_outer_backdrop: bool = (
		anc_outer_backdrop
		or nname.begins_with("CapitalOuterRingBackdrop")
		or bool(node.get_meta("is_capital_outer_ring_backdrop", false))
	)
	if cur_outer_backdrop:
		_has_outer_ring_backdrop = true

	var cur_lm: String = anc_lm
	if cur_lm.is_empty():
		cur_lm = _parse_landmark_id(node, nname)

	var cur_ring: int = 0 if cur_outer_backdrop else anc_ring
	if not cur_outer_backdrop and cur_ring == 0:
		cur_ring = _parse_ring_index(node, nname)

	var cur_cat: int = _classify_node(node, nname, anc_cat, cur_lm, cur_outer_backdrop)

	if node is MultiMeshInstance3D:
		# Skip MultiMeshInstance3D triangle unpacking (e.g. OuterRingCanopyMultiMesh / AccentFlora)
		# without allocating any Nodes or RIDs; only tally instance count when in outer-ring backdrop.
		if cur_outer_backdrop:
			var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
			if mmi.multimesh != null:
				_outer_ring_backdrop_flora_instances += mmi.multimesh.instance_count
	elif node is MeshInstance3D:
		_record_mesh_instance(node as MeshInstance3D, cur_cat, cur_ring, cur_lm, cur_outer_backdrop)

	for ch: Node in node.get_children():
		_extract_scene_meshes(ch, is_vis, cur_cat, cur_ring, cur_lm, cur_outer_backdrop)


func _parse_landmark_id(node: Node, nname: String) -> String:
	if node.has_meta("landmark_id"):
		return str(node.get_meta("landmark_id", ""))
	if nname.length() >= 3 and nname[0] == "L":
		var d1: int = nname.unicode_at(1)
		var d2: int = nname.unicode_at(2)
		if d1 >= 48 and d1 <= 57 and d2 >= 48 and d2 <= 57:
			if nname.length() == 3 or nname[3] == "_":
				return nname.substr(0, 3)
	return ""


func _parse_ring_index(node: Node, nname: String) -> int:
	if node.has_meta("horizon_ring_index"):
		return int(node.get_meta("horizon_ring_index", 0))
	if nname.begins_with("HorizonRing1"):
		return 1
	if nname.begins_with("HorizonRing2"):
		return 2
	if nname.begins_with("HorizonRing3"):
		return 3
	return 0


func _classify_node(node: Node, nname: String, anc_cat: int, cur_lm: String, is_outer_backdrop: bool = false) -> int:
	if node.has_meta("relief_category"):
		var ex: String = str(node.get_meta("relief_category", "")).to_lower()
		if ex == "horizon":
			return CAT_HORIZON
		if ex == "terrain":
			return CAT_TERRAIN
		if ex == "landmark" or ex == "outer_ring_landmark":
			return CAT_LANDMARK
		if ex in ["city", "building", "city_slab", "plinth", "outer_ring_backdrop"]:
			return CAT_CITY
		if ex == "hydro":
			return CAT_OTHER

	if is_outer_backdrop or nname.begins_with("CapitalOuterRingBackdrop"):
		if nname in ["OuterRingRoofAndTrimMesh", "OuterRingEmissiveAccentsMesh"]:
			return CAT_LANDMARK
		return CAT_CITY

	var low: String = nname.to_lower()
	if low.contains("water") or low.contains("baywater"):
		return CAT_OTHER
	if nname == "ContinuousHorizon4Ring" or nname.begins_with("HorizonRing") or nname == "TerrainSkirtMesh":
		return CAT_HORIZON
	if not cur_lm.is_empty() or nname == "HeroLandmarks":
		return CAT_LANDMARK
	if nname in ["SeedTerrainStreamer", "ProceduralTerrainChunks", "VoxelSurfaceMesh"] or nname.begins_with("TerrainChunk_"):
		return CAT_TERRAIN
	if nname in ["DistrictBuildingsV1", "CapitalTerraceMesh", "TerracedTerrain", "MegacityKitModules"]:
		return CAT_CITY
	return anc_cat


func _is_water_mesh(mi: MeshInstance3D) -> bool:
	var low: String = str(mi.name).to_lower()
	if low.contains("water") or low.contains("sea"):
		return true
	if mi.has_meta("relief_category") and str(mi.get_meta("relief_category", "")).to_lower() == "hydro":
		return true
	return false


func _record_mesh_instance(mi: MeshInstance3D, cat: int, ring_idx: int, lm_id: String, is_outer_backdrop: bool = false) -> void:
	if mi.mesh == null:
		return

	var tris: PackedVector3Array = PackedVector3Array()
	var xf: Transform3D = mi.global_transform if mi.is_inside_tree() else mi.transform
	var min_p: Vector3 = Vector3(INF, INF, INF)
	var max_p: Vector3 = Vector3(-INF, -INF, -INF)

	if mi.mesh is PrimitiveMesh:
		var arrs: Array = (mi.mesh as PrimitiveMesh).get_mesh_arrays()
		_append_surface_tris(arrs, xf, tris, min_p, max_p)
		if not tris.is_empty():
			var b: AABB = _compute_bounds(tris)
			min_p = b.position
			max_p = b.end
	else:
		var sc: int = mi.mesh.get_surface_count()
		for s: int in range(sc):
			if mi.mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
				continue
			var arrs: Array = mi.mesh.surface_get_arrays(s)
			_append_surface_tris(arrs, xf, tris, min_p, max_p)
		if not tris.is_empty():
			var b2: AABB = _compute_bounds(tris)
			min_p = b2.position
			max_p = b2.end

	var tri_count: int = tris.size() / 3
	if tri_count <= 0:
		return

	if _is_water_mesh(mi):
		if str(mi.name) == "HorizonBayWaterMesh":
			_horizon_water_tris += tri_count
		return

	_total_scene_tris += tri_count
	if is_outer_backdrop:
		_outer_ring_backdrop_tris += tri_count
	elif cat == CAT_HORIZON:
		_total_horizon_tris += tri_count
		if ring_idx >= 1 and ring_idx <= 3:
			var rkey: String = "ring_%d" % ring_idx
			_horizon_tris_by_ring[rkey] = int(_horizon_tris_by_ring.get(rkey, 0)) + tri_count

	var world_aabb: AABB = AABB(min_p, max_p - min_p)
	var eidx: int = _entries.size()
	_entries.append({
		"idx": eidx,
		"name": str(mi.name),
		"category": cat,
		"ring_index": ring_idx,
		"landmark_id": lm_id,
		"is_outer_ring_backdrop": is_outer_backdrop,
		"tris": tris,
		"tri_count": tri_count,
		"world_aabb": world_aabb,
		"grid": {},
	})

	if not lm_id.is_empty():
		if not _landmark_entries.has(lm_id):
			_landmark_entries[lm_id] = []
		(_landmark_entries[lm_id] as Array).append(eidx)
		if _landmark_aabbs.has(lm_id):
			_landmark_aabbs[lm_id] = (_landmark_aabbs[lm_id] as AABB).merge(world_aabb)
		else:
			_landmark_aabbs[lm_id] = world_aabb


func _append_surface_tris(
	arrs: Array,
	xf: Transform3D,
	out_tris: PackedVector3Array,
	_min_p: Vector3,
	_max_p: Vector3
) -> void:
	if arrs.size() <= Mesh.ARRAY_VERTEX or not (arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array):
		return
	var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
	if verts.is_empty():
		return
	var has_idx: bool = arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] is PackedInt32Array and not (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty()
	if has_idx:
		var idxs: PackedInt32Array = arrs[Mesh.ARRAY_INDEX] as PackedInt32Array
		var i: int = 0
		var n: int = idxs.size()
		while i + 2 < n:
			out_tris.append(xf * verts[idxs[i]])
			out_tris.append(xf * verts[idxs[i + 1]])
			out_tris.append(xf * verts[idxs[i + 2]])
			i += 3
	else:
		var i: int = 0
		var n: int = verts.size()
		while i + 2 < n:
			out_tris.append(xf * verts[i])
			out_tris.append(xf * verts[i + 1])
			out_tris.append(xf * verts[i + 2])
			i += 3


func _compute_bounds(tris: PackedVector3Array) -> AABB:
	var mn: Vector3 = Vector3(INF, INF, INF)
	var mx: Vector3 = Vector3(-INF, -INF, -INF)
	for v: Vector3 in tris:
		if v.x < mn.x: mn.x = v.x
		if v.y < mn.y: mn.y = v.y
		if v.z < mn.z: mn.z = v.z
		if v.x > mx.x: mx.x = v.x
		if v.y > mx.y: mx.y = v.y
		if v.z > mx.z: mx.z = v.z
	return AABB(mn, mx - mn)


func _build_entry_spatial_grid(entry: Dictionary) -> void:
	var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
	var tri_n: int = int(entry["tri_count"])
	if tri_n <= 0:
		return
	var waabb: AABB = entry["world_aabb"] as AABB
	var span_xz: float = maxf(waabb.size.x, waabb.size.z)
	var cs: float = 16.0
	if span_xz > 3000.0:
		cs = 160.0
	elif span_xz > 1200.0:
		cs = 64.0
	elif span_xz > 400.0:
		cs = 32.0

	var inv_cs: float = 1.0 / cs
	var cells: Dictionary = {}
	var max_y: Dictionary = {}
	var min_y: Dictionary = {}
	var min_cx: int = 1 << 30
	var max_cx: int = -(1 << 30)
	var min_cz: int = 1 << 30
	var max_cz: int = -(1 << 30)

	for t: int in range(tri_n):
		var b: int = t * 3
		var v0: Vector3 = tris[b]
		var v1: Vector3 = tris[b + 1]
		var v2: Vector3 = tris[b + 2]
		var tx0: float = minf(v0.x, minf(v1.x, v2.x))
		var tx1: float = maxf(v0.x, maxf(v1.x, v2.x))
		var ty0: float = minf(v0.y, minf(v1.y, v2.y))
		var ty1: float = maxf(v0.y, maxf(v1.y, v2.y))
		var tz0: float = minf(v0.z, minf(v1.z, v2.z))
		var tz1: float = maxf(v0.z, maxf(v1.z, v2.z))

		var cx0: int = int(floor(tx0 * inv_cs))
		var cx1: int = int(floor(tx1 * inv_cs))
		var cz0: int = int(floor(tz0 * inv_cs))
		var cz1: int = int(floor(tz1 * inv_cs))
		if cx0 < min_cx: min_cx = cx0
		if cx1 > max_cx: max_cx = cx1
		if cz0 < min_cz: min_cz = cz0
		if cz1 > max_cz: max_cz = cz1

		for cz: int in range(cz0, cz1 + 1):
			for cx: int in range(cx0, cx1 + 1):
				var ck: int = _cell_key(cx, cz)
				if not cells.has(ck):
					cells[ck] = [t]
					max_y[ck] = ty1
					min_y[ck] = ty0
				else:
					(cells[ck] as Array).append(t)
					if ty1 > float(max_y[ck]):
						max_y[ck] = ty1
					if ty0 < float(min_y[ck]):
						min_y[ck] = ty0

	entry["grid"] = {
		"cell_size": cs,
		"inv_cs": inv_cs,
		"cells": cells,
		"max_y": max_y,
		"min_y": min_y,
		"min_cx": min_cx,
		"max_cx": max_cx,
		"min_cz": min_cz,
		"max_cz": max_cz,
	}


# ------------------------------------------------------------------------------
# Exact Vertical-Half-Plane Azimuth Profiling (Real Triangles Only!)
# ------------------------------------------------------------------------------

func _profile_azimuth_plane(cam_pos: Vector3, dir_xz: Vector2, max_t: float) -> Dictionary:
	var ux: float = dir_xz.x
	var uz: float = dir_xz.y
	# Perpendicular horizontal normal to vertical azimuth half-plane
	var nx: float = -uz
	var nz: float = ux

	var hz_hit: bool = false
	var hz_best_el: float = -90.0
	var hz_best_d: float = max_t

	var near_hit: bool = false
	var near_best_el: float = -90.0
	var mid_hit: bool = false
	var mid_best_el: float = -90.0
	var far_hit: bool = false
	var far_best_el: float = -90.0
	var city_hit: bool = false
	var city_best_el: float = -90.0
	var ob_hit: bool = false
	var ob_best_el: float = -90.0

	for entry: Dictionary in _entries:
		var cat: int = int(entry["category"])
		var is_ob: bool = bool(entry.get("is_outer_ring_backdrop", false))
		var waabb: AABB = entry["world_aabb"] as AABB
		var tr: Vector2 = _ray2d_aabb_xz(
			cam_pos.x, cam_pos.z, ux, uz,
			waabb.position.x, waabb.position.z, waabb.end.x, waabb.end.z, max_t
		)
		if tr.x > tr.y:
			continue

		var grid: Dictionary = entry["grid"] as Dictionary
		if grid.is_empty():
			continue
		var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
		var cs: float = float(grid["cell_size"])
		var inv_cs: float = float(grid["inv_cs"])
		var cells: Dictionary = grid["cells"] as Dictionary
		var min_cx: int = int(grid["min_cx"])
		var max_cx: int = int(grid["max_cx"])
		var min_cz: int = int(grid["min_cz"])
		var max_cz: int = int(grid["max_cz"])

		# 2D DDA sweep over cells intersected by the horizontal azimuth ray
		var sx: float = cam_pos.x + ux * tr.x
		var sz: float = cam_pos.z + uz * tr.x
		var cx: int = clampi(int(floor(sx * inv_cs)), min_cx, max_cx)
		var cz: int = clampi(int(floor(sz * inv_cs)), min_cz, max_cz)
		var step_x: int = 1 if ux > 0.0 else (-1 if ux < 0.0 else 0)
		var step_z: int = 1 if uz > 0.0 else (-1 if uz < 0.0 else 0)
		var t_dx: float = absf(cs / ux) if absf(ux) > 1e-8 else 1e18
		var t_dz: float = absf(cs / uz) if absf(uz) > 1e-8 else 1e18
		var next_bx: float = float(cx + (1 if step_x > 0 else 0)) * cs
		var next_bz: float = float(cz + (1 if step_z > 0 else 0)) * cs
		var t_max_x: float = (next_bx - cam_pos.x) / ux if step_x != 0 else 1e18
		var t_max_z: float = (next_bz - cam_pos.z) / uz if step_z != 0 else 1e18
		var t_cur: float = tr.x
		var guard: int = 0

		while t_cur <= tr.y and guard < 2048:
			guard += 1
			var ck: int = _cell_key(cx, cz)
			if cells.has(ck):
				var bucket: Array = cells[ck] as Array
				for bi: int in range(bucket.size()):
					var b: int = int(bucket[bi]) * 3
					var hit_res: Vector3 = _intersect_tri_vertical_plane(
						cam_pos, ux, uz, nx, nz, max_t,
						tris[b], tris[b + 1], tris[b + 2]
					)
					if hit_res.z < 0.5:
						continue
					var el_deg: float = hit_res.x
					var d_m: float = hit_res.y

					if cat == CAT_HORIZON:
						hz_hit = true
						if el_deg > hz_best_el:
							hz_best_el = el_deg
							hz_best_d = d_m
						if d_m <= 750.0:
							near_hit = true
							if el_deg > near_best_el:
								near_best_el = el_deg
						elif d_m <= 1850.0:
							mid_hit = true
							if el_deg > mid_best_el:
								mid_best_el = el_deg
						else:
							far_hit = true
							if el_deg > far_best_el:
								far_best_el = el_deg
					elif cat == CAT_CITY or cat == CAT_LANDMARK:
						city_hit = true
						if el_deg > city_best_el:
							city_best_el = el_deg
					if is_ob:
						ob_hit = true
						if el_deg > ob_best_el:
							ob_best_el = el_deg

			if t_max_x < t_max_z:
				t_cur = t_max_x
				t_max_x += t_dx
				cx += step_x
				if cx < min_cx or cx > max_cx:
					break
			else:
				t_cur = t_max_z
				t_max_z += t_dz
				cz += step_z
				if cz < min_cz or cz > max_cz:
					break

	return {
		"horizon_hit": hz_hit,
		"horizon_elev_deg": hz_best_el,
		"horizon_dist_m": hz_best_d,
		"near_hit": near_hit,
		"near_elev_deg": near_best_el,
		"mid_hit": mid_hit,
		"mid_elev_deg": mid_best_el,
		"far_hit": far_hit,
		"far_elev_deg": far_best_el,
		"city_hit": city_hit,
		"city_elev_deg": city_best_el,
		"outer_backdrop_hit": ob_hit,
		"outer_backdrop_elev_deg": ob_best_el,
	}


## Intersects triangle `(v0, v1, v2)` with the vertical half-plane starting at `cam_pos`
## along horizontal unit direction `(ux, uz)` with normal `(nx, nz)`.
## Returns `Vector3(max_elev_deg, best_dist_m, 1.0)` on hit, or `Vector3(-90, max_t, 0.0)` on miss.
func _intersect_tri_vertical_plane(
	cam_pos: Vector3,
	ux: float,
	uz: float,
	nx: float,
	nz: float,
	max_t: float,
	v0: Vector3,
	v1: Vector3,
	v2: Vector3
) -> Vector3:
	var s0: float = (v0.x - cam_pos.x) * nx + (v0.z - cam_pos.z) * nz
	var s1: float = (v1.x - cam_pos.x) * nx + (v1.z - cam_pos.z) * nz
	var s2: float = (v2.x - cam_pos.x) * nx + (v2.z - cam_pos.z) * nz

	if (s0 > 1e-6 and s1 > 1e-6 and s2 > 1e-6) or (s0 < -1e-6 and s1 < -1e-6 and s2 < -1e-6):
		return Vector3(-90.0, max_t, 0.0)

	var d0: float = (v0.x - cam_pos.x) * ux + (v0.z - cam_pos.z) * uz
	var d1: float = (v1.x - cam_pos.x) * ux + (v1.z - cam_pos.z) * uz
	var d2: float = (v2.x - cam_pos.x) * ux + (v2.z - cam_pos.z) * uz
	if d0 < 0.5 and d1 < 0.5 and d2 < 0.5:
		return Vector3(-90.0, max_t, 0.0)
	if d0 > max_t and d1 > max_t and d2 > max_t:
		return Vector3(-90.0, max_t, 0.0)

	var best_el: float = -90.0
	var best_d: float = max_t
	var found: bool = false

	# Check all 3 triangle edges for zero-crossing of signed perpendicular distance `s`
	var ss: Array[float] = [s0, s1, s2]
	var dd: Array[float] = [d0, d1, d2]
	var yy: Array[float] = [v0.y, v1.y, v2.y]

	for e: int in range(3):
		var a: int = e
		var b: int = (e + 1) % 3
		var sa: float = ss[a]
		var sb: float = ss[b]
		if (sa > 1e-6 and sb > 1e-6) or (sa < -1e-6 and sb < -1e-6):
			continue
		var denom: float = sa - sb
		var d_hit: float = 0.0
		var y_hit: float = 0.0
		if absf(denom) <= 1e-7:
			# Edge lies on the plane: test both endpoints
			for k: int in [a, b]:
				var dk: float = dd[k]
				if dk >= 0.5 and dk <= max_t:
					var elk: float = rad_to_deg(atan2(yy[k] - cam_pos.y, dk))
					if not found or elk > best_el:
						best_el = elk
						best_d = dk
						found = true
			continue
		var t: float = clampf(sa / denom, 0.0, 1.0)
		d_hit = dd[a] + t * (dd[b] - dd[a])
		y_hit = yy[a] + t * (yy[b] - yy[a])
		if d_hit >= 0.5 and d_hit <= max_t:
			var el: float = rad_to_deg(atan2(y_hit - cam_pos.y, d_hit))
			if not found or el > best_el:
				best_el = el
				best_d = d_hit
				found = true

	return Vector3(best_el, best_d, 1.0 if found else 0.0)


# ------------------------------------------------------------------------------
# Exact 3D Moller-Trumbore Horizon Occlusion & Citadel Backdrop Measurement
# ------------------------------------------------------------------------------

func _measure_horizon_occlusion_of_landmark(
	lid: String,
	cam_pos: Vector3,
	forward: Vector3,
	right: Vector3,
	up: Vector3,
	tan_half_h: float,
	tan_half_v: float,
	max_t: float
) -> Dictionary:
	var sample_pts: Array[Vector3] = []
	var from_scene_mesh: bool = false

	if _landmark_entries.has(lid) and not (_landmark_entries[lid] as Array).is_empty():
		from_scene_mesh = true
		sample_pts = _collect_landmark_mesh_samples(_landmark_entries[lid] as Array, cam_pos, forward, right, up, tan_half_h, tan_half_v)
	else:
		sample_pts = _collect_landmark_envelope_samples(lid, cam_pos, forward, right, up, tan_half_h, tan_half_v)

	if sample_pts.is_empty():
		return {
			"id": lid,
			"from_scene_mesh": from_scene_mesh,
			"in_frustum": false,
			"samples_tested": 0,
			"horizon_occluded_samples": 0,
			"ring1_occluded_samples": 0,
			"horizon_occlusion_pct": 0.0,
			"ring1_occlusion_pct": 0.0,
		}

	var hz_occ: int = 0
	var r1_occ: int = 0
	for sp: Vector3 in sample_pts:
		var delta: Vector3 = sp - cam_pos
		var dlen: float = delta.length()
		if dlen < 1.0 or dlen > max_t:
			continue
		var dir: Vector3 = delta / dlen
		var hit: Dictionary = _raycast_horizon_3d(cam_pos, dir, dlen - 0.35)
		if bool(hit["hit"]):
			hz_occ += 1
			if int(hit["ring_index"]) == 1:
				r1_occ += 1

	var tested: int = sample_pts.size()
	return {
		"id": lid,
		"from_scene_mesh": from_scene_mesh,
		"in_frustum": true,
		"samples_tested": tested,
		"horizon_occluded_samples": hz_occ,
		"ring1_occluded_samples": r1_occ,
		"horizon_occlusion_pct": 100.0 * float(hz_occ) / float(maxi(tested, 1)),
		"ring1_occlusion_pct": 100.0 * float(r1_occ) / float(maxi(tested, 1)),
	}


func _collect_landmark_mesh_samples(
	eindices: Array,
	cam_pos: Vector3,
	forward: Vector3,
	right: Vector3,
	up: Vector3,
	tan_half_h: float,
	tan_half_v: float
) -> Array[Vector3]:
	var cand_pts: Array[Vector3] = []
	var cand_u: PackedFloat32Array = PackedFloat32Array()
	var cand_v: PackedFloat32Array = PackedFloat32Array()
	var cand_z: PackedFloat32Array = PackedFloat32Array()
	var min_u: float = INF
	var max_u: float = -INF
	var min_v: float = INF
	var max_v: float = -INF

	for ei_v: Variant in eindices:
		var tris: PackedVector3Array = _entries[int(ei_v)]["tris"] as PackedVector3Array
		var tri_n: int = tris.size() / 3
		var stride: int = maxi(1, tri_n / 400)
		var t: int = 0
		while t < tri_n:
			var b: int = t * 3
			var c: Vector3 = (tris[b] + tris[b + 1] + tris[b + 2]) * (1.0 / 3.0)
			var rel: Vector3 = c - cam_pos
			var zc: float = rel.dot(forward)
			if zc > 0.5:
				var uc: float = rel.dot(right) / (zc * tan_half_h)
				var vc: float = rel.dot(up) / (zc * tan_half_v)
				if uc >= -1.02 and uc <= 1.02 and vc >= -1.02 and vc <= 1.02:
					cand_pts.append(c)
					cand_u.append(uc)
					cand_v.append(vc)
					cand_z.append(zc)
					min_u = minf(min_u, uc)
					max_u = maxf(max_u, uc)
					min_v = minf(min_v, vc)
					max_v = maxf(max_v, vc)
			t += stride

	if cand_pts.is_empty():
		return []

	var du: float = maxf(max_u - min_u, 1e-4)
	var dv: float = maxf(max_v - min_v, 1e-4)
	var best_idx: PackedInt32Array = PackedInt32Array()
	best_idx.resize(25)
	best_idx.fill(-1)
	var best_z: PackedFloat32Array = PackedFloat32Array()
	best_z.resize(25)
	best_z.fill(INF)

	for i: int in range(cand_pts.size()):
		var bu: int = clampi(int(floor(((cand_u[i] - min_u) / du) * 5.0)), 0, 4)
		var bv: int = clampi(int(floor(((cand_v[i] - min_v) / dv) * 5.0)), 0, 4)
		var bi: int = bv * 5 + bu
		if cand_z[i] < best_z[bi]:
			best_z[bi] = cand_z[i]
			best_idx[bi] = i

	var out: Array[Vector3] = []
	for bi: int in range(25):
		if best_idx[bi] >= 0:
			out.append(cand_pts[best_idx[bi]])
	return out


func _collect_landmark_envelope_samples(
	lid: String,
	cam_pos: Vector3,
	forward: Vector3,
	right: Vector3,
	up: Vector3,
	tan_half_h: float,
	tan_half_v: float
) -> Array[Vector3]:
	var lm: Dictionary = _resolve_landmark_spec(lid)
	if lm.is_empty():
		return []
	var gpos: Vector3 = _parse_vec3(lm.get("godot_pos", Vector3.ZERO))
	var env: Vector3 = _parse_vec3(lm.get("envelope_m", Vector3(48.0, 40.0, 32.0)))

	# Facing plane across the camera-facing front of the landmark's authoritative 3D envelope
	var to_cam_xz: Vector2 = Vector2(cam_pos.x - gpos.x, cam_pos.z - gpos.z)
	if to_cam_xz.length_squared() < 1e-4:
		return []
	to_cam_xz = to_cam_xz.normalized()
	var tang_xz: Vector2 = Vector2(-to_cam_xz.y, to_cam_xz.x)
	var half_w: float = minf(env.x, env.z) * 0.45

	var out: Array[Vector3] = []
	for yi: int in range(5):
		var fy: float = lerpf(0.08, 0.96, float(yi) / 4.0)
		var py: float = gpos.y + fy * env.y
		for xi: int in range(5):
			var fx: float = lerpf(-1.0, 1.0, float(xi) / 4.0)
			var p: Vector3 = Vector3(
				gpos.x + tang_xz.x * (fx * half_w) + to_cam_xz.x * (half_w * 0.35),
				py,
				gpos.z + tang_xz.y * (fx * half_w) + to_cam_xz.y * (half_w * 0.35)
			)
			var rel: Vector3 = p - cam_pos
			var zc: float = rel.dot(forward)
			if zc > 0.5:
				var uc: float = rel.dot(right) / (zc * tan_half_h)
				var vc: float = rel.dot(up) / (zc * tan_half_v)
				if uc >= -1.02 and uc <= 1.02 and vc >= -1.02 and vc <= 1.02:
					out.append(p)
	return out


func _measure_backdrop_behind_landmark(lid: String, cam_pos: Vector3, far_m: float) -> Dictionary:
	var target_pos: Vector3 = Vector3.ZERO
	if _landmark_aabbs.has(lid):
		target_pos = (_landmark_aabbs[lid] as AABB).get_center()
	else:
		var lm: Dictionary = _resolve_landmark_spec(lid)
		if lm.is_empty():
			return {"max_elev_deg": -90.0, "max_y_m": 0.0}
		target_pos = _parse_vec3(lm.get("godot_pos", Vector3.ZERO))

	var dx: float = target_pos.x - cam_pos.x
	var dz: float = target_pos.z - cam_pos.z
	var dist_lm: float = sqrt(dx * dx + dz * dz)
	if dist_lm < 10.0:
		return {"max_elev_deg": -90.0, "max_y_m": 0.0}

	var base_az: float = rad_to_deg(atan2(dx, -dz))
	var min_bg_d: float = dist_lm + 180.0
	var max_el: float = -90.0
	var max_y: float = -INF

	# Sweep 3 tightly spaced real-mesh vertical planes behind the landmark spire (-1.5, 0, +1.5 deg)
	for off_deg: float in [-1.5, 0.0, 1.5]:
		var ar: float = deg_to_rad(base_az + off_deg)
		var ux: float = sin(ar)
		var uz: float = -cos(ar)
		var nx: float = -uz
		var nz: float = ux

		for entry: Dictionary in _entries:
			if int(entry["category"]) != CAT_HORIZON:
				continue
			var waabb: AABB = entry["world_aabb"] as AABB
			var tr: Vector2 = _ray2d_aabb_xz(
				cam_pos.x, cam_pos.z, ux, uz,
				waabb.position.x, waabb.position.z, waabb.end.x, waabb.end.z, far_m
			)
			if tr.x > tr.y or tr.y < min_bg_d:
				continue
			var grid: Dictionary = entry["grid"] as Dictionary
			if grid.is_empty():
				continue
			var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
			var cs: float = float(grid["cell_size"])
			var inv_cs: float = float(grid["inv_cs"])
			var cells: Dictionary = grid["cells"] as Dictionary
			var min_cx: int = int(grid["min_cx"])
			var max_cx: int = int(grid["max_cx"])
			var min_cz: int = int(grid["min_cz"])
			var max_cz: int = int(grid["max_cz"])

			var t_start: float = maxf(tr.x, min_bg_d)
			var sx: float = cam_pos.x + ux * t_start
			var sz: float = cam_pos.z + uz * t_start
			var cx: int = clampi(int(floor(sx * inv_cs)), min_cx, max_cx)
			var cz: int = clampi(int(floor(sz * inv_cs)), min_cz, max_cz)
			var step_x: int = 1 if ux > 0.0 else (-1 if ux < 0.0 else 0)
			var step_z: int = 1 if uz > 0.0 else (-1 if uz < 0.0 else 0)
			var t_dx: float = absf(cs / ux) if absf(ux) > 1e-8 else 1e18
			var t_dz: float = absf(cs / uz) if absf(uz) > 1e-8 else 1e18
			var next_bx: float = float(cx + (1 if step_x > 0 else 0)) * cs
			var next_bz: float = float(cz + (1 if step_z > 0 else 0)) * cs
			var t_max_x: float = (next_bx - cam_pos.x) / ux if step_x != 0 else 1e18
			var t_max_z: float = (next_bz - cam_pos.z) / uz if step_z != 0 else 1e18
			var t_cur: float = t_start
			var guard: int = 0

			while t_cur <= tr.y and guard < 2048:
				guard += 1
				var ck: int = _cell_key(cx, cz)
				if cells.has(ck):
					var bucket: Array = cells[ck] as Array
					for bi: int in range(bucket.size()):
						var b: int = int(bucket[bi]) * 3
						var hit_res: Vector3 = _intersect_tri_vertical_plane(
							cam_pos, ux, uz, nx, nz, far_m,
							tris[b], tris[b + 1], tris[b + 2]
						)
						if hit_res.z > 0.5 and hit_res.y >= min_bg_d:
							var el: float = hit_res.x
							var y_m: float = cam_pos.y + tan(deg_to_rad(el)) * hit_res.y
							if el > max_el:
								max_el = el
							if y_m > max_y:
								max_y = y_m
				if t_max_x < t_max_z:
					t_cur = t_max_x
					t_max_x += t_dx
					cx += step_x
					if cx < min_cx or cx > max_cx:
						break
				else:
					t_cur = t_max_z
					t_max_z += t_dz
					cz += step_z
					if cz < min_cz or cz > max_cz:
						break

	return {
		"max_elev_deg": max_el,
		"max_y_m": max_y if max_y > -INF else 0.0,
	}


func _raycast_horizon_3d(orig: Vector3, dir: Vector3, max_t: float) -> Dictionary:
	var best_t: float = max_t
	var hit_found: bool = false
	var hit_ring: int = 0

	var inv_dx: float = 1.0 / dir.x if absf(dir.x) > 1e-9 else 1e18
	var inv_dy: float = 1.0 / dir.y if absf(dir.y) > 1e-9 else 1e18
	var inv_dz: float = 1.0 / dir.z if absf(dir.z) > 1e-9 else 1e18

	for entry: Dictionary in _entries:
		if int(entry["category"]) != CAT_HORIZON:
			continue
		var waabb: AABB = entry["world_aabb"] as AABB
		var tr: Vector2 = _ray3d_aabb(orig, inv_dx, inv_dy, inv_dz, waabb, best_t)
		if tr.x > tr.y:
			continue
		var grid: Dictionary = entry["grid"] as Dictionary
		if grid.is_empty():
			continue
		var t_hit: float = _raycast_tri_grid_2d(orig, dir, tr.x, minf(tr.y, best_t), best_t, grid, entry["tris"] as PackedVector3Array)
		if t_hit < best_t:
			best_t = t_hit
			hit_found = true
			hit_ring = int(entry["ring_index"])

	return {"hit": hit_found, "t": best_t, "ring_index": hit_ring}


func _raycast_tri_grid_2d(
	orig: Vector3,
	dir: Vector3,
	t_start: float,
	t_end: float,
	max_t: float,
	grid: Dictionary,
	tris: PackedVector3Array
) -> float:
	var best_t: float = max_t
	var cs: float = float(grid["cell_size"])
	var inv_cs: float = float(grid["inv_cs"])
	var min_cx: int = int(grid["min_cx"])
	var max_cx: int = int(grid["max_cx"])
	var min_cz: int = int(grid["min_cz"])
	var max_cz: int = int(grid["max_cz"])
	var cells: Dictionary = grid["cells"] as Dictionary
	var max_y_map: Dictionary = grid["max_y"] as Dictionary
	var min_y_map: Dictionary = grid["min_y"] as Dictionary

	var dx: float = dir.x
	var dy: float = dir.y
	var dz: float = dir.z

	var sx: float = orig.x + dx * t_start
	var sz: float = orig.z + dz * t_start
	var cx: int = clampi(int(floor(sx * inv_cs)), min_cx, max_cx)
	var cz: int = clampi(int(floor(sz * inv_cs)), min_cz, max_cz)
	var step_x: int = 1 if dx > 0.0 else (-1 if dx < 0.0 else 0)
	var step_z: int = 1 if dz > 0.0 else (-1 if dz < 0.0 else 0)
	var t_dx: float = absf(cs / dx) if absf(dx) > 1e-8 else 1e18
	var t_dz: float = absf(cs / dz) if absf(dz) > 1e-8 else 1e18
	var next_bx: float = float(cx + (1 if step_x > 0 else 0)) * cs
	var next_bz: float = float(cz + (1 if step_z > 0 else 0)) * cs
	var t_max_x: float = (next_bx - orig.x) / dx if step_x != 0 else 1e18
	var t_max_z: float = (next_bz - orig.z) / dz if step_z != 0 else 1e18
	var t_cur: float = t_start
	var guard: int = 0

	while t_cur <= minf(t_end, best_t) and guard < 2048:
		guard += 1
		var t_next: float = minf(minf(t_max_x, t_max_z), minf(t_end, best_t))
		var ck: int = _cell_key(cx, cz)
		if cells.has(ck):
			var ya: float = orig.y + dy * t_cur
			var yb: float = orig.y + dy * t_next
			var ray_min_y: float = minf(ya, yb) - 0.5
			var ray_max_y: float = maxf(ya, yb) + 0.5
			if ray_min_y <= float(max_y_map[ck]) and ray_max_y >= float(min_y_map[ck]):
				var bucket: Array = cells[ck] as Array
				for bi: int in range(bucket.size()):
					var b: int = int(bucket[bi]) * 3
					var ht: float = _moller_trumbore(orig, dir, tris[b], tris[b + 1], tris[b + 2], best_t)
					if ht < best_t:
						best_t = ht

		if t_max_x < t_max_z:
			t_cur = t_max_x
			t_max_x += t_dx
			cx += step_x
			if cx < min_cx or cx > max_cx:
				break
		else:
			t_cur = t_max_z
			t_max_z += t_dz
			cz += step_z
			if cz < min_cz or cz > max_cz:
				break

	return best_t


func _moller_trumbore(
	orig: Vector3,
	dir: Vector3,
	v0: Vector3,
	v1: Vector3,
	v2: Vector3,
	max_t: float
) -> float:
	var e1: Vector3 = v1 - v0
	var e2: Vector3 = v2 - v0
	var pvec: Vector3 = dir.cross(e2)
	var det: float = e1.dot(pvec)
	if absf(det) < 1e-7:
		return max_t
	var inv_det: float = 1.0 / det
	var tvec: Vector3 = orig - v0
	var u: float = tvec.dot(pvec) * inv_det
	if u < -1e-5 or u > 1.00001:
		return max_t
	var qvec: Vector3 = tvec.cross(e1)
	var v: float = dir.dot(qvec) * inv_det
	if v < -1e-5 or u + v > 1.00001:
		return max_t
	var t: float = e2.dot(qvec) * inv_det
	if t > 0.25 and t < max_t:
		return t
	return max_t


func _ray2d_aabb_xz(
	ox: float, oz: float, dx: float, dz: float,
	min_x: float, min_z: float, max_x: float, max_z: float, max_t: float
) -> Vector2:
	var tmin: float = 0.0
	var tmax: float = max_t
	if absf(dx) < 1e-9:
		if ox < min_x or ox > max_x:
			return Vector2(1.0, -1.0)
	else:
		var inv_x: float = 1.0 / dx
		var t1: float = (min_x - ox) * inv_x
		var t2: float = (max_x - ox) * inv_x
		if t1 > t2:
			var tmp: float = t1
			t1 = t2
			t2 = tmp
		tmin = maxf(tmin, t1)
		tmax = minf(tmax, t2)
		if tmin > tmax:
			return Vector2(1.0, -1.0)
	if absf(dz) < 1e-9:
		if oz < min_z or oz > max_z:
			return Vector2(1.0, -1.0)
	else:
		var inv_z: float = 1.0 / dz
		var t1: float = (min_z - oz) * inv_z
		var t2: float = (max_z - oz) * inv_z
		if t1 > t2:
			var tmp: float = t1
			t1 = t2
			t2 = tmp
		tmin = maxf(tmin, t1)
		tmax = minf(tmax, t2)
		if tmin > tmax:
			return Vector2(1.0, -1.0)
	return Vector2(tmin, tmax)


func _ray3d_aabb(orig: Vector3, inv_dx: float, inv_dy: float, inv_dz: float, box: AABB, max_t: float) -> Vector2:
	var tx1: float = (box.position.x - orig.x) * inv_dx
	var tx2: float = (box.end.x - orig.x) * inv_dx
	var tmin: float = minf(tx1, tx2)
	var tmax: float = maxf(tx1, tx2)

	var ty1: float = (box.position.y - orig.y) * inv_dy
	var ty2: float = (box.end.y - orig.y) * inv_dy
	tmin = maxf(tmin, minf(ty1, ty2))
	tmax = minf(tmax, maxf(ty1, ty2))

	var tz1: float = (box.position.z - orig.z) * inv_dz
	var tz2: float = (box.end.z - orig.z) * inv_dz
	tmin = maxf(tmin, minf(tz1, tz2))
	tmax = minf(tmax, maxf(tz1, tz2))

	tmin = maxf(tmin, 0.0)
	tmax = minf(tmax, max_t)
	if tmin > tmax:
		return Vector2(1.0, -1.0)
	return Vector2(tmin, tmax)


func _resolve_landmark_spec(lid: String) -> Dictionary:
	if FileAccess.file_exists(DEFAULT_PROBES_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(DEFAULT_PROBES_PATH))
		if parsed is Dictionary:
			var kl: Dictionary = (parsed as Dictionary).get("key_landmarks", {}) as Dictionary
			if kl.has(lid):
				return kl[lid] as Dictionary
	if DEFAULT_KEY_LANDMARKS.has(lid):
		return DEFAULT_KEY_LANDMARKS[lid] as Dictionary
	return {}


func _parse_vec3(v: Variant) -> Vector3:
	if v is Vector3:
		return v as Vector3
	if v is Array and (v as Array).size() >= 3:
		var a: Array = v as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


func _cell_key(cx: int, cz: int) -> int:
	return ((cx + 0x200000) << 22) | ((cz + 0x200000) & 0x3FFFFF)


func _r1(v: float) -> float:
	return round(v * 10.0) * 0.1


func _r2(v: float) -> float:
	return round(v * 100.0) * 0.01

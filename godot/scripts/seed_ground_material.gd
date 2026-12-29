class_name SeedGroundMaterial
extends RefCounted

## Authoritative Single-Spine Ground Material Facade (WP-A1).
## Delegates to `SeedGroundMaterialBinding` and a single shared `SeedSurfaceArrayLoader`
## instance so all terrain, regional settlements, horizon fallbacks, and streets share
## canonical `ShaderMaterial`s with zero duplicate PNG decodes and zero `StandardMaterial3D`
## fallbacks. Cleanly releases all static resources on `release()` with `orphan_delta == 0`.

const BindingScript = preload("res://scripts/seed_ground_material_binding.gd")
const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")
const WorldgenConfigScript = preload("res://scripts/seed_worldgen_config.gd")

static var _shared_terrain_mat: ShaderMaterial = null
static var _shared_street_mat: ShaderMaterial = null
static var _shared_binding: SeedGroundMaterialBinding = null


static func _ensure_binding() -> SeedGroundMaterialBinding:
	if _shared_binding == null:
		_shared_binding = BindingScript.new()
	return _shared_binding


static func get_surface_array_loader() -> SeedSurfaceArrayLoader:
	return SurfaceArrayLoaderScript.get_shared_strict()


static func shared() -> ShaderMaterial:
	if _shared_terrain_mat != null and is_instance_valid(_shared_terrain_mat) and _shared_terrain_mat.shader != null:
		return _shared_terrain_mat

	var mat: ShaderMaterial = BindingScript.create_road_pavement_material(
		BindingScript.PATTERN_AUTO_ZONE,
		BindingScript.DEFAULT_PRESET_ID,
		{"shader_target": "terrain"}
	)
	if mat == null or mat.shader == null:
		push_error("SeedGroundMaterial.shared(): failed to construct canonical terrain ShaderMaterial (%s)" % BindingScript.TERRAIN_SHADER_PATH)
		return null

	mat.set_shader_parameter("is_horizon_ring", 0.0)
	mat.set_shader_parameter("use_relief_semantic_channels", true)
	mat.set_shader_parameter("voxel_grid_size_m", 0.25)
	mat.set_shader_parameter("voxel_step_edge_m", 0.50)
	mat.set_shader_parameter("semantic_strata_scale_m", 2.6)
	mat.set_shader_parameter("semantic_fault_warp", 0.85)
	mat.set_shader_parameter("alpine_snowline_m", 178.0)
	mat.set_shader_parameter("surface_array_tile_m", 4.0)
	mat.set_shader_parameter("surface_array_blend_strength", 1.0)
	mat.set_shader_parameter("surface_array_normal_strength", 1.0)
	mat.set_shader_parameter("surface_array_lod_start_m", 48.0)
	mat.set_shader_parameter("surface_array_lod_end_m", 84.0)

	var ground_cfg: Dictionary = WorldgenConfigScript.get_section("ground")
	BindingScript.apply_ground_tuning_uniforms(mat, ground_cfg)

	var binder: SeedGroundMaterialBinding = _ensure_binding()
	var sa_res: Dictionary = binder.bind_strict_surface_array(mat, true, 2)
	if bool(sa_res.get("ok", false)):
		mat.set_meta("material_source", "real_array")
	else:
		mat.set_meta("material_source", "shader_only")
		push_warning("SeedGroundMaterial.shared(): strict 24-layer surface array unavailable (%s)" % str(sa_res.get("reason", "")))

	_shared_terrain_mat = mat
	return _shared_terrain_mat


static func street() -> ShaderMaterial:
	if _shared_street_mat != null and is_instance_valid(_shared_street_mat) and _shared_street_mat.shader != null:
		return _shared_street_mat

	var mat: ShaderMaterial = BindingScript.create_road_pavement_material(
		BindingScript.PATTERN_AUTO_ZONE,
		BindingScript.DEFAULT_PRESET_ID,
		{"shader_target": "cobble"}
	)
	if mat == null or mat.shader == null:
		push_error("SeedGroundMaterial.street(): failed to construct canonical street ShaderMaterial (%s)" % BindingScript.COBBLE_SHADER_PATH)
		return null

	var ground_cfg: Dictionary = WorldgenConfigScript.get_section("ground")
	BindingScript.apply_ground_tuning_uniforms(mat, ground_cfg)

	var binder: SeedGroundMaterialBinding = _ensure_binding()
	var sa_res: Dictionary = binder.bind_strict_surface_array(mat, true, 2)
	if bool(sa_res.get("ok", false)):
		mat.set_meta("material_source", "real_array")
	else:
		mat.set_meta("material_source", "shader_only")
		push_warning("SeedGroundMaterial.street(): strict 24-layer surface array unavailable (%s)" % str(sa_res.get("reason", "")))

	_shared_street_mat = mat
	return _shared_street_mat


static func release() -> void:
	_shared_terrain_mat = null
	_shared_street_mat = null
	_shared_binding = null
	BindingScript.release_shared_caches()

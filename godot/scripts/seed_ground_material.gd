class_name SeedGroundMaterial
extends RefCounted

## Authoritative Single-Spine Ground Material Facade (WP-0 frozen contract).
## Delegates cleanly to `SeedGroundMaterialBinding` so all ground, terrain,
## regional settlement pads, and streets share canonical `ShaderMaterial`s
## without duplicating PNG decodes or spawning ad-hoc `StandardMaterial3D`s.

const BindingScript = preload("res://scripts/seed_ground_material_binding.gd")

static var _shared_terrain_mat: ShaderMaterial = null
static var _shared_street_mat: ShaderMaterial = null


static func shared() -> ShaderMaterial:
	if _shared_terrain_mat != null:
		return _shared_terrain_mat
	var mat: ShaderMaterial = BindingScript.create_road_pavement_material(
		BindingScript.PATTERN_AUTO_ZONE,
		BindingScript.DEFAULT_PRESET_ID,
		{"shader_target": "terrain"}
	)
	if mat == null:
		var shader: Shader = ResourceLoader.load(BindingScript.TERRAIN_SHADER_PATH) as Shader
		mat = ShaderMaterial.new()
		mat.shader = shader
	_shared_terrain_mat = mat
	return _shared_terrain_mat


static func street() -> ShaderMaterial:
	if _shared_street_mat != null:
		return _shared_street_mat
	var mat: ShaderMaterial = BindingScript.create_road_pavement_material(
		BindingScript.PATTERN_AUTO_ZONE,
		BindingScript.DEFAULT_PRESET_ID,
		{"shader_target": "cobble"}
	)
	if mat == null:
		var shader: Shader = ResourceLoader.load(BindingScript.COBBLE_SHADER_PATH) as Shader
		mat = ShaderMaterial.new()
		mat.shader = shader
	_shared_street_mat = mat
	return _shared_street_mat


static func release() -> void:
	_shared_terrain_mat = null
	_shared_street_mat = null

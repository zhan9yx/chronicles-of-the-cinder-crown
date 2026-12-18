class_name ComplexAssembler
extends Node3D

## Composite building complex assembler mirroring PrototypeLibrary.js.
## Consumes deterministic module layout specs (Dictionary or JSON string with
## `modules: [{ asset_path, pos, rot_y, scale }]`), loads GLB/PackedScene assets
## or builds fallback voxel placeholder modules with LOD0/LOD1/LOD2 tiers,
## and registers all assembled structures into MegacityHlod.

@export var hlod_manager: MegacityHlod = null
@export var default_fallback_size: Vector3 = Vector3(4.0, 3.0, 4.0)

var _last_report: Dictionary = {
	"complex_name": "",
	"assembled_count": 0,
	"loaded_asset_count": 0,
	"fallback_count": 0,
	"registered_hlod_count": 0,
}


func set_hlod_manager(hlod: MegacityHlod) -> void:
	hlod_manager = hlod


func assemble_from_json(layout_json: String, hlod: MegacityHlod = null) -> Node3D:
	var parsed: Variant = JSON.parse_string(layout_json)
	if not (parsed is Dictionary):
		push_error("ComplexAssembler: layout_json must decode to a Dictionary.")
		return null
	var layout_dict: Dictionary = parsed as Dictionary
	return assemble_complex(layout_dict, hlod)


func assemble_complex(layout: Dictionary, hlod: MegacityHlod = null) -> Node3D:
	var target_hlod: MegacityHlod = hlod if hlod != null else hlod_manager
	var complex_name: String = str(layout.get("name", layout.get("complex_id", "ComplexRoot")))
	if complex_name.is_empty():
		complex_name = "ComplexRoot"

	var complex_root: Node3D = Node3D.new()
	complex_root.name = complex_name
	if layout.has("origin"):
		complex_root.position = _parse_vec3(layout["origin"], Vector3.ZERO)
	add_child(complex_root)

	var modules_raw: Variant = layout.get("modules", [])
	var modules: Array = modules_raw as Array if modules_raw is Array else []

	var assembled_count: int = 0
	var loaded_asset_count: int = 0
	var fallback_count: int = 0
	var registered_hlod_count: int = 0

	for idx: int in range(modules.size()):
		var item_raw: Variant = modules[idx]
		if not (item_raw is Dictionary):
			continue
		var spec: Dictionary = item_raw as Dictionary
		var asset_path: String = str(spec.get("asset_path", "")).strip_edges()
		var mod_name: String = str(spec.get("name", "Module_%02d" % idx))
		if mod_name.is_empty():
			mod_name = "Module_%02d" % idx

		var module_node: Node3D = _load_asset_module(asset_path)
		if module_node != null:
			loaded_asset_count += 1
		else:
			var fb_size: Vector3 = _parse_vec3(spec.get("fallback_size", default_fallback_size), default_fallback_size)
			var fb_color: Color = _parse_color(spec.get("fallback_color", ""), idx)
			module_node = _build_fallback_voxel_module(mod_name, fb_size, fb_color)
			fallback_count += 1

		module_node.name = mod_name
		module_node.position = _parse_vec3(spec.get("pos", Vector3.ZERO), Vector3.ZERO)
		if spec.has("rot_y"):
			module_node.rotation = Vector3(0.0, float(spec["rot_y"]), 0.0)
		elif spec.has("rot_y_deg"):
			module_node.rotation = Vector3(0.0, deg_to_rad(float(spec["rot_y_deg"])), 0.0)
		module_node.scale = _parse_scale(spec.get("scale", Vector3.ONE))

		complex_root.add_child(module_node)
		assembled_count += 1

		if target_hlod != null:
			target_hlod.register_building(module_node)
			registered_hlod_count += 1

	_last_report = {
		"complex_name": complex_name,
		"assembled_count": assembled_count,
		"loaded_asset_count": loaded_asset_count,
		"fallback_count": fallback_count,
		"registered_hlod_count": registered_hlod_count,
	}
	return complex_root


func get_last_assembly_report() -> Dictionary:
	return _last_report.duplicate(true)


func _load_asset_module(asset_path: String) -> Node3D:
	if asset_path.is_empty():
		return null

	if ResourceLoader.exists(asset_path):
		var res: Resource = ResourceLoader.load(asset_path)
		if res is PackedScene:
			var inst: Node = (res as PackedScene).instantiate()
			if inst is Node3D:
				return inst as Node3D
			if inst != null:
				inst.queue_free()

	if asset_path.to_lower().ends_with(".glb") or asset_path.to_lower().ends_with(".gltf"):
		var abs_path: String = asset_path
		if asset_path.begins_with("res://") or asset_path.begins_with("user://"):
			abs_path = ProjectSettings.globalize_path(asset_path)
		if FileAccess.file_exists(abs_path):
			var doc: GLTFDocument = GLTFDocument.new()
			var state: GLTFState = GLTFState.new()
			var err: Error = doc.append_from_file(abs_path, state)
			if err == OK:
				var gltf_node: Node = doc.generate_scene(state)
				if gltf_node is Node3D:
					return gltf_node as Node3D
				if gltf_node != null:
					gltf_node.queue_free()

	return null


func _build_fallback_voxel_module(mod_name: String, box_size: Vector3, albedo: Color) -> Node3D:
	var root_node: Node3D = Node3D.new()
	root_node.name = mod_name

	var clamped_size: Vector3 = Vector3(
		maxf(box_size.x, 0.25),
		maxf(box_size.y, 0.25),
		maxf(box_size.z, 0.25)
	)

	var mat0: StandardMaterial3D = StandardMaterial3D.new()
	mat0.albedo_color = albedo
	mat0.roughness = 0.85

	var mat1: StandardMaterial3D = StandardMaterial3D.new()
	mat1.albedo_color = albedo.darkened(0.08)
	mat1.roughness = 0.90

	var mat2: StandardMaterial3D = StandardMaterial3D.new()
	mat2.albedo_color = albedo.darkened(0.16)
	mat2.roughness = 0.95

	var lod0: MeshInstance3D = _make_box_lod("LOD0", clamped_size, mat0)
	var lod1: MeshInstance3D = _make_box_lod("LOD1", clamped_size * Vector3(0.99, 0.99, 0.99), mat1)
	var lod2: MeshInstance3D = _make_box_lod("LOD2", clamped_size * Vector3(0.98, 0.98, 0.98), mat2)

	lod1.visible = false
	lod2.visible = false

	root_node.add_child(lod0)
	root_node.add_child(lod1)
	root_node.add_child(lod2)
	return root_node


func _make_box_lod(tier_name: String, size: Vector3, mat: StandardMaterial3D) -> MeshInstance3D:
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = tier_name
	var mesh: BoxMesh = BoxMesh.new()
	mesh.size = size
	mi.mesh = mesh
	mi.material_override = mat
	mi.position = Vector3(0.0, size.y * 0.5, 0.0)
	return mi


func _parse_vec3(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(
			float(d.get("x", fallback.x)),
			float(d.get("y", fallback.y)),
			float(d.get("z", fallback.z))
		)
	return fallback


func _parse_scale(raw: Variant) -> Vector3:
	if raw is float or raw is int:
		var s: float = maxf(float(raw), 0.01)
		return Vector3(s, s, s)
	var parsed: Vector3 = _parse_vec3(raw, Vector3.ONE)
	return Vector3(
		maxf(parsed.x, 0.01),
		maxf(parsed.y, 0.01),
		maxf(parsed.z, 0.01)
	)


func _parse_color(raw: Variant, seed_idx: int) -> Color:
	if raw is Color:
		return raw as Color
	if raw is String:
		var s: String = (raw as String).strip_edges()
		if not s.is_empty():
			return Color.from_string(s, Color(0.62, 0.58, 0.52, 1.0))
	var palette: Array[Color] = [
		Color(0.64, 0.59, 0.52, 1.0),
		Color(0.56, 0.53, 0.49, 1.0),
		Color(0.68, 0.61, 0.50, 1.0),
		Color(0.51, 0.54, 0.50, 1.0),
	]
	return palette[posmod(seed_idx, palette.size())]

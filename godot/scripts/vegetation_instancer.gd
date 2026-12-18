class_name VegetationInstancer
extends Node3D

const VEGETATION_SHADER_PATH: String = "res://shaders/vegetation_wind.gdshader"

@export var chunk_world_size: float = 8.0
@export var shrub_ratio: float = 0.22
@export var surface_y_offset: float = 0.0
@export var default_wind_direction: Vector2 = Vector2(1.0, 0.35)
@export var default_wind_strength: float = 0.16
@export var default_gust_frequency: float = 1.85

var _chunk_records: Dictionary = {}
var _grass_mesh: ArrayMesh = null
var _shrub_mesh: ArrayMesh = null
var _grass_material: Material = null
var _shrub_material: Material = null


func _ready() -> void:
	_ensure_shared_resources()


func _exit_tree() -> void:
	clear_all()
	_grass_mesh = null
	_shrub_mesh = null
	_grass_material = null
	_shrub_material = null


func populate_chunk(cx: int, cz: int, origin: Vector3, count: int, seed_val: int) -> void:
	_ensure_shared_resources()
	var key: Vector2i = Vector2i(cx, cz)
	if _chunk_records.has(key):
		clear_chunk(cx, cz)

	var clamped_count: int = maxi(count, 0)
	if clamped_count == 0:
		return

	var shrub_count: int = int(floor(float(clamped_count) * clampf(shrub_ratio, 0.0, 1.0)))
	var grass_count: int = clamped_count - shrub_count

	var container: Node3D = Node3D.new()
	container.name = "VegChunk_%d_%d" % [cx, cz]
	container.position = origin

	if grass_count > 0:
		var grass_mmi: MultiMeshInstance3D = _build_multimesh_layer(
			"GrassLayer",
			_grass_mesh,
			_grass_material,
			grass_count,
			cx,
			cz,
			seed_val,
			false
		)
		container.add_child(grass_mmi)

	if shrub_count > 0:
		var shrub_mmi: MultiMeshInstance3D = _build_multimesh_layer(
			"ShrubLayer",
			_shrub_mesh,
			_shrub_material,
			shrub_count,
			cx,
			cz,
			seed_val ^ 0x5A3C1E7,
			true
		)
		container.add_child(shrub_mmi)

	add_child(container)
	_chunk_records[key] = {
		"node": container,
		"origin": origin,
		"count": clamped_count,
		"grass_count": grass_count,
		"shrub_count": shrub_count,
	}


func clear_chunk(cx: int, cz: int) -> void:
	var key: Vector2i = Vector2i(cx, cz)
	if not _chunk_records.has(key):
		return
	var rec: Dictionary = _chunk_records[key] as Dictionary
	_chunk_records.erase(key)
	var node_val: Variant = rec.get("node", null)
	if node_val is Node and is_instance_valid(node_val):
		var chunk_node: Node = node_val as Node
		if chunk_node.get_parent() != null:
			chunk_node.get_parent().remove_child(chunk_node)
		chunk_node.queue_free()


func clear_all() -> void:
	var keys: Array = _chunk_records.keys()
	for raw_key in keys:
		if raw_key is Vector2i:
			var key: Vector2i = raw_key as Vector2i
			clear_chunk(key.x, key.y)
	_chunk_records.clear()


func prune_by_distance(focus_world_pos: Vector3, max_distance: float) -> int:
	var max_dist_sq: float = maxf(max_distance, 0.0) * maxf(max_distance, 0.0)
	var half_span: float = chunk_world_size * 0.5
	var to_remove: Array[Vector2i] = []

	var keys: Array = _chunk_records.keys()
	for raw_key in keys:
		if raw_key is Vector2i:
			var key: Vector2i = raw_key as Vector2i
			var rec: Dictionary = _chunk_records[key] as Dictionary
			var origin_val: Variant = rec.get("origin", Vector3.ZERO)
			var origin: Vector3 = origin_val as Vector3 if origin_val is Vector3 else Vector3.ZERO
			var center: Vector3 = origin + Vector3(half_span, 0.0, half_span)
			var dx: float = center.x - focus_world_pos.x
			var dz: float = center.z - focus_world_pos.z
			if dx * dx + dz * dz > max_dist_sq:
				to_remove.append(key)

	for key in to_remove:
		clear_chunk(key.x, key.y)
	return to_remove.size()


func set_wind_parameters(direction: Vector2, strength: float, gust_frequency: float) -> void:
	_ensure_shared_resources()
	var mats: Array[Material] = [_grass_material, _shrub_material]
	for mat in mats:
		if mat is ShaderMaterial:
			var sm: ShaderMaterial = mat as ShaderMaterial
			sm.set_shader_parameter("wind_direction", direction)
			sm.set_shader_parameter("wind_strength", clampf(strength, 0.0, 2.0))
			sm.set_shader_parameter("gust_frequency", clampf(gust_frequency, 0.1, 10.0))


func has_chunk(cx: int, cz: int) -> bool:
	return _chunk_records.has(Vector2i(cx, cz))


func get_populated_chunk_count() -> int:
	return _chunk_records.size()


func get_total_instance_count() -> int:
	var total: int = 0
	var values: Array = _chunk_records.values()
	for raw_rec in values:
		if raw_rec is Dictionary:
			var rec: Dictionary = raw_rec as Dictionary
			total += int(rec.get("count", 0))
	return total


func _ensure_shared_resources() -> void:
	if _grass_mesh == null:
		_grass_mesh = _create_voxel_grass_tuft_mesh()
	if _shrub_mesh == null:
		_shrub_mesh = _create_voxel_shrub_mesh()
	if _grass_material == null:
		_grass_material = _create_wind_material(
			Color(0.22, 0.47, 0.17, 1.0),
			Color(0.55, 0.74, 0.27, 1.0),
			0.65,
			default_wind_strength
		)
	if _shrub_material == null:
		_shrub_material = _create_wind_material(
			Color(0.16, 0.36, 0.14, 1.0),
			Color(0.38, 0.58, 0.22, 1.0),
			0.85,
			default_wind_strength * 0.55
		)


func _build_multimesh_layer(
	layer_name: String,
	mesh: Mesh,
	material: Material,
	instance_count: int,
	cx: int,
	cz: int,
	seed_val: int,
	is_shrub: bool
) -> MultiMeshInstance3D:
	var mm: MultiMesh = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = mesh
	mm.instance_count = instance_count

	var margin: float = 0.35
	var usable_span: float = maxf(chunk_world_size - margin * 2.0, 0.5)

	for i in range(instance_count):
		var rx: float = _hash_float01(cx, cz, seed_val, i * 4 + 0)
		var rz: float = _hash_float01(cx, cz, seed_val, i * 4 + 1)
		var r_rot: float = _hash_float01(cx, cz, seed_val, i * 4 + 2)
		var r_scale: float = _hash_float01(cx, cz, seed_val, i * 4 + 3)

		var local_x: float = margin + rx * usable_span
		var local_z: float = margin + rz * usable_span
		var yaw: float = r_rot * TAU
		var s_xz: float = lerpf(0.78, 1.28, r_scale) if not is_shrub else lerpf(0.85, 1.35, r_scale)
		var s_y: float = lerpf(0.72, 1.38, _hash_float01(cx, cz, seed_val, i * 4 + 17))

		var xform: Transform3D = Transform3D.IDENTITY
		xform = xform.rotated(Vector3.UP, yaw)
		xform = xform.scaled(Vector3(s_xz, s_y, s_xz))
		xform.origin = Vector3(local_x, surface_y_offset, local_z)
		mm.set_instance_transform(i, xform)

		var tint_shift: float = _hash_float01(cx, cz, seed_val, i * 4 + 31)
		var tint: Color = Color(
			lerpf(0.88, 1.08, tint_shift),
			lerpf(0.90, 1.10, 1.0 - tint_shift * 0.5),
			lerpf(0.85, 1.02, tint_shift),
			1.0
		)
		mm.set_instance_color(i, tint)

	var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
	mmi.name = layer_name
	mmi.multimesh = mm
	mmi.material_override = material
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if is_shrub else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return mmi


func _create_wind_material(base_col: Color, tip_col: Color, blade_h: float, wind_str: float) -> Material:
	if ResourceLoader.exists(VEGETATION_SHADER_PATH):
		var shader_res: Resource = load(VEGETATION_SHADER_PATH)
		if shader_res is Shader:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = shader_res as Shader
			sm.set_shader_parameter("albedo_color", base_col)
			sm.set_shader_parameter("tip_color", tip_col)
			sm.set_shader_parameter("blade_height", blade_h)
			sm.set_shader_parameter("wind_direction", default_wind_direction)
			sm.set_shader_parameter("wind_strength", wind_str)
			sm.set_shader_parameter("gust_frequency", default_gust_frequency)
			return sm

	var fallback: StandardMaterial3D = StandardMaterial3D.new()
	fallback.albedo_color = base_col
	fallback.vertex_color_use_as_albedo = true
	fallback.cull_mode = BaseMaterial3D.CULL_DISABLED
	fallback.roughness = 0.8
	return fallback


func _create_voxel_grass_tuft_mesh() -> ArrayMesh:
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	# Three crossed vertical grass blades with UV.y = 1.0 at root and 0.0 at tip
	var angles: Array[float] = [0.0, PI / 3.0, (2.0 * PI) / 3.0]
	var half_w: float = 0.14
	var blade_h: float = 0.62

	for angle in angles:
		var dir: Vector3 = Vector3(cos(angle), 0.0, sin(angle)) * half_w
		var b0: Vector3 = -dir
		var b1: Vector3 = dir
		var m0: Vector3 = -dir * 0.72 + Vector3(0.0, blade_h * 0.55, 0.0)
		var m1: Vector3 = dir * 0.72 + Vector3(0.0, blade_h * 0.55, 0.0)
		var tip: Vector3 = Vector3(0.0, blade_h, 0.0)

		_add_uv_tri(st, b0, Vector2(0.0, 1.0), b1, Vector2(1.0, 1.0), m1, Vector2(0.85, 0.45))
		_add_uv_tri(st, b0, Vector2(0.0, 1.0), m1, Vector2(0.85, 0.45), m0, Vector2(0.15, 0.45))
		_add_uv_tri(st, m0, Vector2(0.15, 0.45), m1, Vector2(0.85, 0.45), tip, Vector2(0.5, 0.0))

	st.generate_normals()
	return st.commit()


func _create_voxel_shrub_mesh() -> ArrayMesh:
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	# Compact two-tier voxelized shrub cluster
	_add_voxel_cube(st, Vector3(0.0, 0.24, 0.0), Vector3(0.56, 0.48, 0.56), 0.85)
	_add_voxel_cube(st, Vector3(0.14, 0.52, -0.08), Vector3(0.38, 0.34, 0.38), 0.85)
	_add_voxel_cube(st, Vector3(-0.15, 0.46, 0.11), Vector3(0.34, 0.30, 0.34), 0.85)

	st.generate_normals()
	return st.commit()


func _add_voxel_cube(st: SurfaceTool, center: Vector3, size: Vector3, max_h: float) -> void:
	var h: Vector3 = size * 0.5
	var x0: float = center.x - h.x
	var x1: float = center.x + h.x
	var y0: float = center.y - h.y
	var y1: float = center.y + h.y
	var z0: float = center.z - h.z
	var z1: float = center.z + h.z

	var uv_bot: float = clampf(1.0 - (y0 / maxf(max_h, 0.01)), 0.0, 1.0)
	var uv_top: float = clampf(1.0 - (y1 / maxf(max_h, 0.01)), 0.0, 1.0)

	var p000: Vector3 = Vector3(x0, y0, z0)
	var p100: Vector3 = Vector3(x1, y0, z0)
	var p110: Vector3 = Vector3(x1, y1, z0)
	var p010: Vector3 = Vector3(x0, y1, z0)
	var p001: Vector3 = Vector3(x0, y0, z1)
	var p101: Vector3 = Vector3(x1, y0, z1)
	var p111: Vector3 = Vector3(x1, y1, z1)
	var p011: Vector3 = Vector3(x0, y1, z1)

	# Top
	_add_uv_quad(st, p010, Vector2(0.0, uv_top), p110, Vector2(1.0, uv_top), p111, Vector2(1.0, uv_top), p011, Vector2(0.0, uv_top))
	# Sides
	_add_uv_quad(st, p100, Vector2(0.0, uv_bot), p000, Vector2(1.0, uv_bot), p010, Vector2(1.0, uv_top), p110, Vector2(0.0, uv_top))
	_add_uv_quad(st, p001, Vector2(0.0, uv_bot), p101, Vector2(1.0, uv_bot), p111, Vector2(1.0, uv_top), p011, Vector2(0.0, uv_top))
	_add_uv_quad(st, p000, Vector2(0.0, uv_bot), p001, Vector2(1.0, uv_bot), p011, Vector2(1.0, uv_top), p010, Vector2(0.0, uv_top))
	_add_uv_quad(st, p101, Vector2(0.0, uv_bot), p100, Vector2(1.0, uv_bot), p110, Vector2(1.0, uv_top), p111, Vector2(0.0, uv_top))


func _add_uv_quad(
	st: SurfaceTool,
	a: Vector3,
	uva: Vector2,
	b: Vector3,
	uvb: Vector2,
	c: Vector3,
	uvc: Vector2,
	d: Vector3,
	uvd: Vector2
) -> void:
	_add_uv_tri(st, a, uva, b, uvb, c, uvc)
	_add_uv_tri(st, a, uva, c, uvc, d, uvd)


func _add_uv_tri(st: SurfaceTool, a: Vector3, uva: Vector2, b: Vector3, uvb: Vector2, c: Vector3, uvc: Vector2) -> void:
	st.set_color(Color.WHITE)
	st.set_uv(uva)
	st.add_vertex(a)
	st.set_color(Color.WHITE)
	st.set_uv(uvb)
	st.add_vertex(b)
	st.set_color(Color.WHITE)
	st.set_uv(uvc)
	st.add_vertex(c)


func _hash_float01(cx: int, cz: int, seed_val: int, salt: int) -> float:
	var x: int = (cx * 374761393) ^ (cz * 668265263) ^ (seed_val * 2147483647) ^ (salt * 1274126177)
	x = ((x >> 13) ^ x) * 1274126177
	x = (x >> 16) ^ x
	var masked: int = x & 0x00FFFFFF
	return float(masked) / 16777215.0

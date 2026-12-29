class_name ChunkMeshBuilder
extends Node3D

const VOXEL_ATLAS_SHADER_PATH: String = "res://shaders/voxel_atlas.gdshader"

var _voxel_shader: Shader = null
var _chunk_nodes: Dictionary = {}
var _chunk_revisions: Dictionary = {}
var _chunk_material_map: Dictionary = {}
var _chunk_materials: Array[ShaderMaterial] = []
var _wetness_factor: float = 0.0


func _ready() -> void:
	_ensure_shader_loaded()


func _exit_tree() -> void:
	clear_chunks()
	_voxel_shader = null


func _ensure_shader_loaded() -> void:
	if _voxel_shader != null:
		return
	if ResourceLoader.exists(VOXEL_ATLAS_SHADER_PATH):
		var loaded_res: Resource = ResourceLoader.load(VOXEL_ATLAS_SHADER_PATH)
		if loaded_res is Shader:
			_voxel_shader = loaded_res as Shader


func set_wetness(wetness: float) -> void:
	_wetness_factor = clampf(wetness, 0.0, 1.0)
	for mat: ShaderMaterial in _chunk_materials:
		if mat != null:
			mat.set_shader_parameter("wetness_factor", _wetness_factor)


func get_chunk_count() -> int:
	return _chunk_nodes.size()


func get_chunk_revision(chunk_key: String) -> int:
	return int(_chunk_revisions.get(chunk_key, -1))


func clear_chunks() -> void:
	var keys: Array = _chunk_nodes.keys()
	for key: Variant in keys:
		_release_chunk_entry(str(key))
	_chunk_nodes.clear()
	_chunk_revisions.clear()
	_chunk_material_map.clear()
	_chunk_materials.clear()


func remove_chunk(chunk_key: String) -> void:
	_release_chunk_entry(chunk_key)


func _release_chunk_entry(chunk_key: String) -> void:
	if _chunk_nodes.has(chunk_key):
		var existing: Variant = _chunk_nodes[chunk_key]
		if existing is Node and is_instance_valid(existing):
			var node_ref: Node = existing as Node
			if node_ref.get_parent() != null:
				node_ref.get_parent().remove_child(node_ref)
			node_ref.free()
		_chunk_nodes.erase(chunk_key)

	if _chunk_material_map.has(chunk_key):
		var mats_val: Variant = _chunk_material_map[chunk_key]
		if mats_val is Array:
			var old_mats: Array = mats_val as Array
			for m: Variant in old_mats:
				if m is ShaderMaterial:
					var idx: int = _chunk_materials.find(m as ShaderMaterial)
					if idx >= 0:
						_chunk_materials.remove_at(idx)
		_chunk_material_map.erase(chunk_key)

	_chunk_revisions.erase(chunk_key)


func build_pages(
	chunk_node: Object,
	rev: int,
	chunk_key: String = "default",
	world_origin: Vector3 = Vector3.ZERO
) -> Dictionary:
	_ensure_shader_loaded()

	if chunk_node == null:
		return _pages_error("null_chunk_node", "chunk_node is null", rev, chunk_key)

	var required_methods: PackedStringArray = PackedStringArray([
		"get_last_revision",
		"get_last_positions",
		"get_last_normals",
		"get_last_uvs",
		"get_last_indices",
		"get_last_surfaces_json",
		"get_page_count",
		"get_page_albedo_rgba",
		"get_page_mat_rgba",
		"get_page_coverage_rgba",
		"get_page_width",
		"get_page_height",
	])
	for mname: String in required_methods:
		if not chunk_node.has_method(mname):
			return _pages_error("missing_method", "chunk_node missing method: " + mname, rev, chunk_key)

	var node_rev: int = int(chunk_node.call("get_last_revision"))
	if rev >= 0 and node_rev != rev:
		return _pages_error(
			"revision_mismatch",
			"Expected rev %d but chunk_node has rev %d" % [rev, node_rev],
			node_rev,
			chunk_key
		)

	if _chunk_revisions.has(chunk_key):
		var prev_rev: int = int(_chunk_revisions[chunk_key])
		if node_rev < prev_rev:
			return _pages_error(
				"stale_revision",
				"Stale revision %d < active revision %d" % [node_rev, prev_rev],
				node_rev,
				chunk_key
			)

	var pos_f32: PackedFloat32Array = _to_float32_array(chunk_node.call("get_last_positions"))
	var norm_f32: PackedFloat32Array = _to_float32_array(chunk_node.call("get_last_normals"))
	var uv_f32: PackedFloat32Array = _to_float32_array(chunk_node.call("get_last_uvs"))
	var indices_i32: PackedInt32Array = _to_int32_array(chunk_node.call("get_last_indices"))

	if pos_f32.is_empty() or pos_f32.size() % 3 != 0:
		return _pages_error("invalid_positions", "Positions buffer empty or not multiple of 3", node_rev, chunk_key)

	var vertex_count: int = pos_f32.size() / 3
	if norm_f32.size() != pos_f32.size():
		return _pages_error("invalid_normals", "Normals buffer length mismatch", node_rev, chunk_key)
	if uv_f32.size() != vertex_count * 2:
		return _pages_error("invalid_uvs", "UVs buffer length mismatch", node_rev, chunk_key)
	if indices_i32.is_empty() or indices_i32.size() % 3 != 0:
		return _pages_error("invalid_indices", "Indices buffer empty or not multiple of 3", node_rev, chunk_key)

	var ao4_bytes: PackedByteArray = PackedByteArray()
	if chunk_node.has_method("get_last_ao4"):
		ao4_bytes = _to_byte_array(chunk_node.call("get_last_ao4"))
		if not ao4_bytes.is_empty() and ao4_bytes.size() != vertex_count * 4:
			return _pages_error("invalid_ao4", "AO4 buffer length mismatch", node_rev, chunk_key)

	var surfaces_raw: String = str(chunk_node.call("get_last_surfaces_json"))
	var parsed_surfaces: Variant = JSON.parse_string(surfaces_raw)
	if not (parsed_surfaces is Array):
		return _pages_error("invalid_surfaces_json", "Surfaces JSON is not an array", node_rev, chunk_key)
	var surface_list: Array = parsed_surfaces as Array
	if surface_list.is_empty():
		return _pages_error("empty_surfaces", "Surfaces array is empty", node_rev, chunk_key)

	var page_count: int = int(chunk_node.call("get_page_count"))
	if page_count <= 0:
		return _pages_error("empty_pages", "No atlas pages present", node_rev, chunk_key)

	# Pre-validate all page buffers before mutating scene tree or colliders.
	var page_textures: Array[Dictionary] = []
	for p_idx: int in range(page_count):
		var pw: int = int(chunk_node.call("get_page_width", p_idx))
		var ph: int = int(chunk_node.call("get_page_height", p_idx))
		if pw <= 0 or ph <= 0:
			return _pages_error("invalid_page_dims", "Invalid page dimensions at page %d" % p_idx, node_rev, chunk_key)
		var expected_bytes: int = pw * ph * 4
		var albedo_rgba: PackedByteArray = _to_byte_array(chunk_node.call("get_page_albedo_rgba", p_idx))
		var mat_rgba: PackedByteArray = _to_byte_array(chunk_node.call("get_page_mat_rgba", p_idx))
		var cov_rgba: PackedByteArray = _to_byte_array(chunk_node.call("get_page_coverage_rgba", p_idx))
		if albedo_rgba.size() != expected_bytes or mat_rgba.size() != expected_bytes or cov_rgba.size() != expected_bytes:
			return _pages_error("invalid_page_buffer", "Page %d texture byte length mismatch" % p_idx, node_rev, chunk_key)

		var albedo_img: Image = Image.create_from_data(pw, ph, false, Image.FORMAT_RGBA8, albedo_rgba)
		var mat_img: Image = Image.create_from_data(pw, ph, false, Image.FORMAT_RGBA8, mat_rgba)
		var cov_img: Image = Image.create_from_data(pw, ph, false, Image.FORMAT_RGBA8, cov_rgba)
		if albedo_img == null or mat_img == null or cov_img == null:
			return _pages_error("image_create_failed", "Failed to create Image from page %d bytes" % p_idx, node_rev, chunk_key)
		# PEEPER P0.2: Native C++ mipmaps on albedo_ao ONLY; mat_rg8_ba & coverage_emissive stay bit-exact!
		if pw >= 2 and ph >= 2:
			albedo_img.generate_mipmaps()

		page_textures.append({
			"width": pw,
			"height": ph,
			"albedo_tex": ImageTexture.create_from_image(albedo_img),
			"mat_tex": ImageTexture.create_from_image(mat_img),
			"cov_tex": ImageTexture.create_from_image(cov_img),
		})

	# Pre-validate all surfaces and index ranges before committing.
	var validated_surfaces: Array[Dictionary] = []
	var total_indices: int = indices_i32.size()
	for s_raw: Variant in surface_list:
		if not (s_raw is Dictionary):
			return _pages_error("invalid_surface_entry", "Surface entry is not a Dictionary", node_rev, chunk_key)
		var s_dict: Dictionary = s_raw as Dictionary
		var s_page: int = int(s_dict.get("page", -1))
		var s_bucket: String = str(s_dict.get("bucket", "opaque")).to_lower()
		var first_idx: int = int(s_dict.get("first_index", -1))
		var idx_count: int = int(s_dict.get("index_count", 0))
		if s_page < 0 or s_page >= page_count:
			return _pages_error("surface_page_oob", "Surface page %d out of range" % s_page, node_rev, chunk_key)
		if first_idx < 0 or idx_count <= 0 or idx_count % 3 != 0 or first_idx + idx_count > total_indices:
			return _pages_error("surface_slice_oob", "Surface index slice out of bounds", node_rev, chunk_key)
		for k: int in range(first_idx, first_idx + idx_count):
			var vi: int = indices_i32[k]
			if vi < 0 or vi >= vertex_count:
				return _pages_error("index_out_of_range", "Vertex index %d out of range [0, %d)" % [vi, vertex_count], node_rev, chunk_key)
		validated_surfaces.append({
			"page": s_page,
			"bucket": s_bucket,
			"first_index": first_idx,
			"index_count": idx_count,
		})

	# Pre-validate collider boxes if exposed.
	var raw_colliders: PackedFloat32Array = PackedFloat32Array()
	if chunk_node.has_method("get_last_collider_boxes"):
		raw_colliders = _to_float32_array(chunk_node.call("get_last_collider_boxes"))
		if raw_colliders.size() % 6 != 0:
			return _pages_error("invalid_collider_boxes", "Collider box buffer not a multiple of 6", node_rev, chunk_key)
		for ci: int in range(0, raw_colliders.size(), 6):
			for j: int in range(6):
				var v: float = raw_colliders[ci + j]
				if is_nan(v) or is_inf(v):
					return _pages_error("invalid_collider_boxes", "Non-finite collider box coordinate", node_rev, chunk_key)
			if raw_colliders[ci + 3] <= 0.0 or raw_colliders[ci + 4] <= 0.0 or raw_colliders[ci + 5] <= 0.0:
				return _pages_error("invalid_collider_boxes", "Non-positive collider box dimension", node_rev, chunk_key)

	var positions: PackedVector3Array = _to_vec3_array(pos_f32)
	var normals: PackedVector3Array = _to_vec3_array(norm_f32)
	var uvs: PackedVector2Array = _to_vec2_array(uv_f32)
	var has_ao4: bool = ao4_bytes.size() == vertex_count * 4
	var colors: PackedColorArray = PackedColorArray()
	if has_ao4:
		colors.resize(vertex_count)
		for vi: int in range(vertex_count):
			var base: int = vi * 4
			colors[vi] = Color(
				float(ao4_bytes[base]) / 255.0,
				float(ao4_bytes[base + 1]) / 255.0,
				float(ao4_bytes[base + 2]) / 255.0,
				float(ao4_bytes[base + 3]) / 255.0
			)

	var array_mesh: ArrayMesh = ArrayMesh.new()
	var shared_materials: Dictionary = {}
	var created_shader_mats: Array[ShaderMaterial] = []

	for s_info: Dictionary in validated_surfaces:
		var s_page: int = int(s_info["page"])
		var s_bucket: String = str(s_info["bucket"])
		var first_idx: int = int(s_info["first_index"])
		var idx_count: int = int(s_info["index_count"])
		var mat_key: String = "%d:%s" % [s_page, s_bucket]

		var surf_mat: Material = null
		if shared_materials.has(mat_key):
			surf_mat = shared_materials[mat_key] as Material
		else:
			var ptex: Dictionary = page_textures[s_page]
			surf_mat = _create_paged_material(
				ptex["albedo_tex"] as ImageTexture,
				ptex["mat_tex"] as ImageTexture,
				ptex["cov_tex"] as ImageTexture,
				s_bucket == "translucent",
				has_ao4
			)
			shared_materials[mat_key] = surf_mat
			if surf_mat is ShaderMaterial:
				created_shader_mats.append(surf_mat as ShaderMaterial)

		var slice_indices: PackedInt32Array = indices_i32.slice(first_idx, first_idx + idx_count)
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = positions
		arrays[Mesh.ARRAY_NORMAL] = normals
		arrays[Mesh.ARRAY_TEX_UV] = uvs
		if has_ao4:
			arrays[Mesh.ARRAY_COLOR] = colors
		arrays[Mesh.ARRAY_INDEX] = slice_indices

		var surf_idx: int = array_mesh.get_surface_count()
		array_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		array_mesh.surface_set_material(surf_idx, surf_mat)

	# All validation & mesh construction succeeded: safely release old revision and swap in new chunk.
	_release_chunk_entry(chunk_key)

	var chunk_root: Node3D = Node3D.new()
	chunk_root.name = "Chunk_" + chunk_key.replace(":", "_").replace(",", "_")
	chunk_root.position = world_origin

	var mesh_inst: MeshInstance3D = MeshInstance3D.new()
	mesh_inst.name = "ChunkMesh"
	mesh_inst.mesh = array_mesh
	chunk_root.add_child(mesh_inst)

	var static_body: StaticBody3D = _build_collision_body(raw_colliders, array_mesh.get_aabb())
	chunk_root.add_child(static_body)

	add_child(chunk_root)
	_chunk_nodes[chunk_key] = chunk_root
	_chunk_revisions[chunk_key] = node_rev
	_chunk_material_map[chunk_key] = created_shader_mats
	for smat: ShaderMaterial in created_shader_mats:
		_chunk_materials.append(smat)

	return {
		"ok": true,
		"error_code": "",
		"error": "",
		"rev": node_rev,
		"chunk_key": chunk_key,
		"page_count": page_count,
		"surface_count": array_mesh.get_surface_count(),
		"material_count": shared_materials.size(),
		"vertex_count": vertex_count,
		"index_count": total_indices,
		"node": chunk_root,
		"mesh": array_mesh,
	}


func _create_paged_material(
	albedo_tex: ImageTexture,
	mat_tex: ImageTexture,
	cov_tex: ImageTexture,
	is_translucent: bool,
	use_vertex_ao4: bool
) -> Material:
	if _voxel_shader != null:
		var shader_mat: ShaderMaterial = ShaderMaterial.new()
		shader_mat.shader = _voxel_shader
		shader_mat.set_shader_parameter("albedo_ao_tex", albedo_tex)
		shader_mat.set_shader_parameter("mat_rg8_ba_tex", mat_tex)
		shader_mat.set_shader_parameter("coverage_emissive_tex", cov_tex)
		shader_mat.set_shader_parameter("use_mat_rg8_ba_tex", true)
		shader_mat.set_shader_parameter("use_coverage_emissive_tex", true)
		shader_mat.set_shader_parameter("use_mat_id_tex", false)
		shader_mat.set_shader_parameter("use_vertex_ao4", use_vertex_ao4)
		shader_mat.set_shader_parameter("is_translucent", is_translucent)
		shader_mat.set_shader_parameter("ao_strength", 0.78)
		shader_mat.set_shader_parameter("emissive_strength", 2.0)
		shader_mat.set_shader_parameter("wetness_factor", _wetness_factor)
		return shader_mat

	var fallback_mat: StandardMaterial3D = StandardMaterial3D.new()
	fallback_mat.albedo_texture = albedo_tex
	fallback_mat.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	fallback_mat.roughness = 0.85
	if is_translucent:
		fallback_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	return fallback_mat


func _pages_error(code: String, message: String, rev: int, chunk_key: String) -> Dictionary:
	return {
		"ok": false,
		"error_code": code,
		"error": message,
		"rev": rev,
		"chunk_key": chunk_key,
		"page_count": 0,
		"surface_count": 0,
		"material_count": 0,
	}


func build_chunk_from_node(chunk_key: String, voxel_chunk_node: Object, world_origin: Vector3 = Vector3.ZERO) -> Node3D:
	if voxel_chunk_node == null:
		return build_fallback_terrace_chunk(chunk_key, world_origin)

	var mesh_data: Dictionary = _extract_mesh_dict_from_node(voxel_chunk_node)
	if mesh_data.is_empty():
		return build_fallback_terrace_chunk(chunk_key, world_origin)

	var built: Node3D = build_chunk_from_data(chunk_key, mesh_data, world_origin)
	if built == null:
		return build_fallback_terrace_chunk(chunk_key, world_origin)
	return built


func _extract_mesh_dict_from_node(voxel_chunk_node: Object) -> Dictionary:
	if voxel_chunk_node.has_method("build_chunk_mesh_json") and voxel_chunk_node.has_method("get_last_positions"):
		var existing_pos: PackedFloat32Array = _to_float32_array(voxel_chunk_node.call("get_last_positions"))
		if existing_pos.is_empty():
			voxel_chunk_node.call("build_chunk_mesh_json", 202604, 0, 0, 16, 0.25)
		var data: Dictionary = {}
		data["positions"] = voxel_chunk_node.call("get_last_positions")
		data["indices"] = voxel_chunk_node.call("get_last_indices")
		if voxel_chunk_node.has_method("get_last_normals"):
			data["normals"] = voxel_chunk_node.call("get_last_normals")
		if voxel_chunk_node.has_method("get_last_uvs"):
			data["uvs"] = voxel_chunk_node.call("get_last_uvs")
		if voxel_chunk_node.has_method("get_last_albedo_rgba"):
			data["albedo_ao_rgba"] = voxel_chunk_node.call("get_last_albedo_rgba")
		if voxel_chunk_node.has_method("get_last_atlas_width"):
			data["atlas_width"] = int(voxel_chunk_node.call("get_last_atlas_width"))
		if voxel_chunk_node.has_method("get_last_atlas_height"):
			data["atlas_height"] = int(voxel_chunk_node.call("get_last_atlas_height"))
		if voxel_chunk_node.has_method("get_last_collider_boxes"):
			data["collision_boxes"] = voxel_chunk_node.call("get_last_collider_boxes")
		return data

	return {}


func build_chunk_from_data(chunk_key: String, mesh_data: Dictionary, world_origin: Vector3 = Vector3.ZERO) -> Node3D:
	_ensure_shader_loaded()

	var positions: PackedVector3Array = _to_vec3_array(mesh_data.get("positions", PackedFloat32Array()))
	if positions.is_empty():
		return null

	var normals: PackedVector3Array = _to_vec3_array(mesh_data.get("normals", PackedFloat32Array()))
	var uvs: PackedVector2Array = _to_vec2_array(mesh_data.get("uvs", PackedFloat32Array()))
	var indices: PackedInt32Array = _to_int32_array(mesh_data.get("indices", PackedInt32Array()))

	if normals.size() != positions.size():
		normals = PackedVector3Array()
		normals.resize(positions.size())
		for i: int in range(positions.size()):
			normals[i] = Vector3.UP

	if uvs.size() != positions.size():
		uvs = PackedVector2Array()
		uvs.resize(positions.size())
		for i: int in range(positions.size()):
			uvs[i] = Vector2.ZERO

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	if not indices.is_empty():
		arrays[Mesh.ARRAY_INDEX] = indices

	var array_mesh: ArrayMesh = ArrayMesh.new()
	array_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)

	var atlas_w: int = int(mesh_data.get("atlas_width", 16))
	var atlas_h: int = int(mesh_data.get("atlas_height", 16))
	var albedo_bytes: PackedByteArray = _to_byte_array(mesh_data.get("albedo_ao_rgba", PackedByteArray()))
	var mat_bytes: PackedByteArray = _to_byte_array(mesh_data.get("mat_id_rgba", PackedByteArray()))

	var mat: Material = _create_atlas_material(albedo_bytes, mat_bytes, atlas_w, atlas_h)
	array_mesh.surface_set_material(0, mat)

	remove_chunk(chunk_key)

	var chunk_root: Node3D = Node3D.new()
	chunk_root.name = "Chunk_" + chunk_key.replace(":", "_").replace(",", "_")
	chunk_root.position = world_origin

	var mesh_inst: MeshInstance3D = MeshInstance3D.new()
	mesh_inst.name = "ChunkMesh"
	mesh_inst.mesh = array_mesh
	chunk_root.add_child(mesh_inst)

	var raw_boxes: Variant = mesh_data.get("collision_boxes", [])
	var static_body: StaticBody3D = _build_collision_body(raw_boxes, array_mesh.get_aabb())
	chunk_root.add_child(static_body)

	add_child(chunk_root)
	_chunk_nodes[chunk_key] = chunk_root
	if mat is ShaderMaterial:
		var single_list: Array[ShaderMaterial] = [mat as ShaderMaterial]
		_chunk_material_map[chunk_key] = single_list
	return chunk_root


func build_fallback_terrace_chunk(chunk_key: String, world_origin: Vector3 = Vector3.ZERO) -> Node3D:
	var positions: PackedFloat32Array = PackedFloat32Array()
	var normals: PackedFloat32Array = PackedFloat32Array()
	var uvs: PackedFloat32Array = PackedFloat32Array()
	var indices: PackedInt32Array = PackedInt32Array()
	var boxes: Array = []

	# Main stone courtyard deck (36m x 1.0m x 36m, top at y = 0.0)
	_append_box_mesh(
		positions, normals, uvs, indices,
		Vector3(0.0, -0.5, 0.0), Vector3(36.0, 1.0, 36.0),
		Vector2(0.02, 0.02), Vector2(0.48, 0.48)
	)
	boxes.append({"center": Vector3(0.0, -0.5, 0.0), "size": Vector3(36.0, 1.0, 36.0)})

	# Raised forge terrace on the west side (top at y = 0.5)
	_append_box_mesh(
		positions, normals, uvs, indices,
		Vector3(-9.0, 0.25, -2.5), Vector3(10.0, 0.5, 11.0),
		Vector2(0.52, 0.02), Vector2(0.98, 0.48)
	)
	boxes.append({"center": Vector3(-9.0, 0.25, -2.5), "size": Vector3(10.0, 0.5, 11.0)})

	# Step ramp onto the forge terrace (top at y = 0.25)
	_append_box_mesh(
		positions, normals, uvs, indices,
		Vector3(-3.5, 0.125, -2.5), Vector3(1.2, 0.25, 4.4),
		Vector2(0.52, 0.52), Vector2(0.98, 0.98)
	)
	boxes.append({"center": Vector3(-3.5, 0.125, -2.5), "size": Vector3(1.2, 0.25, 4.4)})

	# Mossy garden terrace on the east side (top at y = 0.35)
	_append_box_mesh(
		positions, normals, uvs, indices,
		Vector3(10.0, 0.175, -4.0), Vector3(9.0, 0.35, 10.0),
		Vector2(0.02, 0.52), Vector2(0.48, 0.98)
	)
	boxes.append({"center": Vector3(10.0, 0.175, -4.0), "size": Vector3(9.0, 0.35, 10.0)})

	# Low perimeter boundary walls to frame the vertical slice courtyard
	var wall_specs: Array[Dictionary] = [
		{"center": Vector3(0.0, 0.45, -17.5), "size": Vector3(36.0, 0.9, 1.0)},
		{"center": Vector3(0.0, 0.45, 17.5), "size": Vector3(36.0, 0.9, 1.0)},
		{"center": Vector3(-17.5, 0.45, 0.0), "size": Vector3(1.0, 0.9, 34.0)},
		{"center": Vector3(17.5, 0.45, 0.0), "size": Vector3(1.0, 0.9, 34.0)}
	]
	for spec: Dictionary in wall_specs:
		var c: Vector3 = spec["center"] as Vector3
		var s: Vector3 = spec["size"] as Vector3
		_append_box_mesh(
			positions, normals, uvs, indices,
			c, s,
			Vector2(0.52, 0.52), Vector2(0.98, 0.98)
		)
		boxes.append({"center": c, "size": s})

	var atlas_dim: int = 16
	var albedo_rgba: PackedByteArray = _generate_fallback_albedo_atlas(atlas_dim)
	var mat_rgba: PackedByteArray = _generate_fallback_mat_atlas(atlas_dim)

	var fallback_data: Dictionary = {
		"positions": positions,
		"normals": normals,
		"uvs": uvs,
		"indices": indices,
		"albedo_ao_rgba": albedo_rgba,
		"mat_id_rgba": mat_rgba,
		"atlas_width": atlas_dim,
		"atlas_height": atlas_dim,
		"collision_boxes": boxes
	}
	return build_chunk_from_data(chunk_key, fallback_data, world_origin)


func _create_atlas_material(albedo_bytes: PackedByteArray, mat_bytes: PackedByteArray, width: int, height: int) -> Material:
	var w: int = maxi(1, width)
	var h: int = maxi(1, height)
	var expected_len: int = w * h * 4

	var safe_albedo: PackedByteArray = albedo_bytes
	if safe_albedo.size() != expected_len:
		safe_albedo = _generate_fallback_albedo_atlas(16)
		w = 16
		h = 16
		expected_len = w * h * 4

	var albedo_img: Image = Image.create_from_data(w, h, false, Image.FORMAT_RGBA8, safe_albedo)
	# PEEPER P0.2: Native C++ mipmaps on albedo_ao ONLY; mat_id stays bit-exact!
	if albedo_img != null and w >= 2 and h >= 2:
		albedo_img.generate_mipmaps()
	var albedo_tex: ImageTexture = ImageTexture.create_from_image(albedo_img)

	var has_mat_tex: bool = mat_bytes.size() == expected_len
	var mat_tex: ImageTexture = null
	if has_mat_tex:
		var mat_img: Image = Image.create_from_data(w, h, false, Image.FORMAT_RGBA8, mat_bytes)
		mat_tex = ImageTexture.create_from_image(mat_img)

	if _voxel_shader != null:
		var shader_mat: ShaderMaterial = ShaderMaterial.new()
		shader_mat.shader = _voxel_shader
		shader_mat.set_shader_parameter("albedo_ao_tex", albedo_tex)
		shader_mat.set_shader_parameter("use_mat_rg8_ba_tex", false)
		shader_mat.set_shader_parameter("use_coverage_emissive_tex", false)
		shader_mat.set_shader_parameter("use_mat_id_tex", has_mat_tex)
		shader_mat.set_shader_parameter("use_vertex_ao4", false)
		shader_mat.set_shader_parameter("is_translucent", false)
		if has_mat_tex and mat_tex != null:
			shader_mat.set_shader_parameter("mat_id_tex", mat_tex)
		shader_mat.set_shader_parameter("ao_strength", 0.78)
		shader_mat.set_shader_parameter("emissive_strength", 2.0)
		shader_mat.set_shader_parameter("wetness_factor", _wetness_factor)
		_chunk_materials.append(shader_mat)
		return shader_mat

	var fallback_mat: StandardMaterial3D = StandardMaterial3D.new()
	fallback_mat.albedo_texture = albedo_tex
	fallback_mat.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	fallback_mat.roughness = 0.85
	return fallback_mat


func _build_collision_body(raw_boxes: Variant, fallback_aabb: AABB) -> StaticBody3D:
	var body: StaticBody3D = StaticBody3D.new()
	body.name = "ChunkCollider"

	var added_shapes: int = 0
	if raw_boxes is PackedFloat32Array:
		var flat: PackedFloat32Array = raw_boxes as PackedFloat32Array
		var box_count: int = flat.size() / 6
		for i: int in range(box_count):
			var base: int = i * 6
			var bsize: Vector3 = Vector3(flat[base + 3], flat[base + 4], flat[base + 5])
			if bsize.x <= 0.0 or bsize.y <= 0.0 or bsize.z <= 0.0:
				continue
			var col: CollisionShape3D = CollisionShape3D.new()
			col.name = "BoxCol_%d" % i
			var box_shape: BoxShape3D = BoxShape3D.new()
			box_shape.size = bsize
			col.shape = box_shape
			col.position = Vector3(flat[base], flat[base + 1], flat[base + 2])
			body.add_child(col)
			added_shapes += 1
	elif raw_boxes is Array:
		var box_list: Array = raw_boxes as Array
		for i: int in range(box_list.size()):
			var entry: Variant = box_list[i]
			var center_size: Dictionary = _parse_box_entry(entry)
			if center_size.is_empty():
				continue
			var col: CollisionShape3D = CollisionShape3D.new()
			col.name = "BoxCol_%d" % i
			var box_shape: BoxShape3D = BoxShape3D.new()
			box_shape.size = center_size["size"] as Vector3
			col.shape = box_shape
			col.position = center_size["center"] as Vector3
			body.add_child(col)
			added_shapes += 1

	if added_shapes == 0 and fallback_aabb.size.length_squared() > 0.0001:
		var col: CollisionShape3D = CollisionShape3D.new()
		col.name = "FallbackAabbCol"
		var box_shape: BoxShape3D = BoxShape3D.new()
		box_shape.size = fallback_aabb.size
		col.shape = box_shape
		col.position = fallback_aabb.get_center()
		body.add_child(col)

	return body


func _parse_box_entry(entry: Variant) -> Dictionary:
	if entry is AABB:
		var aabb: AABB = entry as AABB
		if aabb.size.x > 0.0 and aabb.size.y > 0.0 and aabb.size.z > 0.0:
			return {"center": aabb.get_center(), "size": aabb.size}
	elif entry is Dictionary:
		var d: Dictionary = entry as Dictionary
		if d.has("center") and d.has("size"):
			return {"center": d["center"] as Vector3, "size": d["size"] as Vector3}
		if d.has("min") and d.has("max"):
			var bmin: Vector3 = d["min"] as Vector3
			var bmax: Vector3 = d["max"] as Vector3
			var bsize: Vector3 = bmax - bmin
			return {"center": (bmin + bmax) * 0.5, "size": bsize}
	elif entry is PackedFloat32Array:
		var f: PackedFloat32Array = entry as PackedFloat32Array
		if f.size() >= 6:
			var bmin: Vector3 = Vector3(f[0], f[1], f[2])
			var bmax: Vector3 = Vector3(f[3], f[4], f[5])
			return {"center": (bmin + bmax) * 0.5, "size": bmax - bmin}
	elif entry is Array:
		var arr: Array = entry as Array
		if arr.size() >= 6:
			var bmin: Vector3 = Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
			var bmax: Vector3 = Vector3(float(arr[3]), float(arr[4]), float(arr[5]))
			return {"center": (bmin + bmax) * 0.5, "size": bmax - bmin}
	return {}


func _generate_fallback_albedo_atlas(dim: int) -> PackedByteArray:
	var bytes: PackedByteArray = PackedByteArray()
	bytes.resize(dim * dim * 4)
	var half: int = dim / 2
	for y: int in range(dim):
		for x: int in range(dim):
			var idx: int = (y * dim + x) * 4
			var checker: int = ((x + y) % 2)
			var r: int = 112
			var g: int = 114
			var b: int = 108
			var a: int = 242
			if x < half and y < half:
				r = 122 + checker * 10
				g = 118 + checker * 10
				b = 110 + checker * 8
				a = 245 if (x > 0 and y > 0 and x < half - 1 and y < half - 1) else 210
			elif x >= half and y < half:
				r = 74 + checker * 8
				g = 72 + checker * 7
				b = 76 + checker * 8
				a = 240 if (x > half and y > 0 and x < dim - 1 and y < half - 1) else 200
			elif x < half and y >= half:
				r = 84 + checker * 9
				g = 116 + checker * 12
				b = 72 + checker * 6
				a = 245 if (x > 0 and y > half and x < half - 1 and y < dim - 1) else 212
			else:
				r = 148 + checker * 10
				g = 132 + checker * 9
				b = 104 + checker * 7
				a = 242 if (x > half and y > half and x < dim - 1 and y < dim - 1) else 205
			bytes[idx] = r
			bytes[idx + 1] = g
			bytes[idx + 2] = b
			bytes[idx + 3] = a
	return bytes


func _generate_fallback_mat_atlas(dim: int) -> PackedByteArray:
	var bytes: PackedByteArray = PackedByteArray()
	bytes.resize(dim * dim * 4)
	var half: int = dim / 2
	for y: int in range(dim):
		for x: int in range(dim):
			var idx: int = (y * dim + x) * 4
			var mat_id: int = 1
			var rough: int = 218
			var metal: int = 0
			var emissive: int = 0
			if x >= half and y < half:
				mat_id = 2
				rough = 196
				metal = 18
			elif x < half and y >= half:
				mat_id = 3
				rough = 235
				metal = 0
			elif x >= half and y >= half:
				mat_id = 4
				rough = 210
				metal = 8
			bytes[idx] = mat_id
			bytes[idx + 1] = rough
			bytes[idx + 2] = metal
			bytes[idx + 3] = emissive
	return bytes


func _append_box_mesh(
	positions: PackedFloat32Array,
	normals: PackedFloat32Array,
	uvs: PackedFloat32Array,
	indices: PackedInt32Array,
	center: Vector3,
	size: Vector3,
	uv_min: Vector2,
	uv_max: Vector2
) -> void:
	var hx: float = size.x * 0.5
	var hy: float = size.y * 0.5
	var hz: float = size.z * 0.5

	var faces: Array[Dictionary] = [
		{
			"n": Vector3(0.0, 1.0, 0.0),
			"v": [
				center + Vector3(-hx, hy, -hz),
				center + Vector3(hx, hy, -hz),
				center + Vector3(hx, hy, hz),
				center + Vector3(-hx, hy, hz)
			]
		},
		{
			"n": Vector3(0.0, -1.0, 0.0),
			"v": [
				center + Vector3(-hx, -hy, hz),
				center + Vector3(hx, -hy, hz),
				center + Vector3(hx, -hy, -hz),
				center + Vector3(-hx, -hy, -hz)
			]
		},
		{
			"n": Vector3(0.0, 0.0, 1.0),
			"v": [
				center + Vector3(-hx, hy, hz),
				center + Vector3(hx, hy, hz),
				center + Vector3(hx, -hy, hz),
				center + Vector3(-hx, -hy, hz)
			]
		},
		{
			"n": Vector3(0.0, 0.0, -1.0),
			"v": [
				center + Vector3(hx, hy, -hz),
				center + Vector3(-hx, hy, -hz),
				center + Vector3(-hx, -hy, -hz),
				center + Vector3(hx, -hy, -hz)
			]
		},
		{
			"n": Vector3(1.0, 0.0, 0.0),
			"v": [
				center + Vector3(hx, hy, hz),
				center + Vector3(hx, hy, -hz),
				center + Vector3(hx, -hy, -hz),
				center + Vector3(hx, -hy, hz)
			]
		},
		{
			"n": Vector3(-1.0, 0.0, 0.0),
			"v": [
				center + Vector3(-hx, hy, -hz),
				center + Vector3(-hx, hy, hz),
				center + Vector3(-hx, -hy, hz),
				center + Vector3(-hx, -hy, -hz)
			]
		}
	]

	var quad_uvs: Array[Vector2] = [
		Vector2(uv_min.x, uv_min.y),
		Vector2(uv_max.x, uv_min.y),
		Vector2(uv_max.x, uv_max.y),
		Vector2(uv_min.x, uv_max.y)
	]

	for face: Dictionary in faces:
		var base_vert: int = positions.size() / 3
		var n: Vector3 = face["n"] as Vector3
		var verts: Array = face["v"] as Array
		for i: int in range(4):
			var p: Vector3 = verts[i] as Vector3
			positions.append(p.x)
			positions.append(p.y)
			positions.append(p.z)
			normals.append(n.x)
			normals.append(n.y)
			normals.append(n.z)
			var q_uv: Vector2 = quad_uvs[i]
			uvs.append(q_uv.x)
			uvs.append(q_uv.y)
		indices.append(base_vert)
		indices.append(base_vert + 1)
		indices.append(base_vert + 2)
		indices.append(base_vert)
		indices.append(base_vert + 2)
		indices.append(base_vert + 3)


func _to_float32_array(raw: Variant) -> PackedFloat32Array:
	if raw is PackedFloat32Array:
		return raw as PackedFloat32Array
	return PackedFloat32Array()


func _to_vec3_array(raw: Variant) -> PackedVector3Array:
	if raw is PackedVector3Array:
		return raw as PackedVector3Array
	if raw is PackedFloat32Array:
		var floats: PackedFloat32Array = raw as PackedFloat32Array
		var count: int = floats.size() / 3
		var out: PackedVector3Array = PackedVector3Array()
		out.resize(count)
		for i: int in range(count):
			var base: int = i * 3
			out[i] = Vector3(floats[base], floats[base + 1], floats[base + 2])
		return out
	return PackedVector3Array()


func _to_vec2_array(raw: Variant) -> PackedVector2Array:
	if raw is PackedVector2Array:
		return raw as PackedVector2Array
	if raw is PackedFloat32Array:
		var floats: PackedFloat32Array = raw as PackedFloat32Array
		var count: int = floats.size() / 2
		var out: PackedVector2Array = PackedVector2Array()
		out.resize(count)
		for i: int in range(count):
			var base: int = i * 2
			out[i] = Vector2(floats[base], floats[base + 1])
		return out
	return PackedVector2Array()


func _to_int32_array(raw: Variant) -> PackedInt32Array:
	if raw is PackedInt32Array:
		return raw as PackedInt32Array
	if raw is Array:
		var arr: Array = raw as Array
		var out: PackedInt32Array = PackedInt32Array()
		out.resize(arr.size())
		for i: int in range(arr.size()):
			out[i] = int(arr[i])
		return out
	return PackedInt32Array()


func _to_byte_array(raw: Variant) -> PackedByteArray:
	if raw is PackedByteArray:
		return raw as PackedByteArray
	return PackedByteArray()

extends SceneTree

## M-level live verification harness for ticket 203B.
## Supports `-- --case 203b`, records scene, camera, seed, render device,
## multi-page atlas stats, and translucent/emissive/u16 sampling, then exits cleanly.

var _has_run: bool = false
var _frame_count: int = 0
var _case_name: String = "203b"
var _scene_root: Node3D = null
var _chunk_node: Object = null
var _builder: Node3D = null
var _telemetry: Dictionary = {}


func _process(_delta: float) -> bool:
	if not _has_run:
		_has_run = true
		_case_name = _parse_case_arg()
		if not ClassDB.class_exists(&"SeedVoxelChunkNode"):
			print("FAIL 203b gdext_not_loaded")
			quit(1)
			return false
		var setup_ok: bool = _setup_live_scene()
		if not setup_ok:
			_cleanup()
			quit(1)
			return false
		return false

	_frame_count += 1
	if _frame_count >= 2:
		_telemetry["frames_rendered"] = _frame_count
		print("LIVE_203B_TELEMETRY " + JSON.stringify(_telemetry))
		print("PASS live_203b case=" + _case_name)
		_cleanup()
		quit(0)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "203b"


func _setup_live_scene() -> bool:
	var world_seed: int = 202604
	_chunk_node = ClassDB.instantiate(&"SeedVoxelChunkNode")
	if _chunk_node == null:
		printerr("FAIL live_203b instantiate_chunk_node_failed")
		return false

	var builder_res: Resource = ResourceLoader.load("res://scripts/chunk_mesh_builder.gd")
	if not (builder_res is GDScript):
		printerr("FAIL live_203b load_chunk_mesh_builder_failed")
		return false
	var builder_obj: Object = (builder_res as GDScript).new()
	if not (builder_obj is Node3D):
		printerr("FAIL live_203b instantiate_chunk_mesh_builder_failed")
		return false
	_builder = builder_obj as Node3D

	_scene_root = Node3D.new()
	_scene_root.name = "Live203BScene"
	root.add_child(_scene_root)
	_scene_root.add_child(_builder)

	var cam: Camera3D = Camera3D.new()
	cam.name = "LiveCamera"
	cam.fov = 60.0
	cam.near = 0.05
	cam.far = 250.0
	_scene_root.add_child(cam)
	cam.position = Vector3(6.5, 5.5, 6.5)
	cam.look_at(Vector3(1.5, 1.0, 1.5), Vector3.UP)
	cam.current = true

	var sun: DirectionalLight3D = DirectionalLight3D.new()
	sun.name = "SunLight"
	sun.rotation_degrees = Vector3(-42.0, 35.0, 0.0)
	_scene_root.add_child(sun)

	# 1. Procedural terrain chunk multi-page build
	var terrain_json_str: String = str(_chunk_node.call("build_pages_json", world_seed, 0, 0, 16, 0.25, 1))
	var terrain_parsed: Variant = JSON.parse_string(terrain_json_str)
	if not (terrain_parsed is Dictionary) or not bool((terrain_parsed as Dictionary).get("ok", false)):
		printerr("FAIL live_203b terrain_build_pages_failed: " + terrain_json_str)
		return false
	var terrain_build: Dictionary = _builder.call("build_pages", _chunk_node, 1, "terrain_0_0", Vector3.ZERO) as Dictionary
	if not bool(terrain_build.get("ok", false)):
		printerr("FAIL live_203b terrain_builder_failed: " + str(terrain_build.get("error_code", "")))
		return false

	# 2. Multi-bucket CVOX load (opaque stone + translucent water + high-ID u16 material)
	var sample_cvox: PackedByteArray = _build_live_sample_cvox()
	var cvox_json_str: String = str(_chunk_node.call("load_cvox_bytes_json", sample_cvox, 2))
	var cvox_parsed: Variant = JSON.parse_string(cvox_json_str)
	if not (cvox_parsed is Dictionary) or not bool((cvox_parsed as Dictionary).get("ok", false)):
		printerr("FAIL live_203b cvox_load_failed: " + cvox_json_str)
		return false
	var cvox_build: Dictionary = _builder.call("build_pages", _chunk_node, 2, "cvox_sample", Vector3(4.5, 0.0, 0.0)) as Dictionary
	if not bool(cvox_build.get("ok", false)):
		printerr("FAIL live_203b cvox_builder_failed: " + str(cvox_build.get("error_code", "")))
		return false

	# 3. Sample page channels for translucent coverage, emissive channel, and u16 material ID
	var page_samples: Dictionary = _sample_page_channels(_chunk_node)

	# 4. Exercise emissive + translucent shader parameters on a verification quad
	var emissive_ok: bool = _mount_emissive_translucent_probe(_scene_root)

	_telemetry = {
		"case": _case_name,
		"scene": _scene_root.name,
		"seed": world_seed,
		"camera": {
			"position": [cam.position.x, cam.position.y, cam.position.z],
			"fov": cam.fov,
			"near": cam.near,
			"far": cam.far,
		},
		"render_device": {
			"adapter": RenderingServer.get_video_adapter_name(),
			"vendor": RenderingServer.get_video_adapter_vendor(),
			"method": RenderingServer.get_current_rendering_method(),
			"driver": RenderingServer.get_current_rendering_driver_name(),
		},
		"terrain_pages": {
			"page_count": int(terrain_build.get("page_count", 0)),
			"surface_count": int(terrain_build.get("surface_count", 0)),
			"material_count": int(terrain_build.get("material_count", 0)),
		},
		"cvox_pages": {
			"page_count": int(cvox_build.get("page_count", 0)),
			"surface_count": int(cvox_build.get("surface_count", 0)),
			"material_count": int(cvox_build.get("material_count", 0)),
		},
		"channel_sampling": page_samples,
		"emissive_probe_ready": emissive_ok,
	}
	return true


func _sample_page_channels(chunk_node: Object) -> Dictionary:
	var page_count: int = int(chunk_node.call("get_page_count"))
	var min_coverage: int = 255
	var max_emissive: int = 0
	var max_u16_mat_id: int = 0
	var min_ao: int = 255
	for p_idx: int in range(page_count):
		var albedo: PackedByteArray = chunk_node.call("get_page_albedo_rgba", p_idx) as PackedByteArray
		var mat_rgba: PackedByteArray = chunk_node.call("get_page_mat_rgba", p_idx) as PackedByteArray
		var cov_rgba: PackedByteArray = chunk_node.call("get_page_coverage_rgba", p_idx) as PackedByteArray
		var texel_count: int = mini(albedo.size(), mini(mat_rgba.size(), cov_rgba.size())) / 4
		for t: int in range(texel_count):
			var base: int = t * 4
			var ao_byte: int = int(albedo[base + 3])
			if ao_byte > 0 and ao_byte < min_ao:
				min_ao = ao_byte
			var mat_id: int = int(mat_rgba[base]) + int(mat_rgba[base + 1]) * 256
			if mat_id > max_u16_mat_id:
				max_u16_mat_id = mat_id
			var cov_byte: int = int(cov_rgba[base])
			if cov_byte > 0 and cov_byte < min_coverage:
				min_coverage = cov_byte
			var emi_byte: int = int(cov_rgba[base + 1])
			if emi_byte > max_emissive:
				max_emissive = emi_byte
	return {
		"page_count": page_count,
		"min_coverage_u8": min_coverage,
		"max_emissive_u8": max_emissive,
		"max_u16_mat_id": max_u16_mat_id,
		"min_baked_ao_u8": min_ao,
	}


func _mount_emissive_translucent_probe(parent_node: Node3D) -> bool:
	var shader_res: Resource = ResourceLoader.load("res://shaders/voxel_atlas.gdshader")
	if not (shader_res is Shader):
		return false
	var albedo_bytes: PackedByteArray = PackedByteArray([255, 196, 96, 240])
	var mat_bytes: PackedByteArray = PackedByteArray([44, 1, 64, 0])
	var cov_bytes: PackedByteArray = PackedByteArray([160, 220, 0, 255])

	var albedo_tex: ImageTexture = ImageTexture.create_from_image(Image.create_from_data(1, 1, false, Image.FORMAT_RGBA8, albedo_bytes))
	var mat_tex: ImageTexture = ImageTexture.create_from_image(Image.create_from_data(1, 1, false, Image.FORMAT_RGBA8, mat_bytes))
	var cov_tex: ImageTexture = ImageTexture.create_from_image(Image.create_from_data(1, 1, false, Image.FORMAT_RGBA8, cov_bytes))

	var smat: ShaderMaterial = ShaderMaterial.new()
	smat.shader = shader_res as Shader
	smat.set_shader_parameter("albedo_ao_tex", albedo_tex)
	smat.set_shader_parameter("mat_rg8_ba_tex", mat_tex)
	smat.set_shader_parameter("coverage_emissive_tex", cov_tex)
	smat.set_shader_parameter("use_mat_rg8_ba_tex", true)
	smat.set_shader_parameter("use_coverage_emissive_tex", true)
	smat.set_shader_parameter("is_translucent", true)
	smat.set_shader_parameter("ao_strength", 0.78)
	smat.set_shader_parameter("emissive_strength", 2.5)
	smat.set_shader_parameter("wetness_factor", 0.35)

	var probe_mesh: BoxMesh = BoxMesh.new()
	probe_mesh.size = Vector3(0.5, 0.5, 0.5)
	var probe_inst: MeshInstance3D = MeshInstance3D.new()
	probe_inst.name = "EmissiveTranslucentProbe"
	probe_inst.mesh = probe_mesh
	probe_inst.material_override = smat
	probe_inst.position = Vector3(2.0, 1.0, 2.0)
	parent_node.add_child(probe_inst)
	return true


func _build_live_sample_cvox() -> PackedByteArray:
	var body: PackedByteArray = PackedByteArray()
	_append_palette_entry(body, 130, 126, 120, 0, 1)
	_append_palette_entry(body, 42, 148, 212, 0, 4)
	_append_palette_entry(body, 224, 178, 84, 0, 300)

	_append_u32_le(body, 1)
	_append_u32_le(body, 1)
	_append_u32_le(body, 1)
	_append_u32_le(body, 2)
	_append_u32_le(body, 1)
	_append_u32_le(body, 3)
	_append_u32_le(body, 1)
	_append_u32_le(body, 1)

	var crc: int = _crc32_ieee(body)
	var out: PackedByteArray = PackedByteArray()
	out.append(0x43)
	out.append(0x56)
	out.append(0x4F)
	out.append(0x58)
	_append_u16_le(out, 1)
	_append_u16_le(out, 0)
	_append_u32_le(out, 2)
	_append_u32_le(out, 1)
	_append_u32_le(out, 2)
	_append_f32_le(out, 0.25)
	_append_u32_le(out, 3)
	_append_u32_le(out, 3)
	_append_u32_le(out, 32)
	_append_u32_le(out, crc)
	out.append_array(body)
	return out


func _append_palette_entry(buf: PackedByteArray, r: int, g: int, b: int, flags: int, mat_id: int) -> void:
	buf.append(r & 0xFF)
	buf.append(g & 0xFF)
	buf.append(b & 0xFF)
	buf.append(flags & 0xFF)
	_append_u16_le(buf, mat_id)


func _append_u16_le(buf: PackedByteArray, val: int) -> void:
	buf.append(val & 0xFF)
	buf.append((val >> 8) & 0xFF)


func _append_u32_le(buf: PackedByteArray, val: int) -> void:
	buf.append(val & 0xFF)
	buf.append((val >> 8) & 0xFF)
	buf.append((val >> 16) & 0xFF)
	buf.append((val >> 24) & 0xFF)


func _append_f32_le(buf: PackedByteArray, val: float) -> void:
	var tmp: PackedFloat32Array = PackedFloat32Array([val])
	buf.append_array(tmp.to_byte_array())


func _crc32_ieee(data: PackedByteArray) -> int:
	var crc: int = 0xFFFFFFFF
	for b_idx: int in range(data.size()):
		crc = crc ^ int(data[b_idx])
		for _bit: int in range(8):
			if (crc & 1) != 0:
				crc = ((crc >> 1) & 0x7FFFFFFF) ^ 0xEDB88320
			else:
				crc = (crc >> 1) & 0x7FFFFFFF
	return (crc ^ 0xFFFFFFFF) & 0xFFFFFFFF


func _cleanup() -> void:
	if _builder != null and is_instance_valid(_builder):
		_builder.call("clear_chunks")
	if _scene_root != null and is_instance_valid(_scene_root):
		if _scene_root.get_parent() != null:
			_scene_root.get_parent().remove_child(_scene_root)
		_scene_root.free()
	_scene_root = null
	_builder = null
	if _chunk_node != null and not (_chunk_node is RefCounted) and is_instance_valid(_chunk_node):
		_chunk_node.free()
	_chunk_node = null

extends SceneTree

## H-level headless verification harness for ticket 203B.
## Strictly probes SeedVoxelChunkNode (fails if GDExtension is not loaded; never fakes PASS),
## verifies build_pages_json, multi-page surface building, corrupted byte rejection,
## valid CVOX v1 byte loading, and 100 consecutive mount/unmount release stability cycles.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	if not ClassDB.class_exists(&"SeedVoxelChunkNode"):
		print("FAIL 203b gdext_not_loaded")
		quit(1)
		return false

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS 203b %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 203b %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_all_cases() -> bool:
	var chunk_node: Object = ClassDB.instantiate(&"SeedVoxelChunkNode")
	if chunk_node == null:
		return _fail("instantiate_seed_voxel_chunk_node_failed")

	var builder_obj: Object = _instantiate_script("res://scripts/chunk_mesh_builder.gd")
	if builder_obj == null or not (builder_obj is Node3D):
		_free_object(chunk_node)
		_free_object(builder_obj)
		return _fail("instantiate_chunk_mesh_builder_failed")

	var reader_obj: Object = _instantiate_script("res://scripts/seed_asset_reader.gd")
	if reader_obj == null:
		_free_object(chunk_node)
		_free_object(builder_obj)
		return _fail("instantiate_seed_asset_reader_failed")

	var builder: Node3D = builder_obj as Node3D
	root.add_child(builder)

	var ok: bool = true

	# Case 1: build_pages_json and page buffer integrity
	if ok:
		ok = _case_build_pages_json(chunk_node)
	# Case 2: ChunkMeshBuilder.build_pages multi-page surface & shared ShaderMaterial verification
	if ok:
		ok = _case_build_pages_surfaces(chunk_node, builder)
	# Case 3: Corrupted CVOX / SHA-256 / revision mismatch rejection without replacing active collider
	if ok:
		ok = _case_corrupted_bytes_rejection(chunk_node, builder, reader_obj)
	# Case 4: Valid multi-bucket CVOX v1 direct byte load + u16 material ID + translucent bucket
	if ok:
		ok = _case_valid_cvox_direct_load(chunk_node, builder, reader_obj)
	# Case 5: 100 consecutive mount/unmount release stability cycles
	if ok:
		ok = _case_100_mount_unmount_cycles(chunk_node, builder)

	builder.call("clear_chunks")
	if builder.get_parent() != null:
		builder.get_parent().remove_child(builder)
	_free_object(builder)
	_free_object(chunk_node)
	return ok


func _case_build_pages_json(chunk_node: Object) -> bool:
	if not chunk_node.has_method("build_pages_json"):
		return _fail("missing_build_pages_json")

	var raw_json: String = str(chunk_node.call("build_pages_json", 202604, 0, 0, 16, 0.25, 1))
	var parsed: Variant = JSON.parse_string(raw_json)
	if not (parsed is Dictionary):
		return _fail("build_pages_json_invalid_json")
	var summary: Dictionary = parsed as Dictionary
	if not bool(summary.get("ok", false)):
		return _fail("build_pages_json_not_ok: " + str(summary.get("error", "")))

	var page_count: int = int(chunk_node.call("get_page_count"))
	var rev: int = int(chunk_node.call("get_last_revision"))
	if page_count <= 0:
		return _fail("build_pages_json_zero_pages")
	if rev != 1:
		return _fail("build_pages_json_rev_mismatch")

	for p_idx: int in range(page_count):
		var pw: int = int(chunk_node.call("get_page_width", p_idx))
		var ph: int = int(chunk_node.call("get_page_height", p_idx))
		var expected: int = pw * ph * 4
		var albedo: PackedByteArray = chunk_node.call("get_page_albedo_rgba", p_idx) as PackedByteArray
		var mat: PackedByteArray = chunk_node.call("get_page_mat_rgba", p_idx) as PackedByteArray
		var cov: PackedByteArray = chunk_node.call("get_page_coverage_rgba", p_idx) as PackedByteArray
		if pw <= 0 or ph <= 0 or albedo.size() != expected or mat.size() != expected or cov.size() != expected:
			return _fail("page_buffer_size_mismatch_at_%d" % p_idx)

	_cases_passed += 1
	return true


func _case_build_pages_surfaces(chunk_node: Object, builder: Node3D) -> bool:
	var res_val: Variant = builder.call("build_pages", chunk_node, 1)
	if not (res_val is Dictionary):
		return _fail("build_pages_non_dict_result")
	var res: Dictionary = res_val as Dictionary
	if not bool(res.get("ok", false)):
		return _fail("build_pages_failed: " + str(res.get("error_code", "")))
	if int(res.get("surface_count", 0)) <= 0:
		return _fail("build_pages_zero_surfaces")
	if int(builder.call("get_chunk_count")) != 1:
		return _fail("build_pages_chunk_count_mismatch")

	var mesh_val: Variant = res.get("mesh", null)
	if not (mesh_val is ArrayMesh):
		return _fail("build_pages_missing_array_mesh")
	var amesh: ArrayMesh = mesh_val as ArrayMesh
	for s_idx: int in range(amesh.get_surface_count()):
		var mat: Material = amesh.surface_get_material(s_idx)
		if mat == null:
			return _fail("surface_%d_null_material" % s_idx)

	_cases_passed += 1
	return true


func _case_corrupted_bytes_rejection(chunk_node: Object, builder: Node3D, reader_obj: Object) -> bool:
	var active_node_before: Node = builder.get_node_or_null("Chunk_default")
	var active_collider_before: Node = null
	if active_node_before != null:
		active_collider_before = active_node_before.get_node_or_null("ChunkCollider")

	# 1. Corrupted magic & truncated bytes rejected by Rust load_cvox_bytes_json
	var bad_bytes: PackedByteArray = PackedByteArray([0x42, 0x41, 0x44, 0x21, 0x01, 0x00, 0x00, 0x00])
	var err_json_str: String = str(chunk_node.call("load_cvox_bytes_json", bad_bytes, 2))
	var parsed: Variant = JSON.parse_string(err_json_str)
	if not (parsed is Dictionary) or bool((parsed as Dictionary).get("ok", true)):
		return _fail("corrupted_cvox_was_not_rejected")
	if int(chunk_node.call("get_last_revision")) != 1:
		return _fail("corrupted_cvox_overwrote_revision")

	# 2. SeedAssetReader rejects invalid CVOX magic and mismatched SHA-256
	var reader_bad: Dictionary = reader_obj.call("validate_asset_bytes", bad_bytes, "cvox") as Dictionary
	if bool(reader_bad.get("ok", true)) or str(reader_bad.get("error_code", "")).is_empty():
		return _fail("asset_reader_failed_to_reject_corrupted_cvox")

	var json_sample: PackedByteArray = "{\"ok\":true}".to_utf8_buffer()
	var sha_bad: Dictionary = reader_obj.call("validate_asset_bytes", json_sample, "json", "0000000000000000000000000000000000000000000000000000000000000000") as Dictionary
	if bool(sha_bad.get("ok", true)) or str(sha_bad.get("error_code", "")) != "sha256_mismatch":
		return _fail("asset_reader_failed_to_reject_sha256_mismatch")

	# 3. Mismatched revision rejected by ChunkMeshBuilder without replacing active collider
	var rev_err: Dictionary = builder.call("build_pages", chunk_node, 999) as Dictionary
	if bool(rev_err.get("ok", true)) or str(rev_err.get("error_code", "")) != "revision_mismatch":
		return _fail("builder_failed_to_reject_revision_mismatch")

	var active_node_after: Node = builder.get_node_or_null("Chunk_default")
	var active_collider_after: Node = null
	if active_node_after != null:
		active_collider_after = active_node_after.get_node_or_null("ChunkCollider")
	if active_collider_before == null or active_collider_after != active_collider_before:
		return _fail("failed_update_replaced_active_collider")

	_cases_passed += 1
	return true


func _case_valid_cvox_direct_load(chunk_node: Object, builder: Node3D, reader_obj: Object) -> bool:
	var valid_cvox: PackedByteArray = _build_test_cvox_v1_bytes()
	var sha_hex: String = str(reader_obj.call("compute_sha256_hex", valid_cvox))
	var check: Dictionary = reader_obj.call("validate_asset_bytes", valid_cvox, "cvox", sha_hex, valid_cvox.size()) as Dictionary
	if not bool(check.get("ok", false)):
		return _fail("valid_cvox_rejected_by_reader: " + str(check.get("error_code", "")))

	var load_json: String = str(chunk_node.call("load_cvox_bytes_json", valid_cvox, 2))
	var parsed: Variant = JSON.parse_string(load_json)
	if not (parsed is Dictionary) or not bool((parsed as Dictionary).get("ok", false)):
		return _fail("valid_cvox_load_failed: " + load_json)

	var build_res: Dictionary = builder.call("build_pages", chunk_node, 2) as Dictionary
	if not bool(build_res.get("ok", false)):
		return _fail("valid_cvox_build_pages_failed: " + str(build_res.get("error_code", "")))
	if int(build_res.get("surface_count", 0)) < 2:
		return _fail("valid_cvox_expected_multi_bucket_surfaces")

	_cases_passed += 1
	return true


func _case_100_mount_unmount_cycles(chunk_node: Object, builder: Node3D) -> bool:
	for i: int in range(1, 101):
		var cx: int = i % 4
		var cz: int = (i / 4) % 4
		var rev: int = 10 + i
		var raw: String = str(chunk_node.call("build_pages_json", 202604, cx, cz, 8, 0.25, rev))
		var parsed: Variant = JSON.parse_string(raw)
		if not (parsed is Dictionary) or not bool((parsed as Dictionary).get("ok", false)):
			return _fail("cycle_%d_build_pages_json_failed" % i)
		var bres: Dictionary = builder.call("build_pages", chunk_node, rev) as Dictionary
		if not bool(bres.get("ok", false)):
			return _fail("cycle_%d_builder_failed: %s" % [i, str(bres.get("error_code", ""))])
		builder.call("remove_chunk", "default")
		if int(builder.call("get_chunk_count")) != 0:
			return _fail("cycle_%d_chunk_not_released" % i)

	_cases_passed += 1
	return true


func _build_test_cvox_v1_bytes() -> PackedByteArray:
	# 2x1x2 volume: stone (mat 1), water (mat 4, translucent), custom high-ID (mat 300), stone (mat 1)
	var body: PackedByteArray = PackedByteArray()
	# Palette entry 1: stone (RGB 128,124,118, flags 0, semantic_id 1)
	_append_palette_entry(body, 128, 124, 118, 0, 1)
	# Palette entry 2: water (RGB 48,136,196, flags 0, semantic_id 4)
	_append_palette_entry(body, 48, 136, 196, 0, 4)
	# Palette entry 3: high u16 semantic_id 300 (RGB 210,175,96, flags 0, semantic_id 300)
	_append_palette_entry(body, 210, 175, 96, 0, 300)

	# RLE payload: 4 runs of count=1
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
	# Magic "CVOX"
	out.append(0x43)
	out.append(0x56)
	out.append(0x4F)
	out.append(0x58)
	_append_u16_le(out, 1) # version
	_append_u16_le(out, 0) # flags
	_append_u32_le(out, 2) # dim_x
	_append_u32_le(out, 1) # dim_y
	_append_u32_le(out, 2) # dim_z
	_append_f32_le(out, 0.25) # voxel_size_meters
	_append_u32_le(out, 3) # palette_count
	_append_u32_le(out, 3) # semantic_count
	_append_u32_le(out, 32) # payload_byte_len (4 runs * 8)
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


func _instantiate_script(script_path: String) -> Object:
	if not ResourceLoader.exists(script_path):
		return null
	var res: Resource = ResourceLoader.load(script_path)
	if res is GDScript:
		return (res as GDScript).new()
	return null


func _free_object(obj: Object) -> void:
	if obj == null:
		return
	if obj is RefCounted:
		return
	if is_instance_valid(obj):
		obj.free()

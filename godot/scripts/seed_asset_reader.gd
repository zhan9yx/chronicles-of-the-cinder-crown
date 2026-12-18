class_name SeedAssetReader
extends RefCounted

## PCK-safe asset bundle reader with SHA-256 integrity verification and
## JSON / GLB / CVOX v1 header & length validation.

const CVOX_HEADER_BYTES: int = 40
const CVOX_PALETTE_ENTRY_BYTES: int = 6
const CVOX_RLE_RUN_BYTES: int = 8
const GLB_HEADER_BYTES: int = 12


func read_pck_bytes(res_path: String) -> PackedByteArray:
	var clean_path: String = res_path.strip_edges()
	if clean_path.is_empty():
		return PackedByteArray()
	if not FileAccess.file_exists(clean_path):
		return PackedByteArray()
	var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(clean_path)
	if FileAccess.get_open_error() != OK:
		return PackedByteArray()
	return raw_bytes


func compute_sha256_hex(raw_bytes: PackedByteArray) -> String:
	var ctx: HashingContext = HashingContext.new()
	var start_err: Error = ctx.start(HashingContext.HASH_SHA256)
	if start_err != OK:
		return ""
	if not raw_bytes.is_empty():
		var update_err: Error = ctx.update(raw_bytes)
		if update_err != OK:
			return ""
	var digest: PackedByteArray = ctx.finish()
	return digest.hex_encode().to_lower()


func load_bundle(index_path: String, part_id: String, lod: int) -> Dictionary:
	var clean_index: String = index_path.strip_edges()
	var clean_part: String = part_id.strip_edges()
	if clean_index.is_empty():
		return _make_error("invalid_index_path", "index_path is empty", clean_part, lod)
	if clean_part.is_empty():
		return _make_error("invalid_part_id", "part_id is empty", clean_part, lod)
	if lod < 0:
		return _make_error("invalid_lod", "lod must be non-negative", clean_part, lod)

	var index_bytes: PackedByteArray = read_pck_bytes(clean_index)
	if index_bytes.is_empty():
		return _make_error("index_missing_or_empty", "Failed to read index bytes: " + clean_index, clean_part, lod)

	var index_text: String = index_bytes.get_string_from_utf8()
	var parsed_index: Variant = JSON.parse_string(index_text)
	if not (parsed_index is Dictionary):
		return _make_error("index_invalid_json", "Index payload is not a valid JSON object", clean_part, lod)

	var index_dict: Dictionary = parsed_index as Dictionary
	var entry: Dictionary = _find_bundle_entry(index_dict, clean_part, lod)
	if entry.is_empty():
		return _make_error("part_lod_not_found", "No bundle entry for part=%s lod=%d" % [clean_part, lod], clean_part, lod)

	var rel_or_abs_path: String = str(entry.get("path", entry.get("res_path", entry.get("file", "")))).strip_edges()
	if rel_or_abs_path.is_empty():
		return _make_error("entry_missing_path", "Manifest entry missing asset path", clean_part, lod)

	var asset_path: String = _resolve_asset_path(clean_index, rel_or_abs_path)
	var raw_bytes: PackedByteArray = read_pck_bytes(asset_path)
	if raw_bytes.is_empty():
		return _make_error("asset_missing_or_empty", "Failed to read asset bytes: " + asset_path, clean_part, lod)

	var expected_sha256: String = str(entry.get("sha256", "")).strip_edges().to_lower()
	var expected_len: int = int(entry.get("byte_length", entry.get("size", -1)))
	var expected_fmt: String = str(entry.get("format", _infer_format_from_path(asset_path))).strip_edges().to_lower()

	var check: Dictionary = validate_asset_bytes(raw_bytes, expected_fmt, expected_sha256, expected_len)
	if not bool(check.get("ok", false)):
		return _make_error(
			str(check.get("error_code", "asset_validation_failed")),
			str(check.get("error", "Asset validation failed")),
			clean_part,
			lod
		)

	return {
		"ok": true,
		"error_code": "",
		"error": "",
		"part_id": clean_part,
		"lod": lod,
		"format": str(check.get("format", expected_fmt)),
		"path": asset_path,
		"sha256": str(check.get("sha256", "")),
		"byte_length": raw_bytes.size(),
		"bytes": raw_bytes,
		"header": check.get("header", {}),
		"meta": entry,
	}


func validate_asset_bytes(
	raw_bytes: PackedByteArray,
	expected_format: String,
	expected_sha256: String = "",
	expected_length: int = -1
) -> Dictionary:
	if raw_bytes.is_empty():
		return {
			"ok": false,
			"error_code": "empty_buffer",
			"error": "Asset buffer is empty",
		}

	if expected_length > 0 and raw_bytes.size() != expected_length:
		return {
			"ok": false,
			"error_code": "length_mismatch",
			"error": "Byte length mismatch: expected %d, got %d" % [expected_length, raw_bytes.size()],
		}

	var actual_sha256: String = compute_sha256_hex(raw_bytes)
	if actual_sha256.is_empty():
		return {
			"ok": false,
			"error_code": "sha256_compute_failed",
			"error": "Failed to compute SHA-256 digest",
		}

	var clean_expected_sha: String = expected_sha256.strip_edges().to_lower()
	if not clean_expected_sha.is_empty() and actual_sha256 != clean_expected_sha:
		return {
			"ok": false,
			"error_code": "sha256_mismatch",
			"error": "SHA-256 mismatch: expected %s, got %s" % [clean_expected_sha, actual_sha256],
		}

	var fmt: String = expected_format.strip_edges().to_lower()
	var header_result: Dictionary = {}
	if fmt == "cvox":
		header_result = _validate_cvox_header(raw_bytes)
	elif fmt == "glb":
		header_result = _validate_glb_header(raw_bytes)
	elif fmt == "json":
		header_result = _validate_json_payload(raw_bytes)
	else:
		return {
			"ok": false,
			"error_code": "unsupported_format",
			"error": "Unsupported asset format: " + fmt,
		}

	if not bool(header_result.get("ok", false)):
		return header_result

	return {
		"ok": true,
		"error_code": "",
		"error": "",
		"format": fmt,
		"sha256": actual_sha256,
		"byte_length": raw_bytes.size(),
		"header": header_result.get("header", {}),
	}


func _validate_cvox_header(raw_bytes: PackedByteArray) -> Dictionary:
	if raw_bytes.size() < CVOX_HEADER_BYTES:
		return {
			"ok": false,
			"error_code": "cvox_truncated_header",
			"error": "CVOX header too short: %d bytes" % raw_bytes.size(),
		}

	if raw_bytes[0] != 0x43 or raw_bytes[1] != 0x56 or raw_bytes[2] != 0x4F or raw_bytes[3] != 0x58:
		return {
			"ok": false,
			"error_code": "cvox_invalid_magic",
			"error": "Invalid CVOX magic bytes",
		}

	var version: int = _read_u16_le(raw_bytes, 4)
	if version != 1:
		return {
			"ok": false,
			"error_code": "cvox_unsupported_version",
			"error": "Unsupported CVOX version: %d" % version,
		}

	var dim_x: int = _read_u32_le(raw_bytes, 8)
	var dim_y: int = _read_u32_le(raw_bytes, 12)
	var dim_z: int = _read_u32_le(raw_bytes, 16)
	if dim_x <= 0 or dim_y <= 0 or dim_z <= 0:
		return {
			"ok": false,
			"error_code": "cvox_invalid_dimensions",
			"error": "Invalid CVOX dimensions: (%d, %d, %d)" % [dim_x, dim_y, dim_z],
		}

	var palette_count: int = _read_u32_le(raw_bytes, 24)
	var semantic_count: int = _read_u32_le(raw_bytes, 28)
	var payload_byte_len: int = _read_u32_le(raw_bytes, 32)
	var crc32_val: int = _read_u32_le(raw_bytes, 36)

	if payload_byte_len % CVOX_RLE_RUN_BYTES != 0:
		return {
			"ok": false,
			"error_code": "cvox_unaligned_payload",
			"error": "CVOX payload_byte_len is not a multiple of 8",
		}

	var expected_total: int = CVOX_HEADER_BYTES + palette_count * CVOX_PALETTE_ENTRY_BYTES + payload_byte_len
	if raw_bytes.size() != expected_total:
		return {
			"ok": false,
			"error_code": "cvox_length_mismatch",
			"error": "CVOX total byte length mismatch: expected %d, got %d" % [expected_total, raw_bytes.size()],
		}

	return {
		"ok": true,
		"header": {
			"version": version,
			"dim_x": dim_x,
			"dim_y": dim_y,
			"dim_z": dim_z,
			"palette_count": palette_count,
			"semantic_count": semantic_count,
			"payload_byte_len": payload_byte_len,
			"crc32": crc32_val,
		},
	}


func _validate_glb_header(raw_bytes: PackedByteArray) -> Dictionary:
	if raw_bytes.size() < GLB_HEADER_BYTES:
		return {
			"ok": false,
			"error_code": "glb_truncated_header",
			"error": "GLB header too short: %d bytes" % raw_bytes.size(),
		}

	if raw_bytes[0] != 0x67 or raw_bytes[1] != 0x6C or raw_bytes[2] != 0x54 or raw_bytes[3] != 0x46:
		return {
			"ok": false,
			"error_code": "glb_invalid_magic",
			"error": "Invalid GLB magic bytes (expected glTF)",
		}

	var version: int = _read_u32_le(raw_bytes, 4)
	if version != 2:
		return {
			"ok": false,
			"error_code": "glb_unsupported_version",
			"error": "Unsupported GLB version: %d" % version,
		}

	var declared_len: int = _read_u32_le(raw_bytes, 8)
	if declared_len != raw_bytes.size():
		return {
			"ok": false,
			"error_code": "glb_length_mismatch",
			"error": "GLB declared length %d does not match buffer size %d" % [declared_len, raw_bytes.size()],
		}

	return {
		"ok": true,
		"header": {
			"version": version,
			"declared_length": declared_len,
		},
	}


func _validate_json_payload(raw_bytes: PackedByteArray) -> Dictionary:
	var text: String = raw_bytes.get_string_from_utf8().strip_edges()
	if text.is_empty():
		return {
			"ok": false,
			"error_code": "json_empty",
			"error": "JSON payload is empty",
		}
	var parsed: Variant = JSON.parse_string(text)
	if not (parsed is Dictionary or parsed is Array):
		return {
			"ok": false,
			"error_code": "json_invalid",
			"error": "JSON payload failed to parse as object or array",
		}
	return {
		"ok": true,
		"header": {
			"root_type": "object" if parsed is Dictionary else "array",
		},
	}


func _find_bundle_entry(index_dict: Dictionary, part_id: String, lod: int) -> Dictionary:
	var list_keys: PackedStringArray = PackedStringArray(["entries", "bundles", "parts"])
	for list_key: String in list_keys:
		if not index_dict.has(list_key):
			continue
		var container: Variant = index_dict[list_key]
		if container is Array:
			var arr: Array = container as Array
			for item: Variant in arr:
				if not (item is Dictionary):
					continue
				var item_dict: Dictionary = item as Dictionary
				var item_part: String = str(item_dict.get("part_id", item_dict.get("id", "")))
				if item_part != part_id:
					continue
				if item_dict.has("lod") and int(item_dict["lod"]) == lod:
					return item_dict
				if item_dict.has("lods"):
					var lod_entry: Dictionary = _match_lod_container(item_dict["lods"], lod)
					if not lod_entry.is_empty():
						return lod_entry
		elif container is Dictionary:
			var map_dict: Dictionary = container as Dictionary
			if map_dict.has(part_id):
				var part_val: Variant = map_dict[part_id]
				if part_val is Dictionary:
					var part_dict: Dictionary = part_val as Dictionary
					if part_dict.has("lods"):
						var lod_entry: Dictionary = _match_lod_container(part_dict["lods"], lod)
						if not lod_entry.is_empty():
							return lod_entry
					if int(part_dict.get("lod", 0)) == lod:
						return part_dict
	return {}


func _match_lod_container(lods_val: Variant, lod: int) -> Dictionary:
	if lods_val is Dictionary:
		var lod_map: Dictionary = lods_val as Dictionary
		var lod_key: String = str(lod)
		if lod_map.has(lod_key) and lod_map[lod_key] is Dictionary:
			return lod_map[lod_key] as Dictionary
	elif lods_val is Array:
		var lod_arr: Array = lods_val as Array
		for item: Variant in lod_arr:
			if item is Dictionary:
				var d: Dictionary = item as Dictionary
				if int(d.get("lod", -1)) == lod:
					return d
	return {}


func _resolve_asset_path(index_path: String, rel_or_abs: String) -> String:
	if rel_or_abs.begins_with("res://") or rel_or_abs.begins_with("user://") or rel_or_abs.begins_with("/"):
		return rel_or_abs
	var base_dir: String = index_path.get_base_dir()
	if base_dir.is_empty():
		return rel_or_abs
	return base_dir.path_join(rel_or_abs)


func _infer_format_from_path(asset_path: String) -> String:
	var ext: String = asset_path.get_extension().to_lower()
	if ext == "cvox" or ext == "glb" or ext == "json":
		return ext
	return ""


func _read_u16_le(bytes: PackedByteArray, offset: int) -> int:
	return int(bytes[offset]) | (int(bytes[offset + 1]) << 8)


func _read_u32_le(bytes: PackedByteArray, offset: int) -> int:
	return (
		int(bytes[offset])
		| (int(bytes[offset + 1]) << 8)
		| (int(bytes[offset + 2]) << 16)
		| (int(bytes[offset + 3]) << 24)
	)


func _make_error(code: String, message: String, part_id: String, lod: int) -> Dictionary:
	return {
		"ok": false,
		"error_code": code,
		"error": message,
		"part_id": part_id,
		"lod": lod,
		"bytes": PackedByteArray(),
	}

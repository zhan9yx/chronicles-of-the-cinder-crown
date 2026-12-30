class_name SeedAssetReader
extends RefCounted

## PCK-safe asset bundle reader with SHA-256 integrity verification and
## JSON / GLB / CVOX v1 header & length validation.

const CVOX_HEADER_BYTES: int = 40
const CVOX_PALETTE_ENTRY_BYTES: int = 6
const CVOX_RLE_RUN_BYTES: int = 8
const GLB_HEADER_BYTES: int = 12

const IMPORT_COMPRESS_LOSSLESS: int = 0
const IMPORT_COMPRESS_LOSSY: int = 1
const IMPORT_COMPRESS_VRAM_COMPRESSED: int = 2
const IMPORT_COMPRESS_VRAM_UNCOMPRESSED: int = 3
const IMPORT_COMPRESS_BASIS_UNIVERSAL: int = 4
const LOSSLESS_DATA_MAP_TOKENS: Array[String] = [
	"_mat_rg8_ba",
	"_ao4",
	"_coverage_emissive",
	"_mat_id",
]
const ATLAS_SHADER_TEXTURE_PARAMS: Array[String] = [
	"albedo_ao_tex",
	"mat_rg8_ba_tex",
	"ao4_tex",
	"coverage_emissive_tex",
	"mat_id_tex",
]

# Process-wide immutable res:// NTFS/APFS syscall caches (main-thread only; NEVER caches user://).
static var _res_file_exists_cache: Dictionary = {}
static var _res_import_status_cache: Dictionary = {}
static var _stat_cache_hits: int = 0
static var _stat_cache_misses: int = 0
static var _import_cache_hits: int = 0
static var _import_cache_misses: int = 0


static func clear_static_cache() -> void:
	_res_file_exists_cache.clear()
	_res_import_status_cache.clear()
	_stat_cache_hits = 0
	_stat_cache_misses = 0
	_import_cache_hits = 0
	_import_cache_misses = 0


static func get_io_cache_stats() -> Dictionary:
	return {
		"file_exists_entries": _res_file_exists_cache.size(),
		"import_status_entries": _res_import_status_cache.size(),
		"stat_cache_hits": _stat_cache_hits,
		"stat_cache_misses": _stat_cache_misses,
		"import_cache_hits": _import_cache_hits,
		"import_cache_misses": _import_cache_misses,
	}


static func cached_file_exists(path: String) -> bool:
	if path.is_empty():
		return false
	if path.begins_with("res://") and OS.get_thread_caller_id() == OS.get_main_thread_id():
		if _res_file_exists_cache.has(path):
			_stat_cache_hits += 1
			return bool(_res_file_exists_cache[path])
		_stat_cache_misses += 1
		var ex: bool = FileAccess.file_exists(path)
		_res_file_exists_cache[path] = ex
		return ex
	return FileAccess.file_exists(path)


func read_pck_bytes(res_path: String) -> PackedByteArray:
	var clean_path: String = res_path.strip_edges()
	if clean_path.is_empty():
		return PackedByteArray()
	if not cached_file_exists(clean_path):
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


# =============================================================================
# WP-PERF-3: Albedo-Only VRAM .import Inspection & Texture/Mesh Byte Estimation
# =============================================================================

static func is_lossless_data_map_path(asset_path: String) -> bool:
	var low: String = asset_path.strip_edges().to_lower()
	if low.is_empty():
		return false
	for tok: String in LOSSLESS_DATA_MAP_TOKENS:
		if low.contains(tok):
			return true
	return false


static func is_albedo_vram_eligible_path(asset_path: String) -> bool:
	var low: String = asset_path.strip_edges().to_lower()
	if low.is_empty() or is_lossless_data_map_path(low):
		return false
	return low.ends_with("_albedo_ao.png")


func inspect_png_import_vram_status(png_path: String) -> Dictionary:
	var clean: String = png_path.strip_edges()
	var blocked: bool = is_lossless_data_map_path(clean)
	var eligible: bool = is_albedo_vram_eligible_path(clean)
	var out: Dictionary = {
		"path": clean,
		"eligible": eligible,
		"data_map_blocked": blocked,
		"has_import": false,
		"compress_mode": -1,
		"high_quality": false,
		"mipmaps_generate": false,
		"vram_texture": false,
		"ctex_path": "",
		"ctex_exists": false,
		"is_vram_compressed": false,
		"use_vram_loader": false,
	}
	if blocked or not eligible:
		return out

	var can_cache_res: bool = clean.begins_with("res://") and OS.get_thread_caller_id() == OS.get_main_thread_id()
	if can_cache_res:
		if _res_import_status_cache.has(clean):
			_import_cache_hits += 1
			return (_res_import_status_cache[clean] as Dictionary).duplicate(false)
		_import_cache_misses += 1

	var import_path: String = clean + ".import"
	var imp_text: String = ""
	if cached_file_exists(import_path):
		imp_text = FileAccess.get_file_as_string(import_path)
	elif not clean.begins_with("res://") and not clean.begins_with("user://"):
		var abs_imp: String = ProjectSettings.globalize_path(import_path)
		if FileAccess.file_exists(abs_imp):
			imp_text = FileAccess.get_file_as_string(abs_imp)

	if not imp_text.is_empty():
		out["has_import"] = true
		var section: String = ""
		var compress_mode: int = -1
		var high_quality: bool = false
		var mipmaps_generate: bool = false
		var vram_texture: bool = false
		var ctex_bptc: String = ""
		var ctex_s3tc: String = ""
		var ctex_etc2: String = ""
		var ctex_plain: String = ""
		var dest_files: Array[String] = []
		var in_dest_files: bool = false
		for raw_line: String in imp_text.split("\n"):
			var line: String = raw_line.strip_edges()
			if line.is_empty() or line.begins_with(";"):
				continue
			if line.begins_with("[") and line.ends_with("]"):
				section = line.substr(1, line.length() - 2).strip_edges().to_lower()
				in_dest_files = false
				continue
			if section == "remap":
				if line.begins_with("path.bptc="):
					ctex_bptc = line.substr(10).strip_edges().trim_prefix("\"").trim_suffix("\"")
				elif line.begins_with("path.s3tc="):
					ctex_s3tc = line.substr(10).strip_edges().trim_prefix("\"").trim_suffix("\"")
				elif line.begins_with("path.etc2="):
					ctex_etc2 = line.substr(10).strip_edges().trim_prefix("\"").trim_suffix("\"")
				elif line.begins_with("path="):
					ctex_plain = line.substr(5).strip_edges().trim_prefix("\"").trim_suffix("\"")
				elif line.contains("\"vram_texture\""):
					var colon_idx: int = line.find(":")
					if colon_idx >= 0:
						var v_str: String = line.substr(colon_idx + 1).strip_edges().trim_suffix(",").to_lower()
						vram_texture = (v_str == "true")
			elif section == "deps":
				var parse_dest_line: String = ""
				if line.begins_with("dest_files="):
					parse_dest_line = line.substr(11).strip_edges()
					in_dest_files = not parse_dest_line.ends_with("]")
				elif in_dest_files:
					parse_dest_line = line
					if parse_dest_line.ends_with("]"):
						in_dest_files = false
				if not parse_dest_line.is_empty():
					var cleaned_list: String = parse_dest_line.trim_prefix("[").trim_suffix("]")
					for tok: String in cleaned_list.split(","):
						var df: String = tok.strip_edges().trim_prefix("\"").trim_suffix("\"")
						if not df.is_empty() and df.to_lower().ends_with(".ctex"):
							dest_files.append(df)
			elif section == "params":
				if line.begins_with("compress/mode="):
					compress_mode = int(line.substr(14).strip_edges())
				elif line.begins_with("compress/high_quality="):
					high_quality = (line.substr(22).strip_edges().to_lower() == "true")
				elif line.begins_with("mipmaps/generate="):
					mipmaps_generate = (line.substr(17).strip_edges().to_lower() == "true")

		# Desktop VRAM format priority: path.bptc (BC7) > path.s3tc > path.etc2 > path > [deps] dest_files.
		var candidates: Array[String] = []
		for cand_remap: String in [ctex_bptc, ctex_s3tc, ctex_etc2, ctex_plain]:
			if not cand_remap.is_empty() and not candidates.has(cand_remap):
				candidates.append(cand_remap)
		for suffix_pref: String in [".bptc.ctex", ".s3tc.ctex", ".etc2.ctex", ".ctex"]:
			for df_cand: String in dest_files:
				if df_cand.to_lower().ends_with(suffix_pref) and not candidates.has(df_cand):
					candidates.append(df_cand)

		var ctex_path: String = candidates[0] if not candidates.is_empty() else ""
		var ctex_exists: bool = false
		for cand: String in candidates:
			var found_cand: bool = cached_file_exists(cand)
			if not found_cand and not cand.begins_with("res://"):
				found_cand = FileAccess.file_exists(ProjectSettings.globalize_path(cand))
			if found_cand:
				ctex_path = cand
				ctex_exists = true
				break
		var is_vram_comp: bool = (compress_mode == IMPORT_COMPRESS_VRAM_COMPRESSED and vram_texture and ctex_exists)
		out["compress_mode"] = compress_mode
		out["high_quality"] = high_quality
		out["mipmaps_generate"] = mipmaps_generate
		out["vram_texture"] = vram_texture
		out["ctex_path"] = ctex_path
		out["ctex_exists"] = ctex_exists
		out["is_vram_compressed"] = is_vram_comp
		out["use_vram_loader"] = is_vram_comp and clean.begins_with("res://")
		if can_cache_res:
			_res_import_status_cache[clean] = out.duplicate(false)
		return out

	# Exported PCK path: .png.import is stripped and remapped to CompressedTexture2D inside .godot/imported.
	if clean.begins_with("res://") and not cached_file_exists(clean) and ResourceLoader.exists(clean, "CompressedTexture2D"):
		out["ctex_exists"] = true
		out["use_vram_loader"] = true
	if can_cache_res:
		_res_import_status_cache[clean] = out.duplicate(false)
	return out


func load_albedo_texture_prefer_vram(png_path: String) -> Dictionary:
	var clean: String = png_path.strip_edges()
	if is_lossless_data_map_path(clean):
		return {
			"ok": false,
			"reason": "lossless_data_map_forbidden",
			"texture": null,
			"source": "blocked",
			"vram_bytes": 0,
			"has_mipmaps": false,
		}
	if not is_albedo_vram_eligible_path(clean):
		return {
			"ok": false,
			"reason": "not_albedo_ao",
			"texture": null,
			"source": "ineligible",
			"vram_bytes": 0,
			"has_mipmaps": false,
		}

	var status: Dictionary = inspect_png_import_vram_status(clean)
	if not bool(status.get("use_vram_loader", false)):
		return {
			"ok": false,
			"reason": "no_vram_ctex",
			"texture": null,
			"source": "fallback_raw_png",
			"vram_bytes": 0,
			"has_mipmaps": false,
			"import_status": status,
		}

	if OS.get_thread_caller_id() != OS.get_main_thread_id():
		return {
			"ok": false,
			"reason": "off_main_thread",
			"texture": null,
			"source": "fallback_raw_png",
			"vram_bytes": 0,
			"has_mipmaps": false,
			"import_status": status,
		}

	var loaded: Resource = ResourceLoader.load(clean, "Texture2D")
	if not (loaded is Texture2D):
		return {
			"ok": false,
			"reason": "resource_load_failed",
			"texture": null,
			"source": "fallback_raw_png",
			"vram_bytes": 0,
			"has_mipmaps": false,
			"import_status": status,
		}

	var tex: Texture2D = loaded as Texture2D
	var w: int = tex.get_width()
	var h: int = tex.get_height()
	if w <= 0 or h <= 0:
		return {
			"ok": false,
			"reason": "empty_texture",
			"texture": null,
			"source": "fallback_raw_png",
			"vram_bytes": 0,
			"has_mipmaps": false,
			"import_status": status,
		}

	var is_comp: bool = bool(status.get("is_vram_compressed", false))
	var has_mips: bool = bool(status.get("mipmaps_generate", true))
	var bpp: float = 1.0 if is_comp else 4.0
	if not bool(status.get("has_import", false)) and tex is CompressedTexture2D:
		var probe_img: Image = tex.get_image()
		if probe_img != null and not probe_img.is_empty():
			is_comp = probe_img.is_compressed()
			has_mips = probe_img.has_mipmaps()
			bpp = format_bytes_per_pixel(probe_img.get_format())
	var mip_mul: float = (4.0 / 3.0) if has_mips else 1.0
	var est_bytes: int = int(ceili(float(w * h) * bpp * mip_mul))
	tex.set_meta("estimated_vram_bytes", est_bytes)
	tex.set_meta("vram_compressed", is_comp)
	tex.set_meta("albedo_has_mipmaps", has_mips)
	if tex.resource_name.is_empty():
		tex.resource_name = clean.get_file().get_basename()
	return {
		"ok": true,
		"reason": "",
		"texture": tex,
		"source": "vram_ctex" if is_comp else "imported_ctex",
		"vram_bytes": est_bytes,
		"has_mipmaps": has_mips,
		"import_status": status,
	}


static func format_bytes_per_pixel(fmt: Image.Format) -> float:
	match fmt:
		Image.FORMAT_L8, Image.FORMAT_R8:
			return 1.0
		Image.FORMAT_LA8, Image.FORMAT_RG8, Image.FORMAT_RGBA4444, Image.FORMAT_RGB565, Image.FORMAT_RH:
			return 2.0
		Image.FORMAT_RGB8:
			return 3.0
		Image.FORMAT_RGBA8, Image.FORMAT_RF, Image.FORMAT_RGH, Image.FORMAT_RGBE9995:
			return 4.0
		Image.FORMAT_RGBH:
			return 6.0
		Image.FORMAT_RGF, Image.FORMAT_RGBAH:
			return 8.0
		Image.FORMAT_RGBF:
			return 12.0
		Image.FORMAT_RGBAF:
			return 16.0
		Image.FORMAT_DXT1, Image.FORMAT_RGTC_R, Image.FORMAT_ETC, Image.FORMAT_ETC2_R11, Image.FORMAT_ETC2_RGB8, Image.FORMAT_ETC2_RGB8A1:
			return 0.5
		Image.FORMAT_DXT3, Image.FORMAT_DXT5, Image.FORMAT_RGTC_RG, Image.FORMAT_BPTC_RGBA, Image.FORMAT_BPTC_RGBF, Image.FORMAT_BPTC_RGBFU, Image.FORMAT_ETC2_RG11, Image.FORMAT_ETC2_RGBA8, Image.FORMAT_ASTC_4x4, Image.FORMAT_ASTC_4x4_HDR:
			return 1.0
		Image.FORMAT_ASTC_8x8, Image.FORMAT_ASTC_8x8_HDR:
			return 0.25
		_:
			return 4.0


static func estimate_image_vram_bytes(img: Image) -> int:
	if img == null or img.is_empty():
		return 0
	var data_sz: int = img.get_data_size()
	if data_sz > 0:
		return data_sz
	var w: int = img.get_width()
	var h: int = img.get_height()
	if w <= 0 or h <= 0:
		return 0
	var bpp: float = format_bytes_per_pixel(img.get_format())
	var mip_mul: float = (4.0 / 3.0) if img.has_mipmaps() else 1.0
	return int(ceili(float(w * h) * bpp * mip_mul))


static func estimate_texture_vram_bytes(tex: Texture2D, allow_gpu_readback: bool = false) -> int:
	if tex == null:
		return 0
	if tex.has_meta("estimated_vram_bytes"):
		return maxi(0, int(tex.get_meta("estimated_vram_bytes")))
	var w: int = tex.get_width()
	var h: int = tex.get_height()
	if w <= 0 or h <= 0:
		return 0
	if w <= 1 and h <= 1:
		return 4
	if allow_gpu_readback and OS.get_thread_caller_id() == OS.get_main_thread_id() and tex is ImageTexture:
		var img: Image = (tex as ImageTexture).get_image()
		if img != null and not img.is_empty():
			var exact: int = estimate_image_vram_bytes(img)
			tex.set_meta("estimated_vram_bytes", exact)
			return exact
	if tex is CompressedTexture2D:
		var is_vram_comp: bool = bool(tex.get_meta("vram_compressed", false))
		var bpp: float = 1.0 if is_vram_comp else 4.0
		var has_mips: bool = bool(tex.get_meta("albedo_has_mipmaps", true))
		return int(ceili(float(w * h) * bpp * ((4.0 / 3.0) if has_mips else 1.0)))
	return w * h * 4


static func estimate_mesh_vram_bytes(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total: int = 0
	var sc: int = mesh.get_surface_count()
	if mesh is ArrayMesh:
		var am: ArrayMesh = mesh as ArrayMesh
		for s_idx: int in range(sc):
			var vcount: int = am.surface_get_array_len(s_idx)
			var icount: int = am.surface_get_array_index_len(s_idx)
			var fmt: int = am.surface_get_format(s_idx)
			var stride: int = 0
			if fmt & Mesh.ARRAY_FORMAT_VERTEX:
				stride += 12
			if fmt & Mesh.ARRAY_FORMAT_NORMAL:
				stride += 4
			if fmt & Mesh.ARRAY_FORMAT_TANGENT:
				stride += 4
			if fmt & Mesh.ARRAY_FORMAT_COLOR:
				stride += 4
			if fmt & Mesh.ARRAY_FORMAT_TEX_UV:
				stride += 8
			if fmt & Mesh.ARRAY_FORMAT_TEX_UV2:
				stride += 8
			if fmt & Mesh.ARRAY_FORMAT_BONES:
				stride += 8
			if fmt & Mesh.ARRAY_FORMAT_WEIGHTS:
				stride += 8
			if stride == 0 and vcount > 0:
				stride = 24
			var idx_bytes: int = icount * (2 if vcount <= 65535 else 4)
			total += vcount * stride + idx_bytes
	else:
		total = maxi(1, sc) * 1024
	return total


static func _accumulate_material_textures(
	mat: Material,
	seen_tex_ids: Dictionary,
	exclude_rids: Dictionary,
	allow_gpu_readback: bool
) -> int:
	if mat == null:
		return 0
	var total: int = 0
	if mat is ShaderMaterial:
		var sm: ShaderMaterial = mat as ShaderMaterial
		for pname: String in ATLAS_SHADER_TEXTURE_PARAMS:
			var tv: Variant = sm.get_shader_parameter(pname)
			if tv is Texture2D:
				total += _accumulate_single_texture(tv as Texture2D, seen_tex_ids, exclude_rids, allow_gpu_readback)
	elif mat is BaseMaterial3D:
		var bm: BaseMaterial3D = mat as BaseMaterial3D
		for t_opt: Texture2D in [
			bm.albedo_texture,
			bm.normal_texture,
			bm.roughness_texture,
			bm.metallic_texture,
			bm.ao_texture,
			bm.emission_texture,
		]:
			if t_opt != null:
				total += _accumulate_single_texture(t_opt, seen_tex_ids, exclude_rids, allow_gpu_readback)
	return total


static func _accumulate_single_texture(
	tex: Texture2D,
	seen_tex_ids: Dictionary,
	exclude_rids: Dictionary,
	allow_gpu_readback: bool
) -> int:
	if tex == null:
		return 0
	var rid_id: int = tex.get_rid().get_id()
	var dedup_key: int = rid_id if rid_id != 0 else tex.get_instance_id()
	if exclude_rids.has(dedup_key) or seen_tex_ids.has(dedup_key):
		return 0
	seen_tex_ids[dedup_key] = true
	return estimate_texture_vram_bytes(tex, allow_gpu_readback)


static func estimate_node_vram_bytes(
	root: Node,
	extra_textures: Array = [],
	exclude_rids: Dictionary = {},
	allow_gpu_readback: bool = true
) -> int:
	var total: int = 0
	var seen_meshes: Dictionary = {}
	var seen_tex_ids: Dictionary = {}
	var seen_mats: Dictionary = {}

	if root != null and is_instance_valid(root):
		var stack: Array[Node] = [root]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur == null or not is_instance_valid(cur):
				continue
			if cur is MeshInstance3D:
				var mi: MeshInstance3D = cur as MeshInstance3D
				if mi.material_override != null:
					var moid: int = mi.material_override.get_instance_id()
					if not seen_mats.has(moid):
						seen_mats[moid] = true
						total += _accumulate_material_textures(mi.material_override, seen_tex_ids, exclude_rids, allow_gpu_readback)
				if mi.mesh != null:
					var mesh_rid_id: int = mi.mesh.get_rid().get_id()
					var mesh_key: int = mesh_rid_id if mesh_rid_id != 0 else mi.mesh.get_instance_id()
					if not seen_meshes.has(mesh_key):
						seen_meshes[mesh_key] = true
						total += estimate_mesh_vram_bytes(mi.mesh)
					var sc: int = mi.mesh.get_surface_count()
					for s_idx: int in range(sc):
						var ov: Material = mi.get_surface_override_material(s_idx)
						var smat: Material = ov if ov != null else mi.mesh.surface_get_material(s_idx)
						if smat != null:
							var smid: int = smat.get_instance_id()
							if not seen_mats.has(smid):
								seen_mats[smid] = true
								total += _accumulate_material_textures(smat, seen_tex_ids, exclude_rids, allow_gpu_readback)
			for ch: Node in cur.get_children():
				stack.append(ch)

	for extra_v: Variant in extra_textures:
		if extra_v is Texture2D:
			total += _accumulate_single_texture(extra_v as Texture2D, seen_tex_ids, exclude_rids, allow_gpu_readback)
	return total

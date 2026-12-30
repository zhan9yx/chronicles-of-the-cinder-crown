class_name SeedInteriorMaterialBinding
extends RefCounted
## WP-INT-1: Dedicated Isolated 24-Layer Interior Micro-Voxel PBR Texture2DArray Loader,
## Strict Contract Verifier, Extensible Material Pack Registry, and RoomCustomizer Slot Resolver.
##
## Strictly isolated from:
##   - V5-02 24-layer outdoor ground/road `SeedSurfaceArrayLoader` (0..23)
##   - V5-13 16-layer exterior facade `V5FacadeMaterialBinding` (0..15)
##
## Features:
##   - Loads `res://assets/interior_kits/interior_kit_array_manifest.json`
##   - Cross-verifies `data/asset_standards/interior_binding.v1.json` (24 layers 0..23,
##     320x320, SHA-256 verification, `isolatedArray: true`, `forbidBaseLayerOverwrite: true`,
##     `forbidFacadeLayerOverwrite: true`)
##   - Builds 3 independent `Texture2DArray` resources with full normalized mip chains
##   - Extensible `register_material_pack(pack_id, entries)` for future Cloud `INT-M` waves
##   - `< 0.1 ms` `RoomCustomizer` uniform hot-swap for `wallpaper`, `flooring`, `wainscot`, `ceiling`

const CONTRACT_ID: String = "seed_interior_binding_v1"
const SCHEMA_VERSION: int = 1
const DEFAULT_MANIFEST_PATH: String = "res://assets/interior_kits/interior_kit_array_manifest.json"
const DEFAULT_BINDING_REL_PATH: String = "../data/asset_standards/interior_binding.v1.json"
const INTERIOR_SHADER_PATH: String = "res://shaders/seed_interior_surface.gdshader"

const LAYER_COUNT: int = 24
const GRID_SIZE: int = 80
const PHYSICAL_SIZE_M: float = 4.0
const DEFAULT_RESOLUTION: int = 320
const ALLOWED_RESOLUTIONS: Array[int] = [160, 320]

const VERDICT_UNINITIALIZED: String = "UNINITIALIZED"
const VERDICT_STRICT_OK: String = "STRICT_OK"
const VERDICT_FAILED_STRICT: String = "FAILED_STRICT"

const ROLE_FLOOR: int = 0
const ROLE_BASEBOARD: int = 1
const ROLE_WAINSCOT: int = 2
const ROLE_UPPER_WALL: int = 3
const ROLE_CROWN: int = 4
const ROLE_CEILING: int = 5
const ROLE_BEAM: int = 6
const ROLE_HEARTH: int = 7
const ROLE_WINDOW_GLASS: int = 8
const ROLE_RUG: int = 9
const ROLE_SCONCE_GLOW: int = 10
const ROLE_EMBER: int = 11

const CRAFT_PROFILES_RES_PATH: String = "res://data/interiors/interior_craft_profiles.v1.json"
const CRAFT_PROFILES_REL_PATH: String = "../data/interiors/interior_craft_profiles.v1.json"
const CANONICAL_CULTURES: Array[String] = [
	"greyharbor",
	"copperanvil",
	"emeraldbough",
	"ironthorn",
	"morningstar",
]

static var _craft_profiles_cache: Dictionary = {}
static var _craft_profiles_loaded: bool = false

const KIT_NAMES: Array[String] = [
	"int_floor_oak_wide_planks",              # 0
	"int_floor_pine_rustic_boards",           # 1
	"int_floor_walnut_herringbone",           # 2
	"int_floor_slate_soot_flagstone",         # 3
	"int_floor_marble_diamond_inlay",         # 4
	"int_floor_terracotta_kitchen_tile",      # 5
	"int_wall_aged_lime_plaster",             # 6
	"int_wall_rough_stone_masonry",           # 7
	"int_wall_smoked_hearth_brick",           # 8
	"int_wall_dressed_ashlar_interior",       # 9
	"int_wall_damask_brocade_wallpaper",      # 10
	"int_wall_cedar_vertical_boarding",       # 11
	"int_wainscot_oak_paneled_dado",          # 12
	"int_wainscot_stone_sockle_base",         # 13
	"int_timber_structural_beam_oak",         # 14
	"int_trim_carved_molding_walnut",         # 15
	"int_ceiling_dark_plank_deck",            # 16
	"int_ceiling_plaster_between_joists",     # 17
	"int_ceiling_ribbed_stone_vault",         # 18
	"int_hearth_firebrick_soot_arch",         # 19
	"int_forge_riveted_cast_iron",            # 20
	"int_bath_glazed_mosaic_tile",            # 21
	"int_textile_woven_rug_tapestry",         # 22
	"int_window_leaded_diamond_glass",        # 23
]

static var _srgb_to_lin_lut: PackedFloat32Array = PackedFloat32Array()
static var _lin_to_srgb_lut: PackedByteArray = PackedByteArray()

var interior_albedo_array: Texture2DArray = null
var interior_normal_array: Texture2DArray = null
var interior_ormh_array: Texture2DArray = null
var manifest_data: Dictionary = {}
var binding_data: Dictionary = {}
var loaded_from_manifest: bool = false
var strict_verified: bool = false
var isolated_array: bool = false
var forbid_base_layer_overwrite: bool = false
var forbid_facade_layer_overwrite: bool = false
var verdict: String = VERDICT_UNINITIALIZED
var manifest_sha256: String = ""
var binding_sha256: String = ""
var verified_layer_hashes: Dictionary = {}
var loaded_mip_files_count: int = 0
var layer_count: int = 0
var resolution: int = DEFAULT_RESOLUTION
var mip_count: int = 0
var last_error: String = ""

var _kit_to_layer: Dictionary = {}
var _alias_to_layer: Dictionary = {}
var _registered_packs: Dictionary = {}
var _shader_cache: Shader = null


func _init() -> void:
	_init_core_aliases()


func _init_core_aliases() -> void:
	_kit_to_layer.clear()
	_alias_to_layer.clear()
	for i: int in range(KIT_NAMES.size()):
		var kid: String = KIT_NAMES[i]
		_kit_to_layer[kid] = i
		_alias_to_layer[kid] = i


static func _ensure_srgb_luts() -> void:
	if _srgb_to_lin_lut.size() == 256 and _lin_to_srgb_lut.size() == 1025:
		return
	_srgb_to_lin_lut.resize(256)
	for i: int in range(256):
		var c: float = float(i) / 255.0
		_srgb_to_lin_lut[i] = (c / 12.92) if c <= 0.04045 else pow((c + 0.055) / 1.055, 2.4)
	_lin_to_srgb_lut.resize(1025)
	for i: int in range(1025):
		var l: float = float(i) / 1024.0
		var s: float = (l * 12.92) if l <= 0.0031308 else (1.055 * pow(l, 1.0 / 2.4) - 0.055)
		_lin_to_srgb_lut[i] = clampi(int(round(s * 255.0)), 0, 255)


static func _clamp_byte(v: float) -> int:
	if v <= 0.0:
		return 0
	if v >= 255.0:
		return 255
	return int(v + 0.5)


static func compute_sha256_hex(bytes: PackedByteArray) -> String:
	var ctx := HashingContext.new()
	if ctx.start(HashingContext.HASH_SHA256) != OK:
		return ""
	ctx.update(bytes)
	return ctx.finish().hex_encode()


static func compute_mip_level_count(width: int, height: int) -> int:
	var count: int = 1
	var w: int = maxi(1, width)
	var h: int = maxi(1, height)
	while w > 1 or h > 1:
		w = maxi(1, w >> 1)
		h = maxi(1, h >> 1)
		count += 1
	return count


static func generate_box_mip_image(
	base_rgba: PackedByteArray,
	width: int,
	height: int,
	is_normal: bool,
	is_srgb: bool,
	preloaded_mips: Dictionary = {}
) -> Image:
	_ensure_srgb_luts()
	var total_bytes: int = 0
	var tw: int = width
	var th: int = height
	while true:
		total_bytes += tw * th * 4
		if tw == 1 and th == 1:
			break
		tw = maxi(1, tw >> 1)
		th = maxi(1, th >> 1)

	var packed := PackedByteArray()
	packed.resize(total_bytes)

	var base_len: int = width * height * 4
	for i: int in range(base_len):
		packed[i] = base_rgba[i]

	var prev_w: int = width
	var prev_h: int = height
	var prev_off: int = 0
	var dst_off: int = base_len
	var level: int = 0

	while prev_w > 1 or prev_h > 1:
		level += 1
		var next_w: int = maxi(1, prev_w >> 1)
		var next_h: int = maxi(1, prev_h >> 1)
		var next_len: int = next_w * next_h * 4

		if preloaded_mips.has(level):
			var pre: PackedByteArray = preloaded_mips[level] as PackedByteArray
			if pre.size() == next_len:
				for bi: int in range(next_len):
					packed[dst_off + bi] = pre[bi]
				prev_off = dst_off
				dst_off += next_len
				prev_w = next_w
				prev_h = next_h
				continue

		var row_stride: int = prev_w * 4
		for y: int in range(next_h):
			var y0: int = y * 2
			var y1: int = prev_h - 1 if (y == next_h - 1) else mini(prev_h - 1, y0 + 1)
			var y_count: int = y1 - y0 + 1
			for x: int in range(next_w):
				var x0: int = x * 2
				var x1: int = prev_w - 1 if (x == next_w - 1) else mini(prev_w - 1, x0 + 1)
				var inv_cnt: float = 1.0 / float(y_count * (x1 - x0 + 1))

				if is_normal:
					var sx: float = 0.0
					var sy: float = 0.0
					var sz: float = 0.0
					for py: int in range(y0, y1 + 1):
						var row_base: int = prev_off + py * row_stride
						for px: int in range(x0, x1 + 1):
							var so: int = row_base + px * 4
							sx += float(packed[so]) * (2.0 / 255.0) - 1.0
							sy += float(packed[so + 1]) * (2.0 / 255.0) - 1.0
							sz += float(packed[so + 2]) * (2.0 / 255.0) - 1.0
					sx *= inv_cnt
					sy *= inv_cnt
					sz *= inv_cnt
					var nlen: float = sqrt(sx * sx + sy * sy + sz * sz)
					if nlen > 0.00001:
						var inv_l: float = 1.0 / nlen
						sx *= inv_l
						sy *= inv_l
						sz *= inv_l
					else:
						sx = 0.0
						sy = 0.0
						sz = 1.0
					packed[dst_off] = _clamp_byte((sx * 0.5 + 0.5) * 255.0)
					packed[dst_off + 1] = _clamp_byte((sy * 0.5 + 0.5) * 255.0)
					packed[dst_off + 2] = _clamp_byte((sz * 0.5 + 0.5) * 255.0)
					packed[dst_off + 3] = 255
				elif is_srgb:
					var sr: float = 0.0
					var sg: float = 0.0
					var sb: float = 0.0
					var sa: float = 0.0
					for py: int in range(y0, y1 + 1):
						var row_base: int = prev_off + py * row_stride
						for px: int in range(x0, x1 + 1):
							var so: int = row_base + px * 4
							sr += _srgb_to_lin_lut[packed[so]]
							sg += _srgb_to_lin_lut[packed[so + 1]]
							sb += _srgb_to_lin_lut[packed[so + 2]]
							sa += float(packed[so + 3])
					packed[dst_off] = _lin_to_srgb_lut[clampi(int(sr * inv_cnt * 1024.0 + 0.5), 0, 1024)]
					packed[dst_off + 1] = _lin_to_srgb_lut[clampi(int(sg * inv_cnt * 1024.0 + 0.5), 0, 1024)]
					packed[dst_off + 2] = _lin_to_srgb_lut[clampi(int(sb * inv_cnt * 1024.0 + 0.5), 0, 1024)]
					packed[dst_off + 3] = _clamp_byte(sa * inv_cnt)
				else:
					var sr_l: float = 0.0
					var sg_l: float = 0.0
					var sb_l: float = 0.0
					var sa_l: float = 0.0
					for py: int in range(y0, y1 + 1):
						var row_base: int = prev_off + py * row_stride
						for px: int in range(x0, x1 + 1):
							var so: int = row_base + px * 4
							sr_l += float(packed[so])
							sg_l += float(packed[so + 1])
							sb_l += float(packed[so + 2])
							sa_l += float(packed[so + 3])
					packed[dst_off] = _clamp_byte(sr_l * inv_cnt)
					packed[dst_off + 1] = _clamp_byte(sg_l * inv_cnt)
					packed[dst_off + 2] = _clamp_byte(sb_l * inv_cnt)
					packed[dst_off + 3] = _clamp_byte(sa_l * inv_cnt)
				dst_off += 4

		prev_off = dst_off - next_len
		prev_w = next_w
		prev_h = next_h

	return Image.create_from_data(width, height, true, Image.FORMAT_RGBA8, packed)


func _reset_failed_strict(err_msg: String) -> bool:
	interior_albedo_array = null
	interior_normal_array = null
	interior_ormh_array = null
	manifest_data = {}
	binding_data = {}
	loaded_from_manifest = false
	strict_verified = false
	isolated_array = false
	forbid_base_layer_overwrite = false
	forbid_facade_layer_overwrite = false
	verdict = VERDICT_FAILED_STRICT
	manifest_sha256 = ""
	binding_sha256 = ""
	verified_layer_hashes = {}
	loaded_mip_files_count = 0
	layer_count = 0
	mip_count = 0
	last_error = err_msg
	return false


func load_strict(
	manifest_path: String = DEFAULT_MANIFEST_PATH,
	binding_abs_override: String = ""
) -> bool:
	return load_from_manifest(manifest_path, true, binding_abs_override)


func _resolve_binding_path(manifest_path: String, binding_abs_override: String) -> String:
	if not binding_abs_override.is_empty():
		return binding_abs_override
	if manifest_path == DEFAULT_MANIFEST_PATH:
		return ProjectSettings.globalize_path("res://").path_join(DEFAULT_BINDING_REL_PATH)
	return ""


func _load_png_rgba_and_hash(file_path: String, expected_w: int, expected_h: int) -> Dictionary:
	var abs_p: String = ProjectSettings.globalize_path(file_path) if (file_path.begins_with("res://") or file_path.begins_with("user://")) else file_path
	if not FileAccess.file_exists(abs_p):
		return {"ok": false, "error": "missing PNG: %s" % file_path}
	var bytes: PackedByteArray = FileAccess.get_file_as_bytes(abs_p)
	if bytes.is_empty():
		return {"ok": false, "error": "empty PNG: %s" % file_path}
	var img := Image.new()
	if img.load_png_from_buffer(bytes) != OK:
		return {"ok": false, "error": "PNG decode failed: %s" % file_path}
	if img.get_width() != expected_w or img.get_height() != expected_h:
		return {"ok": false, "error": "PNG size mismatch %dx%d != %dx%d (%s)" % [img.get_width(), img.get_height(), expected_w, expected_h, file_path]}
	if img.get_format() != Image.FORMAT_RGBA8:
		img.convert(Image.FORMAT_RGBA8)
	return {
		"ok": true,
		"sha256": compute_sha256_hex(bytes),
		"rgba": img.get_data(),
	}


func load_from_manifest(
	manifest_path: String = DEFAULT_MANIFEST_PATH,
	strict_mode: bool = true,
	binding_abs_override: String = ""
) -> bool:
	last_error = ""
	var abs_manifest: String = ProjectSettings.globalize_path(manifest_path) if (manifest_path.begins_with("res://") or manifest_path.begins_with("user://")) else manifest_path
	if not FileAccess.file_exists(abs_manifest):
		return _reset_failed_strict("interior manifest not found: %s" % manifest_path)

	var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(abs_manifest)
	var raw_text: String = raw_bytes.get_string_from_utf8()
	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		return _reset_failed_strict("invalid JSON in interior manifest: %s" % manifest_path)
	var manifest: Dictionary = parsed as Dictionary

	if int(manifest.get("schemaVersion", 0)) != SCHEMA_VERSION:
		return _reset_failed_strict("interior manifest schemaVersion mismatch")
	if str(manifest.get("bindingContractId", "")) != CONTRACT_ID:
		return _reset_failed_strict("interior manifest bindingContractId mismatch")
	if not bool(manifest.get("isolatedArray", false)):
		return _reset_failed_strict("interior manifest violates isolatedArray == true")
	if not bool(manifest.get("forbidBaseLayerOverwrite", false)):
		return _reset_failed_strict("interior manifest violates forbidBaseLayerOverwrite == true")
	if not bool(manifest.get("forbidFacadeLayerOverwrite", false)):
		return _reset_failed_strict("interior manifest violates forbidFacadeLayerOverwrite == true")

	var tex_arrays: Dictionary = manifest.get("textureArrays", {}) as Dictionary
	if tex_arrays.has("surface_albedo") or tex_arrays.has("facade_albedo"):
		return _reset_failed_strict("isolation violation: interior manifest contains outdoor/facade array keys")

	var target_res: int = int(manifest.get("resolution", DEFAULT_RESOLUTION))
	if not ALLOWED_RESOLUTIONS.has(target_res):
		return _reset_failed_strict("invalid interior resolution: %d" % target_res)

	var m_layers: Array = manifest.get("layers", []) as Array
	if m_layers.size() != LAYER_COUNT:
		return _reset_failed_strict("interior manifest must define exactly %d layers" % LAYER_COUNT)

	var binding: Dictionary = {}
	var b_sha: String = ""
	if strict_mode:
		var binding_abs: String = _resolve_binding_path(manifest_path, binding_abs_override)
		if binding_abs.is_empty() or not FileAccess.file_exists(binding_abs):
			return _reset_failed_strict("interior_binding.v1.json not found: %s" % binding_abs)
		var b_bytes: PackedByteArray = FileAccess.get_file_as_bytes(binding_abs)
		b_sha = compute_sha256_hex(b_bytes)
		var parsed_b: Variant = JSON.parse_string(b_bytes.get_string_from_utf8())
		if not (parsed_b is Dictionary):
			return _reset_failed_strict("invalid JSON in interior_binding.v1.json")
		binding = parsed_b as Dictionary
		if str(binding.get("contractId", "")) != CONTRACT_ID or int(binding.get("layerCount", 0)) != LAYER_COUNT:
			return _reset_failed_strict("interior_binding.v1.json header mismatch")
		if not bool(binding.get("isolatedArray", false)) or not bool(binding.get("forbidBaseLayerOverwrite", false)) or not bool(binding.get("forbidFacadeLayerOverwrite", false)):
			return _reset_failed_strict("interior_binding.v1.json isolation flags must be true")

	var base_dir: String = abs_manifest.get_base_dir()
	var alb_imgs: Array[Image] = []
	var nrm_imgs: Array[Image] = []
	var orm_imgs: Array[Image] = []
	var hash_map: Dictionary = {}
	var mips_loaded: int = 0
	var b_layers: Array = binding.get("layers", []) as Array

	_init_core_aliases()

	for idx: int in range(LAYER_COUNT):
		var ml: Dictionary = m_layers[idx] as Dictionary
		var expected_kit: String = KIT_NAMES[idx]
		var actual_kit: String = str(ml.get("kitId", ""))
		if int(ml.get("layerIndex", -1)) != idx or actual_kit != expected_kit:
			return _reset_failed_strict("interior layer %d mismatch: expected '%s', got '%s'" % [idx, expected_kit, actual_kit])

		var bl_hashes: Dictionary = {}
		if strict_mode and idx < b_layers.size():
			var bl: Dictionary = b_layers[idx] as Dictionary
			if str(bl.get("kitId", "")) != expected_kit:
				return _reset_failed_strict("interior_binding.v1 layer %d kitId mismatch" % idx)
			bl_hashes = bl.get("textureHashes", {}) as Dictionary

		var tex_dict: Dictionary = ml.get("textures", {}) as Dictionary
		var mip_files: Dictionary = ml.get("mipFiles", {}) as Dictionary
		var ch_results: Dictionary = {}

		for ch: String in ["albedo", "normal", "ormh"]:
			var ch_meta: Dictionary = tex_dict.get(ch, {}) as Dictionary
			var rel_file: String = str(ch_meta.get("file", ""))
			var load_res: Dictionary = _load_png_rgba_and_hash(base_dir.path_join(rel_file), target_res, target_res)
			if not bool(load_res.get("ok", false)):
				return _reset_failed_strict("layer %d (%s) %s: %s" % [idx, expected_kit, ch, str(load_res.get("error", ""))])
			var actual_sha: String = str(load_res.get("sha256", ""))
			var manifest_sha_ch: String = str(ch_meta.get("sha256", ""))
			if strict_mode:
				if manifest_sha_ch.is_empty() or actual_sha != manifest_sha_ch:
					return _reset_failed_strict("layer %d (%s) %s manifest SHA-256 mismatch" % [idx, expected_kit, ch])
				var bind_sha_ch: String = str(bl_hashes.get(ch, ""))
				if bind_sha_ch.is_empty() or actual_sha != bind_sha_ch:
					return _reset_failed_strict("layer %d (%s) %s binding SHA-256 mismatch" % [idx, expected_kit, ch])

			var pre_mips: Dictionary = {}
			var m_list: Array = mip_files.get(ch, []) as Array
			for m_raw: Variant in m_list:
				if not (m_raw is Dictionary):
					continue
				var md: Dictionary = m_raw as Dictionary
				var lv: int = int(md.get("level", 0))
				var mw: int = int(md.get("width", 0))
				var mh: int = int(md.get("height", 0))
				var mf: String = str(md.get("file", ""))
				if lv > 0 and mw > 0 and mh > 0 and not mf.is_empty():
					var m_res: Dictionary = _load_png_rgba_and_hash(base_dir.path_join(mf), mw, mh)
					if bool(m_res.get("ok", false)):
						pre_mips[lv] = m_res["rgba"]
						mips_loaded += 1

			var img_mip: Image = generate_box_mip_image(
				load_res["rgba"] as PackedByteArray,
				target_res,
				target_res,
				ch == "normal",
				ch == "albedo",
				pre_mips
			)
			ch_results[ch] = {"img": img_mip, "sha": actual_sha}

		alb_imgs.append(ch_results["albedo"]["img"] as Image)
		nrm_imgs.append(ch_results["normal"]["img"] as Image)
		orm_imgs.append(ch_results["ormh"]["img"] as Image)
		hash_map[expected_kit] = {
			"albedo": ch_results["albedo"]["sha"],
			"normal": ch_results["normal"]["sha"],
			"ormh": ch_results["ormh"]["sha"],
		}

		for alias_raw: Variant in (ml.get("roomCustomizerAliases", []) as Array):
			var alias_s: String = str(alias_raw).strip_edges().to_lower()
			if not alias_s.is_empty():
				_alias_to_layer[alias_s] = idx

	var alb_arr := Texture2DArray.new()
	var nrm_arr := Texture2DArray.new()
	var orm_arr := Texture2DArray.new()
	if alb_arr.create_from_images(alb_imgs) != OK or nrm_arr.create_from_images(nrm_imgs) != OK or orm_arr.create_from_images(orm_imgs) != OK:
		return _reset_failed_strict("failed to create Texture2DArray from 24 interior kit images")

	alb_arr.set_meta("interior_array_source", "real_array")
	nrm_arr.set_meta("interior_array_source", "real_array")
	orm_arr.set_meta("interior_array_source", "real_array")

	interior_albedo_array = alb_arr
	interior_normal_array = nrm_arr
	interior_ormh_array = orm_arr
	manifest_data = manifest
	binding_data = binding
	loaded_from_manifest = true
	strict_verified = strict_mode
	isolated_array = true
	forbid_base_layer_overwrite = true
	forbid_facade_layer_overwrite = true
	verdict = VERDICT_STRICT_OK
	manifest_sha256 = compute_sha256_hex(raw_bytes)
	binding_sha256 = b_sha
	verified_layer_hashes = hash_map
	loaded_mip_files_count = mips_loaded
	layer_count = LAYER_COUNT
	resolution = target_res
	mip_count = compute_mip_level_count(target_res, target_res)
	return true


## Extensible runtime registration for Cloud Web Session `INT-M` material packs!
## Each entry in `entries` may map `{ id, aliases[], layerIndex (or fallbackCoreKit), slotKind, tint }`.
func register_material_pack(pack_id: String, entries: Array) -> Dictionary:
	var clean_pack: String = pack_id.strip_edges()
	if clean_pack.is_empty():
		return {"ok": false, "reason": "empty_pack_id"}
	var registered_count: int = 0
	var pack_records: Array[Dictionary] = []
	for raw_e: Variant in entries:
		if not (raw_e is Dictionary):
			continue
		var e: Dictionary = raw_e as Dictionary
		var eid: String = str(e.get("id", "")).strip_edges().to_lower()
		if eid.is_empty():
			continue
		var target_layer: int = int(e.get("layerIndex", -1))
		if target_layer < 0:
			var fallback_kit: String = str(e.get("fallbackCoreKit", ""))
			target_layer = resolve_kit_layer(fallback_kit, 6)
		target_layer = clampi(target_layer, 0, maxi(layer_count - 1, LAYER_COUNT - 1))
		_kit_to_layer[eid] = target_layer
		_alias_to_layer[eid] = target_layer
		for a_raw: Variant in (e.get("aliases", []) as Array):
			var a_str: String = str(a_raw).strip_edges().to_lower()
			if not a_str.is_empty():
				_alias_to_layer[a_str] = target_layer
		pack_records.append({
			"id": eid,
			"layerIndex": target_layer,
			"slotKind": str(e.get("slotKind", "wallpaper")),
		})
		registered_count += 1
	_registered_packs[clean_pack] = pack_records
	return {
		"ok": registered_count > 0,
		"pack_id": clean_pack,
		"registered_count": registered_count,
		"total_packs": _registered_packs.size(),
	}


func resolve_kit_layer(kit_or_asset_id: String, fallback_layer: int = 0) -> int:
	var key: String = kit_or_asset_id.strip_edges().to_lower()
	if key.is_empty():
		return clampi(fallback_layer, 0, maxi(layer_count - 1, LAYER_COUNT - 1))
	if _kit_to_layer.has(key):
		return int(_kit_to_layer[key])
	if _alias_to_layer.has(key):
		return int(_alias_to_layer[key])
	return clampi(fallback_layer, 0, maxi(layer_count - 1, LAYER_COUNT - 1))


## Resolves a RoomCustomizer `asset_id` + `part_kind` to an interior PBR layer index.
func resolve_part_asset_to_layer(asset_id: String, part_kind: String = "") -> int:
	var key: String = asset_id.strip_edges().to_lower()
	if _alias_to_layer.has(key):
		return int(_alias_to_layer[key])
	var default_by_kind: Dictionary = {
		"flooring": 0,
		"wallpaper": 6,
		"wainscot": 12,
		"ceiling": 16,
		"pillar": 14,
		"window": 23,
	}
	return int(default_by_kind.get(part_kind.to_lower(), 6))


func create_interior_material(opts: Dictionary = {}) -> ShaderMaterial:
	if _shader_cache == null:
		_shader_cache = load(INTERIOR_SHADER_PATH) as Shader
	var mat := ShaderMaterial.new()
	mat.shader = _shader_cache
	apply_to_material(mat, opts)
	return mat


func apply_to_material(mat: ShaderMaterial, opts: Dictionary = {}) -> void:
	if mat == null:
		return
	mat.set_meta("use_interior_array", true)
	mat.set_meta("interior_array_source", "real_array" if strict_verified else "fallback")
	mat.set_meta("interior_binding_sha256", binding_sha256)
	mat.set_shader_parameter("use_interior_array", interior_albedo_array != null)
	mat.set_shader_parameter("interior_array_layer_count", maxi(layer_count, LAYER_COUNT))
	mat.set_shader_parameter("interior_tile_m", float(opts.get("tile_m", PHYSICAL_SIZE_M)))
	mat.set_shader_parameter("interior_normal_strength", float(opts.get("normal_strength", 1.18)))
	mat.set_shader_parameter("interior_crevice_ao_strength", float(opts.get("crevice_ao_strength", 0.72)))
	mat.set_shader_parameter("interior_corner_ao_strength", float(opts.get("corner_ao_strength", 0.85)))
	if interior_albedo_array != null:
		mat.set_shader_parameter("interior_albedo_array", interior_albedo_array)
		mat.set_shader_parameter("interior_normal_array", interior_normal_array)
		mat.set_shader_parameter("interior_ormh_array", interior_ormh_array)
	if opts.has("wall_tint") and opts["wall_tint"] is Color:
		mat.set_shader_parameter("wall_tint", opts["wall_tint"])
	if opts.has("hearth_world_pos") and opts["hearth_world_pos"] is Vector3:
		mat.set_shader_parameter("hearth_world_pos", opts["hearth_world_pos"])
	if opts.has("hearth_warmth_radius"):
		mat.set_shader_parameter("hearth_warmth_radius", float(opts["hearth_warmth_radius"]))
	if opts.has("hearth_warmth_strength"):
		mat.set_shader_parameter("hearth_warmth_strength", float(opts["hearth_warmth_strength"]))
	if opts.has("hearth_tint") and opts["hearth_tint"] is Color:
		mat.set_shader_parameter("hearth_tint", opts["hearth_tint"])
	if opts.has("window_sky_glow") and opts["window_sky_glow"] is Color:
		mat.set_shader_parameter("window_sky_glow", opts["window_sky_glow"])
	if opts.has("window_glass_emission"):
		mat.set_shader_parameter("window_glass_emission", float(opts["window_glass_emission"]))
	if opts.has("window_bounce_tint") and opts["window_bounce_tint"] is Color:
		mat.set_shader_parameter("window_bounce_tint", opts["window_bounce_tint"])
	if opts.has("window_bounce_strength"):
		mat.set_shader_parameter("window_bounce_strength", float(opts["window_bounce_strength"]))
	if opts.has("practical_emissive_scale"):
		mat.set_shader_parameter("practical_emissive_scale", float(opts["practical_emissive_scale"]))
	if opts.has("room_eave_height_m"):
		mat.set_shader_parameter("room_eave_height_m", float(opts["room_eave_height_m"]))


## Loads & caches `interior_craft_profiles.v1.json` (mirrored byte-identically under `data/interiors/` & `godot/data/interiors/`).
static func get_craft_profiles() -> Dictionary:
	if _craft_profiles_loaded:
		return _craft_profiles_cache
	_craft_profiles_loaded = true
	var candidates: Array[String] = [
		ProjectSettings.globalize_path(CRAFT_PROFILES_RES_PATH),
		ProjectSettings.globalize_path("res://").path_join(CRAFT_PROFILES_REL_PATH),
	]
	for p: String in candidates:
		if FileAccess.file_exists(p):
			var raw: String = FileAccess.get_file_as_string(p)
			var parsed: Variant = JSON.parse_string(raw)
			if parsed is Dictionary:
				_craft_profiles_cache = parsed as Dictionary
				return _craft_profiles_cache
	_craft_profiles_cache = {}
	return _craft_profiles_cache


static func list_culture_ids() -> Array[String]:
	return CANONICAL_CULTURES.duplicate()


static func resolve_culture_id(raw_culture: String) -> String:
	var key: String = raw_culture.strip_edges().to_lower()
	if key.is_empty():
		return "morningstar"
	var cfg: Dictionary = get_craft_profiles()
	var cultures: Dictionary = cfg.get("cultures", {}) as Dictionary
	if cultures.has(key):
		return key
	for ck_v: Variant in cultures.keys():
		var ck: String = str(ck_v)
		var cdict: Dictionary = cultures[ck_v] as Dictionary
		for a_v: Variant in (cdict.get("aliases", []) as Array):
			var alias_s: String = str(a_v).strip_edges().to_lower()
			if not alias_s.is_empty() and (key == alias_s or key.contains(alias_s)):
				return ck
	for c_id: String in CANONICAL_CULTURES:
		if key.contains(c_id):
			return c_id
	return "morningstar"


static func get_culture_profile(raw_culture: String) -> Dictionary:
	var cid: String = resolve_culture_id(raw_culture)
	var cfg: Dictionary = get_craft_profiles()
	var cultures: Dictionary = cfg.get("cultures", {}) as Dictionary
	if cultures.has(cid):
		return (cultures[cid] as Dictionary).duplicate(true)
	return {"id": cid, "wallTint": [1.0, 1.0, 1.0], "lighting": {}}


static func get_archetype_craft_profile(archetype_id: String) -> Dictionary:
	var cfg: Dictionary = get_craft_profiles()
	var amap: Dictionary = cfg.get("archetypeCraft", {}) as Dictionary
	var clean_id: String = archetype_id.strip_edges().to_lower()
	if amap.has(clean_id):
		return (amap[clean_id] as Dictionary).duplicate(true)
	return {}


## Harmonizes an archetype's base material kits & wallTint with the active cultural style
## across all 5 cultures without breaking specialized archetype floors/hearths.
static func resolve_cultural_materials(
	archetype_id: String,
	raw_culture: String,
	base_materials: Dictionary
) -> Dictionary:
	var out: Dictionary = base_materials.duplicate(true)
	var clean_cult: String = raw_culture.strip_edges().to_lower()
	if clean_cult.is_empty():
		return out
	var cprof: Dictionary = get_culture_profile(clean_cult)
	var prefs: Dictionary = cprof.get("materialPreferences", {}) as Dictionary
	var acraft: Dictionary = get_archetype_craft_profile(archetype_id)
	var preserve_floor: bool = bool(acraft.get("preserveArchetypeFloor", false))
	var preserve_wall: bool = bool(acraft.get("preserveArchetypeWall", false))

	var base_floor: String = str(out.get("floor", ""))
	if not preserve_floor and not prefs.is_empty():
		if base_floor in ["int_floor_oak_wide_planks", "int_floor_pine_rustic_boards", "int_floor_walnut_herringbone"]:
			var cult_floor: String = str(prefs.get("woodFloorKit", base_floor))
			if not cult_floor.is_empty():
				out["floor"] = cult_floor

	var base_wall: String = str(out.get("wall", ""))
	if not preserve_wall and not prefs.is_empty():
		if base_wall == "int_wall_aged_lime_plaster" and prefs.has("plasterWallKit"):
			out["wall"] = str(prefs["plasterWallKit"])
		elif base_wall == "int_wall_cedar_vertical_boarding" and prefs.has("boardingWallKit"):
			out["wall"] = str(prefs["boardingWallKit"])
		elif base_wall == "int_wall_rough_stone_masonry" and prefs.has("stoneWallKit"):
			out["wall"] = str(prefs["stoneWallKit"])

	if not preserve_wall and prefs.has("wainscotKit"):
		var base_wain: String = str(out.get("wainscot", ""))
		if base_wain in ["int_wainscot_oak_paneled_dado", "int_wainscot_stone_sockle_base"]:
			out["wainscot"] = str(prefs["wainscotKit"])

	if not preserve_wall and prefs.has("beamKit"):
		var base_beam: String = str(out.get("beam", ""))
		if base_beam in ["int_timber_structural_beam_oak", "int_trim_carved_molding_walnut"]:
			out["beam"] = str(prefs["beamKit"])

	if prefs.has("trimKit"):
		var base_trim: String = str(out.get("trim", ""))
		if base_trim in ["int_trim_carved_molding_walnut", "int_timber_structural_beam_oak", "int_forge_riveted_cast_iron"]:
			if archetype_id != "blacksmith_forge" and archetype_id != "temple_shrine" and archetype_id != "bathhouse_courtyard":
				out["trim"] = str(prefs["trimKit"])

	# Blend archetype wallTint softly toward multiplicative cultural wallTint (weight 0.65)
	var base_wt: Array = out.get("wallTint", [1.0, 1.0, 1.0]) as Array
	var cult_wt: Array = cprof.get("wallTint", [1.0, 1.0, 1.0]) as Array
	var br: float = float(base_wt[0]) if base_wt.size() >= 1 else 1.0
	var bg: float = float(base_wt[1]) if base_wt.size() >= 2 else 1.0
	var bb: float = float(base_wt[2]) if base_wt.size() >= 3 else 1.0
	var cr: float = float(cult_wt[0]) if cult_wt.size() >= 1 else 1.0
	var cg: float = float(cult_wt[1]) if cult_wt.size() >= 2 else 1.0
	var cb: float = float(cult_wt[2]) if cult_wt.size() >= 3 else 1.0
	out["wallTint"] = [
		snappedf(clampf(lerpf(br, br * cr, 0.65), 0.72, 1.12), 0.001),
		snappedf(clampf(lerpf(bg, bg * cg, 0.65), 0.72, 1.12), 0.001),
		snappedf(clampf(lerpf(bb, bb * cb, 0.65), 0.72, 1.12), 0.001),
	]
	out["rugTint"] = cprof.get("rugTint", [1.0, 1.0, 1.0])
	out["cultureId"] = str(cprof.get("id", "morningstar"))
	return out


## Evaluates continuous time-of-day interior lighting multipliers for any hour in [0.0, 24.0).
static func evaluate_time_of_day_lighting(hour_f: float) -> Dictionary:
	var h: float = fposmod(hour_f, 24.0)
	var cfg: Dictionary = get_craft_profiles()
	var keys: Array = cfg.get("timeOfDayCurves", []) as Array
	if keys.is_empty():
		return {
			"hour": h,
			"label": "default_day",
			"window_color": Color(0.84, 0.93, 1.0),
			"window_energy_mul": 1.0,
			"window_glass_emission": 1.5,
			"window_bounce_color": Color(0.82, 0.90, 1.0),
			"window_bounce_strength": 0.14,
			"hearth_energy_mul": 1.0,
			"sconce_energy_mul": 1.0,
			"chandelier_energy_mul": 1.0,
			"hearth_warmth_mul": 1.0,
			"fog_density_mul": 1.0,
			"ambient_scale_mul": 1.0,
		}
	var a: Dictionary = keys[0] as Dictionary
	var b: Dictionary = keys[keys.size() - 1] as Dictionary
	for i: int in range(keys.size() - 1):
		var k0: Dictionary = keys[i] as Dictionary
		var k1: Dictionary = keys[i + 1] as Dictionary
		if h >= float(k0.get("hour", 0.0)) and h <= float(k1.get("hour", 24.0)):
			a = k0
			b = k1
			break
	var h0: float = float(a.get("hour", 0.0))
	var h1: float = float(b.get("hour", 24.0))
	var t: float = clampf((h - h0) / maxf(h1 - h0, 0.001), 0.0, 1.0)
	# Smoothstep for organic dawn/dusk/night transitions
	var ts: float = t * t * (3.0 - 2.0 * t)
	var wc0: Array = a.get("windowColorRgb", [0.84, 0.93, 1.0]) as Array
	var wc1: Array = b.get("windowColorRgb", [0.84, 0.93, 1.0]) as Array
	var wb0: Array = a.get("windowBounceRgb", [0.82, 0.90, 1.0]) as Array
	var wb1: Array = b.get("windowBounceRgb", [0.82, 0.90, 1.0]) as Array
	return {
		"hour": snappedf(h, 0.01),
		"label": str(a.get("label", "day")) if ts < 0.5 else str(b.get("label", "day")),
		"window_color": Color(
			lerpf(float(wc0[0]), float(wc1[0]), ts),
			lerpf(float(wc0[1]), float(wc1[1]), ts),
			lerpf(float(wc0[2]), float(wc1[2]), ts)
		),
		"window_energy_mul": lerpf(float(a.get("windowEnergyMul", 1.0)), float(b.get("windowEnergyMul", 1.0)), ts),
		"window_glass_emission": lerpf(float(a.get("windowGlassEmission", 1.5)), float(b.get("windowGlassEmission", 1.5)), ts),
		"window_bounce_color": Color(
			lerpf(float(wb0[0]), float(wb1[0]), ts),
			lerpf(float(wb0[1]), float(wb1[1]), ts),
			lerpf(float(wb0[2]), float(wb1[2]), ts)
		),
		"window_bounce_strength": lerpf(float(a.get("windowBounceStrength", 0.14)), float(b.get("windowBounceStrength", 0.14)), ts),
		"hearth_energy_mul": lerpf(float(a.get("hearthEnergyMul", 1.0)), float(b.get("hearthEnergyMul", 1.0)), ts),
		"sconce_energy_mul": lerpf(float(a.get("sconceEnergyMul", 1.0)), float(b.get("sconceEnergyMul", 1.0)), ts),
		"chandelier_energy_mul": lerpf(float(a.get("chandelierEnergyMul", 1.0)), float(b.get("chandelierEnergyMul", 1.0)), ts),
		"hearth_warmth_mul": lerpf(float(a.get("hearthWarmthMul", 1.0)), float(b.get("hearthWarmthMul", 1.0)), ts),
		"fog_density_mul": lerpf(float(a.get("fogDensityMul", 1.0)), float(b.get("fogDensityMul", 1.0)), ts),
		"ambient_scale_mul": lerpf(float(a.get("ambientScaleMul", 1.0)), float(b.get("ambientScaleMul", 1.0)), ts),
	}


## Approximate physical warm blackbody RGB tint for practical interior Kelvin temperatures (2200..6500K).
static func kelvin_to_rgb(kelvin: float) -> Color:
	var k: float = clampf(kelvin, 2000.0, 9500.0)
	if k <= 2450.0:
		var t0: float = clampf((k - 2000.0) / 450.0, 0.0, 1.0)
		return Color(1.0, lerpf(0.38, 0.52, t0), lerpf(0.08, 0.18, t0))
	if k <= 3000.0:
		var t1: float = clampf((k - 2450.0) / 550.0, 0.0, 1.0)
		return Color(1.0, lerpf(0.52, 0.78, t1), lerpf(0.18, 0.46, t1))
	if k <= 5500.0:
		var t2: float = clampf((k - 3000.0) / 2500.0, 0.0, 1.0)
		return Color(1.0, lerpf(0.78, 0.96, t2), lerpf(0.46, 0.92, t2))
	var t3: float = clampf((k - 5500.0) / 4000.0, 0.0, 1.0)
	return Color(lerpf(1.0, 0.74, t3), lerpf(0.96, 0.86, t3), 1.0)


## < 0.1 ms RoomCustomizer surface hot-swap (zero mesh rebuild, zero physics rebuild).
func apply_room_customizer_swap(mat: ShaderMaterial, part_kind: String, new_asset_id: String) -> Dictionary:
	if mat == null:
		return {"ok": false, "reason": "null_material"}
	var kind_low: String = part_kind.strip_edges().to_lower()
	var layer_idx: int = resolve_part_asset_to_layer(new_asset_id, kind_low)
	var uniform_name: String = ""
	match kind_low:
		"flooring":
			uniform_name = "override_floor_layer"
		"wallpaper":
			uniform_name = "override_wall_layer"
		"wainscot":
			uniform_name = "override_wainscot_layer"
		"ceiling":
			uniform_name = "override_ceiling_layer"
		_:
			return {"ok": false, "reason": "non_surface_part_kind", "part_kind": kind_low}
	mat.set_shader_parameter(uniform_name, layer_idx)
	return {
		"ok": true,
		"part_kind": kind_low,
		"asset_id": new_asset_id,
		"uniform": uniform_name,
		"layer_index": layer_idx,
	}


func get_status() -> Dictionary:
	return {
		"contract_id": CONTRACT_ID,
		"verdict": verdict,
		"strict_verified": strict_verified,
		"isolated_array": isolated_array,
		"forbid_base_layer_overwrite": forbid_base_layer_overwrite,
		"forbid_facade_layer_overwrite": forbid_facade_layer_overwrite,
		"layer_count": layer_count,
		"resolution": resolution,
		"mip_count": mip_count,
		"loaded_mip_files_count": loaded_mip_files_count,
		"manifest_sha256": manifest_sha256,
		"binding_sha256": binding_sha256,
		"registered_pack_count": _registered_packs.size(),
		"last_error": last_error,
	}

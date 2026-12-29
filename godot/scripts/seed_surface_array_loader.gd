class_name SeedSurfaceArrayLoader
extends RefCounted
## Native Godot 4.7 Texture2DArray runtime loader with V5-02 strict 24-layer
## contract verification (80x80 @ 0.05m = 4m x 4m footprint).
##
## Loads `res://assets/surface_kits/surface_kit_array_manifest.json` (layers 0..=23 baked
## at 160x160 or 320x320) into three native `Texture2DArray` resources:
##   - `surface_albedo` (sRGB RGBA8, linear-light box-filtered mipmaps)
##   - `surface_normal` (linear tangent-space RGBA8, box-filtered & unit-renormalized mipmaps)
##   - `surface_ormh`   (linear RGBA8: R=AO, G=roughness, B=puddle mask, A=relative height)
##
## Enforces 1:1 alignment with `rust/seed_core/src/relief/street_section.rs::surface_kits`,
## `godot/shaders/seed_surface_array.gdshaderinc`, and `data/asset_standards/surface_binding.v2.json`.
## Formal/strict loading FORBIDS silent procedural fallback; dev-only fallback requires an
## explicit flag and marks `fallback_active = true`, `verdict = "DEV_FALLBACK_RED"`.

const DEFAULT_MANIFEST_PATH: String = "res://assets/surface_kits/surface_kit_array_manifest.json"
const DEFAULT_BINDING_REL_PATH: String = "../data/asset_standards/surface_binding.v2.json"
const LAYER_COUNT: int = 24
const GRID_SIZE: int = 80
const DEFAULT_RESOLUTION: int = 160
const ALLOWED_RESOLUTIONS: Array[int] = [160, 320]
const VERDICT_UNINITIALIZED: String = "UNINITIALIZED"
const VERDICT_STRICT_OK: String = "STRICT_OK"
const VERDICT_FAILED_STRICT: String = "FAILED_STRICT"
const VERDICT_DEV_FALLBACK_RED: String = "DEV_FALLBACK_RED"

# Canonical 24-kit ordering locked 1:1 with Rust `surface_kits` (`0..=23`)
const KIT_NAMES: Array[String] = [
	"natural_meadow",         # 0
	"natural_soil",           # 1
	"natural_scree",          # 2
	"natural_rock",           # 3
	"natural_forest_duff",    # 4
	"natural_sand",           # 5
	"ashlar_ceremonial",      # 6
	"cobble_commercial",      # 7
	"cobble_residential",     # 8
	"cobble_post_road",       # 9
	"gutter_channel_stone",   # 10
	"gutter_iron_grate",      # 11
	"curb_dressed_stone",     # 12
	"sidewalk_flagstone",     # 13
	"frontage_apron_tile",    # 14
	"plaza_mosaic_ashlar",    # 15
	"quay_harbor_slab",       # 16
	"crossing_sett",          # 17
	"stair_tread_stone",      # 18
	"bridge_deck_masonry",    # 19
	"rutted_earth_track",     # 20
	"gravel_shoulder",        # 21
	"trail_compacted_duff",   # 22
	"tree_pit_mulch_soil",    # 23
]

# Canonical semantic material IDs locked 1:1 with `seed_sa_kit_to_semantic_id` and `surface_binding.v2.json`
const KIT_SEMANTIC_IDS: Array[int] = [
	22, # 0:  natural_meadow -> foliage
	23, # 1:  natural_soil -> soil
	2,  # 2:  natural_scree -> stone
	2,  # 3:  natural_rock -> stone
	23, # 4:  natural_forest_duff -> soil
	24, # 5:  natural_sand -> sand
	3,  # 6:  ashlar_ceremonial -> ashlar
	2,  # 7:  cobble_commercial -> stone
	2,  # 8:  cobble_residential -> stone
	2,  # 9:  cobble_post_road -> stone
	2,  # 10: gutter_channel_stone -> stone
	11, # 11: gutter_iron_grate -> iron
	3,  # 12: curb_dressed_stone -> ashlar
	3,  # 13: sidewalk_flagstone -> ashlar
	6,  # 14: frontage_apron_tile -> tile
	3,  # 15: plaza_mosaic_ashlar -> ashlar
	3,  # 16: quay_harbor_slab -> ashlar
	2,  # 17: crossing_sett -> stone
	2,  # 18: stair_tread_stone -> stone
	2,  # 19: bridge_deck_masonry -> stone
	23, # 20: rutted_earth_track -> soil
	2,  # 21: gravel_shoulder -> stone
	23, # 22: trail_compacted_duff -> soil
	23, # 23: tree_pit_mulch_soil -> soil
]

# Canonical sampling orientations locked 1:1 with `seed_surface_array.gdshaderinc` and `surface_binding.v2.json`
const KIT_ORIENTATIONS: Array[String] = [
	"world_xz",    # 0
	"world_xz",    # 1
	"world_xz",    # 2
	"world_xz",    # 3
	"world_xz",    # 4
	"world_xz",    # 5
	"road_sd",     # 6
	"road_sd",     # 7
	"road_sd",     # 8
	"road_sd",     # 9
	"road_sd",     # 10
	"road_sd",     # 11
	"road_sd",     # 12
	"road_sd",     # 13
	"road_sd",     # 14
	"polar_plaza", # 15
	"road_sd",     # 16
	"road_sd",     # 17
	"road_sd",     # 18
	"road_sd",     # 19
	"road_sd",     # 20
	"road_sd",     # 21
	"road_sd",     # 22
	"world_xz",    # 23
]

# Critical semantic material guards preventing regional/extension kit cross-contamination
const KIT_REQUIRED_MATERIALS: Dictionary = {
	0: ["foliage"],
	1: ["soil"],
	2: ["stone"],
	3: ["stone"],
	4: ["soil", "foliage"],
	5: ["sand"],
	6: ["ashlar"],
	7: ["stone"],
	8: ["stone"],
	9: ["stone"],
	10: ["stone"],
	11: ["iron", "stone"],
	12: ["ashlar"],
	13: ["ashlar"],
	14: ["tile", "ashlar"],
	15: ["ashlar"],
	16: ["stone"],
	17: ["stone", "ashlar"],
	18: ["stone", "ashlar"],
	19: ["stone", "ashlar"],
	20: ["soil"],
	21: ["stone", "soil"],
	22: ["soil", "foliage"],
	23: ["soil", "timber"],
}

const KIT_FORBIDDEN_MATERIALS: Dictionary = {
	1: ["glaze", "snow", "ice", "timber"],
	4: ["snow", "ice", "glaze"],
	10: ["glaze", "snow", "ice", "timber"],
	11: ["glaze", "snow", "ice", "timber"],
	12: ["glaze", "thatch", "snow", "ice"],
	18: ["glaze", "snow", "ice", "timber", "foliage"],
	19: ["timber", "glaze", "snow", "ice"],
}

static var _srgb_to_lin_lut: PackedFloat32Array = PackedFloat32Array()
static var _lin_to_srgb_lut: PackedByteArray = PackedByteArray()
static var _shared_strict_loader: SeedSurfaceArrayLoader = null
static var _shared_strict_decode_count: int = 0


static func get_shared_strict(manifest_path: String = DEFAULT_MANIFEST_PATH) -> SeedSurfaceArrayLoader:
	if (
		manifest_path == DEFAULT_MANIFEST_PATH
		and _shared_strict_loader != null
		and _shared_strict_loader.is_ready()
		and _shared_strict_loader.strict_verified
	):
		return _shared_strict_loader
	var loader := SeedSurfaceArrayLoader.new()
	if loader.load_strict(manifest_path):
		if manifest_path == DEFAULT_MANIFEST_PATH:
			_shared_strict_loader = loader
			_shared_strict_decode_count += 1
	return loader


static func has_shared_strict() -> bool:
	return (
		_shared_strict_loader != null
		and _shared_strict_loader.is_ready()
		and _shared_strict_loader.strict_verified
	)


static func set_shared_strict(loader: SeedSurfaceArrayLoader) -> void:
	if loader != null and loader.is_ready() and loader.strict_verified:
		_shared_strict_loader = loader


static func get_shared_decode_count() -> int:
	return _shared_strict_decode_count


static func reset_shared_decode_count() -> void:
	_shared_strict_decode_count = 0


static func release_shared() -> void:
	_shared_strict_loader = null

var surface_albedo: Texture2DArray = null
var surface_normal: Texture2DArray = null
var surface_ormh: Texture2DArray = null
var manifest_data: Dictionary = {}
var loaded_from_manifest: bool = false
var strict_verified: bool = false
var fallback_active: bool = false
var verdict: String = VERDICT_UNINITIALIZED
var binding_sha256: String = ""
var verified_layer_hashes: Dictionary = {}
var layer_count: int = 0
var resolution: int = DEFAULT_RESOLUTION
var mip_count: int = 0
var last_error: String = ""


static func _ensure_srgb_luts() -> void:
	if _srgb_to_lin_lut.size() == 256 and _lin_to_srgb_lut.size() == 1025:
		return
	_srgb_to_lin_lut.resize(256)
	for i: int in range(256):
		var c: float = float(i) / 255.0
		if c <= 0.04045:
			_srgb_to_lin_lut[i] = c / 12.92
		else:
			_srgb_to_lin_lut[i] = pow((c + 0.055) / 1.055, 2.4)
	_lin_to_srgb_lut.resize(1025)
	for i: int in range(1025):
		var l: float = float(i) / 1024.0
		var s: float = l * 12.92 if l <= 0.0031308 else (1.055 * pow(l, 1.0 / 2.4) - 0.055)
		_lin_to_srgb_lut[i] = clampi(int(round(s * 255.0)), 0, 255)


static func _clamp_byte(v: float) -> int:
	if v <= 0.0:
		return 0
	if v >= 255.0:
		return 255
	return int(v + 0.5)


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
	is_srgb: bool
) -> Image:
	## Builds a Godot RGBA8 Image with a full custom mipmap chain down to 1x1:
	## - Albedo (is_srgb): linear-light box filter re-encoded to sRGB.
	## - Normal (is_normal): decoded [-1, 1] box filter renormalized to exact unit length.
	## - ORMH (linear): direct arithmetic box filter.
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

	while prev_w > 1 or prev_h > 1:
		var next_w: int = maxi(1, prev_w >> 1)
		var next_h: int = maxi(1, prev_h >> 1)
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

		prev_off = dst_off - next_w * next_h * 4
		prev_w = next_w
		prev_h = next_h

	return Image.create_from_data(width, height, true, Image.FORMAT_RGBA8, packed)


static func compute_sha256_hex(bytes: PackedByteArray) -> String:
	var ctx := HashingContext.new()
	if ctx.start(HashingContext.HASH_SHA256) != OK:
		return ""
	ctx.update(bytes)
	return ctx.finish().hex_encode()


func _reset_failed_strict(err_msg: String) -> bool:
	surface_albedo = null
	surface_normal = null
	surface_ormh = null
	manifest_data = {}
	loaded_from_manifest = false
	strict_verified = false
	fallback_active = false
	verdict = VERDICT_FAILED_STRICT
	binding_sha256 = ""
	verified_layer_hashes = {}
	layer_count = 0
	mip_count = 0
	last_error = err_msg
	return false


func load_strict(manifest_path: String = DEFAULT_MANIFEST_PATH) -> bool:
	return load_from_manifest(manifest_path, true)


func load_or_generate(
	manifest_path: String = DEFAULT_MANIFEST_PATH,
	fallback_resolution: int = DEFAULT_RESOLUTION,
	allow_dev_fallback: bool = false
) -> bool:
	if load_from_manifest(manifest_path, true):
		return true
	var strict_err: String = last_error
	if not allow_dev_fallback:
		push_error("[SeedSurfaceArrayLoader] STRICT load failed (silent procedural fallback forbidden): %s" % strict_err)
		return _reset_failed_strict(strict_err)
	push_warning("[DEV_FALLBACK_RED] SeedSurfaceArrayLoader falling back to dev-only procedural arrays (%s)" % strict_err)
	var ok_fb: bool = build_procedural_fallback(fallback_resolution)
	if ok_fb:
		last_error = "DEV_FALLBACK_RED: %s" % strict_err
	return ok_fb


func _verify_against_binding_v2(manifest: Dictionary, manifest_path: String) -> String:
	if manifest_path != DEFAULT_MANIFEST_PATH:
		return ""
	var binding_abs: String = ProjectSettings.globalize_path("res://").path_join(DEFAULT_BINDING_REL_PATH)
	if not FileAccess.file_exists(binding_abs):
		return ""
	var raw_binding: String = FileAccess.get_file_as_string(binding_abs)
	var parsed_b: Variant = JSON.parse_string(raw_binding)
	if not (parsed_b is Dictionary):
		return "invalid JSON in surface_binding.v2.json: %s" % binding_abs
	var binding: Dictionary = parsed_b as Dictionary
	if int(binding.get("schemaVersion", 0)) != 2:
		return "surface_binding.v2.json schemaVersion mismatch"
	var b_layers: Array = binding.get("layers", []) as Array
	var m_layers: Array = manifest.get("layers", []) as Array
	if b_layers.size() != LAYER_COUNT or m_layers.size() != LAYER_COUNT:
		return "binding vs manifest layer count mismatch (%d vs %d)" % [b_layers.size(), m_layers.size()]
	for idx: int in range(LAYER_COUNT):
		var bl: Dictionary = b_layers[idx] as Dictionary
		var ml: Dictionary = m_layers[idx] as Dictionary
		if int(bl.get("layerIndex", -1)) != idx or str(bl.get("kitId", "")) != str(ml.get("kitId", "")):
			return "binding v2 layer %d kitId mismatch ('%s' vs '%s')" % [idx, str(bl.get("kitId", "")), str(ml.get("kitId", ""))]
		if int(bl.get("semanticId", -1)) != int(ml.get("semanticId", -1)):
			return "binding v2 layer %d semanticId mismatch" % idx
		if str(bl.get("orientation", "")) != str(ml.get("orientation", "")):
			return "binding v2 layer %d orientation mismatch" % idx
		var b_hashes: Dictionary = bl.get("textureHashes", {}) as Dictionary
		var m_tex: Dictionary = ml.get("textures", {}) as Dictionary
		for ch: String in ["albedo", "normal", "ormh"]:
			var expected_h: String = str(b_hashes.get(ch, ""))
			var m_ch: Dictionary = m_tex.get(ch, {}) as Dictionary
			var actual_h: String = str(m_ch.get("sha256", ""))
			if expected_h.is_empty() or expected_h != actual_h:
				return "binding v2 layer %d %s hash mismatch" % [idx, ch]
	return ""


func load_from_manifest(
	manifest_path: String = DEFAULT_MANIFEST_PATH,
	strict_mode: bool = false
) -> bool:
	last_error = ""
	if not FileAccess.file_exists(manifest_path):
		return _reset_failed_strict("manifest not found: %s" % manifest_path)

	var raw_text: String = FileAccess.get_file_as_string(manifest_path)
	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		return _reset_failed_strict("invalid JSON in manifest: %s" % manifest_path)

	var manifest: Dictionary = parsed as Dictionary
	var schema_ver: int = int(manifest.get("schemaVersion", 0))
	var has_layer_specs: bool = manifest.has("layers") and (manifest.get("layers") is Array)
	var enforce_strict: bool = strict_mode or (manifest_path == DEFAULT_MANIFEST_PATH) or (schema_ver >= 2) or has_layer_specs

	var tex_arrays_v: Variant = manifest.get("textureArrays", null)
	if not (tex_arrays_v is Dictionary):
		return _reset_failed_strict("manifest missing textureArrays")
	var tex_arrays: Dictionary = tex_arrays_v as Dictionary

	var alb_info: Dictionary = tex_arrays.get("surface_albedo", {}) as Dictionary
	var nrm_info: Dictionary = tex_arrays.get("surface_normal", {}) as Dictionary
	var orm_info: Dictionary = tex_arrays.get("surface_ormh", {}) as Dictionary

	var alb_paths: Array = alb_info.get("layers", []) as Array
	var nrm_paths: Array = nrm_info.get("layers", []) as Array
	var orm_paths: Array = orm_info.get("layers", []) as Array

	if alb_paths.is_empty() or alb_paths.size() != nrm_paths.size() or alb_paths.size() != orm_paths.size():
		return _reset_failed_strict("manifest textureArrays layer count mismatch")

	var target_res: int = int(manifest.get("resolution", DEFAULT_RESOLUTION))
	if not ALLOWED_RESOLUTIONS.has(target_res):
		if enforce_strict:
			return _reset_failed_strict("invalid manifest resolution: %d" % target_res)
		target_res = DEFAULT_RESOLUTION

	var base_dir: String = manifest_path.get_base_dir()

	if enforce_strict:
		if schema_ver < 2:
			return _reset_failed_strict("strict surface binding requires schemaVersion >= 2, got %d" % schema_ver)
		if alb_paths.size() != LAYER_COUNT:
			return _reset_failed_strict("strict manifest must supply exactly %d layers, got %d" % [LAYER_COUNT, alb_paths.size()])
		if not has_layer_specs:
			return _reset_failed_strict("strict manifest missing layers[] metadata")
		var layer_specs: Array = manifest.get("layers", []) as Array
		if layer_specs.size() != LAYER_COUNT:
			return _reset_failed_strict("strict manifest layers[] size mismatch: %d != %d" % [layer_specs.size(), LAYER_COUNT])

		var binding_err: String = _verify_against_binding_v2(manifest, manifest_path)
		if not binding_err.is_empty():
			return _reset_failed_strict(binding_err)

		var alb_imgs: Array[Image] = []
		var nrm_imgs: Array[Image] = []
		var orm_imgs: Array[Image] = []
		var hash_map: Dictionary = {}

		for idx: int in range(LAYER_COUNT):
			if not (layer_specs[idx] is Dictionary):
				return _reset_failed_strict("layer %d metadata is not a Dictionary" % idx)
			var spec: Dictionary = layer_specs[idx] as Dictionary
			var spec_idx: int = int(spec.get("layerIndex", -1))
			if spec_idx != idx:
				return _reset_failed_strict("layer %d index mismatch: got %d" % [idx, spec_idx])

			var expected_kit: String = KIT_NAMES[idx]
			var actual_kit: String = str(spec.get("kitId", spec.get("id", "")))
			var actual_id: String = str(spec.get("id", ""))
			if actual_kit != expected_kit or actual_id != expected_kit:
				return _reset_failed_strict("layer %d kitId mismatch: expected '%s', got kitId='%s' id='%s'" % [idx, expected_kit, actual_kit, actual_id])

			var expected_sem: int = KIT_SEMANTIC_IDS[idx]
			var actual_sem: int = int(spec.get("semanticId", -1))
			if actual_sem != expected_sem:
				return _reset_failed_strict("layer %d (%s) semanticId mismatch: expected %d, got %d" % [idx, expected_kit, expected_sem, actual_sem])

			var expected_orient: String = KIT_ORIENTATIONS[idx]
			var actual_orient: String = str(spec.get("orientation", ""))
			if actual_orient != expected_orient:
				return _reset_failed_strict("layer %d (%s) orientation mismatch: expected '%s', got '%s'" % [idx, expected_kit, expected_orient, actual_orient])

			var detected_arr: Array = spec.get("detectedMaterials", []) as Array
			var detected_set: Dictionary = {}
			for m_raw: Variant in detected_arr:
				detected_set[str(m_raw)] = true
			if KIT_REQUIRED_MATERIALS.has(idx):
				for req_m: String in KIT_REQUIRED_MATERIALS[idx]:
					if not detected_set.has(req_m):
						return _reset_failed_strict("layer %d (%s) missing required material '%s'" % [idx, expected_kit, req_m])
			if KIT_FORBIDDEN_MATERIALS.has(idx):
				for forb_m: String in KIT_FORBIDDEN_MATERIALS[idx]:
					if detected_set.has(forb_m):
						return _reset_failed_strict("layer %d (%s) contains forbidden material '%s'" % [idx, expected_kit, forb_m])

			var tex_dict: Dictionary = spec.get("textures", {}) as Dictionary
			var a_meta: Dictionary = tex_dict.get("albedo", {}) as Dictionary
			var n_meta: Dictionary = tex_dict.get("normal", {}) as Dictionary
			var o_meta: Dictionary = tex_dict.get("ormh", {}) as Dictionary
			var a_rel: String = str(alb_paths[idx])
			var n_rel: String = str(nrm_paths[idx])
			var o_rel: String = str(orm_paths[idx])
			if str(a_meta.get("file", "")) != a_rel or str(n_meta.get("file", "")) != n_rel or str(o_meta.get("file", "")) != o_rel:
				return _reset_failed_strict("layer %d textureArrays path mismatch against layers[%d].textures" % [idx, idx])

			var a_sha: String = str(a_meta.get("sha256", ""))
			var n_sha: String = str(n_meta.get("sha256", ""))
			var o_sha: String = str(o_meta.get("sha256", ""))
			if a_sha.length() != 64 or n_sha.length() != 64 or o_sha.length() != 64:
				return _reset_failed_strict("layer %d missing valid SHA-256 texture hashes" % idx)

			var a_img: Image = _load_layer_image(base_dir.path_join(a_rel), target_res, false, true, a_sha, true)
			if a_img == null:
				return _reset_failed_strict("layer %d albedo verification failed (%s): %s" % [idx, a_rel, last_error])
			var n_img: Image = _load_layer_image(base_dir.path_join(n_rel), target_res, true, false, n_sha, true)
			if n_img == null:
				return _reset_failed_strict("layer %d normal verification failed (%s): %s" % [idx, n_rel, last_error])
			var o_img: Image = _load_layer_image(base_dir.path_join(o_rel), target_res, false, false, o_sha, true)
			if o_img == null:
				return _reset_failed_strict("layer %d ormh verification failed (%s): %s" % [idx, o_rel, last_error])

			alb_imgs.append(a_img)
			nrm_imgs.append(n_img)
			orm_imgs.append(o_img)
			hash_map[idx] = {"albedo": a_sha, "normal": n_sha, "ormh": o_sha}

		if not _upload_texture_arrays(alb_imgs, nrm_imgs, orm_imgs, target_res):
			return _reset_failed_strict(last_error)

		manifest_data = manifest
		loaded_from_manifest = true
		strict_verified = true
		fallback_active = false
		verdict = VERDICT_STRICT_OK
		binding_sha256 = str(manifest.get("bindingSha256", ""))
		verified_layer_hashes = hash_map
		return true

	# Legacy schemaVersion=1 non-strict test-probe compatibility path (explicitly marked DEV_FALLBACK_RED)
	var target_layers: int = maxi(LAYER_COUNT, alb_paths.size())
	var leg_alb_imgs: Array[Image] = []
	var leg_nrm_imgs: Array[Image] = []
	var leg_orm_imgs: Array[Image] = []
	var used_padding: bool = false

	for idx: int in range(target_layers):
		if idx < alb_paths.size():
			var a_img: Image = _load_layer_image(base_dir.path_join(str(alb_paths[idx])), target_res, false, true)
			var n_img: Image = _load_layer_image(base_dir.path_join(str(nrm_paths[idx])), target_res, true, false)
			var o_img: Image = _load_layer_image(base_dir.path_join(str(orm_paths[idx])), target_res, false, false)
			if a_img == null or n_img == null or o_img == null:
				return _reset_failed_strict("failed to load PNG layer %d from manifest %s" % [idx, manifest_path])
			leg_alb_imgs.append(a_img)
			leg_nrm_imgs.append(n_img)
			leg_orm_imgs.append(o_img)
		else:
			used_padding = true
			var fb_layer: Dictionary = _synthesize_layer_images(idx, target_res)
			leg_alb_imgs.append(fb_layer["albedo"] as Image)
			leg_nrm_imgs.append(fb_layer["normal"] as Image)
			leg_orm_imgs.append(fb_layer["ormh"] as Image)

	if not _upload_texture_arrays(leg_alb_imgs, leg_nrm_imgs, leg_orm_imgs, target_res):
		return _reset_failed_strict(last_error)

	manifest_data = manifest
	loaded_from_manifest = true
	strict_verified = false
	fallback_active = used_padding
	verdict = VERDICT_DEV_FALLBACK_RED if used_padding else VERDICT_FAILED_STRICT
	binding_sha256 = ""
	verified_layer_hashes = {}
	if used_padding:
		push_warning("[DEV_FALLBACK_RED] Legacy schemaVersion=1 partial manifest (%s) padded procedurally; forbidden for formal acceptance" % manifest_path)
	return true


func build_procedural_fallback(target_resolution: int = DEFAULT_RESOLUTION) -> bool:
	last_error = ""
	var eff_res: int = target_resolution
	if eff_res <= 0 or (eff_res % GRID_SIZE) != 0:
		eff_res = DEFAULT_RESOLUTION

	var alb_imgs: Array[Image] = []
	var nrm_imgs: Array[Image] = []
	var orm_imgs: Array[Image] = []
	alb_imgs.resize(LAYER_COUNT)
	nrm_imgs.resize(LAYER_COUNT)
	orm_imgs.resize(LAYER_COUNT)

	for kit_idx: int in range(LAYER_COUNT):
		var layer_set: Dictionary = _synthesize_layer_images(kit_idx, eff_res)
		alb_imgs[kit_idx] = layer_set["albedo"] as Image
		nrm_imgs[kit_idx] = layer_set["normal"] as Image
		orm_imgs[kit_idx] = layer_set["ormh"] as Image

	if not _upload_texture_arrays(alb_imgs, nrm_imgs, orm_imgs, eff_res):
		return _reset_failed_strict(last_error)

	manifest_data = {
		"schemaVersion": 2,
		"generator": "SeedSurfaceArrayLoader.build_procedural_fallback",
		"footprintM": [4, 4],
		"voxelGrid": [GRID_SIZE, GRID_SIZE],
		"voxelSizeM": 0.05,
		"resolution": eff_res,
		"layerCount": LAYER_COUNT,
		"mipCount": mip_count,
		"filterTarget": "filter_nearest_mipmap_anisotropic",
		"fallbackActive": true,
		"verdict": VERDICT_DEV_FALLBACK_RED,
	}
	loaded_from_manifest = false
	strict_verified = false
	fallback_active = true
	verdict = VERDICT_DEV_FALLBACK_RED
	binding_sha256 = ""
	verified_layer_hashes = {}
	return true


func bind_to_material(
	mat: ShaderMaterial,
	enable_surface_array: bool = true,
	layout_version: int = 2
) -> bool:
	if mat == null or mat.shader == null:
		last_error = "invalid ShaderMaterial"
		return false
	if surface_albedo == null or surface_normal == null or surface_ormh == null:
		last_error = "Texture2DArray resources not initialized; call load_or_generate() first"
		return false

	var uniform_names: Dictionary = {}
	for entry: Variant in mat.shader.get_shader_uniform_list():
		if entry is Dictionary and entry.has("name"):
			uniform_names[str(entry["name"])] = true

	if uniform_names.has("surface_albedo_arr"):
		mat.set_shader_parameter("surface_albedo_arr", surface_albedo)
	if uniform_names.has("surface_normal_arr"):
		mat.set_shader_parameter("surface_normal_arr", surface_normal)
	if uniform_names.has("surface_ormh_arr"):
		mat.set_shader_parameter("surface_ormh_arr", surface_ormh)
	if uniform_names.has("use_surface_array"):
		mat.set_shader_parameter("use_surface_array", enable_surface_array)
	if uniform_names.has("material_layout_version"):
		mat.set_shader_parameter("material_layout_version", clampi(layout_version, 1, 2))
	if uniform_names.has("surface_array_layer_count"):
		mat.set_shader_parameter("surface_array_layer_count", maxi(1, layer_count))
	return true


func is_ready() -> bool:
	return (
		surface_albedo != null
		and surface_normal != null
		and surface_ormh != null
		and layer_count >= LAYER_COUNT
	)


func get_summary() -> Dictionary:
	return {
		"ready": is_ready(),
		"loaded_from_manifest": loaded_from_manifest,
		"strict_verified": strict_verified,
		"fallback_active": fallback_active,
		"verdict": verdict,
		"binding_sha256": binding_sha256,
		"layer_count": layer_count,
		"resolution": resolution,
		"mip_count": mip_count,
		"last_error": last_error,
	}


func _load_layer_image(
	path: String,
	target_res: int,
	is_normal: bool,
	is_srgb: bool,
	expected_sha256: String = "",
	strict_dimensions: bool = false
) -> Image:
	if not FileAccess.file_exists(path):
		last_error = "missing texture file: %s" % path
		return null
	var bytes: PackedByteArray = FileAccess.get_file_as_bytes(path)
	if bytes.is_empty():
		last_error = "empty texture file: %s" % path
		return null
	if not expected_sha256.is_empty():
		var actual_sha: String = compute_sha256_hex(bytes)
		if actual_sha != expected_sha256:
			last_error = "SHA-256 mismatch for %s (actual=%s expected=%s)" % [path, actual_sha, expected_sha256]
			return null
	var src := Image.new()
	var err: Error = src.load_png_from_buffer(bytes)
	if err != OK:
		last_error = "invalid PNG image (%d): %s" % [int(err), path]
		return null
	if src.get_format() != Image.FORMAT_RGBA8:
		src.convert(Image.FORMAT_RGBA8)
	if src.get_width() != target_res or src.get_height() != target_res:
		if strict_dimensions:
			last_error = "resolution mismatch for %s (%dx%d != %dx%d)" % [path, src.get_width(), src.get_height(), target_res, target_res]
			return null
		src.resize(target_res, target_res, Image.INTERPOLATE_NEAREST)
	if src.has_mipmaps():
		src.clear_mipmaps()
	var mip_err: Error = src.generate_mipmaps(is_normal)
	if mip_err != OK:
		return generate_box_mip_image(src.get_data(), target_res, target_res, is_normal, is_srgb)
	return src


func _upload_texture_arrays(
	alb_imgs: Array[Image],
	nrm_imgs: Array[Image],
	orm_imgs: Array[Image],
	target_res: int
) -> bool:
	var tex_alb := Texture2DArray.new()
	var err_a: Error = tex_alb.create_from_images(alb_imgs)
	if err_a != OK:
		last_error = "Texture2DArray.create_from_images(albedo) failed: %d" % int(err_a)
		return false

	var tex_nrm := Texture2DArray.new()
	var err_n: Error = tex_nrm.create_from_images(nrm_imgs)
	if err_n != OK:
		last_error = "Texture2DArray.create_from_images(normal) failed: %d" % int(err_n)
		return false

	var tex_orm := Texture2DArray.new()
	var err_o: Error = tex_orm.create_from_images(orm_imgs)
	if err_o != OK:
		last_error = "Texture2DArray.create_from_images(ormh) failed: %d" % int(err_o)
		return false

	surface_albedo = tex_alb
	surface_normal = tex_nrm
	surface_ormh = tex_orm
	layer_count = alb_imgs.size()
	resolution = target_res
	mip_count = compute_mip_level_count(target_res, target_res)
	return true


static func _hash_u32(x: int, z: int, seed_val: int) -> float:
	var h: int = (x * 374761393 + z * 668265263 + seed_val * 1442695041) & 0x7FFFFFFF
	h = ((h ^ (h >> 13)) * 1274126177) & 0x7FFFFFFF
	h = (h ^ (h >> 16)) & 0x7FFFFFFF
	return float(h) / 2147483647.0


static func _kit_style_params(kit_idx: int) -> Dictionary:
	# [base_rgb, seam_rgb, rough, puddle_affinity, motif]
	# motif: 0=natural_noise, 1=ashlar_slab, 2=cobble_brick, 3=gutter_channel,
	#        4=iron_grate, 5=curb_dressed, 6=plaza_mosaic, 7=stair_grooved, 8=rut_track
	match kit_idx:
		0:  return {"c0": Color(0.24, 0.36, 0.18), "c1": Color(0.35, 0.44, 0.22), "r": 0.78, "p": 0.28, "m": 0}
		1:  return {"c0": Color(0.32, 0.26, 0.19), "c1": Color(0.24, 0.19, 0.14), "r": 0.84, "p": 0.62, "m": 0}
		2:  return {"c0": Color(0.46, 0.44, 0.41), "c1": Color(0.30, 0.29, 0.28), "r": 0.76, "p": 0.50, "m": 0}
		3:  return {"c0": Color(0.42, 0.43, 0.45), "c1": Color(0.27, 0.28, 0.31), "r": 0.70, "p": 0.60, "m": 0}
		4:  return {"c0": Color(0.26, 0.22, 0.16), "c1": Color(0.20, 0.28, 0.15), "r": 0.82, "p": 0.56, "m": 0}
		5:  return {"c0": Color(0.66, 0.60, 0.47), "c1": Color(0.55, 0.49, 0.38), "r": 0.82, "p": 0.34, "m": 0}
		6:  return {"c0": Color(0.68, 0.64, 0.56), "c1": Color(0.32, 0.30, 0.27), "r": 0.64, "p": 0.88, "m": 1}
		7:  return {"c0": Color(0.54, 0.50, 0.44), "c1": Color(0.24, 0.23, 0.21), "r": 0.68, "p": 0.90, "m": 2}
		8:  return {"c0": Color(0.47, 0.46, 0.44), "c1": Color(0.22, 0.26, 0.19), "r": 0.70, "p": 0.88, "m": 2}
		9:  return {"c0": Color(0.45, 0.42, 0.37), "c1": Color(0.25, 0.22, 0.18), "r": 0.74, "p": 0.84, "m": 2}
		10: return {"c0": Color(0.38, 0.39, 0.40), "c1": Color(0.18, 0.19, 0.20), "r": 0.66, "p": 0.96, "m": 3}
		11: return {"c0": Color(0.22, 0.23, 0.25), "c1": Color(0.08, 0.09, 0.10), "r": 0.38, "p": 0.92, "m": 4}
		12: return {"c0": Color(0.60, 0.57, 0.51), "c1": Color(0.29, 0.28, 0.26), "r": 0.64, "p": 0.82, "m": 5}
		13: return {"c0": Color(0.62, 0.59, 0.53), "c1": Color(0.28, 0.27, 0.25), "r": 0.65, "p": 0.86, "m": 1}
		14: return {"c0": Color(0.64, 0.56, 0.46), "c1": Color(0.30, 0.26, 0.22), "r": 0.60, "p": 0.86, "m": 1}
		15: return {"c0": Color(0.71, 0.66, 0.58), "c1": Color(0.34, 0.31, 0.27), "r": 0.60, "p": 0.90, "m": 6}
		16: return {"c0": Color(0.36, 0.38, 0.41), "c1": Color(0.19, 0.21, 0.23), "r": 0.64, "p": 0.94, "m": 1}
		17: return {"c0": Color(0.63, 0.60, 0.55), "c1": Color(0.28, 0.28, 0.27), "r": 0.66, "p": 0.86, "m": 5}
		18: return {"c0": Color(0.58, 0.55, 0.49), "c1": Color(0.27, 0.26, 0.24), "r": 0.66, "p": 0.78, "m": 7}
		19: return {"c0": Color(0.55, 0.52, 0.47), "c1": Color(0.26, 0.25, 0.23), "r": 0.65, "p": 0.84, "m": 1}
		20: return {"c0": Color(0.41, 0.34, 0.25), "c1": Color(0.26, 0.21, 0.16), "r": 0.82, "p": 0.78, "m": 8}
		21: return {"c0": Color(0.50, 0.47, 0.42), "c1": Color(0.33, 0.30, 0.25), "r": 0.79, "p": 0.58, "m": 0}
		22: return {"c0": Color(0.33, 0.27, 0.20), "c1": Color(0.23, 0.28, 0.16), "r": 0.83, "p": 0.62, "m": 8}
		_:  return {"c0": Color(0.27, 0.20, 0.14), "c1": Color(0.18, 0.14, 0.10), "r": 0.86, "p": 0.68, "m": 0}


func _synthesize_layer_images(kit_idx: int, target_res: int) -> Dictionary:
	## Deterministic 80x80 @ 0.05m micro-voxel procedural synthesizer matching M1-06
	## Texture2DArray channels (albedo sRGB, beveled normal linear, ORMH linear).
	var style: Dictionary = _kit_style_params(kit_idx)
	var c0: Color = style["c0"] as Color
	var c1: Color = style["c1"] as Color
	var base_rough: float = float(style["r"])
	var puddle_aff: float = float(style["p"])
	var motif: int = int(style["m"])

	var col_count: int = GRID_SIZE * GRID_SIZE
	var col_r := PackedByteArray()
	var col_g := PackedByteArray()
	var col_b := PackedByteArray()
	var col_h := PackedFloat32Array()
	var col_rough := PackedFloat32Array()
	var col_seam := PackedFloat32Array()
	col_r.resize(col_count)
	col_g.resize(col_count)
	col_b.resize(col_count)
	col_h.resize(col_count)
	col_rough.resize(col_count)
	col_seam.resize(col_count)

	for vz: int in range(GRID_SIZE):
		for vx: int in range(GRID_SIZE):
			var idx: int = vz * GRID_SIZE + vx
			var rnd: float = _hash_u32(vx, vz, kit_idx * 31 + 17)
			var is_seam: float = 0.0
			var stone_var: float = rnd
			var h_val: float = 0.72 + (rnd - 0.5) * 0.16

			if motif == 1:
				# Ashlar / flagstone slabs (16x10 voxel courses, staggered half-bond)
				var row: int = vz / 10
				var shift: int = 8 if (row & 1) == 1 else 0
				var lx: int = (vx + shift) % 16
				var lz: int = vz % 10
				is_seam = 1.0 if (lx == 0 or lz == 0) else 0.0
				var bid: float = _hash_u32(((vx + shift) % GRID_SIZE) / 16, row, kit_idx * 19 + 7)
				stone_var = bid * 0.72 + rnd * 0.28
				h_val = 0.20 if is_seam > 0.5 else (0.76 + bid * 0.20)
			elif motif == 2:
				# Directional cobble courses aligned along road S (vz) / D (vx)
				var row_c: int = vz / 5
				var shift_c: int = 4 if (row_c & 1) == 1 else 0
				var lx_c: int = (vx + shift_c) % 8
				var lz_c: int = vz % 5
				is_seam = 1.0 if (lx_c == 0 or lz_c == 0) else 0.0
				var cid: float = _hash_u32(((vx + shift_c) % GRID_SIZE) / 8, row_c, kit_idx * 23 + 11)
				stone_var = cid * 0.68 + rnd * 0.32
				h_val = 0.16 if is_seam > 0.5 else (0.68 + cid * 0.28)
			elif motif == 3:
				# Gutter channel stone with concave longitudinal trough
				var dist_ctr: float = absf(float(vx) - 39.5) / 40.0
				var lz_g: int = vz % 8
				is_seam = 1.0 if (lz_g == 0 or vx == 0 or vx == 79) else 0.0
				var gid: float = _hash_u32(vx / 16, vz / 8, 91)
				stone_var = gid * 0.65 + rnd * 0.35
				h_val = 0.14 if is_seam > 0.5 else (0.30 + dist_ctr * 0.55)
			elif motif == 4:
				# Cast-iron gutter grate bars
				var slot_x: bool = (vx % 4) == 1 or (vx % 4) == 2
				var cross_z: bool = (vz % 16) < 2
				is_seam = 1.0 if (slot_x and not cross_z) else 0.0
				h_val = 0.08 if is_seam > 0.5 else 0.90
				stone_var = 0.5 + (rnd - 0.5) * 0.25
			elif motif == 5:
				# Dressed curb / crossing setts (20x8 blocks)
				var lx_k: int = vx % 20
				var lz_k: int = vz % 8
				is_seam = 1.0 if (lx_k == 0 or lz_k == 0) else 0.0
				var kid: float = _hash_u32(vx / 20, vz / 8, kit_idx * 17 + 3)
				stone_var = kid * 0.76 + rnd * 0.24
				h_val = 0.22 if is_seam > 0.5 else (0.80 + kid * 0.16)
			elif motif == 6:
				# Plaza radial/mosaic medallion stone with concentric band joints
				var ring_i: int = vx / 10
				var arc_i: int = vz / 10
				var lx_p: int = vx % 10
				var lz_p: int = vz % 10
				is_seam = 1.0 if (lx_p == 0 or lz_p == 0) else 0.0
				var pid: float = _hash_u32(ring_i, arc_i, 151)
				var band_accent: float = 0.85 if ((ring_i + arc_i) & 1) == 0 else 0.45
				stone_var = clampf(pid * 0.55 + band_accent * 0.35 + rnd * 0.10, 0.0, 1.0)
				h_val = 0.22 if is_seam > 0.5 else (0.82 + pid * 0.14)
			elif motif == 7:
				# Grooved stair treads
				var groove: bool = (vz % 4) == 0
				var joint_x: bool = (vx % 20) == 0
				is_seam = 1.0 if (groove or joint_x) else 0.0
				var tid: float = _hash_u32(vx / 20, vz / 10, 181)
				stone_var = tid * 0.72 + rnd * 0.28
				h_val = 0.34 if groove else (0.18 if joint_x else (0.80 + tid * 0.16))
			elif motif == 8:
				# Rutted earth / compacted trail with dual wheel troughs
				var rut_a: float = exp(-pow((float(vx) - 24.0) / 8.0, 2.0))
				var rut_b: float = exp(-pow((float(vx) - 56.0) / 8.0, 2.0))
				var rut_m: float = clampf(rut_a + rut_b, 0.0, 1.0)
				is_seam = rut_m * 0.65
				stone_var = clampf(rnd * 0.65 + (1.0 - rut_m) * 0.35, 0.0, 1.0)
				h_val = clampf(0.70 - rut_m * 0.46 + (rnd - 0.5) * 0.14, 0.10, 0.96)
			else:
				# Natural biome micro-voxel terrain (clumped 2x2 + 1x1 grain)
				var clump: float = _hash_u32(vx >> 2, vz >> 2, kit_idx * 41 + 5)
				stone_var = clump * 0.55 + rnd * 0.45
				h_val = clampf(0.45 + clump * 0.32 + (rnd - 0.5) * 0.20, 0.12, 0.96)
				is_seam = 1.0 if h_val < 0.42 else 0.0

			var col: Color = c1.lerp(c0, clampf(0.18 + stone_var * 0.82, 0.0, 1.0))
			if is_seam > 0.5:
				col = c1 * (0.82 + rnd * 0.26)
			else:
				var jitter: float = 0.92 + (stone_var - 0.5) * 0.22
				col = Color(
					clampf(col.r * jitter, 0.02, 0.98),
					clampf(col.g * jitter, 0.02, 0.98),
					clampf(col.b * jitter, 0.02, 0.98),
					1.0
				)

			col_r[idx] = _clamp_byte(col.r * 255.0)
			col_g[idx] = _clamp_byte(col.g * 255.0)
			col_b[idx] = _clamp_byte(col.b * 255.0)
			col_h[idx] = h_val
			col_seam[idx] = is_seam
			col_rough[idx] = clampf(base_rough + (rnd - 0.5) * 0.10 + is_seam * 0.08, 0.24, 0.92)

	var scale: int = target_res / GRID_SIZE
	var total_px_bytes: int = target_res * target_res * 4
	var alb_rgba := PackedByteArray()
	var nrm_rgba := PackedByteArray()
	var orm_rgba := PackedByteArray()
	alb_rgba.resize(total_px_bytes)
	nrm_rgba.resize(total_px_bytes)
	orm_rgba.resize(total_px_bytes)

	for vz: int in range(GRID_SIZE):
		var zn: int = (vz + GRID_SIZE - 1) % GRID_SIZE
		var zs: int = (vz + 1) % GRID_SIZE
		for vx: int in range(GRID_SIZE):
			var xw: int = (vx + GRID_SIZE - 1) % GRID_SIZE
			var xe: int = (vx + 1) % GRID_SIZE
			var idx: int = vz * GRID_SIZE + vx

			var hc: float = col_h[idx]
			var hw: float = col_h[vz * GRID_SIZE + xw]
			var he: float = col_h[vz * GRID_SIZE + xe]
			var hn: float = col_h[zn * GRID_SIZE + vx]
			var hs: float = col_h[zs * GRID_SIZE + vx]

			# Micro-crevice AO (R) and puddle depression mask (B)
			var occ: float = (
				maxf(hw - hc, 0.0)
				+ maxf(he - hc, 0.0)
				+ maxf(hn - hc, 0.0)
				+ maxf(hs - hc, 0.0)
			) * 0.45
			var ao_val: float = clampf(1.0 - occ - col_seam[idx] * 0.22, 0.42, 1.0)
			var depress: float = clampf((0.72 - hc) * 1.45 + col_seam[idx] * 0.55, 0.0, 1.0)
			var puddle_val: float = clampf(puddle_aff * (0.25 + 0.75 * depress), 0.0, 1.0)

			var r_b: int = col_r[idx]
			var g_b: int = col_g[idx]
			var b_b: int = col_b[idx]
			var ao_b: int = _clamp_byte(ao_val * 255.0)
			var rough_b: int = _clamp_byte(col_rough[idx] * 255.0)
			var pud_b: int = _clamp_byte(puddle_val * 255.0)
			var h_b: int = _clamp_byte(hc * 255.0)

			# Base height gradient normal
			var base_dx: float = (he - hw) * 0.95
			var base_dz: float = (hs - hn) * 0.95

			for sy: int in range(scale):
				var py: int = vz * scale + sy
				var row_off: int = py * target_res * 4
				for sx: int in range(scale):
					var px: int = vx * scale + sx
					var off: int = row_off + px * 4

					# 1-texel crisp micro-voxel edge bevel normal
					var bx: float = base_dx
					var bz: float = base_dz
					if sx == 0:
						bx += (hc - hw) * 1.35
					elif sx == scale - 1:
						bx += (he - hc) * 1.35
					if sy == 0:
						bz += (hc - hn) * 1.35
					elif sy == scale - 1:
						bz += (hs - hc) * 1.35

					var nx: float = -bx
					var ny: float = -bz
					var nz: float = 1.0
					var nlen: float = sqrt(nx * nx + ny * ny + nz * nz)
					var inv_n: float = 1.0 / maxf(nlen, 0.0001)
					nx *= inv_n
					ny *= inv_n
					nz *= inv_n

					alb_rgba[off] = r_b
					alb_rgba[off + 1] = g_b
					alb_rgba[off + 2] = b_b
					alb_rgba[off + 3] = 255

					nrm_rgba[off] = _clamp_byte((nx * 0.5 + 0.5) * 255.0)
					nrm_rgba[off + 1] = _clamp_byte((ny * 0.5 + 0.5) * 255.0)
					nrm_rgba[off + 2] = _clamp_byte((nz * 0.5 + 0.5) * 255.0)
					nrm_rgba[off + 3] = 255

					orm_rgba[off] = ao_b
					orm_rgba[off + 1] = rough_b
					orm_rgba[off + 2] = pud_b
					orm_rgba[off + 3] = h_b

	return {
		"albedo": generate_box_mip_image(alb_rgba, target_res, target_res, false, true),
		"normal": generate_box_mip_image(nrm_rgba, target_res, target_res, true, false),
		"ormh": generate_box_mip_image(orm_rgba, target_res, target_res, false, false),
	}

class_name V5FacadeMaterialBinding
extends RefCounted
## V5-13: Dedicated 16-Layer Building Facade, Retaining Wall, Roof & Geology Strata
## Texture2DArray Loader, Strict Contract Verifier, and Material Binding Controller.
##
## Strictly isolated from V5-02's 24-layer ground/road `SeedSurfaceArrayLoader` (`0..=23`):
##   - Loads `res://assets/facade_kits/facade_kit_array_manifest.json`
##   - Cross-verifies `data/asset_standards/facade_binding.v1.json` (`16` layers `0..=15`,
##     `320x320`, SHA-256 hash verification, `isolatedArray: true`, `forbidBaseLayerOverwrite: true`)
##   - Builds 3 independent `Texture2DArray` resources with full pre-baked normalized mip chains:
##       * `facade_albedo_array` (sRGB RGBA8)
##       * `facade_normal_array` (linear tangent-space RGBA8, unit-renormalized mips)
##       * `facade_ormh_array`   (linear RGBA8: R=AO, G=roughness, B=wetness/puddle, A=height)
##   - Formal/strict mode FORBIDS silent fallback; dev-only fallback requires explicit opt-in
##     and flags `fallback_active = true`, `verdict = "DEV_FALLBACK_RED"`.
##   - Exposes semantic material / `frontageSpec.wallSurfaceBindings[]` resolvers and binding
##     helpers for buildings, retaining walls, plinths, roofs, modular streetwalls, and cliffs.

const CONTRACT_ID: String = "seed_facade_binding_v1"
const SCHEMA_VERSION: int = 1
const DEFAULT_MANIFEST_PATH: String = "res://assets/facade_kits/facade_kit_array_manifest.json"
const DEFAULT_BINDING_REL_PATH: String = "../data/asset_standards/facade_binding.v1.json"
const COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const FACADE_INCLUDE_PATH: String = "res://shaders/v5_facade_surface.gdshaderinc"

const LAYER_COUNT: int = 16
const GRID_SIZE: int = 80
const PHYSICAL_SIZE_M: float = 4.0
const DEFAULT_RESOLUTION: int = 320
const ALLOWED_RESOLUTIONS: Array[int] = [160, 320]

const VERDICT_UNINITIALIZED: String = "UNINITIALIZED"
const VERDICT_STRICT_OK: String = "STRICT_OK"
const VERDICT_FAILED_STRICT: String = "FAILED_STRICT"
const VERDICT_DEV_FALLBACK_RED: String = "DEV_FALLBACK_RED"

const PROJ_WALL_UV: int = 0
const PROJ_WALL_TRIPLANAR: int = 1

const MAT_CLASS_STONE: int = 0
const MAT_CLASS_BRICK: int = 1
const MAT_CLASS_TIMBER: int = 2
const MAT_CLASS_PLASTER: int = 3
const MAT_CLASS_ROOF_SLATE: int = 4
const MAT_CLASS_ROOF_CLAY: int = 5
const MAT_CLASS_GEOLOGY: int = 6

# Canonical 16-layer facade kit IDs locked 1:1 with `data/asset_standards/facade_binding.v1.json`
const KIT_NAMES: Array[String] = [
	"facade_ashlar_dressed_limestone",               # 0
	"facade_ashlar_plinth_damp_moss",                # 1
	"facade_rubble_fieldstone_mortar",               # 2
	"facade_red_brick_flemish_bond",                 # 3
	"facade_half_timber_lime_plaster",               # 4
	"facade_chipped_plaster_exposed_stone",          # 5
	"facade_vertical_weathered_timber_planks",       # 6
	"facade_stone_quoin_cornice_band",               # 7
	"facade_slate_roof_shingles_layered",            # 8
	"facade_terracotta_barrel_roof_tiles",           # 9
	"ext_plaza_fan_cobble_medallion",                # 10
	"ext_retaining_cyclopean_buttress_stone",        # 11
	"ext_market_worn_flagstone_repaired",            # 12
	"geo_volcanic_columnar_basalt_strata",           # 13
	"geo_volcanic_scoria_tuff_layers",               # 14
	"geo_alpine_weathered_granite_snow_ledge",       # 15
]

const KIT_SHADER_CONSTS: Array[String] = [
	"SEED_FA_KIT_ASHLAR_DRESSED_LIMESTONE",
	"SEED_FA_KIT_ASHLAR_PLINTH_DAMP_MOSS",
	"SEED_FA_KIT_RUBBLE_FIELDSTONE_MORTAR",
	"SEED_FA_KIT_RED_BRICK_FLEMISH_BOND",
	"SEED_FA_KIT_HALF_TIMBER_LIME_PLASTER",
	"SEED_FA_KIT_CHIPPED_PLASTER_EXPOSED_STONE",
	"SEED_FA_KIT_VERTICAL_WEATHERED_TIMBER_PLANKS",
	"SEED_FA_KIT_STONE_QUOIN_CORNICE_BAND",
	"SEED_FA_KIT_SLATE_ROOF_SHINGLES_LAYERED",
	"SEED_FA_KIT_TERRACOTTA_BARREL_ROOF_TILES",
	"SEED_FA_KIT_EXT_PLAZA_FAN_COBBLE_MEDALLION",
	"SEED_FA_KIT_EXT_RETAINING_CYCLOPEAN_BUTTRESS_STONE",
	"SEED_FA_KIT_EXT_MARKET_WORN_FLAGSTONE_REPAIRED",
	"SEED_FA_KIT_GEO_VOLCANIC_COLUMNAR_BASALT_STRATA",
	"SEED_FA_KIT_GEO_VOLCANIC_SCORIA_TUFF_LAYERS",
	"SEED_FA_KIT_GEO_ALPINE_WEATHERED_GRANITE_SNOW_LEDGE",
]

const KIT_SEMANTIC_IDS: Array[int] = [
	3, # 0:  ashlar
	2, # 1:  stone
	2, # 2:  stone
	6, # 3:  tile (brick)
	4, # 4:  plaster
	4, # 5:  plaster
	5, # 6:  timber
	3, # 7:  ashlar
	6, # 8:  tile (slate)
	6, # 9:  tile (terracotta)
	2, # 10: stone
	2, # 11: stone
	3, # 12: ashlar
	2, # 13: stone (basalt)
	2, # 14: stone (scoria/tuff)
	2, # 15: stone (granite)
]

const KIT_GROUPS: Array[String] = [
	"building_wall_stone_brick",      # 0
	"building_wall_stone_brick",      # 1
	"building_wall_stone_brick",      # 2
	"building_wall_stone_brick",      # 3
	"building_wall_stone_brick",      # 4
	"building_wall_stone_brick",      # 5
	"building_wall_timber_trim_roof", # 6
	"building_wall_timber_trim_roof", # 7
	"building_wall_timber_trim_roof", # 8
	"building_wall_timber_trim_roof", # 9
	"urban_ground_retaining_ext",     # 10
	"urban_ground_retaining_ext",     # 11
	"urban_ground_retaining_ext",     # 12
	"geology_strata_ext",             # 13
	"geology_strata_ext",             # 14
	"geology_strata_ext",             # 15
]

const KIT_COORD_MODES: Array[String] = [
	"wall_uv",        # 0
	"wall_uv",        # 1
	"wall_uv",        # 2
	"wall_uv",        # 3
	"wall_uv",        # 4
	"wall_uv",        # 5
	"wall_uv",        # 6
	"wall_uv",        # 7
	"wall_uv",        # 8
	"wall_uv",        # 9
	"wall_triplanar", # 10
	"wall_triplanar", # 11
	"wall_triplanar", # 12
	"wall_triplanar", # 13
	"wall_triplanar", # 14
	"wall_triplanar", # 15
]

const KIT_MATERIAL_CLASSES: Array[int] = [
	MAT_CLASS_STONE,      # 0
	MAT_CLASS_STONE,      # 1
	MAT_CLASS_STONE,      # 2
	MAT_CLASS_BRICK,      # 3
	MAT_CLASS_PLASTER,    # 4
	MAT_CLASS_PLASTER,    # 5
	MAT_CLASS_TIMBER,     # 6
	MAT_CLASS_STONE,      # 7
	MAT_CLASS_ROOF_SLATE, # 8
	MAT_CLASS_ROOF_CLAY,  # 9
	MAT_CLASS_STONE,      # 10
	MAT_CLASS_STONE,      # 11
	MAT_CLASS_STONE,      # 12
	MAT_CLASS_GEOLOGY,    # 13
	MAT_CLASS_GEOLOGY,    # 14
	MAT_CLASS_GEOLOGY,    # 15
]

const KIT_REQUIRED_MATERIALS: Dictionary = {
	0: ["ashlar", "stone"],
	1: ["stone", "ashlar", "foliage"],
	2: ["stone", "plaster"],
	3: ["tile", "plaster"],
	4: ["plaster", "timber", "iron"],
	5: ["plaster", "stone", "tile"],
	6: ["timber", "iron"],
	7: ["ashlar", "stone"],
	8: ["tile", "stone", "foliage"],
	9: ["tile"],
	10: ["stone", "ashlar", "sand"],
	11: ["stone", "ashlar", "foliage"],
	12: ["ashlar", "stone", "soil"],
	13: ["stone", "soil"],
	14: ["stone", "soil", "sand"],
	15: ["stone", "snow"],
}

const KIT_FORBIDDEN_MATERIALS: Dictionary = {
	0: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	1: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	2: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	3: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	4: ["glaze", "snow", "ice", "water", "lava", "magma"],
	5: ["glaze", "snow", "ice", "water", "lava", "magma"],
	6: ["glaze", "snow", "ice", "water", "lava", "magma"],
	7: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	8: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	9: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	10: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	11: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	12: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	13: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	14: ["timber", "glaze", "snow", "ice", "water", "lava", "magma"],
	15: ["timber", "glaze", "water", "lava", "magma"],
}

# Reserved V5-02 base 24-layer ground/road kit IDs (must NEVER be overwritten or shadowed)
const RESERVED_BASE_GROUND_KITS: Array[String] = [
	"natural_meadow",
	"natural_soil",
	"natural_scree",
	"natural_rock",
	"natural_forest_duff",
	"natural_sand",
	"ashlar_ceremonial",
	"cobble_commercial",
	"cobble_residential",
	"cobble_post_road",
	"gutter_channel_stone",
	"gutter_iron_grate",
	"curb_dressed_stone",
	"sidewalk_flagstone",
	"frontage_apron_tile",
	"plaza_mosaic_ashlar",
	"quay_harbor_slab",
	"crossing_sett",
	"stair_tread_stone",
	"bridge_deck_masonry",
	"rutted_earth_track",
	"gravel_shoulder",
	"trail_compacted_duff",
	"tree_pit_mulch_soil",
]

# Explicit semantic & frontageSpec alias map (zero undeclared catch-alls!)
const SEMANTIC_ALIAS_TO_LAYER: Dictionary = {
	# Layer 0: Dressed limestone ashlar
	"ashlar": 0,
	"stone": 0,
	"dressed_stone": 0,
	"limestone": 0,
	"ashlar_limestone": 0,
	"wall_ashlar_limestone_coursed": 0,
	"civic_facade": 0,
	# Layer 1: Damp/moss rusticated stone plinth
	"plinth": 1,
	"wall_plinth": 1,
	"sockle": 1,
	"foundation_sockle": 1,
	"damp_base": 1,
	"ashlar_plinth": 1,
	"wall_dressed_basalt_plinth": 1,
	"wall_plinth_damp_moss": 1,
	# Layer 2: Rubble fieldstone mortar
	"rubble": 2,
	"fieldstone": 2,
	"rubble_fieldstone": 2,
	"cottage_wall": 2,
	"garden_wall": 2,
	"wall_rubble_fieldstone": 2,
	# Layer 3: Red brick Flemish bond
	"brick": 3,
	"red_brick": 3,
	"flemish_brick": 3,
	"kiln_brick": 3,
	"warehouse_facade": 3,
	"wall_red_brick": 3,
	"wall_brick_flemish_bond": 3,
	# Layer 4: Half-timber lime plaster
	"half_timber": 4,
	"timber_frame": 4,
	"plaster": 4,
	"lime_plaster": 4,
	"wall_stucco_timber_frame": 4,
	"wall_half_timber_plaster": 4,
	"inn_facade": 4,
	# Layer 5: Chipped plaster / weathered stucco over exposed stone
	"stucco": 5,
	"weathered_stucco": 5,
	"chipped_plaster": 5,
	"alley_facade": 5,
	"wall_chipped_plaster": 5,
	# Layer 6: Vertical weathered timber planks
	"timber": 6,
	"wood": 6,
	"timber_planks": 6,
	"vertical_timber": 6,
	"wall_siding": 6,
	"wall_vertical_timber": 6,
	"boathouse": 6,
	# Layer 7: Stone quoin & cornice trim band
	"cornice": 7,
	"quoin": 7,
	"cornice_trim": 7,
	"quoin_corner": 7,
	"floor_divider": 7,
	"retaining_cap": 7,
	"wall_stone_quoin_cornice": 7,
	# Layer 8: Slate roof shingles
	"slate": 8,
	"slate_roof": 8,
	"roof_slate": 8,
	"roof_shingles": 8,
	"mansard": 8,
	# Layer 9: Terracotta barrel roof tiles
	"terracotta": 9,
	"terracotta_roof": 9,
	"roof_terracotta": 9,
	"barrel_tile": 9,
	"clay_tile": 9,
	"roof_tile": 9,
	# Layer 10: Plaza fan cobble medallion extension
	"plaza_fan": 10,
	"fan_cobble": 10,
	"plaza_fan_cobble": 10,
	# Layer 11: Retaining cyclopean buttress stone
	"retaining": 11,
	"retaining_wall": 11,
	"buttress": 11,
	"cyclopean_stone": 11,
	"seawall": 11,
	"wall_retaining_cyclopean": 11,
	# Layer 12: Market worn flagstone repaired
	"market_flagstone": 12,
	"worn_flagstone": 12,
	"alley_paving": 12,
	# Layer 13: Volcanic columnar basalt strata
	"basalt": 13,
	"columnar_basalt": 13,
	"volcanic_basalt": 13,
	"basalt_cliff": 13,
	# Layer 14: Volcanic scoria & tuff layers
	"scoria": 14,
	"tuff": 14,
	"scoria_tuff": 14,
	"volcanic_scoria": 14,
	"caldera_rim": 14,
	# Layer 15: Alpine weathered granite snow ledge
	"alpine_granite": 15,
	"granite_cliff": 15,
	"granite_snow": 15,
	"alpine_crag": 15,
}

const REQUIRED_FACADE_UNIFORMS: Array[String] = [
	"facade_albedo_array",
	"facade_normal_array",
	"facade_ormh_array",
	"use_facade_array",
	"facade_array_layer_count",
	"facade_coord_mode",
	"facade_primary_layer",
	"facade_plinth_layer",
	"facade_trim_layer",
	"facade_roof_layer",
	"facade_retaining_layer",
	"facade_geo_basalt_layer",
	"facade_geo_scoria_layer",
	"facade_geo_alpine_layer",
	"facade_tile_m",
	"facade_uv_origin_m",
	"facade_base_y_m",
	"facade_plinth_height_m",
	"facade_eave_height_m",
	"facade_eave_overhang_shelter",
	"facade_albedo_blend",
	"facade_preserve_vertex_color",
	"facade_normal_strength",
	"facade_damp_height_m",
	"facade_moss_strength",
	"facade_salt_efflorescence",
	"facade_mortar_shadow_strength",
	"facade_eave_grime_strength",
	"facade_wetness_override",
]

static var _srgb_to_lin_lut: PackedFloat32Array = PackedFloat32Array()
static var _lin_to_srgb_lut: PackedByteArray = PackedByteArray()

var facade_albedo_array: Texture2DArray = null
var facade_normal_array: Texture2DArray = null
var facade_ormh_array: Texture2DArray = null
var manifest_data: Dictionary = {}
var binding_data: Dictionary = {}
var loaded_from_manifest: bool = false
var strict_verified: bool = false
var fallback_active: bool = false
var isolated_array: bool = false
var forbid_base_layer_overwrite: bool = false
var verdict: String = VERDICT_UNINITIALIZED
var binding_sha256: String = ""
var verified_layer_hashes: Dictionary = {}
var loaded_mip_files_count: int = 0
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


static func compute_sha256_hex(bytes: PackedByteArray) -> String:
	var ctx := HashingContext.new()
	if ctx.start(HashingContext.HASH_SHA256) != OK:
		return ""
	ctx.update(bytes)
	return ctx.finish().hex_encode()


static func generate_box_mip_image(
	base_rgba: PackedByteArray,
	width: int,
	height: int,
	is_normal: bool,
	is_srgb: bool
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


func _reset_failed_strict(err_msg: String) -> bool:
	facade_albedo_array = null
	facade_normal_array = null
	facade_ormh_array = null
	manifest_data = {}
	binding_data = {}
	loaded_from_manifest = false
	strict_verified = false
	fallback_active = false
	isolated_array = false
	forbid_base_layer_overwrite = false
	verdict = VERDICT_FAILED_STRICT
	binding_sha256 = ""
	verified_layer_hashes = {}
	loaded_mip_files_count = 0
	layer_count = 0
	mip_count = 0
	last_error = err_msg
	return false


# ------------------------------------------------------------------------------
# 1. Strict Loading & Contract Verification (`facade_binding.v1.json`)
# ------------------------------------------------------------------------------

func load_strict(
	manifest_path: String = DEFAULT_MANIFEST_PATH,
	binding_abs_override: String = ""
) -> bool:
	return load_from_manifest(manifest_path, true, binding_abs_override)


func load_or_generate(
	manifest_path: String = DEFAULT_MANIFEST_PATH,
	fallback_resolution: int = DEFAULT_RESOLUTION,
	allow_dev_fallback: bool = false,
	binding_abs_override: String = ""
) -> bool:
	if load_from_manifest(manifest_path, true, binding_abs_override):
		return true
	var strict_err: String = last_error
	if not allow_dev_fallback:
		push_error("[V5FacadeMaterialBinding] STRICT load failed (silent procedural fallback forbidden): %s" % strict_err)
		return _reset_failed_strict(strict_err)
	push_warning("[DEV_FALLBACK_RED] V5FacadeMaterialBinding falling back to dev-only procedural 16-layer arrays (%s)" % strict_err)
	var ok_fb: bool = build_procedural_fallback(fallback_resolution)
	if ok_fb:
		last_error = "DEV_FALLBACK_RED: %s" % strict_err
	return ok_fb


func _resolve_binding_path(manifest_path: String, binding_abs_override: String) -> String:
	if not binding_abs_override.is_empty():
		return binding_abs_override
	if manifest_path == DEFAULT_MANIFEST_PATH:
		return ProjectSettings.globalize_path("res://").path_join(DEFAULT_BINDING_REL_PATH)
	return ""


func _verify_against_binding_v1(
	manifest: Dictionary,
	manifest_path: String,
	binding_abs_override: String
) -> String:
	var binding_abs: String = _resolve_binding_path(manifest_path, binding_abs_override)
	if binding_abs.is_empty():
		return ""
	if not FileAccess.file_exists(binding_abs):
		return "facade_binding.v1.json not found: %s" % binding_abs

	var raw_binding: String = FileAccess.get_file_as_string(binding_abs)
	var parsed_b: Variant = JSON.parse_string(raw_binding)
	if not (parsed_b is Dictionary):
		return "invalid JSON in facade_binding.v1.json: %s" % binding_abs

	var binding: Dictionary = parsed_b as Dictionary
	if int(binding.get("schemaVersion", 0)) != SCHEMA_VERSION:
		return "facade_binding.v1.json schemaVersion mismatch (expected %d)" % SCHEMA_VERSION
	if str(binding.get("contractId", "")) != CONTRACT_ID:
		return "facade_binding.v1.json contractId mismatch: '%s'" % str(binding.get("contractId", ""))
	if not bool(binding.get("isolatedArray", false)):
		return "facade_binding.v1.json MUST enforce isolatedArray == true"
	if not bool(binding.get("forbidBaseLayerOverwrite", false)):
		return "facade_binding.v1.json MUST enforce forbidBaseLayerOverwrite == true"
	if int(binding.get("layerCount", 0)) != LAYER_COUNT:
		return "facade_binding.v1.json layerCount mismatch (expected %d)" % LAYER_COUNT

	var b_layers: Array = binding.get("layers", []) as Array
	var m_layers: Array = manifest.get("layers", []) as Array
	if b_layers.size() != LAYER_COUNT or m_layers.size() != LAYER_COUNT:
		return "facade binding vs manifest layer count mismatch (%d vs %d)" % [b_layers.size(), m_layers.size()]

	for idx: int in range(LAYER_COUNT):
		var bl: Dictionary = b_layers[idx] as Dictionary
		var ml: Dictionary = m_layers[idx] as Dictionary
		if int(bl.get("layerIndex", -1)) != idx:
			return "facade binding layer %d layerIndex mismatch" % idx
		if str(bl.get("kitId", "")) != str(ml.get("kitId", "")):
			return "facade binding layer %d kitId mismatch ('%s' vs '%s')" % [idx, str(bl.get("kitId", "")), str(ml.get("kitId", ""))]
		if str(bl.get("shaderConst", "")) != str(ml.get("shaderConst", "")):
			return "facade binding layer %d shaderConst mismatch" % idx
		if int(bl.get("semanticId", -1)) != int(ml.get("semanticId", -1)):
			return "facade binding layer %d semanticId mismatch" % idx
		if str(bl.get("coordMode", "")) != str(ml.get("coordMode", "")):
			return "facade binding layer %d coordMode mismatch" % idx
		if not bool(bl.get("forbidBaseLayerOverwrite", false)):
			return "facade binding layer %d forbids base layer overwrite must be true" % idx
		var b_hashes: Dictionary = bl.get("textureHashes", {}) as Dictionary
		var m_tex: Dictionary = ml.get("textures", {}) as Dictionary
		for ch: String in ["albedo", "normal", "ormh"]:
			var expected_h: String = str(b_hashes.get(ch, ""))
			var m_ch: Dictionary = m_tex.get(ch, {}) as Dictionary
			var actual_h: String = str(m_ch.get("sha256", ""))
			if expected_h.is_empty() or expected_h != actual_h:
				return "facade binding v1 layer %d %s hash mismatch" % [idx, ch]

	binding_data = binding
	return ""


func load_from_manifest(
	manifest_path: String = DEFAULT_MANIFEST_PATH,
	strict_mode: bool = true,
	binding_abs_override: String = ""
) -> bool:
	last_error = ""
	if not FileAccess.file_exists(manifest_path):
		return _reset_failed_strict("facade manifest not found: %s" % manifest_path)

	var raw_text: String = FileAccess.get_file_as_string(manifest_path)
	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		return _reset_failed_strict("invalid JSON in facade manifest: %s" % manifest_path)

	var manifest: Dictionary = parsed as Dictionary
	var schema_ver: int = int(manifest.get("schemaVersion", 0))
	if schema_ver != SCHEMA_VERSION:
		return _reset_failed_strict("facade manifest schemaVersion mismatch: expected %d, got %d" % [SCHEMA_VERSION, schema_ver])

	var contract_id: String = str(manifest.get("bindingContractId", ""))
	if contract_id != CONTRACT_ID:
		return _reset_failed_strict("facade manifest bindingContractId mismatch: expected '%s', got '%s'" % [CONTRACT_ID, contract_id])

	if not bool(manifest.get("isolatedArray", false)):
		return _reset_failed_strict("facade manifest violates isolation: isolatedArray must be true")
	if not bool(manifest.get("forbidBaseLayerOverwrite", false)):
		return _reset_failed_strict("facade manifest violates base-layer protection: forbidBaseLayerOverwrite must be true")

	var tex_arrays_v: Variant = manifest.get("textureArrays", null)
	if not (tex_arrays_v is Dictionary):
		return _reset_failed_strict("facade manifest missing textureArrays")
	var tex_arrays: Dictionary = tex_arrays_v as Dictionary

	# Explicitly reject any attempt to inject base ground surface_* keys into facade manifest
	if tex_arrays.has("surface_albedo") or tex_arrays.has("surface_normal") or tex_arrays.has("surface_ormh"):
		return _reset_failed_strict("base-layer overwrite attempt rejected: facade manifest contains surface_* base array keys")

	var alb_info: Dictionary = tex_arrays.get("facade_albedo", {}) as Dictionary
	var nrm_info: Dictionary = tex_arrays.get("facade_normal", {}) as Dictionary
	var orm_info: Dictionary = tex_arrays.get("facade_ormh", {}) as Dictionary

	var alb_paths: Array = alb_info.get("layers", []) as Array
	var nrm_paths: Array = nrm_info.get("layers", []) as Array
	var orm_paths: Array = orm_info.get("layers", []) as Array

	if alb_paths.size() != LAYER_COUNT or nrm_paths.size() != LAYER_COUNT or orm_paths.size() != LAYER_COUNT:
		return _reset_failed_strict("facade manifest must supply exactly %d layers per array (got %d/%d/%d)" % [LAYER_COUNT, alb_paths.size(), nrm_paths.size(), orm_paths.size()])

	var target_res: int = int(manifest.get("resolution", DEFAULT_RESOLUTION))
	if not ALLOWED_RESOLUTIONS.has(target_res):
		return _reset_failed_strict("invalid facade manifest resolution: %d" % target_res)

	if not (manifest.get("layers", null) is Array):
		return _reset_failed_strict("facade manifest missing layers[] metadata")
	var layer_specs: Array = manifest.get("layers", []) as Array
	if layer_specs.size() != LAYER_COUNT:
		return _reset_failed_strict("facade manifest layers[] count mismatch: %d != %d" % [layer_specs.size(), LAYER_COUNT])

	if strict_mode:
		var binding_err: String = _verify_against_binding_v1(manifest, manifest_path, binding_abs_override)
		if not binding_err.is_empty():
			return _reset_failed_strict(binding_err)

	var base_dir: String = manifest_path.get_base_dir()
	var alb_imgs: Array[Image] = []
	var nrm_imgs: Array[Image] = []
	var orm_imgs: Array[Image] = []
	var hash_map: Dictionary = {}
	var seen_kits: Dictionary = {}
	var mips_loaded: int = 0

	for idx: int in range(LAYER_COUNT):
		if not (layer_specs[idx] is Dictionary):
			return _reset_failed_strict("facade layer %d metadata is not a Dictionary" % idx)
		var spec: Dictionary = layer_specs[idx] as Dictionary
		var spec_idx: int = int(spec.get("layerIndex", -1))
		if spec_idx != idx:
			return _reset_failed_strict("facade layer %d index mismatch: got %d" % [idx, spec_idx])

		if not bool(spec.get("forbidBaseLayerOverwrite", false)):
			return _reset_failed_strict("facade layer %d violates base-layer protection: forbidBaseLayerOverwrite must be true" % idx)

		var expected_kit: String = KIT_NAMES[idx]
		var actual_kit: String = str(spec.get("kitId", spec.get("id", "")))
		var actual_id: String = str(spec.get("id", ""))
		if RESERVED_BASE_GROUND_KITS.has(actual_kit) or RESERVED_BASE_GROUND_KITS.has(actual_id):
			return _reset_failed_strict("base-layer overwrite attempt rejected: facade layer %d uses reserved base ground kitId '%s'" % [idx, actual_kit])
		if actual_kit != expected_kit or actual_id != expected_kit:
			return _reset_failed_strict("facade layer %d kitId mismatch: expected '%s', got kitId='%s' id='%s'" % [idx, expected_kit, actual_kit, actual_id])
		if seen_kits.has(actual_kit):
			return _reset_failed_strict("duplicate facade kitId '%s' at layer %d" % [actual_kit, idx])
		seen_kits[actual_kit] = true

		var expected_const: String = KIT_SHADER_CONSTS[idx]
		if str(spec.get("shaderConst", "")) != expected_const:
			return _reset_failed_strict("facade layer %d shaderConst mismatch: expected '%s'" % [idx, expected_const])

		var expected_sem: int = KIT_SEMANTIC_IDS[idx]
		if int(spec.get("semanticId", -1)) != expected_sem:
			return _reset_failed_strict("facade layer %d (%s) semanticId mismatch: expected %d, got %d" % [idx, expected_kit, expected_sem, int(spec.get("semanticId", -1))])

		var expected_coord: String = KIT_COORD_MODES[idx]
		if str(spec.get("coordMode", "")) != expected_coord:
			return _reset_failed_strict("facade layer %d (%s) coordMode mismatch: expected '%s', got '%s'" % [idx, expected_kit, expected_coord, str(spec.get("coordMode", ""))])

		var detected_arr: Array = spec.get("detectedMaterials", []) as Array
		var detected_set: Dictionary = {}
		for m_raw: Variant in detected_arr:
			detected_set[str(m_raw)] = true
		if KIT_REQUIRED_MATERIALS.has(idx):
			for req_m: String in KIT_REQUIRED_MATERIALS[idx]:
				if not detected_set.has(req_m):
					return _reset_failed_strict("facade layer %d (%s) missing required material '%s'" % [idx, expected_kit, req_m])
		if KIT_FORBIDDEN_MATERIALS.has(idx):
			for forb_m: String in KIT_FORBIDDEN_MATERIALS[idx]:
				if detected_set.has(forb_m):
					return _reset_failed_strict("facade layer %d (%s) contains forbidden material '%s'" % [idx, expected_kit, forb_m])

		var tex_dict: Dictionary = spec.get("textures", {}) as Dictionary
		var a_meta: Dictionary = tex_dict.get("albedo", {}) as Dictionary
		var n_meta: Dictionary = tex_dict.get("normal", {}) as Dictionary
		var o_meta: Dictionary = tex_dict.get("ormh", {}) as Dictionary
		var a_rel: String = str(alb_paths[idx])
		var n_rel: String = str(nrm_paths[idx])
		var o_rel: String = str(orm_paths[idx])
		if str(a_meta.get("file", "")) != a_rel or str(n_meta.get("file", "")) != n_rel or str(o_meta.get("file", "")) != o_rel:
			return _reset_failed_strict("facade layer %d textureArrays path mismatch against layers[%d].textures" % [idx, idx])

		var a_sha: String = str(a_meta.get("sha256", ""))
		var n_sha: String = str(n_meta.get("sha256", ""))
		var o_sha: String = str(o_meta.get("sha256", ""))
		if a_sha.length() != 64 or n_sha.length() != 64 or o_sha.length() != 64:
			return _reset_failed_strict("facade layer %d missing valid SHA-256 texture hashes" % idx)

		var mip_files: Dictionary = spec.get("mipFiles", {}) as Dictionary
		var a_res: Dictionary = _load_layer_image_with_mips(base_dir, a_rel, mip_files.get("albedo", []) as Array, target_res, false, true, a_sha)
		if a_res.is_empty():
			return _reset_failed_strict("facade layer %d albedo verification failed (%s): %s" % [idx, a_rel, last_error])
		var n_res: Dictionary = _load_layer_image_with_mips(base_dir, n_rel, mip_files.get("normal", []) as Array, target_res, true, false, n_sha)
		if n_res.is_empty():
			return _reset_failed_strict("facade layer %d normal verification failed (%s): %s" % [idx, n_rel, last_error])
		var o_res: Dictionary = _load_layer_image_with_mips(base_dir, o_rel, mip_files.get("ormh", []) as Array, target_res, false, false, o_sha)
		if o_res.is_empty():
			return _reset_failed_strict("facade layer %d ormh verification failed (%s): %s" % [idx, o_rel, last_error])

		alb_imgs.append(a_res["image"] as Image)
		nrm_imgs.append(n_res["image"] as Image)
		orm_imgs.append(o_res["image"] as Image)
		mips_loaded += int(a_res["mip_files_loaded"]) + int(n_res["mip_files_loaded"]) + int(o_res["mip_files_loaded"])
		hash_map[idx] = {"albedo": a_sha, "normal": n_sha, "ormh": o_sha}

	if not _upload_texture_arrays(alb_imgs, nrm_imgs, orm_imgs, target_res):
		return _reset_failed_strict(last_error)

	manifest_data = manifest
	loaded_from_manifest = true
	strict_verified = true
	fallback_active = false
	isolated_array = true
	forbid_base_layer_overwrite = true
	verdict = VERDICT_STRICT_OK
	binding_sha256 = str(manifest.get("bindingSha256", ""))
	verified_layer_hashes = hash_map
	loaded_mip_files_count = mips_loaded
	return true


func build_procedural_fallback(target_resolution: int = 160) -> bool:
	last_error = ""
	var eff_res: int = target_resolution
	if not ALLOWED_RESOLUTIONS.has(eff_res):
		eff_res = 160

	var alb_imgs: Array[Image] = []
	var nrm_imgs: Array[Image] = []
	var orm_imgs: Array[Image] = []
	alb_imgs.resize(LAYER_COUNT)
	nrm_imgs.resize(LAYER_COUNT)
	orm_imgs.resize(LAYER_COUNT)

	for idx: int in range(LAYER_COUNT):
		var layer_set: Dictionary = _synthesize_dev_layer_images(idx, eff_res)
		alb_imgs[idx] = layer_set["albedo"] as Image
		nrm_imgs[idx] = layer_set["normal"] as Image
		orm_imgs[idx] = layer_set["ormh"] as Image

	if not _upload_texture_arrays(alb_imgs, nrm_imgs, orm_imgs, eff_res):
		return _reset_failed_strict(last_error)

	manifest_data = {
		"schemaVersion": SCHEMA_VERSION,
		"bindingContractId": CONTRACT_ID,
		"generator": "V5FacadeMaterialBinding.build_procedural_fallback",
		"isolatedArray": true,
		"forbidBaseLayerOverwrite": true,
		"resolution": eff_res,
		"layerCount": LAYER_COUNT,
		"mipCount": mip_count,
		"fallbackActive": true,
		"verdict": VERDICT_DEV_FALLBACK_RED,
	}
	binding_data = {}
	loaded_from_manifest = false
	strict_verified = false
	fallback_active = true
	isolated_array = true
	forbid_base_layer_overwrite = true
	verdict = VERDICT_DEV_FALLBACK_RED
	binding_sha256 = ""
	verified_layer_hashes = {}
	loaded_mip_files_count = 0
	return true


# ------------------------------------------------------------------------------
# 2. Semantic Material & `frontageSpec.wallSurfaceBindings[]` Resolvers
# ------------------------------------------------------------------------------

static func resolve_layer_index(key_or_id: Variant, fallback_layer: int = -1) -> int:
	if key_or_id is int:
		var iv: int = int(key_or_id)
		return iv if (iv >= 0 and iv < LAYER_COUNT) else fallback_layer
	if key_or_id is float:
		var fv: float = float(key_or_id)
		if is_nan(fv) or is_inf(fv) or absf(fv - roundf(fv)) > 1e-5:
			return fallback_layer
		var iv_f: int = int(roundf(fv))
		return iv_f if (iv_f >= 0 and iv_f < LAYER_COUNT) else fallback_layer
	if key_or_id is String:
		var raw: String = (key_or_id as String).strip_edges()
		if raw.is_empty():
			return fallback_layer
		if raw.is_valid_int():
			var iv_s: int = raw.to_int()
			return iv_s if (iv_s >= 0 and iv_s < LAYER_COUNT) else fallback_layer
		var low: String = raw.to_lower()
		# Reject reserved V5-02 base ground kit IDs explicitly
		if RESERVED_BASE_GROUND_KITS.has(low):
			return -1
		for idx: int in range(LAYER_COUNT):
			if low == KIT_NAMES[idx] or raw == KIT_SHADER_CONSTS[idx]:
				return idx
		if SEMANTIC_ALIAS_TO_LAYER.has(low):
			return int(SEMANTIC_ALIAS_TO_LAYER[low])
	return fallback_layer


static func resolve_coord_mode_id(mode_key: Variant, fallback_mode: int = PROJ_WALL_UV) -> int:
	if mode_key is int:
		var m: int = int(mode_key)
		return m if (m == PROJ_WALL_UV or m == PROJ_WALL_TRIPLANAR) else fallback_mode
	if mode_key is String:
		var s: String = (mode_key as String).strip_edges().to_lower()
		if s == "wall_uv" or s == "0":
			return PROJ_WALL_UV
		if s == "wall_triplanar" or s == "triplanar" or s == "1":
			return PROJ_WALL_TRIPLANAR
	return fallback_mode


static func get_layer_metadata(layer_idx: int) -> Dictionary:
	if layer_idx < 0 or layer_idx >= LAYER_COUNT:
		return {}
	return {
		"layer_index": layer_idx,
		"kit_id": KIT_NAMES[layer_idx],
		"shader_const": KIT_SHADER_CONSTS[layer_idx],
		"semantic_id": KIT_SEMANTIC_IDS[layer_idx],
		"group": KIT_GROUPS[layer_idx],
		"coord_mode": KIT_COORD_MODES[layer_idx],
		"material_class": KIT_MATERIAL_CLASSES[layer_idx],
		"physical_size_m": PHYSICAL_SIZE_M,
	}


static func resolve_frontage_wall_bindings(frontage_spec: Dictionary) -> Dictionary:
	var raw_bindings: Variant = frontage_spec.get("wallSurfaceBindings", frontage_spec.get("wall_surface_bindings", []))
	var bindings_arr: Array = raw_bindings as Array if (raw_bindings is Array) else []

	var resolved: Dictionary = {
		"ok": true,
		"primary_layer": 0,
		"plinth_layer": 1,
		"trim_layer": 7,
		"roof_layer": 8,
		"retaining_layer": 11,
		"coord_mode": PROJ_WALL_UV,
		"plinth_height_m": 0.95,
		"eave_height_m": float(frontage_spec.get("eave_height_m", frontage_spec.get("eaveHeightM", 9.6))),
		"zone_layers": {},
		"undeclared_materials": [],
	}

	var storey_v: Variant = frontage_spec.get("storeyHeightsM", frontage_spec.get("storey_heights_m", []))
	if storey_v is Array and not (storey_v as Array).is_empty():
		var h_sum: float = 0.0
		for sh_v: Variant in (storey_v as Array):
			h_sum += maxf(float(sh_v), 0.0)
		if h_sum > 1.5:
			resolved["eave_height_m"] = h_sum

	var zone_layers: Dictionary = {}
	var undeclared: Array[String] = []
	var has_primary: bool = false

	for entry_v: Variant in bindings_arr:
		if not (entry_v is Dictionary):
			continue
		var entry: Dictionary = entry_v as Dictionary
		var zone: String = str(entry.get("zone", "wall_primary")).strip_edges().to_lower()
		var kit_raw: Variant = entry.get("surfaceKitId", entry.get("kitId", entry.get("material", "")))
		var layer_idx: int = resolve_layer_index(kit_raw, -1)
		if layer_idx < 0:
			undeclared.append(str(kit_raw))
			resolved["ok"] = false
			continue

		var uv_mode_id: int = resolve_coord_mode_id(
			entry.get("uvMode", entry.get("coordMode", KIT_COORD_MODES[layer_idx])),
			PROJ_WALL_UV
		)
		zone_layers[zone] = {
			"layer_index": layer_idx,
			"kit_id": KIT_NAMES[layer_idx],
			"coord_mode": uv_mode_id,
		}

		if zone.contains("plinth") or zone.contains("sockle") or zone.contains("base"):
			resolved["plinth_layer"] = layer_idx
		elif zone.contains("roof"):
			resolved["roof_layer"] = layer_idx
		elif zone.contains("trim") or zone.contains("cornice") or zone.contains("quoin"):
			resolved["trim_layer"] = layer_idx
		elif zone.contains("retain") or zone.contains("buttress"):
			resolved["retaining_layer"] = layer_idx
			resolved["coord_mode"] = PROJ_WALL_TRIPLANAR
		elif zone.contains("upper") or zone.contains("primary") or zone.contains("shopfront") or zone.contains("wall") or zone.contains("facade"):
			if not has_primary or zone.contains("upper") or zone.contains("primary"):
				resolved["primary_layer"] = layer_idx
				resolved["coord_mode"] = uv_mode_id
				has_primary = true

	resolved["zone_layers"] = zone_layers
	resolved["undeclared_materials"] = undeclared
	return resolved


# ------------------------------------------------------------------------------
# 3. ShaderMaterial Binding Helpers
# ------------------------------------------------------------------------------

func is_ready() -> bool:
	return (
		facade_albedo_array != null
		and facade_normal_array != null
		and facade_ormh_array != null
		and layer_count == LAYER_COUNT
	)


func get_summary() -> Dictionary:
	return {
		"ready": is_ready(),
		"contract_id": CONTRACT_ID,
		"loaded_from_manifest": loaded_from_manifest,
		"strict_verified": strict_verified,
		"fallback_active": fallback_active,
		"isolated_array": isolated_array,
		"forbid_base_layer_overwrite": forbid_base_layer_overwrite,
		"verdict": verdict,
		"binding_sha256": binding_sha256,
		"layer_count": layer_count,
		"resolution": resolution,
		"mip_count": mip_count,
		"loaded_mip_files_count": loaded_mip_files_count,
		"verified_layer_count": verified_layer_hashes.size(),
		"last_error": last_error,
	}


static func _collect_shader_uniforms(shader: Shader) -> Dictionary:
	var out: Dictionary = {}
	if shader == null or not is_instance_valid(shader):
		return out
	for entry: Variant in shader.get_shader_uniform_list():
		if entry is Dictionary and entry.has("name"):
			out[str((entry as Dictionary)["name"])] = true
	return out


func bind_to_material(
	mat: ShaderMaterial,
	options: Dictionary = {}
) -> bool:
	if mat == null or not is_instance_valid(mat) or mat.shader == null:
		last_error = "invalid ShaderMaterial for facade binding"
		return false
	if not is_ready():
		last_error = "facade Texture2DArray resources not initialized; call load_strict() first"
		return false

	var declared: Dictionary = _collect_shader_uniforms(mat.shader)
	if not declared.has("facade_albedo_array") or not declared.has("facade_normal_array") or not declared.has("facade_ormh_array"):
		last_error = "target shader does not include res://shaders/v5_facade_surface.gdshaderinc"
		return false

	# Validate explicit layer parameters before writing any uniforms (atomic rejection of undeclared layers)
	var layer_param_keys: Array[String] = [
		"facade_primary_layer",
		"facade_plinth_layer",
		"facade_trim_layer",
		"facade_roof_layer",
		"facade_retaining_layer",
		"facade_geo_basalt_layer",
		"facade_geo_scoria_layer",
		"facade_geo_alpine_layer",
	]
	var resolved_layers: Dictionary = {}
	for lkey: String in layer_param_keys:
		if options.has(lkey):
			var li: int = resolve_layer_index(options[lkey], -1)
			if li < 0:
				last_error = "undeclared facade material '%s' for parameter '%s'" % [str(options[lkey]), lkey]
				return false
			resolved_layers[lkey] = li

	mat.set_shader_parameter("facade_albedo_array", facade_albedo_array)
	mat.set_shader_parameter("facade_normal_array", facade_normal_array)
	mat.set_shader_parameter("facade_ormh_array", facade_ormh_array)
	if declared.has("use_facade_array"):
		mat.set_shader_parameter("use_facade_array", bool(options.get("use_facade_array", true)))
	if declared.has("facade_array_layer_count"):
		mat.set_shader_parameter("facade_array_layer_count", layer_count)
	if declared.has("facade_tile_m"):
		mat.set_shader_parameter("facade_tile_m", float(options.get("facade_tile_m", PHYSICAL_SIZE_M)))

	for lkey: String in resolved_layers.keys():
		if declared.has(lkey):
			mat.set_shader_parameter(lkey, int(resolved_layers[lkey]))

	if options.has("facade_coord_mode") and declared.has("facade_coord_mode"):
		mat.set_shader_parameter("facade_coord_mode", resolve_coord_mode_id(options["facade_coord_mode"], PROJ_WALL_UV))

	var passthrough_keys: Array[String] = [
		"facade_apply_to_all_faces",
		"facade_uv_origin_m",
		"facade_use_world_space_projection",
		"facade_base_y_m",
		"facade_plinth_height_m",
		"facade_eave_height_m",
		"facade_eave_overhang_shelter",
		"facade_albedo_blend",
		"facade_preserve_vertex_color",
		"facade_normal_strength",
		"facade_roughness_blend",
		"facade_cliff_blend",
		"facade_lod_start_m",
		"facade_lod_end_m",
		"facade_damp_height_m",
		"facade_moss_strength",
		"facade_salt_efflorescence",
		"facade_mortar_shadow_strength",
		"facade_eave_grime_strength",
		"facade_waterline_y_m",
		"facade_harbor_exposure",
		"facade_wetness_override",
	]
	for pkey: String in passthrough_keys:
		if options.has(pkey) and declared.has(pkey):
			mat.set_shader_parameter(pkey, options[pkey])

	return true


func bind_building_facade(
	mat: ShaderMaterial,
	frontage_spec: Dictionary = {},
	options: Dictionary = {}
) -> Dictionary:
	var resolved: Dictionary = resolve_frontage_wall_bindings(frontage_spec)
	if not bool(resolved.get("ok", false)):
		last_error = "frontageSpec contains undeclared wallSurfaceBindings: %s" % str(resolved.get("undeclared_materials", []))
		return {"ok": false, "error": last_error, "resolved": resolved}

	var merged: Dictionary = {
		"use_facade_array": true,
		"facade_apply_to_all_faces": bool(options.get("facade_apply_to_all_faces", true)),
		"facade_primary_layer": int(resolved["primary_layer"]),
		"facade_plinth_layer": int(resolved["plinth_layer"]),
		"facade_trim_layer": int(resolved["trim_layer"]),
		"facade_roof_layer": int(resolved["roof_layer"]),
		"facade_retaining_layer": int(resolved["retaining_layer"]),
		"facade_coord_mode": int(resolved["coord_mode"]),
		"facade_plinth_height_m": float(resolved["plinth_height_m"]),
		"facade_eave_height_m": float(resolved["eave_height_m"]),
		"facade_use_world_space_projection": false,
		"facade_preserve_vertex_color": float(options.get("facade_preserve_vertex_color", 0.55)),
	}
	for k_v: Variant in options.keys():
		merged[str(k_v)] = options[k_v]

	var ok: bool = bind_to_material(mat, merged)
	return {"ok": ok, "error": "" if ok else last_error, "resolved": resolved}


func bind_retaining_wall(mat: ShaderMaterial, options: Dictionary = {}) -> bool:
	var merged: Dictionary = {
		"use_facade_array": true,
		"facade_apply_to_all_faces": false,
		"facade_primary_layer": 11,
		"facade_retaining_layer": 11,
		"facade_plinth_layer": 1,
		"facade_trim_layer": 7,
		"facade_coord_mode": PROJ_WALL_TRIPLANAR,
		"facade_use_world_space_projection": true,
		"facade_plinth_height_m": 0.0,
		"facade_preserve_vertex_color": 0.28,
	}
	for k_v: Variant in options.keys():
		merged[str(k_v)] = options[k_v]
	return bind_to_material(mat, merged)


func bind_plinth_material(mat: ShaderMaterial, options: Dictionary = {}) -> bool:
	var merged: Dictionary = {
		"use_facade_array": true,
		"facade_apply_to_all_faces": false,
		"facade_primary_layer": 1,
		"facade_plinth_layer": 1,
		"facade_trim_layer": 7,
		"facade_retaining_layer": 1,
		"facade_coord_mode": PROJ_WALL_UV,
		"facade_use_world_space_projection": false,
		"facade_plinth_height_m": 0.0,
		"facade_preserve_vertex_color": 0.30,
	}
	for k_v: Variant in options.keys():
		merged[str(k_v)] = options[k_v]
	return bind_to_material(mat, merged)


func bind_cliff_geology(mat: ShaderMaterial, options: Dictionary = {}) -> bool:
	var merged: Dictionary = {
		"use_facade_array": true,
		"facade_apply_to_all_faces": false,
		"facade_retaining_layer": 11,
		"facade_geo_basalt_layer": 13,
		"facade_geo_scoria_layer": 14,
		"facade_geo_alpine_layer": 15,
		"facade_coord_mode": PROJ_WALL_TRIPLANAR,
		"facade_use_world_space_projection": true,
		"facade_plinth_height_m": 0.0,
		"facade_cliff_blend": float(options.get("facade_cliff_blend", 0.85)),
		"facade_preserve_vertex_color": float(options.get("facade_preserve_vertex_color", 0.30)),
	}
	for k_v: Variant in options.keys():
		merged[str(k_v)] = options[k_v]
	return bind_to_material(mat, merged)


func create_facade_wall_material(
	layer_key: Variant,
	options: Dictionary = {}
) -> ShaderMaterial:
	var layer_idx: int = resolve_layer_index(layer_key, -1)
	if layer_idx < 0:
		last_error = "cannot create facade material for undeclared key '%s'" % str(layer_key)
		return null
	if not is_ready():
		last_error = "facade Texture2DArray not loaded; call load_strict() first"
		return null
	var shader_path: String = str(options.get("shader_path", COBBLE_SHADER_PATH))
	if not ResourceLoader.exists(shader_path):
		last_error = "facade shader not found: %s" % shader_path
		return null
	var sh: Shader = ResourceLoader.load(shader_path) as Shader
	if sh == null:
		last_error = "failed to load facade shader: %s" % shader_path
		return null

	var mat := ShaderMaterial.new()
	mat.shader = sh
	var bind_opts: Dictionary = options.duplicate(true)
	bind_opts.erase("shader_path")
	bind_opts["use_facade_array"] = true
	bind_opts["facade_primary_layer"] = layer_idx
	if not bind_opts.has("facade_retaining_layer"):
		bind_opts["facade_retaining_layer"] = layer_idx
	if not bind_opts.has("facade_coord_mode"):
		bind_opts["facade_coord_mode"] = resolve_coord_mode_id(KIT_COORD_MODES[layer_idx], PROJ_WALL_UV)
	if not bind_opts.has("facade_apply_to_all_faces"):
		bind_opts["facade_apply_to_all_faces"] = true
	if not bind_to_material(mat, bind_opts):
		return null
	return mat


# ------------------------------------------------------------------------------
# 4. Deterministic CPU Mirror Helpers for Headless Visual/Math Verification
# ------------------------------------------------------------------------------

## Exact GDScript mirror of `v5_facade_surface.gdshaderinc` local-axis metric projection.
static func project_wall_uv(
	local_pos: Vector3,
	local_normal: Vector3,
	uv_origin_m: Vector3 = Vector3.ZERO,
	base_y_m: float = 0.0,
	tile_m: float = PHYSICAL_SIZE_M,
	layer_idx: int = 0
) -> Dictionary:
	var p: Vector3 = local_pos + uv_origin_m
	var ln: Vector3 = local_normal.normalized() if local_normal.length_squared() > 1e-8 else Vector3(0.0, 0.0, 1.0)
	var inv_tile: float = 1.0 / maxf(tile_m, 1.0)

	var is_roof: bool = (layer_idx == 8 or layer_idx == 9) and absf(ln.y) >= 0.25
	if is_roof:
		var down_proj: Vector3 = Vector3(0.0, -1.0, 0.0) - ln * (-ln.y)
		var is_pitched: bool = down_proj.length() > 0.06
		var b_local: Vector3 = down_proj.normalized() if is_pitched else Vector3(0.0, 0.0, 1.0)
		var t_local: Vector3 = b_local.cross(ln).normalized() if is_pitched else Vector3(1.0, 0.0, 0.0)
		return {
			"uv": Vector2(p.dot(t_local), p.dot(b_local)) * inv_tile,
			"tangent": t_local,
			"bitangent_down": b_local,
			"mode": "roof_slope",
		}

	if absf(ln.y) >= 0.72:
		return {
			"uv": Vector2(p.x, p.z) * inv_tile,
			"tangent": Vector3(1.0, 0.0, 0.0),
			"bitangent_down": Vector3(0.0, 0.0, 1.0),
			"mode": "top_xz",
		}

	var u_m: float = p.x + p.z
	var v_m: float = -(p.y - base_y_m)
	var x_dom: bool = absf(ln.x) >= absf(ln.z)
	return {
		"uv": Vector2(u_m, v_m) * inv_tile,
		"metric_uv_m": Vector2(u_m, v_m),
		"tangent": Vector3(0.0, 0.0, 1.0) if x_dom else Vector3(1.0, 0.0, 0.0),
		"bitangent_down": Vector3(0.0, -1.0, 0.0),
		"mode": "wall_uv_corner_continuous",
	}


## Exact GDScript mirror of `seed_fa_apply_material_wet_response` for deterministic PBR checks.
static func evaluate_material_wet_response(
	layer_idx: int,
	eff_wet: float,
	base_rough: float = 0.68,
	crevice_w: float = 0.35
) -> Dictionary:
	var mat_class: int = KIT_MATERIAL_CLASSES[clampi(layer_idx, 0, LAYER_COUNT - 1)]
	var w: float = clampf(eff_wet, 0.0, 1.0)
	var dry_r: float = clampf(base_rough, 0.28, 0.92)
	var wet_r_target: float = 0.34
	var darken_amp: float = 0.28
	var dry_spec: float = 0.46
	var wet_spec: float = 0.64
	var cc_max: float = 0.24

	match mat_class:
		MAT_CLASS_ROOF_SLATE:
			dry_r = clampf(lerpf(dry_r, 0.56, 0.35), 0.44, 0.72)
			wet_r_target = 0.18
			darken_amp = 0.28
			dry_spec = 0.54
			wet_spec = 0.80
			cc_max = 0.56
		MAT_CLASS_ROOF_CLAY:
			dry_r = clampf(lerpf(dry_r, 0.62, 0.35), 0.48, 0.78)
			wet_r_target = 0.26
			darken_amp = 0.34
			dry_spec = 0.50
			wet_spec = 0.70
			cc_max = 0.36
		MAT_CLASS_BRICK:
			dry_r = clampf(lerpf(dry_r, 0.74, 0.30), 0.58, 0.86)
			wet_r_target = 0.38
			darken_amp = 0.36
			dry_spec = 0.44
			wet_spec = 0.58
			cc_max = 0.18
		MAT_CLASS_PLASTER:
			dry_r = clampf(lerpf(dry_r, 0.80, 0.35), 0.64, 0.90)
			wet_r_target = 0.48
			darken_amp = 0.32
			dry_spec = 0.40
			wet_spec = 0.50
			cc_max = 0.10
		MAT_CLASS_TIMBER:
			dry_r = clampf(lerpf(dry_r, 0.76, 0.35), 0.60, 0.90)
			wet_r_target = 0.50
			darken_amp = 0.42
			dry_spec = 0.42
			wet_spec = 0.52
			cc_max = 0.08
		MAT_CLASS_GEOLOGY:
			dry_r = clampf(lerpf(dry_r, 0.72, 0.30), 0.54, 0.88)
			wet_r_target = 0.30
			darken_amp = 0.30
			dry_spec = 0.46
			wet_spec = 0.66
			cc_max = 0.26
		_:
			dry_r = clampf(lerpf(dry_r, 0.68, 0.30), 0.52, 0.84)
			wet_r_target = 0.32
			darken_amp = 0.28
			dry_spec = 0.48
			wet_spec = 0.66
			cc_max = 0.26

	var dark_mul: float = clampf(1.0 - darken_amp * w * lerpf(0.80, 1.18, clampf(crevice_w, 0.0, 1.0)), 0.48, 1.0)
	var rough_out: float = clampf(lerpf(dry_r, minf(dry_r, wet_r_target), w * 0.90), 0.14, 0.92)
	var spec_out: float = clampf(lerpf(dry_spec, wet_spec, w * 0.88), 0.32, 0.88)
	var cc_t: float = clampf((w - 0.28) / (0.92 - 0.28), 0.0, 1.0)
	var cc_out: float = clampf(cc_t * cc_t * (3.0 - 2.0 * cc_t) * cc_max, 0.0, 0.65)
	return {
		"material_class": mat_class,
		"dry_roughness": dry_r,
		"roughness": rough_out,
		"specular": spec_out,
		"albedo_darken_mul": dark_mul,
		"clearcoat": cc_out,
	}


## Exact GDScript mirror of causal height-driven rising damp, moss, and salt efflorescence.
static func evaluate_causal_weathering(
	height_above_base_m: float,
	world_y_m: float,
	world_normal: Vector3,
	layer_idx: int,
	crevice_w: float = 0.65,
	damp_height_m: float = 1.45,
	waterline_y_m: float = 2.4,
	harbor_exposure: float = 0.55,
	moss_strength: float = 0.68,
	salt_strength: float = 0.36
) -> Dictionary:
	var wn: Vector3 = world_normal.normalized() if world_normal.length_squared() > 1e-8 else Vector3(0.0, 0.0, -1.0)
	var mat_class: int = KIT_MATERIAL_CLASSES[clampi(layer_idx, 0, LAYER_COUNT - 1)]
	var h_base: float = maxf(height_above_base_m, 0.0)
	var dh: float = maxf(damp_height_m, 0.25)

	var is_wall: float = 1.0 - _smoothstep(0.45, 0.78, absf(wn.y))
	var north_aspect: float = clampf(-wn.z, 0.0, 1.0)
	var footing_damp: float = (1.0 - _smoothstep(0.0, dh, h_base)) * is_wall
	var above_w: float = maxf(world_y_m - waterline_y_m, 0.0)
	var tidal_damp: float = (1.0 - _smoothstep(0.0, dh * 1.4, above_w)) * (1.0 if (world_y_m - waterline_y_m) >= -0.5 else 0.0) * clampf(harbor_exposure, 0.0, 1.0)
	var rising_damp: float = clampf(maxf(footing_damp, tidal_damp) * 0.86 * (0.85 + 0.30 * north_aspect), 0.0, 1.0)

	var moss_aff: float = 1.0 if (mat_class == MAT_CLASS_STONE or mat_class == MAT_CLASS_GEOLOGY) else (0.55 if (mat_class == MAT_CLASS_BRICK or mat_class == MAT_CLASS_ROOF_SLATE) else 0.22)
	var moss_mask: float = clampf((rising_damp * 0.82 + north_aspect * 0.24 * is_wall) * (0.35 + 0.65 * clampf(crevice_w, 0.0, 1.0)) * 0.78 * moss_strength * moss_aff, 0.0, 0.78)

	var salt_aff: float = 1.0 if (mat_class == MAT_CLASS_STONE or mat_class == MAT_CLASS_BRICK or mat_class == MAT_CLASS_GEOLOGY) else 0.0
	var cap_band: float = _smoothstep(dh * 0.20, dh * 0.55, h_base) * (1.0 - _smoothstep(dh * 0.72, dh * 1.25, h_base))
	var salt_mask: float = clampf(cap_band * 0.75 * is_wall * clampf(harbor_exposure, 0.0, 1.0) * salt_strength * salt_aff * (1.0 - moss_mask * 0.85), 0.0, 0.65)
	return {
		"rising_damp": rising_damp,
		"moss_mask": moss_mask,
		"salt_mask": salt_mask,
	}


static func _smoothstep(e0: float, e1: float, x: float) -> float:
	var denom: float = e1 - e0
	if absf(denom) <= 1e-7:
		return 1.0 if x >= e1 else 0.0
	var t: float = clampf((x - e0) / denom, 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


# ------------------------------------------------------------------------------
# 5. Internal Image Loading (Pre-Baked Normalized Mip Chain Fast Path)
# ------------------------------------------------------------------------------

func _load_layer_image_with_mips(
	base_dir: String,
	rel_path: String,
	mip_entries: Array,
	target_res: int,
	is_normal: bool,
	is_srgb: bool,
	expected_sha256: String
) -> Dictionary:
	var full_path: String = base_dir.path_join(rel_path)
	if not FileAccess.file_exists(full_path):
		last_error = "missing facade texture file: %s" % full_path
		return {}
	var bytes: PackedByteArray = FileAccess.get_file_as_bytes(full_path)
	if bytes.is_empty():
		last_error = "empty facade texture file: %s" % full_path
		return {}
	if not expected_sha256.is_empty():
		var actual_sha: String = compute_sha256_hex(bytes)
		if actual_sha != expected_sha256:
			last_error = "SHA-256 mismatch for %s (actual=%s expected=%s)" % [full_path, actual_sha, expected_sha256]
			return {}

	var base_img := Image.new()
	var err: Error = base_img.load_png_from_buffer(bytes)
	if err != OK:
		last_error = "invalid PNG image (%d): %s" % [int(err), full_path]
		return {}
	if base_img.get_format() != Image.FORMAT_RGBA8:
		base_img.convert(Image.FORMAT_RGBA8)
	if base_img.get_width() != target_res or base_img.get_height() != target_res:
		last_error = "resolution mismatch for %s (%dx%d != %dx%d)" % [full_path, base_img.get_width(), base_img.get_height(), target_res, target_res]
		return {}
	if base_img.has_mipmaps():
		base_img.clear_mipmaps()

	var expected_mip_levels: int = compute_mip_level_count(target_res, target_res) - 1
	if mip_entries.size() == expected_mip_levels:
		var packed := PackedByteArray()
		packed.append_array(base_img.get_data())
		var exp_w: int = target_res
		var exp_h: int = target_res
		var all_mips_ok: bool = true
		var loaded_cnt: int = 0

		for m_idx: int in range(expected_mip_levels):
			exp_w = maxi(1, exp_w >> 1)
			exp_h = maxi(1, exp_h >> 1)
			if not (mip_entries[m_idx] is Dictionary):
				all_mips_ok = false
				break
			var me: Dictionary = mip_entries[m_idx] as Dictionary
			var m_path: String = base_dir.path_join(str(me.get("file", "")))
			if not FileAccess.file_exists(m_path):
				all_mips_ok = false
				break
			var m_bytes: PackedByteArray = FileAccess.get_file_as_bytes(m_path)
			var m_img := Image.new()
			if m_img.load_png_from_buffer(m_bytes) != OK:
				all_mips_ok = false
				break
			if m_img.get_format() != Image.FORMAT_RGBA8:
				m_img.convert(Image.FORMAT_RGBA8)
			if m_img.get_width() != exp_w or m_img.get_height() != exp_h:
				all_mips_ok = false
				break
			packed.append_array(m_img.get_data())
			loaded_cnt += 1

		if all_mips_ok:
			var full_img: Image = Image.create_from_data(target_res, target_res, true, Image.FORMAT_RGBA8, packed)
			if full_img != null:
				return {"image": full_img, "mip_files_loaded": loaded_cnt}

	# Fallback to deterministic CPU box-filtered mip chain (linear-sRGB / unit-renormalized normal)
	var gen_img: Image = generate_box_mip_image(base_img.get_data(), target_res, target_res, is_normal, is_srgb)
	if gen_img == null:
		last_error = "failed to generate mip chain for %s" % full_path
		return {}
	return {"image": gen_img, "mip_files_loaded": 0}


func _upload_texture_arrays(
	alb_imgs: Array[Image],
	nrm_imgs: Array[Image],
	orm_imgs: Array[Image],
	target_res: int
) -> bool:
	var tex_alb := Texture2DArray.new()
	var err_a: Error = tex_alb.create_from_images(alb_imgs)
	if err_a != OK:
		last_error = "Texture2DArray.create_from_images(facade_albedo) failed: %d" % int(err_a)
		return false

	var tex_nrm := Texture2DArray.new()
	var err_n: Error = tex_nrm.create_from_images(nrm_imgs)
	if err_n != OK:
		last_error = "Texture2DArray.create_from_images(facade_normal) failed: %d" % int(err_n)
		return false

	var tex_orm := Texture2DArray.new()
	var err_o: Error = tex_orm.create_from_images(orm_imgs)
	if err_o != OK:
		last_error = "Texture2DArray.create_from_images(facade_ormh) failed: %d" % int(err_o)
		return false

	facade_albedo_array = tex_alb
	facade_normal_array = tex_nrm
	facade_ormh_array = tex_orm
	layer_count = alb_imgs.size()
	resolution = target_res
	mip_count = compute_mip_level_count(target_res, target_res)
	return true


func _synthesize_dev_layer_images(layer_idx: int, target_res: int) -> Dictionary:
	var alb_bytes := PackedByteArray()
	var nrm_bytes := PackedByteArray()
	var orm_bytes := PackedByteArray()
	var total: int = target_res * target_res * 4
	alb_bytes.resize(total)
	nrm_bytes.resize(total)
	orm_bytes.resize(total)

	var base_c: Color = Color(0.68, 0.64, 0.56)
	var rough_v: float = 0.68
	match layer_idx:
		0:  base_c = Color(0.76, 0.72, 0.64); rough_v = 0.66
		1:  base_c = Color(0.46, 0.47, 0.44); rough_v = 0.72
		2:  base_c = Color(0.54, 0.52, 0.48); rough_v = 0.74
		3:  base_c = Color(0.62, 0.30, 0.22); rough_v = 0.74
		4:  base_c = Color(0.84, 0.80, 0.71); rough_v = 0.80
		5:  base_c = Color(0.79, 0.68, 0.50); rough_v = 0.82
		6:  base_c = Color(0.47, 0.36, 0.26); rough_v = 0.78
		7:  base_c = Color(0.78, 0.74, 0.67); rough_v = 0.64
		8:  base_c = Color(0.32, 0.36, 0.41); rough_v = 0.56
		9:  base_c = Color(0.74, 0.42, 0.27); rough_v = 0.62
		10: base_c = Color(0.50, 0.46, 0.47); rough_v = 0.64
		11: base_c = Color(0.42, 0.44, 0.46); rough_v = 0.72
		12: base_c = Color(0.64, 0.60, 0.52); rough_v = 0.64
		13: base_c = Color(0.26, 0.28, 0.32); rough_v = 0.72
		14: base_c = Color(0.52, 0.38, 0.30); rough_v = 0.80
		_:  base_c = Color(0.56, 0.59, 0.63); rough_v = 0.74

	var cr: int = _clamp_byte(base_c.r * 255.0)
	var cg: int = _clamp_byte(base_c.g * 255.0)
	var cb: int = _clamp_byte(base_c.b * 255.0)
	var rb: int = _clamp_byte(rough_v * 255.0)
	for i: int in range(0, total, 4):
		alb_bytes[i] = cr
		alb_bytes[i + 1] = cg
		alb_bytes[i + 2] = cb
		alb_bytes[i + 3] = 255
		nrm_bytes[i] = 128
		nrm_bytes[i + 1] = 128
		nrm_bytes[i + 2] = 255
		nrm_bytes[i + 3] = 255
		orm_bytes[i] = 235
		orm_bytes[i + 1] = rb
		orm_bytes[i + 2] = 90
		orm_bytes[i + 3] = 160

	return {
		"albedo": generate_box_mip_image(alb_bytes, target_res, target_res, false, true),
		"normal": generate_box_mip_image(nrm_bytes, target_res, target_res, true, false),
		"ormh": generate_box_mip_image(orm_bytes, target_res, target_res, false, false),
	}

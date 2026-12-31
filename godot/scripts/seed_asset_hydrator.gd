class_name SeedAssetHydrator
extends RefCounted

## Runtime asset hydrator turning exported .glb + .meta.json + .cvox catalog
## bundles into live Godot 4.7 Node3D hierarchies with Jolt collision, voxel
## vertex-color / atlas shading, Option B eye ShaderMaterials, pure-data
## hydraulic/atomic/kinetic sidecars, CreatureAnimator, and WearableFitter.

const DEFAULT_CATALOG_MANIFEST_PATH: String = "res://assets/catalog/catalog_manifest.json"
const DEFAULT_FULL_CATALOG_REGISTRY_PATH: String = "res://data/full_catalog_registry.json"
const VOXEL_ATLAS_SHADER_PATH: String = "res://shaders/voxel_atlas.gdshader"
const GLASS_SHADER_PATH: String = "res://shaders/seed_glass.gdshader"
const GLASS_FAST_SHADER_PATH: String = "res://shaders/seed_glass_fast.gdshader"
const AssetIds = preload("res://scripts/seed_asset_id.gd")
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")

const BYTES_PER_MIB: int = 1048576
const MAX_LOD2_TRIMESH_TRIS: int = 16384
const MAX_CONVEX_SOURCE_VERTS: int = 16384

const QUALITY_TIER_LRU_BUDGETS: Dictionary = {
	"Low": 128,
	"Medium": 192,
	"High": 256,
	"Ultra": 384,
}

const QUALITY_TIER_VRAM_BYTE_BUDGETS: Dictionary = {
	"Low": 256 * 1048576,
	"Medium": 384 * 1048576,
	"High": 512 * 1048576,
	"Ultra": 768 * 1048576,
}

const QUALITY_TIER_HYDRATION_BUDGET_MS: Dictionary = {
	"Low": 1.5,
	"Medium": 2.0,
	"High": 2.5,
	"Ultra": 3.5,
}

const LRU_VRAM_HYSTERESIS_TARGET_RATIO: float = 0.85

const SIZE_CLASS_RANK: Dictionary = {
	"tiny": 0,
	"small": 1,
	"medium": 2,
	"large": 3,
	"huge": 4,
	"colossal": 5,
}

const CATEGORY_AFFINITY_GROUPS: Dictionary = {
	"building": ["building", "complex", "furnishing"],
	"complex": ["complex", "building", "furnishing"],
	"furnishing": ["furnishing", "prop", "dish_tableware", "relic", "building"],
	"prop": ["prop", "furnishing", "relic", "dish_tableware", "weapon_tool", "building"],
	"dish_tableware": ["dish_tableware", "prop", "furnishing", "relic"],
	"relic": ["relic", "prop", "weapon_tool", "furnishing"],
	"flora": ["flora", "biome_wonder", "building", "complex", "furnishing"],
	"biome_wonder": ["biome_wonder", "flora", "building", "complex"],
	"weather_curtain": ["weather_curtain", "biome_wonder", "flora", "building"],
	"creature": ["creature", "fauna", "pet"],
	"fauna": ["fauna", "creature", "pet"],
	"pet": ["pet", "fauna", "creature"],
	"garment": ["garment", "weapon_tool", "furnishing", "creature"],
	"weapon_tool": ["weapon_tool", "relic", "prop", "furnishing"],
	"vessel": ["vessel", "complex", "building", "furnishing"],
	"narrative": ["narrative", "prop", "relic", "furnishing", "building"],
}

const SEARCH_SOURCES: Array = [
	{"source": "catalog", "dir": "res://assets/catalog"},
	{"source": "m1_samples", "dir": "res://assets/m1_samples"},
	{"source": "spike", "dir": "res://assets/spike"},
]

const EYE_CORNEA_SEMANTIC_ID: int = 30
const EYE_LUMINOUS_SEMANTIC_ID: int = 33
const VOXEL_RENDER_MODE_OPAQUE: String = "render_mode cull_back, depth_draw_opaque;"
const VOXEL_PASS_MODE_HOOK: String = "// VOXEL_PASS_MODE_HOOK"
const MAX_VISUAL_LOADS := 3
const MAX_PREPARED_VISUALS := 6

class _VisualPrepTask extends RefCounted:
	var path: String = ""
	var entry_id: String = ""
	var meta_path: String = ""
	var task_id: int = -1
	var cancelled: bool = false
	var result: Dictionary = {}
	var sibling_textures: Dictionary = {}
	var tiny_cov_png: PackedByteArray = PackedByteArray()
	var tiny_ao4_png: PackedByteArray = PackedByteArray()


var _asset_reader: SeedAssetReader = SeedAssetReader.new()
var _world_pool := WorldPool.shared()
var _catalog_manifest_path: String = DEFAULT_CATALOG_MANIFEST_PATH
var _catalog_manifest: Dictionary = {}
var _manifest_loaded: bool = false
var _full_registry_path: String = DEFAULT_FULL_CATALOG_REGISTRY_PATH
var _full_registry: Dictionary = {}
var _full_registry_loaded: bool = false
var _baked_index: Dictionary = {}
var _baked_index_built: bool = false
var _lru_capacity: int = 256
var _lru_vram_budget_bytes: int = 512 * 1048576
var _lru_vram_hysteresis_ratio: float = LRU_VRAM_HYSTERESIS_TARGET_RATIO
var _lru_hysteresis_sweeps: int = 0
var _lru_estimated_vram_bytes: int = 0
var _lru_vram_bytes_by_key: Dictionary = {} # cache_key: String -> int estimated VRAM bytes
var _lru_pinned_keys: Dictionary = {} # cache_key: String -> int pin refcount
var _lru_generation: int = 0
var _lru_timestamps: Dictionary = {} # cache_key: String -> monotonic generation int
var _lru_scene_cache: Dictionary = {}
var _cache_hits: int = 0
var _cache_misses: int = 0
var _evictions: int = 0
var _lru_byte_evictions: int = 0
var _fallback_resolves: int = 0
var _meta_cache: Dictionary = {}
var _glb_bytes_cache: Dictionary = {}
var _packed_scene_cache: Dictionary = {}
var _atlas_bundle_cache: Dictionary = {}
var _sibling_texture_cache: Dictionary = {}
var _static_material_cache: Dictionary = {}
var _lru_material_keys: Dictionary = {} # cache_key -> Dictionary { mat_key: true }
var _material_key_owners: Dictionary = {} # mat_key -> Dictionary { cache_key: true }
var _lru_sibling_keys: Dictionary = {} # cache_key -> Dictionary { sib_path: true }
var _sibling_key_owners: Dictionary = {} # sib_path -> Dictionary { cache_key: true }
var _trimesh_collider_cache: Dictionary = {} # "glb_path|sx,sy,sz|mode" -> Array[Dictionary] of Shape3D entries
var _shader_material_template_hits: int = 0
var _shader_material_template_misses: int = 0
var _vram_albedo_ctex_loads: int = 0
var _raw_albedo_png_loads: int = 0
var _collider_lod2_hits: int = 0
var _collider_convex_fallbacks: int = 0
var _collider_box_fallbacks: int = 0
var _visual_loads: Dictionary = {} # path -> _VisualPrepTask or null (ResourceLoader threaded)
var _prepared_visuals: Dictionary = {}
var _voxel_shader: Shader = null
var _voxel_cutout_shader: Shader = null
var _voxel_translucent_shader: Shader = null
var _glass_shader: Shader = null
var _glass_fast_shader: Shader = null
var _quality_tier_name: String = "High"
var _quality_tier_int: int = 2
var _tracked_glass_materials: Array[WeakRef] = []
var _eye_mat_id_tex: ImageTexture = null
var _luminous_eye_mat_id_tex: ImageTexture = null
var _white_albedo_ao_tex: ImageTexture = null
var _shared_vcolor_fallback_mat: StandardMaterial3D = null
static var _actor_foot_contact_tex: Texture2D = null
var _hydration_counts: Dictionary = {
	"catalog": 0,
	"m1_samples": 0,
	"spike": 0,
	"fallback": 0,
}
var _production_strict_character_assets: bool = false
var _strict_rejections: Array[Dictionary] = []
var _fallback_entries_log: Array[String] = []
var _character_v2_hydrated_count: int = 0
var _released_hierarchy_count: int = 0
var _released_material_count: int = 0

# M2-10 async hydration queue (see "Async Streaming Hydration" below).
const DEFAULT_MAX_LOADS_PER_FRAME: int = 2
const DEFAULT_FRAME_BUDGET_MS: float = 2.5
const DEFAULT_MAX_INSTANCES_PER_FRAME: int = 64
const MAX_HYDRATION_WARNINGS: int = 64
var _hydration_queue: Array[Dictionary] = []
var _hydration_queued_glb_counts: Dictionary = {}
var _hydration_queue_dirty: bool = false
var _hydration_results: Dictionary = {}
var _hydration_next_ticket: int = 1
var _hydration_pump_index: int = 0
var _hydration_budget_overridden: bool = false
var _hydration_warmup_frames: int = 0
var _hydration_warmup_multiplier: float = 2.0
var _hydration_cfg: Dictionary = {
	"max_loads_per_frame": DEFAULT_MAX_LOADS_PER_FRAME,
	"frame_budget_ms": DEFAULT_FRAME_BUDGET_MS,
	"max_instances_per_frame": DEFAULT_MAX_INSTANCES_PER_FRAME,
}
var _hydration_stats: Dictionary = _fresh_hydration_stats()
var _lru_last_pump: Dictionary = {}

# Process-wide immutable/shared caches so multiple SeedAssetHydrator instances
# (PlayerController, WaterwheelRig, BucketController, Wardrobe1pSync, PropDresser,
# WorldBootstrap) NEVER re-parse multi-MB JSON registries, re-scan 168k catalog files,
# or duplicate normalized static GLB scenes/textures in RAM.
const DEFAULT_SHARED_STATIC_LRU_CAP: int = 48
const DEFAULT_SHARED_STATIC_VRAM_CAP_BYTES: int = 224 * 1048576

static var _shared_manifest_cache: Dictionary = {} # path -> Dictionary
static var _shared_registry_cache: Dictionary = {} # path -> Dictionary
static var _shared_baked_index_cache: Dictionary = {} # key -> Dictionary
static var _shared_static_scene_cache: Dictionary = {} # glb_path -> {packed_scene, atlas_bundle, material_summary, glb_path}
static var _shared_static_lru_ts: Dictionary = {} # glb_path -> monotonic gen
static var _shared_static_lru_gen: int = 0
static var _shared_static_lru_cap: int = DEFAULT_SHARED_STATIC_LRU_CAP
static var _shared_static_vram_bytes: int = 0
static var _shared_static_vram_cap_bytes: int = DEFAULT_SHARED_STATIC_VRAM_CAP_BYTES
static var _tiny_opaque_cov_png: PackedByteArray = PackedByteArray()
static var _tiny_zero_ao4_png: PackedByteArray = PackedByteArray()
static var _shared_opaque_cov_tex: ImageTexture = null
static var _shared_zero_ao4_tex: ImageTexture = null
# Main-thread NTFS / filesystem lookup caches (cleared in clear_static_cache()).
# Caches immutable res:// existence & directory listings to cut Windows NTFS syscall amplification.
static var _shared_file_exists_cache: Dictionary = {} # path -> bool
static var _shared_dir_scan_cache: Dictionary = {} # abs_dir -> { "glbs": Array[String], "meta_stems": Dictionary }
static var _shared_vram_albedo_miss_cache: Dictionary = {} # res_png_path -> true
static var _cached_res_root_abs: String = ""


static func _is_cacheable_res_path(path: String) -> bool:
	if path.is_empty():
		return false
	if path.begins_with("res://"):
		return true
	if path.begins_with("user://"):
		return false
	if _cached_res_root_abs.is_empty():
		_cached_res_root_abs = ProjectSettings.globalize_path("res://")
	return not _cached_res_root_abs.is_empty() and path.begins_with(_cached_res_root_abs)


static func _cached_file_exists(path: String) -> bool:
	if path.is_empty():
		return false
	if OS.get_thread_caller_id() == OS.get_main_thread_id() and _is_cacheable_res_path(path):
		if _shared_file_exists_cache.has(path):
			return bool(_shared_file_exists_cache[path])
		var ex: bool = FileAccess.file_exists(path)
		_shared_file_exists_cache[path] = ex
		return ex
	return FileAccess.file_exists(path)


static func set_shared_static_caps(max_entries: int, max_vram_bytes: int) -> void:
	_shared_static_lru_cap = maxi(1, max_entries)
	_shared_static_vram_cap_bytes = maxi(1, max_vram_bytes)
	while _shared_static_scene_cache.size() > _shared_static_lru_cap or (
		_shared_static_vram_bytes > _shared_static_vram_cap_bytes
		and not _shared_static_scene_cache.is_empty()
	):
		var oldest_k: String = ""
		var oldest_g: int = 0x7FFFFFFFFFFFFFFF
		for k_v: Variant in _shared_static_scene_cache.keys():
			var ks: String = str(k_v)
			var g: int = int(_shared_static_lru_ts.get(ks, 0))
			if g < oldest_g:
				oldest_g = g
				oldest_k = ks
		if oldest_k.is_empty():
			break
		_shared_static_evict(oldest_k)


static func reset_shared_static_caps() -> void:
	set_shared_static_caps(DEFAULT_SHARED_STATIC_LRU_CAP, DEFAULT_SHARED_STATIC_VRAM_CAP_BYTES)


static func clear_static_cache() -> void:
	_shared_manifest_cache.clear()
	_shared_registry_cache.clear()
	_shared_baked_index_cache.clear()
	_shared_static_scene_cache.clear()
	_shared_static_lru_ts.clear()
	_shared_static_lru_gen = 0
	_shared_static_vram_bytes = 0
	_shared_static_lru_cap = DEFAULT_SHARED_STATIC_LRU_CAP
	_shared_static_vram_cap_bytes = DEFAULT_SHARED_STATIC_VRAM_CAP_BYTES
	_tiny_opaque_cov_png = PackedByteArray()
	_tiny_zero_ao4_png = PackedByteArray()
	_shared_opaque_cov_tex = null
	_shared_zero_ao4_tex = null
	_actor_foot_contact_tex = null
	_shared_file_exists_cache.clear()
	_shared_dir_scan_cache.clear()
	_shared_vram_albedo_miss_cache.clear()
	_cached_res_root_abs = ""
	SeedAssetReader.clear_static_cache()


static func _ensure_tiny_atlas_placeholders() -> void:
	if _tiny_opaque_cov_png.is_empty():
		var im_cov := Image.create(1, 1, false, Image.FORMAT_RGBA8)
		im_cov.set_pixel(0, 0, Color(1.0, 0.0, 0.0, 1.0))
		_tiny_opaque_cov_png = im_cov.save_png_to_buffer()
		_shared_opaque_cov_tex = ImageTexture.create_from_image(im_cov)
	if _tiny_zero_ao4_png.is_empty():
		var im_ao4 := Image.create(1, 1, false, Image.FORMAT_RGBA8)
		im_ao4.set_pixel(0, 0, Color(0.0, 0.0, 0.0, 0.0))
		_tiny_zero_ao4_png = im_ao4.save_png_to_buffer()
		_shared_zero_ao4_tex = ImageTexture.create_from_image(im_ao4)


static func _get_shared_opaque_cov_tex() -> ImageTexture:
	_ensure_tiny_atlas_placeholders()
	return _shared_opaque_cov_tex


static func _get_shared_zero_ao4_tex() -> ImageTexture:
	_ensure_tiny_atlas_placeholders()
	return _shared_zero_ao4_tex


static func _compact_ao4_texture_rgba4444(tex: Texture2D) -> Texture2D:
	if not (tex is ImageTexture):
		return tex
	var img: Image = tex.get_image()
	if img == null or img.is_empty():
		return tex
	if img.get_width() * img.get_height() < 65536:
		return tex
	if img.get_format() == Image.FORMAT_RGBA4444:
		return tex
	img.convert(Image.FORMAT_RGBA4444)
	var out_tex := ImageTexture.create_from_image(img)
	out_tex.resource_name = tex.resource_name
	out_tex.set_meta("estimated_vram_bytes", SeedAssetReader.estimate_image_vram_bytes(img))
	return out_tex


## Strips redundant 1024x2048 RGBA8 atlas PNGs BEFORE GLTFDocument decodes them:
##  1. `*_atlas_opaque_*_coverage_emissive`: proven 100% zero-emissive (G==0) and
##     unused alpha on opaque pass; replaced with 1x1 (255,0,0,255) PNG (bit-exact!).
##  2. `lod1_*_ao4` & `lod2_*_ao4`: sub-texel 4-corner AO invisible at distant LODs
##     (>35m); replaced with 1x1 (0,0,0,0) PNG so voxel_atlas.gdshader cleanly uses
##     baked 26-neighborhood AO in albedo_ao_tex.a.
static func _strip_redundant_atlas_pngs_from_glb(
	raw: PackedByteArray,
	tiny_cov_png: PackedByteArray,
	tiny_ao4_png: PackedByteArray
) -> PackedByteArray:
	if raw.size() < 28 or tiny_cov_png.is_empty() or tiny_ao4_png.is_empty():
		return raw
	if raw.decode_u32(0) != 0x46546C67: # "glTF"
		return raw
	var json_len: int = raw.decode_u32(12)
	if raw.decode_u32(16) != 0x4E4F534A: # "JSON"
		return raw
	var bin_hdr: int = 20 + json_len
	if bin_hdr + 8 > raw.size() or raw.decode_u32(bin_hdr + 4) != 0x004E4942: # "BIN\0"
		return raw
	var bin_len: int = raw.decode_u32(bin_hdr)
	if bin_hdr + 8 + bin_len > raw.size():
		return raw
	var json_str: String = raw.slice(20, 20 + json_len).get_string_from_utf8()
	var parsed: Variant = JSON.parse_string(json_str)
	if not (parsed is Dictionary):
		return raw
	var gltf: Dictionary = parsed as Dictionary
	var imgs_v: Variant = gltf.get("images", null)
	var bvs_v: Variant = gltf.get("bufferViews", null)
	var bufs_v: Variant = gltf.get("buffers", null)
	if not (imgs_v is Array and bvs_v is Array and bufs_v is Array) or (bufs_v as Array).is_empty():
		return raw
	var imgs: Array = imgs_v as Array
	var bvs: Array = bvs_v as Array
	var cov_idxs: Array[int] = []
	var ao4_idxs: Array[int] = []
	for i: int in range(imgs.size()):
		if not (imgs[i] is Dictionary):
			continue
		var imd: Dictionary = imgs[i] as Dictionary
		if not imd.has("bufferView"):
			continue
		var nm: String = str(imd.get("name", ""))
		if nm.contains("_atlas_opaque_") and nm.ends_with("_coverage_emissive"):
			cov_idxs.append(i)
		elif (nm.begins_with("lod1_") or nm.begins_with("lod2_")) and nm.ends_with("_ao4"):
			ao4_idxs.append(i)
	if cov_idxs.is_empty() and ao4_idxs.is_empty():
		return raw

	var orig_bin: PackedByteArray = raw.slice(bin_hdr + 8, bin_hdr + 8 + bin_len)
	var extra := PackedByteArray()
	var pad0: int = (4 - (orig_bin.size() % 4)) % 4
	for _p: int in range(pad0):
		extra.append(0)

	var cov_bv_idx: int = -1
	if not cov_idxs.is_empty():
		var off_cov: int = orig_bin.size() + extra.size()
		cov_bv_idx = bvs.size()
		bvs.append({"buffer": 0, "byteOffset": off_cov, "byteLength": tiny_cov_png.size()})
		extra.append_array(tiny_cov_png)
		var pad1: int = (4 - (extra.size() % 4)) % 4
		for _p: int in range(pad1):
			extra.append(0)

	var ao4_bv_idx: int = -1
	if not ao4_idxs.is_empty():
		var off_ao4: int = orig_bin.size() + extra.size()
		ao4_bv_idx = bvs.size()
		bvs.append({"buffer": 0, "byteOffset": off_ao4, "byteLength": tiny_ao4_png.size()})
		extra.append_array(tiny_ao4_png)
		var pad2: int = (4 - (extra.size() % 4)) % 4
		for _p: int in range(pad2):
			extra.append(0)

	for idx: int in cov_idxs:
		(imgs[idx] as Dictionary)["bufferView"] = cov_bv_idx
	for idx: int in ao4_idxs:
		(imgs[idx] as Dictionary)["bufferView"] = ao4_bv_idx

	var new_bin_len: int = orig_bin.size() + extra.size()
	((bufs_v as Array)[0] as Dictionary)["byteLength"] = new_bin_len
	var new_json_bytes: PackedByteArray = JSON.stringify(gltf).to_utf8_buffer()
	var jpad: int = (4 - (new_json_bytes.size() % 4)) % 4
	for _p: int in range(jpad):
		new_json_bytes.append(0x20)

	var total_len: int = 12 + 8 + new_json_bytes.size() + 8 + new_bin_len
	var hdr := PackedByteArray()
	hdr.resize(20)
	hdr.encode_u32(0, 0x46546C67)
	hdr.encode_u32(4, 2)
	hdr.encode_u32(8, total_len)
	hdr.encode_u32(12, new_json_bytes.size())
	hdr.encode_u32(16, 0x4E4F534A)
	var bhdr := PackedByteArray()
	bhdr.resize(8)
	bhdr.encode_u32(0, new_bin_len)
	bhdr.encode_u32(4, 0x004E4942)
	var out := PackedByteArray()
	out.append_array(hdr)
	out.append_array(new_json_bytes)
	out.append_array(bhdr)
	out.append_array(orig_bin)
	out.append_array(extra)
	return out


static func _shared_static_evict(glb_path: String) -> void:
	if not _shared_static_scene_cache.has(glb_path):
		return
	var old_rec: Dictionary = _shared_static_scene_cache[glb_path] as Dictionary
	var old_bytes: int = maxi(0, int(old_rec.get("vram_bytes", 0)))
	_shared_static_vram_bytes = maxi(0, _shared_static_vram_bytes - old_bytes)
	_shared_static_scene_cache.erase(glb_path)
	_shared_static_lru_ts.erase(glb_path)


static func _shared_static_put(glb_path: String, rec: Dictionary) -> void:
	if glb_path.is_empty():
		return
	var new_bytes: int = maxi(0, int(rec.get("vram_bytes", 0)))
	if _shared_static_scene_cache.has(glb_path):
		_shared_static_evict(glb_path)
	while _shared_static_scene_cache.size() >= _shared_static_lru_cap and not _shared_static_scene_cache.is_empty():
		var oldest_k: String = _shared_static_find_oldest()
		if oldest_k.is_empty():
			break
		_shared_static_evict(oldest_k)
	if _shared_static_vram_bytes + new_bytes > _shared_static_vram_cap_bytes and not _shared_static_scene_cache.is_empty():
		var shared_low_water: int = int(floor(float(_shared_static_vram_cap_bytes) * LRU_VRAM_HYSTERESIS_TARGET_RATIO))
		while _shared_static_vram_bytes + new_bytes > shared_low_water and not _shared_static_scene_cache.is_empty():
			var oldest_k2: String = _shared_static_find_oldest()
			if oldest_k2.is_empty():
				break
			_shared_static_evict(oldest_k2)
	_shared_static_scene_cache[glb_path] = rec
	_shared_static_vram_bytes += new_bytes
	_shared_static_lru_gen += 1
	_shared_static_lru_ts[glb_path] = _shared_static_lru_gen


static func _shared_static_find_oldest() -> String:
	var oldest_k: String = ""
	var oldest_g: int = 0x7FFFFFFFFFFFFFFF
	for k_v: Variant in _shared_static_scene_cache.keys():
		var ks: String = str(k_v)
		var g: int = int(_shared_static_lru_ts.get(ks, 0))
		if g < oldest_g:
			oldest_g = g
			oldest_k = ks
	return oldest_k


static func _shared_static_get(glb_path: String) -> Dictionary:
	if not _shared_static_scene_cache.has(glb_path):
		return {}
	_shared_static_lru_gen += 1
	_shared_static_lru_ts[glb_path] = _shared_static_lru_gen
	return _shared_static_scene_cache[glb_path] as Dictionary


static func load_catalog_manifest(path: String = DEFAULT_CATALOG_MANIFEST_PATH) -> Dictionary:
	var clean_path: String = path.strip_edges()
	if clean_path.is_empty():
		clean_path = DEFAULT_CATALOG_MANIFEST_PATH
	if _shared_manifest_cache.has(clean_path):
		var cached_m: Dictionary = _shared_manifest_cache[clean_path] as Dictionary
		if bool(cached_m.get("ok", false)):
			return cached_m
		_shared_manifest_cache.erase(clean_path)

	if not _cached_file_exists(clean_path):
		return {
			"ok": false,
			"path": clean_path,
			"entries": [],
			"by_id": {},
			"count": 0,
			"reason": "manifest_not_found",
			"raw": {},
		}

	var raw_text: String = FileAccess.get_file_as_string(clean_path)
	if raw_text.strip_edges().is_empty():
		return {
			"ok": false,
			"path": clean_path,
			"entries": [],
			"by_id": {},
			"count": 0,
			"reason": "manifest_empty",
			"raw": {},
		}

	var parsed: Variant = JSON.parse_string(raw_text)
	raw_text = ""
	if not (parsed is Dictionary):
		return {
			"ok": false,
			"path": clean_path,
			"entries": [],
			"by_id": {},
			"count": 0,
			"reason": "manifest_invalid_json",
			"raw": {},
		}

	var manifest_dict: Dictionary = parsed as Dictionary
	var base_dir: String = clean_path.get_base_dir()
	var normalized_entries: Array = []
	var by_id: Dictionary = {}

	var raw_container: Variant = null
	if manifest_dict.has("entries"):
		raw_container = manifest_dict["entries"]
	elif manifest_dict.has("assets"):
		raw_container = manifest_dict["assets"]
	elif manifest_dict.has("items"):
		raw_container = manifest_dict["items"]

	if raw_container is Array:
		for item: Variant in (raw_container as Array):
			if not (item is Dictionary):
				continue
			var rec: Dictionary = _normalize_manifest_entry(item as Dictionary, base_dir)
			var eid: String = str(rec.get("entry_id", ""))
			if not eid.is_empty() and eid == AssetIds.resolve_canonical_asset_id(eid):
				normalized_entries.append(rec)
				by_id[eid] = rec
	elif raw_container is Dictionary:
		var map_dict: Dictionary = raw_container as Dictionary
		for key_raw: Variant in map_dict.keys():
			var val: Variant = map_dict[key_raw]
			if not (val is Dictionary):
				continue
			var item_d: Dictionary = val as Dictionary
			if not item_d.has("entryId") and not item_d.has("id") and not item_d.has("entry_id"):
				item_d = item_d.duplicate(false)
				item_d["entryId"] = str(key_raw)
			var rec: Dictionary = _normalize_manifest_entry(item_d, base_dir)
			var eid: String = str(rec.get("entry_id", ""))
			if not eid.is_empty() and eid == AssetIds.resolve_canonical_asset_id(eid):
				normalized_entries.append(rec)
				by_id[eid] = rec

	var out_manifest: Dictionary = {
		"ok": true,
		"path": clean_path,
		"entries": normalized_entries,
		"by_id": by_id,
		"count": normalized_entries.size(),
		"reason": "",
	}
	_shared_manifest_cache[clean_path] = out_manifest
	return out_manifest


static func _first_non_empty_str(dict: Dictionary, keys: Array[String], fallback: String = "") -> String:
	for k: String in keys:
		if dict.has(k):
			var v: Variant = dict[k]
			if v != null:
				var s: String = str(v).strip_edges()
				if not s.is_empty():
					return s
	return fallback


static func _normalize_manifest_entry(item: Dictionary, base_dir: String) -> Dictionary:
	var eid: String = _first_non_empty_str(item, ["entryId", "entry_id", "id"])
	var files_dict: Dictionary = item.get("files", {}) if (item.get("files", null) is Dictionary) else {}
	var glb_raw: String = _first_non_empty_str(files_dict, ["glb", "glbPath", "glb_path"])
	if glb_raw.is_empty():
		glb_raw = _first_non_empty_str(item, ["glbPath", "glb", "glb_path"])
	var meta_raw: String = _first_non_empty_str(files_dict, ["meta", "metaPath", "meta_path"])
	if meta_raw.is_empty():
		meta_raw = _first_non_empty_str(item, ["metaPath", "meta", "meta_path"])
	var cvox_raw: String = _first_non_empty_str(files_dict, ["cvox", "cvoxPath", "cvox_path"])
	if cvox_raw.is_empty():
		cvox_raw = _first_non_empty_str(item, ["cvoxPath", "cvox", "cvox_path"])

	var rec: Dictionary = {
		"entry_id": eid,
		"pack_id": _first_non_empty_str(item, ["packId", "pack_id"]),
		"name_zh": _first_non_empty_str(item, ["nameZh", "name_zh", "name"], eid),
		"category": _first_non_empty_str(item, ["category"], "unknown"),
		"glb_path": _join_res_path(base_dir, glb_raw) if not glb_raw.is_empty() else "",
		"meta_path": _join_res_path(base_dir, meta_raw) if not meta_raw.is_empty() else "",
		"cvox_path": _join_res_path(base_dir, cvox_raw) if not cvox_raw.is_empty() else "",
	}
	if bool(item.get("skipped", false)):
		rec["skipped"] = true
	if item.has("scaleSemantic"):
		rec["scaleSemantic"] = str(item["scaleSemantic"])
	if bool(item.get("previewOnlyMesh", false)):
		rec["previewOnlyMesh"] = true
	if item.has("worldBakeRoute"):
		rec["worldBakeRoute"] = str(item["worldBakeRoute"])
	var world_v: Variant = item.get("world", null)
	if world_v is Dictionary:
		var integ_v: Variant = (world_v as Dictionary).get("integration", null)
		if integ_v is Dictionary and str((integ_v as Dictionary).get("mode", "")) == "landform_generator":
			rec["world"] = {"integration": {"mode": "landform_generator"}}
	return rec


static func _join_res_path(base_dir: String, rel_or_abs: String) -> String:
	if rel_or_abs.begins_with("res://") or rel_or_abs.begins_with("user://") or rel_or_abs.begins_with("/"):
		return rel_or_abs
	if base_dir.is_empty():
		return rel_or_abs
	return base_dir.path_join(rel_or_abs)


static func load_full_catalog_registry(path: String = DEFAULT_FULL_CATALOG_REGISTRY_PATH) -> Dictionary:
	var clean_path: String = path.strip_edges()
	if clean_path.is_empty():
		clean_path = DEFAULT_FULL_CATALOG_REGISTRY_PATH
	if _shared_registry_cache.has(clean_path):
		var cached_r: Dictionary = _shared_registry_cache[clean_path] as Dictionary
		if bool(cached_r.get("ok", false)):
			return cached_r
		_shared_registry_cache.erase(clean_path)

	var read_path: String = clean_path
	if not _cached_file_exists(read_path):
		var abs_path: String = ProjectSettings.globalize_path(clean_path)
		if _cached_file_exists(abs_path):
			read_path = abs_path
		else:
			return {
				"ok": false,
				"path": clean_path,
				"entries": [],
				"by_id": {},
				"by_category": {},
				"categories": [],
				"count": 0,
				"pack_count": 0,
				"content_sha256": "",
				"reason": "registry_not_found",
			}

	var raw_text: String = FileAccess.get_file_as_string(read_path)
	if raw_text.strip_edges().is_empty():
		return {
			"ok": false,
			"path": clean_path,
			"entries": [],
			"by_id": {},
			"by_category": {},
			"categories": [],
			"count": 0,
			"pack_count": 0,
			"content_sha256": "",
			"reason": "registry_empty",
		}

	var parsed: Variant = JSON.parse_string(raw_text)
	raw_text = ""
	if not (parsed is Dictionary):
		return {
			"ok": false,
			"path": clean_path,
			"entries": [],
			"by_id": {},
			"by_category": {},
			"categories": [],
			"count": 0,
			"pack_count": 0,
			"content_sha256": "",
			"reason": "registry_invalid_json",
		}

	var reg_dict: Dictionary = parsed as Dictionary
	var raw_entries: Variant = reg_dict.get("entries", [])
	var entries: Array = []
	var by_id: Dictionary = {}
	var by_category: Dictionary = {}

	if raw_entries is Array:
		for item: Variant in (raw_entries as Array):
			if not (item is Dictionary):
				continue
			var d: Dictionary = item as Dictionary
			var eid: String = _first_non_empty_str(d, ["id", "entryId", "entry_id"])
			if eid.is_empty() or eid != AssetIds.resolve_canonical_asset_id(eid):
				continue
			var cat: String = _first_non_empty_str(d, ["category"], "unknown").to_lower()
			entries.append(d)
			by_id[eid] = d
			if not by_category.has(cat):
				by_category[cat] = []
			(by_category[cat] as Array).append(eid)

	var categories: Array[String] = []
	for k_raw: Variant in by_category.keys():
		categories.append(str(k_raw))
	categories.sort()

	var out_reg: Dictionary = {
		"ok": true,
		"path": clean_path,
		"entries": entries,
		"by_id": by_id,
		"by_category": by_category,
		"categories": categories,
		"count": by_id.size(),
		"pack_count": int(reg_dict.get("packCount", 0)),
		"content_sha256": str(reg_dict.get("contentSha256", "")),
		"reason": "",
	}
	_shared_registry_cache[clean_path] = out_reg
	return out_reg


func set_catalog_manifest_path(path: String) -> Dictionary:
	_catalog_manifest_path = path.strip_edges()
	if _catalog_manifest_path.is_empty():
		_catalog_manifest_path = DEFAULT_CATALOG_MANIFEST_PATH
	_catalog_manifest = load_catalog_manifest(_catalog_manifest_path)
	_manifest_loaded = true
	_baked_index.clear()
	_baked_index_built = false
	return _catalog_manifest


func set_full_catalog_registry_path(path: String) -> Dictionary:
	_full_registry_path = path.strip_edges()
	if _full_registry_path.is_empty():
		_full_registry_path = DEFAULT_FULL_CATALOG_REGISTRY_PATH
	_full_registry = load_full_catalog_registry(_full_registry_path)
	_full_registry_loaded = true
	_baked_index.clear()
	_baked_index_built = false
	return _full_registry


func _ensure_manifests_and_registry_loaded(include_baked_index: bool = false) -> void:
	if not _manifest_loaded:
		_catalog_manifest = load_catalog_manifest(_catalog_manifest_path)
		_manifest_loaded = true
	if not _full_registry_loaded:
		_full_registry = load_full_catalog_registry(_full_registry_path)
		_full_registry_loaded = true
	if include_baked_index and not _baked_index_built:
		_rebuild_baked_index()


func get_full_catalog_registry() -> Dictionary:
	_ensure_manifests_and_registry_loaded(false)
	return _full_registry


func get_registry_entry(entry_id: String) -> Dictionary:
	var clean_id: String = AssetIds.resolve_canonical_asset_id(entry_id.strip_edges())
	if clean_id.is_empty():
		return {}
	_ensure_manifests_and_registry_loaded(false)
	var by_id: Dictionary = _full_registry.get("by_id", {}) as Dictionary
	if by_id.has(clean_id):
		return (by_id[clean_id] as Dictionary).duplicate(true)
	return {}


func has_registry_entry(entry_id: String) -> bool:
	var clean_id: String = AssetIds.resolve_canonical_asset_id(entry_id.strip_edges())
	if clean_id.is_empty():
		return false
	_ensure_manifests_and_registry_loaded(false)
	var by_id: Dictionary = _full_registry.get("by_id", {}) as Dictionary
	return by_id.has(clean_id)


func refresh_baked_index() -> int:
	_ensure_manifests_and_registry_loaded(false)
	_shared_baked_index_cache.clear()
	_rebuild_baked_index(true)
	return _baked_index.size()


func set_lru_capacity(cap: int) -> int:
	_lru_capacity = maxi(1, cap)
	_enforce_lru_budget()
	return _lru_capacity


func get_lru_capacity() -> int:
	return _lru_capacity


func set_lru_vram_budget_bytes(max_bytes: int) -> int:
	_lru_vram_budget_bytes = maxi(1, max_bytes)
	_enforce_lru_budget()
	return _lru_vram_budget_bytes


func set_lru_vram_budget_mb(max_mb: float) -> int:
	return set_lru_vram_budget_bytes(int(maxf(1.0, round(max_mb * float(BYTES_PER_MIB)))))


func get_lru_vram_budget_bytes() -> int:
	return _lru_vram_budget_bytes


func set_lru_vram_hysteresis_ratio(ratio: float) -> float:
	_lru_vram_hysteresis_ratio = clampf(ratio, 0.50, 1.0)
	return _lru_vram_hysteresis_ratio


func get_lru_vram_hysteresis_ratio() -> float:
	return _lru_vram_hysteresis_ratio


func get_lru_vram_low_water_bytes() -> int:
	return maxi(1, int(floor(float(_lru_vram_budget_bytes) * _lru_vram_hysteresis_ratio)))


func get_lru_estimated_vram_bytes() -> int:
	return _lru_estimated_vram_bytes


func get_lru_entry_vram_bytes(cache_key: String) -> int:
	return int(_lru_vram_bytes_by_key.get(cache_key, 0))


func pin_lru_entry(cache_key: String) -> int:
	var clean: String = cache_key.strip_edges()
	if clean.is_empty():
		return 0
	var next_cnt: int = int(_lru_pinned_keys.get(clean, 0)) + 1
	_lru_pinned_keys[clean] = next_cnt
	return next_cnt


func unpin_lru_entry(cache_key: String) -> int:
	var clean: String = cache_key.strip_edges()
	if clean.is_empty() or not _lru_pinned_keys.has(clean):
		return 0
	var next_cnt: int = int(_lru_pinned_keys[clean]) - 1
	if next_cnt <= 0:
		_lru_pinned_keys.erase(clean)
		_enforce_lru_budget()
		return 0
	_lru_pinned_keys[clean] = next_cnt
	return next_cnt


func is_lru_entry_pinned(cache_key: String) -> bool:
	return int(_lru_pinned_keys.get(cache_key, 0)) > 0


static func quality_tier_to_int(tier: String) -> int:
	match tier.strip_edges().to_lower():
		"low":
			return 0
		"medium", "med":
			return 1
		"ultra":
			return 3
		_:
			return 2


## Wave C26: Low/Medium/High tiers bind seed_glass_fast.gdshader (ZERO hint_screen_texture)
## so Forward+ avoids full-screen copy + mipmap bandwidth traps on Apple M5 Pro TBDR & RTX 4060.
## Full screen-space mip refraction (seed_glass.gdshader) is reserved strictly for Ultra (tier >= 3).
static func uses_fast_glass_shader_for_tier(tier: String) -> bool:
	return quality_tier_to_int(tier) < 3


func get_quality_tier() -> String:
	return _quality_tier_name


func get_quality_tier_int() -> int:
	return _quality_tier_int


func set_quality_tier(tier: String) -> int:
	var clean: String = tier.strip_edges().to_lower()
	var cap: int = int(QUALITY_TIER_LRU_BUDGETS["High"])
	var vram_cap: int = int(QUALITY_TIER_VRAM_BYTE_BUDGETS["High"])
	var tier_title: String = "High"
	var tier_int: int = 2
	match clean:
		"low":
			cap = int(QUALITY_TIER_LRU_BUDGETS["Low"])
			vram_cap = int(QUALITY_TIER_VRAM_BYTE_BUDGETS["Low"])
			tier_title = "Low"
			tier_int = 0
		"medium", "med":
			cap = int(QUALITY_TIER_LRU_BUDGETS["Medium"])
			vram_cap = int(QUALITY_TIER_VRAM_BYTE_BUDGETS["Medium"])
			tier_title = "Medium"
			tier_int = 1
		"high":
			cap = int(QUALITY_TIER_LRU_BUDGETS["High"])
			vram_cap = int(QUALITY_TIER_VRAM_BYTE_BUDGETS["High"])
			tier_title = "High"
			tier_int = 2
		"ultra":
			cap = int(QUALITY_TIER_LRU_BUDGETS["Ultra"])
			vram_cap = int(QUALITY_TIER_VRAM_BYTE_BUDGETS["Ultra"])
			tier_title = "Ultra"
			tier_int = 3
		_:
			cap = int(QUALITY_TIER_LRU_BUDGETS["High"])
			vram_cap = int(QUALITY_TIER_VRAM_BYTE_BUDGETS["High"])
			tier_title = "High"
			tier_int = 2
	_quality_tier_name = tier_title
	_quality_tier_int = tier_int
	_lru_capacity = maxi(1, cap)
	_lru_vram_budget_bytes = maxi(1, vram_cap)
	if not _hydration_budget_overridden:
		_hydration_cfg["frame_budget_ms"] = float(QUALITY_TIER_HYDRATION_BUDGET_MS.get(tier_title, DEFAULT_FRAME_BUDGET_MS))
	_refresh_tracked_glass_materials()
	_enforce_lru_budget()
	return _lru_capacity


func get_hydrator_telemetry() -> Dictionary:
	_ensure_manifests_and_registry_loaded(true)
	return {
		"registry_total": int(_full_registry.get("count", 0)),
		"baked_available": _baked_index.size(),
		"cache_size": _lru_scene_cache.size(),
		"shared_cache_size": _shared_static_scene_cache.size(),
		"shared_cache_vram_bytes": _shared_static_vram_bytes,
		"sibling_texture_cache_size": _sibling_texture_cache.size(),
		"trimesh_collider_cache_size": _trimesh_collider_cache.size(),
		"static_material_cache_size": _static_material_cache.size(),
		"lru_capacity": _lru_capacity,
		"lru_vram_budget_bytes": _lru_vram_budget_bytes,
		"lru_vram_budget_mb": snappedf(float(_lru_vram_budget_bytes) / float(BYTES_PER_MIB), 0.01),
		"lru_vram_low_water_bytes": get_lru_vram_low_water_bytes(),
		"lru_vram_hysteresis_ratio": _lru_vram_hysteresis_ratio,
		"lru_hysteresis_sweeps": _lru_hysteresis_sweeps,
		"lru_estimated_vram_bytes": _lru_estimated_vram_bytes,
		"lru_estimated_vram_mb": snappedf(float(_lru_estimated_vram_bytes) / float(BYTES_PER_MIB), 0.01),
		"lru_pinned_count": _lru_pinned_keys.size(),
		"lru_generation": _lru_generation,
		"cache_hits": _cache_hits,
		"cache_misses": _cache_misses,
		"evictions": _evictions,
		"byte_evictions": _lru_byte_evictions,
		"fallback_resolves": _fallback_resolves,
		"shader_material_template_hits": _shader_material_template_hits,
		"shader_material_template_misses": _shader_material_template_misses,
		"vram_albedo_ctex_loads": _vram_albedo_ctex_loads,
		"raw_albedo_png_loads": _raw_albedo_png_loads,
		"collider_lod2_hits": _collider_lod2_hits,
		"collider_convex_fallbacks": _collider_convex_fallbacks,
		"collider_box_fallbacks": _collider_box_fallbacks,
		"hydration_counts": _hydration_counts.duplicate(true),
	}


func trim_lru_to(max_entries: int, trim_shared_cache: bool = true) -> int:
	var target: int = maxi(0, max_entries)
	var dropped: int = 0
	var overflow: int = _lru_scene_cache.size() - target
	if overflow > 0:
		var keys_by_age: Array[String] = []
		for k_v: Variant in _lru_scene_cache.keys():
			var ks: String = str(k_v)
			if not is_lru_entry_pinned(ks):
				keys_by_age.append(ks)
		keys_by_age.sort_custom(func(a: String, b: String) -> bool:
			return int(_lru_timestamps.get(a, 0)) < int(_lru_timestamps.get(b, 0))
		)
		var to_drop: int = mini(overflow, keys_by_age.size())
		for i: int in range(to_drop):
			_evict_lru_key(keys_by_age[i], trim_shared_cache)
			dropped += 1
	# Bound process-wide shared static scene cache on final post-boot trim (preserve dedup mid-boot).
	if trim_shared_cache:
		while _shared_static_scene_cache.size() > target:
			var oldest_k: String = ""
			var oldest_g: int = 0x7FFFFFFFFFFFFFFF
			for k_v: Variant in _shared_static_scene_cache.keys():
				var ks: String = str(k_v)
				var g: int = int(_shared_static_lru_ts.get(ks, 0))
				if g < oldest_g:
					oldest_g = g
					oldest_k = ks
			if oldest_k.is_empty():
				break
			_shared_static_evict(oldest_k)
	# Also prune any orphaned atlas bundles, raw GLB byte buffers, or prepared visuals not in LRU.
	_prepared_visuals.clear()
	_glb_bytes_cache.clear()
	for bk_v: Variant in _atlas_bundle_cache.keys():
		var bk: String = str(bk_v)
		if not _lru_scene_cache.has(bk):
			_atlas_bundle_cache.erase(bk)
	return dropped


func clear_prepared_visuals() -> void:
	_prepared_visuals.clear()
	_glb_bytes_cache.clear()


func trim_non_static_lru() -> int:
	var dropped: int = 0
	for k_v: Variant in _lru_scene_cache.keys():
		var ks: String = str(k_v)
		var rec: Dictionary = _lru_scene_cache[ks] as Dictionary
		if not bool(rec.get("pre_normalized_static", false)):
			_evict_lru_key(ks)
			dropped += 1
	_prepared_visuals.clear()
	_glb_bytes_cache.clear()
	return dropped


func get_hydration_counts() -> Dictionary:
	return _hydration_counts.duplicate(true)


func clear_cache() -> void:
	_wait_for_visual_loads(_visual_loads)
	_prepared_visuals.clear()
	# Reassign (never .clear()) because _catalog_manifest / _full_registry reference shared static dicts.
	_catalog_manifest = {}
	_manifest_loaded = false
	_full_registry = {}
	_full_registry_loaded = false
	_baked_index.clear()
	_baked_index_built = false
	_lru_generation = 0
	_lru_estimated_vram_bytes = 0
	_lru_vram_bytes_by_key.clear()
	_lru_pinned_keys.clear()
	_lru_timestamps.clear()
	_lru_scene_cache.clear()
	_cache_hits = 0
	_cache_misses = 0
	_evictions = 0
	_lru_byte_evictions = 0
	_lru_hysteresis_sweeps = 0
	_fallback_resolves = 0
	_meta_cache.clear()
	_glb_bytes_cache.clear()
	_packed_scene_cache.clear()
	_atlas_bundle_cache.clear()
	_sibling_texture_cache.clear()
	_static_material_cache.clear()
	_lru_material_keys.clear()
	_material_key_owners.clear()
	_lru_sibling_keys.clear()
	_sibling_key_owners.clear()
	_trimesh_collider_cache.clear()
	_shader_material_template_hits = 0
	_shader_material_template_misses = 0
	_vram_albedo_ctex_loads = 0
	_raw_albedo_png_loads = 0
	_collider_lod2_hits = 0
	_collider_convex_fallbacks = 0
	_collider_box_fallbacks = 0
	_voxel_shader = null
	_voxel_cutout_shader = null
	_voxel_translucent_shader = null
	_glass_shader = null
	_glass_fast_shader = null
	_tracked_glass_materials.clear()
	_eye_mat_id_tex = null
	_luminous_eye_mat_id_tex = null
	_white_albedo_ao_tex = null
	_shared_vcolor_fallback_mat = null
	_actor_foot_contact_tex = null
	_hydration_counts = {
		"catalog": 0,
		"m1_samples": 0,
		"spike": 0,
		"fallback": 0,
	}
	_strict_rejections.clear()
	_fallback_entries_log.clear()
	_character_v2_hydrated_count = 0
	_released_hierarchy_count = 0
	_released_material_count = 0
	# Queued async requests survive; their resources simply reload.
	_hydration_stats = _fresh_hydration_stats()
	_lru_last_pump.clear()


func get_voxel_shader_for_pass(pass_mode: String = "opaque") -> Shader:
	var mode: String = pass_mode.strip_edges().to_lower()
	if mode == "translucent" or mode == "blend":
		return _get_voxel_translucent_shader()
	if mode == "cutout" or mode == "mask" or mode == "alpha_cutout":
		return _get_voxel_cutout_shader()
	return _get_voxel_shader()


func get_glass_shader_for_tier(tier: String = "") -> Shader:
	var eff_tier: String = tier if not tier.strip_edges().is_empty() else _quality_tier_name
	if uses_fast_glass_shader_for_tier(eff_tier):
		return _get_glass_fast_shader()
	return _get_glass_ultra_shader()


static func _is_glass_shader_material(sm: ShaderMaterial) -> bool:
	if sm == null or sm.shader == null:
		return false
	var spath: String = sm.shader.resource_path
	return spath == GLASS_SHADER_PATH or spath == GLASS_FAST_SHADER_PATH


func _track_glass_material(sm: ShaderMaterial) -> void:
	if sm == null:
		return
	var target_id: int = sm.get_instance_id()
	var kept: Array[WeakRef] = []
	var found: bool = false
	for wr: WeakRef in _tracked_glass_materials:
		var obj: Object = wr.get_ref()
		if obj != null and obj is ShaderMaterial:
			kept.append(wr)
			if obj.get_instance_id() == target_id:
				found = true
	if not found:
		kept.append(weakref(sm))
	_tracked_glass_materials = kept


func apply_glass_shader_tier(sm: ShaderMaterial, tier: String = "") -> bool:
	if sm == null:
		return false
	var eff_tier: String = tier if not tier.strip_edges().is_empty() else _quality_tier_name
	var target_shader: Shader = get_glass_shader_for_tier(eff_tier)
	if target_shader == null:
		return false
	if sm.shader != target_shader:
		sm.shader = target_shader
	sm.set_shader_parameter("quality_tier", quality_tier_to_int(eff_tier))
	_track_glass_material(sm)
	return true


func create_glass_shader_material(params: Dictionary = {}, tier: String = "") -> ShaderMaterial:
	var sm: ShaderMaterial = ShaderMaterial.new()
	apply_glass_shader_tier(sm, tier)
	for k_v: Variant in params.keys():
		var k: String = str(k_v)
		if k != "quality_tier":
			sm.set_shader_parameter(k, params[k_v])
	return sm


func sync_glass_materials_in_tree(root_node: Node, tier: String = "") -> int:
	if root_node == null or not is_instance_valid(root_node):
		return 0
	var eff_tier: String = tier if not tier.strip_edges().is_empty() else _quality_tier_name
	var updated: int = 0
	var seen: Dictionary = {}
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var mats: Array[Material] = []
			if mi.material_override != null:
				mats.append(mi.material_override)
			if mi.mesh != null:
				for s_idx: int in range(mi.mesh.get_surface_count()):
					var mo: Material = mi.get_surface_override_material(s_idx)
					if mo != null:
						mats.append(mo)
					var mm: Material = mi.mesh.surface_get_material(s_idx)
					if mm != null:
						mats.append(mm)
			for m: Material in mats:
				if m is ShaderMaterial:
					var sm: ShaderMaterial = m as ShaderMaterial
					var sid: int = sm.get_instance_id()
					if not seen.has(sid) and _is_glass_shader_material(sm):
						seen[sid] = true
						if apply_glass_shader_tier(sm, eff_tier):
							updated += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return updated


func _refresh_tracked_glass_materials() -> void:
	var target_shader: Shader = get_glass_shader_for_tier(_quality_tier_name)
	if target_shader == null:
		return
	var kept: Array[WeakRef] = []
	for wr: WeakRef in _tracked_glass_materials:
		var obj: Object = wr.get_ref()
		if obj != null and obj is ShaderMaterial:
			var sm: ShaderMaterial = obj as ShaderMaterial
			if sm.shader != target_shader:
				sm.shader = target_shader
			sm.set_shader_parameter("quality_tier", _quality_tier_int)
			kept.append(wr)
	_tracked_glass_materials = kept
	for mk_v: Variant in _static_material_cache.keys():
		var mat_v: Variant = _static_material_cache[mk_v]
		if mat_v is ShaderMaterial:
			var csm: ShaderMaterial = mat_v as ShaderMaterial
			if _is_glass_shader_material(csm):
				if csm.shader != target_shader:
					csm.shader = target_shader
				csm.set_shader_parameter("quality_tier", _quality_tier_int)


func extract_multimesh_parts(entry_id: String, opts: Dictionary = {}) -> Dictionary:
	var extract_opts: Dictionary = opts.duplicate(true)
	extract_opts["collision"] = false
	extract_opts["as_creature"] = false
	if not extract_opts.has("node_name"):
		extract_opts["node_name"] = "MMExtract_%s" % entry_id
	var hres: Dictionary = hydrate_asset(entry_id, null, Transform3D.IDENTITY, extract_opts)
	var parts: Array[Dictionary] = []
	var root_node: Node3D = hres.get("node", null) as Node3D
	if root_node != null:
		_collect_visible_multimesh_parts(root_node, Transform3D.IDENTITY, parts)
		root_node.free()
	return {
		"ok": bool(hres.get("ok", false)),
		"entry_id": str(hres.get("entry_id", entry_id)),
		"hydrated_from": str(hres.get("hydrated_from", "fallback")),
		"bounds": hres.get("bounds", AABB()),
		"parts": parts,
		"material_summary": hres.get("material_summary", {}),
		"glb_path": str(hres.get("glb_path", "")),
		"meta_path": str(hres.get("meta_path", "")),
	}


func _collect_visible_multimesh_parts(
	node: Node,
	acc_xform: Transform3D,
	out_parts: Array[Dictionary]
) -> void:
	var cur_xform: Transform3D = acc_xform
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if not n3.visible:
			return
		cur_xform = acc_xform * n3.transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var mesh_out: Mesh = mi.mesh
			var sc: int = mesh_out.get_surface_count()
			var needs_dup: bool = false
			for s_idx: int in range(sc):
				var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
				if active_mat != null and active_mat != mesh_out.surface_get_material(s_idx):
					needs_dup = true
					break
			if needs_dup:
				var dup_mesh: Mesh = mesh_out.duplicate(false) as Mesh
				if dup_mesh != null:
					for s_idx: int in range(sc):
						var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
						if active_mat != null:
							dup_mesh.surface_set_material(s_idx, active_mat)
					mesh_out = dup_mesh
			out_parts.append({
				"name": mi.name,
				"mesh": mesh_out,
				"local_xform": cur_xform,
			})
	for child: Node in node.get_children():
		_collect_visible_multimesh_parts(child, cur_xform, out_parts)


func hydrate_asset(
	entry_id: String,
	parent: Node3D,
	xform: Transform3D,
	opts: Dictionary = {}
) -> Dictionary:
	var clean_id: String = AssetIds.resolve_canonical_asset_id(entry_id.strip_edges())
	if clean_id.is_empty():
		return {
			"ok": false,
			"entry_id": "",
			"hydrated_from": "fallback",
			"node": null,
			"meta": {},
			"bounds": AABB(),
			"fluid_containers": [],
			"fluid_sources": [],
			"hydro_rotors": [],
			"interactables": [],
			"kinetic_parts": [],
			"animator": null,
			"eye_sockets": [],
			"eye_materials": [],
			"lod_nodes": {0: [], 1: [], 2: []},
			"error": "empty_entry_id",
		}

	var as_creature: bool = bool(opts.get("as_creature", false))
	var is_character_v2_asset: bool = bool(opts.get("character_v2_asset", false))
	var forbid_temp_fallback: bool = (
		bool(opts.get("forbid_temp_fallback", opts.get("strict_no_fallback", false)))
		or (_production_strict_character_assets and is_character_v2_asset and not bool(opts.get("allow_temp_fallback", false)))
	)
	var allow_registry_fallback: bool = not forbid_temp_fallback and bool(opts.get("allow_registry_fallback", true))
	_ensure_manifests_and_registry_loaded(false)

	var resolved: Dictionary = _resolve_asset_paths(clean_id, opts, allow_registry_fallback)
	if resolved.has("excluded_route"):
		return {"ok": false, "error": "not_world_mesh", "worldBakeRoute": resolved.excluded_route,
			"entry_id": clean_id, "node": null, "glb_path": "", "meta_path": "", "hydrated_from": "excluded"}
	var hydrated_from: String = str(resolved.get("source", "fallback"))
	var glb_path: String = str(resolved.get("glb_path", ""))
	var meta_path: String = str(resolved.get("meta_path", ""))
	var fallback_resolved: bool = bool(resolved.get("fallback_resolved", false))
	var resolved_entry_id: String = str(resolved.get("resolved_entry_id", clean_id))
	var prepared: Dictionary = _prepared_visuals.get(glb_path, {})
	var meta: Dictionary = prepared.get("meta", {}) if prepared.get("meta_path") == meta_path else {}
	if meta.is_empty() and not meta_path.is_empty():
		meta = _load_meta_json(meta_path)

	var asset_root: Node3D = Node3D.new()
	asset_root.name = _sanitize_node_name(str(opts.get("node_name", clean_id)))
	asset_root.transform = xform
	asset_root.set_meta("entry_id", clean_id)
	asset_root.set_meta("glb_path", glb_path)
	asset_root.set_meta("meta_path", meta_path)
	if fallback_resolved:
		asset_root.set_meta("fallback_resolved", true)
		asset_root.set_meta("fallback_resolved_id", resolved_entry_id)

	var visual_node: Node3D = null
	var atlas_bundle: Dictionary = {}
	var shares_cached_meshes: bool = false
	var pre_normalized_summary: Dictionary = {}
	var is_pre_normalized: bool = false
	if hydrated_from != "fallback" and not glb_path.is_empty():
		var inst_ctx: Dictionary = _instantiate_glb_with_context(glb_path, resolved_entry_id, meta, as_creature)
		visual_node = inst_ctx.get("node", null) as Node3D
		atlas_bundle = inst_ctx.get("atlas_bundle", {}) as Dictionary
		shares_cached_meshes = bool(inst_ctx.get("shares_cached_meshes", false))
		is_pre_normalized = bool(inst_ctx.get("pre_normalized", false))
		if is_pre_normalized and inst_ctx.get("material_summary", null) is Dictionary:
			pre_normalized_summary = inst_ctx["material_summary"] as Dictionary
		if visual_node == null:
			hydrated_from = "fallback"
			fallback_resolved = false
			resolved_entry_id = clean_id
			is_pre_normalized = false
		elif fallback_resolved:
			_fallback_resolves += 1

	var fallback_size: Vector3 = _extract_fallback_size(opts, meta, as_creature)
	if visual_node == null:
		if forbid_temp_fallback:
			asset_root.free()
			var rej: Dictionary = {
				"entry_id": clean_id,
				"reason": "missing_formal_asset",
				"glb_path": glb_path,
				"character_v2_asset": is_character_v2_asset,
			}
			_strict_rejections.append(rej)
			return {
				"ok": false,
				"entry_id": clean_id,
				"hydrated_from": "missing_formal_asset",
				"used_temp_fallback": false,
				"strict_rejected": true,
				"node": null,
				"meta": meta.duplicate(true),
				"bounds": AABB(),
				"fluid_containers": [],
				"fluid_sources": [],
				"hydro_rotors": [],
				"interactables": [],
				"kinetic_parts": [],
				"animator": null,
				"eye_sockets": [],
				"eye_materials": [],
				"wearable_fitter": null,
				"lod_nodes": {0: [], 1: [], 2: []},
				"material_summary": {},
				"glb_path": glb_path,
				"meta_path": meta_path,
				"code": "missing_formal_asset",
				"error": "Strict production mode refused temporary fallback for missing formal asset '%s'" % clean_id,
			}
		hydrated_from = "fallback"
		_fallback_entries_log.append(clean_id)
		if as_creature:
			visual_node = _build_voxel_creature_fallback(clean_id, fallback_size, opts, meta)
		else:
			visual_node = _build_architectural_fallback(clean_id, fallback_size, opts)

	var visual_scale_raw: Variant = opts.get("visual_scale", Vector3.ONE)
	if visual_scale_raw is Vector3:
		visual_node.scale = visual_scale_raw as Vector3
	elif visual_scale_raw is float or visual_scale_raw is int:
		var sv: float = float(visual_scale_raw)
		visual_node.scale = Vector3(sv, sv, sv)

	asset_root.add_child(visual_node)
	var lod_nodes: Dictionary = _configure_lod_visibility(visual_node)
	asset_root.set_meta("lod_nodes", lod_nodes)
	asset_root.set_meta("hydrated_from", hydrated_from)
	_hydration_counts[hydrated_from] = int(_hydration_counts.get(hydrated_from, 0)) + 1

	var bounds: AABB = _resolve_bounds(meta, visual_node, fallback_size)
	var eye_sockets: Array = _extract_eye_sockets(meta, opts, bounds, as_creature)
	var eye_materials: Array[ShaderMaterial] = []
	var material_summary: Dictionary
	if is_pre_normalized and not as_creature and not pre_normalized_summary.is_empty():
		material_summary = pre_normalized_summary.duplicate(true)
	else:
		material_summary = _normalize_materials_and_eyes(
			visual_node,
			meta,
			as_creature,
			eye_sockets,
			eye_materials,
			glb_path,
			clean_id,
			atlas_bundle,
			shares_cached_meshes
		)
	asset_root.set_meta("material_summary", material_summary)

	# Apply per-instance shader parameters (wetness / interact highlight) without duplicating ShaderMaterials.
	if opts.has("instance_wetness") or opts.has("interact_highlight_01") or opts.has("instance_shader_params"):
		var inst_params: Dictionary = {}
		if opts.get("instance_shader_params", null) is Dictionary:
			inst_params = (opts["instance_shader_params"] as Dictionary).duplicate(false)
		if opts.has("instance_wetness"):
			inst_params["instance_wetness"] = clampf(float(opts["instance_wetness"]), 0.0, 1.0)
		if opts.has("interact_highlight_01"):
			inst_params["interact_highlight_01"] = clampf(float(opts["interact_highlight_01"]), 0.0, 1.0)
		if not inst_params.is_empty():
			apply_instance_shader_params(visual_node, inst_params)

	var interior_tier_info: Dictionary = classify_building_interior_tier(clean_id, meta, opts)
	asset_root.set_meta("interior_tier", str(interior_tier_info.get("tier", "non_building")))
	asset_root.set_meta("interior_room_archetype", str(interior_tier_info.get("room_archetype", "")))

	var want_collision: bool = bool(opts.get("collision", true)) and not as_creature and not bool(opts.get("dynamic_body", false))
	var collision_body: StaticBody3D = null
	var collision_mode: String = "none"
	if want_collision:
		collision_body = _build_collision_body(meta, bounds, visual_node, lod_nodes, interior_tier_info, opts, glb_path)
		if collision_body != null:
			collision_mode = str(collision_body.get_meta("collision_mode", "box_list"))
			asset_root.add_child(collision_body)
	asset_root.set_meta("collision_mode", collision_mode)

	var door_portals: Array = _extract_door_portals(clean_id, meta, opts, xform, bounds, interior_tier_info)
	if not door_portals.is_empty():
		asset_root.set_meta("door_portals", door_portals)

	var fluid_containers: Array = _extract_fluid_containers(clean_id, meta, opts, xform, bounds)
	var fluid_sources: Array = _extract_fluid_sources(clean_id, meta, opts, xform)
	var hydro_rotors: Array = _extract_hydro_rotors(clean_id, meta, opts, xform)
	var interactables: Array = _extract_and_tag_interactables(clean_id, asset_root, collision_body, meta, opts, xform, bounds)
	var kinetic_parts: Array = _extract_kinetic_parts(clean_id, asset_root, meta, opts)

	var animator: CreatureAnimator = null
	var actor_foot_decal: Decal = null
	var hero_micro_fill: OmniLight3D = null
	if as_creature:
		animator = _attach_creature_animator(asset_root, clean_id, meta, bounds, opts)
		_apply_actor_figure_ground_rim(visual_node, opts)
		if not bool(opts.get("disable_foot_contact_decal", false)):
			actor_foot_decal = _attach_actor_foot_contact_decal(asset_root, bounds, opts)
		if bool(opts.get("is_hero", opts.get("hero_micro_fill", false))):
			hero_micro_fill = attach_hero_micro_fill(asset_root, opts)

	var wearable_fitter: WearableFitter = null
	var wearables_raw: Variant = opts.get("wearables", [])
	if wearables_raw is Array and not (wearables_raw as Array).is_empty():
		wearable_fitter = _attach_wearables(asset_root, wearables_raw as Array, bounds)

	if parent != null and is_instance_valid(parent):
		parent.add_child(asset_root)

	if is_character_v2_asset:
		_character_v2_hydrated_count += 1
		asset_root.set_meta("character_v2_asset", true)

	return {
		"ok": true,
		"entry_id": clean_id,
		"resolved_entry_id": resolved_entry_id,
		"hydrated_from": hydrated_from,
		"fallback_resolved": fallback_resolved,
		"used_temp_fallback": (hydrated_from == "fallback"),
		"strict_rejected": false,
		"node": asset_root,
		"meta": meta.duplicate(false),
		"bounds": bounds,
		"interior_tier": interior_tier_info,
		"collision_mode": collision_mode,
		"door_portals": door_portals,
		"fluid_containers": fluid_containers,
		"fluid_sources": fluid_sources,
		"hydro_rotors": hydro_rotors,
		"interactables": interactables,
		"kinetic_parts": kinetic_parts,
		"animator": animator,
		"actor_foot_decal": actor_foot_decal,
		"hero_micro_fill": hero_micro_fill,
		"eye_sockets": eye_sockets,
		"eye_materials": eye_materials,
		"wearable_fitter": wearable_fitter,
		"lod_nodes": lod_nodes,
		"material_summary": material_summary,
		"glb_path": glb_path,
		"meta_path": meta_path,
	}


func _register_baked_candidate(entry_id: String, source_name: String, glb_path: String, meta_path: String, fallback_cat: String = "") -> void:
	if entry_id.is_empty() or glb_path.is_empty() or entry_id != AssetIds.resolve_canonical_asset_id(entry_id):
		return
	if _baked_index.has(entry_id):
		return
	var reg_by_id: Dictionary = _full_registry.get("by_id", {}) as Dictionary
	var reg: Dictionary = reg_by_id.get(entry_id, {}) as Dictionary if reg_by_id.has(entry_id) else {}
	if _world_pool.world_mesh_route(entry_id, reg) != WorldPool.WORLD_MESH:
		return
	var cat: String = str(reg.get("category", "")).strip_edges().to_lower()
	if cat.is_empty() or cat == "unknown":
		cat = fallback_cat.strip_edges().to_lower()
	if cat.is_empty():
		cat = "unknown"
	var bounds_arr: Array = reg.get("boundsM", [1.0, 1.0, 1.0]) as Array if (reg.get("boundsM", null) is Array) else [1.0, 1.0, 1.0]
	var tags_arr: Array = reg.get("tags", []) as Array if (reg.get("tags", null) is Array) else []
	_baked_index[entry_id] = {
		"entry_id": entry_id,
		"source": source_name,
		"glb_path": glb_path,
		"meta_path": meta_path,
		"category": cat,
		"culture": str(reg.get("culture", "")).strip_edges().to_lower(),
		"biome": str(reg.get("biome", "")).strip_edges().to_lower(),
		"slot": str(reg.get("slot", "")).strip_edges().to_lower(),
		"room_kit": str(reg.get("roomKit", "")).strip_edges().to_lower(),
		"size_class": str(reg.get("sizeClass", "medium")).strip_edges().to_lower(),
		"bounds_m": bounds_arr,
		"has_fluid_containers": bool(reg.get("hasFluidContainers", false)),
		"has_cloth_parts": bool(reg.get("hasClothParts", false)),
		"tags": tags_arr,
	}


static func _scan_dir_glbs_and_metas_cached(abs_dir: String) -> Dictionary:
	if abs_dir.is_empty():
		return {"ok": false, "glbs": [], "meta_stems": {}}
	var can_cache: bool = OS.get_thread_caller_id() == OS.get_main_thread_id() and _is_cacheable_res_path(abs_dir)
	if can_cache and _shared_dir_scan_cache.has(abs_dir):
		return _shared_dir_scan_cache[abs_dir] as Dictionary
	var da: DirAccess = DirAccess.open(abs_dir)
	if da == null:
		var miss_rec: Dictionary = {"ok": false, "glbs": [], "meta_stems": {}}
		if can_cache:
			_shared_dir_scan_cache[abs_dir] = miss_rec
		return miss_rec
	var glb_names: Array[String] = []
	var meta_stems: Dictionary = {}
	da.list_dir_begin()
	var fname: String = da.get_next()
	while not fname.is_empty():
		if not da.current_is_dir():
			if fname.ends_with(".glb"):
				glb_names.append(fname)
			elif fname.ends_with(".meta.json"):
				meta_stems[fname.substr(0, fname.length() - 10)] = true
		fname = da.get_next()
	da.list_dir_end()
	glb_names.sort()
	var rec: Dictionary = {"ok": true, "glbs": glb_names, "meta_stems": meta_stems}
	if can_cache:
		_shared_dir_scan_cache[abs_dir] = rec
	return rec


func _scan_dir_for_baked_glbs(dir_res_path: String, source_name: String) -> void:
	var abs_dir: String = ProjectSettings.globalize_path(dir_res_path)
	var scan_rec: Dictionary = _scan_dir_glbs_and_metas_cached(abs_dir)
	if not bool(scan_rec.get("ok", false)):
		return
	var glb_names: Array = scan_rec.get("glbs", []) as Array
	var meta_stems: Dictionary = scan_rec.get("meta_stems", {}) as Dictionary
	var alt_meta_stems: Dictionary = {}
	var has_alt_meta_dir: bool = false
	var alt_meta_base: String = ""
	if dir_res_path.ends_with("/glb"):
		alt_meta_base = dir_res_path.get_base_dir().path_join("meta")
		var alt_rec: Dictionary = _scan_dir_glbs_and_metas_cached(ProjectSettings.globalize_path(alt_meta_base))
		if bool(alt_rec.get("ok", false)):
			has_alt_meta_dir = true
			alt_meta_stems = alt_rec.get("meta_stems", {}) as Dictionary
	for fn: String in glb_names:
		var eid: String = fn.get_basename()
		if _baked_index.has(eid):
			continue
		var glb_res: String = dir_res_path.path_join(fn)
		var meta_res: String = ""
		if meta_stems.has(eid):
			meta_res = dir_res_path.path_join("%s.meta.json" % eid)
		elif has_alt_meta_dir and alt_meta_stems.has(eid):
			meta_res = alt_meta_base.path_join("%s.meta.json" % eid)
		_register_baked_candidate(eid, source_name, glb_res, meta_res)


func _rebuild_baked_index(force_disk_scan: bool = false) -> void:
	var cache_key: String = "%s|%s" % [_catalog_manifest_path, _full_registry_path]
	if not force_disk_scan and _shared_baked_index_cache.has(cache_key):
		_baked_index = (_shared_baked_index_cache[cache_key] as Dictionary).duplicate(false)
		_baked_index_built = true
		return

	_baked_index.clear()
	var catalog_populated_from_manifest: bool = false
	# 1. Fast path: populate catalog entries directly from catalog_manifest.json without
	#    scanning 168,000+ sibling PNG/.import files or running 7,700+ stat() syscalls!
	if bool(_catalog_manifest.get("ok", false)):
		var by_id: Dictionary = _catalog_manifest.get("by_id", {}) as Dictionary
		var manifest_sentinel_ok: bool = false
		for k_raw: Variant in by_id.keys():
			var probe_rec: Dictionary = by_id[k_raw] as Dictionary
			var probe_glb: String = str(probe_rec.get("glb_path", ""))
			if not probe_glb.is_empty():
				manifest_sentinel_ok = _path_exists(probe_glb)
				break
		if manifest_sentinel_ok:
			var keys: Array[String] = []
			for k_raw: Variant in by_id.keys():
				keys.append(str(k_raw))
			keys.sort()
			for eid: String in keys:
				var rec: Dictionary = by_id[eid] as Dictionary
				var m_glb: String = str(rec.get("glb_path", ""))
				var m_meta: String = str(rec.get("meta_path", ""))
				if not m_glb.is_empty():
					if m_meta.is_empty():
						m_meta = m_glb.get_basename() + ".meta.json"
					_register_baked_candidate(eid, "catalog", m_glb, m_meta, str(rec.get("category", "")))
			catalog_populated_from_manifest = not _baked_index.is_empty()

	# 2. Scan catalog dir ONLY if manifest was absent/empty or explicit disk refresh was requested.
	if force_disk_scan or not catalog_populated_from_manifest:
		_scan_dir_for_baked_glbs("res://assets/catalog/glb", "catalog")
		_scan_dir_for_baked_glbs("res://assets/catalog", "catalog")
	# Small sample/spike folders have < 30 files total and are always cheap to index.
	_scan_dir_for_baked_glbs("res://assets/m1_samples", "m1_samples")
	_scan_dir_for_baked_glbs("res://assets/spike", "spike")
	_baked_index_built = true
	_shared_baked_index_cache[cache_key] = _baked_index.duplicate(false)


func _bounds_similarity_score(a_bounds: Array, b_bounds: Array) -> int:
	if a_bounds.size() < 3 or b_bounds.size() < 3:
		return 0
	var ax: float = maxf(float(a_bounds[0]), 0.05)
	var ay: float = maxf(float(a_bounds[1]), 0.05)
	var az: float = maxf(float(a_bounds[2]), 0.05)
	var bx: float = maxf(float(b_bounds[0]), 0.05)
	var by: float = maxf(float(b_bounds[1]), 0.05)
	var bz: float = maxf(float(b_bounds[2]), 0.05)
	var dist: float = absf(log(ax / bx)) + absf(log(ay / by)) + absf(log(az / bz))
	return maxi(0, 100 - int(round(dist * 32.0)))


func _find_nearest_baked_fallback(entry_id: String, reg_entry: Dictionary, opts: Dictionary) -> Dictionary:
	if _baked_index.is_empty():
		return {}

	var as_creature: bool = bool(opts.get("as_creature", false))
	var target_cat: String = str(reg_entry.get("category", "unknown")).strip_edges().to_lower()
	if as_creature and not (target_cat in ["creature", "fauna", "pet"]):
		target_cat = "creature"
	var target_culture: String = str(reg_entry.get("culture", "")).strip_edges().to_lower()
	var target_biome: String = str(reg_entry.get("biome", "")).strip_edges().to_lower()
	var target_slot: String = str(reg_entry.get("slot", "")).strip_edges().to_lower()
	var target_rk: String = str(reg_entry.get("roomKit", "")).strip_edges().to_lower()
	var target_size: String = str(reg_entry.get("sizeClass", "medium")).strip_edges().to_lower()
	var target_size_rank: int = int(SIZE_CLASS_RANK.get(target_size, 2))
	var target_bounds: Array = reg_entry.get("boundsM", [1.0, 1.0, 1.0]) as Array if (reg_entry.get("boundsM", null) is Array) else [1.0, 1.0, 1.0]
	var target_fluid: bool = bool(reg_entry.get("hasFluidContainers", false))
	var target_cloth: bool = bool(reg_entry.get("hasClothParts", false))
	var target_tags: Dictionary = {}
	var raw_tags: Variant = reg_entry.get("tags", [])
	if raw_tags is Array:
		for t_raw: Variant in (raw_tags as Array):
			var ts: String = str(t_raw).strip_edges().to_lower()
			if not ts.is_empty():
				target_tags[ts] = true

	var baked_keys: Array[String] = []
	for k_raw: Variant in _baked_index.keys():
		var k_str: String = str(k_raw)
		if k_str != entry_id:
			baked_keys.append(k_str)
	baked_keys.sort()
	if baked_keys.is_empty():
		return {}

	# Tier 1: Exact same category
	var pool: Array[String] = []
	for cid: String in baked_keys:
		var crec: Dictionary = _baked_index[cid] as Dictionary
		if str(crec.get("category", "")) == target_cat:
			pool.append(cid)

	# Tier 2: Semantic category affinity group when exact category is not baked yet
	if pool.is_empty():
		var affinity: Array = CATEGORY_AFFINITY_GROUPS.get(target_cat, []) as Array
		for aff_cat_raw: Variant in affinity:
			var aff_cat: String = str(aff_cat_raw)
			for cid: String in baked_keys:
				var crec: Dictionary = _baked_index[cid] as Dictionary
				if str(crec.get("category", "")) == aff_cat:
					pool.append(cid)
			if not pool.is_empty():
				break

	# Tier 3: Global nearest-size baked GLB (guarantees ZERO placeholder cubes when any GLB is baked)
	if pool.is_empty():
		pool = baked_keys

	var best_id: String = ""
	var best_score: int = -999999
	for cid: String in pool:
		var crec: Dictionary = _baked_index[cid] as Dictionary
		var score: int = 0
		if str(crec.get("category", "")) == target_cat:
			score += 1000
		var c_culture: String = str(crec.get("culture", ""))
		if not target_culture.is_empty() and c_culture == target_culture:
			score += 220
		var c_biome: String = str(crec.get("biome", ""))
		if not target_biome.is_empty() and c_biome == target_biome:
			score += 90
		var c_slot: String = str(crec.get("slot", ""))
		if not target_slot.is_empty() and c_slot == target_slot:
			score += 160
		var c_rk: String = str(crec.get("room_kit", ""))
		if not target_rk.is_empty() and not c_rk.is_empty():
			score += 80 if c_rk == target_rk else 40
		var c_size_rank: int = int(SIZE_CLASS_RANK.get(str(crec.get("size_class", "medium")), 2))
		var size_diff: int = absi(target_size_rank - c_size_rank)
		if size_diff == 0:
			score += 130
		elif size_diff == 1:
			score += 65
		elif size_diff == 2:
			score += 20
		if target_fluid and bool(crec.get("has_fluid_containers", false)):
			score += 60
		if target_cloth and bool(crec.get("has_cloth_parts", false)):
			score += 50
		var shared_tags: int = 0
		var c_tags_raw: Variant = crec.get("tags", [])
		if c_tags_raw is Array and not target_tags.is_empty():
			for ct_raw: Variant in (c_tags_raw as Array):
				if target_tags.has(str(ct_raw).strip_edges().to_lower()):
					shared_tags += 1
		score += mini(shared_tags * 18, 90)
		score += _bounds_similarity_score(target_bounds, crec.get("bounds_m", []) as Array)

		if score > best_score:
			best_score = score
			best_id = cid

	if best_id.is_empty():
		return {}
	return _baked_index[best_id] as Dictionary


func _resolve_asset_paths(entry_id: String, opts: Dictionary, allow_registry_fallback: bool = true) -> Dictionary:
	# Check the canonical route before overrides and validate the actual mesh
	# after resolution. Stale aliases and mislabelled paths cannot switch routes.
	var registry_entry: Dictionary = _full_registry.get("by_id", {}).get(entry_id, {})
	var route := _world_pool.world_mesh_route(entry_id, registry_entry)
	if route != WorldPool.WORLD_MESH:
		return _excluded_asset_paths(route)
	var resolved := _resolve_world_mesh_paths(entry_id, opts, allow_registry_fallback)
	var glb_path: String = resolved.get("glb_path", "")
	var meta_path: String = resolved.get("meta_path", "")
	route = _world_pool.world_mesh_path_route(glb_path)
	if route != WorldPool.WORLD_MESH:
		return _excluded_asset_paths(route)
	if not meta_path.is_empty():
		var metadata := _load_meta_json(meta_path)
		var sidecar_id := str(metadata.get("assetId", metadata.get("entryId", metadata.get("entry_id", metadata.get("id", entry_id)))))
		route = _world_pool.world_mesh_route(sidecar_id, metadata)
		if route != WorldPool.WORLD_MESH:
			return _excluded_asset_paths(route)
	return resolved


func _excluded_asset_paths(route: String) -> Dictionary:
	return {"excluded_route": route, "glb_path": "", "meta_path": "", "source": "excluded"}


func _resolve_world_mesh_paths(entry_id: String, opts: Dictionary, allow_registry_fallback: bool) -> Dictionary:
	var override_glb: String = str(opts.get("glb_path", "")).strip_edges()
	var override_meta: String = str(opts.get("meta_path", "")).strip_edges()
	if not override_glb.is_empty() and _formal_glb_exists(override_glb):
		var inferred_source: String = "catalog"
		if override_glb.contains("/m1_samples/"):
			inferred_source = "m1_samples"
		elif override_glb.contains("/spike/"):
			inferred_source = "spike"
		if override_meta.is_empty():
			var sibling_meta: String = override_glb.get_basename() + ".meta.json"
			if _path_exists(sibling_meta):
				override_meta = sibling_meta
		return {"source": inferred_source, "glb_path": override_glb, "meta_path": override_meta, "fallback_resolved": false, "resolved_entry_id": entry_id}

	# 1. Check loaded catalog_manifest.json entry mapping first
	if bool(_catalog_manifest.get("ok", false)):
		var by_id: Dictionary = _catalog_manifest.get("by_id", {}) as Dictionary
		if by_id.has(entry_id):
			var rec: Dictionary = by_id[entry_id] as Dictionary
			var m_glb: String = str(rec.get("glb_path", ""))
			var m_meta: String = str(rec.get("meta_path", ""))
			if not m_glb.is_empty() and _formal_glb_exists(m_glb):
				if m_meta.is_empty():
					var cand_meta: String = m_glb.get_basename() + ".meta.json"
					if _path_exists(cand_meta):
						m_meta = cand_meta
				return {"source": "catalog", "glb_path": m_glb, "meta_path": m_meta, "fallback_resolved": false, "resolved_entry_id": entry_id}

	# 2. Check full_catalog_registry.json direct on-disk glbRelPath (res://assets/catalog/<id>.glb)
	var reg_by_id: Dictionary = _full_registry.get("by_id", {}) as Dictionary
	if reg_by_id.has(entry_id):
		var reg_entry: Dictionary = reg_by_id[entry_id] as Dictionary
		var reg_glb: String = str(reg_entry.get("glbRelPath", "")).strip_edges()
		if not reg_glb.is_empty() and _formal_glb_exists(reg_glb):
			var reg_meta: String = str(reg_entry.get("metaRelPath", "")).strip_edges()
			if reg_meta.is_empty() or not _path_exists(reg_meta):
				var sib_meta: String = reg_glb.get_basename() + ".meta.json"
				reg_meta = sib_meta if _path_exists(sib_meta) else ""
			_register_baked_candidate(entry_id, "catalog", reg_glb, reg_meta)
			return {"source": "catalog", "glb_path": reg_glb, "meta_path": reg_meta, "fallback_resolved": false, "resolved_entry_id": entry_id}

	# 3. Check standard search directories in strict priority order
	for src_spec: Variant in SEARCH_SOURCES:
		var spec: Dictionary = src_spec as Dictionary
		var src_name: String = str(spec["source"])
		var dir_path: String = str(spec["dir"])
		var cand_glb: String = dir_path.path_join("%s.glb" % entry_id)
		var cand_meta: String = dir_path.path_join("%s.meta.json" % entry_id)
		if _formal_glb_exists(cand_glb):
			_register_baked_candidate(entry_id, src_name, cand_glb, cand_meta if _path_exists(cand_meta) else "")
			return {
				"source": src_name,
				"glb_path": cand_glb,
				"meta_path": cand_meta if _path_exists(cand_meta) else "",
				"fallback_resolved": false,
				"resolved_entry_id": entry_id,
			}
		var nested_glb: String = dir_path.path_join(entry_id).path_join("model.glb")
		if _formal_glb_exists(nested_glb):
			var nested_meta: String = dir_path.path_join(entry_id).path_join("meta.json")
			var eff_meta: String = nested_meta if _path_exists(nested_meta) else (cand_meta if _path_exists(cand_meta) else "")
			_register_baked_candidate(entry_id, src_name, nested_glb, eff_meta)
			return {
				"source": src_name,
				"glb_path": nested_glb,
				"meta_path": eff_meta,
				"fallback_resolved": false,
				"resolved_entry_id": entry_id,
			}

	# 4. Unbaked registry entry -> deterministic nearest same-category + matching-culture/size baked GLB
	if allow_registry_fallback and reg_by_id.has(entry_id):
		if not _baked_index_built:
			_rebuild_baked_index()
		var reg_entry: Dictionary = reg_by_id[entry_id] as Dictionary
		var nearest: Dictionary = _find_nearest_baked_fallback(entry_id, reg_entry, opts)
		if not nearest.is_empty():
			return {
				"source": "catalog_fallback",
				"glb_path": str(nearest.get("glb_path", "")),
				"meta_path": str(nearest.get("meta_path", "")),
				"fallback_resolved": true,
				"resolved_entry_id": str(nearest.get("entry_id", entry_id)),
				"resolved_category": str(nearest.get("category", "")),
				"requested_category": str(reg_entry.get("category", "")),
			}

	# 5. Check if standalone meta exists without GLB
	for src_spec: Variant in SEARCH_SOURCES:
		var dir_path: String = str((src_spec as Dictionary)["dir"])
		var cand_meta: String = dir_path.path_join("%s.meta.json" % entry_id)
		if _path_exists(cand_meta):
			return {"source": "fallback", "glb_path": "", "meta_path": cand_meta, "fallback_resolved": false, "resolved_entry_id": entry_id}

	return {"source": "fallback", "glb_path": "", "meta_path": "", "fallback_resolved": false, "resolved_entry_id": entry_id}


func _formal_glb_exists(path: String) -> bool:
	return _path_exists(path) or ResourceLoader.exists(path, "PackedScene")


func _path_exists(res_path: String) -> bool:
	if res_path.is_empty():
		return false
	if _cached_file_exists(res_path):
		return true
	if res_path.begins_with("res://") or res_path.begins_with("user://"):
		return false
	var abs_path: String = ProjectSettings.globalize_path(res_path)
	return _cached_file_exists(abs_path)


func _load_meta_json(meta_path: String) -> Dictionary:
	if meta_path.is_empty():
		return {}
	if _meta_cache.has(meta_path):
		return _meta_cache[meta_path] as Dictionary
	var parsed_dict: Dictionary = _load_meta_json_with_reader(_asset_reader, meta_path)
	if not parsed_dict.is_empty():
		_meta_cache[meta_path] = parsed_dict
	return parsed_dict


static func _load_meta_json_with_reader(asset_reader: SeedAssetReader, meta_path: String) -> Dictionary:
	if meta_path.is_empty():
		return {}
	var raw_bytes: PackedByteArray = asset_reader.read_pck_bytes(meta_path)
	if raw_bytes.is_empty():
		var abs_path: String = ProjectSettings.globalize_path(meta_path)
		if _cached_file_exists(abs_path):
			raw_bytes = FileAccess.get_file_as_bytes(abs_path)
	if raw_bytes.is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(raw_bytes.get_string_from_utf8())
	if parsed is Dictionary:
		return parsed as Dictionary
	return {}


## True once the exact asset can be hydrated from the prepared visual or the
## normal missing-asset path. The caller retries while preparation is in flight.
func prepare_visual_asset(entry_id: String) -> bool:
	entry_id = AssetIds.resolve_canonical_asset_id(entry_id.strip_edges())
	_collect_visual_preparations()
	_ensure_manifests_and_registry_loaded(false)
	var resolved := _resolve_asset_paths(entry_id, {}, false)
	var path := str(resolved.get("glb_path", ""))
	if path.is_empty() or _lru_scene_cache.has(path) or _prepared_visuals.has(path):
		return true
	if _visual_loads.has(path) or _visual_loads.size() >= MAX_VISUAL_LOADS:
		return false
	if not _path_exists(path):
		if ResourceLoader.exists(path, "PackedScene") \
				and ResourceLoader.load_threaded_request(path, "PackedScene") == OK:
			_visual_loads[path] = null
			return false
		return true
	_ensure_tiny_atlas_placeholders()
	var job := _VisualPrepTask.new()
	job.path = path
	job.entry_id = entry_id
	job.meta_path = str(resolved.get("meta_path", ""))
	job.tiny_cov_png = _tiny_opaque_cov_png
	job.tiny_ao4_png = _tiny_zero_ao4_png
	job.task_id = WorkerThreadPool.add_task(
		SeedAssetHydrator._prepare_runtime_visual_task.bind(job),
		false,
		"SeedAssetHydrator:" + entry_id
	)
	if job.task_id < 0:
		return true
	_visual_loads[path] = job
	return false


func _collect_visual_preparations() -> void:
	for path: String in _visual_loads.keys():
		var slot: Variant = _visual_loads[path]
		var prepared: Dictionary = {}
		if slot is _VisualPrepTask:
			var job: _VisualPrepTask = slot as _VisualPrepTask
			if not WorkerThreadPool.is_task_completed(job.task_id):
				continue
			WorkerThreadPool.wait_for_task_completion(job.task_id)
			job.task_id = -1
			prepared = job.result
			for tex_k: Variant in job.sibling_textures.keys():
				if not _sibling_texture_cache.has(tex_k):
					_sibling_texture_cache[tex_k] = job.sibling_textures[tex_k]
		else:
			if ResourceLoader.load_threaded_get_status(path) == ResourceLoader.THREAD_LOAD_IN_PROGRESS:
				continue
			prepared = {"packed_scene": ResourceLoader.load_threaded_get(path)}
		_visual_loads.erase(path)
		if not _lru_scene_cache.has(path):
			if _prepared_visuals.size() >= MAX_PREPARED_VISUALS:
				_prepared_visuals.erase(_prepared_visuals.keys()[0])
			_prepared_visuals[path] = prepared


static func _wait_for_visual_loads(active: Dictionary) -> void:
	for path: String in active.keys():
		var slot: Variant = active[path]
		if slot is _VisualPrepTask:
			var job: _VisualPrepTask = slot as _VisualPrepTask
			job.cancelled = true
			if job.task_id >= 0:
				WorkerThreadPool.wait_for_task_completion(job.task_id)
				job.task_id = -1
		else:
			ResourceLoader.load_threaded_get(path)
	active.clear()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE and not _visual_loads.is_empty():
		SeedAssetHydrator._wait_for_visual_loads(_visual_loads)


static func _prepare_runtime_visual_task(job: _VisualPrepTask) -> void:
	if job == null or job.cancelled:
		return
	# Worker uses a lightweight SeedAssetReader and local texture dict (zero
	# throwaway SeedAssetHydrator allocation and zero shared mutable state).
	var asset_reader := SeedAssetReader.new()
	var decoded := _decode_visual_glb_with_reader(asset_reader, job.path, job.tiny_cov_png, job.tiny_ao4_png)
	if job.cancelled:
		return
	var state: GLTFState = decoded.get("state")
	var meta := _load_meta_json_with_reader(asset_reader, job.meta_path)
	if job.cancelled:
		return
	decoded["atlas_bundle"] = _build_atlas_bundle_with_reader(
		job.path,
		job.entry_id,
		state,
		meta,
		asset_reader,
		job.sibling_textures
	)
	decoded["entry_id"] = job.entry_id
	decoded["meta_path"] = job.meta_path
	decoded["meta"] = meta
	if state == null and ResourceLoader.exists(job.path, "PackedScene"):
		decoded["packed_scene"] = ResourceLoader.load(job.path, "PackedScene")
	job.result = decoded


## Batch-prewarms a list of entry_ids in parallel across WorkerThreadPool threads:
## pure CPU/IO disk read + redundant atlas PNG stripping + meta.json parsing ONLY
## (ZERO RenderingServer / GLTFDocument calls on workers -> 100% thread-safe on
## headless DummyTextureStorage, Vulkan, Metal, and D3D12, with zero GLTFState spike!).
func prewarm_assets_parallel(entry_ids: Array) -> Dictionary:
	_ensure_manifests_and_registry_loaded()
	_ensure_tiny_atlas_placeholders()
	var seen_paths: Dictionary = {}
	var jobs: Array[Dictionary] = []
	for eid_v: Variant in entry_ids:
		var eid: String = str(eid_v).strip_edges()
		if eid.is_empty():
			continue
		var resolved: Dictionary = _resolve_asset_paths(eid, {}, true)
		var gpath: String = str(resolved.get("glb_path", ""))
		if gpath.is_empty() or seen_paths.has(gpath):
			continue
		if _lru_scene_cache.has(gpath) or _shared_static_scene_cache.has(gpath) or _prepared_visuals.has(gpath):
			continue
		if not _path_exists(gpath):
			continue
		seen_paths[gpath] = true
		jobs.append({
			"entry_id": str(resolved.get("resolved_entry_id", eid)),
			"glb_path": gpath,
			"meta_path": str(resolved.get("meta_path", "")),
		})
	if jobs.is_empty():
		return {"ok": true, "prewarmed": 0, "ms": 0.0}
	var t0_us: int = Time.get_ticks_usec()
	var results: Array = []
	results.resize(jobs.size())
	var cov_bytes: PackedByteArray = _tiny_opaque_cov_png
	var ao4_bytes: PackedByteArray = _tiny_zero_ao4_png
	var worker_fn := func(idx: int) -> void:
		var j: Dictionary = jobs[idx]
		var reader := SeedAssetReader.new()
		var gp: String = str(j["glb_path"])
		var raw_bytes: PackedByteArray = reader.read_pck_bytes(gp)
		if raw_bytes.is_empty():
			var abs_p: String = ProjectSettings.globalize_path(gp)
			if FileAccess.file_exists(abs_p):
				raw_bytes = FileAccess.get_file_as_bytes(abs_p)
		if raw_bytes.is_empty() or not reader.validate_asset_bytes(raw_bytes, "glb").get("ok", false):
			return
		var stripped: PackedByteArray = _strip_redundant_atlas_pngs_from_glb(raw_bytes, cov_bytes, ao4_bytes)
		var meta_path_j: String = str(j["meta_path"])
		var meta_d: Dictionary = _load_meta_json_with_reader(reader, meta_path_j) if not meta_path_j.is_empty() else {}
		results[idx] = {
			"stripped_bytes": stripped,
			"entry_id": str(j["entry_id"]),
			"meta_path": meta_path_j,
			"meta": meta_d,
		}
	var gid: int = WorkerThreadPool.add_group_task(worker_fn, jobs.size(), -1, true, "SeedAssetHydratorPrewarm")
	WorkerThreadPool.wait_for_group_task_completion(gid)
	var ready_count: int = 0
	for i: int in range(jobs.size()):
		var res_v: Variant = results[i]
		if res_v is Dictionary and not (res_v as Dictionary).is_empty():
			var gp: String = str(jobs[i]["glb_path"])
			_prepared_visuals[gp] = res_v as Dictionary
			var mp: String = str(jobs[i]["meta_path"])
			var md_v: Variant = (res_v as Dictionary).get("meta", null)
			if not mp.is_empty() and md_v is Dictionary and not (md_v as Dictionary).is_empty() and not _meta_cache.has(mp):
				_meta_cache[mp] = md_v as Dictionary
			ready_count += 1
	return {
		"ok": true,
		"prewarmed": ready_count,
		"requested": jobs.size(),
		"ms": snappedf(float(Time.get_ticks_usec() - t0_us) / 1000.0, 0.1),
	}


func _decode_visual_glb(glb_path: String) -> Dictionary:
	_ensure_tiny_atlas_placeholders()
	return _decode_visual_glb_with_reader(_asset_reader, glb_path, _tiny_opaque_cov_png, _tiny_zero_ao4_png)


static func _decode_visual_glb_with_reader(
	asset_reader: SeedAssetReader,
	glb_path: String,
	tiny_cov_png: PackedByteArray = PackedByteArray(),
	tiny_ao4_png: PackedByteArray = PackedByteArray()
) -> Dictionary:
	var raw_bytes := asset_reader.read_pck_bytes(glb_path)
	if raw_bytes.is_empty():
		var abs_path := ProjectSettings.globalize_path(glb_path)
		if _cached_file_exists(abs_path):
			raw_bytes = FileAccess.get_file_as_bytes(abs_path)
	if raw_bytes.is_empty() or not asset_reader.validate_asset_bytes(raw_bytes, "glb").get("ok", false):
		return {}
	if not tiny_cov_png.is_empty() and not tiny_ao4_png.is_empty():
		raw_bytes = _strip_redundant_atlas_pngs_from_glb(raw_bytes, tiny_cov_png, tiny_ao4_png)
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	var base_dir := ProjectSettings.globalize_path(glb_path.get_base_dir())
	var err := document.append_from_buffer(raw_bytes, base_dir, state)
	if err != OK:
		var abs_glb := ProjectSettings.globalize_path(glb_path)
		if _cached_file_exists(abs_glb):
			state = GLTFState.new()
			err = document.append_from_file(abs_glb, state)
	return {"document": document, "state": state} if err == OK else {}


func _instantiate_glb_runtime(glb_path: String) -> Node3D:
	var res: Dictionary = _instantiate_glb_with_context(glb_path, glb_path.get_file().get_basename(), {})
	return res.get("node", null) as Node3D


func _lru_touch(cache_key: String) -> void:
	if cache_key.is_empty():
		return
	_lru_generation += 1
	_lru_timestamps[cache_key] = _lru_generation


func _get_excluded_placeholder_rids() -> Dictionary:
	var excluded: Dictionary = {}
	for tex: Texture2D in [
		_shared_opaque_cov_tex,
		_shared_zero_ao4_tex,
		_white_albedo_ao_tex,
		_eye_mat_id_tex,
		_luminous_eye_mat_id_tex,
	]:
		if tex != null:
			var rid_id: int = tex.get_rid().get_id()
			excluded[rid_id if rid_id != 0 else tex.get_instance_id()] = true
	return excluded


func _estimate_asset_vram_bytes(root_node: Node, atlas_bundle: Dictionary) -> int:
	var extra_texs: Array = []
	var pages_v: Variant = atlas_bundle.get("pages", null)
	if pages_v is Dictionary:
		for p_rec_v: Variant in (pages_v as Dictionary).values():
			if not (p_rec_v is Dictionary):
				continue
			var p_rec: Dictionary = p_rec_v as Dictionary
			for ch_k: String in ["albedo_ao", "mat_rg8_ba", "ao4", "coverage_emissive", "mat_id"]:
				var tv: Variant = p_rec.get(ch_k, null)
				if tv is Texture2D:
					extra_texs.append(tv)
	return SeedAssetReader.estimate_node_vram_bytes(
		root_node,
		extra_texs,
		_get_excluded_placeholder_rids(),
		false
	)


func _register_lru_material_key(cache_key: String, mat_key: String) -> void:
	if cache_key.is_empty() or mat_key.is_empty():
		return
	if not _lru_material_keys.has(cache_key):
		_lru_material_keys[cache_key] = {}
	(_lru_material_keys[cache_key] as Dictionary)[mat_key] = true
	if not _material_key_owners.has(mat_key):
		_material_key_owners[mat_key] = {}
	(_material_key_owners[mat_key] as Dictionary)[cache_key] = true


func _register_lru_sibling_keys(cache_key: String, sib_keys: Variant) -> void:
	if cache_key.is_empty() or not (sib_keys is Array):
		return
	for sk_v: Variant in (sib_keys as Array):
		var sk: String = str(sk_v)
		if sk.is_empty():
			continue
		if not _lru_sibling_keys.has(cache_key):
			_lru_sibling_keys[cache_key] = {}
		(_lru_sibling_keys[cache_key] as Dictionary)[sk] = true
		if not _sibling_key_owners.has(sk):
			_sibling_key_owners[sk] = {}
		(_sibling_key_owners[sk] as Dictionary)[cache_key] = true


func _evict_lru_key(cache_key: String, evict_shared: bool = true) -> void:
	var old_bytes: int = maxi(0, int(_lru_vram_bytes_by_key.get(cache_key, 0)))
	_lru_estimated_vram_bytes = maxi(0, _lru_estimated_vram_bytes - old_bytes)
	_lru_vram_bytes_by_key.erase(cache_key)
	_lru_pinned_keys.erase(cache_key)
	_lru_timestamps.erase(cache_key)
	_lru_scene_cache.erase(cache_key)
	_packed_scene_cache.erase(cache_key)
	_glb_bytes_cache.erase(cache_key)
	_atlas_bundle_cache.erase(cache_key)
	_meta_cache.erase(cache_key.get_basename() + ".meta.json")
	if evict_shared:
		_shared_static_evict(cache_key)

	# Release shared ShaderMaterial/BaseMaterial3D templates whose last LRU owner was evicted.
	if _lru_material_keys.has(cache_key):
		var owned_mats: Dictionary = _lru_material_keys[cache_key] as Dictionary
		_lru_material_keys.erase(cache_key)
		for mk_v: Variant in owned_mats.keys():
			var mk: String = str(mk_v)
			if _material_key_owners.has(mk):
				var owners: Dictionary = _material_key_owners[mk] as Dictionary
				owners.erase(cache_key)
				if owners.is_empty():
					_material_key_owners.erase(mk)
					_static_material_cache.erase(mk)
			else:
				_static_material_cache.erase(mk)
	var mat_keys_to_drop: Array[String] = []
	var token: String = "|%s|" % cache_key
	for mk_raw: Variant in _static_material_cache.keys():
		var mk: String = str(mk_raw)
		if mk.contains(token):
			mat_keys_to_drop.append(mk)
	for mk: String in mat_keys_to_drop:
		_static_material_cache.erase(mk)
		_material_key_owners.erase(mk)

	# Evict associated sibling PNG/VRAM textures cleanly (exact ownership + prefix fallback).
	if _lru_sibling_keys.has(cache_key):
		var owned_sibs: Dictionary = _lru_sibling_keys[cache_key] as Dictionary
		_lru_sibling_keys.erase(cache_key)
		for sk_v: Variant in owned_sibs.keys():
			var sk: String = str(sk_v)
			if _sibling_key_owners.has(sk):
				var s_owners: Dictionary = _sibling_key_owners[sk] as Dictionary
				s_owners.erase(cache_key)
				if s_owners.is_empty():
					_sibling_key_owners.erase(sk)
					_sibling_texture_cache.erase(sk)
			else:
				_sibling_texture_cache.erase(sk)
	var sib_prefix: String = cache_key.get_basename() + "_"
	var sib_drop: Array[String] = []
	for sk_raw: Variant in _sibling_texture_cache.keys():
		var sk: String = str(sk_raw)
		if sk.begins_with(sib_prefix) and not _sibling_key_owners.has(sk):
			sib_drop.append(sk)
	for sk: String in sib_drop:
		_sibling_texture_cache.erase(sk)

	# Evict associated trimesh/convex/compound colliders so physics shapes never leak.
	var tri_prefix: String = cache_key + "|"
	var tri_drop: Array[String] = []
	for tk_raw: Variant in _trimesh_collider_cache.keys():
		var tk: String = str(tk_raw)
		if tk.begins_with(tri_prefix):
			tri_drop.append(tk)
	for tk: String in tri_drop:
		_trimesh_collider_cache.erase(tk)


func _find_oldest_lru_key(skip_pinned: bool = true) -> String:
	var oldest_key: String = ""
	var oldest_gen: int = 0x7FFFFFFFFFFFFFFF
	for k_v: Variant in _lru_scene_cache.keys():
		var k: String = str(k_v)
		if skip_pinned and is_lru_entry_pinned(k):
			continue
		var g: int = int(_lru_timestamps.get(k, 0))
		if g < oldest_gen:
			oldest_gen = g
			oldest_key = k
	return oldest_key


func _evict_oldest_lru_entry(skip_pinned: bool = true) -> bool:
	var oldest: String = _find_oldest_lru_key(skip_pinned)
	if oldest.is_empty():
		return false
	_evict_lru_key(oldest)
	return true


func _enforce_lru_budget() -> void:
	while _lru_scene_cache.size() > _lru_capacity:
		if not _evict_oldest_lru_entry(true):
			break
		_evictions += 1
	if _lru_estimated_vram_bytes > _lru_vram_budget_bytes:
		var low_water: int = get_lru_vram_low_water_bytes()
		_lru_hysteresis_sweeps += 1
		while _lru_estimated_vram_bytes > low_water and not _lru_scene_cache.is_empty():
			if _lru_estimated_vram_bytes <= _lru_vram_budget_bytes and _lru_scene_cache.size() <= 1:
				break
			if not _evict_oldest_lru_entry(true):
				break
			_evictions += 1
			_lru_byte_evictions += 1


func _lru_put(
	cache_key: String,
	packed_scene: PackedScene,
	atlas_bundle: Dictionary,
	pre_normalized_static: bool = false,
	material_summary: Dictionary = {},
	vram_bytes: int = 0
) -> void:
	if cache_key.is_empty() or packed_scene == null:
		return
	var eff_vram_bytes: int = maxi(0, vram_bytes)
	if _lru_scene_cache.has(cache_key):
		var prev_bytes: int = maxi(0, int(_lru_vram_bytes_by_key.get(cache_key, 0)))
		_lru_estimated_vram_bytes = maxi(0, _lru_estimated_vram_bytes - prev_bytes)
	else:
		while _lru_scene_cache.size() >= _lru_capacity and not _lru_scene_cache.is_empty():
			if not _evict_oldest_lru_entry(true):
				break
			_evictions += 1
		if _lru_estimated_vram_bytes + eff_vram_bytes > _lru_vram_budget_bytes and not _lru_scene_cache.is_empty():
			var low_water: int = get_lru_vram_low_water_bytes()
			_lru_hysteresis_sweeps += 1
			while _lru_estimated_vram_bytes + eff_vram_bytes > low_water and not _lru_scene_cache.is_empty():
				if not _evict_oldest_lru_entry(true):
					break
				_evictions += 1
				_lru_byte_evictions += 1
	var rec: Dictionary = {
		"packed_scene": packed_scene,
		"atlas_bundle": atlas_bundle,
		"glb_path": cache_key,
		"pre_normalized_static": pre_normalized_static,
		"material_summary": material_summary,
		"vram_bytes": eff_vram_bytes,
	}
	_lru_scene_cache[cache_key] = rec
	_lru_vram_bytes_by_key[cache_key] = eff_vram_bytes
	_lru_estimated_vram_bytes += eff_vram_bytes
	_register_lru_sibling_keys(cache_key, atlas_bundle.get("sibling_cache_keys", []))
	_lru_touch(cache_key)
	if pre_normalized_static:
		_shared_static_put(cache_key, rec)


func _set_recursive_owner_for_pack(node: Node, root_owner: Node) -> void:
	for child: Node in node.get_children():
		child.owner = root_owner
		_set_recursive_owner_for_pack(child, root_owner)


func _clear_recursive_owner(node: Node) -> void:
	for child: Node in node.get_children():
		child.owner = null
		_clear_recursive_owner(child)


func _pack_node_for_lru_cache(root_node: Node3D) -> PackedScene:
	if root_node == null:
		return null
	_set_recursive_owner_for_pack(root_node, root_node)
	var ps: PackedScene = PackedScene.new()
	var err: Error = ps.pack(root_node)
	_clear_recursive_owner(root_node)
	if err != OK:
		return null
	return ps


func _instantiate_glb_with_context(
	glb_path: String,
	entry_id: String,
	meta: Dictionary,
	as_creature: bool = false
) -> Dictionary:
	# 1. Bounded LRU PackedScene cache fast path (O(1) lookup, zero disk I/O, zero mesh duplication!)
	if _lru_scene_cache.has(glb_path):
		var cached_rec: Dictionary = _lru_scene_cache[glb_path] as Dictionary
		var cached_ps: PackedScene = cached_rec.get("packed_scene", null) as PackedScene
		if cached_ps != null:
			var inst_cached: Node = cached_ps.instantiate()
			if inst_cached is Node3D:
				_cache_hits += 1
				_lru_touch(glb_path)
				var cached_bundle: Dictionary = cached_rec.get("atlas_bundle", {}) as Dictionary
				if cached_bundle.is_empty():
					cached_bundle = _get_or_build_atlas_bundle(glb_path, entry_id, null, meta)
					cached_rec["atlas_bundle"] = cached_bundle
				var is_pre_norm: bool = bool(cached_rec.get("pre_normalized_static", false)) and not as_creature
				return {
					"node": inst_cached as Node3D,
					"atlas_bundle": cached_bundle,
					"shares_cached_meshes": not is_pre_norm,
					"pre_normalized": is_pre_norm,
					"material_summary": cached_rec.get("material_summary", {}) if is_pre_norm else {},
					"cache_hit": true,
				}
			if inst_cached != null:
				inst_cached.free()

	# 1b. Cross-instance process-wide shared static PackedScene pool (eliminates duplicate GLB
	#     decodes & texture copies across PlayerController, Wardrobe1pSync, PropDresser, etc.!).
	if not as_creature:
		var shared_rec: Dictionary = _shared_static_get(glb_path)
		if not shared_rec.is_empty():
			var shared_ps: PackedScene = shared_rec.get("packed_scene", null) as PackedScene
			if shared_ps != null:
				var inst_shared: Node = shared_ps.instantiate()
				if inst_shared is Node3D:
					_cache_misses += 1
					var shared_bundle: Dictionary = shared_rec.get("atlas_bundle", {}) as Dictionary
					var shared_sum: Dictionary = shared_rec.get("material_summary", {}) as Dictionary
					var shared_vram: int = maxi(0, int(shared_rec.get("vram_bytes", 0)))
					if shared_vram == 0:
						shared_vram = _estimate_asset_vram_bytes(inst_shared, shared_bundle)
					_lru_put(glb_path, shared_ps, shared_bundle, true, shared_sum, shared_vram)
					return {
						"node": inst_shared as Node3D,
						"atlas_bundle": shared_bundle,
						"shares_cached_meshes": false,
						"pre_normalized": true,
						"material_summary": shared_sum,
						"cache_hit": false,
					}
				if inst_shared != null:
					inst_shared.free()

	# Cache miss: lazy-load GLB from disk/PCK, normalize materials ONCE BEFORE packing into
	# bounded LRU PackedScene cache so un-normalized GLTF StandardMaterials & duplicate textures
	# are immediately released and all subsequent static instances share immutable ArrayMesh RIDs!
	_cache_misses += 1

	# The same runtime GLB path is used with and without asynchronous preparation.
	var was_prepared := _prepared_visuals.has(glb_path)
	var decoded: Dictionary = _prepared_visuals.get(glb_path, {}) if was_prepared else _decode_visual_glb(glb_path)
	_prepared_visuals.erase(glb_path)
	if decoded.has("stripped_bytes") and not decoded.has("document"):
		var sbytes: PackedByteArray = decoded["stripped_bytes"] as PackedByteArray
		decoded.erase("stripped_bytes")
		if not sbytes.is_empty():
			var d_doc := GLTFDocument.new()
			var d_state := GLTFState.new()
			var d_dir: String = ProjectSettings.globalize_path(glb_path.get_base_dir())
			if d_doc.append_from_buffer(sbytes, d_dir, d_state) == OK:
				decoded["document"] = d_doc
				decoded["state"] = d_state
	var gltf_doc: GLTFDocument = decoded.get("document")
	var gltf_state: GLTFState = decoded.get("state")
	if decoded.has("atlas_bundle") and decoded.get("entry_id") == entry_id and decoded.get("meta") == meta:
		_atlas_bundle_cache[glb_path] = decoded.atlas_bundle
	if gltf_doc != null and gltf_state != null:
		var bundle := _get_or_build_atlas_bundle(glb_path, entry_id, gltf_state, meta)
		var root_node := gltf_doc.generate_scene(gltf_state)
		if root_node is Node3D:
			var r3d: Node3D = root_node as Node3D
			if not as_creature:
				var pre_eye_mats: Array[ShaderMaterial] = []
				var pre_sum: Dictionary = _normalize_materials_and_eyes(
					r3d,
					meta,
					false,
					[],
					pre_eye_mats,
					glb_path,
					entry_id,
					bundle,
					false
				)
				var packed_ps := _pack_node_for_lru_cache(r3d)
				# Store texture-free slim bundle metadata for pre-normalized static assets:
				# ShaderMaterials already hold direct refs to active textures, so keeping full
				# `pages` in _atlas_bundle_cache / LRU leaks ~233 MB of unreferenced textures!
				var slim_bundle: Dictionary = {
					"glb_path": glb_path,
					"has_gltf_state": true,
					"pages": {},
					"semantic_materials_by_name": {},
					"sibling_cache_keys": (bundle.get("sibling_cache_keys", []) as Array).duplicate(),
					"meta_has_eye_cornea": bool(bundle.get("meta_has_eye_cornea", false)),
					"meta_has_eye_luminous": bool(bundle.get("meta_has_eye_luminous", false)),
					"meta_eyelid_color": bundle.get("meta_eyelid_color", null),
				}
				var static_vram: int = _estimate_asset_vram_bytes(r3d, slim_bundle)
				_atlas_bundle_cache[glb_path] = slim_bundle
				if packed_ps != null:
					_lru_put(glb_path, packed_ps, slim_bundle, true, pre_sum, static_vram)
				return {
					"node": r3d,
					"atlas_bundle": slim_bundle,
					"shares_cached_meshes": false,
					"pre_normalized": true,
					"material_summary": pre_sum,
					"cache_hit": false,
				}
			var packed_creature_ps := _pack_node_for_lru_cache(r3d)
			if packed_creature_ps != null:
				var creature_vram: int = _estimate_asset_vram_bytes(r3d, bundle)
				_lru_put(glb_path, packed_creature_ps, bundle, false, {}, creature_vram)
			return {"node": r3d, "atlas_bundle": bundle, "shares_cached_meshes": packed_creature_ps != null, "pre_normalized": false, "cache_hit": false}
		if root_node != null:
			root_node.free()

	# In an export the original GLB can be remapped to an imported PackedScene.
	var ps := decoded.get("packed_scene") as PackedScene
	if ps == null and not decoded.has("packed_scene") and ResourceLoader.exists(glb_path):
		ps = ResourceLoader.load(glb_path) as PackedScene
	if ps != null:
		var ps_bundle := _get_or_build_atlas_bundle(glb_path, entry_id, null, meta)
		var inst := ps.instantiate()
		if inst is Node3D:
			var inst3d: Node3D = inst as Node3D
			if not as_creature:
				var ps_eye_mats: Array[ShaderMaterial] = []
				var ps_sum: Dictionary = _normalize_materials_and_eyes(
					inst3d,
					meta,
					false,
					[],
					ps_eye_mats,
					glb_path,
					entry_id,
					ps_bundle,
					false
				)
				var norm_ps := _pack_node_for_lru_cache(inst3d)
				var ps_vram: int = _estimate_asset_vram_bytes(inst3d, ps_bundle)
				_lru_put(glb_path, norm_ps if norm_ps != null else ps, ps_bundle, norm_ps != null, ps_sum, ps_vram)
				return {
					"node": inst3d,
					"atlas_bundle": ps_bundle,
					"shares_cached_meshes": false,
					"pre_normalized": true,
					"material_summary": ps_sum,
					"cache_hit": false,
				}
			var ps_cr_vram: int = _estimate_asset_vram_bytes(inst3d, ps_bundle)
			_lru_put(glb_path, ps, ps_bundle, false, {}, ps_cr_vram)
			return {"node": inst3d, "atlas_bundle": ps_bundle, "shares_cached_meshes": true, "pre_normalized": false, "cache_hit": false}
		if inst != null:
			inst.free()

	return {"node": null, "atlas_bundle": {}, "shares_cached_meshes": false, "pre_normalized": false, "cache_hit": false}


func _get_or_build_atlas_bundle(
	glb_path: String,
	entry_id: String,
	gltf_state: GLTFState,
	meta: Dictionary
) -> Dictionary:
	if _atlas_bundle_cache.has(glb_path):
		var cached: Dictionary = _atlas_bundle_cache[glb_path] as Dictionary
		if gltf_state == null or bool(cached.get("has_gltf_state", false)):
			return cached
	var built: Dictionary = _build_atlas_bundle_for_glb(glb_path, entry_id, gltf_state, meta)
	_atlas_bundle_cache[glb_path] = built
	return built


func _build_atlas_bundle_for_glb(
	glb_path: String,
	entry_id: String,
	gltf_state: GLTFState,
	meta: Dictionary
) -> Dictionary:
	return _build_atlas_bundle_with_reader(
		glb_path,
		entry_id,
		gltf_state,
		meta,
		_asset_reader,
		_sibling_texture_cache
	)


static func _build_atlas_bundle_with_reader(
	glb_path: String,
	entry_id: String,
	gltf_state: GLTFState,
	meta: Dictionary,
	asset_reader: SeedAssetReader,
	sibling_cache: Dictionary
) -> Dictionary:
	var pages: Dictionary = {}
	var semantic_mats: Dictionary = {}
	var sibling_keys_used: Array[String] = []
	var glb_dir: String = glb_path.get_base_dir()
	var glb_stem: String = glb_path.get_file().get_basename()
	var stems: Array[String] = []
	if not glb_stem.is_empty():
		stems.append(glb_stem)
	if not entry_id.is_empty() and not stems.has(entry_id):
		stems.append(entry_id)

	var embedded_images: Array[Texture2D] = []
	var embedded_textures: Array[GLTFTexture] = []
	var embedded_by_name: Dictionary = {}
	var gltf_json: Dictionary = {}

	if gltf_state != null:
		embedded_images = gltf_state.get_images()
		embedded_textures = gltf_state.get_textures()
		if gltf_state.json is Dictionary:
			gltf_json = gltf_state.json as Dictionary
		var json_images: Array = gltf_json.get("images", []) as Array if (gltf_json.get("images", null) is Array) else []
		for i: int in range(embedded_images.size()):
			var tex: Texture2D = embedded_images[i]
			if tex == null:
				continue
			var iname: String = tex.resource_name.strip_edges()
			if iname.is_empty() and i < json_images.size() and json_images[i] is Dictionary:
				iname = str((json_images[i] as Dictionary).get("name", "")).strip_edges()
			if not iname.is_empty():
				embedded_by_name[iname] = tex

		var json_mats: Array = gltf_json.get("materials", []) as Array if (gltf_json.get("materials", null) is Array) else []
		for m_raw: Variant in json_mats:
			if not (m_raw is Dictionary):
				continue
			var md: Dictionary = m_raw as Dictionary
			var mname: String = str(md.get("name", "")).strip_edges()
			var ex: Dictionary = md.get("extras", {}) as Dictionary if (md.get("extras", null) is Dictionary) else {}
			var page_texs: Dictionary = ex.get("pageTextures", {}) as Dictionary if (ex.get("pageTextures", null) is Dictionary) else {}
			var is_atlas_mat: bool = (
				not page_texs.is_empty()
				or ex.has("matRg8BaTextureIndex")
				or ex.has("matIdTextureIndex")
				or ex.has("ao4TextureIndex")
				or ex.has("coverageEmissiveTextureIndex")
				or mname.contains("_atlas_")
			)
			if is_atlas_mat and not mname.is_empty():
				var page_rec: Dictionary = _resolve_atlas_page_textures_static(
					glb_dir,
					stems,
					mname,
					md,
					ex,
					embedded_images,
					embedded_textures,
					embedded_by_name,
					asset_reader,
					sibling_cache,
					sibling_keys_used
				)
				pages[mname] = page_rec
			elif not mname.is_empty():
				semantic_mats[mname] = {
					"name": mname,
					"extras": ex.duplicate(true),
					"alpha_mode": str(md.get("alphaMode", "OPAQUE")).to_upper(),
					"double_sided": bool(md.get("doubleSided", false)),
					"emissive_factor": md.get("emissiveFactor", null),
					"pbr": md.get("pbrMetallicRoughness", {}) if (md.get("pbrMetallicRoughness", null) is Dictionary) else {},
				}

	# Discover any pages described in meta.json ONLY when GLTFState did not already supply atlas pages
	# (critical for PackedScene fallback; avoids eagerly decoding 24 duplicate sibling PNGs per GLB!).
	if gltf_state == null or pages.is_empty():
		var meta_page_keys: Array[String] = _collect_meta_atlas_page_keys(meta)
		for pk: String in meta_page_keys:
			if pages.has(pk):
				continue
			var sib_rec: Dictionary = _resolve_atlas_page_textures_static(
				glb_dir,
				stems,
				pk,
				{},
				{},
				embedded_images,
				embedded_textures,
				embedded_by_name,
				asset_reader,
				sibling_cache,
				sibling_keys_used
			)
			if sib_rec.get("albedo_ao", null) != null or sib_rec.get("mat_rg8_ba", null) != null or sib_rec.get("mat_id", null) != null:
				pages[pk] = sib_rec

	return {
		"glb_path": glb_path,
		"glb_dir": glb_dir,
		"stems": stems,
		"has_gltf_state": gltf_state != null,
		"pages": pages,
		"semantic_materials_by_name": semantic_mats,
		"sibling_cache_keys": sibling_keys_used,
		"meta_has_eye_cornea": _meta_has_semantic_id(meta, EYE_CORNEA_SEMANTIC_ID),
		"meta_has_eye_luminous": _meta_has_semantic_id(meta, EYE_LUMINOUS_SEMANTIC_ID),
		"meta_eyelid_color": _extract_meta_eyelid_color(meta),
	}


static func _collect_meta_atlas_page_keys(meta: Dictionary) -> Array[String]:
	var keys: Array[String] = []
	var astats: Variant = meta.get("atlasStats", null)
	if astats is Dictionary:
		var raw_pages: Variant = (astats as Dictionary).get("pages", null)
		if raw_pages is Array:
			for p_raw: Variant in (raw_pages as Array):
				if p_raw is Dictionary:
					var k: String = str((p_raw as Dictionary).get("key", "")).strip_edges()
					if not k.is_empty() and not keys.has(k):
						keys.append(k)
						# Also register LOD1 and LOD2 sibling page variants for the same bucket/index.
						if k.begins_with("lod0_"):
							var k1: String = "lod1_" + k.substr(5)
							var k2: String = "lod2_" + k.substr(5)
							if not keys.has(k1):
								keys.append(k1)
							if not keys.has(k2):
								keys.append(k2)
	return keys


func _resolve_atlas_page_textures(
	glb_dir: String,
	stems: Array[String],
	page_key: String,
	mat_json: Dictionary,
	extras: Dictionary,
	embedded_images: Array[Texture2D],
	embedded_textures: Array[GLTFTexture],
	embedded_by_name: Dictionary,
	out_sibling_keys: Array[String] = []
) -> Dictionary:
	return _resolve_atlas_page_textures_static(
		glb_dir,
		stems,
		page_key,
		mat_json,
		extras,
		embedded_images,
		embedded_textures,
		embedded_by_name,
		_asset_reader,
		_sibling_texture_cache,
		out_sibling_keys
	)


static func _resolve_atlas_page_textures_static(
	glb_dir: String,
	stems: Array[String],
	page_key: String,
	mat_json: Dictionary,
	extras: Dictionary,
	embedded_images: Array[Texture2D],
	embedded_textures: Array[GLTFTexture],
	embedded_by_name: Dictionary,
	asset_reader: SeedAssetReader,
	sibling_cache: Dictionary,
	out_sibling_keys: Array[String] = []
) -> Dictionary:
	# Priority 0 (albedo_ao ONLY): Prefer .import-backed BC7/BPTC VRAM-compressed .ctex FIRST!
	# CRITICAL GUARDRAIL: mat_rg8_ba, ao4, coverage_emissive, and mat_id NEVER use VRAM compression.
	var vram_albedo: Texture2D = _find_sibling_vram_albedo_static(
		glb_dir,
		stems,
		page_key,
		asset_reader,
		sibling_cache,
		out_sibling_keys
	)

	# Priority 1: Embedded GLB lossless RGBA8 PNG textures already decoded in GLTFState
	# (100% byte-identical to sibling PNGs, ZERO redundant disk I/O & ZERO duplicate RAM!).
	# Skip embedded albedo decoding/binding whenever Priority-0 BC7 VRAM albedo is present!
	var page_texs: Dictionary = extras.get("pageTextures", {}) as Dictionary if (extras.get("pageTextures", null) is Dictionary) else {}
	var emb_albedo: Texture2D = null
	var emb_mat_rg8: Texture2D = null
	var emb_ao4: Texture2D = null
	var emb_cov_emi: Texture2D = null
	var emb_mat_id: Texture2D = null

	if vram_albedo == null:
		var pbr_dict: Dictionary = mat_json.get("pbrMetallicRoughness", {}) as Dictionary if (mat_json.get("pbrMetallicRoughness", null) is Dictionary) else {}
		if page_texs.has("albedo_ao"):
			emb_albedo = _resolve_gltf_texture(int(page_texs["albedo_ao"]), embedded_textures, embedded_images)
		elif pbr_dict.has("baseColorTexture") and pbr_dict["baseColorTexture"] is Dictionary:
			var bct: Dictionary = pbr_dict["baseColorTexture"] as Dictionary
			if bct.has("index"):
				emb_albedo = _resolve_gltf_texture(int(bct["index"]), embedded_textures, embedded_images)
		if emb_albedo == null and embedded_by_name.has("%s_albedo_ao" % page_key):
			emb_albedo = embedded_by_name["%s_albedo_ao" % page_key] as Texture2D

	var is_blueprint_rg8: bool = (
		page_texs.has("mat_rg8_ba")
		or extras.has("matRg8BaTextureIndex")
		or embedded_by_name.has("%s_mat_rg8_ba" % page_key)
	)
	if is_blueprint_rg8:
		if page_texs.has("mat_rg8_ba"):
			emb_mat_rg8 = _resolve_gltf_texture(int(page_texs["mat_rg8_ba"]), embedded_textures, embedded_images)
		elif extras.has("matRg8BaTextureIndex") and extras["matRg8BaTextureIndex"] != null:
			emb_mat_rg8 = _resolve_gltf_texture(int(extras["matRg8BaTextureIndex"]), embedded_textures, embedded_images)
		if emb_mat_rg8 == null and embedded_by_name.has("%s_mat_rg8_ba" % page_key):
			emb_mat_rg8 = embedded_by_name["%s_mat_rg8_ba" % page_key] as Texture2D
	else:
		# Legacy M1 2-page atlas: R = u8 semantic_id, G = roughness, B = metallic, A = emission
		if extras.has("matIdTextureIndex") and extras["matIdTextureIndex"] != null:
			emb_mat_id = _resolve_gltf_texture(int(extras["matIdTextureIndex"]), embedded_textures, embedded_images)
		if emb_mat_id == null and embedded_by_name.has("%s_mat_id" % page_key):
			emb_mat_id = embedded_by_name["%s_mat_id" % page_key] as Texture2D

	var pk_low_fast: String = page_key.to_lower()
	var is_opaque_atlas_page: bool = pk_low_fast.contains("_atlas_opaque_")
	var is_far_lod_page: bool = pk_low_fast.begins_with("lod1_") or pk_low_fast.begins_with("lod2_")

	if is_far_lod_page:
		# Distant LOD1/LOD2 (>35m): 1x1 zero ao4 signals voxel_atlas.gdshader to use
		# baked 26-neighborhood AO in albedo_ao_tex.a (saves ~90 MB of sub-pixel AO maps).
		emb_ao4 = _shared_zero_ao4_tex if _shared_zero_ao4_tex != null else _get_shared_zero_ao4_tex()
	else:
		if page_texs.has("ao4"):
			emb_ao4 = _resolve_gltf_texture(int(page_texs["ao4"]), embedded_textures, embedded_images)
		elif extras.has("ao4TextureIndex") and extras["ao4TextureIndex"] != null:
			emb_ao4 = _resolve_gltf_texture(int(extras["ao4TextureIndex"]), embedded_textures, embedded_images)
		if emb_ao4 == null and embedded_by_name.has("%s_ao4" % page_key):
			emb_ao4 = embedded_by_name["%s_ao4" % page_key] as Texture2D

	if is_opaque_atlas_page:
		# Opaque atlas pages have zero emissive (G==0) and opaque pass ignores coverage_val:
		# single shared 1x1 (255,0,0,255) texture is 100% bit-exact & saves ~346 MB RAM!
		emb_cov_emi = _shared_opaque_cov_tex if _shared_opaque_cov_tex != null else _get_shared_opaque_cov_tex()
	else:
		if page_texs.has("coverage_emissive"):
			emb_cov_emi = _resolve_gltf_texture(int(page_texs["coverage_emissive"]), embedded_textures, embedded_images)
		elif extras.has("coverageEmissiveTextureIndex") and extras["coverageEmissiveTextureIndex"] != null:
			emb_cov_emi = _resolve_gltf_texture(int(extras["coverageEmissiveTextureIndex"]), embedded_textures, embedded_images)
		if emb_cov_emi == null and embedded_by_name.has("%s_coverage_emissive" % page_key):
			emb_cov_emi = embedded_by_name["%s_coverage_emissive" % page_key] as Texture2D

	# Priority 2: Lossless sibling PNG files on disk ONLY for channels missing from GLTFState
	# (e.g. PackedScene fallback when gltf_state == null, or legacy GLBs without embedded pages).
	var sib_albedo: Texture2D = null
	var sib_mat_rg8: Texture2D = null
	var sib_ao4: Texture2D = null
	var sib_cov_emi: Texture2D = null
	if vram_albedo == null and emb_albedo == null:
		sib_albedo = _find_sibling_atlas_png_static(glb_dir, stems, page_key, "albedo_ao", asset_reader, sibling_cache, out_sibling_keys)
	if emb_mat_rg8 == null and emb_mat_id == null:
		sib_mat_rg8 = _find_sibling_atlas_png_static(glb_dir, stems, page_key, "mat_rg8_ba", asset_reader, sibling_cache, out_sibling_keys)
	if emb_ao4 == null and (is_blueprint_rg8 or sib_mat_rg8 != null or emb_albedo == null or vram_albedo != null):
		sib_ao4 = _find_sibling_atlas_png_static(glb_dir, stems, page_key, "ao4", asset_reader, sibling_cache, out_sibling_keys)
	if emb_cov_emi == null and (is_blueprint_rg8 or sib_mat_rg8 != null or emb_albedo == null or vram_albedo != null):
		sib_cov_emi = _find_sibling_atlas_png_static(glb_dir, stems, page_key, "coverage_emissive", asset_reader, sibling_cache, out_sibling_keys)

	var final_albedo: Texture2D = vram_albedo if vram_albedo != null else _ensure_albedo_mipmaps_static(emb_albedo if emb_albedo != null else sib_albedo)
	var final_mat_rg8: Texture2D = emb_mat_rg8 if emb_mat_rg8 != null else sib_mat_rg8
	var final_ao4: Texture2D = emb_ao4 if emb_ao4 != null else sib_ao4
	var final_cov_emi: Texture2D = emb_cov_emi if emb_cov_emi != null else sib_cov_emi
	var final_mat_id: Texture2D = emb_mat_id if final_mat_rg8 == null else null

	var sib_hits: int = (1 if (sib_albedo != null or vram_albedo != null) else 0) + (1 if sib_mat_rg8 != null else 0) + (1 if sib_ao4 != null else 0) + (1 if sib_cov_emi != null else 0)
	var emb_hits: int = (1 if (emb_albedo != null and vram_albedo == null) else 0) + (1 if (emb_mat_rg8 != null or emb_mat_id != null) else 0) + (1 if emb_ao4 != null else 0) + (1 if emb_cov_emi != null else 0)
	var tex_source: String = "none"
	if vram_albedo != null and emb_hits == 0 and sib_hits == 1:
		tex_source = "vram_ctex"
	elif sib_hits > 0 and emb_hits == 0:
		tex_source = "sibling_png"
	elif sib_hits > 0 and emb_hits > 0:
		tex_source = "mixed"
	elif emb_hits > 0:
		tex_source = "embedded_glb"

	var bucket: String = str(extras.get("renderBucket", "")).strip_edges().to_lower()
	var alpha_mode: String = str(mat_json.get("alphaMode", "OPAQUE")).strip_edges().to_upper()
	if bucket.is_empty():
		var pk_low: String = page_key.to_lower()
		if pk_low.contains("_translucent_") or alpha_mode == "BLEND":
			bucket = "translucent"
		elif pk_low.contains("_cutout_") or pk_low.contains("_mask_") or alpha_mode == "MASK":
			bucket = "cutout"
		elif pk_low.contains("_emissive_"):
			bucket = "emissive"
		else:
			bucket = "opaque"

	var pass_mode: String = "opaque"
	if bucket == "translucent" or alpha_mode == "BLEND":
		pass_mode = "translucent"
	elif bucket == "cutout" or alpha_mode == "MASK":
		pass_mode = "cutout"

	return {
		"page_key": page_key,
		"bucket": bucket,
		"pass_mode": pass_mode,
		"alpha_mode": alpha_mode,
		"albedo_ao": final_albedo,
		"mat_rg8_ba": final_mat_rg8,
		"ao4": final_ao4,
		"coverage_emissive": final_cov_emi,
		"mat_id": final_mat_id,
		"texture_source": tex_source,
		"has_eye_cornea": null,
		"has_eye_luminous": null,
	}


static func _resolve_gltf_texture(
	tex_idx: int,
	embedded_textures: Array[GLTFTexture],
	embedded_images: Array[Texture2D]
) -> Texture2D:
	if tex_idx < 0:
		return null
	if tex_idx < embedded_textures.size():
		var gtex: GLTFTexture = embedded_textures[tex_idx]
		if gtex != null:
			var img_idx: int = gtex.src_image
			if img_idx >= 0 and img_idx < embedded_images.size():
				return embedded_images[img_idx]
	if tex_idx < embedded_images.size():
		return embedded_images[tex_idx]
	return null


func _find_sibling_atlas_png(
	glb_dir: String,
	stems: Array[String],
	page_key: String,
	channel_suffix: String
) -> Texture2D:
	return _find_sibling_atlas_png_static(glb_dir, stems, page_key, channel_suffix, _asset_reader, _sibling_texture_cache)


static func _ensure_albedo_mipmaps_static(tex: Texture2D) -> Texture2D:
	if tex == null or not (tex is ImageTexture):
		return tex
	# NEVER call ImageTexture.get_image()/set_image() on a WorkerThreadPool thread
	# (RenderingServer sync blocks on the main thread and deadlocks async prewarm loops).
	if OS.get_thread_caller_id() != OS.get_main_thread_id():
		return tex
	var itex: ImageTexture = tex as ImageTexture
	var img: Image = itex.get_image()
	if img == null or img.is_empty():
		return tex
	if img.has_mipmaps() or img.get_width() < 2 or img.get_height() < 2:
		if not itex.has_meta("estimated_vram_bytes"):
			itex.set_meta("estimated_vram_bytes", SeedAssetReader.estimate_image_vram_bytes(img))
		return tex
	# PEEPER P0.2: Native C++ Image.generate_mipmaps() IN-PLACE on albedo_ao ONLY
	# so shared LOD surfaces reuse one texture with zero duplicate RAM.
	if img.generate_mipmaps() != OK:
		return tex
	itex.set_image(img)
	itex.set_meta("estimated_vram_bytes", SeedAssetReader.estimate_image_vram_bytes(img))
	return itex


static func _find_sibling_vram_albedo_static(
	glb_dir: String,
	stems: Array[String],
	page_key: String,
	asset_reader: SeedAssetReader,
	sibling_cache: Dictionary,
	out_sibling_keys: Array[String] = []
) -> Texture2D:
	if glb_dir.is_empty() or page_key.is_empty() or asset_reader == null:
		return null
	if OS.get_thread_caller_id() != OS.get_main_thread_id():
		return null
	for stem: String in stems:
		var cand: String = glb_dir.path_join("%s_%s_albedo_ao.png" % [stem, page_key])
		if sibling_cache.has(cand):
			var cached_v: Variant = sibling_cache[cand]
			if cached_v is Texture2D and bool((cached_v as Texture2D).get_meta("vram_compressed", false)):
				if not out_sibling_keys.has(cand):
					out_sibling_keys.append(cand)
				return cached_v as Texture2D
		if cand.begins_with("res://") and _shared_vram_albedo_miss_cache.has(cand):
			continue
		var vram_res: Dictionary = asset_reader.load_albedo_texture_prefer_vram(cand)
		if bool(vram_res.get("ok", false)) and vram_res.get("texture", null) is Texture2D:
			var tex: Texture2D = vram_res["texture"] as Texture2D
			sibling_cache[cand] = tex
			if not out_sibling_keys.has(cand):
				out_sibling_keys.append(cand)
			return tex
		elif cand.begins_with("res://"):
			_shared_vram_albedo_miss_cache[cand] = true
	return null


static func _find_sibling_atlas_png_static(
	glb_dir: String,
	stems: Array[String],
	page_key: String,
	channel_suffix: String,
	asset_reader: SeedAssetReader,
	sibling_cache: Dictionary,
	out_sibling_keys: Array[String] = []
) -> Texture2D:
	if glb_dir.is_empty() or page_key.is_empty():
		return null
	var want_mips: bool = (channel_suffix == "albedo_ao")
	for stem: String in stems:
		var cand: String = glb_dir.path_join("%s_%s_%s.png" % [stem, page_key, channel_suffix])
		var loaded: Texture2D = _load_lossless_png_texture_static(cand, asset_reader, sibling_cache, want_mips, out_sibling_keys)
		if loaded != null:
			return loaded
	return null


func _load_lossless_png_texture(path: String, generate_mips: bool = false) -> Texture2D:
	return _load_lossless_png_texture_static(path, _asset_reader, _sibling_texture_cache, generate_mips)


static func _load_lossless_png_texture_static(
	path: String,
	asset_reader: SeedAssetReader,
	sibling_cache: Dictionary,
	generate_mips: bool = false,
	out_sibling_keys: Array[String] = []
) -> Texture2D:
	if path.is_empty():
		return null
	if sibling_cache.has(path):
		if not out_sibling_keys.has(path):
			out_sibling_keys.append(path)
		return sibling_cache[path] as Texture2D

	# Prefer .import-backed VRAM-compressed BC7 .ctex ONLY for albedo_ao (NEVER for data maps!).
	var is_data_map: bool = SeedAssetReader.is_lossless_data_map_path(path)
	var is_main_thread: bool = OS.get_thread_caller_id() == OS.get_main_thread_id()
	if not is_data_map and generate_mips and SeedAssetReader.is_albedo_vram_eligible_path(path) and asset_reader != null:
		var skip_vram_probe: bool = is_main_thread and path.begins_with("res://") and _shared_vram_albedo_miss_cache.has(path)
		if not skip_vram_probe:
			var vram_res: Dictionary = asset_reader.load_albedo_texture_prefer_vram(path)
			if bool(vram_res.get("ok", false)) and vram_res.get("texture", null) is Texture2D:
				var vtex: Texture2D = vram_res["texture"] as Texture2D
				sibling_cache[path] = vtex
				if not out_sibling_keys.has(path):
					out_sibling_keys.append(path)
				return vtex
			elif is_main_thread and path.begins_with("res://"):
				_shared_vram_albedo_miss_cache[path] = true

	# Read raw PNG bytes directly (bypasses Godot .png.import fix_alpha_border/mipmaps so
	# non-metallic pixels with alpha=0 in mat_rg8_ba stay 100% bit-exact!).
	var raw_bytes: PackedByteArray = asset_reader.read_pck_bytes(path)
	if raw_bytes.is_empty() and not path.begins_with("res://"):
		var abs_path: String = ProjectSettings.globalize_path(path)
		if _cached_file_exists(abs_path):
			raw_bytes = FileAccess.get_file_as_bytes(abs_path)
	if raw_bytes.is_empty():
		return null

	var img: Image = Image.new()
	var err: Error = img.load_png_from_buffer(raw_bytes)
	if err != OK or img.is_empty():
		return null
	if img.get_format() != Image.FORMAT_RGBA8:
		img.convert(Image.FORMAT_RGBA8)
	# PEEPER P0.2: Native C++ mipmaps ONLY for albedo_ao; mat_rg8_ba / ao4 / coverage_emissive stay un-mipped bit-exact!
	if generate_mips and not is_data_map and img.get_width() >= 2 and img.get_height() >= 2:
		img.generate_mipmaps()
	var tex: ImageTexture = ImageTexture.create_from_image(img)
	if tex != null:
		tex.resource_name = path.get_file().get_basename()
		tex.set_meta("estimated_vram_bytes", SeedAssetReader.estimate_image_vram_bytes(img))
		tex.set_meta("vram_compressed", false)
		sibling_cache[path] = tex
		if not out_sibling_keys.has(path):
			out_sibling_keys.append(path)
	return tex


static func _meta_has_semantic_id(meta: Dictionary, target_id: int) -> bool:
	var sem_raw: Variant = meta.get("semanticMaterials", meta.get("semantic_materials", null))
	if sem_raw is Array:
		for item: Variant in (sem_raw as Array):
			if item is Dictionary:
				if int((item as Dictionary).get("semanticId", -1)) == target_id:
					return true
	return false


static func _extract_meta_eyelid_color(meta: Dictionary) -> Variant:
	var sockets_raw: Variant = meta.get("eyeSockets", meta.get("eye_sockets", null))
	if sockets_raw is Array:
		for s_raw: Variant in (sockets_raw as Array):
			if s_raw is Dictionary:
				var hex_str: String = str((s_raw as Dictionary).get("eyelidHex", "")).strip_edges()
				if not hex_str.is_empty() and Color.html_is_valid(hex_str):
					return Color.html(hex_str)
	return null


func _page_contains_eye_cornea(page_rec: Dictionary, meta_has_eye: bool) -> bool:
	var cached_flag: Variant = page_rec.get("has_eye_cornea", null)
	if cached_flag is bool:
		return (cached_flag as bool) or bool(page_rec.get("has_eye_luminous", false))
	if not meta_has_eye:
		page_rec["has_eye_cornea"] = false
		page_rec["has_eye_luminous"] = false
		return false

	var found_cornea: bool = false
	var found_luminous: bool = false
	var mat_rg8: Texture2D = page_rec.get("mat_rg8_ba", null) as Texture2D
	if mat_rg8 != null:
		var img: Image = mat_rg8.get_image()
		if img != null and not img.is_empty():
			if img.get_format() != Image.FORMAT_RGBA8:
				img = img.duplicate() as Image
				img.convert(Image.FORMAT_RGBA8)
			var data: PackedByteArray = img.get_data()
			var n: int = data.size()
			var idx: int = 0
			while idx + 3 < n:
				if data[idx + 1] == 0:
					if data[idx] == EYE_CORNEA_SEMANTIC_ID:
						found_cornea = true
					elif data[idx] == EYE_LUMINOUS_SEMANTIC_ID:
						found_luminous = true
					if found_cornea and found_luminous:
						break
				idx += 4
		page_rec["has_eye_cornea"] = found_cornea
		page_rec["has_eye_luminous"] = found_luminous
		return found_cornea or found_luminous

	var mat_id_t: Texture2D = page_rec.get("mat_id", null) as Texture2D
	if mat_id_t != null:
		var img2: Image = mat_id_t.get_image()
		if img2 != null and not img2.is_empty():
			if img2.get_format() != Image.FORMAT_RGBA8:
				img2 = img2.duplicate() as Image
				img2.convert(Image.FORMAT_RGBA8)
			var data2: PackedByteArray = img2.get_data()
			var n2: int = data2.size()
			var idx2: int = 0
			while idx2 + 3 < n2:
				if data2[idx2] == EYE_CORNEA_SEMANTIC_ID:
					found_cornea = true
				elif data2[idx2] == EYE_LUMINOUS_SEMANTIC_ID:
					found_luminous = true
				if found_cornea and found_luminous:
					break
				idx2 += 4

	page_rec["has_eye_cornea"] = found_cornea
	page_rec["has_eye_luminous"] = found_luminous
	return found_cornea or found_luminous


func _extract_fallback_size(opts: Dictionary, meta: Dictionary, as_creature: bool) -> Vector3:
	var opt_size: Variant = opts.get("fallback_size", opts.get("size_m", null))
	if opt_size is Vector3:
		return _clamp_positive_vec3(opt_size as Vector3)
	if opt_size is Array and (opt_size as Array).size() >= 3:
		var arr: Array = opt_size as Array
		return _clamp_positive_vec3(Vector3(float(arr[0]), float(arr[1]), float(arr[2])))

	var meta_bounds: AABB = _parse_meta_bounds(meta)
	if meta_bounds.size.length_squared() > 1e-5:
		return _clamp_positive_vec3(meta_bounds.size)

	if as_creature:
		return Vector3(0.75, 1.72, 0.55)
	return Vector3(4.0, 4.0, 4.0)


func _clamp_positive_vec3(v: Vector3) -> Vector3:
	return Vector3(maxf(v.x, 0.2), maxf(v.y, 0.2), maxf(v.z, 0.2))


func _parse_meta_bounds(meta: Dictionary) -> AABB:
	var b_raw: Variant = meta.get("bounds", null)
	if not (b_raw is Dictionary):
		return AABB()
	var b_dict: Dictionary = b_raw as Dictionary
	var min_v: Vector3 = _parse_vec3(b_dict.get("min", null), Vector3.ZERO)
	var max_v: Vector3 = _parse_vec3(b_dict.get("max", null), Vector3.ZERO)
	var sz: Vector3 = max_v - min_v
	if sz.x <= 0.001 and sz.y <= 0.001 and sz.z <= 0.001:
		return AABB()
	return AABB(min_v, Vector3(maxf(sz.x, 0.05), maxf(sz.y, 0.05), maxf(sz.z, 0.05)))


func _resolve_bounds(meta: Dictionary, visual_node: Node3D, fallback_size: Vector3) -> AABB:
	var meta_aabb: AABB = _parse_meta_bounds(meta)
	if meta_aabb.size.length_squared() > 1e-5:
		return meta_aabb

	var mesh_aabb: AABB = _compute_hierarchy_aabb(visual_node)
	if mesh_aabb.size.length_squared() > 1e-5:
		return mesh_aabb

	return AABB(Vector3(-fallback_size.x * 0.5, 0.0, -fallback_size.z * 0.5), fallback_size)


func _compute_hierarchy_aabb(root_node: Node3D) -> AABB:
	var state: Dictionary = {"has_any": false, "aabb": AABB()}
	_accumulate_aabb(root_node, Transform3D.IDENTITY, state)
	return state["aabb"] as AABB if bool(state["has_any"]) else AABB()


func _accumulate_aabb(node: Node, parent_xform: Transform3D, state: Dictionary) -> void:
	var local_xform: Transform3D = parent_xform
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if not n3.visible:
			return
		local_xform = parent_xform * n3.transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null:
			var local_box: AABB = mi.mesh.get_aabb()
			if local_box.size.length_squared() > 1e-7:
				var world_box: AABB = local_xform * local_box
				if not bool(state["has_any"]):
					state["aabb"] = world_box
					state["has_any"] = true
				else:
					state["aabb"] = (state["aabb"] as AABB).merge(world_box)
	for child: Node in node.get_children():
		_accumulate_aabb(child, local_xform, state)


func _normalize_materials_and_eyes(
	root_node: Node3D,
	meta: Dictionary,
	as_creature: bool,
	eye_sockets: Array,
	out_eye_materials: Array[ShaderMaterial],
	glb_path: String = "",
	entry_id: String = "",
	atlas_bundle: Dictionary = {},
	shares_cached_meshes: bool = false
) -> Dictionary:
	var summary: Dictionary = {
		"atlas_shader_surfaces": 0,
		"opaque_surfaces": 0,
		"cutout_surfaces": 0,
		"translucent_surfaces": 0,
		"emissive_surfaces": 0,
		"pbr_vertex_surfaces": 0,
		"pbr_textured_surfaces": 0,
		"eye_surfaces": 0,
		"flat_fallback_surfaces": 0,
		"bound_channels": [],
		"atlas_pages": [],
		"texture_source": "fallback" if root_node.has_meta("fallback_reason") else "none",
	}

	var is_fallback_node: bool = root_node.has_meta("fallback_reason")
	var mesh_instances: Array[MeshInstance3D] = []
	_collect_mesh_instances(root_node, mesh_instances)

	for mi: MeshInstance3D in mesh_instances:
		if mi.mesh == null:
			continue
		if is_fallback_node:
			summary["flat_fallback_surfaces"] = int(summary["flat_fallback_surfaces"]) + maxi(1, mi.mesh.get_surface_count())
			continue

		var node_lower: String = mi.name.to_lower()
		if mi.material_override != null:
			var ov_extras: Dictionary = _extract_material_extras(mi.material_override, atlas_bundle)
			var ov_is_eye: bool = _is_explicit_eye_cornea_surface(node_lower, "", mi.material_override.resource_name.to_lower(), ov_extras)
			var norm_ov: Material = _normalize_single_material(
				mi.material_override,
				mi.mesh,
				0,
				"",
				ov_is_eye,
				as_creature,
				glb_path,
				entry_id,
				atlas_bundle,
				meta,
				out_eye_materials,
				summary
			)
			if norm_ov != null and norm_ov != mi.material_override:
				mi.material_override = norm_ov
			if not shares_cached_meshes and norm_ov != null and mi.mesh.get_surface_count() == 1:
				mi.mesh.surface_set_material(0, norm_ov)
			continue

		var surf_count: int = mi.mesh.get_surface_count()
		for s_idx: int in range(surf_count):
			var mat: Material = mi.get_active_material(s_idx)
			var surf_name: String = ""
			if mi.mesh is ArrayMesh:
				surf_name = (mi.mesh as ArrayMesh).surface_get_name(s_idx)
			var mat_name: String = mat.resource_name if mat != null else ""
			var mat_extras: Dictionary = _extract_material_extras(mat, atlas_bundle, surf_name)
			var is_eye_surf: bool = _is_explicit_eye_cornea_surface(node_lower, surf_name.to_lower(), mat_name.to_lower(), mat_extras)
			var norm_mat: Material = _normalize_single_material(
				mat,
				mi.mesh,
				s_idx,
				surf_name,
				is_eye_surf,
				as_creature,
				glb_path,
				entry_id,
				atlas_bundle,
				meta,
				out_eye_materials,
				summary
			)
			if norm_mat != null:
				if shares_cached_meshes:
					# Never clone vertex/index buffers just to swap a per-instance material
					# (e.g. creature eye blink shader): use surface_override_material instead!
					if mi.mesh.surface_get_material(s_idx) != norm_mat:
						mi.set_surface_override_material(s_idx, norm_mat)
					elif mi.get_surface_override_material(s_idx) != null:
						mi.set_surface_override_material(s_idx, null)
				else:
					# Bind directly onto mesh surface AND clear stale override so BOTH MeshInstance3D
					# and extracted MultiMeshInstance3D meshes inherit the exact full PBR material!
					mi.mesh.surface_set_material(s_idx, norm_mat)
					if mi.get_surface_override_material(s_idx) != null:
						mi.set_surface_override_material(s_idx, null)

	# Ensure Option B eye ShaderMaterial channel exists on hydrated creatures so
	# CreatureAnimator blink & nocturnal glow uniforms drive live shaders cleanly.
	if as_creature and out_eye_materials.is_empty():
		var eye_mat: ShaderMaterial = _attach_option_b_eye_sockets(root_node, meta, eye_sockets)
		if eye_mat != null:
			out_eye_materials.append(eye_mat)
			summary["eye_surfaces"] = int(summary["eye_surfaces"]) + 1

	return summary


func _extract_material_extras(
	mat: Material,
	atlas_bundle: Dictionary,
	surf_name: String = ""
) -> Dictionary:
	if mat != null and mat.has_meta("extras"):
		var raw_ex: Variant = mat.get_meta("extras")
		if raw_ex is Dictionary:
			return raw_ex as Dictionary
	var sem_map: Dictionary = atlas_bundle.get("semantic_materials_by_name", {}) as Dictionary
	if mat != null and not mat.resource_name.is_empty() and sem_map.has(mat.resource_name):
		var rec: Dictionary = sem_map[mat.resource_name] as Dictionary
		if rec.get("extras", null) is Dictionary:
			return rec["extras"] as Dictionary
	if not surf_name.is_empty() and sem_map.has(surf_name):
		var rec2: Dictionary = sem_map[surf_name] as Dictionary
		if rec2.get("extras", null) is Dictionary:
			return rec2["extras"] as Dictionary
	return {}


func _is_explicit_eye_cornea_surface(
	node_lower: String,
	surf_lower: String,
	mat_lower: String,
	mat_extras: Dictionary
) -> bool:
	# Strictly exclude eyelid_skin (ID 31) and skin_living (ID 32) so eyelids NEVER turn into glowing corneas!
	if mat_extras.has("semanticMaterialId"):
		var sid: int = int(mat_extras["semanticMaterialId"])
		if sid == EYE_CORNEA_SEMANTIC_ID or sid == EYE_LUMINOUS_SEMANTIC_ID:
			return true
		if sid == 31 or sid == 32:
			return false
	var skey: String = str(mat_extras.get("semanticMaterialKey", "")).strip_edges().to_lower()
	if skey == "eye_cornea" or skey == "eye_luminous":
		return true
	if skey == "eyelid_skin" or skey == "skin_living":
		return false

	for token_src: String in [mat_lower, surf_lower, node_lower]:
		if token_src.is_empty():
			continue
		if token_src.contains("eyelid") or token_src.contains("eye_lid") or token_src.contains("eyebrow") or token_src.contains("eyelash"):
			return false
		if (
			token_src.contains("eye_cornea")
			or token_src.contains("eye_luminous")
			or token_src.contains("luminous_eye")
			or token_src.contains("cornea")
			or token_src.contains("iris")
			or token_src.contains("eyeball")
			or token_src.contains("creature_eye")
			or token_src.contains("eye_pupil")
			or token_src == "eye"
			or token_src == "eyes"
			or token_src == "eye_l"
			or token_src == "eye_r"
			or token_src.ends_with("_eye")
			or token_src.ends_with("_eye_l")
			or token_src.ends_with("_eye_r")
		):
			return true
	return false


func _resolve_atlas_page_for_surface(
	mat: Material,
	surf_name: String,
	atlas_bundle: Dictionary
) -> Dictionary:
	var pages: Dictionary = atlas_bundle.get("pages", {}) as Dictionary
	var mat_name: String = mat.resource_name.strip_edges() if mat != null else ""

	if not mat_name.is_empty() and pages.has(mat_name):
		return pages[mat_name] as Dictionary
	if not surf_name.is_empty() and pages.has(surf_name):
		return pages[surf_name] as Dictionary

	if mat is BaseMaterial3D:
		var bm: BaseMaterial3D = mat as BaseMaterial3D
		if bm.albedo_texture != null:
			var tname: String = bm.albedo_texture.resource_name.strip_edges()
			if tname.ends_with("_albedo_ao"):
				var derived_key: String = tname.substr(0, tname.length() - 10)
				if pages.has(derived_key):
					return pages[derived_key] as Dictionary

	# Dynamic sibling PNG probe if surface/material name follows <lod>_atlas_<bucket>_<idx>
	var probe_key: String = mat_name if mat_name.contains("_atlas_") else (surf_name if surf_name.contains("_atlas_") else "")
	if not probe_key.is_empty():
		var glb_dir: String = str(atlas_bundle.get("glb_dir", ""))
		var stems: Array[String] = []
		var raw_stems: Variant = atlas_bundle.get("stems", [])
		if raw_stems is Array:
			for s: Variant in (raw_stems as Array):
				stems.append(str(s))
		var dyn_sib_keys: Array[String] = []
		var dyn_page: Dictionary = _resolve_atlas_page_textures(glb_dir, stems, probe_key, {}, {}, [], [], {}, dyn_sib_keys)
		if not dyn_sib_keys.is_empty():
			var existing_sk: Variant = atlas_bundle.get("sibling_cache_keys", null)
			if existing_sk is Array:
				for sk: String in dyn_sib_keys:
					if not (existing_sk as Array).has(sk):
						(existing_sk as Array).append(sk)
			else:
				atlas_bundle["sibling_cache_keys"] = dyn_sib_keys
			var b_glb: String = str(atlas_bundle.get("glb_path", ""))
			if not b_glb.is_empty():
				_register_lru_sibling_keys(b_glb, dyn_sib_keys)
		if dyn_page.get("albedo_ao", null) != null or dyn_page.get("mat_rg8_ba", null) != null:
			pages[probe_key] = dyn_page
			return dyn_page

	return {}


func _record_unique_str(arr: Array, val: String) -> void:
	if not val.is_empty() and not arr.has(val):
		arr.append(val)


func _normalize_single_material(
	mat: Material,
	mesh: Mesh,
	surface_idx: int,
	surf_name: String,
	is_eye_surface: bool,
	as_creature: bool,
	glb_path: String,
	entry_id: String,
	atlas_bundle: Dictionary,
	meta: Dictionary,
	out_eye_materials: Array[ShaderMaterial],
	summary: Dictionary
) -> Material:
	if mat is ShaderMaterial:
		var sm: ShaderMaterial = mat as ShaderMaterial
		if _is_glass_shader_material(sm):
			apply_glass_shader_tier(sm)
		if is_eye_surface or (as_creature and (bool(sm.get_meta("has_eye_cornea", false)) or bool(sm.get_meta("has_eye_luminous", false)))):
			if as_creature:
				sm = sm.duplicate(false) as ShaderMaterial
			if not out_eye_materials.has(sm):
				out_eye_materials.append(sm)
		return sm

	if is_eye_surface:
		var eye_extras: Dictionary = _extract_material_extras(mat, atlas_bundle, surf_name)
		var eye_sem_id: int = EYE_CORNEA_SEMANTIC_ID
		var eye_skey: String = str(eye_extras.get("semanticMaterialKey", "")).strip_edges().to_lower()
		var eye_mname: String = mat.resource_name.to_lower() if mat != null else ""
		if int(eye_extras.get("semanticMaterialId", -1)) == EYE_LUMINOUS_SEMANTIC_ID or eye_skey == "eye_luminous" or eye_mname.contains("eye_luminous") or surf_name.to_lower().contains("eye_luminous"):
			eye_sem_id = EYE_LUMINOUS_SEMANTIC_ID
		var eye_sm: ShaderMaterial = _create_option_b_eye_shader_material(mat, eye_sem_id, atlas_bundle.get("meta_eyelid_color", null))
		if not out_eye_materials.has(eye_sm):
			out_eye_materials.append(eye_sm)
		summary["eye_surfaces"] = int(summary["eye_surfaces"]) + 1
		return eye_sm

	var has_uv: bool = _surface_has_uvs(mesh, surface_idx)
	var has_vcolor: bool = _surface_has_vertex_colors(mesh, surface_idx)

	# 1. Full Blueprint 1.3 / M1 Voxel Atlas PBR ShaderMaterial binding!
	if has_uv:
		var page_rec: Dictionary = _resolve_atlas_page_for_surface(mat, surf_name, atlas_bundle)
		if not page_rec.is_empty():
			return _build_or_get_atlas_shader_material(
				page_rec,
				mat,
				as_creature,
				glb_path,
				atlas_bundle,
				out_eye_materials,
				summary
			)

	# 2. Non-atlas GLTF PBR BaseMaterial3D: preserve textures or apply crisp semantic PBR
	if mat is BaseMaterial3D:
		var orig_bm: BaseMaterial3D = mat as BaseMaterial3D
		var has_gltf_pbr_tex: bool = (
			orig_bm.albedo_texture != null
			or orig_bm.normal_texture != null
			or orig_bm.roughness_texture != null
			or orig_bm.metallic_texture != null
			or orig_bm.ao_texture != null
			or orig_bm.emission_texture != null
		)
		var mat_extras: Dictionary = _extract_material_extras(orig_bm, atlas_bundle, surf_name)
		var mat_key: String = orig_bm.resource_name if not orig_bm.resource_name.is_empty() else surf_name
		var cache_key: String = "pbr_base|%s|%s|%s|%s" % [glb_path, mat_key, str(has_vcolor), str(has_gltf_pbr_tex)]

		var bm: BaseMaterial3D = null
		if not as_creature and not glb_path.is_empty() and _static_material_cache.has(cache_key):
			bm = _static_material_cache[cache_key] as BaseMaterial3D
		else:
			bm = orig_bm.duplicate() as BaseMaterial3D
			if has_gltf_pbr_tex:
				# Preserve full GLTF PBR textures, roughness, metallic, AO, normal, emission untouched!
				if bm.albedo_texture != null:
					bm.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
				# Never double-multiply COLOR_0 onto a textured surface unless mesh explicitly carries vertex colors
				if has_vcolor and bm.albedo_texture == null:
					bm.vertex_color_use_as_albedo = true
			else:
				if has_vcolor:
					bm.vertex_color_use_as_albedo = true
				_apply_semantic_pbr_to_base_material(bm, mat_key, mat_extras)
			if not as_creature and not glb_path.is_empty():
				_static_material_cache[cache_key] = bm
				_register_lru_material_key(glb_path, cache_key)

		if has_gltf_pbr_tex:
			summary["pbr_textured_surfaces"] = int(summary["pbr_textured_surfaces"]) + 1
			if str(summary.get("texture_source", "none")) == "none":
				summary["texture_source"] = "gltf_pbr"
		else:
			summary["pbr_vertex_surfaces"] = int(summary["pbr_vertex_surfaces"]) + 1
			if str(summary.get("texture_source", "none")) == "none":
				summary["texture_source"] = "vertex_pbr"
		if bm.transparency == BaseMaterial3D.TRANSPARENCY_ALPHA:
			summary["translucent_surfaces"] = int(summary["translucent_surfaces"]) + 1
		elif bm.transparency == BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR:
			summary["cutout_surfaces"] = int(summary["cutout_surfaces"]) + 1
		else:
			summary["opaque_surfaces"] = int(summary["opaque_surfaces"]) + 1
		if bm.emission_enabled:
			summary["emissive_surfaces"] = int(summary["emissive_surfaces"]) + 1
		return bm

	if mat == null and has_vcolor:
		var vmat: StandardMaterial3D = _get_shared_vcolor_fallback_material()
		summary["flat_fallback_surfaces"] = int(summary["flat_fallback_surfaces"]) + 1
		summary["opaque_surfaces"] = int(summary["opaque_surfaces"]) + 1
		return vmat

	return mat


func _get_shared_vcolor_fallback_material() -> StandardMaterial3D:
	if _shared_vcolor_fallback_mat == null:
		_shared_vcolor_fallback_mat = StandardMaterial3D.new()
		_shared_vcolor_fallback_mat.vertex_color_use_as_albedo = true
		_shared_vcolor_fallback_mat.roughness = 0.84
	return _shared_vcolor_fallback_mat


func _build_or_get_atlas_shader_material(
	page_rec: Dictionary,
	base_mat: Material,
	as_creature: bool,
	glb_path: String,
	atlas_bundle: Dictionary,
	out_eye_materials: Array[ShaderMaterial],
	summary: Dictionary
) -> Material:
	var page_key: String = str(page_rec.get("page_key", "atlas_page"))
	var bucket: String = str(page_rec.get("bucket", "opaque"))
	var pass_mode: String = str(page_rec.get("pass_mode", "opaque"))
	var albedo_tex: Texture2D = page_rec.get("albedo_ao", null) as Texture2D
	if albedo_tex == null and base_mat is BaseMaterial3D:
		albedo_tex = (base_mat as BaseMaterial3D).albedo_texture
	if albedo_tex == null:
		albedo_tex = _get_white_albedo_ao_texture()

	var mat_rg8_tex: Texture2D = page_rec.get("mat_rg8_ba", null) as Texture2D
	var ao4_tex: Texture2D = page_rec.get("ao4", null) as Texture2D
	if ao4_tex != null and ao4_tex != _shared_zero_ao4_tex:
		ao4_tex = _compact_ao4_texture_rgba4444(ao4_tex)
		page_rec["ao4"] = ao4_tex
	var cov_emi_tex: Texture2D = page_rec.get("coverage_emissive", null) as Texture2D
	var mat_id_tex: Texture2D = page_rec.get("mat_id", null) as Texture2D

	var meta_has_eye: bool = bool(atlas_bundle.get("meta_has_eye_cornea", false)) or bool(atlas_bundle.get("meta_has_eye_luminous", false))
	var page_has_eye: bool = as_creature and _page_contains_eye_cornea(page_rec, meta_has_eye)
	var page_has_luminous: bool = as_creature and bool(page_rec.get("has_eye_luminous", false))

	var shader_res: Shader = get_voxel_shader_for_pass(pass_mode)
	if shader_res == null:
		return base_mat

	albedo_tex = _ensure_albedo_mipmaps_static(albedo_tex)
	var tint: Color = Color(1.0, 1.0, 1.0, 0.76 if pass_mode == "translucent" else 1.0)
	if base_mat is BaseMaterial3D:
		var bm_tint: Color = (base_mat as BaseMaterial3D).albedo_color
		tint = Color(bm_tint.r, bm_tint.g, bm_tint.b, bm_tint.a if pass_mode == "translucent" else 1.0)
	var meta_lid_col: Variant = atlas_bundle.get("meta_eyelid_color", null)

	var cache_key: String = _build_atlas_material_template_key(
		page_key,
		pass_mode,
		bucket,
		page_has_eye,
		albedo_tex,
		mat_rg8_tex,
		mat_id_tex,
		ao4_tex,
		cov_emi_tex,
		tint,
		meta_lid_col
	)
	var template_sm: ShaderMaterial = null
	if _static_material_cache.has(cache_key):
		template_sm = _static_material_cache[cache_key] as ShaderMaterial
		_shader_material_template_hits += 1
	else:
		_shader_material_template_misses += 1
		if albedo_tex != null:
			if bool(albedo_tex.get_meta("vram_compressed", false)):
				_vram_albedo_ctex_loads += 1
			else:
				_raw_albedo_png_loads += 1
		template_sm = ShaderMaterial.new()
		template_sm.shader = shader_res
		template_sm.resource_name = page_key
		template_sm.set_shader_parameter("albedo_ao_tex", albedo_tex)

		if mat_rg8_tex != null:
			template_sm.set_shader_parameter("mat_rg8_ba_tex", mat_rg8_tex)
			template_sm.set_shader_parameter("use_mat_rg8_ba_tex", true)
			template_sm.set_shader_parameter("use_mat_id_tex", false)
		elif mat_id_tex != null:
			template_sm.set_shader_parameter("mat_id_tex", mat_id_tex)
			template_sm.set_shader_parameter("use_mat_rg8_ba_tex", false)
			template_sm.set_shader_parameter("use_mat_id_tex", true)
		else:
			template_sm.set_shader_parameter("use_mat_rg8_ba_tex", false)
			template_sm.set_shader_parameter("use_mat_id_tex", false)

		if ao4_tex != null:
			template_sm.set_shader_parameter("ao4_tex", ao4_tex)
			template_sm.set_shader_parameter("use_ao4_tex", true)
		else:
			template_sm.set_shader_parameter("use_ao4_tex", false)

		if cov_emi_tex != null:
			template_sm.set_shader_parameter("coverage_emissive_tex", cov_emi_tex)
			template_sm.set_shader_parameter("use_coverage_emissive_tex", true)
		else:
			template_sm.set_shader_parameter("use_coverage_emissive_tex", false)

		template_sm.set_shader_parameter("use_vertex_ao4", false)
		template_sm.set_shader_parameter("is_translucent", pass_mode == "translucent")
		template_sm.set_shader_parameter("enable_eye_cornea", page_has_eye)
		if page_has_eye and meta_lid_col is Color:
			template_sm.set_shader_parameter("eye_eyelid_color", meta_lid_col as Color)
		template_sm.set_shader_parameter("ao_strength", 0.78)
		template_sm.set_shader_parameter("emissive_strength", 2.4 if bucket == "emissive" else 2.0)
		template_sm.set_shader_parameter("wetness_factor", 0.0)
		template_sm.set_shader_parameter("default_roughness", 0.84)
		template_sm.set_shader_parameter("default_metallic", 0.0)
		template_sm.set_shader_parameter("albedo_tint", tint)
		template_sm.set_shader_parameter(
			"wood_gloss_preserve_below",
			float(SeedWorldgenConfig.get_value("lighting_peeper", "wood_gloss_preserve_below", 0.42))
		)
		template_sm.set_meta("atlas_page_key", page_key)
		template_sm.set_meta("render_pass", pass_mode)
		template_sm.set_meta("render_bucket", bucket)
		template_sm.set_meta("has_eye_cornea", page_has_eye)
		template_sm.set_meta("has_eye_luminous", page_has_luminous)
		_static_material_cache[cache_key] = template_sm

	if not glb_path.is_empty():
		_register_lru_material_key(glb_path, cache_key)

	# Share cached ShaderMaterial templates across all compatible static props, buildings,
	# AND non-eye creature body/armor/LOD pages! Only duplicate when a creature surface
	# genuinely requires isolated per-actor non-instance uniforms (Option B eye blink/glow).
	var out_sm: ShaderMaterial = template_sm
	var needs_unique_uniforms: bool = (as_creature and page_has_eye)
	if needs_unique_uniforms:
		out_sm = template_sm.duplicate(false) as ShaderMaterial
		out_sm.set_meta("atlas_page_key", page_key)
		out_sm.set_meta("render_pass", pass_mode)
		out_sm.set_meta("render_bucket", bucket)
		out_sm.set_meta("has_eye_cornea", page_has_eye)
		out_sm.set_meta("has_eye_luminous", page_has_luminous)
		if not out_eye_materials.has(out_sm):
			out_eye_materials.append(out_sm)
			summary["eye_surfaces"] = int(summary["eye_surfaces"]) + 1

	summary["atlas_shader_surfaces"] = int(summary["atlas_shader_surfaces"]) + 1
	if pass_mode == "translucent":
		summary["translucent_surfaces"] = int(summary["translucent_surfaces"]) + 1
	elif pass_mode == "cutout":
		summary["cutout_surfaces"] = int(summary["cutout_surfaces"]) + 1
	else:
		summary["opaque_surfaces"] = int(summary["opaque_surfaces"]) + 1
	if bucket == "emissive":
		summary["emissive_surfaces"] = int(summary["emissive_surfaces"]) + 1

	var bound_ch: Array = summary["bound_channels"] as Array
	if albedo_tex != null:
		_record_unique_str(bound_ch, "albedo_ao")
	if ao4_tex != null:
		_record_unique_str(bound_ch, "ao4")
	if mat_rg8_tex != null:
		_record_unique_str(bound_ch, "mat_rg8_ba")
	elif mat_id_tex != null:
		_record_unique_str(bound_ch, "mat_id")
	if cov_emi_tex != null:
		_record_unique_str(bound_ch, "coverage_emissive")
	_record_unique_str(summary["atlas_pages"] as Array, page_key)

	var p_src: String = str(page_rec.get("texture_source", "none"))
	var cur_src: String = str(summary.get("texture_source", "none"))
	if cur_src == "none":
		summary["texture_source"] = p_src
	elif cur_src != p_src and p_src != "none":
		summary["texture_source"] = "mixed"

	return out_sm


static func _tex_rid_token(tex: Texture2D) -> String:
	if tex == null:
		return "0"
	var rid_id: int = tex.get_rid().get_id()
	return str(rid_id) if rid_id != 0 else ("i%d" % tex.get_instance_id())


static func _build_atlas_material_template_key(
	page_key: String,
	pass_mode: String,
	bucket: String,
	page_has_eye: bool,
	albedo_tex: Texture2D,
	mat_rg8_tex: Texture2D,
	mat_id_tex: Texture2D,
	ao4_tex: Texture2D,
	cov_emi_tex: Texture2D,
	tint: Color,
	eyelid_col: Variant
) -> String:
	var lid_tok: String = ""
	if page_has_eye and eyelid_col is Color:
		var lc: Color = eyelid_col as Color
		lid_tok = "%d,%d,%d" % [int(round(lc.r * 255.0)), int(round(lc.g * 255.0)), int(round(lc.b * 255.0))]
	return "atlas_tpl|%s|%s|%s|%d|%s,%s,%s,%s,%s|%d,%d,%d,%d|%s" % [
		page_key,
		pass_mode,
		bucket,
		1 if page_has_eye else 0,
		_tex_rid_token(albedo_tex),
		_tex_rid_token(mat_rg8_tex),
		_tex_rid_token(mat_id_tex),
		_tex_rid_token(ao4_tex),
		_tex_rid_token(cov_emi_tex),
		int(round(tint.r * 255.0)),
		int(round(tint.g * 255.0)),
		int(round(tint.b * 255.0)),
		int(round(tint.a * 255.0)),
		lid_tok,
	]


static func apply_instance_shader_params(root_node: Node, params: Dictionary) -> int:
	if root_node == null or not is_instance_valid(root_node) or params.is_empty():
		return 0
	var updated: int = 0
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			for p_k: Variant in params.keys():
				mi.set_instance_shader_parameter(StringName(str(p_k)), params[p_k])
			updated += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return updated


func _apply_semantic_pbr_to_base_material(
	bm: BaseMaterial3D,
	mat_key: String,
	mat_extras: Dictionary
) -> void:
	var sem_id: int = int(mat_extras.get("semanticMaterialId", 0))
	var sem_key: String = str(mat_extras.get("semanticMaterialKey", mat_key)).strip_edges().to_lower()

	if sem_id == 0 and not sem_key.is_empty():
		if sem_key.contains("brass") or sem_key.contains("bronze") or sem_key.contains("copper") or sem_key.contains("gold"):
			sem_id = 10
		elif sem_key.contains("forged") or sem_key.contains("iron") or sem_key.contains("steel") or sem_key.contains("metal"):
			sem_id = 9
		elif sem_key.contains("emissive") or sem_key.contains("lantern") or sem_key.contains("lamp") or sem_key.contains("glow"):
			sem_id = 18
		elif sem_key.contains("glass") or sem_key.contains("crystal"):
			sem_id = 17
		elif sem_key.contains("glaze") or sem_key.contains("ceramic") or sem_key.contains("porcelain"):
			sem_id = 27
		elif sem_key.contains("timber") or sem_key.contains("wood") or sem_key.contains("endgrain") or sem_key.contains("plank"):
			sem_id = 5
		elif sem_key.contains("plaster") or sem_key.contains("stucco"):
			sem_id = 4
		elif sem_key.contains("tile") or sem_key.contains("slate") or sem_key.contains("roof"):
			sem_id = 6
		elif sem_key.contains("stone") or sem_key.contains("ashlar") or sem_key.contains("brick") or sem_key.contains("basalt"):
			sem_id = 2
		elif sem_key.contains("eyelid"):
			sem_id = 31
		elif sem_key.contains("skin"):
			sem_id = 32

	match sem_id:
		2, 3:
			bm.roughness = 0.88
			bm.metallic = 0.0
			bm.metallic_specular = 0.42
		4:
			bm.roughness = 0.85
			bm.metallic = 0.0
			bm.metallic_specular = 0.36
		5, 28:
			bm.roughness = 0.76
			bm.metallic = 0.0
			bm.metallic_specular = 0.44
		6:
			bm.roughness = 0.58
			bm.metallic = 0.04
			bm.metallic_specular = 0.56
		7, 12, 14, 15, 22, 23, 24, 26:
			bm.roughness = 0.90
			bm.metallic = 0.0
			bm.metallic_specular = 0.34
		8, 9, 11:
			bm.roughness = clampf(bm.roughness, 0.28, 0.40) if bm.roughness < 0.6 else 0.34
			bm.metallic = maxf(bm.metallic, 0.82)
			bm.metallic_specular = 0.64
		10:
			bm.roughness = clampf(bm.roughness, 0.24, 0.34) if bm.roughness < 0.6 else 0.28
			bm.metallic = maxf(bm.metallic, 0.88)
			bm.metallic_specular = 0.70
		13:
			bm.roughness = 0.46
			bm.metallic = 0.02
			bm.metallic_specular = 0.56
		16:
			bm.roughness = 0.52
			bm.metallic = 0.06
			bm.metallic_specular = 0.58
		17, 25:
			bm.roughness = 0.14 if sem_id == 17 else 0.18
			bm.metallic = 0.05
			bm.metallic_specular = 0.82
			bm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
			bm.cull_mode = BaseMaterial3D.CULL_DISABLED
			bm.depth_draw_mode = BaseMaterial3D.DEPTH_DRAW_OPAQUE_ONLY
		18:
			bm.roughness = 0.45
			bm.metallic = 0.0
			bm.emission_enabled = true
			if bm.emission.get_luminance() < 0.05:
				bm.emission = Color(1.0, 0.78, 0.42, 1.0)
			bm.emission_energy_multiplier = maxf(bm.emission_energy_multiplier, 1.85)
		27:
			bm.roughness = 0.38
			bm.metallic = 0.04
			bm.metallic_specular = 0.74
			bm.clearcoat_enabled = true
			bm.clearcoat = 0.48
			bm.clearcoat_roughness = 0.14
		31, 32:
			bm.roughness = 0.64
			bm.metallic = 0.0
			bm.metallic_specular = 0.40
		_:
			pass


func _surface_has_uvs(mesh: Mesh, surface_idx: int) -> bool:
	if mesh == null or surface_idx < 0 or surface_idx >= mesh.get_surface_count():
		return false
	if mesh is ArrayMesh:
		return bool(mesh.surface_get_format(surface_idx) & Mesh.ARRAY_FORMAT_TEX_UV)
	var arrays: Array = mesh.surface_get_arrays(surface_idx)
	if arrays.size() <= Mesh.ARRAY_TEX_UV:
		return false
	var uv_arr: Variant = arrays[Mesh.ARRAY_TEX_UV]
	return uv_arr is PackedVector2Array and not (uv_arr as PackedVector2Array).is_empty()


func _surface_has_vertex_colors(mesh: Mesh, surface_idx: int) -> bool:
	if mesh == null or surface_idx < 0 or surface_idx >= mesh.get_surface_count():
		return false
	if mesh is ArrayMesh:
		return bool(mesh.surface_get_format(surface_idx) & Mesh.ARRAY_FORMAT_COLOR)
	var arrays: Array = mesh.surface_get_arrays(surface_idx)
	if arrays.size() <= Mesh.ARRAY_COLOR:
		return false
	var col_arr: Variant = arrays[Mesh.ARRAY_COLOR]
	return col_arr is PackedColorArray and not (col_arr as PackedColorArray).is_empty()


func _get_glass_fast_shader() -> Shader:
	if _glass_fast_shader == null and ResourceLoader.exists(GLASS_FAST_SHADER_PATH):
		var loaded: Resource = ResourceLoader.load(GLASS_FAST_SHADER_PATH)
		if loaded is Shader:
			_glass_fast_shader = loaded as Shader
	return _glass_fast_shader


func _get_glass_ultra_shader() -> Shader:
	if _glass_shader == null and ResourceLoader.exists(GLASS_SHADER_PATH):
		var loaded: Resource = ResourceLoader.load(GLASS_SHADER_PATH)
		if loaded is Shader:
			_glass_shader = loaded as Shader
	return _glass_shader


func _get_voxel_shader() -> Shader:
	if _voxel_shader == null and ResourceLoader.exists(VOXEL_ATLAS_SHADER_PATH):
		var loaded: Resource = ResourceLoader.load(VOXEL_ATLAS_SHADER_PATH)
		if loaded is Shader:
			_voxel_shader = loaded as Shader
	return _voxel_shader


func _get_voxel_cutout_shader() -> Shader:
	if _voxel_cutout_shader != null:
		return _voxel_cutout_shader
	var base_sh: Shader = _get_voxel_shader()
	if base_sh == null:
		return null
	var src: String = base_sh.code
	src = src.replace(VOXEL_RENDER_MODE_OPAQUE, "render_mode cull_disabled, depth_draw_opaque;")
	src = src.replace(VOXEL_PASS_MODE_HOOK, "ALPHA = coverage_val;\n\tALPHA_SCISSOR_THRESHOLD = alpha_scissor_threshold;")
	var cutout_sh: Shader = Shader.new()
	cutout_sh.code = src
	_voxel_cutout_shader = cutout_sh
	return _voxel_cutout_shader


func _get_voxel_translucent_shader() -> Shader:
	if _voxel_translucent_shader != null:
		return _voxel_translucent_shader
	var base_sh: Shader = _get_voxel_shader()
	if base_sh == null:
		return null
	var src: String = base_sh.code
	src = src.replace(VOXEL_RENDER_MODE_OPAQUE, "render_mode cull_disabled, depth_draw_never, blend_mix;")
	src = src.replace(VOXEL_PASS_MODE_HOOK, "ALPHA = clamp(coverage_val * albedo_tint.a, 0.05, 0.96);")
	var trans_sh: Shader = Shader.new()
	trans_sh.code = src
	_voxel_translucent_shader = trans_sh
	return _voxel_translucent_shader


func _get_eye_mat_id_texture() -> ImageTexture:
	if _eye_mat_id_tex == null:
		var img: Image = Image.create(1, 1, false, Image.FORMAT_RGBA8)
		img.set_pixel(0, 0, Color(float(EYE_CORNEA_SEMANTIC_ID) / 255.0, 0.12, 0.0, 0.0))
		_eye_mat_id_tex = ImageTexture.create_from_image(img)
	return _eye_mat_id_tex


func _get_luminous_eye_mat_id_texture() -> ImageTexture:
	if _luminous_eye_mat_id_tex == null:
		var img: Image = Image.create(1, 1, false, Image.FORMAT_RGBA8)
		img.set_pixel(0, 0, Color(float(EYE_LUMINOUS_SEMANTIC_ID) / 255.0, 0.16, 0.0, 0.90))
		_luminous_eye_mat_id_tex = ImageTexture.create_from_image(img)
	return _luminous_eye_mat_id_tex


func _get_white_albedo_ao_texture() -> ImageTexture:
	if _white_albedo_ao_tex == null:
		var img: Image = Image.create(1, 1, false, Image.FORMAT_RGBA8)
		img.set_pixel(0, 0, Color(1.0, 1.0, 1.0, 1.0))
		_white_albedo_ao_tex = ImageTexture.create_from_image(img)
	return _white_albedo_ao_tex


func _create_option_b_eye_shader_material(
	base_mat: Material = null,
	semantic_id: int = EYE_CORNEA_SEMANTIC_ID,
	eyelid_override: Variant = null
) -> ShaderMaterial:
	var sm: ShaderMaterial = ShaderMaterial.new()
	var shader: Shader = _get_voxel_shader()
	if shader != null:
		sm.shader = shader

	var is_luminous: bool = (semantic_id == EYE_LUMINOUS_SEMANTIC_ID)
	var albedo_tex: Texture2D = _get_white_albedo_ao_texture()
	var tint: Color = Color(1.0, 1.0, 1.0, 1.0) if is_luminous else Color(0.86, 0.88, 0.84, 1.0)
	if base_mat is BaseMaterial3D:
		var bm: BaseMaterial3D = base_mat as BaseMaterial3D
		if bm.albedo_texture != null:
			albedo_tex = bm.albedo_texture
		tint = bm.albedo_color

	var lid_color: Color = eyelid_override as Color if eyelid_override is Color else Color(0.32, 0.26, 0.22, 1.0)
	sm.set_shader_parameter("albedo_ao_tex", albedo_tex)
	sm.set_shader_parameter("mat_id_tex", _get_luminous_eye_mat_id_texture() if is_luminous else _get_eye_mat_id_texture())
	sm.set_shader_parameter("use_mat_rg8_ba_tex", false)
	sm.set_shader_parameter("use_ao4_tex", false)
	sm.set_shader_parameter("use_coverage_emissive_tex", false)
	sm.set_shader_parameter("use_mat_id_tex", true)
	sm.set_shader_parameter("use_vertex_ao4", false)
	sm.set_shader_parameter("is_translucent", false)
	sm.set_shader_parameter("enable_eye_cornea", true)
	sm.set_shader_parameter("eye_blink_closed", 0.0)
	sm.set_shader_parameter("eye_pupil_dilation", 0.5)
	sm.set_shader_parameter("eye_tint_color", tint)
	sm.set_shader_parameter("eye_eyelid_color", lid_color)
	sm.set_shader_parameter("eye_night_glow", 0.65 if is_luminous else 0.0)
	sm.set_shader_parameter("eye_catchlight_gain", 0.92)
	sm.set_shader_parameter("eye_shutter_steps", 4)
	sm.set_shader_parameter("eye_shutter_step", 0)
	sm.set_shader_parameter("eye_recess_depth_vox", 1.0)
	sm.set_meta("has_eye_cornea", not is_luminous)
	sm.set_meta("has_eye_luminous", is_luminous)
	sm.set_meta("render_pass", "opaque")
	return sm


func _attach_option_b_eye_sockets(
	root_node: Node3D,
	meta: Dictionary,
	eye_sockets: Array
) -> ShaderMaterial:
	var eye_sm: ShaderMaterial = _create_option_b_eye_shader_material(null)
	var parent_anchor: Node3D = root_node
	var skel: Skeleton3D = _find_skeleton(root_node)
	if skel != null:
		var head_idx: int = skel.find_bone("head")
		if head_idx < 0:
			head_idx = skel.find_bone("Head")
		if head_idx >= 0:
			var att: BoneAttachment3D = BoneAttachment3D.new()
			att.name = "OptionBEyeSockets"
			att.bone_name = skel.get_bone_name(head_idx)
			skel.add_child(att)
			parent_anchor = att

	# Build tiny hard-edged recessed micro-voxel corneal quads (never SphereMesh).
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var vox_size: float = maxf(0.012, float(meta.get("voxelSizeMeters", 0.016)))
	var quad_half: Vector3 = Vector3(vox_size * 0.75, vox_size * 0.75, vox_size * 0.25)

	if not eye_sockets.is_empty():
		for sock_raw: Variant in eye_sockets:
			if not (sock_raw is Dictionary):
				continue
			var sock: Dictionary = sock_raw as Dictionary
			var lpos: Vector3 = sock.get("local_position", Vector3.ZERO) as Vector3
			_append_voxel_prism_to_surface(st, lpos, quad_half * 2.0, Color(0.92, 0.94, 0.90, 1.0))
	else:
		_append_voxel_prism_to_surface(st, Vector3(-vox_size * 2.4, vox_size * 1.2, vox_size * 2.6), quad_half * 2.0, Color(0.92, 0.94, 0.90, 1.0))
		_append_voxel_prism_to_surface(st, Vector3(vox_size * 2.4, vox_size * 1.2, vox_size * 2.6), quad_half * 2.0, Color(0.92, 0.94, 0.90, 1.0))

	st.generate_normals()
	var eye_mesh: ArrayMesh = st.commit()
	var eye_mi: MeshInstance3D = MeshInstance3D.new()
	eye_mi.name = "OptionBRecessedEyeCornea"
	eye_mi.mesh = eye_mesh
	eye_mi.material_override = eye_sm
	parent_anchor.add_child(eye_mi)
	return eye_sm


const TIER1_OPEN_WORD_TOKENS: Array[String] = [
	"pavilion",
	"arcade",
	"stall",
	"stalls",
	"bazaar",
	"bzr",
	"canopy",
	"awning",
	"gazebo",
	"pergola",
	"arbor",
	"portico",
	"cloister",
	"gatehouse",
	"tollgate",
	"barbican",
	"gate",
	"bridge",
	"brg",
	"causeway",
	"jetty",
	"pier",
	"dock",
	"quay",
	"slipway",
	"boathouse",
	"drydock",
	"shipyard",
	"bandstand",
	"wayshrine",
	"ruin",
	"ruins",
	"observatory",
	"belfry",
	"corral",
	"ring",
	"shed",
	"barricade",
	"arch",
]

const TIER2_ENCLOSED_WORD_TOKENS: Array[String] = [
	"tavern",
	"inn",
	"alehall",
	"teahouse",
	"meadery",
	"lodge",
	"guild",
	"smithy",
	"forge",
	"foundry",
	"workshop",
	"bakery",
	"apothecary",
	"alchemist",
	"bookshop",
	"shop",
	"shophouse",
	"house",
	"office",
	"cottage",
	"fishercot",
	"manor",
	"villa",
	"chancery",
	"chapel",
	"cathedral",
	"abbey",
	"sanctum",
	"temple",
	"barracks",
	"guardhouse",
	"granary",
	"warehouse",
	"bathhouse",
	"library",
	"archive",
	"hall",
	"keep",
	"tower",
	"cider",
	"yurt",
	"hut",
]


static func _split_id_words(clean_id: String) -> Dictionary:
	var words: Dictionary = {}
	for tok: String in clean_id.split("_", false):
		words[tok] = true
	return words


## Classify a catalog building/complex into Hybrid 3-Tier architecture:
##   - tier1_seamless: open/semi-open walkable structures (stalls, pavilions, arcades,
##     gatehouses, bridges, docks, open ruins/shrines) -> hollow/trimesh walkable collision.
##   - tier2_instanced_cell: enclosed buildings (taverns, shops, smithies, guild halls,
##     cottages, temples, keeps) -> exterior shell + DoorPortal -> < 80ms offset interior cell.
##   - tier3_modular_landmark: explicitly tagged signature modular mega-interiors.
static func classify_building_interior_tier(
	entry_id: String,
	meta: Dictionary = {},
	opts: Dictionary = {}
) -> Dictionary:
	var clean_id: String = entry_id.strip_edges().to_lower()
	var words: Dictionary = _split_id_words(clean_id)
	var cat: String = str(opts.get("category", meta.get("category", ""))).strip_edges().to_lower()
	var is_building: bool = (cat in ["building", "complex"]) or bool(opts.get("walkable_open_structure", false)) or opts.has("interior_tier") or meta.has("interiorTier") or meta.has("interior_tier")
	if not is_building:
		for prefix: String in ["bld_", "inn_", "bzr_", "brg_", "civ_", "tpl_", "dwl_", "fort_", "bdr_", "bnd_", "exp_", "agr_", "art_", "wrk_", "frm_", "trn_"]:
			if clean_id.begins_with(prefix):
				is_building = true
				break

	if not is_building:
		return {
			"tier": "non_building",
			"open_structure": false,
			"needs_hollow_collider": false,
			"room_archetype": "",
			"single_box_collider": false,
			"reason": "non_building_category",
		}

	var colliders_raw: Variant = meta.get("colliders", null)
	var col_count: int = (colliders_raw as Array).size() if (colliders_raw is Array) else 0
	var single_box: bool = col_count <= 1
	var blocking_walkthrough_box: bool = _has_walkthrough_blocking_collider(meta, colliders_raw)

	var explicit_tier: String = str(opts.get("interior_tier", meta.get("interiorTier", meta.get("interior_tier", "")))).strip_edges().to_lower()
	if bool(opts.get("walkable_open_structure", false)):
		explicit_tier = "tier1_seamless"
	if explicit_tier in ["seamless", "tier1", "tier1_seamless", "open"]:
		return {
			"tier": "tier1_seamless",
			"open_structure": true,
			"needs_hollow_collider": true,
			"room_archetype": "",
			"single_box_collider": single_box,
			"reason": "explicit_tier1_override",
		}
	if explicit_tier in ["instanced_cell", "tier2", "tier2_instanced_cell", "enclosed"]:
		return {
			"tier": "tier2_instanced_cell",
			"open_structure": false,
			"needs_hollow_collider": false,
			"room_archetype": _infer_interior_room_archetype(clean_id, meta, opts),
			"single_box_collider": single_box,
			"reason": "explicit_tier2_override",
		}
	if explicit_tier in ["modular_landmark", "tier3", "tier3_modular_landmark"]:
		return {
			"tier": "tier3_modular_landmark",
			"open_structure": true,
			"needs_hollow_collider": false,
			"room_archetype": _infer_interior_room_archetype(clean_id, meta, opts),
			"single_box_collider": single_box,
			"reason": "explicit_tier3_override",
		}

	var open_hit: String = ""
	for tok: String in TIER1_OPEN_WORD_TOKENS:
		if words.has(tok):
			open_hit = tok
			break

	var enclosed_hit: String = ""
	for etok: String in TIER2_ENCLOSED_WORD_TOKENS:
		if words.has(etok):
			enclosed_hit = etok
			break

	# Suffix/structural noun wins for compound names like "coral_arcade_customs_house" (enclosed house)
	# vs "morningstar_covered_arcade_market" / "roadside_wayfarer_pavilion" / "ironthorn_pass_gatehouse_arch" (open).
	var parts: PackedStringArray = clean_id.split("_", false)
	var tail_word: String = parts[parts.size() - 1] if parts.size() > 0 else ""
	var is_tail_enclosed: bool = tail_word in ["house", "tavern", "inn", "shop", "shophouse", "office", "chapel", "cathedral", "cottage", "fishercot", "manor", "villa", "hall", "smithy", "forge", "bakery", "apothecary", "library", "keep", "barracks", "lodge", "yurt", "hut"]
	var is_tail_open: bool = tail_word in ["pavilion", "arcade", "stall", "stalls", "canopy", "gazebo", "pergola", "arbor", "gatehouse", "tollgate", "gate", "arch", "bridge", "causeway", "jetty", "pier", "dock", "quay", "boathouse", "shipyard", "ruin", "ruins", "corral", "ring", "shed", "barricade", "belfry", "wayshrine", "cloister", "market"]
	var is_open_structure: bool = false
	if is_tail_open or clean_id.begins_with("bzr_") or clean_id.begins_with("brg_"):
		is_open_structure = not is_tail_enclosed
	elif not open_hit.is_empty() and enclosed_hit.is_empty():
		is_open_structure = true

	if is_open_structure:
		return {
			"tier": "tier1_seamless",
			"open_structure": true,
			"needs_hollow_collider": single_box or blocking_walkthrough_box or bool(opts.get("force_trimesh_collider", false)),
			"room_archetype": "",
			"single_box_collider": single_box,
			"reason": "open_structure_token:" + (open_hit if not open_hit.is_empty() else tail_word),
		}

	return {
		"tier": "tier2_instanced_cell",
		"open_structure": false,
		"needs_hollow_collider": false,
		"room_archetype": _infer_interior_room_archetype(clean_id, meta, opts),
		"single_box_collider": single_box,
		"reason": "enclosed_building:" + (enclosed_hit if not enclosed_hit.is_empty() else "default_enclosed"),
	}


static func _has_walkthrough_blocking_collider(meta: Dictionary, colliders_raw: Variant) -> bool:
	if not (colliders_raw is Array):
		return true
	var cols: Array = colliders_raw as Array
	if cols.size() <= 1:
		return true
	var b_dict: Dictionary = meta.get("bounds", {}) as Dictionary if (meta.get("bounds", null) is Dictionary) else {}
	var sz_dict: Dictionary = b_dict.get("size", {}) as Dictionary if (b_dict.get("size", null) is Dictionary) else {}
	var total_area: float = maxf(0.1, float(sz_dict.get("x", 6.0)) * float(sz_dict.get("z", 6.0)))
	for c_raw: Variant in cols:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var cb: Dictionary = c.get("bounds", c) as Dictionary if (c.get("bounds", null) is Dictionary) else c
		if cb.has("min") and cb.has("max"):
			var mn: Vector3 = _parse_vec3_static(cb["min"], Vector3.ZERO)
			var mx: Vector3 = _parse_vec3_static(cb["max"], Vector3.ZERO)
			var area: float = maxf(0.0, mx.x - mn.x) * maxf(0.0, mx.z - mn.z)
			if area >= total_area * 0.50 and mn.y <= 0.60 and mx.y >= 1.80:
				return true
	return false


static func _parse_vec3_static(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", fallback.x)), float(d.get("y", fallback.y)), float(d.get("z", fallback.z)))
	return fallback


static func _infer_interior_room_archetype(clean_id: String, meta: Dictionary, opts: Dictionary) -> String:
	var explicit: String = str(opts.get("room_archetype", meta.get("roomArchetype", meta.get("room_archetype", "")))).strip_edges().to_lower()
	if not explicit.is_empty():
		return explicit
	if clean_id.contains("tavern") or clean_id.contains("inn") or clean_id.contains("alehall") or clean_id.contains("teahouse") or clean_id.contains("meadery") or clean_id.contains("lodge"):
		return "tavern_inn"
	if clean_id.contains("smithy") or clean_id.contains("forge") or clean_id.contains("foundry") or clean_id.contains("anvil") or clean_id.contains("kiln") or clean_id.contains("workshop") or clean_id.begins_with("art_") or clean_id.begins_with("wrk_"):
		return "blacksmith_forge"
	if clean_id.contains("guild") or clean_id.contains("council") or clean_id.contains("bounty") or clean_id.contains("auction"):
		return "guild_hall"
	if clean_id.contains("apothecary") or clean_id.contains("alchem") or clean_id.contains("herb"):
		return "alchemist_apothecary"
	if clean_id.contains("library") or clean_id.contains("archive") or clean_id.contains("study") or clean_id.contains("scriptorium"):
		return "library_study"
	if clean_id.contains("bakery") or clean_id.contains("kitchen") or clean_id.contains("mill") or clean_id.contains("cider"):
		return "kitchen_bakery"
	if clean_id.contains("temple") or clean_id.contains("chapel") or clean_id.contains("cathedral") or clean_id.contains("abbey") or clean_id.contains("sanctum") or clean_id.contains("shrine") or clean_id.begins_with("tpl_"):
		return "temple_shrine"
	if clean_id.contains("manor") or clean_id.contains("chancery") or clean_id.contains("noble") or clean_id.contains("villa") or clean_id.contains("palace") or clean_id.contains("keep"):
		return "noble_hall"
	if clean_id.contains("barracks") or clean_id.contains("guardhouse") or clean_id.contains("garrison") or clean_id.contains("watchpost"):
		return "guardhouse_barracks"
	if clean_id.contains("customs") or clean_id.contains("harbormaster") or clean_id.contains("weigh_house") or clean_id.contains("lighthouse"):
		return "harbor_customs_dock"
	if clean_id.contains("bathhouse") or clean_id.contains("hotspring") or clean_id.contains("spa"):
		return "bathhouse_courtyard"
	if clean_id.contains("warehouse") or clean_id.contains("granary") or clean_id.contains("cellar") or clean_id.contains("stable") or clean_id.contains("barn"):
		return "warehouse_cellar"
	if clean_id.contains("cottage") or clean_id.contains("fishercot") or clean_id.contains("house") or clean_id.contains("rowhouse") or clean_id.contains("home") or clean_id.begins_with("dwl_"):
		return "peasant_home"
	return "shop_market_interior"


func _build_collision_body(
	meta: Dictionary,
	bounds: AABB,
	visual_node: Node3D = null,
	lod_nodes: Dictionary = {},
	interior_tier_info: Dictionary = {},
	opts: Dictionary = {},
	glb_path: String = ""
) -> StaticBody3D:
	var body: StaticBody3D = StaticBody3D.new()
	body.name = "HydratedCollision"
	var added: int = 0

	var want_hollow: bool = bool(opts.get("walkable_open_structure", false)) or (
		bool(opts.get("auto_tier1_walkable_collider", true))
		and str(interior_tier_info.get("tier", "")) == "tier1_seamless"
		and bool(interior_tier_info.get("needs_hollow_collider", false))
	)
	if want_hollow:
		var hollow_opts: Dictionary = {
			"walkable_open_structure": true,
			"allow_lod0_trimesh": bool(opts.get("allow_lod0_trimesh", false)),
		}
		var tri_added: int = _add_trimesh_walkable_colliders(body, visual_node, lod_nodes, glb_path, hollow_opts, bounds)
		if tri_added > 0:
			var shape_kind: String = str(body.get_meta("collision_shape_kind", "lod2_trimesh"))
			if shape_kind == "compound_box":
				body.set_meta("collision_mode", "tier1_hollow_frame")
			elif shape_kind == "convex":
				body.set_meta("collision_mode", "tier1_convex")
			else:
				body.set_meta("collision_mode", "tier1_hollow_trimesh")
			return body
		var frame_added: int = _add_hollow_open_frame_colliders(body, bounds)
		if frame_added > 0:
			body.set_meta("collision_mode", "tier1_hollow_frame")
			return body

	if bool(opts.get("use_mesh_collider", false)):
		var mesh_col_added: int = _add_trimesh_walkable_colliders(
			body,
			visual_node,
			lod_nodes,
			glb_path,
			{
				"walkable_open_structure": false,
				"allow_lod0_trimesh": bool(opts.get("allow_lod0_trimesh", false)),
			},
			bounds
		)
		if mesh_col_added > 0:
			var mk_kind: String = str(body.get_meta("collision_shape_kind", "convex"))
			body.set_meta("collision_mode", "mesh_" + mk_kind)
			return body

	var colliders_raw: Variant = meta.get("colliders", null)
	if colliders_raw is Array and not (colliders_raw as Array).is_empty():
		for i: int in range((colliders_raw as Array).size()):
			var item: Variant = (colliders_raw as Array)[i]
			if not (item is Dictionary):
				continue
			var c_dict: Dictionary = item as Dictionary
			var col_shape: CollisionShape3D = _build_single_collider_shape(c_dict, i)
			if col_shape != null:
				body.add_child(col_shape)
				added += 1
		if added > 0:
			body.set_meta("collision_mode", "box_list")

	if added == 0 and bounds.size.length_squared() > 1e-6:
		var col: CollisionShape3D = CollisionShape3D.new()
		col.name = "BoundsCollider"
		var box: BoxShape3D = BoxShape3D.new()
		box.size = Vector3(
			maxf(bounds.size.x, 0.1),
			maxf(bounds.size.y, 0.1),
			maxf(bounds.size.z, 0.1)
		)
		col.shape = box
		col.position = bounds.get_center()
		body.add_child(col)
		added += 1
		body.set_meta("collision_mode", "bounds_box")

	if added == 0:
		body.free()
		return null
	return body


## Prefer lightweight LOD2 trimesh -> simplified ConvexPolygonShape3D / compound BoxShape3D
## for static props rather than falling back to heavy high-poly LOD0 concave trimesh.
func _build_or_get_trimesh_collider(
	visual_node: Node3D,
	lod_nodes: Dictionary,
	glb_path: String,
	opts: Dictionary = {},
	bounds: AABB = AABB()
) -> Array[Dictionary]:
	if visual_node == null or not is_instance_valid(visual_node):
		return []

	var vscale: Vector3 = visual_node.scale
	var walkable_open: bool = bool(opts.get("walkable_open_structure", false))
	var allow_lod0_trimesh: bool = bool(opts.get("allow_lod0_trimesh", false))
	var mode_tag: String = "open" if walkable_open else "solid"
	if allow_lod0_trimesh:
		mode_tag += "_lod0"
	var cache_key: String = ""
	if not glb_path.is_empty():
		cache_key = "%s|%.4f,%.4f,%.4f|%s" % [glb_path, vscale.x, vscale.y, vscale.z, mode_tag]
		if _trimesh_collider_cache.has(cache_key):
			return _trimesh_collider_cache[cache_key] as Array[Dictionary]

	var built_entries: Array[Dictionary] = []

	# 1. Preferred path: lightweight LOD2 concave trimesh (~1k-4k tris, ultra-fast Jolt BVH).
	var lod2_raw: Variant = lod_nodes.get(2, [])
	if lod2_raw is Array and not (lod2_raw as Array).is_empty():
		var lod2_entries: Array[Dictionary] = []
		var lod2_tris: int = 0
		for n_raw: Variant in (lod2_raw as Array):
			if n_raw is Node:
				var tr: Node = n_raw as Node
				var rel_xf: Transform3D = _compute_relative_xform_to(tr, visual_node)
				var root_xf: Transform3D = Transform3D(visual_node.transform.basis, visual_node.transform.origin) * rel_xf
				_collect_trimesh_shapes_recursive(tr, root_xf, lod2_entries)
		for le: Dictionary in lod2_entries:
			lod2_tris += int(le.get("tris", 0))
		if not lod2_entries.is_empty() and lod2_tris <= MAX_LOD2_TRIMESH_TRIS:
			built_entries = lod2_entries
			_collider_lod2_hits += 1

	# 2. LOD2 absent (or over triangle cap): avoid heavy high-poly LOD0 concave trimesh!
	if built_entries.is_empty() and not allow_lod0_trimesh:
		if walkable_open and bounds.size.length_squared() > 1e-6:
			# Preserve walkable archway/interior clearance using compound BoxShape3D frame.
			built_entries = _build_hollow_open_frame_collider_entries(bounds)
			if not built_entries.is_empty():
				_collider_box_fallbacks += 1
		else:
			# Static prop / solid mesh: simplified ConvexPolygonShape3D per part (falling back to compound BoxShape3D).
			var src_roots: Array[Node] = []
			for pref_lod: int in [1, 0]:
				var arr: Variant = lod_nodes.get(pref_lod, [])
				if arr is Array and not (arr as Array).is_empty():
					for n_raw: Variant in (arr as Array):
						if n_raw is Node:
							src_roots.append(n_raw as Node)
					break
			if src_roots.is_empty():
				src_roots.append(visual_node)
			for sr: Node in src_roots:
				var rel_xf: Transform3D = _compute_relative_xform_to(sr, visual_node)
				var root_xf: Transform3D = Transform3D(visual_node.transform.basis, visual_node.transform.origin) * rel_xf
				_collect_convex_or_box_shapes_recursive(sr, root_xf, built_entries)
			if built_entries.is_empty() and bounds.size.length_squared() > 1e-6:
				var fallback_box := BoxShape3D.new()
				fallback_box.size = Vector3(maxf(bounds.size.x, 0.1), maxf(bounds.size.y, 0.1), maxf(bounds.size.z, 0.1))
				built_entries.append({
					"shape": fallback_box,
					"xform": Transform3D(Basis.IDENTITY, bounds.get_center()),
					"tris": 0,
					"kind": "compound_box",
				})
				_collider_box_fallbacks += 1
			elif not built_entries.is_empty():
				var any_convex: bool = false
				for be: Dictionary in built_entries:
					if str(be.get("kind", "")) == "convex":
						any_convex = true
						break
				if any_convex:
					_collider_convex_fallbacks += 1
				else:
					_collider_box_fallbacks += 1

	# 3. Explicit opt-in LOD1/LOD0 trimesh fallback only when allow_lod0_trimesh is requested.
	if built_entries.is_empty() and allow_lod0_trimesh:
		var target_roots: Array[Node] = []
		for pref_lod: int in [2, 1, 0]:
			var arr: Variant = lod_nodes.get(pref_lod, [])
			if arr is Array and not (arr as Array).is_empty():
				for n_raw: Variant in (arr as Array):
					if n_raw is Node:
						target_roots.append(n_raw as Node)
				break
		if target_roots.is_empty():
			target_roots.append(visual_node)
		for tr: Node in target_roots:
			var rel_xf: Transform3D = _compute_relative_xform_to(tr, visual_node)
			var root_xf: Transform3D = Transform3D(visual_node.transform.basis, visual_node.transform.origin) * rel_xf
			_collect_trimesh_shapes_recursive(tr, root_xf, built_entries)

	if not built_entries.is_empty() and not cache_key.is_empty():
		_trimesh_collider_cache[cache_key] = built_entries
	return built_entries


func _add_trimesh_walkable_colliders(
	body: StaticBody3D,
	visual_node: Node3D,
	lod_nodes: Dictionary,
	glb_path: String,
	opts: Dictionary = {},
	bounds: AABB = AABB()
) -> int:
	var built_entries: Array[Dictionary] = _build_or_get_trimesh_collider(
		visual_node,
		lod_nodes,
		glb_path,
		opts,
		bounds
	)
	if built_entries.is_empty():
		return 0

	var added_shapes: int = 0
	var total_tris: int = 0
	var primary_kind: String = str(built_entries[0].get("kind", "lod2_trimesh"))
	for bi: int in range(built_entries.size()):
		var entry: Dictionary = built_entries[bi]
		var shp: Shape3D = entry.get("shape", null) as Shape3D
		if shp == null:
			continue
		var col := CollisionShape3D.new()
		col.name = str(entry.get("name", "WalkableCollider_%d" % bi))
		col.shape = shp
		col.transform = entry.get("xform", Transform3D.IDENTITY) as Transform3D
		body.add_child(col)
		added_shapes += 1
		total_tris += int(entry.get("tris", 0))
	body.set_meta("collision_triangle_count", total_tris)
	body.set_meta("collision_shape_kind", primary_kind)
	return added_shapes


func _compute_relative_xform_to(node: Node, stop_ancestor: Node) -> Transform3D:
	var acc := Transform3D.IDENTITY
	var cur: Node = node
	while cur != null and cur != stop_ancestor:
		if cur is Node3D:
			acc = (cur as Node3D).transform * acc
		cur = cur.get_parent()
	return acc


func _collect_trimesh_shapes_recursive(node: Node, acc_xform: Transform3D, out_entries: Array[Dictionary]) -> void:
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var tri_shape: ConcavePolygonShape3D = mi.mesh.create_trimesh_shape()
			if tri_shape != null:
				var fcount: int = tri_shape.get_faces().size()
				if fcount >= 9:
					tri_shape.backface_collision = false
					out_entries.append({
						"name": "WalkableTrimeshCollider_%d" % out_entries.size(),
						"shape": tri_shape,
						"xform": acc_xform,
						"tris": fcount / 3,
						"kind": "lod2_trimesh",
					})
	for child: Node in node.get_children():
		var child_xf: Transform3D = acc_xform
		if child is Node3D:
			child_xf = acc_xform * (child as Node3D).transform
		_collect_trimesh_shapes_recursive(child, child_xf, out_entries)


func _mesh_total_vertex_count(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	if mesh is ArrayMesh:
		var am: ArrayMesh = mesh as ArrayMesh
		var total: int = 0
		for s_idx: int in range(am.get_surface_count()):
			total += am.surface_get_array_len(s_idx)
		return total
	return 0


func _collect_convex_or_box_shapes_recursive(node: Node, acc_xform: Transform3D, out_entries: Array[Dictionary]) -> void:
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var vcount: int = _mesh_total_vertex_count(mi.mesh)
			var added_convex: bool = false
			if vcount <= MAX_CONVEX_SOURCE_VERTS:
				var convex_shape: ConvexPolygonShape3D = mi.mesh.create_convex_shape(true, true)
				if convex_shape != null and convex_shape.get_points().size() >= 4:
					out_entries.append({
						"name": "ConvexPropCollider_%d" % out_entries.size(),
						"shape": convex_shape,
						"xform": acc_xform,
						"tris": 0,
						"kind": "convex",
					})
					added_convex = true
			if not added_convex:
				var local_box: AABB = mi.mesh.get_aabb()
				if local_box.size.length_squared() > 1e-6:
					var box_shape := BoxShape3D.new()
					box_shape.size = Vector3(
						maxf(local_box.size.x, 0.08),
						maxf(local_box.size.y, 0.08),
						maxf(local_box.size.z, 0.08)
					)
					var box_xf: Transform3D = acc_xform * Transform3D(Basis.IDENTITY, local_box.get_center())
					out_entries.append({
						"name": "BoxPropCollider_%d" % out_entries.size(),
						"shape": box_shape,
						"xform": box_xf,
						"tris": 0,
						"kind": "compound_box",
					})
	for child: Node in node.get_children():
		var child_xf: Transform3D = acc_xform
		if child is Node3D:
			child_xf = acc_xform * (child as Node3D).transform
		_collect_convex_or_box_shapes_recursive(child, child_xf, out_entries)


func _build_hollow_open_frame_collider_entries(bounds: AABB) -> Array[Dictionary]:
	var entries: Array[Dictionary] = []
	if bounds.size.length_squared() <= 1e-6:
		return entries
	var bmin: Vector3 = bounds.position
	var bmax: Vector3 = bounds.end
	var bw: float = maxf(bounds.size.x, 1.2)
	var bh: float = maxf(bounds.size.y, 2.8)
	var bd: float = maxf(bounds.size.z, 1.2)
	var floor_h: float = minf(0.24, bh * 0.10)
	var roof_y0: float = maxf(bmin.y + 2.45, bmax.y - minf(0.75, bh * 0.22))
	var roof_h: float = maxf(0.20, bmax.y - roof_y0)
	var pillar_w: float = clampf(minf(bw, bd) * 0.08, 0.24, 0.45)
	var pillar_h: float = maxf(0.50, roof_y0 - (bmin.y + floor_h))

	var floor_box := BoxShape3D.new()
	floor_box.size = Vector3(bw, floor_h, bd)
	entries.append({
		"name": "HollowFloorSlab",
		"shape": floor_box,
		"xform": Transform3D(Basis.IDENTITY, Vector3((bmin.x + bmax.x) * 0.5, bmin.y + floor_h * 0.5, (bmin.z + bmax.z) * 0.5)),
		"tris": 0,
		"kind": "compound_box",
	})

	var roof_box := BoxShape3D.new()
	roof_box.size = Vector3(bw, roof_h, bd)
	entries.append({
		"name": "HollowRoofSlab",
		"shape": roof_box,
		"xform": Transform3D(Basis.IDENTITY, Vector3((bmin.x + bmax.x) * 0.5, roof_y0 + roof_h * 0.5, (bmin.z + bmax.z) * 0.5)),
		"tris": 0,
		"kind": "compound_box",
	})

	var px: float = maxf(0.35, bw * 0.5 - pillar_w * 0.5)
	var pz: float = maxf(0.35, bd * 0.5 - pillar_w * 0.5)
	var cx: float = (bmin.x + bmax.x) * 0.5
	var cz: float = (bmin.z + bmax.z) * 0.5
	var py: float = bmin.y + floor_h + pillar_h * 0.5
	var corners: Array[Vector2] = [
		Vector2(cx - px, cz - pz),
		Vector2(cx + px, cz - pz),
		Vector2(cx - px, cz + pz),
		Vector2(cx + px, cz + pz),
	]
	for idx: int in range(corners.size()):
		var p_box := BoxShape3D.new()
		p_box.size = Vector3(pillar_w, pillar_h, pillar_w)
		entries.append({
			"name": "HollowCornerPillar_%d" % idx,
			"shape": p_box,
			"xform": Transform3D(Basis.IDENTITY, Vector3(corners[idx].x, py, corners[idx].y)),
			"tris": 0,
			"kind": "compound_box",
		})
	return entries


func _add_hollow_open_frame_colliders(body: StaticBody3D, bounds: AABB) -> int:
	var entries: Array[Dictionary] = _build_hollow_open_frame_collider_entries(bounds)
	var added: int = 0
	for entry: Dictionary in entries:
		var shp: Shape3D = entry.get("shape", null) as Shape3D
		if shp == null:
			continue
		var col := CollisionShape3D.new()
		col.name = str(entry.get("name", "HollowFrame_%d" % added))
		col.shape = shp
		col.transform = entry.get("xform", Transform3D.IDENTITY) as Transform3D
		body.add_child(col)
		added += 1
	return added


func _extract_door_portals(
	entry_id: String,
	meta: Dictionary,
	opts: Dictionary,
	xform: Transform3D,
	bounds: AABB,
	interior_tier_info: Dictionary
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var tier: String = str(interior_tier_info.get("tier", "non_building"))
	var room_arch: String = str(interior_tier_info.get("room_archetype", ""))
	var culture: String = str(opts.get("culture", meta.get("culture", _infer_culture_from_id(entry_id))))
	var label_zh: String = str(opts.get("label_zh", meta.get("nameZh", entry_id)))
	var building_id: String = str(opts.get("building_id", opts.get("node_name", entry_id)))

	# 1. Explicit doorPortals[] from sidecar or opts
	var raw_sources: Array = []
	for key: String in ["doorPortals", "door_portals"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			raw_sources.append_array(arr as Array)
	var opt_portals: Variant = opts.get("door_portals", null)
	if opt_portals is Array:
		raw_sources.append_array(opt_portals as Array)

	for i: int in range(raw_sources.size()):
		var p_raw: Variant = raw_sources[i]
		if not (p_raw is Dictionary):
			continue
		var pd: Dictionary = p_raw as Dictionary
		var local_pos: Vector3 = _parse_vec3(pd.get("at", pd.get("position", null)), Vector3(bounds.get_center().x, maxf(bounds.position.y, 0.0), bounds.end.z))
		var local_norm: Vector3 = _parse_vec3(pd.get("outwardNormal", pd.get("outward_normal", null)), Vector3(0.0, 0.0, 1.0)).normalized()
		if local_norm.length_squared() < 1e-4:
			local_norm = Vector3(0.0, 0.0, 1.0)
		var world_norm: Vector3 = (xform.basis * local_norm).normalized()
		var world_pos: Vector3 = xform * local_pos
		var door_basis: Basis = Basis.looking_at(-world_norm, Vector3.UP) if absf(world_norm.y) < 0.99 else xform.basis
		out.append({
			"portal_id": str(pd.get("id", "%s_door_%d" % [building_id, i])),
			"building_id": building_id,
			"entry_id": entry_id,
			"room_archetype": str(pd.get("roomArchetype", pd.get("room_archetype", room_arch))),
			"interior_tier": str(pd.get("interiorTier", pd.get("interior_tier", tier))),
			"culture": str(pd.get("culture", culture)),
			"label_zh": str(pd.get("label_zh", label_zh)),
			"local_position": local_pos,
			"local_outward_normal": local_norm,
			"world_position": world_pos,
			"outward_normal": world_norm,
			"exterior_door_transform": Transform3D(door_basis, world_pos),
			"source": "doorPortals",
		})

	# 2. Legacy roomKit doors/slots
	if out.is_empty():
		var rk_raw: Variant = meta.get("roomKit", meta.get("room_kit", null))
		if rk_raw is Dictionary:
			var rk: Dictionary = rk_raw as Dictionary
			var rk_doors: Array = []
			if rk.get("doors", null) is Array:
				rk_doors.append_array(rk["doors"] as Array)
			if rk.get("slots", null) is Array:
				for sl_raw: Variant in (rk["slots"] as Array):
					if sl_raw is Dictionary and str((sl_raw as Dictionary).get("kind", "")).to_lower() == "door":
						rk_doors.append(sl_raw)
			for i: int in range(rk_doors.size()):
				if not (rk_doors[i] is Dictionary):
					continue
				var d: Dictionary = rk_doors[i] as Dictionary
				var local_pos: Vector3 = _parse_vec3(d.get("at", d.get("position", null)), Vector3(bounds.get_center().x, maxf(bounds.position.y, 0.0), bounds.end.z))
				var yaw_d: float = float(d.get("yaw", 0.0))
				var local_norm: Vector3 = (Basis(Vector3.UP, yaw_d) * Vector3(0.0, 0.0, 1.0)).normalized()
				var world_norm: Vector3 = (xform.basis * local_norm).normalized()
				var world_pos: Vector3 = xform * local_pos
				var door_basis: Basis = Basis.looking_at(-world_norm, Vector3.UP) if absf(world_norm.y) < 0.99 else xform.basis
				out.append({
					"portal_id": "%s_%s" % [building_id, str(d.get("id", "door_%d" % i))],
					"building_id": building_id,
					"entry_id": entry_id,
					"room_archetype": room_arch if not room_arch.is_empty() else "shop_market_interior",
					"interior_tier": tier,
					"culture": culture,
					"label_zh": label_zh,
					"local_position": local_pos,
					"local_outward_normal": local_norm,
					"world_position": world_pos,
					"outward_normal": world_norm,
					"exterior_door_transform": Transform3D(door_basis, world_pos),
					"source": "roomKit",
				})

	# 3. Auto-synthesized front-facade DoorPortal for Tier-2 enclosed buildings without sidecar doors
	if out.is_empty() and tier == "tier2_instanced_cell" and bounds.size.length_squared() > 1e-4:
		var local_pos := Vector3(bounds.get_center().x, maxf(bounds.position.y, 0.0), bounds.end.z)
		var local_norm := Vector3(0.0, 0.0, 1.0)
		var world_norm: Vector3 = (xform.basis * local_norm).normalized()
		var world_pos: Vector3 = xform * local_pos
		var door_basis: Basis = Basis.looking_at(-world_norm, Vector3.UP) if absf(world_norm.y) < 0.99 else xform.basis
		out.append({
			"portal_id": "%s_door_main" % building_id,
			"building_id": building_id,
			"entry_id": entry_id,
			"room_archetype": room_arch if not room_arch.is_empty() else "shop_market_interior",
			"interior_tier": tier,
			"culture": culture,
			"label_zh": label_zh,
			"local_position": local_pos,
			"local_outward_normal": local_norm,
			"world_position": world_pos,
			"outward_normal": world_norm,
			"exterior_door_transform": Transform3D(door_basis, world_pos),
			"source": "auto_facade",
		})
	return out


static func _infer_culture_from_id(entry_id: String) -> String:
	var low: String = entry_id.to_lower()
	if low.contains("morningstar") or low.contains("_ms_"):
		return "morningstar"
	if low.contains("copperanvil") or low.contains("_ca_") or low.contains("dwarv"):
		return "copperanvil"
	if low.contains("emeraldbough") or low.contains("_eb_") or low.contains("silverwood"):
		return "emeraldbough"
	if low.contains("ironthorn") or low.contains("_it_") or low.contains("alpine") or low.contains("frost"):
		return "ironthorn"
	if low.contains("greyharbor") or low.contains("_gh_") or low.contains("coastal") or low.contains("harbor"):
		return "greyharbor"
	if low.contains("desert") or low.contains("sandstone") or low.contains("canyon"):
		return "desert"
	return "morningstar"


## Register all extracted Tier-2 doorPortals from a hydrate_asset() receipt into SeedInteriorCellManager.
func register_building_door_portals(
	hydrated_result: Dictionary,
	cell_manager: Object,
	extra: Dictionary = {}
) -> Array[Dictionary]:
	var registered: Array[Dictionary] = []
	var is_known_manager: bool = (cell_manager is SeedInteriorCellManager)
	if cell_manager == null or (not is_known_manager and not cell_manager.has_method("register_door_portal")):
		return registered
	var portals_raw: Variant = hydrated_result.get("door_portals", [])
	if not (portals_raw is Array):
		return registered
	var parent_node: Node3D = hydrated_result.get("node", null) as Node3D
	for p_raw: Variant in (portals_raw as Array):
		if not (p_raw is Dictionary):
			continue
		var spec: Dictionary = (p_raw as Dictionary).duplicate(true)
		if str(spec.get("interior_tier", "")) != "tier2_instanced_cell":
			continue
		for k: Variant in extra.keys():
			spec[k] = extra[k]
		if not spec.has("exterior_parent") and parent_node != null and is_instance_valid(parent_node):
			spec["exterior_parent"] = parent_node
		var r: Variant = cell_manager.call("register_door_portal", spec)
		if r is Dictionary:
			registered.append(r as Dictionary)
	return registered


func _build_single_collider_shape(c_dict: Dictionary, idx: int) -> CollisionShape3D:
	var shape_kind: String = str(c_dict.get("type", c_dict.get("shape", "box"))).strip_edges().to_lower()
	var col: CollisionShape3D = CollisionShape3D.new()
	col.name = "Collider_%d" % idx

	var bounds_dict: Dictionary = c_dict.get("bounds", {}) as Dictionary if (c_dict.get("bounds", null) is Dictionary) else {}
	if bounds_dict.has("min") and bounds_dict.has("max"):
		var bmin: Vector3 = _parse_vec3(bounds_dict["min"], Vector3.ZERO)
		var bmax: Vector3 = _parse_vec3(bounds_dict["max"], Vector3.ONE)
		var bsz: Vector3 = _clamp_positive_vec3(bmax - bmin)
		var bbox: BoxShape3D = BoxShape3D.new()
		bbox.size = bsz
		col.shape = bbox
		col.position = (bmin + bmax) * 0.5
		return col

	if c_dict.has("min") and c_dict.has("max"):
		var min_v: Vector3 = _parse_vec3(c_dict["min"], Vector3.ZERO)
		var max_v: Vector3 = _parse_vec3(c_dict["max"], Vector3.ONE)
		var sz: Vector3 = _clamp_positive_vec3(max_v - min_v)
		var box: BoxShape3D = BoxShape3D.new()
		box.size = sz
		col.shape = box
		col.position = (min_v + max_v) * 0.5
		return col

	var center: Vector3 = _parse_vec3(c_dict.get("center", c_dict.get("position", null)), Vector3.ZERO)
	col.position = center

	match shape_kind:
		"cylinder":
			var cyl: CylinderShape3D = CylinderShape3D.new()
			cyl.radius = maxf(float(c_dict.get("radius", 0.5)), 0.05)
			cyl.height = maxf(float(c_dict.get("height", 1.0)), 0.1)
			col.shape = cyl
		"capsule":
			var cap: CapsuleShape3D = CapsuleShape3D.new()
			cap.radius = maxf(float(c_dict.get("radius", 0.35)), 0.05)
			cap.height = maxf(float(c_dict.get("height", 1.6)), 0.15)
			col.shape = cap
		"sphere":
			var sph: SphereShape3D = SphereShape3D.new()
			sph.radius = maxf(float(c_dict.get("radius", 0.5)), 0.05)
			col.shape = sph
		_:
			var box_s: BoxShape3D = BoxShape3D.new()
			box_s.size = _clamp_positive_vec3(_parse_vec3(c_dict.get("size", c_dict.get("extents", null)), Vector3.ONE))
			col.shape = box_s
	return col


func _extract_fluid_containers(
	entry_id: String,
	meta: Dictionary,
	opts: Dictionary,
	xform: Transform3D,
	bounds: AABB
) -> Array:
	var out: Array = []
	var sources: Array = []
	for key: String in ["fluidContainers", "fluid_containers"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			sources.append_array(arr as Array)
	var opt_arr: Variant = opts.get("fluid_containers", null)
	if opt_arr is Array:
		sources.append_array(opt_arr as Array)

	for i: int in range(sources.size()):
		var raw_item: Variant = sources[i]
		if not (raw_item is Dictionary):
			continue
		var fc: Dictionary = raw_item as Dictionary
		var fc_id: String = str(fc.get("id", "%s_basin_%d" % [entry_id, i]))
		var local_center: Vector3 = _parse_vec3(
			fc.get("centerMeters", fc.get("center", null)),
			Vector3(bounds.get_center().x, bounds.position.y + bounds.size.y * 0.45, bounds.get_center().z)
		)
		var size_xz: Variant = fc.get("sizeMeters", fc.get("innerBasinSizeM", null))
		var basin_size: Vector3 = Vector3(1.2, 0.7, 1.2)
		if size_xz is Array:
			var s_arr: Array = size_xz as Array
			if s_arr.size() >= 3:
				basin_size = Vector3(float(s_arr[0]), float(s_arr[1]), float(s_arr[2]))
			elif s_arr.size() == 2:
				basin_size = Vector3(float(s_arr[0]), 0.7, float(s_arr[1]))
		var world_center: Vector3 = xform * local_center
		out.append({
			"id": fc_id,
			"entry_id": entry_id,
			"fluid_kind": str(fc.get("fluidKind", fc.get("fluid_kind", "water"))),
			"initial_volume_liters": float(fc.get("initialVolumeLiters", fc.get("initialMass", 0.0))),
			"watertight": bool(fc.get("watertight", fc.get("closedShell", true))),
			"local_center": local_center,
			"world_center": world_center,
			"size_m": basin_size,
			"world_aabb": AABB(world_center - basin_size * 0.5, basin_size),
			"ports": fc.get("ports", []),
		})
	return out


func _extract_fluid_sources(entry_id: String, meta: Dictionary, opts: Dictionary, xform: Transform3D) -> Array:
	var out: Array = []
	var sources: Array = []
	for key: String in ["fluidSources", "fluid_sources"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			sources.append_array(arr as Array)
	var opt_arr: Variant = opts.get("fluid_sources", null)
	if opt_arr is Array:
		sources.append_array(opt_arr as Array)

	for i: int in range(sources.size()):
		var raw_item: Variant = sources[i]
		if not (raw_item is Dictionary):
			continue
		var fs_dict: Dictionary = raw_item as Dictionary
		var local_pos: Vector3 = _parse_vec3(fs_dict.get("position", null), Vector3.ZERO)
		out.append({
			"id": str(fs_dict.get("id", "%s_source_%d" % [entry_id, i])),
			"entry_id": entry_id,
			"kind": str(fs_dict.get("kind", fs_dict.get("gate", "sluice"))),
			"fluid_kind": str(fs_dict.get("fluidKind", "water")),
			"local_position": local_pos,
			"world_position": xform * local_pos,
		})
	return out


func _extract_hydro_rotors(entry_id: String, meta: Dictionary, opts: Dictionary, xform: Transform3D) -> Array:
	var out: Array = []
	var sources: Array = []
	for key: String in ["hydroRotors", "hydro_rotors"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			sources.append_array(arr as Array)
	var opt_arr: Variant = opts.get("hydro_rotors", null)
	if opt_arr is Array:
		sources.append_array(opt_arr as Array)

	for i: int in range(sources.size()):
		var raw_item: Variant = sources[i]
		if not (raw_item is Dictionary):
			continue
		var hr: Dictionary = raw_item as Dictionary
		var local_pos: Vector3 = _parse_vec3(hr.get("position", hr.get("pivot", null)), Vector3.ZERO)
		var axis_vec: Vector3 = _parse_vec3(hr.get("axis", null), Vector3(1.0, 0.0, 0.0)).normalized()
		out.append({
			"id": str(hr.get("id", "%s_rotor_%d" % [entry_id, i])),
			"entry_id": entry_id,
			"diameter_m": float(hr.get("diameterM", hr.get("diameter_m", 3.1))),
			"blade_count": int(hr.get("bladeCount", hr.get("blade_count", 8))),
			"axis": axis_vec,
			"load": str(hr.get("load", "millstone")),
			"local_position": local_pos,
			"world_position": xform * local_pos,
		})
	return out


func _extract_and_tag_interactables(
	entry_id: String,
	asset_root: Node3D,
	collision_body: StaticBody3D,
	meta: Dictionary,
	opts: Dictionary,
	xform: Transform3D,
	bounds: AABB
) -> Array:
	var out: Array = []

	# 1. AtomicSpec ports
	var atomic_raw: Variant = meta.get("atomicSpec", meta.get("atomic_spec", null))
	if atomic_raw is Dictionary:
		var ports_raw: Variant = (atomic_raw as Dictionary).get("ports", [])
		if ports_raw is Array:
			for p_raw: Variant in (ports_raw as Array):
				if not (p_raw is Dictionary):
					continue
				var port: Dictionary = p_raw as Dictionary
				var p_id: String = str(port.get("id", "port"))
				var p_kind: String = _map_atomic_port_kind(str(port.get("kind", "generic")), str(port.get("domain", "")))
				var local_pos: Vector3 = _parse_vec3(port.get("at", port.get("position", null)), bounds.get_center())
				out.append({
					"interactable_id": "%s::%s" % [entry_id, p_id],
					"port_id": p_id,
					"interactable_kind": p_kind,
					"interactable_label": str(meta.get("nameZh", entry_id)),
					"interactable_hint": "按 E 交互",
					"local_position": local_pos,
					"world_position": xform * local_pos,
					"node": asset_root,
					"source": "atomicSpec",
				})

	# 2. InteractionSockets
	for skey: String in ["interactionSockets", "interaction_sockets"]:
		var socks_raw: Variant = meta.get(skey, null)
		if socks_raw is Array:
			for s_raw: Variant in (socks_raw as Array):
				if not (s_raw is Dictionary):
					continue
				var sock: Dictionary = s_raw as Dictionary
				var sid: String = str(sock.get("id", sock.get("socketId", "socket")))
				var local_pos: Vector3 = _parse_vec3(sock.get("position", sock.get("at", null)), bounds.get_center())
				out.append({
					"interactable_id": "%s::%s" % [entry_id, sid],
					"port_id": sid,
					"interactable_kind": str(sock.get("kind", "generic")),
					"interactable_label": str(sock.get("label", meta.get("nameZh", entry_id))),
					"interactable_hint": str(sock.get("hint", "按 E 交互")),
					"local_position": local_pos,
					"world_position": xform * local_pos,
					"node": asset_root,
					"source": "interactionSockets",
				})

	# 3. RoomKit doors & workbenches
	var rk_raw: Variant = meta.get("roomKit", meta.get("room_kit", null))
	if rk_raw is Dictionary:
		var rk: Dictionary = rk_raw as Dictionary
		for d_raw: Variant in (rk.get("doors", []) as Array if rk.get("doors", null) is Array else []):
			if d_raw is Dictionary:
				var d: Dictionary = d_raw as Dictionary
				var local_pos: Vector3 = _parse_vec3(d.get("position", d.get("at", null)), Vector3.ZERO)
				out.append({
					"interactable_id": "%s::door_%s" % [entry_id, str(d.get("id", out.size()))],
					"interactable_kind": "door",
					"interactable_label": str(d.get("label", "建筑门扉")),
					"interactable_hint": "按 E 开合门扉",
					"local_position": local_pos,
					"world_position": xform * local_pos,
					"node": asset_root,
					"source": "roomKit",
				})
		for w_raw: Variant in (rk.get("workbenches", []) as Array if rk.get("workbenches", null) is Array else []):
			if w_raw is Dictionary:
				var w: Dictionary = w_raw as Dictionary
				var local_pos: Vector3 = _parse_vec3(w.get("position", w.get("at", null)), bounds.get_center())
				out.append({
					"interactable_id": "%s::bench_%s" % [entry_id, str(w.get("id", out.size()))],
					"interactable_kind": "workbench",
					"interactable_label": str(w.get("label", "工坊操作台")),
					"interactable_hint": "按 E 使用工作台",
					"local_position": local_pos,
					"world_position": xform * local_pos,
					"node": asset_root,
					"source": "roomKit",
				})

	# 4. Explicit opts interactable descriptor
	var opt_iid: String = str(opts.get("interactable_id", "")).strip_edges()
	if not opt_iid.is_empty():
		var opt_kind: String = str(opts.get("interactable_kind", "generic"))
		var opt_label: String = str(opts.get("interactable_label", meta.get("nameZh", entry_id)))
		var opt_hint: String = str(opts.get("interactable_hint", "按 E 交互"))
		out.append({
			"interactable_id": opt_iid,
			"interactable_kind": opt_kind,
			"interactable_label": opt_label,
			"interactable_hint": opt_hint,
			"local_position": bounds.get_center(),
			"world_position": xform * bounds.get_center(),
			"node": asset_root,
			"source": "opts",
		})

	# Tag primary interactable metadata on asset_root and collision_body for InteractionRay
	if not out.is_empty():
		var primary: Dictionary = out[0] as Dictionary
		for target_node: Node in [asset_root, collision_body]:
			if target_node != null:
				target_node.set_meta("interactable_id", str(primary.get("interactable_id", entry_id)))
				target_node.set_meta("interactable_kind", str(primary.get("interactable_kind", "generic")))
				target_node.set_meta("interactable_label", str(primary.get("interactable_label", entry_id)))
				target_node.set_meta("interactable_hint", str(primary.get("interactable_hint", "按 E 交互")))

	return out


func _map_atomic_port_kind(raw_kind: String, domain: String) -> String:
	var k: String = raw_kind.strip_edges().to_lower()
	var d: String = domain.strip_edges().to_lower()
	if d == "shop" or k == "shop_counter":
		return "shop_counter"
	match k:
		"storage":
			return "chest"
		"station", "craft", "anvil", "hearth":
			return "workbench"
		"door", "gate":
			return "door"
		"mechanism", "lever", "valve":
			return "mechanism"
		_:
			return "generic"


func _extract_kinetic_parts(entry_id: String, asset_root: Node3D, meta: Dictionary, opts: Dictionary) -> Array:
	var out: Array = []
	var sources: Array = []
	for key: String in ["kineticParts", "kinetic_parts"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			sources.append_array(arr as Array)
	var opt_arr: Variant = opts.get("kinetic_parts", null)
	if opt_arr is Array:
		sources.append_array(opt_arr as Array)

	for i: int in range(sources.size()):
		var raw_item: Variant = sources[i]
		if not (raw_item is Dictionary):
			continue
		var kp: Dictionary = raw_item as Dictionary
		var kp_id: String = str(kp.get("id", kp.get("name", "%s_kp_%d" % [entry_id, i])))
		var mode: String = str(kp.get("mode", kp.get("kind", "oscillate"))).strip_edges().to_lower()
		var coupled_rotor: String = str(kp.get("coupledRotorId", kp.get("coupled_rotor_id", ""))).strip_edges()
		var is_physical: bool = (
			not coupled_rotor.is_empty()
			or mode in ["gear", "actuator", "hydro_waterwheel", "sluice_gate", "gravity_counterweight"]
			or kp_id.to_lower().contains("sluice")
			or kp_id.to_lower().contains("portcullis")
			or kp_id.to_lower().contains("lock")
			or kp_id.to_lower().contains("gear")
			or kp_id.to_lower().contains("hammer")
		)
		var axis_vec: Vector3 = _parse_vec3(kp.get("axis", null), Vector3.UP).normalized()
		var pivot_vec: Vector3 = _parse_vec3(kp.get("pivot", kp.get("position", null)), Vector3.ZERO)
		var bound_node: Node3D = _find_node_by_name_ci(asset_root, kp_id)
		if bound_node == null:
			bound_node = Node3D.new()
			bound_node.name = "KineticPivot_%s" % _sanitize_node_name(kp_id)
			bound_node.position = pivot_vec
			asset_root.add_child(bound_node)

		out.append({
			"id": kp_id,
			"entry_id": entry_id,
			"mode": mode,
			"axis": axis_vec,
			"pivot": pivot_vec,
			"speed_rad_s": float(kp.get("speedRadPerSec", kp.get("speed_rad_s", 0.35))),
			"amplitude_rad": float(kp.get("amplitudeRad", kp.get("amplitude_rad", 0.14))),
			"travel_m": float(kp.get("travelM", kp.get("travel_m", 0.0))),
			"coupled_rotor_id": coupled_rotor,
			"is_physical": is_physical,
			"node": bound_node,
			"base_position": bound_node.position,
			"base_rotation": bound_node.rotation,
			"phase": float(i) * 0.73,
		})
	return out


func _extract_eye_sockets(meta: Dictionary, opts: Dictionary, bounds: AABB, as_creature: bool) -> Array:
	var out: Array = []
	for key: String in ["eyeSockets", "eye_sockets"]:
		var arr: Variant = meta.get(key, null)
		if arr is Array:
			for raw_item: Variant in (arr as Array):
				if raw_item is Dictionary:
					var d: Dictionary = raw_item as Dictionary
					out.append({
						"id": str(d.get("id", d.get("side", "eye_%d" % out.size()))),
						"parent_bone": str(d.get("parentBoneId", d.get("bone", "head"))),
						"local_position": _parse_vec3(d.get("position", d.get("at", null)), Vector3.ZERO),
						"recess_vox": int(d.get("recessDepthVox", d.get("recess_vox", 1))),
					})
	var opt_socks: Variant = opts.get("eye_sockets", null)
	if opt_socks is Array:
		for raw_item: Variant in (opt_socks as Array):
			if raw_item is Dictionary:
				out.append(raw_item as Dictionary)

	if out.is_empty() and as_creature:
		var vox: float = maxf(0.014, float(meta.get("voxelSizeMeters", 0.016)))
		var eye_h: float = minf(0.08, bounds.size.y * 0.06)
		var eye_w: float = maxf(vox * 2.2, minf(0.06, bounds.size.x * 0.16))
		var eye_fwd: float = maxf(vox * 2.5, minf(0.10, bounds.size.z * 0.12))
		out.append({"id": "eye_L", "parent_bone": "head", "local_position": Vector3(-eye_w, eye_h, eye_fwd), "recess_vox": 1})
		out.append({"id": "eye_R", "parent_bone": "head", "local_position": Vector3(eye_w, eye_h, eye_fwd), "recess_vox": 1})
	return out


func _attach_creature_animator(
	asset_root: Node3D,
	entry_id: String,
	meta: Dictionary,
	bounds: AABB,
	opts: Dictionary
) -> CreatureAnimator:
	var family_id: String = str(opts.get("family_id", entry_id)).strip_edges().to_lower()
	var skel_meta: Dictionary = meta.get("skeleton", {}) if (meta.get("skeleton", null) is Dictionary) else {}
	var archetype: String = str(opts.get("archetype", skel_meta.get("archetype", ""))).strip_edges().to_lower()
	var attack_style: String = str(opts.get("attack_style", "")).strip_edges().to_lower()

	asset_root.set_meta("family_id", family_id)
	if not archetype.is_empty():
		asset_root.set_meta("archetype", archetype)
	if not attack_style.is_empty():
		asset_root.set_meta("attack_style", attack_style)
	if bounds.size.y > 0.05:
		asset_root.set_meta("body_height_m", bounds.size.y)
		asset_root.set_meta("body_length_m", maxf(bounds.size.z, bounds.size.y * 0.55))

	var anim: CreatureAnimator = CreatureAnimator.new()
	anim.name = "CreatureAnimator"
	anim.auto_step = bool(opts.get("auto_step_animator", false))
	asset_root.add_child(anim)
	anim.bind_target(asset_root)
	anim.set_creature_context(
		family_id,
		float(opts.get("ambient_light", 0.78)),
		float(opts.get("alertness", 0.20))
	)
	if not archetype.is_empty() or not attack_style.is_empty():
		anim.set_archetype_context(archetype, attack_style, bounds.size.y, maxf(bounds.size.z, bounds.size.y * 0.55))
	anim.apply_action_cue({
		"primitive": str(opts.get("initial_primitive", "idle")),
		"channel": "posture",
		"intensity": 0.60,
		"loop_mode": "loop",
		"variant_seed": abs(entry_id.hash()) % 97,
	})
	return anim


func _configure_lod_visibility(root_node: Node3D) -> Dictionary:
	var lod0_nodes: Array[Node3D] = []
	var lod1_nodes: Array[Node3D] = []
	var lod2_nodes: Array[Node3D] = []
	var inactive_extra_nodes: Array[Node3D] = []
	if root_node != null:
		_collect_lod_hierarchy(root_node, lod0_nodes, lod1_nodes, lod2_nodes, inactive_extra_nodes)

	var has_lod0: bool = not lod0_nodes.is_empty()
	var has_lod1: bool = not lod1_nodes.is_empty()
	var has_lod2: bool = not lod2_nodes.is_empty()

	if has_lod0:
		_set_lod_group_visible(lod0_nodes, true)
		_set_lod_group_visible(lod1_nodes, false)
		_set_lod_group_visible(lod2_nodes, false)
	elif has_lod1:
		_set_lod_group_visible(lod1_nodes, true)
		_set_lod_group_visible(lod2_nodes, false)
	elif has_lod2:
		_set_lod_group_visible(lod2_nodes, true)

	_set_lod_group_visible(inactive_extra_nodes, false)

	return {
		0: lod0_nodes,
		1: lod1_nodes,
		2: lod2_nodes,
	}


func _collect_lod_hierarchy(
	node: Node,
	lod0_nodes: Array[Node3D],
	lod1_nodes: Array[Node3D],
	lod2_nodes: Array[Node3D],
	inactive_extra_nodes: Array[Node3D]
) -> void:
	for child: Node in node.get_children():
		if child is Node3D:
			var n3: Node3D = child as Node3D
			var lod_idx: int = _detect_node_lod_index(n3)
			if lod_idx == 0:
				lod0_nodes.append(n3)
				continue
			if lod_idx == 1:
				lod1_nodes.append(n3)
				continue
			if lod_idx == 2:
				lod2_nodes.append(n3)
				continue
			if _node_has_inactive_default_extra(n3):
				inactive_extra_nodes.append(n3)
				continue
		_collect_lod_hierarchy(child, lod0_nodes, lod1_nodes, lod2_nodes, inactive_extra_nodes)


func _detect_node_lod_index(node: Node3D) -> int:
	if node.has_meta("extras"):
		var ex_raw: Variant = node.get_meta("extras")
		if ex_raw is Dictionary:
			var ex: Dictionary = ex_raw as Dictionary
			if ex.has("lodIndex"):
				var idx_val: int = int(ex["lodIndex"])
				if idx_val >= 0 and idx_val <= 2:
					return idx_val
			if ex.has("lod"):
				var lod_v: Variant = ex["lod"]
				if lod_v is int or lod_v is float:
					var l_int: int = int(lod_v)
					if l_int >= 0 and l_int <= 2:
						return l_int
				else:
					var tag_idx: int = _parse_lod_tag_string(str(lod_v))
					if tag_idx >= 0:
						return tag_idx
			if ex.has("layerTag"):
				var lt_idx: int = _parse_lod_tag_string(str(ex["layerTag"]))
				if lt_idx >= 0:
					return lt_idx
	return _parse_lod_tag_string(node.name)


func _parse_lod_tag_string(raw_name: String) -> int:
	var upper: String = raw_name.strip_edges().to_upper()
	if upper.is_empty():
		return -1
	if upper == "LOD0" or upper == "LOD_0" or upper == "LOD-0" or upper.ends_with("_LOD0") or upper.ends_with("-LOD0") or upper.ends_with("_LOD_0"):
		return 0
	if upper == "LOD1" or upper == "LOD_1" or upper == "LOD-1" or upper.ends_with("_LOD1") or upper.ends_with("-LOD1") or upper.ends_with("_LOD_1"):
		return 1
	if upper == "LOD2" or upper == "LOD_2" or upper == "LOD-2" or upper.ends_with("_LOD2") or upper.ends_with("-LOD2") or upper.ends_with("_LOD_2"):
		return 2
	return -1


func _node_has_inactive_default_extra(node: Node3D) -> bool:
	if not node.has_meta("extras"):
		return false
	var ex_raw: Variant = node.get_meta("extras")
	if ex_raw is Dictionary:
		var ex: Dictionary = ex_raw as Dictionary
		if ex.has("activeByDefault") and not bool(ex["activeByDefault"]):
			return true
	return false


func _set_lod_group_visible(nodes: Array[Node3D], is_vis: bool) -> void:
	for n: Node3D in nodes:
		if n != null and is_instance_valid(n):
			n.visible = is_vis


func _attach_wearables(asset_root: Node3D, wearables: Array, host_bounds: AABB = AABB()) -> WearableFitter:
	var fitter: WearableFitter = WearableFitter.new()
	fitter.name = "WearableFitter"
	asset_root.add_child(fitter)

	var host_h: float = host_bounds.size.y if host_bounds.size.y > 0.25 else 1.72
	var host_w: float = host_bounds.size.x if host_bounds.size.x > 0.12 else 0.56
	var host_d: float = host_bounds.size.z if host_bounds.size.z > 0.10 else 0.30

	for item: Variant in wearables:
		var w_id: String = ""
		var slot: String = "torso"
		var body_radius: float = 0.26
		if item is String:
			w_id = (item as String).strip_edges()
		elif item is Dictionary:
			var d: Dictionary = item as Dictionary
			w_id = str(d.get("entry_id", d.get("id", ""))).strip_edges()
			slot = str(d.get("slot", "torso")).strip_edges().to_lower()
			body_radius = float(d.get("body_radius", 0.26))
		if w_id.is_empty():
			continue

		var w_res: Dictionary = hydrate_asset(
			w_id,
			null,
			Transform3D.IDENTITY,
			{
				"collision": false,
				"as_creature": false,
				"fallback_size": Vector3(0.56, 0.72, 0.34),
				"fallback_color": Color(0.26, 0.30, 0.38, 1.0),
				"node_name": "Wearable_%s" % slot,
			}
		)
		var w_node_var: Variant = w_res.get("node", null)
		if w_node_var is Node3D:
			var w_node: Node3D = w_node_var as Node3D
			var is_garment_slot: bool = slot in ["torso", "chest", "cape", "cloak", "back", "skirt"]
			var is_cape_slot: bool = slot in ["cape", "cloak", "back"]
			if is_garment_slot:
				var w_bounds: AABB = w_res.get("bounds", AABB()) as AABB
				if w_bounds.size.y > 0.1 and w_bounds.size.x > 0.05:
					var target_h: float = host_h * (0.64 if is_cape_slot else 0.58)
					var scale_y: float = clampf(target_h / w_bounds.size.y, 0.45, 1.35)
					var target_w: float = host_w * (0.96 if is_cape_slot else 1.04)
					var scale_xz: float = clampf(target_w / w_bounds.size.x, 0.45, 1.35)
					w_node.scale = Vector3(scale_xz, scale_y, scale_xz)
					# Hang garment cleanly from shoulder/collar pivot so wind sway rotates around shoulders.
					var top_y_scaled: float = (w_bounds.position.y + w_bounds.size.y) * scale_y
					var z_off: float = -maxf(host_d * 0.52, body_radius * 0.55) if is_cape_slot else 0.0
					w_node.position = Vector3(0.0, -top_y_scaled, z_off)

			var anchor: Node3D = fitter.fit_wearable(asset_root, slot, w_node, body_radius)
			if is_garment_slot and anchor != null and not (anchor is BoneAttachment3D):
				var shoulder_y: float = host_h * (0.80 if is_cape_slot else 0.78)
				anchor.position = Vector3(0.0, shoulder_y, -host_d * 0.12 if is_cape_slot else 0.0)
	return fitter


func _build_architectural_fallback(entry_id: String, size_m: Vector3, opts: Dictionary) -> Node3D:
	var root: Node3D = Node3D.new()
	root.name = "FallbackArchitectural"
	root.set_meta("fallback_reason", "catalog_not_baked")
	root.set_meta("fallback_entry_id", entry_id)

	var base_color: Color = _resolve_fallback_color(entry_id, opts)
	var roof_color: Color = base_color.darkened(0.24)
	var trim_color: Color = base_color.lightened(0.14)

	var mat: StandardMaterial3D = StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.84

	# LOD0: stepped voxel architectural massing (plinth + main body + cornice + roof tier)
	var lod0: Node3D = Node3D.new()
	lod0.name = "LOD0"
	var st0: SurfaceTool = SurfaceTool.new()
	st0.begin(Mesh.PRIMITIVE_TRIANGLES)
	var plinth_h: float = minf(size_m.y * 0.16, 1.8)
	var body_h: float = maxf(size_m.y * 0.62, 0.15)
	var roof_h: float = maxf(size_m.y - plinth_h - body_h, 0.10)
	_append_voxel_prism_to_surface(st0, Vector3(0.0, plinth_h * 0.5, 0.0), Vector3(size_m.x, plinth_h, size_m.z), base_color.darkened(0.16))
	_append_voxel_prism_to_surface(st0, Vector3(0.0, plinth_h + body_h * 0.5, 0.0), Vector3(size_m.x * 0.94, body_h, size_m.z * 0.94), base_color)
	_append_voxel_prism_to_surface(st0, Vector3(0.0, plinth_h + body_h + roof_h * 0.25, 0.0), Vector3(size_m.x * 0.98, roof_h * 0.5, size_m.z * 0.98), trim_color)
	_append_voxel_prism_to_surface(st0, Vector3(0.0, plinth_h + body_h + roof_h * 0.72, 0.0), Vector3(size_m.x * 0.72, roof_h * 0.56, size_m.z * 0.72), roof_color)
	st0.generate_normals()
	var mi0: MeshInstance3D = MeshInstance3D.new()
	mi0.name = "MassingLOD0"
	mi0.mesh = st0.commit()
	mi0.material_override = mat
	lod0.add_child(mi0)
	root.add_child(lod0)

	# LOD1 & LOD2 simplified voxel silhouette blocks for MegacityHlod
	var lod1: Node3D = Node3D.new()
	lod1.name = "LOD1"
	var st1: SurfaceTool = SurfaceTool.new()
	st1.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_voxel_prism_to_surface(st1, Vector3(0.0, size_m.y * 0.42, 0.0), Vector3(size_m.x * 0.96, size_m.y * 0.84, size_m.z * 0.96), base_color)
	_append_voxel_prism_to_surface(st1, Vector3(0.0, size_m.y * 0.92, 0.0), Vector3(size_m.x * 0.76, size_m.y * 0.16, size_m.z * 0.76), roof_color)
	st1.generate_normals()
	var mi1: MeshInstance3D = MeshInstance3D.new()
	mi1.name = "MassingLOD1"
	mi1.mesh = st1.commit()
	mi1.material_override = mat
	lod1.add_child(mi1)
	root.add_child(lod1)

	var lod2: Node3D = Node3D.new()
	lod2.name = "LOD2"
	var st2: SurfaceTool = SurfaceTool.new()
	st2.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_voxel_prism_to_surface(st2, Vector3(0.0, size_m.y * 0.5, 0.0), size_m, base_color.darkened(0.08))
	st2.generate_normals()
	var mi2: MeshInstance3D = MeshInstance3D.new()
	mi2.name = "MassingLOD2"
	mi2.mesh = st2.commit()
	mi2.material_override = mat
	lod2.add_child(mi2)
	root.add_child(lod2)

	return root


func _build_voxel_creature_fallback(
	entry_id: String,
	size_m: Vector3,
	opts: Dictionary,
	meta: Dictionary
) -> Node3D:
	# Strictly ZERO CapsuleMesh or BoxMesh! Constructs an articulated Skeleton3D +
	# procedural voxel ArrayMesh body + Option B ShaderMaterial eyes so CreatureAnimator
	# and WearableFitter run identically before catalog GLB baking completes.
	var root: Node3D = Node3D.new()
	root.name = "FallbackVoxelRig"
	root.set_meta("fallback_reason", "catalog_not_baked")
	root.set_meta("fallback_entry_id", entry_id)

	var skel_meta: Dictionary = meta.get("skeleton", {}) if (meta.get("skeleton", null) is Dictionary) else {}
	var fam: String = str(opts.get("family_id", entry_id)).strip_edges().to_lower()
	var arch: String = str(opts.get("archetype", skel_meta.get("archetype", ""))).strip_edges().to_lower()
	if arch.is_empty():
		if fam.contains("crow") or fam.contains("dove") or fam.contains("swallow") or fam.contains("sparrow") or fam.contains("gull"):
			arch = "avian_winged"
		elif fam.contains("sheep") or fam.contains("deer") or fam.contains("fawn") or fam.contains("fox") or fam.contains("wolf") or fam.contains("bear") or fam.contains("drake"):
			arch = "quadruped"
		else:
			arch = "biped"

	var body_col: Color = _resolve_fallback_color(entry_id, opts)
	var accent_col: Color = body_col.lightened(0.18)
	var dark_col: Color = body_col.darkened(0.22)
	var body_mat: StandardMaterial3D = StandardMaterial3D.new()
	body_mat.vertex_color_use_as_albedo = true
	body_mat.roughness = 0.82

	var h: float = maxf(size_m.y, 0.25)
	var skel: Skeleton3D = Skeleton3D.new()
	skel.name = "VoxelSkeleton"
	root.add_child(skel)

	if arch == "avian_winged":
		_add_bone(skel, "root", "", Vector3.ZERO)
		_add_bone(skel, "pelvis", "root", Vector3(0.0, h * 0.44, 0.0))
		_add_bone(skel, "torso", "pelvis", Vector3(0.0, h * 0.14, h * 0.12))
		_add_bone(skel, "neck_0", "torso", Vector3(0.0, h * 0.16, h * 0.16))
		_add_bone(skel, "head", "neck_0", Vector3(0.0, h * 0.14, h * 0.10))
		_add_bone(skel, "beak_lower", "head", Vector3(0.0, -h * 0.04, h * 0.12))
		_add_bone(skel, "tail_0", "pelvis", Vector3(0.0, h * 0.02, -h * 0.20))
		_add_bone(skel, "wing_L_shoulder", "torso", Vector3(-h * 0.18, h * 0.05, 0.0))
		_add_bone(skel, "wing_L_inner", "wing_L_shoulder", Vector3(-h * 0.20, 0.0, -h * 0.04))
		_add_bone(skel, "wing_R_shoulder", "torso", Vector3(h * 0.18, h * 0.05, 0.0))
		_add_bone(skel, "wing_R_inner", "wing_R_shoulder", Vector3(h * 0.20, 0.0, -h * 0.04))
		_add_bone(skel, "leg_L_upper", "pelvis", Vector3(-h * 0.10, -h * 0.04, 0.0))
		_add_bone(skel, "leg_L_lower", "leg_L_upper", Vector3(0.0, -h * 0.20, -h * 0.06))
		_add_bone(skel, "foot_L", "leg_L_lower", Vector3(0.0, -h * 0.18, h * 0.06))
		_add_bone(skel, "leg_R_upper", "pelvis", Vector3(h * 0.10, -h * 0.04, 0.0))
		_add_bone(skel, "leg_R_lower", "leg_R_upper", Vector3(0.0, -h * 0.20, -h * 0.06))
		_add_bone(skel, "foot_R", "leg_R_lower", Vector3(0.0, -h * 0.18, h * 0.06))
		_attach_voxel_limb(skel, "torso", Vector3(0.0, 0.0, 0.0), Vector3(h * 0.42, h * 0.36, h * 0.62), body_col, body_mat)
		_attach_voxel_limb(skel, "head", Vector3(0.0, 0.0, 0.0), Vector3(h * 0.24, h * 0.22, h * 0.28), accent_col, body_mat)
		_attach_voxel_limb(skel, "wing_L_shoulder", Vector3(-h * 0.14, 0.0, 0.0), Vector3(h * 0.32, h * 0.08, h * 0.38), dark_col, body_mat)
		_attach_voxel_limb(skel, "wing_R_shoulder", Vector3(h * 0.14, 0.0, 0.0), Vector3(h * 0.32, h * 0.08, h * 0.38), dark_col, body_mat)
		_attach_voxel_limb(skel, "tail_0", Vector3(0.0, 0.0, -h * 0.10), Vector3(h * 0.20, h * 0.06, h * 0.30), dark_col, body_mat)
	elif arch == "quadruped":
		var len_z: float = maxf(size_m.z, h * 1.25)
		_add_bone(skel, "root", "", Vector3.ZERO)
		_add_bone(skel, "pelvis", "root", Vector3(0.0, h * 0.56, -len_z * 0.18))
		_add_bone(skel, "torso", "pelvis", Vector3(0.0, 0.0, len_z * 0.28))
		_add_bone(skel, "neck_0", "torso", Vector3(0.0, h * 0.08, len_z * 0.24))
		_add_bone(skel, "head", "neck_0", Vector3(0.0, h * 0.12, len_z * 0.14))
		_add_bone(skel, "jaw", "head", Vector3(0.0, -h * 0.05, len_z * 0.08))
		_add_bone(skel, "ear_L", "head", Vector3(-h * 0.12, h * 0.14, -len_z * 0.02))
		_add_bone(skel, "ear_R", "head", Vector3(h * 0.12, h * 0.14, -len_z * 0.02))
		_add_bone(skel, "tail_0", "pelvis", Vector3(0.0, h * 0.02, -len_z * 0.18))
		_add_bone(skel, "tail_1", "tail_0", Vector3(0.0, -h * 0.04, -len_z * 0.14))
		for side_spec: Array in [["FL", -1.0, "torso", len_z * 0.16], ["FR", 1.0, "torso", len_z * 0.16], ["BL", -1.0, "pelvis", -len_z * 0.06], ["BR", 1.0, "pelvis", -len_z * 0.06]]:
			var lid: String = str(side_spec[0])
			var sgn: float = float(side_spec[1])
			var pbone: String = str(side_spec[2])
			var zoff: float = float(side_spec[3])
			_add_bone(skel, "leg_%s_upper" % lid, pbone, Vector3(sgn * h * 0.18, -h * 0.04, zoff))
			_add_bone(skel, "leg_%s_lower" % lid, "leg_%s_upper" % lid, Vector3(0.0, -h * 0.24, -h * 0.04))
			_add_bone(skel, "paw_%s" % lid, "leg_%s_lower" % lid, Vector3(0.0, -h * 0.24, h * 0.04))
		_attach_voxel_limb(skel, "torso", Vector3(0.0, 0.0, 0.0), Vector3(h * 0.48, h * 0.40, len_z * 0.68), body_col, body_mat)
		_attach_voxel_limb(skel, "head", Vector3(0.0, 0.0, h * 0.06), Vector3(h * 0.28, h * 0.26, h * 0.36), accent_col, body_mat)
		_attach_voxel_limb(skel, "tail_0", Vector3(0.0, 0.0, -len_z * 0.12), Vector3(h * 0.12, h * 0.12, len_z * 0.28), dark_col, body_mat)
		for lid: String in ["FL", "FR", "BL", "BR"]:
			_attach_voxel_limb(skel, "leg_%s_upper" % lid, Vector3(0.0, -h * 0.14, 0.0), Vector3(h * 0.14, h * 0.28, h * 0.14), dark_col, body_mat)
			_attach_voxel_limb(skel, "leg_%s_lower" % lid, Vector3(0.0, -h * 0.12, 0.0), Vector3(h * 0.11, h * 0.26, h * 0.11), dark_col, body_mat)
	else:
		# Articulated voxel biped (NPCs & humanoid creatures)
		_add_bone(skel, "root", "", Vector3.ZERO)
		_add_bone(skel, "pelvis", "root", Vector3(0.0, h * 0.52, 0.0))
		_add_bone(skel, "torso", "pelvis", Vector3(0.0, h * 0.18, 0.0))
		_add_bone(skel, "chest", "torso", Vector3(0.0, h * 0.12, 0.0))
		_add_bone(skel, "neck_0", "chest", Vector3(0.0, h * 0.08, 0.0))
		_add_bone(skel, "head", "neck_0", Vector3(0.0, h * 0.09, 0.01))
		_add_bone(skel, "jaw", "head", Vector3(0.0, -h * 0.03, h * 0.04))
		_add_bone(skel, "arm_L_upper", "chest", Vector3(-h * 0.16, h * 0.03, 0.0))
		_add_bone(skel, "arm_L_lower", "arm_L_upper", Vector3(0.0, -h * 0.16, 0.0))
		_add_bone(skel, "arm_R_upper", "chest", Vector3(h * 0.16, h * 0.03, 0.0))
		_add_bone(skel, "arm_R_lower", "arm_R_upper", Vector3(0.0, -h * 0.16, 0.0))
		_add_bone(skel, "leg_L_upper", "pelvis", Vector3(-h * 0.08, -h * 0.02, 0.0))
		_add_bone(skel, "leg_L_lower", "leg_L_upper", Vector3(0.0, -h * 0.24, h * 0.02))
		_add_bone(skel, "foot_L", "leg_L_lower", Vector3(0.0, -h * 0.24, -h * 0.01))
		_add_bone(skel, "leg_R_upper", "pelvis", Vector3(h * 0.08, -h * 0.02, 0.0))
		_add_bone(skel, "leg_R_lower", "leg_R_upper", Vector3(0.0, -h * 0.24, h * 0.02))
		_add_bone(skel, "foot_R", "leg_R_lower", Vector3(0.0, -h * 0.24, -h * 0.01))
		_attach_voxel_limb(skel, "torso", Vector3(0.0, h * 0.04, 0.0), Vector3(h * 0.26, h * 0.30, h * 0.16), body_col, body_mat)
		_attach_voxel_limb(skel, "head", Vector3(0.0, h * 0.04, 0.0), Vector3(h * 0.18, h * 0.19, h * 0.18), Color(0.84, 0.70, 0.58, 1.0), body_mat)
		_attach_voxel_limb(skel, "arm_L_upper", Vector3(0.0, -h * 0.10, 0.0), Vector3(h * 0.09, h * 0.24, h * 0.09), accent_col, body_mat)
		_attach_voxel_limb(skel, "arm_R_upper", Vector3(0.0, -h * 0.10, 0.0), Vector3(h * 0.09, h * 0.24, h * 0.09), accent_col, body_mat)
		_attach_voxel_limb(skel, "leg_L_upper", Vector3(0.0, -h * 0.12, 0.0), Vector3(h * 0.10, h * 0.24, h * 0.10), dark_col, body_mat)
		_attach_voxel_limb(skel, "leg_L_lower", Vector3(0.0, -h * 0.12, 0.0), Vector3(h * 0.09, h * 0.24, h * 0.09), dark_col, body_mat)
		_attach_voxel_limb(skel, "leg_R_upper", Vector3(0.0, -h * 0.12, 0.0), Vector3(h * 0.10, h * 0.24, h * 0.10), dark_col, body_mat)
		_attach_voxel_limb(skel, "leg_R_lower", Vector3(0.0, -h * 0.12, 0.0), Vector3(h * 0.09, h * 0.24, h * 0.09), dark_col, body_mat)

	return root


func _add_bone(skel: Skeleton3D, bname: String, parent_name: String, pos: Vector3) -> int:
	var idx: int = skel.add_bone(bname)
	if not parent_name.is_empty():
		var pidx: int = skel.find_bone(parent_name)
		if pidx >= 0:
			skel.set_bone_parent(idx, pidx)
	skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, pos))
	return idx


func _attach_voxel_limb(
	skel: Skeleton3D,
	bone_name: String,
	offset: Vector3,
	dims: Vector3,
	col: Color,
	mat: Material
) -> void:
	var att: BoneAttachment3D = BoneAttachment3D.new()
	att.name = "Limb_%s" % bone_name
	att.bone_name = bone_name
	skel.add_child(att)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_voxel_prism_to_surface(st, offset, dims, col)
	st.generate_normals()
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = "VoxelPart_%s" % bone_name
	mi.mesh = st.commit()
	mi.material_override = mat
	att.add_child(mi)


func _append_voxel_prism_to_surface(st: SurfaceTool, center: Vector3, size: Vector3, col: Color) -> void:
	var h: Vector3 = size * 0.5
	var p000: Vector3 = center + Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = center + Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = center + Vector3(-h.x, h.y, -h.z)
	var p011: Vector3 = center + Vector3(-h.x, h.y, h.z)
	var p100: Vector3 = center + Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = center + Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = center + Vector3(h.x, h.y, -h.z)
	var p111: Vector3 = center + Vector3(h.x, h.y, h.z)

	# 6 faces with subtle per-face voxel AO shading
	_emit_quad(st, p001, p101, p111, p011, col)
	_emit_quad(st, p100, p000, p010, p110, col.darkened(0.08))
	_emit_quad(st, p011, p111, p110, p010, col.lightened(0.08))
	_emit_quad(st, p000, p100, p101, p001, col.darkened(0.18))
	_emit_quad(st, p101, p100, p110, p111, col.darkened(0.04))
	_emit_quad(st, p000, p001, p011, p010, col.darkened(0.10))


func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	# Clockwise front-face winding + flat shading (-1 smooth group) for crisp Godot 4 outward normals.
	st.set_smooth_group(-1)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 0.0))
	st.add_vertex(a)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 1.0))
	st.add_vertex(c)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 0.0))
	st.add_vertex(b)

	st.set_smooth_group(-1)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 0.0))
	st.add_vertex(a)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 1.0))
	st.add_vertex(d)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 1.0))
	st.add_vertex(c)


func _resolve_fallback_color(entry_id: String, opts: Dictionary) -> Color:
	var opt_col: Variant = opts.get("fallback_color", null)
	if opt_col is Color:
		return opt_col as Color
	if opt_col is Array and (opt_col as Array).size() >= 3:
		var arr: Array = opt_col as Array
		return Color(float(arr[0]), float(arr[1]), float(arr[2]), 1.0)

	var lower: String = entry_id.to_lower()
	if lower.contains("acropolis") or lower.contains("citadel") or lower.contains("mc15") or lower.contains("mc16") or lower.contains("mc17") or lower.contains("mc18"):
		return Color(0.80, 0.76, 0.68, 1.0)
	if lower.contains("aqueduct") or lower.contains("mc06") or lower.contains("mc13") or lower.contains("rampart"):
		return Color(0.64, 0.60, 0.54, 1.0)
	if lower.contains("mill") or lower.contains("waterwheel") or lower.contains("mc07") or lower.contains("bucket"):
		return Color(0.56, 0.41, 0.26, 1.0)
	if lower.contains("smithy") or lower.contains("forge") or lower.contains("golem") or lower.contains("anvil"):
		return Color(0.38, 0.36, 0.37, 1.0)
	if lower.contains("dwarf") or lower.contains("blacksmith"):
		return Color(0.54, 0.34, 0.22, 1.0)
	if lower.contains("guard") or lower.contains("morningstar"):
		return Color(0.28, 0.38, 0.56, 1.0)
	if lower.contains("goblin"):
		return Color(0.36, 0.48, 0.26, 1.0)
	if lower.contains("wolf"):
		return Color(0.46, 0.48, 0.50, 1.0)
	if lower.contains("sheep") or lower.contains("dove"):
		return Color(0.86, 0.85, 0.82, 1.0)
	if lower.contains("deer") or lower.contains("fawn") or lower.contains("fox"):
		return Color(0.68, 0.42, 0.22, 1.0)
	if lower.contains("crow"):
		return Color(0.16, 0.17, 0.20, 1.0)
	if lower.contains("drake") or lower.contains("redsand"):
		return Color(0.68, 0.32, 0.20, 1.0)
	if lower.contains("bear"):
		return Color(0.34, 0.36, 0.26, 1.0)
	return Color(0.60, 0.55, 0.48, 1.0)


func _collect_mesh_instances(node: Node, out: Array[MeshInstance3D]) -> void:
	if node is MeshInstance3D:
		out.append(node as MeshInstance3D)
	for child: Node in node.get_children():
		_collect_mesh_instances(child, out)


func _find_skeleton(node: Node) -> Skeleton3D:
	if node is Skeleton3D:
		return node as Skeleton3D
	for child: Node in node.get_children():
		var found: Skeleton3D = _find_skeleton(child)
		if found != null:
			return found
	return null


func _find_node_by_name_ci(node: Node, target_name: String) -> Node3D:
	var target_lower: String = target_name.strip_edges().to_lower()
	if target_lower.is_empty():
		return null
	if node is Node3D and node.name.to_lower() == target_lower:
		return node as Node3D
	for child: Node in node.get_children():
		var found: Node3D = _find_node_by_name_ci(child, target_lower)
		if found != null:
			return found
	return null


func _parse_vec3(raw: Variant, default_val: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		if d.has("x") or d.has("y") or d.has("z"):
			return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
	return default_val


func _sanitize_node_name(raw_name: String) -> String:
	var cleaned: String = raw_name.strip_edges().replace("/", "_").replace(":", "_").replace(".", "_").replace("@", "_")
	return cleaned if not cleaned.is_empty() else "HydratedAsset"


# =============================================================================
# WP-AC30: Production Character v2 Strict Asset Hydration & Zero-Leak Teardown
# =============================================================================

func set_production_strict_character_assets(enabled: bool) -> void:
	_production_strict_character_assets = enabled


func is_production_strict_character_assets() -> bool:
	return _production_strict_character_assets


func has_formal_asset(entry_id: String, opts: Dictionary = {}) -> bool:
	return not get_formal_asset_glb_path(entry_id, opts).is_empty()


func get_formal_asset_glb_path(entry_id: String, opts: Dictionary = {}) -> String:
	var clean_id: String = AssetIds.resolve_canonical_asset_id(entry_id.strip_edges())
	if clean_id.is_empty():
		return ""
	_ensure_manifests_and_registry_loaded(false)
	var resolved: Dictionary = _resolve_asset_paths(clean_id, opts, false)
	if str(resolved.get("source", "fallback")) == "fallback":
		return ""
	return str(resolved.get("glb_path", "")).strip_edges()


func get_formal_asset_metadata(entry_id: String) -> Dictionary:
	var clean_id := AssetIds.resolve_canonical_asset_id(entry_id.strip_edges())
	_ensure_manifests_and_registry_loaded(false)
	var resolved := _resolve_asset_paths(clean_id, {}, false)
	if str(resolved.get("glb_path", "")).is_empty():
		return {}
	return _load_meta_json(str(resolved.get("meta_path", "")))


func hydrate_character_v2_part(
	entry_id: String,
	parent: Node3D = null,
	xform: Transform3D = Transform3D.IDENTITY,
	opts: Dictionary = {}
) -> Dictionary:
	var eff_opts: Dictionary = opts.duplicate(true)
	eff_opts["character_v2_asset"] = true
	if not eff_opts.has("collision"):
		eff_opts["collision"] = false
	if not eff_opts.has("forbid_temp_fallback") and not bool(eff_opts.get("allow_temp_fallback", false)):
		eff_opts["forbid_temp_fallback"] = true
	return hydrate_asset(entry_id, parent, xform, eff_opts)


func release_hydrated_hierarchy(root_node: Node) -> Dictionary:
	if root_node == null or not is_instance_valid(root_node):
		return {"ok": true, "freed_nodes": 0, "cleared_materials": 0}
	var freed_nodes: int = 0
	var cleared_materials: int = 0
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		freed_nodes += 1
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.material_override != null:
				mi.material_override = null
				cleared_materials += 1
			if mi.mesh != null:
				var sc: int = mi.mesh.get_surface_count()
				for s_idx: int in range(sc):
					if mi.get_surface_override_material(s_idx) != null:
						mi.set_surface_override_material(s_idx, null)
						cleared_materials += 1
				mi.mesh = null
		for meta_key: String in ["lod_nodes", "material_summary", "eye_materials"]:
			if cur.has_meta(meta_key):
				cur.remove_meta(meta_key)
		for child: Node in cur.get_children():
			stack.append(child)

	if root_node.get_parent() != null:
		root_node.get_parent().remove_child(root_node)
	root_node.free()
	_released_hierarchy_count += 1
	_released_material_count += cleared_materials
	return {
		"ok": true,
		"freed_nodes": freed_nodes,
		"cleared_materials": cleared_materials,
	}


func audit_subtree_for_temp_placeholders(root_node: Node) -> Dictionary:
	var box_count: int = 0
	var capsule_count: int = 0
	var sphere_count: int = 0
	var fallback_rig_count: int = 0
	var fallback_meta_count: int = 0
	var mesh_total: int = 0
	var findings: Array[String] = []
	if root_node == null or not is_instance_valid(root_node):
		return {
			"ok": true,
			"clean": true,
			"mesh_total": 0,
			"box_mesh_count": 0,
			"capsule_mesh_count": 0,
			"sphere_mesh_count": 0,
			"fallback_rig_count": 0,
			"fallback_meta_count": 0,
			"findings": findings,
		}
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur == null or not is_instance_valid(cur):
			continue
		var cname: String = cur.name
		if cname == "FallbackVoxelRig" or cname.begins_with("FallbackVoxelRig_") or cname == "FallbackArch" or cname.begins_with("FallbackArch_"):
			fallback_rig_count += 1
			findings.append("fallback_rig:%s" % cname)
		if cur.has_meta("hydrated_from") and str(cur.get_meta("hydrated_from", "")) == "fallback":
			fallback_meta_count += 1
			findings.append("hydrated_from_fallback:%s" % cname)
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			mesh_total += 1
			if mi.mesh is BoxMesh:
				box_count += 1
				findings.append("box_mesh:%s" % cname)
			elif mi.mesh is CapsuleMesh:
				capsule_count += 1
				findings.append("capsule_mesh:%s" % cname)
			elif mi.mesh is SphereMesh:
				sphere_count += 1
				findings.append("sphere_mesh:%s" % cname)
		for child: Node in cur.get_children():
			stack.append(child)
	var clean: bool = (
		box_count == 0
		and capsule_count == 0
		and sphere_count == 0
		and fallback_rig_count == 0
		and fallback_meta_count == 0
	)
	return {
		"ok": clean,
		"clean": clean,
		"mesh_total": mesh_total,
		"box_mesh_count": box_count,
		"capsule_mesh_count": capsule_count,
		"sphere_mesh_count": sphere_count,
		"fallback_rig_count": fallback_rig_count,
		"fallback_meta_count": fallback_meta_count,
		"findings": findings,
	}


func get_fallback_audit() -> Dictionary:
	return {
		"production_strict_character_assets": _production_strict_character_assets,
		"fallback_count": int(_hydration_counts.get("fallback", 0)),
		"fallback_entries": _fallback_entries_log.duplicate(),
		"strict_rejection_count": _strict_rejections.size(),
		"strict_rejections": _strict_rejections.duplicate(true),
		"character_v2_hydrated_count": _character_v2_hydrated_count,
		"released_hierarchy_count": _released_hierarchy_count,
		"released_material_count": _released_material_count,
		"counts": _hydration_counts.duplicate(true),
	}


# =============================================================================
# Async Streaming Hydration (M2-10)
# =============================================================================
#
# `enqueue_hydration()` records a request and returns a ticket. Each frame the
# owner calls `pump_hydration_budget()`, which mounts requests in priority
# order (critical, hero, then nearest) until the frame budget, the per-frame
# load cap or the per-frame instance cap is reached. Requests that share one
# GLB are deduplicated: the first decodes it into the LRU PackedScene cache
# and every other request instantiates from that cache (sharing the cached
# PackedScene and the static material cache). A request whose GLB is missing
# on disk is resolved through `SeedWorldAssetPool.resolve_missing_asset_fallback`
# (next highest-HRW runtime-resolvable asset with the same semantic role and
# size class) and recorded in telemetry; without one it mounts the visible
# proxy fallback, never an empty node. All synchronous APIs are unchanged.

static func _fresh_hydration_stats() -> Dictionary:
	return {
		"enqueued": 0,
		"completed": 0,
		"failed": 0,
		"cancelled": 0,
		"parent_freed": 0,
		"unique_loads": 0,
		"deduplicated_requests": 0,
		"instances": 0,
		"pumps": 0,
		"last_pump_ms": 0.0,
		"max_pump_ms": 0.0,
		"budget_overruns": 0,
		"deferred_by_load_cap": 0,
		"missing_glb_substituted": 0,
		"missing_glb_proxy": 0,
		"unused_evictions": 0,
		"warnings": [],
	}


## Configure the per-frame budget. Keys: `max_loads_per_frame` (unique GLB
## decodes), `frame_budget_ms`, `max_instances_per_frame`.
func configure_hydration_budget(cfg: Dictionary) -> Dictionary:
	if cfg.has("max_loads_per_frame"):
		_hydration_cfg["max_loads_per_frame"] = maxi(1, int(cfg.max_loads_per_frame))
	if cfg.has("frame_budget_ms"):
		_hydration_cfg["frame_budget_ms"] = maxf(0.0, float(cfg.frame_budget_ms))
		_hydration_budget_overridden = true
	if cfg.has("max_instances_per_frame"):
		_hydration_cfg["max_instances_per_frame"] = maxi(1, int(cfg.max_instances_per_frame))
	return _hydration_cfg.duplicate()


## Temporarily boosts the per-frame hydration budget during initial boot or
## teleport convergence without raising steady-state frame budgets.
func begin_hydration_warmup(frames: int = 4, multiplier: float = 2.0) -> void:
	_hydration_warmup_frames = maxi(_hydration_warmup_frames, maxi(0, frames))
	_hydration_warmup_multiplier = clampf(multiplier, 1.0, 4.0)


static func _hydration_priority(priority: Variant) -> Dictionary:
	if priority is Dictionary:
		var d: float = maxf(0.0, float(priority.get("distance_m", 0.0)))
		var vis: bool = bool(priority.get("visible", true))
		var facing_dot: float = clampf(float(priority.get("facing_dot", 1.0)), -1.0, 1.0)
		return {
			"critical": bool(priority.get("critical", false)),
			"hero": bool(priority.get("hero", false)),
			"distance_m": d,
			"visible": vis,
			"facing_dot": facing_dot,
			"effective_distance_m": _compute_effective_hydration_distance(d, vis, facing_dot),
		}
	if priority is float or priority is int:
		var df: float = maxf(0.0, float(priority))
		return {
			"critical": false,
			"hero": false,
			"distance_m": df,
			"visible": true,
			"facing_dot": 1.0,
			"effective_distance_m": df,
		}
	return {
		"critical": false,
		"hero": false,
		"distance_m": 0.0,
		"visible": true,
		"facing_dot": 1.0,
		"effective_distance_m": 0.0,
	}


static func _compute_effective_hydration_distance(distance_m: float, visible: bool, facing_dot: float) -> float:
	if visible and facing_dot >= 0.15:
		return distance_m
	var penalty_mul: float = 1.0 if visible else 2.5
	var behind_mul: float = 1.0 if facing_dot >= 0.15 else (1.75 + maxf(0.0, -facing_dot) * 0.75)
	var behind_bias: float = 0.0 if (visible and facing_dot >= 0.15) else (200.0 if not visible else 45.0)
	return distance_m * penalty_mul * behind_mul + behind_bias


## Re-scores queued async hydration requests against the live camera position
## and view direction so closest camera-facing visible assets hydrate first.
func reprioritize_hydration_queue(camera_pos: Vector3, camera_forward: Vector3 = Vector3.ZERO) -> int:
	if _hydration_queue.is_empty():
		return 0
	var fwd := Vector3(camera_forward.x, 0.0, camera_forward.z)
	var has_fwd: bool = fwd.length_squared() > 1e-6
	if has_fwd:
		fwd = fwd.normalized()
	for req: Dictionary in _hydration_queue:
		var xf: Transform3D = req["xform"] as Transform3D
		var delta_v: Vector3 = xf.origin - camera_pos
		var d: float = delta_v.length()
		var fdot: float = 1.0
		if has_fwd:
			var flat_len_sq: float = delta_v.x * delta_v.x + delta_v.z * delta_v.z
			if flat_len_sq > 1.0:
				fdot = (delta_v.x * fwd.x + delta_v.z * fwd.z) / sqrt(flat_len_sq)
		var prio: Dictionary = req["priority"] as Dictionary
		var vis: bool = bool(prio.get("visible", true))
		prio["distance_m"] = d
		prio["facing_dot"] = fdot
		prio["effective_distance_m"] = _compute_effective_hydration_distance(d, vis, fdot)
	_hydration_queue_dirty = true
	return _hydration_queue.size()


## Queue one hydration. Returns a positive ticket, or 0 when the ID is empty
## or names a non-world route (recorded as a failed result under ticket 0).
func enqueue_hydration(
	entry_id: String,
	parent: Node3D,
	xform: Transform3D = Transform3D.IDENTITY,
	opts: Dictionary = {},
	priority: Variant = null
) -> int:
	var clean_id: String = AssetIds.resolve_canonical_asset_id(entry_id.strip_edges())
	if clean_id.is_empty():
		return 0
	_ensure_manifests_and_registry_loaded(false)
	var plan := _plan_hydration_request(clean_id, opts)
	if plan.has("excluded_route"):
		_record_hydration_warning("not_world_mesh", clean_id, str(plan.excluded_route))
		_hydration_stats.failed += 1
		return 0
	var ticket := _hydration_next_ticket
	_hydration_next_ticket += 1
	var glb_path: String = plan.glb_path
	var shared := false
	if not glb_path.is_empty():
		shared = _lru_scene_cache.has(glb_path) or int(_hydration_queued_glb_counts.get(glb_path, 0)) > 0
		_hydration_queued_glb_counts[glb_path] = int(_hydration_queued_glb_counts.get(glb_path, 0)) + 1
	if shared:
		_hydration_stats.deduplicated_requests += 1
	_hydration_queue.append({
		"ticket": ticket,
		"entry_id": clean_id,
		"target_id": plan.target_id,
		"glb_path": glb_path,
		"substituted": plan.substituted,
		"warning": plan.warning,
		"parent": parent,
		"has_parent": parent != null,
		"xform": xform,
		"opts": opts.duplicate(true),
		"priority": _hydration_priority(priority),
	})
	_hydration_queue_dirty = true
	_hydration_stats.enqueued += 1
	return ticket


## Resolve the GLB a request will mount, applying the deterministic
## missing-asset substitution from the world pool.
func _plan_hydration_request(clean_id: String, opts: Dictionary) -> Dictionary:
	var resolved := _resolve_asset_paths(clean_id, opts, false)
	if resolved.has("excluded_route"):
		return resolved
	var plan := {"target_id": clean_id, "glb_path": str(resolved.get("glb_path", "")), "substituted": false,
		"warning": ""}
	if not plan.glb_path.is_empty() or not bool(opts.get("allow_missing_substitution", true)):
		return plan
	var fallback := _world_pool.resolve_missing_asset_fallback(clean_id, opts.get("slot_query", {}),
		int(opts.get("world_seed", 0)), str(opts.get("slot_key", "")))
	var realized := str(fallback.get("realized_id", ""))
	if not realized.is_empty() and realized != clean_id:
		var sub := _resolve_asset_paths(realized, {}, false)
		if not sub.has("excluded_route") and not str(sub.get("glb_path", "")).is_empty():
			plan.target_id = realized
			plan.glb_path = str(sub.glb_path)
			plan.substituted = true
			plan.warning = str(fallback.get("warning", WorldPool.WARN_SUBSTITUTED))
			return plan
	plan.warning = WorldPool.WARN_UNRESOLVED
	return plan


func _sort_hydration_queue() -> void:
	if not _hydration_queue_dirty:
		return
	_hydration_queue.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var pa: Dictionary = a.priority
		var pb: Dictionary = b.priority
		if pa.critical != pb.critical:
			return pa.critical
		if pa.hero != pb.hero:
			return pa.hero
		var ea: float = float(pa.get("effective_distance_m", pa.distance_m))
		var eb: float = float(pb.get("effective_distance_m", pb.distance_m))
		if ea != eb:
			return ea < eb
		if pa.distance_m != pb.distance_m:
			return pa.distance_m < pb.distance_m
		return a.ticket < b.ticket)
	_hydration_queue_dirty = false


func _decrement_queued_glb_count(glb_path: String) -> void:
	if glb_path.is_empty() or not _hydration_queued_glb_counts.has(glb_path):
		return
	var next_c: int = int(_hydration_queued_glb_counts[glb_path]) - 1
	if next_c <= 0:
		_hydration_queued_glb_counts.erase(glb_path)
	else:
		_hydration_queued_glb_counts[glb_path] = next_c


## Mount queued requests within the frame budget. `budget_ms < 0` uses the
## configured `frame_budget_ms`. At least one request is processed per pump
## so a tiny budget can never stall the queue.
func pump_hydration_budget(budget_ms: float = -1.0) -> Dictionary:
	var started_us := Time.get_ticks_usec()
	var base_budget_ms: float = budget_ms if budget_ms >= 0.0 else float(_hydration_cfg.frame_budget_ms)
	var warmup_active: bool = _hydration_warmup_frames > 0 and budget_ms < 0.0 and base_budget_ms > 0.0
	var eff_budget_ms: float = base_budget_ms * (_hydration_warmup_multiplier if warmup_active else 1.0)
	var budget_us := int(eff_budget_ms * 1000.0)
	var max_loads: int = int(_hydration_cfg.max_loads_per_frame) * (2 if warmup_active else 1)
	var max_instances: int = _hydration_cfg.max_instances_per_frame
	if _hydration_warmup_frames > 0:
		_hydration_warmup_frames -= 1
	_hydration_pump_index += 1
	_hydration_stats.pumps += 1
	_sort_hydration_queue()
	var loads := 0
	var processed := 0
	var completed: Array[int] = []
	var remaining: Array[Dictionary] = []
	var stopped := false
	for request: Dictionary in _hydration_queue:
		if stopped:
			remaining.append(request)
			continue
		if processed > 0 and (Time.get_ticks_usec() - started_us >= budget_us or processed >= max_instances):
			stopped = true
			remaining.append(request)
			continue
		var glb_path: String = request.glb_path
		var needs_load := not glb_path.is_empty() and not _lru_scene_cache.has(glb_path)
		if needs_load and loads >= max_loads:
			_hydration_stats.deferred_by_load_cap += 1
			remaining.append(request)
			continue
		var parent: Node3D = null
		if request.has_parent:
			var raw_parent: Variant = request.parent
			if not is_instance_valid(raw_parent):
				_decrement_queued_glb_count(glb_path)
				_hydration_stats.parent_freed += 1
				_hydration_stats.failed += 1
				_hydration_results[request.ticket] = {"ok": false, "error": "parent_freed", "ticket": request.ticket,
					"entry_id": request.entry_id, "node": null}
				completed.append(request.ticket)
				continue
			parent = raw_parent as Node3D
		if needs_load:
			loads += 1
			_hydration_stats.unique_loads += 1
		_decrement_queued_glb_count(glb_path)
		var result := _hydrate_request(request, parent)
		processed += 1
		if not glb_path.is_empty():
			_lru_last_pump[glb_path] = _hydration_pump_index
		_hydration_results[request.ticket] = result
		completed.append(request.ticket)
	_hydration_queue = remaining
	var elapsed_ms := float(Time.get_ticks_usec() - started_us) / 1000.0
	_hydration_stats.last_pump_ms = elapsed_ms
	_hydration_stats.max_pump_ms = maxf(float(_hydration_stats.max_pump_ms), elapsed_ms)
	if processed > 1 and elapsed_ms * 1000.0 > float(budget_us) * 1.5 + 2000.0:
		_hydration_stats.budget_overruns += 1
	return {
		"processed": processed,
		"loads": loads,
		"completed": completed,
		"remaining": _hydration_queue.size(),
		"elapsed_ms": elapsed_ms,
		"effective_budget_ms": eff_budget_ms,
		"warmup_active": warmup_active,
	}


func _hydrate_request(request: Dictionary, parent: Node3D) -> Dictionary:
	var opts: Dictionary = request.opts.duplicate(true)
	var target_id: String = request.target_id
	if request.substituted:
		# The substitute mounts its own catalog GLB, never the requested override.
		opts.erase("glb_path")
		opts.erase("meta_path")
		if not opts.has("node_name"):
			opts["node_name"] = request.entry_id
	var result := hydrate_asset(target_id, parent, request.xform, opts)
	result["ticket"] = request.ticket
	result["requested_entry_id"] = request.entry_id
	result["substituted"] = request.substituted
	result["missing_asset_warning"] = request.warning
	var node: Node3D = result.get("node", null) as Node3D
	if node == null:
		_hydration_stats.failed += 1
		return result
	_hydration_stats.completed += 1
	_hydration_stats.instances += 1
	node.set_meta("hydration_ticket", request.ticket)
	if request.substituted:
		_hydration_stats.missing_glb_substituted += 1
		node.set_meta("requested_entry_id", request.entry_id)
		node.set_meta("substituted_entry_id", target_id)
		_record_hydration_warning(str(request.warning), request.entry_id, target_id)
	elif str(result.get("hydrated_from", "")) == "fallback":
		_hydration_stats.missing_glb_proxy += 1
		_record_hydration_warning(WorldPool.WARN_UNRESOLVED, request.entry_id, "proxy")
	return result


func _record_hydration_warning(code: String, entry_id: String, detail: String) -> void:
	var warnings: Array = _hydration_stats.warnings
	if warnings.size() < MAX_HYDRATION_WARNINGS:
		warnings.append({"code": code, "entry_id": entry_id, "detail": detail})


func has_pending_hydration() -> bool:
	return not _hydration_queue.is_empty()


func pending_hydration_count() -> int:
	return _hydration_queue.size()


func get_hydration_result(ticket: int) -> Dictionary:
	return _hydration_results.get(ticket, {})


## Remove and return one finished result (the caller owns its node).
func take_hydration_result(ticket: int) -> Dictionary:
	var result: Dictionary = _hydration_results.get(ticket, {})
	_hydration_results.erase(ticket)
	return result


## Drain every finished result in ticket order.
func take_completed_hydrations() -> Array[Dictionary]:
	var tickets: Array = _hydration_results.keys()
	tickets.sort()
	var out: Array[Dictionary] = []
	for ticket: int in tickets:
		out.append(_hydration_results[ticket])
	_hydration_results.clear()
	return out


func cancel_hydration(ticket: int) -> bool:
	for i: int in _hydration_queue.size():
		if _hydration_queue[i].ticket == ticket:
			_decrement_queued_glb_count(str(_hydration_queue[i].glb_path))
			_hydration_queue.remove_at(i)
			_hydration_stats.cancelled += 1
			return true
	return false


## Evict cached PackedScenes that no queued request needs, least recently
## used first, until at most `target_entries` remain (default: none).
## `min_idle_pumps` keeps scenes used by the last N pumps resident.
func evict_unused_cache(target_entries: int = 0, min_idle_pumps: int = 0) -> int:
	var protected := {}
	for request: Dictionary in _hydration_queue:
		if not str(request.glb_path).is_empty():
			protected[request.glb_path] = true
	var evicted := 0
	var order: Array[String] = []
	for k_v: Variant in _lru_scene_cache.keys():
		order.append(str(k_v))
	order.sort_custom(func(a: String, b: String) -> bool:
		return int(_lru_timestamps.get(a, 0)) < int(_lru_timestamps.get(b, 0))
	)
	var target: int = maxi(0, target_entries)
	for key: String in order:
		if _lru_scene_cache.size() <= target:
			break
		if protected.has(key):
			continue
		if min_idle_pumps > 0 and _hydration_pump_index - int(_lru_last_pump.get(key, -min_idle_pumps)) < min_idle_pumps:
			continue
		_evict_lru_key(key)
		_lru_last_pump.erase(key)
		evicted += 1
	_evictions += evicted
	_hydration_stats.unused_evictions += evicted
	return evicted


func get_hydration_telemetry() -> Dictionary:
	var stats := _hydration_stats.duplicate(true)
	stats["queued"] = _hydration_queue.size()
	stats["results_pending_pickup"] = _hydration_results.size()
	stats["cache_size"] = _lru_scene_cache.size()
	stats["lru_capacity"] = _lru_capacity
	stats["lru_vram_budget_bytes"] = _lru_vram_budget_bytes
	stats["lru_vram_low_water_bytes"] = get_lru_vram_low_water_bytes()
	stats["lru_vram_hysteresis_ratio"] = _lru_vram_hysteresis_ratio
	stats["lru_hysteresis_sweeps"] = _lru_hysteresis_sweeps
	stats["lru_estimated_vram_bytes"] = _lru_estimated_vram_bytes
	stats["lru_generation"] = _lru_generation
	stats["cache_hits"] = _cache_hits
	stats["cache_misses"] = _cache_misses
	stats["evictions"] = _evictions
	stats["byte_evictions"] = _lru_byte_evictions
	stats["sibling_texture_cache_size"] = _sibling_texture_cache.size()
	stats["trimesh_collider_cache_size"] = _trimesh_collider_cache.size()
	stats["static_material_cache_size"] = _static_material_cache.size()
	stats["config"] = _hydration_cfg.duplicate()
	return stats


## PEEPER P1.3: Opt-in figure-ground silhouette rim for actors/creatures (zero-cost no-op on architecture).
static func _apply_actor_figure_ground_rim(visual_node: Node3D, opts: Dictionary = {}) -> int:
	if visual_node == null or not is_instance_valid(visual_node):
		return 0
	var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
	var is_indoors: bool = bool(opts.get("is_indoors", false))
	var is_night: bool = bool(opts.get("is_night", false))
	var default_rim: float = float(peeper.get("actor_rim_strength_indoor_night", 0.38)) if (is_indoors or is_night) else float(peeper.get("actor_rim_strength_outdoor", 0.24))
	var rim_s: float = clampf(float(opts.get("actor_rim_strength", default_rim)), 0.0, 1.0)
	var rim_t: float = clampf(float(opts.get("actor_rim_tint", peeper.get("actor_rim_tint", 0.65))), 0.0, 1.0)
	var default_col: Color = Color(0.82, 0.90, 1.0, 1.0) if is_indoors else (
		Color(1.0, 0.84, 0.62, 1.0) if is_night else Color(0.86, 0.92, 1.0, 1.0)
	)
	var rim_col: Color = opts.get("actor_rim_color", default_col) as Color if (opts.get("actor_rim_color", null) is Color) else default_col
	var updated: int = 0
	var stack: Array[Node] = [visual_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			mi.set_instance_shader_parameter("actor_rim_strength", rim_s)
			mi.set_instance_shader_parameter("actor_rim_tint", rim_t)
			mi.set_instance_shader_parameter("actor_rim_color", rim_col)
			updated += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return updated


static func _get_actor_foot_contact_texture() -> Texture2D:
	if _actor_foot_contact_tex != null:
		return _actor_foot_contact_tex
	var grad := Gradient.new()
	grad.interpolation_mode = Gradient.GRADIENT_INTERPOLATE_CUBIC
	grad.offsets = PackedFloat32Array([0.0, 0.35, 1.0])
	grad.colors = PackedColorArray([
		Color(0.05, 0.04, 0.03, 1.0),
		Color(0.05, 0.04, 0.03, 0.55),
		Color(0.05, 0.04, 0.03, 0.0),
	])
	var gtex := GradientTexture2D.new()
	gtex.gradient = grad
	gtex.fill = GradientTexture2D.FILL_RADIAL
	gtex.fill_from = Vector2(0.5, 0.5)
	gtex.fill_to = Vector2(0.5, 0.0)
	gtex.width = 32
	gtex.height = 32
	_actor_foot_contact_tex = gtex
	return _actor_foot_contact_tex


static func _attach_actor_foot_contact_decal(asset_root: Node3D, bounds: AABB, opts: Dictionary = {}) -> Decal:
	if asset_root == null or not is_instance_valid(asset_root):
		return null
	var span: float = clampf(maxf(bounds.size.x, bounds.size.z) * 1.05, 0.55, 2.2)
	var decal := Decal.new()
	decal.name = "ActorFootContactDecal"
	decal.position = Vector3(0.0, 0.04, 0.0)
	decal.size = Vector3(span, 0.45, span)
	decal.texture_albedo = _get_actor_foot_contact_texture()
	decal.modulate = Color(1.0, 1.0, 1.0, clampf(float(opts.get("foot_contact_opacity", 0.46)), 0.0, 1.0))
	decal.cull_mask = 1 << 14
	decal.normal_fade = 0.45
	decal.upper_fade = 0.65
	decal.lower_fade = 0.65
	decal.distance_fade_enabled = true
	decal.distance_fade_begin = 28.0
	decal.distance_fade_length = 14.0
	asset_root.add_child(decal)
	return decal


## PEEPER P1.3: Attaches a non-shadowing, zero-volumetric-fog hero micro-fill OmniLight3D.
static func attach_hero_micro_fill(actor_root: Node3D, opts: Dictionary = {}) -> OmniLight3D:
	if actor_root == null or not is_instance_valid(actor_root):
		return null
	var existing: OmniLight3D = actor_root.get_node_or_null("HeroMicroFillLight") as OmniLight3D
	var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
	var dark_or_indoor: bool = bool(opts.get("is_indoors", false)) or bool(opts.get("is_night", false))
	var fill_energy: float = float(opts.get(
		"hero_micro_fill_energy",
		float(peeper.get("hero_micro_fill_energy_night_indoor", 0.42)) if dark_or_indoor else 0.0
	))
	var fill_range: float = float(opts.get("hero_micro_fill_range_m", peeper.get("hero_micro_fill_range_m", 2.6)))
	var light: OmniLight3D = existing if existing != null else OmniLight3D.new()
	light.name = "HeroMicroFillLight"
	light.position = Vector3(0.0, 1.35, 0.35)
	light.light_color = Color(0.96, 0.94, 0.90, 1.0)
	light.light_energy = maxf(fill_energy, 0.0)
	light.omni_range = clampf(fill_range, 0.5, 6.0)
	light.omni_attenuation = 2.0
	light.shadow_enabled = false
	light.light_volumetric_fog_energy = 0.0
	light.light_bake_mode = Light3D.BAKE_DISABLED
	light.visible = light.light_energy > 0.005
	if existing == null:
		actor_root.add_child(light)
	return light

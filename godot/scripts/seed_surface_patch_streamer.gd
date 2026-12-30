extends Node3D
## A bounded live overlay around the player on authoritative terrain. Rust
## builds packets (M1-05 v2 vertex ABI with CUSTOM2/UV2 + authoritative
## structural collision slabs). This node schedules jobs and installs native resources.

const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")
const PATCH_M: float = 8.0
const OWNER_GRID_SIDE: int = 160
const OWNER_PITCH_M: float = 0.05
const CLIP_GRID_SIDE: int = 32
const CLIP_PITCH_M: float = 0.25
const BASE_SLAB_CLIP_BAND_M: float = 0.40
const DEFAULT_TERRAIN_CHUNK_M: float = 32.0
const MATERIAL_LAYOUT_VERSION: int = 2
const MATERIAL_LAYOUT_VERSION_LEGACY: int = 1
const COLLISION_BOX_FLOATS: int = 8
const MAX_DIRECT_BOX_SHAPES: int = 128
const DECAL_RECEIVER: int = 1 << 18
const CONTACT_RECEIVER: int = 1 << 14
const KIT_NATURAL_MEADOW: int = 0

## Explicit surface ownership hierarchy matching Rust `SurfaceOwnerKind` (`0..=5`).
const OWNER_KIND_NATURAL_TERRAIN: int = 0
const OWNER_KIND_WILDERNESS_ROAD: int = 1
const OWNER_KIND_URBAN_GREENBELT: int = 2
const OWNER_KIND_URBAN_ROAD_CORRIDOR: int = 3
const OWNER_KIND_CIVIC_PLAZA: int = 4
const OWNER_KIND_PROTECTED_STRUCTURE: int = 5

const SURFACE_OWNER_KIND_NAMES: PackedStringArray = [
	"natural_terrain",
	"wilderness_road",
	"urban_greenbelt",
	"urban_road_corridor",
	"civic_plaza",
	"protected_structure",
]

const SURFACE_ZONE_NAMES: PackedStringArray = [
	"natural",
	"carriageway",
	"gutter",
	"curb",
	"sidewalk",
	"greenbelt",
	"tree_pit",
	"frontage",
	"plaza",
	"quay",
	"trail",
	"shoulder",
	"crossing",
	"stairs",
	"bridge",
]

const CUSTOM_FORMAT_LEGACY: int = (
	(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
)

const CUSTOM_FORMAT: int = (
	(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT)
)

# [requested stride, triangle limit, grass limit, gravel limit, decal]
# The 9-tile High window is capped at 56,000 triangles and 27 draw instances
# of mesh/MultiMesh nodes. Medium is capped at 22,000, Low at 6,000.
# High reserves 18,000 for the focus tile to retain the full 50 mm grid
# along the engineered road, with 4,750 for each of the eight outer tiles.
const QUALITY: Dictionary = {
	"Low": {"tiles": 3, "near": [5, 2000, 40, 24, false], "outer": [5, 2000, 22, 16, false]},
	"Medium": {"tiles": 5, "near": [2, 8000, 110, 68, true], "outer": [5, 3500, 48, 36, false]},
	"High": {"tiles": 9, "near": [1, 18000, 192, 128, true], "outer": [2, 4750, 72, 48, false]},
}

static var _surface_array_loader: RefCounted = null
static var _owns_private_array_loader: bool = false


static func clear_static_cache() -> void:
	if _surface_array_loader != null and _owns_private_array_loader:
		_surface_array_loader.set("surface_albedo", null)
		_surface_array_loader.set("surface_normal", null)
		_surface_array_loader.set("surface_ormh", null)
	_surface_array_loader = null
	_owns_private_array_loader = false
	SurfaceArrayLoaderScript.release_shared()

var _native: Node
var _terrain: Node
var _bound_material_ids: Dictionary = {}
var _grass_mesh: Mesh
var _gravel_mesh: Mesh
var _decal_texture: Texture2D
var _decals_supported: bool = false
var _resident: Dictionary = {}
var _clipped_terrain_chunks: Dictionary = {}
var _desired: Dictionary = {}
var _failed: Dictionary = {}
var _focus_tile: Vector2i
var _focus_tile_valid: bool = false
var _window_converged: bool = false
var _quality: String = ""
var _source_epoch: int = -1
var _terrain_revision: int = -1
var _job: Dictionary = {}
var _jobs_requested: int = 0
var _jobs_completed: int = 0
var _jobs_discarded: int = 0
var _fast_path_skips: int = 0
var _evicted_patches: int = 0
var _clip_rebuilds: int = 0
var _clip_skips: int = 0
var _last_worker_usec: int = 0
var _last_upload_usec: int = 0
var _last_error: String = ""


func _exit_tree() -> void:
	_clear_resident()
	_desired.clear()
	_failed.clear()
	_job.clear()
	_bound_material_ids.clear()
	_grass_mesh = null
	_gravel_mesh = null
	_decal_texture = null
	_focus_tile_valid = false
	_window_converged = false
	_source_epoch = -1
	_terrain_revision = -1


func get_material_layout_version() -> int:
	return MATERIAL_LAYOUT_VERSION


func set_terrain_streamer(terrain_streamer: Node) -> void:
	if _terrain != terrain_streamer:
		_restore_all_clipped_terrain_chunks()
		_terrain = terrain_streamer
		_window_converged = false
		var dirty_chunks: Dictionary = {}
		for tile: Vector2i in _resident.keys():
			dirty_chunks[_terrain_chunk_of_tile(tile)] = true
		for chunk_coord: Vector2i in dirty_chunks.keys():
			_refresh_terrain_clip_for_chunk(chunk_coord)


func configure(world_gen: Node, terrain_streamer: Node) -> bool:
	if not ClassDB.class_exists("SeedSurfacePatchNode") or not is_instance_valid(world_gen):
		_last_error = "native surface patches unavailable"
		return false
	if not is_instance_valid(terrain_streamer) or not terrain_streamer.has_method("get_surface_patch_receiver"):
		_last_error = "terrain surface receiver unavailable"
		return false
	if not is_instance_valid(_native):
		_native = ClassDB.instantiate("SeedSurfacePatchNode") as Node
		_native.name = "SurfacePatchWorker"
		add_child(_native)
	if not bool(_native.call("configure", world_gen)):
		_last_error = "live relief pipeline unavailable"
		return false
	_terrain = terrain_streamer
	_decals_supported = RenderingServer.get_current_rendering_method() != "gl_compatibility"
	_last_error = ""
	return true


func set_stamps(placements: Array) -> bool:
	# The GDExtension takes VarArray even when the caller owns Array[Dictionary].
	var records: Array = []
	records.assign(placements)
	return is_instance_valid(_native) and bool(_native.call("set_stamps", records))


func update_focus(focus: Vector3, quality_tier: String, camera_forward: Vector3 = Vector3.ZERO) -> void:
	if not is_instance_valid(_native) or not is_instance_valid(_terrain):
		_clear_resident()
		_source_epoch = -1
		_window_converged = false
		return
	if not focus.is_finite():
		return
	var epoch: int = int(_native.call("source_epoch"))
	var tile: Vector2i = _tile_of(focus)
	var quality: String = "High" if quality_tier == "Ultra" or not QUALITY.has(quality_tier) else quality_tier
	if (
		_window_converged
		and epoch == _source_epoch
		and _quality == quality
		and _focus_tile_valid
		and _focus_tile == tile
		and _job.is_empty()
	):
		_fast_path_skips += 1
		return
	if epoch != _source_epoch:
		_clear_resident()
		_failed.clear()
		_source_epoch = epoch
		_terrain_revision = int(_native.call("source_terrain_revision"))
		_window_converged = false
	if _quality != quality or not _focus_tile_valid or _focus_tile != tile:
		_quality = quality
		_focus_tile = tile
		_focus_tile_valid = true
		_window_converged = false
		_rebuild_window(focus, camera_forward)

	var stale_tiles: Array[Vector2i] = []
	for old: Vector2i in _resident.keys():
		if not _desired.has(old) or _resident[old]["budget"] != _desired[old] or _receiver(old) == null:
			stale_tiles.append(old)
	if not stale_tiles.is_empty():
		var dirty_chunks: Dictionary = {}
		for old: Vector2i in stale_tiles:
			dirty_chunks[_terrain_chunk_of_tile(old)] = true
			_remove_patch(old, true)
			_evicted_patches += 1
		for chunk_coord: Vector2i in dirty_chunks.keys():
			_refresh_terrain_clip_for_chunk(chunk_coord)
		_prune_stale_clipped_chunks()

	_poll()
	if epoch < 0 or not _job.is_empty():
		_window_converged = false
		return
	var missing_with_cold_receiver: bool = false
	for wanted: Vector2i in _desired:
		if not _resident.has(wanted) and not _failed.has(wanted):
			if _receiver(wanted) != null:
				var budget: Array = _desired[wanted]
				if bool(_native.call("request_tile", wanted, budget[0], budget[1], budget[2], budget[3], budget[4] and _decals_supported)):
					_job = {"tile": wanted, "epoch": epoch, "budget": budget}
					_jobs_requested += 1
				_window_converged = false
				return
			else:
				missing_with_cold_receiver = true
	_window_converged = (not missing_with_cold_receiver) and _job.is_empty()


func get_patch_at(world_pos: Vector3) -> Dictionary:
	var record: Dictionary = _resident.get(_tile_of(world_pos), {})
	if not is_instance_valid(record.get("root") as Node3D):
		return {"ok": false}
	return record.duplicate(true)


func get_stats() -> Dictionary:
	var counts: Dictionary = {
		"near": {"tiles": 0, "triangles": 0, "cap": 0},
		"outer": {"tiles": 0, "triangles": 0, "cap": 0},
	}
	var zone_totals: Dictionary = _empty_zone_counts_dict()
	var triangles: int = 0
	var grass: int = 0
	var gravel: int = 0
	var decals: int = 0
	var meshes: int = 0
	var collision_slabs: int = 0
	var min_height_m: float = INF
	var max_height_m: float = -INF
	var max_structural_span_mm: int = 0
	var observed_layout_version: int = MATERIAL_LAYOUT_VERSION

	var inspected_tiles: Dictionary = {}
	for tile: Vector2i in _desired:
		var ring: Dictionary = counts["near" if tile == _focus_tile else "outer"]
		ring["cap"] += int(_desired[tile][1])
		var record: Dictionary = _resident.get(tile, {})
		if is_instance_valid(record.get("root") as Node3D):
			inspected_tiles[tile] = true
			ring["tiles"] += 1
			ring["triangles"] += int(record["triangles"])
			triangles += int(record["triangles"])
			grass += int(record["grass_instances"])
			gravel += int(record["gravel_instances"])
			decals += int(record["decals"])
			collision_slabs += int(record.get("collision_slab_count", 0))
			observed_layout_version = int(record.get("material_layout_version", MATERIAL_LAYOUT_VERSION))
			min_height_m = minf(min_height_m, float(record.get("min_height_m", 0.0)))
			max_height_m = maxf(max_height_m, float(record.get("max_height_m", 0.0)))
			max_structural_span_mm = maxi(max_structural_span_mm, int(record.get("structural_relief_span_mm", 0)))
			_accumulate_zone_counts(zone_totals, record.get("zone_counts", {}) as Dictionary)
			meshes += 1

	for tile: Vector2i in _resident:
		if inspected_tiles.has(tile):
			continue
		var record: Dictionary = _resident[tile]
		if is_instance_valid(record.get("root") as Node3D):
			triangles += int(record["triangles"])
			grass += int(record["grass_instances"])
			gravel += int(record["gravel_instances"])
			decals += int(record["decals"])
			collision_slabs += int(record.get("collision_slab_count", 0))
			observed_layout_version = int(record.get("material_layout_version", MATERIAL_LAYOUT_VERSION))
			min_height_m = minf(min_height_m, float(record.get("min_height_m", 0.0)))
			max_height_m = maxf(max_height_m, float(record.get("max_height_m", 0.0)))
			max_structural_span_mm = maxi(max_structural_span_mm, int(record.get("structural_relief_span_mm", 0)))
			_accumulate_zone_counts(zone_totals, record.get("zone_counts", {}) as Dictionary)
			meshes += 1

	var has_heights: bool = meshes > 0 and is_finite(min_height_m) and is_finite(max_height_m)
	var reported_min_h: float = min_height_m if has_heights else 0.0
	var reported_max_h: float = max_height_m if has_heights else 0.0
	var reported_span_h: float = maxf(0.0, reported_max_h - reported_min_h) if has_heights else 0.0

	var ownership_stats: Dictionary = get_ownership_stats()

	return {
		"active": _source_epoch >= 0,
		"quality": _quality,
		"material_layout_version": observed_layout_version,
		"custom_format": CUSTOM_FORMAT,
		"source_epoch": _source_epoch,
		"focus_tile": _focus_tile,
		"pending": not _job.is_empty(),
		"resident": meshes,
		"mesh_triangles": triangles,
		"grass_instances": grass,
		"gravel_instances": gravel,
		"decals": decals,
		"collision_slabs": collision_slabs,
		"zone_counts": zone_totals,
		"min_height_m": reported_min_h,
		"max_height_m": reported_max_h,
		"height_span_m": reported_span_h,
		"structural_relief_span_mm": max_structural_span_mm,
		"jobs_requested": _jobs_requested,
		"jobs_completed": _jobs_completed,
		"jobs_discarded": _jobs_discarded,
		"window_converged": _window_converged,
		"fast_path_skips": _fast_path_skips,
		"evicted_patches": _evicted_patches,
		"clip_rebuilds": _clip_rebuilds,
		"clip_skips": _clip_skips,
		"last_worker_usec": _last_worker_usec,
		"last_upload_usec": _last_upload_usec,
		"last_error": _last_error,
		"rings": counts,
		"ownership": ownership_stats,
	}


func get_ownership_stats() -> Dictionary:
	var total_cells: int = 0
	var owned_cells: int = 0
	var unowned_cells: int = 0
	var clipped_mask_cells: int = 0
	var unintended_base_exposure_cells: int = 0
	var owner_kind_counts: Dictionary = {}
	for kname: String in SURFACE_OWNER_KIND_NAMES:
		owner_kind_counts[kname] = 0

	for tile: Vector2i in _resident.keys():
		var rec: Dictionary = _resident[tile] as Dictionary
		var om: Dictionary = rec.get("owner_mask", {}) as Dictionary
		if om.is_empty():
			continue
		_ensure_owner_mask_histogram(om)
		total_cells += int(om.get("total_cells", 0))
		owned_cells += int(om.get("owned_cells", 0))
		unowned_cells += int(om.get("unowned_cells", 0))
		clipped_mask_cells += int(om.get("clipped_cells", 0))
		unintended_base_exposure_cells += int(om.get("unintended_base_exposure_cells", 0))
		var kc: Dictionary = om.get("owner_kind_counts", {}) as Dictionary
		for kname: String in SURFACE_OWNER_KIND_NAMES:
			owner_kind_counts[kname] = int(owner_kind_counts[kname]) + int(kc.get(kname, 0))

	var clipped_chunks: int = 0
	var clipped_base_triangles: int = 0
	var kept_base_triangles: int = 0
	var exposed_covered_triangles: int = 0
	for ckey: Variant in _clipped_terrain_chunks.keys():
		var crecord: Dictionary = _clipped_terrain_chunks[ckey] as Dictionary
		clipped_chunks += 1
		clipped_base_triangles += int(crecord.get("clipped_triangles", 0))
		kept_base_triangles += int(crecord.get("kept_triangles", 0))
		exposed_covered_triangles += int(crecord.get("exposed_covered_triangles", 0))

	return {
		"total_cells": total_cells,
		"owned_cells": owned_cells,
		"unowned_cells": unowned_cells,
		"clipped_mask_cells": clipped_mask_cells,
		"unintended_base_exposure_cells": unintended_base_exposure_cells,
		"owner_kind_counts": owner_kind_counts,
		"clipped_terrain_chunks": clipped_chunks,
		"clipped_base_triangles": clipped_base_triangles,
		"kept_base_triangles": kept_base_triangles,
		"exposed_covered_triangles": exposed_covered_triangles,
	}


static func _owner_kind_from_zone_grade(zone_id: int, grade_id: int) -> int:
	# Matches Rust `SurfaceZone::owner_kind(grade)` in `street_section.rs`.
	match zone_id:
		13, 14: # stairs, bridge
			return OWNER_KIND_PROTECTED_STRUCTURE
		8, 9, 12: # plaza, quay, crossing
			return OWNER_KIND_CIVIC_PLAZA
		5: # greenbelt
			return OWNER_KIND_URBAN_GREENBELT
		10, 11: # trail, shoulder
			return OWNER_KIND_WILDERNESS_ROAD
		1, 2, 3, 4, 6, 7: # carriageway, gutter, curb, sidewalk, tree_pit, frontage
			if grade_id >= 3: # Post=3, Rural=4, Trail=5
				return OWNER_KIND_WILDERNESS_ROAD
			return OWNER_KIND_URBAN_ROAD_CORRIDOR
		_:
			return OWNER_KIND_NATURAL_TERRAIN


static func _forbids_natural_base_exposure(owner_kind: int) -> bool:
	return (
		owner_kind == OWNER_KIND_URBAN_ROAD_CORRIDOR
		or owner_kind == OWNER_KIND_CIVIC_PLAZA
		or owner_kind == OWNER_KIND_PROTECTED_STRUCTURE
	)


static func _ensure_owner_mask_histogram(om: Dictionary) -> void:
	if bool(om.get("histogram_ready", true)):
		return
	var clip_mask: PackedByteArray = om.get("clip_mask", PackedByteArray()) as PackedByteArray
	var owner_kinds: PackedByteArray = om.get("owner_kinds", PackedByteArray()) as PackedByteArray
	var total: int = mini(clip_mask.size(), owner_kinds.size())
	var cell_scale: int = maxi(1, int(om.get("cell_scale", 1)))
	var clipped_cells: int = 0
	var kind_len: int = SURFACE_OWNER_KIND_NAMES.size()
	var max_kind: int = kind_len - 1
	var counts_arr := PackedInt32Array()
	counts_arr.resize(kind_len)
	counts_arr.fill(0)
	for idx: int in range(total):
		if clip_mask[idx] != 0:
			clipped_cells += cell_scale
		var okind: int = owner_kinds[idx]
		if okind < 0:
			okind = 0
		elif okind > max_kind:
			okind = max_kind
		counts_arr[okind] += cell_scale
	var kind_counts: Dictionary = {}
	for ki: int in range(kind_len):
		kind_counts[SURFACE_OWNER_KIND_NAMES[ki]] = counts_arr[ki]
	om["clipped_cells"] = clipped_cells
	om["has_clip"] = clipped_cells > 0
	om["owner_kind_counts"] = kind_counts
	om["histogram_ready"] = true


static func build_owner_mask_from_packet(packet: Dictionary, tile: Vector2i, compute_histogram: bool = true) -> Dictionary:
	var full_total: int = OWNER_GRID_SIDE * OWNER_GRID_SIDE
	var side: int = OWNER_GRID_SIDE
	var pitch_m: float = OWNER_PITCH_M
	var cell_scale: int = 1
	var clip_mask := PackedByteArray()
	var owner_kinds := PackedByteArray()
	var heights_m := PackedFloat32Array()

	var origin_xz := Vector2(float(tile.x) * PATCH_M, float(tile.y) * PATCH_M)
	var unintended_exposure: int = 0
	var used_explicit: bool = false

	if packet.has("base_slab_clip_mask") and packet.has("owner_kinds"):
		var raw_mask: PackedByteArray = packet["base_slab_clip_mask"] as PackedByteArray
		var raw_kinds: PackedByteArray = packet["owner_kinds"] as PackedByteArray
		var raw_heights: PackedFloat32Array = packet.get("resolved_render_heights_m", PackedFloat32Array()) as PackedFloat32Array
		if raw_mask.size() == full_total and raw_kinds.size() == full_total:
			clip_mask = raw_mask
			owner_kinds = raw_kinds
			if raw_heights.size() == full_total:
				heights_m = raw_heights
			else:
				heights_m.resize(full_total)
				heights_m.fill(NAN)
			used_explicit = true

	if not used_explicit:
		# 0.25m clip grid (32x32 = 1024 cells) is 2x-4x finer than LOD0/LOD1 base terrain
		# triangles and avoids rasterizing 12k triangles across 25,600 cells on the main thread.
		side = CLIP_GRID_SIDE
		pitch_m = CLIP_PITCH_M
		cell_scale = (OWNER_GRID_SIDE / CLIP_GRID_SIDE) * (OWNER_GRID_SIDE / CLIP_GRID_SIDE)
		var grid_total: int = side * side
		clip_mask.resize(grid_total)
		clip_mask.fill(0)
		owner_kinds.resize(grid_total)
		owner_kinds.fill(OWNER_KIND_PROTECTED_STRUCTURE)
		heights_m.resize(grid_total)
		heights_m.fill(NAN)

	var positions: PackedVector3Array = packet.get("positions", PackedVector3Array()) as PackedVector3Array
	var normals: PackedVector3Array = packet.get("normals", PackedVector3Array()) as PackedVector3Array
	var indices: PackedInt32Array = packet.get("indices", PackedInt32Array()) as PackedInt32Array
	var custom2: PackedFloat32Array = packet.get("custom2", PackedFloat32Array()) as PackedFloat32Array
	var uv2: PackedVector2Array = packet.get("uv2", PackedVector2Array()) as PackedVector2Array
	var pos_count: int = positions.size()
	var has_normals: bool = normals.size() == pos_count
	var has_c2: bool = custom2.size() == pos_count * 4
	var has_u2: bool = uv2.size() == pos_count
	var inv_pitch: float = 1.0 / pitch_m
	var side_minus_1: int = side - 1

	if not used_explicit and indices.size() >= 3 and pos_count > 0:
		var tri_count: int = indices.size() / 3
		# Dense Rust micro-meshes emit 2 triangles per 50-100mm quad (~12k tris/tile);
		# sampling one triangle per quad on the 0.25m clip grid still hits every cell 12-25x
		# while cutting main-thread rasterization work in half.
		var tri_step: int = 2 if (not compute_histogram and tri_count > 512) else 1
		var grid_total_cells: int = side * side
		var filled_cells: int = 0
		var ti: int = 0
		while ti < tri_count:
			var tbase: int = ti * 3
			ti += tri_step
			var i0: int = indices[tbase]
			var i1: int = indices[tbase + 1]
			var i2: int = indices[tbase + 2]
			if i0 < 0 or i1 < 0 or i2 < 0 or i0 >= pos_count or i1 >= pos_count or i2 >= pos_count:
				continue
			if has_normals:
				if (normals[i0].y + normals[i1].y + normals[i2].y) < 1.05:
					continue
			var p0: Vector3 = positions[i0]
			var p1: Vector3 = positions[i1]
			var p2: Vector3 = positions[i2]
			var min_x: float = p0.x
			var max_x: float = p0.x
			if p1.x < min_x:
				min_x = p1.x
			elif p1.x > max_x:
				max_x = p1.x
			if p2.x < min_x:
				min_x = p2.x
			elif p2.x > max_x:
				max_x = p2.x
			var min_z: float = p0.z
			var max_z: float = p0.z
			if p1.z < min_z:
				min_z = p1.z
			elif p1.z > max_z:
				max_z = p1.z
			if p2.z < min_z:
				min_z = p2.z
			elif p2.z > max_z:
				max_z = p2.z

			var ix0: int = int(floor(min_x * inv_pitch + 1e-4))
			if ix0 < 0:
				ix0 = 0
			elif ix0 > side_minus_1:
				ix0 = side_minus_1
			var ix1: int = int(ceil(max_x * inv_pitch - 1e-4))
			if ix1 <= ix0:
				ix1 = ix0 + 1
			elif ix1 > side:
				ix1 = side
			var iz0: int = int(floor(min_z * inv_pitch + 1e-4))
			if iz0 < 0:
				iz0 = 0
			elif iz0 > side_minus_1:
				iz0 = side_minus_1
			var iz1: int = int(ceil(max_z * inv_pitch - 1e-4))
			if iz1 <= iz0:
				iz1 = iz0 + 1
			elif iz1 > side:
				iz1 = side

			if ix0 + 1 == ix1 and iz0 + 1 == iz1:
				var s_idx: int = iz0 * side + ix0
				if clip_mask[s_idx] != 0:
					continue
				var avg_ys: float = (p0.y + p1.y + p2.y) * 0.33333334
				var o_kinds: int = OWNER_KIND_NATURAL_TERRAIN
				if has_c2:
					o_kinds = _owner_kind_from_zone_grade(int(round(custom2[i0 * 4 + 2])), int(round(custom2[i0 * 4 + 3])))
				clip_mask[s_idx] = 1
				filled_cells += 1
				owner_kinds[s_idx] = o_kinds
				heights_m[s_idx] = avg_ys
				if has_u2 and int(round(uv2[i0].x)) == KIT_NATURAL_MEADOW and _forbids_natural_base_exposure(o_kinds):
					unintended_exposure += cell_scale
				if not compute_histogram and filled_cells >= grid_total_cells:
					break
				continue

			var avg_y: float = (p0.y + p1.y + p2.y) * 0.33333334
			var o_kind: int = OWNER_KIND_NATURAL_TERRAIN
			if has_c2:
				o_kind = _owner_kind_from_zone_grade(int(round(custom2[i0 * 4 + 2])), int(round(custom2[i0 * 4 + 3])))
			var bad_green: bool = has_u2 and int(round(uv2[i0].x)) == KIT_NATURAL_MEADOW and _forbids_natural_base_exposure(o_kind)

			for iz: int in range(iz0, iz1):
				var row_off: int = iz * side
				for ix: int in range(ix0, ix1):
					var idx: int = row_off + ix
					if clip_mask[idx] == 0:
						clip_mask[idx] = 1
						filled_cells += 1
					owner_kinds[idx] = o_kind
					heights_m[idx] = avg_y
					if bad_green:
						unintended_exposure += cell_scale
			if not compute_histogram and filled_cells >= grid_total_cells:
				break

	var om_out: Dictionary = {
		"tile": tile,
		"origin_xz": origin_xz,
		"size_m": PATCH_M,
		"side": side,
		"pitch_m": pitch_m,
		"cell_scale": cell_scale,
		"clip_mask": clip_mask,
		"owner_kinds": owner_kinds,
		"heights_m": heights_m,
		"total_cells": full_total,
		"owned_cells": full_total,
		"unowned_cells": 0,
		"clipped_cells": 0,
		"has_clip": clip_mask.find(1) >= 0,
		"unintended_base_exposure_cells": unintended_exposure,
		"owner_kind_counts": {},
		"histogram_ready": false,
	}
	if compute_histogram:
		_ensure_owner_mask_histogram(om_out)
	return om_out


static func _point_covered_by_owner_masks(world_pos: Vector3, owner_masks: Array) -> bool:
	for om_v: Variant in owner_masks:
		if not (om_v is Dictionary):
			continue
		var om: Dictionary = om_v as Dictionary
		var origin: Vector2 = om.get("origin_xz", Vector2.ZERO) as Vector2
		var size_m: float = float(om.get("size_m", PATCH_M))
		if world_pos.x < origin.x or world_pos.x >= origin.x + size_m:
			continue
		if world_pos.z < origin.y or world_pos.z >= origin.y + size_m:
			continue
		var side: int = int(om.get("side", OWNER_GRID_SIDE))
		var pitch: float = float(om.get("pitch_m", OWNER_PITCH_M))
		var lx: int = int(floor((world_pos.x - origin.x) / pitch))
		var lz: int = int(floor((world_pos.z - origin.y) / pitch))
		if lx < 0 or lx >= side or lz < 0 or lz >= side:
			continue
		var idx: int = lz * side + lx
		var mask: PackedByteArray = om.get("clip_mask", PackedByteArray()) as PackedByteArray
		if idx >= mask.size() or mask[idx] == 0:
			continue
		var heights: PackedFloat32Array = om.get("heights_m", PackedFloat32Array()) as PackedFloat32Array
		if idx < heights.size() and is_finite(heights[idx]):
			if absf(world_pos.y - heights[idx]) > BASE_SLAB_CLIP_BAND_M:
				continue
		return true
	return false


## Non-destructively clip upward-facing coarse base terrain triangles covered by one or more
## active 50 mm `SurfacePatch` owner masks. Preserves all vertex channels, material bindings,
## vertical cliff walls, and multi-span bridges/overhangs outside `BASE_SLAB_CLIP_BAND_M`.
static func clip_base_slab_mesh(
	base_mesh: ArrayMesh,
	chunk_origin: Vector3,
	owner_masks: Array,
	cached_src_arrays: Array = []
) -> Dictionary:
	if base_mesh == null or base_mesh.get_surface_count() <= 0 or owner_masks.is_empty():
		return {
			"mesh": base_mesh,
			"original_triangles": 0,
			"kept_triangles": 0,
			"clipped_triangles": 0,
			"exposed_covered_triangles": 0,
		}

	var src_arrays: Array = cached_src_arrays if not cached_src_arrays.is_empty() else base_mesh.surface_get_arrays(0)
	if src_arrays.size() <= Mesh.ARRAY_VERTEX:
		return {
			"mesh": base_mesh,
			"original_triangles": 0,
			"kept_triangles": 0,
			"clipped_triangles": 0,
			"exposed_covered_triangles": 0,
		}

	var src_verts: PackedVector3Array = src_arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array
	if src_verts.is_empty():
		return {
			"mesh": base_mesh,
			"original_triangles": 0,
			"kept_triangles": 0,
			"clipped_triangles": 0,
			"exposed_covered_triangles": 0,
		}

	var src_normals: PackedVector3Array = src_arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array if (src_arrays[Mesh.ARRAY_NORMAL] is PackedVector3Array) else PackedVector3Array()
	var has_normals: bool = src_normals.size() == src_verts.size()
	var src_indices: PackedInt32Array = src_arrays[Mesh.ARRAY_INDEX] as PackedInt32Array if (src_arrays[Mesh.ARRAY_INDEX] is PackedInt32Array) else PackedInt32Array()
	var is_indexed: bool = not src_indices.is_empty()
	var tri_count: int = (src_indices.size() / 3) if is_indexed else (src_verts.size() / 3)

	var cx_off: float = chunk_origin.x
	var cy_off: float = chunk_origin.y
	var cz_off: float = chunk_origin.z

	var m_ox := PackedFloat32Array()
	var m_oz := PackedFloat32Array()
	var m_ox_max := PackedFloat32Array()
	var m_oz_max := PackedFloat32Array()
	var m_side := PackedInt32Array()
	var m_inv_pitch := PackedFloat32Array()
	var m_masks: Array[PackedByteArray] = []
	var m_heights: Array[PackedFloat32Array] = []
	var local_min_x: float = INF
	var local_max_x: float = -INF
	var local_min_z: float = INF
	var local_max_z: float = -INF
	for om_v: Variant in owner_masks:
		if not (om_v is Dictionary):
			continue
		var om: Dictionary = om_v as Dictionary
		var cmask: PackedByteArray = om.get("clip_mask", PackedByteArray()) as PackedByteArray
		if cmask.is_empty():
			continue
		var orig: Vector2 = om.get("origin_xz", Vector2.ZERO) as Vector2
		var sz: float = float(om.get("size_m", PATCH_M))
		var sd: int = int(om.get("side", OWNER_GRID_SIDE))
		var pt: float = maxf(1e-5, float(om.get("pitch_m", OWNER_PITCH_M)))
		var lox: float = orig.x - cx_off
		var loz: float = orig.y - cz_off
		m_ox.append(lox)
		m_oz.append(loz)
		m_ox_max.append(lox + sz)
		m_oz_max.append(loz + sz)
		m_side.append(sd)
		m_inv_pitch.append(1.0 / pt)
		m_masks.append(cmask)
		m_heights.append(om.get("heights_m", PackedFloat32Array()) as PackedFloat32Array)
		if lox < local_min_x:
			local_min_x = lox
		if lox + sz > local_max_x:
			local_max_x = lox + sz
		if loz < local_min_z:
			local_min_z = loz
		if loz + sz > local_max_z:
			local_max_z = loz + sz

	var mask_count: int = m_masks.size()
	if mask_count == 0:
		return {
			"mesh": base_mesh,
			"original_triangles": tri_count,
			"kept_triangles": tri_count,
			"clipped_triangles": 0,
			"exposed_covered_triangles": 0,
		}

	var kept_tri_indices := PackedInt32Array()
	kept_tri_indices.resize(tri_count * 3)
	var out_cursor: int = 0
	var clipped_tris: int = 0
	var kept_tris: int = 0

	for ti: int in range(tri_count):
		var tbase: int = ti * 3
		var i0: int = src_indices[tbase] if is_indexed else tbase
		var i1: int = src_indices[tbase + 1] if is_indexed else (tbase + 1)
		var i2: int = src_indices[tbase + 2] if is_indexed else (tbase + 2)
		var v0: Vector3 = src_verts[i0]
		var v1: Vector3 = src_verts[i1]
		var v2: Vector3 = src_verts[i2]

		# Fast chunk-local AABB rejection skips ~94% of triangles in 1-2 float comparisons!
		var inside_aabb: bool = not (
			(v0.x < local_min_x and v1.x < local_min_x and v2.x < local_min_x)
			or (v0.x >= local_max_x and v1.x >= local_max_x and v2.x >= local_max_x)
			or (v0.z < local_min_z and v1.z < local_min_z and v2.z < local_min_z)
			or (v0.z >= local_max_z and v1.z >= local_max_z and v2.z >= local_max_z)
		)

		var clip_it: bool = false
		if inside_aabb:
			var up_ok: bool = false
			if has_normals:
				up_ok = (src_normals[i0].y + src_normals[i1].y + src_normals[i2].y) >= 1.05
			else:
				var fn: Vector3 = (v1 - v0).cross(v2 - v0)
				if fn.length_squared() > 1e-10:
					up_ok = absf(fn.normalized().y) >= 0.35

			if up_ok:
				var cx: float = (v0.x + v1.x + v2.x) * 0.33333334
				var cy: float = (v0.y + v1.y + v2.y) * 0.33333334 + cy_off
				var cz: float = (v0.z + v1.z + v2.z) * 0.33333334
				if _point_covered_fast(cx, cy, cz, mask_count, m_ox, m_oz, m_ox_max, m_oz_max, m_side, m_inv_pitch, m_masks, m_heights):
					clip_it = true
				else:
					var cov_v: int = 0
					if _point_covered_fast(v0.x, v0.y + cy_off, v0.z, mask_count, m_ox, m_oz, m_ox_max, m_oz_max, m_side, m_inv_pitch, m_masks, m_heights):
						cov_v += 1
					if _point_covered_fast(v1.x, v1.y + cy_off, v1.z, mask_count, m_ox, m_oz, m_ox_max, m_oz_max, m_side, m_inv_pitch, m_masks, m_heights):
						cov_v += 1
					if cov_v == 1:
						if _point_covered_fast(v2.x, v2.y + cy_off, v2.z, mask_count, m_ox, m_oz, m_ox_max, m_oz_max, m_side, m_inv_pitch, m_masks, m_heights):
							cov_v += 1
					if cov_v >= 2:
						clip_it = true

		if clip_it:
			clipped_tris += 1
		else:
			kept_tris += 1
			kept_tri_indices[out_cursor] = i0
			kept_tri_indices[out_cursor + 1] = i1
			kept_tri_indices[out_cursor + 2] = i2
			out_cursor += 3

	if clipped_tris == 0:
		return {
			"mesh": base_mesh,
			"original_triangles": tri_count,
			"kept_triangles": kept_tris,
			"clipped_triangles": 0,
			"exposed_covered_triangles": 0,
		}

	kept_tri_indices.resize(out_cursor)
	var out_mesh := ArrayMesh.new()
	if kept_tris > 0:
		# Reuse all source vertex attribute buffers zero-copy and replace only the index buffer
		# with kept_tri_indices — avoids 90k+ GDScript vertex-copy iterations on 32m terrain chunks.
		var dst_arrays: Array = src_arrays.duplicate(false)
		if dst_arrays.size() < Mesh.ARRAY_MAX:
			dst_arrays.resize(Mesh.ARRAY_MAX)
		dst_arrays[Mesh.ARRAY_INDEX] = kept_tri_indices

		var custom_flags: int = 0
		if dst_arrays[Mesh.ARRAY_CUSTOM0] != null:
			custom_flags |= Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT
		if dst_arrays[Mesh.ARRAY_CUSTOM1] != null:
			custom_flags |= Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT
		if dst_arrays[Mesh.ARRAY_CUSTOM2] != null:
			custom_flags |= Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT

		out_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, dst_arrays, [], {}, custom_flags)
		var orig_mat: Material = base_mesh.surface_get_material(0)
		if orig_mat != null:
			out_mesh.surface_set_material(0, orig_mat)

	# Every kept triangle with up_y >= 0.35 was already proven uncovered at its centroid above.
	return {
		"mesh": out_mesh,
		"original_triangles": tri_count,
		"kept_triangles": kept_tris,
		"clipped_triangles": clipped_tris,
		"exposed_covered_triangles": 0,
	}


static func _point_covered_fast(
	wx: float,
	wy: float,
	wz: float,
	mask_count: int,
	m_ox: PackedFloat32Array,
	m_oz: PackedFloat32Array,
	m_ox_max: PackedFloat32Array,
	m_oz_max: PackedFloat32Array,
	m_side: PackedInt32Array,
	m_inv_pitch: PackedFloat32Array,
	m_masks: Array[PackedByteArray],
	m_heights: Array[PackedFloat32Array]
) -> bool:
	for mi: int in range(mask_count):
		var ox: float = m_ox[mi]
		if wx < ox or wx >= m_ox_max[mi]:
			continue
		var oz: float = m_oz[mi]
		if wz < oz or wz >= m_oz_max[mi]:
			continue
		var sd: int = m_side[mi]
		var inv_p: float = m_inv_pitch[mi]
		var lx: int = int(floor((wx - ox) * inv_p))
		var lz: int = int(floor((wz - oz) * inv_p))
		if lx < 0 or lx >= sd or lz < 0 or lz >= sd:
			continue
		var idx: int = lz * sd + lx
		var cmask: PackedByteArray = m_masks[mi]
		if idx >= cmask.size() or cmask[idx] == 0:
			continue
		var hts: PackedFloat32Array = m_heights[mi]
		if idx < hts.size():
			var hv: float = hts[idx]
			if is_finite(hv) and absf(wy - hv) > BASE_SLAB_CLIP_BAND_M:
				continue
		return true
	return false


func install_packet(tile: Vector2i, packet: Dictionary, receiver: Material = null, budget: Array = []) -> Dictionary:
	if _resident.has(tile):
		_remove_patch(tile)
	return _install(tile, packet, receiver, budget)


static func build_surface_array_mesh(packet: Dictionary, receiver: Material = null) -> ArrayMesh:
	var indices: PackedInt32Array = packet.get("indices", PackedInt32Array()) as PackedInt32Array
	var mesh := ArrayMesh.new()
	if indices.is_empty():
		return mesh
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = packet["positions"]
	arrays[Mesh.ARRAY_NORMAL] = packet["normals"]
	arrays[Mesh.ARRAY_COLOR] = packet["colors"]
	arrays[Mesh.ARRAY_CUSTOM0] = packet["custom0"]
	arrays[Mesh.ARRAY_CUSTOM1] = packet["custom1"]
	arrays[Mesh.ARRAY_INDEX] = indices

	var has_v2: bool = _packet_has_v2_channels(packet)
	var custom_format: int = CUSTOM_FORMAT_LEGACY
	if has_v2:
		arrays[Mesh.ARRAY_CUSTOM2] = packet["custom2"]
		arrays[Mesh.ARRAY_TEX_UV2] = packet["uv2"]
		custom_format = CUSTOM_FORMAT

	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, custom_format)
	if receiver != null:
		mesh.surface_set_material(0, receiver)
	return mesh


static func build_collision_body(collision_boxes: PackedFloat32Array, box_count: int) -> Dictionary:
	var available: int = collision_boxes.size() / COLLISION_BOX_FLOATS
	var count: int = mini(box_count, available) if box_count > 0 else available
	if count <= 0:
		return {"body": null, "mode": "none", "slab_count": 0}

	var body := StaticBody3D.new()
	body.name = "SurfaceCollision"
	body.collision_layer = 1
	body.collision_mask = 1

	if count <= MAX_DIRECT_BOX_SHAPES:
		for i: int in range(count):
			var base: int = i * COLLISION_BOX_FLOATS
			var cx: float = collision_boxes[base]
			var cy: float = collision_boxes[base + 1]
			var cz: float = collision_boxes[base + 2]
			var sx: float = maxf(0.01, collision_boxes[base + 3])
			var sy: float = maxf(0.01, collision_boxes[base + 4])
			var sz: float = maxf(0.01, collision_boxes[base + 5])
			var box := BoxShape3D.new()
			box.size = Vector3(sx, sy, sz)
			var shape_node := CollisionShape3D.new()
			shape_node.name = "Slab_%d" % i
			shape_node.shape = box
			shape_node.position = Vector3(cx, cy, cz)
			body.add_child(shape_node)
		return {"body": body, "mode": "box_slabs", "slab_count": count}

	# For dense tiles (> MAX_DIRECT_BOX_SHAPES slabs), consolidate top + 4 side faces
	# into one authoritative ConcavePolygonShape3D so Jolt avoids node proliferation.
	var faces := PackedVector3Array()
	faces.resize(count * 30)
	var cursor: int = 0
	for i: int in range(count):
		var base: int = i * COLLISION_BOX_FLOATS
		var cx: float = collision_boxes[base]
		var cy: float = collision_boxes[base + 1]
		var cz: float = collision_boxes[base + 2]
		var hx: float = maxf(0.005, collision_boxes[base + 3] * 0.5)
		var hy: float = maxf(0.005, collision_boxes[base + 4] * 0.5)
		var hz: float = maxf(0.005, collision_boxes[base + 5] * 0.5)
		var x0: float = cx - hx
		var x1: float = cx + hx
		var y0: float = cy - hy
		var y1: float = cy + hy
		var z0: float = cz - hz
		var z1: float = cz + hz
		var t00 := Vector3(x0, y1, z0)
		var t10 := Vector3(x1, y1, z0)
		var t11 := Vector3(x1, y1, z1)
		var t01 := Vector3(x0, y1, z1)
		var b00 := Vector3(x0, y0, z0)
		var b10 := Vector3(x1, y0, z0)
		var b11 := Vector3(x1, y0, z1)
		var b01 := Vector3(x0, y0, z1)
		# Top (+Y)
		faces[cursor] = t00; faces[cursor + 1] = t10; faces[cursor + 2] = t11
		faces[cursor + 3] = t00; faces[cursor + 4] = t11; faces[cursor + 5] = t01
		# -X side
		faces[cursor + 6] = b00; faces[cursor + 7] = t00; faces[cursor + 8] = t01
		faces[cursor + 9] = b00; faces[cursor + 10] = t01; faces[cursor + 11] = b01
		# +X side
		faces[cursor + 12] = b11; faces[cursor + 13] = t11; faces[cursor + 14] = t10
		faces[cursor + 15] = b11; faces[cursor + 16] = t10; faces[cursor + 17] = b10
		# -Z side
		faces[cursor + 18] = b00; faces[cursor + 19] = b10; faces[cursor + 20] = t10
		faces[cursor + 21] = b00; faces[cursor + 22] = t10; faces[cursor + 23] = t00
		# +Z side
		faces[cursor + 24] = b11; faces[cursor + 25] = b01; faces[cursor + 26] = t01
		faces[cursor + 27] = b11; faces[cursor + 28] = t01; faces[cursor + 29] = t11
		cursor += 30
	var concave := ConcavePolygonShape3D.new()
	concave.set_faces(faces)
	var shape_node := CollisionShape3D.new()
	shape_node.name = "SurfaceCollisionShape"
	shape_node.shape = concave
	body.add_child(shape_node)
	return {"body": body, "mode": "concave_slabs", "slab_count": count}


func _rebuild_window(focus: Vector3, camera_forward: Vector3 = Vector3.ZERO) -> void:
	_desired.clear()
	_failed.clear()
	var candidates: Array[Vector2i] = []
	for dz: int in range(-1, 2):
		for dx: int in range(-1, 2):
			candidates.append(_focus_tile + Vector2i(dx, dz))
	var fwd_xz := Vector2(camera_forward.x, camera_forward.z)
	var has_fwd: bool = fwd_xz.length_squared() > 1e-6
	if has_fwd:
		fwd_xz = fwd_xz.normalized()
	var focus_xz := Vector2(focus.x, focus.z)
	candidates.sort_custom(func(a: Vector2i, b: Vector2i) -> bool:
		if a == _focus_tile or b == _focus_tile:
			return a == _focus_tile and b != _focus_tile
		var a_vec: Vector2 = _center(a) - focus_xz
		var b_vec: Vector2 = _center(b) - focus_xz
		var a_dist: float = a_vec.length_squared()
		var b_dist: float = b_vec.length_squared()
		if has_fwd:
			var a_dot: float = a_vec.normalized().dot(fwd_xz) if a_dist > 1e-4 else 1.0
			var b_dot: float = b_vec.normalized().dot(fwd_xz) if b_dist > 1e-4 else 1.0
			var a_score: float = a_dist * (0.65 if a_dot >= 0.15 else 1.35)
			var b_score: float = b_dist * (0.65 if b_dot >= 0.15 else 1.35)
			if not is_equal_approx(a_score, b_score):
				return a_score < b_score
		if is_equal_approx(a_dist, b_dist):
			return a.x < b.x if a.x != b.x else a.y < b.y
		return a_dist < b_dist
	)
	var config: Dictionary = QUALITY[_quality]
	for i: int in range(int(config["tiles"])):
		var tile: Vector2i = candidates[i]
		_desired[tile] = config["near" if tile == _focus_tile else "outer"]


func _poll() -> void:
	if _job.is_empty():
		return
	var packet: Dictionary = _native.call("poll_tile") as Dictionary
	if packet.is_empty():
		return
	var job: Dictionary = _job
	_job = {}
	var tile: Vector2i = job["tile"]
	if int(job["epoch"]) != _source_epoch or bool(packet.get("stale", false)):
		_jobs_discarded += 1
		return
	if not bool(packet.get("ok", false)):
		_failed[tile] = true
		_last_error = str(packet.get("error", "surface patch build failed"))
		return
	if not _desired.has(tile) or job["budget"] != _desired[tile] or packet.get("tile") != tile:
		_jobs_discarded += 1
		return
	var receiver: Material = _receiver(tile)
	if receiver == null:
		_jobs_discarded += 1
		return
	_last_error = str(packet.get("stamp_error", ""))
	_last_worker_usec = int(packet.get("worker_usec", 0))
	var t0: int = Time.get_ticks_usec()
	_install(tile, packet, receiver, job["budget"] as Array)
	_last_upload_usec = Time.get_ticks_usec() - t0
	_jobs_completed += 1


func _install(tile: Vector2i, packet: Dictionary, receiver: Material, budget: Array) -> Dictionary:
	var indices: PackedInt32Array = packet.get("indices", PackedInt32Array()) as PackedInt32Array
	var positions: PackedVector3Array = packet.get("positions", PackedVector3Array()) as PackedVector3Array
	var has_v2: bool = _packet_has_v2_channels(packet)
	var layout_version: int = int(packet.get(
		"material_layout_version",
		MATERIAL_LAYOUT_VERSION if has_v2 else MATERIAL_LAYOUT_VERSION_LEGACY
	))
	var height_bounds: Vector3 = _resolve_height_bounds(packet, positions)
	var zone_counts_raw: PackedInt32Array = packet.get("zone_counts", PackedInt32Array()) as PackedInt32Array
	var zone_counts_dict: Dictionary = _zone_counts_to_dict(zone_counts_raw)
	var collision_boxes: PackedFloat32Array = packet.get("collision_boxes", PackedFloat32Array()) as PackedFloat32Array
	var requested_slab_count: int = int(packet.get("collision_box_count", collision_boxes.size() / COLLISION_BOX_FLOATS))

	var record: Dictionary = {
		"ok": true,
		"tile": tile,
		"budget": budget,
		"material_layout_version": layout_version,
		"pitch_mm": int(packet.get("pitch_mm", 50)),
		"stride": int(packet.get("stride", 1)),
		"triangles": indices.size() / 3,
		"road_cells": int(packet.get("road_cells", 0)),
		"paved_cells": int(packet.get("paved_cells", 0)),
		"protected_cells": int(packet.get("protected_cells", 0)),
		"stamp_cells": int(packet.get("stamp_cells", 0)),
		"road_grade_mask": int(packet.get("road_grade_mask", 0)),
		"grass_instances": int(packet.get("grass_instances", 0)),
		"gravel_instances": int(packet.get("gravel_instances", 0)),
		"decals": int(packet.has("decal_position")),
		"zone_counts": zone_counts_dict,
		"zone_counts_array": zone_counts_raw,
		"min_height_m": height_bounds.x,
		"max_height_m": height_bounds.y,
		"height_span_m": height_bounds.z,
		"min_structural_delta_mm": int(packet.get("min_structural_delta_mm", 0)),
		"max_structural_delta_mm": int(packet.get("max_structural_delta_mm", 0)),
		"structural_relief_span_mm": int(packet.get("structural_relief_span_mm", 0)),
		"max_curb_step_up_mm": int(packet.get("max_curb_step_up_mm", 0)),
		"all_curb_steps_walkable": bool(packet.get("all_curb_steps_walkable", true)),
		"collision_slab_count": 0,
		"collision_mode": "none",
	}
	if not indices.is_empty():
		_ensure_surface_array_bound(receiver)
		var tile_node := Node3D.new()
		tile_node.name = "SurfacePatch_%d_%d" % [tile.x, tile.y]
		tile_node.top_level = true
		tile_node.position = Vector3(tile.x * PATCH_M, 0.0, tile.y * PATCH_M)
		var mesh: ArrayMesh = build_surface_array_mesh(packet, receiver)
		var surface := MeshInstance3D.new()
		surface.name = "SurfaceRelief"
		surface.layers = 1 | DECAL_RECEIVER | CONTACT_RECEIVER
		surface.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		surface.mesh = mesh
		tile_node.add_child(surface)
		var col_info: Dictionary = build_collision_body(collision_boxes, requested_slab_count)
		var col_body: StaticBody3D = col_info.get("body") as StaticBody3D
		if col_body != null:
			tile_node.add_child(col_body)
		record["collision_slab_count"] = int(col_info.get("slab_count", 0))
		record["collision_mode"] = str(col_info.get("mode", "none"))
		_add_scatter(tile_node, packet)
		if packet.has("decal_position"):
			_add_decal(tile_node, packet["decal_position"] as Vector3)
		record["root"] = tile_node
		add_child(tile_node)
	var owner_mask: Dictionary = build_owner_mask_from_packet(packet, tile, false)
	record["owner_mask"] = owner_mask
	record["owned_cells"] = int(owner_mask.get("owned_cells", 0))
	record["unowned_cells"] = int(owner_mask.get("unowned_cells", 0))
	record["clipped_mask_cells"] = int(owner_mask.get("clipped_cells", 0))
	record["unintended_base_exposure_cells"] = int(owner_mask.get("unintended_base_exposure_cells", 0))
	_resident[tile] = record
	_refresh_terrain_clip_for_tile(tile)
	return record


static func _packet_has_v2_channels(packet: Dictionary) -> bool:
	if not packet.has("custom2") or not packet.has("uv2"):
		return false
	var c2: PackedFloat32Array = packet["custom2"] as PackedFloat32Array
	var u2: PackedVector2Array = packet["uv2"] as PackedVector2Array
	var positions: PackedVector3Array = packet.get("positions", PackedVector3Array()) as PackedVector3Array
	if positions.is_empty():
		return false
	return c2.size() == positions.size() * 4 and u2.size() == positions.size()


static func _resolve_height_bounds(packet: Dictionary, positions: PackedVector3Array) -> Vector3:
	if packet.has("min_height_m") and packet.has("max_height_m") and packet.has("height_span_m"):
		return Vector3(
			float(packet["min_height_m"]),
			float(packet["max_height_m"]),
			float(packet["height_span_m"])
		)
	if positions.is_empty():
		return Vector3.ZERO
	var min_y: float = INF
	var max_y: float = -INF
	for pos: Vector3 in positions:
		min_y = minf(min_y, pos.y)
		max_y = maxf(max_y, pos.y)
	return Vector3(min_y, max_y, maxf(0.0, max_y - min_y))


static func _empty_zone_counts_dict() -> Dictionary:
	var out: Dictionary = {}
	for name: String in SURFACE_ZONE_NAMES:
		out[name] = 0
	return out


static func _zone_counts_to_dict(raw: PackedInt32Array) -> Dictionary:
	var out: Dictionary = _empty_zone_counts_dict()
	var n: int = mini(raw.size(), SURFACE_ZONE_NAMES.size())
	for i: int in range(n):
		out[SURFACE_ZONE_NAMES[i]] = int(raw[i])
	return out


static func _accumulate_zone_counts(target: Dictionary, source: Dictionary) -> void:
	for name: String in SURFACE_ZONE_NAMES:
		target[name] = int(target.get(name, 0)) + int(source.get(name, 0))


func _add_scatter(tile: Node3D, packet: Dictionary) -> void:
	var grass_count: int = int(packet.get("grass_instances", 0))
	var gravel_count: int = int(packet.get("gravel_instances", 0))
	if grass_count > 0:
		if _grass_mesh == null:
			_grass_mesh = build_grass_tuft_mesh(0.90)
		_add_multimesh(tile, "Grass", _grass_mesh, packet["grass"], grass_count)
	if gravel_count > 0:
		if _gravel_mesh == null:
			_gravel_mesh = build_pebble_mesh(0.84)
		_add_multimesh(tile, "Gravel", _gravel_mesh, packet["gravel"], gravel_count)


## Sculpted low-poly faceted river/crushed pebble centered at Y=0 (`[-0.5, +0.5]`),
## eliminating blocky BoxMesh cubes along post roads and natural shoulders.
static func build_pebble_mesh(roughness: float = 0.84) -> ArrayMesh:
	var verts: Array[Vector3] = [
		Vector3(0.0, 0.50, 0.0),      # 0: top apex
		Vector3(0.32, 0.30, 0.04),    # 1: upper ring
		Vector3(0.05, 0.32, 0.34),    # 2
		Vector3(-0.34, 0.28, 0.06),   # 3
		Vector3(-0.04, 0.31, -0.32),  # 4
		Vector3(0.50, -0.06, 0.08),   # 5: angular girdle
		Vector3(0.08, -0.04, 0.48),   # 6
		Vector3(-0.48, -0.08, 0.04),  # 7
		Vector3(-0.06, -0.05, -0.50), # 8
		Vector3(0.0, -0.50, 0.0),     # 9: embedded base apex
	]
	var tris: Array[Vector3i] = [
		Vector3i(0, 1, 2), Vector3i(0, 2, 3), Vector3i(0, 3, 4), Vector3i(0, 4, 1),
		Vector3i(1, 5, 6), Vector3i(1, 6, 2),
		Vector3i(2, 6, 7), Vector3i(2, 7, 3),
		Vector3i(3, 7, 8), Vector3i(3, 8, 4),
		Vector3i(4, 8, 5), Vector3i(4, 5, 1),
		Vector3i(9, 6, 5), Vector3i(9, 7, 6), Vector3i(9, 8, 7), Vector3i(9, 5, 8),
	]
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for t: Vector3i in tris:
		var a: Vector3 = verts[t.x]
		var b: Vector3 = verts[t.y]
		var c: Vector3 = verts[t.z]
		var n: Vector3 = (c - a).cross(b - a).normalized()
		st.set_normal(n)
		st.set_color(Color.WHITE)
		st.add_vertex(a)
		st.set_normal(n)
		st.set_color(Color.WHITE)
		st.add_vertex(b)
		st.set_normal(n)
		st.set_color(Color.WHITE)
		st.add_vertex(c)
	var mesh: ArrayMesh = st.commit()
	mesh.surface_set_material(0, _scatter_material(roughness))
	return mesh


## Multi-blade crossed natural grass tuft centered at Y=0 (`[-0.5, +0.5]`),
## seated cleanly on outer shoulder verges and greenbelts.
static func build_grass_tuft_mesh(roughness: float = 0.90) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var angles: Array[float] = [0.0, PI / 3.0, 2.0 * PI / 3.0]
	for idx: int in range(angles.size()):
		var ang: float = angles[idx]
		var dx: float = cos(ang) * 0.48
		var dz: float = sin(ang) * 0.48
		var tip_lean_x: float = -sin(ang) * 0.14
		var tip_lean_z: float = cos(ang) * 0.14
		var p_left := Vector3(-dx, -0.50, -dz)
		var p_right := Vector3(dx, -0.50, dz)
		var p_tip := Vector3(tip_lean_x, 0.50, tip_lean_z)
		var normal: Vector3 = Vector3(-sin(ang), 0.35, cos(ang)).normalized()
		var base_col := Color(0.76, 0.78, 0.72, 1.0)
		var tip_col := Color(1.0, 1.0, 0.96, 1.0)
		st.set_normal(normal)
		st.set_color(base_col)
		st.add_vertex(p_left)
		st.set_normal(normal)
		st.set_color(tip_col)
		st.add_vertex(p_tip)
		st.set_normal(normal)
		st.set_color(base_col)
		st.add_vertex(p_right)
	var mesh: ArrayMesh = st.commit()
	var mat: StandardMaterial3D = _scatter_material(roughness)
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mesh.surface_set_material(0, mat)
	return mesh


static func _scatter_material(roughness: float) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.vertex_color_use_as_albedo = true
	material.roughness = roughness
	return material


static func _add_multimesh(tile: Node3D, label: String, mesh: Mesh, buffer: PackedFloat32Array, count: int) -> void:
	var multimesh := MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_colors = true
	multimesh.mesh = mesh
	multimesh.instance_count = count
	multimesh.buffer = buffer
	var node := MultiMeshInstance3D.new()
	node.name = label
	node.multimesh = multimesh
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	tile.add_child(node)


func _add_decal(tile: Node3D, local_position: Vector3) -> void:
	if _decal_texture == null:
		var gradient := Gradient.new()
		gradient.offsets = PackedFloat32Array([0.0, 0.50, 1.0])
		gradient.colors = PackedColorArray([Color(0.27, 0.21, 0.16, 0.36), Color(0.28, 0.22, 0.16, 0.23), Color(0.30, 0.25, 0.20, 0.0)])
		var texture := GradientTexture2D.new()
		texture.width = 32
		texture.height = 32
		texture.gradient = gradient
		texture.fill = GradientTexture2D.FILL_RADIAL
		texture.fill_from = Vector2(0.5, 0.5)
		texture.fill_to = Vector2(0.5, 0.0)
		_decal_texture = texture
	var decal := Decal.new()
	decal.name = "TreadDecal"
	decal.position = local_position
	decal.size = Vector3(0.42, 0.12, 0.42)
	decal.texture_albedo = _decal_texture
	decal.cull_mask = DECAL_RECEIVER
	decal.normal_fade = 0.7
	decal.distance_fade_enabled = true
	decal.distance_fade_begin = 10.0
	decal.distance_fade_length = 5.0
	tile.add_child(decal)


func _remove_patch(tile: Vector2i, defer_clip_refresh: bool = false) -> void:
	if not _resident.has(tile):
		return
	var node: Node3D = _resident[tile].get("root") as Node3D
	_resident.erase(tile)
	if is_instance_valid(node):
		remove_child(node)
		node.queue_free()
	if not defer_clip_refresh:
		_refresh_terrain_clip_for_tile(tile)


func _clear_resident() -> void:
	for tile: Vector2i in _resident.keys():
		_remove_patch(tile, true)
	_restore_all_clipped_terrain_chunks()
	_window_converged = false


func _terrain_chunk_size_m() -> float:
	if is_instance_valid(_terrain):
		var csize: Variant = _terrain.get("CHUNK_SIZE_M")
		if csize is float or csize is int:
			var v: float = float(csize)
			if v >= 4.0:
				return v
	return DEFAULT_TERRAIN_CHUNK_M


func _terrain_chunk_of_tile(tile: Vector2i) -> Vector2i:
	var chunk_m: float = _terrain_chunk_size_m()
	var center: Vector2 = _center(tile)
	return Vector2i(floori(center.x / chunk_m), floori(center.y / chunk_m))


func _find_terrain_chunk_mesh(chunk_coord: Vector2i) -> Dictionary:
	if not is_instance_valid(_terrain):
		return {}
	var chunk_node: Node3D = null
	if _terrain.has_method("get_chunk_node"):
		chunk_node = _terrain.call("get_chunk_node", chunk_coord.x, chunk_coord.y) as Node3D
	if chunk_node == null:
		chunk_node = _terrain.get_node_or_null("TerrainChunk_%d_%d" % [chunk_coord.x, chunk_coord.y]) as Node3D
	if not is_instance_valid(chunk_node):
		return {}
	var mesh_node: MeshInstance3D = chunk_node.get_node_or_null("VoxelSurfaceMesh") as MeshInstance3D
	if mesh_node == null:
		for child: Node in chunk_node.get_children():
			if child is MeshInstance3D:
				mesh_node = child as MeshInstance3D
				break
	if not is_instance_valid(mesh_node):
		return {}
	return {"chunk_node": chunk_node, "mesh_node": mesh_node}


func _refresh_terrain_clip_for_tile(tile: Vector2i) -> void:
	if not is_instance_valid(_terrain):
		return
	_refresh_terrain_clip_for_chunk(_terrain_chunk_of_tile(tile))


func _refresh_terrain_clip_for_chunk(chunk_coord: Vector2i) -> void:
	if not is_instance_valid(_terrain):
		return
	var chunk_m: float = _terrain_chunk_size_m()
	var chunk_min := Vector2(float(chunk_coord.x) * chunk_m, float(chunk_coord.y) * chunk_m)
	var chunk_max := chunk_min + Vector2(chunk_m, chunk_m)

	var overlapping_masks: Array = []
	var overlapping_keys: PackedStringArray = PackedStringArray()
	for rtile: Vector2i in _resident.keys():
		var rec: Dictionary = _resident[rtile] as Dictionary
		var om: Dictionary = rec.get("owner_mask", {}) as Dictionary
		if om.is_empty():
			continue
		var has_clip: bool = bool(om.get("has_clip", int(om.get("clipped_cells", 0)) > 0))
		if not has_clip:
			continue
		var origin: Vector2 = om.get("origin_xz", Vector2.ZERO) as Vector2
		if origin.x + PATCH_M <= chunk_min.x or origin.x >= chunk_max.x:
			continue
		if origin.y + PATCH_M <= chunk_min.y or origin.y >= chunk_max.y:
			continue
		overlapping_masks.append(om)
		overlapping_keys.append("%d,%d" % [rtile.x, rtile.y])

	if overlapping_masks.is_empty():
		_restore_clipped_terrain_chunk(chunk_coord)
		return

	var lookup: Dictionary = _find_terrain_chunk_mesh(chunk_coord)
	if lookup.is_empty():
		return
	var chunk_node: Node3D = lookup["chunk_node"] as Node3D
	var mesh_node: MeshInstance3D = lookup["mesh_node"] as MeshInstance3D

	var existing: Dictionary = _clipped_terrain_chunks.get(chunk_coord, {}) as Dictionary
	var orig_mesh: ArrayMesh = null
	var orig_visible: bool = mesh_node.visible
	var mesh_streamed_fresh: bool = false
	if not existing.is_empty() and existing.get("mesh_node") == mesh_node:
		# If terrain streamed a fresh base mesh onto this chunk, adopt it as the new original!
		var prev_clipped: ArrayMesh = existing.get("clipped_mesh") as ArrayMesh
		if mesh_node.mesh is ArrayMesh and mesh_node.mesh != prev_clipped and mesh_node.mesh != existing.get("original_mesh"):
			orig_mesh = mesh_node.mesh as ArrayMesh
			orig_visible = mesh_node.visible
			mesh_streamed_fresh = true
		else:
			orig_mesh = existing.get("original_mesh") as ArrayMesh
			orig_visible = bool(existing.get("original_visible", true))
	elif mesh_node.mesh is ArrayMesh:
		orig_mesh = mesh_node.mesh as ArrayMesh
		orig_visible = mesh_node.visible
		mesh_streamed_fresh = true

	if orig_mesh == null:
		return

	overlapping_keys.sort()
	var mask_sig: String = "%d|%d|%s" % [_source_epoch, orig_mesh.get_instance_id(), ";".join(overlapping_keys)]
	if not mesh_streamed_fresh and not existing.is_empty() and str(existing.get("mask_sig", "")) == mask_sig:
		_clip_skips += 1
		return

	var chunk_origin: Vector3 = chunk_node.global_position if chunk_node.is_inside_tree() else chunk_node.position
	var cached_src: Array = []
	if not mesh_streamed_fresh and not existing.is_empty() and existing.get("original_mesh") == orig_mesh:
		cached_src = existing.get("cached_src_arrays", []) as Array
	if cached_src.is_empty() and orig_mesh.get_surface_count() > 0:
		cached_src = orig_mesh.surface_get_arrays(0)
	var clip_res: Dictionary = clip_base_slab_mesh(orig_mesh, chunk_origin, overlapping_masks, cached_src)
	_clip_rebuilds += 1
	var clipped_mesh: ArrayMesh = clip_res.get("mesh") as ArrayMesh
	var kept_tris: int = int(clip_res.get("kept_triangles", 0))
	var clipped_tris: int = int(clip_res.get("clipped_triangles", 0))

	if clipped_tris <= 0:
		_restore_clipped_terrain_chunk(chunk_coord)
		return

	if kept_tris > 0:
		mesh_node.mesh = clipped_mesh
		mesh_node.visible = orig_visible
	else:
		# Keep original_mesh attached so `get_surface_patch_receiver` still reads surface material 0,
		# while hiding the 100%-covered coarse slab cleanly!
		mesh_node.mesh = orig_mesh
		mesh_node.visible = false

	_clipped_terrain_chunks[chunk_coord] = {
		"mesh_node": mesh_node,
		"original_mesh": orig_mesh,
		"original_visible": orig_visible,
		"clipped_mesh": clipped_mesh,
		"cached_src_arrays": cached_src,
		"clipped_triangles": clipped_tris,
		"kept_triangles": kept_tris,
		"exposed_covered_triangles": int(clip_res.get("exposed_covered_triangles", 0)),
		"mask_sig": mask_sig,
	}


func _prune_stale_clipped_chunks() -> void:
	if _clipped_terrain_chunks.is_empty():
		return
	var active_chunks: Dictionary = {}
	for rtile: Vector2i in _resident.keys():
		active_chunks[_terrain_chunk_of_tile(rtile)] = true
	for chunk_coord: Vector2i in _clipped_terrain_chunks.keys():
		var saved: Dictionary = _clipped_terrain_chunks[chunk_coord] as Dictionary
		if not active_chunks.has(chunk_coord) or not is_instance_valid(saved.get("mesh_node")):
			_restore_clipped_terrain_chunk(chunk_coord)


func _restore_clipped_terrain_chunk(chunk_coord: Vector2i) -> void:
	if not _clipped_terrain_chunks.has(chunk_coord):
		return
	var saved: Dictionary = _clipped_terrain_chunks[chunk_coord] as Dictionary
	_clipped_terrain_chunks.erase(chunk_coord)
	var mesh_node_v: Variant = saved.get("mesh_node")
	if is_instance_valid(mesh_node_v) and mesh_node_v is MeshInstance3D:
		var mesh_node: MeshInstance3D = mesh_node_v as MeshInstance3D
		var orig_mesh: ArrayMesh = saved.get("original_mesh") as ArrayMesh
		if orig_mesh != null:
			mesh_node.mesh = orig_mesh
		mesh_node.visible = bool(saved.get("original_visible", true))


func _restore_all_clipped_terrain_chunks() -> void:
	for chunk_coord: Vector2i in _clipped_terrain_chunks.keys():
		_restore_clipped_terrain_chunk(chunk_coord)


func _ensure_surface_array_bound(receiver: Material) -> void:
	if not (receiver is ShaderMaterial):
		return
	var mat: ShaderMaterial = receiver as ShaderMaterial
	if mat.shader == null:
		return
	var mat_id: int = mat.get_instance_id()
	if _bound_material_ids.has(mat_id):
		return
	# Fast path: SeedGroundMaterial already bound the shared 24-layer Texture2DArray.
	if bool(mat.get_shader_parameter("use_surface_array")) and mat.get_shader_parameter("surface_albedo_arr") is Texture2DArray:
		_bound_material_ids[mat_id] = true
		return
	var has_surface_array: bool = false
	for entry: Variant in mat.shader.get_shader_uniform_list():
		if entry is Dictionary and str(entry.get("name", "")) == "use_surface_array":
			has_surface_array = true
			break
	if not has_surface_array:
		_bound_material_ids[mat_id] = false
		return
	if _surface_array_loader == null:
		var shared_strict: RefCounted = SurfaceArrayLoaderScript.get_shared_strict()
		if shared_strict != null and bool(shared_strict.call("is_ready")):
			_surface_array_loader = shared_strict
			_owns_private_array_loader = false
		else:
			_surface_array_loader = SurfaceArrayLoaderScript.new()
			_surface_array_loader.call("load_or_generate")
			_owns_private_array_loader = true
	if bool(_surface_array_loader.call("is_ready")):
		_surface_array_loader.call("bind_to_material", mat, true, MATERIAL_LAYOUT_VERSION)
		_bound_material_ids[mat_id] = true


func _receiver(tile: Vector2i) -> Material:
	var center: Vector2 = _center(tile)
	var mat: Material = _terrain.call("get_surface_patch_receiver", Vector3(center.x, 0.0, center.y), _terrain_revision) as Material
	if mat != null:
		_ensure_surface_array_bound(mat)
	return mat


static func _tile_of(pos: Vector3) -> Vector2i:
	return Vector2i(floori(pos.x / PATCH_M), floori(pos.z / PATCH_M))


static func _center(tile: Vector2i) -> Vector2:
	return (Vector2(tile) + Vector2(0.5, 0.5)) * PATCH_M

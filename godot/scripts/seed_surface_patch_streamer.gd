extends Node3D
## A bounded live overlay around the player on authoritative terrain. Rust
## builds packets (M1-05 v2 vertex ABI with CUSTOM2/UV2 + authoritative
## structural collision slabs). This node schedules jobs and installs native resources.

const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")
const PATCH_M: float = 8.0
const MATERIAL_LAYOUT_VERSION: int = 2
const MATERIAL_LAYOUT_VERSION_LEGACY: int = 1
const COLLISION_BOX_FLOATS: int = 8
const MAX_DIRECT_BOX_SHAPES: int = 128
const DECAL_RECEIVER: int = 1 << 18
const CONTACT_RECEIVER: int = 1 << 14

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

var _native: Node
var _terrain: Node
var _bound_material_ids: Dictionary = {}
var _grass_mesh: PrismMesh
var _gravel_mesh: BoxMesh
var _decal_texture: Texture2D
var _decals_supported: bool = false
var _resident: Dictionary = {}
var _desired: Dictionary = {}
var _failed: Dictionary = {}
var _focus_tile: Vector2i
var _quality: String = ""
var _source_epoch: int = -1
var _terrain_revision: int = -1
var _job: Dictionary = {}
var _jobs_requested: int = 0
var _jobs_completed: int = 0
var _jobs_discarded: int = 0
var _last_worker_usec: int = 0
var _last_upload_usec: int = 0
var _last_error: String = ""


func get_material_layout_version() -> int:
	return MATERIAL_LAYOUT_VERSION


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


func update_focus(focus: Vector3, quality_tier: String) -> void:
	if not is_instance_valid(_native) or not is_instance_valid(_terrain):
		_clear_resident()
		_source_epoch = -1
		return
	if not focus.is_finite():
		return
	var epoch: int = int(_native.call("source_epoch"))
	var tile: Vector2i = _tile_of(focus)
	var quality: String = "High" if quality_tier == "Ultra" or not QUALITY.has(quality_tier) else quality_tier
	if epoch != _source_epoch:
		_clear_resident()
		_failed.clear()
		_source_epoch = epoch
		_terrain_revision = int(_native.call("source_terrain_revision"))
	if _quality != quality or _focus_tile != tile:
		_quality = quality
		_focus_tile = tile
		_rebuild_window(focus)
	for old: Vector2i in _resident.keys():
		if not _desired.has(old) or _resident[old]["budget"] != _desired[old] or _receiver(old) == null:
			_remove_patch(old)
	_poll()
	if epoch < 0 or not _job.is_empty():
		return
	for wanted: Vector2i in _desired:
		if not _resident.has(wanted) and not _failed.has(wanted) and _receiver(wanted) != null:
			var budget: Array = _desired[wanted]
			if bool(_native.call("request_tile", wanted, budget[0], budget[1], budget[2], budget[3], budget[4] and _decals_supported)):
				_job = {"tile": wanted, "epoch": epoch, "budget": budget}
				_jobs_requested += 1
			break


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
		"last_worker_usec": _last_worker_usec,
		"last_upload_usec": _last_upload_usec,
		"last_error": _last_error,
		"rings": counts,
	}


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


func _rebuild_window(focus: Vector3) -> void:
	_desired.clear()
	_failed.clear()
	var candidates: Array[Vector2i] = []
	for dz: int in range(-1, 2):
		for dx: int in range(-1, 2):
			candidates.append(_focus_tile + Vector2i(dx, dz))
	candidates.sort_custom(func(a: Vector2i, b: Vector2i) -> bool:
		if a == _focus_tile or b == _focus_tile:
			return a == _focus_tile and b != _focus_tile
		var a_dist: float = _center(a).distance_squared_to(Vector2(focus.x, focus.z))
		var b_dist: float = _center(b).distance_squared_to(Vector2(focus.x, focus.z))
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
	_resident[tile] = record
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
			_grass_mesh = PrismMesh.new()
			_grass_mesh.size = Vector3.ONE
			_grass_mesh.material = _scatter_material(0.90)
		_add_multimesh(tile, "Grass", _grass_mesh, packet["grass"], grass_count)
	if gravel_count > 0:
		if _gravel_mesh == null:
			_gravel_mesh = BoxMesh.new()
			_gravel_mesh.size = Vector3.ONE
			_gravel_mesh.material = _scatter_material(0.84)
		_add_multimesh(tile, "Gravel", _gravel_mesh, packet["gravel"], gravel_count)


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


func _remove_patch(tile: Vector2i) -> void:
	var node: Node3D = _resident[tile].get("root") as Node3D
	_resident.erase(tile)
	if is_instance_valid(node):
		remove_child(node)
		node.queue_free()


func _clear_resident() -> void:
	for tile: Vector2i in _resident.keys():
		_remove_patch(tile)


func _ensure_surface_array_bound(receiver: Material) -> void:
	if not (receiver is ShaderMaterial):
		return
	var mat: ShaderMaterial = receiver as ShaderMaterial
	if mat.shader == null:
		return
	var mat_id: int = mat.get_instance_id()
	if _bound_material_ids.has(mat_id):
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
		_surface_array_loader = SurfaceArrayLoaderScript.new()
		_surface_array_loader.call("load_or_generate")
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

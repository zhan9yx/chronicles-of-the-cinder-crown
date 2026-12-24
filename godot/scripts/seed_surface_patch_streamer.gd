extends Node3D
## A bounded live overlay around the player on authoritative terrain. Rust
## builds packets. This node only schedules jobs and installs native resources.

const PATCH_M: float = 8.0
const DECAL_RECEIVER: int = 1 << 18
const CONTACT_RECEIVER: int = 1 << 14
const CUSTOM_FORMAT: int = (
	(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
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

var _native: Node
var _terrain: Node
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
	return record.duplicate()


func get_stats() -> Dictionary:
	var counts: Dictionary = {
		"near": {"tiles": 0, "triangles": 0, "cap": 0},
		"outer": {"tiles": 0, "triangles": 0, "cap": 0},
	}
	var triangles: int = 0
	var grass: int = 0
	var gravel: int = 0
	var decals: int = 0
	var meshes: int = 0
	for tile: Vector2i in _desired:
		var ring: Dictionary = counts["near" if tile == _focus_tile else "outer"]
		ring["cap"] += int(_desired[tile][1])
		var record: Dictionary = _resident.get(tile, {})
		if is_instance_valid(record.get("root") as Node3D):
			ring["tiles"] += 1
			ring["triangles"] += int(record["triangles"])
			triangles += int(record["triangles"])
			grass += int(record["grass_instances"])
			gravel += int(record["gravel_instances"])
			decals += int(record["decals"])
			meshes += 1
	return {
		"active": _source_epoch >= 0,
		"quality": _quality,
		"source_epoch": _source_epoch,
		"focus_tile": _focus_tile,
		"pending": not _job.is_empty(),
		"resident": meshes,
		"mesh_triangles": triangles,
		"grass_instances": grass,
		"gravel_instances": gravel,
		"decals": decals,
		"jobs_requested": _jobs_requested,
		"jobs_completed": _jobs_completed,
		"jobs_discarded": _jobs_discarded,
		"last_worker_usec": _last_worker_usec,
		"last_upload_usec": _last_upload_usec,
		"last_error": _last_error,
		"rings": counts,
	}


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


func _install(tile: Vector2i, packet: Dictionary, receiver: Material, budget: Array) -> void:
	var indices: PackedInt32Array = packet["indices"]
	var record: Dictionary = {
		"ok": true,
		"tile": tile,
		"budget": budget,
		"pitch_mm": int(packet["pitch_mm"]),
		"stride": int(packet["stride"]),
		"triangles": indices.size() / 3,
		"road_cells": int(packet["road_cells"]),
		"paved_cells": int(packet["paved_cells"]),
		"protected_cells": int(packet["protected_cells"]),
		"stamp_cells": int(packet["stamp_cells"]),
		"road_grade_mask": int(packet["road_grade_mask"]),
		"grass_instances": int(packet["grass_instances"]),
		"gravel_instances": int(packet["gravel_instances"]),
		"decals": int(packet.has("decal_position")),
	}
	if not indices.is_empty():
		var tile_node := Node3D.new()
		tile_node.name = "SurfacePatch_%d_%d" % [tile.x, tile.y]
		tile_node.top_level = true
		tile_node.position = Vector3(tile.x * PATCH_M, 0.0, tile.y * PATCH_M)
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = packet["positions"]
		arrays[Mesh.ARRAY_NORMAL] = packet["normals"]
		arrays[Mesh.ARRAY_COLOR] = packet["colors"]
		arrays[Mesh.ARRAY_CUSTOM0] = packet["custom0"]
		arrays[Mesh.ARRAY_CUSTOM1] = packet["custom1"]
		arrays[Mesh.ARRAY_INDEX] = indices
		var mesh := ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, CUSTOM_FORMAT)
		mesh.surface_set_material(0, receiver)
		var surface := MeshInstance3D.new()
		surface.name = "SurfaceRelief"
		surface.layers = 1 | DECAL_RECEIVER | CONTACT_RECEIVER
		surface.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		surface.mesh = mesh
		tile_node.add_child(surface)
		_add_scatter(tile_node, packet)
		if packet.has("decal_position"):
			_add_decal(tile_node, packet["decal_position"] as Vector3)
		record["root"] = tile_node
		add_child(tile_node)
	_resident[tile] = record


func _add_scatter(tile: Node3D, packet: Dictionary) -> void:
	var grass_count: int = int(packet["grass_instances"])
	var gravel_count: int = int(packet["gravel_instances"])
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


func _receiver(tile: Vector2i) -> Material:
	var center: Vector2 = _center(tile)
	return _terrain.call("get_surface_patch_receiver", Vector3(center.x, 0.0, center.y), _terrain_revision) as Material


static func _tile_of(pos: Vector3) -> Vector2i:
	return Vector2i(floori(pos.x / PATCH_M), floori(pos.z / PATCH_M))


static func _center(tile: Vector2i) -> Vector2:
	return (Vector2(tile) + Vector2(0.5, 0.5)) * PATCH_M

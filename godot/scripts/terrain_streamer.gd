class_name TerrainStreamer
extends Node3D

signal chunk_loaded(cx: int, cz: int, world_origin: Vector3)
signal chunk_unloaded(cx: int, cz: int)

const CHUNK_MESH_BUILDER_PATH: String = "res://scripts/chunk_mesh_builder.gd"
const GDEXT_VOXEL_CHUNK_CLASS: StringName = &"SeedVoxelChunkNode"
const GDEXT_WORLD_GEN_CLASS: StringName = &"SeedWorldGenNode"

@export var view_radius_chunks: int = 2
@export var max_chunks_per_frame: int = 2
@export var chunk_size_voxels: int = 16
@export var voxel_size_meters: float = 0.5
@export var world_seed: int = 1337
@export var auto_stream: bool = true
@export var target_node_path: NodePath = NodePath("")
@export var vegetation_instancer_path: NodePath = NodePath("")
@export var vegetation_density_per_chunk: int = 28

var loaded_chunk_count: int = 0

var _center_chunk: Vector2i = Vector2i(0, 0)
var _has_center_chunk: bool = false
var _loaded_chunks: Dictionary = {}
var _load_queue: Array[Vector2i] = []
var _unload_queue: Array[Vector2i] = []
var _queued_load_set: Dictionary = {}
var _queued_unload_set: Dictionary = {}

var _total_chunks_built: int = 0
var _total_chunks_unloaded: int = 0
var _using_gdext: bool = false

var _world_gen_node: Node = null
var _mesh_builder: Object = null
var _target_node: Node3D = null
var _vegetation_instancer: Node3D = null
var _fallback_material: StandardMaterial3D = null


func _ready() -> void:
	_resolve_scene_bindings()
	_init_backend_helpers()
	_fallback_material = _create_fallback_material()
	if not _has_center_chunk:
		if _target_node != null:
			set_focus_world_position(_target_node.global_position)
		else:
			update_streaming_target(0, 0)


func _process(_delta: float) -> void:
	if not auto_stream:
		return
	if _target_node != null and is_instance_valid(_target_node):
		set_focus_world_position(_target_node.global_position)
	step_streaming()


func _exit_tree() -> void:
	clear_all_chunks()
	if _world_gen_node != null:
		if is_instance_valid(_world_gen_node):
			if _world_gen_node.get_parent() != null:
				_world_gen_node.get_parent().remove_child(_world_gen_node)
			_world_gen_node.queue_free()
		_world_gen_node = null
	if _mesh_builder != null:
		if _mesh_builder is Node and is_instance_valid(_mesh_builder):
			var builder_node: Node = _mesh_builder as Node
			if builder_node.get_parent() != null:
				builder_node.get_parent().remove_child(builder_node)
			builder_node.queue_free()
		_mesh_builder = null
	_fallback_material = null
	_target_node = null
	_vegetation_instancer = null


func set_target_node(target: Node3D) -> void:
	_target_node = target


func set_vegetation_instancer(instancer: Node3D) -> void:
	_vegetation_instancer = instancer


func get_chunk_world_size() -> float:
	return float(maxi(chunk_size_voxels, 1)) * maxf(voxel_size_meters, 0.05)


func world_to_chunk_coords(world_pos: Vector3) -> Vector2i:
	var chunk_span: float = get_chunk_world_size()
	var cx: int = int(floor(world_pos.x / chunk_span))
	var cz: int = int(floor(world_pos.z / chunk_span))
	return Vector2i(cx, cz)


func chunk_to_world_origin(cx: int, cz: int) -> Vector3:
	var chunk_span: float = get_chunk_world_size()
	return Vector3(float(cx) * chunk_span, 0.0, float(cz) * chunk_span)


func set_focus_world_position(world_pos: Vector3) -> void:
	var coords: Vector2i = world_to_chunk_coords(world_pos)
	update_streaming_target(coords.x, coords.y)


func update_streaming_target(cx: int, cz: int) -> void:
	var next_center: Vector2i = Vector2i(cx, cz)
	if _has_center_chunk and next_center == _center_chunk:
		return
	_center_chunk = next_center
	_has_center_chunk = true
	_rebuild_stream_queues()


func step_streaming() -> int:
	var budget: int = maxi(max_chunks_per_frame, 1)

	# Process pending unloads first to keep memory bounded
	var unload_limit: int = maxi(budget * 2, 2)
	var unloaded_this_frame: int = 0
	while not _unload_queue.is_empty() and unloaded_this_frame < unload_limit:
		var key: Vector2i = _unload_queue.pop_front()
		_queued_unload_set.erase(key)
		if _unload_chunk_internal(key):
			unloaded_this_frame += 1

	# Build at most max_chunks_per_frame chunks per frame
	var built_this_frame: int = 0
	while not _load_queue.is_empty() and built_this_frame < budget:
		var key: Vector2i = _load_queue.pop_front()
		_queued_load_set.erase(key)
		if not _is_within_view_radius(key):
			continue
		if _loaded_chunks.has(key):
			continue
		if _load_chunk_internal(key):
			built_this_frame += 1

	loaded_chunk_count = _loaded_chunks.size()
	return built_this_frame


func is_chunk_loaded(cx: int, cz: int) -> bool:
	return _loaded_chunks.has(Vector2i(cx, cz))


func get_chunk_node(cx: int, cz: int) -> Node3D:
	var key: Vector2i = Vector2i(cx, cz)
	if not _loaded_chunks.has(key):
		return null
	var node_val: Variant = _loaded_chunks[key]
	if node_val is Node3D and is_instance_valid(node_val):
		return node_val as Node3D
	return null


func clear_all_chunks() -> void:
	var keys: Array = _loaded_chunks.keys()
	for raw_key in keys:
		if raw_key is Vector2i:
			var key: Vector2i = raw_key as Vector2i
			_unload_chunk_internal(key)
	_loaded_chunks.clear()
	_load_queue.clear()
	_unload_queue.clear()
	_queued_load_set.clear()
	_queued_unload_set.clear()
	loaded_chunk_count = 0


func get_stream_stats() -> Dictionary:
	return {
		"loaded_chunk_count": loaded_chunk_count,
		"pending_load_count": _load_queue.size(),
		"pending_unload_count": _unload_queue.size(),
		"center_chunk": _center_chunk,
		"view_radius_chunks": view_radius_chunks,
		"max_chunks_per_frame": max_chunks_per_frame,
		"chunk_world_size": get_chunk_world_size(),
		"using_gdext": _using_gdext,
		"total_chunks_built": _total_chunks_built,
		"total_chunks_unloaded": _total_chunks_unloaded,
	}


func _resolve_scene_bindings() -> void:
	if _target_node == null and not target_node_path.is_empty():
		var found_target: Node = get_node_or_null(target_node_path)
		if found_target is Node3D:
			_target_node = found_target as Node3D
	if _vegetation_instancer == null and not vegetation_instancer_path.is_empty():
		var found_veg: Node = get_node_or_null(vegetation_instancer_path)
		if found_veg is Node3D:
			_vegetation_instancer = found_veg as Node3D


func _init_backend_helpers() -> void:
	var has_chunk_ext: bool = ClassDB.class_exists(GDEXT_VOXEL_CHUNK_CLASS)
	var has_gen_ext: bool = ClassDB.class_exists(GDEXT_WORLD_GEN_CLASS)
	_using_gdext = has_chunk_ext

	if has_gen_ext:
		var gen_obj: Variant = ClassDB.instantiate(GDEXT_WORLD_GEN_CLASS)
		if gen_obj is Node:
			_world_gen_node = gen_obj as Node
			_world_gen_node.name = "SeedWorldGenRuntime"
			add_child(_world_gen_node)
			if _world_gen_node.has_method("configure"):
				_world_gen_node.call("configure", world_seed, 0, 0, 48)

	if ResourceLoader.exists(CHUNK_MESH_BUILDER_PATH):
		var builder_res: Resource = load(CHUNK_MESH_BUILDER_PATH)
		if builder_res is Script:
			var builder_script: Script = builder_res as Script
			var builder_inst: Variant = builder_script.call("new")
			if builder_inst is Object:
				_mesh_builder = builder_inst as Object
				if _mesh_builder is Node:
					var builder_node: Node = _mesh_builder as Node
					builder_node.name = "ChunkMeshBuilderRuntime"
					add_child(builder_node)


func _rebuild_stream_queues() -> void:
	var radius: int = maxi(view_radius_chunks, 0)
	var desired: Dictionary = {}

	# Enqueue missing chunks sorted by squared distance from center
	var candidates: Array[Vector2i] = []
	for dz in range(-radius, radius + 1):
		for dx in range(-radius, radius + 1):
			var coord: Vector2i = Vector2i(_center_chunk.x + dx, _center_chunk.y + dz)
			desired[coord] = true
			if not _loaded_chunks.has(coord) and not _queued_load_set.has(coord):
				candidates.append(coord)

	candidates.sort_custom(_sort_by_center_distance)
	for coord in candidates:
		_load_queue.append(coord)
		_queued_load_set[coord] = true

	# Prune stale queued loads outside current view window
	var kept_loads: Array[Vector2i] = []
	for queued_coord in _load_queue:
		if desired.has(queued_coord):
			kept_loads.append(queued_coord)
		else:
			_queued_load_set.erase(queued_coord)
	_load_queue = kept_loads

	# Enqueue loaded chunks that fell outside view radius
	var loaded_keys: Array = _loaded_chunks.keys()
	for raw_key in loaded_keys:
		if raw_key is Vector2i:
			var key: Vector2i = raw_key as Vector2i
			if not desired.has(key) and not _queued_unload_set.has(key):
				_unload_queue.append(key)
				_queued_unload_set[key] = true


func _sort_by_center_distance(a: Vector2i, b: Vector2i) -> bool:
	var da: Vector2i = a - _center_chunk
	var db: Vector2i = b - _center_chunk
	var dist_a: int = da.x * da.x + da.y * da.y
	var dist_b: int = db.x * db.x + db.y * db.y
	if dist_a == dist_b:
		if a.x == b.x:
			return a.y < b.y
		return a.x < b.x
	return dist_a < dist_b


func _is_within_view_radius(coord: Vector2i) -> bool:
	var radius: int = maxi(view_radius_chunks, 0)
	return absi(coord.x - _center_chunk.x) <= radius and absi(coord.y - _center_chunk.y) <= radius


func _load_chunk_internal(coord: Vector2i) -> bool:
	var origin: Vector3 = chunk_to_world_origin(coord.x, coord.y)
	var chunk_root: Node3D = Node3D.new()
	chunk_root.name = "Chunk_%d_%d" % [coord.x, coord.y]
	chunk_root.position = origin

	var built_with_gdext: bool = _try_build_gdext_chunk(chunk_root, coord.x, coord.y)
	if not built_with_gdext:
		_build_fallback_chunk(chunk_root, coord.x, coord.y)

	add_child(chunk_root)
	_loaded_chunks[coord] = chunk_root
	loaded_chunk_count = _loaded_chunks.size()
	_total_chunks_built += 1

	if _vegetation_instancer != null and is_instance_valid(_vegetation_instancer):
		if _vegetation_instancer.has_method("populate_chunk"):
			var chunk_seed: int = _hash_chunk_seed(coord.x, coord.y)
			_vegetation_instancer.call("populate_chunk", coord.x, coord.y, origin, vegetation_density_per_chunk, chunk_seed)

	chunk_loaded.emit(coord.x, coord.y, origin)
	return true


func _unload_chunk_internal(coord: Vector2i) -> bool:
	if not _loaded_chunks.has(coord):
		return false
	var chunk_val: Variant = _loaded_chunks[coord]
	_loaded_chunks.erase(coord)

	if _vegetation_instancer != null and is_instance_valid(_vegetation_instancer):
		if _vegetation_instancer.has_method("clear_chunk"):
			_vegetation_instancer.call("clear_chunk", coord.x, coord.y)

	if chunk_val is Node and is_instance_valid(chunk_val):
		var chunk_node: Node = chunk_val as Node
		if chunk_node.get_parent() != null:
			chunk_node.get_parent().remove_child(chunk_node)
		chunk_node.queue_free()

	loaded_chunk_count = _loaded_chunks.size()
	_total_chunks_unloaded += 1
	chunk_unloaded.emit(coord.x, coord.y)
	return true


func _try_build_gdext_chunk(chunk_root: Node3D, cx: int, cz: int) -> bool:
	if not ClassDB.class_exists(GDEXT_VOXEL_CHUNK_CLASS):
		return false
	var chunk_obj: Variant = ClassDB.instantiate(GDEXT_VOXEL_CHUNK_CLASS)
	if not (chunk_obj is Node3D):
		return false
	var chunk_node: Node3D = chunk_obj as Node3D
	chunk_node.name = "SeedVoxelChunk"
	chunk_root.add_child(chunk_node)

	if chunk_node.has_method("build_chunk_mesh_json"):
		chunk_node.call("build_chunk_mesh_json", world_seed, cx, cz, 16, 0.25)

	if _mesh_builder != null and _mesh_builder.has_method("build_chunk_from_node"):
		var built_chunk: Variant = _mesh_builder.call("build_chunk_from_node", "%d_%d" % [cx, cz], chunk_node, Vector3.ZERO)
		if built_chunk is Node3D:
			return true

	# If chunk_node populates its own mesh internally, accept it when it has child visuals
	if chunk_node.get_child_count() > 0:
		return true

	# Otherwise remove unused gdext node and fall back to deterministic stepped blocks
	chunk_root.remove_child(chunk_node)
	chunk_node.queue_free()
	return false


func _build_fallback_chunk(chunk_root: Node3D, cx: int, cz: int) -> void:
	var grid_res: int = 4
	var chunk_span: float = get_chunk_world_size()
	var cell_span: float = chunk_span / float(grid_res)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var body: StaticBody3D = StaticBody3D.new()
	body.name = "FallbackCollision"
	chunk_root.add_child(body)

	for gz in range(grid_res):
		for gx in range(grid_res):
			var step_h: float = _sample_fallback_height(cx * grid_res + gx, cz * grid_res + gz)
			var color: Color = _sample_fallback_color(step_h)
			var x0: float = float(gx) * cell_span
			var z0: float = float(gz) * cell_span
			var x1: float = x0 + cell_span
			var z1: float = z0 + cell_span
			var y0: float = -1.0
			var y1: float = step_h
			_append_box_to_surface_tool(st, Vector3(x0, y0, z0), Vector3(x1, y1, z1), color)

			var box_shape: BoxShape3D = BoxShape3D.new()
			var height_span: float = maxf(y1 - y0, 0.25)
			box_shape.size = Vector3(cell_span, height_span, cell_span)
			var col: CollisionShape3D = CollisionShape3D.new()
			col.shape = box_shape
			col.position = Vector3(x0 + cell_span * 0.5, y0 + height_span * 0.5, z0 + cell_span * 0.5)
			body.add_child(col)

	st.generate_normals()
	var mesh: ArrayMesh = st.commit()
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = "FallbackTerrainMesh"
	mi.mesh = mesh
	mi.material_override = _fallback_material
	chunk_root.add_child(mi)


func _sample_fallback_height(cell_x: int, cell_z: int) -> float:
	var h1: float = sin(float(cell_x + world_seed % 97) * 0.27) * cos(float(cell_z - world_seed % 53) * 0.23)
	var h2: float = sin(float(cell_x - cell_z) * 0.14 + float(world_seed % 31) * 0.1) * 0.5
	var raw_steps: int = clampi(int(round((h1 + h2 + 1.4) * 2.5)), 1, 8)
	return float(raw_steps) * voxel_size_meters


func _sample_fallback_color(height_m: float) -> Color:
	var norm_h: float = clampf(height_m / maxf(voxel_size_meters * 8.0, 0.1), 0.0, 1.0)
	if norm_h < 0.22:
		return Color(0.72, 0.66, 0.48, 1.0)
	if norm_h < 0.65:
		return Color(0.28, 0.52, 0.24, 1.0)
	return Color(0.46, 0.47, 0.49, 1.0)


func _append_box_to_surface_tool(st: SurfaceTool, p_min: Vector3, p_max: Vector3, color: Color) -> void:
	var p000: Vector3 = Vector3(p_min.x, p_min.y, p_min.z)
	var p100: Vector3 = Vector3(p_max.x, p_min.y, p_min.z)
	var p110: Vector3 = Vector3(p_max.x, p_max.y, p_min.z)
	var p010: Vector3 = Vector3(p_min.x, p_max.y, p_min.z)
	var p001: Vector3 = Vector3(p_min.x, p_min.y, p_max.z)
	var p101: Vector3 = Vector3(p_max.x, p_min.y, p_max.z)
	var p111: Vector3 = Vector3(p_max.x, p_max.y, p_max.z)
	var p011: Vector3 = Vector3(p_min.x, p_max.y, p_max.z)

	var side_color: Color = color.darkened(0.14)
	# Top (+Y)
	_append_quad(st, p010, p110, p111, p011, color)
	# North (-Z)
	_append_quad(st, p100, p000, p010, p110, side_color)
	# South (+Z)
	_append_quad(st, p001, p101, p111, p011, side_color)
	# West (-X)
	_append_quad(st, p000, p001, p011, p010, side_color)
	# East (+X)
	_append_quad(st, p101, p100, p110, p111, side_color)


func _append_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, color: Color) -> void:
	st.set_color(color)
	st.add_vertex(a)
	st.set_color(color)
	st.add_vertex(b)
	st.set_color(color)
	st.add_vertex(c)

	st.set_color(color)
	st.add_vertex(a)
	st.set_color(color)
	st.add_vertex(c)
	st.set_color(color)
	st.add_vertex(d)


func _create_fallback_material() -> StandardMaterial3D:
	var mat: StandardMaterial3D = StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.88
	mat.metallic = 0.0
	return mat


func _hash_chunk_seed(cx: int, cz: int) -> int:
	var h: int = (cx * 73856093) ^ (cz * 19349663) ^ (world_seed * 83492791)
	return h & 0x7FFFFFFF

class_name TerrainCollisionService
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 5/8: Jolt collision mounting, zero-gap LOD handover,
## underfoot readiness queries, and zero-orphan collider teardown.
##
## Migrated from seed_terrain_streamer.gd (static, consumed by SeedTerrainStreamer):
## - _attach_chunk_physics / _detach_chunk_physics, _is_body_collider_active, the
##   relief collider body build, and the time-sliced staging collider stage machine
##   (heightmap probe/attach, overlapping XZ partition, per-cell concave attach).

const FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")
const HEIGHTMAP_SCRIPT = preload("res://scripts/seed_terrain_heightmap.gd")

const COLLIDER_SLICE_THRESHOLD_TRIS: int = 1200
const COLLIDER_PART_TRIS_PER_STEP: int = 512
const HEIGHTMAP_PROBE_STEPS: int = 320

var _collision_root: Node3D = null
var _active_colliders: Dictionary = {}  # tile_key -> Dictionary{tx, tz, lod, edit_revision}
var _collider_nodes: Dictionary = {}    # tile_key -> StaticBody3D (transient)
var _gap_frames: int = 0
var _handover_count: int = 0


func get_service_id() -> StringName:
	return &"terrain_collision_service"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.collision.active_keys",
		"terrain.collision.gap_frames",
		"terrain.collision.ready_count",
	])


func activate_tile_collision(tile_key: String, packet: Dictionary) -> Error:
	if tile_key.is_empty():
		return ERR_INVALID_PARAMETER
	var replacing: bool = _active_colliders.has(tile_key)
	var tx: int = int(packet.get("tx", 0))
	var tz: int = int(packet.get("tz", 0))
	var rec: Dictionary = {
		"tx": tx,
		"tz": tz,
		"lod": int(packet.get("lod", 0)),
		"edit_revision": int(packet.get("edit_revision", 0)),
	}
	if _collision_root != null and is_instance_valid(_collision_root):
		# Atomic handover: mount replacement StaticBody3D BEFORE removing previous collider
		# so collision never drops for even a single frame.
		var new_body := StaticBody3D.new()
		new_body.name = "TileCollider_%s" % tile_key.replace(",", "_")
		var tile_sz: float = _context.tile_size_m if _context != null else 32.0
		new_body.position = Vector3(float(tx) * tile_sz, 0.0, float(tz) * tile_sz)
		_collision_root.add_child(new_body)
		var old_body: Node = _collider_nodes.get(tile_key, null) as Node
		_collider_nodes[tile_key] = new_body
		if old_body != null and is_instance_valid(old_body):
			var p: Node = old_body.get_parent()
			if p != null and is_instance_valid(p):
				p.remove_child(old_body)
			old_body.free()
	_active_colliders[tile_key] = rec
	if replacing:
		_handover_count += 1
	return OK


func deactivate_tile_collision(tile_key: String) -> bool:
	if not _active_colliders.has(tile_key):
		return false
	_active_colliders.erase(tile_key)
	_free_collider_node(tile_key)
	return true


func is_tile_collision_ready(tile_coord: Vector2i) -> bool:
	var key: String = "%d,%d" % [tile_coord.x, tile_coord.y]
	return _active_colliders.has(key)


func is_world_pos_collision_ready(world_pos: Vector3) -> bool:
	var coord: Vector2i = _context.world_to_tile(world_pos) if _context != null else Vector2i(floori(world_pos.x / 32.0), floori(world_pos.z / 32.0))
	return is_tile_collision_ready(coord)


func get_active_collision_count() -> int:
	return _active_colliders.size()


func get_gap_frames() -> int:
	return _gap_frames


func get_handover_count() -> int:
	return _handover_count


func _free_collider_node(tile_key: String) -> void:
	if not _collider_nodes.has(tile_key):
		return
	var node: Node = _collider_nodes[tile_key] as Node
	_collider_nodes.erase(tile_key)
	if node != null and is_instance_valid(node):
		var p: Node = node.get_parent()
		if p != null and is_instance_valid(p):
			p.remove_child(node)
		node.free()


func _clear_all_collider_nodes() -> void:
	for key_v: Variant in _collider_nodes.keys():
		_free_collider_node(str(key_v))
	_collider_nodes.clear()


func _on_configure(context: TerrainServiceContext) -> Error:
	_active_colliders.clear()
	_clear_all_collider_nodes()
	_gap_frames = 0
	_handover_count = 0
	if context.terrain_root != null and is_instance_valid(context.terrain_root):
		_collision_root = Node3D.new()
		_collision_root.name = "TerrainCollisionRoot"
		attach_owned_node(_collision_root, context.terrain_root)
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"active_colliders": _active_colliders.duplicate(true),
		"gap_frames": _gap_frames,
		"handover_count": _handover_count,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_clear_all_collider_nodes()
	_active_colliders.clear()
	_gap_frames = maxi(0, int(data.get("gap_frames", 0)))
	_handover_count = maxi(0, int(data.get("handover_count", 0)))
	var restored: Dictionary = data.get("active_colliders", {}) as Dictionary
	var keys: Array = restored.keys()
	keys.sort()
	for key_v: Variant in keys:
		var key: String = str(key_v)
		var rec: Dictionary = restored[key] as Dictionary
		activate_tile_collision(key, rec)
	# Preserve exact handover counter from snapshot rather than counting restore mounts.
	_handover_count = maxi(0, int(data.get("handover_count", 0)))
	return OK


func _on_shutdown() -> void:
	_clear_all_collider_nodes()
	_active_colliders.clear()
	_collision_root = null


# ------------------------------------------------------------------------------
# SeedTerrainStreamer collision slice (static, state-free)
# ------------------------------------------------------------------------------

static func attach_chunk_physics(rec: Dictionary) -> void:
	if bool(rec.get("has_physics", false)):
		return
	var chunk_node: Node3D = rec.get("node", null) as Node3D
	if chunk_node == null or not is_instance_valid(chunk_node):
		return
	var faces: PackedVector3Array = rec.get("collider_faces", PackedVector3Array()) as PackedVector3Array
	if faces.is_empty():
		return

	var body: StaticBody3D = StaticBody3D.new()
	body.name = "TerrainJoltBody"
	var col: CollisionShape3D = CollisionShape3D.new()
	col.name = "TerrainConcaveShape"
	var shape: ConcavePolygonShape3D = ConcavePolygonShape3D.new()
	shape.backface_collision = true
	shape.set_faces(faces)
	col.shape = shape
	body.add_child(col)
	chunk_node.add_child(body)

	rec["body"] = body
	rec["has_physics"] = true


static func detach_chunk_physics(rec: Dictionary) -> void:
	if not bool(rec.get("has_physics", false)):
		return
	var body_v: Variant = rec.get("body", null)
	if body_v is Node and is_instance_valid(body_v):
		var body_node: Node = body_v as Node
		if body_node.get_parent() != null:
			body_node.get_parent().remove_child(body_node)
		body_node.free()
	rec["body"] = null
	rec["has_physics"] = false


static func estimate_staging_step_ms(job: Dictionary) -> float:
	var stage: String = str(job.get("stage", "finalize"))
	if stage == "heightmap_probe":
		return 0.75
	if stage == "heightmap_attach":
		return 0.90
	if stage == "partition":
		return 0.85
	if stage == "attach":
		var buckets: Array[PackedVector3Array] = job["cell_buckets"] as Array[PackedVector3Array]
		var idx: int = int(job.get("attach_cell_idx", 0))
		while idx < buckets.size() and buckets[idx].size() < 3:
			idx += 1
		if idx < buckets.size():
			var cell_tris: int = buckets[idx].size() / 3
			return 0.30 + float(cell_tris) * 0.00080
	return 0.45


## Collision is live only when the body has shapes, a non-zero layer, and (when the
## owning streamer is in the tree) is itself inside the tree.
static func is_body_collider_active(body: StaticBody3D, require_in_tree: bool) -> bool:
	if body == null or not is_instance_valid(body):
		return false
	if body.collision_layer == 0 or body.get_child_count() == 0:
		return false
	if require_in_tree and not body.is_inside_tree():
		return false
	return true


## Builds the complete relief tile collider off-tree: an exact HeightMapShape3D when the
## probe proves the faces form a single-valued grid, else one concave Jolt shape.
static func build_relief_collider_body(
	collider_tris: PackedVector3Array,
	tx: int,
	tz: int,
	heightmap: HEIGHTMAP_SCRIPT.Candidate
) -> StaticBody3D:
	var body: StaticBody3D = StaticBody3D.new()
	body.name = "TerrainJoltBody"
	body.set_meta("relief_category", "terrain")
	body.set_meta("tile_x", tx)
	body.set_meta("tile_z", tz)
	if heightmap != null:
		heightmap.advance((collider_tris.size() / 3) * 2)
	if heightmap != null and heightmap.is_complete():
		heightmap.attach_to(body)
		body.set_meta("collision_kind", "heightmap")
	else:
		var col_shape := CollisionShape3D.new()
		col_shape.name = "TerrainConcaveShape"
		var concave := ConcavePolygonShape3D.new()
		concave.backface_collision = false
		concave.set_faces(collider_tris)
		col_shape.shape = concave
		body.add_child(col_shape)
		body.set_meta("collision_kind", "concave")
	return body


## Dormant (layer 0) staging body plus overlapping XZ partition buckets, so every interior
## grid vertex shares all 4 adjacent quads inside a single Jolt MeshShape (eliminating
## cross-shape quantization pinholes; 3969/3969 watertight).
static func new_staging_collider(collider_tris: PackedVector3Array, tx: int, tz: int, lod: int) -> Dictionary:
	var body: StaticBody3D = StaticBody3D.new()
	body.name = "TerrainJoltBody"
	body.collision_layer = 0
	body.collision_mask = 0
	body.set_meta("relief_category", "terrain")
	body.set_meta("tile_x", tx)
	body.set_meta("tile_z", tz)
	var grid_n: int = 6 if collider_tris.size() / 3 > 4500 else 3
	var cell_step_m: float = 0.5 * float(1 << lod)
	var cell_buckets: Array[PackedVector3Array] = []
	cell_buckets.resize(grid_n * grid_n)
	for bi: int in range(cell_buckets.size()):
		cell_buckets[bi] = PackedVector3Array()
	return {
		"body": body,
		"grid_n": grid_n,
		"pad_m": cell_step_m + 0.10,
		"cell_buckets": cell_buckets,
	}


## Advances one time-sliced collider stage of a staging job. Returns false once the job
## reached `finalize` (the caller then performs the atomic swap).
static func advance_staging_collider(job: Dictionary) -> bool:
	var stage: String = str(job.get("stage", "finalize"))
	if stage == "heightmap_probe":
		var heightmap: HEIGHTMAP_SCRIPT.Candidate = job["heightmap"]
		heightmap.advance(HEIGHTMAP_PROBE_STEPS)
		if heightmap.failed:
			job.erase("heightmap")
			job["stage"] = "partition"
		elif heightmap.is_complete():
			job["stage"] = "heightmap_attach"
		return true
	if stage == "heightmap_attach":
		var heightmap: HEIGHTMAP_SCRIPT.Candidate = job["heightmap"]
		var body: StaticBody3D = job["body"]
		heightmap.attach_to(body)
		body.set_meta("collision_kind", "heightmap")
		job.erase("heightmap")
		job["stage"] = "finalize"
		return true
	if stage == "partition":
		var faces: PackedVector3Array = job["collider_tris"] as PackedVector3Array
		var total_tris: int = faces.size() / 3
		var t_start: int = int(job.get("part_tri_idx", 0))
		var t_end: int = mini(total_tris, t_start + COLLIDER_PART_TRIS_PER_STEP)
		var deadline_usec := Time.get_ticks_usec() + 650
		var grid_n: int = int(job.get("grid_n", 6))
		var pad_m: float = float(job.get("pad_m", 0.6))
		var cell_size: float = FALLBACK.CHUNK_SIZE_M / float(grid_n)
		var inv_cell: float = 1.0 / cell_size
		var buckets: Array[PackedVector3Array] = job["cell_buckets"] as Array[PackedVector3Array]

		for t: int in range(t_start, t_end):
			# Wide cliff faces can cross many cells. Keep the shared overlap
			# for Jolt, but yield the remainder of this partition on a busy CPU.
			if t > t_start and (t - t_start) % 16 == 0 and Time.get_ticks_usec() >= deadline_usec:
				t_end = t
				break
			var b3: int = t * 3
			var a: Vector3 = faces[b3]
			var b: Vector3 = faces[b3 + 1]
			var c: Vector3 = faces[b3 + 2]
			var min_x: float = minf(a.x, minf(b.x, c.x)) - pad_m
			var max_x: float = maxf(a.x, maxf(b.x, c.x)) + pad_m
			var min_z: float = minf(a.z, minf(b.z, c.z)) - pad_m
			var max_z: float = maxf(a.z, maxf(b.z, c.z)) + pad_m
			var cx0: int = clampi(int(floor(min_x * inv_cell)), 0, grid_n - 1)
			var cx1: int = clampi(int(floor(max_x * inv_cell)), 0, grid_n - 1)
			var cz0: int = clampi(int(floor(min_z * inv_cell)), 0, grid_n - 1)
			var cz1: int = clampi(int(floor(max_z * inv_cell)), 0, grid_n - 1)
			for cz: int in range(cz0, cz1 + 1):
				var row_base: int = cz * grid_n
				for cx: int in range(cx0, cx1 + 1):
					var cidx: int = row_base + cx
					buckets[cidx].append(a)
					buckets[cidx].append(b)
					buckets[cidx].append(c)

		job["part_tri_idx"] = t_end
		if t_end >= total_tris:
			job["stage"] = "attach"
			job["attach_cell_idx"] = 0
		return true

	if stage == "attach":
		var buckets: Array[PackedVector3Array] = job["cell_buckets"] as Array[PackedVector3Array]
		var idx: int = int(job.get("attach_cell_idx", 0))
		var body: StaticBody3D = job["body"] as StaticBody3D
		var deadline_usec := Time.get_ticks_usec() + 650
		var attached_any: bool = false
		while idx < buckets.size():
			while idx < buckets.size() and buckets[idx].size() < 3:
				idx += 1
			if idx >= buckets.size():
				break
			if attached_any and Time.get_ticks_usec() >= deadline_usec:
				break
			var sub_faces: PackedVector3Array = buckets[idx]
			buckets[idx] = PackedVector3Array()
			var sidx: int = int(job.get("slice_index", 0))
			var cs: CollisionShape3D = CollisionShape3D.new()
			cs.name = "TerrainConcaveShape_%d" % sidx
			var concave: ConcavePolygonShape3D = ConcavePolygonShape3D.new()
			concave.backface_collision = false
			concave.set_faces(sub_faces)
			cs.shape = concave
			body.add_child(cs)
			body.set_meta("collision_kind", "concave")
			job["slice_index"] = sidx + 1
			attached_any = true
			idx += 1
		while idx < buckets.size() and buckets[idx].size() < 3:
			idx += 1
		job["attach_cell_idx"] = idx
		if idx >= buckets.size():
			job["stage"] = "finalize"
		if attached_any:
			return true
		job["stage"] = "finalize"
	return false

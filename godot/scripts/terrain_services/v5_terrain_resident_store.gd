class_name V5TerrainResidentStore
extends RefCounted

## Single-owner resident tile cache, incremental Jolt collider staging pipeline,
## mesh deduplication cache, atomic tile swap, and off-ring eviction for relief
## streaming (extracted from SeedTerrainStreamer in V5-06).

const RELIEF_TILE_QUEUE_SCRIPT = preload("res://scripts/seed_relief_tile_queue.gd")
const HEIGHTMAP_SCRIPT = preload("res://scripts/seed_terrain_heightmap.gd")
const TILE_JOB_DISPATCHER = preload("res://scripts/terrain_services/tile_job_dispatcher.gd")
const TILE_RESIDENT_CACHE = preload("res://scripts/terrain_services/tile_resident_cache.gd")
const TERRAIN_MESH_UPLOADER = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")
const TERRAIN_COLLISION_SERVICE = preload("res://scripts/terrain_services/terrain_collision_service.gd")
const TERRAIN_DIAGNOSTICS = preload("res://scripts/terrain_services/terrain_diagnostics.gd")
const SEED_GROUND_MATERIAL = preload("res://scripts/seed_ground_material.gd")

const MAX_CACHED_TILE_MESHES: int = 256
const COLLIDER_SLICE_THRESHOLD_TRIS: int = TERRAIN_COLLISION_SERVICE.COLLIDER_SLICE_THRESHOLD_TRIS

var resident_tiles: Dictionary = {}       # "tx,tz" -> Dictionary
var staging_tiles: Dictionary = {}        # "tx,tz" -> Dictionary (incremental Jolt collider staging)
var pending_evictions: Array[String] = []
var mesh_cache: Dictionary = {}           # cache_key -> {mesh, vcount, tri_count, last_used}
var built_mesh_keys: Dictionary = {}      # cache_key -> int (active-cache build count, invariant <= 1)

var cache_hits: int = 0
var cache_misses: int = 0
var duplicate_model_loads: int = 0
var collision_gap_frames: int = 0
var handover_count: int = 0
var refined_swap_count: int = 0
var fallback_v5_tiles: int = 0
var swap_seq: int = 0
var sync_builds: int = 0
var async_commits: int = 0
var atomic_swaps: int = 0
var total_commits: int = 0
var underfoot_missing_count: int = 0
var commit_window: TERRAIN_DIAGNOSTICS.CommitWindow = TERRAIN_DIAGNOSTICS.CommitWindow.new()


static func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.v5.resident_tiles",
		"terrain.v5.staging_tiles",
		"terrain.v5.pending_evictions",
		"terrain.v5.mesh_cache",
		"terrain.v5.swap_counters",
		"terrain.v5.commit_window",
	])


func is_tile_staging(tx: int, tz: int) -> bool:
	return staging_tiles.has(RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz))


func count_staging_breakdown() -> Dictionary:
	var base_staging: int = 0
	var refined_staging: int = 0
	for key: String in staging_tiles:
		var sj: Dictionary = staging_tiles[key]
		if bool(sj.get("refined", false)):
			refined_staging += 1
		else:
			base_staging += 1
	return {"base": base_staging, "refined": refined_staging}


func store_cached_mesh(cache_key: String, amesh: ArrayMesh, vcount: int, tri_count: int, lru_tick: int) -> void:
	cache_misses += 1
	duplicate_model_loads += TILE_RESIDENT_CACHE.store_cached_mesh(
		mesh_cache, built_mesh_keys, cache_key, amesh, vcount, tri_count, lru_tick, MAX_CACHED_TILE_MESHES
	)


func get_or_build_array_mesh(pkt: Dictionary, cache_key: String, material: Material, lru_tick: int) -> Dictionary:
	var digest_str: String = str(pkt.get("digest", ""))
	if not digest_str.is_empty() and mesh_cache.has(cache_key):
		var crec: Dictionary = mesh_cache[cache_key] as Dictionary
		var cmesh: ArrayMesh = crec.get("mesh", null) as ArrayMesh
		if cmesh != null:
			crec["last_used"] = lru_tick
			cache_hits += 1
			return {
				"mesh": cmesh,
				"vertex_count": int(crec.get("vcount", 0)),
				"triangle_count": int(crec.get("tri_count", 0)),
				"cache_hit": true,
			}

	var eff_mat: Material = material if material != null else SEED_GROUND_MATERIAL.shared()
	var built: Dictionary = TERRAIN_MESH_UPLOADER.build_relief_array_mesh(pkt, eff_mat)
	var amesh: ArrayMesh = built["mesh"]
	if amesh == null:
		return {"mesh": null, "vertex_count": 0, "triangle_count": 0, "cache_hit": false}
	var vcount: int = int(built["vertex_count"])
	var tri_count: int = int(built["triangle_count"])
	if not digest_str.is_empty():
		store_cached_mesh(cache_key, amesh, vcount, tri_count, lru_tick)
	return {
		"mesh": amesh,
		"vertex_count": vcount,
		"triangle_count": tri_count,
		"cache_hit": false,
	}


func build_tile_mesh_node(
	pkt: Dictionary,
	tx: int,
	tz: int,
	lod: int,
	pkt_rev: int,
	material: Material,
	lru_tick: int
) -> Dictionary:
	var vcount: int = (pkt.get("positions", PackedVector3Array()) as PackedVector3Array).size()
	var tri_count: int = (pkt.get("indices", PackedInt32Array()) as PackedInt32Array).size() / 3
	var digest_str: String = str(pkt.get("digest", ""))
	var cache_key: String = TERRAIN_MESH_UPLOADER.make_tile_mesh_cache_key(
		tx, tz, lod, pkt_rev, bool(pkt.get("refined", false)), digest_str
	)
	var created: Dictionary = TERRAIN_MESH_UPLOADER.new_relief_tile_node(pkt, tx, tz, lod, pkt_rev)
	var tile_node: Node3D = created["tile_node"] as Node3D
	var mesh_inst: MeshInstance3D = created["mesh_inst"] as MeshInstance3D

	var cache_hit: bool = false
	if not digest_str.is_empty() and mesh_cache.has(cache_key):
		var crec: Dictionary = mesh_cache[cache_key] as Dictionary
		var cmesh: ArrayMesh = crec.get("mesh", null) as ArrayMesh
		if cmesh != null:
			crec["last_used"] = lru_tick
			mesh_inst.mesh = cmesh
			vcount = int(crec.get("vcount", vcount))
			tri_count = int(crec.get("tri_count", tri_count))
			cache_hits += 1
			cache_hit = true

	if not cache_hit:
		var eff_mat: Material = material if material != null else SEED_GROUND_MATERIAL.shared()
		var amesh: ArrayMesh = TERRAIN_MESH_UPLOADER.build_relief_array_mesh(pkt, eff_mat)["mesh"]
		if amesh != null:
			mesh_inst.mesh = amesh
			if not digest_str.is_empty():
				store_cached_mesh(cache_key, amesh, vcount, tri_count, lru_tick)

	tile_node.add_child(mesh_inst)

	return {
		"tile_node": tile_node,
		"mesh_inst": mesh_inst,
		"vertex_count": vcount,
		"triangle_count": tri_count,
		"cache_hit": cache_hit,
		"cache_key": cache_key,
	}


func begin_staging_tile(host, pkt: Dictionary, nl_sig: String, is_urgent: bool) -> bool:
	if host._v5_staging_root == null or not is_instance_valid(host._v5_staging_root):
		return install_tile_atomic(host, pkt, nl_sig, false)
	if not bool(pkt.get("ok", false)):
		return false

	var tx: int = int(pkt.get("tile_x", 0))
	var tz: int = int(pkt.get("tile_z", 0))
	var lod: int = clampi(int(pkt.get("lod", 1)), 0, 3)
	var rev_d: Dictionary = pkt.get("revision", {}) as Dictionary
	var pkt_rev: int = int(rev_d.get("terrain_edit_revision", host._v5_revision))
	if pkt_rev < host._v5_revision:
		if host._v5_queue != null:
			host._v5_queue.add_dropped_stale(1)
		return false

	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
	if staging_tiles.has(tkey):
		abort_staging_job(tkey, false, host._v5_queue, host._refinement_ctrl.scheduler)

	var eff_mat: Material = host._terrain_material if host._terrain_material != null else SEED_GROUND_MATERIAL.shared()
	var built: Dictionary = build_tile_mesh_node(pkt, tx, tz, lod, pkt_rev, eff_mat, host._lru_tick)
	var tile_node: Node3D = built["tile_node"] as Node3D
	var mesh_inst: MeshInstance3D = built["mesh_inst"] as MeshInstance3D
	swap_seq += 1
	tile_node.name = "_StagingReliefTile_%d_%d_%d" % [swap_seq, tx, tz]
	mesh_inst.visible = false

	var collider_tris: PackedVector3Array = pkt.get("collider_tris", PackedVector3Array()) as PackedVector3Array
	var col_tris: int = collider_tris.size() / 3
	var heightmap: HEIGHTMAP_SCRIPT.Candidate = host._heightmap_candidate(collider_tris, tx, tz)
	var staging: Dictionary = TERRAIN_COLLISION_SERVICE.new_staging_collider(collider_tris, tx, tz, lod)
	var body: StaticBody3D = staging["body"] as StaticBody3D
	tile_node.add_child(body)
	host._v5_staging_root.add_child(tile_node)

	staging_tiles[tkey] = {
		"key": tkey,
		"tile_x": tx,
		"tile_z": tz,
		"lod": lod,
		"revision": pkt_rev,
		"neighbor_sig": nl_sig,
		"digest": str(pkt.get("digest", "")),
		"schema_version": int(pkt.get("schema_version", 5)),
		"refined": bool(pkt.get("refined", false)),
		"finest_voxel_size_m": float(pkt.get("finest_voxel_size_m", 0.5 * float(1 << lod))),
		"max_walkable_deviation_m": float(pkt.get("max_walkable_deviation_m", 0.0)),
		"quality_tier": str(pkt.get("quality_tier", host._quality_tier)),
		"urgent": is_urgent,
		"tile_node": tile_node,
		"mesh_inst": mesh_inst,
		"body": body,
		"collider_tris": collider_tris,
		"heightmap": heightmap,
		"stage": "heightmap_probe" if heightmap != null else "partition",
		"grid_n": staging["grid_n"],
		"pad_m": staging["pad_m"],
		"cell_buckets": staging["cell_buckets"],
		"part_tri_idx": 0,
		"attach_cell_idx": 0,
		"slice_index": 0,
		"vertex_count": int(built["vertex_count"]),
		"triangle_count": int(built["triangle_count"]),
		"collider_triangle_count": col_tris,
		"est_bytes": RELIEF_TILE_QUEUE_SCRIPT.estimate_packet_bytes(pkt),
	}
	if host._v5_queue != null:
		host._v5_queue.mark_staging(tx, tz, lod, pkt_rev, nl_sig)
	return true


func step_staging_job(host, tkey: String) -> Dictionary:
	if not staging_tiles.has(tkey):
		return {"advanced": false, "finalized": false}
	var job: Dictionary = staging_tiles[tkey] as Dictionary
	if int(job.get("revision", 0)) < host._v5_revision:
		abort_staging_job(tkey, true, host._v5_queue, host._refinement_ctrl.scheduler)
		return {"advanced": false, "finalized": false}
	if TERRAIN_COLLISION_SERVICE.advance_staging_collider(job):
		return {"advanced": true, "finalized": false}

	# All overlapping spatial cells compiled inside Jolt! Atomically swap into _v5_tiles_root (~0.06 ms)
	var ok_fin: bool = finalize_staging_job(host, tkey)
	return {"advanced": ok_fin, "finalized": ok_fin}


func finalize_staging_job(host, tkey: String) -> bool:
	if not staging_tiles.has(tkey):
		return false
	var job: Dictionary = staging_tiles[tkey] as Dictionary
	staging_tiles.erase(tkey)
	if host._v5_queue != null:
		host._v5_queue.clear_staging_key(tkey)

	var tile_node: Node3D = job.get("tile_node", null) as Node3D
	var mesh_inst: MeshInstance3D = job.get("mesh_inst", null) as MeshInstance3D
	var body: StaticBody3D = job.get("body", null) as StaticBody3D
	if host._v5_tiles_root == null or not is_instance_valid(host._v5_tiles_root) or tile_node == null or not is_instance_valid(tile_node):
		if tile_node != null and is_instance_valid(tile_node):
			if tile_node.get_parent() != null:
				tile_node.get_parent().remove_child(tile_node)
			tile_node.free()
		return false

	var tx: int = int(job["tile_x"])
	var tz: int = int(job["tile_z"])
	var lod: int = int(job["lod"])
	var pkt_rev: int = int(job["revision"])
	var nl_sig: String = str(job["neighbor_sig"])
	var require_in_tree: bool = host.is_inside_tree()

	# Check existing resident tile BEFORE mounting; NEVER drop live collision for an inactive replacement!
	var old_node: Node = null
	var old_name: String = ""
	var old_had_collider: bool = false
	if resident_tiles.has(tkey):
		var old_rec: Dictionary = resident_tiles[tkey] as Dictionary
		var old_body: StaticBody3D = old_rec.get("body", null) as StaticBody3D
		old_had_collider = (
			bool(old_rec.get("has_physics", false))
			and int(old_rec.get("collider_triangle_count", 0)) > 0
			and TERRAIN_COLLISION_SERVICE.is_body_collider_active(old_body, require_in_tree)
		)
		var old_n_v: Variant = old_rec.get("node", null)
		if old_n_v is Node and is_instance_valid(old_n_v):
			old_node = old_n_v as Node
			old_name = old_node.name
			swap_seq += 1
			old_node.name = "_RetiringReliefTile_%d_%d_%d" % [swap_seq, tx, tz]

	# Move fully compiled tile from _v5_staging_root -> _v5_tiles_root and activate (~0.06 ms)
	if tile_node.get_parent() != null:
		tile_node.get_parent().remove_child(tile_node)
	tile_node.name = "TerrainChunk_%d_%d" % [tx, tz]
	if mesh_inst != null and is_instance_valid(mesh_inst):
		mesh_inst.visible = true
	if body != null and is_instance_valid(body):
		body.collision_layer = 1
		body.collision_mask = 1
	host._v5_tiles_root.add_child(tile_node)

	var new_collider_ready: bool = TERRAIN_COLLISION_SERVICE.is_body_collider_active(body, require_in_tree)
	if old_node != null and old_had_collider and not new_collider_ready:
		# Atomic safety abort: preserve old live collider rather than introducing a collision-missing frame!
		if tile_node.get_parent() != null:
			tile_node.get_parent().remove_child(tile_node)
		tile_node.free()
		old_node.name = old_name
		if host._refinement_ctrl.scheduler != null:
			host._refinement_ctrl.scheduler.record_staging_aborted(tkey, "collider_handoff_aborted")
		job.clear()
		return false

	if resident_tiles.has(tkey):
		(resident_tiles[tkey] as Dictionary).clear()

	var vcount: int = int(job["vertex_count"])
	var tri_count: int = int(job["triangle_count"])
	var col_tri_count: int = int(job["collider_triangle_count"])
	var est_bytes: int = int(job["est_bytes"])
	var is_refined_job: bool = bool(job.get("refined", false))
	var finest_vox_m: float = float(job.get("finest_voxel_size_m", 0.5 * float(1 << lod)))

	resident_tiles[tkey] = {
		"key": tkey,
		"tile_x": tx,
		"tile_z": tz,
		"lod": lod,
		"revision": pkt_rev,
		"neighbor_sig": nl_sig,
		"digest": str(job.get("digest", "")),
		"schema_version": int(job.get("schema_version", 5)),
		"refined": is_refined_job,
		"finest_voxel_size_m": finest_vox_m,
		"max_walkable_deviation_m": float(job.get("max_walkable_deviation_m", 0.0)),
		"quality_tier": str(job.get("quality_tier", host._quality_tier)),
		"node": tile_node,
		"mesh_inst": mesh_inst,
		"body": body,
		"has_physics": body != null,
		"vertex_count": vcount,
		"triangle_count": tri_count,
		"collider_triangle_count": col_tri_count,
		"collider_tris": job["collider_tris"],
		"est_bytes": est_bytes,
		"is_sync": false,
	}
	if host._v5_queue != null:
		host._v5_queue.register_resident(tx, tz, lod, pkt_rev, nl_sig, tri_count, est_bytes, host._lru_tick)
	total_commits += 1
	if host._refinement_ctrl.scheduler != null:
		host._refinement_ctrl.scheduler.record_staging_finalized(tkey, is_refined_job, finest_vox_m, tri_count)
	host._set_v5_near_coverage(tx, tz, mesh_inst)

	# Free retired tile ONLY AFTER the new tile + full Jolt collider are active in _v5_tiles_root!
	if old_node != null and is_instance_valid(old_node):
		if old_node.get_parent() != null:
			old_node.get_parent().remove_child(old_node)
		old_node.free()
		atomic_swaps += 1
		handover_count += 1
		if is_refined_job:
			refined_swap_count += 1

	host._reground_resident_habitat(tx, tz)
	job.clear()
	return true


func abort_staging_job(tkey: String, count_stale: bool, queue, scheduler) -> void:
	if not staging_tiles.has(tkey):
		return
	var job: Dictionary = staging_tiles[tkey] as Dictionary
	staging_tiles.erase(tkey)
	if queue != null:
		queue.clear_staging_key(tkey)
		if count_stale:
			queue.add_dropped_stale(1)
	if scheduler != null and bool(job.get("refined", false)):
		scheduler.record_staging_aborted(tkey, "staging_aborted_stale" if count_stale else "staging_aborted")
	var tnode_v: Variant = job.get("tile_node", null)
	if tnode_v is Node and is_instance_valid(tnode_v):
		var tnode: Node = tnode_v as Node
		if tnode.get_parent() != null:
			tnode.get_parent().remove_child(tnode)
		tnode.free()
	job.clear()


func purge_stale_staging_jobs(revision: int, queue, scheduler) -> int:
	var stale_keys: Array[String] = []
	for k_v: Variant in staging_tiles.keys():
		var job: Dictionary = staging_tiles[k_v] as Dictionary
		if int(job.get("revision", 0)) < revision:
			stale_keys.append(str(k_v))
	for k: String in stale_keys:
		abort_staging_job(k, true, queue, scheduler)
	return stale_keys.size()


func prune_distant_staging_jobs(
	focus_tile: Vector2i,
	max_radius_tiles: int,
	destination_key: String,
	queue,
	scheduler
) -> void:
	var max_r_sq: int = max_radius_tiles * max_radius_tiles
	var drop_keys: Array[String] = []
	for k_v: Variant in staging_tiles.keys():
		if str(k_v) == destination_key:
			continue
		var job: Dictionary = staging_tiles[k_v] as Dictionary
		var dx: int = int(job["tile_x"]) - focus_tile.x
		var dz: int = int(job["tile_z"]) - focus_tile.y
		if dx * dx + dz * dz > max_r_sq:
			drop_keys.append(str(k_v))
	for k: String in drop_keys:
		abort_staging_job(k, false, queue, scheduler)


## Builds replacement tile ArrayMesh (with ARRAY_CUSTOM0 & ARRAY_CUSTOM1 RGBA_FLOAT) +
## StaticBody3D/ConcavePolygonShape3D strictly OFF-TREE, mounts it into `_v5_tiles_root`,
## and ONLY THEN frees the retired tile node -> ZERO momentary holes (`underfoot_missing_count == 0`).
func install_tile_atomic(host, pkt: Dictionary, nl_sig: String, is_sync: bool) -> bool:
	if host._v5_tiles_root == null or not is_instance_valid(host._v5_tiles_root):
		return false
	if not bool(pkt.get("ok", false)):
		return false

	var tx: int = int(pkt.get("tile_x", 0))
	var tz: int = int(pkt.get("tile_z", 0))
	var lod: int = clampi(int(pkt.get("lod", 1)), 0, 3)
	var rev_d: Dictionary = pkt.get("revision", {}) as Dictionary
	var pkt_rev: int = int(rev_d.get("terrain_edit_revision", host._v5_revision))
	if pkt_rev < host._v5_revision:
		if host._v5_queue != null:
			host._v5_queue.add_dropped_stale(1)
		return false

	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
	if staging_tiles.has(tkey):
		abort_staging_job(tkey, false, host._v5_queue, host._refinement_ctrl.scheduler)

	var collider_tris: PackedVector3Array = pkt.get("collider_tris", PackedVector3Array()) as PackedVector3Array
	var col_tri_count: int = collider_tris.size() / 3

	# Phase 1: Construct the ArrayMesh and physics shape off-tree.
	var eff_mat: Material = host._terrain_material if host._terrain_material != null else SEED_GROUND_MATERIAL.shared()
	var built: Dictionary = build_tile_mesh_node(pkt, tx, tz, lod, pkt_rev, eff_mat, host._lru_tick)
	var tile_node: Node3D = built["tile_node"] as Node3D
	var mesh_inst: MeshInstance3D = built["mesh_inst"] as MeshInstance3D
	var vcount: int = int(built["vertex_count"])
	var tri_count: int = int(built["triangle_count"])

	var body: StaticBody3D = null
	if collider_tris.size() >= 3:
		body = TERRAIN_COLLISION_SERVICE.build_relief_collider_body(
			collider_tris, tx, tz, host._heightmap_candidate(collider_tris, tx, tz)
		)
		tile_node.add_child(body)

	var require_in_tree: bool = host.is_inside_tree()

	# Phase 2: Atomic swap! Mount new tile BEFORE removing or freeing any existing tile!
	var old_node: Node = null
	var old_name: String = ""
	var old_had_collider: bool = false
	if resident_tiles.has(tkey):
		var old_rec: Dictionary = resident_tiles[tkey] as Dictionary
		var old_body: StaticBody3D = old_rec.get("body", null) as StaticBody3D
		old_had_collider = (
			bool(old_rec.get("has_physics", false))
			and int(old_rec.get("collider_triangle_count", 0)) > 0
			and TERRAIN_COLLISION_SERVICE.is_body_collider_active(old_body, require_in_tree)
		)
		var old_n_v: Variant = old_rec.get("node", null)
		if old_n_v is Node and is_instance_valid(old_n_v):
			old_node = old_n_v as Node
			old_name = old_node.name
			swap_seq += 1
			old_node.name = "_RetiringReliefTile_%d_%d_%d" % [swap_seq, tx, tz]

	host._v5_tiles_root.add_child(tile_node)

	if old_node != null and old_had_collider and not TERRAIN_COLLISION_SERVICE.is_body_collider_active(body, require_in_tree):
		# Atomic safety abort: keep old live collider intact rather than dropping collision!
		if tile_node.get_parent() != null:
			tile_node.get_parent().remove_child(tile_node)
		tile_node.free()
		old_node.name = old_name
		return false

	if resident_tiles.has(tkey):
		(resident_tiles[tkey] as Dictionary).clear()

	var est_bytes: int = RELIEF_TILE_QUEUE_SCRIPT.estimate_packet_bytes(pkt)
	var is_refined_pkt: bool = bool(pkt.get("refined", false))
	resident_tiles[tkey] = {
		"key": tkey,
		"tile_x": tx,
		"tile_z": tz,
		"lod": lod,
		"revision": pkt_rev,
		"neighbor_sig": nl_sig,
		"digest": str(pkt.get("digest", "")),
		"schema_version": int(pkt.get("schema_version", 5)),
		"refined": is_refined_pkt,
		"finest_voxel_size_m": float(pkt.get("finest_voxel_size_m", 0.5 * float(1 << lod))),
		"max_walkable_deviation_m": float(pkt.get("max_walkable_deviation_m", 0.0)),
		"quality_tier": str(pkt.get("quality_tier", host._quality_tier)),
		"node": tile_node,
		"mesh_inst": mesh_inst,
		"body": body,
		"has_physics": body != null,
		"vertex_count": vcount,
		"triangle_count": tri_count,
		"collider_triangle_count": col_tri_count,
		"collider_tris": collider_tris,
		"est_bytes": est_bytes,
		"is_sync": is_sync,
	}
	if host._v5_queue != null:
		host._v5_queue.register_resident(tx, tz, lod, pkt_rev, nl_sig, tri_count, est_bytes, host._lru_tick)
	total_commits += 1
	host._set_v5_near_coverage(tx, tz, mesh_inst)

	# Phase 3: Free retired tile ONLY AFTER the new tile + collider are live in the scene tree
	if old_node != null and is_instance_valid(old_node):
		if old_node.get_parent() != null:
			old_node.get_parent().remove_child(old_node)
		old_node.free()
		atomic_swaps += 1
		handover_count += 1
		if is_refined_pkt:
			refined_swap_count += 1

	host._reground_resident_habitat(tx, tz)
	return true


func install_tile_packet_compat(host, pkt: Dictionary, allow_staged: bool = false) -> Dictionary:
	if not host._relief_v5_active or host._v5_tiles_root == null or not is_instance_valid(host._v5_tiles_root):
		return {
			"ok": false,
			"error": "relief_streamer_not_configured",
			"collision_gap_frames": collision_gap_frames,
			"duplicate_model_loads": duplicate_model_loads,
		}
	if not bool(pkt.get("ok", false)):
		return {
			"ok": false,
			"error": str(pkt.get("error", "invalid_tile_packet")),
			"collision_gap_frames": collision_gap_frames,
			"duplicate_model_loads": duplicate_model_loads,
		}

	var t0_usec: int = Time.get_ticks_usec()
	var tx: int = int(pkt.get("tile_x", 0))
	var tz: int = int(pkt.get("tile_z", 0))
	var lod: int = clampi(int(pkt.get("lod", 1)), 0, 3)
	var schema_ver: int = int(pkt.get("schema_version", 5))
	var is_v6_refined: bool = (schema_ver >= 6 and bool(pkt.get("refined", false)))
	var fallback_v5: bool = (schema_ver < 6) or bool(pkt.get("fallback_used", false))
	var rev_d: Dictionary = pkt.get("revision", {}) as Dictionary if (pkt.get("revision", null) is Dictionary) else {}
	var pkt_rev: int = int(rev_d.get("terrain_edit_revision", host._v5_revision))
	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
	var nl_sig: String = RELIEF_TILE_QUEUE_SCRIPT.neighbor_lods_signature([lod, lod, lod, lod])
	var digest_str: String = str(pkt.get("digest", ""))
	var cache_key: String = TERRAIN_MESH_UPLOADER.make_tile_mesh_cache_key(tx, tz, lod, pkt_rev, is_v6_refined, digest_str)
	var col_v: Variant = pkt.get("collider_tris", PackedVector3Array())
	var col_tris: int = (col_v as PackedVector3Array).size() / 3 if (col_v is PackedVector3Array) else 0

	var cache_hit: bool = false
	var installed: bool = false
	var staged: bool = false

	# Zero-gap fast path: when upgrading/switching a resident tile whose authoritative multi-span
	# collider is bit-for-bit identical (same LOD, same revision, same collider faces,
	# live active StaticBody3D already in tree), swap ONLY the cached ArrayMesh in-place (~0.1ms,
	# literally zero collider detachment!).
	if resident_tiles.has(tkey):
		var rec: Dictionary = resident_tiles[tkey] as Dictionary
		var existing_body: StaticBody3D = rec.get("body", null) as StaticBody3D
		var existing_mi: MeshInstance3D = rec.get("mesh_inst", null) as MeshInstance3D
		var existing_node: Node3D = rec.get("node", null) as Node3D
		var same_collider: bool = (
			int(rec.get("lod", -1)) == lod
			and int(rec.get("revision", -1)) == pkt_rev
			and int(rec.get("collider_triangle_count", -1)) == col_tris
			and rec.get("collider_tris", null) == col_v
			and TERRAIN_COLLISION_SERVICE.is_body_collider_active(existing_body, host.is_inside_tree())
			and existing_mi != null
			and is_instance_valid(existing_mi)
			and existing_node != null
			and is_instance_valid(existing_node)
		)
		if same_collider:
			var eff_mat: Material = host._terrain_material if host._terrain_material != null else SEED_GROUND_MATERIAL.shared()
			var mesh_out: Dictionary = get_or_build_array_mesh(pkt, cache_key, eff_mat, host._lru_tick)
			var amesh: ArrayMesh = mesh_out.get("mesh", null) as ArrayMesh
			cache_hit = bool(mesh_out.get("cache_hit", false))
			if amesh != null:
				existing_mi.mesh = amesh
				var new_vcount: int = int(mesh_out.get("vertex_count", 0))
				var new_tris: int = int(mesh_out.get("triangle_count", 0))
				var est_bytes: int = RELIEF_TILE_QUEUE_SCRIPT.estimate_packet_bytes(pkt)
				rec["digest"] = digest_str
				rec["schema_version"] = schema_ver
				rec["refined"] = is_v6_refined
				rec["finest_voxel_size_m"] = float(pkt.get("finest_voxel_size_m", 0.5 * float(1 << lod)))
				rec["max_walkable_deviation_m"] = float(pkt.get("max_walkable_deviation_m", 0.0))
				rec["quality_tier"] = str(pkt.get("quality_tier", host._quality_tier))
				rec["vertex_count"] = new_vcount
				rec["triangle_count"] = new_tris
				rec["est_bytes"] = est_bytes
				existing_node.set_meta("digest", digest_str)
				existing_node.set_meta("schema_version", schema_ver)
				existing_node.set_meta("refined", is_v6_refined)
				existing_node.set_meta("finest_voxel_size_m", rec["finest_voxel_size_m"])
				existing_node.set_meta("max_walkable_deviation_m", rec["max_walkable_deviation_m"])
				if host._v5_queue != null:
					host._v5_queue.register_resident(tx, tz, lod, pkt_rev, nl_sig, new_tris, est_bytes, host._lru_tick)
				total_commits += 1
				atomic_swaps += 1
				handover_count += 1
				if is_v6_refined:
					refined_swap_count += 1
				host._set_v5_near_coverage(tx, tz, existing_mi)
				installed = true

	if not installed:
		var before_hits: int = cache_hits
		if allow_staged and col_tris > COLLIDER_SLICE_THRESHOLD_TRIS and host._v5_staging_root != null and is_instance_valid(host._v5_staging_root):
			installed = begin_staging_tile(host, pkt, nl_sig, true)
			staged = installed
		else:
			installed = install_tile_atomic(host, pkt, nl_sig, true)
		cache_hit = (cache_hits > before_hits)

	var commit_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	commit_window.record(commit_ms)
	if host._v5_queue != null and installed and (staged or col_tris <= COLLIDER_SLICE_THRESHOLD_TRIS):
		host._v5_queue.record_commit_duration_ms(commit_ms)
	if fallback_v5 and installed and not is_v6_refined:
		fallback_v5_tiles += 1

	return {
		"ok": installed,
		"tile_x": tx,
		"tile_z": tz,
		"lod": lod,
		"schema_version": schema_ver,
		"refined": is_v6_refined,
		"staged": staged,
		"fallback_v5_used": fallback_v5,
		"cache_hit": cache_hit,
		"commit_ms": commit_ms,
		"collision_gap_frames": collision_gap_frames,
		"duplicate_model_loads": duplicate_model_loads,
	}


func pump_staging_budget(host, focus_pos: Vector3, max_commit_ms: float = 2.0) -> Dictionary:
	if not host._relief_v5_active or host._v5_queue == null:
		return {"ok": false, "advanced": 0, "finalized": 0, "staging_remaining": 0, "commit_ms": 0.0}
	var focus_tile: Vector2i = host.world_to_chunk(focus_pos)
	var t0_usec: int = Time.get_ticks_usec()
	var work_units: int = 0
	var finalized: int = 0
	while not staging_tiles.is_empty():
		var best_sk: String = TILE_JOB_DISPATCHER.pick_best_staging_key(staging_tiles, focus_tile)
		if best_sk.is_empty():
			break
		var sjob: Dictionary = staging_tiles[best_sk] as Dictionary
		var est_ms: float = TERRAIN_COLLISION_SERVICE.estimate_staging_step_ms(sjob)
		if not host._v5_queue.should_continue_commit(t0_usec, max_commit_ms, work_units, bool(sjob.get("urgent", false)), est_ms):
			break
		var out: Dictionary = step_staging_job(host, best_sk)
		if not bool(out.get("advanced", false)):
			break
		work_units += 1
		if bool(out.get("finalized", false)):
			finalized += 1
	var elapsed_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	if work_units > 0:
		commit_window.record(elapsed_ms)
		host._v5_queue.record_commit_duration_ms(elapsed_ms)
	return {
		"ok": true,
		"advanced": work_units,
		"finalized": finalized,
		"staging_remaining": staging_tiles.size(),
		"commit_ms": elapsed_ms,
		"collision_gap_frames": collision_gap_frames,
	}


func evict_tile(host, tkey: String, count_stat: bool = true) -> bool:
	if staging_tiles.has(tkey):
		abort_staging_job(tkey, false, host._v5_queue, host._refinement_ctrl.scheduler)
	if not resident_tiles.has(tkey):
		return false
	var rec: Dictionary = resident_tiles[tkey] as Dictionary
	var tx: int = int(rec.get("tile_x", 0))
	var tz: int = int(rec.get("tile_z", 0))
	var tnode_v: Variant = rec.get("node", null)
	resident_tiles.erase(tkey)
	host._set_v5_near_coverage(tx, tz, null)
	host._habitat_ctrl.on_terrain_tile_evicted(tx, tz, host._readiness_tracker)
	if host._v5_queue != null:
		host._v5_queue.unregister_resident_key(tkey, count_stat)
	if host._refinement_ctrl.scheduler != null:
		host._refinement_ctrl.scheduler.clear_tile_tracking(tkey)
	if tnode_v is Node and is_instance_valid(tnode_v):
		var tnode: Node = tnode_v as Node
		if tnode.get_parent() != null:
			tnode.get_parent().remove_child(tnode)
		tnode.free()
	rec.clear()
	return true


func collect_relief_eviction_keys(
	focus_tile: Vector2i,
	outer_r: int,
	keep_r: int,
	need_underfoot_key: String,
	destination_key: String,
	previous_focus_tile: Vector2i,
	queue,
	v6_enabled: bool,
	v6_total_tri_budget: int
) -> Array[String]:
	var protected_evict: Dictionary = {need_underfoot_key: true}
	if not destination_key.is_empty():
		protected_evict[destination_key] = true

	var evict_keys: Array[String] = queue.collect_eviction_keys(
		focus_tile,
		outer_r,
		keep_r,
		protected_evict
	)
	var evict_set: Dictionary = {}
	for ek0: String in evict_keys:
		evict_set[ek0] = true

	# Also reclaim off-focus refined tiles & excess hysteresis tiles strictly outside `outer_r`
	# so moving between distant viewpoints immediately frees triangle budget for the new camera.
	if v6_enabled:
		var projected_tris_ev: int = queue.get_total_terrain_tris()
		var off_ring_candidates: Array[Dictionary] = []
		for rk_v: Variant in resident_tiles.keys():
			var rk: String = str(rk_v)
			if evict_set.has(rk) or protected_evict.has(rk):
				continue
			var rrec: Dictionary = resident_tiles[rk] as Dictionary
			var rtx: int = int(rrec.get("tile_x", 0))
			var rtz: int = int(rrec.get("tile_z", 0))
			var rdx: int = rtx - focus_tile.x
			var rdz: int = rtz - focus_tile.y
			if absi(rdx) <= 1 and absi(rdz) <= 1:
				continue
			var rd2: int = rdx * rdx + rdz * rdz
			if rd2 > outer_r * outer_r:
				if bool(rrec.get("refined", false)):
					evict_keys.append(rk)
					evict_set[rk] = true
					projected_tris_ev = maxi(0, projected_tris_ev - int(rrec.get("triangle_count", 0)))
				else:
					off_ring_candidates.append({
						"key": rk,
						"d2": rd2,
						"tris": int(rrec.get("triangle_count", 0)),
					})
		var soft_tri_cap: int = int(float(v6_total_tri_budget) * 0.72)
		if projected_tris_ev > soft_tri_cap and not off_ring_candidates.is_empty():
			off_ring_candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
				var da: int = int(a["d2"])
				var db: int = int(b["d2"])
				if da != db:
					return da > db
				return str(a["key"]) < str(b["key"])
			)
			for oc: Dictionary in off_ring_candidates:
				if projected_tris_ev <= soft_tri_cap:
					break
				var okey: String = str(oc["key"])
				evict_keys.append(okey)
				evict_set[okey] = true
				projected_tris_ev = maxi(0, projected_tris_ev - int(oc["tris"]))

	# Release the previous exact support first when a jump leaves its keep ring.
	# Other stale tiles still retire in bounded batches.
	if previous_focus_tile != focus_tile:
		var departed_key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(previous_focus_tile.x, previous_focus_tile.y)
		var departed_idx: int = evict_keys.find(departed_key)
		if departed_idx >= 0:
			evict_keys.remove_at(departed_idx)
			evict_keys.append(departed_key)
	return evict_keys


func verify_underfoot_resident(focus_tile: Vector2i, require_in_tree: bool) -> bool:
	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(focus_tile.x, focus_tile.y)
	if not resident_tiles.has(tkey):
		return false
	var rec: Dictionary = resident_tiles[tkey] as Dictionary
	var tnode: Node3D = rec.get("node", null) as Node3D
	if tnode == null or not is_instance_valid(tnode):
		return false
	if require_in_tree and not tnode.is_inside_tree():
		return false
	var mi: MeshInstance3D = rec.get("mesh_inst", null) as MeshInstance3D
	if mi == null or not is_instance_valid(mi) or mi.mesh == null or mi.mesh.get_surface_count() == 0:
		return false
	var body: StaticBody3D = rec.get("body", null) as StaticBody3D
	return TERRAIN_COLLISION_SERVICE.is_body_collider_active(body, require_in_tree)


func clear_all(queue, scheduler) -> void:
	# Free every active staging job cleanly (0 orphan nodes, 0 physics leaks)
	var staging_keys: Array = staging_tiles.keys()
	for sk_v: Variant in staging_keys:
		abort_staging_job(str(sk_v), false, queue, scheduler)
	staging_tiles.clear()

	# Free every resident v0.5 tile node cleanly (0 orphan nodes, 0 physics leaks)
	for tkey_v: Variant in resident_tiles.keys():
		var rec: Dictionary = resident_tiles[tkey_v] as Dictionary
		var tnode_v: Variant = rec.get("node", null)
		if tnode_v is Node and is_instance_valid(tnode_v):
			var tnode: Node = tnode_v as Node
			if tnode.get_parent() != null:
				tnode.get_parent().remove_child(tnode)
			tnode.free()
		rec.clear()
	resident_tiles.clear()

	pending_evictions.clear()
	underfoot_missing_count = 0
	swap_seq = 0
	sync_builds = 0
	async_commits = 0
	atomic_swaps = 0
	total_commits = 0
	clear_v6_metrics()


func clear_v6_metrics() -> void:
	mesh_cache.clear()
	built_mesh_keys.clear()
	commit_window.clear()
	cache_hits = 0
	cache_misses = 0
	duplicate_model_loads = 0
	collision_gap_frames = 0
	handover_count = 0
	refined_swap_count = 0
	fallback_v5_tiles = 0

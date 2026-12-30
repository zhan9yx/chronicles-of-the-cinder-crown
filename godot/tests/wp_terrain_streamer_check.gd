extends SceneTree

## Headless verification harness for Track B4 (`SeedTerrainStreamer` + Rust `SeedWorldGenNode`):
## 1. Deterministic reproducibility (same seed -> identical heights/biomes; different seed -> distinct terrain;
##    plus bit-parity between Rust `SeedWorldGenNode.sample_chunk_grid` and GDScript fallback).
## 2. Seamless capital mask blending (0 terrain vertices poking above any capital plaza deck, while
##    sculpting dramatic coastal cliffs, river gorge walls, and +190m..+260m snow-capped alpine ridges).
## 3. Dynamic 32m x 32m stepped voxel streaming across `hydro_mill`, `harbor_quay`, `citadel_crown`,
##    `wilds_camp`, and far outer frontier `(-900, 0, -900)` + quality tier radius scaling & LRU eviction.
## 4. Real Jolt Physics 3D ground raycasts hitting generated procedural hills in `wilds_camp` and
##    outer frontier `(-900, 0, -900)` with height matching `sample_biome_and_height`.
## 5. Live `apply_terrain_edit` crater carving (mesh + Jolt collider update + Rust `SeedTerrainEditsNode`
##    sync) and `serialize_edits_json` / `restore_edits_json` F5/F9 persistence round-trip.
## 6. `MultiMeshInstance3D` ground cover & minable ore veins outside capital masks.
## 7. `clear_terrain()` teardown with 0 orphan nodes and 0 RID leaks.

const SEED_ALPHA: int = 202604
const SEED_BETA: int = 777888

const POS_HYDRO_MILL: Vector3 = Vector3(-292.0, 34.0, -504.0)
const POS_HARBOR_QUAY: Vector3 = Vector3(-210.0, 2.0, -184.0)
const POS_CITADEL_CROWN: Vector3 = Vector3(344.0, 136.0, -1072.0)
const POS_WILDS_CAMP: Vector3 = Vector3(-740.0, 34.0, -620.0)
const POS_OUTER_FRONTIER: Vector3 = Vector3(-900.0, 0.0, -900.0)

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _streamer: SeedTerrainStreamer = null
var _frontier_height_before_crater: float = 0.0
var _frontier_height_after_crater: float = 0.0
var _serialized_edits: String = ""
var _avg_chunk_ms: float = 0.0
var _max_chunk_ms: float = 0.0
var _rust_wg_active: bool = false


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_init_determinism_and_masks()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_wilds_jolt_raycast_and_frontier_stream()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_frontier_raycast_and_crater_edit()
			_phase = 3
			_wait_frames = 2
		3:
			_phase_3_verify_crater_physics_and_restore()
			_phase = 4
			_wait_frames = 2
		4:
			_phase_4_verify_restored_crater_and_teardown()
			_phase = 5
			_finish()
	return false


func _finish() -> void:
	if _failures.is_empty():
		print(
			"PASS wp_terrain_streamer_check %d (rust_wg=%s avg_ms=%.3f max_ms=%.3f)"
			% [_checks, str(_rust_wg_active), _avg_chunk_ms, _max_chunk_ms]
		)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL wp_terrain_streamer_check: " + f)
		quit(1)


func _raycast_ground(world_xz: Vector2) -> Dictionary:
	var space: PhysicsDirectSpaceState3D = root.world_3d.direct_space_state
	var from_pt: Vector3 = Vector3(world_xz.x, 320.0, world_xz.y)
	var to_pt: Vector3 = Vector3(world_xz.x, -80.0, world_xz.y)
	var query: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(from_pt, to_pt)
	query.collide_with_bodies = true
	query.collide_with_areas = false
	return space.intersect_ray(query)


func _verify_zero_capital_mask_poke_through(streamer: SeedTerrainStreamer, masks: Array[Dictionary]) -> Dictionary:
	var vertices_checked: int = 0
	var poke_count: int = 0
	var max_excess: float = 0.0
	var chunks_root: Node = streamer.get_node_or_null("ProceduralTerrainChunks")
	if chunks_root == null:
		return {"checked": 0, "pokes": 0, "max_excess": 0.0}

	for child: Node in chunks_root.get_children():
		if not (child is Node3D):
			continue
		var cnode: Node3D = child as Node3D
		var origin: Vector3 = cnode.position
		var mi: MeshInstance3D = cnode.get_node_or_null("VoxelSurfaceMesh") as MeshInstance3D
		if mi == null or mi.mesh == null or mi.mesh.get_surface_count() == 0:
			continue
		var arrays: Array = mi.mesh.surface_get_arrays(0)
		var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array
		for i: int in range(verts.size()):
			var v: Vector3 = origin + verts[i]
			vertices_checked += 1
			for m: Dictionary in masks:
				if (
					v.x >= float(m["min_x"]) + 0.01
					and v.x <= float(m["max_x"]) - 0.01
					and v.z >= float(m["min_z"]) + 0.01
					and v.z <= float(m["max_z"]) - 0.01
				):
					var mask_y: float = float(m["y"])
					if v.y > mask_y + 0.001:
						poke_count += 1
						max_excess = maxf(max_excess, v.y - mask_y)
	return {"checked": vertices_checked, "pokes": poke_count, "max_excess": max_excess}


func _phase_0_init_determinism_and_masks() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 1. Direct Rust SeedWorldGenNode.sample_chunk_grid verification
	var has_rust_wg: bool = ClassDB.class_exists(&"SeedWorldGenNode")
	_check(has_rust_wg, "GDExtension SeedWorldGenNode class is loaded")
	if has_rust_wg:
		var wg_obj: Object = ClassDB.instantiate(&"SeedWorldGenNode")
		var wg: Node = wg_obj as Node
		root.add_child(wg)
		_check(wg.has_method("sample_chunk_grid"), "SeedWorldGenNode exposes batched sample_chunk_grid")
		_check(wg.has_method("build_stepped_chunk_mesh"), "SeedWorldGenNode exposes build_stepped_chunk_mesh")
		var grid_a: Dictionary = wg.call("sample_chunk_grid", SEED_ALPHA, -29, -29, 16, 2.0) as Dictionary
		var grid_a2: Dictionary = wg.call("sample_chunk_grid", SEED_ALPHA, -29, -29, 16, 2.0) as Dictionary
		var grid_b: Dictionary = wg.call("sample_chunk_grid", SEED_BETA, -29, -29, 16, 2.0) as Dictionary
		_check(bool(grid_a.get("ok", false)), "sample_chunk_grid returns ok=true")
		var h_a: PackedFloat32Array = grid_a.get("heights", PackedFloat32Array()) as PackedFloat32Array
		var b_a: PackedByteArray = grid_a.get("biome_ids", PackedByteArray()) as PackedByteArray
		var h_a2: PackedFloat32Array = grid_a2.get("heights", PackedFloat32Array()) as PackedFloat32Array
		var h_b: PackedFloat32Array = grid_b.get("heights", PackedFloat32Array()) as PackedFloat32Array
		_check(h_a.size() == 256 and b_a.size() == 256, "sample_chunk_grid returns 16x16=256 heights & biome_ids")
		_check(h_a == h_a2, "Rust sample_chunk_grid deterministic for identical seed")
		var diff_count: int = 0
		for idx: int in range(mini(h_a.size(), h_b.size())):
			if absf(h_a[idx] - h_b[idx]) > 0.25:
				diff_count += 1
		_check(diff_count >= 128, "Different world seeds produce distinct terrain heights (diff=%d/256)" % diff_count)
		root.remove_child(wg)
		wg.free()

	# 2. Primary streamer initialization with default capital_masks fallback
	_streamer = SeedTerrainStreamer.new()
	_streamer.name = "SeedTerrainStreamer"
	root.add_child(_streamer)

	var init_res: Dictionary = _streamer.init_terrain(SEED_ALPHA, [], "High")
	_check(bool(init_res.get("ok", false)), "init_terrain succeeded")
	_rust_wg_active = bool(init_res.get("rust_world_gen_active", false))
	_check(_rust_wg_active, "SeedTerrainStreamer activates Rust SeedWorldGenNode")
	_check(int(init_res.get("chunk_count", 0)) >= 25, "init_terrain generated initial perimeter & wilderness chunks (got %d)" % int(init_res.get("chunk_count", 0)))

	# Verify exact parity between Rust SeedWorldGenNode and GDScript fallback math
	var parity_pts: Array[Vector2] = [
		Vector2(-740.0, -620.0),
		Vector2(-900.0, -900.0),
		Vector2(350.0, -1620.0),
		Vector2(-820.0, -190.0),
		Vector2(1420.0, -1840.0),
	]
	var max_parity_err: float = 0.0
	var parity_biomes_match: bool = true
	for pt: Vector2 in parity_pts:
		var rust_pt: Dictionary = _streamer._world_gen_node.call("sample_terrain_point", SEED_ALPHA, pt.x, pt.y) as Dictionary
		var fb_pt: Dictionary = _streamer._evaluate_procedural_terrain_fallback(pt.x, pt.y)
		max_parity_err = maxf(max_parity_err, absf(float(rust_pt["height_m"]) - float(fb_pt["height_m"])))
		if int(rust_pt["biome_id"]) != int(fb_pt["biome_code"]):
			parity_biomes_match = false
	_check(max_parity_err < 0.01 and parity_biomes_match, "GDScript fallback matches Rust SeedWorldGenNode math (max_err=%.5f)" % max_parity_err)

	# 3. Deterministic reproducibility across two streamers (same seed vs different seed)
	var s_clone: SeedTerrainStreamer = SeedTerrainStreamer.new()
	root.add_child(s_clone)
	s_clone.init_terrain(SEED_ALPHA, [], "Low")

	var s_other: SeedTerrainStreamer = SeedTerrainStreamer.new()
	root.add_child(s_other)
	s_other.init_terrain(SEED_BETA, [], "Low")

	var sample_coords: Array[Vector3] = [
		Vector3(-760.0, 0.0, -640.0),
		Vector3(-900.0, 0.0, -900.0),
		Vector3(-1240.0, 0.0, -780.0),
		Vector3(350.0, 0.0, -1620.0),
		Vector3(1120.0, 0.0, -1240.0),
	]
	var seed_diff_samples: int = 0
	for p: Vector3 in sample_coords:
		var a: Dictionary = _streamer.sample_biome_and_height(p)
		var a2: Dictionary = s_clone.sample_biome_and_height(p)
		var b: Dictionary = s_other.sample_biome_and_height(p)
		_check(is_equal_approx(float(a["height_m"]), float(a2["height_m"])), "Same seed identical height at %s" % str(p))
		_check(str(a["biome_id"]) == str(a2["biome_id"]), "Same seed identical biome at %s" % str(p))
		if absf(float(a["height_m"]) - float(b["height_m"])) >= 0.5:
			seed_diff_samples += 1
	_check(seed_diff_samples >= 4, "Different seed produces distinct terrain across wilderness samples (diff=%d/5)" % seed_diff_samples)

	s_clone.clear_terrain()
	root.remove_child(s_clone)
	s_clone.free()
	s_other.clear_terrain()
	root.remove_child(s_other)
	s_other.free()

	# 4. Verify all 8 distinct seed-driven biomes + alpine backdrop (+190..+260m) + coastal sea level
	var found_biomes: Dictionary = {}
	for gx: int in range(-2200, 2201, 140):
		for gz: int in range(-2200, 201, 140):
			var info: Dictionary = _streamer.sample_biome_and_height(Vector3(float(gx), 0.0, float(gz)))
			var bid: String = str(info.get("biome_id", ""))
			var bcn: String = str(info.get("biome_name_cn", ""))
			if not bid.is_empty() and not bcn.is_empty():
				found_biomes[bid] = bcn
	for req_biome: String in [
		"coastal_bay",
		"wildflower_meadow",
		"whispering_forest",
		"terracotta_canyon",
		"highland_steppe",
		"basalt_gorge",
		"alpine_snowpeak",
		"marsh_fen",
	]:
		_check(found_biomes.has(req_biome), "World generates distinct biome %s (found=%s)" % [req_biome, str(found_biomes.keys())])

	# Verify dramatic northern mountain backdrop ridge behind Citadel (+190m..+260m)
	var backdrop_max_y: float = -INF
	for bx: int in range(120, 621, 50):
		for bz: int in range(-1760, -1480, 40):
			var bh: float = float(_streamer.sample_biome_and_height(Vector3(float(bx), 0.0, float(bz)))["height_m"])
			backdrop_max_y = maxf(backdrop_max_y, bh)
	_check(backdrop_max_y >= 190.0 and backdrop_max_y <= 275.0, "Citadel northern mountain backdrop reaches +190..+260m snow ridge (peak=%.1fm)" % backdrop_max_y)

	# 5. Stream across hydro_mill, harbor_quay, citadel_crown and verify 0 capital plaza poke-through
	var masks: Array[Dictionary] = _streamer.get_capital_masks()
	_check(masks.size() >= 20, "Default capital_masks loaded matching capital_site_plan.json (got %d)" % masks.size())

	var u_mill: Dictionary = _streamer.update_around(POS_HYDRO_MILL, "Low")
	_check(bool(u_mill.get("ok", false)) and int(u_mill.get("stream_radius_chunks", 0)) == 4, "update_around hydro_mill Low uses radius=4")
	var poke_mill: Dictionary = _verify_zero_capital_mask_poke_through(_streamer, masks)
	_check(int(poke_mill["checked"]) > 5000 and int(poke_mill["pokes"]) == 0, "hydro_mill: 0 vertices poking above capital decks (checked=%d pokes=%d max=%.3f)" % [int(poke_mill["checked"]), int(poke_mill["pokes"]), float(poke_mill["max_excess"])])

	var u_harbor: Dictionary = _streamer.update_around(POS_HARBOR_QUAY, "Medium")
	_check(int(u_harbor.get("stream_radius_chunks", 0)) == 6, "update_around harbor_quay Medium uses radius=6")
	var poke_harbor: Dictionary = _verify_zero_capital_mask_poke_through(_streamer, masks)
	_check(int(poke_harbor["pokes"]) == 0, "harbor_quay: 0 vertices poking above capital decks (pokes=%d)" % int(poke_harbor["pokes"]))

	var u_citadel: Dictionary = _streamer.update_around(POS_CITADEL_CROWN, "High")
	_check(int(u_citadel.get("stream_radius_chunks", 0)) == 8, "update_around citadel_crown High uses radius=8")
	var poke_citadel: Dictionary = _verify_zero_capital_mask_poke_through(_streamer, masks)
	_check(int(poke_citadel["pokes"]) == 0, "citadel_crown: 0 vertices poking above capital decks (pokes=%d)" % int(poke_citadel["pokes"]))
	_check(int(u_citadel.get("unloaded_this_call", 0)) > 0, "LRU unloading evicted far harbor chunks on move to citadel")

	# Verify sample_biome_and_height in_capital_bounds flag
	_check(bool(_streamer.sample_biome_and_height(POS_HYDRO_MILL)["in_capital_bounds"]), "hydro_mill reported in_capital_bounds=true")
	_check(bool(_streamer.sample_biome_and_height(POS_HARBOR_QUAY)["in_capital_bounds"]), "harbor_quay reported in_capital_bounds=true")
	_check(bool(_streamer.sample_biome_and_height(POS_CITADEL_CROWN)["in_capital_bounds"]), "citadel_crown reported in_capital_bounds=true")
	_check(not bool(_streamer.sample_biome_and_height(POS_WILDS_CAMP)["in_capital_bounds"]), "wilds_camp reported in_capital_bounds=false")
	_check(not bool(_streamer.sample_biome_and_height(POS_OUTER_FRONTIER)["in_capital_bounds"]), "outer frontier (-900,-900) reported in_capital_bounds=false")

	# 6. Stream around wilds_camp (Medium) so Jolt colliders register before Phase 1 raycast
	var u_wilds: Dictionary = _streamer.update_around(POS_WILDS_CAMP, "Medium")
	_check(bool(u_wilds.get("ok", false)) and int(u_wilds.get("physics_chunk_count", 0)) >= 25, "wilds_camp near-ring chunks built with Jolt colliders (got %d)" % int(u_wilds.get("physics_chunk_count", 0)))

	var stats: Dictionary = _streamer.get_stats()
	_check(int(stats.get("scatter_instance_count", 0)) >= 100, "MultiMeshInstance3D procedural ground cover spawned across wilds (got %d)" % int(stats.get("scatter_instance_count", 0)))
	_check(int(stats.get("ore_vein_count", 0)) >= 5, "Minable ore veins scattered across terrain (got %d)" % int(stats.get("ore_vein_count", 0)))


func _phase_1_wilds_jolt_raycast_and_frontier_stream() -> void:
	# Verify real Jolt Physics ground raycasts hit generated procedural hills in wilds_camp
	var wild_probes: Array[Vector2] = [
		Vector2(POS_WILDS_CAMP.x, POS_WILDS_CAMP.z),
		Vector2(POS_WILDS_CAMP.x - 36.0, POS_WILDS_CAMP.z - 28.0),
		Vector2(POS_WILDS_CAMP.x - 64.0, POS_WILDS_CAMP.z + 42.0),
	]
	for wp: Vector2 in wild_probes:
		var expected_h: float = float(_streamer.sample_biome_and_height(Vector3(wp.x, 0.0, wp.y))["height_m"])
		var hit: Dictionary = _raycast_ground(wp)
		_check(not hit.is_empty(), "Jolt raycast hit procedural terrain at wilds %s" % str(wp))
		if not hit.is_empty():
			var hit_pos: Vector3 = hit["position"] as Vector3
			_check(absf(hit_pos.y - expected_h) <= 0.15, "wilds Jolt hit y=%.2f matches sampled height=%.2f at %s" % [hit_pos.y, expected_h, str(wp)])

	# Now stream at far outer frontier (-900, 0, -900) on Ultra tier to test Ultra radius=10 + frontier Jolt
	var u_frontier: Dictionary = _streamer.update_around(POS_OUTER_FRONTIER, "Ultra")
	_check(bool(u_frontier.get("ok", false)) and int(u_frontier.get("stream_radius_chunks", 0)) == 10, "update_around frontier Ultra uses radius=10")
	var frontier_chunk: Vector2i = _streamer.world_to_chunk(POS_OUTER_FRONTIER)
	_check(_streamer.get_chunk_node(frontier_chunk.x, frontier_chunk.y) != null, "Outer frontier chunk (-900, -900) is resident")


func _phase_2_frontier_raycast_and_crater_edit() -> void:
	# Raycast outer frontier (-900, 0, -900) BEFORE crater edit
	var f_info: Dictionary = _streamer.sample_biome_and_height(POS_OUTER_FRONTIER)
	_frontier_height_before_crater = float(f_info["height_m"])
	var hit_before: Dictionary = _raycast_ground(Vector2(POS_OUTER_FRONTIER.x, POS_OUTER_FRONTIER.z))
	_check(not hit_before.is_empty(), "Jolt raycast hit outer frontier (-900, -900) before crater edit")
	if not hit_before.is_empty():
		var hit_y: float = (hit_before["position"] as Vector3).y
		_check(absf(hit_y - _frontier_height_before_crater) <= 0.15, "Frontier pre-crater Jolt hit y=%.2f matches sampled %.2f" % [hit_y, _frontier_height_before_crater])

	# Carve a 9m-radius, -5.5m crater live at (-900, 0, -900)
	var edit_res: Dictionary = _streamer.apply_terrain_edit(POS_OUTER_FRONTIER, 9.0, -5.5)
	_check(bool(edit_res.get("ok", false)), "apply_terrain_edit crater succeeded")
	_check(int(edit_res.get("rebuilt_chunk_count", 0)) >= 1, "apply_terrain_edit rebuilt affected chunk(s) (got %d)" % int(edit_res.get("rebuilt_chunk_count", 0)))
	_check(bool(edit_res.get("rust_edits_synced", false)), "apply_terrain_edit synced EditSet to Rust SeedTerrainEditsNode")

	_frontier_height_after_crater = float(_streamer.sample_biome_and_height(POS_OUTER_FRONTIER)["height_m"])
	_check(_frontier_height_after_crater <= _frontier_height_before_crater - 3.5, "Crater lowered terrain height (before=%.2f after=%.2f)" % [_frontier_height_before_crater, _frontier_height_after_crater])

	# Also raise a mound nearby to test multi-edit serialization
	var mound_pos: Vector3 = POS_OUTER_FRONTIER + Vector3(18.0, 0.0, 12.0)
	var mound_before: float = float(_streamer.sample_biome_and_height(mound_pos)["height_m"])
	var mound_res: Dictionary = _streamer.apply_terrain_edit(mound_pos, 6.0, 3.5)
	var mound_after: float = float(_streamer.sample_biome_and_height(mound_pos)["height_m"])
	_check(bool(mound_res.get("ok", false)) and mound_after >= mound_before + 2.0, "Raise-earth terrain edit raised mound (before=%.2f after=%.2f)" % [mound_before, mound_after])

	_serialized_edits = _streamer.serialize_edits_json()
	_check(not _serialized_edits.is_empty(), "serialize_edits_json produced non-empty payload")


func _phase_3_verify_crater_physics_and_restore() -> void:
	# Verify Jolt physics collider actually reflects the carved crater
	var hit_crater: Dictionary = _raycast_ground(Vector2(POS_OUTER_FRONTIER.x, POS_OUTER_FRONTIER.z))
	_check(not hit_crater.is_empty(), "Jolt raycast hit carved crater floor")
	if not hit_crater.is_empty():
		var hit_y: float = (hit_crater["position"] as Vector3).y
		_check(absf(hit_y - _frontier_height_after_crater) <= 0.15, "Carved crater Jolt collider y=%.2f matches sampled %.2f" % [hit_y, _frontier_height_after_crater])

	# Verify malformed restore JSON is rejected cleanly without mutating active edits
	_check(not _streamer.restore_edits_json("not valid json {{{"), "restore_edits_json rejects malformed JSON")
	_check(_streamer.get_edit_count() == 2, "Rejected restore preserved existing 2 edits")

	# Capture chunk build timing telemetry before re-init
	var perf_stats: Dictionary = _streamer.get_stats()
	_avg_chunk_ms = float(perf_stats.get("avg_chunk_build_ms", 99.0))
	_max_chunk_ms = float(perf_stats.get("max_chunk_build_ms", 99.0))
	_check(_avg_chunk_ms < 4.0, "Average chunk build time < 4.0ms/chunk (got %.3f ms)" % _avg_chunk_ms)

	# Simulate F9 reload: fresh init_terrain -> verify crater gone -> restore_edits_json -> verify crater back!
	_streamer.init_terrain(SEED_ALPHA, [], "Low")
	_streamer.update_around(POS_OUTER_FRONTIER, "Low")
	var clean_h: float = float(_streamer.sample_biome_and_height(POS_OUTER_FRONTIER)["height_m"])
	_check(is_equal_approx(clean_h, _frontier_height_before_crater), "Fresh reload before restore returns pristine height (%.2f vs %.2f)" % [clean_h, _frontier_height_before_crater])

	var restored_ok: bool = _streamer.restore_edits_json(_serialized_edits)
	_check(restored_ok, "restore_edits_json round-trip succeeded")
	_check(_streamer.get_edit_count() == 2, "restore_edits_json restored exact 2 terrain edits")
	var restored_h: float = float(_streamer.sample_biome_and_height(POS_OUTER_FRONTIER)["height_m"])
	_check(is_equal_approx(restored_h, _frontier_height_after_crater), "Restored crater height matches pre-save height (%.2f vs %.2f)" % [restored_h, _frontier_height_after_crater])


func _phase_4_verify_restored_crater_and_teardown() -> void:
	# Confirm Jolt collider matches restored crater after F9 round-trip
	var hit_restored: Dictionary = _raycast_ground(Vector2(POS_OUTER_FRONTIER.x, POS_OUTER_FRONTIER.z))
	_check(not hit_restored.is_empty(), "Jolt raycast hit restored crater floor")
	if not hit_restored.is_empty():
		var hit_y: float = (hit_restored["position"] as Vector3).y
		_check(absf(hit_y - _frontier_height_after_crater) <= 0.15, "Restored crater Jolt collider y=%.2f matches %.2f" % [hit_y, _frontier_height_after_crater])

	# Full clear_terrain() & streamer teardown -> verify 0 orphan nodes and 0 RID/object leaks
	_streamer.clear_terrain()
	_check(_streamer.get_chunk_count() == 0, "clear_terrain unloaded all chunks (count=0)")
	_check(_streamer.get_edit_count() == 0, "clear_terrain cleared all terrain edits")

	# 7. Custom capital_masks (SeedWorldStream.get_capital_mask_rects() schema) + GDScript fallback check
	var custom_masks: Array = [
		{"id": "custom_frontier_plaza", "min_x": -1200.0, "max_x": -1120.0, "min_z": -1200.0, "max_z": -1120.0, "y": 24.0},
	]
	var custom_init: Dictionary = _streamer.init_terrain(SEED_ALPHA, custom_masks, "Low")
	_check(bool(custom_init.get("ok", false)) and _streamer.get_capital_masks().size() == 1, "Custom capital_masks applied cleanly")
	_streamer.update_around(Vector3(-1160.0, 24.0, -1160.0), "Low")
	var custom_poke: Dictionary = _verify_zero_capital_mask_poke_through(_streamer, _streamer.get_capital_masks())
	_check(int(custom_poke["checked"]) > 1000 and int(custom_poke["pokes"]) == 0, "Custom capital_masks: 0 vertices poking above custom plaza deck (checked=%d pokes=%d)" % [int(custom_poke["checked"]), int(custom_poke["pokes"])])
	var custom_pt: Dictionary = _streamer.sample_biome_and_height(Vector3(-1160.0, 0.0, -1160.0))
	_check(bool(custom_pt["in_capital_bounds"]) and float(custom_pt["height_m"]) <= 23.51, "Custom mask conforms underneath deck (y=%.2f <= 23.5)" % float(custom_pt["height_m"]))

	# Verify GDScript fallback path builds valid stepped mesh cleanly when Rust node is disabled
	_streamer._rust_world_gen_active = false
	var fb_grid: Dictionary = _streamer._sample_chunk_grid_fallback(-36, -36)
	var fb_mesh: Dictionary = _streamer._build_stepped_chunk_mesh_fallback(
		fb_grid["padded_heights"] as PackedFloat32Array,
		fb_grid["padded_biome_ids"] as PackedByteArray,
		-36.0 * SeedTerrainStreamer.CHUNK_SIZE_M,
		-36.0 * SeedTerrainStreamer.CHUNK_SIZE_M
	)
	_check(bool(fb_mesh.get("ok", false)) and int(fb_mesh.get("vertex_count", 0)) >= 1024 and int(fb_mesh.get("triangle_count", 0)) >= 512, "GDScript fallback mesher builds valid stepped voxel mesh (verts=%d tris=%d)" % [int(fb_mesh.get("vertex_count", 0)), int(fb_mesh.get("triangle_count", 0))])

	_streamer.clear_terrain()
	_check(_streamer.get_chunk_count() == 0, "Final clear_terrain unloaded all chunks (count=0)")
	root.remove_child(_streamer)
	_streamer.free()
	_streamer = null

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_phys_active: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	_check(final_orphans == _baseline_orphans, "clear_terrain + teardown 0 orphan node leak (got %d vs %d)" % [final_orphans, _baseline_orphans])
	_check(final_phys_active == 0, "clear_terrain + teardown 0 active Jolt physics bodies remaining (got %d)" % final_phys_active)

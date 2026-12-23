extends SceneTree

## Headless verification harness for V04-POLISH (Hydro-Mill Visual Defects & Coastal Bluff Grove):
##   1. Zero rogue standalone door slabs inside Hydro-Mill plaza (`DoorFrame_*` / `DoorLeafMesh`).
##   2. World-placed BucketController rests flush (`<= 0.03 m` gap) on sculpted `BucketSupportBench`
##      with 0 BoxMesh and zero mid-air float on boot and after real physics frames.
##   3. 1P `bucket_carry` grip alignment (`fp_grip_profiles.json`): zero right-hand finger clipping
##      into the water meniscus (3D cavity & 2D projection) while gripping the right rim/iron bail.
##   4. South Coastal Bluff Grove (`coastal_bluff_grove`, `x: -390..-170, z: -450..-330`)
##      in the legacy composer with its original terrain and capital masks:
##      >= 50 real catalog .glb instances (`>= 22` trees, `>= 20` shrubs/wildflowers, `>= 10`
##      mossy boulders & dry-stone walls), strictly terrain-grounded (0 floating, 0 underwater,
##      0 ramp overlap, 0 Brigantine harbor sightline blockage, flanking postcard trees on both sides).
##      The live relief world checks the retained stonework and the streamed habitat handoff.
##   5. Clean teardown with strictly 0 orphan node leaks (`godot --headless`).

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const WORLD_SEED: int = 20261221

var _phase: int = 0
var _phys_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _orphan_baseline: int = 0
var _world: SeedWorldMain = null
var _summary: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _physics_process(_delta: float) -> bool:
	if _phase == 0:
		_phase = 1
		_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
		_check(packed != null, "Failed to load res://scenes/seed_world_main.tscn")
		if packed == null:
			_finish()
			return false
		_world = packed.instantiate() as SeedWorldMain
		_check(_world != null, "Failed to instantiate SeedWorldMain")
		if _world == null:
			_finish()
			return false
		_world.configure_launch({
			"quality_tier": "High",
			"world_seed": WORLD_SEED,
			"selected_character_id": "race_morningstar_human",
		})
		root.add_child(_world)
		return false

	if _phase == 1:
		_phys_frames += 1
		if _phys_frames < 15:
			return false
		_phase = 2
		_verify_defect_1_no_rogue_door_slab()
		_verify_defect_2_grounded_bucket_pickup()
		_verify_defect_3_1p_bucket_grip_clearance()
		_verify_defect_4_coastal_bluff_grove()
		_teardown_and_check_leaks()
		_finish()
	return false


func _count_box_meshes(node: Node) -> int:
	if node == null:
		return 0
	var c: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		c += 1
	for ch: Node in node.get_children():
		c += _count_box_meshes(ch)
	return c


func _collect_mesh_verts_in_space(node: Node, target_inv: Transform3D) -> Array[Vector3]:
	var out: Array[Vector3] = []
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D and (cur as MeshInstance3D).is_visible_in_tree():
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				var xf: Transform3D = target_inv * mi.global_transform
				for s: int in range(mi.mesh.get_surface_count()):
					var arrs: Array = mi.mesh.surface_get_arrays(s)
					if arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array:
						for v: Vector3 in (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array):
							out.append(xf * v)
		for ch: Node in cur.get_children():
			stack.append(ch)
	return out


func _aabb_of_pts(pts: Array[Vector3]) -> AABB:
	if pts.is_empty():
		return AABB()
	var mn: Vector3 = pts[0]
	var mx: Vector3 = pts[0]
	for p: Vector3 in pts:
		mn = Vector3(minf(mn.x, p.x), minf(mn.y, p.y), minf(mn.z, p.z))
		mx = Vector3(maxf(mx.x, p.x), maxf(mx.y, p.y), maxf(mx.z, p.z))
	return AABB(mn, mx - mn)


func _compute_world_min_y(node: Node3D) -> float:
	if node == null or not is_instance_valid(node):
		return INF
	var min_y: float = INF
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D and (cur as MeshInstance3D).visible:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				var b: AABB = mi.mesh.get_aabb()
				var xf: Transform3D = mi.global_transform
				for ix: int in range(2):
					for iy: int in range(2):
						for iz: int in range(2):
							var c := Vector3(
								b.position.x + (b.size.x if ix == 1 else 0.0),
								b.position.y + (b.size.y if iy == 1 else 0.0),
								b.position.z + (b.size.z if iz == 1 else 0.0)
							)
							min_y = minf(min_y, (xf * c).y)
		for ch: Node in cur.get_children():
			stack.append(ch)
	return min_y


func _verify_defect_1_no_rogue_door_slab() -> void:
	var hydro: Node3D = _world.get_node_or_null("HydroMillAnchor") as Node3D
	_check(hydro != null, "HydroMillAnchor missing on SeedWorldMain")
	if hydro == null:
		return

	var rogue_door_nodes: Array[String] = []
	var stack: Array[Node] = [_world]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		var nname: String = cur.name
		if nname.begins_with("DoorFrame_") or nname == "DoorLeafMesh" or nname == "DoorIronHandle":
			rogue_door_nodes.append(str(cur.get_path()))
		for ch: Node in cur.get_children():
			stack.append(ch)

	_check(rogue_door_nodes.is_empty(), "Found rogue standalone door slab nodes in Hydro-Mill plaza: %s" % str(rogue_door_nodes))

	# Verify logical door interaction remains wired without spawning a freestanding slab
	_world.call("_on_interacted", {
		"interactable_id": "door_millhouse_main",
		"interactable_kind": "door",
		"interactable_label": "水磨坊木门",
		"world_position": Vector3(-312.0, 34.0, -496.0),
	})
	var door_rec: Dictionary = _world._interactive_doors.get("door_millhouse_main", {}) as Dictionary
	_check(bool(door_rec.get("open", false)), "door_millhouse_main logical toggle failed")
	_check(door_rec.get("pivot", null) == null, "door_millhouse_main must not mount a standalone plaza pivot slab")
	_summary["rogue_door_slabs"] = rogue_door_nodes.size()


func _verify_defect_2_grounded_bucket_pickup() -> void:
	var hydro: Node3D = _world.get_node_or_null("HydroMillAnchor") as Node3D
	var bucket: BucketController = _world.get_node_or_null("HydroMillAnchor/BucketController") as BucketController
	var bench: StaticBody3D = _world.get_node_or_null("HydroMillAnchor/BucketSupportBench") as StaticBody3D
	_check(hydro != null and bucket != null, "HydroMillAnchor or BucketController missing")
	_check(bench != null, "Sculpted BucketSupportBench missing under HydroMillAnchor")
	if hydro == null or bucket == null or bench == null:
		return

	var bench_boxes: int = _count_box_meshes(bench)
	_check(bench_boxes == 0, "BucketSupportBench must have 0 BoxMesh primitives (got %d)" % bench_boxes)

	var bench_col: CollisionShape3D = bench.get_node_or_null("BucketBenchCollider") as CollisionShape3D
	_check(bench_col != null and bench_col.shape is BoxShape3D, "BucketSupportBench missing solid Jolt BoxShape3D collider")

	var support_top_local_y: float = float(bench.get_meta("support_top_local_y", 0.56))
	var bench_top_world_y: float = bench.global_position.y + support_top_local_y
	var bucket_bottom_y: float = bucket.get_visual_bottom_world_y()
	var gap_m: float = absf(bucket_bottom_y - bench_top_world_y)
	var xz_offset_m: float = Vector2(bucket.global_position.x - bench.global_position.x, bucket.global_position.z - bench.global_position.z).length()

	_check(gap_m <= 0.03, "BucketController visual bottom must rest within <= 0.03m of BucketSupportBench top (bottom=%.4f bench_top=%.4f gap=%.4fm)" % [bucket_bottom_y, bench_top_world_y, gap_m])
	_check(xz_offset_m <= 0.25, "BucketController XZ must sit centered on BucketSupportBench (offset=%.3fm)" % xz_offset_m)
	_check(bucket.global_position.y < hydro.global_position.y + 1.0, "BucketController must NOT float at legacy 1.38m height (y=%.3f vs anchor=%.3f)" % [bucket.global_position.y, hydro.global_position.y])

	var bdiag: Dictionary = bucket.get_visual_diagnostics()
	_check(int(bdiag.get("box_mesh_count", -1)) == 0, "BucketController must have 0 BoxMesh primitives")
	_check(str(bdiag.get("visual_mode", "")) == "catalog_glb", "BucketController must hydrate real pi_item_wooden_bucket.glb (got %s)" % str(bdiag.get("visual_mode", "")))

	_summary["bucket_grounding"] = {
		"bench_top_world_y": snappedf(bench_top_world_y, 0.001),
		"bucket_bottom_world_y": snappedf(bucket_bottom_y, 0.001),
		"air_gap_m": snappedf(gap_m, 0.0001),
		"xz_offset_m": snappedf(xz_offset_m, 0.001),
		"visual_mode": str(bdiag.get("visual_mode", "")),
	}


func _verify_defect_3_1p_bucket_grip_clearance() -> void:
	var player: PlayerController = _world.player
	_check(player != null, "SeedWorldMain.player missing")
	if player == null:
		return

	player.set_first_person(true, true)
	player.set_viewmodel_slot(2)
	player.update_viewmodel_bucket_water(28.0, 28.0)
	for _i: int in range(30):
		player._tick_camera_juice(0.016)

	var snap: Dictionary = player.get_fp_viewmodel_snapshot()
	_check(str(snap.get("asset_id", "")) == "pi_item_wooden_bucket", "1P slot 2 must mount pi_item_wooden_bucket.glb")
	_check(int(snap.get("geometry_audit", {}).get("box_mesh_count", -1)) == 0, "1P viewmodel must have 0 BoxMesh")
	var near_clear: float = float(snap.get("item_transform", {}).get("near_plane_clearance_m", -1.0))
	_check(near_clear > 0.16, "1P bucket near_plane_clearance_m must exceed 0.16m (got %.4fm)" % near_clear)

	var vm_root: Node3D = player.get_viewmodel_root()
	var bucket_mount: Node3D = player._fp_viewmodel_nodes.get("bucket", null) as Node3D
	var water_mesh: MeshInstance3D = player._fp_bucket_water_mesh
	var hands_root: Node3D = player._fp_hands_root
	_check(vm_root != null and bucket_mount != null and water_mesh != null and hands_root != null, "1P bucket viewmodel nodes missing")
	if vm_root == null or bucket_mount == null or water_mesh == null or hands_root == null:
		return

	var cam_inv: Transform3D = vm_root.global_transform.affine_inverse()
	var bucket_inv: Transform3D = bucket_mount.global_transform.affine_inverse()
	var w_cam: AABB = _aabb_of_pts(_collect_mesh_verts_in_space(water_mesh, cam_inv))
	var w_loc: AABB = _aabb_of_pts(_collect_mesh_verts_in_space(water_mesh, bucket_inv))
	var right_rim_cam: Vector3 = (cam_inv * bucket_mount.global_transform) * Vector3(0.115, 0.185, 0.0)
	var right_bail_cam: Vector3 = (cam_inv * bucket_mount.global_transform) * Vector3(0.095, 0.225, 0.0)

	var lod0: Node = hands_root.find_child("LOD0", true, false)
	var fingers_r: Node = lod0.find_child("fingers_R", true, false) if lod0 != null else hands_root.find_child("fingers.R", true, false)
	var thumb_r: Node = lod0.find_child("thumb_R", true, false) if lod0 != null else hands_root.find_child("thumb.R", true, false)
	var hand_r: Node = lod0.find_child("hand_R", true, false) if lod0 != null else hands_root.find_child("hand.R", true, false)
	_check(fingers_r != null and hand_r != null, "Sculpted right hand / fingers nodes missing in 1P hands rig")
	if fingers_r == null or hand_r == null:
		return

	var w_min_px: float = w_cam.position.x / -w_cam.position.z
	var w_max_px: float = w_cam.end.x / -w_cam.end.z
	var w_min_py: float = w_cam.position.y / -w_cam.end.z
	var w_max_py: float = w_cam.end.y / -w_cam.position.z

	var in_water_cyl_verts: int = 0
	var over_water_2d_verts: int = 0
	var min_water_dist: float = INF
	var min_rim_dist: float = INF
	var min_bail_dist: float = INF

	for bone_n: Node in [fingers_r, thumb_r, hand_r]:
		if bone_n == null:
			continue
		var vc: Array[Vector3] = _collect_mesh_verts_in_space(bone_n, cam_inv)
		var vl: Array[Vector3] = _collect_mesh_verts_in_space(bone_n, bucket_inv)
		for i: int in range(vc.size()):
			var cv: Vector3 = vc[i]
			var lv: Vector3 = vl[i]
			var r_xz: float = Vector2(lv.x, lv.z).length()
			if r_xz < 0.080 and lv.y <= w_loc.end.y + 0.015:
				in_water_cyl_verts += 1
			var px: float = cv.x / -cv.z
			var py: float = cv.y / -cv.z
			if px >= w_min_px and px <= w_max_px and py >= w_min_py and py <= w_max_py:
				over_water_2d_verts += 1
			var clamp_r: float = minf(r_xz, 0.077)
			var w_pt_loc := Vector3(lv.x * (clamp_r / maxf(r_xz, 1e-6)), w_loc.end.y, lv.z * (clamp_r / maxf(r_xz, 1e-6)))
			var w_pt_cam: Vector3 = (cam_inv * bucket_mount.global_transform) * w_pt_loc
			min_water_dist = minf(min_water_dist, cv.distance_to(w_pt_cam))
			min_rim_dist = minf(min_rim_dist, cv.distance_to(right_rim_cam))
			min_bail_dist = minf(min_bail_dist, cv.distance_to(right_bail_cam))

	_check(in_water_cyl_verts == 0, "1P right hand/fingers must have 0 vertices inside bucket water cavity (got %d)" % in_water_cyl_verts)
	_check(over_water_2d_verts == 0, "1P right hand/fingers must have 0 vertices overlapping water meniscus in 2D view (got %d)" % over_water_2d_verts)
	_check(min_water_dist >= 0.035, "1P right hand must stay >= 0.035m clear of full water meniscus (got %.4fm)" % min_water_dist)
	_check(min_bail_dist <= 0.025 and min_rim_dist <= 0.055, "1P right fingers must grip cleanly near right iron bail/rim (bail_dist=%.4fm rim_dist=%.4fm)" % [min_bail_dist, min_rim_dist])

	_summary["fp_bucket_grip"] = {
		"in_water_cavity_verts": in_water_cyl_verts,
		"over_water_2d_verts": over_water_2d_verts,
		"min_water_clearance_m": snappedf(min_water_dist, 0.0001),
		"right_bail_dist_m": snappedf(min_bail_dist, 0.0001),
		"right_rim_dist_m": snappedf(min_rim_dist, 0.0001),
		"near_plane_clearance_m": snappedf(near_clear, 0.0001),
	}


func _verify_defect_4_coastal_bluff_grove() -> void:
	var ws := _world._world_stream as SeedWorldStream
	var ts := _world._terrain_streamer as SeedTerrainStreamer
	_check(ws != null, "SeedWorldStream missing on SeedWorldMain")
	_check(ts != null, "SeedTerrainStreamer missing on SeedWorldMain")
	if ws == null or ts == null:
		return

	var composer := ws.get_hydromill_slice_composer()
	_check(composer != null, "SeedHydromillSliceComposer missing from SeedWorldStream")
	if composer == null:
		return

	if composer.is_relief_v5_active():
		var habitat := ts._v5_habitat_renderer as SeedHabitatRenderer
		_check(ts.is_relief_v5_active() and is_instance_valid(habitat) and habitat.is_inside_tree(),
			"Live relief terrain bound the streamed habitat renderer")
		_summary["coastal_bluff_relief_hardscape"] = _audit_coastal_bluff(composer, ts)
		_verify_legacy_coastal_bluff_grove(_world._hydrator as SeedAssetHydrator)
	else:
		_summary["coastal_bluff_grove"] = _audit_coastal_bluff(composer, ts)


func _verify_legacy_coastal_bluff_grove(hydrator: SeedAssetHydrator) -> void:
	var viewport := SubViewport.new()
	viewport.own_world_3d = true
	viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
	root.add_child(viewport)
	var legacy_site := SeedWorldStream.new()
	viewport.add_child(legacy_site)
	var terrain := SeedTerrainStreamer.new()
	terrain.name = "SeedTerrainStreamer"
	legacy_site.add_child(terrain)
	var terrain_result := terrain.init_terrain(WORLD_SEED, legacy_site.get_capital_mask_rects(), "Low")
	_check(bool(terrain_result["ok"]) and not terrain.is_relief_v5_active(), "Legacy bluff uses initialized pre-relief terrain")
	var result := SeedHydromillSliceComposer.attach_to_world(legacy_site, hydrator)
	var composer := result.get("composer") as SeedHydromillSliceComposer
	_check(bool(result.get("ok", false)) and composer != null and not composer.is_relief_v5_active(),
		"Legacy bluff mounts through the pre-relief composer entry point")
	if composer != null:
		_summary["coastal_bluff_grove"] = _audit_coastal_bluff(composer, terrain)
		composer.clear_slice()
	terrain.clear_terrain()
	viewport.free()


func _audit_coastal_bluff(composer: SeedHydromillSliceComposer, ts: SeedTerrainStreamer) -> Dictionary:
	var legacy := not composer.is_relief_v5_active()
	var label := "Legacy CoastalBluffGrove" if legacy else "Live relief CoastalBluffGrove"
	var bluff_root: Node3D = composer.get_coastal_bluff_root()
	var items: Array[Dictionary] = composer.get_coastal_bluff_items()
	_check(is_instance_valid(bluff_root) and bluff_root.is_inside_tree(), "%s root node missing" % label)
	if not is_instance_valid(bluff_root):
		return {}
	_check(_count_box_meshes(bluff_root) == 0, "%s must contain 0 BoxMesh primitives" % label)

	var total: int = items.size()
	var trees: int = 0
	var shrubs: int = 0
	var rocks_walls: int = 0
	var bluff_stats: Dictionary = composer.get_stats().get("coastal_bluff_stats", {})
	var fallbacks: int = int(bluff_stats.get("fallback_count", 0))
	var floating: int = 0
	var underwater: int = 0
	var ramp_overlaps: int = 0
	var ship_sightline_blocks: int = 0
	var west_flank_trees: int = 0
	var east_flank_trees: int = 0
	var species_seen: Dictionary = {}

	for rec: Dictionary in items:
		var cat: String = str(rec.get("category", ""))
		var eid: String = str(rec.get("entry_id", ""))
		var src: String = str(rec.get("hydrated_from", "fallback"))
		var wx: float = float(rec.get("x", 0.0))
		var wz: float = float(rec.get("z", 0.0))
		var fp_r: float = float(rec.get("footprint_r", 1.0))
		var nd: Node3D = rec.get("node", null) as Node3D
		_check(is_instance_valid(nd) and bluff_root.is_ancestor_of(nd) and nd.is_visible_in_tree(),
			"%s item %s has visible geometry mounted in the grove" % [label, eid])

		species_seen[eid] = true
		if src == "fallback" or (is_instance_valid(nd) and bool(nd.get_meta("fallback_resolved", false))):
			fallbacks += 1
		match cat:
			"tree":
				trees += 1
			"shrub":
				shrubs += 1
			_:
				rocks_walls += 1

		# Verify strictly inside requested coastal bluff slope band
		_check(wx >= -390.0 and wx <= -170.0 and wz >= -450.0 and wz <= -330.0, "Bluff item %s out of coastal bluff bounds (%.1f, %.1f)" % [eid, wx, wz])

		# Sample live SeedTerrainStreamer at center & 4 footprint edges
		var cs := ts.sample_biome_and_height(Vector3(wx, 0.0, wz))
		var h_c: float = float(cs.get("height_m", 0.0))
		var h_min: float = h_c
		var r: float = maxf(fp_r, 0.45)
		for off: Vector2 in [Vector2(r, 0.0), Vector2(-r, 0.0), Vector2(0.0, r), Vector2(0.0, -r)]:
			var es := ts.sample_biome_and_height(Vector3(wx + off.x, 0.0, wz + off.y))
			h_min = minf(h_min, float(es.get("height_m", h_c)))

		if h_c < 1.5 or h_min < 0.5:
			underwater += 1

		var vis_bottom_y: float = _compute_world_min_y(nd)
		if is_inf(vis_bottom_y) or vis_bottom_y > h_min + 0.02:
			floating += 1
			printerr("[BLUFF_FLOAT] %s at (%.1f, %.1f): vis_bottom=%.3f > min_edge_y=%.3f" % [eid, wx, wz, vis_bottom_y, h_min])

		if SeedHydromillSliceComposer.is_point_in_coastal_ramp(wx, wz, 2.5):
			ramp_overlaps += 1

		if cat == "tree":
			if SeedHydromillSliceComposer.is_point_in_harbor_ship_sightline(wx, wz, 14.5):
				ship_sightline_blocks += 1
			# Check which side of the Brigantine sightline ray (`(-321,-451) -> (-92,-168)`) this tree frames
			var ship_line_x: float = -321.0 + (wz - (-451.0)) * (229.0 / 283.0)
			if wx < ship_line_x:
				west_flank_trees += 1
			else:
				east_flank_trees += 1

	_check(rocks_walls >= 10, "%s must have >= 10 mossy boulders and dry-stone walls (got %d)" % [label, rocks_walls])
	_check(fallbacks == 0, "%s must have 0 fallback assets (got %d)" % [label, fallbacks])
	_check(floating == 0, "%s must have 0 floating instances (got %d)" % [label, floating])
	_check(underwater == 0, "%s must have 0 underwater instances (got %d)" % [label, underwater])
	_check(ramp_overlaps == 0, "%s must have 0 coastal ramp overlaps (got %d)" % [label, ramp_overlaps])
	_check(ship_sightline_blocks == 0, "%s must keep the Brigantine sightline clear (got %d blockers)" % [label, ship_sightline_blocks])
	if legacy:
		_check(total >= 50, "%s must place >= 50 real grounded instances (got %d)" % [label, total])
		_check(trees >= 22 and trees <= 30, "%s tree count must be 22..30 (got %d)" % [label, trees])
		_check(shrubs >= 20, "%s shrub and wildflower count must be >= 20 (got %d)" % [label, shrubs])
		_check(west_flank_trees >= 10 and east_flank_trees >= 8,
			"%s must frame the Brigantine on both flanks (west=%d east=%d)" % [label, west_flank_trees, east_flank_trees])
		_check(species_seen.size() >= 14, "%s must use >= 14 real catalog species and props (got %d)" % [label, species_seen.size()])
	else:
		_check(trees == 0 and shrubs == 0, "%s delegates all foliage to the streamed habitat renderer" % label)

	return {
		"total_grounded_instances": total,
		"trees": trees,
		"shrubs_and_wildflowers": shrubs,
		"boulders_and_walls": rocks_walls,
		"unique_catalog_assets": species_seen.size(),
		"west_flank_trees": west_flank_trees,
		"east_flank_trees": east_flank_trees,
		"floating": floating,
		"underwater": underwater,
		"ramp_overlaps": ramp_overlaps,
		"ship_sightline_blocks": ship_sightline_blocks,
		"fallbacks": fallbacks,
	}


func _teardown_and_check_leaks() -> void:
	if _world != null and is_instance_valid(_world):
		_world.cleanup()
		if _world.get_parent() != null:
			_world.get_parent().remove_child(_world)
		_world.free()
	_world = null

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked: int = maxi(0, orphans_after - _orphan_baseline)
	_check(leaked == 0, "Expected 0 leaked orphan nodes after SeedWorldMain teardown (got %d)" % leaked)
	_summary["leaked_orphans"] = leaked


func _finish() -> void:
	print("V04_VISUAL_POLISH_SUMMARY ", JSON.stringify(_summary))
	if _failures.is_empty():
		print("PASS headless_v04_visual_polish checks=%d" % _checks)
		quit(0)
	else:
		printerr("FAIL headless_v04_visual_polish failures=%d checks=%d" % [_failures.size(), _checks])
		quit(1)

extends SceneTree

## Headless verification harness for V04-STREAMING-DISTRICTS (Astra V03-W):
##   - SeedDistrictStreamerV2.attach_to_world(world_root, world_stream, hydrator) across
##     all 7 zones (Zone A Harbor Bay, Zone B Port Market, Zone C Hydro-Mill Terrace,
##     Zone D Artisan & Guild Town, Zone E Inner Rampart, Zone F Citadel Crown, Zone W Outer Wilds).
##   - Smooth hysteresis-buffered residency (Active 0..180m, Adjacent 180..360m with 35m
##     hysteresis band, Horizon 360..1650m High / 2200m Ultra) with thrash_count == 0.
##   - Rich adjacent borders & walking corridors connecting Hydro-Mill <-> Port Market <->
##     Harbor Quay <-> Outer Wilds (masonry retaining stairs, roadside stone lanterns, real
##     catalog oak/pine/cherry trees, harbor mooring bollards & cranes, zero bare border seams).
##   - Full walking loop verification: 0 missing .glb fallbacks, 0 multi-LOD double-vis,
##     0 BoxMesh primitives, bounded peak_draw_calls, 0 pop-in holes on Citadel L01..L20
##     skyline, and strictly 0 orphan node leaks on teardown (`godot --headless`).

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_suite()
	if _failures.is_empty():
		print("PASS headless_v04_district_streaming %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_v04_district_streaming: " + f)
		quit(1)
	return false


func _count_lod_multi_vis(root_node: Node) -> int:
	var multi_count: int = 0
	if root_node == null:
		return 0
	if root_node is Node3D and root_node.has_meta("lod_nodes"):
		var lod_map_raw: Variant = root_node.get_meta("lod_nodes")
		if lod_map_raw is Dictionary:
			var lod_map: Dictionary = lod_map_raw as Dictionary
			var vis_tiers: int = 0
			for tier_key: int in [0, 1, 2]:
				var group_raw: Variant = lod_map.get(tier_key, [])
				if group_raw is Array:
					var tier_vis: bool = false
					for n_raw: Variant in (group_raw as Array):
						if n_raw is Node3D and is_instance_valid(n_raw) and (n_raw as Node3D).visible:
							tier_vis = true
							break
					if tier_vis:
						vis_tiers += 1
			if vis_tiers > 1:
				multi_count += 1
	for child: Node in root_node.get_children():
		multi_count += _count_lod_multi_vis(child)
	return multi_count


func _count_box_meshes(node: Node) -> int:
	if node == null:
		return 0
	var count: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		count += 1
	for child: Node in node.get_children():
		count += _count_box_meshes(child)
	return count


func _rotated_xz_rect(pos: Vector3, sz: Vector3, rot_y_deg: float) -> Dictionary:
	var r: float = deg_to_rad(rot_y_deg)
	var c: float = absf(cos(r))
	var s: float = absf(sin(r))
	var hx: float = sz.x * 0.5 * c + sz.z * 0.5 * s
	var hz: float = sz.x * 0.5 * s + sz.z * 0.5 * c
	return {
		"x0": pos.x - hx,
		"x1": pos.x + hx,
		"z0": pos.z - hz,
		"z1": pos.z + hz,
		"y": pos.y,
	}


func _vec3_from_arr(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


func _build_walk_loop_points() -> Array[Vector3]:
	# Continuous multi-district walking loop:
	# Hydro-Mill (Zone C) -> Gorge Road -> Port Market (Zone B) -> Harbor Bridge ->
	# Harbor Quay (Zone A) -> return across Harbor Bridge & Gorge Road -> West Gate
	# Causeway -> Outer Wilds (Zone W) -> return to Hydro-Mill (Zone C).
	var waypoints: Array[Vector3] = [
		Vector3(-324.0, 34.0, -468.0), # Hydro-Mill spawn (Zone C)
		Vector3(-270.0, 34.0, -460.0), # Top of Gorge Road
		Vector3(-180.0, 12.0, -370.0), # Bottom of Gorge Road (Zone B)
		Vector3(68.0, 12.0, -440.0),   # Port Market Plaza (Zone B)
		Vector3(-148.0, 12.0, -304.0), # L05 Harbor Bridge head (Zone B)
		Vector3(-210.0, 2.0, -230.0),  # West Wharf landing (Zone A)
		Vector3(-198.0, 2.0, -186.0),  # Harbor Quay spawn (Zone A)
		Vector3(-160.0, 2.0, -150.0),  # Harbor Quay moorings (Zone A)
		Vector3(-210.0, 2.0, -230.0),  # Back to Harbor Bridge foot
		Vector3(-148.0, 12.0, -304.0), # Up to Market South Promenade
		Vector3(-180.0, 12.0, -370.0), # West Market Threshold
		Vector3(-270.0, 34.0, -460.0), # Back up Gorge Road to Hydro-Mill
		Vector3(-420.0, 34.0, -540.0), # Hydro-Mill West Bank Gate
		Vector3(-690.0, 34.0, -600.0), # Outer Wilds Meadow Seam (Zone W)
		Vector3(-740.0, 34.0, -620.0), # Outer Wilds Camp (Zone W)
		Vector3(-690.0, 34.0, -600.0), # Return across West Gate Causeway
		Vector3(-420.0, 34.0, -540.0), # Back on Hydro-Mill West Bank
		Vector3(-324.0, 34.0, -468.0), # Complete full loop at Hydro-Mill
	]
	var samples: Array[Vector3] = []
	for i: int in range(waypoints.size() - 1):
		var a: Vector3 = waypoints[i]
		var b: Vector3 = waypoints[i + 1]
		var seg_len: float = a.distance_to(b)
		var steps: int = maxi(int(ceil(seg_len / 18.0)), 2)
		for s: int in range(steps):
			samples.append(a.lerp(b, float(s) / float(steps)))
	samples.append(waypoints[waypoints.size() - 1])
	return samples


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var test_root := Node3D.new()
	test_root.name = "V04_DistrictStreamingTestWorld"
	root.add_child(test_root)

	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
	var world_stream: SeedWorldStream = SeedWorldStream.new()
	world_stream.name = "SeedWorldStream"
	test_root.add_child(world_stream)

	# ------------------------------------------------------------------
	# 1. Build world & attach SeedDistrictStreamerV2 via attach_to_world API
	# ------------------------------------------------------------------
	var layout: Dictionary = world_stream.build_true_scale_world(hydrator, null, "High")
	_check(bool(layout.get("ok", false)), "SeedWorldStream.build_true_scale_world succeeded")
	_check(world_stream.get_district_streamer() != null, "SeedWorldStream auto-mounts internal SeedDistrictStreamerV2")

	var streamer: SeedDistrictStreamerV2 = SeedDistrictStreamerV2.new()
	streamer.name = "ExternalDistrictStreamerV2"
	var attach_res: Dictionary = streamer.attach_to_world(test_root, world_stream, hydrator, "High")
	_check(bool(attach_res.get("ok", false)), "SeedDistrictStreamerV2.attach_to_world(world_root, world_stream, hydrator) succeeded")
	_check(int(attach_res.get("zone_count", 0)) == 7, "SeedDistrictStreamerV2 manages all 7 zones (got %d)" % int(attach_res.get("zone_count", 0)))
	_check(world_stream.get_district_streamer() == streamer, "External SeedDistrictStreamerV2 cleanly bound onto SeedWorldStream")
	_check(int(attach_res.get("indexed_buildings", 0)) >= 66, "SeedDistrictStreamerV2 indexed all L01..L20 + MC-01..20 + V1 + slice cottages (got %d)" % int(attach_res.get("indexed_buildings", 0)))
	_check(int(attach_res.get("indexed_props", 0)) >= 420, "SeedDistrictStreamerV2 indexed interactive street & border props (got %d)" % int(attach_res.get("indexed_props", 0)))

	# ------------------------------------------------------------------
	# 2. Verify Rich Adjacent Borders, Retaining Stairs, Catalog Trees, Lanterns & Harbor Cranes/Bollards
	# ------------------------------------------------------------------
	var stats: Dictionary = layout.get("stats", {}) as Dictionary
	var border_stats: Dictionary = layout.get("border_corridors", {}) as Dictionary
	var dressing_stats: Dictionary = layout.get("city_dressing", {}) as Dictionary
	var slice_stats: Dictionary = layout.get("hydromill_slice", {}) as Dictionary

	# CapitalTerraceMesh stays batched into strictly 1 draw call + 0 BoxMesh primitives across entire world_stream
	var terrain_root: Node = world_stream.get_node_or_null("TerracedTerrain")
	var terrain_mesh_count: int = 0
	if terrain_root != null:
		for ch: Node in terrain_root.get_children():
			if ch is MeshInstance3D:
				terrain_mesh_count += 1
	_check(terrain_mesh_count == 1, "CapitalTerraceMesh with retaining stairs & border buttresses stays 1 draw call (got %d)" % terrain_mesh_count)
	var total_boxes: int = _count_box_meshes(world_stream)
	_check(total_boxes == 0, "SeedWorldStream + borders + slice contain 0 BoxMesh primitives (got %d)" % total_boxes)

	var retaining_stairs: int = int(border_stats.get("retaining_stair_count", 0))
	var border_buttresses: int = int(border_stats.get("border_buttress_count", 0))
	_check(retaining_stairs >= 60, "Crisp masonry retaining stairs built along walking corridors & quays (got %d)" % retaining_stairs)
	_check(border_buttresses >= 80, "Masonry retaining buttresses & piers built eliminating bare grey border seams (got %d)" % border_buttresses)

	var species_counts: Dictionary = border_stats.get("tree_species_counts", {}) as Dictionary
	_check(int(species_counts.get("c1_flora_summer_canopy_white_oak", 0)) >= 6, "Border corridors plant >= 6 real c1_flora_summer_canopy_white_oak trees (got %d)" % int(species_counts.get("c1_flora_summer_canopy_white_oak", 0)))
	_check(int(species_counts.get("c10_alp_cliff_welcome_pine", 0)) >= 6, "Border corridors plant >= 6 real c10_alp_cliff_welcome_pine trees (got %d)" % int(species_counts.get("c10_alp_cliff_welcome_pine", 0)))
	_check(int(species_counts.get("c5_flr_spring_blossom_cherry_tree", 0)) >= 6, "Border corridors plant >= 6 real c5_flr_spring_blossom_cherry_tree trees (got %d)" % int(species_counts.get("c5_flr_spring_blossom_cherry_tree", 0)))
	_check(int(border_stats.get("stone_lantern_count", 0)) >= 40, "Walking corridors lined with >= 40 roadside stone lanterns (got %d)" % int(border_stats.get("stone_lantern_count", 0)))
	_check(int(border_stats.get("harbor_bollard_count", 0)) >= 25, "Harbor Quay lined with >= 25 mooring bollards (got %d)" % int(border_stats.get("harbor_bollard_count", 0)))
	_check(int(border_stats.get("harbor_crane_count", 0)) >= 5, "Harbor Quay equipped with >= 5 dockside cranes (got %d)" % int(border_stats.get("harbor_crane_count", 0)))

	var corr_counts: Dictionary = border_stats.get("corridor_counts", {}) as Dictionary
	for req_corr: String in ["hydromill_to_market", "market_to_harbor", "harbor_quay_border", "hydromill_to_wilds"]:
		_check(int(corr_counts.get(req_corr, 0)) >= 12, "Walking corridor '%s' richly dressed (>= 12 elements, got %d)" % [req_corr, int(corr_counts.get(req_corr, 0))])

	# Strictly 0 fallbacks everywhere
	var h_counts: Dictionary = hydrator.get_hydration_counts()
	var stream_sources: Dictionary = stats.get("hydrated_sources", {}) as Dictionary
	_check(int(border_stats.get("fallback_count", -1)) == 0, "BorderCorridorProps has 0 missing .glb fallbacks (got %d)" % int(border_stats.get("fallback_count", -1)))
	_check(int(stream_sources.get("fallback", -1)) == 0, "SeedWorldStream has 0 fallbacks (got %d)" % int(stream_sources.get("fallback", -1)))
	_check(int(dressing_stats.get("fallback_count", -1)) == 0, "SeedCityDresser has 0 fallbacks (got %d)" % int(dressing_stats.get("fallback_count", -1)))
	_check(int(slice_stats.get("fallback_count", -1)) == 0, "SeedHydromillSliceComposer has 0 fallbacks (got %d)" % int(slice_stats.get("fallback_count", -1)))
	_check(int(h_counts.get("fallback", -1)) == 0, "Total SeedAssetHydrator fallbacks == 0 (got %d)" % int(h_counts.get("fallback", -1)))

	# Independent overlap audit on all newly placed border props
	var plan: Dictionary = world_stream.load_site_plan()
	var bld_rects: Array[Dictionary] = []
	for lm_raw: Variant in (plan.get("landmarks", []) as Array):
		if lm_raw is Dictionary:
			var lm: Dictionary = lm_raw as Dictionary
			bld_rects.append(_rotated_xz_rect(_vec3_from_arr(lm.get("godot_pos", [0, 0, 0])), _vec3_from_arr(lm.get("envelope_m", [24, 16, 24])), 0.0))
	for k_raw: Variant in (plan.get("kit_placements", []) as Array):
		if k_raw is Dictionary:
			var k: Dictionary = k_raw as Dictionary
			bld_rects.append(_rotated_xz_rect(_vec3_from_arr(k.get("pos", [0, 0, 0])), _vec3_from_arr(k.get("size_m", [16, 12, 12])), float(k.get("rot_y_deg", 0.0))))
	for b_raw: Variant in (plan.get("v1_buildings", []) as Array):
		if b_raw is Dictionary:
			var b: Dictionary = b_raw as Dictionary
			bld_rects.append(_rotated_xz_rect(_vec3_from_arr(b.get("pos", [0, 0, 0])), _vec3_from_arr(b.get("size_m", [12, 9, 10])), float(b.get("rot_y_deg", 0.0))))
	var npc_pts: Array[Vector3] = []
	for n_raw: Variant in (plan.get("npc_stations", []) as Array):
		if n_raw is Dictionary:
			npc_pts.append(_vec3_from_arr((n_raw as Dictionary).get("pos", [0, 0, 0])))
	var spawn_pts: Array[Vector3] = [_vec3_from_arr(plan.get("player_spawn", [-324, 34, -468]))]
	var sp_dict: Dictionary = plan.get("district_spawns", {}) as Dictionary
	for sk_raw: Variant in sp_dict.keys():
		if sp_dict[sk_raw] is Dictionary:
			spawn_pts.append(_vec3_from_arr((sp_dict[sk_raw] as Dictionary).get("pos", [0, 0, 0])))

	var border_bld_overlaps: int = 0
	var border_npc_overlaps: int = 0
	var border_spawn_overlaps: int = 0
	for bp: Dictionary in world_stream.get_border_placed_props():
		var pos: Vector3 = bp["pos"] as Vector3
		var rad: float = float(bp.get("footprint_radius", 0.8))
		for br: Dictionary in bld_rects:
			if absf(pos.y - float(br["y"])) > 16.0:
				continue
			if pos.x >= float(br["x0"]) - rad and pos.x <= float(br["x1"]) + rad and pos.z >= float(br["z0"]) - rad and pos.z <= float(br["z1"]) + rad:
				border_bld_overlaps += 1
				break
		for np: Vector3 in npc_pts:
			if absf(pos.y - np.y) <= 6.0 and Vector2(pos.x - np.x, pos.z - np.z).length() < 3.0:
				border_npc_overlaps += 1
				break
		for sp: Vector3 in spawn_pts:
			if absf(pos.y - sp.y) <= 6.0 and Vector2(pos.x - sp.x, pos.z - sp.z).length() < 4.5:
				border_spawn_overlaps += 1
				break
	_check(border_bld_overlaps == 0, "Border corridor props have 0 building overlaps (got %d)" % border_bld_overlaps)
	_check(border_npc_overlaps == 0, "Border corridor props have 0 NPC overlaps (got %d)" % border_npc_overlaps)
	_check(border_spawn_overlaps == 0, "Border corridor props have 0 spawn overlaps (got %d)" % border_spawn_overlaps)

	# ------------------------------------------------------------------
	# 3. Full Walking Loop: Hydro-Mill -> Port Market -> Harbor Quay -> Outer Wilds -> Hydro-Mill
	# ------------------------------------------------------------------
	var lms: Dictionary = layout.get("landmarks", {}) as Dictionary
	var loop_pts: Array[Vector3] = _build_walk_loop_points()
	var visited_primary_zones: Dictionary = {}
	var max_multi_vis_seen: int = 0
	var skyline_holes_seen: int = 0
	var min_loaded_buildings: int = 999999
	var max_loaded_buildings: int = 0
	var saw_horizon_culling: bool = false

	for pt: Vector3 in loop_pts:
		world_stream.update_streaming(pt, "High", 0.05)
		var m: Dictionary = streamer.get_metrics()
		visited_primary_zones[str(m.get("primary_zone", ""))] = true

		var multi_v: int = _count_lod_multi_vis(world_stream)
		if multi_v > max_multi_vis_seen:
			max_multi_vis_seen = multi_v

		# Monumental Citadel skyline (L17..L20) must NEVER pop out across the entire High-tier loop!
		for cid_lm: String in ["L17", "L18", "L19", "L20"]:
			if lms.has(cid_lm):
				var ln: Node3D = lms[cid_lm]["node"] as Node3D
				if ln == null or not ln.visible:
					skyline_holes_seen += 1

		var lb: int = int(m.get("loaded_buildings", 0))
		if lb < min_loaded_buildings:
			min_loaded_buildings = lb
		if lb > max_loaded_buildings:
			max_loaded_buildings = lb
		if not (m.get("horizon_zones", []) as Array).is_empty():
			saw_horizon_culling = true

	var loop_metrics: Dictionary = streamer.get_metrics()
	for req_z: String in ["Zone C", "Zone B", "Zone A", "Zone W"]:
		_check(visited_primary_zones.has(req_z), "Walking loop visited primary zone %s" % req_z)

	_check(int(loop_metrics.get("stream_switches", 0)) >= 8, "Full walking loop triggered smooth multi-district transitions (switches=%d)" % int(loop_metrics.get("stream_switches", 0)))
	_check(int(loop_metrics.get("thrash_count", -1)) == 0, "Full walking loop maintained strictly thrash_count == 0 (got %d)" % int(loop_metrics.get("thrash_count", -1)))
	_check(max_multi_vis_seen == 0, "Zero simultaneous multi-LOD double-vis across entire walking loop (max=%d)" % max_multi_vis_seen)
	_check(skyline_holes_seen == 0, "Zero Citadel skyline (L17..L20) pop-in holes across entire walking loop (holes=%d)" % skyline_holes_seen)
	_check(saw_horizon_culling, "Distant zones properly entered Horizon residency band during loop")
	_check(int(loop_metrics.get("peak_draw_calls", 999999)) <= int(loop_metrics.get("draw_call_budget", 1400)), "Peak draw calls bounded within High budget (%d <= %d)" % [int(loop_metrics.get("peak_draw_calls", 0)), int(loop_metrics.get("draw_call_budget", 1400))])
	_check(int(loop_metrics.get("active_fixtures", 0)) > 0, "Active district animated decorative fixtures running (%d)" % int(loop_metrics.get("active_fixtures", 0)))

	# ------------------------------------------------------------------
	# 4. Dedicated 35m Hysteresis Boundary Anti-Thrash Stress Test (180m & 360m)
	# ------------------------------------------------------------------
	# Zone B has x_min = -220, z = [-520..-300], y = [10..24].
	# At z = -440, y = 34: horizontal distance to Zone B is exactly (-220 - x)!
	# Step to x = -395 (dist = 175m -> Zone B ACTIVE)
	world_stream.update_streaming(Vector3(-395.0, 34.0, -440.0), "High", 0.05)
	_check(streamer.get_zone_residency("Zone B") == SeedDistrictStreamerV2.RESIDENCY_ACTIVE, "Zone B is ACTIVE at 175m")

	var zb_switches_before_osc180: int = int((streamer.get_zone_state("Zone B")).get("switch_count", 0))
	# Oscillate 40 frames across the 180m boundary: 175m <-> 210m (35m wobble inside [180..215m] band!)
	for step_i: int in range(40):
		var osc_x: float = -395.0 if (step_i % 2 == 0) else -430.0
		world_stream.update_streaming(Vector3(osc_x, 34.0, -440.0), "High", 0.05)
	var m_osc180: Dictionary = streamer.get_metrics()
	var zb_switches_after_osc180: int = int((streamer.get_zone_state("Zone B")).get("switch_count", 0))
	_check(zb_switches_after_osc180 == zb_switches_before_osc180, "40-frame +/-17.5m wobble across Zone B 180m boundary caused 0 switches (%d vs %d)" % [zb_switches_after_osc180, zb_switches_before_osc180])
	_check(int(m_osc180.get("thrash_count", -1)) == 0, "thrash_count == 0 after 180m boundary wobble (got %d)" % int(m_osc180.get("thrash_count", -1)))
	_check(streamer.get_zone_residency("Zone B") == SeedDistrictStreamerV2.RESIDENCY_ACTIVE, "Zone B held ACTIVE by 35m hysteresis band up to 210m")

	# Step cleanly past 215m -> x = -445 (dist = 225m) -> clean demotion to ADJACENT
	world_stream.update_streaming(Vector3(-445.0, 34.0, -440.0), "High", 0.05)
	_check(streamer.get_zone_residency("Zone B") == SeedDistrictStreamerV2.RESIDENCY_ADJACENT, "Zone B cleanly demotes to ADJACENT past 215m (at 225m)")

	var zb_switches_before_osc215: int = int((streamer.get_zone_state("Zone B")).get("switch_count", 0))
	# Oscillate 40 frames between 225m and 185m (inside [180..215m] band from outside!)
	for step_i: int in range(40):
		var osc_x: float = -445.0 if (step_i % 2 == 0) else -405.0
		world_stream.update_streaming(Vector3(osc_x, 34.0, -440.0), "High", 0.05)
	var m_osc215: Dictionary = streamer.get_metrics()
	var zb_switches_after_osc215: int = int((streamer.get_zone_state("Zone B")).get("switch_count", 0))
	_check(zb_switches_after_osc215 == zb_switches_before_osc215, "40-frame wobble inside 185..225m held Zone B ADJACENT with 0 switches (%d vs %d)" % [zb_switches_after_osc215, zb_switches_before_osc215])
	_check(int(m_osc215.get("thrash_count", -1)) == 0, "thrash_count == 0 after 215m re-entry wobble (got %d)" % int(m_osc215.get("thrash_count", -1)))

	# Now test the 360m <-> 395m Adjacent/Horizon boundary on Zone B
	world_stream.update_streaming(Vector3(-575.0, 34.0, -440.0), "High", 0.05) # dist = 355m -> ADJACENT
	_check(streamer.get_zone_residency("Zone B") == SeedDistrictStreamerV2.RESIDENCY_ADJACENT, "Zone B stays ADJACENT at 355m")
	var zb_switches_before_osc360: int = int((streamer.get_zone_state("Zone B")).get("switch_count", 0))
	for step_i: int in range(40):
		var osc_x: float = -575.0 if (step_i % 2 == 0) else -610.0 # 355m <-> 390m (< 395m exit!)
		world_stream.update_streaming(Vector3(osc_x, 34.0, -440.0), "High", 0.05)
	var m_osc360: Dictionary = streamer.get_metrics()
	var zb_switches_after_osc360: int = int((streamer.get_zone_state("Zone B")).get("switch_count", 0))
	_check(zb_switches_after_osc360 == zb_switches_before_osc360, "40-frame wobble across Zone B 360m boundary (355..390m) caused 0 switches (%d vs %d)" % [zb_switches_after_osc360, zb_switches_before_osc360])
	_check(int(m_osc360.get("thrash_count", -1)) == 0, "thrash_count == 0 after 360m boundary wobble (got %d)" % int(m_osc360.get("thrash_count", -1)))

	# Step past 395m -> x = -625 (dist = 405m) -> clean demotion to HORIZON
	world_stream.update_streaming(Vector3(-625.0, 34.0, -440.0), "High", 0.05)
	_check(streamer.get_zone_residency("Zone B") == SeedDistrictStreamerV2.RESIDENCY_HORIZON, "Zone B cleanly demotes to HORIZON past 395m (at 405m)")
	_check(int(streamer.get_metrics().get("thrash_count", -1)) == 0, "thrash_count remains 0 after clean Adjacent -> Horizon transition")

	# ------------------------------------------------------------------
	# 5. Ultra (2200m) & High (1650m) Horizon Skyline Verification (L01..L20)
	# ------------------------------------------------------------------
	world_stream.update_streaming(Vector3(-198.0, 2.0, -186.0), "Ultra", 0.05)
	var ultra_m: Dictionary = streamer.get_metrics()
	_check(is_equal_approx(float(ultra_m.get("horizon_max_m", 0.0)), 2200.0), "Ultra tier sets horizon_max_m == 2200.0 (got %.1f)" % float(ultra_m.get("horizon_max_m", 0.0)))
	var ultra_lm_vis: int = 0
	for lid_raw: Variant in lms.keys():
		var ln: Node3D = lms[lid_raw]["node"] as Node3D
		if ln != null and ln.visible:
			ultra_lm_vis += 1
	_check(ultra_lm_vis == 20, "Ultra tier keeps all 20 L01..L20 monumental landmarks visible from Harbor Quay (got %d)" % ultra_lm_vis)
	_check(_count_lod_multi_vis(world_stream) == 0, "Ultra tier has 0 multi-LOD double-vis")

	world_stream.update_streaming(Vector3(-324.0, 34.0, -468.0), "High", 0.05)
	var final_m: Dictionary = streamer.get_metrics()
	_check(is_equal_approx(float(final_m.get("horizon_max_m", 0.0)), 1650.0), "High tier restores horizon_max_m == 1650.0 (got %.1f)" % float(final_m.get("horizon_max_m", 0.0)))
	_check(int(final_m.get("thrash_count", -1)) == 0, "Final thrash_count strictly == 0 (got %d)" % int(final_m.get("thrash_count", -1)))

	print("V04_DISTRICT_STREAMING_SUMMARY ", JSON.stringify({
		"zones_managed": 7,
		"loop_samples": loop_pts.size(),
		"visited_primary_zones": visited_primary_zones.keys(),
		"active_zones_at_spawn": final_m.get("active_zones", []),
		"loaded_buildings_range": [min_loaded_buildings, max_loaded_buildings],
		"loaded_props_at_spawn": int(final_m.get("loaded_props", 0)),
		"stream_switches": int(final_m.get("stream_switches", 0)),
		"thrash_count": int(final_m.get("thrash_count", 0)),
		"peak_draw_calls": int(final_m.get("peak_draw_calls", 0)),
		"draw_call_breakdown_at_spawn": final_m.get("draw_call_breakdown", {}),
		"draw_call_budget_high": int(final_m.get("draw_call_budget", 0)),
		"max_lod_multi_vis": max_multi_vis_seen,
		"skyline_holes": skyline_holes_seen,
		"ultra_landmarks_visible": ultra_lm_vis,
		"border_corridors": border_stats,
		"total_box_meshes": total_boxes,
		"hydrator_fallbacks": int(h_counts.get("fallback", 0)),
	}))

	# ------------------------------------------------------------------
	# 6. Full Teardown & Strictly 0 Orphan Leak Verification
	# ------------------------------------------------------------------
	streamer.detach_and_clear()
	world_stream.clear_world()
	root.remove_child(test_root)
	test_root.free()
	hydrator.clear_cache()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans == baseline_orphans, "Full teardown 0 orphan node leak (got %d vs %d)" % [final_orphans, baseline_orphans])

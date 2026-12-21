extends SceneTree

## WP-050-R Headless Verification Harness (`headless_v05_city.gd`)
##
## Boots REAL compiled Rust `SeedWorldGenNode.configure_relief_v5("res://data/capital_relief_v05.json")`
## + `SeedWorldStream` + `SeedHydromillSliceComposer` + `SeedCityDresser` + `CityNavigation`
## and verifies ALL 6 WP-050-R production acceptance gates strictly headless (`godot --headless`):
##   1. Primary geometric difference on old flat slabs: 0.0 m2 legacy flat y=34 Hydro-Mill
##      CapitalTerraceMesh triangles and 0 flat BoxShape3D colliders inside ANY cut polygon
##      (full removal of 32,136 m2 y=34 Hydro-Mill slabs + 864 m2 canal bed + partial cuts = 57,900 m2).
##   2. MountainCityPatch mounted with 33 plinths, >= 190 retaining runs, 44 climbing streets/bridges,
##      >= 12 distinct pilot building elevation tiers (P90 - P10 >= 12 m), real baked .glb buildings
##      (0 fallbacks / 0 placeholder BoxMeshes), 0 duplicate old y=34 buildings, max_gap <= 25 mm.
##   3. ALL locked Hydro-Mill anchors (`L08`, `L05`, `L17..L20`, `HydroMillAnchor`, sluice, 2 wheels,
##      stone trough, bucket stand anchor+(2.40,0,1.56), wooden bucket, barrel, Tomas, Bren, spawn)
##      sit within 0.001 m of frozen authoritative coordinates with 0 protected-volume intrusion.
##   4. SeedCityDresser & SeedHydromillSliceComposer props are re-grounded via REAL sample_support_v5
##      (0 floating props > 50 mm, re-grounded street props <= 25 mm), 0 props intrude into
##      protectedVolumes or open under-bridge/archway clearances, and coastal bluff foliage preserved.
##   5. CityNavigation routes pedestrians continuously Market -> Hydro-Mill -> H3 Guild Corner,
##      routes carts Market -> Hydro-Mill -> Guild on <= 15% freight lanes, strictly rejects stairs
##      for cart, and has 0 spurious bridge-over/under XZ cross-layer links.
##   6. Clean teardown with strictly 0 orphan node leaks.

const PLAN_PATH: String = "res://data/capital_relief_v05.json"

var _ran: bool = false
var _completed_suite: bool = false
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
	if not _completed_suite:
		_failures.append("Test suite aborted early due to runtime script error!")
	if _failures.is_empty():
		print("PASS headless_v05_city %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_v05_city: " + f)
		quit(1)
	return false


func _build_mock_legacy_hydro_anchor() -> Node3D:
	var anchor := Node3D.new()
	anchor.name = "HydroMillAnchor"
	anchor.position = Vector3(-318.0, 34.0, -482.0)

	var cliff := StaticBody3D.new()
	cliff.name = "CanalCliff"
	cliff.position = Vector3(-3.1, 3.0, 0.0)
	var cliff_mi := MeshInstance3D.new()
	cliff_mi.name = "CliffMesh"
	var cbox := BoxMesh.new()
	cbox.size = Vector3(3.8, 6.0, 5.4)
	cliff_mi.mesh = cbox
	cliff.add_child(cliff_mi)
	anchor.add_child(cliff)

	for wname: String in ["CanalWall_N", "CanalWall_S"]:
		var cw := StaticBody3D.new()
		cw.name = wname
		var cw_mi := MeshInstance3D.new()
		var wbox := BoxMesh.new()
		wbox.size = Vector3(3.45, 1.05, 0.42)
		cw_mi.mesh = wbox
		cw.add_child(cw_mi)
		anchor.add_child(cw)

	var sg := AnimatableBody3D.new()
	sg.name = "SluiceGate"
	sg.position = Vector3(-1.33, 7.45, 0.0)
	var gm := MeshInstance3D.new()
	gm.name = "GateMesh"
	var gbox := BoxMesh.new()
	gbox.size = Vector3(0.28, 1.05, 1.48)
	gm.mesh = gbox
	sg.add_child(gm)
	anchor.add_child(sg)

	var trough_root := Node3D.new()
	trough_root.name = "StoneTroughRoot"
	trough_root.position = Vector3(2.4, 0.0, 0.0)
	var tb := StaticBody3D.new()
	tb.name = "TroughBody"
	var tmi := MeshInstance3D.new()
	tmi.name = "Base"
	tmi.mesh = BoxMesh.new()
	tb.add_child(tmi)
	trough_root.add_child(tb)
	anchor.add_child(trough_root)

	var lever := Node3D.new()
	lever.name = "SluiceLever"
	lever.position = Vector3(-0.9, 0.0, 2.6)
	var lmi := MeshInstance3D.new()
	lmi.mesh = BoxMesh.new()
	lever.add_child(lmi)
	anchor.add_child(lever)

	var bucket := BucketController.new()
	bucket.name = "BucketController"
	bucket.auto_hydrate_catalog = false
	anchor.add_child(bucket)

	return anchor


func _parse_cut_rects(plan_dict: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for c_raw: Variant in (plan_dict.get("legacyTerraceCuts", []) as Array):
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var poly: Array = c.get("polygonXZ", []) as Array
		var x0: float = INF
		var x1: float = -INF
		var z0: float = INF
		var z1: float = -INF
		for pt_raw: Variant in poly:
			if pt_raw is Array and (pt_raw as Array).size() >= 2:
				var px: float = float((pt_raw as Array)[0])
				var pz: float = float((pt_raw as Array)[1])
				x0 = minf(x0, px)
				x1 = maxf(x1, px)
				z0 = minf(z0, pz)
				z1 = maxf(z1, pz)
		if x1 > x0 and z1 > z0:
			out.append({
				"id": str(c.get("id", "")),
				"terrace_id": str(c.get("terraceId", "")),
				"legacy_top_y": float(c.get("legacyTopYM", 34.0)),
				"x0": x0,
				"x1": x1,
				"z0": z0,
				"z1": z1,
			})
	return out


func _count_box_meshes(node: Node) -> int:
	if node == null:
		return 0
	var count: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		count += 1
	for child: Node in node.get_children():
		count += _count_box_meshes(child)
	return count


func _dist_to_polyline_xz(p: Vector2, pts: Array[Vector2]) -> float:
	var best: float = INF
	for i: int in range(pts.size() - 1):
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[i + 1]
		var ab: Vector2 = b - a
		var lsq: float = ab.length_squared()
		var t: float = 0.0 if lsq < 1e-8 else clampf((p - a).dot(ab) / lsq, 0.0, 1.0)
		best = minf(best, p.distance_to(a + ab * t))
	return best


func _point_in_protected_volumes(pos: Vector3, plan_dict: Dictionary) -> String:
	var p2 := Vector2(pos.x, pos.z)
	for pv_raw: Variant in (plan_dict.get("protectedVolumes", []) as Array):
		if not (pv_raw is Dictionary):
			continue
		var pv: Dictionary = pv_raw as Dictionary
		var min_y: float = float(pv.get("minY", -1e6))
		var max_y: float = float(pv.get("maxY", 1e6))
		if pos.y + 1.5 < min_y or pos.y > max_y:
			continue
		var geom: Dictionary = pv.get("geometry", {}) as Dictionary
		var shape: String = str(geom.get("shape", "")).to_lower()
		if shape == "aabb_xz":
			var mn: Array = geom.get("minXZ", [0.0, 0.0]) as Array
			var mx: Array = geom.get("maxXZ", [0.0, 0.0]) as Array
			if pos.x > float(mn[0]) + 0.05 and pos.x < float(mx[0]) - 0.05 and pos.z > float(mn[1]) + 0.05 and pos.z < float(mx[1]) - 0.05:
				return str(pv.get("id", "pv"))
		elif shape == "cylinder_xz":
			var ctr: Array = geom.get("centerXZ", [0.0, 0.0]) as Array
			var r: float = float(geom.get("radiusM", 1.5)) - 0.05
			if p2.distance_to(Vector2(float(ctr[0]), float(ctr[1]))) < r:
				return str(pv.get("id", "pv"))
		elif shape == "corridor_xz":
			var pts: Array[Vector2] = []
			for pt_raw: Variant in (geom.get("polylineXZ", []) as Array):
				if pt_raw is Array and (pt_raw as Array).size() >= 2:
					pts.append(Vector2(float((pt_raw as Array)[0]), float((pt_raw as Array)[1])))
			var hw: float = float(geom.get("halfWidthM", 2.0)) - 0.05
			if pts.size() >= 2 and _dist_to_polyline_xz(p2, pts) < hw:
				return str(pv.get("id", "pv"))
	return ""


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# ------------------------------------------------------------------
	# 0. Boot REAL compiled Rust SeedWorldGenNode & load capital_relief_v05.json
	# ------------------------------------------------------------------
	_check(ClassDB.class_exists("SeedWorldGenNode"), "SeedWorldGenNode GDExtension class must be registered")
	if not ClassDB.class_exists("SeedWorldGenNode"):
		return

	var plan_text: String = FileAccess.get_file_as_string(PLAN_PATH)
	var plan_parsed: Variant = JSON.parse_string(plan_text)
	_check(plan_parsed is Dictionary, "capital_relief_v05.json parses cleanly")
	if not (plan_parsed is Dictionary):
		return
	var plan_dict: Dictionary = plan_parsed as Dictionary
	var cut_rects: Array[Dictionary] = _parse_cut_rects(plan_dict)
	_check(cut_rects.size() == 8, "capital_relief_v05.json has 8 legacyTerraceCuts (got %d)" % cut_rects.size())

	var world_root := Node3D.new()
	world_root.name = "V05_City_TestWorld"
	root.add_child(world_root)

	var world_gen: Object = ClassDB.instantiate("SeedWorldGenNode")
	_check(world_gen != null, "SeedWorldGenNode instantiates cleanly")
	world_root.add_child(world_gen as Node)

	var cfg_res: Dictionary = world_gen.call("configure_relief_v5", 202604, plan_text, {"worker_threads": 2}) as Dictionary
	_check(bool(cfg_res.get("ok", false)), "SeedWorldGenNode.configure_relief_v5 succeeds (%s)" % str(cfg_res))

	var city_solution: Dictionary = world_gen.call("get_relief_city_solution_v5") as Dictionary
	_check(bool(city_solution.get("ok", false)), "SeedWorldGenNode.get_relief_city_solution_v5 returns ok=true")

	# Attach mock HydroMillAnchor (mirrors seed_world_main.tscn exact frozen coordinate)
	var hydro_anchor: Node3D = _build_mock_legacy_hydro_anchor()
	world_root.add_child(hydro_anchor)

	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
	var world_stream: SeedWorldStream = SeedWorldStream.new()
	world_stream.name = "SeedWorldStreamV05"
	world_root.add_child(world_stream)

	_check(not world_stream.is_relief_v5_active(), "SeedWorldStream starts in v0.4 legacy mode by default")

	var ws_cfg: Dictionary = world_stream.configure_relief_v5(
		plan_dict,
		city_solution,
		hydrator,
		{"world_gen_node": world_gen}
	)
	_check(bool(ws_cfg.get("ok", false)), "SeedWorldStream.configure_relief_v5 returns ok=true")
	_check(world_stream.is_relief_v5_active(), "SeedWorldStream.is_relief_v5_active() == true after configure")

	var layout: Dictionary = world_stream.build_true_scale_world(hydrator, null, "High")
	_check(bool(layout.get("ok", false)), "SeedWorldStream.build_true_scale_world succeeds in v0.5 mode")

	var v5_stats: Dictionary = world_stream.get_relief_v5_city_stats()
	_check(bool(v5_stats.get("ok", false)), "get_relief_v5_city_stats() returns ok=true")

	# ------------------------------------------------------------------
	# 1. PRIMARY GATE: Geometric Difference on Old Flat Slabs (0.0 m2 residual!)
	# ------------------------------------------------------------------
	var removed_y34_m2: float = float(v5_stats.get("removed_hydromill_y34_area_m2", 0.0))
	var removed_total_m2: float = float(v5_stats.get("removed_slab_area_m2", 0.0))
	var residual_m2: float = float(v5_stats.get("residual_pilot_flat_slab_m2", -1.0))
	var cut_ids: Array = v5_stats.get("cut_terrace_ids", []) as Array
	_check(absf(removed_y34_m2 - 32136.0) < 1.0, "All 4 flat y=34 Hydro-Mill slabs removed: 32,136.0 m2 (got %.1f)" % removed_y34_m2)
	_check(removed_total_m2 >= 57900.0 - 1.0, "Total removed legacy flat slab area >= 57,900.0 m2 (got %.1f)" % removed_total_m2)
	_check(absf(residual_m2) <= 1e-4, "residual_pilot_flat_slab_m2 == 0.0 (got %.6f)" % residual_m2)
	_check(cut_ids.size() == 8, "All 8 cut_terrace_ids recorded (got %d: %s)" % [cut_ids.size(), str(cut_ids)])

	# Inspect ACTUAL CapitalTerraceBody BoxShape3D colliders against ALL 8 cut polygons
	var terrain_root: Node = world_stream.get_node_or_null("TerracedTerrain")
	_check(terrain_root != null, "TerracedTerrain node exists")
	var terrace_body: StaticBody3D = terrain_root.get_node_or_null("CapitalTerraceBody") as StaticBody3D if terrain_root != null else null
	_check(terrace_body != null, "CapitalTerraceBody node exists")

	var bad_slab_colliders: Array[String] = []
	var bad_connector_colliders: Array[String] = []
	if terrace_body != null:
		for child: Node in terrace_body.get_children():
			if not (child is CollisionShape3D):
				continue
			var cs: CollisionShape3D = child as CollisionShape3D
			var cname: String = cs.name
			if cname.find("seabed_harbor_basin") != -1:
				continue
			if not (cs.shape is BoxShape3D):
				continue
			var bshape: BoxShape3D = cs.shape as BoxShape3D
			var hx: float = bshape.size.x * 0.5
			var hz: float = bshape.size.z * 0.5
			var cpos: Vector3 = cs.position
			var top_y: float = cpos.y + bshape.size.y * 0.5
			if cname.begins_with("TerraceCol_"):
				if cname.find("t2_hydro_mill_") != -1 or cname.find("t2_hydro_canal_bed") != -1:
					bad_slab_colliders.append(cname)
				for cr: Dictionary in cut_rects:
					var ox0: float = maxf(cpos.x - hx, float(cr["x0"]))
					var ox1: float = minf(cpos.x + hx, float(cr["x1"]))
					var oz0: float = maxf(cpos.z - hz, float(cr["z0"]))
					var oz1: float = minf(cpos.z + hz, float(cr["z1"]))
					if ox1 > ox0 + 0.05 and oz1 > oz0 + 0.05 and absf(top_y - float(cr["legacy_top_y"])) <= 2.5:
						bad_slab_colliders.append("%s_vs_%s" % [cname, str(cr["id"])])
			elif cname.begins_with("ConnectorCol_"):
				# Check center + endpoints of connector box do not intrude into cut polygons
				var rot_basis: Basis = cs.transform.basis
				for s_off: Vector3 in [
					Vector3.ZERO,
					Vector3(0.0, 0.0, -hz * 0.9),
					Vector3(0.0, 0.0, hz * 0.9),
				]:
					var wp: Vector3 = cs.transform * s_off
					for cr: Dictionary in cut_rects:
						if wp.x > float(cr["x0"]) + 0.1 and wp.x < float(cr["x1"]) - 0.1 and wp.z > float(cr["z0"]) + 0.1 and wp.z < float(cr["z1"]) - 0.1:
							bad_connector_colliders.append("%s_vs_%s" % [cname, str(cr["id"])])
							break
	_check(bad_slab_colliders.is_empty(), "0 flat TerraceCol BoxShape3D colliders remain inside ANY cut polygon (found %d: %s)" % [bad_slab_colliders.size(), str(bad_slab_colliders.slice(0, 5))])
	_check(bad_connector_colliders.is_empty(), "0 legacy ConnectorCol colliders intrude into cut polygons (found %d: %s)" % [bad_connector_colliders.size(), str(bad_connector_colliders.slice(0, 5))])

	# Inspect ACTUAL CapitalTerraceMesh triangles for residual flat y=34 Hydro-Mill slab area
	var terrace_mi: MeshInstance3D = terrain_root.get_node_or_null("CapitalTerraceMesh") as MeshInstance3D if terrain_root != null else null
	_check(terrace_mi != null and terrace_mi.mesh != null, "CapitalTerraceMesh exists with valid mesh")
	var residual_y34_mesh_area_m2: float = 0.0
	var residual_cut_mesh_tris: int = 0
	if terrace_mi != null and terrace_mi.mesh != null and terrace_mi.mesh.get_surface_count() > 0:
		var arrays: Array = terrace_mi.mesh.surface_get_arrays(0)
		var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array
		var idx: PackedInt32Array = arrays[Mesh.ARRAY_INDEX] if (arrays[Mesh.ARRAY_INDEX] is PackedInt32Array) else PackedInt32Array()
		var tri_count: int = (idx.size() / 3) if not idx.is_empty() else (verts.size() / 3)
		for ti: int in range(tri_count):
			var v0: Vector3 = verts[idx[ti * 3]] if not idx.is_empty() else verts[ti * 3]
			var v1: Vector3 = verts[idx[ti * 3 + 1]] if not idx.is_empty() else verts[ti * 3 + 1]
			var v2: Vector3 = verts[idx[ti * 3 + 2]] if not idx.is_empty() else verts[ti * 3 + 2]
			var ctr: Vector3 = (v0 + v1 + v2) / 3.0
			if ctr.y < 0.0:
				continue # Ignore underwater seabed_harbor_basin
			for cr: Dictionary in cut_rects:
				if ctr.x > float(cr["x0"]) + 0.05 and ctr.x < float(cr["x1"]) - 0.05 and ctr.z > float(cr["z0"]) + 0.05 and ctr.z < float(cr["z1"]) - 0.05:
					residual_cut_mesh_tris += 1
					if absf(ctr.y - 34.0) <= 1.0:
						residual_y34_mesh_area_m2 += 0.5 * (v1 - v0).cross(v2 - v0).length()
					break
	_check(residual_cut_mesh_tris == 0, "0 CapitalTerraceMesh triangles remain inside ANY cut polygon (found %d)" % residual_cut_mesh_tris)
	_check(residual_y34_mesh_area_m2 <= 1e-4, "0.0 m2 legacy flat y=34 Hydro-Mill mesh remains (found %.4f m2)" % residual_y34_mesh_area_m2)

	# ------------------------------------------------------------------
	# 2. MountainCityPatch + 33 Multi-Tier Pilot Buildings (REAL .glbs, >= 12 tiers!)
	# ------------------------------------------------------------------
	var patch: Node3D = world_stream.get_mountain_city_patch()
	_check(patch != null and patch.name == "MountainCityPatch", "MountainCityPatch mounted under SeedWorldStream")
	var plinth_count: int = int(v5_stats.get("plinth_count", 0))
	var retaining_count: int = int(v5_stats.get("retaining_run_count", 0))
	var raw_retaining_count: int = (city_solution.get("retaining_runs", []) as Array).size()
	var street_edges_total: int = int(v5_stats.get("street_edge_count", 0)) + int(v5_stats.get("bridge_edge_count", 0))
	_check(plinth_count == 33, "MountainCityPatch instantiated 33 plinths (got %d)" % plinth_count)
	_check(raw_retaining_count >= 190, "Rust city_solution contains >= 190 retaining runs (got %d)" % raw_retaining_count)
	_check(retaining_count >= 175, "MountainCityPatch instantiated >= 175 clearance-clipped retaining runs (got %d)" % retaining_count)
	_check(street_edges_total == 44, "MountainCityPatch instantiated 44 streets/bridges (got %d)" % street_edges_total)

	var pilot_buildings: Array[Dictionary] = world_stream.get_pilot_buildings_v5()
	var pilot_count: int = int(v5_stats.get("pilot_building_count", 0))
	var pilot_fallbacks: int = int(v5_stats.get("pilot_fallback_count", -1))
	var tier_count: int = int(v5_stats.get("distinct_pilot_tier_count", 0))
	var p90_p10_m: float = float(v5_stats.get("pilot_elevation_p90_minus_p10_m", 0.0))
	var max_bld_gap_mm: float = float(v5_stats.get("max_building_gap_mm", 999.0))
	var suppressed_v1: int = int(v5_stats.get("suppressed_legacy_v1_count", 0))
	var suppressed_kit: int = int(v5_stats.get("suppressed_legacy_kit_count", 0))

	_check(pilot_count == 33 and pilot_buildings.size() == 33, "All 33 buildingBindings placed (got %d)" % pilot_count)
	_check(pilot_fallbacks == 0, "0 BoxMesh/fallback pilot buildings (got %d)" % pilot_fallbacks)
	_check(tier_count >= 12, ">= 12 distinct pilot building elevation tiers (got %d)" % tier_count)
	_check(p90_p10_m >= 12.0, "Pilot building elevation spread P90 - P10 >= 12.0 m (got %.2f m)" % p90_p10_m)
	_check(max_bld_gap_mm <= 25.0, "Pilot building max plinth seating gap <= 25 mm (got %.2f mm)" % max_bld_gap_mm)
	_check(suppressed_v1 == 4, "All 4 legacy flat y=34 V1 buildings inside pilot suppressed (got %d)" % suppressed_v1)
	_check(suppressed_kit == 1, "Legacy flat y=34 kit_mc07_millhouse_bay_n suppressed (got %d)" % suppressed_kit)

	# Verify 0 BoxMesh placeholders AND 0 buildings misplaced at origin (0, y, 0) across all 33 pilot buildings
	var pilot_box_meshes: int = 0
	var pilot_at_origin_count: int = 0
	var max_plinth_center_drift_m: float = 0.0
	var plinth_center_by_placement: Dictionary = {}
	for pg_raw: Variant in (city_solution.get("plinth_geometries", []) as Array):
		if pg_raw is Dictionary:
			var pg: Dictionary = pg_raw as Dictionary
			var pid_g: String = str(pg.get("placement_id", ""))
			var cq: Variant = pg.get("center_xz_q", null)
			if not pid_g.is_empty() and cq is Array and (cq as Array).size() >= 2:
				plinth_center_by_placement[pid_g] = Vector2(float((cq as Array)[0]) * 0.0005, float((cq as Array)[1]) * 0.0005)
	for pb: Dictionary in pilot_buildings:
		var bnode: Node3D = pb.get("node", null) as Node3D
		var bpid: String = str(pb.get("placement_id", ""))
		_check(bnode != null and is_instance_valid(bnode), "Pilot building node valid for %s" % bpid)
		if bnode != null:
			pilot_box_meshes += _count_box_meshes(bnode)
			var bpos: Vector3 = bnode.position
			if Vector2(bpos.x, bpos.z).length() < 10.0:
				pilot_at_origin_count += 1
			if not bool(pb.get("locked", false)) and plinth_center_by_placement.has(bpid):
				var exp_c: Vector2 = plinth_center_by_placement[bpid] as Vector2
				max_plinth_center_drift_m = maxf(max_plinth_center_drift_m, Vector2(bpos.x, bpos.z).distance_to(exp_c))
	_check(pilot_box_meshes == 0, "0 BoxMesh placeholders across all 33 pilot buildings (got %d)" % pilot_box_meshes)
	_check(pilot_at_origin_count == 0, "ZERO PilotV5_* buildings misplaced at origin (Vector2(x,z).length() < 10.0; got %d)" % pilot_at_origin_count)
	_check(max_plinth_center_drift_m <= 0.15, "All unlocked PilotV5_* buildings sit dead-center on their hillside plinth decks (max_drift=%.4fm)" % max_plinth_center_drift_m)

	# Verify Plinth_bld_l08_hydro_mill_core max Y <= 35.0 m and NO unlocked plinth rises > 4.0 m above its own floor_y
	var l08_plinth_max_y: float = -INF
	var max_unlocked_plinth_excess_m: float = 0.0
	var bad_tall_plinths: Array[String] = []
	if patch != null:
		var stack_p: Array[Node] = [patch]
		while not stack_p.is_empty():
			var cur_n: Node = stack_p.pop_back()
			if cur_n is Node3D and cur_n.name.begins_with("Plinth_"):
				var p_floor_y: float = float(cur_n.get_meta("floor_y_m", 0.0))
				var p_max_y: float = -INF
				for ch_n: Node in cur_n.get_children():
					if ch_n is MeshInstance3D and (ch_n as MeshInstance3D).mesh != null:
						var m_aabb: AABB = (ch_n as MeshInstance3D).mesh.get_aabb()
						if m_aabb.size.length_squared() > 1e-6:
							p_max_y = maxf(p_max_y, (ch_n as Node3D).position.y + m_aabb.position.y + m_aabb.size.y)
				if cur_n.name == "Plinth_bld_l08_hydro_mill_core":
					l08_plinth_max_y = p_max_y
				elif p_max_y > -1e8:
					var excess_m: float = p_max_y - p_floor_y
					max_unlocked_plinth_excess_m = maxf(max_unlocked_plinth_excess_m, excess_m)
					if excess_m > 4.0:
						bad_tall_plinths.append("%s(max_y=%.2f,floor=%.2f,+%.2fm)" % [cur_n.name, p_max_y, p_floor_y, excess_m])
			else:
				for ch_n: Node in cur_n.get_children():
					stack_p.append(ch_n)
	_check(l08_plinth_max_y > -1e8 and l08_plinth_max_y <= 35.0, "Plinth_bld_l08_hydro_mill_core max Y <= 35.0 m (got %.2f m)" % l08_plinth_max_y)
	_check(bad_tall_plinths.is_empty(), "No unlocked plinth rises > 4.0 m above its own floor_y (max_excess=%.2fm bad=%s)" % [max_unlocked_plinth_excess_m, str(bad_tall_plinths)])
	print("HOTFIX_CITY_CHECK origin_buildings=%d max_deck_drift=%.4fm l08_plinth_max_y=%.2fm max_unlocked_plinth_excess=%.2fm" % [pilot_at_origin_count, max_plinth_center_drift_m, l08_plinth_max_y, max_unlocked_plinth_excess_m])

	# ------------------------------------------------------------------
	# 3. STRICT LOCKS: All Frozen Anchors Within 0.001 m & 0 Protected-Volume Intrusion
	# ------------------------------------------------------------------
	var landmarks_map: Dictionary = layout.get("landmarks", {}) as Dictionary
	var expected_locked_landmarks: Dictionary = {
		"L05": Vector3(-148.0, 12.0, -310.0),
		"L08": Vector3(-312.0, 34.0, -520.0),
		"L17": Vector3(344.0, 136.0, -1120.0),
		"L18": Vector3(192.0, 136.0, -1144.0),
		"L19": Vector3(344.0, 148.0, -1280.0),
		"L20": Vector3(544.0, 152.0, -1184.0),
	}
	for lid: String in expected_locked_landmarks.keys():
		var exp_pos: Vector3 = expected_locked_landmarks[lid] as Vector3
		var lm_rec: Dictionary = landmarks_map.get(lid, {}) as Dictionary
		var lnode: Node3D = lm_rec.get("node", null) as Node3D
		_check(lnode != null and is_instance_valid(lnode), "Locked landmark %s exists" % lid)
		if lnode != null:
			var drift: float = lnode.global_position.distance_to(exp_pos)
			_check(drift <= 0.001, "Locked landmark %s within 0.001 m (drift=%.6f m)" % [lid, drift])

	# Verify HydroMillAnchor & all interactive fixtures pinned within 0.001 m
	var exp_anchor: Vector3 = Vector3(-318.0, 34.0, -482.0)
	_check(hydro_anchor.global_position.distance_to(exp_anchor) <= 0.001, "HydroMillAnchor pinned at (-318, 34, -482)")
	_check((layout.get("hydro_mill_anchor", Vector3.ZERO) as Vector3).distance_to(exp_anchor) <= 0.001, "Layout hydro_mill_anchor pinned")
	_check((layout.get("player_spawn", Vector3.ZERO) as Vector3).distance_to(Vector3(-324.0, 34.0, -468.0)) <= 0.001, "Player spawn pad pinned at (-324, 34, -468)")

	var bucket_bench: Node3D = hydro_anchor.get_node_or_null("BucketSupportBench") as Node3D
	_check(bucket_bench != null, "BucketSupportBench created inside HydroMillAnchor")
	if bucket_bench != null:
		var exp_bench: Vector3 = exp_anchor + Vector3(2.40, 0.0, 1.56)
		_check(bucket_bench.global_position.distance_to(exp_bench) <= 0.001, "BucketSupportBench pinned at anchor+(2.40,0,1.56) (drift=%.6f m)" % bucket_bench.global_position.distance_to(exp_bench))

	var props_root: Node = world_stream.get_node_or_null("FluidAndAtomicProps")
	var locked_props_expected: Dictionary = {
		"prop_mill_sluice_lock": Vector3(-327.0, 34.0, -547.0),
		"prop_mill_bluestone_trough": Vector3(-311.0, 34.0, -484.0),
		"prop_mill_wooden_bucket": Vector3(-315.0, 34.0, -476.0),
		"prop_mill_quenching_trough": Vector3(-284.0, 34.0, -496.0),
		"prop_mill_waterwheel_channel": Vector3(-335.0, 34.0, -520.0),
	}
	for pid: String in locked_props_expected.keys():
		var pnode: Node3D = props_root.get_node_or_null(pid) as Node3D if props_root != null else null
		_check(pnode != null, "Locked Hydro-Mill fixture %s exists" % pid)
		if pnode != null:
			var d_p: float = pnode.global_position.distance_to(locked_props_expected[pid] as Vector3)
			_check(d_p <= 0.001, "Locked fixture %s within 0.001 m (drift=%.6f m)" % [pid, d_p])

	# Verify both waterwheel anchors & NPCs Tomas (-312, 34, -479) and Bren (-284, 34, -493.5)
	var ww_found_1: bool = false
	var ww_found_2: bool = false
	for ww_raw: Variant in (layout.get("waterwheel_anchors", []) as Array):
		if ww_raw is Dictionary:
			var wp: Vector3 = (ww_raw as Dictionary).get("world_position", Vector3.ZERO) as Vector3
			if wp.distance_to(Vector3(-326.0, 34.5, -520.0)) <= 0.001:
				ww_found_1 = true
			if wp.distance_to(Vector3(-326.0, 34.5, -508.0)) <= 0.001:
				ww_found_2 = true
	_check(ww_found_1 and ww_found_2, "Both Hydro-Mill waterwheel anchors pinned within 0.001 m")

	var tomas_ok: bool = false
	var bren_ok: bool = false
	for npc_raw: Variant in (layout.get("npc_stations", []) as Array):
		if npc_raw is Dictionary:
			var nd: Dictionary = npc_raw as Dictionary
			var nid: String = str(nd.get("id", ""))
			var npos: Vector3 = nd.get("pos", Vector3.ZERO) as Vector3
			if nid == "npc_mill_overseer_tomas" and npos.distance_to(Vector3(-312.0, 34.0, -479.0)) <= 0.001:
				tomas_ok = true
			elif nid == "npc_blacksmith_bren" and npos.distance_to(Vector3(-284.0, 34.0, -493.5)) <= 0.001:
				bren_ok = true
	_check(tomas_ok, "Tomas NPC station pinned at (-312, 34, -479) within 0.001 m")
	_check(bren_ok, "Bren NPC station pinned at (-284, 34, -493.5) within 0.001 m")

	# Verify Hydro-Mill Slice Composer skipped old flat framing cottages and preserved coastal bluff
	var composer: SeedHydromillSliceComposer = world_stream.get_hydromill_slice_composer()
	_check(composer != null and composer.is_relief_v5_active(), "SeedHydromillSliceComposer has v0.5 mode active")
	var slice_stats: Dictionary = composer.get_stats() if composer != null else {}
	_check(int(slice_stats.get("framing_cottage_count", -1)) == 0, "SeedHydromillSliceComposer skips duplicate flat y=34 framing houses (got %d)" % int(slice_stats.get("framing_cottage_count", -1)))
	_check(int(slice_stats.get("coastal_bluff_total", 0)) >= 8, "South coastal bluff foliage preserved (got %d)" % int(slice_stats.get("coastal_bluff_total", 0)))
	_check(bool(slice_stats.get("sightlines_unobstructed", false)), "South coastal bluff & harbor sightlines unobstructed")

	# ------------------------------------------------------------------
	# 4. Re-Grounded Street Props (0 floating > 50 mm, 0 archway/protected-volume blocks)
	# ------------------------------------------------------------------
	var dresser: SeedCityDresser = world_stream.get_city_dresser()
	_check(dresser != null and dresser.is_relief_v5_active(), "SeedCityDresser has v0.5 mode active")
	var d_stats: Dictionary = dresser.get_stats() if dresser != null else {}
	var v5_regrounded: int = int(d_stats.get("v05_regrounded_props", 0))
	var v5_dresser_max_gap_mm: float = float(d_stats.get("v05_max_grounding_gap_mm", 999.0))
	_check(v5_regrounded >= 10, "SeedCityDresser placed re-grounded v0.5 hillside street props (got %d)" % v5_regrounded)
	_check(v5_dresser_max_gap_mm <= 25.0, "SeedCityDresser v0.5 re-grounded prop gap <= 25 mm (got %.2f mm)" % v5_dresser_max_gap_mm)
	_check(int(d_stats.get("building_overlap_count", -1)) == 0, "SeedCityDresser has 0 building overlaps against v0.5 parcels + outer buildings (got %d)" % int(d_stats.get("building_overlap_count", -1)))
	_check(int(d_stats.get("fallback_count", -1)) == 0, "SeedCityDresser has 0 fallback props (got %d)" % int(d_stats.get("fallback_count", -1)))

	# Audit EVERY prop inside pilot boundsXZ from BOTH SeedCityDresser and SeedHydromillSliceComposer
	# against REAL SeedWorldGenNode.sample_support_v5, protectedVolumes, and archway/underpass clearances!
	var floating_props_gt_50mm: Array[String] = []
	var pv_intrusions: Array[String] = []
	var archway_blocks: Array[String] = []

	var passage_corridors: Array[Dictionary] = []
	for ce_raw: Variant in (plan_dict.get("cliffEdges", []) as Array):
		if ce_raw is Dictionary:
			for pw_raw: Variant in ((ce_raw as Dictionary).get("passageways", []) as Array):
				if pw_raw is Dictionary:
					var pw: Dictionary = pw_raw as Dictionary
					var pts2: Array[Vector2] = []
					for pt_raw: Variant in (pw.get("centerlineXYZ", []) as Array):
						if pt_raw is Array and (pt_raw as Array).size() >= 3:
							pts2.append(Vector2(float((pt_raw as Array)[0]), float((pt_raw as Array)[2])))
					passage_corridors.append({
						"id": str(pw.get("id", "pw")),
						"pts": pts2,
						"half_width": float(pw.get("clearWidthM", 6.0)) * 0.5,
						"min_y": float(pw.get("walkableFloorYM", 15.0)) - 0.5,
						"max_y": float(pw.get("walkableFloorYM", 15.0)) + float(pw.get("clearHeightM", 4.5)) + 0.5,
					})

	var all_pilot_props: Array[Dictionary] = []
	if dresser != null:
		for rec: Dictionary in dresser.get_placed_props():
			var p: Vector3 = rec["pos"] as Vector3
			if p.x >= -460.0 and p.x <= -140.0 and p.z >= -610.0 and p.z <= -310.0:
				all_pilot_props.append({"id": str(rec["id"]), "pos": p, "source": "dresser", "regrounded_v5": bool(rec.get("regrounded_v5", false))})
	if composer != null:
		for rec: Dictionary in composer.get_placed_props():
			all_pilot_props.append({"id": str(rec["id"]), "pos": rec["pos"] as Vector3, "source": "composer_prop", "regrounded_v5": true})

	for item: Dictionary in all_pilot_props:
		var p: Vector3 = item["pos"] as Vector3
		var pid_str: String = "%s:%s" % [str(item["source"]), str(item["id"])]
		# Check grounding against REAL Rust sample_support_v5
		var sup: Dictionary = world_gen.call("sample_support_v5", p.x, p.y + 2.0, p.z, 6.0, 1.5) as Dictionary
		if not bool(sup.get("found", false)):
			floating_props_gt_50mm.append("%s(no_support)" % pid_str)
		else:
			var gap_m: float = absf(p.y - float(sup.get("y_m", p.y)))
			if gap_m > 0.050:
				floating_props_gt_50mm.append("%s(gap=%.3fm)" % [pid_str, gap_m])
		# Check protectedVolumes intrusion
		var hit_pv: String = _point_in_protected_volumes(p, plan_dict)
		if not hit_pv.is_empty():
			pv_intrusions.append("%s->%s" % [pid_str, hit_pv])
		# Check archway / under-bridge clearance blocks
		for pc: Dictionary in passage_corridors:
			if p.y + 1.5 >= float(pc["min_y"]) and p.y <= float(pc["max_y"]):
				if _dist_to_polyline_xz(Vector2(p.x, p.z), pc["pts"] as Array[Vector2]) < float(pc["half_width"]):
					archway_blocks.append("%s->%s" % [pid_str, str(pc["id"])])

	_check(floating_props_gt_50mm.is_empty(), "0 floating pilot props > 50 mm (found %d: %s)" % [floating_props_gt_50mm.size(), str(floating_props_gt_50mm.slice(0, 6))])
	_check(pv_intrusions.is_empty(), "0 props intrude into protectedVolumes (found %d: %s)" % [pv_intrusions.size(), str(pv_intrusions.slice(0, 6))])
	_check(archway_blocks.is_empty(), "0 props block under-bridge/archway clearances (found %d: %s)" % [archway_blocks.size(), str(archway_blocks.slice(0, 6))])

	# ------------------------------------------------------------------
	# 5. CityNavigation v0.5: Multi-Layer Graph, Pedestrian Climb, Cart Gate & 0 Cross-Layer Leaks
	# ------------------------------------------------------------------
	var nav := CityNavigation.new()
	nav.name = "CityNavigationV05"
	world_root.add_child(nav)
	var nav_cfg: Dictionary = nav.configure_relief_v5(city_solution)
	_check(bool(nav_cfg.get("ok", false)), "CityNavigation.configure_relief_v5 returns ok=true")
	_check(nav.is_relief_v5_active(), "CityNavigation.is_relief_v5_active() == true")
	_check(not nav.has_spurious_cross_layer_links_v5(), "CityNavigation has 0 spurious bridge-over/under XZ links")
	var nav_stats: Dictionary = nav.get_relief_v5_stats()
	_check(int(nav_stats.get("spurious_cross_layer_links", -1)) == 0, "nav_stats.spurious_cross_layer_links == 0")
	_check(int(nav_stats.get("multilayer_crossing_count", 0)) >= 2, "Detected >= 2 true stacked bridge-over/alley-under crossings (got %d)" % int(nav_stats.get("multilayer_crossing_count", 0)))

	var pos_market := Vector3(-180.0, 12.0, -370.0)
	var pos_mill := Vector3(-270.0, 34.0, -460.0)
	var pos_h3 := Vector3(-196.0, 54.0, -568.0)
	var pos_guild_cart := Vector3(-140.0, 42.0, -590.0)

	# 5a. Pedestrian: Market -> Hydro-Mill -> H3 Guild Corner
	var ped_m_to_mill: Dictionary = nav.find_route_v5(pos_market, pos_mill, "pedestrian")
	var ped_mill_to_h3: Dictionary = nav.find_route_v5(pos_mill, pos_h3, "pedestrian")
	var ped_m_to_h3: Dictionary = nav.find_route_v5(pos_market, pos_h3, "pedestrian")
	_check(bool(ped_m_to_mill.get("ok", false)), "Pedestrian routes Market -> Hydro-Mill (dist=%.1fm)" % float(ped_m_to_mill.get("total_horizontal_m", 0.0)))
	_check(bool(ped_mill_to_h3.get("ok", false)), "Pedestrian routes Hydro-Mill -> H3 Guild Corner (dist=%.1fm)" % float(ped_mill_to_h3.get("total_horizontal_m", 0.0)))
	_check(bool(ped_m_to_h3.get("ok", false)), "Pedestrian routes continuously Market -> H3 Guild Corner (dist=%.1fm, climb=%.1fm)" % [float(ped_m_to_h3.get("total_horizontal_m", 0.0)), float(ped_m_to_h3.get("total_climb_m", 0.0))])
	_check(float(ped_m_to_h3.get("total_climb_m", 0.0)) >= 40.0, "Pedestrian Market -> H3 climbs >= 40 m vertical relief (got %.2f m)" % float(ped_m_to_h3.get("total_climb_m", 0.0)))

	# 5b. Cart: routes Market -> Hydro-Mill -> Guild strictly on <= 15% freight lanes (0 stairs!)
	var cart_m_to_mill: Dictionary = nav.find_route_v5(pos_market, pos_mill, "cart")
	var cart_m_to_guild: Dictionary = nav.find_route_v5(pos_market, pos_guild_cart, "cart")
	_check(bool(cart_m_to_mill.get("ok", false)), "Cart routes Market -> Hydro-Mill on freight switchback (dist=%.1fm)" % float(cart_m_to_mill.get("total_horizontal_m", 0.0)))
	_check(not bool(cart_m_to_mill.get("uses_stairs", true)), "Cart Market -> Hydro-Mill uses 0 stair edges")
	_check(float(cart_m_to_mill.get("max_grade", 1.0)) <= 0.15 + 1e-4, "Cart Market -> Hydro-Mill max_grade <= 15%% (got %.3f)" % float(cart_m_to_mill.get("max_grade", 1.0)))
	_check(bool(cart_m_to_guild.get("ok", false)), "Cart routes Market -> Guild Terrace on continuous <= 15%% freight lanes (dist=%.1fm)" % float(cart_m_to_guild.get("total_horizontal_m", 0.0)))
	_check(not bool(cart_m_to_guild.get("uses_stairs", true)), "Cart Market -> Guild uses 0 stair edges")
	_check(float(cart_m_to_guild.get("max_grade", 1.0)) <= 0.15 + 1e-4, "Cart Market -> Guild max_grade <= 15%% (got %.3f)" % float(cart_m_to_guild.get("max_grade", 1.0)))

	# 5c. Cart MUST strictly reject stair-only H3 Guild Corner!
	var cart_to_h3: Dictionary = nav.find_route_v5(pos_market, pos_h3, "cart")
	_check(not bool(cart_to_h3.get("ok", true)), "Cart strictly rejects stair-only H3 Guild Corner route")

	# 5d. Multi-layer isolation negative check: rock arch under (-324, 15, -389) vs over (-324, 22.5, -389)
	#     must resolve to distinct layers & NEVER auto-connect vertically!
	var under_snap: Dictionary = nav.resolve_nearest_node_v5(Vector3(-324.0, 15.0, -389.0))
	var over_snap: Dictionary = nav.resolve_nearest_node_v5(Vector3(-324.0, 22.5, -389.0))
	_check(bool(under_snap.get("found", false)) and bool(over_snap.get("found", false)), "Both under-arch and over-arch points resolve cleanly")
	_check(int(under_snap.get("layer", -99)) != int(over_snap.get("layer", -99)), "Under-arch and over-arch resolve to distinct layer IDs (%d vs %d)" % [int(under_snap.get("layer", -99)), int(over_snap.get("layer", -99))])

	# Print concise structured summary for CI/report parsing
	print(
		"V05_CITY_METRICS removed_y34_m2=%.1f removed_total_m2=%.1f residual_m2=%.4f plinths=%d retaining=%d raw_retaining=%d streets=%d pilot_buildings=%d tiers=%d p90_p10_m=%.2f max_bld_gap_mm=%.2f regrounded_props=%d ped_m_h3_m=%.1f ped_m_h3_climb_m=%.1f cart_m_guild_m=%.1f cart_max_grade=%.3f crossings=%d spurious_links=%d"
		% [
			removed_y34_m2,
			removed_total_m2,
			residual_m2,
			plinth_count,
			retaining_count,
			raw_retaining_count,
			street_edges_total,
			pilot_count,
			tier_count,
			p90_p10_m,
			max_bld_gap_mm,
			v5_regrounded,
			float(ped_m_to_h3.get("total_horizontal_m", 0.0)),
			float(ped_m_to_h3.get("total_climb_m", 0.0)),
			float(cart_m_to_guild.get("total_horizontal_m", 0.0)),
			float(cart_m_to_guild.get("max_grade", 0.0)),
			int(nav_stats.get("multilayer_crossing_count", 0)),
			int(nav_stats.get("spurious_cross_layer_links", -1)),
		]
	)

	# ------------------------------------------------------------------
	# 6. Clean Teardown & Zero Orphan Node Leak Verification
	# ------------------------------------------------------------------
	world_stream.clear_world(true)
	root.remove_child(world_root)
	world_root.free()
	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(after_orphans == baseline_orphans, "0 orphan node leaks on teardown (before=%d after=%d)" % [baseline_orphans, after_orphans])
	_completed_suite = true

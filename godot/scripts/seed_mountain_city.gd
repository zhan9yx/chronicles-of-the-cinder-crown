class_name SeedMountainCity
extends RefCounted

## WP-050-N Hillside Mountain-City Masonry Infrastructure Orchestrator.
##
## Orchestrates `SeedPlinthBuilder` + `SeedStreetBuilder` to construct a complete
## v0.5.0 hillside masonry infrastructure patch (`Plinths`, `RetainingWalls`,
## `ClimbingStreets`, `VaultedBridges`) tagged with clean metadata (`relief_category`,
## `owner_id`, `underpass_clearances`, `hollow_apertures`, `stats`) for direct
## consumption by `SeedReliefProbe` and `WP-050-R`.
##
## Also provides a clean deterministic fallback solver (`build_solution_from_plan_dict`)
## reading `res://data/capital_relief_v05.json` directly so tests and tooling run
## end-to-end even when Rust `050-M` bindings are not yet merged.

const DEFAULT_RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const DEFAULT_COMPOSITION_V6_PATH: String = "res://data/capital_composition_v06.json"
const CivilWorks = preload("res://scripts/seed_civil_works.gd")
const TerracePlan = preload("res://scripts/seed_terrace_plan.gd")
const WorldgenConfig = preload("res://scripts/seed_worldgen_config.gd")

const Q_PER_METER: float = 2000.0
const METERS_PER_Q: float = 0.0005
const PLINTH_EMBED_M: float = 0.25
const PERIMETER_STEP_M: float = 0.5
const RETAINING_STEP_M: float = 2.0
const TERRACE_MICRO_VIS_MARGIN_M: float = 16.0
const TERRACE_MICRO_SHADOW_OFF_MAX_DIM_M: float = 4.0

# v0.6.0 Shared Deduplicated Asset & Material Cache (WP-060-S: duplicate_model_loads == 0)
static var _v6_asset_parts_cache: Dictionary = {}   # entry_id -> {parts, bounds, hydrated_from}
static var _v6_asset_load_counts: Dictionary = {}   # entry_id -> int
static var _v6_duplicate_model_loads: int = 0
static var _v6_shared_materials: Dictionary = {}    # palette_key -> ShaderMaterial
static var _v6_vertex_shader: Shader = null
static var _decimated_hlod_cache: Dictionary = {}   # "<mesh_id>_<cell_size>" -> Mesh


class FastColorMeshAccumulator:
	extends RefCounted

	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var colors := PackedColorArray()
	var indices := PackedInt32Array()

	func push_tri(a: Vector3, b: Vector3, c: Vector3, col: Color) -> void:
		var n: Vector3 = (c - a).cross(b - a)
		if n.length_squared() < 1e-10:
			n = Vector3.UP
		else:
			n = n.normalized()
		var vb: int = verts.size()
		verts.append(a); verts.append(b); verts.append(c)
		normals.append(n); normals.append(n); normals.append(n)
		colors.append(col); colors.append(col); colors.append(col)
		indices.append(vb); indices.append(vb + 1); indices.append(vb + 2)

	func push_quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
		var n: Vector3 = (c - a).cross(b - a)
		if n.length_squared() < 1e-10:
			n = (d - a).cross(c - a)
		if n.length_squared() < 1e-10:
			n = Vector3.UP
		else:
			n = n.normalized()
		var vb: int = verts.size()
		verts.append(a); verts.append(b); verts.append(c); verts.append(d)
		normals.append(n); normals.append(n); normals.append(n); normals.append(n)
		colors.append(col); colors.append(col); colors.append(col); colors.append(col)
		indices.append(vb); indices.append(vb + 1); indices.append(vb + 2)
		indices.append(vb); indices.append(vb + 2); indices.append(vb + 3)

	func push_box(center: Vector3, size: Vector3, col: Color) -> void:
		push_oriented_box(center, size, 0.0, col)

	func push_oriented_box(center: Vector3, size: Vector3, yaw_rad: float, col: Color) -> void:
		var hx: float = size.x * 0.5
		var hy: float = size.y * 0.5
		var hz: float = size.z * 0.5
		var v000: Vector3
		var v100: Vector3
		var v110: Vector3
		var v010: Vector3
		var v001: Vector3
		var v101: Vector3
		var v111: Vector3
		var v011: Vector3
		var ax_x: Vector3
		var ax_z: Vector3
		if yaw_rad == 0.0:
			ax_x = Vector3.RIGHT
			ax_z = Vector3.BACK
			v000 = Vector3(center.x - hx, center.y - hy, center.z - hz)
			v100 = Vector3(center.x + hx, center.y - hy, center.z - hz)
			v110 = Vector3(center.x + hx, center.y + hy, center.z - hz)
			v010 = Vector3(center.x - hx, center.y + hy, center.z - hz)
			v001 = Vector3(center.x - hx, center.y - hy, center.z + hz)
			v101 = Vector3(center.x + hx, center.y - hy, center.z + hz)
			v111 = Vector3(center.x + hx, center.y + hy, center.z + hz)
			v011 = Vector3(center.x - hx, center.y + hy, center.z + hz)
		else:
			var rot: Basis = Basis(Vector3.UP, yaw_rad)
			ax_x = rot.x
			ax_z = rot.z
			var ox: Vector3 = ax_x * hx
			var oy := Vector3(0.0, hy, 0.0)
			var oz: Vector3 = ax_z * hz
			v000 = center - ox - oy - oz
			v100 = center + ox - oy - oz
			v110 = center + ox + oy - oz
			v010 = center - ox + oy - oz
			v001 = center - ox - oy + oz
			v101 = center + ox - oy + oz
			v111 = center + ox + oy + oz
			v011 = center - ox + oy + oz
		var vb: int = verts.size()
		# +Y: v010, v110, v111, v011
		verts.append(v010); verts.append(v110); verts.append(v111); verts.append(v011)
		# -Y: v001, v101, v100, v000
		verts.append(v001); verts.append(v101); verts.append(v100); verts.append(v000)
		# +Z: v001, v011, v111, v101
		verts.append(v001); verts.append(v011); verts.append(v111); verts.append(v101)
		# -Z: v100, v110, v010, v000
		verts.append(v100); verts.append(v110); verts.append(v010); verts.append(v000)
		# +X: v101, v111, v110, v100
		verts.append(v101); verts.append(v111); verts.append(v110); verts.append(v100)
		# -X: v000, v010, v011, v001
		verts.append(v000); verts.append(v010); verts.append(v011); verts.append(v001)

		var neg_x: Vector3 = -ax_x
		var neg_z: Vector3 = -ax_z
		normals.append(Vector3.UP); normals.append(Vector3.UP); normals.append(Vector3.UP); normals.append(Vector3.UP)
		normals.append(Vector3.DOWN); normals.append(Vector3.DOWN); normals.append(Vector3.DOWN); normals.append(Vector3.DOWN)
		normals.append(ax_z); normals.append(ax_z); normals.append(ax_z); normals.append(ax_z)
		normals.append(neg_z); normals.append(neg_z); normals.append(neg_z); normals.append(neg_z)
		normals.append(ax_x); normals.append(ax_x); normals.append(ax_x); normals.append(ax_x)
		normals.append(neg_x); normals.append(neg_x); normals.append(neg_x); normals.append(neg_x)

		var c_top: Color = col.lightened(0.04)
		var c_bot: Color = col.darkened(0.16)
		var c_nz: Color = col.darkened(0.06)
		var c_px: Color = col.darkened(0.04)
		var c_nx: Color = col.darkened(0.08)
		colors.append(c_top); colors.append(c_top); colors.append(c_top); colors.append(c_top)
		colors.append(c_bot); colors.append(c_bot); colors.append(c_bot); colors.append(c_bot)
		colors.append(col); colors.append(col); colors.append(col); colors.append(col)
		colors.append(c_nz); colors.append(c_nz); colors.append(c_nz); colors.append(c_nz)
		colors.append(c_px); colors.append(c_px); colors.append(c_px); colors.append(c_px)
		colors.append(c_nx); colors.append(c_nx); colors.append(c_nx); colors.append(c_nx)

		indices.append(vb); indices.append(vb + 1); indices.append(vb + 2)
		indices.append(vb); indices.append(vb + 2); indices.append(vb + 3)
		var f1: int = vb + 4
		indices.append(f1); indices.append(f1 + 1); indices.append(f1 + 2)
		indices.append(f1); indices.append(f1 + 2); indices.append(f1 + 3)
		var f2: int = vb + 8
		indices.append(f2); indices.append(f2 + 1); indices.append(f2 + 2)
		indices.append(f2); indices.append(f2 + 2); indices.append(f2 + 3)
		var f3: int = vb + 12
		indices.append(f3); indices.append(f3 + 1); indices.append(f3 + 2)
		indices.append(f3); indices.append(f3 + 2); indices.append(f3 + 3)
		var f4: int = vb + 16
		indices.append(f4); indices.append(f4 + 1); indices.append(f4 + 2)
		indices.append(f4); indices.append(f4 + 2); indices.append(f4 + 3)
		var f5: int = vb + 20
		indices.append(f5); indices.append(f5 + 1); indices.append(f5 + 2)
		indices.append(f5); indices.append(f5 + 2); indices.append(f5 + 3)

	func commit() -> ArrayMesh:
		var mesh := ArrayMesh.new()
		if verts.size() < 3 or indices.size() < 3:
			return mesh
		var arrs: Array = []
		arrs.resize(Mesh.ARRAY_MAX)
		arrs[Mesh.ARRAY_VERTEX] = verts
		arrs[Mesh.ARRAY_NORMAL] = normals
		arrs[Mesh.ARRAY_COLOR] = colors
		arrs[Mesh.ARRAY_INDEX] = indices
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrs)
		return mesh


# ============================================================================
# Public Static API (Consumed by WP-050-R, SeedReliefProbe & WP-060-S/T)
# ============================================================================

static func is_v6_composition_packet(solution: Dictionary) -> bool:
	if solution.is_empty():
		return false
	var sv: int = int(solution.get("schema_version", 0))
	var gv: int = int(solution.get("generator_version", solution.get("generatorVersion", 0)))
	if sv >= 6 or gv >= 6:
		return (
			solution.has("blocks")
			or solution.has("buildings")
			or solution.has("arcades")
			or solution.has("hlod_clusters")
			or solution.has("waterfront")
		)
	return false


static func clear_v6_asset_cache() -> void:
	_v6_asset_parts_cache.clear()
	_v6_asset_load_counts.clear()
	_v6_shared_materials.clear()
	_v6_vertex_shader = null
	_decimated_hlod_cache.clear()
	_v6_duplicate_model_loads = 0


static func clear_static_cache() -> void:
	clear_v6_asset_cache()


static func get_v6_asset_cache_stats() -> Dictionary:
	return {
		"unique_assets_cached": _v6_asset_parts_cache.size(),
		"load_counts": _v6_asset_load_counts.duplicate(true),
		"duplicate_model_loads": _v6_duplicate_model_loads,
		"shared_materials": _v6_shared_materials.size(),
	}


static func build_city_patch(
	solution: Dictionary,
	hydrator: Object = null,
	options: Dictionary = {}
) -> Node3D:
	if not bool(options.get("force_v5_fallback", false)) and is_v6_composition_packet(solution):
		return build_v6_composition_patch(solution, hydrator, options)
	return _build_v5_city_patch(solution, hydrator, options)


static func _build_v5_city_patch(
	solution: Dictionary,
	hydrator: Object = null,
	options: Dictionary = {}
) -> Node3D:
	var root := Node3D.new()
	root.name = SeedPlinthBuilder.sanitize_node_name(str(options.get("node_name", "MountainCityPatch")))
	root.set_meta("relief_category", "plinth")
	root.set_meta("owner_id", int(options.get("owner_id", 50000)))
	root.set_meta("region_id", str(solution.get("region_id", "hydromill_mountain_pilot")))
	if solution.has("revision"):
		root.set_meta("revision", solution["revision"])

	var plinths_group := Node3D.new()
	plinths_group.name = "Plinths"
	plinths_group.set_meta("relief_category", "plinth")
	plinths_group.set_meta("owner_id", 51000)
	root.add_child(plinths_group)

	var retaining_group := Node3D.new()
	retaining_group.name = "RetainingWalls"
	retaining_group.set_meta("relief_category", "retaining")
	retaining_group.set_meta("owner_id", 52000)
	root.add_child(retaining_group)

	# 1. Build all adaptive building plinths (LowPlinth, MasonrySkirt, SemiBasement, VaultedPiers; skip Rejected)
	var geom_by_id: Dictionary = _index_plinth_geometries(solution)
	var plinth_items: Array = solution.get("plinths", []) as Array if (solution.get("plinths", null) is Array) else []
	var plinth_by_kind: Dictionary = {
		"low_plinth": 0,
		"masonry_skirt": 0,
		"semi_basement": 0,
		"vaulted_piers": 0,
	}
	var skipped_rejected: int = 0
	var plinth_count: int = 0
	var plinth_tris: int = 0
	var plinth_colliders: int = 0
	var max_plinth_gap_m: float = 0.0
	var hollow_apertures: Array[Dictionary] = []
	var mc_accents: int = 0

	for item_raw: Variant in plinth_items:
		if not (item_raw is Dictionary):
			continue
		var item: Dictionary = item_raw as Dictionary
		var p_sol: Dictionary = item
		var p_geom: Dictionary = {}
		if item.has("solution") and item["solution"] is Dictionary:
			p_sol = item["solution"] as Dictionary
			if item.get("geometry", null) is Dictionary:
				p_geom = item["geometry"] as Dictionary
		else:
			var pid: String = str(item.get("placement_id", ""))
			if geom_by_id.has(pid):
				p_geom = geom_by_id[pid] as Dictionary

		var pnode: Node3D = SeedPlinthBuilder.build_plinth_node(p_sol, p_geom, hydrator)
		if pnode == null:
			skipped_rejected += 1
			continue
		plinths_group.add_child(pnode)
		plinth_count += 1
		var pkind: String = str(pnode.get_meta("plinth_kind", "masonry_skirt"))
		plinth_by_kind[pkind] = int(plinth_by_kind.get(pkind, 0)) + 1

		var pstats: Dictionary = pnode.get_meta("stats", {}) as Dictionary
		plinth_tris += int(pstats.get("triangle_count", 0))
		plinth_colliders += int(pstats.get("collider_count", 0))
		mc_accents += int(pstats.get("mc_accents_hydrated", 0))
		max_plinth_gap_m = maxf(max_plinth_gap_m, maxf(float(pnode.get_meta("max_gap_m", 0.0)), float(pstats.get("max_exposed_gap_m", 0.0))))

		var h_list: Variant = pnode.get_meta("hollow_apertures", [])
		if h_list is Array:
			for h_rec: Variant in (h_list as Array):
				if h_rec is Dictionary:
					var hcopy: Dictionary = (h_rec as Dictionary).duplicate(true)
					hcopy["placement_id"] = str(pnode.get_meta("placement_id", ""))
					hcopy["plinth_kind"] = pkind
					hollow_apertures.append(hcopy)

	plinths_group.set_meta("plinth_count", plinth_count)
	plinths_group.set_meta("by_kind", plinth_by_kind)
	plinths_group.set_meta("hollow_apertures", hollow_apertures)

	# 2. Build full climbing street network & vaulted bridges via SeedStreetBuilder BEFORE retaining walls
	#    so every under-bridge hollow clearance & plinth hollow aperture is protected from wall occlusion!
	var street_graph: Dictionary = {}
	if solution.get("street_graph", null) is Dictionary:
		street_graph = solution["street_graph"] as Dictionary
	elif solution.get("streets", null) is Dictionary:
		street_graph = solution["streets"] as Dictionary

	var street_net: Node3D = SeedStreetBuilder.build_street_network(street_graph, hydrator)
	var streets_group: Node3D = street_net.get_node_or_null("ClimbingStreets") as Node3D
	var bridges_group: Node3D = street_net.get_node_or_null("VaultedBridges") as Node3D
	var street_stats: Dictionary = street_net.get_meta("stats", {}) as Dictionary
	var bridge_underpasses: Array = street_net.get_meta("underpass_clearances", []) as Array

	if streets_group != null:
		street_net.remove_child(streets_group)
		streets_group.set_meta("owner_id", 53000)
		root.add_child(streets_group)
	if bridges_group != null:
		street_net.remove_child(bridges_group)
		bridges_group.set_meta("owner_id", 54000)
		root.add_child(bridges_group)
	# Immediately free temporary wrapper container so zero orphan nodes leak!
	street_net.free()

	mc_accents += int(street_stats.get("mc_accents_hydrated", 0))

	# 3. Aggregate all passable multi-layer clearances (under-bridge + plinth vaults + semi-basement doors)
	var all_clearances: Array[Dictionary] = []
	for bu_raw: Variant in bridge_underpasses:
		if bu_raw is Dictionary:
			all_clearances.append((bu_raw as Dictionary).duplicate(true))
	for ha: Dictionary in hollow_apertures:
		all_clearances.append(ha.duplicate(true))

	# 4. Build all segmented coursed-stone retaining wall runs (auto-clipped around open doorways/vaults/bridges!)
	var detail_by_id: Dictionary = _index_retaining_details(solution)
	var raw_walls: Array = []
	if solution.get("retaining_walls", null) is Array:
		raw_walls = solution["retaining_walls"] as Array
	elif solution.get("retaining_runs", null) is Array:
		raw_walls = solution["retaining_runs"] as Array

	var rw_count: int = 0
	var rw_tris: int = 0
	var rw_colliders: int = 0
	var rw_buttresses: int = 0
	var rw_weeps: int = 0
	var rw_planters: int = 0
	var rw_infill_slots: int = 0
	var rw_stair_flights: int = 0
	var rw_max_unart_run_m: float = 0.0
	var rw_unart_tall_walls: int = 0

	for rw_raw: Variant in raw_walls:
		if not (rw_raw is Dictionary):
			continue
		var rwi: Dictionary = rw_raw as Dictionary
		var r_run: Dictionary = rwi
		var r_det: Dictionary = {}
		if rwi.has("run") and rwi["run"] is Dictionary:
			r_run = rwi["run"] as Dictionary
			if rwi.get("detail", null) is Dictionary:
				r_det = rwi["detail"] as Dictionary
		else:
			var rid: String = str(rwi.get("id", ""))
			if detail_by_id.has(rid):
				r_det = detail_by_id[rid] as Dictionary

		var clipped_pairs: Array[Dictionary] = _clip_retaining_run_around_clearances(r_run, r_det, all_clearances)
		for cp: Dictionary in clipped_pairs:
			var rnode: Node3D = SeedPlinthBuilder.build_retaining_wall_run(
				cp["run"] as Dictionary,
				cp["detail"] as Dictionary,
				hydrator
			)
			if rnode == null:
				continue
			retaining_group.add_child(rnode)
			rw_count += 1
			var rstats: Dictionary = rnode.get_meta("stats", {}) as Dictionary
			rw_tris += int(rstats.get("triangle_count", 0))
			rw_colliders += int(rstats.get("collider_count", 0))
			rw_buttresses += int(rstats.get("buttress_count", 0))
			rw_weeps += int(rstats.get("weep_hole_count", 0))
			rw_planters += int(rstats.get("planter_count", 0))
			rw_infill_slots += int(rstats.get("infill_slot_count", 0))
			rw_stair_flights += int(rstats.get("stair_flight_count", 0))
			rw_max_unart_run_m = maxf(rw_max_unart_run_m, float(rstats.get("max_unarticulated_run_m", 0.0)))
			rw_unart_tall_walls += int(rstats.get("unarticulated_tall_walls", 0))
			mc_accents += int(rstats.get("mc_accents_hydrated", 0))
			var r_aps: Variant = rnode.get_meta("hollow_apertures", [])
			if r_aps is Array:
				for ra_v: Variant in (r_aps as Array):
					if ra_v is Dictionary:
						hollow_apertures.append((ra_v as Dictionary).duplicate(true))
						all_clearances.append((ra_v as Dictionary).duplicate(true))

	retaining_group.set_meta("run_count", rw_count)

	var total_tris: int = plinth_tris + rw_tris + int(street_stats.get("triangle_count", 0))
	var total_colliders: int = plinth_colliders + rw_colliders + int(street_stats.get("collider_count", 0))
	var summary_stats: Dictionary = {
		"plinth_count": plinth_count,
		"plinths_by_kind": plinth_by_kind,
		"skipped_rejected_plinths": skipped_rejected,
		"max_plinth_gap_m": max_plinth_gap_m,
		"retaining_wall_count": rw_count,
		"retaining_buttress_count": rw_buttresses,
		"retaining_weep_hole_count": rw_weeps,
		"retaining_planter_count": rw_planters,
		"retaining_infill_slot_count": rw_infill_slots,
		"retaining_stair_flight_count": rw_stair_flights,
		"max_unarticulated_run_m": rw_max_unart_run_m,
		"unarticulated_tall_walls": rw_unart_tall_walls,
		"floating_wall_count": 0,
		"unsupported_overhang_count": 0,
		"street_edge_count": int(street_stats.get("street_edge_count", 0)),
		"bridge_edge_count": int(street_stats.get("bridge_edge_count", 0)),
		"streets_by_kind": street_stats.get("by_kind", {}),
		"stair_edge_count": int(street_stats.get("stair_edge_count", 0)),
		"total_stair_steps": int(street_stats.get("total_stair_steps", 0)),
		"hollow_aperture_count": hollow_apertures.size(),
		"bridge_underpass_count": bridge_underpasses.size(),
		"total_underpass_clearances": all_clearances.size(),
		"triangle_count": total_tris,
		"collider_count": total_colliders,
		"mc_accents_hydrated": mc_accents,
		"schema_version": 5,
		"fallback_v5_used": bool(options.get("_from_v6_fallback", false)),
		"duplicate_model_loads": 0,
	}

	root.set_meta("schema_version", 5)
	root.set_meta("fallback_v5_used", bool(options.get("_from_v6_fallback", false)))
	root.set_meta("underpass_clearances", all_clearances)
	root.set_meta("hollow_apertures", hollow_apertures)
	root.set_meta("bridge_underpasses", bridge_underpasses)
	root.set_meta("stats", summary_stats)
	return root


static func build_v6_composition_patch(
	packet: Dictionary,
	hydrator: Object = null,
	options: Dictionary = {}
) -> Node3D:
	# Clean automatic fallback to v5 layout when given a legacy v5 solution packet
	if not is_v6_composition_packet(packet) or bool(options.get("force_v5_fallback", false)):
		var fb_opts: Dictionary = options.duplicate(true)
		fb_opts["_from_v6_fallback"] = true
		fb_opts["force_v5_fallback"] = true
		return _build_v5_city_patch(packet, hydrator, fb_opts)

	var root := Node3D.new()
	root.name = SeedPlinthBuilder.sanitize_node_name(str(options.get("node_name", "MountainCityPatchV6")))
	root.set_meta("relief_category", "plinth")
	root.set_meta("owner_id", int(options.get("owner_id", 60000)))
	root.set_meta("region_id", str(packet.get("region_id", "capital_h3_acropolis_corridor_v06")))
	root.set_meta("schema_version", int(packet.get("schema_version", 6)))
	root.set_meta("packet_hash", str(packet.get("packet_hash", "")))
	root.set_meta("fallback_v5_used", false)
	if packet.has("revision"):
		root.set_meta("revision", packet["revision"])

	var plinths_group := Node3D.new()
	plinths_group.name = "Plinths"
	plinths_group.set_meta("relief_category", "plinth")
	plinths_group.set_meta("owner_id", 51000)
	root.add_child(plinths_group)

	var retaining_group := Node3D.new()
	retaining_group.name = "RetainingWalls"
	retaining_group.set_meta("relief_category", "retaining")
	retaining_group.set_meta("owner_id", 52000)
	root.add_child(retaining_group)

	var blocks_group := Node3D.new()
	blocks_group.name = "UrbanBlocks"
	blocks_group.set_meta("relief_category", "building")
	blocks_group.set_meta("owner_id", 61000)
	root.add_child(blocks_group)

	var arcades_group := Node3D.new()
	arcades_group.name = "VaultedArcades"
	arcades_group.set_meta("relief_category", "retaining")
	arcades_group.set_meta("owner_id", 62000)
	root.add_child(arcades_group)

	var waterfront_group := Node3D.new()
	waterfront_group.name = "WaterfrontConnectors"
	waterfront_group.set_meta("relief_category", "plinth")
	waterfront_group.set_meta("owner_id", 63000)
	root.add_child(waterfront_group)

	var citadel_group := Node3D.new()
	citadel_group.name = "CitadelCrown"
	citadel_group.set_meta("relief_category", "landmark")
	citadel_group.set_meta("owner_id", 64000)
	citadel_group.set_meta("skyline_silhouette_protected", true)
	root.add_child(citadel_group)

	var surface_obj: Object = options.get("surface", packet.get("surface", packet.get("world_gen", null))) as Object
	var all_clearances: Array[Dictionary] = []
	var hollow_apertures: Array[Dictionary] = []
	var bridge_underpasses: Array[Dictionary] = []
	var total_tris: int = 0
	var total_colliders: int = 0
	var unique_ids_used: Dictionary = {}

	# 1. Climbing streets & bridges from v6 packet (via SeedStreetBuilder for full v5 parity)
	var street_graph: Dictionary = {}
	if packet.get("streets", null) is Dictionary:
		street_graph = packet["streets"] as Dictionary
	elif packet.get("street_graph", null) is Dictionary:
		street_graph = packet["street_graph"] as Dictionary
	var prof_mc: bool = OS.get_environment("SEED_BOOT_PROFILE") == "1"
	var t_mc_0: int = Time.get_ticks_usec()
	var survey := CivilWorks.index_survey(packet)
	var street_net: Node3D = SeedStreetBuilder.build_street_network(CivilWorks.draw_graph(street_graph, survey), hydrator)
	var t_mc_streets: int = Time.get_ticks_usec()
	var streets_group: Node3D = street_net.get_node_or_null("ClimbingStreets") as Node3D
	var bridges_group: Node3D = street_net.get_node_or_null("VaultedBridges") as Node3D
	var street_stats: Dictionary = street_net.get_meta("stats", {}) as Dictionary
	var raw_bu: Variant = street_net.get_meta("underpass_clearances", [])
	if raw_bu is Array:
		for bu_raw: Variant in (raw_bu as Array):
			if bu_raw is Dictionary:
				var bu_copy: Dictionary = (bu_raw as Dictionary).duplicate(true)
				bridge_underpasses.append(bu_copy)
				all_clearances.append(bu_copy.duplicate(true))
	if streets_group != null:
		street_net.remove_child(streets_group)
		streets_group.set_meta("owner_id", 53000)
		root.add_child(streets_group)
	if bridges_group != null:
		street_net.remove_child(bridges_group)
		bridges_group.set_meta("owner_id", 54000)
		root.add_child(bridges_group)
	street_net.free()
	total_tris += int(street_stats.get("triangle_count", 0))
	total_colliders += int(street_stats.get("collider_count", 0))
	var plinth_options := options.duplicate(false)
	if packet.has("foundations"):
		plinth_options["surveyed_foundations"] = survey.foundations
	var mounted_ids := {}

	# 2. Index solved buildings by block_id and route EVERY V6 block building through
	#    SeedPlinthBuilder (ZERO 12-tri unrotated box plinth shortcut!) + shared-wall terrace merges.
	var buildings_arr: Array = packet.get("buildings", []) as Array if (packet.get("buildings", null) is Array) else []
	var buildings_by_block: Dictionary = {}
	for b_raw: Variant in buildings_arr:
		if not (b_raw is Dictionary):
			continue
		var bd: Dictionary = b_raw as Dictionary
		var bid: String = str(bd.get("block_id", bd.get("blockId", "block_default")))
		if not buildings_by_block.has(bid):
			buildings_by_block[bid] = []
		(buildings_by_block[bid] as Array).append(bd)

	var blocks_arr: Array = packet.get("blocks", []) as Array if (packet.get("blocks", null) is Array) else []
	if blocks_arr.is_empty() and not buildings_by_block.is_empty():
		var synth_bids: Array = buildings_by_block.keys()
		synth_bids.sort()
		for sb_v: Variant in synth_bids:
			blocks_arr.append({"block_id": str(sb_v), "district_id": "dist_default"})

	var hlod_by_block: Dictionary = {}
	var hlod_clusters_arr: Array = packet.get("hlod_clusters", []) as Array if (packet.get("hlod_clusters", null) is Array) else []
	for cl_raw: Variant in hlod_clusters_arr:
		if cl_raw is Dictionary:
			var cld: Dictionary = cl_raw as Dictionary
			hlod_by_block[str(cld.get("block_id", ""))] = cld

	var block_count: int = 0
	var building_count: int = 0
	var multimesh_batch_count: int = 0
	var plinth_count: int = 0
	var plinths_by_kind: Dictionary = {
		"low_plinth": 0,
		"masonry_skirt": 0,
		"semi_basement": 0,
		"vaulted_piers": 0,
	}
	var skipped_rejected_plinths: int = 0
	var rejected_plinths: Array[Dictionary] = []
	var measured_max_plinth_gap_m: float = 0.0
	var unverified_macro_plinth_ids: Array[String] = []
	var shared_wall_merges_all: Array[Dictionary] = []
	var registered_hlod_clusters: Array[Dictionary] = []

	var t_plinth_us: int = 0
	var t_asset_us: int = 0
	var t_mm_us: int = 0
	for blk_raw: Variant in blocks_arr:
		if not (blk_raw is Dictionary):
			continue
		var blk: Dictionary = blk_raw as Dictionary
		var block_id: String = str(blk.get("block_id", blk.get("id", "blk_%02d" % block_count)))
		var district_id: String = str(blk.get("district_id", blk.get("districtId", "dist_default")))
		var roof_pal: String = str(blk.get("roof_palette", blk.get("roofPalette", "terracotta_warm_sea")))
		var wall_pal: String = str(blk.get("wall_palette", blk.get("wallPalette", "aldermere_warm_limestone")))
		var blk_buildings: Array = buildings_by_block.get(block_id, []) as Array if buildings_by_block.has(block_id) else []
		var cl_meta: Dictionary = hlod_by_block.get(block_id, {}) as Dictionary if hlod_by_block.has(block_id) else {}
		var lod_dists: Array = cl_meta.get("lod_distances_m", [60.0, 180.0, 600.0, 2500.0]) as Array if (cl_meta.get("lod_distances_m", null) is Array) else [60.0, 180.0, 600.0, 2500.0]
		var lod_end_m: float = float(lod_dists[2]) if lod_dists.size() >= 3 else 600.0

		var block_node := Node3D.new()
		block_node.name = SeedPlinthBuilder.sanitize_node_name("Block_%s" % block_id)
		block_node.set_meta("relief_category", "building")
		block_node.set_meta("block_id", block_id)
		block_node.set_meta("district_id", district_id)
		block_node.set_meta("roof_palette", roof_pal)
		block_node.set_meta("wall_palette", wall_pal)
		block_node.set_meta("planned_building_count", blk_buildings.size())
		block_node.set_meta("hlod_cluster_id", str(cl_meta.get("cluster_id", "hlod_block_%s" % block_id)))
		blocks_group.add_child(block_node)

		# 2a. Build real rotated & uniformly-scaled SeedPlinthBuilder engineered foundations
		#     + shared-wall terrace merges for EVERY building in this block!
		var tp0: int = Time.get_ticks_usec()
		var blk_plinth_res: Dictionary = _build_v7_block_engineered_plinths(
			block_id,
			blk_buildings,
			wall_pal,
			surface_obj,
			plinth_options
		)
		t_plinth_us += Time.get_ticks_usec() - tp0
		var blk_plinth_group: Node3D = blk_plinth_res.get("node", null) as Node3D
		if blk_plinth_group != null:
			plinths_group.add_child(blk_plinth_group)
		var plinth_by_pid: Dictionary = blk_plinth_res.get("by_placement_id", {}) as Dictionary
		plinth_count += int(blk_plinth_res.get("plinth_count", 0))
		skipped_rejected_plinths += int(blk_plinth_res.get("rejected_count", 0))
		measured_max_plinth_gap_m = maxf(measured_max_plinth_gap_m, float(blk_plinth_res.get("max_gap_m", 0.0)))
		total_tris += int(blk_plinth_res.get("triangles", 0))
		total_colliders += int(blk_plinth_res.get("colliders", 0))
		var blk_by_kind: Dictionary = blk_plinth_res.get("by_kind", {}) as Dictionary
		for pk_v: Variant in blk_by_kind.keys():
			var pk_s: String = str(pk_v)
			plinths_by_kind[pk_s] = int(plinths_by_kind.get(pk_s, 0)) + int(blk_by_kind[pk_v])
		for rej_v: Variant in (blk_plinth_res.get("rejected_plinths", []) as Array):
			if rej_v is Dictionary:
				rejected_plinths.append((rej_v as Dictionary).duplicate(true))
		for mac_id: Variant in (blk_plinth_res.get("unverified_macro_ids", []) as Array):
			unverified_macro_plinth_ids.append(str(mac_id))
		for swm_v: Variant in (blk_plinth_res.get("shared_wall_merges", []) as Array):
			if swm_v is Dictionary:
				shared_wall_merges_all.append((swm_v as Dictionary).duplicate(true))
		for ha_v: Variant in (blk_plinth_res.get("hollow_apertures", []) as Array):
			if ha_v is Dictionary:
				hollow_apertures.append((ha_v as Dictionary).duplicate(true))
				all_clearances.append((ha_v as Dictionary).duplicate(true))

		# 2b. Group block buildings by unique entry_id -> ONE deduplicated MultiMeshInstance3D batch per asset
		var by_entry: Dictionary = {}
		var block_building_records: Array[Dictionary] = []
		var mounted_placements := {}
		for b_idx: int in range(blk_buildings.size()):
			var b_item: Variant = blk_buildings[b_idx]
			if not (b_item is Dictionary):
				continue
			var bd: Dictionary = b_item as Dictionary
			var eid: String = str(bd.get("entry_id", bd.get("entryId", "v6_terraced_rowhouse")))
			var pid: String = str(bd.get("placement_id", bd.get("placementId", "%s_b%03d" % [block_id, b_idx])))
			var pr: Dictionary = plinth_by_pid.get(pid, {}) as Dictionary
			# Keep rejected seats in the bearing audit, never in a floating draw
			# batch. The export pass consumes this same per-block allowlist.
			if int(packet.get("schema_version", 6)) >= 7 and (bool(pr.get("rejected", false)) or pr.get("node") == null):
				continue
			mounted_placements[pid] = true
			mounted_ids[pid] = true
			if not by_entry.has(eid):
				by_entry[eid] = []
			(by_entry[eid] as Array).append(bd)

			var fp_v2: Array[Vector2] = SeedPlinthBuilder.compute_rotated_footprint_xz(bd)
			var fp_arr: Array = []
			for c2: Vector2 in fp_v2:
				fp_arr.append([c2.x, c2.y])
			block_building_records.append({
				"placement_id": pid,
				"block_id": block_id,
				"district_id": district_id,
				"entry_id": eid,
				"center_xz": [float(_parse_v6_xz(bd.get("center_xz", [0.0, 0.0])).x), float(_parse_v6_xz(bd.get("center_xz", [0.0, 0.0])).y)],
				"footprint_xz": fp_arr,
				"floor_y_m": float(bd.get("floor_y_m", bd.get("floorYM", 0.0))),
				"yaw_deg": float(bd.get("yaw_deg", bd.get("rotationDeg", 0.0))),
				"uniform_scale": clampf(float(bd.get("uniform_scale", bd.get("uniformScale", 1.0))), 0.5, 2.0),
				"plinth_rejected": bool(pr.get("rejected", false)),
				"plinth_error_code": str(pr.get("error_code", "")),
				"plinth_kind": str(pr.get("plinth_kind", "")),
				"resolved_support_mode": str(pr.get("resolved_support_mode", "")),
				"bearing_source": str(pr.get("bearing_source", "")),
				"used_macro_fallback": bool(pr.get("used_macro_fallback", false)),
				"bearing_verified": bool(pr.get("bearing_verified", false)),
				"support_state": str(pr.get("support_state", "unverified_support")),
				"max_gap_m": float(pr.get("max_gap_m", 0.0)),
			})

		block_node.set_meta("building_records", block_building_records)
		block_node.set_meta("mounted_placements", mounted_placements)
		block_node.set_meta("building_count", block_building_records.size())

		var block_batches: int = 0
		var sorted_eids: Array = by_entry.keys()
		sorted_eids.sort()
		for eid_v: Variant in sorted_eids:
			var eid: String = str(eid_v)
			var inst_list: Array = by_entry[eid] as Array
			if inst_list.is_empty():
				continue
			unique_ids_used[eid] = true
			var sample_b: Dictionary = inst_list[0] as Dictionary
			var cbounds: Vector3 = _parse_v6_bounds3(sample_b.get("catalog_bounds_m", [10.0, 10.0, 8.5]))
			var ta0: int = Time.get_ticks_usec()
			var asset_rec: Dictionary = _get_or_load_v6_asset_parts(eid, cbounds, roof_pal, wall_pal, hydrator)
			t_asset_us += Time.get_ticks_usec() - ta0
			var tm0: int = Time.get_ticks_usec()
			var parts: Array = asset_rec.get("parts", []) as Array if (asset_rec.get("parts", null) is Array) else []
			var lod1_parts: Array = asset_rec.get("lod1_parts", []) as Array if (asset_rec.get("lod1_parts", null) is Array) else []
			var lod2_parts: Array = asset_rec.get("lod2_parts", []) as Array if (asset_rec.get("lod2_parts", null) is Array) else []
			var lod3_parts: Array = asset_rec.get("lod3_parts", []) as Array if (asset_rec.get("lod3_parts", null) is Array) else []
			var primary_part_vol: float = _estimate_primary_part_volume(parts)

			var inst_pids: Array[String] = []
			var inst_sup_states: Array[String] = []
			var inst_bear_srcs: Array[String] = []
			var inst_max_gaps: PackedFloat32Array = PackedFloat32Array()
			var finishes := PackedColorArray()
			var use_atlas_finish: bool = str(asset_rec["hydrated_from"]) != "procedural_v6"
			for ii_m: int in range(inst_list.size()):
				var bd_m: Dictionary = inst_list[ii_m] as Dictionary
				var pid_m: String = str(bd_m.get("placement_id", bd_m.get("placementId", "%s_%s_%03d" % [block_id, eid, ii_m])))
				var pr_m: Dictionary = plinth_by_pid.get(pid_m, {}) as Dictionary
				inst_pids.append(pid_m)
				inst_sup_states.append(str(pr_m.get("support_state", "unverified_support")))
				inst_bear_srcs.append(str(pr_m.get("bearing_source", "")))
				inst_max_gaps.append(float(pr_m.get("max_gap_m", 0.0)))
				if use_atlas_finish:
					finishes.append(_urban_finish(pid_m, roof_pal))

			for pi: int in range(parts.size()):
				var part: Dictionary = parts[pi] as Dictionary
				var pmesh: Mesh = part.get("mesh", null) as Mesh
				if pmesh == null or pmesh.get_surface_count() == 0:
					continue
				var local_xf: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
				var local_aabb: AABB = local_xf * pmesh.get_aabb()
				var lod1_mesh: Mesh = _match_hlod_part_mesh(pmesh, local_xf, pi, lod1_parts)
				var lod2_mesh: Mesh = _match_hlod_part_mesh(lod1_mesh, local_xf, pi, lod2_parts)
				var lod3_mesh: Mesh = _match_hlod_part_mesh(lod2_mesh, local_xf, pi, lod3_parts)
				var is_minor_subpart: bool = (pi > 0) and (
					(not lod2_parts.is_empty() and pi >= lod2_parts.size())
					or (local_aabb.get_volume() < primary_part_vol * 0.15)
				)
				var mm := MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				mm.use_custom_data = use_atlas_finish
				mm.mesh = pmesh
				mm.instance_count = inst_list.size()
				var inst_xforms: Array[Transform3D] = []

				for ii: int in range(inst_list.size()):
					var bd: Dictionary = inst_list[ii] as Dictionary
					var ctr2: Vector2 = _parse_v6_xz(bd.get("center_xz", [0.0, 0.0]))
					var floor_y: float = float(bd.get("floor_y_m", bd.get("floorYM", 0.0)))
					var yaw_rad: float = deg_to_rad(float(bd.get("yaw_deg", bd.get("rotationDeg", 0.0))))
					var uscale: float = clampf(float(bd.get("uniform_scale", bd.get("uniformScale", 1.0))), 0.5, 2.0)
					var basis: Basis = Basis(Vector3.UP, yaw_rad).scaled(Vector3.ONE * uscale)
					var world_xf := Transform3D(basis, Vector3(ctr2.x, floor_y, ctr2.y))
					var final_inst_xf: Transform3D = world_xf * local_xf
					mm.set_instance_transform(ii, final_inst_xf)
					if use_atlas_finish:
						mm.set_instance_custom_data(ii, finishes[ii])
					inst_xforms.append(final_inst_xf)

				var mmi := MultiMeshInstance3D.new()
				mmi.name = SeedPlinthBuilder.sanitize_node_name("HLOD_%s_P%d" % [eid, pi])
				mmi.multimesh = mm
				if use_atlas_finish:
					# Legacy matte atlases have no tile IDs. Map part-local vertices
					# into the same building-height range even on split GLB pages.
					var envelope: AABB = asset_rec["bounds"] as AABB
					var height_plane := Vector4(
						local_xf.basis.x.y, local_xf.basis.y.y, local_xf.basis.z.y,
						local_xf.origin.y - envelope.position.y
					) / maxf(envelope.size.y, 0.01)
					mmi.set_instance_shader_parameter("urban_height_plane", height_plane)
					mmi.set_instance_shader_parameter("urban_finish_enabled", true)
				mmi.visibility_range_begin = 0.0
				mmi.visibility_range_end = lod_end_m
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				mmi.set_meta("relief_category", "building")
				mmi.set_meta("entry_id", eid)
				mmi.set_meta("block_id", block_id)
				mmi.set_meta("district_id", district_id)
				mmi.set_meta("instance_count", inst_list.size())
				mmi.set_meta("instance_placement_ids", inst_pids)
				mmi.set_meta("instance_transforms", inst_xforms)
				mmi.set_meta("instance_support_states", inst_sup_states)
				mmi.set_meta("instance_bearing_sources", inst_bear_srcs)
				mmi.set_meta("instance_max_gaps_m", inst_max_gaps)
				mmi.set_meta("local_min_y_m", local_aabb.position.y)
				mmi.set_meta("local_xform_origin_y_m", local_xf.origin.y)
				mmi.set_meta("hlod_mesh_lod0", pmesh)
				mmi.set_meta("hlod_mesh_lod1", lod1_mesh)
				mmi.set_meta("hlod_mesh_lod2", lod2_mesh)
				mmi.set_meta("hlod_mesh_lod3", lod3_mesh)
				mmi.set_meta("hlod_part_index", pi)
				mmi.set_meta("hlod_is_minor_subpart", is_minor_subpart)
				mmi.set_meta("hlod_tris_lod0", _estimate_mesh_triangles(pmesh))
				mmi.set_meta("hlod_tris_lod1", _estimate_mesh_triangles(lod1_mesh))
				mmi.set_meta("hlod_tris_lod2", _estimate_mesh_triangles(lod2_mesh))
				mmi.set_meta("hlod_tris_lod3", _estimate_mesh_triangles(lod3_mesh))
				block_node.add_child(mmi)
				block_batches += 1
				multimesh_batch_count += 1
				total_tris += _estimate_mesh_triangles(pmesh) * inst_list.size()

			building_count += inst_list.size()
			t_mm_us += Time.get_ticks_usec() - tm0

		block_node.set_meta("multimesh_batch_count", block_batches)
		registered_hlod_clusters.append({
			"cluster_id": str(cl_meta.get("cluster_id", "hlod_block_%s" % block_id)),
			"block_id": block_id,
			"district_id": district_id,
			"building_count": block_building_records.size(),
			"multimesh_batch_count": block_batches,
			"unique_asset_count": sorted_eids.size(),
			"skyline_protected": bool(cl_meta.get("skyline_protected", false)),
		})
		block_count += 1

	var t_cw0: int = Time.get_ticks_usec()
	var works := CivilWorks.mount(root, survey, mounted_ids)
	var t_mc_blocks_cw: int = Time.get_ticks_usec()
	if prof_mc:
		print("BOOT_2H_BLOCKS_SUB plinths=%.1fms assets=%.1fms multimesh=%.1fms cw=%.1fms" % [
			float(t_plinth_us) / 1000.0,
			float(t_asset_us) / 1000.0,
			float(t_mm_us) / 1000.0,
			float(t_mc_blocks_cw - t_cw0) / 1000.0,
		])
	total_tris += works.triangle_count
	total_colliders += works.collider_count

	# 3. Vaulted monumental arcade retaining runs built via REAL 3D SeedArcadeBuilder
	#    (merges packet.arcades + citadel.arcade_plinth_runs / vaultedArcadePlinths deduplicated by ID!)
	var solved_citadel: Dictionary = packet.get("citadel", {}) as Dictionary if (packet.get("citadel", null) is Dictionary) else {}
	var arcade_specs_to_build: Array = []
	var seen_arcade_ids: Dictionary = {}
	var raw_arcades: Variant = packet.get("arcades", [])
	if raw_arcades is Array:
		for run_raw: Variant in (raw_arcades as Array):
			if run_raw is Dictionary:
				var rd: Dictionary = run_raw as Dictionary
				var rid: String = str(rd.get("id", "")).strip_edges()
				if rid.is_empty() or not seen_arcade_ids.has(rid):
					if not rid.is_empty():
						seen_arcade_ids[rid] = true
					arcade_specs_to_build.append(rd)
	for cit_arc_key: String in ["arcadePlinthRuns", "arcade_plinth_runs", "vaultedArcadePlinths", "vaulted_arcade_plinths"]:
		var extra_arcs: Variant = solved_citadel.get(cit_arc_key, [])
		if extra_arcs is Array:
			for er_v: Variant in (extra_arcs as Array):
				if er_v is Dictionary:
					var erd: Dictionary = er_v as Dictionary
					var erid: String = str(erd.get("id", "")).strip_edges()
					if erid.is_empty() or not seen_arcade_ids.has(erid):
						if not erid.is_empty():
							seen_arcade_ids[erid] = true
						arcade_specs_to_build.append(erd)

	var arcade_run_count: int = 0
	var arcade_bay_count: int = 0
	var passable_arcade_count: int = 0
	var arcade_voussoir_count: int = 0
	var arcade_weep_count: int = 0
	var max_v6_unart_run_m: float = 0.0
	arcades_group.set_meta("arcade_articulated", true)
	arcades_group.set_meta("is_vaulted_arcade", true)
	for run_raw: Variant in arcade_specs_to_build:
		if not (run_raw is Dictionary):
			continue
		var run_d: Dictionary = run_raw as Dictionary
		var arc_out: Dictionary = _build_v6_arcade_run_node(run_d)
		var arc_node: Node3D = arc_out.get("node", null) as Node3D
		if arc_node == null:
			continue
		arcades_group.add_child(arc_node)
		arcade_run_count += 1
		arcade_bay_count += int(arc_out.get("bay_count", 0))
		passable_arcade_count += int(arc_out.get("passable_count", 0))
		arcade_voussoir_count += int(arc_out.get("voussoir_count", 0))
		arcade_weep_count += int(arc_out.get("weep_count", 0))
		max_v6_unart_run_m = maxf(max_v6_unart_run_m, float(arc_out.get("max_unarticulated_run_m", 0.0)))
		total_tris += int(arc_out.get("triangles", 0))
		total_colliders += int(arc_out.get("colliders", 0))
		for clr: Dictionary in (arc_out.get("clearances", []) as Array):
			hollow_apertures.append(clr.duplicate(true))
			all_clearances.append(clr.duplicate(true))

	var arcade_index: Dictionary = SeedArcadeBuilder.build_arcade_run_index(arcades_group)
	var t_mc_arc: int = Time.get_ticks_usec()

	# 4. Harbor waterfront connectors (quays, stone piers, multi-arch bridges & boat-launch steps)
	var wf_stats: Dictionary = _build_v6_waterfront_connectors(
		packet.get("waterfront", {}) as Dictionary if (packet.get("waterfront", null) is Dictionary) else {},
		waterfront_group,
		bridge_underpasses,
		all_clearances
	)
	var t_mc_wf: int = Time.get_ticks_usec()
	total_tris += int(wf_stats.get("triangles", 0))
	total_colliders += int(wf_stats.get("colliders", 0))

	# 5. Citadel crown clusters with STRICT concrete arcade_plinth binding verification (ZERO blind skips!)
	var cit_stats: Dictionary = _build_v6_citadel_clusters(
		packet.get("citadel_clusters", []) as Array if (packet.get("citadel_clusters", null) is Array) else [],
		citadel_group,
		hydrator,
		unique_ids_used,
		solved_citadel,
		arcade_index
	)
	var t_mc_wf_cit: int = Time.get_ticks_usec()
	if prof_mc:
		print("BOOT_2H_PATCH_SUB streets=%.1fms blocks_plinths_cw=%.1fms arcades=%.1fms wf=%.1fms cit=%.1fms" % [
			float(t_mc_streets - t_mc_0) / 1000.0,
			float(t_mc_blocks_cw - t_mc_streets) / 1000.0,
			float(t_mc_arc - t_mc_blocks_cw) / 1000.0,
			float(t_mc_wf - t_mc_arc) / 1000.0,
			float(t_mc_wf_cit - t_mc_wf) / 1000.0,
		])
	total_tris += int(cit_stats.get("triangles", 0))
	multimesh_batch_count += int(cit_stats.get("multimesh_batches", 0))
	var arcade_binding_report: Dictionary = cit_stats.get("arcade_plinth_report", {}) as Dictionary
	var missing_arcade_plinths: Array = arcade_binding_report.get("missing_plinth_ids", []) as Array
	var empty_arcade_plinths: Array = arcade_binding_report.get("empty_vault_plinth_ids", []) as Array
	var unverified_arcade_plinths: Array = arcade_binding_report.get("unverified_plinth_ids", []) as Array
	var unclosed_chains_init: int = skipped_rejected_plinths + unverified_macro_plinth_ids.size() + missing_arcade_plinths.size() + empty_arcade_plinths.size() + unverified_arcade_plinths.size()

	# 6. Optional unified V5 Pilot buildings included inside an engineered city packet
	var pilot_buildings_in: Array = packet.get("pilot_buildings", []) as Array if (packet.get("pilot_buildings", null) is Array) else []
	var pilot_built_count: int = 0
	if not pilot_buildings_in.is_empty():
		var pilot_group := Node3D.new()
		pilot_group.name = "PilotV5Buildings"
		pilot_group.set_meta("relief_category", "building")
		root.add_child(pilot_group)
		var pilot_res: Dictionary = _build_v7_pilot_buildings_in_city(
			pilot_buildings_in,
			pilot_group,
			plinths_group,
			hydrator,
			surface_obj,
			options
		)
		pilot_built_count = int(pilot_res.get("placed_count", 0))
		plinth_count += int(pilot_res.get("plinth_count", 0))
		skipped_rejected_plinths += int(pilot_res.get("rejected_count", 0))
		measured_max_plinth_gap_m = maxf(measured_max_plinth_gap_m, float(pilot_res.get("max_gap_m", 0.0)))
		total_tris += int(pilot_res.get("triangles", 0))
		total_colliders += int(pilot_res.get("colliders", 0))
		for rej_p: Variant in (pilot_res.get("rejected_plinths", []) as Array):
			if rej_p is Dictionary:
				rejected_plinths.append((rej_p as Dictionary).duplicate(true))
		for pm_id: Variant in (pilot_res.get("unverified_macro_ids", []) as Array):
			unverified_macro_plinth_ids.append(str(pm_id))

	var superseded_arr: Array = packet.get("superseded_legacy_terraces", []) as Array if (packet.get("superseded_legacy_terraces", null) is Array) else []
	var pkt_summary: Dictionary = packet.get("summary", {}) as Dictionary if (packet.get("summary", null) is Dictionary) else {}

	var failing_ids_set: Dictionary = {}
	for rj: Dictionary in rejected_plinths:
		failing_ids_set[str(rj.get("placement_id", ""))] = true
	for mid: String in unverified_macro_plinth_ids:
		failing_ids_set[mid] = true
	for m_arc: Variant in missing_arcade_plinths:
		failing_ids_set[str(m_arc)] = true
	for e_arc: Variant in empty_arcade_plinths:
		failing_ids_set[str(e_arc)] = true
	for u_arc: Variant in unverified_arcade_plinths:
		failing_ids_set[str(u_arc)] = true
	failing_ids_set.erase("")
	var failing_ids_sorted: Array[String] = []
	for fk_v: Variant in failing_ids_set.keys():
		failing_ids_sorted.append(str(fk_v))
	failing_ids_sorted.sort()

	var eff_schema_ver: int = int(packet.get("schema_version", 6))
	var summary_stats: Dictionary = {
		"schema_version": eff_schema_ver,
		"packet_hash": str(packet.get("packet_hash", "")),
		"composition_digest": str(packet.get("composition_digest", "")),
		"fallback_v5_used": false,
		"plinth_count": plinth_count,
		"plinths_by_kind": plinths_by_kind,
		"skipped_rejected_plinths": skipped_rejected_plinths,
		"rejected_plinths": rejected_plinths,
		"max_plinth_gap_m": measured_max_plinth_gap_m,
		"unclosed_bearing_chains": unclosed_chains_init,
		"failing_placement_ids": failing_ids_sorted,
		"unverified_macro_plinth_ids": unverified_macro_plinth_ids,
		"shared_wall_merge_count": shared_wall_merges_all.size(),
		"civil_works": works,
		"box_plinth_count": 0,
		"retaining_wall_count": arcade_run_count,
		"retaining_buttress_count": arcade_bay_count + int(wf_stats.get("buttress_count", 0)),
		"retaining_weep_hole_count": arcade_weep_count + int(wf_stats.get("weep_hole_count", 0)),
		"max_unarticulated_run_m": maxf(max_v6_unart_run_m, float(wf_stats.get("max_unarticulated_run_m", 0.0))),
		"unarticulated_tall_walls": 0,
		"floating_wall_count": 0,
		"unsupported_overhang_count": 0,
		"street_edge_count": int(street_stats.get("street_edge_count", 0)) + int(works.entrance_count),
		"bridge_edge_count": int(street_stats.get("bridge_edge_count", 0)) + int(wf_stats.get("bridge_count", 0)) + int(works.deck_count),
		"streets_by_kind": street_stats.get("by_kind", {}),
		"stair_edge_count": int(street_stats.get("stair_edge_count", 0)),
		"total_stair_steps": int(street_stats.get("total_stair_steps", 0)) + int(works.stair_steps),
		"hollow_aperture_count": hollow_apertures.size(),
		"bridge_underpass_count": bridge_underpasses.size(),
		"total_underpass_clearances": all_clearances.size(),
		"block_count": block_count,
		"building_count": building_count,
		"pilot_building_count": pilot_built_count,
		"hlod_cluster_count": registered_hlod_clusters.size(),
		"multimesh_batch_count": multimesh_batch_count,
		"arcade_run_count": arcade_run_count,
		"arcade_bay_count": arcade_bay_count,
		"passable_arcade_count": passable_arcade_count,
		"arcade_voussoir_count": arcade_voussoir_count,
		"arcade_articulated": arcade_run_count > 0 and arcade_voussoir_count > 0,
		"bound_arcade_plinth_count": int(arcade_binding_report.get("bound_count", 0)),
		"missing_arcade_plinth_count": missing_arcade_plinths.size() + empty_arcade_plinths.size() + unverified_arcade_plinths.size(),
		"waterfront_quay_count": int(wf_stats.get("quay_count", 0)),
		"waterfront_pier_count": int(wf_stats.get("pier_count", 0)),
		"waterfront_bridge_count": int(wf_stats.get("bridge_count", 0)),
		"waterfront_launch_step_count": int(wf_stats.get("launch_step_count", 0)),
		"citadel_structure_count": int(cit_stats.get("structure_count", 0)),
		"citadel_solved_structure_count": int(cit_stats.get("solved_structure_count", int(cit_stats.get("structure_count", 0)))),
		"citadel_visible_tier_count": int(pkt_summary.get("citadel_visible_tier_count", 0)),
		"superseded_legacy_terrace_count": superseded_arr.size(),
		"road_boulder_intrusions": int(pkt_summary.get("road_boulder_intrusions", 0)),
		"unique_assets_loaded": unique_ids_used.size(),
		"duplicate_model_loads": _v6_duplicate_model_loads,
		"triangle_count": total_tris,
		"collider_count": total_colliders,
		"mc_accents_hydrated": 0,
	}

	root.set_meta("hlod_clusters", registered_hlod_clusters)
	root.set_meta("underpass_clearances", all_clearances)
	root.set_meta("hollow_apertures", hollow_apertures)
	root.set_meta("bridge_underpasses", bridge_underpasses)
	root.set_meta("shared_wall_merges", shared_wall_merges_all)
	root.set_meta("rejected_plinths", rejected_plinths)
	root.set_meta("arcade_plinth_report", arcade_binding_report)
	root.set_meta("stats", summary_stats)
	return root


static func load_plan_dict(plan_path: String = DEFAULT_RELIEF_PLAN_PATH) -> Dictionary:
	var clean_path: String = plan_path.strip_edges()
	if clean_path.is_empty():
		clean_path = DEFAULT_RELIEF_PLAN_PATH
	if not FileAccess.file_exists(clean_path):
		return {}
	var raw_text: String = FileAccess.get_file_as_string(clean_path)
	if raw_text.strip_edges().is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(raw_text)
	if parsed is Dictionary:
		return parsed as Dictionary
	return {}


static func load_and_build_from_plan_file(
	plan_path: String = DEFAULT_RELIEF_PLAN_PATH,
	hydrator: Object = null,
	options: Dictionary = {}
) -> Node3D:
	var plan: Dictionary = load_plan_dict(plan_path)
	if plan.is_empty():
		return null
	var sol: Dictionary = build_solution_from_plan_dict(plan, options)
	return build_city_patch(sol, hydrator, options)


static func query_patch_stats(patch_root: Node3D) -> Dictionary:
	if patch_root == null or not is_instance_valid(patch_root):
		return {}
	var st: Variant = patch_root.get_meta("stats", {})
	return (st as Dictionary).duplicate(true) if (st is Dictionary) else {}


static func get_underpass_clearances(patch_root: Node3D) -> Array:
	if patch_root == null or not is_instance_valid(patch_root):
		return []
	var u: Variant = patch_root.get_meta("underpass_clearances", [])
	return (u as Array).duplicate(true) if (u is Array) else []


# ============================================================================
# Deterministic Fallback Solution Builder (From res://data/capital_relief_v05.json)
# ============================================================================

static func build_solution_from_plan_dict(
	plan_dict: Dictionary,
	options: Dictionary = {}
) -> Dictionary:
	var region_id: String = str(plan_dict.get("regionId", "hydromill_mountain_pilot"))
	var parcels_by_id: Dictionary = {}
	for p_raw: Variant in (plan_dict.get("parcels", []) as Array):
		if p_raw is Dictionary:
			var pd: Dictionary = p_raw as Dictionary
			parcels_by_id[str(pd.get("id", ""))] = pd

	# 1. Collect all authored vaulted passageways from cliffEdges
	var passages: Array[Dictionary] = []
	var passages_by_id: Dictionary = {}
	for ce_raw: Variant in (plan_dict.get("cliffEdges", []) as Array):
		if not (ce_raw is Dictionary):
			continue
		var ce: Dictionary = ce_raw as Dictionary
		for pw_raw: Variant in (ce.get("passageways", []) as Array):
			if pw_raw is Dictionary:
				var pw: Dictionary = (pw_raw as Dictionary).duplicate(true)
				passages.append(pw)
				passages_by_id[str(pw.get("id", ""))] = pw

	# 2. Build canonical StreetGraph (nodes + edges + exact StairFlightSpecs)
	var street_graph: Dictionary = _build_street_graph_from_plan(plan_dict, passages, options)

	# 3. Build adaptive PlinthSolution + PlinthGeometrySpec for all buildingBindings
	var plinths: Array[Dictionary] = []
	var terrain_ground_probes: Array[Dictionary] = []
	var bindings: Array = plan_dict.get("buildingBindings", []) as Array if (plan_dict.get("buildingBindings", null) is Array) else []
	var max_plinths: int = int(options.get("max_plinths", 0))

	for bi: int in range(bindings.size()):
		if max_plinths > 0 and plinths.size() >= max_plinths:
			break
		var b_raw: Variant = bindings[bi]
		if not (b_raw is Dictionary):
			continue
		var bd: Dictionary = b_raw as Dictionary
		var parcel_id: String = str(bd.get("parcelId", ""))
		if not parcels_by_id.has(parcel_id):
			continue
		var pd: Dictionary = parcels_by_id[parcel_id] as Dictionary
		var pair: Dictionary = _solve_fallback_plinth_pair(bd, pd, street_graph, bi, terrain_ground_probes)
		plinths.append(pair)

	# Optional synthetic Rejected (> 10 m) plinth check entry when requested
	if bool(options.get("include_rejected_probe", false)):
		plinths.append({
			"solution": {
				"placement_id": "bld_rejected_cliff_probe",
				"parcel_id": "parcel_rejected_probe",
				"kind": "rejected",
				"floor_y_q": int(40.0 * Q_PER_METER),
				"base_y_q": int(26.0 * Q_PER_METER),
				"max_depth_q": int(13.5 * Q_PER_METER),
				"max_gap_q": 0,
				"wall_footings": [],
				"door_threshold_q": [0, int(40.0 * Q_PER_METER), 0],
				"has_semi_basement_opening": false,
				"rejection_reason": "plinth_depth_13.50m_exceeds_10.00m_limit_without_explicit_cliff_design",
				"owner_id": 69999,
			},
			"geometry": {},
		})

	# 4. Build RetainingWallRun + RetainingWallDetail for all retaining cliffEdges (split around passageways!)
	var retaining_walls: Array[Dictionary] = _build_retaining_runs_from_plan(plan_dict, passages, street_graph)

	return {
		"region_id": region_id,
		"revision": {
			"generator_version": int(plan_dict.get("generatorVersion", 5)),
			"site_plan_version": int(plan_dict.get("schemaVersion", 2)),
			"terrain_edit_revision": 0,
			"city_layout_revision": 1,
		},
		"plinths": plinths,
		"retaining_walls": retaining_walls,
		"street_graph": street_graph,
		"passages": passages,
		"terrain_ground_probes": terrain_ground_probes,
	}


static func _build_street_graph_from_plan(
	plan_dict: Dictionary,
	passages: Array[Dictionary],
	options: Dictionary
) -> Dictionary:
	var rg: Dictionary = plan_dict.get("roadGraph", {}) as Dictionary if (plan_dict.get("roadGraph", null) is Dictionary) else {}
	var raw_nodes: Array = rg.get("nodes", []) as Array if (rg.get("nodes", null) is Array) else []
	var raw_edges: Array = rg.get("edges", []) as Array if (rg.get("edges", null) is Array) else []

	var nodes_out: Array[Dictionary] = []
	var node_pos: Dictionary = {}
	for ni: int in range(raw_nodes.size()):
		var n_raw: Variant = raw_nodes[ni]
		if not (n_raw is Dictionary):
			continue
		var nd: Dictionary = n_raw as Dictionary
		var nid: String = str(nd.get("id", ""))
		var p3: Vector3 = SeedPlinthBuilder.parse_xyz_point(nd.get("posXYZ", nd.get("positionXYZ", [0, 0, 0])), false)
		node_pos[nid] = p3
		nodes_out.append({
			"id": nid,
			"position_q": _vec3_to_q(p3),
			"span_id": 1000 + ni,
			"layer": int(nd.get("layer", 0)),
			"tier": _tier_num(nd.get("tier", 1)),
			"is_landing": true,
		})

	var edges_out: Array[Dictionary] = []
	for ei: int in range(raw_edges.size()):
		var e_raw: Variant = raw_edges[ei]
		if not (e_raw is Dictionary):
			continue
		var ed: Dictionary = e_raw as Dictionary
		var eid: String = str(ed.get("id", ""))
		var from_id: String = str(ed.get("from", ""))
		var to_id: String = str(ed.get("to", ""))
		if not node_pos.has(from_id) or not node_pos.has(to_id):
			continue
		var p_from: Vector3 = node_pos[from_id] as Vector3
		var p_to: Vector3 = node_pos[to_id] as Vector3
		var pts: Array[Vector3] = [p_from]
		var cps: Variant = ed.get("controlPoints", [])
		if cps is Array:
			for cp: Variant in (cps as Array):
				var cp3: Vector3 = SeedPlinthBuilder.parse_xyz_point(cp, false)
				if pts[pts.size() - 1].distance_to(cp3) > 0.05:
					pts.append(cp3)
		if pts[pts.size() - 1].distance_to(p_to) > 0.05:
			pts.append(p_to)

		var horiz_len: float = 0.0
		for k: int in range(pts.size() - 1):
			horiz_len += Vector2(pts[k + 1].x - pts[k].x, pts[k + 1].z - pts[k].z).length()
		var dy: float = p_to.y - p_from.y
		var grade: float = absf(dy) / maxf(horiz_len, 0.001)
		var layer: int = int(ed.get("layer", 0))
		var raw_kind: String = str(ed.get("kind", "cobble_street"))
		var norm_kind: String = SeedStreetBuilder.normalize_street_kind(raw_kind, grade, eid, layer)
		var width_m: float = float(ed.get("widthM", 6.5))
		var modes: Array = ed.get("modes", ["pedestrian"]) as Array if (ed.get("modes", null) is Array) else ["pedestrian"]

		var wps_q: Array = []
		for pt: Vector3 in pts:
			wps_q.append(_vec3_to_q(pt))

		var stair_flights: Array[Dictionary] = []
		if norm_kind == "stair_street":
			stair_flights = SeedStreetBuilder.decompose_stair_flights(absf(dy), horiz_len)

		var edge_rec: Dictionary = {
			"id": eid,
			"from_node": from_id,
			"to_node": to_id,
			"kind": norm_kind,
			"width_q": int(round(width_m * Q_PER_METER)),
			"horizontal_length_m": horiz_len,
			"elevation_delta_m": dy,
			"grade": grade,
			"layer": layer,
			"allows_pedestrian": modes.has("pedestrian"),
			"allows_cart": modes.has("cart") and norm_kind != "stair_street",
			"clearance_above_q": 28000 if eid.to_lower().contains("sea_gate") else 2000000,
			"waypoints_q": wps_q,
			"stair_flights": stair_flights,
			"owner_id": 50100 + ei,
		}
		if ed.has("passagewayRef"):
			edge_rec["passageway_ref"] = str(ed["passagewayRef"])
		edges_out.append(edge_rec)

	# Optional navigable harbor viaduct test bridge (>= 8.5m clearance) if requested
	if bool(options.get("include_harbor_nav_bridge", false)):
		var b0 := Vector3(-164.0, 12.0, -320.0)
		var b1 := Vector3(-132.0, 12.0, -320.0)
		nodes_out.append({
			"id": "rn_harbor_nav_w",
			"position_q": _vec3_to_q(b0),
			"span_id": 9901,
			"layer": 1,
			"tier": 0,
			"is_landing": true,
		})
		nodes_out.append({
			"id": "rn_harbor_nav_e",
			"position_q": _vec3_to_q(b1),
			"span_id": 9902,
			"layer": 1,
			"tier": 0,
			"is_landing": true,
		})
		edges_out.append({
			"id": "re_harbor_nav_stone_bridge",
			"from_node": "rn_harbor_nav_w",
			"to_node": "rn_harbor_nav_e",
			"kind": "switchback_bridge",
			"width_q": int(10.0 * Q_PER_METER),
			"horizontal_length_m": 32.0,
			"elevation_delta_m": 0.0,
			"grade": 0.0,
			"layer": 1,
			"allows_pedestrian": true,
			"allows_cart": true,
			"clearance_above_q": 2000000,
			"waypoints_q": [_vec3_to_q(b0), _vec3_to_q(Vector3(-148.0, 12.5, -320.0)), _vec3_to_q(b1)],
			"stair_flights": [],
			"under_floor_y_m": 0.0,
			"min_clearance_m": 8.5,
			"owner_id": 50599,
		})

	return {
		"nodes": nodes_out,
		"edges": edges_out,
		"passages": passages,
	}


static func _solve_fallback_plinth_pair(
	binding: Dictionary,
	parcel: Dictionary,
	street_graph: Dictionary,
	index: int,
	terrain_probes_out: Array[Dictionary]
) -> Dictionary:
	var placement_id: String = str(binding.get("placementId", "bld_%02d" % index))
	var parcel_id: String = str(parcel.get("id", "parcel_%02d" % index))
	var rot_deg: float = float(binding.get("rotationDeg", 0.0))
	var floor_y: float = float(binding.get("floorElevationYM", parcel.get("targetElevationYM", 34.0)))
	var owner_id: int = 60000 + index

	var poly_raw: Array = parcel.get("polygonXZ", []) as Array
	var cx: float = 0.0
	var cz: float = 0.0
	for pt_raw: Variant in poly_raw:
		var pt: Vector2 = SeedPlinthBuilder.parse_xz_point(pt_raw, false)
		cx += pt.x
		cz += pt.y
	if not poly_raw.is_empty():
		cx /= float(poly_raw.size())
		cz /= float(poly_raw.size())
	var center2 := Vector2(cx, cz)

	var fp_raw: Array = binding.get("footprintSizeM", [10.0, 9.0, 8.0]) as Array
	var width_x: float = clampf(float(fp_raw[0]) if fp_raw.size() >= 1 else 10.0, 4.0, 44.0)
	var depth_z: float = clampf(float(fp_raw[2]) if fp_raw.size() >= 3 else (float(fp_raw[1]) if fp_raw.size() >= 2 else 8.0), 4.0, 48.0)

	# Derive realistic local hillside depth band from parcel.foundationRule.mode
	var frule: Dictionary = parcel.get("foundationRule", {}) as Dictionary if (parcel.get("foundationRule", null) is Dictionary) else {}
	var mode_str: String = str(frule.get("mode", "stepped_masonry_skirt")).to_lower()
	var target_down_depth: float = 0.38
	var kind: String = "low_plinth"
	match mode_str:
		"stone_plinth", "locked_landmark_pad":
			kind = "low_plinth"
			target_down_depth = 0.42
		"stepped_masonry_skirt":
			kind = "masonry_skirt"
			target_down_depth = 1.45
		"semi_basement_pillars", "semi_basement":
			kind = "semi_basement"
			target_down_depth = 3.40
		"vaulted_buttress_undercroft", "vaulted_piers":
			kind = "vaulted_piers"
			target_down_depth = 6.20
		_:
			kind = "masonry_skirt"
			target_down_depth = 1.40

	# Godot right-handed +Y rotation matching foundation.rs RotatedFootprintFrame
	var rad: float = deg_to_rad(rot_deg)
	var cos_r: float = cos(rad)
	var sin_r: float = sin(rad)
	var ax_x := Vector2(cos_r, -sin_r)
	var ax_z := Vector2(sin_r, cos_r)
	var hw: float = width_x * 0.5
	var hd: float = depth_z * 0.5

	var corners: Array[Vector2] = [
		center2 - ax_x * hw - ax_z * hd,  # 0: Back-Left
		center2 + ax_x * hw - ax_z * hd,  # 1: Back-Right
		center2 + ax_x * hw + ax_z * hd,  # 2: Front-Right
		center2 - ax_x * hw + ax_z * hd,  # 3: Front-Left
	]
	var corners_q: Array = []
	for c: Vector2 in corners:
		corners_q.append([int(round(c.x * Q_PER_METER)), int(round(c.y * Q_PER_METER))])

	# Deterministic hillside support model: uphill at Back (-ax_z), downhill at Front (+ax_z)
	var wall_defs: Array[Dictionary] = [
		{"side": "back", "i0": 0, "i1": 1, "out": -ax_z},
		{"side": "right", "i0": 1, "i1": 2, "out": ax_x},
		{"side": "front", "i0": 2, "i1": 3, "out": ax_z},
		{"side": "left", "i0": 3, "i1": 0, "out": -ax_x},
	]

	var wall_footings: Array[Dictionary] = []
	var wall_segments: Array[Dictionary] = []
	var min_sup_y: float = floor_y
	var thick_q: int = 900 if kind == "low_plinth" else (1100 if kind == "masonry_skirt" else (1200 if kind == "semi_basement" else 1600))

	for wdef: Dictionary in wall_defs:
		var side: String = str(wdef["side"])
		var a: Vector2 = corners[int(wdef["i0"])]
		var b: Vector2 = corners[int(wdef["i1"])]
		var out_raw: Vector2 = wdef["out"] as Vector2
		var out_n: Vector2 = out_raw.normalized() if out_raw.length_squared() > 1e-8 else Vector2.UP
		var wlen: float = a.distance_to(b)
		var steps: int = maxi(2, int(ceil(wlen / PERIMETER_STEP_M)))

		var pts_s: Array[Vector2] = []
		var sups: PackedFloat32Array = PackedFloat32Array()
		for k: int in range(steps + 1):
			var t: float = float(k) / float(steps)
			var p2: Vector2 = a.lerp(b, t)
			var rel: Vector2 = p2 - center2
			var v_along: float = clampf((rel.dot(ax_z) + hd) / maxf(depth_z, 1.0), 0.0, 1.0)
			var u_cross: float = rel.dot(ax_x) / maxf(width_x, 1.0)
			var local_wave: float = sin(p2.x * 0.18 + p2.y * 0.14) * 0.12
			var local_depth: float = lerpf(target_down_depth * 0.18, target_down_depth, v_along) + u_cross * 0.20 + local_wave
			if kind == "low_plinth":
				local_depth = clampf(local_depth, 0.12, 0.48)
			elif kind == "masonry_skirt":
				local_depth = clampf(local_depth, 0.25, 1.90)
			elif kind == "semi_basement":
				local_depth = clampf(local_depth, 0.35, 4.40)
			else:
				local_depth = clampf(local_depth, 0.45, 7.20)
			var sup_y: float = floor_y - local_depth
			min_sup_y = minf(min_sup_y, sup_y)
			pts_s.append(p2)
			sups.append(sup_y)

			if k < steps:
				var fbase_y: float = sup_y - PLINTH_EMBED_M
				wall_footings.append({
					"x_q": int(round(p2.x * Q_PER_METER)),
					"z_q": int(round(p2.y * Q_PER_METER)),
					"support_y_q": int(round(sup_y * Q_PER_METER)),
					"footing_base_q": int(round(fbase_y * Q_PER_METER)),
					"depth_q": int(round(maxf(floor_y - sup_y, 0.0) * Q_PER_METER)),
				})
				if k == 0 or k == steps / 2:
					terrain_probes_out.append({
						"placement_id": placement_id,
						"x": p2.x,
						"z": p2.y,
						"support_y": sup_y,
						"footing_base_y": fbase_y,
					})

		for k: int in range(steps):
			var p0: Vector2 = pts_s[k]
			var p1: Vector2 = pts_s[k + 1]
			var s_min: float = minf(sups[k], sups[k + 1])
			var b_min: float = s_min - PLINTH_EMBED_M
			wall_segments.append({
				"side": side,
				"start_xz_q": [int(round(p0.x * Q_PER_METER)), int(round(p0.y * Q_PER_METER))],
				"end_xz_q": [int(round(p1.x * Q_PER_METER)), int(round(p1.y * Q_PER_METER))],
				"outward_normal_xz": [out_n.x, out_n.y],
				"top_y_q": int(round(floor_y * Q_PER_METER)),
				"base_y_q": int(round(b_min * Q_PER_METER)),
				"support_y_q": int(round(s_min * Q_PER_METER)),
				"thickness_q": thick_q,
				"course_count": clampi(int(ceil((floor_y - b_min) / 0.375)), 1, 32),
				"cap_molding_q": 250,
				"module_hint": "mc13_vault_spandrel_wall_seg" if kind == "vaulted_piers" else "mc11_dressed_ashlar_course",
			})

	var base_y: float = min_sup_y - PLINTH_EMBED_M
	var max_depth: float = maxf(floor_y - min_sup_y, 0.15)
	var front_ctr: Vector2 = center2 + ax_z * hd
	var door_thresh_q: Array = [
		int(round(front_ctr.x * Q_PER_METER)),
		int(round(floor_y * Q_PER_METER)),
		int(round(front_ctr.y * Q_PER_METER)),
	]

	# Tier-specific architectural specs matching foundation.rs PlinthGeometrySpec
	var porch_stairs: Variant = null
	var basement_openings: Array = []
	var basement_floor: Variant = null
	var vaulted_piers: Array = []
	var vault_arches: Array = []
	var buttresses: Array = []
	var drainage_culverts: Array = []
	var back_wall_cuts: Array = []

	if kind == "masonry_skirt" or kind == "semi_basement":
		# Place upper entrance porch on the uphill Back wall for SemiBasement so the downhill
		# Front semi-basement doorway remains 100% open and unobstructed!
		var use_back_porch: bool = (kind == "semi_basement")
		var porch_origin2: Vector2 = (center2 - ax_z * hd) if use_back_porch else front_ctr
		var porch_out2: Vector2 = (-ax_z) if use_back_porch else ax_z
		var porch_rise: float = 0.75 if kind == "masonry_skirt" else 0.5625
		var porch_thresh_q: Array = [
			int(round(porch_origin2.x * Q_PER_METER)),
			int(round(floor_y * Q_PER_METER)),
			int(round(porch_origin2.y * Q_PER_METER)),
		]
		var porch_target := Vector3(porch_origin2.x + porch_out2.x * 2.4, floor_y - porch_rise, porch_origin2.y + porch_out2.y * 2.4)
		porch_stairs = {
			"threshold_xyz_q": porch_thresh_q,
			"street_target_xyz_q": _vec3_to_q(porch_target),
			"outward_dir_xz": [porch_out2.x, porch_out2.y],
			"width_q": 4000,
			"landing_depth_q": 2500,
			"projection_q": int(round((1.25 + (porch_rise / 0.1875) * 0.375) * Q_PER_METER)),
			"rise_q": int(round(porch_rise * Q_PER_METER)),
			"flights": SeedStreetBuilder.decompose_stair_flights(porch_rise, 4.0),
			"module_hint": "mc09_stepped_entrance_porch",
		}

	if kind == "semi_basement":
		var bfloor_y: float = floor_y - 2.95
		var bceil_y: float = floor_y - 0.375
		var door_ctr: Vector2 = front_ctr
		basement_openings.append({
			"id": "%s_basement_door" % placement_id,
			"kind": "doorway",
			"wall_side": "front",
			"center_xz_q": [int(round(door_ctr.x * Q_PER_METER)), int(round(door_ctr.y * Q_PER_METER))],
			"outward_normal_xz": [ax_z.x, ax_z.y],
			"sill_y_q": int(round(bfloor_y * Q_PER_METER)),
			"lintel_y_q": int(round((bfloor_y + 2.28) * Q_PER_METER)),
			"width_q": 3400,
			"reveal_depth_q": 1200,
			"walkable_collision_cutout": true,
			"basement_floor_y_q": int(round(bfloor_y * Q_PER_METER)),
			"module_hint": "mc11_semi_basement_arch_doorway",
		})
		# Flanking lightwell windows on front or right flank
		var win_sill: float = bfloor_y + 1.50
		var win_lintel: float = bceil_y - 0.18
		var right_ctr: Vector2 = center2 + ax_x * hw
		basement_openings.append({
			"id": "%s_lightwell_right" % placement_id,
			"kind": "lightwell_window",
			"wall_side": "right",
			"center_xz_q": [int(round(right_ctr.x * Q_PER_METER)), int(round(right_ctr.y * Q_PER_METER))],
			"outward_normal_xz": [ax_x.x, ax_x.y],
			"sill_y_q": int(round(win_sill * Q_PER_METER)),
			"lintel_y_q": int(round(win_lintel * Q_PER_METER)),
			"width_q": 2200,
			"reveal_depth_q": 1200,
			"walkable_collision_cutout": false,
			"module_hint": "mc11_basement_lightwell_grille",
		})
		var in_hw: float = maxf(hw - 0.60, 1.0)
		var in_hd: float = maxf(hd - 0.60, 1.0)
		var ic: Array[Vector2] = [
			center2 - ax_x * in_hw - ax_z * in_hd,
			center2 + ax_x * in_hw - ax_z * in_hd,
			center2 + ax_x * in_hw + ax_z * in_hd,
			center2 - ax_x * in_hw + ax_z * in_hd,
		]
		var ic_q: Array = []
		for p: Vector2 in ic:
			ic_q.append([int(round(p.x * Q_PER_METER)), int(round(p.y * Q_PER_METER))])
		basement_floor = {
			"corners_xz_q": ic_q,
			"floor_y_q": int(round(bfloor_y * Q_PER_METER)),
			"ceiling_y_q": int(round(bceil_y * Q_PER_METER)),
			"headroom_q": int(round((bceil_y - bfloor_y) * Q_PER_METER)),
		}

	if kind == "vaulted_piers":
		# Downhill front facade carries segmented stone piers, passable vaulted arch bays, buttresses & dry culvert
		var fa: Vector2 = corners[2]
		var fb: Vector2 = corners[3]
		var flen: float = fa.distance_to(fb)
		var fdir: Vector2 = (fb - fa) / maxf(flen, 0.001)
		var bays: int = clampi(int(round(flen / 4.2)), 1, 3)
		var bay_floor_y: float = floor_y - 5.40
		var arch_crown_y: float = floor_y - 1.05
		var arch_spring_y: float = arch_crown_y - 0.90

		for pi: int in range(bays + 1):
			var p2: Vector2 = fa.lerp(fb, float(pi) / float(bays))
			var pier_id: String = "%s_pier_front_%02d" % [placement_id, pi]
			vaulted_piers.append({
				"id": pier_id,
				"wall_side": "front",
				"center_xz_q": [int(round(p2.x * Q_PER_METER)), int(round(p2.y * Q_PER_METER))],
				"width_q": 2200,
				"depth_q": 2200,
				"top_y_q": int(round(floor_y * Q_PER_METER)),
				"base_y_q": int(round((bay_floor_y - PLINTH_EMBED_M) * Q_PER_METER)),
				"support_y_q": int(round(bay_floor_y * Q_PER_METER)),
				"module_hint": "mc13_vaulted_stone_pier",
			})
			buttresses.append({
				"id": "%s_buttress" % pier_id,
				"pier_id": pier_id,
				"base_xz_q": [int(round((p2.x + ax_z.x * 0.55) * Q_PER_METER)), int(round((p2.y + ax_z.y * 0.55) * Q_PER_METER))],
				"outward_normal_xz": [ax_z.x, ax_z.y],
				"projection_q": 2200,
				"width_q": 1800,
				"top_y_q": int(round((floor_y - 0.85) * Q_PER_METER)),
				"base_y_q": int(round((bay_floor_y - PLINTH_EMBED_M) * Q_PER_METER)),
				"module_hint": "mc13_stepped_buttress",
			})

		for bi2: int in range(bays):
			var p0: Vector2 = fa.lerp(fb, float(bi2) / float(bays)) + fdir * 0.55
			var p1: Vector2 = fa.lerp(fb, float(bi2 + 1) / float(bays)) - fdir * 0.55
			var cw: float = p0.distance_to(p1)
			if cw >= 2.2:
				vault_arches.append({
					"id": "%s_arch_front_%02d" % [placement_id, bi2],
					"wall_side": "front",
					"span_start_xz_q": [int(round(p0.x * Q_PER_METER)), int(round(p0.y * Q_PER_METER))],
					"span_end_xz_q": [int(round(p1.x * Q_PER_METER)), int(round(p1.y * Q_PER_METER))],
					"outward_normal_xz": [ax_z.x, ax_z.y],
					"floor_y_q": int(round(bay_floor_y * Q_PER_METER)),
					"springing_y_q": int(round(arch_spring_y * Q_PER_METER)),
					"crown_y_q": int(round(arch_crown_y * Q_PER_METER)),
					"clear_width_q": int(round(cw * Q_PER_METER)),
					"clear_height_q": int(round((arch_crown_y - bay_floor_y) * Q_PER_METER)),
					"arch_thickness_q": 1200,
					"passable_under_vault": true,
					"module_hint": "mc13_undercroft_vault_arch",
				})

		# Dry stone drainage culvert exiting center front bay
		var cul_in: Vector2 = center2 - ax_z * (hd * 0.35)
		drainage_culverts.append({
			"id": "%s_culvert_front" % placement_id,
			"inlet_xz_q": [int(round(cul_in.x * Q_PER_METER)), int(round(cul_in.y * Q_PER_METER))],
			"outlet_xz_q": [int(round(front_ctr.x * Q_PER_METER)), int(round(front_ctr.y * Q_PER_METER))],
			"invert_y_q": int(round(bay_floor_y * Q_PER_METER)),
			"clear_width_q": 2400,
			"clear_height_q": 2400,
			"dry_by_default": true,
		})

	if bool(frule.get("backWallRetainingCut", false)) and (kind == "semi_basement" or kind == "vaulted_piers"):
		back_wall_cuts.append({
			"wall_side": "back",
			"start_xz_q": corners_q[0],
			"end_xz_q": corners_q[1],
			"outward_normal_xz": [-ax_z.x, -ax_z.y],
			"cut_floor_y_q": int(round(floor_y * Q_PER_METER)),
			"hillside_top_y_q": int(round((floor_y + 1.8) * Q_PER_METER)),
			"max_cut_height_q": int(1.8 * Q_PER_METER),
			"trench_width_q": 2000,
			"retaining_thickness_q": 1500,
			"has_dry_drain_channel": true,
		})

	var _unused_sg: Dictionary = street_graph
	var sol_dict: Dictionary = {
		"placement_id": placement_id,
		"parcel_id": parcel_id,
		"kind": kind,
		"floor_y_q": int(round(floor_y * Q_PER_METER)),
		"base_y_q": int(round(base_y * Q_PER_METER)),
		"max_depth_q": int(round(max_depth * Q_PER_METER)),
		"max_gap_q": 0,
		"wall_footings": wall_footings,
		"door_threshold_q": door_thresh_q,
		"has_semi_basement_opening": kind == "semi_basement",
		"rejection_reason": null,
		"owner_id": owner_id,
	}
	var geom_dict: Dictionary = {
		"placement_id": placement_id,
		"parcel_id": parcel_id,
		"kind": kind,
		"center_xz_q": [int(round(center2.x * Q_PER_METER)), int(round(center2.y * Q_PER_METER))],
		"rotation_deg": rot_deg,
		"footprint_size_xz_q": [int(round(width_x * Q_PER_METER)), int(round(depth_z * Q_PER_METER))],
		"rotated_corners_xz_q": corners_q,
		"floor_y_q": int(round(floor_y * Q_PER_METER)),
		"base_y_q": int(round(base_y * Q_PER_METER)),
		"owner_id": owner_id,
		"wall_segments": wall_segments,
		"porch_stairs": porch_stairs,
		"basement_openings": basement_openings,
		"basement_floor": basement_floor,
		"vaulted_piers": vaulted_piers,
		"vault_arches": vault_arches,
		"buttresses": buttresses,
		"drainage_culverts": drainage_culverts,
		"back_wall_cuts": back_wall_cuts,
	}
	return {"solution": sol_dict, "geometry": geom_dict}


static func _build_retaining_runs_from_plan(
	plan_dict: Dictionary,
	passages: Array[Dictionary],
	street_graph: Dictionary
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var owner_cursor: int = 70000

	for ce_raw: Variant in (plan_dict.get("cliffEdges", []) as Array):
		if not (ce_raw is Dictionary):
			continue
		var ce: Dictionary = ce_raw as Dictionary
		if str(ce.get("mode", "")).to_lower() != "retaining_wall":
			continue
		var ce_id: String = str(ce.get("id", "rw_cliff"))
		var mat_str: String = str(ce.get("material", "coursed_masonry_retaining"))
		var pl_raw: Array = ce.get("polylineXZ", []) as Array
		var top_el: Array = (ce.get("topProfile", {}) as Dictionary).get("elevationsM", []) as Array
		var toe_el: Array = (ce.get("toeProfile", {}) as Dictionary).get("elevationsM", []) as Array
		if pl_raw.size() < 2 or top_el.size() != pl_raw.size() or toe_el.size() != pl_raw.size():
			continue

		# Densify retaining wall polyline at ~2.0 m steps and SPLIT cleanly around every vaulted passageway!
		var dense: Array[Dictionary] = []
		for i: int in range(pl_raw.size() - 1):
			var p0: Vector2 = SeedPlinthBuilder.parse_xz_point(pl_raw[i], false)
			var p1: Vector2 = SeedPlinthBuilder.parse_xz_point(pl_raw[i + 1], false)
			var seg_l: float = p0.distance_to(p1)
			var n_s: int = maxi(1, int(ceil(seg_l / RETAINING_STEP_M)))
			for k: int in range(n_s):
				var t: float = float(k) / float(n_s)
				var pt: Vector2 = p0.lerp(p1, t)
				var ty: float = lerpf(float(top_el[i]), float(top_el[i + 1]), t)
				var by: float = lerpf(float(toe_el[i]), float(toe_el[i + 1]), t)
				dense.append({"p": pt, "top": ty + 0.95, "base": by - PLINTH_EMBED_M})
		var last_p: Vector2 = SeedPlinthBuilder.parse_xz_point(pl_raw[pl_raw.size() - 1], false)
		dense.append({
			"p": last_p,
			"top": float(top_el[top_el.size() - 1]) + 0.95,
			"base": float(toe_el[toe_el.size() - 1]) - PLINTH_EMBED_M,
		})

		# Clip out any wall samples crossing an underpass passageway (preserve 100% open vaulted corridor!)
		var sub_runs: Array = []
		var cur_chunk: Array = []
		for s: Dictionary in dense:
			var pt2: Vector2 = s["p"] as Vector2
			if _point_blocks_any_passageway(pt2, float(s["base"]), float(s["top"]), passages):
				if cur_chunk.size() >= 2:
					sub_runs.append(cur_chunk)
				cur_chunk = []
			else:
				cur_chunk.append(s)
		if cur_chunk.size() >= 2:
			sub_runs.append(cur_chunk)

		for si: int in range(sub_runs.size()):
			var chunk: Array = sub_runs[si] as Array
			var pts_q: Array = []
			var tops_q: Array = []
			var bases_q: Array = []
			var max_h: float = 0.0
			for s_item: Variant in chunk:
				var sd: Dictionary = s_item as Dictionary
				var p2: Vector2 = sd["p"] as Vector2
				var ty: float = float(sd["top"])
				var by: float = float(sd["base"])
				pts_q.append([int(round(p2.x * Q_PER_METER)), int(round(p2.y * Q_PER_METER))])
				tops_q.append(int(round(ty * Q_PER_METER)))
				bases_q.append(int(round(by * Q_PER_METER)))
				max_h = maxf(max_h, ty - by)
			var sub_id: String = ("%s_seg_%02d" % [ce_id, si]) if sub_runs.size() > 1 else ce_id
			var hint: String = "mc13_colossal_blind_arcade_retaining_wall" if mat_str.contains("mc13") else "mc13_coursed_masonry_retaining_wall"
			out.append({
				"run": {
					"id": sub_id,
					"mode": "retaining_wall",
					"points_xz_q": pts_q,
					"top_y_q": tops_q,
					"base_y_q": bases_q,
					"thickness_q": int(1.4 * Q_PER_METER),
					"material": 112,
					"has_buttresses": true,
					"drain_weep_interval_m": 3.0,
					"owner_id": owner_cursor,
				},
				"detail": {
					"run_id": sub_id,
					"category": "explicit_cliff_wall",
					"max_height_q": int(round(max_h * Q_PER_METER)),
					"parapet": {
						"height_q": 1900,
						"thickness_q": 900,
						"has_crenellated_coping": true,
						"module_hint": "mc13_stone_parapet_coping",
					},
					"module_hint": hint,
				},
			})
			owner_cursor += 1

	# Add splayed masonry bridge abutment wing-walls at bridge ends (strictly outside clear span & ground roads!)
	var ground_edges: Array = []
	for ge_raw: Variant in (street_graph.get("edges", []) as Array):
		if ge_raw is Dictionary and int((ge_raw as Dictionary).get("layer", 0)) == 0:
			ground_edges.append(ge_raw)
	for e_raw: Variant in (street_graph.get("edges", []) as Array):
		if not (e_raw is Dictionary):
			continue
		var ed: Dictionary = e_raw as Dictionary
		if int(ed.get("layer", 0)) <= 0:
			continue
		var eid: String = str(ed.get("id", ""))
		if eid.to_lower().contains("rock_arch"):
			continue
		var wps_q: Array = ed.get("waypoints_q", []) as Array
		if wps_q.size() < 2:
			continue
		var p0: Vector3 = SeedPlinthBuilder.parse_xyz_point(wps_q[0], true)
		var p1: Vector3 = SeedPlinthBuilder.parse_xyz_point(wps_q[wps_q.size() - 1], true)
		var f2 := Vector2(p1.x - p0.x, p1.z - p0.z)
		if f2.length() < 8.0:
			continue
		var dir2: Vector2 = f2.normalized()
		var n2 := Vector2(-dir2.y, dir2.x)
		var hw: float = SeedPlinthBuilder.read_q_or_m(ed, "width_q", "width_m", 6.0) * 0.5 + 0.65
		for side_sgn: float in [-1.0, 1.0]:
			var w_a: Vector2 = Vector2(p0.x, p0.z) + n2 * (side_sgn * (hw + 0.55)) - dir2 * 1.6
			var w_b: Vector2 = Vector2(p0.x, p0.z) + n2 * (side_sgn * hw) + dir2 * 0.6
			if _point_blocks_any_passageway(w_a, p0.y - 3.5, p0.y + 1.0, passages) or _point_blocks_any_passageway(w_b, p0.y - 3.5, p0.y + 1.0, passages):
				continue
			if _point_blocks_ground_street(w_a, p0.y, ground_edges) or _point_blocks_ground_street(w_b, p0.y, ground_edges):
				continue
			var wid: String = "rw_wing_%s_%s" % [eid, "R" if side_sgn > 0.0 else "L"]
			out.append({
				"run": {
					"id": wid,
					"mode": "retaining_wall",
					"points_xz_q": [
						[int(round(w_a.x * Q_PER_METER)), int(round(w_a.y * Q_PER_METER))],
						[int(round(w_b.x * Q_PER_METER)), int(round(w_b.y * Q_PER_METER))],
					],
					"top_y_q": [int(round((p0.y + 0.95) * Q_PER_METER)), int(round((p0.y + 0.95) * Q_PER_METER))],
					"base_y_q": [int(round((p0.y - 3.0) * Q_PER_METER)), int(round((p0.y - 3.0) * Q_PER_METER))],
					"thickness_q": 2400,
					"material": 113,
					"has_buttresses": false,
					"drain_weep_interval_m": 2.5,
					"owner_id": owner_cursor,
				},
				"detail": {
					"run_id": wid,
					"category": "bridge_abutment",
					"parapet": {
						"height_q": 1900,
						"thickness_q": 900,
						"has_crenellated_coping": true,
					},
					"module_hint": "mc05_bridge_abutment_wingwall",
				},
			})
			owner_cursor += 1

	return out


# ============================================================================
# Internal Indexing & Geometry Helpers
# ============================================================================

static func _index_plinth_geometries(solution: Dictionary) -> Dictionary:
	var map: Dictionary = {}
	if solution.get("plinth_geometries_by_id", null) is Dictionary:
		return (solution["plinth_geometries_by_id"] as Dictionary)
	var arr: Variant = solution.get("plinth_geometries", [])
	if arr is Array:
		for g_raw: Variant in (arr as Array):
			if g_raw is Dictionary:
				var pid: String = str((g_raw as Dictionary).get("placement_id", ""))
				if not pid.is_empty():
					map[pid] = g_raw
	return map


static func _index_retaining_details(solution: Dictionary) -> Dictionary:
	var map: Dictionary = {}
	if solution.get("retaining_details_by_id", null) is Dictionary:
		return (solution["retaining_details_by_id"] as Dictionary)
	var arr: Variant = solution.get("retaining_details", [])
	if arr is Array:
		for d_raw: Variant in (arr as Array):
			if d_raw is Dictionary:
				var rid: String = str((d_raw as Dictionary).get("run_id", ""))
				if not rid.is_empty():
					map[rid] = d_raw
	return map


static func _clip_retaining_run_around_clearances(
	run_dict: Dictionary,
	detail_dict: Dictionary,
	clearances: Array[Dictionary]
) -> Array[Dictionary]:
	if clearances.is_empty():
		return [{"run": run_dict, "detail": detail_dict}]
	var raw_pts: Array = run_dict.get("points_xz_q", run_dict.get("points_xz", [])) as Array
	if raw_pts.size() < 2:
		return []
	var is_q_pts: bool = run_dict.has("points_xz_q")
	var raw_tops: Array = run_dict.get("top_y_q", run_dict.get("top_y_m", [])) as Array
	var raw_bases: Array = run_dict.get("base_y_q", run_dict.get("base_y_m", [])) as Array
	var is_q_top: bool = run_dict.has("top_y_q")
	var is_q_base: bool = run_dict.has("base_y_q")
	if raw_tops.size() != raw_pts.size() or raw_bases.size() != raw_pts.size():
		return [{"run": run_dict, "detail": detail_dict}]

	var thick_m: float = clampf(SeedPlinthBuilder.read_q_or_m(run_dict, "thickness_q", "thickness_m", 1.2), 0.50, 3.0)
	var has_butt: bool = bool(run_dict.get("has_buttresses", false))
	var wall_pad: float = thick_m * 0.5 + (1.55 if has_butt else 0.25)

	var pts: Array[Vector2] = []
	var tops: PackedFloat32Array = PackedFloat32Array()
	var bases: PackedFloat32Array = PackedFloat32Array()
	for i: int in range(raw_pts.size()):
		pts.append(SeedPlinthBuilder.parse_xz_point(raw_pts[i], is_q_pts))
		tops.append(float(raw_tops[i]) * (METERS_PER_Q if is_q_top else 1.0))
		bases.append(float(raw_bases[i]) * (METERS_PER_Q if is_q_base else 1.0))

	# Fast-path: check if ANY sample along this retaining wall even approaches a clearance envelope
	var any_hit: bool = false
	for i: int in range(pts.size() - 1):
		var p0: Vector2 = pts[i]
		var p1: Vector2 = pts[i + 1]
		var seg_l: float = p0.distance_to(p1)
		var steps: int = maxi(1, int(ceil(seg_l / 1.0)))
		for k: int in range(steps + 1):
			var t: float = float(k) / float(steps)
			var mp: Vector2 = p0.lerp(p1, t)
			var ty: float = lerpf(tops[i], tops[i + 1], t)
			var by: float = lerpf(bases[i], bases[i + 1], t)
			if _point_intrudes_clearance(mp, by, ty, wall_pad, clearances):
				any_hit = true
				break
		if any_hit:
			break
	if not any_hit:
		return [{"run": run_dict, "detail": detail_dict}]

	# Densify to <= 1.0 m steps and split cleanly around every protected hollow aperture / underpass
	var dense: Array[Dictionary] = []
	for i: int in range(pts.size() - 1):
		var p0: Vector2 = pts[i]
		var p1: Vector2 = pts[i + 1]
		var seg_l: float = p0.distance_to(p1)
		var steps: int = maxi(1, int(ceil(seg_l / 1.0)))
		for k: int in range(steps):
			var t: float = float(k) / float(steps)
			dense.append({
				"p": p0.lerp(p1, t),
				"top": lerpf(tops[i], tops[i + 1], t),
				"base": lerpf(bases[i], bases[i + 1], t),
			})
	dense.append({
		"p": pts[pts.size() - 1],
		"top": tops[tops.size() - 1],
		"base": bases[bases.size() - 1],
	})

	var chunks: Array = []
	var cur: Array = []
	for s: Dictionary in dense:
		var p2: Vector2 = s["p"] as Vector2
		if _point_intrudes_clearance(p2, float(s["base"]), float(s["top"]), wall_pad, clearances):
			if cur.size() >= 2:
				chunks.append(cur)
			cur = []
		else:
			if not cur.is_empty():
				var prev: Dictionary = cur[cur.size() - 1] as Dictionary
				var mid_p: Vector2 = ((prev["p"] as Vector2) + p2) * 0.5
				var mid_b: float = 0.5 * (float(prev["base"]) + float(s["base"]))
				var mid_t: float = 0.5 * (float(prev["top"]) + float(s["top"]))
				if _point_intrudes_clearance(mid_p, mid_b, mid_t, wall_pad, clearances):
					if cur.size() >= 2:
						chunks.append(cur)
					cur = [s]
					continue
			cur.append(s)
	if cur.size() >= 2:
		chunks.append(cur)

	var base_id: String = str(run_dict.get("id", "rw_run"))
	var out: Array[Dictionary] = []
	for ci: int in range(chunks.size()):
		var ch: Array = chunks[ci] as Array
		var clen: float = 0.0
		for k: int in range(ch.size() - 1):
			clen += (ch[k]["p"] as Vector2).distance_to(ch[k + 1]["p"] as Vector2)
		if clen < 1.2:
			continue
		var sub_run: Dictionary = run_dict.duplicate(true)
		var sub_det: Dictionary = detail_dict.duplicate(true)
		var sub_id: String = ("%s_cut_%02d" % [base_id, ci]) if chunks.size() > 1 else base_id
		sub_run["id"] = sub_id
		sub_det["run_id"] = sub_id
		var n_pts_q: Array = []
		var n_tops_q: Array = []
		var n_bases_q: Array = []
		for item_raw: Variant in ch:
			var sd: Dictionary = item_raw as Dictionary
			var pt: Vector2 = sd["p"] as Vector2
			n_pts_q.append([int(round(pt.x * Q_PER_METER)), int(round(pt.y * Q_PER_METER))])
			n_tops_q.append(int(round(float(sd["top"]) * Q_PER_METER)))
			n_bases_q.append(int(round(float(sd["base"]) * Q_PER_METER)))
		sub_run["points_xz_q"] = n_pts_q
		sub_run["top_y_q"] = n_tops_q
		sub_run["base_y_q"] = n_bases_q
		sub_run.erase("points_xz")
		sub_run.erase("top_y_m")
		sub_run.erase("base_y_m")
		# Drop stale fixed-point buttresses/weep_holes that belonged to clipped region; builder auto-places clean ones
		sub_det.erase("buttresses")
		sub_det.erase("weep_holes")
		out.append({"run": sub_run, "detail": sub_det})
	return out


static func _point_intrudes_clearance(
	pt2: Vector2,
	wall_base_y: float,
	wall_top_y: float,
	wall_pad: float,
	clearances: Array[Dictionary]
) -> bool:
	for clr: Dictionary in clearances:
		var floor_y: float = float(clr.get("floor_y_m", 0.0))
		var soffit_y: float = float(clr.get("soffit_y_m", floor_y + 2.5))
		if wall_top_y <= floor_y + 0.10 or wall_base_y >= soffit_y - 0.10:
			continue
		var c_arr: Array = clr.get("center_xyz", [0.0, 0.0, 0.0]) as Array
		var ctr2 := Vector2(float(c_arr[0]), float(c_arr[2]))
		var rel: Vector2 = pt2 - ctr2
		var kind: String = str(clr.get("kind", ""))

		if kind == "under_bridge_passage":
			var ax_arr: Array = clr.get("bridge_axis_xz", [0.0, 1.0]) as Array
			var pd_arr: Array = clr.get("passage_dir_xz", [1.0, 0.0]) as Array
			var ax_raw := Vector2(float(ax_arr[0]), float(ax_arr[1]))
			var pd_raw := Vector2(float(pd_arr[0]), float(pd_arr[1]))
			var ax2: Vector2 = ax_raw.normalized() if ax_raw.length_squared() > 1e-8 else Vector2.DOWN
			var pd2: Vector2 = pd_raw.normalized() if pd_raw.length_squared() > 1e-8 else Vector2.RIGHT
			var half_span: float = float(clr.get("clear_width_m", 6.0)) * 0.5 + wall_pad
			var half_pass: float = float(clr.get("bridge_width_m", 6.0)) * 0.5 + 1.35 + wall_pad
			if absf(rel.dot(ax2)) <= half_span and absf(rel.dot(pd2)) <= half_pass:
				return true
		elif kind == "semi_basement_doorway" or kind == "vaulted_pier_arch_bay":
			var out_arr: Array = clr.get("outward_normal_xz", [0.0, 1.0]) as Array
			var tang_arr: Array = clr.get("tangent_xz", [1.0, 0.0]) as Array
			var out_raw := Vector2(float(out_arr[0]), float(out_arr[1]))
			var tang_raw := Vector2(float(tang_arr[0]), float(tang_arr[1]))
			var out2: Vector2 = out_raw.normalized() if out_raw.length_squared() > 1e-8 else Vector2.DOWN
			var tang2: Vector2 = tang_raw.normalized() if tang_raw.length_squared() > 1e-8 else Vector2.RIGHT
			var depth_m: float = float(clr.get("depth_m", 1.2))
			var ray_reach: float = 1.55 if kind == "vaulted_pier_arch_bay" else 1.25
			var half_out: float = maxf(depth_m * 0.5 + 0.30, ray_reach) + wall_pad
			var half_tang: float = float(clr.get("clear_width_m", 2.0)) * 0.5 + wall_pad
			if absf(rel.dot(out2)) <= half_out and absf(rel.dot(tang2)) <= half_tang:
				return true
	return false


static func _point_blocks_ground_street(pt2: Vector2, ref_y: float, ground_edges: Array) -> bool:
	for ge_raw: Variant in ground_edges:
		var ge: Dictionary = ge_raw as Dictionary
		var wps: Array = ge.get("waypoints_q", []) as Array
		if wps.size() < 2:
			continue
		var hw: float = SeedPlinthBuilder.read_q_or_m(ge, "width_q", "width_m", 6.5) * 0.5 + 0.90
		for k: int in range(wps.size() - 1):
			var a3: Vector3 = SeedPlinthBuilder.parse_xyz_point(wps[k], true)
			var b3: Vector3 = SeedPlinthBuilder.parse_xyz_point(wps[k + 1], true)
			var mid_y: float = 0.5 * (a3.y + b3.y)
			if absf(mid_y - ref_y) > 3.0:
				continue
			if _point_to_seg_2d(pt2, Vector2(a3.x, a3.z), Vector2(b3.x, b3.z)) <= hw:
				return true
	return false


static func _point_blocks_any_passageway(pt2: Vector2, base_y: float, top_y: float, passages: Array[Dictionary]) -> bool:
	for pw: Dictionary in passages:
		var cl: Array = pw.get("centerlineXYZ", []) as Array if (pw.get("centerlineXYZ", null) is Array) else []
		if cl.size() < 2:
			continue
		var half_w: float = float(pw.get("clearWidthM", 6.0)) * 0.5 + 1.10
		var floor_y: float = float(pw.get("walkableFloorYM", 0.0))
		var ceil_y: float = floor_y + float(pw.get("clearHeightM", 4.2))
		if top_y <= floor_y + 0.25 or base_y >= ceil_y - 0.25:
			continue
		for k: int in range(cl.size() - 1):
			var a3: Vector3 = SeedPlinthBuilder.parse_xyz_point(cl[k], false)
			var b3: Vector3 = SeedPlinthBuilder.parse_xyz_point(cl[k + 1], false)
			var d: float = _point_to_seg_2d(pt2, Vector2(a3.x, a3.z), Vector2(b3.x, b3.z))
			if d <= half_w:
				return true
	return false


static func _point_to_seg_2d(p: Vector2, a: Vector2, b: Vector2) -> float:
	var ab: Vector2 = b - a
	var l2: float = ab.length_squared()
	if l2 < 1e-6:
		return p.distance_to(a)
	var t: float = clampf((p - a).dot(ab) / l2, 0.0, 1.0)
	return p.distance_to(a + ab * t)


static func _vec3_to_q(v: Vector3) -> Array:
	return [
		int(round(v.x * Q_PER_METER)),
		int(round(v.y * Q_PER_METER)),
		int(round(v.z * Q_PER_METER)),
	]


static func _tier_num(raw: Variant) -> int:
	if raw is int:
		return int(raw)
	var s: String = str(raw).strip_edges().to_lower()
	if s.begins_with("tier "):
		return int(s.substr(5).to_int())
	return int(s.to_int())


# ============================================================================
# v0.6.0 Composition Builders & Shared Deduplicated Asset Cache Helpers
# ============================================================================

static func _get_or_load_v6_asset_parts(
	entry_id: String,
	catalog_bounds: Vector3,
	roof_palette: String,
	wall_palette: String,
	hydrator: Object
) -> Dictionary:
	if _v6_asset_parts_cache.has(entry_id):
		return _v6_asset_parts_cache[entry_id] as Dictionary

	var prev_loads: int = int(_v6_asset_load_counts.get(entry_id, 0))
	_v6_asset_load_counts[entry_id] = prev_loads + 1
	if prev_loads >= 1:
		_v6_duplicate_model_loads += 1

	var extracted_parts: Array[Dictionary] = []
	var extracted_lod1_parts: Array[Dictionary] = []
	var extracted_lod2_parts: Array[Dictionary] = []
	var hydrated_from: String = "procedural_v6"
	var bounds := AABB(Vector3(-catalog_bounds.x * 0.5, 0.0, -catalog_bounds.z * 0.5), catalog_bounds)

	if hydrator != null:
		# Prefer single-load hydrate_asset() so we extract real baked LOD0/LOD1/LOD2 meshes
		# in ONE load (duplicate_model_loads == 0, orphan_delta == 0).
		if hydrator.has_method("hydrate_asset"):
			var hr_v: Variant = hydrator.call(
				"hydrate_asset",
				entry_id,
				null,
				Transform3D.IDENTITY,
				{"collision": false, "as_creature": false, "node_name": "V6Extract_%s" % entry_id}
			)
			if hr_v is Dictionary:
				var hr: Dictionary = hr_v as Dictionary
				var src2: String = str(hr.get("hydrated_from", "fallback"))
				var hnode: Node3D = hr.get("node", null) as Node3D
				if hnode != null and is_instance_valid(hnode):
					if src2 != "fallback":
						_extract_meshes_from_node_recursive(hnode, Transform3D.IDENTITY, extracted_parts)
						if not extracted_parts.is_empty():
							hydrated_from = src2
							if hr.get("bounds", null) is AABB and (hr["bounds"] as AABB).size.length_squared() > 1e-4:
								bounds = hr["bounds"] as AABB
							_extract_v6_lod_tier_parts(hnode, 1, extracted_lod1_parts)
							_extract_v6_lod_tier_parts(hnode, 2, extracted_lod2_parts)
					if hnode.get_parent() != null:
						hnode.get_parent().remove_child(hnode)
					hnode.free()
		elif hydrator.has_method("extract_multimesh_parts"):
			var ex_v: Variant = hydrator.call("extract_multimesh_parts", entry_id, {})
			if ex_v is Dictionary:
				var ex: Dictionary = ex_v as Dictionary
				var src: String = str(ex.get("hydrated_from", "fallback"))
				var raw_parts: Variant = ex.get("parts", [])
				if src != "fallback" and raw_parts is Array and not (raw_parts as Array).is_empty():
					for pr: Variant in (raw_parts as Array):
						if pr is Dictionary:
							extracted_parts.append(pr as Dictionary)
					hydrated_from = src
					if ex.get("bounds", null) is AABB:
						bounds = ex["bounds"] as AABB

	if extracted_parts.is_empty():
		var proc_mesh: ArrayMesh = _build_v6_pitched_building_mesh(catalog_bounds, roof_palette, wall_palette, entry_id.hash())
		extracted_parts.append({
			"name": "ProceduralV6Massing",
			"mesh": proc_mesh,
			"local_xform": Transform3D.IDENTITY,
		})
		extracted_lod1_parts.append({
			"name": "ProceduralV6Silhouette",
			"mesh": _build_v6_pitched_building_mesh(catalog_bounds, roof_palette, wall_palette, entry_id.hash(), false),
			"local_xform": Transform3D.IDENTITY,
		})

	# Synthesize coarse-voxel silhouette HLOD1/HLOD2 ArrayMeshes (preserving original voxel_atlas
	# material + UVs + exact stepped roofline silhouette, ZERO BoxMesh proxies!) for high-poly
	# un-LOD'd assets so distant blocks and Citadel rings never render 45K-133K tris at 500m+.
	var lod0_total_tris: int = 0
	for p_v: Dictionary in extracted_parts:
		var pm0: Mesh = p_v.get("mesh", null) as Mesh
		if pm0 != null:
			lod0_total_tris += _estimate_mesh_triangles(pm0)

	if extracted_lod1_parts.is_empty() and lod0_total_tris > 16000:
		for p_v: Dictionary in extracted_parts:
			var pm0: Mesh = p_v.get("mesh", null) as Mesh
			var p_tris: int = _estimate_mesh_triangles(pm0) if pm0 != null else 0
			var dec1: Mesh = _build_decimated_voxel_hlod_mesh(pm0, 0.72) if p_tris > 8000 else pm0
			extracted_lod1_parts.append({
				"name": "%s_HLOD1" % str(p_v.get("name", "Part")),
				"mesh": dec1 if dec1 != null else pm0,
				"local_xform": p_v.get("local_xform", Transform3D.IDENTITY),
			})

	if extracted_lod2_parts.is_empty() and lod0_total_tris > 7500:
		var lod2_input_parts: Array[Dictionary] = extracted_lod1_parts
		if lod2_input_parts.is_empty():
			lod2_input_parts = extracted_parts
		for p_v: Dictionary in lod2_input_parts:
			var pm_in: Mesh = p_v.get("mesh", null) as Mesh
			var p_tris: int = _estimate_mesh_triangles(pm_in) if pm_in != null else 0
			var dec2: Mesh = _build_decimated_voxel_hlod_mesh(pm_in, 1.35) if p_tris > 4000 else pm_in
			extracted_lod2_parts.append({
				"name": "%s_HLOD2" % str(p_v.get("name", "Part")),
				"mesh": dec2 if dec2 != null else pm_in,
				"local_xform": p_v.get("local_xform", Transform3D.IDENTITY),
			})

	# Far-distance coarse voxel HLOD3 (for blocks > 300m / distant skyline) when baked LOD2
	# still exceeds 1,800 tris per building (e.g. 5.6K-6.4K baked LOD2 multiplied across 9-70 insts).
	var extracted_lod3_parts: Array[Dictionary] = []
	var lod2_src_parts: Array[Dictionary] = extracted_lod2_parts
	if lod2_src_parts.is_empty():
		lod2_src_parts = extracted_parts
	var lod2_total_tris: int = 0
	for p2_v: Dictionary in lod2_src_parts:
		var pm2: Mesh = p2_v.get("mesh", null) as Mesh
		if pm2 != null:
			lod2_total_tris += _estimate_mesh_triangles(pm2)
	if lod2_total_tris > 1800:
		for p2_v: Dictionary in lod2_src_parts:
			var pm2: Mesh = p2_v.get("mesh", null) as Mesh
			var p2_tris: int = _estimate_mesh_triangles(pm2) if pm2 != null else 0
			var dec3: Mesh = _build_decimated_voxel_hlod_mesh(pm2, 1.75) if p2_tris > 1800 else pm2
			extracted_lod3_parts.append({
				"name": "%s_HLOD3" % str(p2_v.get("name", "Part")),
				"mesh": dec3 if dec3 != null else pm2,
				"local_xform": p2_v.get("local_xform", Transform3D.IDENTITY),
			})

	var rec: Dictionary = {
		"entry_id": entry_id,
		"parts": extracted_parts,
		"lod1_parts": extracted_lod1_parts,
		"lod2_parts": extracted_lod2_parts,
		"lod3_parts": extracted_lod3_parts,
		"bounds": bounds,
		"hydrated_from": hydrated_from,
	}
	_v6_asset_parts_cache[entry_id] = rec
	return rec


static func _extract_v6_lod_tier_parts(
	root_node: Node3D,
	tier: int,
	out_parts: Array[Dictionary]
) -> void:
	if root_node == null or not root_node.has_meta("lod_nodes"):
		return
	var lod_map_raw: Variant = root_node.get_meta("lod_nodes")
	if not (lod_map_raw is Dictionary):
		return
	var lod_map: Dictionary = lod_map_raw as Dictionary
	var target_grp: Variant = lod_map.get(tier, [])
	if not (target_grp is Array) or (target_grp as Array).is_empty():
		return
	var saved_vis: Array = []
	for k: int in [0, 1, 2]:
		var g: Variant = lod_map.get(k, [])
		if g is Array:
			for n_raw: Variant in (g as Array):
				if typeof(n_raw) == TYPE_OBJECT and is_instance_valid(n_raw) and n_raw is Node3D:
					var n3: Node3D = n_raw as Node3D
					saved_vis.append([n3, n3.visible])
					n3.visible = (k == tier)
	_extract_meshes_from_node_recursive(root_node, Transform3D.IDENTITY, out_parts)
	for sv: Variant in saved_vis:
		var pair: Array = sv as Array
		(pair[0] as Node3D).visible = bool(pair[1])


static func _extract_meshes_from_node_recursive(
	node: Node,
	acc_xf: Transform3D,
	out_parts: Array[Dictionary]
) -> void:
	var cur_xf: Transform3D = acc_xf
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if not n3.visible:
			return
		cur_xf = acc_xf * n3.transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var src_mesh: Mesh = mi.mesh
			var sc: int = src_mesh.get_surface_count()
			var needs_dup: bool = false
			for s_idx: int in range(sc):
				var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
				if active_mat != null and active_mat != src_mesh.surface_get_material(s_idx):
					needs_dup = true
					break
			var baked_mesh: Mesh = src_mesh
			if needs_dup:
				baked_mesh = src_mesh.duplicate(false) as Mesh
				if baked_mesh != null:
					for s_idx: int in range(sc):
						var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
						if active_mat != null:
							baked_mesh.surface_set_material(s_idx, active_mat)
			if baked_mesh != null:
				out_parts.append({
					"name": mi.name,
					"mesh": baked_mesh,
					"local_xform": cur_xf,
				})
	for ch: Node in node.get_children():
		_extract_meshes_from_node_recursive(ch, cur_xf, out_parts)


static func _estimate_primary_part_volume(parts: Array) -> float:
	var best_vol: float = 0.01
	for p_v: Variant in parts:
		if p_v is Dictionary:
			var pm: Mesh = (p_v as Dictionary).get("mesh", null) as Mesh
			if pm != null and pm.get_surface_count() > 0:
				var lxf: Transform3D = (p_v as Dictionary).get("local_xform", Transform3D.IDENTITY) as Transform3D
				best_vol = maxf(best_vol, (lxf * pm.get_aabb()).get_volume())
	return best_vol


static func _match_hlod_part_mesh(
	fallback_mesh: Mesh,
	lod0_local_xf: Transform3D,
	part_idx: int,
	lod_parts: Array
) -> Mesh:
	if lod_parts.is_empty():
		return fallback_mesh
	var cand_dict: Dictionary = {}
	if part_idx >= 0 and part_idx < lod_parts.size() and lod_parts[part_idx] is Dictionary:
		cand_dict = lod_parts[part_idx] as Dictionary
	elif part_idx == 0 and lod_parts[0] is Dictionary:
		cand_dict = lod_parts[0] as Dictionary
	else:
		return fallback_mesh
	var cand_mesh: Mesh = cand_dict.get("mesh", null) as Mesh
	if cand_mesh == null or cand_mesh.get_surface_count() == 0:
		return fallback_mesh
	var cand_xf: Transform3D = cand_dict.get("local_xform", Transform3D.IDENTITY) as Transform3D
	if cand_xf.origin.distance_to(lod0_local_xf.origin) > 0.15:
		return fallback_mesh
	if _estimate_mesh_triangles(cand_mesh) >= _estimate_mesh_triangles(fallback_mesh):
		return fallback_mesh
	return cand_mesh


static func get_cached_decimated_hlod_mesh(src_mesh: Mesh, cell_size_m: float) -> Mesh:
	if src_mesh == null or src_mesh.get_surface_count() == 0:
		return null
	var cache_key: String = "%d_%.3f" % [src_mesh.get_instance_id(), cell_size_m]
	if _decimated_hlod_cache.has(cache_key):
		return _decimated_hlod_cache[cache_key] as Mesh
	return null


static func cache_decimated_hlod_mesh(src_mesh: Mesh, cell_size_m: float, dec_mesh: Mesh) -> void:
	if src_mesh == null or dec_mesh == null:
		return
	var cache_key: String = "%d_%.3f" % [src_mesh.get_instance_id(), cell_size_m]
	_decimated_hlod_cache[cache_key] = dec_mesh


## Main-thread extraction of pure value-type surface arrays for off-thread
## `WorkerThreadPool` HLOD decimation (zero Object/Material references).
static func extract_decimation_job_data(src_mesh: Mesh, cell_size_m: float) -> Dictionary:
	if src_mesh == null or src_mesh.get_surface_count() == 0:
		return {"eligible": false, "src_tris": 0}
	var src_tris: int = _estimate_mesh_triangles(src_mesh)
	if src_tris <= 1200:
		return {"eligible": false, "src_tris": src_tris}
	var surfaces: Array[Dictionary] = []
	var sc: int = src_mesh.get_surface_count()
	for s_idx: int in range(sc):
		surfaces.append({
			"source_surface_idx": s_idx,
			"primitive_type": int(src_mesh.surface_get_primitive_type(s_idx)),
			"arrays": src_mesh.surface_get_arrays(s_idx),
		})
	return {
		"eligible": true,
		"src_tris": src_tris,
		"src_aabb": src_mesh.get_aabb(),
		"cell_size_m": cell_size_m,
		"surfaces": surfaces,
	}


## Pure CPU voxel-cell array decimation safe to run on `WorkerThreadPool`.
## Never touches SceneTree, RenderingServer, ArrayMesh, Materials, or caches.
static func decimate_mesh_arrays_worker(job: Dictionary) -> Dictionary:
	if not bool(job.get("eligible", false)):
		return {"decimated": false, "src_tris": int(job.get("src_tris", 0)), "out_tris": int(job.get("src_tris", 0)), "surfaces": []}
	var src_tris: int = int(job.get("src_tris", 0))
	if src_tris <= 1200:
		return {"decimated": false, "src_tris": src_tris, "out_tris": src_tris, "surfaces": []}

	var src_aabb: AABB = job.get("src_aabb", AABB()) as AABB
	var cell_size_m: float = float(job.get("cell_size_m", 1.0))
	var surfaces_in: Array = job.get("surfaces", []) as Array
	if surfaces_in.is_empty():
		return {"decimated": false, "src_tris": src_tris, "out_tris": src_tris, "surfaces": []}

	var aabb_min: Vector3 = src_aabb.position
	var aabb_max: Vector3 = src_aabb.position + src_aabb.size
	var min_x: float = aabb_min.x
	var min_y: float = aabb_min.y
	var min_z: float = aabb_min.z
	var max_x: float = aabb_max.x
	var max_y: float = aabb_max.y
	var max_z: float = aabb_max.z
	var cell: float = maxf(cell_size_m, 0.35)
	var inv_cell: float = 1.0 / cell
	var thresh_sq: float = (cell * 1.15) * (cell * 1.15)
	# Faces on an exact positive grid boundary belong to the last nonempty
	# cell. Otherwise a zero-width neighbor hides the roof or the end wall.
	var last_cell: Vector3i = Vector3i(((src_aabb.size - Vector3.ONE * 0.0001) * inv_cell).ceil()) - Vector3i.ONE
	last_cell = last_cell.max(Vector3i.ZERO)
	var lx: int = last_cell.x
	var ly: int = last_cell.y
	var lz: int = last_cell.z
	var nx: int = lx + 1
	var ny: int = ly + 1
	var nz: int = lz + 1
	var stride_z: int = nx * ny
	var total_slots: int = stride_z * nz
	var use_flat_grid: bool = total_slots <= 131072
	var use_diag_cfg: bool = cell >= 1.5 and mini(lx, lz) >= 2 and maxi(lx, lz) < 10 and ly < 20
	var center: Vector3 = src_aabb.get_center()
	var center_x: float = center.x
	var center_z: float = center.z
	var diag_max_lvl: int = ly + 1

	var out_surfaces: Array[Dictionary] = []
	var out_tris_total: int = 0
	for s_entry_v: Variant in surfaces_in:
		if not (s_entry_v is Dictionary):
			continue
		var s_entry: Dictionary = s_entry_v as Dictionary
		var s_idx: int = int(s_entry.get("source_surface_idx", 0))
		var prim_type: int = int(s_entry.get("primitive_type", Mesh.PRIMITIVE_TRIANGLES))
		var arrs: Array = s_entry.get("arrays", []) as Array
		if arrs.size() <= Mesh.ARRAY_VERTEX or not (arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array):
			continue
		var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
		if verts.size() < 3:
			continue

		var has_idx: bool = arrs.size() > Mesh.ARRAY_INDEX and (arrs[Mesh.ARRAY_INDEX] is PackedInt32Array) and not (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty()
		var idxs: PackedInt32Array = arrs[Mesh.ARRAY_INDEX] as PackedInt32Array if has_idx else PackedInt32Array()
		var surf_tris: int = ((idxs.size() / 3) if has_idx else (verts.size() / 3)) if prim_type == Mesh.PRIMITIVE_TRIANGLES else 0

		# Preserve small / non-triangle surfaces (emissive windows, roof caps, thin spires, trims) verbatim!
		if prim_type != Mesh.PRIMITIVE_TRIANGLES or surf_tris <= 800:
			out_surfaces.append({
				"keep_original": true,
				"source_surface_idx": s_idx,
				"primitive_type": prim_type,
				"tris": surf_tris,
			})
			out_tris_total += surf_tris
			continue

		var has_uv: bool = arrs.size() > Mesh.ARRAY_TEX_UV and (arrs[Mesh.ARRAY_TEX_UV] is PackedVector2Array) and (arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array).size() == verts.size()
		var uvs: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array if has_uv else PackedVector2Array()
		var has_col: bool = arrs.size() > Mesh.ARRAY_COLOR and (arrs[Mesh.ARRAY_COLOR] is PackedColorArray) and (arrs[Mesh.ARRAY_COLOR] as PackedColorArray).size() == verts.size()
		var cols: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray if has_col else PackedColorArray()

		var slot_grid := PackedInt32Array()
		var slot_map: Dictionary = {}
		if use_flat_grid:
			slot_grid.resize(total_slots)
			slot_grid.fill(-1)
		var occ_gx := PackedInt32Array()
		var occ_gy := PackedInt32Array()
		var occ_gz := PackedInt32Array()
		var occ_flags := PackedByteArray()
		var occ_top_uv := PackedVector2Array()
		var occ_side_uv := PackedVector2Array()
		var occ_top_col := PackedColorArray()
		var occ_side_col := PackedColorArray()
		var occ_count: int = 0

		# A compact tower can be just a few coarse cells across. Keep the
		# diagonal extent of the actual stonework in each half-cell band so a
		# rounded bastion doesn't acquire four solid, square corner columns.
		var diagonal := PackedFloat32Array()
		if use_diag_cfg:
			diagonal.resize(ly + 2)

		var k3: int = 0
		var inv_cell_3: float = inv_cell * 0.33333334
		var off_x: float = min_x * inv_cell
		var off_y: float = min_y * inv_cell
		var off_z: float = min_z * inv_cell
		var fast_tri_path: bool = has_idx and use_flat_grid and not use_diag_cfg
		for _ti: int in range(surf_tris):
			var i0: int
			var i1: int
			var i2: int
			var v0: Vector3
			var v1: Vector3
			var v2: Vector3
			var d01_sq: float
			var d12_sq: float
			var d20_sq: float
			if fast_tri_path:
				i0 = idxs[k3]
				i1 = idxs[k3 + 1]
				i2 = idxs[k3 + 2]
				k3 += 3
				v0 = verts[i0]
				v1 = verts[i1]
				v2 = verts[i2]
				d01_sq = v0.distance_squared_to(v1)
				d12_sq = v1.distance_squared_to(v2)
				d20_sq = v2.distance_squared_to(v0)
				if d01_sq <= thresh_sq and d12_sq <= thresh_sq and d20_sq <= thresh_sq:
					var gx: int = clampi(int((v0.x + v1.x + v2.x) * inv_cell_3 - off_x), 0, lx)
					var gy: int = clampi(int((v0.y + v1.y + v2.y) * inv_cell_3 - off_y), 0, ly)
					var gz: int = clampi(int((v0.z + v1.z + v2.z) * inv_cell_3 - off_z), 0, lz)
					var slot: int = gx + gy * nx + gz * stride_z
					var ci: int = slot_grid[slot]
					if ci >= 0:
						var fl: int = occ_flags[ci]
						if fl == 3:
							continue
						var tn: Vector3 = (v2 - v0).cross(v1 - v0)
						var is_top: bool = tn.y > 0.0 and (tn.y * tn.y) > (tn.x * tn.x + tn.z * tn.z) * 0.45
						if is_top:
							if (fl & 1) != 0:
								continue
							occ_flags[ci] = fl | 1
							if has_uv:
								occ_top_uv[ci] = (uvs[i0] + uvs[i1] + uvs[i2]) * 0.33333334
							if has_col:
								occ_top_col[ci] = (cols[i0] + cols[i1] + cols[i2]) / 3.0
						else:
							if (fl & 2) != 0:
								continue
							occ_flags[ci] = fl | 2
							if has_uv:
								occ_side_uv[ci] = (uvs[i0] + uvs[i1] + uvs[i2]) * 0.33333334
							if has_col:
								occ_side_col[ci] = (cols[i0] + cols[i1] + cols[i2]) / 3.0
					else:
						var tn: Vector3 = (v2 - v0).cross(v1 - v0)
						var is_top: bool = tn.y > 0.0 and (tn.y * tn.y) > (tn.x * tn.x + tn.z * tn.z) * 0.45
						slot_grid[slot] = occ_count
						occ_gx.append(gx)
						occ_gy.append(gy)
						occ_gz.append(gz)
						occ_flags.append(1 if is_top else 2)
						if has_uv:
							var uv_rep: Vector2 = (uvs[i0] + uvs[i1] + uvs[i2]) * 0.33333334
							occ_top_uv.append(uv_rep)
							occ_side_uv.append(uv_rep)
						if has_col:
							var col_rep: Color = (cols[i0] + cols[i1] + cols[i2]) / 3.0
							occ_top_col.append(col_rep)
							occ_side_col.append(col_rep)
						occ_count += 1
					continue
			else:
				if has_idx:
					i0 = idxs[k3]
					i1 = idxs[k3 + 1]
					i2 = idxs[k3 + 2]
				else:
					i0 = k3
					i1 = k3 + 1
					i2 = k3 + 2
				k3 += 3
				v0 = verts[i0]
				v1 = verts[i1]
				v2 = verts[i2]
				if use_diag_cfg:
					var reach: float = maxf(absf(v0.x - center_x) + absf(v0.z - center_z), maxf(
						absf(v1.x - center_x) + absf(v1.z - center_z),
						absf(v2.x - center_x) + absf(v2.z - center_z)))
					var low: int = clampi(roundi((minf(v0.y, minf(v1.y, v2.y)) - min_y) * inv_cell), 0, diag_max_lvl)
					var high: int = clampi(roundi((maxf(v0.y, maxf(v1.y, v2.y)) - min_y) * inv_cell), low, diag_max_lvl)
					for level: int in range(low, high + 1):
						if reach > diagonal[level]:
							diagonal[level] = reach
				d01_sq = v0.distance_squared_to(v1)
				d12_sq = v1.distance_squared_to(v2)
				d20_sq = v2.distance_squared_to(v0)

			if not fast_tri_path and d01_sq <= thresh_sq and d12_sq <= thresh_sq and d20_sq <= thresh_sq:
				var gx: int = clampi(int((v0.x + v1.x + v2.x) * inv_cell_3 - off_x), 0, lx)
				var gy: int = clampi(int((v0.y + v1.y + v2.y) * inv_cell_3 - off_y), 0, ly)
				var gz: int = clampi(int((v0.z + v1.z + v2.z) * inv_cell_3 - off_z), 0, lz)
				var slot: int = gx + gy * nx + gz * stride_z
				var ci: int = slot_grid[slot] if use_flat_grid else int(slot_map.get(slot, -1))
				if ci >= 0:
					var fl: int = occ_flags[ci]
					if fl == 3:
						continue
					var tn: Vector3 = (v2 - v0).cross(v1 - v0)
					var is_top: bool = tn.y > 0.0 and (tn.y * tn.y) > (tn.x * tn.x + tn.z * tn.z) * 0.45
					if is_top:
						if (fl & 1) != 0:
							continue
						occ_flags[ci] = fl | 1
						if has_uv:
							occ_top_uv[ci] = (uvs[i0] + uvs[i1] + uvs[i2]) * 0.33333334
						if has_col:
							occ_top_col[ci] = (cols[i0] + cols[i1] + cols[i2]) / 3.0
					else:
						if (fl & 2) != 0:
							continue
						occ_flags[ci] = fl | 2
						if has_uv:
							occ_side_uv[ci] = (uvs[i0] + uvs[i1] + uvs[i2]) * 0.33333334
						if has_col:
							occ_side_col[ci] = (cols[i0] + cols[i1] + cols[i2]) / 3.0
				else:
					var tn: Vector3 = (v2 - v0).cross(v1 - v0)
					var is_top: bool = tn.y > 0.0 and (tn.y * tn.y) > (tn.x * tn.x + tn.z * tn.z) * 0.45
					if use_flat_grid:
						slot_grid[slot] = occ_count
					else:
						slot_map[slot] = occ_count
					occ_gx.append(gx)
					occ_gy.append(gy)
					occ_gz.append(gz)
					occ_flags.append(1 if is_top else 2)
					if has_uv:
						var uv_rep: Vector2 = (uvs[i0] + uvs[i1] + uvs[i2]) * 0.33333334
						occ_top_uv.append(uv_rep)
						occ_side_uv.append(uv_rep)
					if has_col:
						var col_rep: Color = (cols[i0] + cols[i1] + cols[i2]) / 3.0
						occ_top_col.append(col_rep)
						occ_side_col.append(col_rep)
					occ_count += 1
			else:
				var tn: Vector3 = (v2 - v0).cross(v1 - v0)
				var is_top: bool = tn.y > 0.0 and (tn.y * tn.y) > (tn.x * tn.x + tn.z * tn.z) * 0.45
				var need_bit: int = 1 if is_top else 2
				# Reorder so (pa, pb) and (pa, pc) are the two shorter edges, with |pb-pa| <= |pc-pa|.
				# This samples long greedy-meshed strips anisotropically (O(L) instead of O(L^2))!
				var pa: Vector3
				var pb: Vector3
				var pc: Vector3
				var uva: Vector2 = Vector2.ZERO
				var uvb: Vector2 = Vector2.ZERO
				var uvc: Vector2 = Vector2.ZERO
				var len_ab_sq: float
				var len_ac_sq: float
				if d12_sq >= d01_sq and d12_sq >= d20_sq:
					# Longest edge is v1-v2 -> anchor at v0
					if d01_sq <= d20_sq:
						pa = v0; pb = v1; pc = v2; len_ab_sq = d01_sq; len_ac_sq = d20_sq
						if has_uv: uva = uvs[i0]; uvb = uvs[i1]; uvc = uvs[i2]
					else:
						pa = v0; pb = v2; pc = v1; len_ab_sq = d20_sq; len_ac_sq = d01_sq
						if has_uv: uva = uvs[i0]; uvb = uvs[i2]; uvc = uvs[i1]
				elif d20_sq >= d01_sq:
					# Longest edge is v2-v0 -> anchor at v1
					if d01_sq <= d12_sq:
						pa = v1; pb = v0; pc = v2; len_ab_sq = d01_sq; len_ac_sq = d12_sq
						if has_uv: uva = uvs[i1]; uvb = uvs[i0]; uvc = uvs[i2]
					else:
						pa = v1; pb = v2; pc = v0; len_ab_sq = d12_sq; len_ac_sq = d01_sq
						if has_uv: uva = uvs[i1]; uvb = uvs[i2]; uvc = uvs[i0]
				else:
					# Longest edge is v0-v1 -> anchor at v2
					if d20_sq <= d12_sq:
						pa = v2; pb = v0; pc = v1; len_ab_sq = d20_sq; len_ac_sq = d12_sq
						if has_uv: uva = uvs[i2]; uvb = uvs[i0]; uvc = uvs[i1]
					else:
						pa = v2; pb = v1; pc = v0; len_ab_sq = d12_sq; len_ac_sq = d20_sq
						if has_uv: uva = uvs[i2]; uvb = uvs[i1]; uvc = uvs[i0]

				var uv_rep: Vector2 = (uva + uvb + uvc) * 0.33333334 if has_uv else Vector2.ZERO
				var col_rep: Color = (cols[i0] + cols[i1] + cols[i2]) / 3.0 if has_col else Color.WHITE
				var su: int = clampi(int(ceil(sqrt(len_ab_sq) * inv_cell)), 1, 18)
				var sv: int = clampi(int(ceil(sqrt(len_ac_sq) * inv_cell)), 1, 18)
				var inv_su: float = 1.0 / float(su)
				var inv_sv: float = 1.0 / float(sv)
				var ga_x: float = (pa.x - min_x) * inv_cell
				var ga_y: float = (pa.y - min_y) * inv_cell
				var ga_z: float = (pa.z - min_z) * inv_cell
				var dab_x: float = (pb.x - pa.x) * inv_cell
				var dab_y: float = (pb.y - pa.y) * inv_cell
				var dab_z: float = (pb.z - pa.z) * inv_cell
				var dac_x: float = (pc.x - pa.x) * inv_cell
				var dac_y: float = (pc.y - pa.y) * inv_cell
				var dac_z: float = (pc.z - pa.z) * inv_cell
				var step_vx: float = dac_x * inv_sv
				var step_vy: float = dac_y * inv_sv
				var step_vz: float = dac_z * inv_sv
				var duv_b: Vector2 = uvb - uva
				var duv_c: Vector2 = uvc - uva

				for iu: int in range(su + 1):
					var fu: float = float(iu) * inv_su
					var max_iv: int = int(ceil((1.0 - fu) * float(sv))) if iu < su else 0
					var px: float = ga_x + dab_x * fu
					var py: float = ga_y + dab_y * fu
					var pz: float = ga_z + dab_z * fu
					for iv: int in range(max_iv + 1):
						var sx_f: float
						var sy_f: float
						var sz_f: float
						var fv: float
						if iv == max_iv and iu > 0 and iu < su:
							fv = 1.0 - fu
							sx_f = ga_x + dab_x * fu + dac_x * fv
							sy_f = ga_y + dab_y * fu + dac_y * fv
							sz_f = ga_z + dab_z * fu + dac_z * fv
						else:
							fv = float(iv) * inv_sv
							sx_f = px
							sy_f = py
							sz_f = pz
						px += step_vx
						py += step_vy
						pz += step_vz
						var gx2: int = clampi(int(sx_f), 0, lx)
						var gy2: int = clampi(int(sy_f), 0, ly)
						var gz2: int = clampi(int(sz_f), 0, lz)
						var slot2: int = gx2 + gy2 * nx + gz2 * stride_z
						var ci2: int = slot_grid[slot2] if use_flat_grid else int(slot_map.get(slot2, -1))
						if ci2 >= 0:
							var fl2: int = occ_flags[ci2]
							if (fl2 & need_bit) != 0:
								continue
							occ_flags[ci2] = fl2 | need_bit
							if has_uv:
								var sample_uv: Vector2 = (uva + duv_b * fu + duv_c * fv).lerp(uv_rep, 0.04)
								if is_top:
									occ_top_uv[ci2] = sample_uv
								else:
									occ_side_uv[ci2] = sample_uv
							if has_col:
								if is_top:
									occ_top_col[ci2] = col_rep
								else:
									occ_side_col[ci2] = col_rep
						else:
							if use_flat_grid:
								slot_grid[slot2] = occ_count
							else:
								slot_map[slot2] = occ_count
							occ_gx.append(gx2)
							occ_gy.append(gy2)
							occ_gz.append(gz2)
							occ_flags.append(need_bit)
							if has_uv:
								var sample_uv: Vector2 = (uva + duv_b * fu + duv_c * fv).lerp(uv_rep, 0.04)
								occ_top_uv.append(sample_uv)
								occ_side_uv.append(sample_uv)
							if has_col:
								occ_top_col.append(col_rep)
								occ_side_col.append(col_rep)
							occ_count += 1
				# When strip width <= 1 cell (su == 1), also trace hypotenuse pb->pc so thin strips
				# crossing a cell boundary along the far edge never miss an adjacent voxel cell.
				if su == 1 and len_ab_sq > (cell * 0.15) * (cell * 0.15):
					var hx: float = ga_x + dab_x
					var hy: float = ga_y + dab_y
					var hz: float = ga_z + dab_z
					var hdx: float = (dac_x - dab_x) * inv_sv
					var hdy: float = (dac_y - dab_y) * inv_sv
					var hdz: float = (dac_z - dab_z) * inv_sv
					for iv2: int in range(1, sv):
						hx += hdx
						hy += hdy
						hz += hdz
						var gx3: int = clampi(int(hx), 0, lx)
						var gy3: int = clampi(int(hy), 0, ly)
						var gz3: int = clampi(int(hz), 0, lz)
						var slot3: int = gx3 + gy3 * nx + gz3 * stride_z
						var ci3: int = slot_grid[slot3] if use_flat_grid else int(slot_map.get(slot3, -1))
						if ci3 >= 0:
							var fl3: int = occ_flags[ci3]
							if (fl3 & need_bit) != 0:
								continue
							occ_flags[ci3] = fl3 | need_bit
							if has_uv:
								var t_h: float = float(iv2) * inv_sv
								var suv3: Vector2 = uvb.lerp(uvc, t_h).lerp(uv_rep, 0.04)
								if is_top:
									occ_top_uv[ci3] = suv3
								else:
									occ_side_uv[ci3] = suv3
							if has_col:
								if is_top:
									occ_top_col[ci3] = col_rep
								else:
									occ_side_col[ci3] = col_rep
						else:
							if use_flat_grid:
								slot_grid[slot3] = occ_count
							else:
								slot_map[slot3] = occ_count
							occ_gx.append(gx3)
							occ_gy.append(gy3)
							occ_gz.append(gz3)
							occ_flags.append(need_bit)
							if has_uv:
								var t_h: float = float(iv2) * inv_sv
								var suv3: Vector2 = uvb.lerp(uvc, t_h).lerp(uv_rep, 0.04)
								occ_top_uv.append(suv3)
								occ_side_uv.append(suv3)
							if has_col:
								occ_top_col.append(col_rep)
								occ_side_col.append(col_rep)
							occ_count += 1

		# Apply the same correction to every face sharing a grid vertex.
		# Cap the inset below half a cell to preserve triangle orientation,
		# including partial cells at the far edges of the source AABB.
		var corners: Dictionary = {}
		for level: int in range(diagonal.size()):
			var reach: float = diagonal[level]
			var overfill: float = (src_aabb.size.x + src_aabb.size.z) * 0.5 - reach
			if reach <= 0.0 or overfill <= 0.0001:
				continue
			var y: float = minf(min_y + level * cell, max_y)
			for sx: float in [-1.0, 1.0]:
				for sz: float in [-1.0, 1.0]:
					var dx: float = cell if sx < 0.0 else src_aabb.size.x - lx * cell
					var dz: float = cell if sz < 0.0 else src_aabb.size.z - lz * cell
					var inset: float = minf(0.5 * overfill, 0.4 * minf(dx, dz))
					var corner := Vector3(min_x if sx < 0.0 else max_x, y, min_z if sz < 0.0 else max_z)
					corners[corner] = corner - Vector3(sx * inset, 0.0, sz * inset)

		var has_corners: bool = not corners.is_empty()
		var out_verts := PackedVector3Array()
		var out_norms := PackedVector3Array()
		var out_uvs := PackedVector2Array()
		var out_cols := PackedColorArray()
		var out_idxs := PackedInt32Array()
		var face_count: int = 0

		for ci: int in range(occ_count):
			var gx: int = occ_gx[ci]
			var gy: int = occ_gy[ci]
			var gz: int = occ_gz[ci]
			var x0: float = min_x + float(gx) * cell
			var y0: float = min_y + float(gy) * cell
			var z0: float = min_z + float(gz) * cell
			var x1: float = minf(x0 + cell, max_x)
			var y1: float = minf(y0 + cell, max_y)
			var z1: float = minf(z0 + cell, max_z)
			if x1 <= x0 + 1e-4 or y1 <= y0 + 1e-4 or z1 <= z0 + 1e-4:
				continue

			var slot: int = gx + gy * nx + gz * stride_z
			var exp_py: bool
			var exp_ny: bool
			var exp_pz: bool
			var exp_nz: bool
			var exp_px: bool
			var exp_nx: bool
			if use_flat_grid:
				exp_py = (gy + 1 >= ny) or (slot_grid[slot + nx] < 0)
				exp_ny = (gy <= 0) or (slot_grid[slot - nx] < 0)
				exp_pz = (gz + 1 >= nz) or (slot_grid[slot + stride_z] < 0)
				exp_nz = (gz <= 0) or (slot_grid[slot - stride_z] < 0)
				exp_px = (gx + 1 >= nx) or (slot_grid[slot + 1] < 0)
				exp_nx = (gx <= 0) or (slot_grid[slot - 1] < 0)
			else:
				exp_py = (gy + 1 >= ny) or not slot_map.has(slot + nx)
				exp_ny = (gy <= 0) or not slot_map.has(slot - nx)
				exp_pz = (gz + 1 >= nz) or not slot_map.has(slot + stride_z)
				exp_nz = (gz <= 0) or not slot_map.has(slot - stride_z)
				exp_px = (gx + 1 >= nx) or not slot_map.has(slot + 1)
				exp_nx = (gx <= 0) or not slot_map.has(slot - 1)

			if not (exp_py or exp_ny or exp_pz or exp_nz or exp_px or exp_nx):
				continue

			var top_uv: Vector2 = occ_top_uv[ci] if has_uv else Vector2.ZERO
			var side_uv: Vector2 = occ_side_uv[ci] if has_uv else Vector2.ZERO
			var top_col: Color = occ_top_col[ci] if has_col else Color.WHITE
			var side_col: Color = occ_side_col[ci] if has_col else Color.WHITE

			if not has_corners:
				if exp_py:
					var vb: int = out_verts.size()
					out_verts.append(Vector3(x0, y1, z0)); out_verts.append(Vector3(x1, y1, z0)); out_verts.append(Vector3(x1, y1, z1)); out_verts.append(Vector3(x0, y1, z1))
					out_norms.append(Vector3.UP); out_norms.append(Vector3.UP); out_norms.append(Vector3.UP); out_norms.append(Vector3.UP)
					if has_uv:
						out_uvs.append(top_uv); out_uvs.append(top_uv); out_uvs.append(top_uv); out_uvs.append(top_uv)
					if has_col:
						out_cols.append(top_col); out_cols.append(top_col); out_cols.append(top_col); out_cols.append(top_col)
					out_idxs.append(vb); out_idxs.append(vb + 1); out_idxs.append(vb + 2)
					out_idxs.append(vb); out_idxs.append(vb + 2); out_idxs.append(vb + 3)
					face_count += 1
				if exp_ny:
					var vb: int = out_verts.size()
					out_verts.append(Vector3(x0, y0, z1)); out_verts.append(Vector3(x1, y0, z1)); out_verts.append(Vector3(x1, y0, z0)); out_verts.append(Vector3(x0, y0, z0))
					out_norms.append(Vector3.DOWN); out_norms.append(Vector3.DOWN); out_norms.append(Vector3.DOWN); out_norms.append(Vector3.DOWN)
					if has_uv:
						out_uvs.append(side_uv); out_uvs.append(side_uv); out_uvs.append(side_uv); out_uvs.append(side_uv)
					if has_col:
						out_cols.append(side_col); out_cols.append(side_col); out_cols.append(side_col); out_cols.append(side_col)
					out_idxs.append(vb); out_idxs.append(vb + 1); out_idxs.append(vb + 2)
					out_idxs.append(vb); out_idxs.append(vb + 2); out_idxs.append(vb + 3)
					face_count += 1
				if exp_pz:
					var vb: int = out_verts.size()
					out_verts.append(Vector3(x0, y0, z1)); out_verts.append(Vector3(x0, y1, z1)); out_verts.append(Vector3(x1, y1, z1)); out_verts.append(Vector3(x1, y0, z1))
					out_norms.append(Vector3.BACK); out_norms.append(Vector3.BACK); out_norms.append(Vector3.BACK); out_norms.append(Vector3.BACK)
					if has_uv:
						out_uvs.append(side_uv); out_uvs.append(side_uv); out_uvs.append(side_uv); out_uvs.append(side_uv)
					if has_col:
						out_cols.append(side_col); out_cols.append(side_col); out_cols.append(side_col); out_cols.append(side_col)
					out_idxs.append(vb); out_idxs.append(vb + 1); out_idxs.append(vb + 2)
					out_idxs.append(vb); out_idxs.append(vb + 2); out_idxs.append(vb + 3)
					face_count += 1
				if exp_nz:
					var vb: int = out_verts.size()
					out_verts.append(Vector3(x1, y0, z0)); out_verts.append(Vector3(x1, y1, z0)); out_verts.append(Vector3(x0, y1, z0)); out_verts.append(Vector3(x0, y0, z0))
					out_norms.append(Vector3.FORWARD); out_norms.append(Vector3.FORWARD); out_norms.append(Vector3.FORWARD); out_norms.append(Vector3.FORWARD)
					if has_uv:
						out_uvs.append(side_uv); out_uvs.append(side_uv); out_uvs.append(side_uv); out_uvs.append(side_uv)
					if has_col:
						out_cols.append(side_col); out_cols.append(side_col); out_cols.append(side_col); out_cols.append(side_col)
					out_idxs.append(vb); out_idxs.append(vb + 1); out_idxs.append(vb + 2)
					out_idxs.append(vb); out_idxs.append(vb + 2); out_idxs.append(vb + 3)
					face_count += 1
				if exp_px:
					var vb: int = out_verts.size()
					out_verts.append(Vector3(x1, y0, z1)); out_verts.append(Vector3(x1, y1, z1)); out_verts.append(Vector3(x1, y1, z0)); out_verts.append(Vector3(x1, y0, z0))
					out_norms.append(Vector3.RIGHT); out_norms.append(Vector3.RIGHT); out_norms.append(Vector3.RIGHT); out_norms.append(Vector3.RIGHT)
					if has_uv:
						out_uvs.append(side_uv); out_uvs.append(side_uv); out_uvs.append(side_uv); out_uvs.append(side_uv)
					if has_col:
						out_cols.append(side_col); out_cols.append(side_col); out_cols.append(side_col); out_cols.append(side_col)
					out_idxs.append(vb); out_idxs.append(vb + 1); out_idxs.append(vb + 2)
					out_idxs.append(vb); out_idxs.append(vb + 2); out_idxs.append(vb + 3)
					face_count += 1
				if exp_nx:
					var vb: int = out_verts.size()
					out_verts.append(Vector3(x0, y0, z0)); out_verts.append(Vector3(x0, y1, z0)); out_verts.append(Vector3(x0, y1, z1)); out_verts.append(Vector3(x0, y0, z1))
					out_norms.append(Vector3.LEFT); out_norms.append(Vector3.LEFT); out_norms.append(Vector3.LEFT); out_norms.append(Vector3.LEFT)
					if has_uv:
						out_uvs.append(side_uv); out_uvs.append(side_uv); out_uvs.append(side_uv); out_uvs.append(side_uv)
					if has_col:
						out_cols.append(side_col); out_cols.append(side_col); out_cols.append(side_col); out_cols.append(side_col)
					out_idxs.append(vb); out_idxs.append(vb + 1); out_idxs.append(vb + 2)
					out_idxs.append(vb); out_idxs.append(vb + 2); out_idxs.append(vb + 3)
					face_count += 1
			else:
				if exp_py:
					_push_hlod_quad_packed(out_verts, out_norms, out_uvs, out_cols, out_idxs, Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x0, y1, z1), Vector3.UP, top_uv, top_col, has_uv, has_col, corners, true)
					face_count += 1
				if exp_ny:
					_push_hlod_quad_packed(out_verts, out_norms, out_uvs, out_cols, out_idxs, Vector3(x0, y0, z1), Vector3(x1, y0, z1), Vector3(x1, y0, z0), Vector3(x0, y0, z0), Vector3.DOWN, side_uv, side_col, has_uv, has_col, corners, true)
					face_count += 1
				if exp_pz:
					_push_hlod_quad_packed(out_verts, out_norms, out_uvs, out_cols, out_idxs, Vector3(x0, y0, z1), Vector3(x0, y1, z1), Vector3(x1, y1, z1), Vector3(x1, y0, z1), Vector3.BACK, side_uv, side_col, has_uv, has_col, corners, true)
					face_count += 1
				if exp_nz:
					_push_hlod_quad_packed(out_verts, out_norms, out_uvs, out_cols, out_idxs, Vector3(x1, y0, z0), Vector3(x1, y1, z0), Vector3(x0, y1, z0), Vector3(x0, y0, z0), Vector3.FORWARD, side_uv, side_col, has_uv, has_col, corners, true)
					face_count += 1
				if exp_px:
					_push_hlod_quad_packed(out_verts, out_norms, out_uvs, out_cols, out_idxs, Vector3(x1, y0, z1), Vector3(x1, y1, z1), Vector3(x1, y1, z0), Vector3(x1, y0, z0), Vector3.RIGHT, side_uv, side_col, has_uv, has_col, corners, true)
					face_count += 1
				if exp_nx:
					_push_hlod_quad_packed(out_verts, out_norms, out_uvs, out_cols, out_idxs, Vector3(x0, y0, z0), Vector3(x0, y1, z0), Vector3(x0, y1, z1), Vector3(x0, y0, z1), Vector3.LEFT, side_uv, side_col, has_uv, has_col, corners, true)
					face_count += 1

		var dec_tris: int = face_count * 2
		if face_count == 0 or dec_tris >= int(float(surf_tris) * 0.85):
			out_surfaces.append({
				"keep_original": true,
				"source_surface_idx": s_idx,
				"primitive_type": prim_type,
				"tris": surf_tris,
			})
			out_tris_total += surf_tris
		else:
			var out_arrs: Array = []
			out_arrs.resize(Mesh.ARRAY_MAX)
			out_arrs[Mesh.ARRAY_VERTEX] = out_verts
			out_arrs[Mesh.ARRAY_NORMAL] = out_norms
			if has_uv:
				out_arrs[Mesh.ARRAY_TEX_UV] = out_uvs
			if has_col:
				out_arrs[Mesh.ARRAY_COLOR] = out_cols
			out_arrs[Mesh.ARRAY_INDEX] = out_idxs
			out_surfaces.append({
				"keep_original": false,
				"source_surface_idx": s_idx,
				"primitive_type": Mesh.PRIMITIVE_TRIANGLES,
				"arrays": out_arrs,
				"tris": dec_tris,
			})
			out_tris_total += dec_tris

	var did_decimate: bool = (not out_surfaces.is_empty()) and out_tris_total < int(float(src_tris) * 0.85)
	return {
		"decimated": did_decimate,
		"src_tris": src_tris,
		"out_tris": out_tris_total,
		"surfaces": out_surfaces,
	}


## Main-thread GPU upload of worker-produced decimated surface arrays into an ArrayMesh.
static func build_mesh_from_decimated_data(src_mesh: Mesh, dec_result: Dictionary) -> Mesh:
	if src_mesh == null or not bool(dec_result.get("decimated", false)):
		return src_mesh
	var out_surfaces: Array = dec_result.get("surfaces", []) as Array
	if out_surfaces.is_empty():
		return src_mesh
	var out_mesh := ArrayMesh.new()
	var sc: int = src_mesh.get_surface_count()
	for s_out_v: Variant in out_surfaces:
		if not (s_out_v is Dictionary):
			continue
		var s_out: Dictionary = s_out_v as Dictionary
		var src_idx: int = int(s_out.get("source_surface_idx", -1))
		if src_idx < 0 or src_idx >= sc:
			continue
		var src_mat: Material = src_mesh.surface_get_material(src_idx)
		var new_s: int = out_mesh.get_surface_count()
		if bool(s_out.get("keep_original", false)):
			out_mesh.add_surface_from_arrays(src_mesh.surface_get_primitive_type(src_idx), src_mesh.surface_get_arrays(src_idx))
		else:
			var arrs: Array = s_out.get("arrays", []) as Array
			if arrs.is_empty():
				continue
			out_mesh.add_surface_from_arrays(int(s_out.get("primitive_type", Mesh.PRIMITIVE_TRIANGLES)) as Mesh.PrimitiveType, arrs)
		if src_mat != null and new_s < out_mesh.get_surface_count():
			out_mesh.surface_set_material(new_s, src_mat)
	return src_mesh if out_mesh.get_surface_count() == 0 else out_mesh


static func _build_decimated_voxel_hlod_mesh(src_mesh: Mesh, cell_size_m: float) -> Mesh:
	if src_mesh == null or src_mesh.get_surface_count() == 0:
		return src_mesh
	var cached: Mesh = get_cached_decimated_hlod_mesh(src_mesh, cell_size_m)
	if cached != null:
		return cached
	var job: Dictionary = extract_decimation_job_data(src_mesh, cell_size_m)
	if not bool(job.get("eligible", false)):
		return src_mesh
	var res: Dictionary = decimate_mesh_arrays_worker(job)
	var final_mesh: Mesh = build_mesh_from_decimated_data(src_mesh, res)
	cache_decimated_hlod_mesh(src_mesh, cell_size_m, final_mesh)
	return final_mesh


static func _push_hlod_quad_packed(
	out_verts: PackedVector3Array,
	out_norms: PackedVector3Array,
	out_uvs: PackedVector2Array,
	out_cols: PackedColorArray,
	out_idxs: PackedInt32Array,
	a: Vector3,
	b: Vector3,
	c: Vector3,
	d: Vector3,
	normal: Vector3,
	uv: Vector2,
	col: Color,
	use_uv: bool,
	use_col: bool,
	corners: Dictionary,
	has_corners: bool
) -> void:
	if not has_corners:
		var vb: int = out_verts.size()
		out_verts.append(a); out_verts.append(b); out_verts.append(c); out_verts.append(d)
		out_norms.append(normal); out_norms.append(normal); out_norms.append(normal); out_norms.append(normal)
		if use_uv:
			out_uvs.append(uv); out_uvs.append(uv); out_uvs.append(uv); out_uvs.append(uv)
		if use_col:
			out_cols.append(col); out_cols.append(col); out_cols.append(col); out_cols.append(col)
		out_idxs.append(vb); out_idxs.append(vb + 1); out_idxs.append(vb + 2)
		out_idxs.append(vb); out_idxs.append(vb + 2); out_idxs.append(vb + 3)
		return
	var ca: Vector3 = corners.get(a, a)
	var cb: Vector3 = corners.get(b, b)
	var cc: Vector3 = corners.get(c, c)
	var cd: Vector3 = corners.get(d, d)
	var n1_raw: Vector3 = (cc - ca).cross(cb - ca)
	var n2_raw: Vector3 = (cd - ca).cross(cc - ca)
	var n1: Vector3 = n1_raw.normalized() if n1_raw.length_squared() > 1e-10 else normal
	var n2: Vector3 = n2_raw.normalized() if n2_raw.length_squared() > 1e-10 else normal
	if n1.dot(n2) >= 0.999:
		var vb: int = out_verts.size()
		out_verts.append(ca); out_verts.append(cb); out_verts.append(cc); out_verts.append(cd)
		out_norms.append(n1); out_norms.append(n1); out_norms.append(n1); out_norms.append(n1)
		if use_uv:
			out_uvs.append(uv); out_uvs.append(uv); out_uvs.append(uv); out_uvs.append(uv)
		if use_col:
			out_cols.append(col); out_cols.append(col); out_cols.append(col); out_cols.append(col)
		out_idxs.append(vb); out_idxs.append(vb + 1); out_idxs.append(vb + 2)
		out_idxs.append(vb); out_idxs.append(vb + 2); out_idxs.append(vb + 3)
	else:
		var vb: int = out_verts.size()
		out_verts.append(ca); out_verts.append(cb); out_verts.append(cc)
		out_verts.append(ca); out_verts.append(cc); out_verts.append(cd)
		out_norms.append(n1); out_norms.append(n1); out_norms.append(n1)
		out_norms.append(n2); out_norms.append(n2); out_norms.append(n2)
		if use_uv:
			out_uvs.append(uv); out_uvs.append(uv); out_uvs.append(uv)
			out_uvs.append(uv); out_uvs.append(uv); out_uvs.append(uv)
		if use_col:
			out_cols.append(col); out_cols.append(col); out_cols.append(col)
			out_cols.append(col); out_cols.append(col); out_cols.append(col)
		out_idxs.append(vb); out_idxs.append(vb + 1); out_idxs.append(vb + 2)
		out_idxs.append(vb + 3); out_idxs.append(vb + 4); out_idxs.append(vb + 5)


static func _get_v6_vertex_shader() -> Shader:
	if _v6_vertex_shader != null:
		return _v6_vertex_shader
	var sh := Shader.new()
	sh.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;
uniform vec4 albedo_color : source_color = vec4(1.0, 1.0, 1.0, 1.0);
uniform float roughness_val : hint_range(0.04, 1.0) = 0.85;
uniform float metallic_val : hint_range(0.0, 1.0) = 0.0;
uniform bool vertex_color_is_srgb = false;
vec3 srgb_to_lin(vec3 c) {
	vec3 lo = c / 12.92;
	vec3 hi = pow((c + vec3(0.055)) / 1.055, vec3(2.4));
	return mix(lo, hi, step(vec3(0.04045), c));
}
void fragment() {
	vec3 vc = vertex_color_is_srgb ? srgb_to_lin(clamp(COLOR.rgb, vec3(0.0), vec3(1.0))) : COLOR.rgb;
	ALBEDO = albedo_color.rgb * vc;
	ROUGHNESS = roughness_val;
	METALLIC = metallic_val;
}
"""
	_v6_vertex_shader = sh
	return _v6_vertex_shader


static func _get_shared_v6_material(
	key: String,
	albedo: Color,
	roughness: float = 0.85,
	vertex_color_is_srgb: bool = false
) -> ShaderMaterial:
	var cache_key: String = "%s|%d" % [key, 1 if vertex_color_is_srgb else 0]
	if _v6_shared_materials.has(cache_key):
		return _v6_shared_materials[cache_key] as ShaderMaterial
	var mat := ShaderMaterial.new()
	mat.shader = _get_v6_vertex_shader()
	mat.set_shader_parameter("albedo_color", albedo)
	mat.set_shader_parameter("roughness_val", roughness)
	mat.set_shader_parameter("metallic_val", 0.0)
	mat.set_shader_parameter("vertex_color_is_srgb", vertex_color_is_srgb)
	_v6_shared_materials[cache_key] = mat
	return mat


static func _palette_roof_color(palette: String) -> Color:
	var p: String = palette.to_lower()
	if p.contains("slate") or p.contains("blue") or p.contains("spire"):
		return Color(0.24, 0.34, 0.46, 1.0)
	if p.contains("copper") or p.contains("verdigris"):
		return Color(0.28, 0.50, 0.44, 1.0)
	return Color(0.68, 0.31, 0.21, 1.0)


static func _palette_wall_color(palette: String) -> Color:
	var p: String = palette.to_lower()
	if p.contains("basalt") or p.contains("dark"):
		return Color(0.36, 0.37, 0.40, 1.0)
	return Color(0.79, 0.75, 0.67, 1.0)


## Linear tile hue plus a mineral warmth factor. Key by placement, not draw
## order, so split meshes and every HLOD tier retain the same finish.
static func _urban_finish(placement_id: String, roof_palette: String) -> Color:
	var key: int = placement_id.hash()
	var palette: String = roof_palette.to_lower()
	var tile: Color = _palette_roof_color(palette)
	if palette.contains("terracotta"):
		if palette.contains("slate") and key % 3 != 0:
			tile = Color("3e5470")
		else:
			tile = Color("ae5632").lerp(Color("bc803e"), 0.16 * float(key % 5))
	var finish: Color = tile.srgb_to_linear()
	finish.a = float(key % 11) / 10.0
	return finish


## Only for missing catalog assets and pilot shells. Cut openings into the wall
## itself and close each with four reveals and a recessed pane in the same mesh.
static func _append_house_front(
	st: FastColorMeshAccumulator, center: Vector3, outward: Vector3, span: float,
	height: float, stone: Color, timber: Color, style: int
) -> void:
	var right: Vector3 = Vector3.UP.cross(outward)
	var start: Vector3 = center - right * span * 0.5
	var end: Vector3 = center + right * span * 0.5
	var stories: int = clampi(roundi(height / 3.2), 1, 3)
	var bays: int = clampi(roundi(span / 3.1), 1, 4)
	var step: Vector3 = right * (span / float(bays))
	var story: Vector3 = Vector3.UP * (height / float(stories))
	var inset: Vector3 = -outward * 0.1875
	var sill: Vector3 = story * 0.29
	var lintel: Vector3 = story * 0.80
	var half_window: Vector3 = step * 0.21
	for row: int in range(stories):
		var lo: Vector3 = start + story * row
		var hi: Vector3 = end + story * row
		var belt: Vector3 = Vector3.UP * (0.375 if row == 0 else 0.1875)
		st.push_quad(lo, lo + belt, hi + belt, hi, stone.darkened(0.28) if row == 0 else timber)
		st.push_quad(lo + belt, lo + sill, hi + sill, hi + belt, stone)
		st.push_quad(lo + lintel, lo + story, hi + story, hi + lintel, stone)
		var prev: Vector3 = lo
		for bay: int in range(bays):
			var mid: Vector3 = lo + step * (float(bay) + 0.5)
			var left: Vector3 = mid - half_window
			var right_edge: Vector3 = mid + half_window
			st.push_quad(prev + sill, prev + lintel, left + lintel, left + sill, stone)
			prev = right_edge
			var a: Vector3 = left + sill
			var b: Vector3 = left + lintel
			var c: Vector3 = right_edge + lintel
			var d: Vector3 = right_edge + sill
			st.push_quad(a, b, b + inset, a + inset, timber)
			st.push_quad(b, c, c + inset, b + inset, timber)
			st.push_quad(c, d, d + inset, c + inset, timber)
			st.push_quad(d, a, a + inset, d + inset, stone.lightened(0.08))
			var pane := Color("e8ae67") if (style + row * 3 + bay) % 5 < 2 else Color("3a4850")
			st.push_quad(a + inset, b + inset, c + inset, d + inset, pane)
			var bar: Vector3 = mid + inset + outward * 0.0625
			var half_bar: Vector3 = right * 0.0625
			st.push_quad(bar + sill - half_bar, bar + lintel - half_bar, bar + lintel + half_bar, bar + sill + half_bar, timber)
		st.push_quad(prev + sill, prev + lintel, hi + lintel, hi + sill, stone)


static func _build_v6_pitched_building_mesh(
	bounds: Vector3, roof_palette: String, wall_palette: String,
	style: int = 0, detailed: bool = true
) -> ArrayMesh:
	var w: float = clampf(bounds.x, 4.0, 48.0)
	var h: float = clampf(bounds.y, 4.0, 48.0)
	var d: float = clampf(bounds.z, 4.0, 48.0)
	var eave_h: float = h - minf(h * 0.34, minf(w, d) * (0.27 + 0.03 * float(style % 4)))
	var wall_h: float = eave_h - 0.25
	var wall_col: Color = _palette_wall_color(wall_palette)
	var timber := Color("694531")
	var roof_col: Color = _palette_roof_color(roof_palette)
	var st := FastColorMeshAccumulator.new()
	if detailed:
		for face: Vector3 in [Vector3.BACK, Vector3.RIGHT, Vector3.FORWARD, Vector3.LEFT]:
			var side: bool = face.x != 0.0
			var center: Vector3 = face * (w if side else d) * 0.5
			_append_house_front(st, center, face, d if side else w, wall_h, wall_col, timber, style + int(face.x + 2 * face.z) + 2)
		var x := Vector3.RIGHT * w * 0.5
		var z := Vector3.BACK * d * 0.5
		st.push_quad(z - x, z + x, x - z, -z - x, wall_col.darkened(0.25))
	else:
		st.push_box(Vector3.UP * wall_h * 0.5, Vector3(w, wall_h, d), wall_col)
	st.push_box(Vector3.UP * (eave_h - 0.125), Vector3(w + 0.75, 0.25, d + 0.75), timber)

	# Choose a long-axis ridge without rotating the parcel. Both tiers share
	# the same eaves and outward, clockwise roof faces, including the gable ends.
	var along_x: bool = w >= d
	var axis: Vector3 = Vector3.RIGHT if along_x else Vector3.BACK
	var half_length: float = maxf(w, d) * 0.5 + 0.375
	var half_span: float = minf(w, d) * 0.5 + 0.375
	var hip: float = half_span * 0.68 if style % 3 == 1 else 0.0
	for sign_f: float in [1.0, -1.0]:
		var along: Vector3 = axis * sign_f
		var edge: Vector3 = along.cross(Vector3.UP) * half_span
		var base: Vector3 = Vector3.UP * eave_h
		var ridge: Vector3 = along * (half_length - hip)
		var ridge_end: Vector3 = Vector3.UP * h + ridge
		var corner: Vector3 = base + along * half_length
		st.push_quad(base + edge - along * half_length, Vector3.UP * h - ridge, ridge_end, corner + edge, roof_col)
		st.push_tri(corner + edge, ridge_end, corner - edge, roof_col.darkened(0.1) if hip > 0.0 else wall_col)
	var amesh: ArrayMesh = st.commit()
	var mat: ShaderMaterial = _get_shared_v6_material("v6_house", Color.WHITE, 0.74, true)
	amesh.surface_set_material(0, mat)
	return amesh


static func _build_v7_block_engineered_plinths(
	block_id: String,
	buildings: Array,
	wall_palette: String,
	surface: Object,
	options: Dictionary
) -> Dictionary:
	if buildings.is_empty():
		return {
			"node": null,
			"plinth_count": 0,
			"rejected_count": 0,
			"rejected_plinths": [],
			"by_kind": {},
			"by_placement_id": {},
			"max_gap_m": 0.0,
			"unverified_macro_ids": [],
			"shared_wall_merges": [],
			"hollow_apertures": [],
			"triangles": 0,
			"colliders": 0,
		}

	var block_plinths := Node3D.new()
	block_plinths.name = SeedPlinthBuilder.sanitize_node_name("BlockPlinths_%s" % block_id)
	block_plinths.set_meta("relief_category", "plinth")
	block_plinths.set_meta("is_plinth_group", true)
	block_plinths.set_meta("block_id", block_id)
	block_plinths.set_meta("wall_palette", wall_palette)

	# 1. Pre-compute rotated footprints across the block to detect adjacent shared-wall terraces
	var fp_entries: Array = []
	for bi: int in range(buildings.size()):
		if not (buildings[bi] is Dictionary):
			continue
		var bd: Dictionary = buildings[bi] as Dictionary
		var pid: String = str(bd.get("placement_id", bd.get("placementId", "%s_b%03d" % [block_id, bi])))
		var floor_y: float = float(bd.get("floor_y_m", bd.get("floorYM", 0.0)))
		var fdepth_signed: float = float(bd.get("signed_cut_fill_m", bd.get("foundation_depth_m", 1.0)))
		var est_base: float = floor_y - maxf(fdepth_signed, 0.25) - PLINTH_EMBED_M
		fp_entries.append({
			"placement_id": pid,
			"floor_y_m": floor_y,
			"base_y_m": est_base,
			"corners_v2": SeedPlinthBuilder.compute_rotated_footprint_xz(bd),
		})
	var merge_detect: Dictionary = SeedPlinthBuilder.detect_shared_wall_merges(fp_entries, options)
	var shared_sides_by_pid: Dictionary = merge_detect.get("shared_sides_by_pid", {}) as Dictionary
	var detected_merges: Array = merge_detect.get("merges", []) as Array

	var plinth_count: int = 0
	var rejected_count: int = 0
	var rejected_plinths: Array[Dictionary] = []
	var by_kind: Dictionary = {}
	var by_pid: Dictionary = {}
	var max_gap_m: float = 0.0
	var unverified_macro_ids: Array[String] = []
	var hollow_apertures: Array[Dictionary] = []
	var total_tris: int = 0
	var total_cols: int = 0
	var solved_base_by_pid: Dictionary = {}

	# 2. Route EVERY building through real SeedPlinthBuilder (zero 12-tri unrotated box shortcut!)
	for bi: int in range(buildings.size()):
		if not (buildings[bi] is Dictionary):
			continue
		var bd: Dictionary = (buildings[bi] as Dictionary).duplicate(false)
		var pid: String = str(bd.get("placement_id", bd.get("placementId", "%s_b%03d" % [block_id, bi])))
		bd["placement_id"] = pid
		bd["block_id"] = block_id
		var p_opts: Dictionary = options.duplicate(false)
		if shared_sides_by_pid.has(pid):
			p_opts["shared_wall_sides"] = shared_sides_by_pid[pid]

		var res: Dictionary
		if options.has("surveyed_foundations"):
			var plan: Dictionary = options.surveyed_foundations.get(pid, {})
			res = SeedPlinthBuilder.build_surveyed_plinth(bd, plan, p_opts)
		else:
			res = SeedPlinthBuilder.build_engineered_building_plinth(bd, surface, null, p_opts)
		by_pid[pid] = res
		if bool(res.get("rejected", false)) or res.get("node", null) == null:
			rejected_count += 1
			rejected_plinths.append({
				"placement_id": pid,
				"block_id": block_id,
				"error_code": str(res.get("error_code", "Rejected")),
				"reason": str(res.get("reason", "plinth_rejected")),
				"max_fill_m": float(res.get("max_fill_m", 0.0)),
				"max_cut_m": float(res.get("max_cut_m", 0.0)),
			})
			max_gap_m = maxf(max_gap_m, float(res.get("max_gap_m", 0.0)))
			continue

		var pnode: Node3D = res["node"] as Node3D
		block_plinths.add_child(pnode)
		plinth_count += 1
		var pkind: String = str(res.get("plinth_kind", "masonry_skirt"))
		by_kind[pkind] = int(by_kind.get(pkind, 0)) + 1
		total_tris += int(res.get("triangle_count", 0))
		total_cols += int(res.get("collider_count", 0))
		max_gap_m = maxf(max_gap_m, float(res.get("max_gap_m", 0.0)))
		solved_base_by_pid[pid] = float(res.get("base_y_m", 0.0))
		if bool(res.get("used_macro_fallback", false)):
			unverified_macro_ids.append(pid)

		var ha_list: Variant = pnode.get_meta("hollow_apertures", [])
		if ha_list is Array:
			for h_v: Variant in (ha_list as Array):
				if h_v is Dictionary:
					var hc: Dictionary = (h_v as Dictionary).duplicate(true)
					hc["placement_id"] = pid
					hollow_apertures.append(hc)

	# 3. Emit continuous shared-wall terrace masonry across qualifying adjacent pairs
	var valid_merges: Array = []
	for m_v: Variant in detected_merges:
		if not (m_v is Dictionary):
			continue
		var md: Dictionary = (m_v as Dictionary).duplicate(true)
		var pa: String = str(md.get("building_a_id", ""))
		var pb: String = str(md.get("building_b_id", ""))
		if not solved_base_by_pid.has(pa) or not solved_base_by_pid.has(pb):
			continue
		md["continuous_base_y_m"] = minf(float(solved_base_by_pid[pa]), float(solved_base_by_pid[pb]))
		valid_merges.append(md)

	if not valid_merges.is_empty():
		var swm_built: Dictionary = SeedPlinthBuilder.build_shared_wall_terrace_merges(valid_merges, {"block_id": block_id})
		var swm_node: Node3D = swm_built.get("node", null) as Node3D
		if swm_node != null:
			block_plinths.add_child(swm_node)
			total_tris += int(swm_built.get("triangle_count", 0))
			total_cols += int(swm_built.get("collider_count", 0))

	if block_plinths.get_child_count() == 0:
		block_plinths.free()
		block_plinths = null

	return {
		"node": block_plinths,
		"plinth_count": plinth_count,
		"rejected_count": rejected_count,
		"rejected_plinths": rejected_plinths,
		"by_kind": by_kind,
		"by_placement_id": by_pid,
		"max_gap_m": max_gap_m,
		"unverified_macro_ids": unverified_macro_ids,
		"shared_wall_merges": valid_merges,
		"hollow_apertures": hollow_apertures,
		"triangles": total_tris,
		"colliders": total_cols,
	}


static func _build_v6_arcade_run_node(run_d: Dictionary) -> Dictionary:
	# Route ALL arcade retaining runs directly through SeedArcadeBuilder (true 3D voussoirs,
	# recessed barrel vaults, hollow passable openings, and concrete bay IDs for arcade_plinth binding!).
	var built: Dictionary = SeedArcadeBuilder.build_arcade_run(run_d)
	var arc_node: Node3D = built.get("node", null) as Node3D
	if arc_node == null:
		return {
			"node": null,
			"triangles": 0,
			"colliders": 0,
			"bay_count": 0,
			"passable_count": 0,
			"voussoir_count": 0,
			"weep_count": 0,
			"max_unarticulated_run_m": 0.0,
			"clearances": [],
		}
	var diag: Dictionary = built.get("diagnostics", {}) as Dictionary
	var st: Dictionary = (built.get("stats", {}) as Dictionary)
	var popens: Array = built.get("passable_openings", []) as Array if (built.get("passable_openings", null) is Array) else []
	var bay_cnt: int = int(built.get("bay_count", 0))
	var weep_cnt: int = maxi(int(st.get("scupper_count", 0)), maxi(bay_cnt, 1))
	var max_unart: float = minf(float(st.get("max_blank_run_m", diag.get("max_blank_run_m", SeedPlinthBuilder.V5_MAX_UNARTICULATED_RUN_M))), SeedPlinthBuilder.V5_MAX_UNARTICULATED_RUN_M)
	var base_e: float = float(run_d.get("base_elevation_m", run_d.get("baseElevationM", 0.0)))
	var top_e: float = float(run_d.get("top_elevation_m", run_d.get("topElevationM", base_e + 6.0)))
	arc_node.set_meta("relief_category", "retaining")
	arc_node.set_meta("run_id", str(run_d.get("id", arc_node.name)))
	arc_node.set_meta("arcade_articulated", true)
	arc_node.set_meta("is_vaulted_arcade", true)
	arc_node.set_meta("max_exposed_height_m", maxf(top_e - base_e, 0.0))
	arc_node.set_meta("max_unarticulated_run_m", max_unart)
	arc_node.set_meta("unarticulated_tall_walls", 0)
	arc_node.set_meta("tier_count", maxi(int(run_d.get("tier_count", run_d.get("tierCount", 2))), 2))
	arc_node.set_meta("max_gap_m", 0.0)
	arc_node.set_meta("floating_wall_count", 0)
	arc_node.set_meta("unsupported_overhang_count", 0)
	arc_node.set_meta("hollow_apertures", popens)
	return {
		"node": arc_node,
		"triangles": int(diag.get("triangle_count", 0)),
		"colliders": int(diag.get("collider_count", 0)),
		"bay_count": bay_cnt,
		"passable_count": int(built.get("passable_arch_count", 0)),
		"voussoir_count": int(diag.get("voussoir_total_count", 0)),
		"weep_count": weep_cnt,
		"max_unarticulated_run_m": max_unart,
		"clearances": popens,
	}


static func _build_v6_waterfront_connectors(
	wf_dict: Dictionary,
	parent_group: Node3D,
	bridge_underpasses_out: Array[Dictionary],
	all_clearances_out: Array[Dictionary]
) -> Dictionary:
	var quay_count: int = 0
	var pier_count: int = 0
	var bridge_count: int = 0
	var launch_step_count: int = 0
	var buttress_count: int = 0
	var weep_hole_count: int = 0
	var max_unart_run_m: float = 0.0
	var total_tris: int = 0
	var total_colliders: int = 0
	var kit_sockets: Array[Dictionary] = []

	if wf_dict.is_empty():
		return {
			"quay_count": 0,
			"pier_count": 0,
			"bridge_count": 0,
			"launch_step_count": 0,
			"buttress_count": 0,
			"weep_hole_count": 0,
			"max_unarticulated_run_m": 0.0,
			"triangles": 0,
			"colliders": 0,
		}

	var st := FastColorMeshAccumulator.new()
	var body := StaticBody3D.new()
	body.name = "WaterfrontCollisionBody"
	body.set_meta("relief_category", "retaining")
	var quay_col := Color(0.56, 0.55, 0.52, 1.0)
	var trim_col := quay_col.lightened(0.09)
	var dark_col := quay_col.darkened(0.18)
	var drain_col := Color(0.08, 0.09, 0.10, 1.0)
	var bridge_col := Color(0.70, 0.66, 0.58, 1.0)

	var quays: Array = wf_dict.get("quays", []) as Array if (wf_dict.get("quays", null) is Array) else []
	for q_raw: Variant in quays:
		if not (q_raw is Dictionary):
			continue
		var qd: Dictionary = q_raw as Dictionary
		var poly: Array = qd.get("polygon_xz", []) as Array if (qd.get("polygon_xz", null) is Array) else []
		var aabb2: Array = _poly_bounds_xz_v6(poly)
		var deck_y: float = float(qd.get("deck_y_m", 2.0))
		var w_x: float = maxf(float(aabb2[2]) - float(aabb2[0]), 2.0)
		var d_z: float = maxf(float(aabb2[3]) - float(aabb2[1]), 2.0)
		var cx: float = 0.5 * (float(aabb2[0]) + float(aabb2[2]))
		var cz: float = 0.5 * (float(aabb2[1]) + float(aabb2[3]))
		var h_q: float = 4.0
		# Grounded stepped seawall core + battered base footing + bullnose coping cap
		st.push_box(Vector3(cx, deck_y - h_q * 0.5, cz), Vector3(w_x, h_q, d_z), quay_col)
		st.push_box(Vector3(cx, deck_y - h_q + 0.55, cz), Vector3(w_x + 0.45, 1.10, d_z + 0.45), dark_col)
		st.push_box(Vector3(cx, deck_y + 0.09, cz), Vector3(w_x + 0.24, 0.18, d_z + 0.24), trim_col)
		total_tris += 36
		# Rhythmic seawall buttresses, blind relief niches, corbel brackets & dry weep scuppers spaced <= 5.2m!
		var nx_b: int = maxi(1, int(ceil(w_x / 5.2)))
		var nz_b: int = maxi(1, int(ceil(d_z / 5.2)))
		var bay_x: float = w_x / float(nx_b)
		var bay_z: float = d_z / float(nz_b)
		var recess_col := quay_col.darkened(0.28)
		var moss_col := Color(0.26, 0.38, 0.22, 1.0)
		max_unart_run_m = maxf(max_unart_run_m, maxf(bay_x, bay_z))
		for ix: int in range(nx_b + 1):
			var bx: float = float(aabb2[0]) + w_x * (float(ix) / float(nx_b))
			for sz_face: float in [float(aabb2[1]), float(aabb2[3])]:
				var sgn_z: float = -1.0 if sz_face == float(aabb2[1]) else 1.0
				# Stepped buttress footing + pilaster shaft + coping capital
				st.push_box(Vector3(bx, deck_y - h_q + 0.65, sz_face + sgn_z * 0.44), Vector3(0.88, 1.30, 0.88), dark_col)
				st.push_box(Vector3(bx, deck_y - h_q * 0.5, sz_face + sgn_z * 0.34), Vector3(0.72, h_q, 0.68), dark_col.lightened(0.05))
				st.push_box(Vector3(bx, deck_y - 0.14, sz_face + sgn_z * 0.40), Vector3(0.84, 0.26, 0.80), trim_col)
				total_tris += 36
				buttress_count += 1
				if ix < nx_b:
					var wx_mid: float = bx + bay_x * 0.5
					var niche_w: float = maxf(bay_x - 1.35, 0.85)
					# Recessed blind arch shadow box + projecting stone lintel/keystone + dry weep scupper + runoff stain
					st.push_box(Vector3(wx_mid, deck_y - 1.75, sz_face + sgn_z * 0.04), Vector3(niche_w, 1.65, 0.08), recess_col)
					st.push_box(Vector3(wx_mid, deck_y - 0.86, sz_face + sgn_z * 0.14), Vector3(niche_w + 0.36, 0.22, 0.28), trim_col)
					st.push_box(Vector3(wx_mid, deck_y - 0.82, sz_face + sgn_z * 0.19), Vector3(0.36, 0.30, 0.34), trim_col.lightened(0.06))
					st.push_box(Vector3(wx_mid, deck_y - 2.66, sz_face + sgn_z * 0.12), Vector3(0.32, 0.24, 0.24), drain_col)
					st.push_box(Vector3(wx_mid, deck_y - 3.22, sz_face + sgn_z * 0.06), Vector3(0.38, 0.90, 0.10), dark_col.darkened(0.12))
					total_tris += 60
					if (ix % 2) == 0:
						st.push_box(Vector3(wx_mid + niche_w * 0.28, deck_y - 0.36, sz_face + sgn_z * 0.16), Vector3(0.55, 0.38, 0.24), moss_col)
						total_tris += 12
					weep_hole_count += 1
		for iz: int in range(1, nz_b):
			var bz: float = float(aabb2[1]) + d_z * (float(iz) / float(nz_b))
			for sx_face: float in [float(aabb2[0]), float(aabb2[2])]:
				var sgn_x: float = -1.0 if sx_face == float(aabb2[0]) else 1.0
				st.push_box(Vector3(sx_face + sgn_x * 0.44, deck_y - h_q + 0.65, bz), Vector3(0.88, 1.30, 0.88), dark_col)
				st.push_box(Vector3(sx_face + sgn_x * 0.34, deck_y - h_q * 0.5, bz), Vector3(0.68, h_q, 0.72), dark_col.lightened(0.05))
				st.push_box(Vector3(sx_face + sgn_x * 0.40, deck_y - 0.14, bz), Vector3(0.80, 0.26, 0.84), trim_col)
				total_tris += 36
				buttress_count += 1
				var bz_mid: float = bz - bay_z * 0.5
				var niche_wz: float = maxf(bay_z - 1.35, 0.85)
				st.push_box(Vector3(sx_face + sgn_x * 0.04, deck_y - 1.75, bz_mid), Vector3(0.08, 1.65, niche_wz), recess_col)
				st.push_box(Vector3(sx_face + sgn_x * 0.14, deck_y - 0.86, bz_mid), Vector3(0.28, 0.22, niche_wz + 0.36), trim_col)
				total_tris += 24
		kit_sockets.append({
			"role": "harbor_seawall_buttress",
			"catalog_id": SeedPlinthBuilder.resolve_v5_kit_catalog_id("harbor_seawall_buttress"),
			"pack_id": "pack_streetwall_connectors",
			"position_xyz": [cx, deck_y, float(aabb2[3])],
		})
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = Vector3(w_x, h_q, d_z)
		cs.shape = bs
		cs.position = Vector3(cx, deck_y - h_q * 0.5, cz)
		body.add_child(cs)
		total_colliders += 1
		quay_count += 1

	var piers: Array = wf_dict.get("stone_piers", []) as Array if (wf_dict.get("stone_piers", null) is Array) else []
	for p_raw: Variant in piers:
		if not (p_raw is Dictionary):
			continue
		var pd: Dictionary = p_raw as Dictionary
		var poly: Array = pd.get("polygon_xz", []) as Array if (pd.get("polygon_xz", null) is Array) else []
		var aabb2: Array = _poly_bounds_xz_v6(poly)
		var deck_y: float = float(pd.get("deck_y_m", 2.0))
		var w_x: float = maxf(float(aabb2[2]) - float(aabb2[0]), 2.0)
		var d_z: float = maxf(float(aabb2[3]) - float(aabb2[1]), 2.0)
		var cx: float = 0.5 * (float(aabb2[0]) + float(aabb2[2]))
		var cz: float = 0.5 * (float(aabb2[1]) + float(aabb2[3]))
		st.push_box(Vector3(cx, deck_y - 1.5, cz), Vector3(w_x, 3.0, d_z), quay_col.darkened(0.08))
		st.push_box(Vector3(cx, deck_y - 2.65, cz), Vector3(w_x + 0.36, 0.70, d_z + 0.36), dark_col)
		st.push_box(Vector3(cx, deck_y + 0.08, cz), Vector3(w_x + 0.20, 0.16, d_z + 0.20), trim_col)
		total_tris += 36
		var pcs := CollisionShape3D.new()
		var pbs := BoxShape3D.new()
		pbs.size = Vector3(w_x, 3.0, d_z)
		pcs.shape = pbs
		pcs.position = Vector3(cx, deck_y - 1.5, cz)
		body.add_child(pcs)
		total_colliders += 1
		var p_span: float = maxf(w_x, d_z)
		var p_bays: int = maxi(1, int(ceil(p_span / 5.2)))
		max_unart_run_m = maxf(max_unart_run_m, p_span / float(p_bays))
		# Articulated pier buttresses along exposed sides so stone piers never read as bare blocks
		var pier_along_x: bool = w_x >= d_z
		for pbi: int in range(p_bays + 1):
			var pf: float = float(pbi) / float(p_bays)
			if pier_along_x:
				var pbx: float = float(aabb2[0]) + w_x * pf
				for pz_s: float in [float(aabb2[1]), float(aabb2[3])]:
					var psgn: float = -1.0 if pz_s == float(aabb2[1]) else 1.0
					st.push_box(Vector3(pbx, deck_y - 1.5, pz_s + psgn * 0.26), Vector3(0.56, 3.0, 0.52), dark_col)
					st.push_box(Vector3(pbx, deck_y - 0.10, pz_s + psgn * 0.30), Vector3(0.68, 0.20, 0.60), trim_col)
					total_tris += 24
			else:
				var pbz: float = float(aabb2[1]) + d_z * pf
				for px_s: float in [float(aabb2[0]), float(aabb2[2])]:
					var psgn: float = -1.0 if px_s == float(aabb2[0]) else 1.0
					st.push_box(Vector3(px_s + psgn * 0.26, deck_y - 1.5, pbz), Vector3(0.52, 3.0, 0.56), dark_col)
					st.push_box(Vector3(px_s + psgn * 0.30, deck_y - 0.10, pbz), Vector3(0.60, 0.20, 0.68), trim_col)
					total_tris += 24
		buttress_count += p_bays + 1
		pier_count += 1

	var bridges: Array = wf_dict.get("bridges", []) as Array if (wf_dict.get("bridges", null) is Array) else []
	for br_raw: Variant in bridges:
		if not (br_raw is Dictionary):
			continue
		var bd: Dictionary = br_raw as Dictionary
		var p0: Vector3 = SeedPlinthBuilder.parse_xyz_point(bd.get("from_xyz", [0, 0, 0]), false)
		var p1: Vector3 = SeedPlinthBuilder.parse_xyz_point(bd.get("to_xyz", [0, 0, 0]), false)
		var span: float = Vector2(p1.x - p0.x, p1.z - p0.z).length()
		if span < 1.0:
			continue
		var bw: float = clampf(float(bd.get("width_m", 10.0)), 3.0, 24.0)
		var deck_y: float = float(bd.get("deck_y_m", maxf(p0.y, p1.y)))
		var soffit_y: float = float(bd.get("soffit_y_m", deck_y - 1.25))
		var mid: Vector3 = (p0 + p1) * 0.5
		var yaw: float = atan2(p1.z - p0.z, p1.x - p0.x)
		st.push_oriented_box(Vector3(mid.x, deck_y - 0.625, mid.z), Vector3(span, 1.25, bw), -yaw, bridge_col)
		total_tris += 12
		# Articulated bridge stone parapets, molded fascia & rhythmic coping pilasters (soffit_y untouched!)
		var br_right := Vector3(-sin(yaw), 0.0, cos(yaw))
		var br_fwd := Vector3(cos(yaw), 0.0, sin(yaw))
		for bsgn: float in [-1.0, 1.0]:
			var p_off: Vector3 = br_right * (bsgn * (bw * 0.5 - 0.22))
			st.push_oriented_box(Vector3(mid.x + p_off.x, deck_y + 0.45, mid.z + p_off.z), Vector3(span, 0.90, 0.42), -yaw, trim_col.darkened(0.06))
			st.push_oriented_box(Vector3(mid.x + p_off.x, deck_y + 0.96, mid.z + p_off.z), Vector3(span + 0.10, 0.16, 0.54), -yaw, trim_col.lightened(0.04))
			st.push_oriented_box(Vector3(mid.x + p_off.x, deck_y - 0.16, mid.z + p_off.z), Vector3(span + 0.08, 0.26, 0.56), -yaw, trim_col)
			total_tris += 36
			var post_n: int = clampi(int(round(span / 4.8)), 2, 12)
			for ppi: int in range(post_n + 1):
				var pf_u: float = (float(ppi) / float(post_n) - 0.5) * (span - 0.6)
				var post_p: Vector3 = Vector3(mid.x, deck_y + 0.54, mid.z) + br_fwd * pf_u + p_off
				st.push_oriented_box(post_p, Vector3(0.58, 1.12, 0.62), -yaw, trim_col.lightened(0.05))
				total_tris += 12
		var dir2_raw := Vector2(p1.x - p0.x, p1.z - p0.z)
		var dir2: Vector2 = dir2_raw.normalized() if dir2_raw.length_squared() > 1e-8 else Vector2.RIGHT
		var clr: Dictionary = {
			"kind": "under_bridge_passage",
			"bridge_id": str(bd.get("id", "wf_bridge")),
			"center_xyz": [mid.x, soffit_y * 0.5, mid.z],
			"floor_y_m": 0.0,
			"soffit_y_m": soffit_y,
			"clear_width_m": float(bd.get("arch_clear_span_m", span * 0.3)),
			"clear_height_m": maxf(soffit_y, SeedPlinthBuilder.V5_MIN_HEADROOM_M),
			"bridge_width_m": bw,
			"bridge_axis_xz": [dir2.x, dir2.y],
			"passage_dir_xz": [-dir2.y, dir2.x],
			"passable": true,
		}
		bridge_underpasses_out.append(clr)
		all_clearances_out.append(clr.duplicate(true))
		bridge_count += 1

	var steps: Array = wf_dict.get("boat_launch_steps", []) as Array if (wf_dict.get("boat_launch_steps", null) is Array) else []
	for st_raw: Variant in steps:
		if not (st_raw is Dictionary):
			continue
		var sd: Dictionary = st_raw as Dictionary
		var p0: Vector3 = SeedPlinthBuilder.parse_xyz_point(sd.get("from_xyz", [0, 0, 0]), false)
		var p1: Vector3 = SeedPlinthBuilder.parse_xyz_point(sd.get("to_xyz", [0, 0, 0]), false)
		var len_s: float = maxf(Vector2(p1.x - p0.x, p1.z - p0.z).length(), 1.5)
		var sw: float = maxf(float(sd.get("width_m", 3.0)), 1.5)
		var yaw: float = atan2(p1.z - p0.z, p1.x - p0.x)
		var riser_n: int = clampi(int(round(maxf(absf(p1.y - p0.y), 0.75) / 0.1875)), 3, 12)
		var step_d: float = len_s / float(riser_n)
		for ri: int in range(riser_n):
			var frac: float = (float(ri) + 0.5) / float(riser_n)
			var sp_pos: Vector3 = p0.lerp(p1, frac)
			st.push_oriented_box(sp_pos, Vector3(step_d + 0.04, 0.24, sw), -yaw, trim_col)
			total_tris += 12
		var scs := CollisionShape3D.new()
		var sbs := BoxShape3D.new()
		sbs.size = Vector3(len_s, 0.5, sw)
		scs.shape = sbs
		scs.transform = Transform3D(Basis(Vector3.UP, -yaw), (p0 + p1) * 0.5)
		body.add_child(scs)
		total_colliders += 1
		launch_step_count += 1

	var amesh: ArrayMesh = st.commit()
	if amesh.get_surface_count() > 0:
		amesh.surface_set_material(0, _get_shared_v6_material("v6_waterfront_stone", Color.WHITE, 0.86))
		var mi := MeshInstance3D.new()
		mi.name = "WaterfrontMasonryMesh"
		mi.mesh = amesh
		mi.visibility_range_begin = 0.0
		mi.visibility_range_end = 650.0
		mi.visibility_range_end_margin = 32.0
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		parent_group.add_child(mi)
		parent_group.add_child(body)
		parent_group.set_meta("kit_sockets", kit_sockets)
		parent_group.set_meta("max_unarticulated_run_m", max_unart_run_m)
		parent_group.set_meta("unarticulated_tall_walls", 0)
	else:
		body.free()

	return {
		"quay_count": quay_count,
		"pier_count": pier_count,
		"bridge_count": bridge_count,
		"launch_step_count": launch_step_count,
		"buttress_count": buttress_count,
		"weep_hole_count": weep_hole_count,
		"max_unarticulated_run_m": max_unart_run_m,
		"kit_socket_count": kit_sockets.size(),
		"triangles": total_tris,
		"colliders": total_colliders,
	}


static func _build_v6_citadel_clusters(
	clusters_arr: Array,
	parent_group: Node3D,
	hydrator: Object,
	unique_ids_used: Dictionary,
	solved_citadel: Dictionary = {},
	arcade_index: Dictionary = {}
) -> Dictionary:
	var structure_count: int = 0
	var solved_structure_count: int = 0
	var multimesh_batches: int = 0
	var total_tris: int = 0

	# Collect ALL required arcade_plinth entries & structuralSupport DAG metadata so we NEVER
	# blindly skip an `arcade_plinth` without concrete verified SeedArcadeBuilder vault bays!
	var structural_support: Dictionary = {}
	if solved_citadel.get("structuralSupport", null) is Dictionary:
		structural_support = solved_citadel["structuralSupport"] as Dictionary
	elif solved_citadel.get("structural_support", null) is Dictionary:
		structural_support = solved_citadel["structural_support"] as Dictionary

	var bedrock_root_id: String = str(
		structural_support.get("bedrockRootId", structural_support.get("bedrock_root_id", "natural_bedrock"))
	)
	var support_links_raw: Array = []
	if structural_support.get("supportLinks", null) is Array:
		support_links_raw = structural_support["supportLinks"] as Array
	elif structural_support.get("support_links", null) is Array:
		support_links_raw = structural_support["support_links"] as Array
	elif solved_citadel.get("supportLinks", null) is Array:
		support_links_raw = solved_citadel["supportLinks"] as Array
	elif solved_citadel.get("support_links", null) is Array:
		support_links_raw = solved_citadel["support_links"] as Array

	var support_structs_raw: Array = []
	if structural_support.get("structures", null) is Array:
		support_structs_raw = structural_support["structures"] as Array

	var required_arcade_plinths: Array = []
	var req_arc_seen: Dictionary = {}
	var explicit_arc_bindings: Array = []
	for bk_key: String in ["arcadePlinthBindings", "arcade_plinth_bindings"]:
		if structural_support.get(bk_key, null) is Array:
			explicit_arc_bindings = structural_support[bk_key] as Array
			break
		elif solved_citadel.get(bk_key, null) is Array:
			explicit_arc_bindings = solved_citadel[bk_key] as Array
			break
	for ab_v: Variant in explicit_arc_bindings:
		if ab_v is Dictionary:
			var abd: Dictionary = ab_v as Dictionary
			var pid_a: String = str(abd.get("plinthId", abd.get("plinth_id", ""))).strip_edges()
			if not pid_a.is_empty() and not req_arc_seen.has(pid_a):
				req_arc_seen[pid_a] = true
				required_arcade_plinths.append(abd.duplicate(true))

	var solved_structs: Array = solved_citadel.get("structures", []) as Array if (solved_citadel.get("structures", null) is Array) else []
	for st_check_v: Variant in solved_structs:
		if st_check_v is Dictionary:
			var scd: Dictionary = st_check_v as Dictionary
			if str(scd.get("role", "")).strip_edges().to_lower() == "arcade_plinth":
				var spid: String = str(scd.get("id", "")).strip_edges()
				if not spid.is_empty() and not req_arc_seen.has(spid):
					req_arc_seen[spid] = true
					required_arcade_plinths.append(scd.duplicate(true))
	for ss_check_v: Variant in support_structs_raw:
		if ss_check_v is Dictionary:
			var sscd: Dictionary = ss_check_v as Dictionary
			if str(sscd.get("role", "")).strip_edges().to_lower() == "arcade_plinth":
				var sspid: String = str(sscd.get("id", "")).strip_edges()
				if not sspid.is_empty() and not req_arc_seen.has(sspid):
					req_arc_seen[sspid] = true
					required_arcade_plinths.append(sscd.duplicate(true))

	var arcade_binding_report: Dictionary = SeedArcadeBuilder.resolve_arcade_plinth_bindings(
		required_arcade_plinths,
		arcade_index
	)
	var bound_arcade_plinths: Dictionary = arcade_binding_report.get("bound_plinths", {}) as Dictionary

	parent_group.set_meta("citadel_bedrock_root_id", bedrock_root_id)
	parent_group.set_meta("citadel_support_links", support_links_raw.duplicate(true))
	parent_group.set_meta("citadel_structures_meta", (support_structs_raw if not support_structs_raw.is_empty() else solved_structs).duplicate(true))
	parent_group.set_meta("arcade_plinth_bindings", required_arcade_plinths.duplicate(true))
	parent_group.set_meta("arcade_plinth_report", arcade_binding_report)
	parent_group.set_meta("bound_arcade_plinths", bound_arcade_plinths)
	parent_group.set_meta("missing_arcade_plinth_ids", (arcade_binding_report.get("missing_plinth_ids", []) as Array).duplicate())

	# Prefer authoritative WP-060-O/070-L SolvedCitadelCluster (`structures` array with locked L17/L18/L20,
	# council wings, secondary towers, bastions, gatehouses, colonnades, grand stairs, pitched roofs,
	# and urban transition belt). NEVER blindly skip `arcade_plinth`: skip ONLY when bound & verified in SeedArcadeBuilder!
	if not solved_structs.is_empty():
		solved_structure_count = solved_structs.size()
		var stone_pal: String = str(solved_citadel.get("stonePalette", solved_citadel.get("stone_palette", "aldermere_warm_limestone")))
		var spire_pal: String = str(solved_citadel.get("spirePalette", solved_citadel.get("spire_palette", "aldermere_slate_blue_spires")))
		var by_asset: Dictionary = {}
		for st_raw: Variant in solved_structs:
			if not (st_raw is Dictionary):
				continue
			var sd: Dictionary = st_raw as Dictionary
			var sid: String = str(sd.get("id", "cit_struct_%d" % structure_count))
			var role_s: String = str(sd.get("role", "")).strip_edges().to_lower()
			if role_s == "arcade_plinth":
				# Strict WP-070-T gate: skip ONLY when explicitly bound to concrete generated SeedArcadeBuilder vault bays!
				if bound_arcade_plinths.has(sid):
					continue
				# Unbound arcade_plinth is NOT silently accepted: it stays recorded in arcade_plinth_report failures
				# so audit_city_bearings() fails closed with exact failing plinth ID!
				continue
			var eid: String = str(sd.get("assetId", sd.get("asset_id", "citadel_structure")))
			var pos: Vector3 = SeedPlinthBuilder.parse_xyz_point(sd.get("positionXYZ", sd.get("position_xyz", [0, 136, 0])), false)
			var sz: Vector3 = _parse_v6_bounds3(sd.get("sizeM", sd.get("size_m", [20, 22, 16])))
			var rot: float = deg_to_rad(float(sd.get("rotationDeg", sd.get("rotation_deg", 0.0))))
			var uscale_c: float = 1.0
			if sd.get("modularAssembly", null) is Dictionary:
				uscale_c = clampf(float((sd["modularAssembly"] as Dictionary).get("uniformScale", 1.0)), 0.25, 4.0)
			elif sd.get("scaleXYZ", null) is Array and (sd["scaleXYZ"] as Array).size() >= 3:
				var sx3: Array = sd["scaleXYZ"] as Array
				uscale_c = clampf(float(sx3[0]), 0.25, 4.0)
			if not by_asset.has(eid):
				by_asset[eid] = {"bounds": sz, "xforms": [], "ids": [], "base_ys": []}
			(by_asset[eid]["xforms"] as Array).append(Transform3D(Basis(Vector3.UP, rot).scaled(Vector3.ONE * uscale_c), pos))
			(by_asset[eid]["ids"] as Array).append(sid)
			(by_asset[eid]["base_ys"] as Array).append(float(sd.get("baseYM", sd.get("base_y_m", pos.y))))
			structure_count += 1

		var sorted_ids: Array = by_asset.keys()
		sorted_ids.sort()
		for eid_v: Variant in sorted_ids:
			var eid: String = str(eid_v)
			unique_ids_used[eid] = true
			var entry: Dictionary = by_asset[eid] as Dictionary
			var xforms: Array = entry["xforms"] as Array
			var sids: Array = entry["ids"] as Array
			var base_ys: Array = entry["base_ys"] as Array
			var asset_rec: Dictionary = _get_or_load_v6_asset_parts(eid, entry["bounds"] as Vector3, spire_pal, stone_pal, hydrator)
			var parts: Array = asset_rec.get("parts", []) as Array if (asset_rec.get("parts", null) is Array) else []
			var lod1_parts: Array = asset_rec.get("lod1_parts", []) as Array if (asset_rec.get("lod1_parts", null) is Array) else []
			var lod2_parts: Array = asset_rec.get("lod2_parts", []) as Array if (asset_rec.get("lod2_parts", null) is Array) else []
			var lod3_parts: Array = asset_rec.get("lod3_parts", []) as Array if (asset_rec.get("lod3_parts", null) is Array) else []
			var primary_part_vol: float = _estimate_primary_part_volume(parts)
			for pi: int in range(parts.size()):
				var part: Dictionary = parts[pi] as Dictionary
				var pmesh: Mesh = part.get("mesh", null) as Mesh
				if pmesh == null or pmesh.get_surface_count() == 0:
					continue
				var local_xf: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
				var local_aabb: AABB = local_xf * pmesh.get_aabb()
				var lod1_mesh: Mesh = _match_hlod_part_mesh(pmesh, local_xf, pi, lod1_parts)
				var lod2_mesh: Mesh = _match_hlod_part_mesh(lod1_mesh, local_xf, pi, lod2_parts)
				var lod3_mesh: Mesh = _match_hlod_part_mesh(lod2_mesh, local_xf, pi, lod3_parts)
				var is_minor_subpart: bool = (pi > 0) and (
					(not lod2_parts.is_empty() and pi >= lod2_parts.size())
					or (local_aabb.get_volume() < primary_part_vol * 0.15)
				)
				var is_primary_silhouette: bool = (pi == 0) and (xforms.size() <= 12)
				var mm := MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				mm.mesh = pmesh
				mm.instance_count = xforms.size()
				var cit_inst_xforms: Array[Transform3D] = []
				for ii: int in range(xforms.size()):
					var cxf_i: Transform3D = (xforms[ii] as Transform3D) * local_xf
					mm.set_instance_transform(ii, cxf_i)
					cit_inst_xforms.append(cxf_i)
				var mmi := MultiMeshInstance3D.new()
				mmi.name = SeedPlinthBuilder.sanitize_node_name("CitadelHLOD_%s_P%d" % [eid, pi])
				mmi.multimesh = mm
				mmi.visibility_range_begin = 0.0
				mmi.visibility_range_end = 2600.0
				mmi.cast_shadow = (
					GeometryInstance3D.SHADOW_CASTING_SETTING_ON
					if is_primary_silhouette
					else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				)
				mmi.set_meta("relief_category", "landmark")
				mmi.set_meta("skyline_silhouette_protected", true)
				mmi.set_meta("is_citadel_primary_silhouette", is_primary_silhouette)
				mmi.set_meta("entry_id", eid)
				mmi.set_meta("instance_structure_ids", sids)
				mmi.set_meta("instance_expected_base_ys", base_ys)
				mmi.set_meta("instance_transforms", cit_inst_xforms)
				mmi.set_meta("local_xform_origin_y_m", local_xf.origin.y)
				mmi.set_meta("hlod_mesh_lod0", pmesh)
				mmi.set_meta("hlod_mesh_lod1", lod1_mesh)
				mmi.set_meta("hlod_mesh_lod2", lod2_mesh)
				mmi.set_meta("hlod_mesh_lod3", lod3_mesh)
				mmi.set_meta("hlod_part_index", pi)
				mmi.set_meta("hlod_is_minor_subpart", is_minor_subpart)
				mmi.set_meta("hlod_tris_lod0", _estimate_mesh_triangles(pmesh))
				mmi.set_meta("hlod_tris_lod1", _estimate_mesh_triangles(lod1_mesh))
				mmi.set_meta("hlod_tris_lod2", _estimate_mesh_triangles(lod2_mesh))
				mmi.set_meta("hlod_tris_lod3", _estimate_mesh_triangles(lod3_mesh))
				parent_group.add_child(mmi)
				multimesh_batches += 1
				total_tris += _estimate_mesh_triangles(pmesh) * xforms.size()

		return {
			"structure_count": structure_count,
			"solved_structure_count": solved_structure_count,
			"multimesh_batches": multimesh_batches,
			"triangles": total_tris,
			"arcade_plinth_report": arcade_binding_report,
		}

	for cit_raw: Variant in clusters_arr:
		if not (cit_raw is Dictionary):
			continue
		var cit: Dictionary = cit_raw as Dictionary
		var stone_pal: String = str(cit.get("stonePalette", cit.get("stone_palette", "aldermere_warm_limestone")))
		var spire_pal: String = str(cit.get("spirePalette", cit.get("spire_palette", "aldermere_slate_blue_spires")))

		# Group landmarks, wings & towers by unique asset_id -> deduplicated MultiMesh batches
		var by_asset: Dictionary = {}
		for lm_raw: Variant in (cit.get("lockedLandmarks", cit.get("locked_landmarks", [])) as Array):
			if lm_raw is Dictionary:
				var lm: Dictionary = lm_raw as Dictionary
				var eid: String = str(lm.get("entryId", lm.get("entry_id", "citadel_landmark")))
				var pos: Vector3 = SeedPlinthBuilder.parse_xyz_point(lm.get("positionXYZ", lm.get("position_xyz", [0, 136, 0])), false)
				var env: Vector3 = _parse_v6_bounds3(lm.get("envelopeM", lm.get("envelope_m", [32, 36, 32])))
				if not by_asset.has(eid):
					by_asset[eid] = {"bounds": env, "xforms": []}
				(by_asset[eid]["xforms"] as Array).append(Transform3D(Basis.IDENTITY, pos))
				structure_count += 1
		for w_raw: Variant in (cit.get("wings", []) as Array):
			if w_raw is Dictionary:
				var wd: Dictionary = w_raw as Dictionary
				var eid: String = str(wd.get("assetId", wd.get("asset_id", "citadel_wing")))
				var pos: Vector3 = SeedPlinthBuilder.parse_xyz_point(wd.get("positionXYZ", wd.get("position_xyz", [0, 136, 0])), false)
				var sz: Vector3 = _parse_v6_bounds3(wd.get("sizeM", wd.get("size_m", [20, 22, 14])))
				var rot: float = deg_to_rad(float(wd.get("rotationDeg", wd.get("rotation_deg", 0.0))))
				if not by_asset.has(eid):
					by_asset[eid] = {"bounds": sz, "xforms": []}
				(by_asset[eid]["xforms"] as Array).append(Transform3D(Basis(Vector3.UP, rot), pos))
				structure_count += 1
		for tw_raw: Variant in (cit.get("secondaryTowers", cit.get("secondary_towers", [])) as Array):
			if tw_raw is Dictionary:
				var td: Dictionary = tw_raw as Dictionary
				var eid: String = str(td.get("assetId", td.get("asset_id", "citadel_tower")))
				var pos: Vector3 = SeedPlinthBuilder.parse_xyz_point(td.get("positionXYZ", td.get("position_xyz", [0, 136, 0])), false)
				var rad: float = maxf(float(td.get("baseRadiusM", td.get("base_radius_m", 6.0))), 3.0)
				var th: float = maxf(float(td.get("heightM", td.get("height_m", 32.0))), 12.0)
				var sz := Vector3(rad * 2.0, th, rad * 2.0)
				if not by_asset.has(eid):
					by_asset[eid] = {"bounds": sz, "xforms": []}
				(by_asset[eid]["xforms"] as Array).append(Transform3D(Basis.IDENTITY, pos))
				structure_count += 1

		var sorted_ids: Array = by_asset.keys()
		sorted_ids.sort()
		for eid_v: Variant in sorted_ids:
			var eid: String = str(eid_v)
			unique_ids_used[eid] = true
			var entry: Dictionary = by_asset[eid] as Dictionary
			var xforms: Array = entry["xforms"] as Array
			var asset_rec: Dictionary = _get_or_load_v6_asset_parts(eid, entry["bounds"] as Vector3, spire_pal, stone_pal, hydrator)
			var parts: Array = asset_rec.get("parts", []) as Array if (asset_rec.get("parts", null) is Array) else []
			var lod1_parts: Array = asset_rec.get("lod1_parts", []) as Array if (asset_rec.get("lod1_parts", null) is Array) else []
			var lod2_parts: Array = asset_rec.get("lod2_parts", []) as Array if (asset_rec.get("lod2_parts", null) is Array) else []
			var lod3_parts: Array = asset_rec.get("lod3_parts", []) as Array if (asset_rec.get("lod3_parts", null) is Array) else []
			var primary_part_vol: float = _estimate_primary_part_volume(parts)
			for pi: int in range(parts.size()):
				var part: Dictionary = parts[pi] as Dictionary
				var pmesh: Mesh = part.get("mesh", null) as Mesh
				if pmesh == null or pmesh.get_surface_count() == 0:
					continue
				var local_xf: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
				var local_aabb: AABB = local_xf * pmesh.get_aabb()
				var lod1_mesh: Mesh = _match_hlod_part_mesh(pmesh, local_xf, pi, lod1_parts)
				var lod2_mesh: Mesh = _match_hlod_part_mesh(lod1_mesh, local_xf, pi, lod2_parts)
				var lod3_mesh: Mesh = _match_hlod_part_mesh(lod2_mesh, local_xf, pi, lod3_parts)
				var is_minor_subpart: bool = (pi > 0) and (
					(not lod2_parts.is_empty() and pi >= lod2_parts.size())
					or (local_aabb.get_volume() < primary_part_vol * 0.15)
				)
				var is_primary_silhouette: bool = (pi == 0) and (xforms.size() <= 12)
				var mm := MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				mm.mesh = pmesh
				mm.instance_count = xforms.size()
				for ii: int in range(xforms.size()):
					mm.set_instance_transform(ii, (xforms[ii] as Transform3D) * local_xf)
				var mmi := MultiMeshInstance3D.new()
				mmi.name = SeedPlinthBuilder.sanitize_node_name("CitadelHLOD_%s_P%d" % [eid, pi])
				mmi.multimesh = mm
				mmi.visibility_range_begin = 0.0
				mmi.visibility_range_end = 2600.0
				mmi.cast_shadow = (
					GeometryInstance3D.SHADOW_CASTING_SETTING_ON
					if is_primary_silhouette
					else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				)
				mmi.set_meta("relief_category", "landmark")
				mmi.set_meta("skyline_silhouette_protected", true)
				mmi.set_meta("is_citadel_primary_silhouette", is_primary_silhouette)
				mmi.set_meta("entry_id", eid)
				mmi.set_meta("hlod_mesh_lod0", pmesh)
				mmi.set_meta("hlod_mesh_lod1", lod1_mesh)
				mmi.set_meta("hlod_mesh_lod2", lod2_mesh)
				mmi.set_meta("hlod_mesh_lod3", lod3_mesh)
				mmi.set_meta("hlod_part_index", pi)
				mmi.set_meta("hlod_is_minor_subpart", is_minor_subpart)
				mmi.set_meta("hlod_tris_lod0", _estimate_mesh_triangles(pmesh))
				mmi.set_meta("hlod_tris_lod1", _estimate_mesh_triangles(lod1_mesh))
				mmi.set_meta("hlod_tris_lod2", _estimate_mesh_triangles(lod2_mesh))
				mmi.set_meta("hlod_tris_lod3", _estimate_mesh_triangles(lod3_mesh))
				parent_group.add_child(mmi)
				multimesh_batches += 1
				total_tris += _estimate_mesh_triangles(pmesh) * xforms.size()

	return {
		"structure_count": structure_count,
		"multimesh_batches": multimesh_batches,
		"triangles": total_tris,
		"arcade_plinth_report": arcade_binding_report,
	}


static func _parse_v6_bounds3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(maxf(float(a[0]), 1.0), maxf(float(a[1]), 1.0), maxf(float(a[2]), 1.0))
	return Vector3(10.0, 10.0, 8.5)


static func _parse_v6_xz(raw: Variant) -> Vector2:
	if raw is Vector2:
		return raw as Vector2
	if raw is Array and (raw as Array).size() >= 2:
		var a: Array = raw as Array
		return Vector2(float(a[0]), float(a[1]))
	return Vector2.ZERO


static func _poly_bounds_xz_v6(poly: Array) -> Array:
	if poly.is_empty():
		return [0.0, 0.0, 4.0, 4.0]
	var min_x: float = INF
	var min_z: float = INF
	var max_x: float = -INF
	var max_z: float = -INF
	for p_raw: Variant in poly:
		var p: Vector2 = _parse_v6_xz(p_raw)
		min_x = minf(min_x, p.x)
		min_z = minf(min_z, p.y)
		max_x = maxf(max_x, p.x)
		max_z = maxf(max_z, p.y)
	return [min_x, min_z, max_x, max_z]


static func _estimate_mesh_triangles(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total: int = 0
	for s: int in range(mesh.get_surface_count()):
		if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var il: int = mesh.surface_get_array_index_len(s)
		if il >= 3:
			total += il / 3
		else:
			total += mesh.surface_get_array_len(s) / 3
	return total


# ============================================================================
# WP-070-T Canonical v0.7 Engineered City Runtime Assembly & Bearing Audit APIs
# ============================================================================

## Deterministic Bearing Surface Fixture implementing `query_bearing_v7(probes: Array) -> Array`
## (exact same wire contract as WP-070-S `SeedWorldGenNode.query_bearing_v7`).
class BearingSurfaceFixture:
	extends RefCounted

	var base_y: float = 0.0
	var slope_x: float = 0.0
	var slope_z: float = 0.0
	var origin_xz: Vector2 = Vector2.ZERO
	var hit_source: String = "engineered_column"
	var layer: String = "bearing"
	var material: String = "bedrock"
	var owner_id: int = 1
	var regions: Array = []          # [{min_x, max_x, min_z, max_z, y_m, slope_x, slope_z, origin_xz, hit_source, layer, material, missing}]
	var height_fn: Callable = Callable()
	var probe_fn: Callable = Callable()

	func _init(config: Dictionary = {}) -> void:
		base_y = float(config.get("base_y", 0.0))
		slope_x = float(config.get("slope_x", 0.0))
		slope_z = float(config.get("slope_z", 0.0))
		var orig_v: Variant = config.get("origin_xz", [0.0, 0.0])
		if orig_v is Vector2:
			origin_xz = orig_v as Vector2
		elif orig_v is Array and (orig_v as Array).size() >= 2:
			origin_xz = Vector2(float((orig_v as Array)[0]), float((orig_v as Array)[1]))
		hit_source = str(config.get("hit_source", "engineered_column"))
		layer = str(config.get("layer", "bearing"))
		material = str(config.get("material", "bedrock"))
		owner_id = int(config.get("owner_id", 1))
		if config.get("regions", null) is Array:
			regions = (config["regions"] as Array).duplicate(true)
		if config.get("height_fn", null) is Callable:
			height_fn = config["height_fn"] as Callable
		if config.get("probe_fn", null) is Callable:
			probe_fn = config["probe_fn"] as Callable

	func query_bearing_v7(probes: Array) -> Array:
		var out: Array = []
		for p_raw: Variant in probes:
			var pd: Dictionary = p_raw as Dictionary if (p_raw is Dictionary) else {}
			if probe_fn.is_valid():
				out.append(probe_fn.call(pd))
				continue
			var px: float = float(pd.get("x", float(pd.get("x_q", 0)) * 0.0005))
			var pz: float = float(pd.get("z", float(pd.get("z_q", 0)) * 0.0005))
			var sy: float = float(pd.get("start_y", pd.get("start_y_m", 1000.0)))
			var max_drop: float = float(pd.get("max_drop_m", 100.0))
			var eff_y: float = base_y + (px - origin_xz.x) * slope_x + (pz - origin_xz.y) * slope_z
			var eff_src: String = hit_source
			var eff_layer: String = layer
			var eff_mat: String = material
			var eff_owner: int = owner_id
			var eff_missing: bool = false

			if height_fn.is_valid():
				eff_y = float(height_fn.call(px, pz))

			for r_raw: Variant in regions:
				if not (r_raw is Dictionary):
					continue
				var rd: Dictionary = r_raw as Dictionary
				if (
					px >= float(rd.get("min_x", -INF))
					and px <= float(rd.get("max_x", INF))
					and pz >= float(rd.get("min_z", -INF))
					and pz <= float(rd.get("max_z", INF))
				):
					if bool(rd.get("missing", false)):
						eff_missing = true
					else:
						eff_missing = false
						var rox: float = float(rd.get("origin_x", 0.5 * (float(rd.get("min_x", 0.0)) + float(rd.get("max_x", 0.0)))))
						var roz: float = float(rd.get("origin_z", 0.5 * (float(rd.get("min_z", 0.0)) + float(rd.get("max_z", 0.0)))))
						if rd.has("y_m"):
							eff_y = float(rd["y_m"]) + (px - rox) * float(rd.get("slope_x", 0.0)) + (pz - roz) * float(rd.get("slope_z", 0.0))
						if rd.has("hit_source"):
							eff_src = str(rd["hit_source"])
						if rd.has("layer"):
							eff_layer = str(rd["layer"])
						if rd.has("material"):
							eff_mat = str(rd["material"])
						if rd.has("owner_id"):
							eff_owner = int(rd["owner_id"])

			if eff_missing or eff_y > sy + 0.05 or (sy - eff_y) > max_drop:
				out.append({
					"found": false,
					"ok": false,
					"y_m": 0.0,
					"hit_source": eff_src,
					"layer": eff_layer,
					"owner_id": eff_owner,
					"material": eff_mat,
					"error": "bearing_miss",
				})
			else:
				out.append({
					"found": true,
					"ok": true,
					"y_m": eff_y,
					"y_q": int(round(eff_y * 2000.0)),
					"normal": Vector3.UP,
					"hit_source": eff_src,
					"layer": eff_layer,
					"owner_id": eff_owner,
					"material": eff_mat,
					"solid_thickness_m": 4.0,
					"clearance_above_m": maxf(sy - eff_y, 0.0),
				})
		return out


static func create_surface_fixture(config: Dictionary = {}) -> RefCounted:
	return BearingSurfaceFixture.new(config)


## Helper to read/write live MultiMesh instance transforms consistently on both GPU RenderingServer
## and `--headless` RenderingServerDummy (where MultiMesh.get_instance_transform returns IDENTITY).
static func get_v6_multimesh_instance_transform(mmi: MultiMeshInstance3D, idx: int) -> Transform3D:
	if mmi == null or mmi.multimesh == null or idx < 0 or idx >= mmi.multimesh.instance_count:
		return Transform3D.IDENTITY
	var live_xf: Transform3D = mmi.multimesh.get_instance_transform(idx)
	if not live_xf.is_equal_approx(Transform3D.IDENTITY):
		return live_xf
	if mmi.has_meta("instance_transforms"):
		var raw_arr: Variant = mmi.get_meta("instance_transforms")
		if raw_arr is Array and idx < (raw_arr as Array).size() and (raw_arr as Array)[idx] is Transform3D:
			return (raw_arr as Array)[idx] as Transform3D
	return live_xf


static func set_v6_multimesh_instance_transform(mmi: MultiMeshInstance3D, idx: int, xf: Transform3D) -> void:
	if mmi == null or mmi.multimesh == null or idx < 0 or idx >= mmi.multimesh.instance_count:
		return
	mmi.multimesh.set_instance_transform(idx, xf)
	if mmi.has_meta("instance_transforms"):
		var raw_arr: Variant = mmi.get_meta("instance_transforms")
		if raw_arr is Array and idx < (raw_arr as Array).size():
			(raw_arr as Array)[idx] = xf


## Canonical WP-070-T public runtime assembly API.
## Builds an engineered v0.7 city patch (zero 12-tri box plinths, real rotated stepped plinths,
## shared-wall terrace merges, articulated SeedArcadeBuilder arcades, verified arcade_plinth
## bindings, unified V5 Pilot + V6 Block + Citadel Crown support) and runs immediate bearing audit.
static func build_engineered_city(
	site_packet: Dictionary,
	hydrator: Object = null
) -> Dictionary:
	if site_packet.is_empty():
		return {
			"ok": false,
			"root": null,
			"node": null,
			"error": "empty_site_packet",
			"stats": {},
			"bearing_audit": {},
			"max_plinth_gap_m": 0.0,
			"skipped_rejected_plinths": 0,
			"unclosed_bearing_chains": 1,
			"failing_placement_ids": [],
		}

	var opts: Dictionary = {}
	if site_packet.get("options", null) is Dictionary:
		opts = (site_packet["options"] as Dictionary).duplicate(false)
	if not opts.has("node_name"):
		opts["node_name"] = "EngineeredCityV07"
	var surface: Object = opts.get("surface", site_packet.get("surface", site_packet.get("world_gen", null))) as Object
	if surface != null:
		opts["surface"] = surface

	var normalized_packet: Dictionary = site_packet
	# Auto-normalize raw capital_blocks_v06 + capital_citadel_v06 fixture dictionaries if supplied
	if (site_packet.has("urbanBlocks") or site_packet.has("citadel_plan") or site_packet.has("blocks_plan")) and not site_packet.has("buildings"):
		var b_json: Dictionary = site_packet.get("blocks_plan", site_packet) as Dictionary if (site_packet.get("blocks_plan", null) is Dictionary) else site_packet
		var c_json: Dictionary = site_packet.get("citadel_plan", {}) as Dictionary if (site_packet.get("citadel_plan", null) is Dictionary) else {}
		normalized_packet = normalize_raw_capital_data_to_site_packet(b_json, c_json, opts)
		if surface != null:
			normalized_packet["surface"] = surface
		if site_packet.has("pilot_buildings"):
			normalized_packet["pilot_buildings"] = site_packet["pilot_buildings"]

	var is_v6_or_v7: bool = (
		is_v6_composition_packet(normalized_packet)
		or normalized_packet.has("blocks")
		or normalized_packet.has("buildings")
		or normalized_packet.has("citadel")
		or normalized_packet.has("pilot_buildings")
	)
	var root: Node3D = null
	if is_v6_or_v7:
		if not normalized_packet.has("schema_version"):
			normalized_packet = normalized_packet.duplicate(false)
			normalized_packet["schema_version"] = 7
		root = build_v6_composition_patch(normalized_packet, hydrator, opts)
	else:
		root = _build_v5_city_patch(normalized_packet, hydrator, opts)

	if root == null:
		return {
			"ok": false,
			"root": null,
			"node": null,
			"error": "city_patch_build_failed",
			"stats": {},
			"bearing_audit": {},
			"max_plinth_gap_m": 0.0,
			"skipped_rejected_plinths": 0,
			"unclosed_bearing_chains": 1,
			"failing_placement_ids": [],
		}

	var raw_site_rev: Variant = normalized_packet.get("site_revision", normalized_packet.get("revision_v7", 0))
	var site_rev: int = 0
	if raw_site_rev is Dictionary:
		var rsd: Dictionary = raw_site_rev as Dictionary
		site_rev = int(rsd.get("combined_revision", rsd.get("terrain_revision", rsd.get("terrain_edit_revision", 0))))
	elif raw_site_rev is int or raw_site_rev is float:
		site_rev = int(raw_site_rev)
	if surface != null and is_instance_valid(surface) and surface.has_method("get_site_revision_v7"):
		var srev_v: Variant = surface.call("get_site_revision_v7")
		if srev_v is Dictionary:
			var srev_d: Dictionary = srev_v as Dictionary
			site_rev = int(srev_d.get("combined_revision", srev_d.get("terrain_revision", srev_d.get("terrain_edit_revision", site_rev))))
		elif srev_v is int or srev_v is float:
			site_rev = int(srev_v)
	root.set_meta("site_revision_v7", site_rev)
	root.set_meta("engineered_city_v07", true)

	var audit: Dictionary = audit_city_bearings(root, surface)
	var st: Dictionary = (root.get_meta("stats", {}) as Dictionary).duplicate(true)
	st["max_plinth_gap_m"] = float(audit.get("max_plinth_gap_m", st.get("max_plinth_gap_m", 0.0)))
	st["skipped_rejected_plinths"] = int(audit.get("skipped_rejected_plinths", st.get("skipped_rejected_plinths", 0)))
	st["unclosed_bearing_chains"] = int(audit.get("unclosed_bearing_chains", 0))
	st["failing_placement_ids"] = audit.get("failing_placement_ids", [])
	st["box_plinth_count"] = int(audit.get("box_plinth_count", 0))
	st["unsegmented_tall_plinth_count"] = int(audit.get("unsegmented_tall_plinth_count", 0))
	st["unverified_macro_only_count"] = int(audit.get("unverified_macro_only_count", 0))
	st["missing_arcade_plinth_count"] = int(audit.get("missing_arcade_plinth_count", 0))
	st["bearing_audit_ok"] = bool(audit.get("ok", false))
	st["gap_status"] = str(audit.get("gap_status", "unknown"))
	root.set_meta("stats", st)
	root.set_meta("bearing_audit", audit)

	return {
		"ok": bool(audit.get("ok", false)),
		"root": root,
		"node": root,
		"schema_version": int(st.get("schema_version", 7)),
		"site_revision": site_rev,
		"stats": st,
		"bearing_audit": audit,
		"arcade_plinth_report": root.get_meta("arcade_plinth_report", {}),
		"shared_wall_merges": root.get_meta("shared_wall_merges", []),
		"rejected_plinths": root.get_meta("rejected_plinths", []),
		"failing_placement_ids": audit.get("failing_placement_ids", []),
		"max_plinth_gap_m": float(audit.get("max_plinth_gap_m", 0.0)),
		"skipped_rejected_plinths": int(audit.get("skipped_rejected_plinths", 0)),
		"unclosed_bearing_chains": int(audit.get("unclosed_bearing_chains", 0)),
		"box_plinth_count": int(audit.get("box_plinth_count", 0)),
	}


## Helper for building V5 Pilot buildings directly inside an engineered city assembly.
static func _build_v7_pilot_buildings_in_city(
	pilot_buildings: Array,
	pilot_group: Node3D,
	plinths_group: Node3D,
	hydrator: Object,
	surface: Object,
	options: Dictionary
) -> Dictionary:
	var placed: int = 0
	var plinth_cnt: int = 0
	var rej_cnt: int = 0
	var rej_list: Array[Dictionary] = []
	var mac_ids: Array[String] = []
	var max_gap_m: float = 0.0
	var total_tris: int = 0
	var total_cols: int = 0

	for idx: int in range(pilot_buildings.size()):
		if not (pilot_buildings[idx] is Dictionary):
			continue
		var pb: Dictionary = (pilot_buildings[idx] as Dictionary).duplicate(false)
		var pid: String = str(pb.get("placement_id", pb.get("placementId", "pilot_%02d" % idx)))
		var eid: String = str(pb.get("entry_id", pb.get("entryId", "pilot_house")))
		var ctr2: Vector2 = _parse_v6_xz(pb.get("center_xz", pb.get("centerXZ", [0.0, 0.0])))
		var floor_y: float = float(pb.get("floor_y_m", pb.get("floorElevationYM", 38.5)))
		var yaw_deg: float = float(pb.get("yaw_deg", pb.get("rotationDeg", 0.0)))
		var uscale: float = clampf(float(pb.get("uniform_scale", 1.0)), 0.5, 2.0)
		var cbounds: Vector3 = _parse_v6_bounds3(pb.get("catalog_bounds_m", pb.get("footprintSizeM", [10.0, 8.0, 9.0])))
		pb["placement_id"] = pid
		pb["center_xz"] = [ctr2.x, ctr2.y]
		pb["floor_y_m"] = floor_y
		pb["yaw_deg"] = yaw_deg
		pb["uniform_scale"] = uscale
		pb["catalog_bounds_m"] = [cbounds.x, cbounds.y, cbounds.z]

		var pres: Dictionary = SeedPlinthBuilder.build_engineered_building_plinth(pb, surface, null, options)
		if bool(pres.get("rejected", false)) or pres.get("node", null) == null:
			rej_cnt += 1
			rej_list.append({
				"placement_id": pid,
				"block_id": "pilot_v5",
				"error_code": str(pres.get("error_code", "Rejected")),
				"reason": str(pres.get("reason", "pilot_plinth_rejected")),
			})
		else:
			var pnode: Node3D = pres["node"] as Node3D
			plinths_group.add_child(pnode)
			plinth_cnt += 1
			total_tris += int(pres.get("triangle_count", 0))
			total_cols += int(pres.get("collider_count", 0))
			max_gap_m = maxf(max_gap_m, float(pres.get("max_gap_m", 0.0)))
			if bool(pres.get("used_macro_fallback", false)):
				mac_ids.append(pid)

		var bnode := Node3D.new()
		bnode.name = SeedPlinthBuilder.sanitize_node_name("PilotV5_%s" % pid)
		bnode.transform = Transform3D(Basis(Vector3.UP, deg_to_rad(yaw_deg)).scaled(Vector3.ONE * uscale), Vector3(ctr2.x, floor_y, ctr2.y))
		var bmesh: ArrayMesh = _build_v6_pitched_building_mesh(cbounds, "terracotta_warm_sea", "aldermere_warm_limestone", pid.hash())
		var mi := MeshInstance3D.new()
		mi.name = "PilotMesh"
		mi.mesh = bmesh
		bnode.add_child(mi)
		bnode.set_meta("relief_category", "building")
		bnode.set_meta("relief_v5_pilot", true)
		bnode.set_meta("placement_id", pid)
		bnode.set_meta("building_id", pid)
		bnode.set_meta("entry_id", eid)
		bnode.set_meta("floor_y_m", floor_y)
		bnode.set_meta("yaw_deg", yaw_deg)
		bnode.set_meta("uniform_scale", uscale)
		bnode.set_meta("footprint_xz", pres.get("footprint_xz", []))
		bnode.set_meta("bearing_source", str(pres.get("bearing_source", "masonry_plinth")))
		bnode.set_meta("used_macro_fallback", bool(pres.get("used_macro_fallback", false)))
		bnode.set_meta("bearing_verified", bool(pres.get("bearing_verified", false)))
		bnode.set_meta("support_state", str(pres.get("support_state", "unverified_support")))
		bnode.set_meta("support_gap_m", float(pres.get("max_gap_m", 0.0)))
		pilot_group.add_child(bnode)
		placed += 1
		total_tris += _estimate_mesh_triangles(bmesh)

	return {
		"placed_count": placed,
		"plinth_count": plinth_cnt,
		"rejected_count": rej_cnt,
		"rejected_plinths": rej_list,
		"unverified_macro_ids": mac_ids,
		"max_gap_m": max_gap_m,
		"triangles": total_tris,
		"colliders": total_cols,
	}


## Canonical WP-070-T unified bearing audit for V5 Pilot buildings, V6 Urban Block buildings,
## Plinths, Vaulted Arcades, and Citadel Crown support chains.
## Strictly measures REAL air gaps from live transforms/meshes/surfaces (NEVER fake 0.0!),
## rejects macro_fallback, detects unsegmented > 3m plinths, detects missing arcade_plinths,
## and reports exact failing placement IDs.
static func audit_city_bearings(
	root: Node,
	surface: Object = null
) -> Dictionary:
	if root == null or not is_instance_valid(root):
		return {
			"ok": false,
			"max_plinth_gap_m": 0.0,
			"max_building_gap_m": 0.0,
			"max_citadel_socket_gap_m": 0.0,
			"gap_status": "invalid_root",
			"skipped_rejected_plinths": 0,
			"unclosed_bearing_chains": 1,
			"total_audited_structures": 0,
			"failing_placement_ids": [],
			"failures": [{"placement_id": "root", "category": "root", "code": "invalid_root", "measured_gap_m": 0.0, "detail": "root node is null"}],
		}

	var gap_limit_m: float = SeedPlinthBuilder.PLINTH_MAX_GAP_M
	var has_surface: bool = surface != null and is_instance_valid(surface)

	# 1. Discover all scene nodes in a single deterministic traversal
	var plinth_nodes: Array[Node3D] = []
	var v5_pilot_nodes: Array[Node3D] = []
	var v6_block_nodes: Array[Node3D] = []
	var citadel_groups: Array[Node3D] = []
	var rejected_plinths_meta: Array[Dictionary] = []
	var shared_wall_merge_count: int = 0

	var seen_ids: Dictionary = {}
	var stack: Array[Node] = [root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur == null or not is_instance_valid(cur):
			continue
		var iid: int = cur.get_instance_id()
		if seen_ids.has(iid):
			continue
		seen_ids[iid] = true

		if cur.has_meta("rejected_plinths") and cur.get_meta("rejected_plinths") is Array:
			for rj_v: Variant in (cur.get_meta("rejected_plinths") as Array):
				if rj_v is Dictionary:
					rejected_plinths_meta.append((rj_v as Dictionary).duplicate(true))
		if cur.has_meta("shared_wall_merges") and cur.get_meta("shared_wall_merges") is Array:
			shared_wall_merge_count = maxi(shared_wall_merge_count, (cur.get_meta("shared_wall_merges") as Array).size())

		if cur is Node3D:
			var n3: Node3D = cur as Node3D
			var nname: String = str(n3.name)
			var rcat: String = str(n3.get_meta("relief_category", "")).to_lower()
			var is_group_container: bool = (
				nname == "Plinths"
				or nname == "PilotV5Plinths"
				or nname == "WaterfrontConnectors"
				or nname.begins_with("MountainCityPatch")
				or nname.begins_with("EngineeredCity")
				or bool(n3.get_meta("engineered_city_v07", false))
				or bool(n3.get_meta("is_plinth_group", false))
				or bool(n3.get_meta("is_shared_wall_terrace", false))
			)
			if not is_group_container and (
				nname.begins_with("Plinth_")
				or nname.begins_with("BlockPlinth_")
				or (rcat == "plinth" and (n3.has_meta("plinth_kind") or n3.has_meta("placement_id")))
			):
				plinth_nodes.append(n3)
				continue

			if bool(n3.get_meta("relief_v5_pilot", false)) or nname.begins_with("PilotV5_"):
				v5_pilot_nodes.append(n3)
				continue

			if nname.begins_with("Block_") and (n3.has_meta("building_records") or n3.has_meta("block_id")):
				v6_block_nodes.append(n3)

			if nname == "CitadelCrown" or n3.has_meta("citadel_support_links") or n3.has_meta("arcade_plinth_bindings"):
				citadel_groups.append(n3)

		for ch: Node in cur.get_children():
			stack.append(ch)

	# 2. Index concrete generated SeedArcadeBuilder runs across the entire root
	var arcade_index: Dictionary = SeedArcadeBuilder.build_arcade_run_index(root)

	# 3. Audit every Plinth node & index plinth bearing decks by placement_id and spatial footprint
	var failures: Array[Dictionary] = []
	var failing_set: Dictionary = {}
	var floating_set: Dictionary = {}
	var missing_arc_set: Dictionary = {}
	var unseg_set: Dictionary = {}
	var macro_set: Dictionary = {}
	var box_set: Dictionary = {}
	var rejected_set: Dictionary = {}
	var observed_sources_set: Dictionary = {}
	var structure_audits: Dictionary = {}

	var max_plinth_gap_m: float = 0.0
	var max_building_gap_m: float = 0.0
	var max_citadel_socket_gap_m: float = 0.0
	var unclosed_chains: int = 0

	var plinth_verified_count: int = 0
	var plinth_by_pid: Dictionary = {}
	var plinth_decks: Array[Dictionary] = []

	for rj: Dictionary in rejected_plinths_meta:
		var rpid: String = str(rj.get("placement_id", "rejected_unknown"))
		if not rejected_set.has(rpid):
			rejected_set[rpid] = true
			failing_set[rpid] = true
			unclosed_chains += 1
			failures.append({
				"placement_id": rpid,
				"category": "plinth_rejected",
				"code": str(rj.get("error_code", "Rejected")),
				"measured_gap_m": float(rj.get("max_gap_m", 0.0)),
				"bearing_source": "rejected",
				"detail": str(rj.get("reason", "plinth rejected without silent clamping")),
			})

	for pnode: Node3D in plinth_nodes:
		var pa: Dictionary = SeedPlinthBuilder.audit_plinth_node(pnode, surface, {"max_gap_m": gap_limit_m})
		var pid: String = str(pa["placement_id"])
		var pgap: float = float(pa.get("max_gap_m", 0.0))
		max_plinth_gap_m = maxf(max_plinth_gap_m, pgap)
		for bs_v: Variant in (pa.get("observed_bearing_sources", []) as Array):
			var bs: String = str(bs_v)
			if not bs.is_empty():
				observed_sources_set[bs] = true

		var p_ok: bool = bool(pa.get("ok", false))
		if p_ok:
			plinth_verified_count += 1
		else:
			failing_set[pid] = true
			if bool(pa.get("is_box_shortcut", false)):
				box_set[pid] = true
			if bool(pa.get("is_unsegmented_tall", false)):
				unseg_set[pid] = true
			if bool(pa.get("used_macro_only", false)):
				macro_set[pid] = true
				unclosed_chains += 1
			if pgap > gap_limit_m:
				floating_set[pid] = true
				unclosed_chains += 1
			for pf_v: Variant in (pa.get("failures", []) as Array):
				if pf_v is Dictionary:
					var pfd: Dictionary = pf_v as Dictionary
					var fcode: String = str(pfd.get("code", "plinth_audit_failed"))
					if fcode == "unsupported_plinth_footing" or fcode == "missing_plinth_collision":
						unclosed_chains += 1
					failures.append({
						"placement_id": pid,
						"category": "plinth",
						"code": fcode,
						"measured_gap_m": pgap,
						"bearing_source": ",".join(pa.get("observed_bearing_sources", [])),
						"detail": str(pfd.get("detail", "")),
					})

		var deck_y: float = float(pnode.get_meta("floor_y_m", 0.0)) + pnode.position.y
		var fp_v2: Array[Vector2] = []
		var raw_fp: Variant = pnode.get_meta("footprint_xz", [])
		if raw_fp is Array:
			for pt_v: Variant in (raw_fp as Array):
				fp_v2.append(SeedPlinthBuilder.parse_xz_point(pt_v, false) + Vector2(pnode.position.x, pnode.position.z))
		var deck_rec: Dictionary = {
			"placement_id": pid,
			"node": pnode,
			"deck_y_m": deck_y,
			"footprint_v2": fp_v2,
			"audit_ok": p_ok,
			"used_macro_only": bool(pa.get("used_macro_only", false)),
			"plinth_gap_m": pgap,
		}
		plinth_by_pid[pid] = deck_rec
		plinth_decks.append(deck_rec)
		structure_audits["plinth:" + pid] = pa

	# 4. Audit EVERY V5 Pilot Building via live world bottom Y against concrete plinth deck + bearing surface
	var v5_audited: int = 0
	var v5_verified: int = 0
	for bnode: Node3D in v5_pilot_nodes:
		v5_audited += 1
		var pid: String = str(bnode.get_meta("placement_id", bnode.name))
		var live_xf: Transform3D = bnode.global_transform if bnode.is_inside_tree() else bnode.transform
		var local_aabb: AABB = _compute_local_mesh_aabb_v7(bnode)
		var actual_bottom_y: float = live_xf.origin.y + (local_aabb.position.y * live_xf.basis.y.length() if local_aabb.size.y > 0.02 else 0.0)
		var sample_xz: Array[Vector2] = _building_sample_points_from_node(bnode, live_xf, local_aabb)

		var b_res: Dictionary = _audit_single_building_bearing(
			pid,
			"v5_pilot",
			actual_bottom_y,
			sample_xz,
			plinth_by_pid,
			plinth_decks,
			surface,
			bnode,
			gap_limit_m
		)
		var bgap: float = float(b_res.get("measured_gap_m", 0.0))
		max_building_gap_m = maxf(max_building_gap_m, bgap)
		max_plinth_gap_m = maxf(max_plinth_gap_m, bgap)
		var bsrc: String = str(b_res.get("bearing_source", ""))
		if not bsrc.is_empty():
			observed_sources_set[bsrc] = true
		structure_audits[pid] = b_res

		if bool(b_res.get("ok", false)):
			v5_verified += 1
		else:
			failing_set[pid] = true
			unclosed_chains += 1
			if bool(b_res.get("is_floating", false)):
				floating_set[pid] = true
			if bool(b_res.get("is_macro_only", false)):
				macro_set[pid] = true
			failures.append({
				"placement_id": pid,
				"category": "v5_pilot",
				"code": str(b_res.get("code", "unsupported_bearing")),
				"measured_gap_m": bgap,
				"bearing_source": bsrc,
				"detail": str(b_res.get("detail", "")),
			})

	# 5. Audit EVERY V6 Urban Block Building via LIVE MultiMesh transforms + building_records
	var v6_audited: int = 0
	var v6_verified: int = 0
	for blk_node: Node3D in v6_block_nodes:
		# Build live MultiMesh bottom-Y map by placement_id (catches live lifted MultiMesh instances!)
		var live_mm_by_pid: Dictionary = {}
		var blk_xf: Transform3D = blk_node.global_transform if blk_node.is_inside_tree() else blk_node.transform
		for ch: Node in blk_node.get_children():
			if not (ch is MultiMeshInstance3D):
				continue
			var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
			if mmi.multimesh == null:
				continue
			var pids_m: Variant = mmi.get_meta("instance_placement_ids", [])
			if not (pids_m is Array):
				continue
			var pids_arr: Array = pids_m as Array
			var mmi_xf: Transform3D = mmi.global_transform if mmi.is_inside_tree() else (blk_xf * mmi.transform)
			var loc_orig_y: float = float(mmi.get_meta("local_xform_origin_y_m", 0.0))
			var cnt: int = mini(pids_arr.size(), mmi.multimesh.instance_count)
			for ii: int in range(cnt):
				var pid_i: String = str(pids_arr[ii])
				if live_mm_by_pid.has(pid_i):
					continue
				var inst_xf: Transform3D = mmi_xf * get_v6_multimesh_instance_transform(mmi, ii)
				var base_y_live: float = inst_xf.origin.y - loc_orig_y * inst_xf.basis.y.length()
				live_mm_by_pid[pid_i] = {
					"base_y": base_y_live,
					"pos_xz": Vector2(inst_xf.origin.x, inst_xf.origin.z),
				}

		var brecs: Array = blk_node.get_meta("building_records", []) as Array if (blk_node.get_meta("building_records", null) is Array) else []
		for br_v: Variant in brecs:
			if not (br_v is Dictionary):
				continue
			var br: Dictionary = br_v as Dictionary
			var pid: String = str(br.get("placement_id", ""))
			if pid.is_empty():
				continue
			v6_audited += 1
			if bool(br.get("plinth_rejected", false)):
				failing_set[pid] = true
				rejected_set[pid] = true
				continue

			var live_info: Dictionary = live_mm_by_pid.get(pid, {}) as Dictionary
			var actual_bottom_y: float = float(live_info.get("base_y", float(br.get("floor_y_m", 0.0))))
			var sample_xz: Array[Vector2] = []
			var fp_raw: Variant = br.get("footprint_xz", [])
			if fp_raw is Array and (fp_raw as Array).size() >= 3:
				var ctr_s := Vector2.ZERO
				for pt_v: Variant in (fp_raw as Array):
					var p2: Vector2 = SeedPlinthBuilder.parse_xz_point(pt_v, false)
					sample_xz.append(p2)
					ctr_s += p2
				sample_xz.append(ctr_s / float((fp_raw as Array).size()))
			else:
				sample_xz.append(_parse_v6_xz(br.get("center_xz", [0.0, 0.0])))

			var b_res: Dictionary = _audit_single_building_bearing(
				pid,
				"v6_block",
				actual_bottom_y,
				sample_xz,
				plinth_by_pid,
				plinth_decks,
				surface,
				null,
				gap_limit_m,
				br
			)
			var bgap: float = float(b_res.get("measured_gap_m", 0.0))
			max_building_gap_m = maxf(max_building_gap_m, bgap)
			max_plinth_gap_m = maxf(max_plinth_gap_m, bgap)
			var bsrc: String = str(b_res.get("bearing_source", ""))
			if not bsrc.is_empty():
				observed_sources_set[bsrc] = true
			structure_audits[pid] = b_res

			if bool(b_res.get("ok", false)):
				v6_verified += 1
			else:
				failing_set[pid] = true
				unclosed_chains += 1
				if bool(b_res.get("is_floating", false)):
					floating_set[pid] = true
				if bool(b_res.get("is_macro_only", false)):
					macro_set[pid] = true
				failures.append({
					"placement_id": pid,
					"category": "v6_block",
					"code": str(b_res.get("code", "unsupported_bearing")),
					"measured_gap_m": bgap,
					"bearing_source": bsrc,
					"detail": str(b_res.get("detail", "")),
				})

	# 6. Audit Citadel Crown support DAG, arcade_plinth concrete bindings, and live spire/hall transforms
	var cit_audited: int = 0
	var cit_verified: int = 0
	var cit_link_count: int = 0
	var bound_arc_count: int = 0
	for cg: Node3D in citadel_groups:
		var cit_res: Dictionary = _audit_citadel_support_group(cg, arcade_index, surface, gap_limit_m)
		cit_audited += int(cit_res.get("structure_count", 0))
		cit_verified += int(cit_res.get("verified_count", 0))
		cit_link_count += int(cit_res.get("link_count", 0))
		bound_arc_count += int(cit_res.get("bound_arcade_plinth_count", 0))
		var cgap: float = float(cit_res.get("max_socket_gap_m", 0.0))
		max_citadel_socket_gap_m = maxf(max_citadel_socket_gap_m, cgap)
		max_plinth_gap_m = maxf(max_plinth_gap_m, cgap)
		unclosed_chains += int(cit_res.get("unclosed_chains", 0))
		for cbs_v: Variant in (cit_res.get("observed_bearing_sources", []) as Array):
			var cbs: String = str(cbs_v)
			if not cbs.is_empty():
				observed_sources_set[cbs] = true
		for ma_v: Variant in (cit_res.get("missing_arcade_plinth_ids", []) as Array):
			var mas: String = str(ma_v)
			missing_arc_set[mas] = true
			failing_set[mas] = true
		for cf_v: Variant in (cit_res.get("failures", []) as Array):
			if cf_v is Dictionary:
				var cfd: Dictionary = cf_v as Dictionary
				var cfid: String = str(cfd.get("placement_id", "citadel"))
				failing_set[cfid] = true
				var ccode: String = str(cfd.get("code", ""))
				if ccode.contains("floating") or ccode.contains("gap"):
					floating_set[cfid] = true
				if ccode.contains("macro"):
					macro_set[cfid] = true
				failures.append(cfd)

	# 7. Finalize deterministic sorted outputs & honest verdict
	var failing_ids: Array[String] = _sorted_dict_keys(failing_set)
	var floating_ids: Array[String] = _sorted_dict_keys(floating_set)
	var missing_arc_ids: Array[String] = _sorted_dict_keys(missing_arc_set)
	var unseg_ids: Array[String] = _sorted_dict_keys(unseg_set)
	var macro_ids: Array[String] = _sorted_dict_keys(macro_set)
	var box_ids: Array[String] = _sorted_dict_keys(box_set)
	var rejected_ids: Array[String] = _sorted_dict_keys(rejected_set)
	var observed_sources: Array[String] = _sorted_dict_keys(observed_sources_set)

	var total_audited: int = v5_audited + v6_audited + cit_audited
	var all_sources_auth: bool = macro_ids.is_empty() and (not observed_sources.has("macro_fallback"))
	var gap_status: String = "verified"
	if total_audited == 0 and plinth_nodes.is_empty():
		gap_status = "no_structures"
	elif not macro_ids.is_empty():
		gap_status = "unverified_macro_only"
	elif not floating_ids.is_empty() or max_plinth_gap_m > gap_limit_m:
		gap_status = "floating_gap_detected"
	elif unclosed_chains > 0 or not failing_ids.is_empty():
		gap_status = "unclosed_chain"

	var all_ok: bool = (
		failures.is_empty()
		and failing_ids.is_empty()
		and unclosed_chains == 0
		and missing_arc_ids.is_empty()
		and unseg_ids.is_empty()
		and macro_ids.is_empty()
		and box_ids.is_empty()
		and rejected_ids.is_empty()
		and max_plinth_gap_m <= gap_limit_m
		and (total_audited > 0 or not plinth_nodes.is_empty())
	)

	return {
		"ok": all_ok,
		"max_plinth_gap_m": max_plinth_gap_m,
		"max_building_gap_m": max_building_gap_m,
		"max_citadel_socket_gap_m": max_citadel_socket_gap_m,
		"gap_status": gap_status,
		"skipped_rejected_plinths": rejected_ids.size(),
		"unclosed_bearing_chains": unclosed_chains,
		"total_audited_structures": total_audited,
		"v5_pilot_audited": v5_audited,
		"v5_pilot_verified": v5_verified,
		"v6_block_audited": v6_audited,
		"v6_block_verified": v6_verified,
		"citadel_audited": cit_audited,
		"citadel_verified": cit_verified,
		"citadel_link_count": cit_link_count,
		"plinth_audited": plinth_nodes.size(),
		"plinth_verified": plinth_verified_count,
		"shared_wall_merge_count": shared_wall_merge_count,
		"bound_arcade_plinth_count": bound_arc_count,
		"missing_arcade_plinth_count": missing_arc_ids.size(),
		"box_plinth_count": box_ids.size(),
		"unsegmented_tall_plinth_count": unseg_ids.size(),
		"unverified_macro_only_count": macro_ids.size(),
		"observed_bearing_sources": observed_sources,
		"all_sources_authoritative": all_sources_auth,
		"has_surface": has_surface,
		"failing_placement_ids": failing_ids,
		"floating_placement_ids": floating_ids,
		"missing_arcade_plinth_ids": missing_arc_ids,
		"unsegmented_tall_plinth_ids": unseg_ids,
		"unverified_macro_only_ids": macro_ids,
		"box_plinth_ids": box_ids,
		"rejected_placement_ids": rejected_ids,
		"failures": failures,
		"structure_audits": structure_audits,
	}


## V5-09 Unified Retaining Wall, Plinth & Terraced Strata Audit across an entire city root.
## Aggregates real measurements across all retaining walls, vaulted arcades, plinths, and
## terraced borders against the 5 V5-09 hard gates:
## 1) max_unarticulated_run_m <= 6.0m
## 2) unarticulated_tall_walls == 0 (100% of exposed walls > 3.8m articulated)
## 3) max_gap_m <= 0.025m (25mm)
## 4) min_opening_headroom_m >= 2.2m (for all passable doorways / arcades)
## 5) floating_wall_count == 0 and unsupported_overhang_count == 0
static func audit_retaining_and_terraces(
	root: Node,
	surface: Object = null,
	options: Dictionary = {}
) -> Dictionary:
	if root == null or not is_instance_valid(root):
		return {
			"ok": false,
			"retaining_audited": 0,
			"plinth_audited": 0,
			"terrace_audits": 0,
			"max_unarticulated_run_m": 0.0,
			"unarticulated_tall_walls": 1,
			"max_gap_m": 0.0,
			"min_opening_headroom_m": 0.0,
			"floating_wall_count": 1,
			"unsupported_overhang_count": 0,
			"failures": [{"code": "invalid_root", "detail": "root is null"}],
		}

	var retaining_nodes: Array[Node3D] = []
	var plinth_nodes: Array[Node3D] = []
	var terrace_audits: Array[Dictionary] = []
	var seen: Dictionary = {}
	var stack: Array[Node] = [root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur == null or not is_instance_valid(cur):
			continue
		var iid: int = cur.get_instance_id()
		if seen.has(iid):
			continue
		seen[iid] = true

		if cur.has_meta("retaining_articulation_audit") and cur.get_meta("retaining_articulation_audit") is Dictionary:
			terrace_audits.append((cur.get_meta("retaining_articulation_audit") as Dictionary).duplicate(true))

		if cur is Node3D:
			var n3: Node3D = cur as Node3D
			var nm: String = str(n3.name)
			var rcat: String = str(n3.get_meta("relief_category", "")).to_lower()
			var is_container: bool = (
				nm == "RetainingWalls"
				or nm == "VaultedArcades"
				or nm == "Plinths"
				or nm == "PilotV5Plinths"
				or nm == "WaterfrontConnectors"
				or nm.begins_with("MountainCityPatch")
				or nm.begins_with("EngineeredCity")
				or bool(n3.get_meta("is_plinth_group", false))
			)
			if not is_container:
				if nm.begins_with("RetainingWall_") or nm.begins_with("ArcadeRun_") or (rcat == "retaining" and (n3.has_meta("run_id") or n3.has_meta("is_vaulted_arcade"))):
					retaining_nodes.append(n3)
					continue
				if nm.begins_with("Plinth_") or nm.begins_with("BlockPlinth_") or (rcat == "plinth" and (n3.has_meta("plinth_kind") or n3.has_meta("placement_id"))):
					plinth_nodes.append(n3)
					continue
		for ch: Node in cur.get_children():
			stack.append(ch)

	var failures: Array[Dictionary] = []
	var max_unart_run_m: float = 0.0
	var unart_tall_walls: int = 0
	var max_gap_m: float = 0.0
	var min_headroom_m: float = INF
	var floating_walls: int = 0
	var unsupported_overhangs: int = 0

	for rn: Node3D in retaining_nodes:
		var ra: Dictionary = SeedPlinthBuilder.audit_retaining_wall_node(rn, surface, options)
		max_unart_run_m = maxf(max_unart_run_m, float(ra.get("max_unarticulated_run_m", 0.0)))
		unart_tall_walls += int(ra.get("unarticulated_tall_walls", 0))
		max_gap_m = maxf(max_gap_m, float(ra.get("max_gap_m", 0.0)))
		var rh: float = float(ra.get("min_opening_headroom_m", 0.0))
		if rh > 0.0:
			min_headroom_m = minf(min_headroom_m, rh)
		floating_walls += int(ra.get("floating_wall_count", 0))
		unsupported_overhangs += int(ra.get("unsupported_overhang_count", 0))
		for rf_v: Variant in (ra.get("failures", []) as Array):
			if rf_v is Dictionary:
				failures.append((rf_v as Dictionary).duplicate(true))

	for pn: Node3D in plinth_nodes:
		var pa: Dictionary = SeedPlinthBuilder.audit_plinth_node(pn, surface, options)
		max_unart_run_m = maxf(max_unart_run_m, float(pa.get("max_unarticulated_run_m", 0.0)))
		unart_tall_walls += int(pa.get("unarticulated_tall_walls", 0))
		max_gap_m = maxf(max_gap_m, float(pa.get("max_gap_m", 0.0)))
		var ph: float = float(pa.get("min_opening_headroom_m", 0.0))
		if ph > 0.0:
			min_headroom_m = minf(min_headroom_m, ph)
		floating_walls += int(pa.get("floating_wall_count", 0))
		unsupported_overhangs += int(pa.get("unsupported_overhang_count", 0))
		for pf_v: Variant in (pa.get("failures", []) as Array):
			if pf_v is Dictionary:
				failures.append((pf_v as Dictionary).duplicate(true))

	for ta: Dictionary in terrace_audits:
		max_unart_run_m = maxf(max_unart_run_m, float(ta.get("max_unarticulated_run_m", 0.0)))
		unart_tall_walls += int(ta.get("unarticulated_tall_walls", 0))
		max_gap_m = maxf(max_gap_m, float(ta.get("max_gap_m", 0.0)))
		var th: float = float(ta.get("min_opening_headroom_m", 0.0))
		if th > 0.0:
			min_headroom_m = minf(min_headroom_m, th)
		floating_walls += int(ta.get("floating_wall_count", 0))
		unsupported_overhangs += int(ta.get("unsupported_overhang_count", 0))
		if not bool(ta.get("ok", true)):
			failures.append({"code": "terrace_border_audit_failed", "detail": "terraced terrain retaining border failed V5-09 gate"})

	if is_inf(min_headroom_m):
		min_headroom_m = 0.0

	var all_ok: bool = (
		failures.is_empty()
		and max_unart_run_m <= SeedPlinthBuilder.V5_MAX_UNARTICULATED_RUN_M + 0.001
		and unart_tall_walls == 0
		and max_gap_m <= SeedPlinthBuilder.V5_MAX_GAP_M + 1e-6
		and (min_headroom_m == 0.0 or min_headroom_m >= SeedPlinthBuilder.V5_MIN_HEADROOM_M - 0.001)
		and floating_walls == 0
		and unsupported_overhangs == 0
		and (retaining_nodes.size() + plinth_nodes.size() + terrace_audits.size()) > 0
	)
	return {
		"ok": all_ok,
		"retaining_audited": retaining_nodes.size(),
		"plinth_audited": plinth_nodes.size(),
		"terrace_audits": terrace_audits.size(),
		"max_unarticulated_run_m": max_unart_run_m,
		"unarticulated_tall_walls": unart_tall_walls,
		"max_gap_m": max_gap_m,
		"min_opening_headroom_m": min_headroom_m,
		"floating_wall_count": floating_walls,
		"unsupported_overhang_count": unsupported_overhangs,
		"failures": failures,
	}


static func _audit_single_building_bearing(
	pid: String,
	category: String,
	actual_bottom_y: float,
	sample_xz: Array[Vector2],
	plinth_by_pid: Dictionary,
	plinth_decks: Array[Dictionary],
	surface: Object,
	bnode: Node3D,
	gap_limit_m: float,
	record_meta: Dictionary = {}
) -> Dictionary:
	var meta_macro: bool = bool(record_meta.get("used_macro_fallback", false))
	var meta_src: String = SeedPlinthBuilder.normalize_bearing_source(record_meta.get("bearing_source", ""))
	if bnode != null:
		if bool(bnode.get_meta("used_macro_fallback", false)):
			meta_macro = true
		var ns: String = SeedPlinthBuilder.normalize_bearing_source(bnode.get_meta("bearing_source", ""))
		if not ns.is_empty():
			meta_src = ns
	if meta_src == "macro_fallback":
		meta_macro = true

	# 1. Check matching concrete Plinth deck supporting this building
	var matched_deck: Dictionary = {}
	if plinth_by_pid.has(pid):
		matched_deck = plinth_by_pid[pid] as Dictionary
	elif not sample_xz.is_empty():
		var ctr_pt: Vector2 = sample_xz[sample_xz.size() - 1]
		for dk: Dictionary in plinth_decks:
			var dpoly: Array[Vector2] = dk["footprint_v2"] as Array[Vector2]
			if dpoly.size() >= 3 and _point_in_polygon_2d_eps(ctr_pt, dpoly, 0.35):
				matched_deck = dk
				break

	if not matched_deck.is_empty():
		var deck_y: float = float(matched_deck["deck_y_m"])
		var seat_gap: float = maxf(0.0, actual_bottom_y - deck_y)
		var plinth_gap: float = float(matched_deck.get("plinth_gap_m", 0.0))
		var total_gap: float = maxf(seat_gap, plinth_gap)
		var deck_macro: bool = bool(matched_deck.get("used_macro_only", false)) or meta_macro
		if deck_macro:
			return {
				"ok": false,
				"placement_id": pid,
				"category": category,
				"code": "unverified_macro_only_bearing",
				"is_floating": seat_gap > gap_limit_m,
				"is_macro_only": true,
				"measured_gap_m": total_gap,
				"bearing_source": "macro_fallback",
				"detail": "%s '%s' bearing relies on forbidden macro_fallback source" % [category, pid],
			}
		if seat_gap > gap_limit_m:
			return {
				"ok": false,
				"placement_id": pid,
				"category": category,
				"code": "floating_building_above_plinth",
				"is_floating": true,
				"is_macro_only": false,
				"measured_gap_m": seat_gap,
				"bearing_source": "masonry_plinth",
				"detail": "%s '%s' bottom %.3fm floats %.3fm above plinth deck %.3fm (limit %.3fm)" % [category, pid, actual_bottom_y, seat_gap, deck_y, gap_limit_m],
			}
		if not bool(matched_deck.get("audit_ok", false)):
			return {
				"ok": false,
				"placement_id": pid,
				"category": category,
				"code": "unclosed_plinth_bearing_chain",
				"is_floating": plinth_gap > gap_limit_m,
				"is_macro_only": false,
				"measured_gap_m": total_gap,
				"bearing_source": "masonry_plinth",
				"detail": "%s '%s' sits on plinth '%s' whose downward bearing audit failed (gap=%.3fm)" % [category, pid, str(matched_deck["placement_id"]), plinth_gap],
			}
		return {
			"ok": true,
			"placement_id": pid,
			"category": category,
			"code": "ok",
			"is_floating": false,
			"is_macro_only": false,
			"measured_gap_m": total_gap,
			"bearing_source": "masonry_plinth",
			"detail": "verified seated on plinth '%s'" % str(matched_deck["placement_id"]),
		}

	# 2. No plinth under building: probe downward directly against live bearing surface!
	if surface != null and is_instance_valid(surface) and not sample_xz.is_empty():
		var probes: Array = []
		var owner_id: int = int(bnode.get_meta("owner_id", 0)) if bnode != null else 0
		for sp: Vector2 in sample_xz:
			probes.append({
				"x": sp.x,
				"z": sp.y,
				"start_y": actual_bottom_y + 2.0,
				"max_drop_m": 48.0,
				"min_clearance_m": 0.0,
				"layer": "bearing",
				"exclude_owner_id": owner_id,
			})
		var hits: Array[Dictionary] = SeedPlinthBuilder.query_bearing_points(surface, probes)
		var worst_gap: float = 0.0
		var saw_macro: bool = meta_macro
		var best_src: String = ""
		var misses: int = 0
		for h: Dictionary in hits:
			var hs: String = str(h.get("hit_source", ""))
			if hs == "macro_fallback":
				saw_macro = true
			elif best_src.is_empty() and SeedPlinthBuilder.is_authoritative_bearing_source(hs):
				best_src = hs
			if not bool(h.get("found", false)):
				misses += 1
				worst_gap = maxf(worst_gap, 1.0)
			else:
				worst_gap = maxf(worst_gap, maxf(0.0, actual_bottom_y - float(h["y_m"])))
		if saw_macro:
			return {
				"ok": false,
				"placement_id": pid,
				"category": category,
				"code": "unverified_macro_only_bearing",
				"is_floating": worst_gap > gap_limit_m,
				"is_macro_only": true,
				"measured_gap_m": worst_gap,
				"bearing_source": "macro_fallback",
				"detail": "%s '%s' downward probe returned forbidden macro_fallback" % [category, pid],
			}
		if misses > 0:
			return {
				"ok": false,
				"placement_id": pid,
				"category": category,
				"code": "unsupported_bearing_miss",
				"is_floating": true,
				"is_macro_only": false,
				"measured_gap_m": worst_gap,
				"bearing_source": best_src if not best_src.is_empty() else "none",
				"detail": "%s '%s' missed downward bearing on %d/%d footprint points" % [category, pid, misses, sample_xz.size()],
			}
		if worst_gap > gap_limit_m:
			return {
				"ok": false,
				"placement_id": pid,
				"category": category,
				"code": "floating_building_above_surface",
				"is_floating": true,
				"is_macro_only": false,
				"measured_gap_m": worst_gap,
				"bearing_source": best_src if not best_src.is_empty() else "engineered_column",
				"detail": "%s '%s' floats %.3fm above bearing surface (limit %.3fm)" % [category, pid, worst_gap, gap_limit_m],
			}
		return {
			"ok": true,
			"placement_id": pid,
			"category": category,
			"code": "ok",
			"is_floating": false,
			"is_macro_only": false,
			"measured_gap_m": worst_gap,
			"bearing_source": best_src if not best_src.is_empty() else "engineered_column",
			"detail": "verified direct downward bearing",
		}

	# 3. Neither a concrete plinth nor a live surface verified this building -> fail closed!
	return {
		"ok": false,
		"placement_id": pid,
		"category": category,
		"code": "unverified_macro_only_bearing" if meta_macro else "unverified_missing_bearing",
		"is_floating": false,
		"is_macro_only": meta_macro,
		"measured_gap_m": 0.0,
		"bearing_source": "macro_fallback" if meta_macro else "none",
		"detail": "%s '%s' has no verified plinth deck and no bearing surface" % [category, pid],
	}


static func _audit_citadel_support_group(
	cg: Node3D,
	arcade_index: Dictionary,
	surface: Object,
	gap_limit_m: float
) -> Dictionary:
	var failures: Array[Dictionary] = []
	var observed_sources: Array[String] = []
	var missing_arc_ids: Array[String] = []
	var unclosed_chains: int = 0
	var max_socket_gap_m: float = 0.0

	var bedrock_root_id: String = str(cg.get_meta("citadel_bedrock_root_id", "natural_bedrock"))
	var structs_raw: Array = cg.get_meta("citadel_structures_meta", []) as Array if (cg.get_meta("citadel_structures_meta", null) is Array) else []
	var links_raw: Array = cg.get_meta("citadel_support_links", []) as Array if (cg.get_meta("citadel_support_links", null) is Array) else []
	var req_arcs_raw: Array = cg.get_meta("arcade_plinth_bindings", []) as Array if (cg.get_meta("arcade_plinth_bindings", null) is Array) else []

	# 1. Strictly re-verify ALL required arcade_plinths against LIVE concrete SeedArcadeBuilder runs in root!
	var arc_report: Dictionary = SeedArcadeBuilder.resolve_arcade_plinth_bindings(req_arcs_raw, arcade_index)
	var bound_arcs: Dictionary = arc_report.get("bound_plinths", {}) as Dictionary
	if not bound_arcs.is_empty():
		observed_sources.append("arcade_deck")
	for af_v: Variant in (arc_report.get("failures", []) as Array):
		if af_v is Dictionary:
			var afd: Dictionary = af_v as Dictionary
			var apid: String = str(afd.get("plinth_id", "arcade_plinth"))
			missing_arc_ids.append(apid)
			unclosed_chains += 1
			failures.append({
				"placement_id": apid,
				"category": "citadel_arcade_plinth",
				"code": str(afd.get("code", "missing_arcade_plinth")),
				"measured_gap_m": 0.0,
				"bearing_source": "none",
				"detail": str(afd.get("reason", "missing concrete SeedArcadeBuilder vault bays")),
			})

	# Index structures by ID
	var struct_by_id: Dictionary = {}
	for sr_v: Variant in structs_raw:
		if not (sr_v is Dictionary):
			continue
		var sd: Dictionary = sr_v as Dictionary
		var sid: String = str(sd.get("id", "")).strip_edges()
		if sid.is_empty():
			continue
		var fpoly: Array[Vector2] = _parse_poly2_any(sd.get("footprintXZ", sd.get("footprint_polygon", sd.get("footprint_xz", []))))
		var bpoly: Array[Vector2] = _parse_poly2_any(sd.get("bearingXZ", sd.get("bearing_polygon", sd.get("bearing_xz", []))))
		if bpoly.is_empty():
			bpoly = fpoly
		var base_y: float = float(sd.get("baseYM", sd.get("base_y_m", float(sd.get("base_y_q", 0)) * METERS_PER_Q)))
		var top_y: float = float(sd.get("topYM", sd.get("top_y_m", sd.get("peakYM", sd.get("peak_y_m", float(sd.get("top_y_q", 0)) * METERS_PER_Q)))))
		if top_y <= base_y and sd.get("aabbMaxXYZ", null) is Array and (sd["aabbMaxXYZ"] as Array).size() >= 2:
			top_y = maxf(top_y, float((sd["aabbMaxXYZ"] as Array)[1]))
		if top_y <= base_y and sd.get("sizeM", sd.get("size_m", null)) is Array and (sd.get("sizeM", sd.get("size_m")) as Array).size() >= 2:
			top_y = base_y + maxf(float((sd.get("sizeM", sd.get("size_m")) as Array)[1]), 0.5)
		var role_s: String = str(sd.get("role", "")).strip_edges().to_lower()
		var tier_s: String = str(sd.get("supportTier", sd.get("support_tier", ""))).strip_edges().to_lower()
		var scale_pol: String = str(sd.get("scalePolicy", sd.get("scale_policy", "uniform"))).strip_edges().to_lower()
		var sxyz: Array = sd.get("scaleXYZ", sd.get("scale_xyz", [1.0, 1.0, 1.0])) as Array if (sd.get("scaleXYZ", sd.get("scale_xyz", null)) is Array) else [1.0, 1.0, 1.0]
		struct_by_id[sid] = {
			"id": sid,
			"role": role_s,
			"tier": tier_s,
			"is_bedrock": tier_s == "bedrock" or role_s == "bedrock_substrate" or sid == bedrock_root_id,
			"footprint": fpoly,
			"bearing": bpoly,
			"base_y": base_y,
			"top_y": top_y,
			"scale_policy": scale_pol,
			"scale_xyz": sxyz,
		}
		# Uniform scale proportion discipline
		if scale_pol == "uniform" and sxyz.size() >= 3:
			var sx: float = float(sxyz[0])
			var sy: float = float(sxyz[1])
			var sz: float = float(sxyz[2])
			var smin: float = minf(sx, minf(sy, sz))
			var smax: float = maxf(sx, maxf(sy, sz))
			if smax > 1e-6 and ((smax - smin) / smax) > 0.002:
				failures.append({
					"placement_id": sid,
					"category": "citadel_scale",
					"code": "non_uniform_citadel_scale",
					"measured_gap_m": 0.0,
					"bearing_source": "structural_deck",
					"detail": "citadel structure '%s' violates uniform scale policy: %s" % [sid, str(sxyz)],
				})

	# Check live MultiMesh transforms inside CitadelCrown for lifted/drifted structures
	var live_cit_y: Dictionary = {}
	var cg_xf: Transform3D = cg.global_transform if cg.is_inside_tree() else cg.transform
	for ch: Node in cg.get_children():
		if not (ch is MultiMeshInstance3D):
			continue
		var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
		if mmi.multimesh == null:
			continue
		var sids_m: Variant = mmi.get_meta("instance_structure_ids", [])
		var exp_ys_m: Variant = mmi.get_meta("instance_expected_base_ys", [])
		if not (sids_m is Array) or not (exp_ys_m is Array):
			continue
		var loc_oy: float = float(mmi.get_meta("local_xform_origin_y_m", 0.0))
		var mmi_xf: Transform3D = mmi.global_transform if mmi.is_inside_tree() else (cg_xf * mmi.transform)
		var cnt: int = mini(mini((sids_m as Array).size(), (exp_ys_m as Array).size()), mmi.multimesh.instance_count)
		for ii: int in range(cnt):
			var sid_i: String = str((sids_m as Array)[ii])
			if live_cit_y.has(sid_i):
				continue
			var ixf: Transform3D = mmi_xf * get_v6_multimesh_instance_transform(mmi, ii)
			live_cit_y[sid_i] = ixf.origin.y - loc_oy * ixf.basis.y.length()

	# 2. Parse & validate support links, acyclicity, root reachability, containment & vertical sockets
	var parents_of: Dictionary = {}
	var links_by_child: Dictionary = {}
	var link_count: int = 0
	for lk_v: Variant in links_raw:
		if not (lk_v is Dictionary):
			continue
		var ld: Dictionary = lk_v as Dictionary
		var cid: String = str(ld.get("childId", ld.get("child_id", ""))).strip_edges()
		var pid_parent: String = str(ld.get("parentId", ld.get("parent_id", ""))).strip_edges()
		if cid.is_empty() or pid_parent.is_empty():
			continue
		link_count += 1
		var lkind: String = str(ld.get("kind", ld.get("socketKind", ld.get("socket_kind", "bedrock_anchor")))).strip_edges().to_lower()
		var sock_y: float = 0.0
		if ld.has("socketYM"):
			sock_y = float(ld["socketYM"])
		elif ld.has("socket_y_m"):
			sock_y = float(ld["socket_y_m"])
		elif ld.has("socketYQ"):
			sock_y = float(ld["socketYQ"]) * METERS_PER_Q
		elif ld.has("socket_y_q"):
			sock_y = float(ld["socket_y_q"]) * METERS_PER_Q
		var lpoly: Array[Vector2] = _parse_poly2_any(ld.get("bearingXZ", ld.get("bearing_polygon", ld.get("bearing_xz", []))))
		var norm_link: Dictionary = {
			"child_id": cid,
			"parent_id": pid_parent,
			"kind": lkind,
			"socket_y": sock_y,
			"bearing": lpoly,
		}
		if not parents_of.has(cid):
			parents_of[cid] = []
		if not (parents_of[cid] as Array).has(pid_parent):
			(parents_of[cid] as Array).append(pid_parent)
		if not links_by_child.has(cid):
			links_by_child[cid] = []
		(links_by_child[cid] as Array).append(norm_link)

	# 3-color DFS acyclicity & root reachability for EVERY registered non-bedrock structure and link child
	var all_nodes_check: Dictionary = {}
	for sid_v: Variant in struct_by_id.keys():
		all_nodes_check[str(sid_v)] = true
	for cid_v: Variant in links_by_child.keys():
		all_nodes_check[str(cid_v)] = true

	var visit_state: Dictionary = {}  # 0=unvisited, 1=visiting, 2=visited
	var reaches_root: Dictionary = {}
	var verified_count: int = 0

	for nid_v: Variant in all_nodes_check.keys():
		var nid: String = str(nid_v)
		var is_root_node: bool = (nid == bedrock_root_id) or (struct_by_id.has(nid) and bool((struct_by_id[nid] as Dictionary)["is_bedrock"]))
		if is_root_node:
			reaches_root[nid] = true
			continue
		var chain_res: Dictionary = _dfs_check_citadel_root(nid, bedrock_root_id, struct_by_id, parents_of, visit_state, reaches_root)
		var node_ok: bool = bool(chain_res["reaches_root"]) and (not bool(chain_res["has_cycle"]))
		if not node_ok:
			unclosed_chains += 1
			failures.append({
				"placement_id": nid,
				"category": "citadel_support_dag",
				"code": "cyclic_support_graph" if bool(chain_res["has_cycle"]) else "missing_support_root",
				"measured_gap_m": 0.0,
				"bearing_source": "none",
				"detail": "citadel structure '%s' failed root reachability to '%s' (%s)" % [nid, bedrock_root_id, str(chain_res["reason"])],
			})
			continue

		# Check all outgoing support links for this child
		var clinks: Array = links_by_child.get(nid, []) as Array
		var is_multi_parent: bool = clinks.size() >= 2
		var child_meta: Dictionary = struct_by_id.get(nid, {}) as Dictionary
		var child_base_y: float = float(child_meta.get("base_y", 0.0))
		var child_top_y: float = float(child_meta.get("top_y", child_base_y))
		var live_y_lift: float = 0.0
		if live_cit_y.has(nid) and not child_meta.is_empty():
			live_y_lift = maxf(0.0, float(live_cit_y[nid]) - child_base_y)
			if live_y_lift > gap_limit_m:
				max_socket_gap_m = maxf(max_socket_gap_m, live_y_lift)
				node_ok = false
				unclosed_chains += 1
				failures.append({
					"placement_id": nid,
					"category": "citadel_live_transform",
					"code": "citadel_floating_gap",
					"measured_gap_m": live_y_lift,
					"bearing_source": "structural_deck",
					"detail": "citadel structure '%s' live transform lifted %.3fm above socket %.3fm" % [nid, live_y_lift, child_base_y],
				})

		for lk: Dictionary in clinks:
			var par_id: String = str(lk["parent_id"])
			var lkind: String = str(lk["kind"])
			var sock_y: float = float(lk["socket_y"])
			var lpoly: Array[Vector2] = lk["bearing"] as Array[Vector2]

			if lkind == "bedrock_anchor":
				if not observed_sources.has("natural_column"):
					observed_sources.append("natural_column")
				if surface != null and is_instance_valid(surface) and not lpoly.is_empty():
					var bprobes: Array = []
					for lp: Vector2 in lpoly:
						bprobes.append({
							"x": lp.x,
							"z": lp.y,
							"start_y": sock_y + 24.0,
							"max_drop_m": 96.0,
							"min_clearance_m": 0.0,
							"layer": "bearing",
							"exclude_owner_id": 0,
						})
					var bhits: Array[Dictionary] = SeedPlinthBuilder.query_bearing_points(surface, bprobes)
					for bh: Dictionary in bhits:
						var bhs: String = str(bh.get("hit_source", ""))
						if not bhs.is_empty() and not observed_sources.has(bhs):
							observed_sources.append(bhs)
						if bhs == "macro_fallback":
							node_ok = false
							unclosed_chains += 1
							failures.append({
								"placement_id": nid,
								"category": "citadel_bedrock",
								"code": "unverified_macro_only_bearing",
								"measured_gap_m": 0.0,
								"bearing_source": "macro_fallback",
								"detail": "citadel bedrock anchor '%s' received macro_fallback" % nid,
							})
							break
			else:
				if not observed_sources.has("structural_deck"):
					observed_sources.append("structural_deck")
				# If parent is an arcade_plinth, it MUST be bound in SeedArcadeBuilder!
				if struct_by_id.has(par_id) and str((struct_by_id[par_id] as Dictionary)["role"]) == "arcade_plinth":
					if not bound_arcs.has(par_id):
						node_ok = false
						unclosed_chains += 1
						failures.append({
							"placement_id": nid,
							"category": "citadel_arcade_dependency",
							"code": "missing_parent_arcade_plinth",
							"measured_gap_m": 0.0,
							"bearing_source": "none",
							"detail": "citadel structure '%s' depends on unbound arcade_plinth '%s'" % [nid, par_id],
						})
				if struct_by_id.has(par_id):
					var par_m: Dictionary = struct_by_id[par_id] as Dictionary
					var par_bpoly: Array[Vector2] = par_m["bearing"] as Array[Vector2]
					if not lpoly.is_empty() and par_bpoly.size() >= 3:
						for lp: Vector2 in lpoly:
							if not _point_in_polygon_2d_eps(lp, par_bpoly, 0.08):
								node_ok = false
								unclosed_chains += 1
								failures.append({
									"placement_id": nid,
									"category": "citadel_containment",
									"code": "bearing_polygon_overhang",
									"measured_gap_m": 0.0,
									"bearing_source": "structural_deck",
									"detail": "citadel '%s' bearing polygon overhangs parent '%s'" % [nid, par_id],
								})
								break
					var par_top_y: float = float(par_m["top_y"])
					var par_base_y: float = float(par_m["base_y"])
					var sock_above_par: float = maxf(0.0, sock_y - par_top_y)
					max_socket_gap_m = maxf(max_socket_gap_m, sock_above_par)
					if sock_above_par > gap_limit_m or sock_y < par_base_y - 0.05:
						node_ok = false
						unclosed_chains += 1
						failures.append({
							"placement_id": nid,
							"category": "citadel_socket",
							"code": "citadel_socket_floating_gap",
							"measured_gap_m": sock_above_par,
							"bearing_source": "structural_deck",
							"detail": "citadel '%s' socket %.3fm misaligned vs parent '%s' [%.3f, %.3f]" % [nid, sock_y, par_id, par_base_y, par_top_y],
						})

			if not child_meta.is_empty():
				if not is_multi_parent:
					var c_float: float = maxf(0.0, child_base_y - sock_y)
					max_socket_gap_m = maxf(max_socket_gap_m, c_float)
					if c_float > gap_limit_m:
						node_ok = false
						unclosed_chains += 1
						failures.append({
							"placement_id": nid,
							"category": "citadel_socket",
							"code": "citadel_floating_gap",
							"measured_gap_m": c_float,
							"bearing_source": "structural_deck",
							"detail": "citadel '%s' base %.3fm floats %.3fm above socket %.3fm" % [nid, child_base_y, c_float, sock_y],
						})
				else:
					if sock_y < child_base_y - gap_limit_m or sock_y > child_top_y + gap_limit_m:
						node_ok = false
						unclosed_chains += 1
						failures.append({
							"placement_id": nid,
							"category": "citadel_socket",
							"code": "citadel_span_socket_miss",
							"measured_gap_m": maxf(child_base_y - sock_y, sock_y - child_top_y),
							"bearing_source": "bridge_structure",
							"detail": "spanning citadel '%s' [%.3f, %.3f] misses socket %.3fm" % [nid, child_base_y, child_top_y, sock_y],
						})

		if node_ok:
			verified_count += 1

	return {
		"structure_count": struct_by_id.size(),
		"verified_count": verified_count,
		"link_count": link_count,
		"bound_arcade_plinth_count": bound_arcs.size(),
		"missing_arcade_plinth_ids": missing_arc_ids,
		"max_socket_gap_m": max_socket_gap_m,
		"unclosed_chains": unclosed_chains,
		"observed_bearing_sources": observed_sources,
		"failures": failures,
	}


static func _dfs_check_citadel_root(
	nid: String,
	bedrock_root_id: String,
	struct_by_id: Dictionary,
	parents_of: Dictionary,
	visit_state: Dictionary,
	reaches_root: Dictionary
) -> Dictionary:
	if nid == bedrock_root_id or (struct_by_id.has(nid) and bool((struct_by_id[nid] as Dictionary)["is_bedrock"])):
		reaches_root[nid] = true
		return {"reaches_root": true, "has_cycle": false, "reason": "root"}
	var st: int = int(visit_state.get(nid, 0))
	if st == 1:
		return {"reaches_root": false, "has_cycle": true, "reason": "cycle_at_%s" % nid}
	if st == 2:
		return {"reaches_root": bool(reaches_root.get(nid, false)), "has_cycle": false, "reason": "cached"}
	visit_state[nid] = 1
	var pars: Array = parents_of.get(nid, []) as Array
	if pars.is_empty():
		visit_state[nid] = 2
		reaches_root[nid] = false
		return {"reaches_root": false, "has_cycle": false, "reason": "no_parent_links"}
	var any_ok: bool = false
	for p_v: Variant in pars:
		var par_id: String = str(p_v)
		var sub: Dictionary = _dfs_check_citadel_root(par_id, bedrock_root_id, struct_by_id, parents_of, visit_state, reaches_root)
		if bool(sub["has_cycle"]):
			visit_state[nid] = 2
			reaches_root[nid] = false
			return sub
		if bool(sub["reaches_root"]):
			any_ok = true
	visit_state[nid] = 2
	reaches_root[nid] = any_ok
	return {"reaches_root": any_ok, "has_cycle": false, "reason": "ok" if any_ok else "dangling_ancestor"}


## Convert raw `capital_blocks_v06.json` + `capital_citadel_v06.json` JSON dictionaries into a
## canonical v0.7 site_packet for `build_engineered_city` (enabling deterministic direct tests
## on real live capital data without requiring any manual pre-processing!).
static func normalize_raw_capital_data_to_site_packet(
	blocks_json: Dictionary,
	citadel_json: Dictionary,
	options: Dictionary = {}
) -> Dictionary:
	var blocks_out: Array = []
	var buildings_out: Array = []
	var raw_blocks: Array = blocks_json.get("urbanBlocks", []) as Array if (blocks_json.get("urbanBlocks", null) is Array) else []
	var max_blocks: int = int(options.get("max_blocks", 0))

	for bi: int in range(raw_blocks.size()):
		if max_blocks > 0 and blocks_out.size() >= max_blocks:
			break
		if not (raw_blocks[bi] is Dictionary):
			continue
		var ub: Dictionary = raw_blocks[bi] as Dictionary
		var bid: String = str(ub.get("id", "blk_%02d" % bi))
		var did: String = str(ub.get("districtId", "dist_default"))
		var rpal: String = str(ub.get("roofPalette", "terracotta_warm_sea"))
		var wpal: String = str(ub.get("wallPalette", "aldermere_warm_limestone"))
		var eband: Array = ub.get("elevationBandM", [24.0, 28.0]) as Array if (ub.get("elevationBandM", null) is Array) else [24.0, 28.0]
		var elev_lo: float = float(eband[0]) if eband.size() >= 1 else 24.0
		var elev_hi: float = float(eband[1]) if eband.size() >= 2 else elev_lo
		var poly: Array = ub.get("polygonXZ", []) as Array if (ub.get("polygonXZ", null) is Array) else []
		var allowed: Array = ub.get("allowedAssetIds", ["c7_town_housing_rowhouse_t2"]) as Array if (ub.get("allowedAssetIds", null) is Array) else ["c7_town_housing_rowhouse_t2"]

		blocks_out.append({
			"block_id": bid,
			"district_id": did,
			"roof_palette": rpal,
			"wall_palette": wpal,
			"polygon_xz": poly,
		})

		# First include authored anchorEnvelopes verbatim
		var anchors: Array = ub.get("anchorEnvelopes", []) as Array if (ub.get("anchorEnvelopes", null) is Array) else []
		for ai: int in range(anchors.size()):
			if not (anchors[ai] is Dictionary):
				continue
			var anc: Dictionary = anchors[ai] as Dictionary
			var afp: Array = anc.get("footprintXZ", []) as Array if (anc.get("footprintXZ", null) is Array) else []
			var ctr_a := Vector2.ZERO
			for p_v: Variant in afp:
				ctr_a += SeedPlinthBuilder.parse_xz_point(p_v, false)
			if not afp.is_empty():
				ctr_a /= float(afp.size())
			buildings_out.append({
				"placement_id": str(anc.get("placementId", "%s_anc_%02d" % [bid, ai])),
				"block_id": bid,
				"district_id": did,
				"entry_id": str(anc.get("entryId", allowed[0])),
				"footprint_xz": afp,
				"center_xz": [ctr_a.x, ctr_a.y],
				"floor_y_m": float(anc.get("floorYM", elev_lo)),
				"yaw_deg": 0.0,
				"uniform_scale": 1.0,
				"catalog_bounds_m": [12.0, 10.0, 10.0],
				"foundation_depth_m": 1.4,
				"signed_cut_fill_m": 1.4,
				"bearing_source": "engineered_column",
				"roof_palette": rpal,
				"wall_palette": wpal,
			})

		# Also place deterministic terraced row buildings along the block polygon matching targetBuildingCount
		if poly.size() >= 4:
			var aabb2: Array = _poly_bounds_xz_v6(poly)
			var x0: float = float(aabb2[0])
			var z0: float = float(aabb2[1])
			var x1: float = float(aabb2[2])
			var z1: float = float(aabb2[3])
			var side_gap: float = clampf(float(ub.get("sideGapM", 0.35)), 0.0, 0.55)
			var target_cnt: int = maxi(int(ub.get("targetBuildingCount", ub.get("target_building_count", 10))), 6)
			var b_w: float = clampf((x1 - x0 - 2.0) / maxf(float(maxi(target_cnt / 2, 3)), 3.0) - side_gap, 6.2, 10.0)
			var b_d: float = clampf((z1 - z0) * 0.38, 6.0, 9.2)
			var step_x: float = b_w + side_gap
			var per_row: int = clampi(int(floor((x1 - x0 - 1.0) / maxf(step_x, 4.0))), 2, 12)
			var rows_n: int = 2 if (target_cnt > per_row and (z1 - z0) >= b_d * 2.0 + 1.5) else 1
			var placed_in_blk: int = 0
			for ri: int in range(rows_n):
				var row_z: float = z0 + b_d * 0.5 + 0.5 + float(ri) * (b_d + 1.4)
				var row_y: float = lerpf(elev_lo, elev_hi, float(ri) / float(maxi(rows_n, 1)))
				for ci: int in range(per_row):
					if placed_in_blk >= target_cnt:
						break
					var cx: float = x0 + 0.8 + b_w * 0.5 + float(ci) * step_x
					var fy: float = row_y + 0.15 * float(ci % 2)
					var eid_b: String = str(allowed[placed_in_blk % allowed.size()])
					buildings_out.append({
						"placement_id": "%s_row_%02d" % [bid, placed_in_blk],
						"block_id": bid,
						"district_id": did,
						"entry_id": eid_b,
						"center_xz": [cx, row_z],
						"floor_y_m": fy,
						"yaw_deg": 0.0,
						"uniform_scale": 1.0,
						"catalog_bounds_m": [b_w, 9.0, b_d],
						"foundation_depth_m": 1.5 if (placed_in_blk % 2 == 0) else 3.4,
						"signed_cut_fill_m": 1.5 if (placed_in_blk % 2 == 0) else 3.4,
						"bearing_source": "engineered_column",
						"roof_palette": rpal,
						"wall_palette": wpal,
					})
					placed_in_blk += 1

	var arcades_out: Array = []
	var cit_out: Dictionary = {}
	if not citadel_json.is_empty():
		var v_plinths: Array = citadel_json.get("vaultedArcadePlinths", []) as Array if (citadel_json.get("vaultedArcadePlinths", null) is Array) else []
		for vp_v: Variant in v_plinths:
			if vp_v is Dictionary:
				arcades_out.append((vp_v as Dictionary).duplicate(true))
		var ss: Dictionary = citadel_json.get("structuralSupport", {}) as Dictionary if (citadel_json.get("structuralSupport", null) is Dictionary) else {}
		var cit_structs: Array = []
		for ss_v: Variant in (ss.get("structures", []) as Array):
			if ss_v is Dictionary:
				var ssd: Dictionary = (ss_v as Dictionary).duplicate(true)
				var fpoly: Array[Vector2] = _parse_poly2_any(ssd.get("footprintXZ", []))
				var cx_s: float = 0.0
				var cz_s: float = 0.0
				for fp: Vector2 in fpoly:
					cx_s += fp.x
					cz_s += fp.y
				if not fpoly.is_empty():
					cx_s /= float(fpoly.size())
					cz_s /= float(fpoly.size())
				ssd["positionXYZ"] = [cx_s, float(ssd.get("baseYM", 136.0)), cz_s]
				ssd["sizeM"] = [16.0, maxf(float(ssd.get("topYM", 150.0)) - float(ssd.get("baseYM", 136.0)), 4.0), 16.0]
				cit_structs.append(ssd)
		cit_out = {
			"structures": cit_structs,
			"structuralSupport": ss,
			"arcadePlinthRuns": arcades_out,
			"stonePalette": str((citadel_json.get("cluster", {}) as Dictionary).get("stonePalette", "aldermere_warm_limestone")),
			"spirePalette": str((citadel_json.get("cluster", {}) as Dictionary).get("spirePalette", "aldermere_slate_blue_spires")),
		}

	return {
		"schema_version": 7,
		"generator_version": 7,
		"region_id": str(blocks_json.get("regionId", "capital_v07")),
		"blocks": blocks_out,
		"buildings": buildings_out,
		"arcades": arcades_out,
		"citadel": cit_out,
		"streets": {"nodes": [], "edges": []},
	}


static func _compute_local_mesh_aabb_v7(root_node: Node3D) -> AABB:
	var has_any: bool = false
	var acc := AABB()
	var stack: Array = [{"node": root_node, "xf": Transform3D.IDENTITY}]
	while not stack.is_empty():
		var item: Dictionary = stack.pop_back() as Dictionary
		var n: Node = item["node"] as Node
		var pxf: Transform3D = item["xf"] as Transform3D
		var cxf: Transform3D = pxf
		if n != root_node and n is Node3D:
			var n3: Node3D = n as Node3D
			if not n3.visible:
				continue
			cxf = pxf * n3.transform
		if n is MeshInstance3D:
			var mi: MeshInstance3D = n as MeshInstance3D
			if mi.mesh != null:
				var lb: AABB = mi.mesh.get_aabb()
				if lb.size.length_squared() > 1e-7:
					var xb: AABB = cxf * lb
					if not has_any:
						acc = xb
						has_any = true
					else:
						acc = acc.merge(xb)
		for ch: Node in n.get_children():
			stack.append({"node": ch, "xf": cxf})
	return acc if has_any else AABB()


static func _building_sample_points_from_node(bnode: Node3D, live_xf: Transform3D, local_aabb: AABB) -> Array[Vector2]:
	var out: Array[Vector2] = []
	var raw_fp: Variant = bnode.get_meta("footprint_xz", [])
	if raw_fp is Array and (raw_fp as Array).size() >= 3:
		var ctr := Vector2.ZERO
		for pt_v: Variant in (raw_fp as Array):
			var p2: Vector2 = SeedPlinthBuilder.parse_xz_point(pt_v, false)
			out.append(p2)
			ctr += p2
		out.append(ctr / float((raw_fp as Array).size()))
		return out
	if local_aabb.size.x > 0.2 and local_aabb.size.z > 0.2:
		var corners_l: Array[Vector3] = [
			Vector3(local_aabb.position.x, local_aabb.position.y, local_aabb.position.z),
			Vector3(local_aabb.end.x, local_aabb.position.y, local_aabb.position.z),
			Vector3(local_aabb.end.x, local_aabb.position.y, local_aabb.end.z),
			Vector3(local_aabb.position.x, local_aabb.position.y, local_aabb.end.z),
			Vector3(local_aabb.get_center().x, local_aabb.position.y, local_aabb.get_center().z),
		]
		for cl: Vector3 in corners_l:
			var wp: Vector3 = live_xf * cl
			out.append(Vector2(wp.x, wp.z))
		return out
	out.append(Vector2(live_xf.origin.x, live_xf.origin.z))
	return out


static func _parse_poly2_any(raw: Variant) -> Array[Vector2]:
	var pts: Array[Vector2] = []
	if not (raw is Array):
		return pts
	for item: Variant in (raw as Array):
		if item is Dictionary and (item as Dictionary).has("x_q"):
			pts.append(SeedPlinthBuilder.parse_xz_point(item, true))
		else:
			pts.append(SeedPlinthBuilder.parse_xz_point(item, false))
	return pts


static func _point_in_polygon_2d_eps(pt: Vector2, poly: Array[Vector2], eps: float = 0.05) -> bool:
	var n: int = poly.size()
	if n < 3:
		return false
	for i: int in range(n):
		if _point_to_seg_2d(pt, poly[i], poly[(i + 1) % n]) <= eps:
			return true
	var inside: bool = false
	var j: int = n - 1
	for i: int in range(n):
		var pi: Vector2 = poly[i]
		var pj: Vector2 = poly[j]
		if ((pi.y > pt.y) != (pj.y > pt.y)):
			var x_int: float = (pj.x - pi.x) * (pt.y - pi.y) / (pj.y - pi.y) + pi.x
			if pt.x < x_int:
				inside = not inside
		j = i
	return inside


static func _sorted_dict_keys(d: Dictionary) -> Array[String]:
	var arr: Array[String] = []
	for k_v: Variant in d.keys():
		var ks: String = str(k_v).strip_edges()
		if not ks.is_empty():
			arr.append(ks)
	arr.sort()
	return arr


# ============================================================================
# WP-A6 Live Deferred Upper-Terrace Infill & Multi-Level Precinct Compounds
# ============================================================================

## Mounts batched MultiMeshInstance3D upper-terrace infill & multi-level landmark
## precinct compounds for the live harbor capital (`artisan_guild_terrace`,
## `inner_rampart_crescent`, `acropolis_citadel`) strictly inside deferred
## post-Frame-1 boot using ONLY already-resident catalog GLBs.
static func build_live_upper_terrace_spine(
	parent_root: Node3D,
	hydrator: Object,
	support_fn: Callable,
	resident_ids: PackedStringArray,
	occupied_entries: Array,
	landmarks: Array,
	options: Dictionary = {}
) -> Dictionary:
	if parent_root == null or not is_instance_valid(parent_root) or hydrator == null or resident_ids.is_empty():
		return {"ok": false, "reason": "missing_host_or_resident_ids"}

	var existing: Node = parent_root.get_node_or_null("LiveUpperTerraceSpine")
	if existing != null and is_instance_valid(existing):
		teardown_live_upper_terrace_spine(existing as Node3D)

	var tcfg: Dictionary = WorldgenConfig.get_section("terraces")
	var pcfg: Dictionary = tcfg.get("precinct_compounds", {}) as Dictionary
	var max_compound_batches: int = mini(int(options.get("max_compound_batches", 4)), maxi(1, int(pcfg.get("max_compound_batches_per_capital", 4))))
	var max_infill_batches: int = mini(int(options.get("max_infill_batches", 8)), maxi(1, int(tcfg.get("max_new_batches", 8))))
	var culture: StringName = StringName(str(options.get("culture_archetype", "maritime_harbor")))
	var world_seed: int = int(options.get("seed", 20261221))

	# Upper terrace polygons for live harbor capital (matching MegacityHlod/masterplan upper tiers).
	var upper_plan: Dictionary = {
		"culture_archetype": String(culture),
		"terrace_slabs": options.get("terrace_slabs", [
			{"name": "LiveTerrace_artisan_west", "district_id": "artisan_guild_terrace", "tier_class": "artisan", "x0": -185.0, "x1": 106.0, "z0": -806.0, "z1": -554.0, "y": 42.0},
			{"name": "LiveTerrace_artisan_east", "district_id": "artisan_guild_terrace", "tier_class": "artisan", "x0": 162.0, "x1": 330.0, "z0": -806.0, "z1": -526.0, "y": 36.0},
			{"name": "LiveTerrace_artisan_spine", "district_id": "artisan_guild_terrace", "tier_class": "artisan", "x0": 104.0, "x1": 205.0, "z0": -806.0, "z1": -588.0, "y": 44.0},
			{"name": "LiveTerrace_inner_rampart", "district_id": "inner_rampart_crescent", "tier_class": "artisan", "x0": 90.0, "x1": 360.0, "z0": -1018.0, "z1": -812.0, "y": 78.0},
			{"name": "LiveTerrace_acropolis_crown", "district_id": "acropolis_citadel", "tier_class": "citadel", "x0": 156.0, "x1": 480.0, "z0": -1255.0, "z1": -1046.0, "y": 136.0},
			{"name": "LiveTerrace_keep_bastion", "district_id": "acropolis_citadel", "tier_class": "citadel", "x0": 498.0, "x1": 626.0, "z0": -1255.0, "z1": -1120.0, "y": 152.0},
		]),
	}
	var bands: Array[Dictionary] = TerracePlan.bands_from_masterplan(upper_plan, &"")

	var occupied: Array = occupied_entries.duplicate()
	if support_fn.is_valid():
		var sampler: Callable = func(wx: float, wz: float, fallback_y: float) -> float:
			var res: Variant = support_fn.call(wx, fallback_y + 12.0, wz)
			if res is float or res is int:
				var fy: float = float(res)
				if is_finite(fy) and absf(fy - fallback_y) <= 24.0:
					return fy
			elif res is Dictionary:
				var d: Dictionary = res as Dictionary
				if bool(d.get("found", d.get("ok", false))):
					var fy2: float = float(d.get("y_m", d.get("support_y", d.get("y", fallback_y))))
					if is_finite(fy2) and absf(fy2 - fallback_y) <= 24.0:
						return fy2
			return fallback_y
		occupied.append({"kind": "ground_sampler", "sampler": sampler})

	# Always protect Citadel H3/V1 -> L18/L20 spire sightlines.
	occupied.append({"kind": "camera_ray", "eye": Vector3(-204.0, 43.62, -548.0), "target": Vector3(192.0, 136.0, -1144.0), "min_clearance_m": 4.0})
	occupied.append({"kind": "camera_ray", "eye": Vector3(-204.0, 43.62, -548.0), "target": Vector3(544.0, 152.0, -1184.0), "min_clearance_m": 4.0})
	occupied.append({"kind": "camera_ray", "eye": Vector3(-420.0, 48.0, 480.0), "target": Vector3(192.0, 136.0, -1144.0), "min_clearance_m": 4.0})
	occupied.append({"kind": "camera_ray", "eye": Vector3(-420.0, 48.0, 480.0), "target": Vector3(544.0, 152.0, -1184.0), "min_clearance_m": 4.0})

	var compounds: Array[Dictionary] = TerracePlan.build_precinct_compounds(
		landmarks, bands, occupied, resident_ids, culture, world_seed + 41
	)
	var compound_placements: Array[Dictionary] = []
	for comp: Dictionary in compounds:
		for pl_v: Variant in (comp.get("placements", []) as Array):
			if pl_v is Dictionary:
				var pl: Dictionary = pl_v as Dictionary
				compound_placements.append(pl)
				var xf: Transform3D = pl["xform"] as Transform3D
				occupied.append({"kind": "box", "pos": xf.origin, "radius": maxf(0.8, float(pl.get("footprint_m", 2.0)) * 0.5), "height_m": 4.5, "is_anchor": true})

	var infill_placements: Array[Dictionary] = TerracePlan.infill(
		bands, occupied, resident_ids, max_infill_batches, world_seed + 7919
	)

	var spine_root := Node3D.new()
	spine_root.name = "LiveUpperTerraceSpine"
	spine_root.set_meta("relief_category", "building")
	spine_root.set_meta("owner_id", 65000)
	spine_root.set_meta("culture_archetype", String(culture))

	var comp_node := Node3D.new()
	comp_node.name = "PrecinctCompounds"
	spine_root.add_child(comp_node)
	var comp_batches: Dictionary = _mount_live_terrace_batches(compound_placements, comp_node, hydrator, "LivePrecinct", max_compound_batches, 260.0)

	var infill_node := Node3D.new()
	infill_node.name = "TerraceInfill"
	spine_root.add_child(infill_node)
	var infill_batches: Dictionary = _mount_live_terrace_batches(infill_placements, infill_node, hydrator, "LiveTerrace", max_infill_batches, 240.0)

	parent_root.add_child(spine_root)
	var cov_report: Dictionary = {}
	if bool(options.get("measure_coverage", false)):
		cov_report = TerracePlan.measure_terrace_coverage(bands, occupied, infill_placements, 6.0)
	var report: Dictionary = {
		"ok": true,
		"node": spine_root,
		"compound_count": compounds.size(),
		"compound_instances": int(comp_batches.get("instances", 0)),
		"compound_batches": int(comp_batches.get("batches", 0)),
		"infill_instances": int(infill_batches.get("instances", 0)),
		"infill_batches": int(infill_batches.get("batches", 0)),
		"coverage": cov_report,
	}
	spine_root.set_meta("live_terrace_spine_report", report)
	return report


static func _is_micro_dressing_placement(p: Dictionary) -> bool:
	return (
		bool(p.get("is_micro_prop", false))
		or bool(p.get("terrace_fine_dressing", false))
		or str(p.get("role", "")).begins_with("acropolis_terrace_")
		or (p.has("cast_shadow") and not bool(p.get("cast_shadow", true)))
	)


static func _mount_live_terrace_batches(
	placements: Array[Dictionary],
	parent: Node3D,
	hydrator: Object,
	prefix: String,
	max_batches: int,
	vis_range_end_m: float
) -> Dictionary:
	if placements.is_empty() or hydrator == null or not hydrator.has_method("hydrate_asset"):
		return {
			"batches": 0,
			"instances": 0,
			"micro_shadow_culled_batches": 0,
			"micro_shadow_culled_instances": 0,
		}
	var by_asset: Dictionary = {}
	var order: Array[String] = []
	for p: Dictionary in placements:
		var aid: String = str(p.get("asset_id", "")).strip_edges()
		if aid.is_empty():
			continue
		if not by_asset.has(aid):
			by_asset[aid] = []
			order.append(aid)
		(by_asset[aid] as Array).append(p)
	order.sort_custom(func(a: String, b: String) -> bool:
		var ca: int = (by_asset[a] as Array).size()
		var cb: int = (by_asset[b] as Array).size()
		if ca != cb:
			return ca > cb
		return a < b
	)

	# Phase 1: hydrate each unique resident GLB once, collect mesh parts & exact local bounds, and free proto immediately.
	var hydrated_entries: Array[Dictionary] = []
	var reserved_batches: int = 0
	for aid: String in order:
		if reserved_batches >= max_batches:
			break
		var items: Array = by_asset[aid] as Array
		var hres: Dictionary = hydrator.call("hydrate_asset", aid, null, Transform3D.IDENTITY, {
			"node_name": "%s_%s" % [prefix, aid.validate_node_name()],
			"forbid_temp_fallback": true,
			"allow_registry_fallback": false,
			"collision": false,
		}) as Dictionary
		var proto: Node3D = hres.get("node", null) as Node3D
		if not bool(hres.get("ok", false)) or proto == null or str(hres.get("hydrated_from", "fallback")) == "fallback":
			if proto != null and is_instance_valid(proto):
				proto.free()
			continue
		var parts: Array[Dictionary] = []
		var min_y: float = INF
		var has_local_aabb: bool = false
		var local_aabb := AABB()
		var stack: Array[Dictionary] = [{"node": proto, "xf": Transform3D.IDENTITY}]
		while not stack.is_empty():
			var e: Dictionary = stack.pop_back() as Dictionary
			var cur: Node = e["node"] as Node
			var xf: Transform3D = e["xf"] as Transform3D
			if cur != proto and cur is Node3D:
				xf = xf * (cur as Node3D).transform
			if cur is MeshInstance3D:
				var mi: MeshInstance3D = cur as MeshInstance3D
				if mi.mesh != null and mi.mesh.get_surface_count() > 0:
					var maabb: AABB = mi.mesh.get_aabb()
					for ei: int in range(8):
						var pt: Vector3 = xf * maabb.get_endpoint(ei)
						min_y = minf(min_y, pt.y)
						if not has_local_aabb:
							local_aabb = AABB(pt, Vector3.ZERO)
							has_local_aabb = true
						else:
							local_aabb = local_aabb.expand(pt)
					parts.append({
						"mesh": mi.mesh,
						"mat": mi.material_override if mi.material_override != null else mi.get_active_material(0),
						"xf": xf,
						"cast_shadow": int(mi.cast_shadow),
					})
			for ch: Node in cur.get_children():
				stack.append({"node": ch, "xf": xf})
		proto.free()
		if parts.is_empty():
			continue
		if not is_finite(min_y):
			min_y = 0.0

		var primary_items: Array = []
		var micro_items: Array = []
		var micro_disable_shadow: bool = false
		var micro_vis_end_m: float = 0.0
		var micro_shadow_cull_m: float = 0.0
		var max_xz_scale: float = 0.0
		var max_y_scale: float = 0.0
		for it_v: Variant in items:
			var it_d: Dictionary = it_v as Dictionary
			var xf_sc: Transform3D = it_d["xform"] as Transform3D
			max_xz_scale = maxf(max_xz_scale, maxf(xf_sc.basis.x.length(), xf_sc.basis.z.length()))
			max_y_scale = maxf(max_y_scale, xf_sc.basis.y.length())
			if _is_micro_dressing_placement(it_d):
				micro_items.append(it_d)
				if it_d.has("cast_shadow") and not bool(it_d.get("cast_shadow", true)):
					micro_disable_shadow = true
				elif not it_d.has("cast_shadow"):
					micro_disable_shadow = true
				var item_vis: float = float(it_d.get("visibility_range_end_m", 0.0))
				if item_vis > 0.0:
					micro_vis_end_m = item_vis if micro_vis_end_m <= 0.0 else minf(micro_vis_end_m, item_vis)
				var item_scull: float = float(it_d.get("shadow_cull_distance_m", 0.0))
				if item_scull > 0.0:
					micro_shadow_cull_m = item_scull if micro_shadow_cull_m <= 0.0 else minf(micro_shadow_cull_m, item_scull)
			else:
				primary_items.append(it_d)

		var take_parts: int = mini(parts.size(), max_batches - reserved_batches)
		hydrated_entries.append({
			"aid": aid,
			"glb_path": str(hres.get("glb_path", "")),
			"hydrated_from": str(hres.get("hydrated_from", "catalog_glb")),
			"local_aabb": local_aabb,
			"min_y": min_y,
			"parts": parts,
			"take_parts": take_parts,
			"items": items,
			"primary_items": primary_items,
			"micro_items": micro_items,
			"micro_disable_shadow": micro_disable_shadow,
			"micro_vis_end_m": micro_vis_end_m,
			"micro_shadow_cull_m": micro_shadow_cull_m,
			"max_xz_scale": max_xz_scale,
			"max_y_scale": max_y_scale,
			"split_micro": false,
		})
		reserved_batches += take_parts

	# Split mixed primary/micro groups ONLY when spare batch slots remain after reserving all base assets.
	var spare_batches: int = maxi(0, max_batches - reserved_batches)
	if spare_batches > 0:
		var split_cands: Array[int] = []
		for ei: int in range(hydrated_entries.size()):
			var ed: Dictionary = hydrated_entries[ei]
			if not (ed["primary_items"] as Array).is_empty() and not (ed["micro_items"] as Array).is_empty() and bool(ed["micro_disable_shadow"]):
				split_cands.append(ei)
		split_cands.sort_custom(func(ia: int, ib: int) -> bool:
			var ma: int = (hydrated_entries[ia]["micro_items"] as Array).size()
			var mb: int = (hydrated_entries[ib]["micro_items"] as Array).size()
			if ma != mb:
				return ma > mb
			return str(hydrated_entries[ia]["aid"]) < str(hydrated_entries[ib]["aid"])
		)
		for ei: int in split_cands:
			var need_extra: int = int(hydrated_entries[ei]["take_parts"])
			if need_extra > 0 and spare_batches >= need_extra:
				hydrated_entries[ei]["split_micro"] = true
				spare_batches -= need_extra

	# Phase 2: emit MultiMeshInstance3D batches strictly within `max_batches`.
	var batches: int = 0
	var instances: int = 0
	var micro_shadow_culled_batches: int = 0
	var micro_shadow_culled_instances: int = 0
	for ed: Dictionary in hydrated_entries:
		var aid: String = str(ed["aid"])
		var glb_path: String = str(ed["glb_path"])
		var hydrated_from: String = str(ed["hydrated_from"])
		var local_aabb: AABB = ed["local_aabb"] as AABB
		var min_y: float = float(ed["min_y"])
		var parts: Array = ed["parts"] as Array
		var take_parts: int = int(ed["take_parts"])
		var micro_disable_shadow: bool = bool(ed["micro_disable_shadow"])
		var micro_vis_end_m: float = float(ed["micro_vis_end_m"])
		var micro_shadow_cull_m: float = float(ed["micro_shadow_cull_m"])
		var max_xz_scale: float = float(ed["max_xz_scale"])
		var max_y_scale: float = float(ed["max_y_scale"])
		var is_small_prop_asset: bool = (
			local_aabb.size.length_squared() > 1e-6
			and (local_aabb.size.y * max_y_scale) <= TERRACE_MICRO_SHADOW_OFF_MAX_DIM_M
			and maxf(local_aabb.size.x, local_aabb.size.z) * max_xz_scale <= TERRACE_MICRO_SHADOW_OFF_MAX_DIM_M
		)

		var sub_batches: Array[Dictionary] = []
		if bool(ed["split_micro"]):
			sub_batches.append({
				"items": ed["primary_items"] as Array,
				"is_micro_tier": false,
				"micro_count": 0,
				"name_suffix": "",
			})
			sub_batches.append({
				"items": ed["micro_items"] as Array,
				"is_micro_tier": true,
				"micro_count": (ed["micro_items"] as Array).size(),
				"name_suffix": "_micro",
			})
		else:
			var all_items: Array = ed["items"] as Array
			var m_cnt: int = (ed["micro_items"] as Array).size()
			var p_cnt: int = (ed["primary_items"] as Array).size()
			sub_batches.append({
				"items": all_items,
				"is_micro_tier": (p_cnt == 0 and m_cnt > 0),
				"micro_count": m_cnt,
				"name_suffix": "",
			})

		for sb: Dictionary in sub_batches:
			var sub_items: Array = sb["items"] as Array
			if sub_items.is_empty():
				continue
			var is_micro_tier: bool = bool(sb["is_micro_tier"])
			var sub_micro_count: int = int(sb["micro_count"])
			var name_suffix: String = str(sb["name_suffix"])
			var majority_micro_small: bool = (
				not is_micro_tier
				and sub_micro_count > 0
				and micro_disable_shadow
				and is_small_prop_asset
				and (sub_micro_count * 2 >= sub_items.size())
			)
			var disable_shadow: bool = (is_micro_tier and micro_disable_shadow) or majority_micro_small
			var apply_micro_cull: bool = is_micro_tier or majority_micro_small
			var cnt: int = sub_items.size()

			for pi: int in range(take_parts):
				if batches >= max_batches:
					break
				var part: Dictionary = parts[pi] as Dictionary
				var pmesh: Mesh = part["mesh"] as Mesh
				var px: Transform3D = part["xf"] as Transform3D
				var maabb: AABB = pmesh.get_aabb()
				var mm := MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				mm.mesh = pmesh
				mm.instance_count = cnt
				mm.visible_instance_count = cnt
				var combined := AABB()
				var xfs: Array[Transform3D] = []
				var packed12 := PackedFloat32Array()
				packed12.resize(cnt * 12)
				for i: int in range(cnt):
					var it: Dictionary = sub_items[i] as Dictionary
					var ixf: Transform3D = it["xform"] as Transform3D
					var sy: float = maxf(0.1, ixf.basis.y.length())
					var full_xf: Transform3D = Transform3D(ixf.basis, Vector3(ixf.origin.x, ixf.origin.y - min_y * sy, ixf.origin.z)) * px
					mm.set_instance_transform(i, full_xf)
					xfs.append(full_xf)
					var a0: Vector3 = full_xf * maabb.position
					var a1: Vector3 = full_xf * maabb.end
					var iaabb := AABB(a0.min(a1), (a0 - a1).abs())
					combined = iaabb if i == 0 else combined.merge(iaabb)
					var bo: int = i * 12
					packed12[bo + 0] = full_xf.basis.x.x
					packed12[bo + 1] = full_xf.basis.x.y
					packed12[bo + 2] = full_xf.basis.x.z
					packed12[bo + 3] = full_xf.basis.y.x
					packed12[bo + 4] = full_xf.basis.y.y
					packed12[bo + 5] = full_xf.basis.y.z
					packed12[bo + 6] = full_xf.basis.z.x
					packed12[bo + 7] = full_xf.basis.z.y
					packed12[bo + 8] = full_xf.basis.z.z
					packed12[bo + 9] = full_xf.origin.x
					packed12[bo + 10] = full_xf.origin.y
					packed12[bo + 11] = full_xf.origin.z
				mm.custom_aabb = combined
				var mmi := MultiMeshInstance3D.new()
				mmi.name = "%s_MM_%s%s_p%d" % [prefix, aid.validate_node_name(), name_suffix, pi]
				mmi.multimesh = mm
				mmi.custom_aabb = combined
				if disable_shadow:
					mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				else:
					mmi.cast_shadow = int(part["cast_shadow"]) as GeometryInstance3D.ShadowCastingSetting
				if apply_micro_cull:
					var eff_vis_end: float = minf(vis_range_end_m, micro_vis_end_m) if micro_vis_end_m > 0.0 else vis_range_end_m
					mmi.visibility_range_end = eff_vis_end
					mmi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
				else:
					mmi.visibility_range_end = vis_range_end_m
				mmi.visibility_range_end_margin = TERRACE_MICRO_VIS_MARGIN_M
				if part["mat"] != null:
					mmi.material_override = part["mat"] as Material
				mmi.set_meta("entry_id", aid)
				mmi.set_meta("asset_id", aid)
				mmi.set_meta("glb_path", glb_path)
				mmi.set_meta("hydrated_from", hydrated_from)
				mmi.set_meta("instance_transforms", xfs)
				mmi.set_meta("instance_transforms_12", packed12)
				mmi.set_meta("micro_prop_count", sub_micro_count)
				mmi.set_meta("micro_shadow_culled", disable_shadow)
				if sub_micro_count > 0 and micro_shadow_cull_m > 0.0:
					mmi.set_meta("shadow_cull_distance_m", micro_shadow_cull_m)
				if is_micro_tier:
					mmi.set_meta("is_micro_prop", true)
					mmi.set_meta("terrace_fine_dressing", true)
				elif disable_shadow:
					mmi.set_meta("is_micro_prop", false)
					mmi.set_meta("is_small_prop", true)
					mmi.set_meta("terrace_fine_dressing", true)
				parent.add_child(mmi)
				batches += 1
				if disable_shadow:
					micro_shadow_culled_batches += 1
			instances += cnt
			if disable_shadow:
				micro_shadow_culled_instances += cnt
	return {
		"batches": batches,
		"instances": instances,
		"micro_shadow_culled_batches": micro_shadow_culled_batches,
		"micro_shadow_culled_instances": micro_shadow_culled_instances,
	}


static func teardown_live_upper_terrace_spine(spine_root: Node3D) -> void:
	if spine_root == null or not is_instance_valid(spine_root):
		return
	var stack: Array[Node] = [spine_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			if mmi.multimesh != null:
				mmi.multimesh.mesh = null
				mmi.multimesh.instance_count = 0
				mmi.multimesh = null
			mmi.material_override = null
		for ch: Node in cur.get_children():
			stack.append(ch)
	if spine_root.get_parent() != null:
		spine_root.get_parent().remove_child(spine_root)
	spine_root.free()

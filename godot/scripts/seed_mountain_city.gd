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

const Q_PER_METER: float = 2000.0
const METERS_PER_Q: float = 0.0005
const PLINTH_EMBED_M: float = 0.25
const PERIMETER_STEP_M: float = 0.5
const RETAINING_STEP_M: float = 2.0

# v0.6.0 Shared Deduplicated Asset & Material Cache (WP-060-S: duplicate_model_loads == 0)
static var _v6_asset_parts_cache: Dictionary = {}   # entry_id -> {parts, bounds, hydrated_from}
static var _v6_asset_load_counts: Dictionary = {}   # entry_id -> int
static var _v6_duplicate_model_loads: int = 0
static var _v6_shared_materials: Dictionary = {}    # palette_key -> StandardMaterial3D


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
	_v6_duplicate_model_loads = 0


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
			mc_accents += int(rstats.get("mc_accents_hydrated", 0))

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
	root.set_meta("schema_version", 6)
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
	var street_net: Node3D = SeedStreetBuilder.build_street_network(street_graph, hydrator)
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

	# 2. Index solved buildings by placement_id & block_id for block-level HLOD MultiMesh batching
	var buildings_arr: Array = packet.get("buildings", []) as Array if (packet.get("buildings", null) is Array) else []
	var buildings_by_block: Dictionary = {}
	for b_raw: Variant in buildings_arr:
		if not (b_raw is Dictionary):
			continue
		var bd: Dictionary = b_raw as Dictionary
		var bid: String = str(bd.get("block_id", "block_default"))
		if not buildings_by_block.has(bid):
			buildings_by_block[bid] = []
		(buildings_by_block[bid] as Array).append(bd)

	var blocks_arr: Array = packet.get("blocks", []) as Array if (packet.get("blocks", null) is Array) else []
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
	var registered_hlod_clusters: Array[Dictionary] = []

	for blk_raw: Variant in blocks_arr:
		if not (blk_raw is Dictionary):
			continue
		var blk: Dictionary = blk_raw as Dictionary
		var block_id: String = str(blk.get("block_id", "blk_%02d" % block_count))
		var district_id: String = str(blk.get("district_id", "dist_default"))
		var roof_pal: String = str(blk.get("roof_palette", "terracotta_warm_sea"))
		var wall_pal: String = str(blk.get("wall_palette", "aldermere_warm_limestone"))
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
		block_node.set_meta("building_count", blk_buildings.size())
		block_node.set_meta("hlod_cluster_id", str(cl_meta.get("cluster_id", "hlod_block_%s" % block_id)))
		blocks_group.add_child(block_node)

		# Group block buildings by unique entry_id -> ONE deduplicated MultiMeshInstance3D batch per asset
		var by_entry: Dictionary = {}
		for b_item: Variant in blk_buildings:
			if not (b_item is Dictionary):
				continue
			var bd: Dictionary = b_item as Dictionary
			var eid: String = str(bd.get("entry_id", "v6_terraced_rowhouse"))
			if not by_entry.has(eid):
				by_entry[eid] = []
			(by_entry[eid] as Array).append(bd)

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
			var asset_rec: Dictionary = _get_or_load_v6_asset_parts(eid, cbounds, roof_pal, wall_pal, hydrator)
			var parts: Array = asset_rec.get("parts", []) as Array if (asset_rec.get("parts", null) is Array) else []

			for pi: int in range(parts.size()):
				var part: Dictionary = parts[pi] as Dictionary
				var pmesh: Mesh = part.get("mesh", null) as Mesh
				if pmesh == null or pmesh.get_surface_count() == 0:
					continue
				var local_xf: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
				var mm := MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				mm.mesh = pmesh
				mm.instance_count = inst_list.size()

				for ii: int in range(inst_list.size()):
					var bd: Dictionary = inst_list[ii] as Dictionary
					var ctr2: Vector2 = _parse_v6_xz(bd.get("center_xz", [0.0, 0.0]))
					var floor_y: float = float(bd.get("floor_y_m", 0.0))
					var yaw_rad: float = deg_to_rad(float(bd.get("yaw_deg", 0.0)))
					var uscale: float = clampf(float(bd.get("uniform_scale", 1.0)), 0.5, 2.0)
					var basis: Basis = Basis(Vector3.UP, yaw_rad).scaled(Vector3.ONE * uscale)
					var world_xf := Transform3D(basis, Vector3(ctr2.x, floor_y, ctr2.y))
					mm.set_instance_transform(ii, world_xf * local_xf)

				var mmi := MultiMeshInstance3D.new()
				mmi.name = SeedPlinthBuilder.sanitize_node_name("HLOD_%s_P%d" % [eid, pi])
				mmi.multimesh = mm
				mmi.visibility_range_begin = 0.0
				mmi.visibility_range_end = lod_end_m
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				mmi.set_meta("relief_category", "building")
				mmi.set_meta("entry_id", eid)
				mmi.set_meta("block_id", block_id)
				mmi.set_meta("instance_count", inst_list.size())
				block_node.add_child(mmi)
				block_batches += 1
				multimesh_batch_count += 1
				total_tris += _estimate_mesh_triangles(pmesh) * inst_list.size()

			building_count += inst_list.size()

		# Build consolidated stepped masonry plinth skirt for the block perimeter (zero floating buildings!)
		var plinth_out: Dictionary = _build_v6_block_plinth_node(block_id, blk_buildings, wall_pal)
		if plinth_out.get("node", null) is Node3D:
			plinths_group.add_child(plinth_out["node"] as Node3D)
			plinth_count += 1
			total_tris += int(plinth_out.get("triangles", 0))
			total_colliders += int(plinth_out.get("colliders", 0))

		block_node.set_meta("multimesh_batch_count", block_batches)
		registered_hlod_clusters.append({
			"cluster_id": str(cl_meta.get("cluster_id", "hlod_block_%s" % block_id)),
			"block_id": block_id,
			"district_id": district_id,
			"building_count": blk_buildings.size(),
			"multimesh_batch_count": block_batches,
			"unique_asset_count": sorted_eids.size(),
			"skyline_protected": bool(cl_meta.get("skyline_protected", false)),
		})
		block_count += 1

	# 3. Vaulted monumental arcade retaining runs (0 solid backing behind PassableArch!)
	var arcades_arr: Array = packet.get("arcades", []) as Array if (packet.get("arcades", null) is Array) else []
	var arcade_run_count: int = 0
	var arcade_bay_count: int = 0
	var passable_arcade_count: int = 0
	for run_raw: Variant in arcades_arr:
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
		total_tris += int(arc_out.get("triangles", 0))
		total_colliders += int(arc_out.get("colliders", 0))
		for clr: Dictionary in (arc_out.get("clearances", []) as Array):
			hollow_apertures.append(clr.duplicate(true))
			all_clearances.append(clr.duplicate(true))

	# 4. Harbor waterfront connectors (quays, stone piers, multi-arch bridges & boat-launch steps)
	var wf_stats: Dictionary = _build_v6_waterfront_connectors(
		packet.get("waterfront", {}) as Dictionary if (packet.get("waterfront", null) is Dictionary) else {},
		waterfront_group,
		bridge_underpasses,
		all_clearances
	)
	total_tris += int(wf_stats.get("triangles", 0))
	total_colliders += int(wf_stats.get("colliders", 0))

	# 5. Citadel crown clusters (prefers WP-060-O solved 52-structure Citadel with locked L17/L18/L20;
	#    falls back cleanly to citadel_clusters — deduplicated via shared asset cache)
	var solved_citadel: Dictionary = packet.get("citadel", {}) as Dictionary if (packet.get("citadel", null) is Dictionary) else {}
	var cit_stats: Dictionary = _build_v6_citadel_clusters(
		packet.get("citadel_clusters", []) as Array if (packet.get("citadel_clusters", null) is Array) else [],
		citadel_group,
		hydrator,
		unique_ids_used,
		solved_citadel
	)
	total_tris += int(cit_stats.get("triangles", 0))
	multimesh_batch_count += int(cit_stats.get("multimesh_batches", 0))
	var superseded_arr: Array = packet.get("superseded_legacy_terraces", []) as Array if (packet.get("superseded_legacy_terraces", null) is Array) else []
	var pkt_summary: Dictionary = packet.get("summary", {}) as Dictionary if (packet.get("summary", null) is Dictionary) else {}

	var summary_stats: Dictionary = {
		"schema_version": 6,
		"packet_hash": str(packet.get("packet_hash", "")),
		"composition_digest": str(packet.get("composition_digest", "")),
		"fallback_v5_used": false,
		"plinth_count": plinth_count,
		"plinths_by_kind": {"v6_block_plinth": plinth_count},
		"skipped_rejected_plinths": 0,
		"max_plinth_gap_m": 0.0,
		"retaining_wall_count": arcade_run_count,
		"retaining_buttress_count": arcade_bay_count,
		"retaining_weep_hole_count": 0,
		"street_edge_count": int(street_stats.get("street_edge_count", 0)),
		"bridge_edge_count": int(street_stats.get("bridge_edge_count", 0)) + int(wf_stats.get("bridge_count", 0)),
		"streets_by_kind": street_stats.get("by_kind", {}),
		"stair_edge_count": int(street_stats.get("stair_edge_count", 0)),
		"total_stair_steps": int(street_stats.get("total_stair_steps", 0)),
		"hollow_aperture_count": hollow_apertures.size(),
		"bridge_underpass_count": bridge_underpasses.size(),
		"total_underpass_clearances": all_clearances.size(),
		"block_count": block_count,
		"building_count": building_count,
		"hlod_cluster_count": registered_hlod_clusters.size(),
		"multimesh_batch_count": multimesh_batch_count,
		"arcade_run_count": arcade_run_count,
		"arcade_bay_count": arcade_bay_count,
		"passable_arcade_count": passable_arcade_count,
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
		var out_n: Vector2 = (wdef["out"] as Vector2).normalized()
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
			var ax2 := Vector2(float(ax_arr[0]), float(ax_arr[1])).normalized()
			var pd2 := Vector2(float(pd_arr[0]), float(pd_arr[1])).normalized()
			var half_span: float = float(clr.get("clear_width_m", 6.0)) * 0.5 + wall_pad
			var half_pass: float = float(clr.get("bridge_width_m", 6.0)) * 0.5 + 1.35 + wall_pad
			if absf(rel.dot(ax2)) <= half_span and absf(rel.dot(pd2)) <= half_pass:
				return true
		elif kind == "semi_basement_doorway" or kind == "vaulted_pier_arch_bay":
			var out_arr: Array = clr.get("outward_normal_xz", [0.0, 1.0]) as Array
			var tang_arr: Array = clr.get("tangent_xz", [1.0, 0.0]) as Array
			var out2 := Vector2(float(out_arr[0]), float(out_arr[1])).normalized()
			var tang2 := Vector2(float(tang_arr[0]), float(tang_arr[1])).normalized()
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
	var hydrated_from: String = "procedural_v6"
	var bounds := AABB(Vector3(-catalog_bounds.x * 0.5, 0.0, -catalog_bounds.z * 0.5), catalog_bounds)

	if hydrator != null:
		if hydrator.has_method("extract_multimesh_parts"):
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
		elif hydrator.has_method("hydrate_asset"):
			var hr_v: Variant = hydrator.call("hydrate_asset", entry_id, null, Transform3D.IDENTITY, {"collision": false})
			if hr_v is Dictionary:
				var hr: Dictionary = hr_v as Dictionary
				var src2: String = str(hr.get("hydrated_from", "fallback"))
				var hnode: Node3D = hr.get("node", null) as Node3D
				if hnode != null and is_instance_valid(hnode):
					if src2 != "fallback":
						_extract_meshes_from_node_recursive(hnode, Transform3D.IDENTITY, extracted_parts)
						if not extracted_parts.is_empty():
							hydrated_from = src2
					if hnode.get_parent() != null:
						hnode.get_parent().remove_child(hnode)
					hnode.free()

	if extracted_parts.is_empty():
		var proc_mesh: ArrayMesh = _build_v6_pitched_building_mesh(catalog_bounds, roof_palette, wall_palette)
		extracted_parts.append({
			"name": "ProceduralV6Massing",
			"mesh": proc_mesh,
			"local_xform": Transform3D.IDENTITY,
		})

	var rec: Dictionary = {
		"entry_id": entry_id,
		"parts": extracted_parts,
		"bounds": bounds,
		"hydrated_from": hydrated_from,
	}
	_v6_asset_parts_cache[entry_id] = rec
	return rec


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
			out_parts.append({
				"name": mi.name,
				"mesh": mi.mesh,
				"local_xform": cur_xf,
			})
	for ch: Node in node.get_children():
		_extract_meshes_from_node_recursive(ch, cur_xf, out_parts)


static func _get_shared_v6_material(key: String, albedo: Color, roughness: float = 0.85) -> StandardMaterial3D:
	if _v6_shared_materials.has(key):
		return _v6_shared_materials[key] as StandardMaterial3D
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.albedo_color = albedo
	mat.roughness = roughness
	mat.metallic = 0.0
	_v6_shared_materials[key] = mat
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


static func _build_v6_pitched_building_mesh(
	bounds: Vector3,
	roof_palette: String,
	wall_palette: String
) -> ArrayMesh:
	var w: float = clampf(bounds.x, 4.0, 48.0)
	var h: float = clampf(bounds.y, 4.0, 48.0)
	var d: float = clampf(bounds.z, 4.0, 48.0)
	var hw: float = w * 0.5
	var hd: float = d * 0.5
	var eave_h: float = h * 0.68
	var ridge_h: float = h
	var over: float = 0.38

	var wall_col: Color = _palette_wall_color(wall_palette)
	var trim_col: Color = wall_col.darkened(0.14)
	var roof_col: Color = _palette_roof_color(roof_palette)
	var roof_dark: Color = roof_col.darkened(0.12)

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	# 4 walls + plinth band
	_st_push_box_v6(st, Vector3(0.0, eave_h * 0.5, 0.0), Vector3(w, eave_h, d), wall_col)
	_st_push_box_v6(st, Vector3(0.0, eave_h - 0.16, 0.0), Vector3(w + 0.24, 0.32, d + 0.24), trim_col)

	# Pitched gable roof slopes (two slopes + two triangular gables)
	var p_fl := Vector3(-hw - over, eave_h, hd + over)
	var p_fr := Vector3(hw + over, eave_h, hd + over)
	var p_bl := Vector3(-hw - over, eave_h, -hd - over)
	var p_br := Vector3(hw + over, eave_h, -hd - over)
	var r_l := Vector3(-hw - over, ridge_h, 0.0)
	var r_r := Vector3(hw + over, ridge_h, 0.0)

	_st_push_quad_v6(st, p_fl, p_fr, r_r, r_l, roof_col)
	_st_push_quad_v6(st, p_br, p_bl, r_l, r_r, roof_dark)
	# Gable triangles (-X and +X ends)
	_st_push_tri_v6(st, Vector3(-hw, eave_h, -hd), Vector3(-hw, eave_h, hd), Vector3(-hw, ridge_h, 0.0), wall_col)
	_st_push_tri_v6(st, Vector3(hw, eave_h, hd), Vector3(hw, eave_h, -hd), Vector3(hw, ridge_h, 0.0), wall_col)

	var amesh: ArrayMesh = st.commit()
	var mat: StandardMaterial3D = _get_shared_v6_material("v6_bld_%s_%s" % [wall_palette, roof_palette], Color.WHITE, 0.84)
	if amesh.get_surface_count() > 0:
		amesh.surface_set_material(0, mat)
	return amesh


static func _build_v6_block_plinth_node(
	block_id: String,
	buildings: Array,
	wall_palette: String
) -> Dictionary:
	if buildings.is_empty():
		return {"node": null, "triangles": 0, "colliders": 0}
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var stone_col: Color = _palette_wall_color(wall_palette).darkened(0.18)
	var tri_count: int = 0
	var body := StaticBody3D.new()
	body.name = "BlockPlinthCollision"
	body.set_meta("relief_category", "plinth")
	var col_count: int = 0

	for b_raw: Variant in buildings:
		if not (b_raw is Dictionary):
			continue
		var bd: Dictionary = b_raw as Dictionary
		var ctr2: Vector2 = _parse_v6_xz(bd.get("center_xz", [0.0, 0.0]))
		var floor_y: float = float(bd.get("floor_y_m", 0.0))
		var fdepth: float = clampf(float(bd.get("foundation_depth_m", 1.2)), 0.45, 8.0)
		var cbounds: Vector3 = _parse_v6_bounds3(bd.get("catalog_bounds_m", [9.0, 8.0, 8.0]))
		var pw: float = clampf(cbounds.x + 0.4, 3.0, 44.0)
		var pd: float = clampf(cbounds.z + 0.4, 3.0, 44.0)
		var center_y: float = floor_y - fdepth * 0.5
		_st_push_box_v6(st, Vector3(ctr2.x, center_y, ctr2.y), Vector3(pw, fdepth, pd), stone_col)
		tri_count += 12
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = Vector3(pw, fdepth, pd)
		cs.shape = bs
		cs.position = Vector3(ctr2.x, center_y, ctr2.y)
		body.add_child(cs)
		col_count += 1

	var amesh: ArrayMesh = st.commit()
	if amesh.get_surface_count() == 0:
		body.free()
		return {"node": null, "triangles": 0, "colliders": 0}
	amesh.surface_set_material(0, _get_shared_v6_material("v6_plinth_%s" % wall_palette, Color.WHITE, 0.88))

	var root := Node3D.new()
	root.name = SeedPlinthBuilder.sanitize_node_name("BlockPlinth_%s" % block_id)
	root.set_meta("relief_category", "plinth")
	root.set_meta("block_id", block_id)
	var mi := MeshInstance3D.new()
	mi.name = "BlockPlinthMasonryMesh"
	mi.mesh = amesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	root.add_child(mi)
	root.add_child(body)
	return {"node": root, "triangles": tri_count, "colliders": col_count}


static func _build_v6_arcade_run_node(run_d: Dictionary) -> Dictionary:
	var run_id: String = str(run_d.get("id", "arcade_run"))
	var pal: String = str(run_d.get("material_palette", "aldermere_warm_limestone"))
	var stone_col: Color = _palette_wall_color(pal)
	var recess_col: Color = stone_col.darkened(0.24)
	var trim_col: Color = stone_col.lightened(0.06)

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var body := StaticBody3D.new()
	body.name = "ArcadeCollisionBody"
	body.set_meta("relief_category", "retaining")

	var tri_count: int = 0
	var col_count: int = 0
	var bay_count: int = 0
	var passable_count: int = 0
	var clearances: Array[Dictionary] = []

	# 1. Emit ONLY non-blocking solid backing segments (0 segments behind PassableArch!)
	var backing_arr: Array = run_d.get("solid_backing_segments", []) as Array if (run_d.get("solid_backing_segments", null) is Array) else []
	for seg_raw: Variant in backing_arr:
		if not (seg_raw is Dictionary):
			continue
		var seg: Dictionary = seg_raw as Dictionary
		var p0: Vector2 = SeedPlinthBuilder.parse_xz_point(seg.get("start_xz_q", [0, 0]), true)
		var p1: Vector2 = SeedPlinthBuilder.parse_xz_point(seg.get("end_xz_q", [0, 0]), true)
		var lo_y: float = float(seg.get("lo_y_q", 0)) * METERS_PER_Q
		var hi_y: float = float(seg.get("hi_y_q", 2000)) * METERS_PER_Q
		var seg_h: float = maxf(hi_y - lo_y, 0.25)
		var seg_len: float = p0.distance_to(p1)
		if seg_len < 0.2:
			continue
		var thick: float = clampf(float(seg.get("thickness_m", 1.8)), 0.4, 6.0)
		var inset: float = float(seg.get("front_inset_m", 0.0))
		var out_n: Vector2 = _parse_v6_xz(seg.get("outward_normal_xz", [0.0, 1.0])).normalized()
		if out_n.length_squared() < 1e-4:
			out_n = Vector2(0.0, 1.0)
		var mid2: Vector2 = (p0 + p1) * 0.5 - out_n * (inset + thick * 0.5)
		var mid3 := Vector3(mid2.x, lo_y + seg_h * 0.5, mid2.y)
		var yaw: float = atan2(p1.y - p0.y, p1.x - p0.x)
		_st_push_oriented_box_v6(st, mid3, Vector3(seg_len, seg_h, thick), -yaw, recess_col if inset > 0.1 else stone_col)
		tri_count += 12
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = Vector3(seg_len, seg_h, thick)
		cs.shape = bs
		cs.transform = Transform3D(Basis(Vector3.UP, -yaw), mid3)
		body.add_child(cs)
		col_count += 1

	# 2. Emit pilasters, buttresses, stringcourses & record PassableArch clearance volumes
	var bays_arr: Array = run_d.get("bays", []) as Array if (run_d.get("bays", null) is Array) else []
	for bay_raw: Variant in bays_arr:
		if not (bay_raw is Dictionary):
			continue
		var bd: Dictionary = bay_raw as Dictionary
		bay_count += 1
		var bkind: String = str(bd.get("kind", "")).to_lower()
		var crown_y: float = float(bd.get("crown_y_q", 4000)) * METERS_PER_Q
		var top_y: float = float(bd.get("extrados_top_y_q", 6000)) * METERS_PER_Q
		var p0: Vector2 = SeedPlinthBuilder.parse_xz_point(bd.get("span_start_xz_q", [0, 0]), true)
		var p1: Vector2 = SeedPlinthBuilder.parse_xz_point(bd.get("span_end_xz_q", [0, 0]), true)
		var span_l: float = p0.distance_to(p1)
		if span_l >= 0.5 and top_y > crown_y + 0.15:
			var sp_h: float = top_y - crown_y
			var yaw_b: float = atan2(p1.y - p0.y, p1.x - p0.x)
			var mid_b: Vector2 = (p0 + p1) * 0.5
			_st_push_oriented_box_v6(st, Vector3(mid_b.x, crown_y + sp_h * 0.5, mid_b.y), Vector3(span_l, sp_h, 0.9), -yaw_b, trim_col)
			tri_count += 12
		if bkind == "passable_arch":
			passable_count += 1
			var pc_v: Variant = bd.get("passable_clearance", null)
			if pc_v is Dictionary:
				var pc: Dictionary = pc_v as Dictionary
				var entry_p: Vector3 = SeedPlinthBuilder.parse_xyz_point(pc.get("entry_center_xyz_q", [0, 0, 0]), true)
				clearances.append({
					"kind": "vaulted_pier_arch_bay",
					"opening_id": str(pc.get("opening_id", bd.get("id", ""))),
					"center_xyz": [entry_p.x, entry_p.y, entry_p.z],
					"floor_y_m": float(pc.get("floor_y_q", 0)) * METERS_PER_Q,
					"soffit_y_m": float(pc.get("crown_y_q", 9000)) * METERS_PER_Q,
					"clear_width_m": float(pc.get("clear_width_q", 12000)) * METERS_PER_Q,
					"depth_m": float(pc.get("clear_through_depth_q", 6000)) * METERS_PER_Q,
					"outward_normal_xz": bd.get("outward_normal_xz", [0.0, 1.0]),
					"tangent_xz": bd.get("tangent_xz", [1.0, 0.0]),
				})

	var pil_arr: Array = run_d.get("pilasters", []) as Array if (run_d.get("pilasters", null) is Array) else []
	for p_raw: Variant in pil_arr:
		if not (p_raw is Dictionary):
			continue
		var pd: Dictionary = p_raw as Dictionary
		var c2: Vector2 = SeedPlinthBuilder.parse_xz_point(pd.get("center_xz_q", [0, 0]), true)
		var base_y: float = float(pd.get("base_y_q", 0)) * METERS_PER_Q
		var top_y: float = float(pd.get("top_y_q", 4000)) * METERS_PER_Q
		var pw: float = maxf(float(pd.get("width_q", 2400)) * METERS_PER_Q, 0.6)
		var proj: float = maxf(float(pd.get("projection_q", 700)) * METERS_PER_Q, 0.35)
		var ph: float = maxf(top_y - base_y, 0.5)
		_st_push_box_v6(st, Vector3(c2.x, base_y + ph * 0.5, c2.y), Vector3(pw, ph, proj + 0.6), trim_col)
		tri_count += 12

	var amesh: ArrayMesh = st.commit()
	if amesh.get_surface_count() == 0:
		body.free()
		return {"node": null, "triangles": 0, "colliders": 0, "bay_count": bay_count, "passable_count": passable_count, "clearances": clearances}
	amesh.surface_set_material(0, _get_shared_v6_material("v6_arcade_%s" % pal, Color.WHITE, 0.86))

	var root := Node3D.new()
	root.name = SeedPlinthBuilder.sanitize_node_name("ArcadeRun_%s" % run_id)
	root.set_meta("relief_category", "retaining")
	root.set_meta("arcade_run_id", run_id)
	root.set_meta("bay_count", bay_count)
	root.set_meta("passable_arch_count", passable_count)
	var mi := MeshInstance3D.new()
	mi.name = "VaultedArcadeMesh"
	mi.mesh = amesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	root.add_child(mi)
	root.add_child(body)
	return {
		"node": root,
		"triangles": tri_count,
		"colliders": col_count,
		"bay_count": bay_count,
		"passable_count": passable_count,
		"clearances": clearances,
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
	var total_tris: int = 0
	var total_colliders: int = 0

	if wf_dict.is_empty():
		return {
			"quay_count": 0,
			"pier_count": 0,
			"bridge_count": 0,
			"launch_step_count": 0,
			"triangles": 0,
			"colliders": 0,
		}

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var body := StaticBody3D.new()
	body.name = "WaterfrontCollisionBody"
	body.set_meta("relief_category", "plinth")
	var quay_col := Color(0.56, 0.55, 0.52, 1.0)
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
		_st_push_box_v6(st, Vector3(cx, deck_y - h_q * 0.5, cz), Vector3(w_x, h_q, d_z), quay_col)
		total_tris += 12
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
		_st_push_box_v6(st, Vector3(cx, deck_y - 1.5, cz), Vector3(w_x, 3.0, d_z), quay_col.darkened(0.08))
		total_tris += 12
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
		_st_push_oriented_box_v6(st, Vector3(mid.x, deck_y - 0.625, mid.z), Vector3(span, 1.25, bw), -yaw, bridge_col)
		total_tris += 12
		var dir2 := Vector2(p1.x - p0.x, p1.z - p0.z).normalized()
		var clr: Dictionary = {
			"kind": "under_bridge_passage",
			"bridge_id": str(bd.get("id", "wf_bridge")),
			"center_xyz": [mid.x, soffit_y * 0.5, mid.z],
			"floor_y_m": 0.0,
			"soffit_y_m": soffit_y,
			"clear_width_m": float(bd.get("arch_clear_span_m", span * 0.3)),
			"bridge_width_m": bw,
			"bridge_axis_xz": [dir2.x, dir2.y],
			"passage_dir_xz": [-dir2.y, dir2.x],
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
		var mid: Vector3 = (p0 + p1) * 0.5
		var len_s: float = maxf(Vector2(p1.x - p0.x, p1.z - p0.z).length(), 1.5)
		var sw: float = maxf(float(sd.get("width_m", 3.0)), 1.5)
		var yaw: float = atan2(p1.z - p0.z, p1.x - p0.x)
		_st_push_oriented_box_v6(st, mid, Vector3(len_s, 0.5, sw), -yaw, quay_col.lightened(0.05))
		total_tris += 12
		launch_step_count += 1

	var amesh: ArrayMesh = st.commit()
	if amesh.get_surface_count() > 0:
		amesh.surface_set_material(0, _get_shared_v6_material("v6_waterfront_stone", Color.WHITE, 0.86))
		var mi := MeshInstance3D.new()
		mi.name = "WaterfrontMasonryMesh"
		mi.mesh = amesh
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		parent_group.add_child(mi)
		parent_group.add_child(body)
	else:
		body.free()

	return {
		"quay_count": quay_count,
		"pier_count": pier_count,
		"bridge_count": bridge_count,
		"launch_step_count": launch_step_count,
		"triangles": total_tris,
		"colliders": total_colliders,
	}


static func _build_v6_citadel_clusters(
	clusters_arr: Array,
	parent_group: Node3D,
	hydrator: Object,
	unique_ids_used: Dictionary,
	solved_citadel: Dictionary = {}
) -> Dictionary:
	var structure_count: int = 0
	var solved_structure_count: int = 0
	var multimesh_batches: int = 0
	var total_tris: int = 0

	# Prefer authoritative WP-060-O SolvedCitadelCluster (`structures` array with locked L17/L18/L20,
	# council wings, secondary towers, bastions, gatehouses, colonnades, grand stairs, pitched roofs,
	# and urban transition belt; arcade_plinth runs are already built in VaultedArcades).
	var solved_structs: Array = solved_citadel.get("structures", []) as Array if (solved_citadel.get("structures", null) is Array) else []
	if not solved_structs.is_empty():
		solved_structure_count = solved_structs.size()
		var stone_pal: String = str(solved_citadel.get("stonePalette", solved_citadel.get("stone_palette", "aldermere_warm_limestone")))
		var spire_pal: String = str(solved_citadel.get("spirePalette", solved_citadel.get("spire_palette", "aldermere_slate_blue_spires")))
		var by_asset: Dictionary = {}
		for st_raw: Variant in solved_structs:
			if not (st_raw is Dictionary):
				continue
			var sd: Dictionary = st_raw as Dictionary
			var role_s: String = str(sd.get("role", "")).to_lower()
			if role_s == "arcade_plinth":
				continue
			var eid: String = str(sd.get("assetId", sd.get("asset_id", "citadel_structure")))
			var pos: Vector3 = SeedPlinthBuilder.parse_xyz_point(sd.get("positionXYZ", sd.get("position_xyz", [0, 136, 0])), false)
			var sz: Vector3 = _parse_v6_bounds3(sd.get("sizeM", sd.get("size_m", [20, 22, 16])))
			var rot: float = deg_to_rad(float(sd.get("rotationDeg", sd.get("rotation_deg", 0.0))))
			if not by_asset.has(eid):
				by_asset[eid] = {"bounds": sz, "xforms": []}
			(by_asset[eid]["xforms"] as Array).append(Transform3D(Basis(Vector3.UP, rot), pos))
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
			for pi: int in range(parts.size()):
				var part: Dictionary = parts[pi] as Dictionary
				var pmesh: Mesh = part.get("mesh", null) as Mesh
				if pmesh == null or pmesh.get_surface_count() == 0:
					continue
				var local_xf: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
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
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				mmi.set_meta("relief_category", "landmark")
				mmi.set_meta("skyline_silhouette_protected", true)
				mmi.set_meta("entry_id", eid)
				parent_group.add_child(mmi)
				multimesh_batches += 1
				total_tris += _estimate_mesh_triangles(pmesh) * xforms.size()

		return {
			"structure_count": structure_count,
			"solved_structure_count": solved_structure_count,
			"multimesh_batches": multimesh_batches,
			"triangles": total_tris,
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
			for pi: int in range(parts.size()):
				var part: Dictionary = parts[pi] as Dictionary
				var pmesh: Mesh = part.get("mesh", null) as Mesh
				if pmesh == null or pmesh.get_surface_count() == 0:
					continue
				var local_xf: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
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
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				mmi.set_meta("relief_category", "landmark")
				mmi.set_meta("skyline_silhouette_protected", true)
				mmi.set_meta("entry_id", eid)
				parent_group.add_child(mmi)
				multimesh_batches += 1
				total_tris += _estimate_mesh_triangles(pmesh) * xforms.size()

	return {
		"structure_count": structure_count,
		"multimesh_batches": multimesh_batches,
		"triangles": total_tris,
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
	var total: int = 0
	for s: int in range(mesh.get_surface_count()):
		var arrs: Array = mesh.surface_get_arrays(s)
		if arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] is PackedInt32Array and not (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty():
			total += (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3
		elif arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array:
			total += (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
	return total


static func _st_push_tri_v6(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, col: Color) -> void:
	var n: Vector3 = (c - a).cross(b - a)
	if n.length_squared() < 1e-10:
		n = Vector3.UP
	else:
		n = n.normalized()
	st.set_color(col)
	st.set_normal(n)
	st.add_vertex(a)
	st.set_color(col)
	st.set_normal(n)
	st.add_vertex(b)
	st.set_color(col)
	st.set_normal(n)
	st.add_vertex(c)


static func _st_push_quad_v6(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	_st_push_tri_v6(st, a, b, c, col)
	_st_push_tri_v6(st, a, c, d, col)


static func _st_push_box_v6(st: SurfaceTool, center: Vector3, size: Vector3, col: Color) -> void:
	_st_push_oriented_box_v6(st, center, size, 0.0, col)


static func _st_push_oriented_box_v6(
	st: SurfaceTool,
	center: Vector3,
	size: Vector3,
	yaw_rad: float,
	col: Color
) -> void:
	var hx: float = size.x * 0.5
	var hy: float = size.y * 0.5
	var hz: float = size.z * 0.5
	var rot: Basis = Basis(Vector3.UP, yaw_rad)
	var v000: Vector3 = center + rot * Vector3(-hx, -hy, -hz)
	var v100: Vector3 = center + rot * Vector3(hx, -hy, -hz)
	var v110: Vector3 = center + rot * Vector3(hx, hy, -hz)
	var v010: Vector3 = center + rot * Vector3(-hx, hy, -hz)
	var v001: Vector3 = center + rot * Vector3(-hx, -hy, hz)
	var v101: Vector3 = center + rot * Vector3(hx, -hy, hz)
	var v111: Vector3 = center + rot * Vector3(hx, hy, hz)
	var v011: Vector3 = center + rot * Vector3(-hx, hy, hz)
	_st_push_quad_v6(st, v010, v110, v111, v011, col.lightened(0.04))
	_st_push_quad_v6(st, v001, v101, v100, v000, col.darkened(0.16))
	_st_push_quad_v6(st, v001, v011, v111, v101, col)
	_st_push_quad_v6(st, v100, v110, v010, v000, col.darkened(0.06))
	_st_push_quad_v6(st, v101, v111, v110, v100, col.darkened(0.04))
	_st_push_quad_v6(st, v000, v010, v011, v001, col.darkened(0.08))

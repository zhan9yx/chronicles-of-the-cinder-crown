class_name SeedStreetBuilder
extends RefCounted

## WP-050-N Hillside Climbing Streets, Exact-Contract Stair Streets & Hollow Vaulted Bridges Builder.
##
## Consumes exact Rust `seed_core::relief` `StreetGraph` / `StreetNode` / `StreetEdge` /
## `StairFlightSpec` data structures and constructs:
## - `MainAxis` (>= 14 m): cambered ceremonial ashlar avenue, granite curbs, storm grates, sidewalks
## - `NormalStreet` (6-10 m, g <= 8%): cambered cobblestone street, raised curbs, gutters, ConcavePolygon collision
## - `SteepStreet` (8% < g <= 15%): segmented ribbed wheel-grip cobble ramp, intermediate rest landings, curbs
## - `StairStreet` (15% < g <= 50%): real 0.1875 m riser x 0.375 m tread stepped stone stairs (<= 16/flight,
##   >= 2.0 m landings, stepped cheek walls) with matching per-step walkable collision (<= 0.30 m avatar step)
## - `SwitchbackBridge` (g > 50% or elevated bridge span / layer > 0): arched multi-voussoir stone viaducts
##   and canal timber-stone bridges with OPEN HOLLOW under-bridge collision so players/NPCs walk both OVER and UNDER!

const Q_PER_METER: float = 2000.0
const METERS_PER_Q: float = 0.0005

const STAIR_RISER_Q: int = 375
const STAIR_TREAD_Q: int = 750
const PARCEL_QUANT_STEP_Q: int = 250
const STAIR_LANDING_MIN_Q: int = 4000
const STAIR_MAX_RISERS: int = 16

const STAIR_RISER_M: float = 0.1875
const STAIR_TREAD_M: float = 0.375
const STAIR_MIN_LANDING_M: float = 2.0
const AVATAR_MAX_STEP_M: float = 0.30
const BRIDGE_DECK_THICKNESS_M: float = 1.25
const PARAPET_HEIGHT_M: float = 0.95
const PARAPET_THICKNESS_M: float = 0.48
const ROAD_SUBBASE_EMBED_M: float = 0.42
const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")

## Frozen M1-04 SurfaceZone enum IDs matching `rust/seed_core/src/relief/street_section.rs`.
const SURFACE_ZONE_IDS := {
	"natural": 0,
	"carriageway": 1,
	"gutter": 2,
	"curb": 3,
	"sidewalk": 4,
	"greenbelt": 5,
	"tree_pit": 6,
	"frontage": 7,
	"plaza": 8,
	"quay": 9,
	"trail": 10,
	"shoulder": 11,
	"crossing": 12,
	"stairs": 13,
	"bridge": 14,
}


## Resolve zoned street cross-section bands (`carriageway`, `gutter`, `curb`, `sidewalk`,
## `greenbelt`, `frontage`) matching Astra §4.4 B & M1-04 `SurfaceZone` contracts.
static func resolve_street_cross_section(
	kind: String,
	width_m: float,
	district_profile: String = "",
	is_underpass_floor: bool = false
) -> Dictionary:
	var profile: String = district_profile.strip_edges().to_lower()
	var cw_w: float = width_m
	var gutter_w: float = 0.0
	var gutter_depth_m: float = -0.070
	var curb_w: float = 0.0
	var curb_h: float = 0.14
	var sidewalk_w: float = 0.0
	var greenbelt_w: float = 0.0
	var frontage_w: float = 0.0
	var bands: Array[Dictionary] = []

	if kind == "switchback_bridge":
		bands.append({
			"zone": "bridge",
			"surface_zone_id": SURFACE_ZONE_IDS["bridge"],
			"d_inner_m": 0.0,
			"d_outer_m": width_m * 0.5,
			"height_offset_m": 0.0,
		})
	elif kind == "stair_street":
		bands.append({
			"zone": "stairs",
			"surface_zone_id": SURFACE_ZONE_IDS["stairs"],
			"d_inner_m": 0.0,
			"d_outer_m": width_m * 0.5,
			"height_offset_m": 0.0,
		})
	elif kind == "main_axis":
		var eff_w: float = maxf(width_m, 14.0)
		gutter_w = 0.35
		gutter_depth_m = -0.075
		curb_w = 0.15
		curb_h = 0.14
		sidewalk_w = 2.00
		greenbelt_w = 1.00 if (profile != "harbor") else 0.0
		frontage_w = 1.20
		var flank_sum: float = gutter_w + curb_w + sidewalk_w + greenbelt_w + frontage_w
		cw_w = maxf(eff_w - 2.0 * flank_sum, 5.2)
		if eff_w < cw_w + 2.0 * flank_sum:
			# Scale optional outer apron bands cleanly when eff_w == 14.0m
			sidewalk_w = 1.80
			greenbelt_w = 0.85 if (profile != "harbor") else 0.0
			frontage_w = 1.00
			cw_w = maxf(eff_w - 2.0 * (gutter_w + curb_w + sidewalk_w + greenbelt_w + frontage_w), 5.2)
	elif kind == "steep_street":
		gutter_w = 0.36
		gutter_depth_m = -0.065
		curb_w = 0.44
		curb_h = 0.24
		cw_w = maxf(width_m - 2.0 * (curb_w + gutter_w), 2.8)
	else:
		# NormalStreet: emit full zoned commercial bands on urban/wide streets while keeping
		# compact residential / underpass corridors strictly inside their surveyed footprint.
		gutter_w = 0.30 if not is_underpass_floor else 0.25
		gutter_depth_m = -0.065 if not is_underpass_floor else -0.045
		curb_w = 0.15
		curb_h = 0.12 if is_underpass_floor else 0.13
		var is_boulevard_profile: bool = profile in ["market", "inner_city", "citadel", "commercial"]
		if not is_underpass_floor and (width_m >= 10.5 or is_boulevard_profile):
			sidewalk_w = 1.80
			greenbelt_w = 0.85 if (profile in ["market", "inner_city", "citadel"] or width_m >= 13.0) else 0.0
			frontage_w = 1.10
			cw_w = maxf(width_m - 2.0 * (gutter_w + curb_w + sidewalk_w + greenbelt_w + frontage_w), 4.5)
		elif not is_underpass_floor and (width_m >= 7.2 or profile in ["guild", "harbor"]):
			sidewalk_w = 1.15
			frontage_w = 0.90
			cw_w = maxf(width_m - 2.0 * (gutter_w + curb_w + sidewalk_w + frontage_w), 3.6)
		else:
			# Compact narrow lane / underpass: stay strictly within surveyed width_m
			sidewalk_w = 0.45 if (not is_underpass_floor and width_m >= 4.8) else 0.0
			frontage_w = 0.35 if (not is_underpass_floor and width_m >= 4.8) else 0.0
			cw_w = maxf(width_m - 2.0 * (gutter_w + curb_w + sidewalk_w + frontage_w), 2.4)

	if bands.is_empty():
		var cursor: float = cw_w * 0.5
		bands.append({
			"zone": "carriageway",
			"surface_zone_id": SURFACE_ZONE_IDS["carriageway"],
			"d_inner_m": 0.0,
			"d_outer_m": cursor,
			"height_offset_m": 0.06 if kind == "main_axis" else 0.05,
		})
		if gutter_w > 0.0:
			bands.append({
				"zone": "gutter",
				"surface_zone_id": SURFACE_ZONE_IDS["gutter"],
				"d_inner_m": cursor,
				"d_outer_m": cursor + gutter_w,
				"height_offset_m": gutter_depth_m,
			})
			cursor += gutter_w
		if curb_w > 0.0:
			bands.append({
				"zone": "curb",
				"surface_zone_id": SURFACE_ZONE_IDS["curb"],
				"d_inner_m": cursor,
				"d_outer_m": cursor + curb_w,
				"height_offset_m": curb_h,
			})
			cursor += curb_w
		if sidewalk_w > 0.0:
			bands.append({
				"zone": "sidewalk",
				"surface_zone_id": SURFACE_ZONE_IDS["sidewalk"],
				"d_inner_m": cursor,
				"d_outer_m": cursor + sidewalk_w,
				"height_offset_m": curb_h,
			})
			cursor += sidewalk_w
		if greenbelt_w > 0.0:
			bands.append({
				"zone": "greenbelt",
				"surface_zone_id": SURFACE_ZONE_IDS["greenbelt"],
				"d_inner_m": cursor,
				"d_outer_m": cursor + greenbelt_w,
				"height_offset_m": curb_h,
			})
			cursor += greenbelt_w
		if frontage_w > 0.0:
			bands.append({
				"zone": "frontage",
				"surface_zone_id": SURFACE_ZONE_IDS["frontage"],
				"d_inner_m": cursor,
				"d_outer_m": cursor + frontage_w,
				"height_offset_m": curb_h + 0.015,
			})
			cursor += frontage_w

	var total_half_w: float = bands[bands.size() - 1]["d_outer_m"] if not bands.is_empty() else width_m * 0.5
	return {
		"kind": kind,
		"district_profile": profile,
		"carriageway_w": cw_w,
		"gutter_w": gutter_w,
		"gutter_depth_m": gutter_depth_m,
		"curb_w": curb_w,
		"curb_h": curb_h,
		"sidewalk_w": sidewalk_w,
		"greenbelt_w": greenbelt_w,
		"frontage_w": frontage_w,
		"total_half_width_m": total_half_w,
		"bands": bands,
	}


static func _infer_district_profile(edge_id: String, avg_y: float, kind: String) -> String:
	var low: String = edge_id.to_lower()
	if low.contains("harbor") or low.contains("quay") or low.contains("sea_gate") or avg_y <= 6.0:
		return "harbor"
	if low.contains("market") or low.contains("plaza"):
		return "market"
	if low.contains("guild") or low.contains("mill"):
		return "guild"
	if low.contains("citadel") or low.contains("acropolis") or avg_y >= 110.0:
		return "citadel"
	if low.contains("inner") or kind == "main_axis":
		return "inner_city"
	if low.contains("village") or low.contains("town"):
		return "village"
	return ""


# ============================================================================
# Public Static API
# ============================================================================

static func build_street_network(
	street_graph_dict: Dictionary,
	hydrator: Object = null
) -> Node3D:
	var root := Node3D.new()
	root.name = "StreetNetwork"
	root.set_meta("relief_category", "street")

	var streets_group := Node3D.new()
	streets_group.name = "ClimbingStreets"
	streets_group.set_meta("relief_category", "street")
	root.add_child(streets_group)

	var bridges_group := Node3D.new()
	bridges_group.name = "VaultedBridges"
	bridges_group.set_meta("relief_category", "bridge")
	root.add_child(bridges_group)

	var nodes_by_id: Dictionary = _index_street_nodes(street_graph_dict.get("nodes", []) as Array)
	var passages_by_id: Dictionary = _index_passages(street_graph_dict.get("passages", []) as Array)
	var extra_passages: Array = []
	for alt_k: String in ["underpass_zones", "vaulted_passageways", "passageways"]:
		var alt_v: Variant = street_graph_dict.get(alt_k, null)
		if alt_v is Array:
			for it: Variant in (alt_v as Array):
				if it is Dictionary:
					extra_passages.append(it)
					var pid: String = str((it as Dictionary).get("id", ""))
					if not pid.is_empty() and not passages_by_id.has(pid):
						passages_by_id[pid] = it
	var raw_edges: Array = street_graph_dict.get("edges", []) as Array if (street_graph_dict.get("edges", null) is Array) else []

	# Precompute lower-layer crossing corridors so bridges automatically align clear arch bays over them
	var lower_edges: Array[Dictionary] = _collect_lower_layer_edges(raw_edges, nodes_by_id)
	var context: Dictionary = {
		"nodes_by_id": nodes_by_id,
		"passages_by_id": passages_by_id,
		"underpass_zones": extra_passages,
		"lower_edges": lower_edges,
	}

	var by_kind: Dictionary = {
		"main_axis": 0,
		"normal_street": 0,
		"steep_street": 0,
		"stair_street": 0,
		"switchback_bridge": 0,
	}
	var all_underpasses: Array[Dictionary] = []
	var stair_edges_count: int = 0
	var total_stair_steps: int = 0
	var bridge_count: int = 0
	var street_count: int = 0
	var total_tris: int = 0
	var total_colliders: int = 0
	var mc_accents_hydrated: int = 0
	var surface_zone_counts: Dictionary = {}

	for e_raw: Variant in raw_edges:
		if not (e_raw is Dictionary):
			continue
		var ed: Dictionary = e_raw as Dictionary
		var edge_node: Node3D = build_street_edge(ed, context, hydrator)
		if edge_node == null:
			continue
		var norm_kind: String = str(edge_node.get_meta("street_kind", "normal_street"))
		var is_bridge: bool = bool(edge_node.get_meta("is_elevated_bridge", false))
		by_kind[norm_kind] = int(by_kind.get(norm_kind, 0)) + 1

		if is_bridge:
			bridges_group.add_child(edge_node)
			bridge_count += 1
		else:
			streets_group.add_child(edge_node)
			street_count += 1

		var estats: Dictionary = edge_node.get_meta("stats", {}) as Dictionary
		total_tris += int(estats.get("triangle_count", 0))
		total_colliders += int(estats.get("collider_count", 0))
		mc_accents_hydrated += int(estats.get("mc_accents_hydrated", 0))
		for zname: Variant in estats.get("surface_zones", []):
			var zk: String = str(zname)
			surface_zone_counts[zk] = int(surface_zone_counts.get(zk, 0)) + 1
		var sc: int = int(estats.get("step_count", 0))
		if sc > 0:
			stair_edges_count += 1
			total_stair_steps += sc

		var u_list: Variant = edge_node.get_meta("underpass_clearances", [])
		if u_list is Array:
			for u_rec: Variant in (u_list as Array):
				if u_rec is Dictionary:
					all_underpasses.append((u_rec as Dictionary).duplicate(true))

	streets_group.set_meta("edge_count", street_count)
	bridges_group.set_meta("bridge_count", bridge_count)
	bridges_group.set_meta("underpass_clearances", all_underpasses)

	var net_stats: Dictionary = {
		"edge_count": street_count + bridge_count,
		"street_edge_count": street_count,
		"bridge_edge_count": bridge_count,
		"by_kind": by_kind,
		"stair_edge_count": stair_edges_count,
		"total_stair_steps": total_stair_steps,
		"underpass_clearance_count": all_underpasses.size(),
		"triangle_count": total_tris,
		"collider_count": total_colliders,
		"mc_accents_hydrated": mc_accents_hydrated,
		"surface_zone_counts": surface_zone_counts,
	}
	root.set_meta("underpass_clearances", all_underpasses)
	root.set_meta("stats", net_stats)
	return root


static func build_street_edge(
	edge_dict: Dictionary,
	context: Dictionary = {},
	hydrator: Object = null
) -> Node3D:
	var edge_id: String = str(edge_dict.get("id", "street_unnamed"))
	var owner_id: int = int(edge_dict.get("owner_id", 50200))
	var layer: int = int(edge_dict.get("layer", 0))
	var width_m: float = clampf(SeedPlinthBuilder.read_q_or_m(edge_dict, "width_q", "width_m", 6.5), 2.4, 24.0)
	var nodes_by_id: Dictionary = context.get("nodes_by_id", {}) as Dictionary if (context.get("nodes_by_id", null) is Dictionary) else {}
	var passages_by_id: Dictionary = context.get("passages_by_id", {}) as Dictionary if (context.get("passages_by_id", null) is Dictionary) else {}
	var lower_edges: Array = context.get("lower_edges", []) as Array if (context.get("lower_edges", null) is Array) else []

	var waypoints: Array[Vector3] = _extract_waypoints(edge_dict, nodes_by_id)
	if waypoints.size() < 2:
		return null

	var horiz_len: float = _polyline_horiz_length(waypoints)
	if horiz_len < 0.25:
		return null
	var signed_dy: float = waypoints[waypoints.size() - 1].y - waypoints[0].y
	var grade: float = float(edge_dict.get("grade", absf(signed_dy) / maxf(horiz_len, 0.001)))
	var kind: String = normalize_street_kind(edge_dict.get("kind", "normal_street"), grade, edge_id, layer)
	var is_bridge: bool = _detect_elevated_bridge(edge_dict, kind, edge_id, layer, waypoints, passages_by_id, lower_edges)
	var raw_flights: Array = edge_dict.get("stair_flights", []) as Array if (edge_dict.get("stair_flights", null) is Array) else []

	var node := Node3D.new()
	var cat_str: String = "bridge" if is_bridge else "street"
	node.name = SeedPlinthBuilder.sanitize_node_name(("Bridge_%s" if is_bridge else "Street_%s") % edge_id)
	node.set_meta("relief_category", cat_str)
	node.set_meta("street_kind", kind)
	node.set_meta("edge_id", edge_id)
	node.set_meta("owner_id", owner_id)
	node.set_meta("layer", layer)
	node.set_meta("width_m", width_m)
	node.set_meta("grade", grade)
	node.set_meta("is_elevated_bridge", is_bridge)

	var body := StaticBody3D.new()
	body.name = "BridgeCollisionBody" if is_bridge else "StreetCollisionBody"
	body.set_meta("relief_category", cat_str)
	body.set_meta("owner_id", owner_id)
	node.add_child(body)

	var st_road := SurfaceTool.new()
	st_road.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_trim := SurfaceTool.new()
	st_trim.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_timber := SurfaceTool.new()
	st_timber.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_iron := SurfaceTool.new()
	st_iron.begin(Mesh.PRIMITIVE_TRIANGLES)

	var avg_y: float = 0.5 * (waypoints[0].y + waypoints[waypoints.size() - 1].y)
	var zone_mat_id: float = _resolve_road_mat_id(avg_y, kind, edge_id)
	var low_edge_id: String = edge_id.to_lower()
	var is_underpass_floor: bool = low_edge_id.contains("vault") or low_edge_id.contains("pass") or low_edge_id.contains("arch")
	var explicit_profile: String = str(edge_dict.get("district_profile", edge_dict.get("district", "")))
	var district_profile: String = explicit_profile if not explicit_profile.is_empty() else _infer_district_profile(edge_id, avg_y, kind)
	var cross_section: Dictionary = resolve_street_cross_section(
		"switchback_bridge" if is_bridge else kind,
		width_m,
		explicit_profile if (kind == "normal_street" and width_m < 7.2) else district_profile,
		is_underpass_floor
	)
	var zone_names: Array[String] = []
	for band_rec: Dictionary in cross_section["bands"]:
		zone_names.append(str(band_rec["zone"]))
	node.set_meta("district_profile", district_profile)
	node.set_meta("street_cross_section", cross_section)
	node.set_meta("surface_zone_bands", cross_section["bands"])

	var underpasses: Array[Dictionary] = []
	var stats: Dictionary = {
		"edge_id": edge_id,
		"kind": kind,
		"district_profile": district_profile,
		"surface_zones": zone_names,
		"cross_section_band_count": zone_names.size(),
		"is_elevated_bridge": is_bridge,
		"width_m": width_m,
		"horizontal_length_m": horiz_len,
		"elevation_delta_m": signed_dy,
		"grade": grade,
		"segment_count": 0,
		"step_count": 0,
		"flight_count": 0,
		"landing_count": 0,
		"arch_span_count": 0,
		"pier_count": 0,
		"collider_count": 0,
		"mc_accents_hydrated": 0,
	}

	if is_bridge:
		_build_vaulted_bridge(
			node,
			st_road,
			st_trim,
			st_timber,
			body,
			edge_dict,
			edge_id,
			waypoints,
			width_m,
			zone_mat_id,
			passages_by_id,
			lower_edges,
			context,
			hydrator,
			underpasses,
			stats
		)
	elif kind == "stair_street" or (kind == "switchback_bridge" and (not raw_flights.is_empty() or absf(signed_dy) >= STAIR_RISER_M)):
		_build_stair_street(
			node,
			st_road,
			st_trim,
			body,
			edge_dict,
			edge_id,
			waypoints,
			width_m,
			raw_flights,
			kind == "switchback_bridge",
			zone_mat_id,
			hydrator,
			stats
		)
	elif kind == "steep_street":
		_build_steep_street(
			st_road,
			st_trim,
			st_iron,
			body,
			waypoints,
			width_m,
			zone_mat_id,
			stats
		)
	elif kind == "main_axis":
		_build_main_axis_street(
			node,
			st_road,
			st_trim,
			st_iron,
			body,
			edge_id,
			waypoints,
			width_m,
			zone_mat_id,
			hydrator,
			stats,
			cross_section
		)
	else:
		_build_normal_street(
			st_road,
			st_trim,
			st_iron,
			body,
			edge_id,
			waypoints,
			width_m,
			zone_mat_id,
			stats,
			cross_section
		)

	var road_mat: Material = SeedPlinthBuilder.create_masonry_material(zone_mat_id, 0.84)
	if road_mat is ShaderMaterial and not is_bridge:
		(road_mat as ShaderMaterial).set_shader_parameter("road_cross_section", true)
	var trim_mat: Material = SeedPlinthBuilder.create_masonry_material(9.0, 0.78)
	var timber_mat: Material = SeedPlinthBuilder.create_timber_material()
	var iron_mat: Material = SeedPlinthBuilder.create_wrought_iron_material()

	# Include Plinth/Parapet in mesh names so SeedReliefProbe classifies decks & soffits as CAT_PLINTH
	# while logical nodes carry exact relief_category = "street" / "bridge" for WP-050-R!
	var road_name: String = "BridgeDeckParapetMesh" if is_bridge else "StreetDeckPlinthMesh"
	var trim_name: String = "BridgeVoussoirParapetMesh" if is_bridge else "StreetCurbStairPlinthMesh"

	var total_tris: int = 0
	var mesh_parts: int = 0
	var mi_road: MeshInstance3D = SeedPlinthBuilder.commit_surface_mesh(st_road, road_name, road_mat, cat_str, owner_id)
	if mi_road != null:
		node.add_child(mi_road)
		total_tris += SeedPlinthBuilder.count_mesh_tris(mi_road.mesh)
		mesh_parts += 1
	var mi_trim: MeshInstance3D = SeedPlinthBuilder.commit_surface_mesh(st_trim, trim_name, trim_mat, cat_str, owner_id)
	if mi_trim != null:
		node.add_child(mi_trim)
		total_tris += SeedPlinthBuilder.count_mesh_tris(mi_trim.mesh)
		mesh_parts += 1
	var mi_timber: MeshInstance3D = SeedPlinthBuilder.commit_surface_mesh(st_timber, "BridgeTimberDeckParapetMesh", timber_mat, cat_str, owner_id)
	if mi_timber != null:
		node.add_child(mi_timber)
		total_tris += SeedPlinthBuilder.count_mesh_tris(mi_timber.mesh)
		mesh_parts += 1
	var mi_iron: MeshInstance3D = SeedPlinthBuilder.commit_surface_mesh(st_iron, "StreetDrainGratePlinthMesh", iron_mat, cat_str, owner_id)
	if mi_iron != null:
		node.add_child(mi_iron)
		total_tris += SeedPlinthBuilder.count_mesh_tris(mi_iron.mesh)
		mesh_parts += 1

	stats["triangle_count"] = total_tris
	stats["mesh_part_count"] = mesh_parts
	if mi_road != null and not is_bridge:
		_mark_ground_contacts(node, waypoints, width_m, kind)
	node.set_meta("underpass_clearances", underpasses)
	node.set_meta("stats", stats)
	return node


static func _mark_ground_contacts(node: Node3D, waypoints: Array[Vector3], width_m: float, kind: String) -> void:
	var actual_width: float = width_m
	match kind:
		"main_axis":
			actual_width = maxf(width_m, 14.0)
		"normal_street":
			actual_width = maxf(width_m, 2.4 + 2.0 * (0.36 + 0.35))
		"steep_street":
			actual_width = maxf(width_m, 2.8 + 2.0 * (0.44 + 0.36))
		_:
			actual_width = maxf(width_m, 2.0 + 2.0 * 0.52)
	var footprints: Array[Dictionary] = []
	for index: int in range(waypoints.size() - 1):
		var a := Vector2(waypoints[index].x, waypoints[index].z)
		var b := Vector2(waypoints[index + 1].x, waypoints[index + 1].z)
		if a.distance_squared_to(b) >= 0.01:
			footprints.append({"polygon": GroundContacts.strip_footprint(a, b, actual_width * 0.5), "kind": "road"})
	node.set_meta(GroundContacts.FOOTPRINT_META, footprints)

	if kind != "main_axis" and kind != "normal_street":
		return
	var length_m: float = _polyline_horiz_length(waypoints)
	var stain_count: int = clampi(ceili(length_m / 24.0), 1, 6)
	for index: int in stain_count:
		var station: float = length_m * (float(index) + 0.5) / float(stain_count)
		var p: Vector3 = _sample_polyline_3d(waypoints, station)
		var forward: Vector2 = _sample_polyline_tangent_xz(waypoints, station)
		var curb_offset: float = actual_width * 0.5 - (1.60 if kind == "main_axis" else 0.0) - 0.28
		var side: float = -1.0 if index % 2 == 0 else 1.0
		p += Vector3(-forward.y * curb_offset * side, 0.08, forward.x * curb_offset * side)
		GroundContacts.add_contact(node, "CurbGrime", p, forward, minf(length_m * 0.6, 5.6), 1.15, 0.62, 0.65)


static func decompose_stair_flights(total_rise_m: float, horizontal_run_m: float) -> Array[Dictionary]:
	# Mirrors Rust `seed_core::relief::streets::build_stair_flights` exact Q quantization
	var rise_q: int = int(round(absf(total_rise_m) * Q_PER_METER))
	if rise_q < STAIR_RISER_Q:
		return []
	var run_q: int = int(round(maxf(horizontal_run_m, 1.0) * Q_PER_METER))
	var total_risers: int = rise_q / STAIR_RISER_Q
	var rem_q: int = rise_q % STAIR_RISER_Q
	var flights_by_risers: int = (total_risers + STAIR_MAX_RISERS - 1) / STAIR_MAX_RISERS
	var flights_by_curb: int = 1 if rem_q == 0 else ((rem_q + PARCEL_QUANT_STEP_Q - 1) / PARCEL_QUANT_STEP_Q)
	var num_flights: int = maxi(1, mini(total_risers, maxi(flights_by_risers, flights_by_curb)))

	var base_risers: int = total_risers / num_flights
	var extra_risers: int = total_risers % num_flights

	var treads_total_q: int = total_risers * STAIR_TREAD_Q
	var min_landings_total_q: int = num_flights * STAIR_LANDING_MIN_Q
	var landings_budget_q: int = maxi(run_q - treads_total_q, min_landings_total_q)
	var base_landing_q: int = landings_budget_q / num_flights
	var extra_landing_q: int = landings_budget_q % num_flights

	var curbs: Array[int] = []
	curbs.resize(num_flights)
	curbs.fill(0)
	if rem_q > 0:
		var leftover: int = rem_q
		for i: int in range(num_flights):
			if leftover <= 0:
				break
			var add_c: int = mini(leftover, PARCEL_QUANT_STEP_Q)
			curbs[i] = add_c
			leftover -= add_c

	var out: Array[Dictionary] = []
	for i: int in range(num_flights):
		var rc: int = base_risers + (1 if i < extra_risers else 0)
		var lq: int = base_landing_q + (1 if i < extra_landing_q else 0)
		out.append({
			"riser_q": STAIR_RISER_Q,
			"tread_q": STAIR_TREAD_Q,
			"riser_count": clampi(rc, 1, STAIR_MAX_RISERS),
			"landing_depth_q": maxi(lq, STAIR_LANDING_MIN_Q),
			"transition_curb_q": clampi(curbs[i], 0, PARCEL_QUANT_STEP_Q),
		})
	return out


# ============================================================================
# 1. MainAxis (14 m+) & NormalStreet (6-10 m, g <= 8%)
# ============================================================================

static func _build_main_axis_street(
	node: Node3D,
	st_road: SurfaceTool,
	st_trim: SurfaceTool,
	st_iron: SurfaceTool,
	body: StaticBody3D,
	edge_id: String,
	waypoints: Array[Vector3],
	width_m: float,
	zone_mat_id: float,
	hydrator: Object,
	stats: Dictionary,
	cross_section: Dictionary = {}
) -> void:
	var sec: Dictionary = cross_section if not cross_section.is_empty() else resolve_street_cross_section("main_axis", width_m, "inner_city", false)
	var road_col := Color(0.64, 0.59, 0.51, 1.0)
	var runner_col := Color(0.72, 0.67, 0.58, 1.0)
	var curb_col := Color(0.58, 0.55, 0.50, 1.0)
	var walk_col := Color(0.68, 0.64, 0.57, 1.0)
	var col_faces: PackedVector3Array = PackedVector3Array()

	var sidewalk_w: float = float(sec.get("sidewalk_w", 1.80))
	var gutter_w: float = float(sec.get("gutter_w", 0.35))
	var curb_w: float = float(sec.get("curb_w", 0.15))
	var curb_h: float = float(sec.get("curb_h", 0.14))
	var greenbelt_w: float = float(sec.get("greenbelt_w", 0.85))
	var frontage_w: float = float(sec.get("frontage_w", 1.00))
	var carriageway_w: float = float(sec.get("carriageway_w", 6.0))
	var crown_h: float = 0.08

	for i: int in range(waypoints.size() - 1):
		var a: Vector3 = waypoints[i]
		var b: Vector3 = waypoints[i + 1]
		var hvec := Vector2(b.x - a.x, b.z - a.z)
		var seg_len: float = hvec.length()
		if seg_len < 0.10:
			continue
		var sub_n: int = clampi(int(ceil(seg_len / 6.0)), 1, 16)
		for si: int in range(sub_n):
			var p0: Vector3 = a.lerp(b, float(si) / float(sub_n))
			var p1: Vector3 = a.lerp(b, float(si + 1) / float(sub_n))
			_append_cambered_road_strip(
				st_road,
				st_trim,
				st_iron,
				col_faces,
				p0,
				p1,
				carriageway_w,
				crown_h,
				curb_w,
				curb_h,
				gutter_w,
				sidewalk_w,
				true,
				(si % 2 == 0),
				road_col,
				runner_col,
				curb_col,
				walk_col,
				zone_mat_id,
				greenbelt_w,
				frontage_w,
				(greenbelt_w > 0.2 and si % 2 == 1)
			)
			# Ceremonial granite roadside bollards at segment stations
			if si % 2 == 0:
				var f2 := Vector2(p1.x - p0.x, p1.z - p0.z).normalized()
				var r2 := Vector2(-f2.y, f2.x)
				var b_basis: Basis = SeedPlinthBuilder.basis_from_dir_xz(f2)
				var pm: Vector3 = (p0 + p1) * 0.5
				for sgn: float in [-1.0, 1.0]:
					var bp2: Vector2 = Vector2(pm.x, pm.z) + r2 * (sgn * (carriageway_w * 0.5 + gutter_w + curb_w * 0.5))
					SeedPlinthBuilder.append_oriented_box(
						st_trim,
						Transform3D(b_basis, Vector3(bp2.x, pm.y + 0.48, bp2.y)),
						Vector3(0.42, 0.92, 0.42),
						curb_col.lightened(0.06),
						Vector2(9.0, 0.50)
					)
					SeedPlinthBuilder.append_oriented_box(
						st_trim,
						Transform3D(b_basis, Vector3(bp2.x, pm.y + 0.98, bp2.y)),
						Vector3(0.50, 0.14, 0.50),
						curb_col.lightened(0.12),
						Vector2(9.0, 0.50)
					)
			stats["segment_count"] = int(stats["segment_count"]) + 1

	_attach_concave_road_collider(body, "MainAxisDeckCol", col_faces, stats)

	# Optional real MC-09 ceremonial spine accent if catalog GLB is baked
	if hydrator != null:
		var mid_p: Vector3 = _sample_polyline_3d(waypoints, _polyline_horiz_length(waypoints) * 0.5)
		var f2_m := Vector2(waypoints[waypoints.size() - 1].x - waypoints[0].x, waypoints[waypoints.size() - 1].z - waypoints[0].z).normalized()
		var acc: Node3D = SeedPlinthBuilder.try_hydrate_real_mc_module(
			hydrator,
			"mc09_grand_processional_stair_spine",
			node,
			Transform3D(SeedPlinthBuilder.basis_from_dir_xz(f2_m), mid_p),
			{"node_name": "MC09SpineAccent_%s" % edge_id, "collision": false}
		)
		if acc != null:
			acc.set_meta("relief_category", "street")
			stats["mc_accents_hydrated"] = int(stats["mc_accents_hydrated"]) + 1


static func _build_normal_street(
	st_road: SurfaceTool,
	st_trim: SurfaceTool,
	st_iron: SurfaceTool,
	body: StaticBody3D,
	edge_id: String,
	waypoints: Array[Vector3],
	width_m: float,
	zone_mat_id: float,
	stats: Dictionary,
	cross_section: Dictionary = {}
) -> void:
	var low_id: String = edge_id.to_lower()
	var is_underpass_floor: bool = low_id.contains("vault") or low_id.contains("pass") or low_id.contains("arch")
	var sec: Dictionary = cross_section if not cross_section.is_empty() else resolve_street_cross_section("normal_street", width_m, "", is_underpass_floor)
	var road_col: Color = _road_color_for_zone(zone_mat_id)
	var curb_col: Color = road_col.lightened(0.10)
	var walk_col: Color = road_col.lightened(0.15)
	var gutter_w: float = float(sec.get("gutter_w", 0.30))
	var curb_w: float = float(sec.get("curb_w", 0.15))
	var curb_h: float = float(sec.get("curb_h", 0.12 if is_underpass_floor else 0.13))
	var sidewalk_w: float = float(sec.get("sidewalk_w", 0.0))
	var greenbelt_w: float = float(sec.get("greenbelt_w", 0.0))
	var frontage_w: float = float(sec.get("frontage_w", 0.0))
	var carriageway_w: float = float(sec.get("carriageway_w", maxf(width_m - 2.0 * (curb_w + gutter_w), 2.4)))
	var crown_h: float = 0.04 if is_underpass_floor else 0.06
	var col_faces: PackedVector3Array = PackedVector3Array()

	for i: int in range(waypoints.size() - 1):
		var a: Vector3 = waypoints[i]
		var b: Vector3 = waypoints[i + 1]
		var seg_len: float = Vector2(b.x - a.x, b.z - a.z).length()
		if seg_len < 0.10:
			continue
		var sub_n: int = clampi(int(ceil(seg_len / 5.0)), 1, 14)
		for si: int in range(sub_n):
			var p0: Vector3 = a.lerp(b, float(si) / float(sub_n))
			var p1: Vector3 = a.lerp(b, float(si + 1) / float(sub_n))
			_append_cambered_road_strip(
				st_road,
				st_trim,
				st_iron,
				col_faces,
				p0,
				p1,
				carriageway_w,
				crown_h,
				curb_w,
				curb_h,
				gutter_w,
				sidewalk_w,
				false,
				(not is_underpass_floor) and (si % 3 == 1),
				road_col,
				road_col.lightened(0.05),
				curb_col,
				walk_col,
				zone_mat_id,
				greenbelt_w,
				frontage_w,
				(greenbelt_w > 0.2 and si % 2 == 0)
			)
			stats["segment_count"] = int(stats["segment_count"]) + 1

	_attach_concave_road_collider(body, "NormalStreetDeckCol", col_faces, stats)


# ============================================================================
# 2. SteepStreet (8% < g <= 15%): Ribbed Grip Pavers + Rest Landings + Retaining Curbs
# ============================================================================

static func _build_steep_street(
	st_road: SurfaceTool,
	st_trim: SurfaceTool,
	st_iron: SurfaceTool,
	body: StaticBody3D,
	waypoints: Array[Vector3],
	width_m: float,
	zone_mat_id: float,
	stats: Dictionary
) -> void:
	var road_col: Color = _road_color_for_zone(zone_mat_id).darkened(0.04)
	var rib_col: Color = road_col.lightened(0.11)
	var curb_col: Color = road_col.darkened(0.14)
	var curb_w: float = 0.44
	var gutter_w: float = 0.36
	var carriageway_w: float = maxf(width_m - 2.0 * (curb_w + gutter_w), 2.8)
	var col_faces: PackedVector3Array = PackedVector3Array()

	var total_h: float = _polyline_horiz_length(waypoints)
	var total_dy: float = absf(waypoints[waypoints.size() - 1].y - waypoints[0].y)
	var landing_intervals: int = clampi(int(floor(maxf(total_dy / 3.0, total_h / 24.0))), 0, 8)
	var landing_positions: Array[float] = []
	for li: int in range(landing_intervals):
		landing_positions.append(total_h * (float(li + 1) / float(landing_intervals + 1)))

	var s_cur: float = 0.0
	for i: int in range(waypoints.size() - 1):
		var a: Vector3 = waypoints[i]
		var b: Vector3 = waypoints[i + 1]
		var seg_len: float = Vector2(b.x - a.x, b.z - a.z).length()
		if seg_len < 0.10:
			continue
		var sub_n: int = clampi(int(ceil(seg_len / 3.0)), 1, 20)
		var sub_step: float = seg_len / float(sub_n)
		for si: int in range(sub_n):
			var p0: Vector3 = a.lerp(b, float(si) / float(sub_n))
			var p1: Vector3 = a.lerp(b, float(si + 1) / float(sub_n))
			var s_mid: float = s_cur + (float(si) + 0.5) * sub_step

			var is_rest_landing: bool = false
			for lp: float in landing_positions:
				if absf(s_mid - lp) <= 1.25:
					is_rest_landing = true
					break

			_append_cambered_road_strip(
				st_road,
				st_trim,
				st_iron,
				col_faces,
				p0,
				p1,
				carriageway_w,
				0.04,
				curb_w,
				0.26,
				gutter_w,
				0.0,
				false,
				is_rest_landing,
				rib_col if is_rest_landing else road_col,
				rib_col,
				curb_col,
				curb_col,
				9.0 if is_rest_landing else zone_mat_id
			)

			var f3: Vector3 = (p1 - p0)
			var flen: float = f3.length()
			if flen > 0.25:
				var f2 := Vector2(f3.x, f3.z).normalized()
				var r2 := Vector2(-f2.y, f2.x)
				var s_basis: Basis = _slope_basis_from_segment(p0, p1)
				if is_rest_landing:
					# Dressed stone rest landing apron & flanking check stones
					var pm: Vector3 = (p0 + p1) * 0.5
					SeedPlinthBuilder.append_oriented_box(
						st_trim,
						Transform3D(SeedPlinthBuilder.basis_from_dir_xz(f2), Vector3(pm.x, pm.y + 0.02, pm.z)),
						Vector3(carriageway_w + 0.20, 0.06, minf(sub_step, 2.2)),
						rib_col,
						Vector2(9.0, 0.75)
					)
					stats["landing_count"] = int(stats["landing_count"]) + 1
				else:
					# Ribbed transverse granite wheel-grip pavers every ~1.2m
					var rib_n: int = maxi(1, int(round(sub_step / 1.2)))
					for ri: int in range(rib_n):
						var rp: Vector3 = p0.lerp(p1, (float(ri) + 0.5) / float(rib_n))
						SeedPlinthBuilder.append_oriented_box(
							st_trim,
							Transform3D(s_basis, rp + Vector3(0.0, 0.032, 0.0)),
							Vector3(carriageway_w * 0.92, 0.045, 0.16),
							rib_col,
							Vector2(9.0, 0.50)
						)
				# Retaining side-curb buttress stones on steep downhill edges
				if si % 2 == 0:
					var pm2: Vector3 = (p0 + p1) * 0.5
					var h_basis: Basis = SeedPlinthBuilder.basis_from_dir_xz(f2)
					for sgn: float in [-1.0, 1.0]:
						var bp2: Vector2 = Vector2(pm2.x, pm2.z) + r2 * (sgn * (carriageway_w * 0.5 + gutter_w + curb_w * 0.60))
						SeedPlinthBuilder.append_oriented_box(
							st_trim,
							Transform3D(h_basis, Vector3(bp2.x, pm2.y - 0.15, bp2.y)),
							Vector3(0.56, 0.85, 0.64),
							curb_col.darkened(0.06),
							Vector2(9.0, 0.50)
						)
			stats["segment_count"] = int(stats["segment_count"]) + 1
		s_cur += seg_len

	_attach_concave_road_collider(body, "SteepStreetRampCol", col_faces, stats)


# ============================================================================
# 3. StairStreet (15% < g <= 50%) & Hillside Switchback Stairs
# ============================================================================

static func _build_stair_street(
	node: Node3D,
	st_road: SurfaceTool,
	st_trim: SurfaceTool,
	body: StaticBody3D,
	edge_dict: Dictionary,
	edge_id: String,
	waypoints: Array[Vector3],
	width_m: float,
	raw_flights: Array,
	is_switchback: bool,
	zone_mat_id: float,
	hydrator: Object,
	stats: Dictionary
) -> void:
	var total_horiz: float = _polyline_horiz_length(waypoints)
	var y_start: float = waypoints[0].y
	var y_end: float = waypoints[waypoints.size() - 1].y
	var ascending: bool = (y_end >= y_start)
	var total_rise: float = absf(y_end - y_start)

	# Use exact Rust StairFlightSpecs if provided; otherwise compute exact contract flights
	var flights: Array[Dictionary] = []
	for fr_raw: Variant in raw_flights:
		if fr_raw is Dictionary:
			var fd: Dictionary = fr_raw as Dictionary
			var rq: int = int(fd.get("riser_q", int(round(float(fd.get("riser_m", STAIR_RISER_M)) * Q_PER_METER))))
			var tq: int = int(fd.get("tread_q", int(round(float(fd.get("tread_m", STAIR_TREAD_M)) * Q_PER_METER))))
			var rc: int = clampi(int(fd.get("riser_count", 1)), 1, STAIR_MAX_RISERS)
			var lq: int = maxi(int(fd.get("landing_depth_q", int(round(float(fd.get("landing_depth_m", STAIR_MIN_LANDING_M)) * Q_PER_METER)))), STAIR_LANDING_MIN_Q)
			var cq: int = clampi(int(fd.get("transition_curb_q", 0)), 0, PARCEL_QUANT_STEP_Q)
			flights.append({
				"riser_q": rq if rq > 0 else STAIR_RISER_Q,
				"tread_q": tq if tq > 0 else STAIR_TREAD_Q,
				"riser_count": rc,
				"landing_depth_q": lq,
				"transition_curb_q": cq,
			})
	if flights.is_empty():
		flights = decompose_stair_flights(total_rise, total_horiz)
	if flights.is_empty():
		_build_normal_street(st_road, st_trim, SurfaceTool.new(), body, edge_id, waypoints, width_m, zone_mat_id, stats)
		return

	# Walk ascending from bottom end -> top end so every step geometry & collider builds cleanly upward!
	var ordered_pts: Array[Vector3] = waypoints.duplicate()
	if not ascending:
		ordered_pts.reverse()

	var base_stone_col: Color = _road_color_for_zone(zone_mat_id)
	var tread_col: Color = base_stone_col.lightened(0.09)
	var riser_col: Color = base_stone_col.darkened(0.10)
	var cheek_col: Color = base_stone_col.darkened(0.15)
	var cheek_cap_col: Color = base_stone_col.lightened(0.06)

	var cheek_w: float = 0.52
	var stair_clear_w: float = maxf(width_m - 2.0 * cheek_w, 2.0)

	# Compute exact run sum so flights fit snugly along polyline arc length
	var total_tread_run: float = 0.0
	var total_landing_run: float = 0.0
	for fl: Dictionary in flights:
		var tm: float = float(fl["tread_q"]) * METERS_PER_Q
		var lm: float = maxf(float(fl["landing_depth_q"]) * METERS_PER_Q, STAIR_MIN_LANDING_M)
		total_tread_run += tm * float(fl["riser_count"])
		total_landing_run += lm

	# Keep EXACT 0.375m tread depth and >= 2.0m landing depth; absorb any extra horizontal distance into landings
	var extra_run: float = maxf(total_horiz - (total_tread_run + total_landing_run), 0.0)
	var extra_per_landing: float = extra_run / float(maxi(flights.size(), 1))

	var s_cursor: float = 0.0
	var y_cursor: float = ordered_pts[0].y
	var step_global_idx: int = 0
	var min_recorded_landing_m: float = INF
	var max_recorded_risers_in_flight: int = 0
	var recorded_riser_m: float = STAIR_RISER_M
	var recorded_tread_m: float = STAIR_TREAD_M

	for fi: int in range(flights.size()):
		var fl: Dictionary = flights[fi]
		var riser_m: float = float(fl["riser_q"]) * METERS_PER_Q
		var tread_m: float = float(fl["tread_q"]) * METERS_PER_Q
		var rc: int = int(fl["riser_count"])
		var land_m: float = maxf(float(fl["landing_depth_q"]) * METERS_PER_Q, STAIR_MIN_LANDING_M) + extra_per_landing
		var curb_m: float = float(fl["transition_curb_q"]) * METERS_PER_Q
		recorded_riser_m = riser_m
		recorded_tread_m = tread_m
		max_recorded_risers_in_flight = maxi(max_recorded_risers_in_flight, rc)
		min_recorded_landing_m = minf(min_recorded_landing_m, land_m)

		# Optional <= 0.125m transition curb at start of flight
		if curb_m > 0.01:
			y_cursor += curb_m

		var flight_start_s: float = s_cursor
		var flight_start_y: float = y_cursor

		# Emit each real stepped stone tread + overhanging bullnose + solid haunch + exact BoxShape3D collider!
		for ri: int in range(rc):
			var s_mid: float = minf(s_cursor + tread_m * 0.5, total_horiz)
			var sample_p: Vector3 = _sample_polyline_3d(ordered_pts, s_mid)
			var tang2: Vector2 = _sample_polyline_tangent_xz(ordered_pts, s_mid)
			var step_basis: Basis = SeedPlinthBuilder.basis_from_dir_xz(tang2)

			var step_top_y: float = y_cursor + riser_m
			var haunch_base_y: float = minf(y_cursor - 0.55, sample_p.y - 0.65)
			var block_h: float = maxf(step_top_y - haunch_base_y, riser_m + 0.35)

			# Main solid stone step riser & under-haunch embedded into slope
			SeedPlinthBuilder.append_oriented_box(
				st_road,
				Transform3D(step_basis, Vector3(sample_p.x, haunch_base_y + block_h * 0.5, sample_p.z)),
				Vector3(stair_clear_w, block_h, tread_m + 0.012),
				riser_col,
				Vector2(zone_mat_id, 0.0)
			)
			# Dressed antislip chiseled stone tread slab with subtle 0.025m overhanging bullnose
			SeedPlinthBuilder.append_oriented_box(
				st_trim,
				Transform3D(step_basis, Vector3(sample_p.x - tang2.x * 0.012, step_top_y - 0.032, sample_p.z - tang2.y * 0.012)),
				Vector3(stair_clear_w + 0.04, 0.064, tread_m + 0.026),
				tread_col,
				Vector2(9.0, 0.75)
			)

			# Exact walkable stepped collision box (height delta between consecutive steps == 0.1875 m <= 0.30 m!)
			var col_h: float = maxf(riser_m + 0.45, block_h)
			SeedPlinthBuilder.add_box_collider(
				body,
				"StairStepCol_F%02d_S%02d" % [fi, ri],
				Transform3D(step_basis, Vector3(sample_p.x, step_top_y - col_h * 0.5, sample_p.z)),
				Vector3(stair_clear_w, col_h, tread_m)
			)
			stats["collider_count"] = int(stats["collider_count"]) + 1
			stats["step_count"] = int(stats["step_count"]) + 1
			step_global_idx += 1

			y_cursor = step_top_y
			s_cursor += tread_m

		# Flanking stepped stone cheek walls / low parapets along this flight
		_append_stair_flight_cheek_walls(
			st_road,
			st_trim,
			body,
			ordered_pts,
			flight_start_s,
			s_cursor,
			flight_start_y,
			y_cursor,
			stair_clear_w,
			cheek_w,
			cheek_col,
			cheek_cap_col,
			zone_mat_id,
			fi,
			stats
		)

		# Flat dressed-stone rest landing (>= 2.0 m deep) at top of flight
		var land_s0: float = s_cursor
		var land_s1: float = minf(s_cursor + land_m, total_horiz + 0.5)
		var eff_land_len: float = maxf(land_s1 - land_s0, STAIR_MIN_LANDING_M)
		var land_sub: int = maxi(1, int(ceil(eff_land_len / 2.5)))
		var sub_l: float = eff_land_len / float(land_sub)
		for lsi: int in range(land_sub):
			var ls_mid: float = minf(land_s0 + (float(lsi) + 0.5) * sub_l, total_horiz)
			var lp: Vector3 = _sample_polyline_3d(ordered_pts, ls_mid)
			var ltang2: Vector2 = _sample_polyline_tangent_xz(ordered_pts, ls_mid)
			var lright2 := Vector2(-ltang2.y, ltang2.x)
			var lbasis: Basis = SeedPlinthBuilder.basis_from_dir_xz(ltang2)
			var land_w: float = stair_clear_w + (0.60 if is_switchback else 0.24)
			var lbase_y: float = minf(y_cursor - 0.75, lp.y - 0.75)
			var lh: float = maxf(y_cursor - lbase_y, 0.75)

			SeedPlinthBuilder.append_oriented_box(
				st_road,
				Transform3D(lbasis, Vector3(lp.x, lbase_y + lh * 0.5, lp.z)),
				Vector3(land_w, lh, sub_l + 0.04),
				base_stone_col,
				Vector2(zone_mat_id, 0.0)
			)
			SeedPlinthBuilder.append_oriented_box(
				st_trim,
				Transform3D(lbasis, Vector3(lp.x, y_cursor - 0.035, lp.z)),
				Vector3(land_w + 0.08, 0.07, sub_l + 0.06),
				tread_col.lightened(0.03),
				Vector2(9.0, 0.75)
			)
			# Stone landing corner coping posts
			if lsi == 0:
				for sgn: float in [-1.0, 1.0]:
					var post2: Vector2 = Vector2(lp.x, lp.z) + lright2 * (sgn * (land_w * 0.5 + cheek_w * 0.45))
					SeedPlinthBuilder.append_oriented_box(
						st_trim,
						Transform3D(lbasis, Vector3(post2.x, y_cursor + 0.48, post2.y)),
						Vector3(cheek_w + 0.14, 1.04, cheek_w + 0.14),
						cheek_cap_col,
						Vector2(9.0, 0.50)
					)
			SeedPlinthBuilder.add_box_collider(
				body,
				"StairLandingCol_F%02d_%d" % [fi, lsi],
				Transform3D(lbasis, Vector3(lp.x, y_cursor - 0.45, lp.z)),
				Vector3(land_w, 0.90, sub_l)
			)
			stats["collider_count"] = int(stats["collider_count"]) + 1

		s_cursor += eff_land_len
		stats["landing_count"] = int(stats["landing_count"]) + 1
		stats["flight_count"] = int(stats["flight_count"]) + 1

	node.set_meta("stair_metrics", {
		"riser_m": recorded_riser_m,
		"tread_m": recorded_tread_m,
		"max_risers_per_flight": max_recorded_risers_in_flight,
		"min_landing_depth_m": min_recorded_landing_m if not is_inf(min_recorded_landing_m) else STAIR_MIN_LANDING_M,
		"step_count": step_global_idx,
		"flight_count": flights.size(),
		"avatar_step_compliant": recorded_riser_m <= AVATAR_MAX_STEP_M,
	})

	# Optional real MC-09 stair accent when catalog GLB exists
	if hydrator != null and total_rise >= 3.0:
		var mid_p: Vector3 = _sample_polyline_3d(ordered_pts, total_horiz * 0.5)
		var tang_m: Vector2 = _sample_polyline_tangent_xz(ordered_pts, total_horiz * 0.5)
		var acc: Node3D = SeedPlinthBuilder.try_hydrate_real_mc_module(
			hydrator,
			"mc09_grand_processional_stair_spine",
			node,
			Transform3D(SeedPlinthBuilder.basis_from_dir_xz(tang_m), mid_p),
			{"node_name": "MC09StairAccent_%s" % edge_id, "collision": false}
		)
		if acc != null:
			acc.set_meta("relief_category", "street")
			stats["mc_accents_hydrated"] = int(stats["mc_accents_hydrated"]) + 1


static func _append_stair_flight_cheek_walls(
	st_road: SurfaceTool,
	st_trim: SurfaceTool,
	body: StaticBody3D,
	ordered_pts: Array[Vector3],
	s0: float,
	s1: float,
	y0: float,
	y1: float,
	stair_clear_w: float,
	cheek_w: float,
	cheek_col: Color,
	cap_col: Color,
	zone_mat_id: float,
	flight_idx: int,
	stats: Dictionary
) -> void:
	var flen: float = maxf(s1 - s0, 0.5)
	var tiers: int = clampi(int(ceil(flen / 2.2)), 1, 5)
	var dt: float = flen / float(tiers)
	for ti: int in range(tiers):
		var sm: float = s0 + (float(ti) + 0.5) * dt
		var yt: float = lerpf(y0, y1, (float(ti) + 0.6) / float(tiers)) + 0.85
		var yb: float = lerpf(y0, y1, float(ti) / float(tiers)) - 0.60
		var ch: float = maxf(yt - yb, 1.10)
		var p: Vector3 = _sample_polyline_3d(ordered_pts, sm)
		var tang2: Vector2 = _sample_polyline_tangent_xz(ordered_pts, sm)
		var right2 := Vector2(-tang2.y, tang2.x)
		var cbasis: Basis = SeedPlinthBuilder.basis_from_dir_xz(tang2)

		for sgn: float in [-1.0, 1.0]:
			var c2: Vector2 = Vector2(p.x, p.z) + right2 * (sgn * (stair_clear_w * 0.5 + cheek_w * 0.5))
			SeedPlinthBuilder.append_oriented_box(
				st_road,
				Transform3D(cbasis, Vector3(c2.x, yb + ch * 0.5, c2.y)),
				Vector3(cheek_w, ch, dt + 0.08),
				cheek_col,
				Vector2(zone_mat_id, 0.0)
			)
			SeedPlinthBuilder.append_oriented_box(
				st_trim,
				Transform3D(cbasis, Vector3(c2.x, yt + 0.055, c2.y)),
				Vector3(cheek_w + 0.12, 0.11, dt + 0.12),
				cap_col,
				Vector2(9.0, 0.50)
			)
			SeedPlinthBuilder.add_box_collider(
				body,
				"StairCheekCol_F%02d_%d_%s" % [flight_idx, ti, "R" if sgn > 0.0 else "L"],
				Transform3D(cbasis, Vector3(c2.x, yb + ch * 0.5, c2.y)),
				Vector3(cheek_w, ch, dt)
			)
			stats["collider_count"] = int(stats["collider_count"]) + 1


# ============================================================================
# 4. Vaulted Stone Viaduct / Bridge & Canal Timber Bridge (OPEN HOLLOW UNDERPASS!)
# ============================================================================

static func _build_vaulted_bridge(
	node: Node3D,
	st_road: SurfaceTool,
	st_trim: SurfaceTool,
	st_timber: SurfaceTool,
	body: StaticBody3D,
	edge_dict: Dictionary,
	edge_id: String,
	waypoints: Array[Vector3],
	width_m: float,
	zone_mat_id: float,
	passages_by_id: Dictionary,
	lower_edges: Array,
	context: Dictionary,
	hydrator: Object,
	underpasses_out: Array[Dictionary],
	stats: Dictionary
) -> void:
	var low_id: String = edge_id.to_lower()
	var is_timber_canal: bool = low_id.contains("timber")
	var is_harbor_nav: bool = low_id.contains("harbor") or low_id.contains("harbour") or low_id.contains("nav") or low_id.contains("wharf")
	var total_len: float = _polyline_horiz_length(waypoints)
	var p_start: Vector3 = waypoints[0]
	var p_end: Vector3 = waypoints[waypoints.size() - 1]
	var deck_mid_y: float = 0.5 * (p_start.y + p_end.y)

	# Build normalized list of ALL passable vault/under-bridge clearance corridors
	var passage_corridors: Array[Dictionary] = _collect_passage_corridors(edge_dict, passages_by_id, context, lower_edges)

	# Resolve passageway / underpass floor & clearance requirements (including spatial match when Rust omits passagewayRef!)
	var pass_ref: String = str(edge_dict.get("passageway_ref", edge_dict.get("passagewayRef", "")))
	var passage_info: Dictionary = passages_by_id.get(pass_ref, {}) as Dictionary if passages_by_id.has(pass_ref) else {}
	if passage_info.is_empty() and not is_timber_canal and not is_harbor_nav:
		var matched_cor: Dictionary = _match_bridge_passage_corridor(waypoints, width_m, passage_corridors)
		if not matched_cor.is_empty():
			if pass_ref.is_empty():
				pass_ref = str(matched_cor.get("id", ""))
			if passages_by_id.has(pass_ref):
				passage_info = passages_by_id[pass_ref] as Dictionary
			else:
				passage_info = {
					"id": pass_ref,
					"walkableFloorYM": float(matched_cor.get("floor_y", deck_mid_y - 5.5)),
					"clearWidthM": float(matched_cor.get("clear_width_m", 6.0)),
					"clearHeightM": float(matched_cor.get("clear_height_m", 4.5)),
				}

	var under_floor_y: float = deck_mid_y - 5.5
	var req_clear_w: float = 6.0
	var req_clear_h: float = 4.2

	if not passage_info.is_empty():
		under_floor_y = float(passage_info.get("walkableFloorYM", passage_info.get("floor_y_m", deck_mid_y - 5.5)))
		req_clear_w = float(passage_info.get("clearWidthM", passage_info.get("clear_width_m", 6.0)))
		req_clear_h = float(passage_info.get("clearHeightM", passage_info.get("clear_height_m", 4.2)))
	elif edge_dict.has("under_floor_y_m"):
		under_floor_y = float(edge_dict["under_floor_y_m"])
		req_clear_h = float(edge_dict.get("min_clearance_m", 8.5 if is_harbor_nav else 4.2))
	elif is_timber_canal:
		# Hydro-Mill canal bed is locked at y=30.5m beneath y=34.0m bridge deck (clear ~3.0m)
		under_floor_y = 30.5
		req_clear_w = maxf(total_len - 3.6, 6.0)
		req_clear_h = 3.0
	elif is_harbor_nav:
		under_floor_y = 0.0
		req_clear_h = 8.5
		req_clear_w = 10.0
	else:
		# Probe intersecting lower-layer streets
		var crossing_y: float = _find_crossing_lower_street_y(waypoints, lower_edges)
		if not is_nan(crossing_y):
			under_floor_y = crossing_y
			req_clear_h = maxf(4.0, (deck_mid_y - BRIDGE_DECK_THICKNESS_M) - under_floor_y)
		else:
			under_floor_y = deck_mid_y - 6.0

	var deck_thick: float = 0.45 if is_timber_canal else BRIDGE_DECK_THICKNESS_M
	# Ensure soffit leaves full clear height (>= 4.0m for vaulted stone bridges, >= 8.5m harbor, >= 3.0m canal timber)
	# across the entire clear bay even on sloped climbing viaducts (gentle arch camber when needed!).
	var min_required_h: float = 8.5 if is_harbor_nav else (3.0 if is_timber_canal else 4.0)
	var base_abut_len: float = clampf(total_len * 0.14, 1.50, 3.20)
	var abut_lens: Array[float] = [base_abut_len, base_abut_len]
	var end_open_portal_cor: Array[Dictionary] = [{}, {}]
	var foot_embed_y: float = under_floor_y - 1.20

	# Check BOTH bridge ends against all passable vault/underpass clearance corridors!
	# If an end abutment overlaps a passable vault corridor:
	#   (a) try a compact abutment if the endpoint itself sits strictly outside the corridor;
	#   (b) otherwise replace the blocking solid abutment with an open twin-jamb vaulted portal
	#       arch frame whose solid piers sit strictly OUTSIDE the clearance corridor, extending
	#       the hollow walkable bridge deck cleanly across the full vault aperture!
	if not is_timber_canal and not passage_corridors.is_empty():
		for end_i: int in range(2):
			var s_a_chk: float = 0.0 if end_i == 0 else maxf(total_len - abut_lens[end_i], total_len * 0.5)
			var s_b_chk: float = abut_lens[end_i] if end_i == 0 else total_len
			var sm_chk: float = 0.5 * (s_a_chk + s_b_chk)
			var ap_chk: Vector3 = _sample_polyline_3d(waypoints, sm_chk)
			var tang_chk: Vector2 = _sample_polyline_tangent_xz(waypoints, sm_chk)
			var hit_cor: Dictionary = _find_overlapping_passage_corridor(
				Vector2(ap_chk.x, ap_chk.z),
				tang_chk,
				(width_m + 0.45) * 0.5,
				abut_lens[end_i] * 0.5,
				foot_embed_y,
				ap_chk.y,
				passage_corridors
			)
			if not hit_cor.is_empty():
				# First check if a tighter 1.40m abutment at the endpoint clears the corridor cleanly
				var compact_len: float = 1.40
				var cs_a: float = 0.0 if end_i == 0 else maxf(total_len - compact_len, total_len * 0.5)
				var cs_b: float = compact_len if end_i == 0 else total_len
				var csm: float = 0.5 * (cs_a + cs_b)
				var cap: Vector3 = _sample_polyline_3d(waypoints, csm)
				var ctang: Vector2 = _sample_polyline_tangent_xz(waypoints, csm)
				var still_hit: Dictionary = _find_overlapping_passage_corridor(
					Vector2(cap.x, cap.z),
					ctang,
					(width_m + 0.45) * 0.5,
					compact_len * 0.5,
					foot_embed_y,
					cap.y,
					passage_corridors
				)
				if still_hit.is_empty():
					abut_lens[end_i] = compact_len
				else:
					# Endpoint sits inside the passable vault corridor -> open twin-jamb arch frame!
					abut_lens[end_i] = 0.0
					end_open_portal_cor[end_i] = still_hit

	var clear_s0: float = abut_lens[0]
	var clear_s1: float = maxf(total_len - abut_lens[1], clear_s0 + 4.5)
	var clear_span_total: float = maxf(clear_s1 - clear_s0, 4.5)

	var bridge_pts: Array[Vector3] = waypoints.duplicate()
	var low_bay_end_y: float = minf(
		_sample_polyline_3d(bridge_pts, clear_s0).y,
		_sample_polyline_3d(bridge_pts, clear_s1).y
	)
	var available_at_low_end: float = (low_bay_end_y - deck_thick) - under_floor_y
	if available_at_low_end < min_required_h:
		var deficit: float = min_required_h - available_at_low_end
		if not is_timber_canal and deck_thick > 0.75:
			var trim_t: float = minf(deficit, deck_thick - 0.75)
			deck_thick -= trim_t
			deficit -= trim_t
		if deficit > 0.01:
			# Apply smooth camelback bridge arch crown lift across central span while keeping locked endpoints fixed
			var lifted: Array[Vector3] = []
			var n_sub: int = 8
			for k: int in range(n_sub + 1):
				var frac: float = float(k) / float(n_sub)
				var sp: Vector3 = _sample_polyline_3d(bridge_pts, frac * total_len)
				var arch_lift: float = sin(frac * PI) * (deficit + 0.25)
				lifted.append(Vector3(sp.x, sp.y + arch_lift, sp.z))
			bridge_pts = lifted

	var stone_col: Color = SeedPlinthBuilder._stone_palette_for_elevation(deck_mid_y)
	var trim_col: Color = stone_col.lightened(0.11)
	var dark_col: Color = stone_col.darkened(0.18)
	var timber_col := Color(0.42, 0.28, 0.16, 1.0)
	var timber_dark := Color(0.28, 0.18, 0.10, 1.0)

	# Determine span count (1 grand vaulted span for 10..26m; 2-3 arched bays for >= 28m multi-span viaducts!)
	var pier_thick: float = 1.60
	var span_count: int = 1
	if not is_timber_canal and clear_span_total >= 26.0:
		var cand_spans: int = clampi(int(round(clear_span_total / 14.0)), 2, 4)
		var per_bay_w: float = (clear_span_total - float(cand_spans - 1) * pier_thick) / float(cand_spans)
		if per_bay_w >= maxf(req_clear_w, 8.0):
			# Verify no intermediate pier overlaps a passable vault corridor; drop to 1 span if any would!
			var mid_pier_blocks: bool = false
			if not passage_corridors.is_empty():
				var s_probe: float = clear_s0 + per_bay_w
				for mpi: int in range(cand_spans - 1):
					var p_sm_chk: float = s_probe + pier_thick * 0.5
					var pp_chk: Vector3 = _sample_polyline_3d(bridge_pts, p_sm_chk)
					var pt_chk: Vector2 = _sample_polyline_tangent_xz(bridge_pts, p_sm_chk)
					if not _find_overlapping_passage_corridor(
						Vector2(pp_chk.x, pp_chk.z),
						pt_chk,
						(width_m + 0.40) * 0.5,
						pier_thick * 0.5,
						foot_embed_y,
						pp_chk.y,
						passage_corridors
					).is_empty():
						mid_pier_blocks = true
						break
					s_probe += per_bay_w + pier_thick
			if not mid_pier_blocks:
				span_count = cand_spans

	# 1. Heavy masonry start & end abutments (strictly OUTSIDE clear underpass bays!)
	#    For any end that terminates over a passable vault corridor, construct an open twin-jamb
	#    vaulted arch portal straddling the corridor strictly outside its full clearance envelope!
	var bay_mid_ref: Vector3 = _sample_polyline_3d(bridge_pts, 0.5 * (clear_s0 + clear_s1))
	var bay_tang_ref: Vector2 = _sample_polyline_tangent_xz(bridge_pts, 0.5 * (clear_s0 + clear_s1))
	var bay_right_ref := Vector2(-bay_tang_ref.y, bay_tang_ref.x)

	for end_i: int in range(2):
		if abut_lens[end_i] <= 0.01:
			var cor: Dictionary = end_open_portal_cor[end_i]
			var end_pt: Vector3 = bridge_pts[0] if end_i == 0 else bridge_pts[bridge_pts.size() - 1]
			_build_open_twin_jamb_portal_support(
				st_road,
				st_trim,
				body,
				end_i,
				end_pt,
				cor,
				bay_mid_ref,
				bay_tang_ref,
				bay_right_ref,
				clear_span_total,
				width_m,
				foot_embed_y,
				deck_thick,
				stone_col,
				trim_col,
				dark_col,
				zone_mat_id,
				stats
			)
			continue

		var cur_abut_len: float = abut_lens[end_i]
		var s_a: float = 0.0 if end_i == 0 else maxf(total_len - cur_abut_len, total_len * 0.5)
		var s_b: float = cur_abut_len if end_i == 0 else total_len
		var sm: float = 0.5 * (s_a + s_b)
		var ap: Vector3 = _sample_polyline_3d(bridge_pts, sm)
		var tang2: Vector2 = _sample_polyline_tangent_xz(bridge_pts, sm)
		var abasis: Basis = SeedPlinthBuilder.basis_from_dir_xz(tang2)
		var ah: float = maxf(ap.y - foot_embed_y, 2.0)

		# Stepped wide abutment footing + battered stone body + impost cap
		var foot_h: float = minf(1.10, ah * 0.28)
		SeedPlinthBuilder.append_oriented_box(
			st_road,
			Transform3D(abasis, Vector3(ap.x, foot_embed_y + foot_h * 0.5, ap.z)),
			Vector3(width_m + 0.90, foot_h, cur_abut_len + 0.40),
			dark_col,
			Vector2(zone_mat_id, 0.0)
		)
		SeedPlinthBuilder.append_oriented_box(
			st_road,
			Transform3D(abasis, Vector3(ap.x, foot_embed_y + ah * 0.5, ap.z)),
			Vector3(width_m + 0.40, ah, cur_abut_len),
			stone_col.darkened(0.08),
			Vector2(zone_mat_id, 0.0)
		)
		SeedPlinthBuilder.append_oriented_box(
			st_trim,
			Transform3D(abasis, Vector3(ap.x, ap.y - 0.14, ap.z)),
			Vector3(width_m + 0.62, 0.28, cur_abut_len + 0.16),
			trim_col,
			Vector2(9.0, 0.50)
		)
		SeedPlinthBuilder.add_box_collider(
			body,
			"BridgeAbutmentCol_%d" % end_i,
			Transform3D(abasis, Vector3(ap.x, foot_embed_y + ah * 0.5, ap.z)),
			Vector3(width_m + 0.35, ah, cur_abut_len)
		)
		stats["collider_count"] = int(stats["collider_count"]) + 1
		stats["pier_count"] = int(stats["pier_count"]) + 1

	# 2. Intermediate piers (for multi-span stone viaducts) + Multi-Voussoir Vaulted Arch Bays!
	var bay_step: float = (clear_span_total - float(span_count - 1) * pier_thick) / float(span_count)
	var s_bay_cur: float = clear_s0
	for bi: int in range(span_count):
		var b_s0: float = s_bay_cur
		var b_s1: float = s_bay_cur + bay_step
		var b_sm: float = 0.5 * (b_s0 + b_s1)
		var bp0: Vector3 = _sample_polyline_3d(bridge_pts, b_s0)
		var bp1: Vector3 = _sample_polyline_3d(bridge_pts, b_s1)
		var bpm: Vector3 = _sample_polyline_3d(bridge_pts, b_sm)
		var tang2: Vector2 = _sample_polyline_tangent_xz(bridge_pts, b_sm)
		var right2 := Vector2(-tang2.y, tang2.x)
		var deck_basis: Basis = _slope_basis_from_segment(bp0, bp1)
		var horiz_basis: Basis = SeedPlinthBuilder.basis_from_dir_xz(tang2)

		var bay_min_deck_y: float = minf(bp0.y, bp1.y)
		var bay_soffit_y: float = bay_min_deck_y - deck_thick
		var bay_clear_h: float = maxf(bay_soffit_y - under_floor_y, min_required_h)

		if is_timber_canal:
			# Timber-truss canal bridge: heavy oak longitudinal girders + stone corbel brackets + planked deck!
			for side_sgn: float in [-1.0, 0.0, 1.0]:
				var gx: Vector2 = Vector2(bpm.x, bpm.z) + right2 * (side_sgn * (width_m * 0.38))
				SeedPlinthBuilder.append_oriented_box(
					st_timber,
					Transform3D(deck_basis, Vector3(gx.x, bpm.y - deck_thick * 0.55, gx.y)),
					Vector3(0.32, deck_thick * 0.72, bay_step + 0.50),
					timber_dark,
					Vector2(5.0, 0.0)
				)
			# Planked oak bridge roadway deck (strictly above bay_soffit_y!)
			var plank_n: int = clampi(int(round(bay_step / 0.55)), 6, 36)
			var plank_d: float = bay_step / float(plank_n)
			for pki: int in range(plank_n):
				var pkp: Vector3 = bp0.lerp(bp1, (float(pki) + 0.5) / float(plank_n))
				var pcol: Color = timber_col if (pki % 2 == 0) else timber_col.darkened(0.08)
				SeedPlinthBuilder.append_oriented_box(
					st_timber,
					Transform3D(deck_basis, pkp - Vector3(0.0, 0.10, 0.0)),
					Vector3(width_m, 0.20, plank_d - 0.02),
					pcol,
					Vector2(5.0, 0.0)
				)
			# Stone corbel knee-braces at abutment mouths (strictly hugging abutment ends!)
			for end_s: float in [-1.0, 1.0]:
				var cs: float = b_s0 + 0.55 if end_s < 0.0 else b_s1 - 0.55
				var cp: Vector3 = _sample_polyline_3d(bridge_pts, cs)
				SeedPlinthBuilder.append_oriented_box(
					st_trim,
					Transform3D(horiz_basis, Vector3(cp.x, cp.y - deck_thick - 0.22, cp.z)),
					Vector3(width_m - 0.30, 0.44, 0.90),
					trim_col,
					Vector2(9.0, 0.50)
				)
		else:
			# Vaulted Stone Bridge: true multi-voussoir stone arch ring + curved barrel-vault soffit + spandrel walls!
			var arch_ring_t: float = 0.58
			var arch_crown_y: float = bpm.y - deck_thick
			var max_arch_rise: float = minf(bay_step * 0.28, maxf(bay_clear_h - 3.20, 0.75))
			if is_harbor_nav:
				max_arch_rise = clampf((arch_crown_y - (under_floor_y + 8.5)) + 1.2, 1.0, 3.2)
			var arch_spring_y: float = maxf(under_floor_y + min_required_h * 0.68, arch_crown_y - maxf(max_arch_rise, 0.65))
			var arch_voussoirs: int = 11 if bay_step >= 10.0 else 9

			SeedPlinthBuilder.append_multi_voussoir_arch(
				st_road,
				st_trim,
				Vector2(bpm.x, bpm.z),
				tang2,
				right2,
				bay_step,
				arch_spring_y,
				arch_crown_y,
				arch_ring_t,
				width_m,
				arch_voussoirs,
				stone_col,
				trim_col,
				zone_mat_id
			)

			# Cambered stone bridge roadway deck & molded projecting cornice stringcourses
			SeedPlinthBuilder.append_oriented_box(
				st_road,
				Transform3D(deck_basis, bpm - Vector3(0.0, (deck_thick - arch_ring_t * 0.35) * 0.5, 0.0)),
				Vector3(width_m, maxf(deck_thick - arch_ring_t * 0.35, 0.55), bay_step + 0.35),
				stone_col.lightened(0.03),
				Vector2(zone_mat_id, 0.25)
			)
			for side_sgn: float in [-1.0, 1.0]:
				var corn_off: Vector2 = right2 * (side_sgn * (width_m * 0.5 + 0.08))
				SeedPlinthBuilder.append_oriented_box(
					st_trim,
					Transform3D(deck_basis, Vector3(bpm.x + corn_off.x, bpm.y - 0.14, bpm.z + corn_off.y)),
					Vector3(0.32, 0.26, bay_step + 0.45),
					trim_col.lightened(0.05),
					Vector2(9.0, 0.50)
				)

		# Safety Parapets & Crenellated Coping along BOTH sides of bridge deck (strictly ABOVE deck_y!)
		for side_sgn: float in [-1.0, 1.0]:
			var par_off: Vector2 = right2 * (side_sgn * (width_m * 0.5 - PARAPET_THICKNESS_M * 0.5))
			var par_ctr := Vector3(bpm.x + par_off.x, bpm.y + PARAPET_HEIGHT_M * 0.5, bpm.z + par_off.y)
			if is_timber_canal:
				# Timber handrail posts + double horizontal rails
				var post_n: int = clampi(int(round(bay_step / 2.2)), 3, 12)
				for pi2: int in range(post_n):
					var pp: Vector3 = bp0.lerp(bp1, float(pi2) / float(maxi(post_n - 1, 1)))
					SeedPlinthBuilder.append_oriented_box(
						st_timber,
						Transform3D(horiz_basis, Vector3(pp.x + par_off.x, pp.y + 0.52, pp.z + par_off.y)),
						Vector3(0.20, 1.04, 0.20),
						timber_dark,
						Vector2(5.0, 0.0)
					)
				SeedPlinthBuilder.append_oriented_box(
					st_timber,
					Transform3D(deck_basis, Vector3(bpm.x + par_off.x, bpm.y + 0.94, bpm.z + par_off.y)),
					Vector3(0.18, 0.14, bay_step + 0.40),
					timber_col,
					Vector2(5.0, 0.0)
				)
				SeedPlinthBuilder.append_oriented_box(
					st_timber,
					Transform3D(deck_basis, Vector3(bpm.x + par_off.x, bpm.y + 0.50, bpm.z + par_off.y)),
					Vector3(0.14, 0.12, bay_step + 0.40),
					timber_col,
					Vector2(5.0, 0.0)
				)
			else:
				SeedPlinthBuilder.append_oriented_box(
					st_road,
					Transform3D(deck_basis, par_ctr),
					Vector3(PARAPET_THICKNESS_M, PARAPET_HEIGHT_M, bay_step + 0.40),
					stone_col.lightened(0.04),
					Vector2(9.0, 0.50)
				)
				SeedPlinthBuilder.append_oriented_box(
					st_trim,
					Transform3D(deck_basis, par_ctr + Vector3(0.0, PARAPET_HEIGHT_M * 0.5 + 0.06, 0.0)),
					Vector3(PARAPET_THICKNESS_M + 0.14, 0.13, bay_step + 0.44),
					trim_col.lightened(0.05),
					Vector2(9.0, 0.50)
				)
				# Crenellated stone parapet merlons
				var mn: int = maxi(2, int(floor(bay_step / 2.2)))
				for mi: int in range(mn):
					var mp: Vector3 = bp0.lerp(bp1, (float(mi) + 0.5) / float(mn))
					SeedPlinthBuilder.append_oriented_box(
						st_trim,
						Transform3D(horiz_basis, Vector3(mp.x + par_off.x, mp.y + PARAPET_HEIGHT_M + 0.22, mp.z + par_off.y)),
						Vector3(PARAPET_THICKNESS_M + 0.06, 0.24, 0.78),
						trim_col,
						Vector2(9.0, 0.50)
					)
			SeedPlinthBuilder.add_box_collider(
				body,
				"BridgeParapetCol_B%02d_%s" % [bi, "R" if side_sgn > 0.0 else "L"],
				Transform3D(deck_basis, par_ctr),
				Vector3(PARAPET_THICKNESS_M, PARAPET_HEIGHT_M, bay_step + 0.20)
			)
			stats["collider_count"] = int(stats["collider_count"]) + 1

		# OPEN HOLLOW DECK COLLIDER: strictly confined to [deck_y - deck_thick, deck_y]!
		# Entire space [under_floor_y, deck_y - deck_thick] underneath is 100% OPEN AIR!
		var span_len_3d: float = bp0.distance_to(bp1)
		SeedPlinthBuilder.add_box_collider(
			body,
			"BridgeDeckCol_B%02d" % bi,
			Transform3D(deck_basis, bpm - Vector3(0.0, deck_thick * 0.5, 0.0)),
			Vector3(width_m, deck_thick, span_len_3d + 0.20)
		)
		stats["collider_count"] = int(stats["collider_count"]) + 1
		stats["arch_span_count"] = int(stats["arch_span_count"]) + 1

		# Record exact under-bridge hollow clearance envelope for SeedReliefProbe & tests!
		var clear_half_span: float = maxf(bay_step * 0.5 - 0.25, 1.5)
		var clear_half_w: float = width_m * 0.5
		underpasses_out.append({
			"id": pass_ref if (not pass_ref.is_empty() and span_count == 1) else "%s_bay_%02d" % [edge_id, bi],
			"kind": "under_bridge_passage",
			"bridge_edge_id": edge_id,
			"passage_ref": pass_ref,
			"center_xyz": [bpm.x, under_floor_y + bay_clear_h * 0.5, bpm.z],
			"bridge_axis_xz": [tang2.x, tang2.y],
			"passage_dir_xz": [right2.x, right2.y],
			"min_xyz": [
				bpm.x - absf(tang2.x) * clear_half_span - absf(right2.x) * clear_half_w,
				under_floor_y,
				bpm.z - absf(tang2.y) * clear_half_span - absf(right2.y) * clear_half_w,
			],
			"max_xyz": [
				bpm.x + absf(tang2.x) * clear_half_span + absf(right2.x) * clear_half_w,
				bay_soffit_y,
				bpm.z + absf(tang2.y) * clear_half_span + absf(right2.y) * clear_half_w,
			],
			"clear_width_m": bay_step,
			"clear_height_m": bay_clear_h,
			"bridge_width_m": width_m,
			"floor_y_m": under_floor_y,
			"soffit_y_m": bay_soffit_y,
			"deck_y_m": bpm.y,
			"deck_min_y_m": bay_min_deck_y,
			"navigable": is_harbor_nav,
			"passable": true,
		})

		s_bay_cur = b_s1

		# Intermediate pier between bays (strictly OUTSIDE both adjacent clear bays!)
		if bi + 1 < span_count:
			var p_sm: float = s_bay_cur + pier_thick * 0.5
			var pp: Vector3 = _sample_polyline_3d(bridge_pts, p_sm)
			var ptang2: Vector2 = _sample_polyline_tangent_xz(bridge_pts, p_sm)
			var pbasis: Basis = SeedPlinthBuilder.basis_from_dir_xz(ptang2)
			var ph: float = maxf(pp.y - foot_embed_y, 3.0)

			# Stepped cutwater pier footing + coursed pier shaft + impost cap
			SeedPlinthBuilder.append_oriented_box(
				st_road,
				Transform3D(pbasis, Vector3(pp.x, foot_embed_y + 0.65, pp.z)),
				Vector3(width_m + 1.10, 1.30, pier_thick + 0.48),
				dark_col,
				Vector2(zone_mat_id, 0.0)
			)
			SeedPlinthBuilder.append_oriented_box(
				st_road,
				Transform3D(pbasis, Vector3(pp.x, foot_embed_y + ph * 0.5, pp.z)),
				Vector3(width_m + 0.36, ph, pier_thick),
				stone_col.darkened(0.06),
				Vector2(zone_mat_id, 0.0)
			)
			SeedPlinthBuilder.append_oriented_box(
				st_trim,
				Transform3D(pbasis, Vector3(pp.x, pp.y - deck_thick - 0.18, pp.z)),
				Vector3(width_m + 0.58, 0.34, pier_thick + 0.30),
				trim_col,
				Vector2(9.0, 0.50)
			)
			SeedPlinthBuilder.add_box_collider(
				body,
				"BridgeMidPierCol_%02d" % bi,
				Transform3D(pbasis, Vector3(pp.x, foot_embed_y + ph * 0.5, pp.z)),
				Vector3(width_m + 0.30, ph, pier_thick)
			)
			stats["collider_count"] = int(stats["collider_count"]) + 1
			stats["pier_count"] = int(stats["pier_count"]) + 1
			s_bay_cur += pier_thick

	# Optional real MC-05 stone bridge accent hydration when baked GLB exists in catalog
	if hydrator != null and not is_timber_canal:
		var mid_p: Vector3 = _sample_polyline_3d(waypoints, total_len * 0.5)
		var mtang: Vector2 = _sample_polyline_tangent_xz(waypoints, total_len * 0.5)
		var acc: Node3D = SeedPlinthBuilder.try_hydrate_real_mc_module(
			hydrator,
			"mc05_three_arch_stone_bridge",
			node,
			Transform3D(SeedPlinthBuilder.basis_from_dir_xz(mtang), Vector3(mid_p.x, under_floor_y, mid_p.z)),
			{"node_name": "MC05BridgeAccent_%s" % edge_id, "collision": false}
		)
		if acc != null:
			acc.set_meta("relief_category", "bridge")
			stats["mc_accents_hydrated"] = int(stats["mc_accents_hydrated"]) + 1


static func _build_open_twin_jamb_portal_support(
	st_road: SurfaceTool,
	st_trim: SurfaceTool,
	body: StaticBody3D,
	end_i: int,
	end_pt: Vector3,
	cor: Dictionary,
	bay_mid_ref: Vector3,
	bay_tang_ref: Vector2,
	bay_right_ref: Vector2,
	clear_span_total: float,
	width_m: float,
	foot_embed_y: float,
	deck_thick: float,
	stone_col: Color,
	trim_col: Color,
	dark_col: Color,
	zone_mat_id: float,
	stats: Dictionary
) -> void:
	# Builds an open twin-jamb vaulted portal frame supporting a bridge end whose endpoint sits
	# directly over a passable vault corridor. Both solid masonry jamb piers are placed strictly
	# OUTSIDE the full passage clearance box AND strictly OUTSIDE the bridge bay clear OBB!
	var p_dir: Vector2 = cor.get("dir2", Vector2(1.0, 0.0)) as Vector2
	var p_perp: Vector2 = cor.get("perp2", Vector2(0.0, 1.0)) as Vector2
	var cor_hw: float = maxf(float(cor.get("half_width", 4.0)), 4.0)
	var cor_floor_y: float = float(cor.get("floor_y", foot_embed_y + 1.2))
	var cor_clear_h: float = maxf(float(cor.get("clear_height_m", 4.5)), 4.5)
	var proj_xz: Vector2 = _closest_point_on_polyline_xz(Vector2(end_pt.x, end_pt.z), cor.get("pts2", []) as Array)

	var jamb_along: float = 1.80
	var jamb_thick: float = 1.60
	var jamb_off: float = cor_hw + jamb_thick * 0.5 + 0.35
	var p_basis: Basis = SeedPlinthBuilder.basis_from_dir_xz(p_dir)
	var ah: float = maxf(end_pt.y - foot_embed_y, 2.5)
	var foot_h: float = minf(1.05, ah * 0.25)

	# Keep both jambs strictly outside the bridge bay clear OBB probe as well as the vault corridor
	var bay_mid_xz := Vector2(bay_mid_ref.x, bay_mid_ref.z)
	var bay_half_l: float = clear_span_total * 0.5 + 0.40
	var bay_half_w: float = width_m * 0.5 + 0.65
	var jamb_diag_r: float = Vector2(jamb_along * 0.5, jamb_thick * 0.5).length() + 0.25

	var jamb_centers: Array[Vector2] = []
	for side_sgn: float in [-1.0, 1.0]:
		var jc: Vector2 = proj_xz + p_perp * (side_sgn * jamb_off)
		# Shift outward along corridor tangent away from bay center if candidate overlaps bay OBB
		var rel: Vector2 = jc - bay_mid_xz
		var al_t: float = absf(rel.dot(bay_tang_ref))
		var al_r: float = absf(rel.dot(bay_right_ref))
		if al_t < bay_half_l + jamb_diag_r and al_r < bay_half_w + jamb_diag_r:
			var push_dir: Vector2 = p_dir if (p_dir.dot(bay_tang_ref) >= 0.0) else -p_dir
			for _step: int in range(16):
				jc += push_dir * 0.55
				rel = jc - bay_mid_xz
				if absf(rel.dot(bay_tang_ref)) >= bay_half_l + jamb_diag_r or absf(rel.dot(bay_right_ref)) >= bay_half_w + jamb_diag_r:
					break
		jamb_centers.append(jc)

		SeedPlinthBuilder.append_oriented_box(
			st_road,
			Transform3D(p_basis, Vector3(jc.x, foot_embed_y + foot_h * 0.5, jc.y)),
			Vector3(jamb_thick + 0.42, foot_h, jamb_along + 0.42),
			dark_col,
			Vector2(zone_mat_id, 0.0)
		)
		SeedPlinthBuilder.append_oriented_box(
			st_road,
			Transform3D(p_basis, Vector3(jc.x, foot_embed_y + ah * 0.5, jc.y)),
			Vector3(jamb_thick, ah, jamb_along),
			stone_col.darkened(0.08),
			Vector2(zone_mat_id, 0.0)
		)
		SeedPlinthBuilder.append_oriented_box(
			st_trim,
			Transform3D(p_basis, Vector3(jc.x, end_pt.y - 0.14, jc.y)),
			Vector3(jamb_thick + 0.24, 0.28, jamb_along + 0.24),
			trim_col,
			Vector2(9.0, 0.50)
		)
		SeedPlinthBuilder.add_box_collider(
			body,
			"BridgePortalJambCol_%d_%s" % [end_i, "N" if side_sgn < 0.0 else "S"],
			Transform3D(p_basis, Vector3(jc.x, foot_embed_y + ah * 0.5, jc.y)),
			Vector3(jamb_thick, ah, jamb_along)
		)
		stats["collider_count"] = int(stats["collider_count"]) + 1
		stats["pier_count"] = int(stats["pier_count"]) + 1

	# Overhead dressed-stone portal relieving beam & voussoir arch strictly ABOVE the open tunnel ceiling!
	if jamb_centers.size() == 2:
		var span_vec: Vector2 = jamb_centers[1] - jamb_centers[0]
		var span_len: float = span_vec.length()
		if span_len >= 4.0:
			var span_dir: Vector2 = span_vec / span_len
			var span_right := Vector2(-span_dir.y, span_dir.x)
			var span_mid: Vector2 = 0.5 * (jamb_centers[0] + jamb_centers[1])
			var beam_thick_y: float = clampf(deck_thick, 0.65, 1.15)
			var lintel_soffit_y: float = maxf(end_pt.y - beam_thick_y, cor_floor_y + cor_clear_h + 0.50)
			var lintel_h: float = maxf(end_pt.y - lintel_soffit_y, 0.55)
			var span_basis: Basis = SeedPlinthBuilder.basis_from_dir_xz(span_dir)
			SeedPlinthBuilder.append_oriented_box(
				st_trim,
				Transform3D(span_basis, Vector3(span_mid.x, end_pt.y - lintel_h * 0.5, span_mid.y)),
				Vector3(jamb_along + 0.30, lintel_h, span_len + jamb_thick * 0.4),
				trim_col,
				Vector2(9.0, 0.50)
			)
			# Decorative multi-voussoir portal arch strictly above corridor ceiling
			var portal_crown_y: float = lintel_soffit_y
			var portal_spring_y: float = maxf(cor_floor_y + cor_clear_h + 0.10, portal_crown_y - 1.15)
			if portal_crown_y > portal_spring_y + 0.15:
				SeedPlinthBuilder.append_multi_voussoir_arch(
					st_road,
					st_trim,
					span_mid,
					span_dir,
					span_right,
					maxf(span_len - jamb_thick, 4.5),
					portal_spring_y,
					portal_crown_y,
					0.48,
					jamb_along,
					9,
					stone_col,
					trim_col,
					zone_mat_id
				)
			SeedPlinthBuilder.add_box_collider(
				body,
				"BridgePortalLintelCol_%d" % end_i,
				Transform3D(span_basis, Vector3(span_mid.x, end_pt.y - lintel_h * 0.5, span_mid.y)),
				Vector3(jamb_along, lintel_h, span_len)
			)
			stats["collider_count"] = int(stats["collider_count"]) + 1


static func _collect_passage_corridors(
	edge_dict: Dictionary,
	passages_by_id: Dictionary,
	context: Dictionary,
	lower_edges: Array
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var seen: Dictionary = {}

	var raw_list: Array = []
	for pid_v: Variant in passages_by_id.keys():
		if passages_by_id[pid_v] is Dictionary:
			raw_list.append(passages_by_id[pid_v])
	for alt_k: String in ["underpass_zones", "vaulted_passageways", "passageways"]:
		var cv: Variant = context.get(alt_k, null)
		if cv is Array:
			for it: Variant in (cv as Array):
				if it is Dictionary:
					raw_list.append(it)
		var ev: Variant = edge_dict.get(alt_k, null)
		if ev is Array:
			for it2: Variant in (ev as Array):
				if it2 is Dictionary:
					raw_list.append(it2)

	for p_raw: Variant in raw_list:
		var pd: Dictionary = p_raw as Dictionary
		var pid: String = str(pd.get("id", ""))
		if not pid.is_empty() and seen.has(pid):
			continue
		var cl_raw: Variant = pd.get("centerlineXYZ", pd.get("centerline_xyz", pd.get("waypoints", [])))
		var pts2: Array[Vector2] = []
		if cl_raw is Array:
			for pt_raw: Variant in (cl_raw as Array):
				var p3: Vector3 = SeedPlinthBuilder.parse_xyz_point(pt_raw, false)
				pts2.append(Vector2(p3.x, p3.z))
		if pts2.size() < 2:
			continue
		var d2: Vector2 = pts2[pts2.size() - 1] - pts2[0]
		if d2.length_squared() < 1e-4:
			continue
		d2 = d2.normalized()
		var perp2 := Vector2(-d2.y, d2.x)
		var cw: float = maxf(float(pd.get("clearWidthM", pd.get("clear_width_m", 6.0))), 4.5)
		var ch: float = maxf(float(pd.get("clearHeightM", pd.get("clear_height_m", 4.5))), 4.2)
		var fy: float = float(pd.get("walkableFloorYM", pd.get("floor_y_m", 0.0)))
		var uy: float = float(pd.get("upperDeckYM", pd.get("upper_deck_y_m", fy + ch + 2.5)))
		var ceil_y: float = maxf(fy + ch + 0.5, uy - 1.5)
		out.append({
			"id": pid,
			"pts2": pts2,
			"dir2": d2,
			"perp2": perp2,
			"clear_width_m": cw,
			"clear_height_m": ch,
			"half_width": cw * 0.5 + 1.0,
			"floor_y": fy,
			"ceil_y": ceil_y,
			"upper_deck_y": uy,
		})
		if not pid.is_empty():
			seen[pid] = true

	# Also synthesize clearance corridors for explicit lower vaulted_passage edges when plan passages weren't supplied
	for le_raw: Variant in lower_edges:
		if not (le_raw is Dictionary):
			continue
		var le: Dictionary = le_raw as Dictionary
		var lid: String = str(le.get("id", ""))
		var low_lid: String = lid.to_lower()
		var lkind: String = str(le.get("kind", "")).to_lower()
		if lkind != "vaulted_passage" and not low_lid.contains("vaulted_passage"):
			continue
		var wps: Array = le.get("waypoints", []) as Array
		if wps.size() < 2:
			continue
		var pts2: Array[Vector2] = []
		var fy_sum: float = 0.0
		for wp_v: Variant in wps:
			var p3: Vector3 = wp_v as Vector3
			pts2.append(Vector2(p3.x, p3.z))
			fy_sum += p3.y
		var fy_avg: float = fy_sum / float(wps.size())
		# Skip if already covered by an explicit passage corridor at the same centerline
		var mid2: Vector2 = 0.5 * (pts2[0] + pts2[pts2.size() - 1])
		var dup: bool = false
		for existing: Dictionary in out:
			if absf(float(existing["floor_y"]) - fy_avg) <= 2.0 and _dist_point_to_polyline_xz(mid2, existing["pts2"] as Array) <= 2.5:
				dup = true
				break
		if dup:
			continue
		var d2: Vector2 = (pts2[pts2.size() - 1] - pts2[0])
		if d2.length_squared() < 1e-4:
			continue
		d2 = d2.normalized()
		out.append({
			"id": lid,
			"pts2": pts2,
			"dir2": d2,
			"perp2": Vector2(-d2.y, d2.x),
			"clear_width_m": 6.0,
			"clear_height_m": 4.5,
			"half_width": 4.0,
			"floor_y": fy_avg,
			"ceil_y": fy_avg + 6.5,
			"upper_deck_y": fy_avg + 8.0,
		})
	return out


static func _match_bridge_passage_corridor(
	waypoints: Array[Vector3],
	width_m: float,
	passage_corridors: Array[Dictionary]
) -> Dictionary:
	var best: Dictionary = {}
	var best_d: float = INF
	var mid_y: float = 0.5 * (waypoints[0].y + waypoints[waypoints.size() - 1].y)
	for cor: Dictionary in passage_corridors:
		var fy: float = float(cor["floor_y"])
		if mid_y - fy < 2.4 or mid_y - fy > 14.0:
			continue
		var pts2: Array = cor["pts2"] as Array
		var min_d: float = INF
		var total_l: float = _polyline_horiz_length(waypoints)
		for k: int in range(9):
			var sp: Vector3 = _sample_polyline_3d(waypoints, total_l * (float(k) / 8.0))
			min_d = minf(min_d, _dist_point_to_polyline_xz(Vector2(sp.x, sp.z), pts2))
		if min_d <= float(cor["half_width"]) + width_m * 0.5 and min_d < best_d:
			best_d = min_d
			best = cor
	return best


static func _find_overlapping_passage_corridor(
	center_xz: Vector2,
	tang2: Vector2,
	half_w: float,
	half_l: float,
	y_min: float,
	y_max: float,
	passage_corridors: Array[Dictionary]
) -> Dictionary:
	var right2 := Vector2(-tang2.y, tang2.x)
	var sample_pts: Array[Vector2] = [
		center_xz,
		center_xz + right2 * half_w + tang2 * half_l,
		center_xz + right2 * half_w - tang2 * half_l,
		center_xz - right2 * half_w + tang2 * half_l,
		center_xz - right2 * half_w - tang2 * half_l,
		center_xz + right2 * half_w,
		center_xz - right2 * half_w,
		center_xz + tang2 * half_l,
		center_xz - tang2 * half_l,
	]
	for cor: Dictionary in passage_corridors:
		var fy: float = float(cor["floor_y"])
		var cy: float = float(cor["ceil_y"])
		if y_max <= fy + 0.25 or y_min >= cy:
			continue
		var pts2: Array = cor["pts2"] as Array
		var hw: float = float(cor["half_width"])
		# Extend passage endpoints by 4.0m along dir2 so portal approaches also stay clear!
		var ext_pts: Array[Vector2] = []
		var d2: Vector2 = cor["dir2"] as Vector2
		if pts2.size() >= 2:
			ext_pts.append((pts2[0] as Vector2) - d2 * 4.0)
			for p_v: Variant in pts2:
				ext_pts.append(p_v as Vector2)
			ext_pts.append((pts2[pts2.size() - 1] as Vector2) + d2 * 4.0)
		else:
			continue
		for sp: Vector2 in sample_pts:
			if _dist_point_to_polyline_xz(sp, ext_pts) < hw:
				return cor
	return {}


static func _dist_point_to_polyline_xz(p: Vector2, pts: Array) -> float:
	var best: float = INF
	for i: int in range(pts.size() - 1):
		var a: Vector2 = pts[i] as Vector2
		var b: Vector2 = pts[i + 1] as Vector2
		var ab: Vector2 = b - a
		var lsq: float = ab.length_squared()
		var t: float = 0.0 if lsq < 1e-8 else clampf((p - a).dot(ab) / lsq, 0.0, 1.0)
		best = minf(best, p.distance_to(a + ab * t))
	return best


static func _closest_point_on_polyline_xz(p: Vector2, pts: Array) -> Vector2:
	if pts.is_empty():
		return p
	var best_pt: Vector2 = pts[0] as Vector2
	var best_d: float = INF
	for i: int in range(pts.size() - 1):
		var a: Vector2 = pts[i] as Vector2
		var b: Vector2 = pts[i + 1] as Vector2
		var ab: Vector2 = b - a
		var lsq: float = ab.length_squared()
		var t: float = 0.0 if lsq < 1e-8 else clampf((p - a).dot(ab) / lsq, 0.0, 1.0)
		var q: Vector2 = a + ab * t
		var d: float = p.distance_to(q)
		if d < best_d:
			best_d = d
			best_pt = q
	return best_pt


# ============================================================================
# Cambered Cobble Cross-Section & Walkable ConcavePolygon Collider Helpers
# ============================================================================

static func _append_cambered_road_strip(
	st_road: SurfaceTool,
	st_trim: SurfaceTool,
	st_iron: SurfaceTool,
	col_faces: PackedVector3Array,
	p0: Vector3,
	p1: Vector3,
	carriageway_w: float,
	crown_h: float,
	curb_w: float,
	curb_h: float,
	gutter_w: float,
	sidewalk_w: float,
	has_center_runner: bool,
	has_storm_grate: bool,
	road_col: Color,
	runner_col: Color,
	curb_col: Color,
	walk_col: Color,
	zone_mat_id: float,
	greenbelt_w: float = 0.0,
	frontage_w: float = 0.0,
	has_tree_pit: bool = false
) -> void:
	var hdelta := Vector2(p1.x - p0.x, p1.z - p0.z)
	var hlen: float = hdelta.length()
	if hlen < 0.05:
		return
	var f2: Vector2 = hdelta / hlen
	var r2 := Vector2(-f2.y, f2.x)
	var r3 := Vector3(r2.x, 0.0, r2.y)
	var road_uv := Vector2(zone_mat_id, 0.16)
	var gutter_col: Color = road_col.darkened(0.20)
	var sub_col: Color = road_col.darkened(0.28)
	var green_col := Color(0.32, 0.42, 0.26, 1.0)
	var frontage_col: Color = walk_col.lightened(0.07)

	var half_cw: float = carriageway_w * 0.5
	var gutter_out: float = half_cw + gutter_w
	var curb_out: float = gutter_out + curb_w
	var walk_out: float = curb_out + sidewalk_w
	var green_out: float = walk_out + greenbelt_w
	var front_out: float = green_out + frontage_w

	# Cambered carriageway: 2 sloped halves (left gutter -> center crown -> right gutter)
	var c0: Vector3 = p0 + Vector3(0.0, crown_h, 0.0)
	var c1: Vector3 = p1 + Vector3(0.0, crown_h, 0.0)
	var l0: Vector3 = p0 - r3 * half_cw
	var l1: Vector3 = p1 - r3 * half_cw
	var r0: Vector3 = p0 + r3 * half_cw
	var r1: Vector3 = p1 + r3 * half_cw

	var n_left: Vector3 = (Vector3.UP - r3 * (crown_h / maxf(half_cw, 0.5))).normalized()
	var n_right: Vector3 = (Vector3.UP + r3 * (crown_h / maxf(half_cw, 0.5))).normalized()

	var crown_uv := Vector2(zone_mat_id, 0.38)
	SeedPlinthBuilder.emit_quad_oriented(st_road, l0, c0, c1, l1, n_left, road_col, road_uv, Vector4(road_uv.y, crown_uv.y, crown_uv.y, road_uv.y))
	SeedPlinthBuilder.emit_quad_oriented(st_road, c0, r0, r1, c1, n_right, road_col, road_uv, Vector4(crown_uv.y, road_uv.y, road_uv.y, crown_uv.y))

	# Bottom soffit & embedded sub-base skirt so road never floats on hillside slopes!
	var b_l0: Vector3 = p0 - r3 * front_out - Vector3(0.0, ROAD_SUBBASE_EMBED_M, 0.0)
	var b_l1: Vector3 = p1 - r3 * front_out - Vector3(0.0, ROAD_SUBBASE_EMBED_M, 0.0)
	var b_r0: Vector3 = p0 + r3 * front_out - Vector3(0.0, ROAD_SUBBASE_EMBED_M, 0.0)
	var b_r1: Vector3 = p1 + r3 * front_out - Vector3(0.0, ROAD_SUBBASE_EMBED_M, 0.0)
	SeedPlinthBuilder.emit_quad_oriented(st_road, b_l0, b_l1, b_r1, b_r0, Vector3.DOWN, sub_col, Vector2(zone_mat_id, 0.0))

	# Append exact walkable cambered carriageway triangles to ConcavePolygonShape3D faces
	_push_quad_faces(col_faces, l0, c0, c1, l1)
	_push_quad_faces(col_faces, c0, r0, r1, c1)

	# Optional ceremonial center stone runner band (MainAxis)
	if has_center_runner:
		var run_hw: float = minf(1.35, carriageway_w * 0.16)
		var rl0: Vector3 = c0 - r3 * run_hw + Vector3(0.0, 0.008, 0.0)
		var rr0: Vector3 = c0 + r3 * run_hw + Vector3(0.0, 0.008, 0.0)
		var rr1: Vector3 = c1 + r3 * run_hw + Vector3(0.0, 0.008, 0.0)
		var rl1: Vector3 = c1 - r3 * run_hw + Vector3(0.0, 0.008, 0.0)
		SeedPlinthBuilder.emit_quad_oriented(st_trim, rl0, rr0, rr1, rl1, Vector3.UP, runner_col, Vector2(9.0, 0.50))

	# Both flanks: recessed cobble gutter + raised granite curbstone + sidewalk + greenbelt/tree-pit + frontage apron
	var s_basis: Basis = _slope_basis_from_segment(p0, p1)
	var pm: Vector3 = (p0 + p1) * 0.5
	var seg_3d_len: float = p0.distance_to(p1) + 0.04

	for sgn: float in [-1.0, 1.0]:
		var g_in0: Vector3 = p0 + r3 * (sgn * half_cw)
		var g_in1: Vector3 = p1 + r3 * (sgn * half_cw)
		var g_out0: Vector3 = p0 + r3 * (sgn * gutter_out) - Vector3(0.0, 0.035, 0.0)
		var g_out1: Vector3 = p1 + r3 * (sgn * gutter_out) - Vector3(0.0, 0.035, 0.0)
		if sgn > 0.0:
			SeedPlinthBuilder.emit_quad_oriented(st_road, g_in0, g_out0, g_out1, g_in1, Vector3.UP, gutter_col, road_uv)
			_push_quad_faces(col_faces, g_in0, g_out0, g_out1, g_in1)
		else:
			SeedPlinthBuilder.emit_quad_oriented(st_road, g_out0, g_in0, g_in1, g_out1, Vector3.UP, gutter_col, road_uv)
			_push_quad_faces(col_faces, g_out0, g_in0, g_in1, g_out1)

		# Raised granite curbstone (with embedded sub-base down to -ROAD_SUBBASE_EMBED_M)
		var curb_mid_off: float = sgn * (gutter_out + curb_w * 0.5)
		var curb_total_h: float = curb_h + ROAD_SUBBASE_EMBED_M
		var curb_ctr: Vector3 = pm + r3 * curb_mid_off + Vector3(0.0, curb_h - curb_total_h * 0.5, 0.0)
		SeedPlinthBuilder.append_oriented_box(
			st_trim,
			Transform3D(s_basis, curb_ctr),
			Vector3(curb_w, curb_total_h, seg_3d_len),
			curb_col,
			Vector2(9.0, 0.50)
		)
		# Walkable curb top face in collider
		var ct_in0: Vector3 = p0 + r3 * (sgn * gutter_out) + Vector3(0.0, curb_h, 0.0)
		var ct_in1: Vector3 = p1 + r3 * (sgn * gutter_out) + Vector3(0.0, curb_h, 0.0)
		var ct_out0: Vector3 = p0 + r3 * (sgn * curb_out) + Vector3(0.0, curb_h, 0.0)
		var ct_out1: Vector3 = p1 + r3 * (sgn * curb_out) + Vector3(0.0, curb_h, 0.0)
		if sgn > 0.0:
			_push_quad_faces(col_faces, ct_in0, ct_out0, ct_out1, ct_in1)
		else:
			_push_quad_faces(col_faces, ct_out0, ct_in0, ct_in1, ct_out1)

		# Raised pedestrian sidewalk band (SurfaceZone::Sidewalk)
		if sidewalk_w > 0.05:
			var sw_mid_off: float = sgn * (curb_out + sidewalk_w * 0.5)
			var sw_total_h: float = curb_h + ROAD_SUBBASE_EMBED_M
			var sw_ctr: Vector3 = pm + r3 * sw_mid_off + Vector3(0.0, curb_h - sw_total_h * 0.5, 0.0)
			SeedPlinthBuilder.append_oriented_box(
				st_road,
				Transform3D(s_basis, sw_ctr),
				Vector3(sidewalk_w, sw_total_h, seg_3d_len),
				walk_col,
				Vector2(zone_mat_id, 0.50)
			)
			var sw_in0: Vector3 = p0 + r3 * (sgn * curb_out) + Vector3(0.0, curb_h, 0.0)
			var sw_in1: Vector3 = p1 + r3 * (sgn * curb_out) + Vector3(0.0, curb_h, 0.0)
			var sw_out0: Vector3 = p0 + r3 * (sgn * walk_out) + Vector3(0.0, curb_h, 0.0)
			var sw_out1: Vector3 = p1 + r3 * (sgn * walk_out) + Vector3(0.0, curb_h, 0.0)
			if sgn > 0.0:
				_push_quad_faces(col_faces, sw_in0, sw_out0, sw_out1, sw_in1)
			else:
				_push_quad_faces(col_faces, sw_out0, sw_in0, sw_in1, sw_out1)

		# Optional boulevard greenbelt / tree-pit furniture strip (SurfaceZone::Greenbelt / TreePit)
		if greenbelt_w > 0.05:
			var gb_mid_off: float = sgn * (walk_out + greenbelt_w * 0.5)
			var gb_top_y: float = curb_h - 0.035
			var gb_total_h: float = gb_top_y + ROAD_SUBBASE_EMBED_M
			var gb_ctr: Vector3 = pm + r3 * gb_mid_off + Vector3(0.0, gb_top_y - gb_total_h * 0.5, 0.0)
			SeedPlinthBuilder.append_oriented_box(
				st_road,
				Transform3D(s_basis, gb_ctr),
				Vector3(greenbelt_w, gb_total_h, seg_3d_len),
				green_col,
				Vector2(zone_mat_id, 0.72)
			)
			if has_tree_pit and hlen >= 1.4:
				# Raised dressed-stone rim framing a recessed tree pit
				SeedPlinthBuilder.append_oriented_box(
					st_trim,
					Transform3D(s_basis, pm + r3 * gb_mid_off + Vector3(0.0, curb_h + 0.015, 0.0)),
					Vector3(minf(greenbelt_w * 0.92, 1.05), 0.05, minf(hlen * 0.45, 1.15)),
					curb_col.lightened(0.05),
					Vector2(9.0, 0.50)
				)
			var gb_in0: Vector3 = p0 + r3 * (sgn * walk_out) + Vector3(0.0, curb_h, 0.0)
			var gb_in1: Vector3 = p1 + r3 * (sgn * walk_out) + Vector3(0.0, curb_h, 0.0)
			var gb_out0: Vector3 = p0 + r3 * (sgn * green_out) + Vector3(0.0, curb_h, 0.0)
			var gb_out1: Vector3 = p1 + r3 * (sgn * green_out) + Vector3(0.0, curb_h, 0.0)
			if sgn > 0.0:
				_push_quad_faces(col_faces, gb_in0, gb_out0, gb_out1, gb_in1)
			else:
				_push_quad_faces(col_faces, gb_out0, gb_in0, gb_in1, gb_out1)

		# Building frontage / shop display apron band (SurfaceZone::Frontage)
		if frontage_w > 0.05:
			var fr_mid_off: float = sgn * (green_out + frontage_w * 0.5)
			var fr_top_y: float = curb_h + 0.015
			var fr_total_h: float = fr_top_y + ROAD_SUBBASE_EMBED_M
			var fr_ctr: Vector3 = pm + r3 * fr_mid_off + Vector3(0.0, fr_top_y - fr_total_h * 0.5, 0.0)
			SeedPlinthBuilder.append_oriented_box(
				st_trim,
				Transform3D(s_basis, fr_ctr),
				Vector3(frontage_w, fr_total_h, seg_3d_len),
				frontage_col,
				Vector2(9.0, 0.62)
			)
			var fr_in0: Vector3 = p0 + r3 * (sgn * green_out) + Vector3(0.0, fr_top_y, 0.0)
			var fr_in1: Vector3 = p1 + r3 * (sgn * green_out) + Vector3(0.0, fr_top_y, 0.0)
			var fr_out0: Vector3 = p0 + r3 * (sgn * front_out) + Vector3(0.0, fr_top_y, 0.0)
			var fr_out1: Vector3 = p1 + r3 * (sgn * front_out) + Vector3(0.0, fr_top_y, 0.0)
			if sgn > 0.0:
				_push_quad_faces(col_faces, fr_in0, fr_out0, fr_out1, fr_in1)
			else:
				_push_quad_faces(col_faces, fr_out0, fr_in0, fr_in1, fr_out1)

		# Cast-iron storm drainage grate recessed inside side gutter
		if has_storm_grate and hlen >= 1.2:
			var gr_off: float = sgn * (half_cw + gutter_w * 0.5)
			SeedPlinthBuilder.append_oriented_box(
				st_iron,
				Transform3D(s_basis, pm + r3 * gr_off - Vector3(0.0, 0.012, 0.0)),
				Vector3(gutter_w * 0.82, 0.04, 0.72),
				Color(0.18, 0.19, 0.21, 1.0),
				Vector2(10.0, 1.0)
			)


static func _push_quad_faces(faces: PackedVector3Array, a: Vector3, b: Vector3, c: Vector3, d: Vector3) -> void:
	# Clockwise front-face winding consistent with Godot 4 ConcavePolygonShape3D
	faces.append(a)
	faces.append(c)
	faces.append(b)
	faces.append(a)
	faces.append(d)
	faces.append(c)


static func _attach_concave_road_collider(
	body: StaticBody3D,
	col_name: String,
	faces: PackedVector3Array,
	stats: Dictionary
) -> void:
	if faces.size() < 3:
		return
	var cs := CollisionShape3D.new()
	cs.name = SeedPlinthBuilder.sanitize_node_name(col_name)
	var shape := ConcavePolygonShape3D.new()
	shape.set_faces(faces)
	cs.shape = shape
	body.add_child(cs)
	stats["collider_count"] = int(stats["collider_count"]) + 1


# ============================================================================
# StreetGraph Parsing, Polyline Sampling & Classification Helpers
# ============================================================================

static func normalize_street_kind(raw: Variant, grade: float, edge_id: String, layer: int) -> String:
	var s: String = str(raw).strip_edges().to_lower()
	match s:
		"main_axis", "mainaxis", "main_spine":
			return "main_axis"
		"normal_street", "normalstreet", "cobble_street", "vaulted_passage", "rock_arch_trail":
			return "normal_street"
		"steep_street", "steepstreet":
			return "steep_street"
		"stair_street", "stairstreet", "pedestrian_stair", "switchback_stair":
			return "stair_street"
		"switchback_bridge", "switchbackbridge", "bridge", "viaduct":
			return "switchback_bridge"
		_:
			var lid: String = edge_id.to_lower()
			if layer > 0 or lid.contains("bridge") or lid.contains("viaduct") or grade > 0.50:
				return "switchback_bridge"
			if grade > 0.15:
				return "stair_street"
			if grade > 0.08:
				return "steep_street"
			return "normal_street"


static func _detect_elevated_bridge(
	edge_dict: Dictionary,
	kind: String,
	edge_id: String,
	layer: int,
	waypoints: Array[Vector3],
	passages_by_id: Dictionary,
	lower_edges: Array
) -> bool:
	var lid: String = edge_id.to_lower()
	if lid.contains("rock_arch_roof") or lid.contains("rock_arch_under"):
		return false
	if layer > 0:
		return true
	var raw_kind: String = str(edge_dict.get("kind", "")).strip_edges().to_lower()
	if raw_kind == "bridge" or raw_kind == "viaduct" or raw_kind == "overpass":
		return true
	var pass_ref: String = str(edge_dict.get("passageway_ref", edge_dict.get("passagewayRef", "")))
	if not pass_ref.is_empty() and passages_by_id.has(pass_ref):
		var pd: Dictionary = passages_by_id[pass_ref] as Dictionary
		var pkind: String = str(pd.get("kind", "")).to_lower()
		var upper_y: float = float(pd.get("upperDeckYM", -9999.0))
		var mid_y: float = 0.5 * (waypoints[0].y + waypoints[waypoints.size() - 1].y)
		if (pkind == "under_bridge_arch" or pkind == "vaulted_passageway") and absf(mid_y - upper_y) <= 2.5:
			return true
	if kind == "switchback_bridge":
		if edge_dict.has("under_floor_y_m"):
			var mid_y2: float = 0.5 * (waypoints[0].y + waypoints[waypoints.size() - 1].y)
			if mid_y2 - float(edge_dict["under_floor_y_m"]) >= 2.4:
				return true
		var cy: float = _find_crossing_lower_street_y(waypoints, lower_edges)
		if not is_nan(cy):
			var mid_y3: float = 0.5 * (waypoints[0].y + waypoints[waypoints.size() - 1].y)
			if mid_y3 - cy >= 2.4:
				return true
		if lid.contains("viaduct") or lid.contains("overpass"):
			return true
	return false


static func _index_street_nodes(raw_nodes: Array) -> Dictionary:
	var map: Dictionary = {}
	for n_raw: Variant in raw_nodes:
		if not (n_raw is Dictionary):
			continue
		var nd: Dictionary = n_raw as Dictionary
		var nid: String = str(nd.get("id", ""))
		if nid.is_empty():
			continue
		var pos: Vector3 = Vector3.ZERO
		if nd.has("position_q"):
			pos = SeedPlinthBuilder.parse_xyz_point(nd["position_q"], true)
		elif nd.has("position_xyz"):
			pos = SeedPlinthBuilder.parse_xyz_point(nd["position_xyz"], false)
		elif nd.has("posXYZ"):
			pos = SeedPlinthBuilder.parse_xyz_point(nd["posXYZ"], false)
		map[nid] = {
			"id": nid,
			"pos": pos,
			"layer": int(nd.get("layer", 0)),
		}
	return map


static func _index_passages(raw_passages: Array) -> Dictionary:
	var map: Dictionary = {}
	for p_raw: Variant in raw_passages:
		if p_raw is Dictionary:
			var pd: Dictionary = p_raw as Dictionary
			var pid: String = str(pd.get("id", ""))
			if not pid.is_empty():
				map[pid] = pd
	return map


static func _collect_lower_layer_edges(raw_edges: Array, nodes_by_id: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for e_raw: Variant in raw_edges:
		if not (e_raw is Dictionary):
			continue
		var ed: Dictionary = e_raw as Dictionary
		if int(ed.get("layer", 0)) > 0:
			continue
		var wps: Array[Vector3] = _extract_waypoints(ed, nodes_by_id)
		if wps.size() >= 2:
			out.append({
				"id": str(ed.get("id", "")),
				"kind": str(ed.get("kind", "")).to_lower(),
				"waypoints": wps,
			})
	return out


static func _extract_waypoints(edge_dict: Dictionary, nodes_by_id: Dictionary) -> Array[Vector3]:
	var pts: Array[Vector3] = []
	if edge_dict.has("waypoints_q") and edge_dict["waypoints_q"] is Array and not (edge_dict["waypoints_q"] as Array).is_empty():
		for wp: Variant in (edge_dict["waypoints_q"] as Array):
			pts.append(SeedPlinthBuilder.parse_xyz_point(wp, true))
		return _dedupe_polyline(pts)
	if edge_dict.has("waypoints") and edge_dict["waypoints"] is Array and not (edge_dict["waypoints"] as Array).is_empty():
		for wp: Variant in (edge_dict["waypoints"] as Array):
			pts.append(SeedPlinthBuilder.parse_xyz_point(wp, false))
		return _dedupe_polyline(pts)

	var from_id: String = str(edge_dict.get("from_node", edge_dict.get("from", "")))
	var to_id: String = str(edge_dict.get("to_node", edge_dict.get("to", "")))
	if nodes_by_id.has(from_id):
		pts.append((nodes_by_id[from_id] as Dictionary)["pos"] as Vector3)
	var cps: Variant = edge_dict.get("control_points", edge_dict.get("controlPoints", []))
	if cps is Array:
		for cp: Variant in (cps as Array):
			pts.append(SeedPlinthBuilder.parse_xyz_point(cp, false))
	if nodes_by_id.has(to_id):
		pts.append((nodes_by_id[to_id] as Dictionary)["pos"] as Vector3)
	return _dedupe_polyline(pts)


static func _dedupe_polyline(pts: Array[Vector3]) -> Array[Vector3]:
	var out: Array[Vector3] = []
	for p: Vector3 in pts:
		if out.is_empty() or out[out.size() - 1].distance_to(p) > 0.02:
			out.append(p)
	return out


static func _polyline_horiz_length(pts: Array[Vector3]) -> float:
	var acc: float = 0.0
	for i: int in range(pts.size() - 1):
		acc += Vector2(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z).length()
	return acc


static func _sample_polyline_3d(pts: Array[Vector3], target_s: float) -> Vector3:
	if pts.is_empty():
		return Vector3.ZERO
	if target_s <= 0.0 or pts.size() == 1:
		return pts[0]
	var acc: float = 0.0
	for i: int in range(pts.size() - 1):
		var a: Vector3 = pts[i]
		var b: Vector3 = pts[i + 1]
		var seg_l: float = Vector2(b.x - a.x, b.z - a.z).length()
		if acc + seg_l >= target_s and seg_l > 1e-6:
			var t: float = clampf((target_s - acc) / seg_l, 0.0, 1.0)
			return a.lerp(b, t)
		acc += seg_l
	return pts[pts.size() - 1]


static func _sample_polyline_tangent_xz(pts: Array[Vector3], target_s: float) -> Vector2:
	if pts.size() < 2:
		return Vector2(0.0, 1.0)
	var acc: float = 0.0
	for i: int in range(pts.size() - 1):
		var a: Vector3 = pts[i]
		var b: Vector3 = pts[i + 1]
		var d := Vector2(b.x - a.x, b.z - a.z)
		var seg_l: float = d.length()
		if acc + seg_l >= target_s and seg_l > 1e-6:
			return d / seg_l
		acc += seg_l
	var last_d := Vector2(pts[pts.size() - 1].x - pts[pts.size() - 2].x, pts[pts.size() - 1].z - pts[pts.size() - 2].z)
	return last_d.normalized() if last_d.length_squared() > 1e-6 else Vector2(0.0, 1.0)


static func _slope_basis_from_segment(p0: Vector3, p1: Vector3) -> Basis:
	var fwd: Vector3 = p1 - p0
	if fwd.length_squared() < 1e-6:
		return Basis.IDENTITY
	fwd = fwd.normalized()
	var right: Vector3 = fwd.cross(Vector3.UP)
	if right.length_squared() < 1e-6:
		right = Vector3.RIGHT
	else:
		right = right.normalized()
	var up: Vector3 = right.cross(fwd).normalized()
	return Basis(right, up, -fwd).orthonormalized()


static func _find_crossing_lower_street_y(bridge_pts: Array[Vector3], lower_edges: Array) -> float:
	for i: int in range(bridge_pts.size() - 1):
		var a1 := Vector2(bridge_pts[i].x, bridge_pts[i].z)
		var a2 := Vector2(bridge_pts[i + 1].x, bridge_pts[i + 1].z)
		for le_raw: Variant in lower_edges:
			var le: Dictionary = le_raw as Dictionary
			var lpts: Array = le["waypoints"] as Array
			for j: int in range(lpts.size() - 1):
				var b1_3: Vector3 = lpts[j] as Vector3
				var b2_3: Vector3 = lpts[j + 1] as Vector3
				var hit_t: float = _seg_intersect_t_b(a1, a2, Vector2(b1_3.x, b1_3.z), Vector2(b2_3.x, b2_3.z))
				if hit_t >= 0.0:
					return lerpf(b1_3.y, b2_3.y, hit_t)
	return NAN


static func _seg_intersect_t_b(a1: Vector2, a2: Vector2, b1: Vector2, b2: Vector2) -> float:
	var r: Vector2 = a2 - a1
	var s: Vector2 = b2 - b1
	var denom: float = r.x * s.y - r.y * s.x
	if absf(denom) < 1e-6:
		return -1.0
	var qp: Vector2 = b1 - a1
	var t: float = (qp.x * s.y - qp.y * s.x) / denom
	var u: float = (qp.x * r.y - qp.y * r.x) / denom
	if t >= 0.05 and t <= 0.95 and u >= 0.0 and u <= 1.0:
		return u
	return -1.0


static func _resolve_road_mat_id(avg_y: float, kind: String, edge_id: String) -> float:
	if kind == "main_axis":
		return 5.0
	var low_id: String = edge_id.to_lower()
	if low_id.contains("harbor") or avg_y <= 8.0:
		return 1.0
	if avg_y <= 24.0:
		return 2.0
	if avg_y <= 44.0:
		return 3.0
	return 4.0


static func _road_color_for_zone(mat_id: float) -> Color:
	var mid: int = int(round(mat_id))
	match mid:
		1:
			return Color(0.45, 0.48, 0.52, 1.0)
		2:
			return Color(0.65, 0.57, 0.46, 1.0)
		3:
			return Color(0.48, 0.49, 0.45, 1.0)
		4:
			return Color(0.46, 0.44, 0.41, 1.0)
		_:
			return Color(0.60, 0.58, 0.54, 1.0)

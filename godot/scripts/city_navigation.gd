class_name CityNavigation
extends Node

const Q_PER_METER: float = 2000.0
const METERS_PER_Q: float = 0.0005
const V5_CART_MAX_GRADE: float = 0.15
const V5_ACCESSIBLE_MAX_GRADE: float = 0.085
const V5_MIN_PEDESTRIAN_CLEARANCE_M: float = 2.0
const V5_MIN_CART_CLEARANCE_M: float = 2.8
const V5_MIN_CART_WIDTH_M: float = 2.4
const V5_BRIDGE_DECK_THICKNESS_M: float = 1.25
const V5_GRADE_EPS: float = 1.0e-4

var rev: int = 1
var _nodes: Dictionary = {}
var _edges: Dictionary = {}
var _sealed_tiers: Dictionary = {}

# v0.5.0 Multi-Layer Hillside Street Navigation State (WP-050-R)
var _v5_active: bool = false
var _v5_revision: Dictionary = {}
var _v5_nodes: Dictionary = {}
var _v5_edges: Dictionary = {}
var _v5_adj: Dictionary = {}
var _v5_multilayer_crossings: Array[Dictionary] = []
var _v5_stats: Dictionary = {}


func _init() -> void:
	build_pilot_graph()


func build_pilot_graph() -> void:
	rev = 1
	_nodes.clear()
	_edges.clear()
	_sealed_tiers.clear()

	var node_defs: Array = [
		{"id": "L01", "zone": "Zone A", "tier": 0},
		{"id": "L02", "zone": "Zone A", "tier": 0},
		{"id": "L04", "zone": "Zone A", "tier": 0},
		{"id": "L05", "zone": "Zone B", "tier": 1},
		{"id": "L06", "zone": "Zone B", "tier": 1},
		{"id": "L07", "zone": "Zone B", "tier": 1},
		{"id": "L12", "zone": "Zone D", "tier": 2},
		{"id": "L13", "zone": "Zone D", "tier": 2},
		{"id": "L15", "zone": "Zone E", "tier": 3},
		{"id": "L17", "zone": "Zone F", "tier": 4},
		{"id": "L20", "zone": "Zone F", "tier": 5},
	]
	for n in node_defs:
		_nodes[n["id"]] = n

	var edge_defs: Array = [
		{"id": "w_seagate_wharf", "from": "L01", "to": "L04", "kind": "waterway", "len": 300, "w": 12.0, "h": 14.0, "depth": 6.0, "grade": 0.0, "curfew": false, "disabled": false},
		{"id": "w_wharf_locks", "from": "L04", "to": "L02", "kind": "waterway", "len": 340, "w": 6.0, "h": 8.5, "depth": 4.5, "grade": 0.0, "curfew": false, "disabled": false},
		{"id": "r_harbor_bridge", "from": "L04", "to": "L05", "kind": "road", "len": 180, "w": 12.0, "h": 8.0, "depth": 0.0, "grade": 6.0, "curfew": false, "disabled": false},
		{"id": "r_bridge_market", "from": "L05", "to": "L07", "kind": "road", "len": 230, "w": 10.0, "h": 6.0, "depth": 0.0, "grade": 4.0, "curfew": false, "disabled": false},
		{"id": "t_east_quay_bypass", "from": "L04", "to": "L06", "kind": "tunnel", "len": 520, "w": 6.0, "h": 4.0, "depth": 0.0, "grade": 5.0, "curfew": false, "disabled": false},
		{"id": "r_customs_market", "from": "L06", "to": "L07", "kind": "road", "len": 175, "w": 10.0, "h": 6.0, "depth": 0.0, "grade": 3.0, "curfew": false, "disabled": false},
		{"id": "s_spine_t1_t2", "from": "L07", "to": "L12", "kind": "stair", "len": 260, "w": 14.0, "h": 6.0, "depth": 0.0, "grade": 14.04, "curfew": false, "disabled": false},
		{"id": "r_ring_t1_t2_guild", "from": "L07", "to": "L13", "kind": "road", "len": 340, "w": 8.0, "h": 5.0, "depth": 0.0, "grade": 8.0, "curfew": false, "disabled": false},
		{"id": "r_guild_spine", "from": "L13", "to": "L12", "kind": "road", "len": 195, "w": 8.0, "h": 5.0, "depth": 0.0, "grade": 3.0, "curfew": false, "disabled": false},
		{"id": "d_inner_gate_portal", "from": "L12", "to": "L15", "kind": "door_portal", "len": 240, "w": 4.0, "h": 4.5, "depth": 0.0, "grade": 8.5, "curfew": true, "disabled": false},
		{"id": "s_spine_t3_t4", "from": "L15", "to": "L17", "kind": "stair", "len": 290, "w": 16.0, "h": 6.0, "depth": 0.0, "grade": 14.04, "curfew": false, "disabled": false},
		{"id": "e_acropolis_lift", "from": "L15", "to": "L17", "kind": "elevator", "len": 180, "w": 3.0, "h": 3.5, "depth": 0.0, "grade": 0.0, "curfew": false, "disabled": false},
		{"id": "r_plaza_keep", "from": "L17", "to": "L20", "kind": "road", "len": 215, "w": 8.0, "h": 6.0, "depth": 0.0, "grade": 7.5, "curfew": false, "disabled": false},
	]
	for e in edge_defs:
		_edges[e["id"]] = e


func set_tier_sealed(tier: int, sealed: bool) -> int:
	if sealed:
		_sealed_tiers[tier] = true
	else:
		_sealed_tiers.erase(tier)
	rev += 1
	return rev


func _edge_allowed(edge: Dictionary, actor: Dictionary, mode: String, is_night_curfew: bool) -> bool:
	if bool(edge.get("disabled", false)):
		return false
	if is_night_curfew and bool(edge.get("curfew", false)) and not bool(actor.get("curfew_exempt", false)):
		return false
	var n_from: Dictionary = _nodes.get(edge["from"], {})
	var n_to: Dictionary = _nodes.get(edge["to"], {})
	if _sealed_tiers.has(int(n_from.get("tier", -1))) or _sealed_tiers.has(int(n_to.get("tier", -1))):
		return false
	if float(edge["w"]) < float(actor.get("width_m", 0.6)) or float(edge["h"]) < float(actor.get("height_m", 1.75)):
		return false

	var kind: String = str(edge["kind"])
	var max_grade: float = float(actor.get("max_grade_deg", 27.0))
	if mode == "pedestrian":
		return kind in ["road", "stair", "elevator", "tunnel", "door_portal"]
	if mode == "cart":
		return kind in ["road", "tunnel", "door_portal"] and float(edge["grade"]) <= max_grade
	if mode == "boat":
		return kind == "waterway" and float(edge["depth"]) >= float(actor.get("draft_m", 1.5))
	if mode == "accessible":
		return kind in ["road", "elevator", "tunnel", "door_portal"] and float(edge["grade"]) <= max_grade
	return false


func route(actor: Dictionary, start_id: String, goal_id: String, mode: String, req_rev: int, is_night_curfew: bool = false) -> Dictionary:
	if req_rev != rev:
		return {"ok": false, "reason": "stale_revision", "expected_rev": rev, "got_rev": req_rev}
	if not _nodes.has(start_id) or not _nodes.has(goal_id):
		return {"ok": false, "reason": "unknown_endpoint"}

	var dist: Dictionary = {start_id: 0}
	var prev: Dictionary = {}
	var visited: Dictionary = {}

	while true:
		var best_node: String = ""
		var best_cost: int = 2147483647
		for nid in dist.keys():
			if visited.has(nid):
				continue
			if int(dist[nid]) < best_cost:
				best_cost = int(dist[nid])
				best_node = str(nid)
		if best_node.is_empty() or best_node == goal_id:
			break
		visited[best_node] = true

		for eid in _edges.keys():
			var edge: Dictionary = _edges[eid]
			if not _edge_allowed(edge, actor, mode, is_night_curfew):
				continue
			var next_id: String = ""
			if edge["from"] == best_node:
				next_id = edge["to"]
			elif edge["to"] == best_node:
				next_id = edge["from"]
			if next_id.is_empty():
				continue
			var cand: int = best_cost + int(edge["len"])
			if not dist.has(next_id) or cand < int(dist[next_id]):
				dist[next_id] = cand
				prev[next_id] = {"from": best_node, "edge": eid}

	if not dist.has(goal_id):
		return {"ok": false, "reason": "no_viable_route", "rev": rev}

	var path_nodes: Array[String] = []
	var path_edges: Array[String] = []
	var cur: String = goal_id
	path_nodes.append(cur)
	while cur != start_id:
		var step: Dictionary = prev[cur]
		path_edges.append(str(step["edge"]))
		cur = str(step["from"])
		path_nodes.append(cur)
	path_nodes.reverse()
	path_edges.reverse()

	return {
		"ok": true,
		"rev": rev,
		"mode": mode,
		"nodes": path_nodes,
		"edges": path_edges,
		"total_length_m": int(dist[goal_id]),
		"replanned": false,
	}


func close_edge_and_replan(edge_id: String, actor: Dictionary, current_node: String, goal_id: String, mode: String, is_night_curfew: bool = false) -> Dictionary:
	if _edges.has(edge_id):
		_edges[edge_id]["disabled"] = true
		rev += 1
	var res: Dictionary = route(actor, current_node, goal_id, mode, rev, is_night_curfew)
	res["replanned"] = true
	return res


func attempt_npc_layer_teleport(from_node: String, to_node: String) -> Dictionary:
	if not _nodes.has(from_node) or not _nodes.has(to_node):
		return {"ok": false, "rejected": true, "reason": "unknown_node"}
	var t_from: int = int(_nodes[from_node]["tier"])
	var t_to: int = int(_nodes[to_node]["tier"])
	var lo: int = mini(t_from, t_to)
	var hi: int = maxi(t_from, t_to)
	for t in range(lo, hi + 1):
		if _sealed_tiers.has(t):
			return {
				"ok": false,
				"rejected": true,
				"reason": "teleport_across_sealed_layer_forbidden",
				"sealed_tier": t,
			}
	return {"ok": false, "rejected": true, "reason": "teleport_without_edges_forbidden"}


func schedule_urban_services(shift: String, demands: Array) -> Dictionary:
	var orders: Array[Dictionary] = []
	for d in demands:
		if bool(d.get("emergency_evac_needed", false)):
			orders.append({
				"facility_id": "svc_keep_shelter",
				"target_zone": str(d.get("zone_id", "")),
				"kind": "evacuation_shelter",
				"priority": 1,
				"shift": shift,
			})
		if int(d.get("freight_tonnes", 0)) > 0 and shift != "night_curfew":
			orders.append({
				"facility_id": "svc_market_supply",
				"target_zone": str(d.get("zone_id", "")),
				"kind": "market_supply",
				"priority": 2,
				"shift": shift,
			})
	return {"ok": true, "shift": shift, "orders": orders}


# ============================================================================
# v0.5.0 Multi-Layer Hillside Street Navigation (WP-050-R)
# ============================================================================

func is_relief_v5_active() -> bool:
	return _v5_active


func get_relief_v5_stats() -> Dictionary:
	return _v5_stats.duplicate(true)


func get_multilayer_crossings_v5() -> Array[Dictionary]:
	return _v5_multilayer_crossings.duplicate(true)


func has_spurious_cross_layer_links_v5() -> bool:
	return int(_v5_stats.get("spurious_cross_layer_links", 0)) > 0


## Configure the v0.5.0 multi-layer navigation graph strictly from `city_solution.streets`
## (also accepts `city_solution.street_graph`, raw `{nodes, edges}`, or raw `plan.roadGraph`).
##
## Hard invariants enforced:
## - Bridge-over / alley-under edges at identical `(x, z)` carry distinct `layer` IDs and
##   NEVER auto-connect.
## - `pedestrian` routes cleanly across streets, ramps, stairs, and bridges (`clearance >= 2.0m`).
## - `cart` strictly rejects `stair_street` edges, any edge with `stair_flights`, and any
##   segment with horizontal grade `> 15%`.
func configure_relief_v5(city_solution: Dictionary) -> Dictionary:
	_v5_nodes.clear()
	_v5_edges.clear()
	_v5_adj.clear()
	_v5_multilayer_crossings.clear()
	_v5_stats.clear()
	_v5_revision.clear()
	_v5_active = false

	var street_graph: Dictionary = _extract_v5_street_graph(city_solution)
	if street_graph.is_empty():
		return {
			"ok": false,
			"error": "missing_v5_street_graph",
			"node_count": 0,
			"edge_count": 0,
		}

	if street_graph.get("revision", null) is Dictionary:
		_v5_revision = (street_graph["revision"] as Dictionary).duplicate(true)
	elif city_solution.get("revision", null) is Dictionary:
		_v5_revision = (city_solution["revision"] as Dictionary).duplicate(true)

	# 1. Parse all StreetNodes preserving exact layer & span_id (NO cross-layer merging!)
	var raw_nodes: Array = street_graph.get("nodes", []) as Array if (street_graph.get("nodes", null) is Array) else []
	var layer_counts: Dictionary = {}
	for n_raw: Variant in raw_nodes:
		if not (n_raw is Dictionary):
			continue
		var nd: Dictionary = n_raw as Dictionary
		var nid: String = str(nd.get("id", "")).strip_edges()
		if nid.is_empty():
			continue
		var pos: Vector3 = _v5_parse_point3(nd)
		var layer: int = int(nd.get("layer", 0))
		var tier: int = _v5_parse_tier(nd.get("tier", 1))
		var span_id: int = int(nd.get("span_id", 0))
		var is_landing: bool = bool(nd.get("is_landing", true))
		_v5_nodes[nid] = {
			"id": nid,
			"pos": pos,
			"layer": layer,
			"tier": tier,
			"span_id": span_id,
			"is_landing": is_landing,
		}
		_v5_adj[nid] = []
		layer_counts[layer] = int(layer_counts.get(layer, 0)) + 1

	# 2. Parse all explicit StreetEdges (ONLY explicit edges populate adjacency; zero XZ auto-links!)
	var raw_edges: Array = street_graph.get("edges", []) as Array if (street_graph.get("edges", null) is Array) else []
	var stair_edge_count: int = 0
	var cart_edge_count: int = 0
	var bridge_edge_count: int = 0
	var edge_order: Array[String] = []

	for e_raw: Variant in raw_edges:
		if not (e_raw is Dictionary):
			continue
		var ed: Dictionary = e_raw as Dictionary
		var eid: String = str(ed.get("id", "")).strip_edges()
		var from_id: String = str(ed.get("from_node", ed.get("from", ""))).strip_edges()
		var to_id: String = str(ed.get("to_node", ed.get("to", ""))).strip_edges()
		if eid.is_empty() or not _v5_nodes.has(from_id) or not _v5_nodes.has(to_id):
			continue

		var p_from: Vector3 = (_v5_nodes[from_id] as Dictionary)["pos"] as Vector3
		var p_to: Vector3 = (_v5_nodes[to_id] as Dictionary)["pos"] as Vector3
		var waypoints: Array[Vector3] = _v5_parse_edge_waypoints(ed, p_from, p_to)

		var horiz_len: float = float(ed.get("horizontal_length_m", -1.0))
		if horiz_len <= 0.0:
			horiz_len = _v5_polyline_horiz_length(waypoints)
		var elev_delta: float = float(ed.get("elevation_delta_m", p_to.y - p_from.y))
		var grade: float = float(ed.get("grade", -1.0))
		if grade < 0.0:
			grade = absf(elev_delta) / maxf(horiz_len, 0.001)

		var layer: int = int(ed.get("layer", 0))
		var raw_kind: String = str(ed.get("kind", "normal_street"))
		var kind: String = _v5_normalize_street_kind(raw_kind, grade, eid, layer)
		var width_m: float = _v5_read_q_or_m(ed, "width_q", "width_m", float(ed.get("widthM", 6.5)))

		var stair_flights: Array = ed.get("stair_flights", []) as Array if (ed.get("stair_flights", null) is Array) else []
		var has_stairs: bool = (kind == "stair_street") or (not stair_flights.is_empty())

		var clearance_m: float = _v5_read_clearance_m(ed)
		var modes_raw: Variant = ed.get("modes", null)
		var allows_ped: bool = true
		var allows_cart: bool = false
		if ed.has("allows_pedestrian"):
			allows_ped = bool(ed["allows_pedestrian"])
		elif modes_raw is Array:
			allows_ped = (modes_raw as Array).has("pedestrian")

		if ed.has("allows_cart"):
			allows_cart = bool(ed["allows_cart"])
		elif modes_raw is Array:
			allows_cart = (modes_raw as Array).has("cart")
		else:
			allows_cart = (not has_stairs) and (grade <= V5_CART_MAX_GRADE + V5_GRADE_EPS)

		# Hard cart invariants: NEVER allow cart on StairStreet, stair_flights, or grade > 15%
		if has_stairs or kind == "stair_street" or grade > V5_CART_MAX_GRADE + V5_GRADE_EPS or width_m < V5_MIN_CART_WIDTH_M - 1.0e-3:
			allows_cart = false

		var edge_rec: Dictionary = {
			"id": eid,
			"from_node": from_id,
			"to_node": to_id,
			"kind": kind,
			"layer": layer,
			"width_m": width_m,
			"horizontal_length_m": maxf(horiz_len, 0.05),
			"elevation_delta_m": elev_delta,
			"grade": grade,
			"allows_pedestrian": allows_ped,
			"allows_cart": allows_cart,
			"clearance_above_m": clearance_m,
			"waypoints": waypoints,
			"stair_flights": stair_flights.duplicate(true),
			"has_stairs": has_stairs,
			"disabled": false,
		}
		_v5_edges[eid] = edge_rec
		edge_order.append(eid)
		(_v5_adj[from_id] as Array).append(eid)
		(_v5_adj[to_id] as Array).append(eid)

	# 3. Analyze true interior multi-layer XZ crossings (bridge-over / alley-under isolation!)
	#    Reconcile shared-endpoint-only clearance artifacts without ever linking stacked layers.
	_reconcile_v5_multilayer_crossings(edge_order)

	# Recompute summary counts & audit zero spurious cross-layer links
	var spurious_cross_layer: int = 0
	for eid: String in edge_order:
		var er: Dictionary = _v5_edges[eid] as Dictionary
		if bool(er["has_stairs"]):
			stair_edge_count += 1
		if bool(er["allows_cart"]):
			cart_edge_count += 1
		if int(er["layer"]) > 0 or str(er["kind"]) == "switchback_bridge":
			bridge_edge_count += 1

	for cr: Dictionary in _v5_multilayer_crossings:
		if bool(cr.get("shares_node", false)):
			spurious_cross_layer += 1

	# Verify no edge links stacked nodes at nearly identical (x, z) on different layers
	for eid: String in edge_order:
		var er: Dictionary = _v5_edges[eid] as Dictionary
		var nf: Dictionary = _v5_nodes[str(er["from_node"])] as Dictionary
		var nt: Dictionary = _v5_nodes[str(er["to_node"])] as Dictionary
		if int(nf["layer"]) != int(nt["layer"]):
			var pf: Vector3 = nf["pos"] as Vector3
			var pt: Vector3 = nt["pos"] as Vector3
			var hdist: float = Vector2(pt.x - pf.x, pt.z - pf.z).length()
			if hdist < 1.5 and absf(pt.y - pf.y) >= 2.5:
				spurious_cross_layer += 1

	_v5_active = not _v5_nodes.is_empty() and not _v5_edges.is_empty()
	_v5_stats = {
		"ok": _v5_active,
		"node_count": _v5_nodes.size(),
		"edge_count": _v5_edges.size(),
		"layer_counts": layer_counts,
		"stair_edge_count": stair_edge_count,
		"cart_edge_count": cart_edge_count,
		"bridge_edge_count": bridge_edge_count,
		"multilayer_crossing_count": _v5_multilayer_crossings.size(),
		"spurious_cross_layer_links": spurious_cross_layer,
	}
	return _v5_stats.duplicate(true)


## Find a multi-layer route between two 3D world positions on the v0.5.0 hillside street graph.
## Mode may be `"pedestrian"`, `"cart"` (alias `"freight"`), or `"accessible"`.
func find_route_v5(
	start_pos: Vector3,
	goal_pos: Vector3,
	mode: String = "pedestrian"
) -> Dictionary:
	if not _v5_active:
		return {
			"ok": false,
			"reason": "relief_v5_not_configured",
			"mode": mode,
			"nodes": [],
			"edges": [],
			"waypoints": [],
		}

	var norm_mode: String = _v5_normalize_mode(mode)
	var start_res: Dictionary = resolve_nearest_node_v5(start_pos, norm_mode)
	var goal_res: Dictionary = resolve_nearest_node_v5(goal_pos, norm_mode)
	if not bool(start_res.get("found", false)) or not bool(goal_res.get("found", false)):
		return {
			"ok": false,
			"reason": "no_nearby_street_node",
			"mode": norm_mode,
			"start_pos": start_pos,
			"goal_pos": goal_pos,
			"nodes": [],
			"edges": [],
			"waypoints": [],
		}

	var start_id: String = str(start_res["node_id"])
	var goal_id: String = str(goal_res["node_id"])
	var route_res: Dictionary = find_route_between_nodes_v5(start_id, goal_id, norm_mode)
	route_res["start_pos"] = start_pos
	route_res["goal_pos"] = goal_pos
	route_res["start_layer"] = int(start_res.get("layer", 0))
	route_res["goal_layer"] = int(goal_res.get("layer", 0))
	route_res["start_snap_dist_m"] = float(start_res.get("dist_m", 0.0))
	route_res["goal_snap_dist_m"] = float(goal_res.get("dist_m", 0.0))
	return route_res


## Resolve a 3D world position to the closest layer-consistent street node without ever
## jumping vertically onto an overpass bridge or underpass alley at identical `(x, z)`.
func resolve_nearest_node_v5(world_pos: Vector3, mode: String = "pedestrian") -> Dictionary:
	if not _v5_active or _v5_nodes.is_empty():
		return {"found": false, "node_id": "", "layer": 0, "dist_m": INF}

	var norm_mode: String = _v5_normalize_mode(mode)

	# 1. Exact / near-exact node match in 3D first (strict vertical separation weight 4x)
	var best_node_id: String = ""
	var best_node_score: float = INF
	var best_node_dist: float = INF
	var best_node_layer: int = 0
	var node_ids: Array = _v5_nodes.keys()
	node_ids.sort()

	for nid_v: Variant in node_ids:
		var nid: String = str(nid_v)
		var nd: Dictionary = _v5_nodes[nid] as Dictionary
		var p: Vector3 = nd["pos"] as Vector3
		var hd: float = Vector2(p.x - world_pos.x, p.z - world_pos.z).length()
		var vd: float = absf(p.y - world_pos.y)
		var score: float = hd + vd * 4.5
		if score < best_node_score:
			best_node_score = score
			best_node_id = nid
			best_node_dist = p.distance_to(world_pos)
			best_node_layer = int(nd["layer"])

	if best_node_dist <= 1.75:
		return {
			"found": true,
			"node_id": best_node_id,
			"layer": best_node_layer,
			"dist_m": best_node_dist,
			"matched_via": "node_exact",
		}

	# 2. Check mid-edge projection (e.g. under a bridge/arch mid-span!) so a point at
	#    (-324, 15, -389) under rock arch snaps to layer 0 edge endpoint rather than
	#    snapping +7.5m upward to layer 1 crown node (-324, 22.5, -389)!
	var best_edge_node: String = ""
	var best_edge_score: float = INF
	var best_edge_dist: float = INF
	var best_edge_layer: int = 0

	var edge_ids: Array = _v5_edges.keys()
	edge_ids.sort()
	for eid_v: Variant in edge_ids:
		var eid: String = str(eid_v)
		var er: Dictionary = _v5_edges[eid] as Dictionary
		var wps: Array = er["waypoints"] as Array
		if wps.size() < 2:
			continue
		var closest_pt: Vector3 = _v5_closest_point_on_polyline3(world_pos, wps)
		var hd: float = Vector2(closest_pt.x - world_pos.x, closest_pt.z - world_pos.z).length()
		var vd: float = absf(closest_pt.y - world_pos.y)
		var score: float = hd + vd * 4.5
		if score < best_edge_score:
			var from_id: String = str(er["from_node"])
			var to_id: String = str(er["to_node"])
			var pf: Vector3 = (_v5_nodes[from_id] as Dictionary)["pos"] as Vector3
			var pt: Vector3 = (_v5_nodes[to_id] as Dictionary)["pos"] as Vector3
			var chosen: String = from_id if world_pos.distance_to(pf) <= world_pos.distance_to(pt) else to_id
			best_edge_score = score
			best_edge_node = chosen
			best_edge_dist = closest_pt.distance_to(world_pos)
			best_edge_layer = int(er["layer"])

	# Prefer mid-edge layer match whenever it is meaningfully closer in weighted 3D score
	if not best_edge_node.is_empty() and best_edge_score + 0.5 < best_node_score:
		var _unused_mode: String = norm_mode
		return {
			"found": true,
			"node_id": best_edge_node,
			"layer": best_edge_layer,
			"dist_m": best_edge_dist,
			"matched_via": "edge_layer_projection",
		}

	return {
		"found": not best_node_id.is_empty(),
		"node_id": best_node_id,
		"layer": best_node_layer,
		"dist_m": best_node_dist,
		"matched_via": "node_nearest",
	}


## Deterministic A* shortest-path search over the v0.5.0 multi-layer StreetGraph.
func find_route_between_nodes_v5(
	start_node_id: String,
	goal_node_id: String,
	mode: String = "pedestrian"
) -> Dictionary:
	var norm_mode: String = _v5_normalize_mode(mode)
	if not _v5_active:
		return {"ok": false, "reason": "relief_v5_not_configured", "mode": norm_mode, "nodes": [], "edges": [], "waypoints": []}
	if not _v5_nodes.has(start_node_id) or not _v5_nodes.has(goal_node_id):
		return {"ok": false, "reason": "unknown_endpoint", "mode": norm_mode, "nodes": [], "edges": [], "waypoints": []}

	if start_node_id == goal_node_id:
		var n0: Dictionary = _v5_nodes[start_node_id] as Dictionary
		var p0: Vector3 = n0["pos"] as Vector3
		var single_nodes: Array[String] = [start_node_id]
		var empty_edges: Array[String] = []
		var single_wps: Array[Vector3] = [p0]
		var single_layers: Array[int] = [int(n0["layer"])]
		return {
			"ok": true,
			"mode": norm_mode,
			"start_node": start_node_id,
			"goal_node": goal_node_id,
			"nodes": single_nodes,
			"edges": empty_edges,
			"waypoints": single_wps,
			"layers_traversed": single_layers,
			"total_horizontal_m": 0.0,
			"total_climb_m": 0.0,
			"total_descent_m": 0.0,
			"max_grade": 0.0,
			"uses_stairs": false,
			"stair_edge_count": 0,
			"bridge_edge_count": 0,
		}

	var goal_pos: Vector3 = (_v5_nodes[goal_node_id] as Dictionary)["pos"] as Vector3
	var g_score: Dictionary = {start_node_id: 0.0}
	var f_score: Dictionary = {start_node_id: _v5_heuristic((_v5_nodes[start_node_id] as Dictionary)["pos"] as Vector3, goal_pos)}
	var prev: Dictionary = {}
	var closed: Dictionary = {}
	var open_set: Dictionary = {start_node_id: true}

	while not open_set.is_empty():
		var best_nid: String = ""
		var best_f: float = INF
		for cand_v: Variant in open_set.keys():
			var cid: String = str(cand_v)
			var cf: float = float(f_score.get(cid, INF))
			if cf < best_f - 1.0e-9 or (absf(cf - best_f) <= 1.0e-9 and (best_nid.is_empty() or cid < best_nid)):
				best_f = cf
				best_nid = cid
		if best_nid.is_empty() or best_nid == goal_node_id:
			break
		open_set.erase(best_nid)
		closed[best_nid] = true

		var cur_g: float = float(g_score[best_nid])
		var inc_edges: Array = _v5_adj.get(best_nid, []) as Array
		for eid_v: Variant in inc_edges:
			var eid: String = str(eid_v)
			var er: Dictionary = _v5_edges[eid] as Dictionary
			if not _v5_edge_allowed(er, norm_mode):
				continue
			var next_id: String = str(er["to_node"]) if str(er["from_node"]) == best_nid else str(er["from_node"])
			if closed.has(next_id):
				continue
			var step_cost: float = float(er["horizontal_length_m"]) + absf(float(er["elevation_delta_m"])) * 1.35
			if norm_mode == "pedestrian" and bool(er["has_stairs"]):
				step_cost *= 1.08
			var cand_g: float = cur_g + step_cost
			if not g_score.has(next_id) or cand_g < float(g_score[next_id]) - 1.0e-9:
				g_score[next_id] = cand_g
				var np: Vector3 = (_v5_nodes[next_id] as Dictionary)["pos"] as Vector3
				f_score[next_id] = cand_g + _v5_heuristic(np, goal_pos)
				prev[next_id] = {"from": best_nid, "edge": eid}
				open_set[next_id] = true

	if not prev.has(goal_node_id):
		var reason: String = "no_viable_route"
		if norm_mode == "cart":
			var ped_probe: Dictionary = find_route_between_nodes_v5(start_node_id, goal_node_id, "pedestrian")
			if bool(ped_probe.get("ok", false)):
				reason = "cart_rejected_stairs_or_steep_grade"
		return {
			"ok": false,
			"reason": reason,
			"mode": norm_mode,
			"start_node": start_node_id,
			"goal_node": goal_node_id,
			"nodes": [],
			"edges": [],
			"waypoints": [],
			"layers_traversed": [],
			"uses_stairs": false,
		}

	var path_nodes: Array[String] = []
	var path_edges: Array[String] = []
	var cur: String = goal_node_id
	path_nodes.append(cur)
	while cur != start_node_id:
		var step: Dictionary = prev[cur] as Dictionary
		path_edges.append(str(step["edge"]))
		cur = str(step["from"])
		path_nodes.append(cur)
	path_nodes.reverse()
	path_edges.reverse()

	var waypoints: Array[Vector3] = []
	var layers_seen: Dictionary = {}
	var layers_traversed: Array[int] = []
	var total_horiz: float = 0.0
	var total_climb: float = 0.0
	var total_descent: float = 0.0
	var max_grade: float = 0.0
	var uses_stairs: bool = false
	var stair_cnt: int = 0
	var bridge_cnt: int = 0

	for i: int in range(path_edges.size()):
		var eid: String = path_edges[i]
		var er: Dictionary = _v5_edges[eid] as Dictionary
		var from_step: String = path_nodes[i]
		var forward: bool = (str(er["from_node"]) == from_step)
		var ewps: Array = er["waypoints"] as Array
		var seg_pts: Array[Vector3] = []
		for wp_v: Variant in ewps:
			seg_pts.append(wp_v as Vector3)
		if not forward:
			seg_pts.reverse()
		for pt: Vector3 in seg_pts:
			if waypoints.is_empty() or waypoints[waypoints.size() - 1].distance_to(pt) > 0.02:
				waypoints.append(pt)

		total_horiz += float(er["horizontal_length_m"])
		var dy: float = float(er["elevation_delta_m"]) if forward else -float(er["elevation_delta_m"])
		if dy > 0.0:
			total_climb += dy
		else:
			total_descent += -dy
		max_grade = maxf(max_grade, float(er["grade"]))
		if bool(er["has_stairs"]):
			uses_stairs = true
			stair_cnt += 1
		var elayer: int = int(er["layer"])
		if elayer > 0 or str(er["kind"]) == "switchback_bridge":
			bridge_cnt += 1
		if not layers_seen.has(elayer):
			layers_seen[elayer] = true
			layers_traversed.append(elayer)

	return {
		"ok": true,
		"mode": norm_mode,
		"start_node": start_node_id,
		"goal_node": goal_node_id,
		"nodes": path_nodes,
		"edges": path_edges,
		"waypoints": waypoints,
		"layers_traversed": layers_traversed,
		"total_horizontal_m": total_horiz,
		"total_climb_m": total_climb,
		"total_descent_m": total_descent,
		"max_grade": max_grade,
		"uses_stairs": uses_stairs,
		"stair_edge_count": stair_cnt,
		"bridge_edge_count": bridge_cnt,
	}


func _v5_edge_allowed(er: Dictionary, norm_mode: String) -> bool:
	if bool(er.get("disabled", false)):
		return false
	var kind: String = str(er["kind"])
	var grade: float = float(er["grade"])
	var clr: float = float(er["clearance_above_m"])
	var w_m: float = float(er["width_m"])
	var has_stairs: bool = bool(er["has_stairs"])

	if norm_mode == "pedestrian":
		return bool(er["allows_pedestrian"]) and clr >= V5_MIN_PEDESTRIAN_CLEARANCE_M - 1.0e-3
	if norm_mode == "cart":
		if has_stairs or kind == "stair_street":
			return false
		if not bool(er["allows_cart"]):
			return false
		if grade > V5_CART_MAX_GRADE + V5_GRADE_EPS:
			return false
		if w_m < V5_MIN_CART_WIDTH_M - 1.0e-3 or clr < V5_MIN_CART_CLEARANCE_M - 1.0e-3:
			return false
		return true
	if norm_mode == "accessible":
		if has_stairs or kind == "stair_street" or not bool(er["allows_pedestrian"]):
			return false
		return grade <= V5_ACCESSIBLE_MAX_GRADE + V5_GRADE_EPS and clr >= V5_MIN_PEDESTRIAN_CLEARANCE_M - 1.0e-3
	return false


func _reconcile_v5_multilayer_crossings(edge_order: Array[String]) -> void:
	_v5_multilayer_crossings.clear()
	var interior_min_clr: Dictionary = {}
	for eid: String in edge_order:
		interior_min_clr[eid] = 1.0e6

	var n: int = edge_order.size()
	for i: int in range(n):
		var ei: Dictionary = _v5_edges[edge_order[i]] as Dictionary
		var li: int = int(ei["layer"])
		var fi: String = str(ei["from_node"])
		var ti: String = str(ei["to_node"])
		var wi: Array = ei["waypoints"] as Array
		for j: int in range(i + 1, n):
			var ej: Dictionary = _v5_edges[edge_order[j]] as Dictionary
			var lj: int = int(ej["layer"])
			if li == lj:
				continue
			var fj: String = str(ej["from_node"])
			var tj: String = str(ej["to_node"])
			# Skip edges that intentionally meet at a shared ramp/bridge abutment junction node
			var shares_node: bool = (fi == fj or fi == tj or ti == fj or ti == tj)
			var wj: Array = ej["waypoints"] as Array
			var hit: Dictionary = _v5_find_interior_xz_crossing(wi, wj)
			if not bool(hit.get("found", false)):
				continue
			var yi: float = float(hit["ya"])
			var yj: float = float(hit["yb"])
			var under_id: String = edge_order[i] if yi <= yj else edge_order[j]
			var over_id: String = edge_order[j] if yi <= yj else edge_order[i]
			var under_l: int = li if yi <= yj else lj
			var over_l: int = lj if yi <= yj else li
			var under_y: float = minf(yi, yj)
			var over_y: float = maxf(yi, yj)
			var headroom: float = maxf(over_y - V5_BRIDGE_DECK_THICKNESS_M - under_y, 0.0)
			if headroom < float(interior_min_clr[under_id]):
				interior_min_clr[under_id] = headroom
			_v5_multilayer_crossings.append({
				"under_edge_id": under_id,
				"over_edge_id": over_id,
				"under_layer": under_l,
				"over_layer": over_l,
				"crossing_xz": hit["pt"],
				"under_y_m": under_y,
				"over_y_m": over_y,
				"clear_headroom_m": headroom,
				"shares_node": shares_node,
			})

	# Reconcile edges whose clearance was zeroed purely by a shared-endpoint junction check
	# (i.e. NO interior higher-layer overpass blocks them). Never relax cart grade/stair locks!
	for eid: String in edge_order:
		var er: Dictionary = _v5_edges[eid] as Dictionary
		var reported_clr: float = float(er["clearance_above_m"])
		var true_int_clr: float = float(interior_min_clr.get(eid, 1.0e6))
		if reported_clr < 0.05 and true_int_clr >= V5_MIN_PEDESTRIAN_CLEARANCE_M:
			er["clearance_above_m"] = true_int_clr
			er["allows_pedestrian"] = true


static func _v5_find_interior_xz_crossing(wa: Array, wb: Array) -> Dictionary:
	var best := {"found": false}
	for i: int in range(wa.size() - 1):
		var a0: Vector3 = wa[i] as Vector3
		var a1: Vector3 = wa[i + 1] as Vector3
		var p1 := Vector2(a0.x, a0.z)
		var p2 := Vector2(a1.x, a1.z)
		for j: int in range(wb.size() - 1):
			var b0: Vector3 = wb[j] as Vector3
			var b1: Vector3 = wb[j + 1] as Vector3
			var q1 := Vector2(b0.x, b0.z)
			var q2 := Vector2(b1.x, b1.z)
			var d1: Vector2 = p2 - p1
			var d2: Vector2 = q2 - q1
			var denom: float = d1.x * d2.y - d1.y * d2.x
			if absf(denom) < 1.0e-7:
				continue
			var qp: Vector2 = q1 - p1
			var ta: float = (qp.x * d2.y - qp.y * d2.x) / denom
			var tb: float = (qp.x * d1.y - qp.y * d1.x) / denom
			# Exclude shared endpoints at t==0 or t==1 on first/last segment
			var ta_lo: float = 0.04 if i == 0 else -0.001
			var ta_hi: float = 0.96 if i == wa.size() - 2 else 1.001
			var tb_lo: float = 0.04 if j == 0 else -0.001
			var tb_hi: float = 0.96 if j == wb.size() - 2 else 1.001
			if ta >= ta_lo and ta <= ta_hi and tb >= tb_lo and tb <= tb_hi:
				var pt2: Vector2 = p1 + d1 * ta
				return {
					"found": true,
					"pt": pt2,
					"ya": lerpf(a0.y, a1.y, clampf(ta, 0.0, 1.0)),
					"yb": lerpf(b0.y, b1.y, clampf(tb, 0.0, 1.0)),
				}
	return best


static func _extract_v5_street_graph(city_solution: Dictionary) -> Dictionary:
	if city_solution.is_empty():
		return {}
	if city_solution.get("streets", null) is Dictionary:
		return city_solution["streets"] as Dictionary
	if city_solution.get("street_graph", null) is Dictionary:
		return city_solution["street_graph"] as Dictionary
	if city_solution.get("roadGraph", null) is Dictionary:
		return city_solution["roadGraph"] as Dictionary
	if city_solution.get("nodes", null) is Array and city_solution.get("edges", null) is Array:
		return city_solution
	return {}


static func _v5_normalize_mode(mode: String) -> String:
	var m: String = mode.strip_edges().to_lower()
	if m == "freight" or m == "wagon":
		return "cart"
	if m in ["pedestrian", "cart", "accessible"]:
		return m
	return "pedestrian"


static func _v5_normalize_street_kind(raw_kind: String, grade: float, edge_id: String, layer: int) -> String:
	var k: String = raw_kind.strip_edges().to_lower()
	if k in ["main_axis", "mainaxis", "main_spine", "ceremonial_axis"]:
		return "main_axis"
	if k in ["stair_street", "stairstreet", "pedestrian_stair", "switchback_stair", "stair"]:
		return "stair_street"
	if k in ["switchback_bridge", "switchbackbridge", "bridge", "viaduct"]:
		return "switchback_bridge"
	if k in ["steep_street", "steepstreet"]:
		return "steep_street"
	if k in ["normal_street", "normalstreet", "cobble_street", "vaulted_passage", "rock_arch_trail"]:
		if layer > 0 or edge_id.to_lower().contains("bridge"):
			return "switchback_bridge"
		return "normal_street"
	if layer > 0:
		return "switchback_bridge"
	if grade > 0.50:
		return "switchback_bridge"
	if grade > V5_CART_MAX_GRADE + V5_GRADE_EPS:
		return "stair_street"
	if grade > 0.08 + V5_GRADE_EPS:
		return "steep_street"
	return "normal_street"


static func _v5_parse_point3(nd: Dictionary) -> Vector3:
	if nd.has("position_q") and nd["position_q"] is Array and (nd["position_q"] as Array).size() >= 3:
		var a: Array = nd["position_q"] as Array
		return Vector3(float(a[0]) * METERS_PER_Q, float(a[1]) * METERS_PER_Q, float(a[2]) * METERS_PER_Q)
	for k: String in ["posXYZ", "positionXYZ", "pos", "position"]:
		if nd.has(k):
			var v: Variant = nd[k]
			if v is Vector3:
				return v as Vector3
			if v is Array and (v as Array).size() >= 3:
				var a2: Array = v as Array
				return Vector3(float(a2[0]), float(a2[1]), float(a2[2]))
	return Vector3.ZERO


static func _v5_parse_edge_waypoints(ed: Dictionary, p_from: Vector3, p_to: Vector3) -> Array[Vector3]:
	var pts: Array[Vector3] = []
	if ed.has("waypoints_q") and ed["waypoints_q"] is Array:
		for wp_raw: Variant in (ed["waypoints_q"] as Array):
			if wp_raw is Array and (wp_raw as Array).size() >= 3:
				var a: Array = wp_raw as Array
				pts.append(Vector3(float(a[0]) * METERS_PER_Q, float(a[1]) * METERS_PER_Q, float(a[2]) * METERS_PER_Q))
	elif ed.has("controlPoints") and ed["controlPoints"] is Array:
		pts.append(p_from)
		for cp_raw: Variant in (ed["controlPoints"] as Array):
			if cp_raw is Array and (cp_raw as Array).size() >= 3:
				var a2: Array = cp_raw as Array
				var cp3 := Vector3(float(a2[0]), float(a2[1]), float(a2[2]))
				if pts[pts.size() - 1].distance_to(cp3) > 0.05:
					pts.append(cp3)
		if pts[pts.size() - 1].distance_to(p_to) > 0.05:
			pts.append(p_to)
	if pts.size() < 2:
		pts = [p_from, p_to]
	return pts


static func _v5_read_q_or_m(d: Dictionary, key_q: String, key_m: String, fallback: float) -> float:
	if d.has(key_q):
		return float(d[key_q]) * METERS_PER_Q
	if d.has(key_m):
		return float(d[key_m])
	return fallback


static func _v5_read_clearance_m(ed: Dictionary) -> float:
	if ed.has("clearance_above_q"):
		var cq: int = int(ed["clearance_above_q"])
		if cq > 2000000000:
			return 1.0e6
		return float(cq) * METERS_PER_Q
	if ed.has("clearance_above_m"):
		return float(ed["clearance_above_m"])
	return 1.0e6


static func _v5_parse_tier(raw: Variant) -> int:
	if raw is int:
		return int(raw)
	var s: String = str(raw).strip_edges().to_lower()
	if s.begins_with("tier "):
		return int(s.substr(5).to_int())
	return int(s.to_int())


static func _v5_polyline_horiz_length(pts: Array[Vector3]) -> float:
	var acc: float = 0.0
	for i: int in range(pts.size() - 1):
		var a: Vector3 = pts[i]
		var b: Vector3 = pts[i + 1]
		acc += Vector2(b.x - a.x, b.z - a.z).length()
	return acc


static func _v5_closest_point_on_polyline3(p: Vector3, pts: Array) -> Vector3:
	var best_pt: Vector3 = pts[0] as Vector3
	var best_score: float = INF
	for i: int in range(pts.size() - 1):
		var a: Vector3 = pts[i] as Vector3
		var b: Vector3 = pts[i + 1] as Vector3
		var ab: Vector3 = b - a
		var l2: float = ab.length_squared()
		var proj: Vector3 = a
		if l2 > 1.0e-6:
			var t: float = clampf((p - a).dot(ab) / l2, 0.0, 1.0)
			proj = a + ab * t
		var hd: float = Vector2(proj.x - p.x, proj.z - p.z).length()
		var vd: float = absf(proj.y - p.y)
		var sc: float = hd + vd * 4.5
		if sc < best_score:
			best_score = sc
			best_pt = proj
	return best_pt


static func _v5_heuristic(a: Vector3, b: Vector3) -> float:
	return Vector2(b.x - a.x, b.z - a.z).length() + absf(b.y - a.y) * 1.0



# ============================================================================
# M2-07 Structural Bearing Navigation Parity (native NavigationServer3D)
# ============================================================================
#
# Consumes the Rust `seed_core::relief::bearing_graph::BearingNavDescriptor`
# (structural heightfield, building pads, stoop treads / landings, wall and
# prop / terrace obstructions, door portals) and bakes a native Recast
# `NavigationMesh` through `NavigationServer3D.bake_from_source_geometry_data`.
# No custom grid or A* is built here: all pathing queries go through
# `NavigationServer3D.map_get_path` on a server-owned map + region, and props
# are mirrored as native avoidance obstacles. Every RID is owned by this node
# and freed by `reset_bearing_navigation_m2_07()` and on NOTIFICATION_PREDELETE.

const M2_07_NAV_SCHEMA: String = "m2_07_bearing_nav_v1"
const M2_07_CELL_SIZE: float = 0.1
const M2_07_CELL_HEIGHT: float = 0.05
const M2_07_AGENT_RADIUS: float = 0.3
const M2_07_AGENT_HEIGHT: float = 1.8
const M2_07_AGENT_MAX_CLIMB: float = 0.3
const M2_07_AGENT_MAX_SLOPE_DEG: float = 40.0
const M2_07_HEIGHT_TOLERANCE_M: float = 0.2
const M2_07_JAMB_TOLERANCE_M: float = 0.05
const M2_07_PORTAL_SNAP_M: float = 0.5

var _m207_map: RID = RID()
var _m207_region: RID = RID()
var _m207_obstacles: Array[RID] = []
var _m207_navmesh: NavigationMesh = null
var _m207_descriptor: Dictionary = {}
var _m207_report: Dictionary = {}


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		reset_bearing_navigation_m2_07()


## Free every NavigationServer3D RID owned by the M2-07 bearing navigation layer.
func reset_bearing_navigation_m2_07() -> void:
	for ob: RID in _m207_obstacles:
		if ob.is_valid():
			NavigationServer3D.free_rid(ob)
	_m207_obstacles.clear()
	if _m207_region.is_valid():
		NavigationServer3D.free_rid(_m207_region)
	_m207_region = RID()
	if _m207_map.is_valid():
		NavigationServer3D.free_rid(_m207_map)
	_m207_map = RID()
	_m207_navmesh = null
	_m207_descriptor = {}
	_m207_report = {}


func get_bearing_navigation_map_m2_07() -> RID:
	return _m207_map


func get_bearing_navigation_mesh_m2_07() -> NavigationMesh:
	return _m207_navmesh


func get_bearing_navigation_report_m2_07() -> Dictionary:
	return _m207_report.duplicate(true)


func owned_rid_count_m2_07() -> int:
	var n: int = _m207_obstacles.size()
	if _m207_region.is_valid():
		n += 1
	if _m207_map.is_valid():
		n += 1
	return n


## Build the native navigation map from a Rust bearing descriptor. The descriptor's
## `parity_digest` must be reproduced byte-for-byte from its integer content first.
func configure_bearing_navigation_m2_07(desc: Dictionary) -> Dictionary:
	reset_bearing_navigation_m2_07()
	if str(desc.get("schema", "")) != M2_07_NAV_SCHEMA:
		return {"ok": false, "reason": "schema_mismatch"}
	var digest: String = compute_bearing_parity_digest_m2_07(desc)
	if digest != str(desc.get("parity_digest", "")):
		return {"ok": false, "reason": "parity_digest_mismatch", "computed": digest}

	var source := NavigationMeshSourceGeometryData3D.new()
	var ground_tris: int = _m207_add_ground_faces(source, desc)
	var patch_tris: int = 0
	for key: String in ["pads", "treads"]:
		for patch_v: Variant in desc.get(key, []) as Array:
			patch_tris += _m207_add_patch_faces(source, (patch_v as Dictionary).get("vertices", []) as Array)
	var obstruction_count: int = 0
	for key: String in ["walls", "obstacles"]:
		for ob_v: Variant in desc.get(key, []) as Array:
			var ob: Dictionary = ob_v as Dictionary
			var outline := PackedVector3Array()
			var base_m: float = _m207_q(ob.get("base_y_q", 0))
			for pt_v: Variant in ob.get("polygon", []) as Array:
				var pt: Array = pt_v as Array
				outline.append(Vector3(_m207_q(pt[0]), base_m, _m207_q(pt[1])))
			source.add_projected_obstruction(outline, base_m, _m207_q(ob.get("height_q", 0)), false)
			obstruction_count += 1

	var navmesh := NavigationMesh.new()
	navmesh.cell_size = M2_07_CELL_SIZE
	navmesh.cell_height = M2_07_CELL_HEIGHT
	navmesh.agent_radius = M2_07_AGENT_RADIUS
	navmesh.agent_height = M2_07_AGENT_HEIGHT
	navmesh.agent_max_climb = M2_07_AGENT_MAX_CLIMB
	navmesh.agent_max_slope = M2_07_AGENT_MAX_SLOPE_DEG
	NavigationServer3D.bake_from_source_geometry_data(navmesh, source)
	if navmesh.get_polygon_count() == 0:
		return {"ok": false, "reason": "empty_navigation_mesh"}

	_m207_navmesh = navmesh
	_m207_descriptor = desc
	_m207_map = NavigationServer3D.map_create()
	NavigationServer3D.map_set_up(_m207_map, Vector3.UP)
	NavigationServer3D.map_set_cell_size(_m207_map, M2_07_CELL_SIZE)
	NavigationServer3D.map_set_cell_height(_m207_map, M2_07_CELL_HEIGHT)
	NavigationServer3D.map_set_active(_m207_map, true)
	_m207_region = NavigationServer3D.region_create()
	NavigationServer3D.region_set_map(_m207_region, _m207_map)
	NavigationServer3D.region_set_transform(_m207_region, Transform3D.IDENTITY)
	NavigationServer3D.region_set_navigation_mesh(_m207_region, navmesh)

	# Native avoidance obstacles for dynamic NPC steering around props and pillars.
	for ob_v: Variant in desc.get("obstacles", []) as Array:
		var ob: Dictionary = ob_v as Dictionary
		if str(ob.get("kind", "")) == "terrace":
			continue
		var verts := PackedVector3Array()
		for pt_v: Variant in ob.get("polygon", []) as Array:
			var pt: Array = pt_v as Array
			verts.append(Vector3(_m207_q(pt[0]), 0.0, _m207_q(pt[1])))
		var rid: RID = NavigationServer3D.obstacle_create()
		NavigationServer3D.obstacle_set_map(rid, _m207_map)
		NavigationServer3D.obstacle_set_position(rid, Vector3(0.0, _m207_q(ob.get("base_y_q", 0)), 0.0))
		NavigationServer3D.obstacle_set_height(rid, _m207_q(ob.get("height_q", 0)))
		NavigationServer3D.obstacle_set_vertices(rid, verts)
		NavigationServer3D.obstacle_set_avoidance_enabled(rid, true)
		_m207_obstacles.append(rid)

	_m207_report = {
		"ok": true,
		"digest": digest,
		"ground_triangles": ground_tris,
		"patch_triangles": patch_tris,
		"projected_obstructions": obstruction_count,
		"avoidance_obstacles": _m207_obstacles.size(),
		"polygon_count": navmesh.get_polygon_count(),
		"vertex_count": navmesh.get_vertices().size(),
		"door_count": (desc.get("doors", []) as Array).size(),
	}
	return _m207_report.duplicate(true)


## True once the server map has integrated the region polygons (async in 4.7).
func is_bearing_navigation_ready_m2_07() -> bool:
	if not _m207_map.is_valid() or NavigationServer3D.map_get_iteration_id(_m207_map) <= 0:
		return false
	var doors: Array = _m207_descriptor.get("doors", []) as Array
	if doors.is_empty():
		return false
	var probe: Vector3 = _m207_v3((doors[0] as Dictionary).get("interior", [0, 0, 0]) as Array)
	return NavigationServer3D.map_get_closest_point(_m207_map, probe).distance_to(probe) < M2_07_PORTAL_SNAP_M


func find_path_m2_07(from: Vector3, to: Vector3) -> PackedVector3Array:
	if not _m207_map.is_valid():
		return PackedVector3Array()
	return NavigationServer3D.map_get_path(_m207_map, from, to, true)


func closest_point_m2_07(p: Vector3) -> Vector3:
	if not _m207_map.is_valid():
		return p
	return NavigationServer3D.map_get_closest_point(_m207_map, p)


## Navigation parity audit against the Rust bearing graph descriptor:
## - every pad surface exists at the Rust pad elevation,
## - every door portal routes landing -> interior through its own opening,
## - every path stays clear of props / pillars / terraces,
## - stoop tread and landing surfaces sit at the Rust structural elevations.
func audit_bearing_parity_m2_07() -> Dictionary:
	var out: Dictionary = {
		"ok": false,
		"doors_checked": 0,
		"blocked_doors": [],
		"wall_crossings": 0,
		"pad_mismatches": [],
		"tread_mismatches": [],
		"obstacle_intrusions": 0,
	}
	if not is_bearing_navigation_ready_m2_07():
		out["reason"] = "navigation_not_ready"
		return out
	var desc: Dictionary = _m207_descriptor
	var blocked: Array = []
	var pad_bad: Array = []
	var tread_bad: Array = []
	var crossings_bad: int = 0
	var intrusions: int = 0
	var footprints: Dictionary = {}
	for pad_v: Variant in desc.get("pads", []) as Array:
		var pad: Dictionary = pad_v as Dictionary
		footprints[str(pad["id"])] = pad
	for door_v: Variant in desc.get("doors", []) as Array:
		var door: Dictionary = door_v as Dictionary
		out["doors_checked"] = int(out["doors_checked"]) + 1
		var door_id: String = str(door["door_id"])
		var interior: Vector3 = _m207_v3(door["interior"] as Array)
		var landing: Vector3 = _m207_v3(door["landing"] as Array)
		var pad_hit: Vector3 = closest_point_m2_07(interior)
		if absf(pad_hit.y - interior.y) > M2_07_HEIGHT_TOLERANCE_M or pad_hit.distance_to(interior) > M2_07_PORTAL_SNAP_M:
			pad_bad.append(door_id)
		var land_hit: Vector3 = closest_point_m2_07(landing)
		if absf(land_hit.y - landing.y) > M2_07_HEIGHT_TOLERANCE_M:
			tread_bad.append(door_id + "#landing")
		# An obstructed landing snaps elsewhere (possibly through the opening onto the pad),
		# so the street-side approach itself must lie on the navigation mesh.
		if Vector2(land_hit.x - landing.x, land_hit.z - landing.z).length() > M2_07_PORTAL_SNAP_M:
			blocked.append(door_id)
			continue
		var path: PackedVector3Array = find_path_m2_07(landing, interior)
		if path.size() < 2 or path[path.size() - 1].distance_to(interior) > M2_07_PORTAL_SNAP_M:
			blocked.append(door_id)
			continue
		var fp: Dictionary = footprints.get(str(door["footprint_id"]), {}) as Dictionary
		crossings_bad += count_wall_crossings_m2_07(path, fp, desc.get("doors", []) as Array)
		intrusions += count_obstacle_intrusions_m2_07(path, desc)
	for tread_v: Variant in desc.get("treads", []) as Array:
		var tread: Dictionary = tread_v as Dictionary
		var verts: Array = tread.get("vertices", []) as Array
		if verts.is_empty() or str(tread.get("kind", "")) == "ramp":
			continue
		var c := Vector3.ZERO
		for v_v: Variant in verts:
			c += _m207_v3(v_v as Array)
		c /= float(verts.size())
		var hit: Vector3 = closest_point_m2_07(c + Vector3.UP * 0.1)
		if absf(hit.y - c.y) > M2_07_HEIGHT_TOLERANCE_M:
			tread_bad.append(str(tread["id"]))
	out["blocked_doors"] = blocked
	out["pad_mismatches"] = pad_bad
	out["tread_mismatches"] = tread_bad
	out["wall_crossings"] = crossings_bad
	out["obstacle_intrusions"] = intrusions
	out["ok"] = blocked.is_empty() and pad_bad.is_empty() and tread_bad.is_empty() and crossings_bad == 0 and intrusions == 0
	return out


## Number of path crossings of a footprint boundary that do NOT pass through one of
## that footprint's door openings (must be 0: walls are never walked through).
func count_wall_crossings_m2_07(path: PackedVector3Array, footprint: Dictionary, doors: Array) -> int:
	var poly: Array = footprint.get("vertices", []) as Array
	if poly.size() < 3:
		return 0
	var fp_id: String = str(footprint.get("id", ""))
	var bad: int = 0
	for i: int in range(path.size() - 1):
		var a := Vector2(path[i].x, path[i].z)
		var b := Vector2(path[i + 1].x, path[i + 1].z)
		for k: int in range(poly.size()):
			var p0: Array = poly[k] as Array
			var p1: Array = poly[(k + 1) % poly.size()] as Array
			var e0 := Vector2(_m207_q(p0[0]), _m207_q(p0[2]))
			var e1 := Vector2(_m207_q(p1[0]), _m207_q(p1[2]))
			var hit: Variant = Geometry2D.segment_intersects_segment(a, b, e0, e1)
			if hit == null:
				continue
			var x: Vector2 = hit as Vector2
			var through_door: bool = false
			for door_v: Variant in doors:
				var door: Dictionary = door_v as Dictionary
				if str(door.get("footprint_id", "")) != fp_id:
					continue
				var s: Array = door["sill"] as Array
				var sill := Vector2(_m207_q(s[0]), _m207_q(s[2]))
				var half_w: float = _m207_q(door["width_q"]) * 0.5
				if x.distance_to(sill) <= half_w + M2_07_JAMB_TOLERANCE_M:
					through_door = true
					break
			if not through_door:
				bad += 1
	return bad


## Number of path vertices / segment midpoints inside any prop, pillar, or terrace footprint.
func count_obstacle_intrusions_m2_07(path: PackedVector3Array, desc: Dictionary) -> int:
	var polys: Array[PackedVector2Array] = []
	for ob_v: Variant in desc.get("obstacles", []) as Array:
		var poly := PackedVector2Array()
		for pt_v: Variant in (ob_v as Dictionary).get("polygon", []) as Array:
			var pt: Array = pt_v as Array
			poly.append(Vector2(_m207_q(pt[0]), _m207_q(pt[1])))
		polys.append(poly)
	var n: int = 0
	for i: int in range(path.size()):
		var samples: Array[Vector2] = [Vector2(path[i].x, path[i].z)]
		if i + 1 < path.size():
			samples.append(Vector2((path[i].x + path[i + 1].x) * 0.5, (path[i].z + path[i + 1].z) * 0.5))
		for s: Vector2 in samples:
			for poly: PackedVector2Array in polys:
				if Geometry2D.is_point_in_polygon(s, poly):
					n += 1
	return n


## Canonical integer text identical to Rust `bearing_nav_canonical_text`.
static func bearing_parity_canonical_text_m2_07(desc: Dictionary) -> String:
	var lines := PackedStringArray()
	lines.append(str(desc.get("schema", "")))
	lines.append("grid|%d|%d|%d|%d|%d" % [
		_m207_i(desc.get("cell_q", 0)), _m207_i(desc.get("origin_x_q", 0)), _m207_i(desc.get("origin_z_q", 0)),
		_m207_i(desc.get("nx", 0)), _m207_i(desc.get("nz", 0)),
	])
	var hs := PackedStringArray()
	for h_v: Variant in desc.get("heights_q", []) as Array:
		hs.append(str(_m207_i(h_v)))
	lines.append("h|" + ",".join(hs))
	lines.append("m|" + str(desc.get("walkable_cells", "")))
	for patch_v: Variant in desc.get("pads", []) as Array:
		var pd: Dictionary = patch_v as Dictionary
		lines.append("pad|%s|%s|%s|%s" % [pd["id"], pd["owner_id"], pd["kind"], _m207_join_xyz(pd["vertices"] as Array)])
	for patch_v: Variant in desc.get("treads", []) as Array:
		var td: Dictionary = patch_v as Dictionary
		lines.append("tread|%s|%s|%s|%s" % [td["id"], td["owner_id"], td["kind"], _m207_join_xyz(td["vertices"] as Array)])
	for ob_v: Variant in desc.get("walls", []) as Array:
		var wd: Dictionary = ob_v as Dictionary
		lines.append("wall|%s|%s|%d|%d|%s" % [wd["id"], wd["kind"], _m207_i(wd["base_y_q"]), _m207_i(wd["height_q"]), _m207_join_xz(wd["polygon"] as Array)])
	for ob_v: Variant in desc.get("obstacles", []) as Array:
		var od: Dictionary = ob_v as Dictionary
		lines.append("obs|%s|%s|%d|%d|%s" % [od["id"], od["kind"], _m207_i(od["base_y_q"]), _m207_i(od["height_q"]), _m207_join_xz(od["polygon"] as Array)])
	for door_v: Variant in desc.get("doors", []) as Array:
		var dd: Dictionary = door_v as Dictionary
		var s: Array = dd["sill"] as Array
		var n: Array = dd["outward_permille"] as Array
		var l: Array = dd["landing"] as Array
		var it: Array = dd["interior"] as Array
		lines.append("door|%s|%s|%s|%d,%d,%d|%d,%d|%d|%d,%d,%d|%d,%d,%d|%d|%d|%d" % [
			dd["door_id"], dd["building_id"], dd["footprint_id"],
			_m207_i(s[0]), _m207_i(s[1]), _m207_i(s[2]),
			_m207_i(n[0]), _m207_i(n[1]),
			_m207_i(dd["width_q"]),
			_m207_i(l[0]), _m207_i(l[1]), _m207_i(l[2]),
			_m207_i(it[0]), _m207_i(it[1]), _m207_i(it[2]),
			_m207_i(dd["street_y_q"]), _m207_i(dd["riser_count"]), _m207_i(dd["stoop_run_q"]),
		])
	return "\n".join(lines)


static func compute_bearing_parity_digest_m2_07(desc: Dictionary) -> String:
	return bearing_parity_canonical_text_m2_07(desc).sha256_text()


func _m207_add_ground_faces(source: NavigationMeshSourceGeometryData3D, desc: Dictionary) -> int:
	var nx: int = _m207_i(desc.get("nx", 0))
	var nz: int = _m207_i(desc.get("nz", 0))
	var cell: float = _m207_q(desc.get("cell_q", 0))
	var ox: float = _m207_q(desc.get("origin_x_q", 0))
	var oz: float = _m207_q(desc.get("origin_z_q", 0))
	var heights: Array = desc.get("heights_q", []) as Array
	var mask: String = str(desc.get("walkable_cells", ""))
	if nx < 2 or nz < 2 or heights.size() != nx * nz or mask.length() != (nx - 1) * (nz - 1):
		return 0
	var faces := PackedVector3Array()
	var tris: int = 0
	for j: int in range(nz - 1):
		for i: int in range(nx - 1):
			if mask[j * (nx - 1) + i] != "1":
				continue
			var v00 := Vector3(ox + i * cell, _m207_q(heights[j * nx + i]), oz + j * cell)
			var v10 := Vector3(ox + (i + 1) * cell, _m207_q(heights[j * nx + i + 1]), oz + j * cell)
			var v11 := Vector3(ox + (i + 1) * cell, _m207_q(heights[(j + 1) * nx + i + 1]), oz + (j + 1) * cell)
			var v01 := Vector3(ox + i * cell, _m207_q(heights[(j + 1) * nx + i]), oz + (j + 1) * cell)
			_m207_push_up_tri(faces, v00, v10, v11)
			_m207_push_up_tri(faces, v00, v11, v01)
			tris += 2
	source.add_faces(faces, Transform3D.IDENTITY)
	return tris


func _m207_add_patch_faces(source: NavigationMeshSourceGeometryData3D, verts_raw: Array) -> int:
	if verts_raw.size() < 3:
		return 0
	var verts: Array[Vector3] = []
	var poly2 := PackedVector2Array()
	for v_v: Variant in verts_raw:
		var v: Vector3 = _m207_v3(v_v as Array)
		verts.append(v)
		poly2.append(Vector2(v.x, v.z))
	var idx: PackedInt32Array = Geometry2D.triangulate_polygon(poly2)
	var faces := PackedVector3Array()
	for t: int in range(0, idx.size(), 3):
		_m207_push_up_tri(faces, verts[idx[t]], verts[idx[t + 1]], verts[idx[t + 2]])
	source.add_faces(faces, Transform3D.IDENTITY)
	return idx.size() / 3


## Godot source faces are clockwise-front; normalize so every walkable face points up.
static func _m207_push_up_tri(faces: PackedVector3Array, a: Vector3, b: Vector3, c: Vector3) -> void:
	if (b - a).cross(c - a).y > 0.0:
		faces.append_array([a, c, b])
	else:
		faces.append_array([a, b, c])


static func _m207_i(v: Variant) -> int:
	if v is int:
		return int(v)
	return roundi(float(v))


static func _m207_q(v: Variant) -> float:
	return float(_m207_i(v)) * METERS_PER_Q


static func _m207_v3(a: Array) -> Vector3:
	return Vector3(_m207_q(a[0]), _m207_q(a[1]), _m207_q(a[2]))


static func _m207_join_xyz(pts: Array) -> String:
	var parts := PackedStringArray()
	for p_v: Variant in pts:
		var p: Array = p_v as Array
		parts.append("%d,%d,%d" % [_m207_i(p[0]), _m207_i(p[1]), _m207_i(p[2])])
	return ";".join(parts)


static func _m207_join_xz(pts: Array) -> String:
	var parts := PackedStringArray()
	for p_v: Variant in pts:
		var p: Array = p_v as Array
		parts.append("%d,%d" % [_m207_i(p[0]), _m207_i(p[1])])
	return ";".join(parts)

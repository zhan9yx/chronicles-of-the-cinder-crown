class_name CityNavigation
extends Node

var rev: int = 1
var _nodes: Dictionary = {}
var _edges: Dictionary = {}
var _sealed_tiers: Dictionary = {}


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

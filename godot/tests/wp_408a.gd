extends SceneTree

const CITY_NAV_SCRIPT = preload("res://scripts/city_navigation.gd")

var _failures: Array[String] = []


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)
		push_error("FAIL 408a: " + msg)


func _initialize() -> void:
	var nav: Node = CITY_NAV_SCRIPT.new()
	get_root().add_child(nav)

	var ped: Dictionary = {"width_m": 0.6, "height_m": 1.75, "max_grade_deg": 27.0, "curfew_exempt": false}
	var guard: Dictionary = {"width_m": 0.6, "height_m": 1.75, "max_grade_deg": 27.0, "curfew_exempt": true}
	var cart: Dictionary = {"width_m": 2.4, "height_m": 2.8, "max_grade_deg": 15.0, "curfew_exempt": false}
	var acc: Dictionary = {"width_m": 1.2, "height_m": 1.75, "max_grade_deg": 8.5, "curfew_exempt": false}

	# 1. Harbor to Acropolis continuous round-trip
	var up: Dictionary = nav.route(ped, "L04", "L20", "pedestrian", nav.rev, false)
	var down: Dictionary = nav.route(ped, "L20", "L04", "pedestrian", nav.rev, false)
	_assert(bool(up.get("ok", false)) and bool(down.get("ok", false)), "round-trip harbor <-> keep must pass")
	_assert(int(up.get("total_length_m", 0)) == int(down.get("total_length_m", -1)), "round-trip distance symmetric")

	# 2. Accessible route avoids stairs and uses elevator
	var acc_res: Dictionary = nav.route(acc, "L04", "L17", "accessible", nav.rev, false)
	_assert(bool(acc_res.get("ok", false)), "accessible route must succeed")
	var acc_edges: Array = acc_res.get("edges", [])
	_assert(acc_edges.has("e_acropolis_lift"), "accessible route must use acropolis lift")

	# 3. Mid-route Harbor Bridge closure triggers local replanning
	var base_cart: Dictionary = nav.route(cart, "L04", "L07", "cart", nav.rev, false)
	var replan: Dictionary = nav.close_edge_and_replan("r_harbor_bridge", cart, "L04", "L07", "cart", false)
	_assert(bool(replan.get("ok", false)) and bool(replan.get("replanned", false)), "bridge closure must replan")
	_assert(int(replan.get("total_length_m", 0)) > int(base_cart.get("total_length_m", 0)), "detour must have higher length")

	# 4. Night curfew & urban service unloading suspension
	var civ_night: Dictionary = nav.route(ped, "L07", "L17", "pedestrian", nav.rev, true)
	var guard_night: Dictionary = nav.route(guard, "L07", "L17", "pedestrian", nav.rev, true)
	_assert(not bool(civ_night.get("ok", true)) and bool(guard_night.get("ok", false)), "curfew blocks civilian but allows guard")
	var night_svc: Dictionary = nav.schedule_urban_services("night_curfew", [{"zone_id": "Zone B", "freight_tonnes": 50, "emergency_evac_needed": false}])
	_assert(night_svc.get("orders", []).is_empty(), "night curfew suspends freight unloading")

	# 5. Sealed layer rejects NPC teleportation
	nav.set_tier_sealed(3, true)
	var tp_res: Dictionary = nav.attempt_npc_layer_teleport("L12", "L17")
	_assert(bool(tp_res.get("rejected", false)) and str(tp_res.get("reason", "")) == "teleport_across_sealed_layer_forbidden", "NPC teleport across sealed layer must be rejected")

	nav.free()

	if _failures.is_empty():
		print("PASS 408a 5")
		quit(0)
	else:
		print("FAIL 408a " + str(_failures.size()))
		quit(1)

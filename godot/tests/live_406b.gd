extends SceneTree

## Ticket 406B Live Acceptance Test (`M`).
## Supports `-- --case 406b`, simulates crossing origin, underground cave
## negative Y descent, multi-city separation across 1,800m x 1,400m megacity
## and distant continent hubs, repeated barrier rebases, and return to legacy domain.

var _failed: bool = false
var _ran: bool = false
var _case_name: String = "406b"


func _initialize() -> void:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	for i: int in range(args.size()):
		if args[i] == "--case" and i + 1 < args.size():
			_case_name = args[i + 1]


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_live_suite()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("LIVE ASSERT FAILED [406b]: " + msg)
		_failed = true


func _run_live_suite() -> void:
	var wc: Node = (load("res://scripts/world_coordinates.gd") as Script).new()

	# 1. Megacity harbor -> citadel -> cave traversal crossing origin & negative Y
	var waypoints: Array = [
		wc.call("from_meters", "continent_v2", Vector3(-900.0, -6.0, 0.0)),
		wc.call("from_meters", "continent_v2", Vector3(0.0, 0.0, 0.0)),
		wc.call("from_meters", "continent_v2", Vector3(900.0, 184.0, 1400.0)),
		wc.call("make_world_pos", "continent_v2", Vector3i(500, 0, -400), Vector3i(32000, 1500, 16000)),
		wc.call("from_meters", "continent_v2", Vector3(-12.5, -4.5, -8.25)),
	]

	wc.call("register_physics_body", "player_live", waypoints[0], Vector3(5.0, 0.0, -2.5))
	wc.call("register_building_port", "harbor_lock_south", "west_canal_lock", waypoints[1])
	var tick: int = 10
	for i: int in range(waypoints.size()):
		var wp: Dictionary = waypoints[i]
		var rec: Dictionary = wc.call("rebase", wp, true, tick)
		_assert(bool(rec["ok"]), "live barrier rebase step %d ok" % i)
		_assert(float(rec["max_reprojection_error_mm"]) <= 1.0, "live step %d drift <= 1 mm" % i)
		tick += 10

	# 2. Multi-player distant city separation projection remains exact
	var city_a: Dictionary = wc.call("make_world_pos", "continent_v2", Vector3i(1000, 0, 0), Vector3i(12000, 0, 0))
	var city_b: Dictionary = wc.call("make_world_pos", "continent_v2", Vector3i(1000, 0, 0), Vector3i(12500, 0, 0))
	wc.call("rebase", city_a, true, tick)
	var loc_a: Vector3 = (wc.call("to_local", city_a) as Dictionary)["local_m"]
	var loc_b: Vector3 = (wc.call("to_local", city_b) as Dictionary)["local_m"]
	_assert(abs((loc_b.x - loc_a.x) - 0.5) < 0.001, "distant multi-city relative precision must be <= 1 mm")

	# 3. Return to legacy domain via versioned mapping
	var legacy_anchor: Dictionary = wc.call("from_meters", "continent_v2", Vector3(-900.0, 0.0, 0.0))
	wc.call("register_legacy_mapping", "legacy_harbor_v1", 1, legacy_anchor)
	var ret: Dictionary = wc.call("map_legacy_entry", "legacy_harbor_v1", 1, Vector3(12.0, 0.0, 6.0))
	_assert(bool(ret["ok"]), "return to legacy harbor domain must succeed")
	var ret_rebase: Dictionary = wc.call("rebase", ret["world_pos"], true, tick + 10)
	_assert(bool(ret_rebase["ok"]) and float(ret_rebase["max_reprojection_error_mm"]) <= 1.0, "legacy return rebase <= 1 mm")

	# 4. Invariant check on physics velocity and building port after full tour
	var p_end: Dictionary = wc.call("get_physics_body", "player_live")
	var port_end: Dictionary = wc.call("get_building_port", "harbor_lock_south")
	_assert((p_end["velocity_m_s"] as Vector3).is_equal_approx(Vector3(5.0, 0.0, -2.5)), "velocity preserved across full tour")
	_assert(str(port_end["building_id"]) == "west_canal_lock", "building port preserved across full tour")

	wc.free()
	if not _failed:
		print("PASS live_406b 4")

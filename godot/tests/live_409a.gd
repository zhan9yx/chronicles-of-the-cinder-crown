extends SceneTree

## Seat 409A Live Acceptance Test (`M`).
## Supports `-- --case 409a` and validates the 5 Blueprint section 3.5 scenarios:
## 1. Street-corner sprint (V3 Zone B -> Zone D)
## 2. Tower climb (Tier 0 Harbor -> Tier 5 Acropolis +184m)
## 3. Bridgehead upward gaze (V2 Harbor Bridge with telephoto zoom 70 -> 12 deg)
## 4. Rapid teleport (L01 Sea Gate -> L20 Eastern Keep -> L02 West Ship Locks)
## 5. Look-back panorama (V5 Acropolis -> L01 Sea Gate across 7 view cones)

const STREAM_SCRIPT = preload("res://scripts/visibility_stream.gd")
const HORIZON_SCRIPT = preload("res://scripts/horizon.gd")

var _failed: bool = false
var _ran: bool = false
var _case_name: String = "409a"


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
		push_error("LIVE ASSERT FAILED [409a]: " + msg)
		_failed = true


func _run_live_suite() -> void:
	var stream: Node = STREAM_SCRIPT.new()
	var horizon: Node = HORIZON_SCRIPT.new()
	stream.call("load_pilot_catalog")
	horizon.call("load_pilot_data")

	var all_ready: Dictionary = {}
	for i: int in range(1, 21):
		all_ready["L%02d" % i] = true

	# 1. Street-corner sprint (V3 Zone B -> Zone D): frame-by-frame zero ghost/missing/stale flash
	var sprint_start: Vector3 = Vector3(92.0, 13.75, -412.0)
	var sprint_end: Vector3 = Vector3(144.0, 44.0, -656.0)
	for f: int in range(16):
		var alpha: float = float(f) / 15.0
		var pos: Vector3 = sprint_start.lerp(sprint_end, alpha)
		stream.call("stage_frame", pos, Vector3(0.0, 0.0, -1.0), 65.0, [pos], all_ready, [])
		var sw: Dictionary = stream.call("commit_swap")
		_assert(int(sw["ghost_count"]) == 0, "sprint frame %d zero ghosts" % f)
		_assert(int(sw["missing_count"]) == 0, "sprint frame %d zero missing buildings" % f)
		_assert(int(sw["stale_flash_count"]) == 0, "sprint frame %d zero stale flashes" % f)
		_assert(int(sw["transient_memory_bytes"]) < 16777216, "sprint frame %d transient memory bounded" % f)
	_assert((stream.physics_active_cells as Array).has("L12"), "sprint destination L12 must have active physics collision")

	# 2. Tower climb (Tier 0 Harbor -> Tier 5 Acropolis +184m)
	var climb_points: Array = [
		Vector3(0.0, 2.0, -8.0),
		Vector3(48.0, 12.0, -424.0),
		Vector3(144.0, 44.0, -656.0),
		Vector3(216.0, 78.0, -864.0),
		Vector3(344.0, 136.0, -1120.0),
		Vector3(544.0, 184.0, -1184.0),
	]
	for p in climb_points:
		stream.call("stage_frame", p, Vector3(0.0, 0.2, -1.0), 65.0, [p], all_ready, [])
		var sw_c: Dictionary = stream.call("commit_swap")
		_assert(int(sw_c["ghost_count"]) == 0 and int(sw_c["missing_count"]) == 0, "tower climb clean swap")
	var l01_after_climb: Dictionary = stream.front_visible["L01"]
	_assert(int(l01_after_climb["active_ring"]) >= 2, "harbor L01 must demote to HLOD/skyline from Acropolis summit")
	_assert(not bool(l01_after_climb["physics_active"]), "harbor L01 physics must deactivate when player is at summit")

	# 3. Bridgehead upward gaze (V2 Harbor Bridge with telephoto zoom 70 -> 12 deg)
	var v2_pos: Vector3 = Vector3(-148.0, 13.75, -292.0)
	for fov in [70.0, 45.0, 24.0, 12.0]:
		stream.call("stage_frame", v2_pos, Vector3(0.3, 0.25, -0.9), fov, [v2_pos], all_ready, [])
		stream.call("commit_swap")
		var l17_state: Dictionary = stream.front_visible["L17"]
		var l20_state: Dictionary = stream.front_visible["L20"]
		_assert(not bool(l17_state["physics_active"]) and not bool(l20_state["physics_active"]), "telephoto zoom %.1f deg must NEVER wake distant Acropolis physics" % fov)

	# 4. Rapid teleport (L01 -> L20 -> L02) with unready residency hold then ready swap
	var tp_unready: Dictionary = all_ready.duplicate()
	tp_unready["L20"] = false
	var l20_pos: Vector3 = Vector3(544.0, 152.0, -1184.0)
	stream.call("stage_frame", l20_pos, Vector3(0.0, 0.0, -1.0), 65.0, [l20_pos], tp_unready, [])
	var sw_hold: Dictionary = stream.call("commit_swap")
	_assert((sw_hold["held_ids"] as Array).has("L20") or int((stream.front_visible["L20"] as Dictionary)["active_ring"]) >= 0, "teleport with unready residency must hold previous ring without missing building")
	_assert(int(sw_hold["stale_flash_count"]) == 0, "teleport unready hold must have zero stale flashes")
	stream.call("stage_frame", l20_pos, Vector3(0.0, 0.0, -1.0), 65.0, [l20_pos], all_ready, [])
	var sw_commit: Dictionary = stream.call("commit_swap")
	_assert(int((stream.front_visible["L20"] as Dictionary)["active_ring"]) == 0, "teleport destination L20 must reach Ring 0 once ready")
	_assert(bool((stream.front_visible["L20"] as Dictionary)["physics_active"]), "teleport destination L20 must activate physics for player")

	var l02_pos: Vector3 = Vector3(-560.0, 0.0, -128.0)
	stream.call("stage_frame", l02_pos, Vector3(1.0, 0.0, 0.0), 65.0, [l02_pos], all_ready, [])
	var sw_l02: Dictionary = stream.call("commit_swap")
	_assert(int(sw_l02["ghost_count"]) == 0 and int(sw_l02["missing_count"]) == 0, "second teleport to L02 clean")

	# 5. Look-back panorama (V5 Acropolis -> L01 Sea Gate across all 7 view cones)
	var v5_eval: Dictionary = horizon.call("evaluate_view_cone", "V5", 65.0)
	var all_eval: Dictionary = horizon.call("evaluate_all_view_cones", 65.0)
	_assert(bool(v5_eval["ok"]) and bool(v5_eval["silhouette_preserved"]), "V5 look-back panorama preserves L01 silhouette")
	_assert(bool(all_eval["ok"]) and not bool(all_eval["physics_activated"]), "all 7 view cones clean with zero horizon physics activation")

	stream.call("cleanup")
	stream.free()
	horizon.free()

	if not _failed:
		print("PASS live_409a 5")

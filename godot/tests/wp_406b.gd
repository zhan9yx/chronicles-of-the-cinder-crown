extends SceneTree

## Ticket 406B Headless Acceptance Test (`H`).
## Verifies:
## 1. Euclidean negative coordinate normalization across cell boundaries (-1 mm -> cell -1, 63999 mm)
## 2. City-local <-> Godot right-handed axis conversion (+X East, +Y Up, +Z <-> -Z North)
## 3. Non-barrier rebase rejection (`not_at_barrier`) preserving origin untouched
## 4. Barrier rebase shifting physics, camera, particles, audio, navigation, and
##    interpolation caches atomically with <= 1 mm reprojection error and invariant IDs/velocities/ports
## 5. Round-trip rebase zero drift and legacy map version mapping return-to-old-domain.

var _failed: bool = false
var _ran: bool = false


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_all_tests()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("ASSERT FAILED [406b]: " + msg)
		_failed = true


func _run_all_tests() -> void:
	var coords_script: Script = load("res://scripts/world_coordinates.gd")
	_assert(coords_script != null, "world_coordinates.gd must load")
	var wc: Node = coords_script.new()

	_test_negative_normalization_and_axes(wc)
	_test_non_barrier_rebase_rejected(wc)
	_test_barrier_rebase_six_subsystems_and_invariants(wc)
	_test_round_trip_zero_drift(wc)
	_test_legacy_map_mapping(wc)

	wc.free()
	if not _failed:
		print("PASS 406b 5")


func _test_negative_normalization_and_axes(wc: Node) -> void:
	var neg: Dictionary = wc.call("make_world_pos", "continent_v2", Vector3i.ZERO, Vector3i(-1, -64001, 64000))
	_assert(neg["cell"] == Vector3i(-1, -2, 1), "negative Euclidean carry must match (-1, -2, 1)")
	_assert(neg["offset_mm"] == Vector3i(63999, 63999, 0), "negative Euclidean remainder must be in [0, 64000)")

	var gd: Vector3 = wc.call("city_local_to_godot", Vector3(450.0, 38.0, 900.0))
	_assert(gd.is_equal_approx(Vector3(450.0, 38.0, -900.0)), "city-local to Godot must flip Z only")
	var back: Vector3 = wc.call("godot_to_city_local", gd)
	_assert(back.is_equal_approx(Vector3(450.0, 38.0, 900.0)), "Godot to city-local round-trip must be exact")


func _test_non_barrier_rebase_rejected(wc: Node) -> void:
	var far_pos: Dictionary = wc.call("make_world_pos", "continent_v2", Vector3i(12, 0, -8), Vector3i(500, 0, 500))
	var rej: Dictionary = wc.call("rebase", far_pos, false, 10)
	_assert(not bool(rej["ok"]) and str(rej["reason"]) == "not_at_barrier", "rebase outside barrier must be rejected")
	var orig: Dictionary = wc.call("get_origin")
	_assert(orig["cell"] == Vector3i.ZERO, "rejected rebase must leave origin untouched")


func _test_barrier_rebase_six_subsystems_and_invariants(wc: Node) -> void:
	var hero_pos: Dictionary = wc.call("make_world_pos", "continent_v2", Vector3i(20, 1, -15), Vector3i(12500, 500, 48000))
	var port_pos: Dictionary = wc.call("make_world_pos", "continent_v2", Vector3i(20, 1, -15), Vector3i(20000, 0, 40000))
	var vel: Vector3 = Vector3(3.5, -0.25, 2.0)

	wc.call("register_physics_body", "hero_01", hero_pos, vel)
	wc.call("register_building_port", "sea_gate_arch_west", "twin_arch_sea_gate", port_pos)
	var h_loc0: Vector3 = (wc.call("get_physics_body", "hero_01") as Dictionary)["local_pos_m"]
	wc.call("register_subsystem_point", "camera", "main_cam", h_loc0 + Vector3(0.0, 2.0, 4.0))
	wc.call("register_subsystem_point", "particles", "sparks", h_loc0)
	wc.call("register_subsystem_point", "audio", "bell", h_loc0)
	wc.call("register_subsystem_point", "navigation", "wp_0", h_loc0)
	wc.call("register_interpolation_entry", "hero_mesh", h_loc0 - Vector3(0.2, 0.0, 0.0), h_loc0)

	var receipt: Dictionary = wc.call("rebase", hero_pos, true, 50)
	_assert(bool(receipt["ok"]), "barrier rebase must succeed")
	_assert(receipt["new_cell"] == Vector3i(20, 1, -15), "origin must snap to integer cell")
	_assert(float(receipt["max_reprojection_error_mm"]) <= 1.0, "reprojection drift must be <= 1 mm")
	_assert((receipt["synced_subsystems"] as Array).size() == 6, "all 6 subsystems must synchronize")

	var body_after: Dictionary = wc.call("get_physics_body", "hero_01")
	_assert(str(body_after["entity_id"]) == "hero_01", "entity_id must stay invariant")
	_assert((body_after["velocity_m_s"] as Vector3).is_equal_approx(vel), "velocity must stay invariant")

	var port_after: Dictionary = wc.call("get_building_port", "sea_gate_arch_west")
	_assert(str(port_after["building_id"]) == "twin_arch_sea_gate", "building port must stay invariant")

	var interp_after: Dictionary = wc.call("get_interpolation_entry", "hero_mesh")
	var delta_x: float = (interp_after["curr"] as Vector3).x - (interp_after["prev"] as Vector3).x
	_assert(abs(delta_x - 0.2) < 0.001, "interpolation delta must be preserved across rebase")


func _test_round_trip_zero_drift(wc: Node) -> void:
	var home: Dictionary = wc.call("make_world_pos", "continent_v2", Vector3i.ZERO, Vector3i.ZERO)
	var back: Dictionary = wc.call("rebase", home, true, 60)
	_assert(bool(back["ok"]) and back["new_cell"] == Vector3i.ZERO, "round-trip rebase to origin must succeed")
	_assert(float(back["max_reprojection_error_mm"]) <= 1.0, "round-trip reprojection error must be <= 1 mm")


func _test_legacy_map_mapping(wc: Node) -> void:
	var anchor: Dictionary = wc.call("from_meters", "continent_v2", Vector3(1280.0, 0.0, 2560.0))
	wc.call("register_legacy_mapping", "legacy_ashford_port", 1, anchor)
	var mapped: Dictionary = wc.call("map_legacy_entry", "legacy_ashford_port", 1, Vector3(-10.5, 12.0, 4.25))
	_assert(bool(mapped["ok"]), "legacy map v1 mapping must succeed")
	var expected: Dictionary = wc.call("from_meters", "continent_v2", Vector3(1269.5, 12.0, 2564.25))
	_assert(mapped["world_pos"] == expected, "legacy entry mapping must match canonical WorldPos")
	var miss: Dictionary = wc.call("map_legacy_entry", "legacy_ashford_port", 99, Vector3.ZERO)
	_assert(not bool(miss["ok"]), "unknown legacy version must fail")

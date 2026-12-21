extends SceneTree

## Live visual/gameplay verification for Seat 410A (Blueprint section 3.5 M):
## - 7 canonical viewpoints (V1..V7) + 1 continuous walking route (civic_memorial_axis)
## - Day/night and storm re-walk verification
## - Enter L08 (enterable hydro millhouse) -> indoor item pickup recorded in city memory
##   -> reject fake entry on L09 (shell_only aqueduct) -> exit gate L01 -> caravan pursuit
## - Neutral greybox mode prior to art signoff and clean resource teardown

const SLICE_SCENE = preload("res://scenes/capital_slice.tscn")

var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _initialize() -> void:
	var slice: Node = SLICE_SCENE.instantiate()
	_check(slice != null, "capital_slice.tscn failed to instantiate")
	get_root().add_child(slice)
	slice.call("ensure_subsystems")

	# 1. Inspect all 7 viewpoints (V1..V7) with camera zoom and confirm zero physics activation
	var vp_node: Node = slice.get_node_or_null("CityViewpoints")
	var cam: Node = slice.get_node_or_null("MainCamera")
	_check(vp_node != null and cam != null, "CityViewpoints and MainCamera must exist in scene")
	for cid in ["V1", "V2", "V3", "V4", "V5", "V6", "V7"]:
		var res: Dictionary = vp_node.call("select_viewpoint", cid, cam, 50.0)
		_check(bool(res.get("ok", false)), "live viewpoint %s failed" % cid)
		_check(bool(res.get("physics_activated", true)) == false, "live viewpoint %s must not wake physics" % cid)

	var sight: Dictionary = vp_node.call("verify_sightlines", [])
	_check(bool(sight.get("all_clear", false)), "all 7 live viewpoints must have clear sightlines")

	# 2. Continuous walking route: civic_memorial_axis (L04 -> L17) in clear summer day
	var walk_day: Dictionary = slice.call("show_route", "civic_memorial_axis", "summer", "clear", "day")
	_check(bool(walk_day.get("ok", false)), "civic_memorial_axis day walk failed")
	_check(str(walk_day.get("time_of_day", "")) == "day", "expected day time_of_day")
	_check(str(walk_day.get("weather", "")) == "clear", "expected clear weather")
	_check(
		str(walk_day.get("art_signoff_mode", "")) == "neutral_greybox_and_scale_only",
		"expected neutral greybox mode prior to art signoff"
	)

	# 3. Day/night and storm re-walk on the same continuous spine
	var walk_storm_night: Dictionary = slice.call("show_route", "civic_memorial_axis", "winter", "storm", "night")
	_check(bool(walk_storm_night.get("ok", false)), "civic_memorial_axis storm night re-walk failed")
	_check(str(walk_storm_night.get("time_of_day", "")) == "night", "expected night time_of_day")
	_check(str(walk_storm_night.get("weather", "")) == "storm", "expected storm weather override")
	var night_gate: Dictionary = walk_storm_night.get("gate_access", {})
	_check(not bool(night_gate.get("allowed", true)), "L15 gate must close for unexempt actor at night")

	# 4. Indoor item pickup -> reject shell_only -> exit gate -> caravan pursuit
	var enter_l08: Dictionary = slice.call("attempt_enter_building", "L08")
	_check(bool(enter_l08.get("ok", false)), "player must be able to enter L08 hydro millhouse")
	_check(str(enter_l08.get("interior_id", "")) == "hydro_millhouse_interior", "unexpected L08 interior_id")

	var pickup_mem: Dictionary = slice.call(
		"record_city_memory",
		"indoor_item_pickup",
		"Zone C",
		{"landmark_id": "L08", "item_id": "brass_sluice_key"}
	)
	_check(int(pickup_mem.get("seq", 0)) == 1, "indoor pickup must be recorded in city memory")

	var fake_l09: Dictionary = slice.call("attempt_enter_building", "L09")
	_check(not bool(fake_l09.get("ok", true)), "L09 aqueduct shell_only must reject fake entrance")
	_check(bool(fake_l09.get("fake_entrance_blocked", false)), "L09 must flag fake_entrance_blocked")

	var exit_gate_day: Dictionary = slice.call("check_gate_access", "L01", {"gate_pass": true}, false)
	_check(bool(exit_gate_day.get("allowed", false)), "L01 sea gate must allow passage with gate_pass")

	var caravan_tax: Dictionary = slice.call("evaluate_tax_route", "L04", "L15", 2400, false)
	_check(int(caravan_tax.get("tariff_gp", 0)) > 0, "caravan tax route must compute positive tariff")

	var pursuit_mem: Dictionary = slice.call(
		"record_city_memory",
		"caravan_pursuit_started",
		"Zone A",
		{"exit_gate": "L01", "target_dest": "L15", "cargo_gp": 2400}
	)
	_check(int(pursuit_mem.get("seq", 0)) == 2, "caravan pursuit must append to city memory")
	_check((slice.call("get_city_memory") as Array).size() == 2, "city memory must hold both live events")

	# 5. Clean teardown
	slice.call("cleanup")
	get_root().remove_child(slice)
	slice.free()

	if _failures.is_empty():
		print("PASS live_410a %d" % _checks)
		quit(0)
	else:
		for f in _failures:
			push_error("FAIL live_410a: " + f)
		quit(1)

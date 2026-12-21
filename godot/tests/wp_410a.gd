extends SceneTree

## Headless verification for Seat 410A (Capital Showcase Slice & Viewpoints).
## Covers:
## - capital_slice.tscn instantiation and subsystem wiring
## - Deterministic show_route(id, season) across all 6 route archetypes x 4 seasons
## - All 7 canonical view cones (V1..V7) sightlines, occluder detection, zero physics activation
## - Honest building entry classification (enterable / partial_enterable / shell_only)
##   with shell_only fake-entrance rejection
## - Real dual-branch gravity water supply, tax route customs tariff, gate curfew, city memory
## - Neutral greybox mode prior to art signoff and clean teardown

const SLICE_SCENE = preload("res://scenes/capital_slice.tscn")
const SLICE_SCRIPT = preload("res://scripts/capital_slice.gd")
const VIEWPOINTS_SCRIPT = preload("res://scripts/city_viewpoints.gd")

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

	# 1. Verify all 6 routes x 4 seasons deterministically
	var routes: Array[String] = [
		"harbor",
		"guild_street",
		"workshops",
		"residential_terraces",
		"civic_memorial_axis",
		"high_landmarks",
	]
	var seasons: Array[String] = ["spring", "summer", "autumn", "winter"]
	for route_id in routes:
		for season in seasons:
			var r1: Dictionary = slice.call("show_route", route_id, season)
			var r2: Dictionary = slice.call("show_route", route_id, season)
			_check(bool(r1.get("ok", false)), "show_route failed for %s/%s" % [route_id, season])
			_check(str(r1.get("route_id", "")) == route_id, "route_id mismatch for %s" % route_id)
			_check(str(r1.get("season", "")) == season, "season mismatch for %s" % season)
			_check(
				str(r1.get("art_signoff_mode", "")) == "neutral_greybox_and_scale_only",
				"art_signoff_mode must remain neutral_greybox_and_scale_only"
			)
			_check(
				(r1.get("bound_landmarks", []) as Array).size() >= 3,
				"bound_landmarks too small for %s" % route_id
			)
			_check(
				str(r1.get("lighting_weather", "")) == str(r2.get("lighting_weather", "")),
				"non-deterministic lighting_weather for %s/%s" % [route_id, season]
			)
			_check(
				bool((r1.get("viewpoint", {}) as Dictionary).get("physics_activated", true)) == false,
				"viewpoint selection must never activate physics"
			)

	# Reject unknown route and unknown season cleanly
	var bad_route: Dictionary = slice.call("show_route", "nonexistent_route", "spring")
	_check(not bool(bad_route.get("ok", true)), "unknown route must fail cleanly")
	var bad_season: Dictionary = slice.call("show_route", "harbor", "monsoon")
	_check(not bool(bad_season.get("ok", true)), "unknown season must fail cleanly")

	# 2. Verify all 7 canonical viewpoints (V1..V7) + sightlines + occluder blocking
	var vp_node: Node = slice.get_node_or_null("CityViewpoints")
	_check(vp_node != null, "CityViewpoints child missing from capital_slice.tscn")
	var load_res: Dictionary = vp_node.call("load_from_metrics")
	_check(int(load_res.get("viewpoint_count", 0)) == 7, "expected 7 viewpoints")
	_check(int(load_res.get("landmark_count", 0)) == 20, "expected 20 landmarks")

	var vp_list: Array = vp_node.call("list_viewpoints")
	_check(vp_list.size() == 7, "list_viewpoints must return 7 cones")

	var cam: Node = slice.get_node_or_null("MainCamera")
	for vp in vp_list:
		var cid: String = str((vp as Dictionary).get("id", ""))
		var sel: Dictionary = vp_node.call("select_viewpoint", cid, cam, 32.0)
		_check(bool(sel.get("ok", false)), "select_viewpoint failed for %s" % cid)
		_check(bool(sel.get("physics_activated", true)) == false, "zoom must not activate physics for %s" % cid)
		_check(is_equal_approx(float(sel.get("fov_deg", 0.0)), 32.0), "fov_deg mismatch for %s" % cid)

	var clear_sight: Dictionary = vp_node.call("verify_sightlines", [])
	_check(bool(clear_sight.get("ok", false)), "clear sightlines check failed")
	_check(bool(clear_sight.get("all_clear", false)), "all_clear expected true with no occluders")

	# Place an occluder midpoint along V2 (cam (-148, 13.75, -292) -> L12 (144, 44, -656))
	var mid_v2: Vector3 = Vector3(-2.0, 28.875, -474.0)
	var blocker_aabb: AABB = AABB(mid_v2 - Vector3(20.0, 20.0, 20.0), Vector3(40.0, 40.0, 40.0))
	var blocked_sight: Dictionary = vp_node.call("verify_sightlines", [{"id": "illegal_tower", "aabb": blocker_aabb}])
	_check(not bool(blocked_sight.get("all_clear", true)), "occluder should block V2 sightline")
	var v2_report: Dictionary = (blocked_sight.get("sightlines", {}) as Dictionary).get("V2", {})
	_check(not bool(v2_report.get("clear", true)), "V2 must be reported blocked")
	_check(str(v2_report.get("blocker_id", "")) == "illegal_tower", "V2 blocker_id mismatch")

	# 3. Honest building entry classification across all 20 landmarks
	var manifests: Array = slice.call("list_building_manifests")
	_check(manifests.size() == 20, "expected 20 building manifests")
	var enterable_cnt: int = 0
	var partial_cnt: int = 0
	var shell_cnt: int = 0
	for m in manifests:
		var md: Dictionary = m
		var kind: String = str(md.get("entry_kind", ""))
		var lid: String = str(md.get("id", ""))
		_check(str(md.get("mesh_mode", "")) == "neutral_greybox", "mesh_mode must be neutral_greybox for %s" % lid)
		_check(bool(md.get("art_signed", true)) == false, "art_signed must be false prior to signoff for %s" % lid)
		if kind == "enterable":
			enterable_cnt += 1
		elif kind == "partial_enterable":
			partial_cnt += 1
		elif kind == "shell_only":
			shell_cnt += 1
		else:
			_check(false, "invalid entry_kind %s on %s" % [kind, lid])

	_check(enterable_cnt == 7, "expected 7 enterable landmarks")
	_check(partial_cnt == 6, "expected 6 partial_enterable landmarks")
	_check(shell_cnt == 7, "expected 7 shell_only landmarks")

	# Verify enterable succeeds and shell_only strictly rejects fake entrances
	var enter_ok: Dictionary = slice.call("attempt_enter_building", "L08")
	_check(bool(enter_ok.get("ok", false)), "L08 hydro millhouse should be enterable")
	_check(bool(enter_ok.get("portal_honest", false)), "L08 portal_honest must be true")
	_check(str(enter_ok.get("interior_id", "")) == "hydro_millhouse_interior", "L08 interior_id mismatch")

	for shell_id in ["L03", "L09", "L11", "L14", "L16", "L18", "L19"]:
		var enter_shell: Dictionary = slice.call("attempt_enter_building", shell_id)
		_check(not bool(enter_shell.get("ok", true)), "%s shell_only must reject entry" % shell_id)
		_check(bool(enter_shell.get("fake_entrance_blocked", false)), "%s must flag fake_entrance_blocked" % shell_id)
		_check(str(enter_shell.get("reason", "")) == "shell_only_no_interior", "%s reason mismatch" % shell_id)

	# 4. Real dual-branch gravity water supply, tax route, gate curfew, and city memory
	var water_spring: Dictionary = slice.call("get_water_supply_state", "spring")
	var water_summer: Dictionary = slice.call("get_water_supply_state", "summer")
	_check(str(water_spring.get("source_id", "")) == "L19", "water source must be L19")
	_check(bool(water_spring.get("gravity_driven", false)), "water supply must be gravity_driven")
	var west_spring: float = float((water_spring.get("west_hydro_branch", {}) as Dictionary).get("flow_m3_s", 0.0))
	var west_summer: float = float((water_summer.get("west_hydro_branch", {}) as Dictionary).get("flow_m3_s", 0.0))
	_check(west_spring > west_summer and west_summer > 0.0, "spring hydro flow must exceed summer flow")

	var tax_day: Dictionary = slice.call("evaluate_tax_route", "L04", "L12", 1000, false)
	_check(int(tax_day.get("tariff_gp", 0)) >= 20, "tariff_gp must be positive for 1000 gp cargo")

	var gate_night_blocked: Dictionary = slice.call("check_gate_access", "L15", {"curfew_exempt": false}, true)
	_check(not bool(gate_night_blocked.get("allowed", true)), "L15 must enforce night curfew")
	var gate_night_pass: Dictionary = slice.call("check_gate_access", "L15", {"gate_pass": true}, true)
	_check(bool(gate_night_pass.get("allowed", false)), "L15 must allow actor with gate_pass")

	var mem1: Dictionary = slice.call("record_city_memory", "customs_clearance", "Zone B", {"cargo_gp": 1000})
	_check(int(mem1.get("seq", 0)) == 1, "first city memory entry seq must be 1")
	var mem_log: Array = slice.call("get_city_memory")
	_check(mem_log.size() == 1, "city memory log must contain 1 entry")

	# 5. Clean teardown
	slice.call("cleanup")
	get_root().remove_child(slice)
	slice.free()

	if _failures.is_empty():
		print("PASS 410a %d" % _checks)
		quit(0)
	else:
		for f in _failures:
			push_error("FAIL 410a: " + f)
		quit(1)

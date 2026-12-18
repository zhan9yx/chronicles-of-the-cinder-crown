extends SceneTree

## H-level headless verification harness for M3 Wave 312 Seat 312A.
## Covers full indoor workflow & counterexamples:
## enter room (hydrate) -> open cabinet -> store/take item UID -> trial-fit & swap window
## (with unified thermal/acoustic/lighting opening coupling) -> light hearth -> sit/lie ->
## climb stairs -> leave (dehydrate) & re-enter without item loss -> load-bearing damage
## spatial revision invalidation -> disconnect lease revocation without item loss ->
## clearance/bounds rejection.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS 312a %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 312a %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _build_workshop_room_spec() -> Dictionary:
	return {
		"room_id": "workshop_smith_01",
		"portal_id": "door_main",
		"revision": 1,
		"bounds_aabb": AABB(Vector3(-4.0, 0.0, -4.0), Vector3(8.0, 6.4, 8.0)),
		"floors": [
			{"floor_id": 0, "elevation_m": 0.0, "ceiling_m": 3.2},
			{"floor_id": 1, "elevation_m": 3.2, "ceiling_m": 2.8},
		],
		"stairs": [
			{"id": "stair_loft_01", "from_floor_id": 0, "to_floor_id": 1},
		],
		"openings": [
			{"id": "op_door_main", "kind": "Door", "open_ratio": 0.0, "infill": "open"},
			{"id": "op_win_south", "kind": "Window", "open_ratio": 0.0, "infill": "glass"},
		],
		"clearance": [
			{"id": "clr_escape_01", "floor_id": 0, "kind": "EscapeCorridor", "min_x": -0.6, "max_x": 0.6, "min_z": 1.0, "max_z": 4.0},
		],
		"furniture": [
			{"id": "cab_tools_01", "portal_id": "door_main", "floor_id": 0, "aabb": AABB(Vector3(-3.5, 0.0, -2.5), Vector3(1.0, 1.8, 0.8))},
			{"id": "hearth_01", "portal_id": "door_main", "floor_id": 0, "aabb": AABB(Vector3(2.2, 0.0, -3.2), Vector3(1.2, 2.0, 1.2))},
			{"id": "loft_chest_01", "portal_id": "door_back", "floor_id": 1, "aabb": AABB(Vector3(-2.0, 3.2, -3.0), Vector3(0.9, 0.8, 0.6))},
		],
		"parts": {
			"win_south": {
				"kind": "window",
				"asset_id": "win_wood_single_v1",
				"infill": "glass",
				"open_ratio": 0.0,
				"opening_id": "op_win_south",
				"atomic_port_id": "port_win_south",
				"hinge_id": "hinge_win_south",
				"floor_id": 0,
				"is_load_bearing": false,
			},
			"pillar_nw": {
				"kind": "pillar",
				"asset_id": "pillar_oak_heavy",
				"floor_id": 0,
				"is_load_bearing": true,
			},
			"door_main_part": {
				"kind": "door",
				"asset_id": "door_oak_v1",
				"width_m": 1.0,
				"height_m": 2.1,
				"opening_id": "op_door_main",
				"atomic_port_id": "port_door_main",
				"hinge_id": "hinge_door_main",
				"floor_id": 0,
				"is_load_bearing": false,
			},
		},
		"atomic_ports": {
			"port_hearth_01": "hearth_01",
			"port_win_south": "win_south",
		},
	}


func _run_all_cases() -> bool:
	var scene_res: Resource = ResourceLoader.load("res://scenes/workshop_room.tscn")
	if not (scene_res is PackedScene):
		return _fail("load_workshop_room_tscn_failed")

	var room_stream: Node = (scene_res as PackedScene).instantiate()
	root.add_child(room_stream)

	var fixtures: Node = room_stream.get_node_or_null("FixtureController")
	var customizer: Node = room_stream.get_node_or_null("RoomCustomizer")
	if fixtures == null or customizer == null:
		room_stream.free()
		return _fail("workshop_scene_missing_controllers")

	fixtures.call("register_cabinet", "cab_tools_01", "port_cab_01")
	fixtures.call("register_hearth", "hearth_01", "port_hearth_01", "op_win_south")
	fixtures.call("register_seat", "cot_01", ["sit", "lie"])
	fixtures.call("register_seat", "bench_01", ["sit", "work"])

	var spec: Dictionary = _build_workshop_room_spec()

	# Case 1: Enter room via hydrate(room, revision) scoped to door_main portal.
	var h1: Dictionary = room_stream.call("hydrate", spec, 1)
	if not bool(h1["ok"]):
		room_stream.free()
		return _fail("hydrate_failed")
	var loaded_ids: Array = h1["loaded_furniture_ids"] as Array
	if not loaded_ids.has("cab_tools_01") or loaded_ids.has("loft_chest_01"):
		room_stream.free()
		return _fail("portal_scoped_furniture_loading_failed")
	_cases_passed += 1

	var active_room: Dictionary = room_stream.call("get_room", "workshop_smith_01")

	# Case 2: Open cabinet, store & take item preserving exact item_uid.
	var closed_store: Dictionary = fixtures.call("store_item", "cab_tools_01", "uid_tongs_001", "actor_smith", active_room)
	if bool(closed_store["ok"]) or str(closed_store["reason"]) != "cabinet_closed":
		room_stream.free()
		return _fail("closed_cabinet_allowed_store")
	fixtures.call("toggle_cabinet", "cab_tools_01", active_room)
	var s1: Dictionary = fixtures.call("store_item", "cab_tools_01", "uid_tongs_001", "actor_smith", active_room)
	var s2: Dictionary = fixtures.call("store_item", "cab_tools_01", "uid_ingot_002", "actor_smith", active_room)
	if not bool(s1["ok"]) or not bool(s2["ok"]):
		room_stream.free()
		return _fail("store_item_failed")
	var t1: Dictionary = fixtures.call("take_item", "cab_tools_01", "uid_tongs_001", active_room)
	if not bool(t1["ok"]) or str(t1["item_uid"]) != "uid_tongs_001":
		room_stream.free()
		return _fail("take_item_failed")
	_cases_passed += 1

	# Case 3: Trial-fit then swap window; verify atomic_port + opening coupling (thermal/acoustic/light).
	var pre_coupling: Dictionary = room_stream.call("get_opening_coupling", "workshop_smith_01", "op_win_south")
	var trial: Dictionary = customizer.call("trial_fit_replacement", active_room, "win_south", {
		"kind": "window",
		"asset_id": "win_louver_v2",
		"infill": "louver",
	})
	if not bool(trial["ok"]):
		room_stream.free()
		return _fail("window_trial_fit_failed")
	var swap: Dictionary = customizer.call("commit_swap", active_room, trial, room_stream)
	if not bool(swap["ok"]) or str(swap["preserved_atomic_port_id"]) != "port_win_south":
		room_stream.free()
		return _fail("window_swap_lost_atomic_port")
	var post_coupling: Dictionary = room_stream.call("get_opening_coupling", "workshop_smith_01", "op_win_south")
	if is_equal_approx(float(pre_coupling["daylight_flux"]), float(post_coupling["daylight_flux"])):
		room_stream.free()
		return _fail("opening_coupling_did_not_update_on_window_swap")
	_cases_passed += 1

	# Case 4: Light hearth, sit/lie on cot, climb stairs to Floor 1.
	var hearth_res: Dictionary = fixtures.call("set_hearth_lit", "hearth_01", true, 3, active_room)
	if not bool(hearth_res["ok"]) or float(hearth_res["heat_output_kw"]) <= 0.0 or float(hearth_res["light_lumens"]) <= 0.0:
		room_stream.free()
		return _fail("hearth_ignition_failed")
	var seat_res: Dictionary = fixtures.call("occupy_seat", "cot_01", "actor_smith", "lie")
	if not bool(seat_res["ok"]):
		room_stream.free()
		return _fail("occupy_seat_lie_failed")
	var stair_res: Dictionary = room_stream.call("traverse_stair", "workshop_smith_01", "stair_loft_01", 0)
	if not bool(stair_res["ok"]) or int(stair_res["to_floor_id"]) != 1:
		room_stream.free()
		return _fail("stair_traversal_failed")
	_cases_passed += 1

	# Case 5: Counterexample - disconnect lease revocation releases seat but preserves stored item UIDs.
	var rev_res: Dictionary = room_stream.call("revoke_lease_on_disconnect", "workshop_smith_01", "actor_smith", fixtures)
	var preserved: Array = rev_res["preserved_item_uids"] as Array
	if not bool(rev_res["ok"]) or int(rev_res["lost_items"]) != 0 or not preserved.has("uid_ingot_002"):
		room_stream.free()
		return _fail("disconnect_revoke_lost_items")
	if str(fixtures.call("get_seat_occupant", "cot_01")) != "":
		room_stream.free()
		return _fail("disconnect_did_not_release_seat")
	_cases_passed += 1

	# Case 6: Leave (dehydrate) and re-enter (hydrate) preserves item UIDs and customized window.
	var deh: Dictionary = room_stream.call("dehydrate", "workshop_smith_01", "leave")
	if not bool(deh["ok"]) or int(deh["preserved_item_count"]) != 1:
		room_stream.free()
		return _fail("dehydrate_failed")
	var h2: Dictionary = room_stream.call("hydrate", spec, 1)
	if not bool(h2["ok"]) or not bool(h2["restored_from_snapshot"]):
		room_stream.free()
		return _fail("rehydrate_failed")
	var reloaded: Dictionary = room_stream.call("get_room", "workshop_smith_01")
	if str(((reloaded["parts"] as Dictionary)["win_south"] as Dictionary)["asset_id"]) != "win_louver_v2":
		room_stream.free()
		return _fail("rehydrate_lost_customized_window")
	_cases_passed += 1

	# Case 7: Counterexamples - escape corridor blocked, load-bearing downgrade, load-bearing damage revision invalidation.
	var blocked_place: Dictionary = customizer.call("validate_furniture_placement", reloaded, AABB(Vector3(-0.3, 0.0, 2.0), Vector3(0.6, 1.0, 0.6)), 0)
	if bool(blocked_place["ok"]) or str(blocked_place["reason"]) != "blocks_clearance_zone":
		room_stream.free()
		return _fail("escape_corridor_block_not_rejected")
	var bad_pillar: Dictionary = customizer.call("trial_fit_replacement", reloaded, "pillar_nw", {
		"kind": "pillar",
		"asset_id": "pillar_hollow_decor",
		"is_load_bearing": false,
	})
	if bool(bad_pillar["ok"]) or str(bad_pillar["reason"]) != "load_bearing_downgrade_rejected":
		room_stream.free()
		return _fail("load_bearing_downgrade_not_rejected")
	var dmg: Dictionary = room_stream.call("on_structural_member_damaged", "workshop_smith_01", "pillar_nw", true)
	if not bool(dmg["resurvey_required"]) or int(dmg["revision"]) != 2:
		room_stream.free()
		return _fail("load_bearing_damage_did_not_invalidate_revision")
	var frozen_swap: Dictionary = customizer.call("trial_fit_replacement", reloaded, "win_south", {
		"kind": "window",
		"asset_id": "win_glass_v3",
	})
	if bool(frozen_swap["ok"]) or str(frozen_swap["reason"]) != "spatial_resurvey_required":
		room_stream.free()
		return _fail("swap_allowed_during_spatial_resurvey_freeze")
	_cases_passed += 1

	room_stream.free()
	return true
